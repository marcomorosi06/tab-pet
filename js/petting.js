// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The hand, and whoever has come to visit Tab. One can stroke them, poke them, pick them up and put them down somewhere else: on the floor, on something
// that stands there, or on Tab. They make of that what somebody like them makes of that, and Tab has its own thoughts about it.

// held: whom the hand has. left: when it was last nowhere near. quick: how often it has just rushed past somebody. plays: whether somebody is after it.
const petting = { w: null, x: 0, y: 0, at: -1e9, far: 0, n: 0, held: null, trail: [], left: 0, quick: 0, plays: false, still: 0 };
let visiting = null; // the visit that is going on, see meets.js

const guestsOf = (r) => r.actors.filter((a) => a.folk && !a.gone && !a.leaving);
// Everybody whom the hand may come across: first those who are here for a visit, then whoever is in a hurry.
const wayfarers = (r) => r.actors.filter((a) => a instanceof Critter && !a.gone && !a.unseen && a.draw !== drawGnat && (a.folk || Math.abs(a.speed) > 90)).sort((a, b) => (b.folk ? 1 : 0) - (a.folk ? 1 : 0));
// Where the hand can touch it. In front of somebody who is going somewhere that is a bit more: it has to see what is in its way before it is there.
function graspOf(w) {
  const { x, y } = petting;
  if (petting.rides === w) return [x - 28, y - 16, x + 28, y + 34];
  if (w.gone || w.hiddenBy || w.age < 0.5 || w.fly || (w.leaving && !w.away)) return null;
  const b = bulkOf(w) || [18, 28],
    v = Math.abs(w.speed);
  if (petting.held === w) return [w.x - 60, w.y - 40, w.x + 60, w.y + 90];
  if (petting.w === w && petting.plays) return [w.x - 130, w.y, w.x + 130, w.y + 78];
  if (v > 60) {
    const d = Math.sign(w.speed),
      // As soon as it has seen the pointer it lets go of that place again: who clicks there means what is below.
      far = b[0] + (Clock.now < Math.max(w.dodged || 0, w.curve || 0) ? 0 : clamp(v * 0.32, 18, 130));
    return [w.x - (d > 0 ? b[0] : far), w.y, w.x + (d > 0 ? far : b[0]), w.y + b[1] + 24];
  }
  // Nobody should have to aim, however small somebody is.
  return w.folk && !w.leaving ? [w.x - Math.max(20, b[0]), w.y, w.x + Math.max(20, b[0]), w.y + Math.max(30, b[1])] : null;
}
// Whether that is really somebody, and not only where they are going to be.
function isUnder(w, x, y) {
  const b = bulkOf(w) || [18, 28];
  return Math.abs(x - w.x) < Math.max(20, b[0]) + 12 && y > w.y - 6 && y < w.y + Math.max(30, b[1]) + 12;
}
function guestAt(r, x, y) {
  return wayfarers(r).filter((w) => {
    const h = graspOf(w);
    return h && x > h[0] - 3 && x < h[2] + 3 && y > h[1] - 2 && y < h[3] + 4 && !(w.back && thingAt(r, x, y));
  }).pop() || null;
}

// ---- in its way ----

// Somebody is on its way, and there is the pointer. Over it, if it is not too high, and under it otherwise.
function inItsWay(r, w, x, y) {
  const d = Math.sign(w.speed) || w.d,
    b = bulkOf(w) || [18, 28],
    gap = (x - w.x) * d,
    high = y - w.y;
  if (w.over || gap < 0 || Clock.now < Math.max(w.dodged || 0, w.curve || 0)) return;
  w.dodged = Clock.now + 700;
  w.sees = [x, y];
  r.later(500, () => { if (!w.gone) w.sees = null; });
  if (w.like2 && w.like2.slow) {
    // It has seen that coming for a while.
    w.sq = 0.8;
    return;
  }
  w.ear = 14;
  if (high > b[1] + 8) w.ducks = Clock.now + 420;
  else if (Math.abs(w.speed) > 230) w.over = { a: w.x + d * Math.max(0, gap - b[0] - 30), b: x + d * (b[0] + 34), up: Math.max(26, high + 24) };
  else spawn(stepsOver(r, w, x + d * (b[0] + 26), Math.max(20, high + 20)));
  if (visiting && visiting.w === w && performs()) r.kick({ ear: 5 });
}

// Whoever only walks has to jump off with both feet, and goes on walking afterwards.
function* stepsOver(r, w, x, up) {
  const to = w.bound,
    d = Math.sign(x - w.x) || 1;
  yield arc(r, w, clamp(x, 20, r.U - 20), w.y, up, clamp(Math.abs(x - w.x) * 3.4, 300, 480));
  if (to !== undefined && !w.leaving && (to - w.x) * d > 8) yield* gets(r, w, to);
}

