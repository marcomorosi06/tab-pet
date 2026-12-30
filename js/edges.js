// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// With windows: a swing that hangs from one, riding on one that is being moved, and a tent to sleep in.

// ---- the swing ----

// Two threads and a pencil. It is a real pendulum: Tab gets it going by leaning at the right moment, and when the window
// that it hangs from is moved, it swings from that.
class Swing extends Actor {
  constructor(w, x, length) {
    super(x, w.r.bottom);
    this.w = w;
    this.off = x - w.r.x;
    this.l = length;
    this.long = 0; // how much of the threads is out
    this.th = 0; // angle, to the right is positive
    this.om = 0;
    this.twist = 0;
    this.rider = null;
    this.push = 0; // what Tab does
    this.cut = false;
    this.fx = 0;
    this.vy = 0;
    this.fall = 0;
    this.back = true;
  }
  size() {
    const s = this.l + 60;
    return [s, s + this.fall, s, 60];
  }
  // Where the seat is.
  seat(far = this.l) {
    return [this.x + Math.sin(this.th) * far, this.y - Math.cos(this.th) * far];
  }
  step(dt, r) {
    if (this.bye && this.age > this.bye) this.leave();
    if (this.leaving || this.cut) {
      this.vy += 1100 * dt;
      this.fall += this.vy * dt;
      this.th *= 1 - dt * 2;
      if (this.y - this.l - this.fall < -60) this.gone = true;
      return;
    }
    const ok = isThere(this.w) && hangsFree(this.w, this.w.r.x + this.off);
    if (!ok) {
      this.cut = true;
      return;
    }
    const ax = this.w.r.x + this.off,
      ay = this.w.r.bottom;
    // Too far at once, and the threads do not come along. Nor do they reach through the floor.
    if (Math.hypot(ax - this.x, ay - this.y) > 130 || ay - this.l < r.base + 10) {
      this.cut = true;
      return;
    }
    if (ax !== this.x || ay !== this.y) {
      // The window moves, the seat stays behind for now.
      const [sx, sy] = this.seat();
      this.x = ax;
      this.y = ay;
      const th = Math.atan2(sx - ax, Math.max(20, ay - sy));
      this.om += clamp((th - this.th) * 3, -3, 3);
      this.th = th;
    }
    const n = 3,
      h = dt / n;
    for (let i = 0; i < n; i++) {
      this.om += (-(1050 / this.l) * Math.sin(this.th) - this.om * 0.16 + this.push * Math.sign(this.om || 1)) * h;
      this.om = clamp(this.om, -9, 9);
      this.th += this.om * h;
    }
    if (this.rider) {
      // The middle of Tab is 36 above the seat.
      const [x, y] = this.seat(this.l - 36);
      r.m.x = clamp(x, 40, r.U - 40);
      r.m.y = y - 36 - r.fl;
      r.m.spin = (-this.th * 180) / Math.PI;
    }
  }
  // Tab is taken off it. It goes on swinging for a while, with nobody on it.
  held() {
    this.rider = null;
    this.stays = ["held", "drop", "fall", "thrown", "calm"];
    this.bye = this.age + rnd(2.5, 4);
    if (this.om) this.om *= 1.2;
  }
  leave() {
    this.leaving = true;
    this.rider = null;
    this.still = false;
  }
  paint(g) {
    const l = this.l * this.long;
    g.move(0, this.fall);
    g.turn((-this.th * 180) / Math.PI, 0, 0);
    const cross = Math.cos(this.twist * Math.PI * 2);
    for (const s of [-1, 1]) {
      // Hooks made of paper clips.
      if (!this.cut && !this.leaving) g.path(`M${15 * s - 4} -6V4Q${15 * s - 4} 8 ${15 * s} 8Q${15 * s + 4} 8 ${15 * s + 4} 4V-3`, "", "#6f83e8", 2.4, 1);
      g.path(`M${15 * s} 7Q${f1(mix(15, 43, 0.5) * s * cross)} ${f1(l * 0.5)} ${f1(43 * s)} ${f1(l)}`, "", "#6f7899", 1.8, 1);
    }
    if (this.long > 0.9) {
      g.path(`M-46 ${f1(l - 3)}H38V${f1(l + 5)}H-46Z`, "#ffd84d", "#c99a12", 1.4, 1);
      g.path(`M38 ${f1(l - 3)}L51 ${f1(l + 1)}L38 ${f1(l + 5)}Z`, "#ffe0b5", "#c99a12", 1.2, 1);
      g.path(`M-46 ${f1(l - 3)}H-53V${f1(l + 5)}H-46Z`, "#ff8fa8", "#e0728c", 1.2, 1);
    }
  }
}
function hangsFree(w, x) {
  return !inFrontOf(w).some((o) => o.r.x < x + 56 && o.r.x + o.r.fullW > x - 56 && o.r.bottom < w.r.bottom + 12 && o.top() > w.r.bottom - 40);
}
// Where a swing can hang: from the lower edge of a window that ends well above the ground, where no other window is in front
// of that edge. Nowhere else.
function swingPlace(r) {
  const list = [];
  for (const w of wins) {
    const a = Math.max(130, w.r.x + 60),
      b = Math.min(r.U - 130, w.r.x + w.r.fullW - 60),
      gap = w.r.bottom - r.base;
    if (b <= a || gap <= 175 || gap >= 520) continue;
    const free = (x) => hangsFree(w, x);
    // As near as possible to where Tab is.
    const near = clamp(r.m.x, a, b);
    for (let d = 0; d < b - a; d += 24) {
      const x = [near + d, near - d].find((q) => q >= a && q <= b && free(q));
      if (x === undefined) continue;
      list.push({ w, x, l: clamp(gap - 34, 130, 300) });
      break;
    }
  }
  return list.length ? pick(list) : null;
}
const inAir = (r, s) => r.actors.includes(s) && !s.cut && !s.leaving;
// Leans back and forth in time with the swing until it goes as high as that.
function* pump(r, s, high, ms = 9000) {
  for (let t = 0; t < ms && inAir(r, s); t += 50) {
    const fwd = s.om > 0 ? 1 : -1,
      fast = Math.abs(s.om);
    s.push = 0.95;
    r.to({ b: -13 * fwd * Math.min(1, fast), lx: 9 * fwd, rx: 9 * fwd, ly: -7, ry: -7, gx: 4 * fwd, sy: 1 + 0.05 * Math.cos(s.th * 2) });
    if (Math.abs(s.th) > high) break;
    yield r.w8(50);
  }
  s.push = 0;
}
const SWINGS = {
  // So high that it screams.
  *high(r, s) {
    yield* pump(r, s, 1.12);
    for (let i = 0; i < 46 && inAir(r, s); i++) {
      s.push = 0.35;
      const up = Math.abs(s.th) > 0.85;
      r.to(up ? { oL: 1.5, oR: 1.5, ear: 1.3, c: -1 } : { oL: 0, oR: 0, c: -1, ear: -0.6 });
      r.g.b = -s.om * 4;
      yield r.w8(60);
    }
    s.push = 0;
  },
  // Winds itself up, and lets go.
  *twist(r, s) {
    r.to({ gy: -6, oL: 1.1, oR: 1.1, b: 0, lx: 0, rx: 0, ly: 0, ry: 0 });
    for (let i = 1; i <= 4 && inAir(r, s); i++) {
      slide(r, s, "twist", i / 2, 330);
      yield r.tw("turn", i, 330);
      yield r.w8(60);
    }
    r.to({ oL: 1.5, oR: 1.5, gy: 0 });
    yield r.w8(250);
    slide(r, s, "twist", -1, 1500);
    yield r.tw("turn", -4, 1500);
    r.m.turn = 0;
    slide(r, s, "twist", 0, 500);
    r.to({ orb: 1, oL: 0.7, oR: 1.2 });
    for (let i = 0; i < 8 && inAir(r, s); i++) {
      r.to({ b: Math.cos(i) * 12, gx: Math.sin(i * 1.4) * 7 });
      yield r.w8(170);
    }
    r.to({ orb: 0, b: 0, gx: 0, oL: 1, oR: 1 });
  },
  // Right over the top. Nobody believes that it can be done.
  *loop(r, s) {
    yield* pump(r, s, 1.15, 10000);
    r.to({ oL: 0.6, oR: 0.6, brow: 1 });
    yield* until(r, () => !inAir(r, s) || (Math.abs(s.th) < 0.25 && Math.abs(s.om) > 1.4), 2500);
    if (!inAir(r, s)) return;
    const d = Math.sign(s.om) || 1,
      from = s.th;
    // Physics has a short break.
    s.om = 0;
    r.to({ brow: 0, oL: 1.6, oR: 1.6, ear: -0.8, b: 10 * d });
    const hold = s.step;
    s.step = function (dt, rig) {
      const [x, y] = this.seat(this.l - 36);
      if (this.rider) {
        rig.m.x = clamp(x, 40, rig.U - 40);
        rig.m.y = y - 36 - rig.fl;
        rig.m.spin = (-this.th * 180) / Math.PI;
      }
      if (this.leaving || !this.rider || !isThere(this.w)) this.step = hold; // interrupted: it falls like any other
    };
    yield r.fn("loop", 1150, (p) => { s.th = from + d * Math.PI * 2 * (p < 0.5 ? 0.5 - 0.5 * (1 - 2 * p) ** 1.25 : 0.5 + 0.5 * (2 * p - 1) ** 1.25); });
    s.th = from;
    s.om = 2.6 * d;
    s.step = hold;
    r.squeeze = true;
    yield r.w8(400);
    r.squeeze = false;
    r.to({ oL: 0, oR: 0, c: -1, ear: 1.2, b: 0 });
    r.proud = Clock.now;
    yield r.w8(900);
  },
  // Just hangs there, dangles its corners, and looks at the world.
  *quiet(r, s) {
    for (let i = 0; i < 34 && inAir(r, s); i++) {
      s.push = Math.abs(s.th) < 0.3 ? 0.3 : 0;
      r.to({ lx: Math.sin(i * 0.8) * 6, rx: Math.sin(i * 0.8 + 1) * 6, ly: -3, ry: -3, b: -s.om * 4, gx: i % 14 < 7 ? 5 : -4, gy: i % 9 < 4 ? -2 : 3, oL: 0.9, oR: 0.9 });
      if (i % 11 === 5) r.blink();
      if (i % 12 === 8) r.fx("note", { x: 90, y: 30, vy: -22, sway: 5, s: 0.8, life: 1.2 });
      yield r.w8(130);
    }
    s.push = 0;
  },
};
let lastSwing = "";
CLIPS.swing = function* (r) {
  const p = swingPlace(r);
  if (!p) {
    yield CLIPS.curious2(r);
    return;
  }
  const { w } = p,
    x0 = w.r.x;
  if (r.win) yield CLIPS.hopdown(r);
  if (!isThere(w)) return;
  yield go(r, p.x);
  if (!isThere(w) || w.r.x !== x0 || !hangsFree(w, p.x)) return;
  const s = new Swing(w, p.x, p.l);
  // Throws the threads up. The first time they come back.
  r.to({ gy: -8, oL: 1.1, oR: 1.1, ear: 1 });
  yield r.w8(400);
  for (const ok of Math.random() < 0.5 ? [false, true] : [true]) {
    r.to({ sy: 0.74, ear: -0.3 });
    yield r.w8(180);
    r.to({ sy: 1.16, ey: -14, ex: 4, ear: 1.1 });
    for (const q of [-12, 12]) r.fx("gust", { x: 60 + q, y: 20, vy: -520, rot: 90, s: 0.7, life: ok ? 0.4 : 0.25 });
    yield r.w8(330);
    r.to({ ey: 0, ex: 0, sy: 1 });
    if (!ok) {
      yield r.w8(300);
      r.squeeze = true;
      r.kick({ sy: -3, ear: -8 });
      yield r.w8(350);
      r.squeeze = false;
      yield r.w8(250);
    }
  }
  enter(r, s);
  yield slide(r, s, "long", 1, 360, out);
  s.om = 0.4;
  yield r.w8(250);
  if (!inAir(r, s)) return;
  r.to({ sy: 0.74 });
  yield r.w8(150);
  r.to({ sy: 1.1 });
  yield r.fn("path", 260, (q) => {
    const [x, y] = s.seat(s.l - 36);
    r.m.x = mix(r.m.x, x, q);
    r.m.y = mix(0, y - 36 - r.fl, q) + Math.sin(q * Math.PI) * 26;
  });
  s.rider = r;
  s.om += pick([-0.7, 0.7]);
  r.kick({ sy: -3 });
  r.to(pose({ oL: 1.2, oR: 1.2, ear: 0.8 }));
  yield r.w8(250);
  yield* pump(r, s, 0.55);
  const names = Object.keys(SWINGS);
  for (let i = 0, n = 2; (i < n || lasts(r)) && inAir(r, s); i++) {
    lastSwing = pick(names.filter((q) => q !== lastSwing));
    yield* SWINGS[lastSwing](r, s);
    if (inAir(r, s)) yield* pump(r, s, 0.6, 5000);
  }
  if (inAir(r, s)) {
    // The best part: lets go at the right moment.
    yield* pump(r, s, 0.95);
    r.to({ brow: 0.6, oL: 0.7, oR: 0.7, sy: 0.84 });
    yield* until(r, () => !inAir(r, s) || (Math.abs(s.th) > 0.45 && s.th * s.om > 0 && Math.abs(s.om) > 0.8), 4000);
  }
  // Off it jumps, as fast as the seat was.
  const v = s.om * (s.l - 36),
    f = [v * Math.cos(s.th) * 1.25, Math.abs(v * Math.sin(s.th)) * 0.8 + 120];
  s.rider = null;
  const broke = s.cut;
  r.to({ brow: 0 });
  r.proud = Clock.now;
  const flight = new Flight(r, broke ? f[0] : f[0] || 60, broke ? 0 : f[1]);
  flight.turn = broke ? 60 : -Math.sign(f[0] || 1) * -330;
  r.flight = flight;
  r.to(pose(broke ? { oL: 1.6, oR: 1.6, ear: 1.3 } : { oL: 0, oR: 0, c: -1, ear: 1.2, sy: 1.04 }));
  while (!flight.over) yield r.w8(50);
  r.flight = null;
  if (!s.cut) r.later(500, () => s.leave());
  const how = yield* touchdown(r, flight.hit, flight.vx);
  if (how !== "flat" && !broke && (yield* swagger(r, 0.6))) return;
  if (!broke) {
    r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
    r.jump(190);
    yield r.w8(700);
  }
};

