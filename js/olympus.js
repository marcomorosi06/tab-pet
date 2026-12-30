// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as the father of the gods. Everybody looks up to it. Most of them because it has borrowed something from them.

// Out of its sleeve, and hot. charge: how much is in it.
function drawBolt(g, a) {
  const c = a.charge;
  if (c > 0.05) g.glow("", 0, 0, 52 * c, "#ffe37c", 0.55 * c * (0.85 + 0.15 * Math.sin(a.age * 41)));
  solid(g, "M9 -33L-13 3H-2L-9 33L14 -8H3L15 -33Z", c > 0.05 ? "#ffe37c" : "#cfd3e2", 3, 0.95);
  g.path("M7 -28L-6 -1", "", WH, 2, 0.9);
  if (c > 0.3 && Math.sin(a.age * 37) > 0.2) {
    const q = a.age * 60;
    g.path(`M${f1(12 + Math.sin(q) * 4)} -20l7 -4l-2 6l7 -2M${f1(-12 + Math.cos(q) * 4)} 14l-7 4l2 -6l-7 2`, "", "#fff6c9", 1.6, 1);
  }
}
const bolt2 = (r, x, y, more) => put(r, x, y, [40, 40, 40, 40], drawBolt, Object.assign({ charge: 1, glow: 0.5, tone: "#ffe37c", far: 190, low: 30 }, more));
// It is there at once, and at once it is over. from, to: [x, y] on the screen.
function drawStrike(g, a) {
  const k = clamp(1 - a.age / a.lasts, 0, 1);
  g.glow("", a.to2[0], a.to2[1], 90 * k, "#fff0b0", 0.8 * k);
  for (const [w, c] of [[9, "#ffe37c"], [4, "#ffffff"]]) g.path(a.way, "", c, w * (0.4 + 0.6 * k), k);
}
function strikes(r, from, to) {
  const x = to[0] - from[0],
    y = -(to[1] - from[1]),
    n = 6;
  let way = "M0 0";
  for (let i = 1; i <= n; i++) {
    const p = i / n,
      o = i < n ? (i % 2 ? 1 : -1) * rnd(7, 16) : 0,
      l = Math.hypot(x, y) || 1;
    way += `L${f1(x * p + (o * -y) / l)} ${f1(y * p + (o * x) / l)}`;
  }
  S.crush();
  r.fx("flash", { x: 60 + to[0] - r.m.x, y: 110 - to[1] - r.oy(), s: 1, grow: 5, life: 0.25 });
  const all = Math.hypot(x, y) + 40;
  const a = put(r, from[0], from[1], [all, all, all, all], drawStrike, { way, to2: [x, y], lasts: 0.34, sudden: true, glow: 1, tone: "#fff0b0", far: 260 });
  r.later(340, () => { a.gone = true; });
  return a;
}
// face: it has one. grey: how bad the weather is. wide: half of it.
function drawCloudy(g, a) {
  const w = a.wide,
    t = a.age,
    col = tone("#f4f7ff", "#8d97b5", a.grey),
    rim = tone("#8fa2d8", "#565f7e", a.grey),
    list = [[-0.72, -9, 0.34], [-0.36, -17, 0.42], [0.06, -21, 0.48], [0.46, -15, 0.42], [0.78, -8, 0.32], [-0.1, -7, 0.5], [0.4, -6, 0.44], [-0.5, -5, 0.4]].map(([x, y, s], i) => [x * w, y * (w / 46), s * w * (0.62 + 0.03 * Math.sin(t * 1.5 + i * 1.7))]);
  for (const [x, y, s] of list) g.oval(x, y, s, s * 0.86, col, rim, 3, 1);
  for (const [x, y, s] of list) g.oval(x, y, s, s * 0.86, col, "", 0, 1);
  g.path(`M${f1(-w * 0.5)} ${f1(-w * 0.42)}Q${f1(-w * 0.3)} ${f1(-w * 0.6)} ${f1(-w * 0.1)} ${f1(-w * 0.52)}`, "", WH, 3, 0.8 * (1 - a.grey * 0.7));
  if (a.face) {
    peep(g, [[-6 + a.hx, -13], [7 + a.hx, -13]], 2.3, 3.2, { lid: a.lid, joy: a.joy });
    if (a.face > 1) g.path("M-12 -20l8 3M13 -20l-8 3", "", INK, 1.8, 0.9);
  }
}
function cloudy(r, x, y, more) {
  return put(r, x, y, [52, 14, 52, 50], drawCloudy, Object.assign({ wide: 46, grey: 0, face: 0, hx: 0, lid: 1, joy: false }, more));
}
const pours2 = (r, c, n = 2) => r.burst("drop", n, () => off(r, c, rnd(-c.wide * 0.7, c.wide * 0.7), -4, { vx: 0, vy: rnd(60, 120), g: 420, s: rnd(0.6, 0.9), life: 0.6 }));
// All of its hair goes its own way.
function frizzed(r, ms = 500) {
  r.tw("beard", 2.3, 140, spring2);
  r.later(ms, () => r.tw("beard", 1, 600, spring2));
  r.hat.vy = -190;
  r.kick({ ear: 14, sy: 4, lx: -80, rx: 80 });
  r.burst("spark", 10, () => ({ x: rnd(20, 100), y: rnd(20, 104), vx: rnd(-170, 170), vy: rnd(-170, 80), s: rnd(0.7, 1.2), life: rnd(0.25, 0.5) }));
}

// ---- with the bolt one can do anything ----

