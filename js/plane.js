// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The paper plane. It really flies: it has a speed and a direction, steers towards places in the air, gets faster on the
// way down and slower on the way up, and falls out of the sky when it is too slow.
class Glider {
  constructor(r, dir) {
    this.x = r.m.x;
    this.y = r.fl + r.m.y + 28; // of its middle
    this.a = dir > 0 ? 0 : Math.PI; // where it is going, upwards is positive
    this.v = 60;
    this.nose = this.a; // where it points
    this.flip = dir; // 1 the right way up when it goes to the right, -1 when it goes to the left
    this.want = dir;
    this.mode = "run";
    this.t = 0;
    this.dir = dir;
    this.goal = null;
    this.spun = 0;
    this.wob = 0;
    this.roll = 0;
    this.over = false;
    this.dash = 0;
    this.side = 1;
    this.coming = false; // in from above the screen, see arrive.js
  }
  set(mode) {
    this.mode = mode;
    this.t = 0;
    this.spun = 0;
  }
  // Turns towards an angle, at most that fast.
  turnTo(to, rate, h) {
    let d = (to - this.a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    this.a += clamp(d, -rate * h, rate * h);
    return Math.abs(d);
  }
  step(dt, r) {
    const n = 3;
    for (let i = 0; i < n && !this.over; i++) this.part(dt / n, r);
    this.show(r, dt);
  }
  part(h, r) {
    this.t += h;
    const low = r.base + 12;
    if (this.mode === "run") {
      // Along the ground, hopping more and more.
      this.v = Math.min(330, this.v + 420 * h);
      this.x += this.v * h * this.dir;
      const hop = Math.abs(Math.sin(this.t * 13)) * Math.min(1, this.t) * 12;
      this.y = r.fl + 28 + hop;
      const edge = this.dir > 0 ? r.hi : r.lo;
      if (this.t > 0.75 || (this.x - edge) * this.dir > 6) {
        r.ground(null);
        this.set("fly");
        this.v = 340;
        this.a = this.dir > 0 ? 0.5 : Math.PI - 0.5;
      }
      return;
    }
    if (this.mode === "stuck") return;
    if (this.mode === "skid") {
      this.v = Math.max(0, this.v - 420 * h);
      const before = this.x;
      this.x = clamp(this.x + this.v * h * this.dir, r.lo, r.hi);
      if (this.v < 4 || (this.x === before && this.v > 0)) this.over = true;
      return;
    }
    // Heavier on the way up, faster on the way down.
    this.v += (-Math.sin(this.a) * 360 + (330 - this.v) * 1.2) * h;
    this.v = clamp(this.v, 30, 720);
    if (this.mode === "loop") {
      const w = 5.6 * h * this.side;
      this.a += w;
      this.spun += Math.abs(w);
      this.v = Math.max(this.v, 230);
      if (this.spun >= Math.PI * 2) this.set("fly");
    } else if (this.mode === "climb") {
      // Steeper and steeper, until there is nothing left.
      this.turnTo(Math.PI / 2 + 0.12 * this.dir * -1, 2.6, h);
      this.v -= 330 * h;
      if (this.v < 60 || this.y > r.Hh - 130) this.set("stall");
    } else if (this.mode === "stall") {
      // Hangs there, then flutters down like any sheet of paper until the nose is down again.
      this.v = 40;
      this.y -= Math.min(1, this.t * 2.2) * 150 * h;
      this.x += Math.sin(this.t * 7) * 150 * h;
      this.wob = Math.sin(this.t * 14) * 26 * Math.min(1, this.t * 2);
      if (this.t > 0.95 || this.y < low + 120) {
        this.wob = 0;
        this.a = this.dir > 0 ? -1.15 : Math.PI + 1.15;
        this.v = 150;
        this.set("fly");
      }
    } else if (this.goal) {
      const dx = this.goal.x - this.x,
        dy = this.goal.y - this.y,
        near = Math.hypot(dx, dy);
      // In a curve, never on the spot.
      this.turnTo(Math.atan2(dy, dx), Math.min(this.goal.rate || 2.9, this.v / 62), h);
      if (near < (this.goal.r || 80)) this.goal.done = true;
    }
    this.x += Math.cos(this.a) * this.v * h;
    this.y += Math.sin(this.a) * this.v * h;
    // Never out of the screen: it bends away from the sides and the top before that.
    if ((this.x < 120 && Math.cos(this.a) < 0) || (this.x > r.U - 120 && Math.cos(this.a) > 0)) this.turnTo(this.x < 120 ? (Math.sin(this.a) > 0 ? 0.6 : -0.3) : Math.PI - (Math.sin(this.a) > 0 ? 0.6 : -0.3), 9, h);
    if (!this.coming && this.y > r.Hh - 110 && Math.sin(this.a) > 0) this.turnTo(Math.cos(this.a) > 0 ? -0.5 : Math.PI + 0.5, 8, h);
    this.x = clamp(this.x, 62, r.U - 62);
    this.coming = this.coming && this.y > r.Hh - 120;
    if (!this.coming) this.y = Math.min(this.y, r.Hh - 70);
    const land = this.goal && this.goal.land,
      floor = (land && land.w ? land.w.top() : r.base) + 20;
    if (land ? this.y <= floor && Math.sin(this.a) < 0 && (!land.w || land.w.over(this.x, 6)) : this.y < low + 10) {
      if (!land) {
        // Too low: pulls up, just above the ground.
        this.y = low + 10;
        this.turnTo(Math.cos(this.a) > 0 ? 0.35 : Math.PI - 0.35, 14, h);
        return;
      }
      this.y = floor + 8;
      r.ground(land.w || null);
      this.dir = Math.cos(this.a) > 0 ? 1 : -1;
      this.steep = -Math.sin(this.a);
      this.set(land.dart ? "stuck" : "skid");
      if (land.dart) this.over = true;
      else this.a = this.dir > 0 ? 0 : Math.PI;
    }
  }
  show(r, dt) {
    const c = Math.cos(this.a);
    // Right side up, except in a loop. It rolls over for that.
    if (this.mode !== "loop" && Math.abs(c) > 0.35) this.want = Math.sign(c);
    this.flip += (this.want - this.flip) * (1 - Math.exp(-dt / 0.09));
    if (this.roll > 0) this.roll = Math.max(0, this.roll - dt / 0.75);
    const q = this.flip * Math.cos(this.roll * Math.PI * 2);
    r.m.roll = Math.abs(q) < 0.12 ? (q < 0 ? -0.12 : 0.12) : q;
    r.m.x = this.x;
    r.m.y = this.y - 28 - r.fl;
    // The nose needs a moment to follow, or taking off and landing would be one jerk.
    let off = (this.a - this.nose) % (Math.PI * 2);
    if (off > Math.PI) off -= Math.PI * 2;
    if (off < -Math.PI) off += Math.PI * 2;
    this.nose = this.a - off * Math.exp(-dt / 0.045);
    r.m.spin = (-this.nose * 180) / Math.PI + this.wob;
    // A dashed line behind it, the faster the longer.
    this.dash -= dt * this.v;
    if (this.dash < 0 && this.mode !== "skid" && this.mode !== "run" && this.mode !== "stall") {
      this.dash = 30;
      r.fx("dash", { x: 60 - c * 46, y: 82 + Math.sin(this.a) * 46, vy: 0, rot: r.m.spin, s: clamp(this.v / 330, 0.6, 1.6), life: 0.55 });
    }
  }
}

// What it can do up there. g: the glider. Each of them ends somewhere in the air.
const STUNTS = {
  *loop(r, g) {
    r.to({ oL: 1.3, oR: 1.3 });
    g.side = Math.cos(g.a) > 0 ? 1 : -1;
    g.set("loop");
    while (g.mode === "loop" && !g.over) yield r.w8(50);
  },
  *twice(r, g) {
    yield* STUNTS.loop(r, g);
    yield* STUNTS.loop(r, g);
    r.to({ orb: 1, oL: 0.8, oR: 1.2 });
    r.later(1300, () => r.to({ orb: 0, oL: 1, oR: 1 }));
  },
  *roll(r, g) {
    r.to({ oL: 0, oR: 0, c: -1 });
    g.roll = 1;
    yield r.w8(800);
    r.to({ oL: 1, oR: 1 });
  },
  // Too steep. Every plane does that once.
  *stall(r, g) {
    g.dir = Math.cos(g.a) > 0 ? 1 : -1;
    g.set("climb");
    r.to({ oL: 0.7, oR: 0.7, gy: -5 });
    while (g.mode === "climb" && !g.over) yield r.w8(50);
    r.to({ oL: 1.6, oR: 1.6, gy: 6 });
    r.fx("bang", { x: 60, y: 30, vy: -14, s: 1.1, life: 0.6 });
    while (g.mode === "stall" && !g.over) yield r.w8(50);
    r.squeeze = true;
    yield r.w8(450);
    r.squeeze = false;
    r.to({ oL: 1, oR: 1, gy: 0 });
  },
  // Down, and along the ground at full speed.
  *buzz(r, g) {
    const d = g.x < r.U / 2 ? 1 : -1,
      x = clamp(g.x + 260 * d, 130, r.U - 130);
    r.to({ oL: 0.6, oR: 0.6, gx: 5 });
    yield* flyTo(r, g, { x, y: r.base + 46, rate: 4.4, r: 45 });
    g.v = Math.max(g.v, 520);
    r.burst("dust", 3, (i) => ({ x: 60 - 22 * i * d, y: 108, vx: -60 * d, vy: -12, s: 0.8, life: 0.6, floor: true }));
    yield* flyTo(r, g, { x: clamp(x + 330 * d, 130, r.U - 130), y: r.base + 60, rate: 5, r: 70 });
    r.to({ oL: 1, oR: 1, gx: 0 });
  },
};
function* flyTo(r, g, goal) {
  g.goal = goal;
  for (let t = 0; !g.over && !goal.done && t < 3200; t += 50) yield r.w8(50);
}

const LANDS = {
  // Belly first.
  *skid(r, g, d) {
    r.squeeze = true;
    for (let i = 0; !g.over && i < 60; i++) {
      if (i % 2) dust(r, 1, d);
      yield r.w8(50);
    }
    r.squeeze = false;
    yield r.w8(300);
  },
  // Nose first. It sticks, trembles, and has to pull itself out.
  *dart(r, g, d) {
    const a = d > 0 ? 52 : 128;
    r.m.spin = a;
    dust(r, 4);
    S.land(0.8);
    for (let i = 0; i < 10; i++) {
      yield r.tw("spin", a + (i % 2 ? 9 : -9) * (1 - i / 10), 45);
    }
    yield r.tw("spin", a, 40);
    r.to({ oL: 0.5, oR: 1.2 });
    yield r.w8(700);
    r.blink();
    yield r.w8(400);
    for (const k of [1, 1, 2.4]) {
      r.squeeze = true;
      r.tw("y", r.m.y + 5 * k, 110);
      yield r.tw("spin", a - 8 * d * k, 110);
      if (k < 2) {
        r.tw("y", r.m.y - 5 * k, 130);
        yield r.tw("spin", a, 130);
      }
      r.squeeze = false;
      yield r.w8(170);
    }
    dust(r, 4);
  },
};
let lastStunt = "";
// From wherever it is in the air.
function* planeHome(r, g) {
  // And down, on a window if there is one, with the nose first if it feels like it.
  const spots = windowsToStandOn(r).filter((w) => w.w() > 190 && w.top() < r.Hh - 200),
    w = spots.length && Math.random() < 0.6 ? pick(spots) : null,
    a = w ? Math.max(90, w.l() + 70) : 160,
    b = w ? Math.min(r.U - 90, w.l() + w.w() - 70) : r.U - 160,
    dart = Math.random() < 0.35,
    x = clamp(dart || w ? rnd(a, b) : g.x + rnd(200, 400) * (g.x < r.U / 2 ? 1 : -1), a, b);
  yield* planeDown(r, g, x, w, dart);
  if (yield* swagger(r, 0.6)) return;
  r.to({ ear: 1, oL: 0, oR: 0, c: -1 });
  r.jump(170);
  yield r.w8(700);
}
// Down to that place, and out of the plane again. w: a window, or the panel.
function* planeDown(r, g, x, w = null, dart = false) {
  const floor = w ? w.top() : r.base;
  // First to a place from which it comes in at the right angle.
  const s = x > r.U / 2 ? -1 : 1,
    off = dart ? 90 : 300;
  yield* flyTo(r, g, { x: clamp(x + off * s, 130, r.U - 130), y: Math.min(r.Hh - 130, floor + (dart ? 260 : 120)), r: 70 });
  r.to({ gy: 5, oL: 1.2, oR: 1.2 });
  const goal = { x, y: floor - 12, rate: 5, r: 1, land: { w: w && isThere(w) ? w : null, dart } };
  g.goal = goal;
  for (let t = 0; g.mode === "fly" && !g.over && t < 4500; t += 50) {
    // Missed it: the panel is always there.
    if (t > 2500) goal.land.w = null;
    if (Math.hypot(goal.x - g.x, goal.y - g.y) < 26) goal.y = r.base - 60;
    yield r.w8(50);
  }
  if (g.mode === "fly") g.over = true;
  const d = g.dir;
  yield* LANDS[g.mode === "skid" ? "skid" : "dart"](r, g, d);
  r.flight = null;
  // Back to a picture that is not turned round, which looks the same.
  r.m.roll = 1;
  r.face = d;
  if (d < 0) r.m.spin += 180;
  r.m.spin = turned(r.m.spin);
  r.tw("y", 0, 180);
  yield r.tw("spin", 0, 180);
  r.to({ gy: 0, oL: 1, oR: 1 });
  yield r.w8(250);
  yield unfold(r);
  r.face = 1;
}
CLIPS.plane = function* (r) {
  if (r.U < 700 || r.Hh < 420) {
    yield CLIPS.ball(r);
    return;
  }
  let d = r.U - r.m.x > r.m.x ? 1 : -1;
  yield fold(r, "plane");
  faces(r, d);
  // Looks at the sky, and wiggles its tail.
  r.to({ gy: -6, oL: 1.1, oR: 1.1 });
  yield r.w8(350);
  for (const q of [5, -5, 4, 0]) yield r.tw("spin", q, 90);
  if (Math.random() < 0.3) {
    // The first attempt.
    const x = r.m.x;
    yield r.fn("x", 520, (p) => {
      r.m.x = clamp(x + 70 * d * p, r.lo, r.hi);
      r.m.y = Math.sin(p * Math.PI) * 26;
      r.m.spin = mix(-16, 34, p) * d * Math.min(1, p * 6);
    });
    r.m.y = 0;
    dust(r, 3);
    r.squeeze = true;
    yield r.w8(420);
    r.squeeze = false;
    yield r.tw("spin", 0, 200);
    r.to({ oL: 0.6, oR: 0.6, gy: 0 });
    yield r.w8(500);
  }
  yield r.tw("x", clamp(r.m.x - 22 * d, r.lo, r.hi), 260);
  r.to({ oL: 0.8, oR: 0.8, gy: 0 });
  yield r.w8(150);
  const g = new Glider(r, d);
  r.face = 1;
  r.m.roll = d;
  r.m.spin = d > 0 ? 0 : -180;
  r.flight = g;
  while (g.mode === "run") yield r.w8(50);
  r.to({ oL: 1.1, oR: 1.1 });
  const top = Math.min(r.Hh - 170, r.base + 620),
    high = () => rnd(Math.min(r.base + 190, top * 0.6), top);
  // Up, around, and something special now and then.
  const names = Object.keys(STUNTS).filter((n) => n !== lastStunt),
    n = pick([1, 2, 2, 3]);
  yield* flyTo(r, g, { x: clamp(g.x + rnd(260, 420) * d, 180, r.U - 180), y: high() });
  for (let i = 0; i < n && !g.over; i++) {
    lastStunt = names.splice(Math.floor(Math.random() * names.length), 1)[0];
    yield* STUNTS[lastStunt](r, g);
    d = Math.random() < 0.55 ? -Math.sign(Math.cos(g.a)) || 1 : Math.sign(Math.cos(g.a)) || 1;
    yield* flyTo(r, g, { x: clamp(g.x + rnd(280, 620) * d, 180, r.U - 180), y: high(), r: 80 });
  }
  yield* planeHome(r, g);
};

// ---- on the side of a window ----

// Up the side of a window, as far as that can be seen, and what one can do there. Windows behind others have sides, too.
const PERCH = {
  // Straight out, like a flag, for as long as it can.
  *flag(r, d) {
    r.to({ oL: 0.6, oR: 0.6, sy: 1.05 });
    yield r.tw("spin", 84 * d, 420);
    for (let i = 0; i < 9; i++) {
      r.kick({ b: i % 2 ? 34 : -34 });
      if (i === 4) sweat(r, -d);
      yield r.w8(120);
    }
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(500);
    yield r.tw("spin", 0, 320);
  },
  // Hangs by one corner and looks at what there is.
  *dangle(r, d) {
    const A = d > 0 ? "e" : "a";
    r.to({ [A + "x"]: 10 * d, [A + "y"]: -24, sy: 1.14, ly: 8, ry: 8 });
    for (let i = 0; i < 6; i++) {
      r.to({ b: i % 2 ? 12 : -12, gx: i % 2 ? 7 : -7, gy: i % 3 ? 2 : -5 }, 0.6);
      yield r.w8(360);
    }
    r.to({ [A + "x"]: 0, [A + "y"]: 0, b: 0, ly: 0, ry: 0 });
  },
  // Leans over and looks at what is in front of the window, or in it.
  *looks(r, d) {
    r.to({ b: 17 * d, t: 6 * d, gx: 8 * d, oL: 1.25, oR: 1.25, ear: 1.1 }, 0.6);
    yield r.w8(900);
    r.blink();
    yield r.w8(600);
    r.to({ b: -8 * d, t: 0, gx: -7 * d, oL: 0.8, oR: 1.1 });
    yield r.w8(700);
    r.to({ b: 0, gx: 0 });
  },
};
CLIPS.perch = function* (r) {
  const p = pickSide(r);
  if (!p) {
    yield CLIPS.walk(r);
    return;
  }
  const { w, d } = p;
  yield go(r, p.x, { v: 150, rate: 14 });
  if (!isThere(w) || Math.abs((d > 0 ? w.r.x : w.r.x + w.r.fullW) - 27 * d - p.x) > 4 || !sideFree(w, d, p.from, p.to)) return;
  r.tgt = w;
  r.to({ gy: -7, gx: 3 * d, ear: 1 });
  yield r.w8(300);
  const from = p.from - r.fl,
    to = p.to - r.fl - 80;
  if (from > 16) {
    yield launch(r, from + 24);
    S.pat();
    r.kick({ b: 90 * d });
    yield r.w8(300);
  }
  const at = Math.max(r.m.y + 10, rnd(mix(from, to, 0.5), to));
  r.side = d;
  yield scaleTo(r, at, d);
  const names = Object.keys(PERCH);
  for (let i = 0, n = pick([1, 1, 2]); i < n; i++) yield* PERCH[names.splice(Math.floor(Math.random() * names.length), 1)[0]](r, d);
  // Down as on a pole, or simply lets go.
  if (Math.random() < 0.6) {
    r.to({ sy: 1.1, oL: 1.2, oR: 1.2, gy: 6, ear: 1.2, lx: 5 * d, rx: 5 * d });
    const end = Math.max(0, from);
    yield r.tw("y", end, 200 + (r.m.y - end) * 2.1, inn);
    r.to({ lx: 0, rx: 0 });
  }
  r.tgt = null;
  r.side = 0;
  if (r.m.y > 6) yield CLIPS.fall(r, true);
  else {
    r.m.y = 0;
    dust(r, 4);
    r.to({ sy: 0.8, gy: 0, ear: 0 });
    yield r.w8(180);
  }
  rest(r);
  yield r.w8(200);
};
