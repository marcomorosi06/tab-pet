// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab has standing around can be touched, carried to another place, thrown, and put away. And Tab can be thrown at it.
// How a thing falls is in company.js and plots.js, with the thing. Here is who does what to it, and what Tab makes of that.

// ---- the hand ----

// The one that is in front is found first.
function thingAt(r, x, y) {
  return keepsakes(r).filter((a) => {
    const h = a.grip();
    return h && x > h[0] - 3 && x < h[2] + 3 && y > h[1] - 2 && y < h[3] + 4;
  }).pop() || null;
}
function takesUp(r, a, x, y) {
  touch.a = a;
  touch.from = a.x;
  touch.by = "hand";
  touch.trail = [];
  touch.mess = !!a.fell;
  if (a.lets && (a.fly || a.free)) a.lose();
  a.on = a.fellPast = null;
  a.hand = { x, y, ox: a.x - x, oy: a.alt + r.base - y, v: 0, w: 0 };
  a.loose = false;
  a.fell = 0;
  if (a.behind === undefined) a.behind = a.back;
  a.back = false; // whoever holds it stands in front of everything
  a.comesForward(r);
  a.busy = 0.3;
  r.run();
  S.fold();
}
function movesIt(r, x, y) {
  const a = touch.a;
  if (!a || !a.hand) return;
  touch.trail = touch.trail.filter((p) => Clock.now - p.t < 90).concat({ t: Clock.now, x, y });
  a.hand.x = x;
  a.hand.y = y;
  a.busy = 0.3;
  r.run();
}
function putsDown(r) {
  const a = touch.a;
  touch.a = null;
  if (!a || !a.hand) return null;
  const p = touch.trail[0],
    q = touch.trail[touch.trail.length - 1],
    dt = p ? Clock.now - p.t : 0;
  let u = 0,
    w = 0;
  if (dt > 12 && Clock.now - q.t < 70) {
    u = ((q.x - p.x) / dt) * 1000;
    w = ((q.y - p.y) / dt) * 1000;
    const k = Math.min(1, 1900 / (Math.hypot(u, w) || 1));
    if (Math.hypot(u, w) < 260) u = w = 0;
    u *= k;
    w *= k;
  }
  a.tosses(u, w, a.flat ? 0 : clamp(u * 0.4, -420, 420));
  return a;
}
// Folded, once and once more, and gone.
function foldsUp(a, dt, r) {
  a.folds += dt * 2.1;
  a.busy = 0.2;
  const p = clamp(a.folds, 0, 1);
  if (a.size0 === undefined) {
    a.size0 = a.k;
    delete a.goal.k;
  }
  a.ky = mix(1, 0.7, ease(clamp(p * 3, 0, 1)));
  a.k = a.size0 * (1 - ease(clamp((p - 0.25) / 0.75, 0, 1)));
  a.alt += (p < 0.55 ? 62 : -20) * dt;
  if (p < 1) return;
  r.burst("bit", 5, (i) => off(r, a, (i - 2) * 3, 6, { vx: (i - 2) * 34, vy: rnd(-90, -30), g: 300, vr: rnd(-300, 300), col: pick([WH, SH, FO]), s: 0.8, life: 0.6 }));
  a.gone = true;
}
function clears(r, a) {
  if (a.folds || a.leaving) return;
  if (touch.a === a) touch.a = null;
  a.hand = null;
  a.loose = false;
  a.folds = 0.001;
  a.busy = 0.3;
  if (crash && crash.a === a) crash = null;
  if (shelf.thing === a) shelf.thing = null;
  if (vanity.a === a) noMirror();
  if (thread.thing === a) {
    forgets();
    thread.at = Clock.now + rnd(6, 14) * 60000 * brisk;
  }
  S.fold();
  r.run();
}

// ---- what runs into it ----

