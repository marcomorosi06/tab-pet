// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Games with the user: hide and seek, a paper ball, and tickling.

// ---- hide and seek ----

const seek = { found: false, near: -1e9 };
// Behind the panel, or behind a window that comes down to it, at a side where one can see past it.
function hidingPlaces(r) {
  const list = [];
  for (let i = 0; i < 4; i++) list.push({ x: rnd(110, r.U - 110), w: null });
  wins.forEach((w) => {
    if (w.r.bottom > r.base + 12 || w.top() < r.base + 110) return;
    for (const s of [-1, 1]) {
      const edge = s > 0 ? w.r.x + w.r.fullW : w.r.x;
      if (edge < 60 || edge > r.U - 60) continue;
      // Nothing else in front of that side.
      const hidden = inFrontOf(w).some((o) => edge + s * 20 > o.r.x && edge + s * 20 < o.r.x + o.r.fullW && o.r.bottom < r.base + 90);
      if (!hidden) list.push({ x: edge, w, s }, { x: edge, w, s });
    }
  });
  return list;
}
// Found, or tired of waiting.
const HINTS = {
  *giggle(r) {
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 55 : -55, ear: i % 2 ? 4 : -4 });
      laughs(r, { y: 30 + r.v.h * 0.6, s: rnd(0.68, 0.84) }, 27);
      yield r.w8(90);
    }
  },
  *ear(r) {
    for (let i = 0; i < 4; i++) {
      r.to({ ear: i % 2 ? 0.3 : 1.3 });
      yield r.w8(150);
    }
    r.to({ ear: 1 });
  },
  *looks(r, p) {
    // Is anybody coming?
    const h = r.g.h;
    if (p.w) r.tw("x", r.m.x + 15 * p.s, 200);
    else r.to({ h: h - 17 });
    r.to({ oL: 1.2, oR: 1.2 });
    yield r.w8(250);
    r.to({ gx: -7 });
    yield r.w8(420);
    r.to({ gx: 7 });
    yield r.w8(420);
    r.to({ gx: 0 });
    if (p.w) r.tw("x", r.m.x - 15 * p.s, 120);
    else r.to({ h });
  },
};
CLIPS.seek = function* (r) {
  if (r.win) yield CLIPS.hopdown(r);
  // Explains the rules: you shut your eyes. Like that.
  r.to({ ear: 1, oL: 1.2, oR: 1.2 });
  r.jump(200);
  yield r.w8(500);
  r.to({ ax: 22, ay: 44, ex: -18, ey: 56, oL: 0, oR: 0, c: 0.5, ear: 0.8 });
  yield r.w8(900);
  r.to({ ex: 0, ey: 0, oR: 1.1, gx: 4 });
  yield r.w8(450);
  r.to({ ax: 0, ay: 0, oL: 1.1, gx: 0 });
  yield r.w8(250);
  for (let i = 0; i < 6; i++) {
    r.kick({ bum: i % 2 ? 120 : -120 });
    yield r.w8(70);
  }
  let found = 0,
    missed = 0,
    last = null;
  for (let level = 0; level < 5 && missed < 3; ) {
    // Gone.
    r.to(pose({ sy: 0.8 }));
    yield r.w8(110);
    r.burst("puff", 5, () => ({ x: 60 + rnd(-24, 24), y: rnd(86, 106), vx: rnd(-60, 60), vy: rnd(-50, -10), s: rnd(0.8, 1.4), grow: 0.5, life: rnd(0.5, 0.8) }));
    r.to({ sy: 1.05, h: 108 }, 1.6);
    yield r.w8(420);
    seek.found = false;
    const all = hidingPlaces(r).filter((p) => !last || Math.abs(p.x - last.x) > 160);
    const p = (last = all.length ? pick(all) : { x: rnd(110, r.U - 110), w: null });
    yield r.w8(500 + level * 150);
    // Comes out somewhere else. The longer it goes well, the less of it can be seen.
    const show = p.w ? [40, 31, 25, 20, 16][level] : [50, 58, 64, 69, 73][level];
    r.behind = p.w;
    r.behindBy = p.w ? -p.s : 0;
    r.m.x = p.w ? p.x - 44 * p.s : p.x;
    r.v.h = 108;
    r.to({ h: p.w ? 0 : 100, ear: 1, sy: 1, oL: 1, oR: 1 });
    yield r.w8(400);
    if (p.w && !isThere(p.w)) continue;
    if (p.w) yield r.tw("x", p.x + (show - 37) * p.s, 500, out);
    else r.to({ h: show }, 0.6);
    let next = Clock.now + rnd(1500, 3000);
    const end = Clock.now + 15000;
    while (Clock.now < end && !seek.found) {
      if (p.w && !isThere(p.w)) break;
      if (Clock.now - seek.near < 500) {
        // The pointer is on it. Does not breathe.
        r.to({ oL: 1.5, oR: 1.5, gx: 0, sy: 0.97 });
        if (!p.w) r.to({ h: show + 5 });
      } else if (Clock.now > next) {
        yield* HINTS[pick(Object.keys(HINTS))](r, p);
        next = Clock.now + rnd(1800, 3400) + level * 350;
      } else r.to({ oL: 1, oR: 1, sy: 1, gx: Math.sin(Clock.now / 900) * 5 });
      yield r.w8(50);
    }
    if (seek.found) {
      // There you are!
      found++;
      level++;
      missed = 0;
      r.to({ oL: 1.6, oR: 1.6, h: 0, ear: 1.3 }, 1.6);
      r.fx("bang", { x: 60, y: 2, vy: -14, s: 1.4, life: 0.7 });
      if (p.w) r.tw("x", clamp(p.x + 62 * p.s, r.lo, r.hi), 260, out);
      r.jump(330);
      yield r.w8(520);
      r.behind = null;
      r.to({ oL: 0, oR: 0, c: -1, bl: 1 });
      for (let i = 0; i < 3 + level; i++) {
        laughs(r);
        r.kick({ b: i % 2 ? 110 : -110 });
        yield r.w8(130);
      }
      r.to({ bl: 0 });
      yield r.w8(250);
    } else {
      // Cannot be found at all! It is too good at this.
      missed++;
      if (level > 0) level--;
      if (missed < 3) yield* HINTS.giggle(r);
    }
  }
  // The end. Who has won does not matter. Tab has won.
  r.behind = null;
  if (r.v.h > 5) r.to({ h: 0 }, 1.5);
  r.m.x = clamp(r.m.x, r.lo, r.hi);
  r.jump(300);
  r.to(pose({ oL: 1.2, oR: 1.2, ear: 1.2 }));
  yield r.w8(600);
  if (found > 2) {
    know(4);
    for (let i = 0; i < 18; i++) r.fx("bit", { x: 60 + rnd(-20, 20), y: 40, vx: rnd(-190, 190), vy: rnd(-330, -150), g: 460, vr: rnd(-500, 500), col: pick(["#ff6b7f", "#ffd84d", "#7fd88a", "#6fb7ff", FO]), s: rnd(1, 1.8), life: rnd(1, 1.5) });
    r.to({ oL: 0, oR: 0, c: -1 });
    r.jump(260);
    yield r.w8(700);
    r.to({ b: 26, sy: 0.9 }, 0.7);
    yield r.w8(700);
    r.to({ b: 0, sy: 1 });
    r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 1, life: 1.4 });
  } else {
    // Here! Here I was! All the time!
    for (let i = 0; i < 3; i++) {
      r.to({ ex: 10, ey: -12, b: -8 });
      r.jump(170);
      yield r.w8(240);
      r.to({ ex: 0, ey: 0, b: 6 });
      yield r.w8(150);
    }
    coolAt = -1e9;
    yield* swagger(r, 1);
  }
  yield r.w8(600);
};