ENDS.bolt = {
  // Even breakfast.
  *toast(r, d, b) {
    const m = mouse(r, edgeOf(r, d), r.base, {
      d: -d, sits: 99, done: 0,
      holds: (g, a) => {
        g.path("M0 0L16 -9", "", "#8f6440", 2, 1);
        g.move(24, -15);
        g.turn(20, 0, 0);
        solid(g, "M-9 9V-3C-14 -6 -10 -13 0 -13C10 -13 14 -6 9 -3V9Z", tone("#f8e7c2", "#b9772f", a.done), 2.2, 0.9);
        g.path("M-6 6V-3C-9 -5 -6 -9 0 -9C6 -9 9 -5 6 -3V6Z", tone("#fdf4dd", "#d99a4a", a.done), "", 0, 1);
      },
    });
    r.to({ gx: 6 * d, brow: 0, oL: 1.1, oR: 1.1 });
    yield slide(r, m, "x", r.m.x + 128 * d, clamp(Math.abs(m.x - r.m.x) * 4, 1100, 2300), glide);
    yield r.w8(200);
    // It holds something up, and looks at it from below. Please?
    m.sees = [r.m.x, r.fl + 120];
    m.sqV = 2;
    r.fx("ask", off(r, m, 0, 40, { vy: -14, s: 0.8, life: 0.8 }));
    r.to({ oL: 0.6, oR: 1.2, b: 5 * d });
    yield r.w8(700);
    // The most powerful thing between heaven and earth.
    r.to({ b: -9 * d, brow: 0.7, oL: 0.8, oR: 0.8, ex: -6 * d, ey: -14, ear: 1.4 });
    yield r.w8(420);
    r.to({ b: 10 * d, ex: 26 * d, ey: 2 }, 1.8);
    yield r.w8(110);
    strikes(r, [b.x, b.y], [m.x + 42 * m.d, r.base + 32]);
    b.charge = 0.35;
    m.done = 0.95;
    m.shake = 4;
    m.sqV = -3;
    r.burst("puff", 3, () => off(r, m, 42 * m.d, 34, { vx: rnd(-20, 20), vy: -26, s: 0.7, grow: 0.6, life: 0.8 }));
    r.to({ brow: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(520);
    // Golden brown. From both sides.
    m.joy = true;
    r.to({ b: 0, ex: 0, ey: 0 });
    glad(r, { gx: 5 * d });
    for (let i = 0; i < 3; i++) {
      m.sqV = -1.6;
      S.crush();
      r.burst("crumb", 2, () => off(r, m, 40 * m.d, 32, { vx: rnd(-50, 50), vy: rnd(-90, -30), g: 480, s: 0.7, life: 0.5 }));
      yield r.w8(230);
    }
    // Word gets round. That is always so.
    const more = [mouse, cat, pup].map((f, i) => f(r, edgeOf(r, d) + (i * 44) * d, r.base, { d: -d, sits: 0.2, legs: 900 }));
    slide(r, m, "x", r.m.x - 60 * d, 700);
    more.forEach((q, i) => slide(r, q, "x", r.m.x + (104 + i * 58) * d, clamp(Math.abs(q.x - r.m.x) * 2.6, 900, 1800), glide));
    r.to({ gx: 7 * d, oL: 1.4, oR: 1.4, c: 0.4 });
    yield* until(r, () => Math.abs(more[2].x - r.m.x - 220 * d) < 6, 2000);
    yield r.w8(200);
    more.forEach((q, i) => {
      const t = put(r, q.x, q.y + [34, 82, 84][i], [14, 14, 14, 14], (g) => solid(g, "M-9 9V-3C-14 -6 -10 -13 0 -13C10 -13 14 -6 9 -3V9Z", "#f8e7c2", 2.2, 0.9), { k: 0.1 });
      grows(r, t, 220);
      q.toast2 = t;
      t.move = (a) => {
        a.x = q.x;
        a.gone = q.gone;
      };
    });
    r.to({ oL: 0.5, oR: 0.5, gx: 0, c: 0.4 });
    yield r.w8(900);
    for (const q of more) q.leave(r);
    glad(r);
    yield r.w8(300);
  },
  // It has rubbed too much of it.
  *static2(r, d, b) {
    const k = cat(r, edgeOf(r, d), r.base, { d: -d });
    b.charge = 0.2;
    r.to({ gx: 5 * d, brow: 0, oL: 0.7, oR: 0.7 });
    for (let i = 0; i < 2; i++) {
      b.charge = 0.7;
      yield r.w8(80);
      b.charge = 0.1;
      b.shake = 2;
      S.pat();
      yield r.w8(260);
    }
    r.to({ gx: 6 * d, oL: 1, oR: 1 });
    yield slide(r, k, "x", r.m.x + 74 * d, clamp(Math.abs(k.x - r.m.x) * 3, 900, 2000), glide);
    // A cat is the oldest power station in the world.
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 24, b: 8 * d, gx: 6 * d, gy: 3 });
    k.joy = true;
    for (let i = 0; i < 8; i++) {
      r.kick(d > 0 ? { ex: i % 2 ? 120 : -120 } : { ax: i % 2 ? 120 : -120 });
      k.sqV = i % 2 ? -1.4 : 1.4;
      k.shake = 1;
      r.fx("spark", off(r, k, rnd(-20, 20), rnd(40, 66), { vx: rnd(-80, 80), vy: rnd(-90, 10), s: 0.8, life: 0.3 }));
      b.charge = 0.2 + i * 0.12;
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.2, oR: 1.2 });
    k.joy = false;
    // Every hair of it.
    const base = k.draw;
    k.fluffed = 0;
    k.like = drawCat;
    k.draw = (g, a, q) => {
      if (a.fluffed > 0.05) {
        let s = "";
        for (let i = 0; i < 22; i++) {
          const w = (i / 22) * 6.283,
            l = (8 + (i % 3) * 3) * a.fluffed;
          s += `M${f1(Math.cos(w) * 22 - 4)} ${f1(-31 + Math.sin(w) * 21)}L${f1(Math.cos(w) * (22 + l) - 4)} ${f1(-31 + Math.sin(w) * (21 + l))}`;
        }
        g.path(s, "", "#c98a4b", 2, 0.95);
      }
      base(g, a, q);
    };
    slide(r, k, "fluffed", 1, 200, spring2);
    k.shake = 4;
    startles(k);
    yield r.w8(500);
    r.to({ gx: 0, gy: 0, oL: 1.5, oR: 1.5 });
    yield r.w8(300);
    // Then it touches the thing with its corner.
    r.to({ ex: 8, ey: -10, ear: 1.3 });
    yield r.w8(200);
    b.gone = true;
    r.fx("flash", { x: 90, y: 20, s: 1, grow: 6, life: 0.3 });
    S.crush();
    r.squeeze = true;
    frizzed(r, 2600);
    r.tw("soot", 0.6, 120);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 120 : -120, ex: rnd(-120, 120), ey: rnd(-120, 120) });
      yield r.w8(90);
    }
    r.squeeze = false;
    r.to({ ex: 0, ey: 0, oL: 1.4, oR: 1.4, ear: 1.4, c: 0.5 });
    r.burst("puff", 4, (i) => ({ x: 30 + i * 20, y: 30, vx: rnd(-20, 20), vy: -30, s: 0.9, grow: 0.6, life: 0.9 }));
    yield r.w8(700);
    // They have the same hairdresser now.
    r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
    k.sees = [r.m.x, r.fl + 60];
    yield r.w8(700);
    slide(r, k, "fluffed", 0, 900);
    k.joy = true;
    r.tw("soot", 0, 900);
    glad(r, { gx: 4 * d });
    yield r.w8(900);
  },
  // Whatever is thrown comes back, as long as there is a dog.
  *fetch2(r, d, b) {
    r.to({ b: -13 * d, ex: -10 * d, ey: -12, brow: 0.8, oL: 0.8, oR: 0.8, ear: 1.4, gx: 7 * d });
    yield r.w8(380);
    b.move = null;
    r.to({ b: 13 * d, ex: 30 * d, ey: 6 }, 1.8);
    S.glide();
    b.vr = 760 * d;
    yield arc(r, b, d > 0 ? r.U + 90 : -90, r.fl + 90, 60, 700);
    b.vr = 0;
    r.to({ b: 0, ex: 0, ey: 0, brow: 0, oL: 1.1, oR: 1.1 });
    // One, two, three...
    yield r.w8(500);
    r.fx("flash", { x: 60 + clamp((d > 0 ? r.U : 0) - r.m.x, -400, 400), y: 60, s: 1.2, grow: 8, life: 0.4 });
    S.land(0.8);
    r.kick({ ear: 9 });
    yield r.w8(300);
    glad(r, { gx: 4 * d, sy: 1.05 });
    yield r.w8(400);
    // ...and somebody brings it back.
    const p = pup(r, edgeOf(r, d), r.base, { d: -d, glad: 1, legs: 700, flees: 300 }),
      base = p.draw;
    p.like = drawPup;
    p.draw = (g, a, q) => {
      let s = "";
      for (let i = 0; i < 20; i++) {
        const w = (i / 20) * 6.283,
          l = 9 + (i % 3) * 4;
        s += `M${f1(Math.cos(w) * 23)} ${f1(-29 + Math.sin(w) * 12)}L${f1(Math.cos(w) * (23 + l))} ${f1(-29 + Math.sin(w) * (12 + l))}`;
      }
      g.path(s, "", "#94806a", 2, 0.95);
      base(g, a, q);
    };
    b.gone = false;
    if (!r.actors.includes(b)) enter(r, b);
    b.move = (a) => {
      const [x, y] = headOf(p);
      a.x = p.x + (x + 14) * p.f;
      a.y = p.y + y - 12;
      a.rot = 78 * p.f;
      a.gone = p.gone;
    };
    r.to({ gx: 7 * d, oL: 1.5, oR: 1.5, c: 0.4 });
    yield slide(r, p, "x", r.m.x + 84 * d, clamp(Math.abs(p.x - r.m.x) * 2, 700, 1600));
    for (let i = 0; i < 4; i++) {
      p.sqV = i % 2 ? 2 : -2;
      r.fx("spark", off(r, p, rnd(-20, 20), rnd(20, 50), { vx: rnd(-80, 80), vy: rnd(-90, 10), s: 0.8, life: 0.3 }));
      S.pat();
      yield r.w8(170);
    }
    // Good dog. It means well.
    r.to({ oL: 0.8, oR: 0.8, b: 7 * d, [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 26, gy: 4 });
    yield r.w8(330);
    b.move = null;
    b.gone = true;
    r.fx("flash", { x: 60 + 40 * d, y: 60, s: 1, grow: 5, life: 0.3 });
    S.crush();
    frizzed(r, 1800);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -6 * d, oL: 1.6, oR: 1.6, gy: 0 });
    yield r.w8(600);
    p.sits = 0;
    r.fx("heart", off(r, p, 0, 80, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(400);
    glad(r, { gx: 5 * d, b: 5 * d, [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 20 });
    for (let i = 0; i < 4; i++) {
      r.kick(d > 0 ? { ey: i % 2 ? -80 : 80 } : { ay: i % 2 ? -80 : 80 });
      p.sqV = i % 2 ? -1.4 : 1;
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(400);
  },
};
CLIPS.bolt = function* (r) {
  const d = yield* stage(r, 330);
  // The weather is in a bad mood, and it is the weather.
  const up = Math.min(r.fl + 178, r.Hh - 20),
    c = cloudy(r, r.m.x + 20 * d, up, { grey: 0.2, k: 0.1 });
  grows(r, c, 420);
  slide(r, c, "grey", 0.9, 900);
  r.to({ gy: -6, brow: 0.5, oL: 0.9, oR: 0.9, sy: 1.04 });
  yield r.w8(600);
  for (let i = 0; i < 2; i++) {
    r.fx("flash", off(r, c, rnd(-20, 20), 0, { s: 0.8, grow: 4, life: 0.2 }));
    S.pat();
    yield r.w8(170);
  }
  r.to({ ex: 6 * d, ey: -18, ear: 1.4, b: -4 * d }, 1.3);
  yield r.w8(260);
  // One of those, please.
  const b = bolt2(r, c.x, up - 6, { k: 0.2 });
  slide(r, b, "k", 1, 200, spring2);
  const [tx, ty] = tipOf(r);
  yield arc(r, b, tx, ty + 14, -6, 240, inn);
  S.crush();
  r.kick({ sy: 3, ear: 8 });
  b.move = (a) => {
    const [x, y] = tipOf(r);
    a.x = x;
    a.y = y + 16;
    a.rot = Math.sin(a.age * 33) * 3;
  };
  r.burst("spark", 7, () => ({ x: 96 + rnd(-8, 8), y: 0 + rnd(-8, 8), vx: rnd(-150, 150), vy: rnd(-150, 60), s: rnd(0.7, 1.1), life: rnd(0.25, 0.45) }));
  c.leave(r);
  yield r.w8(500);
  r.to({ sy: 1.12, b: 0, brow: 0.8 });
  r.hat.vy = -60;
  yield r.w8(500);
  yield* ends(r, "bolt", d, b);
  if (!b.gone) b.leave(r);
  rest(r);
};

// ---- a chair of cloud ----

// Tab sits on something that floats: both go together. high: how far above the floor.
function rides2(r, c) {
  r.ground(null);
  const y0 = r.m.y;
  c.move = (a) => {
    a.x = r.m.x;
    a.y = r.base + r.m.y - 17 + Math.sin(a.age * 2) * 1.2;
  };
  return y0;
}
// Wool. It has legs, and it does not mind. asleep: they are not to be seen.
function drawSheep(g, a) {
  const w = a.walk,
    n = a.legs2;
  if (n > 0.02)
    for (const [x, i] of [[-17, 1], [15, 3], [-11, 0], [21, 2]]) {
      const [u, v] = footAt(a.phase + i * 0.25, 13 * w, 5 * w);
      g.path(`M${x} -14L${f1(x + u)} ${f1(-1 - v)}`, "", i % 2 ? "#2c2a3a" : "#3b3a50", 5, n);
    }
  g.save();
  g.move(0, -bounces(a, 2) - 12 * n);
  drawCloudy(g, Object.assign(a.puff2, { age: a.age }));
  if (n > 0.02) {
    g.save();
    g.move(40 + a.hx * 0.6, -20 + (1 - n) * 14 - a.hy * 0.5);
    g.fade(veil * n);
    solid(g, "M-8 -9C-2 -14 9 -11 12 -3C14 4 10 11 3 11C-5 11 -10 4 -8 -9Z", "#3b3a50", 2, 0.9);
    solid(g, "M-7 -7C-15 -10 -19 -4 -17 -1C-12 1 -9 -1 -6 -3Z", "#3b3a50", 1, 0.9);
    for (const x of [1, 8]) {
      g.oval(x, -2, 2.6, 3 * Math.max(0.1, a.lid), WH, "", 0, 1);
      if (a.lid > 0.3) g.oval(x + 0.7, -1.6, 1.2, 1.7, INK, "", 0, 1);
    }
    g.path(`M2 6Q${f1(6 + Math.sin(a.age * 5) * 1.6)} 8 9 5`, "", "#8d8aa8", 1.3, 1);
    g.oval(-3, -11, 6, 4.4, "#f4f7ff", "#8fa2d8", 1.2, 1);
    g.fade(veil);
    g.restore();
  }
  g.restore();
}
ENDS.throne = {
  // It has a cold. So has the weather.
  *rain2(r, d, c) {
    r.to({ gx: 5 * d, oL: 0.8, oR: 0.8, gy: 0 });
    yield r.w8(500);
    slide(r, c, "grey", 1, 900);
    c.face = 1;
    c.lid = 0.6;
    r.to({ gy: 6, oL: 1.1, oR: 1.1 });
    for (let i = 0; i < 4; i++) {
      c.shake = 2;
      yield r.w8(190);
    }
    c.face = 2;
    r.kick({ ear: 7 });
    // Out it comes. All of it.
    for (let i = 0; i < 18; i++) {
      pours2(r, c, 3);
      slide(r, c, "wide", 46 - i * 2, 90);
      r.tw("y", Math.max(0, r.m.y - 1.6), 80, lin);
      if (i % 4 === 0) S.pat();
      if (i === 6) r.to({ gy: 7, oL: 1.4, oR: 1.4, lx: -4, rx: 4 });
      if (i === 12) r.to({ sy: 0.94, gy: 7, ear: 0.2 });
      yield r.w8(80);
    }
    c.face = 1;
    c.joy = true;
    c.move = null;
    slide(r, c, "k", 0.35, 200);
    // That was the chair.
    r.to({ gx: 0, gy: 0, oL: 0.5, oR: 0.5 });
    yield r.w8(400);
    const w = put(r, r.m.x, r.base, [70, 4, 70, 14], (g, a) => {
      g.oval(0, -2, 58 * a.kx2, 5, "#7fc4f0", "#4a7fc4", 1.2, 0.93);
      g.oval(-14, -3.4, 20 * a.kx2, 1.4, WH, "", 0, 0.7);
    }, { kx2: 0.6 });
    r.to({ oL: 1.6, oR: 1.6 });
    yield r.tw("y", 0, 260, inn);
    slide(r, w, "kx2", 1, 160);
    S.land(0.9);
    r.kick({ sy: -6 });
    wetSplash(r, r.m.x - 20, r.fl + 6, 9, 1);
    wetSplash(r, r.m.x + 20, r.fl + 6, 9, 1);
    r.tw("wet", 0.7, 200);
    r.to({ sy: 0.9, oL: 0.6, oR: 0.6, c: 0.5 });
    yield r.w8(700);
    // What is left of it comes back and says that it is sorry.
    slide(r, c, "grey", 0, 400);
    yield arc(r, c, r.m.x + 50 * d, r.fl + 70, 10, 600);
    c.joy = false;
    c.face = 1;
    c.lid = 1;
    r.to({ gx: 6 * d, gy: -1, sy: 1 });
    for (let i = 0; i < 3; i++) {
      slide(r, c, "x", r.m.x + (i % 2 ? 50 : 42) * d, 170);
      yield r.w8(180);
    }
    c.joy = true;
    glad(r, { gx: 5 * d });
    r.fx("heart", off(r, c, 0, 26, { vy: -22, sway: 5, s: 0.8, life: 1.2 }));
    r.tw("wet", 0, 900);
    yield r.w8(900);
    w.leave(r);
  },
  // It has been lying on somebody.
  *sheep(r, d, c) {
    const s = beast(r, r.m.x, c.y, [60, 6, 70, 70], drawSheep, { d, legs2: 0, puff2: { wide: 46, grey: 0, face: 0, hx: 0, lid: 1, joy: false }, stride: 24, sits: 99, flees: 120, legs: 260 });
    c.gone = true;
    c.sudden = true;
    s.sudden = true;
    s.move = (a) => {
      a.x = r.m.x;
      a.y = r.base + mix(r.m.y - 17, 0, a.legs2);
    };
    s.walksItself = true;
    yield r.w8(400);
    // It has a head now.
    r.tw("y", 31, 600, ease);
    slide(r, s, "legs2", 1, 600);
    r.to({ gx: 6 * d, gy: 3, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    s.hx = -3;
    s.sees = [r.m.x - 60 * d, r.fl + 90];
    s.sqV = 2;
    r.fx("note", off(r, s, 50 * d, 40, { vx: 40 * d, vy: -16, sway: 4, s: 0.9, life: 0.9 }));
    S.pat();
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3 });
    yield r.w8(600);
    s.sees = null;
    // It has somewhere to be.
    const goes2 = function* (way, far, ms) {
      s.d = way;
      const x = clamp(r.m.x + far * way, r.lo + 20, r.hi - 20);
      r.to({ b: -7 * way, gx: 6 * way });
      yield r.tw("x", x, Math.max(ms, (Math.abs(x - r.m.x) / 200) * 1000), ease);
      r.to({ b: 4 * way });
    };
    yield* goes2(d, 190, 1700);
    s.sees = [s.x + 60 * d, r.base];
    r.to({ gx: 0, oL: 0.7, oR: 0.7, b: 0 });
    // Grass. One always finds some.
    for (let i = 0; i < 3; i++) {
      s.sqV = -1.6;
      S.crush();
      r.fx("crumb", off(r, s, 56 * d, 6, { vx: 20 * d, vy: -40, g: 300, col: "#7fb24f", s: 1, life: 0.5 }));
      yield r.w8(260);
    }
    glad(r);
    s.sees = null;
    yield* goes2(-d, 150, 1400);
    r.fx("heart", off(r, s, 40 * -d, 50, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    // This is where it gets off.
    r.to({ sy: 0.86, b: 0, gx: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(200);
    s.move = null;
    s.y = r.base;
    const x1 = clamp(r.m.x + 84 * d, r.lo, r.hi) === r.m.x ? r.m.x - 84 * d : clamp(r.m.x + 84 * d, r.lo, r.hi);
    yield r.fn("path", 420, ((x0, y0) => (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = mix(y0, 0, p) + Math.sin(p * Math.PI) * 40;
    })(r.m.x, r.m.y), lin);
    r.m.y = 0;
    S.land(0.6);
    r.kick({ sy: -4 });
    glad(r, { gx: clamp((s.x - r.m.x) / 14, -6, 6), sy: 1 });
    yield r.w8(600);
  },
  // Up here nobody has the right of way.
  *sails(r, d, c) {
    const s = (r.hi - r.m.x) * (d > 0 ? 1 : 0) + (r.m.x - r.lo) * (d < 0 ? 1 : 0) > 200 ? d : -d,
      x0 = r.m.x;
    c.face = 1;
    r.to({ b: 7 * s, gx: 6 * s, oL: 1.1, oR: 1.1 });
    r.fx("dash", { x: 60 - 50 * s, y: 96, vx: -90 * s, vy: 0, s: 1, life: 0.3 });
    c.d = s;
    const top = clamp(Math.min(r.Hh - r.fl - 130, 120), 46, 120);
    const steers = function* (x, y, ms) {
      const w = Math.sign(x - r.m.x) || 1;
      c.hx = 2.4 * w;
      r.to({ b: 8 * w, gx: 6 * w });
      r.tw("y", y, ms, ease);
      yield r.tw("x", clamp(x, r.lo, r.hi), Math.max(ms, (Math.abs(clamp(x, r.lo, r.hi) - r.m.x) / 330) * 1000), ease);
    };
    yield* steers(x0 + 170 * s, top, 1200);
    glad(r, { gx: 5 * s });
    // Somebody is waiting there. For a tram, or for this.
    const k = bird(r, clamp(r.m.x - 10 * s, 40, r.U - 40), r.fl + 260, ["#aab2c8", "#8d97b5", "#5f6888", "#e9993f", "#dfe4f0"], { d: -s, fly: true, k: 0.9 });
    k.move = null;
    yield arc(r, k, r.m.x - 44 * s, r.base + r.m.y + 6, 0, 700, out);
    k.fly = false;
    k.move = (a) => {
      a.x = r.m.x - 46 * s;
      a.y = r.base + r.m.y + 4 + Math.sin(c.age * 2) * 1.2;
    };
    r.to({ gx: -6 * s, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    r.to({ sy: 1.05 });
    yield* steers(x0 - 60 * s, top * 0.7, 1500);
    // Hands off the wheel. Look, no corners.
    r.to({ ex: 6, ey: -18, ax: -6, ay: -12, ear: 1.4, oL: 0, oR: 0, c: -1, sy: 1.08 });
    r.tw("y", top, 700, ease);
    yield r.tw("turn", 1, 700, ease);
    r.m.turn = 0;
    r.burst("note", 2, (i) => ({ x: 30 + i * 60, y: 20, vx: rnd(-10, 10), vy: -26, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(400);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, sy: 1 });
    yield* steers(x0, 22, 1300);
    r.to({ b: 0, gx: 0 });
    k.move = null;
    k.fly = true;
    k.d = s;
    arc(r, k, edgeOf(r, s), r.fl + 260, 0, 1500, inn).then(() => { k.gone = true; });
    yield r.w8(350);
    c.face = 0;
  },
};
CLIPS.throne = function* (r) {
  const d = yield* stage(r, 260);
  // A god does not sit on the floor.
  r.to({ gy: 6, oL: 0.6, oR: 0.6 });
  yield r.w8(400);
  r.to({ gy: -6, ey: -14, ear: 1.3, ex: 4, oL: 1, oR: 1 });
  yield r.w8(200);
  const c = cloudy(r, r.m.x + 170 * d, Math.min(r.fl + 150, r.Hh - 30), { k: 0.1 });
  grows(r, c, 300);
  yield r.w8(250);
  r.to({ ex: 0, ey: 0, gx: 6 * d });
  yield arc(r, c, r.m.x + 96 * d, r.base + 8, -20, 700, ease);
  c.sqV = -2;
  // Is it soft?
  r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 36, b: 8 * d, gy: 4 });
  for (let i = 0; i < 2; i++) {
    yield r.w8(200);
    c.sqV = -2.4;
    r.kick(d > 0 ? { ey: 60 } : { ay: 60 });
    r.burst("puff", 2, () => off(r, c, rnd(-20, 20), 20, { vx: rnd(-20, 20), vy: -16, s: 0.6, grow: 0.5, life: 0.6 }));
  }
  yield r.w8(230);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -4 * d, sy: 0.84, gy: 0 });
  yield r.w8(180);
  r.ground(null);
  r.to({ sy: 1.08 });
  yield r.fn("path", 460, ((x0) => (p) => {
    r.m.x = mix(x0, c.x, p);
    r.m.y = mix(0, 25, p) + Math.sin(p * Math.PI) * 44;
  })(r.m.x), lin);
  c.sqV = -3.6;
  r.kick({ sy: -4 });
  r.burst("puff", 5, (i) => off(r, c, (i - 2) * 18, 14, { vx: (i - 2) * 30, vy: -14, s: 0.8, grow: 0.5, life: 0.7 }));
  rides2(r, c);
  r.to({ sy: 1, b: 0 });
  glad(r);
  yield r.w8(400);
  r.tw("y", 46, 900, ease);
  yield r.w8(950);
  r.to({ oL: 0.6, oR: 0.6, c: 0, sy: 1.05, gy: -1 });
  yield r.w8(400);
  yield* ends(r, "throne", d, c);
  c.move = null;
  if (r.m.y > 1) {
    r.to({ gy: 6 });
    yield r.tw("y", 0, 260, inn);
    S.land(0.6);
    r.kick({ sy: -4 });
  }
  if (!c.gone) c.leave(r);
  rest(r);
};

// ---- a box that one should not open ----

// lid: how far it is open. glows2: what comes out of it. A drawing on it says what one must not do.
function drawCasket(g, a) {
  const o = a.up4,
    C = "#c98a4e";
  if (o > 0.05 && a.shines > 0.05) g.glow("", 0, -30, 46 * a.shines, "#ffe9a0", 0.6 * a.shines);
  if (o > 0.02) solid(g, "M-23 -26H23L20 -34H-20Z", "#4a2f3a", 1, 0.9);
  g.save();
  g.move(-24, -28);
  g.turn(-104 * o, 0, 0);
  solid(g, "M-3 1V-8Q-2 -17 24 -17Q50 -17 51 -8V1Z", C, 2.4, 0.9);
  g.path("M-2 -5H50M9 0V-15M39 0V-15", "", "#f0c04a", 3, 1);
  g.restore();
  solid(g, "M-26 0V-28H26V0Z", C, 3, 0.9);
  g.path("M-26 -26H26M-26 -2.4H26M-15 -27V0M15 -27V0", "", "#f0c04a", 3, 1);
  // Not. Under no circumstances.
  g.oval(0, -14, 8, 8, "#fbfaf7", "#d8394f", 2.4, 1);
  g.path("M-4 -13Q-1 -19 4 -16L1 -14M-3 -11H3V-8H-3Z", "", INK, 1.4, 0.9);
  g.path("M-5.4 -19.4L5.4 -8.6", "", "#d8394f", 2.2, 1);
}
// What was in it. kind: itch, yawn, hiccup, grudge. nice: what becomes of it.
const EVILS = {
  itch: ["#7f9a4a", (g, t) => g.path(`M-7 -6l${f1(-4 + Math.sin(t * 22) * 2)} -5M7 -6l${f1(4 + Math.sin(t * 24) * 2)} -5M-9 0l-6 ${f1(Math.sin(t * 20) * 3)}M9 0l6 ${f1(Math.sin(t * 21) * 3)}M-7 6l-5 4M7 6l5 4`, "", "#4d5f2c", 1.8, 1)],
  yawns: ["#8aa0cf", (g) => g.oval(0, 3, 3.6, 4.4, "#4a3a5a", "", 0, 1)],
  hics: ["#e08a9c", (g, t) => g.oval(9, -9, 2 + ((t * 3) % 1) * 2, 2 + ((t * 3) % 1) * 2, "", "#ffd3dc", 1.2, 1 - ((t * 3) % 1))],
  grudge: ["#8a6aa8", (g) => g.path("M-8 -7L-2 -4M8 -7L2 -4", "", INK, 2, 1)],
};
function drawEvil(g, a) {
  const [col, more] = EVILS[a.kind],
    t = a.age * 7,
    n = a.nice,
    f = 0.55 + 0.45 * Math.sin(a.age * 24);
  if (n > 0.3) {
    // A butterfly. It only had to be told.
    for (const s of [-1, 1]) {
      g.save();
      g.size(s * f, 1);
      solid(g, "M0 0C4 -14 18 -14 17 -4C17 2 8 4 0 2Z", tone(col, "#ffd3ea", 0.5), 1.4, 0.9 * n);
      solid(g, "M0 2C8 3 14 8 10 13C6 17 1 9 0 4Z", tone(col, "#fff2b8", 0.6), 1.2, 0.9 * n);
      g.restore();
    }
    g.path("M0 -6V8M0 -6l-4 -6M0 -6l4 -6", "", "#5b4b60", 2, n);
    return;
  }
  const r2 = 10 * (1 - n);
  let d = "M";
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * 6.283,
      l = r2 * (1 + 0.14 * Math.sin(t + i * 2.3));
    d += `${i ? "L" : ""}${f1(Math.cos(w) * l)} ${f1(Math.sin(w) * l)}`;
  }
  g.path(`${d}Z`, col, "#3b3452", 1.6, 1);
  more(g, a.age);
  for (const x of [-3.4, 3.4]) {
    g.oval(x, -1.6, 2.4, 2.8, WH, "", 0, 1);
    g.oval(x + 0.6, -1.2, 1.2, 1.5, INK, "", 0, 1);
  }
}
const evil = (r, x, y, kind, more) => put(r, x, y, [22, 22, 22, 22], drawEvil, Object.assign({ kind, nice: 0, k: 0.1 }, more));
// They go round it, each at its own height.
const buzzes = (r, e, i) => {
  e.w0 = i * 1.6;
  e.near = 1;
  e.move = (a, dt) => {
    const w = a.w0 + a.age * (1.9 + i * 0.23),
      x = r.m.x + Math.cos(w) * (66 + i * 6) * a.near,
      y = r.fl + 62 + i * 13 + Math.sin(w * 1.7) * 14;
    a.x = nears(a.x, x, 6, dt);
    a.y = nears(a.y, y, 6, dt);
  };
};
const casket = (r, x, more) => put(r, x, r.base, [34, 6, 34, 60], drawCasket, Object.assign({ up4: 0, shines: 0 }, more));
function* letsOut(r, d, b) {
  const all = [];
  S.crush();
  yield slide(r, b, "up4", 1, 200, spring2);
  r.to({ oL: 1.6, oR: 1.6, b: -8 * d, ex: 0, ey: 0, ax: 0, ay: 0 });
  for (const [i, k] of Object.keys(EVILS).entries()) {
    const e = evil(r, b.x, r.base + 34, k);
    all.push(e);
    slide(r, e, "k", 1.1, 260, spring2);
    b.sqV = 1.8;
    S.pat();
    r.burst("puff", 2, () => off(r, b, rnd(-10, 10), 34, { vx: rnd(-40, 40), vy: -40, s: 0.6, grow: 0.5, life: 0.6 }));
    arc(r, e, b.x + (i % 2 ? 26 : -26), r.base + 100 + i * 14, 20, 300).then(() => { if (!e.gone) buzzes(r, e, i); });
    yield r.w8(230);
  }
  return all;
}
function* suffers(r, d) {
  // The itch.
  r.to({ gx: 5 * d, oL: 0.9, oR: 0.9 });
  for (let i = 0; i < 6; i++) {
    r.to({ [d > 0 ? "ax" : "ex"]: (i % 2 ? -14 : -24) * d, [d > 0 ? "ay" : "ey"]: 40, b: (i % 2 ? -7 : -2) * d }, 1.6);
    if (i % 2) S.pat();
    yield r.w8(95);
  }
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
  // The yawn.
  r.to({ sy: 1.14, oL: 0.1, oR: 0.1, c: 0.6, ear: 0.3, gy: -4 });
  yield r.w8(620);
  // The hiccup, in the middle of it.
  for (let i = 0; i < 3; i++) {
    r.jump(110);
    r.kick({ sy: 4, ear: 10 });
    r.to({ oL: 1.4, oR: 1.4, sy: 1, gy: 0 });
    r.fx("bubble", { x: 84, y: 50, vx: 14, vy: -26, s: 0.8, life: 0.8 });
    S.pat();
    yield r.w8(330);
  }
}
ENDS.pandora = {
  // The last one had been lying at the very bottom.
  *hope(r, d, b) {
    const all = yield* letsOut(r, d, b);
    yield* suffers(r, d);
    r.to({ brow: 0.9, oL: 0.7, oR: 0.7, gx: 5 * d });
    b.up4 = 0;
    S.pat();
    b.sqV = -2;
    yield r.w8(500);
    r.to({ brow: 0, oL: 0.5, oR: 0.5, gx: 0, sy: 0.92, c: 0.5, ear: 0 });
    yield r.w8(500);
    // Knock, knock.
    for (let i = 0; i < 2; i++) {
      b.shake = 3;
      S.pat();
      r.kick({ ear: 6 });
      yield r.w8(230);
    }
    r.to({ gx: 6 * d, gy: 4, oL: 1.1, oR: 1.1 });
    yield r.w8(500);
    // Another one? It thinks about that for some time.
    r.to({ b: -5 * d, oL: 0.7, oR: 1.1 });
    yield r.w8(400);
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 32, b: 8 * d });
    yield r.w8(250);
    slide(r, b, "shines", 1, 700);
    yield slide(r, b, "up4", 0.5, 500);
    const h = put(r, b.x, r.base + 26, [20, 20, 20, 20], (g, a) => {
      const p = 0.85 + 0.15 * Math.sin(a.age * 5);
      g.glow("", 0, 0, 34 * p, "#ffe37c", 0.7);
      g.path("M0 -9L2.6 -2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6 -2.6Z", "#fffbe0", "#f0c04a", 1.2, 1);
      peep(g, [[-1.8, -0.4], [1.8, -0.4]], 0.8, 1.2);
    }, { k: 0.1, glow: 0.7, tone: "#ffe37c", far: 200 });
    slide(r, h, "k", 1, 400, spring2);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.5, oR: 1.5, ear: 1 });
    yield arc(r, h, b.x - 14 * d, r.fl + 74, 6, 900, ease);
    yield r.w8(400);
    // It is very small. It says hello to every one of them.
    for (const e of all) {
      e.move = null;
      const [x, y] = [e.x, e.y];
      yield arc(r, h, x, y + 12, 8, 260, ease);
      slide(r, e, "nice", 1, 300);
      r.burst("twinkle", 3, () => at(r, e, { x: 60 + e.x - r.m.x + rnd(-14, 14), y: 110 - e.y - r.oy() + rnd(-14, 14), vy: -10, s: rnd(0.7, 1.1), life: 0.8 }));
      const k = all.indexOf(e);
      buzzes(r, e, k);
      e.near = 1.15;
      r.to({ gx: clamp((x - r.m.x) / 12, -8, 8), gy: -3 });
      yield r.w8(130);
    }
    yield arc(r, h, r.m.x + 26, r.fl + 92, 10, 420, ease);
    glad(r, { gy: -3, bl: 0.6, sy: 1.04 });
    r.hat.vy = -30;
    yield r.w8(1300);
    all.forEach((e, i) => {
      e.move = null;
      arc(r, e, e.x + (i % 2 ? 1 : -1) * (180 + i * 40), r.Hh + 40, 0, 1500, inn).then(() => { e.gone = true; });
    });
    yield r.w8(700);
    h.leave(r);
  },
  // All of you, back in there.
  *backin(r, d, b) {
    const all = yield* letsOut(r, d, b);
    yield* suffers(r, d);
    r.to({ brow: 0.8, oL: 0.7, oR: 0.7, gx: 5 * d });
    yield r.w8(300);
    // With a net, one after the other.
    const n = put(r, ...tipOf(r), [26, 20, 40, 60], (g, a) => {
      g.path("M0 24V-10", "", "#8f6440", 3, 1);
      g.oval(0, -26, 17, 15, "", "#8d95a6", 2.6, 1);
      g.path(`M-16 -24Q-14 ${f1(-4 + a.full3 * 8)} 0 ${f1(-2 + a.full3 * 8)}Q14 ${f1(-4 + a.full3 * 8)} 16 -24M-9 -14L9 -36M9 -14L-9 -36M-15 -28H15`, "", "#dfe4ee", 1.1, 0.9);
    }, { k: 0.1, full3: 0, d });
    grows(r, n, 200);
    n.move = (a) => {
      [a.x, a.y] = tipOf(r);
      a.rot = r.v.b * 1.6;
    };
    for (const [i, e] of all.entries()) {
      e.near = 0.9;
      const s = e.x > r.m.x ? 1 : -1;
      r.to({ b: -9 * s, ex: -8 * s, ey: -12, ear: 1.3, gx: 6 * s });
      yield r.w8(170);
      r.to({ b: 13 * s, ex: 26 * s, ey: -4 + i * 6 }, 1.9);
      e.move = null;
      S.glide();
      yield slide(r, e, "k", 0.6, 100);
      arc(r, e, tipOf(r)[0] + 8 * s, r.fl + 96, 0, 110);
      yield r.w8(120);
      e.move = (a) => {
        a.x = n.x + 4 * n.f;
        a.y = n.y + 14;
      };
      n.full3 = 1;
      n.shake = 2;
      yield r.w8(160);
      // Lid up, in, lid down.
      r.to({ b: 11 * d, ex: 34 * d, ey: 16, gx: 6 * d });
      yield r.w8(200);
      yield slide(r, b, "up4", 1, 100);
      e.move = null;
      yield arc(r, e, b.x, r.base + 22, 10, 170);
      e.gone = true;
      n.full3 = 0;
      b.up4 = 0;
      b.sqV = -2.4;
      b.shake = 2;
      S.pat();
      yield r.w8(60);
    }
    n.move = null;
    n.leave(r);
    // And now it sits on it. For ever, if it has to.
    r.to({ ex: 0, ey: 0, b: 0, brow: 0.4 });
    r.ground(null);
    yield r.fn("path", 420, ((x0) => (p) => {
      r.m.x = mix(x0, b.x, p);
      r.m.y = mix(0, 43, p) + Math.sin(p * Math.PI) * 36;
    })(r.m.x), lin);
    b.sqV = -2;
    r.kick({ sy: -4 });
    S.pat();
    r.to({ sy: 0.94, brow: 0, oL: 0.7, oR: 0.7, gx: 0 });
    yield r.w8(500);
    for (let i = 0; i < 4; i++) {
      b.shake = 2.4;
      r.m.y = 45;
      r.tw("y", 43, 120);
      r.kick({ sy: 2, b: i % 2 ? 30 : -30 });
      S.pat();
      yield r.w8(230);
    }
    r.to({ gy: 6, oL: 1.1, oR: 1.1 });
    yield r.w8(350);
    // Then it is quiet. It crosses what it has instead of legs.
    glad(r, { gy: 0, sy: 1 });
    r.fx("note", { x: 80, y: 24, vx: 8, vy: -24, sway: 5, s: 1, life: 1.2 });
    yield r.w8(1000);
    yield r.fn("path", 380, ((x0) => (p) => {
      r.m.x = mix(x0, clamp(b.x - 78 * d, r.lo, r.hi), p);
      r.m.y = mix(43, 0, p) + Math.sin(p * Math.PI) * 20;
    })(r.m.x), lin);
    r.m.y = 0;
    S.land(0.5);
    yield r.w8(200);
  },
  // And in it? And in that one? And in that?
  *smaller(r, d, b) {
    yield slide(r, b, "up4", 1, 420, spring2);
    r.to({ oL: 1.4, oR: 1.4, ex: 0, ey: 0, ax: 0, ay: 0, gy: 4, gx: 6 * d });
    yield r.w8(600);
    // It is very quiet in there.
    r.to({ b: 0 });
    yield go(r, clamp(b.x - 150 * d, r.lo, r.hi), { v: 90, rate: 10, lean: -4, gx: 6 * d, gy: 4, oL: 1.3, oR: 1.3 });
    let k = 1,
      last = b;
    const all = [b];
    for (let i = 0; i < 3; i++) {
      k *= 0.62;
      const q = casket(r, last.x, { y: last.y + 14 * (k / 0.62), k: k * 0.7 });
      q.y = r.base + 16 * (k / 0.62);
      all.push(q);
      S.pat();
      slide(r, q, "k", k, 160);
      yield arc(r, q, b.x - [50, 84, 106][i] * d, r.base, 40 * k + 14, 380);
      q.sqV = -2;
      last.up4 = 0;
      yield r.w8(180);
      r.to({ oL: 1 - i * 0.12, oR: 1.2 - i * 0.1, gx: 6 * d, gy: 5, b: (6 + i * 3) * d, sy: 0.98 - i * 0.05 });
      yield r.w8(300);
      yield slide(r, q, "up4", 1, 260, spring2);
      yield r.w8(200);
      last = q;
    }
    // Something looks out of the smallest one. It has to look twice.
    r.to({ sy: 0.84, b: 14 * d, gy: 6, oL: 1.3, oR: 0.4 });
    yield r.w8(700);
    const m = mouse(r, last.x, r.base + 2, { d: -d, k: 0.3, sits: 99, flees: 260, joy: true, legs: 500 });
    slide(r, m, "k", 1, 300, spring2);
    yield arc(r, m, last.x - 20 * d, r.base, 34, 380);
    r.kick({ ear: 11, sy: 4 });
    startled(r, { b: -6 * d, sy: 1.04, gx: 6 * d, gy: 3 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(500);
    // It has only wanted to have its peace. It takes its house along.
    m.d = -d;
    yield r.w8(250);
    last.up4 = 0;
    const q = last;
    r.to({ b: -4 * d });
    m.d = d;
    arc(r, q, m.x - 2 * d, r.base + 20, 14, 240);
    yield r.w8(260);
    q.move = (a) => {
      a.x = m.x - 3 * m.f;
      a.y = m.y + 21 + bounces(m, 2);
      a.gone = m.gone;
    };
    m.goesOff(d, 200);
    r.to({ b: 0, oL: 0.6, oR: 0.6, c: 0.4 });
    yield r.w8(900);
    glad(r);
    yield r.w8(400);
    for (const a of all) if (a !== q && !a.leaving) a.leave(r);
  },
};
CLIPS.pandora = function* (r) {
  const d = yield* stage(r, 300),
    b = casket(r, r.m.x + 88 * d);
  grows(r, b, 420);
  r.to({ gx: 6 * d, gy: 3, oL: 1.2, oR: 1.2 });
  yield r.w8(700);
  // One can read that. One can. It would not dream of it.
  r.to({ gx: -5 * d, gy: -4, oL: 0.8, oR: 0.8, sy: 1.04 });
  r.fx("note", { x: 40, y: 20, vx: -6, vy: -22, sway: 5, s: 0.9, life: 1.2 });
  yield r.w8(700);
  r.to({ gx: 7 * d, gy: 3, oL: 0.5, oR: 1.1 });
  yield r.w8(420);
  r.to({ gx: -5 * d, gy: -4, oL: 0.8, oR: 0.8 });
  yield r.w8(420);
  // Only from close.
  r.to({ sy: 1 });
  yield go(r, b.x - 62 * d, { v: 34, rate: 5, lean: -3, gx: -5 * d, gy: -4 });
  r.to({ gx: 7 * d, gy: 4, oL: 1.1, oR: 1.1 });
  yield r.w8(350);
  b.shake = 2;
  S.pat();
  yield r.w8(350);
  yield* looksAround(r, 230);
  // One corner. Just the one.
  r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 30, b: 9 * d, gx: 6 * d, gy: 4, oL: 0.9, oR: 0.9 });
  yield r.w8(300);
  for (let i = 0; i < 2; i++) {
    yield slide(r, b, "up4", 0.16, 160);
    yield slide(r, b, "up4", 0.04, 140);
  }
  yield* ends(r, "pandora", d, b);
  if (!b.gone && !b.leaving) b.leave(r);
  rest(r);
};