// Something comes along at (x, y), its middle, with so much around it, that fast. true: it has hit something.
function bumps(r, x, y, half, vx, vy, by) {
  const v = Math.hypot(vx, vy);
  let hit = false;
  for (const a of keepsakes(r)) {
    if (a.hand || a.fallen || Clock.now < a.touchy) continue;
    const h = a.handle();
    if (!h || x + half < h[0] || x - half > h[2] || y + half < h[1] || y - half > h[3]) continue;
    a.touchy = Clock.now + 650;
    touch.by = by;
    const d = Math.abs(vx) > 60 ? Math.sign(vx) : Math.sign(a.x - x) || 1;
    if (a.struck(d, v)) {
      hit = true;
      // Whoever rolls right through it does not leave it standing.
      if (by === "self" && a.loose && !a.fell) a.tips = d;
    }
  }
  return hit;
}
// What flies, slides or falls over takes along whatever stands in its way. That falls over, too, and so it may go on for a while.
function knocksOn(r, a) {
  const h = a.handle(),
    tips = Math.abs(a.rotV || 0) * 0.0122 * a.body()[1], // how fast its upper end comes down
    v = Math.hypot(a.su, a.sw) + tips;
  if (!h || v < 170) return;
  for (const b of keepsakes(r)) {
    if (b === a || b.hand || b.fallen || b.loose || Clock.now < b.touchy) continue;
    const q = b.handle(),
      wide = q ? Math.min(h[2], q[2]) - Math.max(h[0], q[0]) : 0;
    if (wide < 4 || Math.min(h[3], q[3]) - Math.max(h[1], q[1]) < 4) continue;
    // Whoever puts something down next to it, and not quite, has not thrown it.
    if (tips < 40 && Math.abs(a.sw) > Math.abs(a.su) * 1.6 && (v < 400 || wide < 0.35 * Math.min(h[2] - h[0], q[2] - q[0]))) continue;
    const d = Math.abs(a.su) > 50 ? Math.sign(a.su) : a.fell || Math.sign(b.x - a.x) || pick([-1, 1]);
    a.touchy = b.touchy = Clock.now + 700;
    if (b.struck(d, v * clamp(0.7 + likenessOf(a).heavy - 0.5 * likenessOf(b).heavy, 0.45, 1.25))) a.su *= 0.35;
    S.pat();
  }
  jostles(r, a, h);
}
// Told by the thing itself when it has come to harm.
function mishap(a) {
  if (a.leaving || a.folds) return;
  crash = { a, by: touch.by, who: touch.who || null, strike: a instanceof House && a.r.form === "ball", t: Clock.now };
  outcry();
}

// ---- what Tab makes of it ----

