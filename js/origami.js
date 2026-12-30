// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Animals that Tab folds itself into. Unlike the boat and the plane they can move once they are folded: live() gives
// their parts for a pose (a to d, what they mean is different for each of them), eyes() where the eyes are then.
const sides = (f) => [-1, 1].reduce((all, s) => all.concat(f(s)), []);
// Folded into a small packet first. The last step opens it.
const PACKET = [
    { line: [60, 72, 0, -1], c: WH },
    { line: [60, 72, -D, -D], c: FO },
    { line: [60, 72, D, -D], c: SH },
    { line: [46, 90, -1, 0], c: FO },
    { line: [74, 90, 1, 0], c: SH },
    { open: 1 },
  ],
  PACKET_EYES = [
    [46, 82, 74, 82, 1],
    [47, 92, 73, 92, 0.9],
    [48, 94, 72, 94, 0.85],
    [50, 96, 70, 96, 0.78],
    [53, 97, 69, 97, 0.66],
    [54, 98, 67, 98, 0.6],
  ];

// a: legs stretched, as in a jump. b: crouching. c: throat blown up.
FORM.frog = {
  cy: 92,
  gaze: 0.5,
  path: PACKET_EYES,
  ops: PACKET,
  eyes: ({ a, b }) => {
    const y = 69 + 9 * b - 8 * a;
    return [45, y, 75, y, 0.78];
  },
  live({ a, b, c }) {
    const y = 9 * b - 8 * a,
      wide = 1 + 0.07 * b - 0.06 * a,
      X = (q) => 60 + q * wide;
    return [
      ...sides((s) => {
        const knee = [mix(X(41 * s), 60 + 20 * s, a), mix(84 + 7 * b, 122, a)],
          foot = [mix(X(27 * s), 60 + 23 * s, a), mix(108, 146, a)],
          toe = [mix(X(49 * s), 60 + 31 * s, a), mix(110, 161, a)];
        return [
          { c: SH, p: [knee, foot, [foot[0] - 9 * s, foot[1] - 12]] },
          { c: FO, p: [[X(12 * s), 88 + y], knee, [X(17 * s), 107 + y * 0.6]] },
          { c: FO, p: [foot, toe, [mix(X(34 * s), 60 + 20 * s, a), mix(102, 154, a)]] },
        ];
      }),
      { c: WH, p: [[60, 70 + y], [X(27), 80 + y], [X(30), 94 + y], [X(19), 108 + y * 0.2], [X(-19), 108 + y * 0.2], [X(-30), 94 + y], [X(-27), 80 + y]] },
      { c: SH, p: [[X(-19), 108 + y * 0.2], [X(-12), 98 + y], [X(12), 98 + y], [X(19), 108 + y * 0.2]] },
      // The throat.
      ...(c > 0.02 ? [{ c: "#ffd3de", p: [[X(-15 - 5 * c), 95 + y], [X(15 + 5 * c), 95 + y], [X(17 + 7 * c), 98 + 6 * c + y], [X(10 + 4 * c), 99 + 12 * c + y], [X(-10 - 4 * c), 99 + 12 * c + y], [X(-17 - 7 * c), 98 + 6 * c + y]] }] : []),
      ...sides((s) => [
        { c: FO, p: [[X(4 * s), 77 + y], [X(8 * s), 62 + y], [X(16 * s), 56 + y], [X(25 * s), 64 + y], [X(26 * s), 81 + y]] },
        // Arms: on the ground, or reaching forward.
        { c: FO, p: [[X(15 * s), 96 + y], [X(mix(30, 40, a) * s), mix(110, 80, a)], [X(mix(14, 33, a) * s), mix(110, 89, a)]] },
      ]),
      { c: INK, line: 2.6, p: [[X(-22), 88 + y], [X(-12), 92 + y - 1.5 * c], [60, 93 + y - 2 * c], [X(12), 92 + y - 1.5 * c], [X(22), 88 + y]] },
    ];
  },
};
// a: wings, 1 up and -1 down. b: neck drawn in. c: tail up.
FORM.crane = {
  cy: 86,
  rest: { a: 0.8, b: 0, c: 0, d: 0 }, // with its wings up one sees all of them
  gaze: 0.25,
  path: PACKET_EYES,
  ops: PACKET,
  eyes: ({ a, b }) => {
    const y = 49 + 16 * b;
    return [94 - 5 * b, y, 103 - 5 * b, y + 1, 0.46];
  },
  live({ a, b, c }) {
    const tip = 84 - 60 * a,
      back = 38 + 16 * Math.abs(a),
      hx = 97 - 5 * b,
      hy = 48 + 16 * b;
    return [
      { c: "#c3cdff", p: [[46, 82], [72, 80], [back + 10, mix(tip, 80, 0.12) - 3]] },
      { c: FO, p: [[46, 82], [52, 95], [2, 66 - 18 * c], [8, 70 - 18 * c]] },
      { c: SH, p: [[68, 98], [84, 84], [hx + 4, hy + 6], [hx - 8, hy - 1]] },
      { c: WH, p: [[40, 82], [60, 75], [84, 80], [78, 97], [62, 105], [48, 98]] },
      { c: SH, p: [[48, 98], [62, 88], [78, 97], [62, 105]] },
      { c: WH, p: [[hx - 13, hy - 6], [hx + 2, hy - 10], [hx + 12, hy - 1], [hx + 8, hy + 9], [hx - 6, hy + 8]] },
      { c: "#ffc56b", p: [[hx + 11, hy - 3], [hx + 27, hy + 5], [hx + 9, hy + 8]] },
      { c: "#ff9db2", p: [[hx - 8, hy - 8], [hx, hy - 16], [hx + 5, hy - 8]] },
      { c: WH, p: [[42, 85], [78, 82], [back + 4, tip]] },
      { c: SH, p: [[42, 85], [58, 84], [back + 4, tip]] },
    ];
  },
};
// a, b: how far the left and the right claw are open. c: where the legs are in their step. d: claws raised.
FORM.crab = {
  cy: 96,
  gaze: 0.55,
  path: PACKET_EYES,
  ops: PACKET,
  eyes: ({ d }) => [47, 68 - 3 * d, 73, 68 - 3 * d, 0.72],
  live({ a, b, c, d }) {
    const claw = (s, open) => {
      const x = 60 + (45 + 3 * d) * s,
        y = 82 - 24 * d,
        at = (deg, l) => {
          const q = ((-90 + deg * s) * Math.PI) / 180;
          return [x + Math.cos(q) * l, y + Math.sin(q) * l];
        },
        o = 5 + 31 * open;
      return [
        { c: SH, p: [[60 + 27 * s, 90], [60 + 30 * s, 97], [x + 4 * s, y + 4], [x - 4 * s, y - 2]] },
        { c: FO, p: [[x, y + 4], at(20 + o + 34, 14), at(20 + o, 28), at(22, 8)] },
        { c: WH, p: [[x, y + 4], at(20 - o - 38, 13), at(20 - o, 25), at(18, 8)] },
      ];
    };
    return [
      ...sides((s) =>
        [0, 1, 2].map((i) => {
          const q = c + i * 2.1 + (s > 0 ? Math.PI : 0),
            up = Math.max(0, Math.sin(q)) * 7,
            fwd = Math.cos(q) * 4;
          return { c: i % 2 ? FO : SH, p: [[60 + (15 + 7 * i) * s, 100], [60 + (31 + 8 * i) * s + fwd, 96 - up + i], [60 + (33 + 10 * i) * s + fwd, 110 - up]] };
        }),
      ),
      ...claw(-1, a),
      ...claw(1, b),
      ...sides((s) => ({ c: SH, p: [[60 + 9 * s, 86], [60 + 16 * s, 86], [60 + 15 * s, 68 - 3 * d], [60 + 11 * s, 68 - 3 * d]] })),
      { c: WH, p: [[26, 90], [40, 81], [80, 81], [94, 90], [82, 107], [38, 107]] },
      { c: FO, p: [[40, 81], [80, 81], [70, 89], [50, 89]] },
      { c: SH, p: [[38, 107], [50, 98], [70, 98], [82, 107]] },
      { c: INK, line: 2.4, p: [[52, 94], [57, 96.5], [63, 96.5], [68, 94]] },
    ];
  },
};

