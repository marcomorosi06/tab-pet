// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Things and creatures that share the scene with Tab: they have a place on the screen of their own, move by themselves,
// and when Tab is interrupted they leave in their own way instead of vanishing. Positions are in units from the bottom
// left of the usable area, heights upwards.
// Its corner under its chin: it thinks.
const PONDERS = { ex: -24, ey: 62, ear: 0.6, gy: -7, oL: 0.85, oR: 0.85, c: 0.5 };

let wins = [], // the windows that Tab knows about, from the lowest to the highest, see setWindows()
  stack = []; // and everything that can hide one, dialogs too

class Actor {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.back = false; // drawn behind Tab
    this.gone = false;
    this.leaving = false;
    this.age = 0;
    this.stays = []; // clips during which it stays although another clip has begun
    this.still = false; // nothing to animate now
    this.leans = 1; // how much it goes along when Tab is painted further inwards than it stands
    this.pinned = false; // not at all, wherever it is
    this.unseen = false; // there is nothing of it in a mirror
  }
  // How far it reaches from its place: left, down, right, up.
  size() {
    return [40, 40, 40, 40];
  }
  tick(dt, r) {
    this.age += dt;
    this.step(dt, r);
  }
  step() {}
  // Asked to go. Whoever has no exit of its own just shrinks.
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.still = false;
    this.shrink = 1;
  }
}
function enter(r, a) {
  a.leans = leansOn(r, a);
  r.actors.push(a);
  r.run();
  return a;
}
// At the side of the screen Tab is painted further inwards than it stands, as far as it needs just then, see Rig.show(). What
// it holds goes with it, and so does what it sits on or in. Everything else stands there, and does not move because of that.
function leansOn(r, a) {
  const far = Math.abs(a.x - r.m.x),
    up = a.y - r.fl;
  if (a.pinned) return 0;
  return up > 8 ? (far < 62 && up < 120 ? 1 : 0) : far < 34 ? 1 : 0;
}
// One step of all of them. true while something moves.
const COMES = 0.12, // seconds in which somebody appears who has no entrance of their own,
  GOES = 0.16; // and in which one goes who has no exit: nobody is there, or not, from one frame to the next
