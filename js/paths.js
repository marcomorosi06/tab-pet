// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How Tab gets somewhere. It can stand on the panel and on the tops of windows. Between them there are moves: climbing the
// side of a window, jumping, going up the edge of the screen and leaping off, and dropping down. It does not fly. A balloon is
// only used when somebody asks for it. findPath looks for the easiest chain of moves, so one window can be the way to another.

// In a game it does everything faster.
function hurried(r) {
  return r.toy || r.hurry;
}
const GRAB = 190; // how high it jumps to get hold of a side that does not reach down to where it stands
const spring = (r) => Math.max(680, r.Hh * 0.42); // and how high if it folds itself into a spring first

const NARROW = 46; // the narrowest part of an edge that it can stand on

// A place to stand on. w is null for the panel.
function place(r, w) {
  if (!w) return { w: null, top: r.base, a: 46, b: r.U - 46 };
  return { w, top: w.top(), a: Math.max(8, w.l()), b: Math.min(r.U - 8, w.l() + w.w()) };
}
// All of them: the panel, and every part of an upper edge that can be seen, also that of a window behind others.
function places(r) {
  const list = [place(r, null)];
  for (const w of windowsToStandOn(r))
    for (const [a, b] of w.parts()) {
      const p = { w, top: w.top(), a: Math.max(8, a), b: Math.min(r.U - 8, b) };
      if (p.b - p.a >= NARROW) list.push(p);
    }
  return list;
}

// All moves from one place to another: { kind, w, d, cost, ... }. d is the direction, 1 to the right.
function movesBetween(r, s, t, x, balloon) {
  const list = [];
  const rise = t.top - s.top;
  const walk = (to) => Math.abs(clamp(to, s.a, s.b) - x) / 500;
  if (!t.w) {
    if (s.w) list.push({ kind: "down", w: null, d: 0, cost: 2 });
    return list;
  }
  const hangs = t.w.r.bottom - s.top; // how far above this place its lower end is
  // Straight up from below, to the upper edge, where nothing else covers it.
  const k = Math.min(44, (t.b - t.a) / 2),
    a = Math.max(s.a, t.a + k),
    b = Math.min(s.b, t.b - k);
  if (b >= a && rise > 60 && rise < spring(r)) {
    const at = clamp(x, a, b);
    list.push({ kind: "hoist", w: t.w, d: at < (t.a + t.b) / 2 ? 1 : -1, x: at, cost: 3.2 + rise / 260 + walk(at) });
  }
  const left = t.w.r.x,
    right = left + t.w.r.fullW;
  for (const d of [1, -1]) {
    const edge = d > 0 ? left : right,
      free = Math.abs((d > 0 ? t.a : t.b) - edge) < 8,
      side = edge - 27 * d;
    // Up the side, if all of it is there to be seen.
    if (free && sideFree(t.w, d, s.top, t.top) && rise > 40 && side > Math.max(38, s.a - 8) && side < Math.min(r.U - 38, s.b + 8) && hangs < spring(r))
      list.push({ kind: "side", w: t.w, d, x: side, cost: 1.5 + rise / 260 + walk(side) + (hangs > GRAB ? 0.5 + hangs / 700 : 0) });
    // From one window against the side of a higher one, and up from there.
    if (s.w && free && sideFree(t.w, d, s.top + 40, t.top) && rise >= 120 && rise < 1100 && hangs < 160 && side > 38 && side < r.U - 38) {
      const end = d > 0 ? s.b : s.a,
        gap = (edge - end) * d;
      if (gap > 0 && gap < 300) list.push({ kind: "cling", w: t.w, d, x: end - 16 * d, side, edge, cost: 1.8 + gap / 220 + rise / 260 + walk(end) });
    }
    if (s.w) {
      const end = d > 0 ? s.b : s.a,
        near = d > 0 ? t.a : t.b,
        gap = (near - end) * d;
      if (gap > -30 && gap < 280 && rise < 190 && rise > -420)
        list.push({ kind: "leap", w: t.w, d, from: end - 16 * d, edge: near, cost: 2 + gap / 200 + walk(end) });
      // Down onto a window that lies below the end of this one.
      const land = end + 44 * d;
      if (rise < -50 && rise > -700 && land > t.a + 24 && land < t.b - 24) list.push({ kind: "drop", w: t.w, d, x: land, cost: 1.8 + walk(end) });
    } else {
      const from = (d > 0 ? t.a : t.b) - 95 * d;
      if (rise > 40 && rise < 330 && from - 80 * d > 46 && from - 80 * d < r.U - 46)
        list.push({ kind: "leap", w: t.w, d, from, edge: d > 0 ? t.a : t.b, cost: 2.6 + walk(from) });
      // Up the edge of the screen and off it. Right if the window is on the right of that edge.
      const wall = d > 0 ? 45 : r.U - 45,
        gap = ((d > 0 ? t.a : t.b) - wall) * d;
      if (!r.beside[d > 0 ? 0 : 1] && gap > 10 && gap < 430 && t.top + 40 < r.Hh - 90)
        list.push({ kind: "wall", w: t.w, d, x: wall, edge: d > 0 ? t.a : t.b, cost: 3.5 + rise / 180 + gap / 200 + walk(wall) });
    }
  }
  if (!s.w && balloon && rise > 60) list.push({ kind: "balloon", w: t.w, d: 0, cost: 12 });
  return list;
}

