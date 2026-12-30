// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "canvas.h"

#include "picture.h"
#include <QFile>
#include <QFont>
#include <QPainter>
#include <QPen>
#include <QRadialGradient>
#include <QSet>
#include <algorithm>
#include <cmath>
#include <cstring>
#include <utility>

// M L H V Q T C Z, and the same in lower case from where the pen is just then. Reading stops at the first thing that does not fit.
QPainterPath readPath(QStringView d)
{
    QPainterPath path;
    qsizetype i = 0;
    const auto number = [&](double *out) {
        while (i < d.size() && (d[i] == u' ' || d[i] == u','))
            ++i;
        const qsizetype from = i;
        if (i < d.size() && d[i] == u'-')
            ++i;
        bool dot = false;
        while (i < d.size() && ((d[i] >= u'0' && d[i] <= u'9') || (d[i] == u'.' && !dot))) {
            dot = dot || d[i] == u'.';
            ++i;
        }
        bool ok = false;
        *out = d.mid(from, i - from).toDouble(&ok);
        return ok;
    };
    char16_t cmd = 0;
    bool relative = false;
    // The last point that has pulled a curve: T goes on from there without a corner.
    QPointF pull;
    bool curved = false;
    while (i < d.size()) {
        if (d[i] == u' ') {
            ++i;
            continue;
        }
        if ((d[i] >= u'A' && d[i] <= u'Z') || (d[i] >= u'a' && d[i] <= u'z')) {
            cmd = d[i++].unicode();
            relative = cmd >= u'a';
            if (relative)
                cmd = static_cast<char16_t>(cmd - u'a' + u'A');
        }
        if (cmd == u'Z') {
            path.closeSubpath();
            cmd = 0;
            curved = false;
            continue;
        }
        const int count = cmd == u'M' || cmd == u'L' || cmd == u'T' ? 2 : cmd == u'H' || cmd == u'V' ? 1 : cmd == u'Q' ? 4 : cmd == u'C' ? 6 : 0;
        double n[6];
        if (count == 0)
            break;
        bool ok = true;
        for (int k = 0; k < count && ok; ++k)
            ok = number(&n[k]);
        if (!ok)
            break;
        const QPointF at = path.currentPosition();
        if (relative)
            for (int k = 0; k < count; ++k)
                n[k] += cmd == u'V' || (cmd != u'H' && k % 2) ? at.y() : at.x();
        const bool smooth = std::exchange(curved, cmd == u'Q' || cmd == u'T');
        if (cmd == u'M')
            path.moveTo(n[0], n[1]);
        else if (cmd == u'L')
            path.lineTo(n[0], n[1]);
        else if (cmd == u'H')
            path.lineTo(n[0], at.y());
        else if (cmd == u'V')
            path.lineTo(at.x(), n[0]);
        else if (cmd == u'Q') {
            pull = {n[0], n[1]};
            path.quadTo(n[0], n[1], n[2], n[3]);
        } else if (cmd == u'T') {
            pull = smooth ? at * 2 - pull : at;
            path.quadTo(pull, {n[0], n[1]});
        } else
            path.cubicTo(n[0], n[1], n[2], n[3], n[4], n[5]);
    }
    return path;
}

QPainterPath Canvas::shape(const QString &d)
{
    if (const QPainterPath *known = m_shapes.object(d))
        return *known;
    QPainterPath path = readPath(d);
    // Very long ones are drawings that change; keeping them would only cost memory.
    if (d.size() < 1500)
        m_shapes.insert(d, new QPainterPath(path));
    return path;
}

Canvas::Canvas(QObject *parent)
    : QObject(parent)
{
}

Canvas::~Canvas() = default;

void Canvas::setPainter(QPainter *p)
{
    // Left over when the animation code has stopped in the middle of a picture. It is not kept.
    if (m_stillPainter) {
        m_stillPainter.reset();
        m_new.reset();
        m_inner = 0;
        m_p = m_outer;
        m_depth = m_outerDepth;
    }
    while (m_p && m_depth > 0)
        restore();
    m_p = p;
    m_depth = 0;
    // What nobody has looked at for a while does not take up any more room.
    constexpr unsigned Kept = 256;
    if (p && ++m_shown % Kept == 0) {
        const QStringList all = m_stills.keys();
        for (const QString &key : all) {
            if (m_shown - m_stills.object(key)->seen > Kept)
                m_stills.remove(key);
        }
        if (!m_stills.contains(m_stirredKey)) {
            m_stirred = {};
            m_stirredKey.clear();
        }
    }
    m_weight = QFont::DemiBold;
    m_lit = 0;
    m_vein = Vein;
    m_fade = 1;
    m_copy = 0;
    m_body.clear();
    m_measuring = false;
}

