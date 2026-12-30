// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What it feels in the hand.
#include "engine.h"

#include <QRegularExpression>
#include <QTest>
#include <cmath>
#include <functional>

class TestAloft : public QObject
{
    Q_OBJECT
    QJSValue ask(Engine &e, const char *what) { return e.inspect().property(QLatin1String(what)); }
    QString now(Engine &e) { return e.call("doing").toString(); }
    double number(Engine &e, const char *what) { return ask(e, what).toNumber(); }
    void start(Engine &e, const char *fit = "none", int bond = 50, const char *nature = "curious")
    {
        e.call("time", {12, 5, 12});
        e.call("bond", {bond});
        e.call("nature", {QString::fromLatin1(nature)});
        e.call("outfit", {QString::fromLatin1(fit)});
        e.call("start", {1600, 900, 0.5, QStringLiteral("still")});
        wait(e, 600);
    }
    void wait(Engine &e, double ms)
    {
        for (double t = 0; t < ms; t += 16)
            e.advance(16);
    }
    bool waitFor(Engine &e, const char *what, double ms)
    {
        for (double t = 0; t < ms && now(e) != QLatin1String(what); t += 16)
            e.advance(16);
        return now(e) == QLatin1String(what);
    }
    // Holds it, and moves the hand like that. Returns what it has felt.
    QStringList held(Engine &e, double seconds, const std::function<QPointF(double)> &where)
    {
        QStringList felt;
        const double x = e.state().x;
        for (double t = 0; t < seconds; t += 0.016) {
            const QPointF p = where(t);
            e.call("hold", {x + p.x(), p.y()});
            e.advance(16);
            const QString how = ask(e, "aloft").toString();
            if (!how.isEmpty() && (felt.isEmpty() || felt.last() != how))
                felt << how;
        }
        return felt;
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    // Shaken fast it gets sick, already in the hand, and that lasts a little longer than the shaking. Then it passes.
    void shaken()
    {
        const auto fast = [](double t) { return QPointF(150 * std::sin(6.283 * 4 * t), 300); };
        Engine e;
        start(e);
        const QStringList felt = held(e, 5, fast);
        QVERIFY2(number(e, "stomach") > 0.5 && number(e, "sick") > 0.1, qPrintable(felt.join(u' ')));
        QVERIFY(number(e, "dizzy") > 0.5);
        e.call("drop");
        QSet<QString> after;
        for (double t = 0; t < 40000; t += 16) {
            e.advance(16);
            after << now(e);
        }
        QVERIFY2(after.contains(QStringLiteral("reels")), qPrintable(QStringList(after.values()).join(u' ')));
        QCOMPARE(now(e), QStringLiteral("calm"));
        wait(e, 90000);
        QVERIFY(number(e, "stomach") < 0.05 && number(e, "sick") < 0.02 && number(e, "dizzy") < 0.02);
        QVERIFY(ask(e, "wrong").toString().isEmpty());
    }
    // Carried in a normal way it is not. Whoever has trained for that can take more, and a clumsy one less.
    void onlyShaken()
    {
        Engine calm, across;
        start(calm);
        held(calm, 8, [](double) { return QPointF(0, 220); });
        QVERIFY(number(calm, "stomach") < 0.05);
        start(across);
        held(across, 3, [](double t) { return QPointF(qMin(600.0, t * 900), 260); });
        QVERIFY(number(across, "stomach") < 0.2);
        const auto stir = [](double t) { return QPointF(130 * std::sin(6.283 * 3 * t), 300); };
        double much[3];
        const struct { const char *fit, *nature; } list[] = {{"none", "clumsy"}, {"none", "curious"}, {"astronaut", "curious"}};
        for (int i = 0; i < 3; ++i) {
            Engine e;
            start(e, list[i].fit, 50, list[i].nature);
            held(e, 1.6, stir);
            much[i] = number(e, "stomach");
        }
        QVERIFY2(much[0] > much[1] && much[1] > much[2], qPrintable(QStringLiteral("%1 %2 %3").arg(much[0]).arg(much[1]).arg(much[2])));
    }
    // Held still for a long time by a friend it falls asleep, and one can put it down without waking it.
    void asleepInTheHand()
    {
        Engine e;
        start(e, "none", 80);
        const QStringList felt = held(e, 40, [](double t) { return QPointF(20 * std::sin(t * 2), 160); });
        QVERIFY2(felt.contains(QStringLiteral("sleeps")), qPrintable(felt.join(u' ')));
        const double x = e.state().x;
        for (int k = 0; k < 60; ++k) {
            e.call("hold", {x, 160 - k * 1.5});
            e.advance(16);
        }
        e.call("drop");
        wait(e, 1200);
        QVERIFY2(now(e) == QLatin1String("laid") || now(e) == QLatin1String("asleep"), qPrintable(now(e)));
    }
    // It feels something in every outfit, and whatever that is, it ends.
    void everybody()
    {
        Engine names;
        const QJSValue all = names.call("outfits");
        for (int i = 0; i < all.property(QStringLiteral("length")).toInt(); ++i) {
            const QByteArray fit = all.property(i).toString().toLatin1();
            for (const int kind : {0, 1, 2}) {
                if ((i + kind) % 3 && !qEnvironmentVariableIsSet("TAB_TEST_ALL"))
                    continue;
                Engine e;
                start(e, fit.constData(), 20 + 30 * kind);
                held(e, 4, [&](double t) {
                    return kind == 0 ? QPointF(160 * std::sin(6.283 * 4 * t), 320) : kind == 1 ? QPointF(130 * std::sin(6.283 * 0.7 * t), 300) : QPointF(0, 640);
                });
                e.call("drop");
                wait(e, 1000);
                QVERIFY2(waitFor(e, "calm", 60000), fit.constData());
                wait(e, 12000);
                QVERIFY2(waitFor(e, "calm", 60000), fit.constData());
                QVERIFY2(ask(e, "wrong").toString().isEmpty() && std::abs(number(e, "y")) < 0.01 && std::abs(number(e, "spin")) < 0.1, (fit + ' ' + ask(e, "wrong").toString().toLatin1()).constData());
                QCOMPARE(int(number(e, "actors")), 0);
            }
        }
    }
};

QTEST_MAIN(TestAloft)
#include "test_aloft.moc"
