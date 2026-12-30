// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// At the side of a window. For Tab that is a wall: one can lean on it, knock on it, throw a ball at it and try to push it away. And it is a wall that somebody
// else may move at any time.

// ---- the wall ----

// at: what it leans on just now, or pushes against: { w, d, x }. d: 1 when the wall is on its right. hits: the same for one that comes and pushes it along.
// told: when that has happened last. then: what comes after it.
const wall2 = { at: null, hits: null, told: -1e9, then: "" };
// The nearest one that it can stand beside. busy: also when it belongs to the window in which somebody works.
function sideNear(r, busy = false) {
  if (r.win || r.U < 420) return null;
  return wallsAtFoot(r, 96).filter((l) => {
    const x = l.x - l.d * 40;
    return (busy || !inUse(l.w)) && x > 96 && x < r.U - 96 && Math.abs(x - r.m.x) < 760 && !inTheWay(r).some(([a, b]) => x + 34 > a && x - 34 < b);
  }).sort((p, q) => Math.abs(p.x - r.m.x) - Math.abs(q.x - r.m.x))[0] || null;
}
// The same one, as it is now. null: it is not there any more.
function sideNow(r, q) {
  return walls(r).find((l) => l.w === q.w && l.d === q.d && l.from < r.base + 40 && l.to > r.base + 60) || null;
}
// The windows have moved. What does Tab lean on?
function feelsTheSide(r) {
  const p = wall2.hits;
  if (p && p.w && doing() === "shoved") {
    // As far as the wall goes, Tab goes, too.
    const l = isThere(p.w) && sideNow(r, p),
      to = l ? clamp(l.x - 49 * p.d, r.lo, r.hi) : r.m.x,
      n = (r.m.x - to) * p.d;
    if (n <= 0 || n > 90 || p.far > 170) return;
    r.tws.delete("x");
    r.m.x = to;
    p.far += n;
    p.last = Clock.now;
    return r.run();
  }
  const q = wall2.at;
  if (!q) return;
  const l = sideNow(r, q),
    away2 = l ? (l.x - q.x) * q.d : 999;
  if (Math.abs(away2) < 0.5) return;
  wall2.at = null;
  if (away2 > 0) {
    wall2.hits = { d: q.d, how: q.how };
    act("tipsover");
  } else {
    wall2.hits = { w: q.w, d: q.d, how: q.how, far: 0, last: Clock.now };
    act("shoved");
    feelsTheSide(r);
  }
}
// The side of a window has come close to it while it only stood there. was, is: where that side has been, and where it is now. True if it is pushed.
function isPushed(r, w, d, was, is) {
  const x = r.m.x + 38 * d;
  if ((was - x) * d < -2 || (is - x) * d > 0 || Math.abs(is - was) > 22 || r.win || r.m.y > 1 || r.form || Clock.now - wall2.told < 90000) return false;
  const l = walls(r).find((q) => q.w === w && q.d === d);
  if (!l || l.from > r.base + 40 || l.to < r.base + 60) return false;
  wall2.told = Clock.now;
  wall2.hits = { w, d, how: "", far: 0, last: Clock.now };
  act("shoved");
  feelsTheSide(r);
  return true;
}

// ---- what one can do there ----

