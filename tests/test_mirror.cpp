// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The mirror: what is in it, what Tab does in front of it, and what somebody else can do with it. And that whatever stands around stays
// where it is while Tab makes itself small at the side of the screen.
#include "engine.h"
#include "eyes.h"

#include <QHash>
#include <QImage>
#include <QPainter>
#include <QRegularExpression>
#include <QTest>
#include <cmath>
#include <functional>

class TestMirror : public QObject
{
    Q_OBJECT
    double m_inwards = -1; // how far the edge of the screen has moved Tab at most, see nothingSlides()
    // What takes long is done for a sample, another one for every scene, unless TAB_TEST_ALL is set.
    int m_row = 0;
    bool skips(int i, int one) const { return (i + m_row) % one && !qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    static constexpr double Unit = 2;
    static constexpr double Near = 88; // from Tab to the mirror, when it looks into it
    QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    double number(Engine &e, const char *what) { return ask(e, what).toNumber(); }
    // crack, tape, marks, lag, will, hidden, grown, fog. Nothing when there is no mirror.
    double mirror(Engine &e, int i) { return ask(e, "mirror").property(quint32(i)).toNumber(); }
    bool stands(Engine &e) { return ask(e, "mirror").property(QStringLiteral("length")).toInt() > 0; }
    void start(Engine &e, const char *pace = "still", double at = 0.4, int bond = 50, const QString &wear = QStringLiteral("none"))
    {
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {bond});
        e.call("nature", {QStringLiteral("curious")});
        e.call("outfit", {wear});
        e.call("start", {1000, 700, at, QString::fromLatin1(pace)});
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
    // One visit, in which that is what it does.
    void looks(Engine &e, const QString &scene)
    {
        e.call("ending", {scene});
        e.call("play", {QStringLiteral("vanity")});
    }
    void visit(Engine &e, const QString &scene = QStringLiteral("wink"))
    {
        looks(e, scene);
        wait(e, 300);
        QVERIFY2(waitFor(e, "calm", 90000), qPrintable(scene));
        wait(e, 500);
    }
    // The boxes in which one can take hold of things. Guests do not count.
    QList<QRectF> boxes(Engine &e)
    {
        QList<QRectF> all;
        for (int i = 0; i < Engine::Keepsakes; ++i) {
            if (const QRectF &h = e.handles()[size_t(i)]; h.width() > 0)
                all << h;
        }
        return all;
    }
    // The box of the mirror.
    QRectF box(Engine &e) { return boxes(e).value(0); }
    bool thing(Engine &e, const char *what, const QPointF &at) { return e.call("thing", {QString::fromLatin1(what), at.x(), at.y()}).toBool(); }
    void drags(Engine &e, const QPointF &from, const QPointF &to, int ms)
    {
        QVERIFY(thing(e, "down", from));
        for (int k = 1, n = ms / 16; k <= n; ++k) {
            thing(e, "move", from + (to - from) * k / n);
            e.advance(16);
        }
    }
    void thrown(Engine &e, int d, double low = 60)
    {
        const double x = e.state().x;
        for (int k = 0; k < 9; ++k) {
            e.call("hold", {x + d * k * 26, low + k * 2});
            e.advance(16);
        }
        e.call("drop");
    }
    // What is on the screen there, in units from its bottom left.
    QImage picture(Engine &e, const QRectF &units, double unit = Unit)
    {
        QImage img(qRound(units.width() * unit), qRound(units.height() * unit), QImage::Format_ARGB32_Premultiplied);
        img.fill(Qt::transparent);
        QPainter p(&img);
        p.setRenderHint(QPainter::Antialiasing);
        p.scale(unit, unit);
        p.translate(-units.left(), units.bottom());
        p.translate(e.state().x - 60, e.state().y - Engine::Floor);
        e.paint(&p);
        return img;
    }
    // How much of a picture has about that color, and where the middle of that is, from -1 to 1.
    struct Share {
        double much = 0, x = 0;
    };
    Share share(const QImage &img, const QColor &c)
    {
        Share s;
        int n = 0;
        for (int y = 0; y < img.height(); ++y) {
            for (int x = 0; x < img.width(); ++x) {
                const QColor q = img.pixelColor(x, y);
                if (q.alpha() < 250 || std::abs(q.red() - c.red()) + std::abs(q.green() - c.green()) + std::abs(q.blue() - c.blue()) > 36)
                    continue;
                ++n;
                s.x += 2.0 * x / img.width() - 1;
            }
        }
        s.much = double(n) / img.width() / img.height();
        s.x = n ? s.x / n : 0;
        return s;
    }

private Q_SLOTS:
    void init()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        ++m_row;
    }

