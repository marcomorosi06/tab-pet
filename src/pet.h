// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include "engine.h"
#include "login.h"
#include "settings.h"
#include "sound.h"
#include <QElapsedTimer>
#include <QHash>
#include <QJsonArray>
#include <QMenu>
#include <QRasterWindow>
#include <QTimer>

class Pet;

// A transparent window on the top layer that never takes keyboard focus.
class Surface : public QRasterWindow
{
    Q_OBJECT
public:
    // Everything is drawn on one window that covers the usable part of the screen and stays there, because the compositor
    // animates windows that appear, and with them what is on them. It lets the pointer through everywhere but on Tab.
    // Mark shows nothing and takes nothing. The KWin script notices when it appears, and where it is.
    enum Kind { Main, Mark };
    Surface(Pet *pet, Kind kind);
    void place(int left, int bottom);

protected:
    bool event(QEvent *e) override;
    void paintEvent(QPaintEvent *e) override;
    void resizeEvent(QResizeEvent *e) override;
    void mousePressEvent(QMouseEvent *e) override;
    void mouseMoveEvent(QMouseEvent *e) override;
    void mouseReleaseEvent(QMouseEvent *e) override;

private:
    Pet *m_pet;
    Kind m_kind;
};

class Pet : public QObject
{
    Q_OBJECT
public:
    Pet(Settings *settings, Feed *feed, int soundPipe, QObject *parent = nullptr);
    // Where the settings file is, as the user knows it. Only to be shown.
    void setPlace(const QString &folder);
    // Whether it starts with the session. Without it the menu says that this is not possible here.
    void setLogin(Login *login) { m_login = login; }
    // fresh: it has not been here a moment ago, so it makes an entrance. login: the session has just begun. windows: 1 with them, 0 without,
    // -1 as the settings say.
    void setBegins(bool fresh, bool login, int windows);
    ~Pet() override;

    static constexpr int StartAgain = 75; // exit code

    bool start();
    Engine *engine() { return &m_engine; }

    void setDesktop(const DesktopInfo &info);
    void desktopEvent(const QString &name, bool on);
    void react(const QString &name);

    // Used by the surfaces.
    void frame();
    void paint(const QRegion &part, QPainter *p, Surface::Kind kind);
    void areaKnown(const QSize &size);
    void press(QMouseEvent *e);
    void move(QMouseEvent *e);
    void release(QMouseEvent *e);
    void leave();
    void entered(const QPointF &at);

private:
    void fillMenu(QMenu *menu);
    void openPaper();
    QJsonArray paperItems(QMenu *menu, int depth = 0);
    QString paperData();
    QString stateText() const;
    static constexpr int PaperTurns = 1000; // from here on a number is a page and not a choice, see js/book.js
    void pickPaper(int i);
    void closePaper();
    bool applySound();
    void tell(const QString &name, bool on);
    void askForWindows();
    void updateWanted();
    void step();
    void schedule();
    void refresh();
    void sendWindows();
    void applyLift();
    void startGame();
    void endGame();
    void drawStick(QPainter *p) const;
    void play(const QString &clip);
    void startBall();
    void point(const QPointF &at);
    bool onBall(const QPointF &units) const;
    bool onThing(const QPointF &units) const;
    void thing(const char *what, const QPointF &units);
    void sayGoodbye();
    void updateMask();
    void tellTime();
    void remember();
    QPointF toScreen(const QPointF &units) const;
    QPointF toUnits(const QPointF &local) const;
    QRegion bounds() const;
    void startDrawing();
    void sketch(const char *what, const QPointF &units);
    QScreen *home() const;
    void tellSides();
    void arrive();
    bool seesWindows() const { return m_windows < 0 ? m_settings->flag("windows") : m_windows > 0; }

    Settings *m_settings;
    QString m_place;
    Login *m_login = nullptr;
    bool m_fresh = false;
    bool m_atLogin = false;
    bool m_first = false; // there were no settings: it has never been here
    bool m_unseen = false; // started, but it has not made its entrance yet
    int m_windows = -1; // what it was started with, until that is changed in the menu
    Feed *m_feed;
    Engine m_engine;
    Sound m_sound;
    Surface m_main;
    Surface m_mark;
    QTimer m_marked;
    QTimer m_gameOver;
    QElapsedTimer m_played;
    bool m_game = false;
    QMenu m_menu;
    bool m_paper = false; // Tab is the menu
    QList<QAction *> m_slips; // what the numbers in the booklet stand for
    QTimer m_wake;
    QTimer m_save;
    QElapsedTimer m_clock;
    DesktopInfo m_info;
    QSize m_area;
    double m_unit = 0.5;
    QRegion m_drawn; // where there may be something on the screen
    bool m_drawing = false; // a line on the sheet, with the button held down
    QRegion m_mask;
    bool m_ballDown = false;
    bool m_thingDown = false;
    bool m_near = false; // the pointer was over Tab last
    bool m_leaving = false; // it says goodbye, and then it closes
    QElapsedTimer m_toldTime;
    int m_tellAfter = 0; // in how many milliseconds it is told again
    QPointF m_pressed;
    bool m_started = false;
    bool m_down = false;
    bool m_dragging = false;
    bool m_paused = false;
    bool m_hidden = false;
    QHash<QString, bool> m_facts; // what the desktop said last, also before Tab was ready
};
