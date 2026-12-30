// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "events.h"

#include <QDBusConnection>
#include <QDBusPendingCallWatcher>
#include <QDBusPendingReply>

#ifdef TAB_IDLE
#include <KIdleTime>
#endif

namespace
{
const auto Props = QStringLiteral("org.freedesktop.DBus.Properties");
const auto Notify = QStringLiteral("org.freedesktop.Notifications");
const auto NotifyPath = QStringLiteral("/org/freedesktop/Notifications");
const auto Power = QStringLiteral("org.freedesktop.UPower");
const auto PowerPath = QStringLiteral("/org/freedesktop/UPower/devices/DisplayDevice");
const auto PowerDevice = QStringLiteral("org.freedesktop.UPower.Device");
constexpr int AwayAfter = 4 * 60 * 1000;
constexpr int PowerEvery = 5 * 60 * 1000;

QDBusPendingCall get(const QDBusConnection &bus, const QString &service, const QString &path, const QString &iface, const char *name)
{
    QDBusMessage m = QDBusMessage::createMethodCall(service, path, Props, QStringLiteral("Get"));
    m.setArguments({iface, QString::fromLatin1(name)});
    return bus.asyncCall(m);
}
}

void Events::start()
{
#ifdef TAB_IDLE
    // Only "nobody has touched the computer for a while". No keys, no pointer positions.
    auto *idle = KIdleTime::instance();
    idle->addIdleTimeout(AwayAfter);
    connect(idle, &KIdleTime::timeoutReached, this, [this, idle] {
        idle->catchNextResumeEvent();
        Q_EMIT changed(QStringLiteral("away"), true);
    });
    connect(idle, &KIdleTime::resumingFromIdle, this, [this] {
        Q_EMIT changed(QStringLiteral("away"), false);
    });
#endif
    QDBusConnection::sessionBus().connect(Notify, NotifyPath, Props, QStringLiteral("PropertiesChanged"), this,
                                          SLOT(notificationsChanged(QString, QVariantMap, QStringList)));
    readQuiet();
    // Asking for three values now and then tells less than UPower's change signal, which carries many more.
    m_power.setTimerType(Qt::VeryCoarseTimer);
    m_power.setInterval(PowerEvery);
    connect(&m_power, &QTimer::timeout, this, &Events::readPower);
    m_power.start();
    readPower();
}

void Events::readQuiet()
{
    auto *w = new QDBusPendingCallWatcher(get(QDBusConnection::sessionBus(), Notify, NotifyPath, Notify, "Inhibited"), this);
    connect(w, &QDBusPendingCallWatcher::finished, this, [this, w] {
        w->deleteLater();
        const QDBusPendingReply<QVariant> r = *w;
        if (r.isError())
            return;
        const bool on = r.value().toBool();
        if (on != m_quiet)
            Q_EMIT changed(QStringLiteral("dnd"), m_quiet = on);
    });
}

void Events::notificationsChanged(const QString &iface, const QVariantMap &values, const QStringList &invalidated)
{
    const auto key = QStringLiteral("Inhibited");
    if (iface == Notify && (values.contains(key) || invalidated.contains(key)))
        readQuiet();
}

// Present, discharging, percentage: each is read only if the one before it matters.
void Events::readPower()
{
    const auto ask = [this](const char *name, auto then) {
        auto *w = new QDBusPendingCallWatcher(get(QDBusConnection::systemBus(), Power, PowerPath, PowerDevice, name), this);
        connect(w, &QDBusPendingCallWatcher::finished, this, [w, then] {
            w->deleteLater();
            const QDBusPendingReply<QVariant> r = *w;
            if (!r.isError())
                then(r.value());
        });
    };
    const auto result = [this](bool low) {
        if (low != m_low)
            Q_EMIT changed(QStringLiteral("battery"), m_low = low);
    };
    ask("IsPresent", [this, ask, result](const QVariant &present) {
        if (!present.toBool()) {
            m_power.stop(); // no battery in this computer
            return;
        }
        ask("State", [ask, result](const QVariant &state) {
            constexpr uint Discharging = 2;
            if (state.toUInt() != Discharging)
                return result(false);
            ask("Percentage", [result](const QVariant &percent) {
                result(percent.toDouble() <= 15.0);
            });
        });
    });
}