// ---- somebody has borrowed the fire ----

// A bowl on three legs. full: how much burns in it.
function drawBrazier(g, a) {
  const f = a.fire;
  if (f > 0.03) {
    g.glow("", 0, -50, 54 * f, "#ffb35c", 0.5 * f);
    for (const [x, w, h, o] of [[-9, 11, 26, 0], [9, 11, 24, 2], [0, 14, 38, 1]]) flame(g, a.age * 1.1 + o, x, -39, w * Math.sqrt(f), h * f, 0, 1);
  }
  g.path("M-15 -34L-19 0M15 -34L19 0M0 -30V0", "", "#5b4a34", 4.4, 1);
  g.path("M-15 -34L-19 0M15 -34L19 0M0 -30V0", "", "#c9962f", 2.4, 1);
  solid(g, "M-24 -42H24Q21 -26 0 -26Q-21 -26 -24 -42Z", "#e2b457", 3, 0.9);
  g.path("M-22 -38H22", "", "#8f6a22", 1.6, 0.9);
  if (f <= 0.03) g.path("M-14 -43l5 -3l4 3l5 -4l5 4l6 -3", "", "#4a3a34", 3, 1);
}
function drawTorch(g, a) {
  g.path("M0 8L0 -16", "", "#8f6440", 3.6, 1);
  solid(g, "M-4 -14L-5 -22H5L4 -14Z", "#c9a17a", 1, 0.9);
  if (a.fire > 0.03) {
    g.glow("", 0, -30, 26 * a.fire, "#ffb35c", 0.5 * a.fire);
    flame(g, a.age, 0, -21, 10, 22 * a.fire, a.blow || 0, 1);
  }
}
const camper = (r, x, d, more) => mouse(r, x, r.base, Object.assign({ d, sits: 0, legs: 500, flees: 260 }, more));
ENDS.prometheus = {
  // It would have given it to them, if they had asked.
  *marsh(r, d, z, m, t) {
    const X = clamp(m.x, 60, r.U - 60);
    r.to({ brow: 0.8, oL: 0.7, oR: 0.7, gx: 6 * d });
    yield go(r, r.m.x + 40 * d, { v: 90, rate: 11, lean: 8 });
    // It looks round the corner. There are three of them, and it is cold.
    const f = put(r, X, r.base, [34, 6, 34, 70], drawFire, { high2: 0.1, glow: 0.6, far: 220 }),
      two = [camper(r, edgeOf(r, d), -d), camper(r, edgeOf(r, d) + 30 * d, -d, { k: 0.8 })];
    t.move = null;
    yield arc(r, t, X, r.base + 16, 12, 260);
    t.gone = true;
    slide(r, f, "high2", 0.9, 700);
    slide(r, m, "x", X - 48 * d, 320);
    m.d = d;
    two.forEach((q, i) => slide(r, q, "x", X + (44 + i * 26) * d, 1000, out));
    r.to({ brow: 0.3, oL: 1, oR: 1 });
    yield r.w8(900);
    m.d = d;
    // Something white, on a stick.
    for (const [i, q] of [m, ...two].entries()) {
      q.sees = [X, r.base + 30];
      q.toast3 = 0;
      q.holds = (g, a) => {
        g.path("M0 0L15 -7", "", "#8f6440", 1.8, 1);
        solid(g, "M12 -4Q11 -13 17 -13Q23 -13 22 -5Q17 -2 12 -4Z", tone("#ffffff", "#d99a4a", a.toast3 || 0), 1.4, 0.9);
      };
      q.joy = true;
      slide(r, q, "toast3", 0.8, 1800);
      r.later(i * 90, () => S.pat());
    }
    yield r.w8(700);
    r.to({ brow: 0, oL: 1.3, oR: 1.3, c: 0.4 });
    r.fx("heart", off(r, two[0], 0, 40, { vy: -24, sway: 5, s: 0.8, life: 1.2 }));
    yield r.w8(400);
    startles(m);
    m.d = -d;
    m.sees = [r.m.x, r.fl + 50];
    for (const q of two) q.joy = false;
    yield r.w8(600);
    // They hold one out to it.
    m.sqV = 2;
    r.to({ gy: 4, oL: 1, oR: 1 });
    const w = put(r, m.x - 16 * d, r.base + 26, [12, 12, 12, 12], (g) => solid(g, "M-6 5Q-8 -6 0 -6Q8 -6 6 5Q0 8 -6 5Z", "#efc98f", 1.6, 0.9), { k: 1 });
    m.holds = null;
    yield arc(r, w, r.m.x + 30 * d, r.fl + 46, 20, 420);
    r.to({ b: 6 * d });
    yield* nibbles(r, d, w, 2);
    glad(r, { bl: 0.4, b: 0 });
    yield r.w8(300);
    yield go(r, X - 92 * d, { v: 60, rate: 8, lean: 3, oL: 0, oR: 0, c: -1 });
    slide(r, m, "x", X - 40 * d, 400);
    m.d = d;
    m.joy = true;
    for (const q of two) q.joy = true;
    // With a small gust of its own the fire is a little warmer.
    r.to({ gx: 5 * d, sy: 0.94, oL: 0.9, oR: 0.9, c: 0 });
    yield r.w8(300);
    r.fx("dash", { x: 60 + 40 * d, y: 74, vx: 150 * d, vy: 0, s: 1, life: 0.3 });
    slide(r, f, "high2", 1.3, 300, spring2);
    r.burst("ember", 6, () => off(r, f, rnd(-12, 12), 30, { vx: rnd(-30, 30), vy: rnd(-90, -40), s: rnd(0.7, 1.1), life: 1 }));
    glad(r, { gx: 4 * d, sy: 0.96 });
    yield r.w8(1500);
    f.leave(r);
  },
  // Then nobody has one.
  *out2(r, d, z, m, t) {
    r.to({ brow: 0.9, oL: 0.7, oR: 0.7, ex: 6 * d, ey: -18, ear: 1.4, gx: 7 * d });
    const c = cloudy(r, m.x, Math.min(r.fl + 150, r.Hh - 30), { k: 0.1, grey: 0.9, face: 2 });
    grows(r, c, 260);
    yield r.w8(400);
    c.move = (a, dt) => { a.x = nears(a.x, m.x, 3.4, dt); };
    // It runs. The weather runs, too.
    const runs2 = function* (n) {
      for (let i = 0; i < n; i++) {
        const x = clamp(m.x + (i % 2 ? -110 : 110) * d, 40, r.U - 40);
        m.d = Math.sign(x - m.x) || d;
        const goes = slide(r, m, "x", x, 620);
        for (let k = 0; k < 7; k++) {
          pours2(r, c, 3);
          r.to({ gx: clamp((m.x - r.m.x) / 14, -8, 8) });
          yield r.w8(88);
        }
        yield goes;
      }
    };
    yield* runs2(3);
    slide(r, t, "fire", 0, 200);
    r.burst("puff", 4, () => off(r, t, rnd(-6, 6), 24, { vx: rnd(-14, 14), vy: -34, s: 0.7, grow: 0.6, life: 0.9 }));
    S.pat();
    glad(r, { gx: 6 * d, ex: 0, ey: 0 });
    m.sqV = -2;
    yield r.w8(500);
    // Good. That is that. The cloud has nothing left to do, so it looks for something.
    c.move = null;
    c.face = 1;
    yield slide(r, c, "x", z.x, clamp(Math.abs(c.x - z.x) * 5, 700, 1500), ease);
    r.to({ gx: clamp((z.x - r.m.x) / 12, -7, 7), gy: -3, oL: 1.3, oR: 1.3, c: 0 });
    yield r.w8(200);
    for (let i = 0; i < 6; i++) {
      pours2(r, c, 4);
      if (i === 2) slide(r, z, "fire", 0, 260);
      yield r.w8(90);
    }
    r.burst("puff", 6, () => off(r, z, rnd(-14, 14), 46, { vx: rnd(-14, 14), vy: -34, s: 0.9, grow: 0.6, life: 1 }));
    r.to({ oL: 1.6, oR: 1.6, gy: 0 });
    yield r.w8(500);
    c.joy = true;
    yield r.w8(300);
    c.leave(r);
    // It is dark, and it is cold.
    r.to({ sy: 0.88, oL: 0.6, oR: 0.6, ear: -0.3, gx: 0 });
    yield* tremble(r, 5);
    yield r.w8(700);
    m.d = -d;
    slide(r, m, "x", r.m.x + 56 * d, 900);
    m.shake = 1.4;
    yield r.w8(950);
    r.to({ gx: 5 * d, gy: 5 });
    // The old way, then. Two sticks.
    const s2 = put(r, r.m.x + 34 * d, r.base, [24, 4, 24, 30], (g, a) => {
      tube(g, "M-20 -3H20", 5, WOOD2, 0.9);
      g.save();
      g.move(0, -5);
      g.turn(a.spin2, 0, 0);
      g.path("M0 0V-22", "", "#8f6440", 3, 1);
      g.restore();
      if (a.heat > 0.4) flame(g, a.age, 0, -5, 7, 14 * (a.heat - 0.3), 0, 1);
    }, { spin2: 0, heat: 0 });
    grows(r, s2, 220);
    yield r.w8(260);
    m.shake = 0;
    for (let i = 0; i < 9; i++) {
      s2.spin2 = i % 2 ? 12 : -12;
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 22 : 12) * d, [d > 0 ? "ey" : "ay"]: 38, b: 8 * d });
      m.sqV = i % 2 ? 1.4 : -1.4;
      if (i > 4) r.fx("puff", off(r, s2, 0, 8, { vx: rnd(-6, 6), vy: -20, s: 0.4 + i * 0.05, grow: 0.5, life: 0.7 }));
      S.pat();
      yield r.w8(130);
    }
    slide(r, s2, "heat", 1, 300);
    s2.spin2 = 0;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(400);
    m.joy = true;
    glad(r, { gx: 4 * d, sy: 1, ear: 0.8 });
    r.fx("heart", off(r, m, 0, 40, { vy: -24, sway: 5, s: 0.8, life: 1.2 }));
    yield r.w8(1000);
    s2.leave(r);
  },
  // It was a surprise.
  *candles(r, d, z, m, t) {
    r.to({ brow: 0.8, oL: 0.7, oR: 0.7, gx: 6 * d });
    yield r.w8(300);
    const X = clamp(m.x + 40 * d, 60, r.U - 60),
      k = put(r, X, r.base, [40, 4, 40, 80], (g, a) => {
        solid(g, "M-34 0V-20H34V0Z", "#ffe3ee", 2.4, 0.9);
        g.path("M-34 -20Q-28 -12 -22 -20Q-15 -10 -8 -20Q0 -11 8 -20Q15 -10 22 -20Q28 -12 34 -20", "#ff9fc0", "#d85a88", 1.4, 1);
        solid(g, "M-23 -20V-36H23V-20Z", "#ffe3ee", 2, 0.9);
        g.path("M-23 -36Q-17 -29 -11 -36Q-5 -28 0 -36Q6 -28 11 -36Q17 -29 23 -36", "#ff9fc0", "#d85a88", 1.4, 1);
        [-15, -5, 5, 15].forEach((x, i) => {
          g.path(`M${x} -36V-49`, "", ["#7fa3ff", "#ffd84d", "#5fd48a", "#ff7d9a"][i], 3.4, 1);
          if (a.lit2 > i) {
            g.glow("", x, -55, 12, "#ffcf6b", 0.45);
            flame(g, a.age + i, x, -49, 5, 12, a.blow || 0, 1);
          }
        });
      }, { lit2: 0, blow: 0 });
    grows(r, k, 300);
    yield r.w8(400);
    t.move = null;
    // One by one.
    for (let i = 0; i < 4; i++) {
      yield arc(r, t, X + (-15 + i * 10), r.base + 66, 8, 180);
      k.lit2 = i + 1;
      S.pat();
      r.to({ brow: 0.8 - i * 0.27, oL: 0.7 + i * 0.2, oR: 0.7 + i * 0.2 });
      yield r.w8(110);
    }
    t.gone = true;
    // For it? How old does one get up there?
    slide(r, m, "x", X + 54 * d, 300);
    const two = [camper(r, edgeOf(r, d), -d), camper(r, edgeOf(r, d) + 30 * d, -d, { k: 0.8 })];
    two.forEach((q, i) => {
      q.joy = true;
      slide(r, q, "x", X + (78 + i * 24) * d, 900, out);
    });
    m.d = -d;
    m.joy = true;
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    r.to({ oL: 1.6, oR: 1.6, brow: 0, ear: 1.3 });
    r.burst("note", 4, (i) => off(r, m, -20 + i * 14, 50, { vx: rnd(-10, 10), vy: -26, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(800);
    slide(r, k, "x", r.m.x + 70 * d, 700, ease);
    r.to({ bl: 0.8, c: 0.4, oL: 1.1, oR: 1.1, gy: 4, gx: 5 * d });
    yield r.w8(800);
    // A deep breath.
    r.to({ sy: 1.16, b: -9 * d, oL: 0.7, oR: 0.7, gy: 0 });
    yield r.w8(500);
    r.to({ sy: 0.94, b: 9 * d, oL: 0, oR: 0, c: 0.6 }, 1.5);
    for (let i = 0; i < 4; i++) r.fx("dash", { x: 60 + 40 * d, y: 50 + i * 8, vx: 200 * d, vy: 0, s: 1.1, life: 0.3 });
    slide(r, k, "blow", 14 * d * (k.f < 0 ? -1 : 1), 120);
    S.glide();
    yield r.w8(140);
    k.lit2 = 0;
    z.fire = 0.3;
    slide(r, z, "fire", 1, 900);
    r.burst("puff", 4, (i) => off(r, k, -15 + i * 10, 56, { vx: 14 * d, vy: -30, s: 0.5, grow: 0.6, life: 1 }));
    yield r.w8(400);
    glad(r, { b: 0, sy: 1.04, gx: 4 * d, bl: 0.6 });
    cheers2(r, 14);
    for (const q of [m, ...two]) q.sqV = 3;
    yield r.w8(400);
    yield* hops(r, 1);
    yield r.w8(500);
    k.leave(r);
  },
};
CLIPS.prometheus = function* (r) {
  const d = yield* stage(r, 360),
    z = put(r, clamp(r.m.x - 66 * d, 30, r.U - 30), r.base, [30, 4, 30, 90], drawBrazier, { fire: 0.1, glow: 0.6, high: 48, far: 200 });
  grows(r, z, 320);
  slide(r, z, "fire", 1, 600);
  // The only one there is. It warms its corners at it.
  r.to({ gx: -5 * d, oL: 0.9, oR: 0.9, [d > 0 ? "ax" : "ex"]: -22 * d, [d > 0 ? "ay" : "ey"]: 20 });
  yield r.w8(700);
  glad(r, { gx: -3 * d });
  yield r.w8(500);
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, oL: 0.4, oR: 0.4, c: 0.6, gx: 0, sy: 0.94, ear: 0 }, 0.6);
  yield r.w8(400);
  r.to({ oL: 0, oR: 0 });
  r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
  // From behind, on tiptoe. It has brought a stick.
  const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, legs: 760, flees: 300 }),
    t = put(r, m.x, r.base + 20, [12, 14, 12, 50], drawTorch, { fire: 0, glow: 0, back: false });
  t.move = (a) => {
    a.x = m.x + 13 * m.f;
    a.y = m.y + 18 + bounces(m, 1.4);
    a.glow = a.fire * 0.5;
  };
  yield slide(r, m, "x", z.x - 44 * d, clamp(Math.abs(m.x - z.x) * 5, 900, 2200), glide);
  t.move = null;
  yield arc(r, t, z.x - 14 * d, r.base + 34, 16, 300);
  yield slide(r, t, "fire", 1, 200);
  S.pat();
  yield arc(r, t, m.x + 13 * d, r.base + 18, 10, 260);
  t.move = (a) => {
    a.x = m.x + 13 * m.f;
    a.y = m.y + 18 + bounces(m, 1.4);
    a.glow = a.fire * 0.5;
    a.blow = -m.speed * 0.03 * m.f;
  };
  r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
  slide(r, m, "x", r.m.x + 150 * d, 1500, glide);
  yield r.w8(700);
  // Something warm has just walked past it.
  r.to({ oL: 0.5, oR: 0, gx: 4 * d });
  yield r.w8(350);
  startled(r, { gx: 7 * d, sy: 1.04 });
  yield* until(r, () => Math.abs(m.x - r.m.x - 150 * d) < 6, 1200);
  yield* ends(r, "prometheus", d, z, m, t);
  if (!t.gone) t.leave(r);
  z.leave(r);
  rest(r);
};

