// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What hangs from somebody moves when they do, and every part of it a moment after the part above it. So a wave runs down a cape and along a ribbon, and
// nobody has to draw one. It costs four numbers, and comes to rest with Tab.

const JOINTS = 4;
// The first of them follows the hat, see wobble() in days.js, and each of the others the one before it. true while something of it still swings.
function streams(h, dt) {
  const t = h.tail || (h.tail = new Array(JOINTS).fill(0)),
    v = h.tailV || (h.tailV = new Array(JOINTS).fill(0)),
    s = Math.min(dt, 0.03);
  let from = h.x,
    stir = 0;
  for (let i = 0; i < JOINTS; i++) {
    v[i] += ((from * 1.06 - t[i]) * (230 - 34 * i) - v[i] * (15 - 2.1 * i)) * s;
    t[i] = clamp(t[i] + v[i] * s, -44, 44);
    stir = Math.max(stir, Math.abs(v[i]) * 0.4, Math.abs(from * 1.06 - t[i]) * 2);
    from = t[i];
  }
  return stir > 1.1;
}
// How far a part of it is to one side now: 0 is right under where it is tied, 1 its lower end. A little air is always moving, as long as anything does.
function hangs(r, p, k = 1) {
  const t = r.hat.tail;
  if (!t) return 0;
  const q = clamp(p, 0, 1) * JOINTS,
    i = Math.min(JOINTS - 1, Math.floor(q)),
    a = i ? t[i - 1] : 0;
  return mix(a, t[i], q - i) * k + Math.sin(r.time * 2.6 - p * 4.2) * 1.5 * p;
}
// The same for whatever is short: only how far joint i is to one side, and not more than so far.
function lags(r, i, most) {
  const t = r.hat.tail;
  return clamp(t ? t[i] : r.hat.x, -most, most);
}
// Through all of these points, softly.
function curveOf(pts, first = "M") {
  let d = `${first}${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i],
      [u, v] = i < pts.length - 2 ? [(x + pts[i + 1][0]) / 2, (y + pts[i + 1][1]) / 2] : pts[i + 1];
    d += `Q${f1(x)} ${f1(y)} ${f1(u)} ${f1(v)}`;
  }
  return pts.length < 3 ? d + `L${f1(pts[1][0])} ${f1(pts[1][1])}` : d;
}
// A cape. top: where it is fastened, on the plain sheet: left, height, right. hem: how wide it is at the bottom, and how low. k: how light it is.
function flowing(r, g, W, top, hem, k, look) {
  const [x1, y1] = W(top[0], top[1]),
    [x2, y2] = W(top[2], top[1]),
    [a, l] = W(hem[0], hem[1]),
    [b] = W(hem[2], hem[1]),
    up = clamp(-r.hat.y * 1.5 * k, 0, 34),
    low = l - 2 - up,
    N = 5,
    side = (x0, y0, x) => {
      const list = [];
      for (let i = 0; i <= N; i++) {
        const p = i / N;
        // When it goes down fast the air gets under it.
        list.push([mix(x0, x, p) + hangs(r, p, k) + Math.sign(x - x0) * Math.sin(p * Math.PI) * up * 0.22, mix(y0, low, p)]);
      }
      return list;
    },
    L = side(x1, y1, a),
    R = side(x2, y2, b),
    stir = Math.abs(hangs(r, 1, k)),
    edge = [];
  // Folds that run along the hem, and faster the more it swings.
  for (let i = 0; i <= 8; i++) {
    const p = i / 8;
    edge.push([mix(R[N][0], L[N][0], p), low + (i % 8 ? (i % 2 ? 3.2 : -2) + Math.sin(r.time * 7 + i * 1.7) * Math.min(3.4, stir * 0.14) : 0)]);
  }
  g.path(curveOf([[x1, y1], [(x1 + x2) / 2, Math.min(y1, y2)], [x2, y2]]) + curveOf(R, "L") + curveOf(edge, "L") + curveOf(L.slice().reverse(), "L") + "Z", look.fill, look.rim, 1.8, 1);
  let folds2 = "";
  for (const p of [0.24, 0.5, 0.77]) folds2 += curveOf([0.42, 0.62, 0.8, 0.95].map((q) => [mix(mix(x1, a, q), mix(x2, b, q), p) + hangs(r, q, k), mix(mix(y1, y2, p), low, q)]));
  g.path(folds2, "", look.fold, 1.7, 0.8);
  if (look.hem) g.path(curveOf(edge.map(([x, y]) => [x, y - 3.2])), "", look.hem, 2, 1);
}
// A ribbon that is tied at one end, piece by piece. It hangs, and when Tab runs it flies. t: how far each piece lags, d: to which side it lies when nothing
// happens, len: of one piece, w: how wide it is from piece to piece, later: how much this one is behind a second one.
function ribbon(g, x, y, t, d, len, w, look, time, later = 0) {
  const pts = [[x, y]];
  let px = x,
    py = y;
  for (let i = 0; i < w.length - 1; i++) {
    const q = t[Math.min(t.length - 1, i)] || 0,
      wind = clamp(q * 0.13, -3.4, 3.4),
      ux = d * 0.5 + wind,
      uy = 1 - 0.06 * Math.min(12, Math.abs(q)) + Math.sin(time * 11 - i * 1.5 - later * 1.3) * Math.min(0.75, Math.abs(q) * 0.045),
      l = Math.hypot(ux, uy) || 1;
    px += (ux / l) * len;
    py += (uy / l) * len;
    pts.push([px, py]);
  }
  g.path(strand(pts, w), look[0], look[1], 1.3, 1);
  return pts;
}
// What somebody has on their head knows only how far it swings. This is the rest of it, for as long as it is being painted.
let streaming = null,
  streamsAt = 0;
function wearsTail(t, s, time, f) {
  streaming = t ? t.map((q) => q * s) : null;
  streamsAt = time;
  f();
  streaming = null;
  streamsAt = 0;
}
function tailOf(x) {
  return streaming || [x, x, x, x];
}