// Tab does not run over somebody's pointer either. Where it is going to be in a moment, as long as it goes on like this.
function wayOf(r) {
  if (Math.abs(r.goes) < 36 || r.hand || r.flight || r.form || r.win || Math.abs(r.fl - r.base) > 2 || r.m.y > 6 || r.air || !performs() || Clock.now < (petting.hopped || 0)) return null;
  const d = Math.sign(r.goes),
    far = 40 + clamp(Math.abs(r.goes) * 0.3, 18, 74);
  return [r.m.x + (d > 0 ? 38 : -far), r.base, r.m.x + (d > 0 ? far : -38), r.base + 62];
}
function overTheHand(r, x, y) {
  const w = wayOf(r);
  if (!w || x < w[0] - 3 || x > w[2] + 3 || y < w[1] - 2 || y > w[3] + 4) return false;
  // With its feet together, and so that it is right above it when it is highest. If that is too high up it makes itself small and looks at it from below.
  const high = y - r.base,
    leaps = high < 40,
    v = Math.sqrt(2 * G * (high + 26)),
    ms = Math.max(0, (Math.abs(x - r.m.x) / Math.max(40, Math.abs(r.goes)) - (leaps ? v / G : 0.25)) * 1000);
  petting.hopped = Clock.now + ms + 900;
  r.later(Math.max(0, ms - 130), () => r.kick({ sy: leaps ? -6 : -9, ear: leaps ? 5 : -8 }));
  if (leaps) r.later(ms, () => {
    if (r.air || r.hand || r.flight) return;
    r.jump(v);
    r.kick({ ear: 6 });
  });
  moved("wonder", 0.05, x);
  return true;
}

// ---- strokes ----

// Over its back, to and fro. n: how many times by now.
function likesThat(r, w) {
  const n = ++petting.n,
    t = trusts(w),
    head = headAt(w);
  if (visiting && visiting.w === w) visiting.petted = (visiting.petted || 0) + 1;
  if (w.dozes) {
    // In its sleep.
    w.sqV = -0.7;
    if (n % 3 === 0) r.fx("heart", { x: 60 + head[0] - r.m.x, y: 110 - head[1] - 12 - r.oy(), vy: -20, sway: 5, s: 0.55, life: 1.3 });
    return;
  }
  if (t < 0.2 && n < 4) {
    // It does not know yet what to think of that. It makes itself small, but it stays.
    w.sq = 0.86;
    w.ear = -14;
    getsToKnow(w, 0.07);
    return;
  }
  getsToKnow(w, 0.05);
  know(0.12);
  w.joy = true;
  w.sqV = -1.3;
  petting.glad = Clock.now;
  r.later(1500, () => { if (Clock.now - petting.glad > 1200) w.joy = false; });
  if (n % 3 === 1) r.fx("heart", { x: 60 + head[0] - r.m.x, y: 110 - head[1] - 14 - r.oy(), vy: -24, sway: 5, s: rnd(0.6, 0.85), life: 1.3 });
  if (w.draw === drawPup) slide(r, w, "glad", 1, 200);
  if (w.like2.sings || w.draw === drawCat) r.fx("note", { x: 60 + head[0] - r.m.x + 14 * w.d, y: 110 - head[1] - r.oy(), vx: 8 * w.d, vy: -18, sway: 4, s: 0.5, life: 0.9 });
  // From some point on one lies down for that.
  if (n === 6 && (w.draw === drawCat || w.draw === drawPup) && w.y < r.base + 3 && !w.move) slide(r, w, "low2", 1, 700);
  // And everything has an end, with a cat at any rate.
  if (n > 13 && w.like2.aloof) {
    petting.n = 0;
    petting.at = -1e9;
    w.joy = false;
    if (w.low2) slide(r, w, "low2", 0, 260);
    w.d = Math.sign(petting.x - w.x) || w.d;
    slide(r, w, "paw", 1, 90).then(() => slide(r, w, "paw", 0, 160));
    w.sqV = 3;
    r.later(420, () => { w.d = -w.d; settlesDown(w); });
  }
}
function strokesIt(r, w, x, y) {
  const p = petting,
    dt = Clock.now - p.at;
  if (p.rides === w || (p.plays && p.w === w)) {
    if (Math.hypot(x - p.x, y - p.y) > 3) p.still = Clock.now;
    Object.assign(p, { x, y, at: Clock.now });
    return true;
  }
  if (Math.abs(w.speed) > 60 && !p.plays) {
    inItsWay(r, w, x, y);
    Object.assign(p, { x, y });
    r.run();
    return true;
  }
  if (!w.folk || w.leaving) return false;
  if (p.w !== w || dt > 900 || p.left > p.at) {
    Object.assign(p, { w, x, y, far: 0, n: dt > 2500 || p.w !== w ? 0 : p.n, at: Clock.now, still: Clock.now });
    if (Clock.now - (p.rushed || 0) > 1100) p.quick = 0;
  } else if (dt > 0) {
    const far = Math.hypot(x - p.x, y - p.y),
      v = (far / dt) * 1000;
    if (far > 7) p.still = Clock.now;
    // Quickly past it, and back again, and past it. Somebody who likes to play does not need to be told twice.
    if (v > 640) p.quick = Math.min(6, p.quick + (Clock.now - (p.rushed || 0) > 90 ? 1 : 0));
    if (v > 640) p.rushed = Clock.now;
    else if (Clock.now - (p.rushed || 0) > 1100) p.quick = 0;
    // That was no stroke, that was an attack.
    if (v > 2600 && !w.dozes && w.like2.bold < 0.5 && Clock.now > (p.shy || 0)) {
      p.shy = Clock.now + 2500;
      getsToKnow(w, -0.08);
      spawn(flinches(r, w, x));
    }
    if (v < 900) p.far += Math.min(far, 45);
    if (p.far > 85) {
      p.far = 0;
      likesThat(r, w);
    }
    Object.assign(p, { x, y, at: Clock.now });
  }
  if (!w.dozes) {
    w.sees = [x, y + 8];
    p.looks = Clock.now;
    r.later(1300, () => { if (Clock.now - p.looks > 1200 && !w.gone) w.sees = null; });
  }
  if (p.quick > 2 && w.like2.plays > 0.5 && !w.like2.flies) takesAnIdea(r, w, chasesHand);
  // A hand that does not move does not say so either.
  else if (w.like2.flies && !(visiting && visiting.rode)) {
    const at = (p.tick = Clock.now);
    Clock.after(1150, () => { if (p.tick === at && p.w === w && p.left < p.at && trusts(w) > 0.25) takesAnIdea(r, w, ridesHand); });
  }
  r.run();
  return true;
}
// It leaves everything as it is for that, and so does Tab.
function takesAnIdea(r, w, what) {
  const c = visiting;
  if (!c || c.w !== w || c.wish || c.over2 || w.gone || w.leaving || w.dozes || w.move || w.has2 || petting.plays || petting.held || petting.rides || !(doing() === "meets" || doing() === "meetsagain")) return;
  petting.quick = 0;
  c.wish = what;
  act("meetsagain");
}

