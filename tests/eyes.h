// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Somebody who looks at every single frame: whether anybody hangs in mid-air or in the floor, is somewhere else from one frame to the next, moves in
// steps, or is suddenly behind what it has been in front of.
#pragma once

#include "engine.h"
#include "feed.h"

#include <QImage>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QMap>
#include <QPainter>
#include <QPainterPath>
#include <cmath>

// The whole screen, as it is painted by whoever shows Tab: nothing below its floor, and nothing where the window is behind which it hides.
inline QImage wholeScreen(Engine &e)
{
    QImage img(1600, 900, QImage::Format_ARGB32_Premultiplied);
    img.fill(Qt::transparent);
    QPainter p(&img);
    const auto &st = e.state();
    p.translate(st.x - 60, 900 + st.y - 110);
    QPainterPath area;
    area.addRect(QRectF(QPointF(60 - st.x, -4000), QPointF(1660 - st.x, 110 - st.y - st.floor)));
    if (st.behind && !st.apart) {
        QPainterPath cover;
        cover.addRect(QRectF(QPointF(st.cover.left() - st.x + 60, 110 - st.y - st.cover.bottom()), QPointF(st.cover.right() - st.x + 60, 110 - st.y - st.cover.top())).normalized());
        area -= cover;
    }
    p.setClipPath(area);
    e.paint(&p);
    return img;
}

class Eyes
{
public:
    struct One {
        QString name;
        bool creature;
        double x, y, left, down, right, up;
        bool seen;
        int id; // 0 is Tab
        bool both; // stands behind something and in front of it, like a cage
        bool hand; // somebody holds it
        int thing = 0; // one of Tab's things: 1 when it stands or lies there, 2 while it is on its way
        double foot = 0; // and how high up that is
    };
    struct Scene {
        QList<One> all; // from the one in the back to the one in front
        double base = 0, floor = 0, up = 0;
        int side = 0;
        QString now;
    };
    static Scene scene(Engine &e)
    {
        const QJsonObject o = QJsonDocument::fromJson(e.call("scene").toString().toUtf8()).object();
        Scene s;
        s.base = o[QLatin1String("base")].toDouble();
        s.floor = o[QLatin1String("fl")].toDouble();
        s.up = o[QLatin1String("up")].toDouble();
        s.side = o[QLatin1String("side")].toInt();
        s.now = o[QLatin1String("now")].toString();
        const QJsonArray rows = o[QLatin1String("rows")].toArray();
        for (const auto &row : rows) {
            const QJsonArray q = row.toArray();
            s.all << One{q[0].toString(), q[1].toInt() != 0, q[2].toDouble(), q[3].toDouble(), q[4].toDouble(), q[5].toDouble(), q[6].toDouble(), q[7].toDouble(), q[8].toInt() != 0, q[9].toInt(), q[10].toInt() != 0, q[11].toInt() != 0, q[12].toInt(), q[13].toDouble()};
        }
        return s;
    }

    // Who may rest up there without anything below: whoever flies, haunts, is weightless or sits in a nest on top of a hat, and Tab where it hangs on something
    // that it has brought along itself.
    static bool mayFloat(const One &a, const QString &now)
    {
        static const QStringList own{QStringLiteral("dropin"), QStringLiteral("gale"), QStringLiteral("balloon")};
        static const QStringList others{QStringLiteral("parrot"), QStringLiteral("pigeons"), QStringLiteral("bottles"), QStringLiteral("bubble"), QStringLiteral("eras")};
        return (a.id ? others : own).contains(now);
    }

