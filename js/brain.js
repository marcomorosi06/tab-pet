// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab decides to do, and when. Priority: the hand, then the desktop, then its own whims.

const tab = new Rig();
const rand = (a, b) => a + Math.random() * (b - a);

// Seconds between small gestures and between scenes. No scenes when the second value is missing. stay: how long Tab reads or sits. go: how much more
// Tab likes to move than to sit. active: also climbs on the window in use. tire: how much a scene costs. nap: seconds. soon: when the first idea comes.
const PACE = {
  still: null,
  quiet: { micro: [50, 150] },
  normal: { micro: [5, 14], scene: [25, 70], stay: [40, 100], go: 1.8, tire: 0.45, nap: 240, soon: [4, 9] },
  lively: { micro: [3, 8], scene: [10, 30], stay: [40, 120], go: 2.5, tire: 0.3, nap: 60, active: true, soon: [1.5, 1.5] },
};

const WIDE = new Set(["climb", "around", "boat", "dropin", "run", "lurk", "perch", "wind", "umbrella", "ball", "scissors", "drip", "gale", "fireworks", "seek", "ghost", "duel", "lasso", "rodeo", "ballet", "pigeons", "knitting", "cookies", "coding", "treasure", "moon", "ufo", "heroics", "clues", "vanish", "flowerpot", "tower", "novel", "wreck", "kite", "hopes", "letter", "puzzle", "farewell", "upset", "shields", "guests", "tinkers", "whatever", "matches", "vanity", "admires", "wipes", "caught", "hangsup", "egg", "feast"].concat(Object.keys(ENDS)));
// In these there is somebody else, or something that stands there. At the very side of the screen Tab makes room for that first.
const ROOMY = new Set(["beach", "camp", "gift", "allergy", "scissors", "twins", "drip", "leaves", "egg", "feast"].concat(Object.keys(ENDS)));
const MOVES = new Set(["stroll", "walk", "run", "hops", "tiptoe", "inchworm", "climb", "around", "plane", "visit", "leap", "hopdown", "cartwheel", "frog", "crab", "crane", "swing", "beside", "caretakes"]);
const LONG = new Set(["swing", "beach", "read", "sit", "coffee", "bubbles", "tune"]);
const STAY = new Set(["asleep", "tired", "hiding", "curious"].concat([...DROWSY]));
const SLEEPY = new Set(["asleep", "camp", "turnsin", "rises", "laid"].concat([...DROWSY]));
const COST = {
  twins: 0.12,
  scissors: 0.16,
  gale: 0.14,
  swing: 0.06,
  camp: -0.3,
  fireworks: 0.12,
  morning: -0.3,
  run: 0.16,
  hops: 0.1,
  hopes: 0.05,
  dance: 0.14,
  cartwheel: 0.12,
  backflip: 0.12,
  visit: 0.14,
  climb: 0.16,
  leap: 0.1,
  workout: 0.2,
  tinkers: 0.03,
  meets: 0.05,
  coffee: -0.3,
  sit: -0.04,
  read: -0.03,
  nuzzle: 0,
  thaws: 0,
  ruffled: 0,
  novel: -0.02,
  letter: -0.01,
  puzzle: 0,
  vanity: 0,
  wipes: 0,
  comfort: -0.05,
  farewell: 0,
  flowerpot: 0.01,
  greetsback: 0,
  arrives: 0,
  born: 0,
  turnsin: 0,
  guests: 0,
  feast: -0.1,
  alarmed: 0.03,
  reels: 0,
  again: 0,
  solid: 0,
  laid: 0,
};
const NEWS = { swing: -0.3, crane: -0.2, frog: -0.15, crab: -0.15, scissors: -0.2, perch: -0.3, visit: -0.5, leap: -0.15, lurk: -0.4, tiptoe: -0.2, walk: -0.12, climb: -0.4, plane: -0.3, around: -0.3, idea: -0.15 };

// Reactions another program may ask for. Anything else is ignored.
const REACTIONS = { done: "backflip", fail: "sad", hello: "wave", love: "love", look: "startled" };

// What nobody has written down turns out differently every time.
const VARIED = new Set(["tinkers", "meets", "whatever"]);
const recent = [];
let now = "calm";
let run = 0;
let pace = "normal";
let away = false;
let sleeper = 0; // what it is doing in its sleep, until that is over: the number of that clip
let sign = null; // the same for a small gesture
let awayAt = 0; // since when, and only until somebody is back
let backAt = -1e9;
let saving = false; // the battery is low: fewer ideas, except in Lively
let blocked = false;
let dozed = false;
let allowWindows = true;
let pats = [];
let sceneAt = 0;
let planned = ""; // the next scene, if it is not left to chance
let lifeTimer = null;
let greets = ""; // the user has been away, and this is how Tab is going to say hello
let craneAt = 3600000; // not before: the first hour, and then for hours
let lastDrift = 0;
let breaths = 0;
const SOUND = 9; // after so many of them it is fast asleep
let napUntil = 0;
let sleptAt = 0;
let napAfter = 26 * 60000; // how long it stays awake
let watched = false; // whether KWin tells when the pointer moves abruptly nearby
let toldAsleep = false;
let throwIt = null;
let toSleep = false; // the clip that runs ends in sleep
let trail = []; // where the hand has been in the last moments
let grab = false;
let parting = false; // it says goodbye, and then it is gone
let fresh = null; // the window that opened last, until Tab has been there
let lookedAt = -1e9;
let glanceEnd = null;

// ---- windows ----

class Win {
  constructor(id) {
    this.id = id;
    this.r = null;
  }
  l() {
    return this.r.a;
  }
  w() {
    return this.r.b - this.r.a;
  }
  top() {
    return this.r.top;
  }
  // All parts of its upper edge that no other window covers, from and to.
  parts() {
    const q = this.r.parts || [],
      list = [];
    for (let i = 0; i + 1 < q.length; i += 2) list.push([q[i], q[i + 1]]);
    return list.length ? list : [[this.r.a, this.r.b]];
  }
  over(x, inside) {
    return this.parts().some(([a, b]) => x > Math.max(0, a) + Math.min(inside, (b - a) / 3) && x < b - Math.min(inside, (b - a) / 3));
  }
  // The part at x, or the nearest one, is the one that counts. l() and w() are about that.
  take(x) {
    const far = ([a, b]) => Math.max(0, a - x, x - b);
    this.at = x;
    [this.r.a, this.r.b] = this.parts().reduce((p, q) => (far(q) < far(p) ? q : p));
  }
}

// A window Tab can reach. low: it must come down near the floor, so Tab can hide behind it.
function pickWin(r, low) {
  const ok = wins.filter(
    (w) =>
      w !== r.win &&
      (!w.r.active || (PACE[pace] && PACE[pace].active)) &&
      w.w() > (low ? 120 : 60) &&
      (low ? w.r.bottom < r.base + 44 && w.top() > 80 && standsBy(r, w, w.l() + w.w() + 60 < r.U ? -1 : 1) : w.top() > 30 && w.top() < r.Hh - headroom(r)) &&
      w.l() < r.U - 70 &&
      w.l() + w.w() > 70,
  );
  if (fresh && ok.includes(fresh)) return fresh;
  // Often the highest one, because it is there.
  if (!low && Math.random() < 0.4) return ok.sort((a, b) => b.top() - a.top())[0];
  ok.sort((a, b) => Math.abs(a.l() + a.w() / 2 - r.m.x) - Math.abs(b.l() + b.w() / 2 - r.m.x));
  return ok[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * ok.length)];
}

// In the quieter settings the window in use is left alone, or nearly so.
function inUse(w) {
  return !!w.r.active && !(PACE[pace] && PACE[pace].active);
}
// What is in front of a window, from the lowest to the highest.
function inFrontOf(w) {
  return stack.slice(stack.indexOf(w) + 1);
}
function isThere(w) {
  return wins.includes(w);
}

// Whether a window fills the whole screen, apart from the panel.
function filled() {
  return stack.some((w) => w.r.x < 10 && w.r.x + w.r.fullW > tab.U - 10 && w.top() > tab.Hh - 14 && w.r.bottom < tab.lift + 30);
}

// The parts of the side of a window that no other window covers, from and to, as heights. d: 1 for the left side.
function sideSpans(w, d) {
  const edge = d > 0 ? w.r.x : w.r.x + w.r.fullW;
  let free = [[w.r.bottom, w.top()]];
  for (const o of inFrontOf(w)) {
    if (edge < o.r.x - 2 || edge > o.r.x + o.r.fullW + 2) continue;
    free = free.reduce((a, [p, q]) => a.concat([[p, Math.min(q, o.r.bottom)], [Math.max(p, o.r.top), q]].filter((s) => s[1] - s[0] > 0)), []);
  }
  return free;
}
// Whether one can see all of that side between two heights. There is nothing to climb on otherwise: it would go up in front of
// whatever lies there.
function sideFree(w, d, from, to) {
  return to - from < 4 || sideSpans(w, d).some(([a, b]) => a <= Math.max(from, w.r.bottom) + 6 && b >= Math.min(to, w.top()) - 6);
}

// A piece of the side of a window that can be seen and reached from the panel, also if the window is behind others and
// its upper edge is covered. d: 1 for the left side. from, to: heights.
function pickSide(r) {
  const list = [];
  wins.forEach((w) => {
    if (w.r.active && !(PACE[pace] && PACE[pace].active)) return;
    for (const d of [1, -1]) {
      const edge = d > 0 ? w.r.x : w.r.x + w.r.fullW,
        x = edge - 27 * d;
      if (x < 50 || x > r.U - 50) continue;
      const free = sideSpans(w, d).map(([p, q]) => [Math.max(p, r.base), Math.min(q, r.Hh - 110)]);
      for (const [from, to] of free) if (to - from > 130 && from - r.base < spring(r) && to - r.base > 150) list.push({ w, d, x, from, to });
    }
  });
  return list.length ? pick(list) : null;
}

