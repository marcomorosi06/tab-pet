// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does with whatever stands around, when it has nothing particular in mind with it. Every one of these goes with every thing, and turns out
// differently with each: it asks how high that is, how heavy, whether it breaks, smells, shines or answers.

// c: { t the thing, k what that is like, s on which side of Tab it is, p where it is now }. fits: how well that goes with it, and with what Tab feels.
const lookAt2 = (r, t, o = {}) => {
  const p = reachOf(t);
  watch(r, p.x, (p.top + p.low) / 2, o);
};
// It may have been too much for it.
function slipsUp(r, c, how) {
  if (isLost(c.t) || Math.random() > how * (isClumsy() ? 1.7 : 1)) return false;
  blames(r, null, c.t, c.s, rnd(290, 340));
  return true;
}
const TINKERS = {
  // From below, from above, and what is that there?
  studies: { fits: (c, v) => 0.8 + v.wonder + v.bored * 0.5, *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, 26),
      p = reachOf(t),
      high = p.top - p.low;
    for (const q of [0.15, 0.55, 0.95].sort(() => Math.random() - 0.5)) {
      if (isLost(t)) return;
      const y = p.low + high * q;
      r.to({ b: (18 - 9 * q) * s, t: 3 * s, sy: 0.86 + 0.22 * q, gx: 7 * s, gy: clamp((40 - y + r.fl) / 9, -6, 6), oL: rnd(0.7, 1.2), oR: rnd(1, 1.35), ear: rnd(0.4, 1) }, 0.6);
      yield r.w8(rnd(500, 1000));
    }
    if (isLost(t)) return;
    // One touch. Very carefully.
    r.to(Object.assign({ oL: 1.1, oR: 1.1, sy: 1 }, reaching(r, p.x - s * p.half * 0.9, p.low + high * rnd(0.35, 0.8), s)), 0.7);
    yield r.w8(430);
    t.nudge(9 * s);
    S.pat();
    r.kick({ ear: 5 });
    yield r.w8(260);
    r.to(HANDSDOWN);
    if (slipsUp(r, c, c.k.frail * 0.12)) return "oops";
    r.to({ gx: 0, oL: 1, oR: 1, sy: 1, t: 4 * s });
    yield r.w8(400);
    yield* nods(r, 1);
    moved("wonder", 0.1);
  } },
  // A finger's breadth to the left. Now.
  aligns: { fits: (c, v) => 0.6 + 0.5 * v.bored + 0.4 * v.pride, *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, 8);
    r.to({ sy: 0.94, t: 6 * s, oL: 0.35, oR: 1.1, gx: 7 * s, gy: 2 });
    yield r.w8(700);
    for (const u of [1, -1, 1].slice(0, pick([2, 3]))) {
      if (isLost(t)) return;
      const p = reachOf(t);
      r.to(Object.assign({ sy: 0.98, t: 0, oL: 0.9, oR: 0.9 }, reaching(r, p.x - s * p.half, p.low + 26, s)));
      yield r.w8(240);
      const x = clamp(t.x + 6 * u, 40, r.U - 40);
      t.goal.x = x;
      t.place = x - (t.aside || 0);
      t.nudge(5 * u);
      S.pat();
      yield r.w8(200);
      r.to(Object.assign({}, HANDSDOWN, { t: 6 * s * u, oL: u > 0 ? 0.35 : 1.1, oR: u > 0 ? 1.1 : 0.35, sy: 0.95, gx: 7 * s }));
      yield r.w8(rnd(420, 700));
    }
    r.to({ t: 0, oL: 1, oR: 1, sy: 1.04 });
    glad(r);
    moved("pride", 0.12);
    yield r.w8(500);
  } },
  // Off with the dust, whether there is any or not.
  dusts: { fits: (c, v) => 0.6 + 0.4 * v.pride + c.k.shines, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 14),
      p = reachOf(t),
      high = p.top - p.low;
    r.to({ oL: 0.8, oR: 0.8, gx: 6 * s });
    for (let i = 0, n = pick([7, 9, 11]); i < n; i++) {
      if (isLost(t)) return;
      const q = 0.85 - 0.6 * (i / n);
      r.to(reaching(r, p.x - s * p.half * (i % 2 ? 0.2 : 0.95), p.low + high * q, s), 0.9);
      if (i % 2) r.fx("dust", { x: 60 + t.x - r.m.x + rnd(-14, 14), y: 110 - p.low - high * q - r.oy(), vx: 26 * s, vy: 10, s: 0.5, life: 0.5 });
      t.nudge(i % 2 ? 4 : -4);
      yield r.w8(130);
    }
    r.to(HANDSDOWN);
    if (slipsUp(r, c, k.frail * 0.1)) return "oops";
    for (let i = 0; i < (k.shines ? 4 : 2); i++) r.fx("twinkle", { x: 60 + t.x - r.m.x + rnd(-0.7, 0.7) * p.half, y: 110 - p.low - high * rnd(0.3, 0.9) - r.oy(), vy: 0, s: rnd(0.7, 1), life: rnd(0.5, 0.9) });
    glad(r, { gx: 5 * s });
    yield r.w8(700);
  } },
  // One can lean on it. One can lean on everything, until one can not.
  leansOn2: { fits: (c, v) => (c.p.top - c.p.low > 38 ? 0.6 + 0.7 * v.pride + 0.4 * v.bored : 0), *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 2),
      p = reachOf(t);
    if (isLost(t)) return;
    r.to(Object.assign({}, s > 0 ? { ear: 1, ex: 14, ey: 18 } : { ax: -12, ay: 12 }, { b: 9 * s, t: 4 * s, [s > 0 ? "lx" : "rx"]: 5 * s, [s > 0 ? "ly" : "ry"]: -3, oL: 0.6, oR: 0.6, c: -0.6, gx: -4 * s, gy: -2 }), 0.7);
    t.nudge(10 * s);
    yield r.w8(900);
    if (Math.random() < 0.5) {
      r.fx("note", { x: 60 - 20 * s, y: 30, vx: -8 * s, vy: -22, sway: 5, s: 0.7, life: 1.2 });
      for (let i = 0; i < 4; i++) {
        r.to({ [s > 0 ? "ry" : "ly"]: i % 2 ? 0 : -8 });
        yield r.w8(200);
      }
    }
    if (slipsUp(r, c, k.heavy < 0.2 ? 0.7 : k.frail * 0.55)) {
      // There was something there a moment ago.
      const x = clamp(r.m.x + 26 * s, r.lo, r.hi);
      r.to(Object.assign({ oL: 1.6, oR: 1.6 }, HANDSDOWN));
      r.squeeze = true;
      r.tw("x", x, 260);
      yield r.tw("spin", 84 * s, 280, inn);
      r.m.y = 0;
      S.land(0.6);
      dust(r, 3);
      yield r.w8(500);
      r.squeeze = false;
      yield r.w8(300);
      yield r.tw("spin", 0, 300);
      moved("shame", 0.35);
      return "oops";
    }
    yield r.w8(700);
    r.to(Object.assign({ t: 0, lx: 0, rx: 0, ly: 0, ry: 0, oL: 1, oR: 1 }, HANDSDOWN));
    moved("joy", 0.1);
    yield r.w8(300);
  } },
  // Is it smaller than Tab? By how much?
  measures: { fits: (c, v) => 0.4 + 0.5 * v.pride + 0.4 * v.wonder, *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, 4),
      p = reachOf(t),
      high = p.top - p.low;
    r.to({ sy: 1.06, gx: 5 * s, gy: -2, oL: 1, oR: 1, b: 0 });
    yield r.w8(400);
    // With its corner from the top of the one to the top of the other.
    r.to(reaching(r, r.m.x + 50 * s, r.fl + 80, s));
    yield r.w8(300);
    r.to(reaching(r, p.x - s * p.half * 0.4, p.low + clamp(high, 14, 96), s));
    yield r.w8(700);
    if (isLost(t)) return;
    r.to(HANDSDOWN);
    if (high < 70) {
      r.to({ sy: 1.12, oL: 0, oR: 0, c: -1, ear: 1.1, ex: 4, ey: -8 });
      r.jump(120);
      moved("pride", 0.25);
    } else {
      // On its toes, then.
      for (let i = 0; i < 3; i++) {
        r.to({ sy: 1.12 + 0.05 * i, lx: 3, rx: -3, gy: -5, oL: 1.2, oR: 1.2, ear: 1.1 }, 0.8);
        yield r.w8(230);
        r.to({ sy: 1.02 });
        yield r.w8(120);
      }
      r.to({ lx: 0, rx: 0, sy: 0.95, oL: 0.6, oR: 0.6 });
    }
    yield r.w8(700);
  } },
  // Knock, knock. Is anybody at home?
  knocks2: { fits: (c, v) => 0.5 + 0.9 * c.k.hollow + 0.5 * v.wonder, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 6),
      p = reachOf(t),
      y = p.low + (p.top - p.low) * 0.55;
    if (isLost(t)) return;
    r.to(Object.assign({ gx: 6 * s }, reaching(r, p.x - s * (p.half + 8), y, s)));
    yield r.w8(260);
    for (let i = 0; i < 3; i++) {
      r.to(reaching(r, p.x - s * p.half * 0.92, y, s), 1.5);
      yield r.w8(80);
      S.pat();
      t.nudge(7 * s);
      r.to(reaching(r, p.x - s * (p.half + 11), y, s), 1.3);
      yield r.w8(110);
    }
    r.to(HANDSDOWN);
    if (slipsUp(r, c, k.frail * 0.2)) return "oops";
    // It listens.
    r.to({ b: 17 * s, t: 5 * s, oL: 0, oR: 0, c: 0.5, ear: s > 0 ? 1.2 : 0.6 }, 0.6);
    yield r.w8(900);
    if (k.hollow && r.U > 640 && Math.random() < 0.4 * k.hollow && !isLost(t)) return "somebody";
    r.to({ b: 0, t: 0, oL: 1, oR: 1, gx: 5 * s });
    yield* shakesHead(r, 2);
  } },
  // Peekaboo. It does not matter that everybody can see it.
  hidesBehind: { fits: (c, v) => (c.p.half > 15 ? 0.4 + 0.8 * v.joy + 0.9 * v.shame + 0.7 * v.fear : 0), *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, 22),
      p = reachOf(t);
    if (isLost(t)) return;
    // From here on it is the one that is farther away.
    if (!t.getsNearer(r)) return;
    r.to({ sy: 0.9, gx: 5 * s });
    yield go(r, p.x, { v: 60, rate: 12, sy: 0.88 });
    r.to({ sy: clamp((p.top - p.low) / 82, 0.62, 0.94), gx: 0, gy: 2, lx: 6, rx: -6, ear: -0.6, oL: 1, oR: 1 });
    yield r.w8(800);
    let u = pick([-1, 1]);
    for (let i = 0, n = pick([2, 3]); i < n && !isLost(t); i++) {
      yield r.tw("x", clamp(p.x + u * (p.half * 0.7 + 12), r.lo, r.hi), 300, ease);
      r.to({ b: 10 * u, t: 4 * u, gx: 5 * u, ear: 0.9, oL: 1.2, oR: 1.2 });
      yield r.w8(rnd(500, 850));
      r.blink();
      yield r.w8(160);
      r.to({ b: 0, t: 0, gx: 0, ear: -0.4 });
      yield r.tw("x", p.x, 170, inn);
      yield r.w8(rnd(250, 600));
      u = -u;
    }
    // Here it is!
    const d = roomAt(r, s) > roomAt(r, -s) ? s : -s;
    r.to({ lx: 0, rx: 0, sy: 1.08 });
    r.hurry = true;
    yield go(r, clamp(p.x + d * (p.half + 58), r.lo, r.hi), { v: 190, rate: 17, sy: 1 });
    r.hurry = false;
    t.returns = true;
    glad(r, { ear: 1.2, ax: -8, ay: -12, ex: 8, ey: -10 });
    r.jump(170);
    yield r.w8(600);
    r.to(HANDSDOWN);
    moved("joy", 0.2);
  } },
  // Over it. The first time it only looks.
  leaps2: { fits: (c, v) => (c.p.top - c.p.low < 74 && c.p.x - c.p.half > 170 && c.p.x + c.p.half < c.U - 170 ? 0.5 + 0.8 * v.joy + 0.4 * v.pride - v.fear : 0), *does(r, c) {
    const { t, k } = c,
      s = wayTo(r, t),
      p = reachOf(t),
      high = p.top - p.low,
      off2 = clamp(p.x - s * (p.half + 78), 46, r.U - 46);
    yield go(r, clamp(off2 - s * 60, 46, r.U - 46), { v: 80, rate: 11 });
    r.to({ gx: 7 * s, gy: 1, sy: 0.9, b: -4 * s });
    yield r.w8(500);
    if (Math.random() < 0.35) {
      // It runs, and stops. So high?
      yield go(r, off2 + s * 26, { v: 190, rate: 18 });
      r.to({ sy: 0.9, b: -10 * s, oL: 1.5, oR: 1.5, gy: 2 });
      yield r.w8(700);
      yield* backsOff(r, s, 70);
      r.to({ brow: 0.6, oL: 0.8, oR: 0.8, sy: 0.92 });
      yield r.w8(400);
    }
    if (isLost(t)) return;
    yield go(r, off2 + s * 16, { v: 230, rate: 20, keep: 1 });
    r.to({ ga: 0, sy: 0.76 });
    yield r.w8(70);
    const x0 = r.m.x,
      x1 = clamp(p.x + s * (p.half + 58), r.lo, r.hi),
      clears2 = Math.random() > (isClumsy() ? 0.45 : 0.16);
    r.to({ sy: 1.16, b: 6 * s, ax: -8, ay: -10, ex: 8, ey: -8, ear: 1, oL: 1.4, oR: 1.4, ly: -10, ry: -10 });
    S.glide();
    yield r.fn("path", 560, (q) => {
      r.m.x = mix(x0, x1, q);
      r.m.y = (high + (clears2 ? 24 : 6)) * 4 * q * (1 - q);
      if (!clears2 && q > 0.5 && !c.hit) {
        c.hit = true;
        if (!isLost(t)) blames(r, null, t, s, 330);
      }
    }, lin);
    r.m.y = 0;
    S.land(0.7);
    dust(r, 3);
    r.kick({ sy: -4 });
    r.to(Object.assign({ ly: 0, ry: 0, sy: 1 }, HANDSDOWN));
    yield r.w8(300);
    if (!clears2) {
      moved("shame", 0.3);
      return "oops";
    }
    moved("pride", 0.35);
    moved("joy", 0.2);
    glad(r, { sy: 1.07, ear: 1.1, ex: 5, ey: -10 });
    r.proud = Clock.now;
    yield r.w8(800);
    r.to(HANDSDOWN);
  } },
  // Ta-da.
  presents: { fits: (c, v) => 0.4 + 1.3 * v.pride + 0.5 * v.joy, *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, 18),
      p = reachOf(t),
      y = (p.top + p.low) / 2;
    if (isLost(t)) return;
    r.to({ gx: 0, gy: -1, sy: 1.05, oL: 1.1, oR: 1.1, ear: 0.8 });
    yield r.w8(500);
    r.to(Object.assign({}, TOUCHED, reaching(r, p.x - s * p.half * 0.6, y + 14, s), { gx: 0 }), 0.8);
    yield r.w8(600);
    // Look here. And here.
    for (const q of [0.9, 0.2]) {
      r.to(reaching(r, p.x - s * p.half * 0.8, p.low + (p.top - p.low) * q, s), 0.7);
      r.fx("twinkle", { x: 60 + p.x - r.m.x + rnd(-10, 10), y: 110 - y - 10 * q - r.oy(), vy: 0, s: 0.9, life: 0.6 });
      yield r.w8(480);
    }
    r.to(Object.assign({ sy: 0.84, b: 8 * -s, gy: 5 }, { ex: 0, ey: 0, ax: 0, ay: 0 }));
    yield r.w8(600);
    r.to({ sy: 1.03, b: 0, gy: 0, oL: 1, oR: 1 });
    moved("pride", 0.1);
    yield r.w8(300);
  } },
  // Hmm. That one smells of something.
  smells2: { fits: (c, v) => c.k.smells * (0.9 + 0.5 * v.fond) + 0.12, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 6),
      p = reachOf(t);
    r.to({ b: 16 * s, t: 4 * s, sy: 1.03, gx: 5 * s, oL: 0, oR: 0, c: -0.4, ear: 0.4 }, 0.5);
    for (let i = 0; i < 3; i++) {
      yield r.w8(260);
      r.to({ sy: i % 2 ? 1.02 : 1.08 }, 0.5);
    }
    yield r.w8(400);
    if (isLost(t)) return;
    if (k.smells) {
      r.to(Object.assign({ bl: 0.4 }, TOUCHED, { b: 9 * s }));
      r.fx("heart", { x: 60 + (p.x - r.m.x) * 0.6, y: 34, vy: -22, sway: 5, s: 0.7, life: 1.3 });
      moved("fond", 0.2);
      if (Math.random() < 0.3) {
        r.to({ b: -9 * s, sy: 1.1, oL: 0.3, oR: 0.3, bl: 0 });
        yield r.w8(500);
        r.squeeze = true;
        r.to({ b: 20 * s, sy: 0.86 }, 1.4);
        t.nudge(30 * s);
        S.crush();
        r.burst("drop", 4, () => ({ x: 60 + 40 * s, y: 80, vx: s * rnd(60, 180), vy: rnd(-50, 20), g: 420, s: 0.6, life: 0.5 }));
        yield r.w8(420);
        r.squeeze = false;
        if (slipsUp(r, c, k.frail * 0.2)) return "oops";
      }
    } else {
      // Of paper. What did it expect?
      r.to({ b: -3 * s, oL: 0.7, oR: 1.1, sy: 1, t: 3 });
    }
    yield r.w8(700);
    r.to({ bl: 0, b: 0, t: 0, oL: 1, oR: 1, sy: 1 });
  } },
  // It pushes. Something moves, but not always that.
  budges: { fits: (c, v) => 0.4 + 0.5 * v.cross + 0.3 * v.bored + 0.3 * c.k.heavy, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, -6),
      p = reachOf(t);
    if (isLost(t)) return;
    const far = 34 * (1.1 - k.heavy),
      to = clamp(t.x + far * s, 40, r.U - 40),
      blocked2 = keepsakes(r).some((o) => o !== t && !o.on && Math.abs(o.x - to) < o.body()[0] + t.body()[0] + 12);
    r.to(Object.assign({ brow: 0.6, oL: 0.8, oR: 0.8, sy: 0.92 }, reaching(r, p.x - s * p.half, p.low + 34, s), { b: 13 * s }));
    yield r.w8(300);
    if (k.heavy > 0.7 || blocked2) {
      // It does not move. The floor does.
      r.squeeze = true;
      const x = r.m.x;
      for (let i = 0; i < 8; i++) {
        r.to({ lx: (i % 2 ? -10 : 2) * s, rx: (i % 2 ? 2 : -10) * s, b: (14 + (i % 2) * 3) * s });
        r.fx("dust", { x: 60 - 26 * s, y: 107, vx: -50 * s, vy: -14, s: 0.7, life: 0.4 });
        t.nudge(3 * s);
        yield r.w8(110);
      }
      r.tw("x", clamp(x - 8 * s, r.lo, r.hi), 200);
      r.squeeze = false;
      r.to(Object.assign({ lx: 0, rx: 0, sy: 0.88, oL: 0.6, oR: 0.6, brow: 0 }, HANDSDOWN));
      sweat(r, -s);
      yield r.w8(900);
      return;
    }
    if (slipsUp(r, c, k.frail * 0.3)) {
      moved("shame", 0.25);
      return "oops";
    }
    const x0 = r.m.x,
      from = t.x;
    r.dir = s;
    r.rate = 10;
    r.to({ ga: 0.8 });
    yield r.fn("path", 700, (q) => {
      if (isLost(t)) return;
      t.x = t.goal.x = mix(from, to, q);
      r.m.x = clamp(x0 + t.x - from, r.lo, r.hi);
    }, ease);
    r.to(Object.assign({ ga: 0, brow: 0, sy: 1 }, HANDSDOWN));
    if (!isLost(t)) {
      t.place = t.goal.x - (t.aside || 0);
      t.moved = true;
    }
    yield r.w8(200);
    // Better. Or was it better before?
    r.to({ t: 5 * s, oL: 0.6, oR: 1.1 });
    yield r.w8(600);
    r.to({ t: 0, oL: 1, oR: 1 });
  } },
  // It tells it something. Whoever stands still listens.
  confides: { fits: (c, v) => 0.3 + 0.9 * v.fond + 0.7 * v.sad + 0.5 * c.k.face, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 14),
      sad = feelsLike("sad") > 0.3;
    r.to({ gx: 6 * s, gy: 2, b: 6 * s });
    yield r.w8(400);
    for (let i = 0; i < pick([3, 4]); i++) {
      if (isLost(t)) return;
      r.to(sad ? { sy: 0.95, brow: -0.6, gy: 5, oL: 0.7, oR: 0.7 } : { sy: i % 2 ? 1.06 : 0.97, ex: i % 2 ? 14 : 0, ey: i % 2 ? 4 : 0, ax: i % 2 ? 0 : -10, ay: i % 2 ? 0 : 2, ear: 0.9, b: (4 + 5 * (i % 2)) * s });
      if (i % 2) t.nudge(5 * s);
      yield r.w8(rnd(360, 620));
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
      yield r.w8(220);
    }
    // And what does it say to that?
    r.to({ b: 12 * s, t: 3 * s, ear: 1, oL: 1.1, oR: 1.1, brow: 0, gy: 0 }, 0.6);
    yield r.w8(900);
    if (sad) {
      soul.v.sad *= 0.5;
      r.to({ oL: 0, oR: 0, c: 0.4, b: 14 * s, sy: 0.96 }, 0.5);
      yield r.w8(1100);
    } else {
      yield* nods(r, 2);
      moved("fond", 0.15);
    }
    r.to({ b: 0, t: 0, oL: 1, oR: 1 });
    yield r.w8(200);
  } },
  // One can blow at it.
  blows: { fits: (c, v) => 0.3 + 0.9 * c.k.sways + 0.3 * v.joy, *does(r, c) {
    const { t, k } = c,
      s = yield* standsBy2(r, t, 40),
      p = reachOf(t);
    for (let i = 0, n = pick([1, 2, 3]); i < n; i++) {
      r.to({ sy: 1.12, b: -8 * s, oL: 0.6, oR: 0.6, bl: 0.4, gx: 5 * s }, 0.6);
      yield r.w8(420);
      r.to({ sy: 0.9, b: 14 * s, oL: 0, oR: 0, c: 0.5, bl: 0 }, 1.2);
      for (let j = 0; j < 4; j++) {
        r.fx("gust", { x: 60 + 46 * s, y: 66 + 9 * j - 14, vx: 330 * s, vy: 0, s: 0.6, life: 0.24 });
        if (j === 1 && !isLost(t)) t.nudge((22 + 34 * k.sways) * s * (1 + i * 0.5));
        yield r.w8(60);
      }
      if (slipsUp(r, c, (0.12 + 0.3 * i) * (1 - k.heavy) * k.frail)) return "oops";
      r.to({ oL: 1.1, oR: 1.1, sy: 1, b: 5 * s });
      yield r.w8(700);
    }
    glad(r, { gx: 5 * s, b: 0 });
    yield r.w8(500);
  } },
  // Round it, with everything that has a corner.
  whirls: { fits: (c, v, r) => (c.p.x - c.p.half > 130 && c.p.x + c.p.half < c.U - 130 && standsAlone(r, c.t, 110) ? 0.1 + 1.2 * v.joy : 0), *does(r, c) {
    const { t } = c,
      p = reachOf(t),
      wide = p.half + 52;
    let s = wayTo(r, t);
    yield go(r, clamp(p.x - s * wide, 46, r.U - 46), { v: 90, rate: 12 });
    for (let i = 0, n = pick([3, 4]); i < n && !isLost(t); i++) {
      // Behind it on the way there, in front of it on the way back.
      const front = i % 2 === 0;
      if (front) t.back = true;
      else if (!t.getsNearer(r)) break;
      r.to(Object.assign({}, TOUCHED, { ax: -10, ay: -10, ex: 10, ey: -8, ear: 1.1 }));
      r.fx("note", { x: 60, y: 16, vx: -10 * s, vy: -20, sway: 6, s: 0.8, life: 1.1 });
      yield go(r, p.x + s * wide, { v: 150, rate: 15, lean: 3, ax: -10, ay: -10, ex: 10, ey: -8, ear: 1.1, oL: 0, oR: 0, c: -1 });
      t.nudge(8 * s);
      s = -s;
    }
    t.returns = true;
    r.to(HANDSDOWN);
    r.tw("dizzy", 0.7, 100);
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? -8 : 8, t: i % 2 ? -3 : 3, oL: 0.9, oR: 0.9 });
      yield r.w8(200);
    }
    r.tw("dizzy", 0, 300);
    moved("joy", 0.2);
  } },
  // Down it sits, with its back to it. A good place.
  restsBy: { fits: (c, v) => 0.3 + 0.8 * v.bored + 0.5 * v.sad + tiredness(), *does(r, c) {
    const { t } = c,
      s = yield* standsBy2(r, t, -2);
    r.to({ sy: 0.82, lx: -7, rx: 7, b: 11 * s, t: 5 * s, gx: -4 * s, gy: -4, oL: 0.8, oR: 0.8, ear: 0.2 }, 0.6);
    t.nudge(8 * s);
    yield r.w8(1300);
    yield* breathes(r, 1.3);
    r.to({ sy: 0.82, lx: -7, rx: 7, b: 11 * s, t: 5 * s, oL: 0.35, oR: 0.35, c: 0.5 }, 0.5);
    yield r.w8(1500);
    if (isLost(t)) {
      // Now it is gone, and so is what it leaned against.
      startled(r, { b: 24 * s });
      yield r.w8(400);
    }
    r.to({ sy: 1, lx: 0, rx: 0, b: 0, t: 0, oL: 1, oR: 1, gy: 0 }, 0.7);
    yield r.w8(300);
  } },
};
function tinkersWith(r, to) {
  // Whoever is still on its way home, and in no hurry, is not to get in between.
  const near = (a) => r.actors.some((w) => w.like2 && !w.gone && Math.abs(w.x - a.x) < a.body()[0] + 130),
    things = keepsakes(r).filter((a) => !isLost(a) && !a.broken && a.x > 60 && a.x < r.U - 60 && !near(a));
  if (!things.length || r.win) return null;
  const t = (to && things.find((a) => a.constructor.name === to)) || oneOf(things.map((a) => [a, 0.15 + fresher("with " + a.constructor.name, 5)])) || things[0];
  return { t, k: likenessOf(t), p: reachOf(t), s: wayTo(r, t), U: r.U };
}
function* tinkers(r) {
  const q0 = soul.sendsFor,
    c = tinkersWith(r, q0.to);
  soul.sendsFor = {};
  if (!c) return yield* improvises(r);
  did("with " + c.t.constructor.name);
  touch.care = c.t;
  let last = "";
  for (let i = 0, n = q0.beats || pick([1, 1, 2]); i < n; i++) {
    const v = wanes(),
      list = [];
    for (const q in TINKERS) {
      if (q === last || (q0.told && !q0.told.includes(q))) continue;
      c.p = reachOf(c.t);
      list.push([q, Math.max(0, TINKERS[q].fits(c, v, r)) * (0.1 + fresher(c.t.constructor.name + " " + q, 14)) * (0.4 + 0.6 * fresher(q, 7))]);
    }
    const what = oneOf(list);
    if (!what || isLost(c.t)) break;
    did(c.t.constructor.name + " " + what);
    did(what);
    last = what;
    c.s = wayTo(r, c.t);
    const out = yield* TINKERS[what].does(r, c);
    if (out === "oops") {
      crash = null;
      yield r.w8(300);
      r.to(Object.assign({}, HANDSDOWN, { oL: 1.5, oR: 1.5, brow: -0.7, ear: -0.2, gx: 6 * wayTo(r, c.t), gy: 4 }));
      yield r.w8(700);
      // Has anybody seen that?
      yield* looksAround(r, 420);
      r.to({ bl: 0.5, gy: 4, oL: 0.9, oR: 0.9 });
      yield r.w8(500);
      r.to({ bl: 0, brow: 0 });
      yield* repairsAll(r);
      crash = null;
      break;
    }
    if (out === "somebody") {
      return yield* comesOut(r, c);
    }
    yield r.w8(rnd(120, 420));
  }
  rest(r);
  yield r.w8(300);
}
// There was somebody at home.
function* comesOut(r, c) {
  const { t } = c,
    p = reachOf(t),
    name = pick(FOLK.hedgehog.when() > 0.9 ? ["mouse", "snail", "hedgehog"] : ["mouse", "mouse", "snail"]),
    // On the side of Tab, if that can make room for it, and on the other one if not.
    near = -wayTo(r, t),
    need = p.half + 98,
    s = (near > 0 ? r.hi - p.x : p.x - r.lo) > need ? near : -near,
    v = { name, t: null, side: s, k: likenessOf({}), q: FOLK[name], out: "shy", n: 1, last: "", beats: 3 },
    w = (v.w = invites(r, name, p.x, s));
  w.k = 0.05;
  w.goesBehind(r, t);
  w.back = true;
  slide(r, w, "k", 0.92, 200);
  startled(r, { gx: 7 * -s, b: 7 * s, brow: 0 });
  yield* gets(r, w, p.x + s * (p.half - 2), 0.8);
  w.sees = [r.m.x, r.fl + 50];
  yield r.w8(700);
  yield* speaks(r, w);
  r.to(Object.assign({ b: 0 }, TOUCHED));
  yield r.w8(500);
  // After you!
  if (s === near && (r.m.x - p.x) * s < need) yield go(r, p.x + s * need, { v: 70, rate: 11, gx: -6 * s });
  yield* gets(r, w, clamp(p.x + s * (p.half + 34), 30, r.U - 30), 1);
  w.back = false;
  w.comesForward(r);
  v.t = isLost(t) ? null : t;
  v.k = v.t ? likenessOf(t) : v.k;
  v.eyes = follows2(r, w, CALMLY);
  for (let i = 0; i < 3 && !w.gone && !w.leaving; i++) {
    if (!(yield* takesPart(r, v, i % 2 ? DEEDS : ANSWERS))) break;
    yield r.w8(rnd(120, 400));
  }
  yield* bidsFarewell(r, v);
}
CLIPS.tinkers = (r) => tinkers(r);

