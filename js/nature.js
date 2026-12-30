// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What kind of a sheet it is. One word, found by chance at the first start and kept, so that it is the same Tab tomorrow. It says
// nothing about the user. One is not told: one sees it from how it walks, what it likes to do, and what goes wrong.

// pace: how fast it walks. nap: how long it stays awake. sleep: how long it sleeps. waits: how long it leaves its things alone.
// falls: how often the house of cards does not stand. likes: scenes that it does more often, or less. plots: the same for what
// it has going on. vain: what it does in front of a mirror.
const NATURES = {
  lazy: {
    pace: 0.84,
    nap: 0.65,
    sleep: 1.5,
    waits: 1.25,
    falls: 0.35,
    likes: { sit: 1.8, read: 1.6, coffee: 1.8, yawn: 2, beach: 1.6, swing: 1.5, run: 0.3, hops: 0.4, cartwheel: 0.3, backflip: 0.4, climb: 0.5, dance: 0.6, tiptoe: 0.5, vanity: 1.3 },
    plots: { novel: 2, kite: 1.4, letter: 1 },
    vain: { wink: 2, profiles: 1.5, kiss: 1.4, breath: 1.4, catwalk: 0.3, flex: 0.3, hats: 0.7 },
  },
  curious: {
    pace: 1.1,
    nap: 1.2,
    sleep: 0.85,
    waits: 0.85,
    falls: 0.3,
    likes: { visit: 1.6, lurk: 1.6, perch: 1.5, tiptoe: 2, idea: 2, climb: 1.4, bubbles: 1.5, walk: 1.4, sit: 0.7, splat: 0.4, vanity: 1.2 },
    plots: { flowerpot: 1.8, puzzle: 2, letter: 1.4 },
    vain: { other: 2.5, talk: 1.6, behind: 1.6, breath: 1.4, hats: 1.3 },
  },
  clumsy: {
    pace: 1,
    nap: 1,
    sleep: 1,
    waits: 1,
    falls: 0.75,
    likes: { cartwheel: 1.6, bum: 2, sneeze: 1.6, hiccups: 1.8, splat: 1.8, drip: 1.6, ball: 1.4, tiptoe: 0.6, cool: 0.6 },
    plots: { tower: 2, kite: 1.6 },
    vain: { flex: 1.8, catwalk: 1.8, hats: 1.6, corner: 1.3, kiss: 0.6 },
  },
};
const nature = { name: "" };
function isLazy() {
  return nature.name === "lazy";
}
function isCurious() {
  return nature.name === "curious";
}
function isClumsy() {
  return nature.name === "clumsy";
}
// One number of it, or 1 as long as it is nobody in particular.
const nat = (key) => (NATURES[nature.name] ? NATURES[nature.name][key] : 1);
const natLikes = (key, n) => (NATURES[nature.name] && NATURES[nature.name][key][n]) || 1;
// As it stands there. Only a little: one notices it without knowing why.
const BEARING = {
  lazy: { sy: -0.012, oL: -0.12, oR: -0.12 },
  curious: { ear: 0.2, sy: 0.008 },
  clumsy: { ear: -0.14, oR: 0.05, ly: -1.4 },
};
function bears(p) {
  const q = BEARING[nature.name];
  if (!q) return p;
  const o = Object.assign({}, p);
  for (const n in q) o[n] += q[n];
  return o;
}

// Over its own foot. There was nothing there. d: where it was going.
function* stumbles(r, d) {
  r.to({ ga: 0 });
  r.kick({ ear: 7 });
  r.to({ b: 24 * d, t: 8 * d, oL: 1.55, oR: 1.55, ear: 1.2, [d > 0 ? "lx" : "rx"]: 9 * d, sy: 0.97 }, 1.1);
  r.tw("x", clamp(r.m.x + 24 * d, r.lo, r.hi), 230, out);
  yield r.w8(210);
  // Catches itself, with too much of it, and once the other way.
  r.to({ b: -13 * d, t: -5 * d, lx: 0, rx: 0, sy: 1.07, ax: -7 * d, ay: -6 }, 1.1);
  yield r.w8(200);
  r.jump(120);
  r.to({ b: 6 * d, t: 2 * d, ax: 0, ay: 0 });
  yield r.w8(210);
  S.step(1);
  r.to({ b: 0, t: 0, sy: 0.94 });
  yield r.w8(230);
  // What was that?
  r.to({ gx: -7 * d, gy: 5, sy: 1, oL: 1.15, oR: 1.15 });
  yield r.w8(620);
  r.blink();
  yield r.w8(230);
  // Has anybody seen it?
  r.to({ gx: 0, gy: 0, ear: 0.3, bl: 0.5, oL: 1, oR: 1 });
  yield r.w8(480);
  r.to({ gx: 5 * d, ear: 1, bl: 0 });
  yield r.w8(160);
}
// Something down there. It has a look at that.
function* peersAt(r, s, ms = 1100) {
  r.to({ gx: 6 * s, gy: 6, ear: 1, oL: 1.2, oR: 1.2 }, 0.8);
  yield r.w8(230);
  r.to({ b: 17 * s, t: 5 * s, sy: 0.9, oL: 1.35, oR: 1.1, [s > 0 ? "rx" : "lx"]: 5 * s }, 0.6);
  yield r.w8(ms * 0.55);
  r.to({ b: 20 * s, gx: 7.5 * s });
  r.kick({ ear: 4 });
  yield r.w8(ms * 0.45);
  r.blink();
  yield r.w8(150);
  r.to({ b: 0, t: 0, sy: 1.03, gy: 0, lx: 0, rx: 0, oL: 1, oR: 1 }, 0.7);
  yield r.w8(260);
}
// How it gets somewhere, if it has time.
function* walks(r, x, o = {}) {
  const d = Math.sign(x - r.m.x) || 1,
    n = Math.abs(x - r.m.x),
    p = Object.assign({}, o, { v: (o.v || 62) * nat("pace"), rate: (o.rate || 9) * nat("pace") });
  if (isLazy()) Object.assign(p, { ear: o.ear === undefined ? 0.35 : o.ear, sy: o.sy || 0.97 });
  if (isClumsy() && n > 150 && Math.random() < 0.36) {
    yield go(r, r.m.x + d * n * rnd(0.3, 0.6), p);
    yield* stumbles(r, d);
  } else if (isCurious() && n > 230 && Math.random() < 0.45) {
    yield go(r, r.m.x + d * n * rnd(0.3, 0.65), p);
    yield r.w8(120);
    yield* peersAt(r, d);
  }
  if (Math.abs(x - r.m.x) > 3) yield go(r, x, p);
}
