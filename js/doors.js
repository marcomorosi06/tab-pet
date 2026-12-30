// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What the edges of the windows are good for, see ledges.js. Nobody has to come in at the side of the screen when there is a window from behind which one
// can look out first, or one along which one can walk. Which way somebody takes depends on what is open just now, on where Tab is, and on who it is:
// a cat jumps down from up there, a hedgehog rolls up and lets itself fall, and a tortoise has a handkerchief with it.

// Nobody runs about on the window in which somebody works. Beside it one may look round the corner.
const shyOf = (w, much = 0) => (inUse(w) ? much : 1);

// ---- on an edge, and down from it ----

// How somebody gets down, and from how high up it does that.
const WAYDOWN = { cat: ["leaps", 470], rabbit: ["leaps", 290], mouse: ["leaps", 240], pup: ["leaps", 200], crab: ["leaps", 130], penguin: ["leaps", 120], goose: ["flutters", 3000], duck: ["flutters", 3000], bird: ["flutters", 3000], owl: ["flutters", 3000], spirit: ["drifts", 3000], hedgehog: ["rolls", 340] },
  // and how high up it can jump.
  WAYUP = { cat: 340, rabbit: 180, mouse: 130 };
// It stands up there now, and goes where the window goes. If that is too fast for it, or the window is closed, it comes down.
function standsUp(r, w, l) {
  const at = { x: l.w.r.x, y: l.y };
  w.edge = l.w;
  w.y = l.y;
  w.move = () => {
    const q = w.edge,
      dx = q.r.x - at.x,
      dy = q.top() - at.y;
    if (!isThere(q) || !ledgeOf(r, q, w.x + dx) || Math.abs(dx) > 26 || Math.abs(dy) > 26) {
      for (const k of ["x", "y"]) claims(w, k);
      settlesDown(w, false);
      // Not everybody has noticed that yet.
      if (w.late2 === undefined) w.late2 = !isThere(q) && !w.like2.flies && Math.random() < LINGERS ? Clock.now + rnd(380, 640) : 0;
      if (w.late2 > Clock.now) {
        w.sees = [w.x + 8 * w.d, w.late2 - Clock.now < 260 ? w.y - 300 : w.y + 20];
        w.ear = 9;
        return;
      }
      w.late2 = undefined;
      w.edge = null;
      w.sees = null;
      return landsOn(r, w, isThere(q) ? clamp(dx * 5, -240, 240) : 0, q);
    }
    if (dx) {
      claims(w, "x");
      w.x += dx;
      w.lean = clamp((w.lean || 0) - dx * 0.8, -14, 14);
    }
    at.x = q.r.x;
    at.y = q.top();
    // In the middle of a small jump it is up to that how high it is.
    if (Clock.now >= (w.curve || 0)) w.y = at.y;
    else w.y += dy;
  };
}
function stepsDown2(w) {
  w.edge = null;
  w.move = null;
}
// A jump, as high and as long as it has to be, with its own weight. up: how far it goes above the higher end of that.
function leapsTo(r, w, x, y, up = 18) {
  const v = Math.sqrt(2 * G * (Math.max(0, y - w.y) + up)),
    t = (v + Math.sqrt(Math.max(0, v * v + 2 * G * (w.y - y)))) / G;
  return arc(r, w, x, y, (G * t * t) / 8, t * 1000, lin);
}
// Where one gets to from there in that direction: a lower edge, if there is one just there, or the floor.
function nextDown(r, w, s, far) {
  const drop = w.y - r.base,
    step = clamp(34 + drop * 0.16, 44, 120),
    l = drop > Math.min(far, 230) && ledges(r).find((q) => q.w !== w.edge && q.y < w.y - 34 && q.y > r.base + 50 && w.x + s * step > q.a + 12 && w.x + s * step < q.b - 12);
  return { x: clamp(w.x + s * step, 26, r.U - 26), y: l ? l.y : r.base, l: l || null };
}
// A handkerchief with four strings. Whoever has none of his own weight to fear does not need one.
function drawHanky(g, a) {
  const q = a.opens,
    W = 27 * mix(0.35, 1, q),
    h = 17 * q;
  for (const x of [-1, -0.36, 0.36, 1]) g.path(`M0 ${f1(24 * q + 8)}L${f1(W * x)} ${f1(-2 * Math.abs(x) * q)}`, "", "#8f96ab", 1.1, 0.9);
  solid(g, `M${f1(-W)} 0Q${f1(-W * 0.96)} ${f1(-h * 1.25)} 0 ${f1(-h * 1.3)}Q${f1(W * 0.96)} ${f1(-h * 1.25)} ${f1(W)} 0Q${f1(W * 0.66)} ${f1(-4 * q)} ${f1(W * 0.34)} 0Q0 ${f1(-4 * q)} ${f1(-W * 0.34)} 0Q${f1(-W * 0.66)} ${f1(-4 * q)} ${f1(-W)} 0Z`, "#e8707e", 1.8, 0.95);
  for (const [x, y] of [[-0.6, -0.45], [0, -0.75], [0.6, -0.45], [-0.3, -0.25], [0.32, -0.22]]) g.oval(W * x, h * y - 1, 2.1, 1.8 * mix(0.4, 1, q), WH, "", 0, 0.95);
}
function* byHanky(r, w, x, y) {
  const [, hy] = w.like2.head || [0, w.like2.nose[1] + 8],
    top = () => w.y + (hy + 6) * w.k,
    h = put(r, w.x, top() + 6, [34, 40, 34, 30], drawHanky, { opens: 0, k: 0.86 });
  h.wearer = w;
  h.stays = STAYSON;
  h.move = () => {
    if (w.gone) return void (h.gone = true);
    h.x = w.x;
    h.y = top() + 30 * h.opens;
    h.rot = clamp((w.x - (h.was2 === undefined ? w.x : h.was2)) * -5, -16, 16);
    h.was2 = w.x;
  };
  slide(r, h, "opens", 0.4, 200);
  w.blinks = 1;
  yield r.w8(420);
  stepsDown2(w);
  const from = w.y,
    x0 = w.x,
    ms = clamp((from - y) * 7.4, 700, 4200);
  let sway = 0;
  // A moment of falling, and then it holds.
  slide(r, h, "opens", 1, 260, spring2);
  yield r.fn("drifts" + (w.uid || 0), ms, (p) => {
    sway = Math.sin(p * ms * 0.0034) * 12 * Math.sin(p * Math.PI);
    w.x = mix(x0, x, p) + sway;
    w.y = mix(from, y, p);
    w.rot = -sway * 0.7;
  }, (p) => mix(p * p, p, 0.75));
  w.rot = 0;
  w.sqV = -1.6;
  S.pat();
  h.move = null;
  h.wearer = null;
  slide(r, h, "opens", 0.12, 380);
  yield arc(r, h, w.x - 18 * w.d, w.y + 8, 4, 380);
  h.leave(r);
}
// Down to the floor, by way of whatever is on the way. s: in which direction.
function* getsDown(r, w, s) {
  const [how, far] = WAYDOWN[w.folk] || ["hanky", 0];
  for (let i = 0; i < 5 && w.y > r.base + 4 && !w.gone && !w.falls; i++) {
    const to = nextDown(r, w, s, far),
      drop = w.y - to.y;
    w.d = s;
    settlesDown(w, false);
    w.sees = [to.x + 14 * s, to.y + 8];
    yield r.w8(rnd(260, 520));
    if (w.falls || !w.edge) break;
    if (how === "leaps" && drop <= far) {
      // It measures that, and off it goes.
      w.sq = 0.76;
      yield r.w8(190);
      w.sq = 0.8;
      if (w.falls) break;
      stepsDown2(w);
      w.sqV = 4;
      yield leapsTo(r, w, to.x, to.y);
    } else if (how === "flutters" || how === "drifts") {
      stepsDown2(w);
      if (w.like2.flies) yield* flits(r, w, to.x, to.y, 18);
      else {
        w.falls2 = true;
        yield r.fn("down" + (w.uid || 0), clamp(drop * 3.6, 420, 2600), ((x0, y0) => (p) => {
          w.x = mix(x0, to.x, p);
          w.y = mix(y0, to.y, p) + 40 * p * (1 - p);
          if (how === "flutters") {
            w.flap = 0.5 + 0.5 * Math.sin(w.age * 26);
            w.sqV = Math.sin(w.age * 40) * 1.2;
          }
        })(w.x, w.y), lin);
        if (w.flap !== undefined) w.flap = 0;
      }
    } else if (how === "rolls" && drop <= far) {
      // One closes everything that one has, and lets go.
      w.scared = Clock.now + 2300;
      yield r.w8(420);
      if (w.falls) break;
      stepsDown2(w);
      slide(r, w, "rot", 360 * s, 900, lin);
      yield leapsTo(r, w, to.x, to.y, 8);
      S.pat();
      for (const h of [30, 11]) {
        w.sqV = -3;
        yield leapsTo(r, w, clamp(w.x + s * h * 0.9, 26, r.U - 26), to.y, h);
      }
      w.rot = 0;
      yield r.w8(500);
    } else yield* byHanky(r, w, to.x, to.y);
    w.sees = null;
    if (w.y > to.y + 1) break;
    w.sqV = -clamp(drop / 60, 1.6, 5);
    S.pat();
    if (drop > 160) r.burst("dust", 2, (k) => off(r, w, (k - 0.5) * 26, 3, { vx: (k - 0.5) * 60, vy: -16, s: 0.7, life: 0.4 }));
    if (to.l) standsUp(r, w, to.l);
    yield r.w8(220);
  }
  // Somebody has moved the window meanwhile.
  for (let i = 0; i < 80 && w.falls; i++) yield r.w8(50);
  w.on2 = undefined;
  w.sees = null;
}