bool Canvas::still(const QString &key, double l, double t, double w, double h, double dense, double alpha)
{
    constexpr double MostPixels = 2400; // across
    // One inside of another is simply drawn.
    if (!m_p || m_measuring || w <= 0 || h <= 0)
        return true;
    if (m_stillPainter) {
        ++m_inner;
        return false;
    }
    if (Still *s = m_stills.object(key)) {
        s->seen = m_shown;
        showStill(*s, alpha);
        return true;
    }
    const double k = qMin(dense * m_p->device()->devicePixelRatioF(), MostPixels / qMax(w, h));
    if (!(k > 0))
        return true;
    const QSize size(qMax(1, int(std::ceil(w * k))), qMax(1, int(std::ceil(h * k))));
    m_new = std::make_unique<Still>(Still{QImage(size, QImage::Format_ARGB32_Premultiplied), QRectF(l, t, size.width() / k, size.height() / k)});
    if (m_new->image.isNull()) {
        m_new.reset();
        return true;
    }
    m_new->image.fill(Qt::transparent);
    m_new->seen = m_shown;
    m_newKey = key;
    m_newAlpha = alpha;
    m_stillPainter = std::make_unique<QPainter>(&m_new->image);
    m_stillPainter->setRenderHint(QPainter::Antialiasing);
    m_stillPainter->scale(k, k);
    m_stillPainter->translate(-l, -t);
    m_outer = m_p;
    m_outerDepth = m_depth;
    m_outerFade = m_fade;
    m_p = m_stillPainter.get();
    m_depth = 0;
    m_fade = 1; // what is kept is all there, even if it is only just coming out
    return false;
}

// The part of a picture that is not empty, with one more pixel around it.
static QRect filled(const QImage &img)
{
    const auto used = [&img](int y, int from, int to, int step = 1) {
        const auto *line = reinterpret_cast<const QRgb *>(img.constScanLine(y));
        for (int x = from; x != to; x += step) {
            if (qAlpha(line[x]))
                return x;
        }
        return -1;
    };
    int top = 0, bottom = img.height() - 1, left = img.width(), right = -1;
    while (top <= bottom && used(top, 0, img.width()) < 0)
        ++top;
    while (bottom > top && used(bottom, 0, img.width()) < 0)
        --bottom;
    for (int y = top; y <= bottom; ++y) {
        if (const int x = used(y, 0, left); x >= 0)
            left = x;
        if (const int x = used(y, img.width() - 1, right, -1); x >= 0)
            right = x;
    }
    return right < left ? QRect() : QRect(QPoint(left - 1, top - 1), QPoint(right + 1, bottom + 1)) & img.rect();
}

void Canvas::stillEnd()
{
    if (!m_stillPainter)
        return;
    if (m_inner > 0) {
        --m_inner;
        return;
    }
    while (m_depth > 0)
        restore();
    m_stillPainter.reset();
    // Read, drawn, and not needed any more.
    m_picture.clear();
    m_pictureImage = {};
    m_p = m_outer;
    m_depth = m_outerDepth;
    m_fade = m_outerFade;
    // What is empty needs no room, and nobody has to move it about.
    const QRect part = filled(m_new->image);
    if (part != m_new->image.rect()) {
        const double k = m_new->image.width() / m_new->box.width();
        m_new->box = QRectF(m_new->box.x() + part.x() / k, m_new->box.y() + part.y() / k, part.width() / k, part.height() / k);
        m_new->image = part.isEmpty() ? QImage() : m_new->image.copy(part);
    }
    showStill(*m_new, m_newAlpha);
    const auto cost = m_new->image.sizeInBytes() / 1024 + 1;
    m_stills.insert(m_newKey, m_new.release(), cost);
}

// Where it has its own size it goes onto whole pixels, so that writing stays sharp.
void Canvas::showStill(const Still &s, double alpha)
{
    if (alpha <= 0 || s.image.isNull())
        return;
    const double ratio = m_p->device()->devicePixelRatioF();
    const QTransform t = m_p->worldTransform();
    const QRectF at = t.mapRect(s.box);
    m_p->setOpacity(qBound(0.0, alpha, 1.0) * m_fade);
    const bool upright = t.type() <= QTransform::TxScale && t.m11() > 0 && t.m22() > 0;
    if (upright && std::abs(at.width() * ratio - s.image.width()) < 0.6 && std::abs(at.height() * ratio - s.image.height()) < 0.6) {
        m_p->save();
        m_p->resetTransform();
        m_p->drawImage(QRectF(std::round(at.x() * ratio) / ratio, std::round(at.y() * ratio) / ratio, s.image.width() / ratio, s.image.height() / ratio), s.image);
        m_p->restore();
        return;
    }
    m_p->setRenderHint(QPainter::SmoothPixmapTransform);
    m_p->drawImage(s.box, s.image);
}

