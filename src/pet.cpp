// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "pet.h"

#include <LayerShellQt/Window>
#include <QRegularExpression>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QPointer>
#include <QActionGroup>
#include <QCoreApplication>
#include <QDateTime>
#include <QGuiApplication>
#include <QMouseEvent>
#include <QPainter>
#include <QScreen>
#include <cmath>
#include <utility>

namespace
{
constexpr double Floor = Engine::Floor;
constexpr double BallSize = 52; // of the square in which the pointer reaches the paper ball, in units
constexpr int MarkSize = 120; // pixels
constexpr const char *StaysOpen = "staysOpen"; // of an action: the booklet stays open when it is chosen
const QRect Nowhere(-20, -20, 1, 1); // an empty mask would mean the whole window

// A choice in a menu: what it says, what it stands for, and a line about it.
struct Choice {
    QString text;
    QVariant value;
    QString hint;
};

LayerShellQt::Window *shell(QWindow *w)
{
    return LayerShellQt::Window::get(w);
}
}

// ---- Surface ----

Surface::Surface(Pet *pet, Kind kind)
    : m_pet(pet)
    , m_kind(kind)
{
    QSurfaceFormat f = format();
    f.setAlphaBufferSize(8);
    setFormat(f);
    setFlags(kind == Mark ? Qt::FramelessWindowHint | Qt::WindowTransparentForInput | Qt::WindowDoesNotAcceptFocus
                          : Qt::FramelessWindowHint | Qt::WindowDoesNotAcceptFocus);
    auto *s = shell(this);
    s->setScope(QStringLiteral("tab-pet"));
    s->setLayer(LayerShellQt::Window::LayerTop); // above windows, below full screen
    s->setKeyboardInteractivity(LayerShellQt::Window::KeyboardInteractivityNone);
    s->setExclusiveZone(0);
    s->setActivateOnShow(false);
    using W = LayerShellQt::Window;
    s->setAnchors(kind == Main ? W::Anchors(W::AnchorTop | W::AnchorBottom | W::AnchorLeft | W::AnchorRight) : W::Anchors(W::AnchorBottom | W::AnchorLeft));
}

void Surface::place(int left, int bottom)
{
    shell(this)->setMargins(QMargins(left, 0, 0, bottom));
}

bool Surface::event(QEvent *e)
{
    if (m_kind == Main) {
        if (e->type() == QEvent::UpdateRequest)
            m_pet->frame();
        else if (e->type() == QEvent::Enter)
            m_pet->entered(static_cast<QEnterEvent *>(e)->position());
        else if (e->type() == QEvent::Leave)
            m_pet->leave();
    }
    return QRasterWindow::event(e);
}

void Surface::paintEvent(QPaintEvent *e)
{
    QPainter p(this);
    m_pet->paint(e->region(), &p, m_kind);
}

void Surface::resizeEvent(QResizeEvent *e)
{
    QRasterWindow::resizeEvent(e);
    if (m_kind == Main)
        m_pet->areaKnown(e->size());
}

void Surface::mousePressEvent(QMouseEvent *e)
{
    m_pet->press(e);
}
void Surface::mouseMoveEvent(QMouseEvent *e)
{
    m_pet->move(e);
}
void Surface::mouseReleaseEvent(QMouseEvent *e)
{
    m_pet->release(e);
}

// ---- Pet ----

Pet::Pet(Settings *settings, Feed *feed, int soundPipe, QObject *parent)
    : QObject(parent)
    , m_settings(settings)
    , m_feed(feed)
    , m_sound(soundPipe)
    , m_main(this, Surface::Main)
    , m_mark(this, Surface::Mark)
{
    m_wake.setSingleShot(true);
    connect(&m_wake, &QTimer::timeout, this, [this] {
        step();
        refresh();
    });
    m_save.setSingleShot(true);
    m_save.setInterval(30000);
    connect(&m_save, &QTimer::timeout, this, [this] {
        remember();
    });
    // While Tab sleeps the KWin script watches for abrupt movements. It has to be told when that begins and ends.
    connect(
        &m_engine, &Engine::sleepingChanged, this,
        [this](bool on) {
            m_feed->setWatching(on);
            if (m_started && m_feed->wanted())
                askForWindows();
            else if (!on)
                m_mark.hide();
        },
        Qt::QueuedConnection);
    connect(m_feed, &Feed::stirred, this, [this] {
        if (!m_started)
            return;
        step();
        m_engine.call("stir");
        refresh();
    });
    connect(&m_engine, &Engine::soundAsked, &m_sound, &Sound::play);
    connect(&m_engine, &Engine::drawingChanged, this, [this](const QString &lines) {
        m_settings->set("drawing", lines.toStdString());
        m_settings->set("drawn", true);
    });
    connect(qGuiApp, &QGuiApplication::primaryScreenChanged, this, [this](QScreen *s) {
        if (!s)
            return;
        endGame();
        for (Surface *w : {&m_main, &m_mark}) {
            w->hide();
            w->setScreen(s);
        }
        m_main.show();
        tellSides();
    });
    for (const auto signal : {&QGuiApplication::screenAdded, &QGuiApplication::screenRemoved})
        connect(qGuiApp, signal, this, [this] { QTimer::singleShot(500, this, &Pet::tellSides); });
}

Pet::~Pet()
{
    if (m_started)
        remember();
}

// What is kept: where Tab stands, and how well it knows the user, unless that is switched off.
void Pet::remember()
{
    m_settings->set("place", m_engine.call("place").toNumber());
    if (m_settings->flag("remember"))
        m_settings->set("bond", std::round(m_engine.call("bond").toNumber()));
}

// Quit in the menu. Logging out does not wait for this, see quitOnSignals().
void Pet::sayGoodbye()
{
    // Nobody would see it.
    if (m_leaving || !m_started || m_unseen || m_hidden || m_paused || m_facts.value(QStringLiteral("dnd")))
        return QCoreApplication::quit();
    m_leaving = true;
    connect(&m_engine, &Engine::left, qApp, &QCoreApplication::quit, Qt::QueuedConnection);
    // Whatever comes between: it closes.
    QTimer::singleShot(6000, qApp, &QCoreApplication::quit);
    step();
    m_engine.call("bye");
    refresh();
}

void Pet::setBegins(bool fresh, bool login, int windows)
{
    m_fresh = fresh;
    m_atLogin = login;
    m_windows = windows;
}

// It has been started, and now it comes. Nobody would see that when something covers the whole screen, or is to be left in peace.
void Pet::arrive()
{
    if (!m_unseen)
        return;
    m_unseen = false;
    m_clock.restart();
    if (!m_hidden && !m_facts.value(QStringLiteral("dnd")) && !m_facts.value(QStringLiteral("away")))
        m_engine.call("arrive", {m_first});
    refresh();
}

