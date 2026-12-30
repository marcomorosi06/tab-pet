// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What the scenes of the outfits have in common: simple things on the stage, endings that take turns, and a few faces.

// ---- endings ----

// ENDS[scene][ending](r, ...): how a scene may go on from its turning point.
const ENDS = {};
const told = { force: "" };
// Which one it is this time. Never the same one twice.
function fate(name) {
  const all = Object.keys(ENDS[name]),
    fresh = all.filter((n) => n !== told[name]),
    how = all.includes(told.force) ? told.force : pick(fresh.length ? fresh : all);
  told.force = "";
  told[name] = how;
  return how;
}
// The one that a test has asked for, if it is one of these.
function foretold(all) {
  const how = Object.prototype.hasOwnProperty.call(all, told.force) ? told.force : "";
  if (how) told.force = "";
  return how;
}
function* ends(r, name, ...args) {
  const how = fate(name);
  yield* ENDS[name][how](r, ...args);
  return how;
}

// ---- things ----

// Something with a place, a size, and a way to be drawn: draw(g, thing, r), standing at 0, 0. It can fall and bounce.
// For a long way: gets going, keeps its speed, and slows down.
function glide(p) {
  const a = 0.14,
    k = 2 * a * (1 - a);
  return p < a ? (p * p) / k : p > 1 - a ? 1 - ((1 - p) * (1 - p)) / k : (p - a / 2) / (1 - a);
}
class Thing extends Actor {
  constructor(x, y, box, draw, more) {
    super(x, y);
    Object.assign(this, { box, draw, k: 1, kx: 1, ky: 1, d: 1, rot: 0, vx: 0, vy: 0, vr: 0, g: 0, low: 0, bounce: 0, hits: 0, sq: 1, calm: true, seenX: x, seenY: y, slipX: 0, slipY: 0, went: 0, seenR: 0, slipR: 0, spun: 0, across: 0, n: 0, glow: 0, shake: 0 }, more);
    this.shownX = this.kx; // the same two, as they are seen: a blow takes a moment to go through a body
    this.shownY = this.ky;
  }
  // When somebody takes it, or puts it down, it is in another place at once. One sees it go there.
  slips(dt) {
    const x = this.x - this.seenX,
      y = this.y - this.seenY,
      far = Math.hypot(x, y);
    if (this.age > 0.05 && far > 14 && far < 230 && far > 3.5 * this.went + 8) {
      this.slipX -= x;
      this.slipY -= y;
    } else this.went = far;
    this.slipX *= Math.exp(-dt * 17);
    this.slipY *= Math.exp(-dt * 17);
    if (Math.abs(this.slipX) + Math.abs(this.slipY) < 0.3) this.slipX = this.slipY = 0;
    this.seenX = this.x;
    this.seenY = this.y;
    // The same for how it is turned. A whole turn is no turn.
    let q = (this.rot - this.seenR) % 360;
    if (q > 180) q -= 360;
    if (q < -180) q += 360;
    if (this.age > 0.05 && Math.abs(q) > 4 + 2 * this.spun) this.slipR -= q;
    this.spun = Math.abs(q);
    this.slipR *= Math.exp(-dt * 17);
    if (Math.abs(this.slipR) < 0.2) this.slipR = 0;
    this.seenR = this.rot;
  }
  // It, and what it has on or carries: that goes wherever it goes. wearer: whom something belongs to.
  party(r) {
    return r.actors.filter((a) => a === this || a.wearer === this || (a.riding && a.riding.w === this));
  }
  // Nearer than everything else that is there. But nobody steps through somebody who stands in front of it just now: that has to wait until there
  // is some room between the two.
  comesForward(r) {
    const us = this.party(r),
      all = r.actors.filter((a) => !us.includes(a)),
      i = r.actors.indexOf(this),
      at = this.like2 && i >= 0 ? all.findIndex((a) => a.like2 && a.back === this.back && r.actors.indexOf(a) > i && this.covers2(r, a)) : -1;
    all.splice(at < 0 ? all.length : at, 0, ...us);
    r.actors = all;
    this.presses2 = at >= 0;
  }
  // Whether one of them covers something of the other.
  covers2(r, o) {
    const [l, , e, t] = this.size(r).map((v) => v * 0.5),
      [m, , f, u] = o.size(r).map((v) => v * 0.5);
    return Math.min(this.x + e, o.x + f) - Math.max(this.x - l, o.x - m) > 2 && Math.min(this.y + t, o.y + u) - Math.max(this.y, o.y) > 2;
  }
  // Right in front of that one, unless it is in front of it anyway.
  goesBefore(r, other) {
    const us = this.party(r),
      all = r.actors.filter((a) => !us.includes(a)),
      at = all.indexOf(other);
    if (at < 0 || r.actors.indexOf(this) > r.actors.indexOf(other)) return this;
    all.splice(at + 1, 0, ...us);
    r.actors = all;
    return this;
  }
  // Farther away than these.
  goesBehind(r, ...others) {
    this.presses2 = false;
    const us = this.party(r),
      all = r.actors.filter((a) => !us.includes(a)),
      at = Math.min(...others.map((o) => all.indexOf(o)).filter((i) => i >= 0), all.length);
    all.splice(at, 0, ...us);
    r.actors = all;
    return this;
  }
  size() {
    const k = Math.max(0.2, this.k) * Math.max(1, Math.abs(this.kx), Math.abs(this.ky)),
      slip = Math.max(Math.abs(this.slipX), Math.abs(this.slipY)) / k,
      [l, b, e, t] = this.box.map((q) => q + slip),
      side = Math.max(l, e);
    if (!this.rot && !this.vr && !this.slipR) return [side * k, b * k, side * k, t * k];
    const all = Math.hypot(side, Math.max(b, t)) * k;
    return [all, all, all, all];
  }
  light(r) {
    return this.glow ? [60 + this.x - r.m.x, 110 - this.y - r.oy() - (this.high || 0), this.glow, this.tone || "#ffb35c", this.far || 170] : null;
  }
  step(dt, r) {
    if (this.g || this.vx || this.vy || this.vr) {
      this.x += this.vx * dt;
      this.vy -= this.g * dt;
      this.y += this.vy * dt;
      this.rot += this.vr * dt;
      if (this.g && this.vy < 0 && this.y < r.base + this.low) {
        this.y = r.base + this.low;
        this.hits++;
        S.pat();
        // It gives a little, if it is the kind that bounces.
        if (this.bounce) this.sqV = (this.sqV || 0) - clamp(-this.vy / 110, 0, 4.5);
        if (this.vy < -90 && this.bounce) {
          this.vy *= -this.bounce;
          this.vx *= 0.7;
          this.vr *= 0.6;
        } else {
          // Whatever has tumbled comes to lie on one of its sides, not on an edge. sides: how far they are apart.
          // What stands on its own zero has only one of them; what turns about its middle has two.
          const sides = this.sides || (this.low < 4 ? 360 : 180);
          if (this.vr && !this.landed) this.lies = Math.round((this.rot + this.vr * 0.12) / sides) * sides;
          this.g = this.vx = this.vy = this.vr = 0;
        }
        if (this.landed) this.landed(this, r);
      }
      if (this.x < -260 || this.x > r.U + 260 || this.y < -260 || this.y > r.Hh + 600) this.gone = true;
    }
    if (this.lies !== undefined) {
      springs(this, "rot", this.lies, 170, 12, dt);
      if (this.g || (Math.abs(this.rot - this.lies) < 0.4 && Math.abs(this.rotV) < 4)) {
        if (!this.g) this.rot = this.lies;
        this.lies = undefined;
        this.rotV = 0;
      }
    }
    this.shake *= Math.exp(-dt * 5);
    if (this.move) this.move(this, dt, r);
    if (this.presses2) this.comesForward(r);
  }
  // Off the screen by that side, faster and faster. Nothing that is alive dissolves into air.
  goesOff(s, v = 460) {
    // In a hurry, if the way is long.
    const way = s > 0 ? this.across - this.x : this.x;
    claims(this, "x");
    claims(this, "y");
    this.bound = undefined;
    this.away = { s, v: Math.max(v, way / (this.small ? 4.6 : 3)), t: 0 };
    this.leaving = true;
    this.still = false;
    this.move = null;
    this.shrink = undefined;
    this.until = undefined;
    this.g = this.vx = this.vy = this.vr = 0;
  }
  walksOff(dt, r) {
    const a = this.away,
      side = Math.max(this.box[0], this.box[2]) * this.k + 20;
    a.t += dt;
    this.d = a.s;
    this.rot *= Math.exp(-dt * 10);
    this.x += a.s * a.v * Math.min(1, a.t * 1.7) * dt;
    // Who can fly goes up. Whoever else was up on something comes down first.
    if (this.rises) {
      this.fly = true;
      this.y += 230 * Math.min(1, a.t * 1.4) * dt;
      if (this.y > r.Hh + 60) this.gone = true;
    } else if (this.y > r.base) {
      a.fall = (a.fall || 120) - 1100 * dt;
      this.y = Math.max(r.base, this.y + a.fall * dt);
    }
    if (a.s < 0 ? this.x < -side : this.x > r.U + side) this.gone = true;
    else if (a.t > 7 && this.shrink === undefined) this.shrink = 1;
  }
  leave(r, name) {
    if (this.exit && !this.leaving) {
      this.leaving = true;
      this.until = this.age + 4;
      // What moves it from here on goes on whatever begins meanwhile, see halt().
      r.leaver = this;
      this.exit(this, r, name);
      r.leaver = null;
    } else super.leave();
  }
  tick(dt, r) {
    super.tick(dt, r);
    if (this.until && this.age > this.until) this.gone = true;
    this.across = r.U; // how wide the screen is
    if (dt <= 0) return;
    const near = 1 - Math.exp(-dt / 0.022);
    this.shownX += (this.kx - this.shownX) * near;
    this.shownY += (this.ky - this.shownY) * near;
    if (this.away) this.walksOff(dt, r);
    this.slips(dt);
    if (this.sqV || this.sq !== 1) {
      springs(this, "sq", 1, 420, 19, dt);
      if (Math.abs(this.sq - 1) < 0.002 && Math.abs(this.sqV) < 0.02) {
        this.sq = 1;
        this.sqV = 0;
      }
    }
    // It turns round, it does not flip.
    turns(this, dt);
  }
  paint(g, r) {
    if (this.slipX || this.slipY) g.move(this.slipX, -this.slipY);
    if (this.shake > 0.05) g.move(Math.sin(this.age * 70) * this.shake, 0);
    const q = clamp(this.sq, 0.7, 1.25),
      f = this.f === undefined ? this.d : Math.abs(this.f) < 0.1 ? 0.1 * Math.sign(this.f || 1) : this.f;
    if (q !== 1) g.size(1 / Math.sqrt(q), q);
    // soft: small things that Tab takes out of somewhere. They come out, they are not just there.
    if (this.soft && this.age < 0.16) g.size(ease(this.age / 0.16) + 0.02, ease(this.age / 0.16) + 0.02);
    g.turn(this.rot + this.slipR, 0, 0);
    g.size((this.k * this.shownX || 0.001) * f, this.k * this.shownY || 0.001);
    this.draw(g, this, r);
  }
}
// Where an actor is, for what flies out of it.
const at = (r, a, o = {}) => Object.assign({ of: a, x: 60 + a.x - r.m.x, y: 110 - a.y - r.oy() }, o);
// The same, so far to the side and above.
const off = (r, a, dx, up, o = {}) => Object.assign({ of: a, x: 60 + a.x - r.m.x + dx, y: 110 - a.y - r.oy() - up }, o);
const put = (r, x, y, box, draw, more) => enter(r, new Thing(x, y, box, draw, more));
// Comes up out of nothing.
// Comes down from above the screen and lands on y, with its full weight.
function* dropsIn(r, a, y, ms = 620) {
  a.y = r.Hh + 40 + (a.box ? a.box[1] : 0);
  yield slide(r, a, "y", y, ms, inn);
  a.sqV = -2.4;
  a.sq = 0.98;
  r.burst("dust", 4, (i) => off(r, a, (i - 1.5) * (a.box ? a.box[0] * 0.6 : 20), 3, { vx: (i - 1.5) * 50, vy: -22, s: 0.9, life: 0.5 }));
}
const grows = (r, a, ms = 320, to = 1) => {
  a.k = 0.01;
  // What is large lands rather than appears: there is dust, and what stands next to it feels it.
  if (a.y < r.base + 8 && a.box && Math.max(a.box[0], a.box[3]) > 36)
    r.later(ms * 0.45, () => {
      // Unless somebody has it in its hands by now.
      if (a.gone || a.y > r.base + 8) return;
      r.burst("dust", 5, (i) => off(r, a, (i - 2) * a.box[0] * 0.42, 3, { vx: (i - 2) * 34, vy: -20, s: 1, life: 0.55 }));
    });
  return slide(r, a, "k", to, ms, spring2);
};
// The hat goes from its head into other hands: the same hat, in the same place, held the same way.
function hatFrom(r, kind, ms) {
  const [x, y, q] = r.hat.kind && r.hatAt ? r.hatAt : [r.m.x - 14, r.fl + r.m.y - r.y + 78, -7],
    h = put(r, x, y, [62, 46, 62, 90], (g) => drawHat(g, kind, 0), { rot: q, sudden: !!r.hat.kind });
  r.hat.back = Clock.now + ms;
  r.hat.kind = "";
  r.hat.at = 0;
  slide(r, h, "rot", 0, 260);
  return h;
}
// It is put aside for that long, and comes off the way it once came on.
function hatAway(r, ms) {
  if (r.hat.kind) r.hat.was = { kind: r.hat.kind, at: r.hat.at };
  r.hat.back = Clock.now + ms;
  r.hat.kind = "";
  r.hat.at = 0;
}
// Where somebody comes from whom nobody has seen yet: from outside, on that side.
const edgeOf = (r, s) => (s > 0 ? r.U + 70 : -70);
// By itself: what is on its way out must not depend on anything that can be interrupted.
const shrinks = (r, a, ms = 220) => {
  a.leave(r);
  return r.w8(ms);
};
// Along a curve from where it is.
const arc = (r, a, x, y, high, ms, e = lin) => {
  const x0 = a.x,
    y0 = a.y;
  if (a.legs) ms = Math.max(ms, (Math.abs(x - x0) / a.legs) * 1000);
  const goes = claims(a, "x"),
    rises = claims(a, "y");
  a.bound = undefined;
  a.curve = Clock.now + ms;
  staysAt(a);
  return r.fn("slide" + (tweens = (tweens + 1) % 1000), ms, (p) => {
    if (goes()) a.x = mix(x0, x, p);
    if (rises()) a.y = mix(y0, y, p) + 4 * high * p * (1 - p);
  }, e);
};
const bang = (r, a, n, cols, o = {}) => r.burst("bit", n, () => at(r, a, { y: 110 - a.y - r.oy() - (o.up || 20), x: 60 + a.x - r.m.x + rnd(-10, 10), vx: rnd(-170, 170), vy: rnd(-260, -30), g: 640, vr: rnd(-500, 500), col: pick(cols), s: rnd(0.9, 1.9), life: rnd(0.5, 0.9) }));
const smoke = (r, a, n, up = 20) => r.burst("puff", n, () => at(r, a, { y: 110 - a.y - r.oy() - up, x: 60 + a.x - r.m.x + rnd(-16, 16), vx: rnd(-50, 50), vy: rnd(-60, -10), s: rnd(0.8, 1.5), grow: 0.6, life: rnd(0.5, 0.9) }));

