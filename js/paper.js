// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Small math helpers and the paper folding model. Everything here is pure.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  f1 = (v) => v.toFixed(2),
  rnd = (a, b) => a + Math.random() * (b - a);
const lin = (p) => p,
  ease = (p) => p * p * (3 - 2 * p),
  out = (p) => 1 - (1 - p) ** 3,
  inn = (p) => p * p;

const WH = "#ffffff",
  FO = "#a9b8ff",
  SH = "#dfe5ff",
  INK = "#1d1926",
  BACK = "#c6d0ff";
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  blend = (a, b, t) => {
    const x = hex(a),
      y = hex(b);
    return (
      "#" +
      x
        .map((v, i) =>
          Math.round(mix(v, y[i], clamp(t, 0, 1)))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  };
// Folds. line: a point and a normal that points at the side that moves. c: color of the side that turns up.
// path: where the eyes sit after each step (x1, y1, x2, y2, scale). rot: turn the whole model. m: last step, where flat layers open into the final volume.
const D = Math.SQRT1_2,
  A1 = Math.sin(Math.PI / 8),
  A2 = Math.cos(Math.PI / 8);
const FORM = {
  plane: {
    cy: 82,
    path: [
      [46, 82, 74, 82, 1],
      [46, 83, 74, 83, 1],
      [48, 86, 72, 86, 0.92],
      [50, 92, 70, 92, 0.82],
      [51, 96, 69, 96, 0.74],
      [43, 98, 54, 98, 0.58],
      [50, 70, 64, 73, 0.55],
      [72, 74, 85, 76, 0.5],
    ],
    ops: [
      { line: [60, 34, -D, -D], c: FO },
      { line: [60, 34, D, -D], c: FO },
      { line: [60, 34, -A2, -A1], c: SH },
      { line: [60, 34, A2, -A1], c: SH },
      { line: [60, 34, 1, 0], c: WH },
      { rot: 90 },
      {
        m: [
          [
            FO,
            [
              [106, 80],
              [30, 80],
              [30, 80],
            ],
            [
              [116, 80],
              [36, 84],
              [44, 104],
            ],
            WH,
          ],
          [
            SH,
            [
              [106, 80],
              [30, 80],
              [30, 78],
            ],
            [
              [116, 80],
              [36, 84],
              [20, 96],
            ],
            WH,
          ],
          [
            WH,
            [
              [106, 80],
              [30, 48.5],
              [30, 80],
            ],
            [
              [116, 80],
              [6, 56],
              [36, 84],
            ],
            WH,
          ],
        ],
      },
    ],
  },
  boat: {
    cy: 90,
    path: [
      [46, 82, 74, 82, 1],
      [47, 92, 73, 92, 0.9],
      [48, 94, 72, 94, 0.85],
      [50, 96, 70, 96, 0.78],
      [49, 97, 71, 97, 0.8],
    ],
    ops: [
      { line: [60, 72, 0, -1], c: WH },
      { line: [60, 72, -D, -D], c: FO },
      { line: [60, 72, D, -D], c: SH },
      {
        m: [
          [
            FO,
            [
              [60, 72],
              [60, 104],
              [92, 104],
            ],
            [
              [60, 42],
              [60, 88],
              [90, 88],
            ],
            SH,
          ],
          [
            SH,
            [
              [60, 72],
              [28, 104],
              [60, 104],
            ],
            [
              [60, 42],
              [30, 88],
              [60, 88],
            ],
            FO,
          ],
          [
            WH,
            [
              [28, 104],
              [60, 104],
              [92, 104],
              [92, 110],
              [28, 110],
            ],
            [
              [6, 80],
              [60, 89],
              [114, 80],
              [93, 109],
              [27, 109],
            ],
            WH,
          ],
        ],
      },
    ],
  },
  ball: { cy: 84, crumple: 1 },
};
const poly = (p, c, st = c) => ({ d: "M" + p.map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + "Z", fill: c, stroke: st });
// Cut a polygon with a line and keep the part on the given side.
const half = (p, [x, y, nx, ny], s) => {
  const o = [],
    d = (q) => ((q[0] - x) * nx + (q[1] - y) * ny) * s;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      da = d(a),
      db = d(b);
    if (da >= 0) o.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      o.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    }
  });
  return o;
};
// q: pose of a shape that can move, see origami.js.
const BLUE = "#8296f2"; // the line around white paper
const isDark = (c) => {
  const [r, g, b] = hex(c);
  return r * 0.3 + g * 0.59 + b * 0.11 < 105;
};
const AS_IS = { a: 0, b: 0, c: 0, d: 0 };

