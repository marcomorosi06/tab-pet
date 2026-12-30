// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as a pharaoh. It has everything: a river, a cat, and somebody on its forehead who knows better.

const SAND = "#e6c07b",
  SAND2 = "#d3a75c",
  LAPIS = "#3f66b8";

// ---- it should have a point ----

const LAYERS = 6; // of stones, each as high as its neighbor
// built: how many of its rows are there, and how much of the next one. over: how far it has been turned over.
function drawPyramid(g, a) {
  const W = 92,
    H = 15;
  g.move(0, -a.over * 0.5 * LAYERS * H);
  g.turn(180 * a.over, 0, 0);
  g.move(0, a.over * 0.5 * LAYERS * H);
  for (let i = 0; i < LAYERS; i++) {
    const n = clamp(a.built - i, 0, 1);
    if (n < 0.02) break;
    const w0 = W * (1 - i / (LAYERS + 0.6)),
      w1 = W * (1 - (i + 1) / (LAYERS + 0.6)),
      far = mix(-w0, w0, n),
      y = -i * H;
    // The side that has sun, and the one that has none.
    solid(g, `M${f1(-w0)} ${f1(y)}L${f1(-w1)} ${f1(y - H)}H${f1(Math.min(far, w1))}L${f1(Math.min(far, w0))} ${f1(y)}Z`, SAND, 1.6, 0.9);
    if (far > w0 * 0.3) g.path(`M${f1(w0 * 0.3)} ${f1(y)}L${f1(w1 * 0.3)} ${f1(y - H)}H${f1(Math.min(far, w1))}L${f1(Math.min(far, w0))} ${f1(y)}Z`, SAND2, "", 0, 0.8);
    let d = "";
    for (let k = 0; k < 7 - i; k++) {
      const x = mix(-w0, w0, (k + (i % 2 ? 0.5 : 0.9)) / (7 - i));
      if (x < far - 4 && x < w1 && x > -w1) d += `M${f1(x)} ${f1(y)}V${f1(y - H)}`;
    }
    g.path(d, "", "#b3873f", 1.3, 0.8);
  }
}
const TOP = LAYERS * 15; // how high it is without its point
function drawPoint(g) {
  solid(g, "M-13 0L0 -21L13 0Z", "#ffd35c", 2.4, 0.95);
  g.path("M4 0L0 -21L13 0Z", "#d9a02e", "", 0, 0.8);
  g.path("M-6 -5L-1 -14", "", WH, 1.8, 0.85);
}
// A block on a sledge.
function drawSledge(g, a) {
  g.path("M-22 -2H20Q26 -2 27 -8", "", "#8f6440", 4, 1);
  if (a.load2) solid(g, "M-16 -4V-20H14V-4Z", SAND, 2, 0.9);
  if (a.load2) g.path("M-13 -17H10", "", "#f6dfae", 1.6, 0.8);
}
// Plans, on something that grows at the river. right: whether it is held the right way up.
function drawPlan2(g, a) {
  g.turn(a.flip, 0, 0);
  solid(g, "M-19 -14H19V14H-19Z", "#eadba8", 1.8, 0.9);
  for (const s of [-1, 1]) solid(g, `M-21 ${s * 14 - 3}H21V${s * 14 + 3}H-21Z`, "#d3bd7c", 1.2, 0.9);
  g.path("M-12 8L0 -9L12 8ZM-8 2H8M-4 -4H4", "", LAPIS, 1.8, 1);
  g.path("M15 -7V6M13 4l2 3l2 -3", "", "#c2485a", 1.4, 1);
}
function* hauls(r, d, p, two, s, upTo) {
  // Heave.
  const goes = slide(r, s, "x", p.x + 60 * d, 900, glide);
  for (let i = 0; i < 4; i++) {
    for (const m of two) m.sqV = i % 2 ? 1.4 : -1.4;
    r.fx("drop", off(r, two[i % 2], 0, 24, { vx: rnd(-20, 20), vy: -40, g: 300, s: 0.6, life: 0.5 }));
    r.burst("dust", 1, () => off(r, s, 20 * d, 3, { vx: 30 * d, vy: -10, s: 0.7, life: 0.4, col: SAND }));
    S.pat();
    yield r.w8(210);
  }
  yield goes;
  s.load2 = false;
  p.sqV = -0.7;
  S.land(0.7);
  yield slide(r, p, "built", upTo, 420, glide);
  r.burst("dust", 3, () => off(r, p, rnd(-60, 60), upTo * 13, { vx: rnd(-30, 30), vy: -14, s: 1, life: 0.6, col: SAND }));
}
ENDS.pyramid = {
  // Who really does it.
  *saucer(r, d, p, two, plan) {
    const c = put(r, p.x + 104 * d, r.base, [16, 4, 16, 26], (g) => drawPoint(g));
    grows(r, c, 260);
    glitters(r, c, 5, 12);
    r.to({ gx: 6 * d, gy: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // All of them together. It does not move.
    two.forEach((m, i) => { m.d = -d; slide(r, m, "x", c.x + (20 + i * 20) * d, 420); });
    yield r.w8(460);
    for (let i = 0; i < 4; i++) {
      for (const m of two) m.shake = 2;
      c.shake = 1;
      S.pat();
      yield r.w8(180);
    }
    r.to({ gy: -6, oL: 0.6, oR: 0.6 });
    r.fx("steam", off(r, two[0], 0, 34, { vy: -18, s: 0.7, life: 0.8 }));
    yield r.w8(400);
    // So one leaves it for tomorrow, and turns round.
    r.to({ gx: -5 * d, gy: 2, oL: 0.4, oR: 0.4, c: 0.4 });
    for (const m of two) m.d = d;
    yield r.w8(500);
    const high = Math.min(r.base + 230, r.Hh - 30),
      u = enter(r, new Saucer(r, c.x + 40 * d, r.Hh + 80));
    u.reach = high - r.base;
    yield r.fn("path2", 900, ((x0, y0) => (q) => {
      u.x = mix(x0, c.x, q);
      u.y = mix(y0, high, q);
    })(u.x, u.y), out);
    yield slide(r, u, "beam", 1, 160);
    charms({ up: 1, look: d, hiss: 1 }, 1.2);
    yield r.w8(200);
    yield arc(r, c, c.x, r.base + 130, 0, 600, ease);
    r.fn("path2", 700, ((x0) => (q) => {
      u.x = mix(x0, p.x, q);
      c.x = u.x;
    })(u.x), ease);
    yield r.w8(720);
    yield arc(r, c, p.x, r.base + TOP - 2, 0, 420, ease);
    c.sqV = -2;
    S.pat();
    u.beam = 0;
    p.shake = 1;
    yield r.w8(160);
    u.leave(r);
    yield r.w8(320);
    // Is anything the matter?
    r.to({ gx: 6 * d, gy: -4, oL: 1.4, oR: 1.4, c: 0, ear: 1.2 });
    two.forEach((m) => { m.d = -d; startles(m); });
    glitters(r, c, 7, 12);
    yield r.w8(700);
    // They look at each other. Nobody says anything. That is how it is in all the books.
    r.to({ gy: 2, gx: 6 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(500);
    r.to({ gx: 0, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(400);
    r.to({ sy: 1.1, oL: 0.6, oR: 0.6, gy: -3 });
    yield* FLOURISH.reigns(r);
    c.leave(r);
  },
  // Up there it is warm, and one can see everything.
  *cat4(r, d, p, two, plan) {
    const c = put(r, p.x + 104 * d, r.base, [16, 4, 16, 26], (g) => drawPoint(g));
    grows(r, c, 260);
    glitters(r, c, 5, 12);
    r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(500);
    const k = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.3 });
    yield slide(r, k, "x", p.x + 92 * d, clamp(Math.abs(k.x - p.x) * 3, 900, 2000), glide);
    r.to({ gx: 7 * d, oL: 1.3, oR: 1.3 });
    // Step by step.
    for (let i = 1; i <= 3; i++) {
      k.sqV = -2;
      yield arc(r, k, p.x + (92 - i * 30.6) * d, r.base + (i * TOP) / 3, 26, 330);
      k.sqV = -2.4;
      S.pat();
      r.to({ gy: -i * 2 });
    }
    k.x = p.x;
    yield r.w8(300);
    k.d = -d;
    k.joy = true;
    k.sits = 0;
    yield r.w8(600);
    // Excuse me? That place is taken.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 6, b: 5 * d, oL: 0.8, oR: 0.8 });
    two.forEach((m) => { m.d = -d; m.sees = [k.x, 120]; });
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ey: i % 2 ? 70 : -70 } : { ay: i % 2 ? 70 : -70 });
      yield r.w8(190);
    }
    k.joy = false;
    k.sees = [r.m.x, r.fl + 50];
    yield r.w8(400);
    // It looks at the point. It looks at the pharaoh. It is a goddess, by the way.
    k.lid = 0;
    k.blinks = 0;
    yield r.w8(300);
    k.sees = [r.m.x, r.fl + 200];
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 0.5, oR: 0.5 });
    yield r.w8(400);
    // Then that is how it is. It looks good, seen from here.
    r.to({ b: 7 * d, oL: 0, oR: 0.9, gy: -4 });
    yield r.w8(500);
    glad(r, { gx: 5 * d, gy: -4, bl: 0.4 });
    r.burst("heart", 2, (i) => off(r, k, -10 + i * 20, 90, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(500);
    r.to({ sy: 0.76, b: 10 * d, oL: 0, oR: 0 });
    for (const m of two) m.sqV = -3;
    yield r.w8(700);
    r.to({ sy: 1, b: 0 });
    yield r.w8(300);
    c.leave(r);
    k.y = r.base + TOP;
    k.d = d;
    yield arc(r, k, p.x + 100 * d, r.base, 20, 520);
  },
  // Something had seemed odd to it.
  *upside(r, d, p, two, plan) {
    // They look at it. They look at the plan. They have done exactly what is on there.
    r.to({ gx: 6 * d, gy: -2, oL: 1.2, oR: 0.7 });
    yield r.w8(300);
    p.shake = 1.4;
    const flips2 = function* (to, ms) {
      S.glide();
      r.burst("dust", 6, () => off(r, p, rnd(-80, 80), 6, { vx: rnd(-60, 60), vy: -30, s: 1.2, life: 0.7, col: SAND }));
      yield slide(r, p, "over", to, ms, ease);
      S.land(1);
      r.kick({ sy: -4, ear: 10 });
      two.forEach((m) => { m.sqV = 3; });
    };
    // As it is drawn here. One only has to turn it.
    yield* flips2(1, 900);
    r.to({ oL: 1.5, oR: 1.5, gy: -4 });
    for (let i = 0; i < 6; i++) {
      p.rot = (i % 2 ? 3.4 : -3.4) * (1 - i * 0.1);
      yield r.w8(190);
    }
    p.rot = 0;
    yield r.w8(200);
    // Proud? They are not sure.
    two.forEach((m) => { m.d = -d; m.sees = [r.m.x, r.fl + 60]; });
    r.to({ gx: 0, gy: 4, oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    // It holds it like this. And if it holds it like that?
    slide(r, plan, "flip", 0, 420, ease);
    S.fold();
    yield r.w8(500);
    r.to({ oL: 1.6, oR: 1.6, gy: 2 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(500);
    yield* looksAround(r, 220);
    r.to({ gx: 5 * d, bl: 0.8, oL: 0.9, oR: 0.9, sy: 0.94 });
    yield r.w8(300);
    r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 14, b: 5 * d });
    // Would they, perhaps, once more?
    for (const m of two) r.fx("steam", off(r, m, 0, 34, { vy: -18, s: 0.8, life: 0.8 }));
    yield r.w8(700);
    for (const m of two) m.d = d;
    yield* flips2(0, 800);
    const c = put(r, p.x, r.Hh + 30, [16, 4, 16, 26], (g) => drawPoint(g));
    yield slide(r, c, "y", r.base + TOP - 2, 520, inn);
    c.sqV = -3;
    S.pat();
    glitters(r, c, 7, 12);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d, gy: -4, sy: 1.05 });
    cheers2(r, 14);
    two.forEach((m) => { m.joy = true; m.sqV = 3; });
    yield r.w8(1000);
    c.leave(r);
  },
};
CLIPS.pyramid = function* (r) {
  const d = yield* stage(r, 400),
    p = put(r, r.m.x + 178 * d, r.base, [96, 4, 96, 118], drawPyramid, { built: 0, over: 0, back: true }),
    plan = put(r, r.m.x - 4 * d, r.fl + 34, [24, 20, 24, 20], drawPlan2, { flip: 180, k: 0.1 });
  grows(r, plan, 240);
  plan.move = (a) => {
    a.x = r.m.x + (33 + r.v.b * 0.2) * d;
    a.y = r.fl + 20;
    a.rot = r.v.b * 0.5;
  };
  // It has had an idea. Everybody else has the work.
  r.to({ gy: 6, gx: 4 * d, oL: 0.8, oR: 0.8 });
  yield r.w8(500);
  const two = [0, 1].map((i) => mouse(r, edgeOf(r, d) + i * 20 * d, r.base, { d: -d, sits: 99, legs: 900, flees: 260 })),
    s = put(r, edgeOf(r, d) + 60 * d, r.base, [30, 4, 40, 24], drawSledge, { load2: true, d: -d });
  s.move = null;
  const ropes = put(r, 0, r.base, [4, 4, 4, 4], (g, a) => {
    const x0 = s.x - 26 * d - a.x,
      x1 = two[0].x + 6 * d - a.x;
    if (s.load2) g.path(`M${f1(x0)} -9Q${f1((x0 + x1) / 2)} -6 ${f1(x1)} -12`, "", "#8f6440", 1.8, 1);
  }, { sudden: true, pinned: true });
  ropes.move = (a) => {
    a.x = s.x;
    two.forEach((m, i) => {
      if (s.load2) {
        m.x = s.x - (42 + i * 22) * d;
        m.d = -d;
      }
    });
  };
  r.to({ gx: 6 * d, gy: 1, [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: 6, b: 4 * d, oL: 1, oR: 1 });
  // Three journeys. In truth it was a little more.
  for (let i = 0; i < 3; i++) {
    yield* hauls(r, d, p, two, s, (i + 1) * 2);
    r.kick(d > 0 ? { ey: -60 } : { ay: -60 });
    if (i < 2) {
      // Back with it, empty. There is another one waiting.
      two.forEach((m, k) => {
        m.d = d;
        slide(r, m, "x", p.x + (150 - k * 22) * d, 420);
      });
      yield slide(r, s, "x", p.x + 192 * d, 430);
      s.load2 = true;
      s.sqV = -3;
      S.pat();
      yield r.w8(90);
    }
  }
  s.leave(r);
  ropes.gone = true;
  two.forEach((m, i) => { m.d = -d; slide(r, m, "x", p.x + (104 + i * 24) * d, 300); });
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  yield r.w8(400);
  yield* ends(r, "pyramid", d, p, two, plan);
  for (const a of [plan, ...two]) if (!a.gone && !a.leaving) a.leave(r);
  p.leave(r);
  rest(r);
};

// ---- somebody has slept for a long time ----

// Head, shoulders, and feet next to each other: whoever has made it knew for whom.
const COFFIN = "M-20 0L-21 -8C-21 -13 -22 -16 -24 -23L-31 -54C-33 -64 -30 -70 -23 -73C-21 -75 -22 -79 -22 -84C-22 -98 -13 -106 0 -106C13 -106 22 -98 22 -84C22 -79 21 -75 23 -73C30 -70 33 -64 31 -54L24 -23C22 -16 21 -13 21 -8L20 0Z",
  HOLLOW = "M-15 -3L-16 -9C-16 -14 -17 -17 -19 -24L-25.6 -54C-27 -61 -25 -65.6 -19 -68.6C-15.6 -70.6 -16.6 -76 -16.6 -83C-16.6 -94 -10 -100.6 0 -100.6C10 -100.6 16.6 -94 16.6 -83C16.6 -76 15.6 -70.6 19 -68.6C25 -65.6 27 -61 25.6 -54L19 -24C17 -17 16 -14 16 -9L15 -3Z",
  NEMES = "M-10 -49L-20 -47C-21 -56 -24 -64 -25 -74C-27 -99 -15 -109 0 -109C15 -109 27 -99 25 -74C24 -64 21 -56 20 -47L10 -49C11 -57 13.6 -66 13.6 -76C13.6 -86 8 -91 0 -91C-8 -91 -13.6 -86 -13.6 -76C-13.6 -66 -11 -57 -10 -49Z";
const GILT = "#ffcf5a",
  GILT2 = "#d99a35";
// A flat thing that is dx thick, seen a little from the side.
function slab(g, d, col, dx) {
  for (const rim of [true, false])
    for (let i = 4; i > 0; i--) {
      g.save();
      g.move((dx * i) / 4, 0);
      if (rim) solid(g, d, col, 0, 0.95);
      else g.path(d, col, "", 0, 1);
      g.restore();
    }
}
// What is painted on the lid.
function drawLid2(g) {
  const line = (d, col, w, al = 1) => g.path(d, "", col, w, al);
  solid(g, COFFIN, GILT, 4, 0.95);
  g.save();
  g.clip(COFFIN);
  // The block under its feet.
  g.path("M-26 -9Q0 -5 26 -9V4H-26Z", GILT2, "", 0, 1);
  line("M-26 -9Q0 -5 26 -9", "#a86f22", 1.6);
  // Bands, as if somebody had tied it up. And down the middle what one has to know about him.
  for (const y of [-32, -20]) {
    line(`M-32 ${y}Q0 ${y + 7} 32 ${y}`, "#2f8f86", 6);
    line(`M-32 ${y - 4}Q0 ${y + 3} 32 ${y - 4}M-32 ${y + 4}Q0 ${y + 11} 32 ${y + 4}`, "#fff0b8", 1.4);
  }
  g.path("M-6.4 -40H6.4L5.4 -7H-5.4Z", LAPIS, "#fff0b8", 1.6, 1);
  line("M-3.4 -31.6Q0 -35.4 3.4 -31.6Q0 -28.4 -3.4 -31.6M-3.4 -21.6L-1.2 -24L1.2 -21.6L3.4 -24M0 -17V-11M-2.6 -14.6H2.6", "#ffe08a", 1.7);
  // A collar in three rows.
  for (const [k, col] of [[0, "#c8475a"], [1, "#3fa99a"], [2, LAPIS]]) line(`M-36 ${-62 - k * 5.4}Q0 ${-26 - k * 5.4} 36 ${-62 - k * 5.4}`, col, 5);
  for (const k of [0, 1, 2, 3]) line(`M-36 ${f1(-59.2 - k * 5.4)}Q0 ${f1(-23.2 - k * 5.4)} 36 ${f1(-59.2 - k * 5.4)}`, "#fff0b8", 1.1);
  g.restore();
  // The cloth on its head.
  g.path(NEMES, LAPIS, "#a86f22", 1.8, 1);
  g.save();
  g.clip(NEMES);
  for (let i = 0; i < 7; i++) {
    const y = -98 + i * 8.6,
      s = Math.max(0, 3 - i);
    for (const q of [-1, 1]) line(`M${28 * q} ${f1(y + 3 + s * 3)}Q${17 * q} ${f1(y - 1 - s)} ${7 * q} ${f1(y - 1 - s * 2)}`, GILT, 3.6);
  }
  g.restore();
  // Its arms are crossed. It has time.
  for (const s of [1, -1]) {
    const arm = `M${21.6 * s} -41.6C${16 * s} -39 ${8 * s} -40.6 ${-7 * s} -46.4`;
    line(arm, "#a86f22", 9.4);
    line(arm, "#ffdf8c", 6.6);
    line(`M${13.4 * s} -43.4L${12.4 * s} -37.2`, LAPIS, 3);
  }
  // A face that has never been in a hurry.
  g.path("M-13.4 -84C-13.4 -92 -7 -94 0 -94C7 -94 13.4 -92 13.4 -84C14 -73 10 -62.4 0 -62C-10 -62.4 -14 -73 -13.4 -84Z", "#ffe19a", "#a86f22", 1.8, 1);
  g.path("M-13.6 -83.6Q0 -94 13.6 -83.6L13.2 -89Q0 -99.6 -13.2 -89Z", GILT, "#a86f22", 1.3, 1);
  line("M-10.4 -80.4Q-6.4 -83.6 -2.8 -81M2.8 -81Q6.4 -83.6 10.4 -80.4", "#27355f", 1.6);
  line("M-9.4 -76Q-6 -72.2 -2.6 -75.6M2.6 -75.6Q6 -72.2 9.4 -76M-9.2 -75.8L-12 -74M9.2 -75.8L12 -74", "#27355f", 2.4);
  line("M-3 -67.8Q0 -65.6 3 -67.8", "#8a4b24", 1.8);
  g.path("M-2.8 -62.6H2.8L3.4 -52.4Q0 -49.6 -3.4 -52.4Z", LAPIS, "#a86f22", 1.3, 1);
  line("M-3 -58.8H3M-3 -55.2H3", GILT, 1.5);
  // Somebody sits on its forehead, too.
  line("M0 -88Q-3 -91 0 -94", "#1f6b4c", 4.6);
  g.path("M0 -104C5 -103.6 5.6 -98.6 0 -93C-5.6 -98.6 -5 -103.6 0 -104Z", "#46b184", "#1f6b4c", 1.4, 1);
  g.path("M-1.8 -100.4h0.1M1.8 -100.4h0.1", "", INK, 1.6, 1);
}
// open3: how far its lid has been opened, like a door. It is taller than Tab, and it has been painted by somebody who liked blue.
function drawSarcophagus(g, a) {
  const o = clamp(a.open3, 0, 1);
  // Thick wood, one side of which one sees.
  slab(g, COFFIN, "#7a5226", 6);
  if (o > 0.01) {
    solid(g, COFFIN, "#b8823f", 3, 0.95);
    g.save();
    g.clip(HOLLOW);
    g.path("M-40 4H40V-110H-40Z", "#6b4722", "", 0, 1);
    // The back wall is the sky at night.
    g.save();
    g.move(5, -2);
    g.path(HOLLOW, "#2c2550", "", 0, 1);
    g.path("M-2 -92h0.1M8 -86h0.1M-8 -82h0.1M3 -78h0.1M-14 -60h0.1M13 -56h0.1M-7 -48h0.1M6 -42h0.1M-10 -32h0.1M9 -28h0.1M-1 -20h0.1M-4 -64h0.1", "", "#e8cf7a", 2, 0.75);
    g.restore();
    g.path("M-20 -8Q0 -11 20 -8V0H-20Z", "#8a5f2c", "", 0, 1);
    for (const [q, draw] of a.guests || []) {
      const f = a.f || 1;
      g.save();
      g.move((q.x - a.x) * f, a.y - q.y);
      g.size((q.f || 1) * f, 1);
      draw(g, q);
      g.restore();
    }
    g.restore();
    g.path(HOLLOW, "", "#5b3c1a", 1.6, 1);
  }
  // It swings open to the left, and stands there.
  const n = Math.sin((o * Math.PI) / 2),
    w = Math.cos(1.12 * n),
    left = -31 - 37 * n ** 2.4;
  // Somebody looks through the gap.
  if (a.peeps2 > 0.05 && o > 0.05) {
    const x = left + 62 * w + 6 * n + 4.4;
    g.save();
    g.clip(HOLLOW);
    for (const q of [0, -9]) {
      g.oval(x + q, -60, 3.7, 4.8 * a.peeps2, "#fff3a6", "", 0, 1);
      if (a.peeps2 > 0.4) g.oval(x + q - 0.6, -59.4, 1.8, 2.5 * a.peeps2, INK, "", 0, 1);
    }
    g.restore();
  }
  g.save();
  g.move(left, 0);
  g.turn(-4 * n, 0, 0);
  g.size(w, 1);
  g.move(31, 0);
  if (o > 0.01) slab(g, COFFIN, GILT2, (6 * n) / w);
  drawLid2(g);
  g.restore();
}
// Whoever is in there is drawn in there: behind the lid, and in front of the wood. Nobody: out they come.
function tucksIn(c, ...all) {
  for (const [q, draw] of c.guests || []) q.draw = draw;
  c.guests = all.map((q) => [q, q.draw]);
  for (const q of all) q.draw = () => {};
}
// Whoever wound that had more than one piece of cloth, and no plan.
const LINEN = "#f6eedc",
  LINEN2 = "#a8987a",
  CLOTHS = [LINEN, "#eadfc5", "#dfd1b0"];
// A shape with bandages round it, each of them over the one before. bands: how high it is on the left and on the right, how wide, how far it sags in the
// middle, and which piece of cloth it is of.
function wound(g, shape, bands, dark = 0) {
  const c = (q) => (dark ? tone(q, "#5b4b60", dark) : q);
  solid(g, shape, c("#cbbd9b"), 3, 0.95);
  g.save();
  g.clip(shape);
  for (const [l, q, w, sag, k] of bands) {
    const h = w / 2,
      m = (l + q) / 2 + sag * 2;
    g.path(`M-44 ${f1(l + h + 1.2)}Q0 ${f1(m + h + 1.2)} 44 ${f1(q + h + 1.2)}`, "", c("#8f7f60"), 2, 0.38);
    g.path(`M-44 ${f1(l - h)}Q0 ${f1(m - h)} 44 ${f1(q - h)}L44 ${f1(q + h)}Q0 ${f1(m + h)} -44 ${f1(l + h)}Z`, c(CLOTHS[k]), "", 0, 1);
    g.path(`M-44 ${f1(l + h)}Q0 ${f1(m + h)} 44 ${f1(q + h)}M-44 ${f1(l - h)}Q0 ${f1(m - h)} 44 ${f1(q - h)}`, "", c("#b39f77"), 1, 0.9);
  }
  // It is round: where it turns away it gets darker.
  g.path(shape, "", "#6b5a50", 6, 0.12);
  g.restore();
}
// An arm or a leg through these points, as thick there as that, with n turns around it.
function rolled(g, line, thick, n, dark = 0) {
  // Its upper end is round.
  const from = Math.atan2(line[1][1] - line[0][1], line[1][0] - line[0][0]),
    pts = [[line[0][0] - Math.cos(from) * thick[0] * 0.42, line[0][1] - Math.sin(from) * thick[0] * 0.42]].concat(line),
    w = [thick[0] * 0.45].concat(thick),
    c = (q) => (dark ? tone(q, "#5b4b60", dark) : q),
    shape = strand(pts, w);
  solid(g, shape, c("#cbbd9b"), 2.4, 0.95);
  g.save();
  g.clip(shape);
  const all = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])),
    long = all.reduce((x, y) => x + y, 0),
    wide = (long / n) * 1.12;
  for (let i = n; i >= 0; i--) {
    let t = ((i + 0.35) / n) * long,
      k = 0;
    while (k < all.length - 1 && t > all[k]) t -= all[k++];
    const [x0, y0] = pts[k],
      [x1, y1] = pts[k + 1],
      ux = (x1 - x0) / (all[k] || 1),
      uy = (y1 - y0) / (all[k] || 1),
      x = x0 + ux * t,
      y = y0 + uy * t,
      // Not quite straight across, and never twice the same.
      s = i % 2 ? 2.4 : -1.2,
      d = `M${f1(x - uy * -9 - ux * s)} ${f1(y + ux * -9 - uy * s)}Q${f1(x + ux * 1.8)} ${f1(y + uy * 1.8)} ${f1(x - uy * 9 + ux * s)} ${f1(y + ux * 9 + uy * s)}`;
    g.path(d, "", c("#b09f7a"), wide + 1.4, 1);
    g.path(d, "", c(CLOTHS[i % 3]), wide, 1);
  }
  g.path(shape, "", "#6b5a50", 3.4, 0.12);
  g.restore();
}
// The end of a bandage: flat, a little frayed, and a moment later wherever the rest of it has just been. turns: how it is twisted, as one sees more of it
// here and less of it there.
function ribbon2(g, pts, w, turns = 0) {
  const q = pts.length - 1,
    [x, y] = pts[q],
    [u, v] = pts[q - 1],
    l = Math.hypot(x - u, y - v) || 1,
    dx = (x - u) / l,
    dy = (y - v) / l;
  let d = "";
  for (const [s, far] of [[-0.24, 2.6], [0.2, 1.4]]) d += `M${f1(x - dy * s * w - dx)} ${f1(y + dx * s * w - dy)}l${f1(dx * (far + 1) + dy * 0.8)} ${f1(dy * (far + 1) - dx * 0.8)}`;
  g.path(d, "", LINEN2, 0.8, 0.9);
  solid(g, strand(pts, pts.map((p, i) => w * (0.62 + 0.38 * Math.abs(Math.cos(i * 1.25 + turns))))), CLOTHS[1], 1, 0.85);
}
// From there on, piece by piece: each hangs a little further back than the one before when it goes, and all of them flutter.
function trails(a, x, y, len, n, from, more, late = 0) {
  const pts = [[x, y]],
    wind = clamp((a.speed * a.d) / 60, -1.2, 1.2);
  for (let i = 0; i < n; i++) {
    const w = ((from + more * i + wind * (26 + 9 * i) + Math.sin(a.age * 3.4 - i * 1.1 - late) * (3 + 7 * Math.abs(wind)) - (a.tail[Math.min(5, i + 1)] || 0) * 0.8) * Math.PI) / 180;
    x -= Math.sin(w) * len;
    y += Math.cos(w) * len;
    pts.push([x, y]);
  }
  return pts;
}
// Wrapped up from top to toe. bare3: how much of it is not, from above. There is nothing in it. loose: how much of it drags behind.
// How wide it is up there: [height, half of that].
const GIRTH = [[-91, 0], [-90, 6], [-88, 11.5], [-84, 16.8], [-78, 20.6], [-71, 21.8], [-65, 20.8], [-60, 18], [-56, 13], [-53, 11], [-49, 13.6], [-42, 16.8], [-34, 18.8], [-26, 19], [-20, 17], [-16.4, 13], [0, 12.6]];
function girthAt(y) {
  let i = 1;
  while (i < GIRTH.length - 1 && GIRTH[i][0] < y) i++;
  const [a, b] = [GIRTH[i - 1], GIRTH[i]];
  return mix(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
}
// How far down it has been unwound.
const unwound = (a) => mix(-104, -2, a.bare3);
const MUMMY = {
  head: "M-18.4 -62C-23 -77 -14 -90.4 3 -90.4C20.4 -90.4 27.4 -77 23 -62C19.4 -51.6 -14.4 -51.2 -18.4 -62Z",
  round: [[-54, -59, 8, 1, 1], [-62, -54, 7.4, 1.4, 2], [-55, -64, 6.6, 1.6, 0], [-70, -92, 9, -3, 1], [-93, -76, 9, -3, 2], [-79, -86, 8, -3.4, 0], [-86, -78, 6.6, -3, 1]],
  gap: "M-20 -73.6C-10 -79.4 14 -80.6 25 -73C25.4 -68 24.4 -64.6 21.6 -62.6C11 -59.6 -8 -59.8 -18 -63.8C-20.6 -67 -21 -70.4 -20 -73.6Z",
  body: "M-10 -54C-16.6 -48 -20.4 -34 -18.6 -23C-16.8 -13.4 16.8 -13.4 18.8 -23C20.6 -34 16 -48 10.4 -54Z",
  about: [[-15, -21, 8, 1.6, 2], [-26, -16, 8, 2, 0], [-22, -33, 8.4, 2, 1], [-40, -25, 7.6, 2.4, 2], [-34, -45, 8.4, 2, 0], [-51, -38, 7.4, 2, 1], [-46, -57, 8, 1.4, 0]],
};
function drawMummy(g, a) {
  const go = a.walk,
    ph = a.phase * 2 * Math.PI,
    q = Math.sin(a.age * 2.2),
    reach = a.reach3,
    e = a.loose,
    cut = unwound(a),
    // Its head is heavy, and comes after the rest.
    nods = clamp(-a.speed * a.d * 0.05 - a.tail[1] * 0.25, -7, 7) + Math.sin(ph + 0.8) * 3.4 * go + (a.asleep ? 9 : 0);
  g.turn((a.tilt || 0) + Math.sin(ph) * 5 * go, 0, 0);
  // Somebody will step on that.
  if (e > 0.02) {
    const pts = [[-12, -26], [-19 - e * 3, -15], [-23 - e * 6, -5]];
    for (let i = 1; i < 5; i++) pts.push([-23 - e * (6 + i * 9), -2.8 - Math.max(0, Math.sin(a.age * 5 - i * 1.4)) * (0.5 + 2.6 * go)]);
    ribbon2(g, pts, 5, a.phase * 3);
  }
  g.save();
  if (a.bare3 > 0.01) g.clip(`M-70 ${f1(cut)}L70 ${f1(cut)}L70 12L-70 12Z`);
  const mixes = (l, m) => l.map((p, i) => [mix(p[0], m[i][0], reach), mix(p[1], m[i][1] + q * (i ? 0.5 * i : 0), reach)]);
  // The arm on the other side. Its hands hang, whatever its arms are doing.
  rolled(g, mixes([[11, -47], [16.6, -38], [17, -27], [15, -21.6]], [[11, -48], [23, -53], [37, -54], [42, -47.6]]), [8.6, 8.4, 7.6, 4], 5, 0.16);
  for (const s of [1, -1]) {
    // It has no knees. It has never needed any.
    const [u, v] = footAt(a.phase + (s > 0 ? 0 : 0.5), 15 * go, 5 * go),
      x = s * 7.8,
      dark = s > 0 ? 0.09 : 0,
      f = x + u;
    rolled(g, [[x, -20], [x + u * 0.4, -12], [f, -4 - v]], [11.4, 10.4, 10], 3, dark);
    wound(g, `M${f1(f - 6)} ${f1(-0.4 - v)}C${f1(f - 7.4)} ${f1(-9 - v)} ${f1(f + 2)} ${f1(-9.8 - v)} ${f1(f + 5.4)} ${f1(-7.6 - v)}C${f1(f + 11.6)} ${f1(-6.6 - v)} ${f1(f + 11.6)} ${f1(-0.4 - v)} ${f1(f + 7.4)} ${f1(-0.4 - v)}Z`, [[1 - v, -5 - v, 5.4, 0, 1], [-9 - v, 1 - v, 4.6, 0, 2], [-13 - v, -6 - v, 6, 0, 0]], dark);
  }
  wound(g, MUMMY.body, MUMMY.about);
  const arm = mixes([[-7, -47], [-13, -37.6], [-8.6, -27], [-3.6, -22.6]], [[-7, -46], [7, -48], [24, -48.6], [30.4, -42]]);
  // Something of it is always coming off.
  ribbon2(g, trails(a, arm[2][0] - 1, arm[2][1] + 1, 4.8, 3, 2, 9, 1), 4, 0.4);
  rolled(g, arm, [9.8, 9.4, 8.6, 4.4], 6);
  g.save();
  g.turn(nods, 2, -56);
  // It has come undone on its head, too. That end is the first to go.
  const end = clamp(1 - a.bare3 * 9, 0, 1);
  if (end > 0.05) ribbon2(g, trails(a, -15.6, -80, 5.6 * end, 5, 72, -15), 4.8, 0.2);
  wound(g, MUMMY.head, MUMMY.round);
  g.save();
  g.clip(MUMMY.head);
  g.path(MUMMY.gap, "#352c4c", "#8f7f60", 1.4, 1);
  g.path("M-20 -72.4C-10 -78 14 -79.2 25 -71.8", "", "#211a34", 3, 0.6);
  g.restore();
  for (const [x, k] of [[-4 + a.hx * 0.8, 1], [10.6 + a.hx * 0.8, 0.92]]) {
    const l = a.lid,
      y = -69.4 + a.hy * 0.35;
    if (a.joy || l < 0.2) g.path(`M${f1(x - 4.2)} ${f1(y + (a.joy ? 1.6 : 0))}Q${f1(x)} ${f1(y + (a.joy ? -4.6 : 2.8))} ${f1(x + 4.2)} ${f1(y + (a.joy ? 1.6 : 0))}`, "", "#fff3a6", 2.2, 1);
    else {
      g.glow("", x, y, 11, "#ffe98a", 0.45 * l);
      g.oval(x, y, 4.7 * k, 5.6 * k * l, "#fff3a6", "", 0, 1);
      g.oval(x + 1.2, y + 0.4, 2.3 * k, 3.2 * k * l, INK, "", 0, 1);
      if (l > 0.6) g.oval(x + 2, y - 1.1, 0.8, 0.8, WH, "", 0, 1);
    }
  }
  // One of them has slipped. It sees enough.
  g.save();
  g.clip(MUMMY.head);
  g.path("M-4 -89Q12 -80 29 -67.4", "", "#8f7f60", 7.6, 0.5);
  g.path("M-4 -90Q12 -81 29 -68.4", "", "#b9a985", 7.4, 1);
  g.path("M-4 -90Q12 -81 29 -68.4", "", LINEN, 5.8, 1);
  g.restore();
  g.restore();
  g.restore();
  // Unwound that far. One can look into it.
  if (cut < -91 || a.bare3 > 0.98) return;
  for (const [x, w] of cut > -18 ? [[-7.6, 5.6], [8, 5.6]] : [[cut < -56 ? 2 : 0, girthAt(cut)]]) {
    const v = Math.min(4, w * 0.24),
      rim = `M${f1(x - w)} ${f1(cut)}Q${f1(x)} ${f1(cut + v * 2)} ${f1(x + w)} ${f1(cut)}`;
    g.oval(x, cut, w, v, "#352c4c", LINEN2, 1, 1);
    g.path(rim, "", LINEN2, 3.2, 1);
    g.path(rim, "", LINEN, 1.7, 1);
  }
}
const mummy2 = (r, x, more) => beast(r, x, r.base, [64, 6, 52, 102], drawMummy, Object.assign({ bare3: 0, loose: 1, reach3: 0, tilt: 0, stride: 26, tempo: 3, wag: 0.25, sits: 99, flees: 80, legs: 260 }, more));
// Everybody walks like that there. In all the pictures.
function profile(r, s, i) {
  r.to({ gx: 6 * s, ex: s > 0 ? 34 : -30, ey: s > 0 ? 14 : 34, ax: s > 0 ? -30 : -34, ay: s > 0 ? 44 : 14, b: (i % 2 ? 5 : -3) * s, sy: i % 2 ? 0.95 : 1.05, oL: 0.6, oR: 0.6 });
}
ENDS.mummy = {
  // There is always somebody who pulls at the end.
  *unwinds(r, d, c, m) {
    startled(r, { gx: 6 * d, b: -6 * d });
    m.reach3 = 1;
    yield slide(r, m, "x", r.m.x + 104 * d, 1300);
    r.to({ sy: 0.86, oL: 1.6, oR: 1.6 });
    yield* tremble(r, 5);
    // What is lying there? It has never been able to resist something like that.
    r.to({ gy: 6, gx: 7 * d, oL: 0.9, oR: 1.2, sy: 1 });
    const m0 = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, flees: 300 });
    yield slide(r, m0, "x", m.x + 76 * d, clamp(Math.abs(m0.x - m.x) * 3, 700, 1500));
    m0.joy = true;
    S.pat();
    yield r.w8(200);
    m0.d = d;
    m0.joy = false;
    m.d = -d;
    // Round, and round, and round.
    slide(r, m0, "x", m.x + 250 * d, 1500, inn);
    // From its hip up to its head, and then down with whatever is left of it. free: how much of that end is free.
    const line3 = put(r, m0.x, r.base, [300, 8, 300, 100], (g, a) => {
      const up = clamp(m.bare3 / 0.12, 0, 1),
        y = mix(-27, Math.max(unwound(m), -88) + 3, up),
        end = 24 * m0.f,
        x = mix(m.x - a.x + girthAt(y) * Math.abs(m.f) * d, end - 88 * d, a.free),
        y2 = mix(y, -2 - Math.sin(a.age * 13) * 1.6, a.free),
        by = -3 - 6 * up;
      // A taut one runs straight, and a slack one lies on the floor.
      const cx = mix(m.x - a.x + 22 * d, (x + end) / 2, up),
        cy = mix(-4, Math.min(-3, (y2 + by) / 2 + 7), up),
        pts = [];
      for (let i = 0; i <= 7; i++) {
        const p = i / 7;
        pts.push([mix(mix(x, cx, p), mix(cx, end, p), p), mix(mix(y2, cy, p), mix(cy, by, p), p)]);
      }
      ribbon2(g, pts.reverse(), 4.6);
    }, { free: 0, sudden: true, pinned: true });
    line3.move = (a) => {
      a.x = m0.x;
      if (m0.gone) a.gone = true;
    };
    m.loose = 0;
    r.to({ oL: 1.5, oR: 1.5, gy: 0 });
    slide(r, m, "reach3", 0, 260);
    slide(r, m, "bare3", 1, 1500);
    for (let i = 0; i < 9; i++) {
      m.d = i % 2 ? d : -d;
      m.f = m.d * 0.3;
      S.glide();
      r.fx("dust", off(r, m, rnd(-10, 10), 3, { vx: rnd(-60, 60), vy: -14, s: 0.8, life: 0.4, col: SAND }));
      yield r.w8(165);
    }
    m.gone = true;
    slide(r, line3, "free", 1, 340, out);
    m0.goesOff(d, 330);
    // Is that all?
    const k = quietly(r, 0.62, m.x, -d, { flees: 130, sees: [r.m.x, r.fl + 40], sudden: true });
    r.burst("puff", 6, () => off(r, k, rnd(-20, 20), rnd(0, 50), { vx: rnd(-50, 50), vy: -20, s: 0.9, grow: 0.5, life: 0.7 }));
    yield r.w8(500);
    k.beak = 1;
    S.pat();
    yield r.w8(200);
    k.beak = 0;
    r.to({ oL: 1, oR: 1, sy: 1, b: 5 * d, gy: 4 });
    yield r.w8(400);
    // It is cold, without all that.
    for (let i = 0; i < 3; i++) {
      k.shake = 1.6;
      yield r.w8(170);
    }
    // One finds something in every house.
    r.to({ gx: 4 * d, oL: 0.8, oR: 0.8, [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: 40, b: -7 * d });
    yield r.w8(330);
    const roll = put(r, r.m.x + 34 * d, r.fl + 40, [18, 14, 18, 14], (g, a) => {
      g.path(`M8 8Q14 ${f1(20)} 10 ${f1(8 + 22 * a.out4)}`, "", "#a9b0cf", 8, 0.6);
      knob(g, 0, 0, 13, 13, "#f7f8fd", 2.6, 0.9);
      g.oval(0, 0, 5, 5, "#c9a17a", "#8f6440", 1.2, 1);
      g.path("M8 8Q13 16 10 26", "", "#f7f8fd", 6, a.out4);
    }, { out4: 0, k: 0.1 });
    grows(r, roll, 200);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
    yield go(r, k.x - 70 * d, { v: 80, rate: 10, lean: 4 });
    roll.out4 = 1;
    k.wrapped = 0;
    const base = k.draw;
    k.draw = (g, a) => {
      base(g, a);
      const n = a.wrapped;
      if (n > 0.02) for (let i = 0; i < 7 * n; i++) {
        const y = -5 - i * 7.6;
        tube(g, `M${f1(-18 + Math.abs(i - 2) * 2.4)} ${f1(y)}Q0 ${f1(y + 5)} ${f1(19 - Math.max(0, i - 3) * 1.4)} ${f1(y - 2)}`, 7, "#f7f8fd", 0.8, 0.8);
      }
    };
    slide(r, k, "wrapped", 0.86, 1100, lin);
    for (let i = 0; i < 7; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 36 : 20) * d, [d > 0 ? "ey" : "ay"]: 34 - i * 5, b: (i % 2 ? 9 : 3) * d });
      arc(r, roll, k.x + (i % 2 ? 26 : -26) * d, r.base + 12 + i * 5, 0, 150);
      S.fold();
      yield r.w8(160);
    }
    roll.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d });
    k.shake = 0;
    r.fx("heart", off(r, k, 0, 50, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(900);
  },
  // Three thousand years, and then somebody opens the window.
  *cold2(r, d, c, m) {
    r.to({ oL: 1.5, oR: 1.5, b: -5 * d, gx: 6 * d });
    yield r.w8(400);
    m.reach3 = 0;
    m.shake = 2;
    yield slide(r, m, "x", r.m.x + 92 * d, 1500);
    for (let i = 0; i < 3; i++) {
      m.shake = 2;
      r.fx("puff", off(r, m, 16 * m.d, 66, { vx: 16 * m.d, vy: -8, s: 0.5, grow: 0.5, life: 0.7 }));
      yield r.w8(230);
    }
    // It does not want to catch anybody. It wants to go back to bed.
    m.lid = 0;
    m.sqV = 1.6;
    r.fx("z", off(r, m, 6, 92, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.2 }));
    r.to({ oL: 1, oR: 1, b: 0 });
    yield r.w8(400);
    r.to({ brow: -0.6, gx: 5 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    // Come.
    r.to({ brow: 0, [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 26, b: 6 * d });
    yield r.w8(330);
    m.d = d;
    m.lid = 0.4;
    slide(r, m, "x", c.x - 4 * d, clamp(Math.abs(c.x - m.x) * 9, 900, 1700), glide);
    yield go(r, clamp(c.x - 84 * d, r.lo, r.hi), { v: 58, rate: 7, lean: 2 });
    yield* until(r, () => Math.abs(m.x - c.x + 4 * d) < 8, 1600);
    m.back = true;
    m.d = -d;
    m.loose = 0;
    yield slide(r, m, "x", c.x, 200);
    // Something to hold on to. It belongs to Tab, but Tab is grown up.
    const b = put(r, r.m.x + 28 * d, r.fl + 40, [16, 12, 16, 30], (g) => {
      for (const s of [-1, 1]) {
        knob(g, s * 7, -17, 4, 4, "#c98a5a", 1.4, 0.9);
        knob(g, s * 8, -1, 4.6, 4, "#c98a5a", 1.4, 0.9);
        knob(g, s * 6, 9, 5, 4.2, "#c98a5a", 1.4, 0.9);
      }
      knob(g, 0, 1, 8, 9, "#c98a5a", 2, 0.9);
      knob(g, 0, -11, 9, 8, "#c98a5a", 2, 0.9);
      g.oval(0, -8, 4, 3, "#f0d3a8", "", 0, 1);
      peep(g, [[-3.4, -12.4], [3.4, -12.4]], 1.2, 1.6);
      g.oval(0, -9.4, 1.4, 1, INK, "", 0, 1);
    }, { k: 0.1 });
    grows(r, b, 240);
    yield r.w8(400);
    yield arc(r, b, c.x - 6 * d, r.base + 44, 20, 420);
    m.joy = true;
    m.reach3 = 0.2;
    r.fx("heart", off(r, m, 0, 92, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(400);
    // A song. It has only three notes, but it was a big hit then.
    for (let i = 0; i < 6; i++) {
      r.to({ b: i % 2 ? 6 : -6, oL: 0, oR: 0, c: 0.5 }, 0.7);
      r.fx("note", { x: 60 + rnd(-10, 30) * d, y: 26, vx: 10 * d, vy: -22, sway: 5, s: 0.9, life: 1.2 });
      if (i === 2) {
        m.asleep = true;
        m.lid = 0;
      }
      if (i > 2) m.blinks = 0;
      yield r.w8(330);
    }
    r.to({ b: 0, oL: 0.8, oR: 0.8, c: 0, gx: 6 * d });
    tucksIn(c, m, b);
    // Lid closed. Quietly.
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 20, b: 7 * d });
    yield slide(r, c, "open3", 0, 900, ease);
    S.pat();
    m.gone = b.gone = true;
    r.fx("z", off(r, c, 10, 104, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.4 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(400);
    glad(r, { gx: 4 * d, sy: 0.98 });
    r.fx("z", off(r, c, 10, 104, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.4 }));
    yield r.w8(900);
  },
  // Arms in front, knees stiff. Tab knows that one.
  *conga(r, d, c, m) {
    startled(r, { gx: 6 * d });
    m.reach3 = 1;
    slide(r, m, "x", r.m.x + 88 * d, 1500);
    r.to({ sy: 0.86 });
    yield r.w8(1000);
    r.squeeze = true;
    yield* tremble(r, 6);
    yield r.w8(300);
    // Nothing happens. It has only pointed at something. At the music.
    r.squeeze = false;
    r.to({ oL: d > 0 ? 0 : 1, oR: d > 0 ? 1 : 0, sy: 0.94, gx: 5 * d });
    m.reach3 = 0.3;
    const f = mouse(r, edgeOf(r, -d), r.base, { d, sits: 0, flees: 230, joy: true, holds: (g, a) => {
      g.turn(18, 0, 0);
      tube(g, "M-6 0H24", 3.6, "#d9b06a", 0.9);
      g.path("M4 0h0.2M9 0h0.2M14 0h0.2", "", "#6b4526", 2, 1);
      void a;
    } });
    yield slide(r, f, "x", r.m.x - 74 * d, clamp(Math.abs(f.x - r.m.x) * 3, 800, 1700));
    const plays2 = () => r.fx("note", off(r, f, 26 * f.d, 24, { vx: 26 * f.d, vy: -26, sway: 5, s: 0.9, life: 1.1 }));
    plays2();
    yield r.w8(300);
    for (let i = 0; i < 4; i++) {
      m.reach3 = i % 2 ? 1 : 0.2;
      m.tilt = i % 2 ? 7 : -7;
      m.sqV = -1.6;
      plays2();
      r.to({ oL: 1, oR: 1, sy: 1, gx: 5 * d });
      S.pat();
      yield r.w8(280);
    }
    // Ah. THAT.
    glad(r, { sy: 1.06 });
    r.kick({ ear: 9 });
    charms({ up: 1, look: 0, wide: 1.2 }, 9);
    yield r.w8(300);
    const s0 = roomAt(r, -d) > 110 ? -d : d;
    for (const s of [s0, -s0]) {
      const x = clamp(r.m.x + 104 * s, r.lo, r.hi);
      f.d = s;
      m.d = s;
      slide(r, m, "x", x + 88 * d, 1700, lin);
      slide(r, f, "x", x - 74 * d, 1700, lin);
      let there = false;
      r.tw("x", x, 1700, lin);
      r.later(1700, () => { there = true; });
      for (let i = 0; !there && i < 9; i++) {
        profile(r, s, i);
        r.kick({ sy: -2 });
        m.reach3 = i % 2 ? 1 : 0.2;
        m.tilt = i % 2 ? 6 : -6;
        charms({ look: i % 2 ? 1 : -1 }, 6);
        if (i % 2) plays2();
        S.step(i % 2);
        yield r.w8(215);
      }
      yield* until(r, () => there, 600);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
      yield r.w8(140);
    }
    m.d = -d;
    m.tilt = 0;
    m.reach3 = 0;
    m.joy = true;
    m.lid = 0;
    glad(r, { gx: 4 * d, sy: 1.04 });
    cheers2(r, 10);
    yield r.w8(600);
    // It bows. Something creaks. It would like to go home now.
    slide(r, m, "tilt", 24 * -1, 330);
    r.to({ sy: 0.8, b: 9 * d });
    yield r.w8(500);
    slide(r, m, "tilt", 0, 330);
    r.to({ sy: 1, b: 0 });
    yield r.w8(400);
    m.d = d;
    yield slide(r, m, "x", c.x, clamp(Math.abs(c.x - m.x) * 8, 700, 1500), glide);
    m.back = true;
    m.loose = 0;
    m.d = -d;
    yield r.w8(200);
    tucksIn(c, m);
    yield slide(r, c, "open3", 0, 500, ease);
    S.pat();
    m.gone = true;
    yield r.w8(300);
  },
};
CLIPS.mummy = function* (r) {
  const d = yield* stage(r, 350),
    c = put(r, clamp(r.m.x + 214 * d, 40, r.U - 40), r.base, [88, 6, 88, 116], drawSarcophagus, { open3: 0, peeps2: 0, d: -d, back: true });
  grows(r, c, 420);
  r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
  yield r.w8(700);
  // Its grandfather. Or his. It is not sure any more.
  r.to({ sy: 0.9, b: 7 * d, oL: 0, oR: 0, gy: 4 });
  yield r.w8(600);
  r.to({ sy: 1, b: 0, gy: 0, oL: 0.8, oR: 0.8 });
  yield r.w8(300);
  for (let i = 0; i < 2; i++) {
    c.shake = 2;
    S.pat();
    r.kick({ ear: 8 });
    r.to({ oL: 1.3 + i * 0.2, oR: 1.3 + i * 0.2 });
    yield r.w8(330);
  }
  yield slide(r, c, "open3", 0.3, 500);
  slide(r, c, "peeps2", 1, 160);
  charms({ up: 1, look: d, nap: 0, wide: 1.3 }, 2.4);
  yield r.w8(500);
  c.peeps2 = 0;
  yield r.w8(130);
  c.peeps2 = 1;
  yield r.w8(400);
  const m = mummy2(r, c.x, { d: -d, back: true, sudden: true });
  m.lid = 1;
  m.loose = 0;
  tucksIn(c, m);
  c.peeps2 = 0;
  yield slide(r, c, "open3", 0.94, 420);
  tucksIn(c);
  slide(r, m, "loose", 1, 500);
  // Three thousand years of sand.
  r.burst("dust", 4, (i) => off(r, c, (i - 1.5) * 16, 3, { vx: (i - 2.4) * 26 * d, vy: -20, s: 1, life: 0.8, col: SAND }));
  r.burst("bit", 14, () => off(r, c, rnd(-22, 22), rnd(20, 96), { vx: rnd(-46, 6) * d, vy: rnd(-20, 20), g: 420, vr: rnd(-300, 300), s: rnd(0.4, 0.8), life: rnd(0.5, 0.9), col: pick([SAND, SAND2]) }));
  m.comesForward(r);
  yield slide(r, m, "x", c.x - 50 * d, 900);
  m.back = false;
  yield* ends(r, "mummy", d, c, m);
  if (!m.gone && !m.leaving) m.leave(r);
  c.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- what does it weigh? ----

const JACKAL = { C: "#3a3450", K: "#1c1830", G: "#2b2640", L: "#544c70", far: "#26213a", inner: "#8a6f3a" };
// A dog, but with an office. gold: a broad collar.
const anubis = (r, x, more) => {
  const p = pup(r, x, r.base, Object.assign({ tones: JACKAL, like: drawPup, sits: 0.2 }, more));
  p.draw = (g, a, q) => {
    drawPup(g, a, q);
    const [x2, y2] = headOf(a),
      lie = a.low2 || 0;
    g.save();
    g.move(x2 - 11, -y2 + 19 - lie * 4);
    g.turn(28 - a.howl * 30, 0, 0);
    g.path("M-9 -3Q0 5 9 -3L10 3Q0 12 -10 3Z", "#ffd35c", "#8f6a22", 1.4, 1);
    g.path("M-9 0Q0 8 9 0", "", LAPIS, 1.8, 1);
    g.restore();
  };
  return p;
};
// tilts: -1 the side of the heart is down, 1 that of the feather. on: what lies on either side.
function drawBalance(g, a) {
  const w = 15 * a.tilts,
    k = (w * Math.PI) / 180;
  tube(g, "M0 0V-78", 5, "#c9962f", 1, 1.2);
  solid(g, "M-18 0Q-16 -8 0 -8Q16 -8 18 0Z", "#e2b457", 2, 0.9);
  knob(g, 0, -80, 5, 5, "#ffd35c", 1.6, 0.9);
  const at2 = (s) => [s * 44 * Math.cos(k), -76 + s * 44 * Math.sin(k)];
  const [ax, ay] = at2(-1),
    [bx, by] = at2(1);
  tube(g, `M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}`, 4, "#e2b457", 1, 1);
  for (const [x, y] of [[ax, ay], [bx, by]]) {
    g.path(`M${f1(x)} ${f1(y)}L${f1(x - 15)} ${f1(y + 32)}M${f1(x)} ${f1(y)}L${f1(x + 15)} ${f1(y + 32)}`, "", "#8f6a22", 1.3, 1);
    solid(g, `M${f1(x - 18)} ${f1(y + 32)}H${f1(x + 18)}Q${f1(x + 12)} ${f1(y + 41)} ${f1(x)} ${f1(y + 41)}Q${f1(x - 12)} ${f1(y + 41)} ${f1(x - 18)} ${f1(y + 32)}Z`, "#ffd35c", 1.8, 0.9);
  }
}
// Where one of its pans is, on the screen. s: -1 or 1, as it is drawn.
const panOf = (b, s) => {
  const k = (15 * b.tilts * Math.PI) / 180;
  return [b.x + s * 44 * Math.cos(k) * b.d, b.y + 76 - s * 44 * Math.sin(k) - 32];
};
const onPan = (a, b, s, up) => {
  a.move = () => {
    const [x, y] = panOf(b, s);
    a.x = x;
    a.y = y + up;
  };
};
function drawHeart2(g, a) {
  const p = 1 + 0.07 * Math.sin(a.age * 7) * (a.beats === undefined ? 1 : a.beats);
  g.size(p, p);
  solid(g, "M0 15C-18 3 -17 -13 -8 -13C-3 -13 0 -9 0 -6C0 -9 3 -13 8 -13C17 -13 18 3 0 15Z", "#ff6f91", 3.4, 0.95);
  g.path("M-10 -5Q-10 -9 -6 -9", "", WH, 2.4, 0.9);
}
function drawPlume(g, a) {
  g.turn(-18 + (a.lifts || 0), 0, 0);
  solid(g, "M0 12C-9 4 -8 -14 1 -27C9 -20 10 0 0 12Z", "#fbfcff", 1.8, 0.95);
  g.path("M0 15Q-1 -4 1 -24M-1 2l-4 -3M-1 -6l-4 -3M0 -2l4 -4M1 -10l4 -4", "", "#9aa6cc", 1.2, 0.9);
}
ENDS.scales = {
  // It is not as light as it could be.
  *heavy(r, d, b, h, f, p) {
    slide(r, b, "tilts", -1, 500, spring2);
    S.pat();
    r.to({ oL: 1.5, oR: 1.5, b: -5 * d });
    p.d = -d;
    p.sees = [r.m.x, r.fl + 60];
    yield r.w8(600);
    // Well?
    p.howl = 0.12;
    r.fx("dash", off(r, p, 40 * p.d, 50, { vx: 80 * p.d, vy: 0, s: 0.8, life: 0.25 }));
    S.pat();
    yield r.w8(160);
    p.howl = 0;
    r.to({ gx: -5 * d, gy: -4, oL: 0.8, oR: 0.8, b: 0 });
    yield* looksAround(r, 230);
    r.to({ gx: 5 * d, gy: 4, bl: 0.6, oL: 0.7, oR: 0.7, sy: 0.94 });
    yield r.w8(400);
    // It opens. A little at a time everything comes out that is not its own.
    const ITEMS = [
      ["cookie", (g) => { knob(g, 0, 0, 9, 9, "#d9a05a", 1.8, 0.9); for (const [x, y] of [[-3, -3], [3, 1], [-2, 4]]) g.oval(x, y, 1.8, 1.8, "#6b4526", "", 0, 1); }],
      ["cheese", (g) => { g.size(0.7, 0.7); g.move(0, 8); drawCheese(g, {}); }],
      ["slipper", (g) => { solid(g, "M-13 5H12Q15 3 11 0H-13Q-16 3 -13 5Z", "#a9744a", 1, 0.8); g.path("M-9 0Q-4 -8 1 0M2 0Q6 -6 9 0", "", "#6b4526", 2, 1); }],
      ["sock", (g) => solid(g, "M-5 -12H5V2L11 6Q13 11 7 12H-1Q-6 11 -5 4Z", "#8fc4e8", 1.6, 0.9)],
    ];
    const all = [];
    for (let i = 0; i < ITEMS.length; i++) {
      h.shake = 3;
      h.sqV = 2;
      const [x, y] = [h.x, h.y],
        q = put(r, x, y, [16, 14, 16, 16], ITEMS[i][1], { k: 0.2, low: 9, vr: 0 });
      all.push(q);
      slide(r, q, "k", 1, 200, spring2);
      yield arc(r, q, r.m.x + (46 + i * 25) * d, r.base + 9, 40, 420);
      S.pat();
      slide(r, b, "tilts", -1 + (i + 1) * 0.42, 300);
      r.to({ bl: 0.6 + i * 0.1, sy: 0.94 - i * 0.03 });
      yield r.w8(130);
    }
    // It has only looked after them.
    r.to({ gx: 0, gy: 4 });
    yield r.w8(400);
    const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, sees: [all[1].x, 0], legs: 600 });
    slide(r, m, "x", all[1].x - 20 * d, clamp(Math.abs(m.x - all[1].x) * 2.4, 700, 1500), glide);
    // One after the other it gives them back.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 44, b: 9 * d, gx: 5 * d, gy: 5 });
    yield r.w8(700);
    arc(r, all[2], p.x - 20 * d, r.base + 8, 20, 420);
    yield* until(r, () => Math.abs(m.x - all[1].x + 20 * d) < 5, 1000);
    m.joy = true;
    all[1].move = (a) => {
      a.x = m.x + 16 * m.f;
      a.y = m.y + 14;
      a.gone = m.gone;
    };
    m.d = -d;
    m.goesOff(-d, 210);
    yield r.w8(400);
    // The cookie. It thinks for a moment. Half of it.
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 0.9, oR: 0.9 });
    p.glad = 1;
    all[0].k = 0.7;
    S.crush();
    yield arc(r, all[0], p.x - 26 * d, r.base + 44, 20, 380);
    all[0].gone = true;
    p.sqV = 2;
    r.fx("crumb", off(r, p, 26 * p.d, 40, { vx: 20 * p.d, vy: -40, g: 300, s: 0.8, life: 0.5 }));
    slide(r, b, "tilts", 0.9, 500, spring2);
    yield r.w8(400);
    glad(r, { gx: 4 * d, sy: 1.04, bl: 0.4 });
    r.fx("heart", off(r, h, 0, 20, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(700);
    for (const q of all) if (!q.gone) q.leave(r);
  },
  // It is a dog, after all.
  *feather2(r, d, b, h, f, p) {
    p.d = -d;
    p.sees = [f.x, f.y];
    r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // It has to look very closely.
    yield slide(r, p, "x", f.x + 38 * d, 420);
    f.lifts = 10;
    yield r.w8(200);
    f.lifts = -10;
    yield r.w8(200);
    for (let i = 0; i < 3; i++) {
      slide(r, p, "howl", 0.2 + i * 0.2, 170);
      p.lid = 0;
      p.blinks = 0;
      r.to({ oL: 1.3, oR: 1.3, sy: 1 - i * 0.04, b: -i * 3 * d });
      yield r.w8(230);
    }
    slide(r, p, "howl", 0, 60);
    p.sqV = -4;
    p.shake = 3;
    S.crush();
    for (let i = 0; i < 5; i++) r.fx("dash", off(r, p, 36 * p.d, 36 + i * 6, { vx: 260 * p.d, vy: rnd(-50, 50), s: 1.2, life: 0.3 }));
    f.move = null;
    r.kick({ b: -70 * d, ear: 12 });
    r.squeeze = true;
    r.hat.vx = -160 * d;
    slide(r, b, "tilts", -0.7, 420, spring2);
    yield arc(r, f, r.m.x + 40 * d, r.fl + 130, 30, 420, out);
    r.squeeze = false;
    r.to({ oL: 1.2, oR: 1.2, gy: -4, b: 0, sy: 1 });
    // Everything that floats is an invitation.
    p.glad = 1;
    p.sees = null;
    let round = 0;
    const falls2 = r.fn("path2", 3000, (q) => {
      const x = r.m.x + 40 * d + Math.sin(q * 9) * 70 * d + q * 60 * d,
        y = mix(r.fl + 130, r.base + 24, q) + Math.sin(q * 18) * 10;
      f.x = clamp(x, 30, r.U - 30);
      f.y = y;
      f.lifts = Math.cos(q * 9) * 40;
      p.sees = [f.x, f.y];
    }, lin);
    let done = false;
    falls2.then(() => { done = true; });
    while (!done && round < 9) {
      round++;
      const x = clamp(f.x + (round % 2 ? 26 : -26), 40, r.U - 40);
      p.d = Math.sign(f.x - p.x) || p.d;
      yield arc(r, p, x - 16 * p.d, r.base, 34, 330);
      p.sqV = -2.6;
      S.pat();
      r.to({ gx: clamp((p.x - r.m.x) / 14, -8, 8), gy: 0 });
      if (round === 3) glad(r, { gx: 5 * d });
    }
    yield* until(r, () => done, 800);
    f.move = (a) => {
      const [x, y] = headOf(p);
      a.x = p.x + (x + 15) * p.f;
      a.y = p.y + y - 10;
      a.lifts = 70 * p.f;
    };
    S.pat();
    p.d = Math.sign(r.m.x - p.x) || -d;
    yield slide(r, p, "x", r.m.x + 76 * (p.x > r.m.x ? 1 : -1), 600);
    // Again! Again! The office is closed for today.
    for (let i = 0; i < 3; i++) {
      p.sqV = i % 2 ? 2 : -2;
      yield r.w8(160);
    }
    r.to({ [p.x > r.m.x ? "ex" : "ax"]: 30 * (p.x > r.m.x ? 1 : -1), [p.x > r.m.x ? "ey" : "ay"]: 22, b: 7 * (p.x > r.m.x ? 1 : -1) });
    yield r.w8(300);
    for (let i = 0; i < 3; i++) {
      p.sqV = -1.4;
      S.pat();
      yield r.w8(170);
    }
    r.burst("heart", 2, (i) => off(r, p, -10 + i * 20, 80, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r);
    yield r.w8(700);
  },
  // To the last hair.
  *even(r, d, b, h, f, p) {
    for (const t of [0.7, -0.5, 0.3, -0.16, 0]) {
      yield slide(r, b, "tilts", t, 300, ease);
      r.to({ gx: (6 + t * 2) * d, oL: 1.2, oR: 1.2 });
    }
    yield r.w8(300);
    p.d = -d;
    p.sees = [b.x, 60];
    p.lid = 0.5;
    yield r.w8(500);
    // Somebody comes and sits down, because it is so nice there.
    const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, legs: 700, flees: 420 });
    r.to({ gx: -5 * d, oL: 1.4, oR: 1.4 });
    yield slide(r, m, "x", b.x - 74 * d, clamp(Math.abs(m.x - b.x) * 2.2, 700, 1600), glide);
    r.to({ gx: 5 * d });
    const [px, py] = panOf(b, -1);
    m.sqV = -2;
    yield arc(r, m, px, py + 2, 34, 400);
    onPan(m, b, -1, 2);
    m.joy = true;
    m.sits = 0;
    slide(r, b, "tilts", -1, 340, spring2);
    r.to({ oL: 1.6, oR: 1.6, ex: -30, ey: 0, ear: 0.9 });
    yield r.w8(450);
    p.lid = 1;
    p.sees = [m.x, m.y];
    p.howl = 0.1;
    p.shake = 2;
    r.burst("steam", 2, (i) => off(r, p, -8 + i * 16, 80, { vy: -26, s: 0.7, life: 0.7 }));
    m.joy = false;
    m.d = Math.sign(p.x - m.x) || d;
    yield r.w8(400);
    // It understands. It gets up, and quickly.
    m.move = null;
    h.move = null;
    slide(r, b, "tilts", 0.9, 260, spring2);
    m.sits = 99;
    arc(r, m, b.x - 90 * d, r.base, 30, 420).then(() => { m.d = -d; m.goesOff(-d, 420); });
    S.pat();
    p.howl = 0;
    yield arc(r, h, r.m.x + 34 * d, r.fl + 74, 70, 620);
    r.to({ ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 6, oL: 1.2, oR: 1.2 });
    r.kick({ sy: -2 });
    S.pat();
    yield r.w8(500);
    // Give me that. And now a paw.
    yield slide(r, p, "x", r.m.x + 96 * d, 500);
    p.sits = 0;
    p.lid = 0.6;
    yield r.w8(200);
    slide(r, p, "paw", 1, 220, spring2);
    r.to({ [d > 0 ? "ex" : "ax"]: 40 * d, [d > 0 ? "ey" : "ay"]: 34, b: 9 * d, gy: 3 });
    yield r.w8(300);
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ey: i % 2 ? 90 : -90 } : { ay: i % 2 ? 90 : -90 });
      p.sqV = i % 2 ? 1 : -1;
      S.pat();
      yield r.w8(150);
    }
    slide(r, p, "paw", 0, 200);
    p.glad = 1;
    // It has passed. That is stamped.
    const st = put(r, p.x - 30 * d, r.base + 60, [16, 14, 16, 20], (g) => {
      solid(g, "M-4 -6V-18Q0 -22 4 -18V-6Z", "#8f6440", 1.4, 0.9);
      solid(g, "M-12 2V-7H12V2Z", "#c9a17a", 1.6, 0.9);
    }, { k: 0.1 });
    grows(r, st, 160);
    yield arc(r, st, r.m.x + 8 * d, r.fl + 64, 16, 320, inn);
    S.land(0.6);
    r.kick({ b: -50 * d, sy: -2 });
    r.squeeze = true;
    yield r.w8(160);
    const mark = put(r, r.m.x, r.fl + 56, [12, 12, 12, 12], (g) => {
      for (const [x, y, q] of [[0, 3, 5], [-6, -4, 2.4], [-2, -7, 2.4], [3, -7, 2.4], [7, -3, 2.4]]) g.oval(x, y, q, q * 0.9, LAPIS, "", 0, 0.75);
    }, { sudden: true });
    mark.move = (a) => {
      a.x = r.m.x + 2 + r.v.b * 0.4;
      a.y = r.fl + r.m.y - r.y + 60 * r.v.sy;
      a.rot = -r.v.b * 0.6;
    };
    st.leave(r);
    r.squeeze = false;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gy: -5, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    glad(r, { sy: 1.05, gy: 0 });
    yield r.w8(800);
    mark.leave(r);
  },
};
CLIPS.scales = function* (r) {
  const d = yield* stage(r, 360),
    b = put(r, r.m.x + 118 * d, r.base, [66, 4, 66, 96], drawBalance, { tilts: 0, back: true, d }),
    p = anubis(r, edgeOf(r, d), { d: -d, flees: 220 });
  grows(r, b, 420);
  r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
  yield slide(r, p, "x", r.m.x + 226 * d > r.U - 40 || r.m.x + 226 * d < 40 ? clamp(r.m.x + 226 * d, 50, r.U - 50) : r.m.x + 226 * d, clamp(Math.abs(p.x - r.m.x) * 3, 1000, 2200), glide);
  yield r.w8(350);
  // The feather. Whoever weighs more than that has something on his mind.
  const f = put(r, p.x - 26 * d, r.base + 60, [14, 18, 14, 30], drawPlume, { k: 0.1, lifts: 0 });
  grows(r, f, 200);
  const [fx, fy] = panOf(b, 1);
  yield arc(r, f, fx, fy + 14, 24, 480);
  onPan(f, b, 1, 14);
  S.pat();
  slide(r, b, "tilts", 0.12, 300);
  yield r.w8(300);
  p.paw = 0;
  slide(r, p, "paw", 1, 200).then(() => slide(r, p, "paw", 0, 300));
  r.to({ oL: 1.4, oR: 1.4, gx: 5 * d });
  yield r.w8(500);
  // And now yours, please.
  r.to({ ex: -36, ey: 60, ear: 0.6, gy: 5, oL: 0.9, oR: 0.9 });
  yield r.w8(400);
  const h = put(r, r.m.x, r.fl + 34, [18, 18, 18, 18], drawHeart2, { k: 0.1, glow: 0.3, tone: "#ff9fb2", far: 120 });
  grows(r, h, 260);
  r.kick({ sy: 2 });
  yield r.w8(260);
  r.to({ ex: d > 0 ? 28 : 0, ey: d > 0 ? 14 : 0, ax: d > 0 ? 0 : -28, ay: d > 0 ? 0 : 14, b: 7 * d, gy: 0 });
  const [hx, hy] = panOf(b, -1);
  yield arc(r, h, hx, hy + 16, 30, 520);
  onPan(h, b, -1, 16);
  S.pat();
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gx: 6 * d, oL: 1.2, oR: 1.2 });
  yield r.w8(200);
  yield* ends(r, "scales", d, b, h, f, p);
  for (const a of [h, f]) {
    a.move = null;
    if (!a.gone) a.leave(r);
  }
  b.leave(r);
  if (!p.gone && !p.leaving) p.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- a face with something missing ----

