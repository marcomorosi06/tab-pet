// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "sandbox.h"

#include <cerrno>
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <fcntl.h>
#include <initializer_list>
#include <linux/audit.h>
#include <linux/filter.h>
#include <linux/landlock.h>
#include <linux/seccomp.h>
#include <linux/sockios.h>
#include <sched.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <sys/prctl.h>
#include <sys/random.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/syscall.h>
#include <unistd.h>
#include <vector>

#if defined(__x86_64__)
#define TAB_ARCH AUDIT_ARCH_X86_64
#elif defined(__aarch64__)
#define TAB_ARCH AUDIT_ARCH_AARCH64
#else
#error "Tab has no system call filter for this processor, and does not run without one."
#endif

#ifndef PR_SET_MDWE
#define PR_SET_MDWE 65
#define PR_MDWE_REFUSE_EXEC_GAIN 1
#endif
#ifndef LANDLOCK_ACCESS_FS_TRUNCATE
#define LANDLOCK_ACCESS_FS_TRUNCATE (1ULL << 14)
#endif
#ifndef LANDLOCK_ACCESS_FS_IOCTL_DEV
#define LANDLOCK_ACCESS_FS_IOCTL_DEV (1ULL << 15)
#endif
#ifndef __NR_fchmodat2
#define __NR_fchmodat2 452
#endif

namespace
{
// The newest layout of landlock_ruleset_attr, spelled out so that older headers work too.
struct RulesetAttr {
    uint64_t files;
    uint64_t network;
    uint64_t scoped;
};
constexpr rlim_t MaxFiles = 512;
// The picture of a window counts as a file in memory. This is enough for a full 8K screen.
constexpr rlim_t MaxFileSize = 256 << 20;
constexpr uint64_t ScopeAbstractSockets = 1, ScopeSignals = 2;

std::string failed(const char *what)
{
    return std::string(what) + ": " + std::strerror(errno);
}

// Numbers from here on are newer than this program: setxattrat is the first. They answer "not supported".
constexpr uint32_t FirstUnknownCall = 463;

class Filter
{
public:
    Filter()
    {
        add(BPF_LD | BPF_W | BPF_ABS, offsetof(seccomp_data, arch));
        add(BPF_JMP | BPF_JEQ | BPF_K, TAB_ARCH, 1, 0);
        add(BPF_RET | BPF_K, SECCOMP_RET_KILL_PROCESS);
        add(BPF_LD | BPF_W | BPF_ABS, offsetof(seccomp_data, nr));
        // This also covers the x32 table of x86_64, which starts far above.
        add(BPF_JMP | BPF_JGE | BPF_K, FirstUnknownCall, 0, 1);
        refuse(ENOSYS);
    }
    void deny(std::initializer_list<uint32_t> calls, int error = EPERM)
    {
        for (const uint32_t nr : calls) {
            add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 1);
            refuse(error);
        }
    }
    void allow(std::initializer_list<uint32_t> calls)
    {
        for (const uint32_t nr : calls) {
            add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 1);
            add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
        }
    }
    // The call is allowed only if the argument is one of these values.
    void only(uint32_t nr, int arg, std::initializer_list<uint32_t> values)
    {
        const auto n = static_cast<uint8_t>(values.size());
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, static_cast<uint8_t>(n + 3));
        loadArg(arg);
        uint8_t left = n;
        for (const uint32_t v : values)
            add(BPF_JMP | BPF_JEQ | BPF_K, v, left--, 0);
        refuse(EPERM);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    }
    // The call is refused if the argument is one of these values.
    void never(uint32_t nr, int arg, std::initializer_list<uint32_t> values)
    {
        const auto n = static_cast<uint8_t>(values.size());
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, static_cast<uint8_t>(n + 3));
        loadArg(arg);
        uint8_t left = n;
        for (const uint32_t v : values)
            add(BPF_JMP | BPF_JEQ | BPF_K, v, left--, 0);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
        refuse(EPERM);
    }
    // The call is refused if the argument has any of these bits.
    void withoutBits(uint32_t nr, int arg, uint32_t bits)
    {
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 4);
        loadArg(arg);
        add(BPF_JMP | BPF_JSET | BPF_K, bits, 0, 1);
        refuse(EPERM);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    }
    // The call is allowed only if the argument has this bit, and none of the others.
    void onlyWith(uint32_t nr, int arg, uint32_t bit, uint32_t never)
    {
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 5);
        loadArg(arg);
        add(BPF_JMP | BPF_JSET | BPF_K, never, 1, 0);
        add(BPF_JMP | BPF_JSET | BPF_K, bit, 1, 0);
        refuse(EPERM);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    }
    // socket and socketpair: only local, and only with a fixed partner. A datagram socket could send to any address.
    void onlyLocalStreams(uint32_t nr)
    {
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 7);
        loadArg(0);
        add(BPF_JMP | BPF_JEQ | BPF_K, AF_UNIX, 0, 3);
        loadArg(1);
        add(BPF_ALU | BPF_AND | BPF_K, 0xf);
        add(BPF_JMP | BPF_JEQ | BPF_K, SOCK_STREAM, 1, 0);
        refuse(EPERM);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    }
    // The call is allowed only with exactly this address. Anything else ends the process, so nobody can try twice.
    void onlyAddress(uint32_t nr, int arg, uint64_t address)
    {
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 6);
        loadArg(arg);
        add(BPF_JMP | BPF_JEQ | BPF_K, static_cast<uint32_t>(address), 0, 3);
        loadHighArg(arg);
        add(BPF_JMP | BPF_JEQ | BPF_K, static_cast<uint32_t>(address >> 32), 0, 1);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
        add(BPF_RET | BPF_K, SECCOMP_RET_KILL_PROCESS);
    }
    // The call is allowed only if this pointer is null.
    void onlyNull(uint32_t nr, int arg)
    {
        add(BPF_JMP | BPF_JEQ | BPF_K, nr, 0, 6);
        loadArg(arg);
        add(BPF_JMP | BPF_JEQ | BPF_K, 0, 0, 2);
        loadHighArg(arg);
        add(BPF_JMP | BPF_JEQ | BPF_K, 0, 1, 0);
        refuse(EPERM);
        add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
    }
    bool install(bool allowTheRest)
    {
        if (allowTheRest)
            add(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);
        else
            refuse(EPERM);
        sock_fprog prog{static_cast<unsigned short>(m_code.size()), m_code.data()};
        return syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, SECCOMP_FILTER_FLAG_TSYNC, &prog) == 0;
    }