// The moves from where Tab stands to the first place that is good enough, [] if it is there, null if there is no way.
function findPath(r, good, balloon = true) {
  const all = places(r);
  let here = all.find((p) => p.w === r.win && (!p.w || (r.m.x >= p.a - 20 && r.m.x <= p.b + 20)));
  if (!here) all.push((here = place(r, r.win)));
  const best = new Map([[here, { cost: 0, x: r.m.x, path: [] }]]);
  const done = new Set();
  while (true) {
    let at = null;
    for (const [p, b] of best) if (!done.has(p) && (!at || b.cost < best.get(at).cost)) at = p;
    if (!at) return null;
    const b = best.get(at);
    if (good(at)) return b.path;
    done.add(at);
    if (b.path.length > 5) continue;
    for (const to of all) {
      if (done.has(to)) continue;
      for (const m of movesBetween(r, at, to, b.x, balloon)) {
        // Not always the same way, if another one is nearly as easy.
        const cost = b.cost + m.cost * (hurried(r) ? 1 : rnd(0.8, 1.35));
        const old = best.get(to);
        m.part = to.w ? [to.a, to.b] : null;
        if (!old || cost < old.cost) best.set(to, { cost, x: m.edge || m.x || b.x, path: [...b.path, m] });
      }
    }
  }
}

// Stands on the window from now on.
function* arrive(r, w) {
  r.ground(w);
  r.m.y = 0;
  r.tgt = null;
  dust(r, 4);
  S.land(0.7);
  r.kick({ sy: -5 });
  r.to(pose({ sy: 0.9, ear: 0.8 }));
  yield r.w8(260);
  rest(r);
  yield r.w8(200);
}

// Flies from here to there in a curve. Heights are above the place where Tab stands.
function* fly(r, x1, y1, o = {}) {
  const x0 = r.m.x,
    y0 = r.m.y,
    far = Math.hypot(x1 - x0, y1 - y0),
    peak = o.peak === undefined ? 36 + far * 0.14 + Math.max(0, y1 - y0) * 0.12 : o.peak,
    d = Math.sign(x1 - x0) || 1,
    ms = 400 + far * 0.7;
  S.glide();
  r.to({ sy: 1.14, b: -7 * d, oL: 1.25, oR: 1.25, ear: -0.5, ax: 8 * d, ay: -10, ga: 0 });
  if (o.spin) r.tw("spin", 360 * d, ms);
  yield r.fn("path", ms, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.y = mix(y0, y1, p) + peak * 4 * p * (1 - p);
  });
  r.m.spin = 0;
  r.to({ ax: 0, ay: 0, b: 0, sy: 1 });
}