// Only a short and plain one is written into the booklet.
void Pet::setPlace(const QString &folder)
{
    static const QRegularExpression plain(QStringLiteral("^~?/[A-Za-z0-9._/-]{1,46}$"));
    m_place = plain.match(folder).hasMatch() ? folder : QString();
}

bool Pet::start()
{
    if (!m_engine.isValid())
        return false;
    applySound();
    updateWanted();
    fillMenu(&m_menu);
    // The first time a menu is shown, its fonts and its looks have to be found, and that can take seconds. Done here, a
    // little after the start, the first right click is as quick as every other one.
    QTimer::singleShot(1500, this, [this] {
        const auto all = m_menu.findChildren<QMenu *>();
        m_menu.ensurePolished();
        m_menu.sizeHint();
        for (QMenu *m : all) {
            m->ensurePolished();
            m->sizeHint();
        }
    });
    m_marked.setSingleShot(true);
    m_marked.setInterval(400);
    connect(&m_marked, &QTimer::timeout, this, [this] {
        // It stays only while Tab sleeps: then the KWin script has to know where that is.
        if (!m_feed->watching())
            m_mark.hide();
    });
    // Nobody is playing any more: give the screen back.
    m_gameOver.setSingleShot(true);
    m_gameOver.setInterval(40000);
    connect(&m_gameOver, &QTimer::timeout, this, &Pet::endGame);
    shell(&m_mark)->setDesiredSize({MarkSize, MarkSize});
    m_mark.resize(MarkSize, MarkSize);
    m_mark.setScreen(home());
    // Its size tells how much room there is above the panel.
    m_main.setScreen(home());
    m_main.setMask(Nowhere);
    m_main.show();
    return true;
}

QScreen *Pet::home() const
{
    return QGuiApplication::primaryScreen();
}

void Pet::areaKnown(const QSize &size)
{
    if (size.width() < 200 || size.height() < 150)
        return;
    const bool same = size == m_area;
    m_area = size;
    if (!m_started) {
        m_unit = qBound(0.4, m_settings->number("size"), 1.5);
        m_clock.start();
        applyLift();
        tellTime();
        m_engine.call("seasons", {m_settings->flag("seasons")});
        // Before there was a choice, it could only be dressed for the season or not at all.
        if (!m_settings->has("outfit") && !m_settings->flag("seasons"))
            m_settings->set("outfit", std::string("none"));
        m_engine.call("outfit", {QString::fromStdString(m_settings->text("outfit"))});
        m_engine.call("drawing", {QString::fromStdString(m_settings->text("drawing")), m_settings->flag("drawn")});
        m_engine.call("bond", {m_settings->flag("remember") ? m_settings->number("bond") : 0.0});
        m_first = !m_settings->has("nature");
        // Found out once, by chance. From then on it is the same Tab.
        m_settings->set("nature", m_engine.call("nature", {QString::fromStdString(m_settings->text("nature"))}).toString().toStdString());
        m_engine.call("start", {m_area.width() / m_unit, m_area.height() / m_unit, m_settings->number("place"),
                                QString::fromStdString(m_settings->text("activity"))});
        m_engine.call("allowWindows", {seesWindows()});
        m_started = true;
        // When the session has just begun there is still a picture in front of everything, and the panel is not there yet.
        m_unseen = m_fresh;
        if (m_unseen)
            QTimer::singleShot(m_atLogin ? 6000 : 700, this, &Pet::arrive);
        tellSides();
        // Answers that came before Tab was ready. Do Not Disturb is last, because it wins.
        for (const char *name : {"battery", "away", "dnd"}) {
            if (m_facts.value(QLatin1String(name)))
                tell(QLatin1String(name), true);
        }
        sendWindows();
    } else if (!same) {
        m_engine.call("resize", {m_area.width() / m_unit, m_area.height() / m_unit});
        sendWindows();
        tellSides();
    }
    refresh();
}

// Whether the desktop goes on beside this screen. Tab does not climb an edge that is none.
void Pet::tellSides()
{
    const QScreen *own = home();
    if (!m_started || !own)
        return;
    const QRect g = own->geometry();
    bool left = false, right = false;
    for (const QScreen *s : QGuiApplication::screens()) {
        const QRect o = s->geometry();
        if (s == own || o.bottom() < g.top() || o.top() > g.bottom())
            continue;
        left = left || std::abs(o.right() + 1 - g.left()) < 3;
        right = right || std::abs(g.right() + 1 - o.left()) < 3;
    }
    m_engine.call("beside", {left, right});
}

// Only the paper itself takes clicks, and of that only what can be seen: not what is behind a window. The paper ball, too,
// and what Tab has standing around.
// Everywhere else the pointer goes to what lies below. Only during the game with the paper clip all of it comes here.
void Pet::updateMask()
{
    if (m_down || m_ballDown || m_thingDown)
        return; // the pointer stays with Tab until the button is let go
    const auto &st = m_engine.state();
    const auto box = [this](double l, double b, double r, double t) {
        return QRectF(toScreen({l, t}), toScreen({r, b})).toAlignedRect();
    };
    QRegion mask;
    if (m_game || m_paper) {
        mask = QRect(QPoint(), m_area);
    } else if (const QRectF &e = m_engine.easel(); e.width() > 0 && !m_hidden) {
        mask = box(e.left(), e.top(), e.right(), e.bottom());
    } else if (m_started && !m_hidden && !m_unseen) {
        mask = box(st.x - 38, -st.y, st.x + 40, Floor - 28 - st.y);
        if (st.behind)
            mask -= box(st.cover.left(), st.cover.top(), st.cover.right(), st.cover.bottom());
        if (const auto &b = m_engine.ballState(); b.on)
            mask += box(b.at.x() - BallSize / 2, b.at.y() - BallSize / 2, b.at.x() + BallSize / 2, b.at.y() + BallSize / 2);
        for (const QRectF &h : m_engine.handles()) {
            if (h.width() > 0)
                mask += box(h.left(), h.top(), h.right(), h.bottom());
        }
    }
    mask &= QRect(QPoint(), m_area);
    if (mask.isEmpty())
        mask = Nowhere;
    if (mask == m_mask)
        return;
    m_mask = mask;
    m_main.setMask(mask);
}

void Pet::step()
{
    if (m_started && m_toldTime.hasExpired(m_tellAfter))
        tellTime();
    if (m_started && !m_paused && !m_unseen)
        m_engine.advance(qMin<qint64>(m_clock.restart(), 24 * 3600 * 1000));
}

void Pet::frame()
{
    if (!m_started)
        return;
    if (m_engine.state().moving) {
        step();
        // What is painted now is what Tab looks like now, not when this was asked for.
        m_main.update(bounds() + m_drawn);
    }
    updateMask();
}