// ---- the frog ----

// A fly. It buzzes around where it likes, and sits down now and then.
class Bug extends Actor {
  constructor(x, y) {
    super(x, y);
    this.tx = x;
    this.ty = y;
    this.vx = this.vy = 0;
    this.home = [x, y];
    this.sits = false;
    this.next = 0;
    this.face = 1;
  }
  size() {
    return [16, 14, 16, 17];
  }
  step(dt) {
    if (this.leaving) {
      this.x += 260 * dt * (this.vx < 0 ? -1 : 1);
      this.y += 320 * dt;
      if (this.age > this.end) this.gone = true;
      return;
    }
    if (this.caught || this.sits) return;
    if (this.age > this.next) {
      this.next = this.age + rnd(0.18, 0.6);
      this.tx = this.home[0] + rnd(-70, 70);
      this.ty = Math.max(30, this.home[1] + rnd(-34, 40));
    }
    this.vx += ((this.tx - this.x) * 26 - this.vx * 4.2) * dt;
    this.vy += ((this.ty - this.y) * 26 - this.vy * 4.2) * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.end = this.age + 1.2;
  }
  paint(g) {
    this.still2 = this.sits || this.caught;
    this.face = nears(this.face, this.vx < 0 ? -1 : 1, 20, 0.016);
    g.turn(clamp(this.vx * 0.06, -24, 24), 0, 0);
    g.size(this.face * 0.85, 0.85);
    drawGnat(g, this, false);
  }
}
// The tongue, from the mouth of the frog to wherever it goes.
class Tongue extends Actor {
  constructor(r) {
    super(r.m.x, r.fl + 18);
    this.to = [0, 0]; // from the mouth
    this.k = 0;
    this.slack = 0;
  }
  size() {
    const x = Math.abs(this.to[0]) + 14,
      y = Math.abs(this.to[1]) + 14;
    return [x, y, x, y];
  }
  step(dt, r) {
    this.x = r.m.x;
    this.y = r.fl + r.m.y - r.y + 18 - 9 * r.m.pb;
    if (this.leaving) this.k = Math.max(0, this.k - dt * 8);
  }
  paint(g) {
    if (this.k < 0.02) return;
    const x = this.to[0] * this.k,
      y = -this.to[1] * this.k;
    g.path(`M0 0Q${f1(x * 0.5)} ${f1(y * 0.5 + this.slack)} ${f1(x)} ${f1(y)}`, "", "#e8577a", 7, 1);
    g.path(`M0 0Q${f1(x * 0.5)} ${f1(y * 0.5 + this.slack)} ${f1(x)} ${f1(y)}`, "", "#ff8fa8", 4.4, 1);
    g.oval(x, y, 5.6, 5.2, "#ff8fa8", "#e8577a", 1.4, 1);
  }
}
function* croak(r, n) {
  for (let i = 0; i < n; i++) {
    r.to({ oL: 0.45, oR: 0.45, sy: 1.04 });
    yield r.tw("pc", 1, 240, out);
    r.fx("note", { x: i % 2 ? 96 : 24, y: 58, vx: i % 2 ? 14 : -14, vy: -26, sway: 5, s: 0.9, life: 1.1 });
    yield r.w8(130);
    r.to({ sy: 0.96 });
    yield r.tw("pc", 0, 150);
    yield r.w8(110);
  }
  r.to({ oL: 1, oR: 1, sy: 1 });
}
// One jump, from here to there. top: height it has to reach above where it is, for a window.
function* frogJump(r, x1, o = {}) {
  const x0 = r.m.x,
    y0 = r.m.y,
    y1 = o.y || 0,
    d = Math.sign(x1 - x0) || 1,
    peak = Math.max(y0, y1) + (o.peak || 40 + Math.abs(x1 - x0) * 0.28);
  r.to({ gx: 5 * d, gy: y1 > 40 ? -6 : -1, b: 0 });
  yield r.tw("pb", 1, o.quick ? 110 : 190);
  yield r.w8(o.quick ? 50 : 130);
  S.glide();
  if (y0 < 4) dust(r, 2);
  const up = Math.sqrt((2 * (peak - y0)) / G),
    down = Math.sqrt((2 * (peak - y1)) / G),
    ms = (up + down) * 1150,
    q = up / (up + down);
  r.tw("pb", 0, 90);
  r.tw("pa", 1, 110, out);
  r.later(ms * 0.62, () => r.tw("pa", 0, ms * 0.3));
  r.tw("spin", 15 * d, ms * 0.3);
  r.later(ms * 0.45, () => r.tw("spin", -9 * d, ms * 0.5));
  yield r.fn("path", ms, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.y = p < q ? mix(y0, peak, 1 - (1 - p / q) ** 2) : mix(peak, y1, ((p - q) / (1 - q)) ** 2);
  });
  if (o.onto) r.ground(o.onto);
  r.m.y = 0;
  r.m.pa = 0;
  r.tws.delete("spin");
  r.tw("spin", 0, 90);
  r.tw("pb", 0.9, 60, out);
  r.kick({ sy: -3 });
  S.land(0.8);
  dust(r, 4);
  yield r.w8(110);
  yield r.tw("pb", 0, 170);
}
// A window top that is near enough for one big jump.
function frogPlace(r) {
  const near = windowsToStandOn(r).filter((w) => {
    if (w === r.win) return false;
    const x = clamp(r.m.x, w.l() + 50, w.l() + w.w() - 50),
      rise = w.top() - r.fl;
    return w.w() > 120 && Math.abs(x - r.m.x) < 380 && rise < 430 && rise > -500;
  });
  return near.length ? pick(near) : null;
}
const FROG = {
  // Waits for a fly, without moving. Nearly.
  *hunt(r) {
    const d = freeSide(r),
      bug = enter(r, new Bug(clamp(r.m.x + 170 * d, 30, r.U - 30), r.fl + 250));
    bug.home = [clamp(r.m.x + rnd(60, 110) * d, 40, r.U - 40), r.fl + rnd(95, 130)];
    const t = enter(r, new Tongue(r));
    for (let i = 0, n = rnd(26, 44); i < n; i++) {
      watch(r, bug.x, bug.y, { oL: i > n - 12 ? 0.6 : 1.15, oR: i > n - 12 ? 0.6 : 1.15 });
      if (i === 14) r.tw("pb", 0.6, 500);
      yield r.w8(70);
    }
    for (let n = 0; n < 3; n++) {
      const miss = n < 2 && Math.random() < 0.45;
      t.to = [bug.x + (miss ? rnd(22, 40) * pick([-1, 1]) : 0) - t.x, bug.y + (miss ? 24 : 0) - t.y];
      r.to({ sy: 1.08, oL: 1.4, oR: 1.4 }, 1.7);
      if (!miss) bug.caught = true;
      yield r.fn("tongue", 70, (p) => { t.k = p; });
      S.pat();
      if (!miss) {
        r.fn("bug", 130, (p) => {
          bug.x = t.x + t.to[0] * t.k;
          bug.y = t.y + t.to[1] * t.k;
        });
        yield r.fn("tongue", 130, (p) => { t.k = 1 - p; });
        bug.gone = true;
        r.to({ oL: 0, oR: 0, c: 0.7, sy: 0.86, gx: 0, gy: 0 });
        yield r.w8(160);
        // It is still moving.
        for (let i = 0; i < 5; i++) {
          r.to({ oL: 1.2, oR: 1.2 });
          r.kick({ b: i % 2 ? 60 : -60 });
          yield r.tw("pc", i % 2 ? 0.2 : 0.55, 90);
        }
        yield r.tw("pc", 0, 120);
        r.to({ oL: 0, oR: 0, c: -1, sy: 1.04 });
        yield r.w8(600);
        r.fx("bubble", { x: 60, y: 82, vy: -30, s: 0.5, life: 0.9 });
        r.kick({ sy: -2 });
        r.to({ oL: 1.1, oR: 1.1, sy: 1 });
        yield r.w8(500);
        break;
      }
      // Missed: it sticks to nothing, and comes back faster than it went.
      t.slack = 16;
      yield r.w8(140);
      yield r.fn("tongue", 100, (p) => { t.k = 1 - p; });
      t.slack = 0;
      r.squeeze = true;
      r.kick({ b: -130 * d, sy: -4 });
      yield r.w8(300);
      r.squeeze = false;
      r.to({ oL: 0.6, oR: 1.1, sy: 1 });
      for (let i = 0; i < 9; i++) {
        watch(r, bug.x, bug.y);
        yield r.w8(80);
      }
    }
    t.leave();
    bug.leave();
  },
  // A concert. Nobody has asked for one.
  *sing(r) {
    yield* croak(r, pick([3, 4, 5]));
    yield r.w8(350);
    r.to({ gx: 6 });
    yield r.w8(420);
    r.to({ gx: -6 });
    yield r.w8(420);
    r.to({ gx: 0, oL: 0, oR: 0, c: -1 });
    yield r.w8(350);
    yield r.tw("pb", 0.7, 250);
    yield r.w8(200);
    yield r.tw("pb", 0, 250);
  },
  *tour(r) {
    const a = r.m.x,
      d = freeSide(r),
      n = Math.max(1, Math.min(4, Math.floor(roomAt(r, d) / 110)));
    for (let i = 1; i <= n; i++) yield* frogJump(r, clamp(a + d * 110 * i, r.lo, r.hi), { quick: i > 1 });
    yield* croak(r, 1);
    for (let i = n - 1; i >= 0; i--) yield* frogJump(r, clamp(a + d * 110 * i, r.lo, r.hi), { quick: 1 });
  },
  // All the way up in one go.
  *high(r) {
    const w = frogPlace(r);
    if (!w) {
      yield* FROG.tour(r);
      return;
    }
    const k = Math.min(50, w.w() / 2),
      x = clamp(r.m.x, w.l() + k, w.l() + w.w() - k),
      rise = w.top() - r.fl;
    r.tgt = w;
    watch(r, x, w.top());
    yield r.w8(400);
    for (const q of [0.5, 0.8]) {
      yield r.tw("pb", q, 120);
      yield r.tw("pb", q - 0.3, 100);
    }
    yield* frogJump(r, x, { y: rise, peak: 60, onto: w });
    r.tgt = null;
    r.proud = Clock.now;
    yield* croak(r, 2);
  },
};
CLIPS.frog = function* (r) {
  yield fold(r, "frog");
  r.to({ oL: 1.1, oR: 1.1 });
  yield* croak(r, 1);
  const acts = Object.keys(FROG).sort(() => Math.random() - 0.5);
  if (Math.random() < 0.6) acts.unshift("hunt");
  const done = [];
  for (const n of acts) {
    if (done.includes(n)) continue;
    done.push(n);
    yield* FROG[n](r);
    yield r.w8(300);
    if (done.length > 1) break;
  }
  yield unfold(r);
  // Some of it is still a frog.
  if (Math.random() < 0.5) {
    r.fx("note", { x: 92, y: 40, vy: -24, sway: 5, s: 0.9, life: 1.1 });
    r.kick({ sy: -4 });
    r.to({ oL: 1.5, oR: 1.5 });
    yield r.w8(700);
  }
  yield* swagger(r, 0.3);
};

