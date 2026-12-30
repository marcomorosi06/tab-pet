// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as Caesar. It came, it saw, and after that it seldom went the way it was planned.

// ---- things of this and other chapters ----

// Eats it in n bites. a: a thing that stands next to it.
function* nibbles(r, d, a, n = 3) {
  const k0 = a.k;
  for (let i = 1; i <= n; i++) {
    r.to({ b: 9 * d, sy: 0.94, gx: 6 * d, gy: 5, oL: 0.9, oR: 0.9 }, 1.5);
    yield r.w8(170);
    S.crush();
    a.shake = 2;
    slide(r, a, "k", i === n ? 0.02 : mix(k0, 0.4, i / n), 110);
    r.burst("crumb", 4, () => off(r, a, rnd(-8, 8), rnd(4, 14), { vx: rnd(-70, 70), vy: rnd(-120, -40), g: 520, s: rnd(0.6, 1), life: 0.6 }));
    r.to({ b: 0, sy: 1.04, oL: 0, oR: 0, c: -0.6 });
    yield r.w8(200);
    r.kick({ sy: 2 });
    yield r.w8(150);
  }
  a.gone = true;
  r.to({ sy: 1 });
}
// Everybody is on somebody's side. col: which one.
const cheers2 = (r, n = 18) => r.burst("bit", n, () => ({ x: rnd(0, 120), y: rnd(-30, 20), vx: rnd(-90, 90), vy: rnd(-120, 20), g: 210, vr: rnd(-500, 500), col: pick(["#ff7d9a", "#ffd84d", "#7fa3ff", "#5fd48a"]), s: rnd(1, 1.8), life: rnd(1, 1.5) }));

// ---- the river, and what has been thrown ----

