// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "engine.h"
#include "settings.h"
#include <QImage>
#include <QPainter>
#include <QRandomGenerator>
#include <QRegularExpression>
#include <QSignalSpy>
#include <QTest>
#include <cmath>

// What the user can do with Tab, and what it makes out of paper: that all of it ends, whatever comes between.
class TestGames : public QObject
{
    Q_OBJECT
    int m_n = 0;
    static QString now(Engine &e) { return e.call("doing").toString(); }
    static QString text(Engine &e, const char *key) { return e.inspect().property(QLatin1String(key)).toString(); }
    static double number(Engine &e, const char *key) { return e.inspect().property(QLatin1String(key)).toNumber(); }
    static void wait(Engine &e, int ms)
    {
        for (int t = 0; t < ms; t += 16)
            e.advance(16);
    }
    static bool waitFor(Engine &e, const QString &clip, int ms)
    {
        for (int t = 0; t < ms && now(e) != clip; t += 16)
            e.advance(16);
        return now(e) == clip;
    }
    static void start(Engine &e, double at = 0.5) { e.call("start", {1600, 900, at, QStringLiteral("still")}); }
    static DesktopInfo oneWindow(QRect r)
    {
        DesktopInfo d;
        d.area = QSize(1600, 900);
        d.windows = {WindowInfo{1, r, false, r.left(), r.left() + r.width()}};
        return d;
    }
    static bool waitsForShades(Engine &e)
    {
        for (int t = 0; t < 3000 && number(e, "shade") < 0.99; t += 16)
            e.advance(16);
        return number(e, "shade") > 0.99;
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // Something comes between at any moment: afterwards nothing of the scene is left behind, and Tab stands. A sample of that, unless
    // TAB_TEST_ALL is set.
    void interrupted_data()
    {
        QTest::addColumn<QString>("clip");
        const QStringList clips{QStringLiteral("frog"), QStringLiteral("crane"), QStringLiteral("crab"), QStringLiteral("twins"), QStringLiteral("doodle"), QStringLiteral("scissors"), QStringLiteral("drip"), QStringLiteral("gale"), QStringLiteral("swing"), QStringLiteral("camp"), QStringLiteral("nuzzle"), QStringLiteral("thaws"), QStringLiteral("ruffled"), QStringLiteral("turnsin"), QStringLiteral("rises"), QStringLiteral("greetsback"), QStringLiteral("rollsover"), QStringLiteral("dreams"), QStringLiteral("seek"), QStringLiteral("tickled"), QStringLiteral("morning"), QStringLiteral("welcome"), QStringLiteral("gift"), QStringLiteral("fireworks"), QStringLiteral("butterfly"), QStringLiteral("beach"), QStringLiteral("leaves"), QStringLiteral("ghost"), QStringLiteral("idea"), QStringLiteral("cool"), QStringLiteral("plane"), QStringLiteral("boat"), QStringLiteral("ball"), QStringLiteral("asleep"), QStringLiteral("rave"), QStringLiteral("allergy"), QStringLiteral("unwraps"), QStringLiteral("dresses"), QStringLiteral("admires"), QStringLiteral("easel"),
                                QStringLiteral("duel"), QStringLiteral("lasso"), QStringLiteral("rodeo"), QStringLiteral("kiss"), QStringLiteral("ballet"), QStringLiteral("pigeons"), QStringLiteral("backache"), QStringLiteral("knitting"), QStringLiteral("cookies"),
                                QStringLiteral("coding"), QStringLiteral("spell"), QStringLiteral("treasure"), QStringLiteral("moon"), QStringLiteral("ufo"), QStringLiteral("heroics"), QStringLiteral("pancakes"), QStringLiteral("clues"), QStringLiteral("vanish"),
                                QStringLiteral("campfire"), QStringLiteral("rope"), QStringLiteral("scooter"), QStringLiteral("robot"), QStringLiteral("broom"), QStringLiteral("rocket"), QStringLiteral("cannon"), QStringLiteral("strong"), QStringLiteral("pizza"), QStringLiteral("paper"), QStringLiteral("meditate"),
                                QStringLiteral("kite"), QStringLiteral("letter"), QStringLiteral("puzzle"), QStringLiteral("comfort"), QStringLiteral("totters"),
                                QStringLiteral("vanity"), QStringLiteral("wipes"), QStringLiteral("caught"), QStringLiteral("hangsup")};
        for (const QString &clip : clips)
            QTest::newRow(qPrintable(clip)) << clip;
    }
    void interrupted()
    {
        QFETCH(QString, clip);
        QImage img(700, 500, QImage::Format_ARGB32_Premultiplied);
        for (int how = 0; how < 5; ++how)
            for (const int at : {900, 4100, 8300}) {
                if (m_n++ % 7 && !qEnvironmentVariableIsSet("TAB_TEST_ALL"))
                    continue;
                Engine e;
                start(e);
                e.setWindows(oneWindow(QRect(500, 250, 600, 320)), 1);
                wait(e, 200);
                e.call("play", {clip});
                wait(e, at);
                const double x = e.state().x;
                if (how == 0) {
                    for (int k = 0; k < 30; ++k) {
                        e.call("hold", {x + k * 5, 200});
                        e.advance(16);
                        QVERIFY2(std::abs(e.state().x - x) < 260, qPrintable(clip));
                    }
                    e.call("drop");
                } else if (how == 1) {
                    e.call("ball", {true});
                    wait(e, 2500);
                    e.call("ball", {false});
                } else if (how == 2) {
                    e.call("desktop", {QStringLiteral("away"), true});
                    wait(e, 3000);
                    e.call("desktop", {QStringLiteral("away"), false});
                    e.call("play", {QStringLiteral("wake")});
                } else if (how == 3) {
                    // The paper clip, which every scene meets in its own way. This time nothing gets broken on the way there.
                    e.call("luck", {QStringLiteral("clears")});
                    e.call("toy", {true, x + 120, 260});
                    for (int k = 0; k < 400; ++k) {
                        e.call("point", {800 + 300 * std::sin(k / 40.0), 240});
                        e.advance(16);
                        QVERIFY2(now(e) == QLatin1String("toy"), qPrintable(clip + QLatin1Char(' ') + now(e)));
                    }
                    QVERIFY2(text(e, "form").isEmpty(), qPrintable(clip));
                    e.call("toy", {false});
                    e.call("play", {QStringLiteral("happy")});
                } else {
                    e.call("pat");
                    e.setWindows(DesktopInfo{QSize(1600, 900), {}}, 1);
                    e.call("play", {QStringLiteral("happy")});
                }
                for (int t = 0; t < 9000; t += 16) {
                    e.advance(16);
                    if (t % 480 == 0) {
                        QPainter p(&img);
                        e.paint(&p);
                    }
                    QVERIFY2(e.state().x >= 0 && e.state().x <= 1600, qPrintable(clip));
                }
                QByteArray where = clip.toLatin1() + " at " + QByteArray::number(at) + ", by " + QByteArray::number(how) + ", now " + now(e).toLatin1();
                QVERIFY2(waitFor(e, QStringLiteral("calm"), 60000), where.constData());
                wait(e, 2500);
                where += " then " + now(e).toLatin1() + " y " + QByteArray::number(number(e, "y")) + " spin " + QByteArray::number(number(e, "spin")) + ' ' + text(e, "wrong").toLatin1() + ' ' + text(e, "who").toLatin1();
                // The mirror, or whatever else it has put there, stays where it is.
                const QString things = text(e, "things");
                QVERIFY2(int(number(e, "actors")) == (things.isEmpty() ? 0 : int(things.count(QLatin1Char(','))) + 1), where.constData());
                QVERIFY2(text(e, "form").isEmpty() && number(e, "oops") == 0 && number(e, "shade") == 0, where.constData());
                QVERIFY2(std::abs(number(e, "y")) < 0.01 && std::abs(number(e, "spin")) < 0.1, where.constData());
            }
    }

    // When something else begins nothing of what has been before goes on beside it, whatever that was and however far it had got.
    void nothingGoesOnBesideIt()
    {
        QStringList clips;
        {
            Engine e;
            const QJSValue v = e.call("clips");
            for (int i = 0, n = v.property(QStringLiteral("length")).toInt(); i < n; ++i)
                clips << v.property(quint32(i)).toString();
        }
        QVERIFY(clips.size() > 200);
        for (const QString &clip : std::as_const(clips)) {
            if (m_n++ % 5 && !qEnvironmentVariableIsSet("TAB_TEST_ALL"))
                continue;
            Engine e;
            start(e);
            e.call("play", {clip});
            const int at = QRandomGenerator::global()->bounded(300, 9000);
            wait(e, at);
            for (const char *next : {"happy", "curious"}) {
                e.call("play", {QString::fromLatin1(next)});
                const QByteArray what = clip.toLatin1() + " after " + QByteArray::number(at) + " ms, and then " + next + ": " + text(e, "stale").toLatin1();
                QVERIFY2(text(e, "stale").isEmpty(), what.constData());
                wait(e, 320);
                QVERIFY2(text(e, "stale").isEmpty(), what.constData());
            }
        }
    }

    void chainFollowsAndFolds()
    {
        Engine e;
        start(e);
        e.call("play", {QStringLiteral("twins")});
        int most = 0;
        for (int t = 0; t < 120000 && now(e) != QLatin1String("calm"); t += 16) {
            e.advance(16);
            most = qMax(most, int(number(e, "actors")));
            for (const QRectF &s : {e.state().scene, e.state().aside})
                QVERIFY(s.width() <= 0 || (s.left() >= -1 && s.right() <= 1601));
        }
        QCOMPARE(now(e), QStringLiteral("calm"));
        QVERIFY(most >= 1);
        QCOMPARE(int(number(e, "actors")), 0);
    }

    // Taken up as a frog it is a frog in the hand, and a frog when it is put down.
    void staysWhatItIsInTheHand()
    {
        const struct { const char *clip, *form; } list[] = {{"frog", "frog"}, {"crane", "crane"}, {"crab", "crab"}, {"rave", "crab"}, {"plane", "dart"}, {"boat", "boat"}, {"ball", "ball"}};
        for (const auto &c : list)
            for (const bool flung : {false, true}) {
                Engine e;
                start(e);
                e.call("play", {QLatin1String(c.clip)});
                const auto form = [&] { return text(e, "form"); };
                // Until the last fold is done. Half folded it would rather be a sheet again.
                double fold = 0;
                for (int t = 0, still = 0; t < 9000 && still < 45; t += 16) {
                    e.advance(16);
                    still = !form().isEmpty() && number(e, "fold") == fold ? still + 1 : 0;
                    fold = number(e, "fold");
                }
                const QString was = form();
                const QByteArray where = QByteArray(c.clip) + (flung ? " flung" : " put down") + ", a " + was.toLatin1();
                QVERIFY2(!was.isEmpty(), where.constData());
                double x = e.state().x;
                for (int k = 0; k < 70; ++k) {
                    e.call("hold", {x += flung && k > 55 ? 14 : 2, 420});
                    e.advance(16);
                    QVERIFY2(form() == was, where.constData());
                }
                e.call("drop");
                for (int k = 0; k < 6; ++k) {
                    e.advance(16);
                    QVERIFY2(form() == was, where.constData());
                }
                QVERIFY2(waitFor(e, QStringLiteral("calm"), 60000), where.constData());
                QVERIFY2(form().isEmpty(), where.constData());
            }
    }

    // The paper chain hangs on, until the last one tears off and goes its own way. None of them is there for ever.
    void chainInTheHand()
    {
        for (const int at : {5200, 9000, 14000}) {
            Engine e;
            start(e);
            e.call("play", {QStringLiteral("twins")});
            wait(e, at);
            const double x = e.state().x;
            for (int k = 0; k < 220; ++k) {
                e.call("hold", {x + 260 * std::sin(k / 14.0), 430});
                e.advance(16);
            }
            QVERIFY(number(e, "actors") >= 1);
            e.call("drop");
            wait(e, 700);
            QVERIFY(number(e, "actors") >= 1);
            QVERIFY(waitFor(e, QStringLiteral("calm"), 60000));
            wait(e, 30000);
            QCOMPARE(int(number(e, "actors")), 0);
        }
    }

    void butterflyLeaves()
    {
        for (const int at : {1500, 4000, 7000, 11000, 60000}) {
            Engine e;
            start(e);
            e.call("play", {QStringLiteral("butterfly")});
            wait(e, at);
            if (at < 60000) {
                for (int k = 0; k < 40; ++k) {
                    e.call("hold", {e.state().x, 420});
                    e.advance(16);
                }
                e.call("drop");
            }
            QVERIFY(waitFor(e, QStringLiteral("calm"), 60000));
            wait(e, 15000);
            QCOMPARE(int(number(e, "actors")), 0);
        }
    }

    // Whatever it draws lies in the boxes that are wiped before the next picture. What does not would stay on the screen. One clip in
    // three, unless TAB_TEST_ALL is set.
    void nothingIsLeftBehind_data()
    {
        QTest::addColumn<int>("part");
        for (int part = 0; part < 10; ++part)
            QTest::addRow("%d", part) << part;
    }
    void nothingIsLeftBehind()
    {
        QFETCH(int, part);
        constexpr double unit = 0.5;
        Engine names;
        const QJSValue clips = names.call("clips"), outfits = names.call("outfits");
        const int dressed = outfits.property(QStringLiteral("length")).toInt();
        QImage img(800, 450, QImage::Format_ARGB32_Premultiplied);
        QStringList stains;
        for (int i = 0, n = clips.property(QStringLiteral("length")).toInt(); i < n + dressed; ++i) {
            // First all clips, each in something else. Then it is thrown with every hat there is.
            if (i % 10 != part || ((i / 10 + part) % 3 && !qEnvironmentVariableIsSet("TAB_TEST_ALL")))
                continue;
            const bool flung = i >= n;
            const QString clip = flung ? QStringLiteral("calm") : clips.property(i).toString(), fit = outfits.property(i % dressed).toString();
            Engine e;
            e.call("time", {12, 12, 24});
            start(e, 0.3);
            e.call("outfit", {fit});
            wait(e, 300);
            e.call("play", {clip});
            if (flung) {
                for (int k = 0; k < 30; ++k) {
                    e.call("hold", {480 + k * 2, 300 + k * 18.0});
                    e.advance(16);
                }
                e.call("drop");
            }
            for (int t = 0, calm = 0; t < 26000 && calm < 60; t += 16) {
                e.advance(16);
                calm = now(e) == QLatin1String("calm") ? calm + 1 : 0;
                if (t % 80 != 0)
                    continue;
                img.fill(Qt::transparent);
                QPainter p(&img);
                p.translate((e.state().x - 60) * unit, 450 + (e.state().y - Engine::Floor) * unit);
                p.scale(unit, unit);
                e.paint(&p);
                p.resetTransform();
                p.setOpacity(1);
                p.setCompositionMode(QPainter::CompositionMode_Source);
                const auto boxes = e.bounds();
                for (const QRectF &r : boxes)
                    p.fillRect(QRectF(QPointF(r.left() * unit, 450 - r.bottom() * unit), QPointF(r.right() * unit, 450 - r.top() * unit)).normalized().toAlignedRect().adjusted(-4, -4, 4, 4), Qt::transparent);
                p.end();
                QPoint stain(-1, -1);
                for (int y = 0; y < img.height() && stain.x() < 0; ++y) {
                    const auto *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
                    for (int x = 0; x < img.width() && stain.x() < 0; ++x)
                        if (qAlpha(line[x]) > 8)
                            stain = {x, y};
                }
                if (stain.x() >= 0)
                    stains << QStringLiteral("%1 in %2 after %3 ms, at %4 %5, Tab at %6 %7").arg(clip, fit).arg(t).arg(stain.x()).arg(stain.y()).arg(e.state().x * unit).arg(450 + e.state().y * unit);
                if (stain.x() >= 0)
                    break;
            }
        }
        QVERIFY2(stains.isEmpty(), qPrintable(stains.join(QLatin1Char('\n'))));
    }

    // Every outfit can be chosen, kept, and put on, also when something comes between.
    void outfits()
    {
        Engine names;
        Settings settings;
        const QJSValue all = names.call("outfits");
        const int n = all.property(QStringLiteral("length")).toInt();
        QVERIFY(n > 10);
        for (int i = 0; i < n; ++i) {
            const QString fit = all.property(i).toString();
            settings.set("outfit", std::string("none"));
            settings.set("outfit", fit.toStdString());
            QCOMPARE(settings.text("outfit"), fit.toStdString());
            for (const bool held : {false, true}) {
                Engine e;
                start(e);
                wait(e, 100);
                e.call("outfit", {fit, true});
                QCOMPARE(now(e), QStringLiteral("dresses"));
                wait(e, 300);
                if (held) {
                    e.call("hold", {e.state().x, 300});
                    e.advance(16);
                    QCOMPARE(text(e, "outfit"), fit);
                    e.call("drop");
                }
                QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
                QCOMPARE(text(e, "outfit"), fit);
                const bool plays = e.call("inCharacter").toBool();
                QCOMPARE(plays, fit != QLatin1String("season") && fit != QLatin1String("none"));
                QVERIFY2(waitFor(e, QStringLiteral("calm"), 60000), qPrintable(fit));
            }
        }
        Engine e;
        QVERIFY(!e.call("outfit", {QStringLiteral("toString")}).toBool());
    }

    // It hangs under a window, and nowhere else: not from its top, not on a window at the bottom, not behind another one.
    void swingOnlyUnderWindows()
    {
        const QRect free(500, 250, 600, 320), low(500, 500, 600, 400), front(400, 400, 800, 400);
        const struct { QList<QRect> windows; bool hangs; } list[] = {{{free}, true}, {{low}, false}, {{}, false}, {{free, front}, false}, {{front, free}, true}};
        for (const auto &c : list) {
            Engine e;
            start(e);
            DesktopInfo d;
            d.area = QSize(1600, 900);
            int id = 0;
            for (const QRect &r : c.windows)
                d.windows << WindowInfo{++id, r, false, r.left(), r.left() + r.width()};
            e.setWindows(d, 1);
            wait(e, 200);
            e.call("play", {QStringLiteral("swing")});
            bool seen = false;
            for (int t = 0; t < 12000; t += 16) {
                e.advance(16);
                seen = seen || text(e, "who").startsWith(QLatin1String("Swing"));
            }
            QCOMPARE(seen, c.hangs);
        }
    }

    // Let go in the middle of a full turn, the swing goes on alone, and then it goes.
    void swingLetGo()
    {
        for (int at = 5000; at < 12000; at += 350) {
            Engine e;
            start(e);
            e.setWindows(oneWindow(QRect(500, 250, 600, 320)), 1);
            wait(e, 200);
            e.call("play", {QStringLiteral("swing")});
            wait(e, at);
            const double x = e.state().x;
            for (int k = 0; k < 30; ++k) {
                e.call("hold", {x + k * 5, 200});
                e.advance(16);
            }
            e.call("drop");
            wait(e, 12000);
            QCOMPARE(int(number(e, "actors")), 0);
        }
    }

    // At least four scenes for each outfit. Every one of them gets to its end in every way it may end, and leaves nothing behind,
    // not even when something comes between. Unless TAB_TEST_ALL is set it is one end for each scene, and less than that of the rest.
    void scenes_data()
    {
        QTest::addColumn<QString>("fit");
        Engine names;
        const QJSValue all = names.call("outfits");
        for (int i = 0; i < all.property(QStringLiteral("length")).toInt(); ++i) {
            const QString fit = all.property(i).toString();
            if (fit != QLatin1String("season") && fit != QLatin1String("none"))
                QTest::newRow(qPrintable(fit)) << fit;
        }
    }
    void scenes()
    {
        QFETCH(QString, fit);
        Engine names;
        const QJSValue list = names.call("scenesOf", {fit});
        const int n = list.property(QStringLiteral("length")).toInt();
        QVERIFY(n >= 4);
        QImage img(900, 600, QImage::Format_ARGB32_Premultiplied);
        for (int i = 0; i < n; ++i) {
            const QString scene = list.property(i).toString();
            const QJSValue ways = names.call("endings", {scene});
            const int many = ways.property(QStringLiteral("length")).toInt();
            for (int k = 0; k < qMax(1, many); ++k) {
                const QString end = many ? ways.property(k).toString() : QString();
                // how 0 and 1: undisturbed, on a large and on a small screen. Then: taken by hand, the paper clip, patted.
                for (int how = 0; how < 5; ++how) {
                    const bool chosen = how ? (i * 5 + k * 3 + how) % 11 == 0 : k == i % qMax(1, many);
                    if (!chosen && !qEnvironmentVariableIsSet("TAB_TEST_ALL"))
                        continue;
                    const QByteArray where = (fit + QLatin1Char(' ') + scene + QLatin1Char(' ') + end).toLatin1() + ' ' + QByteArray::number(how);
                    Engine e;
                    const int wide = how == 1 ? 1000 : 1600, high = how == 1 ? 600 : 900;
                    e.call("start", {wide, high, how == 1 ? 0.9 : 0.3, QStringLiteral("still")});
                    wait(e, 100);
                    e.call("outfit", {fit, false});
                    if (many)
                        e.call("ending", {end});
                    e.call("play", {scene});
                    if (how > 1) {
                        wait(e, 3600 + ((i * 7 + k * 3 + how) % 8) * 1500);
                        if (now(e) != scene)
                            continue;
                        const double x = e.state().x;
                        if (how == 2) {
                            for (int t = 0; t < 30; ++t) {
                                e.call("hold", {x + t * 5, 200});
                                e.advance(16);
                            }
                            e.call("drop");
                        } else if (how == 3) {
                            e.call("toy", {true, x + 120, 260});
                            wait(e, 2500);
                            e.call("toy", {false});
                        } else {
                            e.call("pat");
                        }
                    }
                    int t = 0, air = 0;
                    for (; t < 60000 && now(e) != QLatin1String("calm"); t += 16) {
                        e.advance(16);
                        // It jumps, it climbs, it sits on things. It does not fly, but with wings of wax. From a rope it may hang.
                        if (how < 2 && t % 96 == 0)
                            air = number(e, "y") > 125 && end != QLatin1String("log") && scene != QLatin1String("icarus") ? air + 96 : 0;
                        QVERIFY2(air < 900, (where + " flies").constData());
                        if (t % 320 == 0) {
                            img.fill(0);
                            QPainter p(&img);
                            e.paint(&p);
                        }
                        QVERIFY2(e.state().x >= 0 && e.state().x <= wide, where.constData());
                    }
                    QVERIFY2(t < 60000, (where + ' ' + now(e).toLatin1()).constData());
                    if (how < 2)
                        QVERIFY2(t > 4000, where.constData());
                    // Some have a long way home, and are in no hurry.
                    for (int left = 0; left < 16000 && (left < 5000 || number(e, "actors") > 0); left += 320)
                        wait(e, 320);
                    QVERIFY2(number(e, "actors") == 0, (where + " actors: " + text(e, "who").toLatin1()).constData());
                    QVERIFY2(text(e, "wrong").isEmpty(), (where + ' ' + text(e, "wrong").toLatin1()).constData());
                    QVERIFY2(text(e, "prop").isEmpty(), (where + ' ' + text(e, "prop").toLatin1()).constData());
                    QVERIFY2(std::abs(number(e, "y")) < 0.01 && std::abs(number(e, "spin")) < 0.1, (where + " in the air").constData());
                }
            }
        }
    }

    // The gunslinger points that thing away from itself, wherever it stands and wherever the other one is. Twirling it is allowed.
    void aimsAway()
    {
        for (const double at : {0.02, 0.5, 0.98}) {
            for (const char *scene : {"duel", "bottles", "vanity"}) {
                Engine names;
                const bool glass = !qstrcmp(scene, "vanity");
                const QJSValue ways = names.call("endings", {QLatin1String(scene)});
                const int many = glass ? 1 : qMax(3, ways.property(QStringLiteral("length")).toInt());
                for (int k = 0; k < many; ++k) {
                    Engine e;
                    start(e, at);
                    e.call("outfit", {QStringLiteral("cowboy")});
                    wait(e, 500);
                    if (glass) {
                        e.call("furnish", {QStringLiteral("mirror"), at < 0.5 ? 70 : at > 0.5 ? 1530 : 900});
                        wait(e, 900);
                    }
                    const QString end = glass ? QStringLiteral("cowboy") : ways.property(k).toString();
                    if (glass || ways.property(k).isString())
                        e.call("ending", {end});
                    e.call("play", {QLatin1String(scene)});
                    int across = 0, held = 0;
                    for (int t = 0; t < 60000 && (t < 300 || now(e) == QLatin1String(scene)); t += 16) {
                        e.advance(16);
                        const QJSValue s = e.inspect();
                        held += s.property(QStringLiteral("prop")).toString() == QLatin1String("colt");
                        across = s.property(QStringLiteral("muzzle")).toNumber() < -0.2 ? across + 16 : 0;
                        QVERIFY2(across < 300, qPrintable(QStringLiteral("%1 %2 at %3 after %4 ms").arg(QLatin1String(scene), end).arg(at).arg(t)));
                    }
                    // With the mirror on its left they lift their hats instead.
                    QVERIFY2(glass ? (held > 0) == (at >= 0.5) : held > 0, qPrintable(QStringLiteral("%1 %2 at %3").arg(QLatin1String(scene), end).arg(at)));
                }
            }
        }
    }
    // Rome gives its orders in another way: nobody there holds out a corner, sideways and up, with a stern face.
    void ordersOfRome()
    {
        for (const char *fit : {"centurion", "caesar"}) {
            Engine names;
            const QJSValue list = names.call("scenesOf", {QLatin1String(fit)});
            QStringList scenes{QStringLiteral("vanity"), QStringLiteral("egg"), QStringLiteral("dresses")};
            for (int i = 0; i < list.property(QStringLiteral("length")).toInt(); ++i)
                scenes << list.property(i).toString();
            for (const QString &scene : std::as_const(scenes)) {
                const bool general = scenes.indexOf(scene) < 3;
                const QJSValue ways = names.call("endings", {scene});
                const int many = general ? 1 : qMax(1, ways.property(QStringLiteral("length")).toInt());
                for (int k = 0; k < many; ++k) {
                    // Mostly to the right, sometimes to the left.
                    Engine e;
                    start(e, (scene.size() + k) % 3 ? 0.3 : 0.7);
                    e.call("outfit", {QLatin1String(fit), false});
                    wait(e, 300);
                    const QString end = general ? QString::fromLatin1(fit) : ways.property(k).toString();
                    e.call("ending", {end});
                    e.call("play", {scene});
                    int out = 0;
                    for (int t = 0; t < 60000 && (t < 300 || now(e) == scene); t += 16) {
                        e.advance(16);
                        const QJSValue s = e.inspect(), r = s.property(QStringLiteral("reach"));
                        bool held = false;
                        for (int side = 0; side < 4; side += 2) {
                            const double far = r.property(side).toNumber(), up = r.property(side + 1).toNumber();
                            held |= far > 17 && up > -0.1 * far && up < 1.9 * far;
                        }
                        out = held && s.property(QStringLiteral("brow")).toNumber() > 0.25 ? out + 16 : 0;
                        QVERIFY2(out < 260, qPrintable(QStringLiteral("%1 %2 %3 after %4 ms").arg(QLatin1String(fit), scene, end).arg(t)));
                    }
                }
            }
        }
    }

    // A drop falls until it hits something, and is gone soon after that.
    void dropsLand()
    {
        for (const char *clip : {"soup", "onion", "garden", "drip"}) {
            Engine e;
            start(e);
            e.call("play", {QString::fromLatin1(clip)});
            int seen = 0;
            for (int t = 0; t < 9000; t += 16) {
                e.advance(16);
                const QJSValue drops = e.inspect().property(QStringLiteral("drops"));
                const int n = drops.property(QStringLiteral("length")).toInt();
                seen += n;
                for (int i = 0; i < n; ++i)
                    QVERIFY2(drops.property(i).toNumber() > -12, clip);
            }
            QVERIFY2(seen > 0, clip);
            QVERIFY(waitFor(e, QStringLiteral("calm"), 60000));
            wait(e, 1500);
            QCOMPARE(e.inspect().property(QStringLiteral("drops")).property(QStringLiteral("length")).toInt(), 0);
        }
    }
    // What Tab has scribbled on its own face can be taken away in there, like everything else, and does not get into the drawing.
    void scribblesInTheEasel()
    {
        Engine e;
        start(e);
        wait(e, 200);
        e.call("play", {QStringLiteral("doodle")});
        for (int t = 0; t < 8000 && text(e, "ink").isEmpty(); t += 16)
            e.advance(16);
        wait(e, 1500);
        e.call("easel", {true});
        wait(e, 900);
        QVERIFY(!text(e, "ink").isEmpty());
        const QJSValue at = e.inspect().property(QStringLiteral("easel"));
        const double tx = at.property(0).toNumber(), ty = at.property(1).toNumber(), z = at.property(2).toNumber(), side = at.property(3).toNumber(), cell = at.property(4).toNumber(), top = at.property(5).toNumber();
        const auto on = [&](const char *what, double x, double y) { return e.call("sketch", {QLatin1String(what), tx + (x - 60) * z, ty + (110 - y) * z}).toInt(); };
        const auto button = [&](double col, double row) {
            e.call("sketch", {QStringLiteral("down"), side + (col + 0.5) * cell, top - (row + 0.5) * cell});
            e.call("sketch", {QStringLiteral("up"), side + (col + 0.5) * cell, top - (row + 0.5) * cell});
            wait(e, 50);
        };
        button(2, 4.25); // thick
        button(2, 5.35); // the rubber, all over it
        on("down", 20, 20);
        for (int y = 20; y < 116; y += 6) {
            on("move", 20, y);
            on("move", 104, y);
            on("move", 104, y + 3);
            on("move", 20, y + 3);
        }
        on("up", 20, 116);
        QVERIFY(text(e, "ink").isEmpty());
        button(0, 6.6); // back
        QVERIFY(!text(e, "ink").isEmpty());
        button(1, 6.6); // all of it
        QVERIFY(text(e, "ink").isEmpty());
        button(0, 6.6);
        QVERIFY(!text(e, "ink").isEmpty());
        QCOMPARE(text(e, "art"), QString());
    }
    // The user draws on it: lines, the rubber, a step back, all of it away, and what is kept.
    void easel()
    {
        Engine e;
        QSignalSpy kept(&e, &Engine::drawingChanged);
        start(e);
        wait(e, 200);
        e.call("easel", {true});
        wait(e, 900);
        QVERIFY(e.easel().width() > 100 && QRectF(0, 0, 1600, 900).contains(e.easel()));
        const QJSValue at = e.inspect().property(QStringLiteral("easel"));
        const double tx = at.property(0).toNumber(), ty = at.property(1).toNumber(), z = at.property(2).toNumber(), side = at.property(3).toNumber(), cell = at.property(4).toNumber(), top = at.property(5).toNumber();
        const auto on = [&](const char *what, double x, double y) { return e.call("sketch", {QLatin1String(what), tx + (x - 60) * z, ty + (110 - y) * z}).toInt(); };
        const auto button = [&](double col, double row) {
            QCOMPARE(e.call("sketch", {QStringLiteral("down"), side + (col + 0.5) * cell, top - (row + 0.5) * cell}).toInt(), 2);
            e.call("sketch", {QStringLiteral("up"), side + (col + 0.5) * cell, top - (row + 0.5) * cell});
            wait(e, 50);
        };
        const auto line = [&](double y) {
            QCOMPARE(on("down", 30, y), 1);
            for (int x = 31; x < 90; ++x) {
                on("move", x, y + 6 * std::sin(x / 6.0));
                e.advance(16);
            }
            on("up", 90, y);
            wait(e, 50);
        };
        line(50);
        const QString one = text(e, "art");
        QVERIFY(one.size() > 20 && one.count(QLatin1Char('.')) == 1 && one.size() < 400);
        line(60);
        QCOMPARE(text(e, "art").count(QLatin1Char('.')), 2);
        button(0, 6.6); // back
        QCOMPARE(text(e, "art"), one);
        button(2, 5.35); // the rubber, through the middle of the line
        on("down", 60, 40);
        on("move", 60, 62);
        on("up", 60, 62);
        QCOMPARE(text(e, "art").count(QLatin1Char('.')), 2);
        button(1, 2); // a color
        button(1, 5.35); // the whole sheet
        on("down", 60, 70);
        on("up", 60, 70);
        QVERIFY(text(e, "art")[0] != QLatin1Char('A'));
        const QString all = text(e, "art");
        QImage img(700, 500, QImage::Format_ARGB32_Premultiplied);
        QPainter p(&img);
        e.paint(&p);
        button(2, 6.6); // done
        QVERIFY(e.easel().width() == 0);
        QCOMPARE(kept.count(), 1);
        QCOMPARE(kept[0][0].toString(), all);
        Settings settings;
        settings.set("drawing", all.toStdString());
        QCOMPARE(settings.text("drawing"), all.toStdString());
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
        e.paint(&p);
        // Everything else ends it, too, and nothing is lost.
        e.call("easel", {true});
        wait(e, 900);
        button(1, 6.6);
        QCOMPARE(text(e, "art"), QString());
        button(0, 6.6);
        QCOMPARE(text(e, "art"), all);
        button(0, 5.35);
        line(45);
        e.call("desktop", {QStringLiteral("dnd"), true});
        QVERIFY(e.easel().width() == 0);
        QCOMPARE(kept.count(), 2);
        QVERIFY(kept[1][0].toString().size() > all.size());
    }

    // A drawing has an end, and one that somebody else wrote does no harm.
    void drawingsFromAnywhere()
    {
        Engine e;
        start(e);
        QImage img(700, 500, QImage::Format_ARGB32_Premultiplied);
        QPainter p(&img);
        for (const QString &s : {QString(), QStringLiteral("."), QStringLiteral("A....."), QStringLiteral("_._____"), QStringLiteral("B.AGAAAA.AG"), QStringLiteral("M.__________"), QString(12000, QLatin1Char('A')), QStringLiteral("C") + QStringLiteral(".AGAAAA").repeated(1700)}) {
            e.call("drawing", {s, true});
            wait(e, 50);
            e.paint(&p);
            e.call("easel", {true});
            wait(e, 900);
            e.paint(&p);
            e.call("easel", {false});
            wait(e, 900);
            QVERIFY(text(e, "art").size() <= int(Settings::MaxDrawing));
        }
    }

    void windTakesTheSunglasses()
    {
        // Carried about by hand.
        Engine e;
        start(e);
        e.call("play", {QStringLiteral("cool")});
        QVERIFY(waitsForShades(e));
        const double x = e.state().x;
        e.call("hold", {x, 100});
        wait(e, 500);
        QVERIFY(number(e, "shade") > 0.9); // held still they stay on
        for (int k = 0; k < 40; ++k) {
            e.call("hold", {x + k * 14, 160});
            e.advance(16);
        }
        QCOMPARE(number(e, "shade"), 0.0);
        QVERIFY(number(e, "oops") > 0);
        QVERIFY(number(e, "flung") >= 1);
        e.call("drop");
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
        wait(e, 3000);
        QCOMPARE(number(e, "oops"), 0.0);
        QCOMPARE(number(e, "flung"), 0.0);

        // Together with the window under it.
        Engine f;
        start(f);
        DesktopInfo d = oneWindow(QRect(450, 500, 700, 400));
        f.setWindows(d, 1);
        f.call("hold", {800, 520});
        wait(f, 400);
        f.call("drop");
        QVERIFY(waitFor(f, QStringLiteral("calm"), 20000));
        QCOMPARE(int(number(f, "win")), 1);
        f.call("play", {QStringLiteral("cool")});
        QVERIFY(waitsForShades(f));
        bool oops = false;
        for (int k = 0; k < 40; ++k) {
            d.windows[0].rect.translate(9, 0);
            d.windows[0].from += 9;
            d.windows[0].to += 9;
            f.setWindows(d, 1);
            wait(f, 32);
            oops = oops || number(f, "oops") > 0;
        }
        QVERIFY(oops);
        QCOMPARE(number(f, "shade"), 0.0);
        QVERIFY(waitFor(f, QStringLiteral("calm"), 20000));
        wait(f, 3000);
        QCOMPARE(number(f, "oops"), 0.0);
    }

    // The bulb gives light, and that reaches the paper under it.
    void light()
    {
        Engine e;
        start(e);
        const auto shot = [&e] {
            QImage img(400, 400, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::transparent);
            QPainter p(&img);
            p.translate(140, 240);
            e.paint(&p);
            p.end();
            return img;
        };
        wait(e, 3000);
        const QColor paper = shot().pixelColor(140 + 45, 240 + 45);
        e.call("play", {QStringLiteral("idea")});
        double lit = 0;
        QColor sheet, air;
        for (int t = 0; t < 12000 && lit < 0.99; t += 16) {
            e.advance(16);
            lit = number(e, "lit");
        }
        QVERIFY(lit >= 0.99);
        const QImage img = shot();
        sheet = img.pixelColor(140 + 45, 240 + 45);
        air = img.pixelColor(140 + 95, 240 - 10);
        QVERIFY(paper.blue() > 250);
        QVERIFY(sheet.red() - sheet.blue() > 20); // warm
        QVERIFY(air.alpha() > 10 && air.alpha() < 200 && air.red() > air.blue() + 40); // a soft glow in the air
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
        wait(e, 3000);
        QCOMPARE(number(e, "lit"), 0.0);
        QCOMPARE(shot().pixelColor(140 + 45, 240 + 45), paper);
    }

    void ball()
    {
        Engine e;
        start(e);
        e.call("ball", {true});
        QVERIFY(e.ballState().on);
        int back = 0;
        for (int n = 0; n < 14; ++n) {
            // Waits until Tab has brought it back, and throws it somewhere else.
            bool brought = false, ended = false;
            for (int t = 0; t < 16000 && !ended; t += 16) {
                e.advance(16);
                const QPointF at = e.ballState().at;
                QVERIFY2(at.x() >= 0 && at.x() <= 1600 && at.y() >= 0 && at.y() <= 900, qPrintable(QStringLiteral("%1 %2").arg(at.x()).arg(at.y())));
                QVERIFY(e.state().x >= 0 && e.state().x <= 1600);
                const bool has = number(e, "carries") > 0;
                ended = brought && !has && t > 1500;
                brought = brought || has;
            }
            back += brought;
            const double side = n % 2 ? -1 : 1;
            for (int k = 0; k < 14; ++k) {
                e.call("ballHold", {800 + side * k * (10 + n * 3), 220 + k * 12});
                e.advance(16);
            }
            e.call("ballDrop");
        }
        qInfo("fetched it %d times out of 14", back);
        QVERIFY(back >= 12);
        e.call("ball", {false});
        QVERIFY(!e.ballState().on);
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
    }

    // Windows behind each other are not a staircase, and the ball never is somewhere else from one moment to the next.
    void ballAndWindows()
    {
        Engine names;
        const QJSValue outfits = names.call("outfits");
        for (int i = 0, n = outfits.property(QStringLiteral("length")).toInt(); i < n; ++i) {
            const QString fit = outfits.property(i).toString();
            Engine e;
            start(e);
            e.call("outfit", {fit});
            DesktopInfo d;
            d.area = QSize(1600, 900);
            for (int k = 0; k < 6; ++k)
                d.windows << WindowInfo{k + 1, QRect(300 + k * 70, 300 + k * 55, 700, 300), k == 0, 300 + k * 70, k == 0 ? 1000 : 1000 + k * 70};
            e.setWindows(d, 1);
            wait(e, 1500);
            e.call("ball", {true});
            QPointF was = e.ballState().at;
            for (int t = 0; t < 40000 && e.ballState().on; t += 16) {
                if (t % 9000 == 3008) {
                    for (int k = 0; k < 12; ++k) {
                        e.call("ballHold", {was.x() + (800 - was.x()) * k / 11 + k * 6, was.y() + (780 - was.y()) * k / 11});
                        e.advance(16);
                    }
                    e.call("ballDrop");
                    was = e.ballState().at;
                }
                e.advance(16);
                const QPointF at = e.ballState().at, step = at - was;
                if (e.ballState().on)
                    QVERIFY2(std::hypot(step.x(), step.y()) < 45, qPrintable(QStringLiteral("%1 after %2 ms: %3 %4").arg(fit).arg(t).arg(step.x()).arg(step.y())));
                was = at;
            }
        }
    }
    void tickling()
    {
        Engine e;
        start(e);
        wait(e, 500);
        for (int k = 0; k < 60; ++k) { // only passing by
            e.call("hover", {e.state().x - 30 + k, 40});
            e.advance(16);
        }
        QCOMPARE(now(e), QStringLiteral("calm"));
        bool laughed = false;
        for (int k = 0; k < 120; ++k) {
            e.call("hover", {e.state().x + 22 * std::sin(k / 3.0), 40});
            e.advance(16);
            laughed = laughed || now(e) == QLatin1String("tickled");
        }
        QVERIFY(laughed);
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
    }
    // HA HA HA, and every one of them can be read. When it has had enough it waves a flag, and that is white.
    void laughsAndGivesUp()
    {
        Engine e;
        start(e);
        wait(e, 500);
        int most = 0, pictures = 0;
        double white = 0, lines = 0;
        for (int k = 0; k < 1200; ++k) {
            const bool flag = text(e, "who").contains(QLatin1String("WhiteFlag"));
            if (!flag && !pictures)
                e.call("hover", {e.state().x + 24 * std::sin(k / 3.0), 40});
            e.advance(16);
            const QJSValue all = e.inspect().property(QStringLiteral("mirth"));
            const int n = all.property(QStringLiteral("length")).toInt();
            most = qMax(most, n);
            for (int i = 0; i < n; ++i)
                for (int j = 0; j < i; ++j) {
                    const QJSValue one = all.property(i), other = all.property(j);
                    const double dx = one.property(0).toNumber() - other.property(0).toNumber(), dy = one.property(1).toNumber() - other.property(1).toNumber();
                    QVERIFY2(std::abs(dx) > 15 || std::abs(dy) > 11, qPrintable(QStringLiteral("%1 %2").arg(dx).arg(dy)));
                }
            if (!flag || k % 6 || now(e) != QLatin1String("tickled"))
                continue;
            // Above its head there is nothing but the flag.
            QImage img(800, 340, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::black);
            QPainter p(&img);
            p.setRenderHint(QPainter::Antialiasing);
            p.scale(4, 4);
            p.translate(40, 90 + e.state().y);
            e.paint(&p);
            p.end();
            for (int y = 0; y < img.height(); ++y)
                for (int x = 0; x < img.width(); ++x) {
                    const QColor c = img.pixelColor(x, y);
                    white += c.red() > 250 && c.green() > 250 && c.blue() > 250;
                    lines += c.blue() > 200 && c.red() < 200;
                }
            ++pictures;
        }
        QVERIFY(most >= 3);
        QVERIFY(pictures > 10);
        QVERIFY2(white > 2.5 * lines, qPrintable(QStringLiteral("%1 white, %2 not").arg(white / pictures).arg(lines / pictures)));
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
    }
    // Whoever wears something does not show what is below it, however it climbs, and however flat it is on the way.
    void decent_data()
    {
        QTest::addColumn<QString>("outfit");
        for (const char *one : {"none", "cowboy", "bow", "grandpa", "grandma", "coder", "wizard", "pirate", "astronaut", "hero", "chef", "detective", "ninja", "economist", "professor", "centurion", "caesar", "zeus", "pharaoh", "socrates"})
            QTest::newRow(one) << QString::fromLatin1(one);
    }
    void decent()
    {
        QFETCH(QString, outfit);
        int most = 0, looks = 0;
        // Some ways up show more of its back than others.
        for (int n = 0; n < 3 || (looks < 12 && n < 15); ++n) {
            Engine e;
            e.call("time", {12, 5, 12});
            start(e, 0.3);
            e.call("outfit", {outfit});
            e.setWindows(oneWindow(QRect(700, 300, 700, 600)), 1);
            wait(e, 900);
            e.call("play", {QStringLiteral("climb")});
            for (int t = 0; t < 14000; t += 16) {
                e.advance(16);
                if (t % 160 || std::abs(number(e, "turn") - 1) > 0.3)
                    continue;
                ++looks;
                QImage img(480, 520, QImage::Format_ARGB32_Premultiplied);
                img.fill(Qt::black);
                QPainter p(&img);
                p.setRenderHint(QPainter::Antialiasing);
                p.scale(2, 2);
                p.translate(60, 90);
                e.paint(&p);
                p.end();
                int bare = 0;
                for (int y = 0; y < img.height(); ++y)
                    for (int x = 0; x < img.width(); ++x) {
                        const QColor c = img.pixelColor(x, y);
                        bare += std::abs(c.red() - 0xdd) < 3 && std::abs(c.green() - 0xe3) < 3 && c.blue() > 0xfd;
                    }
                most = qMax(most, bare);
            }
        }
        QVERIFY(looks > 10);
        QVERIFY2(outfit == QLatin1String("none") ? most > 2000 : most < 90, qPrintable(QString::number(most)));
    }

    void hideAndSeek()
    {
        for (int n = 0; n < 6; ++n) {
            Engine e;
            start(e);
            e.setWindows(oneWindow(QRect(500, 420, 600, 480)), 1);
            e.call("bond", {50});
            e.call("play", {QStringLiteral("seek")});
            wait(e, 6000);
            QCOMPARE(now(e), QStringLiteral("seek"));
            // Found again and again, sooner or later.
            for (int k = 0; k < 60 && now(e) == QLatin1String("seek"); ++k) {
                e.call("pat");
                wait(e, 900 + n * 350);
            }
            QVERIFY(waitFor(e, QStringLiteral("calm"), 25000));
            QVERIFY(number(e, "bond") > 50);
            QVERIFY(!e.state().behind);
        }
        // Nobody looks for it: comes out in the end.
        Engine e;
        start(e);
        e.call("play", {QStringLiteral("seek")});
        QVERIFY(waitFor(e, QStringLiteral("calm"), 150000));
    }

    void shakenWindow()
    {
        Engine e;
        start(e);
        DesktopInfo d = oneWindow(QRect(450, 500, 700, 400));
        e.setWindows(d, 1);
        e.call("hold", {800, 520});
        wait(e, 400);
        e.call("drop");
        QVERIFY(waitFor(e, QStringLiteral("calm"), 20000));
        double sick = 0;
        int px = 0;
        for (int t = 0; t < 4500; t += 32) {
            const int x = int(110 * std::sin(t / 75.0));
            d.windows[0].rect.translate(x - px, 0);
            d.windows[0].from += x - px;
            d.windows[0].to += x - px;
            px = x;
            e.setWindows(d, 1);
            wait(e, 32);
            sick = qMax(sick, number(e, "sick"));
            QCOMPARE(int(number(e, "win")), 1);
        }
        QVERIFY(sick > 0.6);
        QVERIFY(waitFor(e, QStringLiteral("calm"), 30000));
        wait(e, 2500);
        QCOMPARE(number(e, "sick"), 0.0);
    }

    // The window the swing hangs from goes away, or moves.
    void swingWithoutAWindow()
    {
        for (int n = 0; n < 8; ++n) {
            Engine e;
            start(e);
            DesktopInfo d = oneWindow(QRect(500, 250, 600, 300));
            e.setWindows(d, 1);
            e.call("play", {QStringLiteral("swing")});
            wait(e, 3500 + n * 900);
            if (n % 2)
                d.windows.clear();
            else {
                d.windows[0].rect.translate(0, -120);
            }
            e.setWindows(d, 1);
            QVERIFY(waitFor(e, QStringLiteral("calm"), 60000));
            wait(e, 1500);
            QCOMPARE(int(number(e, "actors")), 0);
            QVERIFY(std::abs(number(e, "y")) < 0.01);
        }
    }

    void tent()
    {
        Engine e;
        start(e);
        e.call("play", {QStringLiteral("camp")});
        QVERIFY(waitFor(e, QStringLiteral("asleep"), 40000));
        QCOMPARE(int(number(e, "actors")), 1);
        wait(e, 120000);
        QCOMPARE(now(e), QStringLiteral("asleep"));
        QCOMPARE(int(number(e, "actors")), 1); // still under cover
        e.call("play", {QStringLiteral("wake")});
        wait(e, 4000);
        QCOMPARE(int(number(e, "actors")), 0);
    }

    void dressedForTheSeason()
    {
        Engine e;
        start(e);
        const auto hat = [&e](int hour, int month, int day) {
            e.call("time", {hour, month, day});
            wait(e, 2500);
            return text(e, "hat");
        };
        QCOMPARE(hat(12, 3, 1), QString());
        QCOMPARE(hat(12, 12, 24), QStringLiteral("santa"));
        QCOMPARE(hat(12, 12, 31), QStringLiteral("party"));
        QCOMPARE(hat(12, 1, 1), QStringLiteral("party"));
        QCOMPARE(hat(12, 1, 3), QStringLiteral("santa"));
        QCOMPARE(hat(12, 10, 31), QStringLiteral("witch"));
        QCOMPARE(hat(12, 5, 2), QStringLiteral("flower"));
        e.call("seasons", {false});
        QCOMPARE(hat(12, 12, 24), QString());
    }

    void getsToKnowTheUser()
    {
        Engine e;
        start(e);
        e.call("bond", {20});
        for (int k = 0; k < 10; ++k) {
            e.call("pat");
            wait(e, 4000);
        }
        QVERIFY(number(e, "bond") > 20);
        e.call("bond", {1000});
        QCOMPARE(number(e, "bond"), 100.0);
        e.call("pat");
        QCOMPARE(number(e, "bond"), 100.0);
        e.call("bond", {-5});
        QCOMPARE(number(e, "bond"), 0.0);
    }
};

QTEST_MAIN(TestGames)
#include "test_games.moc"
