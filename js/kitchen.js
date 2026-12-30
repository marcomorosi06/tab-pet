// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The cook, the detective and the ninja.

// ---- flat round things in three dimensions ----

// A disc of radius R seen at an angle: phi 0 from the edge, 90 from above. sag: how far its rim hangs down.
// cut: a piece that has been taken out of it, 1 for a sixth.
function disc(g, R, phi, thick, sag, look, cut = 0) {
  const a = (phi * Math.PI) / 180,
    v = Math.sin(a),
    side = Math.abs(Math.cos(a)) * thick,
    ring = (k, dy) => {
      let s = "";
      if (cut > 0.02) s = `M0 ${f1(dy)}`;
      for (let i = 0; i <= (cut > 0.02 ? 24 : 23); i++) {
        const t = cut > 0.02 ? 0.55 + 1.05 * cut + (i / 24) * (6.283 - 1.05 * cut) : (i / 24) * 6.283,
          x = R * k * Math.cos(t);
        s += `${s ? "L" : "M"}${f1(x)} ${f1(R * k * v * Math.sin(t) + sag * (x / R) ** 2 + dy)}`;
      }
      return s + "Z";
    },
    [face, rim, inner] = v > 0 ? look.top : look.low;
  solid(g, ring(1, side), look.edge, 1.4, 0.9);
  if (side > 3) g.path(ring(1, side * 0.5), look.edge, "", 0, 1);
  solid(g, ring(1, 0), rim, Math.max(0.8, 2.6 * Math.abs(v)), 0.7);
  g.path(ring(0.88, 0), face, "", 0, 1);
  g.path(ring(0.7, 0), tone(face, "#ffffff", 0.18), "", 0, 0.7);
  if (inner) for (const [x, y, s] of inner) if (cut < 0.02 || (Math.atan2(y, x) + 12.02) % 6.283 > 1.05 * cut + 0.2) g.oval(x * R, y * R * v + sag * x * x, s * R, s * R * Math.max(0.16, Math.abs(v)), look.spot, "", 0, 1);
}
const PORES = [[-0.4, -0.3, 0.14], [0.3, -0.42, 0.1], [0.46, 0.2, 0.13], [-0.1, 0.3, 0.12], [-0.55, 0.22, 0.08], [0.08, -0.06, 0.09]];
const RAW = ["#f9ebbf", "#f3dd9f", PORES],
  DONE = ["#e6ab58", "#f2cf8a", PORES],
  COAL = ["#3a2c28", "#211816", PORES];
const cakeLook = (a, b) => ({ top: a, low: b, edge: "#f6dfa6", line: "#8a5a24", spot: "#c98a3e" });
const BLACK = { top: COAL, low: COAL, edge: "#2b201d", line: "#120c0a", spot: "#59443c" };

// ---- the stove ----