void Canvas::stir(const QString &key, const QString &places, double alpha)
{
    constexpr int Numbers = 16, MostPlaces = 60;
    const Still *still = m_p && !m_measuring && !m_stillPainter && alpha > 0 ? m_stills.object(key) : nullptr;
    if (!still || still->image.isNull() || still->image.format() != QImage::Format_ARGB32_Premultiplied)
        return;
    // Everything as it was before.
    if (m_stirredKey != key || m_stirredFrom != still->image.cacheKey()) {
        m_stirred = still->image.copy();
        m_stirredKey = key;
        m_stirredFrom = still->image.cacheKey();
    } else {
        for (const QRect &r : std::as_const(m_changed))
            for (int y = r.top(); y <= r.bottom(); ++y)
                memcpy(m_stirred.scanLine(y) + r.left() * 4, still->image.constScanLine(y) + r.left() * 4, size_t(r.width()) * 4);
    }
    m_changed.clear();
    const auto between = [](QRgb p, QRgb o, uint32_t f) {
        const uint32_t g = 256 - f;
        return (((p & 0xff00ffU) * g + (o & 0xff00ffU) * f) >> 8 & 0xff00ffU) | (((p >> 8 & 0xff00ffU) * g + (o >> 8 & 0xff00ffU) * f) & 0xff00ff00U);
    };
    const double k = still->image.width() / still->box.width();
    int left = MostPlaces;
    for (const QStringView place : QStringView(places).split(u';', Qt::SkipEmptyParts)) {
        const auto parts = place.split(u' ', Qt::SkipEmptyParts);
        if (parts.size() != Numbers || !left--)
            break;
        double n[Numbers];
        bool fine = true;
        for (int i = 0; i < Numbers && fine; ++i) {
            n[i] = parts[i].toDouble(&fine);
            fine = fine && std::abs(n[i]) < 1e6;
        }
        const double a = n[2] * k, b = n[3] * k;
        if (!fine || a < 1 || b < 1 || n[9] < 0.02 || n[10] < 0.02)
            continue;
        const double cx = (n[0] - still->box.x()) * k, cy = (n[1] - still->box.y()) * k, px = (n[6] - still->box.x()) * k, py = (n[7] - still->box.y()) * k;
        const double hard = qBound(0.0, n[4], 0.95), angle = qDegreesToRadians(n[8]), c = std::cos(angle), s = std::sin(angle);
        const double dx = n[11] * k, dy = n[12] * k, wave = n[13] * k, wide = 2 * M_PI / qMax(1.0, std::abs(n[14]) * k);
        const QRect at = QRectF(cx - a, cy - b, 2 * a, 2 * b).toAlignedRect() & m_stirred.rect();
        if (at.isEmpty())
            continue;
        const QImage from = m_stirred.copy(at);
        for (int y = at.top(); y <= at.bottom(); ++y) {
            auto *to = reinterpret_cast<QRgb *>(m_stirred.scanLine(y));
            const double v = (y + 0.5 - cy) / b;
            if (n[5] > 1.5) {
                // The lids: the eye gets flat, and what is above and below it comes closer.
                for (int x = at.left(); x <= at.right(); ++x) {
                    const double u = (x + 0.5 - cx) / a, eye = hard * hard - u * u;
                    if (eye <= 0)
                        continue;
                    const double rim = std::sqrt(eye), end = std::sqrt(1 - u * u), low = rim * qMin(1.0, n[10]), far = std::abs(v);
                    if (far >= end)
                        continue;
                    const double from2 = far < low ? far * rim / low : rim + (far - low) * (end - rim) / (end - low);
                    const double fy = qBound(0.0, cy + (v < 0 ? -from2 : from2) * b - 0.5 - at.top(), at.height() - 1.0);
                    const int j = int(fy), j2 = qMin(j + 1, at.height() - 1), i = x - at.left();
                    to[x] = between(reinterpret_cast<const QRgb *>(from.constScanLine(j))[i], reinterpret_cast<const QRgb *>(from.constScanLine(j2))[i], uint32_t((fy - j) * 256));
                }
                continue;
            }
            const double sway = wave * std::sin(y * wide + n[15]);
            for (int x = at.left(); x <= at.right(); ++x) {
                const double u = (x + 0.5 - cx) / a, r = n[5] > 0 ? std::max(std::abs(u), std::abs(v)) : std::sqrt(u * u + v * v);
                if (r >= 1)
                    continue;
                const double q = r <= hard ? 1 : (1 - r) / (1 - hard), w = q * q * (3 - 2 * q);
                // Where that has come from.
                const double ox = x - px - dx, oy = y - py - dy;
                double fx = (c * ox + s * oy) / n[9] + px - x, fy = (c * oy - s * ox) / n[10] + py - y;
                if (n[14] < 0) {
                    fx += wave * std::sin((x + 0.7 * y) * wide + n[15]);
                    fy += 0.6 * wave * std::sin((y - 0.5 * x) * wide * 1.3 + n[15] * 1.37);
                } else {
                    fx += sway;
                }
                fx = qBound(0.0, x - at.left() + fx * w, at.width() - 1.0);
                fy = qBound(0.0, y - at.top() + fy * w, at.height() - 1.0);
                const int i = int(fx), j = int(fy), i2 = qMin(i + 1, at.width() - 1), j2 = qMin(j + 1, at.height() - 1);
                const auto fu = uint32_t((fx - i) * 256), fv = uint32_t((fy - j) * 256);
                const auto *up = reinterpret_cast<const QRgb *>(from.constScanLine(j)), *low = reinterpret_cast<const QRgb *>(from.constScanLine(j2));
                to[x] = between(between(up[i], up[i2], fu), between(low[i], low[i2], fu), fv);
            }
        }
        m_changed.append(at);
    }
    if (m_changed.isEmpty())
        return;
    showStill({m_stirred, still->box}, alpha);
}

void Canvas::measure(bool on)
{
    m_measuring = on && m_p;
    if (!m_measuring)
        return;
    m_base = m_p->worldTransform().inverted();
    m_within[m_depth] = QRectF(-1e6, -1e6, 2e6, 2e6);
    m_left = m_top = 1e9;
    m_right = m_bottom = -1e9;
}

void Canvas::reach(const QPainterPath &path, double width)
{
    const QTransform t = m_p->worldTransform() * m_base;
    const double rim = width / 2 * std::hypot(t.m11(), t.m21());
    // What a cloth is cut out of is often larger than the sheet. Only what is left of it takes room.
    const QRectF &w = m_within[m_depth], r = t.map(path).boundingRect().adjusted(-rim, -rim, rim, rim);
    const double left = std::max(r.left(), w.left()), right = std::min(r.right(), w.right()), top = std::max(r.top(), w.top()), bottom = std::min(r.bottom(), w.bottom());
    if (left > right || top > bottom)
        return;
    m_left = std::min(m_left, left);
    m_right = std::max(m_right, right);
    m_top = std::min(m_top, top);
    m_bottom = std::max(m_bottom, bottom);
}