// Right at the middle of it, wherever the hand has it, or somebody else.
function looksTo(r, a) {
  const h = a.handle(),
    y = h ? (h[1] + h[3]) / 2 : a.y + 24;
  return [clamp((a.x - r.m.x) / 15, -8, 8), clamp((40 + r.fl - y) / 14, -8, 5)];
}
const walksTo = (r, x, o) => go(r, x, Object.assign({ v: 84 * nat("pace"), rate: 11 }, o));
// How far from the middle of it Tab stands when it does something with it. s: on which side of Tab it is then.
function besideOf(a, s) {
  const h = a.handle();
  return 38 + Math.min(34, h ? (s > 0 ? a.x - h[0] : h[2] - a.x) : 20);
}
// Whether Tab can get at it from where it is.
function getsAt(r, a) {
  return !a.gone && !a.hand && !a.riding && Math.abs(a.x - r.m.x) < 88;
}
// Beside it, on the side where there is room, and nearer to where Tab is. By then it may be somewhere else: then that is where Tab goes. It
// waits for what somebody holds, or what still rolls about. Returns the side on which the thing is then, or 0: there is nothing left.
function* goesTo(r, a) {
  const lost = () => a.gone || a.folds || a.leaving;
  if (a.on && !a.loose && !(yield* bringsDown(r, a))) return 0;
  let s = 1,
    seen = null, // where the thing was when it set off
    way = null;
  const stops = () => {
    if (way && !way.done) r.tws.delete("x");
    if (way) r.to({ ga: 0, b: 0, gx: 0 });
    way = seen = null;
  };
  touch.care = a;
  for (let i = 0; i < 1500 && !lost(); i++) {
    if (a.hand || a.riding || a.loose) {
      stops();
      const [gx, gy] = looksTo(r, a);
      r.to({ gx, gy, b: gx * 0.8, oL: 1.15, oR: 1.15, ear: 0.9 });
      yield r.w8(70);
      continue;
    }
    if (seen === null || Math.abs(a.x - seen) > 4) {
      seen = a.x;
      s = Math.sign(a.x - r.m.x) || 1;
      const at = (q) => a.x - q * besideOf(a, q);
      if (at(s) < 46 || at(s) > r.U - 46) s = -s;
      const x = clamp(at(s), 46, r.U - 46),
        n = Math.abs(x - r.m.x),
        d = Math.sign(x - r.m.x) || 1;
      if (n <= 4) break;
      if (!way) r.ph = 0;
      r.dir = d;
      r.rate = 11;
      r.to({ gx: 5 * d, b: 4 * d, ga: 1 });
      way = r.tw("x", x, (n / (84 * nat("pace"))) * 1000, lin);
    }
    if (way.done) break;
    yield r.w8(50);
  }
  stops();
  return lost() ? 0 : s;
}
// It was here a moment ago.
function* looksForIt(r, a) {
  const d = Math.sign(a.x - r.m.x) || 1;
  r.to({ b: 0, sy: 1.04, rx: 0, lx: 0, oL: 1.35, oR: 1.35, ear: 1.05, brow: 0, gx: 7 * d, gy: 2 }, 1.1);
  yield r.w8(520);
}
// What it was about to put up again when it was called away, if that still lies there.
function owed() {
  const a = touch.owes;
  if (!a) return null;
  if (!a.broken || a.gone || a.leaving || a.folds) touch.owes = null;
  return touch.owes && !a.hand && !a.loose && !a.riding ? a : null;
}
// Whatever has fallen over is put on its feet again. If it is taken away in the middle of that, Tab goes after it.
function* repairs(r, a) {
  touch.owes = a;
  for (let i = 0; i < 5 && (yield* putsRight(r, a)) === false; i++) yield* looksForIt(r, a);
  touch.owes = null;
  // It has seen to that itself. There is nothing left to be upset about.
  if (crash && crash.a === a && !a.broken) crash = null;
}
// false: it is not there any more.
function* putsRight(r, a) {
  if (a instanceof House) {
    if (!a.fallen) return;
    if (!(yield* goesTo(r, a))) return;
    a.gathers(r.m.x);
    const s = Math.sign(a.x - r.m.x) || 1;
    for (let i = 0; i < 6; i++) {
      r.to({ [s > 0 ? "rx" : "lx"]: i % 2 ? 9 * s : 0, b: (i % 2 ? 9 : 4) * s, gx: 6 * s, gy: 5 });
      yield r.w8(210);
    }
    r.to({ rx: 0, lx: 0, b: 0 });
    yield r.w8(500);
    a.gone = true;
    if (thread.thing === a || !thread.kind) {
      forgets();
      retry = "tower";
      thread.at = Clock.now + 90000 * brisk;
      soonDoes("comfort", 1500);
    }
    return;
  }
  // One that stands and only has a crack.
  if (a instanceof Mirror && !a.fell) return yield* plasters(r, a);
  const s = yield* goesTo(r, a);
  // Somebody else has seen to that meanwhile.
  if (!s || !a.broken) return;
  if (a instanceof Kite) {
    if (s < 0) yield walksTo(r, clamp(a.x - 58, 46, r.U - 46));
    if (a.gone) return;
    if (!getsAt(r, a) || a.loose) return false;
    a.hurt = false;
    yield* mends(r, a);
    return;
  }
  if (a instanceof NovelBook) {
    // Where was it? Here. No. Here.
    r.to({ gx: 7 * s, gy: 6, b: 11 * s, oL: 0.8, oR: 1.1 }, 0.6);
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      a.nudge(4);
      r.to({ b: (13 - i * 2) * s, [s > 0 ? "rx" : "lx"]: 8 * s }, 0.9);
      r.kick({ [s > 0 ? "rx" : "lx"]: 40 * s });
      S.step(1);
      yield r.w8(330);
      if (a.gone) return;
      if (!getsAt(r, a)) return false;
    }
    a.lost = false;
    r.to({ b: 3 * s, rx: 0, lx: 0 });
    yield* nods(r, 1);
    return;
  }
  // Its side under the edge, and up with it.
  r.to({ gx: 7 * s, gy: 6, b: 15 * s, sy: 0.86, [s > 0 ? "rx" : "lx"]: 7 * s, oL: 0.9, oR: 0.9, ear: 0.6 }, 0.7);
  yield r.w8(430);
  if (getsAt(r, a)) {
    r.to({ sy: 0.82, oL: 0.3, oR: 0.3 }, 0.8);
    yield r.w8(230);
  }
  // One can not put up what is not there.
  if (a.gone) return;
  if (!getsAt(r, a) || a.loose) return false;
  a.rights();
  r.to({ sy: 1.1, b: 7 * s, oL: 0.6, oR: 0.6, ear: 0.9 }, 0.8);
  yield r.w8(420);
  r.to({ sy: 1, b: 5 * s, rx: 0, lx: 0, oL: 1, oR: 1, gy: 2 }, 0.6);
  yield r.w8(260);
  // Straight. And clean.
  for (let i = 0; i < 2 && getsAt(r, a); i++) {
    r.to({ b: 11 * s, sy: 0.96, gy: 4 }, 0.9);
    yield r.w8(150);
    a.nudge(-7 * s);
    S.pat();
    if (a instanceof Pot) r.fx("bit", off(r, a, rnd(-8, 8), 30, { vx: rnd(-40, 40), vy: -50, g: 420, col: "#7a5641", s: 0.7, life: 0.4 }));
    r.to({ b: 4 * s, sy: 1.02 }, 0.9);
    yield r.w8(190);
  }
  if (a instanceof Mirror) return yield* plasters(r, a);
}
// This time it was nobody else. That is not nice either.
function* ashamed(r, a, strike) {
  const s = Math.sign(a.x - r.m.x) || 1;
  if (strike) {
    // All of them, with one ball!
    r.fx("bang", { x: 60, y: 2, vy: -14, s: 1.4, life: 0.6 });
    glad(r, { ear: 1.3, ex: 9, ey: -16, ax: -9, ay: -14 });
    for (let i = 0; i < 3; i++) {
      r.jump(240);
      r.burst("bit", 5, () => ({ x: 60 + rnd(-20, 20), y: 40, vx: rnd(-150, 150), vy: rnd(-280, -120), g: 460, vr: rnd(-500, 500), col: pick(CONFETTI), s: rnd(0.9, 1.5), life: rnd(0.8, 1.2) }));
      yield r.w8(400);
    }
    // All of what?
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 1, oR: 1, c: 0.5, ear: 0.7 });
    yield r.w8(500);
  }
  startled(r, { gx: 7 * s, gy: 4, b: -4 * s });
  yield r.w8(760);
  // Nothing of it moves, except for its eyes.
  r.to({ gx: 8 * s, gy: 5, b: 0, sy: 0.95, ear: -0.5, oL: 1.45, oR: 1.45, brow: -0.8 }, 0.6);
  yield r.w8(900);
  r.to({ gy: 0 });
  yield* looksAround(r, 420);
  // You have seen that.
  r.to({ gx: 0, gy: -5, bl: 0.9, oL: 1.1, oR: 1.1 });
  yield r.w8(800);
  // It was the wind. Or a cat.
  r.to({ gx: -7 * s, gy: -5, brow: 0, ear: 0.5, sy: 1.02 }, 0.7);
  for (let i = 0; i < 3; i++) {
    r.fx("note", { x: s > 0 ? 28 : 92, y: 38, vx: -9 * s, vy: -25, sway: 5, s: 0.85, life: 1.3 });
    r.to({ b: i % 2 ? 4 : -4 }, 0.6);
    yield r.w8(420);
  }
  r.to({ b: 0, bl: 0.5 });
  yield r.w8(200);
  if (!a.gone && a.broken) yield* repairs(r, a);
  r.to({ gx: 0, gy: -3, bl: 0.4 });
  glad(r);
  yield r.w8(700);
  rest(r);
  yield r.w8(250);
}
// That was not all right. That was work.
CLIPS.upset = function* (r) {
  const c = crash;
  crash = null;
  if (!c || c.a.gone) return;
  touch.care = c.a;
  const a = c.a,
    s = Math.sign(a.x - r.m.x) || 1,
    fun = c.by === "tab" && throwIsFun();
  if (c.by === "self") return yield* ashamed(r, a, c.strike);
  startled(r, { gx: 7 * s, gy: 4, b: 5 * s });
  yield r.w8(720);
  r.to({ oL: 1.25, oR: 1.25, b: 9 * s, sy: 0.96 }, 0.5);
  yield r.w8(520);
  if (isCurious()) yield* peersAt(r, s, 700);
  if (isLazy()) {
    // All the way over there. Now.
    r.to({ gx: 0, gy: 0, sy: 1.08, oL: 0, oR: 0, c: 0.5, b: 0, ear: 0.2 }, 0.35);
    yield r.w8(800);
    r.to({ sy: 0.8, lx: -9, rx: 9, brow: 0.6, oL: 0.45, oR: 0.45, ear: -0.8 }, 0.3);
    yield r.w8(1300);
    r.to({ lx: 0, rx: 0, sy: 0.96 }, 0.5);
    yield r.w8(300);
  } else {
    // It gets hot in there.
    r.to({ gx: 0, gy: 0, b: 0, sy: 0.86, brow: 1, oL: 0.72, oR: 0.72, ear: -0.7 }, 0.6);
    r.burnt = true;
    r.tw("sick", fun ? 0.35 : 0.75, 620);
    yield r.w8(680);
    r.to({ sy: 1.03, ear: 0.5 });
    for (let i = 0, n = fun ? 2 : fond() ? 4 : 6; i < n; i++) {
      const q = i % 2;
      r.to(q ? { ry: -13, rx: 3, t: -5 } : { ly: -13, lx: -3, t: 5 }, 1.1);
      yield r.w8(130);
      r.to({ lx: 0, ly: 0, rx: 0, ry: 0, t: 0 }, 1.2);
      r.kick({ sy: -1.6, ear: 4 });
      yield r.w8(70);
      S.land(0.3);
      r.burst("dust", 2, (k) => ({ x: 60 + (q ? 24 : -24), y: 107, vx: (k ? 40 : -40), vy: -16, s: 0.8, life: 0.4 }));
      if (i % 2) for (const k of [-1, 1]) r.fx("puff", { x: 60 + 30 * k, y: 36, vx: 46 * k, vy: -20, drag: 1.4, s: 0.9, grow: 0.4, life: 0.7 });
      yield r.w8(110);
    }
    // You. Up there. Yes, you. Or the sky, which has nothing to say to that. Or whoever has gone off that way.
    const who = c.who && !c.who.gone ? Math.sign(c.who.x - r.m.x) || 1 : 0;
    r.to(c.by === "wind" ? { gx: 3, gy: -8, brow: 0.9, ear: 1.2, sy: 1.08 } : { gx: 8 * who, gy: who ? 0 : -5, brow: 0.9, ear: 1.1 });
    for (let i = 0; i < 6; i++) {
      r.to({ ex: i % 2 ? 9 : -8, ey: i % 2 ? -4 : -12, b: i % 2 ? 3 : -3 }, 1.2);
      yield r.w8(105);
    }
    r.to({ ex: 0, ey: 0, b: 0 });
    yield r.w8(500);
    // And out with it.
    r.squeeze = true;
    r.to({ sy: 0.9 }, 0.8);
    yield r.w8(260);
    r.squeeze = false;
    r.fx("puff", { x: 100, y: 38, vx: 26, vy: -14, drag: 1.4, s: 1.4, grow: 0.5, life: 1 });
    cools(r, 900);
    r.to({ sy: 1, brow: 0.35, oL: 0.85, oR: 0.85, ear: 0.2 }, 0.5);
    yield r.w8(650);
  }
  if (!a.gone && a.broken) {
    yield* repairs(r, a);
    r.to({ brow: 0.2, b: 0 });
    yield r.w8(250);
    yield* repairsAll(r, true);
  } else if (!a.gone) {
    // Everything is still there, only not where it was.
    r.to({ gx: 7 * s, gy: 4, b: 6 * s }, 0.5);
    yield r.w8(700);
  }
  if (fond() && !wary()) {
    // It is not that bad.
    r.to({ gx: 0, gy: -2, brow: 0, oL: 0.9, oR: 0.9, sy: 1.04, ear: 0.5 }, 0.4);
    yield r.w8(700);
    if (fun || isClumsy()) {
      glad(r, { bl: 0.5 });
      yield r.w8(800);
    } else yield* nods(r, 1);
  } else {
    // Hmpf.
    r.to({ gx: -7 * s, gy: -4, brow: 0.6, sy: 1.03, ear: -0.3, oL: 0.6, oR: 0.6 }, 0.6);
    yield r.w8(1300);
  }
  rest(r);
  yield r.w8(300);
};
// There it is. It still has to do something about it.
function* goesOn(r, a) {
  const d = Math.sign(a.x - r.m.x) || 1;
  r.to({ gx: 7 * d, gy: 4, b: 3 * d, oL: 0.95, oR: 0.95, brow: 0, ear: 0.8 }, 0.6);
  yield r.w8(420);
  yield* repairs(r, a);
  yield* repairsAll(r, true);
  glad(r);
  yield r.w8(500);
  rest(r);
  yield r.w8(250);
}
// Its things go for a walk. It does not let them out of its sight.
CLIPS.eyes = function* (r) {
  const a = touch.a;
  if (!a) return;
  const { from, saves, goes } = touch,
    tense = a instanceof House;
  touch.over = false;
  r.kick({ ear: 8 });
  r.to(pose({ oL: 1.3, oR: 1.3, ear: 1 }));
  if (a instanceof Mirror) yield* servedBy(r, a);
  let was = [99, 99];
  for (let i = 0; (a.hand || a.loose) && !a.gone && i < 4000; i++) {
    const [u, v] = looksTo(r, a);
    if (Math.abs(u - was[0]) + Math.abs(v - was[1]) > 0.12) {
      was = [u, v];
      r.to({ gx: u, gy: v, b: u * 1.1, t: u * 0.3, sy: 1.02 - v * 0.006, oL: tense ? 1.45 : 1.15, oR: tense ? 1.45 : 1.15, brow: tense ? -0.6 : 0, ear: tense ? -0.2 : 0.95 });
    }
    if (tense && a.hand && Math.abs(a.hand.v) > 90) r.kick({ b: i % 2 ? 14 : -14 });
    yield r.w8(70);
  }
  touch.over = true;
  if (a.gone) {
    if (vanity.a === a) noMirror();
    return yield* looksAfter(r, a, true);
  }
  if (crash) return;
  // It had fallen over, or that would not have ended well. And now it stands there.
  if (!a.broken && (saves || touch.mess)) return yield* CLIPS.thanks(r);
  const d = Math.sign(a.x - r.m.x) || 1;
  if (a.broken && goes) return yield* goesOn(r, a);
  if (a.on && a.on !== r.win) return yield* seesItUpThere(r, a);
  if (Math.abs(a.x - from) > 40) {
    // Next to that one? See tinkers.js.
    const other = neighbourOf(r, a);
    if (other) {
      yield* matches(r, a, other);
      if (thread.thing === a) thread.at = Math.min(thread.at, Clock.now + rnd(6, 14) * 1000);
      if (vanity.a === a) soonDoes("vanity", rnd(3, 8) * 1000);
      rest(r);
      return yield r.w8(250);
    }
    // There? It tilts its head. Why not.
    r.to({ gx: 7 * d, gy: 2, t: 7, b: -4 * d, oL: 0.8, oR: 1.15, brow: 0 }, 0.5);
    yield r.w8(900);
    r.to({ t: 0, b: 0 });
    yield* nods(r, 2);
    // It goes on with it there, and soon.
    if (thread.thing === a) thread.at = Math.min(thread.at, Clock.now + rnd(6, 14) * 1000);
    if (vanity.a === a) soonDoes("vanity", rnd(3, 8) * 1000);
  } else {
    r.to({ gx: 5 * d, oL: 0.9, oR: 0.9, brow: 0 }, 0.5);
    yield r.w8(500);
    r.blink();
  }
  rest(r);
  yield r.w8(250);
};
// It is gone. Well. Things come and go. far: it has left by the side.
function* looksAfter(r, a, far) {
  const d = Math.sign(a.x - r.m.x) || 1;
  r.to({ gx: 8 * d, gy: far ? -2 : 4, b: 8 * d, oL: 1.35, oR: 1.35, ear: 1.1, brow: 0 });
  yield r.w8(900);
  r.blink();
  yield r.w8(450);
  // A shrug, as far as a sheet has shoulders.
  r.to({ gx: 0, gy: 0, b: 0, sy: 1.07, ax: -4, ay: -7, ear: 1.2, oL: 0.85, oR: 0.85 }, 0.7);
  yield r.w8(380);
  r.to({ sy: 0.98, ax: 0, ay: 0, ear: 0.7 }, 0.6);
  yield r.w8(450);
  rest(r);
  yield r.w8(250);
}
CLIPS.misses = function* (r) {
  if (touch.last) yield* looksAfter(r, touch.last, false);
};
// Something has come down on its head.
CLIPS.bonked = function* (r) {
  const a = touch.last,
    s = a && a.x < r.m.x ? -1 : 1;
  touch.care = null;
  r.squeeze = true;
  r.to(pose({ sy: 0.6, ear: -0.9 }), 1.6);
  yield r.w8(420);
  r.squeeze = false;
  r.to({ sy: 1, oL: 1.4, oR: 0.6, gx: 3 * s, gy: -5, b: -5 * s, ear: 0.2 }, 0.8);
  for (let i = 0; i < 3; i++) r.fx("twinkle", { x: 38 + 22 * i, y: 22 + 6 * (i % 2), vy: 0, s: 0.7, life: 0.8 });
  for (const q of [8, -7, 5, -3]) {
    r.to({ b: q, t: q * 0.5 }, 0.6);
    yield r.w8(210);
  }
  // Is it still in one piece? With its corner it feels for a dent.
  r.to({ b: 0, t: 0, ex: -30, ey: 2, oL: 0.6, oR: 0.6, gy: -6, brow: 0.3, ear: 0.9 }, 0.7);
  yield r.w8(700);
  r.to({ ex: 0, ey: 0, gx: 7 * s, gy: 4, brow: 0.8, oL: 0.75, oR: 0.75 }, 0.7);
  yield r.w8(900);
  // It was on its way to that when it came flying.
  if (a && a.broken && touch.goes && !crash) return yield* goesOn(r, a);
  rest(r);
  yield r.w8(250);
};
// Somebody has helped. That does not happen every day.
CLIPS.thanks = function* (r) {
  const a = touch.last,
    d = a ? Math.sign(a.x - r.m.x) || 1 : 1;
  startled(r, { gx: 7 * d, gy: 2, sy: 1.05 });
  yield r.w8(650);
  r.to({ gx: 0, gy: -3, oL: 1.15, oR: 1.15 });
  yield r.w8(550);
  glad(r, { bl: 0.5, ear: 1.05 });
  yield* nods(r, 2);
  if (fond()) r.fx("heart", { x: 92, y: 34, vy: -26, sway: 5, s: 0.75, life: 1.3 });
  yield r.w8(600);
  rest(r);
  yield r.w8(250);
};
// One does not read other people's letters.
CLIPS.shields = function* (r) {
  const a = touch.last;
  if (!a || a.gone) return;
  touch.care = a;
  startled(r, { gx: 7 * (Math.sign(a.x - r.m.x) || 1) });
  yield r.w8(330);
  // In front of it, as wide as it can.
  yield go(r, clamp(a.x - 6, 46, r.U - 46), { v: 210, rate: 20, ear: 1.1 });
  r.to({ gx: 0, gy: -3, sy: 1.1, lx: -7, rx: 7, ear: 1.2, oL: 1.2, oR: 1.2, bl: 0.7, brow: -0.2 }, 0.8);
  yield r.w8(700);
  yield* shakesHead(r, 4);
  r.to({ gx: 6, gy: -4, oL: 0.8, oR: 0.8, bl: 0.6 });
  yield r.w8(900);
  r.to({ gx: 0, gy: 0, lx: 0, rx: 0, sy: 1, bl: 0.2 });
  yield r.w8(350);
  yield go(r, clamp(a.x - 62, 46, r.U - 46), { v: 80, rate: 10 });
  rest(r);
  yield r.w8(250);
};

