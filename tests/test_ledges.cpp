// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The edges of the windows are there for everybody: what is thrown bounces off them or comes to rest on them, whoever comes by walks along them and hides
// behind them, and Tab fetches what stands up there. But only edges that one can see, and whoever moves a window does not leave anybody hanging in mid-air.
#include "engine.h"
#include "eyes.h"

#include <QImage>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QPainter>
#include <QRandomGenerator>
#include <QRegularExpression>
#include <QTest>
#include <cmath>

class TestLedges : public QObject
{
    Q_OBJECT
    static constexpr double Wide = 1600, High = 900;
    static bool all() { return qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    static double any(double a, double b) { return a + (b - a) * QRandomGenerator::global()->generateDouble(); }
    static int one(int n) { return int(QRandomGenerator::global()->bounded(n)); }
    static bool picks(int many, int about) { return all() || one(many) < about; }

    // A window, in units from the top left of the screen.
    struct Pane {
        int id;
        double x, y, w, h;
        bool active = false;
        double top() const { return High - y; }
    };
    // What KWin would say about these, from the lowest to the highest.
    static DesktopInfo desk(const QList<Pane> &panes)
    {
        QJsonArray wins;
        for (const Pane &p : panes)
            wins << QJsonArray{p.id, qRound(p.x), qRound(p.y), qRound(p.w), qRound(p.h), p.active ? 1 : 0};
        const QJsonObject o{{QStringLiteral("v"), 4}, {QStringLiteral("area"), QJsonArray{int(Wide), int(High)}}, {QStringLiteral("wins"), wins}, {QStringLiteral("full"), false}, {QStringLiteral("lift"), 0}};
        DesktopInfo d;
        if (!parseDesktop(QJsonDocument(o).toJson(QJsonDocument::Compact), &d))
            qWarning("these windows make no sense");
        return d;
    }
    QList<Pane> m_panes;
    DesktopInfo m_desk;
    void panes(Engine &e, const QList<Pane> &list)
    {
        m_panes = list;
        m_desk = desk(list);
        e.setWindows(m_desk, 1.0);
    }

    static QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    static QString now(Engine &e) { return e.call("doing").toString(); }
    static QList<QList<QVariant>> rows(Engine &e, const char *what)
    {
        QList<QList<QVariant>> all;
        const QVariantList list = ask(e, what).toVariant().toList();
        for (const QVariant &v : list)
            all << v.toList();
        return all;
    }
    static QStringList names(const char *list)
    {
        Engine e;
        return e.call("names", {QString::fromLatin1(list)}).toVariant().toStringList();
    }
    // The kite is not among them: it hangs from the sky, not from a window.
    static QStringList things() { return {QStringLiteral("flowerpot"), QStringLiteral("tower"), QStringLiteral("novel"), QStringLiteral("letter"), QStringLiteral("puzzle"), QStringLiteral("vase"), QStringLiteral("mirror")}; }

    struct Stand {
        QString name;
        double x = 0, y = 0;
        int on = 0;
        bool loose = false, held = false, kept = false;
        double rot = 0;
    };
    static Stand thingOf(Engine &e)
    {
        const auto r = rows(e, "stands");
        if (r.isEmpty())
            return {};
        const auto &q = r.constFirst();
        return {q[0].toString(), q[1].toDouble(), q[2].toDouble(), q[3].toInt(), q[4].toInt() != 0, q[5].toInt() != 0, q[6].toInt() != 0, q[7].toDouble()};
    }
    struct Guest {
        QString name;
        double x = 0, y = 0;
        bool leaves = false;
        int edge = 0, hidden = 0;
        bool falls = false;
    };
    static QList<Guest> guests(Engine &e)
    {
        QList<Guest> all;
        const auto a = rows(e, "guests"), b = rows(e, "upThere");
        for (int i = 0; i < a.size() && i < b.size(); ++i)
            all << Guest{a[i][0].toString(), a[i][1].toDouble(), a[i][2].toDouble(), a[i][5].toInt() != 0, b[i][1].toInt(), b[i][2].toInt(), b[i][3].toInt() != 0};
        return all;
    }

    void start(Engine &e, double at = 0.3, const char *pace = "still")
    {
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {60});
        e.call("start", {Wide, High, at, QString::fromLatin1(pace)});
        wait(e, 700);
        const QStringList who = names("FOLK");
        for (const QString &w : who)
            e.call("knows", {w, 0.6});
    }
    static void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    // Looks at every frame until that is so. What is wrong, or nothing.
    template<typename F> QString watch(Engine &e, Eyes &eyes, double ms, F so)
    {
        for (double t = 0; t < ms; t += 16) {
            e.advance(16);
            const QString wrong = eyes.look(e, m_desk.windows, High);
            if (!wrong.isEmpty())
                return wrong + QStringLiteral(" [%1]").arg(ask(e, "log").toString());
            if (so())
                return {};
        }
        return QStringLiteral("after %1 s it is still not over, Tab is busy with %2 [%3]").arg(ms / 1000).arg(now(e), ask(e, "log").toString());
    }
    // Until nobody is here any more and Tab has nothing to do.
    QString quiet(Engine &e, Eyes &eyes, double ms = 160000)
    {
        int n = 0;
        const QString wrong = watch(e, eyes, ms, [&] {
            n = now(e) == QLatin1String("calm") && guests(e).isEmpty() ? n + 16 : 0;
            return n > 1500;
        });
        if (!wrong.isEmpty())
            return wrong;
        const QString left = ask(e, "wrong").toString();
        return left.isEmpty() ? QString() : QStringLiteral("Tab is still ") + left;
    }
    // A thing, let go of there, so high above the floor.
    void drops(Engine &e, const QString &kind, double x, double y)
    {
        e.call("furnish", {kind, e.state().x + (e.state().x < Wide / 2 ? 120 : -120)});
        wait(e, 900);
        const Stand t = thingOf(e);
        const double grip = t.name == QLatin1String("NovelBook") ? 4 : 12;
        QVERIFY2(e.call("thing", {QStringLiteral("down"), t.x, grip}).toBool(), qPrintable(kind));
        // Slowly, if it is made of cards.
        for (int i = 1, n = kind == QLatin1String("tower") ? 300 : 60; i <= n; ++i) {
            e.call("thing", {QStringLiteral("move"), t.x + (x - t.x) * i / n, grip + y * i / n});
            e.advance(16);
        }
        // Whoever puts something down holds still for that.
        for (int i = 0; i < 14; ++i) {
            e.call("thing", {QStringLiteral("move"), x, grip + y});
            e.advance(16);
        }
        e.call("thing", {QStringLiteral("up"), x, grip + y});
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // ---- which edges there are ----

    void whatCounts_data()
    {
        QTest::addColumn<QList<QList<double>>>("wins"); // x, y, width, height, from the lowest to the highest
        QTest::addColumn<QString>("tops"); // window: from-to at that height
        QTest::addColumn<QString>("sides"); // window and direction: place, from-to
        using L = QList<QList<double>>;
        QTest::newRow("one") << L{{500, 400, 600, 300}} << "1:500-1100@500" << "1>500:200-500 1<1100:200-500";
        QTest::newRow("down to the floor") << L{{500, 400, 600, 500}} << "1:500-1100@500" << "1>500:0-500 1<1100:0-500";
        QTest::newRow("whole screen") << L{{0, 0, 1600, 900}} << "" << "";
        // Side by side they are one surface.
        QTest::newRow("tiles") << L{{0, 100, 800, 800}, {800, 100, 800, 800}} << "1:0-800@800 2:800-1600@800" << "";
        QTest::newRow("tiles with a gap") << L{{0, 100, 794, 800}, {806, 100, 794, 800}} << "1:0-794@800 2:806-1600@800" << "";
        QTest::newRow("two rows") << L{{200, 200, 700, 340}, {200, 540, 700, 360}} << "1:200-900@700" << "1>200:360-700 1<900:360-700 2>200:0-360 2<900:0-360";
        // What somebody else covers is not there.
        QTest::newRow("covered") << L{{500, 400, 600, 500}, {400, 300, 900, 600}} << "2:400-1300@600" << "2>400:0-600 2<1300:0-600";
        QTest::newRow("half covered") << L{{300, 400, 600, 500}, {600, 200, 700, 500}} << "2:600-1300@700 1:300-600@500" << "1>300:0-500 1<900:0-200 2>600:200-700 2<1300:200-700";
        QTest::newRow("beyond the side") << L{{-300, 400, 700, 500}, {1300, 500, 700, 400}} << "1:0-400@500 2:1300-1600@400" << "1<400:0-500 2>1300:0-400";
        // Too low to stand on, and too high to stand on.
        QTest::newRow("low") << L{{500, 880, 600, 20}} << "" << "";
        QTest::newRow("high") << L{{500, 20, 600, 300}} << "" << "1>500:580-880 1<1100:580-880";
        QTest::newRow("none") << L{} << "" << "";
    }
    void whatCounts()
    {
        QFETCH(QList<QList<double>>, wins);
        QFETCH(QString, tops);
        QFETCH(QString, sides);
        Engine e;
        start(e);
        QList<Pane> list;
        for (int i = 0; i < wins.size(); ++i)
            list << Pane{i + 1, wins[i][0], wins[i][1], wins[i][2], wins[i][3]};
        panes(e, list);
        QStringList up, beside;
        for (const auto &q : rows(e, "ledges"))
            up << QStringLiteral("%1:%2-%3@%4").arg(q[0].toInt()).arg(qRound(q[1].toDouble())).arg(qRound(q[2].toDouble())).arg(qRound(q[3].toDouble()));
        for (const auto &q : rows(e, "walls"))
            beside << QStringLiteral("%1%2%3:%4-%5").arg(q[0].toInt()).arg(q[1].toInt() > 0 ? u'>' : u'<').arg(qRound(q[2].toDouble())).arg(qRound(q[3].toDouble())).arg(qRound(q[4].toDouble()));
        up.sort();
        beside.sort();
        QStringList a = tops.split(u' ', Qt::SkipEmptyParts), b = sides.split(u' ', Qt::SkipEmptyParts);
        a.sort();
        b.sort();
        QCOMPARE(up.join(u' '), a.join(u' '));
        QCOMPARE(beside.join(u' '), b.join(u' '));
        // They are only looked for again when something has moved, and then at once.
        if (!list.isEmpty()) {
            for (Pane &p : list)
                p.y += 5;
            panes(e, list);
            const auto r = rows(e, "ledges");
            for (const auto &q : r)
                QVERIFY(std::abs(q[3].toDouble() - list[q[0].toInt() - 1].top()) < 1);
        }
    }

    // ---- things ----

    // Put down on a window it stays there, goes where the window goes, and falls when the window is closed. While nothing moves it costs nothing.
    void standsOnIt_data()
    {
        QTest::addColumn<QString>("kind");
        const QStringList kinds = things();
        for (const QString &k : kinds)
            QTest::newRow(qPrintable(k)) << k;
    }
    void standsOnIt()
    {
        QFETCH(QString, kind);
        Engine e;
        start(e, 0.2);
        QList<Pane> w{{1, 700, 500, 600, 400}};
        panes(e, w);
        drops(e, kind, 960, 412);
        if (QTest::currentTestFailed())
            return;
        wait(e, 9000);
        Stand t = thingOf(e);
        QCOMPARE(t.on, 1);
        QCOMPARE(t.y, 400.0);
        QVERIFY(std::abs(t.x - 960) < 40);
        QCOMPARE(t.rot, 0.0);
        // Everything rests, and it will not be Tab's thing that ends that.
        for (int i = 0; i < 400 && e.state().moving; ++i)
            e.advance(16);
        QVERIFY(!e.state().moving);
        // Slowly to the side and up.
        const double at = t.x;
        for (int i = 0; i < 90; ++i) {
            w[0].x += 1.5;
            w[0].y -= 1;
            panes(e, w);
            e.advance(16);
            t = thingOf(e);
            QVERIFY2(t.on == 1 && std::abs(t.y - w[0].top()) < 1 && std::abs(t.x - at - (w[0].x - 700)) < 3, qPrintable(QStringLiteral("%1 %2 on %3 after %4").arg(t.x).arg(t.y).arg(t.on).arg(i)));
        }
        wait(e, 1500);
        QCOMPARE(thingOf(e).on, 1);
        // Gone, and nobody has asked.
        panes(e, {});
        double least = 1e9;
        for (int i = 0; i < 200; ++i) {
            e.advance(16);
            least = qMin(least, thingOf(e).y);
        }
        t = thingOf(e);
        QCOMPARE(t.on, 0);
        QVERIFY(least >= 0);
        if (!t.loose)
            QCOMPARE(t.y, 0.0);
    }
    // At the very end of a window, half in the air: that does not go well. A little further in it does.
    void atTheVeryEnd()
    {
        const QStringList kinds = things();
        for (const QString &kind : kinds) {
            for (const double in : {4.0, 24.0}) {
                Engine e;
                start(e, 0.2);
                const bool left = one(2);
                panes(e, {{1, 700, 620, 600, 280}});
                drops(e, kind, left ? 700 + in : 1300 - in, 292);
                if (QTest::currentTestFailed())
                    return;
                wait(e, 6000);
                const Stand t = thingOf(e);
                QVERIFY2(t.on == (in < 10 ? 0 : 1), qPrintable(QStringLiteral("%1, %2 from the end, is at %3, %4").arg(kind).arg(in).arg(t.x).arg(t.y)));
                QVERIFY(std::abs(t.y - (t.on ? 280 : 0)) < 1 || t.loose || t.held);
            }
        }
    }
    // Pulled away at once, or shaken: it does not take part in that.
    void doesNotHoldOn()
    {
        const QStringList kinds = things();
        for (const QString &kind : kinds) {
            Engine e;
            start(e, 0.2);
            QList<Pane> w{{1, 700, 500, 600, 400}};
            panes(e, w);
            drops(e, kind, 960, 412);
            if (QTest::currentTestFailed())
                return;
            wait(e, 2500);
            QCOMPARE(thingOf(e).on, 1);
            for (int i = 0; i < 9; ++i) {
                w[0].x -= 60;
                panes(e, w);
                e.advance(16);
            }
            wait(e, 4000);
            const Stand t = thingOf(e);
            // Wherever it is now: it lies or stands on something.
            QVERIFY2(t.held || t.loose || std::abs(t.y - (t.on ? w[0].top() : 0)) < 1, qPrintable(QStringLiteral("%1 at %2, %3").arg(kind).arg(t.x).arg(t.y)));
            QVERIFY(!t.on || (t.x > w[0].x - 4 && t.x < w[0].x + w[0].w + 4));
        }
    }
    // Thrown at the side of a window nothing gets through that. Above it there is nothing in the way.
    void bouncesOff_data()
    {
        QTest::addColumn<QString>("kind");
        QTest::addColumn<int>("side");
        const QStringList kinds = things();
        for (const QString &k : kinds) {
            QTest::newRow(qPrintable(k + QStringLiteral(" from the left"))) << k << 1;
            QTest::newRow(qPrintable(k + QStringLiteral(" from the right"))) << k << -1;
        }
    }
    void bouncesOff()
    {
        QFETCH(QString, kind);
        QFETCH(int, side);
        Engine e;
        start(e, side > 0 ? 0.12 : 0.88);
        panes(e, {{1, 600, 300, 400, 600}});
        const double from = side > 0 ? 330 : 1270, edge = side > 0 ? 600 : 1000;
        drops(e, kind, from, 60);
        if (QTest::currentTestFailed())
            return;
        // Taken up again in the air, and thrown.
        Stand t = thingOf(e);
        const double y0 = t.y + (kind == QLatin1String("novel") ? 4 : 12);
        QVERIFY(e.call("thing", {QStringLiteral("down"), t.x, y0}).toBool());
        for (int i = 0; i < 8; ++i) {
            e.call("thing", {QStringLiteral("move"), t.x + side * 12.0 * i, y0 + 4 * i});
            e.advance(16);
        }
        e.call("thing", {QStringLiteral("up"), t.x + side * 96.0, y0 + 32});
        double farthest = -1e9;
        for (int i = 0; i < 260; ++i) {
            e.advance(16);
            t = thingOf(e);
            farthest = qMax(farthest, (t.x - edge) * side);
        }
        // A house of cards does not arrive as one.
        if (t.name != QLatin1String("House"))
            QVERIFY2(farthest < 0, qPrintable(QStringLiteral("%1 has got %2 into the window").arg(kind).arg(farthest)));
        QCOMPARE(t.on, 0);
    }

    // ---- Tab, thrown ----

    void thrownAtIt_data()
    {
        QTest::addColumn<double>("vx");
        QTest::addColumn<double>("vy");
        QTest::addColumn<QString>("then");
        for (const double v : {9.0, 16.0, 28.0, 40.0})
            QTest::newRow(qPrintable(QStringLiteral("at %1").arg(v))) << v << 7.0 << QString();
        QTest::newRow("high") << 26.0 << 22.0 << QString();
        QTest::newRow("closed meanwhile") << 32.0 << 9.0 << QStringLiteral("closed");
        QTest::newRow("moved meanwhile") << 32.0 << 9.0 << QStringLiteral("moved");
        QTest::newRow("covered meanwhile") << 32.0 << 9.0 << QStringLiteral("covered");
    }
    void thrownAtIt()
    {
        QFETCH(double, vx);
        QFETCH(double, vy);
        QFETCH(QString, then);
        for (const int side : {1, -1}) {
            Engine e;
            start(e, side > 0 ? 0.12 : 0.88);
            // It hangs in the air: whoever slides down there comes to its end.
            const bool hangs = one(2);
            QList<Pane> w{{1, 640, 200, 320, hangs ? 420.0 : 700.0}};
            panes(e, w);
            const double x = e.state().x, edge = side > 0 ? 640 : 960;
            for (int k = 0; k < 8; ++k) {
                e.call("hold", {x + side * vx * k, 40 + vy * k});
                e.advance(16);
            }
            e.call("drop");
            bool stuck = false;
            int t = 0;
            for (; t < 24000 && (now(e) != QLatin1String("calm") || t < 900); t += 16) {
                e.advance(16);
                const QString phase = ask(e, "flight").toString();
                const double in = (e.state().x - edge) * side, up = ask(e, "up").toNumber() + ask(e, "fl").toNumber();
                // Nothing of it is inside the window as long as it is beside it. Its middle is what is asked for here.
                if (!phase.isEmpty() && m_panes.size() == 1 && up + 36 < w[0].top() && up + 36 > High - w[0].y - w[0].h && std::abs(w[0].x - 640) < 1)
                    QVERIFY2(in < 0, qPrintable(QStringLiteral("%1 into the window at %2 while it is %3").arg(in).arg(up).arg(phase)));
                if (phase == QLatin1String("splat") && !stuck) {
                    stuck = true;
                    wait(e, 240);
                    if (then == QLatin1String("closed"))
                        panes(e, {});
                    else if (then == QLatin1String("moved")) {
                        w[0].x += 300 * side;
                        panes(e, w);
                    } else if (then == QLatin1String("covered"))
                        panes(e, {w[0], {2, 560, 150, 500, 750}});
                }
            }
            QVERIFY2(t < 24000, qPrintable(now(e)));
            // Below a window that hangs in the air there is enough room.
            if (vx > 20 && vy < 12 && !hangs)
                QVERIFY(stuck);
            // On the floor, or on the window that it has got on.
            QVERIFY(std::abs(ask(e, "up").toNumber()) < 1);
            QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
        }
    }
    // The paper ball bounces off when the user has thrown it. Tab knows how to throw past a window.
    void theBall()
    {
        for (const int side : {1, -1}) {
            Engine e;
            start(e, side > 0 ? 0.9 : 0.1);
            panes(e, {{1, 600, 200, 400, 700}});
            e.call("ball", {true});
            wait(e, 1200);
            const double x0 = side > 0 ? 260 : 1340, edge = side > 0 ? 600 : 1000;
            for (int k = 0; k < 30; ++k) {
                e.call("ballHold", {x0, 160});
                e.advance(16);
            }
            for (int k = 0; k < 8; ++k) {
                e.call("ballHold", {x0 + side * 17.0 * k, 160 + 5 * k});
                e.advance(16);
            }
            e.call("ballDrop");
            double farthest = -1e9;
            // Until somebody has it again: from then on it is thrown by Tab.
            for (int k = 0; k < 150 && ask(e, "carries").toInt() == 0; ++k) {
                e.advance(16);
                const QJSValue b = ask(e, "ball");
                farthest = qMax(farthest, (b.property(0).toNumber() - edge) * side);
            }
            QVERIFY2(farthest < 0 && farthest > -60, qPrintable(QString::number(farthest)));
            e.call("ball", {false});
            wait(e, 6000);
            QCOMPARE(now(e), QStringLiteral("calm"));
        }
    }

    // ---- whoever comes by ----

    static QString cast(const QString &who, const QString &way, const QString &out, const QString &told = QStringLiteral("smells"))
    {
        return QStringLiteral("{\"who\":\"%1\",\"beats\":1,\"told\":[\"%2\"],\"way\":\"%3\",\"wayOut\":\"%4\"}").arg(who, told, way, out);
    }
    // Somewhere on the screen, so that all of its edges can be used.
    static QList<Pane> room()
    {
        const double high = any(130, 330);
        return {{1, any(720, 820), High - high, any(420, 640), high}};
    }
    void comesAndGoes_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("in");
        QTest::addColumn<QString>("out");
        const QStringList folk = names("FOLK"), in = names("WAYSIN") << QStringLiteral("side"), out = names("WAYSOUT") << QStringLiteral("side");
        QVERIFY(folk.size() > 12 && in.size() > 3 && out.size() > 3);
        for (const QString &who : folk) {
            for (const QString &a : in)
                QTest::newRow(qPrintable(who + QStringLiteral(" in by ") + a)) << who << a << out[one(int(out.size()))];
            for (const QString &b : out)
                QTest::newRow(qPrintable(who + QStringLiteral(" out by ") + b)) << who << in[one(int(in.size()))] << b;
        }
    }
    void comesAndGoes()
    {
        QFETCH(QString, who);
        QFETCH(QString, in);
        QFETCH(QString, out);
        Engine e;
        start(e, 0.3);
        panes(e, room());
        wait(e, 300);
        Eyes eyes;
        eyes.strict(true);
        e.call("casts", {cast(who, in, out)});
        e.call("play", {QStringLiteral("meets")});
        bool edge = false, hidden = false, came = false;
        const QString wrong = watch(e, eyes, 90000, [&] {
            const QList<Guest> g = guests(e);
            came = came || !g.isEmpty();
            for (const Guest &q : g) {
                edge = edge || q.edge == 1;
                hidden = hidden || q.hidden == 1;
                // On an edge it is as high as that, unless it is in the middle of a jump.
                if (q.edge && (q.y < m_panes[0].top() - 1 || q.y > m_panes[0].top() + 110))
                    qWarning("the %s is on the edge, at %f", qPrintable(q.name), q.y);
            }
            return came && g.isEmpty();
        });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        if (in == QLatin1String("wall"))
            QVERIFY(hidden || who == QLatin1String("bird") || who == QLatin1String("owl") || who == QLatin1String("goose") || edge || came);
        const QString end = quiet(e, eyes);
        QVERIFY2(end.isEmpty(), qPrintable(end));
        QCOMPARE(e.state().y, 0.0);
    }
    // Two of them, with windows on both sides. Whoever joins in does not have to come from the side of the screen either.
    void theOtherOne()
    {
        const QStringList folk = names("FOLK");
        int hidden = 0;
        for (int i = 0, n = all() ? 160 : 16; i < n; ++i) {
            const QString a = folk[one(int(folk.size()))], b = folk[one(int(folk.size()))];
            if (a == b)
                continue;
            Engine e;
            start(e, 0.5);
            const double l = any(130, 330), r = any(130, 330);
            panes(e, {{1, 60, High - l, any(260, 380), l}, {2, any(1130, 1240), High - r, 300, r}});
            wait(e, 300);
            Eyes eyes;
            eyes.strict(true);
            e.call("casts", {QStringLiteral("{\"who\":\"%1\",\"who2\":\"%2\",\"beats\":3}").arg(a, b)});
            e.call("play", {QStringLiteral("meets")});
            const QString wrong = watch(e, eyes, 200000, [&] {
                const QList<Guest> g = guests(e);
                hidden += g.size() > 1 && (g[1].hidden || g[1].edge);
                return now(e) == QLatin1String("calm") && g.isEmpty();
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(a + u' ' + b + u' ' + wrong));
        }
        QVERIFY2(hidden > 0, "nobody has joined in from behind a window");
    }
    // KWin says where the windows are whenever one of them moves, up to 30 times a second. What stands on the panel does not stir at that, and does not keep
    // Tab from coming to rest.
    void toldAgainAndAgain()
    {
        Engine e;
        start(e);
        const QList<Pane> same{{1, 900, 500, 400, 400}};
        panes(e, same);
        e.call("furnish", {QStringLiteral("flowerpot"), 300.0});
        wait(e, 1500);
        e.call("play", {QStringLiteral("curious")});
        bool rests = false;
        for (int t = 0; t < 30000 && !rests; t += 16) {
            if (t % 128 == 0) {
                e.call("lift", {0.0});
                panes(e, same);
            }
            e.advance(16);
            rests = t > 1000 && !e.state().moving;
        }
        QVERIFY(rests);
    }
    // What one can do with an edge, for all of those who can. The window does not always wait for the end of that.
    void whatItIsGoodFor()
    {
        const QStringList deeds{QStringLiteral("scratches"), QStringLiteral("looksOut"), QStringLiteral("topples")}, folk = names("FOLK");
        QMap<QString, int> done;
        for (int i = 0, n = all() ? 400 : 40; i < n; ++i) {
            const QString what = deeds[i % 3], who = what == QLatin1String("scratches") || i % 4 == 0 ? QStringLiteral("cat") : folk[one(int(folk.size()))];
            Engine e;
            start(e, 0.3);
            const double high = who == QLatin1String("mouse") ? 120 : who == QLatin1String("rabbit") ? 160 : any(120, 320);
            panes(e, {{1, any(700, 860), High - high, any(360, 560), high}});
            if (what == QLatin1String("topples")) {
                drops(e, things()[one(int(things().size()))], any(920, 1000), high + 12);
                if (QTest::currentTestFailed())
                    return;
                wait(e, 9000);
            }
            Eyes eyes;
            eyes.strict(true);
            e.call("casts", {cast(who, QStringLiteral("side"), QStringLiteral("side"), what)});
            e.call("play", {QStringLiteral("meets")});
            const int goes = i % 2 ? int(any(6000, 20000)) / 16 * 16 : 0;
            int t = 0;
            const QString wrong = watch(e, eyes, 160000, [&] {
                if ((t += 16) == goes)
                    panes(e, {});
                if (ask(e, "log").toString().contains(what))
                    done[what] = 1;
                return now(e) == QLatin1String("calm") && guests(e).isEmpty();
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(who + u' ' + what + u' ' + wrong));
            QCOMPARE(e.state().y, 0.0);
        }
        QCOMPARE(done.size(), deeds.size());
    }
    // A chase that ends at a wall. One of them knows that there is a corner, and the other one does not get through that.
    void roundTheCorner()
    {
        const QList<QStringList> pairs{{QStringLiteral("cat"), QStringLiteral("mouse")}, {QStringLiteral("mouse"), QStringLiteral("cat")}, {QStringLiteral("pup"), QStringLiteral("cat")}, {QStringLiteral("duck"), QStringLiteral("pup")}};
        int corners = 0;
        for (int i = 0, n = all() ? 80 : 12; i < n; ++i) {
            const QStringList who = pairs[i % pairs.size()];
            const QString hunter = who.contains(QStringLiteral("pup")) ? QStringLiteral("pup") : QStringLiteral("cat");
            Engine e;
            start(e, any(0.35, 0.65));
            const double l = any(200, 330), r = any(1270, 1400);
            panes(e, {{1, l - 260, 300, 260, 600}, {2, r, 300, 260, 600}});
            wait(e, 300);
            Eyes eyes;
            eyes.strict(true);
            e.call("casts", {QStringLiteral("{\"who\":\"%1\",\"who2\":\"%2\",\"beats\":2,\"how\":\"hunt\",\"how2\":\"corner\",\"way\":\"side\",\"wayOut\":\"side\"}").arg(who[0], who[1])});
            e.call("play", {QStringLiteral("meets")});
            // One of the windows goes in the middle of it, sometimes.
            const int goes = i % 3 == 2 ? int(any(9000, 26000)) : 0;
            int t = 0;
            bool hidden = false;
            const QString wrong = watch(e, eyes, 200000, [&] {
                if ((t += 16) == goes / 16 * 16 && goes)
                    panes(e, {});
                for (const Guest &g : guests(e))
                    hidden = hidden || (g.name != hunter && g.hidden);
                return now(e) == QLatin1String("calm") && guests(e).isEmpty();
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(who.join(u' ') + u' ' + wrong));
            corners += hidden;
        }
        QVERIFY2(corners > 0, "nobody has found a corner");
    }
    // Whatever happens to the window meanwhile: nobody hangs in mid-air, nobody stays behind it for ever, and everybody gets home.
    void theWindowGoes_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("in");
        QTest::addColumn<QString>("out");
        QTest::addColumn<QString>("what");
        QTest::addColumn<int>("when");
        const QStringList folk = names("FOLK"), ways{QStringLiteral("ledge"), QStringLiteral("wall"), QStringLiteral("hole")}, hap{QStringLiteral("closed"), QStringLiteral("moved"), QStringLiteral("jerked"), QStringLiteral("covered"), QStringLiteral("full")};
        for (int i = 0, n = all() ? 900 : 90; i < n; ++i) {
            const QString who = i % 3 == 0 ? QStringLiteral("cat") : i % 7 == 0 ? QStringLiteral("mouse") : folk[one(int(folk.size()))];
            const QString in = ways[one(who == QLatin1String("mouse") ? 3 : 2)], out = ways[one(who == QLatin1String("mouse") ? 3 : 2)], what = hap[i % hap.size()];
            const int when = int(any(200, i % 2 ? 7000 : 24000));
            QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3 %4 %5 %6").arg(i).arg(who, in, out, what).arg(when))) << who << in << out << what << when;
        }
    }
    void theWindowGoes()
    {
        QFETCH(QString, who);
        QFETCH(QString, in);
        QFETCH(QString, out);
        QFETCH(QString, what);
        QFETCH(int, when);
        Engine e;
        start(e, 0.3);
        QList<Pane> w = room();
        panes(e, w);
        wait(e, 300);
        Eyes eyes;
        e.call("casts", {cast(who, in, out)});
        e.call("play", {QStringLiteral("meets")});
        int t = 0;
        QString wrong = watch(e, eyes, when + 100, [&] { return (t += 16) >= when; });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        if (what == QLatin1String("closed"))
            panes(e, {});
        else if (what == QLatin1String("covered"))
            panes(e, {w[0], {2, 500, 100, 1000, 800}});
        else if (what == QLatin1String("full"))
            panes(e, {{1, 0, 0, Wide, High}});
        else {
            for (int i = 0; i < 50; ++i) {
                w[0].x += what == QLatin1String("jerked") ? (i < 8 ? 45 : 0) : 2.5;
                w[0].y += what == QLatin1String("jerked") ? 0 : -1;
                panes(e, w);
                e.advance(16);
                wrong = eyes.look(e, m_desk.windows, High);
                QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            }
        }
        wrong = quiet(e, eyes);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QCOMPARE(e.state().y, 0.0);
    }
    // Put down up there by the hand everybody gets down again, one way or another.
    void leftUpThere_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<int>("goes");
        const QStringList folk = names("FOLK");
        for (const QString &who : folk) {
            QTest::newRow(qPrintable(who)) << who << 0;
            QTest::newRow(qPrintable(who + QStringLiteral(" and the window goes"))) << who << int(any(300, 6000));
        }
    }
    void leftUpThere()
    {
        QFETCH(QString, who);
        QFETCH(int, goes);
        Engine e;
        start(e, 0.3);
        panes(e, {{1, 760, High - 290, 560, 290}});
        Eyes eyes;
        e.call("casts", {cast(who, QStringLiteral("side"), QStringLiteral("side"))});
        e.call("play", {QStringLiteral("meets")});
        int there = 0;
        QString wrong = watch(e, eyes, 40000, [&] {
            const QList<Guest> g = guests(e);
            there = !g.isEmpty() && std::abs(g[0].x - e.state().x) < 330 && g[0].y < 2 ? there + 16 : 0;
            return there > 700;
        });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        const Guest g = guests(e).constFirst();
        QVERIFY(e.call("thing", {QStringLiteral("down"), g.x, g.y + 20}).toBool());
        for (int i = 0; i < 90; ++i) {
            const double p = qMin(1.0, i / 60.0);
            e.call("thing", {QStringLiteral("move"), g.x + (1000 - g.x) * p, g.y + 20 + (330 - g.y) * p});
            e.advance(16);
            wrong = eyes.look(e, m_desk.windows, High);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        }
        e.call("thing", {QStringLiteral("up"), 1000, 350});
        // It stands up there at first.
        wrong = watch(e, eyes, 4000, [&] { return !guests(e).isEmpty() && guests(e)[0].edge == 1; });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QVERIFY(std::abs(guests(e)[0].y - 290) < 2);
        if (goes) {
            int t = 0;
            wrong = watch(e, eyes, goes + 100, [&] { return (t += 16) >= goes; });
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            panes(e, {});
        }
        wrong = quiet(e, eyes);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
    }
    // Tab sits on a window, and somebody comes along the edge. On foot, if need be.
    void upThere_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("told");
        QTest::addColumn<int>("goes");
        const QStringList who{QStringLiteral("cat"), QStringLiteral("mouse"), QStringLiteral("bird"), QStringLiteral("owl")}, told = names("UPTHERE");
        for (const QString &w : who) {
            for (const QString &t : told)
                QTest::newRow(qPrintable(w + u' ' + t)) << w << t << 0;
            QTest::newRow(qPrintable(w + QStringLiteral(" and the window goes"))) << w << told[one(int(told.size()))] << int(any(300, 9000));
        }
    }
    void upThere()
    {
        QFETCH(QString, who);
        QFETCH(QString, told);
        QFETCH(int, goes);
        Engine e;
        start(e, 0.4);
        panes(e, {{1, 400, 600, 800, 300}});
        // Up there by itself, however long that takes.
        for (int i = 0; i < 6 && ask(e, "win").toInt() == 0; ++i) {
            e.call("play", {QStringLiteral("visit")});
            for (int t = 0; t < 60000 && (now(e) != QLatin1String("calm") || t < 900); t += 16)
                e.advance(16);
        }
        QCOMPARE(ask(e, "win").toInt(), 1);
        Eyes eyes;
        e.call("casts", {cast(who, {}, {}, told)});
        e.call("play", {QStringLiteral("meets")});
        bool stood = false;
        int t = 0;
        QString wrong = watch(e, eyes, 90000, [&] {
            for (const Guest &g : guests(e))
                stood = stood || std::abs(g.y - 300) < 2;
            return (t += 16) > 1200 && (goes ? t >= goes : guests(e).isEmpty());
        });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        if (goes)
            panes(e, {});
        else
            QVERIFY2(stood, "nobody has been up there");
        wrong = quiet(e, eyes);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QCOMPARE(ask(e, "win").toInt(), goes ? 0 : 1);
    }

