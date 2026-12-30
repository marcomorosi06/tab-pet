// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "bus.h"
#include "rundir.h"
#include "sandbox.h"

#include <cstdlib>
#include <fcntl.h>
#include <poll.h>
#include <unistd.h>
#include <vector>

std::string Bus::socketOf(const std::string &address)
{
    const std::string start = "unix:path=";
    return address.rfind(start, 0) == 0 ? address.substr(start.size(), address.find_first_of(",;") - start.size()) : std::string();
}

bool Bus::inBox()
{
    const char *box = getenv("TAB_BOX");
    return box && std::string(box) == "1";
}

std::string Bus::startProxy()
{
    // The proxy is outside the box then, with the same rules, and the real buses can not be seen from here. Two of them in
    // a row do not work. main.cpp looks whether the bus is really filtered.
    if (inBox())
        return {};
    std::string dir;
    if (const std::string error = privateRunDir(&dir); !error.empty())
        return error;

    const char *env = getenv("DBUS_SESSION_BUS_ADDRESS");
    const std::string session = env && *env ? env : "unix:path=" + std::string(getenv("XDG_RUNTIME_DIR")) + "/bus";
    env = getenv("DBUS_SYSTEM_BUS_ADDRESS");
    const std::string system = env && *env ? env : "unix:path=/run/dbus/system_bus_socket";
    const std::string sessionSocket = dir + "/session", systemSocket = dir + "/system";

    int fds[2];
    if (pipe2(fds, O_CLOEXEC) != 0)
        return "No pipe for the D-Bus proxy";

    // Everything else on either bus is invisible to Tab: systemd, KWin's own methods, the portals, other programs.
    const std::vector<std::string> args = {
        TAB_DBUS_PROXY,
        "--fd=" + std::to_string(fds[1]),
        session,
        sessionSocket,
        "--filter",
        "--own=org.tabpet.Tab",
        "--see=org.kde.KWin",
        "--call=org.freedesktop.Notifications=org.freedesktop.DBus.Properties.Get@/org/freedesktop/Notifications",
        "--broadcast=org.freedesktop.Notifications=org.freedesktop.DBus.Properties.PropertiesChanged@/org/freedesktop/Notifications",
        system,
        systemSocket,
        "--filter",
        "--call=org.freedesktop.UPower=org.freedesktop.DBus.Properties.Get@/org/freedesktop/UPower/devices/DisplayDevice",
    };
    std::vector<char *> argv;
    for (const std::string &a : args)
        argv.push_back(const_cast<char *>(a.c_str()));
    argv.push_back(nullptr);

    const pid_t pid = fork();
    if (pid < 0)
        return "The D-Bus proxy could not be started";
    if (pid == 0) {
        setsid();
        Sandbox::leaveTerminal(true);
        // The proxy reads what Tab sends, so it is confined as well, before it starts.
        const char *program = TAB_DBUS_PROXY;
        if (!Sandbox::enterProxy(dir, {socketOf(session), socketOf(system)}, &program).empty())
            _exit(126);
        fcntl(fds[1], F_SETFD, 0);
        char lang[] = "LC_ALL=C";
        char *const clean[] = {lang, nullptr};
        execve(program, argv.data(), clean);
        _exit(127);
    }
    close(fds[1]);
    // The proxy writes one byte when it is ready. Our end stays open: closing it ends the proxy.
    pollfd p{fds[0], POLLIN, 0};
    char ready = 0;
    if (poll(&p, 1, 5000) != 1 || read(fds[0], &ready, 1) != 1)
        return "xdg-dbus-proxy did not start. It must be installed at " TAB_DBUS_PROXY ", version 0.1.9 or newer, and needs Linux 6.3 or newer.";
    setenv("DBUS_SESSION_BUS_ADDRESS", ("unix:path=" + sessionSocket).c_str(), 1);
    setenv("DBUS_SYSTEM_BUS_ADDRESS", ("unix:path=" + systemSocket).c_str(), 1);
    return {};
}
