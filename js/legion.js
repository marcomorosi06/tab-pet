// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as a centurion. It has a legion. It is made of paper, there are five of them, and one of them is always looking the
// wrong way.

// ---- the troops ----

function drawScutum(g, x, y, turn2, k = 1) {
  g.save();
  g.move(x, y);
  g.turn(turn2, 0, 0);
  g.size(k, 1);
  solid(g, "M-7 -13Q0 -15 7 -13Q9 0 7 13Q0 15 -7 13Q-9 0 -7 -13Z", "#c2485a", 2.4, 0.9);
  g.path("M-4 -9L4 9M4 -9L-4 9", "", "#e2bd63", 1.4, 0.95);
  knob(g, 0, 0, 3.2, 3.6, "#d3a94f", 1, 0.8);
  g.restore();
}
// shield: 0 in front, 1 above its head. salutes: its spear goes up.
function drawSoldier(g, a) {
  g.turn(waddle(a, 7) + (a.tilt || 0), 0, 0);
  g.move(0, -bounces(a, 5));
  const up = a.shield,
    s = a.salutes;
  g.path(`M${f1(-13 + s * 2)} ${f1(2 - s * 9)}L${f1(-15 + s * 3)} ${f1(-44 - s * 9)}`, "", "#8f6440", 2.2, 1);
  g.path(`M${f1(-15 + s * 3)} ${f1(-54 - s * 9)}L${f1(-17.4 + s * 3)} ${f1(-44 - s * 9)}H${f1(-12.6 + s * 3)}Z`, "#d5dbe8", "#6b7390", 0.9, 1);
  solid(g, "M-12 0L-11 -27H4L12 -19L12.6 0Z", WH, 2.4, 0.9);
  g.path("M4 -27L6 -20L12 -19Z", FO, "", 0, 1);
  solid(g, "M-12.2 -6.4H12.5V0H-12.4Z", "#b8404a", 0.8, 0.7);
  g.path("M-7 -6V0M-1.6 -6V0M4 -6V0M9 -6V0", "", "#7a2230", 1, 0.8);
  peep(g, [[-3.4 + a.hx * 0.5, -14 + a.hy * 0.3], [4.8 + a.hx * 0.5, -14 + a.hy * 0.3]], 1.6, 2.6, { lid: a.lid, joy: a.joy });
  g.save();
  g.move(-3.4 + (a.askew || 0) * 3, -26.4 + (a.askew || 0) * 5);
  g.turn(-6 + (a.askew || 0) * 14, 0, 0);
  g.size(0.42, 0.42);
  solid(g, "M-5 -28Q-14 -44 2 -46Q20 -44 10 -28Z", "#c33b46", 2, 0.9);
  solid(g, "M-21 -2C-22 -20 -12 -29.4 1 -29.4C14 -29.4 24 -20 23 -2Q1 3 -21 -2Z", "#b9c0cc", 5, 1.6);
  solid(g, "M-25 -4.4Q1 1.6 27 -4.4L27.6 1.4Q1 8.4 -25.6 1.4Z", "#d3a94f", 1.8, 1.4);
  g.restore();
  if (!a.bare) drawScutum(g, mix(11, 1, up), mix(-13, -37, up), 90 * up, 1);
}
const soldier = (r, x, more) => beast(r, x, r.base, [24, 6, 24, 62], drawSoldier, Object.assign({ shield: 0, salutes: 0, tilt: 0, stride: 26, tempo: 2.3, small: true, sits: 99, flees: 150, legs: 300, askew: 0 }, more));
// A horn that goes round its player once.
function drawCornu(g, a) {
  g.path("M-4 6C-30 14 -40 -26 -12 -38C8 -46 30 -34 34 -20", "", "#8f6a22", 6.4, 1);
  g.path("M-4 6C-30 14 -40 -26 -12 -38C8 -46 30 -34 34 -20", "", "#e2bd63", 3.8, 1);
  g.path("M-25 -14L18 -39", "", "#a9782a", 2.4, 1);
  solid(g, `M30 -23L38 -20Q${f1(46 + a.blows * 2)} -10 ${f1(48 + a.blows * 3)} -4L28 -8Q30 -16 30 -23Z`, "#e2bd63", 1.6, 0.9);
}
function* blows2(r, d, n = 2) {
  const c = put(r, r.m.x + 26 * d, r.fl + 34, [50, 20, 60, 60], drawCornu, { d, k: 0.01, blows: 0, move: (a) => { a.x = r.m.x + 24 * d + r.v.b * 0.4; a.y = r.fl + 34; } });
  slide(r, c, "k", 0.86, 200, spring2);
  r.to({ b: -6 * d, sy: 1.06, oL: 0.8, oR: 0.8, gx: 5 * d, gy: 0 });
  yield r.w8(300);
  for (let i = 0; i < n; i++) {
    r.to({ b: 6 * d, sy: 0.95, oL: 0, oR: 0, c: 0.6 }, 1.4);
    c.blows = 1;
    S.pat();
    for (let k = 0; k < 3; k++) r.later(k * 80, () => r.fx("note", off(r, c, 48 * d, 10, { vx: (60 + k * 24) * d, vy: -20 - k * 16, sway: 3, s: 1.1, life: 0.9 })));
    yield r.w8(300);
    c.blows = 0;
    r.to({ b: -3 * d, sy: 1.04 });
    yield r.w8(170);
  }
  c.leave(r);
  r.to({ b: 0, sy: 1, oL: 1, oR: 1 });
}
// All of them at once: one step, and the ground feels it.
const stamps = (r, all) => {
  for (const s of all) {
    s.sqV = 2.4;
    r.fx("dust", off(r, s, 0, 2, { vx: rnd(-30, 30), vy: -16, s: 0.7, life: 0.4 }));
  }
  S.land(0.4);
};
// Flat on its side, or up again. Whoever lies there lies on the ground, not in it.
const lies2 = (r, s, rot, ms, e) => {
  slide(r, s, "y", r.base + (rot ? 12 : 0), ms, e);
  return slide(r, s, "rot", rot, ms, e);
};
ENDS.legion = {
  // Shield to shield. Nothing gets in there.
  *testudo(r, d, all) {
    r.to({ ear: 1.35, ex: 4, ey: -14, b: 4 * d, brow: 0.5 }, 1.4);
    yield r.w8(200);
    stamps(r, all);
    const n = all.length,
      x0 = all[0].x + 34 * d,
      spot = (i) => x0 + (i * 21 - 8) * d;
    all.forEach((s, i) => {
      s.d = -d;
      slide(r, s, "x", spot(i), clamp(Math.abs(s.x - spot(i)) * 3.4, 420, 1300));
      slide(r, s, "shield", i ? 1 : 0, 380, spring2);
    });
    yield r.w8(600);
    S.pat();
    r.to({ ear: 0.8, ex: 0, ey: 0, b: 0, gx: 6 * d });
    yield r.w8(400);
    // It tries that. A few apples from above.
    r.to({ gy: -6, [d > 0 ? "ex" : "ax"]: -12 * d, [d > 0 ? "ey" : "ay"]: 10, b: -8 * d });
    yield r.w8(200);
    for (let i = 0; i < 4; i++) {
      r.to({ b: (i % 2 ? 9 : -7) * d }, 1.6);
      const k = 1 + (i % (n - 1)),
        f = put(r, ...tipOf(r), [9, 9, 9, 12], (g) => {
          knob(g, 0, 0, 7.4, 7, "#d8504a", 1.8, 0.8);
          g.path("M0 -6Q1 -10 4 -11", "", "#5e3a1e", 1.6, 1);
        }, { vr: 300 });
      arc(r, f, spot(k), r.base + 48, 70, 460).then(() => {
        S.pat();
        all[k].sqV = -2;
        f.g = 900;
        f.vy = 190;
        f.vx = rnd(-120, 120);
        f.low = 7;
        f.bounce = 0.3;
        f.landed = (a) => { if (a.hits > 1) a.leave(r); };
      });
      yield r.w8(230);
    }
    yield r.w8(500);
    glad(r, { gx: 5 * d, b: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(400);
    // Somebody comes by who has always been like that. She stops.
    const t = beast(r, edgeOf(r, d), r.base, [46, 10, 48, 66], drawTortoise, { d: -d, tuck: 0, stride: 17, legs: 420, flees: 60, sits: 99, high: 0 });
    yield slide(r, t, "x", spot(n - 1) + 66 * d, 1900, out);
    yield r.w8(400);
    t.joy = true;
    r.burst("heart", 2, (i) => off(r, t, (-20 - i * 12) * d, 44, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    all[n - 1].d = d;
    yield r.w8(400);
    all[n - 1].d = -d;
    startled(r, { gx: 6 * d });
    yield r.w8(500);
    // The formation gets going. It gets faster.
    const s2 = d > 0 ? -1 : 1;
    all.forEach((s) => { s.d = s2; });
    const far = s2 > 0 ? r.U + 160 : -160;
    all.forEach((s, i) => slide(r, s, "x", far + (spot(i) - spot(0)), clamp(Math.abs(far - spot(0)) * 5, 1800, 4200), inn).then(() => { s.gone = true; }));
    r.to({ gx: 0, gy: 0 });
    yield r.w8(300);
    slide(r, t, "x", far + 160 * d, clamp(Math.abs(far - t.x) * 6.4, 2400, 5400), inn).then(() => { t.gone = true; });
    for (let i = 0; i < 14; i++) {
      r.to({ gx: clamp((all[2].x - r.m.x) / 14, -8, 8), gy: 2, oL: 1.2, oR: 1.2 });
      yield r.w8(130);
    }
    r.to({ gx: 6 * s2, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    yield* nods(r, 1);
  },
  // One, two, three, four, ...
  *mouse2(r, d, all) {
    const last = all[all.length - 1];
    all.pop();
    last.gone = true;
    // It goes along in front of them. Whoever inspects somebody wants to be seen doing it.
    for (const s of all) s.back = true;
    const m = mouse(r, last.x, r.base, { d: -d, flees: 300, sees: [r.m.x, r.fl + 40] }),
      h = put(r, m.x, m.y + 18, [20, 6, 20, 30], (g) => {
        g.size(0.42, 0.42);
        solid(g, "M-5 -28Q-14 -44 2 -46Q20 -44 10 -28Z", "#c33b46", 2, 0.9);
        solid(g, "M-21 -2C-22 -20 -12 -29.4 1 -29.4C14 -29.4 24 -20 23 -2Q1 3 -21 -2Z", "#b9c0cc", 5, 1.6);
        solid(g, "M-25 -4.4Q1 1.6 27 -4.4L27.6 1.4Q1 8.4 -25.6 1.4Z", "#d3a94f", 1.8, 1.4);
      }, { down: 1 });
    h.move = (a) => {
      const [x, y] = headOf(m);
      a.x = m.x + (x + 4) * m.d;
      a.y = m.y + y - 5 * a.down;
      a.gone = m.gone;
      a.rot = m.rot + 6 * a.down * m.d;
    };
    r.to({ brow: 0.6, oL: 0.8, oR: 0.8, gx: 6 * d });
    // It walks along the line. Each of them stamps.
    for (const s of all) {
      yield go(r, s.x - 46 * d, { v: 74, rate: 9, lean: 2, sy: 1.05 });
      r.to({ gx: 6 * d, gy: 3 });
      slide(r, s, "salutes", 1, 120).then(() => slide(r, s, "salutes", 0, 200));
      stamps(r, [s]);
      yield r.w8(260);
      yield* nods(r, 1);
    }
    yield go(r, m.x - 54 * d, { v: 74, rate: 9, lean: 2, sy: 1.05 });
    r.to({ gx: 6 * d, gy: 5, brow: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(900);
    // It pulls in its stomach. One hardly notices.
    m.sqV = 3;
    m.shake = 2;
    yield r.w8(500);
    r.to({ b: 12 * d, gy: 5, oL: 1.2, oR: 0.6 });
    yield r.w8(700);
    // The helmet comes down over its nose.
    slide(r, h, "down", 1.8, 160);
    S.pat();
    yield r.w8(600);
    r.to({ [d > 0 ? "ex" : "ax"]: 15 * d, [d > 0 ? "ey" : "ay"]: 34, b: 9 * d });
    yield r.w8(230);
    yield slide(r, h, "down", 0.4, 200);
    r.to({ gx: 5 * d, gy: 4 });
    yield r.w8(800);
    // All of them look at it. Then it looks away.
    for (const s of all) {
      s.d = d;
      s.sees = [m.x, 10];
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gx: 0, gy: -4, oL: 0.8, oR: 0.8 });
    yield r.w8(600);
    // It has never seen a better soldier.
    const w = put(r, r.m.x, r.fl + 60, [10, 14, 10, 10], (g) => {
      g.path("M-5 -10L0 0L5 -10Z", "#c2485a", "#7a2230", 1, 1);
      knob(g, 0, 5, 6, 6, "#ffd84d", 1.6, 0.9);
      g.path("M-2.4 5.4Q0 2 2.4 5.4", "", "#a9782a", 1.2, 1);
    }, { k: 0.1 });
    slide(r, w, "k", 1, 200, spring2);
    r.to({ gx: 5 * d, gy: 3, [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 30 });
    yield arc(r, w, m.x + 6 * m.d, r.base + 13, 14, 380);
    w.move = (a) => {
      a.x = m.x + 7 * m.d;
      a.y = m.y + 13;
      a.gone = m.gone;
    };
    m.joy = true;
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, gx: 4 * d, bl: 0.4 });
    for (const s of all) slide(r, s, "salutes", 1, 160);
    r.fx("heart", off(r, m, 0, 44, { vy: -24, sway: 5, s: 0.8, life: 1.2 }));
    stamps(r, all);
    yield r.w8(1000);
    for (const s of all) {
      s.salutes = 0;
      s.sees = null;
    }
    // And off, with the smallest one in front.
    m.d = d;
    m.joy = false;
    m.goesOff(d, 120);
    all.forEach((s, i) => r.later(200 + i * 130, () => { s.goesOff(d, 120); }));
    yield r.w8(900);
  },
  // They can do it. Only not while somebody is watching.
  *watched(r, d, all) {
    // Right turn!
    r.to({ ex: 0, ey: -14, ear: 1.25, b: 9 * d, gx: 6 * d, brow: 0.5 }, 1.5);
    yield r.w8(200);
    all.forEach((s, i) => { s.d = i % 2 ? d : -d; });
    all.forEach((s, i) => slide(r, s, "x", s.x + (i % 2 ? -13 : 13) * d, 240, inn));
    yield r.w8(260);
    // They run into each other, and then they fall over, one by one.
    S.crush();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, brow: 0, oL: 1.3, oR: 1.3 });
    for (const s of all) {
      lies2(r, s, 88 * d, 240, inn).then(() => {
        S.pat();
        r.fx("dust", off(r, s, 14 * d, 3, { vx: 30 * d, vy: -14, s: 0.8, life: 0.4 }));
      });
      s.askew = 1;
      yield r.w8(100);
    }
    yield r.w8(500);
    // A corner over its eyes.
    r.to({ ex: -28, ey: 40, ear: 0.7, oL: 0.05, oR: 0.05, sy: 0.9, b: -4 * d });
    yield r.w8(700);
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1, life: 0.9 });
    yield turn(r, 1, 420);
    yield r.w8(200);
    // Nobody is watching.
    for (const s of all) {
      s.askew = 0;
      lies2(r, s, 0, 200, spring2);
      s.d = -d;
    }
    yield r.w8(260);
    const mid = (all[0].x + all[all.length - 1].x) / 2;
    // They stand on each other. They spin. They throw their spears and catch them again.
    const home = all.map((s) => s.x);
    all.forEach((s, i) => {
      if (i < 3) slide(r, s, "x", mid + (i - 1) * 30 * d, clamp(Math.abs(s.x - mid) * 3, 220, 700));
    });
    yield r.w8(240);
    arc(r, all[3], mid - 15 * d, r.base + 34, 50, 320);
    yield arc(r, all[4], mid + 15 * d, r.base + 34, 70, 380);
    S.pat();
    yield arc(r, all[3], mid, r.base + 68, 40, 300);
    for (let i = 0; i < 2; i++) {
      for (const s of all) {
        slide(r, s, "salutes", 1, 120).then(() => slide(r, s, "salutes", 0, 160));
        s.sqV = 1.5;
      }
      r.burst("twinkle", 3, () => off(r, all[3], rnd(-40, 40), rnd(-40, 40), { vy: -10, s: 1, life: 0.6 }));
      yield r.w8(340);
    }
    // It has heard something.
    r.kick({ b: 40 });
    yield r.w8(250);
    for (const [i, s] of all.entries()) {
      arc(r, s, home[i], r.base, 20, 260).then(() => {
        s.rot = 0;
        lies2(r, s, 88 * d, 120, inn);
        s.askew = 1;
      });
    }
    yield r.w8(300);
    yield turn(r, 2, 380);
    r.m.turn = 0;
    S.pat();
    r.to({ ex: 0, ey: 0, sy: 1, oL: 0.8, oR: 0.8, gx: 6 * d, gy: 3, b: 0, ear: 0.8 });
    yield r.w8(700);
    r.to({ oL: 1, oR: 0.3, brow: 0.4 });
    yield r.w8(700);
    // One of them lifts its helmet, and has a look whether it is still looking.
    slide(r, all[2], "rot", 70 * d, 200);
    yield r.w8(400);
    glad(r, { gx: 5 * d, brow: 0 });
    yield r.w8(700);
    for (const s of all) {
      s.askew = 0;
      lies2(r, s, 0, 260, spring2);
      s.joy = true;
    }
    yield r.w8(600);
  },
};
CLIPS.legion = function* (r) {
  const d = yield* stage(r, 330);
  yield* blows2(r, d, 2);
  const all = [0, 1, 2, 3, 4].map((i) => soldier(r, edgeOf(r, d) + i * 40 * d, { d: -d, phase: i * 0.13 })),
    x = (i) => clamp(r.m.x + (92 + i * 42) * d, 20, r.U - 20),
    ms = clamp(Math.abs(all[0].x - x(0)) * 4.4, 1100, 3000);
  all.forEach((s, i) => slide(r, s, "x", x(i), ms, glide));
  r.to({ gx: 7 * d, gy: 2 });
  // Left, right, left, right.
  for (let t = 0; t < ms - 100; t += 230) {
    r.kick({ sy: 0.7 });
    S.step(t % 460 ? 1 : 0);
    yield r.w8(230);
  }
  yield r.w8(160);
  stamps(r, all);
  // One of them faces the other way.
  const odd = all[3];
  odd.d = d;
  yield r.w8(500);
  r.to({ oL: 1.1, oR: 0.6, gx: 7 * d });
  yield r.w8(400);
  r.to({ ear: 1.3, ey: -8 }, 1.3);
  r.kick({ ear: 7 });
  yield r.w8(200);
  odd.d = -d;
  odd.sqV = 3;
  yield r.w8(400);
  r.to({ ear: 0.8, ey: 0, oL: 1, oR: 1 });
  yield* ends(r, "legion", d, all);
  for (const s of all) if (!s.gone && !s.leaving) s.leave(r);
  rest(r);
};

// ---- a spear ----

function drawPilum(g, a) {
  g.turn(-a.aims, 0, 0);
  g.path("M-52 0H8", "", "#6b4526", 4.4, 1);
  g.path("M-52 0H8", "", "#b98a5c", 2.6, 1);
  g.path("M8 0H34", "", "#6b7390", 2.6, 1);
  g.path("M42 0L33 -3.4V3.4Z", "#d5dbe8", "#6b7390", 1, 1);
  if (a.wobbles > 0.05) {
    const w = Math.sin(a.age * 62) * a.wobbles * 7;
    g.path(`M-52 ${f1(w)}Q-20 ${f1(w * 0.4)} 8 0`, "", "#b98a5c", 2, 0.7);
  }
}
// The target: straw, and rings on it.
function drawTarget(g, a) {
  tube(g, "M-20 0L-6 -50M20 0L6 -50", 4, WOOD2, 0.8);
  g.save();
  g.move(0, -58);
  g.turn(a.lean2, 0, 58);
  g.size(0.42, 1);
  knob(g, 0, 0, 34, 34, STRAW, 5, 0.9);
  for (const [q, c] of [[27, "#fbf3e2"], [19, "#c2485a"], [11, "#fbf3e2"], [4.6, "#c2485a"]]) g.oval(0, 0, q, q, c, "", 0, 0.95);
  g.restore();
}
// Back, further back, and off with it. to: [x, y], where its point arrives.
function* hurls(r, d, p, to, high, ms) {
  r.to({ b: -17 * d, [d > 0 ? "ex" : "ax"]: -20 * d, [d > 0 ? "ey" : "ay"]: 4, [d > 0 ? "rx" : "lx"]: 12 * d, sy: 0.96, brow: 0.6, oL: 0.8, oR: 0.8, gx: 6 * d }, 1);
  yield r.w8(420);
  r.to({ b: 21 * d, [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 52, sy: 1.04, rx: 0, lx: 0 }, 1.9);
  yield r.w8(80);
  S.glide();
  r.hat.vx = 180 * d;
  p.move = null;
  const x0 = p.x,
    y0 = p.y;
  let px = x0,
    py = y0;
  yield r.fn("path", ms, (q) => {
    p.x = mix(x0, to[0] - 40 * d, q);
    p.y = mix(y0, to[1], q) + 4 * high * q * (1 - q);
    if (Math.abs(p.x - px) > 0.4) p.aims = (Math.atan2(p.y - py, Math.abs(p.x - px)) * 180) / Math.PI;
    px = p.x;
    py = p.y;
  }, lin);
  r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0, sy: 1 });
}
const pilum = (r, d, more) => {
  const p = put(r, r.m.x, r.fl + 60, [60, 30, 60, 30], drawPilum, Object.assign({ d, aims: 8, wobbles: 0, k: 0.01 }, more));
  p.move = (a) => {
    const [x, y] = d > 0 ? tipOf(r) : [r.m.x - 30 + r.v.ax, r.fl + r.m.y + 74 - r.v.ay];
    a.x = x;
    a.y = y;
  };
  slide(r, p, "k", 1, 200, spring2);
  return p;
};
ENDS.pilum = {
  // Too far is also a kind of far.
  *back2(r, d, t, p) {
    yield* hurls(r, d, p, [d > 0 ? r.U + 140 : -140, r.base + 90], 60, 900);
    p.gone = true;
    r.to({ gx: 8 * d, gy: -3, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    // Clonk.
    S.crush();
    r.kick({ ear: 9 });
    r.to({ oL: 1.5, oR: 1.5, gy: 0 });
    yield r.w8(900);
    r.to({ gx: 0, oL: 1, oR: 0.6 });
    yield r.w8(500);
    // It comes back. Something is on it.
    const q = pilum(r, d, { k: 1, d: -d });
    q.move = null;
    q.x = d > 0 ? r.U + 100 : -100;
    q.y = r.base + 130;
    const w = put(r, q.x, q.y, [30, 20, 30, 40], (g) => drawHat(g, "cowboy", 0), { k: 0.8, sudden: true });
    w.move = (a) => {
      a.x = q.x - 10 * d;
      a.y = q.y - 4;
      a.rot = -q.aims * -d;
    };
    r.to({ gx: 8 * d, gy: -3, oL: 1.7, oR: 1.7 });
    S.glide();
    r.later(330, () => r.to({ sy: 0.5, ear: -0.5, oL: 1.7, oR: 1.7 }, 1.7));
    const x0 = q.x,
      y0 = q.y,
      x1 = clamp(r.m.x - 74 * d, 20, r.U - 20);
    let px = x0,
      py = y0;
    yield r.fn("path", 760, (k) => {
      q.x = mix(x0, x1, k);
      q.y = mix(y0, r.base + 22, k) + 4 * 50 * k * (1 - k);
      if (Math.abs(q.x - px) > 0.4) q.aims = (Math.atan2(q.y - py, Math.abs(q.x - px)) * 180) / Math.PI;
      px = q.x;
      py = q.y;
    }, lin);
    S.pat();
    q.wobbles = 1;
    slide(r, q, "wobbles", 0, 900);
    yield r.w8(400);
    r.to({ sy: 1, ear: 0.8, gx: -7 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(600);
    // That is not how that was meant. But it suits it.
    yield go(r, clamp(q.x + 50 * d, r.lo, r.hi), { v: 70, rate: 9 });
    w.move = null;
    r.to({ gy: -6 });
    hatAway(r, 1900);
    yield arc(r, w, r.m.x - 14, r.fl + 78, 26, 420);
    w.move = (a) => {
      a.x = r.m.x - 14 + r.v.b * 0.8;
      a.y = r.fl + 76 * r.v.sy + 1;
      a.rot = -7 + r.v.b * 0.6;
    };
    r.to({ gy: 0, gx: 0, oL: 0.6, oR: 0.6, brow: 0.4, b: -4 });
    yield r.w8(900);
    w.move = null;
    w.vx = -60 * d;
    w.vy = 190;
    w.g = 700;
    w.vr = 200;
    w.landed = (a) => a.leave(r);
    r.to({ brow: 0, oL: 1, oR: 1, b: 0 });
    yield r.w8(500);
    q.leave(r);
  },
  // It has not let go.
  *holds3(r, d, t, p) {
    r.to({ b: -17 * d, sy: 0.96, brow: 0.6, gx: 6 * d, [d > 0 ? "ex" : "ax"]: -20 * d });
    yield r.w8(450);
    r.to({ b: 21 * d, sy: 1.1, ex: 0, ax: 0 }, 1.9);
    yield r.w8(60);
    S.glide();
    r.to({ oL: 1.8, oR: 1.8, brow: 0, ear: 1.3 });
    r.ground(null);
    const x0 = r.m.x,
      x1 = t.x - 64 * d;
    r.to({ lx: -26 * d, rx: -26 * d, ly: -10, ry: -10, b: 26 * d });
    p.move = (a) => {
      a.x = r.m.x + 24 * d;
      a.y = r.fl + r.m.y + 50;
      a.aims = 0;
    };
    yield r.fn("path", 420, (q) => {
      r.m.x = mix(x0, x1, q);
      r.m.y = 18 * Math.sin(Math.min(1, q * 1.6) * 1.57);
    }, lin);
    S.crush();
    t.shake = 5;
    slide(r, t, "lean2", 14 * d, 90).then(() => slide(r, t, "lean2", 0, 500, spring2));
    r.burst("bit", 9, () => off(r, t, -20 * d, 58, { vx: rnd(-160, 40) * d, vy: rnd(-160, -30), g: 460, vr: rnd(-300, 300), col: STRAW, s: rnd(0.8, 1.6), life: 0.7 }));
    p.wobbles = 1.4;
    // It goes on trembling. So does Tab.
    for (let i = 0; i < 16; i++) {
      const k = 1 - i / 16;
      r.kick({ b: (i % 2 ? 1 : -1) * 170 * k, lx: (i % 2 ? 1 : -1) * 120 * k, rx: (i % 2 ? 1 : -1) * 120 * k });
      p.wobbles = 1.4 * k;
      if (i === 5) r.squeeze = true;
      yield r.w8(70);
    }
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 1.3, b: 6 * d, gx: 0, lx: -8 * d, rx: -8 * d });
    yield r.w8(700);
    // Right in the middle. One has to say that.
    r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(500);
    glad(r, { gx: 4 * d });
    yield r.w8(500);
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0, b: 0 });
    yield r.tw("y", 0, 180, inn);
    r.kick({ sy: -3 });
    r.m.y = 0;
    p.move = null;
    p.leave(r);
  },
  // Whoever has a spear and a garden does not go hungry.
  *skewer(r, d, t, p) {
    yield* hurls(r, d, p, [t.x + 4 * d, r.base + 60], 26, 430);
    S.pat();
    p.wobbles = 1;
    slide(r, p, "wobbles", 0, 700);
    t.shake = 4;
    slide(r, t, "lean2", 11 * d, 90).then(() => slide(r, t, "lean2", 0, 500, spring2));
    r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    // It pulls it out again. And then somebody drops something.
    yield go(r, t.x - 100 * d, { v: 90, rate: 11 });
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, b: 7 * d });
    yield r.w8(200);
    S.pat();
    slide(r, p, "aims", 78, 340);
    p.move = null;
    yield arc(r, p, r.m.x + 40 * d, r.fl + 58, 10, 340);
    p.move = (a) => {
      a.x = r.m.x + 40 * d + r.v.b * 0.5;
      a.y = r.fl + 58 + (a.up2 || 0);
    };
    r.to({ gy: -7, gx: 4 * d, oL: 1.3, oR: 1.3, c: 0.5, b: 0, ex: 0, ax: 0, ear: 1.2 });
    const what = [["#d8504a", 9], ["#f5c542", 8.4], ["#8fbf62", 8.4], ["#a15b9c", 8]],
      on = [];
    for (const [i, [c, q]] of what.entries()) {
      const f = put(r, r.m.x + (40 + (i % 2 ? 5 : -5)) * d, r.Hh + 20, [12, 12, 12, 14], (g) => {
        knob(g, 0, 0, q, q, c, 2, 0.9);
        g.path(`M-${f1(q * 0.4)} -${f1(q * 0.5)}Q0 -${f1(q * 0.8)} ${f1(q * 0.4)} -${f1(q * 0.5)}`, "", WH, 1.6, 0.6);
      }, { g: 1200, vy: -200 });
      // Up with it, at the right moment.
      yield* until(r, () => f.y < r.fl + 160, 1500);
      p.up2 = 16;
      slide(r, p, "up2", 0, 200);
      f.g = f.vy = 0;
      const n = i;
      f.move = (a) => {
        const u = (p.aims * Math.PI) / 180,
          l = 30 - n * 17;
        a.x = nears(a.x, p.x + Math.cos(u) * l * d, 30, 0.016);
        a.y = nears(a.y, p.y + Math.sin(u) * l, 30, 0.016);
      };
      on.push(f);
      S.pat();
      r.kick({ sy: -2 });
      r.burst("drop", 2, () => off(r, f, 0, 0, { vx: rnd(-40, 40), vy: -40, g: 300, s: 0.6, life: 0.5 }));
      yield r.w8(150);
    }
    glad(r, { gy: -2 });
    yield r.w8(400);
    // And now a fire.
    const fire = put(r, clamp(r.m.x + 74 * d, 40, r.U - 40), r.base, [40, 4, 40, 110], drawFire, { k: 0.01, high2: 0.7, high: 26, far: 150, tone: "#ff9a4a", move: (a) => { a.glow = a.k * 0.5; } });
    t.leave(r);
    slide(r, fire, "k", 0.8, 300, spring2);
    slide(r, p, "aims", 6, 600);
    r.to({ gx: 6 * d, gy: 2, oL: 1, oR: 1, c: 0.5 });
    yield r.w8(700);
    for (let i = 0; i < 6; i++) {
      r.fx("steam", off(r, p, (10 + rnd(-24, 20)) * d, 8, { vx: rnd(-8, 8), vy: -30, s: 0.9, life: 0.9 }));
      for (const f of on) slide(r, f, "ky", i % 2 ? 0.8 : 1, 160);
      yield r.w8(230);
    }
    slide(r, p, "aims", 60, 300);
    fire.leave(r);
    yield r.w8(300);
    for (const f of on) {
      f.move = null;
      yield arc(r, f, r.m.x + 6 * d, r.fl + 32, 10, 170);
      f.gone = true;
      r.kick({ sy: -2 });
      r.burst("crumb", 2, () => ({ x: 60 + rnd(-8, 8), y: 84, vx: rnd(-50, 50), vy: -40, g: 420, s: 1, life: 0.6 }));
      yield r.w8(150);
    }
    glad(r, { bl: 0.6 });
    r.fx("heart", { x: 60, y: 16, vy: -26, sway: 5, s: 1, life: 1.2 });
    yield r.w8(800);
    r.to({ bl: 0 });
  },
};
CLIPS.pilum = function* (r) {
  const d = yield* stage(r, 330),
    t = put(r, clamp(r.m.x + 270 * d, 40, r.U - 40), r.base, [36, 4, 36, 100], drawTarget, { lean2: 0, d, back: true });
  yield grows(r, t, 380);
  const p = pilum(r, d);
  r.to({ ear: 1.1, ex: d > 0 ? 6 : 0, ax: d > 0 ? 0 : -6, ey: -4, ay: -4 });
  yield r.w8(400);
  // One eye shut. The other corner, too.
  r.to({ [d > 0 ? "oL" : "oR"]: 0, [d > 0 ? "oR" : "oL"]: 0.9, gx: 7 * d, b: -4 * d, brow: 0.3 });
  for (let i = 0; i < 3; i++) {
    slide(r, p, "aims", i % 2 ? 16 : 5, 260);
    yield r.w8(300);
  }
  r.to({ oL: 0.9, oR: 0.9 });
  yield* ends(r, "pilum", d, t, p);
  if (!p.gone) p.leave(r);
  if (!t.gone && !t.leaving) t.leave(r);
  rest(r);
};