// It lies there and looks at the desert. nose: whether it has one. awake: whether it is one of those that look back.
function drawGreat(g, a) {
  const S = "#e4bb74",
    D = "#b3873f",
    P = "#f0cd8f",
    w = a.awake;
  // The part that nobody remembers: behind there is a lion. Its tail lies around it.
  const body = "M-100 -3C-107 -26 -98 -49 -70 -50C-44 -52 -16 -50 8 -36L16 -3Z";
  solid(g, body, S, 4, 0.95);
  // It has been standing in the wind for a while.
  g.save();
  g.clip(body);
  g.path("M-108 -14Q-80 -18 -56 -13T-4 -15T30 -13M-108 -27Q-84 -31 -58 -26T-6 -29T30 -26M-104 -39Q-76 -42 -50 -38T4 -39", "", D, 1.6, 0.45);
  g.restore();
  solid(g, "M-90 -3C-97 -24 -82 -38 -66 -34C-50 -30 -48 -16 -49 -10Q-38 -14 -32 -9Q-29 -6 -31 -3Z", S, 3, 0.95);
  g.path("M-41 -4.4Q-43 -7.4 -40 -10M-35.4 -4.4Q-37 -7 -35 -8.8", "", D, 1.5, 0.9);
  g.path("M-97 -16Q-108 -10 -101 -5Q-92 -2 -84 -7", "", D, 6.4, 0.9);
  g.path("M-97 -16Q-108 -10 -101 -5Q-92 -2 -84 -7", "", S, 4, 1);
  // The paws, one behind the other.
  solid(g, "M10 -4V-15Q34 -21 66 -17Q76 -15 75 -8L73 -4Z", "#cda25c", 1.6, 0.95);
  solid(g, "M-6 -3V-17Q20 -22 54 -17Q66 -16 66 -8Q66 -3 62 -3Z", S, 3, 0.95);
  g.path("M49 -4Q46.6 -9.6 50 -14.6M57 -4Q55 -9 58 -13.6M0 -6.6H38", "", D, 1.7, 0.8);
  // What it lies on.
  solid(g, "M-106 2V-4H78V2Z", "#cda25c", 1.2, 0.95);
  // The head, seen from the side that it likes best.
  g.save();
  g.move(0, w * Math.sin(a.age * 1.4) * 0.6);
  g.turn(a.tips3 || 0, 6, -40);
  // The cloth: over the shoulder, and in front of it.
  const cloth = "M6 -91C-14 -93 -27 -80 -30 -62C-32 -46 -34 -34 -41 -20L-6 -18C-4 -24 -3 -28 -2 -33L0 -17H20C20 -30 19 -40 14 -50L24 -84Q18 -91 6 -91Z";
  solid(g, cloth, S, 4, 0.95);
  g.save();
  g.clip(cloth);
  g.path("M-42 -26Q-20 -20 0 -30M-38 -36Q-18 -29 2 -40M-36 -46Q-16 -40 4 -50M-34 -56Q-14 -50 4 -60M-32 -66Q-12 -60 6 -69M-28 -76Q-10 -70 8 -78M-20 -86Q-6 -79 12 -86M-2 -24H22M-2 -32H22M-2 -40H20", "", "#c4954b", 3.4, 0.75);
  g.restore();
  g.path("M-2 -33L0 -18", "", D, 1.6, 0.8);
  // Its face. A lot of it has been looked at for a long time.
  solid(g, `M5 -80C14 -88 27 -86 31 -78C32.4 -74 31.6 -71 32 -67${a.nose > 0.5 ? "L42 -57.4C43 -53.6 38 -52.6 33.4 -52.8" : "L30 -62L32.4 -59.4L29.6 -56L33 -53.4"}C36.4 -51.4 36.6 -48.6 34.4 -47C37 -45.4 36.6 -41.8 33 -40.8C33 -33.6 26 -29.6 17 -30.4C9 -32 4 -42 3 -54Z`, P, 3, 0.95);
  if (a.nose <= 0.5) g.path("M30 -62L32.4 -59.4L29.6 -56L33 -53.4L28 -54.4L26.4 -58.4Z", "#c4954b", "", 0, 0.9);
  g.path("M8 -62C3 -66 -1 -60 2 -55Q4 -51 8 -53", S, D, 1.6, 1);
  // A band around its forehead.
  g.path("M5 -78.6Q17 -88.6 30.6 -78.8", "", D, 6.4, 1);
  g.path("M5 -78.6Q17 -88.6 30.6 -78.8", "", S, 3.8, 1);
  g.path("M22 -31L23.4 -21H30L29 -32", D, "", 0, 0.75);
  const o = w * (a.lid === undefined ? 1 : a.lid);
  if (o > 0.2) {
    g.path(`M13.6 -65Q19 ${f1(-66 - 5 * o)} 26 -64.6Q20 ${f1(-64 + 3.4 * o)} 13.6 -65Z`, WH, D, 1.2, 1);
    g.oval(21 + (a.hx || 0) * 0.5, -65.4 + (a.hy || 0) * 0.3, 2.1, 2.7 * o, INK, "", 0, 1);
    g.oval(21.8 + (a.hx || 0) * 0.5, -66.4 + (a.hy || 0) * 0.3, 0.7, 0.8 * o, WH, "", 0, 1);
  } else g.path("M13.6 -65Q19.6 -61.4 26 -65M13.6 -65L9.6 -63.4", "", "#7a5a26", 2, 1);
  g.path(`M12 -71.6Q19 ${f1(-75.6 - w * (a.lifts2 || 0) * 3)} 27 -71.4M23.6 -46.6Q28 ${f1(-45.8 + (a.joy ? 4 : 1))} 33.6 ${a.joy ? -48 : -47}`, "", "#7a5a26", 1.9, 1);
  g.oval(16, -52, 4.4, 2.8, "#e8a06a", "", 0, 0.5);
  if (a.instead) {
    g.save();
    g.move(30, -56);
    a.instead(g, a);
    g.restore();
  }
  g.restore();
}
const great = (r, x, more) => put(r, x, r.base, [108, 6, 80, 108], drawGreat, Object.assign({ nose: 1, awake: 0, lid: 1, hx: 0, hy: 0, tips3: 0, back: true }, more));
// Its middle is where it was broken off.
const drawNose3 = (g) => {
  solid(g, "M-5 -7L8 1Q9 6 -3 6L-6 2L-4 -2Z", "#dcb36c", 1.8, 0.95);
};
// Where that is missing, on the screen.
const noseOf = (s) => [s.x + 32 * s.d, s.y + 57];
ENDS.nose = {
  // There is not much choice.
  *instead2(r, d, s, n) {
    const TRY = [
      (g) => {
        solid(g, "M-3 -5Q14 -6 30 0Q14 6 -3 5Z", "#f08a3c", 2, 0.95);
        g.path("M4 -3v3M12 1v3M18 -3v2", "", "#c4611c", 1.2, 0.8);
        g.path("M-3 -3l-5 -5M-4 0h-6M-3 3l-5 4", "", "#6fa844", 2.4, 1);
      },
      (g) => {
        g.path("M-2 -2Q8 12 24 2", "", "#a9782a", 9, 1);
        g.path("M-2 -2Q8 12 24 2", "", "#ffd84d", 7, 1);
      },
    ];
    const hands = function* (draw, box) {
      r.to({ [d > 0 ? "ax" : "ex"]: -24 * d, [d > 0 ? "ay" : "ey"]: 44, b: -7 * d, gx: -4 * d, gy: 5, oL: 0.8, oR: 0.8 });
      yield r.w8(260);
      const q = put(r, r.m.x + 24 * d, r.fl + 50, box, draw, { k: 0.1, d: s.d });
      grows(r, q, 180);
      r.to({ ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 0, b: 8 * d, gx: 6 * d, gy: -3 });
      const [x, y] = noseOf(s);
      yield arc(r, q, x, y, 12, 380);
      q.gone = q.sudden = true;
      s.instead = draw;
      s.sqV = -0.6;
      S.pat();
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -6 * d, oL: 0.6, oR: 1.2 });
      yield r.w8(700);
    };
    for (const t of TRY) {
      yield* hands(t, [34, 12, 34, 12]);
      yield* shakesHead(r, 3);
      s.instead = null;
      const [x, y] = noseOf(s),
        q = put(r, x, y, [34, 12, 34, 12], t, { sudden: true, d: s.d, g: 700, vx: -60 * d, vy: 90, vr: 300, low: 5 });
      r.later(900, () => q.leave(r));
      yield r.w8(200);
    }
    // Somebody is watching. Somebody has something orange in the middle of its face.
    const k = quietly(r, 0.62, edgeOf(r, -d), d, { sees: [s.x, 60], flees: 160 });
    yield slide(r, k, "x", r.m.x - 58 * d, clamp(Math.abs(k.x - r.m.x) * 3, 800, 1700), glide);
    r.to({ gx: -5 * d, gy: 5, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    r.to({ gx: 6 * d, gy: -3 });
    yield r.w8(300);
    r.to({ gx: -5 * d, gy: 5, ear: 1.2 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(500);
    k.sqV = 2;
    const [nx, ny] = noseOf(s);
    yield arc(r, k, nx + 8 * s.d, ny - 14, 60, 700);
    k.d = s.d;
    k.move = (a) => {
      a.x = nx + 8 * s.d;
      a.y = ny - 14 + Math.sin(a.age * 2) * 0.8;
    };
    S.pat();
    r.to({ gx: 6 * d, gy: -3, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    // From here... if one shuts one eye...
    r.to({ oL: d > 0 ? 0 : 0.8, oR: d > 0 ? 0.8 : 0, b: -7 * d });
    yield r.w8(600);
    k.beak = 1;
    s.awake = 1;
    s.hx = 3;
    S.pat();
    yield r.w8(200);
    k.beak = 0;
    r.to({ oL: 1.5, oR: 1.5, b: 0 });
    yield r.w8(500);
    s.joy = true;
    s.lid = 0;
    yield r.w8(140);
    s.lid = 1;
    glad(r, { gx: 5 * d, gy: -2 });
    r.burst("heart", 2, (i) => off(r, s, 20 * s.d + i * 14, 96, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(1000);
    k.move = null;
    yield arc(r, k, r.m.x + 60 * d, r.base, 30, 420);
    s.awake = 0;
  },
  // One should not have been so near.
  *sneezes2(r, d, s, n) {
    r.to({ gx: 6 * d, gy: -4, oL: 1.1, oR: 1.1 });
    // Dust. It has been collecting that since the pharaohs.
    r.burst("dust", 5, () => off(r, s, (30 + rnd(-6, 10)) * s.d, 56, { vx: rnd(-20, 20), vy: -8, s: 0.8, life: 0.8, col: SAND }));
    yield r.w8(400);
    s.awake = 1;
    s.lid = 1;
    s.hx = 3;
    r.kick({ ear: 12 });
    r.to({ oL: 1.6, oR: 1.6 });
    yield r.w8(400);
    // It is alive. And it... it is going to...
    for (let i = 0; i < 3; i++) {
      s.lid = 0.3 - i * 0.1;
      s.lifts2 = i + 1;
      slide(r, s, "tips3", -(3 + i * 3.4), 200, spring2);
      r.to({ b: -(3 + i * 3) * d, sy: 0.97 - i * 0.05 });
      yield r.w8(270);
    }
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 6 });
    yield r.w8(200);
    s.lid = 0;
    s.lifts2 = 0;
    slide(r, s, "tips3", 12, 70, inn);
    S.crush();
    S.land(1);
    s.shake = 6;
    for (let i = 0; i < 9; i++) r.fx("dash", off(r, s, 40 * s.d, 34 + i * 4, { vx: 420 * s.d, vy: rnd(-70, 70), s: 1.5, life: 0.35 }));
    r.burst("dust", 9, () => off(r, s, rnd(20, 60) * s.d, rnd(2, 40), { vx: rnd(120, 300) * s.d, vy: rnd(-60, 10), s: rnd(1, 1.6), life: 0.8, col: SAND }));
    r.squeeze = true;
    r.hat.vx = 260 * s.d;
    const x1 = clamp(r.m.x - 230 * d, r.lo, r.hi);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -14 * d });
    yield r.fn("path", clamp(Math.abs(x1 - r.m.x) * 3.4, 300, 800), ((x0) => (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = Math.sin(p * Math.PI) * 24;
      r.m.spin = -360 * p * d * (Math.abs(x1 - x0) > 120 ? 1 : 0);
    })(r.m.x), out);
    r.m.spin = 0;
    r.m.y = 0;
    S.land(0.7);
    r.squeeze = false;
    slide(r, s, "tips3", 0, 400, spring2);
    s.lid = 1;
    // Sand in every fold.
    r.to({ oL: 0.6, oR: 0.6, b: 0, sy: 0.9, c: 0.4, gx: 5 * d });
    r.tw("soot", 0.22, 100);
    yield r.w8(700);
    yield* shakesHead(r, 5);
    r.tw("soot", 0, 500);
    r.burst("crumb", 6, () => ({ x: rnd(20, 100), y: rnd(50, 100), vx: rnd(-90, 90), vy: rnd(-90, 0), g: 400, col: "#e6c07b", s: 1, life: 0.6 }));
    r.to({ sy: 1 });
    yield r.w8(300);
    // Bless you. It even has a handkerchief for that.
    yield go(r, clamp(s.x - 96 * d, r.lo, r.hi), { v: 150, rate: 14, lean: 7, oL: 1, oR: 1 });
    const h = put(r, r.m.x + 30 * d, r.fl + 44, [18, 24, 18, 18], (g, a) => {
      const q = Math.sin(a.age * 3) * 2;
      solid(g, `M-13 -10Q0 -14 13 -10L${f1(11 + q)} 12Q0 ${f1(17 - q)} -11 ${f1(13 + q)}Z`, "#fbfcff", 2, 0.95);
      g.path("M-8 -5H8M-7 1H7", "", "#d8394f", 1.4, 0.8);
    }, { k: 0.1 });
    grows(r, h, 180);
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 4, b: 8 * d });
    yield r.w8(250);
    const [nx, ny] = noseOf(s);
    yield arc(r, h, nx + 2 * s.d, ny, 12, 360);
    for (let i = 0; i < 3; i++) {
      h.sqV = i % 2 ? 2 : -2;
      s.shake = 1.4;
      S.pat();
      yield r.w8(200);
    }
    s.joy = true;
    s.lid = 0;
    yield r.w8(150);
    s.lid = 1;
    s.hx = -3;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d });
    r.fx("heart", off(r, s, 24 * s.d, 96, { vy: -24, sway: 5, s: 1.1, life: 1.3 }));
    yield r.w8(900);
    h.leave(r);
    s.awake = 0;
  },
  // It holds. It only holds in the wrong place.
  *glue(r, d, s, n) {
    r.to({ gx: 5 * d, gy: 5, oL: 1, oR: 1 });
    yield r.w8(300);
    const pot = put(r, r.m.x - 40 * d, r.base, [16, 4, 16, 40], (g) => {
      solid(g, "M-12 0V-17H12V0Z", "#5f8ddb", 1.8, 0.9);
      g.oval(0, -17, 12, 3.4, "#f7f8fd", "#27417c", 1.2, 1);
      g.path("M4 -18L10 -36", "", "#8f6440", 2.6, 1);
    });
    grows(r, pot, 240);
    // Plenty of it. One can never have enough.
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 40, b: -8 * d, gx: -4 * d });
    yield r.w8(360);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 9 * d, gx: 5 * d, gy: 6 });
    yield r.w8(200);
    yield arc(r, n, r.m.x + 34 * d, r.fl + 40, 14, 260);
    for (let i = 0; i < 4; i++) {
      n.shake = 1;
      r.kick({ ex: i % 2 ? 60 : -60, ax: i % 2 ? 60 : -60 });
      r.fx("drop", off(r, n, rnd(-6, 6), 0, { vy: 20, g: 300, col: "#f7f8fd", s: 0.8, life: 0.5 }));
      yield r.w8(130);
    }
    // Up there with it, and press.
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 0, b: 9 * d, gy: -3 });
    n.d = n.f = s.d;
    const [nx, ny] = noseOf(s);
    yield arc(r, n, nx, ny, 10, 420);
    for (let i = 0; i < 3; i++) {
      s.shake = 0.8;
      S.pat();
      yield r.w8(150);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d });
    yield r.w8(600);
    // Hm?
    const sticks = (a) => {
      a.x = r.m.x + (4 + r.v.gx * 0.8 + r.v.b * 0.5) * 1;
      a.y = r.fl + r.m.y - r.y + 24 * r.v.sy;
      a.rot = -r.v.b * 0.5;
      a.d = r.v.gx < -1 ? -1 : 1;
    };
    yield arc(r, n, r.m.x + 4, r.fl + 24, 6, 90);
    n.move = sticks;
    n.comesForward(r);
    r.to({ oL: 1.2, oR: 1.2, c: 0, gx: 0, gy: 5 });
    yield r.w8(500);
    // It has a nose. It has never had one.
    r.to({ gx: 6, gy: 1, b: 5 });
    yield r.w8(400);
    r.to({ gx: -6, b: -5, sy: 1.05, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    glad(r, { gx: 5, b: 0, gy: -3 });
    r.fx("twinkle", { x: 70, y: 70, vy: -8, s: 1.1, life: 0.7 });
    yield r.w8(600);
    // Somebody clears a throat of stone.
    s.awake = 1;
    s.hx = 3;
    s.lifts2 = 0;
    s.shake = 1.4;
    S.pat();
    r.to({ gx: 6 * d, gy: -3, oL: 1.4, oR: 1.4, c: 0 });
    yield r.w8(600);
    r.to({ bl: 0.8, gy: 0, oL: 0.9, oR: 0.9 });
    // Off with it, then. It would, if it could.
    for (let i = 0; i < 4; i++) {
      r.to({ ex: d > 0 ? -34 : 0, ey: d > 0 ? 56 : 0, ax: d > 0 ? 0 : 34, ay: d > 0 ? 0 : 56, b: (i % 2 ? 9 : -6) * d, sy: i % 2 ? 1.08 : 0.92 }, 1.6);
      r.squeeze = i % 2 === 1;
      S.pat();
      yield r.w8(230);
    }
    r.squeeze = false;
    n.move = null;
    S.crush();
    r.kick({ b: -120 * d, sy: 4, ear: 12 });
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.4, oR: 1.4, sy: 1 });
    n.d = n.f = s.d;
    yield arc(r, n, nx, ny, 60, 520);
    n.gone = n.sudden = true;
    s.nose = 1;
    s.sqV = -0.8;
    S.pat();
    yield r.w8(300);
    s.joy = true;
    s.lid = 0;
    yield r.w8(150);
    s.lid = 1;
    glad(r, { gx: 5 * d });
    cheers2(r, 10);
    yield r.w8(800);
    s.awake = 0;
    pot.leave(r);
  },
};
CLIPS.nose = function* (r) {
  const d = yield* stage(r, 380),
    s = great(r, r.m.x + 196 * d, { d: -d, k: 0.1 });
  yield grows(r, s, 460);
  r.to({ gx: 6 * d, gy: -4, oL: 1.3, oR: 1.3, ear: 1 });
  yield r.w8(500);
  glad(r, { gx: 5 * d, gy: -3 });
  yield r.w8(400);
  // A likeness, a family likeness. It shows its good side, too.
  r.to({ gx: 7 * d, gy: -2, sy: 1.08, oL: 0.6, oR: 0.6, c: 0 });
  yield r.w8(600);
  // Clack.
  s.shake = 1.2;
  S.pat();
  r.kick({ ear: 8 });
  yield r.w8(240);
  s.nose = 0;
  const [nx, ny] = noseOf(s),
    n = put(r, nx, ny, [12, 10, 14, 12], drawNose3, { d: s.d, g: 760, vx: -46 * d, vy: 30, vr: 260 * s.d, low: 7, bounce: 0.3, sudden: true });
  S.crush();
  r.burst("crumb", 5, () => at(r, n, { vx: rnd(-50, 50), vy: rnd(-60, 10), g: 500, col: "#dcb36c", s: 1, life: 0.7 }));
  startled(r, { gx: 6 * d, gy: -2, sy: 1 });
  yield r.w8(800);
  r.to({ gy: 5, oL: 1.2, oR: 1.2 });
  yield r.w8(400);
  // Nobody has touched it. Nobody.
  yield* looksAround(r, 250);
  yield go(r, clamp(s.x - 96 * d, r.lo, r.hi), { v: 80, rate: 10, lean: 4 });
  yield* ends(r, "nose", d, s, n);
  if (!n.gone && !n.leaving) n.leave(r);
  s.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- pictures that would like to go out ----

// All of them look to the side. That is how one is remembered.
const FIGS = {
  walker: (g, a, c) => {
    const w = a.go3 ? Math.sin(a.age * 9) * 6 : 5;
    g.path(`M-2 0L${f1(-2 - w)} 15h4M2 0L${f1(2 + w)} 15h4M0 0V-14M0 -12L-9 -5L-13 -11M0 -12L10 -10L14 -16`, "", c, 3.2, 1);
    g.oval(0.6, -20, 5, 5.4, c, "", 0, 1);
    g.path("M-6 -20Q-7 -28 0 -27Q5 -27 5 -22L-3 -12Z", c, "", 0, 1);
    g.oval(3, -20.6, 1, 0.9, "#f1dfae", "", 0, 1);
    g.path("M-6 1L-4 -6H5L7 1Z", c, "", 0, 1);
  },
  bird: (g, a, c) => {
    const w = a.go3 ? Math.sin(a.age * 11) * 3 : 0;
    g.path(`M-14 4Q-6 -10 6 -10Q8 -18 14 -16L20 -13L13 -11Q12 2 0 6L-14 4Z`, c, "", 0, 1);
    g.path(`M-2 5L${f1(-3 - w)} 15h5M4 4L${f1(4 + w)} 15h5`, "", c, 2.2, 1);
    g.oval(11.4, -14, 0.9, 0.9, "#f1dfae", "", 0, 1);
  },
  cat: (g, a, c) => {
    const w = a.go3 ? Math.sin(a.age * 10) * 2 : 0;
    g.path(`M-9 15C-12 2 -4 -6 1 -7L1 -18L4 -14H9L12 -18L12 -8Q9 -4 9 2L10 15Z`, c, "", 0, 1);
    g.path(`M-9 13Q-18 12 -16 ${f1(3 + w)}`, "", c, 2.8, 1);
    g.oval(8, -10.6, 0.9, 1, "#f1dfae", "", 0, 1);
  },
  eye: (g, a, c) => {
    g.path("M-14 -2Q0 -13 15 -2Q0 7 -14 -2ZM-15 -11Q0 -19 15 -10M-2 5L-4 14M3 5Q6 12 14 12", "", c, 2.6, 1);
    g.oval(a.go3 ? Math.sin(a.age * 3) * 5 : 0, -2.6, 3.6, 3.6, c, "", 0, 1);
  },
  waves: (g, a, c) => {
    const t = a.go3 ? a.age * 5 : 0;
    for (const y of [-7, 0, 7]) {
      let d = "";
      for (let i = 0; i <= 8; i++) d += `${i ? "L" : "M"}${-16 + i * 4} ${f1(y + (i % 2 ? -3 : 3) + Math.sin(t + i) * (a.go3 ? 1.4 : 0))}`;
      g.path(d, "", c, 2.4, 1);
    }
  },
};
const WALLAT = [["eye", -52, -72], ["bird", -20, -72], ["walker", 14, -72], ["cat", 48, -72], ["waves", -50, -32], ["walker", -16, -32], ["bird", 18, -32]];
const INK2 = "#8a5a2a";
// slots: what is still on it: [figure, x, y]. more: drawn on it by somebody.
function drawWall3(g, a) {
  solid(g, "M-76 0V-96Q-74 -101 -68 -101H68Q74 -101 76 -96V0Z", "#ecd5a0", 4, 0.95);
  g.path("M-70 -52H70M-70 -94H70M-70 -10H70", "", "#cda45a", 2, 0.9);
  for (const s of a.slots) {
    if (s.out) continue;
    g.save();
    g.move(s.x, s.y);
    if (s.turn3) g.turn(s.turn3, 0, 0);
    FIGS[s.fig](g, s, INK2);
    g.restore();
    s.age = a.age;
  }
  if (a.scribbles) a.scribbles(g, a);
}
function drawFig(g, a) {
  g.move(0, -16 - Math.abs(Math.sin(a.age * 9)) * 1.6 * (a.go3 ? 1 : 0));
  g.path("M-13 16Q0 12 13 16Q0 20 -13 16Z", "#5a66b8", "", 0, 0.12);
  FIGS[a.fig](g, a, INK2);
}
const chips = (r, a, x, up) => r.burst("crumb", 3, () => off(r, a, x + rnd(-5, 5), up, { vx: rnd(-60, 60), vy: rnd(-80, -10), g: 460, col: "#ecd5a0", s: rnd(0.8, 1.2), life: 0.6 }));
ENDS.reliefs = {
  // Where are they going? It has not finished with them.
  *walkoff(r, d, w) {
    const outs = [];
    for (const [i, k] of [2, 1, 3, 5].entries()) {
      const s = w.slots[k];
      s.go3 = true;
      yield r.w8(260);
      s.out = true;
      const f = put(r, w.x + s.x, r.base - s.y - 16, [22, 6, 22, 40], drawFig, { fig: s.fig, go3: true, age: s.age || 0, d: -d, sudden: true, slot: s, legs: 260 });
      outs.push(f);
      chips(r, w, s.x, -s.y);
      S.pat();
      yield arc(r, f, clamp(r.m.x + (76 - i * 8) * d, 20, r.U - 20), r.base, 18, 330);
      slide(r, f, "x", clamp(r.m.x - (130 + i * 44) * d, 24, r.U - 24), 2600 + i * 200, lin);
      r.to(i ? { gx: clamp((f.x - r.m.x) / 12, -8, 8), gy: 4, oL: 1.4, oR: 1.4 } : { gx: 6 * d, gy: 4, oL: 1.6, oR: 1.6, ear: 1.2 });
      yield r.w8(200);
    }
    r.to({ brow: 0.6, oL: 0.8, oR: 0.8, gx: -6 * d, gy: 3 });
    yield r.w8(600);
    yield* until(r, () => (outs[3].x - r.m.x) * d < -70, 2000);
    // Everybody back. One behind the other, please.
    yield* dash(r, clamp(r.m.x - 230 * d, r.lo, r.hi), 330);
    r.to({ gx: 6 * d, brow: 0.7, [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 14, b: 7 * d });
    outs.forEach((f) => { f.d = d; });
    yield r.w8(260);
    outs.forEach((f, i) => slide(r, f, "x", w.x - (100 - i * 6) * d, 1100 + i * 170, lin));
    let last = 0;
    while (Math.abs(outs[3].x - w.x + 82 * d) > 6 && last++ < 16) {
      r.kick(d > 0 ? { ey: 70 } : { ay: 70 });
      S.pat();
      yield r.w8(110);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    r.to({ b: 8 * d, ga: 1, gx: 5 * d });
    r.rate = 16;
    r.dir = d;
    r.tw("x", clamp(w.x - 132 * d, r.lo, r.hi), clamp(Math.abs(w.x - 132 * d - r.m.x) * 5, 300, 1500), lin).then(() => r.to({ ga: 0, b: 0 }));
    // In with them. Any one of them, anywhere.
    const free = [2, 1, 3, 5].map((k) => w.slots[k]).reverse();
    for (const [i, f] of outs.entries()) {
      const s = free[i];
      yield arc(r, f, w.x + s.x, r.base - s.y - 16, 26, 300);
      f.gone = true;
      s.fig = f.fig;
      s.go3 = false;
      s.turn3 = [180, 0, -24, 90][i];
      s.out = false;
      w.shake = 1;
      chips(r, w, s.x, -s.y);
      S.pat();
      yield r.w8(80);
    }
    yield r.w8(200);
    r.to({ gx: 6 * d, gy: -2, brow: 0, oL: 1, oR: 1 });
    yield r.w8(500);
    // It is quite sure that it had been different.
    r.to({ b: 16 * d, oL: 0.7, oR: 1.2 });
    yield r.w8(600);
    r.to({ b: 0, oL: 0.5, oR: 0.5, gx: 0 });
    yield r.w8(500);
    glad(r);
    yield r.w8(400);
  },
  // It has only leaned against it for a moment.
  *flat2(r, d, w) {
    yield go(r, clamp(w.x - 100 * d, r.lo, r.hi), { v: 60, rate: 8, lean: 3 });
    r.to({ b: 14 * d, oL: 0.4, oR: 0.4, gx: -4 * d, c: 0.3 });
    r.fx("steam", { x: 60, y: 30, vy: -18, s: 0.8, life: 0.9 });
    yield r.w8(700);
    w.shake = 1.4;
    startled(r, { b: 16 * d, gx: 6 * d });
    // Whoop.
    S.glide();
    r.tw("qx", 0.02, 260, inn);
    yield r.fn("path", 280, ((x0) => (p) => { r.m.x = mix(x0, w.x - 30 * d, p); })(r.m.x), inn);
    r.m.qx = r.m.qy = 0.02;
    r.burst("dust", 6, () => off(r, w, -40 * d + rnd(-14, 14), rnd(10, 60), { vx: rnd(-30, 30), vy: -14, s: 1, life: 0.6, col: SAND }));
    // It is a picture. From the side.
    const s = { fig: "tab4", x: -44 * d, y: -32, go3: true, out: false, dir: d };
    w.slots[4].out = true;
    w.slots[5].out = true;
    w.slots.push(s);
    yield r.w8(700);
    const steps3 = function* (x, ms) {
      s.dir = Math.sign(x - s.x) || s.dir;
      const goes = slide(r, s, "x", x, ms, lin);
      for (let i = 0; i < ms / 200; i++) {
        S.step(i % 2);
        yield r.w8(200);
      }
      yield goes;
    };
    s.wow = true;
    yield r.w8(500);
    s.wow = false;
    yield* steps3(0, 700);
    // The bird next door says hello.
    w.slots[6].go3 = true;
    yield r.w8(400);
    yield* steps3(-30, 600);
    w.slots[2].go3 = w.slots[1].go3 = w.slots[3].go3 = true;
    for (let i = 0; i < 6; i++) {
      s.dir = -s.dir;
      r.fx("note", off(r, w, rnd(-50, 50), 104, { vx: rnd(-10, 10), vy: -20, sway: 5, s: 0.8, life: 1 }));
      S.pat();
      yield r.w8(260);
    }
    for (const q of w.slots) if (q !== s) q.go3 = false;
    // And how does one get out of here?
    s.wow = true;
    w.shake = 2;
    yield r.w8(400);
    yield* steps3(-58 * d, 600);
    w.shake = 4;
    S.crush();
    s.out = true;
    w.slots[4].out = false;
    w.slots[5].out = false;
    r.m.x = clamp(w.x - 70 * d, r.lo, r.hi);
    r.m.qy = 1;
    r.tw("qx", 1, 300, spring2);
    chips(r, w, -58 * d, 34);
    chips(r, w, -58 * d, 60);
    r.to({ b: 0, oL: 1.5, oR: 1.5, c: 0 });
    r.kick({ sy: 4, ear: 12 });
    yield r.fn("path", 380, ((x0) => (p) => {
      r.m.x = mix(x0, clamp(w.x - 118 * d, r.lo, r.hi), p);
      r.m.y = Math.sin(p * Math.PI) * 22;
    })(r.m.x), lin);
    r.m.y = 0;
    S.land(0.6);
    yield r.w8(400);
    // It is still a little... from the side.
    for (let i = 0; i < 3; i++) {
      profile(r, i % 2 ? -d : d, i);
      yield r.w8(300);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1, gx: 0 });
    yield* shakesHead(r, 4);
    glad(r, { gx: 4 * d });
    yield r.w8(600);
  },
  // An artist. One is always misunderstood in one's own time.
  *doodle2(r, d, w) {
    // The last one is its masterpiece. That one is itself.
    const s = { fig: "tab4", x: 52, y: -32, go3: false, out: false, dir: -d };
    for (let i = 0; i < 4; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 34 : 26) * d, [d > 0 ? "ey" : "ay"]: 12, b: (i % 2 ? 9 : 5) * d, gx: 6 * d });
      chips(r, w, 52, 34);
      S.pat();
      if (i === 2) w.slots.push(s);
      yield r.w8(190);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d, sy: 1.05 });
    r.burst("twinkle", 4, () => off(r, w, 52 + rnd(-14, 14), 34 + rnd(-14, 14), { vy: -8, s: rnd(0.7, 1.1), life: 0.8 }));
    yield r.w8(700);
    // A moment in the shade.
    r.to({ gx: -5 * d, oL: 0.05, oR: 0.05, c: 0.4, sy: 0.96 });
    yield r.w8(400);
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, flees: 420, holds: (g) => {
      g.path("M0 2L10 -12", "", "#ffd84d", 3, 1);
      g.path("M10 -12l2 -3", "", INK, 2, 1);
    } });
    yield slide(r, m, "x", w.x + 52, clamp(Math.abs(m.x - w.x) * 3, 900, 1900), glide);
    m.joy = true;
    w.scribbles = (g, a) => {
      const n = a.lines3 || 0;
      g.save();
      g.move(52, -32);
      if (n > 0) g.path("M-9 1Q-5 -3 -1 1Q4 -3 8 1", "", "#d8394f", 2, 1);
      if (n > 1) g.path("M-11 -8H-5V-3H-11ZM1 -8H7V-3H1ZM-5 -6H1", "", "#d8394f", 1.6, 1);
      if (n > 2) g.path("M-8 -17L-6 -25L-1 -19L3 -26L6 -17Z", "", "#d8394f", 1.8, 1);
      g.restore();
    };
    for (let i = 1; i <= 3; i++) {
      for (let k = 0; k < 2; k++) {
        m.sqV = k % 2 ? 2 : -2;
        yield arc(r, m, m.x + (k % 2 ? -5 : 5), r.base, 8, 130);
        S.pat();
      }
      w.lines3 = i;
      yield r.w8(120);
    }
    r.to({ oL: 0.6, oR: 0, gx: 4 * d });
    yield r.w8(330);
    startled(r, { gx: 6 * d, sy: 1.04 });
    m.d = -d;
    startles(m);
    m.joy = false;
    yield r.w8(400);
    r.to({ brow: 1, oL: 0.7, oR: 0.7 });
    r.burst("steam", 2, (i) => ({ x: 36 + i * 48, y: 34, vx: i ? 14 : -14, vy: -28, s: 0.9, life: 0.8 }));
    charms({ up: 1, hiss: 1, look: d, wide: 1.4 }, 1.6);
    yield r.w8(600);
    // On the other hand... it steps back. It tilts its head.
    r.to({ brow: 0.2, b: 8 * d, oL: 0.6, oR: 1 });
    yield r.w8(600);
    r.to({ brow: 0, b: -8 * d, oL: 1, oR: 0.6 });
    yield r.w8(500);
    glad(r, { b: 0, gx: 5 * d });
    m.joy = true;
    r.kick({ sy: 3 });
    yield r.w8(500);
    // One corner in color, and there is its signature. Now it is by both of them.
    yield go(r, clamp(w.x - 92 * d, r.lo, r.hi), { v: 80, rate: 10, lean: 4 });
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 40, b: 10 * d, gx: 5 * d, gy: 5 });
    yield r.w8(300);
    const base = w.scribbles;
    w.scribbles = (g, a) => {
      base(g, a);
      g.save();
      g.move(-60 * d, -18);
      g.path("M-7 6V-7H2L8 -1V6Z", "#d8394f", "", 0, 0.9);
      g.oval(-2.4, 1, 1.1, 1.8, "#ecd5a0", "", 0, 1);
      g.oval(3, 1, 1.1, 1.8, "#ecd5a0", "", 0, 1);
      g.restore();
    };
    S.land(0.5);
    w.shake = 1;
    yield r.w8(250);
    slide(r, m, "x", w.x - 40 * d, 420);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(450);
    glad(r, { gx: 4 * d });
    r.fx("heart", off(r, m, 0, 40, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(900);
  },
};
// Tab itself, as it will be remembered.
FIGS.tab4 = (g, a, c) => {
  const w = a.go3 ? Math.sin(a.age * 9) * 5 : 4,
    s = a.dir || 1;
  g.size(s, 1);
  g.path(`M-4 6L${f1(-4 - w)} 15h5M3 6L${f1(3 + w)} 15h5M-9 -4L-15 2L-12 6M10 -4L16 -8L14 -13`, "", c, 2.6, 1);
  g.path("M-10 8L-9 -13H2L10 -5V8Z", c, "", 0, 1);
  g.path("M-13 -10Q-14 -22 -3 -22Q6 -21 6 -13L-6 -12L-10 -1H-14Z", c, "", 0, 1);
  g.path("M-9 -16L4 -16M-10 -12L-5 -12M-12 -7L-8 -7", "", "#ecd5a0", 1.3, 1);
  g.oval(4.6, -4, a.wow ? 2.2 : 1.3, a.wow ? 2.6 : 1.9, "#ecd5a0", "", 0, 1);
};
CLIPS.reliefs = function* (r) {
  const d = yield* stage(r, 350),
    w = put(r, r.m.x + 170 * d, r.base, [82, 4, 82, 108], drawWall3, { slots: WALLAT.map(([fig, x, y]) => ({ fig, x, y, go3: false, out: false, age: 0 })), back: true, k: 0.1 });
  yield grows(r, w, 460);
  // A few chips are missing here. And here.
  const c = put(r, r.m.x + 34 * d, r.fl + 40, [20, 20, 20, 20], (g, a) => {
    g.save();
    g.move(6, -2);
    g.turn(-34, 0, 0);
    solid(g, "M-3 -14H3V4L0 9L-3 4Z", "#8d95a6", 1.4, 0.9);
    g.restore();
    g.turn(a.beats2 ? -30 : 10, -10, 8);
    g.path("M-12 10L-2 -6", "", "#8f6440", 2.8, 1);
    solid(g, "M-8 -14L5 -8L2 -2L-11 -8Z", "#c9a17a", 1.4, 0.9);
  }, { k: 0.1, d });
  grows(r, c, 200);
  c.move = (a) => {
    a.x = r.m.x + (46 + r.v.b * 0.5) * d;
    a.y = r.fl + 42;
  };
  yield go(r, clamp(w.x - 112 * d, r.lo, r.hi), { v: 70, rate: 9, lean: 4 });
  for (let i = 0; i < 5; i++) {
    r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 24 : 10, b: (i % 2 ? 9 : 3) * d, gx: 6 * d, gy: 0, oL: 0.8, oR: 0.8 });
    c.beats2 = i % 2 === 0;
    if (i % 2) {
      chips(r, w, -60 * d, 40);
      S.pat();
      w.shake = 0.6;
    }
    yield r.w8(210);
  }
  c.leave(r);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -4 * d, oL: 0.7, oR: 1.1 });
  yield r.w8(500);
  // Has that eye just...?
  w.slots[0].go3 = true;
  r.to({ gx: 6 * d, gy: -4, oL: 1, oR: 1, b: 0 });
  yield r.w8(900);
  w.slots[0].go3 = false;
  r.kick({ ear: 7 });
  r.to({ oL: 1.3, oR: 0.8 });
  yield r.w8(400);
  yield* ends(r, "reliefs", d, w);
  w.leave(r);
  r.m.qx = r.m.qy = 1;
  rest(r);
};

