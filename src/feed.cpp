// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "feed.h"

#include <QDBusConnection>
#include <QDBusConnectionInterface>
#include <QDBusError>
#include <QDBusReply>
#include <QDBusServiceWatcher>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QSet>
#include <algorithm>
#include <cmath>

namespace
{
constexpr int MaxBytes = 32 * 1024;
constexpr int MaxWindows = 128;
constexpr int Limit = 100000; // pixels
constexpr int MaxLift = 100;

bool readInt(const QJsonValue &v, int lo, int hi, int *out)
{
    if (!v.isDouble())
        return false;
    const double d = v.toDouble();
    if (!std::isfinite(d) || d < lo || d > hi)
        return false;
    *out = qRound(d);
    return true;
}

bool readRect(const QJsonArray &a, int at, QRect *out)
{
    int x, y, w, h;
    if (!readInt(a.at(at), -Limit, Limit, &x) || !readInt(a.at(at + 1), -Limit, Limit, &y) || !readInt(a.at(at + 2), 1, Limit, &w)
        || !readInt(a.at(at + 3), 1, Limit, &h))
        return false;
    *out = QRect(x, y, w, h);
    return true;
}

void findFreeTop(QList<WindowInfo> &list)
{
    for (int i = 0; i < list.size(); ++i) {
        const QRect r = list[i].rect;
        QList<QPair<int, int>> free{{r.left(), r.left() + r.width()}};
        for (int j = i + 1; j < list.size(); ++j) {
            const QRect o = list[j].rect;
            if (o.top() > r.top() || o.top() + o.height() <= r.top())
                continue;
            QList<QPair<int, int>> rest;
            for (const auto &[a, b] : std::as_const(free)) {
                const int l = std::min(b, o.left());
                const int m = std::max(a, o.left() + o.width());
                if (l > a)
                    rest.append({a, l});
                if (m < b)
                    rest.append({m, b});
            }
            free = rest;
        }
        for (const auto &[a, b] : std::as_const(free)) {
            list[i].parts << a << b;
            if (b - a > list[i].to - list[i].from) {
                list[i].from = a;
                list[i].to = b;
            }
        }
    }
}
}

bool parseDesktop(const QByteArray &json, DesktopInfo *out)
{
    if (json.size() > MaxBytes)
        return false;
    QJsonParseError err;
    const QJsonDocument doc = QJsonDocument::fromJson(json, &err);
    if (err.error != QJsonParseError::NoError || !doc.isObject())
        return false;
    // Exactly these five keys, each of exactly this type.
    const QJsonObject o = doc.object();
    const QJsonValue v = o.value(QLatin1String("v")), area = o.value(QLatin1String("area")), wins = o.value(QLatin1String("wins")), full = o.value(QLatin1String("full"));
    if (o.size() != 5 || !v.isDouble() || v.toDouble() != 4 || !area.isArray() || !wins.isArray() || !full.isBool())
        return false;
    DesktopInfo info;
    const QJsonArray size = area.toArray();
    int width = 0, height = 0;
    if (size.size() != 2 || !readInt(size.at(0), 1, Limit, &width) || !readInt(size.at(1), 1, Limit, &height))
        return false;
    info.area = QSize(width, height);
    if (!readInt(o.value(QLatin1String("lift")), 0, MaxLift, &info.lift))
        return false;
    const QJsonArray list = wins.toArray();
    if (list.size() > MaxWindows)
        return false;
    QSet<int> ids;
    for (const QJsonValue &item : list) {
        if (!item.isArray())
            return false;
        const QJsonArray a = item.toArray();
        WindowInfo w;
        int kind = 0;
        if (a.size() != 6 || !readInt(a.at(0), 1, 1 << 30, &w.id) || !readRect(a, 1, &w.rect) || !readInt(a.at(5), 0, 2, &kind) || ids.contains(w.id))
            return false;
        ids.insert(w.id);
        w.active = kind == 1;
        w.cover = kind == 2;
        info.windows.append(w);
    }
    info.fullscreen = full.toBool();
    findFreeTop(info.windows);
    *out = info;
    return true;
}

bool Feed::start()
{
    QDBusConnection bus = QDBusConnection::sessionBus();
    if (!bus.isConnected()) {
        m_error = QStringLiteral("There is no connection to the session bus: ") + bus.lastError().message();
        return false;
    }
    // Remembered, so that a message costs no question to the bus, however many come.
    const QString kwin = QStringLiteral("org.kde.KWin");
    auto *watcher = new QDBusServiceWatcher(kwin, bus, QDBusServiceWatcher::WatchForOwnerChange, this);
    connect(watcher, &QDBusServiceWatcher::serviceOwnerChanged, this, [this](const QString &, const QString &, const QString &owner) {
        m_kwin = owner;
    });
    m_kwin = bus.interface()->serviceOwner(kwin).value();
    if (!bus.registerObject(QLatin1String(Path), this, QDBusConnection::ExportScriptableSlots)) {
        m_error = QStringLiteral("The object on the session bus could not be created");
        return false;
    }
    const QDBusReply<QDBusConnectionInterface::RegisterServiceReply> r = bus.interface()->registerService(QLatin1String(Service));
    if (!r.isValid())
        m_error = QStringLiteral("The name on the session bus was refused: ") + r.error().message();
    else if (r.value() != QDBusConnectionInterface::ServiceRegistered)
        m_error = QStringLiteral("Tab is already running");
    return m_error.isEmpty();
}

bool Feed::busIsFiltered() const
{
    const QDBusReply<QStringList> names = QDBusConnection::sessionBus().interface()->registeredServiceNames();
    if (!names.isValid())
        return false;
    const QStringList known{QStringLiteral("org.freedesktop.DBus"), QStringLiteral("org.kde.KWin"), QStringLiteral("org.freedesktop.Notifications"), QLatin1String(Service)};
    const QStringList all = names.value();
    return std::all_of(all.begin(), all.end(), [&](const QString &n) {
        return n.startsWith(u':') || known.contains(n);
    });
}

// Window positions are accepted from the compositor only.
bool Feed::fromKWin() const
{
    return calledFromDBus() && !m_kwin.isEmpty() && m_kwin == message().service();
}

int Feed::Wanted()
{
    return fromKWin() ? answer() : 0;
}

int Feed::Windows(const QString &json)
{
    if (!fromKWin()) {
        if (calledFromDBus())
            sendErrorReply(QDBusError::AccessDenied, QStringLiteral("Only KWin may call this"));
        return 0;
    }
    DesktopInfo info;
    if (m_wanted && json.size() <= MaxBytes && parseDesktop(json.toUtf8(), &info))
        Q_EMIT desktopChanged(info);
    return answer();
}

void Feed::Stirred()
{
    if (m_wanted && m_watching && fromKWin())
        Q_EMIT stirred();
}

void Feed::React(const QString &name)
{
    if (name.size() > 16 || (m_lastReaction.isValid() && m_lastReaction.elapsed() < 2000))
        return;
    m_lastReaction.start();
    Q_EMIT reactionAsked(name);
}