private:
    // The low half is enough: the kernel ignores the rest of these arguments too. Both processors are little endian.
    void loadArg(int arg) { add(BPF_LD | BPF_W | BPF_ABS, offsetof(seccomp_data, args) + static_cast<uint32_t>(arg) * 8); }
    void loadHighArg(int arg) { add(BPF_LD | BPF_W | BPF_ABS, offsetof(seccomp_data, args) + static_cast<uint32_t>(arg) * 8 + 4); }
    void refuse(int error) { add(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | static_cast<uint32_t>(error)); }
    void add(uint16_t code, uint32_t k, uint8_t yes = 0, uint8_t no = 0) { m_code.push_back({code, yes, no, k}); }
    std::vector<sock_filter> m_code;
};

constexpr uint32_t NewNamespaces = CLONE_NEWNS | CLONE_NEWCGROUP | CLONE_NEWUTS | CLONE_NEWIPC | CLONE_NEWUSER | CLONE_NEWPID | CLONE_NEWNET;

// What can be done with an open file. Left out: F_SETOWN, F_SETSIG and F_NOTIFY, with which the kernel sends signals to
// any process or reports changes in a folder.
void onlyPlainFcntl(Filter &f)
{
    f.only(__NR_fcntl, 1, {F_DUPFD, F_DUPFD_CLOEXEC, F_GETFD, F_SETFD, F_GETFL, F_SETFL, F_GETLK, F_SETLK, F_SETLKW, F_ADD_SEALS, F_GET_SEALS});
}