    // It is Tab that one sees in there, and not somebody who looks like it: the same clothes, the same colors, as much of each of
    // them, and the other way round.
    void sameTab_data()
    {
        QTest::addColumn<QString>("wear");
        QTest::addColumn<QString>("drawn");
        Engine e;
        const QStringList all = e.call("outfits").toVariant().toStringList();
        QVERIFY(all.size() > 12);
        for (const QString &o : all)
            QTest::newRow(qPrintable(o)) << o << QString();
        // A thick red line on its left, on white, on yellow and on black paper.
        const QString line = QStringLiteral("EYeAiYeArweAyA.");
        for (const char *paper : {"A", "H", "B"})
            QTest::newRow(paper) << QStringLiteral("none") << QLatin1String(paper) + line;
    }
    void sameTab()
    {
        QFETCH(QString, wear);
        QFETCH(QString, drawn);
        Engine e;
        start(e, "still", 0.4, 50, wear);
        e.call("drawing", {drawn, true});
        visit(e);
        QVERIFY(stands(e));
        // In front of it, and nothing moves.
        const QRectF at = box(e);
        e.call("hold", {at.center().x() - Near, 74});
        wait(e, 900);
        e.call("drop");
        QVERIFY(waitFor(e, "calm", 9000));
        QVERIFY(pass(e, 30000, [&] { return !e.state().moving; }));
        const double x = e.state().x;
        const QImage real = picture(e, QRectF(x - 40, 0, 80, 112)),
                     glass = picture(e, QRectF(at.center().x() - 27, 21, 54, 88));
        // Every color that there is much of.
        QHash<QRgb, int> colors;
        for (int y = 0; y < real.height(); y += 2) {
            for (int px = 0; px < real.width(); px += 2) {
                const QColor q = real.pixelColor(px, y);
                if (q.alpha() == 255)
                    ++colors[qRgb(q.red() & ~7, q.green() & ~7, q.blue() & ~7)];
            }
        }
        const int most = real.height() * real.width() / 4;
        int seen = 0;
        for (auto i = colors.cbegin(); i != colors.cend(); ++i) {
            if (i.value() < most * 0.035)
                continue;
            const QColor c(qRed(i.key()) + 4, qGreen(i.key()) + 4, qBlue(i.key()) + 4);
            const Share a = share(real, c), b = share(glass, c);
            const QByteArray what = QStringLiteral("%1 %2: %3 %4").arg(wear, c.name()).arg(a.much).arg(b.much).toLatin1();
            // The wall in there is pale blue, and the light on the glass makes everything a little paler.
            QVERIFY2(b.much > a.much * 0.28 && (c.lightness() > 215 || b.much < a.much * 1.5), what.constData());
            ++seen;
        }
        QVERIFY(seen > 0);
        if (!drawn.isEmpty()) {
            const QColor red(QStringLiteral("#e5405e"));
            const Share a = share(real, red), b = share(glass, red);
            QVERIFY2(a.much > 0.01 && b.much > 0.004, qPrintable(QStringLiteral("%1 %2").arg(a.much).arg(b.much)));
            QVERIFY2(a.x < -0.1 && b.x > 0.1, qPrintable(QStringLiteral("%1 %2").arg(a.x).arg(b.x)));
        }
    }