// ---- a finger ----

function* pokesIt(r, w, x) {
  const s = Math.sign(x - w.x) || w.d;
  if (w.dozes) {
    yield* wakesUp2(r, w);
    w.d = s;
    w.sees = [x, w.y + 60];
    slide(r, w, "lid", 0.5, 160);
    return;
  }
  w.d = s;
  w.sees = [x, w.y + 40];
  if (w.like2.shy2) {
    w.scared = Clock.now + rnd(...w.like2.shy2);
    yield r.w8(w.scared - Clock.now + 200);
  } else if (w.like2.slow) {
    // In with everything that can be got in.
    yield slide(r, w, "sq", 0.7, 130);
    yield r.w8(900);
    yield slide(r, w, "sq", 1, 500);
  } else if (trusts(w) < 0.3) yield* flinches(r, w, x);
  else if (w.like2.paws && !w.like2.flies) {
    // It gives that back.
    w.ear = 14;
    for (let i = 0; i < 2; i++) {
      yield slide(r, w, "paw", 1.1, 90);
      yield slide(r, w, "paw", 0.3, 120);
    }
    slide(r, w, "paw", 0, 120);
    delights(r, w);
  } else yield* speaks(r, w, 2);
  w.sees = null;
}

// ---- in the hand ----

// Where one takes hold of it, seen from its feet, and how far it tips when it hangs from there. The scruff of the neck, where there is one.
const NAPES = { cat: [13, 31, 58], pup: [15, 39, 56], mouse: [7, 14, 62], duck: [1, 27, 16], bird: [0, 0, 0], snail: [-3, 25, 8], penguin: [0, 47, 0] };
function takesGuest(r, w, x, y) {
  petting.held = w;
  petting.rides = null;
  petting.trail = [];
  petting.v = 0;
  petting.hand = { x, y };
  const [nx, ny, tips] = NAPES[w.folk] || [0, 28, 0],
    since = Clock.now;
  if (w.dozes) {
    w.dozes = false;
    w.blinks = 2;
  }
  // It had been about to go.
  w.leaving = false;
  w.away = null;
  w.low2 = 0;
  w.paw = 0;
  w.g = w.vx = w.vy = w.vr = 0;
  w.fly = false;
  w.wide = w.dangles = true;
  w.back = false;
  w.over = null;
  w.edge = null;
  w.comesForward(r);
  if (w.like2.flies) w.joy = false;
  for (const k of ["x", "y", "rot"]) claims(w, k);
  const from = { x: w.x, y: w.y };
  w.move = (a, dt) => {
    // The hand moves first. What hangs from it swings behind that, and hangs the more freely the higher it is.
    const h = petting.hand,
      hx = clamp(h.x, 20, r.U - 20),
      k = w.k,
      f = w.f < 0 ? -1 : 1,
      up = clamp((h.y - r.base - ny * k) / 26, 0, 1),
      take = clamp((Clock.now - since) / 170, 0, 1);
    petting.v = nears(petting.v, clamp((hx - (petting.wasX === undefined ? hx : petting.wasX)) / Math.max(dt, 0.001) * 0.04, -38, 38), 8, dt);
    petting.wasX = hx;
    w.rot = (-tips * f * ease(up) + petting.v + Math.sin(w.age * 4.4) * 3 * up) * take;
    const q = (w.rot * Math.PI) / 180,
      px = nx * f * k,
      py = -ny * k,
      wx = hx - (px * Math.cos(q) - py * Math.sin(q)),
      wy = Math.max(r.base, h.y + px * Math.sin(q) + py * Math.cos(q));
    w.x = mix(from.x, wx, take);
    w.y = mix(from.y, wy, take);
    // At first it paddles. Then it hangs there and thinks about it.
    w.limp = clamp((Clock.now - since - 900) / 900, 0, 1);
    w.tiltHead = tips * 0.6 * ease(up) * take;
  };
  petting.wasX = undefined;
  // From now on this visit is about whoever the hand has.
  const c = visiting || (visiting = { t: null, k: likenessOf({}), side: 1, out: "", n: 1, last: "" });
  if (c.w !== w) Object.assign(c, { other: c.w, w, name: w.folk, q: w.like2 });
  c.over2 = false;
  S.fold();
}
function movesGuest(x, y) {
  petting.trail = petting.trail.filter((p) => Clock.now - p.t < 90).concat({ t: Clock.now, x, y });
  petting.hand = { x, y };
}
// Let go. It comes down as fast as somebody like that comes down, and gently enough: nobody gets hurt in here.
function dropsGuest(r) {
  const w = petting.held;
  petting.held = null;
  if (!w || w.gone) return;
  w.wide = w.dangles = false;
  w.move = null;
  w.sees = null;
  const p = petting.trail[0],
    q = petting.trail[petting.trail.length - 1],
    vx = p && q && Clock.now - q.t < 70 && q.t > p.t ? clamp(((q.x - p.x) / (q.t - p.t)) * 420, -260, 260) : 0;
  landsOn(r, w, vx);
}
// What is below it there: Tab, something that stands around, the edge of a window, or the floor. sets w.on2 to what it was as soon as it is down.
// past: a window that it has just come from.
function landsOn(r, w, vx, past = null) {
  const flies = !!w.like2.flies,
    floats = flies ? 170 : w.draw === drawDuck ? 260 : 0; // how fast it comes down at most
  let vy = 0;
  w.on2 = null;
  w.falls = true;
  if (flies) w.fly = true;
  w.move = (a, dt) => {
    vy = Math.min(floats || 1400, vy + 1250 * dt);
    vx *= Math.exp(-dt * 1.4);
    // Against the side of a window, and back from it.
    const d = Math.sign(vx),
      half = (bulkOf(w) || [20])[0] * 0.8 * d,
      wall = Math.abs(vx) > 30 && wallBetween(r, w.x + half, w.x + half + vx * dt, w.y + 14);
    if (wall) {
      w.x = wall.x - half - 0.5 * d;
      vx *= -0.4;
      w.lean = -8 * d;
      S.pat();
    }
    w.x = clamp(w.x + vx * dt, 24, r.U - 24);
    const was = w.y;
    w.y -= vy * dt;
    w.rot = nears(w.rot, 0, 9, dt);
    w.tiltHead = nears(w.tiltHead || 0, 0, 12, dt);
    if (floats && !flies) w.sqV = Math.sin(w.age * 40) * 1.2;
    const headY = seatHigh(r, w.x - r.m.x - r.v.b * 0.95),
      done = (what, y) => {
        w.y = y;
        w.fly = false;
        w.falls = false;
        w.move = null;
        w.tiltHead = 0;
        w.on2 = what;
        w.sqV = -clamp(vy / 130, 1.4, 5);
        S.pat();
      };
    if (Math.abs(w.x - r.m.x) < 27 && was >= headY - 2 && w.y <= headY && !r.form && r.m.turn < 0.5) return done(r, headY);
    for (const t of keepsakes(r)) {
      const q = reachOf(t);
      if (!isLost(t) && !t.broken && Math.abs(w.x - q.x) < q.half * 0.8 && was >= q.top - 3 && w.y <= q.top - 1.5) return done(t, q.top - 1.5);
    }
    const l = ledgeBetween(r, w.x, was, w.y, past);
    if (l) {
      done({ edge: l.w }, l.y);
      return standsUp(r, w, l);
    }
    if (w.y <= r.base) done(null, r.base);
  };
}
// Tab has it in view, whatever the hand does with it.
CLIPS.lifted = function* (r) {
  const w = petting.held;
  if (!w) return;
  const known = (knownTo[w.folk] || 0) > 0.2;
  startled(r, { gx: 7 * wayTo(r, w), brow: known ? -0.5 : 0 });
  yield r.w8(260);
  let high = 0;
  while (petting.held === w && !w.gone) {
    const s = wayTo(r, w),
      up = w.y - r.fl;
    watch(r, w.x, w.y + 20, Object.assign({ b: clamp((w.x - r.m.x) / 22, -9, 9) }, up > 130 ? WORRIED : PUZZLED));
    high = up > 130 ? high + 1 : 0;
    // Careful with that! It would catch it, if it could.
    if (high > 4 && Math.abs(w.x - r.m.x) < 200) r.to({ ax: -8, ay: -17, ex: 8, ey: -15, ear: 1.15, sy: 1.08 });
    else r.to(HANDSDOWN);
    if (high > 12 && high % 9 === 0 && Math.abs(w.x - r.m.x) > 70) yield go(r, clamp(w.x - s * 52, r.lo, r.hi), { v: 150, rate: 16, gy: -7 });
    yield r.w8(90);
  }
  r.to(HANDSDOWN);
  for (let i = 0; i < 60 && w.falls && !w.gone; i++) {
    watch(r, w.x, w.y + 20, WORRIED);
    yield r.w8(60);
  }
  yield r.w8(200);
};