// To its place beside it, looking at it.
function* upTo(r, l, gap, o = {}) {
  const x = clamp(l.x - l.d * gap, r.lo, r.hi);
  if (Math.abs(x - r.m.x) > 4) yield* walks(r, x, Object.assign({ v: 78, rate: 10.5 }, o));
}
const isOff = (r, l) => !sideNow(r, l) || Math.abs(sideNow(r, l).x - l.x) > 1;
// It was here a moment ago.
function* wonders2(r, d) {
  startled(r, { gx: 7 * d, gy: 0, b: 6 * d, brow: 0, oL: 1.4, oR: 1.4 });
  yield r.w8(700);
  r.blink();
  yield r.w8(400);
}
// The marks that one sees when somebody knocks.
function raps(r, l, high, back = 1) {
  S.pat();
  for (const k of [-1, 0, 1]) r.fx("dash", { x: 60 + l.x - r.m.x - 5 * l.d * back, y: 110 - high + 7 * k, vx: -34 * l.d * back, vy: 26 * k, s: 0.6, life: 0.24 });
}
function drawWad(g, a) {
  g.turn(a.spin2 || 0, 0, -6);
  g.size(0.27, 0.27);
  g.move(-60, -106);
  for (const q of BALL) g.path(q.d, "#8296f2", "#8296f2", 6, 1);
  for (const q of BALL) g.path(q.d, q.fill, q.stroke, 2.4, 1);
}
// So long from here to there, with its own weight.
const lobs = (r, a, x, y, s) => arc(r, a, x, y, (G * s * s) / 8, s * 1000, lin);
// Who might live in there.
const LIVESIN = { mouse: 2, cat: 1, hedgehog: 1, duck: 0.8, rabbit: 1, crab: 0.6 };
const BESIDE = {
  // One corner against it, and the world can wait.
  leans: { fits: (v) => 1.2 + 0.8 * v.bored + 0.6 * v.pride, *does(r, l) {
    const d = l.d;
    yield* upTo(r, l, 46);
    if (isOff(r, l)) return yield* wonders2(r, d);
    // It lets itself fall against it.
    r.to({ gx: 6 * d, b: -4 * d, sy: 1.04 }, 0.7);
    yield r.w8(260);
    r.to({ b: 15 * d, t: 3 * d, gx: -2 * d, gy: -1, sy: 0.98, oL: 0.62, oR: 0.62, ear: 0.35, [d > 0 ? "lx" : "rx"]: -7 * d });
    yield r.w8(210);
    S.pat();
    r.kick({ b: -40 * d });
    wall2.at = { w: l.w, d, x: l.x, how: "leans" };
    // From here on everything is done by whoever moves the window.
    const n = isLazy() ? 6 : pick([3, 4, 5]);
    for (let i = 0; i < n; i++) {
      yield r.w8(rnd(1500, 3200));
      if (Math.random() < 0.5) {
        for (let k = 0; k < 3; k++) {
          r.fx("note", { x: 60 - 22 * d, y: 38, vx: -9 * d, vy: -24, sway: 6, s: 0.8, life: 1.2 });
          yield r.w8(330);
        }
      } else {
        r.blink();
        r.to({ gx: pick([-6, -3, 3]) * d, gy: rnd(-3, 1) }, 0.6);
      }
    }
    wall2.at = null;
    r.to({ b: -5 * d, t: 0, lx: 0, rx: 0, oL: 1, oR: 1, sy: 1.03, gx: 0, gy: 0, ear: 0.8 });
    yield r.w8(300);
  } },
  // Is anybody in? Sometimes there is.
  knocks: { fits: (v) => 1 + 1.4 * v.wonder, *does(r, l) {
    const d = l.d,
      hand = d > 0 ? "ex" : "ax",
      up = d > 0 ? "ey" : "ay",
      knock = function* (times) {
        for (const ms of times) {
          r.to({ [hand]: 20 * d, [up]: 15, b: 7 * d }, 1.5);
          yield r.w8(85);
          raps(r, l, 46);
          r.kick({ b: -26 * d });
          r.to({ [hand]: 8 * d, [up]: 8, b: 3 * d }, 1.5);
          yield r.w8(ms - 85);
        }
      },
      ear2 = function* (ms) {
        // With its ear on it.
        r.to({ [hand]: 0, [up]: 0, b: 17 * d, t: 7 * d, gx: -5 * d, gy: 0, oL: 0.8, oR: 0.8, ear: -0.5, sy: 0.95 }, 0.8);
        yield r.w8(ms);
      };
    yield* upTo(r, l, 48);
    if (isOff(r, l)) return yield* wonders2(r, d);
    r.to({ gx: 7 * d, gy: -2, ear: 0.9 });
    yield r.w8(380);
    yield* knock([330, 330, 330]);
    yield* ear2(1300);
    if (isOff(r, l)) return yield* wonders2(r, d);
    if (Math.random() < 0.35) {
      // Nobody. Well.
      r.to({ b: 0, t: 0, sy: 1, gx: 0, ear: 0.6, oL: 1, oR: 1 });
      yield r.w8(400);
      yield* shakesHead(r, 2);
      return;
    }
    raps(r, l, 50, 1);
    yield r.w8(230);
    raps(r, l, 50, 1);
    startled(r, { gx: 7 * d, b: -12 * d, t: 0, sy: 1.06, ear: 1.3 });
    r.jump(150);
    r.tw("x", clamp(r.m.x - 20 * d, r.lo, r.hi), 200);
    moved("wonder", 0.4);
    yield r.w8(900);
    if (shy() || wary()) {
      // That was not in the plan. It was never here.
      r.to({ gx: -7 * d, oL: 1.3, oR: 1.3, brow: -0.5 });
      yield r.w8(300);
      yield go(r, clamp(r.m.x - 210 * d, r.lo, r.hi), { v: 260, rate: 22, ear: -0.7, lean: 11 });
      r.to({ gx: 7 * d, gy: 0, b: 3 * d, oL: 1.2, oR: 1.2 });
      yield r.w8(900);
      return;
    }
    // Is that somebody who knows how it goes on?
    r.to({ gx: 7 * d, gy: 0, b: 5 * d, oL: 0.8, oR: 1.2, brow: 0, ear: 1 });
    yield r.w8(500);
    yield* upTo(r, l, 48, { v: 60 });
    if (isOff(r, l)) return yield* wonders2(r, d);
    yield* knock([400, 200, 200, 400, 620]);
    if (isOff(r, l)) return yield* wonders2(r, d);
    raps(r, l, 50, 1);
    yield r.w8(330);
    raps(r, l, 50, 1);
    r.to({ [hand]: 0, [up]: 0 });
    glad(r, { b: 0, ear: 1.2, gx: 3 * d });
    r.jump(190);
    yield r.w8(560);
    // And then somebody comes to the door. That one needs some room.
    const back = r.m.x - 176 * d;
    if (r.U > 620 && back > r.lo && back < r.hi && !guestsOf(r).length && Math.random() < 0.7) {
      yield go(r, back, { v: 104 * nat("pace"), rate: 12, gx: 6 * d, ear: 0.9 });
      r.to({ gx: 7 * d, gy: 0, ear: 1.05 });
      const who = oneOf(Object.keys(LIVESIN).filter((k) => !FOLK[k].when || FOLK[k].when() > 0.4).map((k) => [k, LIVESIN[k]]));
      soul.sendsFor = { who, side: d, way: "wall", told: ["speaksUp", "rubs", "smells", "gives"].filter((k) => DEEDS[k]), beats: 3 };
      wall2.then = "meets";
    }
  } },
  // It always comes back. Nearly always.
  plays: { fits: (v) => 1.1 + 1.6 * v.joy + 0.8 * v.bored, *does(r, l) {
    const d = l.d,
      far = rnd(104, 128),
      hand = d > 0 ? "ex" : "ax",
      up = d > 0 ? "ey" : "ay",
      at2 = () => [r.m.x + (r.v.b * 0.8 + 30) * d + 0, r.fl + 58];
    yield* upTo(r, l, far);
    if (isOff(r, l)) return yield* wonders2(r, d);
    // It has one with it. It has always one with it.
    yield* rummages(r, 2);
    const a = put(r, r.m.x + 26 * d, r.fl + 46, [18, 18, 18, 18], drawWad, { k: 0.4, spin2: 0, d: 1 });
    slide(r, a, "k", 1, 160, spring2);
    yield turn(r, 2, 280);
    r.m.turn = 0;
    r.to({ gx: 6 * d, gy: 0, ear: 1, b: 0 });
    yield r.w8(200);
    a.move = (q) => {
      if (q.flies2) {
        q.spin2 += 9 * d;
        r.g.gx = clamp((q.x - r.m.x) / 14, -8, 8);
        r.g.gy = clamp((r.fl + 50 - q.y) / 14, -6, 5);
        return;
      }
      const [x, y] = at2();
      q.x = x;
      q.y = y;
    };
    const n = pick([4, 5, 6, 7]),
      good = Math.random() < (isClumsy() ? 0.3 : 0.55);
    for (let i = 0; i <= n && !a.gone; i++) {
      const T = clamp(0.36 - i * 0.022, 0.22, 0.36),
        y1 = r.fl + rnd(74, 104);
      r.to({ [hand]: -9 * d, [up]: -10, b: -7 * d, sy: 1.03 }, 1.2);
      yield r.w8(130);
      if (isOff(r, l)) break;
      r.to({ [hand]: 13 * d, [up]: 3, b: 8 * d, sy: 0.98 }, 1.5);
      a.flies2 = true;
      yield lobs(r, a, l.x - 7 * d, y1, T);
      if (isOff(r, l)) break;
      S.pat();
      a.sqV = -4;
      r.fx("dash", { x: 60 + l.x - r.m.x - 4 * d, y: 110 - (y1 - r.fl), vx: -40 * d, vy: 0, s: 0.5, life: 0.2 });
      if (i === n) {
        if (good) {
          // Without looking. From behind its back.
          r.to({ gx: -6 * d, gy: -2, oL: 0, oR: 0, c: -0.8 });
          a.flies2 = false;
          const [x, y] = at2();
          a.move = null;
          yield lobs(r, a, x, y, T + 0.12);
          S.pat();
          r.kick({ sy: -2 });
          moved("pride", 0.25);
          glad(r, { [hand]: 9 * d, [up]: -14, ear: 1.25 });
          yield r.w8(900);
        } else {
          // Right on the nose, and off it goes.
          const m = [r.m.x + 20 * d, r.fl + 44];
          yield lobs(r, a, m[0], m[1], T + 0.06);
          S.land(0.3);
          r.squeeze = true;
          r.to({ [hand]: 0, [up]: 0, b: -15 * d, sy: 0.88, ear: -0.4 }, 1.5);
          a.move = (q) => { q.spin2 -= 5 * d; };
          lobs(r, a, r.m.x + 74 * d, r.fl + 1, 0.42).then(() => lobs(r, a, a.x + 20 * d, r.fl + 1, 0.2)).then(() => { a.move = null; });
          yield r.w8(420);
          r.squeeze = false;
          r.to({ b: 0, sy: 1, oL: 1.3, oR: 0.7, gx: 5 * d, gy: 4, ear: 0.3 });
          yield r.w8(800);
          // Nobody has seen that.
          yield* looksAround(r, 320);
          r.to({ gx: 0, oL: 1, oR: 1 });
        }
        break;
      }
      const [x, y] = at2();
      yield lobs(r, a, x, y, T + 0.08);
      a.flies2 = false;
      S.pat();
      r.kick({ b: -20 * d, sy: -1 });
      yield r.w8(70);
    }
    r.to({ [hand]: 0, [up]: 0 });
    if (isOff(r, l)) {
      // It has not come back. There is nothing any more that it could come back from.
      a.move = (q) => { q.spin2 += 9 * d; };
      lobs(r, a, a.x + 90 * d, r.fl + 1, 0.5).then(() => { a.move = null; });
      startled(r, { gx: 7 * d, b: 0, gy: 0 });
      yield r.w8(900);
    }
    a.stays = STAYSON;
    a.lv2 = true;
    Clock.after(1400, () => a.leave(r));
    yield r.w8(250);
  } },
  // This is in the way. It has been in the way for a while.
  pushes: { fits: (v) => 0.7 + 1.5 * v.cross + 0.6 * v.pride, *does(r, l) {
    const d = l.d,
      heaves = function* (ms, o) {
        r.squeeze = true;
        for (let t = 0; t < ms && !isOff(r, l); t += 130) {
          const k = (t / 130) % 2;
          r.to(Object.assign({ sy: k ? 0.9 : 0.94, [d > 0 ? "lx" : "rx"]: (k ? -13 : -4) * d }, o), 1.3);
          r.kick({ b: k ? 14 : -14 });
          if (k) r.fx("dust", { x: 60 - 26 * d, y: 107, vx: -52 * d, vy: -14, s: 0.8, life: 0.42 });
          yield r.w8(130);
        }
        r.squeeze = false;
        r.to({ lx: 0, rx: 0 });
      };
    yield* upTo(r, l, 47);
    if (isOff(r, l)) return yield* wonders2(r, d);
    // From below up. Well. That is a big one.
    r.to({ gx: 6 * d, gy: 5, oL: 0.9, oR: 0.9 });
    yield r.w8(350);
    r.to({ gy: -7, sy: 1.05, ear: 1 }, 0.5);
    yield r.w8(700);
    r.to({ gy: 0, brow: 0.8, sy: 0.94 });
    yield r.w8(280);
    if (isOff(r, l)) return yield* wonders2(r, d);
    wall2.at = { w: l.w, d, x: l.x, how: "pushes" };
    yield* heaves(1700, { b: 19 * d, ax: 5 * d, ex: 5 * d, ay: 5, ey: 5, brow: 0.9, ear: -0.4 });
    sweat(r, -d);
    r.to({ b: 4 * d, brow: 0.3, sy: 1.04, ax: 0, ex: 0, ay: 0, ey: 0, oL: 0.8, oR: 0.8, ear: 0.2 }, 0.6);
    yield r.w8(600);
    // With its back, then.
    yield turn(r, 1, 260);
    yield* heaves(1500, { b: 17 * d, sy: 0.9 });
    yield turn(r, 2, 240);
    r.m.turn = 0;
    wall2.at = null;
    // It is fine where it is.
    r.to({ b: 0, brow: 0, gx: -6 * d, gy: -3, oL: 0.6, oR: 0.6, sy: 1.03, ear: 0.4 }, 0.7);
    yield r.w8(700);
    r.fx("puff", { x: 60 - 34 * d, y: 40, vx: -26 * d, vy: -14, drag: 1.4, s: 1, grow: 0.5, life: 0.8 });
    r.to({ sy: 0.97 });
    yield r.w8(500);
  } },
  // It looked the other way.
  runsInto2: { fits: (v) => (isClumsy() ? 1.3 : 0.4) + 0.4 * v.joy, *does(r, l) {
    const d = l.d,
      from = clamp(l.x - d * 250, r.lo, r.hi);
    if ((l.x - r.m.x) * d < 170 && Math.abs(from - r.m.x) > 10) yield* walks(r, from, { v: 80, rate: 11 });
    if (isOff(r, l)) return yield* wonders2(r, d);
    // What a day!
    r.to({ gx: -7 * d, gy: -5, oL: 0, oR: 0, c: -0.8, ear: 1 });
    r.fx("note", { x: 60, y: 14, vx: -9 * d, vy: -20, sway: 6, s: 0.85, life: 1.2 });
    yield go(r, l.x - d * 36, { v: 120, rate: 13, oL: 0, oR: 0, c: -0.8, gx: -7 * d, gy: -5, lean: 3 });
    if (isOff(r, l)) return yield* wonders2(r, d);
    S.land(0.5);
    r.squeeze = true;
    r.kick({ b: -120 * d, sy: 3 });
    r.to({ gx: 3 * d, gy: 0, b: -3 * d, sy: 1.1, ear: -0.9, ga: 0 }, 1.6);
    r.burst("spark", 3, (i) => ({ x: 60 + 34 * d, y: 60 - 12 * i, vx: -60 * d, vy: -30 + 20 * i, s: 0.7, life: 0.4 }));
    yield r.tw("x", clamp(r.m.x - 26 * d, r.lo, r.hi), 220, out);
    yield r.w8(320);
    r.squeeze = false;
    r.to({ sy: 1, oL: 1.3, oR: 0.7, gx: 5 * d, ear: 0.2, orb: 1 });
    for (const q of [7, -5, 3]) {
      r.to({ b: q, t: q * 0.4 }, 0.7);
      yield r.w8(230);
    }
    r.to({ orb: 0, b: 0, t: 0 });
    // Who has put that there?
    cross(r, { gx: 7 * d, gy: -4, ear: 0.7 });
    yield r.w8(900);
    if (Math.random() < 0.5) {
      r.to({ [d > 0 ? "rx" : "lx"]: 15 * d, b: -6 * d }, 1.4);
      yield r.w8(90);
      raps(r, l, 12);
      r.to({ rx: 0, lx: 0, b: 0 });
      yield r.w8(200);
      // Ow.
      r.to({ oL: 1.4, oR: 1.4, brow: -0.8 });
      r.jump(120);
      yield r.w8(420);
      r.jump(90);
      yield r.w8(420);
    }
    r.to({ brow: 0 });
  } },
};
CLIPS.beside = function* (r) {
  const own = sideNear(r),
    l = own || sideNear(r, true),
    v = wanes(),
    // At the window in which somebody works it is quiet. It leans on it, and that is all.
    what = told.force && BESIDE[told.force] ? told.force : l && oneOf(Object.keys(BESIDE).filter((k) => own || k === "leans").map((k) => [k, BESIDE[k].fits(v) * (0.15 + fresher("beside " + k, 14))]));
  told.force = wall2.then = "";
  if (!l) return yield CLIPS.walk(r);
  did("beside " + what);
  yield* BESIDE[what].does(r, l);
  wall2.at = null;
  rest(r);
  yield r.w8(200);
  if (wall2.then) {
    soonDoes(wall2.then, 700);
    wall2.then = "";
    live(1100);
  }
};