// Up from behind an edge: two ears, then two eyes, and then it stands there. s: which way it looks then.
function* comesUp(r, w, l, x, s) {
  const tall = w.like2.nose[1] * w.k;
  Object.assign(w, { x, y: l.y - tall - 34, d: s, f: s, hiddenBy: { w: l.w }, fly: false });
  yield slide(r, w, "y", l.y - tall - 4, 260, out);
  w.sees = [r.m.x, r.fl + 40];
  yield r.w8(300);
  if (w.hiddenBy) yield slide(r, w, "y", l.y - tall * 0.66, 340, out);
  yield r.w8(rnd(500, 1000));
  if (w.hiddenBy) yield slide(r, w, "y", l.y - tall * 0.9, 120, inn);
  if (w.hiddenBy) {
    yield leapsTo(r, w, w.x + 8 * s, l.y, 12);
    if (w.hiddenBy) standsUp(r, w, l);
    w.hiddenBy = null;
    w.sqV = -2;
  }
  w.sees = null;
  yield r.w8(250);
}
// Over it, down on the other side, and gone.
function* goesUnder(r, w, l, s) {
  w.sees = null;
  settlesDown(w, false);
  w.d = s;
  w.sq = 0.8;
  yield r.w8(160);
  if (!w.edge) return;
  stepsDown2(w);
  yield leapsTo(r, w, w.x + s * 12, l.y + 1, 14);
  w.hiddenBy = { w: l.w };
  yield slide(r, w, "y", l.y - 110, 260, inn);
  if (w.hiddenBy) w.gone = true;
}