// ---- what the host calls ----

// Whether somebody has hold of a thing or of a guest just now, or one of them is still in the air because of that.
function handsAtIt(r) {
  return !!touch.a || !!petting.held || r.actors.some((a) => a.loose || a.falls);
}
// The same words as for the things, see thing() in brain.js. true: that was about a guest.
function handsOn(r, what, x, y) {
  if (what === "move" || what === "up") {
    if (!petting.held) return false;
    if (what === "move") movesGuest(x, y);
    else dropsGuest(r);
    r.run();
    return true;
  }
  const w = guestAt(r, x, y);
  if (!w) return what === "over" && overTheHand(r, x, y);
  if (what === "over") return strokesIt(r, w, x, y);
  // What is only in its way has not got hold of it, and whoever only runs across the stage has a part to play, and no time. If there is a
  // thing behind that, the hand means the thing.
  if (!w.folk || !isUnder(w, x, y)) {
    if (thingAt(r, x, y)) return false;
    if (what === "tap" && !w.folk) w.sqV = 3;
    return true;
  }
  S.mine = true;
  if (what === "down") {
    takesGuest(r, w, x, y);
    getsToKnow(w, -0.05);
    act("lifted");
  } else if (what === "tap") {
    S.pat();
    spawn(pokesIt(r, w, x));
  } else if (what === "away") {
    getsToKnow(w, -0.1);
    settlesDown(w, false);
    w.goesOff(w.x > r.m.x ? 1 : -1, w.like2.run);
  }
  r.run();
  return true;
}

