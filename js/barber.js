// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What a ninja has under its hood, and what becomes of it when the scissors have learned a trade.

// ---- hair ----

// r.hairdo: k, how much of it has come out from under the hood. left, over2, right: how far each part of it has been cut, 0 is
// after a winter under a hood, 1 is perfect. knot: only that is left on top. until: when the hood is back on.
const MOP = {
  // From the left cheek over the top, along the fold, and down to the right cheek. Before, and after.
  out: [
    [[20, 84], [26, 55]], [[14, 72], [25.6, 51]], [[19, 64], [25.2, 48]], [[10, 54], [24.8, 44]], [[18, 46], [24.8, 40]], [[10, 34], [26, 34]], [[23, 31], [30, 27.4]],
    [[22, 16], [36, 23]], [[36, 21], [43, 20.4]], [[45, 7], [51, 19.4]], [[54, 19], [58.4, 20]], [[67, 9], [65, 22.4]], [[72, 24], [72.4, 27]],
    [[88, 22], [79, 33]], [[87, 38], [85, 39.4]], [[104, 42], [89.6, 45.4]], [[99, 56], [92.6, 51]], [[110, 64], [94, 56]], [[101, 72], [94.4, 59.6]], [[106, 82], [94, 62.6]], [[97, 86], [92.6, 65]],
  ],
  // And back again along the forehead.
  in: [
    [[90, 84], [82.4, 65]], [[92, 74], [82.4, 61]], [[84, 69], [81.4, 57.6]], [[86, 60], [79, 53.6]], [[75, 57], [75.4, 49.6]], [[77, 49], [71, 45.4]], [[65, 48], [65.4, 42]],
    [[60, 55], [59, 40]], [[51, 46], [52, 39.2]], [[44, 55], [46, 40]], [[38, 46], [41, 42]], [[34, 58], [37.4, 45]], [[30, 62], [35.8, 48.4]], [[33, 74], [35.4, 51.6]], [[27, 82], [35.4, 55]],
  ],
};
function drawMop(r, g, W) {
  const h = r.hairdo,
    sway = clamp(r.hat.x, -16, 16),
    k = h.k,
    // Which of the three parts a point belongs to.
    part = (x) => (x < 34 ? h.left : x > 80 ? h.right : h.over2),
    P = ([a, b], i, all) => {
      const f = clamp(part(b[0]), 0, 1),
        flat = h.knot && b[0] >= 34 && b[0] <= 80 ? h.knot : 0,
        // On the way out from under the hood it is all in one place.
        x = mix(mix(a[0], b[0], f), 52, (1 - k) * 0.5),
        y = mix(mix(a[1], b[1], f), 40, 1 - Math.min(1, k)) - (k > 1 ? (k - 1) * 40 * (b[1] < 45 ? 1 : 0) : 0),
        [u, v] = W(x, mix(y, b[0] > 62 ? b[1] + 5 : 34.5, flat));
      return [u + sway * (1 - f) * 0.24 * (b[1] < 45 ? 1 : 0.4), v];
    },
    o = MOP.out.map(P),
    n = MOP.in.map((q) => P(q)),
    // Soft: through the middle between every two of them.
    soft = (l, first) => {
      let d = first ? `M${f1(l[0][0])} ${f1(l[0][1])}` : `L${f1(l[0][0])} ${f1(l[0][1])}`;
      for (let i = 1; i < l.length - 1; i++) d += `Q${f1(l[i][0])} ${f1(l[i][1])} ${f1((l[i][0] + l[i + 1][0]) / 2)} ${f1((l[i][1] + l[i + 1][1]) / 2)}`;
      const z = l[l.length - 1];
      return d + `L${f1(z[0])} ${f1(z[1])}`;
    },
    all = soft(o, true) + soft(n) + "Z";
  // What it is famous for: from black to nothing within a finger's breadth, and that low down.
  const RIM = "#8296f2",
    tidy = Math.min(1, clamp(h.left, 0, 1) * 0.5 + clamp(h.right, 0, 1) * 0.5);
  for (const [s, f] of [[0, h.left], [1, h.right]]) {
    const how = clamp((f - 0.4) / 0.6, 0, 1);
    if (how < 0.02 || k < 0.9) continue;
    const top = s ? 64 : 54,
      edge = (y) => (s ? 92.4 + (y - 64) * 0.095 : 26.6 - (y - 42) * 0.042),
      N = 15;
    // All of them begin at the top, one longer than the other: side by side one would see where each of them ends.
    const there = (i) => how * Math.pow(1 - i / N, 1.35) * 0.985,
      side2 = (y) => [W(edge(y), y), W(edge(y) + (10 - (y - top) * 0.21) * (s ? -1 : 1), y)],
      [[a, b], [c, d]] = side2(top);
    for (let i = N - 1; i >= 0; i--) {
      const [[m, q], [e, l]] = side2(top + (i + 1) * 1.7);
      g.path(`M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}L${f1(e)} ${f1(l)}L${f1(m)} ${f1(q)}Z`, HAIR, "", 0, 1 - (1 - there(i)) / (1 - there(i + 1)));
    }
    // And the last of it is only dots.
    for (let i = 0; i < 9; i++) {
      const [u, v] = W(edge(80) + (1.6 + ((i * 5) % 7)) * (s ? -1 : 1), top + 15 + ((i * 7) % 11));
      g.oval(u, v, 0.6, 0.6, HAIR, "", 0, how * 0.5);
    }
  }
  // An outline where the air begins, and none where it turns into cheek.
  g.path(soft(o, true), "", RIM, 5, 1);
  if (tidy < 0.98) g.path(all, "", RIM, 4.6, 1 - tidy);
  g.path(all, HAIR, tidy > 0.6 ? "" : HAIR, tidy > 0.6 ? 0 : 1.6, 1);
  // A few strands that have caught the light.
  const at2 = (x, y) => {
      const [u, v] = W(x, y);
      return f1(u + sway * 0.1) + " " + f1(v);
    },
    neat = clamp(h.over2, 0, 1);
  if (!h.knot || h.knot < 0.4) {
    if (neat > 0.6) g.path(`M${at2(33, 31)}Q${at2(41, 23.6)} ${at2(51, 23)}M${at2(38, 34)}Q${at2(46, 27.6)} ${at2(57, 27.4)}M${at2(62, 26)}Q${at2(70, 29.4)} ${at2(76, 36)}M${at2(62, 33)}Q${at2(69, 36)} ${at2(74, 41)}`, "", "#5a5680", 1.7, 0.9 * k);
    else if (k > 0.8) g.path(`M${at2(24, 40)}Q${at2(27, 27)} ${at2(39, 25)}M${at2(44, 33)}Q${at2(46, 22)} ${at2(50, 14)}M${at2(60, 34)}Q${at2(66, 28)} ${at2(65, 18)}M${at2(78, 42)}Q${at2(84, 38)} ${at2(94, 42)}M${at2(20, 56)}Q${at2(24, 60)} ${at2(22, 70)}`, "", "#5a5680", 1.7, 0.8);
  } else {
    // What a samurai would call a very good start.
    const [u, v] = W(46, 33),
      q = sway * 0.3;
    g.save();
    g.move(u, v);
    g.size(h.knot, h.knot);
    solid(g, `M-6 1Q-9 -8 ${f1(-5 + q * 0.4)} -11Q${f1(-12 + q)} -18 ${f1(-3 + q)} -21Q${f1(10 + q)} -22 ${f1(9 + q)} -13Q8 -11 5 -10Q8 -4 6 1Q0 3 -6 1Z`, HAIR, 1.8, 0.8);
    g.path(`M-5.6 -9.4Q0 -7.6 5.4 -9.6`, "", "#d8394f", 3.2, 1);
    g.restore();
  }
}
// The hood by itself, with everything that is on it.
function drawCowl(g, a) {
  const s = Math.sin(a.age * 2.4) * 2;
  g.path(`M-17 -4Q${f1(-28 + s)} 2 ${f1(-34 + s)} 14L${f1(-28 + s)} 17Q-22 8 -14 2Z`, "#d8394f", "#9c2236", 1.2, 1);
  solid(g, "M-20 8Q-27 -18 -9 -27Q9 -33 20 -19Q27 -4 21 9Q10 4 0 5Q-11 5 -20 8Z", "#363a5c", 2.6, 0.95);
  g.path("M-22.6 -8Q0 -14 23 -7V0.4Q0 -6 -22 -0.6Z", "#d8394f", "#9c2236", 1.2, 1);
  g.path("M-8 -11.4Q0 -12.6 9 -11V-3.4Q0 -5 -8 -4Z", "#d5dbe8", "#7c87ad", 1.2, 1);
}
// What falls from the scissors. side: 1 is on the right.
const clippings = (r, n, up, side = 0) => r.burst("bit", n, () => ({ x: 60 + side * 34 + rnd(-14, 14), y: up + rnd(-10, 10) - r.m.y, vx: rnd(-60, 60) + side * 50, vy: rnd(-110, -20), g: 420, vr: rnd(-500, 500), col: HAIR, s: rnd(0.9, 1.6), life: rnd(0.7, 1) }));
// Off comes the hood, and out comes everything that has been under it. Returns the hood.
function* unhoods(r, d, up) {
  // Nobody is looking? Nobody is looking.
  r.to({ gx: -7, oL: 0.6, oR: 0.6, sy: 0.96 });
  yield r.w8(330);
  r.to({ gx: 7 });
  yield r.w8(330);
  r.to({ gx: 0, gy: -4, oL: 0.8, oR: 0.8, ex: -16, ey: -10, ax: 16, ay: -4, sy: 0.92 });
  yield r.w8(230);
  const h = put(r, r.m.x - 6, r.fl + r.m.y + 62, [36, 20, 36, 34], drawCowl, { d: 1, sudden: true });
  hatAway(r, 60000);
  r.hairdo = { k: 0.15, left: 0, over2: 0, right: 0, knot: 0 };
  S.fold();
  slide(r, r.hairdo, "k", 1, 620, spring2);
  arc(r, h, up[0], up[1], 40, 620).then(() => S.pat());
  r.to({ sy: 1.06, ex: 0, ey: 0, ax: 0, ay: 0, gy: 0, oL: 1.1, oR: 1.1 });
  r.kick({ sy: 5 });
  r.hat.vx = 180;
  clippings(r, 5, 30);
  yield r.w8(420);
  r.to({ bl: 0.7, oL: 0.8, oR: 0.8, gx: 3 * d, gy: 2 });
  yield r.w8(400);
  return h;
}
// And on with it again.
function* hoods(r, h) {
  if (!r.hairdo) return;
  r.to({ gy: -5, ex: -14, ey: -8, ax: 14, ay: -4, sy: 0.94 });
  h.comesForward(r);
  yield arc(r, h, r.m.x - 6, r.fl + r.m.y + 62, 34, 460);
  yield slide(r, r.hairdo, "k", 0.2, 120);
  r.hairdo = null;
  h.gone = h.sudden = true;
  r.hat.back = Clock.now;
  S.pat();
  r.kick({ sy: -4 });
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: 0, sy: 1 });
  yield r.w8(200);
}
// Somebody has taken it out of the chair. The hood finds its way back by itself, when nobody is holding it any more.
function hairLives(r, dt) {
  const h = r.hairdo;
  if (!h) return false;
  if (["fade", "held", "thrown", "drop", "fall", "splat"].includes(doing())) {
    h.until = 0;
    return false;
  }
  h.until = (h.until || 0) + dt;
  if (dressed.name !== "ninja" || h.until > 1.3) {
    r.hairdo = null;
    r.hat.back = Clock.now;
    if (dressed.name === "ninja") {
      r.burst("puff", 4, (i) => ({ x: 30 + i * 18, y: 34 - r.m.y, vx: (i - 1.5) * 30, vy: -20, s: 0.8, grow: 0.5, life: 0.5 }));
      r.kick({ sy: -3 });
      S.pat();
    }
  }
  return true;
}

