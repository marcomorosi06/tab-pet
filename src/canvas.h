// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <QCache>
#include <QColor>
#include <QFont>
#include <QHash>
#include <QImage>
#include <QObject>
#include <QPainterPath>
#include <QTransform>
#include <array>
#include <memory>

class QPainter;

QPainterPath readPath(QStringView d);

// What the animation code can draw with. Nothing here reads or leaves the process.
class Canvas : public QObject
{
    Q_OBJECT
public:
    explicit Canvas(QObject *parent = nullptr);
    ~Canvas() override;
    void setPainter(QPainter *p);

    // Between true and false nothing is drawn, only measured. Then these four say how far it would have reached.
    Q_INVOKABLE void measure(bool on);
    Q_INVOKABLE double left() const { return m_left; }
    Q_INVOKABLE double right() const { return m_right; }
    Q_INVOKABLE double top() const { return m_top; }
    Q_INVOKABLE double bottom() const { return m_bottom; }
    Q_INVOKABLE void save();
    Q_INVOKABLE void restore();
    Q_INVOKABLE void move(double x, double y);
    Q_INVOKABLE void turn(double degrees, double cx, double cy);
    Q_INVOKABLE void size(double sx, double sy);
    Q_INVOKABLE void path(const QString &d, const QString &fill, const QString &stroke, double width, double alpha);
    Q_INVOKABLE void oval(double cx, double cy, double rx, double ry, const QString &fill, const QString &stroke, double width, double alpha);
    // Everything around Tab is made like Tab: colored paper with a blue line around it, and a flat shade in the blue of its folded
    // corner on the side away from the light. The light comes from the upper left of the screen, however things are turned.
    // deep: how wide the shade is; 0 leaves it to the size of the shape. rimWidth: 0 for no line, else how strong compared to 1.
    // rim: a color for the line, if it is not to be the usual one.
    Q_INVOKABLE void form(const QString &d, const QString &fill, double deep, double rimWidth, const QString &rim, double alpha);
    Q_INVOKABLE void formOval(double cx, double cy, double rx, double ry, const QString &fill, double deep, double rimWidth, const QString &rim, double alpha);
    // One body out of several parts: limbs along a line, round parts, and shapes. Then body() draws all of them as one.
    Q_INVOKABLE void limb(const QString &d, double width);
    Q_INVOKABLE void lump(double cx, double cy, double rx, double ry);
    Q_INVOKABLE void piece(const QString &d);
    Q_INVOKABLE void body(const QString &fill, double deep, double rimWidth, const QString &rim, double alpha);
    // Between lit(1) and lit(0) every path and oval that has both a color and an outline is drawn like that.
    Q_INVOKABLE void lit(int on) { m_lit = qBound(0, m_lit + (on ? 1 : -1), 64); }

    // What the lines around lit things tend to: the color of the line around Tab. Empty: blue.
    Q_INVOKABLE void vein(const QString &c) { m_vein = c.isEmpty() ? Vein : color(c); }

    // From now on everything that is drawn is a copy of a copy: times, 1 to 5, or 0 for the original. The points wander, all of
    // them the same way, so that what belongs together stays together; what is small gets lost. dyed: whether the colors suffer, too.
    Q_INVOKABLE void copy(int times, int dyed);
    // How many pixels one unit has here and now.
    Q_INVOKABLE double grain() const;
    // Whatever stands upright leans over, like a page that has not been put in straight.
    Q_INVOKABLE void lean(double k);

    // How much of everything that is drawn from now on is there: 1 all of it, 0 nothing.
    Q_INVOKABLE void fade(double k) { m_fade = qBound(0.0, k, 1.0); }

    // Light: brightest at (x, y) and nothing left of it at the distance r. Falls on the shape d, or on everything.
    Q_INVOKABLE void glow(const QString &d, double x, double y, double r, const QString &fill, double alpha);

    // A line of text, as a shape: its middle at y, its left (align -1), middle (0) or right (1) end at x, size units high.
    Q_INVOKABLE void text(double x, double y, const QString &s, double size, const QString &fill, double align, double alpha);
    // How heavy the writing is from now on: 100 to 900. It is 600 at first in every frame.
    Q_INVOKABLE void weight(int w) { m_weight = qBound(100, w, 900); }
    // How wide that line would be.
    Q_INVOKABLE double textWidth(const QString &s, double size);

    // Until restore(): nothing is drawn outside of the shape.
    Q_INVOKABLE void clip(const QString &d);

    // What does not change is drawn once and kept as a picture: if (!g.still(...)) { draw it; g.stillEnd(); }
    // l, t, w, h: the box it stays in. dense: pixels for each unit there. forget: throws all of these pictures away.
    Q_INVOKABLE bool still(const QString &key, double l, double t, double w, double h, double dense, double alpha);
    Q_INVOKABLE void stillEnd();
    Q_INVOKABLE void forget()
    {
        m_stills.clear();
        m_stirred = {};
        m_stirredKey.clear();
    }

