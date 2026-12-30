// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Somebody runs, and there stands something. What Tab leaves around is not made of air: an animal on its way through, the paper
// ball, the wind and Tab itself can run into it. Tab sees it coming, drops everything, and runs. It is always a moment too late.

// ---- how large they are, and how heavy ----

// Half its width, its height, and how much of its speed the other one gets to feel.
const BULK = new Map([
  [drawCat, [24, 44, 1.3]],
  [drawPup, [27, 48, 1.5]],
  [drawMouse, [13, 15, 0.8]],
  [drawDuck, [21, 42, 1.1]],
  [drawVisitor, [14, 33, 1.1]],
  [drawPenguin, [16, 50, 1.5]],
  [drawSnail, [21, 30, 1]],
  [drawRobot, [20, 46, 1.6]],
  [drawSuspect, [15, 42, 1.3]],
  [drawBoots, [15, 24, 1.3]],
  [drawBarbell, [44, 26, 3]],
  [drawScooter, [40, 40, 2]],
  [drawCapsule, [40, 60, 2.5]],
  [Tumbleweed, [17, 40, 1.1]],
  [Pony, [40, 66, 2.4]],
  [Pumpkin, [34, 50, 1.4]],
  [Box, [30, 60, 1.4]],
  [Scissors, [16, 80, 1.3]],
  [Junk, [20, 30, 0.6]],
]);
function bulkOf(a) {
  const b = a.keeps || a.unseen ? null : a.bulk || BULK.get(a.draw) || BULK.get(a.constructor),
    k = a.k === undefined ? 1 : Math.abs(a.k);
  return !b || k < 0.3 ? null : [b[0] * k, b[1] * k, b[2]];
}
// Whether Tab sits on it, or in it. Then there is nobody else whom one could blame.
const mounted = (r, a) => !(a instanceof Critter) && (a.draw === drawScooter || a.draw === drawCapsule || a instanceof Pony) && Math.abs(a.x - r.m.x) < 46;
// What has legs of its own, and may be sorry.
const alive = (a) => a instanceof Critter;

// ---- who meets what ----

// at: when something has been run into last. force: what happens next, for the tests: "hits", "saves" or "clears". save, sorry: what it has
// tried the last time, and how it has taken it. then: how it is going to take it, for the tests.
const luck = { at: -1e9, force: "", save: "", sorry: "", then: "", joy: "", guest: "" };
let danger = null; // what Tab has seen coming: {who, thing, d}
const AHEAD = 1.35; // seconds
// Most of them have eyes in their heads. If there has just been a mishap, all of them.
// For the tests: whether that has been asked for.
function fated(how) {
  return luck.force === how;
}
function lucky() {
  if (luck.force) return luck.force === "clears";
  return (Clock.now - luck.at) / 1000 < (brisk < 1 ? 100 : hasIdeas() ? 540 : 20) || Math.random() < 0.15;
}
// Whether it works this time. Not always is it a moment too late: about once in three.
const works = (much = 0.34) => (luck.force ? luck.force === "saves" : Math.random() < much * (isClumsy() ? 0.7 : isCurious() ? 1.2 : 1));
// How high above its way somebody is who jumps over something. over: from a to b, and so high. Whoever stops up there, or is
// called away, comes down like everybody else.
function hopOf(a, dt) {
  const o = a.over;
  let p = o ? (a.x - o.a) / (o.b - o.a) : 1;
  // It is past the place already where it was meant to take off. So it does that here.
  if (o && !o.off && p > 0) {
    o.off = true;
    if (p > 0.06 && p < 0.8) {
      o.a = a.x;
      p = 0;
    } else if (p >= 0.8) p = 1;
  }
  const h = p <= 0 || p >= 1 ? 0 : o.up * 4 * p * (1 - p),
    now2 = a.hopUp || 0;
  a.stall = o && now2 > 2 && Math.abs(a.going || 0) < 30 ? (a.stall || 0) + dt : 0;
  // It is down again, on the last of its way as fast as a jump ends.
  if (o && p >= 1 && now2 < Math.max(12, o.up * 0.4)) {
    a.over = null;
    a.stall = 0;
    return (a.fallV = 0);
  }
  // It has stopped up there: that was that jump.
  if (p >= 1 || a.stall >= 0.07) a.over = null;
  if (h && a.over) {
    a.fallV = 0;
    return h;
  }
  if (now2 < 0.5) return (a.fallV = 0);
  a.fallV = (a.fallV || 0) + 1150 * dt;
  return Math.max(0, now2 - a.fallV * dt);
}
// In every frame, for everybody who is not Tab.
function comesAcross(r, a, dt) {
  const was = a.wentX;
  a.wentX = a.x;
  if (was === undefined || dt <= 0 || (a.shrink !== undefined && a.shrink < 1)) return;
  if (Math.abs(a.x - was) > 90) a.going = 0;
  else a.going = nears(a.going || 0, (a.x - was) / dt, 18, dt);
  const v = Math.abs(a.going),
    b = v > 110 ? bulkOf(a) : null;
  if (!b) return;
  const d = Math.sign(a.going),
    low = a.y - r.base + (a.h || 0);
  for (const k of keepsakes(r)) {
    const h = k.handle();
    // What lies there already one steps over.
    if (!h || k.on || k.hand || k.fallen || k.riding || (k.fell && alive(a))) continue;
    const gap = d > 0 ? h[0] - a.x - b[0] : a.x - b[0] - h[2],
      past = d > 0 ? a.x > h[2] : a.x < h[0];
    if (past || gap > AHEAD * v) continue;
    // It is going to sit down in front of it, and not to run through it.
    if (a.bound !== undefined && !(d > 0 ? a.bound > h[0] : a.bound < h[2])) continue;
    const all = a.fates || (a.fates = new Map());
    let f = all.get(k);
    if (!f || f.d !== d) {
      // Whatever flies about up there does not care.
      f = { d, how: a instanceof Junk ? "hits" : gap < -b[0] ? "" : fateOf(r, a, k, d, h) };
      all.set(k, f);
      if (f.how === "hits" && gap > 4 && ridesOff(a, k)) comesOver(r, a, k, h);
      // It keeps low from now on, so that it does not hop over a book by accident, with Tab already on its way.
      if (a instanceof Tumbleweed) a.skims = f.how === "hits";
    }
    if (f.done || gap > 2) continue;
    if (f.how === "hits" && low < h[3] - r.base - 4) {
      f.done = true;
      if (a.skims) a.skims = false;
      runsInto(r, a, k, d, v, b);
    } else if (f.how === "clears" && !a.over) {
      // That was close.
      f.done = true;
      if (Clock.now > k.touchy) k.nudge(d * clamp(v * 0.09, 14, 44));
    }
  }
}
// What will become of that: "hits", or "clears".
function fateOf(r, a, k, d, h) {
  if (a.guilty || mounted(r, a)) return "hits";
  // Whoever is in the middle of a jump or a flight has an idea already of how to get there.
  if (Clock.now < (a.curve || 0)) return "clears";
  // Nobody makes the same mistake twice.
  if (!a.learned && !lucky()) {
    alarm({ who: a, thing: k, d });
    return "hits";
  }
  // Over it, if it is low enough. Past it, if it is not.
  const b = bulkOf(a),
    up = h[3] - r.base,
    wide = (h[2] - h[0]) / 2 + b[0] * 0.6;
  if (up < 62 && Math.abs(a.going) > 190) {
    // Whoever sees it late takes off right where it is, and steeper. If that is too steep, it goes around it.
    const from = d > 0 ? Math.max(k.x - wide * 1.45, a.x) : Math.min(k.x + wide * 1.45, a.x),
      to = k.x + d * wide * 1.45,
      p = clamp(((d > 0 ? h[0] : h[2]) - from) / (to - from), 0.01, 0.5),
      high = Math.max(up * 1.95 + 6, (up + 4) / (4 * p * (1 - p)));
    if (high < up * 2.7 + 10) a.over = { a: from, b: to, up: high };
  }
  return "clears";
}
function runsInto(r, a, k, d, v, b) {
  const own = mounted(r, a);
  luck.at = Clock.now;
  k.touchy = Clock.now + 650;
  touch.by = own ? "self" : a instanceof Junk ? "wind" : "beast";
  touch.who = own ? null : a;
  const nearer = !a.back && (k.back || r.actors.indexOf(a) > r.actors.indexOf(k));
  if (!runsOff(a, k, d, v, b)) knocks(k, d, a.guilty ? Math.max(v * b[2], 340) : v * b[2], a.guilty);
  touch.who = null;
  S.crush();
  r.burst("dust", 3, (i) => off(r, k, (i - 1) * 16, 3, { vx: (i - 0.6) * 60 * d, vy: -26, s: 0.9, life: 0.5 }));
  if (!alive(a)) return;
  // What falls does not pass somebody who has been in front of it.
  if (nearer && !k.riding && r.actors.indexOf(a) < r.actors.indexOf(k)) k.goesBehind(r, a);
  // It has felt that, too.
  a.learned = !a.guilty || !!a.wants;
  a.sqV = (a.sqV || 0) - 2.6;
  if (!a.wants) {
    if (a.away) a.away.t = 0.3;
    return;
  }
  // Something of it stays with it. That is how one can tell who it was.
  if (!k.riding) {
    a.card = cardFrom(r, k, a.x);
    if (a.card) wornBy(r, a.card, a);
  }
  if (!a.pushing) pullsUp(r, a, d);
}
// What was that? It slows down, and turns round.
function pullsUp(r, w, d) {
  const to = w.x + d * 230;
  if (to < 50 || to > r.U - 50) return;
  w.away = null;
  w.leaving = w.guilty = false;
  slide(r, w, "x", to, 1050, out).then(() => {
    w.d = -d;
    w.flat = 1;
  });
}
// sure: so that it falls over, whatever it is.
function knocks(k, d, v, sure) {
  if (k.struck(d, v) && sure && k.loose && !k.fell) k.tips = d;
}
// What is going to end up on somebody's nose gets in front of them while they are still on their way. Then nothing changes places when it happens.
function ridesOff(a, k) {
  return !k.fell && alive(a) && (k instanceof Letter || k instanceof NovelBook);
}
function comesOver(r, a, k, h) {
  const list = r.actors.slice(r.actors.indexOf(k) + 1, r.actors.indexOf(a)),
    covers = (o) => {
      const [l, , e] = o.size(r);
      return o.x + e * 0.5 > h[0] && o.x - l * 0.5 < h[2];
    };
  if (a.back || list.some(covers) || (k.back && Math.abs(k.x - r.m.x) < k.body()[0] + 44)) return;
  if (k.behind === undefined) k.behind = k.back;
  k.back = false;
  k.goesBefore(r, a);
}
// Some things do not fall. They go along.
function runsOff(a, k, d, v, b) {
  if (k.fell || v < 170 || b[1] < 26 || !(alive(a) || a instanceof Tumbleweed || a instanceof Pony)) return false;
  if (k instanceof Kite && k.cloth > 0.9) {
    k.towed(a, d);
    k.torn = 1;
    k.patch = k.goal.patch = 0;
    k.hurt = true;
  } else if (k instanceof Letter && alive(a)) k.rode({ w: a, dx: 5, up: -38, rot: 5, far: a.wants ? 1e6 : rnd(260, 420) });
  else if (k instanceof NovelBook && alive(a)) {
    k.rode({ w: a, dx: -2, up: -1, rot: 4, far: a.wants ? 1e6 : rnd(240, 380) });
    if (k.page > 0.02) k.lost = true;
  } else return false;
  mishap(k);
  return true;
}
// It goes on by itself now, in that direction, whatever becomes of the scene.
function runsOn(r, a, d) {
  const v = Math.abs(a.going || 0);
  a.guilty = true;
  a.stays = (a.stays || []).concat("alarmed");
  if (a instanceof Critter) {
    a.d = d;
    a.goesOff(d, 240);
    Object.assign(a.away, { v: Math.max(v, 235), t: 1 });
  } else if (a instanceof Thing) a.vx = d * v;
  else a.leave(r, "alarmed");
}
// How long it still has, in milliseconds.
function eta(r, q) {
  const h = q.thing.handle(),
    b = bulkOf(q.who);
  if (!h || !b || q.who.gone) return 0;
  const gap = q.d > 0 ? h[0] - q.who.x - b[0] : q.who.x - b[0] - h[2];
  return (Math.max(0, gap) / Math.max(90, Math.abs(q.who.going || 0))) * 1000;
}

// ---- somebody on its way through ----

// How fast they are in a hurry.
const STRAYS = {
  cat: [430, (r, x, d) => cat(r, x, r.base, { d })],
  pup: [450, (r, x, d) => pup(r, x, r.base, { d })],
  mouse: [380, (r, x, d) => mouse(r, x, r.base, { d })],
  duck: [260, (r, x, d) => beast(r, x, r.base, [46, 14, 46, 66], drawDuck, { d, beak: 0, nod: 0, specs: false, eyes: false })],
  penguin: [330, (r, x, d) => beast(r, x, r.base, [46, 10, 46, 76], drawPenguin, { ice: 0, cold: false, flap: 0, joy: false, d, stride: 20 })],
  visitor: [300, (r, x, d) => beast(r, x, r.base, [34, 10, 34, 60], drawVisitor, { nod: 0, look: 0, joy: false, helmet: false, d })],
  weed: [330, (r, x, d, v) => enter(r, new Tumbleweed(r, x, d, v))],
};
// It comes in on one side and goes out on the other. It has nothing to do with what Tab is doing.
function strays(r, kind, d) {
  const [v, make] = STRAYS[kind],
    w = make(r, kind === "weed" ? (d > 0 ? -18 : r.U + 18) : edgeOf(r, -d), d, v);
  if (w instanceof Critter) {
    w.goesOff(d, v);
    Object.assign(w.away, { v, t: 1 });
  } else w.leave();
  return w;
}

// ---- a finished one of each ----

// For the stage in the menu, and for the tests.
const MADE = {
  flowerpot: (r, x) => Object.assign(new Pot(r, x), { grown: 1, soil: 1, wet: 1 }),
  tower(r, x) {
    const a = new House(r, x);
    a.cards = HOUSE.map(([cx, cy, q]) => ({ x: cx, y: cy, a: q, a0: q, to: [cx, cy, q], p: 1, k: 1 }));
    return Object.assign(a, { flag: 1 });
  },
  novel: (r, x) => new NovelBook(r, x, NOVEL.box, drawNovel, { page: 0.5, back: true }),
  letter: (r, x) => Object.assign(new Letter(r, x), { w: 99, k: 1 }),
  kite: (r, x) => Object.assign(new Kite(r, x), { sticks: 2, cloth: 1, face: 1, tail: 1 }),
  puzzle(r, x) {
    const a = new Jigsaw(r, x);
    a.parts = a.order.map((i) => {
      const [px, py] = spotOf(i);
      return { i, x: px, y: py + 4.5, a: 0, k: 1, flat: 0, p: 1, loose: false, lost: false, to: [px, py + 4.5], low: 4 };
    });
    return a;
  },
  vase: (r, x) => { shelf.thing = Object.assign(new Vase(r, x), { flower: 1 }); return shelf.thing; },
  mirror: (r, x) => { vanity.a = new Mirror(r, x); return vanity.a; },
};
function furnishes(r, kind, x) {
  const a = MADE[kind](r, clamp(x, 40, r.U - 40));
  a.k = 1;
  a.goal.k = 1;
  a.place = a.x - (a.aside || 0);
  if (PLOT[kind] && !ongoing(r)) Object.assign(thread, { kind, step: PLOT[kind].steps.length - 1, thing: a, last: kind, at: Clock.now + 3600000 });
  if (kind === "vase") shelf.until = Clock.now + 3600000;
  enter(r, a);
  return a;
}

// ---- a moment too late ----

// It has been red with anger. That goes away, and it does not turn green on the way.
function cools(r, ms) {
  r.tw("sick", 0, ms).then(() => { r.burnt = false; });
}
// Whatever has fallen over, one after the other, the nearest first.
function* repairsAll(r, more = false) {
  for (let i = 0; i < 5; i++) {
    const b = keepsakes(r).filter((k) => k.broken && !k.hand && !k.loose && !k.gone && !k.riding && canGetAt(r, k)).sort((k, m) => Math.abs(k.x - r.m.x) - Math.abs(m.x - r.m.x))[0];
    if (!b) return;
    if (more || i) {
      // And that one, too? It has not looked that far. A deep breath, and over there.
      const d = wayTo(r, b);
      r.kick({ ear: 6 });
      r.to(pose({ gx: 8 * d, gy: 3, b: 5 * d, oL: 1.3, oR: 1.3, ear: 1.05 }));
      yield r.w8(rnd(420, 640));
      r.to({ gx: 0, gy: 0, b: 0, sy: 1.05, oL: 0, oR: 0, c: 0.4, ear: 0.4 }, 0.5);
      yield r.w8(rnd(380, 560));
      r.to({ sy: 0.95, lx: -4, rx: 4, ear: -0.1 }, 0.5);
      yield r.w8(320);
      if (b.gone || b.hand) continue;
    }
    r.to({ brow: 0.1, b: 0, lx: 0, rx: 0, sy: 1, oL: 1, oR: 1, c: 0.5 });
    yield* repairs(r, b);
    yield r.w8(250);
  }
}