// ---- what everybody says about it ----

// The only words in here. They belong to the haircut.
const FAME = "massive low taper fade";
// One line each, the way one writes with a felt pen: the path, and how far to the next letter.
const FELT = {
  a: ["M4.4 -6V0M4.4 -4.2Q2.6 -7 0.6 -4.8Q-0.9 -1 1.6 0Q3.6 0.4 4.4 -2.2", 6.8],
  d: ["M4.4 -10.4V0M4.4 -4.2Q2.6 -7 0.6 -4.8Q-0.9 -1 1.6 0Q3.6 0.4 4.4 -2.2", 6.9],
  e: ["M0.2 -3H4.6Q4.6 -6.1 2.3 -6.1Q0 -6 0 -3Q0.1 0.1 2.5 0.1Q3.9 0 4.6 -1.1", 6.8],
  f: ["M4 -9.8Q1.5 -11 1.5 -7.6V0M0 -6H3.6", 5.4],
  i: ["M0.7 -6V0M0.7 -9.2V-8.9", 3.6],
  l: ["M0.7 -10.4V-1.6Q0.8 0 2.2 0", 4],
  m: ["M0 0V-6M0 -4Q1.7 -6.6 3.3 -4.2V0M3.3 -4.2Q5 -6.6 6.6 -4.2V0", 8.9],
  o: ["M2.5 -6.1Q0 -6.1 0 -3Q0 0.1 2.5 0.1Q5 0.1 5 -3Q5 -6.1 2.5 -6.1", 7.2],
  p: ["M0 -6V3.8M0 -4Q1.7 -6.8 3.8 -5.6Q5.2 -4.2 4.5 -1.8Q3.2 0.9 0 -1.3", 7],
  r: ["M0 -6V0M0 -3.6Q1 -6.2 3.2 -5.9", 4.7],
  s: ["M4.1 -5.3Q2 -7 0.5 -5.1Q-0.2 -3.5 2.1 -3.1Q4.6 -2.4 3.9 -0.9Q2.3 1 0 -0.7", 6.3],
  t: ["M1.7 -9.2V-1.6Q1.9 0 3.7 -0.2M0 -6H3.7", 5.5],
  v: ["M0 -6L2.3 0L4.6 -6", 6.6],
  w: ["M0 -6L1.8 0L3.6 -5L5.4 0L7.2 -6", 9.2],
};
const WIDE2 = [...FAME].reduce((n, c) => n + (c === " " ? 4.6 : FELT[c][1]), 0);
// Its point is at 0, 0. side: which way it comes from, 1 is from the right. said: how many letters there are by now.
// droops: how much it has lost its point.
function drawFame(g, a) {
  const s = a.side,
    q = Math.sin(a.age * 8) * 0.8,
    w = a.droops * 26;
  // Drawn in one go by somebody who was in a hurry to show it to everybody.
  const shaft = `M${f1(6 * s)} ${f1(w)}C${f1(60 * s)} ${f1(-5 + q - w * 0.3)} ${f1(118 * s)} ${f1(5 - q)} ${f1(176 * s)} ${f1(-1 + w * 0.3)}`,
    head = `M${f1(25 * s)} ${f1(-17 + w * 1.2)}L${f1(2 * s)} ${f1(w)}L${f1(27 * s)} ${f1(15 + w * 0.8)}`;
  for (const [c, n] of [["#2b2540", 13], ["#ffffff", 10.4], ["#e5405e", 7]]) g.path(shaft + head, "", c, n, 1);
  // Never the wrong way round, wherever it comes from.
  const K = 1.24;
  let x = (s > 0 ? 34 : -34 - WIDE2 * K),
    i = 0;
  const dark = [],
    lite = [];
  for (const c of FAME) {
    if (c === " ") {
      x += 4.6 * K;
      continue;
    }
    const n = clamp(a.said - i, 0, 1),
      [p, wide] = FELT[c];
    if (n > 0.02) (n < 1 ? dark : lite).push([x, p, n, i]);
    x += wide * K;
    i++;
  }
  for (const [u, p, n, j] of dark.concat(lite)) {
    const k = n < 1 ? spring2(n) : 1;
    g.save();
    g.move(u, -15 + Math.sin(a.age * 5 + j * 0.7) * 0.9 - (1 - n) * 8 + w * 0.6);
    g.size(K * k, K * k);
    g.path(p, "", "#2b2540", 5, 1);
    g.path(p, "", "#ffffff", 2, 1);
    g.restore();
  }
}
const LETTERS = FAME.replace(/ /g, "").length;
// Where the hair ends, on that side of its head.
const temple = (r, s) => [r.m.x + (s > 0 ? 39 : -39) + r.v.b * 0.3, r.fl + r.m.y + 50 * r.v.sy];
function* fame(r, s, o = {}) {
  const [x, y] = temple(r, s),
    a = put(r, x + 280 * s, y, [230, 40, 230, 40], drawFame, Object.assign({ side: s, said: 0, droops: 0, d: 1, off3: 280, pinned: true, k: 1 }, o));
  a.on = o.on || (() => temple(r, s));
  a.move = (q, dt) => {
    const [u, v] = q.on();
    q.fx3 = q.fx3 === undefined ? u : nears(q.fx3, u, q.lazy || 14, dt);
    q.fy3 = q.fy3 === undefined ? v : nears(q.fy3, v, q.lazy || 14, dt);
    // It cannot keep still. Look at that! Look at that!
    q.x = q.fx3 + (q.off3 + (q.off3 < 1 ? 5 + Math.sin(q.age * 9) * 5 : 0)) * q.side;
    q.y = q.fy3;
  };
  S.glide();
  yield slide(r, a, "off3", 0, 420, spring2);
  S.pat();
  if (!o.on) r.kick({ b: -40 * s });
  slide(r, a, "said", LETTERS, LETTERS * 46, lin);
  return a;
}
// Lets go of it: out by the side it came in from.
const famous = (r, a) => {
  a.exit = (q) => slide(r, q, "off3", 320, 300, inn).then(() => { q.gone = true; });
  a.leave(r);
};