function drawStove(g, a) {
  solid(g, "M-31 0V-15Q-31 -18 -28 -18H28Q31 -18 31 -15V0Z", "#c9c4ba", 3);
  g.path("M-31 -13.4H31", "", "#7a746a", 0.9, 0.6);
  g.path("M-27 -1.4H27", "", "#7a746a", 1.6, 0.5);
  for (const x of [-18, 0, 18]) {
    knob(g, x, -7, 3.6, 3.6, "#3d3f47", 1, 0.7);
    g.path(`M${x} -7L${f1(x + (x === 0 ? 0 : 2.2))} -9.6`, "", "#e8e4da", 1.2, 1);
  }
  g.path("M-9 -18.6Q0 -20.4 9 -18.6", "", "#5b5648", 3, 1);
  if (a.fire > 0.03) {
    g.glow("", 0, -22, 34, a.fire > 1.3 ? "#ff9d4a" : "#7fb2f0", 0.35 * Math.min(1, a.fire));
    for (let i = 0; i < 9; i++) {
      const x = -13 + i * 3.25,
        h = (7 + 2.4 * Math.sin(a.age * 17 + i * 2.1) + 1.6 * Math.sin(a.age * 29 + i)) * a.fire * (1 - Math.abs(i - 4) * 0.05),
        b = x * 0.06 + Math.sin(a.age * 13 + i) * 0.7,
        hot = a.fire > 1.3;
      g.path(`M${f1(x - 1.7)} -19Q${f1(x - 2.2)} ${f1(-19 - h * 0.5)} ${f1(x + b)} ${f1(-19 - h)}Q${f1(x + 2.2)} ${f1(-19 - h * 0.5)} ${f1(x + 1.7)} -19Z`, hot ? "#e07a35" : "#4f86c9", "", 0, 0.85);
      g.path(`M${f1(x - 0.8)} -19L${f1(x + b * 0.5)} ${f1(-19 - h * 0.5)}L${f1(x + 0.8)} -19Z`, hot ? "#f7d27a" : "#cfe3f7", "", 0, 0.95);
    }
  }
  tube(g, "M-25 -19V-26H25V-19M-9 -26V-22.6M9 -26V-22.6", 2, "#3d3f47", 0.6);
}
// Seen a little from above, so that one sees what is in it. The handle points towards Tab.
function drawPan(g, a) {
  tube(g, "M-27 -6L-36 -3", 3, "#565b66", 0.7);
  tube(g, "M-36 -3L-53 3", 5, "#6d4a35", 0.8);
  g.path("M-40 -1.8L-50 1.8", "", "#a37a59", 1, 0.7);
  g.oval(-51.4, 2.4, 0.9, 0.9, "#2c1d15", "", 0, 1);
  solid(g, "M-31 -9Q-28 3 -20 4.6Q0 6.4 20 4.6Q28 3 31 -9Z", "#3f434c", 3);
  knob(g, 0, -9, 31, 7.4, "#5c616c", 1.4, 0.9);
  g.oval(0, -8.2, 27.4, 5.7, "#2d3037", "", 0, 1);
  g.path("M-21 -6.4Q-6 -3.4 14 -4.6", "", "#575c67", 1.4, 0.8);
}
const PAN = 50; // how far the handle reaches
// The lower corner holds on to the handle, wherever the pan goes.
function holdsPan(r, d, pan) {
  pan.move = (a) => {
    if (!a.grip || a.leaving) return;
    const q = (a.rot * Math.PI) / 180,
      x = a.x - d * PAN * Math.cos(q) + 2 * Math.sin(q),
      up = a.y + d * PAN * Math.sin(q) - 2 * Math.cos(q),
      [kx, ky] = d > 0 ? ["rx", "ry"] : ["lx", "ly"];
    r.g[kx] = r.v[kx] = clamp((x - r.m.x - 37 * d) * 1, -26, 26);
    r.g[ky] = r.v[ky] = clamp(-(up - r.fl - r.m.y + r.y), -56, 4);
  };
  pan.grip = true;
}
function letsGo(r, pan) {
  pan.grip = false;
  r.to({ lx: 0, ly: 0, rx: 0, ry: 0 });
}
// A pancake. flip: how far it has turned over.
class Cake extends Thing {
  constructor(r, pan) {
    super(pan.x, pan.y + 9, [40, 40, 40, 40], drawCake, { pan, R: 3, flip: 0, sag: 0, pool: 0, look: cakeLook(RAW, RAW), tilt: 0, in: true, move: inPan });
  }
}
function drawCake(g, a) {
  g.turn(a.tilt, 0, 0);
  disc(g, a.R, 14 + a.flip, Math.min(5.4, 1.4 + a.R * 0.155), a.sag, a.look);
  // It is still being poured: rings run outwards from the middle.
  if (a.pool > 0.03)
    for (let i = 0; i < 2; i++) {
      const q = (a.age * 1.9 + i / 2) % 1,
        w = a.R * (0.16 + 0.62 * q);
      g.oval(0, 0, w, w * 0.24, "", "#fffbe6", 1.5, (1 - q) * a.pool);
    }
}
function inPan(a) {
  if (!a.in) return;
  a.x = a.pan.x;
  a.y = a.pan.y + 10;
  a.tilt = a.pan.rot;
}
function* sizzles(r, c, n) {
  for (let i = 0; i < n; i++) {
    r.fx("steam", off(r, c, rnd(-16, 16), 10, { vy: -32, sway: 5, s: rnd(0.6, 0.9), life: 0.9 }));
    if (c.R > 20) r.fx("bubble", off(r, c, rnd(-14, 14), rnd(-2, 3), { vy: -4, s: 0.24, life: 0.3 }));
    yield r.w8(170);
  }
}
// Once more up and round. n: half turns. high: how far up. Comes back unless told otherwise.
function* flips(r, d, pan, c, n, high) {
  r.to({ sy: 0.88, b: 5 * d, gx: 6 * d, gy: 3 });
  slide(r, pan, "rot", 14 * d, 170);
  yield slide(r, pan, "y", pan.home - 5, 190);
  // Hup.
  r.to({ sy: 1.08, b: -4 * d }, 1.5);
  slide(r, pan, "rot", -18 * d, 100);
  slide(r, pan, "y", pan.home + 16, 100, out).then(() => {
    slide(r, pan, "rot", 0, 240);
    slide(r, pan, "y", pan.home, 260);
  });
  yield r.w8(70);
  c.in = false;
  S.glide();
  const v = Math.sqrt(2 * 900 * high),
    T = (2 * v) / 900,
    y0 = pan.home + 10,
    f0 = c.flip,
    t0 = c.tilt;
  c.y = pan.y + 10;
  yield r.fn("cake", T * 1000, (p) => {
    const t = p * T;
    c.y = y0 + v * t - 450 * t * t;
    c.x = pan.x + Math.sin(p * Math.PI) * 4 * d;
    c.flip = f0 + 180 * n * p;
    // It bends against the way it flies.
    c.sag = clamp((v - 900 * t) / 60, -9, 9) * Math.min(1, p * 9);
    c.tilt = Math.sin(p * 9) * 7 + t0 * (1 - Math.min(1, p * 6));
    r.g.gy = clamp(3 - (c.y - y0) / 16, -8, 4);
    r.g.sy = 1;
    r.g.b = 0;
  }, lin);
}
function caught(r, pan, c) {
  c.in = true;
  c.flip = Math.round(c.flip / 180) * 180;
  c.sag = 6;
  slide(r, c, "sag", 0, 300, spring2);
  slide(r, pan, "y", pan.home - 5, 70).then(() => slide(r, pan, "y", pan.home, 200, spring2));
  r.kick({ sy: -2 });
  S.pat();
}
// What hangs over its face. holes: how far it has bitten through in front of each eye. low: how far it has slid down.
function paintMask(r, g, W, eyes, sheet) {
  const a = r.pancake,
    [x, y] = W(60, 80 + a.low),
    t = r.time,
    R = 31 * a.k,
    drip = (i) => Math.sin(t * 1.7 + i) * 1 + a.hang;
  g.save();
  g.move(x, y);
  g.turn(a.rot + r.v.b * 0.15, 0, 0);
  const rim = (k, o) => `M${f1(-R * k)} ${f1(-2 * k)}C${f1(-R * k)} ${f1(-R * 0.86 * k)} ${f1(-R * 0.5 * k)} ${f1(-R * 0.98 * k)} 0 ${f1(-R * 0.96 * k)}C${f1(R * 0.56 * k)} ${f1(-R * 0.98 * k)} ${f1(R * k)} ${f1(-R * 0.8 * k)} ${f1(R * k)} 0C${f1(R * 1.02 * k)} ${f1(R * 0.5 * k + drip(0) * o)} ${f1(R * 0.8 * k)} ${f1(R * 0.66 * k + drip(1) * o)} ${f1(R * 0.58 * k)} ${f1(R * 0.74 * k + drip(1) * o)}Q${f1(R * 0.3 * k)} ${f1(R * 0.62 * k + drip(2) * o)} 0 ${f1(R * 0.8 * k + drip(2) * o * 1.3)}Q${f1(-R * 0.4 * k)} ${f1(R * 0.94 * k + drip(3) * o)} ${f1(-R * 0.7 * k)} ${f1(R * 0.64 * k + drip(4) * o)}C${f1(-R * 0.96 * k)} ${f1(R * 0.5 * k + drip(4) * o)} ${f1(-R * 1.02 * k)} ${f1(R * 0.3 * k)} ${f1(-R * k)} ${f1(-2 * k)}Z`;
  g.move(0, 3);
  g.path(rim(1, 1), "#c98a3e", "#8a5a24", 1.8, 1);
  g.move(0, -3);
  g.path(rim(1, 0.8), "#f2cf8a", "#8a5a24", 1.6, 1);
  g.path(rim(0.86, 0.7), "#e6ab58", "", 0, 1);
  for (const [u, v, s] of PORES) g.oval(u * R, v * R * 0.8, s * R, s * R * 0.8, "#c98a3e", "", 0, 0.8);
  g.restore();
  // The eyes are under there. One sees it.
  eyes.forEach((q, i) => {
    const h = a.holes[i] || 0;
    if (h < 0.05) {
      if (!a.flat) {
        g.path(`M${f1(q.ex - 7)} ${f1(q.ey - 3)}Q${f1(q.ex)} ${f1(q.ey - 11)} ${f1(q.ex + 7)} ${f1(q.ey - 3)}`, "", "#f9dfa6", 2.6, 0.9);
        g.path(`M${f1(q.ex - 6)} ${f1(q.ey + 5)}Q${f1(q.ex)} ${f1(q.ey + 9)} ${f1(q.ex + 6)} ${f1(q.ey + 5)}`, "", "#b87a30", 2, 0.7);
      }
      return;
    }
    const w = 11 * h,
      u = 13 * h;
    g.path(`M${f1(q.ex - w)} ${f1(q.ey)}Q${f1(q.ex - w * 1.1)} ${f1(q.ey - u * 0.7)} ${f1(q.ex - w * 0.4)} ${f1(q.ey - u * 0.8)}Q${f1(q.ex)} ${f1(q.ey - u * 1.2)} ${f1(q.ex + w * 0.5)} ${f1(q.ey - u * 0.8)}Q${f1(q.ex + w * 1.2)} ${f1(q.ey - u * 0.6)} ${f1(q.ex + w)} ${f1(q.ey)}Q${f1(q.ex + w * 1.1)} ${f1(q.ey + u * 0.8)} ${f1(q.ex + w * 0.3)} ${f1(q.ey + u * 0.85)}Q${f1(q.ex - w * 0.2)} ${f1(q.ey + u * 1.15)} ${f1(q.ex - w * 0.6)} ${f1(q.ey + u * 0.75)}Q${f1(q.ex - w * 1.2)} ${f1(q.ey + u * 0.6)} ${f1(q.ex - w)} ${f1(q.ey)}Z`, sheet, "#f9ebbf", 2.4, 1);
    const o = Math.max(0.12, Math.min(1.25, q.o)) * Math.min(1, h);
    if (r.squeeze || q.o < 0.16) g.path(`M${f1(q.ex - 5)} ${f1(q.ey + 2)}Q${f1(q.ex)} ${f1(q.ey - 5)} ${f1(q.ex + 5)} ${f1(q.ey + 2)}`, "", INK, 3, 1);
    else {
      g.oval(q.ex, q.ey, 5, 8 * o, INK, "", 0, 1);
      if (o > 0.6) g.oval(q.ex + 1.6, q.ey - 3 * o, 1.5, 1.5, WH, "", 0, 1);
    }
  });
}
// Something came between: it lets go of the face and falls off.
function losesMask(r) {
  const a = r.pancake;
  r.pancake = null;
  put(r, r.m.x, r.fl + r.m.y - r.y + 30, [44, 44, 44, 44], drawCake, {
    R: 31 * a.k, flip: 70, sag: 4, look: cakeLook(DONE, DONE), tilt: a.rot, g: 900, vx: rnd(-50, 50), vy: 110, low: 13, t: 0,
    move(c, dt) {
      c.t += dt;
      c.flip = c.g ? 70 - c.t * 120 : 0;
      if (c.t > 1.5 && !c.leaving) c.leave(r);
    },
  });
}
// A bite, from the inside.
function* bites(r, i, to) {
  const a = r.pancake;
  r.to({ sy: 0.92 });
  slide(r, { get v() { return a.holes[i]; }, set v(x) { a.holes[i] = x; } }, "v", to, 110);
  S.step(i);
  r.burst("crumb", 3, () => ({ x: 46 + i * 28 + rnd(-6, 6), y: 80, vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.5 }));
  yield r.w8(130);
  r.to({ sy: 1.03 });
  yield r.w8(120);
}
const ON_DISH = 10; // how high the middle of a pancake is when it lies there
function drawDish(g) {
  // Seen from as high up as what lies on it: that lies in it then, and not on its edge.
  solid(g, "M-36 -5Q-30 5 0 5.4Q30 5 36 -5Q0 -1 -36 -5Z", "#d7d2c8", 1.2, 0.8);
  knob(g, 0, -5, 36, 8.7, "#f3efe7", 1.2, 0.8);
  g.oval(0, -5, 32.4, 7.6, "", "#7f96ad", 0.9, 0.7);
  g.oval(0, -4.4, 28, 6.4, "#ded8cc", "", 0, 1);
}
ENDS.pancakes = {
  // Right in the face. It stays there for a while.
  *face(r, d, pan, c) {
    cross(r, { gx: 6 * d });
    yield r.w8(300);
    const high = clamp(r.Hh - r.fl - 130, 130, 270);
    // This one goes to the side.
    r.to({ sy: 0.8, b: 7 * d });
    slide(r, pan, "rot", 22 * d, 220);
    yield slide(r, pan, "y", pan.home - 6, 240);
    r.to({ sy: 1.14, b: -8 * d, brow: 0 }, 1.5);
    slide(r, pan, "rot", -34 * d, 90);
    slide(r, pan, "y", pan.home + 20, 90).then(() => {
      slide(r, pan, "rot", 0, 300);
      slide(r, pan, "y", pan.home, 300);
    });
    yield r.w8(70);
    c.in = false;
    S.glide();
    const x0 = c.x,
      y0 = pan.y + 10,
      f0 = c.flip,
      t0 = c.tilt;
    open(r, { gx: 4 * d });
    yield r.fn("cake", 1150, (p) => {
      c.x = mix(x0, r.m.x, ease(p));
      c.y = mix(y0, r.fl + 40, p) + 4 * high * p * (1 - p);
      c.flip = f0 + 620 * p;
      c.R = 26 + 4 * p;
      c.tilt = -60 * d * p + t0 * (1 - Math.min(1, p * 8));
      c.sag = Math.sin(p * 14) * 5;
      r.g.gx = clamp((c.x - r.m.x) / 12, -7, 7);
      r.g.gy = clamp(2 - (c.y - r.fl - 40) / 14, -8, 4);
      r.g.oL = r.g.oR = 1 + p * 0.6;
    }, lin);
    // Flop.
    c.gone = c.sudden = true; // it is on its face now
    letsGo(r, pan);
    r.pancake = { k: 1.06, low: 0, hang: 0, rot: -8 * d, holes: [0, 0], flat: true };
    S.crush();
    r.kick({ sy: -7, ear: 12 });
    r.to({ b: -9, gx: 0, gy: 0, oL: 1, oR: 1 });
    r.burst("crumb", 5, () => ({ x: 60 + rnd(-30, 30), y: 80, vx: rnd(-120, 120), vy: rnd(-120, -30), g: 420, s: 1, life: 0.5 }));
    slide(r, r.pancake, "k", 1, 360, spring2);
    slide(r, r.pancake, "hang", 5, 900);
    yield r.w8(320);
    r.pancake.flat = false;
    r.to({ b: 0 });
    yield r.w8(700);
    // Who has put out the light?
    for (const s of [1, -1, 1]) {
      r.to({ b: 9 * s, [s > 0 ? "rx" : "lx"]: 15 * s, [s > 0 ? "ry" : "ly"]: -24 });
      yield r.w8(230);
      r.to({ rx: 0, lx: 0, ry: 0, ly: 0 });
      yield r.w8(120);
    }
    const x = pan.x - 58 * d;
    yield go(r, clamp(x, r.lo, r.hi), { v: 60, rate: 8, lean: -3 });
    S.pat();
    pan.shake = 4;
    r.kick({ b: -120 * d, sy: -3 });
    yield r.tw("x", clamp(r.m.x - 34 * d, r.lo, r.hi), 240);
    r.to({ b: 0 });
    yield r.w8(500);
    // Wait. It smells good in here.
    r.kick({ ear: 9 });
    yield r.w8(300);
    yield* bites(r, 0, 0.5);
    yield* bites(r, 0, 1);
    r.to({ gx: -5, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    r.to({ gx: 5 });
    yield r.w8(400);
    yield* bites(r, 1, 0.6);
    yield* bites(r, 1, 1.05);
    r.to({ gx: 0 });
    for (let i = 0; i < 2; i++) {
      yield r.w8(280);
      r.blink();
    }
    // A mask! It likes itself in it.
    r.kick({ sy: 3 });
    r.to({ b: 6, oL: 1.1, oR: 1.1 });
    yield r.w8(300);
    r.to({ b: -6 });
    yield r.w8(300);
    r.to({ b: 0 });
    for (const h of [1.35, 1.7]) {
      yield* bites(r, 0, h);
      yield* bites(r, 1, h);
    }
    // The rest goes down in one.
    slide(r, r.pancake, "low", 22, 260, inn);
    yield slide(r, r.pancake, "k", 0.2, 280, inn);
    r.pancake = null;
    glad(r, { sy: 0.9 });
    r.burst("crumb", 4, () => ({ x: 60 + rnd(-12, 12), y: 96, vx: rnd(-50, 50), vy: -40, g: 420, s: 1, life: 0.5 }));
    yield r.w8(300);
    r.to({ sy: 1.03, bl: 0.6 });
    yield r.w8(800);
    r.to({ bl: 0, sy: 1 });
  },
  // Up, and that is the last that anybody sees of it. For now.
  *ceiling(r, d, pan, c) {
    cross(r, { gx: 6 * d });
    yield r.w8(250);
    r.to({ sy: 0.72, b: 7 * d });
    slide(r, pan, "rot", 20 * d, 260);
    yield slide(r, pan, "y", pan.home - 7, 280);
    r.to({ sy: 1.2, b: -5 * d, brow: 0 }, 1.6);
    slide(r, pan, "rot", -20 * d, 90);
    slide(r, pan, "y", pan.home + 22, 90).then(() => {
      slide(r, pan, "rot", 0, 300);
      slide(r, pan, "y", pan.home, 300);
    });
    yield r.w8(70);
    c.in = false;
    S.glide();
    const y0 = c.y,
      f0 = c.flip,
      top = r.Hh - 14,
      xa = c.x,
      xb = clamp(r.m.x - 6 * d, 70, r.U - 70);
    yield r.fn("cake", 620, (p) => {
      c.y = mix(y0, top, p);
      c.x = mix(xa, xb, p);
      c.flip = f0 + 900 * p;
      c.sag = 7 * (1 - p) * Math.min(1, p * 9);
      r.g.gy = mix(0, -8, p);
      r.g.sy = 1.04;
      r.g.b = 0;
    }, out);
    // Splat.
    c.flip = 22;
    c.sag = 0;
    c.y = r.Hh - 12;
    c.kx = 1.3;
    c.ky = 0.6;
    slide(r, c, "kx", 1, 400, spring2);
    slide(r, c, "ky", 1, 400, spring2);
    S.crush();
    c.shake = 2;
    letsGo(r, pan);
    startled(r, { gx: 4 * d, gy: -8 });
    yield r.w8(1200);
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    // It takes a plate, and waits underneath.
    const p = put(r, r.m.x, r.fl, [40, 4, 40, 16], drawDish);
    p.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y - r.y + 10 + 72 * r.v.sy;
    };
    r.hat.up = 0;
    const hat = r.hat.kind;
    hatAway(r, 60000);
    yield grows(r, p, 260);
    yield go(r, clamp(c.x, r.lo, r.hi), { v: 70, rate: 10, lean: 2 });
    r.to({ gy: -8, oL: 1.1, oR: 1.1, b: 0 });
    yield r.w8(500);
    // It peels off, slowly, on one side.
    slide(r, c, "tilt", 14, 1500);
    slide(r, c, "sag", -8, 1500);
    for (let i = 0; i < 3; i++) {
      r.fx("crumb", off(r, c, 14, -6, { vy: 10, g: 300, s: 1, life: 1 }));
      r.to({ gx: i % 2 ? 2 : -2 });
      yield r.w8(450);
    }
    // Now. A little further to the side than expected.
    c.comesForward(r);
    c.vx = 0;
    const x1 = clamp(c.x - 62 * d, 40, r.U - 40),
      x2 = c.x,
      y2 = c.y;
    startled(r, { gy: -8 });
    S.glide();
    yield r.fn("cake", 1500, (q) => {
      // Like a leaf, from side to side.
      c.y = Math.max(p.y + ON_DISH, mix(y2, r.fl + 88, q));
      c.x = mix(x2, x1, q) + Math.sin(q * 12) * 60 * (1 - q * 0.6);
      c.tilt = Math.cos(q * 12) * 22;
      c.sag = 5;
      c.flip = 30;
      r.g.gx = clamp((c.x - r.m.x) / 8, -7, 7);
      r.g.b = clamp((c.x - r.m.x) / 4, -14, 14);
      r.m.x += clamp(c.x - r.m.x, -3.4, 3.4);
      r.m.x = clamp(r.m.x, r.lo, r.hi);
      // On small quick feet, wherever it goes.
      if (Math.abs(c.x - r.m.x) > 3) r.dir = Math.sign(c.x - r.m.x);
      r.rate = 24;
      r.g.ga = Math.abs(c.x - r.m.x) > 3 ? 1 : 0;
    }, lin);
    r.g.ga = 0;
    slide(r, c, "x", r.m.x, 80);
    c.move = (a) => {
      a.x = r.m.x;
      a.y = p.y + ON_DISH;
      a.tilt *= 0.8;
    };
    slide(r, c, "flip", 0, 110, out);
    slide(r, c, "sag", 7, 70, out).then(() => slide(r, c, "sag", 2, 400, spring2));
    r.kick({ sy: -5 });
    S.pat();
    r.to({ b: 0 });
    glad(r, { gx: 0, gy: 0 });
    r.burst("twinkle", 3, (i) => off(r, c, -24 + i * 24, 14, { vy: -14, s: 0.9, life: 0.7 }));
    yield r.w8(800);
    // Down with the plate, and one bow.
    p.move = null;
    c.move = null;
    slide(r, p, "x", r.m.x - 62 * d, 420);
    slide(r, c, "x", r.m.x - 62 * d, 420);
    slide(r, p, "y", r.base, 420);
    yield slide(r, c, "y", r.base + ON_DISH, 420);
    r.hat.back = Clock.now;
    if (hat) yield r.w8(700);
    yield* FLOURISH.curtsy(r);
    yield r.w8(300);
    c.leave(r);
    p.leave(r);
  },
  // Over its head, onto the plate. And again. And again.
  *stack(r, d, pan, c) {
    const p = put(r, clamp(r.m.x - 76 * d, 36, r.U - 36), r.base, [40, 4, 40, 18], drawDish);
    yield grows(r, p, 260);
    const all = [];
    let cake = c;
    const serve = function* (i) {
      r.to({ sy: 0.84, b: 6 * d, gx: 5 * d, brow: 0.4 });
      slide(r, pan, "rot", 16 * d, 130);
      yield slide(r, pan, "y", pan.home - 5, 140);
      r.to({ sy: 1.12, b: -9 * d }, 1.6);
      slide(r, pan, "rot", -32 * d, 80).then(() => slide(r, pan, "rot", 0, 220));
      slide(r, pan, "y", pan.home + 16, 80).then(() => slide(r, pan, "y", pan.home, 220));
      yield r.w8(60);
      const k = cake,
        x0 = k.x,
        y0 = k.y,
        y1 = r.base + ON_DISH + i * 6,
        f0 = k.flip;
      k.in = false;
      S.glide();
      yield r.fn("cake", 620, (q) => {
        k.x = mix(x0, p.x + Math.sin(i * 2.4) * 3, q);
        k.y = mix(y0, y1, q) + 4 * 120 * q * (1 - q);
        k.flip = f0 + 360 * q + (i % 2 ? 180 * q : 0);
        k.sag = Math.sin(q * 12) * 6;
        k.tilt = 0;
        r.g.gx = clamp((k.x - r.m.x) / 10, -7, 7);
        r.g.gy = q < 0.7 ? -7 : 2;
      }, lin);
      k.flip = Math.round(k.flip / 180) * 180;
      k.sag = 7;
      slide(r, k, "sag", 1.5, 300, spring2);
      all.push(k);
      S.pat();
      p.shake = 1.5;
    };
    yield* serve(0);
    for (let i = 1; i < 5; i++) {
      // The next one, faster.
      cake = enter(r, new Cake(r, pan));
      cake.look = cakeLook(DONE, DONE);
      slide(r, cake, "R", 26, 240, out);
      r.fx("steam", off(r, cake, 0, 10, { vy: -32, sway: 5, s: 0.8, life: 0.8 }));
      r.to({ gx: 6 * d, gy: 2, b: 2 * d, sy: 1 });
      yield r.w8(Math.max(120, 330 - i * 50));
      yield* serve(i);
    }
    letsGo(r, pan);
    glad(r, { brow: 0, gx: -5 * d, gy: 2, b: 0 });
    yield r.w8(400);
    // Butter, and then the syrup. All of it.
    const topY = r.base + ON_DISH + 5 * 6,
      b = put(r, r.m.x + 20 * Math.sign(p.x - r.m.x), r.fl + 92, [60, 60, 60, 24], (g, a) => {
        // It runs down over the rim.
        if (a.run > 0.02) {
          const h = a.run;
          g.path(`M-20 ${f1(1)}Q0 -7 20 1Q24 3 23 ${f1(6 + 20 * h)}Q21 ${f1(10 + 22 * h)} 18 ${f1(6 + 18 * h)}L17 5Q13 8 12 ${f1(8 + 10 * h)}Q10 ${f1(13 + 10 * h)} 7 ${f1(8 + 10 * h)}Q4 8 0 8Q-3 8 -4 ${f1(8 + 15 * h)}Q-7 ${f1(13 + 15 * h)} -10 ${f1(8 + 14 * h)}Q-11 8 -15 6L-17 ${f1(6 + 8 * h)}Q-21 ${f1(10 + 10 * h)} -22 ${f1(5 + 8 * h)}Q-24 3 -20 1Z`, "#b8691f", "#7a3f10", 1.4, 0.95);
          g.path("M-13 0Q0 -4 10 0", "", "#ffd08a", 2, 0.9);
        }
        g.path("M-8 -8L4 -10L9 -6V0L-3 3L-8 -1Z", "#ffe680", "#c99a12", 1.5, 1);
        g.path("M-8 -8L-3 -4L9 -6M-3 -4V3", "", "#fff6c9", 1.4, 1);
      }, { run: 0 });
    yield arc(r, b, p.x, topY + 2, 60, 520);
    S.pat();
    all.forEach((k) => { k.sag = 5; slide(r, k, "sag", 1.5, 360, spring2); });
    yield r.w8(300);
    const j = put(r, p.x + 34 * d, topY + 60, [40, 70, 40, 40], (g, a) => {
      g.path("M-11 12Q-15 -2 -8 -12V-19H8V-12Q15 -2 11 12Z", "#b8691f", "#7a3f10", 1.8, 0.95);
      g.path("M-11 -1H12V8H-11Z", "#fff4e0", "#c98a3e", 1.2, 1);
      g.path("M-8 -19H8V-25H-8Z", "#e5405e", "#8e1a30", 1.6, 1);
      g.path("M-3 4L0 1L3 4L0 7Z", "#e5405e", "", 0, 1);
    });
    yield grows(r, j, 220);
    yield slide(r, j, "rot", -118 * d, 320);
    const flow = put(r, p.x + 12 * d, topY + 4, [30, 4, 30, 80], (g, a) => stream(g, { x0: 0, y0: -44, run: -9, h: 44, w: 6.4, col: "#c4761f", rim: "#7a3f10", t: a.age * 0.5, from: a.from, to: a.to }), { d, from: 0, to: 0 });
    yield flows(r, flow);
    r.to({ oL: 1.2, oR: 1.2, gy: 0 });
    yield slide(r, b, "run", 1, 1100);
    yield dries(r, flow);
    flow.gone = true;
    slide(r, j, "rot", 0, 260).then(() => j.leave(r));
    yield r.w8(400);
    // For you? It looks at you. It looks at the stack.
    r.to({ gx: 0, gy: 0 });
    yield r.w8(700);
    r.to({ gx: -6 * d, gy: 3 });
    yield r.w8(500);
    r.to({ gx: 0, gy: 0 });
    yield r.w8(400);
    // No.
    yield* dash(r, p.x + 50 * d, 150);
    glad(r);
    b.gone = true;
    while (all.length) {
      r.to({ b: -14 * d, sy: 0.94 });
      yield r.w8(110);
      const k = all.pop();
      k.gone = true;
      r.burst("crumb", 3, () => off(r, k, 10 * d, 0, { vx: rnd(-70, 70), vy: -50, g: 420, s: 1.1, life: 0.5 }));
      r.to({ b: -4 * d, sy: 1.02 });
      S.step(all.length % 2);
      yield r.w8(130);
    }
    r.to({ b: 0, sx: 1 });
    r.tw("qx", 1.22, 400, spring2);
    r.to({ sy: 0.92, oL: 0.4, oR: 0.4, bl: 0.5 });
    yield r.w8(1000);
    r.kick({ sy: 4 });
    r.fx("puff", { x: 60, y: 92, vy: -26, s: 0.5, grow: 0.4, life: 0.6 });
    r.tw("qx", 1, 500);
    yield r.w8(600);
    r.to({ bl: 0, sy: 1 });
    p.leave(r);
  },
  // It looked away. Only for a moment.
  *burnt(r, d, pan, c) {
    const s = r.stove;
    // A butterfly, or a window, or nothing at all.
    r.to({ gx: -7 * d, gy: -3, oL: 0.8, oR: 0.8 });
    r.fx("note", { x: 60 - 30 * d, y: 64, vx: -20 * d, vy: -24, sway: 4, s: 0.8, life: 1 });
    slide(r, s, "fire", 1.8, 600);
    for (let i = 0; i < 7; i++) {
      r.fx("puff", off(r, c, rnd(-14, 14), 10, { vy: -50, sway: 6, s: 0.6 + i * 0.12, grow: 0.8, life: 1.1 }));
      if (i === 3) c.look = cakeLook(["#8a5a34", "#6f4420", PORES], DONE);
      if (i === 5) c.look = BLACK;
      yield r.w8(270);
    }
    startled(r, { gx: 7 * d, gy: 2 });
    r.fx("bang", { x: 60, y: 6, vy: -14, s: 1.2, life: 0.7 });
    slide(r, s, "fire", 0.4, 300);
    yield r.w8(700);
    // Knock, knock.
    for (let i = 0; i < 2; i++) {
      c.y += 3;
      pan.shake = 2;
      S.pat();
      yield r.w8(230);
    }
    bored(r, { gx: 6 * d });
    yield r.w8(500);
    // Away with it.
    cross(r, { gx: 6 * d });
    r.to({ sy: 0.84, b: -6 * d });
    yield slide(r, pan, "rot", -14 * d, 200);
    r.to({ sy: 1.08, b: 10 * d });
    slide(r, pan, "rot", 24 * d, 90).then(() => slide(r, pan, "rot", 0, 300));
    c.in = false;
    c.back = false;
    c.k = 0.9;
    S.glide();
    const far = d > 0 ? r.U + 70 : -70,
      x0 = c.x,
      y0 = c.y;
    yield r.fn("cake", 760, (q) => {
      c.x = mix(x0, far, q);
      c.y = y0 + Math.sin(q * 1.9) * 90;
      c.flip = 12;
      c.tilt = Math.sin(q * 30) * 12;
    }, lin);
    letsGo(r, pan);
    glad(r, { brow: 0, b: 0, sy: 1 });
    yield r.w8(700);
    // There was something. A whistling.
    open(r, { gx: 7 * d, gy: -3 });
    r.kick({ ear: 8 });
    yield r.w8(350);
    const y1 = c.y;
    spawn((function* () {
      yield r.w8(380);
      r.to({ sy: 0.5, oL: 1.6, oR: 1.6 }, 2);
    })());
    yield r.fn("cake", 900, (q) => {
      c.x = mix(far, r.m.x - 190 * d, q);
      c.y = mix(y1, r.fl + 84, Math.min(1, q * 1.6));
      c.tilt = Math.sin(q * 34) * 12;
    }, lin);
    // Ha!
    glad(r, { sy: 1.06 });
    yield r.w8(300);
    r.to({ sy: 1 });
    const x2 = c.x;
    yield r.fn("cake", 420, (q) => {
      c.x = mix(x2, r.m.x - 26 * d, q);
      c.y = r.fl + 78 + Math.sin(q * Math.PI) * 18;
      c.tilt = Math.sin(q * 20) * 12;
    }, lin);
    // Boing.
    S.crush();
    r.fx("boom", { x: 60 - 26 * d, y: 44, vy: 0, s: 0.6, life: 0.2 });
    r.kick({ b: 190 * d, ear: 14 });
    r.hat.x = 16 * d;
    Object.assign(c, { g: 900, vx: -90 * d, vy: 160, vr: -300 * d, bounce: 0.5, low: 11 });
    r.to({ orb: 1, oL: 0.6, oR: 0.6, c: 0.5 });
    yield r.w8(1300);
    r.to({ orb: 0 });
    c.rot = Math.round(c.rot / 360) * 360;
    // Well. It tries it, of course.
    yield* dash(r, c.x + 44 * d, 90);
    r.to({ b: -14 * d, gy: 5, oL: 1, oR: 1 });
    yield r.w8(400);
    S.crush();
    r.fx("crack", off(r, c, 6 * d, 14, { vy: -20, s: 0.8, life: 0.4 }));
    r.squeeze = true;
    r.kick({ b: 80 * d });
    yield r.w8(500);
    r.squeeze = false;
    bored(r, { b: 0, gy: 0 });
    yield r.w8(800);
    c.leave(r);
  },
};
CLIPS.pancakes = function* (r) {
  const d = yield* stage(r, 170),
    s = put(r, r.m.x + 92 * d, r.base, [36, 4, 36, 44], drawStove, { fire: 0, d, high: 26, tone: "#8fc4ff", far: 110 });
  s.move = (a) => {
    a.glow = Math.min(0.7, a.fire * 0.35);
    a.tone = a.fire > 1.3 ? "#ffb35c" : "#8fc4ff";
  };
  r.stove = s;
  yield grows(r, s, 320);
  const home = r.base + 31,
    pan = put(r, s.x, home + 130, [58, 12, 58, 18], drawPan, { d, home });
  yield* dropsIn(r, pan, home);
  S.pat();
  s.shake = 2;
  yield r.w8(120);
  yield slide(r, s, "fire", 1, 240);
  r.to({ gx: 6 * d, gy: 3 });
  holdsPan(r, d, pan);
  yield r.w8(250);
  // The batter, out of a jug.
  const j = put(r, s.x - 24 * d, home + 64, [30, 64, 40, 30], (g, a) => {
    const tip = [13, -12.4],
      q = (a.rot * a.d * Math.PI) / 180;
    // Out of the spout and down, however the jug is held.
    if (a.to > a.from) {
      g.save();
      g.turn(-a.rot * a.d, 0, 0);
      const x0 = tip[0] * Math.cos(q) - tip[1] * Math.sin(q),
        y0 = tip[0] * Math.sin(q) + tip[1] * Math.cos(q);
      stream(g, { x0, y0, run: 24 - x0, h: 53 - y0, w: 8.4, col: "#f9ebbf", rim: "#c9a45a", t: a.age, from: a.from, to: a.to });
      g.restore();
    }
    // One sees into it when it is tipped, and what is in there comes up to the lip.
    const wet = clamp((q - 0.5) * 1.6, 0, 1);
    if (wet > 0) g.path(`M${f1(8 - 14 * wet * (1 - a.from))} -10.4L13.4 -13.6L12 -8.6Z`, "#f9ebbf", "#c9a45a", 2, 1);
    g.path("M-9 12L-12 -10H8L14 -13L9 12Z", "#7fc8f5", "#3d6f9c", 1.8, 1);
    g.path("M-11 -7Q-22 -8 -20 1Q-18 8 -10 6", "", "#3d6f9c", 3, 1);
    for (const [x, y] of [[-4, -2], [3, 4], [2, -5]]) g.oval(x, y, 1.8, 1.8, WH, "", 0, 0.9);
  }, { d, from: 0, to: 0 });
  yield grows(r, j, 220);
  // Slowly: the thick stuff needs a moment to get to the lip.
  yield slide(r, j, "rot", 58 * d, 420);
  yield flows(r, j);
  const c = enter(r, new Cake(r, pan));
  c.pool = 1;
  slide(r, j, "rot", 82 * d, 1100, lin);
  yield slide(r, c, "R", 25, 1150, (q) => Math.sqrt(q));
  yield dries(r, j);
  slide(r, c, "R", 26, 500, out);
  slide(r, c, "pool", 0, 450);
  slide(r, j, "rot", 0, 320).then(() => shrinks(r, j));
  yield* sizzles(r, c, 6);
  // The first one is easy.
  c.look = cakeLook(RAW, DONE);
  yield* flips(r, d, pan, c, 1, 70);
  caught(r, pan, c);
  glad(r);
  yield r.w8(400);
  open(r, { gx: 6 * d, gy: 3, oL: 1, oR: 1 });
  yield* sizzles(r, c, 3);
  c.look = cakeLook(DONE, DONE);
  yield* flips(r, d, pan, c, 3, 150);
  caught(r, pan, c);
  r.fx("twinkle", off(r, c, 12, 8, { vy: -10, s: 1, life: 0.5 }));
  r.to({ oL: 0, oR: 0, c: -1, b: 0 });
  yield* sizzles(r, c, 2);
  yield* ends(r, "pancakes", d, pan, c);
  letsGo(r, pan);
  slide(r, s, "fire", 0, 200);
  if (!c.gone && !c.leaving) c.leave(r);
  pan.leave(r);
  s.leave(r);
  rest(r);
};

// ---- pizza ----

const DOUGH = { top: ["#f9ecc8", "#f3dfae", null], low: ["#f3e2b4", "#ecd59c", null], edge: "#ecd59c", line: "#a98a4a", spot: "#e0c88a" };
const PIZZA = { top: ["#ffd45a", "#d99a56", [[-0.4, -0.35, 0.17], [0.35, -0.4, 0.16], [0.5, 0.25, 0.17], [-0.05, 0.35, 0.17], [-0.6, 0.2, 0.14], [0.02, -0.02, 0.15]]], low: ["#e0b070", "#d99a56", null], edge: "#c98a3e", line: "#7a4a1e", spot: "#d8443a" };
// A lump that becomes a disc. spin: how fast it turns on top of the corner.
function drawDough(g, a) {
  disc(g, a.R, a.phi + Math.sin(a.age * 9) * 12 * a.wild, 6, a.sag + Math.sin(a.age * 13) * 2 * a.wild, a.look, a.cut);
  if (a.wild > 0.1)
    for (let i = 0; i < 3; i++) {
      const t = a.age * 14 + i * 2.1;
      g.oval(Math.cos(t) * a.R * 0.55, Math.sin(t) * a.R * 0.55 * Math.sin((a.phi * Math.PI) / 180), 5, 2.4, "#e0c88a", "", 0, 0.9);
    }
}
// One piece of it, with its crust.
function drawPiece(g) {
  solid(g, "M-13 3L11 -7Q17 -1 16 8Z", "#ffd45a", 1.6, 0.9);
  g.path("M11.6 -6.4Q16.6 -1 15.6 7.4", "", "#d99a56", 4, 1);
  for (const [x, y] of [[8, 1.6], [0, 1.4]]) g.oval(x, y, 2.4, 1.8, "#d8443a", "", 0, 1);
}
// It keeps turning on the tip of the folded corner.
const onCorner = (r, a) => {
  a.x = r.m.x + 6;
  a.y = r.fl + r.m.y - r.y + 112 + (a.up || 0);
};
// An oven of clay on a foot of bricks, with a fire of logs in it, and more logs below. The pizza lies on the hearth, next to the fire.
const HEARTH = 35; // how high that is
const BRICKS = ["#b5694a", "#c27a58", "#a85d41", "#bd7351"];
function drawOven(g, a) {
  const t = a.age;
  // The chimney, behind.
  solid(g, "M12 -86V-112H28V-80Z", BRICKS[1], 3, 0.9);
  g.path("M12 -104H28M12 -96H28M20 -112V-104M16 -104V-96M24 -104V-96M20 -96V-88", "", "#7d4430", 0.8, 0.55);
  solid(g, "M9.4 -112V-116.6H30.6V-112Z", "#8f8478", 1.6, 0.8);
  // The dome: clay, smoothed by hand, a little sooty above the opening.
  solid(g, "M-52 -30C-55 -70 -32 -99 0 -99C32 -99 55 -70 52 -30Z", "#e0bd93", 9);
  g.path("M-41 -58C-37 -74 -26 -86 -12 -90", "", "#f6e3c6", 3, 0.75);
  g.path("M36 -76Q40 -71 39 -65M40 -72L44 -70M-46 -44Q-43 -41 -44 -36M22 -90Q25 -88 26 -85", "", "#a77c57", 0.9, 0.6);
  // Where the clay has come off one sees what is below it.
  for (const [x, y, w] of [[33, -52, 9], [40, -46, 8], [32, -46, 6.4], [-44, -60, 7], [-39, -66, 7]]) g.path(`M${x} ${y}H${x + w}V${y + 4.6}H${x}Z`, BRICKS[Math.abs(x) % 4], "#8a4d35", 0.7, 0.9);
  g.oval(0, -74, 25, 8, "#6b4a38", "", 0, 0.22);
  // The foot of the oven, brick by brick.
  solid(g, "M-50 0V-27H50V0Z", "#a3644a", 4);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 9; i++) {
      const l = Math.max(-49, -49 + i * 12 - (j % 2) * 6),
        e = Math.min(49, -49 + (i + 1) * 12 - (j % 2) * 6 - 1.2);
      if (e - l > 2) g.path(`M${f1(l)} ${-1.2 - j * 8.6}H${f1(e)}V${f1(-8.4 - j * 8.6)}H${f1(l)}Z`, BRICKS[(i * 3 + j) % 4], "", 0, 0.95);
    }
  g.path("M-19 0V-12Q-19 -23.6 0 -23.6Q19 -23.6 19 -12V0Z", "#2b1a15", "#7d4430", 1.6, 1);
  for (const [x, y, q] of [[-12, -4.6, 4.4], [-3, -4.4, 4.2], [6, -4.7, 4.5], [14.4, -4, 3.6], [-7.6, -12, 4.2], [1.4, -12.2, 4.4], [10, -12, 4], [-2.6, -19, 3.4]]) {
    knob(g, x, y, q, q, "#b98a5c", 1.2, 0.8);
    g.oval(x, y, q * 0.55, q * 0.55, "", "#8a5f3a", 0.7, 0.8);
    g.oval(x, y, 0.7, 0.7, "#8a5f3a", "", 0, 0.8);
  }
  // The hearth, a slab of stone that sticks out.
  solid(g, "M-54 -26V-31.4H54V-26Z", "#a59a8c", 1.8, 0.9);
  // Inside.
  const mouth = "M-25 -31V-46C-25 -61 -14 -69 0 -69C14 -69 25 -61 25 -46V-31Z";
  g.path(mouth, "#2a1512", "", 0, 1);
  g.save();
  g.clip(mouth);
  g.path("M-25 -40H25M-23 -48H23M-20 -56H20M-14 -63H14M-12 -40V-48M4 -40V-48M18 -40V-48M-4 -48V-56M12 -48V-56M-14 -48V-56M4 -56V-63", "", "#5a2c20", 0.9, 0.8);
  const beat = 0.86 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 17);
  g.glow("", -11, -42, 44 * beat, "#ff8f3a", 0.85);
  g.path("M-26 -30.6L-20 -36.4H22L26 -30.6Z", "#8f5b43", "", 0, 1);
  g.glow("", -8, -34, 24 * beat, "#ffc06a", 0.6);
  // The fire has its place on one side.
  tube(g, "M-22 -34L-4 -36.6", 4, "#6b4229", 0.8);
  tube(g, "M-21 -38L-6 -33.4", 4, "#7d4f31", 0.8);
  for (const [x, w, h, q] of [[-18, 4.6, 17, 0], [-12, 6, 25, 1.7], [-6.4, 4.4, 15, 3.1]]) flame(g, t * 1.5 + q, x, -36, w, h * beat, 0.5);
  for (let i = 0; i < 6; i++) g.oval(-21 + i * 3.4, -33 + (i % 2), 1.5, 0.9, i % 2 ? "#ffb14a" : "#ff6f2e", "", 0, 0.55 + 0.45 * Math.sin(t * 4 + i * 1.9));
  // Sparks go up.
  for (let i = 0; i < 4; i++) {
    const q = (t * 0.8 + i / 4) % 1;
    g.oval(-12 + Math.sin(t * 3 + i * 2) * 4 + q * 9, -42 - q * 26, 0.8, 0.8, "#ffd98a", "", 0, 1 - q);
  }
  if (a.cake) {
    g.save();
    g.move(10, -HEARTH);
    g.size(0.4, 0.4);
    disc(g, 40, 14, 6, 0, a.cake);
    g.restore();
    g.glow("", 2, -36, 16, "#ffb35c", 0.35 * beat);
  }
  g.restore();
  // The arch around it: bricks that stand on end.
  for (let i = 0; i < 11; i++) {
    const p = (k, q) => {
      const u = Math.PI * (1 - (i + k) / 11);
      return f1(Math.cos(u) * (25 + q)) + " " + f1(-46 - Math.sin(u) * (23 + q));
    };
    g.path(`M${p(0.05, 0)}L${p(0.05, 7.6)}L${p(0.95, 7.6)}L${p(0.95, 0)}Z`, i === 5 ? "#cf8f6c" : BRICKS[i % 4], "#7d4430", 0.9, 1);
  }
  for (const s of [-1, 1]) for (const y of [-31.6, -38.8]) g.path(`M${25 * s} ${y}H${32.6 * s}V${f1(y - 6.6)}H${25 * s}Z`, BRICKS[y < -35 ? 2 : 0], "#7d4430", 0.9, 1);
  warmAir(g, a, 20, -118, 16, 0.9);
}
ENDS.pizza = {
  // A little more. And a little more.
  *ghost(r, d, c) {
    for (const R of [52, 68, 86]) {
      slide(r, c, "R", R, 420, spring2);
      slide(r, c, "sag", R / 7, 420);
      r.kick({ sy: -2 });
      r.to({ oL: 1 + R / 160, oR: 1 + R / 160 });
      yield r.w8(520);
    }
    // It comes down on all sides.
    startled(r, { gy: -6 });
    c.wild = 0;
    c.move = null;
    const x = c.x;
    c.gone = c.sudden = true; // the same dough, from now on as a cloth
    const s = put(r, x, r.fl, [90, 8, 90, 150], (g, a) => {
      const q = (i) => Math.sin(a.age * 5 + i) * 2.4 * a.wave,
        h = a.high;
      // The hem comes down round it, from up there where the dough was lying.
      g.size(mix(1.4, 1, a.fall), 1);
      const up = (1 - a.fall) * h * 0.66,
        H = (v) => f1(v - up);
      g.path(`M${f1(-60 + q(0))} ${H(2)}Q${f1(-50)} ${f1(mix(-h * 0.92, -h * 0.5, a.fall))} -40 ${f1(-h * 0.84)}Q-30 ${f1(-h)} 0 ${f1(-h)}Q30 ${f1(-h)} 40 ${f1(-h * 0.84)}Q50 ${f1(mix(-h * 0.92, -h * 0.5, a.fall))} ${f1(60 + q(1))} ${H(2)}Q${f1(48)} ${H(-5 + q(2))} 38 ${H(2)}Q${f1(26)} ${H(-6 + q(3))} 14 ${H(2)}Q2 ${H(-5 + q(4))} -10 ${H(2)}Q-22 ${H(-6 + q(5))} -34 ${H(2)}Q-46 ${H(-5 + q(6))} ${f1(-60 + q(0))} ${H(2)}Z`, "#f9ecc8", "#a98a4a", 2.2, 1);
      if (a.fall < 0.95) return;
      g.path(`M-34 ${f1(-h * 0.7)}Q-40 -30 -44 -12M34 ${f1(-h * 0.7)}Q40 -30 44 -12M-12 -22Q-14 -12 -16 -6M14 -24Q15 -12 18 -6`, "", "#e0c88a", 2.6, 1);
      for (const e of [-14, 14]) {
        if (a.holes < 0.05) g.path(`M${e - 7} -30Q${e} -40 ${e + 7} -30`, "", "#e0c88a", 3, 1);
        else {
          g.oval(e, -30, 9 * a.holes, 12 * a.holes, INK, "#a98a4a", 1.8, 1);
          if (a.holes > 0.6) g.oval(e + a.gx, -30, 3.6, 4.6, WH, "", 0, 1);
        }
      }
    }, { high: 128, wave: 1, holes: 0, gx: 0, fall: 0, sudden: true });
    slide(r, s, "fall", 1, 240, inn);
    s.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y - r.y;
    };
    S.fold();
    slide(r, s, "high", 120, 400, spring2);
    r.to({ gy: 0, sy: 0.9 });
    yield r.w8(900);
    for (let i = 0; i < 4; i++) {
      s.shake = 4;
      r.kick({ b: i % 2 ? 60 : -60 });
      yield r.w8(230);
    }
    // Two holes. Hm. It knows what that looks like.
    yield slide(r, s, "holes", 1, 200, spring2);
    for (const q of [-3, 3, 0]) {
      slide(r, s, "gx", q, 160);
      yield r.w8(300);
    }
    s.wave = 2.4;
    for (const e of [1, -1]) {
      yield go(r, clamp(r.m.x + 90 * e * d, r.lo, r.hi), { v: 90, rate: 9, lean: 9 });
      slide(r, s, "high", 136, 200).then(() => slide(r, s, "high", 120, 300));
      r.fx("laugh", { x: 60 + 30 * e * d, y: 10, vy: -34, s: 0.9, life: 0.8 });
      yield r.w8(500);
    }
    s.wave = 1;
    // Off with it.
    r.to({ sy: 0.8 });
    yield r.w8(200);
    r.jump(300);
    s.move = null;
    yield slide(r, s, "high", 10, 260, inn);
    S.pat();
    glad(r, { sy: 1 });
    yield r.w8(700);
    s.leave(r);
  },
  // Into the oven, and half of it goes to somebody who was first.
  *oven(r, d, c) {
    slide(r, c, "R", 40, 400, spring2);
    yield r.w8(500);
    const o = put(r, r.m.x + 114 * d, r.base, [60, 4, 60, 128], drawOven, { glow: 0.6, high: 42, tone: "#ff9a4a", cake: null, d });
    yield grows(r, o, 420);
    // Tomato, cheese, and off.
    c.wild = 0.2;
    c.look = PIZZA;
    c.kx = 1.15;
    slide(r, c, "kx", 1, 300, spring2);
    r.burst("bit", 9, () => off(r, c, rnd(-30, 30), 40, { vx: rnd(-20, 20), vy: 30, g: 420, vr: 300, col: pick(["#d8443a", "#ffd45a", "#5fb56a"]), s: 1.3, life: 0.4 }));
    yield r.w8(500);
    r.to({ sy: 0.86, b: -8 * d });
    yield r.w8(230);
    r.to({ sy: 1.06, b: 12 * d });
    c.move = null;
    c.wild = 0;
    S.glide();
    c.comesForward(r); // it goes in through the front
    slide(r, c, "k", 0.4, 520);
    slide(r, c, "phi", 14, 520);
    slide(r, c, "sag", 0, 520);
    yield arc(r, c, o.x + 10 * d, r.base + HEARTH, 34, 520);
    c.k = 0.001;
    o.cake = PIZZA;
    r.to({ b: 5 * d, gx: 6 * d, gy: 3 });
    for (let i = 0; i < 6; i++) {
      r.fx("steam", off(r, o, 20 * d, 120, { vy: -36, sway: 6, s: 1, life: 1.2 }));
      r.to({ b: i % 2 ? 5 * d : 9 * d });
      yield r.w8(330);
    }
    o.cake = null;
    S.pat();
    c.x = o.x + 10 * d;
    c.y = r.base + HEARTH;
    c.k = 0.4;
    c.phi = 16;
    c.sag = 0;
    slide(r, c, "k", 1, 400);
    glad(r, { b: 0 });
    const under = put(r, r.m.x + 54 * d, r.base, [48, 6, 48, 20], drawDish);
    c.comesForward(r);
    grows(r, under, 260, 1.24);
    yield arc(r, c, r.m.x + 54 * d, r.base + 13.4, 30, 480);
    under.shake = 1.5;
    yield r.w8(300);
    // Somebody has smelled it, too.
    const m = mouse(r, edgeOf(r, -d), r.base, {
      d,
      holds(g, a) {
        if (!carries(g, a)) return;
        g.move(6, -2);
        drawPiece(g);
      },
    });
    r.to({ gx: 0, gy: -4, oL: 0, oR: 0 });
    yield slide(r, m, "x", r.m.x - 50 * d, 900);
    m.run = false;
    open(r, { gx: -6 * d, gy: 5 });
    yield r.w8(600);
    // Well. There are six pieces.
    r.to({ gx: 6 * d, b: 6 * d });
    yield r.w8(300);
    const p = put(r, c.x, c.y + 4, [20, 10, 20, 12], drawPiece, { d });
    c.cut = 1;
    r.to({ b: 0, gx: -6 * d });
    yield arc(r, p, m.x + 24 * d, r.base + 6, 104, 620);
    p.gone = true;
    m.slice = true;
    m.ky = 1.2;
    slide(r, m, "ky", 1, 300, spring2);
    r.fx("heart", off(r, m, 0, 26, { vy: -28, sway: 5, s: 0.8, life: 1.1 }));
    glad(r);
    yield r.w8(700);
    m.run = true;
    m.d = -d;
    m.goesOff(-d);
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 3 * d : 12 * d, sy: i % 2 ? 1.02 : 0.94 });
      // Piece by piece.
      c.cut++;
      r.burst("crumb", 2, () => off(r, c, 0, 8, { vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.5 }));
      yield r.w8(200);
    }
    c.gone = true;
    r.to({ b: 0, sy: 1 });
    glad(r, { bl: 0.6 });
    yield r.w8(600);
    r.to({ bl: 0 });
    under.leave(r);
    o.leave(r);
  },
  // Faster than the dough has ever turned before.
  *brim(r, d, c) {
    slide(r, c, "R", 58, 600, spring2);
    c.wild = 1.6;
    cross(r, { gy: -4 });
    for (let i = 0; i < 6; i++) {
      r.burst("gust", 2, (k) => ({ x: 20 + k * 80, y: 60, vy: 140, rot: 90, s: 0.8, life: 0.35 }));
      r.kick({ sy: 2 });
      r.to({ t: i % 2 ? 6 : -6, b: i % 2 ? 8 : -8 });
      yield r.w8(230);
    }
    // Look at that. With no corners at all.
    r.to({ t: 0, b: 0 });
    glad(r, { gy: 0 });
    yield r.w8(700);
    slide(r, c, "wild", 0.1, 500);
    startled(r, { gy: -5 });
    yield r.w8(500);
    slide(r, c, "up", -46, 260, inn);
    yield slide(r, c, "sag", 40, 260);
    r.squeeze = true;
    r.kick({ sy: -3 });
    yield r.w8(700);
    r.squeeze = false;
    r.to({ sy: 0.8 });
    yield r.w8(160);
    r.to({ sy: 1.1 });
    c.move = null;
    Object.assign(c, { g: 900, vy: 260, vx: 120 * d, vr: 200 * d, low: 20 });
    slide(r, c, "sag", 0, 300);
    slide(r, c, "phi", 14, 500);
    yield r.w8(700);
    slide(r, c, "rot", Math.round(c.rot / 180) * 180, 160);
    glad(r, { sy: 1 });
    yield r.w8(600);
  },
};
CLIPS.pizza = function* (r) {
  const d = yield* stage(r, 170);
  const c = put(r, r.m.x + 64 * d, r.base + 6, [96, 60, 96, 70], drawDough, { R: 12, phi: 60, sag: 0, wild: 0, look: DOUGH, up: 0 });
  yield grows(r, c, 260);
  r.to({ gx: 6 * d, gy: 3 });
  // Flour.
  r.burst("dust", 6, () => off(r, c, rnd(-20, 20), 6, { vx: rnd(-60, 60), vy: -40, s: 1.1, life: 0.6 }));
  yield r.w8(300);
  for (let i = 0; i < 5; i++) {
    r.to({ [d > 0 ? "rx" : "lx"]: 22 * d, [d > 0 ? "ry" : "ly"]: i % 2 ? -2 : -20, b: 9 * d, sy: i % 2 ? 0.92 : 1.02 });
    if (i % 2) {
      c.kx = 1.25;
      c.ky = 0.7;
      slide(r, c, "kx", 1, 200);
      slide(r, c, "ky", 1, 200);
      S.pat();
    }
    slide(r, c, "R", 14 + i * 3, 150);
    slide(r, c, "phi", 60 - i * 10, 150);
    yield r.w8(190);
  }
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: -4 * d });
  // Up with it.
  r.to({ sy: 0.84 });
  yield r.w8(160);
  r.to({ sy: 1.04, gy: -6, gx: 0, b: 0, ear: 1 });
  S.glide();
  yield arc(r, c, r.m.x + 6, r.fl + 116, 40, 420);
  c.move = (a) => onCorner(r, a);
  c.phi = 20;
  c.wild = 1;
  r.kick({ ear: -8 });
  for (let i = 0; i < 3; i++) {
    slide(r, c, "R", 30 + i * 5, 260, spring2);
    r.to({ b: i % 2 ? 7 : -7, t: i % 2 ? -4 : 4 });
    yield r.w8(300);
  }
  // Once up, and caught again.
  r.to({ b: 0, t: 0, sy: 0.9 });
  yield r.w8(150);
  r.to({ sy: 1.06 });
  slide(r, c, "phi", 380, 620, lin);
  slide(r, c, "up", 90, 310, out).then(() => slide(r, c, "up", 0, 310, inn));
  yield r.w8(630);
  c.phi = 20;
  r.kick({ sy: -3, ear: -6 });
  S.pat();
  glad(r, { gy: -4 });
  yield r.w8(500);
  yield* ends(r, "pizza", d, c);
  if (!c.gone) c.leave(r);
  rest(r);
};

