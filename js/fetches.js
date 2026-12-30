// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Its things may stand on a window: somebody has put them there, or thrown them. Tab sees them up there, knows how one gets up, and comes down again with
// the thing on its head. Where somebody works it does not climb about, and what stands there may stay there.

// ---- whether it gets there ----

// So low that it only has to reach out for it.
const isHandy = (r, a) => a.on.top() - r.base < 66;
// Tells the place on which it stands from all others, if there is a way to that. null: too high up, too narrow, or none of its business.
function wayUpTo(r, a) {
  if (!isThere(a.on)) return null;
  const on = (p) => p.w === a.on && p.b - p.a > 84 && a.x > p.a - 6 && a.x < p.b + 6,
    path = findPath(r, on, false);
  return path && path.length < 4 ? on : null;
}
// Whether it is to stay up there.
function isKept(a) {
  return !!a.on && (a.kept || 0) > Clock.now;
}
function canGetAt(r, a) {
  if (isKept(a) && !a.broken) return false;
  return !a.on || a.on === r.win || (isHandy(r, a) ? !inUse(a.on) : !!wayUpTo(r, a));
}
// Whether this is about something that stands just there where Tab is. Then nobody has to go down first.
function isAbout(r, name) {
  const a = PLOT[name] ? ongoing(r) : name === "wreck" ? owed() || keepsakes(r).find((q) => q.broken) : name === "upset" ? crash && crash.a : name === "vanity" ? mirrorOf(r) : name === "farewell" ? vaseOf(r) : null;
  return !!a && !!a.on && a.on === r.win;
}

// ---- on its head ----