function wayTo(r, a) {
  return Math.sign(a.x - r.m.x) || 1;
}
// There. And what is that running at? No. No, no, no.
function* seesIt(r, q) {
  const s = wayTo(r, q.who),
    o = wayTo(r, q.thing);
  r.kick({ ear: 13, sy: 3.5 });
  r.to(pose({ gx: 8 * s, gy: 2, oL: 1.5, oR: 1.5, ear: 1.3, b: 6 * s, sy: 1.08, brow: -0.4 }), 1.3);
  r.fx("bang", { x: 60, y: 2, vy: -14, s: 1.3, life: 0.6 });
  yield r.w8(150);
  r.to({ gx: 8 * o, b: 9 * o, oL: 1.7, oR: 1.7, brow: -0.9 }, 1.2);
  yield r.w8(110);
}
// On its feet, and there in exactly so many milliseconds. Or a little later: it cannot run faster than its feet can.
const SPRINTS = 0.95; // px in a millisecond
function* hurries(r, x, ms, o = {}) {
  const to = clamp(x, r.lo, r.hi),
    d = Math.sign(to - r.m.x) || 1;
  if (Math.abs(to - r.m.x) < 5) return yield r.w8(Math.max(0, ms));
  ms = Math.max(ms, 30, Math.abs(to - r.m.x) / SPRINTS);
  const v = (Math.abs(to - r.m.x) / ms) * 1000;
  r.hurry = true;
  r.dir = d;
  r.rate = clamp(11 + v / 17, 15, 36);
  r.to(Object.assign({ ga: 1, b: clamp(v * 0.042, 6, 18) * d, gx: 8 * d, gy: 2, sy: 0.95, ear: -0.8 }, o));
  const t = r.tw("x", to, ms, lin);
  for (let left = ms; left > 90; left -= 85) {
    if (v > 170) r.fx("dust", { x: 60 - 24 * d, y: 106, vx: -0.17 * v * d, vy: -20, s: rnd(0.6, 1), life: 0.45 });
    yield r.w8(85);
  }
  yield t;
  r.hurry = false;
  r.to({ ga: 0 });
}
// Off its feet, head first, and down on its belly at x.
function* leapsAt(r, x, ms, s) {
  const x0 = r.m.x,
    x1 = clamp(x, r.lo, r.hi);
  r.to({ ga: 0, sy: 1.24, b: 0, t: 0, lx: 0, rx: 0, gx: 7 * s, gy: -3, oL: 1.75, oR: 1.75, brow: -1, ear: 1.2, ax: -4, ay: -13, ex: 8, ey: -13 }, 1.5);
  S.glide();
  yield r.fn("path", ms, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.spin = 86 * s * ease(clamp(p * 1.25, 0, 1));
    r.m.y = Math.max(0, sink(r.m.spin)) + 44 * 4 * p * (1 - p);
  }, lin);
  r.squeeze = true;
  S.land(0.8);
  r.kick({ sy: -4 });
  dust(r, 4);
  r.to({ sy: 0.98, ax: 0, ay: 0, ex: 0, ey: 0, ear: -0.6, gx: 0, gy: 0 });
  // It slides on for a while. Paper does.
  const x2 = clamp(r.m.x + 46 * s, r.lo, r.hi),
    x3 = r.m.x;
  yield r.fn("path", 380, (p) => {
    r.m.x = mix(x3, x2, p);
    r.m.spin = mix(86, 90, p) * s;
    r.m.y = sink(r.m.spin);
    if (Math.random() < 0.3) r.fx("dust", { x: 60 + rnd(-20, 40) * s, y: 106, vx: 40 * s, vy: -18, s: 0.8, life: 0.45 });
  }, out);
}
// Up again, over its lower edge.
function* getsUp(r, ms = 420) {
  const q = r.m.spin;
  if (Math.abs(q) < 2) return;
  yield r.fn("spin", ms, (p) => {
    r.m.spin = mix(q, 0, p);
    r.m.y = Math.max(0, sink(r.m.spin));
  });
  r.m.spin = 0;
  r.m.y = 0;
  r.kick({ b: Math.sign(q) * 50, sy: -2 });
}
// Whether it is too late: it has happened already, or whoever does that is past the place where one could still have stopped them.
function isLate(q) {
  const f = q.who.fates && q.who.fates.get(q.thing);
  return !!crash || q.who.gone || !!(f && f.done) || (q.who.x - q.thing.x) * q.d > -8;
}
// Waits until it has happened. Not for ever: it might not.
function* happens(r, q, ms = 1500) {
  yield* until(r, () => !!crash || q.who.gone || (q.who.x - q.thing.x) * q.d > 60, ms);
}
// Out of its mouth, or off its head.
function lets(a, u, w) {
  a.riding = null;
  a.touchy = Clock.now + 900;
  a.rot = 0;
  a.tosses(u, w);
}
// Whether whoever has done it is still there.
const stillThere = (w) => !w.gone && !w.away && !w.leaving;
// Not nose to nose. One step back.
function* stepsBack(r, w) {
  const s = wayTo(r, w),
    gap = Math.abs(w.x - r.m.x);
  if (gap > 84) return;
  const to = clamp(w.x - 92 * s, r.lo, r.hi);
  if (Math.abs(to - w.x) > 70) yield* hurries(r, to, 420, { b: 5 * s, gx: 7 * s });
  else slide(r, w, "x", r.m.x + 92 * s, 500);
}

// It stands still. It only does what it always does.
const twistOf = (w) => (w.draw === drawCat ? "cat" : w.draw === drawPup ? "pup" : w.draw === drawDuck ? "duck" : w.draw === drawMouse ? "mouse" : w.draw === drawPenguin ? "penguin" : "dust");
function blames(r, w, a, d, v) {
  if (a.gone || a.fallen) return;
  a.touchy = 0;
  touch.by = w ? "beast" : "self";
  touch.who = w;
  luck.at = Clock.now;
  knocks(a, d, v, true);
  touch.who = null;
  S.crush();
}
const TWISTS = {
  // So glad to see somebody that all of it wags.
  *pup(r, q, w, a, d) {
    // It turns round to whoever has called, with its tail to the thing.
    w.d = -d;
    yield r.w8(420);
    w.glad = 1;
    r.burst("heart", 1, () => off(r, w, 0, 52, { vy: -28, sway: 5, s: 0.8, life: 1.2 }));
    r.to({ oL: 1.2, oR: 1.2, c: 0.5, gx: 7 * wayTo(r, w) });
    for (let i = 0; i < 3; i++) {
      a.nudge(d * (12 + 7 * i));
      yield r.w8(230);
    }
    r.to({ oL: 1.7, oR: 1.7, brow: -0.9, gx: 8 * wayTo(r, a) });
    yield r.w8(260);
    blames(r, w, a, d, 420);
    yield r.w8(200);
    slide(r, w, "glad", 0, 300);
  },
  // It looks at Tab. It looks at the thing. It looks at Tab.
  *cat(r, q, w, a, d) {
    w.d = d;
    w.sees = [r.m.x, r.fl + 40];
    yield r.w8(700);
    r.to({ oL: 0.8, oR: 0.8, c: 0.5, brow: 0.5, gx: 7 * wayTo(r, w) });
    yield* shakesHead(r, 3);
    for (let i = 0; i < 2; i++) {
      yield slide(r, w, "paw", 0.55 + 0.2 * i, 420);
      r.to({ oL: 1.4, oR: 1.4, brow: -0.6, gx: 7 * wayTo(r, a) });
      a.nudge(d * 10);
      yield r.w8(380);
      yield slide(r, w, "paw", 0.2, 260);
      yield r.w8(230);
    }
    r.to({ brow: 0.9, ex: 6, ey: -14 });
    yield r.w8(300);
    slide(r, w, "paw", 1, 160);
    yield r.w8(130);
    blames(r, w, a, d, 340);
    yield r.w8(330);
    slide(r, w, "paw", 0, 300);
    w.joy = true;
    w.sees = null;
  },
  // It only wants to say hello.
  *duck(r, q, w, a, d) {
    w.d = wayTo(r, w) * -1;
    yield r.w8(380);
    for (let i = 0; i < 3; i++) {
      yield* quacks(r, w, 1, { ms: 120 });
      a.nudge(d * (13 + 9 * i));
      r.kick({ ear: 5 });
      r.to({ oL: 1.3 + 0.15 * i, oR: 1.3 + 0.15 * i, c: 0.5, brow: -0.3 * i, gx: 7 * wayTo(r, i % 2 ? w : a) });
      yield r.w8(330);
    }
    blames(r, w, a, d, 340);
    yield r.w8(300);
  },
  // One of these. It is not as if anybody would miss it.
  *mouse(r, q, w, a, d) {
    w.d = d;
    yield r.w8(480);
    yield slide(r, w, "x", w.x + 6 * d, 260);
    r.to({ oL: 1.4, oR: 1.4, c: 0.5, brow: -0.6, gx: 7 * wayTo(r, a), gy: 4 });
    yield r.w8(300);
    slide(r, w, "x", w.x - 30 * d, 330);
    a.nudge(-24 * d);
    yield r.w8(200);
    blames(r, w, a, -d, 330);
    w.d = -d;
    yield r.w8(260);
  },
  // On ice one learns how to stop. Nearly.
  *penguin(r, q, w, a, d) {
    r.to({ oL: 1.5, oR: 1.5, c: 0.5, brow: -0.7, gx: 7 * wayTo(r, w) });
    slide(r, w, "flap", 1, 120);
    yield slide(r, w, "rot", 24 * d, 700, inn);
    slide(r, w, "rot", 84 * d, 260, inn);
    slide(r, w, "x", w.x + 14 * d, 260);
    yield r.w8(200);
    blames(r, w, a, d, 420);
    S.land(0.6);
    yield r.w8(500);
    slide(r, w, "flap", 0, 200);
    slide(r, w, "rot", 0, 420);
    yield r.w8(430);
  },
  // Everybody has stopped. The dust has not.
  *dust(r, q, w, a, d) {
    const s = wayTo(r, a);
    for (let i = 0; i < 5; i++) r.fx("dust", { x: 60 + 40 * s - i * 5 * s, y: 100 - i * 5, vx: -34 * s, vy: -16, s: 1, life: 0.9 });
    r.to({ oL: 0.7, oR: 0.5, c: 0.5, sy: 1.04, gx: 0, ear: 0.4 });
    yield r.w8(420);
    for (const k of [1, 2, 3]) {
      r.to({ b: -5 * k * s, sy: 1 + 0.05 * k, oL: 0.6 - k * 0.18, oR: 0.6 - k * 0.18, ear: 0.3 * k }, 0.8);
      yield r.w8(320);
      // It holds its nose.
      if (k === 2) {
        r.to({ ex: -26, ey: 28, oL: 1.2, oR: 1.2, b: 0, sy: 1 });
        yield r.w8(560);
        r.to({ ex: 0, ey: 0 });
      }
    }
    r.squeeze = true;
    r.to({ b: 25 * s, sy: 0.77, ear: -1 }, 1.6);
    r.kick({ ear: -14 });
    r.burst("gust", 3, (i) => ({ x: 60 + 34 * s, y: 70 + i * 9, vx: 260 * s, vy: 0, s: 0.9, life: 0.4 }));
    yield r.w8(90);
    blames(r, null, a, s, 420);
    yield r.w8(420);
    r.squeeze = false;
    r.to({ b: 0, sy: 1, ear: 0 });
  },
};
// ---- sometimes it is in time ----