// While starting: a list of what is refused, because libraries still need a lot.
// program: the address of the one path that may be executed, or null.
bool refuseSyscalls(const char *program)
{
    Filter f;
    f.deny({__NR_execveat});
    if (program)
        f.onlyAddress(__NR_execve, 0, reinterpret_cast<uint64_t>(program));
    else
        f.deny({__NR_execve});
    f.deny({
        // Looking into, stopping or controlling other processes.
        __NR_ptrace, __NR_process_vm_readv, __NR_process_vm_writev, __NR_process_madvise, __NR_process_mrelease, __NR_pidfd_open, __NR_pidfd_getfd,
        __NR_pidfd_send_signal, __NR_kill, __NR_tkill, __NR_rt_sigqueueinfo, __NR_rt_tgsigqueueinfo, __NR_kcmp, __NR_migrate_pages, __NR_move_pages,
        __NR_setpriority, __NR_ioprio_set, __NR_sched_setaffinity, __NR_sched_setparam, __NR_sched_setscheduler, __NR_sched_setattr,
        __NR_setpgid,
        // Ways around the other rules, and large kernel attack surface.
        __NR_io_uring_setup, __NR_io_uring_enter, __NR_io_uring_register, __NR_bpf, __NR_perf_event_open, __NR_userfaultfd, __NR_keyctl, __NR_add_key,
        __NR_request_key, __NR_personality,
        // Watching folders that can not be opened: this would show the names of new files.
        __NR_inotify_init1, __NR_inotify_add_watch, __NR_fanotify_init, __NR_fanotify_mark,
#if defined(__x86_64__)
        __NR_inotify_init,
#endif
        // Landlock does not cover these: permissions, owners and times of files.
        __NR_fchmod, __NR_fchmodat, __NR_fchmodat2, __NR_fchown, __NR_fchownat, __NR_utimensat,
#if defined(__x86_64__)
        __NR_chmod, __NR_chown, __NR_lchown, __NR_utime, __NR_utimes, __NR_futimesat,
#endif
        // Administration.
        __NR_mount, __NR_umount2, __NR_unshare, __NR_setns, __NR_pivot_root, __NR_chroot, __NR_open_tree, __NR_move_mount, __NR_fsopen, __NR_fsconfig,
        __NR_fsmount, __NR_fspick, __NR_mount_setattr, __NR_init_module, __NR_finit_module, __NR_delete_module, __NR_kexec_load, __NR_open_by_handle_at,
        __NR_name_to_handle_at,
    });
    // Neither can extended attributes be read, where browsers keep the address a file came from, nor changed.
    f.deny({__NR_getxattr, __NR_lgetxattr, __NR_fgetxattr, __NR_listxattr, __NR_llistxattr, __NR_flistxattr, __NR_setxattr, __NR_lsetxattr, __NR_fsetxattr,
            __NR_removexattr, __NR_lremovexattr, __NR_fremovexattr},
           EOPNOTSUPP);
    // The flags of clone3 are in memory, where a filter can not look. "Not supported" makes the C library use clone.
    f.deny({__NR_clone3}, ENOSYS);
    f.withoutBits(__NR_clone, 0, NewNamespaces);
    // Signals only to our own threads, limits only for ourselves.
    f.only(__NR_tgkill, 0, {static_cast<uint32_t>(getpid())});
    f.only(__NR_prlimit64, 0, {0});
    // Nothing is typed into a terminal.
    f.never(__NR_ioctl, 1, {TIOCSTI, TIOCLINUX, FIOSETOWN, SIOCSPGRP});
    onlyPlainFcntl(f);
    // Internet, netlink, Bluetooth and raw sockets fail as well.
    f.onlyLocalStreams(__NR_socket);
    f.onlyLocalStreams(__NR_socketpair);
    // What libraries set on a new connection. Left out, among others: SO_ATTACH_FILTER, which runs a program in the kernel.
    f.only(__NR_setsockopt, 2, {SO_REUSEADDR, SO_SNDBUF, SO_RCVBUF, SO_KEEPALIVE, SO_PRIORITY, SO_PASSCRED, SO_RCVTIMEO, SO_SNDTIMEO});
    return f.install(true);
}

