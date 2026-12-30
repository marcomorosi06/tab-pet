// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// wallpaper FROM.png TO.tw [FINE TINT]: makes a wallpaper small, see src/picture.h. Not part of the program, and not built with it:
//     g++ -std=c++20 -O2 -fPIC -Isrc tools/wallpaper.cpp src/picture.cpp -o wallpaper $(pkg-config --cflags --libs Qt6Gui)
// FINE and TINT: how coarse brightness and color may be, 1 to 255. A larger one makes a smaller file.
#include "picture.h"
#include <QFile>
#include <cmath>
#include <cstdio>

namespace
{
class Writer
{
public:
    static constexpr bool Writes = true;
    int bit(Waves::Chance &c, int bit)
    {
        const uint32_t part = (m_range >> 11) * c.zero();
        put(bit, part);
        c.learn(bit);
        return bit;
    }
    int even(int bit)
    {
        put(bit, m_range >> 1);
        return bit;
    }
    QByteArray end()
    {
        for (int i = 0; i < 5; ++i)
            shift();
        while (m_out.endsWith('\0'))
            m_out.chop(1);
        return m_out.mid(1);
    }

private:
    void put(int bit, uint32_t part)
    {
        m_low += bit ? part : 0;
        m_range = bit ? m_range - part : part;
        while (m_range < (1U << 24)) {
            m_range <<= 8;
            shift();
        }
    }
    void shift()
    {
        if (uint32_t(m_low) < 0xff000000U || m_low >> 32) {
            const char over = char(m_low >> 32);
            m_out += char(m_held + over);
            for (; m_wait; --m_wait)
                m_out += char(0xff + over);
            m_held = char(m_low >> 24);
        } else {
            ++m_wait;
        }
        m_low = (m_low & 0x00ffffffU) << 8;
    }
    uint64_t m_low = 0;
    uint32_t m_range = 0xffffffffU;
    char m_held = 0;
    int m_wait = 0;
    QByteArray m_out;
};

void fold(Writer &to, const std::vector<float> &from, int w, int h, bool color, int quality)
{
    const int across = (w + 7) / 8, down = (h + 7) / 8;
    Waves::Layer<Writer> layer(across, down, color);
    for (int y = 0; y < down; ++y)
        for (int x = 0; x < across; ++x) {
            int16_t *q = layer.square(x, y);
            for (int v = 0; v < 8; ++v)
                for (int u = 0; u < 8; ++u) {
                    double sum = 0;
                    for (int k = 0; k < 8; ++k)
                        for (int i = 0; i < 8; ++i)
                            sum += double(from[size_t(std::min(h - 1, y * 8 + k)) * size_t(w) + size_t(std::min(w - 1, x * 8 + i))]) * double(Waves::Wave[u][i]) * double(Waves::Wave[v][k]);
                    const double c = sum * 16 / Waves::coarse(v * 8 + u, color, quality), big = std::abs(c);
                    // What is only a little is cheaper to leave out than it is worth.
                    const int n = int(big + (u + v == 0 ? 0.5 : big < 1 ? 0.36 : 0.42));
                    q[v * 8 + u] = int16_t(c < 0 ? -n : n);
                }
            // A single small one far out costs the most.
            for (int i = 63, seen = 0; i > 20 && !seen; --i) {
                int16_t &one = q[Waves::Order[size_t(i)]];
                if (!one)
                    continue;
                bool alone = std::abs(int(one)) == 1;
                for (int k = i - 1; k > std::max(0, i - 9) && alone; --k)
                    alone = !q[Waves::Order[size_t(k)]];
                if (alone)
                    one = 0;
                else
                    seen = 1;
            }
            layer.pass(to, x, y);
        }
}
}

int main(int c, char **v)
{
    const QImage in = c > 2 ? QImage(QString::fromLocal8Bit(v[1])).convertToFormat(QImage::Format_RGB32) : QImage();
    const int fine = c > 3 ? atoi(v[3]) : 20, tint = c > 4 ? atoi(v[4]) : fine, w = in.width(), h = in.height();
    if (in.isNull() || w < 8 || h < 8 || w > Waves::Most || h > Waves::Most || fine < 1 || fine > 255 || tint < 1 || tint > 255) {
        fprintf(stderr, "wallpaper FROM.png TO.tw [FINE TINT]\n");
        return 1;
    }
    const int w2 = (w + 1) / 2, h2 = (h + 1) / 2;
    std::vector<float> light(size_t(w) * size_t(h)), blue(size_t(w2) * size_t(h2)), red(blue), count(blue);
    for (int y = 0; y < h; ++y)
        for (int x = 0; x < w; ++x) {
            const QRgb p = in.pixel(x, y);
            const float l = 0.299F * float(qRed(p)) + 0.587F * float(qGreen(p)) + 0.114F * float(qBlue(p));
            const size_t k = size_t(y / 2) * size_t(w2) + size_t(x / 2);
            light[size_t(y) * size_t(w) + size_t(x)] = l - 128;
            blue[k] += (float(qBlue(p)) - l) / 1.772F;
            red[k] += (float(qRed(p)) - l) / 1.402F;
            count[k] += 1;
        }
    for (size_t k = 0; k < count.size(); ++k) {
        blue[k] /= count[k];
        red[k] /= count[k];
    }
    Writer to;
    fold(to, light, w, h, false, fine);
    fold(to, blue, w2, h2, true, tint);
    fold(to, red, w2, h2, true, tint);
    QByteArray all("Tw");
    for (const int n : {w >> 8, w & 255, h >> 8, h & 255, fine, tint})
        all += char(n);
    all += to.end();
    QFile f(QString::fromLocal8Bit(v[2]));
    return f.open(QIODevice::WriteOnly) && f.write(all) == all.size() ? 0 : 1;
}