// ---- hold this, just for a moment ----

const roundPath = (R) => `M${f1(-R)} 0C${f1(-R)} ${f1(-R * 0.552)} ${f1(-R * 0.552)} ${f1(-R)} 0 ${f1(-R)}C${f1(R * 0.552)} ${f1(-R)} ${f1(R)} ${f1(-R * 0.552)} ${f1(R)} 0C${f1(R)} ${f1(R * 0.552)} ${f1(R * 0.552)} ${f1(R)} 0 ${f1(R)}C${f1(-R * 0.552)} ${f1(R)} ${f1(-R)} ${f1(R * 0.552)} ${f1(-R)} 0Z`;
// All of heaven, with everything that is on it. air: how much there is in it. spun: how it has been turned.
function drawHeaven(g, a) {
  const R = 40 * a.air,
    t = a.spun;
  g.save();
  g.size(1 + (1 - a.air) * 0.2, 1);
  knob(g, 0, 0, R, R, "#3a4a86", 5, 0.95);
  g.save();
  g.clip(roundPath(R - 1));
  g.turn(-18, 0, 0);
  for (const u of [-0.55, 0, 0.55]) g.path(`M${f1(-R)} ${f1(u * R)}Q0 ${f1(u * R + 9 * a.air)} ${f1(R)} ${f1(u * R)}`, "", "#6b7dc0", 1.4, 0.7);
  for (let i = 0; i < 4; i++) {
    const q = Math.sin(t + i * 0.785);
    if (Math.cos(t + i * 0.785) > 0 || i % 2) g.path(`M0 ${f1(-R)}Q${f1(q * R * 1.3)} 0 0 ${f1(R)}`, "", "#6b7dc0", 1.4, 0.7);
  }
  // A bear, a wagon, and something that could be a fish.
  for (const [o, y, list] of [[0, -0.34, [[0, 0], [9, -5], [17, -2], [24, 5]]], [2.1, 0.2, [[0, 0], [8, 7], [17, 4], [12, -5], [0, 0]]], [4.2, -0.08, [[0, 0], [7, -8], [15, 0], [22, -7]]]]) {
    const w = t + o,
      z = Math.cos(w);
    if (z < 0.05) continue;
    const X = (x) => f1((Math.sin(w) * R * 0.9) + (x - 11) * z * a.air),
      Y = (v) => f1(y * R + v * a.air);
    g.path(list.map(([x, v], i) => `${i ? "L" : "M"}${X(x)} ${Y(v)}`).join(""), "", "#b8c6ff", 1.1, 0.8 * z);
    for (const [x, v] of list) g.oval(X(x) * 1, Y(v) * 1, 1.9 * a.air, 1.9 * a.air, "#fff6c9", "", 0, z);
  }
  g.restore();
  g.path(`M${f1(-R * 0.62)} ${f1(-R * 0.4)}Q${f1(-R * 0.4)} ${f1(-R * 0.75)} ${f1(-R * 0.08)} ${f1(-R * 0.8)}`, "", WH, 3, 0.5);
  if (a.plug) {
    g.path(`M${f1(R * 0.86)} ${f1(R * 0.5)}l7 4`, "", "#c9d2ee", 6, 1);
    if (a.patch) g.path(`M${f1(R * 0.86 + 2)} ${f1(R * 0.5 - 4)}l8 10M${f1(R * 0.86 + 10)} ${f1(R * 0.5 - 4)}l-6 11`, "", "#f0c9a0", 4, 1);
  }
  g.restore();
}
const heaven = (r, x, y, more) => put(r, x, y, [50, 50, 50, 50], drawHeaven, Object.assign({ air: 1, spun: 0, low: 40, bounce: 0.6, plug: true, patch: false }, more));
// On top of somebody's skull.
const shoulders2 = (h, s) => {
  h.move = (a) => {
    const [x, y] = s.skull();
    a.x = x;
    a.y = y + 50;
    a.rot = Math.sin(a.age * 2) * 2;
  };
};
ENDS.atlas = {
  // A moment is a long time, for somebody who has been standing there since the beginning.
  *deckchair(r, d, s, h) {
    // There is a chair. There is a glass with a small umbrella.
    const X = s.x,
      c = put(r, X + 6 * d, r.base, [50, 4, 50, 60], (g) => {
        g.path("M-34 0L10 -34M26 0L-12 -30", "", WOOD2, 4, 1);
        g.path("M-30 -44Q-14 -10 28 -14", "", "#d8394f", 7, 1);
        g.path("M-30 -44Q-14 -10 28 -14", "", "#ffffff", 2.4, 0.9);
      }, { d: -d }),
      w = put(r, X - 38 * d, r.base, [16, 4, 16, 40], (g, a) => {
        g.path("M0 0V-14M-7 0H7", "", "#c9d2ee", 2, 1);
        solid(g, "M-8 -32H8L4 -14H-4Z", "#ffb36b", 1.4, 0.9, 0.95);
        solid(g, "M0 -34Q4 -45 15 -40Z", "#ff7d9a", 1, 0.9);
        g.path("M7 -42L-1 -24", "", "#8f6440", 1.4, 1);
      });
    grows(r, c, 260);
    grows(r, w, 260);
    s.d = -d;
    s.to({ seat: 20, lean: -34, slump: 0, head: -10, lid: 0.12, brow: 0, rg: 1, rx: 24, ry: 28, lg: 0, jaw: 0.1 }, 0.7);
    r.to({ gx: 6 * d, gy: 1, oL: 1, oR: 1 });
    // It weighs as much as everything.
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 26 : -26, lx: i % 2 ? 40 : -40, rx: i % 2 ? 40 : -40 });
      r.to({ sy: 0.94 - i * 0.03 });
      r.fx("drop", { x: 60 + (i % 2 ? 34 : -34), y: 44, vx: i % 2 ? 30 : -30, vy: -30, g: 300, s: 0.8, life: 0.6 });
      yield r.w8(270);
    }
    // Hello?
    r.to({ gx: 7 * d, brow: -0.6, oL: 1.2, oR: 1.2 });
    r.fx("ask", { x: 60 + 60 * d, y: 60, vx: 40 * d, vy: -10, s: 0.9, life: 0.9 });
    yield r.w8(500);
    // It waves. From there everything looks fine.
    s.to({ lg: 1, lx: 22, ly: 72 });
    for (let i = 0; i < 4; i++) {
      s.to({ lx: i % 2 ? 26 : 16 }, 1.6);
      yield r.w8(150);
    }
    s.to({ lg: 0 });
    yield r.w8(200);
    r.to({ brow: 0.7, oL: 0.6, oR: 0.6 });
    yield r.w8(450);
    // Somebody comes past. It has a flat head and nothing to do.
    const k = quietly(r, 1, edgeOf(r, -d), d, { sees: [r.m.x, r.fl + 90], flees: 90 });
    yield slide(r, k, "x", r.m.x - 74 * d, clamp(Math.abs(k.x - r.m.x) * 4, 1000, 2200), glide);
    r.to({ gx: -6 * d, gy: 3, brow: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    r.to({ oL: 0.8, oR: 1.3, ear: 1.2 });
    r.fx("bang", { x: 60, y: -40, vy: -12, s: 1, life: 0.5 });
    yield r.w8(400);
    // One could say that it has offered.
    h.move = null;
    h.back = false;
    yield arc(r, h, k.x + 3 * d, r.base + 92, 26, 460);
    k.sqV = -5;
    S.land(0.6);
    h.move = (a) => {
      a.x = k.x + 3 * k.f;
      a.y = k.y + 92 * k.sq + bounces(k, 2);
      a.rot = -k.nod * 0.4;
      a.gone = k.gone;
    };
    r.to({ sy: 1.12, oL: 0.9, oR: 0.9, b: 0 });
    yield r.w8(300);
    k.beak = 1;
    S.pat();
    yield r.w8(200);
    k.beak = 0;
    // It does not even notice.
    slide(r, k, "x", k.x + 26 * d, 700);
    yield r.w8(700);
    s.to({ lid: 1.1, lean: -16, jaw: 0.6, head: 0 });
    r.to({ oL: 1.5, oR: 1.5, sy: 1, gx: -5 * d });
    yield r.w8(700);
    glad(r, { gx: 5 * d });
    s.to({ jaw: 0.1, lid: 0.3, lean: -34 });
    k.d = -d;
    k.goesOff(-d, 110);
    yield r.w8(900);
    c.leave(r);
    w.leave(r);
    s.to({ seat: 0, lean: 4, lid: 0.6, head: 4 });
    yield r.w8(300);
  },
  // One can also have fun with it.
  *spins2(r, d, s, h) {
    r.to({ gy: -6, oL: 0.8, oR: 1.1 });
    yield r.w8(500);
    // On the tip of one corner.
    h.back = false;
    h.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = nears(a.x, x, 30, 0.02);
      a.y = nears(a.y, y + 41, 30, 0.02);
    };
    r.to({ ex: 0, ey: -20, ear: 1.5, sy: 1.06 });
    yield r.w8(400);
    let on = true;
    r.fn("spun", 5200, (p) => { if (on) h.spun = p * 60; }, lin);
    glad(r, { gy: -4 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 6 : -6 });
      r.burst("twinkle", 2, () => off(r, h, rnd(-44, 44), rnd(-40, 40), { vx: rnd(-160, 160), vy: rnd(-60, 20), g: 120, s: rnd(0.7, 1.1), life: 0.8 }));
      if (i === 1) s.to({ lid: 1.2, jaw: 0.7, lean: -6, rg: 1, rx: 8, ry: 76 });
      yield r.w8(260);
    }
    // Dribbles it.
    h.move = null;
    const X = r.m.x + 34 * d;
    for (let i = 0; i < 4; i++) {
      r.to({ ex: d > 0 ? 24 : 6, ey: 20, ax: d > 0 ? 0 : -24, ay: d > 0 ? 0 : 20, b: 8 * d }, 1.6);
      yield arc(r, h, X + 10 * d, r.base + 40, 0, 190, inn);
      h.sqV = -3;
      S.land(0.7);
      r.kick({ sy: 1 });
      s.q.rattle = 0.5;
      r.burst("twinkle", 2, () => off(r, h, rnd(-30, 30), 30, { vx: rnd(-90, 90), vy: -90, g: 260, s: 0.8, life: 0.7 }));
      r.to({ ey: 2, ay: 2, b: 4 * d }, 1.6);
      yield arc(r, h, X, r.fl + 98, 0, 190, out);
    }
    // And there is a basket. There is always one.
    s.to({ rg: 1, rx: 22, ry: 92, lg: 1, lx: 14, ly: 92, lid: 1.1, jaw: 0.5, slump: -0.3 });
    r.to({ sy: 0.82, b: -8 * d, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(260);
    r.jump(280);
    r.to({ sy: 1.1, b: 7 * d, ex: 20 * d, ey: -16 }, 1.6);
    yield r.w8(150);
    const [sx, sy] = s.skull();
    yield arc(r, h, sx, sy + 52, 90, 720);
    on = false;
    shoulders2(h, s);
    s.sqV = -3;
    s.to({ lean: 0, slump: 0.4, jaw: 0, lid: 0.4 });
    S.land(0.6);
    r.to({ ex: 0, ey: 0, b: 0 });
    glad(r, { sy: 1.06, gx: 6 * d });
    cheers2(r, 14);
    yield r.w8(500);
    yield* sighs(r, s);
    yield r.w8(300);
  },
  // Then it hears something. It is not good when heaven makes that noise.
  *leaks(r, d, s, h) {
    r.to({ sy: 0.9, oL: 0.8, oR: 0.8, gy: -5 });
    yield r.w8(500);
    s.to({ lid: 0.3, rg: 1, rx: 8, ry: 40, lean: -4 });
    r.to({ b: 6 });
    yield r.w8(250);
    r.kick({ ex: 90, ey: 60 });
    h.plug = false;
    S.pat();
    r.fx("bang", { x: 60, y: -50, vy: -14, s: 1.1, life: 0.6 });
    r.to({ oL: 1.6, oR: 1.6, sy: 1, b: 0 });
    yield r.w8(350);
    // Pffff. Over the mountains, over the sea.
    h.move = null;
    h.back = false;
    const x0 = h.x,
      y0 = h.y,
      top = Math.min(r.Hh - 60, y0 + 90);
    S.glide();
    s.to({ rg: 0, lid: 1.3, jaw: 0.8, lean: -8 });
    let last = 0;
    yield r.fn("path2", 2600, (p) => {
      const w = p * 19,
        far = Math.sin(p * Math.PI) * Math.min(190, r.U * 0.22);
      const nx = clamp(x0 + Math.sin(w) * far + Math.sin(w * 0.37) * 50, 50, r.U - 50),
        ny = clamp(mix(y0, r.base + 90, p) + Math.cos(w * 1.3) * 60 * (1 - p) * (p > 0.05 ? 1 : 0) + (top - y0) * Math.sin(p * 2.6), r.base + 40, r.Hh - 40);
      h.rot += (h.x - nx) * 0.6;
      h.x = nx;
      h.y = ny;
      h.air = mix(1, 0.24, p);
      watch(r, nx, ny, { oL: 1.4, oR: 1.4 });
      s.sees = [nx, ny];
      if (r.time - last > 0.05) {
        last = r.time;
        r.fx("puff", at(r, h, { vx: rnd(-40, 40), vy: rnd(-40, 40), s: 0.5, grow: 0.5, life: 0.5 }));
      }
    }, lin);
    // What is left of it lands between them.
    yield arc(r, h, (r.m.x + s.x) / 2, r.base + 10, 10, 420, inn);
    h.rot = 0;
    S.pat();
    r.to({ gx: 5 * d, gy: 6, oL: 1.3, oR: 1.3 });
    s.sees = [h.x, r.base];
    s.to({ jaw: 0.3, lid: 0.9, lean: 12, head: 14 });
    yield r.w8(700);
    // They look at each other.
    r.to({ gy: 0 });
    s.sees = null;
    s.to({ head: 0, lean: 2, jaw: 0 });
    yield r.w8(600);
    // Nobody has seen it. It blows.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 40, b: 11 * d, gy: 5, sy: 0.9 });
    for (let i = 0; i < 5; i++) {
      r.to({ sy: 1.08, b: 5 * d, oL: 0.7, oR: 0.7, c: 0 });
      yield r.w8(220);
      r.to({ sy: 0.88, b: 12 * d, oL: 0, oR: 0, c: 0.7 }, 1.6);
      const to = 0.24 + (i + 1) * 0.152;
      slide(r, h, "y", r.base + 40 * to, 200, spring2);
      slide(r, h, "air", to, 220, spring2);
      S.pat();
      r.tw("soot", 0.06 * i, 80);
      yield r.w8(210);
    }
    // A strip of tape over it. As good as new.
    h.plug = true;
    h.patch = true;
    h.sqV = 1.6;
    r.tw("soot", 0, 300);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 0.5, oR: 0.5, c: 0.4, sy: 0.94 });
    r.tw("dizzy", 0.8, 100);
    yield r.w8(500);
    const [sx, sy] = s.skull();
    s.to({ rg: 1, rx: 18, ry: 88, lg: 1, lx: 12, ly: 88 });
    yield arc(r, h, sx, sy + 50, 36, 520);
    shoulders2(h, s);
    s.sqV = -2;
    s.to({ rg: 0, lg: 0, slump: 0.8, lid: 0.4 });
    r.tw("dizzy", 0, 400);
    yield r.w8(300);
    // One of the stars has remained here. It puts it into its pocket.
    r.to({ gx: 0, gy: 6, oL: 1, oR: 1, sy: 1 });
    r.fx("twinkle", { x: 60 + 30 * d, y: 104, vy: -2, s: 1.4, life: 1 });
    yield r.w8(500);
    r.to({ oL: 0.05, oR: 1.1, gy: 0 });
    yield r.w8(500);
  },
};
CLIPS.atlas = function* (r) {
  const d = yield* stage(r, 340),
    s = bones(r, edgeOf(r, d), { d: -d }),
    h = heaven(r, s.x, r.base + 150);
  shoulders2(h, s);
  s.to({ slump: 1.2, lean: 9, lid: 0.35, head: 0, rg: 1, rx: 12, ry: 92, lg: 1, lx: 6, ly: 92 });
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  yield arrives(r, s, r.m.x + 150 * d, 2400);
  s.d = -d;
  for (let i = 0; i < 3; i++) {
    s.q.rattle = 0.7;
    r.fx("drop", off(r, s, i % 2 ? 14 : -14, 84, { vx: i % 2 ? 30 : -30, vy: -20, g: 300, s: 0.8, life: 0.6 }));
    yield r.w8(230);
  }
  r.to({ gy: -4, oL: 1.4, oR: 1.4 });
  yield r.w8(300);
  // Just for a moment. It only has to tie its shoe.
  s.to({ lid: 0.9, brow: -0.8, head: -4, lean: 14 });
  yield strolls(r, s, r.m.x + 84 * d, 90);
  r.to({ gx: 5 * d, gy: -2, oL: 0.9, oR: 1.2, b: -4 * d });
  yield r.w8(350);
  yield* nods(r, 1);
  h.move = null;
  s.to({ rx: 24, lx: 20 });
  r.to({ ax: -4, ay: -10, ex: 4, ey: -10, ear: 1.2, b: 0, gy: -6 });
  yield arc(r, h, r.m.x, r.fl + 138, 24, 520);
  h.move = (a) => {
    a.x = r.m.x + r.v.b * 0.9;
    a.y = r.fl + r.m.y - r.y + 40 + 96 * r.v.sy;
    a.rot = r.v.b * 0.7;
  };
  h.back = true; // it lies in the hair, and not on the face
  // Ah.
  S.land(0.8);
  r.kick({ sy: -6, lx: -90, rx: 90 });
  r.to({ sy: 0.8, oL: 1.4, oR: 1.4, gy: -6 });
  s.to({ rg: 0, lg: 0, slump: -0.6, lean: -6, lid: 0.2, head: -14, brow: 0 });
  r.fx("puff", off(r, s, 16 * s.d, 70, { vx: 20 * s.d, vy: -8, s: 0.7, grow: 0.6, life: 0.8 }));
  yield r.w8(500);
  s.d = d;
  yield strolls(r, s, r.m.x + 170 * d, 130);
  s.d = -d;
  yield* ends(r, "atlas", d, s, h);
  if (!s.gone && !s.leaving) s.leave(r);
  if (!h.gone && !h.leaving && Math.abs(h.x - s.x) > 70) h.leave(r);
  else if (!h.gone) {
    const m = h.move;
    h.move = (a, dt) => {
      m(a, dt);
      if (s.gone) a.gone = true;
    };
  }
  rest(r);
};