    // Everything that it does in front of it: to the end, without leaving anything behind, and without painting where nobody
    // wipes it away again.
    void scenes_data()
    {
        QTest::addColumn<QString>("scene");
        Engine e;
        const QStringList all = e.call("endings", {QStringLiteral("vanity")}).toVariant().toStringList(), suits = e.call("outfits").toVariant().toStringList();
        QVERIFY(all.size() > 25);
        for (const QString &s : suits)
            QVERIFY2(s == QLatin1String("none") || all.contains(s), qPrintable(s)); // each of them has a scene of its own
        for (const QString &s : all)
            QTest::newRow(qPrintable(s)) << s;
    }
    void scenes()
    {
        QFETCH(QString, scene);
        Engine names;
        const bool suit = names.call("outfits").toVariant().toStringList().contains(scene);
        for (int place = 0; place < 3; ++place) {
            if (skips(place, 3))
                continue;
            const double at = place == 0 ? 0.05 : place == 1 ? 0.4 : 0.97;
            Engine e;
            start(e, "still", at, at > 0.9 ? 80 : 10, suit ? scene : QStringLiteral("none"));
            for (int k = 0; k < 2; ++k) {
                looks(e, scene);
                wait(e, 200);
                int n = 0;
                const bool over = pass(e, 90000, [&] {
                    if (++n % 9 == 0) {
                        const QRectF all(0, 0, 1000, 400);
                        QImage img = picture(e, all, 0.5);
                        QPainter p(&img);
                        p.setCompositionMode(QPainter::CompositionMode_Source);
                        const auto boxes = e.bounds();
                        for (const QRectF &r : boxes)
                            p.fillRect(QRectF(QPointF(r.left() * 0.5, 200 - r.bottom() * 0.5), QPointF(r.right() * 0.5, 200 - r.top() * 0.5)).normalized().toAlignedRect().adjusted(-4, -4, 4, 4), Qt::transparent);
                        p.end();
                        for (int y = 0; y < img.height(); ++y) {
                            const auto *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
                            for (int x = 0; x < img.width(); ++x) {
                                if (qAlpha(line[x]) > 8)
                                    qWarning("%s: a stain at %d %d", qPrintable(scene), x * 2, 400 - y * 2);
                            }
                        }
                    }
                    return now(e) == QLatin1String("calm");
                });
                QVERIFY2(over, qPrintable(scene + ask(e, "who").toString()));
                wait(e, 1200);
                pass(e, 5000, [&] { return !e.state().moving; }); // the tip of a hat takes its time
                QCOMPARE(ask(e, "wrong").toString(), QString());
                QCOMPARE(ask(e, "tries").toString(), QString());
                QCOMPARE(ask(e, "prop").toString(), QString());
                QVERIFY(std::abs(number(e, "h")) < 0.5 && std::abs(number(e, "y")) < 0.01);
                for (int i = 3; i < 8 && stands(e); ++i)
                    QVERIFY2(std::abs(mirror(e, i)) < 0.01, qPrintable(scene + QString::number(i)));
            }
            // Twice is enough. It has put the mirror away again.
            QVERIFY2(!stands(e) || scene == QLatin1String("clumsy"), qPrintable(scene)); // that one may have broken it
        }
    }

    // Whatever comes between: the mirror is only a mirror afterwards, and Tab is only Tab.
    void comesBetween_data() { scenes_data(); }
    void comesBetween()
    {
        QFETCH(QString, scene);
        Engine names;
        const bool suit = names.call("outfits").toVariant().toStringList().contains(scene);
        for (int how = 0; how < 7; ++how) {
            if (skips(how, 4))
                continue;
            Engine e;
            start(e, "still", 0.4, 50, suit ? scene : QStringLiteral("none"));
            visit(e);
            looks(e, scene);
            wait(e, 3400 + 770 * ((how * 5 + int(scene.size())) % 8));
            const QPointF at = box(e).center();
            switch (how) {
            case 0:
                e.call("play", {QStringLiteral("cartwheel")});
                break;
            case 1:
                thrown(e, -1);
                break;
            case 2:
                if (!at.isNull())
                    QVERIFY(thing(e, "away", at));
                break;
            case 3:
                e.call("desktop", {QStringLiteral("dnd"), true});
                wait(e, 1500);
                QVERIFY(box(e).isNull());
                e.call("desktop", {QStringLiteral("dnd"), false});
                wait(e, 2500);
                e.call("play", {QStringLiteral("calm")});
                break;
            case 4:
                e.call("pat");
                break;
            case 5:
                e.call("outfit", {QStringLiteral("hero"), true});
                break;
            case 6:
                e.call("hover", {e.state().x, 60});
                break;
            }
            wait(e, 2500);
            QVERIFY(waitFor(e, "calm", 60000));
            wait(e, 1500);
            for (int i = 3; i < 8 && stands(e); ++i)
                QVERIFY2(std::abs(mirror(e, i)) < 0.01, qPrintable(QStringLiteral("%1 %2 %3").arg(scene).arg(how).arg(i)));
            QCOMPARE(ask(e, "wrong").toString(), QString());
            QCOMPARE(ask(e, "tries").toString(), QString());
            QVERIFY(std::abs(number(e, "turn")) < 0.01);
        }
    }

