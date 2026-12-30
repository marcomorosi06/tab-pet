// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How far the sheet reaches from its middle when it is turned by a degrees: left, right, below and above. wide: with the
// folded corner up and flapping, as in the air.
const SHEET = [
    [-37, 36],
    [37, 36],
    [-33, -40],
    [33, -40],
  ],
  FLAPPING = [
    [-43, 39],
    [43, 39],
    [-38, -44],
    [44, -62],
  ];
function extent(a, wide) {
  const c = Math.cos((a * Math.PI) / 180),
    s = Math.sin((a * Math.PI) / 180),
    p = wide ? FLAPPING : SHEET,
    x = p.map((q) => q[0] * c - q[1] * s),
    y = p.map((q) => q[0] * s + q[1] * c);
  return { l: -Math.min(...x), r: Math.max(...x), low: Math.max(...y), up: -Math.min(...y) };
}
// How far it has to be raised for its lowest corner to touch the ground instead of sinking into it.
function sink(a, wide) {
  return extent(a, wide).low - (wide ? 39 : 36);
}
// Between -180 and 180.
const turned = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

// Squashed flat on the ground: only from high up, and only if it comes down nearly straight.
const HIGH = 360;
function flattens(v, a) {
  return (v * v) / (2 * G) > HIGH && Math.abs(turned(a)) < 24;
}