// ---- the paper ball ----

// fouls: how often the ball has hit something of Tab's since the game began. keeper: what it stands in front of from then on.
const game = { fouls: 0, keeper: null };
const BALL = crumpled(1);
// It belongs to the user as much as to Tab, so it stays until somebody puts it away.
class PaperBall extends Actor {
  constructor() {
    super(0, 0);
    this.on = false;
    this.r = 17;
    this.vx = this.vy = 0;
    this.rot = 0;
    this.mine = false; // in the hand of the user
    this.tab = null; // where Tab holds it: x and height from its feet
    this.hx = 0;
    this.hy = 0;
    this.trail = [];
    this.from = 0; // where the user threw it from last
    this.touched = 0;
    this.squash = 1;
    this.win = null; // the window it lies on
    this.want = null; // where Tab runs to
    this.v = 0;
    this.grab = 0;
    this.hits = 0;
    this.deep = false; // has been on a window, and is on its way to the ground now
    this.spot = null; // where that window was
    this.grip = null; // where Tab held it a moment ago, and how far the ball still is from there
    this.off = [0, 0];
    this.own = false; // it was Tab who has thrown it
    this.airy = false; // falls as slowly as on the moon
    this.cap = false; // somebody has knitted something for it
    this.stars = 0; // how well it has done, in the opinion of a professor
    this.tame = 0; // until then it knocks nothing over: it was only a paw
  }
  // How hard it is pulled down.
  pull() {
    return this.airy ? 300 : 1250;
  }
  size() {
    return [26, 26, 26, 26];
  }
  start(r) {
    this.on = true;
    this.gone = this.leaving = this.still = false;
    this.shrink = undefined;
    this.mine = this.back = false;
    this.tab = [0, 88];
    this.x = r.m.x;
    this.y = heart(r) + 60;
    this.vx = this.vy = this.v = 0;
    this.deep = this.airy = this.cap = this.own = false;
    this.stars = 0;
    game.fouls = 0;
    game.keeper = null;
    this.from = clamp(r.m.x + 300 * (r.m.x > r.U / 2 ? -1 : 1), 80, r.U - 80);
    this.touched = Clock.now;
    this.win = null;
    if (!r.actors.includes(this)) enter(r, this);
  }
  stop(r) {
    if (!this.on) return;
    this.on = false;
    this.mine = false;
    this.tab = null;
    this.want = null;
    this.still = false;
    this.leaving = true;
    this.shrink = 1;
    r.run();
  }
  // Whatever Tab does, the ball stays.
  leave() {
    this.tab = null;
    this.want = null;
    this.still = false;
  }
  hold(x, y, r) {
    if (!this.mine) {
      this.mine = true;
      this.tab = null;
      this.still = false;
      this.trail = [];
      this.win = null;
      this.airy = false;
      this.grab++;
    }
    this.hx = clamp(x, 20, r.U - 20);
    this.hy = clamp(y, r.base + 18, r.Hh - 20);
    this.touched = Clock.now;
    this.trail = this.trail.filter((p) => Clock.now - p.t < 90);
    this.trail.push({ t: Clock.now, x: this.hx, y: this.hy });
    r.run();
  }
  letGo(r) {
    if (!this.mine) return;
    this.mine = false;
    this.own = false;
    this.deep = false;
    this.touched = Clock.now;
    this.from = this.x;
    this.hits = 0;
    const p = this.trail[0],
      q = this.trail[this.trail.length - 1],
      dt = p ? Clock.now - p.t : 0;
    this.vx = this.vy = 0;
    if (dt > 12 && Clock.now - q.t < 80) {
      const vx = ((q.x - p.x) / dt) * 1000,
        vy = ((q.y - p.y) / dt) * 1000,
        k = Math.min(1, 2000 / (Math.hypot(vx, vy) || 1));
      this.vx = vx * k;
      this.vy = vy * k;
    }
    r.run();
  }
  // Where it will come down to that height, if nothing is in the way, and when.
  landing(height, r) {
    let { x, y, vx, vy } = this,
      t = 0;
    while (t < 3 && !(y <= height && vy < 0)) {
      vy -= this.pull() * 0.02;
      vx *= 1 - 0.35 * 0.02;
      const d = Math.sign(vx) * this.r,
        q = this.own || Math.abs(vx) < 50 ? null : wallBetween(r, x + d, x + d + vx * 0.02, y);
      x += vx * 0.02;
      y += vy * 0.02;
      if (q) {
        x = q.x - d;
        vx *= -0.62;
      }
      if (x < 20 || x > r.U - 20) vx *= -0.6;
      x = clamp(x, 20, r.U - 20);
      t += 0.02;
    }
    return [x, t];
  }
  // Told to run somewhere. Speed changes smoothly.
  run(dt, r) {
    const goal = this.want === null ? 0 : clamp((this.want - r.m.x) * 6, -340, 340);
    this.v += (goal - this.v) * (1 - Math.exp(-dt / 0.09));
    if (this.want === null && Math.abs(this.v) < 4) {
      if (r.g.ga && this.ran) r.to({ ga: 0, b: 0 });
      this.ran = false;
      this.v = 0;
      return;
    }
    this.ran = true;
    r.m.x = clamp(r.m.x + this.v * dt, r.lo, r.hi);
    const fast = Math.abs(this.v);
    if (fast > 25 && !r.air) {
      r.dir = Math.sign(this.v);
      r.rate = 8 + fast / 15;
      r.g.ga = 1;
      r.g.b = clamp(this.v * 0.045, -13, 13);
    } else if (r.g.ga) {
      r.g.ga = 0;
      r.g.b = 0;
    }
  }
  step(dt, r) {
    if (this.want !== null || this.v) this.run(dt, r);
    this.squash += (1 - this.squash) * Math.min(1, dt * 12);
    if (this.mine) {
      const k = 1 - Math.exp(-dt / 0.03),
        x = this.x;
      this.x += (this.hx - this.x) * k;
      this.y += (this.hy - this.y) * k;
      this.rot += (this.x - x) * 2;
      return;
    }
    if (this.tab) {
      // It goes where the corner is. What is still missing when it is caught is made up for quickly, but not at once.
      const a = (r.m.spin * Math.PI) / 180,
        x = r.m.x + this.tab[0] + r.v.b * 0.5 + Math.sin(a) * (this.tab[1] - 36),
        y = r.fl + r.m.y - r.y + this.tab[1] * mix(1, r.v.sy, 0.7);
      if (this.grip !== this.tab) {
        this.grip = this.tab;
        this.off = [this.x - x, this.y - y];
      }
      const k = Math.exp(-dt / 0.075);
      this.off[0] *= k;
      this.off[1] *= k;
      this.rot += (x + this.off[0] - this.x) * 2;
      this.x = clamp(x + this.off[0], this.r, r.U - this.r);
      this.y = clamp(y + this.off[1], r.base + this.r, r.Hh - this.r);
      this.vx = this.vy = 0;
      this.deep = false;
      return;
    }
    this.grip = null;
    // The window it lies on is moved, and takes it along.
    const w0 = this.win;
    if (w0 && isThere(w0) && this.spot) {
      const dx = w0.r.x - this.spot[0],
        dy = w0.top() - this.spot[1];
      if (Math.abs(dx) < 400 && Math.abs(dy) < 400) {
        this.x = clamp(this.x + dx, this.r, r.U - this.r);
        this.y += dy;
      }
    }
    const n = 3,
      h = dt / n;
    for (let i = 0; i < n; i++) {
      const before = this.y - this.r,
        d = Math.sign(this.vx),
        x0 = this.x + this.r * d;
      this.vy -= this.pull() * h;
      this.vx *= 1 - 0.35 * h;
      this.x += this.vx * h;
      this.y += this.vy * h;
      // Tab knows how to throw past a window. Everybody else has to aim.
      const side = this.own || Math.abs(this.vx) < 50 ? null : wallBetween(r, x0 - 4 * d, this.x + this.r * d, this.y);
      if (side) {
        this.x = side.x - (this.r + 0.5) * d;
        if (Math.abs(this.vx) > 260) S.pat();
        this.vx *= -0.62;
        this.hits++;
      }
      this.rot += (this.vx * h * 57.3) / this.r;
      if (Math.hypot(this.vx, this.vy) > 230 && Clock.now > this.tame && bumps(r, this.x, this.y, this.r - 3, this.vx, this.vy, this.own ? "self" : "ball")) {
        this.vx *= -0.35;
        this.hits++;
      }
      if (this.x < this.r || this.x > r.U - this.r) {
        this.x = clamp(this.x, this.r, r.U - this.r);
        this.vx *= -0.62;
        this.hits++;
      }
      if (this.y > r.Hh - this.r) {
        this.y = r.Hh - this.r;
        this.vy = -Math.abs(this.vy) * 0.5;
      }
      if (this.vy < 0) {
        // It comes down on one window at most, and only where there is room for it. From there it falls past all the others:
        // the edges of ten windows behind each other are not a staircase.
        const now = this.y - this.r,
          fits = (q) => q === this.win || (!this.deep && (q === r.win || q.parts().some(([a, b]) => b - a > 130 && this.x > a + 4 && this.x < b - 4))),
          w = wins.filter((q) => q.over(this.x, 2) && q.top() <= before + 0.5 && q.top() > now && q.top() > r.base + 10 && fits(q)).sort((p, q) => q.top() - p.top())[0],
          floor = w ? w.top() : r.base;
        if (now <= floor) {
          this.y = floor + this.r;
          this.win = w || null;
          this.airy = this.airy && Math.abs(this.vy) > 90;
          const v = -this.vy;
          if (v > 90) {
            this.vy = v * 0.58;
            this.vx *= 0.86;
            this.squash = clamp(1 - v / 2200, 0.6, 1);
            this.hits++;
            if (v > 320) S.pat();
          } else {
            this.vy = 0;
            this.vx *= 1 - Math.min(1, 1.7 * h);
            if (Math.abs(this.vx) < 7) this.vx = 0;
          }
        } else if (this.win && now < this.win.top() - 3) {
          // Over the edge, and down.
          this.deep = true;
          this.win = null;
        }
      }
    }
    if (this.win && !isThere(this.win)) {
      this.win = null;
      this.deep = true;
    }
    this.spot = this.win ? [this.win.r.x, this.win.top()] : null;
  }
  // Lies there.
  quiet() {
    return !this.mine && !this.tab && Math.abs(this.vx) < 30 && Math.abs(this.vy) < 60;
  }
  paint(g) {
    const s = (this.sq2 = mix(this.sq2 || 1, this.squash, 0.5));
    g.move(0, this.r);
    g.size(1 / Math.sqrt(s), s);
    g.move(0, -this.r);
    g.turn(this.rot, 0, 0);
    g.size(0.64, 0.64);
    g.move(-60, -84);
    for (const q of BALL) g.path(q.d, "#8296f2", "#8296f2", 5, 1);
    for (const q of BALL) g.path(q.d, q.fill, q.stroke, 1.6, 1);
    if (this.cap) {
      g.path("M34 70Q36 46 60 44Q84 46 86 70Q60 60 34 70Z", "#ff8fa6", "#b0566e", 2.4, 1);
      g.path("M38 62L44 54L50 60L57 51L64 59L71 52L78 60", "", "#fff0f6", 3, 1);
      g.path("M33 71Q60 60 87 71", "", "#b0566e", 10, 1);
      g.path("M33 71Q60 60 87 71", "", "#ffd3dd", 6.4, 1);
      g.oval(60, 41, 8, 8, "#fff0f6", "#b0566e", 2, 1);
    }
    for (let i = 0; i < this.stars; i++) {
      g.save();
      g.move(60 + [0, -22, 21][i], 84 + [8, -8, -9][i]);
      g.size(1.5, 1.5);
      g.path("M0 -7.4L2.2 -2.4L7.4 -2L3.4 1.4L4.7 6.6L0 3.8L-4.7 6.6L-3.4 1.4L-7.4 -2L-2.2 -2.4Z", "#ffd84d", "#c98a12", 1.3, 1);
      g.restore();
    }
  }
}
const ball = new PaperBall();
const free = () => ball.on && !ball.mine && !ball.tab;
const faceBall = (r, o = {}) => watch(r, ball.x, ball.y, o);
// Throws it so that it comes down about there.
function throwTo(r, x, o = {}) {
  ball.airy = !!o.airy;
  ball.own = true;
  ball.deep = false;
  const t = o.t || rnd(0.75, 1.05),
    y = ball.y,
    goal = r.fl + 30;
  ball.tab = null;
  ball.vx = ((x - ball.x) / t) * 1.17;
  ball.vy = (goal - y + 0.5 * ball.pull() * t * t) / t;
  ball.hits = 0;
  ball.still = false;
  ball.win = null;
  r.run();
}
// Takes it to another place, unless somebody has taken it away in the meantime.
function holds(x, up) {
  if (ball.tab) ball.tab = [x, up];
}
// Gives it back to where it came from. There are many ways to do that.
const RETURNS = {
  *plain(r, s) {
    holds(-30 * s, 46);
    r.to({ b: -15 * s, t: -5 * s, sy: 0.9, gx: 6 * s, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    r.to({ b: 17 * s, t: 6 * s, sy: 1.12 }, 1.7);
    holds(34 * s, 70);
    yield r.w8(60);
    if (ball.tab) throwTo(r, ball.from);
    yield r.w8(260);
  },
  // Head, head, head, and off.
  *heads(r, s) {
    holds(0, 96);
    r.to({ sy: 0.9, gy: -8 });
    yield r.w8(230);
    if (!ball.tab) return;
    for (let i = 0, n = pick([2, 3, 4]); i < n; i++) {
      ball.tab = null;
      ball.vx = (r.m.x - ball.x) * 1.3 + rnd(-14, 14);
      ball.vy = 430 + i * 25;
      r.kick({ sy: 3 });
      r.to({ gy: -8, gx: 0, oL: 1.2, oR: 1.2 });
      yield* until(r, () => !free() || (ball.vy < 0 && ball.y < heart(r) + 66), 1500);
      if (!free()) return;
      r.tw("x", clamp(mix(r.m.x, ball.x, 0.8), r.lo, r.hi), 110);
      r.to({ sy: 0.9 });
      S.pat();
    }
    r.to({ b: 14 * s, sy: 1.14 }, 1.6);
    holds(10 * s, 100);
    yield r.w8(40);
    if (ball.tab) throwTo(r, ball.from, { t: 0.95 });
    yield r.w8(250);
  },
  // Balances it on one corner, spinning.
  *spins(r, s) {
    holds(38, 104);
    r.to({ ear: 1.25, ex: 2, ey: -6, gx: 7, gy: -7, oL: 1.1, oR: 1.1 });
    const a = ball.rot;
    yield r.fn("spinball", 1500, (p) => {
      ball.rot = a + p * 1500;
      r.g.b = Math.sin(p * 22) * 5;
    });
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(250);
    r.to({ b: 13 * s, oL: 1, oR: 1 });
    if (ball.tab) throwTo(r, ball.from);
    yield r.w8(250);
  },
  // A run-up, a kick. Now and then the ball is not where the foot is.
  *kick(r, s) {
    // Puts it down first.
    holds(40 * s, 24);
    r.to({ b: 11 * s, gx: 6 * s, gy: 6, sy: 0.9 });
    yield r.w8(300);
    if (!ball.tab) return;
    ball.tab = null;
    r.to({ b: 0, sy: 1 });
    yield r.w8(120);
    yield go(r, clamp(r.m.x - 64 * s, r.lo, r.hi), { v: 130, rate: 14 });
    if (!free()) return;
    r.to({ brow: 0.6, oL: 0.7, oR: 0.7, gx: 6 * s, gy: 5 });
    yield r.w8(350);
    yield go(r, clamp(ball.x - 40 * s, r.lo, r.hi), { v: 310, rate: 25, lean: 10, keep: 1 });
    r.to({ ga: 0, brow: 0 });
    if (!free() || Math.abs(ball.x - r.m.x) > 80) return;
    const A = s > 0 ? "r" : "l";
    r.to({ [A + "x"]: 26 * s, [A + "y"]: -16, b: -16 * s }, 1.8);
    yield r.w8(50);
    if (Math.random() < 0.2) {
      // Air. Lands on its back.
      r.tw("spin", -85 * s, 260);
      yield r.fn("y", 420, (p) => { r.m.y = Math.sin(p * Math.PI) * 44 + sink(r.m.spin) * p; });
      dust(r, 4);
      r.to({ [A + "x"]: 0, [A + "y"]: 0, b: 0, oL: 1.3, oR: 1.3 });
      yield r.w8(700);
      r.tw("y", 0, 260);
      yield r.tw("spin", 0, 260);
      return;
    }
    throwTo(r, ball.from, { t: rnd(0.65, 0.95) });
    S.land(0.8);
    yield r.w8(160);
    r.to({ [A + "x"]: 0, [A + "y"]: 0, b: 0 });
    yield r.w8(200);
  },
  // The wrong way. Was that on purpose?
  *oops(r, s) {
    holds(-30 * s, 60);
    r.to({ b: -18 * s, sy: 0.86, oL: 0.6, oR: 0.6, brow: 0.8 });
    yield r.w8(500);
    r.to({ b: 22 * s, sy: 1.16, brow: 0 }, 1.8);
    ball.tab = null;
    ball.vx = 24 * s;
    ball.vy = 760;
    yield r.w8(350);
    r.to({ gx: 8 * s, b: 5 * s, ear: 1, oL: 1.2, oR: 1.2 });
    yield* until(r, () => !free() || (ball.vy < 0 && ball.y < heart(r) + 64 && Math.abs(ball.x - r.m.x) < 44), 2000);
    if (!free()) return;
    // On its own head.
    ball.vy = 190;
    ball.vx = -90 * s;
    r.kick({ sy: -6, ear: -10 });
    r.squeeze = true;
    S.pat();
    yield r.w8(380);
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 1.1, b: 0 });
    yield r.w8(600);
  },
};
const CATCHES = {
  // Full stretch, like in the final.
  *dive(r, x) {
    const s = x > r.m.x ? 1 : -1;
    r.to({ sy: 1.2, ay: -10, ey: -14, ear: 1.2, oL: 1.4, oR: 1.4 });
    r.tw("spin", 78 * s, 240);
    const y = clamp(ball.y - r.fl - 46, 10, 130);
    r.tw("x", clamp(x - 22 * s, r.lo, r.hi), 300, out);
    yield r.fn("y", 300, (p) => { r.m.y = y * Math.sin((p * Math.PI) / 2); });
    const got = free() && Math.hypot(ball.x - r.m.x, ball.y - heart(r)) < 92;
    if (got) {
      ball.tab = [0, 84];
      S.pat();
      r.to({ oL: 0, oR: 0, c: 0.5 });
    }
    const y0 = r.m.y;
    yield r.fn("y", 130 + y0, (p) => { r.m.y = mix(y0, sink(r.m.spin), p * p); });
    dust(r, 4);
    yield r.tw("x", clamp(r.m.x + 34 * s, r.lo, r.hi), 260, out);
    yield r.w8(got ? 350 : 600);
    if (got) r.to({ oL: 0, oR: 0, c: -1 });
    r.tw("y", 0, 240);
    yield r.tw("spin", 0, 240);
    r.to(pose({}));
    return got;
  },
  *jump(r) {
    r.to({ sy: 0.76 });
    yield r.w8(60);
    r.to({ sy: 1.14, ay: -12, ey: -14, ear: 1.2 });
    const up = clamp(ball.y - r.fl - 70, 30, 170);
    r.jump(Math.sqrt(2 * G * up));
    for (let t = 0; t < 900 && free(); t += 16) {
      if (Math.hypot(ball.x - r.m.x, ball.y - heart(r) - 22) < 52) {
        ball.tab = [0, 92];
        S.pat();
        r.to({ oL: 0, oR: 0, c: -1 });
        break;
      }
      if (!r.air && t > 200) break;
      yield r.w8(16);
    }
    yield* until(r, () => !r.air, 1200);
    r.to(pose({}));
    return !!ball.tab;
  },
  *scoop(r) {
    r.to({ sy: 0.74, b: 10 * Math.sign(ball.x - r.m.x || 1), gy: 6 });
    yield r.w8(110);
    if (free() && Math.abs(ball.x - r.m.x) < 70 && Math.abs(ball.y - r.fl - 30) < 60) {
      ball.tab = [0, 46];
      S.pat();
      yield r.w8(120);
      holds(0, 88);
    }
    r.to(pose({ oL: 1.1, oR: 1.1, gy: -5 }));
    yield r.w8(220);
    return !!ball.tab;
  },
  // Looked at it all the time. Did not help.
  *face(r) {
    const s = ball.vx > 0 ? 1 : -1;
    S.land(1);
    ball.tab = [0, 36];
    ball.squash = 0.6;
    r.squeeze = true;
    r.to({ sy: 0.9, b: 26 * s });
    r.kick({ ear: -14 });
    r.tw("spin", 86 * s, 330, inn);
    yield r.tw("x", clamp(r.m.x + 70 * s, r.lo, r.hi), 380, out);
    r.m.y = sink(86);
    dust(r, 4);
    r.to({ b: 0 });
    yield r.w8(800);
    // It sticks. Then it peels off.
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 0.5, orb: 1 });
    if (ball.tab) {
      ball.tab = null;
      ball.vx = -50 * s;
      ball.vy = 170;
    }
    yield r.w8(900);
    r.to({ orb: 0 });
    r.tw("y", 0, 280);
    yield r.tw("spin", 0, 280);
    r.to({ oL: 1, oR: 1, sy: 1 });
    yield r.w8(250);
    return false;
  },
};
CLIPS.ballgame = function* (r) {
  let grabs = ball.grab,
    feint = 0,
    proud = 0,
    tried = 0;
  if (ball.tab) {
    r.to({ gy: -7, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
  }
  while (ball.on) {
    const s = ball.from > r.m.x ? 1 : -1,
      alone = Clock.now - ball.touched;
    if (alone > 75000) {
      // Nobody plays any more. Eats it.
      if (ball.tab || (ball.win === r.win && Math.abs(ball.x - r.m.x) < 60)) {
        ball.tab = [0, 60];
        r.to({ oL: 0.6, oR: 0.6 });
        yield r.w8(500);
        ball.tab = [0, 36];
        r.to({ sy: 1.14, oL: 1.4, oR: 1.4 });
        yield r.w8(200);
        ball.stop(r);
        r.m.qx = 1.25;
        r.tw("qx", 1, 900);
        r.to({ sy: 0.9, oL: 0, oR: 0, c: 0.6 });
        yield r.w8(700);
        r.fx("bubble", { x: 60, y: 82, vy: -30, s: 0.5, life: 0.9 });
        yield r.w8(500);
      } else ball.stop(r);
      break;
    }
    if (ball.mine) {
      // In your hand. Hops from one foot to the other, and cannot stand still.
      ball.want = null;
      const post = goalie();
      if (post) {
        // In goal. From one foot to the other, and always between the ball and what stands there.
        const x = inGoal(r, post) + 7 * Math.sin(Clock.now / 240);
        if (Math.abs(x - r.m.x) > 26) ball.want = x;
        faceBall(r, { sy: 0.84 + 0.04 * Math.sin(Clock.now / 90), brow: 0.6, ear: 0.9, oL: 1, oR: 1, lx: -10, rx: 10, ax: -9, ay: 5, ex: 9, ey: 5 });
        yield r.w8(50);
        continue;
      }
      const v = ball.trail.length > 1 ? Math.hypot(ball.trail[ball.trail.length - 1].x - ball.trail[0].x, ball.trail[ball.trail.length - 1].y - ball.trail[0].y) / Math.max(16, ball.trail[ball.trail.length - 1].t - ball.trail[0].t) : 0;
      faceBall(r, { sy: 0.86 + 0.05 * Math.sin(Clock.now / 90), ear: 1, oL: 1.25, oR: 1.25, lx: -5, rx: 5 });
      if (Math.floor(Clock.now / 260) % 2) r.kick({ bum: Math.floor(Clock.now / 520) % 2 ? 24 : -24 });
      if (v > 1.1) feint = feint || Clock.now;
      else if (feint && Clock.now - feint > 160) {
        // Thrown! No. Not thrown.
        feint = 0;
        const to = clamp(r.m.x + (ball.x > r.m.x ? -1 : 1) * 130, r.lo, r.hi);
        yield go(r, to, { v: 330, rate: 26, lean: 12, oL: 1.3, oR: 1.3 });
        if (!ball.mine) continue;
        for (const q of [6, -6, 6]) {
          r.to({ gx: q, gy: 6, oL: 1.2, oR: 0.9 });
          yield r.w8(230);
        }
        if (ball.mine) {
          faceBall(r, { oL: 0.5, oR: 0.5, brow: 0.8 });
          yield r.w8(500);
          r.to({ brow: 0 });
        }
      }
      yield r.w8(50);
      continue;
    }
    feint = 0;
    if (ball.grab !== grabs) {
      grabs = ball.grab;
      know(0.5);
    }
    if (ball.tab) {
      ball.want = null;
      yield r.w8(350);
      if (!ball.tab) continue;
      if (alone > 30000) {
        // Keeps itself busy with it.
        yield* RETURNS.heads(r, s);
      } else {
        const how = Math.random(),
          own = manners(r, "gives");
        if (own && (fated("manners") || Math.random() < 0.5)) yield* own(r, s);
        else yield* RETURNS[how < 0.36 ? "plain" : how < 0.55 ? "heads" : how < 0.71 ? "spins" : how < 0.89 ? "kick" : "oops"](r, s);
      }
      r.to(pose({}));
      continue;
    }
    // Somewhere else altogether: goes there.
    if (ball.quiet() && ball.win !== r.win) {
      ball.want = null;
      faceBall(r, { ear: 1, oL: 1.2, oR: 1.2 });
      yield r.w8(450);
      const w = ball.win,
        way = findPath(r, (p) => p.w === w && (!w || (ball.x > p.a - 10 && ball.x < p.b + 10)), false);
      if (way && way.length) {
        r.hurry = true;
        yield MOVE[way[0].kind](r, way[0]);
        r.hurry = false;
      } else {
        // Out of reach. Asks for it, nicely.
        for (let i = 0; i < 3 && ball.quiet(); i++) {
          faceBall(r);
          r.jump(200);
          yield r.w8(420);
        }
        r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: -2, ear: -0.4, sy: 0.92 });
        yield r.w8(900);
        // Nobody helps. Then it stamps, until the window shakes, and the ball rolls off it.
        for (let i = 0; i < 6 && ball.on && ball.quiet() && ball.win; i++) {
          r.to({ sy: 0.8, brow: 0.8, oL: 0.8, oR: 0.8 });
          yield r.w8(140);
          r.jump(300);
          yield r.w8(330);
          S.crush();
          dust(r, 3);
          if (!free() || !ball.win) break;
          const [a, b] = ball.win.parts().reduce((p, q) => (ball.x > q[0] && ball.x < q[1] ? q : p));
          ball.vy = 210;
          ball.vx = (ball.x < (a + b) / 2 ? -1 : 1) * 260;
          faceBall(r, { oL: 1.2, oR: 1.2 });
          yield r.w8(700);
        }
        r.to({ brow: 0, sy: 1 });
      }
      continue;
    }
    const high = ball.y - r.fl,
      fast = Math.hypot(ball.vx, ball.vy),
      dx = ball.x - r.m.x,
      goal = !ball.own && !ball.quiet() && fast > 260 && goalie();
    if (goal && Math.abs(inGoal(r, goal) - r.m.x) < 120 && (yield* keepsGoal(r, goal))) {
      r.to(pose({}));
      continue;
    }
    // Some have their own way of getting it.
    if (tried !== ball.touched && !ball.mine) {
      const takes = manners(r, "takes");
      if (takes && Math.abs(dx) > 120 && Math.abs(dx) < 430 && high > -20 && (ball.quiet() || Math.abs(ball.vy) < 500)) {
        tried = ball.touched;
        if (fated("manners") || Math.random() < 0.6) {
          ball.want = null;
          ball.v = 0;
          r.to({ ga: 0, b: 0 });
          yield* takes(r, Math.sign(dx));
          r.to(pose({}));
          continue;
        }
      }
    }
    if (high > 70 && !ball.quiet()) {
      // In the air: to where it will be.
      const [x, t] = ball.landing(r.fl + 96, r);
      ball.want = clamp(x, r.lo, r.hi);
      faceBall(r, { ear: 0.9, oL: 1.2, oR: 1.2 });
      const close = Math.abs(x - r.m.x);
      if (Math.abs(dx) < 46 && Math.abs(ball.y - heart(r)) < 48 && fast > 620 && Math.random() < 0.75) {
        ball.want = null;
        ball.v = 0;
        yield* CATCHES.face(r);
        r.to(pose({}));
        continue;
      }
      if (t < 0.34 && close > 46 && close < 190) {
        ball.want = null;
        ball.v = 0;
        r.to({ ga: 0 });
        proud = (yield* CATCHES.dive(r, x)) ? 1 : 0;
      } else if (t < 0.3 && close <= 46) {
        ball.want = null;
        ball.v = 0;
        r.to({ ga: 0 });
        proud = (yield* CATCHES.jump(r)) ? 1 : 0;
      }
      if (proud && Math.random() < 0.3) {
        proud = 0;
        yield* swagger(r, 0.6);
      }
      yield r.w8(16);
      continue;
    }
    if (high < -20) {
      // Somewhere below, and still on its way. Looks after it over the edge.
      ball.want = clamp(ball.x, r.lo, r.hi);
      faceBall(r, { gy: 6, oL: 1.2, oR: 1.2 });
      yield r.w8(60);
      continue;
    }
    // Rolling, or lying there.
    ball.want = clamp(ball.x + clamp(ball.vx * 0.25, -120, 120), r.lo, r.hi);
    faceBall(r);
    if (Math.abs(dx) < 46 && high < 70) {
      ball.want = null;
      ball.v *= 0.3;
      r.to({ ga: 0 });
      yield* CATCHES.scoop(r);
    } else if (Math.abs(ball.want - r.m.x) < 4 && Math.abs(dx) >= 46) {
      // Under the edge of the screen, where it cannot get: gives it a push.
      r.to({ b: 14 * Math.sign(dx), sy: 0.8 });
      yield r.w8(160);
      if (free()) {
        ball.vx = -Math.sign(dx) * 170;
        ball.vy = 190;
      }
      yield r.w8(250);
    }
    yield r.w8(30);
  }
  ball.want = null;
  r.hurry = false;
  r.to(pose({}));
  yield r.w8(250);
};

