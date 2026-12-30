// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// A paper clip on a string, on a stick that the user holds. Heights count upwards from the edge of the usable area.
const STRING = 72;
const toy = {
  on: false,
  x: 0, // the hand
  y: 0,
  cx: 0, // the paper clip
  cy: 0,
  vx: 0,
  vy: 0,
  held: false, // by Tab
  free: 0, // until then it can not be caught again
  caught: 0,
  ax: 0, // where it is on the whole, however it swings
  ay: 0,
  want: null, // where Tab runs to
  v: 0,
  grip: [4, 62], // where on Tab it is while it is held
  pull: [0, 0], // how far Tab bends the stick
  last: "", // what it did with it the last time
  busy: false, // while Tab climbs or jumps somewhere, it can do nothing else
  tip() {
    return [this.x - 30 + this.pull[0], this.y + 36 + this.pull[1]];
  },
  start(r, x, y) {
    this.on = true;
    r.toy = this;
    this.held = false;
    this.free = 0;
    this.caught = 0;
    this.want = null;
    this.v = 0;
    this.busy = false;
    this.pull = [0, 0];
    this.x = x;
    this.y = y;
    const [a, b] = this.tip();
    this.cx = a;
    this.cy = b - STRING;
    this.ax = this.cx;
    this.ay = this.cy;
    this.vx = this.vy = 0;
    r.run();
  },
  stop(r) {
    this.on = false;
    r.toy = null;
    this.held = false;
    this.want = null;
    this.v = 0;
    r.to({ ga: 0 });
  },
  // Middle of Tab, where it can grab something.
  chest(r) {
    return r.fl + r.m.y - r.y + 62;
  },
  step(dt, r) {
    const [ax, ay] = this.tip();
    if (this.held) {
      // Tab keeps it, until the string pulls harder than Tab does.
      const d = Math.hypot(ax - r.m.x, ay - this.chest(r));
      if (d > STRING + 85) this.lose(r);
      else {
        const k = 1 - Math.exp(-dt / 0.04);
        this.cx += (r.m.x + this.grip[0] - this.cx) * k;
        this.cy += (this.chest(r) - 62 + this.grip[1] - this.cy) * k;
        this.vx = this.vy = 0;
      }
    }
    if (!this.held) {
      this.pull = [this.pull[0] * 0.8, this.pull[1] * 0.8];
      const n = 4,
        h = dt / n;
      for (let i = 0; i < n; i++) {
        this.vy -= 1100 * h;
        const drag = 1 - 0.9 * h;
        this.vx *= drag;
        this.vy *= drag;
        this.cx += this.vx * h;
        this.cy += this.vy * h;
        const dx = this.cx - ax,
          dy = this.cy - ay,
          d = Math.hypot(dx, dy);
        if (d > STRING) {
          const nx = dx / d,
            ny = dy / d,
            out = this.vx * nx + this.vy * ny;
          // The string pulls it back, and gives it the speed of the stick.
          const pull = (d - STRING) / h;
          this.cx = ax + nx * STRING;
          this.cy = ay + ny * STRING;
          this.vx -= nx * (Math.max(0, out) + Math.min(pull, 900) * 0.25);
          this.vy -= ny * (Math.max(0, out) + Math.min(pull, 900) * 0.25);
        }
        if (this.cy < r.base + 7) {
          this.cy = r.base + 7;
          this.vy = Math.abs(this.vy) * 0.3;
          this.vx *= 0.9;
        }
      }
      const reach = Math.hypot(this.cx - r.m.x, (this.cy - this.chest(r)) * 0.8);
      if (Clock.now > this.free && reach < 44 && !this.busy) {
        this.held = true;
        this.grip = [4, 62];
        this.caught++;
      }
    }
    const k = 1 - Math.exp(-dt / 0.2);
    this.ax += (this.cx - this.ax) * k;
    this.ay += (this.cy - this.ay) * k;
    if (this.busy || r.m.y > 4) {
      this.v = 0;
      return;
    }
    // Running: speed changes smoothly, so Tab can turn around on its heel.
    const goal = this.want === null ? 0 : clamp((this.want - r.m.x) * 5, -290, 290);
    this.v += (goal - this.v) * (1 - Math.exp(-dt / (r.air ? 0.35 : 0.1)));
    r.m.x = clamp(r.m.x + this.v * dt, r.lo, r.hi);
    const fast = Math.abs(this.v);
    if (fast > 25 && !r.air) {
      r.dir = Math.sign(this.v);
      r.rate = 8 + fast / 16;
      r.g.ga = 1;
      r.g.b = clamp(this.v * 0.045, -12, 12);
    } else if (r.g.ga) {
      r.g.ga = 0;
      r.g.b = 0;
    }
  },
  lose(r) {
    this.held = false;
    this.free = Clock.now + 900;
    this.vy = 160;
    this.vx = this.pull[0] * -14;
    r.to({ b: 0 });
  },
};

