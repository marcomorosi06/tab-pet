// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab feels: several things at once, each of them more or less. Nobody decides which face goes with that. The face, the posture, the
// walk and the speed of everything it does are made of the mixture of the moment. So no scene looks quite the same twice, and after a
// good one Tab leaves it with a spring in its step. All of this is in memory only, fades by itself, and is gone when Tab closes.

// half: seconds until half of it is gone. face: what it does to the springs of the puppet at its strongest, on top of what a scene wants.
// pace: how much faster time runs for Tab. snap: how much tighter its springs are. big: how much larger its gestures are.
const FEELINGS = {
  joy: { half: 75, face: { c: -1.8, oL: -0.08, oR: -0.08, ear: 0.42, sy: 0.028, bl: 0.1 }, pace: 0.05, snap: 0.12, big: 0.16 },
  sad: { half: 95, face: { oL: -0.2, oR: -0.2, brow: -0.7, ear: -0.55, sy: -0.05, gy: 2.4, c: 0.2 }, pace: -0.1, snap: -0.2, big: -0.2 },
  cross: { half: 50, face: { brow: 0.85, oL: -0.12, oR: -0.12, ear: 0.12, sy: 0.012, c: 0.2 }, pace: 0.05, snap: 0.25, big: 0.1 },
  fear: { half: 30, face: { oL: 0.24, oR: 0.24, brow: -0.55, ear: -0.5, sy: -0.055 }, pace: 0.07, snap: 0.3, big: -0.14 },
  wonder: { half: 25, face: { oL: 0.16, oR: 0.16, ear: 0.6, sy: 0.022 }, pace: 0.01, snap: 0.05, big: 0.04 },
  pride: { half: 80, face: { sy: 0.055, oL: -0.16, oR: -0.16, gy: -1.5, ear: 0.3, c: -0.6 }, pace: -0.03, snap: 0.04, big: 0.14 },
  shame: { half: 45, face: { bl: 0.55, gy: 2.8, ear: -0.35, sy: -0.035, oL: -0.08, oR: -0.08 }, pace: -0.02, snap: -0.05, big: -0.18 },
  fond: { half: 130, face: { bl: 0.22, c: -1.5, t: 1.5, oL: -0.05, oR: -0.05, ear: 0.2 }, pace: -0.02, snap: -0.06, big: 0 },
  bored: { half: 240, face: { oL: -0.28, oR: -0.28, ear: -0.28, sy: -0.02, gy: 1 }, pace: -0.08, snap: -0.1, big: -0.12 },
};
// What drives out what, and how much of it.
const AGAINST = {
  joy: { sad: 0.5, cross: 0.4, fear: 0.45, bored: 0.85, shame: 0.3 },
  sad: { joy: 0.55, pride: 0.45, bored: 0.3 },
  cross: { joy: 0.6, fond: 0.3, shame: 0.4, bored: 0.7 },
  fear: { joy: 0.45, bored: 1, pride: 0.55, cross: 0.25, fond: 0.2 },
  wonder: { bored: 0.9, sad: 0.15 },
  pride: { shame: 0.75, sad: 0.35, fear: 0.4 },
  shame: { pride: 0.85, joy: 0.3 },
  fond: { cross: 0.6, fear: 0.4, sad: 0.25, bored: 0.4 },
  bored: { wonder: 0.4 },
};
// The same thing does not go equally deep with everybody.
const DEPTH = {
  lazy: { bored: 0.6, cross: 0.7, wonder: 0.8, fear: 0.8 },
  curious: { wonder: 1.5, bored: 1.5, fear: 0.85 },
  clumsy: { shame: 1.2, joy: 1.15, pride: 1.2 },
};
// The eyes, and what they do.
const EYES = new Set(["oL", "oR", "brow", "c", "gx", "gy"]);
const soul = {
  v: {}, // how much there is of each
  at: 0,
  shown: -1e9, // when the face was last put together
  face: {},
  pace: 1,
  snap: 1,
  big: 1,
  beams: -1e9, // until when it smiles with both eyes
  take: [1, 1], // no two performances are the same: how fast this one is, and how large
  sendsFor: {}, // for the tests and for the menu: who is to come, to what, and what is to happen
  from: 0, // where that comes from which frightens it or makes it angry, and until when that matters
  until: 0,
  waited: 0, // when it was last asked whether it is bored
  tells: 0, // how clearly the eyes say what it feels just now, 0 to 1
  told: 0, // which time that is
  odd: [0, 0], // the two eyes are never quite the same
  look: [0, 0], // where the eyes have wandered
  nextLook: 0,
  nextBlink: 0,
};
for (const k in FEELINGS) soul.v[k] = 0;