// Once everything is set up: a list of what is allowed. The rest is refused, whatever it is.
bool allowSyscalls()
{
    Filter f;
    f.deny({__NR_clone3}, ENOSYS);
    // Landlock does not control where links point to, and some programs write the name of the computer into one.
    // "Not a link" is an answer every library copes with.
    f.deny({__NR_readlinkat}, EINVAL);
#if defined(__x86_64__)
    f.deny({__NR_readlink}, EINVAL);
#endif
    f.allow({
        // Data on what is already open, and reading what Landlock allows. No new files, names, links or folders.
        __NR_read, __NR_write, __NR_readv, __NR_writev, __NR_pread64, __NR_pwrite64, __NR_close, __NR_lseek, __NR_dup, __NR_dup3, __NR_pipe2,
        __NR_openat, __NR_newfstatat, __NR_fstat, __NR_statx, __NR_fstatfs, __NR_faccessat, __NR_faccessat2, __NR_getdents64, __NR_getcwd,
        __NR_ftruncate, __NR_fallocate, __NR_fadvise64, __NR_fsync, __NR_fdatasync, __NR_umask, __NR_memfd_create,
        // Messages on connections that exist. No socket, socketpair, connect, bind, listen or accept.
        __NR_recvmsg, __NR_sendmsg, __NR_recvfrom, __NR_shutdown, __NR_getsockopt, __NR_getsockname, __NR_getpeername,
        // Waiting.
        __NR_ppoll, __NR_pselect6, __NR_epoll_create1, __NR_epoll_ctl, __NR_epoll_pwait, __NR_eventfd2, __NR_timerfd_create, __NR_timerfd_settime,
        __NR_timerfd_gettime, __NR_nanosleep, __NR_clock_nanosleep, __NR_clock_gettime, __NR_clock_getres, __NR_gettimeofday, __NR_restart_syscall,
        // Memory and threads.
        __NR_munmap, __NR_mremap, __NR_madvise, __NR_brk, __NR_mlock, __NR_munlock, __NR_membarrier, __NR_futex, __NR_futex_waitv, __NR_set_robust_list,
        __NR_rseq, __NR_set_tid_address, __NR_sched_yield, __NR_sched_getaffinity, __NR_sched_getparam, __NR_sched_getscheduler, __NR_sched_get_priority_max,
        __NR_sched_get_priority_min, __NR_getcpu, __NR_exit, __NR_exit_group, __NR_rt_sigaction, __NR_rt_sigprocmask, __NR_rt_sigreturn, __NR_sigaltstack,
        // Facts about ourselves.
        __NR_getpid, __NR_getppid, __NR_gettid, __NR_getuid, __NR_geteuid, __NR_getgid, __NR_getegid, __NR_getrandom, __NR_getrusage, __NR_times, __NR_sysinfo,
#if defined(__x86_64__)
        // Older forms of the same calls, which only this processor has.
        __NR_open, __NR_stat, __NR_lstat, __NR_access, __NR_dup2, __NR_pipe,
        __NR_poll, __NR_select, __NR_epoll_create, __NR_epoll_wait, __NR_eventfd, __NR_time, __NR_getrlimit, __NR_arch_prctl,
#endif
    });
    onlyPlainFcntl(f);
    // Threads, but no further processes.
    f.onlyWith(__NR_clone, 0, CLONE_THREAD, NewNamespaces);
    f.only(__NR_tgkill, 0, {static_cast<uint32_t>(getpid())});
    f.only(__NR_prlimit64, 0, {0});
    f.only(__NR_prctl, 0, {PR_SET_NAME, PR_GET_NAME, 0x53564d41 /* PR_SET_VMA: names for memory areas */});
    f.only(__NR_ioctl, 1, {FIONREAD, FIONBIO, TCGETS, 0x802c542a /* TCGETS2 */});
    f.onlyNull(__NR_sendto, 4);
    // No more code: neither libraries, nor anything written to a file in memory.
    f.withoutBits(__NR_mmap, 2, PROT_EXEC);
    f.withoutBits(__NR_mprotect, 2, PROT_EXEC);
    return f.install(false);
}