// Ways to get up a wall. wall: 1 if the wall is on the right. They start at r.m.y and end at top.
const STYLE = {
  // Hand over hand, seen from behind.
  *hands(r, top, wall) {
    const A = wall > 0 ? "a" : "e",
      from = r.m.y,
      n = Math.max(1, Math.round((top - from) / 30)),
      slips = Math.random() < 0.3 && top - from > 110 ? Math.ceil(n * rnd(0.4, 0.8)) : 0;
    yield turn(r, 1, 240);
    for (let i = 1; i <= n; i++) {
      const y = mix(from, top, i / n);
      r.to({ [A + "x"]: wall > 0 ? -7 : 5, [A + "y"]: -28, sy: 1.12, b: 5 * wall, bum: -5 });
      yield r.w8(120);
      r.to({ [A + "y"]: 0, [A + "x"]: 0, sy: 0.92, ly: 11, ry: 11, bum: 5, b: -2 * wall });
      yield r.tw("y", y, 170);
      r.to({ ly: 0, ry: 0, sy: 1 });
      if (i === slips) {
        r.to({ oL: 1.3, oR: 1.3, ay: -34, ly: 14, ry: 14 });
        sweat(r);
        yield r.tw("y", y - 46, 260, inn);
        r.kick({ b: 80, bum: 70 });
        yield r.w8(450);
        r.to({ ly: 0, ry: 0, ay: 0 });
        yield r.tw("y", y, 260);
      }
    }
    yield turn(r, 0, 220);
  },
  // Like a caterpillar: pulls itself together, stretches up, pulls the rest after it.
  *caterpillar(r, top, wall) {
    yield turn(r, 1, 240);
    while (r.m.y < top - 2) {
      r.to({ sy: 1.34, b: 3 * wall, bum: 0, ear: 1 }, 0.9);
      yield r.w8(230);
      r.to({ sy: 0.66, bum: 9 * wall, ear: -0.2 }, 0.9);
      yield r.tw("y", Math.min(top, r.m.y + 44), 230);
      yield r.w8(60);
    }
    r.to({ sy: 1, bum: 0 });
    yield turn(r, 0, 220);
  },
  // In leaps: crouches against the wall and springs, a bit higher every time.
  *leaps(r, top, wall) {
    const x = r.m.x;
    r.to({ gy: -7, gx: 3 * wall });
    while (r.m.y < top - 2) {
      const y0 = r.m.y,
        y1 = Math.min(top, y0 + rnd(70, 105));
      r.to({ sy: 0.72, b: 6 * wall, ear: -0.3, lx: -4, rx: 4 });
      yield r.w8(190);
      S.glide();
      r.to({ sy: 1.22, b: -4 * wall, ear: 0.8, lx: 0, rx: 0 });
      yield r.fn("path", 300, (p) => {
        r.m.y = mix(y0, y1, 1 - (1 - p) * (1 - p));
        r.m.x = x - Math.sin(Math.PI * p) * 13 * wall;
      });
      r.m.x = x;
      S.step(y1 > y0);
      r.kick({ b: 70 * wall });
    }
    r.to({ sy: 1, b: 0 });
  },
  // Simply walks up the wall, as if down were over there.
  *walks(r, top, wall) {
    const x = r.m.x;
    r.tw("x", x - 8 * wall, 260);
    // Its feet are on that wall.
    r.tw("wallX", r.m.wallX - 8 * wall, 260);
    r.to({ ear: 0.8, gx: 5 * wall });
    yield r.tw("spin", -90 * wall, 300);
    r.dir = wall;
    r.rate = 11;
    r.ph = 0;
    r.to({ ga: 1, b: 4 * wall });
    const part = (top - r.m.y) * 0.6;
    yield r.tw("y", r.m.y + part, part * 9, lin);
    if (Math.random() < 0.5) {
      // Notices that people are looking.
      r.to({ ga: 0, gx: 0, oL: 1.3, oR: 1.3 });
      yield r.w8(700);
      r.to({ ga: 1, oL: 1, oR: 1, gx: 5 * wall });
    }
    yield r.tw("y", top, Math.max(1, top - r.m.y) * 8, lin);
    r.to({ ga: 0, b: 0 });
    r.tw("x", x, 240);
    r.tw("wallX", r.m.wallX + 8 * wall, 240);
    yield r.tw("spin", 0, 260);
  },
  // As fast as it can, and out of breath afterwards.
  *scramble(r, top, wall) {
    yield turn(r, 1, 180);
    const from = r.m.y;
    r.to({ sy: 1.06, ear: -0.6 });
    const n = Math.max(2, Math.round((top - from) / 17));
    for (let i = 1; i <= n; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({ b: 7 * s, lx: s * 4, rx: s * 4, ly: s > 0 ? -12 : 4, ry: s > 0 ? 4 : -12, bum: 6 * s }, 1.3);
      if (i % 3 === 0) S.step(s > 0);
      yield r.tw("y", mix(from, top, i / n), 62, lin);
    }
    r.to({ b: 0, lx: 0, rx: 0, ly: 0, ry: 0, bum: 0 });
    yield turn(r, 0, 200);
    sweat(r, -wall);
    for (let i = 0; i < 4; i++) {
      r.to({ sy: i % 2 ? 1.05 : 0.9, oL: 0.6, oR: 0.6 });
      yield r.w8(190);
    }
    r.to({ sy: 1, oL: 1, oR: 1 });
  },
  // Takes a rest halfway: hangs by one corner, dangles, looks down, and wishes it had not.
  *dangles(r, top, wall) {
    const A = wall > 0 ? "e" : "a";
    yield STYLE.hands(r, mix(r.m.y, top, 0.55), wall);
    r.to({ [A + "x"]: 10 * wall, [A + "y"]: -26, sy: 1.14, ear: 0.3 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 12 : -12, lx: i % 2 ? 7 : -7, rx: i % 2 ? 7 : -7, gx: i % 2 ? 4 : -4 }, 0.6);
      yield r.w8(330);
    }
    r.to({ b: 0, lx: 0, rx: 0, gx: 0, gy: 8 });
    yield r.w8(600);
    r.to({ oL: 1.5, oR: 1.5, gy: 8, ear: 1.2 });
    yield r.w8(400);
    r.to({ oL: 0, oR: 0, c: 0.6, gy: 0 });
    sweat(r, -wall);
    yield r.w8(400);
    r.to({ oL: 1, oR: 1, c: 0.5, [A + "x"]: 0, [A + "y"]: 0 });
    yield STYLE.hands(r, top, wall);
  },
};
let lastStyle = "";

