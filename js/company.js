// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Company: what Tab does while nobody looks. It has something going on that takes it an hour or two, goes back to it now and
// then, has its own place, sleeps the way one sleeps among friends, and knows whether somebody was away for a minute or for
// the afternoon. See trust.js for what it feels.

// ---- things that stay when the scene is over ----

// What the hand does to them, see touch.js. a: what is in the hand, and since where. by: what is at it now, who: which one. care: what Tab is on
// its way to, or busy with. mess: it lay there when somebody picked it up. saves: something was just about to happen to it. goes: Tab wanted to do
// something about it. over: Tab has seen where it has got to. owes: what it has begun to put up again, until that is done.
const touch = { a: null, from: 0, trail: [], by: "hand", who: null, care: null, mess: false, saves: false, goes: false, over: true, owes: null };
let crash = null; // what has just been knocked over: {a, by, who, t}
function keepsakes(r) {
  return r.actors.filter((a) => a.keeps);
}
// It stands on the panel until its story is told, whatever Tab does meanwhile. It moves by itself towards what it is meant to
// be, so an interruption never leaves it halfway.
class Keepsake extends Thing {
  constructor(r, x, box, draw, more) {
    super(x, r.base, box, draw, Object.assign({ back: true, sudden: true, pinned: true, k: 0.62 }, more));
    this.r = r;
    this.stays = { includes: () => true };
    this.keeps = true; // tells its own place, see report()
    this.goal = { k: 1 };
    this.speed = { k: 7, x: 5 };
    this.busy = 1; // seconds for which there is still something to move
    this.sway = 0;
    this.swayV = 0;
    this.alt = 0; // how high above the panel
    this.on = null; // the window that it stands on, see ledges.js
    this.fellPast = null; // one that it is falling past
    this.spot = null; // where that window was
    this.hand = null; // where somebody holds it
    this.loose = false; // it moves by its own weight
    this.su = 0; // how fast, sideways and upwards, and how fast it turns over
    this.sw = 0;
    this.roll = 0;
    this.down = false; // it has come to rest on the panel
    this.fell = 0; // lies on its side: 1 to the right, -1 to the left
    this.touchy = 0; // until then nothing can knock it over once more
    this.tips = 0; // it has been hit so that it cannot stay on its feet, and in which direction
  }
  // Half its width, and its height.
  body() {
    return [20, 40];
  }
  // Things that are flat do not fall over.
  get flat() {
    return false;
  }
  get still() {
    return this.busy <= 0 && !this.leaving && this.alt === this.footing() && !(this.on && (this.spot.v || this.on.r.x !== this.spot.x)) && !this.riding && !this.loose && !this.folds && !(this.stirs && this.stirs()) && Math.abs(this.y - this.r.base - this.alt - this.lifted()) < 0.01;
  }
  set still(on) {
    if (!on) this.busy = 0.2;
  }
  // What it stands on, as a height above the panel.
  footing() {
    return this.on ? this.on.top() - this.r.base : 0;
  }
  // How it ought to be from now on.
  wants(o) {
    Object.assign(this.goal, o);
    this.busy = 0.3;
    this.r.run();
  }
  nudge(v) {
    this.swayV += v;
    this.busy = 0.3;
    this.r.run();
  }
  // Its corners as it is turned now, seen from where it stands. Up is positive.
  corners() {
    const q = (this.rot * Math.PI) / 180,
      [w, h] = this.body();
    return [[-w, 0], [w, 0], [-w, h], [w, h]].map(([x, y]) => [x * Math.cos(q) + y * Math.sin(q), y * Math.cos(q) - x * Math.sin(q)]);
  }
  // It turns about the middle of its lower edge, and nothing of it goes below the panel.
  lifted() {
    return this.rot ? Math.max(0, -Math.min(...this.corners().map((c) => c[1]))) : 0;
  }
  // Where one can take hold of it: left, bottom, right, top on the screen. null: nowhere.
  handle() {
    if (this.leaving || this.gone || this.folds || this.free || this.riding || this.k < 0.45) return null;
    const c = this.corners(),
      xs = c.map((q) => q[0]),
      ys = c.map((q) => q[1]);
    return [this.x + Math.min(...xs), this.y + Math.min(...ys), this.x + Math.max(...xs), this.y + Math.max(...ys)];
  }
  // The same for the hand of the user, who can reach higher than anybody else.
  grip() {
    return this.handle();
  }
  // In the hand it follows with a little weight.
  carried(dt, r) {
    const h = this.hand;
    if (h.at) {
      // Tab has it, see fetches.js.
      if (h.run !== running()) return this.tosses(0, 30, 0);
      [h.x, h.y] = h.at();
    }
    const q = 1 - Math.exp(-dt / (h.lag || 0.05)),
      x = this.x,
      y = this.alt;
    this.x += (clamp(h.x + h.ox, 12, r.U - 12) - x) * q;
    this.alt += (clamp(h.y + h.oy - r.base, 0, Math.max(0, r.Hh - r.base - 60)) - y) * q;
    const v = (this.x - x) / dt,
      w = (this.alt - y) / dt;
    h.v += (v - h.v) * (1 - Math.exp(-dt / 0.09));
    h.w += (w - h.w) * (1 - Math.exp(-dt / 0.09));
    if (Math.abs(h.v) < 0.5) h.v = 0;
    // It hangs from the hand.
    const to = this.flat ? 0 : clamp(h.v * 0.035, -26, 26);
    this.rot = nears(this.rot, to, 9, dt);
    if (Math.abs(this.rot - to) < 0.05) this.rot = to;
    this.goal.x = this.x;
    if (Math.abs(v) + Math.abs(w) > 1 || h.v || this.rot) this.busy = 0.2;
    if (this.shaken) this.shaken(h.v, h.w);
  }
  // Somebody has run off with it: it hangs over their nose, or sits on their head. on: {w, dx, up, rot, far}, seen from the top of
  // their head.
  rode(on) {
    this.hand = this.on = null;
    this.loose = false;
    this.fell = 0;
    delete this.goal.x;
    if (this.behind === undefined) this.behind = this.back;
    // What has stood behind Tab comes out from behind it first.
    this.emerges = this.back && Math.abs(this.x - this.r.m.x) < this.body()[0] + 42;
    this.back = !!this.emerges;
    this.goesBefore(this.r, on.w);
    this.riding = Object.assign({ from: this.x, t: 0, was: [this.x, this.alt, this.rot] }, on);
    this.busy = 0.3;
    this.r.run();
  }
  isTaken(dt, r) {
    const q = this.riding,
      w = q.w,
      v = w.going || 0,
      side = w.x < 70 ? -1 : w.x > r.U - 70 ? 1 : 0;
    if (w.gone || Math.abs(w.x - q.from) > q.far || (side && v * side > 0)) {
      this.riding = null;
      this.touchy = Clock.now + 700;
      this.tosses(clamp(v * 0.45, -240, 240), 150, Math.sign(v || 1) * 330);
      return;
    }
    if (this.emerges && Math.abs(this.x - r.m.x) > this.body()[0] + 44) this.back = this.emerges = false;
    // It gets there quickly, and shakes a little on the way.
    q.t = Math.min(1, q.t + dt * 7);
    const p = ease(q.t),
      s = w.f === undefined ? w.d : w.f,
      [hx, hy] = headOf(w),
      hop = 1.6 * (w.walk || 0) * Math.sin((w.phase || 0) * 12.6);
    this.x = mix(q.was[0], w.x + s * (hx + q.dx) * w.k, p);
    this.alt = Math.max(0, mix(q.was[1], w.y - r.base + (hy + q.up) * w.k + hop, p));
    this.rot = mix(q.was[2], s * q.rot + (w.lean || 0) * 0.6, p);
  }
  // Through the air, on the ground, and over.
  tumbles(dt, r) {
    this.busy = 0.2;
    this.sw -= G * dt;
    const before = this.alt,
      d = Math.sign(this.su),
      front = Math.max(...this.corners().map((c) => c[0] * d)) * d, // as far as it reaches just now
      wall = Math.abs(this.su) > 40 && wallBetween(r, this.x + front, this.x + front + this.su * dt, r.base + this.alt + this.body()[1] * 0.4);
    if (wall) {
      // Against the side of a window.
      S.pat();
      if (Math.abs(this.su) > 300) r.burst("dash", 3, (i) => off(r, this, front, 8 + i * 12, { vx: -90 * d, vy: (i - 1) * 40, s: 0.6, life: 0.22 }));
      this.x = wall.x - front - 0.5 * d;
      this.su *= -0.45;
      this.roll *= -0.6;
    }
    this.x += this.su * dt;
    this.alt += this.sw * dt;
    this.rot += this.roll * dt;
    const s = this.x < 16 ? -1 : this.x > r.U - 16 ? 1 : 0;
    if (s && this.su * s > 0 && !this.out) {
      // Thrown at the side of the screen it bounces off. Thrown hard it is gone.
      if (Math.abs(this.su) > 760) this.out = true;
      else {
        this.su *= -0.45;
        this.roll *= -0.6;
        S.pat();
      }
    }
    if (this.out) {
      if (this.x < -90 || this.x > r.U + 90) this.gone = true;
    } else this.x = clamp(this.x, 14, r.U - 14);
    if (!this.out) knocksOn(r, this);
    // On the edge of a window it comes to rest as well as on the panel.
    const l = this.sw < 0 && !this.out ? ledgeBetween(r, this.x, r.base + before, r.base + this.alt, this.fellPast) : null;
    if (!l && this.on) this.on = null;
    if (!l && this.alt > 0) {
      if (!this.out) hitsTab(this, r);
      return;
    }
    if (l) standsOn(r, this, l);
    this.alt = this.footing();
    if (!l) this.fellPast = null;
    const v = -this.sw;
    if (v > 90) {
      S.land(Math.min(0.8, v / 900));
      if (v > 260) r.burst("dust", 3, (i) => off(r, this, (i - 1) * 18, 3 - this.lifted(), { vx: (i - 1) * 44, vy: -18, s: 0.9, life: 0.5 }));
      if (this.lands) this.lands(v);
      if (this.gone || !this.loose) return;
    }
    this.sw = v > 170 ? v * 0.24 : 0;
    this.su *= v > 170 ? 0.62 : Math.exp(-dt * 7);
    this.roll *= v > 170 ? 0.5 : 0;
    // It rights itself, or it does not.
    const a = ((((this.rot + 180) % 360) + 360) % 360) - 180;
    if (this.sw) return;
    if (!this.down) {
      this.rot = a;
      this.fell = this.flat ? 0 : Math.abs(a) < 40 ? this.tips : Math.sign(a);
      this.tips = 0;
      this.down = true;
      this.rotV = 0;
      if (this.fell && this.spilt) this.spilt();
    }
    springs(this, "rot", 90 * this.fell, 190, 15, dt);
    if (Math.abs(this.su) < 3 && Math.abs(this.rot - 90 * this.fell) < 0.3 && Math.abs(this.rotV) < 4) {
      this.rot = 90 * this.fell;
      this.su = this.roll = this.sw = 0;
      this.loose = false;
      this.settles();
    }
  }
  // From now on that is its place.
  settles() {
    let x = this.x;
    // Not into something else that stands there.
    for (const o of keepsakes(this.r)) {
      if (o === this || o.fallen || o.leaving || o.on !== this.on) continue;
      const far = this.body()[0] + o.body()[0] + 5;
      if (Math.abs(o.x - x) < far) x = o.x + far * (x < o.x ? -1 : 1);
    }
    const l = this.on && ledgeOf(this.r, this.on, this.x);
    if (l && hangsOver(this.r, this, l)) return;
    this.goal.x = l ? clamp(x, Math.min(this.x, l.a + 8), Math.max(this.x, l.b - 8)) : clamp(x, 16, this.r.U - 16);
    this.place = this.goal.x - (this.aside || 0);
    this.moved = true;
    this.returns = this.behind !== undefined;
  }
  // From where to where it reaches.
  span() {
    const c = this.corners().map((q) => q[0]);
    return [this.x + Math.min(...c), this.x + Math.max(...c)];
  }
  // Whether it and Tab cover something of each other.
  meetsTab(r) {
    const [from, to] = this.span(),
      up = r.fl - r.base + r.m.y - r.y;
    return from < r.m.x + 44 && to > r.m.x - 44 && this.alt < up + 90 && this.alt + this.body()[1] > up - 6;
  }
  // Nearer than Tab, which wants to go past behind it. What stands in front of it and covers something of it comes along, and so on: none of them
  // changes places with another one. When that scene is over they go back. false: Tab stands in front of one of them just now.
  getsNearer(r) {
    const at = (a) => (a.back ? 0 : 1000) + r.actors.indexOf(a),
      us = [this];
    for (const a of us) for (const b of keepsakes(r)) if (!us.includes(b) && !b.hand && !b.riding && at(b) > at(a) && a.covers2(r, b)) us.push(b);
    if (us.some((a) => a.back && a.meetsTab(r))) return false;
    for (const [, a] of us.map((q) => [at(q), q]).sort((p, q) => p[0] - q[0])) {
      if (a.behind === undefined) a.behind = a.back;
      a.back = false;
      a.comesForward(r);
      a.lentTo = running();
    }
    return true;
  }
  // It was in front of everything while somebody had it. It goes behind Tab again only when nobody can see that: not while
  // one covers the other. And what covers something of it goes with it.
  goesBack(r) {
    const us = [this];
    for (const a of us) for (const b of keepsakes(r)) if (!us.includes(b) && !b.back && a.covers2(r, b)) us.push(b);
    if (us.some((a) => !a.mayGoBack() || a.hand || a.riding || a.loose || a.meetsTab(r))) return;
    // Nor while somebody else is in front of it, or it in front of them.
    const spans = us.map((a) => a.span());
    for (const a of r.actors) {
      if (a.back || us.includes(a)) continue;
      const [l, , e] = a.size(r);
      if (spans.some(([from, to]) => a.x + e * 0.6 > from && a.x - l * 0.6 < to)) return;
    }
    for (const a of us) {
      a.back = a.behind;
      a.returns = false;
      a.lentTo = undefined;
    }
  }
  // Nobody needs it in front any more.
  mayGoBack() {
    return this.behind !== undefined && (this.returns || (this.lentTo !== undefined && this.lentTo !== running()));
  }
  // Whether Tab has to do something about it.
  get broken() {
    return !!this.fell;
  }
  tosses(u = 0, w = 0, roll = 0) {
    this.tips = 0;
    this.hand = null;
    Object.assign(this, { loose: true, down: false, su: u, sw: w, roll });
    delete this.goal.x;
    this.busy = 0.3;
    this.r.run();
  }
  // Somebody helps it up.
  rights() {
    if (!this.fell) return;
    this.fell = 0;
    this.tosses();
    this.down = true;
    this.rotV = 0;
  }
  // Something has run into it. d: from which side it comes. v: how fast. What it needs to fall over depends on what it is.
  struck(d, v) {
    if (v < 230) {
      this.nudge(d * v * 0.12);
      return false;
    }
    // Whatever lies there already only slides on.
    if (this.fell) {
      this.tosses(d * clamp(v * 0.3, 50, 300), 50);
      return true;
    }
    const roll = this.flat ? d * v * 0.12 : d * clamp(v * 0.32, 90, 420);
    this.tosses(d * clamp(v * 0.42, 60, 460), clamp(70 + v * 0.14, 90, 300), roll);
    return true;
  }
  // Touched, and nothing more.
  poked(d) {
    this.nudge(20 * d);
  }
  step(dt, r) {
    super.step(dt, r);
    this.busy -= dt;
    for (const n in this.goal) {
      const d = this.goal[n] - this[n];
      if (Math.abs(d) < (n === "x" ? 0.2 : 0.002)) this[n] = this.goal[n];
      else {
        this[n] = nears(this[n], this.goal[n], this.speed[n] || 2.2, dt);
        this.busy = 0.2;
      }
    }
    springs(this, "sway", 0, 46, 5, dt);
    if (Math.abs(this.sway) > 0.12 || Math.abs(this.swayV) > 0.8) this.busy = Math.max(this.busy, 0.1);
    if (dt > 0) {
      if (this.on && !this.hand && !this.riding && !this.folds) goesAlong(r, this);
      if (this.hand) this.carried(dt, r);
      else if (this.riding) this.isTaken(dt, r);
      else if (this.loose) this.tumbles(dt, r);
    }
    if (this.lives && this.lives(dt, r)) this.busy = 0.2;
    if (this.folds) foldsUp(this, dt, r);
    if (this.alt !== this.footing() || this.riding) this.busy = 0.2;
    this.y = r.base + this.alt + this.lifted();
  }
}

