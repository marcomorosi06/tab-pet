// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Somebody comes by, and something happens. Nobody has written down what. There are only deeds: what a creature can do with a thing or with Tab, and what
// Tab can do about that. Each of them asks what the others are like, whether it fits what has happened before, and what everybody feels. So it can be a
// mouse that hides behind the book, or a cat that wants to sit on the house of cards, and neither Tab nor anybody else knows how it is going to end.

// ---- how Tab touches something ----

// Where its corners have to go so that one of them touches that place. s: which one, by itself the one on that side. It leans over for what is farther away.
function reaching(r, x, y, s = Math.sign(x - r.m.x) || 1) {
  const dx = (x - r.m.x) * s,
    h = y - r.fl - r.m.y,
    f = clamp(h / 76, 0, 1.15),
    lean = clamp((dx - (s > 0 ? 74 : 62)) / Math.max(0.25, f * f), 0, 15),
    out = dx - lean * f * f,
    o = { b: lean * s, gx: 6 * s, gy: clamp((40 - h) / 9, -7, 6) };
  return s > 0 ? Object.assign(o, { ear: 1, ex: clamp(out - 37, -8, 40), ey: clamp(86 - h, -16, 64) }) : Object.assign(o, { ax: -clamp(out - 32, -6, 34), ay: clamp(75 - h, -16, 62) });
}
const HANDSDOWN = { ex: 0, ey: 0, ax: 0, ay: 0, b: 0 };
// Next to it, so that a corner reaches it. far: how much more room there is to be between them.
function* standsBy2(r, t, far = 24, o = {}) {
  const q = reachOf(t),
    s0 = Math.sign(q.x - r.m.x) || 1,
    at = (s) => q.x - s * (q.half + 34 + far),
    s = at(s0) < 46 || at(s0) > r.U - 46 ? -s0 : s0,
    x = clamp(at(s), 46, r.U - 46);
  if (Math.abs(x - r.m.x) > 5) yield go(r, x, Object.assign({ v: 78 * nat("pace"), rate: 10.5 }, o));
  return Math.sign(reachOf(t).x - r.m.x) || 1;
}

// ---- how Tab watches ----

// It has an eye on somebody, whatever else goes on. how: its face meanwhile. Returns what ends that.
function follows2(r, w, how = {}) {
  const me = { on: true, how, ends: () => { me.on = false; } };
  spawn((function* () {
    while (me.on && !w.gone) {
      watch(r, w.x, w.y + 24, Object.assign({ b: clamp((w.x - r.m.x) / 34, -6, 6) }, me.how));
      yield r.w8(90);
    }
  })());
  return me;
}
const WORRIED = { oL: 1.3, oR: 1.3, brow: -0.6, ear: 0.7, sy: 1.02 },
  TOUCHED = { oL: 0, oR: 0, c: -1, brow: 0, ear: 0.6 },
  PUZZLED = { oL: 0.8, oR: 1.25, brow: 0.2, ear: 0.8 },
  CALMLY = { oL: 1, oR: 1, brow: 0, c: 0.5, ear: 0.4, sy: 1 };

// ---- what somebody who comes by can do ----