// ---- the window moves ----

// How the window under Tab has been moving lately. Told by setWindows().
const surf = {
  v: 0,
  vy: 0,
  last: -1e9,
  turns: [],
  dir: 0,
  far: 0,
  push(dx, dy) {
    const now = Clock.now,
      dt = clamp(now - this.last, 8, 200);
    if (now - this.last > 600) {
      this.turns = [];
      this.dir = 0;
      this.far = 0;
      this.v = 0;
    }
    this.last = now;
    this.v += ((dx / dt) * 1000 - this.v) * 0.35;
    this.vy += ((dy / dt) * 1000 - this.vy) * 0.35;
    this.far += Math.abs(dx) + Math.abs(dy);
    const d = Math.abs(dx) > 1.5 ? Math.sign(dx) : 0;
    if (d && d !== this.dir) {
      if (this.dir) this.turns.push(now);
      this.dir = d;
    }
    this.turns = this.turns.filter((t) => now - t < 2600);
  },
  moving() {
    return Clock.now - this.last < 260;
  },
};
// A board made of a folded strip of paper.
class Board extends Actor {
  constructor(r) {
    super(r.m.x, r.fl);
    this.k = 0;
    this.tilt = 0;
    this.d = 1;
    this.calm = true;
    this.stays = ["ride"];
  }
  size() {
    return [70, 30, 70, 30];
  }
  step(dt, r) {
    this.k = Math.min(1, this.k + dt * 6);
    if (this.leaving) {
      this.vy = (this.vy || 120) - 900 * dt;
      this.y += this.vy * dt;
      this.x += 70 * this.d * dt;
      this.tilt += 260 * dt;
      return;
    }
    this.x = r.m.x;
    this.y = r.fl + r.m.y - r.y;
    this.d = Math.abs(surf.v) > 40 ? Math.sign(surf.v) : this.d;
    this.tilt += (clamp(-surf.v * 0.012, -9, 9) - this.tilt) * Math.min(1, dt * 8);
  }
  paint(g) {
    g.turn(this.tilt, 0, 0);
    g.size(this.k * this.d, this.k);
    g.path("M-50 -3Q-30 5 10 5Q40 4 58 -9Q36 -3 10 -3Z", "#8296f2", "#8296f2", 4.6, 1);
    g.path("M-50 -3Q-30 5 10 5Q40 4 58 -9Q36 -3 10 -3Z", "#ffd84d", "#ffd84d", 1.4, 1);
    g.path("M-40 -1Q0 2 44 -4", "", "#ff8fa8", 2.4, 1);
  }
}
CLIPS.ride = function* (r) {
  let board = null,
    since = Clock.now,
    trick = Clock.now + 900,
    busy = false;
  for (;;) {
    // As long as it moves.
    while (surf.moving()) {
      const v = surf.v,
        fast = Math.abs(v),
        d = Math.sign(v) || 1,
        sick = surf.turns.length;
      if (sick >= 5) {
        // Somebody shakes the window.
        r.m.sick = Math.min(0.95, r.m.sick + 0.035);
        if (board) {
          board.leave(r);
          board = null;
        }
        const q = r.m.sick;
        r.to({ sy: 0.82 + Math.sin(Clock.now / 90) * 0.1, oL: 1.5 - q * 0.6, oR: 0.8 + q * 0.6, gx: Math.cos(Clock.now / 110) * 7, gy: Math.sin(Clock.now / 110) * 6, lx: -9, rx: 9, ear: -0.2, bl: q > 0.6 ? 0.7 : 0 });
        r.g.orb = q > 0.5 ? 0.8 : 0;
      } else {
        if (!board && Clock.now - since > 420 && surf.far > 130 && fast > 110) {
          board = enter(r, new Board(r));
          r.jump(150);
          r.to({ oL: 1.4, oR: 1.4 });
        }
        if (!busy) r.to({ sy: clamp(0.88 - fast / 9000 - surf.vy / 6000, 0.7, 1.06), lx: -9, rx: 9, ly: 0, ry: 0, ax: -5, ay: 4 * d, ex: 5, ey: -4 * d, b: clamp(-v * 0.028, -17, 17), t: clamp(-v * 0.013, -9, 9), gx: 6 * d, oL: fast > 700 ? 1.5 : 1.1, oR: fast > 700 ? 1.5 : 1.1, ear: clamp(0.9 - fast / 900, -0.5, 0.9) });
        if (board && fast > 160) {
          // Spray behind it.
          r.fx("drop", { x: 60 - 40 * d, y: 108, vx: -d * rnd(60, 190), vy: rnd(-170, -60), g: 620, s: rnd(0.5, 1), life: 0.55 });
          if (fast > 420) r.fx("puff", { x: 60 - 46 * d, y: 108, vx: -d * rnd(30, 90), vy: rnd(-40, -10), s: rnd(0.4, 0.8), grow: 0.3, life: 0.5 });
        }
        if (board && Clock.now > trick && fast > 230 && !busy) {
          trick = Clock.now + rnd(1100, 2300);
          const what = pick(["hop", "turn", "low", "back"]);
          busy = true;
          if (what === "hop") {
            r.to({ sy: 0.7 });
            r.later(90, () => {
              r.jump(290);
              r.tw("spin", -360 * d, 430).then(() => { r.m.spin = 0; });
            });
          } else if (what === "turn") r.tw("turn", 2, 480).then(() => { r.m.turn = 0; });
          else if (what === "low") r.to({ sy: 0.56, b: -18 * d, oL: 0.6, oR: 0.6, [d > 0 ? "lx" : "rx"]: -20 * d });
          else r.to({ t: -12 * d, sy: 1.1, oL: 0, oR: 0, c: -1, ay: -16, ey: -14 });
          r.later(560, () => { busy = false; });
        }
      }
      yield r.w8(50);
    }
    const stopped = surf.last;
    r.m.spin = 0;
    r.m.turn = 0;
    busy = false;
    // It stops, and Tab does not, for a moment.
    const d = Math.sign(surf.v) || 1;
    if (Math.abs(surf.v) > 200) {
      r.to({ b: 20 * d, t: 8 * d, sy: 1.06, oL: 1.5, oR: 1.5 });
      yield r.w8(240);
      if (surf.last !== stopped) continue;
      r.to({ b: -8 * d, t: -3 * d });
      yield r.w8(200);
      if (surf.last !== stopped) continue;
    }
    if (r.m.sick > 0.3) {
      yield* seasick(r, () => surf.last === stopped);
      if (surf.last !== stopped) continue;
    } else if (board) {
      board.leave(r);
      board = null;
      r.to(pose({ oL: 0, oR: 0, c: -1, ear: 1.1 }));
      if (Math.random() < 0.5 && surf.far > 900) {
        if (yield* swagger(r, 0.9)) return;
      }
      r.jump(200);
      yield r.w8(600);
      if (surf.last !== stopped) continue;
    } else {
      rest(r);
      r.blink();
      yield r.w8(120);
    }
    if (surf.last === stopped) return;
  }
};
const CONFETTI = ["#ff6b7f", "#ffb14d", "#ffe04d", "#7fd88a", "#6fb7ff", "#b58cff"];
// Still goes up and down, inside.
function* seasick(r, still) {
  r.to(pose({ oL: 0.7, oR: 1.1, orb: 0.9, sy: 0.9 }));
  for (let i = 0; i < 7 && still(); i++) {
    r.to({ b: Math.cos(i * 1.1) * 14, t: Math.sin(i * 1.1) * 7, gx: Math.sin(i * 1.5) * 7 }, 0.6);
    yield r.w8(230);
  }
  r.to({ orb: 0, b: 0, t: 0, gx: 0 });
  if (!still()) return;
  // Uh oh.
  r.to({ oL: 1.5, oR: 1.5, bl: 1, sy: 1.04 });
  yield r.w8(380);
  for (let i = 0; i < 3 && still(); i++) {
    r.m.qx = 1.16 + i * 0.06;
    r.kick({ sy: 2.5 });
    yield r.w8(230);
    r.m.qx = 1;
    yield r.w8(130);
  }
  if (!still()) return;
  // Turns away. That is decent.
  const d = r.m.x > (r.lo + r.hi) / 2 ? 1 : -1;
  yield turn(r, 1, 200);
  r.to({ b: 22 * d, sy: 0.82, bl: 0 });
  for (let i = 0; i < 12 && still(); i++) {
    r.burst("bit", 3, (k) => ({ x: 60 + 34 * d, y: 78, vx: d * rnd(50, 170), vy: rnd(-70, 20), g: 520, vr: rnd(-500, 500), col: CONFETTI[(i + k * 2) % 6], s: rnd(1.1, 1.9), life: 0.9 }));
    if (i % 3 === 0) r.kick({ b: 50 * d, sy: -2 });
    yield r.w8(80);
  }
  r.tw("sick", 0.12, 1200);
  r.to({ b: 0, sy: 1 });
  yield r.w8(350);
  yield turn(r, 2, 260);
  r.m.turn = 0;
  // Much better. Who, me?
  r.to({ oL: 0.6, oR: 0.6, sy: 0.92, ear: -0.4 });
  yield r.w8(700);
  r.to({ rx: -6, ry: -34 });
  yield r.w8(250);
  r.to({ rx: 0, ry: 0, oL: 1, oR: 1, gx: -6 });
  yield r.w8(400);
  r.to({ gx: 6 });
  yield r.w8(400);
  r.tw("sick", 0, 700);
  rest(r);
  r.blink();
  yield r.w8(300);
}

