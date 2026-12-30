// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "sandbox.h"
#include <QDir>
#include <QFile>
#include <QTemporaryDir>
#include <QTest>
#include <atomic>
#include <cerrno>
#include <csignal>
#include <fcntl.h>
#include <sched.h>
#include <linux/sockios.h>
#include <sys/inotify.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/syscall.h>
#include <sys/un.h>
#include <sys/utsname.h>
#include <sys/wait.h>
#include <sys/xattr.h>
#include <thread>
#include <unistd.h>

#define REFUSED(call, error)                                                                                                                                   \
    do {                                                                                                                                                       \
        errno = 0;                                                                                                                                             \
        QVERIFY(long(call) == -1);                                                                                                                             \
        QCOMPARE(errno, error);                                                                                                                                \
    } while (false)

// Enters the sandbox for real, so the order of these checks matters.
class TestSandbox : public QObject
{
    Q_OBJECT
    QTemporaryDir m_own{QDir::currentPath() + QStringLiteral("/tab-test-own-XXXXXX")};
    QTemporaryDir m_other{QDir::currentPath() + QStringLiteral("/tab-test-other-XXXXXX")};
    QByteArray m_secret;
    int m_listener = -1;
    int m_earlyLog = -1;
    int m_file = -1; // open before, like the settings
    QByteArray m_link;
    long m_landlock = 0;
    sockaddr_un m_allowed{}, m_refused{};
    sockaddr_un m_address{};

    int dial(const sockaddr_un &a, socklen_t size)
    {
        const int s = socket(AF_UNIX, SOCK_STREAM, 0);
        if (s < 0)
            return -1;
        const int r = ::connect(s, reinterpret_cast<const sockaddr *>(&a), size);
        const int e = errno;
        close(s);
        errno = e;
        return r;
    }

