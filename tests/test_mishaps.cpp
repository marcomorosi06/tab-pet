// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Somebody runs into what Tab has standing around: animals, the ball, the wind, Tab itself. All of the combinations take a long
// time. Without TAB_TEST_ALL it is a sample of them.
#include "engine.h"

#include <QHash>
#include <QImage>
#include <QPainter>
#include <QPointF>
#include <QRectF>
#include <QRegularExpression>
#include <QTest>
#include <cmath>

class TestMishaps : public QObject
{
    Q_OBJECT
    int m_n = 0;
    bool skips(int one = 3) { return m_n++ % one && !qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    double number(Engine &e, const char *what) { return ask(e, what).toNumber(); }
    void start(Engine &e, const char *pace = "still", double at = 0.5)
    {
        e.call("time", {12, 5, 12});
        e.call("bond", {50});
        e.call("start", {1600, 900, at, QString::fromLatin1(pace)});
        wait(e, 600);
    }
    void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    template<typename F> bool pass(Engine &e, double ms, F so)
    {
        for (double t = 0; t < ms;) {
            if (so())
                return true;
            const double dt = e.state().moving || e.state().nextWake < 0 ? 16 : qBound(1.0, e.state().nextWake, 60e3);
            e.advance(dt);
            t += dt;
        }
        return so();
    }
    bool waitFor(Engine &e, const char *what, double ms)
    {
        return pass(e, ms, [&] { return now(e) == QLatin1String(what); });
    }
    bool broken(Engine &e) { return ask(e, "things").toString().contains(QRegularExpression(QStringLiteral(" 1(,|$)"))); }
    // Somebody has run into it: it lies there, or it has been taken along.
    bool hitFrom(Engine &e, double x)
    {
        const QStringList first = ask(e, "things").toString().section(u',', 0, 0).split(u' ');
        return broken(e) || first.size() < 4 || std::abs(first[1].toDouble() - x) > 12 || first[2].toDouble() > 12;
    }
    QStringList endings(const char *of)
    {
        Engine e;
        const QJSValue all = e.call("endings", {QString::fromLatin1(of)});
        QStringList list;
        for (int i = 0; i < all.property(QStringLiteral("length")).toInt(); ++i)
            list << all.property(i).toString();
        return list;
    }
    // Tab stands as it should, nobody is left, and nothing of it is changed.
    QByteArray leftOver(Engine &e)
    {
        const QString who = ask(e, "who").toString(), things = ask(e, "things").toString(), wrong = ask(e, "wrong").toString();
        const int more = int(number(e, "actors")) - (things.isEmpty() ? 0 : int(things.count(u',')) + 1);
        if (more || !wrong.isEmpty() || std::abs(number(e, "y")) > 0.01 || std::abs(number(e, "spin")) > 0.1 || broken(e))
            return (who + QStringLiteral(" | ") + things + QStringLiteral(" | ") + wrong).toLatin1();
        return {};
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // Everybody who can run through meets everything that can stand there. Tab sees it coming, is not there in time, and mends it.
    void collisions_data()
    {
        QTest::addColumn<QString>("who");
        for (const char *who : {"cat", "pup", "mouse", "duck", "penguin", "visitor", "weed"})
            QTest::newRow(who) << QString::fromLatin1(who);
    }
    void collisions()
    {
        QFETCH(QString, who);
        for (const char *thing : {"tower", "vase", "flowerpot", "letter", "novel", "kite", "puzzle", "mirror"})
            for (const int d : {1, -1}) {
                if (skips())
                    continue;
                const QByteArray where = who.toLatin1() + " meets " + thing + ' ' + QByteArray::number(d);
                const int at = d > 0 ? 620 : 980;
                Engine e;
                start(e);
                e.call("furnish", {QString::fromLatin1(thing), at});
                wait(e, 800);
                QVERIFY2(!broken(e) && !ask(e, "things").toString().isEmpty(), where.constData());
                e.call("luck", {QStringLiteral("hits")});
                QVERIFY(e.call("stray", {who, d}).toBool());
                double seen = -1, hit = -1;
                for (double t = 0; t < 14000 && (hit < 0 || seen < 0); t += 16) {
                    e.advance(16);
                    if (seen < 0 && now(e) == QLatin1String("alarmed"))
                        seen = t;
                    if (hit < 0 && hitFrom(e, at))
                        hit = t;
                    QVERIFY(e.state().x >= 0 && e.state().x <= 1600);
                }
                QVERIFY2(hit >= 0, where.constData());
                QVERIFY2(seen >= 0 && seen < hit, where.constData());
                QVERIFY2(waitFor(e, "calm", 90000), (where + ' ' + now(e).toLatin1()).constData());
                wait(e, 9000);
                QVERIFY2(waitFor(e, "calm", 90000), where.constData());
                QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
            }
    }
    // Every way to try it, with every way to take it.
    void triesAndTears()
    {
        const QStringList tries = endings("saves"), tears = endings("sorrow");
        QVERIFY(tries.size() >= 5 && tears.size() >= 6);
        for (const QString &one : tries)
            for (const QString &other : tears) {
                if (skips(4))
                    continue;
                const QByteArray where = (one + QLatin1Char(' ') + other).toLatin1();
                Engine e;
                start(e);
                const bool behind = one == QLatin1String("drags");
                e.call("furnish", {QStringLiteral("tower"), one == QLatin1String("covers") ? 1300 : one == QLatin1String("wall") ? 900 : 1000});
                wait(e, 800);
                e.call("luck", {QStringLiteral("hits")});
                e.call("ending", {one, other});
                e.call("stray", {QStringLiteral("pup"), behind ? 1 : -1});
                QVERIFY2(waitFor(e, "alarmed", 14000), where.constData());
                QVERIFY2(pass(e, 14000, [&] { return broken(e); }), where.constData());
                QVERIFY2(waitFor(e, "calm", 90000), where.constData());
                QCOMPARE(ask(e, "fated").toString().section(u' ', 0, 1), one + u' ' + other);
                wait(e, 9000);
                QVERIFY2(waitFor(e, "calm", 90000), where.constData());
                QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
            }
    }
    // About every third time it works.
    void nowAndThenItWorks()
    {
        for (const QString &one : endings("saves"))
            for (const char *thing : {"tower", "vase", "letter"}) {
                if (skips(2))
                    continue;
                const QByteArray where = (one + QLatin1Char(' ') + QLatin1String(thing)).toLatin1();
                Engine e;
                start(e);
                e.call("furnish", {QString::fromLatin1(thing), one == QLatin1String("covers") ? 1300 : one == QLatin1String("wall") ? 900 : 1000});
                wait(e, 800);
                e.call("luck", {QStringLiteral("saves")});
                e.call("ending", {one});
                e.call("stray", {QStringLiteral("cat"), one == QLatin1String("drags") ? 1 : -1});
                QVERIFY2(waitFor(e, "alarmed", 14000), where.constData());
                for (double t = 0; t < 24000 && now(e) != QLatin1String("calm"); t += 16) {
                    e.advance(16);
                    QVERIFY2(!broken(e), where.constData());
                }
                QVERIFY2(waitFor(e, "calm", 30000), where.constData());
                wait(e, 9000);
                QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
            }
        // And if somebody looks where it is going, nothing happens at all.
        Engine e;
        start(e);
        e.call("furnish", {QStringLiteral("tower"), 1000});
        wait(e, 800);
        e.call("luck", {QStringLiteral("clears")});
        e.call("stray", {QStringLiteral("cat"), 1});
        for (double t = 0; t < 12000; t += 16) {
            e.advance(16);
            QVERIFY(!broken(e));
        }
    }
    // Who comes on purpose: with whatever they like, at every place on the screen.
    void visits_data()
    {
        QTest::addColumn<QString>("visit");
        for (const QString &one : endings("guests"))
            QTest::newRow(qPrintable(one)) << one;
    }
    void visits()
    {
        QFETCH(QString, visit);
        int came = 0;
        for (const char *thing : {"tower", "vase", "flowerpot", "letter", "novel", "kite", "puzzle", "mirror"})
            for (const auto &[at, x] : {std::pair(0.5, 1000), std::pair(0.12, 330), std::pair(0.9, 1200)}) {
                if (came && skips(4))
                    continue;
                const QByteArray where = (visit + QLatin1Char(' ') + QLatin1String(thing)).toLatin1() + ' ' + QByteArray::number(at);
                Engine e;
                start(e, "still", at);
                e.call("furnish", {QString::fromLatin1(thing), x});
                wait(e, 600);
                e.call("ending", {visit});
                e.call("play", {QStringLiteral("guests")});
                wait(e, 300);
                came += ask(e, "fated").toString().section(u' ', 2, 2) == visit;
                QVERIFY2(waitFor(e, "calm", 120000), where.constData());
                wait(e, 9000);
                QVERIFY2(waitFor(e, "calm", 90000), where.constData());
                QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
            }
        QVERIFY(came >= 1);
    }
    // The user throws the ball at it. Tab does not like that, and after a few times it takes the ball away.
    void foul()
    {
        Engine e;
        start(e, "lively");
        e.call("furnish", {QStringLiteral("vase"), 1050});
        wait(e, 600);
        e.call("ball", {true});
        wait(e, 1500);
        bool angry = false, gone = false;
        for (int n = 0; n < 9 && !gone; ++n) {
            for (int k = 0; k < 40; ++k) {
                e.call("ballHold", {500, 200});
                e.advance(16);
            }
            for (int k = 0; k < 8; ++k) {
                e.call("ballHold", {500 + k * 26, 200 - k * 2});
                e.advance(16);
            }
            e.call("ballDrop");
            for (double t = 0; t < 16000 && !gone; t += 16) {
                e.advance(16);
                angry = angry || now(e) == QLatin1String("foul");
                gone = !e.ballState().on;
            }
        }
        QVERIFY(angry);
        e.call("ball", {false});
        QVERIFY(waitFor(e, "calm", 60000));
        wait(e, 9000);
        QVERIFY(!broken(e));
    }
    // The hand takes that very thing away in the middle of it. Tab does not go on as if it still stood there: it looks where it goes,
    // puts it up where it lies then, if it does, and nobody stays behind.
    void handComes_data()
    {
        QTest::addColumn<QString>("of");
        for (const char *of : {"guests", "saves", "sorrow"})
            QTest::newRow(of) << QString::fromLatin1(of);
    }
    void handComes()
    {
        QFETCH(QString, of);
        const auto grip = [](Engine &e) {
            for (int i = 0; i < Engine::Keepsakes; ++i) { // things only, no guests
                if (const QRectF &h = e.handles()[size_t(i)]; h.width() > 0)
                    return h.center();
            }
            return QPointF();
        };
        const auto hand = [](Engine &e, const char *what, const QPointF &at) { return e.call("thing", {QString::fromLatin1(what), at.x(), at.y()}).toBool(); };
        const bool guests = of == QLatin1String("guests");
        int took = 0;
        for (const QString &one : endings(qPrintable(of)))
            for (const char *thing : {"vase", "flowerpot", "letter", "novel", "kite", "mirror"})
                for (const int at : {150, 900, 2600, 6500, 11000})
                    for (const bool tossed : {false, true}) {
                        if (skips(17))
                            continue;
                        const QByteArray where = (one + QLatin1Char(' ') + QLatin1String(thing)).toLatin1() + ' ' + QByteArray::number(at) + (tossed ? " tossed" : "");
                        Engine e;
                        start(e);
                        e.call("furnish", {QString::fromLatin1(thing), 1000});
                        wait(e, 800);
                        if (guests) {
                            e.call("ending", {one});
                            e.call("play", {of});
                            wait(e, 160);
                            if (ask(e, "fated").toString().section(u' ', 2, 2) != one)
                                continue; // not for this thing
                        } else {
                            e.call("luck", {QStringLiteral("hits")});
                            e.call("ending", {of == QLatin1String("saves") ? one : QStringLiteral("dives"), of == QLatin1String("saves") ? QString() : one});
                            e.call("stray", {QStringLiteral("pup"), one == QLatin1String("drags") ? 1 : -1});
                            QVERIFY2(waitFor(e, "alarmed", 14000), where.constData());
                        }
                        wait(e, at);
                        const QPointF from = grip(e);
                        // Somebody has just run off with it, or everything is over.
                        if (from.isNull() || now(e) == QLatin1String("calm"))
                            continue;
                        QVERIFY2(hand(e, "down", from), where.constData());
                        ++took;
                        QPointF to = from;
                        for (int k = 1; k <= 30; ++k) {
                            to = from + QPointF((from.x() < 800 ? 10 : -10) * k, 2.2 * k);
                            hand(e, "move", to);
                            e.advance(16);
                        }
                        QCOMPARE(now(e), QStringLiteral("eyes"));
                        for (int k = 0; k < 12; ++k) {
                            to += tossed ? QPointF(to.x() < 800 ? 7 : -7, 7) : QPointF();
                            hand(e, "move", to);
                            e.advance(16);
                        }
                        hand(e, "up", to);
                        bool was = broken(e);
                        for (double t = 0; t < 60000; t += 16) {
                            e.advance(16);
                            const bool is = broken(e);
                            if (was && !is)
                                QVERIFY2(std::abs(grip(e).x() - e.state().x) < 110, where.constData());
                            was = is;
                        }
                        QVERIFY2(waitFor(e, "calm", 90000), (where + ' ' + now(e).toLatin1()).constData());
                        QVERIFY2(leftOver(e).isEmpty(), (where + ": " + leftOver(e)).constData());
                    }
        QVERIFY(took >= 4);
    }
    // Whatever comes between: nothing of it stays behind, and what has fallen is put up again some time.
    void interrupted()
    {
        QImage img(700, 500, QImage::Format_ARGB32_Premultiplied);
        for (const QString &one : endings("saves"))
            for (int how = 0; how < 5; ++how)
                for (const int at : {200, 900, 2600, 5200}) {
                    if (skips(7))
                        continue;
                    const QByteArray where = one.toLatin1() + " by " + QByteArray::number(how) + " at " + QByteArray::number(at);
                    Engine e;
                    start(e);
                    e.call("furnish", {QStringLiteral("tower"), 1000});
                    wait(e, 700);
                    e.call("luck", {QStringLiteral("hits")});
                    e.call("ending", {one});
                    e.call("stray", {QStringLiteral("pup"), one == QLatin1String("drags") ? 1 : -1});
                    if (!waitFor(e, "alarmed", 14000))
                        QFAIL(where.constData());
                    wait(e, at);
                    const double x = e.state().x;
                    if (how == 0) {
                        for (int k = 0; k < 40; ++k) {
                            e.call("hold", {qBound(60.0, x + k * 4, 1540.0), 240});
                            e.advance(16);
                        }
                        e.call("drop");
                    } else if (how == 1) {
                        e.call("ball", {true});
                        wait(e, 2500);
                        e.call("ball", {false});
                    } else if (how == 2) {
                        e.call("toy", {true, x, 300});
                        wait(e, 2500);
                        e.call("toy", {false});
                    } else if (how == 3) {
                        e.call("desktop", {QStringLiteral("dnd"), true});
                        wait(e, 3000);
                        e.call("desktop", {QStringLiteral("dnd"), false});
                    } else
                        e.call("play", {QStringLiteral("wave")});
                    e.call("luck", {QStringLiteral("clears")});
                    for (int t = 0; t < 9000; t += 16) {
                        e.advance(16);
                        if (t % 480 == 0) {
                            QPainter p(&img);
                            e.paint(&p);
                        }
                        QVERIFY2(e.state().x >= 0 && e.state().x <= 1600, where.constData());
                    }
                    QVERIFY2(waitFor(e, "calm", 90000), (where + ' ' + now(e).toLatin1()).constData());
                    const QString who = ask(e, "who").toString();
                    const QString things = ask(e, "things").toString();
                    wait(e, 6000);
                    QVERIFY2(int(number(e, "actors")) <= int(things.count(u',')) + 1, (where + ' ' + who.toLatin1()).constData());
                    QVERIFY2(ask(e, "wrong").toString().isEmpty(), where.constData());
                }
    }

    // Whoever stops next to something, or is called away while it jumps over it, comes down to the ground. Nobody sits in the air.
    void nobodySitsInTheAir()
    {
        int hops = 0;
        for (const char *what : {"puzzle", "novel", "letter", "flowerpot", "kite", "vase"}) {
            for (const QString &end : endings("guests")) {
                for (const bool called : {false, true}) {
                    if (skips(2))
                        continue;
                    Engine e;
                    start(e);
                    e.call("furnish", {QString::fromLatin1(what), 900});
                    wait(e, 1200);
                    e.call("luck", {QStringLiteral("clears")});
                    e.call("ending", {end});
                    e.call("play", {QStringLiteral("guests"), true});
                    const double floor = number(e, "fl");
                    QHash<QString, QPair<QPointF, int>> rests;
                    bool gone = false;
                    for (int t = 0; t < 40000 && !(t > 2000 && now(e) == QLatin1String("calm")); t += 16) {
                        e.advance(16);
                        QHash<QString, int> n;
                        for (const QString &one : ask(e, "who").toString().split(QStringLiteral(", "), Qt::SkipEmptyParts)) {
                            const QStringList q = one.split(u' ');
                            if (q[0] != QLatin1String("Critter"))
                                continue;
                            const QString key = q[0] + QString::number(n[q[0]]++);
                            const QPointF at(q[q.size() - 2].toDouble(), q.last().toDouble() - floor);
                            if (at.y() > 8 && at.y() < 70 && !gone) {
                                ++hops;
                                if (called) {
                                    gone = true;
                                    e.call("play", {QStringLiteral("wave")});
                                    break;
                                }
                            }
                            auto &r = rests[key];
                            // Nor does it hop on the spot for ever.
                            r = {at, r.first.x() != at.x() ? 0 : at.y() > 1 ? r.second + 16 : r.second};
                            // On its head is another matter.
                            QVERIFY2(r.second < 700 || std::abs(at.x() - e.state().x) < 50, qPrintable(QStringLiteral("%1 %2 at %3, %4").arg(QString::fromLatin1(what), end).arg(at.x()).arg(at.y())));
                        }
                    }
                    QVERIFY(waitFor(e, "calm", 60000));
                }
            }
        }
        QVERIFY(hops > 0);
    }
};

QTEST_MAIN(TestMishaps)
#include "test_mishaps.moc"