// ---- an arch ----

const SPAN = 62,
  PIER = 46;
// n: how many of its stones are in place. The one in the middle comes last. key: it is there. wet: water runs along the top.
function drawArch(g, a) {
  const T = "#d9c8a4",
    D = "#a38f66";
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) if (a.piers * 3 > i) solid(g, `M${(SPAN - 4) * s} ${-i * 15}H${(SPAN + 26 - (i % 2) * 2) * s}V${-(i + 1) * 15}H${(SPAN - 4 + (i % 2) * 2) * s}Z`, i % 2 ? "#cfbc95" : T, 1.6, 0.9);
  }
  const wedge = (i, more = 0) => {
    const q = (k) => Math.PI + ((i + k) / 7) * Math.PI,
      P = (t, r2) => f1(Math.cos(t) * r2) + " " + f1(-PIER + Math.sin(t) * r2 - more);
    solid(g, `M${P(q(0.02), SPAN - 4)}L${P(q(0.02), SPAN + 24)}Q${P(q(0.5), SPAN + 26)} ${P(q(0.98), SPAN + 24)}L${P(q(0.98), SPAN - 4)}Q${P(q(0.5), SPAN - 2)} ${P(q(0.02), SPAN - 4)}Z`, i % 2 ? "#cfbc95" : T, 1.8, 0.9);
  };
  const order = [0, 6, 1, 5, 2, 4];
  for (let k = 0; k < Math.min(a.n, 6); k++) wedge(order[k]);
  if (a.key) wedge(3);
  // The scaffold, as long as it can not stand by itself.
  if (a.wood > 0.02) {
    g.fade(a.wood);
    g.path(`M${-SPAN + 6} 0V-40M${SPAN - 6} 0V-40M${-SPAN + 6} -30L${SPAN - 6} -30M${-SPAN + 6} -4L${SPAN - 6} -34M${SPAN - 6} -4L${-SPAN + 6} -34M-30 -30V-90M30 -30V-90M0 -30V-100`, "", WOOD2, 3, 1);
    g.fade(1);
  }
  if (a.top > 0.02) {
    // A channel. One looks into it from the front, and at one end there is no wall but a lip, over which the water leaves.
    const h = -PIER - SPAN - 24,
      C = SPAN + 40;
    g.save();
    g.size(a.outlet || 1, 1);
    solid(g, `M${-C + 4} ${h}V${f1(h - 12 * a.top)}H${C - 1}V${h}Z`, "#b7a47c", 1.6, 0.9);
    for (let x = -C + 38; x < C - 10; x += 34) g.path(`M${x} ${h - 4}V${f1(h - 11 * a.top)}`, "", D, 1.2, 0.7);
    waterRuns(g, a);
    solid(g, `M${-C} ${h + 5}V${f1(h - 13 * a.top)}H${-C + 8}V${h - 3.4}H${C + 2}Q${C + 9} ${h - 3.4} ${C + 12} ${h + 1}L${C + 9.5} ${h + 4}Q${C + 5} ${h + 2.4} ${C} ${h + 5}Z`, T, 1.8, 0.9);
    g.restore();
  }
}
// The way of the water, for one that leaves on the right: along the channel, over the lip and down into the tub. q: 0 to 1, how far. Gives
// the place, seen from the foot of the arch, the direction, and how thick it is there.
const TUB = 128; // how far from the middle of the arch the tub stands
function waterAt(q) {
  const h = -PIER - SPAN - 31.5,
    C = SPAN + 40,
    from = -C + 8,
    lip = C + 4,
    all = lip - from + 122,
    u = q * all;
  if (u < lip - from) return [from + u, h, 0, 7.4];
  // From there it falls like anything that is thrown.
  const s = (u - lip + from) / 122,
    t = Math.sqrt(s);
  return [lip + (TUB - lip) * t, h + (-20 - h) * s, Math.atan2(2 * (-20 - h) * t, TUB - lip), mix(7.4, 9.6, Math.min(1, s * 5)) * (1 - 0.28 * s)];
}
// What there is of it now: from dry to wet.
function waterRuns(g, a) {
  const from = a.dry || 0,
    to = a.wet || 0;
  if (to - from < 0.01) return;
  // Where it bends it is looked at more closely.
  const l = [],
    e = [],
    bend = (2 * SPAN + 76) / (2 * SPAN + 198),
    at = [from];
  for (let i = 1; i < 36; i++) {
    const q = i < 16 ? (bend * i) / 16 : bend + (1 - bend) * ((i - 16) / 20) ** 2;
    if (q > from + 0.004 && q < to - 0.004) at.push(q);
  }
  at.push(to);
  const N = at.length - 1;
  for (let i = 0; i <= N; i++) {
    const q = at[i],
      [x, y, k, w] = waterAt(q),
      // Its front is round, and so is its end.
      end = Math.sqrt(clamp(Math.min(to < 0.99 ? (to - q) / 0.05 : 1, from > 0.01 ? (q - from) / 0.05 : 1), 0, 1)),
      half = (w / 2) * end,
      wave = Math.sin(q * 46 - a.age * 13) * 0.8 * end;
    l.push([x + Math.sin(k) * (half + wave), y - Math.cos(k) * (half + wave)]);
    e.push([x - Math.sin(k) * half, y + Math.cos(k) * half]);
  }
  const d = "M" + l.concat(e.reverse()).map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
  g.path(d, "#4f9fd0", "#4f9fd0", 2, 1);
  g.path(d, "#8fd0ee", "", 0, 1);
  // Light on it, that goes along.
  let shine = "";
  for (let i = 0; i < 7; i++) {
    const q = (i / 7 + a.age * 0.42) % 1;
    if (q < from + 0.02 || q > to - 0.05) continue;
    const [x1, y1] = waterAt(q),
      [x2, y2] = waterAt(q + 0.035);
    shine += `M${f1(x1)} ${f1(y1 - 0.8)}L${f1(x2)} ${f1(y2 - 0.8)}`;
  }
  if (shine) g.path(shine, "", WH, 1.5, 0.75);
}
const topOf = (a) => a.y + PIER + SPAN + 24;
ENDS.arch = {
  // One stone is missing. There is only one thing here that has its size.
  *itself2(r, d, a, w) {
    r.to({ gx: 6 * d, gy: -6, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    yield* looksAround(r, 300);
    a.shake = 2;
    r.fx("dust", off(r, a, 0, 100, { vy: 30, s: 0.9, life: 0.6, col: "#cdbb8f" }));
    yield r.w8(300);
    startled(r, { gy: -6 });
    // Up there, quickly, and in.
    r.to({ sy: 0.76 });
    yield r.w8(170);
    r.to({ sy: 1.1 });
    S.glide();
    r.ground(null);
    const x0 = r.m.x;
    r.m.qv = 74;
    r.tw("qx", 0.5, 420, ease);
    r.tw("qy", 0.42, 420, ease);
    yield r.fn("path", 440, (p) => {
      r.m.x = mix(x0, a.x, p);
      r.m.y = mix(0, PIER + SPAN - 24, p) + 150 * p * (1 - p);
    }, lin);
    S.crush();
    a.shake = 3;
    r.squeeze = true;
    r.to({ sy: 1, b: 0, ear: 0, ax: 0, ay: 0 });
    slide(r, a, "wood", 0, 260);
    yield r.w8(500);
    r.squeeze = false;
    // It holds! It holds it!
    r.to({ oL: 1.2, oR: 1.2, gx: 0, gy: 0 });
    yield r.w8(400);
    glad(r);
    yield r.w8(600);
    // And how does it get out of there?
    r.to({ oL: 1.1, oR: 1.1, c: 0.5, gx: 7 });
    yield r.w8(400);
    r.to({ gx: -7 });
    yield r.w8(400);
    r.to({ gx: 0, gy: 5, oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    // A cat walks along the top. That is what such a thing is for.
    const c = cat(r, edgeOf(r, d), r.base, { d: -d, flees: 200 });
    yield slide(r, c, "x", a.x + (SPAN + 60) * d, clamp(Math.abs(c.x - a.x) * 2.4, 700, 1900), glide);
    yield arc(r, c, a.x + (SPAN + 8) * d, topOf(a), 50, 460);
    r.to({ gx: 7 * d, gy: -7 });
    yield slide(r, c, "x", a.x + 4 * d, 700, out);
    r.kick({ sy: -2 });
    c.sees = [a.x, topOf(a) - 60];
    r.to({ gx: 0, gy: -7, oL: 0.9, oR: 0.9 });
    yield r.w8(900);
    c.joy = true;
    r.fx("z", off(r, c, 14, 40, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 }));
    r.to({ oL: 0.5, oR: 0.5, gy: 0 });
    yield r.w8(900);
    // It itches.
    for (let i = 0; i < 5; i++) {
      a.shake = 2 + i;
      r.kick({ b: i % 2 ? 40 : -40 });
      yield r.w8(130);
    }
    r.to({ oL: 0, oR: 0, c: 0.6, sy: 1.1 });
    yield r.w8(330);
    r.squeeze = true;
    S.crush();
    // Everything comes down, in the right order.
    c.joy = false;
    startles(c);
    arc(r, c, a.x + 130 * d, r.base, 60, 560).then(() => c.goesOff(d, 460));
    const fall = [0, 1, 2, 3, 4, 5].map((i) => {
      const t = Math.PI + (([0, 6, 1, 5, 2, 4][i] + 0.5) / 7) * Math.PI;
      return put(r, a.x + Math.cos(t) * SPAN, a.y + PIER - Math.sin(t) * SPAN, [20, 14, 20, 14], (g) => solid(g, "M-15 -10L13 -11L16 9L-14 11Z", i % 2 ? "#cfbc95" : "#d9c8a4", 2.4, 0.9), { g: 1100, vx: rnd(-90, 90), vy: rnd(0, 160), vr: rnd(-260, 260), low: 10, bounce: 0.25, sides: 180 });
    });
    a.n = 0;
    a.top = 0;
    const y0 = r.m.y;
    r.tw("qx", 1, 300, spring2);
    r.tw("qy", 1, 300, spring2);
    yield r.fn("path", 330, (p) => { r.m.y = y0 * (1 - p * p); }, lin);
    r.m.y = 0;
    S.land(0.8);
    r.kick({ sy: -5 });
    r.burst("dust", 9, (i) => ({ x: i * 15, y: 104, vx: (i - 4) * 40, vy: -34, s: 1.4, life: 0.9 }));
    yield r.w8(700);
    r.squeeze = false;
    r.to({ oL: 0.6, oR: 1.2, sy: 1 });
    yield r.w8(500);
    glad(r);
    yield r.w8(500);
    for (const f of fall) f.leave(r);
  },
  // Water has been waiting for that. So has somebody else.
  *water2(r, d, a, w) {
    yield* sets(r, d, a, w);
    slide(r, a, "wood", 0, 400);
    a.outlet = d;
    a.box = [150, 4, 150, 170];
    yield slide(r, a, "top", 1, 400, spring2);
    S.pat();
    r.to({ gx: 6 * d, gy: -6 });
    yield r.w8(300);
    // Up there it is dry. Somebody comes who can do something about that, and has brought a passenger.
    const x = a.x - (SPAN + 12) * d,
      far = clamp(x - 620 * d, -70, r.U + 70),
      c = cloudy(r, far, Math.min(topOf(a) + 74, r.Hh - 46), { wide: 30, grey: 0.8, face: 1, hx: 3 * d, k: far < 0 || far > r.U ? 1 : 0.1 }),
      k = quietly(r, 0.72, far, d, { sees: [x, topOf(a)], sits: 0 });
    if (c.k < 1) slide(r, c, "k", 1, 300, spring2);
    k.move = (q) => {
      q.x = c.x - 3 * d;
      q.y = c.y + 22 + Math.sin(c.age * 3) * 1.4;
    };
    k.comesForward(r);
    slide(r, c, "x", x, clamp(Math.abs(x - far) * 3, 900, 2300), glide);
    yield* until(r, () => {
      r.to({ gx: clamp((c.x - r.m.x) / 16, -8, 8), gy: -7, b: clamp((c.x - r.m.x) / 30, -7, 7) }, 0.7);
      return Math.abs(c.x - x) < 3;
    }, 3000);
    r.to({ b: 3 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(250);
    const tub = put(r, a.x + TUB * d, r.base, [40, 4, 40, 30], (g, q) => {
        g.path(`M-28 ${f1(-6 - 13 * q.full)}Q0 ${f1(-9 - 13 * q.full + Math.sin(q.age * 8))} 28 ${f1(-6 - 13 * q.full)}L22 -2H-22Z`, "#8fd0ee", "#4f9fd0", 1, q.full > 0.02 ? 1 : 0);
        solid(g, "M-34 -20H34V-15Q30 0 18 0H-18Q-30 0 -34 -15Z", "#e8e4da", 2.6, 0.9);
        g.path("M-20 -9Q-10 -3 0 -9Q10 -3 20 -9", "", "#b9b19d", 1.6, 0.8);
      }, { full: 0, back: false, k: 0.1 });
    grows(r, tub, 260);
    // It rains into the channel, and nowhere else.
    const rains = () => r.burst("drop", 3, () => off(r, c, rnd(-20, 20), -4, { vx: 0, vy: rnd(60, 120), g: 420, s: rnd(0.6, 0.9), life: 0.9, into: [x, 34, topOf(a) + 6] }));
    slide(r, c, "grey", 0.1, 3600);
    slide(r, c, "wide", 24, 3600);
    for (let i = 0; i < 3; i++) {
      rains();
      yield r.w8(110);
    }
    S.glide();
    const runs = slide(r, a, "wet", 1, 2100, lin);
    for (let i = 0; !runs.done; i++) {
      rains();
      r.to({ gx: clamp((a.x + waterAt(a.wet)[0] * d - r.m.x) / 30, -8, 8), gy: a.wet > 0.7 ? 3 : -5, b: 4 * d }, 0.7);
      yield r.w8(110);
    }
    slide(r, tub, "full", 1, 1500);
    for (let i = 0; i < 7; i++) {
      rains();
      if (i % 2) r.burst("drop", 3, () => off(r, tub, rnd(-20, 20), 22, { vx: rnd(-60, 60), vy: rnd(-110, -40), g: 420, s: rnd(0.6, 1), life: 0.6 }));
      yield r.w8(140);
    }
    glad(r, { gx: 6 * d });
    // Now the passenger wants to get off. Whee.
    k.move = null;
    k.joy = true;
    yield arc(r, k, x + 4 * d, topOf(a) + 5, 26, 420);
    S.pat();
    r.burst("drop", 5, () => off(r, k, rnd(-14, 14), 4, { vx: rnd(-90, 90), vy: rnd(-150, -60), g: 480, s: rnd(0.6, 1), life: 0.6 }));
    c.joy = true;
    r.to({ gy: -7, oL: 1.3, oR: 1.3, c: 0.5 });
    const q0 = 0.075;
    yield r.fn("rides", 1900, (p) => {
      // It gets faster and faster.
      const q = mix(q0, 0.985, 0.42 * p + 0.58 * p * p * p),
        [u, v, turn] = waterAt(q);
      k.x = a.x + (u - Math.sin(turn) * 3) * d;
      k.y = a.y - v + 1 + 3 * Math.sin(turn);
      k.rot = nears(k.rot, ((turn * 180) / Math.PI) * 0.62 * d, 14, 0.016);
      r.g.gx = clamp((k.x - r.m.x) / 30, -8, 8);
      r.g.gy = clamp(-(k.y - r.fl - 40) / 14, -7, 5);
    }, lin);
    k.rot = 0;
    k.y = r.base + 9;
    S.pat();
    r.burst("drop", 12, () => off(r, tub, rnd(-20, 20), 24, { vx: rnd(-160, 160), vy: rnd(-260, -80), g: 520, s: rnd(0.7, 1.2), life: 0.8 }));
    r.actors = r.actors.filter((q) => q !== tub).concat(tub);
    yield* quacks(r, k, 2, { ms: 170 });
    glad(r, { gx: 6 * d, gy: 2 });
    for (let i = 0; i < 4; i++) {
      slide(r, k, "y", r.base + (i % 2 ? 9 : 13), 240);
      yield r.w8(260);
    }
    // It has nothing left, and has never felt so light.
    c.hx = 3 * d;
    slide(r, c, "y", r.Hh + 90, 2600, inn);
    slide(r, c, "x", clamp(c.x + 260 * d, 0, r.U), 2600, inn).then(() => { c.gone = true; });
    r.to({ gx: clamp((c.x - r.m.x) / 16, -8, 8), gy: -7, oL: 1, oR: 1, c: 0.5 });
    a.dry = 0.001;
    yield slide(r, a, "dry", 1, 1300, lin);
    yield r.w8(500);
    k.leave(r);
    tub.leave(r);
  },
  // It stands. One only must not lean on it.
  *leans3(r, d, a, w) {
    yield* sets(r, d, a, w);
    slide(r, a, "wood", 0, 500);
    yield r.w8(700);
    r.to({ sy: 1.08, b: -6 * d, gx: 6 * d, gy: -4, oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    glad(r, { gx: 3 * d });
    yield r.w8(400);
    // Two thousand years, at least. It pats it.
    yield go(r, a.x - (SPAN + 62) * d, { v: 60, rate: 9 });
    for (let i = 0; i < 2; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: 20, b: 9 * d });
      yield r.w8(130);
      a.shake = 1;
      S.pat();
      r.to({ b: 3 * d });
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 13 * d, gx: 0, oL: 0.7, oR: 0.7, brow: 0.2 });
    yield r.w8(700);
    // Tick.
    grit(r, a, 4, 26, 98, 108);
    a.shake = 2;
    r.to({ gx: 5 * d, gy: -4, oL: 1.2, oR: 0.9 });
    yield r.w8(500);
    // It takes itself away again, very slowly.
    yield* backsOff(r, d, 40);
    for (let i = 0; i < 4; i++) {
      a.shake = 3 + i * 2;
      grit(r, a, 5, 66, 50, 110);
      yield r.w8(230);
    }
    // And?
    r.to({ sy: 0.8, oL: 1.6, oR: 1.6, brow: -0.6 });
    yield r.w8(700);
    r.squeeze = true;
    yield r.w8(500);
    r.squeeze = false;
    r.to({ oL: 0.9, oR: 0.3, brow: 0, sy: 0.9 });
    yield r.w8(500);
    // It is still there. It really is.
    glad(r, { sy: 1.04, ear: 1.2, ex: 6, ey: -10 });
    r.jump(210);
    r.burst("twinkle", 5, () => off(r, a, rnd(-70, 70), rnd(40, 130), { vy: -8, s: 1, life: 0.8 }));
    yield r.w8(700);
    // It walks through it. As one does.
    r.to({ ex: 0, ey: 0, oL: 0, oR: 0, c: -1 });
    yield go(r, clamp(a.x + (SPAN + 70) * d, r.lo, r.hi), { v: 76, rate: 10, lean: 2, sy: 1.06 });
    r.to({ gx: -6 * d, gy: -3 });
    yield r.w8(600);
  },
};
// What trickles out of the joints.
function grit(r, a, n, wide, low, high) {
  r.burst("bit", n, () => off(r, a, rnd(-wide, wide), rnd(low, high), { vx: rnd(-10, 10), vy: rnd(0, 30), g: 520, vr: rnd(-300, 300), col: pick(["#e2cf9f", "#cdb98a", "#b8a274"]), s: rnd(0.5, 1), life: rnd(0.5, 0.75) }));
}
// The last stone goes in from above. It is the one that holds all the others.
function* sets(r, d, a, w) {
  r.to({ gx: 6 * d, gy: -7, oL: 1, oR: 1 });
  const k = put(r, a.x, topOf(a) + 70, [18, 20, 18, 124], (g) => {
    g.path("M0 -14V-120", "", "#a9744a", 2, 1);
    solid(g, "M-16 -12Q0 -15 16 -12L11 14Q0 12 -11 14Z", "#e2d2ad", 2.4, 0.9);
  }, { back: true });
  yield slide(r, k, "y", topOf(a) - 14, 900, ease);
  yield r.w8(200);
  k.gone = true;
  a.key = true;
  S.crush();
  a.shake = 3;
  r.kick({ sy: 2 });
  r.burst("dust", 4, (i) => off(r, a, i % 2 ? 17 : -17, 122, { vx: i % 2 ? rnd(12, 40) : rnd(-40, -12), vy: -10, s: 0.8, life: 0.5, col: "#cdbb8f" }));
  grit(r, a, 6, 18, 96, 104);
  yield r.w8(400);
}
CLIPS.arch = function* (r) {
  const d = yield* stage(r, 372),
    a = put(r, clamp(r.m.x + 200 * d, d > 0 ? 112 : 172, r.U - (d > 0 ? 172 : 112)), r.base, [106, 4, 106, 170], drawArch, { piers: 0, n: 0, key: false, wood: 0, top: 0, wet: 0, back: true, d: 1 });
  r.to({ gx: 6 * d });
  // Stone by stone. It directs, and somebody else must have carried them.
  for (let i = 1; i <= 3; i++) {
    a.piers = i / 3;
    a.shake = 1.4;
    S.pat();
    r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 16 : 4) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 14 : 0, b: (i % 2 ? 6 : 1) * d });
    r.burst("dust", 2, (k) => off(r, a, (k ? 1 : -1) * 72, i * 14, { vx: (k ? 30 : -30), vy: -14, s: 0.8, life: 0.5, col: "#cdbb8f" }));
    yield r.w8(260);
  }
  slide(r, a, "wood", 1, 260);
  yield r.w8(260);
  for (let i = 1; i <= 6; i++) {
    a.n = i;
    a.shake = 1.2;
    S.pat();
    r.to({ gy: -Math.min(7, i * 1.4), [d > 0 ? "ex" : "ax"]: (i % 2 ? 16 : 4) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 6 : -8, b: (i % 2 ? 6 : 1) * d });
    yield r.w8(230);
  }
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gy: -6 });
  // It looks at a plan. It turns it round.
  const w = put(r, r.m.x + 24 * d, r.fl + 34, [22, 18, 22, 18], (g) => {
    solid(g, "M-19 -14H19V14H-19Z", "#f1e4c8", 1.4, 0.8);
    g.path("M-12 9V2C-12 -12 12 -12 12 2V9M-15 9H15M0 -9V-5", "", "#8f6526", 1.7, 1);
  }, { k: 0.1, move: (q) => { q.x = r.m.x + 24 * d + r.v.b * 0.4; q.y = r.fl + 34; } });
  slide(r, w, "k", 1, 220, spring2);
  r.to({ gy: 5, gx: 3 * d, oL: 0.9, oR: 0.9 });
  yield r.w8(500);
  yield slide(r, w, "rot", 180, 260);
  yield r.w8(400);
  yield slide(r, w, "rot", 360, 260);
  w.rot = 0;
  yield* nods(r, 1);
  w.leave(r);
  yield* ends(r, "arch", d, a, w);
  if (r.m.y) {
    yield r.tw("y", 0, 260, inn);
    r.kick({ sy: -3 });
  }
  if (!a.gone) a.leave(r);
  rest(r);
};