function lingers(r, a) {
  if (a.sudden || (a.shrink !== undefined && a.shrink < 0.08) || (a.k !== undefined && a.k < 0.08)) return;
  const s = a.size(r);
  if (a.x + s[2] < 0 || a.x - s[0] > r.U || a.y - s[1] > r.Hh || a.y + s[3] < 0) return;
  a.ends = GOES;
  r.ghosts.push(a);
}
function acting(r, dt) {
  let busy = r.ghosts.length > 0;
  for (const a of r.ghosts) a.ends -= dt;
  r.ghosts = r.ghosts.filter((a) => a.ends > 0);
  for (const a of r.actors) {
    a.seen = (a.seen || 0) + dt;
    if (a.seen < COMES + 0.05) busy = true;
    const to = leansOn(r, a);
    // Whoever only walks past does not sit down with it.
    if (to < a.leans || a.y - r.fl > 8 || a.wasX === undefined || Math.abs(a.x - a.wasX) < 20 * dt) a.leans = nears(a.leans, to, 7, dt);
    a.wasX = a.x;
    if (a.keeps && !a.back && a.mayGoBack()) a.goesBack(r);
    if (a.hiddenBy && !isThere(a.hiddenBy.w)) isFound(r, a);
    if (a.still && !a.leaving) continue;
    // Somebody who is just jumping over something does not know that it is higher up than it says.
    if (a.hopUp) a.y -= a.hopUp;
    a.tick(dt, r);
    a.hopUp = a.over || a.hopUp ? hopOf(a, dt) : 0;
    if (a.hopUp) a.y += a.hopUp;
    comesAcross(r, a, dt);
    if (a.shrink !== undefined) {
      // Something large that goes leaves a small cloud behind.
      if (a.box && !a.puffed && a.shrink < 0.6 && Math.max(a.box[0], a.box[3]) > 36 && a.x > 0 && a.x < r.U) {
        a.puffed = true;
        const up = Math.min(60, a.box[3] * 0.4);
        r.burst("puff", 4, (i) => ({ x: 60 + a.x - r.m.x + (i - 1.5) * 13, y: 110 - a.y - r.oy() - up + [7, -6, -2, 9][i], vx: (i - 1.5) * 26, vy: -14 - 8 * (i % 2), s: [0.75, 1.05, 0.95, 0.7][i], grow: 0.5, life: 0.5 }));
      }
      a.shrink -= dt * 3.4;
      if (a.shrink <= 0) a.gone = true;
    }
    busy = busy || !a.still || a.leaving;
  }
  r.actors = r.actors.filter((a) => {
    if (a.gone) lingers(r, a);
    return !a.gone;
  });
  return busy || r.ghosts.length > 0;
}
// From now on something else says how high it is, starting from where it is just now, see hopOf().
function staysAt(a) {
  if (a.over && a.over.up) a.over = null;
  a.hopUp = 0;
}
// Another clip begins. null: all of them go.
function dismiss(r, name) {
  if (name === "held") clutches(r);
  for (const a of r.actors) {
    // In the hand some of them come along in their own way.
    if (name === "held" && a.held && !a.leaving) a.held(r);
    else if (name === null || !a.stays.includes(name)) a.leave(r, name);
    else if (a.calms) a.calms(r);
  }
}
// How much of whoever is being drawn is there at all, and a way to draw a part of them with less than that.
let veil = 1;
function veiled(g, k, f) {
  if (k <= 0.01) return;
  g.fade(veil * Math.min(1, k));
  f();
  g.fade(veil);
}
// One of them, where the canvas is now. back: some have a part that is behind Tab, and one in front of it.
function paintActor(r, g, a, back) {
  veil = a.ends !== undefined ? ease(clamp(a.ends / GOES, 0, 1)) : a.sudden ? 1 : ease(clamp(((a.seen || 0) + 0.012) / COMES, 0, 1));
  g.fade(veil);
  if (a.shrink !== undefined && a.shrink < 1) g.size(ease(Math.max(0.05, a.shrink)), ease(Math.max(0.05, a.shrink)));
  g.lit(1);
  if (a.paintBack && back) a.paintBack(g, r);
  else a.paint(g, r);
  g.lit(0);
}
// Something of its own that stands there whatever Tab does, or somebody who is here for a visit: where Tab is hidden that is not.
const standsApart = (a) => !!a.keeps || !!a.folk;
function paintActors(r, g, back) {
  for (const a of r.ghosts.length ? r.ghosts.concat(r.actors) : r.actors) {
    if (!a.paintBack && a.back !== back) continue;
    g.save();
    if (r.hem && !standsApart(a)) r.hems(g);
    g.move(a.x - r.m.x + 60 + r.inward * (a.leans - 1), 110 - a.y - r.oy());
    if (a.hiddenBy) screens(g, a);
    paintActor(r, g, a, back);
    g.restore();
  }
  veil = 1;
  g.fade(1);
}
// The box around everything that moves near Tab: that is what is drawn again.
function scenery(r) {
  const all = [],
    add = (x, y, s) => all.push([x - s[0], y - s[1], x + s[2], y + s[3]]);
  for (const a of r.actors.concat(r.ghosts)) if (!a.keeps) add(a.x + r.inward * a.leans, a.y, a.size(r).map((v) => v + 14));
  for (const f of r.flung) add(f.x, 110 - f.y, [90, 90, 90, 90]);
  for (const p of r.fxs) {
    // As large as it has become. What sways does that in its box, too.
    const k = 24 * Math.max(1, p.s + p.grow * Math.min(1, p.age / p.life)) + 10 + p.sway;
    add(p.x, 110 - p.y, [k, k, k, k]);
  }
  // It leans against the side of the screen, and is not quite where it says.
  if (Math.abs(r.shown - r.m.x) > 1) add(r.shown, r.fl + r.m.y - r.y, [Math.min(150, r.shown), 40, Math.min(150, r.U - r.shown), 190]);
  if (easel.k) for (const q of roomForEasel(r)) add(...q);
  // A hat that comes back from above.
  if (r.hat.up > 0) add(r.m.x - 14, r.fl + r.m.y - r.y + 76 + r.hat.up, [60, 70, 60, 90]); // headphones hang down
  // Two boxes, if there is a lot of nothing in between: somebody comes in at the side, and Tab is far away. That nothing need not be drawn again.
  all.sort((p, q) => p[0] - q[0]);
  let cut = all.length,
    gap = 130,
    edge = 1e9;
  all.forEach((q, i) => {
    if (q[0] - edge > gap) {
      gap = q[0] - edge;
      cut = i;
    }
    edge = i ? Math.max(edge, q[2]) : q[2];
  });
  return [all.slice(0, cut), all.slice(cut)].map((l) => (l.length ? l.reduce((p, q) => [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])]) : [0, 0, 0, 0]));
}

