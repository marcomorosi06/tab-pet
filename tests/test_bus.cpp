// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "bus.h"
#include <QDBusConnection>
#include <QDBusConnectionInterface>
#include <QDBusMessage>
#include <QDBusPendingCallWatcher>
#include <QDBusPendingReply>
#include <QSignalSpy>
#include <QTemporaryDir>
#include <QTest>

// Stands in for systemd and for the notification service.
class Fake : public QObject
{
    Q_OBJECT
    Q_CLASSINFO("D-Bus Interface", "org.freedesktop.Notifications")
    Q_PROPERTY(bool Inhibited READ inhibited)
public:
    int calls = 0;
    bool inhibited() const { return true; }
public Q_SLOTS:
    Q_SCRIPTABLE void StartTransientUnit() { ++calls; }
    Q_SCRIPTABLE void Notify() { ++calls; }
};

// Runs on a bus of its own. Checks what can be reached through the proxy, and what can not.
class TestBus : public QObject
{
    Q_OBJECT
    QTemporaryDir m_run;
    Fake m_fake;
    QDBusConnection m_tab{QString()};

    QDBusMessage ask(const QString &service, const QString &path, const QString &iface, const QString &method, const QVariantList &args = {})
    {
        QDBusMessage m = QDBusMessage::createMethodCall(service, path, iface, method);
        m.setArguments(args);
        QDBusPendingCallWatcher w(m_tab.asyncCall(m, 3000));
        QSignalSpy spy(&w, &QDBusPendingCallWatcher::finished);
        spy.wait(4000);
        return w.reply();
    }

private Q_SLOTS:
    void initTestCase()
    {
        qputenv("XDG_RUNTIME_DIR", QFile::encodeName(m_run.path()));
        qputenv("DBUS_SYSTEM_BUS_ADDRESS", qgetenv("DBUS_SESSION_BUS_ADDRESS"));
        QDBusConnection real = QDBusConnection::sessionBus();
        QVERIFY(real.isConnected());
        for (const char *name : {"org.freedesktop.systemd1", "org.freedesktop.Notifications", "org.kde.KWin"})
            QVERIFY(real.registerService(QLatin1String(name)));
        QVERIFY(real.registerObject(QStringLiteral("/org/freedesktop/systemd1"), &m_fake, QDBusConnection::ExportScriptableSlots));
        QVERIFY(real.registerObject(QStringLiteral("/org/freedesktop/Notifications"), &m_fake, QDBusConnection::ExportScriptableSlots | QDBusConnection::ExportAllProperties));
        QCOMPARE(QString::fromStdString(Bus::startProxy()), QString());
        QVERIFY(qEnvironmentVariable("DBUS_SESSION_BUS_ADDRESS").endsWith(QLatin1String("/tab-pet/session")));
        m_tab = QDBusConnection::connectToBus(qEnvironmentVariable("DBUS_SESSION_BUS_ADDRESS"), QStringLiteral("tab"));
        QVERIFY(m_tab.isConnected());
    }
    void systemdIsOutOfReach()
    {
        const QDBusMessage r = ask(QStringLiteral("org.freedesktop.systemd1"), QStringLiteral("/org/freedesktop/systemd1"), QStringLiteral("org.freedesktop.Notifications"),
                                   QStringLiteral("StartTransientUnit"));
        QCOMPARE(r.type(), QDBusMessage::ErrorMessage);
        QCOMPARE(m_fake.calls, 0);
    }
    void kwinCanBeSeenButNotCalled()
    {
        const QString bus = QStringLiteral("org.freedesktop.DBus");
        QCOMPARE(ask(bus, QStringLiteral("/org/freedesktop/DBus"), bus, QStringLiteral("GetNameOwner"), {QStringLiteral("org.kde.KWin")}).type(), QDBusMessage::ReplyMessage);
        QCOMPARE(ask(QStringLiteral("org.kde.KWin"), QStringLiteral("/org/freedesktop/systemd1"), QStringLiteral("org.freedesktop.Notifications"), QStringLiteral("StartTransientUnit")).type(),
                 QDBusMessage::ErrorMessage);
        QCOMPARE(m_fake.calls, 0);
    }
    void notificationsCanOnlyBeAskedForTheirState()
    {
        const QString n = QStringLiteral("org.freedesktop.Notifications"), path = QStringLiteral("/org/freedesktop/Notifications");
        const QDBusMessage r = ask(n, path, QStringLiteral("org.freedesktop.DBus.Properties"), QStringLiteral("Get"), {n, QStringLiteral("Inhibited")});
        QCOMPARE(r.type(), QDBusMessage::ReplyMessage);
        QCOMPARE(r.arguments().value(0).value<QDBusVariant>().variant().toBool(), true);
        QCOMPARE(ask(n, path, n, QStringLiteral("Notify")).type(), QDBusMessage::ErrorMessage);
        QCOMPARE(m_fake.calls, 0);
    }
    void onlyItsOwnName()
    {
        const QString bus = QStringLiteral("org.freedesktop.DBus");
        const auto own = [&](const char *name) {
            return ask(bus, QStringLiteral("/org/freedesktop/DBus"), bus, QStringLiteral("RequestName"), {QString::fromLatin1(name), 0u}).type();
        };
        QCOMPARE(own("org.tabpet.Tab"), QDBusMessage::ReplyMessage);
        QCOMPARE(own("org.kde.other"), QDBusMessage::ErrorMessage);
    }
};
QTEST_GUILESS_MAIN(TestBus)
#include "test_bus.moc"