// ---- soup ----

function drawSoupPot(g, a) {
  for (const s of [-1, 1]) {
    tube(g, `M${31 * s} -26H${39 * s}Q${42 * s} -26 ${42 * s} -22.6Q${42 * s} -19 ${39 * s} -19H${31 * s}`, 2.6, "#565b66", 0.7);
  }
  // Copper, hammered, with a rolled edge.
  solid(g, "M-32 -38L-30.6 -8Q-30 0 -22 0H22Q30 0 30.6 -8L32 -38Z", "#b9714a", 6);
  g.path("M-26 -28Q-24 -26 -25.6 -22M-17 -20Q-15 -18 -16.4 -14M-4 -26Q-2 -24 -3.6 -20M9 -16Q11 -14 9.6 -10M18 -27Q20 -25 18.6 -21M-22 -9Q-20 -8 -21 -5M2 -8Q4 -7 3 -4M22 -12Q24 -11 23 -7", "", "#8a4d30", 1.1, 0.4);
  g.path("M-27 -33Q-26.6 -20 -25 -9", "", "#f0c3a0", 2.4, 0.75);
  knob(g, 0, -38, 33, 6.6, "#cf8a61", 1.4, 0.9);
  g.oval(0, -37.6, 29.4, 5.2, "#5f3322", "", 0, 1);
  if (a.full > 0.05) {
    const y = -34 - 3.4 * a.full,
      w = 0.7 + 0.3 * a.full;
    g.oval(0, y, 28 * w, 4.8 * w, a.col, "", 0, 1);
    g.path(`M${f1(-20 * w)} ${f1(y - 1)}Q-6 ${f1(y - 3.6 * w)} ${f1(10 * w)} ${f1(y - 2.8 * w)}`, "", WH, 1, 0.45);
    for (let i = 0; i < 5; i++) {
      const q = (a.age * (0.9 + i * 0.13) + i / 5) % 1,
        x = Math.sin(i * 2.4) * 18 * w;
      g.oval(x, y + Math.cos(i * 3.1) * 2, 0.8 + 3 * q, 0.5 + 1.5 * q, "", WH, 0.9, (1 - q) * a.boil * 0.9);
    }
    if (a.waves > 0.03)
      for (let i = 0; i < 3; i++) {
        const q = 1 - a.waves,
          m = w * (5 + 22 * clamp(q * 1.5 - i * 0.2, 0, 1));
        if (q * 1.5 > i * 0.2) g.oval(6 * (1 - q), y, m, m * 0.17, "", blend(a.col, "#ffffff", 0.5), 1.3, a.waves * 0.9);
      }
    if (a.boil > 0.1) warmAir(g, a, 0, y - 6, 34, a.boil);
  }
  if (a.lid) {
    g.save();
    g.move(Math.sin(a.age * 31) * a.mad, -38 - a.lidUp - Math.abs(Math.sin(a.age * 23)) * 4 * a.mad);
    g.turn(Math.sin(a.age * 27) * 5 * a.mad, 0, 0);
    drawLid(g);
    g.restore();
  }
}
// It covers all of the rim. The same one, whether it lies on the pot or flies through the kitchen.
function drawLid(g) {
  solid(g, "M-35.4 0C-34 -9 -20 -14.6 0 -14.6C20 -14.6 34 -9 35.4 0C35 5.4 19 8.6 0 8.6C-19 8.6 -35 5.4 -35.4 0Z", "#b9714a", 3.6);
  g.path("M-34.6 0.6C-33 5 -18 7 0 7C18 7 33 5 34.6 0.6", "", "#8a4d30", 1, 0.55);
  g.path("M-33.6 -1.6C-31 2.8 -17 4.6 0 4.6C17 4.6 31 2.8 33.6 -1.6", "", "#dfa07a", 1.5, 0.75);
  g.path("M-25 -6.4Q-15 -11 -1 -11.4", "", "#f0c3a0", 2, 0.75);
  g.path("M8 -9Q10 -7.4 8.8 -4.6M17 -6Q19 -4.6 17.8 -2M-7 -6Q-5 -4.4 -6.4 -1.6M-19 -3.6Q-17 -2 -18.2 0", "", "#8a4d30", 1.1, 0.4);
  tube(g, "M-4.6 -14V-17.6Q-4.6 -21 0 -21Q4.6 -21 4.6 -17.6V-14", 2.2, "#4a3a34", 0.7);
}
function* spoonful(r, d, p, o = {}) {
  const s = put(r, p.x - 12 * d, p.y + 44, [34, 30, 34, 20], (g, a) => {
    g.path("M4 0L-32 -10", "", "#7a5433", 5.4, 1);
    g.path("M4 0L-32 -10", "", "#c98f5a", 3, 1);
    g.oval(8, 1, 9, 6, "#c98f5a", "#7a5433", 1.8, 1);
    if (a.has) g.oval(8, -0.4, 6.4, 3.4, p.col, "", 0, 1);
  }, { d, has: true });
  yield grows(r, s, 160);
  r.to({ b: 7 * d, gx: 5 * d, gy: 3 });
  yield arc(r, s, r.m.x + 18 * d, r.fl + 22, 18, 360);
  s.has = false;
  r.squeeze = true;
  r.kick({ sy: -2 });
  S.step(0);
  yield r.w8(230);
  r.squeeze = false;
  s.leave(r);
  r.to({ b: 0 });
  if (!o.quiet) yield r.w8(200);
}
const VEG = [
  paintCarrot,
  (g) => {
    solid(g, "M0 -7Q7 -10 10 -3Q10 7 2 8.4Q0 7.6 -2 8.4Q-10 7 -10 -3Q-7 -10 0 -7Z", "#bf4a3f", 2.6, 0.9);
    g.path("M0 -7.6Q-4 -9 -7 -7.4M0 -7.6Q-1.4 -11 -4 -12M0 -7.6Q2 -11 4.6 -11M0 -7.6Q4 -9 7 -7", "", LEAF2, 1.6, 1);
    g.path("M-6 -3Q-5.6 -5 -4 -5.6", "", "#f0b7a4", 1.4, 0.8);
  },
  (g) => {
    solid(g, "M-3 0Q-6 -4 -8 -5H8Q6 -4 3 0L3.6 10H-3.6Z", "#a9bf83", 1.4, 0.8);
    for (const [x, y, s] of [[-7, -5, 5], [7, -5, 5], [-3, -10, 5.4], [4, -10, 5], [0, -5, 5.4]]) g.lump(x, y, s, s * 0.9);
    g.body("#5f8a55", 2.2, 0.9, "", 1);
    for (let i = 0; i < 14; i++) g.oval(-9 + ((i * 7) % 19), -13 + ((i * 5) % 11), 1, 0.9, i % 2 ? "#87ad70" : "#43683f", "", 0, 0.8);
  },
  (g) => {
    solid(g, "M-11 -1Q-10 -8 -3 -10Q6 -11 11 -5Q13.6 1 9 6Q3 10 -4 8.6Q-11 6 -11 -1Z", "#bd9a6b", 3, 0.9);
    for (const [x, y] of [[-5, -3], [3, -6], [6, 1], [-2, 3], [1, -1]]) {
      g.oval(x, y, 1, 0.6, "#7d6040", "", 0, 0.9);
      g.path(`M${x - 1.4} ${y - 1}Q${x} ${y - 1.8} ${x + 1.4} ${y - 1}`, "", "#7d6040", 0.6, 0.6);
    }
  },
];
ENDS.soup = {
  // The lid has an opinion.
  *lid(r, d, p) {
    p.lid = true;
    p.lidUp = 90;
    slide(r, p, "lidUp", 0, 360, inn).then(() => { p.shake = 2; });
    glad(r);
    yield r.w8(800);
    for (const q of [0.4, 0.8, 1.2]) {
      slide(r, p, "mad", q, 300);
      r.burst("steam", 2, (i) => off(r, p, i ? 34 : -34, 42, { vx: i ? 30 : -30, vy: -40, sway: 5, s: 1, life: 0.9 }));
      r.to({ oL: 0.8 + q * 0.6, oR: 0.8 + q * 0.6, gx: 6 * d });
      yield r.w8(600);
    }
    // Then it has to be sat upon.
    cross(r);
    const x0 = r.m.x,
      up = p.y + 54 - r.fl;
    r.to({ sy: 0.8 });
    yield r.w8(180);
    r.to({ sy: 1 });
    r.ground(null);
    yield r.fn("path", 420, (q) => {
      r.m.x = mix(x0, p.x, q);
      r.m.y = up * q + Math.sin(q * Math.PI) * 70;
    }, lin);
    r.kick({ sy: -5 });
    p.mad = 0.2;
    S.pat();
    glad(r, { brow: 0, sy: 0.9 });
    yield r.w8(700);
    // Do you feel that?
    open(r, { gy: 5 });
    for (let i = 0; i < 10; i++) {
      p.mad = 0.3 + i * 0.12;
      r.tw("y", up + (i % 2 ? i * 0.7 : 0), 100);
      r.kick({ sy: i % 2 ? 2 : -2 });
      r.to({ oL: 1 + i * 0.08, oR: 1 + i * 0.08 });
      if (i % 2) r.burst("steam", 2, (k) => off(r, p, k ? 36 : -36, 40, { vx: k ? 60 : -60, vy: -50, sway: 5, s: 1.1, life: 0.8 }));
      yield r.w8(130);
    }
    // Plop.
    p.lid = false;
    const l = put(r, p.x, p.y + 38, [44, 40, 44, 40], drawLid, { g: 1100, vy: 480, vx: 60 * d, vr: 360 * d, bounce: 0.3, low: 9, sides: 360 });
    S.crush();
    r.burst("drop", 14, () => off(r, p, rnd(-20, 20), 40, { col: p.col, vx: rnd(-170, 170), vy: rnd(-360, -120), g: 620, s: 1.1, life: 0.9 }));
    spawn((function* () {
      yield slide(r, p, "full", 0.15, 300);
    })());
    yield* flung(r, -200 * d, 240, -300 * d);
    r.brew = p.col;
    r.tw("wet", 0.7, 200);
    bored(r);
    yield r.w8(800);
    r.kick({ sy: 3 });
    r.to({ gx: 6, gy: -2, oL: 1, oR: 1 });
    yield r.w8(500);
    // Tasty, though.
    glad(r);
    r.tw("wet", 0, 900);
    yield r.w8(900);
    l.leave(r);
  },
  // This is not an ingredient.
  *bath(r, d, p) {
    yield r.w8(300);
    r.burst("bubble", 4, () => off(r, p, rnd(-18, 18), 40, { vy: -40, sway: 5, s: 1, life: 0.9 }));
    const k = beast(r, p.x, p.y + 10, [48, 8, 48, 72], (g, a) => {
      // A lobster, with a bathing cap.
      const t = a.age,
        br = Math.sin(t * 2.2) * 0.7,
        hx = a.hx * 0.8;
      g.save();
      g.clip("M-70 -120H70V-27Q30 -22 0 -22Q-30 -22 -70 -27Z");
      g.move(0, 10 - a.out * 10 + Math.sin(t * 1.7) * 1.2);
      for (const s of [-1, 1]) g.path(`M${f1(5 * s + hx)} -44Q${f1(12 * s)} -58 ${f1((26 + Math.sin(t * 2.4 + s) * 5) * s + a.tail[2] * 0.3)} ${f1(-60 + Math.sin(t * 3.1 + s) * 3)}`, "", "#a92a1e", 1.8, 1);
      g.path(`M-13 0V-26Q-13 ${f1(-42 - br)} 0 ${f1(-42 - br)}Q13 ${f1(-42 - br)} 13 -26V0Z`, "#ff5f4f", "#a92a1e", 2, 1);
      g.move(hx * 0.6, -br);
      g.path("M-13 -34Q-13 -50 0 -50Q13 -50 13 -34Q0 -38 -13 -34Z", "#7fc8f5", "#3d6f9c", 1.8, 1);
      for (const [x, y] of [[-5, -42], [4, -44], [0, -40]]) g.oval(x, y, 1.6, 1.6, WH, "", 0, 1);
      for (const s of [-1, 1]) {
        if (a.shut || a.lid < 0.25) g.path(`M${6 * s - 3} -30Q${6 * s} ${a.shut ? -27 : -30} ${6 * s + 3} -30`, "", INK, 2, 1);
        else g.oval(6 * s + hx * 0.5, -30, 2.2, 3.4 * a.lid, INK, "", 0, 1);
      }
      if (a.cross) g.path("M-9 -37L-3 -34M9 -37L3 -34", "", INK, 2, 1);
      for (const s of [-1, 1]) {
        const w = s > 0 ? a.wave : 0,
          q = Math.sin(t * 11) * w,
          cx = 24 * s + q * 4,
          cy = -37 - 10 * w + Math.sin(t * 2 + s) * 1.6,
          o = 0.35 + 0.3 * Math.sin(t * 2.6 + s * 2) + Math.abs(q) * 0.5;
        skin(g, [[`M${12 * s} -22Q${f1(25 * s)} -21 ${f1(cx)} ${f1(cy + 3)}`, 4.4]], "#ff5f4f", "#a92a1e", 1.5);
        g.save();
        g.move(cx, cy);
        g.turn(q * 22 + s * 8, 0, 0);
        g.path(`M0 5C-12 2 ${f1(-11 - o * 3)} -12 ${f1(-3 - o * 4)} -16Q${f1(-2 - o)} -10 0 -6Q${f1(2 + o)} -10 ${f1(4 + o * 4)} -15C${f1(11 + o * 2)} -11 11 2 0 5Z`, "#ff7a66", "#a92a1e", 1.8, 1);
        g.restore();
      }
      g.restore();
    }, { out: 0, shut: false, wave: 0, cross: false });
    k.move = (a) => {
      a.x = p.x;
      a.y = p.y + 10 + a.out * 11;
    };
    k.y = p.y + 10;
    yield slide(r, k, "out", 1, 500, spring2);
    startled(r, { gx: 6 * d, gy: -2 });
    yield r.w8(700);
    k.cross = true;
    yield r.w8(700);
    // Do you mind?
    r.squeeze = true;
    r.tw("turn", 1, 200);
    yield r.w8(1000);
    r.tw("turn", 0, 200);
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 1, gx: 6 * d });
    yield r.w8(400);
    k.cross = false;
    k.shut = true;
    for (let i = 0; i < 2; i++) {
      r.fx("note", off(r, k, 20 * -d, 48, { vy: -26, sway: 5, s: 0.9, life: 1 }));
      yield r.w8(350);
    }
    // A carrot for its back, if it would be so kind.
    k.shut = false;
    slide(r, k, "wave", 1, 200);
    yield r.w8(500);
    const c = put(r, r.m.x + 36 * d, r.fl + 60, [20, 22, 20, 22], (g) => {
      g.path("M-18 -3H6V3H-18Z", "#c98f5a", "#7a5433", 1.6, 1);
      g.path("M4 -8H18V4H4Z", "#f0d08a", "#a98a4a", 1.6, 1);
      g.path("M7 4V9M11 4V9M15 4V9", "", "#a98a4a", 2, 1);
    }, { d, k: 0.9 });
    yield grows(r, c, 200);
    slide(r, k, "wave", 0, 200);
    k.shut = true;
    yield* dash(r, p.x - 66 * d, 100);
    for (let i = 0; i < 8; i++) {
      r.to({ b: 10 * d, [d > 0 ? "rx" : "lx"]: 10 * d, [d > 0 ? "ry" : "ly"]: i % 2 ? -30 : -18, oL: 0.8, oR: 0.8 });
      slide(r, c, "x", p.x - 20 * d, 100);
      slide(r, c, "y", p.y + (i % 2 ? 58 : 46), 120);
      r.fx("bubble", off(r, k, -10 * d, 30, { vx: rnd(-20, 20), vy: -34, sway: 5, s: 0.7, life: 0.8 }));
      yield r.w8(150);
    }
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0 });
    c.leave(r);
    r.fx("heart", off(r, k, 0, 54, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    glad(r);
    yield r.w8(900);
    slide(r, k, "out", 0, 500).then(() => { k.gone = true; });
    yield r.w8(500);
    // So no soup today. A pizza is ordered.
    bored(r);
    yield r.w8(500);
  },
  // Only to be sure. And once more to be sure.
  *tastes(r, d, p) {
    for (let i = 0; i < 4; i++) {
      yield* spoonful(r, d, p, { quiet: i > 1 });
      slide(r, p, "full", 0.75 - i * 0.22, 200);
      r.to([{ gy: -5, gx: 3, oL: 0.8, oR: 1.1 }, { gy: -5, gx: -3, oL: 1.1, oR: 0.8 }, { oL: 0, oR: 0, c: -1, gy: 0 }, { oL: 0, oR: 0, c: -1, bl: 0.5 }][i]);
      yield r.w8([700, 600, 260, 260][i]);
      if (i < 2) {
        // A little salt.
        const s = put(r, p.x - 8 * d, p.y + 74, [14, 14, 14, 14], (g) => {
          g.path("M-6 -8L-7 8H7L6 -8Z", WH, "#5c6480", 1.6, 1);
          g.path("M-6 -8Q0 -15 6 -8Z", "#8b93b0", "#5c6480", 1.5, 1);
        });
        yield grows(r, s, 140);
        s.rot = 170 * d;
        for (let k = 0; k < 3; k++) {
          yield slide(r, s, "y", p.y + 66, 70);
          r.burst("grain", 5, () => off(r, s, rnd(-5, 5), -9, { vx: rnd(-9, 9), vy: rnd(40, 80), g: 380, s: rnd(0.8, 1.2), life: 0.3 }));
          yield slide(r, s, "y", p.y + 74, 70);
        }
        shrinks(r, s);
      }
    }
    // Plates are for guests.
    r.to({ gy: 0, bl: 0 });
    cross(r, { brow: 0.4 });
    const x0 = r.m.x;
    yield* dash(r, p.x - 60 * d, 160);
    p.move = (a) => {
      a.x = r.m.x + 38 * d;
      a.y = r.fl + 34;
      a.rot = a.tip || 0;
    };
    p.tip = 0;
    r.to({ sy: 1.12, oL: 0, oR: 0, c: 0.5, brow: 0 });
    yield slide(r, p, "tip", -70 * d, 300);
    for (let i = 0; i < 7; i++) {
      r.kick({ sy: i % 2 ? 3 : -3 });
      S.step(i % 2);
      p.full = Math.max(0, p.full - 0.04);
      yield r.w8(160);
    }
    p.full = 0;
    slide(r, p, "tip", 0, 300);
    yield r.w8(200);
    p.move = null;
    p.rot = 0;
    slide(r, p, "x", r.m.x + 66 * d, 300);
    yield slide(r, p, "y", r.base, 300);
    S.pat();
    // Round.
    r.tw("qx", 1.28, 500, spring2);
    r.to({ sy: 0.92, oL: 0.3, oR: 0.3, bl: 0.6 });
    yield r.w8(900);
    r.kick({ sy: 5, ear: 10 });
    r.fx("puff", { x: 60, y: 90, vy: -34, s: 0.7, grow: 0.5, life: 0.7 });
    startled(r, { bl: 0.6 });
    S.pat();
    yield r.w8(500);
    r.to({ oL: 0, oR: 0, c: -1 });
    r.tw("qx", 1, 700);
    yield r.w8(700);
    r.to({ bl: 0, sy: 1 });
  },
};
CLIPS.soup = function* (r) {
  const d = yield* stage(r, 170),
    s = put(r, r.m.x + 96 * d, r.base, [36, 4, 36, 40], drawStove, { fire: 0, d, high: 20, tone: "#8fc4ff", far: 110 });
  s.move = (a) => { a.glow = a.fire * 0.35; };
  yield grows(r, s, 300);
  const p = put(r, s.x, r.base + 170, [50, 8, 50, 160], drawSoupPot, { full: 0.8, boil: 0, waves: 0, col: "#7fb8e8", lid: false, lidUp: 0, mad: 0 });
  yield* dropsIn(r, p, r.base + 26);
  S.pat();
  s.shake = 2;
  slide(r, s, "fire", 1, 200);
  slide(r, p, "boil", 1, 800);
  r.to({ gx: 6 * d, gy: 2 });
  yield r.w8(400);
  const cols = ["#f5b066", "#e8794f", "#c98a3e", "#d9803a"];
  for (const i of [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 3)) {
    const v = put(r, r.m.x + 30 * d, r.fl + 70, [20, 20, 20, 20], (g) => VEG[i](g));
    r.to({ b: -5 * d, [d > 0 ? "ex" : "ax"]: 10 * d });
    yield grows(r, v, 170);
    if (i === 3) {
      // Is this one still good?
      r.to({ gy: -4 });
      yield r.w8(300);
    }
    slide(r, v, "rot", 260 * d, 460, lin);
    r.to({ b: 6 * d, ex: 0, ax: 0 });
    yield arc(r, v, p.x + 6 * d, p.y + 42, 46, 460);
    // Under it goes.
    v.gone = true;
    S.pat();
    p.col = cols[i];
    p.shake = 2;
    // It sinks in with a splash. What flies up is soup, and most of it falls back.
    const x1 = p.x + 6 * d;
    p.waves = 1;
    slide(r, p, "waves", 0, 700);
    r.burst("drop", 9, (k) => ({ x: 60 + x1 - r.m.x + (k - 4) * 2.4, y: 110 - p.y - r.oy() - 38, vx: (k - 4) * rnd(7, 13), vy: -rnd(130, 210) + Math.abs(k - 4) * 14, g: 620, s: rnd(0.55, 0.95), col: p.col, into: [p.x, 27, p.y + 37] }));
    yield r.w8(200);
  }
  for (let i = 0; i < 3; i++) {
    r.fx("steam", off(r, p, rnd(-16, 16), 46, { vy: -36, sway: 6, s: 1.1, life: 1.2 }));
    yield r.w8(230);
  }
  r.to({ b: 0 });
  yield* ends(r, "soup", d, p);
  slide(r, s, "fire", 0, 200);
  if (!p.leaving) p.leave(r);
  s.leave(r);
  rest(r);
};