// ---- the goddess ----

// Where she sits. There is a step, so that one can kneel.
function drawAltar(g) {
  solid(g, "M-46 0V-8H46V0Z", SAND2, 1.6, 0.95);
  solid(g, "M-34 -8V-34H34V-8Z", "#ecd5a0", 2.4, 0.95);
  solid(g, "M-40 -34H40V-41H-40Z", "#ffd35c", 1.6, 0.95);
  g.path("M-22 -14V-28M-11 -14V-28M0 -14V-28M11 -14V-28M22 -14V-28", "", LAPIS, 3, 0.9);
  g.path("M-34 -30H34M-34 -12H34", "", "#cda45a", 1.4, 0.9);
}
const ALTAR = 41;
// A collar and a ring in her ear. The rest of her authority she has brought herself.
const bastet = (r, x, more) => cat(r, x, r.base, Object.assign({
  flees: 90,
  sits: 0.2,
  onHead: (g) => {
    g.path("M-9 11Q1 18 12 11", "", "#8f6a22", 5.4, 1);
    g.path("M-9 11Q1 18 12 11", "", "#ffd35c", 3.4, 1);
    g.oval(1.6, 15.4, 2.4, 2.4, "#2fa59a", "#8f6a22", 0.9, 1);
    g.oval(13.6, -6, 2.4, 2.8, "", "#ffd35c", 1.4, 1);
  },
}, more));
const GIFTS = [
  // A fish. It is fresh.
  (g) => {
    solid(g, "M-17 -5Q-6 -14 9 -6L18 -12V1L9 -4Q-6 4 -17 -5Z", "#8fc4e8", 2, 0.95);
    g.oval(-10, -6, 1.6, 1.8, INK, "", 0, 1);
    g.path("M-4 -9Q-1 -5 -4 -1", "", "#5f8ddb", 1.4, 0.9);
  },
  // Milk, in the good bowl.
  (g) => {
    solid(g, "M-16 -10H16Q13 0 5 0H-5Q-13 0 -16 -10Z", "#ffd35c", 2, 0.95);
    g.oval(0, -10, 15, 3.4, "#fbfcff", "#8f6a22", 1.2, 1);
  },
  // A cushion with tassels.
  (g) => {
    solid(g, "M-19 -2Q-21 -12 -15 -13Q0 -9 15 -13Q21 -12 19 -2Q0 -4 -19 -2Z", "#8d6ab0", 2.6, 0.95);
    for (const s of [-1, 1]) g.path(`M${s * 18} -2l${s * 4} 3M${s * 17} -13l${s * 4} -3`, "", "#ffd35c", 2.4, 1);
  },
];
// Slowly. She looks at you while she does it.
function* nudges(r, d, k, q) {
  k.sees = [r.m.x, r.fl + 50];
  k.lid = 0.6;
  for (let i = 0; i < 3; i++) {
    slide(r, k, "paw", 0.9, 130, out);
    yield r.w8(110);
    slide(r, q, "x", q.x - 6 * d, 130);
    S.pat();
    yield r.w8(130);
    slide(r, k, "paw", 0.2, 130);
    r.to({ oL: 1 + i * 0.2, oR: 1 + i * 0.2, gx: 5 * d, gy: -1 });
    yield r.w8(170);
  }
  slide(r, k, "paw", 0, 160);
  Object.assign(q, { g: 800, vx: -46 * d, vy: 10, vr: -260 * d, low: 0, sides: 360, bounce: 0.2 });
  r.to({ gy: 5, oL: 1.4, oR: 1.4 });
  r.later(330, () => S.crush());
  yield r.w8(520);
  k.blinks = 0;
}
// What everything has come in. It is brown, it is empty, and it is exactly the right size.
function drawCarton(g, a) {
  g.path("M-30 -30L-38 -40H-10L-6 -30ZM30 -30L38 -40H10L6 -30Z", "#b98a5a", "#7a5534", 1.4, 1);
  if (a.back2) return;
  solid(g, "M-30 0V-30H30V0Z", "#c99a68", 3, 0.95);
  g.path("M-30 -30L-44 -21L-42 -17L-28 -25ZM30 -30L44 -21L42 -17L28 -25Z", "#d9ae7c", "#7a5534", 1.2, 1);
  g.path("M-5 -30H5V-14L0 -17L-5 -14Z", "#e6c79c", "", 0, 0.9);
  g.path("M14 -10V-18M14 -18l-3 4M14 -18l3 4M21 -10V-18M21 -18l-3 4M21 -18l3 4M11 -6H24", "", "#7a5534", 1.4, 0.8);
}
ENDS.bastet = {
  // The box it came in.
  *box(r, d, k, a, all) {
    const b = put(r, clamp(r.m.x - 86 * d, 36, r.U - 36), r.base, [44, 4, 44, 48], drawCarton, { d, k: 0.1 });
    grows(r, b, 240);
    // In there is something very precious. It has saved it for the end.
    r.to({ gx: -4 * d, gy: 5, [d > 0 ? "ax" : "ex"]: -24 * d, [d > 0 ? "ay" : "ey"]: 34, b: -7 * d, oL: 0.9, oR: 0.9 });
    yield r.w8(400);
    const g2 = gilded(r, r.m.x + 20 * d, r.fl + 60, "duck", { k: 0.1, d });
    slide(r, g2, "k", 0.62, 220, spring2);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 14, b: 6 * d, gx: 6 * d, gy: 0 });
    yield r.w8(200);
    yield arc(r, g2, a.x - 24 * d, r.base + ALTAR, 20, 480);
    glitters(r, g2, 6, 14);
    glad(r, { gx: 5 * d });
    k.sees = [g2.x, g2.y];
    yield r.w8(600);
    // She looks past it.
    k.sees = [b.x, 20];
    k.lid = 1;
    k.ear = 10;
    yield r.w8(500);
    r.to({ gx: -4 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(400);
    k.sqV = -2;
    k.d = -d;
    k.back = true; // it goes round behind it, and stays there
    yield arc(r, k, a.x - 74 * d, r.base, 26, 460);
    yield slide(r, k, "x", b.x + 58 * d, clamp(Math.abs(k.x - b.x) * 3.4, 300, 900));
    r.to({ gx: -5 * d, gy: 3, oL: 1.4, oR: 1.4 });
    k.sqV = -3;
    yield r.w8(200);
    k.sits = 0;
    b.comesForward(r);
    yield arc(r, k, b.x, r.base + 20, 46, 480);
    b.sqV = -2;
    b.shake = 2;
    S.land(0.5);
    k.d = d;
    k.joy = true;
    yield r.w8(400);
    // It fits. It does not fit at all. It is perfect.
    for (let i = 0; i < 2; i++) {
      k.shake = 1;
      b.shake = 1.4;
      k.y -= 3;
      S.pat();
      yield r.w8(230);
    }
    r.burst("heart", 3, (i) => off(r, k, -14 + i * 14, 80, { vy: -26, sway: 5, s: 1, life: 1.3 }));
    r.to({ oL: 0.5, oR: 0.5, gx: 0, c: 0.4 });
    yield r.w8(700);
    r.to({ gx: 5 * d, gy: -1 });
    yield r.w8(400);
    // All that gold, and nobody wants it.
    r.to({ gx: -5 * d, gy: 2, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    glad(r, { gx: -4 * d, bl: 0.4 });
    r.to({ [d > 0 ? "ax" : "ex"]: -28 * d, [d > 0 ? "ay" : "ey"]: 26, b: -8 * d });
    for (let i = 0; i < 4; i++) {
      r.kick(d > 0 ? { ay: 70 } : { ey: 70 });
      k.sqV = -1.2;
      yield r.w8(200);
    }
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
    g2.leave(r);
    k.back = false;
    b.leave(r);
    k.y = k.seenY = r.base;
    yield r.w8(200);
  },
  // There is a chair that is softer, and it is already warm.
  *lap(r, d, k, a, all) {
    k.sees = [r.m.x, r.fl + 90];
    k.lid = 1;
    r.to({ gx: 5 * d, gy: -1, oL: 1, oR: 1 });
    yield r.w8(600);
    // She has made up her mind.
    k.sqV = -2.6;
    yield r.w8(160);
    r.to({ oL: 1.6, oR: 1.6 });
    const [cx, cy] = crownOf(r);
    k.sits = 99;
    yield arc(r, k, cx + 6, cy + 14, 40, 520);
    k.sqV = -3;
    r.kick({ sy: -5 });
    r.hat.vy = 90;
    S.land(0.5);
    r.to({ sy: 0.86, gy: -7 });
    k.move = (q) => {
      const [x, y] = crownOf(r);
      q.x = x + 8;
      q.y = y + 13;
    };
    charms({ nap: 1, up: 0 }, 9);
    yield r.w8(300);
    // Round once, round twice, and then down.
    for (let i = 0; i < 4; i++) {
      k.d = -k.d;
      k.sqV = -1.4;
      r.kick({ sy: -1.6, b: i % 2 ? 30 : -30 });
      S.pat();
      yield r.w8(230);
    }
    k.d = d;
    k.sits = 0;
    k.joy = true;
    yield r.w8(500);
    r.fx("heart", off(r, k, 0, 80, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    r.fx("z", off(r, k, 14, 84, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 }));
    // One does not move now. Not for anything in the world.
    r.to({ oL: 0.9, oR: 0.9, gy: 0, gx: 5, sy: 0.9 });
    yield r.w8(400);
    r.to({ gx: -5 });
    yield r.w8(400);
    const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, flees: 200, sees: [r.m.x, 120] });
    yield slide(r, m, "x", r.m.x - 72 * d, clamp(Math.abs(m.x - r.m.x) * 4, 900, 1900), glide);
    r.to({ gx: -6 * d, gy: 4, oL: 1.3, oR: 1.3 });
    // Sh!
    yield r.w8(260);
    r.to({ [d > 0 ? "ax" : "ex"]: -20 * d, [d > 0 ? "ay" : "ey"]: 52, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    m.sqV = -1.5;
    m.d = -d;
    m.goesOff(-d, 60);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, gx: 0, gy: 0 });
    yield r.w8(500);
    // It is an honor. It is also rather heavy.
    r.to({ oL: 0, oR: 0, c: -1, sy: 0.86, bl: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.fx("z", off(r, k, 14, 84, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 }));
      r.to({ b: i % 2 ? 3 : -3 }, 0.5);
      yield r.w8(520);
    }
    r.to({ b: 0 });
    k.move = null;
    k.sits = 99;
    k.joy = false;
    yield arc(r, k, r.m.x + 96 * d, r.base, 20, 460);
    r.to({ sy: 1.06 });
    yield r.w8(200);
  },
  // Dignity has its limits. They are about as large as a coin.
  *dot2(r, d, k, a, all) {
    r.to({ gx: 5 * d, oL: 0.5, oR: 0.5, c: 0.4 });
    yield r.w8(400);
    // The sun falls on something golden.
    const m2 = put(r, r.m.x + 34 * d, r.fl + 46, [16, 24, 16, 20], (g) => {
      g.path("M0 24V10", "", "#a9782a", 4, 1);
      g.oval(0, -2, 12, 13, "#ffd35c", "#a9782a", 2, 1);
      g.oval(0, -2, 8.4, 9.4, "#fff6cf", "", 0, 1);
    }, { k: 0.1, d });
    grows(r, m2, 200);
    m2.move = (q) => {
      q.x = r.m.x + (40 + r.v.b * 0.4) * d;
      q.y = r.fl + 44;
      q.rot = q.tips4 || 0;
    };
    r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 26, b: 4 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    const l = put(r, a.x + 80 * d, r.base + 3, [16, 6, 16, 8], (g, q) => {
      const p = 1 + 0.12 * Math.sin(q.age * 13);
      g.glow("", 0, 0, 22 * p, "#fff0a0", 0.6);
      g.oval(0, 0, 9 * p, 3.6 * p, "#fffbe0", "", 0, 0.95);
    }, { k: 0.1, pinned: true });
    grows(r, l, 160);
    k.sees = [l.x, 0];
    k.lid = 1;
    k.ear = 14;
    yield r.w8(500);
    r.to({ oL: 1.1, oR: 1.1, gx: 6 * d });
    l.x += 3;
    yield r.w8(300);
    k.d = d;
    k.shake = 1.2;
    // Her tail. That is not good. That is very good.
    k.wag = 3;
    yield r.w8(500);
    k.sqV = -3;
    k.sits = 99;
    const spots = [80, -96, 120, -70, 40].map((u) => clamp(a.x + u * d, 34, r.U - 34));
    for (const [i, x] of spots.entries()) {
      m2.tips4 = (i % 2 ? -14 : 14) * d;
      const was = l.x;
      k.d = Math.sign(was - k.x) || k.d;
      yield arc(r, k, was - 14 * k.d, r.base, i ? 18 : 30, i ? clamp(Math.abs(was - k.x) * 2.4, 300, 560) : 460);
      k.sqV = -3;
      S.land(0.4);
      r.burst("dust", 2, () => off(r, k, rnd(-20, 20), 3, { vx: rnd(-60, 60), vy: -16, s: 0.8, life: 0.4, col: SAND }));
      if (i === spots.length - 1) break;
      yield slide(r, l, "x", x, 200);
      k.sees = [l.x, 0];
      r.to({ gx: clamp((l.x - r.m.x) / 14, -8, 8), b: (i % 2 ? 2 : 6) * d });
      if (i === 1) glad(r, { gx: 5 * d });
      yield r.w8(90);
    }
    // She has it! She has it. She... where is it?
    l.gone = true;
    yield r.w8(300);
    k.paw = 0;
    slide(r, k, "paw", 0.8, 200);
    k.sees = [k.x + 14 * k.d, 0];
    yield r.w8(500);
    slide(r, k, "paw", 0, 200);
    k.sees = [r.m.x, r.fl + 40];
    r.to({ gx: clamp((k.x - r.m.x) / 14, -7, 7), oL: 1.2, oR: 1.2, c: 0 });
    yield r.w8(400);
    // Has anybody seen that? She licks her paw. She has been looking for a contact lens.
    k.sits = 0;
    k.d = -k.d;
    k.sees = [k.x + 90 * k.d, 200];
    yield r.w8(500);
    r.to({ gx: 0, gy: -5, oL: 0.7, oR: 0.7 });
    r.fx("note", { x: 50, y: 20, vy: -22, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(600);
    r.to({ oL: 0.05, oR: 1.1, gy: 0 });
    yield r.w8(500);
    m2.move = null;
    m2.leave(r);
  },
};
CLIPS.bastet = function* (r) {
  const d = yield* stage(r, 340),
    a = put(r, r.m.x + 132 * d, r.base, [48, 4, 48, 48], drawAltar, { back: true }),
    all = [];
  grows(r, a, 380);
  r.to({ gx: 6 * d, oL: 1, oR: 1 });
  yield r.w8(400);
  const k = bastet(r, edgeOf(r, d), { d: -d });
  yield slide(r, k, "x", a.x + 80 * d, clamp(Math.abs(k.x - a.x) * 3.4, 900, 2100), glide);
  k.sqV = -2;
  yield arc(r, k, a.x + 10 * d, r.base + ALTAR, 34, 460);
  k.sqV = -2.4;
  S.pat();
  r.burst("twinkle", 5, () => off(r, k, rnd(-30, 30), rnd(20, 80), { vy: -8, s: rnd(0.7, 1.2), life: 0.9 }));
  // As low as a sheet of paper can get.
  r.to({ sy: 0.6, b: 16 * d, oL: 0, oR: 0, gy: 6 });
  yield r.w8(700);
  r.to({ sy: 1, b: 0, gy: 0, oL: 0.9, oR: 0.9 });
  yield r.w8(260);
  for (let i = 0; i < GIFTS.length; i++) {
    const q = put(r, r.m.x + 30 * d, r.fl + 44, [22, 6, 22, 24], GIFTS[i], { k: 0.1, d });
    grows(r, q, 200);
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 18, b: 7 * d, gx: 6 * d, gy: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(240);
    yield arc(r, q, a.x - 25 * d, r.base + ALTAR, 18, 360);
    S.pat();
    all.push(q);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    k.sees = [q.x, q.y];
    yield r.w8(300);
    yield* nudges(r, d, k, q);
  }
  r.to({ gy: 0, oL: 0.6, oR: 0.6, c: 0.5 });
  yield r.w8(400);
  yield* ends(r, "bastet", d, k, a, all);
  for (const q of all) q.leave(r);
  if (!k.gone && !k.leaving) k.leave(r);
  a.leave(r);
  rest(r);
};

// ---- it decides for itself ----

// Two humps, four knees, and no respect. kneels: how far it has lain down. chews: always.
function drawCamel(g, a) {
  const C = "#dcaa6a",
    K = "#7a5330",
    far = "#b98a4f",
    n = a.kneels,
    t = a.age,
    bob = bounces(a, 4) + n * 44,
    hx = 62 + a.hx * 0.9 + a.reach4 * 14,
    hy = mix(-118, -112, a.reach4) + n * 46 - a.hy + Math.sin(t * 1.5) * 1.2,
    m = (y) => f1(y + bob),
    // Hip, knee, and where the foot is.
    legs = [[-27, 1], [26, 3], [-22, 0], [31, 2]].map(([x, i]) => {
      const [u, v] = footAt(a.phase + (i % 2 ? 0 : 0.5) + (i > 1 ? 0.12 : 0), 24 * a.walk, 9 * a.walk),
        back = i < 2;
      return [[x, mix(-58, -18, n)], [x + u * 0.42 + (back ? -4 : 3) + n * (back ? 8 : 15), mix(-31, -7, n) - v * 0.4], [mix(x + u, x - 8 + (back ? 0 : 24), n), -5 - v], i];
    }),
    leg = ([h, k, f]) => strand([h, k, f], [mix(17, 12, n), 9.4, 6.4]),
    // Two toes on a cushion, so that it does not sink in.
    foot = ([, , f], col) => {
      solid(g, `M${f1(f[0] - 6)} ${f1(f[1] + 5)}C${f1(f[0] - 7)} ${f1(f[1] - 1.6)} ${f1(f[0] - 3)} ${f1(f[1] - 3)} ${f1(f[0])} ${f1(f[1] - 3)}C${f1(f[0] + 6)} ${f1(f[1] - 3)} ${f1(f[0] + 9.6)} ${f1(f[1] + 0.6)} ${f1(f[0] + 9)} ${f1(f[1] + 5)}Z`, col, 1.2, 0.95);
      g.path(`M${f1(f[0] + 4.6)} ${f1(f[1] + 4.4)}Q${f1(f[0] + 4.4)} ${f1(f[1] + 1.6)} ${f1(f[0] + 5.8)} ${f1(f[1])}`, "", K, 1.3, 0.8);
    };
  g.turn(waddle(a, 1.6), 0, 0);
  for (const l of legs.filter((q) => q[3] % 2)) {
    solid(g, leg(l), far, 1.6, 0.95);
    foot(l, far);
  }
  // The tail, with a brush.
  const tx = -50 + a.tail[2] * 0.3;
  tube(g, `M-42 ${m(-68)}Q-52 ${m(-60)} ${f1(tx)} ${m(-46)}`, 3.6, C, 0.9);
  solid(g, `M${f1(tx - 2)} ${m(-48)}Q${f1(tx - 5)} ${m(-40)} ${f1(tx - 0.6)} ${m(-34)}Q${f1(tx + 4)} ${m(-41)} ${f1(tx + 2)} ${m(-48)}Z`, K, 0.8, 0.8);
  // The rest is one piece: humps, a neck that first goes down and then up, and two legs.
  g.piece(`M-44 ${m(-62)}C-46 ${m(-77)} -37 ${m(-81)} -33 ${m(-79)}C-31 ${m(-102)} -11 ${m(-102)} -7 ${m(-80)}Q-2 ${m(-76)} 4 ${m(-80)}C8 ${m(-103)} 27 ${m(-103)} 29 ${m(-79)}C42 ${m(-77)} 48 ${m(-68)} 44 ${m(-56)}C38 ${m(-44)} 12 ${m(-43)} -10 ${m(-43)}C-34 ${m(-43)} -42 ${m(-49)} -44 ${m(-62)}Z`);
  g.piece(strand([[28, -64 + bob], [51, -51 + bob], [61, (-88 + n * 46 + hy + 24) / 2], [hx - 1, hy + 2]], [30, 23, 15, 11]));
  for (const l of legs.filter((q) => q[3] % 2 === 0)) g.piece(leg(l));
  g.body(C, 5, 0.95, "", 1);
  for (const l of legs.filter((q) => q[3] % 2 === 0)) foot(l, C);
  // Hair on top of the humps, and where the leg begins.
  g.path(`M-28 ${m(-92)}Q-25 ${m(-99)} -20 ${m(-97)}Q-15 ${m(-99)} -12 ${m(-91)}Q-16 ${m(-93.4)} -18 ${m(-90)}Q-21 ${m(-93)} -23.6 ${m(-89.6)}Q-25 ${m(-92.6)} -28 ${m(-92)}ZM9 ${m(-92)}Q12 ${m(-100)} 17 ${m(-98)}Q22 ${m(-100)} 25 ${m(-91)}Q21 ${m(-93.6)} 19 ${m(-90)}Q16 ${m(-93)} 13.4 ${m(-89.6)}Q12 ${m(-92.6)} 9 ${m(-92)}Z`, "#a8743c", "", 0, 0.9);
  etch(g, `M-34 ${m(-60)}Q-29 ${m(-47)} -31 ${m(-40)}M22 ${m(-56)}Q24 ${m(-47)} 22 ${m(-40)}`, K, 1.7, 0.4 * (1 - n));
  // A blanket, for guests.
  if (a.saddle) {
    solid(g, `M-11 ${m(-83)}Q-2 ${m(-75)} 7 ${m(-83)}L15 ${m(-55)}Q-2 ${m(-49)} -19 ${m(-55)}Z`, "#c2485a", 2.4, 0.95);
    g.path(`M-17.6 ${m(-60)}Q-2 ${m(-54)} 13.6 ${m(-60)}`, "", "#ffd35c", 2.6, 1);
    g.path(`M-10 ${m(-71)}L-6 ${m(-67)}L-2 ${m(-71)}L2 ${m(-67)}L6 ${m(-71)}`, "", "#ffe9b0", 2, 1);
    let d = "";
    for (let i = 0; i < 6; i++) d += `M${f1(-16.4 + i * 5.8)} ${m(-53.4 + Math.sin(((i + 0.5) / 6) * Math.PI) * 1.8)}v4.4`;
    g.path(d, "", "#ffd35c", 1.8, 1);
  }
  g.save();
  g.move(hx, hy);
  g.turn(a.nods3 || 0, 0, 0);
  const w = Math.sin(t * 5.4) * 3 * (a.still2 ? 0 : 1);
  solid(g, "M-8 -8C-14 -15 -19 -11 -17 -6C-13 -3 -10 -4 -7 -4Z", C, 1, 0.9);
  g.path("M-9 -7.4Q-13 -11 -15.4 -8.6", "", "#b98a4f", 2, 0.9);
  solid(g, "M-9 -4C-10 -13 -2 -15 5 -12C12 -11 22 -7 23 0C24 6 16 9 6 8C-3 9 -8 5 -9 -4Z", C, 2.8, 0.95);
  solid(g, `M10 -1C16 -3 25 -2 24.6 3C${f1(24 + w)} ${f1(9)} ${f1(14 + w)} ${f1(11.4)} 9 7Z`, "#f0d2a0", 1.4, 0.9);
  g.path(`M10 4Q${f1(17 + w * 0.6)} ${f1(7)} ${f1(23)} 3.4`, "", K, 1.4, 1);
  g.oval(20, -2, 1.3, 1, K, "", 0, 1);
  // Lids like awnings.
  const o = a.lid * (a.wide2 || 0.62);
  g.oval(3, -5, 3.4, 3.6 * Math.max(0.1, o), WH, "", 0, 1);
  if (o > 0.2) g.oval(3.6 + a.hx * 0.3, -4.6, 1.7, 2.4 * Math.min(1, o), INK, "", 0, 1);
  g.path(`M-1 ${f1(-5 - 3.6 * o)}H7l3 -1.6M7 ${f1(-5 - 3.6 * o)}l3 1`, "", K, 2, 1);
  // It has done its hair.
  solid(g, "M-6 -11.6Q-7 -18 -2 -17.4Q0 -21 3.4 -17.6Q8 -18 7 -11.8Q0 -14.6 -6 -11.6Z", "#a8743c", 1.2, 0.9);
  g.restore();
}
const camel = (r, x, more) => beast(r, x, r.base, [70, 6, 100, 134], drawCamel, Object.assign({ kneels: 0, reach4: 0, saddle: true, stride: 46, sits: 99, flees: 120, legs: 330, nods3: 0, wide2: 0.62 }, more));
// Its back, between the two of them, on the screen.
const saddleOf = (k) => [k.x - 2 * k.f, k.y + 76 - k.kneels * 44 - bounces(k, 4)];
function* mounts(r, k) {
  const [x, y] = saddleOf(k);
  r.ground(null);
  r.to({ sy: 0.86 });
  yield r.w8(130);
  r.to({ sy: 1.05 });
  yield r.fn("path", 460, ((x0) => (p) => {
    r.m.x = mix(x0, x, p);
    r.m.y = mix(0, y - r.fl, p) + Math.sin(p * Math.PI) * 30;
  })(r.m.x), lin);
  r.kick({ sy: -4 });
  k.sqV = -1.6;
  S.pat();
}
const sitsOn = (r, k) => {
  k.rider = (q) => {
    const [x, y] = saddleOf(q);
    r.m.x = x;
    r.m.y = y - r.fl;
  };
  const m = k.move;
  k.move = (q, dt) => {
    if (m) m(q, dt);
    if (q.rider) q.rider(q);
  };
  k.walksItself = true;
};
ENDS.camel = {
  // A ship of the desert. One can get seasick on it.
  *ride2(r, d, k) {
    // Something green convinces everybody.
    r.to({ gx: -4 * d, [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: 36, b: -7 * d, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    const f = put(r, r.m.x + 26 * d, r.fl + 50, [16, 14, 16, 26], (g) => {
      for (const [x, q] of [[-7, -18], [-2, -6], [3, 7], [8, 20]]) {
        g.path(`M0 12Q${x * 0.4} 0 ${x} -14`, "", "#4d7a34", 2.4, 1);
        g.save();
        g.move(x, -14);
        g.turn(q, 0, 0);
        solid(g, "M0 3C-5 -1 -4 -8 0 -12C4 -8 5 -1 0 3Z", "#8fc05a", 1, 0.9);
        g.restore();
      }
    }, { k: 0.1 });
    grows(r, f, 200);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: -4, b: 7 * d, gx: 6 * d, gy: -2 });
    k.sees = [f.x, f.y];
    k.wide2 = 1;
    yield r.w8(400);
    slide(r, k, "reach4", 1, 420);
    yield r.w8(200);
    yield arc(r, f, k.x + 90 * k.f, r.base + 104 - k.kneels * 46, 6, 360);
    for (let i = 0; i < 3; i++) {
      slide(r, f, "k", 1 - (i + 1) * 0.32, 120);
      k.nods3 = i % 2 ? 0 : 7;
      S.crush();
      r.burst("crumb", 2, () => at(r, f, { vx: rnd(-40, 40), vy: rnd(-60, 0), g: 400, col: "#8fc05a", s: 0.9, life: 0.5 }));
      yield r.w8(190);
    }
    f.gone = true;
    k.nods3 = 0;
    slide(r, k, "reach4", 0, 400);
    k.joy = true;
    k.wide2 = 0.62;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(300);
    // Please.
    yield slide(r, k, "kneels", 1, 620, ease);
    glad(r, { gx: 5 * d });
    yield go(r, clamp(k.x - 66 * d, r.lo, r.hi), { v: 90, rate: 11, lean: 4 });
    yield* mounts(r, k);
    sitsOn(r, k);
    yield r.w8(300);
    // First the back goes up. That is the moment at which one falls off in front.
    r.to({ b: 16 * k.d, oL: 1.6, oR: 1.6, sy: 1.04 });
    slide(r, k, "kneels", 0, 900, ease);
    yield r.w8(480);
    r.to({ b: -13 * k.d });
    yield r.w8(460);
    glad(r, { b: 0, sy: 1 });
    r.kick({ ear: 8 });
    yield r.w8(300);
    const s = k.d,
      sides = [clamp(k.x + 190 * s, 80, r.U - 80), clamp(k.x - 60 * s, 80, r.U - 80)];
    for (const [i, x] of sides.entries()) {
      k.d = Math.sign(x - k.x) || k.d;
      const ms = clamp(Math.abs(x - k.x) * 9, 900, 2600);
      let there = false;
      slide(r, k, "x", x, ms, lin).then(() => { there = true; });
      for (let n = 0; !there; n++) {
        r.to({ b: (n % 2 ? 9 : -9), t: n % 2 ? 3 : -3, sy: n % 2 ? 0.95 : 1.04, gx: 4 * k.d });
        if (i) {
          r.tw("sick", Math.min(0.5, 0.12 * n), 200);
          r.to({ oL: 0.7 - n * 0.05, oR: 0.7 - n * 0.05, c: 0.5 });
        }
        yield r.w8(300);
      }
    }
    r.to({ b: 0, t: 0, oL: 0.5, oR: 0.5, gx: 0 });
    r.fx("bubble", { x: 80, y: 60, vx: 10, vy: -24, s: 0.8, life: 0.9 });
    yield r.w8(500);
    yield slide(r, k, "kneels", 1, 700, ease);
    k.rider = null;
    const x1 = clamp(k.x - 92 * k.d, r.lo, r.hi);
    yield r.fn("path", 420, ((x0, y0) => (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = mix(y0, 0, p) + Math.sin(p * Math.PI) * 16;
    })(r.m.x, r.m.y), lin);
    r.m.y = 0;
    S.land(0.5);
    r.kick({ sy: -4 });
    // The ground goes up and down, too.
    for (let i = 0; i < 3; i++) {
      r.to({ b: i % 2 ? 8 : -8 });
      yield r.w8(260);
    }
    r.tw("sick", 0, 600);
    glad(r, { b: 0, gx: clamp((k.x - r.m.x) / 14, -5, 5) });
    r.fx("heart", off(r, k, 40 * k.d, 80, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(700);
    yield slide(r, k, "kneels", 0, 500, ease);
  },
  // It says what it thinks.
  *spits2(r, d, k) {
    r.to({ gx: 6 * d, brow: 0.7, oL: 0.8, oR: 0.8, [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: -6 });
    k.sees = [r.m.x, r.fl + 50];
    yield r.w8(500);
    // It collects something, from far below.
    k.still2 = true;
    for (let i = 0; i < 3; i++) {
      slide(r, k, "nods3", -6 - i * 5, 160);
      k.wide2 = 0.62 - i * 0.14;
      k.sqV = 1;
      S.pat();
      yield r.w8(230);
    }
    r.to({ brow: 0, oL: 1.3, oR: 1.3, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(260);
    slide(r, k, "nods3", 14, 80, inn);
    slide(r, k, "reach4", 1, 80, inn);
    const p = put(r, k.x + 84 * k.f, r.base + 112 - k.kneels * 46, [12, 10, 12, 10], (g, a) => {
      const q = Math.sin(a.age * 20) * 1.4;
      solid(g, `M-9 0C-8 ${f1(-7 + q)} 4 -9 9 -3C12 3 5 ${f1(8 - q)} -2 7C-8 6 -10 4 -9 0Z`, "#cfe3a0", 2, 0.95);
      g.path(`M-10 2l${f1(-7 + q)} 3M-9 -2l${f1(-6 - q)} -1`, "", "#a9c26c", 2.4, 1);
    });
    yield r.w8(60);
    S.crush();
    yield arc(r, p, r.m.x + 6 * d, r.fl + 60, 14, 300, lin);
    r.squeeze = true;
    r.kick({ b: -90 * d, sy: -4 });
    S.land(0.5);
    p.gone = true;
    const s = put(r, r.m.x, r.fl + 58, [30, 34, 30, 24], (g, a) => {
      const l = a.runs5;
      solid(g, `M-22 -4C-24 -16 -8 -14 -2 -18C6 -20 22 -14 20 -4C24 4 14 6 12 ${f1(8 + l)}Q9 ${f1(14 + l)} 6 8Q0 4 -4 ${f1(10 + l * 0.6)}Q-8 ${f1(16 + l * 0.6)} -11 8C-20 8 -24 4 -22 -4Z`, "#cfe3a0", 2.6, 0.95);
      g.oval(-8, -9, 4, 2.4, "#eef7d8", "", 0, 0.9);
    }, { runs5: 0, sudden: true });
    s.move = (a) => {
      a.x = r.m.x + 2 + r.v.b * 0.4;
      a.y = r.fl + r.m.y - r.y + 56 * r.v.sy;
      a.rot = -r.v.b * 0.6;
      a.k = a.wiped ? Math.max(0.01, a.k - 0.05) : a.k;
    };
    slide(r, s, "runs5", 18, 1700);
    slide(r, k, "reach4", 0, 300);
    slide(r, k, "nods3", 0, 300);
    k.still2 = false;
    k.wide2 = 0.62;
    yield r.w8(900);
    // Dignity. It is a question of posture.
    r.squeeze = false;
    r.to({ oL: 0.45, oR: 0.45, gx: 0, sy: 1.04, c: 0.4 });
    charms({ nap: 1 }, 3);
    yield r.w8(800);
    r.to({ [d > 0 ? "ax" : "ex"]: -34 * -d * -1, ay: 0, ex: -34, ey: 40, b: 5 });
    for (let i = 0; i < 4; i++) {
      r.kick({ ex: i % 2 ? 110 : -110 });
      s.wiped = i > 1;
      S.fold();
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    s.gone = true;
    r.to({ gx: 6 * d, oL: 0.7, oR: 0.7, brow: 0.5 });
    yield r.w8(500);
    // It can do that, too.
    r.to({ sy: 1.12, b: -9 * d, oL: 0, oR: 0, c: 0.6 });
    yield r.w8(420);
    r.to({ sy: 0.92, b: 11 * d }, 1.6);
    r.burst("drop", 6, (i) => ({ x: 60 + 34 * d, y: 70, vx: (90 + i * 22) * d, vy: -90 + i * 8, g: 420, s: 0.7, life: 0.6 }));
    yield r.w8(500);
    // It gets halfway. The camel is impressed all the same.
    r.to({ sy: 1, b: 0, brow: 0, oL: 1.1, oR: 1.1 });
    k.wide2 = 1;
    yield r.w8(500);
    k.nods3 = 0;
    for (let i = 0; i < 2; i++) {
      yield slide(r, k, "nods3", 10, 140);
      yield slide(r, k, "nods3", 0, 160);
    }
    k.joy = true;
    glad(r, { gx: 5 * d });
    r.fx("heart", off(r, k, 60 * k.d, 130 - k.kneels * 46, { vy: -22, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
  },
  // Here is a good place. Here, and not anywhere else.
  *sits3(r, d, k) {
    yield slide(r, k, "kneels", 1, 700, ease);
    k.wide2 = 0.3;
    S.land(0.5);
    r.to({ gx: 6 * d, gy: 1, oL: 1.1, oR: 0.7 });
    yield r.w8(500);
    // Pulling.
    yield go(r, clamp(k.x + 104 * k.f, r.lo, r.hi), { v: 130, rate: 14, lean: 6 });
    const s = Math.sign(r.m.x - k.x) || -d;
    for (let i = 0; i < 5; i++) {
      r.to({ b: (i % 2 ? 17 : 11) * s, [s > 0 ? "ax" : "ex"]: -30 * s, [s > 0 ? "ay" : "ey"]: 6, sy: i % 2 ? 1.05 : 0.95, brow: 0.7, oL: 0.7, oR: 0.7, gx: -4 * s });
      r.squeeze = i % 2 === 1;
      if (i % 2) r.fx("drop", { x: 60 - 20 * s, y: 40, vx: -30 * s, vy: -40, g: 300, s: 0.7, life: 0.5 });
      k.sqV = 0.5;
      S.pat();
      yield r.w8(230);
    }
    r.squeeze = false;
    r.to({ b: 0, ax: 0, ay: 0, ex: 0, ey: 0, brow: 0, sy: 0.94, oL: 0.6, oR: 0.6 });
    yield r.w8(300);
    // Pushing.
    yield go(r, clamp(k.x - 76 * k.f, r.lo, r.hi), { v: 150, rate: 15, lean: 6 });
    const s2 = Math.sign(k.x - r.m.x) || d;
    for (let i = 0; i < 5; i++) {
      r.to({ b: (i % 2 ? 24 : 17) * s2, [s2 > 0 ? "ex" : "ax"]: 22 * s2, [s2 > 0 ? "ey" : "ay"]: 20, brow: 0.8, sy: 0.96 });
      r.kick({ lx: i % 2 ? 60 : -60, rx: i % 2 ? -60 : 60 });
      r.burst("dust", 1, () => ({ x: 60 - 30 * s2, y: 108, vx: -60 * s2, vy: -16, s: 0.8, life: 0.4, col: SAND }));
      yield r.w8(200);
    }
    r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0, brow: 0, sy: 0.86, oL: 0.5, oR: 0.5, c: 0.5 });
    k.lid = 0;
    k.blinks = 0;
    r.fx("puff", { x: 60, y: 40, vx: 6, vy: -16, s: 0.8, grow: 0.5, life: 0.8 });
    yield r.w8(600);
    // Then not. It sits down next to it. There is no hurry anywhere in this country.
    r.to({ sy: 0.82, oL: 0.8, oR: 0.8, gx: 0, c: 0 });
    yield r.w8(700);
    k.sees = [r.m.x, r.fl + 40];
    k.wide2 = 0.8;
    r.to({ gx: 4 * s2, gy: -2 });
    yield r.w8(500);
    glad(r, { sy: 0.86, b: 9 * s2 });
    r.burst("heart", 2, (i) => ({ x: 44 + i * 32, y: 30, vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(900);
    // So. Now it can go on.
    k.sees = null;
    r.to({ b: 0 });
    yield slide(r, k, "kneels", 0, 620, ease);
    k.goesOff(k.f > 0 ? 1 : -1, 120);
    r.to({ oL: 1.5, oR: 1.5, sy: 1, gx: 6 * s2, c: 0 });
    yield r.w8(900);
    r.to({ oL: 0.5, oR: 0.5, gx: 0 });
    yield r.w8(500);
  },
};
CLIPS.camel = function* (r) {
  const d = yield* stage(r, 380),
    k = camel(r, edgeOf(r, d) + 40 * d, { d: -d });
  r.to({ gx: 7 * d, gy: -2, oL: 1.1, oR: 1.1 });
  yield slide(r, k, "x", r.m.x + 158 * d, clamp(Math.abs(k.x - r.m.x) * 6, 1600, 3600), glide);
  r.to({ gy: -4, sy: 1.04, oL: 1.3, oR: 1.3 });
  yield r.w8(400);
  glad(r, { gx: 5 * d });
  yield r.w8(400);
  // Down, please. One corner points out where that is.
  r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: -6, oL: 0.8, oR: 0.8, c: 0, sy: 1.06 });
  yield r.w8(330);
  r.to({ [d > 0 ? "ey" : "ay"]: 44, sy: 0.96 }, 1.4);
  k.sees = [r.m.x, r.fl + 40];
  yield r.w8(600);
  // It has heard that. It chews.
  k.sees = [k.x - 200 * d, r.base + 200];
  yield r.w8(700);
  r.to({ [d > 0 ? "ey" : "ay"]: 4, oL: 0.6, oR: 1.1 });
  yield r.w8(200);
  r.to({ [d > 0 ? "ey" : "ay"]: 44 }, 1.4);
  yield r.w8(400);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, sy: 1 });
  yield* ends(r, "camel", d, k);
  k.rider = null;
  k.sees = null;
  if (!k.gone && !k.leaving) {
    if (k.kneels > 0.1) yield slide(r, k, "kneels", 0, 400);
    k.leave(r);
  }
  r.squeeze = false;
  rest(r);
};

// ---- somebody has to roll it ----

// Small, blue-green, and always on duty. It walks backwards, with its hind legs on the ball. shine2: how well it has been polished.
function drawScarab(g, a) {
  const w = Math.sin(a.phase * 12.6) * a.walk,
    s = a.shine2 || 0,
    K = "#1d4a52",
    p = a.pushes || 0,
    // Walking on its hands, with its feet on the ball. That is how it is done.
    legs = (o, v, col, al) => {
      let d = "";
      for (let i = 0; i < 3; i++) {
        const x = -13 + i * 10 + o,
          k = (i % 2 ? v : -v) * 3,
          out = (i - 1) * 4,
          far = i ? 0 : p,
          low = p * [0, 7, 2.6][i];
        d += `M${x} 1L${f1(x + out + k - 1 - 5 * far)} ${f1(4.4 - Math.abs(k) * 0.3 - 5 * far + low * 0.4)}L${f1(x + out * 1.7 + k + 1.6 - 6 * far)} ${f1(9 - 10 * far + low)}`;
      }
      g.path(d, "", col, 2.3, al);
    };
  g.save();
  g.move(-3 + 10 * p, -9 - 2.4 * p);
  g.turn((a.tilt || 0) + p * 21, 14, 8);
  legs(4, -w, "#163a41", 0.9);
  // A head like a little rake. It is all that one needs in this line of work.
  g.path("M25 -5.4L29.4 -8M27.4 -2.4L32 -3.6M27.4 0.6L31.6 1.4", "", K, 2, 1);
  solid(g, "M18 2.6C17.4 -4 20 -8 24 -7.4C28 -6.6 29.6 -2.6 28.4 1.4Q24 4.6 18 2.6Z", "#1f6a72", 1.4, 0.95);
  solid(g, "M6 4C5 -7 7.4 -14 12.4 -13.4C19 -12.4 22 -5 21 2.4Q14 6.4 6 4Z", "#23857f", 2, 0.95);
  solid(g, "M-20 3.6C-22 -9 -12.6 -17 -2 -16.8C5 -16.6 8.6 -12 9.4 -4L8.8 4.4Q-6 8 -20 3.6Z", "#2fa59a", 3.4, 0.95);
  // Two wings under there, and it never uses them. A line of gold, because of its job.
  g.path("M-18.6 -3Q-6 -9 9 -6.4M-13 -11Q-4 -13.6 6 -12", "", "#1f6a72", 1.5, 0.75);
  g.path("M6.2 -14.4Q9.8 -5 8.6 4.4", "", "#ffcf5a", 2, 1);
  g.path(`M-15.6 -7Q-12.6 -12.4 -6.6 -13.8`, "", WH, 2 + s, Math.max(0.55, s));
  legs(0, w, K, 1);
  peep(g, [[22.8 + a.hx * 0.2, -2.6 - a.hy * 0.1]], 2.3, 2.9, { lid: a.lid, joy: a.joy });
  g.restore();
}
const scarab = (r, x, more) => beast(r, x, r.base, [32, 8, 44, 42], drawScarab, Object.assign({ pushes: 0, tilt: 0, shine2: 0, stride: 10, tempo: 4, sits: 99, flees: 90, legs: 300 }, more));
// A ball of mud. It begins as a handful, and whatever lies in its way goes along. rim: how far it is from the middle to its skin, all the way round and seen
// from the ball itself, so that it can be thick here and thin there. bits: what has stuck to it. hot: how much of a sun it is just now.
const CLODS = 26;
const handful = (R) => ({
  rim: Array.from({ length: CLODS }, () => R * rnd(0.84, 1.16)),
  rough: Array.from({ length: CLODS }, () => rnd(0.5, 1.5)),
  bits: [],
  marks: Array.from({ length: 17 }, (_, i) => [rnd(0, 360), 2 + i * 1.35, rnd(2.4, 5.4), i % 3]),
  hot: 0, rolls: 0, wakes: false, joy: false,
});
const meanOf = (a) => a.rim.reduce((x, y) => x + y, 0) / CLODS;
// How far its skin is in that direction, seen from the ball.
function skinAt(a, deg) {
  const q = ((((deg / 360) * CLODS) % CLODS) + CLODS) % CLODS,
    i = Math.floor(q);
  return mix(a.rim[i], a.rim[(i + 1) % CLODS], q - i);
}
// It has rolled on by so much. want: how large it should be by now. It only gets thicker where it touches the ground.
function gathers(a, far, want, dt) {
  const at = ((((90 - a.rolls) / 360) * CLODS) % CLODS + CLODS) % CLODS,
    lacks = clamp((want - meanOf(a)) * CLODS, 0, far * 1.7);
  for (let i = -2; i <= 2; i++) {
    const n = (Math.round(at) + i + CLODS) % CLODS;
    a.rim[n] += lacks * [0.12, 0.24, 0.3, 0.22, 0.12][i + 2] * a.rough[n];
  }
  // It is soft, so it does not keep its corners.
  const R = meanOf(a),
    was = a.rim.slice();
  for (let i = 0; i < CLODS; i++) {
    const both = (was[(i + 1) % CLODS] + was[(i + CLODS - 1) % CLODS]) / 2;
    a.rim[i] = clamp(was[i] + (both - was[i]) * Math.min(0.5, dt * 2.4), R * 0.84, R * 1.17);
  }
}
const LITTER = Object.assign({
  feather(g) {
    solid(g, "M-12 2Q-4 -7 11 -5Q6 5 -12 2Z", "#dfe6ff", 1, 0.8);
    g.path("M-14 3Q0 0 9 -4.4", "", "#8fa2d8", 1, 1);
  },
  clip2(g) {
    g.path("M8 -2H-6Q-9.6 -2 -9.6 1Q-9.6 4 -6 4H9Q12.4 4 12.4 0.4Q12.4 -4 8 -4H-4", "", "#8d95b4", 2.2, 1);
  },
  straw(g) {
    g.path("M-10 3L9 -2M-7 -3L10 3", "", "#dcc07a", 2.2, 1);
  },
});
function drawSunball(g, a) {
  const h = a.hot,
    R = meanOf(a),
    turn = (deg) => ((deg + a.rolls) * Math.PI) / 180,
    C = tone("#9a6c45", "#ffd35c", h);
  if (h > 0.02) {
    g.glow("", 0, 0, R * (2 + h), "#ffd35c", 0.6 * h);
    let d = "";
    for (let i = 0; i < 12; i++) {
      const w = i * 0.5236 + a.age * 0.5,
        l = R + 5 + (i % 2) * 5 * h;
      d += `M${f1(Math.cos(w) * (R + 2))} ${f1(Math.sin(w) * (R + 2))}L${f1(Math.cos(w) * l)} ${f1(Math.sin(w) * l)}`;
    }
    g.path(d, "", "#ffd35c", 3, h);
  }
  // Half of each of them is in it, or it would not hold. A sun has nothing on it.
  const stuck = (front) => {
    for (const b of a.bits) {
      if (!!b.front !== front || h > 0.96) continue;
      const w = turn(b.w),
        q = front ? R * 0.5 : skinAt(a, b.w) * 0.97;
      g.save();
      g.move(Math.cos(w) * q, Math.sin(w) * q);
      g.turn((w * 180) / Math.PI + b.lean, 0, 0);
      g.size(b.k * (1 - h), b.k * (1 - h));
      (LITTER[b.what] || treatOf(b.what))(g);
      g.restore();
    }
  };
  stuck(false);
  const pts = a.rim.map((q, i) => {
    const w = turn((i / CLODS) * 360),
      l = mix(q, R, h);
    return [Math.cos(w) * l, Math.sin(w) * l];
  });
  let d = "";
  pts.forEach(([x, y], i) => {
    const [u, v] = pts[(i + 1) % CLODS];
    d += i ? `Q${f1(x)} ${f1(y)} ${f1((x + u) / 2)} ${f1((y + v) / 2)}` : `M${f1((x + u) / 2)} ${f1((y + v) / 2)}`;
  });
  const [x0, y0] = pts[0],
    [x1, y1] = pts[1];
  d += `Q${f1(x0)} ${f1(y0)} ${f1((x0 + x1) / 2)} ${f1((y0 + y1) / 2)}Z`;
  solid(g, d, C, Math.max(1.6, R * 0.19), 0.95);
  if (h < 0.98) {
    g.save();
    g.clip(d);
    // Lumps, holes and straw. What lies further out than its skin has not been picked up yet.
    for (const [deg, q, s, kind] of a.marks) {
      if (q > R - 2) break;
      const w = turn(deg),
        x = Math.cos(w) * q,
        y = Math.sin(w) * q;
      if (kind === 2) g.path(`M${f1(x - Math.sin(w + 0.6) * s)} ${f1(y + Math.cos(w + 0.6) * s)}L${f1(x + Math.sin(w + 0.6) * s)} ${f1(y - Math.cos(w + 0.6) * s)}`, "", "#dcc07a", 1.7, 0.85 * (1 - h));
      else {
        g.oval(x, y, s, s * 0.78, kind ? "#7f5433" : "#b38255", "", 0, (kind ? 0.6 : 0.5) * (1 - h));
        if (kind) g.oval(x + 0.7, y + 0.8, s * 0.62, s * 0.46, "#6b4427", "", 0, 0.45 * (1 - h));
      }
    }
    g.restore();
    stuck(true);
  }
  if (h > 0.6 && a.wakes) peep(g, [[-7, -3], [8, -3]], 2.6, 3.8, { joy: a.joy });
}
// It goes where the scarab goes, and gets larger on the way. to: where that ends. lies: what is lying about on the way there.
const rollsWith = (r, q, k, to, lies) => {
  const from = k.x;
  q.was = q.x;
  q.move = (a, dt) => {
    const R = meanOf(a),
      s = k.side || 1;
    a.x = k.x - s * (R + 7);
    const far = a.x - a.was;
    a.was = a.x;
    a.rolls += (far / R) * 57.3;
    const p = clamp((k.x - from) / (to - from || 1), 0, 1);
    gathers(a, Math.abs(far), mix(8, 26.3, p), dt);
    // As long as it is that small one can not walk on one's hands with it.
    if (p < 1) k.pushes = clamp((R - 7) / 15, 0.1, 1);
    a.y = r.base + skinAt(a, 90 - a.rolls);
    a.low = meanOf(a);
    for (const it of lies) {
      if (it.taken || (a.x - it.x) * -s < -3) continue;
      it.taken = it.gone = it.sudden = true;
      a.bits.push({ w: 90 - a.rolls, what: it.what, k: it.k, lean: rnd(-40, 40), front: a.bits.length % 3 === 2 });
      a.sqV = -0.8;
      S.pat();
      r.fx("dust", off(r, a, 0, -R + 3, { vx: 30 * s, vy: -16, s: 0.7, life: 0.4, col: SAND }));
    }
  };
};
ENDS.scarab = {
  // Up with it. That is why it is light in the morning.
  *sunrise(r, d, k, q) {
    r.to({ gx: 6 * d, gy: 3, oL: 0.8, oR: 1.1 });
    yield r.w8(400);
    yield go(r, clamp(q.x - 60 * d, r.lo, r.hi), { v: 80, rate: 10, lean: 4 });
    // Together, then.
    const s = Math.sign(q.x - r.m.x) || d;
    q.move = null;
    slide(r, k, "pushes", 0, 170);
    slide(r, k, "x", q.x - 26 * s, 300);
    k.d = s;
    for (let i = 0; i < 3; i++) {
      r.to({ b: (i % 2 ? 6 : 13) * s, [s > 0 ? "ex" : "ax"]: 26 * s, [s > 0 ? "ey" : "ay"]: 40, gx: 5 * s, gy: 4, oL: 0.8, oR: 0.8 });
      q.sqV = 1;
      S.pat();
      yield r.w8(200);
    }
    slide(r, q, "hot", 0.5, 500);
    r.to({ sy: 0.8, b: 10 * s });
    yield r.w8(330);
    // One, two...
    r.to({ sy: 1.14, b: -4 * s, [s > 0 ? "ex" : "ax"]: 14 * s, [s > 0 ? "ey" : "ay"]: -16, ear: 1.4 }, 1.6);
    S.glide();
    q.glow = 0.8;
    q.tone = "#ffd35c";
    q.far = 260;
    const top = Math.min(r.Hh - 60, r.fl + 210);
    slide(r, q, "hot", 1, 900);
    r.to({ gy: -4 });
    yield r.fn("path2", 1700, ((x0, y0) => (p) => {
      q.x = mix(x0, x0 + 40 * s, p);
      q.y = mix(y0, top, p);
      q.rolls += 3;
      r.g.gy = -4 - p * 3;
    })(q.x, q.y), out);
    q.wakes = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.3, oR: 1.3 });
    r.burst("twinkle", 7, () => at(r, q, { x: 60 + q.x - r.m.x + rnd(-50, 50), y: 110 - q.y - r.oy() + rnd(-40, 40), vy: -6, s: rnd(0.8, 1.3), life: 1 }));
    yield r.w8(700);
    // Good morning. It does that every day, and it still likes to be thanked for it.
    q.joy = true;
    k.joy = true;
    k.sees = [q.x, q.y];
    glad(r, { gy: -4, sy: 1.05 });
    r.to({ ex: 4, ey: -14, ax: -4, ay: -8 });
    charms({ up: 1, look: 0, wide: 1.2 }, 2);
    yield r.w8(1000);
    r.to({ sy: 0.76, b: 10 * s, oL: 0, oR: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
    k.sqV = -2;
    yield r.w8(700);
    r.to({ sy: 1, b: 0 });
    q.move = null;
    slide(r, q, "y", r.Hh + 90, 1200, inn).then(() => { q.gone = true; });
    yield r.w8(700);
  },
  // Two balls, about the same size.
  *swap2(r, d, k, q) {
    const b = gameBall(r, r.m.x + 40 * d, r.fl + 60);
    b.low = 19;
    b.bounce = 0.55;
    grows(r, b, 200, 1.9);
    // It has one, too! It shows it.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 6, oL: 1, oR: 1, gx: 5 * d });
    glad(r, { gx: 5 * d });
    yield r.w8(500);
    Object.assign(b, { g: 900, vx: 20 * d, vy: 40 });
    yield r.w8(700);
    b.g = b.vx = b.vy = 0;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: -5, oL: 0.6, oR: 0.6 });
    r.fx("note", { x: 46, y: 20, vy: -22, sway: 5, s: 0.9, life: 1.1 });
    // It looks away. The other one takes the wrong one along.
    q.move = null;
    slide(r, k, "pushes", 0, 170);
    yield slide(r, k, "x", b.x + 26 * d, 500);
    k.d = d;
    k.side = d;
    slide(r, k, "pushes", 1, 200);
    b.move = (a) => {
      a.x = k.x + 24 * -d;
      a.rot += 4 * -d * k.walk;
    };
    slide(r, k, "x", clamp(k.x + 190 * d, 30, r.U - 30), 2300);
    yield r.w8(700);
    slide(r, q, "x", r.m.x + 50 * d, 400);
    yield r.w8(300);
    // Playing time.
    r.to({ gy: 3, gx: 5 * d, oL: 1, oR: 1 });
    yield r.w8(250);
    r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 34, b: 9 * d });
    yield r.w8(250);
    const flies = put(r, q.x, q.y, [34, 34, 34, 40], (g, a) => {
      for (let i = 0; i < 3; i++) {
        const w = a.age * (3 + i) + i * 2;
        g.oval(Math.cos(w) * 30, Math.sin(w * 1.4) * 22 - 10, 1.8, 1.6, INK, "", 0, 0.9);
      }
      g.path(`M-10 -30q4 -5 0 -10q-4 -5 0 -10M8 -32q4 -5 0 -10q-4 -5 0 -10`, "", "#9fbf6a", 2.4, 0.55 + 0.25 * Math.sin(a.age * 4));
    });
    flies.move = (a) => {
      a.x = q.x;
      a.y = q.y;
    };
    yield arc(r, q, r.m.x + 34 * d, r.fl + 60, 10, 300);
    r.to({ [d > 0 ? "ey" : "ay"]: 8 });
    // It bounces. It does not. It sticks.
    yield r.w8(500);
    r.to({ oL: 0.7, oR: 0.7, gx: 4 * d, gy: 1 });
    yield r.w8(400);
    // What does it smell of here?
    r.kick({ ear: 6 });
    r.tw("sick", 0.6, 500);
    r.to({ oL: 1.6, oR: 1.6, b: -9 * d });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(500);
    r.squeeze = true;
    r.to({ [d > 0 ? "ex" : "ax"]: 40 * d, [d > 0 ? "ey" : "ay"]: 10, b: -14 * d });
    yield r.w8(500);
    r.squeeze = false;
    // Hey! Yours! Yours!
    r.kick(d > 0 ? { ex: 160 } : { ax: 160 });
    k.d = -d;
    startles(k);
    slide(r, k, "pushes", 0, 170);
    b.move = null;
    yield arc(r, q, k.x - 32 * d, r.base + skinAt(q, 90 - q.rolls), 70, 620);
    q.sqV = -2;
    S.pat();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gx: 6 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(300);
    k.joy = true;
    Object.assign(b, { g: 700, vx: -150 * d, vy: 190, vr: -400 * d });
    r.fx("heart", off(r, k, 0, 28, { vy: -22, sway: 5, s: 0.8, life: 1.2 }));
    yield* until(r, () => (b.x - r.m.x) * d < 50, 1600);
    b.g = b.vx = b.vy = b.vr = 0;
    b.y = r.base + 19;
    r.tw("sick", 0, 500);
    // And now it washes its corners. Twice.
    for (let i = 0; i < 6; i++) {
      r.to({ ex: i % 2 ? -26 : -34, ey: i % 2 ? 60 : 66, ax: i % 2 ? 26 : 34, ay: i % 2 ? 62 : 56, oL: 0.6, oR: 0.6, gx: 0, gy: 4 });
      r.fx("bubble", { x: 60 + rnd(-14, 14), y: 84, vx: rnd(-20, 20), vy: -24, s: rnd(0.4, 0.8), life: 0.8 });
      if (i % 2) S.pat();
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: 0 });
    glad(r);
    yield r.w8(500);
    flies.leave(r);
    b.leave(r);
  },
  // A little cloth, a little spit.
  *polish(r, d, k, q) {
    slide(r, k, "pushes", 0, 170);
    k.tilt = 14;
    r.fx("drop", off(r, k, 12 * k.d, 20, { vx: 10, vy: -20, g: 260, s: 0.6, life: 0.6 }));
    yield r.w8(400);
    k.tilt = 0;
    r.to({ gx: 5 * d, gy: 4, oL: 1, oR: 1 });
    yield r.w8(300);
    q.move = null;
    k.d = -d;
    yield slide(r, k, "x", r.m.x + 58 * d, 900);
    r.to({ sy: 0.9, b: 6 * d, gy: 5 });
    k.sees = [r.m.x, r.fl + 60];
    yield r.w8(300);
    // Dusty. The whole back. It has a cloth for the crown jewels.
    const c = put(r, r.m.x + 34 * d, r.base + 26, [14, 10, 14, 10], (g, a) => {
      const w = Math.sin(a.age * 9) * 2;
      solid(g, `M-12 ${f1(-5 + w)}Q0 -10 12 ${f1(-4 - w)}L${f1(10 + w)} 6Q0 10 -11 ${f1(5 - w)}Z`, "#ffd3dc", 1.8, 0.95);
    }, { k: 0.1 });
    grows(r, c, 180);
    for (let i = 0; i < 10; i++) {
      const s = i % 2;
      r.to({ [d > 0 ? "ex" : "ax"]: (s ? 34 : 22) * d, [d > 0 ? "ey" : "ay"]: 44, b: (s ? 11 : 7) * d, sy: 0.9 });
      slide(r, c, "x", k.x + (s ? 7 : -7), 100);
      c.y = r.base + 22;
      k.shine2 = (i + 1) / 10;
      k.sqV = s ? 0.8 : -0.8;
      if (i % 3 === 0) S.fold();
      yield r.w8(110);
    }
    c.leave(r);
    r.burst("twinkle", 5, () => off(r, k, rnd(-16, 16), rnd(6, 24), { vy: -8, s: rnd(0.8, 1.3), life: 0.8 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1, oL: 1.3, oR: 1.3 });
    k.joy = true;
    yield r.w8(600);
    // One could wear that.
    r.to({ gx: 5 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(300);
    k.sqV = 2;
    yield arc(r, k, r.m.x - 10, r.fl + 6, 30, 420);
    k.move = (a) => {
      a.x = r.m.x - 2 + r.v.b * 0.1;
      a.y = r.fl + r.m.y - r.y + 3;
      a.d = 1;
      a.tilt = -90;
      a.k = nears(a.k, 0.8, 10, 0.016);
    };
    S.pat();
    r.kick({ sy: -2 });
    r.to({ gx: 0, gy: 6, oL: 1, oR: 1 });
    yield r.w8(600);
    r.to({ gy: -2, sy: 1.1, oL: 0.6, oR: 0.6 });
    charms({ up: 1, look: 0, hiss: 0, wide: 1.2 }, 3);
    for (const s of [1, -1]) {
      r.to({ b: 7 * s, gx: 5 * s });
      r.fx("twinkle", { x: 58, y: 100, vy: -6, s: 1.2, life: 0.7 });
      yield r.w8(500);
    }
    glad(r, { b: 0, gx: 0, gy: 0 });
    yield r.w8(400);
    // But it is on duty. There is still the sun.
    k.move = null;
    k.tilt = 0;
    k.k = 1;
    k.joy = false;
    yield arc(r, k, q.x - 30 * d, r.base, 20, 480);
    k.d = d;
    r.to({ gx: 6 * d, gy: 3, oL: 1, oR: 1, sy: 1, c: 0 });
    yield r.w8(300);
    r.to({ ex: 8, ey: -12, ear: 1.2 });
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 14 : 2 });
      yield r.w8(150);
    }
    r.to({ ex: 0, ey: 0 });
  },
};
CLIPS.scarab = function* (r) {
  const d = yield* stage(r, 340),
    k = scarab(r, edgeOf(r, d), { d, pushes: 0.1, side: d }),
    q = put(r, k.x - 16 * d, r.base + 8, [54, 40, 54, 54], drawSunball, Object.assign({ low: 8 }, handful(8))),
    // The wind has left something here and there.
    x0 = clamp(k.x, 20, r.U - 20),
    x1 = r.m.x + 175 * d,
    lies = [];
  k.side = d;
  k.f = d;
  for (const [i, what] of ["leaf", "straw", "feather", "daisy", "twig", "clip2", "straw", "leaf"].entries()) {
    const it = put(r, mix(x0, x1, (i + rnd(0.2, 0.9)) / 8), r.base + (what === "daisy" ? 3 : 4), [16, 6, 18, 14], LITTER[what] || treatOf(what), { what, k: 0.02, back: true, d: pick([-1, 1]), rot: what === "daisy" ? 80 : 0 });
    lies.push(it);
    r.later(i * 60, () => slide(r, it, "k", rnd(0.6, 0.78), 240, spring2));
  }
  rollsWith(r, q, k, r.m.x + 140 * d, lies);
  r.to({ gx: 7 * d, gy: 2, oL: 1, oR: 1 });
  // Backwards, and up the whole country. It has stopped once in four thousand years, to scratch itself.
  yield slide(r, k, "x", r.m.x + 190 * d, clamp(Math.abs(k.x - r.m.x) * 5, 1500, 3000), glide);
  r.to({ oL: 1.2, oR: 0.8, b: 5 * d });
  yield r.w8(400);
  for (let i = 0; i < 2; i++) {
    k.shake = 1.4;
    yield r.w8(200);
  }
  yield slide(r, k, "x", r.m.x + 140 * d, 900);
  r.to({ b: 0 });
  r.fx("drop", off(r, k, 10 * d, 20, { vx: 12 * d, vy: -30, g: 300, s: 0.6, life: 0.5 }));
  yield r.w8(400);
  yield* ends(r, "scarab", d, k, q);
  if (!q.gone) {
    if (!q.move) q.leave(r);
  }
  if (!k.gone && !k.leaving) k.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- the river ----

// A log. It has eyes. open6: how far its mouth is open. up6: how much of it is out of the water. clean: its teeth.
function drawCroc(g, a) {
  const C = "#6f9a4e",
    D = "#4d7236",
    L = "#c9d99a",
    o = a.open6,
    t = a.age,
    w = Math.sin(t * 2.2) * 1.4,
    tail = Math.sin(t * 3) * 5,
    bite = (n, x, gap, y, h) => {
      let d = "";
      for (let i = 0; i < n; i++) d += `M${f1(x + i * gap)} ${y}L${f1(x + i * gap + 2.7)} ${f1(y + h * (i % 2 ? 0.8 : 1))}L${f1(x + i * gap + 5.4)} ${y}Z`;
      g.path(d, tone("#e6d58c", "#ffffff", a.clean), "#8d7f50", 0.7, 1);
    };
  g.move(0, -a.up6 + w * 0.4);
  // The legs on the other side, for the few steps that it takes on land.
  g.path("M-30 -7L-26 -3M4 -7L10 -3", "", D, 7.6, 1);
  let d = "";
  for (let i = 0; i < 9; i++) {
    const x = -68 + i * 8.6,
      y = -8 - 13 * Math.sin(clamp((i + 0.6) / 8.4, 0, 1) * 1.9),
      h = 4 + Math.sin((i / 8) * 3.1) * 4.6;
    d += `M${f1(x)} ${f1(y + 4)}Q${f1(x + 2)} ${f1(y - h)} ${f1(x + 5.4)} ${f1(y - h)}Q${f1(x + 7)} ${f1(y - 1)} ${f1(x + 9)} ${f1(y + 3)}Z`;
  }
  g.path(d, D, "#3f5f2d", 1.2, 1);
  g.piece(strand([[-84, -11 + tail], [-68, -7 + tail * 0.4], [-48, -9], [-26, -11.4], [-2, -11.4], [18, -9]], [3, 7.4, 14, 19, 19, 13]));
  for (const x of [-40, -6]) g.piece(`M${x - 6} -9L${x - 7} -2Q${x - 6} 1 ${x} 1H${x + 8}Q${x + 11} -2 ${x + 7} -5L${x + 6} -9Z`);
  g.body(C, 4, 0.95, "", 1);
  g.path("M-58 -4.4Q-40 -1.6 -16 -3.2T14 -5", "", L, 3, 0.55);
  g.path("M-42 -14Q-37 -9 -39 -3M-9 -15Q-4 -10 -6 -3", "", D, 1.8, 0.6);
  // Below.
  g.save();
  g.move(8, -4);
  g.turn(8 * o, 0, 0);
  solid(g, "M-11 -4C-6 -5 20 -2 40 -2Q51 -2 50 2.6Q48 7 40 7H4Q-10 7 -11 -4Z", L, 2, 0.95);
  if (o > 0.1) {
    g.path("M-6 -2.4H42Q40 2.4 0 3Z", "#c2485a", "", 0, 1);
    g.path("M4 0.4Q18 -4 32 -0.4", "", "#f08a94", 4, o);
    bite(6, 5, 7, -1, -6);
  }
  g.restore();
  // Above.
  g.save();
  g.move(8, -8);
  g.turn(-44 * o, 0, 0);
  if (o > 0.1) bite(6, 8, 7, 2.6, 8.4);
  solid(g, "M-13 6C-17 -7 -7 -13 3 -11.6C11 -13.6 15 -9.6 20 -7.4C28 -5.8 34 -7 39.4 -8.4C44 -12 53.4 -10 53.4 -3C53.4 2.6 49 4.4 43 4.4H4Q-6 9 -13 6Z", C, 3, 0.95);
  if (o <= 0.1) {
    // Two of them it never gets in.
    bite(4, 14, 8.4, 3.2, 4.6);
    g.path("M-3 5.4Q6 2.4 20 3.6T47 2.4", "", D, 1.8, 1);
  }
  if (a.clean > 0.9 && o > 0.3 && Math.sin(t * 4) > 0.4) g.path("M44 6l0 -5M41.6 3.4l5 0", "", WH, 2, 1);
  g.oval(48.4, -6, 1.7, 1.4, D, "", 0, 1);
  g.path("M22 -4.6Q29 -2.6 38 -5", "", D, 1.5, 0.5);
  g.oval(-3, 0, 4, 2.6, "#e8a06a", "", 0, 0.45);
  knob(g, 3, -12.6, 6.4, 6.4, C, 1.6, 0.9);
  peep(g, [[4.4 + a.hx * 0.4, -13]], 2.6, 3.4, { lid: a.lid, joy: a.joy });
  g.restore();
  if (a.weeps2 > 0.05) for (let i = 0; i < 2; i++) {
    const p = (t * 1.2 + i * 0.5) % 1;
    g.oval(16 + p * 3, -18 + p * 20, 2.2, 3, "#7fc4f0", "#4a7fc4", 0.7, a.weeps2 * (1 - p * 0.5));
  }
}
const croc = (r, x, more) => beast(r, x, r.base, [92, 8, 66, 70], drawCroc, Object.assign({ open6: 0, up6: -6, clean: 0, weeps2: 0, stride: 60, sits: 99, legs: 420, walksItself: true }, more));
// The river takes all the room there is. In front of everything, because everybody is in it.
function drawNile(g, a) {
  const w = a.wide,
    h = 11 * a.full;
  let d = `M${f1(-w)} 0`;
  const n = Math.max(6, Math.round(w / 14));
  // It runs out flat at both ends: water does not stand there like a wall.
  for (let i = 0; i <= n; i++) {
    const x = mix(-w, w, i / n);
    d += `L${f1(x)} ${f1((-h - Math.sin(a.age * 2.6 + i * 1.3) * 1.7 * a.full) * Math.sqrt(clamp((w - Math.abs(x)) / 46, 0, 1)))}`;
  }
  g.path(`${d}L${f1(w)} 0Z`, "#5fa8dc", "#4a7fc4", 1.2, 0.86);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = ((((a.age * 30 + i * 47) % (w * 2)) + w * 2) % (w * 2)) - w;
    if (Math.abs(x) < w - 40) s += `M${f1(x - 7)} ${f1(-3 - (i % 3) * 2.4)}h13`;
  }
  g.path(s, "", WH, 1.6, 0.7 * a.full);
}
// Bundles of reed, tied together. It curls up at both ends, like a slipper.
function drawReedboat(g, a) {
  g.turn(Math.sin(a.age * 2.1) * 2.4 + (a.tips5 || 0), 0, 0);
  solid(g, "M-46 -20Q-52 -32 -44 -38Q-42 -26 -30 -14H30Q42 -26 46 -40Q54 -32 48 -20Q38 -2 22 -1H-22Q-38 -2 -46 -20Z", "#d9b86a", 4, 0.95);
  g.path("M-34 -16L-28 -2M-14 -14V-1M8 -14V-1M30 -14L25 -2M-46 -30L-42 -28M44 -31L48 -29", "", "#8f6a2c", 2.4, 1);
  g.path("M-36 -9H36", "", "#b8934a", 1.4, 0.8);
}
const boards = (r, b) => {
  b.move = (a) => {
    a.x = r.m.x;
    a.y = r.base + 4 + Math.sin(a.age * 2.6) * 1.4 + (a.lifts6 || 0);
    r.m.y = 12 + (a.y - r.base - 4);
  };
};
ENDS.nile = {
  // A dentist does not ask who it is.
  *teeth(r, d, b, k, n) {
    yield slide(r, k, "x", r.m.x + 116 * d, 900);
    k.open6 = 0;
    slide(r, k, "open6", 1, 420, out);
    r.to({ oL: 1.7, oR: 1.7, b: -10 * d, sy: 0.88, ear: 1.3 });
    r.squeeze = false;
    yield r.w8(500);
    r.squeeze = true;
    yield* tremble(r, 5);
    yield r.w8(300);
    // It is still open. Nothing has happened to anybody.
    r.squeeze = false;
    r.to({ oL: d > 0 ? 0 : 0.9, oR: d > 0 ? 0.9 : 0, gx: 6 * d, b: -4 * d });
    yield r.w8(400);
    k.lid = 0.4;
    k.weeps2 = 1;
    r.to({ oL: 1, oR: 1, sy: 1, b: 3 * d });
    yield r.w8(500);
    // Aha. When was it last at one of those?
    k.weeps2 = 0;
    r.to({ b: 8 * d, gx: 7 * d, gy: 2, oL: 0.8, oR: 1.2 });
    yield r.w8(500);
    const br = put(r, r.m.x + 28 * d, r.fl + 64, [14, 26, 14, 26], (g) => {
      g.path("M0 24V-10", "", "#27417c", 6, 1);
      g.path("M0 24V-10", "", "#5f8ddb", 4, 1);
      solid(g, "M-4 -10H4V-24H-4Z", "#5f8ddb", 1.2, 0.9);
      g.path("M4 -12H12M4 -15H12M4 -18H12M4 -21H12", "", "#f7f8fd", 2.2, 1);
    }, { k: 0.1, d, rot: 60 * d });
    grows(r, br, 200);
    yield r.w8(260);
    for (let i = 0; i < 10; i++) {
      const s = i % 2;
      r.to({ [d > 0 ? "ex" : "ax"]: (s ? 44 : 32) * d, [d > 0 ? "ey" : "ay"]: 24, b: (s ? 12 : 8) * d, gx: 6 * d, gy: 3, oL: 0.8, oR: 0.8 });
      arc(r, br, k.x - (s ? 26 : 46) * d, r.base + 24, 0, 110);
      k.clean = (i + 1) / 10;
      r.burst("bubble", 2, () => off(r, br, rnd(-8, 8), rnd(-4, 8), { vx: rnd(-20, 20), vy: -26, sway: 5, s: rnd(0.4, 0.9), life: 0.9 }));
      if (s) S.pat();
      yield r.w8(130);
    }
    br.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    // One rinse, please. That way.
    slide(r, k, "open6", 0.2, 200);
    yield r.w8(260);
    k.hy = -3;
    for (let i = 0; i < 9; i++) r.fx("drop", off(r, k, -30 * d, 22, { vx: rnd(-60, 60), vy: rnd(-280, -190), g: 460, s: rnd(0.6, 1.1), life: 1 }));
    S.pat();
    yield r.w8(500);
    // Such a smile. In forty years nobody has given it a reason for that.
    k.joy = true;
    yield slide(r, k, "open6", 0.55, 260, spring2);
    r.fx("twinkle", off(r, k, -46 * d, 26, { vy: -4, s: 1.6, life: 0.8 }));
    glad(r, { gx: 6 * d, sy: 1.05 });
    r.fx("heart", off(r, k, -10 * d, 44, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(900);
    slide(r, k, "open6", 0, 300);
    k.sqV = 2;
    yield r.w8(400);
  },
  // It is so sad. It is so terribly sad. Has anybody a fish?
  *tears(r, d, b, k, n) {
    yield slide(r, k, "x", r.m.x + 122 * d, 900);
    k.weeps2 = 1;
    k.lid = 0.3;
    k.hy = 3;
    r.to({ gx: 6 * d, gy: 3, oL: 1.1, oR: 1.1, brow: -0.6 });
    for (let i = 0; i < 3; i++) {
      k.sqV = -1.4;
      k.shake = 1;
      yield r.w8(270);
    }
    // Poor thing!
    r.to({ [d > 0 ? "ex" : "ax"]: 36 * d, [d > 0 ? "ey" : "ay"]: 26, b: 9 * d });
    const gives = function* (draw, box) {
      const q = put(r, r.m.x + 26 * d, r.fl + 52, box, draw, { k: 0.1, d });
      grows(r, q, 180);
      yield r.w8(240);
      slide(r, k, "open6", 0.6, 160);
      yield arc(r, q, k.x - 34 * d, r.base + 24, 24, 380);
      q.gone = true;
      yield slide(r, k, "open6", 0, 90);
      S.crush();
      k.sqV = -1.6;
      yield r.w8(200);
    };
    yield* gives(GIFTS[0], [22, 6, 22, 24]);
    k.lid = 1;
    k.weeps2 = 0;
    yield r.w8(300);
    k.weeps2 = 1;
    k.lid = 0.3;
    yield r.w8(400);
    yield* gives(GIFTS[0], [22, 6, 22, 24]);
    yield* gives((g) => { g.size(0.9, 0.9); drawPiece(g); }, [22, 12, 22, 20]);
    r.to({ brow: -0.4, oL: 0.9, oR: 0.9 });
    k.weeps2 = 1;
    yield r.w8(400);
    // It turns round for a moment, to look for one more...
    r.to({ gx: -5 * d, ex: 0, ey: 0, ax: 0, ay: 0, [d > 0 ? "ax" : "ex"]: -24 * d, [d > 0 ? "ay" : "ey"]: 36, b: -6 * d });
    k.weeps2 = 0;
    k.lid = 1;
    k.joy = true;
    yield r.w8(400);
    k.shake = 1.4;
    r.kick({ ear: 7 });
    yield r.w8(200);
    r.to({ gx: 7 * d, b: 4 * d, ax: 0, ay: 0, ex: 0, ey: 0, oL: 1, oR: 1 });
    k.joy = false;
    k.weeps2 = 1;
    k.lid = 0.3;
    yield r.w8(500);
    // Moment.
    r.to({ brow: 0.6, oL: 0.5, oR: 0.5, b: 8 * d });
    yield r.w8(600);
    k.weeps2 = 0;
    k.lid = 1;
    r.to({ sy: 1.06, b: 0 });
    yield r.w8(400);
    // Then it cries, too. It has learned it from the best.
    r.to({ brow: -0.8, oL: 0, oR: 0, c: 0.7, sy: 0.88 });
    r.tw("weep", 1, 200);
    yield r.w8(1100);
    k.lid = 1;
    k.hy = -2;
    const f = put(r, k.x - 30 * d, r.base + 14, [22, 6, 22, 24], GIFTS[0], { k: 0.1, d: -d });
    grows(r, f, 180);
    slide(r, k, "open6", 0.4, 160);
    yield arc(r, f, r.m.x + 34 * d, r.fl + 40, 30, 420);
    slide(r, k, "open6", 0, 160);
    r.tw("weep", 0, 160);
    r.to({ oL: 0.05, oR: 1.1, c: -0.3, brow: 0, sy: 1 });
    yield r.w8(500);
    k.joy = true;
    glad(r, { gx: 5 * d });
    k.sqV = 2;
    r.fx("heart", off(r, k, -10 * d, 40, { vy: -24, sway: 5, s: 1, life: 1.2 }));
    yield r.w8(700);
    f.leave(r);
  },
  // Not against each other. With each other.
  *surf2(r, d, b, k, n) {
    k.d = d;
    // It dives, and it is gone. Then something knocks from below.
    yield slide(r, k, "up6", -40, 460, inn);
    k.back = true;
    wetSplash(r, k.x, r.base + 8, 3, 0.6);
    yield slide(r, k, "x", r.m.x, 700);
    b.shake = 2;
    r.to({ oL: 1.5, oR: 1.5, gy: 6 });
    // Then it comes up.
    slide(r, k, "up6", 12, 380, out);
    yield r.w8(170);
    slide(r, b, "lifts6", 22, 460, spring2);
    yield r.w8(480);
    r.to({ gy: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(200);
    const s = roomAt(r, d) > roomAt(r, -d) * 0.7 ? d : -d;
    k.move = (a) => { a.x = r.m.x - 6 * a.d; };
    const surfs = function* (way, far, ms) {
      k.d = way;
      b.d = way;
      const x = clamp(r.m.x + far * way, Math.max(r.lo + 40, n.x - n.wide + 96), Math.min(r.hi - 40, n.x + n.wide - 96));
      let there = false;
      r.to({ b: -13 * way, gx: 6 * way, ex: way > 0 ? 20 : -14, ey: 4, ax: way > 0 ? -14 : -20, ay: 6 });
      b.tips5 = -7 * way;
      r.tw("x", x, Math.max(ms, (Math.abs(x - r.m.x) / 380) * 1000), ease).then(() => { there = true; });
      for (let i = 0; !there; i++) {
        r.burst("drop", 3, () => ({ x: 60 - (60 + rnd(0, 20)) * way, y: 104, vx: -rnd(60, 160) * way, vy: rnd(-190, -70), g: 480, s: rnd(0.6, 1.1), life: 0.6 }));
        r.fx("drop", { x: 60 + 62 * way, y: 104, vx: 60 * way, vy: -110, g: 480, s: 0.9, life: 0.5 });
        r.kick({ b: i % 2 ? 24 : -24 });
        if (i % 3 === 0) S.glide();
        yield r.w8(100);
      }
      b.tips5 = 0;
    };
    glad(r);
    yield* surfs(s, 210, 1100);
    r.to({ b: 10 * s });
    yield r.w8(200);
    yield* surfs(-s, 260, 1300);
    r.to({ b: 10 * -s, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(200);
    glad(r, { b: 0 });
    k.joy = true;
    cheers2(r, 10);
    yield r.w8(500);
    slide(r, b, "lifts6", 0, 420);
    yield slide(r, k, "up6", -40, 460, inn);
    k.move = null;
    k.d = s;
    yield slide(r, k, "x", r.m.x + 124 * s, 700);
    k.d = -s;
    yield slide(r, k, "up6", 4, 420, out);
    r.to({ [s > 0 ? "ex" : "ax"]: 36 * s, [s > 0 ? "ey" : "ay"]: 30, b: 8 * s, gx: 5 * s });
    yield r.w8(300);
    // Give me five. Or four.
    k.sqV = 2;
    S.pat();
    r.kick(s > 0 ? { ey: 120 } : { ay: 120 });
    wetSplash(r, k.x - 30 * s, r.base + 20, 6, 0.8);
    yield r.w8(400);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(300);
  },
};
CLIPS.nile = function* (r) {
  const d = yield* stage(r, 360),
    X = r.m.x + 60 * d,
    w = Math.min(290, X - 10, r.U - X - 10),
    n = put(r, X, r.base, [w + 6, 4, w + 6, 26], drawNile, { wide: w, full: 0, pinned: true }),
    b = put(r, r.m.x, r.base, [58, 6, 58, 46], drawReedboat, { k: 0.1, tips5: 0, lifts6: 0 });
  // First the boat, then the water. In this country that is the order.
  r.jump(200);
  r.to({ gy: 5, oL: 1, oR: 1 });
  yield r.w8(130);
  grows(r, b, 240);
  r.ground(null);
  boards(r, b);
  yield r.w8(300);
  slide(r, n, "full", 1, 900, out);
  for (let i = 0; i < 4; i++) {
    wetSplash(r, X + rnd(-w * 0.7, w * 0.7), r.base + 8, 3, 0.6);
    yield r.w8(200);
  }
  glad(r);
  r.fx("note", { x: 80, y: 24, vx: 8, vy: -24, sway: 5, s: 1, life: 1.2 });
  yield r.w8(700);
  // A log drifts past.
  const k = croc(r, X + (w - 30) * d, { d: -d, up6: -30, sees: [r.m.x, r.fl + 40] });
  n.comesForward(r);
  k.lid = 0;
  slide(r, k, "up6", -8, 700);
  yield r.w8(700);
  r.to({ gx: 6 * d, gy: 3, oL: 0.9, oR: 0.9, c: 0 });
  yield slide(r, k, "x", r.m.x + 170 * d, 1200, glide);
  // Logs do not blink.
  k.blinks = 0;
  yield r.w8(140);
  r.to({ oL: 1.4, oR: 0.8 });
  yield r.w8(400);
  k.lid = 1;
  k.sqV = 1;
  slide(r, k, "up6", 8, 420);
  startled(r, { gx: 7 * d, gy: 3 });
  yield r.w8(500);
  yield* ends(r, "nile", d, b, k, n);
  k.move = null;
  k.leaving = false;
  slide(r, k, "up6", -36, 700, inn).then(() => { k.gone = true; });
  r.to({ gx: 4 * d, gy: 3 });
  yield r.w8(700);
  k.gone = true;
  slide(r, n, "full", 0, 600, inn);
  yield r.w8(600);
  n.gone = true;
  b.move = null;
  r.to({ gy: 5 });
  yield r.w8(150);
  b.leave(r);
  yield r.tw("y", 0, 180, inn);
  r.kick({ sy: -2 });
  S.pat();
  r.squeeze = false;
  rest(r);
};