// Thrown by the hand: flies, turns over, bounces, and comes down on the panel or on a window. It never leaves the screen.
// If it is fast, it is squashed against the side, sticks, slides a little, peels off and drops, like in a cartoon.
class Flight {
  constructor(r, vx, vy) {
    this.vx = vx;
    this.vy = vy;
    this.x = r.m.x;
    this.y = r.fl + r.m.y + 36; // of its middle
    this.turn = clamp(vx * 0.55, -900, 900); // degrees per second
    this.bounces = 0;
    this.phase = ""; // splat, peel, or nothing while it flies
    this.t = 0;
    this.side = 0;
    this.splats = 0;
    this.from = 0;
    this.fastest = Math.hypot(vx, vy);
    this.hit = 0; // how hard it came down at last
    this.over = false;
    this.solid = false; // whether windows are solid for it, see ledges.js. A hand does not throw it into a picture of a room.
    this.wall = null; // the side of one that it sticks to
    for (const k of ["x", "y", "spin", "qx", "qy"]) r.tws.delete(k);
    r.m.qv = 74;
    // The squash goes along the screen, whichever way the sheet is turned. 1 is none.
    this.qx = this.qy = 1;
    this.wx = this.wy = 0;
    this.gx = this.gy = 1;
  }
  show(r) {
    r.m.x = this.x;
    r.m.y = this.y - 36 - r.fl;
    r.m.qx = this.qx;
    r.m.qy = this.qy;
  }
  spring(h) {
    const k = this.phase === "splat" ? 2600 : 900,
      d = this.phase === "splat" ? 52 : 20;
    this.wx += ((this.gx - this.qx) * k - this.wx * d) * h;
    this.wy += ((this.gy - this.qy) * k - this.wy * d) * h;
    this.qx = clamp(this.qx + this.wx * h, 0.24, 1.5);
    this.qy = clamp(this.qy + this.wy * h, 0.5, 1.5);
  }
  // Pushes it back inside. Returns the side that it has met.
  within(r) {
    const e = extent(r.m.spin, true),
      a = e.l * this.qx + 2,
      b = r.U - e.r * this.qx - 2,
      s = this.x < a ? -1 : this.x > b ? 1 : 0;
    this.x = clamp(this.x, a, Math.max(a, b));
    const top = r.Hh - e.up * this.qy - 2;
    if (this.y > top) {
      this.y = top;
      if (this.vy > 0) {
        this.vy *= -0.4;
        this.wy -= 5;
      }
    }
    return s;
  }
  // The side of a window that is in its way: which side of its own meets that, or 0.
  meets(r, x0) {
    const d = Math.sign(this.vx);
    if (!this.solid || Math.abs(this.vx) < 90) return 0;
    const e = extent(r.m.spin, true),
      far = (d > 0 ? e.r : e.l) * this.qx * d,
      q = wallBetween(r, x0 + far - 12 * d, this.x + far, this.y);
    if (!q) return 0;
    this.side = d;
    this.wall = { w: q.w, d: q.d, x: q.x };
    this.x = this.beside(r, 2);
    return d;
  }
  // Where its middle is when it touches what it has met, with so much air in between.
  beside(r, gap) {
    const e = extent(r.m.spin, true),
      q = this.wall;
    if (q && isThere(q.w)) q.x = q.d > 0 ? q.w.r.x : q.w.r.x + q.w.r.fullW;
    return this.side < 0 ? (q ? q.x : 0) + e.l * this.qx + gap : (q ? q.x : r.U) - e.r * this.qx - gap;
  }
  // The window has gone, or something has come in front of it, or that was its lower end. Then it falls.
  loses(r) {
    const q = this.wall;
    if (!q || walls(r).some((l) => l.w === q.w && l.d === q.d && Math.abs(l.x - q.x) < 120 && this.y > l.from - 14 && this.y < l.to + 30)) return false;
    this.wall = null;
    this.phase = "";
    this.gx = this.gy = 1;
    this.vx = -30 * this.side;
    this.vy = Math.min(0, this.vy);
    this.turn = -70 * this.side;
    return true;
  }
  step(dt, r) {
    const n = 4;
    for (let i = 0; i < n && !this.over; i++) this.part(dt / n, r);
    this.show(r);
  }
  part(h, r) {
    this.t += h;
    this.spring(h);
    if (this.phase && !this.loses(r)) return this.phase === "splat" ? this.splat(h, r) : this.peel(h, r);
    const low = () => extent(r.m.spin, true).low * this.qy,
      before = this.y - low(),
      x0 = this.x;
    // Some have provided for bad times. See feasts.js.
    this.chute = this.chute || chuteOpens(r, this);
    if (this.chute) {
      this.vy = nears(this.vy, -120, 5, h);
      this.vx = nears(this.vx, Math.sin(this.t * 2.2) * 60, 1.6, h);
      this.turn = clamp((Math.sin(this.t * 2.2) * 11 - turned(r.m.spin)) * 6, -500, 500);
    } else this.vy -= G * h;
    this.vx *= 1 - 0.12 * h;
    this.x += this.vx * h;
    this.y += this.vy * h;
    r.m.spin += this.turn * h;
    if (bumps(r, this.x, this.y, 28, this.vx, this.vy, "tab")) {
      this.vx *= 0.7;
      this.turn *= 0.7;
      this.wx -= 3;
    }
    let s = this.within(r);
    if (s) this.wall = null;
    else s = this.meets(r, x0);
    if (s && this.vx * s > 0) {
      const v = Math.abs(this.vx);
      S.land(Math.min(1, v / 900));
      if (v > 430) {
        this.phase = "splat";
        this.t = 0;
        this.side = s;
        this.splats++;
        this.from = r.m.spin;
        this.vx = this.vy = 0;
        this.gx = v > 1100 ? 0.36 : 0.46;
        this.gy = v > 1100 ? 1.3 : 1.18;
        return;
      }
      this.vx *= -0.5;
      this.turn *= -0.6;
      this.wx -= 4;
      this.wall = null;
    }
    this.ground(r, before, low());
  }
  // Flat against the side, on its nearest edge. First nothing moves at all.
  splat(h, r) {
    r.m.spin = mix(this.from, Math.round(this.from / 90) * 90, Math.min(1, this.t / 0.07));
    if (this.t > 0.6) this.vy = -Math.min(170, (this.t - 0.6) * 260);
    const low = () => extent(r.m.spin, true).low * this.qy,
      before = this.y - low();
    this.y += this.vy * h;
    // Keeps touching the side while its width changes.
    this.x = this.beside(r, 2);
    this.within(r);
    if (this.t > 1.35) {
      this.phase = "peel";
      this.t = 0;
      this.from = r.m.spin;
      this.vy = 0;
      this.gx = this.gy = 1;
    }
    this.ground(r, before, low());
  }
  // Comes off at the top, hangs there for a moment, and only then remembers that there is such a thing as weight.
  peel(h, r) {
    const p = Math.min(1, this.t / 0.34),
      x = this.beside(r, 2 + 16 * p);
    r.m.spin = this.from - this.side * 24 * ease(p);
    this.x = x;
    this.within(r);
    if (this.t > 0.6) {
      this.phase = "";
      this.wall = null;
      this.vx = -45 * this.side;
      this.vy = 0;
      // One way or another. Straight down it may end up flat.
      this.turn = pick([40, -110, -190, -260]) * this.side;
    }
  }
  ground(r, before, low) {
    if (this.vy >= 0) return;
    const now = this.y - low,
      w = wallTops(r, Math.max(before, now + 1), now);
    if (!w && now > r.base) return;
    r.ground(w || null);
    this.y = r.fl + low;
    this.hit = -this.vy;
    if (!w) shakesThings(r, clamp(this.hit / 700, 0.3, 1));
    if (this.phase || flattens(this.hit, r.m.spin) || this.hit < 420 || this.bounces > 2) {
      this.over = true;
      return;
    }
    this.bounces++;
    this.vy *= -0.42;
    this.vx *= 0.72;
    this.turn = clamp(this.vx * 1.1, -700, 700);
    this.show(r);
    dust(r, 4);
    S.land(0.9);
    this.wy -= 6;
    this.wx += 3;
    r.ground(null);
  }
}