// ---- until next time ----

// Quit. Nobody goes without a word. What stands around is put away meanwhile.
CLIPS.goodbye = function* (r) {
  r.kick({ ear: 7 });
  r.to(pose({ oL: 1.15, oR: 1.15, ear: 1.1, gx: 0, gy: -2, sy: 1.04 }));
  yield r.w8(230);
  if (fond()) {
    glad(r, { bl: 0.6 });
    r.jump(150);
    r.fx("heart", { x: 94, y: 30, vy: -28, sway: 5, s: 0.9, life: 1.4 });
  } else if (!shy()) glad(r);
  for (let i = 0, n = shy() ? 4 : isLazy() ? 5 : 7; i < n; i++) {
    r.to({ ex: i % 2 ? 13 : -9, ey: i % 2 ? -7 : -13, b: i % 2 ? 4 : -4, ear: 1.15 }, isLazy() ? 0.75 : 1);
    yield r.w8(isLazy() ? 190 : 140);
  }
  r.to({ ex: 0, ey: 0, b: 0, oL: 1, oR: 1, c: 0.5, gy: 3 });
  yield r.w8(230);
  // Down, behind the panel.
  r.to({ sy: 0.82, ear: 0.8 }, 1.2);
  yield r.w8(130);
  r.to({ sy: 1.05, h: 104 }, 1.3);
  yield r.w8(isClumsy() ? 420 : 340);
  // And once more, with the tip of its corner.
  r.to({ h: 70, ear: 1.25, sy: 1, ex: 0, ey: -10 }, 0.9);
  yield r.w8(260);
  for (let i = 0; i < 4; i++) {
    r.to({ ex: i % 2 ? 12 : -9, b: i % 2 ? 5 : -5 }, 1.1);
    yield r.w8(125);
  }
  r.to({ h: 125, ex: 0, b: 0, ear: 0.6 }, 1.1);
  yield r.w8(330);
};
