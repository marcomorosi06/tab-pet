// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does about it. The same as in deeds.js, only from the other side: what has just happened, who it was, how well the two of them get on, and what
// Tab feels about all that decides which of these comes to its mind.

// So far from somebody that one of its corners is over their head.
function* comesTo(r, w, o = {}) {
  const s = wayTo(r, w),
    b = bulkOf(w) || [20, 30],
    x = clamp(w.x - s * (b[0] * 0.6 + 58), 46, r.U - 46);
  if (Math.abs(x - r.m.x) > 6) yield go(r, x, Object.assign({ v: 70 * nat("pace"), rate: 10 }, o));
  return wayTo(r, w);
}
const headAt = (w) => {
  const [x, y] = headOf(w),
    k = w.k || 1;
  return [w.x + (w.f === undefined ? w.d : w.f) * x * k * 0.8, w.y + y * k];
};
// Something appears at the end of its corner, and stays there.
function offers(r, s, what) {
  const it = treat(r, what, r.m.x + 50 * s, r.fl + 40, { k: 0.05 }),
    tip = () => (s > 0 ? [97 + r.v.ex, 24 + r.v.ey] : [28 + r.v.ax, 35 + r.v.ay]);
  it.move = () => {
    const [x, y] = tip(),
      f = clamp((110 - y) / 76, 0, 1.2);
    it.x = r.m.x + (x - 60) + r.v.b * f * f + 5 * s;
    it.y = r.fl + r.m.y - r.y + (110 - y) * r.v.sy - r.v.h - 2;
  };
  it.move();
  slide(r, it, "k", 1, 220, spring2);
  return it;
}
// It is eaten, bite by bite.
function* eats(r, w, it, n = 4) {
  const s = w.d;
  it.move = null;
  settlesDown(w);
  for (let i = 0; i < n; i++) {
    w.sqV = i % 2 ? 1.2 : -1.5;
    if (w.like2.flies) slide(r, w, "peck", 0.8, 80).then(() => slide(r, w, "peck", 0, 90));
    r.burst("crumb", 2, () => at(r, it, { y: 110 - it.y - r.oy() - 3, vx: rnd(-40, 40), vy: rnd(-60, -20), g: 460, s: rnd(0.5, 0.8), life: 0.4 }));
    slide(r, it, "k", Math.max(0.05, 1 - (i + 1) / n), 150);
    yield r.w8(w.like2.slow ? 420 : 210);
  }
  it.gone = true;
  w.d = s;
}