// ---- faces ----

const glad = (r, o = {}) => r.to(Object.assign({ oL: 0, oR: 0, c: -1, brow: 0 }, o));
const open = (r, o = {}) => r.to(Object.assign({ oL: 1.1, oR: 1.1, c: 0.5, brow: 0 }, o));
const bored = (r, o = {}) => r.to(Object.assign({ oL: 0.5, oR: 0.5, c: 0.6, brow: 0, ear: -0.2 }, o));
const cross = (r, o = {}) => r.to(Object.assign({ oL: 0.8, oR: 0.8, brow: 0.9 }, o));
function startled(r, o = {}) {
  r.kick({ ear: 12, sy: 3 });
  r.to(Object.assign({ oL: 1.7, oR: 1.7, brow: 0, c: 0.5 }, o));
}
// Left, right, has anybody seen that?
function* looksAround(r, ms = 380) {
  for (const s of [7, -7]) {
    r.to({ gx: s });
    yield r.w8(ms);
  }
  r.to({ gx: 0 });
}
function* nods(r, n = 2) {
  for (let i = 0; i < n; i++) {
    r.to({ sy: 0.9, gy: 4 });
    yield r.w8(130);
    r.to({ sy: 1.04, gy: 0 });
    yield r.w8(150);
  }
  r.to({ sy: 1 });
}
function* shakesHead(r, n = 4) {
  for (let i = 0; i < n; i++) {
    r.kick({ b: i % 2 ? 90 : -90 });
    r.to({ gx: i % 2 ? 5 : -5 });
    yield r.w8(130);
  }
  r.to({ gx: 0 });
}
function* hops(r, n, v = 190) {
  for (let i = 0; i < n; i++) {
    r.jump(v);
    yield r.w8(v * 1.9);
  }
}
// Runs, faster than it walks.
function* dash(r, x, v = 300) {
  r.hurry = true;
  yield go(r, clamp(x, r.lo, r.hi), { v, rate: 28, lean: 13 });
  r.hurry = false;
}
// Thrown by something other than the hand.
function* flung(r, vx, vy, spin = 0) {
  r.ground(null);
  const f = new Flight(r, vx, vy);
  f.turn = spin;
  r.flight = f;
  r.to(pose({ oL: 1.7, oR: 1.7, ear: 1.3 }));
  while (!f.over) yield r.w8(50);
  r.flight = null;
  yield* touchdown(r, f.hit, f.vx);
}
// Hidden under the floor, and back.
const sinks = (r, h = 150) => {
  r.to({ h });
};

