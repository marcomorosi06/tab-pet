// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "picture.h"

namespace Waves
{
const std::array<uint8_t, 64> Order = {0,  1,  8,  16, 9,  2,  3,  10, 17, 24, 32, 25, 18, 11, 4,  5,  12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6,  7,  14, 21, 28,
                                       35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63};

// cos((2 x + 1) k pi / 16) / 2, and for k = 0 what makes all of them equally long. By wave, then by place.
const float Wave[8][8] = {
    {0.35355339F, 0.35355339F, 0.35355339F, 0.35355339F, 0.35355339F, 0.35355339F, 0.35355339F, 0.35355339F},
    {0.49039264F, 0.41573481F, 0.27778512F, 0.09754516F, -0.09754516F, -0.27778512F, -0.41573481F, -0.49039264F},
    {0.46193977F, 0.19134172F, -0.19134172F, -0.46193977F, -0.46193977F, -0.19134172F, 0.19134172F, 0.46193977F},
    {0.41573481F, -0.09754516F, -0.49039264F, -0.27778512F, 0.27778512F, 0.49039264F, 0.09754516F, -0.41573481F},
    {0.35355339F, -0.35355339F, -0.35355339F, 0.35355339F, 0.35355339F, -0.35355339F, -0.35355339F, 0.35355339F},
    {0.27778512F, -0.49039264F, 0.09754516F, 0.41573481F, -0.41573481F, -0.09754516F, 0.49039264F, -0.27778512F},
    {0.19134172F, -0.46193977F, 0.46193977F, -0.19134172F, -0.19134172F, 0.46193977F, -0.46193977F, 0.19134172F},
    {0.09754516F, -0.27778512F, 0.41573481F, -0.49039264F, 0.49039264F, -0.41573481F, 0.27778512F, -0.09754516F},
};

int coarse(int place, bool color, int quality)
{
    const int u = place & 7, v = place >> 3, far = u * u + v * v;
    return std::max(8, quality * (color ? 20 + far * 2 : 16 + far) / (color ? 14 : 16));
}
}

namespace
{
// Behind the end of the data there are zeros.
class Reader
{
public:
    static constexpr bool Writes = false;
    Reader(const uint8_t *from, const uint8_t *end) : m_at(from), m_end(end)
    {
        for (int i = 0; i < 4; ++i)
            m_code = m_code << 8 | next();
    }
    int bit(Waves::Chance &c, int)
    {
        const uint32_t part = (m_range >> 11) * c.zero();
        const int bit = m_code >= part;
        take(bit, part);
        c.learn(bit);
        return bit;
    }
    int even(int)
    {
        const uint32_t part = m_range >> 1;
        const int bit = m_code >= part;
        take(bit, part);
        return bit;
    }

private:
    uint32_t next() { return m_at < m_end ? *m_at++ : 0U; }
    void take(int bit, uint32_t part)
    {
        m_code -= bit ? part : 0;
        m_range = bit ? m_range - part : part;
        while (m_range < (1U << 24)) {
            m_range <<= 8;
            m_code = m_code << 8 | next();
        }
    }
    const uint8_t *m_at, *m_end;
    uint32_t m_range = 0xffffffffU, m_code = 0;
};

using Layer = Waves::Layer<Reader>;

// One layer as numbers from 0 to 255, or around 0 for the colors.
std::vector<float> unfold(Reader &in, int across, int down, bool color, int quality)
{
    Layer layer(across, down, color);
    std::vector<float> out(size_t(across) * size_t(down) * 64);
    float step[64];
    for (int i = 0; i < 64; ++i)
        step[i] = float(Waves::coarse(i, color, quality)) / 16.0F;
    const size_t row = size_t(across) * 8;
    for (int y = 0; y < down; ++y)
        for (int x = 0; x < across; ++x) {
            layer.pass(in, x, y);
            const int16_t *q = layer.square(x, y);
            float half[64] = {};
            for (int v = 0; v < 8; ++v)
                for (int u = 0; u < 8; ++u) {
                    if (!q[v * 8 + u])
                        continue;
                    const float c = float(q[v * 8 + u]) * step[v * 8 + u];
                    for (int i = 0; i < 8; ++i)
                        half[v * 8 + i] += c * Waves::Wave[u][i];
                }
            float *to = &out[size_t(y) * 8 * row + size_t(x) * 8];
            for (int v = 0; v < 8; ++v)
                for (int k = 0; k < 8; ++k)
                    for (int i = 0; i < 8; ++i)
                        to[size_t(k) * row + size_t(i)] += half[v * 8 + i] * Waves::Wave[v][k];
        }
    return out;
}
}

QImage readPicture(const QByteArray &data)
{
    const auto *d = reinterpret_cast<const uint8_t *>(data.constData());
    if (data.size() < 12 || d[0] != 'T' || d[1] != 'w')
        return {};
    const int w = d[2] << 8 | d[3], h = d[4] << 8 | d[5], fine = d[6], tint = d[7];
    if (w < 8 || h < 8 || w > Waves::Most || h > Waves::Most || !fine || !tint)
        return {};
    Reader in(d + 8, d + data.size());
    const int a = (w + 7) / 8, b = (h + 7) / 8, a2 = (w + 15) / 16, b2 = (h + 15) / 16;
    const std::vector<float> light = unfold(in, a, b, false, fine), blue = unfold(in, a2, b2, true, tint), red = unfold(in, a2, b2, true, tint);
    QImage out(w, h, QImage::Format_RGB32);
    if (out.isNull())
        return {};
    // There is one color for four points. Between them it goes from one to the next.
    std::vector<int> lower(static_cast<size_t>(w)), upper(static_cast<size_t>(w));
    for (int x = 0; x < w; ++x) {
        lower[size_t(x)] = x / 2;
        upper[size_t(x)] = std::clamp(x / 2 + (x & 1 ? 1 : -1), 0, a2 * 8 - 1);
    }
    const auto byte = [](float v) { return uint32_t(std::clamp(int(v + 0.5F), 0, 255)); };
    for (int y = 0; y < h; ++y) {
        auto *to = reinterpret_cast<QRgb *>(out.scanLine(y));
        const float *l = &light[size_t(y) * size_t(a) * 8];
        const size_t n = size_t(y / 2) * size_t(a2) * 8, f = size_t(std::clamp(y / 2 + (y & 1 ? 1 : -1), 0, b2 * 8 - 1)) * size_t(a2) * 8;
        for (int x = 0; x < w; ++x) {
            const size_t p = size_t(lower[size_t(x)]), q = size_t(upper[size_t(x)]);
            const auto of = [&](const std::vector<float> &c) { return (9 * c[n + p] + 3 * c[n + q] + 3 * c[f + p] + c[f + q]) / 16; };
            const float cb = of(blue), cr = of(red), v = l[x] + 128;
            to[x] = 0xff000000U | byte(v + 1.402F * cr) << 16 | byte(v - 0.344136F * cb - 0.714136F * cr) << 8 | byte(v + 1.772F * cb);
        }
    }
    return out;
}