// What follows when it meets the ground with speed v, however it is turned: on its feet, squashed, or over its corners
// until it stands again. Ends with Tab upright. Returns which one it was.
function* touchdown(r, v, vx = 0, meant = false) {
  const a = turned(r.m.spin),
    y0 = r.m.y - sink(a),
    qx = r.m.qx,
    qy = r.m.qy;
  r.m.spin = a;
  // Turns to that angle, resting on whatever corner is the lowest. What was left of the height goes away meanwhile.
  let left = 1;
  const roll = (to, ms, dx = 0, e = ease) => {
    const from = r.m.spin,
      x = r.m.x,
      // With room for what it does afterwards, next to the side of the screen too.
      a = Math.max(r.lo, 66),
      b = Math.min(r.hi, r.U - 66),
      x1 = a < b ? clamp(x + dx, a, b) : x,
      rest = left;
    left = 0;
    return r.fn(
      "spin",
      ms,
      (p) => {
        const q = rest * (1 - p);
        r.m.spin = mix(from, to, p);
        r.m.y = sink(r.m.spin) + y0 * q;
        r.m.x = mix(x, x1, p);
        r.m.qx = mix(1, qx, q);
        r.m.qy = mix(1, qy, q);
      },
      e,
    );
  };
  const high = (v * v) / (2 * G);
  r.to({ lx: 0, rx: 0, ly: 0, ry: 0, ax: 0, ay: 0, ex: 0, ey: 0, b: 0, t: 0, gy: 0, ear: 0 });
  if (!meant && flattens(v, a)) {
    r.to({ sy: 0.12, oL: 0, oR: 0, c: 0, ear: -0.5 });
    dust(r, 8);
    yield roll(0, 60);
    yield r.w8(900);
    r.to({ ax: -4, ay: -40 });
    yield r.w8(200);
    r.to({ sy: 1.12, ay: 0, ax: 0, oL: 0.7, oR: 1.2 }, 0.8);
    r.kick({ ear: 7 });
    yield r.w8(300);
    return "flat";
  }
  if (Math.abs(a) < 42) {
    // The knees that it does not have give way, the more the faster it was.
    dust(r, high > 150 ? 6 : 3);
    r.to({ sy: 1 - clamp(high / 1000, 0.06, 0.32), ear: -0.2 });
    const d = Math.sign(vx),
      far = clamp(Math.abs(vx) * 0.16, 0, 130);
    yield roll(0, 150, far > 12 ? far * 0.4 * d : 0);
    if (far > 12) {
      dust(r, 1, d);
      yield r.tw("x", clamp(r.m.x + far * 0.6 * d, Math.min(r.m.x, Math.max(r.lo, 66)), Math.max(r.m.x, Math.min(r.hi, r.U - 66))), 260, out);
    }
    r.to({ sy: 1, oL: 1, oR: 1, ear: 0.6 });
    yield r.w8(200);
    return "feet";
  }
  const fast = Math.abs(vx) > 150,
    way = fast ? Math.sign(vx) : -Math.sign(a),
    goal = fast && a * way > 0 ? 360 * way : 0,
    first = fast ? (way > 0 ? Math.ceil(a / 90) : Math.floor(a / 90)) * 90 : Math.round(a / 90) * 90;
  r.to({ sy: 1, oL: 1.4, oR: 1.4 });
  yield roll(first, 90 + Math.abs(first - a) * 1.5, 0, inn);
  dust(r, 4);
  S.land(0.5);
  if (!fast && Math.abs(first) === 180) {
    // On its head.
    r.to({ oL: 1.2, oR: 1.2, gy: 5 });
    for (const q of [7, -6, 4, -3]) yield roll(first + q, 130);
    yield roll(first, 100);
    yield r.w8(250);
  } else if (!fast && first) {
    // On its side.
    r.to({ oL: 0.9, oR: 1.2, gy: -5 });
    yield r.w8(420);
    r.blink();
    yield r.w8(260);
  }
  for (let q = first, i = 0; q !== goal && i < 4; i++) {
    q += 90 * way;
    yield roll(q, fast ? 150 + i * 45 : 260, 70 * way, fast ? lin : ease);
    dust(r, 2);
    S.land(0.3);
    if (!fast && q !== goal) yield r.w8(260);
  }
  r.m.spin = 0;
  r.m.y = 0;
  r.to({ sy: 0.88, gy: 0, oL: 1, oR: 1 });
  r.kick({ b: way * 60 });
  yield r.w8(130);
  r.to({ sy: 1.04, ear: 0.6 });
  yield r.w8(220);
  return "rolled";
}

