// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab feels, for the user and by itself. Only the friendship outlives the program, as one number. Everything else in here
// is in memory only, fades by itself, and is gone when Tab closes.

const mind = { energy: 0.8, curious: 0.5, love: 0.4 };

// ---- how well it knows the user, 0 to 100 ----

const bond = { n: 0, hours: [] };
// Grows with everything nice, the more slowly the more there is. Not by clicking a hundred times: at most so much an hour.
function know(n) {
  bond.hours = bond.hours.filter((q) => Clock.now - q[0] < 3600000);
  if (n > 0) {
    const had = bond.hours.reduce((a, q) => a + q[1], 0);
    n = Math.min(n, Math.max(0, 6 - had));
    if (n) bond.hours.push([Clock.now, n]);
    n *= 1 - bond.n / 140;
    moved("joy", n * 0.1);
  }
  bond.n = clamp(bond.n + n, 0, 100);
}
const shy = () => bond.n < 6;
const fond = () => bond.n >= 35;
const inLove = () => bond.n >= 70;

// ---- how it has been treated lately ----

// hurt: how much it is on its guard with the hand. warm: how content the hand has left it. Both from 0 to 1. late: it is night.
// loaf: it has sat down. nook: its place, as a part of the width of the screen.
const feel = { hurt: 0, warm: 0, at: 0, late: false, loaf: 0, nook: -1 };
// Nobody has to make up for anything: it gets over it. The better it knows somebody, the sooner.
function feels() {
  const s = Math.max(0, Clock.now - feel.at) / 60000;
  feel.at = Clock.now;
  feel.hurt *= Math.pow(0.5, s / (14 - bond.n * 0.09));
  feel.warm *= Math.pow(0.5, s / 9);
  if (feel.hurt < 0.02) feel.hurt = 0;
  if (feel.warm < 0.02) feel.warm = 0;
  return feel;
}
// From a friend one can take a joke.
function hurts(n) {
  feels();
  n *= inLove() ? 0.4 : fond() ? 0.65 : 1;
  feel.hurt = clamp(feel.hurt + n, 0, 1);
  moved("fear", n * 0.55);
  moved("cross", n * 0.4);
  feel.warm *= 0.4;
}
function warms(n, heals = 0.7) {
  feels();
  feel.hurt *= heals;
  feel.warm = clamp(feel.warm + n * (1 - feel.hurt), 0, 1);
  moved("fond", n * 0.5);
  moved("joy", n * 0.4);
}
const wary = () => feels().hurt > 0.28;
const tiredness = () => clamp((0.36 - mind.energy) / 0.36, 0, 1) * 0.75 + (feel.late ? 0.25 : 0);

// How it stands when it does nothing at all. One should see from the other end of the desk how it is.
function mood() {
  const { hurt, warm, loaf } = feels(),
    q = tiredness(),
    // A little is nothing yet.
    h = hurt > 0.12 ? hurt : 0,
    w = warm > 0.12 ? warm : 0;
  if (!h && !w && !q && !loaf) return bears(REST);
  return bears(Object.assign({}, REST, {
    sy: 1 - 0.07 * h - 0.035 * q - 0.07 * loaf,
    ear: 0.4 * w - 0.55 * h - 0.4 * q,
    oL: 1 - 0.3 * q - 0.1 * w * (1 - h) + 0.12 * h,
    oR: 1 - 0.3 * q - 0.1 * w * (1 - h) + 0.12 * h,
    bl: inLove() ? 0.4 * w : 0,
    lx: -6 * loaf + 3 * h,
    rx: 6 * loaf - 3 * h,
    gy: 1.5 * q,
  }));
}

// ---- the hand comes near ----