// c: { w who it is, q what it is like, t the thing they are at or null, k what that is like, out how the last deed has ended, n how many there have been }.
// fits: how well it goes with all that, 0 not at all. does: what one sees. It returns how it has ended:
//   nice    everybody is pleased             oops   something lies on the ground          naughty   that was not all right
//   asks    it wants something from Tab      gift   it has given something               shy       it does not trust Tab yet
//   asleep  it sleeps                        gone   it has left                           meh       nothing has come of it
const nearIt = (w, t, s, more = 0) => {
  const q = reachOf(t);
  return q.x - s * (q.half + w.like2.nose[0] * (w.k || 1) + more);
};
const sideTo = (w, t) => Math.sign(reachOf(t).x - w.x) || 1;
// It may be too much for what stands there. Then that is how it ends.
function tooMuch(r, w, t, k, how, to = sideTo(w, t)) {
  if (isLost(t) || Math.random() > how) return false;
  blames(r, w, t, to, rnd(300, 380));
  return true;
}
const DEEDS = {
  // What is that? Its nose finds out.
  smells: { fits: (c) => (c.t && !isLost(c.t) ? 1 + c.k.smells : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      q = reachOf(t);
    yield* gets(r, w, nearIt(w, t, s, 5), c.q.bold < 0.4 ? 0.8 : 1);
    w.d = s;
    w.sees = [q.x, Math.min(q.top, w.y + 40)];
    c.eyes.how = c.q.small ? CALMLY : PUZZLED;
    for (let i = 0; i < pick([2, 3, 4]); i++) {
      if (isLost(t)) return "meh";
      yield slide(r, w, "x", w.x + 3.5 * s, 130);
      r.fx("dash", off(r, w, (w.like2.nose[0] * w.k + 5) * s, w.like2.nose[1] * w.k + 3, { vx: 16 * s, vy: -8, s: 0.35, life: 0.18 }));
      yield slide(r, w, "x", w.x - 3.5 * s, 150);
      yield r.w8(rnd(60, 260));
    }
    if (k.smells && Math.random() < 0.4) {
      // There was something in that.
      w.sqV = 3;
      yield r.w8(330);
      w.sqV = -5;
      r.burst("drop", 4, () => off(r, w, w.like2.nose[0] * w.k * s, w.like2.nose[1] * w.k, { vx: s * rnd(60, 170), vy: rnd(-60, 30), g: 420, s: 0.6, life: 0.5 }));
      t.nudge(24 * s);
      S.crush();
      if (!c.q.slow) yield arc(r, w, w.x - 24 * s, r.base, 12, 240);
      startled(r, { gx: 6 * wayTo(r, w) });
      yield r.w8(500);
      c.eyes.how = TOUCHED;
      yield r.w8(700);
      return "nice";
    }
    if (k.smells) {
      delights(r, w);
      r.fx("heart", off(r, w, 0, 50 * w.k, { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
      yield r.w8(800);
      return "nice";
    }
    yield r.w8(400);
    return "meh";
  } },
  // Along it, with all of its side. That is a compliment.
  rubs: { fits: (c) => (c.t && !isLost(c.t) && c.q.rubs ? 1.2 * c.q.rubs : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      q = reachOf(t),
      far = q.half + 30 * w.k;
    yield* gets(r, w, q.x - s * far, 1);
    w.comesForward(r);
    c.eyes.how = k.frail > 0.6 ? WORRIED : TOUCHED;
    w.joy = true;
    const goes = slide(r, w, "x", q.x + s * far, 1500, ambles);
    for (let i = 0; i < 4 && !goes.done; i++) {
      yield r.w8(330);
      if (isLost(t)) break;
      t.nudge((9 + 5 * i) * s);
      if (i === 2 && tooMuch(r, w, t, k, k.frail * 0.4)) {
        yield goes;
        w.joy = false;
        return "oops";
      }
    }
    yield goes;
    w.joy = false;
    yield* speaks(r, w);
    return "nice";
  } },
  // The best place is always the one on top.
  perches: { fits: (c) => (c.t && !isLost(c.t) && c.q.climbs && reachOf(c.t).top - c.w.y < 118 ? c.q.climbs * (1 + (c.k.seat || 0)) : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      q = reachOf(t);
    if (!c.q.flies) yield* gets(r, w, nearIt(w, t, s, 8), 1.1);
    w.sees = [q.x, q.top];
    settlesDown(w);
    yield r.w8(420);
    w.sees = null;
    if (isLost(t)) return "meh";
    c.eyes.how = k.frail > 0.5 || c.q.weight > k.holds ? WORRIED : PUZZLED;
    settlesDown(w, false);
    w.sq = 0.82;
    yield r.w8(130);
    w.comesForward(r);
    const on = reachOf(t),
      aside = c.q.small ? rnd(-0.4, 0.4) * on.half : 0;
    yield* flits(r, w, on.x + aside, on.top - 1.5, 34);
    if (isLost(t)) return yield* comesDown(r, c), "meh";
    t.nudge(12 * s);
    perchesOn(r, w, t, aside);
    // Then all of it comes down on Tab's side, and it has never been there.
    const away2 = -(Math.sign(r.m.x - q.x) || 1);
    if (tooMuch(r, w, t, k, c.q.weight > k.holds ? 0.75 : k.frail * 0.12, -away2)) {
      yield* comesDown(r, c, away2);
      return "oops";
    }
    settlesDown(w);
    yield r.w8(600);
    // Everybody else is further down.
    for (let i = 0; i < pick([2, 3]) && !isLost(t); i++) {
      w.d = i % 2 ? s : -s;
      yield r.w8(rnd(420, 800));
    }
    if (c.q.sings && !isLost(t)) yield* speaks(r, w, 3);
    // Somebody else has knocked that over in the meantime.
    if (!isLost(t)) {
      c.eyes.how = TOUCHED;
      delights(r, w, 900);
      yield r.w8(900);
    }
    const lost = isLost(t);
    yield* comesDown(r, c, s);
    return lost ? "oops" : "nice";
  } },
  // Behind it, and nobody has seen that. Then an eye comes out on one side, and on the other.
  hides: { fits: (c, r) => {
    if (!c.t || isLost(c.t) || !c.q.hides) return 0;
    const q = reachOf(c.t),
      b = bulkOf(c.w) || [20, 30];
    // Not where somebody stands right beside it, who would be in the way, or something.
    if (Math.abs(r.m.x - q.x) < q.half + 2 * b[0] + 46 || !standsAlone(r, c.t, 2 * b[0] + 12)) return 0;
    return q.half > b[0] * 0.62 && q.top - c.t.y > b[1] * 0.8 ? c.q.hides * (c.out === "shy" ? 3 : 1.2) : 0;
  }, *does(r, c) {
    const { w, t } = c,
      s = sideTo(w, t),
      b = bulkOf(w) || [20, 30];
    let q = reachOf(t);
    const out2 = q.half + b[0] + 8;
    // It might be pushed about meanwhile. Behind it one gets only from beside it.
    for (let i = 0; i < 3 && !isLost(t) && Math.abs(w.x - q.x) < out2 - 2; i++) {
      yield* gets(r, w, q.x - s * out2, 1.4);
      q = reachOf(t);
    }
    if (isLost(t) || Math.abs(w.x - q.x) < out2 - 2) return "meh";
    w.goesBehind(r, t);
    w.back = true;
    yield* gets(r, w, q.x, 1.3);
    settlesDown(w);
    c.eyes.how = PUZZLED;
    yield r.w8(700);
    let at = pick([-1, 1]);
    for (let i = 0; i < pick([2, 3]); i++) {
      if (isLost(t)) break;
      w.d = at;
      // Just so far that one eye is there.
      yield slide(r, w, "x", q.x + at * Math.max(6, q.half - b[0] * 0.1), 420, ease);
      w.sees = [r.m.x, r.fl + 50];
      yield r.w8(rnd(500, 900));
      if (i === 0) {
        startled(r, { oL: 1.4, oR: 1.4 });
        yield r.w8(200);
      }
      w.sqV = 2;
      yield slide(r, w, "x", q.x, 170, inn);
      yield r.w8(rnd(300, 700));
      at = -at;
    }
    c.eyes.how = TOUCHED;
    w.sees = null;
    const side = roomAt(r, 1) + (r.m.x > q.x ? -900 : 0) > 0 ? 1 : -1,
      to = r.m.x > q.x ? -1 : side;
    yield* gets(r, w, clamp(q.x + to * (out2 + 8), 30, r.U - 30), 1);
    w.back = false;
    w.comesForward(r);
    delights(r, w);
    yield r.w8(500);
    return "nice";
  } },
  // Only a small bite. That one there does not need it.
  nibbles: { fits: (c) => (c.t && !isLost(c.t) && c.q.nibbles && c.k.smells + c.k.paper > 0.4 ? c.q.nibbles * 1.1 : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      col = k.smells ? ["#7fb069", "#a5cc8c"] : ["#f4f6ff", "#d5dcf5"];
    yield* gets(r, w, nearIt(w, t, s, -2), 0.9);
    w.d = s;
    w.sees = [reachOf(t).x, w.y + 10];
    c.eyes.how = WORRIED;
    for (let i = 0; i < pick([4, 5, 6]); i++) {
      if (isLost(t)) return "meh";
      w.sqV = i % 2 ? 1.6 : -1.6;
      t.nudge(6 * s * (i % 2 ? 1 : -1));
      r.burst("bit", 2, () => off(r, w, (w.like2.nose[0] * w.k + 2) * s, w.like2.nose[1] * w.k - 2, { vx: rnd(-50, 50), vy: rnd(-70, -20), g: 460, vr: rnd(-300, 300), col: pick(col), s: rnd(0.5, 0.8), life: rnd(0.35, 0.6) }));
      yield r.w8(170);
    }
    if (t.sheds) t.sheds();
    w.sees = [r.m.x, r.fl + 50];
    w.d = Math.sign(r.m.x - w.x) || 1;
    yield r.w8(500);
    return "naughty";
  } },
  // It moves when one touches it. And again. And again.
  paws: { fits: (c) => (c.t && !isLost(c.t) && c.q.paws ? c.q.paws * (0.8 + c.k.sways) : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t);
    yield* gets(r, w, nearIt(w, t, s, 1), 0.9);
    w.d = s;
    settlesDown(w);
    w.sees = [reachOf(t).x, w.y + 30];
    c.eyes.how = k.frail > 0.6 ? WORRIED : PUZZLED;
    for (let i = 0, n = pick([3, 4, 5]); i < n; i++) {
      yield r.w8(rnd(260, 620));
      if (isLost(t)) return "meh";
      if (c.q.flies) yield slide(r, w, "peck", 1, 90);
      else yield slide(r, w, "paw", 1, 110);
      t.nudge((14 + 9 * i) * s);
      S.pat();
      if (c.q.flies) slide(r, w, "peck", 0, 140);
      else slide(r, w, "paw", i < n - 1 ? 0.45 : 0, 190);
      w.ear = 12;
      if (i > 1 && tooMuch(r, w, t, k, k.frail * 0.34)) {
        slide(r, w, "paw", 0, 100);
        yield* flinches(r, w, reachOf(t).x);
        return "oops";
      }
    }
    delights(r, w);
    yield r.w8(400);
    return "nice";
  } },
  // Round it, and round it once more. In front of it, behind it, in front of it.
  circles: { fits: (c) => (c.t && !isLost(c.t) && c.q.circles ? c.q.circles * 0.9 : 0), *does(r, c) {
    const { w, t } = c,
      q = reachOf(t),
      wide = q.half + 44 * w.k,
      // Whoever stands close to it is part of that: it runs round both of them.
      room = 42 + (bulkOf(w) || [20])[0],
      tight = (x) => Math.abs(x - r.m.x) < room,
      left = clamp(tight(q.x - wide) ? r.m.x - room : q.x - wide, 34, r.U - 34),
      right = clamp(tight(q.x + wide) ? r.m.x + room : q.x + wide, 34, r.U - 34);
    if (right - left < wide * 1.5 || [left, right].some((x) => Math.abs(x - r.m.x) < room - 4) || !standsAlone(r, t, 80 * w.k)) return "meh";
    c.eyes.how = { oL: 1.2, oR: 1.2, brow: 0, ear: 0.9 };
    let s = sideTo(w, t);
    yield* gets(r, w, s > 0 ? left : right, 1.4);
    for (let i = 0, n = pick([4, 5, 6]); i < n && !isLost(t); i++) {
      const behind = i % 2 === 1;
      if (Math.abs(w.x - reachOf(t).x) < q.half + 8) break;
      // It is farther away only where nobody can see it change.
      w.back = behind;
      if (behind) w.goesBehind(r, t);
      else w.comesForward(r);
      yield* gets(r, w, s > 0 ? right : left, 1.7);
      s = -s;
    }
    w.back = false;
    w.comesForward(r);
    r.burst("spark", 3, (i) => off(r, w, (i - 1) * 14, 56 * w.k, { vx: (i - 1) * 20, vy: -10, s: 0.6, life: 0.6 }));
    w.sqV = -3;
    c.eyes.how = TOUCHED;
    yield r.w8(700);
    return "nice";
  } },
  // Who is that in there? Whoever looks back is somebody.
  greets2: { fits: (c) => (c.t && !isLost(c.t) && c.k.face ? c.k.face * 1.6 : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      q = reachOf(t);
    yield* gets(r, w, nearIt(w, t, s, 10), 0.9);
    w.d = s;
    w.sees = [q.x, (q.top + q.low) / 2];
    settlesDown(w);
    yield r.w8(700);
    // It looks from one side, and from the other. So does the one in there.
    for (const u of [1, -1, 1]) {
      slide(r, w, "rot", 7 * u, 180);
      yield r.w8(rnd(320, 560));
    }
    slide(r, w, "rot", 0, 160);
    if (isLost(t)) return "meh";
    if (k.shines && c.q.bold < 0.7) {
      yield* flinches(r, w, q.x);
      yield r.w8(400);
      yield* gets(r, w, nearIt(w, t, s, 12), 0.5);
    }
    yield* speaks(r, w);
    c.eyes.how = TOUCHED;
    r.fx("heart", off(r, w, 16 * s, 44 * w.k, { vx: 14 * s, vy: -24, sway: 5, s: 0.7, life: 1.2 }));
    delights(r, w);
    yield r.w8(700);
    return "nice";
  } },
  // It is in the wrong place. A little more to the left.
  shoves: { fits: (c) => (c.t && !isLost(c.t) && !c.q.flies && c.k.heavy < c.q.weight + 0.4 && !c.q.slow ? 0.6 + 0.6 * c.q.plays : 0), *does(r, c) {
    const { w, t, k } = c,
      s = sideTo(w, t),
      far = rnd(26, 48),
      to = clamp(t.x + far * s, 40, r.U - 40);
    if (Math.abs(to - t.x) < 18 || keepsakes(r).some((o) => o !== t && !o.on && Math.abs(o.x - to) < o.body()[0] + t.body()[0] + 12)) return "meh";
    yield* gets(r, w, nearIt(w, t, s, -6), 1);
    w.d = s;
    c.eyes.how = k.frail > 0.6 ? WORRIED : PUZZLED;
    slide(r, w, "rot", 6 * s, 160);
    const from = t.x,
      x0 = w.x;
    t.nudge(12 * s);
    if (tooMuch(r, w, t, k, k.frail * 0.45)) {
      slide(r, w, "rot", 0, 160);
      yield* flinches(r, w, t.x);
      return "oops";
    }
    yield r.fn("shoves", far * 26, (p) => {
      if (isLost(t)) return;
      // In jerks, as one does that.
      const q = p + Math.sin(p * 6.283 * 3) * 0.045;
      t.x = t.goal.x = mix(from, to, q);
      w.x = mix(x0, x0 + to - from, q);
      if (Math.random() < 0.12) r.fx("dust", off(r, w, -14 * s, 3, { vx: -30 * s, vy: -14, s: 0.6, life: 0.4 }));
    }, ease);
    slide(r, w, "rot", 0, 160);
    if (isLost(t)) return "meh";
    t.place = t.goal.x - (t.aside || 0);
    t.moved = true;
    w.sqV = 2;
    yield r.w8(300);
    w.d = Math.sign(r.m.x - w.x) || 1;
    delights(r, w);
    yield r.w8(500);
    return "moved";
  } },
  // Beside it, or beside Tab, it is warm.
  naps: { fits: (c) => c.q.naps * (c.n > 0 && c.out !== "shy" && c.out !== "oops" ? 0.9 : 0.15) * (night() ? 2 : 1), *does(r, c) {
    const { w, t } = c,
      by = t && !isLost(t) && Math.random() < 0.6 ? t : null,
      s = by ? sideTo(w, by) : Math.sign(r.m.x - w.x) || 1,
      x = by ? nearIt(w, by, s, 2) : r.m.x - s * (38 + (c.q.lies || c.q.nose[0]) * w.k);
    yield* gets(r, w, clamp(x, 34, r.U - 34), 0.9);
    settlesDown(w);
    c.eyes.how = CALMLY;
    yield r.w8(500);
    // Once round itself, and down.
    if (!c.q.slow) {
      w.d = -w.d;
      yield r.w8(300);
      w.d = -w.d;
      yield r.w8(260);
    }
    yield* dozesOff(r, w);
    c.eyes.how = TOUCHED;
    yield r.w8(1500);
    return "asleep";
  } },
  // It has brought something. It lays it down, and looks.
  gives: { fits: (c) => (c.n < 2 && !c.gave && trusts(c.w) > 0.45 ? 0.5 + trusts(c.w) : 0), *does(r, c) {
    const { w } = c;
    c.gave = true;
    const s = Math.sign(r.m.x - w.x) || 1,
      it = carriesIt(r, w, treat(r, c.q.brings, w.x, w.y, { k: 0.05 }));
    slide(r, it, "k", 0.9, 220, spring2);
    c.eyes.how = PUZZLED;
    yield* gets(r, w, r.m.x - s * (66 + w.like2.nose[0] * w.k), 1);
    w.d = s;
    w.sees = [r.m.x, r.fl + 50];
    yield r.w8(400);
    yield* laysDown(r, w, it, r.m.x - s * 52);
    yield* gets(r, w, w.x - s * 14, 0.7);
    w.d = s;
    settlesDown(w);
    yield* speaks(r, w);
    c.it = it;
    c.eyes.how = { oL: 1.3, oR: 1.3, brow: 0, ear: 1, gy: 5 };
    yield r.w8(700);
    return "gift";
  } },
  // It sits down in front of Tab and looks up. Everybody knows what that means.
  begs: { fits: (c) => (trusts(c.w) > 0.2 && !c.fed ? 0.7 + 0.5 * c.q.bold : 0), *does(r, c) {
    const { w } = c,
      s = Math.sign(r.m.x - w.x) || 1;
    yield* gets(r, w, r.m.x - s * (58 + w.like2.nose[0] * w.k), 1);
    w.d = s;
    w.sees = [r.m.x, r.fl + r.m.y + 60];
    settlesDown(w);
    c.eyes.how = PUZZLED;
    yield r.w8(600);
    yield* speaks(r, w, pick([1, 2, 2, 3]));
    yield r.w8(400);
    return "asks";
  } },
  // Wherever Tab goes, somebody goes there, too. When it looks round nobody has done anything.
  shadows: { fits: (c, r) => ((c.q.follows || c.q.plays > 0.6) && !c.q.slow && roomAt(r, 1) + roomAt(r, -1) > 460 ? (c.q.follows || 0.5) * 1.1 : 0), *does(r, c) {
    const { w } = c,
      s = Math.sign(r.m.x - w.x) || 1;
    yield* gets(r, w, r.m.x - s * (62 + 22 * w.k), 1);
    w.d = s;
    c.eyes.ends();
    let d = clearAt(r, s) > 170 ? s : -s;
    if (d !== s) {
      // Past Tab, and behind it.
      w.comesForward(r);
      yield* gets(r, w, r.m.x + s * (62 + 22 * w.k), 1.3);
    }
    w.d = d;
    for (let i = 0, n = pick([2, 3]); i < n; i++) {
      const far = Math.min(clearAt(r, d) - 30, rnd(70, 130));
      if (far < 40) break;
      const x = r.m.x + far * d,
        v = Math.min(66, w.like2.v * 1.1),
        goes = spawn(go(r, x, { v, rate: 9, gx: 5 * d }));
      yield r.w8(170);
      const comes = slide(r, w, "x", x - d * (62 + 22 * w.k), (far / v) * 1000 + 60, ambles);
      yield goes;
      yield comes;
      yield r.w8(120);
      // Is there somebody?
      r.to({ gx: -8 * d, b: -7 * d, oL: 0.8, oR: 1.2, ear: 1 });
      w.sees = [w.x + 60 * d, r.Hh * 0.6];
      settlesDown(w);
      yield r.w8(rnd(700, 1100));
      settlesDown(w, false);
      r.to({ gx: 5 * d, b: 0, oL: 1, oR: 1 });
      yield r.w8(260);
    }
    // Now it has got it. Nose to nose.
    r.to({ gx: 0, b: 0 });
    yield r.tw("turn", 2, 300);
    r.m.turn = 0;
    startled(r, { gx: -8 * d, gy: 2 });
    w.sees = null;
    startles(w);
    yield r.w8(700);
    c.eyes = follows2(r, w, TOUCHED);
    delights(r, w);
    yield r.w8(900);
    return "nice";
  } },
  // Up, and up there it stays. One sees everything from there.
  mounts: { fits: (c) => (c.q.rides && trusts(c.w) > 0.3 ? 1.1 * c.q.rides : 0), *does(r, c) {
    const { w } = c,
      s = Math.sign(r.m.x - w.x) || 1;
    if (!c.q.flies) yield* gets(r, w, r.m.x - s * 52, 1);
    w.d = s;
    c.eyes.how = PUZZLED;
    yield r.w8(300);
    yield* mountsUp(r, w, s);
    c.eyes.ends();
    r.to({ gx: 2 * s, gy: -8, oL: 1.4, oR: 1.4, b: 0, sy: 1, brow: 0, ear: 0.2 });
    yield r.w8(900);
    if (c.q.sings) yield* speaks(r, w, 3);
    else yield* speaks(r, w);
    // It does not dare to move. Then it does, very carefully.
    r.to(Object.assign({ gy: -6 }, TOUCHED));
    yield r.w8(700);
    if (clearAt(r, s) > 110 && Math.random() < 0.6) yield go(r, r.m.x + 74 * s, { v: 40, rate: 7, gy: -6, sy: 1.02 });
    yield r.w8(500);
    yield* hopsDown2(r, w, s);
    c.eyes = follows2(r, w, TOUCHED);
    w.d = Math.sign(r.m.x - w.x) || 1;
    yield r.w8(400);
    return "nice";
  } },
  // It has a fright, and nobody knows of what.
  startles2: { fits: (c) => (c.q.bold < 0.4 && c.n < 2 ? 0.5 : 0.05), *does(r, c) {
    const { w } = c;
    yield* gets(r, w, r.m.x - (Math.sign(r.m.x - w.x) || 1) * 120, 0.8);
    yield* flinches(r, w, r.m.x);
    c.eyes.how = { oL: 1.2, oR: 1.2, brow: -0.4, sy: 0.96, ear: 0.2 };
    if (c.q.slow) {
      yield r.w8(900);
      yield slide(r, w, "sq", 1, 400);
    }
    yield r.w8(400);
    return "shy";
  } },
};
// Down from wherever it is.
// From now on it goes where that goes. If that is taken away from under it, it comes down.
function perchesOn(r, w, t, aside) {
  w.move = () => {
    if (isLost(t)) return landsOn(r, w, 0);
    const p = reachOf(t);
    w.x = p.x + aside + (t.sway || 0) * 0.5;
    w.y = p.top - 1.5;
  };
}
function* comesDown(r, c, s = c.w.d) {
  const { w, t } = c,
    q = t ? reachOf(t) : { x: w.x, half: 20 };
  for (let i = 0; i < 40 && w.falls; i++) yield r.w8(50);
  w.move = null;
  w.on2 = undefined;
  settlesDown(w, false);
  const x = clamp(q.x + s * (q.half + 30 * w.k + 10), 30, r.U - 30);
  if (w.y > r.base + 3) yield* flits(r, w, x, r.base, 16);
}