// ---- a headache ----

// Small, wise, and dressed for war.
function drawOwl(g, a) {
  g.turn(waddle(a, 9) + (a.tilt || 0), 0, 0);
  g.move(0, -bounces(a, 4));
  const f = a.flap2 || 0;
  for (const s of [-1, 1]) g.path(`M${s * 4} -2V0M${s * 4 - 2.4} 0H${s * 4 + 2.4}`, "", "#d98a3a", 2, 1);
  solid(g, "M-15 -8C-17 -26 -12 -36 0 -36C12 -36 17 -26 15 -8C13 0 -13 0 -15 -8Z", "#a5835f", 3, 0.9);
  solid(g, "M-9 -5C-10 -18 -6 -22 0 -22C6 -22 10 -18 9 -5C7 -1 -7 -1 -9 -5Z", "#ecdcc0", 1.4, 0.9);
  g.path("M-4 -15l2 2l2 -2M1 -11l2 2l2 -2M-5 -8l2 2l2 -2", "", "#a5835f", 1.2, 0.9);
  for (const s of [-1, 1]) {
    g.save();
    g.move(s * 13, -24);
    g.turn(-s * (8 + f * 74), 0, 0);
    solid(g, `M0 0C${s * 6} 4 ${s * 5} 16 ${s * -1} 20C${s * -5} 14 ${s * -4} 4 0 0Z`, "#8d6a48", 1.6, 0.9);
    g.restore();
    knob(g, s * 6 + a.hx * 0.3, -27, 6.6, 6.6, "#f6ecd6", 1.4, 0.9);
    g.oval(s * 6 + a.hx * 0.6, -27 + a.hy * 0.2, 3, 3.6 * Math.max(0.12, a.lid), INK, "", 0, 1);
    if (a.lid > 0.4) g.oval(s * 6 + a.hx * 0.6 + 1, -28.4, 1, 1, WH, "", 0, 1);
  }
  g.path("M-2.4 -24H2.4L0 -19Z", "#e9993f", "#a5651e", 0.9, 1);
  // The helmet is a little too large. It will grow into it.
  if (!a.bare2) {
    solid(g, "M-3 -40Q-13 -56 -2 -58Q14 -57 11 -40Z", "#c33b46", 1.8, 0.9);
    solid(g, "M-14 -33C-15 -45 -7 -48 0 -48C7 -48 15 -45 14 -33Q0 -37 -14 -33Z", "#e2b457", 2.4, 0.9);
  }
}
const owl = (r, x, y, more) => beast(r, x, y, [26, 6, 26, 66], drawOwl, Object.assign({ flap2: 0, tilt: 0, stride: 16, tempo: 3, small: true, sits: 99, flees: 120, legs: 300, bare2: false }, more));
// The top of its head, on the screen.
const crownOf = (r) => [r.m.x - 14, r.fl + r.m.y - r.y + 78 * r.v.sy * r.press - r.lid.down];
const throbs = function* (r, n, hard = 1) {
  for (let i = 0; i < n; i++) {
    r.kick({ sy: -2.4 * hard, ear: 5 * hard });
    r.hat.vy = -70 * hard;
    r.burst("spark", 2, () => ({ x: 44 + rnd(-20, 20), y: 22, vx: rnd(-110, 110), vy: rnd(-120, -30), s: 0.8, life: 0.35 }));
    S.pat();
    yield r.w8(330);
  }
};
// It comes out of there.
function* pops(r, a, x, y, ms = 520) {
  const [cx, cy] = crownOf(r);
  a.x = a.seenX = cx;
  a.y = a.seenY = cy - 8;
  r.hat.vy = -260;
  r.kick({ sy: 5, ear: 12 });
  r.to({ oL: 1.6, oR: 1.6, brow: 0 });
  S.crush();
  r.burst("twinkle", 5, () => ({ x: 46 + rnd(-24, 24), y: 14 + rnd(-14, 14), vx: rnd(-60, 60), vy: rnd(-70, -10), s: rnd(0.8, 1.2), life: 0.8 }));
  slide(r, a, "k", 1, 260, spring2);
  yield arc(r, a, x, y, 46, ms);
  a.sqV = -3;
  S.pat();
}
ENDS.athena = {
  // Born in full armour, and with an opinion on everything.
  *owl2(r, d, m) {
    const o = owl(r, ...crownOf(r), { d: -d, k: 0.2 });
    o.flap2 = 1;
    yield* pops(r, o, r.m.x + 74 * d, r.base);
    o.flap2 = 0;
    m.d = -d;
    startles(m);
    r.to({ gx: 6 * d, gy: 4 });
    yield r.w8(500);
    glad(r, { gx: 5 * d, bl: 0.6 });
    r.burst("heart", 2, (i) => ({ x: 40 + i * 40, y: 24, vy: -26, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(500);
    // It has a look at its father. That crown sits crooked.
    o.tilt = 14;
    yield r.w8(400);
    o.tilt = 0;
    r.to({ oL: 1, oR: 1, c: 0 });
    o.flap2 = 1;
    const flapping = (n) => { for (let i = 0; i < n; i++) r.later(i * 90, () => { o.flap2 = i % 2 ? 1 : 0.2; }); };
    flapping(9);
    yield arc(r, o, r.m.x + 34 * d, r.fl + 92, 20, 700);
    o.d = -d;
    r.hat.vx = -90 * d;
    r.kick({ b: -30 * d });
    S.pat();
    yield r.w8(260);
    r.hat.vx = 60 * d;
    // The beard, too.
    r.tw("beard", 0.86, 160);
    yield r.w8(200);
    r.tw("beard", 1, 260, spring2);
    r.to({ oL: 0.7, oR: 0.7, gx: 4 * d, gy: -4 });
    flapping(6);
    const [cx, cy] = crownOf(r);
    yield arc(r, o, cx, cy + 22, 16, 480);
    o.flap2 = 0;
    // Up there is a good place for somebody who knows better.
    o.move = (a) => {
      const [x, y] = crownOf(r);
      a.x = x + 2;
      a.y = y + 22 - (r.hat.y || 0) * 0.5;
    };
    r.to({ gx: 0, gy: -6, oL: 1, oR: 1, sy: 1.04 });
    o.d = d;
    yield r.w8(500);
    for (const s of [1, -1, 0]) {
      o.hx = 3 * s;
      o.d = s || d;
      r.to({ gx: 6 * s, gy: 0 });
      yield r.w8(330);
    }
    glad(r, { bl: 0.4 });
    yield r.w8(700);
    o.move = null;
    flapping(20);
    arc(r, o, o.x + 220 * d, r.Hh + 60, 30, 1500, inn).then(() => { o.gone = true; });
    r.to({ gx: 5 * d, gy: -6, oL: 1, oR: 1, c: 0 });
    yield* until(r, () => o.gone, 1700);
  },
  // There had been a little more in there.
  *more2(r, d, m) {
    const ITEMS = [
      (g) => {
        solid(g, "M-13 0V-9H13V0Z", "#c2485a", 1.6, 0.9);
        solid(g, "M-11 -9V-17H11V-9Z", "#3f74ad", 1.6, 0.9);
        g.path("M-9 -4.6H9M-7 -13H7", "", "#ffe08a", 1.6, 1);
      },
      (g) => {
        solid(g, "M-9 0H9L6 -8H-6Z", "#e2b457", 1.4, 0.9);
        solid(g, "M-7 -8C-14 -20 -6 -26 0 -26C6 -26 14 -20 7 -8Z", "#f6f0dc", 1.6, 0.9);
        g.glow("", 0, -16, 22, "#ffe9a0", 0.4);
      },
      (g) => {
        solid(g, "M-9 0V-5H9V0ZM-6 -5Q-4 -14 -4 -18H4Q4 -14 6 -5Z", "#2f3558", 1.6, 0.9);
        knob(g, 0, -23, 6, 6, "#2f3558", 1.6, 0.9);
      },
      (g, a) => drawColumn(g, a),
    ];
    const all = [];
    for (let i = 0; i < ITEMS.length; i++) {
      const big = i === 3;
      if (big) {
        r.to({ sy: 0.8, b: -6 * d, oL: 0.8, oR: 0.8 });
        r.squeeze = true;
        yield* throbs(r, 2, 1.4);
        r.squeeze = false;
      }
      const a = put(r, ...crownOf(r), big ? [36, 6, 36, 120] : [18, 4, 18, 32], ITEMS[i], { k: 0.1, up2: 0, high: 80, left: 1, crack: 0 });
      all.push(a);
      yield* pops(r, a, clamp(r.m.x + (70 + i * 32 + (big ? 16 : 0)) * d, 30, r.U - 30), r.base, big ? 640 : 420);
      if (big) {
        S.land(1);
        r.kick({ ear: 8 });
        a.k = 0.7;
      }
      r.to({ gx: 6 * d, gy: 4, oL: 1.3, oR: 1.3 });
      m.d = -d;
      yield r.w8(big ? 600 : 230);
    }
    // It feels light. It feels empty. One could whistle through it.
    r.to({ gx: 0, gy: 0, oL: 1.1, oR: 0.7, b: 8, c: 0 });
    yield r.w8(350);
    r.to({ b: -8, oL: 0.7, oR: 1.1 });
    r.fx("note", { x: 60, y: 18, vx: 4, vy: -22, sway: 5, s: 1, life: 1.1 });
    yield r.w8(420);
    glad(r, { b: 0 });
    yield r.w8(400);
    // Then it wants to count to three.
    r.to(PONDERS);
    yield r.w8(700);
    r.fx("ask", { x: 90, y: 6, vy: -16, s: 1.1, life: 1 });
    r.to({ ex: 0, ey: 0, gx: 6 * d, gy: 2, oL: 1.4, oR: 1.4 });
    yield r.w8(400);
    // Back in with that. All of it.
    for (const a of all.slice().reverse()) {
      const [x, y] = crownOf(r);
      slide(r, a, "k", 0.2, 330);
      yield arc(r, a, x, y - 6, 60, 340);
      a.gone = true;
      r.kick({ sy: -3 });
      r.hat.vy = 60;
      S.pat();
      yield r.w8(60);
    }
    r.to({ gx: 0, gy: 0, oL: 0.9, oR: 0.9, ear: 0.9 });
    yield r.w8(400);
    yield* throbs(r, 1, 0.7);
    r.to({ oL: 0.4, oR: 0.4, c: 0.4 });
    yield r.w8(600);
  },
  // It was not wisdom. It was somebody with a drum.
  *drum(r, d, m) {
    const k = quietly(r, 0.1, r.m.x - 14, -d, { flees: 150 });
    k.y = crownOf(r)[1];
    yield* pops(r, k, r.m.x + 76 * d, r.base);
    const b = put(r, k.x - 24 * d, r.base + 12, [16, 14, 16, 16], (g, a) => {
      solid(g, "M-12 -9H12V9H-12Z", "#d8394f", 2.4, 0.9);
      g.path("M-12 -9L-4 9L4 -9L12 9", "", "#ffe08a", 1.4, 1);
      g.oval(0, -9, 12.4, 4, "#fbfaf7", "#c9b89a", 1.4, 1);
      const q = a.hit2;
      g.path(`M${f1(-2)} ${f1(-26 + q * 14)}L${f1(-14)} ${f1(-34 + q * 4)}M4 ${f1(-12 - q * 14)}L16 ${f1(-30 - q * 4)}`, "", "#8f6440", 2.4, 1);
    }, { hit2: 0, k: 0.1 });
    grows(r, b, 160);
    b.move = (a) => {
      a.x = k.x - 22 * d;
      a.y = r.base + 12;
      a.gone = k.gone;
    };
    // It has not noticed yet that it is outside.
    r.to({ gx: 6 * d, gy: 4, oL: 1.4, oR: 1.4 });
    k.eyes = true;
    for (let i = 0; i < 8; i++) {
      b.hit2 = i % 2;
      b.sqV = -1.4;
      k.sqV = 1.4;
      S.pat();
      r.fx("note", off(r, b, rnd(-10, 10), 24, { vx: rnd(-20, 20), vy: -30, sway: 4, s: 0.8, life: 0.7 }));
      if (i === 4) r.to({ oL: 0.5, oR: 0.5, gy: 2 });
      yield r.w8(150);
    }
    k.beak = 0;
    yield r.w8(200);
    k.beak = 1;
    r.fx("bang", off(r, k, 0, 60, { vy: -16, s: 0.9, life: 0.5 }));
    yield r.w8(400);
    k.beak = 0;
    // Silence. Is it not beautiful?
    r.to({ gx: 0, gy: -2, oL: 0, oR: 0, c: -1, sy: 1.04, ear: 0.5 }, 0.6);
    r.burst("twinkle", 3, (i) => ({ x: 34 + i * 26, y: 24, vy: -8, s: 0.9, life: 1 }));
    yield r.w8(1100);
    // Its fingers itch. If it had any.
    b.hit2 = 1;
    b.sqV = -1.4;
    S.pat();
    r.to({ oL: 0.6, oR: 0, gx: 4 * d, c: 0.4 });
    yield r.w8(400);
    b.hit2 = 0;
    b.sqV = -1.4;
    S.pat();
    yield r.w8(300);
    // Then at least with something under it.
    const p = put(r, r.m.x + 30 * d, r.fl + 40, [26, 12, 26, 20], (g) => {
      g.size(0.62, 0.62);
      drawPillow(g, 0);
    }, { k: 0.1 });
    grows(r, p, 200);
    yield r.w8(220);
    yield arc(r, p, b.x, r.base + 30, 26, 340);
    b.sqV = -3;
    S.pat();
    glad(r, { gx: 5 * d });
    for (let i = 0; i < 6; i++) {
      b.hit2 = i % 2;
      p.sqV = -2;
      k.sqV = 1.4;
      if (i % 2) r.kick({ b: 20 });
      r.fx("note", off(r, p, rnd(-10, 10), 14, { vx: rnd(-10, 10), vy: -18, sway: 4, s: 0.45, life: 0.6 }));
      yield r.w8(170);
    }
    k.eyes = false;
    yield r.w8(200);
    p.leave(r);
  },
};
CLIPS.athena = function* (r) {
  const d = yield* stage(r, 290);
  // Something in there is knocking, and it is not the heart.
  r.to({ oL: 0.6, oR: 0.6, brow: -0.7, ex: -34, ey: -2, ear: 0.7, c: 0.5, gy: 2 });
  yield* throbs(r, 3);
  r.to({ b: 7 });
  yield* throbs(r, 1);
  // The doctor comes. It is a smith, but it has time.
  const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, flees: 260, up5: 0, holds: (g, a) => {
    g.save();
    g.turn(-70 * a.up5 + 20, 0, 0);
    g.path("M0 0L16 -8", "", "#8f6440", 2.6, 1);
    solid(g, "M12 -18L24 -4L18 0L6 -13Z", "#8d95a6", 1.6, 0.9);
    g.restore();
  } });
  slide(r, m, "x", r.m.x - 52 * d, clamp(Math.abs(m.x - r.m.x) * 3, 900, 2000), glide);
  yield* throbs(r, 3, 1.2);
  yield* until(r, () => Math.abs(m.x - r.m.x + 52 * d) < 6, 1200);
  r.to({ gx: -5 * d, gy: 5, ex: 0, ey: 0, b: 0, oL: 1, oR: 1 });
  yield r.w8(400);
  // Does it hurt there? Up it goes, on the shoulder.
  const [cx, cy] = crownOf(r);
  yield arc(r, m, cx - 30 * d, cy + 2, 26, 420);
  m.sqV = -2;
  r.kick({ sy: -2, b: -20 * d });
  r.to({ gx: 0, gy: -7, oL: 1.2, oR: 1.2, sy: 0.96 });
  m.move = (a) => {
    a.x = r.m.x - (a.back4 || 44) * d;
    a.y = r.fl + r.m.y - r.y + 74 * r.v.sy;
  };
  m.back4 = Math.abs(m.x - r.m.x);
  yield r.w8(300);
  for (let i = 0; i < 2; i++) {
    yield slide(r, m, "up5", 1, 240, out);
    r.squeeze = i > 0;
    yield slide(r, m, "up5", -0.3, 90, inn);
    r.kick({ sy: -5, ear: 9 });
    r.hat.vy = 120;
    S.pat();
    r.burst("spark", 4, () => ({ x: 40 + rnd(-14, 14), y: 26, vx: rnd(-130, 130), vy: rnd(-120, -20), s: 0.9, life: 0.35 }));
    yield r.w8(330);
  }
  r.squeeze = false;
  // It is coming.
  m.move = null;
  arc(r, m, r.m.x - 70 * d, r.base, 20, 360);
  r.to({ sy: 0.84, oL: 1.5, oR: 1.5, gy: -6 });
  yield* tremble(r, 4);
  yield r.w8(520);
  yield* ends(r, "athena", d, m);
  if (!m.gone && !m.leaving) m.leave(r);
  rest(r);
};

// ---- gold ----

// All that it has touched. It is itself, but one can not eat it.
function golden(g, d, deep = 3) {
  solid(g, d, "#f5c73d", deep, 0.95);
}
const COIN = ["#f5c73d", "#b07d1c"];
// The same beard, out of something hard.
function godsBeard(g, col, dark) {
  solid(g, "M-19 -20C-24 -14 -21 -8 -16 -8C-16 -2 -9 0 -6 -2C-3 2 4 2 7 -2C11 0 17 -2 17 -8C22 -8 24 -14 20 -20Q0 -14 -19 -20Z", col, 2.6, 0.95);
  g.path("M-14 -14q-3 3 0 5M-6 -10q-3 3 0 5M7 -10q3 3 0 5M15 -14q3 3 0 5M0 -8q-2 3 1 5", "", dark, 1.6, 0.9);
  solid(g, "M0 -21C-5 -26 -13 -25 -18 -19C-13 -15 -6 -15 0 -19C6 -15 13 -15 18 -19C13 -25 5 -26 0 -21Z", col, 1.8, 0.95);
}
const GILDED = {
  cheese: ["M-17 0V-11L14 -21Q18 -14 18 0Z", "M-15 -9L17 -11M-6 -4h0.2M6 -5h0.2M10 -15h0.2", (g) => { for (const [x, y] of [[-6, -4], [7, -5], [10, -14]]) g.oval(x, y, 2.4, 2, COIN[1], "", 0, 0.8); }],
  flower: ["M-11 0L-9 -13H9L11 0ZM-2 -13V-24H2V-13ZM0 -24C-13 -22 -15 -36 -5 -36C-7 -46 7 -46 5 -36C15 -36 13 -22 0 -24Z", "M-9 -9H9M-5 -36Q0 -33 5 -36M0 -24V-31"],
  duck: ["M-26 -14C-34 -20 -34 -26 -30 -28C-24 -20 -14 -24 -6 -26C-12 -36 -8 -50 6 -50C20 -50 24 -38 20 -30C32 -28 32 -6 18 -2H-16C-22 -4 -26 -8 -26 -14Z", "M18 -40L30 -37L18 -33M-14 -14Q0 -22 10 -12", (g) => g.oval(10, -41, 2, 2.6, COIN[1], "", 0, 1)],
  tab: ["M-33 0L-34 -33L-31 -76H2L31 -46L34 0Z", "M2 -76L6 -49L31 -46", (g) => {
    for (const x of [-13, 13]) g.oval(x, -31, 4.6, 7.4, COIN[1], "", 0, 1);
    godsBeard(g, "#f5c73d", COIN[1]);
    golden(g, "M-37 -72C-46 -80 -40 -92 -30 -90C-28 -102 -10 -104 -6 -96C2 -100 12 -92 8 -84C14 -76 8 -68 2 -70Z", 3);
    g.path("M-36 -76Q-14 -66 6 -76", "", COIN[1], 2.4, 1);
  }],
};
// Whatever it is: one sees it through gold. shine: a gleam that wanders over it.
function drawGolden(g, a) {
  const S2 = GILDED[a.of2];
  golden(g, S2[0], 4);
  g.path(S2[1], "", COIN[1], 1.5, 0.9);
  if (S2[2]) S2[2](g);
  const p = ((a.age * 0.45) % 1) * 2.4 - 0.7;
  if (p > 0 && p < 1) {
    g.save();
    g.clip(S2[0]);
    const x = mix(-34, 34, p);
    g.path(`M${f1(x - 6)} 4L${f1(x + 10)} -90L${f1(x + 18)} -90L${f1(x + 2)} 4Z`, "#fff6cf", "", 0, 0.75);
    g.restore();
  }
}
const gilded = (r, x, y, of2, more) => put(r, x, y, [40, 6, 40, 110], drawGolden, Object.assign({ of2, low: 0 }, more));
const glitters = (r, a, n = 6, up = 20) => r.burst("twinkle", n, () => off(r, a, rnd(-26, 26), rnd(0, up * 2), { vx: rnd(-30, 30), vy: rnd(-40, 0), s: rnd(0.8, 1.3), life: 0.8 }));
ENDS.midas = {
  // It would like to have had something for supper.
  *supper(r, d, m) {
    const c = put(r, r.m.x + 154 * d, r.base, [22, 4, 22, 28], drawCheese, { d });
    grows(r, c, 260);
    m.joy = false;
    yield r.w8(200);
    r.fx("heart", off(r, m, 0, 40, { vy: -22, sway: 5, s: 0.8, life: 1.1 }));
    yield slide(r, m, "x", c.x - 27 * d, 700);
    m.d = d;
    yield r.w8(200);
    // Clonk.
    c.gone = true;
    const q = gilded(r, c.x, r.base, "cheese", { sudden: true, d });
    glitters(r, q);
    S.pat();
    m.sqV = -2;
    m.shake = 3;
    r.to({ gx: 6 * d, gy: 3, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      yield slide(r, m, "x", q.x - 21 * d, 90, inn);
      S.crush();
      q.shake = 1;
      r.fx("spark", off(r, q, -16 * d, 12, { vx: -70 * d, vy: -60, s: 0.8, life: 0.3 }));
      yield slide(r, m, "x", q.x - 28 * d, 160);
      yield r.w8(100);
    }
    // One tooth less. It is of gold, too, by now.
    m.lid = 0;
    r.fx("drop", off(r, m, 10 * d, 18, { vy: 10, g: 200, s: 0.7, life: 0.6 }));
    yield r.w8(400);
    r.to({ brow: -0.6, oL: 1, oR: 1 });
    yield r.w8(300);
    m.d = -d;
    r.fx("ask", off(r, m, 0, 40, { vy: -14, s: 0.8, life: 0.8 }));
    yield slide(r, m, "x", r.m.x + 76 * d, 500);
    yield r.w8(200);
    // Please take it back.
    m.sqV = 2;
    r.to({ brow: 0, oL: 0.7, oR: 0.7, c: -0.3, gx: 5 * d, gy: 4 });
    yield* nods(r, 1);
    yield* snaps(r, d);
    m.gilds = false;
    r.burst("bubble", 5, () => off(r, m, rnd(-14, 14), rnd(4, 26), { vx: rnd(-20, 20), vy: -30, s: 0.7, life: 0.8 }));
    q.gone = true;
    const c2 = put(r, q.x, r.base, [22, 4, 22, 28], drawCheese, { d, sudden: true });
    glitters(r, c2, 4);
    yield r.w8(300);
    m.d = d;
    m.joy = true;
    yield slide(r, m, "x", c2.x - 24 * d, 420);
    for (let i = 0; i < 4; i++) {
      m.sqV = -1.4;
      S.crush();
      slide(r, c2, "k", 1 - (i + 1) * 0.22, 120);
      r.burst("crumb", 2, () => off(r, c2, rnd(-8, 8), 10, { vx: rnd(-50, 50), vy: rnd(-90, -30), g: 480, s: 0.8, life: 0.5 }));
      yield r.w8(230);
    }
    r.fx("heart", off(r, m, 0, 40, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    glad(r, { gx: 5 * d });
    yield r.w8(800);
    c2.leave(r);
  },
  // Thank you. That is really very kind. May I shake your...
  *handshake(r, d, m) {
    r.to({ gx: 5 * d, gy: 4, oL: 0.8, oR: 0.8, c: -0.4 });
    yield slide(r, m, "x", r.m.x + 52 * d, 600);
    m.d = -d;
    m.joy = true;
    yield r.w8(300);
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 48, b: 9 * d });
    yield r.w8(330);
    // Oh.
    r.to({ oL: 1.6, oR: 1.6 });
    r.kick({ ear: 6 });
    yield r.w8(220);
    const X = r.m.x,
      g2 = gilded(r, X, r.fl, "tab", { d: 1, k: 1, sudden: true });
    glitters(r, g2, 12, 44);
    S.pat();
    r.m.qx = r.m.qy = 0.02;
    m.joy = false;
    startles(m);
    yield r.w8(900);
    // It walks round it. It knocks. It is not at home.
    yield slide(r, m, "x", X + 66 * d, 260);
    r.fx("bang", off(r, m, 0, 40, { vy: -16, s: 0.9, life: 0.5 }));
    yield r.w8(500);
    // A bird comes past. Statues are there for that.
    const k = bird(r, edgeOf(r, -d), r.fl + 230, ["#aab2c8", "#8d97b5", "#5f6888", "#e9993f", "#dfe4f0"], { d, fly: true, k: 0.9 });
    k.move = null;
    yield arc(r, k, X - 8, r.fl + 92, -10, 900, out);
    k.fly = false;
    k.y = r.fl + 90;
    S.pat();
    yield r.w8(600);
    k.d = -k.d;
    yield r.w8(500);
    // The mouse has an idea. Water helps against everything.
    const p = put(r, m.x + 14 * d, r.base, [16, 4, 16, 26], (g, a) => {
      g.turn(a.tips, -10 * 1, 0);
      g.path("M-12 -20Q0 -36 12 -20", "", "#8d95a6", 1.6, 1);
      solid(g, "M-12 -21H12L9 0H-9Z", "#7fa3d8", 2, 0.9);
      g.oval(0, -21, 12, 3, "#7fc4f0", "#4a7fc4", 1, 1);
    }, { tips: 0, d });
    grows(r, p, 200);
    m.d = d;
    yield r.w8(350);
    m.d = -d;
    p.d = -d;
    arc(r, m, X + 58 * d, r.base, 10, 200);
    yield arc(r, p, X + 56 * d, r.base + 56, 26, 300);
    slide(r, p, "tips", 100, 160);
    k.fly = true;
    arc(r, k, edgeOf(r, -d), r.fl + 260, 0, 1200, inn).then(() => { k.gone = true; });
    yield r.w8(120);
    for (let i = 0; i < 4; i++) wetSplash(r, X + rnd(-20, 30), r.fl + 30 + i * 12, 7, 1);
    S.land(0.6);
    g2.shake = 5;
    yield r.w8(260);
    g2.gone = true;
    r.m.qx = r.m.qy = 1;
    r.burst("bit", 16, () => ({ x: rnd(26, 94), y: rnd(30, 100), vx: rnd(-170, 170), vy: rnd(-220, -40), g: 560, vr: rnd(-500, 500), col: "#f5c73d", s: rnd(1, 1.8), life: 0.9 }));
    r.tw("wet", 0.6, 100);
    r.kick({ sy: 5, ear: 12, b: 60 });
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.4, oR: 1.4 });
    p.gone = true;
    yield r.w8(400);
    yield* shakesHead(r, 5);
    r.tw("wet", 0, 700);
    m.gilds = false;
    m.joy = true;
    // From now on: only from a distance.
    yield go(r, clamp(X - 40 * d, r.lo, r.hi), { v: 70, rate: 9, lean: -4 });
    r.to({ gx: 6 * d, gy: 3, oL: 0.6, oR: 0.6, [d > 0 ? "ex" : "ax"]: 12 * d, [d > 0 ? "ey" : "ay"]: 4 });
    m.sqV = 2;
    yield r.w8(700);
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, gx: 4 * d });
    yield r.w8(400);
  },
  // It does not suit everybody.
  *ducky(r, d, m) {
    const k = quietly(r, 1, edgeOf(r, d), -d, { flees: 120, sees: [m.x, 20] });
    slide(r, k, "x", r.m.x + 190 * d, clamp(Math.abs(k.x - r.m.x) * 3, 1000, 2100), glide);
    m.d = d;
    r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
    yield* until(r, () => Math.abs(k.x - r.m.x - 190 * d) < 20, 2200);
    m.joy = true;
    // It only wanted to say hello.
    yield slide(r, m, "x", k.x - 42 * d, 600);
    m.sqV = 2;
    yield r.w8(160);
    k.gone = true;
    const g2 = gilded(r, k.x, r.base, "duck", { d: -d, sudden: true });
    glitters(r, g2, 9, 26);
    S.pat();
    m.joy = false;
    startles(m);
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3 });
    yield r.w8(900);
    // It can not be left like that. A rubber duck that does not float.
    yield* halts2(r, d);
    r.to({ brow: 0.5, oL: 0.8, oR: 0.8 });
    yield go(r, g2.x - 74 * d, { v: 110, rate: 12, lean: 6 });
    m.d = -d;
    slide(r, m, "x", g2.x + 60 * d, 500);
    r.to({ gx: 6 * d, gy: 3, brow: 0, oL: 0.8, oR: 1.2 });
    yield r.w8(400);
    yield* snaps(r, d);
    g2.shake = 5;
    yield r.w8(330);
    g2.gone = true;
    const k2 = quietly(r, 1, g2.x, -d, { flees: 120, sudden: true });
    k2.shake = 6;
    // It shakes it off, like water.
    for (let i = 0; i < 7; i++) {
      k2.nod = i % 2 ? 14 : -14;
      r.burst("bit", 4, () => off(r, k2, rnd(-16, 16), rnd(10, 50), { vx: rnd(-190, 190), vy: rnd(-200, -30), g: 520, vr: rnd(-500, 500), col: "#f5c73d", s: rnd(0.9, 1.5), life: 0.8 }));
      if (i % 2) S.pat();
      yield r.w8(95);
    }
    k2.nod = 0;
    m.gilds = false;
    k2.beak = 1;
    r.to({ oL: 1.1, oR: 1.1, gx: 6 * d });
    yield r.w8(400);
    k2.beak = 0;
    glad(r, { gx: 5 * d });
    r.burst("heart", 2, (i) => off(r, i ? m : k2, 0, 50, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
    // There is gold all over the floor. Nobody has seen anything.
    r.to({ gy: 6, gx: 0, oL: 1.1, oR: 1.1, c: 0 });
    yield r.w8(400);
    yield* looksAround(r, 240);
    r.to({ sy: 0.8, b: 6 * d, gy: 6 });
    yield r.w8(300);
    glad(r, { sy: 1, b: 0, gy: 0 });
    yield r.w8(400);
  },
};
// Snap. That is all that it takes, if one is a god.
function* snaps(r, d) {
  r.to({ ex: 14 * d, ey: -12, ear: 1.4, b: 4 * d, oL: 0.8, oR: 0.8 });
  yield r.w8(260);
  r.kick({ ear: 14, ex: -120 });
  r.burst("spark", 6, () => ({ x: 98 + rnd(-6, 6), y: 14 + rnd(-6, 6), vx: rnd(-140, 140), vy: rnd(-140, 60), s: 0.9, life: 0.35 }));
  S.pat();
  yield r.w8(200);
  r.to({ ex: 0, ey: 0, b: 0 });
}
function* halts2(r, d) {
  r.to({ gx: 6 * d, gy: 2, b: 5 * d });
  yield r.w8(300);
  yield* shakesHead(r, 3);
}
CLIPS.midas = function* (r) {
  const d = yield* stage(r, 350),
    m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 0.2, legs: 700, flees: 260, gilds: false });
  // Somebody would like to have something. They all would.
  r.to({ gx: 7 * d, oL: 1, oR: 1 });
  yield slide(r, m, "x", r.m.x + 100 * d, clamp(Math.abs(m.x - r.m.x) * 4, 1000, 2300), glide);
  m.sees = [r.m.x, r.fl + 110];
  for (let i = 0; i < 2; i++) {
    m.sqV = 2;
    yield r.w8(230);
  }
  // Coins. It draws them into the air.
  for (let i = 0; i < 3; i++) r.later(i * 130, () => r.fx("coin", off(r, m, (-10 + i * 10) * d, 38 + i * 4, { vy: -16, s: 0.8, life: 0.9 })));
  r.to({ oL: 0.6, oR: 1.1, b: 6 * d, gy: 3 });
  yield r.w8(800);
  // It would advise against it. But it is a mouse.
  yield* shakesHead(r, 3);
  m.sqV = 2.6;
  m.joy = true;
  yield r.w8(330);
  r.to({ oL: 0.5, oR: 0.5, gx: 0 });
  yield r.w8(330);
  yield* snaps(r, d);
  m.gilds = true;
  glitters(r, m, 8, 14);
  startles(m);
  m.joy = false;
  yield r.w8(450);
  // It tries it out: at the flower there.
  const f = put(r, clamp(m.x + 44 * d, 24, r.U - 24), r.base, [20, 4, 20, 50], (g, a) => {
    solid(g, "M-11 0L-9 -13H9L11 0Z", "#c9764a", 1.6, 0.9);
    g.path("M0 -13V-28", "", "#5b8a4a", 2.6, 1);
    for (let i = 0; i < 5; i++) {
      const w = i * 1.257 - 1.57;
      g.oval(Math.cos(w) * 7, -34 + Math.sin(w) * 7, 5.4, 5.4, "#ff9fc0", "#d85a88", 1, 1);
    }
    g.oval(0, -34, 4, 4, "#ffd84d", "", 0, 1);
    void a;
  });
  grows(r, f, 220);
  m.d = d;
  m.sees = [f.x, 20];
  yield r.w8(330);
  yield slide(r, m, "x", f.x - 26 * d, 260);
  f.gone = true;
  const q = gilded(r, f.x, r.base, "flower", { sudden: true });
  glitters(r, q, 7, 20);
  S.pat();
  m.joy = true;
  m.sees = null;
  arc(r, m, m.x, r.base, 26, 330);
  r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
  yield r.w8(700);
  slide(r, q, "x", f.x + 6 * d, 100);
  yield* ends(r, "midas", d, m);
  if (!m.gone && !m.leaving) m.leave(r);
  if (!q.gone) q.leave(r);
  rest(r);
};