const headUp = (r) => [r.m.x + r.v.b * 0.95, loadHigh(r) - 1];
// Tab has it. at: where it holds it. As soon as it is called away it lets go of it.
function holdsUp(r, a, at, lag) {
  a.on = a.fellPast = null;
  a.loose = false;
  a.fell = 0;
  a.hand = { x: a.x, y: r.base + a.alt, ox: 0, oy: 0, v: 0, w: 0, at, lag, run: running() };
  a.busy = 0.3;
  r.run();
  return a.hand;
}
// From beside it, under its edge, and up. null: it is not there any more.
function* ontoHead(r, a, still) {
  const s = wayTo(r, a),
    side = s > 0 ? "rx" : "lx";
  // From here on it is the one that is nearer, as long as there is still some room between the two. Where there is none Tab takes it out from behind itself.
  const nearer2 = !a.back || a.getsNearer(r);
  r.to({ gx: 7 * s, gy: 6, b: 13 * s, sy: 0.84, [side]: 8 * s, oL: 0.9, oR: 0.9, ear: 0.5, ga: 0 }, 0.7);
  yield r.w8(430);
  r.to({ sy: 0.8, oL: 0.3, oR: 0.3 }, 0.8);
  yield r.w8(210);
  if (!still()) {
    a.returns = true;
    return null;
  }
  const h = holdsUp(r, a, () => headUp(r), a instanceof House ? 0.18 : 0.12);
  S.fold();
  r.tw("x", clamp(mix(r.m.x, a.x, 0.5), r.lo, r.hi), 300);
  r.to({ b: 0, sy: 1.04, gx: 0, gy: -6, ax: -3, ay: -15, ex: 5, ey: -13, [side]: 0, ear: 0.7, oL: 1.15, oR: 1.15 });
  yield r.w8(420);
  if (a.hand !== h) return null;
  // It has to get used to that.
  for (const q of [6, -5, 3, 0]) {
    if (a.hand !== h) return null;
    r.to({ b: q, t: -q * 0.3, gx: q * 0.7 }, 0.7);
    yield r.w8(200);
  }
  h.lag = 0.05;
  // Up there one does not see that.
  if (!nearer2 && a.hand === h) {
    if (a.behind === undefined) a.behind = a.back;
    a.back = false;
    a.comesForward(r);
  }
  return a.hand === h ? h : null;
}
const BALANCES = { ax: -3, ay: -15, ex: 5, ey: -13, gy: -4, sy: 1.02, ear: 0.7, oL: 1.1, oR: 1.1 };
// A sheet of cloth with two strings, for things that do not like to be dropped.
function drawSail(g, a) {
  const q = a.opens,
    W = 46 * mix(0.3, 1, q),
    h = 26 * q,
    s = Math.sin(a.age * 3.2) * 2.5 * q;
  for (const d of [-1, 1]) g.path(`M${f1(d * 34)} ${f1(a.long7)}L${f1(W * d + s)} 0M${f1(d * 34)} ${f1(a.long7)}L${f1(W * 0.36 * d + s)} ${f1(3 * q)}`, "", "#8f96ab", 1.3, 0.9);
  solid(g, `M${f1(-W + s)} 0Q${f1(-W * 0.96 + s)} ${f1(-h * 1.3)} ${f1(s)} ${f1(-h * 1.35)}Q${f1(W * 0.96 + s)} ${f1(-h * 1.3)} ${f1(W + s)} 0Q${f1(W * 0.68 + s)} ${f1(-6 * q)} ${f1(W * 0.36 + s)} ${f1(2 * q)}Q${f1(s)} ${f1(-6 * q)} ${f1(-W * 0.36 + s)} ${f1(2 * q)}Q${f1(-W * 0.68 + s)} ${f1(-6 * q)} ${f1(-W + s)} 0Z`, "#7f93ec", 2.2, 0.95);
  for (const [x, y] of [[-0.62, -0.5], [0, -0.85], [0.62, -0.5], [-0.3, -0.4], [0.32, -0.38]]) g.oval(W * x + s, h * y - 1, 3, 2.6 * mix(0.3, 1, q), WH, "", 0, 0.95);
}
// Down in front of the window. floats: with something over its head that holds it up.
function* downWith(r, a, h, floats) {
  const w = r.win,
    ends = [[-1, w.l()], [1, w.l() + w.w()]].filter(([, x]) => x > 60 && x < r.U - 60).sort((p, q) => Math.abs(p[1] - r.m.x) - Math.abs(q[1] - r.m.x)),
    near = ends[0] && Math.abs(ends[0][1] - r.m.x) < 300 ? ends[0] : null,
    d = near ? near[0] : r.m.x < r.U / 2 ? 1 : -1,
    has = () => a.hand === h;
  if (near) {
    const x = clamp(near[1] - 14 * d, r.lo - 14, r.hi + 14);
    r.dir = d;
    if (Math.abs(x - r.m.x) > 5) yield go(r, x, Object.assign({}, BALANCES, { v: a instanceof House ? 40 : 58, rate: 9, lean: 2, gx: 4 * d }));
  }
  r.to(Object.assign({}, BALANCES, { b: 6 * d, gx: 5 * d, gy: 6, oL: 1.3, oR: 1.3 }), 0.7);
  yield r.w8(620);
  if (!has()) return;
  let sail = null;
  if (floats) {
    // It has thought of that.
    r.to({ b: 0, gx: 0, gy: -3, oL: 0.8, oR: 0.8, c: -0.6, ear: 1 });
    const up = a.body()[1] + 24;
    sail = put(r, r.m.x, loadHigh(r) + up, [70, 60 + up, 70, 46], drawSail, { opens: 0, long7: up + 6, d: 1, sudden: true, unseen: true });
    sail.back = true;
    sail.goesBehind(r, a);
    sail.move = (q, dt) => {
      if (!has() || q.lets2) return;
      q.x = r.m.x + r.v.b * 0.95;
      q.y = loadHigh(r) + up;
      q.rot = nears(q.rot || 0, r.v.b * 0.8, 6, dt);
    };
    slide(r, sail, "opens", 0.45, 260);
    S.fold();
    yield r.w8(620);
    if (!has()) return;
  }
  // One more look, and a small step.
  r.to({ sy: 0.86, gy: 6, b: 0 });
  yield r.w8(170);
  if (r.win !== w) return;
  let x1 = clamp(near ? near[1] + 40 * d : r.m.x + 26 * d, 50, r.U - 50);
  for (const t of keepsakes(r)) if (t !== a && !t.on && Math.abs(t.x - x1) < t.body()[0] + 44) x1 = clamp(t.x + d * (t.body()[0] + 48), 50, r.U - 50);
  touch.by = "self";
  r.ground(null);
  const x0 = r.m.x,
    y0 = r.m.y;
  // Both of them fall equally fast, or nearly so.
  h.lag = 0.022;
  r.to({ sy: 1.06, gy: floats ? 3 : 7, lx: -4, rx: 4, oL: floats ? 0.9 : 1.5, oR: floats ? 0.9 : 1.5 });
  if (floats) {
    slide(r, sail, "opens", 1, 300, spring2);
    r.to({ c: -0.6, ear: 1.1 });
    yield r.fn("path", clamp(y0 * 7.6, 900, 5200), (p) => {
      r.m.x = mix(x0, x1, ease(Math.min(1, p * 1.6)));
      r.m.y = y0 * (1 - p) + 5 * Math.sin(p * Math.PI);
      r.g.b = 7 * Math.sin(p * y0 * 0.045);
    }, lin);
  } else {
    const t0 = Math.sqrt((2 * 16) / G),
      t1 = Math.sqrt((2 * (y0 + 16)) / G),
      T = t0 + t1;
    S.glide();
    yield r.fn("path", T * 1000, (p) => {
      const t = p * T - t0;
      r.m.x = mix(x0, x1, p);
      r.m.y = Math.max(0, y0 + 16 - (G * t * t) / 2);
    }, lin);
  }
  r.m.y = 0;
  const v = floats ? 130 : Math.sqrt(2 * G * y0);
  S.land(clamp(v / 900, 0.2, 0.9));
  dust(r, v > 400 ? 6 : 3);
  shakesThings(r, clamp(v / 900, 0.1, 0.7));
  r.to(Object.assign({}, BALANCES, { sy: 1 - clamp(v / 3200, 0.03, 0.26), lx: 0, rx: 0, gy: -6, b: 0 }));
  r.kick({ sy: -clamp(v / 160, 1, 5) });
  h.lag = 0.05;
  if (sail) {
    sail.lets2 = true;
    sail.back = true;
    slide(r, sail, "opens", 0.16, 520);
    slide(r, sail, "long7", 8, 420);
    arc(r, sail, r.m.x - 40 * d, r.base + 6, 10, 620).then(() => sail.leave(r));
  }
  yield r.w8(170);
}
// Beside it, and carefully.
function* setsDown(r, a, h) {
  const d = freeSide(r),
    [w] = a.body(),
    x = clamp(r.m.x + d * (40 + w), 16 + Math.min(30, w), r.U - 16 - Math.min(30, w));
  let p = 0;
  h.at = () => {
    const [hx, hy] = headUp(r),
      q = ease(p);
    return [mix(hx, x, q), mix(hy, r.fl + 1, q * q) + 10 * Math.sin(q * Math.PI)];
  };
  h.lag = 0.04;
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 14 * d, sy: 0.88, gx: 7 * d, gy: 6, [d > 0 ? "rx" : "lx"]: 9 * d, oL: 0.9, oR: 0.9 }, 0.7);
  yield r.fn("puts", a instanceof House ? 1100 : 560, (q) => { p = q; }, lin);
  yield r.w8(130);
  if (a.hand !== h) return false;
  a.hand = null;
  a.tosses(0, 0, 0);
  S.pat();
  yield r.w8(140);
  r.to({ b: 3 * d, sy: 1.02, lx: 0, rx: 0, gy: 2, oL: 1, oR: 1 });
  return true;
}

