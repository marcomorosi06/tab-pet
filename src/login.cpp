// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "login.h"
#include "sandbox.h"

#include <cerrno>
#include <csignal>
#include <fcntl.h>
#include <string_view>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

namespace
{
constexpr size_t MaxBytes = 8192;
constexpr const char *Fresh = ".org.tabpet.Tab.new";

std::string contents(int dir)
{
    const int f = openat(dir, Login::File, O_RDONLY | O_NOFOLLOW | O_NONBLOCK | O_NOCTTY | O_CLOEXEC);
    if (f < 0)
        return {};
    std::string text(MaxBytes, '\0');
    const ssize_t n = read(f, text.data(), text.size());
    close(f);
    text.resize(n > 0 ? static_cast<size_t>(n) : 0);
    return text;
}

// Either the old file or the new one is there, never half of one.
void put(int dir, const std::string &text)
{
    const int f = openat(dir, Fresh, O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW | O_CLOEXEC, 0600);
    if (f < 0)
        return;
    const bool all = write(f, text.data(), text.size()) == static_cast<ssize_t>(text.size());
    close(f);
    if (!all || renameat(dir, Fresh, dir, Login::File) != 0)
        unlinkat(dir, Fresh, 0);
}

[[noreturn]] void helper(int asked, int said, const std::string &folder, const std::string &program)
{
    setsid();
    Sandbox::leaveTerminal(true);
    const int dir = open(folder.c_str(), O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    struct stat st = {};
    // Not in a folder of somebody else.
    if (dir < 0 || fstat(dir, &st) != 0 || st.st_uid != geteuid() || !Sandbox::keepOnly({asked, said, dir}))
        _exit(1);
    constexpr int Asked = 3, Said = 4, Dir = 5;
    if (!Sandbox::onlyFolder(folder).empty())
        _exit(1);
    Login::Choice is = Login::read(contents(Dir));
    while (true) {
        const char digit = static_cast<char>('0' + is);
        if (pwrite(Said, &digit, 1, 0) != 1)
            _exit(1);
        char c = 0;
        ssize_t n = 0;
        do
            n = read(Asked, &c, 1);
        while (n < 0 && errno == EINTR);
        if (n != 1)
            _exit(0); // Tab is gone
        if (c < '0' || c > '2')
            continue;
        const auto wanted = static_cast<Login::Choice>(c - '0');
        if (wanted == is && (wanted == Login::Off || contents(Dir) == Login::text(program, wanted)))
            continue;
        if (wanted == Login::Off)
            unlinkat(Dir, Login::File, 0);
        else
            put(Dir, Login::text(program, wanted));
        is = Login::read(contents(Dir));
        // Whoever asks all the time has to wait.
        usleep(200000);
    }
}
}

std::string Login::text(const std::string &program, Choice c)
{
    if (c == Off || program.empty() || program[0] != '/' || program.size() > 1024)
        return {};
    for (const char q : program) {
        if (static_cast<unsigned char>(q) < 0x20 || q == 0x7f || std::string_view("\"`$\\%").find(q) != std::string_view::npos)
            return {};
    }
    return "[Desktop Entry]\nType=Application\nName=Tab\nComment=A small paper friend that lives on your panel\nExec=\"" + program + "\" --login "
        + (c == WithWindows ? "--windows" : "--no-windows") + "\nIcon=org.tabpet.Tab\nOnlyShowIn=KDE;\nStartupNotify=false\n";
}

Login::Choice Login::read(const std::string &text)
{
    Choice c = Off;
    for (size_t at = 0; at < text.size();) {
        const size_t end = std::min(text.find('\n', at), text.size());
        const std::string line = text.substr(at, end - at);
        at = end + 1;
        // System Settings switches an entry off with this.
        if (line == "Hidden=true")
            return Off;
        if (line.rfind("Exec=", 0) == 0) {
            const bool with = line.size() > 8 && (line.compare(line.size() - 8, 8, " windows") == 0 || (line.size() > 10 && line.compare(line.size() - 10, 10, " --windows") == 0));
            c = with ? WithWindows : Alone;
        }
    }
    return c;
}

void Login::openInBox()
{
    // Not blocking: nobody may be listening.
    m_ask = open("/run/tab/login", O_WRONLY | O_NONBLOCK | O_CLOEXEC);
    m_said = open("/run/tab/login-is", O_RDONLY | O_CLOEXEC);
    signal(SIGPIPE, SIG_IGN);
}

void Login::startHelper(const std::string &folder, const std::string &program)
{
    if (text(program, Alone).empty())
        return;
    // It is the first thing that a session on this computer starts, perhaps.
    mkdir(folder.c_str(), 0700);
    int fds[2];
    if (pipe2(fds, O_CLOEXEC) != 0)
        return;
    const int page = memfd_create("login", MFD_CLOEXEC);
    const pid_t pid = page < 0 ? -1 : fork();
    if (pid == 0) {
        close(fds[1]);
        helper(fds[0], page, folder, program);
    }
    close(fds[0]);
    if (pid < 0) {
        close(fds[1]);
        if (page >= 0)
            close(page);
        return;
    }
    fcntl(fds[1], F_SETFL, O_NONBLOCK);
    signal(SIGPIPE, SIG_IGN);
    m_ask = fds[1];
    m_said = page;
}

Login::~Login()
{
    for (const int fd : {m_ask, m_said}) {
        if (fd >= 0)
            close(fd);
    }
}

Login::Choice Login::now() const
{
    // The last one counts: start.sh writes them one after the other.
    char c = 0;
    const off_t end = m_said >= 0 ? lseek(m_said, 0, SEEK_END) : 0;
    if (end < 1 || pread(m_said, &c, 1, end - 1) != 1 || c < '0' || c > '2')
        return Off;
    return static_cast<Choice>(c - '0');
}

void Login::ask(Choice c)
{
    const char digit = static_cast<char>('0' + c);
    if (m_ask >= 0)
        [[maybe_unused]] const ssize_t n = write(m_ask, &digit, 1);
}