// ---- guests that come more than once ----

// Only for pictures of one, which are very small.
function paintMouse(g, t, run) {
  const q = run ? Math.sin(t * 30) * 2 : 0;
  g.path(`M-14 -5Q-24 ${f1(-8 + q)} -32 ${f1(-2 - q)}`, "", "#c9a094", 1.8, 1);
  if (run) g.path(`M${f1(-8 + q * 2)} 0V2M${f1(6 - q * 2)} 0V2`, "", "#8f6258", 1.6, 1);
  solid(g, "M-15 0C-19 -13 -5 -18 5 -13.4C11 -12 17 -7.4 20 -3.6Q18 0 13 0Z", "#a98a6d", 2.4, 0.8);
  knob(g, 1.6, -14.6, 5, 5.4, "#a98a6d", 1.2, 0.8);
  g.oval(1.9, -14.2, 3, 3.6, "#d5a396", "", 0, 0.9);
  peep(g, [[10, -8.6]], 1.6, 1.9);
  g.oval(19.6, -4, 1.3, 1.1, "#c4707a", "", 0, 1);
}

// It is inside of something else, which draws its face: gone in no time, and back.
function* slipsIn(r, x, y, ms = 420) {
  const x0 = r.m.x,
    y0 = r.m.y;
  r.ground(null);
  r.m.qv = 74;
  r.tw("qx", 0.02, ms, inn);
  r.tw("qy", 0.02, ms, inn);
  yield r.fn("path", ms, (p) => {
    r.m.x = mix(x0, x, p);
    r.m.y = mix(y0, y, p) + Math.sin(p * Math.PI) * 40;
  }, lin);
}
const slipsOut = (r, ms = 260) => {
  r.tw("qx", 1, ms, spring2);
  return r.tw("qy", 1, ms, spring2);
};
// The face, for where it looks out. o: {shut, wide, gx}
function paintFace(g, o = {}) {
  for (const x of [-6, 6]) {
    if (o.shut) g.path(`M${x - 3} 1L${x + 3} -2M${x - 3} 1L${x + 3} 3`, "", INK, 2, 1);
    else if (o.joy) g.path(`M${x - 3.4} 2Q${x} -4 ${x + 3.4} 2`, "", INK, 2.4, 1);
    else {
      g.oval(x + (o.gx || 0), 0, 2.6, o.wide ? 5.4 : 4, INK, "", 0, 1);
      g.oval(x + (o.gx || 0) + 0.8, -1.8, 0.9, 0.9, WH, "", 0, 1);
    }
  }
}
function paintCarrot(g) {
  for (const [x, y] of [[-6, -22], [-2, -25], [2, -24], [6, -21]]) {
    g.path(`M0 -10Q${x * 0.3} -17 ${x} ${y}`, "", LEAF2, 1.3, 1);
    g.path(`M${f1(x * 0.6)} ${f1(y * 0.8)}l`.replace("l", `L${f1(x * 0.6 - 2.4)} ${f1(y * 0.8 - 2)}M${f1(x * 0.6)} ${f1(y * 0.8)}L${f1(x * 0.6 + 2.4)} ${f1(y * 0.8 - 2.4)}M${f1(x * 0.85)} ${f1(y * 0.92)}L${f1(x * 0.85 + 2)} ${f1(y * 0.92 - 2)}`), "", LEAF, 1.2, 1);
  }
  solid(g, "M-5 -10Q0 -12.4 5 -10Q7.4 -7 5 0Q3 9 0.4 15Q-0.2 16 -0.6 15Q-3.4 9 -5 0Q-7.4 -7 -5 -10Z", "#d9803f", 2, 0.8);
  g.path("M-5.4 -6Q-3 -5.2 -1 -6M1.6 -3Q4 -2.4 5.4 -3.4M-4 1Q-2 1.8 -0.6 1M1 5Q2.4 5.4 3.4 4.6", "", "#9c5426", 0.8, 0.7);
}