// ---- an onion ----

function drawOnion(g, a) {
  const w = a.size2,
    p = (x, y) => f1(x * w) + " " + f1(y * w);
  g.path(`M${p(0, -36)}Q${p(-2, -42)} ${p(-7, -47)}M${p(0, -36)}Q${p(1, -43)} ${p(0, -50)}M${p(0, -36)}Q${p(3, -42)} ${p(8, -45)}`, "", "#9c8a58", 1.6, 1);
  solid(g, `M${p(-1.6, -39)}C${p(-3, -31)} ${p(-21, -27)} ${p(-21, -13)}C${p(-20.6, -3)} ${p(-9, 0)} ${p(0, 0)}C${p(9, 0)} ${p(20.6, -3)} ${p(21, -13)}C${p(21, -27)} ${p(3, -31)} ${p(1.6, -39)}Z`, a.col, 5 * w, 0.9);
  // Skins, from pole to pole.
  let d = "";
  for (const x of [-15, -9.6, -3.6, 2.6, 8.6, 14.4]) d += `M${p(x * 0.08, -35)}C${p(x * 0.5, -30)} ${p(x * 1.12, -20)} ${p(x * 1.05, -12)}Q${p(x * 0.8, -4)} ${p(x * 0.2, -0.6)}`;
  g.path(d, "", a.rim, 0.8, 0.45);
  g.path(`M${p(-13, -21)}Q${p(-16, -16)} ${p(-14, -10)}`, "", WH, 2 * w, 0.5);
  g.path("M-3 0L-5 2M0 0V2.6M3 0L4.6 2", "", "#8a744a", 0.9, 0.9);
  if (a.face > 0.1) {
    if (a.sad) {
      for (const x of [-7, 7]) g.path(`M${x - 3.4} -15.6Q${x} -12.4 ${x + 3.4} -15.6`, "", INK, 1.8, 1);
      weeps(g, (x, y) => f1(x) + " " + f1(y), [-7, 7], -13, -2, a.age, 1, 0.62);
    }
    else peep(g, [[-7, -15], [7, -15]], 2, 3 * a.face);
    g.path(a.sad ? "M-3.4 -6.6Q0 -9.6 3.4 -6.6" : "M-3.4 -8.4Q0 -6 3.4 -8.4", "", INK, 1.5, 1);
  }
}
// They well up, run down over the paper and drip from its lower edge. fast: it can not hold them back any more, and they come out of
// the corners of its eyes in two bows.
function* cries(r, n, fast = 1, level = () => r.fl) {
  r.tw("weep", 1, 350);
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    if (fast > 1)
      for (const e of [-1, 1])
        for (const k of [0, 1])
          r.later(k * 36, () => r.fx("drop", { x: 60 + 20 * e, y: 82, vx: e * (92 + 12 * Math.sin(i * 0.7 + k)), vy: -150 + 10 * Math.sin(i * 0.9 + k * 2), g: 520, s: 0.6 + 0.12 * ((i + k) % 3), into: [0, 1e5, level()] }));
    else if (i % 2 === 0) for (const e of [-1, 1]) r.fx("drop", { x: 60 + 18 * e + rnd(-1, 1), y: 104, vx: e * rnd(6, 26), vy: -20, g: 420, s: 0.6 });
    // It sobs.
    if (i % 4 === 0) r.kick({ sy: -2, ear: -4, b: 20 * s });
    yield r.w8(110 / fast);
  }
  r.tw("weep", 0, 900);
}
ENDS.onion = {
  // It gets deep.
  *flood(r, d, o) {
    const sea = put(r, r.m.x, r.base, [210, 8, 210, 110], drawSea, { wide: 200, full: 0, rough: 0.6 });
    r.squeeze = true;
    slide(r, sea, "full", 1.2, 2200);
    const level = () => r.base + Math.max(0, sea.full * 16 + 5);
    yield* cries(r, 18, 1.5, level);
    r.squeeze = false;
    startled(r, { gy: 5 });
    yield r.w8(300);
    r.squeeze = true;
    slide(r, sea, "full", 4, 2600);
    r.ground(null);
    spawn(cries(r, 24, 1.5, level));
    o.move = (a) => {
      const l = Math.max(0, sea.full * 16 - 26);
      a.y = r.base + l + Math.sin(a.age * 2.2) * 3;
      a.rot = Math.sin(a.age * 1.8) * 10;
    };
    // Paper swims.
    const float = (p) => {
      const l = Math.max(0, sea.full * 16 - 22);
      r.m.y = l + Math.sin(p * 22) * 3;
      r.m.spin = Math.sin(p * 16) * 7;
    };
    yield r.fn("path", 2700, float, lin);
    r.squeeze = false;
    open(r, { gx: 0 });
    yield r.fn("path", 1400, float, lin);
    // The onion drifts past. It has a sail now.
    r.to({ gx: 6 * d });
    slide(r, o, "x", o.x - 150 * d, 2600);
    o.sail = 0.05;
    slide(r, o, "sail", 1, 500, spring2);
    const was = o.draw;
    o.draw = (g, a) => {
      g.save();
      g.move(0, -34);
      g.size(a.sail, a.sail);
      g.move(0, 34);
      g.path("M0 -30V-66", "", "#7a5433", 2.4, 1);
      g.path("M2 -64Q20 -56 2 -40Z", WH, "#8296f2", 1.6, 1);
      g.restore();
      was(g, a);
    };
    yield r.fn("path", 2600, (p) => {
      float(p);
      r.g.gx = clamp((o.x - r.m.x) / 12, -7, 7);
    }, lin);
    // And somebody pulls the plug.
    startled(r, { gx: 0, gy: 6 });
    S.pat();
    slide(r, sea, "full", -0.4, 1300, inn);
    const x0 = r.m.x;
    yield r.fn("path", 1300, (p) => {
      const l = Math.max(0, sea.full * 16 - 22);
      r.m.y = l;
      r.m.spin = 720 * d * p * p;
      r.m.x = x0 + Math.sin(p * 20) * 14 * (1 - p);
    }, lin);
    r.m.y = r.m.spin = 0;
    sea.gone = true;
    o.move = null;
    r.to({ orb: 0.8, oL: 0.6, oR: 0.6, gy: 0 });
    yield r.w8(700);
    r.to({ orb: 0 });
    yield* shakesHead(r, 5);
    r.burst("drop", 8, () => ({ x: 60 + rnd(-40, 40), y: rnd(50, 100), vx: rnd(-160, 160), vy: rnd(-120, -20), g: 420, s: 0.8, life: 0.5 }));
    yield r.w8(400);
  },
  // Under the skin there is another skin.
  *layers(r, d, o) {
    const cols = [["#e8c48a", "#a9782a"], ["#f1e2b0", "#b59a4a"], ["#f3ecc9", "#b5a86a"], ["#eef2cf", "#9fb06a"], ["#f7f9e4", "#a9b98a"]];
    for (let i = 0; i < cols.length; i++) {
      r.to({ b: 11 * d, gy: 4, gx: 6 * d, [d > 0 ? "rx" : "lx"]: 14 * d, [d > 0 ? "ry" : "ly"]: -12 });
      yield r.w8(150);
      r.kick({ b: -70 * d });
      r.to({ b: -3 * d, rx: 0, ry: 0, lx: 0, ly: 0 });
      o.col = cols[i][0];
      o.rim = cols[i][1];
      slide(r, o, "size2", 1 - (i + 1) * 0.15, 160, spring2);
      const s = put(r, o.x, r.base + 12, [24, 10, 24, 30], (g) => g.path("M-16 0Q-18 -16 0 -18Q18 -16 16 0Q0 -8 -16 0Z", cols[Math.max(0, i - 1)][0], cols[i][1], 1.6, 1), { g: 700, vx: (-90 - i * 10) * d, vy: 240, vr: -260 * d, low: 2, k: 1 - i * 0.12 });
      s.until = 9;
      r.tw("weep", 0.5 + i * 0.12, 200);
      r.fx("drop", { x: 60 + 18 * d, y: 102, vx: 14 * d, vy: -20, g: 420, s: 0.7 });
      r.to({ oL: 1 + i * 0.12, oR: 1 + i * 0.12 });
      yield r.w8(330);
    }
    r.tw("weep", 0, 700);
    // And another one. And then...
    r.to({ b: 16 * d, gy: 6 });
    yield r.w8(700);
    slide(r, o, "size2", 0.1, 200);
    yield r.w8(260);
    o.k = 0.001;
    startled(r, { gx: 6 * d, gy: 6, b: 8 * d });
    yield r.w8(900);
    // So that is what is in an onion. Nothing. It thinks about that.
    r.to({ gx: 0, gy: -6, b: 0, oL: 0.6, oR: 0.6, sy: 0.94 });
    yield r.w8(1300);
    // Are there layers in me as well? One corner is lifted. Better not.
    r.to({ gx: 6, gy: -3, oL: 1, oR: 1, ear: 1.1 });
    yield r.w8(700);
    startled(r, { gx: 0, gy: 0, ear: -0.4 });
    yield r.w8(700);
    glad(r, { ear: 0.2, sy: 1 });
    yield r.w8(400);
  },
  // It is sorry. So is the onion.
  *friends(r, d, o) {
    yield* cries(r, 5);
    r.to({ b: -6 * d });
    yield r.w8(300);
    o.ky = 1.15;
    slide(r, o, "ky", 1, 300, spring2);
    yield slide(r, o, "face", 1, 200);
    startled(r, { gx: 6 * d });
    yield r.w8(800);
    for (let i = 0; i < 3; i++) {
      o.sad = true;
      r.fx("drop", off(r, o, (i % 2 ? 11 : -11), 6, { vx: i % 2 ? 20 : -20, vy: -30, g: 420, s: 0.6, life: 0.5 }));
      o.shake = 1;
      yield r.w8(260);
    }
    // Both of them, now.
    r.to({ oL: 0, oR: 0, c: 0.7, b: 0, gx: 0 });
    for (let i = 0; i < 3; i++) {
      yield* cries(r, 4);
      r.burst("drop", 2, (k) => off(r, o, k ? 11 : -11, 6, { vx: k ? 34 : -34, vy: -50, g: 420, s: 0.6, life: 0.5 }));
    }
    open(r);
    yield* dash(r, o.x - 46 * d, 100);
    r.to({ b: 15 * d, oL: 0, oR: 0, c: 0.6, bl: 0.5 });
    slide(r, o, "rot", -12 * d, 260);
    yield r.w8(500);
    o.sad = false;
    r.burst("heart", 3, (i) => off(r, o, -14 + i * 14, 42, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(900);
    slide(r, o, "rot", 0, 200);
    glad(r, { b: 0, bl: 0 });
    // It puts its own hat on it. For the kitchen one needs somebody like this.
    const hat = r.hat.kind || "toque";
    const h = hatFrom(r, hat, 30000);
    yield arc(r, h, o.x, r.base + 30, 40, 420);
    h.k = 0.8;
    o.ky = 0.85;
    slide(r, o, "ky", 1, 300, spring2);
    yield r.w8(700);
    yield* nods(r, 2);
    for (let i = 0; i < 4; i++) {
      slide(r, o, "rot", i % 2 ? 9 : -9, 130);
      slide(r, h, "rot", i % 2 ? 9 : -9, 130);
      yield r.w8(170);
    }
    h.leave(r);
    r.hat.back = Clock.now + 200;
    yield r.w8(700);
  },
};
CLIPS.onion = function* (r) {
  const d = yield* stage(r, 180),
    o = put(r, r.m.x + 76 * d, r.base + 5, [34, 8, 34, 74], drawOnion, { size2: 1, col: "#d9964a", rim: "#8a4f1e", face: 0, sad: false });
  const b = put(r, o.x, r.base, [40, 2, 40, 10], (g) => g.path("M-38 0V-5H34V0ZM34 -4H42V-1H34Z", "#c98f5a", "#7a5433", 1.6, 1), { d, back: true });
  grows(r, b, 260);
  yield grows(r, o, 320);
  r.to({ gx: 6 * d, gy: 3 });
  yield r.w8(400);
  // It looks so harmless.
  for (let i = 0; i < 4; i++) {
    r.to({ b: i % 2 ? 3 * d : 13 * d, sy: i % 2 ? 1.02 : 0.93 });
    if (i % 2 === 0) {
      o.shake = 2;
      S.pat();
    }
    yield r.w8(190);
  }
  // Oh. Oh no.
  r.to({ b: 0, sy: 1, oL: 0.8, oR: 0.8, gx: 0, gy: 0 });
  r.burst("steam", 3, (i) => off(r, o, -10 + i * 10, 40, { vx: -20 * d, vy: -30, sway: 6, s: 1, life: 1.2 }));
  yield r.w8(600);
  for (const q of [0.6, 0.35]) {
    r.to({ oL: q, oR: q, brow: -0.8 });
    r.kick({ ear: -5 });
    yield r.w8(330);
  }
  r.to({ brow: -0.8, oL: 0, oR: 0, c: 0.8 });
  yield* cries(r, 8);
  r.to({ brow: 0 });
  yield* ends(r, "onion", d, o);
  if (!b.leaving) b.leave(r);
  o.leave(r);
  rest(r);
};

// ---- behind the newspaper ----

// Held up in front of it. holes: for the eyes. open: how far it is unfolded. d: where it is folded.
function drawNews(g, a) {
  const w = 44 * a.open,
    h = 62,
    q = Math.sin(a.age * 3) * 1.2 + a.wave * Math.sin(a.age * 22) * 4,
    leaf = (s, k) => `M0 ${f1(-h + 2 + k)}Q${f1((w / 2) * s)} ${f1(-h - 4 + k)} ${f1(w * s + k * s)} ${f1(-h - q * s + k)}V${f1(-2 - q * s + k)}Q${f1((w / 2) * s)} ${f1(-6 + k)} 0 ${f1(k)}Z`;
  for (const s of [-1, 1]) {
    solid(g, leaf(s, 1.8), "#cfc7b4", 1, 0.8);
    solid(g, leaf(s, 0), s < 0 ? "#ece6d6" : "#e4ddcb", 2.4, 0.8);
  }
  g.save();
  g.size(a.open * a.flipped, 1);
  if (a.upside) {
    g.move(0, -h);
    g.turn(180, 0, 0);
  }
  // Its name does not matter. Everybody knows who publishes it.
  g.path("M-26.4 -51.4L-25.9 -58.6H-22.4L-19.3 -55.6L-19.7 -51.4Z", "#fbf8ef", "#3b3632", 1, 0.95);
  g.path("M-22.4 -58.6L-22.2 -55.8L-19.3 -55.6M-24.3 -54.2V-53.8M-21.7 -54.2V-53.8", "", "#3b3632", 0.9, 0.95);
  g.path("M-39 -54.4H-34.4M-32.6 -54.4H-29.6M-16.4 -54.4H-12.4M-10.4 -54.4H-6", "", "#3b3632", 3.2, 0.9);
  g.path("M-40 -50H-5M-40 -48.8H-5M5 -56H40", "", "#3b3632", 0.7, 0.8);
  let d = "";
  // Columns, set justified, with short last lines.
  for (let c = 0; c < 2; c++) for (let i = 0; i < 13; i++) d += `M${-40 + c * 18} ${-45 + i * 3}H${f1(-40 + c * 18 + (i % 6 === 5 ? 7 : 16))}`;
  for (let c = 0; c < 2; c++) for (let i = 0; i < 6; i++) d += `M${5 + c * 18.6} ${-24 + i * 3}H${f1(5 + c * 18.6 + (i === 5 ? 6 : 16.4))}`;
  g.path(d, "", "#8f8878", 0.9, 0.85);
  g.path("M5 -52H40V-28H5Z", "#b9b1a0", "", 0, 1);
  g.path("M5 -28V-36L14 -43L21 -37L29 -46L40 -35V-28Z", "#7f786a", "", 0, 1);
  g.oval(13, -47, 2.6, 2.6, "#e4ddcb", "", 0, 1);
  g.restore();
  g.path(`M0 ${-h + 2}V0`, "", "#8f8878", 0.9, 0.7);
  if (a.holes > 0.05)
    for (const x of [-14, 14]) {
      const R = [];
      for (let i = 0; i < 11; i++) {
        const u = i * 0.571,
          k = 1 + 0.09 * Math.sin(i * 4.7 + x);
        R.push(`${f1(x * a.open + Math.cos(u) * 8 * k * a.holes)} ${f1(-30 + Math.sin(u) * 9 * k * a.holes)}`);
      }
      g.path("M" + R.join("L") + "Z", a.empty ? "#6f7596" : WH, "#8f8878", 1, 1);
      // On its way through the air there is nobody behind it.
      if (!a.empty) peep(g, [[x * a.open + a.gx, -30 + a.gy]], 3.6 * a.holes, 5.4 * a.holes, { lid: a.lidded ? 0 : 1 });
    }
}
const reads = (r, x, y, more) => put(r, x, y, [56, 8, 56, 74], drawNews, Object.assign({ open: 0.1, holes: 0, gx: 0, gy: 0, wave: 0, flipped: 1, upside: false, lidded: false }, more));
// In front of its own face.
const inFront = (r, n) => {
  n.move = (a) => {
    a.x = r.m.x;
    a.y = r.fl + r.m.y - r.y - 2;
    a.rot = r.v.b * 0.2;
  };
};
// Somebody in a raincoat. Nobody knows who it is. One sees the tail.
function drawSuspect(g, a) {
  const tl = tailPath(a, -13, -7, 196, 28);
  skin(g, [[tl, 1.6]], "#c9a094", "#7d5a52", 0.9);
  for (const e of [0, 1]) {
    const [fx, fy] = footAt(a.phase + e * 0.5, 15 * a.walk, mix(3, 7, a.fast) * a.walk),
      x = -6 + e * 9 + fx;
    solid(g, `M${f1(x - 3)} ${f1(-fy)}V${f1(-5 - fy)}H${f1(x + 2)}Q${f1(x + 8)} ${f1(-4 - fy)} ${f1(x + 8.6)} ${f1(-fy)}Z`, "#4a3429", 1.2, 0.8);
  }
  g.move(0, -Math.abs(Math.sin(a.phase * 6.28)) * 2.4 * a.walk);
  g.turn(a.lean * 1.2 + Math.sin(a.phase * 6.28) * 3 * a.walk, 0, 0);
  // A trench coat: belt, buttons, and a hem that comes after him.
  const hem = clamp(a.tail[2] * 0.35, -9, 9),
    C = "#a58f6c",
    L = "#6f5c40";
  solid(g, `M${f1(-19 + hem)} ${f1(-2 - Math.abs(hem) * 0.3)}Q-17 -14 -13 -23Q-16 -32 -10 -41H10Q16 -32 12.6 -23Q17 -14 ${f1(18 + hem * 0.6)} -2Q${f1(hem)} ${f1(1 + hem * 0.1)} ${f1(-19 + hem)} ${f1(-2 - Math.abs(hem) * 0.3)}Z`, C, 4, 0.9);
  g.path(`M3 -34Q4 -18 ${f1(4 + hem)} -2.6M-9 -14Q-11 -8 ${f1(-10 + hem)} -3`, "", L, 1, 0.8);
  tube(g, "M-13.6 -22.6Q0 -20 13 -22.6", 2.8, "#8c7654", 0.6);
  g.path("M1 -23.4H6V-19.6H1Z", "", "#d8c48f", 1, 1);
  for (const y of [-31, -15, -8]) g.oval(7.4 + (y > -20 ? hem * 0.3 : 0), y, 1.1, 1.1, L, "", 0, 1);
  const paw = a.cheese ? "M9 -33Q19 -31 17 -20" : `M9 -33Q17 -28 ${f1(13 + a.lean * 0.2)} -17`;
  tube(g, paw, 6.4, C, 0.9);
  g.move(a.hx * 0.6, a.hy * 0.4 + Math.sin(a.phase * 6.28 - 0.9) * 1.2 * a.walk);
  g.turn(-a.lean * 0.7, 0, -40);
  // Collar up, hat down, and a long nose between them.
  solid(g, "M-9 -43Q-11 -55 1 -56Q10 -55 15 -49L22 -45.4Q22.6 -42.6 18 -41.6Q8 -38 -2 -39Q-8 -39.6 -9 -43Z", "#8f867f", 2.4, 0.8);
  g.oval(21.4, -44.8, 1.7, 1.5, "#c4707a", "", 0, 1);
  g.path("M17 -43Q22 -41 25 -41.6M17 -42.4Q21 -39 23.6 -38.6", "", "#5b524d", 0.6, 0.8);
  peep(g, [[9.4, -48.4]], 1.5, 2, { lid: a.lid });
  solid(g, "M-14 -36L-12 -46Q-4 -40 5 -39.4L12 -45L11 -35Q0 -31 -14 -36Z", "#bca57f", 1.8, 0.9);
  solid(g, "M-9 -57Q-10 -68 -2 -69Q1 -67.4 4 -69.4Q12 -68 12.6 -56Z", "#5a5148", 3, 0.8);
  g.path("M-9 -58.6Q2 -55.6 12.4 -57.6", "", "#2f2a26", 3, 1);
  solid(g, "M-19 -53Q-9 -59.6 2 -57.6Q14 -58.6 23 -52Q12 -52.6 3 -52.6Q-9 -52 -19 -53Z", "#5a5148", 1.2, 0.8);
  if (a.cheese) {
    g.save();
    g.move(24, -17);
    g.turn(-14, 0, 0);
    g.size(0.68, 0.68);
    drawCheese(g, a);
    g.restore();
    knob(g, 16.6, -19, 3.4, 2.9, "#c9a094", 0.8, 0.7);
  }
}
ENDS.paper = {
  // The suspect reads the newspaper, too.
  *both(r, d, n, s) {
    s.run = false;
    const m = reads(r, s.x, r.base, { open: 0.1 });
    S.fold();
    yield slide(r, m, "open", 0.86, 300);
    n.gx = 3 * d;
    yield r.w8(500);
    yield slide(r, m, "holes", 1, 200, spring2);
    m.gx = -3 * d;
    yield r.w8(700);
    // They look at each other. They look away.
    for (let i = 0; i < 3; i++) {
      n.gx = -3 * d;
      m.gx = 3 * d;
      yield r.w8(450);
      n.gx = 3 * d;
      yield r.w8(230);
      m.gx = -3 * d;
      yield r.w8(450);
    }
    // One step to the side. So does the other one.
    for (const e of [-1, 1]) {
      const x = clamp(r.m.x + 30 * e * d, r.lo, r.hi);
      slide(r, s, "x", s.x - 24 * e * d, 500);
      slide(r, m, "x", m.x - 24 * e * d, 500);
      yield go(r, x, { v: 60, rate: 9 });
      yield r.w8(300);
    }
    // And a third newspaper walks by, between the two of them.
    const from = edgeOf(r, -d),
      far = edgeOf(r, d),
      t = reads(r, from, r.base, { open: 0.7, holes: 1, gx: 3 * d });
    n.gx = -3 * d;
    yield r.fn("path", clamp(r.U * 3.4, 3400, 8000), (p) => {
      t.x = mix(from, far, p);
      t.rot = Math.sin(t.x * 0.09) * 4;
      t.y = r.base + Math.abs(Math.cos(t.x * 0.09)) * 3;
      n.gx = clamp((t.x - r.m.x) / 20, -3, 3);
      m.gx = clamp((t.x - s.x) / 20, -3, 3);
    }, lin);
    t.gone = true;
    yield r.w8(300);
    n.gx = 3 * d;
    m.gx = -3 * d;
    yield r.w8(700);
    for (const a of [n, m]) a.lidded = true;
    yield r.w8(160);
    for (const a of [n, m]) a.lidded = false;
    yield r.w8(500);
    m.leave(r);
    s.run = true;
    s.goesOff(d);
    yield r.w8(600);
  },
  // Nobody knows where the wind comes from.
  *wind(r, d, n, s) {
    s.run = false;
    r.burst("gust", 4, (i) => ({ x: -90 * d + 60, y: 30 + i * 20, vx: 260 * d, s: 1, life: 0.7 }));
    slide(r, n, "wave", 1, 300);
    r.hat.vx = 160 * d;
    n.gy = 0;
    n.gx = 0;
    yield r.w8(700);
    r.burst("gust", 5, (i) => ({ x: -90 * d + 60, y: 20 + i * 18, vx: 360 * d, s: 1.2, life: 0.6 }));
    n.move = null;
    s.back = true;
    n.holes = 1;
    n.empty = true;
    slide(r, n, "ky", 1, 200);
    slide(r, n, "rot", 300 * d, 900, lin);
    S.glide();
    r.to({ b: 14 * d, oL: 1.4, oR: 1.4, gx: 6 * d });
    // There it goes: onto the suspect.
    yield arc(r, n, s.x, r.base + 4, 70, 900);
    n.rot = 0;
    n.wave = 0;
    n.holes = 1;
    n.empty = false;
    n.gx = -3 * d;
    S.pat();
    startled(r, { gx: 6 * d, b: 0 });
    yield r.w8(700);
    // Now the suspect is watching Tab. And Tab stands there without anything.
    r.to({ gx: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    // It is a sheet of paper itself, after all. Whoever shuts both eyes can not be seen.
    r.to({ sy: 1.02, ear: 0.1, oL: 0, oR: 0, c: 0.15 });
    yield r.w8(900);
    n.gx = 3 * d;
    yield r.w8(400);
    // Still there?
    r.to({ [d > 0 ? "oR" : "oL"]: 0.5, gx: 6 * d });
    yield r.w8(420);
    n.gx = -3 * d;
    r.to({ oL: 0, oR: 0 }, 2);
    yield r.w8(600);
    s.run = true;
    slide(r, n, "x", r.m.x + 64 * d, 800);
    yield slide(r, s, "x", r.m.x + 64 * d, 800);
    s.run = false;
    n.gy = 2;
    yield r.w8(600);
    n.gy = 0;
    // Nothing on it. It leaves.
    s.run = true;
    n.goesOff(d);
    s.goesOff(d);
    yield r.w8(1000);
    r.to({ oL: d > 0 ? 0.2 : 1, oR: d > 0 ? 1 : 0.2, gx: 5 * d });
    yield r.w8(500);
    glad(r);
    yield r.w8(700);
  },
  // Nine across: a round thing with holes, six letters.
  *crossword(r, d, n, s) {
    // It has started to read.
    n.gy = -3;
    for (let i = 0; i < 4; i++) {
      n.gx = i % 2 ? 3 : -3;
      yield r.w8(380);
    }
    s.run = false;
    n.gy = 2;
    yield r.w8(400);
    const p = put(r, r.m.x + 30, r.fl + 40, [12, 20, 12, 20], (g) => {
      g.path("M0 0L10 -18L14 -16L4 2L-1 4Z", "#ffc94d", "#8a6a1e", 1.4, 1);
    });
    for (let i = 0; i < 5; i++) {
      p.x = r.m.x + 12 + (i % 2) * 7;
      slide(r, p, "y", r.fl + 40 - i * 4, 160);
      r.kick({ b: i % 2 ? 14 : -14 });
      yield r.w8(230);
    }
    n.gy = -3;
    n.gx = 0;
    yield r.w8(900);
    // It comes nearer, and reads along.
    s.run = true;
    s.d = -d;
    yield slide(r, s, "x", r.m.x + 74 * d, 1100);
    s.run = false;
    slide(r, s, "rot", -9 * d, 300);
    yield r.w8(700);
    // It knows that one.
    for (let i = 0; i < 3; i++) {
      r.fx("glyph", off(r, s, -14 * d, 60, { vx: -14 * d, vy: -26, s: 1.2, life: 1, n: 5, col: "#ffd23d" }));
      slide(r, s, "ky", 1.05, 90).then(() => slide(r, s, "ky", 1, 90));
      yield r.w8(260);
    }
    n.gx = 3 * d;
    yield r.w8(400);
    // Cheese!
    n.holes = 1;
    n.gx = 0;
    n.gy = 2;
    for (let i = 0; i < 6; i++) {
      p.x = r.m.x - 10 + i * 5;
      p.y = r.fl + 30 + (i % 2) * 4;
      yield r.w8(90);
    }
    p.leave(r);
    n.gy = 0;
    n.lidded = true;
    r.fx("twinkle", { x: 60, y: 10, vy: -10, s: 1.2, life: 0.6 });
    yield r.w8(500);
    n.lidded = false;
    n.gx = 3 * d;
    yield r.w8(500);
    // Wait.
    startled(r, { gx: 6 * d });
    slide(r, n, "open", 0.1, 160);
    yield r.w8(250);
    n.gone = true;
    s.rot = 0;
    s.d = d;
    s.run = true;
    s.ky = 1.1;
    slide(r, s, "ky", 1, 200);
    s.goesOff(d);
    cross(r, { gx: 6 * d });
    yield* dash(r, r.m.x + 110 * d, 230);
    r.to({ gx: 0, brow: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    glad(r);
    yield r.w8(500);
  },
};
CLIPS.paper = function* (r) {
  const d = yield* stage(r, 280);
  // Quite unsuspicious.
  r.to({ gy: -5, gx: -6 * d, oL: 0.7, oR: 0.7 });
  for (let i = 0; i < 2; i++) {
    r.fx("note", { x: 60 - 30 * d, y: 78, vx: -20 * d, vy: -24, sway: 4, s: 0.8, life: 0.9 });
    yield r.w8(300);
  }
  // It holds it low, and reads over the edge of it.
  const n = reads(r, r.m.x, r.fl, { upside: true, ky: 0.32 });
  inFront(r, n);
  S.fold();
  r.to({ gx: 0, gy: 0, oL: 0.9, oR: 0.9 });
  yield slide(r, n, "open", 1, 340, spring2);
  for (const q of [-5, 5]) {
    r.to({ gx: q });
    yield r.w8(350);
  }
  // It is upside down.
  n.wave = 0.5;
  slide(r, n, "flipped", 0.05, 160).then(() => {
    n.upside = false;
    n.wave = 0;
    slide(r, n, "flipped", 1, 160);
  });
  r.to({ gx: 0, oL: 1.2, oR: 1.2 });
  yield r.w8(600);
  // Now it goes up, and one still sees who is behind it.
  slide(r, n, "ky", 1, 260);
  yield r.w8(70);
  yield slide(r, n, "holes", 1, 150, spring2);
  for (const q of [-3, 3]) {
    slide(r, n, "gx", q, 160);
    yield r.w8(430);
  }
  // There.
  const s = beast(r, d > 0 ? r.U + 50 : -50, r.base, [50, 12, 50, 84], drawSuspect, { d: -d, run: true, cheese: true });
  slide(r, n, "gx", 3 * d, 120);
  const x1 = clamp(r.m.x + 190 * d, 40, r.U - 40);
  yield slide(r, s, "x", x1, clamp(Math.abs(s.x - x1) * 6, 700, 2400), glide);
  s.run = false;
  yield r.w8(300);
  // It turns round. Nobody is looking, not at all.
  s.d = -d;
  n.lidded = true;
  yield r.w8(900);
  s.d = d;
  n.lidded = false;
  yield r.w8(300);
  // After it, on tiptoe, behind the newspaper.
  s.run = true;
  slide(r, s, "x", s.x + 26 * d, 1300);
  yield go(r, r.m.x + 44 * d, { v: 40, rate: 8, lean: 3, sy: 1.06 });
  s.d = -d;
  yield* ends(r, "paper", d, n, s);
  if (!n.gone && !n.leaving) {
    n.move = null;
    n.leave(r);
  }
  if (!s.gone && !s.leaving) s.leave(r);
  rest(r);
};

// ---- the board with the strings ----

const PINS = [[-44, -98], [0, -106], [44, -96], [-40, -56], [42, -58], [2, -62]];
function drawPinboard(g, a) {
  g.turn(a.tip, 0, 0);
  tube(g, "M-42 0L-30 -52M42 0L30 -52", 4, WOOD2, 0.8);
  solid(g, "M-70 -126H70V-36H-70Z", WOOD, 2.4);
  g.path("M-70 -126L-64.6 -120.6M70 -126L64.6 -120.6M-70 -36L-64.6 -41.4M70 -36L64.6 -41.4", "", GRAIN, 0.9, 0.7);
  g.path("M-64.6 -120.6H64.6V-41.4H-64.6Z", "#c2a077", "#6e4a2d", 0.9, 1);
  // Cork.
  let c = "";
  for (let i = 0; i < 46; i++) {
    const x = -62 + ((i * 47) % 124),
      y = -118 + ((i * 31) % 75);
    c += `M${x} ${y}L${f1(x + 1.4)} ${f1(y + (i % 3) - 1)}`;
  }
  g.path(c, "", "#8a6846", 1.1, 0.5);
  PINS.forEach(([x, y], i) => {
    if (i >= a.cards) return;
    g.save();
    g.move(x, y);
    g.turn((i % 3 - 1) * 5 + (i % 2) * 2, 0, -9);
    g.path("M-12 -7.4H14.4V15.6H-12Z", "#3a2a1c", "", 0, 0.22);
    solid(g, "M-13 -9H13V14H-13Z", i % 2 ? "#f1ead9" : "#fbf8f0", 0.8, 0.5);
    if (a.all && (i < 5 || a.all)) {
      g.save();
      g.move(0, 3);
      g.size(0.62, 0.62);
      miniTab(g, i < 5 ? {} : { wide: true });
      g.restore();
    } else if (i === 0) {
      g.save();
      g.move(0, 12);
      g.size(0.4, 0.4);
      paintMouse(g, 0, false);
      g.restore();
    } else if (i === 1) {
      g.save();
      g.move(0, 10);
      g.size(0.5, 0.5);
      drawCheese(g, a);
      g.restore();
    } else if (i === 2) g.path("M-7 9Q-8 3 -5 1Q-2 -1 -2 4Q-2 9 -4.6 9.4ZM3 4Q2 -2 5 -4Q8 -6 8 -1Q8 4 5.4 4.4Z", "#5b5148", "", 0, 0.9);
    else if (i === 3) g.path("M-8 9V0L0 -6L8 0V9ZM-2 9V3H2V9", "", "#5b5148", 1.2, 1);
    else if (i === 4) g.path("M-8 6L8 6M-8 6Q-6 -3 0 -3Q6 -3 8 6M0 -3V-6", "", "#5b5148", 1.2, 1);
    else g.path("M-4 -2Q-4 -6 0 -6Q4 -6 4 -2Q4 1 0 2V4.4M0 8.4V8.6", "", PIN, 2, 0.95);
    knob(g, 0, -8.4, 2.2, 2.2, PIN, 0.8, 0.5);
    g.restore();
  });
  let s = "";
  a.lines.forEach(([i, k, p]) => {
    const [x, y] = PINS[i],
      [u, v] = PINS[k];
    s += `M${x} ${y - 8.4}Q${f1((x + mix(x, u, p)) / 2)} ${f1((y + mix(y, v, p)) / 2 - 8.4 + a.slack)} ${f1(mix(x, u, p))} ${f1(mix(y, v, p) - 8.4)}`;
  });
  if (s) {
    g.save();
    g.move(1.2, 2);
    g.path(s, "", "#3a2a1c", 1.2, 0.25);
    g.restore();
    g.path(s, "", PIN, 1.3, 1);
  }
  if (a.fish) g.path("M-40 -78Q-10 -104 26 -78Q-10 -52 -40 -78ZM26 -78L52 -94V-62Z", "", PIN, 2.6, a.fish);
}
function* threads(r, b, i, k, ms = 240) {
  const l = [i, k, 0];
  b.lines.push(l);
  yield r.fn("thread", ms, (p) => { l[2] = p; }, ease);
  S.pat();
}
ENDS.board = {
  // It was Tab all along.
  *itself(r, d, b) {
    for (const i of [0, 1, 2, 3, 4]) yield* threads(r, b, i, 5, 150);
    r.to({ gx: 6 * d, gy: -4, oL: 1.1, oR: 1.1, b: 0 });
    yield r.w8(600);
    // It takes a step back.
    yield go(r, clamp(r.m.x - 34 * d, r.lo, r.hi), { v: 50, rate: 8 });
    r.m.side = d;
    r.m.big = r.m.ma = r.m.mx = r.m.my = 0;
    r.setProp("lens");
    yield r.w8(250);
    r.to({ ex: 4 * d, ey: 6 });
    yield r.tw("big", 1, 350);
    b.all = true;
    b.shake = 1;
    yield r.w8(900);
    r.tw("big", 0, 250);
    startled(r, { gx: 6 * d, gy: -4, ex: 0, ey: 0 });
    r.fx("bang", { x: 60, y: 6, vy: -14, s: 1.2, life: 0.8 });
    yield r.w8(900);
    r.to({ pr: 0, gx: 0, gy: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(250);
    r.setProp("");
    // Where was I last night? It has no alibi.
    r.to({ gy: -7, gx: -4, oL: 0.8, oR: 0.8 });
    yield r.w8(900);
    sweat(r, 1);
    yield* looksAround(r);
    // It arrests itself: both lower corners together.
    cross(r);
    r.to({ lx: 22, rx: -22, ly: -8, ry: -8, t: 0 });
    S.pat();
    yield r.w8(900);
    bored(r, { brow: 0 });
    yield r.w8(700);
    // For lack of proof, it lets itself go again.
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0 });
    yield slide(r, b, "tip", 86 * d, 360, inn);
    S.crush();
    r.burst("dust", 6, (i) => off(r, b, d * (20 + i * 16), 2, { vx: rnd(-40, 40), vy: -30, s: 1.1, life: 0.6 }));
    r.to({ gy: -5, gx: -6 * d, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 3; i++) {
      r.fx("note", { x: 60 - 28 * d, y: 78, vx: -22 * d, vy: -24, sway: 4, s: 0.8, life: 0.9 });
      yield r.w8(300);
    }
  },
  // Too much string.
  *tangled(r, d, b) {
    const pairs = [[0, 5], [5, 2], [2, 3], [3, 1], [1, 4], [4, 0], [0, 2], [3, 4]];
    cross(r, { brow: 0.5 });
    for (const [i, k] of pairs) {
      r.to({ b: rnd(-8, 12) * d, [d > 0 ? "rx" : "lx"]: rnd(6, 18) * d, [d > 0 ? "ry" : "ly"]: rnd(-34, -10) });
      yield* threads(r, b, i, k, 120);
    }
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0 });
    yield r.w8(200);
    // Once around the board, and once around itself. And again.
    const t = put(r, r.m.x, r.fl, [170, 20, 170, 110], (g, a) => {
      const w = 34 * Math.abs(Math.cos(r.m.turn * Math.PI));
      if (a.line) g.path(`M${f1(w * d)} -30Q${f1((b.x - a.x) / 2)} -18 ${f1(b.x - a.x - 44 * d)} -62`, "", "#d8394f", 2.2, 1);
    }, { line: true }),
      wool = (r.cords = { turns3: 0, hues: ["#d8394f"] });
    t.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y - r.y;
    };
    slide(r, wool, "turns3", 5, 1020, lin);
    for (let i = 0; i < 3; i++) {
      r.tw("turn", 2, 330, lin);
      r.kick({ sy: 2 });
      yield r.w8(340);
      r.m.turn = 0;
    }
    startled(r, { gy: 4 });
    yield r.w8(700);
    // It pulls. The board gives in first.
    r.squeeze = true;
    for (let i = 0; i < 3; i++) {
      r.to({ b: -12 * d });
      b.shake = 3;
      slide(r, b, "tip", -(4 + i * 4) * d, 120);
      yield r.w8(230);
      r.to({ b: 4 * d });
      yield r.w8(150);
    }
    r.squeeze = false;
    startled(r, { gx: 6 * d, b: 0 });
    yield slide(r, b, "tip", -80 * d, 420, inn);
    S.crush();
    r.kick({ sy: -5 });
    r.m.qv = 110;
    r.tw("qy", 0.5, 70);
    r.tw("qx", 1.2, 70);
    r.burst("dust", 8, (i) => ({ x: 20 + i * 12, y: 104, vx: rnd(-60, 60), vy: -30, s: 1.2, life: 0.7 }));
    b.lines = [];
    b.cards = 3;
    yield r.w8(900);
    b.back = true;
    r.tw("qy", 1, 420, spring2);
    r.tw("qx", 1, 420, spring2);
    yield slide(r, b, "y", r.base - 130, 600, inn);
    b.gone = true;
    t.line = false;
    // It hops home, as a parcel.
    bored(r);
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      r.jump(170);
      yield r.tw("x", clamp(r.m.x - 34 * d, r.lo, r.hi), 330);
    }
    r.to({ sy: 0.8 });
    r.squeeze = true;
    yield r.w8(300);
    r.to({ sy: 1.12 });
    r.squeeze = false;
    t.gone = true;
    r.cords = null;
    S.pat();
    r.burst("bit", 12, () => ({ x: 60 + rnd(-30, 30), y: rnd(50, 100), vx: rnd(-200, 200), vy: rnd(-200, -20), g: 420, vr: 400, col: "#d8394f", s: 1.2, life: 0.7 }));
    glad(r, { sy: 1 });
    yield r.w8(700);
  },
  // Seen from a little further away, it is a fish.
  *fish(r, d, b) {
    for (const [i, k] of [[0, 1], [1, 4], [4, 5], [5, 0], [1, 2], [2, 4]]) yield* threads(r, b, i, k, 150);
    yield go(r, clamp(r.m.x - 40 * d, r.lo, r.hi), { v: 50, rate: 8 });
    r.to({ b: 12, gx: 6 * d, gy: -4, oL: 0.7, oR: 1.1 });
    yield r.w8(600);
    r.to({ b: -12 });
    slide(r, b, "fish", 1, 700);
    for (const l of b.lines) l[2] = 1;
    yield r.w8(400);
    b.lines = [];
    startled(r, { b: 0, gx: 6 * d, gy: -4 });
    yield r.w8(600);
    // Somebody else has seen it, too.
    const c = cat(r, d > 0 ? r.U + 40 : -40, r.base, { d: -d });
    yield slide(r, c, "x", b.x + 74 * d, 1300, out);
    yield r.w8(500);
    slide(r, c, "ky", 0.82, 260);
    yield r.w8(350);
    c.ky = 1;
    yield arc(r, c, b.x + 22 * d, r.base + 44, 40, 300);
    S.crush();
    b.shake = 5;
    slide(r, b, "fish", 0, 100);
    slide(r, c, "y", r.base, 260, inn);
    yield slide(r, b, "ky", 0.1, 300, inn);
    S.crush();
    b.back = true;
    r.burst("bit", 14, () => off(r, b, rnd(-50, 50), rnd(20, 60), { vx: rnd(-160, 160), vy: rnd(-260, -60), g: 520, vr: 400, col: pick(["#d8394f", "#ffffff", "#c99a63"]), s: 1.3, life: 0.8 }));
    startled(r, { gx: 6 * d, gy: 2 });
    yield r.w8(700);
    c.joy = true;
    for (let i = 0; i < 4; i++) {
      slide(r, c, "rot", i % 2 ? 7 : -7, 150);
      yield r.w8(180);
    }
    c.rot = 0;
    r.fx("heart", off(r, c, 0, 66, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    bored(r, { gx: 6 * d });
    yield r.w8(800);
    // The case is put to the other ones that the cat has solved.
    yield* nods(r, 1);
    c.joy = false;
    c.d = d;
    c.goesOff(d);
    yield r.w8(700);
  },
};
CLIPS.board = function* (r) {
  const d = yield* stage(r, 250),
    b = put(r, r.m.x + 136 * d, r.base, [150, 70, 150, 150], drawPinboard, { cards: 0, lines: [], slack: 6, tip: 0, all: false, fish: 0 });
  yield grows(r, b, 400);
  r.to({ gx: 6 * d, gy: -3 });
  for (let i = 1; i <= 6; i++) {
    r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 14 : 6) * d, b: (i % 2 ? 8 : 3) * d });
    b.cards = i;
    b.shake = 1;
    S.pat();
    yield r.w8(190);
  }
  r.to({ ex: 0, ax: 0, b: 0, sy: 0.96, oL: 0.7, oR: 0.7 });
  // It walks up and down. That helps.
  for (const e of [-1, 1]) {
    yield go(r, clamp(r.m.x + 40 * e * d, r.lo, r.hi), { v: 54, rate: 7, lean: 5 });
    r.fx("bubble", { x: 34, y: 80, vx: -8, vy: -28, sway: 5, s: 0.7, life: 1.3 });
    r.to({ gx: 6 * d, gy: -3 });
    yield r.w8(330);
  }
  r.kick({ ear: 10 });
  open(r, { gx: 6 * d, gy: -4, sy: 1.03 });
  yield r.w8(400);
  yield* ends(r, "board", d, b);
  if (!b.gone) b.leave(r);
  rest(r);
};

// ---- who has been at the cheese ----

function drawCheese(g, a) {
  solid(g, "M-19 0V-11L20 -8.6V0Z", "#e3b558", 1.8, 0.9);
  solid(g, "M-19 -11L10 -19.4Q17 -18 20 -8.6Z", "#f0cd7c", 1.4, 0.9);
  g.path("M-19 -10.6L-19 0", "", "#c08a3c", 2.4, 1);
  for (const [x, y, s] of [[-10, -4.4, 2.5], [2, -3, 1.6], [10, -4.8, 2.7]]) {
    g.oval(x, y, s, s * 0.9, "#b9853a", "", 0, 1);
    g.oval(x + 0.5, y + 0.6, s * 0.76, s * 0.62, "#d3a04b", "", 0, 1);
  }
  g.oval(4, -13, 2.6, 1.2, "#cf9c48", "", 0, 0.9);
}
function drawCrate(g, a) {
  // One edge stays on the floor, and the other one is propped up.
  g.turn(a.up * 26, 34, 0);
  // Slats with gaps, and the dark inside.
  g.path("M-32 -1V-43H32V-1Z", "#3f2c1f", "", 0, 1);
  for (let i = 0; i < 4; i++) {
    const y = -44 + i * 11;
    solid(g, `M-34 ${y}H34V${y + 9.6}H-34Z`, i % 2 ? "#ad8155" : WOOD, 1.4, 0.8);
    g.path(`M-28 ${f1(y + 3 + (i % 2))}Q-6 ${f1(y + 5)} 12 ${f1(y + 3)}M4 ${f1(y + 7)}Q16 ${f1(y + 5.6)} 29 ${f1(y + 6.6)}`, "", GRAIN, 0.7, 0.5);
  }
  for (const x of [-29, 29]) {
    solid(g, `M${x - 5} -45H${x + 5}V0H${x - 5}Z`, "#c79a6b", 1.4, 0.8);
    for (let i = 0; i < 4; i++) g.oval(x, -39 + i * 11, 1, 1, "#4a3a30", "", 0, 0.9);
  }
}
ENDS.thief = {
  // Something is in the box. It is Tab.
  *trapped(r, d, c, k, s, m) {
    // A quick one. It goes round the back.
    m.run = true;
    yield slide(r, m, "x", c.x - 8 * d, 400);
    k.shake = 1;
    slide(r, m, "x", c.x + 90 * d, 420);
    slide(r, c, "x", c.x + 104 * d, 420);
    startled(r, { gx: 6 * d, gy: 4 });
    yield r.w8(450);
    m.run = false;
    m.d = -d;
    // Where is it? It looks. Closely.
    yield* dash(r, k.x - 34 * d, 220);
    r.to({ b: 20 * d, sy: 0.7, gy: 6, oL: 1.2, oR: 1.2 });
    yield r.tw("x", k.x - 6 * d, 300);
    yield r.w8(400);
    s.gone = true;
    slide(r, k, "up", 0, 120, inn);
    r.to({ sy: 0.8, b: 0 }, 2);
    r.m.qv = 74;
    r.tw("qx", 0.6, 120);
    r.tw("qy", 0.4, 120);
    yield r.w8(130);
    S.crush();
    r.v.h = 0;
    r.m.x = k.x;
    k.ky = 1.2;
    slide(r, k, "ky", 1, 260, spring2);
    k.full = true;
    r.burst("dust", 6, (i) => off(r, k, (i - 2.5) * 16, 2, { vx: (i - 2.5) * 40, vy: -24, s: 1, life: 0.6 }));
    yield r.w8(260);
    for (let i = 0; i < 3; i++) {
      k.shake = 4;
      slide(r, k, "y", r.base + 8, 80).then(() => slide(r, k, "y", r.base, 80));
      S.pat();
      yield r.w8(180);
    }
    // Two eyes in the dark.
    const e = put(r, k.x, r.base, [30, 2, 30, 34], (g, a) => {
      g.path("M-24 -13H24V-27H-24Z", "#2b1a10", "#7a5433", 1.8, 1);
      for (const x of [-8, 8]) {
        if (a.lidded) g.path(`M${x - 4} -20H${x + 4}`, "", WH, 2.4, 1);
        else {
          g.oval(x, -20, 5, 5.6, WH, "", 0, 1);
          g.oval(x + a.gx, -20, 2.2, 3, INK, "", 0, 1);
        }
      }
    }, { gx: 0, lidded: false });
    for (const q of [-2.4, 2.4, 2.4 * d]) {
      e.gx = q;
      yield r.w8(400);
    }
    // Out there, somebody is eating.
    for (let i = 0; i < 3; i++) {
      r.burst("crumb", 2, () => off(r, c, 0, 14, { vx: rnd(-50, 50), vy: -50, g: 420, s: 1, life: 0.5 }));
      c.k -= 0.12;
      m.ky = i % 2 ? 0.9 : 1.1;
      yield r.w8(330);
    }
    m.ky = 1;
    // It is let out again. One is not like that.
    e.lidded = true;
    yield r.w8(400);
    m.run = true;
    yield slide(r, m, "x", k.x + 46 * d, 500);
    m.run = false;
    e.gone = true;
    slide(r, k, "up", 1, 300);
    slipsOut(r, 400);
    r.to({ sy: 0.7, oL: 1.2, oR: 1.2, gx: 6 * d });
    yield r.w8(300);
    yield go(r, clamp(k.x - 60 * d, r.lo, r.hi), { v: 150, rate: 24, sy: 0.7, lean: 7 });
    r.to({ sy: 1 });
    yield r.w8(500);
    bored(r, { gx: 6 * d });
    yield r.w8(500);
    yield* nods(r, 1);
    m.d = d;
    m.run = true;
    m.goesOff(d);
    yield r.w8(600);
  },
  // It follows it home.
  *family(r, d, c, k, s, m) {
    // It is not even in the trap. It stands there with a lamp and takes the cheese along.
    m.run = true;
    yield slide(r, m, "x", c.x - 16 * d, 420);
    const hole = put(r, clamp(k.x + 170 * d, 40, r.U - 40), r.base, [34, 2, 34, 48], (g, a) => {
      g.path("M-30 0V-16Q-30 -44 0 -44Q30 -44 30 -16V0Z", "#5e3a1e", "#3a2416", 3, 1);
      g.path("M-24 0V-16Q-24 -38 0 -38Q24 -38 24 -16V0Z", a.lit ? "#ffdf9a" : "#1f1520", "", 0, 1);
      if (a.lit) {
        g.path("M-14 -2V-12H14V-2M-16 -13H16", "", "#8a5a34", 2.4, 1);
        for (let i = 0; i < a.many; i++) {
          g.save();
          g.move(-12 + i * 12, -13 - Math.abs(Math.sin(a.age * 6 + i)) * 3 * a.joy);
          g.size(0.34, 0.34);
          paintMouse(g, a.age, false);
          g.restore();
        }
      }
    }, { back: true, lit: false, many: 3, joy: 0, glow: 0, high: 18, far: 120 });
    grows(r, hole, 300);
    k.shake = 1;
    slide(r, c, "x", hole.x - 20 * d, 1700);
    slide(r, m, "x", hole.x - 46 * d, 1700);
    r.to({ gx: 6 * d, oL: 0.7, oR: 0.7, brow: 0.6 });
    yield r.w8(500);
    yield go(r, clamp(hole.x - 96 * d, r.lo, r.hi), { v: 80, rate: 12, lean: 8, sy: 0.86 });
    m.gone = true;
    c.k = 0.001;
    hole.lit = true;
    hole.glow = 0.5;
    slide(r, hole, "joy", 1, 300);
    // It bends down, quite far.
    r.m.side = d;
    r.m.big = r.m.ma = r.m.mx = r.m.my = 0;
    r.setProp("lens");
    r.to({ sy: 0.74, b: 14 * d, gy: 5, gx: 6 * d, brow: 0, oL: 1, oR: 1 });
    yield r.tw("big", 1, 400);
    yield r.w8(900);
    // Three little ones, and one cheese.
    r.to({ oL: 1.3, oR: 1.3 });
    r.fx("heart", off(r, hole, 0, 50, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(800);
    r.tw("big", 0, 250);
    r.to({ sy: 1, b: 0, gy: -5, gx: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(700);
    r.to({ pr: 0 });
    yield r.w8(200);
    r.setProp("");
    // The detective has not seen anything.
    const p = put(r, r.m.x + 34 * d, r.fl + 40, [22, 4, 22, 24], drawCheese, { d });
    yield grows(r, p, 260);
    r.to({ b: 9 * d, gx: 6 * d, gy: 4 });
    yield arc(r, p, hole.x - 34 * d, r.base, 20, 500);
    glad(r, { b: 0, gy: 0 });
    yield r.w8(500);
    slide(r, p, "x", hole.x, 400);
    yield slide(r, p, "k", 0.3, 400);
    p.gone = true;
    r.burst("heart", 3, (i) => off(r, hole, -16 + i * 16, 50, { vy: -28, sway: 5, s: 0.7, life: 1.2 }));
    yield r.w8(700);
    r.tw("turn", 1, 200);
    yield r.w8(200);
    hole.lit = false;
    hole.glow = 0;
    yield r.w8(300);
    yield r.tw("turn", 0, 200);
    hole.leave(r);
  },
  // Round and round, until nobody knows who runs after whom.
  *chase(r, d, c, k, s, m) {
    m.run = true;
    yield slide(r, m, "x", c.x - 10 * d, 400);
    s.gone = true;
    slide(r, k, "up", 0, 110, inn);
    // Too late.
    m.x = k.x - 44 * d;
    m.d = -d;
    c.k = 0.001;
    m.loot = true;
    yield r.w8(130);
    S.crush();
    k.shake = 3;
    startled(r, { gx: 6 * d, gy: 4 });
    yield r.w8(300);
    r.hurry = true;
    const x0 = r.m.x,
      w = Math.min(150, (r.hi - r.lo) / 2 - 10),
      mid = clamp(x0, r.lo + w, r.hi - w);
    const round = function* (ms, n, lead) {
      const a0 = r.m.x,
        b0 = m.x;
      let wx = r.m.x,
        wm = m.x;
      yield r.fn("path", ms, (p) => {
        const a = p * n * 6.283,
          q = Math.min(1, p * 5),
          x = mix(a0, mid + Math.sin(a - 0.5 + lead) * w, q),
          y = mix(b0, mid + Math.sin(a - lead) * w, q);
        r.m.x = clamp(x, r.lo, r.hi);
        m.x = y;
        if (Math.abs(x - wx) > 0.3) {
          r.dir = Math.sign(x - wx);
          r.g.b = 11 * r.dir;
          r.g.gx = 6 * r.dir;
        }
        if (Math.abs(y - wm) > 0.3) m.d = Math.sign(y - wm);
        wx = x;
        wm = y;
        r.g.ga = 1;
        r.rate = 28;
        if (Math.random() < 0.12) r.fx("dust", { x: 60 - 24 * r.dir, y: 106, vx: -40 * r.dir, vy: -20, s: 0.8, life: 0.5 });
      }, lin);
    };
    cross(r, { brow: 0.6 });
    yield* round(3600, 2, 0);
    // Wait, who is running after whom?
    r.to({ brow: 0, oL: 1.5, oR: 1.5 });
    yield* round(2000, 1, 0.5);
    r.hurry = false;
    r.to({ ga: 0, b: 0, gx: 0 });
    m.move = (a) => {
      a.x = r.m.x - 20 * d;
      a.y = r.fl + 72;
    };
    m.d = d;
    m.run = false;
    // It has lost it. It is sitting on its head.
    open(r);
    yield* looksAround(r, 450);
    r.burst("crumb", 4, () => ({ x: 40, y: 34, vx: rnd(-40, 40), vy: -30, g: 300, s: 1, life: 0.8 }));
    yield r.w8(500);
    r.to({ gy: -7, gx: -3 * d, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    m.ky = 1.15;
    slide(r, m, "ky", 1, 250, spring2);
    startled(r, { gy: -7 });
    yield r.w8(500);
    // It is given a piece of it. For keeping quiet.
    const p = put(r, r.m.x - 2 * d, r.fl + 80, [14, 4, 14, 14], (g) => g.path("M-7 0V-5L6 -9L8 0Z", "#ffd23d", "#c98a1e", 1.4, 1));
    r.to({ gy: -3, gx: 2 * d });
    yield arc(r, p, r.m.x, r.fl + 14, 10, 420);
    p.gone = true;
    r.squeeze = true;
    r.kick({ sy: -3 });
    yield r.w8(250);
    r.squeeze = false;
    glad(r, { gy: 0, bl: 0.5 });
    yield r.w8(900);
    m.move = null;
    r.to({ bl: 0 });
    yield arc(r, m, r.m.x + 60 * d, r.base, 30, 380);
    m.run = true;
    m.loot = false;
    m.goesOff(d);
    yield r.w8(700);
  },
};
CLIPS.thief = function* (r) {
  const d = yield* stage(r, 270),
    x = r.m.x + 128 * d,
    c = put(r, x, r.base, [24, 4, 24, 24], drawCheese, { d });
  yield grows(r, c, 260);
  r.to({ gx: 6 * d, gy: 3 });
  yield r.w8(400);
  // A box, and a stick. Nobody has ever thought of that.
  const k = put(r, x, r.Hh + 90, [64, 24, 64, 80], drawCrate, { up: 0, d });
  yield* dropsIn(r, k, r.base + 30);
  const s = put(r, x - 23 * d, r.base, [4, 2, 4, 36], (g) => tube(g, "M0 0L0.6 -26.4", 3, WOOD, 0.8));
  yield grows(r, s, 200);
  slide(r, k, "y", r.base, 160);
  yield slide(r, k, "up", 1, 160);
  k.shake = 1;
  S.pat();
  glad(r);
  yield r.w8(600);
  // And now it is not here. Whoever shuts both eyes can not be seen.
  open(r, { gx: 0 });
  yield go(r, clamp(r.m.x - 56 * d, r.lo, r.hi), { v: 60, rate: 10 });
  const near = d > 0 ? "oR" : "oL";
  r.to({ sy: 1.02, gx: 0, gy: 0, ear: 0.1, oL: 0, oR: 0, c: 0.15 });
  yield r.w8(900);
  const m = mouse(r, d > 0 ? r.U + 40 : -40, r.base, {
    d: -d,
    wears(g, a) {
      g.path("M-5 -4Q3 -6 10 0L8.6 3Q2 0 -5 2Z", INK, "", 0, 1);
      g.oval(3.4, -0.6, 2.4, 2.5 * a.lid, WH, "", 0, 1);
      g.oval(4 + a.hx * 0.3, -0.5, 1.2, 1.5 * a.lid, INK, "", 0, 1);
    },
    holds(g, a) {
      if (carries(g, a)) g.path("M-2 2V-5L14 -10L16 2Z", "#ffd23d", "#c98a1e", 1.4, 1);
    },
  });
  // It has to know, of course.
  r.later(350, () => r.to({ [near]: 0.45, gx: 6 * d }));
  yield slide(r, m, "x", x + 84 * d, clamp(Math.abs(m.x - x) * 5, 700, 2000), glide);
  m.run = false;
  // Is anybody there?
  r.to({ oL: 0, oR: 0, gx: 0 }, 2);
  yield r.w8(500);
  m.d = d;
  r.to({ oL: 0.5, oR: 0.5, [near]: 0.95, gx: 6 * d });
  yield r.w8(500);
  r.to({ oL: 0, oR: 0, gx: 0 }, 2);
  m.d = -d;
  yield r.w8(400);
  m.run = true;
  yield slide(r, m, "x", x + 46 * d, 500);
  m.run = false;
  yield r.w8(300);
  r.to({ oL: 0.8, oR: 0.8, gx: 6 * d, gy: 2 });
  yield* ends(r, "thief", d, c, k, s, m);
  for (const a of [c, k, s, m]) if (!a.gone && !a.leaving) a.leave(r);
  rest(r);
};

// ---- the dummy ----

function drawDummy(g, a) {
  solid(g, "M-24 0L-20 -4L-4 -12H4L20 -4L24 0Z", WOOD2, 2);
  g.save();
  g.turn(a.lean, 0, 0);
  tube(g, "M0 -8V-40", 5.4, WOOD, 0.8);
  if (a.whole > 0) {
    const c = Math.cos((a.spin * Math.PI) / 180) * 44;
    const arm = () => {
      tube(g, `M${f1(-c)} -52L${f1(c)} -52`, 5, WOOD, 0.8);
      g.path(`M${f1(-c * 0.9)} -53L${f1(c * 0.6)} -53`, "", GRAIN, 0.7, 0.5);
      solid(g, `M${f1(c - 7)} -56Q${f1(c - 6)} -60 ${f1(c)} -60Q${f1(c + 8)} -59 ${f1(c + 8)} -52Q${f1(c + 8)} -45 ${f1(c)} -45Q${f1(c - 6)} -45 ${f1(c - 7)} -48Z`, ROSE, 2.4, 0.9);
      g.path(`M${f1(c - 6.6)} -55V-49`, "", CREAM, 1.8, 0.9);
    };
    const front = Math.sin((a.spin * Math.PI) / 180) > 0;
    if (!front) arm();
    // Sacking, stuffed with straw that comes out at the ends.
    hairs(g, -13, -31, 13, -31, 1, 7, 12, STRAW, 1.4, 1);
    solid(g, "M-15 -30Q-20 -48 -14 -65Q0 -69 14 -65Q20 -48 15 -30Q0 -27 -15 -30Z", "#c9b083", 4, 0.9);
    let d = "";
    for (let i = 0; i < 5; i++) d += `M${-12 + i * 6} -63V-33`;
    for (let i = 0; i < 6; i++) d += `M-15 ${-60 + i * 5.4}H15`;
    g.path(d, "", "#8f7850", 0.5, 0.4);
    tube(g, "M-17 -39Q0 -36 17 -39", 2.6, "#94744a", 0.6);
    tube(g, "M-15 -57Q0 -54 15 -57", 2.6, "#94744a", 0.6);
    g.path("M4 -51H12V-43H4Z", "#a9604a", "#5f3426", 0.8, 1);
    g.path("M4 -49L2.4 -49.6M4 -45L2.4 -45M12 -49L13.6 -49.6M12 -45L13.6 -45M8 -51V-52.6M8 -43V-41.4", "", "#5f3426", 0.8, 1);
    tube(g, "M0 -66V-72", 5, "#94744a", 0.7);
    g.save();
    g.turn(a.nod, 0, -70);
    hairs(g, -6, -94, 6, -94, 1, -6, 6, STRAW, 1.4, 1);
    solid(g, "M-12 -73Q-16 -82 -11 -91Q0 -97 11 -91Q16 -82 12 -73Q0 -68 -12 -73Z", "#d3bb8f", 3.6, 0.9);
    g.path("M0 -94.6Q2 -82 0 -70", "", "#8f7850", 0.7, 0.4);
    if (a.alive) {
      peep(g, [[-5, -83.4], [5, -83.4]], 1.9, 2.8);
      if (a.cross) g.path("M-9.6 -90L-1.6 -87.4M9.6 -90L1.6 -87.4", "", INK, 1.6, 1);
    } else g.path("M-7.6 -86L-2.6 -81M-2.6 -86L-7.6 -81M2.6 -86L7.6 -81M7.6 -86L2.6 -81", "", "#4f3a26", 1.4, 1);
    g.path("M-6 -76.4Q0 -74.4 6 -76.4M-4 -77.6V-75M-1.4 -77V-74.4M1.4 -77V-74.4M4 -77.6V-75", "", "#4f3a26", 1.1, 1);
    if (a.band) {
      solid(g, "M-13.4 -89.6Q0 -86 13.4 -89.6L12.6 -94Q0 -90.6 -12.6 -94Z", ROSE, 1.2, 0.8);
      g.path(`M-13 -91Q${f1(-20 - a.lean * 0.3)} -90 ${f1(-23 - a.lean * 0.5)} -84`, "", "#8f3838", 2.6, 1);
    }
    g.restore();
    if (front) arm();
  }
  g.restore();
}
// One hit with the corner. It turns the arm.
function* hits(r, d, t, hard = 1) {
  r.to({ b: -8 * d });
  yield r.w8(90);
  r.to({ b: 14 * d, [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: 10 });
  yield r.w8(70);
  S.pat();
  t.shake = 3 * hard;
  slide(r, t, "lean", 8 * hard * d, 60).then(() => slide(r, t, "lean", 0, 320, spring2));
  r.fx("spark", off(r, t, -16 * d, 52, { vy: 0, s: 1.1, life: 0.2 }));
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  yield r.w8(110);
}
ENDS.dummy = {
  // What goes round comes round.
  *returns(r, d, t) {
    yield* hits(r, d, t, 1.6);
    const ms = 620;
    slide(r, t, "spin", t.spin + 360 * 4, ms * 4, lin);
    glad(r);
    yield r.w8(ms * 0.6);
    // Under it. Over it. Under it.
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 0.44, oL: 1.2, oR: 1.2, gx: 6 * d }, 2);
      yield r.w8(ms * 0.5);
      r.to({ sy: 1 }, 2);
      if (i) break;
      r.jump(330);
      r.tw("spin", -360 * d, 480);
      yield r.w8(ms * 0.8);
      r.m.spin = 0;
    }
    // It bows. That was one bow too early.
    glad(r, { gx: 0, sy: 1.04 });
    yield r.w8(200);
    r.to({ b: 12, sy: 0.86 });
    yield r.w8(330);
    r.to({ b: 0, sy: 1 });
    yield r.w8(160);
    S.crush();
    r.fx("boom", { x: 60 + 34 * d, y: 60, vy: 0, s: 0.8, life: 0.2 });
    yield* flung(r, -330 * d, 260, -400 * d);
    r.to({ orb: 1, oL: 0.6, oR: 0.6, gx: 6 * d });
    yield r.w8(1000);
    r.to({ orb: 0 });
    cross(r, { gx: 6 * d });
    yield r.w8(500);
    yield* dash(r, t.x - 66 * d, 160);
    // It stops it, with one corner, very carefully.
    r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: 8, b: 6 * d, brow: 0 });
    slide(r, t, "spin", Math.ceil(t.spin / 180) * 180, 400);
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r);
    yield r.w8(400);
  },
  // Thirty hits. Nothing. Wait for it.
  *falls(r, d, t) {
    cross(r, { gx: 6 * d });
    r.squeeze = true;
    for (let i = 0; i < 14; i++) {
      const s = i % 2;
      r.to({ b: (s ? 15 : 4) * d, [d > 0 ? "ex" : "ax"]: s ? 22 * d : 0, [d > 0 ? "rx" : "lx"]: s ? 0 : 20 * d, [d > 0 ? "ry" : "ly"]: s ? 0 : -30, t: s ? 5 : -5 });
      t.shake = 1.5;
      S.step(s);
      if (i % 2) r.fx("spark", off(r, t, rnd(-18, 18), rnd(30, 84), { vy: 0, s: 1, life: 0.16 }));
      yield r.w8(62);
    }
    r.squeeze = false;
    r.to({ ex: 0, rx: 0, ry: 0, ax: 0, lx: 0, ly: 0, t: 0, b: 0 });
    yield r.w8(300);
    r.tw("turn", 1, 220);
    yield r.w8(700);
    // A leaf falls. That is enough.
    r.fx("feather", off(r, t, 0, 160, { vy: 60, sway: 14, s: 0.9, life: 1.2 }));
    yield r.w8(1150);
    t.whole = 0;
    S.crush();
    const bits = [
      [(g) => {
        hairs(g, -6, -12, 6, -12, 1, -6, 6, STRAW, 1.4, 1);
        solid(g, "M-12 9Q-16 0 -11 -9Q0 -15 11 -9Q16 0 12 9Q0 14 -12 9Z", "#d3bb8f", 3.6, 0.9);
        g.path("M-7.6 -4L-2.6 1M-2.6 -4L-7.6 1M2.6 -4L7.6 1M7.6 -4L2.6 1", "", "#4f3a26", 1.4, 1);
        g.path("M-6 5.6Q0 7.6 6 5.6", "", "#4f3a26", 1.1, 1);
      }, 82],
      [(g) => {
        hairs(g, -13, 17, 13, 17, 1, 7, 12, STRAW, 1.4, 1);
        solid(g, "M-15 18Q-20 0 -14 -17Q0 -21 14 -17Q20 0 15 18Q0 21 -15 18Z", "#c9b083", 4, 0.9);
        tube(g, "M-17 9Q0 12 17 9", 2.6, "#94744a", 0.6);
        tube(g, "M-15 -9Q0 -6 15 -9", 2.6, "#94744a", 0.6);
      }, 48],
      [(g) => tube(g, "M-40 0H0", 5, WOOD, 0.8), 52],
      [(g) => {
        tube(g, "M0 0H40", 5, WOOD, 0.8);
        solid(g, "M37 -4Q38 -8 44 -8Q52 -7 52 0Q52 7 44 7Q38 7 37 4Z", ROSE, 2.4, 0.9);
      }, 52],
    ].map(([f, up], i) => put(r, t.x, t.y + up, [54, 24, 54, 24], f, { sudden: true, g: 900, vx: [40, -20, -110, 120][i], vy: [160, 60, 140, 170][i], vr: [200, -90, 260, -240][i], bounce: 0.35, low: [14, 14, 4, 4][i] }));
    bang(r, t, 10, ["#e0c88a", "#c9a860"], { up: 50 });
    yield r.w8(700);
    r.tw("turn", 0, 220);
    yield r.w8(400);
    // Nobody is more surprised.
    startled(r, { gx: 6 * d, gy: 4 });
    yield r.w8(700);
    yield* looksAround(r, 330);
    yield* FLOURISH.ninjaPose(r);
    yield r.w8(300);
    for (const b of bits) b.leave(r);
  },
  // It has been training, too. At night.
  *alive(r, d, t) {
    yield* hits(r, d, t, 1);
    yield r.w8(400);
    t.alive = true;
    S.pat();
    r.to({ oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    slide(r, t, "nod", -14 * d, 200);
    startled(r, { gx: 6 * d });
    yield r.w8(700);
    // A bow. One is polite. The other one is, too.
    slide(r, t, "nod", 0, 120);
    slide(r, t, "lean", -16 * d, 300);
    r.to({ b: 13 * d, sy: 0.92, oL: 0, oR: 0, c: 0.6 });
    yield r.w8(700);
    slide(r, t, "lean", 0, 200);
    r.to({ b: 0, sy: 1 });
    t.cross = true;
    t.band = true;
    cross(r, { gx: 6 * d });
    yield r.w8(500);
    // Quick, quick, quick. Nobody hits anybody.
    for (let i = 0; i < 6; i++) {
      slide(r, t, "spin", t.spin + 180, 230);
      r.to(i % 2 ? { sy: 0.6, b: -6 * d } : { sy: 1.06, b: 10 * d });
      if (i % 2 === 0) r.fx("dash", { x: 60 + 44 * d, y: 60, vy: 0, rot: 0, s: 0.9, life: 0.2 });
      S.step(i % 2);
      yield r.w8(250);
    }
    r.to({ sy: 1, b: 0, brow: 0, oL: 1, oR: 1 });
    sweat(r, 1);
    sweat(r, -1);
    yield r.w8(700);
    t.cross = false;
    // A draw.
    for (let i = 0; i < 2; i++) {
      slide(r, t, "lean", -14 * d, 220);
      r.to({ b: 12 * d, sy: 0.92, oL: 0, oR: 0, c: 0.6 });
      yield r.w8(400);
      slide(r, t, "lean", 0, 200);
      r.to({ b: 0, sy: 1 });
      yield r.w8(260);
    }
    t.alive = false;
    S.pat();
    open(r, { gx: 6 * d });
    yield r.w8(600);
    // It pokes it. It is only straw. Surely.
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, b: 5 * d });
    yield r.w8(300);
    r.to({ ex: 0, ax: 0, b: 0 });
    yield r.w8(500);
    r.tw("turn", 1, 200);
    yield r.w8(400);
    t.alive = true;
    slide(r, t, "nod", 8 * d, 150);
    yield r.w8(500);
    t.alive = false;
    t.nod = 0;
    r.tw("turn", 0, 120);
    r.to({ oL: 0.6, oR: 0.6, gx: 6 * d });
    yield r.w8(900);
  },
};
CLIPS.dummy = function* (r) {
  const d = yield* stage(r, 220),
    t = put(r, r.m.x + 98 * d, r.base, [60, 4, 60, 104], drawDummy, { spin: 180, lean: 0, nod: 0, whole: 1, alive: false, cross: false, band: false });
  yield grows(r, t, 360);
  // Breathing in. Breathing out.
  r.to({ oL: 0, oR: 0, c: 0.5, sy: 1.08 });
  yield r.w8(500);
  r.to({ sy: 0.94 });
  yield r.w8(450);
  cross(r, { sy: 1, gx: 6 * d });
  yield go(r, t.x - 64 * d, { v: 90, rate: 14, lean: 6 });
  for (let i = 0; i < 3; i++) yield* hits(r, d, t, 0.5 + i * 0.2);
  r.to({ brow: 0.4 });
  yield r.w8(250);
  yield* ends(r, "dummy", d, t);
  t.leave(r);
  rest(r);
};

// ---- cut in the air ----

const FRUIT = {
  melon: { R: 17, skin: "#6f9a5b", rim: "#3d5f3a", flesh: "#d9666a", pips: "#33231c" },
  orange: { R: 12, skin: "#e08f3f", rim: "#9c5a22", flesh: "#f3b869", pips: "#fbe9c8" },
  apple: { R: 12, skin: "#b9443f", rim: "#6e2424", flesh: "#f4ead0", pips: "#4a3022" },
  kiwi: { R: 10, skin: "#94795a", rim: "#5b4632", flesh: "#a3c06a", pips: "#2b2a1c" },
};
function drawFruit(g, a) {
  const f = FRUIT[a.kind],
    R = f.R;
  if (a.half) {
    solid(g, `M${-R} 0C${-R} ${f1(R * 1.3)} ${R} ${f1(R * 1.3)} ${R} 0Z`, f.skin, 2, 0.9);
    knob(g, 0, 0, R, R * 0.32, tone(f.flesh, "#ffffff", 0.5), 0.6, 0.8);
    g.oval(0, 0, R * 0.86, R * 0.25, f.flesh, "", 0, 1);
    if (a.kind === "orange") for (let i = 0; i < 8; i++) g.path(`M0 0L${f1(Math.cos(i * 0.785) * R * 0.84)} ${f1(Math.sin(i * 0.785) * R * 0.24)}`, "", tone(f.flesh, "#ffffff", 0.6), 0.7, 1);
    if (a.kind === "kiwi") g.oval(0, 0, R * 0.28, R * 0.09, "#eef0cf", "", 0, 1);
    for (let i = 0; i < 7; i++) if (a.kind !== "orange") g.oval(Math.cos(i * 0.9) * R * 0.5, Math.sin(i * 0.9) * R * 0.14, a.kind === "melon" ? 1.1 : 0.7, 0.7, f.pips, "", 0, 1);
    return;
  }
  if (a.kind === "apple") solid(g, `M0 -9.4Q5 -13 9.6 -9.4Q13.6 -4 10 5Q6.4 12.4 2 11.4Q0 10.6 -2 11.4Q-6.4 12.4 -10 5Q-13.6 -4 -9.6 -9.4Q-5 -13 0 -9.4Z`, f.skin, 3, 0.9);
  else if (a.kind === "kiwi") knob(g, 0, 0, R * 1.1, R * 0.94, f.skin, 2.4, 0.9);
  else knob(g, 0, 0, R, R, f.skin, R * 0.28, 0.9);
  if (a.kind === "melon") {
    let d = "";
    for (const x of [-13, -7.4, 0, 7.4, 13]) d += `M${f1(x * 0.2)} -16Q${f1(x * 1.24 - 1.4)} -8 ${x} 0Q${f1(x * 1.24 + 1)} 8 ${f1(x * 0.2)} 16`;
    g.path(d, "", f.rim, 2, 0.7);
  } else if (a.kind === "apple") {
    g.path("M0 -9Q0.4 -14 3.4 -16.6", "", "#5b3d28", 1.6, 1);
    solid(g, "M1.4 -13Q6 -18 11 -15Q7 -11 1.4 -13Z", LEAF, 0.8, 0.6);
    g.path("M-5 -4Q-6 3 -3.4 8M4.6 -5Q6 1 4.6 7", "", "#dd8a6a", 1, 0.45);
  } else if (a.kind === "orange") {
    let d = "";
    for (let i = 0; i < 12; i++) d += `M${f1(Math.cos(i * 2.4) * (2 + i * 0.7))} ${f1(Math.sin(i * 2.4) * (2 + i * 0.7))}h0`.replace("h0", `L${f1(Math.cos(i * 2.4) * (2 + i * 0.7) + 0.3)} ${f1(Math.sin(i * 2.4) * (2 + i * 0.7))}`);
    g.path(d, "", f.rim, 0.9, 0.5);
    g.oval(1, -10.4, 1.7, 1.2, "#5b7a48", "", 0, 1);
  } else hairs(g, -7, 2, 8, 3, 0.6, 1.8, 8, f.rim, 0.6, 0.6);
  g.oval(-R * 0.4, -R * 0.46, R * 0.17, R * 0.11, WH, "", 0, 0.55);
}
function wicker(g) {
  solid(g, "M-30 -26H30L25 -1Q0 2 -25 -1Z", "#b98f5e", 4, 0.9);
  // Woven: over and under, row by row.
  let d = "",
    e = "";
  for (let r = 0; r < 5; r++) {
    const y = -22.4 + r * 4.7,
      w = 29 - r * 1.05;
    for (let i = 0; i < 9; i++) {
      const x0 = -w + (i * 2 * w) / 9,
        x1 = x0 + (2 * w) / 9;
      if ((i + r) % 2) d += `M${f1(x0 + 0.6)} ${f1(y + 1)}Q${f1((x0 + x1) / 2)} ${f1(y - 1.4)} ${f1(x1 - 0.6)} ${f1(y + 1)}`;
      else e += `M${f1((x0 + x1) / 2)} ${f1(y - 2)}L${f1((x0 + x1) / 2)} ${f1(y + 2.4)}`;
    }
  }
  g.path(d, "", "#d9b684", 2.6, 0.95);
  g.path(e, "", "#7d5a38", 1.6, 0.75);
  let t = "";
  for (let i = 0; i < 16; i++) t += `M${-30 + i * 4} -24.6L${-27 + i * 4} -28.4`;
  tube(g, "M-31 -26.4H31", 4, "#c9a06c", 0.8);
  g.path(t, "", "#7d5a38", 1, 0.8);
}
// What is going to fly stands in a basket, not far from Tab. One by one it has had enough of that.
function drawBasket(g, a) {
  const put2 = (x, y, kind) => {
    g.save();
    g.move(x, y);
    drawFruit(g, { kind });
    g.restore();
  };
  if (a.left > 2) put2(-15, -31, "apple");
  if (a.left > 1) put2(13, -31, "orange");
  if (a.left > 0) put2(-1, -33, "kiwi");
  wicker(g);
}
function leaps(r) {
  const a = r.basket;
  if (!a || a.gone) return [r.m.x + 170 * freeSide(r), r.base + 30];
  a.left--;
  a.shake = 2;
  slide(r, a, "ky", 0.82, 70).then(() => slide(r, a, "ky", 1, 260, spring2));
  return [a.x, r.base + 30];
}
// Jumps out of the basket. Resolves when it is in front of Tab.
const tossed = (r, d, kind, o = {}) => put(r, ...leaps(r), [20, 20, 20, 20], drawFruit, Object.assign({ kind, half: false, vr: 240 * -d, soft: true }, o));
function* cuts(r, d, a) {
  r.kick({ b: 160 * d, ear: 14 });
  r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 6, b: 14 * d });
  r.fx("dash", off(r, a, 0, 0, { vy: 0, rot: 90 + 20 * d, s: 1.8, life: 0.18 }));
  S.glide();
  a.gone = a.sudden = true; // one stroke
  const f = FRUIT[a.kind],
    halves = [-1, 1].map((s) => put(r, a.x, a.y, [20, 20, 20, 20], drawFruit, { kind: a.kind, half: true, g: 900, vx: 60 * s + 20 * d, vy: 190 + 40 * s, vr: 160 * s, rot: 70 * s, sudden: true }));
  r.burst("drop", 4, () => off(r, a, 0, 0, { vx: rnd(-120, 120), vy: rnd(-160, 20), g: 520, s: 0.7, life: 0.4 }));
  yield r.w8(110);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  return halves;
}
ENDS.slice = {
  // All of it on a plate, and not one drop on the floor.
  *salad(r, d, p, all) {
    for (const k of ["apple", "orange"]) {
      const f = tossed(r, d, k);
      yield arc(r, f, r.m.x + 56 * d, r.fl + 92, 40, 420);
      const h = yield* cuts(r, d, f);
      all.push(...h);
      h.forEach((x, i) => collects(r, p, x, all.length - 2 + i));
      yield r.w8(230);
    }
    yield r.w8(500);
    // A cherry from above. It does not even look.
    r.to({ oL: 0, oR: 0, c: -1, gx: 0 });
    const c = put(r, p.x, r.Hh + 20, [8, 8, 8, 20], (g) => {
      g.oval(0, 0, 5.4, 5.4, "#e5405e", "#8e1a30", 1.4, 1);
      g.path("M0 -5Q1 -14 7 -17", "", "#4f9a55", 2, 1);
    });
    yield slide(r, c, "y", r.base + 34, 760, inn);
    S.pat();
    yield* FLOURISH.ninjaPose(r);
    open(r);
    yield r.w8(200);
    yield* dash(r, p.x + 48 * d, 120);
    glad(r);
    all.push(c);
    while (all.length) {
      r.to({ b: -13 * d, sy: 0.94 });
      yield r.w8(90);
      all.pop().gone = true;
      r.burst("drop", 2, () => off(r, p, 10 * d, 14, { vx: rnd(-60, 60), vy: -60, g: 420, s: 0.6, life: 0.4 }));
      r.to({ b: -4 * d, sy: 1.02 });
      yield r.w8(100);
    }
    r.to({ b: 0, sy: 1, bl: 0.6 });
    yield r.w8(700);
    r.to({ bl: 0 });
  },
  // That one had a fuse.
  *bomb(r, d, p, all) {
    const b = put(r, ...leaps(r), [18, 4, 18, 40], drawBomb, { soft: true, lit: true, vr: 0, glow: 0.3, high: 24 });
    cross(r, { gx: 6 * d });
    slide(r, b, "rot", -340 * d, 900, lin);
    yield arc(r, b, r.m.x + 56 * d, r.fl + 92, 40, 440);
    // Just in time. The corner stops one hair away from it.
    startled(r, { gx: 6 * d });
    r.to({ [d > 0 ? "ex" : "ax"]: 12 * d });
    yield arc(r, b, r.m.x + 10 * d, r.fl + 84, 34, 420);
    b.rot = 0;
    r.to({ ex: 0, ax: 0, gx: 0, gy: -8 });
    b.move = (a) => {
      a.x = r.m.x + 6;
      a.y = r.fl + r.m.y - r.y + 78 * r.v.sy + 4;
    };
    r.kick({ sy: -4 });
    S.pat();
    yield r.w8(500);
    r.hurry = true;
    for (const e of [1, -1, 1, -1]) yield go(r, clamp(r.m.x + 70 * e * d, r.lo, r.hi), { v: 330, rate: 28, lean: 10 });
    r.hurry = false;
    r.to({ b: 0, gy: -8 });
    r.squeeze = true;
    r.to({ sy: 0.8 });
    yield r.w8(500);
    b.gone = true;
    S.crush();
    r.fx("boom", { x: 60, y: 24, vy: 0, s: 1.4, life: 0.3 });
    r.burst("puff", 10, () => ({ x: 60 + rnd(-30, 30), y: 30, vx: rnd(-170, 170), vy: rnd(-120, 30), s: rnd(1, 1.8), grow: 0.8, life: rnd(0.6, 1.1) }));
    r.tw("soot", 0.8, 100);
    r.kick({ sy: -9 });
    yield r.w8(900);
    r.squeeze = false;
    r.to({ sy: 1, gy: 0, oL: 1.2, oR: 1.2 });
    for (let i = 0; i < 2; i++) {
      yield r.w8(250);
      r.blink();
    }
    r.kick({ sy: 2 });
    r.fx("puff", { x: 60, y: 90, vy: -26, s: 0.5, grow: 0.4, life: 0.8 });
    yield r.w8(600);
    // As black as a ninja should be. Perfect.
    r.to({ gx: 5, gy: 4, oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    glad(r, { gx: 0, gy: 0 });
    yield* FLOURISH.ninjaPose(r);
    r.tw("soot", 0, 900);
    yield r.w8(700);
  },
  // A melon is harder than it looks.
  *melon(r, d, p, all) {
    cross(r, { gx: 6 * d });
    const m = tossed(r, d, "melon", { k: 1.25, vr: 0 });
    slide(r, m, "rot", -360 * d, 520, lin);
    yield arc(r, m, r.m.x + 50 * d, r.fl + 80, 46, 520);
    r.to({ [d > 0 ? "ex" : "ax"]: 20 * d, b: 12 * d });
    S.crush();
    r.fx("spark", off(r, m, -10 * d, 0, { vy: 0, s: 1.6, life: 0.25 }));
    m.shake = 4;
    r.kick({ b: -200 * d });
    // The corner is stuck in it now.
    const at2 = (a) => {
      a.x = r.m.x + (d > 0 ? 34 : -26);
      a.y = r.fl + r.m.y - r.y + 62 * r.v.sy + r.v.b * 0.2 * -d;
    };
    startled(r, { gx: 6 * d, b: 0, ex: 0, ax: 0 });
    m.move = at2;
    r.squeeze = false;
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      r.squeeze = true;
      r.kick({ b: -190 * d });
      m.shake = 3;
      yield r.w8(260);
      r.squeeze = false;
      r.to({ oL: 0.8, oR: 0.8, b: 7 * d, sy: 0.96 });
      yield r.w8(260);
    }
    // It is heavy. It pulls Tab over, and they roll.
    startled(r);
    yield r.tw("spin", 70 * d, 300, inn);
    S.pat();
    r.ground(null);
    const x0 = r.m.x,
      x1 = clamp(x0 + 130 * d, r.lo, r.hi);
    m.move = (a) => {
      const t = ((r.m.spin - 20 * d) * Math.PI) / 180;
      a.x = r.m.x + Math.sin(t) * 50;
      a.y = Math.max(r.base + 20, r.fl + 36 + Math.cos(t) * 46);
    };
    yield r.fn("path", 1300, (q) => {
      r.m.x = mix(x0, x1, q);
      r.m.spin = mix(70 * d, 720 * d, q);
      r.m.y = Math.abs(Math.sin((r.m.spin * Math.PI) / 180)) * 10;
    }, out);
    r.m.spin = r.m.y = 0;
    m.gone = true;
    S.crush();
    r.burst("drop", 8, () => off(r, m, 0, 0, { vx: rnd(-160, 160), vy: rnd(-260, -60), g: 520, s: 0.9, life: 0.6 }));
    const h = [-1, 1].map((s) => put(r, r.m.x + (46 + 34 * (s > 0 ? 1 : 0)) * d, r.base + 60, [28, 28, 28, 28], drawFruit, { kind: "melon", half: true, k: 1.25, g: 900, vx: 20 * s, vy: 120, low: 21, rot: 0 }));
    r.to({ orb: 0.8, oL: 0.6, oR: 0.6 });
    yield r.w8(900);
    r.to({ orb: 0 });
    // That counts.
    open(r, { gx: 6 * d, gy: 4 });
    yield r.w8(400);
    yield* FLOURISH.ninjaPose(r);
    for (const a of h) {
      r.to({ b: 15 * d, sy: 0.9, oL: 0, oR: 0, c: -1 });
      yield r.w8(200);
      a.leave(r);
      r.burst("drop", 3, () => ({ x: 60 + 20 * d, y: 92, vx: rnd(-60, 60), vy: -50, g: 420, s: 0.7, life: 0.5 }));
      r.to({ b: 2 * d, sy: 1.03 });
      yield r.w8(230);
    }
    // And the pips.
    r.to({ sy: 0.92, b: 6 * d });
    for (let i = 0; i < 5; i++) {
      r.fx("bit", { x: 60 + 22 * d, y: 92, vx: 240 * d, vy: -90, g: 520, col: "#2b1a10", s: 0.8, life: 0.6 });
      r.kick({ b: -30 * d });
      S.step(i % 2);
      yield r.w8(110);
    }
    r.to({ sy: 1, b: 0 });
  },
};
// Onto the plate with it, wherever it is falling just now.
function collects(r, p, a, i) {
  r.later(260, () => {
    a.g = a.vx = a.vy = a.vr = 0;
    a.rot = ((a.rot + 180) % 360) - 180;
    slide(r, a, "rot", (i % 3 - 1) * 9, 360);
    arc(r, a, p.x - 20 + ((i * 13) % 40), r.base + 18 + Math.floor(i / 3) * 9, 60, 380).then(() => {
      p.shake = 1;
      S.pat();
    });
  });
}
CLIPS.slice = function* (r) {
  const d = yield* stage(r, 260),
    p = put(r, clamp(r.m.x - 78 * d, 40, r.U - 40), r.base, [40, 4, 40, 16], drawDish, { back: true });
  yield grows(r, p, 260);
  r.basket = put(r, clamp(r.m.x + 178 * d, 40, r.U - 40), r.base, [40, 4, 40, 46], drawBasket, { left: 4, back: true });
  yield grows(r, r.basket, 300);
  // Nobody moves.
  r.to({ oL: 0, oR: 0, c: 0.5, sy: 0.94 });
  yield r.w8(800);
  r.fx("twinkle", { x: 86, y: 40, vy: 0, s: 1, life: 0.4 });
  const all = [];
  for (const k of ["kiwi", "orange", "apple"]) {
    const f = tossed(r, d, k);
    yield arc(r, f, r.m.x + 56 * d, r.fl + 92, 40, 440);
    r.to({ oL: 0.7, oR: 0.7, brow: 0.5 });
    const h = yield* cuts(r, d, f);
    all.push(...h);
    h.forEach((x, i) => collects(r, p, x, all.length - 2 + i));
    r.to({ oL: 0, oR: 0, c: 0.5, brow: 0 });
    yield r.w8(300);
  }
  yield r.w8(400);
  yield* ends(r, "slice", d, p, all);
  for (const a of [...all, p, r.basket]) if (!a.gone && !a.leaving) a.leave(r);
  rest(r);
};

// ---- complete calm ----

function drawCandle(g, a) {
  solid(g, "M-13 0Q-13 -3 -9 -3.6Q0 -5.4 9 -3.6Q13 -3 13 0Q0 2 -13 0Z", BRASS, 1.4, 0.8);
  tube(g, "M12 -2.4Q18 -3 17 -6Q15 -8.4 12.6 -5", 1.4, BRASS, 0.6);
  solid(g, "M-5 -3.6V-25Q-2 -27.4 0 -25.6Q3 -27.6 5 -25V-3.6Q0 -2.4 -5 -3.6Z", "#ece1cb", 2.4, 0.8);
  solid(g, "M-5.6 -24Q-7.6 -17 -5.8 -12Q-4 -11 -3.8 -15L-3.4 -24Z", "#f6eedd", 0.8, 0.5);
  g.path("M0 -25.6Q0.8 -28 0.4 -30.4", "", "#3a2a22", 1.2, 1);
  if (a.lit > 0.05) flame(g, a.age, 0.4 + a.blow * 0.1, -28, 3.6, 19 * a.lit, a.blow * 0.7, a.lit);
}
const PILLOWS = [["#d8394f", "#9c2236"], ["#7fa3ff", "#3d50b5"], ["#ffd23d", "#c98a1e"], ["#5fb58a", "#2f7a57"], ["#a98bff", "#6a4fc0"]];
function drawPillow(g, n) {
  const c = ["#a9504f", "#6d85ab", "#cfa552", "#6f9a80"][n % 4 || 0] || "#8f7ba3";
  solid(g, "M-34 -2Q-41 0 -39 -4Q-36 -7 -39 -11Q-41 -15 -34 -13Q0 -17.6 34 -13Q41 -15 39 -11Q36 -7 39 -4Q41 0 34 -2Q0 2.4 -34 -2Z", c, 3.4, 0.9);
  g.path("M-6 -9Q-14 -8.4 -20 -10M6 -9Q14 -8.4 20 -10M-5 -6Q-12 -4 -18 -4M5 -6Q12 -4 18 -4", "", tone(c, "#1c1630", 0.4), 0.9, 0.55);
  knob(g, 0, -7.6, 1.8, 1.4, tone(c, "#ffffff", 0.35), 0.5, 0.5);
}
ENDS.meditate = {
  // There is a fly in the universe.
  *fly(r, d, c) {
    const f = put(r, edgeOf(r, d), r.fl + 190, [17, 14, 17, 18], (g, a) => {
      g.size(0.86, 0.86);
      drawGnat(g, a, false);
    }, { t: 0, r0: 60, d: -d });
    f.move = (a, dt) => {
      if (a.still2) return;
      a.t += dt;
      const q = ease(Math.min(1, a.t / 1.3));
      if (a.t > 1) a.d = Math.cos(a.t * 4.1) < 0 ? -1 : 1;
      a.x = mix(edgeOf(r, d), r.m.x + Math.sin(a.t * 4.1) * a.r0 * 1.2, q);
      a.y = mix(r.fl + 190, r.fl + r.m.y + 60 + Math.sin(a.t * 5.7) * a.r0 * 0.6, q) + (1 - q) * Math.sin(a.t * 11) * 26;
    };
    const hover = (ms) => r.fn("path", ms, (p) => { r.g.sy = 0.92 + Math.sin(p * ms / 320) * 0.04; }, lin);
    yield hover(1300);
    r.to({ oL: 0.1, oR: 0.5 });
    yield hover(700);
    r.to({ oL: 0, oR: 0, c: 0.5, brow: 0.5 });
    f.r0 = 30;
    yield hover(900);
    // On its forehead, of all places.
    f.still2 = true;
    f.move = null;
    slide(r, f, "x", r.m.x, 200);
    yield slide(r, f, "y", r.fl + r.m.y + 50, 200);
    f.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y + 50;
    };
    r.to({ brow: 0.9, oL: 0.6, oR: 0.6, gx: 0, gy: -6 });
    yield r.w8(700);
    for (let i = 0; i < 5; i++) {
      r.kick({ ear: i % 2 ? 4 : -4 });
      yield r.w8(110);
    }
    // Snap. With two corners. Without looking.
    f.move = null;
    slide(r, f, "y", f.y + 24, 120);
    r.to({ oL: 0, oR: 0, c: 0.5, brow: 0 });
    yield r.w8(250);
    r.to({ ax: 26, ay: -8, ex: -20, ey: -10 }, 2);
    yield r.w8(110);
    S.pat();
    f.k = 0.001;
    r.fx("spark", off(r, f, 0, 0, { vy: 0, s: 1.1, life: 0.2 }));
    yield r.w8(900);
    // It lets it go. Such is the way.
    f.still2 = false;
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, oL: 1, oR: 1, gy: -6 });
    f.k = 1;
    yield arc(r, f, f.x + 60 * d, f.y + 30, 10, 400);
    glad(r, { gy: 0 });
    yield r.w8(600);
    // Straight into its own candle.
    f.d = Math.sign(c.x - f.x) || 1;
    slide(r, f, "x", c.x, 500);
    yield slide(r, f, "y", r.base + 62, 500);
    c.blow = 4;
    slide(r, f, "x", c.x + 260 * d, 1100, inn).then(() => { f.gone = true; });
    slide(r, f, "y", f.y + 120, 1100);
    slide(r, c, "lit", 0, 120);
    r.burst("steam", 2, () => off(r, c, 0, 40, { vy: -34, sway: 5, s: 0.8, life: 1.1 }));
    startled(r, { gx: 6 * d });
    S.pat();
    yield r.w8(500);
    bored(r);
    yield r.w8(800);
  },
  // It feels so light. As if it were rising.
  *high(r, d, c) {
    const box = put(r, edgeOf(r, d) + 34 * d, r.base, [40, 4, 40, 80], (g, a) => {
      for (let i = 0; i < a.left; i++) {
        g.save();
        g.move(i % 2 ? 2 : -2, -14 - i * 10);
        g.size(0.72, 0.8);
        drawPillow(g, 4 - i);
        g.restore();
      }
      wicker(g);
    }, { left: 5 }),
      m = mouse(r, edgeOf(r, d) + 78 * d, r.base, {
        d: -d,
        load: false,
        n: 0,
        loads(g, a) {
          g.move(2, 2);
          if (!carries(g, a)) return;
          g.turn(Math.sin(a.phase * 6.28) * 5 * a.walk, 0, 0);
          drawPillow(g, a.n);
        },
      }),
      pile = [];
    let up = 0;
    const home = clamp(r.m.x + 214 * d, 40, r.U - 40);
    box.move = (a) => { a.x = m.x - 44 * d; };
    yield slide(r, m, "x", home, 1600);
    box.move = null;
    box.x = m.x - 44 * d;
    yield r.w8(200);
    // Somebody is pushing cushions under it. One after the other.
    for (let i = 0; i < 5; i++) {
      m.n = i;
      m.load = true;
      box.left--;
      slide(r, box, "ky", 0.92, 70).then(() => slide(r, box, "ky", 1, 160, spring2));
      m.run = true;
      m.d = -d;
      yield slide(r, m, "x", r.m.x + 54 * d, 520 - i * 50);
      r.kick({ sy: 2 });
      m.load = false;
      S.pat();
      for (const q of pile) slide(r, q, "y", q.y + 13, 120, out);
      const p = put(r, r.m.x + (i % 2 ? 3 : -3), r.base, [42, 4, 42, 18], (g, a) => drawPillow(g, a.n), { n: i, back: true });
      pile.push(p);
      up += 13;
      r.ground(null);
      r.tw("y", up, 160, spring2);
      for (const q of pile) {
        q.ky = 0.8;
        slide(r, q, "ky", 1, 260, spring2);
      }
      r.fx("twinkle", { x: rnd(20, 100), y: rnd(20, 60), vy: -10, s: 0.8, life: 0.8 });
      m.d = d;
      slide(r, m, "x", i < 4 ? home - 24 * d : r.m.x + 96 * d, 480 - i * 50);
      r.to({ sy: i % 2 ? 0.9 : 0.97 }, 0.5);
      yield r.w8(480 - i * 40);
    }
    m.run = false;
    m.d = -d;
    // It knew it. It has always known it.
    glad(r, { sy: 1.04 });
    yield r.w8(900);
    r.to({ oL: 0.4, oR: 0, c: 0.5, gy: 5 });
    yield r.w8(600);
    startled(r, { gy: 6 });
    yield r.w8(400);
    // Now it sways.
    const x0 = r.m.x;
    yield r.fn("path", 1300, (p) => {
      const s = Math.sin(p * 16) * (3 + 16 * p);
      r.m.x = x0 + s;
      r.g.b = s * 1.2;
      pile.forEach((q, i) => { q.x = x0 + s * ((pile.length - i) / pile.length); });
    }, lin);
    S.crush();
    pile.forEach((q, i) => Object.assign(q, { g: 900, vx: rnd(60, 160) * (i % 2 ? d : -d), vy: 90, vr: rnd(-200, 200), bounce: 0.3, low: 2 }));
    const y0 = r.m.y;
    yield r.fn("path", 240, (p) => { r.m.y = y0 * (1 - p * p); }, lin);
    r.m.y = 0;
    r.kick({ sy: -7 });
    r.burst("feather", 8, () => ({ x: rnd(0, 120), y: rnd(60, 100), vx: rnd(-90, 90), vy: rnd(-120, -30), g: 60, sway: 10, rot: rnd(0, 360), s: rnd(0.7, 1.1), life: 1.8 }));
    r.to({ b: 0, orb: 0.6, oL: 0.7, oR: 0.7 });
    pile.forEach((q) => { r.later(700, () => slide(r, q, "rot", Math.round(q.rot / 180) * 180, 160)); });
    yield r.w8(800);
    r.to({ orb: 0, gx: 6 * d, gy: 4, oL: 1, oR: 1 });
    r.fx("laugh", off(r, m, 0, 24, { vy: -36, s: 0.8, life: 0.8 }));
    m.shake = 1;
    yield r.w8(700);
    m.run = true;
    m.d = d;
    m.goesOff(d);
    cross(r, { gx: 6 * d });
    yield r.w8(700);
    // Again, then. On purpose, this time.
    glad(r, { gx: 0, gy: 0 });
    yield r.w8(600);
    for (const q of pile) q.leave(r);
  },
  // Very deep. Very, very deep.
  *asleep(r, d, c) {
    const hover = (ms) => r.fn("path", ms, (p) => {
      r.g.sy = 0.9 + Math.sin(p * ms / 420) * 0.05;
      r.g.b = Math.sin(p * ms / 900) * 7;
    }, lin);
    yield hover(900);
    for (let i = 0; i < 3; i++) {
      zzz(r);
      if (i === 1) {
        // A bubble, where others have a nose.
        const b = put(r, r.m.x, r.fl, [26, 26, 26, 26], (g, a) => {
          g.oval(0, 0, 9 * a.big + 1, 9 * a.big + 1, "#cfe4ff", "#8fb0ea", 1.4, 0.6);
          g.oval(-3 * a.big, -3 * a.big, 2, 2, WH, "", 0, 0.9);
        }, { big: 0 });
        b.move = (a) => {
          a.x = r.m.x + 12 + 8 * a.big + r.v.b * 0.3;
          a.y = r.fl + r.m.y + 20;
          a.big = 0.6 + 0.4 * Math.sin(a.age * 2.4);
        };
        r.bubble = b;
      }
      yield hover(1200);
    }
    // It leans, quite slowly, to where it is warm.
    yield r.fn("path", 2600, (p) => {
      r.g.b = 30 * d * ease(p) + Math.sin(p * 9) * 2;
      r.m.x = clamp(c.x - (92 - 34 * ease(p)) * d, r.lo, r.hi);
    }, lin);
    r.burst("steam", 3, (i) => ({ x: 60 + (30 + i * 6) * d, y: 50, vy: -30, sway: 5, s: 0.9, life: 1 }));
    yield r.w8(700);
    if (r.bubble) {
      r.bubble.gone = true;
      r.fx("spark", off(r, r.bubble, 0, 0, { vy: 0, s: 1, life: 0.15 }));
      r.bubble = null;
      S.pat();
    }
    r.kick({ ear: 18, sy: 7, b: -240 * d });
    startled(r, { oL: 1.8, oR: 1.8, b: -8 * d });
    r.tw("soot", 0.3, 100);
    r.jump(240);
    c.blow = -4;
    yield r.tw("x", clamp(r.m.x - 60 * d, r.lo, r.hi), 420);
    r.kick({ sy: -5 });
    dust(r, 4);
    r.tw("soot", 0, 900);
    yield r.w8(500);
    r.to({ b: 0 });
    // It was not asleep. It was thinking.
    r.to({ gx: 6, gy: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(350);
    r.to({ gx: -6 });
    yield r.w8(350);
    r.to({ gx: 0, oL: 0, oR: 0, c: 0.5 });
    yield r.w8(900);
  },
};
CLIPS.meditate = function* (r) {
  const d = yield* stage(r, 180),
    c = put(r, r.m.x + 92 * d, r.base, [40, 4, 40, 60], drawCandle, { lit: 0, blow: 0, high: 36, tone: "#ffd98a", far: 150, back: true });
  c.move = (a) => {
    a.glow = a.lit * 0.5;
    a.blow *= 0.94;
  };
  yield grows(r, c, 300);
  // The corner strikes a spark.
  r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, b: 9 * d, gx: 6 * d });
  yield r.w8(300);
  r.fx("spark", off(r, c, 0, 34, { vy: 0, s: 1.2, life: 0.2 }));
  yield slide(r, c, "lit", 1, 300, spring2);
  r.to({ ex: 0, ax: 0, b: 0, gx: 0 });
  yield r.w8(300);
  // Both lower corners under it, and breathe.
  r.to({ lx: 13, ly: -7, rx: -13, ry: -7, sy: 0.9, oL: 0, oR: 0, c: 0.5 }, 0.6);
  for (let i = 0; i < 2; i++) {
    r.to({ sy: 0.98 }, 0.4);
    yield r.w8(700);
    r.to({ sy: 0.88 }, 0.4);
    r.fx("gust", { x: 60 + 20 * d, y: 92, vx: 34 * d, s: 0.5, life: 0.5 });
    yield r.w8(700);
  }
  r.burst("twinkle", 3, (i) => ({ x: 30 + i * 30, y: 30, vy: -8, s: 0.7, life: 0.9 }));
  yield r.w8(900);
  yield* ends(r, "meditate", d, c);
  r.m.y = 0;
  r.to({ lx: 0, ly: 0, rx: 0, ry: 0 });
  c.leave(r);
  rest(r);
};