// ---- where on the sheet a face comes from ----

// [a, b, c, d, e, f]: x and y on the flat sheet become a * x + c * y + e and b * x + d * y + f.
const STAYS = [1, 0, 0, 1, 0, 0];
// First q, then p.
const after = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
// The one that takes three points to three others. null: they are on one line.
function mapOnto(p, q, at = [0, 1, 2]) {
  const [a, b, c] = at.map((i) => p[i]),
    [u, v, w] = at.map((i) => q[i]),
    x1 = b[0] - a[0],
    y1 = b[1] - a[1],
    x2 = c[0] - a[0],
    y2 = c[1] - a[1],
    n = x1 * y2 - x2 * y1;
  if (Math.abs(n) < 0.5) return null;
  const line = (k) => {
      const d1 = v[k] - u[k],
        d2 = w[k] - u[k];
      return [(d1 * y2 - d2 * y1) / n, (d2 * x1 - d1 * x2) / n];
    },
    [m0, m2] = line(0),
    [m1, m3] = line(1);
  return [m0, m1, m2, m3, u[0] - m0 * a[0] - m2 * a[1], u[1] - m1 * a[0] - m3 * a[1]];
}
// The three corners of a face that are furthest apart.
function corners(p) {
  let best = [0, 1, 2],
    most = 0;
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++)
      for (let k = j + 1; k < p.length; k++) {
        const area = Math.abs((p[j][0] - p[i][0]) * (p[k][1] - p[i][1]) - (p[k][0] - p[i][0]) * (p[j][1] - p[i][1]));
        if (area > most) {
          most = area;
          best = [i, j, k];
        }
      }
  return best;
}
// A finished shape has layers that no longer lie as they did on the sheet. What is drawn on the sheet is printed over the whole
// of it instead: every face carries its own piece, and moves with it.
const OF_PAPER = new Set([WH, FO, SH, "#c3cdff"]);
function printed(faces) {
  const flat = faces.filter((f) => OF_PAPER.has(f.c)),
    all = flat.reduce((a, f) => a.concat(f.p), []),
    xs = all.map((q) => q[0]),
    ys = all.map((q) => q[1]),
    l = Math.min(...xs),
    t = Math.min(...ys),
    kx = (Math.max(...xs) - l) / 70,
    ky = (Math.max(...ys) - t) / 77,
    even = Math.sqrt(kx * ky),
    sx = mix(even, kx, 0.5),
    sy = mix(even, ky, 0.5),
    to = [sx, 0, 0, sy, (Math.max(...xs) + l) / 2 - 60 * sx, (Math.max(...ys) + t) / 2 - 73 * sy];
  return flat.map((f) => ({ p: f.p, at: corners(f.p), to }));
}
// Where that print is while the faces are somewhere else. Shaded faces show it a little less.
function reprint(rest, faces, alpha) {
  let n = 0;
  for (const f of faces) {
    if (!OF_PAPER.has(f.c)) continue;
    const q = rest[n++],
      m = q && mapOnto(q.p, f.p, q.at);
    if (!m) continue;
    f.T = after(m, q.to);
    f.see = alpha * (f.c === WH ? 1 : 0.62);
  }
  return faces;
}
// skin: the color of the paper and of the line around it, see look.js. Faces come with T and see: where the print on them is, and
// how much one sees of it.
function folded(F, p, pose = AS_IS, skin = null) {
  const fl = 1 - clamp(p, 0, 1);
  let faces = [
    {
      p: [
        [28 - fl, 34],
        [92, 34],
        [92, 64],
        [92 + fl * 3.5, 101],
        [92 + fl * 2.5, 110],
        [28 - fl * 2.5, 110],
        [28 - fl * 3.5, 101],
        [28 - fl, 64],
      ],
      c: WH,
      T: STAYS,
      see: 1,
      front: true,
    },
  ];
  // Once it is open, nothing is left of the folds that led there.
  const all = F.ops.length,
    done = p >= all && F.ops[all - 1].open;
  if (done) faces = reprint(F.print || (F.print = printed(F.live(F.rest || AS_IS))), F.live(pose), 1);
  for (let i = done ? all : 0; i < all; i++) {
    const op = F.ops[i],
      t = clamp(p - i, 0, 1);
    if (t <= 0) break;
    if (op.open) {
      // The packet opens into the shape: what was folded shrinks into its middle while the parts come out of it.
      const k = 1 - t,
        small = ([x, y]) => [60 + (x - 60) * k, 98 + (y - 98) * k];
      const parts = reprint(F.print || (F.print = printed(F.live(F.rest || AS_IS))), F.live(pose), t).map((f) => ({ c: f.c, line: f.line, see: f.see, T: f.T && after([mix(0.3, 1, t), 0, 0, mix(0.3, 1, t), 60 * 0.7 * k, 98 * 0.7 * k], f.T), p: f.p.map(([x, y]) => [mix(60 + (x - 60) * 0.3, x, t), mix(98 + (y - 98) * 0.3, y, t)]) }));
      faces = k > 0.01 ? faces.map((f) => ({ c: f.c, T: f.T && after([k, 0, 0, k, 60 * t, 98 * t], f.T), see: (f.see || 0) * k, p: f.p.map(small) })).concat(parts) : parts;
      continue;
    }
    if (op.line) {
      const [x, y, nx, ny] = op.line,
        an = t * Math.PI,
        co = Math.cos(an),
        si = Math.sin(an),
        stay = [],
        mv = [],
        // What this fold does to the part that moves.
        away = x * nx + y * ny,
        bends = [1 + nx * nx * (co - 1), nx * (ny * (co - 1) - si * 0.3), nx * ny * (co - 1), 1 + ny * (ny * (co - 1) - si * 0.3), -away * nx * (co - 1), -away * (ny * (co - 1) - si * 0.3)];
      for (const f of faces) {
        const a = half(f.p, op.line, -1),
          b = half(f.p, op.line, 1);
        if (a.length > 2) stay.push({ p: a, c: f.c, T: f.T, see: f.see, front: f.front });
        if (b.length > 2)
          mv.push({
            T: f.T && after(bends, f.T),
            see: f.see,
            front: co > 0 ? f.front : !f.front,
            p: b.map(([u, v]) => {
              const d = (u - x) * nx + (v - y) * ny;
              return [u + nx * d * (co - 1), v + ny * d * (co - 1) - si * d * 0.3];
            }),
            c: co > 0 ? blend(f.c, "#8e9ff4", si * 0.35) : blend(op.c, "#8e9ff4", si * 0.45),
          });
      }
      faces = [...stay, ...(co < 0 ? mv.reverse() : mv)];
    } else if (op.rot) {
      const a = (op.rot * t * Math.PI) / 180,
        c = Math.cos(a),
        q = Math.sin(a);
      faces = faces.map((f) => ({
        c: f.c,
        T: f.T && after([c, q, -q, c, 60 - 60 * c + 80 * q, 80 - 60 * q - 80 * c], f.T),
        see: f.see,
        front: f.front,
        p: f.p.map(([x, y]) => [60 + (x - 60) * c - (y - 80) * q, 80 + (x - 60) * q + (y - 80) * c]),
      }));
    } else {
      const rest = F.print || (F.print = printed(op.m.map(([c, , b]) => ({ c, p: b }))));
      faces = op.m.map(([c, a, b, c0], j) => {
        const f = { c: blend(c0, c, t * 2.5), p: a.map((q, k) => [mix(q[0], b[k][0], t), mix(q[1], b[k][1], t)]), front: true },
          m = mapOnto(b, f.p, rest[j].at);
        if (m) Object.assign(f, { T: after(m, rest[j].to), see: t * (c === WH ? 1 : 0.62) });
        return f;
      });
    }
    // The print as it is on the sheet makes way for the one on the finished shape.
    if (F.ops[i + 1] && F.ops[i + 1].m) for (const f of faces) f.see = (f.see || 0) * (1 - t);
  }
  const edge = {},
    line = skin ? skin.edge : BLUE,
    dye = (c) => (skin && skin.sheet && paperShade(c) ? tinted(c, skin.sheet) : c),
    // The line of colored paper has to do without the contrast of blue on white.
    dark = (skin ? 0.6 : 0.28) * clamp(p * 3, 0, 1);
  return faces.map((f) => {
    // A mouth, in ink. On dark paper it is a light one.
    if (f.line) return { d: "M" + f.p.map((q) => f1(q[0]) + " " + f1(q[1])).join("L"), fill: "", stroke: skin && skin.sheet && isDark(skin.sheet) ? "#f4f6ff" : f.c, w: f.line };
    const c = dye(f.c);
    // From behind one sees only a trace of what is on the front.
    return Object.assign(poly(f.p, c, edge[f.c] || (edge[f.c] = blend(c, line, dark))), { T: f.T, see: (f.see || 0) * (f.front === false ? 0.16 : 1) });
  });
}
const HASH = (i) => {
  const x = Math.sin(i * 127.1 + 3.7) * 43758.5;
  return x - Math.floor(x);
};
const EDGE = [
    [27, 34],
    [49, 34],
    [70, 34],
    [92, 34],
    [92, 55],
    [93, 75],
    [95, 93],
    [95, 110],
    [72, 110],
    [48, 110],
    [25, 110],
    [25, 93],
    [27, 75],
    [27, 55],
  ],
  TINT = [WH, "#eef1ff", SH, "#cbd4ff"];