// fits: how well it goes with how the last deed has ended, c.out, and with what Tab feels, v.
const MIMICS = {}; // how one does somebody whom one does not see every day, see callers.js
const ANSWERS = {
  // From the head down to the neck, and again. That is what it has a corner for.
  strokes: { fits: (c, v) => (c.out === "asleep" ? 0.3 : 1) * (c.out === "naughty" || c.out === "oops" ? 0.15 : 1) * (0.7 + v.fond + v.joy) * (c.stroked ? 0.15 : 1), *does(r, c) {
    const { w } = c;
    c.stroked = true;
    c.eyes.ends();
    const s = yield* comesTo(r, w),
      [hx, hy] = headAt(w);
    r.to(Object.assign({ oL: 1, oR: 1, c: 0.5, brow: 0, sy: 1 }, reaching(r, hx, hy + 26, s)));
    yield r.w8(420);
    // Not everybody likes that at once.
    if (trusts(w) < 0.42 && Math.random() < 0.7) {
      w.sq = 0.84;
      w.sees = [r.m.x + 50 * s, hy + 30];
      yield r.w8(320);
      yield* gets(r, w, clamp(w.x + 46 * s, 30, r.U - 30), 1.5);
      w.d = -s;
      settlesDown(w);
      r.to(Object.assign({}, HANDSDOWN, { oL: 0.9, oR: 0.9, brow: -0.4, ear: 0, gx: 6 * s }));
      yield r.w8(800);
      moved("sad", 0.12);
      getsToKnow(w, 0.12);
      c.eyes = follows2(r, w, CALMLY);
      return "shy";
    }
    w.joy = true;
    for (let i = 0, n = pick([3, 4, 5]); i < n; i++) {
      const [x, y] = headAt(w);
      r.to(Object.assign({}, TOUCHED, reaching(r, x + 5 * s, y + 5, s), { gy: 3, ear: s > 0 ? 1 : 0.4 }), 0.8);
      w.sqV = -1.1;
      yield r.w8(230);
      r.to(reaching(r, x - 13 * s, y + 1, s), 0.7);
      if (i === 1) r.fx("heart", off(r, w, 0, 56 * (w.k || 1), { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
      yield r.w8(270);
    }
    r.to(HANDSDOWN);
    w.joy = false;
    getsToKnow(w, 0.2);
    moved("fond", 0.22);
    yield* speaks(r, w);
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // Give me your paw. Nobody knows who of the two has taught the other one that.
  shakes2: { fits: (c, v) => (c.q.paws && !c.q.flies && !c.shaken && trusts(c.w) > 0.4 && c.out !== "asleep" ? 0.5 + 0.5 * v.joy + 0.6 * v.pride : 0), *does(r, c) {
    const { w } = c;
    c.shaken = true;
    c.eyes.ends();
    const s = wayTo(r, w),
      low = 23 * w.k,
      hand = (y) => reaching(r, r.m.x + 54 * s, r.fl + low + y, s);
    r.to(Object.assign({ oL: 1.05, oR: 1.05, sy: 0.96, c: 0.5, brow: 0 }, hand(0)));
    yield r.w8(380);
    yield* gets(r, w, clamp(r.m.x + s * (52 + 27 * w.k), 30, r.U - 30), 0.9);
    w.d = -s;
    settlesDown(w);
    w.sees = [r.m.x + 50 * s, r.fl + 20];
    yield r.w8(500);
    // What is it to do with that? Ah.
    slide(r, w, "rot", -7 * s, 200);
    yield r.w8(520);
    slide(r, w, "rot", 0, 160);
    w.sees = [r.m.x, r.fl + 50];
    yield slide(r, w, "paw", 1, 220);
    r.kick({ ear: 4 });
    S.pat();
    r.to(TOUCHED);
    for (let i = 0; i < 3; i++) {
      r.to(hand(-7), 1.2);
      yield slide(r, w, "paw", 0.7, 120);
      r.to(hand(2), 1.2);
      yield slide(r, w, "paw", 1.05, 130);
    }
    slide(r, w, "paw", 0, 200);
    r.to(HANDSDOWN);
    r.fx("heart", { x: 60 + 44 * s, y: 58, vx: 4 * s, vy: -26, sway: 5, s: 0.8, life: 1.3 });
    getsToKnow(w, 0.2);
    moved("pride", 0.2);
    moved("fond", 0.15);
    delights(r, w);
    yield r.w8(700);
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // What does somebody like that eat? Tab has it, wherever that comes from.
  feeds: { fits: (c, v) => (c.fed ? 0 : (c.out === "asks" ? 3 : 0.5) * (1 + v.fond * 0.5 - v.cross * 0.6)), *does(r, c) {
    const { w, q } = c;
    c.fed = true;
    c.eyes.ends();
    let s = wayTo(r, w);
    r.to({ gx: 0, gy: 4, oL: 0.8, oR: 0.8, c: 0.5, brow: 0 });
    yield* rummages(r, 3);
    yield* turnsBack(r);
    s = yield* comesTo(r, w);
    const it = offers(r, s, q.eats),
      low = q.flies ? 12 : Math.max(14, q.nose[1] * w.k);
    r.to(Object.assign({ oL: 1.05, oR: 1.05, sy: 0.97 }, reaching(r, r.m.x + 72 * s, r.fl + low, s)));
    w.sees = [it.x, it.y];
    yield r.w8(520);
    w.d = -s;
    yield* gets(r, w, r.m.x + s * (76 + q.nose[0] * w.k), trusts(w) > 0.4 ? 1.1 : 0.6);
    w.d = -s;
    yield r.w8(200);
    // Out of its corner, and down.
    const to = [w.x - s * (q.nose[0] * w.k - 1), r.base + Math.max(5, q.nose[1] * w.k * 0.5)];
    it.move = null;
    slide(r, it, "x", to[0], 160);
    yield slide(r, it, "y", to[1], 160);
    r.to(Object.assign({}, HANDSDOWN, { sy: 1, gx: 6 * s, gy: 4 }));
    yield* eats(r, w, it, pick([3, 4, 5]));
    getsToKnow(w, 0.3);
    r.to(TOUCHED);
    moved("fond", 0.2);
    moved("joy", 0.2);
    r.burst("heart", 2, (i) => off(r, w, (i - 0.5) * 20, 52 * w.k, { vy: -26 - 5 * i, sway: 5, s: 0.7, life: 1.3 }));
    delights(r, w);
    yield r.w8(900);
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // Away with you! With both corners, and with its feet.
  shoos: { fits: (c, v) => (c.out === "naughty" ? 1.3 : c.out === "oops" ? 1 : 0.06) * (0.3 + 2 * v.cross) * (1 - 0.6 * v.fond), *does(r, c) {
    const { w, q } = c;
    c.eyes.ends();
    const s = wayTo(r, w);
    cross(r, { gx: 7 * s, b: 6 * s });
    yield r.w8(300);
    for (let i = 0; i < 6; i++) {
      const k = i % 2;
      r.to({ ax: k ? -13 : 4, ay: k ? -14 : 8, ex: k ? 13 : -4, ey: k ? -14 : 8, ear: 1.1, b: (k ? 9 : 4) * s }, 1.2);
      if (i === 2) dust(r, 2);
      yield r.w8(120);
    }
    r.to(HANDSDOWN);
    // Somebody who is bold sees no reason to go.
    if (q.bold + (knownTo[w.folk] || 0) * 0.3 > rnd(0.35, 1.1)) {
      settlesDown(w);
      w.d = -s;
      slide(r, w, "lid", 0.4, 200);
      yield r.w8(700);
      yield* speaks(r, w);
      r.to({ oL: 0.6, oR: 1.1, brow: 0.5, sy: 0.96 });
      r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 0.9, life: 0.9 });
      yield r.w8(700);
      c.eyes = follows2(r, w, { oL: 0.8, oR: 0.8, brow: 0.5 });
      return "meh";
    }
    getsToKnow(w, -0.35);
    startles(w);
    yield r.w8(160);
    w.goesOff(s, q.run);
    yield r.w8(500);
    r.to({ brow: 0.3, gx: 7 * s, b: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    return "gone";
  } },
  // One, two. One, two. Whoever is glad cannot stand still.
  dances: { fits: (c, v) => (c.out === "nice" || c.out === "gift" ? 0.4 + 1.6 * v.joy : 0.05) * (c.q.slow ? 0.4 : 1), *does(r, c) {
    const { w } = c,
      s = wayTo(r, w);
    c.eyes.ends();
    if (Math.abs(w.x - r.m.x) < 70) yield* gets(r, w, clamp(r.m.x + 84 * s, 30, r.U - 30), 1);
    w.d = -s;
    settlesDown(w, false);
    const ms = c.q.slow ? 330 : pick([210, 230, 250]),
      arms = Math.random() < 0.6;
    for (let i = 0; i < pick([10, 12, 14]); i++) {
      const u = i % 2 ? 1 : -1;
      r.to(Object.assign({}, TOUCHED, { b: 7 * u, sy: i % 2 ? 1.05 : 0.94, gx: 3 * s, gy: 0, lx: u > 0 ? -5 : 0, rx: u > 0 ? 0 : 5, ly: u > 0 ? -7 : 0, ry: u > 0 ? 0 : -7, ear: 1 }));
      if (arms) r.to({ ax: u > 0 ? -9 : 0, ay: u > 0 ? -13 : 0, ex: u > 0 ? 0 : 9, ey: u > 0 ? 0 : -12 });
      w.sqV = i % 2 ? 2.6 : -2.2;
      slide(r, w, "rot", 6 * u, ms * 0.8);
      if (i % 3 === 0) r.fx("note", { x: 60 + (30 + 24 * (i % 2)) * s, y: 24, vx: 8 * u, vy: -24, sway: 5, s: 0.8, life: 1.2 });
      yield r.w8(ms);
    }
    slide(r, w, "rot", 0, 160);
    r.to(Object.assign({ lx: 0, rx: 0, ly: 0, ry: 0, sy: 1 }, HANDSDOWN));
    moved("joy", 0.25);
    getsToKnow(w, 0.1);
    yield* speaks(r, w);
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // How does one do that, being somebody like this? It tries.
  imitates: { fits: (c, v) => (c.imitated ? 0 : 0.6 + 0.8 * v.wonder + 0.5 * v.joy) * (c.out === "asleep" || c.out === "oops" ? 0.1 : 1), *does(r, c) {
    const { w } = c,
      s = wayTo(r, w);
    c.imitated = true;
    c.eyes.how = PUZZLED;
    yield r.w8(500);
    c.eyes.ends();
    r.to({ b: 0, gx: 4 * s, gy: 0 });
    const ways = {
      // It washes behind its ear.
      *cat() {
        settlesDown(w);
        for (let i = 0; i < 7; i++) {
          r.to({ oL: 0, oR: 0, c: 0.5, t: 5, sy: 0.93, ear: i % 2 ? 0.9 : 0.4, ex: i % 2 ? 4 : -4, ey: i % 2 ? 16 : 2 }, 0.9);
          if (i % 2) w.sqV = -0.8;
          yield r.w8(190);
        }
      },
      // Up with the nose. Auuu.
      *pup() {
        slide(r, w, "howl", 1, 300);
        r.to({ sy: 1.13, gy: -8, oL: 0, oR: 0, c: 0.4, ear: 1, b: -4 * s }, 0.6);
        for (let i = 0; i < 3; i++) {
          r.fx("note", { x: 60 + 14 * s, y: 6, vx: 6, vy: -22, sway: 6, s: 0.9, life: 1.3 });
          r.fx("note", off(r, w, 14 * w.d, 62, { vy: -22, sway: 6, s: 0.8, life: 1.3 }));
          yield r.w8(430);
        }
        slide(r, w, "howl", 0, 260);
      },
      // Very small, and very quick.
      *mouse() {
        r.to({ sy: 0.72, lx: 6, rx: -6, ear: 0.9, gy: 2 }, 0.9);
        yield r.w8(260);
        const x = r.m.x;
        for (const u of [16, -12, 0]) {
          r.to({ ga: 1 });
          r.rate = 30;
          yield r.tw("x", clamp(x + u, r.lo, r.hi), 190);
          r.to({ ga: 0 });
          r.kick({ ear: 8 });
          yield r.w8(200);
        }
      },
      *duck() {
        const from = r.m.x,
          far = Math.min(90, clearAt(r, -s));
        r.gait = Object.assign(gaitNow(50, 8), { roll: 26, lift: 13 });
        for (const to of far > 40 ? [from - far * s, from] : []) {
          const d = Math.sign(to - r.m.x) || 1;
          r.dir = d;
          r.rate = 8;
          r.to({ ga: 1, sy: 0.86, b: 6 * d, gx: 5 * d, ax: -9, ay: 14, ex: 9, ey: 22, ear: 0.9 });
          yield r.tw("x", to, 1200, lin);
        }
        r.to({ ga: 0 });
        yield* quacks(r, w, 1);
      },
      // It has the wings for that, it thinks.
      *bird() {
        for (let i = 0; i < 9; i++) {
          r.to({ ax: i % 2 ? -14 : -4, ay: i % 2 ? -18 : 18, ex: i % 2 ? 14 : 4, ey: i % 2 ? -18 : 26, ear: 1.1, oL: 1.2, oR: 1.2 }, 1.3);
          if (i % 3 === 1) r.jump(110 + i * 9);
          yield r.w8(110);
        }
      },
      // There is no hurry.
      *snail() {
        r.to({ sy: 0.7, b: 12 * s, gx: 5 * s, ear: 1.1, ex: -3, ey: -8, ax: 4, ay: -14, lx: -8, rx: 8 }, 0.4);
        yield r.w8(700);
        yield r.tw("x", clamp(r.m.x + 14 * s, r.lo, r.hi), 1700, lin);
      },
      *penguin() {
        r.to({ sy: 1.06, ax: -6, ay: 30, ex: 6, ey: 38, ear: 0.9 });
        for (let i = 0; i < 6; i++) {
          r.to({ b: i % 2 ? 10 : -10, t: i % 2 ? 4 : -4, ly: i % 2 ? 0 : -6, ry: i % 2 ? -6 : 0 }, 0.9);
          slide(r, w, "flap", i % 2, 140);
          yield r.w8(210);
        }
      },
    };
    yield* (ways[w.folk] || MIMICS[w.folk] || ways.cat)(r, w, s);
    r.to(pose({ gx: 5 * s }));
    yield r.w8(300);
    // The other one has seen that.
    w.d = -s;
    w.sees = [r.m.x, r.fl + 50];
    yield r.w8(500);
    if (Math.random() < 0.7) {
      yield* speaks(r, w);
      delights(r, w);
      r.to(Object.assign({ bl: 0.3 }, TOUCHED));
      moved("joy", 0.25);
    } else {
      // And turns away.
      w.d = s;
      r.to({ bl: 0.6, oL: 0.9, oR: 0.9, gy: 4 });
      moved("shame", 0.2);
    }
    yield r.w8(700);
    r.to({ bl: 0 });
    getsToKnow(w, 0.08);
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // Psst. On its toes, and something warm over it.
  hushes: { fits: (c, v) => (c.out === "asleep" ? 2.5 + v.fond : 0), *does(r, c) {
    const { w } = c,
      s = wayTo(r, w),
      b = bulkOf(w) || [20, 30];
    c.eyes.ends();
    r.to({ sy: 1.07, gx: 6 * s, gy: 3, oL: 1.05, oR: 1.05, ear: 0.2, lx: 3, rx: -3 });
    yield r.w8(260);
    const x = clamp(w.x - s * (b[0] + 52), 46, r.U - 46);
    if (Math.abs(x - r.m.x) > 6) yield go(r, x, { v: 34, rate: 10, sy: 1.07, gy: 3, lean: 1 });
    if (Math.random() < 0.55 && !c.q.slow) {
      // A handkerchief is as good as a blanket.
      const col = pick([["#ffd1dd", "#f0a3b8"], ["#cfe4ff", "#8fb0ea"], ["#ffe9b0", "#e0b85a"], ["#d6f0d0", "#93c48a"]]),
        wide = b[0] * 1.25,
        rag = put(r, r.m.x + 44 * s, r.fl + 60, [44, 10, 44, 40], (g, a) => {
          const h = b[1] * 0.52,
            q = a.lies2 || 0,
            W = wide * mix(0.5, 1, q),
            y = (u) => -h * q * (1 - u * u * 0.62) + (1 - q) * 6 * Math.sin(u * 5 + a.age * 9);
          let d = `M${f1(-W)} ${f1(y(-1) + 6 * q)}`;
          for (let i = -3; i <= 4; i++) d += `L${f1((W * i) / 4)} ${f1(y(i / 4))}`;
          solid(g, d + `L${f1(W)} ${f1(-1 * q + 9 * (1 - q))}Q0 ${f1(3 * (1 - q) + 9 * (1 - q))} ${f1(-W)} ${f1(-1 * q + 9 * (1 - q))}Z`, col[0], 1.6, 0.9);
          for (let i = -2; i <= 2; i += 2) g.oval((W * i) / 3.4, y(i / 3.4) * 0.6, 2.4, 2.4 * mix(0.6, 1, q), col[1], "", 0, 0.9);
        }, { lies2: 0, k: 0.1 });
      slide(r, rag, "k", 1, 200);
      r.to(reaching(r, r.m.x + 60 * s, r.fl + 78, s));
      yield r.w8(340);
      slide(r, rag, "lies2", 1, 520);
      yield arc(r, rag, w.x - 4 * w.d, r.base + 1, 14, 520, ease);
      rag.comesForward(r);
      r.to(HANDSDOWN);
      c.rag = rag;
      w.sqV = 1;
      r.fx("heart", off(r, w, 0, 46 * w.k, { vy: -20, sway: 5, s: 0.7, life: 1.3 }));
    }
    r.to(Object.assign({}, TOUCHED, { gx: 5 * s, gy: 3 }));
    yield r.w8(900);
    // It is catching.
    if (Math.random() < 0.5) {
      r.to({ oL: 0, oR: 0, c: -0.6, sy: 1.12, ear: 0.7, ey: -8, ay: -6 }, 0.4);
      yield r.w8(700);
      r.to({ sy: 0.94, oL: 0.5, oR: 0.5, c: 0.5, ear: 0, ey: 0, ay: 0 }, 0.5);
      yield r.w8(1100);
    }
    moved("fond", 0.25);
    getsToKnow(w, 0.15);
    c.eyes = follows2(r, w, { oL: 0.8, oR: 0.8, c: 0.5, brow: 0, sy: 0.98 });
    yield r.w8(1400);
    yield* wakes(r, c);
    return "nice";
  } },
  // Fetch! That is how one plays this. Not everybody has heard of it.
  throws2: { fits: (c, v) => (c.q.slow || c.q.flies || c.out === "asleep" ? 0 : (c.q.plays || 0) * (0.5 + 0.9 * v.joy) * (c.thrown2 ? 0.2 : 1)), *does(r, c) {
    const { w, q } = c;
    c.thrown2 = true;
    c.eyes.ends();
    const d = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      far = Math.min(roomAt(r, d) - 40, rnd(190, 330));
    if (far < 130) return "meh";
    const it = offers(r, d, "stick");
    r.to(Object.assign({}, reaching(r, r.m.x + 60 * d, r.fl + 96, d), { oL: 1.1, oR: 1.1 }));
    w.sees = [r.m.x + 60 * d, r.fl + 100];
    settlesDown(w);
    yield r.w8(700);
    r.to({ b: -13 * d, sy: 0.92 });
    yield r.w8(240);
    it.move = null;
    r.to(Object.assign({}, HANDSDOWN, { b: 14 * d, sy: 1.05 }), 1.3);
    S.glide();
    const x = r.m.x + far * d;
    slide(r, it, "rot", 720 * d, 620, lin);
    const lands = arc(r, it, x, r.base + 5, 86, 620);
    c.eyes = follows2(r, it, { oL: 1.2, oR: 1.2, brow: 0 });
    yield r.w8(180);
    const goes = q.fetches ? 1 : 0.35;
    if (Math.random() > goes + 0.1 * (knownTo[w.folk] || 0)) {
      // It looks after it. And then at Tab. And then somewhere else.
      w.d = d;
      w.sees = [x, r.base + 10];
      yield lands;
      it.rot = 0;
      yield r.w8(700);
      w.d = Math.sign(r.m.x - w.x) || 1;
      w.sees = [r.m.x, r.fl + 60];
      yield r.w8(700);
      slide(r, w, "lid", 0.3, 200);
      c.eyes.ends();
      r.to({ gx: 6 * wayTo(r, w), oL: 0.6, oR: 1.1, brow: 0.2, b: 0 });
      yield r.w8(800);
      it.leave(r);
      c.eyes = follows2(r, w, CALMLY);
      return "meh";
    }
    w.comesForward(r);
    yield* gets(r, w, x - d * (q.nose[0] * w.k + 4), 1.9);
    yield lands;
    it.rot = 0;
    w.d = d;
    yield r.w8(170);
    carriesIt(r, w, it);
    c.eyes.ends();
    c.eyes = follows2(r, w, TOUCHED);
    yield* gets(r, w, r.m.x + d * (64 + q.nose[0] * w.k), 1.6);
    w.d = -d;
    settlesDown(w);
    yield r.w8(300);
    if (Math.random() < 0.25) {
      // Now it is its own.
      startled(r, { gx: 6 * d });
      yield* gets(r, w, w.x + 40 * d, 1.5);
      w.d = -d;
      yield r.w8(600);
      delights(r, w);
      yield r.w8(700);
    } else {
      yield* laysDown(r, w, it, r.m.x + 48 * d);
      yield* speaks(r, w, 2);
      moved("pride", 0.15);
    }
    moved("joy", 0.3);
    getsToKnow(w, 0.2);
    if (!it.gone) r.later(1500, () => { if (!w.gone && w.has2 === it) w.has2 = null; it.leave(r); });
    yield r.w8(600);
    return "nice";
  } },
  // For me? It takes it up, and turns it round.
  thanks2: { fits: (c) => (c.out === "gift" && c.it && !c.it.gone ? 6 : 0), *does(r, c) {
    const { w, it } = c,
      s = Math.sign(it.x - r.m.x) || 1;
    c.eyes.ends();
    startled(r, { gx: 6 * s, gy: 6, c: 0.5 });
    yield r.w8(500);
    r.to(Object.assign({ sy: 0.86 }, reaching(r, it.x, it.y, s)));
    yield r.w8(360);
    const x0 = it.x,
      y0 = it.y;
    r.to(Object.assign({ sy: 1.03, oL: 1.2, oR: 1.2 }, reaching(r, r.m.x + 58 * s, r.fl + 78, s)));
    yield r.fn("lifts", 380, (p) => {
      it.x = mix(x0, r.m.x + 60 * s, p);
      it.y = mix(y0, r.fl + 80, p);
    }, ease);
    slide(r, it, "rot", 360 * s, 700);
    yield r.w8(700);
    it.rot = 0;
    r.to(Object.assign({ bl: 0.45, ear: 1 }, TOUCHED));
    r.fx("twinkle", at(r, it, { vy: -4, s: 0.9, life: 0.6 }));
    r.fx("heart", { x: 60 - 24 * s, y: 26, vy: -26, sway: 5, s: 0.8, life: 1.3 });
    moved("joy", 0.35);
    moved("fond", 0.3);
    yield r.w8(700);
    // A flower goes where flowers go.
    if (it.what === "daisy" && !r.hat.kind && !r.win && Math.random() < 0.6) {
      const y = it.y,
        x = it.x;
      yield r.fn("wears2", 420, (p) => {
        it.x = mix(x, r.m.x - 12, p);
        it.y = mix(y, r.fl + 80 * r.v.sy, p) + 20 * p * (1 - p);
      }, ease);
      it.move = () => { it.x = r.m.x - 12 + r.v.b * 0.9; it.y = r.fl + r.m.y - r.y + 80 * r.v.sy; it.rot = r.v.b; };
      r.to(Object.assign({ sy: 1.06, gy: -3 }, HANDSDOWN));
      yield r.w8(1200);
    }
    r.to(Object.assign({ bl: 0, sy: 1 }, HANDSDOWN));
    slide(r, it, "k", 0.01, 260).then(() => { it.gone = true; });
    getsToKnow(w, 0.15);
    c.it = null;
    c.eyes = follows2(r, w, CALMLY);
    yield r.w8(300);
    return "nice";
  } },
  // It lies there. Well.
  tidies2: { fits: (c, v) => (c.out === "oops" ? 1.4 + v.sad : 0), *does(r, c) {
    const { w } = c;
    c.eyes.ends();
    crash = null;
    r.to(Object.assign({}, HANDSDOWN, { oL: 1.5, oR: 1.5, brow: -0.8, ear: -0.3, gx: 7 * (c.t ? wayTo(r, c.t) : 1), gy: 4 }));
    yield r.w8(600);
    // Who was that? Nobody was that.
    w.d = -(Math.sign(r.m.x - w.x) || 1);
    w.sees = [w.x + 80 * w.d, r.Hh * 0.6];
    cross(r, { gx: 7 * wayTo(r, w), brow: 0.7 });
    yield r.w8(700);
    moved("cross", 0.25, w.x);
    if (c.q.bold > 0.5 && Math.random() < 0.5) {
      // It is sorry. That makes it difficult to go on being angry.
      w.d = -w.d;
      w.sees = [r.m.x, r.fl + 40];
      settlesDown(w);
      w.ear = -16;
      yield r.w8(800);
      r.to({ brow: 0, oL: 0.8, oR: 0.8, sy: 0.95 }, 0.5);
      r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 0.8, life: 0.8 });
      yield r.w8(500);
    }
    if (c.t) spawn(makesWay(r, w, r.m.x, c.t.x + wayTo(r, c.t) * 60));
    yield* repairsAll(r);
    crash = null;
    c.eyes = follows2(r, w, { oL: 0.8, oR: 0.9, brow: 0.2 });
    return "meh";
  } },
  // It stands somewhere else now. That can not stay like that.
  putsBack: { fits: (c, v) => (c.out === "moved" && c.t && !isLost(c.t) ? 1.6 + v.cross : 0), *does(r, c) {
    const { w, t } = c;
    c.eyes.ends();
    const s = yield* standsBy2(r, t, 10);
    if (isLost(t)) return "meh";
    r.to({ oL: 0.8, oR: 0.8, brow: 0.25, gx: 6 * s });
    yield r.w8(420);
    // From the other side, or from this one: it only has to look as if it had been put right.
    const to = clamp(t.x + s * rnd(22, 40), 40, r.U - 40),
      from = t.x,
      x0 = r.m.x;
    if (!keepsakes(r).some((o) => o !== t && !o.on && Math.abs(o.x - to) < o.body()[0] + t.body()[0] + 12)) {
      r.to(Object.assign({ sy: 0.96 }, reaching(r, reachOf(t).x - s * reachOf(t).half, r.fl + 36, s)));
      yield r.w8(200);
      r.dir = s;
      r.rate = 9;
      r.to({ ga: 0.7, b: 10 * s });
      // Whoever stands behind it has to go backwards.
      if ((w.x - from) * s > 0) spawn(gets(r, w, clamp(w.x + to - from + 34 * s, 24, r.U - 24), 1.2));
      yield r.fn("path", 900, (p) => {
        if (isLost(t)) return;
        t.x = t.goal.x = mix(from, to, p);
        r.m.x = clamp(x0 + to * p - from * p, r.lo, r.hi);
      }, ease);
      if (!isLost(t)) {
        t.place = t.goal.x - (t.aside || 0);
        t.moved = true;
      }
      r.to(Object.assign({ ga: 0 }, HANDSDOWN));
    }
    yield r.w8(200);
    r.to({ t: 5 * s, oL: 0.6, oR: 1.1 });
    yield r.w8(600);
    yield* nods(r, 1);
    r.to({ t: 0, brow: 0 });
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
  // It is all right. It laughs.
  laughs2: { fits: (c, v) => (c.out === "nice" || c.out === "moved" || c.out === "naughty" ? 0.3 + v.joy : c.out === "oops" ? 0.35 * v.joy : 0), *does(r, c) {
    c.eyes.ends();
    const s = wayTo(r, c.w);
    yield* hasALaugh(r, pick([5, 6, 8]));
    r.to({ gx: 5 * s });
    moved("joy", 0.2);
    c.eyes = follows2(r, c.w, CALMLY);
    return "nice";
  } },
  // Something about that is not quite safe.
  retreats: { fits: (c, v) => 0.03 + 1.4 * v.fear * (c.q.small ? 0.5 : 1), *does(r, c) {
    const { w } = c,
      s = wayTo(r, w);
    c.eyes.ends();
    r.to({ oL: 1.4, oR: 1.4, brow: -0.6, sy: 0.95, gx: 7 * s, b: -7 * s });
    yield r.w8(300);
    yield* backsOff(r, s, 60);
    yield* tremble(r, 4);
    w.sees = [r.m.x, r.fl + 40];
    settlesDown(w);
    yield r.w8(700);
    if (c.q.bold > 0.4) {
      // It means well.
      yield* gets(r, w, r.m.x + s * (58 + c.q.nose[0] * w.k), 0.6);
      settlesDown(w);
      yield* speaks(r, w);
      r.to({ oL: 1, oR: 1, brow: 0, b: 0, sy: 1 });
      soul.v.fear *= 0.4;
      getsToKnow(w, 0.1);
    }
    c.eyes = follows2(r, w, CALMLY);
    return "nice";
  } },
};
// Tab needs the floor from here to there. Whoever is sitting there goes and sits where Tab has been.
function* makesWay(r, w, from, to) {
  const s = Math.sign(to - from) || 1;
  if (w.gone || w.leaving || (w.x - from) * s < -30 || (w.x - to) * s > 40) return;
  w.comesForward(r);
  yield* gets(r, w, clamp(from - s * (50 + 26 * w.k), 30, r.U - 30), 1.2);
  if (w.gone || w.leaving) return;
  w.d = s;
  settlesDown(w);
}
function* hasALaugh(r, n) {
  for (let i = 0; i < n; i++) {
    r.to({ oL: 0, oR: 0, c: -1, brow: 0, sy: i % 2 ? 1.06 : 0.92, b: i % 2 ? 5 : -5, ear: 0.9, bl: 0.4 }, 1.2);
    laughs(r);
    yield r.w8(135);
  }
  r.to({ sy: 1, b: 0, bl: 0 });
  yield r.w8(220);
}
// Good morning.
function* wakes(r, c) {
  const { w } = c;
  yield* wakesUp2(r, w);
  if (c.rag) {
    const rag = c.rag;
    c.rag = null;
    rag.g = 700;
    rag.vy = 120;
    rag.vx = 60 * -w.d;
    r.later(260, () => rag.leave(r));
  }
  yield* speaks(r, w);
}