// ---- all of it ----

// It can not get there. It has tried that.
function* leavesIt(r, a) {
  const s = wayTo(r, a),
    high = a.y - r.fl;
  if (high < 360 && !isLazy() && Math.random() < 0.6) {
    yield go(r, clamp(a.x - 16 * s, r.lo, r.hi), { v: 96 * nat("pace"), rate: 12, gy: -6 });
    for (let i = 0; i < 2 && a.on; i++) {
      r.to({ gx: 0, gy: -7, ear: 1.1, sy: 0.76, b: 0 });
      yield r.w8(280);
      r.to({ sy: 1.18, ay: -14, ex: 6, ey: -17 });
      r.jump(300 + 60 * i);
      yield r.w8(720);
      r.to({ sy: 1, ay: 0, ex: 0, ey: 0 });
      yield r.w8(240);
    }
  }
  if (!a.on || a.gone) return;
  watch(r, a.x, a.y + 20, { b: 0, t: 6 * s, oL: 0.8, oR: 1.15, ear: 0.9 });
  yield r.w8(1000);
  // One sees it well from here, too.
  r.to({ t: 0, sy: 1.06, ax: -4, ay: -7, ear: 1.15, oL: 0.85, oR: 0.85, gx: 0, gy: 0 }, 0.7);
  yield r.w8(420);
  r.to({ sy: 0.98, ax: 0, ay: 0, ear: 0.7 }, 0.6);
  yield r.w8(420);
}
// Somebody has put it up there. That is not where it was.
function* seesItUpThere(r, a) {
  a.ups = (a.ups || 0) + 1;
  const d = wayTo(r, a),
    looks2 = (o) => watch(r, a.x, a.y + a.body()[1] / 2, o);
  // One has to lean back for that.
  looks2({ b: -6 * d, sy: 1.05, oL: 1.3, oR: 1.3, ear: 1, brow: 0 });
  yield r.w8(950);
  if (!a.on) return;
  if (a.ups > 1) {
    // Once more? You mean that, then.
    r.to({ gx: 0, gy: -4, b: 0, t: 6 * d, oL: 0.75, oR: 1.1, brow: 0.2, sy: 1 }, 0.7);
    yield r.w8(800);
    looks2({ t: 0, brow: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(800);
    // It does look good up there.
    r.to({ t: -5 * d }, 0.6);
    yield r.w8(600);
    r.to({ t: 0, gx: 0, gy: 0 });
    yield* nods(r, 2);
    a.kept = Clock.now + rnd(25, 45) * 60000 * brisk;
  } else if (!canGetAt(r, a)) {
    r.to({ gx: 0, gy: 0, b: 0, sy: 1.07, ax: -4, ay: -7, ear: 1.2, oL: 0.85, oR: 0.85 }, 0.7);
    yield r.w8(400);
    r.to({ sy: 0.98, ax: 0, ay: 0, ear: 0.7 }, 0.6);
    yield r.w8(400);
  } else {
    r.to({ t: 7 * d, b: -3 * d, sy: 1, oL: 0.8, oR: 1.15 }, 0.5);
    yield r.w8(900);
    r.to({ t: 0, b: 0 });
    yield* nods(r, 2);
    // It gets it as soon as it needs it.
    if (thread.thing === a) thread.at = Math.min(thread.at, Clock.now + rnd(12, 26) * 1000);
    if (vanity.a === a) soonDoes("vanity", rnd(8, 16) * 1000);
  }
  rest(r);
  yield r.w8(250);
}
// Its thing stands on a window, and it needs it down here. true: now it stands on the floor, beside Tab.
function* bringsDown(r, a) {
  const w = a.on,
    still = () => a.on === w && isThere(w) && !a.hand && !a.loose && !a.folds && !a.gone && !a.leaving && !a.riding,
    low = isHandy(r, a) && !r.win;
  touch.care = a;
  r.kick({ ear: 6 });
  watch(r, a.x, a.y + 24, pose({ ear: 1.1, oL: 1.25, oR: 1.25, b: 3 * wayTo(r, a) }));
  yield r.w8(720);
  if (r.win !== w) {
    if (!canGetAt(r, a)) return yield* leavesIt(r, a), false;
    if (!low) {
      // How does one get up there?
      const s = wayTo(r, a),
        there = wayUpTo(r, a);
      r.to({ t: 6 * s, oL: 0.8, oR: 1.15 }, 0.6);
      yield r.w8(480);
      r.to({ t: 0, oL: 1, oR: 1, gx: 5 * s, gy: 0 });
      yield* travel(r, there, false, still);
      if (!still() || r.win !== w) return false;
    }
  }
  // Beside it, on the side on which there is room.
  const h0 = a.handle(),
    half = (s) => (h0 ? (s > 0 ? a.x - h0[0] : h0[2] - a.x) : 20),
    side = wayTo(r, a),
    at = [side, -side].map((s) => a.x - s * (half(s) + 32)).find((x) => x >= r.lo - 6 && x <= r.hi + 6),
    x = clamp(at === undefined ? a.x - side * 20 : at, r.lo, r.hi);
  if (Math.abs(x - r.m.x) > 4) yield* walks(r, x, { v: 74, rate: 10 });
  if (!still()) return false;
  if (a.flat && !(a instanceof House) && !low && a.y - r.base < 420 && Math.random() < 0.4) {
    // Nobody down there? It does not mind that, it is made of paper.
    const s = wayTo(r, a);
    watch(r, a.x + 40 * s, r.base, { b: 9 * s, oL: 1.2, oR: 1.2, ear: 0.9 });
    yield r.w8(900);
    if (!still()) return false;
    r.to({ b: 13 * s, sy: 0.92, [s > 0 ? "rx" : "lx"]: 13 * s });
    yield r.w8(140);
    touch.by = "self";
    dropsOff(a, 70 * s, 90);
    S.glide();
    r.to({ b: 6 * s, lx: 0, rx: 0, sy: 1 });
    yield* until(r, () => !a.loose, 3000);
    yield CLIPS.hopdown(r);
    yield* until(r, () => !a.loose, 2000);
    return !a.gone && !a.on && !a.hand;
  }
  const h = yield* ontoHead(r, a, still);
  if (!h) return false;
  if (!low) {
    const high = r.fl - r.base;
    yield* downWith(r, a, h, high > 90 && Math.random() < (a instanceof House ? (lucky() ? 1 : 0.35) : 0.25));
    if (a.hand !== h) {
      // And now?
      r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1, gx: 0, gy: -5, oL: 1.4, oR: 1.4 });
      yield r.w8(500);
      return false;
    }
    if (high > 150 && !luck.force && Math.random() < (isClumsy() ? 0.35 : 0.07)) {
      // Nearly.
      const d = pick([-1, 1]);
      r.to({ b: 12 * d, gx: 6 * d, oL: 1.5, oR: 1.5 });
      yield r.w8(160);
      r.to({ b: -10 * d });
      yield r.w8(150);
      touch.by = "self";
      a.hand = null;
      a.tosses(110 * d, 120, a.flat ? 40 * d : 260 * d);
      yield* until(r, () => !a.loose, 2500);
      return !a.gone && !a.broken;
    }
    for (const q of [5, -4, 2, 0]) {
      r.to({ b: q, t: -q * 0.3, sy: 1 }, 0.7);
      yield r.w8(150);
    }
  }
  if (!(yield* setsDown(r, a, h))) return false;
  // There.
  glad(r, { b: 0 });
  moved("pride", 0.15);
  yield r.w8(520);
  yield* until(r, () => !a.loose, 800);
  return !a.gone && !a.on;
}