// The highest window top below Tab, which is where it lands, or null for the panel.
function landing(r) {
  const h = r.fl + r.m.y;
  return wins.filter((w) => w.over(r.m.x, 8) && w.top() < h - 5 && w.top() > r.base + 10).sort((a, b) => b.top() - a.top())[0] || null;
}

// The window whose top lies between these two heights under Tab, for something that comes down fast.
function wallTops(r, from, to) {
  return wins.filter((w) => w.over(r.m.x, 6) && w.top() <= from && w.top() > to && w.top() > r.base + 10).sort((a, b) => b.top() - a.top())[0];
}

function hurl(f) {
  throwIt = f;
}
function takeFlight() {
  const f = throwIt;
  throwIt = null;
  return f;
}

// Where Tab may stand. In the quieter settings it leaves the window in use alone.
function windowsToStandOn(r) {
  return wins.filter((w) => {
    const ok = !w.r.active || toy.on || (PACE[pace] && PACE[pace].active);
    return ok && w.top() > r.base + 30 && w.top() < r.Hh - headroom(r) && w.parts().some(([a, b]) => Math.min(b, r.U) - Math.max(a, 0) > 60);
  });
}

// The best jump from where Tab stands: across a gap, or up from the panel. d: direction. from: where it takes off.
// edge: the side of the window that it reaches first.
function pickLeap(r) {
  let best = null;
  for (const w of wins) {
    if (w === r.win || (w.r.active && !(PACE[pace] && PACE[pace].active))) continue;
    const a = w.l(),
      b = w.l() + w.w(),
      rise = w.top() - r.fl;
    if (w.w() < 70 || a < 10 || b > r.U - 10 || w.top() > r.Hh - headroom(r) - 6 || rise > (r.win ? 190 : 330) || rise < -420) continue;
    for (const d of [1, -1]) {
      const edge = d > 0 ? a : b;
      let from;
      if (r.win) {
        const end = d > 0 ? r.win.l() + r.win.w() : r.win.l();
        const gap = (edge - end) * d;
        if (gap < -30 || gap > 280) continue;
        from = end - 16 * d;
      } else {
        // A run-up beside the window.
        if (rise < 40) continue;
        from = edge - 95 * d;
        if (from - 80 * d < r.lo || from - 80 * d > r.hi) continue;
      }
      const way = Math.abs(from - r.m.x);
      if (!best || way < best.way) best = { w, d, from, edge, way };
    }
  }
  return best;
}

// Something happened to a window nearby: Tab looks there. A new window makes it curious, so it may go and see.
function notice(x, y, opened) {
  if (now !== "calm" || grab || blocked || away || pace === "still") return;
  const moved = !opened && Clock.now - lookedAt < 250;
  lookedAt = Clock.now;
  if (moved) return; // the eyes follow a moving window in small steps
  S.mine = false;
  const u = clamp((x - tab.m.x) / 260, -1, 1);
  const v = clamp((y - tab.fl - 40) / 260, -1, 1);
  if (glanceEnd) Clock.cancel(glanceEnd);
  tab.to({ gx: u * 8, gy: -v * 6, b: u * 7, t: u * 4, ear: 1, oL: 1.12, oR: 1.12, sy: opened ? 1.07 : 1.03 });
  if (opened) tab.kick({ ear: 8 });
  glanceEnd = Clock.after(opened ? 1500 : 900, () => {
    glanceEnd = null;
    if (now !== "calm" || grab) return;
    tab.blink();
    rest(tab);
  });
}

// covered: the window is still there, and only something else has come in front of it.
function windowGone(covered = false) {
  const high = tab.m.y + tab.fl - tab.base > 30;
  // That there is nothing under its feet any more it can overlook for a while. What has come in front of that it can not, nor what it has been climbing.
  tab.unaware = !covered && !!tab.win && Math.abs(tab.m.y) < 12 && !tab.air && !tab.side;
  if (tab.win) tab.ground(null);
  tab.tgt = null;
  act(high ? "coyote" : idle(), high);
}

let known = false; // whether this is not the first list of windows
function setWindows(list) {
  const old = new Map(stack.map((w) => [w.id, w]));
  const next = [],
    sides = []; // which of them have moved, and from where to where
  const first = !known;
  known = allowWindows;
  for (const r of allowWindows ? list : []) {
    const w = old.get(r.id) || new Win(r.id);
    const before = w.r;
    w.r = r;
    // Several parts of the top can be visible. The one under Tab counts, or the one that it is on its way to.
    if (w === tab.win) w.take(tab.m.x);
    else if (w.at !== undefined) w.take(w.at);
    next.push(w);
    const mx = r.x + r.fullW / 2;
    const my = (r.top + r.bottom) / 2;
    if (r.cover) continue;
    if (!before && !first) {
      notice(mx, my, true);
      moved("wonder", 0.18);
      if (PACE[pace] && PACE[pace].scene) {
        fresh = w;
        mind.curious = clamp(mind.curious + 0.3, 0, 1);
        if (PACE[pace].active) {
          sceneAt = Math.min(sceneAt, Clock.now + 2500);
          tab.until = 0; // puts the book away
        }
      }
    } else if (before && (before.x !== r.x || before.top !== r.top) && tab.win !== w) notice(mx, my, false);
    if (before && before !== r) for (const d of [1, -1]) {
      const [was, is] = [before, r].map((q) => (d > 0 ? q.x : q.x + q.fullW));
      if (was !== is) sides.push([w, d, was, is]);
    }
    if (!before || (before.a === r.a && before.b === r.b && before.top === r.top)) continue;
    if (tab.tgt === w) windowGone();
    else if (tab.win === w) {
      const dx = r.x - before.x;
      // The edge of the screen holds Tab back, and the window goes on without it.
      const x = clamp(tab.m.x + dx, 40, tab.U - 40);
      const gone = x < r.a + 12 || x > r.b - 12 || r.top > tab.Hh - 40;
      if (!gone && !dx && before.top === r.top) continue; // only more or less of it is visible
      if (Math.abs(dx) > 170 || gone) {
        windowGone(!dx && before.top === r.top);
        continue;
      }
      tab.m.x = x;
      if (now !== "ride") {
        tab.keepShades = true;
        act("ride");
        tab.tws.delete("x"); // the window carries Tab, so nothing else may move it sideways
      }
      tab.fl = w.top();
      tab.kick({ b: -clamp(dx, -40, 40) * 7, t: -clamp(dx, -40, 40) * 4 });
      surf.push(dx, w.top() - before.top);
      if (tab.m.shade > 0.9 && surf.far > 60) swept(tab, dx);
    }
  }
  for (const w of wins) if (!next.includes(w) && w !== tab.win && w !== tab.tgt) notice(w.r.x + w.r.fullW / 2, (w.r.top + w.r.bottom) / 2, false);
  stack = next;
  wins = next.filter((w) => !w.r.cover);
  forgetsRims();
  // Whatever stands up there finds out by itself whether there is still something under it.
  const up = tab.actors.filter((a) => (a.keeps && a.on) || a.edge);
  for (const a of up) if (a.keeps) a.busy = Math.max(a.busy, 0.1);
  if (up.length) letsSee();
  feelsTheSide(tab);
  // Whoever only stands there can be pushed along by a window, if that does not come too fast.
  if (now === "calm" && !grab && !blocked && !away && hasIdeas()) sides.some((q) => isPushed(tab, ...q));
  if (fresh && !wins.includes(fresh)) fresh = null;
  for (const w of [tab.win, tab.tgt]) if (w && !wins.includes(w)) return windowGone();
  if (!hasHold(tab)) return windowGone();
  if (tab.behind && !(wins.includes(tab.behind) && standsBy(tab, tab.behind, tab.behindBy))) tab.behind = null;
}
// Whether that is still there which it is climbing. If something has come in front of it, it has nothing to hold on to.
function hasHold(r) {
  const h = r.fl + r.m.y;
  return !(r.tgt && r.side) || sideFree(r.tgt, r.side, h + 6, h + 56);
}
// Whether one can see the side of a window next to where Tab stands, as high as Tab is. d: 1 for the left side.
function standsBy(r, w, d) {
  return sideFree(w, d, Math.max(r.base, w.r.bottom) + 4, r.base + 84);
}

// ---- acting ----