    // A finger on the glass. It wipes that off. Somebody who does it all the time gets a heart.
    void touched()
    {
        for (const char *nature : {"lazy", "curious", "clumsy"}) {
            Engine e;
            start(e);
            e.call("nature", {QString::fromLatin1(nature)});
            visit(e);
            const QRectF at = box(e);
            QVERIFY(thing(e, "tap", at.center()));
            QCOMPARE(int(mirror(e, 2)), 1);
            QVERIFY(waitFor(e, "wipes", 1000));
            QVERIFY(waitFor(e, "calm", 40000));
            QCOMPARE(int(mirror(e, 2)), 0);
            // On its frame there is nothing to wipe.
            thing(e, "tap", {at.left() + 5, at.top() + 40});
            QCOMPARE(int(mirror(e, 2)), 0);
            for (int k = 0; k < 5; ++k) {
                thing(e, "tap", at.center() + QPointF(k * 3 - 6, k * 6 - 12));
                wait(e, 250);
            }
            double fog = 0;
            QVERIFY(pass(e, 60000, [&] {
                fog = std::max(fog, mirror(e, 7));
                return now(e) == QLatin1String("calm");
            }));
            QVERIFY(fog > 0.7);
            wait(e, 1500);
            QCOMPARE(int(mirror(e, 2)), 0);
            // Pointing at it is enough for the one in there, and only for that one.
            QVERIFY(thing(e, "over", at.center() + QPointF(12, 20)));
            wait(e, 300);
            QVERIFY(mirror(e, 4) > 0.8);
            QCOMPARE(now(e), QStringLiteral("calm"));
            wait(e, 2500);
            QCOMPARE(mirror(e, 4), 0.0);
        }
    }

    // Glass breaks. Tab is not happy about that, but it has plaster.
    void breaks_data()
    {
        QTest::addColumn<int>("how");
        QTest::newRow("Tab is thrown at it") << 0;
        QTest::newRow("dropped from high up") << 1;
        QTest::newRow("thrown") << 2;
        QTest::newRow("Tab is thrown at it, who knows it already") << 3;
    }
    void breaks()
    {
        QFETCH(int, how);
        for (const char *nature : {"lazy", "curious", "clumsy"}) {
            Engine e;
            start(e, "still", 0.3, how == 3 ? 90 : 20);
            e.call("nature", {QString::fromLatin1(nature)});
            visit(e);
            const QPointF at = box(e).center();
            QVERIFY(!at.isNull());
            if (how == 0 || how == 3) {
                e.call("hold", {at.x() - 210, 60});
                wait(e, 700);
                thrown(e, 1, 60);
            } else {
                drags(e, at, at + QPointF(120, how == 1 ? 420 : 60), 1400);
                if (how == 1)
                    wait(e, 500);
                else
                    for (int k = 1; k < 7; ++k) {
                        thing(e, "move", at + QPointF(120 + k * 9, 60 + k * 8));
                        e.advance(16);
                    }
                thing(e, "up", at + QPointF(how == 1 ? 120 : 174, how == 1 ? 420 : 108));
            }
            QVERIFY2(pass(e, 6000, [&] { return mirror(e, 0) > 0.5; }), nature);
            QVERIFY2(waitFor(e, "upset", 20000), nature);
            QVERIFY(waitFor(e, "calm", 60000));
            QCOMPARE(mirror(e, 1), 2.0);
            QVERIFY(!ask(e, "things").toString().contains(QRegularExpression(QStringLiteral(" 1(,|$)"))));
            wait(e, 1500);
            // It stands, and it is still the one that it looks into.
            QVERIFY(std::abs(box(e).width() - 86) < 8);
            visit(e, QStringLiteral("profiles"));
        }
    }