// ---- behind a window ----

// Only what is not behind the window can be seen of it. hiddenBy: { w, d } behind that side of it, or { w } behind its upper edge.
function screens(g, a) {
  const { w, d } = a.hiddenBy;
  if (d) {
    const x = f1((d > 0 ? w.r.x : w.r.x + w.r.fullW) - a.x);
    g.clip(d > 0 ? `M-900 -900H${x}V900H-900Z` : `M${x} -900H900V900H${x}Z`);
  } else g.clip(`M-900 -900H900V${f1(a.y - w.top())}H-900Z`);
}
// Whoever hides behind a window that is closed just then stands there.
function isFound(r, a) {
  a.hiddenBy = null;
  for (const k of ["x", "y"]) claims(a, k);
  a.ear = 16;
  a.sqV = 4;
  if (a.exits) {
    a.exits = false;
    a.goesOff(a.x > r.U / 2 ? 1 : -1, a.like2 ? a.like2.run : 300);
  } else if (a.y > r.base + 3 && a.like2) landsOn(r, a, 0);
}

// ---- which ways there are ----

// A hole of its own. It is there, because it is needed.
function drawHole(g, a) {
  g.path("M-13 0V-13Q-13 -27 0 -27Q13 -27 13 -13V0Z", "#2b2433", "#4a3f52", 2.4, 1);
  g.path("M-9 -13Q-9 -22 -1 -23", "", "#5d5168", 1.6, 0.6);
  if (a.eyes2 > 0.05) for (const x of [-4.5, 4.5]) g.oval(x, -11, 1.9, 2.4 * a.eyes2, "#fff6d8", "", 0, 1);
}
// The window that one sees at that place, if there is any.
const windowAt = (x, y) => stack.filter((o) => x > o.r.x && x < o.r.x + o.r.fullW && y > o.r.bottom && y < o.r.top).pop() || null;
// Whether a mouse finds a place for a hole there: in the lower edge of a window that comes down to the floor.
function holeFor(r, x) {
  const w = x > 60 && x < r.U - 60 && windowAt(x, r.base + 16);
  return w && !w.r.cover && w.r.bottom < r.base + 12 && [-22, 22].every((q) => windowAt(x + q, r.base + 16) === w) && !inTheWay(r).some(([a, b]) => x + 24 > a && x - 24 < b) ? w : null;
}
function oneWay(list) {
  const q = oneOf(list.map((d) => [d, d[2] * (0.15 + fresher("way " + d[0], 6))]));
  if (q) did("way " + q[0]);
  return q && q[1] ? { kind: q[0], at: q[1] } : null;
}
// How somebody can come in who is to be at x then. s: from which side. null: from the side of the screen, as everybody does.
function comesInBy(r, c, x) {
  const { q, name, side: s } = c,
    [how, far] = WAYDOWN[name] || ["hanky", 0],
    list = [["side", null, 1.1]];
  if (!q.flies)
    for (const l of wallsAtFoot(r, 50)) if (l.d === s && (l.x - x) * s > -20 && l.x > 60 && l.x < r.U - 60 && (!q.slow || (l.x - x) * s < 300)) list.push(["wall", l, 1.7 * shyOf(l.w, 0.5)]);
  for (const l of ledges(r)) {
    const end = s > 0 ? l.a : l.b,
      high = l.y - r.base;
    if (l.b - l.a < 100 || end < 50 || end > r.U - 50 || (end - x) * s < -30 || (q.slow && (end - x) * s > 260) || high < 60) continue;
    list.push(["ledge", l, (q.flies ? 1.8 : how === "hanky" ? 0.35 : high <= far ? 1.5 : 0.3) * shyOf(l.w)]);
  }
  if (name === "mouse")
    for (const far2 of [70, 150, 240]) {
      const w = holeFor(r, x + s * far2);
      if (w && !inUse(w)) list.push(["hole", { x: x + s * far2, w }, 0.8]);
    }
  if (c.way) return c.way === "side" ? null : ((d) => (d ? { kind: d[0], at: d[1] } : null))(list.find((d) => d[0] === c.way));
  return oneWay(list);
}
const WAYSIN = {
  // From behind a window. First of all it has a look.
  *wall(r, w, l) {
    const s = -l.d,
      [nose] = w.like2.nose,
      half = (bulkOf(w) || [20])[0],
      hidden = l.x - s * (Math.max(half, nose * w.k) + 12),
      peeks = l.x + s * (9 - nose * w.k * 0.45);
    Object.assign(w, { x: hidden, y: r.base, d: s, f: s, hiddenBy: { w: l.w, d: l.d }, fly: false });
    w.sees = [r.m.x, r.fl + 40];
    yield r.w8(rnd(200, 600));
    for (let i = 0, n = pick([1, 1, 2]); i < n; i++) {
      yield slide(r, w, "x", peeks, w.like2.slow ? 900 : rnd(260, 420), out);
      yield r.w8(rnd(500, 1100));
      if (i < n - 1 || (Math.random() < 0.3 && !w.like2.slow)) {
        // Not yet.
        yield slide(r, w, "x", hidden, 200, inn);
        yield r.w8(rnd(350, 900));
      }
    }
    w.sees = null;
    if (!w.hiddenBy) return;
    yield* gets(r, w, l.x + s * (half + 16), 1.1);
    w.hiddenBy = null;
  },
  // Two ears above the edge, then two eyes. Then it is up there, and has to come down.
  *ledge(r, w, l, c) {
    const s = -c.side,
      end = s > 0 ? l.b : l.a;
    if (w.like2.flies) {
      yield* flits(r, w, clamp(end - s * rnd(20, 70), l.a + 14, l.b - 14), l.y);
      standsUp(r, w, l);
      settlesDown(w);
      yield r.w8(rnd(500, 900));
      if (!w.falls) yield* speaks(r, w, 2);
      yield r.w8(400);
    } else {
      yield* comesUp(r, w, l, clamp(end - s * (w.like2.slow ? rnd(34, 60) : rnd(70, 200)), l.a + 26, l.b - 26), s);
      yield* gets2(r, w, end - s * 12);
    }
    yield* getsDown(r, w, s);
  },
  // Something has eyes in there.
  *hole(r, w, at, c) {
    const s = -c.side;
    Object.assign(w, { x: at.x, y: r.base, d: s, f: s, k: 0.02 });
    const h = put(r, at.x, r.base, [18, 4, 18, 34], drawHole, { k: 0.1, eyes2: 0, d: 1 });
    h.stays = STAYSON;
    h.goesBehind(r, w);
    slide(r, h, "k", 1, 260, spring2);
    yield r.w8(500);
    yield slide(r, h, "eyes2", 1, 120);
    yield r.w8(500);
    yield slide(r, h, "eyes2", 0.05, 70);
    yield slide(r, h, "eyes2", 1, 70);
    yield r.w8(450);
    h.eyes2 = 0;
    slide(r, w, "k", 0.92, 240);
    yield* gets(r, w, at.x + s * 30, 0.8);
    slide(r, h, "k", 0.03, 240, inn).then(() => { h.gone = true; });
  },
};
function takesTheWay(r, w, way, c) {
  return WAYSIN[way.kind](r, w, way.at, c);
}
// And how it can go again, in that direction.
function goesOutBy(r, c, w, s) {
  const { name, q } = c,
    list = [["side", null, 1.1]];
  if (q.flies || w.y > r.base + 4) return null;
  for (const l of wallsAtFoot(r, 50)) if (l.d === s && (l.x - w.x) * s > 30 && (l.x - w.x) * s < (q.slow ? 160 : 900) && l.x > 40 && l.x < r.U - 40) list.push(["wall", l, 1.7 * shyOf(l.w, 0.5)]);
  if (WAYUP[name])
    for (const l of ledges(r)) {
      const end = s > 0 ? l.a : l.b;
      if (l.b - l.a > 100 && (end - w.x) * s > 26 && (end - w.x) * s < 520 && l.y - r.base < WAYUP[name] && end > 40 && end < r.U - 40) list.push(["ledge", l, 1.5 * shyOf(l.w)]);
    }
  if (name === "mouse")
    for (const far of [90, 170, 260]) {
      const h = holeFor(r, w.x + s * far);
      if (h && !inUse(h)) list.push(["hole", { x: w.x + s * far, w: h }, 0.9]);
    }
  if (c.wayOut) return c.wayOut === "side" ? null : ((d) => (d ? { kind: d[0], at: d[1] } : null))(list.find((d) => d[0] === c.wayOut));
  return oneWay(list);
}
const WAYSOUT = {
  // Round the corner, and gone.
  *wall(r, w, l, s, well) {
    const nose = w.like2.nose[0] * w.k,
      half = (bulkOf(w) || [20])[0];
    yield* gets(r, w, l.x - s * (nose + 4), well ? 1.4 : 1.9);
    if (!isThere(l.w)) return;
    w.hiddenBy = { w: l.w, d: l.d };
    yield* gets(r, w, l.x + s * (half + nose + 16), well ? 1.3 : 1.9);
    if (well && w.hiddenBy && Math.random() < 0.6) {
      // One more look.
      w.d = -s;
      w.sees = [r.m.x, r.fl + 40];
      yield r.w8(500);
      yield slide(r, w, "x", l.x - s * (8 - nose * 0.45), 320, out);
      yield r.w8(900);
      yield slide(r, w, "x", l.x + s * (half + nose + 16), 260, inn);
    }
    if (w.hiddenBy) w.gone = true;
  },
  // Up there, and down on the other side.
  *ledge(r, w, l, s, well) {
    const end = s > 0 ? l.a : l.b;
    yield* gets(r, w, end - s * 30, 1.5);
    w.d = s;
    w.sees = [end, l.y];
    w.sq = 0.74;
    yield r.w8(260);
    w.sq = 0.78;
    if (!ledgeOf(r, l.w, end + s * 18)) return;
    w.sqV = 5;
    yield leapsTo(r, w, end + s * 18, l.y, 22);
    standsUp(r, w, l);
    w.sqV = -2.6;
    S.pat();
    yield r.w8(200);
    yield* gets2(r, w, end + s * rnd(50, 110));
    if (well && w.edge) {
      w.d = -s;
      settlesDown(w);
      w.sees = [r.m.x, r.fl + 40];
      yield r.w8(400);
      yield* speaks(r, w);
      yield r.w8(500);
      settlesDown(w, false);
    }
    if (w.edge) yield* goesUnder(r, w, l, s);
  },
  // Home.
  *hole(r, w, at, s) {
    const h = put(r, at.x, r.base, [18, 4, 18, 34], drawHole, { k: 0.1, eyes2: 0, d: 1 });
    h.goesBehind(r, w);
    h.stays = STAYSON;
    slide(r, h, "k", 1, 240, spring2);
    yield* gets(r, w, at.x - s * 14, 1.6);
    slide(r, w, "k", 0.3, 200);
    yield slide(r, w, "x", at.x, 180);
    w.gone = true;
    yield slide(r, h, "eyes2", 1, 100);
    yield r.w8(650);
    yield slide(r, h, "eyes2", 0.05, 80);
    yield slide(r, h, "k", 0.03, 240, inn);
    h.gone = true;
  },
};
// It goes by that way, and nobody has to wait for it. If something comes between it leaves as everybody does.
function* goesOut(r, w, way, s, well) {
  w.exits = true;
  yield* WAYSOUT[way.kind](r, w, way.at, s, well);
  w.exits = false;
  if (!w.gone && !w.leaving) {
    stepsDown2(w);
    w.hiddenBy = null;
    w.goesOff(s, w.like2.run);
  }
}

