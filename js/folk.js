// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What everybody and everything is like. Whoever meets something asks what it is like, and not what it is called: whether it is light or heavy, whether
// it smells, breaks, holds somebody. So everybody can meet everything, and nobody has to have thought of just these two before.

// ---- things ----

// holds: how much weight it carries before something happens. frail: how easily it falls over or apart when it is touched. smells, sways, shines: how much.
// face: it looks at whoever looks at it. seat: one can sit on it. hollow: somebody small may live in it. paper: it tastes of paper.
const PLAINLY = { holds: 0.5, frail: 0.3, smells: 0, sways: 0.3, shines: 0, face: 0, seat: 0, hollow: 0, paper: 0, heavy: 0.4 };
const KINDS = {
  Pot: { holds: 0.4, frail: 0.25, smells: 1, sways: 0.6, hollow: 0.8, heavy: 0.8 },
  House: { holds: 0.12, frail: 1, sways: 0.6, hollow: 1, paper: 1, heavy: 0.05 },
  NovelBook: { holds: 1, frail: 0.05, seat: 1, paper: 1, heavy: 0.35 },
  Letter: { holds: 0.25, frail: 0.45, face: 0.3, paper: 1, heavy: 0.3 },
  Kite: { holds: 0.1, frail: 0.5, face: 1, sways: 1, paper: 0.6, heavy: 0.05 },
  Jigsaw: { holds: 0.25, frail: 0.5, paper: 0.7, heavy: 0.35 },
  Vase: { holds: 0.15, frail: 0.7, smells: 1, sways: 0.5, shines: 0.3, heavy: 0.4 },
  Mirror: { holds: 0.8, frail: 0.3, shines: 1, face: 1, heavy: 0.9 },
};
function likenessOf(t) {
  return Object.assign({}, PLAINLY, t.keeps ? KINDS[t.constructor.name] : { alive: 1 });
}
// Where it is now, half its width, how high it reaches, and where its feet are.
function reachOf(t) {
  if (t.keeps) {
    const h = t.handle();
    if (h) return { x: (h[0] + h[2]) / 2, half: (h[2] - h[0]) / 2, top: h[3], low: h[1] };
    const [w, high] = t.body();
    return { x: t.x, half: w, top: t.y + high, low: t.y };
  }
  const b = bulkOf(t) || [20, 40];
  return { x: t.x, half: b[0], top: t.y + b[1], low: t.y };
}
// Somebody has taken it away, it lies there, or it stands up there on a window. Then nobody down here can do anything with it.
// Whether there is nothing else of Tab's so close to it.
const standsAlone = (r, t, room) => !keepsakes(r).some((b) => b !== t && !!b.on === !!t.on && Math.abs(b.x - t.x) < reachOf(t).half + reachOf(b).half + room);
const isLost = (t) => !t || t.gone || t.leaving || !!(t.keeps && (t.hand || t.loose || t.fallen || t.fell || t.riding || t.folds || t.free || t.on));

// ---- who comes by ----

// Back, wing, and the other colours that a bird can have: a pigeon, a sparrow, a tit, a robin.
const FEATHERS = [["#a4a8b3", "#4f525e", "#b4b7c0", "#5f6370", "#6a6058", ""], ["#c9c4bd", "#6b6460", "#d8d3cb", "#8a7f78", "#7a6a5e", ""], ["#7fa8d6", "#3f5f8c", "#9cbde2", "#4f76aa", "#d99a4a", "#f2e4d2"], ["#d98a6a", "#7a4334", "#c9785a", "#8f5340", "#5a5750", "#f5dcc8"]];