// Only what Tab is told anyway: where the pointer is while it is on Tab. v: how fast, in units for each second.
const hand = { on: false, x: 0, y: 0, t: 0, since: 0, slow: 0, v: 0, n: 0, how: "", timer: null, rushed: -1e9 };
function handComes(x, y) {
  const dt = Clock.now - hand.t;
  if (!hand.on) Object.assign(hand, { on: true, since: Clock.now, slow: Clock.now, v: 0, n: 0, how: "" });
  else if (dt <= 0) return;
  else {
    const v = (Math.hypot(x - hand.x, y - hand.y) / Math.min(dt, 250)) * 1000;
    hand.v = hand.n ? mix(hand.v, v, 1 - Math.exp(-dt / 45)) : v;
    hand.n++;
    if (hand.v > 420) hand.slow = Clock.now;
  }
  hand.x = x;
  hand.y = y;
  hand.t = Clock.now;
}
const handSpeed = () => (Clock.now - hand.t > 110 ? 0 : hand.v);
function handGoes() {
  hand.on = false;
  hand.how = "";
  if (hand.timer) Clock.cancel(hand.timer);
  hand.timer = null;
}
// What to make of it. The same hand means something else to somebody who has just been thrown at a wall.
function readHand(r) {
  const v = handSpeed(),
    calm = Clock.now - hand.slow,
    here = Clock.now - hand.since,
    near = Math.abs(hand.x - r.m.x) < 36;
  if (v > 1500) return "rush";
  if (wary()) return calm > 1500 ? "maybe" : "shrinks";
  if (shy()) return calm > 1700 && near ? "sniffs" : "distance";
  if (calm < 420 || !near) return "looks";
  if (!fond()) return calm > (isCurious() ? 650 : 1300) ? "sniffs" : "looks";
  return here > 5200 && v < 30 ? "rests" : "leans";
}
const TOWARDS = {
  // Pulls its head in, and is itself again a moment later.
  rush(r, u, s) {
    const h = 0.35 + feels().hurt;
    hand.rushed = Clock.now;
    if (inLove() && !wary()) {
      r.to({ gx: 7 * s, ear: 0.7 });
      r.kick({ ear: 7 });
      return;
    }
    r.to({ gx: 8 * s, b: -11 * s * h, t: -4 * s * h, sy: 1 - 0.16 * h, ear: -0.5 * h, oL: 1.1 + 0.3 * h, oR: 1.1 + 0.3 * h, lx: 4 * h, rx: -4 * h });
  },
  // Leans away from it, and does not let it out of its sight.
  shrinks(r, u, s) {
    r.to({ gx: u * 8, gy: 1, b: -10 * s, t: -3 * s, sy: 0.89, ear: -0.5, oL: 1.22, oR: 1.22, brow: -0.5, bl: 0 }, 0.8);
  },
  // It stays where it is. It does not grab. Perhaps it means no harm.
  maybe(r, u, s) {
    r.to({ gx: u * 7, gy: 0, b: -3 * s, t: -1 * s, sy: 0.96, ear: 0.1, oL: 1.05, oR: 1.05, brow: -0.2 }, 0.35);
  },
  // They do not know each other yet. Looks, but keeps its distance.
  distance(r, u) {
    r.to({ gx: u * 7, gy: 0, b: u * -6, t: u * -2, ear: 0.5, oL: 1.2, oR: 1.2, sy: 0.96 });
  },
  // Stretches towards it, a little at a time.
  sniffs(r, u, s) {
    r.to({ gx: u * 7, gy: -2, b: 9 * s, t: 2 * s, ear: 0.8, oL: 1.05, oR: 1.05, sy: 1.05, ax: 2 * s }, 0.4);
    for (let i = 0; i < 3; i++) r.later(420 + i * 170, () => r.kick({ sy: i % 2 ? -0.5 : 0.6, ear: 2 }));
  },
  looks(r, u) {
    const v = clamp((40 - (hand.y - r.fl)) / 40, -1, 1);
    r.to({ gx: u * 7, gy: v * 5, b: u * 8, t: u * 3, ear: 0.95, oL: 1.1, oR: 1.1, sy: 1.04 });
  },
  // It knows what comes now, and closes its eyes before it is there.
  leans(r, u, s) {
    r.to({ gx: u * 4, gy: -1, b: u * 9 + 2 * s, t: u * 3, ear: 0.15, oL: 0, oR: 0, c: -1, sy: 1.06, bl: inLove() ? 0.85 : 0.45 }, 0.45);
  },
  // It is still there. Good. Then one can stay like this.
  rests(r, u, s) {
    r.to({ b: u * 7 + 3 * s, t: u * 3, ear: -0.2, oL: 0, oR: 0, c: 0.6, sy: 0.96, bl: 0.4 }, 0.3);
  },
};
const FOLLOWS = new Set(["looks", "distance", "shrinks"]);
// Called again while the hand is there, because a hand that does not move says nothing. calm: whether Tab has time for it.
function attends(r, calm) {
  if (hand.timer) Clock.cancel(hand.timer);
  hand.timer = null;
  if (!hand.on) return;
  if (!calm()) {
    hand.how = "";
    return;
  }
  const how = Clock.now - hand.rushed < 700 && hand.how === "rush" ? "rush" : readHand(r),
    u = clamp((hand.x - r.m.x) / 50, -1, 1),
    s = u < 0 ? -1 : 1;
  if (how !== hand.how || (FOLLOWS.has(how) && Math.abs(u - hand.u) > 0.04)) {
    if (how === "leans" && hand.how !== how) warms(0.05, 0.95);
    hand.how = how;
    hand.u = u;
    TOWARDS[how](r, u, s);
  }
  // A calm hand is the best argument.
  if (how === "maybe") {
    feels();
    feel.hurt *= 0.985;
  }
  // Whatever it does now it can go on doing without being asked.
  if (how === "rests" || Clock.now - hand.since > 60000) return;
  hand.timer = Clock.after(120, () => attends(r, calm));
}