function* play(name, keep, seconds) {
  // After the goodbye there is nothing.
  if (parting && name !== "goodbye") return;
  if (name !== "easel") closeEasel(tab);
  wall2.at = null;
  // Whoever comes between while it changes finds it in the new things.
  if (dressed.next && name !== "dresses") changeInto(tab, dressed.next);
  if (name !== "calm") newTake();
  const id = ++run,
    before = now,
    from = name === "toy" && (LINKS[before] || (ENDS[before] && oneLook));
  if (!ENTRANCES.has(name) || !ENTRANCES.has(before)) tab.belongs = null;
  makesOf(name);
  if (from) {
    // The scene itself meets the paper clip first.
    now = name;
    toSleep = false;
    tab.capOn = false;
    tab.until = 0;
    tab.halt();
    toy.busy = true;
    yield from(tab);
    if (id !== run) return;
  }
  dismiss(tab, name);
  const folded = FOLDED.has(tab.form) || tab.form === "ball",
    asItIs = folded && (name === "landed" || name === "soars" || name === "thrown");
  if (FOLDED.has(tab.form) && name !== "terror" && !asItIs) {
    now = name;
    tab.halt();
    yield openUp(tab);
    if (id !== run) return;
  }
  toSleep = false;
  // On its way down everything still goes round.
  tab.reeling = tab.reeling && (name === "fall" || name === "thrown" || name === "landed" || name === "soars");
  tab.capOn = SLEEPY.has(name);
  tab.until = Clock.now + (seconds || 0) * 1000;
  const inSleep = DROWSY.has(name);
  now = inSleep ? "asleep" : name;
  sleeper = now === "asleep" ? id : 0;
  // Whoever wakes up by itself does so from where it lies.
  if (asItIs || name === "rises") tab.halt();
  else if (inSleep) tab.stop();
  else if (name === "calm" && !tab.form && !tab.m.y && !tab.m.spin && !tab.m.turn) tab.stop();
  else tab.reset(keep, name === "toy");
  if (tab.win && WIDE.has(name) && !isAbout(tab, name)) {
    yield tab.w8(120);
    yield CLIPS.hopdown(tab);
    yield tab.w8(200);
  }
  const inside = clamp(tab.m.x, ELBOW, tab.U - ELBOW);
  if (ROOMY.has(name) && !tab.win && tab.U > 420 && Math.abs(inside - tab.m.x) > 3) {
    yield tab.w8(tab.air ? 450 : 120);
    yield go(tab, inside, { v: 110, rate: 12 });
    yield tab.w8(100);
  }
  const clip = CLIPS[name];
  if (Array.isArray(clip)) {
    for (const [ms, f] of clip) tab.later(ms, () => f(tab));
    yield tab.w8(clip[clip.length - 1][0] + 700);
  } else {
    if (!keep) yield tab.w8(tab.air ? 450 : 120);
    yield clip(tab);
  }
  if (id !== run) return;
  sleeper = 0;
  if (name === "visit") fresh = null;
  if (PLOT[name]) recalls(name);
  if (name === "splat") shakesThings(tab, 0.5);
  const cost = COST[name] === undefined ? 0.02 : COST[name];
  const tire = PACE[pace] && PACE[pace].tire !== undefined ? PACE[pace].tire : 1;
  mind.energy = clamp(mind.energy - (cost > 0 ? cost * tire : cost), 0, 1);
  mind.curious = clamp(mind.curious + (NEWS[name] === undefined ? 0.03 : NEWS[name]), 0, 1);
  if (!STAY.has(name) && name !== "calm") settle();
}
function act(name, keep, seconds) {
  return spawn(play(name, keep, seconds));
}
// For those who are further up and want to know.
function doing() {
  return now;
}
function running() {
  return run;
}

// Something about it has changed, and one is to see that.
function letsSee() {
  if (!blocked && tab.U > 0) tab.run();
}
function letsBlink() {
  if (tab.g.oL > 0.3 && tab.g.lid > 0.5 && !tab.hand) tab.blink();
}
// Whether it is in the middle of a scene of its own, and nobody else has a say in it.
function performs() {
  return !(now === "calm" || STAY.has(now) || now === "held" || now === "easel" || now === "menu" || toy.on || ball.on || grab || blocked);
}

function idle() {
  return toy.on ? "toy" : ball.on ? "ballgame" : "calm";
}

// What it is doing ends in sleep.
function* bedtime(r) {
  if (!dozed) {
    dozed = true;
    napUntil = Clock.now + ((PACE[pace] && PACE[pace].nap) || 600) * 1000 * nat("sleep");
    breaths = 0;
  }
  sleptAt = Clock.now;
  toSleep = true;
  r.to({ gx: 0 });
}

// After a scene Tab goes back to what the desktop asks for.
function settle() {
  if (parting) return host.parted();
  if (toSleep && !blocked) {
    toSleep = false;
    act(now === "laid" ? "breath" : "asleep");
    return live();
  }
  const who = !blocked && !away && !toy.on && !ball.on && waiting(tab);
  if (who) return act(who.after);
  // There is still somebody here.
  if (now !== "meets" && now !== "meetsagain" && visitGoesOn() && !blocked && !away && !toy.on && !ball.on) return act("meetsagain");
  // Its castle!
  if (crash && (Clock.now - crash.t > 30000 || crash.a.gone)) crash = null;
  if (crash && !blocked && !away && !toy.on && !ball.on) return act("upset");
  // What the hand has done to it shows a little longer than it lasts. Its stomach comes first.
  const left = !blocked && !away && !toy.on && !ball.on && aftermath(now);
  if (left) return act(left);
  if (now === "thrown" && !blocked && !away && !toy.on && !ball.on && PACE[pace] && !throwIsFun() && wary()) return act("ruffled");
  if (now === "drop" && isClumsy() && !blocked && !away && PACE[pace] && Math.random() < 0.4) return act("totters");
  // It had begun with something when it was called away.
  if (now !== "wreck" && !blocked && !away && !toy.on && !ball.on && owed()) return act("wreck");
  // There was something that it did not get round to at midnight.
  if (struckTwelve()) rings();
  // In new clothes: how does that look? Where the mirror stands there already, it always wants to know.
  const looks = now === "dresses" && hasIdeas() && !blocked && !away && !toy.on && !ball.on && (mirrorOf(tab) || Math.random() < 0.45);
  act(blocked ? "hiding" : away ? "asleep" : idle());
  if (!looks) return;
  vanity.role = "";
  vanity.at = 0;
  soonDoes("vanity", 900);
  live(1200);
}
// Whether it does something by itself at all, and whether it has time for that now.
function hasIdeas() {
  return !!(PACE[pace] && PACE[pace].scene);
}
function isIdle() {
  return now === "calm" && !grab && !blocked && !away && !parting;
}
// The next thing that it does, and in how many milliseconds.
function soonDoes(name, ms) {
  planned = name;
  sceneAt = Clock.now + ms;
}

function drift() {
  const s = Math.min(3600, (Clock.now - lastDrift) / 1000);
  lastDrift = Clock.now;
  mind.energy = clamp(mind.energy + s / (now === "asleep" ? 1200 : 9000), 0, 1);
  mind.curious = clamp(mind.curious + s / 2400, 0, 1);
  mind.love = clamp(mind.love - s / 14400, 0.2, 1);
}

function choose() {
  const e = mind.energy;
  const c = mind.curious;
  const up = tab.win;
  // A new year. Once, and before anything else that it might think of.
  if (struckTwelve() && !planned) return "fireworks";
  const wakes = waitsUp() || struckTwelve();
  if (e < 0.12) return wakes ? "coffee" : "asleep";
  // Now and then a nap, tired or not, and sooner when it is late.
  if (!planned && !wakes && Clock.now - Math.max(sleptAt, 0) > napAfter * nat("nap") * (feel.late ? 0.5 : 1)) {
    napAfter = rand(28, 50) * 60000;
    return "asleep";
  }
  if (tab.ink && !tab.ink.tool && Clock.now > tab.ink.until) return "washes";
  if (tab.wrap && Clock.now > tab.wrap.until) return "unwraps";
  if (tab.scarf && Clock.now > (tab.scarf.until || 0)) {
    tab.scarf = null;
    return "dresses";
  }
  if (planned) {
    const n = planned;
    planned = "";
    return n;
  }
  // Somebody has not forgotten what day it is.
  if (Clock.now > 240000 * brisk && tab.U > 520 && feastNow()) return "feast";
  // What it has going on, most of the time when it is time for that.
  const more = onItsMind(tab);
  if (more && Math.random() < 0.8) return more;
  if (fresh && PACE[pace].active && pickWin(tab) === fresh && Math.random() < 0.8) return "visit";
  if (early() && !day.morning) return "morning";
  if (night() && Clock.now - day.yawned > 900000 && Math.random() < 0.6) return "yawn";
  const list = [];
  const felt = wanes(),
    last = recent.slice(-2);
  const add = (n, w) => {
    // What turns out differently every time may come again sooner.
    if (w > 0 && !(VARIED.has(n) ? last : recent).includes(n) && !(up && WIDE.has(n))) list.push([n, w * (MOVES.has(n) ? PACE[pace].go : 1) * temper(n) * natLikes("likes", n) * leansTo(n, felt)]);
  };
  const reach = !!pickWin(tab);
  spells();
  add("stroll", 2.5);
  add("walk", 1);
  add("sit", up ? 4 : 1.5);
  add("read", 1.6);
  add("tune", 0.8);
  add("coffee", e < 0.4 ? 3 : 0.3);
  add("stretch", 0.8);
  add("visit", reach ? 1 + c * 7 : 0);
  add("leap", pickLeap(tab) ? (up ? 5 : 2) * (c + 0.5) : 0);
  add("beside", up ? 0 : sideNear(tab) ? 1.4 + c * 2 : sideNear(tab, true) ? 0.6 : 0);
  add("caretakes", keptOne(tab) ? 2.4 : 0);
  add("lurk", !filled() && pickWin(tab, true) ? 1 + c * 4.5 : 0);
  add("perch", pickSide(tab) ? 0.6 + c * 2.5 : 0);
  add("hopdown", up ? (tab.press < 0.97 ? 60 : up.r.active && !PACE[pace].active ? 9 : 2) : 0);
  add("tiptoe", c * 1.2);
  add("climb", (c + 0.3) * 1.2);
  add("around", Math.min(tab.m.x, tab.U - tab.m.x) < 500 ? c * 0.8 : 0);
  add("inchworm", 0.6);
  add("hops", (e - 0.5) * 3);
  add("dance", (e - 0.5) * 1.5);
  add("run", (e - 0.6) * 2);
  add("cartwheel", (e - 0.6) * 2);
  add("backflip", (e - 0.7) * 2);
  add("bum", 0.6);
  add("sneeze", 0.4);
  add("hiccups", 0.25);
  add("taffy", 0.4);
  add("bubbles", 0.5);
  add("umbrella", 0.3);
  add("snow", 0.3);
  add("boat", 0.4);
  add("ball", 0.4);
  add("splat", (0.5 - e) * 2);
  add("wave", wary() || shy() ? 0 : mind.love);
  add("cool", e > 0.5 ? 0.5 : 0);
  add("vanity", isVain(tab) ? 0.9 : 0);
  add("tinkers", up || !tinkersWith(tab) ? 0 : 5);
  add("meets", up ? (Math.max(roomAt(tab, 1), roomAt(tab, -1)) > 80 && tab.Hh - tab.fl > 150 ? 1.1 : 0) : tab.U < 560 ? 0 : 3.4);
  add("guests", visitTime(tab) ? 1.6 : 0);
  add("love", wary() ? 0 : (mind.love - 0.6) * 3);
  add("idea", c * 0.5);
  add("frog", 0.7);
  // The only thing that it flies by itself. A treat, not a habit.
  add("crane", Clock.now > craneAt ? 0.4 : 0);
  add("crab", 0.7);
  add("twins", 0.7);
  add("doodle", tab.ink ? 0 : 0.8);
  add("scissors", 0.6);
  add("drip", 0.45);
  add("gale", 0.35);
  add("swing", swingPlace(tab) ? 0.9 + c : 0);
  add("flower", fond() && !wary() ? (inLove() ? 0.6 : 0.3) : 0);
  // The time of the day, and of the year.
  if (early()) add("coffee", 4);
  if (night()) add("yawn", 1.5);
  if (night()) add("read", 2);
  if (SEASON.christmas()) add("gift", 1.6);
  if (SEASON.winter()) add("snow", 1.4);
  // Whether these are its calm hours does not matter on that day.
  if (SEASON.newYear()) add("fireworks", (bigNight() ? 5 : 1) / temper("fireworks"));
  if (SEASON.spring()) add("butterfly", 1.6);
  if (SEASON.spring()) add("allergy", 1.3);
  if (SEASON.summer()) add("beach", 1.4);
  if (SEASON.autumn()) add("leaves", 1.6);
  if (SEASON.spooky()) add("ghost", 1.8);
  // What only it does in these clothes: about every fourth idea, never two of them in a row. It is still the same Tab.
  const own = suit().scenes || {},
    all = list.reduce((a, q) => a + q[1], 0),
    from = list.length;
  if (!own[recent[recent.length - 1]]) for (const n in own) add(n, own[n]);
  const ours = list.slice(from).reduce((a, q) => a + q[1], 0);
  for (const q of list.slice(from)) q[1] *= (all * (spell.calm ? 0.36 : 0.6)) / ours;
  let x = Math.random() * list.reduce((a, q) => a + q[1], 0);
  for (const [n, w] of list)
    if ((x -= w) <= 0) {
      if (n === "crane") craneAt = Clock.now + 4 * 3600000;
      return n;
    }
  return "walk";
}