constexpr uint64_t ReadFiles = LANDLOCK_ACCESS_FS_READ_FILE | LANDLOCK_ACCESS_FS_READ_DIR;
constexpr uint64_t ResolveUnix = 1ULL << 16; // LANDLOCK_ACCESS_FS_RESOLVE_UNIX: connect to a socket with a path
constexpr uint32_t AllThreads = 1U << 3; // LANDLOCK_RESTRICT_SELF_TSYNC

struct Place {
    std::string path;
    uint64_t rights;
    bool needed = false;
};

long landlockVersion()
{
    return syscall(SYS_landlock_create_ruleset, nullptr, 0, LANDLOCK_CREATE_RULESET_VERSION);
}

// From now on only these places can be opened. Every other right that the kernel knows is given up everywhere.
std::string restrictFiles(const std::vector<Place> &places, uint32_t flags = 0)
{
    const long abi = landlockVersion();
    if (abi < 0)
        return failed("Landlock is not available");
    // Version 3 (Linux 6.2) is the first that also controls truncation.
    if (abi < 3)
        return "Landlock is too old: Linux 6.3 or newer is needed";
    RulesetAttr attr{};
    // Every file right this version knows: bits 0 to 14, device control since version 5, local sockets since version 9.
    attr.files = (LANDLOCK_ACCESS_FS_TRUNCATE << 1) - 1;
    if (abi >= 5)
        attr.files |= LANDLOCK_ACCESS_FS_IOCTL_DEV;
    if (abi >= 9)
        attr.files |= ResolveUnix;
    size_t size = sizeof(uint64_t);
    if (abi >= 4) {
        attr.network = 3; // bind and connect over TCP
        size = 2 * sizeof(uint64_t);
    }
    if (abi >= 6) {
        attr.scoped = ScopeAbstractSockets | ScopeSignals;
        size = sizeof(attr);
    }
    const int rs = static_cast<int>(syscall(SYS_landlock_create_ruleset, &attr, size, 0));
    if (rs < 0)
        return failed("Landlock rules could not be created");
    std::string error;
    for (const Place &p : places) {
        landlock_path_beneath_attr a{};
        a.allowed_access = p.rights & attr.files;
        a.parent_fd = open(p.path.c_str(), O_PATH | O_CLOEXEC);
        const bool ok = a.parent_fd >= 0 && (!a.allowed_access || syscall(SYS_landlock_add_rule, rs, LANDLOCK_RULE_PATH_BENEATH, &a, 0) == 0);
        if (!ok && p.needed && error.empty())
            error = failed(("This place could not be allowed: " + p.path).c_str());
        if (a.parent_fd >= 0)
            close(a.parent_fd);
    }
    if (error.empty() && syscall(SYS_landlock_restrict_self, rs, flags) != 0)
        error = failed("Landlock rules could not be applied");
    close(rs);
    return error;
}

void add(std::vector<Place> &list, uint64_t rights, std::initializer_list<const char *> paths)
{
    for (const char *p : paths)
        list.push_back({p, rights});
}

// What drawing needs, and what may still be read while Tab runs.
std::vector<Place> forDrawing()
{
    std::vector<Place> list;
    add(list, ReadFiles, {"/usr/share/fonts", "/usr/local/share/fonts", "/usr/share/fontconfig", "/usr/share/xml/fontconfig", "/etc/fonts",
                          "/var/cache/fontconfig", "/usr/share/X11", "/usr/share/icons"});
    add(list, LANDLOCK_ACCESS_FS_READ_FILE | LANDLOCK_ACCESS_FS_WRITE_FILE, {"/dev/null"});
    return list;
}