// ---- the chariot ----

function drawChariot(g, a) {
  g.turn(a.tip, 0, -14);
  tube(g, "M18 -20Q50 -22 84 -30", 3.4, WOOD2, 0.8);
  if (!a.lost) wheel(g, 0, -15, 14, a.x * 4.1 * a.d, "#c98a3e", BRASS, 8, 0.2);
}
// The front of it, which hides whoever stands in there up to the belt.
function drawCar(g, a) {
  g.turn(a.tip, 0, -14);
  solid(g, "M-30 -16H24Q36 -18 38 -34L41 -58Q36 -64 28 -60Q22 -40 6 -37H-30Q-34 -26 -30 -16Z", "#c2485a", 4, 1);
  g.path("M-27 -21H22Q31 -23 33 -36L36 -56", "", "#f0c04a", 2.4, 1);
  g.path("M-18 -29Q-10 -36 -2 -29M-10 -33V-26", "", "#f0c04a", 1.8, 0.9);
  if (!a.lost) wheel(g, -4, -15, 14.6, a.x * 4.1 * a.d, "#d99a4a", BRASS, 8, 0.2);
}
// It drives, and Tab stands in it.
function* races(r, c, f, p, x, ms, e = ease) {
  const x0 = c.x;
  let last = 0;
  yield r.fn("drive", ms, (q) => {
    const was = c.x;
    c.x = f.x = mix(x0, x, q);
    const v = Math.abs(c.x - was);
    if (p) p.x = c.x + 128 * c.d;
    r.m.x = c.x - 6 * c.d;
    r.m.y = 17 + Math.abs(Math.sin(c.x * 0.08)) * Math.min(5, v * 0.7);
    c.tip = f.tip = Math.sin(c.x * 0.08) * Math.min(3, v * 0.4);
    r.g.b = clamp(-v * 1.5 * c.d, -15, 15);
    if (Clock.now - last > 80 && v > 2) {
      last = Clock.now;
      r.fx("dust", off(r, c, -22 * c.d, 4, { vx: -60 * c.d, vy: -24, s: 1, life: 0.5 }));
    }
  }, e);
}
ENDS.chariot = {
  // That horse has other interests.
  *cat2(r, d, c, f, p, rein) {
    yield* races(r, c, f, p, clamp(c.x + 200 * d, 150, r.U - 150), 1300);
    r.to({ gx: 5 * d, oL: 1, oR: 1, b: 0 });
    yield r.w8(300);
    const k = cat(r, edgeOf(r, d), r.base, { d: -d, flees: 620 });
    yield slide(r, k, "x", p.x + 120 * d, 900, out);
    startles(k);
    p.sees = [k.x, 30];
    p.ear = 20;
    r.fx("bang", off(r, p, 10 * d, 66, { vy: -18, s: 1.1, life: 0.6 }));
    r.fx("bang", off(r, k, 0, 66, { vy: -18, s: 1.1, life: 0.6 }));
    r.to({ gx: 6 * d, oL: 1.5, oR: 1.5 });
    yield r.w8(600);
    // The other way round, then.
    k.d = d;
    k.goesOff(d, 620);
    yield r.w8(60);
    r.to({ ear: 1.35, oL: 1.7, oR: 1.7, brow: -0.6 });
    r.squeeze = false;
    S.glide();
    yield* races(r, c, f, p, d > 0 ? r.U - 150 : 150, clamp(Math.abs((d > 0 ? r.U - 150 : 150) - c.x) * 1.6, 500, 1500), inn);
    // It stops. Everything else does not.
    S.crush();
    rein.gone = true;
    p.goesOff(d, 620);
    slide(r, c, "tip", 24 * d, 160).then(() => slide(r, c, "tip", 0, 400, spring2));
    slide(r, f, "tip", 24 * d, 160).then(() => slide(r, f, "tip", 0, 400, spring2));
    r.squeeze = true;
    r.ground(null);
    const x0 = r.m.x,
      y0 = r.m.y,
      x1 = d > 0 ? r.hi : r.lo;
    yield r.fn("path", 360, (q) => {
      r.m.x = mix(x0, x1, q);
      r.m.y = y0 * (1 - q * q) + 160 * q * (1 - q);
      r.m.spin = 90 * d * q;
    }, lin);
    r.m.y = 0;
    S.land(0.7);
    dust(r, 5);
    yield r.w8(700);
    r.squeeze = false;
    r.tw("spin", 0, 260);
    r.kick({ sy: 3 });
    r.to({ b: 0, oL: 0.6, oR: 1.1, gx: 6 * d, brow: 0 });
    yield r.w8(700);
    // One horse less. One victory more: there is nobody else in the race.
    r.to({ gx: 0 });
    yield* looksAround(r, 300);
    glad(r, { ear: 1.2, ex: 6, ey: -10 });
    r.jump(180);
    yield r.w8(600);
  },
  // One of the wheels is faster than the whole.
  *wheel2(r, d, c, f, p, rein) {
    yield* races(r, c, f, p, clamp(c.x + 160 * d, 150, r.U - 150), 1100, inn);
    S.pat();
    c.lost = f.lost = true;
    const w = put(r, c.x - 4 * d, r.base + 15, [18, 16, 18, 18], (g, a) => wheel(g, 0, 0, 14.6, a.roll, "#d99a4a", BRASS, 8, 0.2), { roll: 0, d: 1 });
    const goes = r.fn("wheel2", 1700, (q) => {
      w.x = mix(c.x, clamp(c.x + 260 * d, 40, r.U - 40), ease(q));
      w.roll = w.x * 4;
    }, lin);
    // It has not noticed yet.
    slide(r, c, "tip", 9 * d, 200);
    slide(r, f, "tip", 9 * d, 200);
    r.burst("spark", 6, () => off(r, c, -10 * d, 4, { vx: -rnd(40, 160) * d, vy: rnd(-90, -10), s: 1, life: 0.35 }));
    p.lean = 10;
    const x0 = c.x;
    yield r.fn("drive", 800, (q) => {
      c.x = f.x = x0 + 60 * d * (1 - (1 - q) ** 2);
      p.x = c.x + 128 * c.d;
      r.m.x = c.x - 6 * c.d;
      r.m.y = 9;
      r.g.b = 12 * d * q;
    }, lin);
    r.to({ gx: 7 * d, oL: 1.3, oR: 1.3 });
    watch(r, w.x, w.y);
    yield goes;
    // There it goes. It has a wreath of its own, over there.
    r.to({ gx: 7 * d, oL: 0.8, oR: 1.2 });
    slide(r, w, "roll", w.roll + 26, 200).then(() => slide(r, w, "roll", w.roll - 14, 240));
    yield r.w8(600);
    yield slide(r, w, "kx", 0.2, 260);
    w.kx = 1;
    w.ky = 0.24;
    w.y = r.base + 4;
    S.pat();
    p.d = -d;
    p.sees = [r.m.x, r.fl + 60];
    yield r.w8(500);
    r.to({ gx: 5 * d, b: 0, oL: 0.6, oR: 0.6 });
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1, life: 0.9 });
    yield r.w8(500);
    // Out, and into the wheel's place. It has been round before.
    r.jump(140);
    const x1 = r.m.x;
    r.tw("y", 0, 280);
    yield r.tw("x", clamp(x1 - 74 * d, r.lo, r.hi), 300);
    r.to({ gx: 6 * d, sy: 0.9 });
    yield r.w8(300);
    p.d = d;
    r.to({ [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: 30, b: 20 * d, brow: 0.5, oL: 0.8, oR: 0.8 });
    yield r.w8(200);
    slide(r, c, "tip", 0, 260);
    slide(r, f, "tip", 0, 260);
    const from = r.m.x,
      way = clamp(from + 110 * d, r.lo, r.hi) - from,
      c0 = c.x;
    r.dir = d;
    r.rate = 9;
    r.to({ ga: 0.8 });
    sweat(r, -d);
    yield r.fn("path", 1600, (q) => {
      r.m.x = from + way * q;
      c.x = f.x = c0 + way * q;
      p.x = c.x + 128 * c.d;
    });
    r.to({ ga: 0, b: 0, ex: 0, ey: 0, ax: 0, ay: 0, brow: 0 });
    p.glad = 1;
    glad(r, { gx: 5 * d });
    yield r.w8(700);
    w.leave(r);
  },
  // There is no hurry.
  *snail2(r, d, c, f, p, rein) {
    // Its horse sits down. It has had enough.
    p.halt = true;
    p.d = -d;
    p.sees = [r.m.x, r.fl + 60];
    r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(700);
    r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, b: 7 * d, brow: 0.4 });
    yield r.w8(400);
    p.lid = 0;
    p.d = d;
    rein.gone = true;
    S.pat();
    p.goesOff(d, 120);
    r.to({ ex: 0, ax: 0, b: 0, brow: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(900);
    r.to({ gx: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(600);
    // Somebody comes by who has time.
    const s = beast(r, c.x - 210 * d, r.base, [36, 10, 36, 46], drawSnail, { d, stride: 40, flees: 60, over: false, sits: 99, legs: 900, k: 0.01 });
    slide(r, s, "k", 0.9, 300, spring2);
    r.actors = [s].concat(r.actors.filter((a) => a !== s));
    s.back = true;
    yield slide(r, s, "x", c.x + 96 * d, 2300, lin);
    r.to({ gx: 6 * d, gy: 2, oL: 1.2, oR: 1.2 });
    s.d = -d;
    yield r.w8(500);
    s.d = d;
    s.x += 8 * d;
    s.back = false;
    const rope = put(r, c.x, r.base + 26, [160, 60, 160, 60], (g, a) => {
      const u = (c.x + 60 * d - a.x),
        v = s.x - 6 * d - a.x;
      g.path(`M${f1(u)} -2Q${f1((u + v) / 2)} 10 ${f1(v)} 8`, "", "#8f6a3c", 3, 1);
      g.path(`M${f1(u)} -2Q${f1((u + v) / 2)} 10 ${f1(v)} 8`, "", "#d9b466", 1.6, 1);
    }, { move: (a) => { a.x = c.x; } });
    yield r.w8(300);
    // Off. One can see it, if one looks for a long time.
    r.to({ brow: 0.3, gx: 5 * d, b: -4 * d, ear: 1.2 });
    const pulls = function* (way, ms, e) {
      const x0 = c.x;
      yield r.fn("drive", ms, (q) => {
        c.x = f.x = mix(x0, clamp(x0 + way * d, 60, r.U - 60), q);
        s.x = c.x + 104 * d;
        r.m.x = c.x - 6 * d;
        r.m.y = 17;
        r.g.b = clamp(-(way / ms) * 40 * d, -16, 16);
      }, e);
    };
    yield* pulls(14, 2000, lin);
    r.to({ oL: 0.4, oR: 0.4, brow: 0 });
    r.fx("z", { x: 90, y: 20, vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 });
    yield* pulls(7, 1100, lin);
    // It has only been warming up.
    s.sqV = -3;
    s.shake = 3;
    r.burst("puff", 4, () => off(r, s, -20 * d, 6, { vx: -rnd(20, 70) * d, vy: -20, s: 0.9, grow: 0.5, life: 0.5 }));
    startled(r, { gx: 6 * d });
    yield r.w8(400);
    S.glide();
    r.to({ oL: 1.7, oR: 1.7, ear: 1.35, sy: 0.92 });
    r.burst("dash", 5, () => ({ x: 60 + rnd(-30, 60) * d, y: rnd(30, 100), vx: -280 * d, vy: 0, s: 1.1, life: 0.3 }));
    yield* pulls(330, 900, ease);
    S.crush();
    r.to({ b: 14 * d });
    yield r.w8(200);
    r.to({ b: 0, sy: 1, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    s.d = -d;
    r.to({ gx: 6 * d, gy: 3 });
    yield r.w8(400);
    glad(r, { gx: 5 * d, bl: 0.4 });
    r.fx("heart", off(r, s, 0, 44, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(900);
    rope.gone = true;
    s.leave(r);
  },
};
CLIPS.chariot = function* (r) {
  const d = yield* stage(r, 430),
    x = clamp(r.m.x + 70 * d, 60, r.U - 60),
    c = put(r, x, r.base, [60, 4, 96, 80], drawChariot, { d, tip: 0, lost: false, back: true }),
    f = put(r, x, r.base, [60, 4, 60, 80], drawCar, { d, tip: 0, lost: false });
  grows(r, c, 380);
  yield grows(r, f, 380);
  // The fastest horse that there was.
  const p = pup(r, edgeOf(r, d), r.base, { d: -d, legs: 900, flees: 320 }),
    rein = put(r, x, r.base + 46, [170, 60, 170, 60], (g, a) => {
      const hx = r.m.x + 24 * d - a.x,
        hy = -(r.fl + r.m.y + 34 - a.y),
        px = p.x + 16 * p.d - a.x,
        py = -(p.y + 36 - a.y);
      g.path(`M${f1(hx)} ${f1(hy)}Q${f1((hx + px) / 2)} ${f1(Math.max(hy, py) + 12)} ${f1(px)} ${f1(py)}`, "", "#6b4526", 2.6, 1);
    }, { move: (a) => { a.x = c.x; }, k: 0.001 });
  r.to({ gx: 7 * d });
  yield slide(r, p, "x", x + 128 * d, clamp(Math.abs(p.x - x) * 2.4, 700, 2000), glide);
  p.d = d;
  p.glad = 1;
  yield r.w8(400);
  // In with it.
  yield go(r, x - 70 * d, { v: 80, rate: 10 });
  r.jump(160);
  const x0 = r.m.x;
  yield r.fn("path", 380, (q) => {
    r.m.x = mix(x0, x - 6 * d, q);
    r.m.y = 17 * q + 110 * q * (1 - q);
  }, lin);
  r.kick({ sy: -3 });
  c.sqV = f.sqV = -2;
  rein.k = 1;
  p.glad = 0;
  r.to({ gx: 6 * d, brow: 0.4, oL: 0.8, oR: 0.8, ear: 1.1 });
  yield r.w8(400);
  r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, b: 6 * d }, 1.6);
  S.pat();
  yield r.w8(140);
  r.to({ ex: 0, ax: 0 });
  yield* ends(r, "chariot", d, c, f, p, rein);
  r.tws.delete("drive");
  if (r.m.y) {
    r.jump(130);
    r.tw("x", clamp(r.m.x - 60 * d, r.lo, r.hi), 300);
    yield r.tw("y", 0, 280);
    r.kick({ sy: -3 });
  }
  r.to({ b: 0 });
  if (!rein.gone) rein.gone = true;
  if (!p.gone && !p.leaving) p.leave(r);
  c.leave(r);
  f.leave(r);
  rest(r);
};

// ---- in the arena ----

// The cat, as large as it feels. mane: made of straw, and held by a ribbon.
function drawLion(g, a, r) {
  if (a.dim > 0) {
    if (a.dim < 1) veiled(g, 1 - a.dim, () => { drawMane(g, a, r); });
  } else drawMane(g, a, r);
}
function drawMane(g, a, r) {
  drawCat(g, a, r);
  const [x, y] = headOf(a),
    k = a.mane;
  if (k < 0.02) return;
  g.save();
  g.move(x - 2, -y + 11);
  g.turn(a.lean * 0.3 + (a.askew || 0) * 24, 0, 0);
  for (let i = 0; i < 17; i++) {
    const t = (i / 17) * 6.283 + 0.2,
      l = (i % 2 ? 9 : 12) * k + Math.sin(a.age * 3 + i) * 0.7,
      u = Math.cos(t),
      v = Math.sin(t);
    solid(g, `M${f1(u * 13 - v * 4)} ${f1(v * 13 + u * 4)}L${f1(u * (13 + l))} ${f1(v * (13 + l))}L${f1(u * 13 + v * 4)} ${f1(v * 13 - u * 4)}Z`, i % 2 ? "#c9852f" : "#e0a53f", 1, 0.7);
  }
  g.restore();
}
// An arch in a wall, high enough for a helmet. What is in it is behind the frame, and behind the bars.
const PORT = "M-54 0V-86C-54 -157 54 -157 54 -86V0Z",
  PORTAL = "M-67 0V-86C-67 -174 67 -174 67 -86V0H54V-86C54 -157 -54 -157 -54 -86V0Z";
function drawFrame(g) {
  solid(g, PORTAL, "#d9c8a4", 3, 0.9);
  let k = "";
  for (const s of [-1, 1]) {
    for (const y of [-22, -44, -66, -88]) k += `M${54 * s} ${y}H${67 * s}`;
    k += `M${47 * s} -117L${58 * s} -126M${27 * s} -133L${33 * s} -146`;
  }
  g.path(k, "", "#a8946c", 1.6, 0.8);
  solid(g, "M-8 -154H8L6 -137H-6Z", "#e6d8b8", 1.8, 0.9);
}
function drawPort(g, a) {
  g.path(PORT, "#2b2740", "", 0, 1);
  // How thick the wall is.
  g.path("M-54 0V-86C-54 -157 54 -157 54 -86V-84C51 -145 -45 -145 -45 -84V-5Z", "#8f7f63", "", 0, 1);
  g.path("M-45 -5L-54 0H54V-5Z", "#6f6350", "", 0, 1);
  if (a.eyes) for (const u of [-7, 7]) g.oval(u, -34, 3.4, 4.4 * a.eyes, "#ffe08a", "", 0, 1);
  drawFrame(g);
}
// The bars. up2: how far they have been pulled. holds: somebody is in there, and then this is what is in front of them: some
// shade, the bars, and the frame. The tip of its corner can come through between two of them. Then it is in front of the bar there.
function drawBars(g, a, r) {
  g.save();
  g.clip(PORT);
  if (a.holds) {
    g.path(PORT, "#2b2740", "", 0, 0.16);
    g.path("M-54 -80V-160H54V-80C48 -128 -30 -132 -40 -70L-42 0H-54Z", "#2b2740", "", 0, 0.26);
  }
  const y = -a.up2 * 140;
  let d = "";
  const [u, t] = a.holds && r.tip ? [r.tip[0] - a.x, a.y - r.tip[1]] : [0, 0];
  for (const x of [-40, -24, -8, 8, 24, 40]) d += x === 40 && u > 41 ? `M${x} ${f1(y)}V${f1(t + 9)}M${x} ${f1(t - 8)}V-160` : `M${x} ${f1(y)}V-160`;
  for (const v of [-20, -70, -114]) d += `M-54 ${f1(v + y)}H54`;
  g.path(d, "", "#4b5160", 5, 1);
  g.path(d, "", "#8d95a6", 2.8, 1);
  for (const x of [-40, -24, -8, 8, 24, 40]) g.path(`M${x - 3.6} ${f1(y - 5)}L${x} ${f1(y + 3)}L${x + 3.6} ${f1(y - 5)}Z`, "#8d95a6", "#4b5160", 0.8, 1);
  g.restore();
  if (a.holds) drawFrame(g);
}
// In there, and out again. It is a step farther away.
function* stepsIn(r, bars, on) {
  r.m.qv = 110;
  r.jump(150);
  const k = on ? 0.9 : 1;
  r.tw("qx", k, 340);
  r.tw("qy", k, 340);
  if (on) r.tw("x", bars.x, 300);
  if (on) yield r.w8(150);
  bars.holds = on;
  bars.back = !on;
  if (on) bars.comesForward(r);
  yield r.w8(on ? 260 : 420);
}
// Somebody very important, on a box, with a thumb.
function drawEmperor(g, a, r) {
  solid(g, "M-34 0H34V-34H-34Z", "#c2485a", 3, 0.9);
  solid(g, "M-38 -34H38V-40H-38Z", "#e2bd63", 1.4, 0.9);
  g.path("M-28 -10Q-14 -22 0 -10Q14 -22 28 -10", "", "#e2bd63", 2, 0.9);
  g.save();
  g.move(0, -39);
  drawPenguin(g, a, r);
  g.path("M-12 -34Q0 -26 12 -33L15 -4Q0 2 -15 -4Z", "#8a5fc0", "#5c3a8c", 1.2, 0.9);
  g.path("M-9 -47Q0 -53 9 -47", "", "#8fae58", 3, 1);
  for (const s of [-1, 1]) for (const i of [0, 1]) g.path(`M${(3 + i * 5) * s} ${-50.6 + i * 1.8}Q${(6 + i * 5) * s} ${-55 + i * 2} ${(9 + i * 4) * s} ${-51 + i * 3}`, "#a5bf6c", "#5b7a3c", 0.8, 1);
  // The thumb is on a stick, so that they can see it from the last row.
  g.save();
  g.move(17, -20);
  g.turn(a.thumb, 0, 0);
  tube(g, "M0 0V-20", 2.4, WOOD2, 0.7);
  g.move(0, -30);
  g.turn(-a.thumb + a.hand2, 0, 0);
  solid(g, "M-8 -2Q-9 -6 -5 -6L-3 -15Q1 -16 2 -12L1 -6H9Q12 -5 11 -2Q12 1 10 3Q11 6 8 8H-4Q-8 8 -8 4Z", "#ffd9b0", 1.6, 0.9);
  g.path("M2 -2H9M2 2H9.4M2 5.6H8", "", "#c98a5a", 1, 0.9);
  g.restore();
  g.restore();
}
ENDS.arena = {
  // It is purring. That is worse.
  *purrs(r, d, l, gate, bars, e) {
    // It rubs itself against everything that has a corner.
    r.squeeze = true;
    r.to({ sy: 0.8, b: -8 * d });
    yield slide(r, l, "x", r.m.x + 52 * d, 700);
    yield r.w8(400);
    l.joy = true;
    for (let i = 0; i < 3; i++) {
      slide(r, l, "x", r.m.x + (i % 2 ? 58 : 42) * d, 260);
      r.kick({ b: (i % 2 ? 30 : -50) * d });
      r.fx("heart", off(r, l, 0, 70, { vy: -24, sway: 5, s: 0.8, life: 1.1 }));
      yield r.w8(300);
      if (!i) {
        r.squeeze = false;
        r.to({ oL: 0.2, oR: 1.3, gx: 5 * d, gy: 2 });
      }
    }
    r.to({ oL: 1.2, oR: 1.2, sy: 1, b: 0 });
    yield r.w8(400);
    glad(r, { gx: 4 * d });
    // It scratches it behind the ear. Its mane comes off.
    for (let i = 0; i < 4; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 24 : 15) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 24 : 14, b: (i % 2 ? 10 : 6) * d });
      slide(r, l, "askew", (i + 1) * 0.3, 160);
      yield r.w8(200);
    }
    slide(r, l, "mane", 0, 160);
    r.burst("bit", 10, () => off(r, l, -20 * d, 50, { vx: rnd(-130, 130), vy: rnd(-160, -40), g: 420, vr: 300, col: pick(["#c9852f", "#e0a53f"]), s: 1.2, life: 0.8 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.3, oR: 1.3, c: 0.5 });
    yield r.w8(700);
    e.d = -d;
    r.to({ gx: 7 * d });
    // What do they say up there?
    yield slide(r, e, "thumb", 30, 400);
    yield slide(r, e, "hand2", 90, 400);
    yield r.w8(400);
    r.to({ brow: -0.7, oL: 1.4, oR: 1.4 });
    yield r.w8(700);
    yield slide(r, e, "hand2", 0, 300, spring2);
    e.joy = true;
    r.to({ brow: 0 });
    glad(r, { ear: 1.2 });
    r.burst("bit", 14, () => ({ x: rnd(-40, 160), y: rnd(-80, -20), vx: rnd(-40, 40), vy: 40, g: 60, sway: 12, vr: rnd(-300, 300), col: pick(CONFETTI), s: rnd(1, 1.7), life: 1.8 }));
    yield r.w8(1300);
  },
  // It is the bravest of them all, as long as there is something in between.
  *climbs3(r, d, l, gate, bars, e) {
    // It only yawns. One sees everything it has in there.
    slide(r, l, "ky", 1.2, 200);
    l.jaw2 = 1;
    S.glide();
    r.burst("gust", 3, (i) => off(r, l, -30 * d, 40 + i * 16, { vx: -260 * d, s: 1, life: 0.5 }));
    r.hat.vx = -220 * d;
    startled(r, { gx: 6 * d, b: -14 * d });
    yield r.w8(300);
    slide(r, l, "ky", 1, 200);
    // Into its arms: that would be the cage.
    r.hurry = true;
    r.to({ oL: 1.7, oR: 1.7 });
    r.jump(200);
    slide(r, l, "x", l.x - 30 * d, 700);
    yield go(r, gate.x, { v: 420, rate: 30, lean: 14 });
    r.hurry = false;
    gate.eyes = 0;
    yield* stepsIn(r, bars, true);
    S.crush();
    yield slide(r, bars, "up2", 0, 160, inn);
    S.land(0.6);
    r.to({ gx: -6 * d, sy: 0.92, oL: 1.4, oR: 1.4 });
    l.d = d;
    l.sees = [gate.x, r.base + 40];
    yield r.w8(700);
    // So. Now who is in the cage?
    l.fast = 0;
    l.comesForward(r);
    yield slide(r, l, "x", gate.x - 80 * d, 900);
    yield r.w8(500);
    r.to({ gx: -4 * d, gy: 3, oL: 1.1, oR: 0.7 });
    yield r.w8(600);
    e.d = d;
    slide(r, e, "hand2", 90, 400);
    yield r.w8(500);
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(500);
    l.paw = 1;
    yield r.w8(200);
    slide(r, l, "paw", 0, 300);
    S.pat();
    yield r.w8(500);
    // A corner through the bars. Good lion.
    r.to({ [d > 0 ? "ax" : "ex"]: d > 0 ? -9 : 24, [d > 0 ? "ay" : "ey"]: d > 0 ? 8 : 24, b: -5 * d, gx: -5 * d, oL: 1, oR: 1 });
    yield r.w8(400);
    l.joy = true;
    r.fx("heart", off(r, l, 10 * d, 70, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    glad(r, { gx: -4 * d });
    slide(r, e, "hand2", 0, 300, spring2);
    yield r.w8(900);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(260);
    slide(r, l, "x", clamp(gate.x - 180 * d, 50, r.U - 50), 900);
    yield slide(r, bars, "up2", 1, 700);
    yield* stepsIn(r, bars, false);
    yield go(r, clamp(gate.x - 84 * d, r.lo, r.hi), { v: 80, rate: 10 });
    yield r.w8(200);
  },
  // Somebody has once pulled a thorn out of somebody.
  *thorn(r, d, l, gate, bars, e) {
    l.halt = true;
    yield slide(r, l, "x", r.m.x + 96 * d, 1000);
    // It does not even look at it. It has something in its paw.
    l.paw = 1;
    l.sees = [l.x + 20 * -d, r.base];
    const t = put(r, l.x - 24 * d, r.base + 24, [8, 8, 8, 8], (g) => g.path("M0 6L-1.6 -7L3 6Z", "#6e4a2d", "#3a2416", 0.8, 1), { rot: 160 });
    r.to({ sy: 0.86, brow: 0.4, gx: 7 * d });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      l.shake = 1.6;
      slide(r, l, "ky", 0.94, 120).then(() => slide(r, l, "ky", 1, 160));
      r.fx("drop", off(r, l, -10 * d, 50, { vy: 6, g: 170, s: 0.7, life: 0.7 }));
      yield r.w8(330);
    }
    r.to({ sy: 1, brow: -0.5, oL: 1.2, oR: 1.2, b: 6 * d });
    yield r.w8(500);
    // Down with the helmet. It kneels.
    yield go(r, l.x - 66 * d, { v: 50, rate: 8, lean: 2 });
    r.to({ sy: 0.82, gx: 5 * d, gy: 3, [d > 0 ? "ex" : "ax"]: 12 * d, [d > 0 ? "ey" : "ay"]: 40, b: 8 * d, brow: 0.2 });
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      r.to({ b: (i % 2 ? 9 : 3) * d });
      t.shake = 1;
      yield r.w8(230);
    }
    r.to({ b: -10 * d, [d > 0 ? "ey" : "ay"]: 14, sy: 0.96 }, 1.6);
    S.pat();
    t.vx = -160 * d;
    t.vy = 220;
    t.g = 800;
    t.vr = 500;
    t.landed = (a) => a.leave(r);
    startles(l);
    slide(r, l, "paw", 0, 260);
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gx: 6 * d, brow: 0, oL: 1.2, oR: 1.2, sy: 1 });
    l.sees = [r.m.x, r.fl + 50];
    yield r.w8(800);
    r.squeeze = true;
    r.to({ sy: 0.86 });
    // Now it will...
    yield slide(r, l, "x", r.m.x + 50 * d, 500);
    yield r.w8(400);
    // It licks it, once from below to above.
    l.joy = true;
    slide(r, l, "y", r.base + 14, 200).then(() => slide(r, l, "y", r.base, 200));
    r.kick({ sy: 4, b: -90 * d });
    r.hat.vy = -190;
    r.burst("drop", 4, () => ({ x: 60 + 20 * d, y: rnd(40, 90), vx: rnd(-60, 60), vy: -60, g: 300, s: 0.6, life: 0.6 }));
    S.pat();
    yield r.w8(400);
    r.squeeze = false;
    glad(r, { sy: 1, bl: 0.8, gx: 4 * d });
    r.burst("heart", 3, (i) => ({ x: 50 + i * 30, y: 10, vy: -28, sway: 5, s: 1, life: 1.4 }));
    slide(r, e, "thumb", 30, 300);
    e.joy = true;
    yield r.w8(1300);
    // They leave together. Nobody holds them up.
    l.sees = null;
    l.d = d;
    l.halt = false;
    r.to({ bl: 0.3 });
    slide(r, l, "x", l.x + 110 * d, 1600);
    yield go(r, clamp(r.m.x + 90 * d, r.lo, r.hi), { v: 66, rate: 9 });
    yield r.w8(300);
  },
};
CLIPS.arena = function* (r) {
  const d = yield* stage(r, 370),
    x = clamp(r.m.x + 250 * d, 100, r.U - 100),
    gate = put(r, x, r.base, [72, 2, 72, 160], drawPort, { eyes: 0, back: true, d: 1 }),
    l = beast(r, x, r.base, [66, 10, 66, 92], drawLion, { d: -d, like: drawCat, joy: false, stride: 29, mane: 1, askew: 0, dim: 1, k: 0.62, back: true, flees: 200, sees: [r.m.x, r.fl + 40] }),
    bars = put(r, x, r.base, [72, 2, 72, 160], drawBars, {
      up2: 0,
      back: true,
      d: 1,
      holds: false,
      // Nothing of Tab is where the wall is.
      roof(g, q) {
        if (!this.holds) return;
        const X = this.x - q.m.x + 60,
          Y = 110 - this.y - q.oy();
        g.clip(`M${f1(X - 58)} ${f1(Y + 2)}V${f1(Y - 86)}C${f1(X - 58)} ${f1(Y - 162)} ${f1(X + 58)} ${f1(Y - 162)} ${f1(X + 58)} ${f1(Y - 86)}V${f1(Y + 2)}Z`);
      },
    }),
    e = beast(r, clamp(r.m.x - 96 * d, 50, r.U - 50), r.base, [50, 4, 60, 120], drawEmperor, { d, like: null, thumb: 0, hand2: 0, flap: 0, cold: 0, ice: 0, joy: false, exit: (a) => { a.gone = false; a.shrink = 1; a.until = a.age + 0.5; }, sits: 99, back: true });
  grows(r, gate, 420);
  grows(r, bars, 420);
  yield grows(r, e, 420);
  // Those who are about to do something foolish greet you.
  yield* FLOURISH.commands(r);
  r.to({ gx: 7 * d, brow: 0 });
  slide(r, gate, "eyes", 1, 200);
  yield r.w8(700);
  gate.shake = 2;
  r.fx("bang", off(r, gate, 0, 104, { vy: -16, s: 1.1, life: 0.6 }));
  r.to({ oL: 1.3, oR: 1.3 });
  yield r.w8(400);
  for (let i = 1; i <= 4; i++) {
    yield slide(r, bars, "up2", i / 4, 150);
    S.pat();
    bars.shake = 1;
    yield r.w8(60);
  }
  // Out of the dark, and nearer.
  l.lid = 1;
  slide(r, gate, "eyes", 0, 200);
  slide(r, l, "dim", 0, 260);
  slide(r, l, "k", 1, 900);
  slide(r, l, "x", x - 96 * d, 1100);
  r.to({ sy: 0.94, b: -5 * d });
  yield r.w8(900);
  l.back = false;
  // It roars. Some dust comes out.
  startles(l);
  l.shake = 3;
  S.crush();
  r.burst("dash", 4, (i) => off(r, l, -40 * d, 40 + i * 12, { vx: -220 * d, vy: (i - 1.5) * 30, s: 1, life: 0.3 }));
  r.kick({ b: -110 * d });
  r.hat.vx = -160 * d;
  yield r.w8(800);
  yield* ends(r, "arena", d, l, gate, bars, e);
  if (!l.gone && !l.leaving) l.leave(r);
  bars.leave(r);
  gate.leave(r);
  e.leave(r);
  rest(r);
};