// ---- the tent ----

class Tent extends Actor {
  constructor(r) {
    super(r.m.x, r.fl);
    this.k = 0; // how far it stands
    this.open = 1; // the entrance
    this.lamp = 0;
    this.lean = 0;
    this.sag = 0;
    this.calm = true; // needs no more room than Tab
    this.stays = ["camp", "asleep", "breath", "peek", "keepsaneye", "recognizes"];
  }
  size() {
    return [122, 14, 122, 172];
  }
  // Taken up with the tent over it. It wears it until the wind gets under it.
  held(r) {
    if (this.k < 0.5) {
      this.leave(r, "held");
      return;
    }
    this.worn = this.age + rnd(2, 3.2);
    this.stays = this.stays.concat("held");
    this.still = false;
    this.k = 1;
    this.off = this.y - r.fl - r.m.y + r.y;
    slide(r, this, "open", 0.5, 300);
  }
  step(dt, r) {
    if (this.worn && !this.leaving) {
      this.x = r.m.x;
      this.off *= Math.exp(-dt * 10);
      this.y = r.fl + r.m.y - r.y - 6 + this.off;
      this.lean += (clamp(r.sway * -0.07, -46, 46) - this.lean) * Math.min(1, dt * 9);
      if (Math.abs(r.sway) > 520) this.worn -= dt * 3;
      if (this.age > this.worn) this.leave(r, null);
      return;
    }
    if (!this.leaving) return;
    if (this.fly) {
      // Off it goes.
      this.vy = (this.vy || 700) - 500 * dt;
      this.y += this.vy * dt;
      this.x += 130 * dt * this.dir;
      this.turn = (this.turn || 0) + 300 * dt * this.dir;
      if (this.age > this.end) this.shrink = this.shrink === undefined ? 1 : this.shrink;
      return;
    }
    this.k = Math.max(0, this.k - dt * 3.2);
    this.sag = Math.min(1, this.sag + dt * 4);
    if (this.k <= 0.02) this.gone = true;
  }
  leave(r, why) {
    if (this.leaving) return;
    this.leaving = true;
    this.still = false;
    this.calm = false;
    this.fly = why === "terror" || why === null || !!this.worn;
    this.dir = Math.random() < 0.5 ? -1 : 1;
    this.end = this.age + 0.8;
  }
  frame(r) {
    // Breathes with what is inside.
    const puff = (1 - clamp(r.v.sy, 0.6, 1.2)) * -14;
    return { h: 138 * this.k * (1 - this.sag * 0.5), w: 88 + (1 - this.k) * 20 + puff, top: this.lean };
  }
  light(r) {
    const { h, top } = this.frame(r);
    return [this.x - r.m.x + 60 + top, 110 - h + 34 - (this.y - r.fl), this.k > 0.9 ? this.lamp * 0.8 : 0];
  }
  // Nothing of Tab sticks out through the cloth, while it is in there.
  roof(g, r) {
    if (this.k < 0.9 || this.leaving) return;
    const { h, w, top } = this.frame(r),
      x = this.x - r.m.x + 60,
      y = 110 - this.y - r.oy();
    g.clip(`M${f1(x - w)} ${f1(y + 4)}L${f1(x + top)} ${f1(y - h)}L${f1(x + w)} ${f1(y + 4)}Z`);
  }
  paintBack(g, r) {
    const { h, w, top } = this.frame(r);
    if (this.turn) g.turn(this.turn, 0, -50);
    g.path(`M${f1(-w)} 0L${f1(top)} ${f1(-h)}L${f1(w)} 0Z`, "#8296f2", "#8296f2", 6, 1);
    g.path(`M${f1(-w)} 0L${f1(top)} ${f1(-h)}L${f1(w)} 0Z`, "#4b3c7c", "", 0, 1);
    if (this.lamp > 0.005 && this.k > 0.9) {
      const a = this.lamp;
      g.glow("", top, -h + 36, 168, "#ffbe3d", 0.3 * a);
      g.glow(`M${f1(-w)} 0L${f1(top)} ${f1(-h)}L${f1(w)} 0Z`, top, -h + 36, 150, "#ffc95c", a);
      g.path(`M${f1(top)} ${f1(-h + 2)}V${f1(-h + 18)}`, "", "#2b2740", 1.8, 1);
      g.save();
      g.move(top, -h + 17);
      g.turn(180, 0, 0);
      g.size(0.5, 0.5);
      lightBulb(g, a, a, this.age, 0.7);
      g.restore();
    }
  }
  paint(g, r) {
    const { h, w, top } = this.frame(r),
      o = this.open,
      cloth = "#ff9d5c",
      dark = "#e8803c";
    if (this.turn) g.turn(this.turn, 0, -50);
    for (const s of [-1, 1]) {
      // The inner edge is pulled aside as far as the entrance is open.
      const x = mix(-4, w * 0.74, o) * s;
      const side = `M${f1(top)} ${f1(-h)}L${f1(w * s)} 0H${f1(x)}Q${f1(mix(top, x, 0.5) + 6 * s * o)} ${f1(-h * 0.45)} ${f1(top)} ${f1(-h)}Z`;
      g.path(side, s < 0 ? cloth : dark, "#c9642a", 1.6, 1);
      // Cloth lets light through: most where the lamp hangs behind it.
      if (this.lamp > 0.005) g.glow(side, top, -h + 40, 132, "#fff0a8", 0.9 * this.lamp);
      g.path(`M${f1(top)} ${f1(-h)}L${f1(w * 0.82 * s)} 0`, "", "#ffe9c9", 2.6, 0.7);
      if (this.k > 0.9) {
        g.path(`M${f1(w * s * 0.97)} -6L${f1((w + 18) * s)} 0`, "", "#8a90ac", 1.6, 1);
        g.path(`M${f1((w + 18) * s)} 2V-7`, "", "#6b7390", 3, 1);
      }
    }
    if (this.k > 0.9) {
      g.path(`M${f1(top)} ${f1(-h)}V${f1(-h - 15)}`, "", "#6b7390", 2.4, 1);
      const f = Math.sin(this.age * 5) * 2;
      g.path(`M${f1(top)} ${f1(-h - 15)}Q${f1(top + 8)} ${f1(-h - 18 + f)} ${f1(top + 16)} ${f1(-h - 12 + f)}L${f1(top)} ${f1(-h - 7)}Z`, "#ff6b7f", "", 0, 1);
    }
  }
}
function campRoom(r) {
  return r.m.x - (r.win ? r.win.l() : 0) > 112 && (r.win ? r.win.l() + r.win.w() : r.U) - r.m.x > 112 && r.H > 170;
}
CLIPS.camp = function* (r) {
  const a = (r.win ? r.win.l() : 0) + 126,
    b = (r.win ? r.win.l() + r.win.w() : r.U) - 126;
  if (b < a || r.H < 170) {
    yield* bedtime(r);
    return;
  }
  const x = clamp(r.m.x, a, b);
  if (Math.abs(x - r.m.x) > 4) yield go(r, x);
  yield CLIPS.yawn(r);
  // It has brought everything.
  r.to({ ear: 1, gx: -6, gy: 5 });
  yield r.w8(350);
  const t = enter(r, new Tent(r));
  t.sag = 0;
  for (const fine of Math.random() < 0.55 ? [false, true] : [true]) {
    // Throws the cloth into the air. It comes down on its head.
    r.to({ sy: 0.8, ear: -0.4 });
    yield r.w8(200);
    r.to({ sy: 1.14, ay: -12, ey: -14, ear: 1 });
    t.open = 0;
    yield slide(r, t, "k", 1.12, 260, out);
    r.to({ ay: 0, ey: 0, gy: -6 });
    yield slide(r, t, "k", 0.46, 320, inn);
    r.kick({ sy: -4 });
    // Something moves around under there.
    for (let i = 0; i < 7; i++) {
      slide(r, t, "lean", (i % 2 ? 1 : -1) * rnd(14, 34), 170);
      r.kick({ b: i % 2 ? 90 : -90 });
      yield slide(r, t, "k", rnd(0.42, 0.62), 170);
    }
    slide(r, t, "lean", 0, 160);
    yield slide(r, t, "k", 1, 230, spring2);
    r.kick({ sy: 2 });
    S.pat();
    if (!fine) {
      // It stands! For a moment.
      yield slide(r, t, "open", 0.75, 260);
      r.to({ oL: 0, oR: 0, c: -1, gy: 0 });
      yield r.w8(700);
      r.to({ oL: 1.5, oR: 1.5, gy: -7 });
      slide(r, t, "lean", 44, 420, inn);
      yield slide(r, t, "k", 0.3, 420, inn);
      r.burst("dust", 2, (i) => ({ floor: 1, x: i ? 150 : -30, vx: i ? 50 : -50, vy: 0, drag: 3, s: 0.9, life: 0.5 }));
      t.open = 0;
      yield r.w8(900);
      slide(r, t, "lean", 0, 200);
    }
  }
  // There is no room for the ear in here.
  r.to({ ear: -0.7, sy: 0.96 });
  yield slide(r, t, "open", 0.8, 300);
  // Pegs.
  for (const s of [-1, 1]) {
    r.to({ gx: 7 * s, gy: 6, [s < 0 ? "lx" : "rx"]: 8 * s });
    for (let i = 0; i < 2; i++) {
      r.to({ [s < 0 ? "ly" : "ry"]: -16 });
      yield r.w8(130);
      r.to({ [s < 0 ? "ly" : "ry"]: 0 });
      S.pat();
      t.lean = 3 * s;
      yield r.w8(110);
      t.lean = 0;
    }
    r.to({ lx: 0, rx: 0 });
  }
  r.to({ gx: 0, gy: 0, oL: 0, oR: 0, c: -1 });
  yield r.w8(600);
  for (const [a, ms] of [[0.4, 50], [0, 90], [0.7, 50], [0.15, 120]]) {
    t.lamp = a;
    yield r.w8(ms);
  }
  yield slide(r, t, "lamp", 1.2, 80, out);
  slide(r, t, "lamp", 1, 300);
  r.to({ oL: 1, oR: 1, gy: -5 });
  yield r.w8(400);
  // Turns round three times, like everybody who goes to bed.
  for (let i = 0; i < 3; i++) {
    yield turn(r, 2, 480);
    r.m.turn = 0;
    r.to({ sy: 0.97 - i * 0.05 });
    r.kick({ bum: 60 });
  }
  if (Math.random() < 0.5) {
    // A noise? Looks out once more.
    yield slide(r, t, "open", 0.2, 300);
    yield r.w8(500);
    r.to({ oL: 1.4, oR: 1.4, gx: 7 });
    yield slide(r, t, "open", 0.62, 160);
    yield r.w8(450);
    r.to({ gx: -7 });
    yield r.w8(550);
    r.to({ gx: 0, oL: 0.6, oR: 0.6 });
  }
  slide(r, t, "open", 0.42, 500);
  r.to({ oL: 0.4, oR: 0.4, sy: 0.9 }, 0.6);
  yield r.w8(700);
  yield slide(r, t, "lamp", 0, 250);
  t.still = true;
  yield* bedtime(r);
};