// ---- a visit takes as long as it takes ----

const isPetted = (w) => petting.w === w && !petting.held && petting.left < petting.at && Clock.now - petting.at < 1300;
// Whoever is being stroked has nothing else to do.
function* takesItIn(r, c) {
  const { w } = c;
  for (let n = 0; isPetted(w) && !w.gone && !w.leaving; n++) {
    if (n === 0) c.eyes.how = TOUCHED;
    if (petting.n > 5 && !c.envied && !w.dozes) yield* envies(r, c);
    yield r.w8(140);
  }
}
// It moves! Whatever it is.
function* chasesHand(r, c) {
  const { w } = c,
    p = petting,
    gone2 = () => (p.left > p.at && Clock.now - p.left > 600) || !!p.held || w.gone || w.leaving;
  p.quick = 0;
  p.plays = true;
  c.eyes.how = { oL: 1.2, oR: 1.2, brow: 0, ear: 0.9 };
  settlesDown(w, false);
  if (w.low2) slide(r, w, "low2", 0, 160);
  w.wide = true;
  let caught = false;
  for (let i = 0; i < 8 && !gone2() && !caught; i++) {
    w.d = Math.sign(p.x - w.x) || w.d;
    // Flat on the floor, and its behind goes to and fro.
    slide(r, w, "sq", 0.76, 120);
    for (let j = 0; j < (i ? 2 : 4); j++) {
      slide(r, w, "rot", j % 2 ? 3 : -3, 80);
      yield r.w8(95);
      w.d = Math.sign(p.x - w.x) || w.d;
    }
    slide(r, w, "rot", 0, 60);
    const far = Math.abs(p.x - w.x),
      x = clamp(p.x - w.d * w.like2.nose[0] * w.k * 0.5, 30, r.U - 30);
    w.comesForward(r);
    yield arc(r, w, x, r.base, 20 + Math.min(46, far * 0.3), clamp(far * 3.2, 230, 430));
    w.sqV = -3;
    S.pat();
    r.burst("dust", 2, (j) => off(r, w, (j ? 16 : -16) * w.k, 3, { vx: (j ? 1 : -1) * rnd(24, 60), vy: -16, s: 0.7, life: 0.4 }));
    if (w.like2.paws) slide(r, w, "paw", 1, 80).then(() => slide(r, w, "paw", 0, 130));
    yield r.w8(330);
    caught = !gone2() && Math.abs(p.x - w.x) < 44 && p.y < r.base + 70 && Clock.now - p.still > 260;
  }
  p.plays = false;
  w.wide = false;
  if (w.gone || w.leaving) return;
  if (caught) {
    // It has got it. Now what?
    delights(r, w, 1800);
    r.fx("heart", off(r, w, 0, 52 * w.k, { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
    getsToKnow(w, 0.15);
    know(0.3);
    r.to(TOUCHED);
    moved("joy", 0.2);
    yield r.w8(900);
  } else {
    // Where is it? It was here a moment ago.
    for (const s of [w.d, -w.d]) {
      w.d = s;
      w.sees = [w.x + 90 * s, w.y + 10];
      yield r.w8(480);
    }
    w.sees = null;
  }
  settlesDown(w);
  c.eyes.how = CALMLY;
}
// The end of a pointer is as good as a twig, as long as it does not run away.
function* ridesHand(r, c) {
  const { w } = c,
    p = petting;
  c.rode = true;
  c.eyes.how = PUZZLED;
  p.rides = w;
  yield* flits(r, w, p.x, Math.min(p.y, r.base + 200) + 1, 26);
  let v = 0,
    wasX = p.x,
    until2 = Clock.now + 9000;
  w.move = (a, dt) => {
    v = nears(v, Math.hypot(p.x - wasX, 0) / Math.max(dt, 0.001), 10, dt);
    wasX = p.x;
    w.x = nears(w.x, clamp(p.x, 20, r.U - 20), 40, dt);
    w.y = nears(w.y, Math.max(r.base, p.y + 1), 40, dt);
  };
  settlesDown(w);
  yield* speaks(r, w, 2);
  getsToKnow(w, 0.1);
  c.eyes.how = TOUCHED;
  // Not too fast, and not too high, and not for ever: the hand has other things to do.
  while (p.rides === w && p.left < p.at && v < 520 && p.y < r.base + 230 && Clock.now < until2 && !p.held) yield r.w8(80);
  if (p.held === w) return;
  p.rides = null;
  w.move = null;
  yield* flits(r, w, clamp(w.x + (Math.sign(w.x - p.x) || w.d) * 46, 30, r.U - 30), r.base, 34);
}
// And Tab? Tab stands there. It has a head, too.
function* envies(r, c) {
  const { w } = c,
    s = wayTo(r, w);
  c.envied = true;
  c.eyes.ends();
  r.to(pose({ gx: 7 * s, gy: 3, oL: 0.9, oR: 0.9, brow: -0.25, ear: 0.1, b: 4 * s }), 0.7);
  yield r.w8(900);
  r.to({ gx: 0, gy: -3, brow: 0, oL: 1.1, oR: 1.1, ear: 0.6, b: 0 });
  yield r.w8(600);
  const x = clamp(w.x - s * ((bulkOf(w) || [20])[0] + 44), 46, r.U - 46);
  if (Math.abs(x - r.m.x) > 6) yield go(r, x, { v: 46, rate: 10, gx: 5 * s });
  // Just in case the hand has a moment.
  r.to({ b: 15 * s, t: 3 * s, sy: 0.96, gx: 5 * s, gy: 3, oL: 0.9, oR: 0.9, ear: s > 0 ? 0.9 : 0.3, c: 0.5 }, 0.6);
  yield r.w8(1000);
  for (let i = 0; i < 4; i++) {
    r.to(s > 0 ? { ex: i % 2 ? 12 : 2, ey: i % 2 ? 6 : -4 } : { ax: i % 2 ? -14 : -3, ay: i % 2 ? 6 : -6 });
    yield r.w8(210);
  }
  yield r.w8(900);
  r.to(Object.assign({ t: 0, sy: 1 }, HANDSDOWN));
  // It does not mind. There will be a hand for everybody.
  r.to(Object.assign({ gx: 5 * s }, TOUCHED));
  moved("fond", 0.1);
  yield r.w8(700);
  c.eyes = follows2(r, w, TOUCHED);
}

// ---- a visit that has been interrupted ----

// Something else begins. Whoever was about to do something does not finish that, but nobody stays in mid-air.
function stopsThere(r, w) {
  if (w === petting.held || w.falls) return;
  // Half behind a window: it had been on its way in or out, and has thought better of it.
  if (w.hiddenBy) return slipsBack(r, w);
  if (w.exits) {
    w.exits = false;
    stepsDown2(w);
    w.goesOff(w.x > r.m.x ? 1 : -1, w.like2.run);
    return;
  }
  if (petting.w === w) petting.plays = false;
  if (petting.rides === w) {
    petting.rides = null;
    w.move = null;
  }
  for (const k of ["x", "y", "rot", "sq", "paw", "low2", "lid", "f"]) claims(w, k);
  w.rot = 0;
  w.paw = 0;
  w.howl = 0;
  if (!w.dozes) w.low2 = 0;
  if (w.k < 0.8) w.k = 0.92;
  w.sees = null;
  w.wide = false;
  if (!w.move && w.y > r.base + 2) landsOn(r, w, 0);
}
function slipsBack(r, w) {
  const { w: win, d } = w.hiddenBy,
    b = bulkOf(w) || [24, 40];
  for (const k of ["x", "y"]) claims(w, k);
  w.leaving = true;
  w.exits = false;
  w.move = (a, dt) => {
    if (d) a.x += d * 260 * dt;
    else a.y -= 260 * dt;
    const edge = d > 0 ? win.r.x : win.r.x + win.r.fullW;
    if (d ? (a.x - edge) * d > b[0] + w.like2.nose[0] + 16 : a.y < win.top() - b[1] - 40) a.gone = true;
  };
}
function visitGoesOn() {
  const c = visiting;
  return !!c && !!c.w && !c.w.gone && !c.w.leaving && !c.over2;
}
CLIPS.meetsagain = function* (r) {
  const c = visiting;
  if (!visitGoesOn()) return;
  const { w } = c;
  c.eyes = follows2(r, w, CALMLY);
  if (w.dozes) breathesZ(r, w);
  // Whoever has come to see Tab up there does not stay after that.
  if (r.win) {
    for (let i = 0; i < 60 && w.falls; i++) yield r.w8(50);
    return yield* bidsFarewell(r, c);
  }
  if (c.rag && c.rag.gone) c.rag = null;
  yield r.w8(200);
  for (let i = 0; i < 60 && w.falls; i++) yield r.w8(50);
  if (w.on2 !== undefined) yield* landed2(r, c);
  if (c.wish) {
    const what = c.wish;
    c.wish = null;
    yield* what(r, c);
  }
  if (w.gone || w.leaving) return yield* bidsFarewell(r, c);
  yield* goesOnWith(r, c);
  yield* bidsFarewell(r, c);
};
// Where the hand has put it down.
function* landed2(r, c) {
  const { w } = c,
    on = w.on2;
  w.on2 = undefined;
  c.last = "";
  if (on === r) {
    // On Tab. That is where it is now.
    const s = wayTo(r, w);
    c.eyes.ends();
    w.move = null;
    yield* staysUp(r, w, w.x - r.m.x - r.v.b * 0.95);
    r.kick({ sy: -3, ear: 6 });
    r.to({ gx: 2 * s, gy: -8, oL: 1.4, oR: 1.4, b: 0, sy: 1, brow: 0, ear: 0.2 });
    settlesDown(w);
    yield r.w8(800);
    yield* speaks(r, w);
    r.to(Object.assign({ gy: -6 }, TOUCHED));
    getsToKnow(w, 0.08);
    yield r.w8(1300);
    yield* hopsDown2(r, w, s);
    c.eyes = follows2(r, w, TOUCHED);
    c.out = "nice";
    return;
  }
  if (on && on.edge) return yield* leftUpThere(r, c);
  if (on && !isLost(on)) {
    c.t = on;
    c.k = likenessOf(on);
    touch.care = on;
    const q = reachOf(on),
      aside = clamp(w.x - q.x, -q.half * 0.6, q.half * 0.6);
    on.nudge(14 * (Math.sign(aside) || 1));
    perchesOn(r, w, on, aside);
    c.eyes.how = WORRIED;
    settlesDown(w);
    yield r.w8(450);
    if (tooMuch(r, w, on, c.k, c.q.weight > c.k.holds ? 0.8 : c.k.frail * 0.2)) {
      yield* comesDown(r, c);
      c.out = "oops";
      moved("wonder", 0.3);
      return;
    }
    c.eyes.how = TOUCHED;
    delights(r, w, 1200);
    yield r.w8(1500);
    yield* comesDown(r, c);
    c.out = "nice";
    return;
  }
  // On the floor. What stands there next to it is what it is interested in now.
  const near = keepsakes(r).filter((t) => !isLost(t) && !t.broken && Math.abs(t.x - w.x) < 130).sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0];
  if (near) {
    c.t = near;
    c.k = likenessOf(near);
    touch.care = near;
  }
  // It shakes itself, from its head to its tail.
  for (let i = 0; i < 6; i++) {
    slide(r, w, "rot", i % 2 ? 5 : -5, 50);
    yield r.w8(55);
  }
  slide(r, w, "rot", 0, 70);
  yield r.w8(250);
  if (trusts(w) < 0.12) {
    // That was not what it had come for.
    w.goesOff(w.x > r.m.x ? 1 : -1, c.q.run);
    return;
  }
  c.out = trusts(w) < 0.4 ? "shy" : "nice";
}
// On top of Tab, so far from its middle, whatever Tab does. From there it edges along to where one sits better.
function* staysUp(r, w, aside) {
  w.move = (a, dt) => {
    aside = nears(aside, bestSeat(r), 4, dt);
    w.x = r.m.x + r.v.b * 0.95 + aside;
    w.y = seatHigh(r, aside);
    w.rot = -r.v.t * 0.5;
  };
  yield r.w8(60);
}
// The pointer goes past something that stands there. That makes a little wind, and more with a kite than with a book.
function brushes2(a, x) {
  const p = petting,
    dt = Clock.now - (p.windAt || 0),
    v = p.wind === a && dt > 0 && dt < 200 ? ((x - p.windX) / dt) * 1000 : 0;
  p.wind = a;
  p.windX = x;
  p.windAt = Clock.now;
  if (Math.abs(v) < 160 || a.hand || a.loose || a.fell) return false;
  a.nudge(clamp(v * 0.012, -14, 14) * (0.35 + likenessOf(a).sways));
  return true;
}
// And past Tab itself, whatever that is doing: its loose corner lifts, and its hat and its cape go with the wind.
function feelsWind(r, x) {
  const p = petting,
    dt = Clock.now - (p.airAt || 0);
  if (dt > 0 && dt < 28) return; // a mouse can tell that a thousand times a second
  const v = dt > 0 && dt < 160 ? ((x - p.airX) / dt) * 1000 : 0;
  p.airX = x;
  p.airAt = Clock.now;
  if (Math.abs(v) < 240 || r.hand || r.flight || r.form) return;
  const k = clamp(v / 1500, -1, 1);
  if (r.m.turn < 0.5) r.kick({ ear: 3.4 * Math.abs(k), ex: 34 * k });
  r.hat.vx = clamp((r.hat.vx || 0) + 95 * k, -260, 260);
}
// Something comes flying, and there is somebody. Out of the way! Whoever likes to play thinks that this is a game.
function jostles(r, a, h) {
  for (const w of guestsOf(r)) {
    if (w.move || w.falls || w === petting.held || Clock.now < (w.dodged || 0)) continue;
    const b = bulkOf(w) || [18, 28];
    if (h[0] > w.x + b[0] + 26 || h[2] < w.x - b[0] - 26 || h[1] > w.y + b[1] + 34) continue;
    w.dodged = Clock.now + 1700;
    if (w.dozes) w.dozes = false;
    const thrown = touch.by === "hand",
      fun = thrown && w.like2.plays > 0.6 && trusts(w) > 0.4;
    if (thrown && !fun) getsToKnow(w, -0.06);
    spawn((function* () {
      yield* flinches(r, w, a.x);
      w.sees = null;
      if (fun && !w.gone) delights(r, w);
    })());
  }
}