// ---- a present ----

// legs, wheels, and a door in its belly. in2: who is in there.
function drawHorse(g, a) {
  g.move(0, -Math.abs(Math.sin(a.x * 0.12)) * Math.min(2, a.rolls));
  tube(g, "M-52 -8H52", 5, WOOD2, 0.8);
  for (const x of [-36, 36]) for (const u of [0, 9]) tube(g, `M${x + u - 4} -10L${x + u * 0.8 - 2} -44`, 7, u ? WOOD2 : WOOD, 0.8, 1);
  // A tail made of rope.
  g.path(`M-46 -78Q${f1(-66 + a.tail2)} -70 ${f1(-60 + a.tail2 * 1.4)} -36`, "", "#8f6a3c", 6, 1);
  g.path(`M-46 -78Q${f1(-66 + a.tail2)} -70 ${f1(-60 + a.tail2 * 1.4)} -36`, "", "#d9b466", 3.6, 1);
  solid(g, "M-48 -44Q-54 -84 -30 -88H20Q28 -90 34 -112L44 -128L50 -120L52 -128L56 -114L76 -98Q80 -88 72 -84L54 -86Q52 -60 46 -44Z", WOOD, 7, 1);
  g.path("M-48 -56H44M-50 -68H48M-46 -80H30M34 -108L56 -104M30 -98L60 -94M-20 -88V-44M8 -88V-44M30 -70V-44", "", GRAIN, 1.2, 0.55);
  g.path("M30 -92Q22 -112 38 -126Q34 -112 42 -100Z", "#d9b466", "#8f6a3c", 1.2, 1);
  g.oval(58, -104, 3, 4 * a.lid2, INK, "", 0, 1);
  if (a.lid2 < 0.3) g.path("M54 -104Q58 -101 62 -104", "", INK, 2, 1);
  g.oval(73, -92, 1.6, 1.4, GRAIN, "", 0, 1);
  // The door. Nobody has seen it.
  g.save();
  g.clip("M-22 -80H10V-48H-22Z");
  if (a.open > 0.02) {
    g.path("M-22 -80H10V-48H-22Z", "#2b2740", "", 0, 1);
    for (const [i, [x, y]] of [[-14, -58], [-2, -56], [-8, -70]].entries()) {
      if (i >= a.in2) break;
      for (const u of [-2.6, 2.6]) g.oval(x + u, y, 1.6, 2.2, "#ffe08a", "", 0, 1);
    }
  }
  g.restore();
  g.save();
  g.move(-22, -48);
  g.turn(-105 * a.open, 0, 0);
  solid(g, "M0 -32H32V0H0Z", tone(WOOD, "#c99a6a", 0.4), 2, a.open > 0.02 ? 0.9 : 0.4);
  g.path("M0 -20H32M0 -10H32", "", GRAIN, 1, 0.5);
  g.restore();
  for (const x of [-40, 40]) wheel(g, x, -9, 9, a.x * 6 * a.d, WOOD2, BRASS, 6, 0.24);
  if (a.bow2) {
    g.save();
    g.move(-6, -92);
    g.size(0.7, 0.7);
    HATS.bow(g, 0);
    g.restore();
  }
}
ENDS.horse = {
  // It is late. It is quiet. It is not quite quiet.
  *mice(r, d, h) {
    const c = put(r, clamp(r.m.x - 72 * d, 30, r.U - 30), r.base, [26, 4, 26, 30], (g, a) => {
      g.size(1.2, 1.2);
      drawCheese(g, a);
    }, { d });
    grows(r, c, 300);
    r.to({ gx: -6 * d, gy: 3 });
    yield r.w8(500);
    glad(r, { gx: 0 });
    yield r.w8(400);
    // It keeps watch. Mostly.
    r.to({ sy: 0.84, oL: 0.4, oR: 0.4, c: 0.6, gx: 0, gy: 3, ear: 0.1 }, 0.6);
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, b: -6 * d });
    for (let i = 0; i < 2; i++) {
      r.fx("z", { x: 90, y: 30, vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 });
      yield r.w8(420);
    }
    h.in2 = 3;
    slide(r, h, "open", 1, 500);
    S.pat();
    yield r.w8(600);
    const all = [];
    for (let i = 0; i < 3; i++) {
      const m = mouse(r, h.x - 8 * h.d, r.base + 50, { d: -d, flees: 200, sits: 99 });
      all.push(m);
      h.in2 = 2 - i;
      arc(r, m, h.x - (56 + i * 6) * d, r.base, 16, 380);
      yield r.w8(260);
      const w = put(r, m.x, m.y, [12, 4, 12, 30], (g) => {
        g.path("M0 0V-19", "", "#8f6440", 1.8, 1);
        g.path("M0 -26L-3 -18H3Z", "#d5dbe8", "#6b7390", 0.8, 1);
      }, { move: (a) => { a.x = m.x + 9 * m.d; a.y = m.y + 3; a.gone = m.gone; } });
    }
    // On the tips of their toes, past it. One, two, three.
    all.forEach((m, i) => r.later(i * 230, () => slide(r, m, "x", c.x + (40 - i * 30) * d, 1500, lin)));
    yield r.w8(700);
    r.fx("z", { x: 90, y: 30, vx: 6, vy: -18, sway: 4, s: 1, life: 1.3 });
    yield r.w8(1300);
    for (const m of all) {
      m.d = d;
      m.joy = true;
    }
    S.pat();
    yield slide(r, c, "y", r.base + 13, 260, spring2);
    c.move = (a) => {
      a.x = all[1].x;
      a.y = r.base + 13 + Math.abs(Math.sin(r.time * 9)) * 2;
      a.gone = all[1].gone;
    };
    // The horse is waiting. They take it home with them.
    const goes = all.map((m, i) => slide(r, m, "x", h.x + (-40 + i * 24) * d, 1900, lin));
    yield r.w8(900);
    // One eye.
    r.to({ [d > 0 ? "oR" : "oL"]: 0.9, gx: 6 * d, gy: 3 });
    yield r.w8(600);
    yield goes[2];
    r.to({ oL: 1.5, oR: 1.5, sy: 1.04, b: 0, ear: 1.2, gx: 7 * d });
    r.fx("bang", { x: 60, y: 4, vy: -18, s: 1.2, life: 0.6 });
    for (const m of all) m.goesOff(d, 330);
    h.rolls = 1;
    slide(r, h, "open", 0, 200);
    h.d = d;
    slide(r, h, "x", d > 0 ? r.U + 140 : -140, 1700, inn).then(() => { h.gone = true; });
    yield r.w8(300);
    r.jump(210);
    r.hurry = true;
    r.to({ brow: 0.8 });
    yield* dash(r, r.m.x + 130 * d, 250);
    r.to({ gx: 7 * d, brow: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    // The bow has stayed. That one it can keep.
    const b = put(r, r.m.x + 50 * d, r.base + 80, [34, 20, 34, 30], (g) => { g.size(0.7, 0.7); HATS.bow(g, 0); }, { g: 300, low: 8, vy: 30 });
    yield r.w8(700);
    glad(r, { gx: 5 * d, gy: 4 });
    yield r.w8(700);
    b.leave(r);
  },
  // Knock, knock.
  *knocks2(r, d, h) {
    yield go(r, h.x - 96 * d, { v: 64, rate: 9 });
    r.to({ gx: 7 * d, gy: -2, b: 7 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(500);
    const taps = function* (n, me) {
      for (let i = 0; i < n; i++) {
        if (me) r.to({ [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: 14, b: 13 * d }, 1.6);
        else h.shake = 2.4;
        S.pat();
        r.burst("dash", 2, (k) => off(r, h, (me ? -52 : -6) * d, 62, { vx: (k ? 60 : -60), vy: -50, s: 0.6, life: 0.2 }));
        yield r.w8(110);
        if (me) r.to({ ex: 4 * d, ax: 0, b: 6 * d });
        yield r.w8(150);
      }
    };
    yield* taps(3, true);
    yield r.w8(600);
    // It knocks back.
    yield* taps(3, false);
    startled(r, { gx: 6 * d });
    yield r.w8(700);
    r.to({ oL: 0.8, oR: 1.2 });
    yield* taps(2, true);
    yield r.w8(400);
    yield* taps(2, false);
    yield r.w8(400);
    // Dum, da da da dum...
    r.to({ oL: 1.1, oR: 1.1 });
    yield* taps(1, true);
    yield r.w8(150);
    yield* taps(4, true);
    yield r.w8(700);
    // ... dum dum!
    yield* taps(2, false);
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    // Whoever knows that one can not be bad.
    h.in2 = 3;
    slide(r, h, "open", 1, 360, spring2);
    yield r.w8(400);
    const all = [quietly(r, 0.8, h.x, -d, {}), mouse(r, h.x, r.base + 50, { d: -d }), quietly(r, 0.8, h.x, -d, {})];
    for (const [i, a] of all.entries()) {
      a.y = r.base + 52;
      arc(r, a, h.x - (70 + i * 34) * d, r.base, 40 + i * 12, 460).then(() => { a.sqV = -2; a.joy = true; });
    }
    h.in2 = 0;
    r.burst("bit", 22, () => off(r, h, -10 * d, 60, { vx: rnd(-240, 60) * d, vy: rnd(-300, -80), g: 420, vr: rnd(-500, 500), col: pick(CONFETTI), s: rnd(1, 1.8), life: rnd(1, 1.6) }));
    startled(r, { gx: 6 * d, b: -8 * d });
    r.jump(180);
    yield r.w8(700);
    // They have brought a cake. It has been in there for ten years.
    const cake = put(r, h.x - 10 * d, r.base + 54, [30, 4, 30, 60], (g, a) => {
      solid(g, "M-24 0H24V-15H-24Z", "#fbf3e2", 2.4, 0.9);
      g.path("M-24 -15Q-18 -6 -12 -14Q-6 -4 0 -14Q6 -5 12 -14Q18 -6 24 -15V-18H-24Z", "#ff9db2", "#c9546e", 1, 1);
      solid(g, "M-15 -17H15V-28H-15Z", "#fbf3e2", 1.8, 0.9);
      g.path("M-15 -28Q-10 -21 -5 -27Q0 -20 5 -27Q10 -21 15 -28V-30H-15Z", "#ff9db2", "#c9546e", 1, 1);
      for (const x of [-9, 0, 9]) {
        g.path(`M${x} -30V-39`, "", "#5f8ddb", 2.4, 1);
        flame(g, a.age + x, x, -39, 2, 8, 0);
      }
    });
    yield arc(r, cake, r.m.x + 60 * d, r.base, 30, 460);
    cake.sqV = -2;
    glad(r, { bl: 0.7, gx: 4 * d, gy: 2 });
    r.burst("heart", 3, (i) => ({ x: 34 + i * 26, y: 8, vy: -28, sway: 5, s: 1, life: 1.4 }));
    for (let i = 0; i < 4; i++) {
      for (const a of all) a.sqV = 2;
      r.fx("note", off(r, all[i % 3], 0, 50, { vx: rnd(-20, 20), vy: -26, sway: 5, s: 1, life: 1.1 }));
      r.to({ b: i % 2 ? 9 : -9 });
      yield r.w8(330);
    }
    r.to({ b: 0, sy: 1.08, oL: 0, oR: 0, c: 0.6 });
    yield r.w8(260);
    r.to({ sy: 0.92, b: 9 * d });
    r.fx("puff", { x: 60 + 40 * d, y: 70, vx: 40 * d, vy: -6, s: 0.8, grow: 0.5, life: 0.5 });
    yield r.w8(500);
    glad(r, { b: 0, sy: 1 });
    yield r.w8(700);
    for (const a of all) a.leave(r);
    cake.leave(r);
  },
  // It takes good care of whatever is given to it.
  *hay(r, d, h) {
    yield go(r, h.x - 104 * d, { v: 64, rate: 9 });
    r.to({ gx: 7 * d, gy: -4, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // So thin! It brings it some hay.
    const y = put(r, r.m.x + 34 * d, r.fl + 36, [22, 10, 22, 22], (g) => {
      hairs(g, -14, 4, 14, 4, -4, -15, 11, STRAW, 2, 1);
      hairs(g, -14, 4, 14, 4, 6, -12, 9, "#e6c67a", 1.8, 1);
      solid(g, "M-14 2Q0 -3 14 2Q12 8 0 8Q-12 8 -14 2Z", STRAW, 1.6, 0.8);
    }, { k: 0.1 });
    slide(r, y, "k", 1, 220, spring2);
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 20, b: 6 * d });
    yield r.w8(400);
    yield arc(r, y, h.x + (h.d > 0 ? 66 : -66), r.base + 84, 30, 520);
    yield r.w8(500);
    // It chews. A horse made of wood chews.
    h.lid2 = 0.1;
    for (let i = 0; i < 4; i++) {
      h.shake = 1.4;
      y.k *= 0.72;
      S.fold();
      r.burst("bit", 2, () => off(r, y, 0, 0, { vx: rnd(-40, 40), vy: -40, g: 300, col: STRAW, s: 0.8, life: 0.5 }));
      yield r.w8(230);
    }
    y.gone = true;
    h.lid2 = 1;
    startled(r, { gx: 7 * d, b: -9 * d });
    yield r.w8(900);
    r.to({ b: 8 * d, oL: 1.3, oR: 0.8 });
    yield r.w8(500);
    // One more look. It has always had eyes like that. Has it?
    slide(r, h, "lid2", 0, 80).then(() => slide(r, h, "lid2", 1, 100));
    yield r.w8(500);
    glad(r, { gx: 6 * d, b: 0 });
    yield r.w8(300);
    // Up with it. Gee-up!
    const x0 = r.m.x;
    r.jump(230);
    r.ground(null);
    yield r.fn("path", 520, (p) => {
      r.m.x = mix(x0, h.x - 6 * h.d, p);
      r.m.y = mix(0, 87, p) + 160 * p * (1 - p);
    }, lin);
    h.sqV = -2;
    S.land(0.4);
    r.kick({ sy: -3 });
    r.to({ gx: 5 * h.d, ear: 1.2, oL: 1, oR: 1, c: 0.5 });
    yield r.w8(400);
    h.rolls = 1;
    const s = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      x1 = clamp(h.x + s * 260, 90, r.U - 90),
      from = h.x;
    h.d = s;
    glad(r, { gx: 4 * s });
    yield r.fn("drive", 2300, (p) => {
      const was = h.x;
      h.x = mix(from, x1, ease(p));
      h.rolls = Math.abs(h.x - was);
      h.tail2 = Math.sin(p * 26) * 8;
      r.m.x = clamp(h.x - 6 * s, r.lo, r.hi);
      r.m.y = 87 + Math.abs(Math.sin(h.x * 0.12)) * Math.min(3, h.rolls);
      r.g.b = Math.sin(p * 24) * 7;
      if (Math.random() < 0.2) r.fx("dust", off(r, h, -50 * s, 3, { vx: -40 * s, vy: -20, s: 0.8, life: 0.5 }));
    }, lin);
    h.rolls = 0;
    r.to({ b: 0 });
    yield r.w8(500);
    // It wants to be patted on its neck.
    r.to({ [s > 0 ? "ex" : "ax"]: 20 * s, [s > 0 ? "ey" : "ay"]: 30, b: 10 * s });
    for (let i = 0; i < 3; i++) {
      S.pat();
      r.kick({ b: 30 * s });
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    r.fx("heart", off(r, h, 50 * s, 124, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(600);
    const x2 = r.m.x;
    r.jump(120);
    yield r.fn("path", 420, (p) => {
      r.m.x = clamp(mix(x2, x2 - 96 * s, p), r.lo, r.hi);
      r.m.y = Math.max(0, 87 * (1 - p * p) + 60 * p * (1 - p));
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -4 });
  },
};
CLIPS.horse = function* (r) {
  const d = yield* stage(r, 360),
    x = clamp(r.m.x + 190 * d, 90, r.U - 90),
    h = put(r, edgeOf(r, d) + 60 * d, r.base, [76, 4, 90, 136], drawHorse, { d: -d, rolls: 1, tail2: 0, lid2: 1, open: 0, in2: 0, bow2: true, back: true });
  // It rolls in all by itself. There is a bow on it.
  r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
  const x0 = h.x;
  yield r.fn("drive", clamp(Math.abs(x0 - x) * 3.6, 1500, 3200), (p) => {
    const was = h.x;
    h.x = mix(x0, x, p);
    h.rolls = Math.abs(h.x - was);
    h.tail2 = -Math.min(9, h.rolls * 2);
  }, out);
  h.rolls = 0;
  slide(r, h, "tail2", 0, 300);
  startled(r, { gx: 7 * d, gy: -4 });
  yield r.w8(700);
  // For it? It looks round. There is nobody else here.
  yield* looksAround(r, 330);
  r.to({ gx: 7 * d, gy: -3, oL: 1.1, oR: 1.1 });
  yield r.w8(200);
  glad(r, { gx: 5 * d, bl: 0.4 });
  yield r.w8(500);
  r.to({ bl: 0, oL: 1, oR: 1, c: 0.5 });
  yield* ends(r, "horse", d, h);
  r.tws.delete("drive");
  if (r.m.y) {
    yield r.tw("y", 0, 240, inn);
    r.kick({ sy: -3 });
  }
  if (!h.gone) h.leave(r);
  rest(r);
};

// ---- on guard ----

// They are not afraid of anything, and they never sleep properly. neck: how far it is stretched.
function drawGoose(g, a) {
  g.turn(waddle(a, 6) + a.lean * 0.4, 0, 0);
  g.move(0, -bounces(a, 3));
  const n = a.neck || 0,
    b = a.beak || 0,
    hx = mix(15, 34, n) + a.hx * 0.5,
    hy = mix(-54, -36, n) + a.hy * 0.4 - b * 2,
    w = (a.flap || 0) * 16 + bounces(a, 3);
  for (const i of [1, 0]) {
    const [x, y] = footAt(a.phase + i * 0.5, 12 * a.walk, 4 * a.walk);
    g.path(`M${f1(-1 + i * 7)} -8L${f1(-1 + i * 7 + x)} ${f1(-1 - y)}M${f1(-4 + i * 7 + x)} ${f1(0 - y)}H${f1(6 + i * 7 + x)}`, "", "#d98a3a", 2.8, 1);
  }
  solid(g, `M-27 -23Q-31 -27 -26 -29Q-14 -30 4 -28Q18 -26 17 -15Q14 -6 0 -5.6Q-20 -6 -27 -23Z`, WH, 4.4, 1);
  g.limb(`M11 -20Q${f1(mix(20, 24, n))} ${f1(mix(-28, -24, n))} ${f1(mix(13, 26, n))} ${f1(mix(-40, -30, n))}Q${f1(mix(9, 30, n))} ${f1(mix(-50, -34, n))} ${f1(hx - 2)} ${f1(hy)}`, 8);
  g.lump(hx, hy, 7.2, 6.4);
  g.body(WH, 2, 0.9, "", 1);
  solid(g, `M-21 -21Q-8 ${f1(-29 - w)} 5 -20Q-4 ${f1(-10 - w * 0.5)} -14 ${f1(-12 - w * 0.8)}Z`, "#eef1fb", 2, 0.9);
  if (b > 0.05) solid(g, `M${f1(hx + 4)} ${f1(hy + 1)}Q${f1(hx + 11)} ${f1(hy + 3 + b * 5)} ${f1(hx + 15)} ${f1(hy + 4 + b * 7)}L${f1(hx + 5)} ${f1(hy + 4 + b * 3)}Z`, "#c9722a", 0.8, 0.7);
  solid(g, `M${f1(hx + 4)} ${f1(hy - 3)}Q${f1(hx + 11)} ${f1(hy - 3 - b * 3)} ${f1(hx + 16)} ${f1(hy + 1 - b * 5)}Q${f1(hx + 10)} ${f1(hy + 3 - b * 2)} ${f1(hx + 4)} ${f1(hy + 2.4)}Z`, "#e9993f", 1, 0.8);
  peep(g, [[hx + 1.4, hy - 1.6]], 1.6, 2.2, { lid: a.lid * (a.sleeps ? 0 : 1), joy: a.joy });
  if (a.medal) {
    g.path(`M12 -26L15 -18L18 -26Z`, "#c2485a", "#7a2230", 1, 1);
    knob(g, 15, -14, 4.6, 4.6, "#ffd84d", 1.4, 0.9);
  }
}
const goose = (r, x, more) => beast(r, x, r.base, [46, 6, 46, 72], drawGoose, Object.assign({ neck: 0, beak: 0, flap: 0, sits: 99, stride: 18, tempo: 4, flees: 160, sleeps: false, medal: false }, more));
function* honks2(r, all, n = 3, ms = 150) {
  for (let i = 0; i < n; i++) {
    for (const [k, a] of all.entries()) {
      if (a.gone) continue;
      a.beak = 1;
      a.flap = 1;
      a.sqV = 1.4;
      r.later(ms * 0.5, () => {
        a.beak = 0.1;
        a.flap = 0;
      });
      if ((i + k) % 2) r.fx("note", off(r, a, 30 * a.d, 58, { vx: rnd(20, 60) * a.d, vy: rnd(-50, -20), sway: 3, s: 0.9, life: 0.7 }));
    }
    S.pat();
    yield r.w8(ms);
  }
  for (const a of all) a.beak = 0;
}
// Somebody from the north, with a sack and a helmet with horns. One sees the tail of a cat.
function drawGaul(g, a, r) {
  drawCat(g, a, r);
  const [x, y] = headOf(a);
  g.save();
  g.move(x - 2, -y + 3);
  g.turn(a.lean * 0.3, 0, 0);
  for (const s of [-1, 1]) solid(g, `M${10 * s} -3C${19 * s} -4 ${22 * s} -11 ${19 * s} -17C${17 * s} -11 ${13 * s} -10 ${8 * s} -9Z`, "#f3e9d6", 1.2, 0.8);
  solid(g, "M-12 0C-13 -14 14 -14 13 0Q0 4 -12 0Z", "#8d95a6", 2.4, 0.9);
  g.path("M-12 -1Q0 3 13 -1", "", "#6b7390", 2, 1);
  g.restore();
  // A moustache. It is false, and one can see that.
  g.path(`M${f1(x + 1)} ${f1(-y + 15)}Q${f1(x - 7)} ${f1(-y + 13)} ${f1(x - 9)} ${f1(-y + 21)}M${f1(x + 2)} ${f1(-y + 15)}Q${f1(x + 10)} ${f1(-y + 13)} ${f1(x + 12)} ${f1(-y + 21)}`, "", "#c9722a", 2.8, 1);
}
ENDS.geese = {
  // Whoever has geese does not need a dog.
  *alarm(r, d, all, k, j) {
    all[1].sleeps = false;
    all[1].neck = 0;
    all[1].lid = 1;
    all[1].d = d;
    yield r.w8(300);
    k.sees = [all[1].x, 50];
    // It has trodden on something. Crack.
    S.pat();
    k.halt = true;
    startles(k);
    r.fx("bang", off(r, k, 0, 78, { vy: -16, s: 1, life: 0.5 }));
    yield r.w8(400);
    for (const a of all) {
      a.sleeps = false;
      a.neck = 0;
      a.d = Math.sign(k.x - a.x) || d;
      startles(a);
    }
    yield* honks2(r, all, 4);
    // Up it jumps, helmet and all.
    r.to({ oL: 1.7, oR: 1.7, b: 0, sy: 1.1, ear: 1.3 });
    r.jump(260);
    r.hat.vy = -160;
    yield r.w8(500);
    r.to({ brow: 0.8, gx: 7 * d, sy: 1, oL: 0.9, oR: 0.9 });
    // They do the rest by themselves.
    for (const a of all) slide(r, a, "neck", 1, 200);
    const s = Math.sign(k.x - r.m.x) || d;
    j.move = null;
    j.stays2 = true;
    k.d = s;
    k.goesOff(s, 430);
    all.forEach((a, i) => {
      a.d = s;
      r.later(i * 130, () => slide(r, a, "x", s > 0 ? r.U + 90 : -90, clamp(Math.abs((s > 0 ? r.U : 0) - a.x) * 2.4, 700, 2600), inn));
    });
    yield* honks2(r, all, 6, 140);
    r.to({ gx: 7 * s, brow: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(700);
    // Order must be. All of them get one.
    all.forEach((a, i) => {
      a.d = -s;
      a.neck = 0;
      slide(r, a, "x", r.m.x + (74 + i * 46) * s, clamp(Math.abs(a.x - r.m.x) * 3.4, 900, 2400), out);
    });
    yield* until(r, () => all.every((a, i) => Math.abs(a.x - r.m.x - (74 + i * 46) * s) < 6), 2700);
    r.to({ sy: 1.06, gx: 6 * s });
    yield* FLOURISH.commands(r);
    for (const a of all) {
      const m = put(r, ...tipOf(r), [8, 12, 8, 8], (g) => {
        g.path("M-4 -9L0 0L4 -9Z", "#c2485a", "#7a2230", 1, 1);
        knob(g, 0, 4, 5, 5, "#ffd84d", 1.4, 0.9);
      }, { k: 0.4 });
      slide(r, m, "k", 1, 200);
      yield arc(r, m, a.x + 15 * a.d, r.base + 16, 26, 340);
      m.gone = true;
      a.medal = true;
      a.sqV = 2;
      a.joy = true;
      S.pat();
    }
    glad(r, { gx: 4 * s });
    yield* honks2(r, all, 2, 200);
    yield r.w8(500);
  },
  // It hears them. It would rather not.
  *snoozes(r, d, all, k, j) {
    yield r.w8(200);
    k.halt = true;
    for (const a of all) {
      a.sleeps = false;
      a.d = Math.sign(r.m.x - a.x) || -d;
      a.sees = [r.m.x, r.fl + 40];
    }
    startles(all[0]);
    yield* honks2(r, all, 2);
    r.to({ oL: 0.25, oR: 0, brow: 0.6, b: 6 * d });
    yield r.w8(400);
    // Something flies. It is a sandal.
    const t = put(r, r.m.x + 20 * d, r.fl + 30, [16, 8, 16, 10], (g) => {
      solid(g, "M-13 0H12Q15 -2 11 -4H-13Q-16 -2 -13 0Z", "#a9744a", 1, 0.8);
      g.path("M-9 -4Q-4 -11 1 -4M2 -4Q6 -9 9 -4", "", "#6b4526", 2, 1);
    }, { vr: 700 });
    r.kick({ b: 90 * d });
    yield arc(r, t, all[0].x, r.base + 48, 30, 420);
    S.pat();
    t.vr = 0;
    t.g = 800;
    t.low = 2;
    slide(r, t, "rot", 180 * Math.round(t.rot / 180), 260);
    all[0].shake = 3;
    r.to({ oL: 0, oR: 0, brow: 0, b: -6 * d });
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
    // They look at each other. Fine. Then not.
    yield r.w8(400);
    for (const [i, a] of all.entries()) a.d = i % 2 ? 1 : -1;
    yield r.w8(700);
    k.halt = false;
    k.sees = null;
    yield slide(r, k, "x", j.x + 26 * d, 900);
    S.pat();
    k.d = d;
    j.move = (a) => {
      a.x = k.x - 22 * k.d;
      a.y = r.base + 18 + bounces(k, 2);
      a.gone = k.gone;
    };
    yield r.w8(300);
    // While it is at it: that one there is nice, too.
    yield slide(r, k, "x", r.m.x + 54 * d, 900);
    hatAway(r, 2600);
    const h = put(r, r.m.x - 14, r.fl + 60, [34, 20, 34, 50], (g) => drawHat(g, "galea", 0), { sudden: true });
    k.d = d;
    yield arc(r, h, k.x - 6 * d, r.base + 64, 14, 300);
    h.move = (a) => {
      a.x = k.x - 6 * k.d;
      a.y = r.base + 62;
      a.gone = k.gone;
    };
    k.goesOff(d, 230);
    yield r.w8(700);
    all.forEach((a, i) => {
      a.d = d;
      r.later(i * 170, () => a.goesOff(d, 120));
    });
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
    yield r.w8(1400);
    // Good morning. Was there anything?
    r.to({ sy: 1.2, ay: -12, ey: -16, oL: 0, oR: 0, c: -0.6, b: 0 }, 0.6);
    yield r.w8(600);
    r.to({ sy: 1, ay: 0, ey: 0, oL: 1, oR: 1, gx: 7 * d });
    yield r.w8(500);
    r.to({ gx: -7 * d });
    yield r.w8(400);
    r.to({ gx: 0, gy: -7, ex: -24, ey: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    r.to({ ex: 0, gy: 0, oL: 0.5, oR: 0.5 });
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1, life: 0.9 });
    yield r.w8(700);
    t.leave(r);
  },
  // One of them has laid an egg for the occasion.
  *golden2(r, d, all, k, j) {
    const a = all[1];
    a.sleeps = false;
    a.sqV = 3;
    a.lid = 1;
    a.shake = 3;
    k.halt = true;
    yield* honks2(r, [a], 1, 300);
    const e = put(r, a.x - 20 * a.d, r.base + 12, [12, 12, 12, 14], (g) => {
      solid(g, "M0 -12C7 -12 10 -2 10 3C10 9 5 12 0 12C-5 12 -10 9 -10 3C-10 -2 -7 -12 0 -12Z", "#ffd23d", 3, 0.9);
      g.path("M-4 -5Q-2 -9 1 -9", "", WH, 2, 0.9);
    }, { k: 0.1, glow: 0.4, tone: "#ffd84d", far: 110 });
    slide(r, e, "k", 1, 240, spring2);
    S.pat();
    shinesOn(r, e, 10);
    yield r.w8(600);
    // Who needs cheese?
    k.sees = [e.x, 10];
    startles(k);
    r.fx("bang", off(r, k, 0, 78, { vy: -16, s: 1, life: 0.5 }));
    k.halt = false;
    yield slide(r, k, "x", e.x + 24 * Math.sign(k.x - e.x || 1), 900);
    k.joy = true;
    // It has a warm place, down there.
    for (const q of all) {
      q.sleeps = false;
      q.d = Math.sign(e.x - q.x) || q.d;
      q.sees = [e.x, 10];
    }
    yield r.w8(500);
    // The egg opens. The one who is in there looks at the first one that it sees.
    for (let i = 0; i < 3; i++) {
      e.shake = 3;
      S.pat();
      r.fx("crack", off(r, e, 0, 8, { vy: -4, s: 0.7, life: 0.4 }));
      yield r.w8(260);
    }
    S.crush();
    e.gone = true;
    r.burst("bit", 9, () => off(r, e, 0, 4, { vx: rnd(-130, 130), vy: rnd(-190, -40), g: 520, vr: rnd(-400, 400), col: "#ffd23d", s: 1.2, life: 0.7 }));
    const c = goose(r, e.x, { d: Math.sign(k.x - e.x) || 1, k: 0.34, sees: [k.x, 20], flees: 230 });
    c.sqV = 2;
    yield r.w8(600);
    // Mama.
    c.joy = true;
    r.burst("heart", 2, (i) => off(r, c, -6 + i * 12, 28, { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
    k.joy = false;
    k.d = Math.sign(c.x - k.x) || -1;
    k.lid = 1;
    yield r.w8(600);
    const s = roomAt(r, d) > 200 ? d : -d;
    const flees = function* (n) {
      for (let i = 0; i < n; i++) {
        k.d = s;
        slide(r, k, "x", k.x + 44 * s, 420);
        yield r.w8(200);
        c.d = s;
        slide(r, c, "x", c.x + 44 * s, 420);
        yield r.w8(380);
        k.d = -s;
        yield r.w8(200);
      }
    };
    // It wakes up in the middle of this.
    r.later(500, () => r.to({ oL: 0.5, oR: 1.2, b: 0, gx: 6 * d, sy: 1 }));
    yield* flees(3);
    // The sack is not large enough for running away. So it takes off its moustache.
    r.to({ oL: 1.1, oR: 1.1, gx: clamp((k.x - r.m.x) / 14, -8, 8) });
    k.d = Math.sign(c.x - k.x) || 1;
    k.sees = [c.x, 10];
    yield r.w8(500);
    k.sqV = -2;
    yield slide(r, c, "x", k.x + 24 * k.d, 500);
    k.joy = true;
    glad(r, { bl: 0.6, gx: clamp((k.x - r.m.x) / 18, -6, 6), gy: 3 });
    r.fx("heart", off(r, k, 0, 80, { vy: -24, sway: 5, s: 1, life: 1.4 }));
    yield* honks2(r, all, 1, 260);
    yield r.w8(1100);
    k.d = s;
    k.goesOff(s, 110);
    yield r.w8(300);
    c.d = s;
    c.goesOff(s, 110);
    yield r.w8(700);
  },
};
CLIPS.geese = function* (r) {
  const d = yield* stage(r, 340),
    all = [0, 1, 2].map((i) => goose(r, edgeOf(r, -d) - i * 46 * d, { d, phase: i * 0.2 })),
    j = put(r, clamp(r.m.x + 84 * d, 30, r.U - 30), r.base, [26, 4, 26, 30], (g, a) => { g.size(1.2, 1.2); drawCheese(g, a); }, { d });
  grows(r, j, 300);
  // This is what it has to guard. They help.
  all.forEach((a, i) => slide(r, a, "x", clamp(r.m.x + (134 + i * 54) * d, 30, r.U - 30), clamp(Math.abs(a.x - r.m.x) * 3.6, 1200, 3200), glide));
  r.to({ gx: 6 * d, gy: 3 });
  yield r.w8(900);
  r.to({ gx: -6 * d, gy: 0, oL: 1.1, oR: 1.1 });
  yield* until(r, () => Math.abs(all[2].x - r.m.x - 242 * d) < 40, 3300);
  for (const a of all) a.d = -d;
  yield* nods(r, 1);
  r.to({ sy: 1.06, brow: 0.5, gx: 0, oL: 0.8, oR: 0.8 });
  yield r.w8(700);
  // Nobody gets past it. Nobody. No...
  r.to({ brow: 0, oL: 0.5, oR: 0.5, sy: 0.96 }, 0.6);
  yield r.w8(600);
  r.kick({ sy: 2 });
  r.to({ oL: 1.1, oR: 1.1 });
  yield r.w8(300);
  r.to({ oL: 0, oR: 0, c: 0.6, sy: 0.9, b: -6 * d, ear: 0 }, 0.6);
  for (const a of all) {
    a.sleeps = true;
    slide(r, a, "neck", 0.5, 600);
  }
  for (let i = 0; i < 2; i++) {
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1, life: 1.3 });
    r.fx("z", off(r, all[1], 0, 50, { vx: 6, vy: -18, sway: 4, s: 0.7, life: 1.3 }));
    yield r.w8(520);
  }
  // Somebody comes from the north, on his toes.
  const k = beast(r, edgeOf(r, d), r.base, [60, 10, 56, 96], drawGaul, { d: -d, like: drawCat, joy: false, stride: 29, flees: 420, sees: [j.x, 10] });
  yield slide(r, k, "x", all[2].x + 74 * d, clamp(Math.abs(k.x - all[2].x) * 5, 1300, 3000), glide);
  yield r.w8(300);
  yield* ends(r, "geese", d, all, k, j);
  for (const a of all) if (!a.gone && !a.leaving) a.leave(r);
  if (!k.gone && !k.leaving) k.leave(r);
  if (!j.gone) {
    j.move = null;
    j.leave(r);
  }
  rest(r);
};

// ---- three heads are better than one ----

// A large black and tan dog, as those have them who watch doors. Standing, and sitting.
const HOUND = {
  hip: [[-20, -29], [-11, -14]],
  shoulder: [[13, -30], [8, -29]],
  order: [[0, 0], [0.5, 0.12], [0.75, 0.55], [0.25, 0.66]],
  reach: [2, -2],
  step: 19,
  lift: 6,
  sitFront: 9,
  sitBack: 1,
};
const HOUNDCOAT = "#5c556e",
  HOUNDFAR = "#443e55",
  HOUNDTAN = "#d2a06a",
  HOUNDLINE = "#2b2638",
  HOUNDSIZE = 1.12;
// Every head has a place of its own, standing, sitting and lying down, and nobody is in front of somebody else. ears: up, one of them
// folded, or hanging down. wary: how often it looks behind itself.
const THREE = [
  { at: [[-6, -70], [-12, -69], [-3, -28]], root: [6, -35], ears: 0, wary: 0.5, collar: "#e5405e" },
  { at: [[24, -61], [17, -64], [53, -11.5]], root: [13, -34], ears: 1, wary: 0.12, collar: "#5f8ddb" },
  { at: [[41, -34], [34, -39], [21, -13]], root: [18, -29], ears: 2, wary: 0.05, collar: "#f0c04a" },
];
// Every one of them has a will of its own: it looks where it likes, a little later than the others, and turns its head for that
// and does not flip it. sees: what it has to look at. howl: its nose goes up. snap: it barks. glad: it pants. out: how far it
// reaches for something. All of these are of one head, the ones of the dog are for all three.
class Cerberus extends Critter {
  constructor(x, y, more) {
    super(x, y, [70, 10, 70, 104], drawPup, Object.assign({ like: drawPup, howl: 0, low2: 0, glad: 0, stride: 37, sits: 99, bulk: [38, 70, 2], pulled: 0 }, more));
    this.three = THREE.map((o, i) => ({
      o, x: o.at[0][0], y: o.at[0][1], turn: 1.1, pitch: 0, cocks: 0, howl: 0, snap: 0, glad: 0, out: 0, asleep: false, sees: null,
      up: 0, jaw: 0, pant: 0, ear: 0, lid: 1, blinks: rnd(0.6, 4), idle: rnd(0.8, 2.5), glance: 0, tilts: 0, t: i * 1.7,
    }));
  }
  tick(dt, r) {
    super.tick(dt, r);
    if (dt <= 0) return;
    const go = this.walk * (1 - this.sit),
      beat = this.phase * Math.PI * 2,
      side = this.d;
    this.pulled = nears(this.pulled, clamp(this.speed * side * 0.02, -5, 9), 7, dt);
    this.three.forEach((h, i) => {
      const lie = this.low2,
        sleeps = h.asleep || this.dozes,
        [a, b, c] = h.o.at,
        rest = [mix(mix(a[0], b[0], this.sit), c[0], lie), mix(mix(a[1], b[1], this.sit), c[1], lie)];
      h.t += dt;
      // When nothing happens they do not all look at the same thing.
      h.idle -= dt;
      if (h.idle < 0) {
        h.glance = h.glance || Math.random() > 0.6 ? 0 : Math.random() < h.o.wary ? -1 : 1;
        h.idle = h.glance ? rnd(0.7, 1.5) : rnd(1.6, 3.6);
        h.tilts = Math.random() < 0.35 ? rnd(-13, 13) : 0;
      }
      const at = h.sees || (this.asleep ? null : this.sees) || (h.glance ? [this.x + 150 * side * h.glance, this.y + 60] : [r.m.x, r.fl + r.m.y + 36]),
        dx = (at[0] - this.x) * side - h.x * HOUNDSIZE,
        dy = at[1] - this.y + h.y * HOUNDSIZE,
        way = sleeps ? 1.15 : clamp(dx / 38, -1.2, 1.2);
      h.turn = nears(h.turn, way, sleeps ? 3 : 7.5 - i * 0.7, dt);
      h.pitch = nears(h.pitch, sleeps ? 7 * (1 - lie) + 2 : clamp((-dy / Math.max(60, Math.abs(dx))) * 40, -24, 24) * (1 - lie * 0.7), 7, dt);
      h.cocks = nears(h.cocks, sleeps ? (i - 1) * 4 : h.tilts, 5, dt);
      // The mouth opens fast and shuts a little slower. Both the long howl and the short bark come from the neck.
      h.up = nears(h.up, Math.max(h.howl, this.howl), 9, dt);
      h.jaw = nears(h.jaw, Math.max(h.snap, h.howl * 0.8, this.howl * 0.8), h.snap || h.howl ? 34 : 17, dt);
      h.pant = nears(h.pant, sleeps ? 0 : Math.max(h.glad, this.glad), 8, dt);
      h.blinks -= dt;
      if (h.blinks < 0) h.blinks = rnd(1.8, 4.8);
      h.lid = nears(h.lid, sleeps || h.blinks < 0.09 ? 0 : 1, sleeps ? 6 : 42, dt);
      springs(h, "ear", clamp(-this.rise * 0.05 - Math.abs(this.speed) * 0.05 - h.jaw * 9 - h.up * 14, -26, 20), 190, 12 - i, dt);
      // Necks give: they carry on when the dog stops, go up and down one after the other, and lean towards what is of interest.
      const reach = sleeps ? 0 : h.out + h.jaw * 5 * (1 - h.up),
        l = Math.hypot(dx, dy) || 1,
        breath = Math.sin(this.age * 2.2 - i * 0.6) * (sleeps ? 1.1 : 0.7),
        bob = go * (mix(Math.sin(beat * 2 - 0.7 - i * 0.5) * 1.5, Math.sin(beat - 0.5 - i * 0.45) * 4, this.fast));
      springs(h, "x", rest[0] - this.pulled * (0.7 + i * 0.1) + clamp(dx / 60, -2, 2) * (1 - lie) + (dx / l) * reach - h.up * 5, 150 - i * 16, 15, dt);
      springs(h, "y", rest[1] + bob * (1 - lie) - breath + clamp(-dy / 60, -2, 2) * (1 - lie) - (dy / l) * reach - h.up * 6, 150 - i * 16, 15, dt);
    });
  }
  // The crown of the one in the middle, for hands and hats.
  crown() {
    const h = this.three[1];
    return [h.x * HOUNDSIZE, -h.y * HOUNDSIZE + 11];
  }
  // Where that head is on the screen, and where its mouth is.
  spot(i) {
    const h = this.three[i];
    return [this.x + h.x * HOUNDSIZE * this.f, this.y - h.y * HOUNDSIZE];
  }
  mouth(i, far = 17) {
    const [x, y] = this.spot(i),
      h = this.three[i],
      s = Math.sin(h.turn),
      q = (h.pitch * s * Math.PI) / 180;
    return [x + (far * s * Math.cos(q) - 5 * Math.sin(q)) * HOUNDSIZE * this.f, y - (far * s * Math.sin(q) + 5 * Math.cos(q)) * HOUNDSIZE];
  }
}
// One of the heads. It is round, so what is on it goes round it: h.turn is 0 when it looks at us, and 1.57 to the side.
function houndHead(g, h, k) {
  // k: how wide the dog is just now. While it turns round the heads look at us, and stay as wide as heads are.
  const turn = h.turn * clamp((k - 0.42) / 0.5, 0, 1),
    s = Math.sin(turn),
    open = clamp(h.jaw, 0, 1) * 7 + h.pant * (2.8 + Math.sin(h.t * 11) * 0.8) * (1 - h.jaw),
    lag = h.ear * (s < 0 ? -1 : 1),
    front = Math.abs(Math.cos(turn)),
    C = HOUNDCOAT;
  g.save();
  g.move(h.x, h.y);
  g.size(1 / k, 1);
  g.turn((h.pitch - h.up * 42 - h.jaw * 7 * (1 - h.up)) * s + h.cocks * (0.35 + 0.65 * front), 0, 5);
  const ears = (near) => {
    for (const e of [-1, 1]) {
      const a = turn + e * 1.15,
        z = Math.cos(a);
      if (z > 0 !== near) continue;
      const x = 8.6 * Math.sin(a),
        w = 4.2 + 1.4 * Math.abs(z),
        out2 = Math.sin(a) * 4,
        lean = lag * 0.24,
        hangs = h.o.ears === 2 || (h.o.ears === 1 && e > 0),
        col = near ? C : HOUNDFAR;
      if (hangs) {
        const tx = x + out2 * 0.9 - s * 2.4 + lean * 0.8,
          ty = 5 - Math.abs(lean) * 0.8;
        solid(g, `M${f1(x - w)} -7Q${f1(x)} -12 ${f1(x + w)} -7Q${f1(tx + w * 1.05)} ${f1(ty - 6)} ${f1(tx + 1)} ${f1(ty)}Q${f1(tx - w)} ${f1(ty - 2)} ${f1(x - w)} -7Z`, near ? HOUNDFAR : HOUNDLINE, 1.6, 0.9);
      } else {
        const tx = x + out2 * 0.7 - lean - s * 1.5,
          ty = -21.5 + Math.abs(lean) * 0.7;
        solid(g, `M${f1(x - w)} -5Q${f1(x - w * 0.9 + (tx - x) * 0.4)} -15 ${f1(tx)} ${f1(ty)}Q${f1(x + w * 1.1 + (tx - x) * 0.4)} -14 ${f1(x + w)} -5Z`, col, 1.6, 0.9);
        if (near) g.path(`M${f1(x - w * 0.45)} -7Q${f1(x - w * 0.4 + (tx - x) * 0.4)} -13 ${f1(mix(x, tx, 0.85))} ${f1(ty + 4.4)}Q${f1(x + w * 0.55 + (tx - x) * 0.4)} -13 ${f1(x + w * 0.5)} -7Z`, "#b98390", "", 0, 0.75);
      }
    }
  };
  ears(false);
  if (open > 0.6) {
    // The lower jaw, what is in there, and a tongue that hangs out when it is happy.
    skin(g, [[s * 6, 6 + open * 0.5, 6, 4.4], [s * 11.5, 6.4 + open, 5, 3.2]], HOUNDTAN, HOUNDLINE, 1.4);
    g.oval(s * 10, 6 + open * 0.55, 5.4, 2.2 + open * 0.5, "#6a2c34", "", 0, 1);
    if (h.pant > 0.3 && h.jaw < 0.5) {
      const x = s * 12,
        y = 6.4 + open,
        sway = Math.sin(h.t * 11 + 0.8) * 0.7;
      solid(g, `M${f1(x - 2.7)} ${f1(y - 2)}Q${f1(x - 3.2 + sway)} ${f1(y + 7 * h.pant)} ${f1(x + sway)} ${f1(y + 7.4 * h.pant)}Q${f1(x + 3.2 + sway)} ${f1(y + 7 * h.pant)} ${f1(x + 2.7)} ${f1(y - 2)}Z`, "#ef8fa0", 0.8, 0.7);
    }
  }
  skin(g, [[0, 0, 11, 10.2], [s * 2, 3.4, 9.6, 7.8], [s * 8, 3, 7.6, 6.2], [s * 12.4, 3.4, 6, 5]], C, HOUNDLINE, 1.7);
  // Tan where such dogs have it: the muzzle, and a spot over each eye.
  g.oval(s * 11.6, 4.8, 6, 3.3, HOUNDTAN, "", 0, 1);
  g.oval(s * 6.6, 6, 6, 2.6, HOUNDTAN, "", 0, 1);
  g.path(`M${f1(s * 16.6)} 2.6Q${f1(s * 16)} 6.2 ${f1(s * 12 - 3 * front)} ${f1(6.8 - open * 0.08)}M${f1(s * 16.6)} 2.6Q${f1(s * 13 + 3.4 * front)} 6.6 ${f1(s * 9 + 5 * front)} 6.6`, "", HOUNDLINE, 0.9, 0.8);
  solid(g, `M${f1(s * 16 - 3.2)} -0.4Q${f1(s * 16)} -2.6 ${f1(s * 16 + 3.2)} -0.4Q${f1(s * 16 + 2.4)} 2.8 ${f1(s * 16)} 3Q${f1(s * 16 - 2.4)} 2.8 ${f1(s * 16 - 3.2)} -0.4Z`, HOUNDLINE, 0, 0.5);
  g.oval(s * 16 - 0.9, -0.5, 0.9, 0.5, "#a59cb8", "", 0, 0.9);
  for (const e of [-1, 1]) {
    const a = turn + e * 0.52,
      z = clamp(Math.cos(a) * 1.7, 0, 1),
      x = 9.4 * Math.sin(a),
      y = -2.4;
    if (z < 0.22) continue;
    g.oval(x + s * 0.4, y - 5.2 + h.jaw * 1.4, 2 * z, 1.3, HOUNDTAN, "", 0, 1);
    if (h.lid < 0.25 || h.up > 0.5) g.path(`M${f1(x - 2.8 * z)} ${f1(y)}Q${f1(x)} ${f1(y + (h.up > 0.5 ? -2.4 : 2.2))} ${f1(x + 2.8 * z)} ${f1(y)}`, "", HOUNDTAN, 1.3, 1);
    else {
      g.oval(x, y, 2.9 * z, 3.1 * h.lid, "#ffd777", HOUNDLINE, 0.8, 1);
      g.oval(x + s * 0.7, y + 0.2, 1.7 * z, 2.2 * h.lid, INK, "", 0, 1);
      g.oval(x + s * 0.7 + 0.6, y - 0.7, 0.6 * z, 0.6, WH, "", 0, 1);
      // It means that, for as long as it barks.
      if (h.jaw > 0.25) g.path(`M${f1(x - 3.4 * z)} ${f1(y - 2.6 - e * 1.1)}L${f1(x + 3.4 * z)} ${f1(y - 2.6 + e * 1.1)}`, "", HOUNDLINE, 1.8, clamp(h.jaw * 3 - 0.75, 0, 1));
    }
  }
  ears(true);
  g.restore();
}
// The dog under them.
function drawHound(g, a) {
  // From the front it is not as thin as paper.
  const thin = Math.max(0.12, Math.abs(a.f)),
    k = Math.max(0.42, thin);
  g.size((HOUNDSIZE * k) / thin, HOUNDSIZE);
  const s = a.sit,
    lie = a.low2,
    M = (k) => [mix(HOUND[k][0][0], HOUND[k][1][0], s), mix(HOUND[k][0][1], HOUND[k][1][1], s)],
    go = a.walk * (1 - s),
    beat = a.phase * Math.PI * 2,
    bob = go * mix(Math.sin(beat * 2) * 1, Math.sin(beat) * 3.4, a.fast),
    pitch = go * a.fast * Math.sin(beat + 0.9) * 3.6,
    breath = Math.sin(a.age * 2.2) * 0.7 * (1 - go),
    hip = M("hip"),
    sh = M("shoulder"),
    C = HOUNDCOAT;
  hip[0] = mix(hip[0], -17, lie);
  hip[1] = mix(hip[1] + bob - pitch, -10, lie);
  sh[0] = mix(sh[0], 14, lie);
  sh[1] = mix(sh[1] + bob + pitch - breath, -12 - breath, lie);
  a.J = { hip, shoulder: sh };
  const legs = legsOf(a, HOUND).map((l, i) => (lie > 0.02 ? [l[0], [mix(l[1][0], l[2] ? 31 + i * 3 : -3 + i * 3, lie), l[1][1]], l[2], l[3]] : l)),
    down = Math.max(clamp((s - 0.35) * 3, 0, 1), lie),
    // On the other side they stand a little further back.
    apart = 6 * (1 - go) * (1 - down),
    paw = (l, col) => solid(g, `M${f1(l[1][0] - 3.6)} ${f1(l[1][1])}Q${f1(l[1][0] - 4)} ${f1(l[1][1] - 5.4)} ${f1(l[1][0] + 1.6)} ${f1(l[1][1] - 5.2)}Q${f1(l[1][0] + 7.4)} ${f1(l[1][1] - 4.8)} ${f1(l[1][0] + 7)} ${f1(l[1][1])}Z`, col, 0.9, 0.8);
  legs[1][1][0] += apart;
  legs[3][1][0] -= apart;
  solid(g, legShape(legs[1], 5.6, 2.5, Math.max(s, lie)), HOUNDFAR, 1.2, 0.9);
  paw(legs[1], tone(HOUNDTAN, HOUNDFAR, 0.45));
  if (down < 0.98) {
    solid(g, legShape(legs[3], 7.6, 2.4), HOUNDFAR, 1.2, 0.9);
    paw(legs[3], tone(HOUNDTAN, HOUNDFAR, 0.45));
  }
  // The tail says how the vote has gone.
  const happy = Math.max(a.glad, (a.three[0].glad + a.three[1].glad + a.three[2].glad) / 3);
  tailPath(a, hip[0] - 7, hip[1] - 3, mix(mix(-154, -172, s), -186, lie) + happy * Math.sin(a.age * 17) * 24, 30);
  solid(g, taper([[hip[0] - 4, hip[1] - 2.4], ...a.along], [3.8, 3.4, 3, 2.7, 2.3, 1.9, 1.1]), C, 1.4, 0.9);
  // Behind the body: the neck and the head on the other side.
  const neck = (i) => {
    const h = a.three[i],
      root = [mix(h.o.root[0], [2, 20, 14][i], lie) + (sh[0] - 13) * (1 - lie), mix(h.o.root[1], -13, lie) + (sh[1] + 30) * (1 - lie)],
      end = [h.x - Math.sin(h.turn) * 2.6, h.y + 4],
      mid = [mix(root[0], end[0], 0.5) - 1.5 + i * 1.4, mix(root[1], end[1], 0.5) - (i ? 1.5 : 0)],
      wide = [10, 7.8, 7];
    solid(g, taper([root, mid, end], wide), i ? C : tone(C, HOUNDFAR, 0.5), 2, 0.9);
    // A collar, across the neck.
    const q = 0.66,
      x = mix(mid[0], end[0], q * 0.75),
      y = mix(mid[1], end[1], q * 0.75),
      l = Math.hypot(end[0] - mid[0], end[1] - mid[1]) || 1,
      ux = (end[0] - mid[0]) / l,
      uy = (end[1] - mid[1]) / l,
      w = 7.4;
    g.path(`M${f1(x - uy * w)} ${f1(y + ux * w)}Q${f1(x - ux * 3.4)} ${f1(y - uy * 3.4)} ${f1(x + uy * w)} ${f1(y - ux * w)}`, "", HOUNDLINE, 5.4, 0.9);
    g.path(`M${f1(x - uy * w)} ${f1(y + ux * w)}Q${f1(x - ux * 3.4)} ${f1(y - uy * 3.4)} ${f1(x + uy * w)} ${f1(y - ux * w)}`, "", h.o.collar, 3.6, 1);
    knob(g, x - ux * 3 + uy * 0.4, y - uy * 3 + 0.6, 1.9, 1.9, BRASS, 0.5, 0.6);
    return root;
  };
  neck(0);
  houndHead(g, a.three[0], k);
  const arch = mix(-0.4 - a.fast * go * Math.sin(beat) * 3.4, -3, s) * (1 - lie),
    mid = [(hip[0] + sh[0]) / 2 - 1, (hip[1] + sh[1]) / 2 + arch];
  g.piece(taper([[hip[0] - 3, hip[1] + mix(1, 3, s * (1 - lie))], [hip[0] + 2, hip[1]], mid, [sh[0] - 3, sh[1] + 1], [sh[0] + 5, sh[1] + 1]], [7.8, mix(9, 10.4, s), 8.2, 11.6, 8.6]));
  g.lump(sh[0] + 3, sh[1] + 1.6, 11.4, mix(12.4, 10.6, lie));
  if (down > 0.02) {
    g.lump(hip[0] + 5, hip[1] + 3 * (1 - lie), 11.4 * down, mix(10.6, 8.8, lie) * down);
    g.piece(taper([[hip[0], -2.8], [hip[0] + 9, -2.7], [hip[0] + 16 * down, -2.5]], [2.7, 2.7, 2.5]));
  }
  g.body(C, 3.4, 0.9, "", 1);
  if (down < 0.98) {
    etchLeg(g, legs[2], 8.6, 2.6, C, HOUNDLINE);
    paw(legs[2], HOUNDTAN);
  } else g.path(`M${f1(hip[0] + 11)} ${f1(hip[1] - 5)}Q${f1(hip[0] + 18)} ${f1(hip[1] + 1)} ${f1(hip[0] + 13)} ${f1(hip[1] + 8)}`, "", HOUNDLINE, 1, 0.5);
  // Two spots on the chest.
  g.oval(sh[0] + 9.6, sh[1] + 5 - 2 * lie, 3.4, 5.4 - 2 * lie, HOUNDTAN, "", 0, 0.95);
  etchLeg(g, legs[0], 6.4, 2.6, C, HOUNDLINE, Math.max(s, lie));
  paw(legs[0], HOUNDTAN);
  for (const i of [1, 2]) {
    const root = neck(i);
    // It grows out of the shoulders, so there is no line where it begins.
    g.oval(root[0] - 1, root[1] + 2.4, 8.6, 7.4, C, "", 0, 1);
    houndHead(g, a.three[i], k);
  }
  if (a.onHead) {
    const h = a.three[1];
    g.move(h.x, h.y);
    a.onHead(g, a);
  }
}
function* barks(r, c, n = 3, ms = 150) {
  for (let i = 0; i < n; i++) {
    const h = c.three[i % 3],
      [x, y] = c.mouth(i % 3, 26);
    h.snap = 1;
    r.later(95, () => { h.snap = 0; });
    S.pat();
    c.sqV = 0.9;
    r.fx("dash", { of: c, x: 60 + x - r.m.x, y: 110 - y - r.oy(), vx: 120 * c.d, vy: rnd(-30, 30), s: 0.8, life: 0.22 });
    yield r.w8(ms);
  }
}
const gameBall = (r, x, y, c = "#e5405e") => put(r, x, y, [12, 12, 12, 12], (g, a) => {
  g.turn(a.x * 5, 0, 0);
  knob(g, 0, 0, 10, 10, c, 2.4, 0.9);
  g.path("M-9 -3Q0 -9 9 -3M-9 4Q0 10 9 4", "", WH, 1.8, 0.8);
}, { low: 10, bounce: 0.5, k: 0.1 });
ENDS.cerberus = {
  // One ball. That was not thought through.
  *balls(r, d, c, g2) {
    const b = gameBall(r, ...tipOf(r));
    slide(r, b, "k", 1, 200, spring2);
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: -4, gx: 6 * d });
    for (const h of c.three) {
      h.sees = [b.x, b.y + 30];
      h.glad = 1;
    }
    yield r.w8(500);
    r.to({ b: 14 * d }, 1.6);
    S.glide();
    const goes = arc(r, b, c.x + 190 * d, r.base + 10, 60, 700);
    c.d = d;
    yield r.w8(200);
    const run2 = slide(r, c, "x", c.x + 152 * d, 620);
    yield goes;
    yield run2;
    b.x = c.x + 36 * d;
    S.pat();
    // Mine. No, mine. No, mine!
    r.to({ b: 0, ex: 0, ax: 0, oL: 1.3, oR: 1.3, gx: 7 * d });
    for (let i = 0; i < 9; i++) {
      const [x, y] = c.mouth(i % 3);
      b.x = nears(b.x, x, 60, 0.06);
      b.y = nears(b.y, y, 60, 0.06);
      c.shake = 3;
      c.three[i % 3].snap = 0.5;
      r.later(90, () => { c.three[i % 3].snap = 0; });
      S.pat();
      yield r.w8(130);
    }
    b.g = 900;
    b.vx = -60 * d;
    b.vy = 120;
    for (const h of c.three) h.glad = 0;
    c.d = -d;
    yield* barks(r, c, 5, 130);
    // It thinks. It has more of them.
    r.to(PONDERS);
    yield r.w8(500);
    r.to({ ex: 0, ey: 0, ear: 1.2, gy: 0, gx: 6 * d, oL: 1.3, oR: 1.3 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1, life: 0.6 });
    yield r.w8(400);
    const two = [gameBall(r, ...tipOf(r), "#5f8ddb"), gameBall(r, r.m.x - 20, r.fl + 60, "#f0c04a")];
    two.forEach((q) => slide(r, q, "k", 1, 200, spring2));
    yield r.w8(300);
    b.g = 0;
    b.vx = b.vy = 0;
    r.to({ b: 13 * d }, 1.6);
    const each = [b].concat(two);
    each.forEach((q, i) => {
      arc(r, q, ...c.mouth(i, 19), 40 + i * 16, 480 + i * 90).then(() => {
        S.pat();
        c.three[i].glad = 1;
        slide(r, q, "k", 0.74, 160);
        q.move = (a) => {
          [a.x, a.y] = c.mouth(i, 19);
          a.gone = c.gone;
        };
      });
    });
    yield r.w8(900);
    r.to({ b: 0 });
    c.joy = true;
    glad(r, { gx: 5 * d, bl: 0.4 });
    r.burst("heart", 3, (i) => off(r, c, -16 + i * 16, 90, { vy: -26, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(900);
    // And who brings them back? None of them lets go of anything any more.
    yield slide(r, c, "x", r.m.x + 104 * d, 900);
    r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: 24, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    for (const h of c.three) h.sees = [r.m.x, r.fl + 200];
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    glad(r, { gx: 4 * d });
    yield r.w8(500);
    for (const h of c.three) h.sees = null;
  },
  // It has two corners. That is one too few.
  *pats2(r, d, c, g2) {
    yield slide(r, c, "x", r.m.x + 98 * d, 700);
    c.sits = 0;
    r.to({ gx: 6 * d, oL: 1.2, oR: 1.2, sy: 0.92 });
    yield r.w8(500);
    const pats = function* (i, n) {
      // That head comes to meet the hand.
      c.three[i].out = [13, 5, 0][i];
      c.three[i].sees = [r.m.x, r.fl + 74];
      for (let k = 0; k < n; k++) {
        const up = [20, 16, 4][i],
          far = [18, 13, 9][i];
        r.to({ [d > 0 ? "ex" : "ax"]: (far + (k % 2 ? 11 : 3)) * d, [d > 0 ? "ey" : "ay"]: up + (k % 2 ? 8 : 0), b: (k % 2 ? 9 : 5) * d });
        S.pat();
        yield r.w8(190);
      }
      c.three[i].glad = 1;
      c.three[i].out = 0;
      r.fx("heart", { of: c, x: 60 + c.spot(i)[0] - r.m.x, y: 110 - c.spot(i)[1] - r.oy() - 20, vy: -24, sway: 5, s: 0.8, life: 1.1 });
    };
    yield* pats(1, 3);
    yield* pats(0, 3);
    // The third one looks at it. It says nothing. It only looks.
    const h = c.three[2];
    h.sees = [r.m.x, r.fl + 30];
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 4 * d });
    yield r.w8(600);
    h.howl = 0.9;
    S.glide();
    r.fx("drop", { of: c, x: 60 + c.spot(2)[0] - r.m.x + 8 * d, y: 110 - c.spot(2)[1] - r.oy(), vy: 6, g: 170, s: 0.8, life: 0.8 });
    r.to({ oL: 1.4, oR: 1.4, c: 0.5, gy: -4 });
    yield r.w8(800);
    // The others join in.
    c.three[1].howl = 0.9;
    c.three[0].howl = 0.9;
    for (const q of c.three) q.glad = 0;
    r.squeeze = true;
    r.to({ sy: 0.84, ear: -0.5 });
    r.burst("note", 5, (i) => off(r, c, -30 + i * 15, 100, { vx: rnd(-20, 20), vy: -30, sway: 5, s: 1, life: 1.1 }));
    yield r.w8(900);
    r.squeeze = false;
    r.to({ sy: 1, ear: 0.9, oL: 1.3, oR: 1.3 });
    for (const q of c.three) q.howl = 0;
    yield r.w8(200);
    // Both corners, and with a foot. It is a question of balance.
    r.to({ [d > 0 ? "rx" : "lx"]: 26 * d, [d > 0 ? "ry" : "ly"]: -34, ex: d > 0 ? 24 : 0, ey: d > 0 ? 18 : 0, ax: d > 0 ? 34 : -22, ay: d > 0 ? 6 : 18, b: -7 * d, oL: 0.8, oR: 1.2 });
    for (let i = 0; i < 9; i++) {
      r.kick({ b: i % 2 ? 40 : -40, ex: i % 2 ? 60 : -60, ax: i % 2 ? -60 : 60, rx: i % 2 ? 50 : -50 });
      if (i === 2) for (const q of c.three) q.glad = 1;
      if (i % 2) S.pat();
      yield r.w8(150);
    }
    c.joy = true;
    glad(r, { gx: 5 * d });
    yield r.w8(300);
    // It falls over. All three of them take care of it.
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.tw("spin", -86 * d, 330, inn);
    S.land(0.5);
    c.sits = 99;
    yield slide(r, c, "x", r.m.x + 84 * d, 300);
    r.squeeze = true;
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 50 : -50, sy: 2 });
      c.three[i % 3].out = 7;
      r.later(80, () => { c.three[i % 3].out = 0; });
      r.fx("drop", { x: rnd(40, 80), y: rnd(60, 90), vx: rnd(-40, 40), vy: -60, g: 300, s: 0.6, life: 0.5 });
      S.pat();
      yield r.w8(140);
    }
    for (const q of c.three) q.howl = 0;
    r.squeeze = false;
    glad(r, { bl: 0.8 });
    r.burst("heart", 3, (i) => ({ x: 30 + i * 30, y: 40, vy: -26, sway: 5, s: 1, life: 1.4 }));
    yield r.w8(900);
    slide(r, c, "x", c.x + 40 * d, 400);
    yield r.tw("spin", 0, 300);
    r.kick({ sy: 3 });
    r.to({ bl: 0.3 });
    yield r.w8(400);
  },
  // Somebody has done it with music before.
  *lyre(r, d, c, g2) {
    r.to({ gx: 0, gy: -5, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    r.setProp("harp");
    r.to({ gx: 5 * d, gy: 1, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    yield* plays(r, 4, 330);
    c.sits = 0;
    c.three[0].asleep = true;
    c.three[0].sees = [c.x + 40 * c.d, r.base - 60];
    r.fx("z", { of: c, x: 60 + c.spot(0)[0] - r.m.x, y: 80 - c.spot(0)[1] - r.oy(), vx: 6, vy: -18, sway: 4, s: 0.8, life: 1.3 });
    yield* plays(r, 3, 330);
    c.three[1].asleep = true;
    c.three[1].sees = [c.x + 40 * c.d, r.base - 60];
    slide(r, c, "low2", 1, 700);
    r.fx("z", { of: c, x: 60 + c.spot(1)[0] - r.m.x, y: 80 - c.spot(1)[1] - r.oy(), vx: 6, vy: -18, sway: 4, s: 0.8, life: 1.3 });
    yield* plays(r, 4, 330);
    // The third one likes it too much.
    const h = c.three[2];
    h.glad = 1;
    r.to({ gx: 6 * d, oL: 1.1, oR: 0.7 });
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      r.tw("mx", i % 2 ? 9 : -9, 200);
      h.howl = i % 2 ? 0.5 : 0.8;
      r.burst("note", 2, (k) => ({ of: c, x: 60 + c.spot(2)[0] - r.m.x + k * 12, y: 100 - c.spot(2)[1] - r.oy(), vx: rnd(-10, 20), vy: -30, sway: 5, s: 1, life: 1 }));
      S.glide();
      yield r.w8(430);
    }
    h.howl = 0;
    r.to({ oL: 1.4, oR: 1.4 });
    // Sh!
    yield r.w8(400);
    r.to({ [d > 0 ? "ex" : "ax"]: -20 * d, [d > 0 ? "ey" : "ay"]: 52, b: 6 * d, oL: 0.9, oR: 0.9, gx: 6 * d });
    c.three[0].asleep = false;
    yield r.w8(600);
    c.three[0].asleep = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    // Then the two of them have a duet, very quietly.
    yield r.w8(300);
    for (let i = 0; i < 4; i++) {
      r.tw("mx", i % 2 ? 7 : -7, 300);
      r.to({ b: i % 2 ? 5 : -5, oL: 0, oR: 0, c: 0.6 });
      h.howl = i % 2 ? 0.35 : 0.1;
      r.fx("note", { x: 60 + rnd(-10, 30) * d, y: 40, vx: rnd(-10, 10), vy: -20, sway: 5, s: 0.7, life: 1.2 });
      yield r.w8(400);
    }
    h.howl = 0;
    h.asleep = true;
    h.sees = [c.x + 40 * c.d, r.base - 60];
    h.glad = 0;
    r.to({ b: 0, oL: 1, oR: 1 });
    r.tw("mx", 0, 100);
    yield r.w8(700);
    glad(r, { gx: 4 * d });
    yield r.w8(400);
    // On the tips of its corners.
    r.to({ pr: 0 });
    yield r.w8(200);
    r.setProp("");
    yield go(r, clamp(r.m.x - 96 * d, r.lo, r.hi), { v: 40, rate: 6, lean: 2, sy: 1.06 });
    yield r.w8(300);
    for (const q of c.three) {
      q.asleep = false;
      q.sees = null;
    }
    slide(r, c, "low2", 0, 300);
  },
};
CLIPS.cerberus = function* (r) {
  const d = yield* stage(r, 330);
  // Something comes. One can hear three of them.
  r.to({ gx: 6 * d, oL: 1.1, oR: 1.1 });
  yield r.w8(300);
  for (let i = 0; i < 3; i++) {
    r.fx("dash", { x: 60 + 90 * d, y: 60 + i * 12, vx: -200 * d, vy: 0, s: 1, life: 0.25 });
    S.pat();
    r.kick({ ear: 7 });
    yield r.w8(190);
  }
  r.to({ gx: 7 * d, oL: 1.3, oR: 1.3 });
  const c = enter(r, new Cerberus(edgeOf(r, d), r.base, { d: -d, legs: 700, flees: 300 }));
  yield slide(r, c, "x", r.m.x + 150 * d, clamp(Math.abs(c.x - r.m.x) * 2.2, 700, 1900), glide);
  startled(r, { gx: 7 * d });
  yield* barks(r, c, 5, 140);
  // One head: a dog. Two heads: well. Three?
  for (let i = 0; i < 3; i++) {
    r.to({ gx: (4 + i * 2) * d, gy: -i * 2, oL: 1.2 + i * 0.1, oR: 1.2 + i * 0.1 });
    r.kick({ ear: 5 });
    yield r.w8(330);
  }
  r.to({ gy: 0, oL: 1, oR: 1 });
  yield* nods(r, 1);
  for (const h of c.three) h.glad = 1;
  yield r.w8(400);
  yield* ends(r, "cerberus", d, c);
  for (const h of c.three) h.asleep = false;
  if (!c.gone && !c.leaving) c.leave(r);
  rest(r);
};