const PIPS = [[], [[0, 0]], [[-7, -7], [7, 7]], [[-7, -7], [0, 0], [7, 7]], [[-7, -7], [7, -7], [-7, 7], [7, 7]], [[-7, -7], [7, -7], [0, 0], [-7, 7], [7, 7]], [[-7, -7], [7, -7], [-7, 0], [7, 0], [-7, 7], [7, 7]]];
function drawDie(g, a) {
  solid(g, "M-12 -15H12Q15 -15 15 -12V12Q15 15 12 15H-12Q-15 15 -15 12V-12Q-15 -15 -12 -15Z", "#f6f1e4", 4.4, 0.9);
  for (const [x, y] of PIPS[a.face]) g.oval(x, y, a.face === 1 ? 3.8 : 2.7, a.face === 1 ? 3.8 : 2.7, a.face === 1 ? "#d8394f" : INK, "", 0, 1);
  // Some of them have been added later.
  if (a.mine) for (const [x, y] of PIPS[6].slice(0, a.mine)) g.path(`M${x - 2.4} ${y - 1}Q${x} ${y - 4} ${x + 2.4} ${y - 0.6}Q${x + 1} ${y + 3} ${x - 2} ${y + 1.6}Z`, "#4a4f63", PENCIL, 1.4, 1);
}
const die = (r, x, y, more) => put(r, x, y, [20, 20, 20, 20], drawDie, Object.assign({ face: 3, mine: 0, low: 15, k: 0.1 }, more));
// Two hops and a half, and it lies there with n on top.
function* casts(r, d, q, x, n) {
  const s = Math.sign(x - q.x) || d,
    x0 = q.x;
  const hop = function* (to, high, ms, quarters) {
    slide(r, q, "rot", q.rot + 90 * quarters * s, ms, lin);
    for (let i = 1; i <= quarters; i++) r.later((ms * i) / (quarters + 1), () => { q.face = i === quarters && high < 12 ? n : 1 + Math.floor(rnd(0, 5.99)); });
    yield arc(r, q, to, r.base + 15, high, ms);
    q.sqV = -high * 0.03;
    S.pat();
    r.fx("dust", off(r, q, 0, -12, { vx: 40 * s, vy: -14, s: 0.8, life: 0.4 }));
  };
  yield* hop(mix(x0, x, 0.62), 74, 540, 5);
  yield* hop(mix(x0, x, 0.86), 28, 330, 2);
  yield* hop(x, 9, 220, 1);
  q.face = n;
  q.rot = 0;
}
// It is as deep as a plate. wide: half of it. full: how much of it there is.
function drawStream(g, a) {
  const w = a.wide,
    f = a.full,
    t = a.age;
  if (f > 0.02) {
    let top = `M${f1(-w)} 0`;
    for (let i = 0; i <= 8; i++) top += `L${f1(mix(-w, w, i / 8))} ${f1(-(6.4 + Math.sin(t * 3.2 + i * 1.5) * 1.1) * f)}`;
    g.path(`${top}L${f1(w)} 0Z`, "#7fc4f0", "#4a7fc4", 1.2, 0.93);
    let d = "";
    for (let i = 0; i < 4; i++) {
      const x = ((((t * 26 + i * 31) % (w * 2)) + w * 2) % (w * 2)) - w;
      d += `M${f1(clamp(x - 8, -w + 3, w - 3))} ${f1(-3 * f)}H${f1(clamp(x + 6, -w + 3, w - 3))}`;
    }
    g.path(d, "", WH, 1.5, 0.8);
  }
  for (const s of [-1, 1]) {
    const x = s * w;
    solid(g, `M${f1(x - 13)} 0Q${f1(x - 10)} -9 ${f1(x)} -9Q${f1(x + 10)} -9 ${f1(x + 13)} 0Z`, "#a7a39b", 1.8, 0.9);
    knob(g, x + s * 9, -3, 6, 4.6, "#8d8a84", 1.2, 0.8);
    // Reeds. They nod to everybody.
    for (const [u, h, i] of [[7, 30, 0], [12, 23, 1], [3, 19, 2]]) {
      const q = Math.sin(t * 1.4 + i + s) * 2.4;
      g.path(`M${f1(x + s * u)} -4Q${f1(x + s * u)} ${f1(-h * 0.6)} ${f1(x + s * u + q)} ${f1(-h)}`, "", "#5b8a4a", 2, 1);
      if (i < 2) g.path(`M${f1(x + s * u + q * 0.9)} ${f1(-h + 1)}L${f1(x + s * u + q * 1.1)} ${f1(-h - 8)}`, "", "#8a5a34", 4, 1);
    }
  }
}
const pizza = (r, x, more) => put(r, x, r.base, [24, 4, 24, 30], (g) => {
  solid(g, "M-20 0Q-18 -5 -12 -5H12Q18 -5 20 0Z", "#eef1fb", 1.4, 0.9);
  g.move(-1, -10);
  g.size(1.25, 1.25);
  drawPiece(g);
}, more);
// Whoever goes through it gets wet feet, and one sees that.
function wets(r, w) {
  const was = {};
  let last = 0;
  w.move = (a) => {
    const all = [[r.m.x, r.fl + r.m.y - r.y, "tab"]].concat(r.actors.filter((c) => c instanceof Critter && !c.gone).map((c, i) => [c.x, c.y, "c" + i]));
    for (const [x, y, n] of all) {
      const fast = Math.abs(x - (was[n] === undefined ? x : was[n]));
      was[n] = x;
      if (a.full < 0.3 || Math.abs(x - a.x) > a.wide - 4 || y > r.base + 9 || fast < 0.4 || a.age - last < 0.13) continue;
      last = a.age;
      wetSplash(r, x + rnd(-10, 14), r.base + 6, n === "tab" ? 4 : 2, 0.6);
      S.pat();
    }
  };
}
ENDS.rubicon = {
  // Six. Heaven has spoken.
  *six(r, d, w, q, p) {
    yield* casts(r, d, q, w.x + 104 * d, 6);
    r.to({ ear: 1.3, oL: 1.4, oR: 1.4, gx: 7 * d });
    r.burst("twinkle", 5, () => off(r, q, rnd(-20, 20), rnd(-10, 26), { vy: -10, s: rnd(0.7, 1.1), life: 0.8 }));
    yield r.w8(500);
    r.to({ sy: 1.1, brow: 0.5, oL: 0.9, oR: 0.9 });
    yield* FLOURISH.decrees(r);
    // It takes a run at history.
    r.to({ b: -9 * d, sy: 0.9 });
    yield r.w8(260);
    yield* dash(r, w.x - 70 * d, 260);
    r.jump(250);
    yield r.fn("path", 470, ((x0) => (k) => { r.m.x = mix(x0, w.x + 4 * d, k); })(r.m.x), lin);
    // Not far enough.
    wetSplash(r, r.m.x, r.fl + 6, 16, 1.2);
    S.land(0.5);
    r.to({ oL: 1.6, oR: 1.6, sy: 0.86, ear: 0.4 });
    yield r.w8(420);
    r.to({ gy: 7, oL: 0.8, oR: 0.8, sy: 1 });
    yield r.w8(520);
    // Up to its hem. That is all.
    r.to({ gy: 0, gx: 0, oL: 0.5, oR: 0.5, brow: 0 });
    yield r.w8(600);
    yield go(r, w.x + 74 * d, { v: 74, rate: 9, lean: 7, oL: 1.2, oR: 1.2 });
    for (let i = 0; i < 5; i++) {
      r.to(i % 2 ? { lx: -9, ly: -9, rx: 0, ry: 0, b: 5 } : { lx: 0, ly: 0, rx: 9, ry: -9, b: -5 });
      wetSplash(r, r.m.x + (i % 2 ? -24 : 24), r.fl + 4, 3, 0.7);
      yield r.w8(130);
    }
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0, b: 0 });
    // It came, it saw, it ate.
    q.leave(r);
    yield go(r, p.x - 46 * d, { v: 90, rate: 11, lean: 5 });
    yield* nibbles(r, d, p);
    glad(r, { bl: 0.5 });
    cheers2(r, 14);
    // Somebody else has never heard of the river.
    const k = quietly(r, 0.8, w.x - 190 * d > 0 && w.x - 190 * d < r.U ? w.x - 190 * d : edgeOf(r, -d), d, { sees: [w.x + 200 * d, 30] });
    yield slide(r, k, "x", w.x + 20 * d, 1900, glide);
    faceTo(r, k, { oL: 0.9, oR: 0.9 });
    yield slide(r, k, "x", w.x + 60 * d, 700, glide);
    k.beak = 1;
    S.pat();
    r.to({ oL: 0.5, oR: 0.5, gy: 0 });
    yield r.w8(700);
    k.goesOff(d, 120);
    yield r.w8(300);
  },
  // One. One. One. One.
  *ones(r, d, w, q, p) {
    yield* casts(r, d, q, r.m.x + 62 * d, 1);
    r.to({ gx: 6 * d, gy: 5, oL: 0.6, oR: 0.6, c: 0.6, ear: 0.2 });
    yield r.w8(600);
    for (let i = 0; i < 2; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 40, b: 9 * d, oL: 1, oR: 1 });
      yield r.w8(200);
      yield arc(r, q, r.m.x + 34 * d, r.fl + 92, 10, 240);
      r.to({ ex: 6 * d, ey: -14, ax: 0, ay: 0, b: -5 * d });
      yield r.w8(140);
      yield* casts(r, d, q, r.m.x + (i ? 56 : 66) * d, 1);
      r.to(i ? { oL: 0.4, oR: 0.4, gx: 0, gy: -3, brow: 0.3 } : { gx: 6 * d, gy: 5, oL: 1.2, oR: 0.6 });
      yield r.w8(520);
    }
    // It looks at the other side of the thing. And at the other one.
    r.to({ gx: 6 * d, gy: 4, brow: 0, oL: 0.7, oR: 1.3, b: 11 * d });
    for (let i = 0; i < 4; i++) {
      slide(r, q, "rot", q.rot + 90, 200);
      q.sqV = 1.4;
      S.pat();
      yield r.w8(280);
    }
    r.to({ b: 0, gx: 0, gy: 0, oL: 0.55, oR: 0.55 });
    r.fx("steam", { x: 60, y: 30, vy: -20, s: 1, life: 0.9 });
    yield r.w8(700);
    // Then heaven will have to be helped.
    yield* looksAround(r, 260);
    r.to({ gx: 6 * d, gy: 4, b: 10 * d, [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 42, oL: 0.8, oR: 0.8 });
    yield r.w8(260);
    q.face = 0;
    for (let i = 1; i < 7; i++) {
      q.mine = i;
      q.shake = 1.4;
      S.pat();
      r.kick({ [d > 0 ? "ex" : "ax"]: i % 2 ? 60 : -60 });
      yield r.w8(120);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, ear: 1.3, oL: 1.4, oR: 1.4, gx: 0 });
    r.fx("bang", { x: 60, y: 6, vy: -16, s: 1.1, life: 0.7 });
    yield r.w8(500);
    glad(r, { sy: 1.08 });
    cheers2(r, 12);
    yield r.w8(600);
    yield go(r, w.x + 78 * d, { v: 74, rate: 9, lean: 7, oL: 1.2, oR: 1.2 });
    q.leave(r);
    yield go(r, p.x - 46 * d, { v: 90, rate: 11, lean: 5 });
    yield* nibbles(r, d, p);
    r.to({ oL: 0.05, oR: 1.1, gx: 0 });
    yield r.w8(500);
  },
  // Somebody has pulled the plug.
  *plug(r, d, w, q, p) {
    yield* casts(r, d, q, w.x, 4);
    wetSplash(r, w.x, r.base + 8, 14, 1);
    q.move = (a) => { a.y = r.base + 12 * w.full + 15 * (1 - w.full) + Math.sin(a.age * 3) * 2 * w.full; a.rot = Math.sin(a.age * 2.2) * 9 * w.full; };
    r.to({ gx: 6 * d, gy: 4, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    r.to({ oL: 0.7, oR: 1.2, b: 6 * d });
    yield r.w8(500);
    // On the other side somebody is busy with a chain.
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, sees: [w.x, 0] }),
      c = put(r, w.x + (w.wide - 8) * d, r.base + 3, [60, 10, 60, 50], (g, a) => {
        const [x, y] = [m.x + 14 * m.d - a.x, -(m.y + 10 - a.y)];
        g.path(`M0 0Q${f1(x * 0.4)} ${f1(Math.min(0, y) + 6 * (1 - a.tight))} ${f1(x)} ${f1(y)}`, "", "#8d95a6", 2.2, a.on);
        solid(g, "M-6 1H6L4.6 -4H-4.6Z", "#5a5f73", 1, 0.9);
      }, { on: 0, tight: 0, pinned: true });
    yield slide(r, m, "x", w.x + (w.wide + 32) * d, 900, glide);
    faceTo(r, m, { oL: 1.2, oR: 1.2, b: 0 });
    c.on = 1;
    for (let i = 0; i < 3; i++) {
      m.shake = 2;
      c.tight = 0.6;
      yield slide(r, m, "x", m.x + 5 * d, 140);
      S.pat();
      yield slide(r, m, "x", m.x - 3 * d, 160);
    }
    c.tight = 1;
    slide(r, m, "x", m.x + 34 * d, 300);
    arc(r, c, c.x + 26 * d, r.base + 6, 30, 300);
    S.pat();
    // Glug.
    slide(r, w, "full", 0, 1700, inn);
    slide(r, q, "x", w.x + 20 * d, 1500);
    for (let i = 0; i < 6; i++) {
      r.fx("bubble", off(r, w, (w.wide - 10) * d, 4, { vx: rnd(-10, 10), vy: -26, sway: 5, s: 0.8, life: 0.8 }));
      r.kick({ ear: i % 2 ? 5 : -5 });
      yield r.w8(260);
    }
    r.to({ gy: 6, gx: 6 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(700);
    // Fine. It crosses it all the same, with dignity.
    r.to({ sy: 1.08, gy: 0, oL: 0.6, oR: 0.6, brow: 0.3 });
    yield r.w8(350);
    yield go(r, w.x + 74 * d, { v: 52, rate: 7, lean: 2, sy: 1.08 });
    faceTo(r, m, { oL: 0.8, oR: 0.8, brow: 0 });
    m.d = -d;
    m.joy = true;
    yield r.w8(500);
    // It has earned half of it.
    yield go(r, p.x - 48 * d, { v: 80, rate: 10, lean: 4 });
    q.leave(r);
    slide(r, m, "x", p.x + 34 * d, 700);
    r.to({ brow: 0 });
    yield* nibbles(r, d, p, 2);
    glad(r, { gx: 4 * d });
    r.fx("heart", off(r, m, 0, 40, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(800);
    c.leave(r);
  },
};
CLIPS.rubicon = function* (r) {
  const d = yield* stage(r, 420),
    w = put(r, r.m.x + 176 * d, r.base, [84, 4, 84, 46], drawStream, { wide: 54, full: 1, kx: 0.1 }),
    p = pizza(r, w.x + 178 * d);
  wets(r, w);
  slide(r, w, "kx", 1, 420, spring2);
  grows(r, p);
  r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
  yield r.w8(700);
  // There it is. All of that could be its own.
  r.fx("heart", off(r, p, 0, 34, { vy: -22, sway: 5, s: 0.9, life: 1.2 }));
  yield go(r, w.x - 92 * d, { v: 70, rate: 9, lean: 5 });
  r.to({ gx: 5 * d, gy: 6, b: 7 * d, oL: 0.9, oR: 0.9 });
  yield r.w8(450);
  // One foot. And back. If it goes, there is no way back.
  for (let i = 0; i < 2; i++) {
    r.to({ [d > 0 ? "rx" : "lx"]: 22 * d, [d > 0 ? "ry" : "ly"]: -5, b: -6 * d, oL: 0.6, oR: 0.6 });
    yield r.w8(330);
    r.kick({ sy: 3, ear: 9 });
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: -3 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(300);
  }
  // This is not for mortals to decide.
  r.to({ b: 0, gx: 0, gy: -7, oL: 0.9, oR: 0.9 });
  yield r.w8(450);
  const q = die(r, ...tipOf(r));
  r.to({ ex: 4 * d, ey: -16, ax: 0, ay: 0, ear: 1.4, gy: -4, sy: 1.04 }, 1.3);
  slide(r, q, "k", 1, 260, spring2);
  q.move = (a) => {
    const [x, y] = tipOf(r);
    a.x = x;
    a.y = y + 12;
  };
  yield r.w8(400);
  for (let i = 0; i < 6; i++) {
    r.kick({ ex: i % 2 ? 90 : -90, b: i % 2 ? 24 : -24 });
    q.rot = i % 2 ? 9 : -9;
    S.pat();
    yield r.w8(95);
  }
  q.rot = 0;
  r.to({ b: -9 * d, sy: 0.94, oL: 0, oR: 0 });
  yield r.w8(220);
  q.move = null;
  r.to({ b: 9 * d, sy: 1.05, oL: 1.2, oR: 1.2, gx: 7 * d, gy: 0, ex: 14 * d, ey: 6 }, 1.6);
  r.later(400, () => r.to({ ex: 0, ey: 0, b: 0, ear: 0.9 }));
  yield* ends(r, "rubicon", d, w, q, p);
  if (!p.gone) p.leave(r);
  slide(r, w, "kx", 0.05, 260);
  w.leave(r);
  rest(r);
};

// ---- lunch with the senate ----

// Members of the senate are made of better paper. fork: how much of it one sees. bow: how polite it is.
function drawSenator(g, a) {
  g.turn(waddle(a, 7) + a.bow * 34, 0, 0);
  g.move(0, -bounces(a, 4));
  if (a.fork > 0.02) {
    g.save();
    g.move(-11 + a.fork * 24, -13 - a.fork * 12);
    g.turn(-28 + a.fork * (22 + a.aim), 0, 0);
    g.path("M0 12V-9M-3.6 -17V-12Q-3.6 -8 0 -8Q3.6 -8 3.6 -12V-17M0 -17V-9", "", "#5a617a", 3.4, 1);
    g.path("M0 12V-9M-3.6 -17V-12Q-3.6 -8 0 -8Q3.6 -8 3.6 -12V-17M0 -17V-9", "", "#dfe4ee", 1.7, 1);
    g.restore();
  }
  solid(g, "M-13 0L-12 -30H4L13 -21L13.6 0Z", WH, 2.6, 0.9);
  g.path("M4 -30L6 -22L13 -21Z", FO, "", 0, 1);
  solid(g, "M-13.4 0L-12.8 -9Q-5 -6 1 -4Q8 -3 13.4 -3.4L13.8 0Z", "#fbfaf7", 0.8, 0.8);
  g.path("M-12.8 -9.6Q-5 -6.4 1 -4.4Q8 -3.2 13.6 -3.8", "", a.border || "#c2485a", 2.4, 1);
  peep(g, [[-3.6 + a.hx * 0.6, -16 + a.hy * 0.4], [5 + a.hx * 0.6, -16 + a.hy * 0.4]], 1.7, 2.7, { lid: a.lid * (a.sly ? 0.55 : 1), joy: a.joy });
  // What is left of the hair, round a head with corners.
  g.path("M-12.6 -25Q-15 -29 -11 -31M-12.4 -20Q-16 -22 -13.4 -26M5 -30.6Q8 -33 10 -29", "", "#c3c7d6", 3, 1);
  if (a.leaf) g.path("M-3 -31Q2 -39 8 -35Q5 -29 -3 -31Z", "#7fb24f", "#4d7a34", 1.2, 1);
}
const senator = (r, x, more) => beast(r, x, r.base, [28, 6, 34, 52], drawSenator, Object.assign({ fork: 0, bow: 0, aim: 0, sly: false, leaf: false, stride: 24, tempo: 2.3, small: true, sits: 99, flees: 170, legs: 270 }, more));
// left: how much of it there is. toss: it flies about in there.
function drawSalad(g, a) {
  const n = a.left,
    H = 20 * n;
  if (n > 0.04)
    for (let i = 0; i < 11; i++) {
      const p = (i + 0.5) / 11,
        up = Math.sin(a.age * 11 + i * 2.1) * 9 * a.toss,
        x = mix(-31, 31, p),
        y = -29 - H * Math.sin(p * Math.PI) * (0.55 + 0.45 * ((i * 7) % 3) * 0.5) - Math.max(0, up);
      g.save();
      g.move(x, y);
      g.turn((p - 0.5) * 90 + ((i * 53) % 40) - 20 + up * 3, 0, 0);
      if (i % 4 === 3) solid(g, "M-5 -5H5V5H-5Z", "#e0a95c", 1.4, 0.9);
      else {
        solid(g, "M0 10C-12 6 -11 -5 -6 -8Q-3 -13 1 -11Q8 -12 9 -4Q13 4 0 10Z", i % 2 ? "#8fc05a" : "#6fa844", 1.6, 0.9);
        g.path("M0 8Q1 0 1 -7", "", "#d5ecb0", 1.3, 0.9);
      }
      g.restore();
    }
  // Flakes of something that has been in a cellar for two years.
  if (n > 0.3) g.path(`M-18 ${f1(-30 - H * 0.7)}l5 -2M-4 ${f1(-31 - H)}l6 1M12 ${f1(-30 - H * 0.8)}l5 2`, "", "#fff3c4", 2.6, 1);
  solid(g, "M-37 -28H37Q35 -8 17 -4H-17Q-35 -8 -37 -28Z", "#c98a55", 4, 0.9);
  g.path("M-33 -21H33M-29 -14H29", "", "#a5683a", 1.4, 0.7);
  solid(g, "M-15 -5H15L18 0H-18Z", "#a5683a", 1.4, 0.9);
}
ENDS.salad = {
  // All at once, and all of them into the bowl.
  *forks(r, d, b, all) {
    r.squeeze = true;
    r.to({ sy: 0.82, ear: -0.4, b: -8 * d, oL: 1.2, oR: 1.2 });
    yield* tremble(r, 4);
    for (const s of all) s.sqV = 3;
    yield r.w8(700);
    // Munch.
    all.forEach((s, i) => slide(r, s, "x", b.x + (i - 1) * 27 + 34 * d, 300));
    yield r.w8(320);
    for (let i = 0; i < 9; i++) {
      const s = all[i % all.length];
      s.aim = s.aim ? 0 : 60;
      s.bow = s.bow ? 0 : 0.5;
      b.shake = 2;
      b.toss = 0.4;
      b.left = Math.max(0, 1 - (i + 1) / 9);
      S.crush();
      r.burst("crumb", 3, () => off(r, b, rnd(-24, 24), 34, { vx: rnd(-90, 90), vy: rnd(-160, -60), g: 520, col: pick(["#8fc05a", "#e0a95c"]), s: rnd(0.8, 1.2), life: 0.6 }));
      if (i === 3) {
        // It has one look between its lids. Nothing has happened to it.
        r.squeeze = false;
        r.to({ oL: 0.2, oR: 0.9, sy: 0.9, gx: 6 * d });
      }
      if (i === 6) r.to({ oL: 1.3, oR: 1.3, sy: 1, ear: 0.8, b: 0, gy: 4 });
      yield r.w8(170);
    }
    b.toss = 0;
    for (const s of all) {
      s.aim = s.bow = 0;
      s.joy = true;
      slide(r, s, "fork", 0, 260);
    }
    // One of them belches. It is the oldest one.
    r.fx("bubble", off(r, all[1], 8 * all[1].d, 26, { vx: 10, vy: -26, sway: 4, s: 1, life: 1 }));
    S.pat();
    yield r.w8(600);
    r.to({ gx: 5 * d, gy: 5, oL: 1, oR: 1, c: 0.6, ear: 0.2 });
    yield r.w8(700);
    // One leaf has been left for Caesar.
    const l = all[0];
    l.leaf = true;
    yield slide(r, l, "x", r.m.x + 52 * d, 500);
    l.d = -d;
    yield slide(r, l, "bow", 0.6, 200);
    yield r.w8(300);
    l.leaf = false;
    r.fx("crumb", { x: 60 + 34 * d, y: 60, vx: -60 * d, vy: -90, g: 400, col: "#7fb24f", s: 1.6, life: 0.5 });
    r.to({ oL: 0.5, oR: 0.5, gy: 0, c: 0 });
    slide(r, l, "bow", 0, 200);
    yield r.w8(400);
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: 2 });
      yield r.w8(150);
    }
    r.to({ gx: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(500);
  },
  // The smallest one, too?
  *tu(r, d, b, all) {
    const s = all[2];
    slide(r, s, "k", 0.66, 10);
    for (const o of all.slice(0, 2)) slide(r, o, "x", o.x + 26 * d, 500);
    yield slide(r, s, "x", r.m.x + 58 * d, 700);
    r.to({ gx: 6 * d, gy: 5, oL: 1.4, oR: 1.4, ear: 0.9 });
    yield r.w8(700);
    // Its corner on its heart.
    r.to({ ex: -34, ey: 60, ear: 0.6, oL: 0.8, oR: 0.8, c: 0.7, brow: -0.6, gy: 4 });
    yield r.w8(700);
    s.sly = false;
    s.fork = 0.6;
    yield r.w8(400);
    // Then there is nothing left but to die, and it does that well.
    r.to({ ex: -10, ey: -10, ear: 1.3, gx: -6 * d, gy: -7, b: -9 * d });
    yield r.w8(420);
    r.to({ ex: -36, ey: 50, gx: 6 * d, b: 9 * d, sy: 0.92 });
    yield r.w8(420);
    r.to({ ex: 0, ey: 0, b: -4 * d, gx: 0, gy: -6, oL: 0.4, oR: 0.4 });
    yield go(r, r.m.x - 24 * d, { v: 34, rate: 4, lean: -8 });
    yield r.tw("spin", -88 * d, 620, inn);
    S.land(0.6);
    r.kick({ sy: -3 });
    r.to({ oL: 0, oR: 0, c: 0.5, ear: 0 });
    r.fx("dust", { x: 30, y: 108, vx: -30, vy: -14, s: 1, life: 0.5 });
    r.fx("dust", { x: 90, y: 108, vx: 30, vy: -14, s: 1, life: 0.5 });
    yield r.w8(700);
    // A leaf falls. It has been waiting for that.
    r.fx("petal2", { x: 60 + 10 * d, y: 0, vy: 40, sway: 14, vr: 90, col: "#e8c04a", s: 1.2, life: 1.6 });
    for (const o of all) slide(r, o, "fork", 0, 300);
    yield r.w8(500);
    all.forEach((o, i) => {
      o.d = -d;
      slide(r, o, "x", r.m.x + (62 + i * 30) * d, 700);
    });
    yield r.w8(900);
    r.fx("drop", off(r, s, 6 * s.d, 12, { vy: 10, g: 200, s: 0.7, life: 0.6 }));
    for (const o of all) o.shake = 2;
    yield r.w8(500);
    // One eye. Are they sorry?
    r.to({ oL: d > 0 ? 0.8 : 0, oR: d > 0 ? 0 : 0.8, gx: 5 });
    yield r.w8(600);
    r.to({ oL: 0, oR: 0 });
    yield r.w8(300);
    // They bring it the whole bowl.
    slide(r, all[0], "x", b.x + 20 * d, 500);
    slide(r, all[1], "x", b.x + 44 * d, 500);
    yield r.w8(500);
    for (const o of all.slice(0, 2)) o.d = -d;
    slide(r, all[0], "x", r.m.x + 86 * d, 900);
    slide(r, all[1], "x", r.m.x + 112 * d, 900);
    yield slide(r, b, "x", r.m.x + 64 * d + 4 * d, 900);
    yield r.w8(200);
    // It recovers. It is a miracle.
    r.to({ oL: 1.3, oR: 1.3, c: 0, ear: 0.9 });
    yield r.tw("spin", 0, 320, spring2);
    glad(r, { gx: 5 * d });
    yield r.w8(300);
    for (let i = 0; i < 6; i++) {
      r.to({ b: i % 2 ? 0 : 12 * d, gy: i % 2 ? 0 : 5 }, 1.5);
      b.left = 1 - (i + 1) / 7;
      b.shake = 2;
      S.crush();
      r.burst("crumb", 3, () => off(r, b, rnd(-20, 20), 34, { vx: rnd(-80, 80), vy: rnd(-140, -60), g: 520, col: pick(["#8fc05a", "#e0a95c"]), s: 1, life: 0.6 }));
      yield r.w8(150);
    }
    r.to({ b: 0, gy: 0, oL: 0.05, oR: 1.1, c: -0.4 });
    yield r.w8(700);
  },
  // There is enough of it, if one asks.
  *shares(r, d, b, all) {
    r.to({ gx: 6 * d, oL: 0.8, oR: 0.8, brow: 0 });
    yield r.w8(500);
    // It has a fork, too. It is larger.
    const f = put(r, r.m.x + 30 * d, r.fl + 40, [12, 40, 12, 60], (g) => {
      const p = "M0 34V-14M-9 -34V-22Q-9 -13 0 -13Q9 -13 9 -22V-34M0 -34V-14";
      g.path(p, "", "#8f6a22", 6.6, 1);
      g.path(p, "", "#f0c04a", 3.6, 1);
    }, { k: 0.1, d, rot: -8 * d });
    f.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = x - 2 * d;
      a.y = y;
    };
    r.to({ ex: 8 * d, ey: -8, ear: 1.3, oL: 1, oR: 1 });
    yield slide(r, f, "k", 1, 280, spring2);
    all.forEach((s) => {
      startles(s);
      slide(r, s, "x", s.x + 16 * d, 200);
    });
    yield r.w8(600);
    // And then it tosses the salad.
    r.to({ b: 12 * d, ex: 34 * d, ey: 22 });
    yield r.w8(250);
    for (let i = 0; i < 6; i++) {
      r.kick({ ex: i % 2 ? 110 : -110, b: i % 2 ? 30 : -30 });
      b.toss = 1;
      b.sqV = 1.4;
      S.crush();
      r.burst("crumb", 2, () => off(r, b, rnd(-24, 24), 46, { vx: rnd(-60, 60), vy: rnd(-190, -90), g: 520, col: pick(["#8fc05a", "#6fa844", "#e0a95c"]), s: rnd(1, 1.6), life: 0.8 }));
      yield r.w8(170);
    }
    b.toss = 0;
    r.to({ b: 0, ex: 6 * d, ey: -6 });
    yield r.w8(200);
    // Everybody gets some, in good order.
    for (const s of all) {
      s.sly = false;
      const l = put(r, b.x, r.base + 44, [12, 12, 12, 12], (g) => solid(g, "M0 10C-12 6 -11 -5 -6 -8Q-3 -13 1 -11Q8 -12 9 -4Q13 4 0 10Z", "#8fc05a", 1.6, 0.9), { vr: 500 });
      b.left -= 0.2;
      r.kick({ ex: 90 * d });
      yield arc(r, l, s.x, r.base + 36, 40, 300);
      l.gone = true;
      s.joy = true;
      s.sqV = 2.4;
      s.leaf = true;
      S.pat();
      r.later(700, () => {
        s.leaf = false;
        r.fx("heart", off(r, s, 0, 44, { vy: -22, sway: 5, s: 0.8, life: 1.2 }));
      });
      yield r.w8(90);
    }
    f.move = null;
    f.leave(r);
    // Snow, from a cellar. A mouse knows about such things.
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, joy: true, wears: (g) => { g.move(-1, -11); g.size(0.36, 0.36); drawHat(g, "toque", 0); } });
    yield slide(r, m, "x", all[2].x + 40 * d, 900, glide);
    for (let i = 0; i < 7; i++) {
      m.sqV = 1.4;
      r.burst("crumb", 3, () => ({ x: 60 + rnd(10, 150) * d, y: rnd(-20, 10), vx: rnd(-10, 10), vy: rnd(50, 100), g: 60, col: "#fff3c4", s: rnd(0.9, 1.4), life: 0.9 }));
      if (i % 2) S.pat();
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0 });
    glad(r, { gx: 4 * d, bl: 0.4 });
    for (let i = 0; i < 5; i++) {
      b.left = Math.max(0, b.left - 0.1);
      for (const s of all) s.sqV = i % 2 ? 1.6 : -1.6;
      r.kick({ sy: 2 });
      S.crush();
      yield r.w8(170);
    }
    yield r.w8(600);
    m.goesOff(d, 230);
  },
};
CLIPS.salad = function* (r) {
  const d = yield* stage(r, 400),
    b = put(r, r.m.x + 74 * d, r.base, [42, 4, 42, 62], drawSalad, { left: 1, toss: 0 });
  grows(r, b);
  r.to({ gx: 6 * d, gy: 4, oL: 1.3, oR: 1.3, ear: 1 });
  r.burst("twinkle", 4, () => off(r, b, rnd(-26, 26), rnd(20, 56), { vy: -8, s: rnd(0.7, 1), life: 0.8 }));
  yield r.w8(600);
  glad(r, { gx: 5 * d });
  r.fx("heart", off(r, b, 0, 62, { vy: -24, sway: 5, s: 1, life: 1.2 }));
  yield r.w8(500);
  // Visitors. How nice.
  const all = [0, 1, 2].map((i) => senator(r, edgeOf(r, d) + i * 44 * d, { d: -d, border: ["#c2485a", "#7d3f94", "#3f74ad"][i] }));
  all.forEach((s, i) => r.later(i * 160, () => slide(r, s, "x", r.m.x + (156 + i * 42) * d, clamp(Math.abs(s.x - r.m.x) * 4, 1300, 2700), glide)));
  r.to({ gx: 7 * d, gy: 0, oL: 1, oR: 1, c: 0 });
  yield* until(r, () => Math.abs(all[2].x - r.m.x - 240 * d) < 4, 3400);
  for (const s of all) {
    slide(r, s, "bow", 1, 200).then(() => slide(r, s, "bow", 0, 260));
    S.pat();
    yield r.w8(230);
  }
  yield* nods(r, 1);
  yield r.w8(250);
  // It looks away. Something flashes. It looks again.
  for (let i = 0; i < 2; i++) {
    r.to({ gx: i ? 0 : -6 * d, gy: i ? 5 : 0, oL: 0.9, oR: 0.9, brow: 0 });
    yield r.w8(260);
    all.forEach((s, k) => {
      s.sly = true;
      slide(r, s, "fork", 0.55, 220);
      slide(r, s, "x", s.x - 13 * d, 300);
      r.fx("twinkle", off(r, s, 0, 48, { vy: -4, s: 0.7 + k * 0.1, life: 0.4 }));
    });
    yield r.w8(520);
    r.kick({ ear: 7 });
    r.to({ gx: 7 * d, gy: 0, oL: 0.7, oR: 1.2, brow: i ? 0.5 : 0 }, 1.6);
    for (const s of all) {
      s.fork = 0;
      s.sly = false;
      s.hy = -3;
    }
    yield r.w8(480);
  }
  // Fine. Then not in secret.
  for (const s of all) {
    s.sly = true;
    slide(r, s, "fork", 1, 160, spring2);
    S.pat();
    yield r.w8(110);
  }
  startled(r, { gx: 7 * d });
  yield r.w8(420);
  yield* ends(r, "salad", d, b, all);
  for (const s of all) if (!s.gone && !s.leaving) s.leave(r);
  b.leave(r);
  rest(r);
};