// Shades of white paper are more blue than red. A beak or a throat is not.
function paperShade(c) {
  const [r, g, b] = hex(c);
  return b >= r && b >= g;
}
// The points between the creases: on the rim, further in, and in the middle.
let CREASES = null;
function dents(p) {
  const N = 14,
    cx = 60,
    cy = mix(74, 84, p),
    dent = Math.sin(Math.PI * clamp(p, 0, 1));
  const O = EDGE.map(([x, y], i) => {
    const a = ((-135 + (i * 360) / N) * Math.PI) / 180,
      R = 24.5 + HASH(i) * 3,
      u = mix(x, 60 + Math.cos(a) * R, p),
      v = mix(y, 84 + Math.sin(a) * R, p),
      k = dent * (i % 2 ? 0.3 : 0.06) * (0.6 + HASH(i + 40) * 0.8);
    return [mix(u, cx, k), Math.min(110, mix(v, cy, k))];
  });
  const I = Array.from({ length: 7 }, (_, j) => {
      const a = O[j * 2],
        b = O[(j * 2 + 1) % N],
        k = 0.42 + HASH(j + 9) * 0.2;
      return [mix((a[0] + b[0]) / 2, cx, k), mix((a[1] + b[1]) / 2, cy, k)];
    }),
    C = [cx + 3, cy - 2];
  return { O, I, C };
}
// Crumple: the outline is dented towards the center while facets appear; 0 is a flat sheet, 1 is a ball.
function crumpled(p, skin = null) {
  const { O, I, C } = dents(p),
    flat = CREASES || (CREASES = dents(0)),
    dye = (c) => (skin && skin.sheet ? tinted(c, skin.sheet) : c),
    rim = skin ? skin.edge : BLUE,
    N = 14,
    f = [{ d: "M" + O.map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + "Z", fill: dye(FO), stroke: rim, w: 4.6 }];
  // q: three points, by name, so that one knows where they are on the flat sheet.
  const facet = (of3, i) => {
    const q = of3(O, I, C),
      m = mapOnto(of3(flat.O, flat.I, flat.C), q);
    f.push(Object.assign(poly(q, dye(blend(WH, TINT[Math.floor(HASH(i + 70) * 4)], p * 1.5))), { T: m, see: m ? 1 - 0.2 * p : 0 }));
  };
  for (let j = 0; j < 7; j++) {
    const a = j * 2,
      b = a + 1,
      c = (a + 2) % N,
      n = (j + 1) % 7;
    facet((o, i) => [o[a], o[b], i[j]], j);
    facet((o, i) => [o[b], o[c], i[j]], j + 10);
    facet((o, i) => [o[c], i[n], i[j]], j + 20);
    facet((o, i, m) => [i[j], i[n], m], j + 30);
  }
  return f;
}
// The shady side of colored paper. On dark paper it is the lighter one.
function deeper(c, k) {
  if (isDark(c)) return blend(c, "#ffffff", 0.22 * k);
  const m = (Math.min(...hex(c)) / 255) ** 2;
  return "#" + hex(c).map((v) => Math.round(clamp((255 - (255 - v) * (1 + 1.25 * k * m)) * (1 - 0.12 * k * (1 - m)) - 8 * k * m, 0, 255)).toString(16).padStart(2, "0")).join("");
}
// The folding model knows white paper only. On other paper its shades become those of that color.
const TINTS = {};
function tinted(c, sheet) {
  const key = c + sheet;
  return TINTS[key] || (Object.keys(TINTS).length < 400 ? (TINTS[key] = c === WH ? sheet : deeper(sheet, (255 - hex(c)[0]) / 86)) : sheet);
}