// What Tab does with the paper clip once it has it. s: the side on which the stick is.
const mine = () => toy.held && toy.on;
const PLAY = {
  // Tug of war: digs in, leans back, and the stick bends.
  *tug(r, s) {
    toy.grip = [16 * s, 56];
    for (let i = 0; i < 5 && mine(); i++) {
      r.to({ b: -19 * s, t: -5 * s, sy: 0.9, oL: 0.45, oR: 0.45, ear: -0.5, lx: 6 * s, rx: 6 * s, gx: 6 * s, gy: -2 });
      toy.pull = [-20 * s, -20];
      yield r.tw("x", clamp(r.m.x - 17 * s, r.lo, r.hi), 210);
      dust(r, 1, -s);
      for (let k = 0; k < 4 && mine(); k++) {
        r.kick({ b: k % 2 ? 45 : -45 });
        yield r.w8(80);
      }
      // The other side pulls as well.
      r.to({ b: 8 * s, t: 3 * s, oL: 1.2, oR: 1.2 });
      toy.pull = [-5 * s, -4];
      yield r.tw("x", clamp(r.m.x + 13 * s, r.lo, r.hi), 170);
      if (i % 2) sweat(r, -s);
    }
    if (!mine()) return;
    // It slips out of its grip, and Tab lands on its back.
    toy.pull = [-22 * s, -24];
    toy.lose(r);
    r.to({ oL: 1.4, oR: 1.4, b: 0, t: 0, lx: 0, rx: 0, sy: 1 });
    r.tw("x", clamp(r.m.x - 46 * s, r.lo, r.hi), 320, out);
    yield r.tw("spin", -82 * s, 260);
    dust(r, 4);
    for (let i = 0; i < 6; i++) {
      r.to({ ly: i % 2 ? -10 : 0, ry: i % 2 ? 0 : -10 });
      yield r.w8(110);
    }
    r.to({ ly: 0, ry: 0 });
    yield r.tw("spin", 0, 300);
  },
  // Holds it tight, rolls over, and kicks it like a kitten.
  *hug(r, s) {
    toy.grip = [0, 50];
    r.to({ oL: 0, oR: 0, c: -1, bl: 1, ear: 1, sy: 0.94, ax: -6, ex: 6, gx: 0, gy: 0 });
    r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 1, life: 1.4 });
    yield r.w8(650);
    toy.grip = [0, 34];
    yield r.tw("spin", 84 * s, 340);
    for (let i = 0; i < 14 && mine(); i++) {
      r.to({ lx: i % 2 ? 9 : -3, ly: i % 2 ? -16 : 0, rx: i % 2 ? -3 : 9, ry: i % 2 ? 0 : -16, sy: i % 2 ? 0.96 : 1.02 }, 1.3);
      if (i === 5) r.fx("heart", { x: 70, y: 40, vy: -34, sway: 5, s: 0.8, life: 1.3 });
      yield r.w8(95);
    }
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0, sy: 1 });
    yield r.w8(300);
    yield r.tw("spin", 0, 320);
  },
  // It is a sheet of paper, so a paper clip is jewellery: puts it on its folded corner and shows off.
  *wear(r, s) {
    toy.grip = [10, 78];
    r.to({ oL: 1.2, oR: 1.2, ear: 0.9 });
    yield r.w8(250);
    toy.grip = [30, 98];
    r.to({ gx: 6, gy: -7, sy: 1.04 });
    yield r.w8(700);
    r.to({ oL: 0.75, oR: 0.75, c: -0.4, gx: 0, gy: -1, bl: 0.8, sy: 1.08, b: -5, t: 3 });
    yield r.w8(700);
    for (const q of [1, -1]) {
      if (!mine()) break;
      r.to({ b: 9 * q, t: -5 * q, ay: q < 0 ? -10 : 0 });
      r.fx("note", { x: 60 + 40 * q, y: 34, vx: 12 * q, vy: -26, sway: 5, s: 1, life: 1.2 });
      yield r.w8(480);
    }
    if (mine()) {
      r.to({ b: 0, t: 0, ay: 0 });
      r.jump(190);
      yield turn(r, 2, 420);
      r.m.turn = 0;
      r.to({ oL: 0, oR: 0, c: -1 });
      yield r.w8(700);
    }
    r.to({ bl: 0 });
  },
  // Snatches it and runs, until the string is out.
  *run(r, s) {
    toy.grip = [-14 * s, 58];
    r.to({ oL: 0.8, oR: 0.8, c: -0.6, ear: -0.5, gx: -6 * s });
    yield r.w8(160);
    const to = clamp(r.m.x - 150 * s, r.lo, r.hi);
    if (Math.abs(to - r.m.x) > 40) {
      toy.pull = [-14 * s, -10];
      yield go(r, to, { v: 300, rate: 24, lean: 13, ear: -0.6, keep: 1 });
    }
    r.to({ ga: 0 });
    if (mine()) {
      // Jerked back.
      toy.pull = [-24 * s, -22];
      r.to({ b: 18 * s, t: 10 * s, sy: 1.16, oL: 1.5, oR: 1.5, ear: 1.2 });
      yield r.w8(140);
      yield r.tw("x", clamp(r.m.x + 60 * s, r.lo, r.hi), 260, out);
      toy.lose(r);
      r.to({ b: 0, t: 0, sy: 0.8 });
      yield r.w8(250);
      r.to({ sy: 1, oL: 1, oR: 1, gx: 6 * s, gy: -4 });
      yield r.w8(450);
    }
  },
  // Gnaws at it, looks whether anybody wants to take it away, and goes on.
  *chew(r, s) {
    toy.grip = [3, 27];
    for (let n = 0; n < 3 && mine(); n++) {
      r.to({ sy: 0.86, b: 4, gy: 5, gx: 2, oL: 0.6, oR: 0.6, c: -0.3 });
      for (let i = 0; i < 8 && mine(); i++) {
        toy.grip = [3 + (i % 2 ? 3 : -3), 27 + (i % 2 ? 3 : 0)];
        r.kick({ b: i % 2 ? 38 : -38, sy: i % 2 ? 1.2 : -1.2 });
        yield r.w8(85);
      }
      r.to({ oL: 1.2, oR: 0.7, gx: n % 2 ? -7 : 7, gy: -2, sy: 0.92, ear: 0.9 });
      yield r.w8(520);
    }
  },
  // Caught in the air: holds on and swings with it.
  *hang(r, s) {
    toy.grip = [0, 92];
    r.to({ sy: 1.16, ay: -16, ax: 4, ex: -4, ey: -8, oL: 1.3, oR: 1.3, lx: 5, rx: -5, ly: 6, ry: 6 });
    const x = r.m.x;
    for (let i = 0; i < 6 && mine(); i++) {
      const q = (i % 2 ? 1 : -1) * (1 - i * 0.12);
      r.to({ b: 17 * q, t: 9 * q, c: -0.6, gx: 5 * q }, 0.6);
      toy.pull = [10 * q, -20];
      yield r.tw("x", clamp(x + 15 * q, r.lo, r.hi), 330);
    }
    r.to({ gy: 8, oL: 1.5, oR: 1.5, b: 0, t: 0 });
    yield r.w8(380);
  },
};