// ---- somebody with difficult hair ----

// She is made of paper, too. gaze: how far her eyes are open. towel: how much of it is under a towel. bows2: ribbons. shades: glasses.
function drawMedusa(g, a) {
  g.turn(waddle(a, 5) + (a.tilt || 0), 0, 0);
  g.move(0, -bounces(a, 4));
  const t = a.age,
    n = 1 - a.towel;
  // Every one of them looks somewhere else.
  for (let i = 0; i < 7; i++) {
    const w = -100 + i * 33,
      q = Math.sin(t * (1.3 + (i % 3) * 0.3) + i * 1.9) * (a.calm2 ? 3 : 9),
      l = (i % 2 ? 27 : 21) * mix(0.25, 1, n) * (a.calm2 ? 0.92 : 1),
      k = ((w + q - 90) * Math.PI) / 180,
      x0 = -8 + i * 3.6,
      y0 = -53 + Math.abs(i - 3) * 1.4,
      x1 = x0 + Math.cos(k) * l,
      y1 = y0 + Math.sin(k) * l,
      mx = (x0 + x1) / 2 + Math.sin(t * 2 + i) * 4 * n,
      my = (y0 + y1) / 2 - 3,
      c = i % 2 ? "#5fb07a" : "#7cc48c";
    if (n < 0.1) break;
    const line2 = `M${f1(x0)} ${f1(y0 + 4)}Q${f1(mx)} ${f1(my)} ${f1(x1)} ${f1(y1)}`;
    g.path(line2, "", "#2f6b4a", 6.4 * n, 1);
    g.path(line2, "", c, 4.2 * n, 1);
    g.save();
    g.move(x1, y1);
    g.turn((k * 180) / Math.PI, 0, 0);
    g.size(n, n);
    solid(g, "M-4 -3.4C0 -5.4 8 -4 8.6 0C8 4 0 5.4 -4 3.4Z", c, 1.2, 0.9);
    g.oval(3, -1.8, 1.1, 1.2, INK, "", 0, 1);
    if (Math.sin(t * 1.1 + i * 2.2) > 0.86) g.path("M8 0h4l2 -1.6M12 0l2 1.6", "", "#d8394f", 1, 1);
    g.restore();
    // A bow, halfway down: nearer to the head it would look like a fin.
    if (a.ribbons > i) {
      g.save();
      g.move(0.2 * x0 + 0.5 * mx + 0.3 * x1, 0.2 * (y0 + 4) + 0.5 * my + 0.3 * y1);
      g.turn(((k * 180) / Math.PI) * 0.5 + 45, 0, 0);
      solid(g, "M0 0L-5.4 -3.4Q-6.6 0 -5.4 3.4ZM0 0L5.4 -3.4Q6.6 0 5.4 3.4Z", ["#ff9fc0", "#ffd84d", "#7fa3ff"][i % 3], 0.8, 0.9);
      g.oval(0, 0, 1.6, 1.8, ["#ff9fc0", "#ffd84d", "#7fa3ff"][i % 3], "#5b4b60", 0.7, 1);
      g.restore();
    }
  }
  solid(g, "M-19 0L-18 -52H6L20 -38L21 0Z", "#f4f8f2", 3.4, 0.9);
  g.path("M6 -52L9 -40L20 -38Z", "#d3e0d0", "", 0, 1);
  solid(g, "M-20 0L-19 -14Q0 -8 20.6 -14L21.4 0Z", "#8d6ab0", 1.4, 0.9);
  if (a.towel > 0.05) {
    g.save();
    g.move(-3, -48);
    g.size(1, a.towel);
    solid(g, "M-20 2C-24 -16 -12 -36 2 -36C18 -36 26 -16 19 2Q0 9 -20 2Z", "#ff9fc0", 3, 0.9);
    g.path("M-14 -4Q-2 -14 -4 -34M10 -2Q12 -16 2 -34", "", "#d85a88", 1.6, 0.9);
    g.restore();
  }
  const e = a.gaze;
  for (const s of [-1, 1]) {
    const x = 0.6 + s * 7.4 + a.hx * 0.8,
      y = -26 + a.hy * 0.4;
    if (e > 0.15 && a.lid > 0.2) {
      if (e > 0.7 && !a.shades) g.glow("", x, y, 13, "#a6ffb8", 0.5);
      g.oval(x, y, 4.2, 5.4 * Math.min(1, e), WH, "#2f6b4a", 1, 1);
      g.oval(x + a.hx * 0.3, y, 1.3, 4 * Math.min(1, e), "#2f8f4a", "", 0, 1);
    } else g.path(`M${f1(x - 4)} ${f1(y)}Q${f1(x)} ${f1(y + (a.joy ? -4 : 3.4))} ${f1(x + 4)} ${f1(y)}`, "", INK, 1.9, 1);
    g.path(`M${f1(x + s * 3)} ${f1(y - 4)}l${s * 3} -2.6M${f1(x + s * 4)} ${f1(y - 1.6)}l${s * 3.6} -0.8`, "", INK, 1.4, 1);
    if (a.shades) solid(g, `M${f1(x - 6.4)} ${f1(y - 5)}H${f1(x + 6.4)}Q${f1(x + 6.6)} ${f1(y + 6)} ${f1(x)} ${f1(y + 6)}Q${f1(x - 6.6)} ${f1(y + 6)} ${f1(x - 6.4)} ${f1(y - 5)}Z`, "#23263a", 1.4, 0.9);
  }
  if (a.shades) g.path(`M${f1(-6 + a.hx * 0.8)} -30H${f1(8 + a.hx * 0.8)}`, "", "#23263a", 2, 1);
  g.path(`M${f1(-1.6 + a.hx * 0.6)} -16Q${f1(1 + a.hx * 0.6)} ${a.joy ? -13 : -17} ${f1(3.8 + a.hx * 0.6)} -16`, "", "#c2485a", 2, 1);
}
const gorgon = (r, x, more) => beast(r, x, r.base, [44, 6, 44, 100], drawMedusa, Object.assign({ gaze: 0, towel: 1, ribbons: 0, shades: false, calm2: false, tilt: 0, stride: 22, tempo: 3, sits: 99, flees: 130, legs: 420 }, more));
// What has been looked at by her, cut out of grey stone.
const STONES = {
  tab: GILDED.tab,
  duck: GILDED.duck,
  mouse: ["M-20 -2Q-26 -4 -34 -1Q-24 -9 -16 -8C-16 -18 -4 -22 4 -18C4 -28 16 -26 13 -17C20 -14 24 -10 24 -7Q20 -2 12 0H-14Z", "M6 -18Q4 -12 9 -12", (g) => g.oval(14, -11, 1.8, 2, "#7d8293", "", 0, 1)],
};
function drawStoned(g, a) {
  const S2 = STONES[a.of2];
  solid(g, S2[0], "#b9becb", 5, 0.95);
  g.path(S2[1], "", "#7d8293", 1.7, 0.9);
  if (a.of2 === "tab") {
    for (const x of [-13, 13]) g.oval(x, -31, 5.2, 8.4, "#8d92a3", "", 0, 1);
    solid(g, "M-37 -72C-46 -80 -40 -92 -30 -90C-28 -102 -10 -104 -6 -96C2 -100 12 -92 8 -84C14 -76 8 -68 2 -70Z", "#b9becb", 3, 0.95);
    godsBeard(g, "#c6cad6", "#7d8293");
  } else if (S2[2]) S2[2](g);
  const c = a.cracked;
  if (c > 0.05) g.path(`M-10 -70L${f1(-4)} ${f1(mix(-70, -52, c))}L-12 ${f1(mix(-60, -36, c))}L2 ${f1(mix(-52, -16, c))}M16 -56L10 ${f1(mix(-56, -40, c))}L20 ${f1(mix(-50, -22, c))}`, "", "#5f6475", 1.8, c);
}
const stoned = (r, x, y, of2, more) => put(r, x, y, [40, 6, 40, 110], drawStoned, Object.assign({ of2, cracked: 0, sudden: true, low: 0 }, more));
const petrifies = (r, a, n = 6, up = 22) => r.burst("dust", n, () => off(r, a, rnd(-22, 22), rnd(4, up * 2), { vx: rnd(-40, 40), vy: rnd(-40, 0), s: rnd(0.8, 1.2), life: 0.6, col: "#b9bfd6" }));
ENDS.medusa = {
  // Look: in there is somebody who understands you.
  *mirror2(r, d, k) {
    r.to({ oL: 0, oR: 0, c: 0.5, gx: 0, b: -5 * d });
    r.squeeze = true;
    yield r.w8(500);
    // It feels about behind itself. It has something for that.
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 40, b: -9 * d });
    yield r.w8(350);
    const g2 = put(r, r.m.x + 36 * d, r.fl + 36, [22, 34, 22, 40], (g, a) => {
      g.path("M0 32V14", "", "#a9782a", 5, 1);
      g.path("M0 32V14", "", "#f0c04a", 3, 1);
      knob(g, 0, -6, 19, 22, "#f0c04a", 3, 0.95);
      g.oval(0, -6, 14.6, 17.6, "#dbeeff", "#a9782a", 1, 1);
      g.path("M-7 -14L3 -20M-8 -5L9 -15", "", WH, 2.6, 0.9);
      void a;
    }, { k: 0.1, d });
    grows(r, g2, 220);
    g2.move = (a) => {
      a.x = r.m.x + (42 + r.v.b * 0.3) * d;
      a.y = r.fl + 40;
    };
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 34, b: 5 * d });
    yield r.w8(350);
    k.gaze = 1;
    k.towel = 0;
    k.sees = [g2.x, g2.y];
    k.sqV = 2;
    r.fx("bang", off(r, k, 0, 84, { vy: -16, s: 1, life: 0.5 }));
    yield r.w8(500);
    // Not bad. Not bad at all.
    yield slide(r, k, "x", g2.x + 40 * d, 420);
    k.joy = true;
    for (const s of [12, -12, 8]) {
      yield slide(r, k, "tilt", s, 260, ease);
      r.fx("twinkle", off(r, k, rnd(-24, 24), rnd(50, 90), { vy: -8, s: 1, life: 0.7 }));
      yield r.w8(230);
    }
    slide(r, k, "tilt", 0, 200);
    r.fx("heart", off(r, k, 0, 90, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(400);
    // May it look now?
    r.squeeze = false;
    r.to({ oL: d > 0 ? 0 : 0.6, oR: d > 0 ? 0.6 : 0, gx: 4 * d });
    yield r.w8(500);
    k.joy = false;
    k.sees = [r.m.x, r.fl + 40];
    k.gaze = 1.2;
    r.fx("ask", off(r, k, 0, 90, { vy: -14, s: 0.9, life: 0.9 }));
    r.to({ oL: 1.2, oR: 1.2, gx: 5 * d });
    yield r.w8(260);
    // One should not have asked.
    g2.move = null;
    const s = stoned(r, r.m.x, r.fl, "tab", {});
    r.m.qx = r.m.qy = 0.02;
    petrifies(r, s, 9, 40);
    S.land(0.7);
    Object.assign(g2, { g: 800, vx: 20 * d, vy: 40, vr: 160 * d, low: 14, bounce: 0.2 });
    startles(k);
    yield r.w8(900);
    // Oops. She pats it with a corner of the towel.
    k.gaze = 0.1;
    k.lid = 0;
    slide(r, k, "x", r.m.x + 54 * d, 300);
    yield r.w8(350);
    for (let i = 0; i < 3; i++) {
      slide(r, k, "tilt", -10 * d * (i % 2 ? 0 : 1), 120);
      s.shake = 2;
      S.pat();
      r.fx("dust", off(r, s, rnd(-20, 20), rnd(20, 70), { vx: rnd(-30, 30), vy: -10, s: 0.8, life: 0.5, col: "#b9bfd6" }));
      yield r.w8(230);
    }
    slide(r, k, "tilt", 0, 150);
    slide(r, s, "cracked", 1, 600);
    for (let i = 0; i < 3; i++) {
      s.shake = 3 + i;
      S.crush();
      yield r.w8(220);
    }
    s.gone = true;
    r.m.qx = r.m.qy = 1;
    r.burst("bit", 14, () => ({ x: rnd(26, 94), y: rnd(26, 100), vx: rnd(-170, 170), vy: rnd(-200, -30), g: 600, vr: rnd(-400, 400), col: "#b9becb", s: rnd(1.1, 2), life: 0.9 }));
    r.kick({ sy: 5, ear: 12 });
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.4, oR: 1.4, gx: 0 });
    yield r.w8(300);
    yield* shakesHead(r, 4);
    // It has crumbs of stone everywhere. But it is polite: it suits you.
    r.to({ oL: 0, oR: 0, c: -1, gx: 4 * d });
    k.joy = true;
    yield* nods(r, 2);
    yield r.w8(400);
    g2.leave(r);
  },
  // Seven times wash, comb, and set.
  *salon(r, d, k) {
    r.to({ oL: 0.12, oR: 0.12, gx: 3 * d, b: 4 * d });
    yield r.w8(500);
    yield slide(r, k, "towel", 0, 300);
    k.gaze = 0;
    k.sqV = 1.6;
    r.fx("steam", off(r, k, 0, 96, { vy: -18, s: 1, life: 0.9 }));
    // They pull in all directions. Even they do not like it.
    for (let i = 0; i < 3; i++) {
      slide(r, k, "tilt", i % 2 ? 9 : -9, 140);
      yield r.w8(200);
    }
    slide(r, k, "tilt", 0, 140);
    r.to({ gy: 0, oL: 0.6, oR: 0.6, c: -0.3 });
    yield r.w8(300);
    // A comb.
    yield slide(r, k, "x", r.m.x + 66 * d, 420);
    const c = put(r, r.m.x + 30 * d, r.fl + 70, [16, 10, 16, 10], (g) => solid(g, "M-14 -5H14V0H12V7H10V0H7V7H5V0H2V7H0V0H-3V7H-5V0H-8V7H-10V0H-14Z", "#e9b87d", 1.4, 0.9), { k: 0.1, d });
    grows(r, c, 180);
    for (let i = 0; i < 8; i++) {
      const s = i % 2;
      r.to({ [d > 0 ? "ex" : "ax"]: (s ? 40 : 26) * d, [d > 0 ? "ey" : "ay"]: s ? -2 : -18, b: 8 * d, gx: 5 * d, gy: -3 });
      arc(r, c, k.x + (s ? 14 : -10) * d, r.base + (s ? 66 : 86), 4, 150);
      k.sqV = 1;
      S.pat();
      if (i === 4) k.calm2 = true;
      yield r.w8(180);
    }
    c.leave(r);
    // And a ribbon for everybody.
    for (let i = 1; i <= 7; i++) {
      k.ribbons = i;
      r.kick(d > 0 ? { ex: 60 } : { ax: 60 });
      S.pat();
      r.fx("twinkle", off(r, k, -24 + i * 6, 80, { vy: -8, s: 0.8, life: 0.6 }));
      yield r.w8(120);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gy: 0 });
    yield r.w8(260);
    // And these, so that something like that does not happen all the time.
    const s2 = put(r, r.m.x + 30 * d, r.fl + 50, [16, 8, 16, 8], (g) => {
      for (const u of [-7.4, 7.4]) solid(g, `M${u - 6.4} -5H${u + 6.4}Q${u + 6.6} 6 ${u} 6Q${u - 6.6} 6 ${u - 6.4} -5Z`, "#23263a", 1.4, 0.9);
      g.path("M-6 -4H7", "", "#23263a", 2, 1);
    }, { k: 0.1 });
    grows(r, s2, 160);
    yield r.w8(180);
    yield arc(r, s2, k.x, r.base + 27, 14, 300);
    s2.gone = true;
    s2.sudden = true;
    k.shades = true;
    k.gaze = 1;
    k.lid = 1;
    k.sqV = 2;
    r.to({ oL: 1.1, oR: 1.1, c: 0 });
    yield r.w8(500);
    // She sees it for the first time. All of it. In colours.
    k.sees = [r.m.x, r.fl + 60];
    k.joy = true;
    r.burst("heart", 3, (i) => off(r, k, -14 + i * 14, 92, { vy: -26, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(500);
    glad(r, { gx: 4 * d, bl: 0.5 });
    slide(r, k, "x", r.m.x + 52 * d, 300);
    yield r.w8(320);
    slide(r, k, "tilt", 12 * -d, 200);
    r.to({ b: 7 * d });
    yield r.w8(900);
    slide(r, k, "tilt", 0, 200);
    r.to({ b: 0 });
  },
  // It is not her fault. It simply happens.
  *garden2(r, d, k) {
    r.to({ oL: 0, oR: 0, c: 0.5, gx: 0, b: -4 * d });
    r.squeeze = true;
    yield r.w8(300);
    k.towel = 0.02;
    k.gaze = 1.1;
    k.d = d;
    // Who goes there?
    const all = [];
    const looks2 = function* (who, of2, x) {
      const w = who(r, edgeOf(r, d), r.base, { d: -d, legs: 500, sits: 99 });
      yield slide(r, w, "x", x, clamp(Math.abs(w.x - x) * 4, 700, 1700), glide);
      k.sees = [w.x, 20];
      k.sqV = 2;
      yield r.w8(200);
      w.gone = true;
      const s = stoned(r, w.x, r.base, of2, { d: -d });
      petrifies(r, s, 5, 14);
      S.pat();
      all.push([s, who, w.x]);
      yield r.w8(260);
    };
    yield* looks2(mouse, "mouse", clamp(k.x + 74 * d, 30, r.U - 30));
    yield* looks2((q, x, y, o) => quietly(q, 1, x, o.d, o), "duck", clamp(k.x + 124 * d, 30, r.U - 30));
    // It has one look between its lids.
    r.squeeze = false;
    r.to({ oL: d > 0 ? 0 : 0.7, oR: d > 0 ? 0.7 : 0, gx: 6 * d });
    yield r.w8(400);
    k.gaze = 0;
    k.lid = 0;
    k.sees = null;
    slide(r, k, "tilt", 10 * d, 300);
    r.fx("drop", off(r, k, 8 * d, 30, { vy: 10, g: 200, s: 0.8, life: 0.7 }));
    yield r.w8(600);
    // Poor thing. It puts a corner round her.
    r.to({ oL: 0.6, oR: 0.6, brow: -0.6, c: 0 });
    yield go(r, k.x - 46 * d, { v: 60, rate: 8, lean: 3 });
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 18, b: 8 * d });
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ey: 70 } : { ay: 70 });
      S.pat();
      yield r.w8(200);
    }
    slide(r, k, "tilt", 0, 200);
    r.to({ brow: 0, oL: 0.9, oR: 0.9, gx: 6 * d });
    yield r.w8(300);
    // It is, after all, somebody.
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield* snaps(r, d);
    for (const [s, who, x] of all) {
      s.shake = 5;
      s.cracked = 1;
      S.crush();
      yield r.w8(200);
      s.gone = true;
      r.burst("bit", 7, () => off(r, s, rnd(-14, 14), rnd(6, 34), { vx: rnd(-140, 140), vy: rnd(-180, -40), g: 560, vr: rnd(-400, 400), col: "#b9becb", s: rnd(0.9, 1.5), life: 0.8 }));
      const w = who(r, x, r.base, { d: -d, sits: 99, sudden: true });
      w.shake = 4;
      w.sqV = 3;
      r.later(700, () => w.goesOff(d, 380));
      yield r.w8(160);
    }
    k.joy = true;
    glad(r, { gx: 4 * d });
    r.fx("heart", off(r, k, 0, 90, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(700);
    // And the towel again. For the way home.
    slide(r, k, "towel", 1, 260, spring2);
    S.fold();
    yield r.w8(600);
  },
};
CLIPS.medusa = function* (r) {
  const d = yield* stage(r, 330),
    k = gorgon(r, edgeOf(r, d), { d: -d });
  r.to({ gx: 7 * d, oL: 1, oR: 1 });
  // She comes straight from the bath.
  yield slide(r, k, "x", r.m.x + 112 * d, clamp(Math.abs(k.x - r.m.x) * 4, 1100, 2300), glide);
  k.lid = 0;
  k.sqV = -1;
  r.fx("drop", off(r, k, -14, 60, { vy: 10, g: 220, s: 0.7, life: 0.6 }));
  yield r.w8(300);
  // There is something moving under there.
  for (let i = 0; i < 2; i++) {
    slide(r, k, "towel", 1.14, 110).then(() => slide(r, k, "towel", 1, 160));
    r.kick({ ear: 6 });
    yield r.w8(330);
  }
  r.to({ oL: 1.3, oR: 0.8, b: 7 * d });
  yield r.w8(350);
  slide(r, k, "towel", 0.5, 220);
  k.sqV = 2;
  yield r.w8(350);
  r.to({ oL: 1.6, oR: 1.6, b: -7 * d, ear: 1.3 });
  r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.5 });
  yield r.w8(500);
  // It has heard of her. One must not look. One must on no account look.
  yield* ends(r, "medusa", d, k);
  k.lid = 1;
  if (!k.gone && !k.leaving) k.leave(r);
  r.squeeze = false;
  r.m.qx = r.m.qy = 1;
  rest(r);
};
