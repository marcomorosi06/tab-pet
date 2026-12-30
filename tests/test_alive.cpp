// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What nobody has written down as a scene: what Tab feels and how one sees that, who meets whom and what and how that goes on, and what the hand does with
// all of them. There are far more combinations than anybody could look at, so somebody looks at every frame of another sample every time.
#include "engine.h"
#include "eyes.h"

#include <QImage>
#include <QPainter>
#include <QRandomGenerator>
#include <QRegularExpression>
#include <QSignalSpy>
#include <QTest>
#include <algorithm>
#include <cmath>

class TestAlive : public QObject
{
    Q_OBJECT
    static constexpr double Wide = 1600, High = 900;
    static bool all() { return qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    // Out of so many it takes about that many, others every time.
    static bool picks(int many, int about) { return all() || int(QRandomGenerator::global()->bounded(many)) < about; }
    static QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    static double feels(Engine &e, const char *what) { return ask(e, "moods").property(QLatin1String(what)).toNumber(); }
    static double knows(Engine &e, const QString &who)
    {
        const QJSValue n = ask(e, "known").property(who);
        return n.isNumber() ? n.toNumber() : 0;
    }
    static QString now(Engine &e) { return e.call("doing").toString(); }
    static QStringList names(const char *list)
    {
        Engine e;
        QStringList all;
        const QJSValue v = e.call("names", {QString::fromLatin1(list)});
        for (int i = 0, n = v.property(QStringLiteral("length")).toInt(); i < n; ++i)
            all << v.property(quint32(i)).toString();
        return all;
    }
    static QStringList things() { return {QStringLiteral("flowerpot"), QStringLiteral("tower"), QStringLiteral("novel"), QStringLiteral("letter"), QStringLiteral("kite"), QStringLiteral("puzzle"), QStringLiteral("vase"), QStringLiteral("mirror")}; }
    static QStringList outfits()
    {
        Engine e;
        QStringList all;
        const QJSValue v = e.call("outfits");
        for (int i = 0, n = v.property(QStringLiteral("length")).toInt(); i < n; ++i)
            all << v.property(quint32(i)).toString();
        return all;
    }
    struct Guest {
        QString name;
        double x = 0, y = 0, k = 1;
        bool front = true, leaves = false, sleeps = false, carried = false;
        double rot = 0;
    };
    static QList<Guest> guests(Engine &e)
    {
        QList<Guest> all;
        const QJSValue v = ask(e, "guests");
        for (int i = 0, n = v.property(QStringLiteral("length")).toInt(); i < n; ++i) {
            const QJSValue q = v.property(quint32(i));
            const auto at = [&](int k) { return q.property(quint32(k)).toNumber(); };
            all << Guest{q.property(0).toString(), at(1), at(2), at(3), at(4) != 0, at(5) != 0, at(6) != 0, at(7) != 0, at(8)};
        }
        return all;
    }

    void start(Engine &e, double at = 0.5, const QString &outfit = QStringLiteral("none"), double wide = Wide, double high = High)
    {
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {60});
        if (outfit != QLatin1String("none"))
            e.call("outfit", {outfit});
        e.call("start", {wide, high, at, QStringLiteral("still")});
        wait(e, 700);
    }
    void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    // Looks at it until that is so. What is wrong, or nothing.
    template<typename F> QString watch(Engine &e, Eyes &eyes, double ms, F so)
    {
        for (double t = 0; t < ms; t += 16) {
            e.advance(16);
            const QString wrong = eyes.look(e);
            if (!wrong.isEmpty())
                return wrong;
            if (so())
                return {};
        }
        return QStringLiteral("after %1 s it is still not over, Tab is busy with %2").arg(ms / 1000).arg(now(e));
    }
    // Plays that to its end, and then a little longer. Whoever has come is gone again, and Tab is as it was.
    QString plays(Engine &e, const char *clip, const QString &cast, double ms = 120000)
    {
        Eyes eyes;
        eyes.strict(true);
        e.call("casts", {cast});
        e.call("play", {QString::fromLatin1(clip)});
        QString wrong = watch(e, eyes, ms, [&] { return now(e) == QLatin1String("calm"); });
        if (!wrong.isEmpty())
            return wrong + QStringLiteral(" [%1]").arg(ask(e, "log").toString());
        int quiet = 0;
        wrong = watch(e, eyes, 60000, [&] {
            quiet = now(e) == QLatin1String("calm") ? quiet + 16 : 0;
            return quiet > 1500 && guests(e).isEmpty();
        });
        if (!wrong.isEmpty())
            return wrong + QStringLiteral(" [%1]").arg(ask(e, "log").toString());
        const QString left = ask(e, "wrong").toString();
        const double x = e.state().x;
        if (!left.isEmpty())
            return QStringLiteral("Tab is still %1 [%2]").arg(left, ask(e, "log").toString());
        if (x < 30 || x > e.inspect().property(QStringLiteral("U")).toNumber() - 30)
            return QStringLiteral("Tab stands at %1").arg(x);
        return {};
    }
    static QString cast(const QString &who, const QString &told, const QString &out = {}, int beats = 1, const QString &to = {})
    {
        QStringList q;
        if (!who.isEmpty())
            q << QStringLiteral("\"who\":\"%1\"").arg(who);
        if (!told.isEmpty())
            q << QStringLiteral("\"told\":[\"%1\"]").arg(QString(told).replace(QLatin1Char(','), QLatin1String("\",\"")));
        if (!out.isEmpty())
            q << QStringLiteral("\"out\":\"%1\"").arg(out);
        if (!to.isEmpty())
            q << QStringLiteral("\"to\":\"%1\"").arg(to);
        q << QStringLiteral("\"beats\":%1").arg(beats);
        return QLatin1Char('{') + q.join(QLatin1Char(',')) + QLatin1Char('}');
    }
    void friends(Engine &e, double n)
    {
        const QStringList who = names("FOLK");
        for (const QString &w : who)
            e.call("knows", {w, n});
    }