// Whether a corner can touch it from here.
const touches = (r) => Math.hypot(toy.cx - r.m.x, toy.cy - toy.chest(r)) < 84;

// Not caught yet, only touched: gives it a pat and watches it swing.
function* bat(r) {
  toy.want = null;
  toy.busy = true;
  r.to({ sy: 0.9, ear: 0.9, b: 5 * Math.sign(toy.cx - r.m.x || 1), lx: 0, rx: 0 });
  yield r.w8(320);
  for (let i = 0; i < 3 && toy.on && !toy.held && touches(r); i++) {
    const s = toy.cx > r.m.x ? 1 : -1,
      A = s > 0 ? "e" : "a";
    toy.free = Clock.now + 900;
    r.to({ [A + "x"]: 13 * s, [A + "y"]: -14, t: 4 * s }, 1.5);
    yield r.w8(90);
    toy.vx += s * rnd(170, 290);
    toy.vy += rnd(60, 140);
    S.pat();
    r.to({ [A + "x"]: 0, [A + "y"]: 0, t: 0 });
    for (let k = 0; k < 5 && toy.on; k++) {
      r.to({ gx: clamp((toy.cx - r.m.x) / 10, -8, 8), gy: clamp((60 - (toy.cy - r.fl)) / 14, -7, 6) });
      yield r.w8(90);
    }
  }
  toy.busy = false;
}