    // Held up in front of it.
    void heldUp()
    {
        for (const double from : {-1.0, 1.0}) {
            Engine e;
            start(e);
            visit(e);
            const QPointF at = box(e).center();
            const double x = e.state().x;
            drags(e, at, {x + from * 90, at.y() + 14}, 1500);
            QCOMPARE(now(e), QStringLiteral("eyes"));
            wait(e, 7000);
            QCOMPARE(now(e), QStringLiteral("eyes"));
            QVERIFY(std::abs(e.state().x - x) < 2); // it lets itself be served
            thing(e, "up", {x + from * 90, at.y() + 14});
            QVERIFY(waitFor(e, "calm", 15000));
            QCOMPARE(mirror(e, 0), 0.0);
            QVERIFY(std::abs(box(e).center().x() - (x + from * 90)) < 40);
            // It is allowed to go on.
            visit(e);
        }
    }

    // Somebody is watching.
    void caughtAtIt()
    {
        for (const int bond : {2, 80}) {
            Engine e;
            start(e, "normal", 0.4, bond);
            visit(e);
            looks(e, QStringLiteral("flex"));
            wait(e, 5200);
            QCOMPARE(now(e), QStringLiteral("vanity"));
            e.call("hover", {e.state().x + 10, 50});
            QCOMPARE(now(e), QStringLiteral("caught"));
            // The one in there has not noticed yet.
            wait(e, 300);
            QVERIFY(mirror(e, 4) > 0.9);
            e.call("leave");
            QVERIFY(waitFor(e, "calm", 15000));
            // It was not finished.
            QVERIFY(pass(e, 60000, [&] { return now(e) == QLatin1String("vanity"); }));
        }
    }

    // New clothes: when the mirror stands there it has to see that. And it goes away again by itself.
    void newClothes()
    {
        Engine e;
        start(e, "normal");
        visit(e);
        e.call("outfit", {QStringLiteral("wizard"), true});
        QVERIFY(waitFor(e, "vanity", 40000));
        QVERIFY(pass(e, 60 * 60000, [&] { return !stands(e); }));
        // In a setting in which it has no ideas of its own nobody would look into it.
        visit(e);
        QVERIFY(stands(e));
        e.call("pace", {QStringLiteral("quiet")});
        wait(e, 1500);
        QVERIFY(!stands(e));
        // Somebody has asked for it there. It stays for a few minutes, and then it is put away.
        visit(e);
        QVERIFY(stands(e));
        wait(e, 60000);
        QVERIFY(stands(e));
        QVERIFY(pass(e, 6 * 60000, [&] { return !stands(e); }));
        QVERIFY(waitFor(e, "calm", 20000));
    }

    // There is one for a small screen, too, and none for a screen on which there is no room.
    void anyScreen()
    {
        for (const double wide : {150.0, 230.0, 300.0, 460.0}) {
            Engine e;
            e.call("time", {12, 5, 12});
            e.call("start", {wide, 260, 0.5, QStringLiteral("still")});
            wait(e, 500);
            for (int k = 0; k < 4; ++k) {
                e.call("play", {QStringLiteral("vanity")});
                wait(e, 6000);
                if (wide > 290)
                    QVERIFY(stands(e) || k % 2);
                for (const QRectF &h : boxes(e))
                    QVERIFY2(h.left() > -12 && h.right() < wide + 12, qPrintable(QString::number(wide)));
                QVERIFY(waitFor(e, "calm", 90000));
            }
        }
    }