// ---- two of its things next to each other ----

// Somebody has put one of them there. What do the two of them have to do with each other? Nobody has said that they do.
function neighbourOf(r, a) {
  if (a.on) return null;
  const p = reachOf(a),
    near = keepsakes(r).filter((b) => b !== a && !isLost(b) && !b.broken).map((b) => {
      const q = reachOf(b);
      return [b, Math.abs(q.x - p.x) - q.half - p.half];
    }).filter((q) => q[1] < 46).sort((m, n) => m[1] - n[1]);
  return near.length ? near[0][0] : null;
}
const MATCHES = {
  // There is one, and there is one just like it in there.
  twice: { fits: (A, B) => Math.max(A.shines, B.shines) > 0.7 ? 3 : 0, *does(r, q) {
    const glass = q.A.shines > q.B.shines ? q.a : q.b,
      other = glass === q.a ? q.b : q.a;
    for (const t of [other, glass, other, glass]) {
      lookAt2(r, t, { b: clamp((t.x - r.m.x) / 14, -9, 9), oL: 1.15, oR: 1.15, ear: 0.9 });
      yield r.w8(520);
    }
    startled(r, { oL: 1.4, oR: 1.4, ear: 1.2 });
    yield r.w8(700);
    // One. Two. Behind it there is nobody.
    const s = wayTo(r, glass),
      p = reachOf(glass);
    if (!isLost(glass)) {
      r.to({ b: 22 * s, t: 4 * s, gx: 8 * s, sy: 1.02 }, 0.6);
      yield r.w8(900);
      r.to(Object.assign({ b: 6 * s }, reaching(r, p.x - s * p.half, p.low + 40, s)));
      yield r.w8(260);
      glass.nudge(8 * s);
      S.pat();
      yield r.w8(300);
    }
    r.to(Object.assign({ b: 0, t: 5 * s, gx: 5 * s, oL: 0.8, oR: 1.2 }, HANDSDOWN));
    yield r.w8(900);
    r.to({ t: 0 });
    moved("wonder", 0.4);
  } },
  // This is somebody, and that is somebody. Now you know each other.
  meets3: { fits: (A, B) => (A.face && B.face ? 3 : A.face || B.face ? 0.4 : 0), *does(r, q) {
    for (const [t, i] of [[q.a, 0], [q.b, 1], [q.a, 2], [q.b, 3]]) {
      if (isLost(t)) return;
      const s = wayTo(r, t),
        p = reachOf(t);
      r.to(Object.assign({ gx: 6 * s, oL: 1.05, oR: 1.05, c: 0.5 }, HANDSDOWN, Math.abs(p.x - r.m.x) < 150 ? reaching(r, p.x, (p.top + p.low) / 2, s) : { b: 6 * s, ear: 0.9 }));
      yield r.w8(380);
      t.nudge((i % 2 ? 9 : -9));
      yield r.w8(320);
    }
    r.to(Object.assign({}, HANDSDOWN, TOUCHED));
    const mid = (reachOf(q.a).x + reachOf(q.b).x) / 2;
    r.fx("heart", { x: 60 + mid - r.m.x, y: 110 - Math.max(reachOf(q.a).top, reachOf(q.b).top) - r.oy() - 8, vy: -20, sway: 5, s: 0.8, life: 1.4 });
    moved("fond", 0.25);
    yield r.w8(900);
  } },
  // That is not going to end well. A little more this way.
  parts2: { fits: (A, B) => Math.max(Math.min(A.frail, 1 - A.heavy), Math.min(B.frail, 1 - B.heavy)) > 0.42 ? 1.4 : 0, *does(r, q) {
    const t = q.A.frail >= q.B.frail ? q.a : q.b,
      o = t === q.a ? q.b : q.a,
      d = Math.sign(t.x - o.x) || 1;
    r.to({ oL: 1.3, oR: 1.3, brow: -0.6, ear: 0.5, gx: 7 * wayTo(r, t) });
    yield r.w8(800);
    const s = yield* standsBy2(r, t, 8);
    if (isLost(t)) return;
    const to = clamp(t.x + d * 34, 40, r.U - 40),
      free = !keepsakes(r).some((k) => k !== t && k !== o && !k.on && Math.abs(k.x - to) < k.body()[0] + t.body()[0] + 10);
    r.to(Object.assign({ sy: 0.94, brow: -0.3 }, reaching(r, reachOf(t).x - s * reachOf(t).half, reachOf(t).low + 24, s)));
    yield r.w8(360);
    if (free) {
      const x0 = r.m.x,
        from = t.x;
      yield r.fn("path", 1100, (p) => {
        if (isLost(t)) return;
        t.x = t.goal.x = mix(from, to, p);
        r.m.x = clamp(x0 + t.x - from, r.lo, r.hi);
      }, ease);
      if (!isLost(t)) {
        t.place = t.goal.x - (t.aside || 0);
        t.moved = true;
      }
    }
    r.to(Object.assign({ sy: 1, brow: 0 }, HANDSDOWN));
    yield r.w8(200);
    // Phew.
    r.to({ ex: -26, ey: 12, ear: 0.8, gx: 0, gy: -2, oL: 0.6, oR: 0.6 });
    yield r.w8(420);
    r.to(HANDSDOWN);
    yield* breathes(r, 1);
    moved("pride", 0.15);
  } },
  // Something that smells good, and something with words on it. It knows what that is.
  romance: { fits: (A, B) => (A.smells && B.paper) || (B.smells && A.paper) ? 2 : 0, *does(r, q) {
    for (const t of [q.a, q.b]) {
      lookAt2(r, t, { ear: 0.9 });
      yield r.w8(520);
    }
    r.to(Object.assign({ gx: 0, gy: -2 }, TOUCHED, { bl: 0.6, ear: 0.8 }));
    const mid = (reachOf(q.a).x + reachOf(q.b).x) / 2;
    for (let i = 0; i < 3; i++) {
      r.fx("heart", { x: 60 + mid - r.m.x + (i - 1) * 16, y: 110 - Math.max(reachOf(q.a).top, reachOf(q.b).top) - r.oy(), vy: -18 - 4 * i, sway: 5, s: 0.6 + 0.12 * i, life: 1.4 });
      r.to({ b: i % 2 ? 4 : -4 });
      yield r.w8(330);
    }
    r.to({ b: 0 });
    yield r.w8(500);
    r.to({ bl: 0 });
    moved("fond", 0.35);
  } },
  // Which one is taller? That one. No, that one.
  taller: { fits: () => 0.8, *does(r, q) {
    const [t, o] = reachOf(q.a).top > reachOf(q.b).top ? [q.a, q.b] : [q.b, q.a];
    let s = yield* standsBy2(r, o, 6);
    if (isLost(o) || isLost(t)) return;
    r.to(Object.assign({ gx: 5 * s, sy: 1.02 }, reaching(r, reachOf(o).x, clamp(reachOf(o).top, r.fl + 12, r.fl + 98), s)));
    yield r.w8(700);
    lookAt2(r, t);
    r.to(HANDSDOWN);
    yield r.w8(350);
    s = wayTo(r, t);
    r.to({ sy: 1.12, ex: s > 0 ? 8 : 0, ey: s > 0 ? -16 : 0, ax: s > 0 ? 0 : -8, ay: s > 0 ? 0 : -18, ear: 1.1, gy: -5 });
    yield r.w8(800);
    r.to(Object.assign({ sy: 1, gy: 0 }, HANDSDOWN));
    yield* nods(r, 1);
    // The small one gets a pat for that.
    s = wayTo(r, o);
    if (!isLost(o) && Math.abs(reachOf(o).x - r.m.x) < 130) {
      r.to(Object.assign({}, TOUCHED, reaching(r, reachOf(o).x - s * 4, clamp(reachOf(o).top, r.fl + 10, r.fl + 96), s)));
      yield r.w8(300);
      for (let i = 0; i < 2; i++) {
        o.nudge(4 * s);
        S.pat();
        yield r.w8(240);
      }
    }
    r.to(HANDSDOWN);
  } },
};
function* matches(r, a, b) {
  const q = { a, b, A: likenessOf(a), B: likenessOf(b) },
    list = [];
  touch.care = a;
  for (const n in MATCHES) list.push([n, MATCHES[n].fits(q.A, q.B) * (0.15 + fresher("match " + n, 10))]);
  const what = oneOf(list);
  // From that one to this one, and back.
  for (const t of [a, b, a]) {
    lookAt2(r, t, { b: clamp((t.x - r.m.x) / 16, -7, 7), oL: 0.95, oR: 1.15, ear: 0.8, brow: 0 });
    yield r.w8(430);
  }
  const L = Math.min(reachOf(a).x - reachOf(a).half, reachOf(b).x - reachOf(b).half),
    R = Math.max(reachOf(a).x + reachOf(a).half, reachOf(b).x + reachOf(b).half),
    sides = [L - 62, R + 62].filter((x) => x > 46 && x < r.U - 46).sort((m, n) => Math.abs(m - r.m.x) - Math.abs(n - r.m.x));
  if (sides.length && Math.abs(sides[0] - r.m.x) > 8) yield go(r, sides[0], { v: 80 * nat("pace"), rate: 11 });
  if (isLost(a) || isLost(b) || !what) return;
  did("match " + what);
  yield* MATCHES[what].does(r, q);
  r.to(Object.assign({ b: 0, t: 0, brow: 0, bl: 0 }, HANDSDOWN));
  yield r.w8(200);
}
CLIPS.matches = function* (r) {
  const a = isLost(touch.last) ? keepsakes(r).find((t) => !isLost(t)) : touch.last,
    b = a ? neighbourOf(r, a) : null;
  if (b) yield* matches(r, a, b);
  rest(r);
  yield r.w8(250);
};
