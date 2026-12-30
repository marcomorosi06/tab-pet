// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "engine.h"

#include <QFile>
#include <QPainter>
#ifdef __GLIBC__
#include <malloc.h>
#endif

Engine::Engine(QObject *parent)
    : QObject(parent)
    , m_canvas(new Canvas(this))
{
    QString code = QStringLiteral("(function (host) {\n'use strict';\n");
    for (const char *name : {"paper", "rig", "matter", "clips", "nature", "trust", "paths", "throw", "toy", "flair", "plane", "stage", "origami", "alone", "edges", "games", "days", "acts", "prompt", "beasts", "cloth", "wardrobe", "soul", "gaits", "stories", "tales", "quests", "saloon", "elders", "lab", "voyages", "kitchen", "easel", "sports", "links", "held", "aloft", "look", "wallpaper", "book", "company", "ledges", "fidgets", "puzzles", "plots", "mirror", "touch", "mishaps", "bones", "legion", "agora", "rattled", "myths", "forum", "olympus", "nile", "street", "campus", "barber", "pastimes", "eggs", "feasts", "arrive", "witness", "folk", "deeds", "answers", "tinkers", "pairs", "petting", "knacks", "callers", "doors", "fetches", "sides", "meets", "brain"}) {
        QFile f(QStringLiteral(":/js/%1.js").arg(QLatin1String(name)));
        if (!f.open(QIODevice::ReadOnly))
            return;
        code += QString::fromUtf8(f.readAll()) + u'\n';
    }
    code += QStringLiteral("return api;\n})");
    const QJSValue make = m_js.evaluate(code, QStringLiteral("tab.js"));
    if (make.isError()) {
        qCritical("Animation code: %s (line %d)", qPrintable(make.toString()), make.property(QStringLiteral("lineNumber")).toInt());
        return;
    }
    QJSEngine::setObjectOwnership(this, QJSEngine::CppOwnership);
    QJSEngine::setObjectOwnership(m_canvas, QJSEngine::CppOwnership);
    m_canvasJs = m_js.newQObject(m_canvas);
    m_api = make.call({m_js.newQObject(this)});
    if (m_api.isError()) {
        qCritical("Animation code: %s", qPrintable(m_api.toString()));
        return;
    }
    // The menu shows what a choice does with a second Tab, on a small stage of its own.
    call("theatre", {make});
#ifdef __GLIBC__
    // Reading all of that takes twice as much memory as having read it. The system gets it back at once, not some time.
    malloc_trim(0);
#endif
}

bool Engine::isValid() const
{
    return m_api.isObject() && !m_api.isError();
}

QJSValue Engine::call(const char *name, const QJSValueList &args)
{
    const QJSValue r = m_api.property(QLatin1String(name)).callWithInstance(m_api, args);
    if (r.isError())
        qWarning("%s: %s\n%s", name, qPrintable(r.toString()), qPrintable(r.property(QStringLiteral("stack")).toString()));
    return r;
}

QList<QRectF> Engine::bounds() const
{
    const double x = m_state.x - 60, y = Floor - m_state.y;
    QList<QRectF> all{QRectF(QPointF(x + Left, y - Bottom), QPointF(x + Right, y - Top))};
    for (const QRectF &s : {m_state.scene, m_state.aside}) {
        if (s.width() > 0)
            all << s;
    }
    if (m_easel.width() > 0)
        all << m_easel;
    for (const QRectF &k : m_keepsakes) {
        if (k.width() > 0)
            all << k;
    }
    return all;
}

void Engine::paint(QPainter *p)
{
    m_canvas->setPainter(p);
    call("paint", {m_canvasJs});
    m_canvas->setPainter(nullptr);
}

void Engine::setWindows(const DesktopInfo &info, double unit)
{
    const QRect area(QPoint(), info.area);
    QJSValue out = m_js.newArray();
    quint32 n = 0;
    for (const WindowInfo &w : info.windows) {
        if (!w.rect.intersects(area))
            continue;
        const auto x = [&](int px) {
            return px / unit;
        };
        const auto y = [&](int px) {
            return (area.height() - px) / unit;
        };
        QJSValue o = m_js.newObject();
        o.setProperty(QStringLiteral("id"), w.id);
        o.setProperty(QStringLiteral("x"), x(w.rect.left()));
        o.setProperty(QStringLiteral("fullW"), w.rect.width() / unit);
        o.setProperty(QStringLiteral("a"), x(w.from));
        o.setProperty(QStringLiteral("b"), x(w.to));
        QJSValue parts = m_js.newArray();
        for (qsizetype i = 0; i < w.parts.size(); ++i)
            parts.setProperty(quint32(i), x(w.parts[i]));
        o.setProperty(QStringLiteral("parts"), parts);
        o.setProperty(QStringLiteral("top"), y(w.rect.top()));
        o.setProperty(QStringLiteral("bottom"), y(w.rect.top() + w.rect.height()));
        o.setProperty(QStringLiteral("active"), w.active);
        o.setProperty(QStringLiteral("cover"), w.cover);
        out.setProperty(n++, o);
    }
    call("windows", {out});
}

void Engine::toy(double x, double y, double tipX, double tipY, double clipX, double clipY)
{
    m_toy = {QPointF(x, y), QPointF(tipX, tipY), QPointF(clipX, clipY)};
}

void Engine::sound(const QString &name, double level)
{
    Q_EMIT soundAsked(name, level);
}

void Engine::ball(int on, double x, double y, int held)
{
    m_ball = {on != 0, held != 0, QPointF(x, y)};
}

void Engine::state(double x, double y, int moving, double next, double floor, int behind, double l, double t, double r, double b, double sl,
                   double sb, double sr, double st)
{
    m_state = {x, y, floor, moving != 0, next, behind != 0, behind == 2, QRectF(QPointF(l, b), QPointF(r, t)), QRectF(QPointF(sl, sb), QPointF(sr, st)), {}};
}