function wanes() {
  const s = (Clock.now - soul.at) / 1000;
  soul.at = Clock.now;
  if (s <= 0) return soul.v;
  for (const k in FEELINGS) {
    if (!soul.v[k]) continue;
    soul.v[k] *= Math.pow(0.5, s / FEELINGS[k].half);
    if (soul.v[k] < 0.015) soul.v[k] = 0;
  }
  return soul.v;
}
// Something has happened to it. n: how much, 1 is as much as there can be. x: where that comes from, if that matters.
function moved(what, n, x) {
  const v = wanes(),
    deep = (DEPTH[nature.name] || {})[what] || 1;
  n = clamp(n * deep, 0, 1);
  v[what] = clamp(v[what] + n * (1 - v[what]), 0, 1);
  for (const k in AGAINST[what]) v[k] *= 1 - AGAINST[what][k] * n;
  if (x !== undefined) {
    soul.from = x;
    soul.until = Clock.now + 9000;
  }
  soul.shown = -1e9;
  // One is to see that at once, even if it has just been standing there.
  if (n > 0.04) {
    tells(1500 + 2200 * n * rnd(0.8, 1.2), 1);
    letsSee();
  }
}
// A feeling stays, a face does not. The eyes say it for a moment, and then only a trace of it is left, until it comes up again. Nobody holds a face
// for a minute, and whoever does is uncanny. The one face goes with a blink, and the other is there.
const TRACE = 0.12;
function tells(ms, much) {
  const n = ++soul.told;
  soul.tells = much;
  soul.odd = [rnd(-0.05, 0.05), rnd(-0.05, 0.05)];
  soul.shown = -1e9;
  // Whoever is glad smiles with both eyes, and opens them again.
  const v = soul.v,
    glows = 0.62 * v.joy + 0.45 * v.fond - 0.8 * Math.max(v.sad, v.cross, v.fear);
  if (glows > 0.14 && Clock.now > soul.beams + 5000) {
    const long = Math.min(ms - 300, rnd(500, 800) + 900 * glows);
    soul.beams = Clock.now + long;
    Clock.after(long + 10, letsSee);
  }
  Clock.after(ms, () => {
    if (n !== soul.told) return;
    letsBlink();
    Clock.after(70, () => {
      if (n !== soul.told) return;
      soul.tells = 0;
      soul.odd = [0, 0];
      soul.shown = -1e9;
      letsSee();
    });
  });
}
// How long its eyes stay shut in a blink, 1 is normal. It does not need another one for a while then.
function lidTime() {
  soul.nextBlink = Clock.now + rnd(2200, 6000);
  return 1 + 0.8 * tiredness() + 0.4 * soul.v.sad + 0.3 * soul.v.bored;
}
// Now and then what it feels comes up again.
function surfaces(chance) {
  if (Math.random() > chance || soul.tells || !foremost(0.2)) return;
  tells(rnd(1100, 2600), rnd(0.55, 1));
  letsSee();
}
// Eyes do not glide. They jump, rest there, and jump again, and mostly they come back to you.
function wanders() {
  const v = soul.v,
    wide = 1 + 0.5 * v.wonder + 0.5 * v.fear - 0.4 * v.fond,
    was = soul.look;
  soul.look = Math.random() < 0.42 ? [rnd(-0.6, 0.6), rnd(-0.4, 0.4)] : [rnd(-5, 5) * wide, rnd(-2.6, 2) * wide + 1.5 * (v.sad + v.shame)];
  soul.nextLook = Clock.now + rnd(650, 2600) * (1 + 0.9 * v.bored + 0.6 * v.sad - 0.5 * v.fear);
  return Math.abs(soul.look[0] - was[0]);
}
// The same while it stands there and does nothing: a look somewhere, and back.
function looksAbout(r) {
  if (wanders() < 1.2) return;
  letsSee();
  r.later(rnd(700, 1900), () => {
    soul.look = [rnd(-0.6, 0.6), 0];
    letsSee();
  });
}
const feelsLike = (what) => wanes()[what];
// The strongest of them, or "" if there is nothing much.
function foremost(least = 0.25) {
  const v = wanes();
  let best = "";
  for (const k in v) if (v[k] >= least && (!best || v[k] > v[best])) best = k;
  return best;
}
function forgetsItself() {
  for (const k in soul.v) soul.v[k] = 0;
  soul.told++;
  soul.tells = 0;
  soul.odd = [0, 0];
  soul.look = [0, 0];
  soul.beams = -1e9;
  soul.shown = -1e9;
}

