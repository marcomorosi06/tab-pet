// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How Tab gets here when it is started. Whatever way it takes, and whoever comes between, in the end it stands where it stood
// the last time, all of it, with nothing left lying around.
#include "engine.h"

#include <QImage>
#include <QPainter>
#include <QRegularExpression>
#include <QSignalSpy>
#include <QTest>
#include <cmath>

class TestArrive : public QObject
{
    Q_OBJECT
    int m_n = 0;
    bool skips(int one) { return m_n++ % one && !qEnvironmentVariableIsSet("TAB_TEST_ALL"); }
    double number(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)).toNumber(); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    void start(Engine &e, double at, const QString &outfit = {}, int width = 1600, int height = 900, int bond = 30)
    {
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {bond});
        if (!outfit.isEmpty())
            e.call("outfit", {outfit});
        e.call("start", {width, height, at, QStringLiteral("still")});
        e.call("unseen");
    }
    void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    bool waitForCalm(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16) {
            if (now(e) == QLatin1String("calm"))
                return true;
            e.advance(16);
        }
        return false;
    }
    // How much of the picture above the edge of the panel is painted.
    int seen(Engine &e)
    {
        QImage img(300, 260, QImage::Format_ARGB32_Premultiplied);
        img.fill(Qt::transparent);
        QPainter p(&img);
        p.translate(90, 150 + e.state().y);
        e.paint(&p);
        p.end();
        int n = 0;
        for (int y = 0; y < 258; ++y) {
            const auto *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
            for (int x = 0; x < img.width(); ++x)
                n += qAlpha(line[x]) > 60;
        }
        return n;
    }
    QByteArray wrong(Engine &e, double x)
    {
        if (now(e) != QLatin1String("calm"))
            return "still busy: " + now(e).toLatin1();
        if (std::abs(number(e, "x") - x) > 30)
            return "at " + QByteArray::number(number(e, "x")) + " and not at " + QByteArray::number(x);
        for (const char *what : {"y", "h", "spin", "turn", "tilt", "actors"}) {
            if (std::abs(number(e, what)) > 0.05)
                return QByteArray(what) + " " + QByteArray::number(number(e, what));
        }
        if (seen(e) < 2500)
            return "hardly anything of it is to be seen: " + QByteArray::number(seen(e));
        return {};
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    void everyWay_data()
    {
        QTest::addColumn<QString>("way");
        for (const char *way : {"peeks", "tossed", "printed", "floats", "comesflies", "comessails", "born"})
            QTest::newRow(way) << QString::fromLatin1(way);
    }
    void everyWay()
    {
        QFETCH(QString, way);
        for (const char *outfit : {"", "cowboy", "bow", "centurion", "zeus"}) {
            for (const double at : {0.0, 0.35, 1.0}) {
                for (const QSize &screen : {QSize(1600, 900), QSize(600, 420)}) {
                    if (*outfit && skips(4))
                        continue;
                    Engine e;
                    start(e, at, QString::fromLatin1(outfit), screen.width(), screen.height());
                    const double x = number(e, "x");
                    wait(e, 700);
                    e.call("arrive", {false, way});
                    QCOMPARE(now(e), way);
                    // The host paints nothing until now. And when it does there is nothing yet, not even for one frame.
                    for (int i = 0; i < 3; ++i) {
                        QCOMPARE(seen(e), 0);
                        e.advance(16);
                    }
                    QVERIFY2(waitForCalm(e, 60000), "it does not get here");
                    wait(e, 900);
                    const QByteArray no = wrong(e, x);
                    QVERIFY2(no.isEmpty(), (QByteArray(outfit) + " " + QByteArray::number(at) + ": " + no).constData());
                }
            }
        }
    }

    // It comes and says hello by itself, and the first time ever it is born.
    void comesByItself()
    {
        for (const bool first : {false, true}) {
            Engine e;
            start(e, 0.6, {}, 1600, 900, first ? 0 : 30);
            const double x = number(e, "x");
            wait(e, 700);
            e.call("arrive", {first});
            QCOMPARE(now(e), first ? QStringLiteral("born") : QStringLiteral("arrives"));
            for (int i = 0; i < 3; ++i) {
                QCOMPARE(seen(e), 0);
                e.advance(16);
            }
            QVERIFY(waitForCalm(e, 60000));
            wait(e, 900);
            const QByteArray no = wrong(e, x);
            QVERIFY2(no.isEmpty(), no.constData());
        }
    }

    // Asked for in the menu when it is here already: it goes first, and comes back.
    void onceMore()
    {
        Engine e;
        start(e, 0.4);
        e.call("arrive", {false});
        QVERIFY(waitForCalm(e, 60000));
        wait(e, 1500);
        const double x = number(e, "x");
        for (const char *way : {"peeks", "printed", "tossed"}) {
            QVERIFY(e.call("play", {QString::fromLatin1(way), true}).toBool());
            bool away = false;
            for (int t = 0; t < 3000 && !away; t += 16) {
                e.advance(16);
                away = seen(e) == 0;
            }
            QVERIFY2(away, way);
            QVERIFY(waitForCalm(e, 60000));
            wait(e, 900);
            const QByteArray no = wrong(e, x);
            QVERIFY2(no.isEmpty(), (QByteArray(way) + ": " + no).constData());
        }
    }

    // Whoever comes between finds all of it. It never stays behind the panel.
    void interrupted_data()
    {
        QTest::addColumn<QString>("way");
        QTest::addColumn<QString>("by");
        for (const char *way : {"peeks", "tossed", "printed", "floats", "comesflies", "comessails", "born"}) {
            for (const char *by : {"grabbed", "outfit", "do not disturb", "paper clip", "another scene", "goodbye"})
                QTest::addRow("%s, %s", way, by) << QString::fromLatin1(way) << QString::fromLatin1(by);
        }
    }
    void interrupted()
    {
        QFETCH(QString, way);
        QFETCH(QString, by);
        for (const int ms : {40, 900, 2300, 4200}) {
            if (ms != 900 && skips(3))
                continue;
            Engine e;
            QSignalSpy gone(&e, &Engine::left);
            start(e, 0.5);
            e.call("play", {way, true});
            wait(e, ms);
            if (by == QLatin1String("grabbed")) {
                const double x = e.state().x;
                e.call("grab");
                for (int i = 0; i < 30; ++i) {
                    e.call("hold", {x + i * 3, 220});
                    e.advance(16);
                }
                e.call("drop");
            } else if (by == QLatin1String("outfit")) {
                e.call("outfit", {QStringLiteral("cowboy")});
            } else if (by == QLatin1String("do not disturb")) {
                e.call("desktop", {QStringLiteral("dnd"), true});
                wait(e, 3000);
                e.call("desktop", {QStringLiteral("dnd"), false});
            } else if (by == QLatin1String("paper clip")) {
                e.call("toy", {true, e.state().x + 90, 200});
                wait(e, 3000);
                e.call("toy", {false});
            } else if (by == QLatin1String("another scene")) {
                e.call("play", {QStringLiteral("jump"), true});
            } else {
                e.call("bye");
                for (int t = 0; t < 30000 && gone.isEmpty(); t += 16)
                    e.advance(16);
                QVERIFY2(!gone.isEmpty(), "it does not find the way out");
                continue;
            }
            QVERIFY2(waitForCalm(e, 90000), qPrintable(now(e)));
            wait(e, 1500);
            for (const char *what : {"y", "h", "spin", "turn"})
                QVERIFY2(std::abs(number(e, what)) < 0.05, what);
            QVERIFY2(seen(e) > 2500, "it is not here");
            QCOMPARE(int(number(e, "actors")), 0);
        }
    }

    // Whoever wears something says hello in its own way, and stands as before after that.
    void hellos()
    {
        for (const char *outfit : {"none", "cowboy", "detective", "pirate", "astronaut", "ninja", "bow", "hero", "chef", "coder", "wizard", "grandpa", "grandma", "economist", "professor", "centurion", "caesar", "socrates", "zeus", "pharaoh"}) {
            for (const int bond : {0, 20, 90}) {
                if (skips(2))
                    continue;
                Engine e;
                start(e, 0.5, QLatin1String(outfit) == QLatin1String("none") ? QString() : QString::fromLatin1(outfit), 1600, 900, bond);
                const double x = number(e, "x");
                e.call("arrive", {false});
                QVERIFY(waitForCalm(e, 60000));
                QVERIFY(e.call("play", {QStringLiteral("sayshello"), true}).toBool());
                QVERIFY(waitForCalm(e, 20000));
                wait(e, 900);
                const QByteArray no = wrong(e, x);
                QVERIFY2(no.isEmpty(), (QByteArray(outfit) + ": " + no).constData());
            }
        }
    }
};

QTEST_MAIN(TestArrive)
#include "test_arrive.moc"