// Whether Tab can jump at it from there, without leaving that place.
function inReach(p) {
  const more = p.w ? 0 : 46,
    up = toy.ay - p.top;
  return up > -30 && up < 300 && toy.ax > p.a - more && toy.ax < p.b + more;
}
// The way to a place from which it can be reached, or at least to one that is nearer than this.
function wayToClip(r) {
  const path = findPath(r, inReach, false);
  if (path && path.length) return path;
  const far = (p) => Math.max(0, p.a - toy.ax, toy.ax - p.b) + Math.max(0, toy.ay - p.top - 280) + Math.max(0, p.top - toy.ay) * 0.5;
  const now = far(place(r, r.win));
  const nearer = places(r).filter((p) => p.w !== r.win && far(p) < now - 90).sort((a, b) => far(a) - far(b));
  for (const p of nearer.slice(0, 4)) {
    const way = findPath(r, (q) => q.w === p.w, false);
    if (way && way.length) return way;
  }
  return null;
}
// Nowhere to stand over there: jumps off the end at it all the same.
function* dare(r, s) {
  yield go(r, s > 0 ? r.hi : r.lo, { v: 230, rate: 18 });
  r.to({ sy: 0.72, b: -8 * s, gx: 7 * s, ear: -0.4, oL: 1.3, oR: 1.3 });
  yield r.w8(380);
  r.ground(null);
  const x = r.m.x,
    up = toy.cy - r.fl - 62;
  yield fly(r, clamp(toy.cx, Math.max(46, x - 320), Math.min(r.U - 46, x + 320)), clamp(up, 0, r.m.y + 230), { peak: 30 });
}