let throws = [];
const throwIsFun = () => fond() && throws.length > 2;
CLIPS.thrown = function* (r) {
  const f = takeFlight();
  if (!f) return;
  r.flight = f;
  throws = throws.filter((t) => Clock.now - t < 45000);
  if (!f.fell) throws.push(Clock.now);
  // The third time in a row a friend has understood that this is fun. Somebody else has only understood that it goes on.
  const fun = throwIsFun() && !f.fell;
  if (fun) warms(0.2, 0.3);
  r.to(pose(fun ? { sy: 1.03, ear: 1.2, oL: 0, oR: 0, c: -1 } : { sy: 1.04, ear: 1.2, oL: 1.5, oR: 1.5 }));
  let was = "";
  for (let i = 0; !f.over; i++) {
    if (f.phase !== was) {
      was = f.phase;
      if (was === "splat") {
        if (r.form) {
          // That opens everything.
          r.setForm("");
          r.m.fold = 0;
          r.m.roll = r.face = 1;
          r.to(pose());
        }
        r.to({ oL: 1.7, oR: 1.7, c: 0, gx: 0, ear: 0.9 });
        r.burst("bit", 6, () => ({ x: 60 - 12 * f.side, y: rnd(50, 90), vx: rnd(-190, -60) * f.side, vy: rnd(-130, 40), g: 420, vr: rnd(-400, 400), col: scraps(FO), life: 0.7 }));
      } else if (was === "peel") r.to({ oL: 1.2, oR: 1.2, gy: 0, gx: 0 });
      else r.to({ oL: 1.6, oR: 1.6, gy: 7 });
    }
    if (f.phase === "splat") {
      if (f.t > 0.35) r.to({ oL: 0.5, oR: 1.2 });
      if (f.t > 0.7) r.to({ gy: 6, gx: -4 * f.side });
    } else if (f.phase === "peel") {
      if (f.t > 0.4) r.blink();
    } else if (f.chute) r.to({ oL: 0.6, oR: 0.6, c: 0.4, gy: 3, gx: 3 * Math.sin(f.t * 2), sy: 1.02 });
    else r.kick({ lx: i % 2 ? 40 : -40, rx: i % 2 ? 40 : -40 });
    yield r.w8(60);
  }
  r.flight = null;
  if (r.form) yield* openUp(r);
  if (r.fl === r.base) r.skids = { x: r.m.x };
  const d = Math.sign(f.vx) || 1,
    how = yield* touchdown(r, f.hit, f.vx);
  r.skids = null;
  if (how === "feet" && (f.fastest > 700 || f.chute) && (yield* lands2(r, d))) return;
  if (how === "feet" && f.fastest > 700 && (yield* swagger(r, 0.7))) return;
  if (fun) {
    // Again!
    for (let i = 0; i < 3; i++) {
      r.to({ oL: 0, oR: 0, c: -1, sy: 0.84, ear: 1.1 });
      yield r.w8(130);
      r.to({ sy: 1.1 });
      r.jump(210);
      yield r.w8(360);
    }
    r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 1, life: 1.4 });
    yield r.w8(500);
  } else if (how !== "feet" && (f.fastest > 1300 || f.splats)) {
    r.to({ sy: 1 });
    yield CLIPS.dizzy(r);
  } else if (throws.length === 2 && fond()) yield CLIPS.grumpy(r);
  else {
    // What was that?
    r.to({ sy: 1, oL: 1.35, oR: 1.35, gx: -7 * d, gy: -4 });
    yield r.w8(600);
    r.to({ gx: 7 * d });
    yield r.w8(600);
    r.blink();
  }
};