// ---- the vase, which is in plots.js ----

// thing: the vase. until: when the petals begin to fall. pressed: whether there is a flower between the pages of a book.
const shelf = { thing: null, until: 0, pressed: false };
const vaseOf = (r) => (shelf.thing && !shelf.thing.gone && r.actors.includes(shelf.thing) ? shelf.thing : null);
const isOver = (r) => {
  const a = vaseOf(r);
  return a && (a.petals < 3 || a.flower < 0.5) && !r.win && canGetAt(r, a);
};

// ---- the flower pot ----

const PETAL = ["#ffb3d1", "#ff8fb8"];
// grown: how far it is, from the seed, 0, to the open flower, 1.
function paintPot(g, a) {
  const up = a.grown,
    s = a.sway,
    h = 4 + 38 * ease(clamp(up / 0.8, 0, 1)),
    X = (q) => s * q * q,
    leaf = (q, side, size) => {
      const k = clamp((up - q * 0.62) / 0.2, 0, 1) * size;
      if (k < 0.03) return;
      const y = -21 - h * q,
        x = X(q);
      g.save();
      g.move(x, y);
      g.turn(side * (8 - 20 * k) + s * q * 1.6 + (1 - a.wet) * side * 9 * a.dry, 0, 0);
      g.size(side * k, k);
      // Folded once, like everything here.
      g.path("M0 0Q5 -11 18 -9Q15 1 0 0Z", "#8fdc98", "#58ad68", 1.2, 1);
      g.path("M0 0Q8 -5 18 -9Q15 1 0 0Z", "#6cc67b", "", 0, 1);
      g.restore();
    };
  g.size(1.22, 1.22);
  if (up > 0.01) {
    g.path(`M0 -20Q${f1(X(0.5) * 0.6)} ${f1(-20 - h * 0.55)} ${f1(X(1))} ${f1(-20 - h)}`, "", "#5fb56e", 1.6 + 1.8 * clamp(up * 2, 0, 1), 1);
    leaf(0.06, -1, 0.62);
    leaf(0.1, 1, 0.6);
    leaf(0.4, -1, 0.9);
    leaf(0.62, 1, 0.8);
    const bud = clamp((up - 0.5) / 0.2, 0, 1),
      k = clamp((up - 0.76) / 0.24, 0, 1);
    if (bud > 0.02 && !a.picked) {
      g.save();
      g.move(X(1), -20 - h);
      g.turn(s * 1.8, 0, 0);
      g.size(0.95, 0.95);
      if (k > 0.01)
        for (let i = 0; i < 6; i++) {
          g.save();
          g.turn(i * 60 + (1 - k) * 60, 0, 0);
          g.path(`M0 0L${f1(-6 * k)} -9L0 ${f1(-8 - 8 * k)}L${f1(6 * k)} -9Z`, PETAL[i % 2], "#e8699a", 1, 1);
          g.restore();
        }
      if (k < 1) {
        const b = bud * (1 - k * 0.6);
        g.path(`M0 ${f1(3 * b)}Q${f1(-7 * b)} ${f1(-4 * b)} 0 ${f1(-15 * b)}Q${f1(7 * b)} ${f1(-4 * b)} 0 ${f1(3 * b)}Z`, PETAL[1], "#e8699a", 1, 1 - k);
        g.path(`M${f1(-5.4 * b)} ${f1(-3 * b)}Q0 ${f1(6 * b)} ${f1(5.4 * b)} ${f1(-3 * b)}Q0 ${f1(-1 * b)} ${f1(-5.4 * b)} ${f1(-3 * b)}Z`, "#6cc67b", "#58ad68", 0.8, 1 - k);
      }
      if (k > 0.3) g.oval(0, 0, 4.4 * k, 4.4 * k, "#ffd84d", "#f0b91f", 1, 1);
      g.restore();
    }
  }
  // Earth, and the pot in front of it.
  g.path("M-14 -20Q-8 -24.6 0 -25Q8 -24.6 14 -20L12 -16H-12Z", tone("#a37d5e", "#6d4c3a", a.wet), tone("#7f5c43", "#553a2b", a.wet), 1, a.soil);
  g.path("M-13.4 -17L-10 -1.6Q-9.6 0 -8 0H8Q9.6 0 10 -1.6L13.4 -17Z", "#ee9a72", "#c96f49", 1.5, 1);
  g.path("M-16 -21.4H16V-15.4Q16 -14 14.6 -14H-14.6Q-16 -14 -16 -15.4Z", "#f7ad88", "#c96f49", 1.5, 1);
  g.path("M-11 -11L-9.6 -4.4", "", "#ffd0b5", 2, 0.9);
}
PROP.can = {
  at: "ear",
  o: [4, 6],
  // Held by its handle. The spout points to the pot.
  p(g, m) {
    g.move(4, 8);
    g.turn(m.ma, 0, 0);
    g.path("M12 9L27 -4", "", "#5f7fe0", 6, 1);
    g.path("M12 9L27 -4", "", "#8fb0ff", 3.4, 1);
    g.path("M23.4 -8.6L31 -1.4", "", "#5f7fe0", 5.4, 1);
    g.path("M23.4 -8.6L31 -1.4", "", "#b9ccff", 2.8, 1);
    g.path("M-9 2Q-22 -4 -14 14", "", "#5f7fe0", 3.4, 1);
    g.path("M-10 -1H13L15 16Q15 18 13 18H-10Q-12 18 -12 16Z", "#8fb0ff", "#5f7fe0", 1.6, 1);
    g.path("M-7 4V13", "", "#d5e1ff", 2.4, 0.9);
  },
};
// The pot is on its right. That is where its free corner is.
const AWAY = 60;
// So far from the side of the screen it has room for everything that it does, and need not be painted further inwards.
const ELBOW = 92;
function bends(r, more) {
  r.to(Object.assign({ b: 11, gx: 7, gy: 4, ear: 1 }, more), 0.6);
}
// Water, from the spout into the pot.
function* pours(r, a, ms) {
  r.m.ma = -12;
  r.setProp("can");
  r.to({ ear: 1, ex: -4, ey: -4, gx: 6, gy: -2 });
  yield r.w8(520);
  // The spout has to be above the pot.
  r.to({ b: 3, ex: a.x - r.m.x - 76, ey: 4, gy: 4, oL: 0.9, oR: 0.9 }, 0.6);
  yield r.tw("ma", 34, 620);
  a.wants({ wet: 1 });
  for (let t = 0; t < ms; t += 55) {
    const [x, y] = r.propAt || [98, 28],
      q = (r.m.ma * Math.PI) / 180;
    for (const d of [-2, 2])
      r.fx("drop", { x: x + 4 + 28 * Math.cos(q) - -3 * Math.sin(q) + d, y: y + 8 + 28 * Math.sin(q) - 3 * Math.cos(q), vx: rnd(4, 16), vy: rnd(10, 40), g: 620, s: 0.52, life: 0.7, into: [a.x, 17, a.y + 26] });
    if (t % 330 === 0) {
      a.nudge(rnd(-9, 9));
      r.kick({ b: rnd(-7, 7) });
    }
    yield r.w8(55);
  }
  yield r.tw("ma", -12, 380);
  r.to({ b: 2, ex: 0, ey: 0, gy: 2, oL: 1, oR: 1 }, 0.6);
  yield r.w8(320);
  r.to({ pr: 0 });
  yield r.w8(260);
}
// Out from behind it, or back there. It turns its back meanwhile and is busy with something.
// Busy with something in front of it, seen from behind: first the one shoulder, then the other one.
function works2(r, i) {
  const s = i % 2;
  r.to({ ax: s ? 5 : -2, ay: s ? 9 : -3, ex: s ? 2 : -5, ey: s ? -3 : 9, sy: s ? 0.96 : 0.93 }, 1.3);
}
function* rummages(r, n = 4) {
  r.to({ gx: 4, oL: 0.85, oR: 0.85 });
  yield r.w8(200);
  yield turn(r, 1, 340);
  for (let i = 0; i < n; i++) {
    works2(r, i);
    if (i % 2) S.fold();
    yield r.w8(210);
  }
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1 });
}
function* turnsBack(r) {
  yield turn(r, 2, 360);
  r.m.turn = 0;
}
class Pot extends Keepsake {
  constructor(r, x) {
    super(r, x, [42, 8, 42, 104], paintPot, { grown: 0, wet: 0, dry: 1, soil: 0, picked: false });
  }
  body() {
    return [19, (22 + (this.grown > 0.01 ? 4 + 40 * ease(clamp(this.grown / 0.8, 0, 1)) : 0)) * 1.22];
  }
  poked(d) {
    this.nudge(26 * d);
    if (this.grown > 0.98 && !this.picked) this.r.fx("twinkle", off(this.r, this, rnd(-10, 14), 78, { vy: 0, s: 0.8, life: 0.8 }));
  }
  // Clay does not break that easily, but it does not stand like a rock either.
  lands(v) {
    if (v > 640) this.roll = (Math.sign(this.su) || pick([-1, 1])) * 260;
  }
  spilt() {
    if (this.soil > 0.5) this.r.burst("bit", 9, () => off(this.r, this, 26 * this.fell + rnd(-8, 8), 12, { vx: rnd(20, 150) * this.fell, vy: rnd(-130, -20), g: 520, vr: rnd(-200, 200), col: pick(["#7a5641", "#8f6a50"]), s: rnd(0.7, 1.3), life: 0.6 }));
    this.wants({ wet: 0 });
    mishap(this);
  }
}
const GARDEN = {
  begin: (r, x) => new Pot(r, x - AWAY),
  ripe: [0, 0.32, 0.55, 0.75, 1, 1],
  // How long until the next time, in minutes.
  waits: [2, 6],
  steps: [
    // Something is to become of this.
    function* (r, a) {
      if (a.soil < 0.5) {
        a.wants({ x: a.place });
        yield r.w8(500);
        yield* turnsBack(r);
        r.to({ gx: 7, gy: 5, ear: 1, oL: 1.1, oR: 1.1 });
        yield r.w8(450);
        // Earth.
        bends(r, { ex: 6, ey: 22 });
        r.burst("bit", 9, () => ({ x: a.x - r.m.x + 60 + rnd(-9, 9), y: 58 + rnd(-6, 6), vx: rnd(-8, 8), vy: 20, g: 420, vr: rnd(-200, 200), col: pick(["#7a5641", "#8f6a50"]), s: rnd(0.7, 1.2), life: 0.32 }));
        a.wants({ soil: 1 });
        yield r.w8(520);
      } else yield* turnsBack(r);
      // A seed. Such a small thing.
      r.to({ b: 3, ex: 4, ey: 4, gx: 6, gy: -4, oL: 1.15, oR: 1.15 }, 0.6);
      const seed = put(r, r.m.x + 40, r.fl + 88, [6, 6, 6, 6], (g) => solid(g, "M0 -5Q4.4 0 0 4.4Q-4.4 0 0 -5Z", "#c99a5c", 1, 0.8), { soft: true });
      yield r.w8(900);
      r.to({ gy: 2, b: 7 }, 0.6);
      yield r.w8(250);
      yield arc(r, seed, a.x, a.y + 25, 14, 420, inn);
      seed.gone = true;
      r.kick({ ear: 4 });
      yield r.w8(300);
      // Covers it up, and pats that down.
      for (let i = 0; i < 4; i++) {
        bends(r, { ex: i % 2 ? 2 : 10, ey: 50, b: 15, sy: 0.95 });
        yield r.w8(210);
        S.pat();
        r.fx("bit", { x: a.x - r.m.x + 60 + rnd(-8, 8), y: 88, vx: rnd(-40, 40), vy: -60, g: 420, col: "#7a5641", s: 0.7, life: 0.4 });
        r.to({ ey: 36 });
        yield r.w8(190);
      }
      r.to({ ex: 0, ey: 0, b: 4, sy: 1, gy: 5 }, 0.6);
      yield r.w8(700);
      yield* pours(r, a, 1300);
      // And now?
      bends(r, { b: 15, gy: 6, oL: 1.25, oR: 1.25, sy: 0.97 });
      yield r.w8(1300);
      r.blink();
      yield r.w8(900);
      r.to({ b: 3, gx: 4, oL: 0.8, oR: 0.8, ear: 0.2 }, 0.5);
      yield r.w8(700);
      // It takes as long as it takes.
      r.to({ sy: 1.05, oL: 0, oR: 0, c: 0.5 }, 0.35);
      yield r.w8(650);
      r.to({ sy: 0.96, c: -0.7 }, 0.35);
      yield r.w8(700);
    },
    // There is something green.
    function* (r, a) {
      bends(r, { gy: 5 });
      yield r.w8(500);
      startled(r, { gx: 8, gy: 5, b: 4 });
      yield r.w8(520);
      bends(r, { b: 17, gy: 6, oL: 1.35, oR: 1.35, sy: 0.96, ear: 0.7 });
      yield r.w8(900);
      // With the tip of its corner, very carefully.
      r.to({ ex: 14, ey: 38 }, 0.5);
      yield r.w8(520);
      a.nudge(-26);
      r.to({ ex: 8, ey: 30, oL: 1.2, oR: 1.2 });
      yield r.w8(900);
      glad(r, { ex: 0, ey: 0, b: 2, ear: 1.1, gx: 4 });
      yield* hops(r, 2, 130);
      yield r.w8(250);
      r.to({ oL: 1, oR: 1 });
      yield* pours(r, a, 1100);
      r.to({ gx: 6, gy: 3, b: 4, oL: 0.9, oR: 0.9 }, 0.5);
      yield r.w8(1200);
    },
    // Somebody has said that they grow better with music.
    function* (r, a) {
      bends(r, { b: 8 });
      yield r.w8(700);
      yield* pours(r, a, 800);
      r.to({ ear: 0.7, oL: 0.15, oR: 0.15, c: -0.8, gx: 3, gy: 0 });
      yield r.w8(350);
      for (let i = 0; i < 14; i++) {
        const s = i % 2 ? 1 : -1;
        r.to({ b: 5 * s, t: -2 * s, sy: i % 2 ? 0.98 : 1.03, ear: s > 0 ? 0.9 : 0.5 }, 0.55);
        a.nudge(17 * s);
        if (i % 3 === 0) r.fx("note", { x: s < 0 ? 22 : 96, y: 36, vx: 8 * s, vy: -26, sway: 5, s: 1, life: 1.5 });
        yield r.w8(620);
      }
      r.to({ oL: 0.9, oR: 0.9, b: 3, t: 0, gx: 7, gy: 3 }, 0.5);
      yield r.w8(1300);
      glad(r, { b: 5 });
      yield r.w8(900);
    },
    // Any moment now. It waits, and waits.
    function* (r, a) {
      bends(r, { b: 13, oL: 1.3, oR: 1.3, gy: 0 });
      yield r.w8(1500);
      r.blink();
      for (const [x, y, b] of [[7, -2, 16], [6, 2, 9], [8, -1, 15]]) {
        r.to({ gx: x, gy: y, b }, 0.4);
        yield r.w8(rnd(1300, 2100));
        if (Math.random() < 0.6) r.blink();
      }
      // Sits down in front of it.
      r.to({ sy: 0.9, lx: -7, rx: 7, b: 4, gx: 6, gy: -1, oL: 0.9, oR: 0.9, ear: 0.3 }, 0.5);
      yield r.w8(2600);
      r.to({ oL: 0.6, oR: 0.6, gy: 2 }, 0.4);
      yield r.w8(1700);
      yield CLIPS.yawn(r);
      r.to({ gx: 5, oL: 0.5, oR: 0.5, sy: 0.92, b: 4 }, 0.4);
      yield r.w8(1200);
      yield* bedtime(r);
    },
    // It has slept through it. That does not matter.
    function* (r, a) {
      r.to({ gx: 6, gy: -2, oL: 0.8, oR: 0.8 });
      yield r.w8(450);
      startled(r, { gx: 8, gy: -3, sy: 1.12, ear: 1.3 });
      yield r.w8(700);
      r.to({ bl: 0.9, b: 7, sy: 1, oL: 1.3, oR: 1.3 }, 0.5);
      for (let i = 0; i < 3; i++) {
        r.fx("twinkle", { x: a.x - r.m.x + 60 + rnd(-22, 22), y: 40 + rnd(-18, 10), vy: 0, s: rnd(0.6, 0.9), life: 0.8 });
        yield r.w8(330);
      }
      yield r.w8(300);
      // How it smells.
      r.to({ b: 17, t: 3, gx: 6, gy: 0, oL: 0, oR: 0, c: -0.6, ear: -0.1 }, 0.5);
      yield r.w8(650);
      for (let i = 0; i < 3; i++) {
        r.to({ sy: 1.03 + i * 0.02, ax: 2, ay: -2 });
        yield r.w8(230);
        r.to({ sy: 1, ax: 0, ay: 0 });
        yield r.w8(190);
      }
      a.nudge(14);
      r.to({ b: -4, t: 0, sy: 1.08, c: -1 }, 0.35);
      yield r.w8(1200);
      r.to({ sy: 0.95, b: 3 }, 0.35);
      yield r.w8(900);
      r.to({ oL: 0.9, oR: 0.9, gx: 7, gy: -1, bl: 0.4, sy: 1 }, 0.5);
      yield r.w8(1900);
    },
    // What does one do with a flower?
    function* (r, a) {
      if (a.picked) {
        // It has the flower already. Something came between.
        yield* putsAway(r, a);
        return;
      }
      bends(r, { b: 8, gy: -1 });
      yield r.w8(900);
      r.to({ ex: 10, ey: 12, b: 13 }, 0.5);
      yield r.w8(520);
      a.nudge(20);
      // It is the same flower that it holds now.
      r.m.pa = 1;
      r.m.mx = a.x - r.m.x - 36 + a.sway * 1.2;
      r.m.my = -38;
      r.m.ma = 0;
      r.setProp("bloom");
      r.v.pr = 0.95;
      a.picked = true;
      S.fold();
      r.tw("mx", 0, 620);
      r.tw("my", -14, 620);
      r.to({ ex: 0, ey: 0, b: 0, ear: 1 }, 0.6);
      yield r.w8(700);
      if (fond() && !wary()) {
        // Oh. Of course.
        r.to({ gx: 0, gy: 0, oL: 1.2, oR: 1.2, b: -5, rx: 8, ry: -16, bl: 0.9 }, 0.6);
        r.tw("mx", -4, 400);
        yield r.tw("ma", 10, 400);
        yield r.w8(500);
        for (let i = 0; i < 2; i++) {
          r.fx("heart", { x: 92, y: 44, vy: -28, sway: 5, s: 0.7 + i * 0.15, life: 1.3 });
          yield r.w8(480);
        }
        glad(r);
        yield r.w8(1200);
      } else {
        r.to({ gx: 6, gy: -2, oL: 0.9, oR: 0.9, b: 7 }, 0.5);
        yield r.w8(1100);
        glad(r, { b: 9 });
        yield r.w8(1300);
      }
      if (vaseOf(r) || !vaseAt(r)) {
        r.to({ rx: 0, ry: 0, b: 0, pr: 0, bl: 0.3 });
        yield r.w8(420);
        yield* putsAway(r, a);
        return;
      }
      r.to({ rx: 0, ry: 0, b: 0, bl: 0.3, gx: 5, gy: 0, oL: 1, oR: 1 });
      r.tw("ma", 0, 300);
      r.tw("mx", 0, 300);
      yield r.w8(420);
      yield* putsAway(r, a);
      yield* shelves(r);
    },
  ],
};
// Behind it, where it came from. k: how small it has to be for that.
function* putsAway(r, a, k = 0.6) {
  yield* rummages(r, 1);
  a.wants({ x: r.m.x, k });
  yield r.w8(900);
  a.gone = true;
  for (let i = 0; i < 3; i++) {
    works2(r, i);
    S.fold();
    yield r.w8(200);
  }
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1 });
  yield* turnsBack(r);
  glad(r, { ear: 0.9 });
  yield r.w8(900);
}

