// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "gate.h"

#include <algorithm>
#include <cerrno>
#include <cstdint>
#include <cstring>
#include <deque>
#include <poll.h>
#include <set>
#include <string_view>
#include <sys/socket.h>
#include <unistd.h>
#include <vector>

namespace
{
// Everything Tab uses, and nothing else. Left out on purpose: clipboard and selections, input methods, settings of the
// screens, virtual desktops, the state of lock keys, window activation, and wl_fixes, which could reuse a registry.
constexpr std::string_view Allowed[] = {
    "wl_compositor",
    "wl_subcompositor",
    "wl_shm",
    "wl_seat",
    "wl_output",
    "zxdg_output_manager_v1",
    "xdg_wm_base", // the menu and the error message
    "zxdg_decoration_manager_v1",
    "zwlr_layer_shell_v1",
    "wp_viewporter",
    "wp_fractional_scale_manager_v1",
    "wp_cursor_shape_manager_v1",
    "ext_idle_notifier_v1",
};

constexpr size_t Plenty = 256 * 1024; // bytes waiting in one direction before we stop reading
constexpr size_t MaxFds = 28; // in one message, as in libwayland
constexpr size_t PlentyFds = 256;
constexpr size_t MaxRegistries = 64;

uint32_t word(const uint8_t *message, size_t at)
{
    uint32_t w;
    std::memcpy(&w, message + at * 4, 4);
    return w;
}

// One direction.
struct Lane {
    int from, to;
    std::vector<uint8_t> in, out;
    std::deque<int> fds;
    bool ended = false;

    bool full() const { return out.size() >= Plenty || fds.size() >= PlentyFds; }

    bool receive()
    {
        uint8_t data[16 * 1024];
        alignas(cmsghdr) char control[CMSG_SPACE(sizeof(int) * 253)];
        iovec iov{data, sizeof(data)};
        msghdr m{};
        m.msg_iov = &iov;
        m.msg_iovlen = 1;
        m.msg_control = control;
        m.msg_controllen = sizeof(control);
        const ssize_t n = recvmsg(from, &m, MSG_DONTWAIT | MSG_CMSG_CLOEXEC);
        if (n < 0 && (errno == EAGAIN || errno == EINTR))
            return true;
        if (n <= 0) {
            ended = true;
            return true;
        }
        for (cmsghdr *c = CMSG_FIRSTHDR(&m); c; c = CMSG_NXTHDR(&m, c)) {
            if (c->cmsg_level != SOL_SOCKET || c->cmsg_type != SCM_RIGHTS)
                continue;
            for (size_t i = 0; i < (c->cmsg_len - CMSG_LEN(0)) / sizeof(int); ++i) {
                int fd;
                std::memcpy(&fd, CMSG_DATA(c) + i * sizeof(int), sizeof(int));
                fds.push_back(fd);
            }
        }
        in.insert(in.end(), data, data + n);
        return (m.msg_flags & MSG_CTRUNC) == 0;
    }

    // Files travel with the first bytes, so they never arrive after the message they belong to.
    bool flush()
    {
        while (!out.empty()) {
            const size_t count = std::min(fds.size(), MaxFds);
            iovec iov{out.data(), fds.size() > MaxFds ? 1 : out.size()};
            alignas(cmsghdr) char control[CMSG_SPACE(sizeof(int) * MaxFds)] = {};
            msghdr m{};
            m.msg_iov = &iov;
            m.msg_iovlen = 1;
            if (count) {
                m.msg_control = control;
                m.msg_controllen = CMSG_SPACE(sizeof(int) * count);
                cmsghdr *c = CMSG_FIRSTHDR(&m);
                c->cmsg_level = SOL_SOCKET;
                c->cmsg_type = SCM_RIGHTS;
                c->cmsg_len = CMSG_LEN(sizeof(int) * count);
                for (size_t i = 0; i < count; ++i)
                    std::memcpy(CMSG_DATA(c) + i * sizeof(int), &fds[i], sizeof(int));
            }
            const ssize_t n = sendmsg(to, &m, MSG_DONTWAIT | MSG_NOSIGNAL);
            if (n < 0)
                return errno == EAGAIN || errno == EINTR;
            for (size_t i = 0; i < count; ++i) {
                close(fds.front());
                fds.pop_front();
            }
            out.erase(out.begin(), out.begin() + n);
        }
        return true;
    }
};

class Rules
{
public:
    enum Verdict { Pass, Drop, End };

