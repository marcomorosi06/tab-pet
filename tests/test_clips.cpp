// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "canvas.h"
#include "engine.h"
#include "picture.h"
#include <QDir>
#include <QFile>
#include <QPainter>
#include <QRandomGenerator>
#include <QRegularExpression>
#include <QSet>
#include <QTest>
#include <functional>
#include <cmath>

// Plays every animation in the real script engine, on a virtual clock, and checks that Tab ends up standing.
class TestClips : public QObject
{
    Q_OBJECT
    QString now(Engine &e) { return e.call("doing").toString(); }
    // What hangs on the wall in the booklet, once it is open.
    QString wallAt(Engine &e, const QString &wear, int hour, int month, int date, QImage &img)
    {
        e.call("time", {hour, month, date});
        e.call("outfit", {wear});
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        e.call("menuOpen", {menuData(), 0.6});
        for (int k = 0; k < 100; ++k) {
            e.advance(16);
            if (k % 9)
                continue;
            QPainter p(&img);
            e.paint(&p);
        }
        return e.inspect().property(QStringLiteral("book")).property(4).toString();
    }

private Q_SLOTS:
    void all()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        Engine e;
        QVERIFY(e.isValid());
        QImage img(400, 300, QImage::Format_ARGB32_Premultiplied);
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        const QStringList wait{QStringLiteral("asleep"), QStringLiteral("tired"), QStringLiteral("hiding"), QStringLiteral("curious"), QStringLiteral("ride")};
        const QJSValue names = e.call("clips");
        const int n = names.property(QStringLiteral("length")).toInt();
        QVERIFY(n > 45);
        for (int i = 0; i < n; ++i) {
            const QString name = names.property(i).toString();
            e.call("play", {name});
            int t = 0;
            for (; t < 120000; t += 16) {
                e.advance(16);
                if (t % 96 == 0) {
                    QPainter p(&img);
                    e.paint(&p);
                }
                const QString at = now(e);
                if (at == QLatin1String("calm") || ((name == QLatin1String("camp") || name == QLatin1String("turnsin")) && at == QLatin1String("asleep")) || (wait.contains(name) && t > 6000))
                    break;
                if (at == QLatin1String("asleep") && t > 9000)
                    break;
            }
            QVERIFY2(t < 120000, qPrintable(name));
            if (now(e) == QLatin1String("asleep"))
                e.call("play", {QStringLiteral("calm")});
            e.call("play", {QStringLiteral("normal")});
            // Whoever is on the way out can still run into what stands around by now. That has to come to an end, too.
            for (int k = 0, quiet = 0; k < 7500 && quiet < 150; ++k) {
                e.advance(16);
                quiet = now(e) == QLatin1String("calm") ? quiet + 1 : 0;
            }
            const QJSValue s = e.inspect();
            QVERIFY2(s.property(QStringLiteral("form")).toString().isEmpty(), qPrintable(name));
            QVERIFY2(std::abs(s.property(QStringLiteral("y")).toNumber()) < 0.01, qPrintable(name));
            QVERIFY2(std::abs(s.property(QStringLiteral("spin")).toNumber()) < 0.1, qPrintable(name));
            QVERIFY2(std::isfinite(s.property(QStringLiteral("sy")).toNumber()), qPrintable(name));
        }
    }
    // A menu like the one that the program sends.
    static QString menuData()
    {
        const auto leaf = [](int i, const char *name, const char *more = "") {
            return QStringLiteral("{\"i\":%1,\"t\":\"%2\",\"v\":\"%2\",\"h\":\"About it\"%3}").arg(i).arg(QLatin1String(name), QLatin1String(more));
        };
        return QStringLiteral("{\"rest\":\"Settings\",\"note\":\"x\",\"items\":[{\"t\":\"Play\",\"v\":\"play\",\"items\":[") + leaf(0, "game-clip") + u',' + leaf(1, "game-ball") + u',' + leaf(2, "seek") + u',' + leaf(3, "draw")
            + QStringLiteral("]},{\"t\":\"Outfit\",\"v\":\"outfit\",\"items\":[") + leaf(4, "none", ",\"kind\":2,\"on\":true") + u',' + leaf(5, "wizard", ",\"kind\":2,\"on\":false")
            + QStringLiteral("]},{\"t\":\"Tricks\",\"v\":\"tricks\",\"items\":[{\"t\":\"A\",\"v\":\"g\",\"items\":[") + leaf(6, "frog") + QStringLiteral("]},{\"t\":\"B\",\"v\":\"h\",\"items\":[") + leaf(7, "swing", ",\"off\":true")
            + QStringLiteral("]}]},{\"t\":\"Size\",\"v\":\"size\",\"items\":[") + leaf(8, "0.6", ",\"kind\":2,\"on\":true") + QStringLiteral("]},") + leaf(9, "windows", ",\"kind\":1,\"on\":true") + u',' + leaf(10, "quit") + QStringLiteral("]}");
    }
    static QRectF whereMenuSays(Engine &e, const std::function<bool(int)> &wanted)
    {
        QRectF r;
        for (double y = 0; y < 1700; y += 8)
            for (double x = 0; x < 3200; x += 8)
                if (wanted(e.call("menuAt", {x, y}).toInt()))
                    r |= QRectF(x, y, 8, 8);
        return r;
    }
    // The booklet that Tab becomes stays where it is, whatever page it is open at. Every choice can be reached, and it closes.
    void booklet()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        QImage img(1920, 1020, QImage::Format_ARGB32_Premultiplied);
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        const auto run = [&](int frames) {
            for (int k = 0; k < frames; ++k) {
                e.advance(16);
                QPainter p(&img);
                e.paint(&p);
            }
        };
        run(60);
        e.call("menuOpen", {menuData(), 0.6});
        run(90);
        const auto paper = [](int i) { return i == -2 || (i >= 0 && i < 1000) || i == 1100; };
        const QRectF first = whereMenuSays(e, paper);
        QVERIFY(first.width() > 1000 && first.width() < 1300);
        QSet<int> found;
        for (int page = 0; page < 4; ++page) {
            e.call("menuGo", {1000 + page});
            run(70);
            QCOMPARE(whereMenuSays(e, paper), first);
            for (int i = 0; i <= 10; ++i) {
                const QRectF at = whereMenuSays(e, [i](int q) { return q == i; });
                if (at.isEmpty())
                    continue;
                found << i;
                QCOMPARE(e.call("menuHover", {at.center().x(), at.center().y()}).toInt(), i);
                run(40);
            }
        }
        QCOMPARE(found.size(), 11);
        // Around the corner to the first page, and a choice that can not be made.
        e.call("menuGo", {1100});
        run(70);
        QVERIFY(!whereMenuSays(e, [](int q) { return q == 0; }).isEmpty());
        e.call("menuNo", {7});
        e.call("menuData", {menuData(), 0.9});
        run(10);
        // Nobody there for more than a minute: the stage stands still, and nothing is drawn any more.
        run(4200);
        QVERIFY(!e.state().moving);
        e.call("menuPick", {0});
        run(90);
        QCOMPARE(e.call("menuAt", {first.center().x(), first.center().y()}).toInt(), -3);
        QCOMPARE(now(e), QStringLiteral("calm"));
    }
    // High up on a window there is less room than the booklet needs. Then it lies in front of the window, and all of it is to be seen.
    void bookletUpThere()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.3, QStringLiteral("still")});
        DesktopInfo d;
        QVERIFY(parseDesktop(R"({"v":4,"area":[1920,1020],"wins":[[1,500,250,900,770,0]],"full":false,"lift":0})", &d));
        e.setWindows(d, 0.6);
        const auto run = [&](int ms) {
            for (int t = 0; t < ms; t += 16)
                e.advance(16);
        };
        for (int i = 0; i < 6 && e.inspect().property(QStringLiteral("win")).toInt() == 0; ++i) {
            e.call("play", {QStringLiteral("visit")});
            for (int t = 0; t < 40000 && (t < 1000 || now(e) != QLatin1String("calm")); t += 16)
                e.advance(16);
        }
        QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
        const double up = e.state().floor;
        QVERIFY(up > 1200);
        e.call("menuOpen", {menuData(), 0.6});
        run(1500);
        const QRectF paper = whereMenuSays(e, [](int i) { return i == -2 || (i >= 0 && i < 1000) || i == 1100; });
        QVERIFY(paper.height() > 700 && paper.top() < up - 200);
        QVERIFY2(e.state().floor <= paper.top(), qPrintable(QStringLiteral("it ends at %1 and is seen down to %2").arg(paper.top()).arg(e.state().floor)));
        e.call("menuClose");
        run(1500);
        QCOMPARE(e.state().floor, up);
    }
    // The booklet is as colored as Tab is, and one can read it.
    void booklookOfAnyColor()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        const auto light = [](const QString &name) {
            const QColor c(name);
            const auto part = [](double v) { return v <= 0.03928 ? v / 12.92 : std::pow((v + 0.055) / 1.055, 2.4); };
            return 0.2126 * part(c.redF()) + 0.7152 * part(c.greenF()) + 0.0722 * part(c.blueF());
        };
        const auto contrast = [&](const QString &a, const QString &b) { return (qMax(light(a), light(b)) + 0.05) / (qMin(light(a), light(b)) + 0.05); };
        QSet<QString> papers;
        // No color, each of the twelve, and the pink bow.
        for (int n = 0; n <= 13; ++n) {
            QImage img(1920, 1020, QImage::Format_ARGB32_Premultiplied);
            Engine e;
            e.call("outfit", {n == 13 ? QStringLiteral("bow") : QStringLiteral("none")});
            e.call("drawing", {n && n < 13 ? QString(QChar(u'A' + n)) : QString(), true});
            e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
            e.call("menuOpen", {menuData(), 0.6});
            for (int k = 0; k < 120; ++k) {
                e.advance(16);
                QPainter p(&img);
                e.paint(&p);
            }
            const QJSValue book = e.inspect().property(QStringLiteral("book"));
            const QString paper = book.property(0).toString();
            papers << paper;
            QVERIFY2(contrast(paper, book.property(1).toString()) >= 8, qPrintable(paper));
            QVERIFY2(contrast(paper, book.property(2).toString()) >= 4.5, qPrintable(paper));
            QVERIFY2(contrast(paper, book.property(3).toString()) >= 3, qPrintable(paper));
        }
        // White paper is the same as none.
        QCOMPARE(papers.size(), 13);
    }
    // By the clock, and by the month: every outfit has its own.
    void wallpaperOfTheHour()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        QImage img(1920, 1020, QImage::Format_ARGB32_Premultiplied);
        for (const char *wear : {"cowboy", "bow", "grandpa", "grandma", "coder", "wizard", "pirate", "astronaut", "hero", "chef", "detective", "ninja", "economist", "professor", "centurion", "caesar", "socrates", "zeus", "pharaoh"}) {
            for (const auto &[hour, month, dark] : {std::tuple(12, 6, false), std::tuple(18, 6, false), std::tuple(18, 12, true), std::tuple(3, 6, true)}) {
                Engine e;
                const QString key = wallAt(e, QLatin1String(wear), hour, month, 10, img);
                QCOMPARE(key, QLatin1String(wear) + (dark ? QStringLiteral("|night") : QStringLiteral("|day")));
            }
        }
    }
    // Without an outfit it goes by the feasts and the seasons, the smaller one first. In between, and for whoever wants none of that, it is the plain one.
    void wallpaperOfTheYear()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        QImage img(960, 510, QImage::Format_ARGB32_Premultiplied);
        for (const auto &[month, date, name] : {std::tuple(12, 31, "newyear"), std::tuple(1, 1, "newyear"), std::tuple(12, 30, "christmas"), std::tuple(12, 6, "christmas"), std::tuple(1, 6, "christmas"), std::tuple(12, 5, "winter"), std::tuple(1, 7, "winter"), std::tuple(3, 25, "spring"),
                                                std::tuple(6, 15, "plain"), std::tuple(7, 1, "summer"), std::tuple(9, 10, "plain"), std::tuple(10, 1, "autumn"), std::tuple(10, 31, "halloween"), std::tuple(11, 2, "autumn")}) {
            Engine e;
            QCOMPARE(wallAt(e, QStringLiteral("none"), 12, month, date, img), QLatin1String(name) + QStringLiteral("|day"));
            Engine without;
            without.call("seasons", {false});
            QCOMPARE(wallAt(without, QStringLiteral("none"), 12, month, date, img), QStringLiteral("plain|day"));
        }
    }
    // All of them are there, whole, and darker at night.
    void everyWallpaper()
    {
        const QStringList all = QDir(QStringLiteral(":/wallpapers")).entryList();
        QCOMPARE(all.size(), 54);
        QHash<QString, double> light;
        for (const QString &name : all) {
            QFile file(QStringLiteral(":/wallpapers/") + name);
            QVERIFY(file.open(QIODevice::ReadOnly));
            const QImage image = readPicture(file.readAll());
            QCOMPARE(image.size(), QSize(656, 660));
            const QImage small = image.scaled(1, 1, Qt::IgnoreAspectRatio, Qt::SmoothTransformation);
            light[name.chopped(3)] = small.pixelColor(0, 0).lightnessF();
        }
        for (auto it = light.cbegin(); it != light.cend(); ++it)
            if (it.key().endsWith(QLatin1String("-day")))
                QVERIFY2(light.value(it.key().chopped(4) + QStringLiteral("-night"), 2) < it.value(), qPrintable(it.key()));
    }
    // Whatever is in a picture, reading it comes to an end and stays inside of it.
    void brokenPictures()
    {
        QFile file(QStringLiteral(":/wallpapers/bow-day.tw"));
        QVERIFY(file.open(QIODevice::ReadOnly));
        const QByteArray good = file.readAll();
        QCOMPARE(readPicture(good).size(), QSize(656, 660));
        for (const QByteArray &bad : {QByteArray(), QByteArray("T"), good.left(11), QByteArray("PNG") + good, good.mid(1)})
            QVERIFY(readPicture(bad).isNull());
        QByteArray huge = good;
        huge[2] = huge[3] = huge[4] = huge[5] = char(0xff);
        QVERIFY(readPicture(huge).isNull());
        for (int i = 2; i < 8; ++i) {
            QByteArray none = good;
            none[i] = 0;
            if (i % 2 == 0 && i < 6)
                none[i + 1] = 0;
            if (i != 3 && i != 5)
                QVERIFY(readPicture(none).isNull());
        }
        // Small ones, so that there can be many.
        QRandomGenerator dice(7);
        for (int i = 0; i < 1500; ++i) {
            QByteArray wild = good.left(12 + dice.bounded(900));
            wild[2] = wild[4] = 0;
            wild[3] = char(8 + dice.bounded(120));
            wild[5] = char(8 + dice.bounded(120));
            wild[6] = char(1 + dice.bounded(255));
            wild[7] = char(1 + dice.bounded(255));
            const int from = i % 3 ? 8 : 40;
            for (int k = i % 3 == 1 ? int(wild.size()) : 6; k > 0; --k)
                if (const int at = from + dice.bounded(int(wild.size())); at < wild.size())
                    wild[at] = char(i % 7 ? dice.bounded(256) : 0xff);
            const QImage image = readPicture(wild);
            QCOMPARE(image.size(), QSize(uchar(wild[3]), uchar(wild[5])));
        }
    }
    // What is stirred moves, and only that. Numbers that make no sense do nothing.
    void stirringPictures()
    {
        Canvas g;
        const auto shown = [&g](const QString &places) {
            QImage img(200, 200, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::white);
            QPainter p(&img);
            g.setPainter(&p);
            if (!g.still(QStringLiteral("it"), 0, 0, 200, 200, 1, 1)) {
                for (int i = 0; i < 20; ++i)
                    g.path(QStringLiteral("M0 %1h200v10h-200Z").arg(i * 10), i % 2 ? QStringLiteral("#3a6fd8") : QStringLiteral("#f0d060"), QString(), 0, 1);
                for (int i = 0; i < 10; ++i)
                    g.path(QStringLiteral("M%1 0h6v200h-6Z").arg(i * 20), QStringLiteral("#803040"), QString(), 0, 1);
                g.stillEnd();
            }
            g.stir(QStringLiteral("it"), places, 1);
            g.setPainter(nullptr);
            return img;
        };
        const QImage still = shown(QString());
        for (const char *kind : {"100 100 40 30 0.5 0 100 100 12 1 1 0 0 0 1 0", "100 100 40 30 0.5 0 100 100 0 1 1.2 5 -4 0 1 0", "100 100 40 30 0.5 1 0 0 0 1 1 0 0 3 12 1", "100 100 40 30 0.5 0 0 0 0 1 1 0 0 3 -12 1", "100 100 40 30 0.5 2 0 0 0 1 0.1 0 0 0 1 0"}) {
            const QImage now = shown(QString::fromLatin1(kind) + u';');
            QVERIFY2(now != still, kind);
            for (int y = 0; y < 200; ++y)
                for (int x = 0; x < 200; ++x)
                    if (x < 60 || x >= 140 || y < 70 || y >= 130)
                        QCOMPARE(now.pixel(x, y), still.pixel(x, y));
            // Afterwards it is as it was.
            QCOMPARE(shown(QString()), still);
        }
        for (const char *bad : {";", ";;;", "1 2 3;", "a b c d e f g h i j k l m n o p;", "100 100 40 30 0.5 0 100 100 12 1 1 0 0 0 1;", "nan 100 40 30 0.5 0 100 100 12 1 1 0 0 0 1 0;", "100 100 1e300 30 0.5 0 100 100 12 1 1 0 0 0 1 0;", "100 100 40 30 0.5 0 100 100 12 0 0 0 0 0 1 0;",
                                "100 100 -40 30 0.5 0 100 100 12 1 1 0 0 0 1 0;", "900 900 40 30 0.5 0 100 100 12 1 1 0 0 0 1 0;", "inf inf inf inf inf inf inf inf inf inf inf inf inf inf inf inf;"})
            QVERIFY2(shown(QString::fromLatin1(bad)) == still, bad);
        // Over the edge, and from far outside.
        shown(QStringLiteral("0 0 90 90 0.5 0 -5000 9000 170 0.03 40 99999 -99999 9999 0 99999;199 199 500 500 0.5 0 0 0 90 1 1 0 0 50 -1 3;"));
        QString many;
        for (int i = 0; i < 5000; ++i)
            many += QStringLiteral("100 100 3 3 0.5 0 100 100 12 1 1 0 0 0 1 0;");
        shown(many);
        QCOMPARE(shown(QString()), still);
    }
    // Only the pictures that are built in, and nothing that could be a path.
    void onlyOwnPictures()
    {
        QImage img(64, 64, QImage::Format_ARGB32_Premultiplied);
        QPainter p(&img);
        Canvas g;
        g.setPainter(&p);
        QVERIFY(g.picture(QStringLiteral("bow-day"), 0, 0, 64, 64, 1));
        for (const char *bad : {"", "nothing", "../js/book", "/etc/hostname", "bow-day.tw", "bow-day\n", "Bow-day", "file:bow-day"})
            QVERIFY2(!g.picture(QString::fromLatin1(bad), 0, 0, 64, 64, 1), bad);
        g.setPainter(nullptr);
    }
    // In paths, small letters count from where the pencil is.
    void smallLetters()
    {
        const auto drawn = [](const char *d) {
            QImage img(100, 100, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::white);
            QPainter p(&img);
            Canvas g;
            g.setPainter(&p);
            g.path(QString::fromLatin1(d), QStringLiteral("#3a6fd8"), QStringLiteral("#203060"), 3, 1);
            g.setPainter(nullptr);
            return img;
        };
        const QImage large = drawn("M20 20H60V50L50 70Q40 80 30 70T25 65C20 60 15 55 20 45ZM70 70L80 70L80 80Z");
        QVERIFY(large != drawn(""));
        QCOMPARE(drawn("M20 20h40v30l-10 20q-10 10 -20 0t-5 -5c-5 -5 -10 -10 -5 -20ZM70 70l10 0l0 10Z"), large);
    }
    // A copy of a copy is worse than the one before. The first one can still pass for the original.
    void copiesOfCopies()
    {
        const auto drawn = [](int times, int dyed) {
            QImage img(200, 200, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::white);
            QPainter p(&img);
            p.setRenderHint(QPainter::Antialiasing);
            Canvas g;
            g.setPainter(&p);
            g.copy(times, dyed);
            g.path(QStringLiteral("M40 40L160 50L150 150L50 160Z"), QStringLiteral("#3a6fd8"), QStringLiteral("#203060"), 3, 1);
            g.oval(80, 90, 16, 16, QStringLiteral("#ffd84d"), QString(), 0, 1);
            g.oval(125, 90, 2, 2, QStringLiteral("#ff0000"), QString(), 0, 1);
            g.setPainter(nullptr);
            return img;
        };
        const auto far = [](const QImage &a, const QImage &b) {
            qint64 sum = 0;
            for (int y = 0; y < a.height(); ++y)
                for (int x = 0; x < a.width(); ++x) {
                    const QColor p = a.pixelColor(x, y), q = b.pixelColor(x, y);
                    sum += std::abs(p.red() - q.red()) + std::abs(p.green() - q.green()) + std::abs(p.blue() - q.blue());
                }
            return sum;
        };
        const QImage original = drawn(0, 0);
        qint64 before = 0;
        for (int times = 1; times <= 5; ++times) {
            const qint64 now = far(original, drawn(times, 0));
            QVERIFY2(now > before, qPrintable(QStringLiteral("%1: %2 after %3").arg(times).arg(now).arg(before)));
            before = now;
            // And then the colors.
            QVERIFY(times == 1 || far(original, drawn(times, 1)) > far(original, drawn(1, 1)));
        }
        // The small red dot gets lost.
        const auto red = [](const QImage &img) {
            int n = 0;
            for (int y = 80; y < 100; ++y)
                for (int x = 115; x < 135; ++x) {
                    const QColor c = img.pixelColor(x, y);
                    n += c.red() > c.blue() + 40 && c.red() > c.green() + 40;
                }
            return n;
        };
        QVERIFY(red(drawn(1, 0)) > 4);
        QCOMPARE(red(drawn(4, 0)), 0);
    }
    // The paper chain wears what Tab wears, and has the user's drawing on it.
    void chainIsDressed_data()
    {
        QTest::addColumn<QString>("fit");
        QTest::addColumn<QString>("drawing");
        QTest::addColumn<bool>("tall");
        // Two lines that stand up above the head.
        QTest::newRow("nothing") << "none" << "" << false;
        QTest::newRow("hats") << "wizard" << "" << true;
        QTest::newRow("crests") << "centurion" << "" << true;
        QTest::newRow("ears") << "none" << "A.AQhIfQhIJY.EQp4fQp4JY" << true;
    }
    void chainIsDressed()
    {
        QFETCH(QString, fit);
        QFETCH(QString, drawing);
        QFETCH(bool, tall);
        Engine e;
        e.call("outfit", {fit});
        if (!drawing.isEmpty())
            e.call("drawing", {drawing, true});
        e.call("start", {1600, 900, 0.3, QStringLiteral("still")});
        e.call("play", {QStringLiteral("twins"), true});
        // They have just come out, and stand in a row while it looks at them.
        int most = 0;
        for (int k = 0; k < 340; ++k) {
            e.advance(16);
            if (k < 250 || k % 10)
                continue;
            QImage img(1000, 260, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::transparent);
            QPainter p(&img);
            p.translate(500 - 60, 240 - Engine::Floor);
            e.paint(&p);
            p.end();
            // How many of them, Tab not counted, are taller than a sheet of paper?
            int n = 0;
            bool in = false;
            for (int x = 0; x < img.width(); ++x) {
                bool there = false;
                for (int y = 240 - 102; y < 240 - 92 && !there; ++y)
                    there = std::abs(x - 500) > 70 && qAlpha(img.pixel(x, y)) > 200;
                n += there && !in;
                in = there;
            }
            most = qMax(most, n);
        }
        if (tall)
            QVERIFY2(most >= 2, qPrintable(QString::number(most)));
        else
            QCOMPARE(most, 0);
    }
    // It has its color with and without clothes on, folded or not, and the line around it goes with that.
    void coloredThroughAndThrough()
    {
        for (const char *clip : {"plane", "frog", "crane", "boat"}) {
            Engine e;
            e.call("outfit", {QStringLiteral("bow")});
            e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
            e.call("play", {QString::fromLatin1(clip)});
            for (int k = 0; k < 400; ++k) {
                e.advance(16);
                QCOMPARE(e.inspect().property(QStringLiteral("paper")).toString(), QStringLiteral("#ffd3e4"));
                QCOMPARE(e.inspect().property(QStringLiteral("rim")).toString(), QStringLiteral("#e07fae"));
            }
        }
    }
    // At the side of the screen it stands still when it does not go anywhere, whatever its arms do.
    void noTremblingAtTheSide()
    {
        QImage img(8, 8, QImage::Format_ARGB32_Premultiplied);
        for (const double side : {0.0, 1.0})
            for (const char *clip : {"dance", "wind", "headstand", "coffee", "strong"}) {
                Engine e;
                e.call("start", {2400, 1300, side, QStringLiteral("still")});
                e.call("play", {QString::fromLatin1(clip)});
                double end = -1, turned = 0;
                int way = 0, turns = 0;
                for (int k = 0; k < 800; ++k) {
                    e.advance(16);
                    QPainter p(&img);
                    e.paint(&p);
                    const double x = e.inspect().property(QStringLiteral("shown")).toNumber();
                    if (end < 0)
                        end = turned = x;
                    if (std::abs(x - end) > 1.5 && (x > end ? 1 : -1) != way) {
                        if (way && std::abs(end - turned) < 45)
                            ++turns;
                        turned = end;
                        way = x > end ? 1 : -1;
                        end = x;
                    } else if (way && (x - end) * way > 0)
                        end = x;
                }
                QVERIFY2(turns <= 6, qPrintable(QStringLiteral("%1: %2").arg(QLatin1String(clip)).arg(turns)));
            }
    }
    // Whatever the storm brings is gone before Tab takes off, on any screen. The cow is the last of it.
    void cowIsFaster()
    {
        for (const int U : {1400, 2400, 4800}) {
            Engine e;
            e.call("start", {U, 1300, 0.5, QStringLiteral("still")});
            e.call("play", {QStringLiteral("gale")});
            int seen = 0, since = 0, most = 0;
            bool gone = false;
            for (int k = 0; k < 800 && !gone; ++k) {
                e.advance(16);
                const int now = int(e.inspect().property(QStringLiteral("who")).toString().count(QLatin1String("Junk")));
                since = now > seen ? 0 : since + 1;
                most += now > seen;
                seen = now;
                if (k > 400 && since > 0 && now == 0)
                    gone = true;
                QVERIFY2(!now || k < 400 || since < 105, qPrintable(QString::number(U)));
            }
            QVERIFY(gone && most >= 5);
        }
    }
    // On the stage of the booklet everything goes on, again and again.
    void stageLoops()
    {
        QTest::failOnWarning(QRegularExpression(QStringLiteral(".*")));
        for (const char *what : {"game-clip", "game-ball", "seek", "draw", "drawn", "wizard", "none", "season", "perform", "visit", "leap", "swing", "perch", "lurk", "frog", "crab", "plane", "twins",
                                 "windows", "floating", "seasons", "remember", "forgetful", "reactions", "still", "quiet", "normal", "lively", "0.45", "0.9", "tidy", "vanity", "quit"}) {
            QImage img(1920, 1020, QImage::Format_ARGB32_Premultiplied);
            Engine e;
            e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
            e.call("menuOpen", {menuData().replace(QStringLiteral("game-clip"), QLatin1String(what)), 0.6});
            for (int k = 0; k < 3600; ++k) {
                e.advance(16);
                if (k % 30 == 0) {
                    QPainter p(&img);
                    e.paint(&p);
                }
            }
            const int times = e.call("menuPlayed").toInt();
            qInfo("%s: %d times in a minute", what, times);
            if (!QByteArrayList{"game-clip", "game-ball", "draw", "quit"}.contains(what))
                QVERIFY2(times >= 2, what);
        }
    }
    // Qt 6.10 drops the assignment in "x => this.a[b] = f(x)". Such functions need braces.
    void noLostAssignments()
    {
        const QRegularExpression risky(QStringLiteral("=>\\s*\\(?\\w+(\\.\\w+|\\[\\w+\\])+\\s*=[^=>]"));
        QVERIFY(risky.isValid());
        for (const char *name : {"paper", "rig", "matter", "clips", "nature", "trust", "paths", "throw", "toy", "flair", "plane", "stage", "origami", "alone", "edges", "games", "days", "acts", "prompt", "beasts", "cloth", "wardrobe", "soul", "gaits", "stories", "tales", "quests", "saloon", "elders", "lab", "voyages", "kitchen", "easel", "sports", "links", "held", "aloft", "look", "wallpaper", "book", "company", "ledges", "fidgets", "puzzles", "plots", "mirror", "touch", "mishaps", "bones", "legion", "agora", "rattled", "myths", "forum", "olympus", "nile", "street", "campus", "barber", "pastimes", "eggs", "feasts", "arrive", "witness", "folk", "deeds", "answers", "tinkers", "pairs", "petting", "knacks", "callers", "doors", "fetches", "sides", "meets", "brain"}) {
            QFile f(QStringLiteral(":/js/%1.js").arg(QLatin1String(name)));
            QVERIFY(f.open(QIODevice::ReadOnly));
            QVERIFY2(!QString::fromUtf8(f.readAll()).contains(risky), name);
        }
    }
    // Two of the same name, and the second one takes the place of the first without a word. That has happened to a cat in a tree.
    void nothingTwice()
    {
        const QRegularExpression entry(QStringLiteral("^([A-Z][A-Z0-9]+)\\.(\\w+) = "), QRegularExpression::MultilineOption);
        QSet<QString> seen;
        for (const QString &name : QDir(QStringLiteral(":/js")).entryList()) {
            QFile f(QStringLiteral(":/js/") + name);
            QVERIFY(f.open(QIODevice::ReadOnly));
            const QString code = QString::fromUtf8(f.readAll());
            for (auto it = entry.globalMatch(code); it.hasNext();) {
                const auto m = it.next();
                const QString key = m.captured(1) + u'.' + m.captured(2);
                QVERIFY2(!seen.contains(key), qPrintable(key + QStringLiteral(" in ") + name));
                seen << key;
            }
        }
        QVERIFY(seen.size() > 200);
    }
    // A picture that is unlike the one before it and just like the one after it is a cut. In these scenes there used to be some:
    // folded animals that flipped, a jump that made Tab narrow at once, a sheet that was a ball and then was not.
    void noCuts()
    {
        const auto small = [](Engine &e) {
            QImage img(320, 320, QImage::Format_ARGB32_Premultiplied);
            img.fill(Qt::transparent);
            QPainter p(&img);
            p.translate(100, 160);
            e.paint(&p);
            p.end();
            QVector<double> v(80 * 80);
            for (int y = 0; y < 320; ++y) {
                const QRgb *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
                for (int x = 0; x < 320; ++x)
                    v[(y / 4) * 80 + x / 4] += qAlpha(line[x]) / (16 * 255.0);
            }
            return v;
        };
        for (const char *clip : {"crane", "plane", "hops", "startled", "happy"}) {
            Engine e;
            e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
            for (int k = 0; k < 40; ++k)
                e.advance(16);
            e.call("play", {QString::fromLatin1(clip)});
            QVector<double> was = small(e);
            double first = 1, second = 1;
            for (int k = 0; k < 320; ++k) {
                e.advance(16);
                const QVector<double> is = small(e);
                double change = 0, all = 0;
                for (qsizetype i = 0; i < is.size(); ++i) {
                    change += std::abs(is[i] - was[i]);
                    all += qMax(is[i], was[i]);
                }
                change = all > 1 ? change / all : 0;
                const bool cut = second > 0.3 && second > 2.6 * (first + 0.02) && second > 2.6 * (change + 0.02);
                QVERIFY2(!cut, qPrintable(QStringLiteral("%1 after %2 ms: %3, %4, %5").arg(QLatin1String(clip)).arg(k * 16).arg(first).arg(second).arg(change)));
                first = second;
                second = change;
                was = is;
            }
        }
    }
    void reallyMoves()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        double far = 0, high = 0, folded = 0;
        for (const char *clip : {"walk", "plane"}) {
            e.call("play", {QString::fromLatin1(clip)});
            const double x = e.state().x;
            for (int k = 0; k < 560; ++k) {
                e.advance(16);
                far = qMax(far, std::abs(e.state().x - x));
                high = qMax(high, -e.state().y);
                folded = qMax(folded, e.inspect().property(QStringLiteral("fold")).toNumber());
            }
        }
        QVERIFY(far > 100);
        QVERIFY(high > 100);
        QCOMPARE(folded, 7.0);
    }
    // Tab climbs onto a window near its edge, is carried along, and falls when the window closes.
    void windows()
    {
        Engine e;
        DesktopInfo d;
        d.area = QSize(1280, 756);
        WindowInfo w{1, QRect(407, 231, 466, 293), false, 407, 873};
        e.call("start", {1422, 840, 0.15, QStringLiteral("still")});
        d.windows = {w};
        e.setWindows(d, 0.9);
        e.call("play", {QStringLiteral("visit")});
        for (int k = 0; k < 1000 && now(e) != QLatin1String("calm"); ++k)
            e.advance(16);
        QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
        const double offset = e.state().x - w.rect.left() / 0.9;
        for (int k = 0; k < 13; ++k) {
            w.rect.translate(18, 6);
            w.from += 18;
            w.to += 18;
            d.windows = {w};
            e.setWindows(d, 0.9);
            for (int i = 0; i < 4; ++i)
                e.advance(16);
            QCOMPARE(now(e), QStringLiteral("ride"));
            QVERIFY(std::abs(e.state().x - w.rect.left() / 0.9 - offset) < 1);
        }
        for (int k = 0; k < 400 && now(e) != QLatin1String("calm"); ++k)
            e.advance(16);
        QCOMPARE(now(e), QStringLiteral("calm"));
        d.windows.clear();
        e.setWindows(d, 0.9);
        QCOMPARE(now(e), QStringLiteral("coyote"));
        for (int k = 0; k < 1500 && now(e) != QLatin1String("calm"); ++k)
            e.advance(16);
        QVERIFY(std::abs(e.state().y) < 0.01);
        QCOMPARE(e.state().floor, 0.0);
    }
    void restsWhenStill()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        for (int k = 0; k < 400; ++k)
            e.advance(16);
        QVERIFY(!e.state().moving);
        QVERIFY(e.state().nextWake < 0);
    }
    // Hours of ordinary life: nothing breaks, Tab is clearly alive, and still for most of the time.
    void longLife()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("normal")});
        double total = 0, moving = 0, way = 0, x = e.state().x, since = 0, longest = 0, first = 0;
        constexpr int Hours = 3;
        while (total < Hours * 3600e3) {
            const bool m = e.state().moving;
            const double dt = m ? 16 : e.state().nextWake;
            QVERIFY(dt >= 0);
            e.advance(qMax(1.0, dt));
            total += qMax(1.0, dt);
            moving += m ? 16 : 0;
            const double step = std::abs(e.state().x - x);
            way += step;
            x = e.state().x;
            since = step > 0 || now(e) == QLatin1String("asleep") ? 0 : since + dt;
            longest = qMax(longest, since);
            if (step > 0 && first == 0)
                first = total;
        }
        qInfo("moving %.1f%% of the time, %.0f units in an hour, first step after %.0f s, on the spot for at most %.0f s", 100 * moving / total, way / Hours, first / 1000, longest / 1000);
        QVERIFY(moving / total > 0.15 && moving / total < 0.5);
        QVERIFY(way / Hours > 6000);
        // The first idea comes after 4 to 9 s. What it was doing just then is finished first.
        QVERIFY(first < 45e3);
    }
    // With a low battery it saves its strength, and that of the computer.
    void savesBattery()
    {
        double moved[2];
        for (const bool low : {false, true}) {
            Engine e;
            e.call("start", {3200, 1700, 0.5, QStringLiteral("normal")});
            e.call("desktop", {QStringLiteral("battery"), low});
            double moving = 0;
            for (double total = 0; total < 3600e3;) {
                const double dt = e.state().moving ? 16 : qMax(1.0, e.state().nextWake);
                moving += e.state().moving ? 16 : 0;
                e.advance(dt);
                total += dt;
            }
            moved[low] = moving;
        }
        qInfo("moving %.0f s in an hour, and %.0f s with a low battery", moved[0] / 1000, moved[1] / 1000);
        QVERIFY(moved[1] < moved[0] * 0.75);
    }
    // An hour of Lively: Tab gets around, rests in between, and a nap ends by itself.
    void lively()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("lively")});
        double total = 0, moving = 0, way = 0, x = e.state().x;
        while (total < 3600e3) {
            const bool m = e.state().moving;
            const double dt = m ? 16 : e.state().nextWake;
            QVERIFY(dt >= 0);
            e.advance(qMax(1.0, dt));
            total += qMax(1.0, dt);
            moving += m ? 16 : 0;
            way += std::abs(e.state().x - x);
            x = e.state().x;
        }
        qInfo("moving %.1f%% of the time, %.0f units in an hour", 100 * moving / total, way);
        QVERIFY(moving / total > 0.15 && moving / total < 0.7);
        QVERIFY(way > 12000);
    }
    void napsEnd()
    {
        for (const char *pace : {"normal", "lively"}) {
            Engine e;
            e.call("start", {3200, 1700, 0.5, QString::fromLatin1(pace)});
            e.call("play", {QStringLiteral("asleep")});
            bool slept = false;
            for (double total = 0; total < 12 * 60e3;) {
                const double dt = e.state().moving ? 16 : e.state().nextWake;
                QVERIFY2(dt >= 0, pace); // never asleep for good
                e.advance(qMax(1.0, dt));
                total += qMax(1.0, dt);
                slept = slept || now(e) == QLatin1String("asleep");
            }
            QVERIFY(slept && now(e) != QLatin1String("asleep"));
        }
    }
    // A window opens: Tab looks, and in Lively goes up there, although it is the active one.
    void newWindow()
    {
        Engine e;
        e.call("start", {1422, 840, 0.15, QStringLiteral("lively")});
        DesktopInfo d;
        d.area = QSize(1280, 756);
        e.setWindows(d, 0.9);
        for (int k = 0; k < 100; ++k)
            e.advance(16);
        QVERIFY(!e.state().moving);
        d.windows = {WindowInfo{1, QRect(407, 231, 466, 293), true, 407, 873}};
        e.setWindows(d, 0.9);
        e.advance(16);
        QVERIFY(e.state().moving); // the look
        int best = 0;
        for (int round = 0; round < 6 && !best; ++round) {
            for (double total = 0; total < 40e3 && !best;) {
                const double dt = e.state().moving ? 16 : e.state().nextWake;
                e.advance(qMax(1.0, dt));
                total += qMax(1.0, dt);
                best = e.inspect().property(QStringLiteral("win")).toInt();
            }
        }
        QCOMPARE(best, 1);
    }
    // The same way of the hand, reported by a slow and by a very fast mouse, swings Tab the same.
    void dragging()
    {
        QList<double> most, ends;
        for (const int reports : {1, 16}) {
            Engine e;
            e.call("start", {3200, 1700, 0.2, QStringLiteral("still")});
            double turn = 0, x = 640;
            for (int k = 0; k < 60; ++k) {
                for (int i = 0; i < reports; ++i)
                    e.call("hold", {x += 16.0 / reports, 400});
                e.advance(16);
                turn = qMax(turn, std::abs(e.inspect().property(QStringLiteral("tilt")).toNumber()));
            }
            most << turn;
            for (int k = 0; k < 200; ++k)
                e.advance(16);
            // Held still it looks around, but it does not swing any more.
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("tilt")).toNumber()) < 2.5);
            ends << e.state().x;
            e.call("drop");
        }
        qInfo("swings up to %.1f degrees", most.first());
        QVERIFY(most.first() > 4 && most.first() < 16);
        QVERIFY(std::abs(most.first() - most.last()) < 0.5);
        QVERIFY(std::abs(ends.first() - 1600) < 1 && std::abs(ends.last() - 1600) < 1);
    }
    // Reading goes on for a while, with long moments in which nothing is drawn, and ends by itself.
    void activitiesLast()
    {
        for (const char *what : {"read", "sit", "coffee", "bubbles", "tune"}) {
            Engine e;
            e.call("start", {3200, 1700, 0.5, QStringLiteral("normal")});
            e.call("play", {QString::fromLatin1(what), true});
            double total = 0, moving = 0;
            while (now(e) == QLatin1String(what)) {
                const bool m = e.state().moving;
                const double dt = m ? 16 : qMax(1.0, e.state().nextWake);
                e.advance(dt);
                total += dt;
                moving += m ? 16 : 0;
                QVERIFY2(total < 330e3, what);
            }
            qInfo("%s: %.0f s, moving %.0f%%", what, total / 1000, 100 * moving / total);
            QVERIFY2(total > 38e3, what);
        }
    }
    // Parkour: up from the panel onto a low window, and across the gap to the next. And when that one disappears in flight,
    // Tab falls and stands up again.
    void parkour()
    {
        Engine e;
        DesktopInfo d;
        d.area = QSize(1280, 756);
        const auto run = [&](int ms) {
            for (int k = 0; k < ms / 16 && now(e) != QLatin1String("calm"); ++k)
                e.advance(16);
        };
        const auto on = [&] {
            return e.inspect().property(QStringLiteral("win")).toInt();
        };
        for (int round = 0; round < 12; ++round) {
            Engine f;
            f.call("start", {1422, 840, 0.1, QStringLiteral("still")});
            d.windows = {WindowInfo{1, QRect(300, 560, 300, 150), false, 300, 600}, WindowInfo{2, QRect(720, 520, 300, 150), false, 720, 1020}};
            f.setWindows(d, 0.9);
            f.call("play", {QStringLiteral("leap")});
            int seen = 0;
            for (int k = 0; k < 2500 && now(f) != QLatin1String("calm"); ++k) {
                f.advance(16);
                seen |= f.inspect().property(QStringLiteral("win")).toInt();
                QVERIFY(std::isfinite(f.state().y));
            }
            QCOMPARE(now(f), QStringLiteral("calm"));
            QVERIFY(seen > 0);
        }
        e.call("start", {1422, 840, 0.1, QStringLiteral("still")});
        e.setWindows(d, 0.9);
        e.call("play", {QStringLiteral("leap")});
        for (int k = 0; k < 2000 && e.state().y > -20; ++k)
            e.advance(16);
        QVERIFY(e.state().y <= -20 && on() == 0); // in the air
        d.windows.clear();
        e.setWindows(d, 0.9);
        run(20000);
        for (int k = 0; k < 200; ++k)
            e.advance(16);
        QCOMPARE(now(e), QStringLiteral("calm"));
        QVERIFY(std::abs(e.state().y) < 0.01);
    }
    // Finding the way: up a side, over another window, off the edge of the screen. Where there is no way it stays, and it does not fly.
    void findsTheWay_data()
    {
        QTest::addColumn<QList<QRect>>("windows"); // the last one is where it should go
        QTest::addColumn<QString>("way"); // how it ends: numbers of the windows it stands on, w: edge of the screen, b: not at all
        QTest::newRow("up the side") << QList<QRect>{{500, 200, 300, 520}} << QStringLiteral("1");
        QTest::newRow("jump for the lower end") << QList<QRect>{{500, 200, 300, 440}} << QStringLiteral("1");
        QTest::newRow("over another window") << QList<QRect>{{380, 560, 300, 190}, {560, 100, 300, 310}} << QStringLiteral("2");
        QTest::newRow("three steps") << QList<QRect>{{300, 600, 260, 150}, {620, 440, 240, 110}, {900, 280, 240, 110}} << QStringLiteral("3");
        QTest::newRow("off the edge of the screen") << QList<QRect>{{200, 150, 300, 200}} << QStringLiteral("1");
        QTest::newRow("hangs high in the middle") << QList<QRect>{{500, 150, 300, 120}} << QStringLiteral("1");
        QTest::newRow("no other way") << QList<QRect>{{560, 100, 260, 40}} << QStringLiteral("b");
    }
    void findsTheWay()
    {
        QFETCH(QList<QRect>, windows);
        QFETCH(QString, way);
        Engine e;
        e.call("start", {1422, 840, 0.35, QStringLiteral("still")});
        DesktopInfo d;
        d.area = QSize(1280, 756);
        int id = 0;
        for (const QRect &r : windows)
            d.windows << WindowInfo{++id, r, false, r.left(), r.left() + r.width()};
        e.setWindows(d, 0.9);
        // It chooses among the windows by itself, so it is asked until it has been on the last one.
        const bool hopeless = way.startsWith(u'b');
        for (int round = 0; round < (hopeless ? 20 : 12); ++round) {
            Engine f;
            f.call("start", {1422, 840, 0.35, QStringLiteral("still")});
            f.setWindows(d, 0.9);
            f.call("play", {QStringLiteral("visit")});
            QString seen;
            const auto note = [&](const QString &s) {
                if (!seen.endsWith(s))
                    seen += s;
            };
            for (int k = 0; k < 6000 && now(f) != QLatin1String("calm"); ++k) {
                f.advance(16);
                const QJSValue i = f.inspect();
                if (i.property(QStringLiteral("prop")).toString() == QLatin1String("balloon"))
                    note(QStringLiteral("b"));
                if (f.state().x < 46 && i.property(QStringLiteral("y")).toNumber() > 60)
                    note(QStringLiteral("w"));
                if (const int w = i.property(QStringLiteral("win")).toInt())
                    note(QString::number(w));
                QVERIFY(std::isfinite(f.state().x) && std::isfinite(f.state().y));
            }
            QCOMPARE(now(f), QStringLiteral("calm"));
            QVERIFY2(!seen.contains(u'b'), qPrintable(seen));
            if (seen.endsWith(QString::number(id))) {
                QVERIFY2(seen.endsWith(way), qPrintable(seen));
                return;
            }
        }
        QVERIFY2(hopeless, "never got there");
    }
    // Any desktop, with windows that come, move and go at any moment: Tab always ends up standing somewhere.
    void anyDesktop()
    {
        QRandomGenerator rnd(7);
        for (int round = 0; round < (qEnvironmentVariableIsSet("TAB_TEST_ALL") ? 60 : 20); ++round) {
            Engine e;
            e.call("start", {1422, 840, rnd.generateDouble(), QStringLiteral("lively")});
            DesktopInfo d;
            d.area = QSize(1280, 756);
            const auto shuffle = [&] {
                d.windows.clear();
                for (int i = rnd.bounded(6); i > 0; --i) {
                    const QRect r(rnd.bounded(-50, 1100), rnd.bounded(0, 700), rnd.bounded(80, 700), rnd.bounded(60, 600));
                    d.windows << WindowInfo{i, r, i == 1, r.left(), r.left() + r.width()};
                }
                e.setWindows(d, 0.9);
            };
            shuffle();
            for (int k = 0; k < 4; ++k) {
                e.call("play", {QStringLiteral("visit")});
                for (int n = rnd.bounded(50, 900); n > 0; --n)
                    e.advance(16);
                shuffle();
            }
            e.call("pace", {QStringLiteral("still")});
            for (int k = 0; k < 4000 && (now(e) != QLatin1String("calm") || e.state().moving); ++k)
                e.advance(16);
            QCOMPARE(now(e), QStringLiteral("calm"));
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("y")).toNumber()) < 0.01);
            QVERIFY(e.state().x >= 0 && e.state().x <= 1422);
        }
    }
    // The paper clip hangs high above a window: Tab climbs up there for it, and off the edge of the screen too.
    void paperClipUpThere()
    {
        for (const bool wall : {false, true}) {
            Engine e;
            e.call("start", {1422, 840, 0.3, QStringLiteral("still")});
            DesktopInfo d;
            d.area = QSize(1280, 756);
            if (!wall)
                d.windows = {WindowInfo{1, QRect(500, 250, 400, 490), true, 500, 900}};
            e.setWindows(d, 0.9);
            const double x = wall ? 130 : 800, y = wall ? 560 : 740;
            e.call("toy", {true, x, y});
            bool up = false;
            for (int k = 0; k < 2500; ++k) {
                e.call("point", {x, y});
                e.advance(16);
                up = up || e.inspect().property(wall ? QStringLiteral("y") : QStringLiteral("win")).toNumber() > (wall ? 250 : 0);
            }
            QVERIFY(up);
            QVERIFY(e.inspect().property(QStringLiteral("caught")).toInt() > 0);
            e.call("toy", {false});
            for (int k = 0; k < 900; ++k)
                e.advance(16);
            QCOMPARE(now(e), QStringLiteral("calm"));
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("y")).toNumber()) < 0.01);
        }
    }
    // On a window, with the paper clip over another one, and a hand that is never quite still: Tab goes there.
    void paperClipOverThere()
    {
        for (const int gap : {100, 420}) {
            for (int n = 0; n < 6; ++n) {
                Engine e;
                e.call("start", {1900, 1100, 0.2, QStringLiteral("still")});
                DesktopInfo d;
                d.area = QSize(1710, 990);
                const int x2 = 500 + gap, top2 = n % 2 ? 420 : 560;
                d.windows = {WindowInfo{1, QRect(150, 500, 350, 400), true, 150, 500}, WindowInfo{2, QRect(x2, top2, 400, 350), false, x2, x2 + 400}};
                e.setWindows(d, 0.9);
                for (int k = 0; k < 60; ++k) {
                    e.advance(16);
                    e.call("hold", {360, 720});
                }
                e.call("drop");
                for (int k = 0; k < 300; ++k)
                    e.advance(16);
                QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
                const double x = (x2 + 200) / 0.9 + 30, y = (990 - top2) / 0.9 + 110;
                e.call("toy", {true, 400, 700});
                int ms = 0;
                for (; ms < 25000; ms += 16) {
                    e.call("point", {x + 35 * std::sin(ms / 170.0), y + 20 * std::sin(ms / 230.0)});
                    e.advance(16);
                    if (e.inspect().property(QStringLiteral("win")).toInt() == 2 && e.inspect().property(QStringLiteral("caught")).toInt())
                        break;
                }
                QVERIFY2(ms < 25000, qPrintable(QStringLiteral("gap %1, round %2").arg(gap).arg(n)));
            }
        }
    }
    // Only the sides that one can see are climbed. The upper corner alone is not enough, and it lets go when something comes
    // in front of it.
    void climbsOnlyWhatIsThere()
    {
        const auto show = [](Engine &e, const QByteArray &wins) {
            DesktopInfo d;
            QVERIFY(parseDesktop(R"({"v":4,"area":[1280,756],"wins":[)" + wins + R"(],"full":false,"lift":0})", &d));
            e.setWindows(d, 0.9);
        };
        const auto side = [](Engine &e) { return e.inspect().property(QStringLiteral("side")).toInt(); };
        // The one behind sticks out at the top. Its sides are covered below that.
        const QByteArray behind = "[1,400,240,500,516,0]", front = ",[2,300,420,700,336,0]";
        int climbed = 0;
        for (int n = 0; n < 24; ++n) {
            Engine e;
            e.call("start", {1422, 840, 0.1 + 0.8 * (n % 2), QStringLiteral("still")});
            const bool covered = n % 3 != 0;
            show(e, covered ? behind + front : behind);
            e.call("play", {QStringLiteral("visit")});
            for (int k = 0; k < 900; ++k) {
                e.advance(16);
                if (!side(e))
                    continue;
                ++climbed;
                const double up = e.inspect().property(QStringLiteral("up")).toNumber() + e.inspect().property(QStringLiteral("fl")).toNumber();
                QVERIFY2(!covered || e.inspect().property(QStringLiteral("x")).toNumber() < 340 || e.inspect().property(QStringLiteral("x")).toNumber() > 1100 || up > 340, qPrintable(QString::number(up)));
                if (!covered && up > 150 && up < 330) {
                    show(e, behind + front);
                    QCOMPARE(side(e), 0);
                    break;
                }
            }
        }
        QVERIFY(climbed > 0);
    }
    // At the edge of the screen it climbs right at that edge, whatever it wears and in whatever way. Only when it leaps does it
    // let go of it for a moment.
    void rightAtTheEdge()
    {
        for (const char *outfit : {"none", "cowboy", "detective", "pirate", "astronaut", "ninja", "bow", "hero", "chef", "coder", "wizard", "grandpa", "grandma", "economist", "professor", "centurion", "caesar", "socrates", "zeus", "pharaoh"}) {
            for (const bool right : {false, true}) {
                Engine e;
                e.call("time", {12, 5, 12});
                e.call("seasons", {false});
                if (qstrcmp(outfit, "none"))
                    e.call("outfit", {QString::fromLatin1(outfit)});
                e.call("start", {1600, 900, right ? 0.95 : 0.05, QStringLiteral("still")});
                QImage img(300, 300, QImage::Format_ARGB32_Premultiplied);
                const auto frame = [&] {
                    e.advance(16);
                    QPainter p(&img);
                    e.paint(&p);
                };
                for (int t = 0; t < 1500; t += 16)
                    frame();
                e.call("play", {QStringLiteral("climb")});
                int held = 0, off = 0;
                for (int t = 0; t < 8000; t += 16) {
                    frame();
                    const QJSValue k = e.inspect();
                    if (k.property(QStringLiteral("clings")).toNumber() < 0.99)
                        continue;
                    const QJSValue flank = k.property(QStringLiteral("flank"));
                    const double x = k.property(QStringLiteral("shown")).toNumber();
                    const double gap = right ? 1600 - x - flank.property(1).toNumber() : x - flank.property(0).toNumber();
                    ++held;
                    off += std::abs(gap) > 1.5;
                    // A wide skirt has some room between itself and the paper.
                    QVERIFY2(gap < (qstrcmp(outfit, "bow") ? 15 : 38) && gap > -6, qPrintable(QStringLiteral("%1 %2: %3").arg(QLatin1String(outfit)).arg(right).arg(gap)));
                }
                QVERIFY(held > 100);
                QVERIFY2(off < held / 3, qPrintable(QStringLiteral("%1 %2: %3 of %4").arg(QLatin1String(outfit)).arg(right).arg(off).arg(held)));
            }
        }
    }
    // A window that something has come in front of while Tab was on its way to it is not climbed, whatever that is: a window that
    // fills the screen, or a dialog. And least of all one that has been closed meanwhile.
    void coveredOnTheWay()
    {
        const QByteArray low = "[1,500,240,420,516,0]";
        int climbed = 0;
        for (int n = 0; n < 72; ++n) {
            Engine e;
            e.call("start", {1422, 840, 0.1 + 0.8 * (n % 2), QStringLiteral("still")});
            const auto show = [&](const QByteArray &wins) {
                DesktopInfo d;
                QVERIFY(parseDesktop(R"({"v":4,"area":[1280,756],"wins":[)" + wins + R"(],"full":false,"lift":0})", &d));
                e.setWindows(d, 0.9);
            };
            const auto side = [&] { return e.inspect().property(QStringLiteral("side")).toInt(); };
            const auto high = [&] { return e.inspect().property(QStringLiteral("y")).toNumber(); };
            show(low);
            e.call("play", {n % 4 < 2 ? QStringLiteral("perch") : QStringLiteral("visit")});
            // 0: never. Otherwise after so long.
            const int at = n % 12 ? (n % 48) * 70 : 0;
            double most = 0;
            for (int ms = 0; ms < 9000; ms += 16) {
                e.advance(16);
                if (at && ms >= at && ms < at + 16) {
                    show(n >= 48 ? QByteArray() : low + (n % 3 ? ",[2,0,0,1280,756,1]" : ",[2,440,200,540,556,2]"));
                    most = qMax(0.0, high()) + 40;
                }
                climbed += !at && side();
                QVERIFY2(!at || ms < at || !side(), qPrintable(QString::number(n)));
                QVERIFY2(!at || ms < at || high() < most, qPrintable(QStringLiteral("%1: it is up at %2").arg(n).arg(high())));
            }
            QVERIFY(!at || e.state().y > -2);
        }
        QVERIFY(climbed > 0);
    }
    // Covered windows do not carry: Tab falls, and fast. It overlooks that a window has been closed, but not that there is another one in front of its nose. But
    // while a part of the top under it is visible, it stays.
    void coveredWindow()
    {
        const QByteArray low = "[1,400,300,480,200,0]";
        for (int n = 0; n < 12; ++n) {
            Engine e;
            e.call("start", {1422, 840, 0.5, QStringLiteral("still")});
            const auto show = [&](const QByteArray &wins) {
                DesktopInfo d;
                QVERIFY(parseDesktop(R"({"v":4,"area":[1280,756],"wins":[)" + wins + R"(],"full":false,"lift":0})", &d));
                e.setWindows(d, 0.9);
            };
            const auto rest = [&](int ms) {
                for (int k = 0; k < ms / 16; ++k)
                    e.advance(16);
            };
            show(low);
            e.call("hold", {700, 700});
            rest(600);
            e.call("drop");
            rest(5000);
            QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
            // The wider visible part is on the right, Tab stands on the left one.
            const int px = int(e.state().x * 0.9);
            show(low + "," + QByteArray("[2,") + QByteArray::number(px + 40) + ",250,60,200,1]");
            rest(1000);
            QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
            show(low + ",[2,350,200,600,500,1]");
            const double up = -e.state().y;
            QVERIFY(up > 300);
            rest(700);
            QVERIFY2(-e.state().y < up - 60, qPrintable(QStringLiteral("it still stands at %1").arg(-e.state().y)));
            int ms = 700;
            for (; ms < 6000 && (e.state().y < -1 || now(e) == QLatin1String("calm")); ms += 16)
                e.advance(16);
            QVERIFY2(ms < 3600, qPrintable(QString::number(ms)));
            QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 0);
        }
    }
    // The game: Tab runs after the paper clip, catches it when it hangs within reach, and stands still again afterwards.
    void paperClip()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.2, QStringLiteral("still")});
        const double x = e.state().x;
        e.call("toy", {true, x, 400});
        for (int k = 0; k < 400; ++k) {
            e.call("point", {x + qMin(1200.0, k * 8.0), 160});
            e.advance(16);
        }
        QCOMPARE(now(e), QStringLiteral("toy"));
        // Now and then it trips on the way, or stops to marvel. Then it needs a moment longer.
        for (int k = 0; k < 400 && std::abs(e.state().x - (x + 1170)) >= 120; ++k)
            e.advance(16);
        QVERIFY2(std::abs(e.state().x - (x + 1170)) < 120, qPrintable(QString::number(e.state().x - x) + now(e)));
        for (int k = 0; k < 900; ++k)
            e.advance(16);
        const int caught = e.inspect().property(QStringLiteral("caught")).toInt();
        qInfo("caught %d times", caught);
        QVERIFY(caught >= 1);
        e.call("toy", {false});
        for (int k = 0; k < 400; ++k)
            e.advance(16);
        QCOMPARE(now(e), QStringLiteral("calm"));
        QVERIFY(!e.state().moving);
        QCOMPARE(e.state().y, 0.0);
    }
    // Nobody is there for hours: it goes on sleeping and breathing, whatever the setting.
    void keepsBreathing()
    {
        for (const char *pace : {"still", "normal", "lively"}) {
            Engine e;
            e.call("start", {3200, 1700, 0.5, QString::fromLatin1(pace)});
            e.call("desktop", {QStringLiteral("away"), true});
            double total = 0, moving = 0, quiet = 0, longest = 0;
            while (total < 1500e3) {
                const bool m = e.state().moving;
                const double dt = m ? 16 : e.state().nextWake;
                QVERIFY2(dt >= 0, pace);
                e.advance(qMax(1.0, dt));
                total += qMax(1.0, dt);
                moving += m ? 16 : 0;
                quiet = m ? 0 : quiet + dt;
                longest = qMax(longest, quiet);
            }
            qInfo("%s: moving %.0f%%, quiet for at most %.0f s", pace, 100 * moving / total, longest / 1000);
            QCOMPARE(now(e), QStringLiteral("asleep"));
            QVERIFY(longest < 21000);
            e.call("desktop", {QStringLiteral("away"), false});
            // It may take its time, but not for ever.
            for (int k = 0; k < 2600 && now(e) == QLatin1String("asleep"); ++k)
                e.advance(16);
            QVERIFY(now(e) != QLatin1String("asleep"));
        }
    }
    // Dust lies on the panel or on the top of the window, between its ends, and nowhere else.
    void dustHasGround()
    {
        DesktopInfo d;
        d.area = QSize(1280, 756);
        d.windows = {WindowInfo{1, QRect(500, 300, 300, 440), false, 500, 800}};
        int seen = 0;
        for (int round = 0; round < 40; ++round) {
            Engine e;
            e.call("start", {1422, 840, 0.2, QStringLiteral("still")});
            e.setWindows(d, 0.9);
            e.call("play", {round % 2 ? QStringLiteral("visit") : QStringLiteral("leap")});
            for (int k = 0; k < 1500 && now(e) != QLatin1String("calm"); ++k) {
                e.advance(16);
                const QJSValue dust = e.inspect().property(QStringLiteral("dust"));
                for (int i = 0; i < dust.property(QStringLiteral("length")).toInt(); ++i) {
                    const double x = dust.property(i).property(0).toNumber() * 0.9, y = dust.property(i).property(1).toNumber() * 0.9;
                    const bool panel = std::abs(y) < 1, top = std::abs(y - 456) < 1 && x > 500 && x < 800;
                    QVERIFY2(panel || top, qPrintable(QStringLiteral("%1 %2").arg(x).arg(y)));
                    seen += top;
                }
            }
        }
        QVERIFY(seen > 0);
    }
    // In the air and at an edge all of Tab can be seen: what is below its feet is not hidden before the panel.
    void notCutOff()
    {
        Engine e;
        e.call("start", {1422, 840, 0.45, QStringLiteral("still")});
        DesktopInfo d;
        d.area = QSize(1280, 756);
        d.windows = {WindowInfo{1, QRect(400, 250, 300, 250), false, 400, 700}, WindowInfo{2, QRect(780, 420, 300, 250), false, 780, 1080}};
        e.setWindows(d, 0.9);
        e.call("hold", {620, 700});
        for (int k = 0; k < 40; ++k)
            e.advance(16);
        e.call("drop");
        for (int k = 0; k < 400; ++k)
            e.advance(16);
        QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
        QVERIFY(e.state().floor > 500); // standing: the title bar may hide it
        e.call("play", {QStringLiteral("leap")});
        bool below = false, there = false;
        for (int k = 0; k < 1500 && now(e) != QLatin1String("calm"); ++k) {
            e.advance(16);
            const double up = -e.state().y, y = e.inspect().property(QStringLiteral("y")).toNumber();
            if (y < -5) {
                below = true;
                QVERIFY(e.state().floor < up - 100);
            }
            there = there || e.inspect().property(QStringLiteral("win")).toInt() == 2; // it may jump back
        }
        QVERIFY(below);
        QVERIFY(there);
    }
    // The panel rises: Tab rises with it, on the ground and only there.
    void floatingPanel()
    {
        Engine e;
        e.call("lift", {10});
        e.call("start", {1422, 840, 0.5, QStringLiteral("still")});
        const auto rest = [&] {
            for (int k = 0; k < 300; ++k)
                e.advance(16);
        };
        rest();
        QVERIFY(!e.state().moving);
        QCOMPARE(e.state().floor, 10.0);
        QCOMPARE(e.state().y, -10.0);
        e.call("lift", {0});
        e.advance(16);
        QVERIFY(e.state().floor > 0 && e.state().floor < 10); // smoothly
        rest();
        QCOMPARE(e.state().floor, 0.0);
        e.call("lift", {10});
        rest();
        DesktopInfo d;
        d.area = QSize(1280, 756);
        d.windows = {WindowInfo{1, QRect(407, 231, 466, 293), false, 407, 873}};
        e.setWindows(d, 0.9);
        e.call("hold", {600, 700});
        e.call("drop");
        rest();
        QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
        const double top = e.state().floor;
        e.call("lift", {0});
        rest();
        QCOMPARE(e.state().floor, top);
        e.call("lift", {10});
        d.windows.clear();
        e.setWindows(d, 0.9);
        rest();
        rest();
        QCOMPARE(e.state().floor, 10.0);
        QCOMPARE(e.state().y, -10.0);
    }
    // Thrown: it flies, stays on the screen, comes to rest, and not where it was let go. Let go at rest it is only dropped.
    void thrown()
    {
        int walls = 0;
        for (int n = 0; n < 24; ++n) {
            Engine e;
            e.call("start", {2000, 1100, 0.5, QStringLiteral("still")});
            DesktopInfo d;
            d.area = QSize(1800, 990);
            d.windows = {WindowInfo{1, QRect(600, 500, 500, 300), false, 600, 1100}};
            e.setWindows(d, 0.9);
            const double vx = (n % 2 ? 1 : -1) * (n % 3 ? 2200 : 700), vy = n % 4 < 2 ? 900 : 100;
            for (int k = 0; k < 8; ++k) {
                e.advance(16);
                e.call("hold", {1000 + vx * 0.016 * k, 500 + vy * 0.016 * k});
            }
            e.call("drop");
            QCOMPARE(e.inspect().property(QStringLiteral("now")).toString(), QStringLiteral("thrown"));
            double far = 0;
            bool rested = false;
            for (int k = 0; k < 1500 && !rested; ++k) {
                e.advance(16);
                const double x = e.state().x;
                QVERIFY2(x > 0 && x < 2000, qPrintable(QString::number(x)));
                far = std::max(far, std::abs(x - 1000));
                walls += x < 40 || x > 1960;
                rested = e.inspect().property(QStringLiteral("now")).toString() == QLatin1String("calm");
            }
            QVERIFY(rested);
            QVERIFY(far > 150);
            for (int k = 0; k < 120; ++k)
                e.advance(16);
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("y")).toNumber()) < 1);
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("spin")).toNumber()) < 1);
        }
        QVERIFY(walls > 0);
        {
            // Straight up above a window: it comes down on it.
            Engine e;
            e.call("start", {2000, 1100, 0.5, QStringLiteral("still")});
            DesktopInfo d;
            d.area = QSize(1800, 990);
            d.windows = {WindowInfo{1, QRect(600, 600, 500, 300), false, 600, 1100}};
            e.setWindows(d, 0.9);
            for (int k = -40; k < 8; ++k) {
                e.advance(16);
                e.call("hold", {940, 600 + 11 * std::max(k, 0)});
            }
            e.call("drop");
            QCOMPARE(e.inspect().property(QStringLiteral("now")).toString(), QStringLiteral("thrown"));
            for (int k = 0; k < 150; ++k)
                e.advance(16);
            QCOMPARE(e.inspect().property(QStringLiteral("win")).toInt(), 1);
        }
        Engine e;
        e.call("start", {2000, 1100, 0.5, QStringLiteral("still")});
        for (int k = 0; k < 30; ++k) {
            e.advance(16);
            e.call("hold", {1000, 500});
        }
        e.call("drop");
        QVERIFY(e.inspect().property(QStringLiteral("now")).toString() != QLatin1String("thrown"));
    }
    // However hard it is thrown, nothing of it is ever drawn beyond the sides and the top. It is squashed against them.
    void neverLeavesTheScreen()
    {
        const int U = 1000, H = 700;
        int held = 0;
        for (int n = 0; n < 16; ++n) {
            Engine e;
            e.call("start", {U, H, 0.5, QStringLiteral("still")});
            const double vx = (n % 2 ? 1 : -1) * (500 + 130 * n), vy = n % 5 * 400;
            for (int k = -40; k < 6; ++k) {
                e.advance(16);
                e.call("hold", {500 + vx * 0.016 * std::max(k, 0), 300 + vy * 0.016 * std::max(k, 0)});
            }
            e.call("drop");
            QCOMPARE(now(e), QStringLiteral("thrown"));
            double lastX = 0;
            for (int k = 0; k < 260 && now(e) == QLatin1String("thrown"); ++k) {
                e.advance(16);
                held += std::abs(e.state().x - lastX) < 0.01 && e.state().x < 45;
                lastX = e.state().x;
                // A margin of 100 around the screen has to stay empty.
                QImage image(U + 200, H + 200, QImage::Format_ARGB32_Premultiplied);
                image.fill(Qt::transparent);
                QPainter p(&image);
                p.translate(100 + e.state().x - 60, 100 + H + e.state().y - 110);
                e.paint(&p);
                p.end();
                for (int y = 0; y < H + 100; ++y) {
                    const auto *line = reinterpret_cast<const QRgb *>(image.constScanLine(y));
                    for (int x = 0; x < image.width(); ++x) {
                        const bool out = x < 97 || x > U + 103 || y < 97; // a rim of 3 for the outline
                        if (out && qAlpha(line[x]))
                            QFAIL(qPrintable(QStringLiteral("throw %1, frame %2: %3, %4").arg(n).arg(k).arg(x - 100).arg(y - 100)));
                        if (!out && x > 104 && x < U + 95)
                            x = U + 95;
                    }
                }
            }
        }
        QVERIFY(held > 50);
    }
    // When it is squashed against the side it touches the side, and does not stick to the air in front of it.
    void sticksToTheSide()
    {
        const int U = 1400, H = 800;
        int stuck = 0, most = 0;
        for (int n = 0; n < 16; ++n) {
            Engine e;
            e.call("start", {U, H, 0.5, QStringLiteral("still")});
            const double vx = (n % 2 ? 1 : -1) * (900 + 130 * n);
            for (int k = -40; k < 6; ++k) {
                e.advance(16);
                e.call("hold", {700 + vx * 0.016 * std::max(k, 0), 400 + 12.0 * std::max(k, 0)});
            }
            e.call("drop");
            int inside = 0;
            for (int k = 0; k < 260; ++k) {
                e.advance(16);
                QImage image(U, H, QImage::Format_ARGB32_Premultiplied);
                image.fill(Qt::transparent);
                QPainter p(&image);
                p.translate(e.state().x - 60, H + e.state().y - 110);
                e.paint(&p);
                p.end();
                inside = e.inspect().property(QStringLiteral("flight")).toString() == QLatin1String("splat") ? inside + 1 : 0;
                if (inside < 20 || inside > 40)
                    continue; // it has come to a halt, and does not slide down yet
                int gap = U;
                for (int y = 0; y < H; ++y) {
                    const auto *line = reinterpret_cast<const QRgb *>(image.constScanLine(y));
                    for (int x = 0; x < gap; ++x)
                        if (qAlpha(line[n % 2 ? U - 1 - x : x]) > 128)
                            gap = x;
                }
                ++stuck;
                most = std::max(most, gap);
            }
        }
        qInfo("stuck %d, gap %d", stuck, most);
        QVERIFY(stuck > 100);
        QVERIFY2(most <= 3, qPrintable(QString::number(most)));
    }
    // It is only squashed flat when it comes from high up, and upright.
    void squashedOnlyFromHighUp()
    {
        int flat = 0, other = 0;
        for (int n = 0; n < 120; ++n) {
            Engine e;
            e.call("start", {2000, 1300, 0.5, QStringLiteral("still")});
            const bool high = n % 2;
            for (int k = 0; k < 50; ++k) {
                e.advance(16);
                e.call("hold", {1000, high ? 900 : 350});
            }
            e.call("drop");
            double least = 1, angle = 0;
            for (int k = 0; k < 160 && now(e) != QLatin1String("calm"); ++k) {
                e.advance(16);
                const QJSValue i = e.inspect();
                if (i.property(QStringLiteral("sy")).toNumber() < least) {
                    least = i.property(QStringLiteral("sy")).toNumber();
                    angle = std::abs(std::remainder(i.property(QStringLiteral("spin")).toNumber(), 360));
                }
            }
            if (least < 0.4) {
                QVERIFY(high);
                QVERIFY2(angle < 25, qPrintable(QString::number(angle)));
                ++flat;
            } else if (high)
                ++other;
        }
        QVERIFY(flat > 5);
        QVERIFY(other > 15);
    }
    // Asleep: touched, it is terrified. An abrupt movement nearby only wakes it.
    void sleepIsDisturbed()
    {
        const auto is = [](Engine &e) {
            return e.inspect().property(QStringLiteral("now")).toString();
        };
        for (const bool touched : {true, false}) {
            Engine e;
            QList<bool> told;
            connect(&e, &Engine::sleepingChanged, this, [&](bool on) {
                told << on;
            });
            e.call("start", {2000, 1100, 0.5, QStringLiteral("normal")});
            e.call("watched", {true});
            e.call("stir");
            QCOMPARE(is(e), QStringLiteral("calm"));
            e.call("desktop", {QStringLiteral("away"), true});
            for (int k = 0; k < 400; ++k)
                e.advance(16);
            QCOMPARE(is(e), QStringLiteral("asleep"));
            QCOMPARE(told, QList<bool>{true});
            // Somebody is back, and it sleeps on.
            e.call("desktop", {QStringLiteral("away"), false});
            for (int k = 0; k < 600; ++k)
                e.advance(16);
            QCOMPARE(is(e), QStringLiteral("asleep"));
            if (touched)
                e.call("hover", {e.state().x, 40});
            else
                e.call("stir");
            QCOMPARE(is(e), touched ? QStringLiteral("terror") : QStringLiteral("wake"));
            QCOMPARE(told, (QList<bool>{true, false}));
            for (int k = 0; k < 900 && is(e) != QLatin1String("calm"); ++k)
                e.advance(16);
            QCOMPARE(is(e), QStringLiteral("calm"));
            // Frightened, it is on its guard for a minute and does nothing else. Then that is over.
            QSet<QString> seen;
            for (int k = 0; k < 2800; ++k) {
                e.advance(16);
                seen << is(e);
            }
            QCOMPARE(seen.contains(QStringLiteral("guard")), touched);
            if (touched) {
                QCOMPARE(seen.size(), 2);
                for (int k = 0; k < 2500; ++k)
                    e.advance(16);
                seen.clear();
                for (int k = 0; k < 2000; ++k) {
                    e.advance(16);
                    seen << is(e);
                }
                QVERIFY(!seen.contains(QStringLiteral("guard")));
            }
        }
        // Nothing disturbs it: it wakes up by itself.
        Engine e;
        e.call("start", {2000, 1100, 0.5, QStringLiteral("normal")});
        e.call("desktop", {QStringLiteral("away"), true});
        e.advance(5000);
        e.call("desktop", {QStringLiteral("away"), false});
        for (int k = 0; k < 3000 && is(e) == QLatin1String("asleep"); ++k)
            e.advance(16);
        QVERIFY(is(e) != QLatin1String("asleep"));
    }
    // Windows that are pushed beyond the edges of the screen do not take Tab with them.
    void staysOnScreen()
    {
        QRandomGenerator dice(5);
        for (int round = 0; round < 6; ++round) {
            Engine e;
            e.call("start", {2100, 1100, 0.5, QStringLiteral("lively")});
            DesktopInfo d;
            d.area = QSize(1890, 990);
            for (int i = 1; i < 5; ++i) {
                const int x = dice.bounded(-400, 1700), w = dice.bounded(200, 800), y = dice.bounded(60, 800);
                d.windows << WindowInfo{i, QRect(x, y, w, 300), i == 1, x, x + w};
            }
            for (int t = 0, next = 0; t < 400000; t += 33) {
                if (t >= next) {
                    next = t + dice.bounded(500, 8000);
                    auto &w = d.windows[dice.bounded(4)];
                    const int dx = dice.bounded(-150, 150);
                    w.rect.translate(dx, 0);
                    w.from += dx;
                    w.to += dx;
                    e.setWindows(d, 0.9);
                }
                e.advance(33);
                QVERIFY2(e.state().x >= -14.5 && e.state().x <= 2114.5, qPrintable(QString::number(e.state().x)));
            }
        }
    }
    // Whatever it does next to the sides of the screen, all of the paper stays on it.
    void allOfItIsVisible()
    {
        const int U = 1600;
        for (const double side : {0.0, 1.0}) {
            for (const char *name : {"around", "walk", "dance", "headstand", "taffy", "plane", "ride", "sit", "curious", "inchworm", "moonwalk", "hops", "pirouette"}) {
                Engine e;
                e.call("start", {U, 900, side, QStringLiteral("still")});
                e.call("play", {QString::fromLatin1(name)});
                for (int k = 0; k < 500; ++k) {
                    e.advance(16);
                    if (k % 4)
                        continue;
                    // The side of the screen is in the middle of the picture.
                    QImage image(400, 500, QImage::Format_ARGB32_Premultiplied);
                    image.fill(Qt::transparent);
                    QPainter p(&image);
                    p.translate(200 + e.state().x - 60 - (side > 0 ? U : 0), 450 + e.state().y - 110);
                    e.paint(&p);
                    p.end();
                    for (int y = 0; y < 500; ++y) {
                        const auto *line = reinterpret_cast<const QRgb *>(image.constScanLine(y));
                        for (int x = side > 0 ? 202 : 0; x < (side > 0 ? 400 : 198); ++x) {
                            if (line[x] == 0xffffffff)
                                QFAIL(qPrintable(QStringLiteral("%1, frame %2, %3").arg(QLatin1String(name)).arg(k).arg(x - 200)));
                        }
                    }
                }
            }
        }
    }
    // Taken hold of in the middle of a jump it does not move from one frame to the next.
    void takenInMidAir()
    {
        for (const char *name : {"happy", "terror", "backflip", "hops"}) {
            for (int at = 15; at < 330; at += 9) {
                Engine e;
                e.call("start", {1422, 840, 0.5, QStringLiteral("still")});
                e.call("play", {QString::fromLatin1(name)});
                for (int k = 0; k < at; ++k)
                    e.advance(16);
                const double x = e.state().x, y = e.state().y;
                e.call("hold", {x, 74 - y});
                e.advance(16);
                QVERIFY2(std::abs(e.state().y - y) < 16, qPrintable(QStringLiteral("%1 %2: %3").arg(QLatin1String(name)).arg(at).arg(e.state().y - y)));
            }
        }
    }
    // What it holds is thrown away when the paper clip turns up, ends somehow, and the game goes on.
    void letsGoOfThings()
    {
        for (const char *name : {"read", "coffee", "balloon", "umbrella", "workout", "boat", "ball", "cool"}) {
            for (int n = 0; n < 12; ++n) {
                Engine e;
                e.call("start", {1422, 840, 0.5, QStringLiteral("still")});
                e.call("play", {QString::fromLatin1(name), true});
                for (int k = 0; k < 60 + 25 * n; ++k)
                    e.advance(16);
                e.call("toy", {true, 740, 150});
                for (int k = 0; k < 900; ++k) {
                    e.call("point", {740, 150});
                    e.advance(16);
                }
                QVERIFY(e.inspect().property(QStringLiteral("prop")).toString().isEmpty());
                QVERIFY2(e.inspect().property(QStringLiteral("caught")).toInt() > 0, name);
                e.call("toy", {false});
                for (int k = 0; k < 900; ++k)
                    e.advance(16);
                QVERIFY(!e.state().moving);
            }
        }
    }
    // The plane stays on the screen, never stands still in the air, and comes down again.
    void planeFlies()
    {
        for (int n = 0; n < 16; ++n) {
            Engine e;
            e.call("start", {n % 2 ? 1500 : 3000, n % 3 ? 900 : 1700, n % 4 / 3.0, QStringLiteral("still")});
            DesktopInfo d;
            d.area = QSize(1350, 810);
            if (n > 7)
                d.windows = {WindowInfo{1, QRect(500, 400, 400, 300), false, 500, 900}};
            e.setWindows(d, 0.9);
            e.call("play", {QStringLiteral("plane")});
            int ms = 0;
            double highest = 0;
            for (; ms < 45000 && now(e) != QLatin1String("calm"); ms += 16) {
                e.advance(16);
                QVERIFY(e.state().x > 40 && e.state().x < (n % 2 ? 1500 : 3000) - 40);
                QVERIFY(-e.state().y < (n % 3 ? 900 : 1700));
                highest = std::max(highest, -e.state().y);
            }
            qInfo("%d ms, %.0f high", ms, highest);
            QVERIFY(ms < 45000);
            QVERIFY(highest > 150);
            for (int k = 0; k < 100; ++k)
                e.advance(16);
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("y")).toNumber()) < 0.1);
            QVERIFY(std::abs(e.inspect().property(QStringLiteral("spin")).toNumber()) < 0.1);
        }
    }
    // A window behind another one: the parts of its upper edge that can be seen are places to stand on, all of them, and
    // of its sides it needs only a piece.
    void behindOthers()
    {
        DesktopInfo d;
        QVERIFY(parseDesktop(R"({"v":4,"area":[1280,756],"wins":[[1,300,300,700,400,0],[2,370,200,560,500,1]],"full":false,"lift":0})", &d));
        QCOMPARE(d.windows[0].parts.size(), 4);
        QSet<int> sides;
        int perched = 0;
        for (int n = 0; n < 40; ++n) {
            Engine e;
            e.call("start", {1422, 840, n % 2 ? 0.05 : 0.95, QStringLiteral("still")});
            e.setWindows(d, 0.9);
            e.call("play", {n % 4 < 2 ? QStringLiteral("visit") : QStringLiteral("perch")});
            double up = 0;
            for (int k = 0; k < 2500 && now(e) != QLatin1String("calm"); ++k) {
                e.advance(16);
                up = std::max(up, e.inspect().property(QStringLiteral("y")).toNumber());
            }
            QCOMPARE(now(e), QStringLiteral("calm"));
            if (n % 4 < 2 && e.inspect().property(QStringLiteral("win")).toInt() == 1)
                sides << (e.state().x * 0.9 < 640 ? 1 : 2);
            perched += n % 4 >= 2 && up > 150;
        }
        QCOMPARE(sides.size(), 2);
        QVERIFY(perched > 15);
    }
    void onlyKnownReactions()
    {
        Engine e;
        e.call("start", {3200, 1700, 0.5, QStringLiteral("still")});
        QVERIFY(e.call("react", {QStringLiteral("done")}).toBool());
        QVERIFY(!e.call("react", {QStringLiteral("constructor")}).toBool());
        QVERIFY(!e.call("react", {QStringLiteral("plane")}).toBool());
    }
};
QTEST_MAIN(TestClips)
#include "test_clips.moc"