// The hour and the date, for its moods and for the seasons. No timer: it is looked at when something moves anyway, every
// five minutes and when a new hour begins.
void Pet::tellTime()
{
    constexpr int Hour = 60 * 60 * 1000;
    const QDateTime now = QDateTime::currentDateTime();
    m_toldTime.start();
    m_tellAfter = qMin(5 * 60 * 1000, Hour - now.time().msecsSinceStartOfDay() % Hour + 200);
    m_engine.call("time", {now.time().hour(), now.date().month(), now.date().day()});
}

// Where something may be drawn.
QRegion Pet::bounds() const
{
    const auto inPixels = [this](const QRectF &units) {
        return QRectF(toScreen(units.bottomLeft()), toScreen(units.topRight())).normalized().toAlignedRect().adjusted(-4, -4, 4, 4);
    };
    QRegion now;
    const auto boxes = m_engine.bounds();
    for (const QRectF &r : boxes)
        now += inPixels(r);
    if (m_game) {
        const auto &t = m_engine.toyState();
        QRectF all(toScreen(t.hand), QSizeF());
        for (const QPointF &q : {t.tip, t.clip})
            all |= QRectF(toScreen(q), QSizeF(1, 1));
        now += all.toAlignedRect().adjusted(-30, -30, 30, 30);
    }
    return now & QRect(QPoint(), m_area);
}

// Ask for a repaint; the next one is asked for only while Tab moves.
void Pet::refresh()
{
    if (!m_started || m_hidden || m_unseen)
        return;
    updateMask();
    m_main.update(bounds() + m_drawn);
    schedule();
}

void Pet::schedule()
{
    const auto &st = m_engine.state();
    m_wake.stop();
    if (m_paused || m_hidden || m_unseen || st.moving || st.nextWake < 0)
        return;
    m_wake.start(qBound(1, static_cast<int>(std::ceil(st.nextWake)), 3600 * 1000));
}

void Pet::paint(const QRegion &part, QPainter *p, Surface::Kind kind)
{
    p->setClipRegion(part);
    p->setCompositionMode(QPainter::CompositionMode_Source);
    p->fillRect(part.boundingRect(), Qt::transparent);
    if (kind == Surface::Mark)
        return;
    // Nothing is drawn where it would not be wiped away again: that stays on the screen.
    const QRegion now = m_started && !m_hidden && !m_unseen ? bounds() & part : QRegion();
    m_drawn = (m_drawn - part) + now;
    if (!now.isEmpty()) {
        p->setClipRegion(now);
        const auto &st = m_engine.state();
        p->setCompositionMode(QPainter::CompositionMode_SourceOver);
        p->setRenderHint(QPainter::Antialiasing);
        if (m_game) {
            p->save();
            drawStick(p);
            p->restore();
        }
        p->translate((st.x - 60) * m_unit, m_area.height() + (st.y - Floor) * m_unit);
        p->scale(m_unit, m_unit);
        // Nothing is drawn below the floor, so Tab can duck behind the panel or a title bar.
        const double ground = Floor - st.y - st.floor;
        QPainterPath area;
        // Nor beyond the sides of the screen, where another one may begin.
        area.addRect(QRectF(QPointF(60 - st.x, -4000), QPointF(60 - st.x + m_area.width() / m_unit, ground)));
        if (st.behind && !st.apart) {
            // Tab is on a layer above all windows: hiding behind one means not drawing over it.
            QPainterPath cover;
            const auto y = [&](double up) {
                return Floor - st.y - up;
            };
            cover.addRect(QRectF(QPointF(st.cover.left() - st.x + 60, y(st.cover.bottom())), QPointF(st.cover.right() - st.x + 60, y(st.cover.top()))).normalized());
            area -= cover;
        }
        p->setClipPath(area, Qt::IntersectClip);
        m_engine.paint(p);
    }
    if (m_started) {
        if (m_engine.state().moving && !m_paused && !m_hidden && !m_unseen) {
            QMetaObject::invokeMethod(this, &Pet::refresh, Qt::QueuedConnection);
        } else {
            schedule();
        }
    }
}

// ---- the hand ----

QPointF Pet::toUnits(const QPointF &local) const
{
    return {local.x() / m_unit, (m_area.height() - local.y()) / m_unit};
}

bool Pet::onBall(const QPointF &u) const
{
    const auto &b = m_engine.ballState();
    return b.on && qMax(std::abs(u.x() - b.at.x()), std::abs(u.y() - b.at.y())) <= BallSize / 2;
}

// What stands around, unless Tab or the ball is in front of it.
bool Pet::onThing(const QPointF &u) const
{
    const auto &st = m_engine.state();
    if (onBall(u) || QRectF(QPointF(st.x - 38, -st.y), QPointF(st.x + 40, Floor - 28 - st.y)).contains(u))
        return false;
    for (const QRectF &h : m_engine.handles()) {
        if (h.width() > 0 && h.contains(u))
            return true;
    }
    return false;
}

void Pet::thing(const char *what, const QPointF &u)
{
    step();
    m_engine.call("thing", {QLatin1String(what), u.x(), u.y()});
    refresh();
}

void Pet::entered(const QPointF &at)
{
    if (m_game)
        point(at);
}

void Pet::press(QMouseEvent *e)
{
    // Whoever clicks now is in a hurry.
    if (m_leaving)
        return QCoreApplication::quit();
    if (m_game)
        return endGame();
    const QPointF u = toUnits(e->position());
    if (m_engine.easel().width() > 0 && e->button() == Qt::LeftButton) {
        m_drawing = true;
        return sketch("down", u);
    }
    if (!m_paused && onBall(u)) {
        if (e->button() != Qt::LeftButton)
            return startBall(); // any other button puts it away
        m_ballDown = true;
        m_main.setCursor(Qt::ClosedHandCursor);
        step();
        m_engine.call("ballHold", {u.x(), u.y()});
        return refresh();
    }
    // To take, to touch, or with the right button to put away.
    if (!m_paused && !m_paper && onThing(u)) {
        if (e->button() == Qt::RightButton)
            return thing("away", u);
        if (e->button() != Qt::LeftButton)
            return;
        m_thingDown = true;
        m_pressed = e->position();
        return;
    }
    if (e->button() == Qt::MiddleButton) {
        startGame();
        return point(e->position());
    }
    if (m_paper) {
        const int i = m_engine.call("menuAt", {u.x(), u.y()}).toInt();
        if (i >= 0 && e->button() == Qt::LeftButton)
            pickPaper(i);
        else if (i == -2 && e->button() == Qt::LeftButton) {
            step();
            m_engine.call("menuPoke", {u.x(), u.y()});
            refresh();
        } else
            closePaper();
        return;
    }
    // Tab becomes the menu. With Shift, the plain menu of the toolkit.
    if (e->button() == Qt::RightButton && !(e->modifiers() & Qt::ShiftModifier) && !m_paused) {
        openPaper();
        return;
    }
    if (e->button() == Qt::RightButton) {
        m_menu.winId();
        m_menu.windowHandle()->setTransientParent(&m_main);
        m_menu.popup(m_main.mapToGlobal(e->position().toPoint()));
        return;
    }
    if (e->button() != Qt::LeftButton || m_paused)
        return;
    m_down = true;
    m_pressed = e->position();
}