// ---- what is in the carpet ----

// It lies from its own place towards d, as long as len. rolled: 1 all of it. inside: how much there is in it. tail: what looks out.
const CARPET = 210;
function rollAt(a) {
  const R = 7 + (13 + a.inside * 8) * Math.sqrt(a.rolled);
  return [(1 - a.rolled) * a.len, R];
}
function drawCarpet(g, a) {
  const [L, R] = rollAt(a),
    q = Math.sin(a.age * 9) * 1.6 * (a.waves || 0);
  if (L > 2) {
    solid(g, `M-3 0V-5Q${f1(L * 0.3)} ${f1(-5 - q)} ${f1(L * 0.6)} ${f1(-5 + q)}T${f1(L + 2)} -5V0Z`, "#c2485a", 1.2, 0.9);
    let d = "";
    for (let x = 8; x < L; x += 15) d += `M${f1(x)} -2.6h7`;
    g.path(d, "", "#f0c04a", 1.8, 1);
    g.path("M-3 -1l-6 1M-3 -3l-6 0M-3 -4.6l-6 -1.4", "", "#f0c04a", 1.4, 1);
  }
  if (a.rolled < 0.02) {
    g.path(`M${f1(L + 2)} -1l6 1M${f1(L + 2)} -3l6 0M${f1(L + 2)} -4.6l6 -1.4`, "", "#f0c04a", 1.4, 1);
    return;
  }
  g.save();
  g.move(L, -R);
  g.turn((L / R) * 57.3 + (a.spins || 0), 0, 0);
  knob(g, 0, 0, R, R, "#c2485a", 3.4, 0.9);
  let d = "";
  for (let i = 0; i <= 30; i++) {
    const p = i / 30,
      w = p * 12.6 * Math.max(0.5, a.rolled);
    d += `${i ? "L" : "M"}${f1(Math.cos(w) * (3 + (R - 6) * p))} ${f1(Math.sin(w) * (3 + (R - 6) * p))}`;
  }
  g.path(d, "", "#f0c04a", 1.7, 0.95);
  g.path(d, "", "#8f2c3c", 0.7, 0.6);
  // Something in there has a tail.
  if (a.tail > 0.05) g.path(`M0 0Q${f1(12 * a.tail)} ${f1(-18 * a.tail)} ${f1(10 * a.tail + Math.sin(a.age * 5) * 5)} ${f1(-34 * a.tail)}`, "", "#6b4a34", 6.4, 1), g.path(`M0 0Q${f1(12 * a.tail)} ${f1(-18 * a.tail)} ${f1(10 * a.tail + Math.sin(a.age * 5) * 5)} ${f1(-34 * a.tail)}`, "", "#d08a4e", 4.2, 1);
  // Or somebody looks out of it.
  if (a.peeps > 0.05) {
    g.turn(-(L / R) * 57.3 - (a.spins || 0), 0, 0);
    for (const u of [-4.6, 4.6]) g.oval(u, 0, 3.4 * a.peeps, 4.4 * a.peeps, WH, "", 0, 1), g.oval(u + 0.8, 0.4, 1.7 * a.peeps, 2.4 * a.peeps, INK, "", 0, 1);
  }
  g.restore();
}
// Black hair, cut with a ruler, and a band of gold with a small snake on it.
function drawBob(g) {
  solid(g, "M-15 14C-20 -2 -16 -16 1 -16C18 -16 22 -2 17 14H9Q12 2 10 -4Q1 -1 -8 -4Q-10 2 -7 14Z", "#2b2838", 2.4, 0.9);
  g.path("M-12 10Q-14 0 -10 -7M13 10Q16 0 12 -7M-4 -12Q2 -14 7 -12", "", "#5a5672", 1.2, 0.9);
  g.path("M-14 -5Q1 -1.4 16 -5", "", "#a9782a", 4, 1);
  g.path("M-14 -5Q1 -1.4 16 -5", "", "#ffd84d", 2.4, 1);
  g.path("M1 -4Q-2 -9 2 -11Q5 -12 4 -14", "", "#a9782a", 3.4, 1);
  g.path("M1 -4Q-2 -9 2 -11Q5 -12 4 -14", "", "#ffd84d", 1.9, 1);
}
// It is large, it is made of feathers, and it makes wind. beat: where it is.
function drawFan(g, a) {
  g.turn(a.beat, 0, 0);
  tube(g, "M0 26V-22", 3, WOOD2, 0.8);
  for (let i = -3; i <= 3; i++) {
    g.save();
    g.move(0, -20);
    g.turn(i * 21 + a.beat * 0.2 * Math.abs(i), 0, 0);
    solid(g, "M-4.6 0C-9 -18 -8 -34 0 -38C8 -34 9 -18 4.6 0Z", i % 2 ? "#4fb3a5" : "#7fd0c0", 1.8, 0.9);
    g.oval(0, -29, 3.2, 4.2, "#ffd84d", "#3f66b8", 1.4, 1);
    g.restore();
  }
  knob(g, 0, -20, 5.4, 5.4, "#f0c04a", 1.6, 0.9);
}
const queen = (r, x, more) => cat(r, x, r.base, Object.assign({ onHead: (g) => { g.move(2, 1); g.size(0.94, 0.94); drawBob(g); }, flees: 90 }, more));
function* unrolls(r, c, ms) {
  c.tail = 0;
  slide(r, c, "inside", 0, ms * 0.9, inn);
  yield slide(r, c, "rolled", 0, ms, glide);
  S.pat();
}
ENDS.carpet = {
  // Oh.
  *queen(r, d, c, two) {
    const k = queen(r, c.x - 20 * d, { d: -d, k: 0.1, sits: 0, sees: [c.x, 90] });
    k.move = (a) => {
      const [L, R] = rollAt(c);
      a.x = c.x + (L - 6) * c.d;
      a.y = r.base + Math.max(0, R - 14);
    };
    slide(r, k, "k", 0.55, 300);
    yield* unrolls(r, c, 1000);
    k.move = null;
    slide(r, k, "y", r.base + 4, 160);
    slide(r, k, "k", 1, 300, spring2);
    r.burst("twinkle", 6, () => off(r, k, rnd(-34, 34), rnd(20, 80), { vy: -10, s: rnd(0.8, 1.3), life: 0.9 }));
    r.to({ oL: 1.5, oR: 1.5, gx: 6 * d, ear: 1.2, sy: 1.05 });
    r.kick({ ear: 10 });
    yield r.w8(500);
    // She has not been rolled about. It was an entrance.
    for (let i = 0; i < 2; i++) {
      k.blinks = 0;
      yield r.w8(230);
    }
    r.tw("loves", 1, 260);
    r.to({ bl: 0.9, c: 0.6 });
    for (let i = 0; i < 4; i++) {
      r.fx("heart", { x: 60 + rnd(-24, 24), y: 26, vx: rnd(-8, 8), vy: -28, sway: 6, s: rnd(0.8, 1.2), life: 1.4 });
      r.kick({ sy: 1.4 });
      yield r.w8(230);
    }
    yield go(r, k.x - 78 * d, { v: 50, rate: 7, lean: 3, sy: 1.04 });
    // All that it has. One can see that it does not even think about it.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 18, b: 9 * d, gx: 5 * d, gy: 1 });
    const h = hatFrom(r, "laurel", 9000);
    yield arc(r, h, k.x + 9 * k.f, k.y + 77, 26, 460);
    S.pat();
    h.move = (a) => {
      const [x, y] = headOf(k);
      a.x = k.x + (x - 1) * k.f;
      a.y = k.y + y + 11 - 2 * (1 - k.sq);
      a.rot = k.lean * k.f * 0.4;
      a.gone = k.gone;
    };
    k.joy = true;
    k.sqV = 1.6;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(600);
    // One more thing. It is warm here.
    k.sees = [r.m.x, r.fl + 160];
    k.joy = false;
    yield r.w8(400);
    const f = put(r, r.m.x + 40 * d, r.fl + 44, [40, 30, 40, 70], drawFan, { k: 0.1, beat: 0, d });
    f.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = d > 0 ? x : r.m.x + r.v.ax * 0.7 - 20;
      a.y = d > 0 ? y : r.fl + 74 - r.v.ay * 0.5;
    };
    grows(r, f, 260);
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 8 });
    yield r.w8(260);
    k.joy = true;
    for (let i = 0; i < 9; i++) {
      slide(r, f, "beat", i % 2 ? -12 : 26, 250);
      r.to({ b: (i % 2 ? 0 : 8) * d });
      if (!(i % 2)) for (let q = 0; q < 2; q++) r.fx("dash", off(r, f, 26 * d, 6 + q * 18, { vx: 120 * d, vy: 0, s: 0.9, life: 0.3 }));
      k.earV = i % 2 ? 60 : -90;
      if (i === 5) r.fx("heart", off(r, k, 0, 104, { vy: -24, sway: 5, s: 1, life: 1.3 }));
      yield r.w8(270);
    }
    f.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 4 * d });
    r.tw("loves", 0, 300);
    yield r.w8(400);
    h.move = null;
    h.leave(r);
    r.hat.back = Clock.now + 60;
    yield r.w8(320);
  },
  // And who is in there now?
  *rolled2(r, d, c, two) {
    yield* unrolls(r, c, 900);
    r.to({ gx: 6 * d, gy: 4, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    r.fx("dust", off(r, c, 100 * c.d, 6, { vx: 10, vy: -14, s: 1, life: 0.7 }));
    r.to({ oL: 0.6, oR: 1.2, b: 8 * d });
    yield r.w8(500);
    // Nothing. It walks along it, to make sure.
    const X = c.x + (c.len * 0.5) * c.d;
    yield go(r, X, { v: 62, rate: 8, lean: 4, gy: 5 });
    r.to({ gx: 0, gy: 6, b: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(350);
    two.forEach((m, i) => slide(r, m, "x", c.x + (c.len + 14 - i * 26) * c.d, 620));
    yield r.w8(650);
    // From the far end, quietly.
    // (It looks the same from both ends: only the end that it lies on is another one.)
    c.x = c.seenX = c.x + c.len * c.d;
    c.d = c.f = -c.d;
    slide(r, c, "inside", 0.3, 400);
    slide(r, c, "rolled", 0.42, 620, inn);
    r.to({ gy: 0, gx: -5 * c.d });
    yield r.w8(400);
    startled(r, { gx: 0 });
    yield r.w8(150);
    c.inside = 1;
    yield* slipsIn(r, c.x + rollAt(c)[0] * c.d, 14, 240);
    slide(r, c, "rolled", 1, 420, out);
    c.peeps = 0.01;
    yield r.w8(440);
    slide(r, c, "peeps", 1, 200);
    S.pat();
    const out3 = roomAt(r, d) > 160 ? d : -d,
      away = clamp(c.x + 150 * out3, 60, r.U - 60);
    // Round to the other end.
    two.forEach((m, i) => {
      const to = c.x - (42 + i * 26) * out3;
      m.d = Math.sign(to - m.x) || out3;
      slide(r, m, "x", to, 400);
    });
    yield r.w8(420);
    for (const m of two) m.d = out3;
    yield r.w8(80);
    // They have come to fetch a carpet, and that is what they do.
    const x0 = c.x;
    const rolls = (to, ms, e2) => {
      const from = c.x,
        s0 = c.spins || 0;
      return r.fn("path", ms, (p) => {
        c.x = mix(from, to, p);
        c.spins = s0 + ((c.x - from) / 27) * 57.3 * c.d;
        r.m.x = c.x;
        two.forEach((m, i) => { m.x = c.x - (42 + i * 26) * out3; });
      }, e2);
    };
    yield rolls(away, 1500, glide);
    r.burst("dash", 3, (i) => off(r, c, -30 * out3, 10 + i * 12, { vx: -60 * out3, vy: 0, s: 0.8, life: 0.3 }));
    yield r.w8(300);
    // No. Too heavy. It is left where it is.
    for (const m of two) m.shake = 3;
    r.burst("steam", 2, (i) => off(r, two[i], 0, 34, { vy: -18, s: 0.7, life: 0.8 }));
    yield r.w8(500);
    two.forEach((m) => m.goesOff(-out3, 300));
    yield rolls(x0, 900, glide);
    // And out it comes, a little longer than it was.
    slide(r, c, "peeps", 0, 120);
    slide(r, c, "inside", 0, 260);
    slide(r, c, "rolled", 0, 700, out);
    slipsOut(r, 260);
    r.tw("dizzy", 1, 100);
    yield r.fn("path", 620, ((a, b) => (p) => { r.m.x = mix(a, b, p); r.m.y = Math.sin(p * Math.PI) * 26; r.m.spin = 720 * p * Math.sign(b - a || 1); })(r.m.x, clamp(c.x + (c.len + 40) * c.d, r.lo, r.hi)), out);
    r.m.y = 0;
    r.m.spin = 0;
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 12 : -12, t: i % 2 ? 5 : -5 });
      yield r.w8(260);
    }
    r.tw("dizzy", 0, 400);
    r.to({ b: 0, t: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(500);
  },
  // And one more. And one more. And one more.
  *ducks3(r, d, c, two) {
    const k = queen(r, c.x - 20 * d, { d: -d, k: 0.1, sits: 0, sees: [c.x, 60] });
    k.move = (a) => {
      const [L, R] = rollAt(c);
      a.x = c.x + (L - 6) * c.d;
      a.y = r.base + Math.max(0, R - 14);
    };
    slide(r, k, "k", 0.55, 300);
    slide(r, c, "inside", 0.5, 700);
    c.tail = 0;
    yield slide(r, c, "rolled", 0.34, 800, glide);
    k.move = null;
    slide(r, k, "y", r.base + 4, 160);
    slide(r, k, "k", 1, 300, spring2);
    r.to({ oL: 1.4, oR: 1.4, gx: 6 * d, ear: 1.2, bl: 0.6 });
    r.fx("heart", { x: 60, y: 24, vy: -28, sway: 6, s: 1.1, life: 1.4 });
    yield r.w8(700);
    // There is something behind her.
    const all = [];
    for (let i = 0; i < 5; i++) {
      const [L] = rollAt(c),
        q = quietly(r, 0.1, c.x + L * c.d, -d, { sees: [r.m.x, r.fl + 40], flees: 200 });
      all.push(q);
      c.shake = 3;
      c.sqV = 1;
      slide(r, c, "rolled", 0.34 * (1 - (i + 1) / 5), 260);
      slide(r, c, "inside", 0.5 * (1 - (i + 1) / 5), 260);
      slide(r, q, "k", 0.5, 200, spring2);
      arc(r, q, k.x + (i - 1) * 26 * d + 40 * d * (i > 1 ? 1 : -1) * 0.6, r.base + 5, 46, 420);
      S.pat();
      r.to({ oL: 1.3 - i * 0.1, oR: 1.3 - i * 0.1, bl: Math.max(0, 0.6 - i * 0.2) });
      r.kick({ ear: 6 });
      yield r.w8(i < 2 ? 520 : 260);
    }
    // They have an owner.
    k.sees = [all[2].x, 10];
    k.d = d;
    for (const q of all) q.beak = 1;
    yield r.w8(300);
    for (const q of all) q.beak = 0;
    yield r.w8(400);
    // Fine. It was a long way, and they are tired. All of them against her.
    k.d = -d;
    k.sees = null;
    all.forEach((q, i) => {
      q.d = i % 2 ? d : -d;
      slide(r, q, "x", k.x + [-34, -20, 0, 18, 33][i] * d, 520);
    });
    r.to({ gx: 5 * d, gy: 3, oL: 0.9, oR: 0.9 });
    yield r.w8(700);
    k.asleep = true;
    k.joy = true;
    for (const q of all) q.eyes = false;
    r.fx("z", off(r, k, 14, 84, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.4 }));
    yield r.w8(500);
    // Sh. It puts its end of the carpet over them, as far as that goes.
    yield go(r, r.m.x + 18 * d, { v: 34, rate: 5, lean: 2 });
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 30, b: 10 * d, gy: 5 });
    yield r.w8(350);
    c.waves = 1;
    S.fold();
    yield r.w8(350);
    c.waves = 0;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 4 * d, gy: 3, bl: 0.6 });
    for (let i = 0; i < 2; i++) {
      r.fx("z", off(r, all[i * 3], 0, 30, { vx: 6, vy: -18, sway: 4, s: 0.7, life: 1.3 }));
      r.fx("z", off(r, k, 14, 84, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.4 }));
      yield r.w8(750);
    }
    k.asleep = false;
  },
};
CLIPS.carpet = function* (r) {
  const d = yield* stage(r, 380),
    x1 = clamp(r.m.x + 270 * d, 50, r.U - 50),
    c = put(r, edgeOf(r, d), r.base, [CARPET + 30, 6, CARPET + 30, 100], drawCarpet, { d: -d, len: CARPET, rolled: 1, inside: 1, tail: 1, spins: 0, waves: 0, peeps: 0 }),
    two = [0, 1].map((i) => mouse(r, c.x + (44 + i * 28) * d, r.base, { d: -d, sits: 99, flees: 260 })),
    x0 = c.x;
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  // It is heavy. It is also breathing.
  yield r.fn("path2", clamp(Math.abs(x0 - x1) * 5, 1300, 2900), (p) => {
    c.x = mix(x0, x1, p);
    c.spins = ((c.x - x0) / 27) * 57.3 * -d;
    two.forEach((m, i) => { m.x = c.x + (44 + i * 28) * d; });
  }, glide);
  c.sqV = -2;
  r.burst("dust", 4, (i) => off(r, c, (i - 1.5) * 18, 3, { vx: (i - 1.5) * 40, vy: -18, s: 0.9, life: 0.5 }));
  yield r.w8(300);
  slide(r, two[0], "x", c.x - 44 * d, 460);
  yield r.w8(500);
  two[0].d = d;
  // It moves its tail. Carpets do not have one.
  r.to({ gx: 6 * d, oL: 1, oR: 1.3, b: 6 * d });
  c.shake = 2;
  yield r.w8(600);
  r.kick({ ear: 7 });
  yield* nods(r, 1);
  r.to({ b: 0, gx: 6 * d });
  // One pulls, one pushes.
  slide(r, two[0], "x", c.x + 26 * d, 400);
  yield r.w8(200);
  yield* ends(r, "carpet", d, c, two);
  for (const m of two) if (!m.gone && !m.leaving) m.leave(r);
  c.leave(r);
  rest(r);
};