// From here on it does not go where it wants to go.
function holdsIt(w) {
  for (const k of ["x", "y"]) claims(w, k);
  w.away = null;
  w.leaving = false;
}
// The other one does not get to that thing any more.
function spares(q) {
  if (q.who.fates) q.who.fates.set(q.thing, { d: q.d, how: "" });
  q.who.learned = true;
  q.who.guilty = false;
}
// Over the thing, right at whoever is coming, and off they roll together. s: the side on which that is.
function* tackles(r, q, s) {
  const a = q.thing,
    w = q.who,
    half = a.body()[0],
    high = (a.handle() || [0, 0, 0, r.base + 60])[3] - r.base,
    b = bulkOf(w) || [24, 40, 1],
    air = 430;
  spares(q);
  yield* hurries(r, a.x - s * (half + 74), Math.max(90, eta(r, q) - air + 60), { oL: 1.5, oR: 1.5, brow: 0.7 });
  const x0 = r.m.x;
  r.to({ sy: 1.24, ga: 0, b: 0, gx: 7 * s, gy: 2, brow: 1, oL: 1.1, oR: 1.1, ear: 1.2, ax: -5, ay: -13, ex: 9, ey: -13 }, 1.5);
  S.glide();
  yield r.fn("path", air, (p) => {
    const x1 = w.gone ? a.x + s * (half + 60) : w.x + s * 4;
    r.m.x = clamp(mix(x0, x1, p), r.lo, r.hi);
    r.m.y = (high + 46) * 4 * p * (1 - p) + 14 * p;
    r.m.spin = 60 * s * p;
  }, lin);
  // Got you.
  S.land(0.9);
  S.crush();
  holdsIt(w);
  w.stays = (w.stays || []).concat("alarmed");
  a.nudge(s * 30);
  r.squeeze = true;
  poof(r, 9, 1);
  const x2 = r.m.x,
    x3 = clamp(x2 + s * 120, r.lo + 20, r.hi - 20),
    wx = w.x,
    wy = w.y,
    round = 360 * s;
  if (w.draw) w.d = -s;
  yield r.fn("path", 720, (p) => {
    r.m.x = mix(x2, x3, p);
    r.m.spin = mix(60 * s, round + 90 * s, p);
    r.m.y = Math.max(0, sink(r.m.spin)) + 12 * Math.abs(Math.sin(p * 9)) * (1 - p);
    w.x = mix(wx, x3 + s * 6, p);
    w.y = r.base + 22 * Math.abs(Math.sin(p * 9 + 1.2)) * (1 - p) + 34 * p;
    w.rot = round * p;
    if (Math.random() < 0.35) r.fx("dust", { x: 60 + rnd(-30, 30), y: 106, vx: 50 * s, vy: -22, s: 0.9, life: 0.45 });
  }, out);
  w.rot = 0;
  r.m.spin = 90 * s;
  // One lies below, and one sits on top.
  yield r.w8(500);
  r.squeeze = false;
  r.to({ oL: 1.2, oR: 1.2, gx: 0, gy: -5, brow: 0, ax: 0, ay: 0, ex: 0, ey: 0, sy: 1 });
  yield r.w8(520);
  if (alive(w)) {
    w.sees = [r.m.x, r.base + 20];
    w.glad = 1;
    w.joy = true;
    r.burst("heart", 2, (i) => off(r, w, -8 + i * 16, 50, { vy: -28, sway: 5, s: 0.8, life: 1.2 }));
    glad(r, { bl: 0.4 });
    yield r.w8(900);
    w.glad = 0;
  } else yield r.w8(300);
  slide(r, w, "y", r.base, 300, inn);
  slide(r, w, "x", clamp(w.x + s * 70, 30, r.U - 30), 320);
  yield r.w8(330);
  yield* getsUp(r);
  w.over = null;
  w.d = s;
  if (alive(w)) w.leave(r);
  else w.gone = w.gone || !(w instanceof Tumbleweed) || (w.leave(r), false);
  r.to({ gx: 8 * wayTo(r, a), gy: 2, oL: 1.4, oR: 1.4, bl: 0, c: 0.5 });
  yield r.w8(500);
  return true;
}
// It holds. And whoever runs against it bounces off.
function* standsFast(r, q, near, b) {
  const w = q.who,
    a = q.thing,
    d = q.d;
  spares(q);
  yield* until(r, () => near() < b[0] + 30 || w.gone, 1500);
  S.land(0.8);
  r.kick({ sy: -5, b: 120 * d });
  a.nudge(d * 26);
  r.burst("spark", 3, () => ({ x: 60 - 30 * d, y: rnd(60, 96), vx: rnd(-90, -10) * d, vy: rnd(-90, 20), s: 1, life: 0.35 }));
  w.away = null;
  w.leaving = false;
  w.vx = 0;
  w.over = { a: w.x, b: w.x - d * 84, up: 34 };
  slide(r, w, "rot", -26 * d, 160).then(() => slide(r, w, "rot", 0, 320));
  const back = clamp(w.x - d * 84, 30, r.U - 30);
  if (w instanceof Critter || w instanceof Thing) yield slide(r, w, "x", back, 420, out);
  else yield r.w8(420);
  yield r.w8(420);
  r.squeeze = false;
  r.to({ oL: 0, oR: 0.95, c: 0.5, gx: -6 * d, gy: 1, brow: 0, sy: 1.02 });
  yield r.w8(520);
  r.to({ oL: 1.3, oR: 1.3, gx: 8 * wayTo(r, a), gy: 3, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0 });
  if (alive(w)) {
    // What was that? It shakes itself, and takes the long way round.
    for (let i = 0; i < 4; i++) {
      w.rot = i % 2 ? 6 : -6;
      yield r.w8(80);
    }
    w.rot = 0;
    w.d = -d;
    w.goesOff(-d, 300);
  } else w.leave(r);
  yield r.w8(400);
  return true;
}
// Its heels go into the floor, and two furrows get longer and longer. And then they stop.
function* holdsOn(r, q, b, gap) {
  const w = q.who,
    a = q.thing,
    d = q.d,
    left = Math.max(20, (a.x - w.x) * d - a.body()[0] - b[0] - 9),
    x0 = w.x;
  spares(q);
  holdsIt(w);
  r.to({ sy: 1.16, b: -14 * d, t: -6 * d, lx: 12 * d, rx: 12 * d, ex: 8, ey: -4, ax: -4, ay: -4, brow: 1, oL: 0.7, oR: 0.7, ear: 0.6, gx: 8 * d, ga: 0 }, 1.3);
  yield r.fn("path", clamp(left * 5.2, 340, 1100), (p) => {
    const e = 1 - (1 - p) ** 2.2;
    w.x = x0 + d * left * e;
    r.m.x = nears(r.m.x, gap(), 22, 0.016);
    r.fx("dust", { x: 60 + 16 * d, y: 108, vx: 70 * d * (1 - p), vy: -20, s: 0.9, life: 0.45 });
  }, lin);
  r.squeeze = true;
  a.nudge(8 * d);
  w.walk = 1;
  yield* tremble(r, 5);
  // A finger's breadth.
  r.squeeze = false;
  r.to({ oL: 1.5, oR: 1.5, brow: -0.4, gx: 8 * d, gy: 2, lx: 0, rx: 0, b: -4 * d, t: 0, sy: 1.03 });
  yield r.w8(700);
  w.sees = [r.m.x, r.fl + 30];
  w.d = -d;
  yield r.w8(500);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, brow: 0.6, oL: 0.9, oR: 0.9, b: 0 });
  yield* shakesHead(r, 2);
  w.flat = 1;
  if (w.goesOff) w.goesOff(-d, 200);
  else w.leave(r);
  yield r.w8(700);
  return true;
}
// Good. That way, please. It goes round it, on its toes.
function* parts(r, q, w, a, d) {
  spares(q);
  const s = wayTo(r, w);
  w.sees = [r.m.x, r.fl + 40];
  r.to({ oL: 1, oR: 1, c: 0.5, gx: 7 * s, brow: 0 });
  yield r.w8(400);
  // With its corner it shows where to go.
  for (let i = 0; i < 4; i++) {
    r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 17 : 6) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? -3 : -12, b: (i % 2 ? 6 : 2) * d }, 1);
    yield r.w8(180);
  }
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  const half = a.body()[0] + 40;
  w.d = d;
  w.over = { a: a.x - d * half, b: a.x + d * half, up: a.body()[1] > 62 ? 0 : a.body()[1] * 1.5 };
  yield slide(r, w, "x", a.x + d * (half + 50), 1500);
  w.d = -d;
  w.glad = 1;
  w.joy = true;
  yield r.w8(500);
  glad(r, { gx: 6 * d, ex: 10, ey: -12 });
  for (let i = 0; i < 4; i++) {
    r.to({ ex: i % 2 ? 12 : -4 });
    yield r.w8(150);
  }
  r.to({ ex: 0, ey: 0 });
  w.d = d;
  w.leave(r);
  yield r.w8(400);
  return true;
}
// It has worked! It has really worked!
const TRIUMPH = {
  *cheers(r) {
    r.to({ oL: 0, oR: 0, c: -1, ear: 1.3, ex: 9, ey: -16, ax: -9, ay: -14, bl: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.jump(230);
      r.burst("bit", 6, () => ({ x: 60 + rnd(-20, 20), y: 40, vx: rnd(-160, 160), vy: rnd(-290, -120), g: 460, vr: rnd(-500, 500), col: pick(CONFETTI), s: rnd(0.9, 1.5), life: rnd(0.8, 1.2) }));
      yield r.w8(400);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
  },
  *cool(r) {
    coolAt = -1e9;
    yield* swagger(r, 1);
  },
  // There, there. Nothing has happened to you.
  *pats(r, a) {
    const s = wayTo(r, a),
      half = a.body()[0];
    yield* hurries(r, a.x - s * (half + 50), clamp(Math.abs(a.x - r.m.x) * 5, 150, 1400), { b: 5 * s, ear: 0.6 });
    glad(r, { gx: 6 * s, bl: 0.5 });
    for (let i = 0; i < 4; i++) {
      r.to({ [s > 0 ? "ex" : "ax"]: (i % 2 ? 17 : 9) * s, [s > 0 ? "ey" : "ay"]: i % 2 ? 16 : 6, b: (i % 2 ? 10 : 6) * s }, 0.7);
      // Very lightly.
      if (i % 2) a.nudge(2 * s);
      yield r.w8(230);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    r.fx("heart", { x: 92, y: 30, vy: -28, sway: 5, s: 0.9, life: 1.3 });
    yield r.w8(700);
    r.to({ bl: 0 });
  },
  // Thank you. Thank you. That was nothing.
  *bows(r) {
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, c: -0.6, sy: 1.08, ear: 0.9 });
    yield r.w8(400);
    for (const q of [1, -1]) {
      r.to({ b: 22 * q, sy: 0.82, oL: 0, oR: 0, ear: -0.3 }, 0.6);
      yield r.w8(520);
      r.to({ b: 0, sy: 1.05, oL: 0.8, oR: 0.8, ear: 0.9 }, 0.7);
      yield r.w8(330);
    }
  },
};
function* triumphs(r, a) {
  const all = Object.keys(TRIUMPH).filter((n) => n !== luck.joy);
  luck.joy = pick(all);
  yield* TRIUMPH[luck.joy](r, a);
  if (a instanceof House || Math.random() < 0.5) know(0.3);
}

// q: who it is, what it is running at, and in which direction. When they are done it has happened. true: it has not.
const SAVES = {
  // With everything it has, and one length short of it.
  *dives(r, q) {
    const a = q.thing,
      s = wayTo(r, a),
      air = 330;
    if (s !== q.d && works()) return yield* tackles(r, q, s);
    yield* hurries(r, a.x - s * 116, Math.max(100, eta(r, q) + 70 - air), { oL: 1.6, oR: 1.6, brow: -0.9 });
    yield* leapsAt(r, a.x - s * 40, clamp(eta(r, q) + 70, 240, 480), s);
    yield* happens(r, q, 700);
    yield r.w8(330);
    r.squeeze = false;
    // It lifts its head. Something falls off it.
    r.to({ oL: 1.1, oR: 1.1, gx: 0, gy: -4 });
    yield r.w8(520);
    r.to({ gy: 5 });
    yield r.w8(420);
    yield* getsUp(r);
  },
  // Nobody gets past here. Eyes shut, and wait.
  *wall(r, q) {
    const a = q.thing,
      w = q.who,
      d = q.d,
      b = bulkOf(w) || [20, 30, 1],
      at = clamp(a.x - d * (a.body()[0] + 34), r.lo, r.hi),
      high = (a.handle() || [0, 0, 0, r.base + 60])[3] - r.fl;
    if ((r.m.x - a.x) * d > 0) {
      // It stands on the wrong side of it. Over it, then.
      r.to({ sy: 0.74, gx: -8 * d });
      yield r.w8(80);
      const x0 = r.m.x;
      r.to({ sy: 1.16, lx: 8, rx: -8, ly: -10, ry: -10 });
      yield r.fn("path", 380, (p) => {
        r.m.x = mix(x0, at, p);
        r.m.y = (high + 44) * 4 * p * (1 - p);
      }, lin);
      r.m.y = 0;
      r.kick({ sy: -4 });
      S.land(0.5);
    } else {
      yield* hurries(r, at, clamp(eta(r, q) - 260, 90, Math.max(90, Math.abs(at - r.m.x) * 2.6)));
      if (isLate(q)) return yield* happens(r, q);
    }
    r.to({ gx: -8 * d, gy: 1, b: 0, sy: 1.08, lx: -14, rx: 14, ly: 0, ry: 0, ax: -12, ay: -8, ex: 12, ey: -8, ear: 1.1, oL: 1.3, oR: 1.3, brow: 0.7 }, 1.3);
    const near = () => (r.m.x - w.x) * d;
    yield* until(r, () => near() < b[0] + 90 || w.gone, 1500);
    // It has been too late for that, and has only seen it go past.
    if (near() < 0 || w.gone) {
      yield* happens(r, q);
      return void r.to({ lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, brow: 0, ear: 0.6 });
    }
    r.squeeze = true;
    if (works()) return yield* standsFast(r, q, near, b);
    const how = alive(w) && b[1] < 26 ? "under" : w.legs && b[1] < 60 && w.draw !== drawRobot && w.draw !== drawPenguin && Math.random() < 0.6 ? "over" : "pushes";
    if (how === "under") {
      // Between its feet. It has made itself so wide.
      w.back = true;
      r.to({ sy: 1.26, lx: -19, rx: 19 }, 1.4);
      yield* happens(r, q);
    } else if (how === "over") {
      // That is a nice hurdle. And a nice place to come down.
      w.over = { a: r.m.x - d * 92, b: a.x + d * 6, up: 128 };
      yield* until(r, () => near() < 0 || w.gone, 900);
      r.to({ sy: 0.8 });
      yield* happens(r, q);
    } else {
      // It holds. The floor does not.
      yield* until(r, () => near() < b[0] + 30 || w.gone, 900);
      w.pushing = true;
      S.land(0.7);
      r.kick({ sy: -4, b: 90 * d });
      r.to({ b: -9 * d, t: 7 * d });
      a.touchy = Clock.now + 100;
      const there = a.x;
      let hit = false;
      let puffs = 0;
      yield* whileMoving(r, (dt) => {
        const x = clamp(w.x + d * (b[0] + 28), r.lo, r.hi);
        r.m.x = nears(r.m.x, x, 26, dt);
        if (!hit && (r.m.x + 30 * d - there) * d > -a.body()[0] && !a.gone) {
          hit = true;
          const f = w.fates && w.fates.get(a);
          if (f) f.done = false;
          runsInto(r, w, a, d, Math.abs(w.going || 200), b);
          if (f) f.done = true;
        }
        if ((puffs -= dt) < 0) {
          puffs = 0.05;
          r.fx("dust", { x: 60 + 26 * d, y: 107, vx: 60 * d, vy: -20, s: 0.9, life: 0.4 });
        }
        return w.gone || (r.m.x - there) * d > 74 || Math.abs(x - w.x) < b[0] + 10;
      }, 1500);
      r.to({ b: 0, t: 0 });
      // The other one has had enough of that, and goes round it.
      w.over = { a: w.x, b: w.x + d * 190, up: 118 };
      w.pushing = false;
      if (w.wants && !w.gone) pullsUp(r, w, d);
    }
    // Is it over? One eye. It has held out.
    yield r.w8(520);
    r.squeeze = false;
    w.back = false;
    r.to({ oL: 0, oR: 0.9, c: 0.5, gx: 6 * d, gy: 1, brow: 0, sy: 1.02 });
    yield r.w8(520);
    r.to({ oL: 1.1, oR: 1.1, gx: 0, lx: 0, rx: 0, ax: 0, ay: 0, ex: -24, ey: 2, ear: 0.8 });
    r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 0.9, life: 0.9 });
    yield r.w8(420);
    glad(r, { ex: 0, ey: 0, sy: 1.06, b: 0 });
    yield r.w8(620);
    // And behind it?
    const s = wayTo(r, a);
    r.to({ oL: 1, oR: 1, c: 0.5, gx: 8 * s, gy: 4 });
    yield r.w8(380);
  },
  // It gets hold of its tail. That is all that it gets hold of.
  *drags(r, q) {
    const a = q.thing,
      w = q.who,
      d = q.d,
      b = bulkOf(w) || [24, 40, 1];
    r.to({ sy: 0.72, gx: -8 * d, b: -7 * d, lx: -7, rx: 7, ear: -0.4, brow: 0.6, oL: 1.2, oR: 1.2 }, 1.3);
    for (let i = 0; i < 60 && (r.m.x - w.x) * d > b[0] + 34 && !w.gone; i++) {
      r.kick({ bum: i % 2 ? 70 : -70 });
      yield r.w8(45);
    }
    r.to({ sy: 1.24, lx: 0, rx: 0, b: 0, gx: 6 * d, gy: -3, ear: 1.1, oL: 1.7, oR: 1.7, brow: -0.8, ax: -4, ay: -12, ex: 8, ey: -12 }, 1.5);
    let t = 0;
    const gap = () => clamp(w.x - d * (b[0] + 44), r.lo, r.hi);
    // Off its feet, and over the floor behind it, from one bump to the next.
    const pace2 = () => mix(4, 26, clamp(t / 7, 0, 1));
    yield* whileMoving(r, (dt) => {
      t += dt * 20;
      r.m.x = nears(r.m.x, gap(), pace2(), dt);
      return t >= 5 || w.gone;
    }, 600);
    if (works()) return yield* holdsOn(r, q, b, gap);
    const pull = r.fn("path", 2600, () => {
      t += 0.32;
      r.m.x = nears(r.m.x, gap(), pace2(), 0.016);
      r.m.spin = nears(r.m.spin, 88 * d, 14, 0.016);
      r.m.y = Math.max(0, sink(r.m.spin)) + 7 * Math.abs(Math.sin(t * 0.7));
      if (Math.random() < 0.35) r.fx("dust", { x: 60 - 30 * d, y: 106, vx: -50 * d, vy: -22, s: 0.9, life: 0.45 });
    }, lin);
    r.squeeze = true;
    const there = a.x;
    yield* until(r, () => pull.done || w.gone || (r.m.x - there) * d > 60 || Math.abs(gap() - (w.x - d * (b[0] + 44))) > 1, 2600);
    // It lets go. It does not stop.
    r.tws.delete("path");
    const x0 = r.m.x,
      x1 = clamp(x0 + 70 * d, r.lo, r.hi);
    r.to({ sy: 1, ax: 0, ay: 0, ex: 0, ey: 0, ear: -0.6 });
    yield r.fn("path", 480, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.spin = mix(88, 90, p) * d;
      r.m.y = Math.max(0, sink(r.m.spin));
    }, out);
    yield r.w8(400);
    r.squeeze = false;
    // A few hairs. That is something.
    r.to({ oL: 0.8, oR: 1.1, gx: 0, gy: -4 });
    r.burst("bit", 3, (i) => ({ x: 60 + 34 * d, y: 90 - i * 4, vx: rnd(-20, 20), vy: -30, g: 60, sway: 6, vr: 60, col: w.draw === drawCat ? "#c98a58" : "#b59a78", s: 0.6, life: 1.1 }));
    yield r.w8(520);
    yield* getsUp(r);
    r.to({ gx: 7 * wayTo(r, a), gy: 4 });
    yield r.w8(200);
  },
  // Stop! And it does stop. Then it is glad to see Tab.
  *stops(r, q) {
    const a = q.thing,
      w = q.who,
      d = q.d,
      b = bulkOf(w) || [24, 40, 1],
      s = wayTo(r, a),
      far = a.body()[0] + 66;
    yield* hurries(r, Math.abs(a.x - r.m.x) > far ? a.x - s * far : r.m.x, clamp(eta(r, q) - 420, 60, 700));
    if (isLate(q)) return yield* happens(r, q);
    // One corner up. Halt.
    r.jump(150);
    r.to({ gx: 8 * wayTo(r, w), gy: 1, b: 0, sy: 1.12, ex: 5, ey: -24, ax: -9, ay: -6, ear: 1.35, oL: 1.5, oR: 1.5, brow: 0.8 }, 1.5);
    r.fx("bang", { x: 60, y: -6, vy: -10, s: 1.5, life: 0.7 });
    const h = a.handle(),
      gap = h ? (d > 0 ? h[0] - w.x - b[0] : w.x - b[0] - h[2]) : 60,
      v = Math.max(120, Math.abs(w.going || 200));
    holdsIt(w);
    if (w.fates) w.fates.set(a, { d, how: "" });
    slide(r, w, "rot", -13 * d, 140).then(() => slide(r, w, "rot", 0, 420));
    const brake = r.fn("brake", clamp((2000 * gap) / v, 220, 900), ((x) => (p) => {
      w.x = mix(x, x + d * Math.max(6, gap - 5), p);
      if (Math.random() < 0.4) r.fx("dust", off(r, w, 16 * d, 3, { vx: 70 * d, vy: -20, s: 1, life: 0.5 }));
    })(w.x), (p) => 1 - (1 - p) * (1 - p));
    yield brake;
    a.nudge(d * 9);
    // Nobody breathes.
    r.to({ gx: 8 * s, gy: 2, oL: 1.7, oR: 1.7, brow: -0.7, ey: -10 }, 0.8);
    yield r.w8(900);
    // It has worked!
    r.to({ sy: 0.86, ex: -24, ey: 2, ax: 0, ay: 0, oL: 0, oR: 0, c: 0.4, brow: -0.2, ear: 0 }, 0.6);
    r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 1, life: 0.9 });
    yield r.w8(620);
    glad(r, { ex: 0, ey: 0, sy: 1.03, gx: 5 * s, ear: 0.8 });
    yield r.w8(520);
    if (works(0.4)) return yield* parts(r, q, w, a, d);
    yield* (TWISTS[twistOf(w)] || TWISTS.dust)(r, q, w, a, d);
  },
  // Too far away. It can only look, and then not even that.
  *covers(r, q) {
    const s = wayTo(r, q.thing),
      left = eta(r, q);
    for (let t = 0, i = 0; t < left - 260; t += 130, i++) {
      r.to({ gx: 8 * s, gy: 1, oL: 1.7, oR: 1.7, brow: -0.9, ear: 1.3, sy: 1.1, ex: i % 2 ? 10 : -8, ey: i % 2 ? -8 : -20, ax: i % 2 ? 8 : -10, ay: i % 2 ? -18 : -6, b: i % 2 ? 5 * s : 9 * s }, 1.2);
      if (i % 3 === 0) r.jump(130);
      yield r.w8(130);
    }
    // It does not want to see that.
    r.squeeze = true;
    r.to({ ax: 22, ay: 44, ex: -18, ey: 56, sy: 0.88, b: -5 * s, ear: 0.4, brow: 0, gx: 0 }, 1.3);
    if (works(0.3)) {
      // It has eyes in its head, after all.
      const h = q.thing.handle(),
        b = bulkOf(q.who);
      if (h && b) {
        const half = (h[2] - h[0]) / 2 + b[0];
        if (q.who.fates) q.who.fates.set(q.thing, { d: q.d, how: "" });
        q.who.over = { a: q.thing.x - q.d * half * 1.6, b: q.thing.x + q.d * half * 1.6, up: (h[3] - r.base) * 1.75 + 8 };
      }
      yield* until(r, () => q.who.gone || (q.who.x - q.thing.x) * q.d > 60, 2000);
      yield r.w8(500);
      r.squeeze = false;
      r.to({ ex: 0, ey: 0, oR: 1.1, oL: 0, c: 0.5, gx: 6 * s, gy: 2 });
      yield r.w8(700);
      r.to({ ax: 0, ay: 0, oL: 1.35, oR: 1.35, sy: 1.02 });
      yield r.w8(500);
      return true;
    }
    yield* happens(r, q);
    r.kick({ sy: -5, b: -60 * s });
    yield r.w8(700);
    // Is it over? One corner down.
    r.squeeze = false;
    r.to({ ex: 0, ey: 0, oR: 1.1, oL: 0, c: 0.5, gx: 6 * s, gy: 2 });
    yield r.w8(650);
    r.to({ ax: 0, ay: 0, oL: 1.2, oR: 1.2, brow: -0.8, sy: 0.94 });
    yield r.w8(400);
  },
};
// ---- and then ----