    // ---- Tab and its things ----

    // Its thing stands on a window, and it needs it: it goes up there and brings it down.
    void bringsItDown_data()
    {
        QTest::addColumn<QString>("kind");
        QTest::addColumn<double>("high");
        QTest::addColumn<QString>("then");
        const QStringList kinds = things();
        for (const QString &k : kinds) {
            QTest::newRow(qPrintable(k)) << k << any(120, 400) << QString();
            QTest::newRow(qPrintable(k + QStringLiteral(" from a low one"))) << k << 52.0 << QString();
            QTest::newRow(qPrintable(k + QStringLiteral(", called away"))) << k << any(120, 400) << QStringLiteral("called");
            QTest::newRow(qPrintable(k + QStringLiteral(", and the window goes"))) << k << any(120, 400) << QStringLiteral("closed");
        }
    }
    void bringsItDown()
    {
        QFETCH(QString, kind);
        QFETCH(double, high);
        QFETCH(QString, then);
        for (int round = 0; round < (all() ? 8 : 2); ++round) {
            Engine e;
            start(e, 0.3);
            panes(e, {{1, 720, High - high, 560, high}});
            drops(e, kind, any(800, 1200), high + 12);
            if (QTest::currentTestFailed())
                return;
            wait(e, 9000);
            QCOMPARE(now(e), QStringLiteral("calm"));
            QCOMPARE(thingOf(e).on, 1);
            Eyes eyes;

            e.call("play", {kind == QLatin1String("mirror") ? QStringLiteral("vanity") : kind == QLatin1String("vase") ? QStringLiteral("farewell") : kind});
            const int when = then.isEmpty() ? 0 : int(any(300, 14000));
            bool down = false, held = false;
            int t = 0, late = 0;
            const QString wrong = watch(e, eyes, 160000, [&] {
                t += 16;
                const Stand s = thingOf(e);
                held = held || s.held;
                down = down || (!s.name.isEmpty() && !s.on && !s.held && !s.loose && s.y < 1);
                if (when && t >= when) {
                    if (then == QLatin1String("called") && late == 0) {
                        e.call("pat");
                        late = 1;
                    } else if (then == QLatin1String("closed") && late == 0) {
                        panes(e, {});
                        late = 1;
                    }
                }
                return t > when && t > 1500 && now(e) == QLatin1String("calm");
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            wait(e, 3000);
            const Stand s = thingOf(e);
            // Nobody has it any more, and it does not hang anywhere.
            QVERIFY2(!s.held && !s.loose && (s.on ? std::abs(s.y - high) < 1 : s.y < 1), qPrintable(QStringLiteral("%1 %2 %3").arg(s.x).arg(s.y).arg(s.on)));
            if (then.isEmpty())
                QVERIFY2(down || s.name.isEmpty(), "it is still up there");
            QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
            QVERIFY(std::abs(ask(e, "up").toNumber()) < 1);
        }
    }
    // Where somebody works it does not climb about, and what one has put up there twice is to stay there.
    void leavesItThere()
    {
        for (const bool active : {true, false}) {
            Engine e;
            start(e, 0.3);
            panes(e, {{1, 720, 600, 560, 300, active}});
            drops(e, QStringLiteral("flowerpot"), 960, 312);
            if (QTest::currentTestFailed())
                return;
            wait(e, 6000);
            if (!active) {
                // Once more, just a little further.
                const Stand t = thingOf(e);
                QVERIFY(e.call("thing", {QStringLiteral("down"), t.x, t.y + 12}).toBool());
                for (int i = 0; i < 40; ++i) {
                    e.call("thing", {QStringLiteral("move"), t.x + qMin(60, i * 3), t.y + 24});
                    e.advance(16);
                }
                e.call("thing", {QStringLiteral("up"), t.x + 60, t.y + 24});
                wait(e, 9000);
                QVERIFY(thingOf(e).kept);
            }
            QCOMPARE(now(e), QStringLiteral("calm"));
            for (int i = 0; i < 3; ++i) {
                e.call("play", {QStringLiteral("flowerpot")});
                for (int t = 0; t < 40000 && (now(e) != QLatin1String("calm") || t < 700); t += 16)
                    e.advance(16);
                QCOMPARE(thingOf(e).on, 1);
                QCOMPARE(ask(e, "win").toInt(), 0);
            }
            // But it goes and looks after it, if it may go there.
            e.call("play", {QStringLiteral("caretakes")});
            for (int t = 0; t < 60000 && (now(e) != QLatin1String("calm") || t < 700); t += 16)
                e.advance(16);
            QCOMPARE(now(e), QStringLiteral("calm"));
            QCOMPARE(thingOf(e).on, 1);
            QCOMPARE(ask(e, "win").toInt(), active ? 0 : 1);
        }
    }
    // The cat pushes it. A little. And a little more.
    void overTheEdge()
    {
        const QStringList kinds = things();
        for (const QString &kind : kinds) {
            Engine e;
            start(e, 0.3);
            panes(e, {{1, 760, 640, 560, 260}});
            drops(e, kind, any(850, 1000), 272);
            if (QTest::currentTestFailed())
                return;
            wait(e, 9000);
            QCOMPARE(thingOf(e).on, 1);
            Eyes eyes;
            eyes.strict(true);
            e.call("casts", {cast(QStringLiteral("cat"), QStringLiteral("side"), QStringLiteral("side"), QStringLiteral("topples"))});
            e.call("play", {QStringLiteral("meets")});
            bool fell = false;
            const QString wrong = watch(e, eyes, 90000, [&] {
                const Stand s = thingOf(e);
                fell = fell || (!s.on && s.y < 200);
                return fell || (guests(e).isEmpty() && now(e) == QLatin1String("calm"));
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            QVERIFY2(fell, qPrintable(kind + QStringLiteral(" is still up there")));
            wait(e, 1500);
            QCOMPARE(thingOf(e).on, 0);
        }
    }

    // ---- at the side of a window ----

    void besideIt_data()
    {
        QTest::addColumn<QString>("what");
        QTest::addColumn<int>("side");
        QTest::addColumn<QString>("then");
        const QStringList what = names("BESIDE"), hap{QString(), QStringLiteral("closed"), QStringLiteral("away"), QStringLiteral("closer"), QStringLiteral("fast")};
        QVERIFY(what.size() > 4);
        for (const QString &w : what)
            for (const int s : {1, -1})
                for (const QString &h : hap)
                    if (picks(int(what.size()) * 10, 40) || h.isEmpty())
                        QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3").arg(w, s > 0 ? QStringLiteral("on its left") : QStringLiteral("on its right"), h))) << w << s << h;
    }
    void besideIt()
    {
        QFETCH(QString, what);
        QFETCH(int, side);
        QFETCH(QString, then);
        Engine e;
        start(e, side > 0 ? 0.3 : 0.7);
        QList<Pane> w{{1, 700, 300, 200, 600}};
        panes(e, w);
        wait(e, 300);
        e.call("ending", {what});
        e.call("play", {QStringLiteral("beside")});
        Eyes eyes;
        const int when = then.isEmpty() ? 0 : int(any(1500, 9000));
        const auto face = [&] { return side > 0 ? w[0].x : w[0].x + w[0].w; };
        bool leant = false;
        int t = 0;
        QString wrong = watch(e, eyes, 60000, [&] {
            t += 16;
            leant = leant || !ask(e, "leans").toString().isEmpty();
            // It does not walk into the wall. A corner may.
            if ((!when || t < when) && now(e) == QLatin1String("beside") && (e.state().x - face()) * side > -26)
                qWarning("Tab stands in the wall, %f", (e.state().x - face()) * side);
            return when ? t >= when : now(e) == QLatin1String("calm") && t > 1200;
        });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        if (what == QLatin1String("leans") && !when)
            QVERIFY(leant);
        if (then == QLatin1String("closed"))
            panes(e, {});
        for (int i = 0; when && then != QLatin1String("closed") && i < 60; ++i) {
            w[0].x += side * (then == QLatin1String("away") ? 3 : then == QLatin1String("closer") ? -2 : i < 12 ? -40 : 0);
            panes(e, w);
            e.advance(16);
            // A wall that comes slowly takes it along, and does not go through it.
            if (then == QLatin1String("closer") && now(e) == QLatin1String("shoved") && i > 3)
                QVERIFY2((e.state().x - face()) * side < -26, qPrintable(QString::number((e.state().x - face()) * side)));
            wrong = eyes.look(e, m_desk.windows, High);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        }
        wrong = quiet(e, eyes, 60000);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QCOMPARE(e.state().y, 0.0);
        QVERIFY(e.state().x > 40 && e.state().x < Wide - 40);
        QVERIFY(ask(e, "leans").toString().isEmpty());
        // Nothing is left of what it has played with.
        wait(e, 4000);
        QCOMPARE(ask(e, "actors").toInt(), 0);
    }
};

QTEST_MAIN(TestLedges)
#include "test_ledges.moc"