// ---- the crane ----

// Flies with wings: steers softly from place to place, beats them harder on the way up, and sails on the way down.
class Wings {
  constructor(r) {
    this.x = r.m.x;
    this.y = r.fl + r.m.y + 24;
    this.vx = 0;
    this.vy = 40;
    this.goal = [this.x, this.y];
    this.beat = Math.PI / 2;
    this.lazy = 0;
    this.face = r.face;
    this.max = 250;
    this.coming = false; // in from above the screen, see arrive.js
  }
  near(n) {
    return Math.hypot(this.goal[0] - this.x, this.goal[1] - this.y) < n;
  }
  step(dt, r) {
    const dx = this.goal[0] - this.x,
      dy = this.goal[1] - this.y,
      far = Math.hypot(dx, dy) || 1,
      want = Math.min(this.max, far * 2.4),
      k = 1 - Math.exp(-dt / 0.42);
    this.vx += ((dx / far) * want - this.vx) * k;
    this.vy += ((dy / far) * want - this.vy) * k;
    // Every beat lifts it a little.
    const work = clamp(0.55 + this.vy / 190 + (far < 60 ? 0.5 : 0), 0, 1.4);
    this.lazy += (work - this.lazy) * (1 - Math.exp(-dt / 0.2));
    this.beat += dt * (5 + 9 * this.lazy);
    this.x = clamp(this.x + this.vx * dt, 74, r.U - 74);
    this.y = Math.max(r.base + 18, this.y + (this.vy + Math.cos(this.beat) * 46 * this.lazy) * dt);
    this.coming = this.coming && this.y > r.Hh - 90;
    if (!this.coming) this.y = Math.min(this.y, r.Hh - 90);
    if (Math.abs(this.vx) > 26) this.face += (Math.sign(this.vx) - this.face) * (1 - Math.exp(-dt / 0.13));
    r.face = Math.abs(this.face) < 0.1 ? (this.face < 0 ? -0.1 : 0.1) : this.face;
    // From however it was sitting there into the beat of its wings.
    const near = 1 - Math.exp(-dt / 0.035);
    r.m.pa += (mix(0.16, Math.sin(this.beat), clamp(this.lazy, 0, 1)) - r.m.pa) * near;
    r.m.pb += (clamp(-this.vy / 500, 0, 0.5) - r.m.pb) * near;
    r.m.pc += (clamp(this.vy / 400, -0.3, 0.4) - r.m.pc) * near;
    r.m.spin += (clamp(-this.vy * 0.09, -24, 20) * clamp(this.face * 2.5, -1, 1) - r.m.spin) * near;
    r.m.x = this.x;
    r.m.y = this.y - 24 - r.fl;
  }
}
function* craneTo(r, w, x, y, near = 60, ms = 5000) {
  w.goal = [clamp(x, 90, r.U - 90), clamp(y, r.base + 40, r.Hh - 110)];
  yield* until(r, () => w.near(near), ms);
}
CLIPS.crane = function* (r) {
  yield fold(r, "crane");
  faces(r, freeSide(r));
  // Preens itself, tries its wings.
  yield r.tw("pb", 0.9, 350);
  r.to({ oL: 0, oR: 0, c: 0.5 });
  for (let i = 0; i < 3; i++) {
    yield r.tw("pa", 0.2, 130);
    yield r.tw("pa", -0.1, 130);
  }
  r.to({ oL: 1.1, oR: 1.1 });
  yield r.tw("pb", 0, 300);
  for (const q of [0.95, -0.5, 1, -0.7, 1]) {
    yield r.tw("pa", q, 120);
    if (q < 0) dust(r, 2);
  }
  r.ground(null);
  const w = new Wings(r),
    a = r.m.x,
    top = Math.min(r.Hh - 150, r.base + 560),
    d = r.face > 0 ? 1 : -1;
  r.flight = w;
  // Up, and then what cranes do: wide curves, a dance in the air, a visit.
  yield* craneTo(r, w, a + 190 * d, r.base + rnd(190, 300));
  for (let i = 0, n = pick([2, 3, 4]); i < n; i++) yield* craneTo(r, w, rnd(0.12, 0.88) * r.U, rnd(Math.min(170, top * 0.5), top), 90);
  if (Math.random() < 0.6) {
    // Draws a heart with its flight, feathers and all.
    const x = w.x,
      y = Math.min(w.y, top - 60);
    r.to({ oL: 0, oR: 0, c: -0.6 });
    w.max = 210;
    for (const [u, v] of [[46, 40], [84, 8], [44, -50], [0, -92], [-44, -50], [-84, 8], [-46, 40], [0, 12]]) {
      const hx = clamp(x + u, 90, r.U - 90);
      yield* craneTo(r, w, hx, y + v, 34, 900);
      r.fx("heart", { x: 60, y: 86, vy: -6, s: 0.55, life: 1.6 });
    }
    w.max = 250;
    r.to({ oL: 1, oR: 1 });
  }
  // Down, where it is nice.
  const spots = windowsToStandOn(r).filter((v) => v.w() > 150 && v.top() < r.Hh - 180);
  let on = spots.length && Math.random() < 0.75 ? pick(spots) : null;
  const x = on ? clamp(w.x, Math.max(90, on.l() + 60), Math.min(r.U - 90, on.l() + on.w() - 60)) : clamp(a, 90, r.U - 90);
  yield* craneDown(r, w, x, on);
  // Bows.
  r.to({ oL: 0, oR: 0, c: 0.5 });
  r.tw("pc", 0.5, 400);
  yield r.tw("pb", 1, 400);
  yield r.w8(500);
  yield r.tw("pb", 0, 350);
  yield unfold(r);
  r.face = 1;
  if (yield* swagger(r, 0.4)) return;
  r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
  yield r.w8(600);
};
// Down to that place. on: a window, or the panel.
function* craneDown(r, w, x, on) {
  yield* craneTo(r, w, x, (on ? on.top() : r.base) + 110, 40);
  if (on && !isThere(on)) on = null;
  w.max = 110;
  yield* craneTo(r, w, x, (on ? on.top() : r.base) + 26, 9, 3000);
  r.flight = null;
  if (on && !(isThere(on) && on.over(r.m.x, 10))) on = null;
  r.ground(on);
  yield r.tw("y", 0, 60 + Math.max(0, r.m.y) * 4);
  r.tw("spin", 0, 200);
  for (const q of [0.9, -0.4, 0.7, -0.2, 0.15]) yield r.tw("pa", q, 110);
  dust(r, 2);
  yield faces(r, r.face > 0 ? 1 : -1);
}