// v, run: how fast it goes when it has time, and when it has not. bold: how much it dares. weight: what it sits on has to hold that. nose: how far in front of
// its feet its nose is, and how high. lies: how far when it lies down. The rest is what it likes to do, and how much. brings, eats: see TREATS.
const FOLK = {
  cat: { v: 100, run: 400, bold: 0.6, weight: 0.6, nose: [27, 34], lies: 32, climbs: 1, paws: 1, rubs: 1, naps: 1, plays: 0.7, hides: 0.4, aloof: 0.6, brings: "fish", eats: "fish", make: (r, x, d) => cat(r, x, r.base, { d, legs: 900 }) },
  pup: { v: 135, run: 430, bold: 0.8, weight: 0.95, nose: [38, 36], lies: 48, rubs: 0.6, paws: 0.5, naps: 0.6, plays: 1, circles: 1, fetches: 1, howls: 1, brings: "stick", eats: "bone", make: (r, x, d) => pup(r, x, r.base, { d, legs: 900 }) },
  mouse: { v: 120, run: 350, bold: 0.25, weight: 0.12, nose: [24, 11], climbs: 0.9, nibbles: 1, hides: 1, naps: 0.3, plays: 0.4, rides: 1, small: 1, brings: "acorn", eats: "cheese", make: (r, x, d) => mouse(r, x, r.base, { d, legs: 900 }) },
  duck: { v: 72, run: 210, bold: 0.55, weight: 0.35, nose: [24, 32], nibbles: 0.6, naps: 0.4, follows: 1, plays: 0.5, circles: 0.4, brings: "daisy", eats: "bread", make: (r, x, d) => quietly(r, 0.8, x, d, { flees: 210 }) },
  bird: { v: 46, run: 90, bold: 0.35, weight: 0.1, nose: [24, 28], flies: 1, climbs: 1, paws: 0.8, nibbles: 0.4, sings: 1, rides: 1, small: 1, brings: "twig", eats: "bread", make: (r, x, d) => bird(r, x, r.base + 240, pick(FEATHERS), { d, fly: true, ox: 0, legs: 900 }) },
  snail: { v: 19, run: 30, bold: 0.3, weight: 0.1, nose: [24, 16], hides: 0.6, nibbles: 0.8, naps: 0.8, small: 1, slow: 1, brings: "daisy", eats: "leaf", make: (r, x, d) => beast(r, x, r.base, [36, 10, 36, 46], drawSnail, { d, stride: 40, flees: 46, over: false, k: 0.92, sits: 99, legs: 90 }) },
  penguin: { v: 74, run: 240, bold: 0.7, weight: 0.5, nose: [14, 38], follows: 0.8, plays: 0.7, naps: 0.3, brings: "pebble", eats: "fish", make: (r, x, d) => beast(r, x, r.base, [46, 10, 46, 76], drawPenguin, { ice: 0, cold: false, flap: 0, joy: false, d, stride: 20, k: 0.86, legs: 900 }) },
};
// How the two of them get on: from -1 to 1, one number for every kind. It is as old as this session, and nobody else hears of it.
const knownTo = {};
const trusts = (w) => (knownTo[w.folk] || 0) + w.like2.bold * 0.6 + (fond() ? 0.1 : 0);
function getsToKnow(w, n) {
  knownTo[w.folk] = clamp((knownTo[w.folk] || 0) + n, -1, 1);
}
// Who might come now. Not who has just been here, and nobody whom it would be too cold for.
function whoComes(r) {
  const list = [];
  for (const n in FOLK) {
    let w = 1;
    if (n === "penguin") w = SEASON.winter() || dressed.name === "astronaut" ? 0.8 : 0.08;
    if (n === "bird" && r.Hh < 420) w = 0;
    if (n === "bird" && (dressed.name === "pirate" || dressed.name === "grandpa")) w = 1.8;
    if (n === "mouse" && dressed.name === "detective") w = 1.8;
    if (n === "cat" && dressed.name === "pharaoh") w = 1.8;
    if (n === "snail" && SEASON.winter()) w = 0.2;
    if (FOLK[n].when) w = FOLK[n].when();
    // Whoever has been treated well comes back.
    list.push([n, w * (0.08 + fresher("folk " + n, 9)) * (1 + 0.6 * (knownTo[n] || 0))]);
  }
  return oneOf(list) || "cat";
}
// While the hand is busy with Tab, with one of them or with what stands there, nobody goes home. Nor does anybody when something falls over.
const STAYSON = ["happy", "nuzzle", "love", "enough", "thaws", "tickled", "lifted", "meetsagain", "greets", "eyes", "upset", "thanks", "misses", "matches"];
function invites(r, name, x, d) {
  const w = FOLK[name].make(r, x, d);
  Object.assign(w, { folk: name, like2: FOLK[name], learned: true, stays: STAYSON, calms: (r2) => stopsThere(r2, w) });
  did("folk " + name);
  return w;
}