// ---- the hand has put it down up there ----

function* leftUpThere(r, c) {
  const { w } = c;
  c.eyes.ends();
  c.eyes = follows2(r, w, WORRIED);
  settlesDown(w);
  w.sees = [r.m.x, r.fl + 40];
  yield r.w8(700);
  if (w.falls || !w.edge) return;
  yield* speaks(r, w);
  const s = Math.sign(r.m.x - w.x) || 1,
    easy = (WAYDOWN[w.folk] || [])[0] === "leaps" || (WAYDOWN[w.folk] || [])[0] === "flutters";
  if (easy) {
    // What a view. Tab is quite small from here.
    delights(r, w, 800);
    for (let i = 0; i < 2 && w.edge; i++) {
      w.d = i % 2 ? s : -s;
      yield r.w8(rnd(500, 900));
    }
  } else {
    // And how does one get down from here? Tab goes there, and holds up what it has.
    w.blinks = 2;
    c.eyes.ends();
    yield go(r, clamp(w.x + s * 60, r.lo, r.hi), { v: 130, rate: 14, gy: -7 });
    r.to({ ax: -8, ay: -17, ex: 8, ey: -15, ear: 1.15, sy: 1.08, gy: -8, gx: -4 * s, b: 0, ga: 0 });
    for (let i = 0; i < 2; i++) {
      r.kick({ sy: 1.6 });
      yield r.w8(420);
    }
    c.eyes = follows2(r, w, WORRIED);
  }
  w.sees = null;
  if (w.edge) yield* getsDown(r, w, s);
  r.to(HANDSDOWN);
  c.eyes.how = TOUCHED;
  delights(r, w, 900);
  getsToKnow(w, easy ? 0.04 : 0.12);
  moved("fond", 0.12);
  c.out = "nice";
  yield r.w8(800);
}