    // At the side of the screen Tab is painted further inwards, as far as it needs. Whatever stands there does not move with it.
    void nothingSlides_data()
    {
        QTest::addColumn<double>("at");
        QTest::addColumn<QString>("wear");
        for (const char *wear : {"none", "cowboy", "astronaut", "bow"}) {
            QTest::addRow("left, %s", wear) << 0.0 << QString::fromLatin1(wear);
            QTest::addRow("right, %s", wear) << 1.0 << QString::fromLatin1(wear);
        }
    }
    void nothingSlides()
    {
        QFETCH(double, at);
        QFETCH(QString, wear);
        Engine e;
        start(e, "still", 0.5, 50, wear);
        e.call("furnish");
        wait(e, 2500);
        // The pot, and the house beside it.
        QCOMPARE(boxes(e).size(), 2);
        const double side = at > 0 ? 1 : 0;
        // Both of them near that side, and Tab between them and the edge.
        for (int k = 0; k < 2; ++k) {
            const double to = side ? 1000 - 150 - 95 * k : 150 + 95 * k;
            const double from = [&] {
                double best = 0;
                for (const QRectF &h : boxes(e)) {
                    if ((k == 0) == (h.width() < 60))
                        best = h.center().x();
                }
                return best;
            }();
            drags(e, {from, 12}, {to, 14}, int(std::abs(to - from) * 7));
            wait(e, 300);
            thing(e, "up", {to, 14});
            QVERIFY(waitFor(e, "calm", 20000));
        }
        // Over them, and not through them.
        e.call("hold", {e.state().x, 300});
        wait(e, 600);
        e.call("hold", {side ? 954.0 : 46.0, 300});
        wait(e, 900);
        e.call("hold", {side ? 954.0 : 46.0, 74});
        wait(e, 900);
        e.call("drop");
        QVERIFY(waitFor(e, "calm", 20000));
        QVERIFY(pass(e, 20000, [&] { return !e.state().moving; }));
        const QRectF there = side ? QRectF(1000 - 300, 0, 88, 100) : QRectF(212, 0, 88, 100); // Tab does not get that far, even if it stretches
        const QImage before = picture(e, there);
        double most = 0;
        for (const char *clip : {"dance", "bum", "stretch", "taffy"}) {
            e.call("play", {QString::fromLatin1(clip)});
            for (int k = 0; k < 420; ++k) {
                e.advance(16);
                if (k % 6)
                    continue;
                const QImage after = picture(e, there);
                most = std::max(most, std::abs(number(e, "shown") - e.state().x));
                int other = 0;
                for (int y = 0; y < after.height(); ++y) {
                    for (int px = 0; px < after.width(); ++px)
                        other += std::abs(qAlpha(after.pixel(px, y)) - qAlpha(before.pixel(px, y))) > 60;
                }
                QVERIFY2(other < 90, qPrintable(QStringLiteral("%1 %2 at %3: %4").arg(wear, QLatin1String(clip)).arg(k * 16).arg(other)));
            }
            QVERIFY(waitFor(e, "calm", 30000));
        }
        m_inwards = std::max(m_inwards, most);
    }
    // Somebody was wide enough for Tab itself to be moved inwards meanwhile. Otherwise all that would not have shown anything.
    void somebodyMovedInwards()
    {
        if (m_inwards < 0)
            QSKIP("nobody has been there");
        QVERIFY2(m_inwards > 5, qPrintable(QString::number(m_inwards)));
    }

    // What stands around does not grow with Tab when somebody draws on it, and does not disappear when it is the menu.
    void onlyTabGrows()
    {
        Engine e;
        start(e, "still", 0.5);
        e.call("furnish");
        wait(e, 2500);
        double l = 1e9, r = 0;
        for (const QRectF &h : boxes(e)) {
            l = std::min(l, h.left());
            r = std::max(r, h.right());
        }
        const QRectF there(l - 6, 0, r - l + 12, 30);
        const QImage before = picture(e, there);
        const auto same = [&] {
            const QImage after = picture(e, there);
            int other = 0, all = 0;
            for (int y = 0; y < after.height(); ++y) {
                for (int x = 0; x < after.width(); ++x) {
                    other += std::abs(qAlpha(after.pixel(x, y)) - qAlpha(before.pixel(x, y))) > 60;
                    all += qAlpha(before.pixel(x, y)) > 60;
                }
            }
            return all > 500 && other < all / 12;
        };
        QVERIFY(same());
        e.call("easel", {true});
        for (int k = 0; k < 12; ++k) {
            wait(e, 100);
            QVERIFY2(same(), qPrintable(QString::number(k)));
        }
        e.call("easel", {false});
        wait(e, 1200);
        QVERIFY(same());
    }