// ---- when it moves ----

// What it has leaned on is not there any more.
CLIPS.tipsover = function* (r) {
  const { d, how } = wall2.hits || { d: 1, how: "" };
  if (how === "pushes") {
    // It has moved! It has moved it!
    r.squeeze = false;
    startled(r, { gx: 7 * d, b: 12 * d, brow: 0, ax: 0, ex: 0, ay: 0, ey: 0 });
    yield r.tw("x", clamp(r.m.x + 16 * d, r.lo, r.hi), 200);
    r.to({ b: 0, lx: 0, rx: 0 });
    yield r.w8(500);
    r.to({ gx: 0, gy: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(450);
    // All by itself. One look at its own arms.
    r.to({ gx: 6, gy: -3, ex: 12, ey: -15, oL: 0.9, oR: 0.9, sy: 1.05 });
    yield r.w8(520);
    r.to({ gx: -6, ex: 0, ey: 0, ax: -12, ay: -13 });
    yield r.w8(520);
    moved("pride", 0.7);
    glad(r, { gx: 0, ax: -12, ay: -13, ex: 12, ey: -15, sy: 1.1, ear: 1.3 });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 1.8 });
      yield r.w8(300);
    }
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0 });
    rest(r);
    return yield r.w8(250);
  }
  // First nothing happens at all.
  r.to({ oL: 1.6, oR: 1.6, gx: 3 * d, gy: 0, b: 17 * d, ear: 0.8 }, 1.4);
  yield r.w8(230);
  for (let i = 0; i < 4; i++) {
    r.to(i % 2 ? { ax: -12, ay: -12, ex: 4, ey: 6 } : { ax: -3, ay: 6, ex: 12, ey: -12 }, 1.5);
    yield r.w8(70);
  }
  const x0 = r.m.x,
    x1 = clamp(x0 + 30 * d, r.lo, r.hi);
  r.to({ b: 0, t: 0, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0 });
  yield r.fn("path", 330, (p) => {
    r.m.spin = 90 * d * p;
    r.m.x = mix(x0, x1, p);
    r.m.y = Math.max(0, sink(r.m.spin));
  }, inn);
  S.land(0.7);
  dust(r, 5);
  r.kick({ sy: -3 });
  r.squeeze = true;
  yield r.w8(420);
  r.squeeze = false;
  r.to({ oL: 1, oR: 1, gx: 0, gy: -5, ear: 0.2 });
  yield r.w8(800);
  r.blink();
  yield r.w8(350);
  yield* getsUp(r, 420);
  r.to({ sy: 1.02, b: 0 });
  yield r.w8(200);
  // It stands there as if it had meant to do that.
  if (Math.random() < 0.5 && !shy()) {
    yield* looksAround(r, 300);
    r.to({ gx: 0, gy: -4, oL: 0.55, oR: 0.55, sy: 1.04, ear: 0.7 });
    r.fx("note", { x: 60, y: 14, vx: 6, vy: -20, sway: 6, s: 0.85, life: 1.2 });
    yield r.w8(800);
  } else {
    cross(r, { gx: 7 * d, gy: -2 });
    yield r.w8(900);
  }
  rest(r);
  yield r.w8(250);
};
// The wall comes to it. It does what it can.
CLIPS.shoved = function* (r) {
  const q = wall2.hits;
  if (!q || !q.w) return;
  const d = q.d;
  let was = q.far;
  wall2.told = Clock.now;
  r.to(pose({ oL: 1.6, oR: 1.6, gx: 7 * d, b: 10 * d, sy: 0.95, ear: 0.6, lx: -5 * d, rx: -5 * d }));
  // How it moves is up to the wall, see above. Here is only what it looks like.
  let passes = false;
  for (let i = 0; Clock.now - q.last < 850; i++) {
    const l = isThere(q.w) && sideNow(r, q),
      n = l ? (r.m.x - l.x + 49 * d) * d : 0;
    passes = q.far > 170 || !l || n > 12;
    if (passes || n < -60) break;
    if (q.far > was + 0.5) {
      was = q.far;
      // Against it, with both feet.
      r.to({ b: 14 * d, sy: i % 2 ? 0.9 : 0.94, brow: 0.7, oL: 0.9, oR: 0.9, [d > 0 ? "lx" : "rx"]: -9 * d }, 1.3);
      if (i % 2) r.fx("dust", { x: 60 - 25 * d, y: 107, vx: -46 * d, vy: -14, s: 0.8, life: 0.4 });
    }
    yield r.w8(60);
  }
  if (passes) {
    // One step to the front, and that thing can go where it likes.
    r.to({ sy: 0.82, b: 0, lx: 0, rx: 0, brow: 0 });
    yield r.w8(90);
    r.to({ sy: 1.08, oL: 1.2, oR: 1.2 });
    r.jump(260);
    yield r.tw("x", clamp(r.m.x + 34 * d, r.lo, r.hi), 330);
    yield r.w8(160);
    r.to({ sy: 1, gx: 5 * d, gy: -4, oL: 0.9, oR: 0.9 });
    yield r.w8(900);
    yield* nods(r, 1);
  } else {
    // It has stopped. It has stopped it.
    r.to({ b: 4 * d, sy: 1, lx: 0, rx: 0, brow: 0, oL: 1.2, oR: 1.2 }, 0.7);
    yield r.w8(420);
    r.to({ gx: 7 * d, gy: -5, ear: 0.9 });
    yield r.w8(500);
    sweat(r, -d);
    glad(r, { b: 0 });
    yield r.w8(700);
  }
  rest(r);
  yield r.w8(250);
};