// ---- what else one can do with an edge ----

// The nearest side of a window that somebody can walk up to from where it is.
function wallNear(r, x, far = 460) {
  return wallsAtFoot(r, 60).filter((l) => (l.x - x) * l.d > 24 && Math.abs(l.x - x) < far && !inTheWay(r).some(([a, b]) => Math.max(a, Math.min(x, l.x)) < Math.min(b, Math.max(x, l.x)) - 30)).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0] || null;
}
// An upper edge that it gets to with one jump, and from which end.
function ledgeFor(r, w, high) {
  let best = null;
  for (const l of ledges(r)) {
    if (l.b - l.a < 90 || l.y - r.base > high) continue;
    for (const s of [1, -1]) {
      const end = s > 0 ? l.a : l.b,
        far = Math.abs(end - w.x);
      if (end > 46 && end < r.U - 46 && far < 620 && (!best || far < best.far)) best = { l, s, end, far };
    }
  }
  return best;
}
// Up there, by way of the end at which one can jump.
function* getsUpOn(r, w, { l, s, end }) {
  if (w.like2.flies) {
    yield* flits(r, w, clamp(end + s * 24, l.a + 14, l.b - 14), l.y);
  } else {
    yield* gets(r, w, end - s * 30, 1.3);
    w.d = s;
    w.sees = [end, l.y];
    w.sq = 0.74;
    yield r.w8(280);
    w.sq = 0.78;
    if (!ledgeOf(r, l.w, end + s * 18)) return false;
    w.sqV = 5;
    yield leapsTo(r, w, end + s * 18, l.y, 22);
  }
  const now2 = ledgeOf(r, l.w, w.x);
  if (!now2) return landsOn(r, w, 0), false;
  standsUp(r, w, now2);
  w.sees = null;
  w.sqV = -2.6;
  S.pat();
  return true;
}
// Something of Tab's that stands on a window.
const upThere2 = (r) => keepsakes(r).find((a) => a.on && !a.loose && !a.hand && !a.riding && !a.folds && !a.leaving && ledgeOf(r, a.on, a.x)) || null;
// It falls off to the front, past the window on which it has stood.
function dropsOff(a, u, w = 60) {
  a.fellPast = a.on;
  a.on = null;
  a.tosses(u, w, a.flat ? u * 0.4 : u * 1.4);
}
Object.assign(DEEDS, {
  // Its claws want that. The window does not.
  scratches: { fits: (c, r) => (c.q === FOLK.cat && c.w.y < r.base + 3 && wallNear(r, c.w.x) && !inUse(wallNear(r, c.w.x).w) ? 1.1 : 0), *does(r, c) {
    const { w } = c,
      l = wallNear(r, w.x);
    if (!l) return "meh";
    const s = l.d;
    yield* gets(r, w, l.x - s * (w.like2.nose[0] * w.k - 6), 1.1);
    w.d = s;
    w.sees = [l.x, w.y + 60];
    yield r.w8(350);
    c.eyes.how = WORRIED;
    for (let i = 0; i < 9 && isThere(l.w); i++) {
      slide(r, w, "paw", i % 2 ? 0.5 : 1.25, 80);
      w.sqV = i % 2 ? 1.2 : -1;
      const y = i % 2 ? 24 : 38;
      r.fx("dash", off(r, w, (l.x - w.x) + 3 * s, y, { vx: 6 * s, vy: 90, s: 0.5, life: 0.2 }));
      if (i % 3 === 0) r.fx("bit", off(r, w, (l.x - w.x) - 4 * s, y, { vx: -50 * s, vy: -60, g: 420, vr: 300, col: "#a3adbd", s: 0.9, life: 0.6 }));
      S.fold();
      yield r.w8(110);
    }
    slide(r, w, "paw", 0, 140);
    w.sees = [r.m.x, r.fl + 40];
    yield r.w8(400);
    // It has done nothing.
    w.sees = null;
    w.d = -s;
    settlesDown(w);
    w.blinks = 2;
    yield r.w8(700);
    return "naughty";
  } },
  // One sees more from up there.
  looksOut: { fits: (c, r) => {
    const high = c.q.flies ? 900 : WAYUP[c.name] || 0,
      l = high && !c.w.move && ledgeFor(r, c.w, high);
    return l && !inUse(l.l.w) ? 1 : 0;
  }, *does(r, c) {
    const { w, q } = c,
      to = ledgeFor(r, w, q.flies ? 900 : WAYUP[c.name]);
    if (!to || !(yield* getsUpOn(r, w, to))) return "meh";
    c.eyes.how = PUZZLED;
    yield* gets2(r, w, to.end + to.s * rnd(40, Math.min(150, to.l.b - to.l.a - 40)));
    for (let i = 0; i < pick([2, 3]) && w.edge; i++) {
      w.d = i % 2 ? -to.s : to.s;
      settlesDown(w);
      w.sees = [w.x + w.d * 300, w.y + rnd(-80, 60)];
      yield r.w8(rnd(700, 1200));
    }
    w.sees = null;
    if (w.edge && Math.random() < 0.5) yield* speaks(r, w);
    c.eyes.how = TOUCHED;
    if (w.edge) yield* gets2(r, w, to.end + to.s * 12);
    if (w.edge) yield* getsDown(r, w, -to.s);
    for (let i = 0; i < 60 && w.falls; i++) yield r.w8(50);
    return "nice";
  } },
  // It stands there, right at the edge. One only has to push it a little. And a little more.
  topples: { fits: (c, r) => {
    const t = upThere2(r),
      l = t && ledgeOf(r, t.on, t.x);
    return l && (c.q.flies || l.y - r.base < (WAYUP[c.name] || 0)) && !c.w.move ? 5 : 0;
  }, *does(r, c) {
    const { w, q } = c,
      t = upThere2(r),
      l = t && ledgeOf(r, t.on, t.x);
    if (!l) return "meh";
    const ends = [1, -1].map((s) => ({ l, s, end: s > 0 ? l.a : l.b })).filter((e) => e.end > 46 && e.end < r.U - 46).sort((p, e) => Math.abs(p.end - t.x) - Math.abs(e.end - t.x));
    if (!q.flies && !ends.length) return "meh";
    c.eyes.how = PUZZLED;
    if (!(yield* getsUpOn(r, w, q.flies ? { l, s: Math.sign(t.x - w.x) || 1, end: t.x - (Math.sign(t.x - w.x) || 1) * 50 } : ends[0]))) return "meh";
    const s = Math.sign(t.x - w.x) || 1,
      there = () => t.on === l.w && !t.loose && !t.hand && w.edge;
    yield* gets2(r, w, t.x - s * (t.body()[0] + w.like2.nose[0] * w.k * 0.8));
    if (!there()) return "meh";
    w.d = s;
    settlesDown(w);
    // Does somebody look?
    c.eyes.how = WORRIED;
    w.sees = [r.m.x, r.fl + 40];
    yield r.w8(800);
    for (let i = 0; i < 3 && there(); i++) {
      if (q.flies) yield slide(r, w, "peck", 1, 90);
      else yield slide(r, w, "paw", 1.1, 100);
      if (!there()) break;
      t.nudge(16 * s);
      t.goal.x = t.x + 7 * s;
      t.busy = 0.4;
      S.pat();
      slide(r, w, "paw", 0.2, 130);
      if (w.peck) slide(r, w, "peck", 0, 120);
      w.sees = i % 2 ? [t.x, t.y + 20] : [r.m.x, r.fl + 40];
      yield r.w8(rnd(420, 800));
    }
    if (!there()) return "meh";
    if (!q.flies) slide(r, w, "paw", 1.2, 80).then(() => slide(r, w, "paw", 0, 200));
    touch.by = "beast";
    touch.who = w;
    dropsOff(t, 46 * s);
    r.to({ oL: 1.6, oR: 1.6, brow: -0.8, ear: 1.2 });
    // And after it. Gravity works here as well.
    w.sees = [t.x + 20 * s, r.base];
    yield r.w8(900);
    w.sees = null;
    touch.who = null;
    if (w.edge) {
      delights(r, w, 700);
      yield r.w8(500);
      yield* getsDown(r, w, -s);
    }
    return "naughty";
  } },
});
// Along an edge, on foot, whoever that is.
function* gets2(r, w, x) {
  const walk2 = (to) => slide(r, w, "x", to, clamp((Math.abs(to - w.x) / w.like2.v) * 1150, 140, 9000), ambles);
  for (let i = 0; i < 4; i++) {
    const l = w.edge && ledgeOf(r, w.edge, w.x);
    if (!l) return;
    const to = clamp(x, l.a + 10, l.b - 10),
      s = Math.sign(to - w.x) || w.d,
      nose = w.like2.nose[0] * w.k * 0.7 + 6,
      // Something of Tab's that stands there. It jumps over that, if it can.
      t = keepsakes(r).filter((a) => a.on === w.edge && !a.hand && !a.loose && (a.x - w.x) * s > 0 && (a.x - to) * s < a.body()[0] + nose).sort((p, q) => Math.abs(p.x - w.x) - Math.abs(q.x - w.x))[0];
    w.d = s;
    settlesDown(w, false);
    if (!t) return yield walk2(to);
    const [half, tall] = t.body(),
      near = t.x - s * (half + nose + 4),
      far = t.x + s * (half + nose + 4);
    if ((near - w.x) * s > 3) yield walk2(near);
    if (!w.edge || (far - (s > 0 ? l.b : l.a)) * s > -12 || tall > (w.like2.flies ? 200 : 76) || t.on !== w.edge) return;
    w.sq = 0.8;
    yield r.w8(150);
    if (!w.edge) return;
    w.sqV = 3;
    yield leapsTo(r, w, far, l.y, tall + 10);
    w.sqV = -2.4;
    S.pat();
  }
}