// Small signs of life, then stillness.
const LIFE = [
  (r) => r.blink(),
  (r) => r.blink(),
  (r) => {
    r.blink();
    r.later(210, () => r.blink());
  },
  (r) => {
    const s = Math.random() < 0.5 ? -1 : 1;
    r.to({ gx: 7 * s });
    r.later(130, () => r.to({ b: 6 * s, t: 2 * s }));
    r.later(1200, () => {
      r.blink();
      r.to({ gx: 0 });
    });
    r.later(1320, () => r.to({ b: 0, t: 0 }));
  },
  (r) => {
    r.kick({ ear: 8 });
    r.later(170, () => r.kick({ ear: 6 }));
  },
  (r) => {
    r.kick({ lx: -120 });
    r.later(260, () => r.kick({ rx: 120 }));
  },
];

function planScene() {
  const s = PACE[pace] && PACE[pace].scene;
  // In its calm hours it takes its time.
  sceneAt = s ? Clock.now + rand(s[0], s[1]) * 1000 * (saving && !PACE[pace].active ? 4 : 1) * (spell.calm ? 1.35 : 0.9) * (isLazy() ? 1.4 : 1) : Infinity;
}

// It starts with a stroll, so that one sees at once that it is alive.
function greet() {
  const s = PACE[pace] && PACE[pace].soon;
  if (!s) return;
  planned = "stroll";
  sceneAt = Clock.now + rand(s[0], s[1]) * 1000;
}

// After a fright, for about a minute. No ideas of its own then.
let flinched = -1e9;
let onGuard = false;
function shaken() {
  return tab.nerves > Clock.now;
}

// soon: look again after so many milliseconds.
function live(soon) {
  if (lifeTimer) Clock.cancel(lifeTimer);
  lifeTimer = null;
  const p = PACE[pace],
    sleeps = now === "asleep",
    // What it has only looked at for a moment does not stay on its mind for ever, in the setting without ideas either.
    looked = !p && !blocked && (now === "curious" || now === "tired");
  if (!p && !sleeps && !looked && !shaken()) return;
  // It breathes as long as it sleeps, also in the setting without any movement. When it is fast asleep it rests between two
  // breaths, and after ten minutes for longer.
  const wait = !sleeps && (looked || shaken()) ? rand(2, 5.5) : !sleeps ? rand(p.micro[0], p.micro[1]) : breaths < SOUND ? rand(3.5, 5.5) : breaths < 110 ? rand(6, 8.5) : rand(12, 20);
  lifeTimer = Clock.after(soon || wait * 1000, () => {
    lifeTimer = null;
    // Nothing is cut short by the next thing, not even a dream or a sigh.
    if ((now === "asleep" && sleeper === run) || (now === "calm" && ((sign && !sign.done && sign.tok === tab.tok) || (tab.raf && struckTwelve())))) return live(700);
    drift();
    S.mine = false;
    if (now === "asleep") {
      breaths++;
      tab.soundly = breaths >= SOUND && breaths % 4 > 0;
      if (!away && dozed && (Clock.now >= napUntil || struckTwelve())) {
        dozed = false;
        mind.energy = Math.max(mind.energy, 0.7);
        if (greets) {
          planned = greets;
          sceneAt = Clock.now + 6800;
        }
        greets = "";
        act("rises");
      } else {
        growsOn(tab);
        act(sleepsOn(tab, breaths));
      }
    } else if (now === "calm" && !tab.raf && !grab) {
      if (shaken() && !blocked) {
        act("guard");
        onGuard = true;
        sceneAt = Math.max(sceneAt, tab.nerves + rand(4, 12) * 1000);
      } else if (onGuard) {
        onGuard = false;
        act("calm");
      } else if (!p) return;
      else if (Clock.now >= sceneAt && !blocked) {
        const n = choose();
        recent.push(n);
        if (recent.length > 9) recent.shift();
        if (n === "asleep") doze();
        else begin(n);
        planScene();
      } else {
        growsOn(tab);
        bides();
        surfaces(0.3);
        if (Math.random() < 0.6) looksAbout(tab);
        // Mostly a blink, or an ear. Now and then something that one has to look at twice.
        if (Math.random() < (saving ? 0.88 : PACE[pace].active ? 0.8 : 0.68)) LIFE[Math.floor(Math.random() * LIFE.length)](tab);
        else if ((sign = signOfLife(tab))) sign.tok = tab.tok;
      }
    } else if (!blocked && !tab.raf && (now === "tired" || now === "curious" || now === "hiding")) act("calm");
    live();
  });
}

// It has struck twelve. If it has nothing else to do it begins right away, and nobody sleeps through that.
function rings() {
  if (tab.U <= 0 || !hasIdeas()) return;
  sceneAt = Math.min(sceneAt, Clock.now);
  if (isIdle() || (now === "asleep" && !away)) live(900);
}

// One of its own ideas. Some of them take their time.
function begin(n) {
  const s = LONG.has(n) && PACE[pace] && PACE[pace].stay;
  act(n, false, s ? rand(s[0], s[1]) : LONG.has(n) ? 60 : 0);
}

function doze() {
  tab.nerves = 0;
  dozed = true;
  sleptAt = Clock.now;
  napUntil = Clock.now + ((PACE[pace] && PACE[pace].nap) || 600) * 1000 * nat("sleep");
  breaths = 0;
  // With a tent, if there is room for one and time for it.
  const time = !away && PACE[pace] && PACE[pace].scene;
  act(time && !ongoing(tab) && campRoom(tab) && Math.random() < 0.3 ? "camp" : time ? "turnsin" : "asleep");
}

// ---- the desktop ----

function desktop(name, on) {
  S.mine = false;
  drift();
  if (name === "away") {
    if (away === on) return;
    away = on;
    if (on) {
      awayAt = Clock.now;
      ball.stop(tab);
      if (!grab && !blocked) doze();
    } else comesBack();
  } else if (name === "dnd") {
    if (blocked === on) return;
    blocked = on;
    if (on) ball.stop(tab);
    // What stands around is not to be in the way either.
    for (const a of keepsakes(tab)) a.wants({ k: on ? 0.01 : 1 });
    if (!grab) act(on ? "hiding" : "curious");
  } else if (name === "battery") {
    saving = on;
    planScene();
    if (on && !blocked && !grab) act("tired");
    mind.energy = on ? Math.min(mind.energy, 0.3) : mind.energy;
  } else if (name === "break") {
    if (!blocked && !grab && !away) act("stretch");
  }
  live();
}

// Somebody is back. KDE tells after four minutes that nobody is there. How long it has been since then says how much of an
// occasion this is. After a moment only one eye opens: perhaps somebody has just been reading.
const SINCE = 4;
function comesBack() {
  const gone = SINCE + (Clock.now - awayAt) / 60000;
  awayAt = 0;
  backAt = Clock.now;
  if (now !== "asleep") return;
  dozed = true;
  breaths = Math.min(breaths, 20);
  greets = "";
  if (gone < 15) {
    napUntil = Clock.now + (watched ? rand(60, 150) : rand(8, 20)) * 1000;
    act("recognizes");
    return;
  }
  napUntil = Clock.now + rand(1.5, 4) * 1000;
  greets = gone < 120 || shy() ? "greetsback" : "welcome";
  spell.calm = false;
  spell.until = Clock.now + rand(2, 4) * 60000;
}

function react(name) {
  if (!Object.prototype.hasOwnProperty.call(REACTIONS, name) || blocked || away || grab) return false;
  S.mine = false;
  act(REACTIONS[name]);
  return true;
}

// ---- the hand, and what stands around ----

