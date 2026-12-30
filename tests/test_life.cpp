// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Tab lives for a while, with windows that come and go and things that stand around, and somebody looks at every single frame: whether
// anybody hangs in mid-air or in the floor, is somewhere else from one frame to the next, or moves in steps.
#include "engine.h"
#include "eyes.h"
#include "feed.h"

#include <QRandomGenerator>
#include <QRegularExpression>
#include <QTest>

class TestLife : public QObject
{
    Q_OBJECT

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    void nothingFloatsOrFlickers_data()
    {
        QTest::addColumn<QString>("outfit");
        const QStringList all{QStringLiteral("none"), QStringLiteral("cowboy"), QStringLiteral("centurion"), QStringLiteral("coder"), QStringLiteral("caesar"), QStringLiteral("pirate"),
            QStringLiteral("socrates"), QStringLiteral("detective"), QStringLiteral("pharaoh"), QStringLiteral("wizard"), QStringLiteral("zeus"), QStringLiteral("chef"), QStringLiteral("professor"),
            QStringLiteral("ninja"), QStringLiteral("economist"), QStringLiteral("astronaut"), QStringLiteral("bow"), QStringLiteral("hero"), QStringLiteral("grandpa"), QStringLiteral("grandma")};
        // Some of them, others every day, unless all are asked for.
        const int day = int(QDate::currentDate().toJulianDay() % 5);
        for (int i = 0; i < all.size(); ++i) {
            if (i == 0 || i % 5 == day || qEnvironmentVariableIsSet("TAB_TEST_ALL"))
                QTest::newRow(qPrintable(all[i])) << all[i];
        }
    }
    void nothingFloatsOrFlickers()
    {
        QFETCH(QString, outfit);
        constexpr double Wide = 1600, High = 900;
        const double all = qEnvironmentVariableIsSet("TAB_TEST_ALL") ? 30 : 6;
        const char *things[] = {"flowerpot", "tower", "novel", "letter", "kite", "puzzle", "vase", "mirror"};
        Engine e;
        e.call("time", {12, 5, 12});
        e.call("seasons", {false});
        e.call("bond", {30});
        if (outfit != QLatin1String("none"))
            e.call("outfit", {outfit});
        e.call("start", {Wide, High, 0.5, QStringLiteral("lively")});
        Eyes eyes;
        QRandomGenerator *chance = QRandomGenerator::global();
        QList<WindowInfo> windows;
        double nextThing = 5000, nextWindow = 60000;
        for (double t = 0; t < all * 60000;) {
            const double dt = e.state().moving ? 16 : e.state().nextWake < 0 ? 1000 : qBound(1.0, e.state().nextWake, 1000.0);
            e.advance(dt);
            t += dt;
            if (t > nextThing) {
                nextThing += 150000;
                e.call("furnish", {QString::fromLatin1(things[chance->bounded(8)]), chance->bounded(100, 1500)});
            }
            if (t > nextWindow) {
                nextWindow += 110000;
                DesktopInfo d;
                d.area = QSize(int(Wide), int(High));
                if (chance->bounded(3)) {
                    WindowInfo w;
                    w.id = 1 + chance->bounded(5);
                    const int wide = chance->bounded(420, 900), top = chance->bounded(250, 620);
                    w.rect = QRect(chance->bounded(100, int(Wide) - wide - 60), top, wide, chance->bounded(3) ? int(High) - top : 200);
                    w.from = w.rect.left();
                    w.to = w.rect.left() + w.rect.width();
                    w.parts = {w.from, w.to};
                    d.windows = {w};
                }
                windows = d.windows;
                e.setWindows(d, 1.0);
            }
            if (dt > 16) {
                eyes.blink();
                continue;
            }
            const QString wrong = eyes.look(e, windows, High);
            QVERIFY2(wrong.isEmpty(), qPrintable(wrong));
        }
    }
};

QTEST_MAIN(TestLife)
#include "test_life.moc"