CLIPS.toy = function* (r) {
  const face = () => r.to({ gx: clamp((toy.cx - r.m.x) / 14, -8, 8), gy: clamp((50 - (toy.cy - r.fl)) / 16, -7, 6) });
  const calmClip = () => Math.hypot(toy.vx, toy.vy) < 420;
  toy.busy = false;
  r.to({ oL: 1.3, oR: 1.3, ear: 1.1 });
  face();
  toy.busy = true;
  yield* seesClip(r);
  toy.busy = false;
  face();
  let still = 0,
    since = 0, // since when it has been out of reach
    dared = -1e9,
    leans = false;
  while (toy.on) {
    face();
    const dx = toy.cx - r.m.x,
      high = toy.cy - r.fl - 62;
    if (toy.held) {
      // Got it.
      toy.want = null;
      toy.busy = true;
      still = 0;
      S.pat();
      r.to({ oL: 1.35, oR: 1.35, ear: 1.2, gx: 0, gy: 0, ay: 0, sy: 1, lx: 0, rx: 0 });
      r.fx("bang", { x: 60, y: 2, vy: -14, s: 1, life: 0.6 });
      if (r.y < -70) {
        // In the middle of a high leap: it does not let go, and hangs there.
        r.m.y -= r.y;
        r.y = 0;
        r.vy = 0;
        r.air = false;
      }
      yield r.w8(r.m.y > 4 ? 120 : 260);
      const high = r.m.y > 4;
      toy.last = high ? "hang" : pick(["tug", "hug", "wear", "run", "chew"].filter((n) => n !== toy.last));
      yield PLAY[toy.last](r, toy.tip()[0] > r.m.x ? 1 : -1);
      if (toy.held) toy.lose(r);
      r.to(pose({ oL: 1.1, oR: 1.1, ear: 0.8 }));
      if (r.m.y > 4) yield CLIPS.fall(r);
      toy.busy = false;
      if (toy.caught % 4 === 0 && toy.on) {
        // Out of breath.
        for (let i = 0; i < 5 && toy.on; i++) {
          r.to({ sy: i % 2 ? 1.03 : 0.9, oL: 0.6, oR: 0.6, c: 0.5, ear: 0 });
          yield r.w8(260);
        }
      }
      r.to({ oL: 1.2, oR: 1.2, c: 0.5, ear: 1, sy: 1, b: 0, t: 0 });
      yield r.w8(250);
      continue;
    }
    const out = !inReach(place(r, r.win));
    if (!out) since = 0;
    else if (!since) since = Clock.now;
    if (leans && (!out || r.air)) {
      leans = false;
      r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0, t: 0, sy: 1 });
    }
    if (out && !r.air) {
      const s = toy.cx > r.m.x ? 1 : -1,
        edge = s > 0 ? r.hi : r.lo,
        gap = (toy.cx - edge) * s,
        rise = toy.cy - r.fl - 62;
      if (Clock.now - since > 260) {
        const path = wayToClip(r),
          wall = toy.cx < 190 && !r.beside[0] ? 45 : toy.cx > r.U - 190 && !r.beside[1] ? r.U - 45 : 0;
        let jumped = false;
        if (path) {
          // Runs to where that begins. Meanwhile the paper clip may move, so the way is looked for again all the time.
          const m = path[0],
            begin = m.kind === "leap" ? m.from - 70 * m.d : m.kind === "drop" ? (m.d > 0 ? r.hi : r.lo) : m.kind === "down" ? r.m.x : m.x;
          if (Math.abs(clamp(begin, r.lo, r.hi) - r.m.x) > 60) {
            toy.want = begin;
            r.to({ ear: 0.2, sy: 1, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, t: 0 });
            yield r.w8(150);
            continue;
          }
          toy.want = null;
          toy.busy = true;
          r.to({ ga: 0, sy: 1, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, b: 0, t: 0 });
          yield MOVE[path[0].kind](r, path[0]);
          toy.busy = false;
          since = 0;
          continue;
        }
        if (!r.win && wall && rise > 200) {
          // Near the edge of the screen: up there, and off it at the paper clip.
          const d = wall > r.U / 2 ? 1 : -1;
          toy.want = null;
          toy.busy = true;
          yield go(r, wall, { v: 230, rate: 18 });
          r.wallAt = d;
          r.m.wallX = r.m.x;
          yield scaleTo(r, clamp(toy.cy - r.fl - 60, 60, r.H - 92), d, { quick: true });
          r.to({ sy: 0.8, gx: -6 * d });
          yield r.w8(250);
          r.wallAt = 0;
          yield fly(r, clamp(toy.cx, r.lo, r.hi), Math.max(0, toy.cy - r.fl - 62), { peak: 14 });
          jumped = true;
        } else if (r.win && gap > 40 && gap < 300 && rise < 220 && calmClip() && Clock.now - dared > 5000) {
          toy.want = null;
          toy.busy = true;
          r.to({ ga: 0, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, t: 0 });
          yield* dare(r, s);
          dared = Clock.now;
          jumped = true;
        }
        if (jumped) {
          toy.busy = false;
          yield r.w8(40);
          if (!toy.held) {
            toy.busy = true;
            yield CLIPS.fall(r);
            toy.busy = false;
          }
          since = 0;
          continue;
        }
      }
      // As near to it as possible.
      const at = clamp(toy.cx, r.lo, r.hi);
      if (Math.abs(at - r.m.x) > 12) {
        toy.want = at;
        r.to({ ear: 0.2, sy: 1, ax: 0, ay: 0, ex: 0, ey: 0, t: 0 });
      } else {
        toy.want = null;
        leans = true;
        const A = s > 0 ? "e" : "a",
          q = Math.sin(Clock.now / 260);
        // Over the end it leans out and stretches a corner towards it. Under it, it makes itself long.
        if (gap > 40) r.to({ b: (10 + 3 * q) * s, t: 5 * s, sy: 1.08, [A + "x"]: (12 + 4 * q) * s, [A + "y"]: rise > 0 ? -16 : 4, ear: 1 }, 0.7);
        else r.to({ sy: 1.16, ay: -12, ear: 1.3, b: 0, t: 0 });
        if (still++ % 45 === 44) r.jump(gap > 40 ? 150 : 260);
      }
      yield r.w8(60);
      continue;
    }
    if (r.air) {
      toy.want = toy.cx;
    } else if (Math.abs(clamp(toy.cx, r.lo, r.hi) - r.m.x) > 60) {
      still = 0;
      toy.want = toy.cx;
      r.to({ ear: 0.2, sy: 1 });
    } else if (high > 260) {
      // Too high: stretches, and looks up at it.
      toy.want = null;
      r.to({ sy: 1.16, ay: -12, ear: 1.3 });
      if (still++ % 12 === 11) r.jump(260);
    } else {
      toy.want = null;
      if (high < 45 && calmClip() && touches(r) && Math.random() < 0.35) {
        yield bat(r);
        yield r.w8(250);
        continue;
      }
      // Wiggles like a cat, then leaps.
      r.to({ sy: 0.74, lx: -7, rx: 7, ear: -0.3, ay: 0 });
      for (let i = 0; i < 4 && toy.on; i++) {
        r.kick({ bum: i % 2 ? 90 : -90 });
        yield r.w8(90);
        face();
      }
      if (!toy.on) break;
      r.to({ sy: 1.12, lx: 0, rx: 0, ear: 0.6 });
      r.jump(Math.sqrt(2 * G * clamp(toy.cy - r.fl - 50, 25, 250)));
      S.glide();
      toy.want = toy.cx;
    }
    yield r.w8(60);
  }
  toy.busy = false;
  r.to({ sy: 1, ay: 0, lx: 0, rx: 0, b: 0, t: 0, ga: 0 });
  if (r.m.y > 4) yield CLIPS.fall(r);
  if (toy.caught) {
    r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
    r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 1, life: 1.4 });
  }
  yield r.w8(900);
};