    // For the proxy: one program, once, and only through the hidden address.
    void programOnce()
    {
        const auto result = [this](bool right) {
            const pid_t pid = fork();
            if (pid == 0) {
                const char *program = "/usr/bin/true", *hidden = program;
                if (!Sandbox::enterProxy(m_own.path().toStdString(), {}, &hidden).empty())
                    _exit(2);
                char *const args[] = {const_cast<char *>("true"), nullptr};
                execve(right ? hidden : program, args, nullptr);
                _exit(3);
            }
            int status = 0;
            waitpid(pid, &status, 0);
            return status;
        };
        const int right = result(true), wrong = result(false);
        if (WIFEXITED(right) && WEXITSTATUS(right) == 2)
            return; // this kernel is too old, which the main test reports
        QVERIFY(WIFEXITED(right) && WEXITSTATUS(right) == 0);
        QVERIFY(WIFSIGNALED(wrong) && WTERMSIG(wrong) == SIGSYS);
    }

private Q_SLOTS:
    void initTestCase()
    {
        QVERIFY(m_own.isValid() && m_other.isValid());
        m_own.setAutoRemove(false);
        m_other.setAutoRemove(false);
        m_secret = QFile::encodeName(m_other.filePath(QStringLiteral("secret")));
        QFile f(QFile::decodeName(m_secret));
        QVERIFY(f.open(QIODevice::WriteOnly));
        f.write("x");
        f.close();
        // Another program's socket, as an SSH agent would have one. The short path is for the length limit.
        m_address.sun_family = AF_UNIX;
        qstrncpy(m_address.sun_path + 1, qPrintable(QStringLiteral("tab-test-%1").arg(getpid())), sizeof(m_address.sun_path) - 1);
        m_listener = socket(AF_UNIX, SOCK_STREAM, 0);
        QVERIFY(bind(m_listener, reinterpret_cast<sockaddr *>(&m_address), sizeof(m_address)) == 0 && listen(m_listener, 5) == 0);
        QCOMPARE(dial(m_address, sizeof(m_address)), 0);
        m_earlyLog = socket(AF_UNIX, SOCK_DGRAM, 0); // as a library would keep for the system log
        QVERIFY(m_earlyLog >= 0);
        programOnce();
        qputenv("XDG_RUNTIME_DIR", QFile::encodeName(m_other.path()));
        m_file = open(qPrintable(m_own.filePath(QStringLiteral("conf"))), O_RDWR | O_CREAT, 0600);
        QVERIFY(m_file >= 0);
        m_link = QFile::encodeName(m_other.filePath(QStringLiteral("link")));
        QCOMPARE(symlink("name-of-this-computer:123", m_link), 0);
        m_landlock = syscall(SYS_landlock_create_ruleset, nullptr, 0, 1);
        // Two sockets with a path. Tab is told that it may use the first.
        for (auto [address, name] : {std::pair(&m_allowed, "a"), std::pair(&m_refused, "b")}) {
            address->sun_family = AF_UNIX;
            const QByteArray path = QFile::encodeName(m_other.filePath(QLatin1String(name)));
            QVERIFY(size_t(path.size()) < sizeof(address->sun_path));
            qstrncpy(address->sun_path, path, sizeof(address->sun_path));
            const int s = socket(AF_UNIX, SOCK_STREAM, 0);
            QVERIFY(bind(s, reinterpret_cast<sockaddr *>(address), sizeof(*address)) == 0 && listen(s, 5) == 0);
        }
        const std::string error = Sandbox::enter(Sandbox::Role::Window, {m_allowed.sun_path});
        if (error.find("needed") != std::string::npos || error.find("not available") != std::string::npos)
            QSKIP(error.c_str());
        QCOMPARE(QString::fromStdString(error), QString());
    }
    void noNetwork()
    {
        for (const int family : {AF_INET, AF_INET6, AF_NETLINK, AF_BLUETOOTH, AF_PACKET})
            REFUSED(socket(family, SOCK_STREAM, 0), EPERM);
    }
    void noPrograms()
    {
        char *const args[] = {const_cast<char *>("true"), nullptr};
        REFUSED(execve("/usr/bin/true", args, nullptr), EPERM);
    }
    void noNamespaces()
    {
        REFUSED(unshare(CLONE_NEWUSER), EPERM);
        REFUSED(syscall(SYS_clone, CLONE_NEWUSER | SIGCHLD, nullptr, nullptr, nullptr, nullptr), EPERM);
        REFUSED(syscall(SYS_clone3, nullptr, 0), ENOSYS);
        int seen = 0;
        std::thread([&] {
            seen = 1;
        }).join();
        QCOMPARE(seen, 1); // ordinary threads still work
    }
    void noSignalsToOthers()
    {
        REFUSED(::kill(getppid(), 0), EPERM);
        REFUSED(syscall(SYS_tgkill, getppid(), getppid(), 0), EPERM);
        QCOMPARE(syscall(SYS_tgkill, getpid(), getpid(), 0), 0L);
    }
    void noSignalsThroughFiles()
    {
        int p[2];
        QCOMPARE(pipe(p), 0);
        REFUSED(fcntl(p[0], F_SETOWN, getppid()), EPERM);
        REFUSED(fcntl(p[0], F_SETSIG, SIGKILL), EPERM);
        f_owner_ex owner{F_OWNER_PID, getppid()};
        REFUSED(fcntl(p[0], F_SETOWN_EX, &owner), EPERM);
        REFUSED(fcntl(p[0], F_NOTIFY, DN_CREATE), EPERM);
        int id = getppid();
        REFUSED(ioctl(p[0], FIOSETOWN, &id), EPERM);
        REFUSED(ioctl(p[0], SIOCSPGRP, &id), EPERM);
        QCOMPARE(fcntl(p[0], F_SETFL, O_NONBLOCK), 0);
        close(p[0]);
        close(p[1]);
    }
    void noDatagrams()
    {
        int pair[2];
        REFUSED(socket(AF_UNIX, SOCK_DGRAM, 0), EPERM);
        REFUSED(socket(AF_UNIX, SOCK_DGRAM | SOCK_CLOEXEC, 0), EPERM);
        REFUSED(socket(AF_UNIX, SOCK_RAW, 0), EPERM);
        REFUSED(socketpair(AF_UNIX, SOCK_DGRAM, 0, pair), EPERM);
    }
    void noCoreDump()
    {
        rlimit now{};
        QCOMPARE(getrlimit(RLIMIT_CORE, &now), 0);
        QCOMPARE(int(now.rlim_max), 1); // see sandbox.cpp for why it is not 0
    }
    void noLimitsForOthers()
    {
        rlimit now{};
        REFUSED(syscall(SYS_prlimit64, getppid(), RLIMIT_CPU, nullptr, &now), EPERM);
        QCOMPARE(syscall(SYS_prlimit64, 0, RLIMIT_CPU, nullptr, &now), 0L);
    }
    void noTyping()
    {
        REFUSED(ioctl(0, TIOCSTI, "x"), EPERM);
        REFUSED(ioctl(0, TIOCLINUX, "x"), EPERM);
    }
    void noUnknownCalls()
    {
        for (const long nr : {463L, 464L, 467L, 468L, 469L, 600L, 0x40000000L + SYS_connect})
            REFUSED(syscall(nr, 0, 0, 0, 0, 0, 0), ENOSYS);
    }
    void noWatching()
    {
        REFUSED(inotify_init1(0), EPERM);
        char text[16];
        REFUSED(getxattr(m_secret, "user.test", text, sizeof(text)), EOPNOTSUPP);
        REFUSED(listxattr(m_secret, text, sizeof(text)), EOPNOTSUPP);
        REFUSED(setxattr(m_secret, "user.test", "x", 1, 0), EOPNOTSUPP);
    }
    void noFingerprint()
    {
        REFUSED(open("/etc/passwd", O_RDONLY), EACCES);
        if (QFile::exists(QStringLiteral("/etc/machine-id")))
            REFUSED(open("/etc/machine-id", O_RDONLY), EACCES);
    }
    void noWritableCode()
    {
        REFUSED(mmap(nullptr, 4096, PROT_READ | PROT_WRITE | PROT_EXEC, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0), EACCES);
        void *p = mmap(nullptr, 4096, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
        QVERIFY(p != MAP_FAILED);
        REFUSED(mprotect(p, 4096, PROT_READ | PROT_EXEC), EACCES);
        munmap(p, 4096);
    }
    void noPrivateFiles()
    {
        REFUSED(open(m_secret, O_RDONLY), EACCES); // this folder is also XDG_RUNTIME_DIR here
        REFUSED(open(qPrintable(m_other.filePath(QStringLiteral("new"))), O_WRONLY | O_CREAT, 0600), EACCES);
        REFUSED(open("/tmp/tab-test-new", O_WRONLY | O_CREAT, 0600), EACCES);
        REFUSED(truncate(m_secret, 0), EACCES);
        REFUSED(::chmod(m_secret, 0777), EPERM);
        REFUSED(unlink(m_secret), EACCES);
        // Not even in its own folder: only the file that is already open can be written.
        REFUSED(open(qPrintable(m_own.filePath(QStringLiteral("new"))), O_WRONLY | O_CREAT, 0600), EACCES);
        REFUSED(open(qPrintable(m_own.filePath(QStringLiteral("conf"))), O_RDONLY), EACCES);
        QCOMPARE(pwrite(m_file, "x", 1, 0), ssize_t(1));
        REFUSED(open("/usr/share/applications", O_RDONLY | O_DIRECTORY), EACCES);
        REFUSED(open("/usr/bin", O_RDONLY | O_DIRECTORY), EACCES);
    }
    void noHugeFiles()
    {
        struct sigaction ignore = {}, before = {};
        ignore.sa_handler = SIG_IGN;
        sigaction(SIGXFSZ, &ignore, &before); // it would end the process
        REFUSED(ftruncate(m_file, (256L << 20) + 1), EFBIG);
        REFUSED(pwrite(m_file, "x", 1, 256L << 20), EFBIG);
        sigaction(SIGXFSZ, &before, nullptr);
    }
    void noFiltersOnSockets()
    {
        const int s = socket(AF_UNIX, SOCK_STREAM, 0);
        int on = 1;
        QCOMPARE(setsockopt(s, SOL_SOCKET, SO_PASSCRED, &on, sizeof(on)), 0);
        REFUSED(setsockopt(s, SOL_SOCKET, SO_ATTACH_FILTER, &on, sizeof(on)), EPERM);
        REFUSED(setsockopt(s, SOL_SOCKET, SO_ATTACH_BPF, &on, sizeof(on)), EPERM);
        close(s);
    }
    void onlyKnownSockets()
    {
        QCOMPARE(dial(m_allowed, sizeof(m_allowed)), 0);
        if (m_landlock < 9)
            QSKIP("Needs Linux 7.1");
        REFUSED(dial(m_refused, sizeof(m_refused)), EACCES);
    }
    void noOtherProcesses()
    {
        REFUSED(open("/proc/1/cmdline", O_RDONLY), EACCES);
        REFUSED(open("/proc", O_RDONLY | O_DIRECTORY), EACCES);
        REFUSED(open(qPrintable(QStringLiteral("/proc/%1/cmdline").arg(getppid())), O_RDONLY), EACCES);
    }
    void onlyTheListOnceTheDoorIsClosed()
    {
        int pair[2], pipes[2];
        QCOMPARE(socketpair(AF_UNIX, SOCK_STREAM, 0, pair), 0);
        QCOMPARE(pipe(pipes), 0);
        const int early = socket(AF_UNIX, SOCK_STREAM, 0);
        const int memory = int(syscall(SYS_memfd_create, "code", 0));
        QVERIFY(early >= 0 && memory >= 0 && ftruncate(memory, 4096) == 0);
        // A thread from before, like those of Qt, must be covered as well.
        std::atomic<int> stage = 0;
        int oldThread = 0;
        std::thread before([&] {
            while (stage == 0)
                std::this_thread::yield();
            oldThread = open("/usr/lib", O_RDONLY | O_DIRECTORY) < 0 ? errno : 0;
        });
        QCOMPARE(QString::fromStdString(Sandbox::closeDoor(Sandbox::Role::Window)), QString());
        stage = 1;
        before.join();
        QCOMPARE(oldThread, m_landlock >= 8 ? EACCES : 0);
        const auto *address = reinterpret_cast<const sockaddr *>(&m_address);
        REFUSED(socket(AF_UNIX, SOCK_STREAM, 0), EPERM);
        REFUSED(socketpair(AF_UNIX, SOCK_STREAM, 0, pipes), EPERM);
        REFUSED(::connect(early, address, sizeof(m_address)), EPERM);
        REFUSED(bind(early, address, sizeof(m_address)), EPERM);
        REFUSED(sendto(pair[0], "x", 1, 0, address, sizeof(m_address)), EPERM);
        // A filter can not see the address in sendmsg, so the socket that could use one is gone.
        msghdr m{};
        m.msg_name = &m_address;
        m.msg_namelen = sizeof(m_address);
        REFUSED(sendmsg(m_earlyLog, &m, 0), ENOTSOCK);
        REFUSED(sendmsg(early, &m, 0), EOPNOTSUPP);
        // No further processes.
        REFUSED(syscall(SYS_clone, SIGCHLD, nullptr, nullptr, nullptr, nullptr), EPERM);
        REFUSED(fcntl(pair[0], F_SETOWN, getppid()), EPERM);
        // Code from a file in memory, or from a library.
        REFUSED(mmap(nullptr, 4096, PROT_READ | PROT_EXEC, MAP_PRIVATE, memory, 0), EPERM);
        char text[64];
        REFUSED(readlink(m_link, text, sizeof(text)), EINVAL);
        utsname u{};
        REFUSED(uname(&u), EPERM);
        int on = 1;
        REFUSED(setsockopt(pair[0], SOL_SOCKET, SO_PASSCRED, &on, sizeof(on)), EPERM);
        // Libraries are loaded, so nobody needs to see which ones are installed.
        QVERIFY(open("/usr/share/fonts", O_RDONLY | O_DIRECTORY) >= 0 || errno == ENOENT);
        if (m_landlock >= 8) {
            REFUSED(open("/usr/lib", O_RDONLY | O_DIRECTORY), EACCES);
            REFUSED(open("/etc/ld.so.cache", O_RDONLY), EACCES);
        }
        // Something harmless that is simply not on the list.
        REFUSED(syscall(SYS_getpgid, 0), EPERM);
        REFUSED(syscall(SYS_clone3, nullptr, 0), ENOSYS);
        // What was open before keeps working, and so do threads and memory.
        char c = 0;
        QCOMPARE(write(pair[0], "x", 1), ssize_t(1));
        QCOMPARE(read(pair[1], &c, 1), ssize_t(1));
        QCOMPARE(send(pair[0], "x", 1, 0), ssize_t(1));
        int seen = 0;
        std::thread([&] {
            seen = int(QByteArray(1 << 22, 'x').size());
        }).join();
        QCOMPARE(seen, 1 << 22);
        QVERIFY(pwrite(m_file, "x", 1, 0) == 1 && ftruncate(m_file, 1) == 0);
    }
};
QTEST_GUILESS_MAIN(TestSandbox)
#include "test_sandbox.moc"