// ---- the shop ----

// In the air, with its points to the head. s: on which side of it.
function* hopsTo(r, z, s, ms = 330, spins = 0) {
  const x0 = z.x,
    r0 = z.rot,
    u0 = z.up,
    x1 = r.m.x + 82 * s,
    u1 = r.m.y + 14;
  z.gx = -4 * s;
  yield r.fn("hop" + (z.id3 = (z.id3 || 0) + 1), ms, (p) => {
    z.x = mix(x0, x1, ease(p));
    z.up = mix(u0, u1, p) + 4 * (Math.abs(x1 - x0) > 90 ? 74 : 22) * p * (1 - p);
    z.rot = mix(r0, 90 * s + spins * 360, ease(p));
  }, lin);
  z.rot = 90 * s;
}
function* snips6(r, z, s, part, from, to, n, ms) {
  for (let i = 0; i < n; i++) {
    yield slide(r, z, "open", 24, ms, out);
    slide(r, z, "x", r.m.x + (70 + (i % 2) * 6) * s, ms * 0.6);
    yield slide(r, z, "open", 2, ms * 0.6, inn);
    S.pat();
    if (r.hairdo) slide(r, r.hairdo, part, mix(from, to, (i + 1) / n), 130, spring2);
    clippings(r, 3, 52, s);
    r.kick({ b: -16 * s, sy: i % 2 ? 1 : -1 });
    z.x += 5 * s;
  }
}
const lands = (r, z, x) => {
  slide(r, z, "rot", 0, 260);
  slide(r, z, "open", 10, 200);
  slide(r, z, "x", x, 300);
  return slide(r, z, "up", 0, 300, inn).then(() => S.pat());
};
ENDS.fade = {
  // From now on it will be a little harder to be invisible.
  *stealth(r, d, z, c, p, h) {
    const s = -d,
      a = yield* fame(r, s);
    r.to({ gx: 6 * s, gy: -1, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    glad(r, { gx: 3 * s, sy: 1.05 });
    r.burst("twinkle", 4, () => ({ x: 60 + rnd(-40, 40), y: 30 - r.m.y + rnd(-16, 30), vy: -8, s: rnd(0.8, 1.2), life: 0.8 }));
    yield r.w8(900);
    // Back to work. Without a sound, one with the night.
    r.jump(150);
    r.tw("y", 0, 280);
    yield r.tw("x", clamp(r.m.x - 74 * d, r.lo, r.hi), 300);
    r.to({ sy: 0.72, gx: 6 * s, gy: 0, oL: 0.5, oR: 0.5, b: 5 * s, c: 0.3, ear: -0.4 });
    yield r.w8(300);
    for (const [q, n] of [[s, 54], [-s, 40]]) {
      r.dir = q;
      r.rate = 5;
      r.to({ ga: 0.6, gx: 6 * q, b: 5 * q });
      yield r.tw("x", clamp(r.m.x + n * q, r.lo, r.hi), 760, glide);
      r.to({ ga: 0 });
      // It stands still. That stands still, too.
      yield r.w8(260);
      r.to({ gx: 7 * s, oL: 0.8, oR: 0.5 });
      yield r.w8(330);
      r.to({ oL: 0.5, oR: 0.5 });
    }
    // Then there is only one thing left.
    r.to({ sy: 1.05, b: 0, ex: 8, ey: -16, brow: 0.6, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    r.to({ ey: 30, sy: 0.9 }, 1.8);
    yield r.w8(110);
    S.land(0.6);
    r.burst("puff", 12, (i) => ({ x: 60 + rnd(-34, 34), y: 104 - i * 7, vx: rnd(-50, 50), vy: rnd(-50, -5), s: rnd(1.1, 1.8), grow: 0.7, life: rnd(0.8, 1.2) }));
    yield r.tw("qx", 0.02, 90);
    r.m.qy = 0.02;
    a.lazy = 3;
    yield r.w8(700);
    // Where...? They have to know, too.
    z.brow = -0.6;
    const seeks = c.x - 128 * d;
    slide(r, z, "x", seeks, 1100, glide);
    r.fn("legs9", 1100, () => { z.ph += 0.2; z.open = 4 + 15 * Math.abs(Math.sin(z.ph)); }, lin).then(() => { z.open = 10; z.gx = 4 * d; z.brow = 0; });
    const hide = clamp(p.x, r.lo, r.hi),
      was = r.m.x;
    a.on = () => [was + 39 * s + Math.sin(a.age * 5) * 34, r.fl + 58];
    r.fx("ask", { x: 60 + 60 * s, y: 6, vy: -14, s: 1.2, life: 1 });
    yield r.w8(900);
    // A very thin pole, and a ninja behind it who does not breathe.
    p.comesForward(r);
    p.back = false;
    r.m.x = hide;
    r.ph = 0;
    r.to({ sy: 1.06, b: 0, ex: 0, ey: 0, ax: 0, ay: 0, ear: 0, brow: 0, oL: 0, oR: 0, gx: 0, gy: 0, c: 0.2 });
    r.m.qx = r.m.qy = 0.02;
    r.tw("qy", 1, 200, out);
    yield r.tw("qx", 1, 200, out);
    a.on = () => temple(r, s);
    a.lazy = 7;
    yield r.w8(900);
    a.lazy = 14;
    r.kick({ sy: -2 });
    r.to({ oL: s > 0 ? 0 : 1, oR: s > 0 ? 1 : 0, gx: 6 * s });
    yield r.w8(700);
    // All right. It really is a very good one.
    r.to({ oL: 0.8, oR: 0.8, gx: 0 });
    yield r.w8(200);
    glad(r, { bl: 0.6, sy: 1.04, ear: 0.6 });
    z.gx = 4 * Math.sign(r.m.x - z.x);
    z.gy = 0;
    cheers2(r, 14);
    yield r.w8(1100);
    // With the hood over it nobody knows.
    yield* hoods(r, h);
    a.on = () => [r.m.x + 52 * s, r.fl + 60];
    slide(r, a, "droops", 1, 500);
    yield r.w8(700);
    r.to({ gx: 6 * s, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    famous(r, a);
    r.to({ oL: 0.05, oR: 0.9, c: -1 });
    yield r.w8(500);
  },
  // There is a queue.
  *next2(r, d, z, c, p, h) {
    const s = -d,
      a = yield* fame(r, s);
    glad(r, { gx: 4 * s, sy: 1.05 });
    yield r.w8(1200);
    // Somebody has seen it from the street.
    const k = cat(r, edgeOf(r, s), r.base, { d: -s, sits: 0.1, sees: [r.m.x, r.fl + 90] });
    k.onHead = (g) => {
      const f = k.fur3;
      // A quiff in front, and between the ears nothing that is not on purpose.
      if (f > 0.02) {
        g.path(`M-7 -8Q${f1(-6 - 4 * f)} ${f1(-9 - 10 * f)} ${f1(2)} ${f1(-9 - 9 * f)}Q${f1(8 + 4 * f)} ${f1(-9 - 8 * f)} 9 -6Q2 -10 -7 -8Z`, HAIR, "#14121f", 1.1, 1);
        g.path(`M-3 ${f1(-10 - 3 * f)}Q2 ${f1(-12 - 4 * f)} 6 ${f1(-9 - 4 * f)}`, "", "#5a5680", 1.2, 0.9);
      }
    };
    k.fur3 = 0;
    const wait = clamp(c.x + 74 * s, 40, r.U - 40);
    yield slide(r, k, "x", wait, clamp(Math.abs(k.x - wait) * 3, 700, 1900), glide);
    k.ear = 10;
    k.sqV = 2;
    r.fx("bang", off(r, k, 0, 74, { vy: -16, s: 1, life: 0.6 }));
    r.to({ gx: 6 * s, gy: 3, oL: 1, oR: 1, c: 0 });
    yield r.w8(700);
    // Next, please.
    famous(r, a);
    lands(r, z, c.x + 160 * d);
    r.jump(150);
    r.tw("y", 0, 280);
    yield r.tw("x", clamp(c.x - 78 * s, r.lo, r.hi), 320);
    r.to({ gx: 6 * s, oL: 0.9, oR: 0.9 });
    k.sqV = -2;
    k.sits = 0;
    yield arc(r, k, c.x, r.base + 15, 40, 460);
    S.land(0.3);
    k.sees = [k.x, r.fl + 200];
    // The scissors do the same again. It is a little smaller.
    z.brow = 0;
    const z0 = z.x;
    z.gx = 4 * s;
    yield r.fn("cutcat", 620, (q) => {
      z.x = mix(z0, k.x + 76 * s, ease(q));
      z.up = 4 * 120 * q * (1 - q) + 6 * q;
      z.rot = mix(0, 360 * s + 90 * s, ease(q));
    }, lin);
    z.rot = 90 * s;
    for (let i = 0; i < 6; i++) {
      yield slide(r, z, "open", 22, 60, out);
      yield slide(r, z, "open", 2, 60, inn);
      S.pat();
      k.sqV = i % 2 ? 1.4 : -1.4;
      r.burst("bit", 3, () => off(r, k, rnd(-8, 14), 58, { vx: rnd(-70, 70), vy: rnd(-100, -10), g: 420, vr: 300, col: pick(["#f0a050", HAIR]), s: rnd(0.8, 1.3), life: 0.8 }));
      slide(r, k, "fur3", (i + 1) / 6, 120, spring2);
    }
    // One step back. With one eye closed.
    lands(r, z, k.x + 120 * s).then(() => {
      z.gx = -4 * s;
      r.fn("legs9", 700, () => { z.ph += 0.2; z.open = 4 + 15 * Math.abs(Math.sin(z.ph)); z.x += 1.5 * s; }, lin).then(() => { z.open = 10; });
    });
    k.sqV = 3;
    k.joy = true;
    yield r.w8(900);
    // And of course...
    const b = yield* fame(r, s, { k: 0.62, on: () => [k.x + 25 * s, k.y + 47] }),
      a2 = yield* fame(r, d);
    r.to({ gx: 6 * s, gy: 2, oL: 1.1, oR: 1.1 });
    yield r.w8(1000);
    // They look at each other. One nods to somebody with taste.
    k.d = Math.sign(r.m.x - k.x) || 1;
    k.sees = [r.m.x, r.fl + 60];
    yield r.w8(300);
    nods(r);
    k.sqV = -1.6;
    yield r.w8(400);
    glad(r, { gx: 4 * s });
    k.sqV = 2;
    r.burst("heart", 2, (i) => off(r, k, i * 14 - 7, 74, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    z.brow = -0.7;
    yield* snip(r, z, 2, 90);
    yield r.w8(700);
    famous(r, b);
    famous(r, a2);
    k.sits = 99;
    k.leave(r);
    yield* hoods(r, h);
  },
  // One snip too many.
  *samurai(r, d, z, c, p, h) {
    const o = r.hairdo;
    r.to({ gx: 0, oL: 0.8, oR: 0.8 });
    // Is the left a little longer than the right?
    z.brow = 0.8;
    for (const s of [d, -d]) {
      yield slide(r, z, "rot", 14 * s, 160);
      yield r.w8(200);
    }
    slide(r, z, "rot", 0, 160);
    yield* hopsTo(r, z, -d, 420);
    yield* snips6(r, z, -d, d > 0 ? "left" : "right", 1, 1, 2, 60);
    // Now the right is.
    yield* hopsTo(r, z, d, 380, 1);
    yield* snips6(r, z, d, d > 0 ? "right" : "left", 1, 1, 2, 55);
    yield* hopsTo(r, z, -d, 330, -1);
    yield* snips6(r, z, -d, "over2", 1, 1, 3, 45);
    r.to({ oL: 1.3, oR: 1.3, gy: -6 });
    // And in the middle it goes on, and on.
    r.fn("above", 700, (q) => {
      z.x = r.m.x + (mix(-60, 60, q) + 6) * d;
      z.up = r.m.y + 62 + Math.sin(q * 40) * 4;
      z.rot = mix(60, 120, q) * d;
    }, lin);
    for (let i = 0; i < 5; i++) {
      slide(r, z, "open", 22, 60, out);
      yield r.w8(70);
      slide(r, z, "open", 2, 50, inn);
      S.pat();
      clippings(r, 5, 22);
      if (o) slide(r, o, "knot", (i + 1) / 5, 120);
      yield r.w8(70);
    }
    z.brow = 0;
    lands(r, z, c.x + 104 * d);
    yield r.w8(400);
    z.eye = 1.5;
    z.gx = -4 * d;
    z.brow = -0.8;
    // It feels up there. It goes on feeling for a while.
    r.to({ [d > 0 ? "ax" : "ex"]: 10 * d, [d > 0 ? "ay" : "ey"]: -14, gy: -7, oL: 1.4, oR: 1.4, c: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: -2 });
      r.hat.vx = i % 2 ? 90 : -90;
      yield r.w8(200);
    }
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, gx: 6 * d, brow: 0.8, oL: 0.8, oR: 0.8 });
    yield r.w8(700);
    // The one who has been waiting outside comes in anyway.
    const s = -d,
      a = yield* fame(r, s, { said: 0 });
    r.to({ gx: 6 * s, brow: 0.5 });
    yield r.w8(900);
    // It looks more closely. That is not what is written there.
    slide(r, a, "droops", 1, 500);
    r.fx("ask", { x: 60 + 70 * s, y: 30 - r.m.y, vy: -14, s: 1.1, life: 1 });
    yield r.w8(900);
    famous(r, a);
    yield r.w8(300);
    // But wait. With that on its head one is somebody else.
    r.to({ gx: 0, gy: 0, brow: 0.2, oL: 0.6, oR: 1 });
    yield r.w8(500);
    r.jump(150);
    r.tw("y", 0, 280);
    yield r.tw("x", clamp(r.m.x - 74 * d, r.lo, r.hi), 300);
    r.kick({ sy: -4 });
    r.to({ sy: 0.88, ex: d > 0 ? 34 : 0, ey: d > 0 ? 8 : 0, ax: d > 0 ? 0 : -34, ay: d > 0 ? 0 : 8, b: 6 * d, brow: 0.8, oL: 0.8, oR: 0.8, gx: 6 * d }, 1.6);
    r.hat.vx = 160 * d;
    S.glide();
    yield r.w8(420);
    r.to({ sy: 1.1, ex: d > 0 ? 12 : 0, ey: d > 0 ? -18 : 0, ax: d > 0 ? 0 : -12, ay: d > 0 ? 0 : -18, b: -5 * d, brow: 0.5 }, 1.5);
    yield r.w8(500);
    r.to({ sy: 0.86, b: 17, ex: 0, ey: 0, ax: 0, ay: 0, oL: 0, oR: 0, brow: 0 });
    z.brow = 0;
    slide(r, z, "rot", -18 * d, 300).then(() => slide(r, z, "rot", 0, 300));
    yield r.w8(700);
    glad(r, { b: 0, sy: 1.04 });
    r.burst("petal2", 7, () => ({ x: rnd(-10, 130), y: -10, vx: rnd(-20, 20), vy: rnd(20, 50), sway: 9, rot: rnd(0, 360), s: 1, life: 1.8 }));
    yield r.w8(1100);
    yield* hoods(r, h);
  },
};
CLIPS.fade = function* (r) {
  const d = yield* stage(r, 280),
    x = clamp(r.m.x + 78 * d, 60, r.U - 60),
    p = put(r, clamp(x + 160 * d, 24, r.U - 24), r.base, [16, 4, 16, 110], drawPole, { back: true }),
    c = put(r, x, r.base, [48, 4, 48, 76], drawBarberChair, { d, back: true });
  grows(r, p, 340);
  yield grows(r, c, 380);
  r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
  const far = Math.abs(edgeOf(r, d) - x) > 620,
    z = enter(r, new Scissors(r, far ? clamp(x + 400 * d, 60, r.U - 60) : d > 0 ? r.U - 50 : 50));
  z.gx = -5 * d;
  z.lid = 0;
  yield* stalk(r, z, x + 104 * d, 190);
  // The next one, please.
  yield* snip(r, z, 2, 100);
  r.to({ gx: -7 * d, oL: 0.6, oR: 0.6 });
  yield r.w8(330);
  r.to({ gx: 6 * d, oL: 0.9, oR: 0.9 });
  yield r.w8(260);
  // Other customers sit down. A ninja arrives.
  r.kick({ sy: -5 });
  yield r.w8(100);
  const x0 = r.m.x;
  r.ground(null);
  S.glide();
  yield r.fn("flip3", 520, (q) => {
    r.m.x = mix(x0, x, q);
    r.m.y = mix(0, SEAT, q) + 4 * 58 * q * (1 - q);
    r.m.spin = 360 * d * ease(q);
  }, lin);
  r.m.spin = 0;
  r.kick({ sy: -5 });
  S.land(0.5);
  c.sqV = -2;
  r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, brow: 0.4 });
  yield r.w8(400);
  r.to({ brow: 0 });
  const h = yield* unhoods(r, d, [p.x, r.base + 108]);
  h.back = false;
  // They have seen many things.
  z.eye = 1.5;
  z.lid = 0;
  z.gy = -4;
  slide(r, z, "x", z.x + 14 * d, 200, out);
  yield r.w8(700);
  z.eye = 1;
  z.gy = -2;
  z.brow = 0.9;
  yield* snip(r, z, 1, 160);
  r.to({ bl: 0, gx: 0, gy: 0, oL: 0.8, oR: 0.8, c: 0.3 });
  // One side.
  yield* hopsTo(r, z, d);
  yield* snips6(r, z, d, d > 0 ? "right" : "left", 0, 0.6, 3, 80);
  // Over the top of it, and the other side.
  r.to({ gy: -5 });
  yield* hopsTo(r, z, -d, 460, 1);
  yield* snips6(r, z, -d, d > 0 ? "left" : "right", 0, 0.6, 3, 70);
  r.to({ gy: 0, gx: 4 * d });
  yield* hopsTo(r, z, d, 420, -1);
  yield* snips6(r, z, d, "over2", 0, 1, 4, 60);
  yield* snips6(r, z, d, d > 0 ? "right" : "left", 0.6, 1, 2, 60);
  yield* hopsTo(r, z, -d, 420, 1);
  yield* snips6(r, z, -d, d > 0 ? "left" : "right", 0.6, 1, 3, 60);
  lands(r, z, x - 100 * d).then(() => { z.gx = 4 * d; });
  yield r.w8(420);
  // One more. No. Yes. That one.
  z.gx = 4 * d;
  z.brow = 0.7;
  r.to({ gx: -5 * d, gy: 1 });
  yield r.w8(400);
  yield* snip(r, z, 1, 130);
  clippings(r, 1, 50, -d);
  z.brow = -0.6;
  yield r.w8(260);
  // They go round it once.
  yield* hopsTo(r, z, d, 440);
  yield lands(r, z, x + 104 * d);
  z.gx = -4 * d;
  z.brow = -0.4;
  r.burst("puff", 3, (i) => ({ x: 60 + 70 * d, y: 60 - r.m.y, vx: -(80 + i * 30) * d, vy: (i - 1) * 18, s: 0.7, grow: 0.6, life: 0.6 }));
  clippings(r, 6, 40);
  r.kick({ sy: 2 });
  r.to({ gx: 0, oL: 0.1, oR: 0.1 });
  yield r.w8(420);
  r.to({ oL: 1, oR: 1, c: 0 });
  yield r.w8(200);
  yield* ends(r, "fade", d, z, c, p, h);
  if (r.m.y) {
    r.jump(120);
    r.tw("y", 0, 240);
    yield r.tw("x", clamp(r.m.x - 40 * d, r.lo, r.hi), 280);
  }
  r.hairdo = null;
  z.brow = 0;
  z.leave(r);
  p.leave(r);
  c.leave(r);
  if (!h.gone) h.leave(r);
  rest(r);
};