// What every process here needs while it starts: libraries. Not the home folder, not the runtime folder, not /proc. Of
// /etc only single entries: the rest has machine-id, a fixed number that identifies this computer. Of /usr/share not
// the list of applications.
std::vector<Place> forStarting(uint64_t more = 0)
{
    std::vector<Place> list;
    add(list, ReadFiles | more, {"/usr/lib", "/usr/lib64", "/lib", "/lib64", "/nix/store"});
    add(list, LANDLOCK_ACCESS_FS_READ_FILE, {"/etc/ld.so.cache", "/etc/localtime", "/etc/locale.alias"});
    add(list, LANDLOCK_ACCESS_FS_READ_FILE | LANDLOCK_ACCESS_FS_WRITE_FILE, {"/dev/null", "/dev/urandom"});
    return list;
}

void addSockets(std::vector<Place> &list, const std::vector<std::string> &sockets)
{
    for (const std::string &path : sockets)
        list.push_back({path, ResolveUnix});
}

// The path at a place in memory that nobody can guess, so that it can be told apart from every other path.
const char *hide(const char *path)
{
    uint64_t r = 0;
    const size_t page = 4096, length = std::strlen(path) + 1;
    if (length > page / 2 || getrandom(&r, sizeof(r), 0) != sizeof(r))
        return nullptr;
    void *wish = reinterpret_cast<void *>((r & 0x3ffffffffULL) << 12);
    void *p = mmap(wish, page, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (p == MAP_FAILED)
        return nullptr;
    return static_cast<const char *>(std::memcpy(static_cast<char *>(p) + (r >> 40) % (page - length), path, length));
}

// Sockets without a fixed partner, for example one to the system log, are replaced by nothing in their place.
bool dropDatagrams()
{
    const int null = open("/dev/null", O_RDWR | O_CLOEXEC);
    bool ok = null >= 0;
    for (int fd = 0; ok && fd < static_cast<int>(MaxFiles); ++fd) {
        int type = 0;
        socklen_t size = sizeof(type);
        if (getsockopt(fd, SOL_SOCKET, SO_TYPE, &type, &size) == 0 && type != SOCK_STREAM)
            ok = dup3(null, fd, O_CLOEXEC) == fd;
    }
    if (null >= 0)
        close(null);
    return ok;
}

std::string restrictProcess()
{
    if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0)
        return failed("Privileges could not be fixed");
    // No core dumps, and other processes of the same user can not read our memory.
    if (prctl(PR_SET_DUMPABLE, 0, 0, 0, 0) != 0)
        return failed("Memory could not be closed to others");
    // That is forgotten when a program is started, this is not. The kernel treats 1 as "no core dump" even where a
    // program collects them; 0 would still hand the memory to that program.
    const rlimit noCore{1, 1}, files{MaxFiles, MaxFiles}, size{MaxFileSize, MaxFileSize};
    if (setrlimit(RLIMIT_CORE, &noCore) != 0 || setrlimit(RLIMIT_FSIZE, &size) != 0 || setrlimit(RLIMIT_NOFILE, &files) != 0)
        return failed("Limits could not be set");
    // Memory is never writable and executable.
    if (prctl(PR_SET_MDWE, PR_MDWE_REFUSE_EXEC_GAIN, 0, 0, 0) != 0)
        return failed("Memory protection is not available, Linux 6.3 or newer is needed");
    return {};
}
}

std::string Sandbox::enter(Role role, const std::vector<std::string> &sockets)
{
    if (const std::string error = restrictProcess(); !error.empty())
        return error;
    std::vector<Place> places = forStarting();
    if (role == Role::Window) {
        for (const Place &p : forDrawing())
            places.push_back(p);
    } else if (role == Role::Sound) {
        add(places, ReadFiles, {"/etc/pulse"});
    }
    addSockets(places, sockets);
    if (const std::string error = restrictFiles(places); !error.empty())
        return error;
    if (!refuseSyscalls(nullptr))
        return failed("The system call filter could not be applied");
    return {};
}

