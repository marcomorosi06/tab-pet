// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include "canvas.h"
#include "feed.h"
#include <QJSEngine>
#include <QJSValue>
#include <array>

// Runs the bundled animation code. Scripts are compiled into the program; none is ever loaded from disk.
class Engine : public QObject
{
    Q_OBJECT
public:
    struct State {
        double x = 0, y = 0, floor = 0; // paper units; y is negative upwards
        bool moving = false;
        double nextWake = -1; // ms, or -1 for nothing to wait for
        bool behind = false; // it hides behind a window
        bool apart = false; // and somebody else does not: then the scene itself takes care that nothing of Tab is painted there
        QRectF cover; // that window, in units from the bottom left
        QRectF scene, aside; // everything that moves around it, in units from the bottom left. In two boxes if there is a lot of nothing in between
    };

    explicit Engine(QObject *parent = nullptr);
    bool isValid() const;
    struct Toy {
        QPointF hand, tip, clip; // units from the bottom left
    };
    const Toy &toyState() const { return m_toy; }
    struct Ball {
        bool on = false, held = false; // held by the user
        QPointF at; // units from the bottom left
    };
    const Ball &ballState() const { return m_ball; }
    const State &state() const { return m_state; }

    // What is drawn around Tab, in paper units. Tab stands at x = 60, with its feet at y = 110.
    static constexpr double Left = -132, Top = -138, Right = 252, Bottom = 198, Floor = 110;
    // Everything that paint() may draw on lies in these boxes, in units from the bottom left.
    QList<QRectF> bounds() const;
    // Where the sheet is drawn on by the user, and the pencils for that. Empty when it is not.
    const QRectF &easel() const { return m_easel; }

    static constexpr int Keepsakes = 5, Guests = 4;
    // Where what stands around can be taken hold of, and where the hand may come across somebody. Empty boxes where there is nothing.
    const std::array<QRectF, Keepsakes + Guests> &handles() const { return m_handles; }

    QJSValue call(const char *name, const QJSValueList &args = {});
    void advance(double ms) { call("advance", {ms}); }
    void paint(QPainter *p);
    void setWindows(const DesktopInfo &info, double unit);
    QJSValue inspect() { return call("inspect"); }

    // Called by the animation code.
    Q_INVOKABLE void sleeping(bool on) { Q_EMIT sleepingChanged(on); }
    Q_INVOKABLE void toy(double x, double y, double tipX, double tipY, double clipX, double clipY);
    Q_INVOKABLE void sound(const QString &name, double level);
    Q_INVOKABLE void state(double x, double y, int moving, double next, double floor, int behind, double l, double t, double r, double b, double sl, double sb, double sr, double st);
    Q_INVOKABLE void aside(double l, double b, double r, double t) { m_state.aside = QRectF(QPointF(l, b), QPointF(r, t)); } // after state()
    Q_INVOKABLE void easel(double l, double b, double r, double t) { m_easel = QRectF(QPointF(l, b), QPointF(r, t)); }
    // Something that stands on the panel for a while, maybe far away from Tab. An empty box when there is nothing.
    Q_INVOKABLE void keepsake(int i, double l, double b, double r, double t)
    {
        if (i >= 0 && i < Keepsakes)
            m_keepsakes[size_t(i)] = QRectF(QPointF(l, b), QPointF(r, t));
    }
    // The part of it that one can take hold of.
    Q_INVOKABLE void handle(int i, double l, double b, double r, double t)
    {
        if (i >= 0 && i < Keepsakes + Guests)
            m_handles[size_t(i)] = QRectF(QPointF(l, b), QPointF(r, t));
    }
    // Tab has said goodbye.
    Q_INVOKABLE void parted() { Q_EMIT left(); }
    Q_INVOKABLE void drawn(const QString &lines) { Q_EMIT drawingChanged(lines); }
    Q_INVOKABLE void ball(int on, double x, double y, int held);

Q_SIGNALS:
    void sleepingChanged(bool on);
    void drawingChanged(const QString &lines);
    void left();
    void soundAsked(const QString &name, double level);

private:
    QJSEngine m_js;
    QJSValue m_api;
    QJSValue m_canvasJs;
    Canvas *m_canvas;
    State m_state;
    Toy m_toy;
    Ball m_ball;
    QRectF m_easel;
    std::array<QRectF, Keepsakes> m_keepsakes;
    std::array<QRectF, Keepsakes + Guests> m_handles;
};