    // Some time has passed that nobody has looked at.
    void blink()
    {
        m_was.clear();
        m_hangs.clear();
        m_sunk.clear();
        m_place.clear();
        m_stands = 0;
    }
    // One frame of 16 ms later. What is wrong, or nothing.
    QString look(Engine &e, const QList<WindowInfo> &windows = {}, double high = 900)
    {
        m_time += 16;
        // Everything is painted as well, on as little paper as possible: whatever can go wrong there is to go wrong here.
        QPainter p(&m_dot);
        e.paint(&p);
        p.end();
        const Scene s = scene(e);
        const auto wrong = [&](const One &a, const QString &what) {
            return QStringLiteral("%1 %2 at %3, %4 while Tab is busy with %5, after %6 s").arg(a.name, what).arg(a.x).arg(a.y).arg(s.now).arg(m_time / 1000);
        };
        // Whatever is reported first: where everybody is now is remembered in any case.
        const QMap<int, One> before = m_was;
        for (const One &a : s.all)
            m_was[a.id] = a;
        const QString depth = layers(s, wrong);
        if (!depth.isEmpty())
            return depth;
        for (const One &a : s.all) {
            if (!std::isfinite(a.x + a.y + a.left + a.right + a.up + a.down))
                return wrong(a, QStringLiteral("is nowhere"));
            if (!a.seen || !before.contains(a.id))
                continue;
            const One b = before[a.id];
            const double far = std::hypot(a.x - b.x, a.y - b.y);
            // From one frame to the next it is somewhere else, and nothing has announced that.
            if (a.creature && a.id && !a.hand && std::abs(a.x - b.x) >= 40 && std::abs(a.x - b.x) <= 900)
                return wrong(a, QStringLiteral("leaps %1 to the side and").arg(a.x - b.x));
            // Moves, rests, moves, rests: that is what one sees when something is only moved now and then.
            double &n = m_steps[a.id];
            n = m_went[a.id] > 5 && far < 0.2 ? n + 1 : n * 0.985;
            m_went[a.id] = far;
            if (n >= 5)
                return wrong(a, QStringLiteral("moves in steps"));
            const bool rests = std::abs(a.x - b.x) < 0.1 && std::abs(a.y - b.y) < 0.1;
            // On something that stands there, or inside of that. Tab can hang from what belongs to its scene as well, by its hands.
            bool held = a.hand || mayFloat(a, s.now);
            for (const One &o : s.all) {
                const double reach = a.id || o.thing ? 4 : 76;
                held = held || (o.id != a.id && o.seen && a.x > o.x - o.left - 6 && a.x < o.x + o.right + 6 && a.y > o.y - o.down - reach && a.y < o.y + o.up + 8);
            }
            if (!a.id) {
                m_stands = rests && s.up > 6 && !s.side && !held && windows.isEmpty() ? m_stands + 16 : 0;
                // When its window has gone it sometimes takes a while to notice.
                if (m_stands >= (s.now == QLatin1String("coyote") ? 3200 : 900))
                    return wrong(a, QStringLiteral("hangs in mid-air"));
                continue;
            }
            if (a.thing == 1) {
                bool on = std::abs(a.foot - s.base) < 4;
                for (const WindowInfo &w : windows)
                    on = on || (std::abs(high - w.rect.top() - a.foot) < 4 && a.x > w.rect.left() - 20 && a.x < w.rect.right() + 20);
                int &ms = m_hangs[a.id];
                ms = rests && !on ? ms + 16 : 0;
                if (ms >= 400)
                    return wrong(a, QStringLiteral("hangs in mid-air"));
            }
            if (!a.creature)
                continue;
            held = held || std::abs(a.y - s.floor) < 4 || std::abs(a.y - s.base) < 4 || a.y < 2;
            for (const WindowInfo &w : windows)
                held = held || (std::abs(high - w.rect.top() - a.y) < 6 && a.x > w.rect.left() - 20 && a.x < w.rect.right() + 20);
            int &ms = m_hangs[a.id];
            ms = rests && !held ? ms + 16 : 0;
            if (ms >= 700)
                return wrong(a, QStringLiteral("hangs in mid-air"));
            int &deep = m_sunk[a.id];
            deep = rests && a.y < s.base - 3 ? deep + 16 : 0;
            if (deep >= 400)
                return wrong(a, QStringLiteral("stands in the floor"));
        }
        return {};
    }

private:
    // Two of them that overlap do not change places. Whoever wants to get in front of somebody has to be beside them for that.
    template<typename F> QString layers(const Scene &s, F wrong)
    {
        QMap<int, int> place;
        for (int i = 0; i < s.all.size(); ++i)
            place[s.all[i].id] = i;
        for (int i = 0; m_strict && i < s.all.size(); ++i) {
            for (int j = i + 1; j < s.all.size(); ++j) {
                const One &a = s.all[i], &b = s.all[j];
                if (!a.seen || !b.seen || a.both || b.both || !m_place.contains(a.id) || !m_place.contains(b.id) || m_place[a.id] < m_place[b.id])
                    continue;
                constexpr double Much = 0.42;
                const double x = qMin(a.x + a.right * Much, b.x + b.right * Much) - qMax(a.x - a.left * Much, b.x - b.left * Much);
                const double y = qMin(a.y + a.up * Much, b.y + b.up * Much) - qMax(a.y, b.y);
                if (x > 6 && y > 6)
                    return wrong(a, QStringLiteral("is suddenly behind %1").arg(b.name));
            }
        }
        m_place = place;
        return {};
    }

public:
    void strict(bool on) { m_strict = on; }

private:
    QImage m_dot{4, 4, QImage::Format_ARGB32_Premultiplied};
    QMap<int, One> m_was;
    QMap<int, int> m_hangs, m_sunk, m_place;
    QMap<int, double> m_went, m_steps;
    int m_stands = 0;
    double m_time = 0;
    bool m_strict = false;
};
