// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <QDBusContext>
#include <QElapsedTimer>
#include <QList>
#include <QObject>
#include <QRect>

struct WindowInfo {
    int id = 0;
    QRect rect; // pixels from the top left of the area
    bool active = false;
    // The widest part of the top edge that no window above covers.
    int from = 0;
    int to = 0;
    QList<int> parts = {}; // every visible part: from, to, from, to...
    bool cover = false; // a dialog, for example: it hides what is behind it, and that is all
};

struct DesktopInfo {
    QSize area; // usable part of the screen Tab is on
    QList<WindowInfo> windows; // on that screen, bottom to top
    bool fullscreen = false;
    int lift = 0; // how far a floating panel stands above that part, in pixels
};

// Strict reader for what the KWin script sends. Returns false for anything unexpected.
bool parseDesktop(const QByteArray &json, DesktopInfo *out);

// Everything other programs can say to Tab, over the session bus.
class Feed : public QObject, protected QDBusContext
{
    Q_OBJECT
    Q_CLASSINFO("D-Bus Interface", "org.tabpet.Tab")
public:
    using QObject::QObject;
    static constexpr auto Service = "org.tabpet.Tab";
    static constexpr auto Path = "/Tab";
    bool start();
    QString error() const { return m_error; }
    // Whether only the few names that Tab may know can be seen on the bus.
    bool busIsFiltered() const;
    // Whether KWin may send window positions at all.
    void setWanted(bool on) { m_wanted = on; }
    bool wanted() const { return m_wanted; }
    void setWatching(bool on) { m_watching = on; }
    bool watching() const { return m_watching; }

Q_SIGNALS:
    void desktopChanged(const DesktopInfo &info);
    void stirred();
    void reactionAsked(const QString &name);

public Q_SLOTS:
    // The KWin script asks this before it sends anything. 0: nothing. 1: windows. 3: also whether the pointer moves
    // abruptly near Tab, because Tab sleeps. Windows answers the same.
    Q_SCRIPTABLE int Wanted();
    Q_SCRIPTABLE int Windows(const QString &json);
    // The pointer has moved abruptly near Tab. Says neither where nor how.
    Q_SCRIPTABLE void Stirred();
    Q_SCRIPTABLE void React(const QString &name);

private:
    bool fromKWin() const;
    QString m_error;
    QString m_kwin; // its address on the bus
    int answer() const { return m_wanted ? (m_watching ? 3 : 1) : 0; }
    bool m_wanted = false;
    bool m_watching = false;
    QElapsedTimer m_lastReaction;
};
