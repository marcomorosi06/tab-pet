// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does while nobody looks, and what it makes of the hand.
#include "engine.h"
#include "eyes.h"

#include <QImage>
#include <QPainter>
#include <QRegularExpression>
#include <QSet>
#include <QSignalSpy>
#include <QTest>
#include <cmath>

class TestCompany : public QObject
{
    Q_OBJECT
    // What takes long is done for a sample, another one for every scene, unless TAB_TEST_ALL is set.
    int m_row = 0;
    bool skips(int i, int one) const { return (i + m_row) % one && !qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    static constexpr double Minute = 60e3;
    QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    double number(Engine &e, const char *what) { return ask(e, what).toNumber(); }
    void start(Engine &e, const char *pace = "still", double at = 0.4, int bond = 50)
    {
        e.call("time", {12, 5, 12});
        e.call("bond", {bond});
        e.call("start", {1600, 900, at, QString::fromLatin1(pace)});
        wait(e, 600);
    }
    void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    // Long times, without counting every frame of the quiet ones. Stops when that is so.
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
    static int inkIn(const QImage &img, const QRect &r)
    {
        int n = 0;
        for (int y = r.top(); y <= r.bottom(); ++y) {
            const QRgb *p = reinterpret_cast<const QRgb *>(img.constScanLine(y));
            for (int x = r.left(); x <= r.right(); ++x)
                n += qAlpha(p[x]) > 100;
        }
        return n;
    }
    void thrown(Engine &e, int d = 1)
    {
        const double x = e.state().x;
        for (int k = 0; k < 9; ++k) {
            e.call("hold", {x + d * k * 26, 120 + k * 14});
            e.advance(16);
        }
        e.call("drop");
    }
    void touches(Engine &e, double from, double to, int ms)
    {
        for (int k = 0, n = ms / 16; k <= n; ++k) {
            e.call("hover", {e.state().x + from + (to - from) * k / n, 40});
            e.advance(16);
        }
    }
    // So often it goes on with that.
    void visits(Engine &e, const char *story, int n)
    {
        for (int k = 0; k < n; ++k) {
            e.call("play", {QString::fromLatin1(story)});
            wait(e, 300);
            QVERIFY(pass(e, 90000, [&] { return now(e) == QLatin1String("calm") || now(e) == QLatin1String("asleep"); }));
            wait(e, 400);
        }
    }
    // The box of the first thing that one can take hold of, or nothing. Guests do not count.
    QRectF box(Engine &e)
    {
        for (int i = 0; i < Engine::Keepsakes; ++i) {
            if (const QRectF &h = e.handles()[size_t(i)]; h.width() > 0)
                return h;
        }
        return {};
    }
    QPointF grip(Engine &e) { return box(e).center(); }
    bool thing(Engine &e, const char *what, const QPointF &at) { return e.call("thing", {QString::fromLatin1(what), at.x(), at.y()}).toBool(); }
    void drags(Engine &e, const QPointF &from, const QPointF &to, int ms)
    {
        QVERIFY(thing(e, "down", from));
        for (int k = 1, n = ms / 16; k <= n; ++k) {
            thing(e, "move", from + (to - from) * k / n);
            e.advance(16);
        }
    }
    bool broken(Engine &e) { return ask(e, "things").toString().contains(QRegularExpression(QStringLiteral(" 1(,|$)"))); }
    QImage picture(Engine &e, double unit = 0.5)
    {
        QImage img(800, 450, QImage::Format_ARGB32_Premultiplied);
        img.fill(Qt::transparent);
        QPainter p(&img);
        p.translate((e.state().x - 60) * unit, 450 + (e.state().y - Engine::Floor) * unit);
        p.scale(unit, unit);
        e.paint(&p);
        return img;
    }

private Q_SLOTS:
    void init()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        ++m_row;
    }