// Never the same way twice in a row. Short walls leave no room for some of them.
function* scaleTo(r, top, wall, o = {}) {
  const far = top - r.m.y;
  if (far < 12) return;
  const list = (o.quick || hurried(r) ? ["leaps", "scramble", "caterpillar"] : far > 150 ? Object.keys(STYLE) : ["hands", "leaps", "scramble", "caterpillar"]).filter((n) => n !== lastStyle);
  lastStyle = pick(list);
  yield STYLE[lastStyle](r, top, wall);
  r.to(pose({ ear: 0.6 }));
}

// From the side of a wall onto its top. It hangs 26 below the edge when this starts.
function* overTheEdge(r, w, d) {
  const x = () => (d > 0 ? w.l() : w.l() + w.w()) + inset(w) * d,
    top = () => w.top() - r.fl,
    how = Math.random();
  if (how < 0.28) {
    // Looks over the edge first, if the coast is clear.
    yield r.tw("y", top() - 44, 160);
    r.to({ oL: 1.15, oR: 1.15, ear: 0.3 });
    for (const g of [7, -7, 5 * d]) {
      r.to({ gx: g, gy: -2 });
      yield r.w8(380);
    }
    yield fly(r, x(), top(), { peak: 22 });
  } else if (how < 0.5) {
    // With a flourish.
    r.to({ sy: 0.72 });
    yield r.w8(170);
    yield fly(r, x(), top(), { peak: 78, spin: true });
  } else if (how < 0.74) {
    // Pulls itself over on its belly and stays there for a moment.
    yield r.tw("y", top() - 6, 260);
    r.to({ sy: 0.5, b: 14 * d, oL: 0.5, oR: 0.5 }, 0.8);
    for (let i = 1; i <= 4; i++) {
      r.kick({ bum: 100 * d });
      r.tw("x", mix(r.m.x, x(), i / 4), 170);
      yield r.tw("y", top(), 170);
    }
    r.to({ sy: 0.3, oL: 0, oR: 0, c: 0, b: 0 });
    yield r.w8(600);
    r.to({ sy: 1.1, oL: 1, oR: 1, c: 0.5 });
    yield r.w8(160);
  } else {
    r.to({ sy: 0.84, gy: 0 });
    yield r.w8(120);
    yield fly(r, x(), top(), { peak: 18 });
  }
}

// Where the window is. If that has changed during the walk to it, or it has been closed, the way is planned again.
const spot = (w) => `${w.l()} ${w.w()} ${w.top()}`;
// The same at the beginning of a move. From now on that part of the edge counts which the move leads to.
function begins(m) {
  if (m.part) m.w.take((m.part[0] + m.part[1]) / 2);
  return spot(m.w);
}
// How far from the end of that part it comes to stand.
function inset(w, far = 48) {
  return Math.min(far, w.w() / 2);
}