// ---- tickling ----

// The white flag. A stick that is held, and cloth that is only tied to it. The air takes hold of the cloth next to the stick,
// and every bit of it does what the one before it did, a moment later: that is how it trails, goes around the stick when the
// stick turns back, and hangs down when nothing happens. Waves run through all of it.
const WEFT = 12, // places along the cloth
  POLE = 70,
  HEM = 17, // half as high as the cloth
  FLY = 56; // and as long as that
class WhiteFlag extends Actor {
  constructor(r) {
    super(r.m.x, r.fl);
    this.calm = true;
    this.pinned = true; // it is where the tip of the corner is
    this.up = 0; // how far the stick has come out
    this.wide = 0.06; // how far the cloth has been unrolled
    this.aim = 0; // where the stick is meant to lean
    this.lean = 0; // and where it is
    this.hand = r.tip ? r.tip.slice() : [r.m.x + 34, r.fl + 80];
    this.wind = 0; // how hard the cloth is pulled along
    this.vx = 0; // and which way the stick goes
    this.beat = 0;
    this.heap = 0; // how much of it lies on the floor, in folds
    this.at0 = null;
    this.pts = [];
    // side: 1 is to the right of the stick, -1 to the left, and 0 towards whoever is watching. hang: 0 flies, 1 hangs.
    for (let i = 0; i < WEFT; i++) this.pts.push({ side: 1, hang: 1, x: 0, y: 0, rx: 0, ry: HEM });
    this.box = [80, 30, 90, 120];
    this.vy = 0;
  }
  size() {
    return this.box;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.end = this.age + 1.1;
  }
  // How far from the hand, along the stick.
  spot(l) {
    const a = (this.lean * Math.PI) / 180;
    return [this.hand[0] + Math.sin(a) * l, this.hand[1] + Math.cos(a) * l];
  }
  step(dt, r) {
    if (dt <= 0) return;
    if (this.leaving) {
      // Let go of: it falls over, and the cloth comes after it.
      this.vy -= 700 * dt;
      this.hand[1] = Math.max(r.base + 3, this.hand[1] + this.vy * dt);
      this.aim = 88;
      if (this.hand[1] < r.base + 16) this.heap = Math.min(1, this.heap + dt * 4.5);
      if (this.age > this.end && this.shrink === undefined) this.shrink = 1;
    } else if (r.tip) this.hand = [r.tip[0] - 5, r.tip[1] - 3];
    springs(this, "lean", this.aim, 190, 17, dt);
    this.x = this.hand[0];
    this.y = this.hand[1];
    const P = this.pts,
      a = (this.lean * Math.PI) / 180,
      [x0, y0] = this.spot(Math.max(0, POLE * this.up - HEM - 2)),
      v = this.at0 === null ? 0 : (x0 - this.at0) / dt;
    this.at0 = x0;
    this.vx += (v - this.vx) * Math.min(1, dt * 14);
    // There is always a little air from the left.
    const air = 38 + 12 * Math.sin(this.age * 2.3) - this.vx,
      pull = Math.min(1, Math.abs(air) / 170);
    this.wind += (pull - this.wind) * Math.min(1, dt * 7);
    this.beat += dt * (6 + 8 * this.wind);
    P[0].side += (clamp(air / 46, -1, 1) - P[0].side) * Math.min(1, dt * 13);
    P[0].hang += (1 - this.wind - P[0].hang) * Math.min(1, dt * 8);
    for (let i = WEFT - 1; i > 0; i--) {
      const k = Math.min(1, dt * 46);
      P[i].side += (P[i - 1].side - P[i].side) * k;
      P[i].hang += (P[i - 1].hang - P[i].hang) * k;
    }
    let box = [12, 12, 12, 12],
      x = x0,
      y = y0;
    const reach = (x, y) => {
      box = [Math.max(box[0], this.x - x), Math.max(box[1], this.y - y), Math.max(box[2], x - this.x), Math.max(box[3], y - this.y)];
    };
    const gap = (FLY / (WEFT - 1)) * this.wide;
    for (let i = 0; i < WEFT; i++) {
      const p = P[i],
        f = i / (WEFT - 1),
        down = (4 + 74 * p.hang) * (Math.PI / 180) * Math.min(1, 0.35 + f * 1.6),
        // Across the cloth: as the stick at the stick, and further out as it hangs.
        t = mix(a, down * 0.72 * p.side, Math.min(1, f * 1.5) * this.wide),
        q = Math.sin(this.beat - i * 0.78) * Math.min(1, f * 1.4) * (1.6 + 3.6 * this.wind) * this.wide,
        h = HEM * (1 - 0.1 * f * p.hang);
      if (i) {
        x += gap * p.side * Math.cos(down);
        y -= gap * Math.sin(down);
        // What the stick leans, the cloth next to it leans along with.
        y -= gap * p.side * Math.sin(a) * (1 - f) * 0.6;
      }
      p.rx = Math.sin(t) * h;
      p.ry = Math.cos(t) * h;
      p.x = x + Math.sin(t) * q;
      p.y = Math.max(r.base + 2, y + Math.cos(t) * q);
      if (this.heap) {
        const m = ease(this.heap),
          high = (3.6 + 2 * Math.cos(i * 1.14 + 2.4)) * Math.sqrt(Math.sin(Math.PI * mix(0.04, 0.96, f)));
        p.x = mix(p.x, x0 + (f - 0.5) * 2.5 * HEM, m);
        p.y = mix(p.y, r.base + 0.6 + high, m);
        p.rx *= 1 - m;
        p.ry = mix(p.ry, high, m);
      }
      reach(p.x + p.rx, p.y + p.ry);
      reach(p.x - p.rx, p.y - p.ry);
    }
    reach(...this.spot(POLE * this.up));
    this.box = box.map((v) => v + 10);
  }
  paint(g) {
    const P = this.pts,
      at2 = (i, v) => `${f1(P[i].x + P[i].rx * v - this.x)} ${f1(this.y - P[i].y - P[i].ry * v)}`,
      [sx, sy] = this.spot(POLE * this.up),
      [hx, hy] = this.spot(-9 * this.up),
      pole = `M${f1(hx - this.x)} ${f1(this.y - hy)}L${f1(sx - this.x)} ${f1(this.y - sy)}`;
    g.path(pole, "", "#4a2a14", 5.4, 1);
    g.path(pole, "", "#b98253", 3, 1);
    if (this.up > 0.5) {
      // White, all of it, on both sides. From one turn of the cloth to the next it is one piece, without a line in it: whoever sees that has
      // to know at once what it means. What is further from the stick lies on top of the rest.
      for (let from = 0, i = 1; i < WEFT; i++) {
        const last = i === WEFT - 1;
        if (!last && (this.heap > 0.3 || P[i].side * P[i + 1].side >= 0)) continue;
        const top = [],
          low = [];
        for (let k = from; k <= i; k++) {
          top.push(at2(k, 1));
          low.unshift(at2(k, -1));
        }
        g.path(`M${top.join("L")}L${low.join("L")}Z`, WH, "", 0, 1);
        g.path(`M${top.join("L")}${last ? "L" : "M"}${low.join("L")}`, "", "#8296f2", 2.2, 1);
        // The edge of a fold.
        if (from) g.path(`M${at2(from, 1)}L${at2(from, -1)}`, "", "#8296f2", 1.8, 1);
        // Tied on, above and below. What comes back across the stick covers that.
        else
          for (const v of [0.9, -0.9]) {
            const [x, y] = this.spot(POLE * this.up - 2 + HEM * (v - 1));
            g.oval(x - this.x, this.y - y, 3, 2.4, "#f4f6ff", "#8296f2", 1.2, 1);
          }
        from = i;
      }
    }
    g.oval(sx - this.x, this.y - sy, 3, 3, "#e0ab78", "#4a2a14", 1.2, 1);
  }
}
const tickle = { at: 0, dir: 0, turns: [], until: 0, rest: 0, side: 1 };
// The pointer over Tab: back and forth, quickly. Returns whether that counts as tickling.
function tickling(x) {
  const dx = x - tickle.at;
  if (Math.abs(dx) < 2.5) return Clock.now < tickle.until;
  const d = Math.sign(dx);
  tickle.at = x;
  tickle.turns = tickle.turns.filter((t) => Clock.now - t < 1300);
  if (d !== tickle.dir) {
    if (tickle.dir) tickle.turns.push(Clock.now);
    tickle.dir = d;
  }
  if (tickle.turns.length >= 4 && Clock.now > tickle.rest) {
    tickle.until = Clock.now + 520;
    return true;
  }
  return Clock.now < tickle.until;
}
// HA HA HA. One after the other and side by side, so that one can read it, however fast it laughs. o: where, and what else is different about
// it. wide: how far they are apart.
const mirth = { n: 0, at: 0 };
function laughs(r, o = {}, wide = 33) {
  const t = Clock.now - mirth.at;
  if (t >= 0 && t < 160) return;
  // After a break it begins with the first one again.
  if (t < 0 || t > 1100) mirth.n = 0;
  mirth.at = Clock.now;
  const k = (mirth.n++ % 3) - 1;
  r.fx("laugh", Object.assign({ y: 35 + 4 * k * k, vy: rnd(-42, -36), rot: 8 * k + rnd(-4, 4), s: rnd(0.84, 1), life: 0.85 }, o, { x: (o.x === undefined ? 60 : o.x) + wide * k + rnd(-2, 2), vx: (o.vx || 0) + wide * 0.4 * k }));
}
const SQUIRMS = [
  // Pulls itself together on one side, and on the other.
  function* (r, i) {
    const s = i % 2 ? 1 : -1;
    r.to({ b: 17 * s, t: 6 * s, sy: 0.86, lx: 6 * s, rx: 6 * s, ax: 7 * s, ear: s > 0 ? 1.2 : -0.5 }, 1.5);
    yield r.w8(130);
  },
  function* (r, i) {
    r.to({ sy: i % 2 ? 0.7 : 1.14, b: i % 2 ? -9 : 9, ly: i % 2 ? -12 : 0, ry: i % 2 ? 0 : -12 }, 1.6);
    yield r.w8(110);
  },
  function* (r) {
    r.jump(150);
    r.kick({ b: rnd(-160, 160), ear: 10 });
    yield r.w8(230);
  },
];
CLIPS.tickled = function* (r) {
  const began = Clock.now;
  const on = () => Clock.now < tickle.until;
  r.to(pose({ oL: 1.4, oR: 1.4, sy: 1.12, ear: 1.2 }), 1.6);
  r.jump(120);
  yield r.w8(150);
  r.to({ oL: 0, oR: 0, c: -1.1, bl: 1 });
  let i = 0;
  while (on() && Clock.now - began < 2600) {
    laughs(r);
    if (Math.random() < 0.3) r.tw("x", clamp(r.m.x + rnd(-16, 16), r.lo, r.hi), 120);
    yield* pick(SQUIRMS)(r, i++);
  }
  if (on()) {
    // On its back, kicking. There is no stopping now.
    const s = pick([-1, 1]);
    r.squeeze = true;
    r.to(pose({ bl: 1, c: -1.1, oL: 0, oR: 0 }));
    r.fn("roll", 260, (p) => {
      r.m.spin = 86 * s * p;
      r.m.y = sink(r.m.spin);
    });
    yield r.w8(270);
    dust(r, 4);
    while (on() && Clock.now - began < 6200) {
      i++;
      laughs(r);
      r.squeeze = i % 5 < 3;
      r.to({ lx: i % 2 ? 11 : -5, ly: i % 2 ? -19 : 0, rx: i % 2 ? -5 : 11, ry: i % 2 ? 0 : -19, sy: i % 2 ? 0.93 : 1.05 }, 1.5);
      if (i % 4 === 0) {
        // Tears.
        r.burst("drop", 2, (k) => ({ x: k ? 80 : 40, y: 82, vx: (k ? 1 : -1) * rnd(50, 120), vy: rnd(-150, -80), g: 560, s: 0.7, life: 0.6 }));
        const a = r.m.spin,
          b = a + pick([-24, 24]);
        r.fn("roll", 170, (p) => {
          r.m.spin = mix(a, b, Math.sin(p * Math.PI));
          r.m.y = sink(r.m.spin);
        });
      }
      yield r.w8(105);
    }
    r.squeeze = false;
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0, sy: 1 });
    if (on()) {
      // It gives up.
      const a = r.m.spin,
        y = r.m.y;
      yield r.fn("roll", 260, (p) => {
        r.m.spin = a * (1 - p);
        r.m.y = y * (1 - p);
      });
      tickle.rest = Clock.now + 9000;
      tickle.until = 0;
      r.to({ oL: 0, oR: 0, c: 0.7, sy: 0.82, ear: 1, bl: 1 });
      yield r.w8(160);
      // Out of the corner it comes, rolled up, and opens.
      const f = enter(r, new WhiteFlag(r));
      slide(r, f, "up", 1, 260, spring2);
      yield r.w8(150);
      slide(r, f, "wide", 1, 420, out);
      // Three times to and fro, large and slow enough for the cloth to come along. Then it gets tired.
      yield r.fn("path", 3300, (p) => {
        const k = Math.sin(Math.min(1, p * 5) * 1.571) * (1 - ease(clamp((p - 0.72) / 0.28, 0, 1))),
          q = Math.sin(p * 6.283 * 3) * k;
        f.aim = 32 * q;
        r.g.ex = 15 * q;
        r.g.ey = -7 - 6 * Math.abs(q) * k;
        r.g.b = -7 * q;
        r.g.sy = 0.84 + 0.05 * Math.abs(q);
      }, lin);
      // It hangs, and so does Tab.
      r.to({ ex: 8, ey: 6, b: 5, sy: 0.82, ear: 0.6 }, 0.6);
      f.aim = 22;
      yield r.w8(650);
      slide(r, f, "wide", 0.06, 300, inn);
      yield r.w8(280);
      yield slide(r, f, "up", 0, 170, inn);
      f.gone = true;
      r.to({ ex: 0, ey: 0, b: 0 });
    } else {
      const a = r.m.spin,
        y = r.m.y;
      yield r.fn("roll", 300, (p) => {
        r.m.spin = a * (1 - p);
        r.m.y = y * (1 - p);
      });
    }
    r.m.spin = 0;
    r.m.y = 0;
    // Gets its breath back.
    for (let k = 0; k < 4; k++) {
      r.to({ sy: k % 2 ? 1.05 : 0.86, oL: 0.45, oR: 0.45, ear: -0.4 }, 0.8);
      yield r.w8(260);
    }
    // One more has got stuck.
    yield r.w8(300);
    laughs(r);
    r.kick({ sy: 3, b: 60 });
    know(1.5);
  } else {
    r.to({ c: -1, sy: 1 });
    laughs(r);
    know(0.5);
    yield r.w8(350);
  }
  r.to(pose({ oL: 0, oR: 0, c: -1, bl: 0.7, ear: 0.9 }));
  yield r.w8(600);
  r.to({ bl: 0 });
  rest(r);
  yield r.w8(200);
};