function paintCard(g) {
  g.path("M-7.6 -13H7.6Q9 -13 9 -11.6V11.6Q9 13 7.6 13H-7.6Q-9 13 -9 11.6V-11.6Q-9 -13 -7.6 -13Z", WH, BLUE, 1.5, 1);
  g.path("M0 -4.6L3.2 0L0 4.6L-3.2 0Z", "#ff8fa8", "", 0, 1);
  g.path("M-6 -10.4H-4.2M6 10.4H4.2", "", "#ff8fa8", 1.4, 0.8);
}
// One of the cards that lie about, picked up from there. null: there is none left.
function cardFrom(r, a, x = r.m.x) {
  if (!(a instanceof House) || !a.fallen) return null;
  const c = a.cards.filter((q) => q.loose !== undefined && !q.out && q.home === undefined).sort((p, q) => Math.abs(a.x + p.x - x) - Math.abs(a.x + q.x - x))[0];
  if (!c) return null;
  c.out = true;
  a.busy = 0.3;
  return put(r, a.x + c.x, a.y + c.y, [16, 16, 16, 16], paintCard, { rot: c.a, soft: false });
}
// It lies on the head of somebody. o: who, or null for Tab.
function wornBy(r, c, o) {
  c.wearer = o || null;
  c.move = (q) => {
    if (o && o.gone) return (q.move = null);
    if (o) {
      const [hx, hy] = headOf(o),
        s = o.f === undefined ? o.d : o.f;
      q.x = o.x + s * hx * o.k;
      q.y = o.y + (hy + 3) * o.k;
      q.rot = nears(q.rot, 84 + (o.lean || 0), 12, 0.016);
    } else {
      // On its hat, if it has one on. When it lies there flat the card does so, too.
      const t = r.tip || [r.m.x, r.fl + 80];
      q.x = r.m.x + bestSeat(r) + r.v.b * 0.9;
      q.y = seatHigh(r) + 1 + Math.min(0, t[1] + 30 - (r.fl + r.m.y - r.y + 78 * r.v.sy));
      q.rot = nears(q.rot, 82 + r.v.b * 0.8, 12, 0.016);
    }
  };
}
const SORRY = {
  // With its corner it shakes at whoever runs off there. That one does not look back.
  *fumes(r, q, a) {
    const s = q.who.gone ? q.d : wayTo(r, q.who);
    r.to({ gx: 8 * s, gy: 0, b: 7 * s, brow: 1, oL: 0.8, oR: 0.8, ear: 0.9, sy: 1.04 }, 0.8);
    r.burnt = true;
    r.tw("sick", 0.6, 500);
    yield r.w8(260);
    for (let i = 0; i < 7; i++) {
      r.to({ ex: (i % 2 ? 14 : 3) * s, ey: i % 2 ? -10 : -20, b: (i % 2 ? 13 : 6) * s }, 1.2);
      if (i % 3 === 1) r.jump(130);
      if (i % 2) r.fx("puff", { x: 60 - 30 * s, y: 34, vx: -46 * s, vy: -20, drag: 1.4, s: 0.9, grow: 0.4, life: 0.7 });
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0, b: 3 * s });
    yield r.w8(420);
    // It turns to what is left.
    const o = wayTo(r, a);
    cools(r, 1000);
    r.to({ gx: 7 * o, gy: 5, b: 6 * o, brow: 0.2, oL: 0.9, oR: 0.9, ear: -0.2, sy: 0.97 }, 0.5);
    yield r.w8(900);
  },
  // It sits down in the middle of it.
  *weeps(r, q, a) {
    const o = wayTo(r, a);
    if (Math.abs(a.x - r.m.x) > 74) yield* walks(r, clamp(a.x - 44 * o, r.lo, r.hi), { v: 60, ear: -0.6, gy: 5, brow: -0.7 });
    r.to({ gx: 5 * o, gy: 6, b: 7 * o, sy: 0.84, lx: -9, rx: 9, ear: -0.9, oL: 1.05, oR: 1.05, brow: -0.9 }, 0.45);
    yield r.w8(900);
    const c = cardFrom(r, a);
    if (c) {
      // This one was on the very top.
      yield arc(r, c, r.m.x + 16 * o, r.fl + 34, 26, 460);
      slide(r, c, "rot", 6 * o, 300);
      r.to({ [o > 0 ? "ex" : "ax"]: o > 0 ? 6 : 10, [o > 0 ? "ey" : "ay"]: 40 }, 0.6);
      yield r.w8(700);
    }
    r.to({ oL: 0, oR: 0, c: 0.5, sy: 0.88 }, 0.4);
    r.tw("weep", 0.8, 500);
    for (let i = 0; i < 6; i++) {
      r.to({ sy: i % 2 ? 0.82 : 0.9 }, 0.8);
      r.kick({ b: i % 2 ? 14 : -14 });
      yield r.w8(i % 2 ? 240 : 150);
    }
    yield r.w8(400);
    // It sniffs. It blows its nose, into the card.
    r.tw("weep", 0, 500);
    if (c) {
      yield arc(r, c, r.m.x + 2 * o, r.fl + 28, 6, 260);
      r.squeeze = true;
      r.kick({ sy: -4, ear: 12 });
      r.burst("puff", 2, (i) => ({ x: 60 + (i ? 16 : -10), y: 84, vx: i ? 40 : -40, vy: 6, s: 0.7, grow: 0.4, life: 0.5 }));
      yield r.w8(420);
      r.squeeze = false;
      // Better. That one was not the best of them anyway.
      r.to({ oL: 0.8, oR: 0.8, gx: 0, gy: 3, sy: 0.9 });
      yield r.w8(420);
      Object.assign(c, { g: 700, vx: 60 * o, vy: 130, vr: 300, low: 2, sides: 180 });
      c.leave(r);
    }
    r.to({ oL: 0.85, oR: 0.85, c: 0.5, ax: 0, ay: 0, ex: 0, ey: 0, sy: 1, lx: 0, rx: 0, b: 0, gy: 2, brow: -0.4, ear: -0.4 }, 0.5);
    yield r.w8(600);
  },
  // After it! As far as the edge of the screen, and not one step further.
  *chases(r, q, a) {
    const d = q.d,
      from = r.m.x,
      end = d > 0 ? r.hi : r.lo;
    r.to({ brow: 1, oL: 0.8, oR: 0.8, gx: 8 * d, sy: 0.86, b: 5 * d });
    yield r.w8(200);
    r.hurry = true;
    r.dir = d;
    r.rate = 30;
    r.to({ ga: 1, b: 16 * d, sy: 0.96, ear: -0.8, gx: 8 * d });
    const way = r.tw("x", clamp(r.m.x + 520 * d, Math.min(end, r.m.x), Math.max(end, r.m.x)), (Math.min(520, Math.abs(end - r.m.x)) / 400) * 1000, lin);
    for (let i = 0; !way.done && i < 40; i++) {
      r.to({ ex: i % 2 ? 12 : 2, ey: i % 2 ? -8 : -20 }, 1.2);
      r.fx("dust", { x: 60 - 24 * d, y: 106, vx: -60 * d, vy: -20, s: rnd(0.6, 1), life: 0.45 });
      yield r.w8(100);
    }
    // Its brakes are not the best.
    r.to({ ga: 0, b: -14 * d, sy: 0.9, ex: 0, ey: 0, [d > 0 ? "rx" : "lx"]: 12 * d });
    dust(r, 4, d);
    yield r.w8(330);
    r.to({ b: 4 * d, lx: 0, rx: 0 });
    for (let i = 0; i < 4; i++) {
      r.to({ ex: (i % 2 ? 13 : 3) * (d > 0 ? 1 : -1), ey: i % 2 ? -9 : -20, sy: 1.06 }, 1.2);
      yield r.w8(140);
    }
    // And out of breath.
    r.hurry = false;
    r.to({ ex: 0, ey: 0, brow: 0, b: 0, gx: 0, gy: 3 });
    for (let i = 0; i < 4; i++) {
      r.to({ sy: i % 2 ? 1.04 : 0.88, oL: 0.6, oR: 0.6, ear: -0.4 }, 0.8);
      if (i % 2) sweat(r, d);
      yield r.w8(230);
    }
    r.to({ sy: 1, oL: 0.8, oR: 0.8 });
    yield* walks(r, clamp(Math.abs(from - a.x) < 200 ? from : a.x - 60 * d, r.lo, r.hi), { v: 74, ear: -0.4, gy: 4 });
    yield r.w8(200);
  },
  // Somebody comes back. With its ears down, and with something in its mouth.
  *sorry(r, q, a) {
    const w = q.who,
      d = q.d,
      o = wayTo(r, a);
    r.to({ gx: 7 * o, gy: 5, b: 7 * o, sy: 0.92, brow: -0.8, ear: -0.7, oL: 0.95, oR: 0.95 }, 0.5);
    yield r.w8(700);
    if (!stillThere(w)) return yield* SORRY.fumes(r, q, a);
    yield* stepsBack(r, w);
    // What has it done?
    w.flat = 1;
    w.d = -wayTo(r, w);
    w.sees = [r.m.x, r.fl + 40];
    yield r.w8(400);
    const c = w.card && !w.card.gone ? w.card : cardFrom(r, a, w.x),
      takes = !c && !!a.riding;
    if (c) {
      // It takes it into its mouth, very carefully.
      c.comesForward(r);
      if (c !== w.card) yield arc(r, c, w.x + w.d * 26, w.y + 20, 8, 260);
      c.move = (n) => {
        const [hx, hy] = headOf(w);
        n.x = nears(n.x, w.x + (w.f === undefined ? w.d : w.f) * (hx + 9), 24, 0.016);
        n.y = nears(n.y, w.y + Math.max(6, hy - 20), 24, 0.016);
        n.rot = nears(n.rot, 14 * w.d, 12, 0.016);
      };
      yield r.w8(300);
    } else if (takes) Object.assign(a.riding, { dx: a instanceof Letter ? 14 : 8, up: a instanceof Letter ? -40 : -20, rot: 7, t: 0, was: [a.x, a.alt, a.rot] });
    const near = w.x;
    // Slowly. One never knows.
    const to = clamp(r.m.x + wayTo(r, w) * 62, 40, r.U - 40);
    w.d = Math.sign(to - w.x) || -d;
    slide(r, w, "x", Math.abs(to - w.x) > 30 ? to : near, 1700);
    r.to({ gx: 8 * wayTo(r, w), gy: 2, b: 0, brow: 0.9, oL: 0.75, oR: 0.75, sy: 1.03, ear: 0.3 }, 0.6);
    yield r.w8(1750);
    w.d = -wayTo(r, w);
    if (w.draw === drawPup) slide(r, w, "low2", 1, 600);
    if (c) {
      c.move = null;
      yield arc(r, c, r.m.x + wayTo(r, w) * 34, r.fl + 3, 8, 360);
      slide(r, c, "rot", 90, 200);
    }
    if (takes && a.riding) {
      // There. It is only a little wet.
      lets(a, 0, 30);
      r.burst("drop", 3, () => off(r, a, rnd(-14, 14), 12, { vx: rnd(-20, 20), vy: -20, g: 400, s: 0.4, life: 0.5 }));
    }
    w.sees = [r.m.x, r.fl + 60];
    yield r.w8(1100);
    // It would so like to stay angry.
    r.to({ gx: 0, gy: -4, brow: 0.5 }, 0.5);
    yield r.w8(600);
    r.to({ gx: 8 * wayTo(r, w), gy: 2, brow: 0, oL: 0.9, oR: 0.9 }, 0.4);
    yield r.w8(600);
    r.to({ sy: 0.96, b: 0 }, 0.4);
    r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 0.9, life: 0.9 });
    yield r.w8(500);
    const s = wayTo(r, w);
    yield* hurries(r, w.x - 46 * s, 420, { b: 4 * s });
    glad(r, { b: 14 * s, gx: 5 * s, [s > 0 ? "ex" : "ax"]: 12 * s, [s > 0 ? "ey" : "ay"]: 26, bl: 0.4 });
    w.flat = 0;
    w.glad = 1;
    w.joy = true;
    for (let i = 0; i < 4; i++) {
      r.to({ [s > 0 ? "ex" : "ax"]: (i % 2 ? 16 : 9) * s }, 0.8);
      if (i === 1) r.fx("heart", off(r, w, 0, 54, { vy: -28, sway: 5, s: 0.9, life: 1.3 }));
      yield r.w8(230);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, bl: 0 });
    slide(r, w, "low2", 0, 260);
    yield r.w8(300);
    w.d = d;
    w.leave(r);
    if (c) {
      c.home = true;
      c.leave(r);
    }
    yield r.w8(400);
  },
  // Two have come away, and one still stands. Do not breathe.
  *last(r, q, a) {
    const o = wayTo(r, a),
      c = cardFrom(r, a);
    if (!c) return yield* SORRY.fumes(r, q, a);
    // It spins on its corner like a coin, and stays there.
    const x = clamp(a.x - 10 * o, 20, r.U - 20);
    c.comesForward(r);
    arc(r, c, x, r.base + 14, 46, 420);
    yield slide(r, c, "rot", 360, 420, lin);
    c.rot = 0;
    r.to({ gx: 7 * o, gy: 5, b: 8 * o, oL: 1.5, oR: 1.5, brow: -0.6, ear: 0.9, sy: 0.95 }, 0.8);
    for (let i = 0; i < 8; i++) {
      c.rot = 9 * Math.cos(i * 1.4) * (1 - i / 9);
      yield slide(r, c, "kx", i % 2 ? 0.35 + i * 0.08 : 1, 130);
    }
    c.rot = 0;
    slide(r, c, "kx", 1, 160);
    yield r.w8(700);
    // One. One is a beginning.
    r.to({ oL: 1.2, oR: 1.2, brow: 0, ear: 1.1, gy: 3 }, 0.6);
    yield r.w8(600);
    glad(r, { bl: 0.4 });
    yield r.w8(500);
    // And a sigh of relief.
    r.to({ sy: 1.12, oL: 0, oR: 0, c: 0.4, bl: 0, b: 2 * o }, 0.5);
    yield r.w8(430);
    r.to({ sy: 0.9, b: 9 * o }, 0.7);
    r.burst("gust", 2, (i) => ({ x: 60 + 34 * o, y: 82 + i * 7, vx: 150 * o, vy: 6, s: 0.7, life: 0.45 }));
    yield r.w8(160);
    slide(r, c, "rot", 90 * o, 420, inn);
    slide(r, c, "x", c.x + 13 * o, 420, inn);
    yield slide(r, c, "y", r.base + 2, 420, inn);
    S.step(1);
    r.to({ oL: 1.5, oR: 1.5, c: 0.5, gx: 7 * o, gy: 5 });
    yield r.w8(800);
    // Of course.
    r.to({ oL: 0.45, oR: 0.45, c: 0.6, gx: 0, gy: 0, b: 0, ear: -0.6, sy: 0.95 }, 0.4);
    yield r.w8(1100);
    c.leave(r);
  },
  // It has one of them on its head, and does not know that.
  *hat(r, q, a) {
    const w = q.who,
      c = w.card && !w.card.gone ? w.card : cardFrom(r, a, w.x),
      worn = a.riding && a.riding.w === w;
    if ((!c && !worn) || !stillThere(w)) return yield* SORRY.weeps(r, q, a);
    if (c) {
      c.comesForward(r);
      if (c !== w.card) wornBy(r, c, w);
    }
    yield* stepsBack(r, w);
    w.flat = 0;
    w.d = -wayTo(r, w);
    w.sees = [r.m.x, r.fl + 50];
    r.to({ gx: 8 * wayTo(r, w), gy: 1, brow: 1, oL: 0.8, oR: 0.8, sy: 1.05, b: 6 * wayTo(r, w) });
    yield r.w8(700);
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 12 : 3, ey: i % 2 ? -9 : -20 }, 1.2);
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0 });
    // What does it have there?
    yield r.w8(400);
    r.to({ brow: 0, oL: 1.3, oR: 1.3, gy: -2, b: 0 }, 0.7);
    w.d = q.d;
    yield r.w8(420);
    w.d = -wayTo(r, w);
    yield r.w8(520);
    // No. It is angry. It is very angry.
    r.to({ oL: 0.5, oR: 0.5, brow: 0.6, gx: 0, sy: 0.92 }, 0.7);
    for (let i = 0; i < 5; i++) {
      r.kick({ sy: i % 2 ? 1.4 : -1.4, b: i % 2 ? 24 : -24 });
      yield r.w8(110);
    }
    glad(r, { ear: 1, sy: 1.04 });
    for (let i = 0; i < 7; i++) {
      r.kick({ b: i % 2 ? 80 : -80 });
      laughs(r);
      yield r.w8(120);
    }
    yield r.w8(200);
    if (worn && a.riding) {
      // Very funny. And now it would like to have that back.
      const s = wayTo(r, w);
      r.to({ oL: 0.9, oR: 0.9, c: 0.5, gx: 7 * s, gy: 1 });
      yield* hurries(r, w.x - 56 * s, clamp(Math.abs(w.x - r.m.x) * 4, 200, 1800), { b: 5 * s, ear: 0.6 });
      r.to({ [s > 0 ? "ex" : "ax"]: 16 * s, [s > 0 ? "ey" : "ay"]: 6, b: 11 * s, sy: 1.05 });
      yield r.w8(300);
      lets(a, -60 * s, 130);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1 });
      yield r.w8(500);
    }
    w.d = q.d;
    w.leave(r);
    yield r.w8(700);
    r.to({ oL: 0.9, oR: 0.9, c: 0.5, gx: 5 * wayTo(r, a), gy: 4 });
  },
};
// What suits what has happened. Never the same twice in a row.
function sorrows(r, q, a) {
  const w = q.who,
    list = [];
  const add = (n, k) => { for (let i = 0; i < k; i++) if (n !== luck.sorry) list.push(n); };
  add("fumes", 2);
  if (!isLazy() && !w.gone) add("chases", isCurious() ? 2 : 1);
  add("weeps", isClumsy() ? 2 : 1);
  // Only where it does not have to leave the screen to stop.
  const room = q.d > 0 ? r.U - a.x : a.x;
  if (alive(w) && room > 340 && (w.draw === drawPup || w.draw === drawCat)) add("sorry", 3);
  if (a instanceof House) {
    add("last", 2);
    if (alive(w) && room > 340 && w.draw !== drawPenguin) add("hat", 2);
  }
  luck.sorry = SORRY[luck.then] ? luck.then : pick(list);
  luck.then = "";
  return luck.sorry;
}
// How it tries to prevent it: what can be done in that time, from there.
function tries(r, q) {
  const left = eta(r, q) - 260,
    way = Math.abs(q.thing.x - r.m.x),
    behind = (r.m.x - q.thing.x) * q.d < 0, // on the side where the other one comes from
    met = behind && (r.m.x - q.who.x) * q.d > 40, // it has yet to pass Tab
    list = [];
  const add = (n, k) => { for (let i = 0; i < k; i++) if (n !== luck.save) list.push(n); };
  const can = {
    dives: way > 134 && way < 134 + left * 0.52,
    wall: way < 60 + left * 0.4,
    drags: met && way > 90 && alive(q.who),
    stops: alive(q.who) && way < 90 + left * 0.46 && left > 330,
    covers: true,
  };
  if (r.win) return "covers";
  if (SAVES[told.force]) {
    const n = told.force;
    told.force = "";
    return n;
  }
  if (can.dives) add("dives", 3);
  if (can.wall) add("wall", 2);
  if (can.drags) add("drags", 3);
  if (can.stops) add("stops", 3);
  if (!list.length || way > 420) add("covers", 1);
  return list.length ? pick(list) : "covers";
}
CLIPS.alarmed = function* (r) {
  const q = danger;
  danger = null;
  if (!q || q.who.gone || q.thing.gone || q.thing.fallen) return;
  if (Math.abs(r.m.y) > 1) r.tw("y", 0, 120);
  crash = null;
  touch.care = q.thing;
  // Down there. From here nothing can be done.
  const how = (luck.save = tries(r, q));
  const then = r.win ? "fumes" : sorrows(r, q, q.thing);
  q.who.wants = then === "sorry" || then === "hat";
  yield* seesIt(r, q);
  const saved = yield* SAVES[how](r, q),
    a = (crash && crash.a) || q.thing;
  r.squeeze = false;
  if (!crash || a.gone) {
    r.to({ brow: 0, b: 0, t: 0, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0 });
    if (r.win) yield* TRIUMPH.cheers(r);
    else if (!a.gone) yield* triumphs(r, a);
    r.to({ gx: 0, gy: 0, brow: 0 });
    rest(r);
    return yield r.w8(300);
  }
  if (saved) crash.t = Clock.now;
  crash = null;
  // A thing that is still on its way comes to rest first.
  yield* until(r, () => (!a.riding || q.who.wants) && !a.loose, 2500);
  if (r.win) {
    yield* SORRY.fumes(r, q, a);
    yield CLIPS.hopdown(r);
    yield r.w8(250);
  } else yield* SORRY[then](r, q, a);
  // Nobody runs off with anything any more.
  for (const k of keepsakes(r)) if (k.riding) lets(k, 0, 40);
  yield* until(r, () => !keepsakes(r).some((k) => k.loose), 1500);
  yield* repairsAll(r);
  crash = null;
  r.to({ gx: 0, gy: 0, brow: 0 });
  rest(r);
  yield r.w8(300);
};