// Touched while it was fast asleep. s: the side from which the hand came.
CLIPS.terror = function* (r) {
  const s = r.scare || 1;
  r.shatter();
  r.to(pose({ oL: 1.9, oR: 1.9, sy: 0.7, ear: 1.4, gx: 7 * s }));
  r.fx("bang", { x: 60, y: -4, vy: -16, s: 1.7, life: 0.9 });
  yield r.w8(70);
  r.to({ sy: 1.32, ay: -18, ey: -14, lx: -10, rx: 10 });
  r.kick({ b: -160 * s, ear: 12 });
  r.jump(640);
  if (Math.random() < 0.5) r.tw("spin", -360 * s, 700);
  r.tw("x", clamp(r.m.x - 60 * s, r.lo, r.hi), 700);
  for (let i = 0; i < 12; i++) {
    r.kick({ lx: i % 2 ? 80 : -80, rx: i % 2 ? 80 : -80 });
    yield r.w8(60);
  }
  r.m.spin = 0;
  r.to({ ay: 0, ey: 0, lx: 0, rx: 0, sy: 0.94 });
  const how = Math.random();
  if (how < 0.4) {
    // Away from here, and only then a look at what it was.
    yield go(r, clamp(r.m.x - 330 * s, r.lo, r.hi), { v: 330, rate: 26, lean: 14, ear: -0.8 });
    r.to({ gx: 7 * s, sy: 0.8, ear: 0.6, oL: 1.4, oR: 1.4 });
  } else if (how < 0.65) {
    // That was too much.
    r.to({ oL: 1.5, oR: 1.5, b: 0 });
    yield r.w8(350);
    r.to({ oL: 0, oR: 0, c: 0 });
    yield r.tw("spin", -84 * s, 420, inn);
    dust(r, 4);
    yield r.w8(1300);
    r.to({ oL: 0.4 });
    yield r.w8(600);
    r.to({ oR: 0.6, oL: 0.8, gx: 5 * s });
    yield r.w8(400);
    yield r.tw("spin", 0, 350);
  } else r.to({ gx: 7 * s, sy: 0.82, b: -8 * s, oL: 1.5, oR: 1.5 });
  // Trembles.
  for (let i = 0; i < 22; i++) {
    r.kick({ b: i % 2 ? 42 : -42 });
    if (i === 6 || i === 14) sweat(r, -s);
    yield r.w8(60);
  }
  r.to({ oL: 1.1, oR: 1.1, sy: 1.04, ear: 0.2, b: 0 });
  yield r.w8(500);
  // A deep breath.
  r.to({ sy: 1.1, oL: 0, oR: 0, c: 0.6 }, 0.5);
  yield r.w8(600);
  r.to({ sy: 0.94 }, 0.5);
  yield r.w8(500);
  rest(r);
  r.blink();
  yield r.w8(300);
};