// Folds itself into a spring and shoots up to that height. Now and then that is not enough the first time.
function* launch(r, y) {
  const x = r.m.x;
  if (y > 240 && !r.toy && Math.random() < 0.25) {
    r.to({ sy: 0.66, ear: -0.3 });
    yield r.w8(200);
    r.to({ sy: 1.2, ay: -16, ear: 0.7, oL: 1.2, oR: 1.2 });
    const up = Math.min(y * 0.6, 260);
    yield r.fn("y", 900, (p) => {
      r.m.y = up * 4 * p * (1 - p);
    });
    r.m.y = 0;
    r.to({ sy: 0.8, ay: 0, gy: -7, oL: 0.8, oR: 0.8 });
    dust(r, 3);
    yield r.w8(600);
  }
  // Fold by fold.
  for (const q of y > 240 ? [0.78, 0.6, 0.44] : [0.64]) {
    r.to({ sy: q, ear: -0.4, gy: -7, oL: 0.7, oR: 0.7 }, 1.6);
    S.crush();
    yield r.w8(130);
  }
  for (let i = 0; i < 5; i++) {
    r.kick({ b: i % 2 ? 40 : -40 });
    yield r.w8(45);
  }
  S.glide();
  dust(r, 3);
  r.to({ sy: 1.32, ear: 0.2, ay: -14, oL: 1.3, oR: 1.3, b: 0 }, 1.8);
  yield r.fn("y", 220 + y * 0.75, (p) => {
    r.m.y = y * Math.sin((p * Math.PI) / 2);
    r.m.x = x;
  });
  r.to({ sy: 1.1, ay: 0 });
}
// Hangs from an edge by its upper corners and pulls itself up to it. top: height of that edge.
function* pullUp(r, top, d) {
  S.pat();
  r.kick({ b: 130 * d });
  r.to({ ay: -22, ey: -16, ax: -3, sy: 1.18, ly: 8, ry: 8, oL: 1.35, oR: 1.35, gy: 6, ear: 0.5 });
  for (const q of [9, -7, 4]) {
    r.to({ b: q * d, lx: q * 0.7 * d, rx: q * 0.7 * d }, 0.7);
    yield r.w8(230);
  }
  if (Math.random() < 0.4) {
    // Looks down. Better not.
    r.to({ gy: 8, oL: 1.5, oR: 1.5 });
    yield r.w8(500);
    sweat(r, -d);
  }
  r.to({ gy: -7, oL: 0.6, oR: 0.6, b: 0, lx: 0, rx: 0 });
  const from = r.m.y;
  for (const q of [0.3, 0.18, 0.62]) {
    r.kick({ bum: 110 * d });
    r.to({ ly: -8, ry: 4 });
    yield r.tw("y", mix(from, top, q), 180);
    r.to({ ly: 4, ry: -8 });
  }
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, ly: 0, ry: 0, gy: 0 });
  yield fly(r, r.m.x, top, { peak: 16 });
}