// ---- in the middle of a game ----

// The paper ball has hit something. That is not how one plays this.
CLIPS.foul = function* (r) {
  const c = crash;
  crash = null;
  if (!c || c.a.gone) return;
  const a = c.a,
    s = wayTo(r, a),
    own = c.by === "self";
  ball.want = null;
  ball.v = 0;
  if (!own) game.fouls++;
  r.kick({ ear: 13, sy: 3 });
  r.to(pose({ gx: 8 * s, gy: 3, oL: 1.6, oR: 1.6, ear: 1.25, b: 6 * s, sy: 1.06, brow: -0.7 }), 1.3);
  r.fx("bang", { x: 60, y: 2, vy: -14, s: 1.3, life: 0.6 });
  yield r.w8(620);
  if (own) {
    // It has thrown that one itself. There is only one who can be blamed for that.
    r.to({ oL: 1.5, oR: 1.5, gx: 0, gy: 0, b: 0, sy: 0.94, ear: -0.4 }, 0.8);
    yield r.w8(520);
    r.to({ gx: 7 });
    yield r.w8(260);
    r.to({ gx: -7 });
    yield r.w8(300);
    const b = Math.sign(ball.x - r.m.x) || 1;
    r.to({ gx: 8 * b, gy: clamp((60 - (ball.y - r.fl)) / 14, -6, 6), brow: 1, oL: 0.8, oR: 0.8, ear: 1.1, b: 7 * b });
    yield r.w8(300);
    for (let i = 0; i < 6; i++) {
      r.to({ [b > 0 ? "ex" : "ax"]: (i % 2 ? 17 : 6) * b, [b > 0 ? "ey" : "ay"]: i % 2 ? 2 : -9 }, 1.2);
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(300);
    // Do not look at me like that.
    r.to({ gx: 0, gy: -4, brow: 0, bl: 0.7, oL: 1, oR: 1 });
    yield r.w8(600);
    r.to({ bl: 0 });
  } else {
    // You!
    r.burnt = true;
    r.tw("sick", 0.35 + 0.15 * Math.min(3, game.fouls), 420);
    r.to({ gx: 0, gy: -5, brow: 1, oL: 0.8, oR: 0.8, ear: 1, b: 0, sy: 0.92 }, 0.9);
    yield r.w8(360);
    for (let i = 0; i < 4; i++) {
      r.to(i % 2 ? { ry: -12, rx: 3, t: -4 } : { ly: -12, lx: -3, t: 4 }, 1.1);
      yield r.w8(110);
      r.to({ lx: 0, ly: 0, rx: 0, ry: 0, t: 0 }, 1.2);
      r.kick({ sy: -1.6, ear: 4 });
      yield r.w8(70);
      S.land(0.3);
    }
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 10 : -6, ey: i % 2 ? -5 : -14, b: i % 2 ? 3 : -3 }, 1.2);
      yield r.w8(110);
    }
    r.to({ ex: 0, ey: 0, b: 0 });
    cools(r, 900);
    yield r.w8(300);
  }
  r.to({ brow: 0.3, oL: 0.9, oR: 0.9 });
  yield* repairsAll(r);
  crash = null;
  if (own || !ball.on) {
    rest(r);
    return yield r.w8(250);
  }
  if (game.fouls >= 3) {
    // That is enough for today. The ball stays with the referee.
    r.to({ brow: 0.9, oL: 0.7, oR: 0.7, gx: 0, gy: -4 });
    yield r.w8(500);
    yield* shakesHead(r, 3);
    yield* confiscates(r);
    return;
  }
  const left = keepsakes(r).filter((k) => !k.on && !k.fallen && !k.gone && !k.leaving);
  if (game.fouls === 2 && left.length) {
    // Somebody has to stand in goal, then.
    game.keeper = left.sort((k, m) => Math.abs(k.x - a.x) - Math.abs(m.x - a.x))[0];
    const k = game.keeper,
      q = ball.x < k.x ? -1 : 1;
    yield* hurries(r, k.x + q * (k.body()[0] + 40), clamp(Math.abs(k.x - r.m.x) * 5, 200, 1500), { ear: 0.6, brow: 0.6 });
    r.to({ gx: 7 * q, gy: 0, brow: 0.7, sy: 0.86, lx: -11, rx: 11, ax: -10, ay: 5, ex: 10, ey: 5, ear: 0.8 });
    for (let i = 0; i < 4; i++) {
      r.kick({ bum: i % 2 ? 80 : -80 });
      yield r.w8(120);
    }
    yield r.w8(300);
  } else if (left.length) {
    // Not in that direction. Is that understood?
    const o = wayTo(r, left[0]);
    r.to({ gx: 7 * o, gy: 2, [o > 0 ? "ex" : "ax"]: 16 * o, [o > 0 ? "ey" : "ay"]: 4, b: 8 * o, brow: 0.5 });
    yield r.w8(650);
    r.to({ gx: 0, gy: -4, ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield* shakesHead(r, 3);
  }
  rest(r);
  yield r.w8(200);
};
// Goes and gets it, and puts it where nobody finds it.
function* confiscates(r) {
  ball.mine = false;
  for (let i = 0; i < 60 && ball.on && !ball.quiet(); i++) {
    faceBall(r, { brow: 0.6 });
    yield r.w8(60);
  }
  if (!ball.on) return;
  if (ball.win === r.win) {
    const s = Math.sign(ball.x - r.m.x) || 1;
    yield* hurries(r, ball.x - 34 * s, clamp(Math.abs(ball.x - r.m.x) * 6, 260, 2200), { ear: 0.4, brow: 0.7, b: 5 * s });
    r.to({ b: 15 * s, sy: 0.86, gy: 6 });
    yield r.w8(240);
    ball.tab = [20 * s, 44];
    r.to({ b: 0, sy: 1, gy: 0 });
    yield r.w8(420);
    // Behind its back, and turned round once.
    r.to({ gx: 0, gy: -4, brow: 0.7, oL: 0.8, oR: 0.8 });
    yield r.w8(600);
    yield turn(r, 1, 300);
    // Nobody has to see where that is.
    ball.back = true;
    ball.tab = [0, 34];
    r.to({ sy: 0.9, ex: -6, ey: 12, ax: 6, ay: 8 });
    yield r.w8(260);
    ball.stop(r);
    S.fold();
    r.to({ sy: 1.04, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(340);
    yield turn(r, 2, 300);
    r.m.turn = 0;
  } else ball.stop(r);
  r.to({ gx: 0, gy: -4, oL: 0.6, oR: 0.6, brow: 0.5, sy: 1.05, b: 0 });
  yield r.w8(900);
  game.fouls = 0;
  game.keeper = null;
  rest(r);
  yield r.w8(250);
}
// Whether there is a goal, and somebody who stands in it. Where that is: beside it, towards the ball.
function goalie() {
  const k = game.keeper;
  if (!k || k.gone || k.fallen || k.leaving || k.folds) return (game.keeper = null);
  return k;
}
function inGoal(r, k) {
  return clamp(k.x + (ball.x < k.x ? -1 : 1) * (k.body()[0] + 40), r.lo, r.hi);
}
// When, in seconds, and how high the ball comes past that place. null: it does not.
function passes(r, x) {
  let { x: bx, y, vx, vy } = ball,
    t = 0;
  while (t < 1.6) {
    const was = bx;
    vy -= ball.pull() * 0.016;
    bx += vx * 0.016;
    y += vy * 0.016;
    if (y < r.base + ball.r && vy < 0) {
      y = r.base + ball.r;
      vy *= -0.58;
    }
    t += 0.016;
    if ((was - x) * (bx - x) <= 0 && was !== bx) return [t, y - r.fl];
  }
  return null;
}
// It flies, like all the great ones. Most of the time it is there.
function* keepsGoal(r, k) {
  const at = inGoal(r, k),
    q = passes(r, at),
    d = Math.sign(ball.vx) || 1;
  if (!q || q[1] > 250 || (k.x - ball.x) * d < 0) return false;
  ball.want = null;
  ball.v = 0;
  const [t, y] = q,
    ms = Math.max(90, t * 1000),
    good = Math.random() < (isClumsy() ? 0.5 : 0.72),
    up = Math.max(0, y - 46);
  if (ms > 420) yield r.w8(ms - 420);
  const go = Math.min(ms, 420),
    x0 = r.m.x;
  r.to({ sy: 1.2, ga: 0, lx: 0, rx: 0, ax: -8, ay: -12, ex: 9, ey: -12, ear: 1.2, oL: 1.5, oR: 1.5, brow: 0.4, gx: -7 * d }, 1.4);
  S.glide();
  yield r.fn("path", go, (p) => {
    r.m.x = mix(x0, at + (good ? 0 : -34 * d), p);
    r.m.y = (up + (good ? 0 : 26)) * Math.sin((p * Math.PI) / 2);
    r.m.spin = -34 * d * Math.sin(p * Math.PI);
  }, lin);
  if (good && free()) {
    ball.tab = [0, 52];
    S.land(0.6);
    r.kick({ sy: -3, b: 50 * d });
  }
  const y0 = r.m.y,
    s0 = r.m.spin;
  yield r.fn("path", 110 + Math.sqrt((2 * y0) / G) * 1000, (p) => {
    r.m.y = y0 * (1 - p * p);
    r.m.spin = s0 * (1 - p);
  }, lin);
  r.m.y = r.m.spin = 0;
  r.kick({ sy: -4 });
  dust(r, 3);
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1 });
  if (good && ball.tab) {
    glad(r, { ear: 1.2 });
    r.jump(210);
    yield r.w8(520);
    r.to({ gx: 0, gy: -4, oL: 0.6, oR: 0.6, c: -0.5, sy: 1.08 });
    yield r.w8(520);
  } else {
    r.to({ gx: 8 * d, gy: 3, oL: 1.5, oR: 1.5, brow: -0.6 });
    yield r.w8(400);
  }
  return true;
}
// In its hand is a paper clip that goes wherever it likes. Tab has only had eyes for that.
CLIPS.despairs = function* (r) {
  const c = crash;
  crash = null;
  toy.want = null;
  toy.busy = true;
  if (toy.held) toy.lose(r);
  if (!c || c.a.gone) return;
  const a = c.a,
    s = wayTo(r, a),
    t = toy.cx > r.m.x ? 1 : -1;
  if (r.m.y > 4) yield CLIPS.fall(r);
  // Something has made a noise. It does not dare to look.
  r.to(pose({ oL: 1.7, oR: 1.7, gx: 0, gy: 0, sy: 0.93, ear: -0.3, brow: -0.6 }), 1.2);
  yield r.w8(700);
  r.to({ gx: 8 * s, gy: 4 }, 0.35);
  yield r.w8(620);
  // Both corners to its head. What have I done.
  r.to({ b: 7 * s, ax: 12, ay: 8, ex: -8, ey: 14, sy: 1.12, oL: 1.8, oR: 1.8, brow: -1, ear: 0.7 }, 1);
  for (let i = 0; i < 6; i++) {
    r.kick({ b: i % 2 ? 40 : -40, t: i % 2 ? 14 : -14 });
    yield r.w8(110);
  }
  // Its knees, if it had some.
  r.to({ sy: 0.68, lx: -13, rx: 13, b: 11 * s, ax: 0, ay: 0, ex: 0, ey: 0, ear: -1, oL: 0, oR: 0, c: 0.5, gx: 4 * s, gy: 5 }, 0.9);
  r.kick({ sy: -3 });
  S.land(0.4);
  r.tw("weep", 1, 420);
  for (let i = 0; i < 7; i++) {
    // It beats the floor with its corner.
    r.to({ [s > 0 ? "ex" : "ax"]: i % 2 ? 12 * s : 6 * s, [s > 0 ? "ey" : "ay"]: i % 2 ? 44 : 20, sy: i % 2 ? 0.64 : 0.72 }, 1.1);
    if (i % 2) {
      S.pat();
      r.burst("dust", 1, () => ({ x: 60 + 34 * s, y: 106, vx: 30 * s, vy: -18, s: 0.7, life: 0.4 }));
      a.nudge(5 * s);
    }
    yield r.w8(190);
  }
  r.tw("weep", 0, 700);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, sy: 0.84, oL: 0.8, oR: 0.8, brow: -0.7 }, 0.5);
  yield r.w8(600);
  // The clip still swings there, as if nothing had happened.
  r.to({ gx: 8 * t, gy: clamp((60 - (toy.cy - r.fl)) / 14, -7, 5), brow: 1, oL: 0.7, oR: 0.7, sy: 0.97, lx: 0, rx: 0, b: 3 * t }, 0.7);
  yield r.w8(750);
  r.to({ gx: -7 * t, gy: -3, b: -6 * t, ear: 0.3 });
  yield r.w8(520);
  if (!a.gone && a.broken) {
    r.to({ brow: 0, oL: 0.95, oR: 0.95, b: 0 });
    yield* repairs(r, a);
  }
  if (toy.on) {
    // No. Not again. It does not even look at it.
    r.to(pose({ gx: 0, gy: 2, oL: 0.6, oR: 0.6, brow: 0.3 }));
    yield r.w8(700);
    r.to({ gx: 7 * (toy.cx > r.m.x ? 1 : -1), oL: 0.9, oR: 0.5 });
    yield r.w8(480);
    r.to({ gx: 0, oL: 0, oR: 0, brow: 0.4 });
    yield r.w8(420);
    // Well.
    for (let i = 0; i < 4; i++) {
      r.kick({ bum: i % 2 ? 90 : -90 });
      yield r.w8(100);
    }
  }
  toy.busy = false;
};
// It comes down with a bump, and next to it stands something. how hard: its speed.
function thuds(r, v) {
  if (r.win || v < 170) return;
  for (const a of keepsakes(r)) {
    if (a.on || a.hand || a.fallen || a.fell || Clock.now < a.touchy || !a.handle()) continue;
    const far = Math.abs(a.x - r.m.x) - a.body()[0],
      d = Math.sign(a.x - r.m.x) || pick([-1, 1]);
    if (far > 46) continue;
    touch.by = "clip";
    luck.at = Clock.now;
    // Beside it the floor shakes. On top of it there is nothing left to shake.
    if (!fated("clears") && (a instanceof House ? v > 200 || far < 10 : far < 14 && v > 230)) {
      a.touchy = Clock.now + 900;
      knocks(a, d, 420, true);
      return;
    }
    a.nudge(d * clamp(v * 0.09, 14, 46));
  }
}