    // Whether what one does with the mouse there, y above the floor, goes to Tab and not to what is below.
    static bool covered(Engine &e, double x, double y)
    {
        return std::any_of(e.handles().begin(), e.handles().end(), [&](const QRectF &h) { return h.width() > 0 && h.contains(x, y); });
    }
    // The hand, as the host reports it: only where there is something to report. True if that was over somebody.
    bool points(Engine &e, double x, double y) { return covered(e, x, y) && thing(e, "over", x, y); }
    bool thing(Engine &e, const char *what, double x, double y) { return e.call("thing", {QString::fromLatin1(what), x, y}).toBool(); }
    // Somebody is here, and has been for a moment.
    QString comes(Engine &e, Eyes &eyes, const QString &who, int beats = 6)
    {
        e.call("casts", {cast(who, {}, {}, beats)});
        e.call("play", {QStringLiteral("meets")});
        int there = 0;
        return watch(e, eyes, 40000, [&] {
            const QList<Guest> g = guests(e);
            there = !g.isEmpty() && std::abs(g[0].x - e.state().x) < 330 && !g[0].carried && g[0].y < 2 && g[0].k > 0.5 ? there + 16 : 0;
            return there > 900;
        });
    }
    // Strokes it to and fro, so many times.
    QString strokes(Engine &e, Eyes &eyes, int times)
    {
        for (int i = 0; i < times * 26; ++i) {
            const QList<Guest> g = guests(e);
            if (g.isEmpty() || g[0].leaves)
                return QStringLiteral("nobody is there any more after %1 frames").arg(i);
            points(e, g[0].x + 13 * std::sin(i * 0.24), g[0].y + 14);
            e.advance(16);
            const QString wrong = eyes.look(e);
            if (!wrong.isEmpty())
                return wrong;
        }
        return {};
    }
    // Takes hold of somebody, carries it there and waits with it.
    QString lifts(Engine &e, Eyes &eyes, double x, double y, int ms)
    {
        const QList<Guest> g = guests(e);
        if (g.isEmpty())
            return QStringLiteral("nobody is there");
        const double x0 = g[0].x, y0 = g[0].y + 20;
        if (!thing(e, "down", x0, y0))
            return QStringLiteral("the hand can not take hold of the %1").arg(g[0].name);
        for (int t = 0; t < ms; t += 16) {
            const double p = qMin(1.0, t / 700.0), q = p * p * (3 - 2 * p);
            thing(e, "move", x0 + (x - x0) * q, y0 + (y - y0) * q);
            e.advance(16);
            const QString wrong = eyes.look(e);
            if (!wrong.isEmpty())
                return wrong;
        }
        return {};
    }
    QImage picture(Engine &e)
    {
        QImage img(300, 260, QImage::Format_ARGB32_Premultiplied);
        img.fill(Qt::white);
        QPainter p(&img);
        p.translate(90, 110);
        e.paint(&p);
        return img;
    }
    static int differs(const QImage &a, const QImage &b)
    {
        int n = 0;
        for (int y = 0; y < a.height(); ++y) {
            const QRgb *p = reinterpret_cast<const QRgb *>(a.constScanLine(y)), *q = reinterpret_cast<const QRgb *>(b.constScanLine(y));
            for (int x = 0; x < a.width(); ++x)
                n += std::abs(qGray(p[x]) - qGray(q[x])) > 40;
        }
        return n;
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // ---- what it feels ----

    // A feeling comes, drives others out, and passes. None of it is ever more than all of it.
    void feelingsPass()
    {
        const QStringList all = names("FEELINGS");
        QVERIFY(all.size() > 6);
        for (const QString &what : all) {
            Engine e;
            start(e);
            e.call("moves", {what, 1});
            const double much = ask(e, "moods").property(what).toNumber();
            QVERIFY2(much > 0.75 && much <= 1, qPrintable(what));
            for (int t = 0; t < 30 * 60; ++t)
                e.advance(1000);
            const double left = ask(e, "moods").property(what).toNumber();
            // Bored is what it may well be after half an hour in which nothing has happened.
            if (what != QLatin1String("bored"))
                QVERIFY2(left < 0.12, qPrintable(QStringLiteral("%1 %2").arg(what).arg(left)));
        }
        Engine e;
        start(e);
        e.call("moves", {QStringLiteral("joy"), 1});
        const double glad = feels(e, "joy");
        e.call("moves", {QStringLiteral("sad"), 1});
        QVERIFY(feels(e, "joy") < glad * 0.7);
        for (int i = 0; i < 400; ++i) {
            e.call("moves", {all[QRandomGenerator::global()->bounded(all.size())], QRandomGenerator::global()->generateDouble() * 3});
            for (const QString &what : all) {
                const double v = ask(e, "moods").property(what).toNumber();
                QVERIFY2(v >= 0 && v <= 1, qPrintable(QStringLiteral("%1 %2").arg(what).arg(v)));
            }
        }
    }
    // One can see every one of them, and no two of them look the same. When nothing is the matter nothing of it is left in its face.
    void feelingsShow()
    {
        const QStringList all = names("FEELINGS");
        QMap<QString, QImage> faces;
        const auto face = [&](const QString &what) {
            Engine e;
            start(e);
            if (!what.isEmpty())
                e.call("moves", {what, 1});
            // It blinks, and it breathes: the frame that is most like the others is taken.
            QImage best;
            int least = 1 << 30;
            QList<QImage> some;
            for (int i = 0; i < 9; ++i) {
                wait(e, 700);
                some << picture(e);
            }
            for (const QImage &a : some) {
                int n = 0;
                for (const QImage &b : some)
                    n += differs(a, b);
                if (n < least) {
                    least = n;
                    best = a;
                }
            }
            return best;
        };
        faces[QString()] = face({});
        for (const QString &what : all)
            faces[what] = face(what);
        for (auto a = faces.cbegin(); a != faces.cend(); ++a) {
            for (auto b = std::next(a); b != faces.cend(); ++b)
                QVERIFY2(differs(a.value(), b.value()) > 20, qPrintable(QStringLiteral("\"%1\" and \"%2\" look the same: %3").arg(a.key(), b.key()).arg(differs(a.value(), b.value()))));
        }
    }
    // Whatever it feels, its corners stay near it, and it stands straight again afterwards.
    void gesturesStayInTheFrame()
    {
        const QStringList all = names("FEELINGS");
        for (int i = 0, n = this->all() ? 300 : 60; i < n; ++i) {
            Engine e;
            start(e, i % 3 ? 0.5 : i % 2 ? 0.02 : 0.98, i % 4 ? QStringLiteral("none") : outfits().at(i % outfits().size()));
            for (int k = 0; k < 2; ++k)
                e.call("moves", {all[(i + k * 5) % all.size()], 0.9});
            Eyes eyes;
            eyes.strict(true);
            e.call("play", {QStringLiteral("whatever")});
            const QString wrong = watch(e, eyes, 60000, [&] {
                const QJSValue r = ask(e, "reach");
                for (int k = 0; k < 4; ++k) {
                    if (!(std::abs(r.property(quint32(k)).toNumber()) < 90))
                        qWarning("a corner is %f away", r.property(quint32(k)).toNumber());
                }
                return now(e) == QLatin1String("calm");
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            wait(e, 900);
            QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
        }
    }
    // Nothing of all this is kept. When it is to forget everything, it does that at once.
    void nothingIsKept()
    {
        Engine e;
        QSignalSpy drawn(&e, &Engine::drawingChanged), left(&e, &Engine::left);
        start(e);
        friends(e, 0.7);
        e.call("moves", {QStringLiteral("joy"), 1});
        const QString wrong = plays(e, "meets", cast(QStringLiteral("cat"), {}, {}, 3));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QVERIFY(knows(e, QStringLiteral("cat")) > 0.3);
        QVERIFY(ask(e, "lately").toInt() > 2);
        e.call("forget");
        QCOMPARE(knows(e, QStringLiteral("cat")), 0.0);
        QVERIFY(!ask(e, "known").hasProperty(QStringLiteral("cat")));
        QCOMPARE(ask(e, "lately").toInt(), 0);
        const QStringList all = names("FEELINGS");
        for (const QString &what : all)
            QCOMPARE(ask(e, "moods").property(what).toNumber(), 0.0);
        QCOMPARE(drawn.count(), 0);
        QCOMPARE(left.count(), 0);
        // And whoever starts it anew finds somebody who has never met anybody.
        Engine other;
        start(other);
        QVERIFY(!ask(other, "known").hasProperty(QStringLiteral("cat")));
    }

    // ---- who meets whom, and what ----

    void everybodyWithEverything_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("kind");
        QTest::addColumn<QString>("list");
        QTest::addColumn<QString>("what");
        QTest::addColumn<QString>("outfit");
        const QStringList folk = names("FOLK"), deeds = names("DEEDS"), answers = names("ANSWERS"), wear = outfits();
        QStringList kinds = things();
        kinds << QString();
        const int many = int(folk.size() * kinds.size() * (deeds.size() + answers.size()));
        for (const QString &who : folk) {
            for (const QString &kind : std::as_const(kinds)) {
                const auto row = [&](const char *list, const QString &what) {
                    if (!picks(many, 70))
                        return;
                    const QString outfit = QRandomGenerator::global()->bounded(3) ? QStringLiteral("none") : wear[QRandomGenerator::global()->bounded(wear.size())];
                    QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3 %4").arg(who, kind.isEmpty() ? QStringLiteral("-") : kind, what, outfit))) << who << kind << QString::fromLatin1(list) << what << outfit;
                };
                for (const QString &what : deeds)
                    row("DEEDS", what);
                for (const QString &what : answers)
                    row("ANSWERS", what);
            }
        }
    }
    void everybodyWithEverything()
    {
        QFETCH(QString, who);
        QFETCH(QString, kind);
        QFETCH(QString, list);
        QFETCH(QString, what);
        QFETCH(QString, outfit);
        // What has to have happened before, so that Tab can answer to it.
        static const QHash<QString, QString> before{{QStringLiteral("feeds"), QStringLiteral("asks")}, {QStringLiteral("shoos"), QStringLiteral("naughty")}, {QStringLiteral("putsBack"), QStringLiteral("moved")}};
        static const QHash<QString, QString> first{{QStringLiteral("thanks2"), QStringLiteral("gives,thanks2")}, {QStringLiteral("hushes"), QStringLiteral("naps,hushes")}, {QStringLiteral("tidies2"), QStringLiteral("rubs,perches,paws,shoves,tidies2")}};
        Engine e;
        const bool right = QRandomGenerator::global()->bounded(2);
        start(e, 0.5, outfit);
        friends(e, QRandomGenerator::global()->bounded(3) ? 0.8 : 0);
        if (!kind.isEmpty())
            e.call("furnish", {kind, e.state().x + (right ? 190 : -210)});
        wait(e, 700);
        if (what == QLatin1String("shoos"))
            e.call("moves", {QStringLiteral("cross"), 0.8});
        if (what == QLatin1String("retreats"))
            e.call("moves", {QStringLiteral("fear"), 0.8});
        if (!first.contains(what) && !(e.call("fits", {list, what, who}).toNumber() > 0))
            QSKIP("not with each other");
        const QString told = first.value(what, what), out = list == QLatin1String("ANSWERS") && !first.contains(what) ? before.value(what, QStringLiteral("nice")) : QString();
        const QString wrong = plays(e, "meets", cast(who, told, out, int(told.count(QLatin1Char(','))) + 1));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
    }

    // Whoever has wings flies over what stands in between, and then sits on the ground and not in it.
    void landing_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("kind");
        const QStringList kinds = things();
        for (const char *who : {"bird", "owl"}) {
            for (const QString &kind : kinds)
                QTest::newRow(qPrintable(QStringLiteral("%1 %2").arg(QString::fromLatin1(who), kind))) << QString::fromLatin1(who) << kind;
        }
    }
    void landing()
    {
        QFETCH(QString, who);
        QFETCH(QString, kind);
        static const QHash<QString, QString> called{{QStringLiteral("flowerpot"), QStringLiteral("Pot")}, {QStringLiteral("tower"), QStringLiteral("House")}, {QStringLiteral("novel"), QStringLiteral("NovelBook")}, {QStringLiteral("puzzle"), QStringLiteral("Jigsaw")}};
        Engine e;
        start(e);
        friends(e, 0.8);
        // Two of them, one behind the other: the way to the second one leads over the first one.
        const double x = e.state().x;
        e.call("furnish", {QStringLiteral("letter"), x - 150});
        if (kind != QLatin1String("letter"))
            e.call("furnish", {kind, x - 290});
        wait(e, 700);
        QString to = called.value(kind, kind);
        to[0] = to[0].toUpper();
        const QString wrong = plays(e, "meets", cast(who, QStringLiteral("smells,naps"), {}, 2, to));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
    }

    // What Tab does with what stands there, all by itself.
    void tinkersWithEverything_data()
    {
        QTest::addColumn<QString>("kind");
        QTest::addColumn<QString>("what");
        QTest::addColumn<double>("aside");
        QTest::addColumn<QString>("outfit");
        const QStringList kinds = things(), all = names("TINKERS"), wear = outfits();
        for (const QString &kind : kinds) {
            for (const QString &what : all) {
                for (const double aside : {170.0, -190.0, 330.0}) {
                    if (!picks(int(kinds.size() * all.size() * 3), 45))
                        continue;
                    const QString outfit = QRandomGenerator::global()->bounded(3) ? QStringLiteral("none") : wear[QRandomGenerator::global()->bounded(wear.size())];
                    QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3 %4").arg(kind, what).arg(aside).arg(outfit))) << kind << what << aside << outfit;
                }
            }
        }
    }
    void tinkersWithEverything()
    {
        QFETCH(QString, kind);
        QFETCH(QString, what);
        QFETCH(double, aside);
        QFETCH(QString, outfit);
        Engine e;
        start(e, 0.5, outfit);
        e.call("furnish", {kind, e.state().x + aside});
        wait(e, 700);
        if (!(e.call("fits", {QStringLiteral("TINKERS"), what, QString()}).toNumber() > 0))
            QSKIP("not with that");
        const QString wrong = plays(e, "tinkers", cast({}, what));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
    }

    // Everybody who has an outfit has something of their own for that, for whoever comes and for what stands there.
    void inTheirOwnWay_data()
    {
        QTest::addColumn<QString>("outfit");
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("kind");
        const QStringList wear = names("KNACKS"), folk = names("FOLK"), kinds = things();
        QRandomGenerator *g = QRandomGenerator::global();
        for (const QString &outfit : wear) {
            for (int i = 0, n = all() ? 7 : 1; i < n; ++i) {
                const QString who = folk[(i + g->bounded(folk.size())) % folk.size()], kind = kinds[(i + g->bounded(kinds.size())) % kinds.size()];
                QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3").arg(outfit, who).arg(i))) << outfit << who << QString();
                QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3").arg(outfit, kind).arg(i))) << outfit << QString() << kind;
            }
        }
    }
    void inTheirOwnWay()
    {
        QFETCH(QString, outfit);
        QFETCH(QString, who);
        QFETCH(QString, kind);
        Engine e;
        start(e, 0.5, outfit);
        friends(e, 0.6);
        if (!kind.isEmpty())
            e.call("furnish", {kind, e.state().x + (QRandomGenerator::global()->bounded(2) ? 180 : -200)});
        wait(e, 700);
        const QString hat = ask(e, "hat").toString();
        const QString wrong = who.isEmpty() ? plays(e, "tinkers", cast({}, QStringLiteral("ownWay"))) : plays(e, "meets", cast(who, QStringLiteral("ownWay"), QStringLiteral("nice")));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QCOMPARE(ask(e, "outfit").toString(), outfit);
        QCOMPARE(ask(e, "hat").toString(), hat);
    }

    // Two of them at once: one after the other, side by side, or nose to nose.
    void twoAtOnce_data()
    {
        QTest::addColumn<QString>("a");
        QTest::addColumn<QString>("b");
        const QStringList folk = names("FOLK");
        for (const QString &a : folk) {
            for (const QString &b : folk) {
                if (picks(int(folk.size() * folk.size()), 12))
                    QTest::newRow(qPrintable(a + QStringLiteral(" and ") + b)) << a << b;
            }
        }
    }
    void twoAtOnce()
    {
        QFETCH(QString, a);
        QFETCH(QString, b);
        for (int i = 0, n = all() ? 4 : 1; i < n; ++i) {
            Engine e;
            start(e, 0.5);
            friends(e, 0.5);
            const QString wrong = plays(e, "meets", QStringLiteral("{\"who\":\"%1\",\"who2\":\"%2\",\"beats\":1}").arg(a, b));
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            QVERIFY(!ask(e, "log").toString().isEmpty());
        }
    }

    // A long visit, as it comes, in any place and on any screen.
    void asItComes_data()
    {
        QTest::addColumn<double>("at");
        QTest::addColumn<double>("wide");
        QTest::addColumn<double>("high");
        const double places[] = {0.03, 0.2, 0.5, 0.8, 0.97};
        const double sizes[][2] = {{1600, 900}, {720, 480}, {600, 380}, {3000, 1500}, {480, 700}};
        for (const auto &s : sizes) {
            for (const double at : places) {
                if (picks(25, 9))
                    QTest::newRow(qPrintable(QStringLiteral("%1 x %2 at %3").arg(s[0]).arg(s[1]).arg(at))) << at << s[0] << s[1];
            }
        }
    }
    void asItComes()
    {
        QFETCH(double, at);
        QFETCH(double, wide);
        QFETCH(double, high);
        const QStringList kinds = things(), all = names("FEELINGS");
        QRandomGenerator *g = QRandomGenerator::global();
        for (int i = 0, n = this->all() ? 8 : 2; i < n; ++i) {
            Engine e;
            start(e, at, QStringLiteral("none"), wide, high);
            friends(e, g->generateDouble() * 1.4 - 0.5);
            e.call("moves", {all[g->bounded(all.size())], 0.8});
            if (g->bounded(4))
                e.call("furnish", {kinds[g->bounded(kinds.size())], wide * (0.15 + 0.7 * g->generateDouble())});
            wait(e, 700);
            const QString wrong = plays(e, g->bounded(3) ? "meets" : "whatever", QStringLiteral("{}"), 240000);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        }
    }

    // On a window it is somebody with wings who comes by, or somebody who can walk along an edge, and nobody walks through the air there. The window may go
    // away under them at any time.
    void upThere_data()
    {
        QTest::addColumn<int>("closes");
        for (int i = 0; i < (all() ? 20 : 5); ++i)
            QTest::newRow(qPrintable(QStringLiteral("visit %1").arg(i))) << (i % 2 ? QRandomGenerator::global()->bounded(1500, 12000) : 0);
    }
    void upThere()
    {
        QFETCH(int, closes);
        Engine e;
        start(e);
        const QList<WindowInfo> windows = opens(e, true);
        e.call("time", {QRandomGenerator::global()->bounded(2) ? 23 : 12, 5, 12});
        for (int i = 0; i < 6 && e.inspect().property(QStringLiteral("win")).toInt() == 0; ++i) {
            e.call("play", {QStringLiteral("visit")});
            for (int t = 0; t < 40000 && (t < 1000 || now(e) != QLatin1String("calm")); t += 16)
                e.advance(16);
        }
        QVERIFY(e.inspect().property(QStringLiteral("win")).toInt() > 0);
        friends(e, 0.6);
        Eyes eyes;
        e.call("casts", {QStringLiteral("{}")});
        e.call("play", {QStringLiteral("meets")});
        bool gone = false, came = false;
        int quiet = 0;
        for (int t = 0; t < 120000 && quiet < 2000; t += 16) {
            e.advance(16);
            came = came || !guests(e).isEmpty();
            for (const Guest &g : guests(e))
                QVERIFY2(QStringList({QStringLiteral("bird"), QStringLiteral("owl"), QStringLiteral("cat"), QStringLiteral("mouse")}).contains(g.name), qPrintable(g.name));
            if (closes && t > closes && !gone) {
                gone = true;
                opens(e, false);
            }
            const QString wrong = eyes.look(e, gone ? QList<WindowInfo>() : windows, High);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            quiet = now(e) == QLatin1String("calm") && guests(e).isEmpty() ? quiet + 16 : 0;
        }
        QVERIFY(came);
        QVERIFY2(quiet >= 2000, qPrintable(now(e)));
    }

    // Somebody who sits on top of Tab sits on what that wears, and neither in the air above it nor in the middle of it.
    void onTopOfIt_data()
    {
        QTest::addColumn<QString>("outfit");
        QTest::addColumn<int>("month");
        QTest::addColumn<int>("date");
        for (const QString &fit : outfits())
            QTest::newRow(qPrintable(fit)) << fit << 5 << 12;
        QTest::newRow("santa") << QStringLiteral("season") << 12 << 20;
        QTest::newRow("party") << QStringLiteral("season") << 12 << 31;
        QTest::newRow("witch") << QStringLiteral("season") << 10 << 31;
        QTest::newRow("flower") << QStringLiteral("season") << 4 << 10;
    }
    void onTopOfIt()
    {
        QFETCH(QString, outfit);
        QFETCH(int, month);
        QFETCH(int, date);
        Engine e, alone;
        for (Engine *q : {&e, &alone}) {
            start(*q, 0.5, outfit);
            q->call("seasons", {true});
            q->call("time", {12, month, date});
            wait(*q, 1500);
        }
        friends(e, 0.8);
        e.call("casts", {cast(QStringLiteral("bird"), QStringLiteral("mounts"))});
        e.call("play", {QStringLiteral("meets")});
        int sits = 0;
        Guest g;
        for (double t = 0; t < 60000 && sits < 30; t += 16) {
            e.advance(16);
            const QList<Guest> all = guests(e);
            sits = !all.isEmpty() && all[0].carried && all[0].y > 60 ? sits + 1 : 0;
            if (sits)
                g = all[0];
        }
        QVERIFY(sits >= 30);
        // The highest there is of Tab at that place, seen without its visitor.
        const QImage img = wholeScreen(alone);
        const int x = int(std::lround(alone.state().x + g.x - e.state().x));
        QList<int> tops;
        for (int k = x - 3; k <= x + 3; ++k) {
            int y = 0;
            while (y < 899 && qAlpha(img.pixel(k, y)) < 100)
                ++y;
            tops << 900 - y;
        }
        std::sort(tops.begin(), tops.end());
        QVERIFY2(std::abs(g.y - tops[3]) < 6, qPrintable(QStringLiteral("it sits at %1, and that is %2 high").arg(g.y).arg(tops[3])));
    }

    // Two of them stand so close to each other that one covers something of the other. Whatever anybody does there, that stays as it is.
    void oneBehindTheOther_data()
    {
        QTest::addColumn<QStringList>("kinds");
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("what");
        QTest::addColumn<double>("gap");
        const QStringList kinds = things(), tinkers = names("TINKERS"), deeds = names("DEEDS"), folk = names("FOLK");
        const auto one = [](const QStringList &list) { return list[QRandomGenerator::global()->bounded(list.size())]; };
        for (int i = 0, n = qEnvironmentVariableIsSet("TAB_TEST_ALL") ? 900 : 40; i < n; ++i) {
            const QStringList two{one(kinds), one(kinds)};
            const QString who = i % 2 ? one(folk) : QString(), what = i % 2 ? one(deeds) : one(tinkers);
            const double gap = QRandomGenerator::global()->bounded(-52, 53);
            QTest::newRow(qPrintable(QStringLiteral("%1 %2 %3 %4 %5 %6").arg(i).arg(two[0], two[1]).arg(gap).arg(who, what))) << two << who << what << gap;
        }
    }
    void oneBehindTheOther()
    {
        QFETCH(QStringList, kinds);
        QFETCH(QString, who);
        QFETCH(QString, what);
        QFETCH(double, gap);
        Engine e;
        start(e);
        friends(e, 0.8);
        const double x = e.state().x + (QRandomGenerator::global()->bounded(2) ? 200 : -200);
        e.call("furnish", {kinds[0], x});
        wait(e, 200);
        e.call("furnish", {kinds[1], x + gap});
        wait(e, 700);
        if (who.isEmpty() && !(e.call("fits", {QStringLiteral("TINKERS"), what, QString()}).toNumber() > 0))
            QSKIP("not with that");
        const QString wrong = who.isEmpty() ? plays(e, "tinkers", cast({}, what)) : plays(e, "meets", cast(who, what));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
    }

    // Two of its things next to each other: whatever Tab thinks about that, both of them are still there afterwards.
    void sideBySide()
    {
        const QStringList kinds = things();
        for (const QString &a : kinds) {
            for (const QString &b : kinds) {
                if (a == b || !picks(int(kinds.size() * (kinds.size() - 1)), 14))
                    continue;
                Engine e;
                start(e);
                e.call("furnish", {a, e.state().x + 160});
                e.call("furnish", {b, e.state().x + 245});
                wait(e, 900);
                const QString wrong = plays(e, "matches", QStringLiteral("{}"));
                QVERIFY2(wrong.isEmpty(), qPrintable(a + QLatin1Char(' ') + b + QLatin1Char(' ') + wrong));
                QCOMPARE(ask(e, "things").toString().count(QLatin1String(", ")), 1);
            }
        }
    }

    // One thing is thrown at another one, and that falls onto the next. In the end Tab has put everything up again that was broken.
    void oneAfterTheOther()
    {
        int fell = 0;
        constexpr int Times = 5;
        for (int i = 0; i < Times; ++i) {
            Engine e;
            start(e, 0.3);
            const double x = e.state().x;
            e.call("furnish", {QStringLiteral("flowerpot"), x + 130});
            e.call("furnish", {QStringLiteral("tower"), x + 330});
            e.call("furnish", {QStringLiteral("vase"), x + 420});
            wait(e, 1500);
            const QRectF pot = e.handles()[0];
            QVERIFY(thing(e, "down", pot.center().x(), pot.center().y()));
            for (int k = 1; k < 12; ++k) {
                thing(e, "move", pot.center().x() + k * 13, pot.center().y() + 60);
                e.advance(16);
            }
            thing(e, "up", pot.center().x() + 156, pot.center().y() + 60);
            wait(e, 1500);
            fell += ask(e, "things").toString().contains(QRegularExpression(QStringLiteral("House -?\\d+ -?\\d+ 1")));
            Eyes eyes;
            int quiet = 0;
            const QString wrong = watch(e, eyes, 240000, [&] {
                quiet = now(e) == QLatin1String("calm") ? quiet + 16 : 0;
                return quiet > 9000 && !ask(e, "things").toString().contains(QRegularExpression(QStringLiteral(" 1(,|$)")));
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong + QLatin1Char(' ') + ask(e, "things").toString()));
        }
        QVERIFY2(fell >= Times - 1, qPrintable(QString::number(fell)));
    }
    // Somebody who stands in the way of what comes flying jumps aside, and thinks the less of it. Whoever likes to play thinks that this is a game.
    void outOfTheWay()
    {
        for (const char *who : {"cat", "pup", "duck", "hedgehog"}) {
            Engine e;
            start(e, 0.5);
            friends(e, 0.5);
            Eyes eyes;
            QString wrong = comes(e, eyes, QString::fromLatin1(who));
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            const double x = guests(e).constFirst().x, before = knows(e, QString::fromLatin1(who));
            e.call("furnish", {QStringLiteral("letter"), x});
            wait(e, 300);
            const QRectF it = e.handles()[0];
            QVERIFY(!it.isNull());
            QVERIFY(ask(e, "things").toString().startsWith(QLatin1String("Letter")));
            e.call("lobs", {120, 260});
            wrong = watch(e, eyes, 2500, [] { return false; });
            QVERIFY2(wrong.contains(QLatin1String("still not over")), qPrintable(wrong));
            const bool plays = !qstrcmp(who, "cat") || !qstrcmp(who, "pup");
            QVERIFY2(plays ? knows(e, QString::fromLatin1(who)) >= before : knows(e, QString::fromLatin1(who)) < before, who);
        }
    }

    // ---- the hand ----

    // Whoever is stroked stays, likes that better every time, and does not go home in the middle of it.
    void strokingThem_data()
    {
        QTest::addColumn<QString>("who");
        const QStringList folk = names("FOLK");
        for (const QString &who : folk)
            QTest::newRow(qPrintable(who)) << who;
    }
    void strokingThem()
    {
        QFETCH(QString, who);
        Engine e;
        start(e);
        Eyes eyes;
        eyes.strict(true);
        QString wrong = comes(e, eyes, who);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        const double before = knows(e, who), bond = e.call("bond").toNumber();
        wrong = strokes(e, eyes, 9);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QVERIFY2(knows(e, who) > before + 0.1, qPrintable(QStringLiteral("%1 %2").arg(before).arg(knows(e, who))));
        QVERIFY(e.call("bond").toNumber() >= bond);
        // The hand goes, and so do they, some time.
        e.call("leave");
        wrong = watch(e, eyes, 240000, [&] { return now(e) == QLatin1String("calm") && guests(e).isEmpty(); });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        wait(e, 1200);
        QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
    }

    // Picked up, carried somewhere and let go: on the floor, on Tab, on something that stands there, from as high up as one likes, and at the side.
    void byTheScruff_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<QString>("where");
        const QStringList folk = names("FOLK"), places{QStringLiteral("floor"), QStringLiteral("tab"), QStringLiteral("thing"), QStringLiteral("side"), QStringLiteral("high"), QStringLiteral("thrown")};
        for (const QString &who : folk) {
            for (const QString &where : places) {
                if (picks(int(folk.size() * places.size()), 16))
                    QTest::newRow(qPrintable(who + QLatin1Char(' ') + where)) << who << where;
            }
        }
    }
    void byTheScruff()
    {
        QFETCH(QString, who);
        QFETCH(QString, where);
        Engine e;
        start(e);
        const QStringList kinds = things();
        const QString kind = kinds[QRandomGenerator::global()->bounded(kinds.size())];
        const double there = e.state().x + 210;
        if (where == QLatin1String("thing"))
            e.call("furnish", {kind, there});
        friends(e, 0.6);
        wait(e, 700);
        Eyes eyes;
        eyes.strict(true);
        QString wrong = comes(e, eyes, who);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        const double x = where == QLatin1String("tab") ? e.state().x : where == QLatin1String("thing") ? there : where == QLatin1String("side") ? 4 : e.state().x + 320;
        const double y = where == QLatin1String("floor") ? 60 : where == QLatin1String("high") ? 850 : 230;
        wrong = lifts(e, eyes, x, y, 2200);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        QCOMPARE(ask(e, "heldGuest").toString(), who);
        QCOMPARE(now(e), QStringLiteral("lifted"));
        const Guest g = guests(e).constFirst();
        QVERIFY2(g.y > (where == QLatin1String("floor") ? 4 : 120), qPrintable(QStringLiteral("it hangs %1 above the floor").arg(g.y)));
        QVERIFY(std::abs(g.x - qMax(20.0, x)) < 40);
        QPointF last(x, y);
        for (int i = 0; i < 8 && where == QLatin1String("thrown"); ++i) {
            last += QPointF(34, 8);
            thing(e, "move", last.x(), last.y());
            e.advance(16);
            wrong = eyes.look(e);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        }
        thing(e, "up", last.x(), last.y());
        QVERIFY(ask(e, "heldGuest").toString().isEmpty());
        wrong = watch(e, eyes, 9000, [&] { return guests(e).isEmpty() || !guests(e).constFirst().carried || guests(e).constFirst().y < 1; });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        wrong = watch(e, eyes, 240000, [&] { return now(e) == QLatin1String("calm") && guests(e).isEmpty(); });
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong + QLatin1Char(' ') + kind));
        wait(e, 1200);
        QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
    }

    // While the hand has somebody, or strokes somebody, or somebody sits on something, everything else may happen as well.
    void somethingComesUp_data()
    {
        QTest::addColumn<QString>("what");
        QTest::addColumn<int>("when");
        const QStringList all{QStringLiteral("toy"), QStringLiteral("ball"), QStringLiteral("hidden"), QStringLiteral("quit"), QStringLiteral("easel"), QStringLiteral("menu"), QStringLiteral("dressed"), QStringLiteral("sleeps"),
            QStringLiteral("grabbed"), QStringLiteral("patted"), QStringLiteral("reaction"), QStringLiteral("away"), QStringLiteral("window"), QStringLiteral("tidied"), QStringLiteral("smaller"), QStringLiteral("carried"), QStringLiteral("thrown"), QStringLiteral("poked"), QStringLiteral("put away"), QStringLiteral("stray")};
        const char *when[] = {"held", "stroked", "in the middle", "in the air"};
        for (const QString &what : all) {
            for (int i = 0; i < 4; ++i) {
                if (picks(int(all.size() * 4), 34))
                    QTest::newRow(qPrintable(what + QLatin1Char(' ') + QLatin1String(when[i]))) << what << i;
            }
        }
    }
    void somethingComesUp()
    {
        QFETCH(QString, what);
        QFETCH(int, when);
        const QStringList folk = names("FOLK"), kinds = things();
        for (int i = 0, n = all() ? 8 : 2; i < n; ++i) {
            const QString who = folk[QRandomGenerator::global()->bounded(folk.size())];
            Engine e;
            start(e);
            friends(e, 0.6);
            e.call("furnish", {kinds[QRandomGenerator::global()->bounded(kinds.size())], e.state().x + 190});
            wait(e, 700);
            Eyes eyes;
            QString wrong = comes(e, eyes, who);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            if (when == 0 || when == 3)
                wrong = lifts(e, eyes, e.state().x - 150, 260, 1500);
            else if (when == 1)
                wrong = strokes(e, eyes, 2);
            else
                wrong = watch(e, eyes, QRandomGenerator::global()->bounded(400, 15000), [] { return false; }).contains(QLatin1String("still not over")) ? QString() : QStringLiteral("something else");
            QVERIFY2(wrong.isEmpty(), qPrintable(who + QLatin1Char(' ') + wrong));
            if (when == 3) {
                thing(e, "up", e.state().x - 150, 260);
                wait(e, 60);
            }
            happens(e, what);
            // As the host goes on: it knows nothing about all this.
            for (int k = 0; k < 40; ++k) {
                if (when == 0)
                    thing(e, "move", e.state().x - 150 + k * 3, 260);
                e.advance(16);
            }
            if (when == 0)
                thing(e, "up", e.state().x, 260);
            QVERIFY(ask(e, "heldGuest").toString().isEmpty());
            wait(e, 1500);
            unhappens(e, what);
            eyes.blink();
            if (what == QLatin1String("quit")) {
                wait(e, 12000);
                QVERIFY(guests(e).isEmpty());
                continue;
            }
            // In the end everything is as always, and nobody is left over.
            int quiet = 0;
            wrong = watch(e, eyes, 300000, [&] {
                const bool rests = now(e) == QLatin1String("calm") || now(e) == QLatin1String("asleep");
                quiet = rests && guests(e).isEmpty() ? quiet + 16 : 0;
                return quiet > 2500;
            });
            QVERIFY2(wrong.isEmpty(), qPrintable(who + QLatin1Char(' ') + wrong));
            QVERIFY2(ask(e, "wrong").toString().isEmpty(), qPrintable(ask(e, "wrong").toString()));
        }
    }

    // Whoever is in a hurry and finds the pointer in its way jumps over it, or makes itself small below it. It does not run through it.
    void overThePointer_data()
    {
        QTest::addColumn<QString>("who");
        QTest::addColumn<double>("high");
        const QStringList folk{QStringLiteral("cat"), QStringLiteral("pup"), QStringLiteral("mouse"), QStringLiteral("duck"), QStringLiteral("penguin")};
        for (const QString &who : folk) {
            for (const double high : {12.0, 26.0})
                QTest::newRow(qPrintable(QStringLiteral("%1 %2").arg(who).arg(high))) << who << high;
        }
    }
    void overThePointer()
    {
        QFETCH(QString, who);
        QFETCH(double, high);
        Engine e;
        start(e);
        Eyes eyes;
        eyes.strict(true);
        QString wrong = comes(e, eyes, who);
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        const Guest g = guests(e).constFirst();
        // Shooed away. It runs, and there is the hand.
        thing(e, "away", g.x, 20);
        const double d = g.x > e.state().x ? 1 : -1, x = g.x + d * 260;
        double most = 0;
        bool past = false;
        for (int t = 0; t < 6000 && !past; t += 16) {
            const bool seen = points(e, x + (t / 16 % 2), high);
            e.advance(16);
            wrong = eyes.look(e);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
            const QList<Guest> now = guests(e);
            if (now.isEmpty())
                break;
            // Now that it knows that, a click there is none of its business.
            if (seen && std::abs(now[0].x - x) > 75)
                QVERIFY2(!covered(e, x, high), "a click there does not get to the window below");
            if (std::abs(now[0].x - x) < 14)
                most = qMax(most, now[0].y);
            past = (now[0].x - x) * d > 60;
        }
        QVERIFY2(past, "it has never got there");
        // Somebody very small does not have to jump over what is that high up.
        if (who == QLatin1String("mouse") && high > 24)
            QCOMPARE(most, 0.0);
        else
            QVERIFY2(most > high - 4, qPrintable(QStringLiteral("its feet were only %1 above the floor, the pointer %2").arg(most).arg(high)));
    }

    // Tab does not run over it either.
    void tabHopsToo()
    {
        int over = 0, tries = 0;
        for (const double d : {1.0, -1.0}) {
            for (int i = 0; i < 4; ++i) {
                Engine e;
                start(e, d > 0 ? 0.2 : 0.8);
                e.call("furnish", {QStringLiteral("novel"), e.state().x + d * 700});
                wait(e, 700);
                e.call("casts", {cast({}, QStringLiteral("studies"))});
                e.call("play", {QStringLiteral("tinkers")});
                const double x = e.state().x + d * 260;
                double most = 0;
                for (int t = 0; t < 12000 && (e.state().x - x) * d < 60; t += 16) {
                    points(e, x + (t / 16 % 2), 16);
                    e.advance(16);
                    if (std::abs(e.state().x - x) < 12)
                        most = qMax(most, -(e.state().y - e.state().floor));
                }
                ++tries;
                over += most > 14;
            }
        }
        QVERIFY2(over >= tries - 1, qPrintable(QStringLiteral("%1 of %2").arg(over).arg(tries)));
    }

    // Whatever it wears: when Tab stands still, that hangs still as well, even if Tab leans to one side. Otherwise it would be drawn again and
    // again for nothing.
    void hangsStill()
    {
        QList<QPair<QString, QJSValueList>> wear;
        const QStringList all = outfits();
        for (const QString &name : all)
            wear << qMakePair(name, QJSValueList{12, 6, 20});
        // And the hats of the seasons.
        for (const QJSValueList &day : {QJSValueList{12, 5, 12}, QJSValueList{12, 12, 24}, QJSValueList{12, 12, 31}, QJSValueList{12, 10, 31}, QJSValueList{23, 11, 4}})
            wear << qMakePair(QStringLiteral("none"), day);
        int n = 0;
        for (const auto &[name, day] : std::as_const(wear)) {
            for (const int bond : {2, 60}) {
                const double at = ++n % 3 ? 0.4 : 0.01;
                Engine e;
                e.call("time", day);
                e.call("bond", {bond});
                if (name != QLatin1String("none"))
                    e.call("outfit", {name});
                e.call("start", {Wide, High, at, QStringLiteral("still")});
                wait(e, 600);
                // The hand comes and stays. Tab leans away from it, or towards it.
                for (int k = 0; k <= 30; ++k) {
                    e.call("hover", {e.state().x - 30 + k * 0.6, 40});
                    e.advance(16);
                }
                double moves = 0;
                for (double t = 0; t < 40000;) {
                    const double dt = e.state().moving ? 16 : qBound(16.0, e.state().nextWake < 0 ? 1000.0 : e.state().nextWake, 1000.0);
                    if (t > 20000 && e.state().moving)
                        moves += dt;
                    e.advance(dt);
                    t += dt;
                }
                QVERIFY2(moves < 4000, qPrintable(QStringLiteral("%1 in month %2, bond %3, at %4: moves for %5 s of 20").arg(name, day[1].toString()).arg(bond).arg(at).arg(moves / 1000)));
            }
        }
    }

    // After all that it stands there and does nothing, and that costs nothing.
    void restsAfterwards()
    {
        Engine e;
        start(e);
        const QString wrong = plays(e, "meets", cast(QStringLiteral("pup"), {}, {}, 4));
        QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        wait(e, 6000);
        int moves = 0;
        for (int t = 0; t < 60000;) {
            const double dt = e.state().moving ? 16 : qBound(16.0, e.state().nextWake < 0 ? 1000.0 : e.state().nextWake, 1000.0);
            moves += e.state().moving ? 1 : 0;
            e.advance(dt);
            t += int(dt);
        }
        QVERIFY2(moves < 60000 / 16 / 3, qPrintable(QString::number(moves)));
    }