// ---- the crab ----

// Sideways, of course.
function* scuttle(r, x, v = 190) {
  const n = x - r.m.x,
    from = r.m.pc;
  if (Math.abs(n) < 5) return;
  r.to({ t: clamp(n, -4, 4), gx: 6 * Math.sign(n) });
  r.fn("pc", (Math.abs(n) / v) * 1000, (p) => {
    r.m.pc = from + (n / 13) * p;
  });
  yield r.tw("x", x, (Math.abs(n) / v) * 1000, lin);
  r.to({ t: 0, gx: 0 });
}
function* snap(r, s, n = 1) {
  const k = s < 0 ? "pa" : "pb";
  for (let i = 0; i < n; i++) {
    yield r.tw(k, 1, 90);
    yield r.tw(k, 0, 45, inn);
    S.pat();
    r.kick({ t: 24 * s });
    yield r.w8(60);
  }
}
const CRAB = {
  // Left, right, left. With castanets.
  *dance(r) {
    const a = r.m.x;
    r.tw("pd", 1, 200);
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({ sy: i % 2 ? 1.05 : 0.95, oL: 0, oR: 0, c: -1 });
      yield* scuttle(r, clamp(a + 24 * s, r.lo, r.hi), 260);
      yield* snap(r, s);
      if (i % 3 === 2) r.fx("note", { x: 60 + 44 * s, y: 40, vx: 12 * s, vy: -26, sway: 5, s: 0.9, life: 1.1 });
    }
    r.to({ sy: 1, oL: 1, oR: 1 });
    yield r.tw("pd", 0, 250);
    yield* scuttle(r, a);
  },
  // Something is there. Nobody is there. To be on the safe side.
  *guards(r) {
    r.to({ oL: 0.6, oR: 0.6, brow: 1 });
    yield r.tw("pd", 1, 140, out);
    for (const s of [-1, 1, -1]) {
      r.to({ gx: 8 * s });
      yield* snap(r, s, 2);
      yield* scuttle(r, clamp(r.m.x + 34 * s, r.lo, r.hi), 330);
    }
    r.to({ brow: 0, oL: 1.2, oR: 1.2, gx: 0 });
    yield r.w8(500);
    yield r.tw("pd", 0, 300);
  },
  // Takes hold of the edge of a window, or of its own claw.
  *pinches(r) {
    const side = r.win ? (r.m.x > (r.lo + r.hi) / 2 ? 1 : -1) : pick([-1, 1]);
    if (r.win) {
      yield* scuttle(r, side > 0 ? r.hi : r.lo, 230);
      r.to({ t: 8 * side, gx: 7 * side, gy: 6 });
      yield r.tw("pd", 0.1, 200);
      yield* snap(r, side);
      // It does not let go. Why does it not let go?
      for (let i = 0; i < 8; i++) {
        r.kick({ b: i % 2 ? 60 : -60 });
        yield r.tw("x", r.m.x - side * (i % 2 ? -5 : 6), 70);
      }
      yield r.tw("x", clamp(r.m.x - 50 * side, r.lo, r.hi), 180, out);
      yield r.tw("spin", -170 * side, 260);
      dust(r, 3);
    } else {
      // Its own. That hurts.
      r.to({ gx: 7 * side, gy: -3, oL: 0.8, oR: 0.8 });
      yield r.tw("pd", 0.6, 250);
      yield* snap(r, -side);
      r.to({ oL: 1.7, oR: 1.7 });
      r.fx("bang", { x: 60, y: 42, vy: -14, s: 1.2, life: 0.7 });
      r.jump(260);
      yield r.w8(400);
      r.squeeze = true;
      for (let i = 0; i < 6; i++) {
        r.kick({ t: i % 2 ? 70 : -70 });
        yield r.w8(70);
      }
      r.squeeze = false;
      yield r.tw("spin", -170 * side, 300);
      dust(r, 3);
    }
    // On its back. The legs go on.
    r.to({ t: 0, gx: 0, gy: 0, oL: 1.3, oR: 1.3 });
    r.fn("pc", 1500, (p) => { r.m.pc = p * 26; });
    for (let i = 0; i < 5; i++) {
      r.tw("pa", i % 2, 260);
      yield r.tw("pb", i % 2 ? 0 : 1, 280);
    }
    r.tw("pb", 0, 100);
    r.tw("pa", 0, 100);
    yield r.tw("spin", -360 * side, 320);
    r.m.spin = 0;
    r.kick({ sy: -3 });
    r.to({ oL: 0.6, oR: 1, sy: 1 });
    yield r.tw("pd", 0, 200);
    yield r.w8(300);
  },
  // Digs itself in, until only the eyes look out.
  *digs(r) {
    r.to({ h: 34 }, 0.6);
    for (let i = 0; i < 8; i++) {
      r.fn("pc", 90, (p) => { r.m.pc += 0.5; });
      r.burst("dust", 2, (k) => ({ floor: 1, x: k ? 100 : 20, vx: k ? 60 : -60, vy: 0, drag: 3, s: 0.7, life: 0.5 }));
      yield r.w8(90);
    }
    r.to({ gx: -7 });
    yield r.w8(700);
    r.to({ gx: 7 });
    yield r.w8(700);
    const x = clamp(r.m.x + 120 * freeSide(r), r.lo, r.hi);
    yield* scuttle(r, x, 90);
    r.to({ oL: 0.1, oR: 0.1 });
    yield r.w8(400);
    r.to({ oL: 1.3, oR: 1.3, h: 0 }, 1.8);
    r.jump(220);
    r.tw("pd", 1, 120);
    yield r.w8(250);
    yield* snap(r, 1);
    yield* snap(r, -1);
    yield r.tw("pd", 0, 250);
  },
};
CLIPS.crab = function* (r) {
  yield fold(r, "crab");
  r.to({ oL: 1.2, oR: 1.2 });
  yield* snap(r, -1);
  yield* snap(r, 1);
  if (Math.random() < 0.3) {
    yield* crabRave(r);
    yield unfold(r);
    yield* swagger(r, 0.6);
    return;
  }
  const acts = Object.keys(CRAB).sort(() => Math.random() - 0.5);
  for (let i = 0; i < 2; i++) {
    const d = freeSide(r);
    yield* scuttle(r, clamp(r.m.x + rnd(70, 190) * d, r.lo, r.hi));
    yield r.w8(200);
    yield* CRAB[acts[i]](r);
    yield r.w8(300);
  }
  yield unfold(r);
  // Goes on sideways for a bit before it notices.
  const x = r.m.x;
  r.to({ gx: 0, oL: 1, oR: 1 });
  for (let i = 0; i < 3; i++) {
    r.to({ lx: i % 2 ? -8 : 8, rx: i % 2 ? 8 : -8 });
    yield r.tw("x", clamp(x + 14 * (i + 1), r.lo, r.hi), 110);
  }
  r.to({ lx: 0, rx: 0, gy: 6, oL: 1.2, oR: 1.2 });
  yield r.w8(500);
};
