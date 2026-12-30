// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "wayland.h"
#include "gate.h"
#include "rundir.h"
#include "sandbox.h"

#include <csignal>
#include <cstdlib>
#include <cstring>
#include <fcntl.h>
#include <sys/socket.h>
#include <sys/un.h>
#include <unistd.h>
#include <wayland-client.h>

extern "C" {
#include "security-context-v1-client-protocol.h"
}

namespace
{
int door = -1;

const wl_registry_listener Listener = {
    [](void *data, wl_registry *registry, uint32_t name, const char *interface, uint32_t) {
        if (std::strcmp(interface, wp_security_context_manager_v1_interface.name) == 0)
            *static_cast<void **>(data) = wl_registry_bind(registry, name, &wp_security_context_manager_v1_interface, 1);
    },
    [](void *, wl_registry *, uint32_t) {},
};

std::string setUp(wl_display *display, int listener, int closing)
{
    void *found = nullptr;
    wl_registry *registry = wl_display_get_registry(display);
    wl_registry_add_listener(registry, &Listener, &found);
    if (wl_display_roundtrip(display) < 0)
        return "The compositor did not answer";
    if (!found)
        return "The compositor does not support security contexts, or Tab was started by a program that already has one";
    auto *manager = static_cast<wp_security_context_manager_v1 *>(found);
    wp_security_context_v1 *context = wp_security_context_manager_v1_create_listener(manager, listener, closing);
    wp_security_context_v1_set_sandbox_engine(context, "org.tabpet");
    wp_security_context_v1_set_app_id(context, "org.tabpet.Tab");
    wp_security_context_v1_set_instance_id(context, std::to_string(getpid()).c_str());
    wp_security_context_v1_commit(context);
    wp_security_context_v1_destroy(context);
    // The answer to this comes after the compositor has accepted everything above.
    if (wl_display_roundtrip(display) < 0)
        return "The compositor refused the security context";
    return {};
}

// in: the end for Tab.
std::string startGate(int out, int *in)
{
    int pair[2], ready[2];
    if (socketpair(AF_UNIX, SOCK_STREAM, 0, pair) != 0 || pipe2(ready, O_CLOEXEC) != 0)
        return "No connection to the Wayland filter";
    const pid_t pid = fork();
    if (pid == 0) {
        setsid();
        signal(SIGPIPE, SIG_IGN);
        Sandbox::leaveTerminal(true);
        // The other descriptors belong to Tab, and some tell its helpers when it has ended.
        if (!Sandbox::keepOnly({pair[1], out, ready[1]}))
            _exit(1);
        if (!Sandbox::enter(Sandbox::Role::Filter).empty() || !Sandbox::closeDoor(Sandbox::Role::Filter).empty() || write(5, "x", 1) != 1)
            _exit(1);
        close(5);
        Gate::run(3, 4);
        _exit(0);
    }
    close(pair[1]);
    close(ready[1]);
    char c = 0;
    const bool ok = pid > 0 && read(ready[0], &c, 1) == 1;
    close(ready[0]);
    if (!ok) {
        close(pair[0]);
        return "The Wayland filter could not be isolated";
    }
    *in = pair[0];
    return {};
}
}

std::string Wayland::enterContext()
{
    unsetenv("WAYLAND_SOCKET"); // an open connection from somebody else would go around this
    std::string dir;
    if (const std::string error = privateRunDir(&dir); !error.empty())
        return error;
    const std::string path = dir + "/wayland";
    sockaddr_un a{};
    a.sun_family = AF_UNIX;
    if (path.size() >= sizeof(a.sun_path))
        return "The path of the runtime folder is too long";
    std::memcpy(a.sun_path, path.c_str(), path.size() + 1);
    unlink(path.c_str());

    const int listener = socket(AF_UNIX, SOCK_STREAM | SOCK_CLOEXEC, 0);
    int pipe[2] = {-1, -1};
    std::string error;
    if (listener < 0 || bind(listener, reinterpret_cast<sockaddr *>(&a), sizeof(a)) != 0 || listen(listener, 4) != 0 || pipe2(pipe, O_CLOEXEC) != 0) {
        error = "The socket for the compositor could not be created";
    } else if (wl_display *display = wl_display_connect(nullptr)) {
        error = setUp(display, listener, pipe[0]);
        wl_display_disconnect(display);
    } else {
        error = "There is no Wayland compositor. Tab does not run on X11";
    }
    for (const int fd : {listener, pipe[0]}) {
        if (fd >= 0)
            close(fd);
    }
    door = pipe[1];
    if (!error.empty())
        return error;

    // This process connects, so the compositor knows the window by our process number. The gate then takes over.
    const int out = socket(AF_UNIX, SOCK_STREAM | SOCK_CLOEXEC, 0);
    const bool connected = out >= 0 && connect(out, reinterpret_cast<sockaddr *>(&a), sizeof(a)) == 0;
    unlink(path.c_str());
    int in = -1;
    if (!connected)
        error = "The compositor does not accept restricted connections";
    else
        error = startGate(out, &in);
    if (out >= 0)
        close(out);
    if (error.empty())
        setenv("WAYLAND_SOCKET", std::to_string(in).c_str(), 1);
    return error;
}

void Wayland::leaveDoor()
{
    if (door >= 0)
        close(door);
    door = -1;
}