// Puts the face together. Ten times a second is enough, the springs do the rest.
function composes(r) {
  soul.shown = Clock.now;
  const v = wanes(),
    f = {};
  let pace = 0,
    snap = 0,
    big = 0;
  const clear = Math.max(TRACE, soul.tells);
  for (const k in FEELINGS) {
    // A little of it does not show yet.
    const q = v[k] < 0.08 ? 0 : v[k],
      m = FEELINGS[k];
    if (!q) continue;
    for (const n in m.face) f[n] = (f[n] || 0) + m.face[n] * q * (EYES.has(n) ? clear : mix(0.6, 1, soul.tells));
    pace += m.pace * q;
    snap += m.snap * q;
    big += m.big * q;
  }
  // Something is wrong here, but what? One eye wider than the other.
  const doubt = Math.min(v.wonder, Math.max(v.cross, v.bored)) * 0.5 * clear;
  if (doubt > 0.05) {
    f.oL = (f.oL || 0) - doubt * 0.6;
    f.oR = (f.oR || 0) + doubt * 0.5;
    f.t = (f.t || 0) + doubt * 4;
  }
  // Towards whoever has made it angry, and away from whoever has frightened it.
  if (Clock.now < soul.until) {
    const s = clamp((soul.from - r.m.x) / 60, -1, 1);
    f.b = (f.b || 0) + s * (4 * v.cross - 5 * v.fear + 3 * v.wonder);
    f.gx = (f.gx || 0) + s * 4 * Math.max(v.cross, v.fear, v.wonder);
  }
  f.oL = (f.oL || 0) + soul.odd[0];
  f.oR = (f.oR || 0) + soul.odd[1];
  const weary = tiredness();
  soul.face = f;
  soul.pace = clamp((1 + pace - 0.05 * weary) * soul.take[0], 0.86, 1.12);
  soul.snap = clamp(1 + snap - 0.12 * weary, 0.72, 1.3);
  soul.big = clamp((1 + big - 0.08 * weary) * soul.take[1], 0.74, 1.24);
}
// What it shows where a scene has no wish of its own. k: which spring, g: what the scene wants of it. 1 is all of it.
const LEAVES = { oL: 0.5, oR: 0.5, brow: 0.45, sy: 0.2, ear: 0.9, b: 12, t: 9, gx: 5, gy: 6, bl: 0.6 };
function roomFor(k, g, shut) {
  // Closed eyes stay closed. But how they are closed is a matter of the mood.
  if ((k === "oL" || k === "oR") && g < 0.3) return 0;
  if (k === "c") return shut && g > 0.2 ? 1 : 0;
  return LEAVES[k] ? clamp(1.15 - Math.abs(g - REST[k]) / LEAVES[k], 0, 1) : 1;
}
// How much of a frown is to be seen. Scenes ask for one whenever Tab aims, pulls or thinks. With black eyes on white paper that looks furious, so most of it is
// left for when there is something to be angry about: then it is cross, or the scene wants all of it.
function scowl(all, wanted) {
  if (all <= 0) return all;
  return all * mix(0.2, 0.9, Math.max(clamp((soul.v.cross - 0.14) * 3.5, 0, 1) * mix(0.25, 1, soul.tells), wanted > 0.84 ? 0.85 : 0));
}
// What the springs are to go for: what the scene wants, as large as Tab does things just now, and with what it feels. In the hand, in the air and
// on the water other laws are in force.
function feltGoals(r) {
  const q = r.q,
    g = r.g;
  for (const k in g) q[k] = g[k];
  if (Clock.now - soul.shown > 100) composes(r);
  if (r.hand || r.flight || r.afloat || r.asMenu) return q;
  const big = soul.big;
  q.b = g.b * big;
  q.t = g.t * big;
  q.ear = g.ear > -0.3 && g.ear < 1.05 ? g.ear * mix(1, big, 0.6) : g.ear;
  if (g.sy > 0.8 && g.sy < 1.2) q.sy = 1 + (g.sy - 1) * mix(1, big, 0.7);
  if (doing() !== "asleep" && !r.blankFace) {
    if (performs() && g.oL > 0.3 && g.oR > 0.3) {
      let far = 0;
      if (Clock.now > soul.nextLook) far = wanders();
      // A long way for the eyes is a good moment for a blink. And from time to time they need one anyway.
      if (Clock.now > soul.nextBlink || (far > 4 && Math.random() < 0.4)) {
        if (soul.nextBlink) r.blink();
        else soul.nextBlink = Clock.now + rnd(1500, 4000);
      }
    }
    for (const k in soul.face) q[k] += soul.face[k] * roomFor(k, g[k], Math.max(g.oL, g.oR) < 0.3);
    if (Clock.now < soul.beams && Math.min(g.oL, g.oR) > 0.7 && Math.max(g.oL, g.oR) < 1.2 && Math.abs(g.brow) < 0.2) {
      q.oL = q.oR = 0;
      q.c = -1;
    }
    q.gx += soul.look[0] * roomFor("gx", g.gx);
    q.gy += soul.look[1] * roomFor("gy", g.gy);
  }
  q.brow = scowl(q.brow, g.brow);
  q.c = clamp(q.c, -1, 1);
  // It is a sheet of paper, and its corner is loose. The wind that it makes when it runs gets under that.
  const v = Math.abs(r.goes);
  if (v > 105 && !r.form && g.ear > -0.4 && g.ear < 0.8) {
    const k = clamp((v - 105) / 260, 0, 1),
      s = Math.sign(r.goes);
    q.ear += 0.34 * k + Math.sin(r.time * 27) * 0.13 * k;
    q.ex -= s * 9 * k + Math.sin(r.time * 31 + 1) * 3.4 * k;
    q.ey += (Math.sin(r.time * 23) * 4 - 2) * k;
  }
  return q;
}