    // Headphones hold on to the head. Whatever that does, they are where its sides are.
    void headphones()
    {
        const QColor cup(QStringLiteral("#2d3150"));
        for (int round = 0; round < 6; ++round) {
            Engine e;
            start(e, "still", 0.3, 50, QStringLiteral("coder"));
            for (const char *clip : {"climb", "dance", "stretch"}) {
                e.call("play", {QString::fromLatin1(clip)});
                for (int k = 0; k < 700 && (k < 20 || now(e) != QLatin1String("calm")); ++k) {
                    e.advance(16);
                    if (k % 12 || std::abs(number(e, "spin")) > 12 || std::abs(std::cos(number(e, "turn") * 3.14159)) < 0.7 || std::abs(number(e, "tilt")) > 12)
                        continue;
                    const double x = number(e, "shown"), up = -e.state().y;
                    const QImage img = picture(e, QRectF(x - 80, up - 4, 160, 150), 1.5);
                    // The middle of each cup, on the left and on the right.
                    double sum[2][2] = {}, n[2] = {};
                    for (int y = 0; y < img.height(); ++y) {
                        for (int px = 0; px < img.width(); ++px) {
                            const QColor q = img.pixelColor(px, y);
                            if (q.alpha() < 250 || std::abs(q.red() - cup.red()) + std::abs(q.green() - cup.green()) + std::abs(q.blue() - cup.blue()) > 14)
                                continue;
                            const int s = px > img.width() / 2;
                            sum[s][0] += px;
                            sum[s][1] += y;
                            ++n[s];
                        }
                    }
                    if (n[0] < 40 || n[1] < 40)
                        continue; // squashed, or behind the edge of the screen
                    const double wide = (sum[1][0] / n[1] - sum[0][0] / n[0]) / 1.5, high = (sum[1][1] / n[1] - sum[0][1] / n[0]) / 1.5;
                    const QByteArray what = QStringLiteral("%1 at %2: %3 %4").arg(QLatin1String(clip)).arg(k * 16).arg(wide).arg(high).toLatin1();
                    QVERIFY2(wide > 34 && wide < 124, what.constData());
                    QVERIFY2(std::abs(high) < wide * 0.55, what.constData());
                }
                QVERIFY(waitFor(e, "calm", 40000));
            }
        }
    }

    // Let go of right over Tab it comes down in front of Tab, and stays there as long as the two of them are in each other's way. That goes for
    // the other things, too: nobody changes the layer while one can see it.
    void staysInFront()
    {
        for (const char *what : {"mirror", "puzzle", "novel", "letter", "flowerpot", "vase"}) {
            for (const double aside : {-26.0, 0.0, 30.0}) {
                Engine e;
                start(e, "still", 0.4);
                e.call("furnish", {QString::fromLatin1(what), 700});
                wait(e, 1200);
                const QRectF b = box(e);
                QVERIFY2(!b.isNull(), what);
                const QPointF to(e.state().x + aside, 260);
                drags(e, b.center(), to, 900);
                wait(e, 400);
                thing(e, "up", to);
                QString last;
                for (int t = 0; t < 9000; t += 16) {
                    e.advance(16);
                    int tab = -1, it = -1, n = 0;
                    double x = 0, high = 0;
                    const Eyes::Scene all = Eyes::scene(e);
                    for (const Eyes::One &a : all.all) {
                        if (!a.id) {
                            tab = n;
                        } else if (!a.creature && it < 0 && a.seen) {
                            it = n;
                            x = a.x;
                            high = a.y;
                        }
                        ++n;
                    }
                    if (tab < 0 || it < 0)
                        break;
                    const QString now = std::abs(x - e.state().x) < 40 && high < 60 ? (it > tab ? QStringLiteral("in front") : QStringLiteral("behind")) : QString();
                    if (t < 300)
                        QVERIFY2(now != QLatin1String("behind"), what);
                    QVERIFY2(now.isEmpty() || last.isEmpty() || now == last, qPrintable(QStringLiteral("%1 %2: %3 after %4 ms").arg(QString::fromLatin1(what)).arg(aside).arg(now).arg(t)));
                    last = now;
                }
            }
        }
    }
};

QTEST_GUILESS_MAIN(TestMirror)
#include "test_mirror.moc"