    // Lines that the user has drawn on the sheet. grid: where the points of a regular grid on the sheet are now, so that the
    // lines bend with it. above: leaves out the lines that stay below this height on the sheet. colors: seven characters for each. wider: how much wider than
    // they are, for the line around those that go over the edge. Nothing in lines is trusted: it comes from the settings file.
    Q_INVOKABLE void ink(const QString &grid, const QString &lines, const QString &colors, double above, double wider);
    // The same lines on one face of a folded sheet: inside of the shape d. a to f: from the sheet to where that face is now.
    Q_INVOKABLE void print(const QString &d, double a, double b, double c, double e, double x, double y, const QString &lines, const QString &colors, double alpha);
    // One of the pictures that are built into the program, see wallpapers/. Only its name is given, never a path. With h below 0 it is
    // upside down. If there is no such picture nothing is drawn, and the answer is false.
    Q_INVOKABLE bool picture(const QString &name, double l, double t, double w, double h, double alpha);
    // Lets something move in a picture that still() has kept under that name and has just shown, right in the picture itself. Each of the
    // places is sixteen numbers with spaces between them, and has a ; at its end:
    //     x y  a b  hard  square  px py  angle  sx sy  dx dy  wave long phase
    // An oval at (x, y), a wide and b high to each side, or a rectangle if square is 1. Up to hard (0 to 1) of the way to its rim it moves as a whole, from
    // there on less and less, and what is outside stays as it is. It turns by angle around (px, py), becomes sx as wide and sy as high there,
    // goes by (dx, dy), and every line of it goes to and fro by wave, one wave long units high (below 0: leaves, in the wind).
    // With 2 for square it is an eye with something around it: the eye is hard as large as the whole, and sy says how far it is open.
    Q_INVOKABLE void stir(const QString &key, const QString &places, double alpha);
    // The grid: how many points, the first one, and how far apart they are.
    static constexpr int GridSize = 7;
    static constexpr double GridLeft = -20, GridTop = -40, GridAcross = 26, GridDown = 27;

private:
    struct Line {
        int color;
        double width;
        QList<QPointF> points;
        double top = 1e9; // its highest point
        QPainterPath path = {}; // on the flat sheet
    };
    void readLines(const QString &text);
    QString m_lines;
    QList<Line> m_ink;
    bool begin(const QString &fill, const QString &stroke, double width, double alpha);
    QColor color(const QString &name);
    QColor paper(const QString &name); // the same as colored paper
    void shaped(const QPainterPath &path, const QColor &fill, double deep, double rimWidth, const QColor &rim, double alpha);
    int m_copy = 0;
    bool m_dyed = false;
    QTransform m_copier; // from the painter to where the copier stands
    QPointF wandered(QPointF p) const;
    QPainterPath copied(QPainterPath path) const;
    QColor copied(const QColor &c) const;
    void again(const QPainterPath &path, const QColor &fill, const QColor &line, double width, double alpha);
    int m_lit = 0;
    static constexpr QColor Vein{112, 134, 240};
    QColor m_vein = Vein;
    double m_fade = 1;
    QPainterPath m_body;
    QPainter *m_p = nullptr;
    void reach(const QPainterPath &path, double width);
    int m_depth = 0;
    bool m_measuring = false;
    QTransform m_base;
    std::array<QRectF, 33> m_within; // what may be seen while it is being measured, for every depth
    double m_left = 0;
    double m_right = 0;
    double m_top = 0;
    double m_bottom = 0;
    struct Still {
        QImage image;
        QRectF box;
        unsigned seen = 0; // in which picture it was there last
    };
    void showStill(const Still &s, double alpha);
    QString m_picture; // the last one that picture() has read, as long as something is being kept
    QImage m_pictureImage;
    QImage m_stirred; // the picture that stir() has worked on
    QString m_stirredKey;
    qint64 m_stirredFrom = 0; // what it was made from
    QList<QRect> m_changed; // where it is not as it was
    QCache<QString, Still> m_stills{24 * 1024}; // kilobytes
    unsigned m_shown = 0; // pictures so far
    std::unique_ptr<QPainter> m_stillPainter; // while one is being drawn
    std::unique_ptr<Still> m_new;
    QString m_newKey;
    double m_newAlpha = 1;
    double m_outerFade = 1;
    int m_inner = 0; // pictures inside of that one, which are simply drawn
    QPainter *m_outer = nullptr;
    int m_outerDepth = 0;
    QHash<QString, QColor> m_colors, m_papers;
    // Shapes that do not bend are the same text in every frame. They are read once.
    QPainterPath shape(const QString &d);
    QCache<QString, QPainterPath> m_shapes{800};
    int m_weight = QFont::DemiBold;
    QCache<QString, QPainterPath> m_words{300};
    const QPainterPath &words(const QString &s);
};