const MOVE = {
  *hoist(r, m) {
    const { w, d } = m,
      was = begins(m);
    yield go(r, m.x, hurried(r) ? { v: 280, rate: 23 } : { v: 170, rate: 15 });
    if (!isThere(w) || spot(w) !== was) return;
    r.tgt = w;
    r.to({ gy: -8, ear: 1, gx: 0 });
    yield r.w8(350);
    const top = w.top() - r.fl;
    yield launch(r, Math.max(10, top - 62));
    yield pullUp(r, top, d);
    r.proud = Clock.now;
    yield arrive(r, w);
  },
  *cling(r, m) {
    const { w, d } = m,
      was = begins(m);
    yield go(r, m.x - 60 * d, hurried(r) ? { v: 280, rate: 23 } : { v: 170, rate: 15 });
    if (!isThere(w) || spot(w) !== was) return;
    r.tgt = w;
    r.to({ gx: 7 * d, gy: -5, ear: 1, sy: 0.8 });
    yield r.w8(320);
    yield go(r, m.x, { v: 260, rate: 22, lean: 12, ear: -0.5, keep: 1 });
    r.to({ ga: 0, b: 0, sy: 0.7 });
    yield r.w8(100);
    dust(r, 1, d);
    const top = w.top() - r.fl,
      at = clamp(90, w.r.bottom - r.fl + 24, top - 30);
    yield fly(r, m.side, at, { peak: 40 });
    r.side = d;
    // Smack against it, and down a little before it gets hold.
    S.pat();
    r.m.qx = 0.7;
    r.tw("qx", 1, 300, out);
    r.kick({ b: -110 * d });
    r.to({ oL: 0, oR: 0, c: 0, sy: 1.08, ear: 0.6 });
    yield r.w8(160);
    r.to({ oL: 1.3, oR: 1.3, gy: 6, ly: -6, ry: -6 });
    yield r.tw("y", Math.max(w.r.bottom - r.fl + 10, at - 34), 420, inn);
    r.to({ ly: 0, ry: 0, gy: -6 });
    yield r.w8(250);
    yield scaleTo(r, Math.max(r.m.y, top - 26), d);
    r.side = 0;
    yield overTheEdge(r, w, d);
    r.proud = Clock.now;
    yield arrive(r, w);
  },
  *side(r, m) {
    const { w, d } = m,
      was = begins(m);
    yield go(r, m.x, hurried(r) ? { v: 280, rate: 23 } : { v: 170, rate: 15 });
    if (!isThere(w) || spot(w) !== was || !sideFree(w, d, r.fl, w.top())) return;
    r.tgt = w;
    r.to({ gy: -7, ear: 1, gx: 3 * d });
    yield r.w8(300);
    const bottom = w.r.bottom - r.fl,
      top = w.top() - r.fl;
    if (bottom > 16) {
      // It hangs in the air: jump, and hold on to its lower end.
      const y = Math.min(bottom + 30, top - 30);
      yield launch(r, y);
      S.pat();
      r.kick({ b: 90 * d });
      r.to({ sy: 1.1, ly: 8, ry: 8 });
      yield r.w8(350);
    }
    r.side = d;
    yield scaleTo(r, Math.max(r.m.y, top - 26), d);
    r.side = 0;
    yield overTheEdge(r, w, d);
    yield arrive(r, w);
  },
  *leap(r, m) {
    const { w, d, from, edge } = m,
      was = begins(m);
    yield go(r, from - 70 * d, hurried(r) ? { v: 280, rate: 23 } : { v: 170, rate: 15 });
    if (!isThere(w) || spot(w) !== was) return;
    r.tgt = w;
    r.to({ gx: 7 * d, gy: w.top() > r.fl ? -6 : 4, ear: 1, sy: 0.84 });
    yield r.w8(320);
    yield go(r, from, { v: 250, rate: 22, lean: 12, ear: -0.5, keep: 1 });
    r.to({ ga: 0, b: 0, sy: 0.72, gx: 6 * d });
    yield r.w8(110);
    dust(r, 1, d);
    const top = w.top() - r.fl;
    if (top <= 70 && Math.random() > 0.3) {
      yield fly(r, edge + inset(w) * d, top, { spin: Math.random() < 0.35 });
    } else {
      // Too short: hangs by a corner, swings, and pulls itself up.
      const A = d > 0 ? "e" : "a";
      yield fly(r, edge - 34 * d, top - 58);
      S.pat();
      r.kick({ b: 160 * d, t: 60 * d });
      r.to({ [A + "x"]: 10 * d, [A + "y"]: -24, sy: 1.16, ly: 8, ry: 8, gy: 5, oL: 1.4, oR: 1.4, ear: 0.2 });
      yield r.w8(700);
      sweat(r, -d);
      r.to({ gy: -6, gx: 4 * d, b: 6 * d });
      yield r.w8(300);
      for (const q of [0.3, 0.2, 0.65]) {
        r.kick({ bum: 110 * d });
        yield r.tw("y", top - 58 + 58 * q, 190);
      }
      r.to({ [A + "x"]: 0, [A + "y"]: 0, ly: 0, ry: 0 });
      yield fly(r, edge + inset(w) * d, top, { peak: 14 });
    }
    yield arrive(r, w);
  },
  *wall(r, m) {
    const { w, d } = m,
      was = begins(m);
    yield go(r, m.x, hurried(r) ? { v: 280, rate: 23 } : { v: 170, rate: 15 });
    if (!isThere(w) || spot(w) !== was) return;
    r.tgt = w;
    r.to({ gy: -7, ear: 1, gx: -3 * d });
    yield r.w8(300);
    const top = w.top() - r.fl;
    r.wallAt = -d;
    r.m.wallX = r.m.x;
    yield scaleTo(r, top + 36, -d);
    // Looks, gathers courage, and goes.
    r.to({ gx: 7 * d, gy: 2, ear: 1, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    r.to({ sy: 0.8, b: -8 * d });
    yield r.w8(220);
    r.wallAt = 0;
    yield fly(r, m.edge + inset(w, 52) * d, top, { spin: Math.random() < 0.5, peak: 40 });
    r.proud = Clock.now;
    yield arrive(r, w);
  },
  *drop(r, m) {
    const { w, d } = m,
      was = begins(m);
    yield go(r, d > 0 ? r.hi + 12 : r.lo - 12, { v: 150, rate: 14 });
    if (!isThere(w) || spot(w) !== was) return;
    r.tgt = w;
    r.to({ gx: 5 * d, gy: 7, sy: 0.84 });
    yield r.w8(350);
    yield fly(r, m.x, w.top() - r.fl, { peak: 30, spin: Math.random() < 0.3 });
    yield arrive(r, w);
  },
  *down(r) {
    yield CLIPS.hopdown(r);
  },
  *balloon(r, m) {
    r.tgt = m.w;
    yield lift(r, m.w);
  },
};

// Goes there move by move, and looks again after each, because windows come and go. Stops when wanted() says so.
function* travel(r, good, balloon = false, wanted = () => true) {
  for (let i = 0; i < 8 && wanted(); i++) {
    const path = findPath(r, good, balloon);
    if (!path || !path.length) return;
    const { kind, w } = path[0];
    yield MOVE[kind](r, path[0]);
    if (w && !isThere(w) && !hurried(r)) {
      // Closed before it got there. Hm. It was up there a moment ago.
      const s = pick([1, -1]);
      watch(r, w.l() + w.w() / 2, w.top());
      r.to({ ear: 1, oL: 1.2, oR: 1.2, t: 7 * s });
      yield r.w8(550);
      r.blink();
      r.to({ t: -7 * s, ear: 0.3 });
      yield r.w8(500);
      rest(r);
      yield r.w8(200);
    }
  }
}

// Parkour for its own sake: from window to window, or from the panel onto a low one.
CLIPS.leap = function* (r) {
  for (let n = 0; n < 4; n++) {
    const j = pickLeap(r);
    if (!j) {
      if (!n) yield CLIPS.walk(r);
      return;
    }
    yield MOVE.leap(r, j);
    if (Math.random() < 0.35) break;
  }
  if (yield* swagger(r)) return;
  r.to({ oL: 0, oR: 0, c: -1, sy: 1.05, ear: 1 });
  yield r.w8(700);
};

// Jumps for something that is too high, in vain.
function* tryInVain(r, w) {
  yield go(r, clamp(w.l() + w.w() / 2, r.lo, r.hi), { v: 130, rate: 13 });
  for (let i = 0; i < 3; i++) {
    r.to({ gy: -7, ear: 1, sy: 0.74 });
    yield r.w8(300);
    r.to({ sy: 1.18, ay: -14 });
    r.jump(330 + i * 70);
    yield r.w8(750 + i * 80);
    r.to({ sy: 1, ay: 0 });
    yield r.w8(250);
  }
  sweat(r);
  r.to({ oL: 0.6, oR: 0.6, ear: -0.3, gy: -5 });
  yield r.w8(900);
}

// Onto a window, whatever way there is. If there is none, another window will do.
CLIPS.visit = function* (r) {
  let w = pickWin(r);
  const way = (to) => findPath(r, (p) => p.w === to, false);
  if (w && !way(w)) {
    const other = windowsToStandOn(r).filter((v) => v !== r.win && way(v));
    if (other.length && Math.random() < 0.85) w = pick(other);
  }
  if (!w) {
    if (!r.win) yield CLIPS.walk(r);
    return;
  }
  if (way(w)) yield travel(r, (p) => p.w === w);
  else {
    if (r.win) yield CLIPS.hopdown(r);
    yield tryInVain(r, w);
    if (!way(w)) {
      // Oh well.
      r.to({ oL: 1, oR: 1, gy: 0, b: 6 });
      yield r.w8(300);
      r.to({ b: -6 });
      yield r.w8(300);
      rest(r);
      return;
    }
    yield travel(r, (p) => p.w === w);
  }
  if (r.win !== w) return;
  if (Clock.now - r.proud < 4000 && (yield* swagger(r))) return;
  r.to({ gx: 6, ear: 1 });
  yield r.w8(500);
  r.to({ gx: -6 });
  yield r.w8(500);
  r.to({ oL: 0, oR: 0, c: -1, gx: 0 });
  yield r.w8(700);
};