    // Thrown by somebody it hardly knows it is on its guard. Nobody has to do anything about that: it passes. From a friend it
    // is only half as bad, and passes sooner.
    void getsOverIt()
    {
        double after[2], later[2];
        for (const bool friends : {false, true}) {
            Engine e;
            start(e, "still", 0.4, friends ? 90 : 10);
            QCOMPARE(number(e, "hurt"), 0.0);
            thrown(e);
            QVERIFY(waitFor(e, "calm", 30000));
            after[friends] = number(e, "hurt");
            e.advance(15 * Minute);
            later[friends] = number(e, "hurt");
            e.advance(90 * Minute);
            QCOMPARE(number(e, "hurt"), 0.0);
        }
        QVERIFY(after[0] > 0.3 && after[1] > 0 && after[1] < after[0] * 0.6);
        QVERIFY(later[0] < after[0] * 0.55 && later[1] < 0.1);
    }
    // The friendship is not a price that one pays for a throw.
    void friendshipStays()
    {
        Engine e;
        start(e, "still", 0.4, 60);
        for (int k = 0; k < 4; ++k) {
            thrown(e, k % 2 ? 1 : -1);
            QVERIFY(waitFor(e, "calm", 40000));
        }
        QCOMPARE(number(e, "bond"), 60.0);
        // Nor does it suffer from being left alone.
        e.advance(20 * 60 * Minute);
        QCOMPARE(number(e, "bond"), 60.0);
    }
    // The same hand means something else to somebody who has just been thrown at a wall.
    void readsTheHand()
    {
        Engine e;
        start(e);
        touches(e, -40, -16, 700);
        QCOMPARE(ask(e, "hand").toString(), QStringLiteral("leans"));
        e.call("leave");
        QVERIFY(waitFor(e, "calm", 5000));
        QCOMPARE(ask(e, "hand").toString(), QString());
        e.call("forget");
        QCOMPARE(number(e, "bond"), 0.0);
        QCOMPARE(number(e, "warm"), 0.0);
        touches(e, -40, -16, 700);
        QCOMPARE(ask(e, "hand").toString(), QStringLiteral("distance"));
        e.call("leave");
        // Quick as lightning.
        wait(e, 1500);
        touches(e, -38, 38, 32);
        QCOMPARE(ask(e, "hand").toString(), QStringLiteral("rush"));
        e.call("leave");
        thrown(e);
        QVERIFY(waitFor(e, "calm", 30000));
        wait(e, 1000);
        touches(e, -40, -16, 700);
        QCOMPARE(ask(e, "hand").toString(), QStringLiteral("shrinks"));
        // It stays and does nothing. That helps.
        const double before = number(e, "hurt");
        wait(e, 6000);
        QCOMPARE(ask(e, "hand").toString().isEmpty(), false);
        QVERIFY(number(e, "hurt") < before);
        QVERIFY(ask(e, "hand").toString() != QLatin1String("shrinks"));
        e.call("pat");
        QVERIFY(waitFor(e, "calm", 20000));
    }
    // A hand that has been left there does not keep the computer busy.
    void handThatStays()
    {
        for (const int bond : {2, 20, 50, 90}) {
            Engine e;
            start(e, "still", 0.4, bond);
            touches(e, -30, -10, 500);
            QVERIFY(pass(e, 90000, [&] { return !e.state().moving && e.state().nextWake < 0; }));
        }
    }
    // How long somebody was away decides what becomes of it.
    void comesBack_data()
    {
        QTest::addColumn<double>("minutes");
        QTest::addColumn<int>("bond");
        QTest::addColumn<QString>("then");
        QTest::newRow("reading") << 2.0 << 50 << QString();
        QTest::newRow("lunch") << 40.0 << 50 << QStringLiteral("greetsback");
        QTest::newRow("evening") << 300.0 << 50 << QStringLiteral("welcome");
        QTest::newRow("stranger") << 300.0 << 0 << QStringLiteral("greetsback");
    }
    void comesBack()
    {
        QFETCH(double, minutes);
        QFETCH(int, bond);
        QFETCH(QString, then);
        for (const bool abrupt : {false, true}) {
            Engine e;
            start(e, "normal", 0.4, bond);
            e.call("watched", {true});
            e.call("desktop", {QStringLiteral("away"), true});
            wait(e, 12000);
            e.advance(minutes * Minute);
            wait(e, 5000);
            QCOMPARE(now(e), QStringLiteral("asleep"));
            // Whoever comes back takes the mouse, and KWin tells about that at the same moment, before or after.
            if (abrupt)
                e.call("stir");
            e.call("desktop", {QStringLiteral("away"), false});
            if (!abrupt)
                e.call("stir");
            if (then.isEmpty()) {
                wait(e, 20000);
                QCOMPARE(now(e), QStringLiteral("asleep"));
            } else
                QVERIFY(waitFor(e, qPrintable(then), 25000));
        }
    }
    // However it lies, and whoever wakes it: it stands straight afterwards.
    void getsUpStraight()
    {
        int lay = 0;
        for (int how = 0; how < 6; ++how) {
            for (const int at : {300, 1100, 1500, 3000}) {
                Engine e;
                start(e, "normal", 0.4, 90);
                e.call("desktop", {QStringLiteral("away"), true});
                wait(e, 12000);
                if (std::abs(number(e, "spin")) < 45) // it may have done so by itself
                    e.call("play", {QStringLiteral("rollsover")});
                wait(e, at);
                lay += std::abs(number(e, "spin")) > 45;
                if (how == 0)
                    e.call("hover", {e.state().x, 40});
                else if (how == 1)
                    e.call("play", {QStringLiteral("rises")});
                else if (how == 2)
                    thrown(e);
                else if (how == 3)
                    e.call("ball", {true});
                else if (how == 4)
                    e.call("desktop", {QStringLiteral("dnd"), true});
                else
                    e.call("stir");
                e.call("desktop", {QStringLiteral("away"), false});
                wait(e, 9000);
                if (how == 3)
                    e.call("ball", {false});
                if (how == 4)
                    e.call("desktop", {QStringLiteral("dnd"), false});
                wait(e, 6000);
                e.call("play", {QStringLiteral("calm")});
                wait(e, 3000);
                const QByteArray where = QByteArray::number(how) + " at " + QByteArray::number(at) + ' ' + now(e).toLatin1();
                QVERIFY2(std::abs(number(e, "spin")) < 0.1 && std::abs(number(e, "y")) < 0.01 && std::abs(number(e, "up")) < 0.5, where.constData());
            }
        }
        QVERIFY(lay > 9);
    }
    // A dream is dreamt to its end, and whoever turns over in its sleep gets all the way round.
    void nothingIsCutShort()
    {
        Engine e;
        start(e, "normal", 0.4, 90);
        e.call("desktop", {QStringLiteral("away"), true});
        int turns = 0, dreams = 0;
        double steady = 0, dreamt = 0;
        for (double t = 0; t < 60 * Minute; t += 16) {
            if (!e.state().moving) {
                const double dt = qMax(1.0, e.state().nextWake);
                e.advance(dt);
                t += dt - 16;
                continue;
            }
            e.advance(16);
            const double spin = std::abs(number(e, "spin"));
            const bool between = spin > 1 && spin < 83;
            if (steady > 0 && !between)
                ++turns;
            steady = between ? steady + 16 : 0;
            QVERIFY(steady < 1200);
            if (number(e, "dream") > 0)
                dreamt += 16;
            else if (dreamt > 0) {
                ++dreams;
                QVERIFY2(dreamt > 4800, qPrintable(QString::number(dreamt)));
                dreamt = 0;
            }
        }
        qInfo("%d turns, %d dreams", turns, dreams);
        QVERIFY(turns > 1 && dreams > 5);
    }
    // Every story comes to its end, also when something comes between at any point of it. What stands there meanwhile stays
    // there, whatever Tab does.
    void stories_data()
    {
        QTest::addColumn<QString>("story");
        QTest::addColumn<QString>("nature");
        const char *all[] = {"curious", "lazy", "clumsy"};
        const char *stories[] = {"flowerpot", "tower", "novel", "kite", "letter", "puzzle"};
        for (int i = 0; i < 6; ++i)
            for (int k = 0; k < 3; ++k)
                if (i > 2 || k == i) // the later ones go differently for each of them
                    QTest::addRow("%s %s", stories[i], all[k]) << QString::fromLatin1(stories[i]) << QString::fromLatin1(all[k]);
    }
    void stories()
    {
        QFETCH(QString, story);
        QFETCH(QString, nature);
        for (int cut = 0; cut < 9; ++cut) {
            if (skips(cut, 4))
                continue;
            Engine e;
            // In the middle, and as near to both edges as it gets.
            start(e, "still", cut % 3 == 1 ? 0.02 : cut % 3 == 2 ? 0.98 : 0.4, cut % 2 ? 50 : 5);
            e.call("nature", {nature});
            int visits = 0;
            QSet<int> steps;
            for (; visits < 40; ++visits) {
                const bool wreck = visits && number(e, "fallen") > 0;
                e.call("play", {wreck ? QStringLiteral("wreck") : story});
                // Not for ever: a house that somebody runs into again and again is never finished.
                if (cut && visits % 3 == 0 && visits < 20) {
                    wait(e, 700 + cut * 1300 + visits * 170);
                    const bool there = number(e, "actors") > 0 && !ask(e, "thread").toString().isEmpty();
                    if (cut % 4 == 0)
                        thrown(e, visits % 2 ? 1 : -1);
                    else if (cut % 4 == 1)
                        e.call("play", {QStringLiteral("backflip")});
                    else if (cut % 4 == 2)
                        e.call("pat");
                    else {
                        e.call("ball", {true});
                        wait(e, 1500);
                        e.call("ball", {false});
                    }
                    wait(e, 400);
                    QVERIFY(!there || number(e, "actors") > 0);
                }
                QVERIFY(pass(e, 90000, [&] { return now(e) == QLatin1String("calm") || now(e) == QLatin1String("asleep"); }));
                wait(e, 2500);
                steps << ask(e, "step").toInt();
                if (visits > 2 && ask(e, "thread").toString().isEmpty() && steps.size() > 3)
                    break;
                // What had flown away already when something came between does not come back either.
                if (steps.contains(4) && ask(e, "step").toInt() == 4 && cut && visits % 3 == 0) {
                    wait(e, 12000);
                    if (int(number(e, "actors")) == 0)
                        break;
                }
            }
            QVERIFY2(visits < 40, qPrintable(story + QString::number(cut)));
            wait(e, 12000); // the letter and the kite have to get away first
            // All that is left of them is the flower in its vase.
            QCOMPARE(int(number(e, "actors")), number(e, "vase") >= 0 ? 1 : 0);
        }
    }
    // One thing leads to another: the flower gets a vase, loses its petals one by one, and ends between two pages.
    void flowerLivesOn()
    {
        Engine e;
        start(e, "normal");
        e.call("nature", {QStringLiteral("curious")});
        for (int k = 0; k < 12 && number(e, "vase") < 0; ++k) {
            e.call("play", {QStringLiteral("flowerpot")});
            wait(e, 300);
            QVERIFY(pass(e, 90000, [&] { return now(e) == QLatin1String("calm") || now(e) == QLatin1String("asleep"); }));
            wait(e, 300);
        }
        QCOMPARE(number(e, "vase"), 6.0);
        double last = 6;
        QVERIFY(pass(e, 400 * Minute, [&] {
            const double n = number(e, "vase");
            if (n >= 0 && (n > last || last - n > 1))
                qWarning("the petals do not fall one by one");
            if (n >= 0)
                last = n;
            return n < 0;
        }));
        QVERIFY(last < 3);
        QVERIFY(pass(e, 15000, [&] { return number(e, "pressed") > 0; }));
        // It is found again with the next novel.
        QVERIFY(waitFor(e, "calm", Minute));
        if (ask(e, "thread").toString() == QLatin1String("novel"))
            e.call("tidy");
        wait(e, 3000);
        e.call("play", {QStringLiteral("novel")});
        QVERIFY(pass(e, Minute, [&] { return !number(e, "pressed"); }));
        QCOMPARE(now(e), QStringLiteral("novel"));
    }
    // It has fallen down. It takes a book then.
    void consolesItself()
    {
        Engine e;
        start(e, "normal");
        e.call("nature", {QStringLiteral("clumsy")});
        bool fell = false;
        for (int k = 0; k < 40 && !fell; ++k) {
            e.call("play", {QStringLiteral("tower")});
            wait(e, 300);
            QVERIFY(waitFor(e, "calm", 90000));
            // Not every one of them comes down.
            fell = ask(e, "next").toString() == QLatin1String("comfort");
        }
        QVERIFY(fell);
        QVERIFY(waitFor(e, "comfort", 3 * Minute));
        QVERIFY(waitFor(e, "calm", Minute));
    }
    // Who it is can be told from what it does.
    void natures()
    {
        double slept[3] = {}, tripped[3] = {};
        const char *all[] = {"lazy", "curious", "clumsy"};
        for (int n = 0; n < 3; ++n) {
            Engine e;
            start(e, "normal");
            QCOMPARE(e.call("nature", {QString::fromLatin1(all[n])}).toString(), QString::fromLatin1(all[n]));
            QCOMPARE(ask(e, "nature").toString(), QString::fromLatin1(all[n]));
            QString last;
            for (double t = 0; t < 90 * Minute;) {
                const double dt = e.state().moving || e.state().nextWake < 0 ? 16 : qBound(1.0, e.state().nextWake, 60e3);
                slept[n] += now(e) == QLatin1String("asleep") ? dt : 0;
                e.advance(dt);
                t += dt;
            }
            for (int k = 0; k < 24; ++k) {
                e.call("play", {QStringLiteral("calm")});
                e.call("hold", {e.state().x, 130});
                wait(e, 100);
                e.call("drop");
                tripped[n] += pass(e, 2500, [&] { return now(e) == QLatin1String("totters"); });
                wait(e, 3000);
            }
        }
        qInfo("asleep %.0f %.0f %.0f min, lost its balance %.0f %.0f %.0f times", slept[0] / Minute, slept[1] / Minute, slept[2] / Minute, tripped[0], tripped[1], tripped[2]);
        QVERIFY(slept[0] > slept[1] * 1.15);
        QVERIFY(tripped[0] == 0 && tripped[1] == 0 && tripped[2] > 2);
        // A word that it does not know is no nature. It finds one by itself.
        Engine e;
        QSet<QString> found;
        for (int k = 0; k < 60; ++k)
            found << e.call("nature", {k % 2 ? QStringLiteral("constructor") : QString()}).toString();
        QCOMPARE(found, (QSet<QString>{QStringLiteral("lazy"), QStringLiteral("curious"), QStringLiteral("clumsy")}));
    }
    // The string is tied to the corner, wherever that is: also when Tab is lifted off the ground.
    void stringHolds()
    {
        Engine e;
        start(e);
        e.call("nature", {QStringLiteral("clumsy")});
        for (int k = 0; k < 3; ++k) {
            e.call("play", {QStringLiteral("kite")});
            wait(e, 300);
            QVERIFY(waitFor(e, "calm", 90000));
            wait(e, 500);
        }
        e.call("play", {QStringLiteral("kite")});
        double lifted = 0;
        for (int k = 0; k < 3000 && !(now(e) == QLatin1String("calm") && k > 60); ++k) {
            e.advance(16);
            picture(e, 0.1);
            const double tip = number(e, "tipY"), y = number(e, "y");
            lifted = qMax(lifted, y);
            QVERIFY2(tip > y + 40 && tip < y + 135, qPrintable(QStringLiteral("%1 %2").arg(tip).arg(y)));
        }
        QVERIFY(lifted > 20);
    }
    // It gets away. Whoever catches it can bring it back, and nothing makes Tab happier. Or send it off for good. Nobody has to.
    void kiteGetsAway_data()
    {
        QTest::addColumn<QString>("then");
        for (const char *then : {"brought", "dropped", "thrown", "tapped", "nothing"})
            QTest::newRow(then) << QString::fromLatin1(then);
    }
    void kiteGetsAway()
    {
        QFETCH(QString, then);
        for (const double at : {0.12, 0.5, 0.9}) {
            Engine e;
            start(e, "still", at, 20);
            visits(e, "kite", 4);
            e.call("play", {QStringLiteral("kite")});
            QVERIFY(pass(e, 60000, [&] { return number(e, "strays") > 0; }));
            wait(e, 1500);
            const double bond = number(e, "bond");
            const QPointF k = grip(e), tab(e.state().x, 40); // seen from below
            QVERIFY(!k.isNull());
            const double s = k.x() > tab.x() ? 1 : -1;
            if (then == QLatin1String("brought")) {
                drags(e, k, {tab.x() + 58 * s, 72}, 1500);
                QVERIFY(waitFor(e, "hopes", 1000));
                QVERIFY2(pass(e, 4000, [&] { return number(e, "strays") < 1; }), "it does not take it");
                QVERIFY(waitFor(e, "calm", 20000));
                thing(e, "up", {tab.x() + 58 * s, 72});
                QVERIFY2(number(e, "bond") > bond + 3, qPrintable(QStringLiteral("%1 after %2").arg(number(e, "bond")).arg(bond)));
            } else if (then == QLatin1String("dropped")) {
                drags(e, k, {qBound(60.0, tab.x() + 300 * s, 1540.0), 330}, 900);
                wait(e, 600); // it hangs there quietly
                thing(e, "up", {qBound(60.0, tab.x() + 300 * s, 1540.0), 330});
                QVERIFY2(pass(e, 30000, [&] { return number(e, "strays") < 1; }), "it does not fetch it");
                QVERIFY(waitFor(e, "calm", 20000));
                QVERIFY2(number(e, "bond") > bond + 3, qPrintable(QStringLiteral("%1 after %2").arg(number(e, "bond")).arg(bond)));
            } else if (then == QLatin1String("thrown")) {
                QVERIFY(thing(e, "down", k));
                for (int i = 1; i <= 12; ++i) {
                    thing(e, "move", k + QPointF(-s * 9 * i, 12 * i));
                    e.advance(16);
                }
                thing(e, "up", k + QPointF(-s * 108, 144));
                QVERIFY2(pass(e, 9000, [&] { return grip(e).isNull(); }), "it is still there");
                QVERIFY(waitFor(e, "calm", 20000));
                QVERIFY(number(e, "bond") < bond + 1);
            } else {
                if (then == QLatin1String("tapped")) {
                    thing(e, "tap", k);
                    QVERIFY(waitFor(e, "hopes", 1000));
                }
                // By itself it goes higher and higher, or comes down where Tab can get it.
                QVERIFY(pass(e, 60000, [&] { return grip(e).isNull() || number(e, "strays") < 1; }));
                QVERIFY(waitFor(e, "calm", 30000));
            }
            wait(e, 1000);
            QVERIFY(std::abs(number(e, "y")) < 0.01);
            QVERIFY(std::abs(number(e, "spin")) < 0.1);
            QCOMPARE(int(number(e, "strays")), 0);
            if (then != QLatin1String("brought") && then != QLatin1String("dropped"))
                continue;
            // It stands there, and the next time the knots hold. The joy is not to be had twice for it.
            QVERIFY(!grip(e).isNull());
            const double again = number(e, "bond");
            wait(e, 30000);
            QVERIFY(number(e, "bond") < again + 0.5);
            e.call("play", {QStringLiteral("kite")});
            wait(e, 300);
            QVERIFY(pass(e, 90000, [&] { return number(e, "strays") > 0 || now(e) == QLatin1String("calm"); }));
            QVERIFY2(number(e, "strays") < 1, "it has got away again");
        }
    }
    // Other things can lose something, too. That is not the kite.
    void otherLosses()
    {
        for (const char *what : {"vase", "novel", "flowerpot", "tower", "letter", "puzzle", "mirror"}) {
            Engine e;
            start(e);
            e.call("furnish", {QString::fromLatin1(what), 1000});
            wait(e, 1500);
            QVERIFY2(!grip(e).isNull(), what);
            for (int i = 0; i < 3; ++i) {
                const QPointF at = grip(e);
                if (at.isNull())
                    break;
                thing(e, "tap", at);
                QVERIFY2(now(e) != QLatin1String("hopes"), what);
                wait(e, 2500);
            }
            const QPointF at = grip(e);
            if (!at.isNull()) {
                drags(e, at, at + QPointF(120, 90), 700);
                thing(e, "up", at + QPointF(120, 90));
                QVERIFY2(now(e) != QLatin1String("hopes"), what);
            }
            wait(e, 30000);
            QCOMPARE(int(number(e, "strays")), 0);
            // It has time now, and does what it has on its mind.
            e.call("pace", {QStringLiteral("lively")});
            QVERIFY(pass(e, 5 * Minute, [&] { return now(e) != QLatin1String("calm"); }));
            QVERIFY2(now(e) != QLatin1String("hopes"), what);
        }
    }
    // What stands far away from Tab is wiped away and drawn again like everything else, and nothing between them is.
    void noStains()
    {
        const QList<QPair<const char *, int>> all{{"flowerpot", 0}, {"tower", 0}, {"novel", 0}, {"letter", 0}, {"puzzle", 0}, {"kite", 1}, {"kite", 2}, {"kite", 3}, {"kite", 4}, {"letter", 4}, {"puzzle", 3}, {"flowerpot", 6}};
        for (const auto &[story, before] : all) {
            Engine e;
            start(e, "still", 0.4, before == 4 ? 5 : 50);
            for (int k = 0; k <= before; ++k) {
                e.call("play", {QString::fromLatin1(story)});
                if (k < before || !before) {
                    wait(e, 300);
                    QVERIFY(pass(e, 90000, [&] { return now(e) == QLatin1String("calm") || now(e) == QLatin1String("asleep"); }));
                    wait(e, 300);
                }
            }
            // Where nothing has gone before, Tab runs away from it. Else that visit itself is looked at.
            if (!before)
                e.call("play", {QStringLiteral("run")});
            // Or somebody throws all of it about.
            const bool wild = before == 2 || before == 6;
            if (wild)
                wait(e, 5000);
            for (int k = 0; k < (before ? 1700 : 500); ++k) {
                if (wild && k % 340 == 0 && !grip(e).isNull()) {
                    const QPointF at = grip(e);
                    drags(e, at, at + QPointF(k % 680 ? 220 : -220, 190), 150);
                    thing(e, "up", at);
                }
                e.advance(16);
                if (k % 5)
                    continue;
                QImage img = picture(e);
                QPainter p(&img);
                p.setCompositionMode(QPainter::CompositionMode_Source);
                const auto boxes = e.bounds();
                for (const QRectF &r : boxes) {
                    QVERIFY2(r.width() < 640, story); // not all the way from one to the other
                    p.fillRect(QRectF(QPointF(r.left() * 0.5, 450 - r.bottom() * 0.5), QPointF(r.right() * 0.5, 450 - r.top() * 0.5)).normalized().toAlignedRect().adjusted(-4, -4, 4, 4), Qt::transparent);
                }
                p.end();
                for (int y = 0; y < img.height(); ++y) {
                    const auto *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
                    for (int x = 0; x < img.width(); ++x)
                        QVERIFY2(qAlpha(line[x]) <= 8, story);
                }
            }
        }
    }
    // Somebody throws Tab at what it has built. It is not amused, and then it puts that right.
    void knockedOver_data()
    {
        QTest::addColumn<QString>("story");
        QTest::addColumn<int>("times");
        QTest::newRow("castle") << QStringLiteral("tower") << 2;
        QTest::newRow("pot") << QStringLiteral("flowerpot") << 4;
        QTest::newRow("vase") << QStringLiteral("flowerpot") << 6;
        QTest::newRow("kite") << QStringLiteral("kite") << 2;
        QTest::newRow("letter") << QStringLiteral("letter") << 3;
        QTest::newRow("envelope") << QStringLiteral("letter") << 4;
        QTest::newRow("puzzle") << QStringLiteral("puzzle") << 2;
        QTest::newRow("novel") << QStringLiteral("novel") << 1;
    }
    void knockedOver()
    {
        QFETCH(QString, story);
        QFETCH(int, times);
        for (const char *nature : {"lazy", "curious", "clumsy"}) {
            Engine e;
            start(e);
            e.call("nature", {QString::fromLatin1(nature)});
            visits(e, qPrintable(story), times);
            const QPointF at = grip(e);
            QVERIFY2(!at.isNull(), qPrintable(story));
            // Flat over the ground, right through it.
            e.call("hold", {at.x() - 190, 70});
            wait(e, 700);
            for (int k = 0; k < 8; ++k) {
                e.call("hold", {at.x() - 190 + k * 25, 70 - k * (story == QLatin1String("novel") ? 5 : 1)});
                e.advance(16);
            }
            e.call("drop");
            QVERIFY2(waitFor(e, "upset", 25000), qPrintable(story + QLatin1String(nature) + ask(e, "things").toString()));
            QVERIFY(waitFor(e, "calm", 40000));
            QVERIFY(!broken(e));
            QVERIFY(std::abs(number(e, "y")) < 0.01);
        }
    }
    // Tab is on its way to something that lies there, and somebody picks that up. It stops, and looks where it goes. On its feet
    // again there is nothing left to do about it. Thrown down once more, it is put up where it lies now, and not where it was.
    void onItsWay_data()
    {
        QTest::addColumn<QString>("story");
        for (const char *story : {"flowerpot", "vase", "letter", "mirror"})
            QTest::newRow(story) << QString::fromLatin1(story);
    }
    void onItsWay()
    {
        QFETCH(QString, story);
        int fell = 0;
        for (const int after : {400, 5200, 9000, 13000})
            for (const bool again : {false, true}) {
                const QByteArray where = story.toLatin1() + ' ' + QByteArray::number(after) + (again ? " again" : "");
                Engine e;
                start(e, "still", 0.2);
                e.call("nature", {QStringLiteral("clumsy")});
                e.call("furnish", {story, 900});
                wait(e, 900);
                const auto throws = [&](const QPointF &from, double dx) {
                    for (int k = 1; k <= 8; ++k) {
                        thing(e, "move", from + QPointF(dx, 112) * k / 8);
                        e.advance(16);
                    }
                    thing(e, "up", from + QPointF(dx, 112));
                };
                QVERIFY(thing(e, "down", grip(e)));
                throws(grip(e), 112);
                QVERIFY2(waitFor(e, "upset", 9000), where.constData());
                QVERIFY2(broken(e) && std::abs(grip(e).x() - e.state().x) > 600, where.constData());
                wait(e, after);
                QCOMPARE(now(e), QStringLiteral("upset"));
                const double x = e.state().x;
                QVERIFY2(after < 9000 || x > 400, where.constData());
                const QPointF to(1000, grip(e).y() + 6);
                drags(e, grip(e), to, 700);
                QCOMPARE(now(e), QStringLiteral("eyes"));
                wait(e, 300);
                if (again) {
                    // Now and then somebody's head is in the way, and it lands on its feet.
                    throws(to, -80);
                    fell += pass(e, 4000, [&] { return broken(e); });
                } else {
                    thing(e, "up", to);
                    wait(e, 100);
                }
                // A crack in the glass does not go away by that.
                const bool works = broken(e);
                QVERIFY2(again || works == (story == QLatin1String("mirror")), where.constData());
                for (double t = 0; t < 60000 && broken(e); t += 16)
                    e.advance(16);
                QVERIFY2(!broken(e), where.constData());
                // Whoever does something about it stands next to it.
                QVERIFY2(!works || std::abs(grip(e).x() - e.state().x) < 110, where.constData());
                QVERIFY2(waitFor(e, "calm", 40000), where.constData());
                QVERIFY2(!broken(e), where.constData());
                QVERIFY2(again || works || std::abs(e.state().x - x) < 20, where.constData());
                QCOMPARE(int(number(e, "actors")), 1);
            }
        QVERIFY(fell >= 2);
    }
    // Something comes between while it is on its way: it does not forget what it was about to do.
    void calledAway()
    {
        int times = 0;
        for (int how = 0; how < 5; ++how)
            for (const char *story : {"flowerpot", "novel", "mirror"}) {
                const QByteArray where = QByteArray(story) + ' ' + QByteArray::number(how);
                Engine e;
                start(e, "still", 0.2);
                e.call("nature", {QStringLiteral("clumsy")});
                e.call("furnish", {QString::fromLatin1(story), 700});
                wait(e, 900);
                // Tab itself has run into it.
                const QPointF at = grip(e);
                e.call("hold", {at.x() - 190, 70});
                wait(e, 700);
                for (int k = 0; k < 8; ++k) {
                    e.call("hold", {at.x() - 190 + k * 25, 70 - k * (where.startsWith("novel") ? 5 : 1)});
                    e.advance(16);
                }
                e.call("drop");
                QVERIFY2(waitFor(e, "upset", 25000), where.constData());
                QVERIFY2(broken(e), where.constData());
                // It goes there, or it stands there already. That is when it is called away.
                double was = e.state().x;
                QVERIFY2(pass(e, 20000, [&] { const double x = e.state().x; const bool goes = std::abs(x - was) > 0.4; was = x; return goes || !broken(e); }), where.constData());
                wait(e, 60);
                if (!broken(e))
                    continue;
                ++times;
                if (how == 0) {
                    for (int k = 0; k < 60; ++k) {
                        e.call("hold", {e.state().x + 5, 180});
                        e.advance(16);
                    }
                    e.call("drop");
                } else if (how == 1) {
                    e.call("play", {QStringLiteral("wave")});
                } else if (how == 2) {
                    e.call("desktop", {QStringLiteral("dnd"), true});
                    wait(e, 3000);
                    e.call("desktop", {QStringLiteral("dnd"), false});
                    wait(e, 3000);
                    e.call("pat");
                } else if (how == 3) {
                    e.call("ball", {true});
                    wait(e, 3000);
                    e.call("ball", {false});
                } else {
                    e.call("toy", {true, e.state().x, 300});
                    wait(e, 3000);
                    e.call("toy", {false});
                }
                QVERIFY2(pass(e, 60000, [&] { return !broken(e); }), (where + ' ' + now(e).toLatin1()).constData());
                QVERIFY2(std::abs(grip(e).x() - e.state().x) < 110, where.constData());
                QVERIFY2(waitFor(e, "calm", 40000), where.constData());
            }
        QVERIFY2(times > 9, QByteArray::number(times).constData());
    }
    // One can carry all of it to another place, and there it goes on until it is done.
    void carried()
    {
        for (const char *story : {"tower", "flowerpot", "kite", "letter", "puzzle", "novel"}) {
            for (const double x : {30.0, 500.0, 1575.0}) {
                Engine e;
                start(e);
                visits(e, story, 2);
                const QPointF at = grip(e);
                const QPointF to(x, at.y() + 6);
                drags(e, at, to, int(std::abs(x - at.x()) * 6));
                wait(e, 400);
                thing(e, "up", to);
                QVERIFY(waitFor(e, "calm", 20000));
                QVERIFY2(!broken(e), story);
                QVERIFY2(std::abs(grip(e).x() - x) < 60, story);
                wait(e, 60000);
                QVERIFY2(std::abs(grip(e).x() - x) < 60, story); // it stays there
                for (int k = 0; k < 12 && !ask(e, "thread").toString().isEmpty(); ++k)
                    visits(e, number(e, "fallen") > 0 ? "wreck" : story, 1);
                QVERIFY2(ask(e, "thread").toString().isEmpty(), story);
            }
        }
        // Cards do not like to be in a hurry.
        Engine e;
        start(e);
        visits(e, "tower", 2);
        const QPointF at = grip(e);
        drags(e, at, at + QPointF(300, 30), 260);
        QVERIFY(broken(e));
        QVERIFY(waitFor(e, "upset", 9000));
    }
    void putAway()
    {
        for (const char *story : {"tower", "flowerpot", "kite", "letter", "puzzle", "novel"}) {
            Engine e;
            start(e);
            visits(e, story, 2);
            QVERIFY(!thing(e, "away", {200, 500}));
            QVERIFY(thing(e, "away", grip(e)));
            wait(e, 1500);
            QCOMPARE(int(number(e, "actors")), 0);
            QVERIFY(grip(e).isNull());
            QVERIFY(waitFor(e, "calm", 9000));
            // Out by the side is gone, too. A house of cards does not get that far.
            if (QLatin1String(story) == QLatin1String("tower"))
                continue;
            visits(e, story, 2);
            const QPointF at = grip(e);
            drags(e, at, {1450, 60}, 2500);
            for (int k = 0; k < 8; ++k) {
                thing(e, "move", {1450 + k * 18.0, 60 + k * 6.0});
                e.advance(16);
            }
            thing(e, "up", {1576, 102});
            wait(e, 6000);
            QVERIFY2(grip(e).isNull(), story);
            QVERIFY(waitFor(e, "calm", 9000));
        }
        Engine e;
        start(e);
        visits(e, "flowerpot", 6);
        visits(e, "puzzle", 1);
        QCOMPARE(int(number(e, "actors")), 2);
        QCOMPARE(e.call("tidy").toInt(), 2);
        wait(e, 2500);
        QCOMPARE(int(number(e, "actors")), 0);
        QCOMPARE(e.call("tidy").toInt(), 0);
    }