// ---- a chase that ends at a wall ----

// The side of a window that lies in the direction in which somebody runs away. h: after whom p runs from.
function cornerFor(r, h, p) {
  const s = dirTo(h, p);
  return p.like2.flies || p.like2.slow || p.move || h.move ? null : wallsAtFoot(r, 80).filter((l) => l.d === s && (l.x - p.x) * s > 46 && (l.x - p.x) * s < 700 && l.x > 70 && l.x < r.U - 70 && !inTheWay(r).some(([a, b]) => Math.max(a, Math.min(h.x, l.x)) < Math.min(b, Math.max(h.x, l.x)))).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] || null;
}
// One of them knows where the window ends. The other one only knows where the mouse is.
function* roundTheCorner(r, c, h, p, l) {
  const s = l.d,
    [hx] = h.like2.nose,
    [px, py] = p.like2.nose,
    half = (bulkOf(p) || [20])[0],
    hidden = l.x + s * (half + px * p.k + 12),
    there = () => isThere(l.w) && !awayYet(h, p) && !h.falls && !p.falls;
  c.eyes.ends();
  c.eyes = follows2(r, p, WORRIED);
  const flees = spawn((function* () {
    yield* gets(r, p, l.x - s * (px * p.k + 3), 2.1);
    if (!isThere(l.w) || p.gone || p.leaving) return;
    p.hiddenBy = { w: l.w, d: s };
    yield* gets(r, p, hidden, 2);
    p.d = -s;
  })());
  yield r.w8(300);
  yield* gets(r, h, l.x - s * (hx * h.k - 4), 2.3);
  if (!there()) {
    p.hiddenBy = null;
    yield flees;
    c.eyes.ends();
    return "meh";
  }
  // There.
  S.land(0.7);
  slide(r, h, "kx", 0.62, 60).then(() => slide(r, h, "kx", 1, 420, spring2));
  h.sqV = 5;
  h.ear = 14;
  r.burst("dash", 4, (i) => off(r, h, s * (hx - 4), 16 + 11 * i, { vx: -70 * s, vy: (i - 1.5) * 44, s: 0.7, life: 0.24 }));
  // Back from it, and so far that somebody has room to look round the corner.
  yield slide(r, h, "x", l.x - s * (hx * h.k * 0.62 + px * p.k * 0.9 + 24), 280, out);
  h.blinks = 3;
  settlesDown(h);
  const sway2 = spawn((function* () {
    for (let i = 0; i < 6 && !h.gone; i++) {
      r.fx("twinkle", off(r, h, (i % 3 - 1) * 15, (h.like2.nose[1] + 20 + 4 * (i % 2)) * h.k, { vy: 0, s: 0.6, life: 0.55 }));
      yield slide(r, h, "rot", i % 2 ? -5 : 5, 170);
    }
    yield slide(r, h, "rot", 0, 160);
  })());
  c.eyes.ends();
  startled(r, { gx: 7 * wayTo(r, h), brow: 0 });
  yield r.w8(650);
  if (wanes().joy > 0.25 || fond()) {
    // One should not laugh about that.
    glad(r, { gx: 5 * wayTo(r, h) });
    for (let i = 0; i < 5; i++) {
      if (i < 3) laughs(r);
      r.to({ sy: i % 2 ? 1.06 : 0.95 }, 0.9);
      yield r.w8(150);
    }
    r.to({ sy: 1 });
  }
  yield flees;
  yield sway2;
  c.eyes = follows2(r, p, PUZZLED);
  if (there() && p.hiddenBy) {
    // Is it still there? It is still there.
    yield slide(r, p, "x", l.x - s * (px * p.k * 0.55 - 6), 520, out);
    p.sees = [h.x, h.y + 24];
    yield r.w8(700);
    h.d = dirTo(h, p);
    h.sees = [p.x, p.y + py * p.k];
    p.sqV = 3;
    yield* speaks(r, p);
    yield r.w8(300);
    // Never mind. It had only wanted to have a look at that window.
    h.d = -s;
    h.sees = [h.x - 260 * s, h.y + 70];
    slide(r, h, "lid", 0.5, 200);
    yield r.w8(900);
    slide(r, h, "lid", 0, 200);
    p.sees = h.sees = null;
    if (p.hiddenBy) {
      yield slide(r, p, "x", hidden, 260, inn);
      // It lives there, more or less.
      if (p.hiddenBy) p.gone = true;
    }
  }
  p.sees = h.sees = null;
  moved("joy", 0.15);
  return "nice";
}