// Whether it has time for what happens to its things. It has, when it is busy with that very thing.
let uids = 0; // for the tests: so many have been here
const minding = (a) => !grab && !blocked && !away && !toy.on && !ball.on && !parting && (now === "calm" || now === "eyes" || (now === "hopes" && (!a || a.strays)) || ((PLOT[now] || now === "farewell") && (!a || a === thread.thing || a === shelf.thing)) || ((now === "vanity" || now === "wipes" || now === "admires" || now === "caught" || now === "hangsup") && (!a || a === vanity.a)));
// The same, for the hand alone: when it is on its way to that thing, or somebody else is, and just then it is picked up.
const CARES = new Set(["upset", "wreck", "alarmed", "guests", "shields", "bonked", "meets", "meetsagain", "tinkers", "whatever", "matches"]);
const follows = (a) => minding(a) || (!grab && !blocked && !away && !toy.on && !ball.on && !parting && CARES.has(now) && a === touch.care);
// Something of it has been knocked over. Whatever it does now comes to an end first, unless it was about that.
function outcry() {
  // In the middle of a game it does not have to finish anything first.
  const then = ball.on && now === "ballgame" ? "foul" : toy.on && now === "toy" && crash && crash.by === "clip" ? "despairs" : "";
  if (then && !grab && !blocked && !away) {
    const c = crash;
    Clock.after(then === "foul" ? 180 : 60, () => {
      if (crash !== c || grab || blocked || away || now !== (then === "foul" ? "ballgame" : "toy")) return;
      S.mine = true;
      act(then, then === "despairs");
      live();
      report();
    });
    return;
  }
  if (!crash || !minding(crash.a) || now === "eyes") return;
  tab.kick({ ear: 10 });
  Clock.after(260, () => {
    if (!crash || !minding(crash.a) || now === "eyes") return;
    S.mine = true;
    act("upset");
    live();
    report();
  });
}
// Somebody is about to run into something of its own. Everything else can wait, as long as Tab has its feet on the ground.
const BUSY = new Set(["asleep", "menu", "easel", "thrown", "held", "fall", "landed", "seek", "alarmed", "goodbye", "terror", "hiding", "dresses", "reels"]);
function alarm(q) {
  const can = () => !grab && !blocked && !away && !parting && !toy.on && !ball.on && !tab.flight && !tab.form && !tab.hand && Math.abs(tab.m.y) < 46 && !BUSY.has(now);
  if (!can()) return;
  danger = q;
  Clock.after(0, () => {
    if (danger !== q || !can()) return;
    S.mine = false;
    runsOn(tab, q.who, q.d);
    act("alarmed", true);
    live();
  });
}
// a comes flying, and there is somebody in the way.
function hitsTab(a, r) {
  const v = Math.hypot(a.su, a.sw),
    d = a.x - r.m.x;
  if (v < 240 || Clock.now < a.touchy || grab || blocked || parting || tab.flight || tab.form || Math.abs(r.fl - r.base) > 4 || r.m.y > 20) return;
  if (Math.abs(d) > 26 + Math.min(16, a.body()[0]) || a.alt > 80 || a.alt < 8) return;
  a.touchy = Clock.now + 800;
  a.sw = 150;
  a.su = (Math.sign(d) || pick([-1, 1])) * rand(120, 190);
  a.roll *= 0.5;
  S.land(0.6);
  r.kick({ sy: -5, ear: -6 });
  hurts(0.1);
  touch.last = a;
  if (now === "asleep" || minding(a)) {
    S.mine = true;
    act("bonked");
    live();
  }
}
// what: "over", "down", "move", "up", "tap" or "away". Returns whether there is something at that place. For "over", only whether
// it minds: most things do not notice that somebody points at them.
function thing(what, x, y) {
  if (handsOn(tab, what, x, y)) return true;
  if (what === "move") movesIt(tab, x, y);
  else if (what === "up") {
    const a = putsDown(tab);
    if (a) touch.last = a;
  } else {
    const a = thingAt(tab, x, y);
    if (!a) return false;
    if (what === "over") return (!!a.over && !blocked && a.over(x, y)) || brushes2(a, x);
    S.mine = true;
    touch.last = a;
    const mind = follows(a);
    if (what !== "away" && a.strays) {
      // It had flown away. And there it is again.
      if (what === "down") takesUp(tab, a, x, y);
      else a.poked(a.x < x ? -1 : 1, x, y);
      if (mind && now !== "hopes") act("hopes");
      return true;
    }
    if (what === "down") {
      if (a.fallen) return true;
      if (now !== "eyes") {
        touch.goes = CARES.has(now) || (thread.thing === a && !!PLOT[now]);
        touch.saves = !a.broken && (now === "alarmed" || now === "guests");
      }
      takesUp(tab, a, x, y);
      if (mind && (now !== "eyes" || touch.over)) act("eyes");
    } else if (what === "tap") {
      touch.by = "hand";
      const then = a.poked(a.x < x ? -1 : 1, x, y);
      S.pat();
      // It is busy with that very thing. It has noticed.
      if (then && now === "vanity" && mind) tab.kick({ ear: 7 });
      if (now !== "calm" || !mind) return true;
      if (then) act(then);
      else if (a instanceof Letter && a.w > 0.5) act("shields");
      else if (!crash) tab.to({ gx: looksTo(tab, a)[0], ear: 1 });
    } else if (what === "away") {
      clears(tab, a);
      if (mind) act("misses");
    }
  }
  return true;
}

// ---- the hand ----

function pat() {
  if (now === "terror") return;
  S.mine = true;
  S.pat();
  drift();
  mind.love = clamp(mind.love + 0.12, 0, 1);
  if (now === "seek") {
    seek.found = true;
    return;
  }
  know(0.4);
  recalls("pat");
  // It has not made up its mind about that hand yet.
  const unsure = wary();
  warms(0.2);
  pats = pats.filter((t) => Clock.now - t < 2200);
  pats.push(Clock.now);
  if (now === "asleep") return act("peek");
  // It has begun with it, and it will bring that to an end.
  if (now === "egg") return void tab.kick({ sy: -1.6 });
  if (knocked() && !shaken() && !unsure) {
    pats = [];
    return act("egg");
  }
  // It was not finished with that.
  if (now === "vanity") soonDoes("vanity", rand(3000, 6000));
  if (shaken()) {
    tab.nerves -= 22000;
    planScene();
    return act("soothed");
  }
  if (pats.length > 4) {
    pats = [];
    hurts(0.1);
    return act("enough");
  }
  if (now === "enough") return;
  if (unsure) return act("thaws");
  // Loud for a guest, quiet for a friend, and quiet when it is late.
  const q = Math.random();
  act(q < (shy() ? 0 : fond() ? 0.5 : 0.25) + 0.3 * tiredness() + (isLazy() ? 0.2 : 0) ? "nuzzle" : inLove() && q > 0.8 ? "love" : "happy");
}

function hover(x, y) {
  handComes(x, y);
  feelsWind(tab, x);
  if (now === "seek") {
    seek.near = Clock.now;
    return;
  }
  // A crab takes hold of what comes near.
  if (now === "crab" && tab.form === "crab" && Clock.now - lookedAt > 700) {
    lookedAt = Clock.now;
    const s = x > tab.m.x ? 1 : -1,
      k = s > 0 ? "pb" : "pa";
    tab.to({ gx: 8 * s, oL: 1.4, oR: 1.4 });
    tab.tw(k, 1, 80).then(() => tab.tw(k, 0, 45));
    return;
  }
  if (!grab && !shaken() && ["calm", "happy", "tickled", "enough", "love"].includes(now) && tickling(x)) {
    if (now !== "tickled") {
      S.mine = true;
      act("tickled");
      live();
    }
    return;
  }
  if (now === "asleep" && !grab) {
    if (Clock.now - sleptAt > 2500) {
      away = false;
      dozed = false;
      S.mine = true;
      tab.scare = x > tab.m.x ? 1 : -1;
      // That stays with it for about a minute.
      tab.nerves = Clock.now + rand(60, 75) * 1000;
      know(-0.5);
      hurts(0.22);
      act("terror");
      live();
    }
    return;
  }
  // In front of the mirror, and somebody is watching.
  if (now === "vanity" && !grab && mirrorOf(tab) && mirrorOf(tab).show === tab.tok && !mirrorOf(tab).marks.length && Clock.now - vanity.spied > 90000) {
    vanity.spied = Clock.now;
    S.mine = true;
    const was = Object.assign({}, tab.v);
    act("caught");
    leftBehind(tab, was);
    live();
    return;
  }
  if (now !== "calm" || grab) return;
  if (shaken()) {
    tab.scare = x > tab.m.x ? 1 : -1;
    if (Clock.now - flinched > 5000) {
      flinched = Clock.now;
      act("flinch");
    } else tab.to({ gx: tab.scare * 8, b: -6 * tab.scare, oL: 1.3, oR: 1.3 });
    return;
  }
  attends(tab, () => now === "calm" && !grab && !shaken());
}

function hold(x, y) {
  if (!grab) {
    run++;
    now = "held";
    closeEasel(tab);
    if (dressed.next) changeInto(tab, dressed.next);
    dismiss(tab, "held");
    S.mine = true;
    S.fold();
    tab.ground(null);
    // It may be in the middle of a jump. It is taken from where it is.
    tab.m.y -= tab.y + tab.v.h;
    tab.y = tab.v.h = tab.w.h = 0;
    tab.keepShades = true;
    if (!((FOLDED.has(tab.form) || tab.form === "ball") && pickUp(tab))) {
      tab.reset(true, tab.g.pr && !!THINGS[tab.prop]);
      tab.to({ grip: 1, sy: 1.1, oL: 1.25, oR: 1.25, ear: -0.4, ay: -8, gy: 3 });
    }
    tab.wetAt = tab.time;
    tab.air = false;
    tab.tws.delete("x");
    tab.sway = 0;
    grab = true;
    trail = [];
    liftsOff();
    takesIt(tab, () => grab);
    tab.hand = { x: 0, y: 0, ox: tab.m.x - x, oy: tab.m.y - (y - 74 - tab.fl) };
  }
  trail = trail.filter((p) => Clock.now - p.t < 90);
  trail.push({ t: Clock.now, x, y });
  tab.hand.x = clamp(x, 42, tab.U - 42);
  tab.hand.y = clamp(y - 74 - tab.fl, 0, tab.Hh - 100);
  tab.run();
}