// ---- the house of cards ----

const CARD = 27,
  LEAN = 17.5,
  TALL = CARD * Math.cos((LEAN * Math.PI) / 180), // how high one floor is
  WIDTH = CARD * Math.sin((LEAN * Math.PI) / 180) * 2 + 2;
// Every card: its middle, how it is turned, and in which step it is put there. From below to above.
const HOUSE = (() => {
  const all = [];
  for (let level = 0; level < 3; level++) {
    const n = 3 - level,
      y = level * (TALL + 2.4);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * WIDTH;
      for (const s of [-1, 1]) all.push([x + (s * WIDTH) / 4, y + TALL / 2, s * LEAN, level]);
    }
    for (let i = 0; i < n - 1; i++) all.push([(i - (n - 2) / 2) * WIDTH, y + TALL + 1.2, 90, level]);
  }
  return all;
})();
class House extends Keepsake {
  constructor(r, x) {
    super(r, x, [70, 12, 70, 112], drawHouse, { k: 1, cards: [], flag: 0 });
    this.fallen = false;
    this.aside = 14;
  }
  body() {
    const [w, h] = this.cards.reduce(([a, b], c) => [Math.max(a, Math.abs(c.x) + 8), Math.max(b, c.y + 16)], [10, 10]);
    return [Math.min(w, 90), this.fallen ? 14 : h];
  }
  get flat() {
    return true;
  }
  get broken() {
    return this.fallen;
  }
  // The cards may fly further than the house has ever been wide.
  size() {
    const o = super.size();
    if (this.fallen)
      for (const c of this.cards) {
        o[0] = Math.max(o[0], 24 - c.x);
        o[2] = Math.max(o[2], 30 + c.x);
        o[3] = Math.max(o[3], 28 + c.y);
      }
    return o;
  }
  handle() {
    return this.cards.length ? super.handle() : null;
  }
  // One may carry it. Slowly.
  shaken(v, w) {
    this.sway += (clamp(-v * 0.055, -24, 24) - this.sway) * 0.16;
    this.swayV = 0;
    if (Math.abs(v) > 430 || w < -620 || w > 780) this.crashes(Math.sign(v) || 1, v * 0.7, w * 0.5);
  }
  lands(v) {
    if (v > 290) this.crashes(Math.sign(this.su) || pick([-1, 1]), this.su * 0.5, 0);
  }
  tosses(u = 0, w = 0) {
    if (Math.hypot(u, w) > 420) this.crashes(Math.sign(u) || 1, u * 0.8, w * 0.8);
    else super.tosses(u, w);
  }
  struck(d, v) {
    if (v < 110) {
      this.nudge(d * v * 0.3);
      return false;
    }
    this.crashes(d, d * v * 0.32, v * 0.12);
    return true;
  }
  // Once is a joke, and three times is a house that has been there.
  poked(d) {
    this.pokes = (this.pokes || []).filter((t) => Clock.now - t < 2600).concat(Clock.now);
    this.nudge((30 + 14 * this.pokes.length) * d);
    if (this.pokes.length > 2) this.crashes(d, 40 * d, 20);
  }
  crashes(d, u, w) {
    if (this.fallen || !this.cards.length) return;
    // From where it is, however high that is.
    const up = this.alt;
    for (const c of this.cards) {
      c.held = false;
      c.p = 1;
      c.y += up;
    }
    this.alt = 0;
    this.on = this.hand = null;
    this.loose = false;
    this.rot = 0;
    this.falls(d, u, w);
    if (this.pole) this.pole.y += up;
    this.settles();
    S.fold();
    mishap(this);
  }
  // A card comes out of its corner, and stays in it until it is let go.
  takes() {
    const [x, y, a] = HOUSE[this.cards.length],
      a0 = a + (a > 45 ? -30 : 24);
    this.cards.push({ x: 0, y: 0, a: a0, a0, to: [x, y, a], p: 0, held: true, k: 0 });
    this.follows();
    this.still = false;
    this.r.run();
  }
  follows() {
    const r = this.r,
      [x, y] = r.tip || [r.m.x + 38, r.fl + 60];
    for (const c of this.cards)
      if (c.held) {
        c.x = c.x0 = x + 3 - this.x;
        c.y = c.y0 = y + 6 - this.y;
      }
  }
  places() {
    for (const c of this.cards) c.held = false;
    this.busy = 0.3;
    this.r.run();
  }
  falls(d = 1, u = 0, w = 0) {
    if (this.fallen || !this.cards.length) return;
    this.fallen = true;
    this.cards.forEach((c, i) => {
      c.loose = -0.02 - (HOUSE.length - i) * 0.012 + rnd(0, 0.03);
      c.vx = d * rnd(10, 60) + c.x * rnd(0.4, 1.6) + u * rnd(0.4, 1.3);
      c.vy = rnd(-10, 50) + w * rnd(0.3, 1.2) + Math.abs(u) * rnd(0, 0.5);
      c.va = rnd(-260, 260);
      c.low = 1.4 + rnd(0, 1) + (i % 4) * 0.9;
    });
    // The flag has been on the very top.
    if (this.flag > 0.3) this.pole = { x: 3.5, y: 3 * TALL + 3, a: 0, vx: d * rnd(20, 50) + u * rnd(0.5, 0.9), vy: rnd(40, 90) + w * 0.6, va: d * rnd(120, 260) };
    this.flag = this.goal.flag = 0;
    this.still = false;
    this.r.run();
  }
  // They slide to it, one after the other.
  gathers(x) {
    this.cards.forEach((c, i) => Object.assign(c, { home: x - this.x, delay: i * 0.035 }));
    if (this.pole) this.pole.home = x - this.x;
    this.still = false;
    this.r.run();
  }
  lives(dt) {
    let busy = false;
    this.follows();
    for (const c of this.cards) {
      if (c.k < 1) c.k = Math.min(1, c.k + dt * 6);
      if (c.held) {
        busy = true;
        // It was called away: then this one goes to its place by itself.
        if (this.r.tok !== this.tok) c.held = false;
      } else if (c.p < 1) {
        busy = true;
        c.p = Math.min(1, c.p + dt / 0.42);
        const q = ease(c.p);
        c.x = mix(c.x0, c.to[0], q);
        c.y = mix(c.y0, c.to[1], q) + Math.sin(q * Math.PI) * 5;
        c.a = mix(c.a0, c.to[2], q);
        if (c.p === 1) {
          this.swayV += rnd(-7, 7);
          S.step(this.cards.length % 2);
        }
      } else if (c.home !== undefined) {
        busy = true;
        if ((c.delay -= dt) < 0) {
          c.x = nears(c.x, c.home, 7, dt);
          c.y = nears(c.y, 2, 9, dt);
          if (Math.abs(c.x - c.home) < 3) c.out = true;
        }
      } else if (c.loose !== undefined && !c.lies) {
        busy = true;
        c.loose += dt;
        if (c.loose < 0) continue;
        c.vy -= 900 * dt;
        // A card is light, and wide: the air holds it up while it lies flat.
        const flat = Math.abs(Math.sin((c.a * Math.PI) / 180));
        c.vy *= 1 - Math.min(1, dt * 5 * flat);
        c.vx *= 1 - Math.min(1, dt * 1.4);
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        const half = (CARD / 2) * Math.abs(Math.cos((c.a * Math.PI) / 180));
        if (c.y < c.low + half) {
          // It tips over on its edge and comes to lie.
          c.y = c.low + half;
          c.vy = Math.max(0, -c.vy * 0.18);
          c.vx *= 1 - Math.min(1, dt * 7);
          const to = 90 + 180 * Math.round((c.a - 90) / 180);
          c.va += ((to - c.a) * 90 - c.va * 11) * dt;
          if (Math.abs(to - c.a) < 1 && Math.abs(c.va) < 8 && Math.abs(c.vx) < 3) {
            c.a = to;
            c.y = c.low;
            c.lies = true;
          }
        }
      }
    }
    this.cards = this.cards.filter((c) => !c.out);
    const p = this.pole;
    if (p && p.home !== undefined) {
      busy = true;
      p.x = nears(p.x, p.home, 7, dt);
      if (Math.abs(p.x - p.home) < 3) this.pole = null;
    } else if (p && !p.lies) {
      // Lightly, and over its own pole.
      busy = true;
      p.vy -= 640 * dt;
      p.vx *= 1 - Math.min(1, dt * 1.6);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a = p.y > 4 ? p.a + p.va * dt : nears(p.a, 88 * Math.sign(p.va), 9, dt);
      if (p.y < 1.5) {
        p.y = 1.5;
        p.vy = Math.max(0, -p.vy * 0.2);
        p.vx *= 1 - Math.min(1, dt * 7);
        if (Math.abs(Math.abs(p.a) - 88) < 0.5 && Math.abs(p.vx) < 2) p.lies = true;
      }
    }
    return busy;
  }
}
function paintFlag(g, sway) {
  g.path("M0 0V-20", "", "#6b7390", 1.9, 1);
  g.path(`M0 -20Q7 ${f1(-23 + sway * 0.2)} 14 -16Q7 -14 0 -11Z`, "#ff6b7f", "#d94c63", 1.2, 1);
}
function drawHouse(g, a) {
  const D = [7, -4.2];
  // The higher, the more it sways. What lies does not.
  const at = (x, y) => (a.fallen ? [x, -y] : [x + a.sway * Math.pow(y / 80, 1.6), -y]);
  const order = a.cards.map((c) => c).sort((p, q) => (p.a % 180) - (q.a % 180));
  for (const c of order) {
    const q = (c.a * Math.PI) / 180,
      u = (Math.sin(q) * CARD * ease(c.k)) / 2,
      w = (Math.cos(q) * CARD * ease(c.k)) / 2,
      // The one on the left leans to the right, with its upper end in the middle.
      [x1, y1] = at(c.x + u, c.y - w),
      [x2, y2] = at(c.x - u, c.y + w),
      face = Math.abs(Math.sin(q)) > 0.8 ? WH : u > 0 ? SH : WH;
    g.path(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}L${f1(x2 + D[0])} ${f1(y2 + D[1])}L${f1(x1 + D[0])} ${f1(y1 + D[1])}Z`, face, BLUE, 1.5, 1);
    if (face === WH) g.path(`M${f1(mix(x1, x2, 0.42) + 2.6)} ${f1(mix(y1, y2, 0.42) - 1.5)}L${f1(mix(x1, x2, 0.58) + 4.4)} ${f1(mix(y1, y2, 0.58) - 2.7)}`, "", "#ff8fa8", 2, 0.9);
  }
  if (a.flag > 0.02) {
    const [x, y] = at(3.5, 3 * TALL + 5);
    g.save();
    g.move(x, y + 3);
    g.turn(a.sway * 1.6, 0, 0);
    g.size(a.flag, a.flag);
    paintFlag(g, a.sway);
    g.restore();
  }
  if (a.pole) {
    g.save();
    g.move(a.pole.x, -a.pole.y);
    g.turn(a.pole.a, 0, 0);
    paintFlag(g, 0);
    g.restore();
  }
}
// One card after the other out of its corner, slower and slower the higher it gets.
function* builds(r, a, level) {
  const last = HOUSE.filter((c) => c[3] <= level).length;
  while (a.cards.length < last && !a.fallen) {
    const [x, y, q] = HOUSE[a.cards.length],
      dx = clamp(a.x + x - r.m.x - 40, -6, 30),
      high = clamp(y / 80, 0, 1);
    // Gets one.
    r.to({ ex: -6, ey: 6, b: 0, gx: 3, gy: 1, sy: 1, oL: 1, oR: 1 }, 0.8);
    yield r.w8(170 + 40 * level);
    a.tok = r.tok;
    a.takes();
    yield r.w8(200 + 40 * level);
    r.to({ ex: clamp(dx - 8, -10, 14), ey: mix(42, 0, high), b: mix(14, 7, high), sy: mix(0.95, 1.06, high), gx: 7, gy: mix(5, -4, high), oL: 0.75, oR: 1.1, ear: 1 }, 0.7);
    yield r.w8(270 + 110 * level);
    a.places();
    yield r.w8(450);
    if (q > 45 || level > 1) {
      // Do not breathe.
      r.to({ oL: 1.25, oR: 1.25, ex: 0, ey: -2, b: mix(8, 3, high) }, 0.6);
      yield r.w8(330 + 200 * level);
    }
  }
  r.to({ ex: 0, ey: 0, b: 2, sy: 1, oL: 1, oR: 1 }, 0.6);
  yield r.w8(400);
}
const TOWER = {
  box: [70, 12, 70, 112],
  begin: (r, x) => new House(r, x + 14),
  waits: [2, 5],
  steps: [
    function* (r, a) {
      yield* turnsBack(r);
      r.to({ gx: 7, gy: 5, ear: 1 });
      yield r.w8(500);
      yield* builds(r, a, 0);
      r.to({ gx: 7, gy: 3, oL: 0.8, oR: 0.8 }, 0.5);
      yield r.w8(1000);
      yield* nods(r, 2);
    },
    function* (r, a) {
      bends(r, { b: 6, gy: 1 });
      yield r.w8(800);
      yield* builds(r, a, 1);
      // From a little further away. Is that straight?
      r.to({ t: -6, b: -6, gx: 7, gy: 0, oL: 0.7, oR: 1.15 }, 0.5);
      yield r.w8(1100);
      r.to({ t: 4, b: 2, oL: 1.15, oR: 0.7 }, 0.5);
      yield r.w8(1000);
      glad(r, { t: 0, b: 0 });
      yield r.w8(800);
    },
    // The last two. Nobody moves.
    function* (r, a, t) {
      bends(r, { b: 5, gy: -2, oL: 1.15, oR: 1.15 });
      yield r.w8(900);
      yield* builds(r, a, 2);
      if (!t.failed && Math.random() < (NATURES[nature.name] ? nat("falls") : 0.45)) {
        t.failed = true;
        // Its corner itches. Not now. Not now!
        r.to({ oL: 0.6, oR: 0.4, sy: 1.04, ax: 2, ay: -4, gx: 0, gy: -2 }, 0.7);
        yield r.w8(420);
        for (let i = 0; i < 3; i++) {
          r.to({ sy: 1.06 + i * 0.03, b: -3 - i * 2, oL: 0.4, oR: 0.4 }, 0.8);
          yield r.w8(260);
          r.to({ sy: 1.03 + i * 0.03 });
          yield r.w8(140);
        }
        r.to({ oL: 1.4, oR: 1.4, b: 0, sy: 1.02, ax: 0, ay: 0, gx: 4 });
        yield r.w8(700);
        r.squeeze = true;
        r.to({ sy: 0.78, b: 17, ear: -0.8 }, 1.4);
        r.burst("gust", 3, (i) => ({ x: 100, y: 78 + i * 9, vx: 190, vy: 0, drag: 2, s: 0.8, life: 0.45 }));
        yield r.w8(90);
        a.nudge(60);
        a.falls(1);
        S.fold();
        yield r.w8(420);
        r.squeeze = false;
        r.to({ sy: 1.04, b: 2, oL: 1.6, oR: 1.6, gx: 7, gy: 3, ear: 0.6 });
        yield r.w8(1300);
        // Oh no.
        r.to({ sy: 0.88, oL: 0.8, oR: 0.8, brow: -1, ear: -0.9, gy: 5, b: 5 }, 0.35);
        yield r.w8(1700);
        r.blink();
        yield r.w8(700);
        r.to({ sy: 1.05, brow: 0, oL: 0, oR: 0, c: 0.4 }, 0.4);
        yield r.w8(650);
        // Once more, then. All of them come back here.
        r.to({ sy: 0.96, oL: 1, oR: 1, brow: 0.5, ear: 0.6, gy: 4 }, 0.5);
        yield r.w8(400);
        a.gathers(r.m.x);
        for (let i = 0; i < 5; i++) {
          r.to({ rx: i % 2 ? 9 : 0, b: i % 2 ? 9 : 4 });
          yield r.w8(210);
        }
        r.to({ rx: 0, b: 0, brow: 0 });
        yield r.w8(400);
        a.gone = true;
        return "again";
      }
      a.wants({ flag: 1 });
      r.to({ ex: 10, ey: -14, sy: 1.1, gx: 7, gy: -6 }, 0.6);
      yield r.w8(700);
      r.to({ ex: 0, ey: 0, oL: 1.4, oR: 1.4, sy: 1 }, 0.6);
      yield r.w8(900);
      // It stands. It really stands.
      glad(r, { ear: 1.1, bl: 0.5 });
      r.to({ sy: 1.09, b: -3 }, 0.5);
      yield r.w8(1400);
      return "";
    },
    // Everybody has seen it by now. And then there is that wish that everybody knows.
    function* (r, a) {
      bends(r, { b: 3, gy: -2, oL: 0.9, oR: 0.9 });
      yield r.w8(1200);
      yield* looksAround(r, 420);
      r.to({ gx: 7, gy: 0, oL: 0.7, oR: 0.7, c: -0.6, ear: 0.6 });
      yield r.w8(600);
      // Takes a deep breath.
      r.to({ sy: 1.16, b: -7, oL: 1.1, oR: 1.1, ear: 1.1 }, 0.4);
      yield r.w8(850);
      r.to({ sy: 0.88, b: 13, oL: 0, oR: 0, c: 0 }, 1.1);
      for (let i = 0; i < 5; i++) {
        r.fx("gust", { x: 104, y: 72 + rnd(-12, 12), vx: 210, vy: 0, drag: 2, s: 0.8, life: 0.45 });
        if (i === 1) {
          a.nudge(55);
          a.falls(1);
          S.fold();
        }
        yield r.w8(85);
      }
      r.to({ sy: 1.03, b: 2, oL: 1.35, oR: 1.35, gx: 7, gy: 4 });
      yield r.w8(900);
      glad(r, { bl: 0.6 });
      for (let i = 0; i < 6; i++) {
        r.to({ sy: i % 2 ? 1.06 : 0.95, b: i % 2 ? 3 : -3 }, 0.9);
        yield r.w8(135);
      }
      r.to({ b: 0, sy: 1, oL: 1, oR: 1, bl: 0 });
      yield r.w8(500);
      a.gathers(r.m.x);
      for (let i = 0; i < 5; i++) {
        r.to({ rx: i % 2 ? 9 : 0, b: i % 2 ? 9 : 4 });
        yield r.w8(210);
      }
      r.to({ rx: 0, b: 0 });
      yield r.w8(500);
      a.gone = true;
      glad(r);
      yield r.w8(700);
    },
  ],
};

// ---- the novel ----

// Closed, with a ribbon where it has stopped. page: how far it is.
function drawNovel(g, a) {
  const thick = 8;
  g.path(`M-19 ${-thick}H17Q20 ${-thick / 2} 17 0H-19Z`, "#fff6d8", "#c99a12", 1.2, 1);
  g.path(`M-17 ${-thick / 2}H16`, "", "#e3cf97", 1, 0.9);
  g.path(`M-21 ${-thick - 1.4}H19M-21 0H19M-20.6 ${-thick - 1.4}Q-24.4 ${-thick / 2} -20.6 0`, "", "#c99a12", 4.6, 1);
  g.path(`M-21 ${-thick - 1.4}H19M-21 0H19M-20.6 ${-thick - 1.4}Q-24.4 ${-thick / 2} -20.6 0`, "", "#ffd84d", 3, 1);
  if (a.page > 0.02 && a.flower) {
    // It has something better than a ribbon now.
    const y = mix(-1.6, -thick + 1.2, a.page);
    g.path(`M15 ${f1(y)}L23 ${f1(y - 1.5)}`, "", "#9aa06a", 1.8, 1);
    g.save();
    g.move(25, y - 2);
    g.size(0.36, 0.3);
    drawBloom(g, 6, 0.6);
    g.restore();
  } else if (a.page > 0.02) {
    const y = mix(-1.6, -thick + 1.2, a.page);
    g.path(`M17 ${f1(y)}Q25 ${f1(y + 0.4)} 25.4 ${f1(Math.min(0, y + 5))}`, "", "#e5405e", 2.4, 1);
  }
}
// Reads for a while. o: how it looks, and how fast.
function* readsOn(r, lines, o = {}) {
  for (let i = 0; i < lines; i++) {
    r.to(Object.assign({ gx: -6, gy: 4 + (i % 3), b: -2 }, o.face));
    yield r.w8(150);
    r.to({ gx: 6, b: 2 }, o.fast ? 0.8 : 0.35);
    yield r.w8(o.fast ? rnd(420, 620) : rnd(1500, 3200));
    if (Math.random() < 0.35) r.blink();
    if (i % 3 === 2) {
      r.kick({ rx: 70, ry: -60 });
      S.step(1);
      yield r.w8(200);
    }
  }
}
function* takesBook(r, a) {
  r.to({ gx: 7, gy: 6, b: 8, rx: 7 }, 0.6);
  yield r.w8(380);
  a.wants({ x: r.m.x + 6, k: 0.5 });
  r.to({ b: 2, rx: 0 }, 0.6);
  yield r.w8(330);
  r.setProp("book");
  yield r.w8(160);
  a.wants({ k: 0.02 });
  yield r.w8(330);
}
function* laysBook(r, a, page) {
  r.to({ pr: 0, gx: 7, gy: 6 });
  a.x = r.m.x + 6;
  a.wants({ k: 1, x: a.place, page });
  r.to({ b: 7, rx: 7 }, 0.6);
  yield r.w8(520);
  S.pat();
  r.to({ b: 0, rx: 0 }, 0.6);
  yield r.w8(400);
}
// Something was between the pages. It knows that flower.
function* fallsOut(r) {
  const f = put(r, r.m.x + 6, r.base + 16, [16, 16, 16, 16], (g) => {
    g.path("M0 1L-1 13", "", "#9aa06a", 2, 1);
    g.size(0.7, 0.7);
    drawBloom(g, 6, 0.6);
  }, { soft: true });
  yield r.fn("leaf", 1300, (p) => {
    f.x = r.m.x + 6 + 40 * p + 7 * Math.sin(p * 9);
    f.y = r.base + mix(20, 5, p) + 15 * Math.sin(p * Math.PI);
    f.rot = 26 * Math.sin(p * 9) + 78 * p;
    r.to({ gx: mix(1, 8, p), gy: 4 + 2 * p });
  }, lin);
  startled(r, { gx: 8, gy: 6 });
  yield r.w8(700);
  r.to({ oL: 1, oR: 1, b: 11, ex: 6, ey: 52, ear: 1 }, 0.7);
  yield r.w8(380);
  // Up to its nose. There is still a little of it.
  const x = f.x,
    y = f.y,
    q = f.rot;
  r.to({ b: 2, ex: 0, ey: 14 }, 0.5);
  yield r.fn("lifts", 620, (p) => {
    f.x = mix(x, r.m.x + 31, p);
    f.y = mix(y, r.base + 44, p);
    f.rot = mix(q, -8, p);
  }, ease);
  r.to({ b: 7, gx: 6, gy: 1, oL: 0, oR: 0, c: -0.7, bl: 0.6 }, 0.5);
  yield r.w8(1500);
  r.to({ oL: 0.95, oR: 0.95, b: 0, bl: 0.2, ex: 0, ey: 0, gx: 2, gy: 6 }, 0.5);
  yield arc(r, f, r.m.x + 8, r.base + 10, 6, 420, inn);
  f.leave(r);
  yield r.w8(350);
}
class NovelBook extends Keepsake {
  body() {
    return [22, 11];
  }
  get flat() {
    return true;
  }
  poked() {
    this.tosses(0, 105);
  }
  struck(d, v) {
    if (v < 160) return false;
    this.tosses(d * clamp(v * 0.5, 90, 560), clamp(60 + v * 0.2, 90, 330), d * v * 0.2);
    // It had just come to the best part.
    if (this.page > 0.02) this.lost = true;
    mishap(this);
    return true;
  }
  get broken() {
    return !!this.lost;
  }
}
const NOVEL = {
  box: [32, 8, 34, 20],
  begin(r, x) {
    const a = new NovelBook(r, x - AWAY, NOVEL.box, drawNovel, { page: 0, back: false, k: 0.02 });
    a.goal.k = 0.02; // it has it in its hands
    a.flower = shelf.pressed;
    shelf.pressed = false;
    return a;
  },
  waits: [2, 6],
  steps: [
    function* (r, a) {
      r.setProp("book");
      yield* turnsBack(r);
      r.to({ gx: 0, gy: 6, oL: 1.15, oR: 1.15, ear: 0.8 });
      yield r.w8(1200);
      if (a.flower) yield* fallsOut(r);
      yield* readsOn(r, 9);
      r.to({ oL: 0.6, oR: 0.6, gx: 0, gy: 4 }, 0.4);
      yield r.w8(900);
      r.to({ sy: 1.05, gy: -3 }, 0.4);
      yield r.w8(700);
      yield* laysBook(r, a, 0.3);
      yield* nods(r, 1);
    },
    // Now somebody is behind the door.
    function* (r, a) {
      yield* takesBook(r, a);
      yield* readsOn(r, 4);
      r.to({ oL: 1.3, oR: 1.3, ear: 1, sy: 0.96 });
      yield r.w8(700);
      yield* readsOn(r, 7, { fast: true, face: { oL: 1.4, oR: 1.4 } });
      // It can not look. It has to.
      r.squeeze = true;
      r.to({ sy: 0.8, ear: -0.8, gx: 0 }, 1.2);
      yield* tremble(r, 12);
      yield r.w8(500);
      r.squeeze = false;
      r.to({ oL: 0, oR: 0.6, gx: 3, gy: 5, sy: 0.84 });
      yield r.w8(1100);
      yield* readsOn(r, 3, { fast: true, face: { oL: 1.2, oR: 1.2 } });
      r.to({ sy: 1.07, gx: 0, gy: 2, oL: 0, oR: 0, c: 0.5 }, 0.35);
      yield r.w8(700);
      r.to({ sy: 0.95 }, 0.35);
      yield r.w8(700);
      r.to({ oL: 1, oR: 1, sy: 1 });
      yield* laysBook(r, a, 0.6);
      // Looks at it once more, just in case.
      r.to({ gx: 7, gy: 5, oL: 0.7, oR: 1.15 });
      yield r.w8(1000);
    },
    // The dog.
    function* (r, a) {
      yield* takesBook(r, a);
      yield* readsOn(r, 5);
      r.to({ brow: -0.8, ear: -0.3, gx: -2, gy: 5 }, 0.4);
      yield r.w8(1100);
      yield* readsOn(r, 3, { face: { brow: -1, ear: -0.7, sy: 0.93 } });
      r.bead(42, 98, 107, { life: 2, s: 0.85 });
      yield r.w8(1300);
      r.kick({ sy: 1.1 });
      r.bead(78, 98, 107, { life: 2, s: 0.85 });
      r.to({ lid: 0 });
      yield r.w8(900);
      r.to({ lid: 1, gx: 0, gy: -3 });
      yield r.w8(1500);
      yield* laysBook(r, a, 0.85);
      r.to({ sy: 1.05, brow: -0.4 }, 0.35);
      yield r.w8(800);
      r.to({ sy: 0.95, brow: 0 }, 0.35);
      yield r.w8(900);
    },
    // The last pages.
    function* (r, a) {
      yield* takesBook(r, a);
      yield* readsOn(r, 6, { face: { brow: -0.2 } });
      r.to({ oL: 1.4, oR: 1.4, ear: 1.1, brow: 0, gx: 0 });
      yield r.w8(900);
      yield* readsOn(r, 3, { fast: true });
      glad(r, { bl: 0.8, ear: 1, sy: 1.05 });
      r.fx("heart", { x: 88, y: 40, vy: -24, sway: 5, s: 0.8, life: 1.4 });
      yield r.w8(1300);
      // It was a dog like no other.
      r.to({ sy: 0.96, b: 4, gy: 3 }, 0.4);
      yield r.w8(1500);
      r.to({ oL: 0.9, oR: 0.9, bl: 0.3 });
      yield* laysBook(r, a, 0);
      r.to({ gx: -5, gy: -4, oL: 0.8, oR: 0.8, sy: 0.97 }, 0.4);
      yield r.w8(2200);
      r.blink();
      yield r.w8(700);
      yield* putsAway(r, a);
    },
  ],
};

// ---- what it has going on ----

// More of them are in plots.js. can: whether there is room for it.
const PLOT = { flowerpot: GARDEN, tower: TOWER, novel: NOVEL };
// What one story is a reason for.
const LEADS = { flowerpot: ["letter", "puzzle"], novel: ["letter", "kite"], kite: ["puzzle", "novel"], letter: ["kite", "novel"], puzzle: ["tower", "flowerpot"], tower: ["kite", "puzzle"] };
// thing: what of it stands there. step: how often it has been there. at: when it goes back.
const thread = { kind: "", step: 0, at: 0, thing: null, failed: false, last: "" };
let brisk = 1;
let retry = ""; // what has just fallen down
const ongoing = (r) => (thread.thing && !thread.thing.gone && r.actors.includes(thread.thing) ? thread.thing : null);
function forgets() {
  Object.assign(thread, { kind: "", step: 0, thing: null, failed: false });
}
// Whether there is room for it, and where: to the right of its own place.
function plotAt(r) {
  const x = clamp(homeOf(r) + AWAY, ELBOW + AWAY, r.U - 84);
  return r.U > 420 ? x : 0;
}
// The same, but not where something stands already.
function spotFor(r) {
  const x = plotAt(r),
    near = (q) => keepsakes(r).some((a) => !a.on && Math.abs(a.x - q) < 46 + a.body()[0]);
  return !x ? 0 : [x, x + 90, x - 90, x + 180, x - 180, x + 300, x - 300].find((q) => q >= ELBOW + AWAY && q <= r.U - 84 && !near(q)) || x;
}
// Which of them it goes on with now, if it is time for that. brisk: how much of the usual time that takes.
function onItsMind(r) {
  if (thread.kind && !ongoing(r)) forgets();
  if (keepsakes(r).some((a) => a.strays && a.isBack())) return "hopes";
  if (keepsakes(r).some((a) => a.broken && !a.hand && !a.loose && canGetAt(r, a))) return "wreck";
  // Not in the middle of a book: that is where it wants to put it.
  if (isOver(r) && !wary() && thread.kind !== "novel") return "farewell";
  // As long as the mirror stands there it comes back to it.
  if (mirrorOf(r) && isVain(r)) return "vanity";
  if (Clock.now < thread.at || wary() || !plotAt(r)) return "";
  if (thread.kind) return thread.kind;
  if (retry) {
    const k = retry;
    retry = "";
    return k;
  }
  // Not chance alone: who it is, and what the last story has given it an idea for.
  const list = Object.keys(PLOT).filter((k) => k !== thread.last && (!PLOT[k].can || PLOT[k].can(r)));
  const like = (k) => natLikes("plots", k) * ((LEADS[thread.last] || []).includes(k) ? 2.5 : 1);
  let q = Math.random() * list.reduce((n, k) => n + like(k), 0);
  return list.find((k) => (q -= like(k)) < 0) || list[0];
}
function* tends(r, kind) {
  const P = PLOT[kind];
  if (P.can && !P.can(r)) return;
  if (thread.kind && (thread.kind !== kind || !ongoing(r))) {
    // Something else than what it had in mind: that is cleared away first.
    if (ongoing(r)) ongoing(r).leave();
    forgets();
  }
  let a = ongoing(r);
  // It stands on a window. That is where one can not work on it.
  if (a && a.on && (isKept(a) || !(yield* bringsDown(r, a)))) {
    thread.at = Clock.now + rnd(4, 9) * 60000 * brisk;
    return;
  }
  const x = a ? clamp(a.place, ELBOW + AWAY, r.U - 84) : spotFor(r);
  if (!x) return;
  if (a && a.ripe && !a.picked) a.wants({ grown: a.ripe }); // it had all the time it needs
  // First things first.
  if (a && a.broken && !a.fallen) yield* repairs(r, a);
  const to = clamp(x - AWAY, 46, r.U - 46);
  if (Math.abs(to - r.m.x) > 3) {
    r.to({ ear: 1, gx: to > r.m.x ? 6 : -6 });
    yield r.w8(280);
    yield* walks(r, to, { v: 76, rate: 10 });
    r.to({ gx: 5 });
    yield r.w8(220);
  }
  if (!a) {
    yield* rummages(r);
    a = P.begin(r, x);
    a.place = x;
    Object.assign(thread, { kind, step: 0, thing: a, last: kind });
    enter(r, a);
  } else {
    if (a.moved && Math.abs(a.x - x - (a.aside || 0)) > 4) {
      // Too near to the side: nobody can work like that.
      r.to({ gx: 7, gy: 4, b: 13, sy: 0.93, oL: 0.8, oR: 0.8 }, 0.7);
      a.wants({ x: x + (a.aside || 0) });
      yield r.w8(600);
      r.to({ b: 2, sy: 1, oL: 1, oR: 1 });
      yield r.w8(200);
    }
    a.place = x;
    if (!thread.step) yield turn(r, 1, 300);
  }
  const how = yield* P.steps[thread.step](r, a, thread);
  thread.step = how === "again" ? 0 : thread.step + 1;
  if (P.ripe && thread.step <= P.ripe.length) a.ripe = P.ripe[thread.step] || 0;
  thread.at = Clock.now + rnd(...P.waits) * 60000 * brisk * nat("waits");
  if (how === "again") {
    forgets();
    // It has not given up.
    Object.assign(thread, { last: "", at: Clock.now + 60000 * brisk, failed: true });
    retry = kind;
    soonDoes("comfort", 1500);
  } else if (thread.step >= P.steps.length || a.gone) {
    forgets();
    thread.at = Clock.now + rnd(12, 30) * 60000 * brisk;
  }
}
for (const k in PLOT)
  CLIPS[k] = function* (r) {
    yield* tends(r, k);
  };
// Nothing grows while one looks at it. In between it does, a little at a time.
function growsOn(r) {
  const a = ongoing(r);
  fades(r);
  // Whatever it was called away from lies there again.
  if (a && thread.kind === "novel" && a.goal.k < 0.5) a.wants({ k: 1, x: a.place });
  if (!a || a.picked || !a.ripe || a.goal.grown >= a.ripe) return;
  a.wants({ grown: Math.min(a.ripe, (a.goal.grown || a.grown) + 0.055), wet: Math.max(0, a.wet - 0.12) });
  a.nudge(rnd(-5, 5));
}
// Something heavy has come down near it. Cards do not like that.
function shakesThings(r, how) {
  const a = ongoing(r),
    v = vaseOf(r);
  if (v && v.on === r.win && !v.hand && Math.abs(v.x - r.m.x) < 90) v.nudge(Math.sign(v.x - r.m.x || 1) * 26 * how);
  if (!a || a.on !== r.win || a.hand) return;
  const d = a.x - r.m.x;
  if (Math.abs(d) > (how > 0.5 ? 130 : 74)) return;
  a.nudge(Math.sign(d || 1) * 30 * how);
  if (a instanceof House && !a.fallen && a.cards.length) {
    touch.by = "tab";
    a.crashes(Math.sign(d || 1), 0, 0);
  }
  if (a instanceof Jigsaw && how > 0.5 && a.count > 2) a.jolts(2);
}
// It finds what is left of it.
CLIPS.wreck = function* (r) {
  const a = owed() || keepsakes(r).find((q) => q.broken && canGetAt(r, q));
  if (!a) return;
  touch.care = a;
  crash = null;
  const s = a.x > r.m.x ? 1 : -1;
  r.to({ gx: 7 * s, gy: 5, oL: 1.4, oR: 1.4, ear: 0.6 });
  yield r.w8(800);
  r.to({ sy: 0.9, brow: -0.9, ear: -0.8, oL: 0.8, oR: 0.8, b: 5 * s }, 0.35);
  yield r.w8(1500);
  r.to({ sy: 1.04, brow: 0, oL: 0, oR: 0, c: 0.4, b: 0 }, 0.4);
  yield r.w8(700);
  r.to({ oL: 1, oR: 1, sy: 1 });
  yield* repairs(r, a);
};

// ---- its place ----

// Where it feels at home: where the hand has put it down gently, or where it was when it started. Somebody whom it does not
// know yet it does not want to be in the way of.
function homeOf(r) {
  const x = (feel.nook >= 0 ? feel.nook : 0.8) * r.U;
  if (!shy()) return clamp(x, 60, r.U - 60);
  return x < r.U / 2 ? Math.min(x, 100) : Math.max(x, r.U - 190);
}
// To bed, like somebody who sleeps in the same place every night.
CLIPS.turnsin = function* (r) {
  r.to({ oL: 0.6, oR: 0.6, ear: -0.3, gy: 2 }, 0.5);
  yield r.w8(500);
  const x = homeOf(r);
  if (!r.win && Math.abs(x - r.m.x) > 90) {
    r.to({ gx: x > r.m.x ? 6 : -6, lid: 1 });
    yield r.w8(300);
    yield* walks(r, clamp(x, r.lo, r.hi), { v: 58, rate: 8, ear: -0.3, oL: 0.65, oR: 0.65, sy: 0.97 });
    r.to({ ear: -0.3, sy: 0.97 });
    yield r.w8(350);
  }
  // Is it soft enough?
  for (let i = 0; i < 8; i++) {
    r.to({ ly: i % 2 ? -9 : 0, ry: i % 2 ? 0 : -9, b: i % 2 ? 4 : -4, sy: 0.95, oL: 0.5, oR: 0.5 }, 0.6);
    yield r.w8(230);
  }
  r.to({ ly: 0, ry: 0, b: 0 }, 0.6);
  yield r.w8(200);
  // Once round itself.
  r.to({ sy: 0.9, ear: -0.5 }, 0.6);
  yield turn(r, 2, 1150);
  r.m.turn = 0;
  r.kick({ sy: -1.2 });
  yield r.w8(350);
  if (Math.random() < 0.5) yield CLIPS.yawn(r);
  yield* bedtime(r);
};

// ---- asleep ----

// What of the day comes back in the night: only the last few things, and only while the program runs.
let today = [];
function recalls(what) {
  today = today.filter((q) => q !== what).concat(what).slice(-5);
}
const DREAMS = {
  pat(g, t) {
    g.size(1 + 0.08 * Math.sin(t * 5), 1 + 0.08 * Math.sin(t * 5));
    g.path("M0 11C-19 -2 -12 -17 0 -7C12 -17 19 -2 0 11Z", "#ff9db2", "#e8699a", 1.2, 1);
  },
  thrown(g, t) {
    g.turn(t * 210, 0, 0);
    g.path("M-9 -11H4L10 -5V11H-9Z", WH, BLUE, 1.8, 1);
    g.path("M4 -11V-5H10Z", FO, BLUE, 1.2, 1);
    g.path("M-5 0L-2 3M-2 0L-5 3M2 0L5 3M5 0L2 3", "", INK, 1.6, 1);
  },
  flowerpot(g, t) {
    g.turn(Math.sin(t * 2) * 9, 0, 14);
    g.path("M0 14V-2", "", "#5fb56e", 2.6, 1);
    for (let i = 0; i < 6; i++) {
      g.save();
      g.move(0, -4);
      g.turn(i * 60, 0, 0);
      g.path("M0 0L-4 -6L0 -11L4 -6Z", PETAL[i % 2], "#e8699a", 0.8, 1);
      g.restore();
    }
    g.oval(0, -4, 3, 3, "#ffd84d", "", 0, 1);
  },
  tower(g, t) {
    // In the dream it goes on for ever.
    const q = (t * 0.8) % 1;
    g.clip("M-20 -15H20V15H-20Z");
    for (let i = -1; i < 3; i++) g.path(`M-7 ${f1(12 - (i - q + 1) * 13 + 13)}L0 ${f1(12 - (i - q + 1) * 13 + 1)}L7 ${f1(12 - (i - q + 1) * 13 + 13)}M-9 ${f1(12 - (i - q + 1) * 13)}H9`, "", BLUE, 2.2, 1);
  },
  novel(g, t) {
    const q = Math.sin(t * 12);
    g.path(`M-13 ${f1(6 - q)}Q-17 ${f1(-6 - q)} -9 -8Q2 -10 6 -3L13 -9Q17 -6 12 0Q11 7 9 10M-13 ${f1(6 + q)}V12`, "", "#c98b52", 3, 1);
    g.oval(8, -4, 1.5, 1.8, INK, "", 0, 1);
    g.oval(15, -6, 2, 1.7, INK, "", 0, 1);
  },
  ball(g, t) {
    const y = 9 - Math.abs(Math.sin(t * 4)) * 17;
    g.path(`M-7 ${f1(y)}L-4 ${f1(y - 6)}L3 ${f1(y - 7)}L7 ${f1(y - 1)}L4 ${f1(y + 5)}L-3 ${f1(y + 6)}Z`, WH, BLUE, 1.6, 1);
    g.path(`M-4 ${f1(y - 6)}L1 ${f1(y)}L7 ${f1(y - 1)}M1 ${f1(y)}L-3 ${f1(y + 6)}`, "", FO, 1.3, 1);
  },
  clip(g, t) {
    g.turn(Math.sin(t * 3) * 22, 0, -14);
    g.path("M-4 8V-8Q-4 -13 1 -13Q6 -13 6 -8V7Q6 12 2 12Q-1 12 -1 8V-6", "", "#6b7390", 2.6, 1);
  },
  fish(g, t) {
    g.move(Math.sin(t * 1.4) * 5, Math.sin(t * 3) * 3);
    g.path("M-9 0Q-1 -9 11 0Q-1 8 -9 0ZM-7 0L-16 -6L-14 0L-16 6Z", "#ffa45c", "#d97a36", 1, 1);
    g.oval(5, -1, 1.5, 1.5, INK, "", 0, 1);
  },
};
class Dream extends Actor {
  constructor(r, what) {
    super(r.m.x, r.fl);
    this.r = r;
    this.what = what;
    this.k = 0;
    this.end = rnd(4.2, 5.4);
    this.calm = true;
    this.sudden = true;
    this.stays = ["asleep", "breath", "dreams"];
    this.side = r.m.x > r.U - 130 ? -1 : 1;
  }
  size() {
    return [90, 0, 90, 172];
  }
  // It bursts when the sleep is over.
  leave() {
    if (!this.leaving) {
      this.leaving = true;
      this.pop = 0;
    }
  }
  step(dt, r) {
    this.x = r.m.x;
    this.y = r.fl;
    if (this.leaving) {
      this.pop += dt * 6;
      if (this.pop >= 1) this.gone = true;
    } else {
      this.k = clamp(this.age < this.end ? this.k + dt * 1.15 : this.k - dt * 1.5, 0, 1);
      if (this.age > this.end && this.k <= 0) this.gone = true;
    }
  }
  paint(g) {
    const s = this.side,
      t = this.age,
      up = Math.sin(t * 1.3) * 2,
      part = (a, b) => ease(clamp((this.k - a) / (b - a), 0, 1)) * (this.leaving ? 1 + this.pop * 0.35 : 1),
      al = this.leaving ? 1 - this.pop : 1;
    for (const [x, y, z, a] of [[30, -76, 3, 0], [37, -87, 5, 0.15]]) {
      const q = part(a, a + 0.25);
      if (q > 0.02) g.oval(x * s, y + up * 0.5, z * q, z * q, WH, "#a9b8ff", 1.4, al);
    }
    const k = part(0.4, 1);
    if (k < 0.03) return;
    g.save();
    g.move(52 * s, -119 + up);
    g.size(k, k);
    g.path("M-27 11Q-38 6 -32 -4Q-34 -16 -21 -17Q-14 -28 -1 -23Q12 -29 19 -18Q33 -18 32 -5Q39 5 28 11Q22 21 9 17Q-3 23 -13 17Q-23 20 -27 11Z", WH, "#a9b8ff", 1.8, al);
    if (al > 0.4) {
      g.save();
      g.move(0, -3);
      g.size(0.95, 0.95);
      DREAMS[this.what](g, t);
      g.restore();
    }
    g.restore();
  }
}
// Lying down it is as wide as it is high otherwise, and the floor does not give way. So it rises with every breath.
const lying = (r) => Math.abs(r.m.spin) > 45;
function swells(r, sy, ear, ms = 1150) {
  r.to({ sy, ear }, 0.22);
  if (lying(r)) r.tw("y", sink(r.m.spin) + 33 * (Math.pow(sy, -0.75) - 1), ms);
}
CLIPS.dreams = function* (r) {
  const what = today.length && Math.random() < 0.85 ? pick(today) : "fish",
    bad = what === "thrown" && !fond(),
    flat = lying(r);
  swells(r, flat ? 0.98 : 0.9, flat ? 0.3 : -0.8);
  yield r.w8(700);
  enter(r, new Dream(r, what));
  swells(r, flat ? 0.92 : 0.83, flat ? 0.1 : -1);
  yield r.w8(1100);
  // It is in there, with all it has.
  for (let i = 0; i < 6; i++) {
    r.to({ c: bad ? 0.2 : -0.7, brow: bad ? -0.5 : 0, ear: (flat ? 0.9 : 0) + (i % 2 ? -0.8 : -0.5), [i % 2 ? "rx" : "lx"]: i % 2 ? 9 : -8 }, 0.6);
    r.kick({ ear: 3, [i % 2 ? "ry" : "ly"]: -50 });
    yield r.w8(rnd(180, 420));
    r.to(flat ? { lx: 4, rx: -3 } : { lx: -4, rx: 5 });
    yield r.w8(rnd(160, 380));
  }
  r.to({ c: 1, brow: 0 });
  swells(r, flat ? 0.98 : 0.88, flat ? 0.3 : -1);
  yield r.w8(1200);
  swells(r, flat ? 0.92 : 0.83, flat ? 0.1 : -1);
  yield r.w8(1100);
};
// Among strangers one sleeps with one eye open.
CLIPS.keepsaneye = function* (r) {
  const s = pick([-1, 1]);
  r.to({ [s < 0 ? "oL" : "oR"]: 0.45, gx: 0, gy: -1, ear: -0.3, sy: 0.87 }, 0.5);
  yield r.w8(700);
  r.to({ gx: 6 });
  yield r.w8(900);
  r.to({ gx: -6 });
  yield r.w8(1000);
  r.to({ gx: 0 });
  yield r.w8(350);
  r.to({ [s < 0 ? "oL" : "oR"]: 0, ear: -0.9, sy: 0.83, gy: 3 }, 0.4);
  yield r.w8(900);
};
// Among friends one lies down properly.
CLIPS.rollsover = function* (r) {
  const from = r.m.spin,
    y0 = r.m.y,
    to = lying(r) ? 0 : 84 * (r.m.x > r.U - 120 ? -1 : r.m.x < 120 ? 1 : pick([-1, 1])),
    end = to ? sink(to) + 33 * (Math.pow(0.92, -0.75) - 1) : 0;
  r.to({ sy: 0.94, ear: -0.7, b: to > 0 ? 6 : -6 }, 0.35);
  yield r.w8(600);
  yield r.fn("roll", 900, (p) => {
    r.m.spin = mix(from, to, p);
    r.m.y = mix(y0, end, p) + sink(r.m.spin) - mix(sink(from), sink(to), p);
  }, ease);
  r.m.y = end;
  r.kick({ sy: -0.9, ear: 3 });
  r.to({ b: 0, t: 0, sy: to ? 0.92 : 0.83, lx: to ? 4 : -4, rx: to ? -3 : 5, c: 1, gy: 0, ear: to ? 0.2 : -1 }, 0.4);
  yield r.w8(700);
  // Smacks its lips, if it had any.
  for (let i = 0; i < 2; i++) {
    r.to({ c: 0.3 });
    yield r.w8(150);
    r.to({ c: 1 });
    yield r.w8(190);
  }
  yield r.w8(700);
};
// How it breathes there: wide instead of high.
CLIPS.deepsleep = function* (r) {
  swells(r, 0.99, 0.3);
  yield r.w8(1300);
  swells(r, 0.92, 0.1);
  for (const s of [0.7, 0.9, 1.15]) {
    zzz(r, s);
    yield r.w8(600);
  }
};
// All that it does without waking up. n: how many breaths it has taken.
const DROWSY = new Set(["breath", "peek", "dreams", "keepsaneye", "rollsover", "deepsleep", "recognizes"]);
function sleepsOn(r, n) {
  const q = Math.random(),
    // Not on a skirt or on the brim of a hat.
    flat = !suit().skirt && ["", "night", "santa", "flower"].includes(r.hat.kind || ""),
    safe = flat && fond() && !wary() && !r.win;
  // In the tent there is no room for more.
  if (n < 2 || r.actors.some((a) => a instanceof Tent)) return "breath";
  if (lying(r)) return !safe || q < 0.025 ? "rollsover" : q < 0.13 ? "dreams" : "deepsleep";
  if ((shy() || wary()) && q < 0.3) return "keepsaneye";
  if (safe && q < 0.16) return "rollsover";
  return q > 0.88 ? "dreams" : "breath";
}
// Somebody is back who was only gone for a moment. One eye is enough for that.
CLIPS.recognizes = function* (r) {
  const k = lying(r) ? "oL" : "oR";
  const flat = lying(r);
  swells(r, flat ? 0.96 : 0.88, flat ? 0.6 : -0.3, 420);
  yield r.w8(450);
  for (const o of [0.2, 0.45]) {
    r.to({ [k]: o, gx: 1, gy: 0 });
    yield r.w8(140);
  }
  yield r.w8(shy() ? 1500 : 1000);
  // Oh, it is you.
  r.to({ [k]: 0.2 });
  yield r.w8(120);
  r.to({ [k]: 0, c: shy() ? 0.8 : -0.8, bl: inLove() ? 0.5 : 0 });
  yield r.w8(1000);
  r.to({ c: 1, bl: 0, gx: 0 });
  swells(r, flat ? 0.92 : 0.83, flat ? 0.1 : -1, 700);
  yield r.w8(700);
};
// Wakes up by itself, the way one does: in parts.
CLIPS.rises = function* (r) {
  r.capOn = true;
  if (r.m.spin) {
    const from = r.m.spin,
      y0 = r.m.y;
    r.to({ ear: 0.3, sy: 0.95, b: from > 0 ? -7 : 7 }, 0.5);
    yield r.w8(350);
    yield r.fn("roll", 720, (p) => {
      r.m.spin = from * (1 - p);
      r.m.y = mix(y0 - sink(from), 0, p) + sink(r.m.spin);
    }, ease);
    r.m.spin = 0;
    r.m.y = 0;
    r.kick({ sy: -1.4 });
  }
  r.to(pose({ oL: 0, oR: 0, c: 0.6, sy: 0.88, ear: -0.6 }), 0.5);
  yield r.w8(500);
  for (const [a, b] of [[0.15, 0], [0.35, 0.1], [0.3, 0.3], [0.05, 0.05], [0.5, 0.45]]) {
    r.to({ oL: a, oR: b });
    yield r.w8(230);
  }
  if (isLazy() && Math.random() < 0.7) {
    // Five more minutes. Or five more seconds.
    r.to({ oL: 0, oR: 0, sy: 0.84, ear: -1, c: 0.8 }, 0.3);
    yield r.w8(2300);
    zzz(r, 0.8);
    yield r.w8(1500);
    r.to({ oL: 0.4, oR: 0.2, sy: 0.88, ear: -0.5 }, 0.4);
    yield r.w8(700);
  }
  yield r.w8(500);
  // Long, longer, and everything falls back into place.
  r.to({ sy: 0.82, oL: 0, oR: 0, c: 0.6, ear: -0.5, lx: -7, rx: 7 }, 0.5);
  yield r.w8(500);
  r.capOn = false;
  r.to({ sy: 1.22, lx: 3, rx: -3, ear: 1.1, ax: -7, ay: -9, ex: 6, ey: -9, b: -5 }, 0.45);
  yield r.w8(520);
  for (let i = 0; i < 7; i++) {
    r.kick({ b: i % 2 ? 40 : -40 });
    yield r.w8(80);
  }
  r.to({ sy: 0.93, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, b: 0, ear: 0, oL: 0.6, oR: 0.6 }, 0.6);
  yield r.w8(500);
  r.blink();
  rest(r);
  yield r.w8(500);
};
// Half an hour, or a lunch. It has heard something, lifts its head, and there you are.
CLIPS.greetsback = function* (r) {
  r.to({ gx: 0, gy: -1, oL: 1.12, oR: 1.12, ear: 0.9, sy: 1.04 });
  yield r.w8(650);
  r.blink();
  yield r.w8(260);
  if (shy()) {
    // Looks away again at once.
    r.to({ gx: 6, ear: 0.2, sy: 0.98 });
    yield r.w8(700);
    r.to({ gx: 0 });
    yield r.w8(450);
    r.to({ gx: -5 });
    yield r.w8(500);
  } else {
    glad(r, { bl: inLove() ? 0.8 : 0.2 });
    yield* nods(r, 2);
    yield r.w8(150);
    r.to({ ex: 10, ey: -9 });
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 10 : -7, b: i % 2 ? 3 : -3 }, 0.8);
      yield r.w8(180);
    }
    r.to({ ex: 0, ey: 0, b: 0 });
    yield r.w8(450);
  }
  rest(r);
  yield r.w8(350);
};
// The hand has gone. It looks where to.
CLIPS.looksafter = function* (r) {
  const s = r.dir;
  r.to({ b: 3 * s, t: 1 * s, sy: 1.03, ear: 0.5, bl: 0.2, c: -0.6 }, 0.5);
  for (const o of [0.3, 0.65, 1.05]) {
    r.to({ oL: o, oR: o, gx: 7 * s, gy: -2 });
    yield r.w8(90);
  }
  yield r.w8(900);
  r.blink();
  yield r.w8(250);
  rest(r);
  yield r.w8(400);
};
Object.assign(CLIPS, { nuzzle: nuzzles, thaws, ruffled });

// ---- small signs of life ----

// A deep breath. How it breathes says how it is.
function* breathes(r, deep = 1) {
  const m = mood();
  r.to({ sy: m.sy + 0.04 * deep, ear: m.ear + 0.12 }, 0.24);
  yield r.w8(1150);
  r.to({ sy: m.sy - 0.022 * deep, ear: m.ear - 0.05 }, 0.24);
  yield r.w8(1250);
  r.to({ sy: m.sy, ear: m.ear }, 0.3);
}
// Cats do that to whom they like.
function* slowBlink(r) {
  const m = mood();
  r.to({ gx: 0, gy: 0, b: 0, ear: m.ear + 0.15 }, 0.5);
  yield r.w8(700);
  for (const o of [0.75, 0.45, 0.17, 0]) {
    r.to({ oL: o, oR: o, c: 0.5 });
    yield r.w8(95);
  }
  yield r.w8(480);
  for (const o of [0.2, 0.5, 0.8, m.oL]) {
    r.to({ oL: o, oR: o });
    yield r.w8(105);
  }
}
const SIGNS = {
  breathes,
  slowBlink,
  *sighs(r) {
    r.to({ gx: 0, gy: 1 });
    yield* breathes(r, 1.7);
  },
  // The weight goes to the other foot.
  *shifts(r) {
    const s = pick([-1, 1]),
      m = mood();
    r.to({ b: 4 * s, t: 1.5 * s, [s > 0 ? "ly" : "ry"]: -6, sy: m.sy + 0.01 }, 0.4);
    yield r.w8(520);
    r.to({ [s > 0 ? "ly" : "ry"]: 0 });
    yield r.w8(rnd(1800, 3400));
    r.to({ b: 0, t: 0, sy: m.sy }, 0.4);
  },
  // Something small floats by.
  *speck(r) {
    const s = pick([-1, 1]),
      ms = 3800;
    r.fx("mote", { x: 60 - 62 * s, y: 34, vx: 32 * s, vy: 4, sway: 7, s: 0.9, life: 4.2 });
    r.to({ ear: 0.5 });
    yield r.fn("follows", ms, (p) => r.to({ gx: mix(-7, 7, p) * s, gy: -5 + 5 * p + Math.sin(p * 14) * 0.8, b: mix(-6, 6, p) * s, t: mix(-2, 2, p) * s }, 0.6), lin);
    yield r.w8(300);
    r.blink();
    rest(r);
  },
  // Puts its corner right.
  *preens(r) {
    r.to({ gx: 5, gy: -6, ear: 0.6 });
    yield r.w8(330);
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? 5 : -4, ey: i % 2 ? -3 : 4, b: i % 2 ? 2 : -2 }, 0.8);
      yield r.w8(210);
    }
    r.to({ ex: 0, ey: 0, b: 0, gx: 0, gy: 0 });
    r.kick({ ear: 5 });
    yield r.w8(250);
    rest(r);
  },
  // An itch, down there.
  *scratches(r) {
    const s = pick(["l", "r"]),
      d = s === "l" ? -1 : 1;
    r.to({ gx: 4 * d, gy: 4, b: -6 * d, t: -2 * d }, 0.7);
    yield r.w8(260);
    for (let i = 0; i < 7; i++) {
      r.to({ [s + "x"]: i % 2 ? -9 * d : -2 * d, [s + "y"]: i % 2 ? -17 : -9 }, 1);
      yield r.w8(75);
    }
    r.to({ [s + "x"]: 0, [s + "y"]: 0, oL: 0.3, oR: 0.3 }, 0.6);
    yield r.w8(500);
    rest(r);
  },
  // Its eyes close. No, they do not.
  *drifts(r) {
    const s = pick([-1, 1]);
    for (const o of [0.7, 0.45, 0.6, 0.3, 0.12]) {
      r.to({ oL: o, oR: o, gy: 3, ear: -0.4, b: (1 - o) * 8 * s, t: (1 - o) * 3 * s, sy: 0.97 - (1 - o) * 0.05 }, 0.3);
      yield r.w8(560);
    }
    yield r.w8(700);
    r.to({ oL: 1.15, oR: 1.15, b: -2 * s, t: 0, sy: 1.05, ear: 0.4, gy: 0 });
    yield r.w8(450);
    r.blink();
    rest(r);
  },
  // Beats time with one foot.
  *taps(r) {
    const s = pick(["l", "r"]);
    r.to({ gx: 0, gy: -2, c: -0.8, oL: 0.3, oR: 0.3 });
    for (let i = 0; i < 8; i++) {
      r.to({ [s + "y"]: i % 2 ? 0 : -8, ear: i % 2 ? 0.2 : 0.5, b: i % 2 ? 1.5 : -1.5 }, 0.8);
      yield r.w8(210);
    }
    r.to({ [s + "y"]: 0, b: 0 });
    yield r.w8(150);
    rest(r);
  },
  // Sits down, or gets up again. It stays like that.
  *settles(r) {
    if (feel.loaf) {
      r.to({ sy: 1.05, lx: 2, rx: -2, ear: 0.3 }, 0.5);
      yield r.w8(420);
      feel.loaf = 0;
    } else {
      for (let i = 0; i < 4; i++) {
        r.to({ b: i % 2 ? 3 : -3, sy: 0.98 - i * 0.012, lx: -1.5 * i, rx: 1.5 * i }, 0.6);
        yield r.w8(190);
      }
      feel.loaf = 1;
    }
    rest(r);
    r.blink();
    yield r.w8(300);
  },
  // Sees to what it has going on.
  *minds(r) {
    const a = ongoing(r);
    if (!a) return;
    const s = a.x > r.m.x ? 1 : -1;
    r.to({ gx: 7 * s, gy: 3, b: 5 * s, ear: 0.6 }, 0.5);
    yield r.w8(1500);
    r.blink();
    yield r.w8(400);
    rest(r);
  },
};
let lastSign = "";
function signOfLife(r) {
  // Mostly something that it makes up. See fidgets.js.
  if (Math.random() < 0.6) return spawn(improvises(r));
  const q = tiredness(),
    a = ongoing(r),
    list = {
      breathes: 3,
      sighs: 0.6 + feel.warm,
      slowBlink: wary() || shy() ? 0 : fond() ? 2 : 0.6,
      shifts: feel.loaf ? 0 : 1.6,
      speck: 0.5,
      preens: 0.8,
      scratches: 0.6,
      drifts: q > 0.3 ? 3 * q : 0,
      taps: 0.9 * feel.warm,
      settles: feel.loaf ? 0.6 : 0.5 + q + feel.warm * 0.5,
      minds: a && Math.abs(a.x - r.m.x) < 420 ? 1.2 : 0,
      totters: isClumsy() && !feel.loaf ? 1.3 : 0,
      peers: isCurious() && !feel.loaf ? 1.3 : 0,
      slumps: isLazy() ? 1.3 : 0,
    };
  let x = 0;
  for (const n in list) x += n === lastSign ? (list[n] = 0) : list[n];
  x *= Math.random();
  for (const n in list)
    if ((x -= list[n]) < 0) {
      lastSign = n;
      return spawn(SIGNS[n](r));
    }
  return null;
}

// ---- calm hours and lively ones ----

// Somebody is working here. Most of the time it keeps itself busy, and then it has to let off steam for a few minutes.
const spell = { calm: false, until: 0 };
const LOUD = new Set(["run", "hops", "dance", "cartwheel", "backflip", "splat", "around", "climb", "boat", "ball", "wind", "umbrella", "scissors", "drip", "gale", "fireworks", "swing", "beach", "bum", "taffy", "perch", "lurk"]);
const SOFT = new Set(["stroll", "walk", "sit", "read", "stretch", "yawn", "wave", "tiptoe"]);
function spells() {
  if (Clock.now < spell.until) return;
  spell.calm = !spell.calm || feel.late;
  spell.until = Clock.now + (spell.calm ? rnd(7, 14) : rnd(2.5, 5)) * 60000;
}
const temper = (n) => (LOUD.has(n) ? (spell.calm ? 0.35 : 1.4) : SOFT.has(n) ? (spell.calm ? 1.5 : 0.8) : 1);
