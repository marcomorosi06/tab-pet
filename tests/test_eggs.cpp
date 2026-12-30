// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What nobody tells the user about: it is there, it ends, and it leaves nothing behind. And what the others do when Tab is
// taken away from them, and what happens under the top of the screen. Without TAB_TEST_ALL some of it is only a sample.
#include "engine.h"

#include <QImage>
#include <QPainter>
#include <QRegularExpression>
#include <QTest>
#include <cmath>

class TestEggs : public QObject
{
    Q_OBJECT
    int m_n = 0;
    bool skips(int one = 3) { return m_n++ % one && !qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    double number(Engine &e, const char *what) { return ask(e, what).toNumber(); }
    void start(Engine &e, const QString &fit, double at = 0.5, int wide = 1600, int high = 900)
    {
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {50});
        e.call("outfit", {fit});
        e.call("start", {wide, high, at, QStringLiteral("still")});
        wait(e, 600);
    }
    void wait(Engine &e, double ms)
    {
        QImage dot(4, 4, QImage::Format_ARGB32_Premultiplied);
        for (int k = 0; k * 16 < ms; ++k) {
            e.advance(16);
            if (k % 7)
                continue;
            QPainter p(&dot);
            e.paint(&p);
        }
    }
    bool waitFor(Engine &e, const char *what, double ms)
    {
        for (double t = 0; t < ms && now(e) != QLatin1String(what); t += 16)
            e.advance(16);
        return now(e) == QLatin1String(what);
    }
    QStringList list(const char *of, const QJSValueList &args = {})
    {
        Engine e;
        const QJSValue all = e.call(of, args);
        QStringList l;
        for (int i = 0; i < all.property(QStringLiteral("length")).toInt(); ++i)
            l << all.property(i).toString();
        return l;
    }
    void outfits_data()
    {
        QTest::addColumn<QString>("fit");
        for (const QString &fit : list("outfits"))
            QTest::newRow(qPrintable(fit)) << fit;
    }
    void knocks(Engine &e, int n, int pause)
    {
        for (int k = 0; k < n; ++k) {
            e.call("pat");
            wait(e, pause);
        }
    }
    // Everything is as it was.
    QByteArray leftOver(Engine &e)
    {
        const QString who = ask(e, "who").toString(), wrong = ask(e, "wrong").toString();
        if (!who.isEmpty() || !wrong.isEmpty() || std::abs(number(e, "y")) > 0.01 || std::abs(number(e, "spin")) > 0.1 || number(e, "flung") > 0)
            return (who + QStringLiteral(" | ") + wrong).toLatin1();
        return {};
    }
    static DesktopInfo windowAt(int room)
    {
        DesktopInfo d;
        d.area = QSize(1600, 900);
        WindowInfo w{1, QRect(300, room, 1000, 500), false, 300, 1300};
        w.parts = {300, 1300};
        d.windows = {w};
        return d;
    }
    // Puts it down on a window, and moves that so far up that there is only so much room above it.
    void upThere(Engine &e, int room)
    {
        e.setWindows(windowAt(240), 1);
        const double x = e.state().x;
        for (int k = 0; k < 90; ++k) {
            e.call("hold", {x, 40 + 700.0 * k / 90});
            e.advance(16);
        }
        for (int k = 0; k < 10; ++k) {
            e.call("hold", {x, 740});
            e.advance(16);
        }
        e.call("drop");
        wait(e, 4000);
        QCOMPARE(int(number(e, "win")), 1);
        e.setWindows(windowAt(room), 1);
        wait(e, 1500);
        QCOMPARE(int(number(e, "win")), 1);
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // Ten knocks, one after the other. Nine are not enough, and ten in a minute are not either.
    void knocking_data() { outfits_data(); }
    void knocking()
    {
        QFETCH(QString, fit);
        Engine few, slow;
        start(few, fit);
        knocks(few, 9, 300);
        QVERIFY(now(few) != QLatin1String("egg"));
        start(slow, fit);
        knocks(slow, 14, 1700);
        QVERIFY(now(slow) != QLatin1String("egg"));
        for (const auto &[wide, high, at] : {std::tuple(1600, 900, 0.5), std::tuple(1600, 900, 0.02), std::tuple(1024, 600, 0.97), std::tuple(640, 480, 0.4), std::tuple(1920, 1080, 0.7)}) {
            if (skips(3))
                continue;
            const QByteArray where = fit.toLatin1() + ' ' + QByteArray::number(wide) + ' ' + QByteArray::number(at);
            Engine e;
            start(e, fit, at, wide, high);
            const QString hat = ask(e, "hat").toString();
            knocks(e, 10, 300);
            QVERIFY2(now(e) == QLatin1String("egg"), where.constData());
            for (double t = 0; t < 60000 && now(e) == QLatin1String("egg"); t += 16) {
                e.advance(16);
                QVERIFY2(e.state().x >= 0 && e.state().x <= wide, where.constData());
            }
            QVERIFY2(waitFor(e, "calm", 30000), where.constData());
            wait(e, 12000);
            QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
            QCOMPARE(ask(e, "hat").toString(), hat);
            QCOMPARE(ask(e, "outfit").toString(), fit);
        }
    }
    // Whatever comes between.
    void interrupted_data() { outfits_data(); }
    void interrupted()
    {
        QFETCH(QString, fit);
        for (int how = 0; how < 4; ++how)
            for (const int at : {700, 2600, 4700}) {
                if (skips(5))
                    continue;
                const QByteArray where = fit.toLatin1() + " by " + QByteArray::number(how) + " at " + QByteArray::number(at);
                Engine e;
                start(e, fit);
                const QString hat = ask(e, "hat").toString();
                knocks(e, 10, 300);
                wait(e, at);
                const double x = e.state().x;
                if (how == 0) {
                    for (int k = 0; k < 40; ++k) {
                        e.call("hold", {x + k * 3, 200});
                        e.advance(16);
                    }
                    e.call("drop");
                } else if (how == 1) {
                    e.call("ball", {true});
                    wait(e, 2500);
                    e.call("ball", {false});
                } else if (how == 2) {
                    e.call("toy", {true, x + 100, 240});
                    wait(e, 2500);
                    e.call("toy", {false});
                } else
                    e.call("play", {QStringLiteral("wave")});
                QVERIFY2(waitFor(e, "calm", 60000), where.constData());
                wait(e, 14000);
                QVERIFY2(waitFor(e, "calm", 60000), where.constData());
                QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
                QCOMPARE(ask(e, "hat").toString(), hat);
            }
    }
    // How it comes down, and the one that has a parachute.
    void arrivals_data() { outfits_data(); }
    void arrivals()
    {
        QFETCH(QString, fit);
        for (const double at : {0.5, 0.02, 0.98, 0.3}) {
            if (skips(3))
                continue;
            Engine e;
            start(e, fit, at);
            const QString hat = ask(e, "hat").toString();
            e.call("luck", {QStringLiteral("lands")});
            e.call("play", {QStringLiteral("arrival"), true});
            QVERIFY(waitFor(e, "calm", 30000));
            wait(e, 12000);
            QVERIFY2(leftOver(e).isEmpty(), (fit.toLatin1() + ": " + leftOver(e)).constData());
            QCOMPARE(ask(e, "hat").toString(), hat);
        }
        Engine e;
        start(e, fit);
        e.call("luck", {QStringLiteral("lands")});
        const double x = e.state().x;
        for (int k = 0; k < 24; ++k) {
            e.call("hold", {x, 40 + k * 24});
            e.advance(16);
        }
        e.call("drop");
        double fastest = 0, before = -e.state().y;
        bool opened = false;
        for (double t = 0; t < 30000 && now(e) != QLatin1String("calm"); t += 16) {
            e.advance(16);
            const double h = -e.state().y;
            opened = opened || (now(e) == QLatin1String("thrown") && ask(e, "who").toString().contains(QLatin1String("Thing")) && h > 200);
            if (opened && t > 1500)
                fastest = qMax(fastest, (before - h) / 0.016);
            before = h;
        }
        QCOMPARE(now(e), QStringLiteral("calm"));
        QCOMPARE(opened, fit == QLatin1String("economist"));
        if (opened)
            QVERIFY2(fastest < 420, qPrintable(QString::number(fastest)));
        wait(e, 12000);
        QVERIFY2(leftOver(e).isEmpty(), (fit.toLatin1() + ": " + leftOver(e)).constData());
    }
    // On the right day, in the right clothes, once. On no other day, and not for somebody who does not want to have seasons.
    void feasts()
    {
        const struct { int month, day; const char *fit; bool on, cake; } days[] = {
            {3, 14, "professor", true, true}, {3, 15, "caesar", true, true}, {4, 21, "centurion", true, true}, {11, 4, "pharaoh", true, true}, {10, 31, "economist", true, true},
            {4, 1, "chef", true, true}, {4, 4, "coder", true, true}, {4, 4, "wizard", true, false}, {3, 15, "professor", true, false}, {3, 14, "professor", false, false}, {8, 9, "zeus", true, false}};
        // For how long it is watched, and for how long after that.
        const bool all = qEnvironmentVariableIsSet("TAB_TEST_ALL");
        const double patience = (all ? 40 : 6) * 60e3, after = (all ? 30 : 1) * 60e3;
        for (const auto &d : days) {
            const QByteArray where = QByteArray(d.fit) + ' ' + QByteArray::number(d.month) + ' ' + QByteArray::number(d.day);
            Engine e;
            e.call("time", {12, d.month, d.day});
            e.call("seasons", {d.on});
            e.call("bond", {50});
            e.call("outfit", {QString::fromLatin1(d.fit)});
            e.call("start", {1600, 900, 0.5, all ? QStringLiteral("normal") : QStringLiteral("lively")});
            int cakes = 0;
            QString was;
            for (double t = 0, until = patience; t < until;) {
                const double dt = e.state().moving || e.state().nextWake < 0 ? 16 : qBound(1.0, e.state().nextWake, 60e3);
                e.advance(dt);
                t += dt;
                const QString is = now(e);
                if (is != was && is == QLatin1String("feast") && !cakes++)
                    until = t + after;
                was = is;
            }
            QVERIFY2(cakes == (d.cake ? 1 : 0), (where + ' ' + QByteArray::number(cakes)).constData());
        }
    }
    // In these two days there are presents as well as rockets. By day more of the presents, in the night itself more of the rockets, and on
    // the last evening it does not go to bed.
    void whatComesMore()
    {
        const struct { int hour, month, day; double least, most; bool naps; } days[] = {
            {15, 12, 25, 0, 0, true}, {23, 12, 30, 0, 0, true}, {4, 12, 31, 0.3, 1.1, true}, {21, 12, 31, 2, 5, true}, {23, 12, 31, 2, 5, false},
            {1, 1, 1, 2, 5, true}, {15, 1, 1, 0.3, 1.1, true}, {12, 1, 3, 0, 0, true}, {12, 1, 7, 0, 0, true}};
        for (const auto &d : days) {
            const QByteArray where = QByteArray::number(d.day) + '.' + QByteArray::number(d.month) + ' ' + QByteArray::number(d.hour) + 'h';
            QHash<QString, int> n;
            // Now and then it is in the mood for more, and now and then for less: that does not matter here.
            for (int k = 0; k < 4; ++k) {
                Engine e;
                e.call("time", {d.hour, d.month, d.day});
                e.call("start", {1600, 900, 0.5, QStringLiteral("normal")});
                e.advance(16);
                e.advance(k * 6 * 60e3);
                for (int i = 0; i < (d.most > 0 ? 5000 : 1000); ++i)
                    ++n[e.call("idea").toString()];
            }
            const double gifts = n.value(QStringLiteral("gift")), rockets = n.value(QStringLiteral("fireworks"));
            QVERIFY2((gifts > 0) == (d.month == 12 || d.day <= 6), where.constData());
            if (gifts > 0)
                QVERIFY2(rockets / gifts >= d.least && rockets / gifts <= d.most, (where + ' ' + QByteArray::number(rockets / gifts)).constData());
            QVERIFY2(d.naps || !n.contains(QStringLiteral("asleep")), where.constData());
        }
    }
    // Midnight, and a new year. Whatever Tab was busy with, a rocket comes next, once. Nobody sleeps through that. Whoever wants to have quiet
    // has it, and whoever is not there sees it when they are back.
    void midnight()
    {
        const struct { const char *how; double within; } ways[] = {
            {"idle", 6e3}, {"asleep", 50e3}, {"busy", 90e3}, {"window", 6e3}, {"dressed", 6e3}, {"game", 45e3}, {"started", 60e3}, {"back", 90e3}, {"lively", 6e3},
            {"away", -1}, {"dnd", -1}, {"quiet", -1}, {"still", -1}, {"seasons", -1}, {"tomorrow", -1}};
        for (const auto &w : ways) {
            const QLatin1String how(w.how);
            Engine e;
            e.call("time", {23, 12, 31});
            e.call("seasons", {how != QLatin1String("seasons")});
            e.call("outfit", {how == QLatin1String("dressed") ? QStringLiteral("zeus") : QStringLiteral("season")});
            const bool set = how == QLatin1String("quiet") || how == QLatin1String("still") || how == QLatin1String("lively");
            if (how == QLatin1String("started"))
                e.call("time", {0, 1, 1});
            e.call("start", {1600, 900, 0.5, set ? QString(how) : QStringLiteral("normal")});
            wait(e, 16);
            // It always goes for a little stroll first.
            if (how != QLatin1String("started") && how != QLatin1String("quiet") && how != QLatin1String("still"))
                QVERIFY2(waitFor(e, "stroll", 30e3) && waitFor(e, "calm", 60e3), w.how);
            if (how == QLatin1String("window")) {
                DesktopInfo d;
                d.area = QSize(1440, 810);
                d.windows = {WindowInfo{1, QRect(300, 520, 700, 280), false, 300, 1000}};
                e.setWindows(d, 0.9);
                e.call("play", {QStringLiteral("visit")});
                QVERIFY(waitFor(e, "calm", 60e3));
                QCOMPARE(ask(e, "win").toInt(), 1);
            } else if (how == QLatin1String("asleep")) {
                e.call("play", {QStringLiteral("turnsin")});
                QVERIFY(waitFor(e, "asleep", 60000));
                wait(e, 9000);
            } else if (how == QLatin1String("busy")) {
                e.call("play", {QStringLiteral("coffee")});
                wait(e, 2000);
            } else if (how == QLatin1String("game")) {
                e.call("ball", {true});
                wait(e, 3000);
            } else if (how == QLatin1String("away") || how == QLatin1String("back")) {
                e.call("desktop", {QStringLiteral("away"), true});
                wait(e, 9000);
            } else if (how == QLatin1String("dnd")) {
                e.call("desktop", {how, true});
                wait(e, 5000);
            }
            if (how == QLatin1String("tomorrow"))
                e.call("time", {0, 1, 2});
            else
                e.call("time", {0, 1, 1});
            if (how == QLatin1String("game") || how == QLatin1String("back")) {
                // Nothing yet.
                QVERIFY2(!waitFor(e, "fireworks", 40000), w.how);
                if (how == QLatin1String("game"))
                    e.call("ball", {false});
                else
                    e.call("desktop", {QStringLiteral("away"), false});
            }
            QVERIFY2(waitFor(e, "fireworks", w.within < 0 ? 90e3 : w.within) == (w.within > 0), w.how);
            if (w.within < 0)
                continue;
            // Taken away from it before the first one is up: then it comes back to that.
            wait(e, 2200);
            for (int k = 0; k < 60; ++k) {
                e.call("hold", {700 + k * 3, 220});
                e.advance(16);
            }
            e.call("drop");
            QVERIFY2(waitFor(e, "fireworks", 45e3), w.how);
            bool up = false;
            QSet<QString> after;
            for (double t = 0; t < 60e3 && now(e) == QLatin1String("fireworks"); t += 16) {
                e.advance(16);
                up = up || ask(e, "actors").toInt() > 0;
            }
            QVERIFY2(up, w.how);
            // That was it, also when it is told the time again.
            e.call("time", {0, 1, 1});
            for (double t = 0; t < 40e3; t += 16) {
                e.advance(16);
                after << now(e);
            }
            QVERIFY2(!after.contains(QStringLiteral("fireworks")), w.how);
        }
    }
    // The ball, and the mirror: everybody has a way of their own.
    void ownWays_data() { outfits_data(); }
    void ownWays()
    {
        QFETCH(QString, fit);
        for (const bool rolls : {false, true})
            for (const double at : {0.5, 0.94, 0.2}) {
                if (skips(4))
                    continue;
                Engine e;
                start(e, fit, at);
                e.call("luck", {QStringLiteral("manners")});
                e.call("ball", {true});
                wait(e, 1200);
                const double x = e.state().x, s = x > 800 ? -1 : 1, px = qBound(40.0, x + s * 280, 1560.0);
                for (int k = 0; k < 30; ++k) {
                    e.call("ballHold", {px, rolls ? 24 : 160});
                    e.advance(16);
                }
                for (int k = 0; k < 6 && !rolls; ++k) {
                    e.call("ballHold", {px - s * 14 * k, 160 + 8 * k});
                    e.advance(16);
                }
                e.call("ballDrop");
                wait(e, 12000);
                QVERIFY2(e.ballState().at.x() > 0 && e.ballState().at.x() < 1600 && e.ballState().at.y() > 0, qPrintable(fit));
                e.call("ball", {false});
                QVERIFY2(waitFor(e, "calm", 60000), qPrintable(fit));
                wait(e, 12000);
                QVERIFY2(leftOver(e).isEmpty(), (fit.toLatin1() + ": " + leftOver(e)).constData());
            }
        if (!list("endings", {QStringLiteral("vanity")}).contains(fit))
            return;
        Engine e;
        start(e, fit);
        e.call("ending", {fit});
        e.call("play", {QStringLiteral("vanity")});
        QVERIFY(waitFor(e, "calm", 90000));
        QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(fit));
    }
    // Cats and dogs do not go when a game begins. They play along, and then they go.
    void othersPlayAlong()
    {
        for (const char *game : {"ball", "toy", "hand"}) {
            Engine e;
            start(e, QStringLiteral("none"));
            e.call("play", {QStringLiteral("feast")});
            wait(e, 6000);
            const double x = e.state().x;
            if (!qstrcmp(game, "ball"))
                e.call("ball", {true});
            else if (!qstrcmp(game, "toy"))
                e.call("toy", {true, x + 60, 170});
            QSet<QString> seen;
            for (double t = 0; t < 7000; t += 16) {
                if (!qstrcmp(game, "hand"))
                    e.call("hold", {x + t / 90, qMin(260.0, 60 + t / 4)});
                e.advance(16);
                for (const QString &how : ask(e, "pets").toString().split(u' ', Qt::SkipEmptyParts))
                    seen << how;
            }
            const char *want = !qstrcmp(game, "ball") ? "playsBall" : !qstrcmp(game, "toy") ? "wantsClip" : "looksUp";
            QVERIFY2(seen.contains(QLatin1String(want)), game);
            // None of them stays for ever, even if the game does.
            wait(e, 16000);
            QVERIFY2(ask(e, "pets").toString().isEmpty(), game);
            if (!qstrcmp(game, "ball"))
                e.call("ball", {false});
            else if (!qstrcmp(game, "toy"))
                e.call("toy", {false});
            else
                e.call("drop");
            QVERIFY(waitFor(e, "calm", 60000));
            wait(e, 9000);
            QVERIFY2(leftOver(e).isEmpty(), game);
        }
    }
    // Under the top of the screen it makes itself small, and nothing of it is cut off, whatever it has on its head and whatever
    // it does. Where there is no room at all it falls down.
    void underTheTop_data() { outfits_data(); }
    void underTheTop()
    {
        QFETCH(QString, fit);
        QImage dot(4, 4, QImage::Format_ARGB32_Premultiplied);
        // How flat it is, and which window it stands on.
        double press = 1;
        int on = 0;
        const auto fits = [&](Engine &e, const QByteArray &where) {
            QPainter p(&dot);
            e.paint(&p);
            p.end();
            const QJSValue s = e.inspect();
            const double above = s.property(QStringLiteral("above")).toNumber();
            press = s.property(QStringLiteral("press")).toNumber();
            on = s.property(QStringLiteral("win")).toInt();
            QVERIFY2(above > -1.5, (where + ' ' + QByteArray::number(above)).constData());
            QVERIFY2(press >= 0.29 && press <= 1.001, where.constData());
        };
        for (const char *clip : {"calm", "hops", "backflip", "cartwheel", "stretch", "dance", "startled", "idea", "sneeze", "cool", "wave"}) {
            if (skips(8))
                continue;
            const QByteArray where = fit.toLatin1() + ' ' + clip;
            Engine e;
            start(e, fit);
            upThere(e, 104);
            e.call("play", {QString::fromLatin1(clip)});
            on = 1;
            for (double t = 0; t < 5000 && on == 1; t += 16) {
                e.advance(16);
                fits(e, where);
                if (QTest::currentTestFailed())
                    return;
            }
        }
        // The window goes on, up to the top.
        Engine e;
        start(e, fit);
        upThere(e, 180);
        double least = 1;
        for (int room = 180; room > 41; room -= 2) {
            e.setWindows(windowAt(room), 1);
            e.advance(16);
            fits(e, fit.toLatin1());
            if (QTest::currentTestFailed())
                return;
            least = qMin(least, press);
        }
        QCOMPARE(int(number(e, "win")), 1);
        QVERIFY2(least < 0.62, qPrintable(QString::number(least)));
        // And back again.
        for (int room = 42; room < 200; room += 2) {
            e.setWindows(windowAt(room), 1);
            e.advance(16);
        }
        wait(e, 2500);
        QVERIFY(number(e, "press") > 0.999);
        // No room at all.
        e.setWindows(windowAt(30), 1);
        QVERIFY(waitFor(e, "coyote", 100) || now(e) == QLatin1String("fall"));
        QVERIFY(waitFor(e, "calm", 30000));
        wait(e, 3000);
        QVERIFY(number(e, "press") > 0.999 && number(e, "lower") == 0);
        QCOMPARE(int(number(e, "win")), 0);
    }
};

QTEST_MAIN(TestEggs)
#include "test_eggs.moc"