// How tight its springs are.
function tension(r) {
  return r.hand || r.flight || r.afloat ? 1 : soul.snap;
}

// It becomes what it plays. A scene does not say what it does to Tab, but one can see that in its face, and so can Tab: whoever laughs for a while is
// in a good mood afterwards.
function playsItself(r, dt) {
  const g = r.g,
    eyes = (g.oL + g.oR) / 2,
    add = (k, n) => {
      soul.v[k] = Math.min(0.85, soul.v[k] + n * dt * (1 - soul.v[k]));
    };
  if (r.blankFace || r.m.turn > 0.5 || !performs()) return;
  if (g.c < -0.5 && eyes < 0.25) add("joy", 0.11);
  // Whoever tries hard frowns, too, and that is not anger. Only a real scowl is.
  if (g.brow > 0.84) add("cross", 0.05);
  else if (g.brow < -0.35) add(eyes > 1.15 ? "fear" : "sad", 0.09);
  if (eyes > 1.35) add("wonder", 0.16);
  if (g.bl > 0.35) add(g.c < 0 ? "fond" : "shame", 0.12);
  if (r.m.weep > 0.2) add("sad", 0.2);
  if (r.m.loves > 0.3) add("fond", 0.2);
  if (r.squeeze) add("fear", 0.06);
  if (Clock.now - r.proud < 1500) add("pride", 0.25);
}

// A new scene begins. This time it is a little faster, or slower, and larger, or smaller.
function newTake() {
  soul.take = [rnd(0.95, 1.05), rnd(0.9, 1.1)];
  surfaces(0.5);
  soul.shown = -1e9;
}
// How fast time runs for it. What somebody else does with it, and what flies or falls, is not a matter of its mood.
function pulse(r) {
  return performs() && !r.hand && !r.flight && !r.toy && !handsAtIt(r) ? soul.pace : 1;
}

// ---- what happens, and what that means to it ----