// ---- what is to stay up there ----

const keptOne = (r) => keepsakes(r).find((a) => isKept(a) && !a.loose && !a.hand && !a.folds && !a.leaving && (a.on === r.win || !!wayUpTo(r, a))) || null;
// One has put it up there twice. So that is where it lives now, and somebody has to look after it: Tab goes up there, and does that on the spot.
CLIPS.caretakes = function* (r) {
  const a = keptOne(r);
  if (!a) return yield CLIPS.visit(r);
  const still = () => isKept(a) && !a.loose && !a.hand && !a.gone && !a.folds;
  touch.care = a;
  watch(r, a.x, a.y + 24, pose({ ear: 1, b: 3 * wayTo(r, a) }));
  yield r.w8(600);
  if (r.win !== a.on) yield* travel(r, wayUpTo(r, a), false, still);
  if (!still() || r.win !== a.on) return;
  // Rather on its left. That is where one can water it from.
  const left = a.x - AWAY > r.lo - 3,
    s = left ? 1 : -1;
  yield* walks(r, clamp(a.x - s * AWAY, r.lo, r.hi), { v: 70, rate: 10 });
  if (!still()) return;
  r.to({ gx: 7 * s, gy: 3, b: 6 * s, ear: 0.9 });
  yield r.w8(600);
  if (a instanceof Pot && left && a.soil > 0.5) yield* pours(r, a, 1100);
  else if (a instanceof House) {
    // Better not to breathe.
    r.to({ sy: 1.05, b: -3 * s, oL: 1.3, oR: 1.3, ear: 0.3 }, 0.6);
    yield r.w8(1500);
    r.to({ sy: 0.98, b: 0, oL: 0.9, oR: 0.9 }, 0.6);
    yield r.w8(500);
  } else {
    // There is something on it. Now there is not.
    for (let i = 0; i < 3 && still(); i++) {
      r.to({ b: (i % 2 ? 8 : 14) * s, [s > 0 ? "ex" : "ax"]: 15 * s, [s > 0 ? "ey" : "ay"]: i % 2 ? 6 : 18, gy: i % 2 ? 0 : 4 }, 1);
      yield r.w8(230);
      a.nudge(5 * s * (i % 2 ? -1 : 1));
      if (i === 1) r.fx("puff", { x: 60 + (a.x - r.m.x) - 8 * s, y: 64, vx: 12 * s, vy: -16, s: 0.6, grow: 0.5, life: 0.6 });
      yield r.w8(110);
    }
  }
  if (!still()) return;
  // It has the best view of all of them.
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 2 * s, gx: 5 * s, gy: 0, oL: 1, oR: 1 });
  yield r.w8(400);
  yield* nods(r, 1);
  r.to({ gx: -6 * s, gy: 4, oL: 0.85, oR: 0.85, ear: 0.8, sy: 1.03 }, 0.6);
  yield r.w8(1500);
  glad(r, { gx: 0, gy: 0 });
  moved("pride", 0.12);
  yield r.w8(800);
  rest(r);
  yield r.w8(250);
};