std::string Sandbox::closeDoor(Role role)
{
    if (!dropDatagrams())
        return failed("Open sockets could not be checked");
    // Libraries are loaded, so their folders close too. Qt has threads by now, and before version 8 (Linux 7.0) this
    // would leave them out. There it is skipped for the window, rather than pretended.
    const bool all = landlockVersion() >= 8;
    if (all || role != Role::Window) {
        if (const std::string error = restrictFiles(role == Role::Window ? forDrawing() : std::vector<Place>{}, all ? AllThreads : 0); !error.empty())
            return error;
    }
    if (!allowSyscalls())
        return failed("The list of allowed system calls could not be applied");
    return {};
}

std::string Sandbox::enterProxy(const std::string &socketDir, const std::vector<std::string> &sockets, const char **program)
{
    std::vector<Place> places = forStarting(LANDLOCK_ACCESS_FS_EXECUTE);
    places.push_back({*program, LANDLOCK_ACCESS_FS_READ_FILE | LANDLOCK_ACCESS_FS_EXECUTE, true});
    places.push_back({socketDir, LANDLOCK_ACCESS_FS_MAKE_SOCK | LANDLOCK_ACCESS_FS_REMOVE_FILE, true});
    addSockets(places, sockets);
    *program = hide(*program);
    if (!*program)
        return "The path of the proxy could not be hidden";
    if (const std::string error = restrictProcess(); !error.empty())
        return error;
    if (const std::string error = restrictFiles(places); !error.empty())
        return error;
    if (!refuseSyscalls(*program))
        return failed("The system call filter could not be applied");
    return {};
}

std::string Sandbox::onlyFolder(const std::string &folder)
{
    if (const std::string error = restrictProcess(); !error.empty())
        return error;
    constexpr uint64_t Keep = LANDLOCK_ACCESS_FS_READ_FILE | LANDLOCK_ACCESS_FS_WRITE_FILE | LANDLOCK_ACCESS_FS_TRUNCATE | LANDLOCK_ACCESS_FS_MAKE_REG | LANDLOCK_ACCESS_FS_REMOVE_FILE;
    if (const std::string error = restrictFiles({{folder, Keep, true}}); !error.empty())
        return error;
    Filter f;
    f.allow({
        __NR_read, __NR_write, __NR_pwrite64, __NR_openat, __NR_close, __NR_unlinkat, __NR_renameat2, __NR_brk, __NR_munmap, __NR_madvise, __NR_futex,
        __NR_nanosleep, __NR_clock_nanosleep, __NR_rt_sigreturn, __NR_restart_syscall, __NR_exit, __NR_exit_group,
#ifdef __NR_renameat
        __NR_renameat,
#endif
    });
    f.withoutBits(__NR_mmap, 2, PROT_EXEC);
    if (!f.install(false))
        return failed("The list of allowed system calls could not be applied");
    return {};
}

bool Sandbox::keepOnly(std::initializer_list<int> fds)
{
    // Out of the way first, so that none of them is overwritten.
    std::vector<int> high;
    for (const int fd : fds)
        high.push_back(fcntl(fd, F_DUPFD_CLOEXEC, 100));
    int next = STDERR_FILENO + 1;
    for (const int fd : high) {
        if (fd < 0 || dup3(fd, next++, O_CLOEXEC) < 0)
            return false;
    }
    closeFrom(static_cast<unsigned>(next));
    return true;
}

void Sandbox::closeMemory()
{
    prctl(PR_SET_DUMPABLE, 0, 0, 0, 0);
}

void Sandbox::closeFrom(unsigned first)
{
    syscall(SYS_close_range, first, ~0u, 0u);
}

void Sandbox::leaveTerminal(bool all)
{
    const int null = open("/dev/null", O_RDWR | O_CLOEXEC);
    for (const int fd : {STDIN_FILENO, STDOUT_FILENO, STDERR_FILENO}) {
        if (!all && !isatty(fd))
            continue;
        if (null < 0 || dup2(null, fd) < 0)
            close(fd);
    }
    if (null > STDERR_FILENO)
        close(null);
}
