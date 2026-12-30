// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What things are made of. Everything that shares the stage with Tab is drawn with these few tools, so that it all looks as if
// one hand had made it: colors as if printed on paper, the thin blue line that Tab has, flat blue shade away from the light at
// the upper left of the screen (the canvas knows how), and the same eyes.
const WOOD = "#b98a5c",
  WOOD2 = "#8f6440",
  GRAIN = "#6e4a2d",
  IRON = "#4b5160",
  STEEL = "#aeb6c2",
  BRASS = "#c9a14f",
  STRAW = "#d9b466",
  CREAM = "#f3e9d6",
  LEAF = "#7da564",
  LEAF2 = "#5b8350",
  ROSE = "#c65a5a",
  PIN = "#b8404a";

// A color on its way to another one.
const tone = (a, b, p) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(p, 0, 1)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
// A shape, a round one, and one along a line.
const solid = (g, d, col, deep = 0, rim = 1, al = 1) => g.form(d, col, deep, rim, "", al);
const knob = (g, x, y, a, b, col, deep = 0, rim = 1, al = 1) => g.formOval(x, y, a, b, col, deep, rim, "", al);
const tube = (g, d, w, col, rim = 1, deep = 0) => {
  g.limb(d, w);
  g.body(col, deep, rim, "", 1);
};
// Drawn on it with a thin brush.
const etch = (g, d, col, w = 1, al = 0.6) => g.path(d, "", col, w, al);
// A pair of eyes, or one. at: [x, y] of each. o: joy, lid, wide, gx.
function peep(g, at, a, b, o = {}) {
  const lid = o.lid === undefined ? 1 : o.lid;
  for (const [x, y] of at) {
    if (o.joy) g.path(`M${f1(x - a * 1.4)} ${f1(y + b * 0.4)}Q${f1(x)} ${f1(y - b * 1.1)} ${f1(x + a * 1.4)} ${f1(y + b * 0.4)}`, "", INK, a * 0.85, 1);
    else if (lid < 0.25) g.path(`M${f1(x - a * 1.3)} ${f1(y)}Q${f1(x)} ${f1(y + b * 0.4)} ${f1(x + a * 1.3)} ${f1(y)}`, "", INK, a * 0.8, 1);
    else {
      const w = o.wide ? 1.2 : 1;
      g.oval(x, y, a * w, b * lid * w, INK, "", 0, 1);
      g.oval(x + a * 0.35, y - b * 0.4 * lid, a * 0.36, b * 0.26, WH, "", 0, 0.95);
    }
  }
}
// A limb that gets thinner, as limbs do: a smooth line through the points, with half a width at each of them.
function taper(at, wide) {
  const p = [],
    w = [],
    n = at.length,
    P = (i) => at[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++)
    for (let k = 0; k < 4; k++) {
      const t = k / 4,
        [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)],
        f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      p.push([f(0), f(1)]);
      w.push(mix(wide[i], wide[i + 1], t * t * (3 - 2 * t)));
    }
  p.push(at[n - 1]);
  w.push(wide[n - 1]);
  const l = [],
    r = [],
    m = p.length;
  let cap = "",
    tail = "";
  for (let i = 0; i < m; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(m - 1, i + 1)],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / len,
      ny = (b[0] - a[0]) / len;
    l.push(f1(p[i][0] + nx * w[i]) + " " + f1(p[i][1] + ny * w[i]));
    r.unshift(f1(p[i][0] - nx * w[i]) + " " + f1(p[i][1] - ny * w[i]));
    // Round ends.
    if (i === m - 1) cap = `Q${f1(p[i][0] + (nx + ny) * w[i])} ${f1(p[i][1] + (ny - nx) * w[i])} ${f1(p[i][0] + ny * w[i])} ${f1(p[i][1] - nx * w[i])}Q${f1(p[i][0] + (ny - nx) * w[i])} ${f1(p[i][1] - (nx + ny) * w[i])} ${r[0]}`;
    if (i === 0) tail = `Q${f1(p[i][0] - (nx + ny) * w[i])} ${f1(p[i][1] - (ny - nx) * w[i])} ${f1(p[i][0] - ny * w[i])} ${f1(p[i][1] + nx * w[i])}Q${f1(p[i][0] - (ny - nx) * w[i])} ${f1(p[i][1] + (nx + ny) * w[i])} ${l[0]}`;
  }
  return "M" + l.join("L") + cap + "L" + r.slice(1).join("L") + tail + "Z";
}
// The legs of an animal that walks on its toes. l: from legsOf. w: half the width at the top. Behind there are a knee that
// points forward and a heel that points back; in front an elbow and a wrist.
function legShape(l, w, low, sit = 0) {
  const [h, f, front] = l,
    H = [h[0] + (front ? 0.6 : 0.4), h[1] + 1.4],
    at = (p) => [mix(H[0], f[0], p), mix(H[1], f[1], p)],
    long = Math.hypot(H[0] - f[0], H[1] - f[1]);
  if (front) {
    const e = at(0.4),
      q = at(0.8);
    return taper([H, [e[0] - 1.8 * (1 - sit), e[1]], [q[0] + 0.3, q[1]], [f[0] - 0.4, f[1] - low * 1.7], [f[0] + 2.8, f[1] - low * 0.95]], [w, w * 0.6, low * 0.84, low * 0.9, low * 1.05]);
  }
  const k = at(0.36),
    q = at(0.68),
    bend = clamp(long * 0.2, 2.4, 6);
  return taper([H, [k[0] + bend * 0.9, k[1]], [q[0] - bend * 0.55, q[1]], [f[0] - 1.6, f[1] - low * 1.9], [f[0] + 2.8, f[1] - low * 0.95]], [w, w * 0.7, low * 0.9, low * 0.84, low * 1.05]);
}
// A wheel with spokes, turned by so many degrees.
function wheel(g, x, y, r, turn, rim, hub, spokes = 8, thick = 0.2) {
  g.save();
  g.move(x, y);
  g.oval(0, 0, r, r, "", tone(rim, "#1c1630", 0.5), r * thick * 2 + 1.6, 1);
  g.oval(0, 0, r, r, "", rim, r * thick * 2, 1);
  g.turn(turn, 0, 0);
  let d = "";
  for (let i = 0; i < spokes; i++) {
    const q = (i / spokes) * 6.283;
    d += `M0 0L${f1(Math.cos(q) * r * 0.9)} ${f1(Math.sin(q) * r * 0.9)}`;
  }
  g.path(d, "", tone(rim, "#1c1630", 0.28), r * 0.13, 1);
  g.restore();
  knob(g, x, y, r * 0.26, r * 0.26, hub, 0, 0.8);
}
// Hairs that stand up along a line: from, to, how long, how many.
function hairs(g, x1, y1, x2, y2, dx, dy, n, col, w = 1, al = 0.7) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = n > 1 ? i / (n - 1) : 0.5,
      x = mix(x1, x2, p),
      y = mix(y1, y2, p),
      k = 0.75 + ((i * 7) % 5) * 0.12;
    d += `M${f1(x)} ${f1(y)}q${f1(dx * k * 0.3)} ${f1(dy * k * 0.7)} ${f1(dx * k)} ${f1(dy * k)}`.replace(/q(\S+) (\S+) (\S+) (\S+)/, (_, a, b, c, e) => `Q${f1(x + +a)} ${f1(y + +b)} ${f1(x + +c)} ${f1(y + +e)}`);
  }
  g.path(d, "", col, w, al);
}
// A flame that burns: it leans, it licks, and its tip comes off. x, y: the wick. high: how tall. lean: the draught.
function flame(g, t, x, y, w, high, lean = 0, al = 1) {
  const a = Math.sin(t * 9.3) * 0.5 + Math.sin(t * 15.7 + 1) * 0.3,
    h = high * (1 + Math.sin(t * 11.1) * 0.07),
    tx = x + lean * high * 0.12 + a * w * 0.5,
    mx = x + a * w * 0.2 + lean * high * 0.03,
    drop = (k, j) => `M${f1(x)} ${f1(y + w * 0.35)}C${f1(x - w * k)} ${f1(y + w * 0.2)} ${f1(mx - w * 1.05 * k)} ${f1(y - h * 0.34 * j)} ${f1(mx - w * 0.3 * k)} ${f1(y - h * 0.62 * j)}Q${f1(mix(mx, tx, 0.7))} ${f1(y - h * 0.82 * j)} ${f1(mix(mx, tx, j))} ${f1(y - h * j)}Q${f1(mx + w * 0.75 * k)} ${f1(y - h * 0.66 * j)} ${f1(mx + w * 0.95 * k)} ${f1(y - h * 0.34 * j)}C${f1(mx + w * 1.05 * k)} ${f1(y - h * 0.12)} ${f1(x + w * k)} ${f1(y + w * 0.2)} ${f1(x)} ${f1(y + w * 0.35)}Z`;
  g.glow("", x, y - h * 0.4, h * 2.3, "#ffce85", 0.5 * al);
  g.path(drop(1, 1), "#e58a3a", "", 0, 0.95 * al);
  g.path(drop(0.74, 0.78), "#f6bd57", "", 0, al);
  g.path(drop(0.45, 0.5), "#fdebb4", "", 0, al);
}
// Something that is poured: it leaves with a little speed, falls faster and faster, and gets thinner on the way. o: x0, y0 where it
// leaves, run how far it gets sideways, h how far it falls, w how thick it is, col, rim, t the time. from and to: which part of the
// way there is something, 0 to 1, so that it can begin and end.
function stream(g, o) {
  const { from = 0, to = 1 } = o;
  if (to - from < 0.02) return;
  const l = [],
    q = [];
  for (let i = 0; i <= 14; i++) {
    const s = mix(from, to, i / 14),
      // Rounded at both ends, and a little wider where it hits something.
      end = Math.min(1, Math.sqrt(Math.min(i, (14 - i) * (to > 0.98 ? 9 : 1)) / 2.4)),
      w = o.w * (1 - 0.5 * Math.sqrt(s)) * end * (1 + (to > 0.98 ? 0.5 * Math.max(0, s - 0.86) * 7 : 0)) * 0.5,
      x = o.x0 + o.run * s + Math.sin(o.t * 11 - s * 7) * 0.5 * s,
      y = o.y0 + o.h * (0.22 * s + 0.78 * s * s);
    l.push([x - w, y]);
    q.push([x + w, y]);
  }
  const d = "M" + l.concat(q.reverse()).map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
  g.path(d, o.rim, o.rim, 2, 1);
  g.path(d, o.col, "", 0, 1);
  const a = o.y0 + o.h * (0.22 * from + 0.78 * from * from) + 3,
    b = o.y0 + o.h * (0.22 * to + 0.78 * to * to) - 6;
  if (b > a + 3) g.path(`M${f1(o.x0 + o.run * mix(from, to, 0.3) - o.w * 0.12)} ${f1(a)}L${f1(o.x0 + o.run * to - o.w * 0.08)} ${f1(b)}`, "", WH, 0.9, 0.55);
}
// Starts to flow, and stops again.
const flows = (r, a) => slide(r, a, "to", 1, 170, inn);
const dries = (r, a) => slide(r, a, "from", 1, 190, inn);
// Tears run down from two eyes: a wet track, and drops that roll along it. P: where a point of the face is now. k: how much.
function weeps(g, P, eyes, top, bottom, t, k, s = 1) {
  eyes.forEach((x, i) => {
    const way = i ? 1 : -1,
      low = mix(top, bottom, k),
      at = (q) => [x + way * s * (1 + 3.4 * Math.sin(q * 2.1)), mix(top, low, q)];
    g.path(`M${P(...at(0))}Q${P(...at(0.5))} ${P(...at(1))}`, "", "#a9defa", 4.4 * s, 0.6 * Math.min(1, k * 2));
    // What stands in the eye.
    const [ex, ey] = P(x + way * s, top + 0.6 * s).split(" ").map(Number);
    g.oval(ex, ey, 3.3 * s * k, 1.9 * s * k, "#7fcdf6", "#3f9fdd", 0.8 * s, k);
    for (let j = 0; j < 2; j++) {
      const q = (t * 0.95 + j / 2 + i * 0.23) % 1,
        [u, v] = P(...at(q * q)).split(" ").map(Number),
        z = 2.5 * s * Math.min(1, q * 5) * k;
      if (z < 0.3) continue;
      g.path(`M${f1(u)} ${f1(v - z * 1.9)}Q${f1(u + z * 1.25)} ${f1(v)} ${f1(u + z * 0.9)} ${f1(v + z * 0.7)}Q${f1(u)} ${f1(v + z * 1.6)} ${f1(u - z * 0.9)} ${f1(v + z * 0.7)}Q${f1(u - z * 1.25)} ${f1(v)} ${f1(u)} ${f1(v - z * 1.9)}Z`, "#7fcdf6", "#3f9fdd", 0.9 * s, 1);
      g.oval(u - z * 0.35, v + z * 0.35, z * 0.26, z * 0.36, WH, "", 0, 0.9);
    }
  });
}
// Warm air above something hot: thin threads that rise and come apart.
function warmAir(g, a, x, y, w, k = 1) {
  for (let i = 0; i < 3; i++) {
    const q = (a.age * 0.32 + i / 3) % 1,
      u = x + (i - 1) * w * 0.3,
      s = Math.sin(a.age * 1.6 + i * 2) * 5,
      b = y - q * 30;
    g.path(`M${f1(u)} ${f1(b)}C${f1(u + 6 + s)} ${f1(b - 7)} ${f1(u - 7 + s)} ${f1(b - 14)} ${f1(u + s * 1.4)} ${f1(b - 22)}`, "", WH, 2.4 + q * 2, 0.42 * k * Math.sin(q * Math.PI));
  }
}
// The leg on this side: no line where it grows out of the body, only flesh over it.
function etchLeg(g, l, w, low, col, dark, sit = 0) {
  const [h, f] = l;
  solid(g, legShape(l, w, low, sit), col, 1.5, 0.9);
  const x = mix(h[0], f[0], 0.1),
    y = mix(h[1], f[1], 0.1) - w * 0.1;
  g.path(taper([[x - 0.4, y - w * 0.5], [x, y + w * 0.3], [mix(h[0], f[0], 0.3) + (l[2] ? -0.6 : 1), mix(h[1], f[1], 0.32)]], [w * 0.86, w * 0.98, w * 0.42]), col, "", 0, 1);
}
// Where a fuse burns: sparks that fly off and fall.
function sparks(g, t, x, y, k) {
  g.glow("", x, y, k * 3, "#ffc46b", 0.6);
  let d = "";
  for (let i = 0; i < 7; i++) {
    const q = (t * (2.3 + (i % 3) * 0.4) + i * 0.37) % 1,
      a = i * 2.4 + Math.floor(t * 2.3 + i * 0.37) * 1.1,
      l = k * (0.3 + q * 1.5),
      u = x + Math.cos(a) * l,
      v = y + Math.sin(a) * l + q * q * k * 1.4;
    d += `M${f1(u)} ${f1(v)}L${f1(u - Math.cos(a) * k * 0.4 * (1 - q))} ${f1(v - Math.sin(a) * k * 0.4 * (1 - q))}`;
  }
  g.path(d, "", "#f6b64a", 1.2, 0.95);
  g.oval(x, y, k * 0.32, k * 0.32, "#fff3c9", "", 0, 1);
}
