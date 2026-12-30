// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "canvas.h"
#include "feed.h"
#include <QTest>
#include <cmath>

class TestFeed : public QObject
{
    Q_OBJECT
private Q_SLOTS:
    void accepts()
    {
        DesktopInfo d;
        QVERIFY(parseDesktop(R"({"v":4,"area":[1920,1036],"wins":[[1,100,200,600,400,0],[2,300,100,200.4,400,1]],"full":false,"lift":8})", &d));
        QCOMPARE(d.area, QSize(1920, 1036));
        QCOMPARE(d.lift, 8);
        QCOMPARE(d.windows.size(), 2);
        // The second window covers 300..500 of the first one's top edge: 100..300 and 500..700 are free.
        QCOMPARE(d.windows[0].to - d.windows[0].from, 200);
        QCOMPARE(d.windows[1].from, 300);
        QVERIFY(d.windows[1].active);
        // A dialog hides what is behind it, but it is no window to climb on.
        QVERIFY(parseDesktop(R"({"v":4,"area":[1920,1036],"wins":[[1,100,200,600,400,0],[2,300,100,200,400,2]],"full":false,"lift":8})", &d));
        QCOMPARE(d.windows[0].to - d.windows[0].from, 200);
        QVERIFY(d.windows[1].cover && !d.windows[1].active && !d.windows[0].cover);
    }
    void rejects_data()
    {
        QTest::addColumn<QByteArray>("json");
        const auto wins = [](const char *w) {
            return QByteArray(R"({"v":4,"area":[9,9],"wins":)") + w + R"(,"full":false,"lift":8})";
        };
        QTest::newRow("empty") << QByteArray();
        QTest::newRow("not json") << QByteArray("hello");
        QTest::newRow("array") << QByteArray("[]");
        QTest::newRow("old version") << QByteArray(R"({"v":2,"area":[9,9],"wins":[],"full":false,"lift":8})");
        QTest::newRow("version as text") << QByteArray(R"({"v":"4","area":[9,9],"wins":[],"full":false,"lift":8})");
        QTest::newRow("no windows") << QByteArray(R"({"v":4,"area":[9,9],"full":false,"lift":8})");
        QTest::newRow("windows not a list") << wins("{}");
        QTest::newRow("window not a list") << wins("[1]");
        QTest::newRow("full missing") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"lift":8})");
        QTest::newRow("full not a yes or no") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"full":"no","lift":8})");
        QTest::newRow("unknown key") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"full":false,"lift":8,"title":"x"})");
        QTest::newRow("lift missing") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"full":false})");
        QTest::newRow("huge lift") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"full":false,"lift":500})");
        QTest::newRow("negative lift") << QByteArray(R"({"v":4,"area":[9,9],"wins":[],"full":false,"lift":-1})");
        QTest::newRow("huge area") << QByteArray(R"({"v":4,"area":[1e300,9],"wins":[],"full":false,"lift":8})");
        QTest::newRow("long area") << QByteArray(R"({"v":4,"area":[9,9,9],"wins":[],"full":false,"lift":8})");
        QTest::newRow("negative size") << wins("[[1,0,0,-5,5,0]]");
        QTest::newRow("unknown kind") << wins("[[1,0,0,5,5,3]]");
        QTest::newRow("kind as yes or no") << wins("[[1,0,0,5,5,true]]");
        QTest::newRow("text for number") << wins(R"([["1",0,0,5,5,0]])");
        QTest::newRow("extra field") << wins(R"([[1,0,0,5,5,0,"title"]])");
        QTest::newRow("same number twice") << wins("[[1,0,0,5,5,0],[1,0,0,5,5,0]]");
        QTest::newRow("too long") << QByteArray(64 * 1024, ' ');
        QByteArray many = "[[1,0,0,5,5,0]";
        for (int i = 2; i < 200; ++i)
            many += ",[" + QByteArray::number(i) + ",0,0,5,5,0]";
        QTest::newRow("too many") << wins(many + "]");
    }
    void rejects()
    {
        QFETCH(QByteArray, json);
        DesktopInfo d;
        QVERIFY(!parseDesktop(json, &d));
        QVERIFY(d.area.isEmpty());
    }
    void paths()
    {
        QCOMPARE(readPath(u"M0 0L10 0V10H0Z").boundingRect(), QRectF(0, 0, 10, 10));
        QVERIFY(readPath(u"M1 2A3 4").elementCount() <= 1);
        QVERIFY(readPath(u"garbage").isEmpty());
        // A wave: every T goes on without a corner, up and down in turns.
        const QPainterPath wave = readPath(u"M0 0Q5 -8 10 0T20 0T30 0T40 0");
        QCOMPARE(wave.currentPosition(), QPointF(40, 0));
        QVERIFY(std::abs(wave.pointAtPercent(0.125).y() + 4) < 0.1 && std::abs(wave.pointAtPercent(0.375).y() - 4) < 0.1);
        QVERIFY(std::abs(wave.pointAtPercent(0.625).y() + 4) < 0.1 && std::abs(wave.pointAtPercent(0.875).y() - 4) < 0.1);
        // Without a curve before it, it is a straight line.
        QCOMPARE(readPath(u"M0 0L10 10T20 10").boundingRect(), QRectF(0, 0, 20, 10));
    }
};
QTEST_GUILESS_MAIN(TestFeed)
#include "test_feed.moc"