void Canvas::save()
{
    if (m_p && m_depth < 32) {
        m_p->save();
        ++m_depth;
        if (m_measuring)
            m_within[m_depth] = m_within[m_depth - 1];
    }
}

void Canvas::restore()
{
    if (m_p && m_depth > 0) {
        m_p->restore();
        --m_depth;
    }
}

void Canvas::move(double x, double y)
{
    if (m_p)
        m_p->translate(x, y);
}

void Canvas::turn(double degrees, double cx, double cy)
{
    if (!m_p)
        return;
    m_p->translate(cx, cy);
    m_p->rotate(degrees);
    m_p->translate(-cx, -cy);
}

void Canvas::size(double sx, double sy)
{
    if (m_p)
        m_p->scale(sx, sy);
}

QColor Canvas::color(const QString &name)
{
    auto it = m_colors.constFind(name);
    if (it != m_colors.constEnd())
        return *it;
    if (m_colors.size() > 512)
        m_colors.clear();
    return *m_colors.insert(name, QColor::fromString(name));
}

bool Canvas::begin(const QString &fill, const QString &stroke, double width, double alpha)
{
    if (!m_p || alpha <= 0)
        return false;
    m_p->setOpacity(qBound(0.0, alpha, 1.0) * m_fade);
    const auto dye = [this](const QString &name) {
        return copied(m_lit > 0 ? paper(name) : color(name));
    };
    m_p->setBrush(fill.isEmpty() ? QBrush(Qt::NoBrush) : QBrush(dye(fill)));
    m_p->setPen(stroke.isEmpty() || width <= 0 ? QPen(Qt::NoPen) : QPen(dye(stroke), width, Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
    return true;
}

void Canvas::path(const QString &d, const QString &fill, const QString &stroke, double width, double alpha)
{
    if (m_measuring) {
        if (m_p && alpha > 0)
            reach(shape(d), stroke.isEmpty() ? 0 : width);
    } else if (m_lit > 0 && alpha > 0.98 && !fill.isEmpty() && !stroke.isEmpty()) {
        shaped(shape(d), paper(fill), 0, width * 0.6, QColor(), alpha);
    } else if (m_copy > 1) {
        const auto dye = [this](const QString &name) {
            return name.isEmpty() ? QColor() : m_lit > 0 ? paper(name) : color(name);
        };
        again(shape(d), dye(fill), dye(stroke), width, alpha);
    } else if (begin(fill, stroke, width, alpha))
        m_p->drawPath(copied(shape(d)));
}

// ---- copies of copies ----

namespace
{
struct Copier {
    double wander; // how far the points go astray
    double loose; // how far every piece sits beside its place
    double least; // what is smaller than that is not there any more
    double line; // how much coarser the pencil is
};
constexpr Copier Copiers[] = {{0, 0, 0, 1}, {0.35, 0, 0, 1}, {1.1, 0.8, 1.6, 1}, {1.7, 1.5, 3.6, 1.15}, {2.5, 2.4, 7, 1.45}, {3.6, 3.4, 15, 1.9}};
}

void Canvas::copy(int times, int dyed)
{
    m_copy = m_p ? qBound(0, times, 5) : 0;
    m_dyed = dyed != 0;
    if (m_copy)
        m_copier = m_p->worldTransform().inverted();
}

double Canvas::grain() const
{
    return m_p ? std::sqrt(std::abs(m_p->worldTransform().determinant())) : 1;
}

void Canvas::lean(double k)
{
    if (m_p && std::isfinite(k))
        m_p->shear(k, 0);
}

// Where that point has got to, seen from the copier.
QPointF Canvas::wandered(QPointF p) const
{
    const double far = Copiers[m_copy].wander;
    return p + QPointF(far * (std::sin(p.y() * 0.16 + m_copy) + 0.5 * std::sin(p.y() * 0.43 + p.x() * 0.21)), far * (std::sin(p.x() * 0.14 + m_copy * 2) + 0.5 * std::sin(p.x() * 0.39 - p.y() * 0.19)));
}

QPainterPath Canvas::copied(QPainterPath path) const
{
    if (!m_copy || path.isEmpty())
        return path;
    const QTransform there = m_p->worldTransform() * m_copier;
    bool ok = false;
    const QTransform back = there.inverted(&ok);
    if (!ok)
        return path;
    const QPointF mid = there.map(path.boundingRect().center());
    const double loose = Copiers[m_copy].loose;
    const QPointF beside(loose * std::sin(mid.x() * 0.37 + mid.y() * 0.11), loose * std::sin(mid.y() * 0.29 - mid.x() * 0.17));
    for (int i = 0; i < path.elementCount(); ++i) {
        const QPainterPath::Element e = path.elementAt(i);
        const QPointF p = back.map(wandered(there.map(QPointF(e.x, e.y))) + beside);
        path.setElementPositionAt(i, p.x(), p.y());
    }
    return path;
}

// First they fade. Then the machine only knows grey. The last ones have been done by hand, with what was in the pencil case.
QColor Canvas::copied(const QColor &c) const
{
    if (!m_copy || !m_dyed)
        return c;
    const double l = (0.3 * c.red() + 0.59 * c.green() + 0.11 * c.blue()) / 255;
    const auto mixed = [](const QColor &a, const QColor &b, double k) {
        return QColor(int(std::lround(a.red() + (b.red() - a.red()) * k)), int(std::lround(a.green() + (b.green() - a.green()) * k)), int(std::lround(a.blue() + (b.blue() - a.blue()) * k)));
    };
    const int v = int(std::lround(l * 255));
    const QColor grey(v, v, v), white(255, 255, 255);
    if (m_copy == 1)
        return mixed(c, white, 0.07);
    if (m_copy == 2)
        return mixed(mixed(c, grey, 0.3), white, 0.24);
    if (m_copy == 3)
        return l < 0.36 ? QColor(62, 62, 76) : l < 0.55 ? QColor(124, 124, 140) : l < 0.74 ? QColor(174, 174, 188) : l < 0.9 ? QColor(214, 214, 224) : QColor(246, 246, 250);
    if (l < 0.17)
        return QColor(74, 68, 92);
    if (l > 0.93)
        return QColor(250, 249, 244);
    // One pencil further. That is about right.
    static const QColor pencils[] = {QColor(0xff, 0x9a, 0x3c), QColor(0x8c, 0xc8, 0x5a), QColor(0x3f, 0xb8, 0xb0), QColor(0x5a, 0x7f, 0xe0), QColor(0x9a, 0x7f, 0xd0), QColor(0xe5, 0x5a, 0x6e)};
    const int hue = c.hsvHue();
    const QColor pencil = hue < 0 || c.hsvSaturation() < 26 ? QColor(168, 166, 176) : pencils[(hue / 60) % 6];
    return m_copy == 4 ? pencil : mixed(pencil, QColor(150, 140, 122), 0.55);
}

void Canvas::again(const QPainterPath &path, const QColor &fill, const QColor &line, double width, double alpha)
{
    if (!m_p || alpha <= 0)
        return;
    const Copier &q = Copiers[m_copy];
    const QPainterPath now = copied(path);
    const QRectF box = now.boundingRect();
    const double scale = std::sqrt(std::abs((m_p->worldTransform() * m_copier).determinant()));
    if ((qMax(box.width(), box.height()) + (line.isValid() ? width : 0)) * scale < q.least)
        return;
    m_p->setOpacity(qBound(0.0, alpha, 1.0) * m_fade);
    if (fill.isValid()) {
        const QColor c = copied(fill);
        m_p->setPen(Qt::NoPen);
        if (m_copy < 4 || !m_dyed || c.lightness() > 240) {
            m_p->setBrush(c);
            m_p->drawPath(now);
        } else {
            // To and fro, and not over the edge. Mostly.
            m_p->save();
            m_p->setClipPath(now, Qt::IntersectClip);
            const QColor pale((c.red() + 510) / 3, (c.green() + 510) / 3, (c.blue() + 510) / 3);
            m_p->fillRect(box.adjusted(-1, -1, 1, 1), pale);
            QPainterPath zigzag;
            const double tall = box.height(), step = qMax((m_copy == 4 ? 3.1 : 4.6) / qMax(0.05, scale), (box.width() + tall) / 400);
            bool up = false;
            zigzag.moveTo(box.left() - tall * 0.5, box.bottom());
            for (double x = box.left() - tall * 0.5; x < box.right() + step; x += step) {
                up = !up;
                zigzag.lineTo(x + (up ? tall * 0.5 : 0), up ? box.top() - 1 : box.bottom() + 1);
            }
            m_p->setPen(QPen(c, (m_copy == 4 ? 2.1 : 2.8) / qMax(0.05, scale), Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
            m_p->setBrush(Qt::NoBrush);
            m_p->drawPath(zigzag);
            m_p->restore();
        }
    }
    if (line.isValid() && width > 0) {
        m_p->setBrush(Qt::NoBrush);
        m_p->setPen(QPen(copied(line), width * q.line, Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
        m_p->drawPath(now);
    }
}

// ---- light and shade ----

namespace
{
QColor between(const QColor &a, const QColor &b, double k)
{
    return QColor(int(std::lround(a.red() + (b.red() - a.red()) * k)), int(std::lround(a.green() + (b.green() - a.green()) * k)), int(std::lround(a.blue() + (b.blue() - a.blue()) * k)));
}
double luma(const QColor &c)
{
    return (0.3 * c.red() + 0.59 * c.green() + 0.11 * c.blue()) / 255;
}
// The line around something of that color. Around white it is the one that Tab has.
QColor lineAround(const QColor &c, const QColor &vein)
{
    const double l = luma(c);
    return between(between(c, vein, 0.6 + 0.26 * l), QColor(vein.red() * 46 / 100, vein.green() * 43 / 100, vein.blue() * 54 / 100), 0.42 * (1 - l));
}
QColor shadeOf(const QColor &c, const QColor &vein)
{
    return between(c, vein, 0.17 + 0.09 * luma(c));
}
}

// Printed on the paper that Tab is made of: clear and light, and what is dark is a dark blue rather than black. What belongs to
// Tab itself stays as it is.
QColor Canvas::paper(const QString &name)
{
    static const QSet<QString> own{QStringLiteral("#ffffff"), QStringLiteral("#8296f2"), QStringLiteral("#1d1926"), QStringLiteral("#dfe5ff"), QStringLiteral("#aab8ff"), QStringLiteral("#a9b8ff"), QStringLiteral("#b9c5ff"), QStringLiteral("#c6d0ff")};
    auto it = m_papers.constFind(name);
    if (it != m_papers.constEnd())
        return *it;
    const QColor c = color(name);
    QColor to = c;
    if (!own.contains(name)) {
        const double l = luma(c), dark = qBound(0.0, 1 - l / 0.44, 1.0);
        const auto vivid = [&](int v) {
            return qBound(0, int(std::lround(l * 255 + (v - l * 255) * 1.42)), 255);
        };
        to = between(QColor(vivid(c.red()), vivid(c.green()), vivid(c.blue())), QColor(255, 255, 255), 0.2 * (1 - dark) * (1 - l * 0.5));
        to = between(to, QColor(84, 96, 172), 0.46 * dark);
    }
    if (m_papers.size() > 1024)
        m_papers.clear();
    return *m_papers.insert(name, to);
}

void Canvas::shaped(const QPainterPath &original, const QColor &color, double deep, double rimWidth, const QColor &rim, double alpha)
{
    if (!m_p || alpha <= 0)
        return;
    if (m_measuring) {
        reach(original, rimWidth);
        return;
    }
    // No light and no shade any more, only a line around it.
    if (m_copy > 2) {
        again(original, color, rimWidth > 0 ? (rim.isValid() ? rim : lineAround(color, m_vein)) : QColor(), 1.5 * rimWidth, alpha);
        return;
    }
    const QPainterPath path = copied(original);
    const QColor fill = copied(color);
    const QRectF box = path.boundingRect();
    const double least = qMin(box.width(), box.height());
    if (deep <= 0)
        deep = qBound(0.5, least * 0.16, 5.5);
    // Where the light is, seen from the shape.
    const QTransform t = m_p->worldTransform();
    const QTransform back = QTransform(t.m11(), t.m12(), t.m21(), t.m22(), 0, 0).inverted();
    QPointF light = back.map(QPointF(-0.62, -0.78));
    const double far = std::hypot(light.x(), light.y());
    if (!(far > 0) || !std::isfinite(far))
        return;
    light /= far;
    m_p->setOpacity(qBound(0.0, alpha, 1.0) * m_fade);
    if (rimWidth > 0) {
        const QColor line = rim.isValid() ? rim : lineAround(fill, m_vein);
        // On small things it is thinner, but not much: it is the same pencil.
        m_p->setPen(QPen(line, 2 * rimWidth * qBound(0.8, 0.7 + least * 0.045, 1.6), Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
        m_p->setBrush(line);
        m_p->drawPath(path);
    }
    m_p->setPen(Qt::NoPen);
    // Too small for one to see the shade.
    const double scale = std::sqrt(std::abs(t.determinant()));
    if (least * scale < 5 || deep * scale < 0.95) {
        m_p->setBrush(fill);
        m_p->drawPath(path);
        return;
    }
    m_p->save();
    m_p->setClipPath(path, Qt::IntersectClip);
    // Parts that lie over each other would cancel out in a difference. So: all of it in the shade, and the shape again, moved
    // towards the light.
    m_p->fillRect(box.adjusted(-1, -1, 1, 1), shadeOf(fill, m_vein));
    m_p->setBrush(fill);
    m_p->drawPath(path.translated(light * deep));
    m_p->restore();
}

void Canvas::form(const QString &d, const QString &fill, double deep, double rimWidth, const QString &rim, double alpha)
{
    shaped(shape(d), paper(fill), deep, rimWidth, rim.isEmpty() ? QColor() : paper(rim), alpha);
}

void Canvas::formOval(double cx, double cy, double rx, double ry, const QString &fill, double deep, double rimWidth, const QString &rim, double alpha)
{
    if (rx <= 0 || ry <= 0)
        return;
    QPainterPath path;
    path.addEllipse(QPointF(cx, cy), rx, ry);
    shaped(path, paper(fill), deep, rimWidth, rim.isEmpty() ? QColor() : paper(rim), alpha);
}

void Canvas::limb(const QString &d, double width)
{
    if (width <= 0)
        return;
    QPainterPathStroker pen;
    pen.setWidth(width);
    pen.setCapStyle(Qt::RoundCap);
    pen.setJoinStyle(Qt::RoundJoin);
    m_body.addPath(pen.createStroke(shape(d)));
}

void Canvas::lump(double cx, double cy, double rx, double ry)
{
    QPainterPath path;
    path.addEllipse(QPointF(cx, cy), rx, ry);
    m_body.addPath(path);
}

void Canvas::piece(const QString &d)
{
    // All the same way round, or two that lie over each other would make a hole.
    const QPainterPath path = shape(d);
    const QPolygonF p = path.toFillPolygon();
    double area = 0;
    for (qsizetype i = 0; i + 1 < p.size(); ++i)
        area += p[i].x() * p[i + 1].y() - p[i + 1].x() * p[i].y();
    m_body.addPath(area < 0 ? path.toReversed() : path);
}

void Canvas::body(const QString &fill, double deep, double rimWidth, const QString &rim, double alpha)
{
    QPainterPath all;
    all.swap(m_body);
    all.setFillRule(Qt::WindingFill);
    if (!all.isEmpty())
        shaped(all, paper(fill), deep, rimWidth, rim.isEmpty() ? QColor() : paper(rim), alpha);
}

// Text is drawn once at 64 units, and kept: a menu asks for the same few words in every frame.
const QPainterPath &Canvas::words(const QString &s)
{
    const QString line = s.left(160), key = QString::number(m_weight) + u' ' + line;
    if (QPainterPath *p = m_words.object(key))
        return *p;
    QFont font;
    font.setPixelSize(64);
    font.setWeight(QFont::Weight(m_weight));
    auto *p = new QPainterPath;
    p->addText(QPointF(0, 0), font, line);
    m_words.insert(key, p);
    return *m_words.object(key);
}

double Canvas::textWidth(const QString &s, double size)
{
    return words(s).boundingRect().right() * size / 64;
}

void Canvas::text(double x, double y, const QString &s, double size, const QString &fill, double align, double alpha)
{
    if (!m_p || alpha <= 0 || size <= 0 || s.isEmpty())
        return;
    const QPainterPath &w = words(s);
    const double k = size / 64, width = w.boundingRect().right() * k;
    QTransform t;
    t.translate(x - width * (align + 1) / 2, y + size * 0.36);
    t.scale(k, k);
    const QPainterPath path = t.map(w);
    if (m_measuring)
        reach(path, 0);
    else if (begin(fill, QString(), 0, alpha))
        m_p->drawPath(path);
}

void Canvas::oval(double cx, double cy, double rx, double ry, const QString &fill, const QString &stroke, double width, double alpha)
{
    if (m_measuring) {
        if (m_p && alpha > 0 && rx > 0 && ry > 0) {
            QPainterPath path;
            path.addEllipse(QPointF(cx, cy), rx, ry);
            reach(path, stroke.isEmpty() ? 0 : width);
        }
    } else if (m_lit > 0 && alpha > 0.98 && !fill.isEmpty() && !stroke.isEmpty()) {
        formOval(cx, cy, rx, ry, fill, 0, width * 0.6, QString(), alpha);
    } else if (m_copy && rx > 0 && ry > 0) {
        QPainterPath path;
        path.addEllipse(QPointF(cx, cy), rx, ry);
        const auto dye = [this](const QString &name) {
            return name.isEmpty() ? QColor() : m_lit > 0 ? paper(name) : this->color(name);
        };
        again(path, dye(fill), dye(stroke), width, alpha);
    } else if (rx > 0 && ry > 0 && begin(fill, stroke, width, alpha))
        m_p->drawEllipse(QPointF(cx, cy), rx, ry);
}

void Canvas::glow(const QString &d, double x, double y, double r, const QString &fill, double alpha)
{
    // Light takes no room, so it is not measured.
    if (m_measuring || m_copy > 1 || r <= 0 || !begin(fill, QString(), 0, alpha))
        return;
    QRadialGradient light(QPointF(x, y), r);
    QColor c = color(fill);
    constexpr double Steps[][2] = {{0, 1}, {0.1, 0.86}, {0.2, 0.66}, {0.32, 0.45}, {0.46, 0.265}, {0.62, 0.125}, {0.8, 0.035}, {1, 0}};
    for (const auto &s : Steps) {
        c.setAlphaF(float(s[1]));
        light.setColorAt(s[0], c);
    }
    m_p->setBrush(light);
    if (d.isEmpty())
        m_p->drawEllipse(QPointF(x, y), r, r);
    else
        m_p->drawPath(shape(d));
}

void Canvas::clip(const QString &d)
{
    if (!m_p || m_depth <= 0)
        return;
    if (m_measuring) {
        // By hand: Qt makes a rectangle at 0, 0 of two that do not meet, and that would count.
        QRectF &w = m_within[m_depth];
        const QRectF r = (m_p->worldTransform() * m_base).map(shape(d)).boundingRect();
        w = QRectF(QPointF(std::max(w.left(), r.left()), std::max(w.top(), r.top())), QPointF(std::min(w.right(), r.right()), std::min(w.bottom(), r.bottom())));
    } else
        m_p->setClipPath(copied(shape(d)), Qt::IntersectClip);
}

namespace
{
// Round through the middles, so that the corners between the points do not show.
QPainterPath through(const QList<QPointF> &points)
{
    QPainterPath path(points.first());
    if (points.size() == 1)
        path.lineTo(points.first() + QPointF(0.01, 0));
    for (qsizetype i = 1; i < points.size(); ++i) {
        if (i + 1 < points.size())
            path.quadTo(points[i - 1], (points[i - 1] + points[i]) / 2);
        else
            path.lineTo(points[i]);
    }
    return path;
}
}

// Every line: color, width, and then four characters for each point. Lines end with a dot. Before the first one stands the
// color of the paper, which is of no interest here.
void Canvas::readLines(const QString &text)
{
    constexpr int MaxLines = 600;
    const auto value = [](QChar c) {
        const char16_t u = c.unicode();
        return u >= u'A' && u <= u'Z' ? u - u'A' : u >= u'a' && u <= u'z' ? u - u'a' + 26 : u >= u'0' && u <= u'9' ? u - u'0' + 52 : u == u'-' ? 62 : u == u'_' ? 63 : -1;
    };
    m_lines = text;
    m_ink.clear();
    const auto all = QStringView(text).mid(1).split(u'.', Qt::SkipEmptyParts);
    for (const QStringView &s : all) {
        if (m_ink.size() >= MaxLines)
            break;
        if (s.size() < 6 || (s.size() - 2) % 4 != 0 || value(s[0]) < 0 || value(s[1]) < 0)
            continue;
        Line line{value(s[0]), 0.5 + value(s[1]) * 0.25, {}, 1e9, {}};
        bool ok = true;
        for (qsizetype i = 2; i < s.size(); i += 4) {
            const int a = value(s[i]), b = value(s[i + 1]), c = value(s[i + 2]), d = value(s[i + 3]);
            ok = ok && a >= 0 && b >= 0 && c >= 0 && d >= 0;
            line.points << QPointF((a * 64 + b) * 0.05 - 60, (c * 64 + d) * 0.05 - 60);
            line.top = qMin(line.top, line.points.last().y() - line.width);
        }
        if (!ok)
            continue;
        line.path = through(line.points);
        m_ink << line;
    }
}

void Canvas::print(const QString &d, double a, double b, double c, double e, double x, double y, const QString &lines, const QString &colors, double alpha)
{
    const QTransform onto(a, b, c, e, x, y);
    if (!m_p || m_measuring || alpha <= 0 || !std::isfinite(a + b + c + e + x + y) || std::abs(onto.determinant()) < 1e-4)
        return;
    if (lines != m_lines)
        readLines(lines);
    const QPainterPath face = shape(d);
    const QRectF seen = onto.inverted().mapRect(face.boundingRect());
    m_p->save();
    m_p->setClipPath(face, Qt::IntersectClip);
    m_p->setTransform(onto, true);
    for (const Line &line : std::as_const(m_ink)) {
        const QString color = colors.mid(line.color * 7, 7);
        const double w = line.width;
        if (color.size() == 7 && line.path.boundingRect().adjusted(-w, -w, w, w).intersects(seen) && begin(QString(), color, w, alpha))
            m_p->drawPath(line.path);
    }
    m_p->restore();
}

bool Canvas::picture(const QString &name, double l, double t, double w, double h, double alpha)
{
    if (!m_p || w <= 0 || name.isEmpty() || name.size() > 40 || !std::all_of(name.cbegin(), name.cend(), [](QChar c) { return (c >= u'a' && c <= u'z') || c == u'-'; }))
        return false;
    // The last one is kept: a picture is often needed twice, one below the other.
    if (m_picture != name) {
        QFile file(QStringLiteral(":/wallpapers/%1.tw").arg(name));
        m_pictureImage = file.open(QIODevice::ReadOnly) ? readPicture(file.readAll()) : QImage();
        m_picture = name;
    }
    const QImage image = m_pictureImage;
    if (image.isNull())
        return false;
    m_p->save();
    m_p->setOpacity(qBound(0.0, alpha, 1.0) * m_fade);
    m_p->translate(l, h < 0 ? t - h : t);
    m_p->scale(1, h < 0 ? -1 : 1);
    m_p->setRenderHint(QPainter::SmoothPixmapTransform);
    // Made smaller beforehand, and well: the painter alone only looks at the nearest four points.
    const QTransform now = m_p->worldTransform();
    const double ratio = m_p->device()->devicePixelRatioF();
    const QSize size(qRound(w * std::hypot(now.m11(), now.m12()) * ratio), qRound(std::abs(h) * std::hypot(now.m21(), now.m22()) * ratio));
    const bool less = size.width() > 0 && size.height() > 0 && size.width() < image.width();
    m_p->drawImage(QRectF(0, 0, w, std::abs(h)), less ? image.scaled(size, Qt::IgnoreAspectRatio, Qt::SmoothTransformation) : image);
    m_p->restore();
    return true;
}

void Canvas::ink(const QString &grid, const QString &lines, const QString &colors, double above, double wider)
{
    if (!m_p)
        return;
    const auto numbers = QStringView(grid).split(u' ', Qt::SkipEmptyParts);
    if (numbers.size() != GridSize * GridSize * 2)
        return;
    QPointF at[GridSize][GridSize];
    for (int i = 0; i < GridSize * GridSize; ++i) {
        at[i / GridSize][i % GridSize] = {numbers[i * 2].toDouble(), numbers[i * 2 + 1].toDouble()};
        if (!std::isfinite(at[i / GridSize][i % GridSize].x()) || !std::isfinite(at[i / GridSize][i % GridSize].y()))
            return;
    }
    if (lines != m_lines)
        readLines(lines);
    const auto where = [&](QPointF p) {
        const double u = qBound(0.0, (p.x() - GridLeft) / GridAcross, GridSize - 1.0), v = qBound(0.0, (p.y() - GridTop) / GridDown, GridSize - 1.0);
        const int i = qMin(int(u), GridSize - 2), k = qMin(int(v), GridSize - 2);
        const double a = u - i, b = v - k;
        return (at[k][i] * (1 - a) + at[k][i + 1] * a) * (1 - b) + (at[k + 1][i] * (1 - a) + at[k + 1][i + 1] * a) * b;
    };
    // Of a drawing the last copies only have what one remembers of it: every other line, or the first one and a few more.
    const int every = m_copy == 5 ? 4 : m_copy == 4 ? 2 : 1;
    const QTransform there = m_copy ? m_p->worldTransform() * m_copier : QTransform(), back = there.inverted();
    int n = 0;
    for (const Line &line : std::as_const(m_ink)) {
        const QString color = colors.mid(line.color * 7, 7);
        if (color.size() != 7 || line.top > above)
            continue;
        if (n++ % every && m_ink.size() > every)
            continue;
        QList<QPointF> bent;
        bent.reserve(line.points.size());
        for (const QPointF &p : line.points)
            bent << (m_copy ? back.map(wandered(there.map(where(p)))) : where(p));
        const QPainterPath path = through(bent);
        if (m_measuring)
            reach(path, line.width + wider);
        else if (begin(QString(), color, line.width * Copiers[m_copy].line + wider, 1))
            m_p->drawPath(path);
    }
}