// Shaken after a fright: on its guard, and in no mood for games.
const tremble = function* (r, n) {
  for (let i = 0; i < n; i++) {
    r.kick({ b: i % 2 ? 30 : -30 });
    yield r.w8(55);
  }
};
const GUARD = {
  // There? Or there?
  *glances(r) {
    let s = pick([-1, 1]);
    for (let i = 0, n = pick([2, 3, 4]); i < n; i++) {
      r.to({ gx: 8 * s, b: 4 * s, oL: 1.25, oR: 1.25, ear: 0.9 }, 1.6);
      yield r.w8(rnd(260, 800));
      s = -s;
    }
  },
  // That was nothing. Was it?
  *starts(r) {
    const s = pick([-1, 1]);
    r.to({ oL: 1.5, oR: 1.5, sy: 1.12, ear: 1.2, gx: -7 * s }, 1.5);
    r.jump(130);
    r.tw("x", clamp(r.m.x + 16 * s, r.lo, r.hi), 160);
    yield r.w8(350);
    r.to({ sy: 0.82, ear: 0 });
    yield* tremble(r, 9);
    yield r.w8(500);
  },
  *behind(r) {
    r.to({ gx: 8, oL: 1.2, oR: 1.2 });
    yield r.w8(250);
    yield turn(r, 1, 260);
    yield r.w8(650);
    yield turn(r, 2, 260);
    r.m.turn = 0;
    r.to({ oL: 0.8, oR: 1.1, gx: 0 });
    yield r.w8(400);
  },
  *shivers(r) {
    r.to({ sy: 0.82, lx: 5, rx: -5, ear: -0.2, oL: 1.2, oR: 1.2 });
    yield* tremble(r, 16);
    r.to({ lx: 0, rx: 0 });
  },
  // So tired, and it must not fall asleep.
  *nods(r) {
    r.to({ oL: 0.7, oR: 0.7, gy: 3 }, 0.4);
    yield r.w8(700);
    r.to({ oL: 0.22, oR: 0.22, gy: 5, b: 9, t: 5, sy: 0.93 }, 0.35);
    yield r.w8(1100);
    r.to({ oL: 1.5, oR: 1.5, gy: 0, b: 0, t: 0, sy: 1.1, ear: 1.2 }, 1.6);
    yield r.w8(250);
    yield* GUARD.glances(r);
  },
};
let lastGuard = "";
CLIPS.guard = function* (r) {
  lastGuard = pick(Object.keys(GUARD).filter((n) => n !== lastGuard));
  yield* GUARD[lastGuard](r);
  rest(r);
  r.blink();
  yield r.w8(200);
};
// The hand comes near again: shrinks back from it and does not let it out of its sight.
CLIPS.flinch = function* (r) {
  const s = r.scare || 1;
  r.to({ oL: 1.5, oR: 1.5, gx: 8 * s, b: -13 * s, t: -5 * s, sy: 0.86, ear: -0.4 }, 1.5);
  r.jump(130);
  yield r.tw("x", clamp(r.m.x - 46 * s, r.lo, r.hi), 190, out);
  yield* tremble(r, 10);
  yield r.w8(900);
  r.to({ b: -6 * s, t: -2 * s, sy: 0.92, oL: 1.1, oR: 1.1 }, 0.6);
  yield r.w8(700);
  rest(r);
  yield r.w8(150);
};
// Being stroked helps, after the first moment.
CLIPS.soothed = function* (r) {
  r.to({ oL: 1.5, oR: 1.5, sy: 0.8, ear: -0.4 }, 1.5);
  yield r.w8(260);
  yield* tremble(r, 5);
  r.to({ oL: 0.6, oR: 0.6, sy: 0.96, ear: 0.3 }, 0.5);
  yield r.w8(450);
  r.to({ oL: 0, oR: 0, c: r.nerves > Clock.now ? 0.4 : -1, sy: 1.07, bl: 0.6 }, 0.5);
  yield r.w8(600);
  r.to({ sy: 0.94 }, 0.5);
  if (r.nerves <= Clock.now) r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 0.9, life: 1.3 });
  yield r.w8(700);
  r.to({ bl: 0 });
  rest(r);
  yield r.w8(150);
};