// ---- how they move, look and sound ----

// Goes there on its own feet. how: 1 walks, more runs, less creeps.
function* gets(r, w, x, how = 1) {
  const q = w.like2,
    far = Math.abs(x - w.x),
    v = how > 1 ? mix(q.v, q.run, clamp(how - 1, 0, 1)) : q.v * how;
  if (far < 1.5 || w.gone) return;
  w.rest = 0;
  w.sits = 99;
  if (w.low2) slide(r, w, "low2", 0, 160);
  if (w.paw) slide(r, w, "paw", 0, 120);
  w.d = Math.sign(x - w.x);
  if (q.flies && (far > 70 || w.y > r.base + 4)) return yield* flits(r, w, x, r.base);
  yield slide(r, w, "x", x, clamp((far / v) * 1250, 140, 12000), far > 26 ? ambles : ease);
}
// How high a flight has to be to pass over what stands on the way.
function clearsAll(r, w, x, y, high) {
  const b = (bulkOf(w) || [16])[0] * 0.6;
  for (const k of keepsakes(r)) {
    const h = k.handle();
    if (!h || k.hand) continue;
    for (const e of [h[0] - b, h[2] + b]) {
      const p = (e - w.x) / (x - w.x);
      if (p > 0.1 && p < 0.9) high = Math.max(high, (h[3] + 7 - mix(w.y, y, p)) / (4 * p * (1 - p)));
    }
  }
  return Math.min(high, 140);
}
// Whoever has wings uses them, and everybody else jumps.
function* flits(r, w, x, y, high = 40) {
  const far = Math.hypot(x - w.x, y - w.y);
  w.d = Math.sign(x - w.x) || w.d;
  if (w.like2.flies) {
    const least = Math.min(high, far * 0.3),
      up = clearsAll(r, w, x, y, least);
    w.fly = true;
    yield arc(r, w, x, y, up, clamp(far * 3.1, 420, 1900) + (up - least) * 3, ease);
    w.fly = false;
  } else yield arc(r, w, x, y, high, clamp(far * 3.4, 300, 620));
  w.sqV = -2.2;
  S.pat();
}
// Sits down and stays.
function settlesDown(w, on = true) {
  w.sits = on ? 0.05 : 99;
  if (!on) w.rest = 0;
}
function* dozesOff(r, w) {
  settlesDown(w);
  if (w.draw === drawCat || w.draw === drawPup) yield slide(r, w, "low2", 1, 650);
  else yield slide(r, w, "sq", 0.92, 400);
  w.dozes = true;
  breathesZ(r, w);
}
// As long as it sleeps there is a z now and then, and it goes up and down a little.
function breathesZ(r, w) {
  spawn((function* () {
    while (w.dozes && !w.gone && !w.leaving) {
      const [x, y] = headOf(w);
      r.fx("z", off(r, w, (x + 6) * w.k * w.d, (y + 4) * w.k, { vx: 5 * w.d, vy: -17, sway: 4, s: w.like2.small ? 0.6 : 0.8, life: 1.7 }));
      w.sqV = (w.sqV || 0) + 0.5;
      yield r.w8(1650);
    }
  })());
}
function* wakesUp2(r, w) {
  w.dozes = false;
  w.blinks = 2;
  if (w.low2) slide(r, w, "low2", 0, 260);
  w.sqV = 3;
  w.sees = null;
  yield r.w8(300);
}
// It says something, in its own way. Not in words, of course. Those in here have a way that nobody else has, see callers.js.
const SAYS = {};
function* speaks(r, w, n = 1) {
  for (let i = 0; i < n && !w.gone; i++) {
    const [nx, ny] = w.like2.nose.map((q) => q * (w.k || 1)),
      note = (s) => r.fx("note", off(r, w, (nx + 8) * w.d, ny + 6, { vx: 16 * w.d, vy: -20, sway: 4, s, life: 0.9 }));
    if (SAYS[w.folk]) yield* SAYS[w.folk](r, w);
    else if (w.draw === drawCat) {
      slide(r, w, "mew", 1, 90).then(() => slide(r, w, "mew", 0, 240));
      note(0.7);
      yield r.w8(420);
    } else if (w.draw === drawPup) {
      slide(r, w, "howl", 0.32, 60).then(() => slide(r, w, "howl", 0, 130));
      r.burst("dash", 2, (k) => off(r, w, (nx + 6) * w.d, ny + 4 + k * 7, { vx: 130 * w.d, vy: k ? -24 : 14, s: 0.7, life: 0.2 }));
      yield r.w8(270);
    } else if (w.draw === drawDuck) yield* quacks(r, w, 1, { ms: 250 });
    else if (w.like2.sings) {
      slide(r, w, "jaw", 0.8, 70).then(() => slide(r, w, "jaw", 0, 130));
      note(0.65);
      yield r.w8(260);
    } else if (w.draw === drawPenguin) {
      slide(r, w, "flap", 1, 110).then(() => slide(r, w, "flap", 0, 160));
      note(0.6);
      yield r.w8(320);
    } else {
      w.sqV = 1.6;
      if (!w.like2.slow) note(0.5);
      yield r.w8(300);
    }
  }
}
// It is glad, and one can see that.
function delights(r, w, ms = 1500) {
  w.joy = true;
  w.sqV = 2.4;
  if (w.draw === drawPup) slide(r, w, "glad", 1, 160);
  r.later(ms, () => {
    w.joy = false;
    if (w.glad) slide(r, w, "glad", 0, 300);
  });
}
// It has had a fright: up, back, and it looks at what that was.
function* flinches(r, w, x) {
  startles(w);
  const d = Math.sign(w.x - x) || 1;
  w.d = -d;
  w.sees = [x, w.y + 40];
  w.ear = 18;
  r.fx("bang", off(r, w, 0, 56 * (w.k || 1), { vy: -16, s: 0.8, life: 0.5 }));
  if (w.like2.shy2) {
    // Into itself. Then it waits until everybody has gone. Have they?
    const ms = rnd(...w.like2.shy2);
    w.scared = Clock.now + ms;
    if (!w.like2.slow && w.y < r.base + 3) yield arc(r, w, clamp(w.x + 14 * d, -60, r.U + 60), r.base, 9, 170);
    yield r.w8(ms * 0.8);
  } else if (w.like2.slow) {
    w.over = 0;
    yield slide(r, w, "sq", 0.72, 160);
  } else yield arc(r, w, clamp(w.x + 30 * d, -60, r.U + 60), r.base, 16, 260);
  yield r.w8(180);
}