    Verdict request(const uint8_t *m, size_t size)
    {
        const uint32_t object = word(m, 0), opcode = word(m, 1) & 0xffff;
        if (object == 1 && opcode == 1) { // wl_display.get_registry
            if (size != 12 || m_registries.size() >= MaxRegistries)
                return End;
            m_registries.insert(word(m, 2));
        } else if (m_registries.count(object)) { // wl_registry.bind
            return opcode == 0 && size >= 12 && m_names.count(word(m, 2)) ? Pass : End;
        }
        return Pass;
    }

    Verdict event(const uint8_t *m, size_t size)
    {
        const uint32_t object = word(m, 0), opcode = word(m, 1) & 0xffff;
        // wl_display.delete_id. A registry is never deleted, because only wl_fixes could do that. So this number was used for
        // something else when the registry was asked for, and the two can not be told apart any more.
        if (object == 1 && opcode == 1)
            return size == 12 && !m_registries.count(word(m, 2)) ? Pass : End;
        if (!m_registries.count(object))
            return Pass;
        if (size < 12)
            return End;
        const uint32_t name = word(m, 2);
        if (opcode == 1) // wl_registry.global_remove
            return m_names.count(name) ? Pass : Drop;
        if (opcode != 0 || size < 20)
            return Drop;
        const uint32_t length = word(m, 3); // with the zero at the end
        if (length < 1 || length > size - 16)
            return End;
        const std::string_view interface(reinterpret_cast<const char *>(m) + 16, length - 1);
        if (std::find(std::begin(Allowed), std::end(Allowed), interface) == std::end(Allowed))
            return Drop;
        m_names.insert(name);
        return Pass;
    }

private:
    std::set<uint32_t> m_registries; // objects of Tab that are a wl_registry; they stay until the end
    std::set<uint32_t> m_names; // globals it has been told about
};

// Whole messages only. Returns false if the connection must end.
template<typename Judge>
bool sort(Lane &lane, Judge judge)
{
    size_t at = 0;
    while (lane.in.size() - at >= 8) {
        const uint8_t *m = lane.in.data() + at;
        const size_t size = word(m, 1) >> 16;
        if (size < 8 || size % 4 != 0)
            return false;
        if (lane.in.size() - at < size)
            break;
        const Rules::Verdict v = judge(m, size);
        if (v == Rules::End)
            return false;
        if (v == Rules::Pass)
            lane.out.insert(lane.out.end(), m, m + size);
        at += size;
    }
    lane.in.erase(lane.in.begin(), lane.in.begin() + static_cast<ptrdiff_t>(at));
    return true;
}
}

void Gate::run(int client, int compositor)
{
    Lane up{client, compositor, {}, {}, {}}, down{compositor, client, {}, {}, {}};
    Rules rules;
    while (true) {
        const auto events = [](const Lane &reading, const Lane &writing) {
            return static_cast<short>((reading.full() ? 0 : POLLIN) | (writing.out.empty() ? 0 : POLLOUT));
        };
        pollfd p[2] = {{client, events(up, down), 0}, {compositor, events(down, up), 0}};
        if (poll(p, 2, -1) < 0) {
            if (errno == EINTR)
                continue;
            return;
        }
        if ((p[0].revents & (POLLIN | POLLHUP | POLLERR)) && !up.full() && !up.receive())
            return;
        if ((p[1].revents & (POLLIN | POLLHUP | POLLERR)) && !down.full() && !down.receive())
            return;
        const bool ok = sort(up, [&](const uint8_t *m, size_t size) {
            return rules.request(m, size);
        }) && sort(down, [&](const uint8_t *m, size_t size) {
            return rules.event(m, size);
        });
        if (!ok || !up.flush() || !down.flush())
            return;
        if (up.ended || down.ended) {
            // What was said before, like the reason for an error, is still delivered if the other side takes it soon.
            Lane &last = up.ended ? up : down;
            pollfd w{last.to, POLLOUT, 0};
            while (!last.out.empty() && poll(&w, 1, 500) == 1 && last.flush()) { }
            return;
        }
    }
}