// Waits for an actor to get somewhere, but not for ever.
function* until(r, f, ms = 8000) {
  for (let t = 0; t < ms && !f(); t += 50) yield r.w8(50);
  return f();
}
// Looks at a place on the screen.
function watch(r, x, y, o = {}) {
  r.to(Object.assign({ gx: clamp((x - r.m.x) / 16, -8, 8), gy: clamp((r.fl + r.m.y + 40 - y) / 16, -7, 6) }, o));
}
// The middle of Tab, seen from the bottom of the screen.
const heart = (r) => r.fl + r.m.y - r.y + 36;
// Room to the left and to the right of it, on what it stands on.
const roomAt = (r, d) => (d > 0 ? r.hi - r.m.x : r.m.x - r.lo);
// What stands where it stands, on the floor or on the same window, from where to where.
const inTheWay = (r) => (keepsakes(r).filter((a) => a.on === r.win && !a.hand && !a.leaving && !a.folds).map((a) => [a.x - a.body()[0] - 16, a.x + a.body()[0] + 16]));
// How far it can go in that direction until it comes to something.
function clearAt(r, d) {
  return inTheWay(r).reduce((n, [a, b]) => {
    const far = d > 0 ? a - r.m.x : r.m.x - b;
    return far > -40 && far < n ? Math.max(0, far) : n;
  }, roomAt(r, d));
}
// A stretch of floor in that direction, or the other one when there is more of it there. Not where something stands already.
function freeSide(r) {
  const a = clearAt(r, 1),
    b = clearAt(r, -1);
  if (Math.min(a, b) > 320) return roomAt(r, 1) > roomAt(r, -1) ? 1 : -1;
  return a > b ? 1 : -1;
}
// The nearest place with so much empty floor beside it: where to stand, and on which side it is. null: everything is empty, or
// nothing is.
function clearing(r, room, side) {
  const things = inTheWay(r).sort((p, q) => p[0] - q[0]);
  if (!things.length) return null;
  const gaps = [];
  let from = r.lo - 40;
  for (const [a, b] of things) {
    if (a > from) gaps.push([from, a]);
    from = Math.max(from, b);
  }
  gaps.push([from, r.hi + 40]);
  let best = null;
  for (const [a, b] of gaps) {
    // Some room behind it as well.
    const back = Math.min(134, b - a - room - 10);
    if (back < 40) continue;
    for (const d of side ? [side] : [1, -1]) {
      const x = clamp(r.m.x, d > 0 ? a + back : a + 10 + room, d > 0 ? b - 10 - room : b - back),
        cost = Math.abs(x - r.m.x) + (d === (roomAt(r, 1) > roomAt(r, -1) ? 1 : -1) ? 0 : 30);
      if (x >= r.lo && x <= r.hi && (!best || cost < best.cost)) best = { x, d, cost };
    }
  }
  return best;
}
// The same while something moves: step() is asked in every frame, gets the seconds since the last one, and says when it is over.
function* whileMoving(r, step, ms) {
  let t = Clock.now,
    over = false;
  const run = r.fn("path", ms, () => {
    if (over) return;
    const dt = Math.min(0.05, (Clock.now - t) / 1000);
    t = Clock.now;
    over = !!step(dt);
  }, lin);
  while (!over && !run.done) yield r.w8(16);
  r.tws.delete("path");
  return over;
}