void Pet::move(QMouseEvent *e)
{
    if (m_game)
        return point(e->position());
    if (!m_started || m_paused)
        return;
    const QPointF u = toUnits(e->position());
    if (m_drawing || m_engine.easel().width() > 0)
        return sketch("move", u);
    if (m_paper) {
        step();
        const int i = m_engine.call("menuHover", {u.x(), u.y()}).toInt();
        m_main.setCursor(i >= 0 ? Qt::PointingHandCursor : Qt::ArrowCursor);
        if (i == -3)
            closePaper();
        return refresh();
    }
    if (m_thingDown) {
        if (!m_dragging) {
            if ((e->position() - m_pressed).manhattanLength() <= 8)
                return;
            m_dragging = true;
            m_main.setCursor(Qt::ClosedHandCursor);
            thing("down", toUnits(m_pressed));
        }
        return thing("move", u);
    }
    if (m_ballDown) {
        step();
        m_engine.call("ballHold", {u.x(), u.y()});
    } else if (m_down) {
        if (!m_dragging && (e->position() - m_pressed).manhattanLength() <= 10)
            return;
        m_dragging = true;
        step();
        m_engine.call("hold", {u.x(), u.y()});
    } else if (onBall(u)) {
        m_main.setCursor(Qt::OpenHandCursor);
        return;
    } else if (onThing(u)) {
        step();
        // Whoever is in a hurry takes notice of the hand a little earlier. There is nothing to take hold of there.
        m_main.setCursor(m_engine.call("grips", {u.x(), u.y()}).toBool() ? Qt::OpenHandCursor : Qt::ArrowCursor);
        // Most of them do not mind being pointed at. Then nothing has to be painted again either.
        const bool minds = m_engine.call("thing", {QStringLiteral("over"), u.x(), u.y()}).toBool();
        if (!m_near && !minds)
            return;
        // The hand has gone over from Tab to one of its things.
        if (std::exchange(m_near, false))
            m_engine.call("leave");
    } else {
        m_main.setCursor(Qt::ArrowCursor);
        m_near = true;
        step();
        m_engine.call("hover", {u.x(), u.y()});
    }
    refresh();
}

void Pet::release(QMouseEvent *e)
{
    // Letting go counts too, in case the press got lost. Not right away: the click that started the game ends then.
    if (m_game && m_played.elapsed() > 500)
        return endGame();
    if (m_drawing && e->button() == Qt::LeftButton) {
        m_drawing = false;
        return sketch("up", toUnits(e->position()));
    }
    if (e->button() == Qt::LeftButton && m_thingDown) {
        m_thingDown = false;
        const bool taken = std::exchange(m_dragging, false);
        m_main.setCursor(Qt::OpenHandCursor);
        return thing(taken ? "up" : "tap", toUnits(taken ? e->position() : m_pressed));
    }
    if (e->button() != Qt::LeftButton || !(m_down || m_ballDown))
        return;
    step();
    if (m_ballDown) {
        m_ballDown = false;
        m_main.setCursor(Qt::OpenHandCursor);
        m_engine.call("ballDrop");
    } else {
        m_down = false;
        m_engine.call(m_dragging ? "drop" : "pat");
        m_dragging = false;
    }
    m_save.start();
    refresh();
}

void Pet::leave()
{
    if (m_paper) {
        step();
        m_engine.call("menuHover", {-1e5, -1e5});
        return refresh();
    }
    if (m_started && !m_down && !m_ballDown && !m_thingDown && !m_game) {
        m_near = false;
        step();
        m_engine.call("leave");
        refresh();
    }
}

// ---- drawing on it ----

void Pet::startDrawing()
{
    if (!m_started || m_game || m_dragging || m_hidden || m_facts.value(QStringLiteral("dnd")))
        return;
    step();
    m_engine.call("easel", {true});
    refresh();
}

// The animation code knows where the pencils are. It says what is under the pointer.
void Pet::sketch(const char *what, const QPointF &u)
{
    step();
    const int there = m_engine.call("sketch", {QLatin1String(what), u.x(), u.y()}).toInt();
    m_main.setCursor(there == 1 ? Qt::CrossCursor : there == 2 ? Qt::PointingHandCursor : Qt::ArrowCursor);
    refresh();
}

// ---- the game ----

QPointF Pet::toScreen(const QPointF &u) const
{
    return {u.x() * m_unit, m_area.height() - u.y() * m_unit};
}

// Wayland tells Tab about the pointer only where its window takes it, and that is good. For the game, and only then, that is
// everywhere. Any click gives the screen back, and so does not moving for a while.
void Pet::startGame()
{
    if (!m_started || m_game || m_dragging || m_ballDown || m_drawing || m_engine.easel().width() > 0 || m_hidden || m_facts.value(QStringLiteral("dnd")))
        return;
    step();
    m_down = false;
    m_game = true;
    const auto &st = m_engine.state();
    m_engine.call("toy", {true, st.x + 60, -st.y + 200});
    m_main.setCursor(Qt::BlankCursor); // the stick takes its place
    m_gameOver.start();
    m_played.start();
    refresh();
}

void Pet::point(const QPointF &at)
{
    if (!m_game)
        return;
    step();
    m_engine.call("point", {at.x() / m_unit, (m_area.height() - at.y()) / m_unit});
    m_gameOver.start();
    refresh();
}

void Pet::endGame()
{
    if (!m_game)
        return;
    step();
    m_engine.call("toy", {false});
    m_game = false;
    m_gameOver.stop();
    m_main.setCursor(Qt::ArrowCursor);
    m_save.start();
    refresh();
}

// ---- the paper ball ----

void Pet::startBall()
{
    if (!m_started || m_game || m_dragging || m_drawing || m_hidden || m_facts.value(QStringLiteral("dnd")))
        return;
    step();
    m_engine.call("ball", {!m_engine.ballState().on});
    refresh();
}