// What something does to it that somebody else has done or that has happened to it. Everything that it does by itself shows in its face, see playsItself().
const MEANS = {
  happy: { joy: 0.12, fond: 0.12 },
  nuzzle: { fond: 0.25 },
  love: { fond: 0.3, joy: 0.12 },
  soothed: { fond: 0.4 },
  tickled: { joy: 0.45 },
  enough: { cross: 0.25 },
  startled: { fear: 0.3, wonder: 0.2 },
  terror: { fear: 0.85 },
  flinch: { fear: 0.3 },
  ruffled: { cross: 0.35 },
  bonked: { cross: 0.3, wonder: 0.2 },
  alarmed: { fear: 0.45 },
  upset: { sad: 0.4, cross: 0.3 },
  despairs: { sad: 0.5 },
  foul: { cross: 0.5 },
  eyes: { wonder: 0.25 },
  misses: { sad: 0.4 },
  hopes: { wonder: 0.3 },
  thanks: { fond: 0.5, joy: 0.4 },
  caught: { shame: 0.55 },
  totters: { shame: 0.25 },
  fall: { fear: 0.3 },
  dropin: { wonder: 0.3 },
  greetsback: { joy: 0.4, fond: 0.4 },
  welcome: { joy: 0.3 },
  dresses: { pride: 0.35 },
  washes: { shame: 0.1 },
  toy: { wonder: 0.5, joy: 0.2 },
  ballgame: { wonder: 0.4, joy: 0.25 },
  visit: { wonder: 0.3 },
  morning: { bored: 0.1 },
  arrives: { joy: 0.35 },
  born: { wonder: 0.7 },
};
function makesOf(name) {
  const q = MEANS[name];
  if (q) for (const k in q) moved(k, q[k]);
}
// Nothing happens. After a while that is what happens.
function bides() {
  const s = clamp((Clock.now - soul.waited) / 1000, 0, 40);
  soul.waited = Clock.now;
  if (soul.v.joy + soul.v.wonder + soul.v.fond < 0.5) moved("bored", s / 480);
}

// ---- what that makes it want to do ----

// How much more it is in the mood for something when it feels all of that. What is not in here it does as always.
const LEANS = {
  dance: { joy: 1.6 },
  hops: { joy: 1.4 },
  cartwheel: { joy: 1.2, pride: 0.6 },
  backflip: { joy: 1, pride: 0.9 },
  run: { joy: 0.7, cross: 0.8 },
  bubbles: { joy: 0.8, fond: 0.4 },
  ball: { joy: 0.7, bored: 0.6 },
  swing: { joy: 0.8, bored: 0.4 },
  crab: { joy: 0.6 },
  frog: { joy: 0.6 },
  wave: { fond: 1, joy: 0.6 },
  love: { fond: 1.8 },
  flower: { fond: 1.6 },
  gift: { fond: 1 },
  sit: { sad: 1.2, bored: 0.5 },
  walk: { cross: 0.8, sad: 0.5 },
  read: { sad: 0.5, bored: 0.9 },
  umbrella: { sad: 1.5 },
  drip: { sad: 0.8 },
  splat: { sad: 0.8 },
  cool: { pride: 1.8 },
  climb: { pride: 0.6, bored: 0.7 },
  leap: { pride: 0.6, joy: 0.6 },
  visit: { wonder: 1.1, bored: 0.8 },
  tiptoe: { wonder: 1.2, bored: 0.3 },
  idea: { wonder: 1.4, bored: 0.5 },
  doodle: { bored: 1.2, joy: 0.3 },
  twins: { bored: 0.8 },
  lurk: { fear: 1.4, shame: 1.2, wonder: 0.4 },
  stretch: { bored: 0.8 },
  bum: { joy: 0.5, bored: 0.4 },
  scissors: { bored: 0.6 },
  tinkers: { bored: 1.2, wonder: 1, joy: 0.3 },
  meets: { bored: 0.7, fond: 0.5 },
};
function leansTo(name, v) {
  const q = LEANS[name];
  if (!q) return 1;
  let w = 1;
  for (const k in q) w += q[k] * v[k];
  // Whoever is sad or afraid does not feel like dancing.
  if (q.joy > 0.5) w *= 1 - 0.75 * Math.max(v.sad, v.fear);
  return w;
}
