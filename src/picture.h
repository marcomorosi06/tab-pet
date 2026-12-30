// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <QByteArray>
#include <QImage>
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdlib>
#include <vector>

// How the wallpapers are kept: small, and read without any library for pictures, so that no plugin has to be loaded into the
// confined process. Squares of 8 x 8 as waves, and a coder that learns how likely everything is while it goes along.
// tools/wallpaper.cpp writes them. Whatever is in the data: nothing outside of the picture is touched, and it comes to an end.
QImage readPicture(const QByteArray &data);

// What both sides have to do in exactly the same way. Whole numbers only.
namespace Waves
{
constexpr int Most = 2048; // across and down
extern const std::array<uint8_t, 64> Order; // from slow waves to fast ones
// How coarse each wave is, in sixteenths. color: not the brightness.
int coarse(int place, bool color, int quality);
// The waves on their own, eight in a row.
extern const float Wave[8][8];

// How likely a 0 is, as two opinions: one that learns quickly, one that takes its time.
struct Chance {
    uint16_t quick = 1 << 15, slow = 1 << 15;
    uint32_t zero() const { return ((uint32_t(quick) + slow) >> 6) | 1; } // of 2048
    void learn(int bit)
    {
        if (bit) {
            quick -= quick >> 4;
            slow -= slow >> 7;
        } else {
            quick += (65535 - quick) >> 4;
            slow += (65535 - slow) >> 7;
        }
    }
};

// One of the three layers of a picture: brightness, or one of the two colors. Coder: reads or writes one bit, and says which it was.
template<class Coder>
class Layer
{
public:
    Layer(int across, int down, bool color) : m_across(across), m_color(color), m_all(size_t(across) * size_t(down) * 64), m_last(size_t(across) * size_t(down)) { }
    int16_t *square(int x, int y) { return &m_all[(size_t(y) * size_t(m_across) + size_t(x)) * 64]; }

    // The square at x, y. Its numbers are in square(), by row, or get there.
    void pass(Coder &c, int x, int y)
    {
        int16_t *q = square(x, y);
        static const int16_t none[64] = {};
        const int16_t *left = x ? square(x - 1, y) : none, *top = y ? square(x, y - 1) : none, *corner = x && y ? square(x - 1, y - 1) : none;
        // How bright it is altogether: said as what is different from its neighbors.
        const int a = left[0], b = top[0], d = corner[0];
        const int guess = !x ? b : !y ? a : d >= std::max(a, b) ? std::min(a, b) : d <= std::min(a, b) ? std::max(a, b) : a + b - d;
        const int rough = std::min(7, bits(std::abs(a - d) + std::abs(b - d)));
        q[0] = int16_t(std::clamp(guess + number(c, m_flat[rough], m_flatSign[0], q[0] - guess), -32767, 32767));
        // Where the last one is that is not 0.
        const size_t here = size_t(y) * size_t(m_across) + size_t(x);
        const int near = (x ? m_last[here - 1] : y ? m_last[here - size_t(m_across)] : 0) + (y ? m_last[here - size_t(m_across)] : x ? m_last[here - 1] : 0);
        Chance *ends = m_end[std::min(9, near < 6 ? near : 4 + bits(near - 2))];
        int last = 0;
        if constexpr (Coder::Writes) {
            for (int i = 1; i < 64; ++i)
                last = q[Order[size_t(i)]] ? i : last;
        }
        int node = 1;
        for (int k = 5; k >= 0; --k)
            node = node * 2 + c.bit(ends[node], (last >> k) & 1);
        last = node - 64;
        m_last[here] = uint8_t(last);
        for (int i = last; i > 0; --i) {
            const int at = Order[size_t(i)], u = at & 7, v = at >> 3;
            const auto of = [&](int p, int r) { return p < 8 && r < 8 ? std::abs(int(q[r * 8 + p])) : 0; };
            const int inside = of(u + 1, v) + of(u, v + 1) + of(u + 1, v + 1) + of(u + 2, v) + of(u, v + 2);
            const int outside = std::abs(int(left[at])) + std::abs(int(top[at])) + (std::abs(int(corner[at])) >> 1);
            const int place = i < 3 ? 0 : i < 6 ? 1 : i < 10 ? 2 : i < 21 ? 3 : i < 36 ? 4 : 5;
            const int from = std::min(5, inside < 3 ? inside : 1 + bits(inside)) * 5 + std::min(4, outside < 3 ? outside : 1 + bits(outside));
            Chance *is = m_is[place][from];
            const int now = q[at];
            if (i != last && !c.bit(is[0], now != 0)) {
                q[at] = 0;
                continue;
            }
            const int big = 1 + more(c, is + 1, std::abs(now) - 1);
            q[at] = int16_t(c.even(now < 0) ? -big : big);
        }
    }

private:
    static int bits(int v)
    {
        int n = 0;
        while (v > 0) {
            v >>= 1;
            ++n;
        }
        return n;
    }
    // Counts up to 12, and beyond that says how many digits it has.
    int more(Coder &c, Chance *is, int v)
    {
        int n = 0;
        while (n < 12 && c.bit(is[std::min(n, 6)], v > n))
            ++n;
        if (n < 12)
            return n;
        const int rest = v - 11;
        int k = 0;
        while (k < 14 && c.bit(m_long[k], (rest >> (k + 1)) > 0))
            ++k;
        int r = 1;
        for (int i = k - 1; i >= 0; --i)
            r = r * 2 + c.even((rest >> i) & 1);
        return 11 + r;
    }
    int number(Coder &c, Chance *is, Chance &sign, int v)
    {
        if (!c.bit(is[0], v != 0))
            return 0;
        const int big = 1 + more(c, is + 1, std::abs(v) - 1);
        return c.bit(sign, v < 0) ? -big : big;
    }

    const int m_across;
    const bool m_color;
    std::vector<int16_t> m_all;
    std::vector<uint8_t> m_last;
    Chance m_flat[8][8], m_flatSign[1], m_end[10][64], m_is[6][30][8], m_long[15];
};
}
