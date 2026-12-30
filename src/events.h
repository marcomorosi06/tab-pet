// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <QDBusMessage>
#include <QObject>
#include <QTimer>
#include <QVariantMap>

// The few desktop facts Tab reacts to. Each one is a single yes or no; none is stored.
class Events : public QObject
{
    Q_OBJECT
public:
    using QObject::QObject;
    void start();

Q_SIGNALS:
    void changed(const QString &name, bool on); // away, dnd, battery

private Q_SLOTS:
    void notificationsChanged(const QString &iface, const QVariantMap &values, const QStringList &invalidated);

private:
    void readPower();
    void readQuiet();
    QTimer m_power;
    bool m_low = false;
    bool m_quiet = false;
};
