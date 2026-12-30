// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "gate.h"
#include <QTest>
#include <cstring>
#include <fcntl.h>
#include <poll.h>
#include <sys/socket.h>
#include <thread>
#include <unistd.h>
#include <wayland-server.h>

// Plays Tab on one side and the compositor on the other, byte by byte.
class TestGate : public QObject
{
    Q_OBJECT
    int m_tab = -1, m_kwin = -1;
    std::thread m_gate;

    static QByteArray message(quint32 object, quint16 opcode, const QByteArray &body = {})
    {
        const quint32 head[2] = {object, quint32((body.size() + 8) << 16) | opcode};
        return QByteArray(reinterpret_cast<const char *>(head), 8) + body;
    }
    static QByteArray number(quint32 n) { return QByteArray(reinterpret_cast<const char *>(&n), 4); }
    static QByteArray string(QByteArray s)
    {
        const quint32 length = quint32(s.size()) + 1;
        s.append(4 - s.size() % 4, '\0');
        return number(length) + s;
    }
    static QByteArray global(quint32 registry, quint32 name, const char *interface) { return message(registry, 0, number(name) + string(interface) + number(1)); }
    static QByteArray bind(quint32 registry, quint32 name, const char *interface) { return message(registry, 0, number(name) + string(interface) + number(1) + number(9)); }
    static QByteArray getRegistry(quint32 id) { return message(1, 1, number(id)); }