function drop() {
  if (!grab) return;
  grab = false;
  const dreams = aloft.sleeps;
  setDown(tab);
  // Let go while moving: that is a throw.
  const p = trail[0],
    q = trail[trail.length - 1],
    dt = p ? Clock.now - p.t : 0;
  if (dt > 12 && Clock.now - q.t < 70) {
    const vx = ((q.x - p.x) / dt) * 1000,
      vy = ((q.y - p.y) / dt) * 1000,
      v = Math.hypot(vx, vy);
    if (v > 420) {
      const k = Math.min(v, 2600) / v;
      tab.hand = null;
      if (tab.form === "plane" || tab.form === "crane") {
        // Those can do that better.
        thrownAt = [vx * k, vy * k];
        act(tab.form === "plane" ? "soars" : "landed", true);
        return;
      }
      tab.halt();
      tab.keepShades = false;
      const f = Object.assign(new Flight(tab, vx * k, vy * k), { solid: true });
      throwIt = f;
      hurts(0.16 + (0.3 * Math.min(v, 2600)) / 2600);
      recalls("thrown");
      act("thrown", true);
      return;
    }
  }
  tab.m.x = tab.hand.x;
  tab.m.y = tab.hand.y;
  tab.hand = null;
  const under = wins
    .filter((w) => w.over(tab.m.x, 20) && w.top() < tab.m.y + tab.fl + 50 && w.top() < tab.Hh - 60)
    .sort((a, b) => b.top() - a.top())[0];
  if (under) tab.ground(under);
  const high = tab.m.y > 75;
  // Put down gently: then this is its place from now on.
  if (!high) {
    feel.nook = tab.m.x / tab.U;
    warms(0.05, 0.92);
  }
  // On top of something: that does not go well.
  if (!under) {
    const x = tab.m.x,
      fast = Math.sqrt(2 * G * Math.max(0, tab.m.y)),
      id = run + 1;
    Clock.after(high ? (fast / G) * 1000 - 60 : 0, () => {
      if (run > id) return;
      bumps(tab, x, tab.base + 36, 16, 0, -Math.max(240, fast), "tab");
      if (high) shakesThings(tab, 0.5);
    });
  }
  if (tab.form) act("landed", true);
  else act(high ? "fall" : dreams ? "laid" : aftermath("drop") || "drop", high);
  if (tab.m.y < 0) tab.tw("y", 0, 200, out);
}

// ---- what the host may call ----

function report() {
  if (toldAsleep !== (now === "asleep")) {
    toldAsleep = !toldAsleep;
    host.sleeping(toldAsleep);
  }
  if (toy.on) host.toy(toy.x, toy.y, ...toy.tip(), toy.cx, toy.cy);
  const b = tab.behind,
    [near, aside] = scenery(tab);
  // Nothing is drawn below its floor. With its feet off the ground only the panel hides something of Tab, and in the hand not even that. The booklet lies in
  // front of everything: high up it needs more room than there is above the window.
  let floor = grab || easel.k || tab.asMenu || tab.flight || tab.actors.some((a) => !a.calm) ? -200 : Math.abs(tab.m.y) > 0.5 || tab.air ? Math.min(tab.fl, tab.base) : tab.fl;
  // Whoever is not on that window, or not behind it, is to be seen all the same.
  tab.hem = null;
  if ((b || floor > tab.base) && tab.actors.concat(tab.ghosts).some(standsApart)) {
    tab.hem = { floor, cover: b ? b.r : null };
    floor = Math.min(floor, tab.base);
  }
  // In any case nobody can touch it there.
  host.state(
    tab.m.x,
    tab.oy(),
    tab.raf ? 1 : 0,
    tab.raf ? 0 : Clock.next(),
    floor,
    b ? (tab.hem ? 2 : 1) : 0,
    b ? b.r.x : 0,
    b ? b.r.top : 0,
    b ? b.r.x + b.r.fullW : 0,
    b ? b.r.bottom : 0,
    ...near,
  );
  host.aside(...aside);
  if (easel.on) host.easel(easel.l, easel.b, easel.l + easel.w, easel.b + easel.h);
  else host.easel(0, 0, 0, 0);
  host.ball(ball.on ? 1 : 0, ball.x, ball.y, ball.mine ? 1 : 0);
  // What it has going on may stand far away from it. That is a place of its own, and not everything in between.
  const kept = tab.actors.concat(tab.ghosts).filter((q) => q instanceof Keepsake);
  for (let i = 0; i < 5; i++) {
    const a = kept[i],
      q = a ? a.size(tab).map((v) => v + 14) : null;
    if (q) host.keepsake(i, a.x - q[0], a.y - q[1], a.x + q[2], a.y + q[3]);
    else host.keepsake(i, 0, 0, 0, 0);
    const h = a && !blocked && !tab.ghosts.includes(a) ? a.grip() : null;
    if (h) host.handle(i, h[0] - 3, h[1] - 2, h[2] + 3, h[3] + 4);
    else host.handle(i, 0, 0, 0, 0);
  }
  // Whoever is here for a visit can be touched as well.
  const guests = blocked ? [] : wayfarers(tab);
  for (let i = 0; i < 4; i++) {
    const h = i < 3 ? guests[i] && graspOf(guests[i]) : blocked ? null : wayOf(tab);
    if (h) host.handle(5 + i, h[0] - 3, h[1] - 2, h[2] + 3, h[3] + 4);
    else host.handle(5 + i, 0, 0, 0, 0);
  }
}

