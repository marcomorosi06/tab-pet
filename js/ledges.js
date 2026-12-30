// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The edges of the windows are really there. What one throws bounces off their sides and comes to rest on top of them, and whoever comes by walks along up
// there, jumps down, or looks out from behind. All of it goes by what one can see: an edge that something else covers is none, and where two windows
// stand side by side there is no edge between them, but one surface.

// ---- which edges there are ----

const rims = { tops: null, sides: null };
// The windows have moved. They are looked at again when somebody asks.
function forgetsRims() {
  rims.tops = rims.sides = null;
}
// What is left of these pieces without the one from p to q.
function without(pieces, p, q) {
  return pieces.reduce((all, [a, b]) => all.concat([[a, Math.min(b, p)], [Math.max(a, q), b]].filter((s) => s[1] - s[0] > 1)), []);
}
const FLUSH = 14; // so close to each other two windows are one surface
// Upper edges on which something can stand: { w, a, b, y }, from the highest to the lowest.
function ledges(r) {
  if (rims.tops) return rims.tops;
  const all = [];
  for (const w of wins) {
    const y = w.top();
    if (y < r.base + 26 || y > r.Hh - 44) continue;
    let free = w.parts().map(([a, b]) => [Math.max(a, 0), Math.min(b, r.U)]);
    for (const o of stack) if (o !== w && Math.abs(o.r.bottom - y) < FLUSH) free = without(free, o.r.x, o.r.x + o.r.fullW);
    for (const [a, b] of free) if (b - a > 34) all.push({ w, a, b, y });
  }
  return (rims.tops = all.sort((p, q) => q.y - p.y));
}
// Sides that stick out: { w, d, x, from, to }. d: 1 for the left one, -1 for the right one. from, to: heights.
function walls(r) {
  if (rims.sides) return rims.sides;
  const all = [];
  for (const w of wins) {
    for (const d of [1, -1]) {
      const x = d > 0 ? w.r.x : w.r.x + w.r.fullW;
      if (x < 14 || x > r.U - 14) continue;
      let free = sideSpans(w, d);
      for (const o of stack) if (o !== w && Math.abs((d > 0 ? o.r.x + o.r.fullW : o.r.x) - x) < FLUSH) free = without(free, o.r.bottom, o.r.top);
      for (const [p, q] of free) if (q - Math.max(p, r.base) > 24) all.push({ w, d, x, from: Math.max(p, r.base), to: q });
    }
  }
  return (rims.sides = all);
}
// The edge that something meets on its way down from one height to the other. past: a window that it has fallen past already.
function ledgeBetween(r, x, from, to, past) {
  return ledges(r).find((l) => l.w !== past && l.y <= from + 0.5 && l.y > to && x > l.a && x < l.b) || null;
}
// The one that something stands on.
function ledgeOf(r, w, x) {
  return ledges(r).find((l) => l.w === w && x > l.a - 3 && x < l.b + 3) || null;
}
// The side that something runs into on its way from x0 to x1, at that height. Whoever is in front of the window already does not notice it.
function wallBetween(r, x0, x1, y) {
  const d = Math.sign(x1 - x0);
  let best = null;
  for (const q of walls(r)) if (q.d === d && y > q.from - 4 && y < q.to + 4 && (q.x - x0) * d >= -1 && (x1 - q.x) * d > 0 && (!best || (best.x - q.x) * d > 0)) best = q;
  return best;
}
// One of these that something on the floor can go to. outer: on that side of Tab, 1 or -1.
function wallsAtFoot(r, high = 60) {
  return walls(r).filter((q) => q.from < r.base + 34 && q.to > r.base + high);
}
// ---- things ----

// What it takes to shake something off a window: how much faster or slower the window has to get at once.
const HOLDSON = { House: 420, Vase: 900, Letter: 1000, Mirror: 1000, Jigsaw: 1100, Pot: 1300, NovelBook: 1800 };
// It stands on a window, and goes where that goes.
function goesAlong(r, a) {
  const w = a.on,
    at = a.spot,
    l = isThere(w) && ledgeOf(r, w, a.x + w.r.x - at.x);
  if (!l) return losesHold(r, a, isThere(w) ? clamp(at.v * 0.6, -420, 420) : 0);
  const dx = w.r.x - at.x,
    dy = w.top() - at.y,
    dt = Math.max(30, Clock.now - at.t) / 1000,
    holds = HOLDSON[a.constructor.name] || 1000;
  if (!dx && !dy) {
    // It has stopped, and what stands on it would like to go on.
    if (!at.v || Clock.now - at.t < 90) return;
    const v = at.v;
    at.v = 0;
    if (Math.abs(v) > holds) return topplesOver(r, a, v * 0.4);
    a.nudge(clamp(v * 0.05, -34, 34));
    return;
  }
  // Put somewhere else at once, and not moved there: that takes nobody along.
  if (Math.abs(dx) > 260 || Math.abs(dy) > 260) return losesHold(r, a, 0);
  const v = dx / dt,
    up = dy / dt,
    jolt = Math.hypot(v - at.v, Math.min(0, up) * 0.6);
  Object.assign(at, { x: w.r.x, y: w.top(), t: Clock.now, v });
  a.x += dx;
  a.alt += dy;
  if (a.goal.x !== undefined) a.goal.x += dx;
  a.place += dx;
  a.nudge(clamp((at.v - v) * 0.04 - v * 0.012, -30, 30));
  if (jolt > holds) topplesOver(r, a, v * 0.35);
}
function standsOn(r, a, l) {
  a.on = l.w;
  a.fellPast = null;
  a.spot = { x: l.w.r.x, y: l.y, t: Clock.now, v: 0 };
}
// Half of it hangs over the end of the window: then it does not stay there. true: it is on its way down.
function hangsOver(r, a, l) {
  const s = a.x - l.a < l.b - a.x ? -1 : 1,
    end = s < 0 ? l.w.r.x : l.w.r.x + l.w.r.fullW;
  if (Math.abs(end - a.x) > 7 || end < 30 || end > r.U - 30 || Math.abs(end - (s < 0 ? l.a : l.b)) > 2) return false;
  a.fellPast = a.on;
  a.on = null;
  a.tosses(64 * s, 26, a.flat ? 0 : 170 * s);
  return true;
}
// Nothing under it any more. When a window is closed that is nobody's fault.
function losesHold(r, a, u) {
  touch.by = isThere(a.on) ? "hand" : "wind";
  a.on = null;
  a.tosses(u, 0, a.flat ? 0 : clamp(u * 0.3, -160, 160));
}
// It falls over, and most likely off.
function topplesOver(r, a, u) {
  touch.by = "hand";
  const s = Math.sign(u) || pick([-1, 1]);
  if (!a.struck(s, clamp(Math.abs(u) + 240, 240, 620))) a.tosses(u, 40, a.flat ? 0 : 120 * s);
}