private:
    // A window in the middle of the screen, or none.
    static QList<WindowInfo> opens(Engine &e, bool there)
    {
        DesktopInfo d;
        d.area = QSize(int(Wide), int(High));
        if (there) {
            WindowInfo w;
            w.id = 3;
            w.rect = QRect(300, 420, 900, 480);
            w.from = 300;
            w.to = 1200;
            w.parts = {w.from, w.to};
            d.windows = {w};
        }
        e.setWindows(d, 1.0);
        return d.windows;
    }
    void happens(Engine &e, const QString &what)
    {
        const double x = e.state().x;
        if (what == QLatin1String("toy"))
            e.call("toy", {true, x + 100, 200});
        else if (what == QLatin1String("ball"))
            e.call("ball", {true});
        else if (what == QLatin1String("hidden"))
            e.call("desktop", {QStringLiteral("dnd"), true});
        else if (what == QLatin1String("quit"))
            e.call("bye");
        else if (what == QLatin1String("easel"))
            e.call("easel", {true});
        else if (what == QLatin1String("menu"))
            e.call("menuOpen", {QStringLiteral("{\"rest\":\"Settings\",\"note\":\"\",\"items\":[{\"i\":0,\"t\":\"Wave\",\"v\":\"wave\",\"h\":\"\"}]}"), 0.6});
        else if (what == QLatin1String("dressed"))
            e.call("outfit", {QStringLiteral("wizard"), true});
        else if (what == QLatin1String("sleeps"))
            e.call("play", {QStringLiteral("asleep")});
        else if (what == QLatin1String("grabbed")) {
            for (int k = 0; k < 40; ++k) {
                e.call("hold", {x + k * 3, 60 + k * 4});
                e.advance(16);
            }
        } else if (what == QLatin1String("patted"))
            e.call("pat");
        else if (what == QLatin1String("reaction"))
            e.call("react", {QStringLiteral("done")});
        else if (what == QLatin1String("away"))
            e.call("desktop", {QStringLiteral("away"), true});
        else if (what == QLatin1String("window"))
            opens(e, true);
        else if (what == QLatin1String("tidied"))
            e.call("tidy");
        else if (what == QLatin1String("smaller"))
            e.call("resize", {900, 600});
        else if (what == QLatin1String("stray"))
            e.call("stray", {QStringLiteral("pup"), QRandomGenerator::global()->bounded(2) ? 1 : -1});
        else {
            // With what stands there.
            QRectF there;
            for (int i = 0; i < Engine::Keepsakes && there.isNull(); ++i) {
                if (e.handles()[size_t(i)].width() > 0)
                    there = e.handles()[size_t(i)];
            }
            const QPointF at = there.center();
            if (there.isNull())
                return;
            if (what == QLatin1String("poked")) {
                thing(e, "tap", at.x() + 4, at.y());
            } else if (what == QLatin1String("put away")) {
                thing(e, "away", at.x(), at.y());
            } else if (thing(e, "down", at.x(), at.y())) {
                const bool far = what == QLatin1String("thrown");
                for (int k = 1; k < (far ? 14 : 70); ++k) {
                    thing(e, "move", at.x() + k * (far ? 24 : 2), at.y() + k * (far ? 13 : 2));
                    e.advance(16);
                }
                thing(e, "up", at.x() + (far ? 14 * 24 : 140), at.y() + (far ? 14 * 13 : 140));
            }
        }
    }
    void unhappens(Engine &e, const QString &what)
    {
        if (what == QLatin1String("toy"))
            e.call("toy", {false});
        else if (what == QLatin1String("ball"))
            e.call("ball", {false});
        else if (what == QLatin1String("hidden"))
            e.call("desktop", {QStringLiteral("dnd"), false});
        else if (what == QLatin1String("easel"))
            e.call("easel", {false});
        else if (what == QLatin1String("menu"))
            e.call("menuClose");
        else if (what == QLatin1String("sleeps"))
            e.call("pat");
        else if (what == QLatin1String("grabbed"))
            e.call("drop");
        else if (what == QLatin1String("away"))
            e.call("desktop", {QStringLiteral("away"), false});
        else if (what == QLatin1String("window"))
            opens(e, false);
    }
};

QTEST_MAIN(TestAlive)
#include "test_alive.moc"