// ---- what they bring, and what one can give them ----

const TREATS = {
  fish(g) {
    solid(g, "M-11 -1Q-3 -8 7 -4Q11 -2 12 -1Q8 4 0 4Q-7 4 -11 -1L-17 -6Q-15 -1 -17 5Z", "#8fa9bd", 1.6, 0.9);
    g.path("M-3 -5Q-1 -1 -3 3", "", "#4a6478", 1, 0.7);
    g.oval(7, -2, 1.1, 1.2, INK, "", 0, 1);
  },
  bone(g) {
    solid(g, "M-9 -2H9Q9 -6 12.5 -5.4Q15.4 -4.6 13.6 -1.4Q16 1.6 12.8 3Q9.4 3.8 9 1.6H-9Q-9.4 3.8 -12.8 3Q-16 1.6 -13.6 -1.4Q-15.4 -4.6 -12.5 -5.4Q-9 -6 -9 -2Z", "#f4eddc", 1.4, 0.9);
  },
  stick(g) {
    tube(g, "M-16 2Q0 -2 16 -3", 3.4, "#a9744a", 1, 0.9);
    tube(g, "M4 -2L9 -8", 2.2, "#a9744a", 0.8, 0.6);
  },
  cheese(g) {
    solid(g, "M-9 4V-2L8 -6Q11 -2 10 4Z", "#f0cd7c", 1.6, 0.9);
    g.oval(-3, 1, 1.7, 1.5, "#cf9c48", "", 0, 1);
    g.oval(4, 0.4, 1.3, 1.2, "#cf9c48", "", 0, 1);
  },
  acorn(g) {
    solid(g, "M-4.6 -1Q-5 6 0 8Q5 6 4.6 -1Z", "#c98f4e", 1.2, 0.9);
    solid(g, "M-6 -1Q-5.4 -6 0 -6Q5.4 -6 6 -1Q0 1 -6 -1Z", "#7f5a3a", 1, 0.8);
    g.path("M0 -6V-9", "", "#7f5a3a", 1.6, 1);
  },
  leaf(g) {
    solid(g, "M-10 3Q-6 -8 11 -6Q8 6 -10 3Z", "#7fb069", 1.4, 0.9);
    g.path("M-9 2.6Q0 0 8 -4.6", "", "#4f7f46", 1, 0.8);
  },
  bread(g) {
    solid(g, "M-9 4Q-11 -5 -2 -6Q9 -7 10 -1Q11 4 7 5H-7Q-9 5 -9 4Z", "#d9a05c", 1.6, 0.9);
    g.path("M-4 -3L-1 1M2 -4L5 0", "", "#f0cd9a", 1.4, 0.9);
  },
  daisy(g) {
    tube(g, "M0 10Q-1 4 0 -2", 1.8, "#6f9e5c", 0.7, 0.4);
    for (let i = 0; i < 6; i++) g.oval(Math.cos(i * 1.047) * 4.4, -6 + Math.sin(i * 1.047) * 4.4, 2.8, 2.8, "#ffffff", "#c6d0ff", 0.9, 1);
    g.oval(0, -6, 2.6, 2.6, "#ffd84d", "#e0a92a", 0.8, 1);
  },
  twig(g) {
    tube(g, "M-12 1Q0 -1 12 -3", 2.2, "#8f6440", 0.8, 0.6);
    solid(g, "M4 -2Q6 -8 11 -8Q10 -3 4 -2Z", "#8fc07a", 0.9, 0.7);
  },
  pebble(g) {
    solid(g, "M-7 4Q-10 -2 -3 -5Q5 -6 8 0Q8 4 4 5H-4Z", "#a9b0c4", 1.6, 0.9);
    g.path("M-3 -2Q0 -3.4 3 -2.6", "", WH, 1.2, 0.7);
  },
  cookie(g) {
    knob(g, 0, 0, 7.4, 7, "#d9a05c", 1.6, 0.9);
    for (const [x, y] of [[-2.6, -2], [2.4, -2.8], [0.4, 2], [-3.4, 2.4], [3.8, 1.4]]) g.oval(x, y, 1.1, 1.1, "#6b3f26", "", 0, 1);
  },
};
function treatOf(what) {
  return TREATS[what];
}
const treat = (r, what, x, y, more) => put(r, x, y, [20, 14, 20, 14], TREATS[what], Object.assign({ what, low: 4 }, more));
// Something in its mouth, or its beak. It goes where that goes.
function carriesIt(r, w, it) {
  const [nx, ny] = w.like2.nose;
  it.move = () => {
    const k = w.k || 1,
      f = w.f === undefined ? w.d : w.f;
    it.x = w.x + f * (nx + 3) * k;
    it.y = w.y + (ny - 3) * k;
    it.d = f < 0 ? -1 : 1;
  };
  it.move();
  it.seenX = it.x;
  it.seenY = it.y;
  w.has2 = it;
  it.wearer = w;
  return it;
}
function* laysDown(r, w, it, x) {
  it.move = null;
  it.wearer = null;
  w.has2 = null;
  yield arc(r, it, x, r.base + 5, 6, 220);
  S.pat();
}