    static void say(int fd, const QByteArray &data) { QCOMPARE(::send(fd, data.constData(), size_t(data.size()), MSG_NOSIGNAL), ssize_t(data.size())); }
    // Everything that arrives until it has been quiet for a moment. "closed" at the end if the connection is gone.
    static QByteArray hear(int fd)
    {
        QByteArray all;
        pollfd p{fd, POLLIN, 0};
        while (poll(&p, 1, 100) == 1) {
            char data[4096];
            const ssize_t n = recv(fd, data, sizeof(data), MSG_DONTWAIT);
            if (n <= 0)
                return all + "closed";
            all.append(data, n);
        }
        return all;
    }

private Q_SLOTS:
    void init()
    {
        int a[2], b[2];
        QVERIFY(socketpair(AF_UNIX, SOCK_STREAM, 0, a) == 0 && socketpair(AF_UNIX, SOCK_STREAM, 0, b) == 0);
        m_tab = a[0];
        m_kwin = b[0];
        m_gate = std::thread([client = a[1], compositor = b[1]] {
            Gate::run(client, compositor);
            close(client);
            close(compositor);
        });
    }
    void cleanup()
    {
        close(m_tab);
        close(m_kwin);
        m_gate.join();
    }
    void hidesTheRest()
    {
        say(m_tab, getRegistry(2));
        QCOMPARE(hear(m_kwin), getRegistry(2));
        QByteArray shown, hidden;
        quint32 name = 1;
        for (const char *i : {"wl_compositor", "wl_seat", "zwlr_layer_shell_v1"})
            shown += global(2, name++, i);
        for (const char *i : {"ext_data_control_manager_v1", "wl_data_device_manager", "zwp_input_method_manager_v2", "zwp_input_method_v1", "kde_output_management_v2",
                              "org_kde_kwin_keystate", "wl_fixes", "wp_security_context_manager_v1", "something_new_v1", "wl_sea", "wl_seat2", ""})
            hidden += global(2, name++, i);
        say(m_kwin, shown + hidden + message(2, 1, number(name - 1)) + message(2, 1, number(1)));
        QCOMPARE(hear(m_tab), shown + message(2, 1, number(1)));
    }
    void allowsWhatItShowed()
    {
        say(m_tab, getRegistry(2));
        say(m_kwin, global(2, 7, "wl_shm"));
        QCOMPARE(hear(m_tab), global(2, 7, "wl_shm"));
        say(m_tab, bind(2, 7, "wl_shm"));
        QCOMPARE(hear(m_kwin), getRegistry(2) + bind(2, 7, "wl_shm"));
    }
    void endsOnAForbiddenBind()
    {
        say(m_tab, getRegistry(2) + getRegistry(3));
        hear(m_kwin);
        say(m_kwin, global(3, 8, "ext_data_control_manager_v1"));
        QCOMPARE(hear(m_tab), QByteArray());
        say(m_tab, bind(3, 8, "wl_shm"));
        QCOMPARE(hear(m_kwin), QByteArray("closed"));
        QCOMPARE(hear(m_tab), QByteArray("closed"));
    }
    void endsOnADeletedRegistry()
    {
        // A request and a registry with the same number. The compositor finishes the first and then creates the second.
        // Taking "deleted" as the end of the registry would let everything through from here on.
        say(m_tab, message(1, 0, number(2)) + getRegistry(2));
        QCOMPARE(hear(m_kwin), message(1, 0, number(2)) + getRegistry(2));
        say(m_kwin, message(2, 0, number(0)) + message(1, 1, number(2)) + global(2, 1, "ext_data_control_manager_v1"));
        QCOMPARE(hear(m_tab), QByteArray("closed"));
    }
    void numbersAreUsedAgain()
    {
        // What libwayland does all the time, without a registry: ask, get the answer, use the number again.
        say(m_tab, getRegistry(2) + message(1, 0, number(3)));
        hear(m_kwin);
        const QByteArray done = message(3, 0, number(0)) + message(1, 1, number(3));
        for (int i = 0; i < 3; ++i) {
            say(m_kwin, done);
            QCOMPARE(hear(m_tab), done);
            say(m_tab, message(1, 0, number(3)));
            QCOMPARE(hear(m_kwin), message(1, 0, number(3)));
        }
    }
    void aRealServer_data()
    {
        QTest::addColumn<QByteArray>("first");
        QTest::addColumn<bool>("trick");
        QTest::newRow("plain") << QByteArray() << false;
        QTest::newRow("same number twice") << message(1, 0, number(2)) << true;
    }
    void aRealServer()
    {
        QFETCH(QByteArray, first);
        QFETCH(bool, trick);
        wl_display *display = wl_display_create();
        static int bound;
        bound = 0;
        const auto onBind = [](wl_client *, void *, uint32_t, uint32_t) {
            ++bound;
        };
        // The clipboard stands for everything hidden.
        wl_global *hidden = wl_global_create(display, &wl_data_device_manager_interface, 1, nullptr, onBind);
        wl_global *shown = wl_global_create(display, &wl_compositor_interface, 1, nullptr, onBind);
        wl_client *client = wl_client_create(display, dup(m_kwin));
        QVERIFY(hidden && shown && client);
        const QByteArray want = bind(2, wl_global_get_name(hidden, client), "wl_data_device_manager");
        const auto serve = [&] {
            for (int i = 0; i < 10; ++i) {
                wl_event_loop_dispatch(wl_display_get_event_loop(display), 20);
                wl_display_flush_clients(display);
            }
        };
        ::send(m_tab, (first + getRegistry(2)).constData(), size_t(first.size()) + 12, MSG_NOSIGNAL);
        serve();
        const QByteArray seen = hear(m_tab);
        QVERIFY(!seen.contains("wl_data_device_manager"));
        QCOMPARE(seen.contains("wl_compositor"), !trick);
        QCOMPARE(seen.endsWith("closed"), trick);
        if (!trick) {
            ::send(m_tab, want.constData(), size_t(want.size()), MSG_NOSIGNAL);
            serve();
            QCOMPARE(hear(m_tab), QByteArray("closed"));
        }
        QCOMPARE(bound, 0);
        wl_display_destroy_clients(display);
        wl_display_destroy(display);
    }
    void endsOnNonsense_data()
    {
        QTest::addColumn<QByteArray>("bytes");
        QTest::newRow("no size") << number(5) + number(0);
        QTest::newRow("crooked size") << number(5) + number(9 << 16) + number(0);
        QTest::newRow("long registry") << message(1, 1, number(2) + number(3));
    }
    void endsOnNonsense()
    {
        QFETCH(QByteArray, bytes);
        say(m_tab, bytes);
        QCOMPARE(hear(m_tab), QByteArray("closed"));
    }
    void badNameLength()
    {
        say(m_tab, getRegistry(2));
        QCOMPARE(hear(m_kwin), getRegistry(2));
        say(m_kwin, message(2, 0, number(1) + number(5000) + number(0)));
        QCOMPARE(hear(m_tab), QByteArray("closed"));
    }
    void piecesAndLargeAmounts()
    {
        const QByteArray m = message(20, 3, QByteArray(400, 'x'));
        for (const char c : m)
            say(m_tab, QByteArray(1, c));
        QCOMPARE(hear(m_kwin), m);
        // More than fits into the sockets: the other side reads late, and nothing is lost.
        const QByteArray big = message(20, 3, QByteArray(32000, 'y'));
        std::thread writer([&] {
            for (int i = 0; i < 100; ++i)
                ::send(m_kwin, big.constData(), size_t(big.size()), MSG_NOSIGNAL);
        });
        QTest::qWait(200);
        const QByteArray got = hear(m_tab);
        writer.join();
        QVERIFY(got == big.repeated(100));
    }
    void files()
    {
        // 40 files, so more than fit into one message, each with one request.
        int pipes[40][2];
        for (auto &p : pipes) {
            QCOMPARE(pipe(p), 0);
            const QByteArray m = message(20, 1, number(0));
            alignas(cmsghdr) char control[CMSG_SPACE(sizeof(int))] = {};
            iovec iov{const_cast<char *>(m.constData()), size_t(m.size())};
            msghdr h{};
            h.msg_iov = &iov;
            h.msg_iovlen = 1;
            h.msg_control = control;
            h.msg_controllen = sizeof(control);
            cmsghdr *c = CMSG_FIRSTHDR(&h);
            c->cmsg_level = SOL_SOCKET;
            c->cmsg_type = SCM_RIGHTS;
            c->cmsg_len = CMSG_LEN(sizeof(int));
            memcpy(CMSG_DATA(c), &p[1], sizeof(int));
            QCOMPARE(sendmsg(m_tab, &h, 0), ssize_t(m.size()));
            close(p[1]);
        }
        int bytes = 0, next = 0;
        pollfd p{m_kwin, POLLIN, 0};
        while (poll(&p, 1, 200) == 1) {
            char data[4096];
            alignas(cmsghdr) char control[CMSG_SPACE(sizeof(int) * 28)];
            iovec iov{data, sizeof(data)};
            msghdr h{};
            h.msg_iov = &iov;
            h.msg_iovlen = 1;
            h.msg_control = control;
            h.msg_controllen = sizeof(control);
            bytes += int(recvmsg(m_kwin, &h, 0));
            QVERIFY(!(h.msg_flags & MSG_CTRUNC));
            for (cmsghdr *c = CMSG_FIRSTHDR(&h); c; c = CMSG_NXTHDR(&h, c)) {
                for (size_t i = 0; i < (c->cmsg_len - CMSG_LEN(0)) / sizeof(int); ++i) {
                    int fd;
                    memcpy(&fd, CMSG_DATA(c) + i * sizeof(int), sizeof(int));
                    const char id = char(next);
                    QCOMPARE(write(fd, &id, 1), ssize_t(1));
                    close(fd);
                    char back = -1;
                    QCOMPARE(read(pipes[next][0], &back, 1), ssize_t(1));
                    QCOMPARE(int(back), next++); // in order
                }
            }
            QVERIFY(next * 12 >= bytes); // never later than the request
        }
        QCOMPARE(next, 40);
        QCOMPARE(bytes, 40 * 12);
        for (auto &q : pipes) {
            char c;
            QCOMPARE(read(q[0], &c, 1), ssize_t(0)); // the gate kept no copy
            close(q[0]);
        }
    }
    void lastWords()
    {
        const QByteArray error = message(1, 0, number(1) + number(0) + string("reason"));
        say(m_kwin, error);
        shutdown(m_kwin, SHUT_WR);
        QCOMPARE(hear(m_tab), error + "closed");
    }
};
QTEST_GUILESS_MAIN(TestGate)
#include "test_gate.moc"
