// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "sound.h"
#include <QTest>
#include <cmath>

class TestSound : public QObject
{
    Q_OBJECT
private Q_SLOTS:
    void soft()
    {
        for (size_t id = 0; id < std::size(Sound::Names); ++id) {
            const char *name = Sound::Names[id];
            const auto d = Sound::render(static_cast<int>(id));
            QVERIFY2(!d.empty() && d.size() < Sound::Rate, name);
            float peak = 0, jump = 0;
            for (size_t i = 0; i < d.size(); ++i) {
                QVERIFY(std::isfinite(d[i]));
                peak = std::max(peak, std::abs(d[i]));
                if (i)
                    jump = std::max(jump, std::abs(d[i] - d[i - 1]));
            }
            qInfo("%s peak %.3f step %.4f length %.2f", name, peak, jump, d.size() / double(Sound::Rate));
            QVERIFY2(peak > 0.005f && peak < 0.4f, name);
            QVERIFY2(jump < 0.06f, name); // no clicks
        }
        QVERIFY(Sound::render(200).empty());
    }
};
QTEST_GUILESS_MAIN(TestSound)
#include "test_sound.moc"