const api = {
  start(u, h, x, p) {
    pace = p;
    brisk = p === "lively" ? 0.35 : 1;
    tab.size(u, h);
    tab.raise(tab.lift, true);
    tab.m.x = clamp(x >= 0 ? x * u : u * 0.8, tab.lo, tab.hi);
    feel.nook = tab.m.x / tab.U;
    vanity.at = Clock.now + rnd(3, 10) * 60000 * brisk;
    act("calm");
    planScene();
    greet();
    live();
    report();
  },
  // Whether another screen goes on to the left, and to the right. There is no edge there that one could climb. up: whether what
  // is above the top has nothing to do with it, as on the stage in the menu.
  beside(left, right, up) {
    tab.beside = [!!left, !!right];
    tab.noTop = !!up;
  },
  resize(u, h) {
    if (easel.on) api.easel(false);
    // Another size of Tab on the same screen: it stays where it is.
    if (tab.U > 0 && Math.abs(u / h - tab.U / tab.Hh) < 0.01) tab.m.x *= u / tab.U;
    tab.size(u, h);
    report();
  },
  advance(ms) {
    // How fast time goes for it is a matter of how it feels.
    ms *= pulse(tab);
    Clock.now += ms;
    Clock.run();
    if (!hasHold(tab)) windowGone();
    if (tab.raf) tab.tick(clamp(ms / 1000, 0.001, 0.034));
    report();
  },
  paint(g) {
    tab.show(g);
  },
  windows(list) {
    setWindows(list);
    report();
  },
  // How far the panel has risen. Before the start it just is there. This is said with every list of windows, and mostly it is what it was.
  lift(u) {
    const to = clamp(u, 0, 200);
    if (to !== tab.lift) for (const a of keepsakes(tab)) a.still = false;
    tab.raise(to, false);
    report();
  },
  allowWindows(on) {
    allowWindows = on;
    if (!on) setWindows([]);
    report();
  },
  desktop(n, on) {
    desktop(n, on);
    report();
  },
  react(n) {
    const ok = react(n);
    report();
    return ok;
  },
  pace(p) {
    if (!(p in PACE)) return;
    pace = p;
    brisk = p === "lively" ? 0.35 : 1;
    if (!PACE[p] && now === "asleep" && !away) act("wake");
    // Nobody is going to look into it now.
    if (!hasIdeas() && mirrorOf(tab)) clears(tab, mirrorOf(tab));
    planScene();
    greet();
    live();
    report();
  },
  pat() {
    pat();
    live();
    report();
  },
  hover(x, y) {
    hover(x, y);
    report();
  },
  leave() {
    petting.left = Clock.now + 1;
    const side = Math.sign(hand.x - tab.m.x) || 1,
      liked = hand.how === "leans" || hand.how === "rests" || hand.how === "sniffs";
    handGoes();
    if (now === "calm" && !grab) act(liked ? "looksafter" : "calm");
    if (liked) tab.dir = side;
    report();
  },
  hold(x, y) {
    hold(x, y);
    report();
  },
  // What stands around: see thing().
  thing(what, x, y) {
    const there = thing(what, x, y);
    live();
    report();
    return there;
  },
  // Whether there is something that one can take hold of, or only somebody who is on the way there.
  grips(x, y) {
    const w = guestAt(tab, x, y);
    return !!(w && w.folk && isUnder(w, x, y)) || !!thingAt(tab, x, y);
  },
  // All of it, one after the other.
  tidy() {
    const all = keepsakes(tab).filter((a) => !a.leaving && !a.folds);
    all.forEach((a, i) => Clock.after(i * 160, () => clears(tab, a)));
    if (all.length) {
      touch.last = all[0];
      S.mine = true;
      if (minding(all[0])) act("misses");
    }
    live();
    report();
    return all.length;
  },
  // For the stage in the menu: a few things to put away.
  furnish(kind, place) {
    if (kind) {
      furnishes(tab, kind, place);
      return report();
    }
    const x = tab.m.x,
      pot = new Pot(tab, clamp(x + 74, 40, tab.U - 40)),
      house = new House(tab, clamp(x + 156, 40, tab.U - 40));
    Object.assign(pot, { grown: 1, soil: 1, wet: 1, k: 0.02 });
    house.cards = HOUSE.map(([cx, cy, a]) => ({ x: cx, y: cy, a, a0: a, to: [cx, cy, a], p: 1, k: 1 }));
    house.k = 0.02;
    for (const a of [pot, house]) enter(tab, a);
    tab.to({ gx: 7, gy: 3, ear: 1 });
    report();
  },
  // It is not there yet. Whoever starts it like this lets it come afterwards.
  unseen() {
    gone(tab);
    tab.fresh = true;
    report();
  },
  // It has just been started, and nobody has seen it yet. first: it has never been here. way: how it comes, when that is not left to it.
  arrive(first, way) {
    if (parting || blocked || away || grab || !(tab.U > 0)) return;
    S.mine = false;
    tab.fresh = true;
    act(way || (first ? "born" : "arrives"), true);
    report();
  },
  // It is asked to go. It tells the host when it is done, see settle().
  bye() {
    if (parting) return;
    if (blocked || !(tab.U > 0)) return host.parted();
    if (toy.on) toy.stop(tab);
    if (ball.on) ball.stop(tab);
    S.mine = true;
    grab = false;
    away = false;
    parting = true;
    keepsakes(tab).forEach((a, i) => Clock.after(300 + i * 260, () => clears(tab, a)));
    act("goodbye");
    report();
  },
  // The game: the paper clip on a stick. point: where the hand is.
  toy(on, x, y) {
    if (on && !toy.on) {
      S.mine = true;
      toy.start(tab, x, y);
      act("toy");
    } else if (!on && toy.on) {
      toy.stop(tab);
      know(2);
      warms(0.4, 0.2);
      recalls("clip");
      mind.love = clamp(mind.love + 0.15, 0, 1);
      drift();
      planScene();
    }
    live();
    report();
  },
  // From the KWin script: the pointer has moved abruptly near Tab, which is only of interest while it sleeps.
  stir() {
    if (now !== "asleep" || grab) return;
    if (away) {
      away = false;
      comesBack();
    }
    S.mine = true;
    // That is only somebody who takes the mouse again.
    if (Clock.now - backAt < 2500) {
      if (greets) napUntil = Clock.now;
      live();
      report();
      return;
    }
    dozed = false;
    if (greets) {
      planned = greets;
      sceneAt = Clock.now + 3500;
      greets = "";
    }
    act("wake");
    live();
    report();
  },
  watched(on) {
    watched = on;
  },
  // The paper ball: on or off, and what the hand does with it.
  ball(on) {
    if (on === ball.on) return;
    S.mine = true;
    if (on) {
      ball.start(tab);
      act("ballgame");
    } else {
      ball.stop(tab);
      know(1);
      warms(0.3, 0.3);
      recalls("ball");
      planScene();
    }
    live();
    report();
  },
  ballHold(x, y) {
    if (ball.on) ball.hold(x, y, tab);
    report();
  },
  ballDrop() {
    ball.letGo(tab);
    report();
  },
  time(hour, month, date) {
    if (day.known && day.hour !== hour && hour === 5) day.morning = false;
    Object.assign(day, { hour, month, day: date, known: true });
    feel.late = night();
    if (hour) day.rung = false;
    if (struckTwelve()) rings();
    tab.run();
  },
  seasons(on) {
    day.dress = on;
    tab.run();
  },
  // What it wears. show: somebody has just chosen that, so it puts it on.
  outfit(name, show) {
    if (!Object.prototype.hasOwnProperty.call(OUTFIT, name)) return false;
    if (show && tab.U > 0 && !blocked && !grab) {
      dressed.next = name;
      S.mine = true;
      act("dresses");
      live();
    } else changeInto(tab, name);
    tab.run();
    report();
    return true;
  },
  outfits() {
    return Object.keys(OUTFIT);
  },
  // For the tests: what an outfit can do, how that may end, and which end comes next.
  scenesOf(name) {
    return Object.keys(OUTFIT[name].scenes || {});
  },
  endings(scene) {
    return Object.keys(scene === "vanity" ? LOOKS : scene === "saves" ? SAVES : scene === "sorrow" ? SORRY : scene === "guests" ? VISITS : scene === "gift" ? INSIDE : ENDS[scene] || {});
  },
  ending(name, then) {
    told.force = name;
    if (then) luck.then = then;
  },
  // For the tests: what it would do next.
  idea() {
    return choose();
  },
  // For the tests: who is to come, to what, and what is to happen, as JSON. See soul.sendsFor.
  casts(json) {
    soul.sendsFor = JSON.parse(json);
  },
  // For the tests: something has happened to it. And how well it knows some animal.
  moves(what, n) {
    moved(what, n);
    report();
  },
  knows(name, n) {
    knownTo[name] = n;
  },
  // For the tests: whether that is a good idea with what stands there, and with whoever is here.
  fits(list, what, who) {
    const t = keepsakes(tab)[0] || null,
      q = { DEEDS, ANSWERS, TINKERS }[list];
    if (!q) return 0;
    if (list === "TINKERS") return tinkersWith(tab) ? q[what].fits(tinkersWith(tab), wanes(), tab) : 0;
    const w = invites(tab, who, -90, 1),
      n = q[what].fits({ w, t, k: t ? likenessOf(t) : likenessOf({}), q: FOLK[who], name: who, out: "", n: 1, last: "", side: 1, wears: tab.hat.kind || "" }, list === "DEEDS" ? tab : wanes());
    w.gone = true;
    return n;
  },
  // Somebody runs through, d: to the right, 1, or to the left, -1.
  stray(kind, d) {
    if (!Object.prototype.hasOwnProperty.call(STRAYS, kind) || blocked) return false;
    strays(tab, kind, d < 0 ? -1 : 1);
    live();
    report();
    return true;
  },
  // For the tests: whether the next one runs into what stands there, "hits", or looks where it is going, "clears".
  luck(how) {
    luck.force = how;
    luck.at = -1e9;
  },
  // One of the scenes that belong to what it wears.
  inCharacter() {
    const all = Object.keys(suit().scenes || {}),
      fresh = all.filter((n) => n !== dressed.last);
    if (!all.length || blocked || grab) return false;
    dressed.last = pick(fresh.length ? fresh : all);
    return api.play(dressed.last, true);
  },
  // What the user has drawn on it before, and whether that is to be seen.
  drawing(lines, shown) {
    if (easel.on) return;
    setArt(lines, shown);
    easel.was = lines;
    tab.run();
    report();
  },
  // Drawing on it begins or ends. What: down, move, up.
  easel(on) {
    if (on === easel.on) return;
    if (on) {
      if (blocked || grab || toy.on) return;
      ball.stop(tab);
      S.mine = true;
      openEasel(tab);
      act("easel");
    } else {
      closeEasel(tab);
      act(idle());
    }
    live();
    report();
  },
  sketch(what, x, y) {
    const there = sketchOn(what, x, y, tab);
    live();
    report();
    return there;
  },
  bond(n) {
    if (n !== undefined) bond.n = clamp(n, 0, 100);
    return bond.n;
  },
  // Who it is. Without a name it finds out, and tells.
  nature(name) {
    const all = Object.keys(NATURES);
    nature.name = all.includes(name) ? name : pick(all);
    return nature.name;
  },
  // "Remember me" is switched off: then nothing of it stays, in here either.
  forget() {
    bond.n = 0;
    bond.hours = [];
    Object.assign(feel, { hurt: 0, warm: 0, nook: tab.m.x / tab.U });
    today = [];
    // Nor how it feels, whom of the animals it knows, and what it has done lately.
    forgetsItself();
    for (const k in knownTo) delete knownTo[k];
    lately.clear();
    report();
  },
  point(x, y) {
    toy.x = x;
    toy.y = y;
    report();
  },
  drop() {
    drop();
    live();
    report();
  },
  place() {
    return tab.U > 0 ? clamp(tab.m.x / tab.U, 0, 1) : 0.8;
  },
  // The host hands over the way to make another one of all this, for the stage in the menu.
  theatre(make) {
    STAGE.make = make;
  },
  doing() {
    return now;
  },
  gesture(i) {
    if (now === "calm" && !grab) LIFE[Math.abs(i) % LIFE.length](tab);
    report();
  },
  // Tab as the menu. data: the whole menu, as the program sends it (JSON). unit: pixels for each unit.
  menuOpen(data, unit) {
    MENU.data = readMenu(data);
    MENU.unit = unit || 0.6;
    MENU.on = true;
    MENU.hot = -1;
    if (now !== "menu" || !MENU.a || MENU.a.leaving) act("menu");
    else MENU.a.renew();
    report();
  },
  // Something was switched, and the menu stays.
  menuData(data, unit) {
    MENU.data = readMenu(data);
    if (MENU.a) MENU.a.resized(unit || MENU.unit);
    MENU.unit = unit || MENU.unit;
    if (MENU.a) MENU.a.renew();
    tab.run();
    report();
  },
  // -3: there is no menu (any more), -2: on the paper, -1: beside it, below 1000 a choice, else something that turns pages.
  menuAt(x, y) {
    const a = MENU.a;
    return !MENU.on || now !== "menu" || !a || a.leaving || a.gone ? -3 : a.at(x, y);
  },
  menuHover(x, y) {
    const i = api.menuAt(x, y);
    if (i >= -2 && MENU.a) MENU.a.points(i);
    tab.run();
    report();
    return i;
  },
  menuGo(i) {
    if (MENU.a) MENU.a.go(i);
    tab.run();
    report();
  },
  // Chosen, and the menu closes.
  menuPick(i) {
    if (MENU.a) MENU.a.takes(i);
    api.menuClose(90);
  },
  // That one can not be chosen now. It shakes its head.
  menuNo(i) {
    if (MENU.a) MENU.a.no = { i, k: 1 };
    tab.run();
    report();
  },
  // For the tests: how often it has begun on the stage.
  menuPlayed() {
    return MENU.a ? MENU.a.play.n || 0 : 0;
  },
  // A click on the paper: when it is on the little Tab, that one likes it.
  menuPoke(x, y) {
    if (MENU.on && MENU.a) MENU.a.poke(x, y);
    tab.run();
    report();
  },
  menuClose(ms = 0) {
    const off = () => {
      MENU.on = false;
      MENU.hot = -1;
      MENU.shut.finish();
      tab.run();
    };
    if (ms) Clock.after(ms, off);
    else off();
    report();
  },
  // For the tests and for "Show a trick" in the menu.
  play(n, long) {
    if (!Object.prototype.hasOwnProperty.call(CLIPS, n)) return false;
    S.mine = true;
    if (n === "asleep") doze();
    else if (long) begin(n);
    else act(n);
    report();
    return true;
  },
  clips() {
    return Object.keys(CLIPS);
  },
  // For the tests: somebody throws the first of its things, that fast to the side and upwards.
  lobs(u, w) {
    const a = keepsakes(tab)[0];
    touch.by = "hand";
    if (a) a.tosses(u, w, u * 0.4);
  },
  // Who is where, from the one in the back to the one in front. Only for the tests: name, whether it is a creature, x, height, how far
  // it reaches to the left, down, right and up, whether one can see it, its number, whether it stands in front and behind at once, and
  // whether the hand has it.
  scene() {
    const rows = [],
      all = tab.ghosts.concat(tab.actors),
      add = (a) => {
        const s = a.size(tab);
        rows.push([a.constructor.name + (a.draw && a.draw.name ? "/" + a.draw.name : ""), a instanceof Critter ? 1 : 0, a.x + (a.slipX || 0), a.y + (a.slipY || 0), s[0], s[1], s[2], s[3], a.ends === undefined && !a.gone && (a.shrink === undefined || a.shrink > 0.5) && (a.k === undefined || Math.abs(a.k) > 0.25) && a.age > 0.1 && !a.hiddenBy ? 1 : 0, a.uid || (a.uid = ++uids), a.paintBack ? 1 : 0, a === petting.held || a === petting.rides ? 1 : 0, !a.keeps || a instanceof Kite ? 0 : a.loose || a.hand || a.riding || a.folds || a.leaving ? 2 : 1, a.keeps ? tab.base + a.alt : 0]);
      };
    all.filter((a) => a.back || a.paintBack).forEach(add);
    rows.push(["Tab", 1, tab.m.x, tab.fl + tab.m.y, 34, 0, 34, Math.max(76, seatHigh(tab) - tab.fl - tab.m.y), tab.v.h < 40 && !tab.beyond && tab.m.qx > 0.1 && tab.m.qy > 0.1 ? 1 : 0, 0, 0, tab.hand ? 1 : 0]);
    all.filter((a) => !a.back && !a.paintBack).forEach(add);
    return JSON.stringify({ rows, base: tab.base, fl: tab.fl, up: tab.m.y, side: tab.side || tab.wallAt, now });
  },
  // For the tests: everything that there is of a kind.
  names(list) {
    return Object.keys({ DEEDS, ANSWERS, TINKERS, GESTURES, FOLK, KINDS, KNACKS, MATCHES, TOGETHER, FEELINGS, BESIDE, WAYSIN, WAYSOUT, UPTHERE }[list] || {});
  },
  inspect() {
    const v = tab.v;
    return {
      now,
      // What it feels, and who is here: name, x, height above the floor, how large, whether it stands in front.
      moods: Object.assign({}, wanes()),
      known: Object.assign({}, knownTo),
      lately: lately.size,
      guests: tab.actors.filter((a) => a.folk && !a.gone).map((a) => [a.folk, a.x, a.y - tab.base, a.k === undefined ? 1 : a.k, a.back ? 0 : 1, a.leaving ? 1 : 0, a.dozes ? 1 : 0, a.move ? 1 : 0, a.rot || 0]),
      log: visiting && visiting.log ? visiting.log.join(" ") : "",
      heldGuest: petting.held ? petting.held.folk : "",
      goes: tab.goes,
      form: tab.form,
      x: tab.m.x,
      y: tab.m.y,
      fl: tab.fl,
      base: tab.base,
      caught: toy.caught,
      prop: tab.prop,
      // Where the revolver points, if there is one: 1 is away from itself, -1 is across its own hat.
      muzzle: tab.prop === "colt" ? Math.cos((tab.m.aim * Math.PI) / 180) * tab.m.side * (tab.m.turn > 0.5 ? -1 : 1) : 1,
      // How far its corners reach beyond its shoulders, and how high: right, left. And what face goes with that.
      reach: [v.ex, (v.ear - 0.4) * 24 - v.ey, -v.ax, -v.ay],
      brow: tab.g.brow, // what the scene wants, and not how much of that is to be seen
      style: lastStyle,
      dust: tab.fxs.filter((p) => p.type === "dust").map((p) => [p.x, 110 - p.y]),
      game: toy.held ? toy.last : "",
      turn: tab.m.turn,
      spin: tab.m.spin,
      fold: tab.m.fold,
      h: v.h,
      tilt: v.t,
      pr: v.pr,
      sy: v.sy,
      lo: tab.lo,
      hi: tab.hi,
      shown: tab.shown,
      // At the edge of the screen: how firmly it holds on, and how far the sheet reaches.
      clings: tab.clings,
      flank: tab.flank || [0, 0],
      flight: tab.flight ? tab.flight.phase || "air" : "",
      paper: paperOf(),
      drops: tab.fxs.filter((p) => p.type === "drop").map((p) => 110 - p.y),
      mirth: tab.fxs.filter((p) => p.type === "laugh").map((p) => [p.x, p.y]),
      rim: rimOf(),
      book: MENU.a ? [MC.paper, MC.ink, MC.grey, MC.red, MENU.a.play.wall ? MENU.a.play.wall.key : ""] : [],
      U: tab.U,
      win: tab.win ? tab.win.id : 0,
      side: tab.side,
      up: tab.m.y,
      actors: tab.actors.length,
      who: tab.actors.map((a) => a.constructor.name + (a.leaving ? " leaving " : " ") + Math.round(a.x) + " " + Math.round(a.y)).join(", "),
      ink: tab.ink ? lastInk : "",
      hat: tab.hat.kind || "",
      bond: bond.n,
      hurt: feels().hurt,
      warm: feel.warm,
      hand: hand.how,
      next: planned,
      loaf: feel.loaf,
      thread: thread.kind,
      step: thread.step,
      fallen: ongoing(tab) && ongoing(tab).fallen ? 1 : 0,
      strays: keepsakes(tab).filter((a) => a.strays).length,
      dream: tab.actors.some((a) => a instanceof Dream) ? 1 : 0,
      calmly: spell.calm ? 1 : 0,
      nature: nature.name,
      things: keepsakes(tab).map((a) => `${a.constructor.name} ${Math.round(a.x)} ${Math.round(a.alt)} ${a.broken ? 1 : 0}`).join(", "),
      // The edges of the windows as they are for whoever is here: [window, from, to, height], and [window, direction, place, from, to]. And which things stand on
      // one of them, which are in the air or in somebody's hands, and who of the visitors is where.
      ledges: ledges(tab).map((l) => [l.w.id, l.a, l.b, l.y - tab.base]),
      walls: walls(tab).map((l) => [l.w.id, l.d, l.x, l.from - tab.base, l.to - tab.base]),
      stands: keepsakes(tab).map((a) => [a.constructor.name, a.x, a.alt, a.on ? a.on.id : 0, a.loose ? 1 : 0, a.hand ? 1 : 0, a.kept > Clock.now ? 1 : 0, a.rot]),
      upThere: tab.actors.filter((a) => a.folk && !a.gone).map((a) => [a.folk, a.edge ? a.edge.id : 0, a.hiddenBy ? a.hiddenBy.w.id : 0, a.falls ? 1 : 0]),
      leans: wall2.at ? wall2.at.how : "",
      vase: shelf.thing && !shelf.thing.gone ? shelf.thing.petals : -1,
      pressed: shelf.pressed ? 1 : 0,
      puzzle: keepsakes(tab).map((a) => a.shows || "").join(""),
      mirror: mirrorOf(tab) ? [vanity.a.crack, vanity.a.tape, vanity.a.marks.length, vanity.a.lag, vanity.a.will, vanity.a.hidden, vanity.a.grown, vanity.a.fog] : [],
      tries: tab.tryOn,
      tipY: tab.tip ? tab.tip[1] : 0,
      ball: ball.on ? [ball.x, ball.y] : [],
      carries: ball.tab ? 1 : 0,
      sick: tab.m.sick,
      dizzy: tab.m.dizzy,
      stomach: aloft.sick,
      aloft: grab ? aloft.how : "",
      wrong: [Math.abs(tab.m.qx - 1) > 0.01 || Math.abs(tab.m.qy - 1) > 0.01 || Math.abs(tab.m.slant) > 0.5 ? "squashed" : "", tab.m.soot > 0.02 ? "black" : "", tab.m.wet > 0.02 ? "wet" : "", tab.m.turn ? "turned" : "", tab.pancake ? "masked" : "", tab.blankFace ? "blank" : "", tab.squeeze ? "squeezed" : "", Math.abs(v.h) > 1 ? "sunk" : "", tab.m.specs > 0.02 ? "blind" : "", Math.abs(tab.m.beard - 1) > 0.03 ? "shaved" : "", tab.hairdo ? "shorn" : "", tab.m.loves > 0.02 ? "smitten" : ""].join(""),
      press: tab.press, // how flat it is under the top of the screen, and how much lower than it would like to be
      lower: tab.lid.down,
      above: tab.lid.left === null || tab.lid.left === undefined ? 1e6 : tab.lid.left,
      pets: tab.actors.filter((a) => a.sees3).map((a) => a.sees3.how).join(" "),
      fated: [luck.save, luck.sorry, luck.guest, luck.joy].join(" "),
      shade: tab.m.shade,
      oops: tab.oops ? 1 : 0,
      // What still moves although the scene that has begun it is over.
      stale: [...tab.tws].filter(([, w]) => w.tok !== tab.tok && !w.of).map(([k]) => k).join(" "),
      lit: tab.prop === "bulb" ? tab.m.lit : 0,
      flung: tab.flung.length,
      outfit: dressed.name,
      art: art.lines,
      easel: easel.on ? [easel.tx, easel.ty, easel.z, easel.side, easel.cell, easel.b + easel.h - 14] : [],
    };
  },
};