// ---- the weather, and other forces ----

// It is so busy with itself that it does not see what stands in its way. how: how likely that is.
function looksAway(r, how) {
  if (!r.win && r.fl === r.base && Math.random() < how && (luck.force ? luck.force === "hits" : Clock.now - luck.at > 60000)) r.skids = { x: r.m.x, by: "self" };
}

// d: where it blows to. hard: 0 to 1. Everything that is made of paper would like to come along.
function blows(r, d, hard) {
  for (const a of keepsakes(r)) {
    if (a.hand || a.fallen || a.fell || a.riding || !a.handle()) continue;
    if (hard < 0.9 || Clock.now < a.touchy) {
      a.nudge(d * (10 + 34 * hard));
      continue;
    }
    a.touchy = Clock.now + 1500;
    touch.by = "wind";
    luck.at = Clock.now;
    if (a instanceof Mirror || a instanceof Pot) a.nudge(d * 60);
    else knocks(a, d, a instanceof Letter ? 620 : 520, a instanceof Vase || a instanceof Letter);
  }
}
// Something has gone off up there. far: whether that was the last of them.
function shocks(r, last) {
  for (const a of keepsakes(r)) {
    if (a.hand || a.fallen || !a.handle()) continue;
    const d = pick([-1, 1]);
    if (last && a instanceof House && !lucky()) {
      touch.by = "wind";
      luck.at = Clock.now;
      a.crashes(d, 0, 0);
    } else a.nudge(d * rnd(18, 34));
  }
}

// ---- visitors ----