// ---- what the hand has done ----

// It leans into the hand and rubs itself on it.
function* nuzzles(r) {
  const s = hand.x < r.m.x ? -1 : 1;
  r.to(pose({ gx: 3 * s, oL: 0.5, oR: 0.5, ear: 0.4, sy: 0.97, bl: 0.4 }), 0.7);
  yield r.w8(170);
  r.to({ b: 9 * s, t: 3 * s, oL: 0, oR: 0, c: -1, sy: 1.06, ear: 0.05, bl: 0.9 }, 0.5);
  yield r.w8(420);
  const x = r.m.x,
    n = inLove() ? 3 : 2;
  for (let i = 0; i < n; i++) {
    r.tw("x", clamp(x + 7 * s, r.lo, r.hi), 380);
    r.to({ b: 3 * s, t: -1 * s, sy: 1.01, ex: -3, ey: 5 }, 0.45);
    yield r.w8(400);
    r.tw("x", x, 380);
    r.to({ b: 10 * s, t: 4 * s, sy: 1.07, ex: 0, ey: 0 }, 0.45);
    // It hums. One can see that.
    for (let k = 0; k < 4; k++) {
      r.kick({ sy: k % 2 ? 0.22 : -0.22 });
      yield r.w8(100);
    }
  }
  if (inLove()) r.fx("heart", { x: 60 + 34 * s, y: 34, vy: -24, sway: 5, s: 0.85, life: 1.5 });
  r.to({ b: 2 * s, t: 0, sy: 0.95, c: 0.7 }, 0.3);
  yield r.w8(800);
  r.to({ bl: 0.35 });
  for (const o of [0.3, 0.6, 0.85]) {
    r.to({ oL: o, oR: o });
    yield r.w8(110);
  }
  rest(r);
  yield r.w8(350);
}
// It does not trust that yet. Then it does, a little.
function* thaws(r) {
  const s = hand.x < r.m.x ? -1 : 1;
  r.squeeze = true;
  r.to(pose({ sy: 0.82, b: -8 * s, t: -3 * s, ear: -0.7, lx: 5, rx: -5 }), 1.2);
  yield r.w8(520);
  // Nothing has happened?
  r.squeeze = false;
  r.to({ oL: s < 0 ? 0.55 : 0, oR: s < 0 ? 0 : 0.55, gx: 6 * s, c: 0.3, sy: 0.86 });
  yield r.w8(650);
  r.to({ oL: 1.05, oR: 1.05, brow: -0.4, sy: 0.92, b: -3 * s, t: -1 * s, lx: 0, rx: 0, ear: -0.2 }, 0.45);
  yield r.w8(700);
  r.blink();
  if (wary()) {
    // Not today. But it does not move away either.
    r.to({ gx: 3 * s, brow: -0.2 }, 0.4);
    yield r.w8(700);
  } else {
    // The air goes out of it, and it leans over.
    r.to({ sy: 1.05, ear: 0.2, gx: 4 * s, brow: 0 }, 0.4);
    yield r.w8(520);
    r.to({ sy: 0.94, b: 7 * s, t: 2 * s, oL: 0, oR: 0, c: 0.8, bl: 0.5 }, 0.35);
    yield r.w8(1300);
  }
  rest(r);
  yield r.w8(400);
}
// That was not nice. Turns its back, stands there very straight, taps with one foot, looks over its shoulder, and lets it go.
function* ruffled(r) {
  const s = hand.x < r.m.x ? -1 : 1;
  r.to(pose({ oL: 0.75, oR: 0.75, brow: 0.7, ear: -0.5, sy: 0.93, gx: 5 * s }), 0.8);
  yield r.w8(700);
  r.to({ gx: 0, brow: 0.3 });
  yield turn(r, 1, 460);
  // As tall as it gets, and as stiff as a board. Only the corner hangs.
  r.to({ sy: 1.09, ear: -0.7, b: 0 }, 0.6);
  yield r.w8(620);
  // Hmpf.
  r.fx("puff", { x: 60 + 30 * s, y: 36, vx: 22 * s, vy: -10, drag: 1.5, s: 1, grow: 0.5, life: 0.9 });
  r.to({ sy: 0.96 }, 0.7);
  yield r.w8(620);
  // One foot taps. The rest of it does not move.
  const foot = s > 0 ? "ly" : "ry";
  for (let i = 0; i < 5; i++) {
    r.to({ [foot]: -8 }, 1.4);
    yield r.w8(130);
    r.to({ [foot]: 0 }, 1.6);
    S.pat();
    yield r.w8(170);
  }
  yield r.w8(500);
  // Some way off is better. It walks, it does not flee.
  if (feels().hurt > 0.45) {
    const to = clamp(r.m.x - s * rnd(110, 190), r.lo, r.hi);
    yield turn(r, 2, 420);
    r.m.turn = 0;
    if (Math.abs(to - r.m.x) > 40) yield go(r, to, { v: 70, rate: 9, ear: -0.4, sy: 0.96 });
    r.to({ ear: -0.4 });
    yield r.w8(400);
  } else {
    // Is it still there?
    r.to({ gx: 5 * s, oL: 0.7, oR: 0.7 });
    yield turn(r, 0.34, 420);
    r.kick({ ear: 5 });
    yield r.w8(520);
    yield turn(r, 1, 300);
    yield r.w8(650);
    yield turn(r, 2, 480);
    r.m.turn = 0;
  }
  r.to({ gx: 6 * s, oL: 0.8, oR: 0.95, brow: 0.25, ear: -0.3 }, 0.6);
  yield r.w8(800);
  r.to({ sy: 1.05, oL: 0, oR: 0, c: 0.4, brow: 0 }, 0.35);
  yield r.w8(650);
  r.to({ sy: 0.94 }, 0.35);
  yield r.w8(600);
  rest(r);
  yield r.w8(400);
}
