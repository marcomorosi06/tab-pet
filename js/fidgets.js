// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does with itself when it does nothing. There are no finished little scenes in here but gestures, each of them with a few numbers: how large, how
// often, how fast, and to which side. What it feels says which ones come to its mind, and it strings them together as it likes.

// in: which feelings it goes with, and how well. loud: it takes room, and is not for those who want it quiet. far: how much room.
// k: how large, 1 is normal. s: to which side. n: how often. ms: how long one beat takes.
const GESTURES = {
  // From one foot to the other.
  sways: { in: { joy: 1, fond: 1.2, bored: 0.7 }, *does(r, { k, s, n, ms }) {
    const m = mood(),
      sings = feelsLike("joy") + feelsLike("fond") > 0.5;
    for (let i = 0; i < n + 2; i++) {
      const q = i % 2 ? -s : s;
      r.to({ b: 7 * k * q, t: 2.4 * k * q, [q > 0 ? "ly" : "ry"]: -5 * k, [q > 0 ? "ry" : "ly"]: 0, sy: m.sy + 0.02, gx: 2 * q }, 0.55);
      if (sings && i % 2 === 0) r.fx("note", { x: 60 + 34 * q, y: 28, vx: 6 * q, vy: -24, sway: 5, s: rnd(0.65, 0.9), life: 1.3 });
      yield r.w8(ms * 1.7);
    }
  } },
  // Beats time, or is waiting for something.
  taps: { in: { cross: 1.2, bored: 1, joy: 0.4 }, *does(r, { k, s, n, ms }) {
    const f = s > 0 ? "r" : "l";
    r.to({ b: -3 * s, gx: -3 * s, gy: feelsLike("cross") > 0.3 ? 0 : -3 }, 0.7);
    yield r.w8(200);
    for (let i = 0; i < n * 2 + 2; i++) {
      r.to({ [f + "y"]: i % 2 ? 0 : -9 * k, [f + "x"]: 2 * s }, 1);
      if (i % 2) r.kick({ ear: 1.4 });
      yield r.w8(ms * (i % 2 ? 0.8 : 0.55));
    }
  } },
  // Both corners up, as high as they go, and then everything down at once.
  stretches: { in: { bored: 1.2, fond: 0.4, sad: 0.3 }, *does(r, { k, s, ms }) {
    r.to({ sy: 0.93, gy: 2 }, 0.6);
    yield r.w8(ms);
    r.to({ sy: 1 + 0.13 * k, ear: 1.1, ex: 5 * k, ey: -10 * k, ax: -5 * k, ay: -12 * k, b: 4 * s, oL: 0, oR: 0, c: 0.4 }, 0.42);
    yield r.w8(ms * 3);
    for (let i = 0; i < 3; i++) {
      r.kick({ b: i % 2 ? 18 : -18 });
      yield r.w8(80);
    }
    r.to({ sy: 0.95, ear: 0, ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 0.8, oR: 0.8 }, 0.7);
    yield r.w8(ms * 1.6);
  } },
  // Who knows?
  shrugs: { in: { wonder: 1, bored: 0.6, shame: 0.5, cross: 0.3 }, *does(r, { k, s, n, ms }) {
    for (let i = 0; i < Math.min(2, n - 1); i++) {
      r.to({ ax: -9 * k, ay: -11 * k, ex: 8 * k, ey: -5 * k, ear: 0.95, sy: 0.965, t: 4 * s, gx: 5 * s, gy: -3 }, 0.9);
      yield r.w8(ms * 2.2);
      r.to({ ax: 0, ay: 0, ex: 0, ey: 0, ear: 0.2, sy: 1, t: 0 }, 0.8);
      yield r.w8(ms * 0.9);
      s = -s;
    }
  } },
  bounces: { in: { joy: 1.2, wonder: 0.6 }, *does(r, { k, n, ms }) {
    for (let i = 0; i < n + 1; i++) {
      r.to({ sy: 1 - 0.1 * k, lx: -3, rx: 3 }, 1.1);
      yield r.w8(ms * 0.55);
      r.to({ sy: 1 + 0.06 * k, lx: 0, rx: 0, ear: 0.7 }, 1.1);
      yield r.w8(ms * 0.55);
    }
  } },
  // It is too much joy to stay on the ground.
  hopsAbout: { loud: true, far: 60, in: { joy: 1.1, pride: 0.3 }, *does(r, { k, s, n, ms }) {
    for (let i = 0; i < n; i++) {
      r.to({ sy: 0.86, b: -4 * s }, 1.1);
      yield r.w8(ms * 0.5);
      r.to({ sy: 1.07, b: 8 * s * k, ax: -5, ay: -8 * k, ex: 5, ey: -8 * k, ear: 1.05, oL: 0, oR: 0, c: -1 }, 1.1);
      r.jump(130 + 70 * k);
      r.tw("x", clamp(r.m.x + 17 * s * k, r.lo, r.hi), 300);
      yield r.w8(ms * 1.6);
      s = i % 2 ? s : -s;
    }
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
    dust(r, 2);
  } },
  // Once round itself.
  spins: { loud: true, in: { joy: 0.9, pride: 0.8, bored: 0.5 }, *does(r, { k, s, ms }) {
    r.to({ sy: 0.88, b: -7 * s, [s > 0 ? "ax" : "ex"]: -8 * s, gx: -4 * s }, 1);
    yield r.w8(ms);
    r.to({ sy: 1.08, b: 0, ax: -9, ay: -5, ex: 9, ey: 2, ear: 1, gx: 0 }, 1);
    S.glide();
    yield r.tw("turn", k > 1.05 ? 4 : 2, k > 1.05 ? 820 : 520, ease);
    r.m.turn = 0;
    r.to({ sy: 0.94, ax: 0, ay: 0, ex: 0, ey: 0, ear: 0.4 }, 0.9);
    yield r.w8(ms);
    if (k > 1.05) {
      // That was once too often.
      for (let i = 0; i < 4; i++) {
        r.to({ b: (i % 2 ? -8 : 8) * s, gx: (i % 2 ? 5 : -5), oL: 0.7, oR: 1.1 }, 0.6);
        yield r.w8(170);
      }
      r.blink();
    }
  } },
  // Is there something under it?
  looksUnder: { in: { wonder: 1.2, bored: 0.6 }, *does(r, { k, s, ms }) {
    const f = s > 0 ? "r" : "l";
    r.to({ gx: 5 * s, gy: 7, b: 5 * s }, 0.8);
    yield r.w8(ms * 1.6);
    r.to({ [f + "x"]: 9 * s * k, [f + "y"]: -15 * k, b: 13 * s, t: -3 * s, oL: 1.2, oR: 1.2, ear: 0.9 }, 0.7);
    yield r.w8(ms * 3);
    r.kick({ ear: 6 });
    yield r.w8(ms * 1.4);
    r.to({ [f + "x"]: 0, [f + "y"]: 0, b: 0, t: 0, gy: 0 }, 0.9);
    yield r.w8(ms);
  } },
  // On one foot. That is harder than it looks, and does not always work.
  balances: { loud: true, in: { bored: 1, joy: 0.6, pride: 0.6, wonder: 0.3 }, *does(r, { k, s, n, ms }) {
    const f = s > 0 ? "r" : "l";
    r.to({ [f + "x"]: 7 * s, [f + "y"]: -19 * k, t: -4 * s, ax: -13, ay: 3, ex: 13, ey: 6, ear: 1, gx: 0, gy: 2, sy: 1.02 }, 0.8);
    yield r.w8(ms * 1.5);
    const falls = Math.random() < (isClumsy() ? 0.6 : 0.3);
    for (let i = 0; i < n * 2 + (falls ? 0 : 2); i++) {
      const q = i % 2 ? 1 : -1;
      r.to({ b: q * (3 + i * (falls ? 1.6 : 0.3)), t: -4 * s + q * (1 + i * (falls ? 0.8 : 0.1)), ay: 3 + q * 7, ey: 6 - q * 7, oL: 1.1 + i * 0.03, oR: 1.1 + i * 0.03 }, 0.8);
      yield r.w8(ms * 0.9);
    }
    if (falls) {
      yield* stumbles(r, -s);
      return moved("shame", 0.3);
    }
    r.to({ [f + "x"]: 0, [f + "y"]: 0, t: 0, b: 0, ax: -4, ay: -9, ex: 4, ey: -8, ear: 1.05, oL: 0, oR: 0, c: -1 });
    moved("pride", 0.25);
    yield r.w8(ms * 3);
  } },
  // There is a small stone, or was.
  scuffs: { in: { sad: 1.1, bored: 0.9, shame: 0.8 }, *does(r, { k, s, ms }) {
    const f = s > 0 ? "r" : "l";
    r.to({ gx: 4 * s, gy: 6, b: 4 * s, sy: 0.98 }, 0.6);
    yield r.w8(ms * 2);
    r.to({ [f + "x"]: -7 * s, [f + "y"]: -5 }, 0.8);
    yield r.w8(ms);
    r.to({ [f + "x"]: 13 * s * k, [f + "y"]: -8 * k }, 1.3);
    r.fx("bit", { x: 60 + 40 * s, y: 107, vx: 150 * s * k, vy: -90 * k, g: 520, vr: 400 * s, col: "#8b93ad", s: 0.8, life: 0.85 });
    yield r.w8(ms * 0.8);
    r.to({ [f + "x"]: 0, [f + "y"]: 0, gx: 7 * s, gy: 3 }, 0.8);
    yield r.w8(ms * 3);
    r.blink();
  } },
  // Circles on the ground, with one foot.
  drawsRound: { in: { shame: 1.3, bored: 0.7, fond: 0.5 }, *does(r, { k, s, n, ms }) {
    const f = s > 0 ? "r" : "l";
    r.to({ gx: 4 * s, gy: 6, b: 3 * s, t: 1.5 * s }, 0.6);
    yield r.w8(ms);
    yield r.fn("rounds", ms * 2.4 * n, (p) => {
      const q = p * n * 6.283;
      r.g[f + "x"] = Math.sin(q) * 8 * s * k * Math.min(1, p * 6, (1 - p) * 6);
      r.g[f + "y"] = -(3 + 3 * Math.cos(q)) * k * Math.min(1, p * 6, (1 - p) * 6);
    }, lin);
    r.to({ [f + "x"]: 0, [f + "y"]: 0 });
  } },
  huffs: { in: { cross: 1.3, bored: 0.3 }, *does(r, { k, s, ms }) {
    r.to({ sy: 1 + 0.05 * k, ear: 0.3, gx: 3 * s }, 0.6);
    yield r.w8(ms * 1.8);
    r.burst("steam", 2, (i) => ({ x: i ? 98 : 22, y: 84, vx: i ? 26 : -26, vy: -7, s: 0.8 * k, life: 0.7 }));
    r.to({ sy: 0.94, gx: -4 * s }, 1.1);
    yield r.w8(ms * 2.4);
  } },
  stamps: { loud: true, in: { cross: 1.2 }, *does(r, { k, s, n, ms }) {
    const f = s > 0 ? "r" : "l";
    for (let i = 0; i < Math.min(3, n); i++) {
      r.to({ [f + "y"]: -17 * k, [f + "x"]: 4 * s, b: -5 * s }, 1.1);
      yield r.w8(ms * 0.9);
      r.to({ [f + "y"]: 0, [f + "x"]: 0, b: 3 * s }, 1.6);
      yield r.w8(70);
      r.kick({ sy: -2.4 * k, ear: 6 });
      dust(r, 1, s);
      S.pat();
      yield r.w8(ms * 0.8);
    }
  } },
  shivers: { in: { fear: 1.2 }, *does(r, { k, n, ms }) {
    r.to({ sy: 0.94, lx: 4, rx: -4, ax: 3, ay: 3, ear: -0.4 }, 0.9);
    yield* tremble(r, 5 + n * 2);
    r.to({ lx: 0, rx: 0, ax: 0, ay: 0 });
    yield r.w8(ms);
  } },
  // Was that a sound?
  peersAbout: { in: { fear: 1.2, wonder: 1 }, *does(r, { k, s, n, ms }) {
    for (let i = 0; i < n; i++) {
      const wide = 7 - i * 0.8;
      r.to({ gx: wide * s, gy: -1 }, 1);
      yield r.w8(90);
      r.to({ b: wide * 0.9 * s * k, t: 1.5 * s, ear: 0.8 }, 0.9);
      yield r.w8(ms * rnd(1.2, 2.6));
      s = -s;
    }
    r.blink();
  } },
  sighs: { in: { sad: 1.2, fond: 0.6, bored: 0.9, shame: 0.4 }, *does(r, { k, ms }) {
    yield* breathes(r, 1.2 + 0.6 * k);
    if (feelsLike("sad") > 0.3) r.fx("steam", { x: 84, y: 86, vx: 12, vy: -9, s: 0.6, life: 0.9 });
    yield r.w8(ms);
  } },
  slumps2: { in: { sad: 1.1, bored: 0.4 }, *does(r, { k, s, ms }) {
    r.to({ b: 8 * s * k, sy: 0.92, gy: 6, gx: 2 * s, ear: -0.7, lx: -4, rx: 4 }, 0.4);
    yield r.w8(ms * 7);
    r.to({ gx: -3 * s, gy: 5 }, 0.6);
    yield r.w8(ms * 3);
  } },
  // As tall as it can be. One looks at it, no doubt.
  swells2: { in: { pride: 1.4 }, *does(r, { k, s, ms }) {
    r.to({ sy: 1.03 + 0.06 * k, gy: -3, gx: 3 * s, ear: 0.9, lx: -3, rx: 3, b: -3 * s }, 0.5);
    yield r.w8(ms * 3);
    r.fx("twinkle", { x: 60 + 26 * s, y: 38, vy: 0, s: rnd(0.8, 1.1), life: 0.6 });
    r.to({ gx: -3 * s, b: 3 * s });
    yield r.w8(ms * 3);
  } },
  bows: { in: { pride: 1, joy: 0.5, fond: 0.3 }, *does(r, { k, s, ms }) {
    r.to({ sy: 1.05, gy: -2, ex: 9, ey: 2, ear: 1 }, 0.8);
    yield r.w8(ms * 1.3);
    r.to({ sy: 0.8 - 0.06 * k, b: 9 * s, gy: 6, oL: 0, oR: 0, c: -0.7, ex: -4, ey: 20 }, 0.7);
    yield r.w8(ms * 2.6);
    r.to({ sy: 1.02, b: 0, gy: 0, oL: 1, oR: 1, ex: 0, ey: 0 }, 0.8);
    yield r.w8(ms);
  } },
  // Both corners over its head, together and apart.
  claps: { in: { joy: 1.1, pride: 0.2 }, *does(r, { k, n, ms }) {
    for (let i = 0; i < n * 2 + 2; i++) {
      const q = i % 2;
      r.to({ ex: q ? -10 : 10 * k, ey: q ? -12 : -4, ax: q ? 9 : -10 * k, ay: q ? -20 : -8, ear: 1.15, sy: q ? 1.05 : 0.98 }, 1.2);
      if (q) S.pat();
      yield r.w8(ms * 0.5);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, sy: 1 });
    yield r.w8(ms * 0.6);
  } },
  // There is something in the air.
  sniffs: { in: { wonder: 1.1, joy: 0.2 }, *does(r, { s, n, ms }) {
    r.to({ gx: 5 * s, gy: -5, b: 6 * s, ear: 0.9, sy: 1.03 }, 0.7);
    yield r.w8(ms * 1.4);
    for (let i = 0; i < n + 1; i++) {
      r.kick({ sy: 1.5 });
      r.to({ gx: (5 + (i % 2)) * s });
      yield r.w8(ms * 0.55);
    }
    r.to({ b: 0, gx: 0, gy: 0 });
  } },
  // To and fro. It thinks better like that, or gets angrier.
  paces: { loud: true, far: 90, in: { cross: 0.9, bored: 0.8, wonder: 0.7, pride: 0.6 }, *does(r, { k, s, n }) {
    const x = r.m.x,
      far = 38 + 34 * k;
    for (let i = 0; i < Math.min(3, n); i++) {
      yield go(r, clamp(x + far * s, r.lo, r.hi), { v: 58 * (1 + 0.5 * feelsLike("cross")), gy: 4 });
      yield r.w8(rnd(90, 420));
      s = -s;
    }
    yield go(r, x, { v: 58 });
  } },
  // Dances, a little. Nobody has said that anybody is looking.
  grooves: { loud: true, in: { joy: 1, pride: 0.3, bored: 0.4 }, *does(r, { k, s, n, ms }) {
    const arms = Math.random() < 0.5;
    for (let i = 0; i < n * 2 + 4; i++) {
      const q = i % 2 ? -s : s;
      r.to({ b: 6 * q * k, sy: i % 2 ? 1.04 : 0.95, lx: q > 0 ? -5 : 0, rx: q > 0 ? 0 : 5, ly: q > 0 ? -6 * k : 0, ry: q > 0 ? 0 : -6 * k, ear: 0.9 }, 1);
      if (arms) r.to({ ax: q > 0 ? -9 : 0, ay: q > 0 ? -13 * k : 0, ex: q > 0 ? 0 : 9, ey: q > 0 ? 0 : -13 * k }, 1);
      if (i % 4 === 0) r.fx("note", { x: 60 + 36 * q, y: 26, vx: 8 * q, vy: -24, sway: 5, s: 0.8, life: 1.2 });
      yield r.w8(ms);
    }
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, lx: 0, rx: 0, ly: 0, ry: 0 });
  } },
  // It looks at you, for quite a while.
  gazes: { in: { fond: 1.3 }, *does(r, { k, s, ms }) {
    r.to({ gx: 0, gy: -1, b: 0, t: 2.4 * s * k, ear: 0.5 }, 0.5);
    yield r.w8(ms * 3);
    yield* slowBlink(r);
    if (fond() && Math.random() < 0.5) r.fx("heart", { x: 90, y: 32, vy: -24, sway: 5, s: 0.7, life: 1.3 });
    yield r.w8(ms * 1.6);
  } },
  hides: { in: { shame: 1, fear: 0.7 }, *does(r, { k, s, ms }) {
    // As small as it can be. One eye looks whether that helps.
    r.to({ sy: 0.84, gy: 5, gx: -4 * s, ear: -0.8, lx: 5, rx: -5, oL: 0, oR: 0, c: 0.5 }, 0.8);
    yield r.w8(ms * 3.4);
    r.to({ [s > 0 ? "oL" : "oR"]: 0.9, gx: 3 * s, gy: 1 }, 0.8);
    yield r.w8(ms * 2);
    r.blink();
    yield r.w8(ms);
    r.to({ lx: 0, rx: 0, oL: 1, oR: 1 });
  } },
  // Takes what is on its head, and puts it right.
  rightsHat: { in: { pride: 0.8, bored: 0.6, shame: 0.3 }, when: (r) => !!r.hat.kind && !r.hat.up, much: (r) => 1 + Math.abs(r.hat.skew || 0) * 1.5, *does(r, { ms }) {
    r.later(420, () => { r.hat.skew = 0; });
    yield* lifts(r, rnd(5, 14));
    yield r.w8(ms);
  } },
  // Off with the dust.
  brushes: { in: { cross: 0.3, pride: 0.4, bored: 0.3 }, *does(r, { s, n, ms }) {
    r.to({ gy: 5, gx: 4 * s, b: 5 * s }, 0.8);
    yield r.w8(ms);
    for (let i = 0; i < n * 2; i++) {
      r.to(s > 0 ? { ear: 0.95, ex: i % 2 ? 6 : 1, ey: i % 2 ? 48 : 26 } : { ax: i % 2 ? -5 : 1, ay: i % 2 ? 50 : 30 }, 1.1);
      if (i % 2) r.fx("dust", { x: 60 + 34 * s, y: 100, vx: 24 * s, vy: 8, s: 0.6, life: 0.45 });
      yield r.w8(ms * 0.55);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(ms * 0.6);
  } },
};
// How lately it has done something, so that it does not do it again at once. What is longest ago is forgotten first.
const lately = new Map();
function did(what) {
  lately.delete(what);
  lately.set(what, Clock.now);
  if (lately.size > 320) lately.delete(lately.keys().next().value);
}
// 0 just now, 1 after so many minutes, or if it has never done it.
function fresher(what, minutes = 6) {
  const t = lately.get(what);
  return t === undefined ? 1 : clamp((Clock.now - t) / (minutes * 60000), 0, 1);
}
// One out of a list, by weight, or null.
function oneOf(list) {
  let x = list.reduce((a, q) => a + Math.max(0, q[1]), 0) * Math.random();
  if (x <= 0) return null;
  for (const [what, w] of list) if (w > 0 && (x -= w) <= 0) return what;
  return list[list.length - 1][0];
}
// Whether there is room around it for something that needs that much.
function clearAround(r, far) {
  return r.m.x - far > r.lo && r.m.x + far < r.hi && !inTheWay(r).some(([a, b]) => a < r.m.x + far + 30 && b > r.m.x - far - 30);
}
function gestureFor(r, first) {
  const v = wanes(),
    quiet = !hasIdeas() || spell.calm,
    list = [];
  for (const n in GESTURES) {
    const q = GESTURES[n];
    if (n === first || (q.loud && quiet) || (q.far && !clearAround(r, q.far)) || (q.when && !q.when(r))) continue;
    let w = 0;
    for (const k in q.in) w += q.in[k] * (0.05 + v[k] ** 1.4);
    list.push([n, w * (0.08 + fresher(n)) * (q.much ? q.much(r) : 1)]);
  }
  return oneOf(list);
}
// A few of them in a row, with a look here and there, and never quite the same.
function* improvises(r) {
  const v = wanes(),
    stirred = clamp(v.joy + v.cross + v.fear + v.wonder - v.sad - v.bored, -1, 1);
  let last = "",
    s = pick([-1, 1]);
  if (Math.random() < 0.3) {
    r.to({ gx: rnd(3, 7) * s, gy: rnd(-5, 4), ear: 0.5 }, 0.8);
    yield r.w8(rnd(350, 1100));
  }
  for (let i = 0, n = Math.random() < 0.38 ? 2 : 1; i < n; i++) {
    const what = gestureFor(r, last);
    if (!what) break;
    did(what);
    last = what;
    if (Math.random() < 0.6) s = -s;
    yield* GESTURES[what].does(r, { k: clamp(soul.big * rnd(0.75, 1.25), 0.6, 1.4), s, n: pick([2, 2, 3, 3, 4]), ms: rnd(190, 260) * (1 - 0.16 * stirred) });
    r.to({ gx: 0, gy: 0 });
  }
  if (Math.random() < 0.5) r.blink();
  rest(r);
  yield r.w8(260);
}