// ---- the twins ----

// Two very small sheets. hue: whose diaper it is. cry: how much. hop: how high it is just now.
function drawTwin(g, a) {
  g.turn(waddle(a, 11) + (a.tilt || 0), 0, 0);
  g.move(0, -bounces(a, 5));
  solid(g, "M-11 0L-10 -23H4L11 -16L11.4 0Z", WH, 2.4, 0.9);
  g.path("M4 -23L5.6 -17L11 -16Z", FO, "", 0, 1);
  solid(g, "M-11.4 -8H11.4L10.6 0Q0 3 -11 0Z", a.hue, 1, 0.9);
  g.path("M-4 -8Q0 -4.6 5 -8", "", WH, 1.4, 0.9);
  peep(g, [[-3.4 + a.hx * 0.5, -13.4 + a.hy * 0.4], [4.6 + a.hx * 0.5, -13.4 + a.hy * 0.4]], 1.9, 2.8, { lid: a.lid * (a.cry > 0.3 ? 0 : 1), joy: a.joy && !a.cry });
  // One curl. It is the pride of the family.
  g.path("M-3 -23Q-7 -31 -1 -32Q4 -32 2 -28Q0 -26 -1 -28", "", "#5b4b40", 2, 1);
  if (a.cry > 0.05) for (const s of [-1, 1]) g.path(`M${f1(0.6 + s * 4)} -12Q${f1(0.6 + s * 12)} ${f1(-20)} ${f1(0.6 + s * (17 + Math.sin(a.age * 20) * 1.5))} ${f1(-6)}`, "", "#7fc4f0", 2.4 * a.cry, 0.9);
}
const twin = (r, x, hue, more) => beast(r, x, r.base, [24, 6, 24, 42], drawTwin, Object.assign({ hue, cry: 0, tilt: 0, stride: 20, tempo: 3, small: true, sits: 99, flees: 170, legs: 290 }, more));
const drawBrick = (g, a) => {
  solid(g, "M-12 0V-11H12V0Z", a.tone2 || "#d9a07a", 1.6, 0.9);
  g.path("M-9 -8.6H8", "", "#f3d6bf", 1.4, 0.8);
};
const brick = (r, x, y, more) => put(r, x, y, [14, 4, 14, 14], drawBrick, Object.assign({ low: 0, sides: 180 }, more));
function* hopsOver(r, t, x, high = 34, ms = 420) {
  t.d = Math.sign(x - t.x) || t.d;
  t.sqV = -2;
  yield r.w8(90);
  slide(r, t, "tilt", 0, 10);
  yield arc(r, t, x, r.base, high, ms);
  t.sqV = -2.4;
  S.pat();
}
ENDS.wolves = {
  // This is mine. That is yours. This line here is where the world ends.
  *wall3(r, d, w, [a, b]) {
    const X = r.m.x + 112 * d;
    slide(r, a, "x", X - 34 * d, 600);
    slide(r, b, "x", X + 40 * d, 600);
    yield r.w8(650);
    a.d = d;
    b.d = -d;
    const bricks = [];
    const lays = function* (n) {
      const q = brick(r, a.x, r.base + 24, { k: 0.1, tone2: n % 2 ? "#cf946d" : "#d9a07a" }).goesBehind(r, a, b);
      bricks.push(q);
      slide(r, q, "k", 1, 150, spring2);
      yield arc(r, q, X, r.base + n * 11.4, 16, 230);
      a.sqV = 2;
      S.pat();
    };
    yield* lays(0);
    r.to({ gx: 6 * d, gy: 4, oL: 1, oR: 1 });
    yield r.w8(300);
    for (let i = 0; i < 3; i++) {
      // Hop.
      const far = b.x > X === d > 0 ? -1 : 1;
      yield* hopsOver(r, b, X + 26 * far * d, 26 + bricks.length * 12);
      b.joy = true;
      a.d = Math.sign(b.x - a.x) || a.d;
      a.shake = 3;
      r.burst("steam", 2, (k) => off(r, a, (k ? 7 : -7), 30, { vx: k ? 12 : -12, vy: -26, s: 0.6, life: 0.6 }));
      r.to({ gx: clamp((b.x - r.m.x) / 14, -8, 8), oL: 1.2, oR: 1.2 });
      yield r.w8(330);
      b.joy = false;
      if (far < 0) yield* hopsOver(r, b, X + 40 * d, 26 + bricks.length * 12);
      a.d = d;
      yield* lays(bricks.length);
      if (i > 0) yield* lays(bricks.length);
      yield r.w8(160);
    }
    // This one is high. It takes a run.
    slide(r, b, "x", X + 78 * d, 400);
    r.to({ oL: 1.4, oR: 1.4, b: 5 * d });
    yield r.w8(560);
    b.d = -d;
    yield slide(r, b, "x", X + 26 * d, 260);
    yield arc(r, b, X, r.base + bricks.length * 11.4, 30, 360);
    b.sqV = -3;
    S.pat();
    // Up here one can see all of it. It is not very large.
    yield r.w8(500);
    for (const q of bricks) q.shake = 2;
    yield r.w8(380);
    S.crush();
    bricks.forEach((q, i) => Object.assign(q, { g: 900, vx: rnd(-120, 120), vy: 60 + i * 14, vr: rnd(-400, 400), bounce: 0.3 }));
    yield arc(r, b, a.x + 22 * d, r.base, 16, 380);
    b.d = -d;
    b.sqV = -3;
    // Both of them cry. It is loud.
    slide(r, a, "cry", 1, 160);
    slide(r, b, "cry", 1, 160);
    r.to({ sy: 0.9, ear: -0.4, oL: 1.3, oR: 1.3, b: -5 * d });
    r.squeeze = true;
    for (let i = 0; i < 6; i++) {
      a.shake = b.shake = 1.6;
      wetSplash(r, a.x + 10 * d, r.base + 12, 3, 0.6);
      yield r.w8(150);
    }
    r.squeeze = false;
    // It has two corners, and that is exactly as many as one needs.
    yield go(r, a.x - 40 * d, { v: 90, rate: 12, lean: 5 });
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 26, b: 9 * d, oL: 0.4, oR: 0.4, c: -0.4, gx: 5 * d, gy: 3 });
    slide(r, b, "x", a.x + 19 * d, 300);
    yield r.w8(350);
    slide(r, a, "cry", 0, 400);
    slide(r, b, "cry", 0, 400);
    yield r.w8(450);
    a.d = d;
    a.joy = b.joy = true;
    a.sqV = b.sqV = 1.6;
    r.burst("heart", 2, (i) => off(r, i ? a : b, 0, 34, { vy: -22, sway: 5, s: 0.8, life: 1.2 }));
    yield r.w8(900);
    for (const q of bricks) q.leave(r);
  },
  // Whatever it does, there are three of it.
  *mama(r, d, w, [a, b]) {
    slide(r, a, "x", r.m.x + 62 * d, 600);
    slide(r, b, "x", r.m.x + 90 * d, 600);
    r.to({ gx: 5 * d, gy: 4 });
    yield r.w8(700);
    a.d = b.d = -d;
    // Left.
    const late = (i, f) => [a, b].forEach((t, k) => r.later(140 + k * 120 + i, () => f(t, k)));
    const both = function* () {
      r.to({ b: 12, gx: 4 });
      late(0, (t) => { t.tilt = 12 * t.d; });
      yield r.w8(430);
      r.to({ b: -12, gx: -4 });
      late(0, (t) => { t.tilt = -12 * t.d; });
      yield r.w8(430);
      r.to({ b: 0, gx: 5 * d });
      late(0, (t) => { t.tilt = 0; });
      yield r.w8(420);
    };
    yield* both();
    r.to({ oL: 1.3, oR: 0.6 });
    yield r.w8(400);
    // A hop.
    r.jump(210);
    late(60, (t) => {
      t.sqV = 2;
      arc(r, t, t.x, r.base, 24, 340).then(() => { t.sqV = -2.4; });
    });
    yield r.w8(900);
    glad(r, { gx: 4 * d });
    yield r.w8(300);
    // Once round.
    r.squeeze = false;
    r.tw("turn", 2, 520, ease).then(() => { r.m.turn = 0; });
    late(0, (t) => {
      t.d = -t.d;
      r.later(180, () => { t.d = -t.d; });
    });
    yield r.w8(950);
    // In a row, there and back, with music.
    const s = roomAt(r, -d) > roomAt(r, d) * 0.6 ? -d : d;
    r.burst("note", 2, (i) => ({ x: 30 + i * 60, y: 24, vx: rnd(-10, 10), vy: -26, sway: 5, s: 1, life: 1.2 }));
    const marches = function* (way, far) {
      const x = clamp(r.m.x + far * way, r.lo, r.hi);
      a.d = b.d = way;
      slide(r, a, "x", x - 60 * way, 1300);
      slide(r, b, "x", x - 88 * way, 1380);
      yield go(r, x, { v: 105, rate: 11, lean: 3, oL: 0, oR: 0, c: -1, ear: 1 });
      yield r.w8(200);
    };
    yield* marches(s, 130);
    r.fx("note", { x: 60, y: 20, vy: -26, sway: 5, s: 1.1, life: 1.2 });
    yield* marches(-s, 110);
    // Somebody has been watching with one eye.
    w.glad = 1;
    w.joy = true;
    w.d = Math.sign(r.m.x - w.x) || w.d;
    slide(r, w, "low2", 0, 400);
    faceTo(r, w, { oL: 1, oR: 1 });
    yield r.w8(500);
    a.d = b.d = Math.sign(r.m.x - a.x) || 1;
    a.sqV = b.sqV = 3;
    a.joy = b.joy = true;
    // A kiss from the left, a kiss from the right.
    slide(r, a, "x", r.m.x - 40, 300);
    slide(r, b, "x", r.m.x + 40, 300);
    yield r.w8(330);
    a.d = 1;
    b.d = -1;
    r.to({ bl: 0.9, sy: 0.94, oL: 0, oR: 0, c: -1, gx: 0 });
    r.burst("heart", 4, (i) => ({ x: 18 + i * 28, y: 60, vy: -28, sway: 5, s: rnd(0.8, 1.2), life: 1.3 }));
    yield r.w8(1100);
    r.to({ bl: 0.4 });
  },
  // It was not built in a day. It was much faster than that.
  *built(r, d, w, [a, b]) {
    const X = r.m.x + 124 * d,
      all = [];
    r.to({ gx: 6 * d, oL: 1.2, oR: 1.2 });
    // One lays it, the other one brings it. One can hardly see them.
    const PLAN = [[-36, 0], [-12, 0], [12, 0], [36, 0], [-24, 1], [0, 1], [24, 1], [-12, 2], [12, 2], [0, 3]];
    a.legs = b.legs = 420;
    for (let i = 0; i < PLAN.length; i++) {
      const t = i % 2 ? a : b,
        [u, n] = PLAN[i],
        x = X + u * d;
      yield slide(r, t, "x", x - 18 * d * (i % 4 < 2 ? 1 : -1), 200);
      const q = brick(r, t.x, r.base + 26, { k: 0.1, tone2: ["#e8dcc8", "#d9a07a", "#efe6d4"][n % 3] }).goesBehind(r, a, b);
      all.push(q);
      slide(r, q, "k", 1, 120);
      arc(r, q, x, r.base + n * 11.4, 14, 170).then(() => { q.sqV = -1.6; });
      r.fx("dust", off(r, t, 0, 4, { vx: rnd(-50, 50), vy: -16, s: 0.8, life: 0.4 }));
      S.pat();
      r.kick({ gx: rnd(-20, 20) });
    }
    yield r.w8(250);
    // And the thing that everybody comes to see.
    const top = put(r, X, r.base + 45.6, [26, 4, 26, 30], (g) => {
      solid(g, "M-22 0V-18Q0 -24 22 -18V0Z", "#efe6d4", 2, 0.9);
      for (const u of [-14, -4.6, 4.6, 14]) g.path(`M${u - 3} 0V-8Q${u} -13 ${u + 3} -8V0Z`, "#5b4b60", "", 0, 1);
      g.path("M-22 -14Q0 -19 22 -14", "", "#c9b89a", 1.3, 0.9);
    }, { k: 0.1 });
    all.push(top);
    grows(r, top, 300);
    slide(r, a, "x", X - 27 * d, 300);
    slide(r, b, "x", X + 27 * d, 300);
    a.joy = b.joy = true;
    a.sqV = b.sqV = 3;
    yield r.w8(500);
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3, sy: 1.05, gy: -1 });
    cheers2(r, 10);
    yield r.w8(700);
    glad(r, { gx: 5 * d });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 2 });
      yield r.w8(200);
    }
    // She is proud. That can be seen at her tail.
    w.glad = 1;
    slide(r, w, "low2", 0, 300);
    slide(r, w, "x", X + 74 * d, 700);
    yield r.w8(760);
    w.d = d;
    r.to({ oL: 1.4, oR: 1.4, gx: 7 * d });
    yield r.w8(420);
    S.crush();
    all.forEach((q, i) => Object.assign(q, { g: 900, vx: -(60 + rnd(0, 150)) * d, vy: rnd(40, 190), vr: rnd(-500, 500), bounce: 0.35, low: i === all.length - 1 ? 2 : 0 }));
    r.kick({ ear: 11, sy: 3 });
    yield r.w8(700);
    w.d = -d;
    w.glad = 0;
    slide(r, w, "low2", 0.7, 400);
    // They look at each other.
    a.d = Math.sign(b.x - a.x) || 1;
    b.d = -a.d;
    a.joy = b.joy = false;
    yield r.w8(700);
    // Again! Again!
    a.joy = b.joy = true;
    for (let i = 0; i < 4; i++) {
      (i % 2 ? a : b).sqV = 3;
      const t = i % 2 ? a : b;
      arc(r, t, t.x, r.base, 18, 280);
      S.pat();
      yield r.w8(170);
    }
    r.to({ oL: 0.5, oR: 0.5, gx: 0, c: 0.4, ear: 0.4 });
    yield r.w8(700);
    glad(r);
    yield r.w8(500);
    for (const q of all) q.leave(r);
  },
};
CLIPS.wolves = function* (r) {
  const d = yield* stage(r, 350),
    w = pup(r, edgeOf(r, d), r.base, { d: -d, flees: 150 }),
    two = [0, 1].map((i) => twin(r, edgeOf(r, d) + (46 + i * 30) * d, i ? "#5f8ddb" : "#e5707f", { d: -d }));
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  const ms = clamp(Math.abs(w.x - r.m.x) * 4, 1300, 2700);
  two.forEach((t, i) => slide(r, t, "x", r.m.x + (182 + i * 30) * d, ms + 200, glide));
  yield slide(r, w, "x", r.m.x + 126 * d, ms, glide);
  faceTo(r, w, { oL: 1.2, oR: 1.2 });
  yield r.w8(400);
  // She has not slept since they are there.
  w.lid = 0;
  w.howl = 0.35;
  r.fx("z", off(r, w, 30 * w.d, 60, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.2 }));
  yield r.w8(600);
  w.howl = 0;
  // Would it, perhaps, for five minutes?
  w.d = d;
  yield r.w8(250);
  for (const [i, t] of two.entries()) {
    slide(r, t, "x", r.m.x + (72 + i * 30) * d, 420);
    t.sqV = 2;
    S.pat();
    yield r.w8(230);
  }
  r.to({ oL: 1.6, oR: 1.6, sy: 0.96, gy: 4 });
  yield slide(r, w, "x", clamp(r.m.x + 262 * d, 50, r.U - 50), 800);
  w.d = -d;
  slide(r, w, "low2", 1, 600);
  w.asleep = true;
  r.fx("z", off(r, w, 30 * w.d, 34, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.3 }));
  yield* looksAround(r, 260);
  yield* ends(r, "wolves", d, w, two);
  w.asleep = false;
  for (const t of two) t.leave(r);
  w.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- the parade ----