void Pet::drawStick(QPainter *p) const
{
    const auto &t = m_engine.toyState();
    const QPointF hand = toScreen(t.hand), tip = toScreen(t.tip), clip = toScreen(t.clip);
    const double u = m_unit;
    const QPointF along = QPointF(30, 36) * u;
    const QPointF end = hand + along * 0.35;
    // The string hangs through when it is not tight.
    const double slack = qMax(0.0, 72 * u - QLineF(tip, clip).length());
    QPainterPath string(tip);
    string.quadTo((tip + clip) / 2 + QPointF(0, slack * 0.8), clip);
    p->setPen(QPen(QColor(0x6f, 0x78, 0x99), 1.6 * u, Qt::SolidLine, Qt::RoundCap));
    p->drawPath(string);
    // The stick bends when Tab pulls. At rest its tip is here:
    const QPointF straight = hand + QPointF(-30, -36) * u;
    QPainterPath stick(end);
    stick.quadTo(hand + (straight - hand) * 0.55, tip);
    p->setBrush(Qt::NoBrush);
    p->setPen(QPen(QColor(0x7a, 0x50, 0x30), 8 * u, Qt::SolidLine, Qt::RoundCap));
    p->drawPath(stick);
    p->setPen(QPen(QColor(0xd9, 0xa0, 0x66), 5 * u, Qt::SolidLine, Qt::RoundCap));
    p->drawPath(stick);
    // The paper clip hangs in the direction of the string.
    const QPointF d = clip - tip;
    p->translate(clip);
    p->rotate(qRadiansToDegrees(std::atan2(-d.x(), qMax(1.0, d.y()))));
    p->scale(u, u);
    const QPainterPath wire = readPath(u"M-5 -2V14Q-5 21 1 21Q7 21 7 14V-5Q7 -10 2 -10Q-2 -10 -2 -5V11Q-2 14 1 14Q4 14 4 11V-1");
    p->setPen(QPen(QColor(0x3d, 0x4f, 0xb5), 4.4, Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
    p->drawPath(wire);
    p->setPen(QPen(QColor(0x9f, 0xb0, 0xff), 2.2, Qt::SolidLine, Qt::RoundCap, Qt::RoundJoin));
    p->drawPath(wire);
}

// ---- the desktop ----

void Pet::setDesktop(const DesktopInfo &info)
{
    m_info = info;
    if (info.fullscreen)
        endGame();
    // Nothing is drawn while a full screen window is in use.
    if (info.fullscreen != m_hidden) {
        m_hidden = info.fullscreen;
        m_clock.restart();
        if (m_hidden) {
            m_wake.stop();
            updateMask();
            m_engine.call("easel", {false});
            m_main.update(m_drawn);
        }
    }
    sendWindows();
    refresh();
}

// The space that Plasma reserves for a panel does not change when the panel floats, so Wayland does not tell. The KWin
// script does. Without it, the menu says whether to expect the 8 pixels that Plasma uses.
void Pet::applyLift()
{
    constexpr int PlasmaGap = 8;
    const int pixels = !m_info.area.isEmpty() ? m_info.lift : m_settings->flag("floating") ? PlasmaGap : 0;
    m_engine.call("lift", {pixels / m_unit});
}

void Pet::sendWindows()
{
    applyLift();
    m_engine.call("watched", {!m_info.area.isEmpty()});
    if (!m_started || m_info.area.isEmpty())
        return;
    step();
    m_engine.setWindows(m_info, m_unit);
}

// Window positions are of no use while Tab hides for Do Not Disturb, or while nobody is at the computer.
void Pet::updateWanted()
{
    const bool wanted = seesWindows() && !m_facts.value(QStringLiteral("dnd")) && !m_facts.value(QStringLiteral("away"));
    if (wanted == m_feed->wanted())
        return;
    m_feed->setWanted(wanted);
    if (wanted && m_started)
        askForWindows();
}

// The KWin script wakes up when a window of ours appears, and then asks whether we want positions.
void Pet::askForWindows()
{
    const auto &st = m_engine.state();
    m_mark.hide();
    m_mark.place(qRound(st.x * m_unit) - MarkSize / 2, qMax(0, qRound(-st.y * m_unit)));
    m_mark.show();
    m_marked.start();
}

// Silent on Do Not Disturb, whatever the menu says.
bool Pet::applySound()
{
    const bool wanted = m_settings->flag("sound");
    m_sound.setEnabled(wanted && !m_facts.value(QStringLiteral("dnd")));
    return !wanted || m_sound.hasHelper();
}

void Pet::desktopEvent(const QString &name, bool on)
{
    m_facts.insert(name, on);
    if (on)
        endGame();
    if (name == QLatin1String("dnd"))
        applySound();
    if (m_started)
        tell(name, on);
    updateWanted();
}

void Pet::tell(const QString &name, bool on)
{
    step();
    m_engine.call("desktop", {name, on});
    refresh();
}

void Pet::react(const QString &name)
{
    if (!m_started || m_paused || !m_settings->flag("reactions"))
        return;
    step();
    m_engine.call("react", {name});
    refresh();
}

void Pet::play(const QString &clip)
{
    step();
    m_engine.call("play", {clip, true}); // what can last, lasts
    refresh();
}

// ---- the menu ----

// The same menu, in a booklet that Tab becomes.
void Pet::openPaper()
{
    if (!m_started || m_hidden)
        return;
    m_paper = true;
    step();
    m_engine.call("menuOpen", {paperData(), m_unit});
    refresh();
}

static QString cleanText(QString t)
{
    return t.remove(QLatin1Char('&')).left(160);
}

// What a menu holds, with the menus in it. Every choice gets a number, which is its place in m_slips.
QJsonArray Pet::paperItems(QMenu *menu, int depth)
{
    QJsonArray items;
    if (depth > 4)
        return items;
    Q_EMIT menu->aboutToShow(); // so that every tick is up to date
    const auto all = menu->actions();
    for (QAction *a : all) {
        const QString name = a->data().toString().left(40);
        if (!a->isVisible() || a->isSeparator() || name == QLatin1String("about"))
            continue;
        QJsonObject o{{QStringLiteral("t"), cleanText(a->text())}, {QStringLiteral("v"), name}, {QStringLiteral("h"), cleanText(a->statusTip())}};
        if (!a->isEnabled())
            o[QStringLiteral("off")] = true;
        if (QMenu *sub = a->menu()) {
            o[QStringLiteral("items")] = paperItems(sub, depth + 1);
        } else {
            o[QStringLiteral("i")] = int(m_slips.size());
            m_slips << a;
            if (a->isCheckable()) {
                o[QStringLiteral("kind")] = a->actionGroup() ? 2 : 1;
                o[QStringLiteral("on")] = a->isChecked();
            }
        }
        items.append(o);
    }
    return items;
}

QString Pet::paperData()
{
    m_slips.clear();
    const QJsonArray items = paperItems(&m_menu);
    return QString::fromUtf8(QJsonDocument(QJsonObject{{QStringLiteral("items"), items}, {QStringLiteral("rest"), tr("Settings")}, {QStringLiteral("place"), m_place}, {QStringLiteral("note"), QStringLiteral(TAB_VERSION " - ") + stateText()}}).toJson(QJsonDocument::Compact));
}

void Pet::pickPaper(int i)
{
    step();
    if (i >= PaperTurns) {
        m_engine.call("menuGo", {i});
        return refresh();
    }
    if (i < 0 || i >= m_slips.size())
        return;
    QAction *a = m_slips[i];
    if (!a->isEnabled()) {
        m_engine.call("menuNo", {i});
        return refresh();
    }
    // A setting leaves the booklet open, to see it change. Everything else is done once Tab has closed it.
    if (a->property(StaysOpen).toBool()) {
        a->trigger();
        m_engine.call("menuData", {paperData(), m_unit});
        return refresh();
    }
    m_engine.call("menuPick", {i});
    m_paper = false;
    m_main.setCursor(Qt::ArrowCursor);
    refresh();
    QPointer<QAction> later(a);
    QTimer::singleShot(420, this, [later] {
        if (later)
            later->trigger();
    });
}

void Pet::closePaper()
{
    if (!m_paper)
        return;
    m_paper = false;
    m_main.setCursor(Qt::ArrowCursor);
    step();
    m_engine.call("menuClose");
    refresh();
}

// Whether the KWin script has said anything.
QString Pet::stateText() const
{
    return !seesWindows() ? tr("windows off") : m_info.area.isEmpty() ? tr("KWin script is not on") : tr("sees windows");
}

void Pet::fillMenu(QMenu *menu)
{
    const auto toggle = [&](const QString &text, const QString &hint, const char *key, auto apply) {
        QAction *a = menu->addAction(text);
        a->setData(QString::fromLatin1(key)); // for what the stage shows
        a->setStatusTip(hint);
        a->setProperty(StaysOpen, true);
        a->setCheckable(true);
        a->setChecked(m_settings->flag(key));
        connect(menu, &QMenu::aboutToShow, a, [=, this] {
            a->setChecked(m_settings->flag(key));
        });
        connect(a, &QAction::triggered, this, [=, this](bool on) {
            m_settings->set(key, on);
            step();
            apply(on);
            refresh();
        });
        return a;
    };
    const auto isChosen = [this](const char *key, const QVariant &value) {
        return value.typeId() == QMetaType::Double ? qFuzzyCompare(m_settings->number(key), value.toDouble()) : m_settings->text(key) == value.toString().toStdString();
    };
    const auto choice = [&](const QString &title, const char *key, const QList<Choice> &items, auto apply) {
        QMenu *sub = menu->addMenu(title);
        auto *group = new QActionGroup(sub);
        for (const auto &[text, value, hint] : items) {
            QAction *a = sub->addAction(text);
            a->setStatusTip(hint);
            a->setData(value);
            a->setCheckable(true);
            a->setActionGroup(group);
            a->setChecked(isChosen(key, value));
            connect(sub, &QMenu::aboutToShow, a, [=, this] {
                a->setChecked(isChosen(key, value));
            });
            connect(a, &QAction::triggered, this, [=, this] {
                if (value.typeId() == QMetaType::Double)
                    m_settings->set(key, value.toDouble());
                else
                    m_settings->set(key, value.toString().toStdString());
                step();
                apply(value);
                refresh();
            });
        }
        return sub;
    };

    // Which version this is, and whether the KWin script has said anything.
    QAction *about = menu->addAction(QString());
    about->setEnabled(false);
    about->setData(QStringLiteral("about"));
    connect(menu, &QMenu::aboutToShow, about, [=, this] {
        about->setText(QStringLiteral("Tab " TAB_VERSION " - ") + stateText());
    });
    menu->addSeparator();
    // The data of an action names what the stage in the booklet shows for it, its status tip is the line below.
    const auto named = [](QAction *a, const char *scene, const QString &hint = {}) {
        a->setData(QString::fromLatin1(scene));
        a->setStatusTip(hint);
        return a;
    };
    QMenu *games = menu->addMenu(tr("Play"));
    named(games->menuAction(), "play");
    connect(named(games->addAction(tr("Paper clip")), "game-clip", tr("On a string, for Tab to chase. A middle click on Tab starts it, too.")), &QAction::triggered, this, &Pet::startGame);
    QAction *ball = named(games->addAction(tr("Paper ball")), "game-ball", tr("Throw it, and Tab brings it back."));
    connect(ball, &QAction::triggered, this, &Pet::startBall);
    connect(games, &QMenu::aboutToShow, ball, [=, this] {
        ball->setText(m_engine.ballState().on ? tr("Put the paper ball away") : tr("Paper ball"));
    });
    connect(named(games->addAction(tr("Hide and seek")), "seek", tr("Click on the piece of Tab that sticks out somewhere.")), &QAction::triggered, this, [this] {
        play(QStringLiteral("seek"));
    });
    connect(named(games->addAction(tr("Draw on Tab")), "draw", tr("Opens an easel with pencils. The drawing stays on Tab until you erase it.")), &QAction::triggered, this, &Pet::startDrawing);
    connect(named(games->addAction(tr("Tidy up")), "tidy", tr("Puts away what Tab has standing around. A right click on one of these things puts away that one. You can also carry them somewhere else, or throw them.")), &QAction::triggered, this, [this] {
        step();
        m_engine.call("tidy");
        refresh();
    });
    QMenu *outfit = choice(tr("Outfit"), "outfit",
        {
            {tr("In season"), QStringLiteral("season"), tr("Dressed for the time of the year, or not at all.")},
            {tr("Just paper"), QStringLiteral("none"), tr("No clothes.")},
            {tr("Gunslinger"), QStringLiteral("cowboy"), tr("Has a feud with a cactus.")},
            {tr("Pink bow"), QStringLiteral("bow"), tr("Dances ballet, more or less.")},
            {tr("Grandpa"), QStringLiteral("grandpa"), tr("Feeds the pigeons. Mind the back.")},
            {tr("Grandma"), QStringLiteral("grandma"), tr("Always bakes too many cookies.")},
            {tr("Programmer"), QStringLiteral("coder"), tr("Releases on a Friday.")},
            {tr("Wizard"), QStringLiteral("wizard"), tr("Not every spell works.")},
            {tr("Pirate"), QStringLiteral("pirate"), tr("Digs for treasure and argues with a parrot.")},
            {tr("Astronaut"), QStringLiteral("astronaut"), tr("To the moon in a cardboard rocket.")},
            {tr("Superhero"), QStringLiteral("hero"), tr("Gets the cat out of the tree.")},
            {tr("Chef"), QStringLiteral("chef"), tr("Makes pancakes. Some of them land in the pan.")},
            {tr("Detective"), QStringLiteral("detective"), tr("Somebody has been at the cheese.")},
            {tr("Ninja"), QStringLiteral("ninja"), tr("You did not see anything.")},
            {tr("Economist"), QStringLiteral("economist"), tr("Buys high, sells low, and is always on the phone.")},
            {tr("Professor"), QStringLiteral("professor"), tr("Knows everything, except where the glasses are.")},
            {tr("Centurion"), QStringLiteral("centurion"), tr("Commands a legion. The legion is somewhere else.")},
            {tr("Caesar"), QStringLiteral("caesar"), tr("Comes, sees, and the third thing now and then.")},
            {tr("Socrates"), QStringLiteral("socrates"), tr("Has questions. The skeleton has had enough of them.")},
            {tr("Zeus"), QStringLiteral("zeus"), tr("Throws lightning. Not always in the right direction.")},
            {tr("Pharaoh"), QStringLiteral("pharaoh"), tr("Always seen from the side. Builds something pointed.")},
        },
        [this](const QVariant &v) {
            m_engine.call("outfit", {v.toString(), true});
        });
    named(outfit->menuAction(), "outfit");
    outfit->insertSeparator(outfit->actions().at(2));
    // Whoever wears a crown, or thinks so.
    outfit->insertSeparator(outfit->actions().at(17));
    outfit->addSeparator();
    QAction *perform = named(outfit->addAction(tr("Do something in it")), "perform");
    connect(outfit, &QMenu::aboutToShow, perform, [=, this] {
        const std::string now = m_settings->text("outfit");
        const bool can = now != "season" && now != "none";
        perform->setEnabled(can);
        perform->setStatusTip(can ? tr("One of the scenes that belong to what Tab wears.") : tr("Only while Tab wears something of its own choice."));
    });
    connect(perform, &QAction::triggered, this, [this] {
        step();
        m_engine.call("inCharacter");
        refresh();
    });
    QAction *drawn = named(outfit->addAction(tr("Show my drawing")), "drawn");
    drawn->setCheckable(true);
    drawn->setProperty(StaysOpen, true);
    connect(outfit, &QMenu::aboutToShow, drawn, [=, this] {
        drawn->setChecked(m_settings->flag("drawn"));
        const bool any = m_settings->text("drawing").size() > 1;
        drawn->setEnabled(any);
        drawn->setStatusTip(any ? tr("What you have drawn on Tab. It goes together with every outfit.") : tr("There is none yet. Draw on Tab first."));
    });
    connect(drawn, &QAction::triggered, this, [this](bool on) {
        m_settings->set("drawn", on);
        step();
        m_engine.call("drawing", {QString::fromStdString(m_settings->text("drawing")), on});
        refresh();
    });
    QMenu *tricks = menu->addMenu(tr("Tricks"));
    named(tricks->menuAction(), "tricks");
    const auto group = [&](const QString &title, const char *scene, const QList<Choice> &list) {
        QMenu *sub = tricks->addMenu(title);
        named(sub->menuAction(), scene);
        for (const auto &[text, value, hint] : list) {
            const QString clip = value.toString();
            QAction *a = sub->addAction(text);
            a->setData(clip);
            a->setStatusTip(hint);
            connect(a, &QAction::triggered, this, [=, this] {
                play(clip);
            });
        }
    };
    group(tr("Folded"), "g-folded",
        {
            {tr("Frog"), QStringLiteral("frog"), tr("Folds itself into a frog and hops.")},
            {tr("Crane"), QStringLiteral("crane"), tr("Folds itself into a crane and takes off.")},
            {tr("Crab"), QStringLiteral("crab"), tr("Walks sideways and pinches the pointer.")},
            {tr("Crab party"), QStringLiteral("rave"), tr("The crabs come out at night.")},
            {tr("Paper plane"), QStringLiteral("plane"), tr("Folds itself up and flies a round.")},
            {tr("Paper boat"), QStringLiteral("boat"), tr("Water comes, and Tab floats on it.")},
            {tr("Crumple"), QStringLiteral("ball"), tr("Rolls along as a crumpled ball, and smooths itself out.")},
        });
    group(tr("On windows"), "g-windows",
        {
            {tr("Climb a window"), QStringLiteral("visit"), tr("Looks for a way to the top of a window.")},
            {tr("Parkour"), QStringLiteral("leap"), tr("Runs, jumps, and lands on the next window.")},
            {tr("Swing"), QStringLiteral("swing"), tr("Hangs a swing under a window that is high enough.")},
            {tr("Hang on a window"), QStringLiteral("perch"), tr("Jumps at the side of a window and holds on.")},
            {tr("Hide behind a window"), QStringLiteral("lurk"), tr("Looks out from behind it.")},
        });
    group(tr("Adventures"), "g-adventures",
        {
            {tr("Rock, paper, scissors"), QStringLiteral("scissors"), tr("Paper should not play against scissors.")},
            {tr("Dripping water"), QStringLiteral("drip"), tr("Water and paper do not mix.")},
            {tr("Gale"), QStringLiteral("gale"), tr("A strong wind, and Tab weighs five grams.")},
            {tr("Paper chain"), QStringLiteral("twins"), tr("Cuts out friends who hold hands.")},
            {tr("Doodle"), QStringLiteral("doodle"), tr("Draws something, which has ideas of its own.")},
            {tr("Drop in from above"), QStringLiteral("dropin"), tr("Leaves, and comes back from the top of the screen.")},
            {tr("A visitor"), QStringLiteral("meets"), tr("Somebody comes by. What becomes of that nobody knows, Tab neither. You can stroke them, too.")},
            {tr("Whatever comes"), QStringLiteral("whatever"), tr("Tab does what comes to its mind, with whatever stands there.")},
        });
    group(tr("Quiet"), "g-quiet",
        {
            {tr("Read a book"), QStringLiteral("read"), tr("Reads for a few minutes.")},
            {tr("Coffee"), QStringLiteral("coffee"), tr("Gives it back some energy.")},
            {tr("Sit"), QStringLiteral("sit"), tr("Just sits there for a while.")},
            {tr("Hum a tune"), QStringLiteral("tune"), tr("Hums to itself.")},
            {tr("Camp in a tent"), QStringLiteral("camp"), tr("Puts up a tent and sleeps in it.")},
        });
    group(tr("Showing off"), "g-show",
        {
            {tr("Put on sunglasses"), QStringLiteral("cool"), tr("Keeps them on until something happens.")},
            {tr("Dance"), QStringLiteral("dance"), tr("Dances on the spot.")},
            {tr("Turn around"), QStringLiteral("bum"), tr("Shows its back.")},
            {tr("Walk"), QStringLiteral("walk"), tr("Along the panel and back.")},
            {tr("Balloon"), QStringLiteral("balloon"), tr("Holds on to it, and goes up.")},
            {tr("Mirror"), QStringLiteral("vanity"), tr("Looks at itself for a while. It likes what it sees.")},
            {tr("Bright idea"), QStringLiteral("idea"), tr("A bulb lights up. Sometimes it blows.")},
        });
    group(tr("Seasons"), "g-seasons",
        {
            {tr("Present"), QStringLiteral("gift"), tr("Something falls from the sky, with a bow on it.")},
            {tr("Snow"), QStringLiteral("snow"), tr("A small cloud with snow, for Tab alone.")},
            {tr("Fireworks"), QStringLiteral("fireworks"), tr("Lights a rocket and steps back.")},
            {tr("Butterfly"), QStringLiteral("butterfly"), tr("It lands where it likes.")},
            {tr("Hay fever"), QStringLiteral("allergy"), tr("Smells a flower and regrets it.")},
            {tr("Beach"), QStringLiteral("beach"), tr("Lies in the sun.")},
            {tr("Falling leaves"), QStringLiteral("leaves"), tr("Rakes them up. More come down.")},
            {tr("Ghost"), QStringLiteral("ghost"), tr("Plays the ghost.")},
        });
    menu->addSeparator();
    QMenu *activity = choice(tr("Activity"), "activity",
        {
            {tr("Still"), QStringLiteral("still"), tr("Stays where it is, and only moves when you touch it.")},
            {tr("Quiet"), QStringLiteral("quiet"), tr("Blinks and looks around now and then. No ideas of its own.")},
            {tr("Normal"), QStringLiteral("normal"), tr("Does something about once a minute. Leaves the window in use alone.")},
            {tr("Lively"), QStringLiteral("lively"), tr("Rarely sits down. Also climbs on the window in use.")},
        },
           [this](const QVariant &v) {
               m_engine.call("pace", {v.toString()});
           });
    named(activity->menuAction(), "activity");
    QMenu *sized = choice(tr("Size"), "size", 
        {
            {tr("Small"), 0.45, tr("Takes up the least room.")},
            {tr("Medium"), 0.6, tr("The usual size.")},
            {tr("Large"), 0.9, tr("Twice as large as small.")},
        },
        [this](const QVariant &v) {
        m_unit = v.toDouble();
        m_engine.call("resize", {m_area.width() / m_unit, m_area.height() / m_unit});
        sendWindows();
    });
    named(sized->menuAction(), "size");
    // Not a setting of Tab: what counts is what is in the folder of the session, see login.h.
    QMenu *logins = menu->addMenu(tr("At login"));
    named(logins->menuAction(), "login");
    auto *starts = new QActionGroup(logins);
    for (const auto &[text, value, hint] : QList<Choice>{
             {tr("Stay away"), int(Login::Off), tr("It comes when you start it.")},
             {tr("Come"), int(Login::Alone), tr("Without windows: it stays on the panel, and is not told where they are.")},
             {tr("With windows"), int(Login::WithWindows), tr("It climbs on them. start.sh also switches on the KWin script that tells it where they are.")},
         }) {
        QAction *a = logins->addAction(text);
        a->setData(QStringLiteral("login-%1").arg(value.toInt()));
        a->setStatusTip(hint);
        a->setCheckable(true);
        a->setActionGroup(starts);
        connect(a, &QAction::triggered, this, [this, choice = static_cast<Login::Choice>(value.toInt())] {
            if (!m_login)
                return;
            m_login->ask(choice);
            // Whether that has worked is known in a moment.
            QTimer::singleShot(400, this, [this] {
                if (m_paper) {
                    step();
                    m_engine.call("menuData", {paperData(), m_unit});
                    refresh();
                }
            });
        });
        connect(logins, &QMenu::aboutToShow, a, [=, this] {
            const bool can = m_login && m_login->possible();
            a->setEnabled(can);
            a->setStatusTip(can ? hint : tr("Not possible with the way Tab was started. System Settings, Autostart does the same."));
            a->setChecked(can && m_login->now() == value.toInt());
        });
    }
    // These can be tried out, with the booklet open.
    for (QMenu *sub : {activity, sized, logins}) {
        const auto all = sub->actions();
        for (QAction *a : all)
            a->setProperty(StaysOpen, true);
    }
#ifdef TAB_SOUND
    toggle(tr("Sounds"), tr("Paper, steps and landings. Silent on Do Not Disturb."), "sound", [this](bool on) {
        // By now Tab can not start its sound helper any more, so it starts again itself.
        if (!applySound() && on)
            QCoreApplication::exit(StartAgain);
        else if (!on)
            m_sound.endHelper();
    });
#endif
    QAction *climbs = toggle(tr("Climb windows"), tr("On top of windows and behind them. Needs the KWin script."), "windows", [this](bool on) {
        m_windows = -1; // what it was started with does not matter any more
        m_engine.call("allowWindows", {on});
        m_info = {};
        if (m_hidden) {
            m_hidden = false;
            m_clock.restart();
        }
        applyLift();
        updateWanted();
    });
    connect(menu, &QMenu::aboutToShow, climbs, [=, this] {
        climbs->setChecked(seesWindows());
    });
    QAction *floating = toggle(tr("Panel is floating"), tr("Raises Tab by the gap below a floating panel. With the KWin script it knows by itself."), "floating", [this](bool) {
        applyLift();
    });
    connect(menu, &QMenu::aboutToShow, floating, [=, this] {
        floating->setEnabled(m_info.area.isEmpty());
    });
    toggle(tr("Scenes of the season"), tr("Things that fit the time of the year, like snow or falling leaves."), "seasons", [this](bool on) {
        m_engine.call("seasons", {on});
    });
    QAction *known = toggle(tr("Remember me"), tr("Tab is shy at first and warms to you when you pat it and play. On, it still knows you after a restart. Off, it forgets you now and starts shy every time."), "remember", [this](bool on) {
        // Off means forgotten.
        if (!on) {
            m_engine.call("forget");
            m_settings->set("bond", 0.0);
        }
    });
    // Tab itself notices only at the next start. The file is cleared at once.
    toggle(tr("Don't remember anything"), tr("Every start is a first date: no old friendship, no drawings, no favorite spot. What you pick in this menu stays. No hard feelings."), "forgetful", [known](bool on) {
        known->setEnabled(!on);
    });
    connect(menu, &QMenu::aboutToShow, known, [=, this] {
        known->setEnabled(!m_settings->flag("forgetful"));
    });
    toggle(tr("Reactions for programs"), tr("Lets programs on this computer ask for a cheer or a sigh: tab-pet --react done"), "reactions", [](bool) {});
    menu->addSeparator();
    connect(named(menu->addAction(tr("Quit")), "quit", tr("Tab waves goodbye and closes. Click on it if you are in a hurry.")), &QAction::triggered, this, &Pet::sayGoodbye);
}