// Who comes to have a look at its things, and what becomes of that. Never the same one twice in a row.
const quietly = (r, k, x, d, more) => beast(r, x, r.base, [46, 14, 46, 66], drawDuck, Object.assign({ d, k, beak: 0, nod: 0, specs: false, eyes: false, flees: 120 }, more));
// Down it goes, out of the hands of somebody. As blames(), but only if nothing has come between.
function* andDown(r, w, a, d, v = 360) {
  if (a.gone || a.hand || a.fallen || a.fell) return false;
  blames(r, w, a, d, v);
  yield* until(r, () => !a.loose, 1500);
  crash = null;
  return true;
}
// What suits what is broken now. who: whoever it was, or null.
function* mourns(r, w, a, d) {
  const q = { who: w || { gone: true, x: a.x + 900 * d }, thing: a, d },
    how = isLazy() ? pick(["weeps", "fumes"]) : pick(["fumes", "weeps", a instanceof House ? "last" : "fumes"]);
  yield* SORRY[how](r, q, a);
  yield* repairsAll(r);
  crash = null;
}
const VISITS = {
  // A cat. It sits down beside it, and looks at Tab. Everybody knows what comes now.
  pushy: {
    likes: (a) => !(a instanceof Kite) && !(a instanceof Mirror),
    *go(r, a) {
      const t = a.x > r.U - 150 ? -1 : a.x < 150 ? 1 : wayTo(r, a),
        half = a.body()[0],
        w = cat(r, edgeOf(r, t), r.base, { d: -t, legs: 230, paw: 0 }),
        x = a.x + t * (half + 27);
      r.to({ gx: 8 * t, oL: 1.1, oR: 1.1, ear: 0.9 });
      const comes = slide(r, w, "x", x, 1200);
      yield r.w8(900);
      // A visit! It waves.
      glad(r, { gx: 6 * t, ex: 10, ey: -12, ear: 1.1 });
      for (let i = 0; i < 4; i++) {
        r.to({ ex: i % 2 ? 12 : -4, b: (i % 2 ? 5 : 1) * t });
        yield r.w8(150);
      }
      r.to({ ex: 0, ey: 0, b: 0 });
      yield comes;
      w.d = -t;
      w.sees = [r.m.x, r.fl + 40];
      open(r, { gx: 7 * t, gy: 2 });
      yield r.w8(1100);
      // It looks at the thing. It looks at Tab. It looks at the thing.
      w.sees = [a.x, r.base + 30];
      yield r.w8(600);
      r.to({ gx: 7 * t, gy: 4, oL: 1.25, oR: 1.25, brow: -0.4, ear: 0.6 });
      yield r.w8(350);
      for (let i = 0; i < 3; i++) {
        w.sees = [r.m.x, r.fl + 40];
        yield slide(r, w, "paw", 0.5 + i * 0.12, 520);
        // A finger's breadth.
        a.nudge(-t * (9 + 3 * i));
        a.wants({ x: a.x - t * 5 });
        S.step(1);
        yield r.w8(240);
        // Tab comes nearer, and it has done nothing. It has never seen this thing before.
        const near = a.x - t * (half + 58);
        r.to({ brow: 0.5 + 0.2 * i, oL: 0.85, oR: 0.85, gx: 8 * t, gy: 1 });
        slide(r, w, "paw", 0.25, 200);
        w.sees = [w.x + 300 * t, r.base + 160];
        if (Math.abs(near - r.m.x) > 30) yield go(r, mix(r.m.x, near, 0.55), { v: 74, rate: 10, brow: 0.6, oL: 0.8, oR: 0.8, gx: 8 * t });
        else yield r.w8(500);
        yield* shakesHead(r, 2);
        r.to({ gx: 8 * t, brow: 0.6 });
        yield r.w8(420);
      }
      // One last look, right into its eyes.
      w.sees = [r.m.x, r.fl + 44];
      yield slide(r, w, "paw", 0.8, 420);
      r.to({ sy: 0.76, oL: 1.4, oR: 1.4, brow: -0.6, gx: 8 * t });
      yield r.w8(520);
      w.wide = true;
      slide(r, w, "paw", 1, 110);
      yield r.w8(80);
      const saves = works(0.55);
      if (saves) {
        // Got it! With both corners, at the last moment.
        a.nudge(-t * 80);
        yield* hurries(r, a.x - t * (half + 30), 130);
        r.to({ b: 15 * t, [t > 0 ? "ex" : "ax"]: 14 * t, [t > 0 ? "ey" : "ay"]: 10, oL: 1.7, oR: 1.7, sy: 1.06 }, 1.6);
        yield r.w8(700);
        glad(r, { b: 4 * t, ex: 0, ey: 0, ax: 0, ay: 0, ear: 1.1, sy: 1.08 });
        slide(r, w, "paw", 0, 300);
        yield r.w8(900);
        // It gets up, bored. And its tail comes last.
        w.wide = false;
        w.d = t;
        w.sees = null;
        yield r.w8(420);
        if (!works(0.6)) yield* andDown(r, w, a, -t);
      } else yield* andDown(r, w, a, -t);
      slide(r, w, "paw", 0, 300);
      w.wide = false;
      w.joy = true;
      w.learned = true;
      r.to({ oL: 1.6, oR: 1.6, brow: a.broken ? -0.8 : 0, gx: 7 * wayTo(r, a), gy: 4 });
      yield r.w8(900);
      w.d = t;
      w.joy = false;
      w.goesOff(t, 170);
      if (a.broken || a.fallen) yield* mourns(r, w, a, -t);
      else {
        r.to({ gx: 8 * t, gy: 0, oL: 0.6, oR: 0.6, brow: 0.3 });
        yield r.w8(1200);
      }
    },
  },
  // Mother, and four behind her. All of them walk round it, very carefully. Nearly all of them.
  parade: {
    likes: () => true,
    *go(r, a) {
      const t = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
        d = a.x > r.m.x ? -1 : 1, // the thing comes first, and then Tab
        v = 92,
        from = d > 0 ? -60 : r.U + 60,
        all = [];
      for (let i = 0; i < 5; i++) {
        const w = quietly(r, i ? 0.46 - 0.02 * i : 0.92, from - d * i * 44 - (i ? d * 20 : 0) - (i === 4 ? d * 150 : 0), d);
        w.learned = true;
        w.stride = i ? 14 : 20;
        all.push(w);
      }
      const last = all[4],
        far = (w) => (a.x - w.x) * d;
      let tripped = false;
      r.to({ gx: -8 * d, ear: 1, oL: 1.2, oR: 1.2 });
      yield r.w8(400);
      for (const [i, w] of all.entries())
        w.move = (q, dt) => {
          if (q.halt) return;
          // The smallest one is late. It runs.
          const fast = i === 4 && !tripped && far(q) > -60 && (all[3].x - q.x) * d > 58 ? (far(all[0]) > 250 ? 260 : 210) : far(all[0]) > 250 ? 205 : v;
          q.walksItself = true;
          q.x += d * fast * dt;
          // Round the thing, in front of it: one can see that they take care.
          q.nod = Math.abs(far(q)) < a.body()[0] + 34 ? -9 * d * Math.sin(clamp(1 - Math.abs(far(q)) / (a.body()[0] + 34), 0, 1) * 1.57) : nears(q.nod || 0, 0, 6, dt);
          if ((q.x - (d > 0 ? r.U + 80 : -80)) * d > 0) q.gone = true;
        };
      glad(r, { gx: -6 * d });
      r.burst("heart", 1, () => ({ x: 88, y: 32, vy: -28, sway: 5, s: 0.8, life: 1.3 }));
      yield* until(r, () => far(all[0]) < a.body()[0] + 120, 30000);
      // They are not going to... no. They are not.
      r.to({ oL: 1.45, oR: 1.45, c: 0.5, brow: -0.7, gx: 8 * wayTo(r, a), gy: 3, sy: 1.05 }, 0.7);
      yield* until(r, () => far(all[0]) < -a.body()[0], 9000);
      yield* quacks(r, all[0], 1);
      for (let i = 1; i < 4; i++) {
        r.to({ sy: 1.05 + 0.025 * i, gx: 8 * wayTo(r, a) }, 0.6);
        yield* until(r, () => far(all[i]) < -a.body()[0] * 0.5, 6000);
        r.kick({ ear: 3 });
      }
      // All of them. It breathes out. And there is one more.
      glad(r, { sy: 0.94, ear: 0.4, brow: 0 });
      r.fx("steam", { x: 84, y: 84, vx: 14, vy: -10, s: 0.9, life: 0.9 });
      yield* until(r, () => far(last) < a.body()[0] + 70, 4000);
      startled(r, { gx: 8 * wayTo(r, last), gy: 4 });
      yield* until(r, () => far(last) < a.body()[0] + 20, 2500);
      tripped = true;
      if (works(0.36)) {
        // Hop! It has practised that.
        const h = a.body(),
          wide = h[0] + 34;
        last.over = { a: a.x - d * wide, b: a.x + d * wide, up: Math.min(150, h[1] * 1.7 + 14) };
        r.to({ sy: 1.12, oL: 1.7, oR: 1.7, brow: -0.8, gx: 8 * wayTo(r, a), gy: -2 }, 0.8);
        const v0 = v;
        last.halt = true;
        yield slide(r, last, "x", a.x + d * (wide + 6), 620, lin);
        S.pat();
        last.halt = false;
        a.nudge(d * 14);
        r.to({ oL: 1.3, oR: 1.3, brow: 0, sy: 1 });
        yield r.w8(v0 * 3);
        // Applause.
        glad(r, { ear: 1.2, bl: 0.4 });
        for (let i = 0; i < 6; i++) {
          r.to({ ax: i % 2 ? 9 : -4, ay: i % 2 ? -12 : -6, ex: i % 2 ? -9 : 4, ey: i % 2 ? -12 : -6 }, 1.2);
          if (i === 1) r.jump(150);
          yield r.w8(140);
        }
        r.to({ ax: 0, ay: 0, ex: 0, ey: 0 });
        yield* quacks(r, last, 2, { ms: 200 });
        yield r.w8(900);
        return;
      }
      last.halt = true;
      // Over its own feet.
      S.pat();
      slide(r, last, "rot", 118 * d, 240);
      last.over = { a: last.x, b: a.x + d * 4, up: 26 };
      yield slide(r, last, "x", a.x - d * 2, 240, lin);
      yield* andDown(r, last, a, d);
      yield slide(r, last, "rot", 360 * d, 260);
      last.rot = 0;
      // It sits there, and has something on its head.
      const c = cardFrom(r, a, last.x);
      if (c) {
        c.comesForward(r);
        wornBy(r, c, last);
      }
      r.to({ oL: 1.7, oR: 1.7, brow: -0.9, ear: -0.4, gx: 7 * wayTo(r, a), gy: 4 });
      yield r.w8(700);
      yield* quacks(r, last, 2, { ms: 200 });
      // The others have stopped as well. Five beaks, and all of them point at Tab.
      for (const w of all.slice(0, 4)) {
        w.halt = true;
        w.d = -d;
      }
      yield r.w8(700);
      cross(r, { gx: 7 * wayTo(r, a), ear: 0.8 });
      yield r.w8(700);
      for (const w of all) if (!w.gone && w.x > 0 && w.x < r.U) slide(r, w, "nod", 16 * -w.d, 260).then(() => slide(r, w, "nod", 0, 300));
      yield* quacks(r, all[3].gone ? last : all[3], 1);
      yield r.w8(600);
      // How is one supposed to be angry with that?
      r.to({ brow: 0, oL: 0.8, oR: 0.8, sy: 0.95 }, 0.5);
      yield r.w8(500);
      glad(r, { bl: 0.6 });
      r.burst("heart", 2, (i) => ({ x: 46 + i * 28, y: 30, vy: -28, sway: 5, s: 0.8, life: 1.3 }));
      yield r.w8(700);
      for (const w of all) {
        w.halt = false;
        w.d = d;
      }
      yield* quacks(r, last, 1);
      yield r.w8(900);
      r.to({ bl: 0, gx: 6 * wayTo(r, a), gy: 4, oL: 0.9, oR: 0.9, c: 0.5 });
      yield* repairsAll(r);
      if (t) crash = null;
    },
  },
  // The slowest catastrophe in the world.
  creeps: {
    likes: () => true,
    *go(r, a) {
      const d = a.x > r.m.x ? 1 : -1, // past Tab, and on to the thing
        half = a.body()[0],
        stand = clamp(a.x - d * (half + 74), r.lo, r.hi);
      if (Math.abs(stand - r.m.x) > 6) yield* walks(r, stand, { v: 90 });
      // From behind the edge of the screen, or from under something. It must have been on its way since yesterday.
      const w = beast(r, clamp(r.m.x - d * 300, -40, r.U + 40), r.base, [36, 10, 36, 46], drawSnail, { d, stride: 40, flees: 60, over: false, k: 0.01, sits: 99, legs: 60 });
      w.learned = true;
      if (w.x > 0 && w.x < r.U) yield slide(r, w, "k", 0.86, 260, spring2);
      else w.k = 0.86;
      let v = clamp((Math.abs(r.m.x - w.x) - 74) / 7, 12, 34);
      w.move = (q, dt) => {
        q.walksItself = true;
        if (!q.halt) q.x += d * v * dt;
      };
      r.to({ gx: -8 * d, gy: 5, ear: 1, oL: 1.15, oR: 1.15, b: -6 * d });
      yield r.w8(1000);
      glad(r, { gx: -6 * d, bl: 0.3, b: 0 });
      yield r.w8(900);
      // Where is it going? From there, along here, and then...
      open(r, { gx: -8 * d, gy: 5, bl: 0 });
      for (let i = 0; i < 10; i++) {
        r.to({ gx: mix(-8, 8, i / 9) * d, gy: 5 }, 0.8);
        yield r.w8(80);
      }
      startled(r, { gx: 8 * d, gy: 4 });
      sweat(r, -d);
      yield r.w8(700);
      // One could wait for it.
      r.to({ gx: -8 * d, gy: 4, sy: 0.9, lx: -8, rx: 8, oL: 0.7, oR: 0.7, brow: 0.4 }, 0.5);
      yield r.w8(1300);
      r.to({ oL: 0.35, oR: 0.35, sy: 0.86, ear: -0.4 }, 0.3);
      yield r.w8(1200);
      r.to({ sy: 1.12, lx: 0, rx: 0, oL: 0, oR: 0, c: 0.4, ear: 0.2 }, 0.4);
      yield r.w8(700);
      // Here nobody gets through.
      r.to({ sy: 1, oL: 0.9, oR: 0.9, c: 0.5, brow: 0.7, gx: -8 * d, gy: 4, ear: 0.8, ax: -7, ay: -3, ex: 7, ey: -3, lx: -7, rx: 7 });
      v = Math.max(v, 30);
      yield* until(r, () => (r.m.x - w.x) * d < 62, 9000);
      w.halt = true;
      yield r.w8(700);
      // It has all the time in the world. Up it goes.
      const wall = r.m.x - d * 37;
      yield slide(r, w, "x", wall, 700);
      r.to({ oL: 1.4, oR: 1.4, brow: -0.3, ax: 0, ay: 0, ex: 0, ey: 0, lx: 0, rx: 0, ear: 0, b: 0, sy: 1 });
      slide(r, w, "rot", -90 * d, 420);
      yield slide(r, w, "x", wall + d * 3, 420);
      const top = () => r.fl + 74 * r.v.sy;
      for (let i = 0; i < 9; i++) {
        // It tickles.
        r.to({ gx: -7 * d, gy: mix(5, -6, i / 8), b: (i % 2 ? 4 : -3) * d, oL: i % 3 ? 1.2 : 0, oR: i % 3 ? 1.2 : 0, c: -1 }, 0.7);
        yield slide(r, w, "y", mix(r.base + 6, top(), (i + 1) / 9), 250, lin);
      }
      r.to({ oL: 1.3, oR: 1.3, c: 0.5, gx: 0, gy: -8, b: 0, sy: 0.98 }, 0.6);
      slide(r, w, "rot", 0, 420);
      yield slide(r, w, "x", r.m.x - d * 16, 520);
      w.y = top();
      yield slide(r, w, "x", r.m.x + d * 14, 1300, lin);
      r.to({ gx: 7 * d, gy: -6 });
      slide(r, w, "rot", 90 * d, 420);
      yield slide(r, w, "x", r.m.x + d * 34, 460);
      for (let i = 0; i < 7; i++) {
        r.to({ gx: 7 * d, gy: mix(-6, 5, i / 6), b: (i % 2 ? -3 : 3) * d }, 0.7);
        yield slide(r, w, "y", mix(top(), r.base + 6, (i + 1) / 7), 230, lin);
      }
      slide(r, w, "rot", 0, 360);
      slide(r, w, "y", r.base, 360);
      yield slide(r, w, "x", r.m.x + d * 44, 380);
      r.to({ oL: 0.6, oR: 1.1, brow: 0.2, b: 0, gx: 8 * d, gy: 5 });
      yield r.w8(700);
      w.halt = false;
      v = 34;
      r.to({ oL: 1.4, oR: 1.4, brow: -0.7 }, 0.6);
      yield* until(r, () => (a.x - w.x) * d < half + 25, 6000);
      w.halt = true;
      yield r.w8(600);
      // With one feeler it touches it.
      a.nudge(3 * d);
      r.to({ sy: 1.1, oL: 1.7, oR: 1.7, gx: 8 * d, gy: 4 }, 0.7);
      yield r.w8(1300);
      w.d = -d;
      yield r.w8(700);
      w.away = null;
      w.move = null;
      slide(r, w, "x", w.x - d * 60, 2200, lin);
      // It has held! It has really held!
      glad(r, { sy: 1.02, ear: 0.9 });
      yield r.w8(800);
      if (!works(0.42)) {
        // What a relief. All of the air that it has been holding.
        r.to({ sy: 1.14, oL: 0, oR: 0, c: 0.4 }, 0.5);
        yield r.w8(500);
        r.to({ sy: 0.86, b: 13 * d }, 0.8);
        r.burst("gust", 3, (i) => ({ x: 60 + 34 * d, y: 70 + i * 9, vx: 210 * d, vy: 0, s: 0.8, life: 0.45 }));
        yield r.w8(140);
        yield* andDown(r, null, a, d);
        r.to({ sy: 0.96, b: 5 * d, oL: 1.5, oR: 1.5, c: 0.5, gx: 7 * d, gy: 4 });
        w.d = d;
        yield r.w8(1000);
        // The snail has seen that. It shakes its head, and goes home.
        for (let i = 0; i < 4; i++) {
          w.d = i % 2 ? d : -d;
          yield r.w8(230);
        }
        w.d = -d;
        w.leave(r);
        yield* ashamed(r, a);
      } else {
        r.jump(200);
        yield r.w8(700);
        w.leave(r);
        yield* nods(r, 2);
      }
    },
  },
  // Somebody needs exactly this card. The one right at the bottom.
  thief: {
    likes: (a) => a instanceof House || a instanceof Vase || a instanceof Letter || a instanceof NovelBook,
    *go(r, a) {
      const t = a.x > r.U - 130 ? -1 : a.x < 130 ? 1 : wayTo(r, a),
        half = a.body()[0],
        w = mouse(r, edgeOf(r, t), r.base, { d: -t });
      w.learned = true;
      r.to({ gx: 7 * t, ear: 1.1, oL: 1.15, oR: 1.15 });
      // Close enough to get at it, and no closer. What it takes with it as a whole it takes from the edge.
      const comes = slide(r, w, "x", a.x + t * (half + (a instanceof House || a instanceof Vase ? 14 : 25)), 700);
      yield r.w8(500);
      r.to({ gx: 8 * t, gy: 5 });
      yield comes;
      yield r.w8(500);
      w.d = t;
      yield r.w8(420);
      w.d = -t;
      yield r.w8(320);
      if (a instanceof House) {
        const c = a.cards.filter((q) => q.y < 20 && Math.abs(q.a) < 45).sort((p, q) => (q.x - p.x) * t)[0];
        if (!c) return w.leave(r);
        // It pulls. It pulls harder.
        for (let i = 0; i < 3; i++) {
          a.nudge(t * (7 + 5 * i));
          c.x += t * 2;
          yield slide(r, w, "x", w.x + t * 3, 130);
          yield r.w8(190);
          r.to({ oL: 1.3 + i * 0.15, oR: 1.3 + i * 0.15, brow: -0.3 * i, gx: 7 * wayTo(r, a), gy: 4 });
        }
        a.cards = a.cards.filter((q) => q !== c);
        const p = put(r, a.x + c.x, a.y + c.y, [16, 16, 16, 16], paintCard, { rot: c.a });
        p.move = (q) => {
          q.x = nears(q.x, w.x + (w.f === undefined ? w.d : w.f) * 17, 20, 0.016);
          q.y = nears(q.y, w.y + 14, 20, 0.016);
          q.rot = nears(q.rot, 12 * w.d, 12, 0.016);
        };
        p.stays = ["alarmed"];
        slide(r, w, "x", w.x + t * 34, 420);
        yield r.w8(260);
        // It still stands. That is not possible.
        r.to({ oL: 1.8, oR: 1.8, brow: -1, ear: 1.3, sy: 1.08 }, 1);
        r.squeeze = false;
        for (let i = 0; i < 5; i++) {
          r.to({ gx: 8 * wayTo(r, i % 2 ? w : a), gy: i % 2 ? 4 : 1 }, 1);
          a.nudge(i % 2 ? 5 : -5);
          yield r.w8(230);
        }
        if (works(0.36)) {
          // It goes on standing. The mouse has another look at the card. It is not even cheese.
          a.nudge(6);
          yield r.w8(700);
          w.d = t;
          yield r.w8(500);
          w.d = -t;
          yield r.w8(450);
          yield slide(r, w, "x", a.x + t * (half + 12), 420);
          a.nudge(-t * 8);
          p.move = null;
          yield arc(r, p, a.x + c.x, a.y + c.y, 5, 330);
          slide(r, p, "rot", c.a, 200);
          yield r.w8(220);
          p.gone = true;
          a.cards.push(c);
          a.busy = 0.3;
          S.step(1);
          r.to({ oL: 1.1, oR: 1.1, brow: 0, gy: 2 }, 0.6);
          yield r.w8(600);
          w.d = -t;
          w.sees = [r.m.x, r.fl + 40];
          yield* nods(r, 2);
          glad(r, { gx: 6 * wayTo(r, w), bl: 0.4 });
          yield r.w8(700);
          w.d = t;
          w.leave(r);
          yield r.w8(700);
          return;
        }
        yield* andDown(r, w, a, -t, 330);
        w.d = t;
        r.to({ gx: 8 * wayTo(r, w), gy: 4, oL: 1.5, oR: 1.5 });
        yield r.w8(500);
        w.goesOff(t, 330);
        yield r.w8(300);
        yield* mourns(r, w, a, t);
        p.leave(r);
      } else if (a instanceof Vase) {
        // One petal. It smells nice.
        yield slide(r, w, "y", r.base + 34, 260, out);
        a.nudge(t * 26);
        if (a.petals > 3) a.petals--;
        yield slide(r, w, "y", r.base, 240, inn);
        w.wears = (g) => {
          g.move(1, -7);
          g.turn(-16, 0, 0);
          g.path("M0 0L-7 -9L0 -16L7 -9Z", PETAL[0], "#e8699a", 1, 1);
        };
        S.pat();
        r.to({ gx: 8 * wayTo(r, w), gy: 4, brow: 0.6, oL: 0.8, oR: 0.8 });
        yield r.w8(700);
        // It suits it, though.
        w.d = -t;
        w.joy = true;
        yield r.w8(700);
        r.to({ brow: 0, oL: 1, oR: 1 });
        yield r.w8(400);
        glad(r, { gx: 6 * wayTo(r, w) });
        yield r.w8(800);
        w.d = t;
        w.leave(r);
        yield r.w8(700);
      } else {
        // The whole thing, then. It is a strong mouse.
        a.nudge(t * 20);
        a.rode({ w, dx: a instanceof Letter ? -2 : -10, up: a instanceof Letter ? -14 : 1, rot: 3, far: 1e6 });
        r.to({ oL: 1.6, oR: 1.6, brow: -0.7, gx: 8 * wayTo(r, a), gy: 4 });
        yield r.w8(400);
        w.d = t;
        const to = clamp(a.x + t * 330, 80, r.U - 80);
        slide(r, w, "x", to, Math.abs(to - w.x) * 5.4, lin);
        yield r.w8(350);
        // Stop, thief!
        const s = wayTo(r, w);
        yield* hurries(r, to - s * 58, Math.max(300, Math.abs(to - w.x) * 5.2), { brow: 0.9, oL: 0.8, oR: 0.8 });
        r.to({ sy: 0.8, b: 8 * s, brow: 1 });
        r.jump(180);
        yield r.w8(200);
        r.kick({ sy: -5 });
        S.land(0.6);
        // It has not stolen it. It has only... it has to go.
        lets(a, 0, 120);
        w.d = -s;
        w.ear = 20;
        yield r.w8(260);
        w.d = s;
        w.goesOff(s, 420);
        dust(r, 3);
        yield r.w8(700);
        yield* until(r, () => !a.loose, 1500);
        cross(r, { gx: 8 * s, b: 6 * s });
        yield r.w8(600);
        // So. And back to where it belongs.
        r.to({ brow: 0, gx: 6 * wayTo(r, a), gy: 4 });
        yield* repairsAll(r);
        glad(r);
        yield r.w8(600);
      }
      crash = null;
    },
  },
  // One bird. Two birds. No, please.
  perches: {
    likes: (a) => a instanceof House,
    *go(r, a) {
      const top = () => (a.handle() || [0, 0, 0, r.base + 90])[3] + (a.flag > 0.5 ? 14 : -2),
        s = wayTo(r, a),
        all = [];
      r.to({ gx: 5 * s, gy: -8, ear: 1.1 });
      for (let i = 0; i < 3; i++) {
        const side = i % 2 ? -1 : 1,
          p = bird(r, side > 0 ? r.U + 60 : -60, r.base + 330 + 40 * i, pick([["#a4a8b3", "#4f525e", "#b4b7c0", "#5f6370", "#6a6058", ""], ["#c9c4bd", "#6b6460", "#d8d3cb", "#8a7f78", "#7a6a5e", ""]]), { fly: true, d: -side, k: 0.62, peck: 0, sheen: true, flees: 300 });
        all.push(p);
        const spot = [0, 15, -15][i],
          comes = arc(r, p, a.x + spot, top() - (i ? 16 : 0) + 10, 30, 1500, out);
        for (let k = 0; k < 13; k++) {
          watch(r, p.x, p.y, { oL: 1.2 + i * 0.12, oR: 1.2 + i * 0.12, brow: -0.3 * i });
          yield r.w8(110);
        }
        yield comes;
        p.fly = false;
        // They look so light when they fly.
        a.nudge(-side * (46 + 26 * i));
        p.move = (q) => {
          q.x = a.x + spot + a.sway * 0.9;
          if (!a.fallen) q.y = top() - (i ? 16 : 0) + Math.abs(a.sway) * -0.16;
        };
        startled(r, { gx: 7 * s, gy: -3, sy: 1.06 + 0.03 * i });
        yield r.w8(900);
        if (i === 0) {
          // On tiptoe. Shoo. Very quietly.
          const x = a.x - s * (a.body()[0] + 62);
          if (Math.abs(x - r.m.x) > 14) yield go(r, x, { v: 60, rate: 8, sy: 1.13, ear: -0.2, gx: 7 * s, oL: 1.3, oR: 1.3, lean: 1 });
          for (let k = 0; k < 4; k++) {
            r.to({ [s > 0 ? "ex" : "ax"]: (k % 2 ? 11 : 3) * s, [s > 0 ? "ey" : "ay"]: k % 2 ? -5 : -10, sy: 1.08 }, 0.7);
            yield r.w8(190);
          }
          r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
          p.d = -p.d;
          yield r.w8(700);
        } else if (i === 1) {
          sweat(r, -s);
          r.to({ sy: 1.14, oL: 1.6, oR: 1.6, gx: 7 * s, gy: -4, brow: -0.8 }, 0.5);
          yield r.w8(700);
        }
      }
      if (works(0.4)) {
        // There is a much nicer place to sit. Its corner goes up, and it does not move any more.
        r.to({ [s > 0 ? "ex" : "ax"]: 6 * s, [s > 0 ? "ey" : "ay"]: -12, ear: 1.3, sy: 1.02, oL: 1.2, oR: 1.2, brow: 0, gx: 6 * s, gy: -4, b: 0 }, 0.6);
        yield r.w8(700);
        const seats = [[26, 88], [-14, 78], [6, 80]];
        for (const [i, p] of [all[2], all[0], all[1]].entries()) {
          p.move = null;
          p.fly = true;
          a.nudge(20);
          const [u, v] = seats[i];
          yield arc(r, p, r.m.x + u, r.fl + v * r.v.sy + 4, 46, 900);
          p.fly = false;
          p.move = (q) => {
            q.x = r.m.x + u + r.v.b * 0.8;
            q.y = r.fl + r.m.y - r.y + v * r.v.sy;
          };
          r.kick({ sy: -2.5 });
          r.to({ sy: 0.98 - 0.05 * i, oL: 1.2 + 0.15 * i, oR: 1.2 + 0.15 * i, gx: 0, gy: -7 + i });
          yield r.w8(420);
        }
        // Three of them. It looks up. It looks at you. It is a very good feeling, being a tree.
        r.to({ gx: 0, gy: 0, oL: 1, oR: 1 }, 0.6);
        yield r.w8(700);
        glad(r, { bl: 0.6 });
        for (const p of all) p.d = -p.d;
        r.burst("note", 3, (i) => ({ x: 40 + i * 20, y: 18, vx: -8 + i * 8, vy: -24, sway: 5, s: 0.8, life: 1.3 }));
        yield r.w8(1700);
        r.jump(90);
        for (const [i, p] of all.entries()) {
          p.move = null;
          p.fly = p.flaps = true;
          p.goesOff(i % 2 ? -1 : 1, 300);
        }
        r.burst("feather", 4, () => ({ x: rnd(30, 90), y: 24, vx: rnd(-40, 40), vy: -10, g: 50, sway: 9, rot: rnd(0, 360), s: 0.8, life: 1.6 }));
        r.to({ ex: 0, ey: 0, ax: 0, ay: 0, sy: 1.05, gy: -7, oL: 1.2, oR: 1.2, c: 0.5, bl: 0.2 });
        yield r.w8(1100);
        return;
      }
      for (let k = 0; k < 4; k++) {
        a.nudge((k % 2 ? 60 : -60) - k * 8);
        r.kick({ b: k % 2 ? 24 : -24 });
        yield r.w8(210);
      }
      yield* andDown(r, all[2], a, pick([-1, 1]), 300);
      for (const [i, p] of all.entries()) {
        // For a moment they sit on nothing.
        p.move = null;
        r.later(230 + i * 90, () => {
          p.fly = true;
          p.flaps = true;
          p.goesOff(i % 2 ? -1 : 1, 320);
          r.burst("feather", 2, () => off(r, p, rnd(-10, 10), 14, { vx: rnd(-40, 40), vy: -10, g: 50, sway: 9, rot: rnd(0, 360), s: 0.7, life: 1.5 }));
        });
      }
      r.to({ oL: 1.7, oR: 1.7, brow: -0.9, gx: 6 * s, gy: 3 });
      yield r.w8(900);
      yield* mourns(r, null, a, s);
    },
  },
  // Something that weighs nothing at all.
  featherweight: {
    likes: (a) => a instanceof House || a instanceof Pot || a instanceof Vase,
    *go(r, a) {
      const s = wayTo(r, a),
        flower = !(a instanceof House),
        top = () => (a.handle() || [0, 0, 0, r.base + 90])[3] + (flower ? 4 : 15),
        f = enter(r, new Butterfly(clamp(a.x + 260 * s, 20, r.U - 20), r.base + 230));
      f.home = [a.x + 60 * s, top() + 70];
      for (let i = 0; i < 18; i++) {
        watch(r, f.x, f.y, { oL: 1.2, oR: 1.2, ear: 0.95 });
        yield r.w8(100);
      }
      f.home = [a.x, top() + 26];
      yield r.w8(1100);
      const x0 = f.x,
        y0 = f.y;
      f.caught = true;
      yield r.fn("lands", 620, (p) => {
        f.x = mix(x0, a.x, p);
        f.y = mix(y0, top(), p) + Math.sin(p * 9) * 5 * (1 - p);
      });
      f.slow = 0.2;
      a.nudge(flower ? 12 : 16);
      const x = a.x - s * (a.body()[0] + 56);
      r.to({ oL: 1.4, oR: 1.4, gx: 7 * s, gy: -2, brow: flower ? 0 : -0.6, sy: 1.04 }, 0.7);
      yield r.w8(900);
      // Nearer. On its toes.
      if (Math.abs(x - r.m.x) > 14) yield go(r, x, { v: 52, rate: 8, sy: 1.12, ear: 0.2, gx: 7 * s, oL: 1.3, oR: 1.3, lean: 1 });
      r.to({ sy: 1.02, gx: 7 * s, gy: -2 });
      yield r.w8(600);
      if (flower) {
        // Its corner is a flower as well, if one holds it still.
        r.to({ [s > 0 ? "ex" : "ax"]: 12 * s, [s > 0 ? "ey" : "ay"]: 4, ear: 1.1, b: 7 * s }, 0.4);
        yield r.w8(1100);
        const x1 = f.x,
          y1 = f.y;
        yield r.fn("lands", 900, (p) => {
          const [u, v] = r.tip || [r.m.x + 30 * s, r.fl + 70];
          f.x = mix(x1, u, p);
          f.y = mix(y1, v + 5, p) + 26 * 4 * p * (1 - p);
        });
        f.caught = false;
        f.on = [32, 80];
        r.to({ oL: 1.5, oR: 1.5, gx: 6, gy: -7, bl: 0.7, b: 3 * s });
        yield r.w8(1100);
        glad(r, { bl: 0.8, gx: 4, gy: -4 });
        r.fx("heart", { x: 92, y: 26, vy: -26, sway: 5, s: 0.8, life: 1.4 });
        yield r.w8(1500);
        f.on = null;
        f.home = [r.m.x + 120 * s, r.fl + 240];
        r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, bl: 0.2, oL: 1.1, oR: 1.1, c: 0.5 });
        for (let i = 0; i < 12; i++) {
          watch(r, f.x, f.y);
          yield r.w8(100);
        }
        f.leave(r);
        return;
      }
      // It opens its wings. It shuts its wings. The whole house goes with them.
      for (let i = 0; i < 6; i++) {
        a.nudge((i % 2 ? 1 : -1) * (13 + 3 * i));
        r.to({ sy: 1.02 + 0.02 * i, gx: 7 * s, gy: -2, oL: 1.3 + 0.07 * i, oR: 1.3 + 0.07 * i }, 0.5);
        yield r.w8(420);
      }
      f.caught = false;
      f.slow = 1;
      f.home = [a.x + 150 * s, r.base + 280];
      a.nudge(-18);
      yield r.w8(900);
      // It stands. Nobody has breathed.
      r.to({ gx: 0, gy: 0, sy: 1.16, oL: 0, oR: 0, c: 0.4 });
      yield r.w8(500);
      // Not in that direction. In the other one.
      r.to({ gx: -7 * s, b: -9 * s, sy: 0.92 }, 0.6);
      r.burst("gust", 2, (i) => ({ x: 60 - 36 * s, y: 76 + i * 8, vx: -190 * s, vy: 0, s: 0.7, life: 0.45 }));
      yield r.w8(700);
      glad(r, { gx: 5 * s, b: 0, sy: 1.04, ear: 1.1 });
      yield r.w8(1100);
      f.leave(r);
      if (!works(0.62)) {
        // Of course.
        yield* andDown(r, null, a, pick([-1, 1]), 300);
        r.to({ oL: 0.45, oR: 0.45, c: 0.6, brow: 0, gx: 0, gy: 0, ear: -0.7, sy: 0.93 }, 0.5);
        yield r.w8(1700);
        yield* repairsAll(r);
      } else {
        r.jump(120);
        yield* nods(r, 2);
      }
    },
  },
  // It has to sneeze. Not here. Anywhere, but not here.
  tickles: {
    likes: () => true,
    *go(r, a) {
      const s = wayTo(r, a),
        near = a.x - s * (a.body()[0] + 64);
      if (Math.abs(near - r.m.x) > 60 && Math.abs(near - r.m.x) < 420) yield* walks(r, near, { v: 84 });
      // It only wanted to have a look at it.
      r.to({ gx: 7 * s, gy: 3, b: 8 * s, oL: 1, oR: 1, ear: 0.9 });
      yield r.w8(900);
      for (const k of [1, 2]) {
        r.to({ b: -4 * k * s, sy: 1 + 0.05 * k, oL: 0.6 - k * 0.18, oR: 0.6 - k * 0.18, ear: 0.3 * k, c: 0.5 }, 0.8);
        yield r.w8(360);
      }
      // No! With its corner it holds its nose.
      r.to({ ex: -26, ey: 28, oL: 1.7, oR: 1.7, brow: -0.8, b: 0, gx: 8 * s, gy: 3, sy: 1.04 }, 1.3);
      yield r.w8(700);
      // Away from here, as far as possible.
      const d = -s,
        to = clamp(r.m.x + d * 260, r.lo, r.hi),
        far = Math.abs(to - r.m.x) > 90 ? to : r.m.x;
      yield* hurries(r, far, Math.abs(far - r.m.x) * 3, { ex: -26, ey: 28, oL: 1.5, oR: 1.5, brow: -0.7 });
      r.to({ gx: 0, sy: 1.12, ex: -26, ey: 28, oL: 0.2, oR: 0.2, b: 6 * s });
      yield r.w8(420);
      // Turned the other way.
      r.to({ ex: 0, ey: 0, b: 9 * s, sy: 1.2, oL: 0, oR: 0, ear: 1 }, 0.8);
      yield r.w8(420);
      r.squeeze = true;
      r.to({ b: 27 * d, sy: 0.72, ear: -1 }, 1.8);
      r.kick({ ear: -14 });
      S.crush();
      r.burst("bit", 16, () => ({ x: 60 + 26 * d, y: 74, vx: rnd(90, 330) * d, vy: rnd(-90, 40), g: 170, vr: rnd(-400, 400), col: scraps(WH), life: 0.9 }));
      r.burst("gust", 4, (i) => ({ x: 60 + 34 * d, y: 60 + i * 10, vx: 320 * d, vy: 0, s: 1, life: 0.45 }));
      yield r.w8(120);
      // Every force has another one that goes the other way. That one has been waiting for this.
      r.dir = d;
      const good = works(0.4),
        back = clamp(good ? a.x - s * (a.body()[0] + 40) : a.x + s * 30, r.lo, r.hi),
        t0 = r.m.x;
      r.to({ b: -16 * d, sy: 0.95, lx: 8 * d, rx: 8 * d });
      if (!good) r.skids = { x: r.m.x, by: "self" };
      const go = r.tw("x", back, clamp(Math.abs(back - t0) * 2.2, 260, 900), (p) => 1 - (1 - p) ** 1.7);
      while (!go.done) {
        r.fx("dust", { x: 60 + 24 * s, y: 107, vx: -40 * s, vy: -20, s: 0.8, life: 0.4 });
        yield r.w8(70);
      }
      r.skids = null;
      yield* until(r, () => !a.loose, 1500);
      crash = null;
      if (good) {
        // As far as this, and no further. It can feel it with its back.
        a.nudge(s * 34);
        r.to({ b: 0, sy: 1.02, lx: 0, rx: 0 });
        yield r.w8(400);
        r.squeeze = false;
        r.to({ oL: 1.6, oR: 1.6, gx: 8 * s, gy: 2, ear: 0.4 }, 0.6);
        yield r.w8(900);
        yield* triumphs(r, a);
        return;
      }
      r.squeeze = false;
      r.to({ b: 0, lx: 0, rx: 0, sy: 1, ear: 0, oL: 1.2, oR: 1.2, gx: 0, gy: 0 });
      yield r.w8(500);
      if (a.broken || a.fallen) {
        r.to({ gx: 7 * wayTo(r, a), gy: 5, oL: 1.4, oR: 1.4, brow: -0.6 });
        yield r.w8(900);
        r.to({ oL: 0.45, oR: 0.45, brow: 0, gx: 0, gy: 0, ear: -0.6 }, 0.5);
        yield r.w8(1100);
        yield* repairsAll(r);
      } else {
        r.to({ gx: 7 * wayTo(r, a), gy: 4 });
        yield r.w8(400);
        glad(r);
        yield r.w8(900);
      }
    },
  },
};
// Whether something stands there that somebody might be interested in, and who.
function visitsFor(r) {
  const all = keepsakes(r).filter((a) => !a.on && !a.fallen && !a.fell && !a.hand && !a.riding && a.handle() && a.x > 90 && a.x < r.U - 90),
    list = [];
  for (const n in VISITS) for (const a of all) if (VISITS[n].likes(a)) list.push([n, a]);
  return list;
}
// Not too often, and never right after something has happened.
function visitTime(r) {
  return !r.win && r.U > 620 && (Clock.now - luck.at) / 60000 > (brisk < 1 ? 2.5 : 11) && visitsFor(r).length > 0;
}
CLIPS.guests = function* (r) {
  const all = visitsFor(r),
    forced = all.filter((q) => q[0] === told.force),
    fresh = all.filter((q) => q[0] !== luck.guest);
  if (!all.length || r.win) return;
  const [name, a] = pick(forced.length ? forced : fresh.length ? fresh : all);
  told.force = "";
  luck.guest = name;
  luck.at = Clock.now;
  touch.care = a;
  crash = null;
  yield* VISITS[name].go(r, a);
  rest(r);
  yield r.w8(300);
};