// It has come from very far, and it is hungry. down: its head comes to where one can look it in the eyes. chews: with its mouth full.
function drawGiraffe(g, a) {
  const C = "#f0c572",
    D = "#bd7a3a",
    K = "#6b4526",
    far = "#cb9e58",
    t = a.age,
    bob = bounces(a, 4),
    down = a.down,
    hx = mix(40, 74, down) + a.hx * 0.8,
    hy = mix(-158, -86, down) + bob - a.hy + Math.sin(t * 1.6) * 1.4,
    // The neck goes from here over there to the head.
    N = [[17, -66], [mix(23, 40, down), mix(-116, -122, down)], [hx - 3, hy + 3]],
    along = (p) => {
      const q = 1 - p;
      return [0, 1].map((i) => q * q * N[0][i] + 2 * q * p * N[1][i] + p * p * N[2][i]);
    },
    legs = [[-22, 1], [16, 3], [-17, 0], [21, 2]].map(([x, i]) => {
      const [u, v] = footAt(a.phase + i * 0.25, 22 * a.walk, 8 * a.walk);
      return [[x, -58], [x + u * 0.36 + (i < 2 ? -2.4 : 2), -29 - v * 0.4], [x + u, -5 - v], i];
    }),
    leg = ([h, k, f]) => strand([h, k, f], [14, 7.6, 5]),
    hoof = ([, , f]) => solid(g, `M${f1(f[0] - 3.4)} ${f1(f[1] - 1.6)}H${f1(f[0] + 3.4)}L${f1(f[0] + 5.2)} ${f1(f[1] + 5)}H${f1(f[0] - 4.2)}Z`, K, 0.8, 0.8);
  for (const l of legs.filter((q) => q[3] % 2)) {
    solid(g, leg(l), far, 1.4, 0.95);
    hoof(l);
  }
  const tx = -35 + a.tail[2] * 0.3;
  g.path(`M-29 -68Q-38 -54 ${f1(tx)} -42`, "", K, 2.6, 1);
  solid(g, `M${f1(tx - 1.6)} -44Q${f1(tx - 4.6)} -36 ${f1(tx)} -31Q${f1(tx + 4)} -37 ${f1(tx + 1.6)} -44Z`, K, 0.8, 0.8);
  // A mane, short, all the way up.
  {
    const p = [];
    for (let i = 0; i <= 5; i++) {
      const [x, y] = along(0.12 + i * 0.165),
        [x2, y2] = along(Math.min(1, 0.14 + i * 0.165)),
        l = Math.hypot(x2 - x, y2 - y) || 1;
      p.push([x + ((y2 - y) / l) * mix(11, 6.4, i / 5), y - ((x2 - x) / l) * mix(11, 6.4, i / 5)]);
    }
    g.path(`M${p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L")}`, "", K, 5, 1);
  }
  g.piece("M-33 -63C-34 -78 -16 -82 4 -84C20 -86 33 -78 32 -64C31 -51 18 -47 -4 -47C-22 -47 -32 -51 -33 -63Z");
  g.piece(strand([[12, -60], [(N[0][0] + N[1][0]) / 2 + 1, (N[0][1] + N[1][1]) / 2], [(N[1][0] + N[2][0]) / 2, (N[1][1] + N[2][1]) / 2], N[2]], [30, 20, 14, 11]));
  for (const l of legs.filter((q) => q[3] % 2 === 0)) g.piece(leg(l));
  g.body(C, 4, 0.95, "", 1);
  // No two of these are alike.
  const spot = (x, y, w, h, q) => {
    g.save();
    g.move(x, y);
    g.turn(q, 0, 0);
    g.path(`M${f1(-w)} ${f1(-h * 0.3)}Q${f1(-w * 0.8)} ${f1(-h)} ${f1(-w * 0.1)} ${f1(-h * 0.9)}Q${f1(w * 0.9)} ${f1(-h)} ${f1(w)} ${f1(-h * 0.1)}Q${f1(w * 0.9)} ${f1(h * 0.9)} ${f1(w * 0.2)} ${f1(h)}Q${f1(-w * 0.9)} ${f1(h * 0.9)} ${f1(-w)} ${f1(-h * 0.3)}Z`, D, "", 0, 0.95);
    g.restore();
  };
  for (const [x, y, w, h, q] of [[-23, -69, 6.4, 5.4, -14], [-8, -74, 6.6, 5, 4], [8, -73, 6.4, 5.6, -8], [-16, -57, 6.4, 5, 10], [0, -61, 6.4, 5.2, -6], [16, -58, 6, 5.4, 12], [-28, -56, 3.2, 3.6, 0], [23, -70, 4.6, 5.4, 20]]) spot(x, y, w, h, q);
  for (let i = 0; i < 5; i++) {
    const [x, y] = along(0.26 + i * 0.145),
      k = mix(5, 3, i / 4);
    spot(x + (i % 2 ? 2.6 : -2.2), y, k, k * 1.15, i * 40);
  }
  for (const l of legs.filter((q) => q[3] % 2 === 0)) {
    spot(l[0][0] * 0.55 + l[1][0] * 0.45, -45, 2.6, 3.6, 0);
    hoof(l);
  }
  g.save();
  g.move(hx, hy);
  g.turn(mix(8, 20, down) + (a.nods2 || 0), 0, 0);
  for (const s of [-1, 1]) {
    g.path(`M${-4 + s * 2.6} -8L${-5 + s * 3.4} -17`, "", K, 3, 1);
    g.oval(-5 + s * 3.4, -18, 2.6, 2.6, K, "", 0, 1);
  }
  solid(g, "M-8 -5C-16 -11 -21 -6 -20 -2C-15 0 -11 0 -7 0Z", C, 1.4, 0.9);
  g.path("M-10 -4.4Q-14 -7 -17 -4.4", "", "#d59c93", 2, 0.9);
  solid(g, "M-9 -4C-9 -11 0 -12 5 -8C12 -7 21 -3 21 3C20 9 10 9 4 7C-3 8 -9 4 -9 -4Z", C, 2.6, 0.9);
  const m = Math.sin(t * 14) * 1.6 * (a.chews || 0);
  solid(g, `M10 -4C16 -5 22 -2 22 3C21 ${f1(9 + m)} 13 ${f1(9.4 + m)} 9 7Z`, "#f8e8c6", 1.4, 0.9);
  g.path(`M12 5Q17 ${f1(6 + m)} 21 4`, "", K, 1.2, 1);
  g.oval(18.6, 0, 1, 1.2, K, "", 0, 1);
  peep(g, [[2, -3.6]], 2.4, 3, { lid: a.lid, joy: a.joy });
  if (a.lid > 0.4) g.path("M4 -6.4l3.6 -2.4M5 -4.6l4 -1", "", INK, 1.3, 1);
  if (a.mouthful) g.path(`M20 4Q27 2 30 7M20 5Q26 8 27 13`, "", "#e2b93c", 3, 1);
  g.restore();
}
const giraffe = (r, x, more) => beast(r, x, r.base, [60, 6, 110, 200], drawGiraffe, Object.assign({ down: 0, chews: 0, mouthful: false, stride: 44, sits: 99, flees: 150 }, more));
// Two poles, and somebody in front and behind. load: what is on it.
function carried2(r, x, d, load, box) {
  const two = [-1, 1].map((s) => soldier(r, x + s * 40 * d, { d, bare: true, back: true })),
    l = put(r, x, r.base + 30, box, (g, a) => {
      tube(g, "M-52 0H52", 3, WOOD2, 0.8);
      solid(g, "M-27 -1V-6H27V-1Z", "#a5683a", 1, 0.9);
      g.move(0, -6);
      load(g, a);
    }, { d, back: true });
  l.move = (a) => {
    a.x = (two[0].x + two[1].x) / 2;
    a.y = r.base + 30 + bounces(two[0], 3);
    a.rot = (bounces(two[1], 3) - bounces(two[0], 3)) * 1.2 * d;
  };
  return { two, l, all: [two[0], two[1], l] };
}
// They pass from one side to the other. each: [actor, how far behind the first one].
function parades(r, each, d, to, ms) {
  const from = each.map(([a]) => a.x);
  // Not faster than feet that small can do it.
  each.forEach(([a, late], i) => { ms = Math.max(ms, (Math.abs(to + late * d - from[i]) / 330) * 1000); });
  each.forEach(([a]) => { a.d = -d; });
  return r.fn("parades", ms, (p) => {
    each.forEach(([a, late], i) => { a.x = mix(from[i], to + late * d, p); });
  }, lin);
}
// Tab in stone. nose: how much of it there is. cloth: how much of it is covered. pillar below.
function drawBust(g, a) {
  solid(g, "M-15 0V-26H15V0Z", "#dcdfe9", 2, 0.9);
  solid(g, "M-19 0H19V-5H-19ZM-19 -26H19V-31H-19Z", "#eef0f6", 1.2, 0.9);
  g.move(0, -31);
  solid(g, "M-18 0L-17 -38H5L19 -25L20 0Z", "#eceef4", 3, 0.9);
  g.path("M5 -38L8 -26L19 -25Z", "#d3d7e4", "#a5a9bf", 1, 1);
  for (const x of [-6.6, 6.6]) g.oval(x, -20, 3, 4.6, "#c3c7d6", "#a5a9bf", 1, 1);
  g.path("M-16 -34Q-8 -42 3 -40M-12 -37l-3 -5M-7 -39l-1 -5M-1 -40l2 -5", "", "#a5a9bf", 2.4, 1);
  if (a.nose > 0.02) solid(g, `M-2 -20Q${f1(2 + 15 * a.nose)} -17 ${f1(2 + 17 * a.nose)} -10Q${f1(2 + 13 * a.nose)} -4 -2 -7Z`, "#eceef4", 1.8, 0.9);
  if (a.cloth > 0.02) {
    const q = Math.sin(a.age * 3) * 1.4;
    g.move(-60 * (1 - a.cloth), 20 * (1 - a.cloth));
    solid(g, `M-24 ${f1(4 + q)}Q-20 -44 0 -45Q22 -44 26 ${f1(4 - q)}Q18 ${f1(8 + q)} 12 3Q4 9 -3 3Q-11 9 -24 ${f1(4 + q)}Z`, "#7d3f94", 3.4, 0.9 * Math.min(1, a.cloth * 3));
    g.path("M-9 -38Q-14 -18 -11 2M8 -38Q14 -18 11 2", "", "#64307a", 1.6, 0.8);
  }
}
ENDS.triumph = {
  // From a country where the trees are higher.
  *giraffe(r, d) {
    const j = giraffe(r, edgeOf(r, d) + 60 * d, { d: -d });
    r.to({ gx: 7 * d, gy: -4, oL: 1.4, oR: 1.4, ear: 1.1 });
    yield slide(r, j, "x", r.m.x + 88 * d, clamp(Math.abs(j.x - r.m.x) * 4.4, 1500, 3000), glide);
    r.to({ gy: -7, b: -6 * d });
    yield r.w8(600);
    // It has something interesting on its head.
    j.sees = [r.m.x, r.fl + 100];
    yield slide(r, j, "down", 1, 800);
    r.to({ gy: -2, gx: 6 * d, b: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(260);
    for (let i = 0; i < 2; i++) {
      slide(r, j, "nods2", 10, 120).then(() => slide(r, j, "nods2", 0, 140));
      r.hat.vy = -50;
      yield r.w8(320);
    }
    // Leaves. Not the best ones that it has ever had.
    r.hat.kind = "";
    r.hat.at = 0;
    r.hat.back = Clock.now + 7000;
    j.mouthful = true;
    j.chews = 1;
    S.crush();
    slide(r, j, "down", 0.7, 400);
    r.to({ gx: 5 * d, gy: -6, oL: 1.6, oR: 1.6 });
    for (let i = 0; i < 5; i++) {
      r.burst("bit", 2, () => off(r, j, 82 * j.d, 100, { vx: rnd(-40, 40), vy: rnd(-60, 0), g: 420, vr: 300, col: "#f0c04a", s: rnd(0.7, 1.1), life: 0.8 }));
      if (i === 2) j.mouthful = false;
      if (i % 2) S.crush();
      yield r.w8(200);
    }
    r.to({ gy: -3, oL: 0.5, oR: 0.5, ex: -20, ey: -14, ear: 0.9 });
    yield r.w8(500);
    j.chews = 0;
    // It swallows. One can see it go down, all the way.
    for (let i = 0; i < 5; i++) {
      r.fx("bubble", off(r, j, (70 - i * 11) * j.d, 96 + 10 * Math.sin(i), { vx: 0, vy: 6, s: 0.7, life: 0.3 }));
      yield r.w8(110);
    }
    r.to({ ex: 0, ey: 0 });
    yield r.w8(200);
    // And because it has good manners: thank you.
    j.joy = true;
    yield slide(r, j, "down", 1, 420);
    r.squeeze = true;
    for (let i = 0; i < 2; i++) {
      r.kick({ b: -90 * d, sy: 2, ear: 9 });
      r.burst("drop", 3, () => ({ x: 60 + rnd(0, 26) * d, y: rnd(40, 80), vx: -40 * d, vy: -40, g: 300, s: 0.7, life: 0.5 }));
      S.pat();
      yield r.w8(260);
    }
    r.squeeze = false;
    glad(r, { bl: 0.7, gx: 4 * d });
    r.fx("heart", { x: 60, y: 24, vy: -26, sway: 5, s: 1.1, life: 1.4 });
    yield r.w8(700);
    slide(r, j, "down", 0, 600);
    // A few steps back, and then round behind it.
    yield slide(r, j, "x", clamp(r.m.x + 124 * d, 10, r.U - 10), 700);
    j.back = true;
    j.goesOff(-d, 130);
    r.to({ gx: 0, oL: 1, oR: 1, bl: 0.2 });
    yield* until(r, () => (j.x - r.m.x) * d < -90, 2600);
    r.hat.back = Clock.now;
    yield r.w8(500);
  },
  // Have those not been here before?
  *again2(r, d) {
    const hats = ["galea", "toque", "cowboy"],
      n = 3;
    r.to({ gx: 6 * d, oL: 1, oR: 1 });
    for (let k = 0; k < 3; k++) {
      const all = Array.from({ length: n - k }, (_, i) => soldier(r, edgeOf(r, d) + i * 40 * d, { d: -d, back: true, bare: k > 0, askew: k * 0.6, tilt: k > 1 ? 14 : 0 }));
      if (k)
        for (const s of all) {
          const base = s.draw;
          s.draw = (g, a, q) => {
            base(g, a, q);
            g.save();
            g.move(-3, -28 + k);
            g.size(0.5, 0.5);
            drawHat(g, hats[k], 0);
            g.restore();
            // Nobody will know them with that.
            g.path("M-2 -8.6Q-6 -11 -8 -7M2 -8.6Q6 -11 9 -7", "", "#5b4b40", 2.2, 1);
          };
        }
      const ms = clamp(r.U * 2.1, 1900, 3600) * (k > 1 ? 1.15 : 1),
        goes = parades(r, all.map((s, i) => [s, i * 40]), d, d > 0 ? -70 : r.U + 70, ms);
      let over = false;
      goes.then(() => { over = true; });
      let puffs = 0;
      while (!over) {
        const f = all[0].x;
        r.to({ gx: clamp((f - r.m.x) / 14, -8, 8), oL: k ? 0.9 - k * 0.12 : 1, oR: k ? 1.1 : 1 });
        if (k && ++puffs % 4 === 0) r.fx("drop", off(r, all[0], 0, 44, { vx: 30 * d, vy: -40, g: 300, s: 0.7, life: 0.5 }));
        if (k === 0 && puffs++ % 5 === 0) cheers2(r, 2);
        yield r.w8(110);
      }
      for (const s of all) s.gone = true;
      if (k < 2) {
        // Behind the screen somebody runs.
        r.to({ gx: 0, gy: -2, oL: 0.8, oR: 1.2 });
        for (let i = 0; i < 4; i++) {
          r.fx("dust", { x: 60 + (i - 1.5) * 60 * d, y: 108, vx: 60 * d, vy: -16, s: 0.9, life: 0.4 });
          S.pat();
          yield r.w8(110);
        }
        yield r.w8(150);
      }
    }
    // It has understood.
    r.to({ gx: 0, gy: 0, oL: 0.5, oR: 0.5 });
    yield r.w8(500);
    const last = soldier(r, edgeOf(r, -d), { d, bare: true, askew: 1.4, tilt: -10, flees: 90 });
    yield slide(r, last, "x", r.m.x - 66 * d, clamp(Math.abs(last.x - r.m.x) * 6, 1400, 2800));
    faceTo(r, last, { oL: 1, oR: 1, gy: 3 });
    for (let i = 0; i < 3; i++) {
      last.sqV = i % 2 ? 2 : -2.4;
      r.fx("puff", off(r, last, 16, 24, { vx: 16, vy: -10, s: 0.5, grow: 0.5, life: 0.6 }));
      yield r.w8(230);
    }
    slide(r, last, "y", r.base + 12, 260, inn);
    yield slide(r, last, "tilt", -88, 260, inn);
    S.pat();
    yield r.w8(400);
    // For the whole army, then.
    r.to({ [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: 26, b: -9 * d });
    const h = hatFrom(r, "laurel", 2600);
    slide(r, h, "k", 0.7, 420);
    yield arc(r, h, last.x + 2 * d, r.base + 22, 22, 420);
    S.pat();
    last.joy = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: -4 * d });
    cheers2(r, 16);
    yield r.w8(900);
    h.leave(r);
    slide(r, last, "tilt", 0, 300);
    slide(r, last, "y", r.base, 300);
    yield r.w8(320);
  },
  // Somebody has made a portrait, from hearsay.
  *bust(r, d) {
    const X = r.m.x + 120 * d,
      c = carried2(r, edgeOf(r, d) + 50 * d, d, (g, a) => { drawBust(g, a.what); }, [60, 6, 60, 110]);
    c.l.what = { nose: 1, cloth: 1, age: 0 };
    c.l.move2 = c.l.move;
    c.l.move = (a, dt) => {
      a.move2(a, dt);
      a.what.age += dt;
    };
    r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
    yield parades(r, c.all.slice(0, 2).map((s, i) => [s, (i ? 40 : -40)]), d, X, clamp(Math.abs(c.two[0].x - X) * 4, 1500, 2900));
    for (const s of c.two) s.sqV = -2;
    r.to({ gx: 6 * d, oL: 1.3, oR: 1.3, sy: 1.05 });
    yield r.w8(500);
    // Ta-daa.
    c.two[1].sqV = 3;
    S.fold();
    yield slide(r, c.l.what, "cloth", 0, 420, inn);
    r.burst("twinkle", 5, () => off(r, c.l, rnd(-24, 24), rnd(30, 90), { vy: -8, s: rnd(0.7, 1.1), life: 0.8 }));
    r.to({ oL: 1.5, oR: 1.5, gy: 0 });
    yield r.w8(700);
    // It has a look. It feels its own face. There is nothing there.
    r.to({ [d > 0 ? "ex" : "ax"]: -20 * d, [d > 0 ? "ey" : "ay"]: 50, gx: 2 * d, gy: 5, oL: 0.9, oR: 1.2, b: -4 * d });
    yield r.w8(450);
    for (let i = 0; i < 3; i++) {
      r.kick({ ex: i % 2 ? 60 : -60, ax: i % 2 ? 60 : -60 });
      yield r.w8(170);
    }
    r.to({ gx: 6 * d, gy: 0, b: 0 });
    yield r.w8(400);
    c.two.forEach((s, i) => { s.d = i ? -d : d; });
    yield r.w8(400);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 7 * d, oL: 0.7, oR: 1.3 });
    yield go(r, X - 72 * d, { v: 50, rate: 7, lean: 3 });
    yield r.w8(300);
    // It only wanted to touch it.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 24, b: 8 * d, gx: 6 * d });
    yield r.w8(330);
    S.pat();
    c.l.shake = 2;
    c.l.what.nose = 0;
    const n = put(r, c.l.x - 12 * d, r.base + 82, [12, 8, 16, 16], (g) => solid(g, "M-6 -8Q8 -6 10 0Q7 6 -6 4Z", "#eceef4", 1.8, 0.9), { g: 800, vx: -50 * d, vy: 60, vr: -300 * d, bounce: 0.4, low: 5, d: -d });
    startled(r, { gx: 5 * d, gy: 5, ex: 0, ey: 0, ax: 0, ay: 0, b: -5 * d });
    for (const s of c.two) startles(s);
    yield r.w8(800);
    // Nobody breathes.
    r.to({ gx: 6 * d, gy: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    // But like that... it is the image of it.
    r.to({ sy: 1.05, ear: 1.1, b: 4 * d });
    yield r.w8(300);
    r.to({ b: 0 });
    glad(r, { gx: 4 * d, sy: 1.06 });
    cheers2(r, 14);
    r.burst("heart", 2, (i) => off(r, c.l, -10 + i * 20, 90, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    for (const s of c.two) {
      s.joy = true;
      s.sqV = 2;
    }
    yield r.w8(900);
    // Side by side, for the historians.
    r.to({ sy: 1.04, oL: 0.8, oR: 0.8, gx: 0, c: 0 });
    yield r.w8(200);
    r.fx("flash", { x: 60, y: 60, s: 1, life: 0.3 });
    yield r.w8(600);
    n.leave(r);
    const goes = parades(r, c.two.map((s, i) => [s, i ? 40 : -40]), d, d > 0 ? -140 : r.U + 140, clamp(r.U * 2.4, 2200, 3600));
    r.to({ gx: -5 * d, oL: 1, oR: 1 });
    yield r.w8(900);
    r.to({ gx: 0 });
    yield goes;
    for (const s of c.all) s.gone = true;
  },
};
CLIPS.triumph = function* (r) {
  const d = yield* stage(r, 260);
  // One hears it from far away.
  r.to({ gx: 6 * d, ear: 1.2, oL: 1.1, oR: 1.1 });
  for (let i = 0; i < 3; i++) {
    r.fx("note", { x: 60 + (120 - i * 26) * d, y: 40 - i * 6, vx: -40 * d, vy: -16, sway: 4, s: 0.9 + i * 0.15, life: 0.9 });
    S.pat();
    yield r.w8(230);
  }
  r.to({ sy: 1.1, ex: 4, ey: -14, ear: 1.3, oL: 0.8, oR: 0.8 });
  // First the ones who have been there. Then what they have brought.
  const all = [0, 1, 2].map((i) => soldier(r, edgeOf(r, d) + i * 38 * d, { d: -d, back: true })),
    c = carried2(r, edgeOf(r, d) + 200 * d, d, (g, a) => { g.size(1.7, 1.7); drawCheese(g, a); }, [60, 6, 60, 70]),
    to = d > 0 ? -90 : r.U + 90,
    ms = clamp(r.U * 3.4, 3200, 5600);
  let over = false;
  parades(r, all.map((s, i) => [s, i * 38 - 200]).concat(c.two.map((s, i) => [s, i ? 40 : -40])), d, to, ms).then(() => { over = true; });
  let n = 0;
  while (!over) {
    const f = Math.abs(all[1].x - r.m.x) < Math.abs(c.l.x - r.m.x) ? all[1] : c.l;
    r.to({ gx: clamp((f.x - r.m.x) / 16, -8, 8) });
    // It waves. It has practised that.
    r.to({ ex: n % 4 < 2 ? 12 : -4, ey: -12, b: n % 4 < 2 ? 3 : -3 });
    if (n % 3 === 0) cheers2(r, 3);
    if (Math.abs(c.l.x - r.m.x) < 60 && !c.seen2) {
      c.seen2 = true;
      r.kick({ ear: 8 });
      r.to({ oL: 1.4, oR: 1.4 });
      r.fx("heart", { x: 60, y: 20, vy: -26, sway: 5, s: 1, life: 1.2 });
    }
    n++;
    yield r.w8(170);
  }
  for (const a of all.concat(c.all)) a.gone = true;
  r.to({ ex: 0, ey: 0, b: 0, sy: 1, oL: 1, oR: 1, gx: 5 * d });
  yield r.w8(200);
  yield* ends(r, "triumph", d);
  rest(r);
};

// ---- somebody with a bow ----

function drawCupid(g, a, r) {
  drawMouse(g, a, r);
}
const cupid = (r, x, y, more) => beast(r, x, y, [44, 30, 50, 80], drawCupid, Object.assign({
  like: drawMouse, joy: false, stride: 15, sits: 0, wag: 0.8, pull: 0, armed: true, walksItself: true, flies2: true,
  loads: (g, a) => {
    const f = Math.sin(a.age * 26) * 0.5 + 0.5;
    for (const s of [0, 1]) {
      g.save();
      g.move(-2 + s * 5, -1);
      g.turn(-62 + f * 46 - s * 16, 0, 0);
      solid(g, "M0 0C-9 -7 -8 -21 0 -27C3 -22 5 -24 7 -20C11 -14 8 -4 0 0Z", s ? "#ffffff" : "#e6ebfb", 1.6, 0.9);
      g.restore();
    }
  },
  holds: (g, a) => {
    const p = a.pull * 9;
    g.path("M2 -15Q12 -8 9 0Q12 8 2 15", "", "#8f6a22", 3, 1);
    g.path("M2 -15Q12 -8 9 0Q12 8 2 15", "", "#f0c04a", 1.6, 1);
    g.path(`M2 -15L${f1(2 - p)} 0L2 15`, "", "#8d95a6", 0.9, 1);
    if (a.armed) {
      g.save();
      g.move(2 - p, 0);
      drawArrow2(g);
      g.restore();
    }
  },
}, more));
// Its head is a heart of rubber. It sticks, and it does not hurt.
function drawArrow2(g) {
  g.path("M0 0H22", "", "#8f6440", 2, 1);
  g.path("M0 0L-4 -4M0 0L-4 4M4 0L0 -4M4 0L0 4", "", "#ff9fc0", 1.7, 1);
  g.path("M32 0C26 -9 18 -8 20 0C18 8 26 9 32 0Z", "#ff6f91", "#c2315a", 1.4, 1);
}
function* takesAim(r, m, ms = 700) {
  slide(r, m, "pull", 1, ms, out);
  yield r.w8(ms + 160);
  m.pull = 0;
  m.armed = false;
  S.pat();
}
// Hovers there, and never quite still.
const hovers = (m) => {
  m.hang = [m.x, m.y];
  m.move = (a) => {
    a.x = a.hang[0] + Math.sin(a.age * 1.9) * 5;
    a.y = a.hang[1] + Math.sin(a.age * 3.1) * 5;
  };
};
// Green, silent, and with arms as if it wanted to be taken into them.
function drawCactus(g, a) {
  solid(g, "M-13 0L-16 -15H16L13 0Z", "#c9764a", 2, 0.9);
  solid(g, "M-18 -14H18V-20H-18Z", "#dd8c5e", 1.2, 0.9);
  const q = Math.sin(a.age * 1.2) * 0.8;
  for (const s of [-1, 1]) tube(g, `M0 ${s > 0 ? -38 : -31}H${s * 15}Q${s * 20} ${s > 0 ? -38 : -31} ${s * 20 + q} ${s > 0 ? -45 : -39}V${s > 0 ? -53 : -46}`, 9, "#5fa568", 0.9, 1.4);
  solid(g, "M-10 -19V-58Q-10 -70 0 -70Q10 -70 10 -58V-19Z", "#6cb574", 3, 0.9);
  g.path("M-4 -22V-60M4 -22V-60", "", "#4a8a55", 1.2, 0.7);
  let d = "";
  for (const [x, y] of [[-10, -30], [-10, -44], [-9, -58], [10, -28], [10, -46], [8, -62], [0, -34], [0, -52], [-24, -44], [24, -50], [0, -71]]) d += `M${x} ${y}l${x < 0 ? -4 : 4} -2M${x} ${y}l${x < 0 ? -3.4 : 3.4} 2.4`;
  g.path(d, "", "#f3f6e8", 1.2, 1);
  g.save();
  g.move(2, -71);
  g.size(0.8, 0.8);
  for (let i = 0; i < 5; i++) {
    const w = (i / 5) * 6.283 - 1.57;
    g.oval(Math.cos(w) * 4.4, -3 + Math.sin(w) * 4.4, 3.6, 3.6, "#ff9fc0", "#d85a88", 0.9, 1);
  }
  g.oval(0, -3, 2.4, 2.4, "#ffd84d", "", 0, 1);
  g.restore();
}
function sticksOn(r, d, y = 62) {
  const a = put(r, r.m.x + 30 * d, r.fl + y, [30, 12, 40, 12], drawArrow2, { d: -d, wob: 1 });
  a.move = (q) => {
    q.wob *= 0.93;
    q.x = r.m.x + (38 + r.v.b * 0.2) * d;
    q.y = r.fl + r.m.y - r.y + y * r.v.sy;
    q.rot = Math.sin(q.age * 40) * 14 * q.wob - r.v.b * 0.4;
  };
  return a;
}
function smitten(r, d) {
  r.tw("loves", 1, 220);
  r.to({ bl: 0.9, c: 0.6, oL: 1.1, oR: 1.1, ear: 1 });
  r.burst("heart", 4, (i) => ({ x: 24 + i * 24, y: 26, vx: (i - 1.5) * 12, vy: -30, sway: 6, s: rnd(0.8, 1.2), life: 1.3 }));
  void d;
}
ENDS.cupid = {
  // The first one that it sees is you.
  *you(r, d, m) {
    const a = sticksOn(r, d);
    r.kick({ b: -110 * d, sy: 2, ear: 11 });
    S.pat();
    r.to({ gx: 6 * d, gy: 3, oL: 1.4, oR: 1.4 });
    yield r.w8(600);
    // It turns round to complain.
    r.to({ gx: 0, gy: 0, oL: 0.9, oR: 0.9, brow: 0.4 });
    yield r.w8(450);
    r.to({ brow: 0 });
    smitten(r, d);
    yield r.w8(800);
    // Well. It is not dressed for that. Its hat, its folds.
    r.to({ ex: -30, ey: -4, ear: 0.9, b: -4, oL: 1, oR: 1 });
    for (let i = 0; i < 3; i++) {
      r.hat.vx = i % 2 ? 60 : -60;
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, b: 5, sy: 1.05, gx: 0 });
    yield r.w8(300);
    // It shows you what it can do.
    r.tw("turn", 1, 420, ease).then(() => { r.m.turn = 0; });
    yield r.w8(480);
    r.to({ b: -7, oL: 1.1, oR: 0, c: -0.6 });
    r.fx("twinkle", { x: 84, y: 50, vy: -8, s: 1.2, life: 0.7 });
    yield r.w8(450);
    r.to({ oR: 1.1, b: 0 });
    const k = enter(r, new Kiss(r));
    r.kick({ sy: 4 });
    S.pat();
    slide(r, k, "k", 1, 400, spring2);
    yield r.fn("kiss", 1100, ((x0, y0) => (p) => {
      k.x = x0 + Math.sin(p * 7) * 24;
      k.y = y0 + p * 90;
    })(r.m.x, r.fl + 40));
    slide(r, k, "k", 1.7, 380, inn);
    yield r.w8(390);
    k.gone = true;
    r.burst("heart", 12, (i) => at(r, k, { vx: Math.cos(i * 0.52) * rnd(60, 120), vy: Math.sin(i * 0.52) * rnd(60, 110) - 20, g: 60, s: rnd(0.5, 1.1), life: rnd(0.9, 1.4) }));
    yield r.w8(500);
    // Pop. The rubber has let go.
    a.move = null;
    Object.assign(a, { g: 700, vx: 60 * d, vy: 60, vr: 300 * d, low: 5 });
    S.pat();
    r.tw("loves", 0, 260);
    r.to({ oL: 1.4, oR: 1.4, bl: 1, gx: 0 });
    yield r.w8(500);
    // It has done what?
    r.to({ gx: -6 * d, gy: 5, oL: 0.6, oR: 0.6, b: 6 * d, sy: 0.92 });
    yield r.w8(900);
    r.to({ gx: 0, gy: 0, b: 0, sy: 1, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    a.leave(r);
  },
  // Love makes blind, and then it stings.
  *cactus2(r, d, m) {
    const a = sticksOn(r, d);
    r.kick({ b: -110 * d, sy: 2, ear: 11 });
    S.pat();
    r.to({ oL: 0, oR: 0 });
    const k = put(r, clamp(r.m.x - 96 * d, 30, r.U - 30), r.base, [30, 4, 30, 82], drawCactus);
    grows(r, k, 300);
    yield r.w8(600);
    r.to({ oL: 0.9, oR: 0.9, gx: -6 * d });
    yield r.w8(350);
    smitten(r, d);
    k.sqV = 1;
    yield r.w8(700);
    r.to({ gx: -5 * d });
    // Come here.
    yield go(r, k.x + 50 * d, { v: 110, rate: 12, lean: 6 });
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 26, b: -14 * d }, 1.4);
    yield r.w8(230);
    k.shake = 2;
    r.squeeze = true;
    r.fx("bang", { x: 60, y: 8, vy: -18, s: 1.2, life: 0.6 });
    r.kick({ b: 130 * d, sy: 4, ear: 12 });
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 6 * d });
    r.jump(210);
    yield r.fn("path", 300, ((x0) => (p) => { r.m.x = mix(x0, clamp(x0 + 26 * d, r.lo, r.hi), p); })(r.m.x), out);
    r.squeeze = false;
    yield r.w8(400);
    // It did not mean it. It is shy.
    r.to({ gx: -5 * d, b: -5 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ax" : "ex"]: -28 * d, [d > 0 ? "ay" : "ey"]: 8, b: -9 * d });
      yield r.w8(200);
      r.kick(d > 0 ? { ax: 90 } : { ex: -90 });
      r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
      S.pat();
      yield r.w8(230);
    }
    // At a distance it is perfect.
    yield r.w8(300);
    r.to({ gx: -5 * d, b: -4 * d });
    const f = put(r, r.m.x - 34 * d, r.fl + 52, [12, 30, 12, 20], (g) => {
      g.path("M0 26Q-2 10 0 0", "", "#5b8a4a", 2.2, 1);
      for (let i = 0; i < 5; i++) g.oval(Math.cos(i * 1.257 - 1.57) * 5, Math.sin(i * 1.257 - 1.57) * 5, 4.2, 4.2, "#ffffff", "#c9cfe4", 0.9, 1);
      g.oval(0, 0, 3, 3, "#ffd84d", "", 0, 1);
    }, { k: 0.1 });
    grows(r, f, 240);
    r.to({ [d > 0 ? "ax" : "ex"]: -20 * d, [d > 0 ? "ay" : "ey"]: 18 });
    yield r.w8(400);
    yield arc(r, f, k.x, r.base + 74, 24, 420);
    k.sqV = 1.4;
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
    r.burst("heart", 3, (i) => ({ x: 40 + i * 20, y: 22, vy: -28, sway: 6, s: 1, life: 1.3 }));
    yield r.w8(800);
    a.move = null;
    Object.assign(a, { g: 700, vx: 60 * d, vy: 60, vr: 300 * d, low: 5 });
    S.pat();
    r.tw("loves", 0, 260);
    yield r.w8(300);
    r.to({ oL: 1.4, oR: 1.4, gx: -6 * d });
    yield r.w8(500);
    r.to({ oL: 0.5, oR: 0.5, gx: 0, c: 0.4, bl: 0 });
    yield r.w8(700);
    f.leave(r);
    a.leave(r);
    k.leave(r);
  },
  // It goes to the wrong address.
  *backfire(r, d, m) {
    // Tab has bent down to see what is there.
    const a = put(r, m.x - 20 * d, m.y + 10, [30, 12, 40, 12], drawArrow2, { d: -d });
    r.to({ sy: 0.72, gy: 6, b: 6 * d, oL: 0.9, oR: 0.9 }, 1.8);
    const k = cat(r, edgeOf(r, -d), r.base, { d, sees: [m.x, m.y] });
    slide(r, k, "x", r.m.x - 104 * d, clamp(Math.abs(k.x - r.m.x) * 2, 700, 1500), out);
    yield arc(r, a, r.m.x - 60 * d, r.fl + 74, 6, 330, lin);
    yield* until(r, () => Math.abs(k.x - (r.m.x - 104 * d)) < 60, 1500);
    yield arc(r, a, k.x + 20 * d, r.base + 54, 4, 200, lin);
    S.pat();
    a.move = (q) => {
      q.x = k.x + 30 * k.f;
      q.y = k.y + 56;
      q.d = -k.d;
      q.gone = k.gone;
    };
    startles(k);
    r.to({ sy: 1, gy: 0, gx: -6 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    // Until a moment ago that up there was lunch.
    k.joy = true;
    k.sees = [m.x, m.y];
    r.burst("heart", 5, (i) => off(r, k, -20 + i * 12, 90, { vy: -30, sway: 6, s: rnd(0.8, 1.2), life: 1.3 }));
    m.d = -d;
    m.lid = 1;
    yield r.w8(700);
    r.fx("bang", off(r, m, 0, 40, { vy: -16, s: 0.9, life: 0.5 }));
    r.to({ gx: 0, oL: 1.1, oR: 0.6 });
    // Down it comes, to take it back. It would like to take it back.
    m.move = null;
    m.sees = [k.x, 40];
    slide(r, k, "x", r.m.x - 78 * d, 500);
    const goesTo = clamp(r.m.x + 120 * d, 40, r.U - 40);
    yield arc(r, m, goesTo, r.base, 10, 700);
    m.sits = 99;
    S.pat();
    yield* until(r, () => true, 100);
    // Past Tab, and round it.
    r.to({ gx: 5 * d, gy: 4, sy: 1.04 });
    k.d = d;
    slide(r, k, "x", m.x - 66 * d, 900);
    yield r.w8(700);
    m.shake = 3;
    yield r.w8(400);
    // It has never been washed by a cat before.
    k.d = d;
    slide(r, k, "x", m.x - 44 * d, 300);
    yield r.w8(330);
    for (let i = 0; i < 4; i++) {
      m.sqV = -2;
      m.shake = 2;
      k.hy = 3;
      r.fx("heart", off(r, k, 24 * d, 84, { vy: -26, sway: 6, s: 0.8, life: 1.1 }));
      S.pat();
      yield r.w8(270);
    }
    m.d = -d;
    m.joy = true;
    r.fx("heart", off(r, m, 0, 40, { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
    glad(r, { gx: 4 * d, bl: 0.5 });
    yield r.w8(700);
    // The rubber lets go. They look at each other.
    a.move = null;
    Object.assign(a, { g: 700, vx: -60 * d, vy: 60, vr: 300, low: 5 });
    S.pat();
    k.joy = m.joy = false;
    k.sees = [m.x, 20];
    m.sees = [k.x, 50];
    r.to({ oL: 1.4, oR: 1.4, gx: 5 * d, bl: 0 });
    yield r.w8(700);
    r.fx("bang", off(r, m, 0, 40, { vy: -16, s: 0.9, life: 0.5 }));
    m.d = d;
    m.goesOff(d, 420);
    yield r.w8(160);
    k.goesOff(d, 330);
    yield r.w8(500);
    a.leave(r);
  },
};
CLIPS.cupid = function* (r) {
  const d = yield* stage(r, 300),
    m = cupid(r, edgeOf(r, d), r.fl + 170, { d: -d, sees: [r.m.x, r.fl + 40] });
  // There is something in the air.
  r.to({ gx: 5 * d, gy: -4, oL: 0.9, oR: 0.9 });
  yield arc(r, m, clamp(r.m.x + 150 * d, 40, r.U - 40), Math.min(r.fl + 104, r.Hh - 60), -30, clamp(Math.abs(m.x - r.m.x) * 3.4, 1100, 2300), glide);
  hovers(m);
  r.to({ gx: 7 * d, gy: -2, oL: 1.2, oR: 1.2 });
  r.burst("twinkle", 3, () => off(r, m, rnd(-26, 26), rnd(0, 40), { vy: -8, s: rnd(0.7, 1), life: 0.8 }));
  yield r.w8(500);
  // Small, round, and armed.
  r.to({ b: 5 * d, oL: 0.8, oR: 1.3 });
  yield r.w8(500);
  r.to({ b: 0, oL: 1.4, oR: 1.4 });
  yield* takesAim(r, m);
  const how = fate("cupid");
  if (how !== "backfire") {
    const a = put(r, m.x - 20 * d, m.y + 10, [30, 12, 40, 12], drawArrow2, { d: -d });
    yield arc(r, a, r.m.x + 38 * d, r.fl + 62, 8, 260, lin);
    a.gone = true;
    a.sudden = true;
  }
  yield* ENDS.cupid[how](r, d, m);
  if (!m.gone && !m.leaving) {
    m.move = null;
    m.d = d;
    arc(r, m, edgeOf(r, d), r.fl + 190, -20, 1100, inn).then(() => { m.gone = true; });
    yield r.w8(400);
  }
  rest(r);
};

// ---- the sea does not take orders ----

// A wave with a mind of its own. high: how far it has risen. curl: how far its crest hangs over. mood: its brow. salutes: what its
// crest does when it is spoken to. carries2: what lies in it.
function drawWave(g, a) {
  const t = a.age,
    H = 8 + 58 * a.high,
    c = a.curl,
    q = Math.sin(t * 2.6) * 2.4,
    tip = [16 + 20 * c + q, -H * (1 - 0.32 * c) - a.salutes * 14],
    d = `M-62 0Q-46 ${f1(-H * 0.12)} -34 ${f1(-H * 0.42)}Q-18 ${f1(-H * 1.02 + q)} 2 ${f1(-H)}Q${f1(14 + 8 * c)} ${f1(-H * 1.02 - a.salutes * 12)} ${f1(tip[0])} ${f1(tip[1])}Q${f1(18 + 4 * c)} ${f1(-H * (0.8 - 0.1 * c))} ${f1(16)} ${f1(-H * 0.46)}Q18 ${f1(-H * 0.12)} 52 0Z`;
  solid(g, d, "#7fc4f0", 5, 0.95, 0.95);
  g.save();
  g.clip(d);
  g.path(`M-52 0Q-22 ${f1(-H * 0.3)} -10 ${f1(-H * 0.76)}M-34 0Q-8 ${f1(-H * 0.24)} 0 ${f1(-H * 0.62)}M-60 ${f1(-3 + q)}Q-30 ${f1(-9 - q)} 0 ${f1(-5 + q)}T56 -4`, "", "#a9dcf8", 2.6, 0.8);
  g.restore();
  // White at the edge, and a few pearls that have been too fast.
  g.path(`M-30 ${f1(-H * 0.52)}Q-16 ${f1(-H * 1.04 + q)} 2 ${f1(-H)}Q${f1(14 + 8 * c)} ${f1(-H * 1.02 - a.salutes * 12)} ${f1(tip[0])} ${f1(tip[1])}`, "", WH, 4.6, 0.95);
  for (let i = 0; i < 3; i++) g.oval(tip[0] - 4 + i * 5, tip[1] + 3 + ((t * 18 + i * 9) % 12), 1.8 - i * 0.3, 1.8 - i * 0.3, WH, "", 0, 0.9);
  g.path(`M-62 -0.6Q-50 ${f1(-4 - q * 0.4)} -40 -1M26 -1Q38 ${f1(-5 + q * 0.4)} 54 -1`, "", WH, 2.6, 0.9);
  if (a.high > 0.2) {
    const y = -H * 0.6;
    peep(g, [[-9 + a.hx * 0.8, y], [5 + a.hx * 0.8, y]], 2.7, 3.9, { lid: a.lid, joy: a.joy });
    if (Math.abs(a.mood) > 0.05) for (const s of [-1, 1]) g.path(`M${f1(-2 + s * 11 + a.hx * 0.8)} ${f1(y - 7 - a.mood * 3)}L${f1(-2 + s * 3.4 + a.hx * 0.8)} ${f1(y - 7 + a.mood * 3)}`, "", INK, 2, 0.9);
  }
}
const wave2 = (r, x, more) => beast(r, x, r.base, [68, 6, 68, 110], drawWave, Object.assign({
  high: 0.1, curl: 0, mood: 0, salutes: 0, stride: 60, sits: 99, legs: 700,
  // It does not run away. It runs dry.
  exit: (a) => {
    a.shrink = undefined;
    a.dries2 = true;
  },
  move: (a, dt) => {
    if (!a.dries2) return;
    a.high = nears(a.high, 0, 9, dt);
    a.k = nears(a.k, 0, 5, dt);
    if (a.k < 0.06) a.gone = true;
  },
}, more));
// left: how much of it is still there.
function drawSandcastle(g, a) {
  const n = a.left,
    S1 = "#ecd09a",
    m = (1 - n) * 14;
  g.save();
  g.size(1 + (1 - n) * 0.24, Math.max(0.16, n));
  for (const x of [-24, 24]) {
    solid(g, `M${x - 11} 0L${x - 9} -28H${x + 9}L${x + 11} 0Z`, S1, 2, 0.9);
    solid(g, `M${x - 11} -28V-35H${x - 6}V-31H${x - 3}V-35H${x + 3}V-31H${x + 6}V-35H${x + 11}V-28Z`, S1, 1, 0.9);
  }
  solid(g, "M-18 0V-20H18V0Z", S1, 2, 0.9);
  solid(g, "M-12 -20L-10 -44H10L12 -20Z", S1, 2.4, 0.9);
  solid(g, "M-13 -44V-52H-7V-47H-3V-52H3V-47H7V-52H13V-44Z", S1, 1, 0.9);
  g.path("M-6 0V-9Q0 -16 6 -9V0Z", "#a97f4e", "", 0, 0.9);
  for (const [x, y] of [[-24, -17], [24, -17], [0, -33]]) g.path(`M${x - 2.4} ${y + 4}V${y - 1}Q${x} ${y - 4} ${x + 2.4} ${y - 1}V${y + 4}Z`, "#a97f4e", "", 0, 0.9);
  g.restore();
  if (n > 0.6) {
    const q = Math.sin(a.age * 3) * 2;
    g.path(`M0 ${f1(-52 * n + m)}V${f1(-74 * n + m)}`, "", "#8f6440", 1.8, 1);
    solid(g, `M1 ${f1(-74 * n)}Q9 ${f1(-76 * n + q)} 18 ${f1(-72 * n - q)}V${f1(-62 * n - q)}Q9 ${f1(-65 * n + q)} 1 ${f1(-63 * n)}Z`, "#7d3f94", 1.2, 0.9);
  }
}
function drawShell(g, a) {
  const o = a.open === undefined ? 0 : a.open,
    // Its edge goes in waves. It has been living there for a long time.
    fan = (R, k, n) => {
      const at = (q, l) => `${f1(Math.cos(q) * l)} ${f1(-Math.sin(q) * l * k)}`;
      let d = `M-5 1L${at(Math.PI, R)}`,
        ribs = "";
      for (let i = 0; i < n; i++) {
        const q = Math.PI * (1 - i / n),
          e = Math.PI * (1 - (i + 1) / n);
        d += `Q${at((q + e) / 2, R * 1.24)} ${at(e, R)}`;
        if (i) ribs += `M${at(q, R * 0.3)}L${at(q, R * 0.9)}`;
      }
      return [`${d}L5 1Q0 3 -5 1Z`, ribs];
    };
  const [low, lines] = fan(13.6, 0.52, 5),
    [up, ribs] = fan(13.6, 1.24, 6);
  g.save();
  g.move(0, -1);
  solid(g, low, "#ffd3dc", 1.6, 0.9);
  g.path(lines, "", "#f0a5b8", 1.2, 0.9);
  if (o > 0.1) knob(g, 1, -5, 3.6, 3.6, "#fbfaff", 1.4, 0.8);
  g.turn(-34 * o, -10, -1);
  solid(g, up, "#ffb6c6", 2.4, 0.95);
  g.path(ribs, "", "#e8879f", 1.4, 0.9);
  g.path("M-7.6 -9Q-5.6 -13 -2 -14.6", "", WH, 1.8, 0.7);
  g.restore();
}
const shell = (r, x, y, more) => put(r, x, y, [18, 6, 18, 24], drawShell, Object.assign({ low: 1 }, more));
// Red, sideways, and in a hurry. onHead2: what it has found.
function drawCrab2(g, a) {
  const w = Math.sin(a.phase * 12.6) * a.walk,
    C = "#e5575f",
    K = "#a8303f";
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const k = (i % 2 ? w : -w) * 3;
      tube(g, `M${s * (8 + i * 1.6)} ${-5 - i * 1.6}Q${f1(s * (16 + i * 4 + k * 0.5))} ${f1(-13 - i * 1.4 + k * 0.4)} ${f1(s * (17 + i * 4.6 + k))} -0.6`, 2.8, "#c9434f", 0.8, 0.8);
    }
    // Up with them, and a little apart.
    const c = a.claw || 0;
    g.save();
    g.turn(s * 13 * c, s * 11, -11);
    g.move(0, -5 * c);
    tube(g, `M${s * 11} -11Q${s * 21} -12 ${s * 22} -20`, 4, C, 0.9);
    // One of them is for waving.
    solid(g, `M${s * 21} -17C${s * 11} -20 ${s * 12} -34 ${s * 21} -37Q${s * 23.4} -33 ${s * 21.6} -28.6Q${s * 25} -31 ${s * 25.6} -35.6C${s * 33} -32 ${s * 32} -18 ${s * 21} -17Z`, C, 2, 0.95);
    g.path(`M${s * 16.4} -24Q${s * 15.6} -29 ${s * 18} -32`, "", "#ff9c9a", 1.8, 0.8);
    g.restore();
  }
  solid(g, "M-17 -8C-19 -17 -9 -21.4 0 -21.4C9 -21.4 19 -17 17 -8Q12 -1 0 -1Q-12 -1 -17 -8Z", C, 3.4, 0.95);
  g.path("M-11 -16Q-7 -18.6 -2 -18.8", "", "#ff9c9a", 2, 0.8);
  for (const [x, y] of [[-10, -10.6], [10.4, -10], [7.6, -14]]) g.oval(x, y, 1.3, 1, K, "", 0, 0.5);
  g.path("M-3.4 -7.6Q0 -5.2 3.4 -7.6", "", K, 1.6, 1);
  for (const s of [-1, 1]) {
    g.path(`M${s * 5} -19V-24`, "", K, 2.2, 1);
    g.oval(s * 5, -26, 3.4, 3.7, WH, K, 1, 1);
    g.oval(s * 5 + a.hx * 0.4, -26 + a.hy * 0.2, 1.6, 2.1 * a.lid, INK, "", 0, 1);
  }
  if (a.onHead2) {
    g.save();
    g.move(0, -26);
    g.size(0.62, 0.62);
    a.onHead2(g);
    g.restore();
  }
}
// Stop. One corner straight up, and then it wags it. All of the authority of Rome is in there.
function* halts(r, d) {
  r.to({ ex: 0, ey: -20, b: -5 * d, sy: 1.08, brow: 0.8, oL: 0.9, oR: 0.9, gx: 6 * d, ear: 1.35 }, 1.6);
  r.hat.vy = -40;
  S.pat();
  yield r.w8(200);
  for (let i = 0; i < 3; i++) {
    r.kick({ ex: i % 2 ? 150 : -150 });
    yield r.w8(110);
  }
}
ENDS.tide = {
  // It does.
  *obeys(r, d, w, c) {
    slide(r, w, "curl", 0, 300);
    slide(r, w, "mood", 0, 300);
    slide(r, w, "salutes", 1, 200).then(() => slide(r, w, "salutes", 0, 300));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.5, oR: 1.5, brow: 0, ear: 1.2 });
    yield r.w8(700);
    // Has it...? Left, please.
    r.to({ oL: 0.8, oR: 1.2, [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: 46, b: 6 * d });
    yield r.w8(260);
    yield slide(r, w, "x", w.x + 46 * d, 420);
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, b: -4 * d });
    yield slide(r, w, "x", w.x - 46 * d, 420);
    // Up. Down. Turn round.
    r.to({ [d > 0 ? "ex" : "ax"]: 10 * d, [d > 0 ? "ey" : "ay"]: -18, oL: 1.3, oR: 1.3 });
    slide(r, w, "high", 1, 260);
    yield r.w8(330);
    r.to({ [d > 0 ? "ey" : "ay"]: 30, sy: 0.92 });
    slide(r, w, "high", 0.34, 260);
    yield r.w8(380);
    r.to({ [d > 0 ? "ey" : "ay"]: 4, sy: 1.04 });
    slide(r, w, "high", 0.7, 260);
    w.d = d;
    yield r.w8(300);
    w.d = -d;
    w.joy = true;
    yield r.w8(320);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d });
    r.kick({ sy: 3 });
    yield r.w8(400);
    // There are other things that one can do with somebody who fetches.
    const s = shell(r, r.m.x + 24 * d, r.fl + 40, { k: 0.1 });
    grows(r, s, 220);
    r.to({ oL: 1, oR: 1, b: -11 * d, [d > 0 ? "ex" : "ax"]: -8 * d, [d > 0 ? "ey" : "ay"]: 14 });
    yield r.w8(320);
    for (let i = 0; i < 2; i++) {
      const X = clamp(w.x + 140 * d, 30, r.U - 30);
      r.to({ b: 11 * d, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 38 }, 1.7);
      S.glide();
      s.vr = 500;
      w.joy = false;
      w.sees = [X, 0];
      w.d = Math.sign(X - w.x) || w.d;
      const lands = arc(r, s, X, r.base, 80, 620);
      yield r.w8(160);
      slide(r, w, "x", X - 20 * d, 620);
      yield lands;
      s.vr = 0;
      s.rot = 0;
      yield r.w8(160);
      w.d = -d;
      w.joy = true;
      s.move = (a) => {
        a.x = w.x + 4 * w.f;
        a.y = r.base + 30 + 30 * w.high + Math.sin(a.age * 6) * 2;
        a.gone = w.gone;
      };
      r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0, oL: 0, oR: 0 });
      yield slide(r, w, "x", r.m.x + 92 * d, 760);
      s.move = null;
      yield arc(r, s, r.m.x + 36 * d, r.base, 20, 260);
      S.pat();
      if (!i) {
        r.to({ b: 10 * d, gy: 5, oL: 1, oR: 1, [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: 44 });
        yield r.w8(230);
        yield arc(r, s, r.m.x + 26 * d, r.fl + 56, 10, 200);
        r.to({ b: -11 * d, gy: 0, [d > 0 ? "ex" : "ax"]: -8 * d, [d > 0 ? "ey" : "ay"]: 14 });
        yield r.w8(200);
      }
    }
    // Good wave.
    r.to({ [d > 0 ? "ex" : "ax"]: 34 * d, [d > 0 ? "ey" : "ay"]: 42, b: 9 * d });
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ey: i % 2 ? -70 : 70 } : { ay: i % 2 ? -70 : 70 });
      w.sqV = -1.6;
      wetSplash(r, r.m.x + 60 * d, r.fl + 40, 2, 0.5);
      yield r.w8(180);
    }
    r.fx("heart", off(r, w, 0, 74, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    glad(r, { gx: 4 * d, bl: 0.4 });
    yield r.w8(700);
    s.leave(r);
  },
  // It takes something along as a souvenir.
  *steals(r, d, w, c) {
    yield r.w8(200);
    r.to({ oL: 0.6, oR: 0.6 });
    w.mood = 0.6;
    yield r.w8(400);
    // Higher. And a little higher.
    slide(r, w, "high", 1.35, 700);
    slide(r, w, "curl", 1, 800);
    yield r.w8(300);
    r.to({ gy: -7, brow: 0, oL: 1.5, oR: 1.5, ex: 0, ey: 0, ax: 0, ay: 0, b: -8 * d, sy: 0.9 });
    yield r.w8(600);
    slide(r, w, "x", r.m.x + 8 * d, 330, inn);
    yield r.w8(260);
    r.squeeze = true;
    r.to({ sy: 0.72 });
    const h = hatFrom(r, "laurel", 6400);
    for (let i = 0; i < 3; i++) wetSplash(r, r.m.x + rnd(-20, 20), r.fl + 40 + i * 14, 8, 1.2);
    S.land(0.6);
    r.tw("wet", 0.8, 200);
    c.left = Math.min(c.left, 0.16);
    slide(r, w, "high", 0.5, 300);
    slide(r, w, "curl", 0.1, 300);
    yield r.w8(320);
    h.move = (a) => {
      a.x = w.x;
      a.y = r.base + 18 + 34 * w.high + Math.sin(a.age * 5) * 3;
      a.rot = Math.sin(a.age * 4) * 12;
      a.gone = w.gone;
    };
    w.d = d;
    w.joy = true;
    const away = edgeOf(r, d);
    slide(r, w, "x", away, clamp(Math.abs(away - w.x) * 2.6, 900, 1900));
    // What has it left on its head?
    const k = put(r, r.m.x - 14 * d, r.fl + 74, [24, 34, 24, 20], (g, a) => {
      const q = Math.sin(a.age * 2) * 1.5;
      for (const [x, l, i] of [[-15, 26, 0], [-6, 34, 1], [4, 24, 2], [13, 31, 3]]) {
        const e = `M${x} -8Q${f1(x + 5 + q)} ${f1(l * 0.3)} ${x} ${f1(l * 0.5)}T${f1(x + 1 + q)} ${l}`;
        g.path(e, "", "#35694a", 6.4, 1);
        g.path(e, "", i % 2 ? "#5fa568" : "#4d8f5a", 4.2, 1);
      }
      solid(g, "M-20 -4Q-14 -14 0 -14Q14 -14 19 -4Q0 1 -20 -4Z", "#5fa568", 1.6, 0.9);
    });
    k.move = (a) => {
      a.x = r.m.x - 12 * (r.v.ear > -2 ? 1 : 1) + r.v.b * 0.3;
      a.y = r.fl + r.m.y - r.y + 74 * r.v.sy;
      a.rot = -r.v.b * 0.5;
    };
    r.squeeze = false;
    r.to({ sy: 0.96, oL: 0.6, oR: 0.6, b: 0, gx: 0, gy: 0, c: 0.4, ear: 0.3 });
    r.burst("drop", 4, (i) => ({ x: 30 + i * 20, y: 90, vy: 30, g: 300, s: 0.7, life: 0.5 }));
    yield r.w8(900);
    r.to({ gy: -6, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    // It looks round for it. Somebody else has found it.
    const x = beast(r, edgeOf(r, d), r.base, [34, 4, 34, 70], drawCrab2, { d: -d, stride: 14, sits: 99, flees: 260, onHead2: (g) => drawHat(g, "laurel", 0) });
    r.to({ gx: 6 * d, gy: 4, oL: 1.1, oR: 1.1 });
    yield slide(r, x, "x", r.m.x + 96 * d, clamp(Math.abs(x.x - r.m.x) * 4, 1100, 2200), glide);
    h.gone = true;
    for (let i = 0; i < 4; i++) {
      x.sqV = i % 2 ? 2 : -2;
      S.pat();
      yield slide(r, x, "x", x.x + (i % 2 ? 14 : -14) * d, 170);
    }
    faceTo(r, x, { gy: 4, oL: 0.5, oR: 0.5, c: 0.5 });
    yield r.w8(500);
    // It suits it. Hail.
    r.to({ sy: 0.8, b: 12 * d, oL: 0.15, oR: 0.15, gy: 6 });
    yield r.w8(600);
    r.to({ sy: 1, b: 0, gy: 2 });
    x.sqV = 2.6;
    yield r.w8(300);
    x.goesOff(d, 170);
    k.move = null;
    k.leave(r);
    r.tw("wet", 0, 600);
    r.hat.back = Clock.now + 300;
    yield r.w8(700);
  },
  // Then let us see who gives the orders here.
  *trident(r, d, w, c) {
    w.mood = 0.7;
    yield r.w8(350);
    // Three points come out of it. Then a crown. Then a beak.
    const k = quietly(r, 0.95, w.x, -d, { sees: [r.m.x, r.fl + 40], flees: 90, y0: -46 });
    const tr = put(r, w.x - 24 * d, r.base, [14, 6, 14, 100], (g) => {
      const p = "M0 0V-62M-11 -84V-72Q-11 -62 0 -62Q11 -62 11 -72V-84M0 -62V-88";
      g.path(p, "", "#8f6a22", 6, 1);
      g.path(p, "", "#f0c04a", 3.4, 1);
      g.path("M-14 -80L-11 -88L-8 -80ZM-3 -84L0 -92L3 -84ZM8 -80L11 -88L14 -80Z", "#f0c04a", "#8f6a22", 1.2, 1);
    }, { up3: 0, d: -d });
    const crown = put(r, w.x, r.base, [24, 6, 24, 30], (g) => {
      solid(g, "M-13 0L-16 -15L-8 -8L-4 -18L0 -8L5 -18L8 -8L16 -15L13 0Q0 4 -13 0Z", "#ffb6c6", 1.8, 0.9);
      for (const [x, y] of [[-16, -16], [-4, -19], [5, -19], [16, -16]]) g.oval(x, y, 2.2, 2.2, "#fbfaff", "#e8879f", 0.8, 1);
    });
    k.rise2 = 0;
    k.move = (a) => {
      a.x = w.x + 2 * d;
      a.y = r.base - 46 + 62 * a.rise2 + Math.sin(a.age * 3) * 2;
    };
    tr.move = (a) => {
      a.x = k.x - 27 * d;
      a.y = k.y - 6;
    };
    crown.move = (a) => {
      a.x = k.x - 6 * d;
      a.y = k.y + 47 + (1 - k.sq) * -20;
      a.rot = -k.nod * d;
    };
    r.actors = r.actors.filter((a) => a !== w).concat(w);
    slide(r, w, "high", 0.42, 700);
    slide(r, w, "curl", 0, 500);
    w.lid = 0;
    slide(r, k, "rise2", 1, 1100, glide);
    r.to({ gy: -2, brow: 0, oL: 1.5, oR: 1.5, ex: 0, ey: 0, ax: 0, ay: 0, b: -5 * d });
    for (let i = 0; i < 5; i++) {
      wetSplash(r, w.x + rnd(-30, 30), r.base + 26, 3, 0.7);
      yield r.w8(210);
    }
    k.specs = false;
    yield r.w8(300);
    // They look at each other. It is about the honour of an element.
    r.to({ b: 7 * d, brow: 0.8, oL: 0.7, oR: 0.7, gx: 7 * d, sy: 1.05 });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 1.08 + i * 0.03, b: (7 + i * 2) * d });
      k.sqV = 2;
      yield r.w8(330);
    }
    // One of them has to blink.
    k.blinks = 0;
    k.lid = 0;
    yield r.w8(130);
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    r.to({ brow: 0, oL: 1.3, oR: 1.3, b: 0 });
    yield r.w8(200);
    glad(r, { sy: 1.06 });
    cheers2(r, 10);
    k.beak = 1;
    S.pat();
    yield r.w8(600);
    k.beak = 0;
    // A good loser. It has a gift in there somewhere.
    k.nod = 16;
    yield r.w8(300);
    k.nod = 0;
    const s = shell(r, w.x - 20 * d, r.base + 20, { k: 0.3, open: 0 });
    slide(r, s, "k", 1.1, 300);
    yield arc(r, s, r.m.x + 46 * d, r.base, 46, 520);
    S.pat();
    r.to({ gx: 5 * d, gy: 5, oL: 1.1, oR: 1.1, sy: 0.96 });
    yield r.w8(300);
    yield slide(r, s, "open", 1, 300, spring2);
    r.burst("twinkle", 5, () => off(r, s, rnd(-14, 14), rnd(8, 30), { vy: -10, s: rnd(0.8, 1.2), life: 0.9 }));
    r.to({ oL: 1.5, oR: 1.5 });
    yield r.w8(700);
    glad(r, { gx: 5 * d, bl: 0.5 });
    slide(r, k, "rise2", 0, 900, inn);
    r.fx("heart", { x: 60, y: 22, vy: -26, sway: 5, s: 1, life: 1.3 });
    yield r.w8(950);
    for (const a of [k, tr, crown]) a.gone = true;
    yield r.w8(300);
    s.leave(r);
  },
};
CLIPS.tide = function* (r) {
  const d = yield* stage(r, 380),
    c = put(r, r.m.x + 74 * d, r.base, [38, 4, 38, 80], drawSandcastle, { left: 1, d });
  // Every stone of it with its own corner.
  c.k = 0.01;
  for (let i = 1; i <= 3; i++) {
    r.to({ [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 40, b: 9 * d, gx: 5 * d, gy: 5, oL: 0.9, oR: 0.9 });
    slide(r, c, "k", i / 3, 220, spring2);
    r.burst("dust", 2, () => off(r, c, rnd(-30, 30), 4, { vx: rnd(-40, 40), vy: -20, s: 0.8, life: 0.4 }));
    S.pat();
    yield r.w8(230);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(130);
  }
  glad(r, { gx: 5 * d, sy: 1.05 });
  yield r.w8(500);
  // Who is that?
  const w = wave2(r, edgeOf(r, d), { d: -d, high: 0.3, sees: [c.x, 30] });
  slide(r, w, "high", 0.62, 1200);
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1, sy: 1 });
  yield slide(r, w, "x", c.x + 96 * d, clamp(Math.abs(w.x - c.x) * 4, 1200, 2600), glide);
  yield r.w8(300);
  // It would only like to touch it.
  for (let i = 0; i < 2; i++) {
    slide(r, w, "curl", 0.7, 260);
    yield slide(r, w, "x", c.x + 48 * d, 360);
    wetSplash(r, c.x + 20 * d, r.base + 10, 5, 0.8);
    c.shake = 2;
    slide(r, c, "left", i ? 0.62 : 0.82, 260);
    S.pat();
    startled(r, { gx: 6 * d, gy: 3 });
    slide(r, w, "curl", 0, 300);
    yield slide(r, w, "x", c.x + 104 * d, 520);
    w.joy = !i;
    r.to({ brow: 0.5 + i * 0.3, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    w.joy = false;
  }
  yield* halts(r, d);
  // There is silence. Even the water is silent.
  w.sqV = 2;
  w.sees = [r.m.x, r.fl + 60];
  r.fx("ask", off(r, w, 0, 74, { vy: -14, s: 1.1, life: 1 }));
  yield r.w8(700);
  yield* ends(r, "tide", d, w, c);
  if (!w.gone) w.leave(r);
  c.leave(r);
  r.squeeze = false;
  rest(r);
};
