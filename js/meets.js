// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How a visit is put together: somebody comes, looks for something to do, and Tab makes something of it. What comes next depends on how the last one has
// ended, on what everybody is like, and on how they feel. In the end somebody goes again, and both of them remember that until Tab closes.

// Who comes, to what. Nobody at all if there is no room.
function whoAndWhere(r, who, to) {
  if (r.win || r.U < 560) return null;
  const name = FOLK[who] ? who : whoComes(r),
    things = keepsakes(r).filter((a) => !isLost(a) && !a.broken && a.x > 90 && a.x < r.U - 90),
    t = to || (things.length && Math.random() < 0.85 ? oneOf(things.map((a) => [a, 0.2 + fresher("at " + a.constructor.name, 4)])) : null);
  if (t) did("at " + t.constructor.name);
  // From the side on which there is something between it and Tab. That is where it comes to that first.
  const s = t ? (t.x > r.m.x ? 1 : -1) : roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
    near = s > 0 ? r.U - r.m.x : r.m.x;
  return { name, t, side: near < 150 ? -s : s, k: t ? likenessOf(t) : likenessOf({}), q: FOLK[name], out: "", n: 0, last: "" };
}
// The next one, out of all that fit. Not the same again, and rather something that one has not seen for a while.
function nextOf(list, c, r, v) {
  const all = [];
  c.wears = r.hat.kind && r.hat.at > 0.9 ? r.hat.kind : "";
  for (const n in list) {
    if (n === c.last || (c.told && !c.told.includes(n))) continue;
    const w = list[n].fits(c, list === ANSWERS ? v : r);
    if (w > 0) all.push([n, w * (0.12 + fresher(c.name + " " + n, 12)) * (0.4 + 0.6 * fresher(n, 6))]);
  }
  return oneOf(all);
}
// What it does to Tab that something like that has happened.
const LEAVESWITH = {
  nice: [["joy", 0.14], ["fond", 0.1]],
  oops: [["sad", 0.3], ["cross", 0.25]],
  naughty: [["cross", 0.25]],
  asks: [["wonder", 0.15], ["fond", 0.1]],
  gift: [["wonder", 0.4]],
  asleep: [["fond", 0.25]],
  shy: [["wonder", 0.15]],
  moved: [["wonder", 0.25]],
};
function* takesPart(r, c, who) {
  const v = wanes(),
    what = nextOf(who, c, r, v);
  if (!what) return false;
  did(c.name + " " + what);
  did(what);
  c.last = what;
  c.log = (c.log || []).concat(what);
  const out = yield* who[what].does(r, c);
  c.out = out || "meh";
  for (const [k, n] of LEAVESWITH[c.out] || []) moved(k, n, c.w.x);
  c.n++;
  return true;
}
function* visits2(r, c) {
  const { q } = c;
  visiting = c;
  touch.care = c.t;
  luck.at = Clock.now;
  // It is not to run into anything, and nothing is to run into Tab while it is not looking.
  const far = clamp((c.t ? c.t.x : r.m.x) + c.side * 700, -80, r.U + 80),
    w = (c.w = invites(r, c.name, far < 0 || far > r.U ? far : c.side > 0 ? r.U + 80 : -80, -c.side));
  const first = c.t ? reachOf(c.t).x + c.side * (reachOf(c.t).half + 60 + 24 * w.k) : r.m.x + c.side * 190;
  c.eyes = follows2(r, w, CALMLY);
  // Not everybody comes from the side of the screen.
  const way = comesInBy(r, c, clamp(first, 34, r.U - 34));
  if (way) {
    c.eyes.how = PUZZLED;
    r.kick({ ear: 5 });
    yield* takesTheWay(r, w, way, c);
    if (w.gone || w.leaving) return yield* bidsFarewell(r, c);
  } else if (q.slow) {
    // It has been on its way for a while already.
    w.x = clamp(first + c.side * 60, 20, r.U - 20);
    w.k = 0.05;
    slide(r, w, "k", 0.92, 260, spring2);
  }
  r.kick({ ear: 7 });
  yield r.w8(260);
  if (q.flies) yield* flits(r, w, clamp(first, 40, r.U - 40), r.base);
  else yield* gets(r, w, clamp(first, 34, r.U - 34), trusts(w) > 0.6 ? 1.35 : 1.1);
  w.sees = [r.m.x, r.fl + 50];
  c.eyes.how = PUZZLED;
  r.blink();
  yield r.w8(rnd(300, 700));
  // Somebody it knows is greeted.
  if ((knownTo[c.name] || 0) > 0.3) {
    yield* speaks(r, w);
    r.to(TOUCHED);
    yield* waves(r, 3, 0.7);
  }
  w.sees = null;
  yield* goesOnWith(r, c);
}
// As long as both of them feel like it.
function* goesOnWith(r, c) {
  const { w } = c,
    beats = c.beats || pick([3, 4, 4, 5, 6]),
    crowd = c.who2 || (!c.told && r.U > 760 && Math.random() < 0.28) ? pick([1, 2]) : -1;
  for (let i = 0; i < beats && !w.gone && !w.leaving; i++) {
    yield* takesItIn(r, c);
    if (i === Math.min(crowd, beats - 1) && !w.dozes && !w.move) {
      c.out = yield* joins(r, c, c.who2 || undefined);
      for (const [k, n] of LEAVESWITH[c.out] || []) moved(k, n);
      c.n++;
      continue;
    }
    // Whatever wants an answer gets one. Otherwise either of them goes on.
    const wants = ["asks", "gift", "asleep", "oops", "naughty", "moved"].includes(c.out),
      mine = c.n > 0 && (wants || Math.random() < 0.45);
    if (!(yield* takesPart(r, c, mine ? ANSWERS : DEEDS)) && !(yield* takesPart(r, c, mine ? DEEDS : ANSWERS))) break;
    yield r.w8(rnd(120, 420));
  }
  yield* bidsFarewell(r, c);
}
// And it goes on its way.
function* bidsFarewell(r, c) {
  const { w, q } = c;
  yield* takesItIn(r, c);
  c.over2 = true;
  c.eyes.ends();
  if (w.gone || w.leaving) {
    rest(r);
    return yield r.w8(400);
  }
  if (w.dozes) yield* wakes(r, c);
  if (c.it && !c.it.gone) c.it.leave(r);
  const s = w.x < 200 ? -1 : w.x > r.U - 200 ? 1 : -(Math.sign(r.m.x - w.x) || 1),
    well = trusts(w) > 0.55;
  if (well) {
    w.d = -(Math.sign(w.x - r.m.x) || 1);
    settlesDown(w);
    yield* speaks(r, w);
  }
  settlesDown(w, false);
  w.back = false;
  w.move = null;
  const way = c.friends ? null : goesOutBy(r, c, w, s),
    leaves2 = way ? spawn(goesOut(r, w, way, s, well)) : null;
  if (!way) w.goesOff(s, well ? Math.min(q.run, q.v * 1.9) : q.run);
  // Whoever has made friends goes with it.
  if (c.friends && !c.other.gone && !c.other.leaving) {
    settlesDown(c.other, false);
    c.other.back = false;
    c.other.goesOff(s, w.away.v * 0.96);
  }
  c.eyes = follows2(r, w, well ? TOUCHED : CALMLY);
  yield r.w8(350);
  if (well) {
    c.eyes.ends();
    r.to(Object.assign({ gx: 6 * s }, TOUCHED));
    yield* waves(r, 4, 0.8);
    yield r.w8(300);
  } else yield r.w8(900);
  // Whoever takes the way over a window is not gone yet, and Tab wants to see that.
  if (leaves2 && !leaves2.done) {
    c.eyes = follows2(r, w, well ? TOUCHED : CALMLY);
    yield leaves2;
  }
  c.eyes.ends();
  rest(r);
  yield r.w8(300);
}
CLIPS.meets = function* (r) {
  const q = soul.sendsFor;
  soul.sendsFor = {};
  if (r.win) return yield* dropsBy(r, q);
  const c = whoAndWhere(r, q.who, q.to && keepsakes(r).find((a) => a.constructor.name === q.to));
  if (!c) return yield* tinkers(r);
  if (q.side) c.side = q.side;
  yield* visits2(r, Object.assign(c, { told: q.told, beats: q.beats, who2: q.who2, how: q.how, how2: q.how2, way: q.way, wayOut: q.wayOut, out: q.out || "", n: q.out ? 1 : 0 }));
};
// Whatever comes to its mind. With what stands there, if there is something, and with itself if there is not.
CLIPS.whatever = function* (r) {
  if (!r.win && tinkersWith(r)) return yield* tinkers(r);
  for (let i = 0; i < 3; i++) {
    yield* improvises(r);
    yield r.w8(rnd(200, 700));
  }
};