    // The window under it is closed. Four times out of ten it does not notice that at once, looks down, looks at the user, and only then it falls. That is
    // over soon, whatever it does up there, and in the end it stands on the floor.
    void noFloorAnyMore()
    {
        Engine e;
        start(e);
        DesktopInfo none, d;
        none.area = d.area = QSize(1600, 900);
        WindowInfo w;
        w.id = 1;
        w.rect = QRect(300, 600, 900, 300);
        w.from = 300;
        w.to = 1200;
        w.parts = {300, 1200};
        d.windows = {w};
        const int n = qEnvironmentVariableIsSet("TAB_TEST_ALL") ? 900 : 150;
        int late = 0, up = 0;
        for (int i = 0; i < n; ++i) {
            e.setWindows(d, 1.0);
            for (int k = 0; k < 8 && ask(e, "win").toInt() == 0; ++k) {
                e.call("play", {QStringLiteral("visit")});
                pass(e, 60000, [&] { return now(e) == QLatin1String("calm"); });
            }
            if (ask(e, "win").toInt() != 1)
                continue;
            ++up;
            wait(e, 400);
            e.setWindows(none, 1.0);
            QCOMPARE(now(e), QStringLiteral("coyote"));
            int hangs = 0;
            for (; hangs < 6000 && number(e, "y") > 240; hangs += 16) {
                e.advance(16);
                QVERIFY(number(e, "x") > 40 && number(e, "x") < 1560);
            }
            QVERIFY2(hangs < 4200 && (hangs < 700 || hangs > 1300), qPrintable(QString::number(hangs)));
            late += hangs > 1300;
            pass(e, 30000, [&] { return now(e) == QLatin1String("calm"); });
            wait(e, 500);
            QCOMPARE(now(e), QStringLiteral("calm"));
            QCOMPARE(e.state().y, 0.0);
        }
        QVERIFY2(up > n * 9 / 10, qPrintable(QString::number(up)));
        const double share = double(late) / up;
        QVERIFY2(share > 0.22 && share < 0.58, qPrintable(QStringLiteral("%1 of %2").arg(late).arg(up)));
    }
    // Tab is up on a window, or hides behind one. What stands down there, in front of that, is still there.
    void whatStandsBelow()
    {
        for (const char *kind : {"flowerpot", "tower", "mirror", "puzzle"}) {
            Engine e;
            start(e);
            e.call("furnish", {QString::fromLatin1(kind), 900});
            wait(e, 1500);
            const QRect there(840, 740, 120, 160);
            const int all = inkIn(wholeScreen(e), there);
            QVERIFY2(all > 400, kind);
            DesktopInfo d;
            d.area = QSize(1600, 900);
            WindowInfo w;
            w.id = 1;
            w.rect = QRect(500, 600, 800, 300);
            w.from = 500;
            w.to = 1300;
            w.parts = {500, 1300};
            d.windows = {w};
            e.setWindows(d, 1.0);
            for (int k = 0; k < 8 && ask(e, "win").toInt() == 0; ++k) {
                e.call("play", {QStringLiteral("visit")});
                pass(e, 60000, [&] { return now(e) == QLatin1String("calm"); });
            }
            QCOMPARE(ask(e, "win").toInt(), 1);
            wait(e, 2500);
            QImage img = wholeScreen(e);
            QVERIFY2(inkIn(img, there) > all * 9 / 10, qPrintable(QStringLiteral("%1: %2 of %3 is left of it").arg(QLatin1String(kind)).arg(inkIn(img, there)).arg(all)));
            // Of Tab there is only something above the edge.
            QVERIFY(inkIn(img, QRect(int(e.state().x) - 40, 500, 80, 100)) > 1000);
            if (std::abs(e.state().x - 900) > 140)
                QVERIFY(inkIn(img, QRect(int(e.state().x) - 40, 604, 80, 60)) < 40);
            // And now behind it.
            e.call("play", {QStringLiteral("lurk")});
            bool hidden = false;
            int n = 0;
            pass(e, 40000, [&] {
                if (++n % 12 == 0) {
                    img = wholeScreen(e);
                    const double x = e.state().x;
                    if (inkIn(img, there) < all * 3 / 4)
                        qWarning("%s: %d of %d is left of it", kind, inkIn(img, there), all);
                    // Where nothing of it can be seen a click goes to the window, and the host only knows that if it is told.
                    if (std::abs(e.state().y) < 4 && inkIn(img, QRect(int(x) - 60, 780, 120, 120)) < 40 && !(e.state().behind && e.state().cover.contains(QPointF(x, 40))))
                        qWarning("%s: at %g nobody can see it, and it still takes clicks", kind, x);
                    hidden = hidden || (x > 560 && x < 740 && inkIn(img, QRect(int(x) - 40, 800, 80, 100)) < 40) || (x > 1060 && x < 1240 && inkIn(img, QRect(int(x) - 40, 800, 80, 100)) < 40);
                }
                return n > 60 && now(e) == QLatin1String("calm");
            });
            QCOMPARE(now(e), QStringLiteral("calm"));
        }
    }
    // Twenty of them, and none comes back before all have been there.
    void twentyPuzzles()
    {
        Engine e;
        start(e);
        QStringList all;
        const bool twice = qEnvironmentVariableIsSet("TAB_TEST_ALL");
        for (int k = 0; k < (twice ? 41 : 21); ++k) {
            e.call("play", {QStringLiteral("puzzle")});
            wait(e, 300);
            QVERIFY(waitFor(e, "calm", 90000));
            const QString name = ask(e, "puzzle").toString();
            QVERIFY(!name.isEmpty());
            QVERIFY2(all.isEmpty() || all.last() != name, qPrintable(name));
            all << name;
            QVERIFY(thing(e, "away", grip(e)));
            wait(e, 1500);
            QVERIFY(waitFor(e, "calm", 9000));
        }
        QCOMPARE(QSet<QString>(all.cbegin(), all.cbegin() + 20).size(), 20);
        QCOMPARE(QSet<QString>(all.cbegin() + 20, all.cbegin() + (twice ? 40 : 21)).size(), twice ? 20 : 1);
        // Each of them can be done to the end, whichever it is. The picture is whole then, and stays in its frame.
        QSet<QString> done;
        for (int k = 0; k < 5; ++k) {
            visits(e, "puzzle", 4);
            done << ask(e, "puzzle").toString();
            const QRectF at = box(e);
            QVERIFY(at.width() > 60 && at.width() < 90);
            const QImage img = picture(e, 1);
            int full = 0, n = 0;
            for (double y = at.top() + 14; y < at.bottom() - 14; y += 2) {
                for (double x = at.left() + 14; x < at.right() - 14; x += 2, ++n)
                    full += qAlpha(img.pixel(int(x), 450 - int(y))) > 250;
            }
            QVERIFY(n > 200 && full == n);
            visits(e, "puzzle", 1);
        }
        QCOMPARE(done.size(), 5);
    }
    // A hand that touches everything, all the time, while Tab goes on with its life.
    void curiousHand()
    {
        const QStringList stories{QStringLiteral("tower"), QStringLiteral("flowerpot"), QStringLiteral("kite"), QStringLiteral("letter"), QStringLiteral("puzzle"), QStringLiteral("novel")};
        quint32 seed = 7;
        const auto dice = [&](int n) {
            seed = seed * 1664525 + 1013904223;
            return int((seed >> 8) % quint32(n));
        };
        for (int round = 0; round < 12; ++round) {
            if (skips(round, 5))
                continue;
            Engine e;
            start(e, round % 2 ? "lively" : "still", 0.1 + 0.07 * round, round * 8);
            e.call("play", {stories[round % 6]});
            for (int k = 0; k < 60; ++k) {
                wait(e, dice(2600));
                const QPointF at = grip(e);
                const int what = dice(9);
                if (at.isNull() || what == 0)
                    e.call("play", {stories[dice(6)]});
                else if (what == 1)
                    thing(e, "tap", at);
                else if (what == 2 && k > 30)
                    thing(e, "away", at);
                else if (what == 3)
                    thrown(e, at.x() > e.state().x ? 1 : -1);
                else if (what == 4) {
                    e.call("ball", {true});
                    wait(e, 900);
                    e.call("ball", {false});
                } else {
                    const QPointF to(20 + dice(1560), dice(500));
                    drags(e, at, to, 60 + dice(1500));
                    if (what == 5)
                        e.call("play", {QStringLiteral("backflip")});
                    if (what == 6)
                        thing(e, "away", grip(e));
                    thing(e, "up", to);
                }
                const auto all = e.bounds();
                for (const QRectF &h : e.handles()) {
                    if (h.width() <= 0)
                        continue;
                    bool drawn = false;
                    for (const QRectF &b : all)
                        drawn = drawn || b.contains(h);
                    QVERIFY(drawn); // nothing takes a click where nothing can be seen
                }
            }
            e.call("pace", {QStringLiteral("still")});
            wait(e, 60000);
            e.call("play", {QStringLiteral("calm")});
            QVERIFY(pass(e, 90000, [&] { return now(e) == QLatin1String("calm") && !e.state().moving; }));
            QVERIFY(std::abs(number(e, "y")) < 0.01 && std::abs(number(e, "spin")) < 0.1);
            // Out of the way when it has to be, and nothing takes a click then.
            e.call("desktop", {QStringLiteral("dnd"), true});
            wait(e, 3000);
            QVERIFY(grip(e).isNull());
        }
    }
    // Whatever it does: when it is asked to go it waves, and goes.
    void saysGoodbye()
    {
        for (int how = 0; how < 8; ++how) {
            Engine e;
            start(e, "normal", 0.4, how * 12);
            QSignalSpy left(&e, &Engine::left);
            if (how == 1)
                visits(e, "flowerpot", 6);
            else if (how == 2)
                e.call("desktop", {QStringLiteral("away"), true});
            else if (how == 3)
                e.call("play", {QStringLiteral("kite")});
            else if (how == 4)
                e.call("ball", {true});
            else if (how == 5)
                e.call("play", {QStringLiteral("crane")});
            else if (how == 6)
                e.call("easel", {true});
            else if (how == 7)
                e.call("desktop", {QStringLiteral("dnd"), true});
            wait(e, 2200);
            e.call("bye");
            if (how == 7) {
                QCOMPARE(left.size(), 1); // nobody would see it
                continue;
            }
            QCOMPARE(left.size(), 0);
            QVERIFY(waitFor(e, "goodbye", 800));
            pass(e, 5500, [&] { return left.size() > 0; });
            QVERIFY2(left.size() == 1, qPrintable(QString::number(how)));
            QCOMPARE(int(number(e, "actors")), 0);
            // And that is that.
            wait(e, 3000);
            QCOMPARE(left.size(), 1);
        }
    }
    // It keeps itself busy: in two hours it has gone on with something at least a few times, and slept.
    void hoursOfWork()
    {
        Engine e;
        start(e, "normal");
        QSet<QString> seen, told;
        QString last;
        int sittings = 0;
        pass(e, 110 * Minute, [&] {
            const QString n = now(e);
            seen << n;
            if (n != last && (QStringList({QStringLiteral("flowerpot"), QStringLiteral("tower"), QStringLiteral("novel"), QStringLiteral("kite"), QStringLiteral("letter"), QStringLiteral("puzzle")}).contains(n))) {
                ++sittings;
                told << n;
            }
            last = n;
            return false;
        });
        qInfo("%d sittings, %d different things", sittings, int(seen.size()));
        QVERIFY(sittings >= 5);
        QVERIFY(told.size() >= 2);
        QVERIFY(seen.contains(QStringLiteral("asleep")));
        QVERIFY(seen.contains(QStringLiteral("rises")));
        QVERIFY(seen.size() > 20);
    }
    // Do Not Disturb: what stands there gets out of the way, too.
    void outOfTheWay()
    {
        Engine e;
        start(e);
        e.call("play", {QStringLiteral("flowerpot")});
        QVERIFY(waitFor(e, "calm", 90000));
        e.call("play", {QStringLiteral("stroll")});
        QVERIFY(waitFor(e, "calm", 60000));
        const auto big = [&] { return e.bounds().last().height(); };
        const double before = big();
        e.call("desktop", {QStringLiteral("dnd"), true});
        wait(e, 3000);
        QVERIFY(big() < before);
        e.call("desktop", {QStringLiteral("dnd"), false});
        wait(e, 3000);
        QCOMPARE(big(), before);
    }
};

QTEST_MAIN(TestCompany)
#include "test_company.moc"
