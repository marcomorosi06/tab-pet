// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More scenes for the pirate, the astronaut, and the hero.

// ---- a cannon ----

function drawCannon(g, a) {
  g.save();
  g.move(0, -24);
  g.turn(-a.aim, 0, 0);
  g.size(1 + a.swell * 0.06, 1 + a.swell * 0.35);
  knob(g, -41, 0, 4, 4, IRON, 1.2, 0.9);
  solid(g, "M-38 -4Q-37 -10 -30 -11L-4 -9.6L36 -7.4V7.4L-4 9.6L-30 11Q-37 10 -38 4Z", IRON, 5);
  for (const [x, h] of [[-30, 12], [-10, 10.6], [14, 9.4], [36, 10]]) solid(g, `M${x - 2} ${-h}H${x + 2}V${h}H${x - 2}Z`, "#5d6473", 1.6, 0.7);
  g.path("M-26 -6L34 -3.8", "", "#9aa2b1", 1.4, 0.6);
  g.oval(38.6, 0, 1.6, 5.4, "#1d1f26", "", 0, 1);
  if (a.fuse > 0.02) {
    const x = -24 - 8 * a.fuse,
      y = -13 - 12 * a.fuse;
    g.path(`M-24 -10Q-26 ${f1(-12 - 8 * a.fuse)} ${f1(x)} ${f1(y)}`, "", "#c9b083", 1.6, 1);
    if (a.lit) sparks(g, a.age, x, y, 6);
  }
  g.restore();
  // The carriage: two cheeks of oak with bolts.
  solid(g, "M-37 -1Q-30 -11 -18 -14L4 -22Q11 -21 12 -13L15 -6L-6 -4L-27 1Z", WOOD, 2.8);
  g.path("M-31 -4Q-16 -11 8 -16M-24 -2Q-6 -8 12 -9", "", GRAIN, 0.8, 0.6);
  for (const [x, y] of [[-24, -7], [-9, -12.4], [6, -17]]) g.oval(x, y, 1.1, 1.1, "#3a3027", "", 0, 1);
  wheel(g, 0, -13, 11.6, a.x * 4.4 * a.d, WOOD2, IRON, 10, 0.17);
}
function drawBomb(g, a) {
  knob(g, 0, -10, 10, 10, "#3b3f4a", 3.2, 0.9);
  solid(g, "M1.4 -20.6L7 -17.6L5.6 -14.8L0 -17.6Z", "#565c69", 0.8, 0.6);
  g.path("M-6 -14Q-4.6 -17 -1.8 -17.6", "", "#aab0bd", 1.8, 0.8);
  if (a.lit) {
    g.path("M4.4 -19.4Q7 -26 13 -25", "", "#c9b083", 1.5, 1);
    sparks(g, a.age, 13, -25, 6);
  }
}
// Where the muzzle is.
const muzzle = (c) => {
  const a = (c.aim * Math.PI) / 180;
  return [c.x + 44 * Math.cos(a) * c.d, c.y + 24 + 44 * Math.sin(a)];
};
function* fires(r, c) {
  const [mx, my] = muzzle(c);
  c.lit = false;
  c.fuse = 0;
  S.crush();
  c.glow = 1;
  slide(r, c, "glow", 0, 260);
  r.burst("puff", 7, () => ({ x: 60 + mx - r.m.x, y: 110 - my - r.oy(), vx: rnd(30, 190) * c.d, vy: rnd(-90, 30), s: rnd(1, 1.8), grow: 0.8, life: rnd(0.5, 1) }));
  r.fx("boom", { x: 60 + mx - r.m.x, y: 110 - my - r.oy(), vy: 0, s: 0.9, life: 0.25 });
  const x = c.x;
  yield slide(r, c, "x", x - 26 * c.d, 90, out);
  slide(r, c, "x", x, 700);
}
function drawShip(g, a) {
  g.turn(Math.sin(a.age * 2) * 4 + a.list, 0, 0);
  const w = Math.sin(a.age * 3);
  tube(g, "M-2 -14V-66", 2.4, WOOD2, 0.7);
  tube(g, "M30 -15L46 -23", 1.8, WOOD2, 0.6);
  g.path("M-2 -64L-33 -21M-2 -64L44 -22M-2 -64L22 -17", "", "#6d5a44", 0.6, 0.9);
  // Hull with a high stern, planks and gun ports.
  solid(g, "M-36 -25L-33 -20H-20L-18 -15H32Q30 -2 18 4H-18Q-32 0 -36 -25Z", WOOD, 3.4);
  g.path("M-34 -15.6Q0 -9 31 -11M-31.6 -9Q0 -3.6 28 -6M-26 -2.6Q0 0.6 23 -0.6", "", GRAIN, 0.8, 0.7);
  g.path("M-35 -20H-20M-18 -14.4H32", "", BRASS, 1.4, 0.95);
  for (const x of [-12, 1, 14]) solid(g, `M${x - 2.4} -10H${x + 2.4}V-6H${x - 2.4}Z`, "#3a2a20", 0.5, 0.5);
  g.path("M-31 -17.4H-28V-14.4H-31ZM-26 -17.4H-23V-14.4H-26Z", "#e8c877", "#5b3d28", 0.6, 1);
  g.path(`M-2 -66Q${f1(6 + w)} ${f1(-69 + w)} 12 -65.4Q${f1(6 + w)} ${f1(-63 + w)} -2 -62Z`, "#2b2a2e", "", 0, 1);
  const set = 1 - clamp(a.white * 1.25, 0, 1);
  if (set > 0.02) {
    // Square sails, full of wind. To give up, they are pulled up to their yards.
    for (const [top, lower] of [[-44.6, true], [-60.4, false]]) {
      g.save();
      g.move(0, top);
      g.size(1, set);
      g.move(0, -top);
      if (lower) {
        solid(g, `M-19 -44Q${f1(6 + w)} -47 17 -44Q${f1(26 + w)} -33 20 -20Q${f1(4 + w)} -25 -21 -20Q${f1(-12 + w)} -33 -19 -44Z`, "#e6d9bd", 3.6, 0.8);
        g.path(`M-9 -44.6Q${f1(-2 + w)} -33 -10 -21.6M4 -45Q${f1(12 + w)} -33 6 -22.4`, "", "#a4906c", 0.8, 0.6);
        g.path("M0 -36L4 -32M4 -36L0 -32", "", "#8c4b3e", 1.4, 0.7);
      } else solid(g, `M-13 -60Q${f1(4 + w)} -63 11 -60Q${f1(18 + w)} -54 14 -47Q${f1(3 + w)} -50 -15 -47Q${f1(-8 + w)} -54 -13 -60Z`, "#e6d9bd", 2.4, 0.8);
      g.restore();
    }
  }
  tube(g, "M-21 -44.6H19", 1.5 + 1.6 * a.white, WOOD2, 0.5);
  tube(g, "M-15 -60.4H13", 1.4 + 1.2 * a.white, WOOD2, 0.5);
  if (a.white > 0) {
    // And something white goes up instead.
    const q = Math.sin(a.age * 8) * 2 * a.white,
      up = 40 * (1 - a.white);
    solid(g, `M-1 ${f1(-64 + up)}Q10 ${f1(-66 + q + up)} ${f1(-1 + 25 * a.white)} ${f1(-64 + up)}V${f1(-64 + 18 * a.white + up)}Q10 ${f1(-66 + 18 * a.white - q + up)} -1 ${f1(-64 + 18 * a.white + up)}Z`, "#f7f3ea", 1.6, 0.7);
  }
}
ENDS.cannon = {
  // Far out, there is somebody who did nothing at all.
  *ship(r, d, c) {
    const x = clamp(c.x + 160 * d, 50, r.U - 50),
      s = put(r, x, r.base - 90, [50, 20, 50, 80], drawShip, { white: 0, list: 0, d: -d });
    yield slide(r, s, "y", r.base + 8, 700, out);
    r.to({ gx: 7 * d, oL: 0.6, oR: 0.6, brow: 0.6 });
    yield r.w8(500);
    yield* fires(r, c);
    const [mx, my] = muzzle(c),
      b = put(r, mx, my, [14, 4, 14, 30], drawBomb, { lit: false });
    S.glide();
    yield arc(r, b, s.x - 20 * d, r.base, 120, 800);
    b.gone = true;
    r.burst("drop", 14, () => off(r, s, -20 * d, 0, { vx: rnd(-90, 90), vy: rnd(-330, -120), g: 620, s: rnd(0.9, 1.5), life: 0.8 }));
    slide(r, s, "list", 18, 200).then(() => slide(r, s, "list", 0, 800, spring2));
    r.to({ oL: 1.4, oR: 1.4, brow: 0 });
    yield r.w8(800);
    // They give up. Already.
    s.white = 0.01;
    yield slide(r, s, "white", 1, 500);
    glad(r);
    r.jump(260);
    yield r.w8(500);
    // It puts a little boat in the water, with a chest. Or rather, it just sends a gold coin.
    r.burst("coin", 5, (i) => off(r, s, 0, 30, { vx: (-170 - i * 22) * d, vy: -330 - i * 14, g: 620, rot: i, s: 1, life: 1.05 }));
    yield r.w8(1000);
    for (let i = 0; i < 2; i++) {
      r.kick({ sy: 3 });
      r.fx("coin", { x: 60 + 20 * d, y: 96, vy: -60, rot: i, s: 0.9, life: 0.5 });
      yield r.w8(260);
    }
    s.goesOff(d);
    yield r.w8(700);
  },
  // Nothing. So it looks what is wrong.
  *inside(r, d, c) {
    c.lit = false;
    r.fx("puff", off(r, c, -30 * d, 46, { vy: -30, s: 0.5, grow: 0.4, life: 0.7 }));
    yield r.w8(900);
    open(r, { gx: 6 * d, b: 5 * d });
    yield r.w8(600);
    yield* dash(r, c.x - 50 * d, 160);
    // In at the front.
    const [mx, my] = muzzle(c);
    r.jump(200);
    yield r.w8(160);
    startled(r, { b: 14 * d });
    yield* slipsIn(r, mx, Math.max(0, my - r.fl - 50), 420);
    c.swell = 1;
    slide(r, c, "swell", 0.5, 400, spring2);
    for (let i = 0; i < 3; i++) {
      c.shake = 3;
      yield r.w8(300);
    }
    // It was only a slow fuse.
    c.fuse = 0.3;
    c.lit = true;
    yield r.w8(700);
    slide(r, c, "swell", 2.4, 260);
    yield r.w8(260);
    slide(r, c, "swell", 0, 200, spring2);
    const x = muzzle(c);
    r.m.x = clamp(x[0], r.lo, r.hi);
    r.m.y = x[1] - r.fl - 40;
    slipsOut(r, 200);
    r.tw("soot", 0.7, 80);
    spawn(fires(r, c));
    yield* flung(r, 400 * d, 230, 380 * d);
    r.to({ orb: 1, oL: 0.6, oR: 0.6 });
    yield r.w8(900);
    r.fx("puff", { x: 60, y: 88, vy: -30, s: 0.5, grow: 0.5, life: 0.9 });
    r.to({ orb: 0 });
    // Once more!
    open(r, { oL: 1.5, oR: 1.5, gx: -6 * d });
    yield r.w8(500);
    glad(r, { gx: 0 });
    r.jump(240);
    for (let i = 0; i < 5; i++) {
      r.kick({ b: i % 2 ? 110 : -110 });
      yield r.w8(80);
    }
    r.burst("dust", 8, () => ({ x: 60 + rnd(-30, 30), y: rnd(40, 100), vx: rnd(-80, 80), vy: rnd(-60, 0), s: 1, life: 0.6 }));
    yield r.tw("soot", 0, 400);
  },
  // It takes the ball out again and gives it back.
  *plop(r, d, c) {
    c.lit = false;
    c.fuse = 0;
    slide(r, c, "swell", 2.2, 420).then(() => slide(r, c, "swell", 0, 260, spring2));
    r.to({ oL: 1.2, oR: 1.2 });
    r.squeeze = true;
    yield r.w8(560);
    r.squeeze = false;
    // Hicks.
    const [mx, my] = muzzle(c),
      b = put(r, mx, my, [16, 4, 16, 40], drawBomb, { lit: true, g: 900, vx: 30 * d, vr: 0, bounce: 0.4, glow: 0.3, high: 24 });
    r.burst("puff", 2, () => off(r, b, 0, 10, { vx: 30 * d, vy: -20, s: 0.7, grow: 0.4, life: 0.6 }));
    yield* until(r, () => !b.g, 2000);
    open(r, { gx: 6 * d, gy: 3 });
    yield r.w8(400);
    // It rolls home.
    slide(r, b, "rot", -540 * d, 1100);
    yield slide(r, b, "x", r.m.x + 48 * d, 1100);
    b.rot = 0;
    r.to({ b: 12 * d, gy: 6 });
    yield r.w8(600);
    startled(r, { b: -6 * d, gx: 6 * d, gy: 5 });
    r.fx("bang", { x: 60, y: 8, vy: -14, s: 1.1, life: 0.7 });
    yield r.w8(350);
    // Over there! No, here! No...
    r.hurry = true;
    for (const s of [1, -1, 1]) {
      slide(r, b, "y", r.base + 20, 120);
      const x0 = r.m.x;
      r.dir = s * d;
      r.rate = 27;
      r.to({ ga: 1, b: 9 * s * d });
      yield r.fn("x", 420, (p) => {
        r.m.x = clamp(mix(x0, x0 + 70 * s * d, p), r.lo, r.hi);
        b.x = r.m.x + 34 * d;
        r.g.t = Math.sin(p * 18) * 9;
      }, lin);
      b.y = r.base;
    }
    r.hurry = false;
    r.to({ t: 0, ga: 0, b: 0 });
    // One drop of sweat is enough.
    r.to({ b: 14 * d, oL: 0.7, oR: 0.7, gx: 6 * d, gy: 6 });
    r.fx("drop", { x: 60 + 22 * d, y: 64, vx: 14 * d, vy: -40, g: 420, s: 1.4, life: 0.5 });
    yield r.w8(480);
    b.lit = false;
    b.glow = 0;
    S.pat();
    r.fx("steam", off(r, b, 12 * d, 26, { vy: -30, sway: 4, s: 0.9, life: 1 }));
    startled(r, { b: 4 * d });
    yield r.w8(700);
    glad(r, { b: 0 });
    r.tw("turn", 2, 420);
    yield r.w8(600);
    r.m.turn = 0;
    b.leave(r);
  },
};
CLIPS.cannon = function* (r) {
  const d = yield* stage(r, 300),
    c = put(r, r.m.x + 104 * d, r.base, [56, 6, 60, 90], drawCannon, { d, aim: 18, swell: 0, fuse: 0, lit: false, high: 40, tone: "#ffb35c" });
  yield grows(r, c, 420);
  r.to({ gx: 6 * d });
  yield r.w8(300);
  // The ball is heavy. It goes in with the nose, which Tab does not have.
  const b = put(r, r.m.x + 44 * d, r.base, [14, 4, 14, 90], drawBomb, { lit: false });
  yield grows(r, b, 260);
  r.to({ [d > 0 ? "rx" : "lx"]: 8 * d, b: 12 * d, sy: 0.9, oL: 0.7, oR: 0.7 });
  r.squeeze = true;
  yield* tremble(r, 4);
  r.to({ sy: 1.1, b: 4 * d });
  const [mx, my] = muzzle(c);
  yield slide(r, b, "y", r.base + 60, 260);
  r.squeeze = false;
  yield arc(r, b, mx, my - 10, 40, 420);
  b.gone = true;
  c.shake = 3;
  S.pat();
  r.to({ rx: 0, lx: 0, sy: 1, b: 0 });
  yield r.w8(300);
  // Taking aim, with one eye. It only has that one anyway.
  for (const a of [34, 10, 26]) {
    r.to({ gy: -a / 6, b: 5 * d });
    yield slide(r, c, "aim", a, 360);
  }
  yield slide(r, c, "fuse", 1, 200);
  r.to({ [d > 0 ? "rx" : "lx"]: 14 * d, [d > 0 ? "ry" : "ly"]: -24 });
  yield r.w8(250);
  c.lit = true;
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: -8 * d, oL: 0.6, oR: 0.6 });
  slide(r, c, "fuse", 0.1, 1300, lin);
  yield go(r, clamp(r.m.x - 26 * d, r.lo, r.hi), { v: 90, rate: 14, lean: -8 });
  r.to({ ear: -0.6, sy: 0.84 });
  yield r.w8(800);
  yield* ends(r, "cannon", d, c);
  c.leave(r);
  rest(r);
};

// ---- a parrot ----

const onHat = (r, a) => {
  a.x = r.m.x + r.v.b * 0.95 + a.ox;
  a.y = seatHigh(r, a.ox) + r.hat.y * -0.4;
};
function* parrotSays(r, p, n) {
  for (let i = 0; i < n; i++) {
    slide(r, p, "jaw", 1, 70).then(() => slide(r, p, "jaw", 0, 90));
    r.fx("note", off(r, p, 26 * p.d, 36, { vx: 34 * p.d, vy: -22, sway: 4, s: 0.8, life: 0.8 }));
    yield r.w8(230);
  }
}
function* sings(r, n) {
  for (let i = 0; i < n; i++) {
    r.kick({ sy: 1.6 });
    r.fx("note", { x: 60 - 30 * r.face, y: 78, vx: -30 * r.face, vy: -24, sway: 4, s: 0.9, life: 0.9 });
    yield r.w8(230);
  }
}
ENDS.parrot = {
  // Everything twice.
  *echo(r, d, p) {
    yield* sings(r, 2);
    yield r.w8(250);
    yield* parrotSays(r, p, 2);
    open(r, { gy: -7, gx: 2 * d });
    yield r.w8(500);
    yield* sings(r, 4);
    yield r.w8(200);
    yield* parrotSays(r, p, 4);
    cross(r, { gy: -6 });
    yield r.w8(400);
    // It sneezes. So does the other one, but properly.
    r.to({ brow: 0, oL: 0.3, oR: 0.3, sy: 1.1, gy: 0 });
    yield r.w8(400);
    r.squeeze = true;
    r.to({ sy: 0.84 });
    r.burst("drop", 5, () => ({ x: 60, y: 88, vx: rnd(-90, 90), vy: -60, g: 400, s: 0.6, life: 0.5 }));
    yield r.w8(300);
    r.squeeze = false;
    r.to({ sy: 1, oL: 1, oR: 1 });
    yield r.w8(500);
    p.kx = 1.25;
    slide(r, p, "kx", 1, 500, spring2);
    p.jaw = 1;
    S.crush();
    r.burst("feather", 9, () => off(r, p, 0, 20, { vx: rnd(-130, 130), vy: rnd(-130, -20), g: 90, sway: 10, rot: rnd(0, 360), s: rnd(0.8, 1.2), life: 1.6 }));
    r.kick({ sy: -5 });
    r.hat.y = 7;
    startled(r, { gy: -8 });
    yield slide(r, p, "jaw", 0, 300);
    yield r.w8(600);
    // Something else, then. A cannon. It knows that one, too.
    r.to({ oL: 0.6, oR: 0.6, gy: 0 });
    yield r.w8(400);
    p.jaw = 1;
    r.fx("boom", off(r, p, 40 * p.d, 36, { vy: 0, s: 0.8, life: 0.25 }));
    yield r.w8(60);
    r.kick({ sy: -6, ear: 14 });
    r.jump(300);
    startled(r);
    yield slide(r, p, "jaw", 0, 200);
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      laughs(r, off(r, p, 20 * p.d, 40, { s: 0.8 }), 27);
      p.shake = 2;
      yield r.w8(200);
    }
    bored(r, { gy: -5 });
    yield r.w8(800);
  },
  // This hat is a very good nest.
  *nests(r, d, p) {
    for (let i = 0; i < 4; i++) {
      p.d *= -1;
      r.kick({ b: 40 * p.d });
      r.hat.x = 8 * p.d;
      yield r.w8(230);
    }
    slide(r, p, "ky", 0.82, 300);
    open(r, { gy: -7 });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      p.shake = 3;
      r.kick({ sy: -1 });
      yield r.w8(300);
    }
    // There.
    p.jaw = 1;
    yield r.w8(200);
    p.jaw = 0;
    p.ky = 1;
    const e = put(r, p.x, p.y, [14, 4, 14, 24], (g, a) => {
      // The shell opens, and there it is.
      veiled(g, 1 - a.out, () => {
        g.path("M-9 -9C-9 -18 -4 -24 0 -24C4 -24 9 -18 9 -9C9 -2 5 0 0 0C-5 0 -9 -2 -9 -9Z", "#fff4e0", "#c9a77a", 1.6, 1);
        for (const [x, y] of [[-4, -13], [3, -17], [4, -8]]) g.oval(x, y, 1.4, 1.4, "#5fb5c8", "", 0, 1);
        if (a.crack) g.path("M-8 -12L-3 -9L1 -14L5 -10L9 -13", "", "#8a6a3a", 1.8, 1);
      });
      veiled(g, a.out, () => {
        // A small one, with an eyepatch already.
        g.path("M-8 0Q-12 -12 -4 -18Q0 -22 4 -18Q12 -12 8 0Z", "#ffd23d", "#c98a1e", 1.6, 1);
        g.oval(-3, -12, 1.8, 2.4, INK, "", 0, 1);
        g.path("M-9 -17L8 -9", "", INK, 1.4, 1);
        g.oval(4, -11.5, 3, 3, INK, "", 0, 1);
        g.path("M-2 -8L0 -5L2 -8Z", "#ff8f3c", "#b85a1e", 1, 1);
      });
    }, { out: 0, crack: false, ox: p.ox });
    e.move = (a) => onHat(r, a);
    p.move = null;
    p.fly = true;
    slide(r, p, "y", p.y + 30, 300);
    slide(r, p, "x", p.x + 40 * d, 400);
    startled(r, { gy: -8 });
    yield r.w8(700);
    // Nobody moves now.
    r.to({ oL: 0.8, oR: 0.8, gy: -6, gx: 0 });
    yield r.w8(900);
    e.crack = true;
    S.pat();
    r.kick({ ear: 8 });
    e.shake = 3;
    yield r.w8(600);
    slide(r, e, "out", 1, 160);
    bang(r, e, 6, ["#fff4e0", "#f1dcb8"], { up: 10 });
    e.ky = 0.4;
    slide(r, e, "ky", 1, 300, spring2);
    r.to({ oL: 1.4, oR: 1.4 });
    yield r.w8(600);
    r.fx("heart", off(r, e, 0, 20, { vy: -30, sway: 5, s: 0.8, life: 1.1 }));
    glad(r, { bl: 0.6 });
    yield r.w8(900);
    // Time to go, both of them.
    e.move = null;
    slide(r, e, "x", p.x, 260);
    yield arc(r, e, p.x - 4 * d, p.y + 26, 16, 360);
    e.move = (a) => {
      a.x = p.x - 4 * d;
      a.y = p.y + 24;
    };
    r.to({ gx: 6 * d, gy: -7, oL: 1, oR: 1, bl: 0 });
    slide(r, p, "y", r.Hh + 80, 1300, inn);
    yield slide(r, p, "x", p.x + 200 * d, 1300);
    e.gone = true;
    r.to({ ex: 8, ey: -8 });
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, gx: 0, gy: 0 });
  },
  // It knows the way to the treasure. It only wants a biscuit first.
  *guide(r, d, p) {
    yield* parrotSays(r, p, 3);
    open(r, { gy: -6 });
    yield r.w8(400);
    const b = put(r, r.m.x + 30 * d, r.fl + 40, [10, 10, 10, 10], (g) => {
      g.oval(0, 0, 8, 8, "#e8b273", "#a06a30", 1.6, 1);
      for (const [x, y] of [[-3, -2], [2, -3], [0, 3]]) g.oval(x, y, 1.2, 1.2, "#5e3a1e", "", 0, 1);
    });
    yield grows(r, b, 200);
    r.to({ gy: -7, b: -4 * d });
    yield arc(r, b, p.x + 16 * p.d, p.y + 34, 26, 420);
    p.jaw = 1;
    b.gone = true;
    yield slide(r, p, "jaw", 0, 120);
    for (let i = 0; i < 3; i++) {
      p.jaw = i % 2;
      r.burst("crumb", 2, () => off(r, p, 18 * p.d, 26, { vx: rnd(-40, 40), vy: -20, g: 420, s: 0.8, life: 0.5 }));
      yield r.w8(150);
    }
    p.jaw = 0;
    // After it!
    p.move = null;
    p.fly = true;
    p.d = d;
    const to = clamp(r.m.x + 220 * d, r.lo, r.hi);
    slide(r, p, "y", r.fl + 130, 400);
    slide(r, p, "x", to, 1500);
    r.to({ gx: 6 * d, gy: -5 });
    yield r.w8(300);
    yield* dash(r, to, 190);
    yield slide(r, p, "y", r.base + 2, 500);
    p.fly = false;
    r.to({ gy: 5, gx: 6 * Math.sign(p.x - r.m.x || 1) });
    yield* dash(r, p.x - 46 * d, 120);
    for (let i = 0; i < 3; i++) {
      yield slide(r, p, "rot", 24 * d, 110);
      r.burst("dust", 2, () => off(r, p, 16 * d, 2, { vx: rnd(-40, 40), vy: -30, s: 0.7, life: 0.5 }));
      S.pat();
      yield slide(r, p, "rot", 0, 110);
    }
    // All its own biscuits. A whole hoard of them.
    const hoard = put(r, p.x + 34 * d, r.base, [40, 4, 40, 40], (g) => {
      for (const [x, y, n] of [[-18, 0, 0], [18, 0, 2], [0, -1, 1], [-9, -8, 3], [10, -8, 4], [0, -16, 5]]) paintCookie(g, x, y - 5, n);
    });
    yield grows(r, hoard, 420);
    startled(r, { gx: 6 * d });
    yield r.w8(600);
    // Not gold. Better.
    glad(r, { bl: 0.5 });
    r.jump(220);
    yield* parrotSays(r, p, 2);
    for (let i = 0; i < 4; i++) {
      r.to({ sy: i % 2 ? 1.05 : 0.9 });
      r.burst("crumb", 2, () => ({ x: 60 + rnd(-8, 8), y: 96, vx: rnd(-40, 40), vy: -30, g: 420, s: 0.9, life: 0.5 }));
      slide(r, p, "rot", i % 2 ? 22 * d : 0, 120);
      yield r.w8(190);
    }
    r.to({ sy: 1, bl: 0 });
    hoard.leave(r);
    p.fly = true;
    p.rot = 0;
  },
};
CLIPS.parrot = function* (r) {
  const d = yield* stage(r, 250),
    p = bird(r, d > 0 ? r.U + 60 : -60, r.fl + 240, PARROT, { fly: true, d: -d, ox: bestSeat(r), tuft: "#ff8f9e" });
  r.to({ gx: 7 * d, gy: -6, ear: 0.8 });
  // Once around, then down, as if the place were reserved.
  yield slide(r, p, "x", r.m.x - 90 * d, 1300);
  p.d = d;
  r.to({ gx: -5 * d, gy: -7 });
  slide(r, p, "x", r.m.x + p.ox, 700);
  yield slide(r, p, "y", seatHigh(r), 700);
  p.fly = false;
  p.move = (a) => onHat(r, a);
  S.pat();
  r.kick({ sy: -3 });
  r.hat.y = 6;
  open(r, { gx: 0, gy: -7 });
  yield r.w8(500);
  for (const s of [-1, 1]) {
    p.d = s;
    r.to({ b: 5 * s, gx: 4 * s });
    yield r.w8(330);
  }
  // Every captain has one.
  glad(r, { gx: 0, gy: 0, b: 0, sy: 1.08 });
  yield r.w8(600);
  r.to({ oL: 1, oR: 1, sy: 1 });
  yield* ends(r, "parrot", d, p);
  if (!p.gone) {
    p.move = null;
    p.fly = true;
    r.to({ gx: 5 * d, gy: -6 });
    p.d = d;
    slide(r, p, "x", p.x + 260 * d, 1100, inn);
    yield slide(r, p, "y", r.Hh + 80, 1100, inn);
    p.gone = true;
  }
  rest(r);
};

// ---- the deep ----

function drawSea(g, a) {
  const w = a.wide,
    wave = (x, k, off2) => Math.sin(x / 26 + a.age * 2.4 * k + off2) * 2.6 * a.rough + Math.sin(x / 11 - a.age * 3.1 * k + off2) * 0.9 * a.rough - 16 * a.full,
    band = (k, off2, dy) => {
      let s = `M${-w} 6V${f1(wave(-w, k, off2) + dy)}`;
      for (let x = -w + 10; x <= w; x += 10) s += `L${f1(x)} ${f1(wave(x, k, off2) + dy)}`;
      return s;
    };
  // Three rows of waves, one behind the other, with foam on the first.
  g.path(band(0.7, 2.1, -3.4) + "V6Z", "#4c7f9e", "", 0, 0.75);
  g.path(band(0.86, 1, -0.6) + "V6Z", "#3b6d8c", "", 0, 0.8);
  const front = band(1, 0, 2);
  g.path(front + "V6Z", "#2f5c79", "", 0, 0.88);
  g.path(front.replace(/^M\S+ \S+V/, `M${-w} `), "", "#e3f0f2", 1.5, 0.85);
  let d = "";
  for (let i = 0; i * 34 < 2 * w; i++) {
    const x = -w + ((i * 34 + a.age * 13) % (2 * w)),
      y = wave(x, 1, 0) + 5;
    if (Math.abs(x) < w - 12 && y < 5) d += `M${f1(x - 6)} ${f1(y)}Q${f1(x)} ${f1(y - 1.6)} ${f1(x + 6)} ${f1(y)}`;
  }
  if (d) g.path(d, "", "#b9d6dd", 1, 0.6);
}
// high: how far it has come up, lean: to which side, curl: how much it rolls in at the tip.
function drawTentacle(g, a) {
  const L = 150 * a.high,
    N = 14;
  // What it did in the last moments, for the part further up.
  if (!a.was || a.age < a.wasAt) {
    a.was = [];
    a.wasAt = a.age;
  }
  a.was.unshift({ at: a.age, curl: a.curl, lean: a.lean });
  while (a.was.length > 2 && a.age - a.was[a.was.length - 2].at > (N + 1) * 0.03) a.was.pop();
  if (L < 6) return;
  let x = 0,
    y = 14,
    h = 0,
    t = -90 + a.lean;
  const l = [],
    q = [],
    cups = [],
    under2 = [],
    spots = [];
  for (let i = 0; i <= N; i++) {
    const p = i / N,
      w = 12.6 * (1 - p) ** 0.86 + 1.4,
      k = (t * Math.PI) / 180,
      nx = -Math.sin(k),
      ny = Math.cos(k);
    l.push([x + nx * w, y + ny * w]);
    q.unshift([x - nx * w, y - ny * w]);
    under2.push([x + nx * w * 0.42, y + ny * w * 0.42]);
    if (i > 0 && i < N) cups.push([x + nx * w * 0.72, y + ny * w * 0.72, w * 0.27, k]);
    if (i % 3 === 1 && i < N - 2) spots.push([x - nx * w * 0.45, y - ny * w * 0.45, w * 0.2]);
    x += (Math.cos(k) * L) / N;
    y += (Math.sin(k) * L) / N;
    // A wave runs from the root to the tip, and the tip is always the last to know.
    while (h < a.was.length - 1 && a.age - a.was[h].at < i * 0.03) h++;
    const to = a.was[h],
      from = a.was[Math.max(0, h - 1)],
      part = from.at > to.at ? clamp((from.at - (a.age - i * 0.03)) / (from.at - to.at), 0, 1) : 1,
      then = { curl: mix(from.curl, to.curl, part), lean: mix(from.lean, to.lean, part) };
    t += then.curl * p * 2 + (then.lean - a.lean) * 0.16 + Math.sin(a.age * 2.6 - i * 0.55 + a.n) * (1.4 + 2.6 * p);
  }
  a.tip = [x, -y];
  const curve2 = (pts) => {
    let d = `${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) d += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1((pts[i][0] + pts[i + 1][0]) / 2)} ${f1((pts[i][1] + pts[i + 1][1]) / 2)}`;
    const e = pts[pts.length - 1];
    return d + `L${f1(e[0])} ${f1(e[1])}`;
  };
  // Its root is under water, not on the floor in front of it.
  g.clip("M-260 -300H260V4H-260Z");
  solid(g, "M" + curve2(l) + "L" + curve2(q) + "Z", "#8e4a5b", 4, 1);
  g.path("M" + curve2(l) + "L" + curve2(under2.slice().reverse()) + "Z", "#dcb3a8", "", 0, 0.9);
  for (const [u, v, w] of spots) g.oval(u, v, w * 1.2, w, "#6d3446", "", 0, 0.5);
  for (const [u, v, w] of cups) {
    knob(g, u, v, w, w * 0.9, "#eccfc3", w * 0.3, 0.6);
    g.oval(u, v, w * 0.45, w * 0.4, "#a3695f", "", 0, 1);
  }
}
function drawKraken(g, a, r) {
  const b = Math.sin(a.age * 1.8) * 2.4,
    C = "#8e4a5b",
    X = (x) => f1(x),
    T = (y) => f1(y - b);
  g.turn(a.lean * 0.6 + Math.sin(a.age * 1.3) * 1.6, 0, 10);
  // A mantle that hangs over the brow, and a body that breathes.
  solid(g, `M-40 22C${X(-46 - b)} 4 -34 -8 -36 -22C${X(-52 - b)} -44 -40 ${T(-90)} -2 ${T(-92)}C38 ${T(-92)} ${X(53 + b)} -46 36 -22C34 -8 ${X(46 + b)} 4 40 22Z`, C, 9, 1.1);
  for (const [x, y, s] of [[-26, -66, 4.4], [-14, -78, 2.8], [22, -72, 3.8], [8, -84, 2.4], [30, -56, 2.6], [-32, -50, 2.4], [-4, -70, 1.8]]) g.oval(x, y - b, s, s * 0.8, "#6d3446", "", 0, 0.5);
  g.path(`M-33 ${T(-58)}Q-27 ${T(-78)} -10 ${T(-85)}`, "", "#d79a96", 2.6, 0.6);
  g.path(`M-36 -21Q-26 -29 -16 -26M36 -21Q26 -29 16 -26`, "", "#5d2b3b", 1.4, 0.6);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.path(`M${s * (12 + i * 10)} ${f1(2 + i * 2)}Q${s * (15 + i * 11)} 12 ${s * (12 + i * 11)} 22`, "", "#5d2b3b", 1.2, 0.5);
  const gx = a.hx * 2,
    lid = a.lid * a.lids;
  for (const x of [-17, 17]) {
    if (a.joy) g.path(`M${x - 9} -34Q${x} -45 ${x + 9} -34`, "", INK, 3, 1);
    else {
      // Eyes of the deep: gold, with a bar across, under a heavy lid.
      knob(g, x, -38, 11.4, 11.4, "#7a3b4c", 2, 0.8);
      g.oval(x, -37.6, 9, 9 * lid, "#e2bd62", "#5d2b3b", 1, 1);
      if (lid > 0.3) {
        const px = x + gx * 0.7,
          py = -37.4 + a.hy * 0.8;
        g.path(`M${f1(px - 5)} ${f1(py - 1.6)}Q${f1(px)} ${f1(py - 4 * lid)} ${f1(px + 5)} ${f1(py - 1.6)}V${f1(py + 1.6)}Q${f1(px)} ${f1(py + 4 * lid)} ${f1(px - 5)} ${f1(py + 1.6)}Z`, INK, "", 0, 1);
        g.oval(px + 2, py - 1.4, 1.5, 1.2, WH, "", 0, 0.95);
      }
    }
  }
  g.path(a.sad ? "M-7 -12Q0 -17 7 -12" : "M-8 -16Q0 -10 8 -16", "", "#3d1a26", 2.2, 1);
  if (a.hat) {
    g.save();
    g.move(0, -88 - b);
    g.size(1.2, 1.2);
    drawHat(g, a.hat, 0);
    g.restore();
  }
}
function* tips(r, a, o, ms) {
  for (const k in o) slide(r, a, k, o[k], ms, ease);
  yield r.w8(ms);
}
ENDS.kraken = {
  // It is ticklish everywhere. That is a lot of everywhere.
  *tickles(r, d, arms, sea) {
    const [a, b] = arms;
    cross(r, { gx: 6 * d });
    yield r.w8(400);
    spawn(tips(r, a, { lean: -34 * a.d, curl: -5 * a.d }, 500));
    yield r.w8(450);
    startled(r, { gx: 6 * d });
    // But the corner is faster.
    yield* dash(r, a.x - 40 * d, 160);
    for (let i = 0; i < 9; i++) {
      r.to({ [d > 0 ? "rx" : "lx"]: (10 + (i % 2) * 8) * d, [d > 0 ? "ry" : "ly"]: i % 2 ? -10 : -20, oL: 0.5, oR: 0.5 });
      slide(r, a, "curl", i % 2 ? 10 : -10, 120);
      a.shake = 3;
      laughs(r, off(r, a, 0, 100, { s: 0.9 }), 30);
      yield r.w8(130);
    }
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0 });
    for (let i = 0; i < 4; i++) {
      for (const t of arms) slide(r, t, "curl", i % 2 ? 9 : -9, 180);
      sea.rough = 3;
      r.fx("bubble", off(r, b, rnd(-30, 30), 10, { vy: -40, sway: 5, s: 1, life: 0.9 }));
      yield r.w8(200);
    }
    // It gives up.
    for (const t of arms) spawn(tips(r, t, { high: 0 }, 900));
    yield r.w8(700);
    sea.rough = 1;
    r.burst("bubble", 7, () => off(r, sea, rnd(-80, 80), 12, { vy: rnd(-70, -30), sway: 5, s: rnd(0.6, 1.2), life: 1 }));
    glad(r, { sy: 1.08 });
    yield r.w8(900);
  },
  // All it wanted was the hat.
  *hat(r, d, arms, sea) {
    const [a, b] = arms,
      hat = r.hat.kind || "pirate";
    r.to({ gx: 5 * d, oL: 1.4, oR: 1.4, gy: -5 });
    yield* tips(r, a, { lean: -22 * d * a.d, curl: -9 * d * a.d }, 700);
    yield r.w8(200);
    const h = hatFrom(r, hat, 20000);
    yield arc(r, h, a.x, r.base + 120, 30, 420);
    for (const t of arms) spawn(tips(r, t, { high: 0 }, 600));
    yield slide(r, h, "y", r.base - 40, 600);
    h.gone = true;
    startled(r, { gy: 0 });
    yield r.w8(700);
    // And up it comes, all of it.
    const k = beast(r, arms[0].x + 10 * d, r.base - 130, [80, 24, 80, 160], drawKraken, { lids: 1, sits: 99, hat, joy: false, sad: false, d: 1, back: true });
    sea.rough = 4;
    yield slide(r, k, "y", r.base, 900, spring2);
    sea.rough = 1.5;
    r.to({ oL: 1.6, oR: 1.6, gx: 6 * d, gy: -4, sy: 0.9 });
    yield r.w8(700);
    // Does it suit me?
    for (const s of [-8, 8, 0]) yield slide(r, k, "rot", s, 260);
    yield r.w8(500);
    r.to({ oL: 0.7, oR: 1.1, b: 6 * d, sy: 1 });
    yield r.w8(600);
    yield* nods(r, 2);
    k.joy = true;
    r.burst("heart", 4, (i) => off(r, k, -24 + i * 16, 90, { vy: -30, sway: 5, s: 1, life: 1.2 }));
    glad(r);
    yield r.w8(900);
    k.joy = false;
    for (let i = 0; i < 2; i++) {
      yield slide(r, k, "lids", 0.1, 90);
      yield slide(r, k, "lids", 1, 110);
    }
    // It may keep it. Tab has another one.
    yield slide(r, k, "y", r.base - 150, 900, inn);
    k.gone = true;
    r.hat.back = Clock.now + 100;
    yield r.w8(900);
  },
  // A round of shaking hands.
  *hello(r, d, arms, sea) {
    const [a, b] = arms,
      all = arms;
    // It hides behind its corner. Nothing happens. It looks.
    r.squeeze = true;
    r.to({ sy: 0.8, ear: -0.6 });
    yield* tremble(r, 7);
    yield* tips(r, a, { lean: -30 * d * a.d, curl: 2 * d * a.d }, 500);
    r.squeeze = false;
    r.to({ oL: 0.2, oR: 1.1, gx: 6 * d });
    yield r.w8(600);
    // One of them is held out.
    open(r, { sy: 1 });
    yield r.w8(400);
    yield* dash(r, a.x - 66 * d, 100);
    for (const t of all) {
      r.to({ [d > 0 ? "rx" : "lx"]: 14 * d, [d > 0 ? "ry" : "ly"]: -20, b: 6 * d });
      for (let i = 0; i < 4; i++) {
        slide(r, t, "curl", (i % 2 ? 4 : -3) * -d * t.d, 140, ease);
        r.to({ [d > 0 ? "ry" : "ly"]: i % 2 ? -10 : -26, sy: i % 2 ? 0.93 : 1.06 });
        yield r.w8(150);
      }
    }
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0, sy: 1 });
    glad(r);
    yield r.w8(300);
    // Pleased to meet you. Pleased to meet you. Pleased to... how many are there?
    const more = [];
    for (let i = 0; i < 4; i++) {
      const t = put(r, clamp(r.m.x + [96, -64, 130, -100][i] * d, 24, r.U - 24), r.base, [120, 20, 120, 170], drawTentacle, { high: 0, lean: 0, curl: 3 * (i % 2 ? 1 : -1), n: i, back: true });
      more.push(t);
      slide(r, t, "high", 0.7 + i * 0.08, 420, spring2);
      r.to({ gx: (i % 2 ? -6 : 6) * d, oL: 1.1 + i * 0.15, oR: 1.1 + i * 0.15 });
      yield r.w8(330);
    }
    r.to({ gx: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    for (let i = 0; i < 8; i++) {
      r.to({ lx: i % 2 ? -14 : 0, ly: i % 2 ? -18 : 0, rx: i % 2 ? 0 : 14, ry: i % 2 ? 0 : -18, b: i % 2 ? 7 : -7 });
      for (const t of more) slide(r, t, "curl", (t.n + i) % 2 ? 3 : -3, 120);
      yield r.w8(130);
    }
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0, b: 0 });
    glad(r);
    for (const t of [...arms, ...more]) spawn(tips(r, t, { high: 0 }, 800));
    yield r.w8(900);
    for (const t of more) t.gone = true;
    r.fx("drop", { x: 60, y: 60, vy: -30, g: 300, s: 0.8, life: 0.6 });
  },
};
CLIPS.kraken = function* (r) {
  const d = yield* stage(r, 260),
    sea = put(r, r.m.x + 40 * d, r.base, [210, 8, 210, 40], drawSea, { wide: 200, full: 0, rough: 1 });
  r.to({ gy: 6, oL: 1.2, oR: 1.2 });
  yield slide(r, sea, "full", 1, 800);
  r.kick({ ear: 6 });
  // Wet feet.
  for (let i = 0; i < 2; i++) {
    r.jump(120);
    r.burst("drop", 3, () => ({ x: 60 + rnd(-20, 20), y: 104, vx: rnd(-60, 60), vy: -120, g: 520, s: 0.8, life: 0.5 }));
    yield r.w8(300);
  }
  r.to({ gy: 0 });
  for (let i = 0; i < 4; i++) {
    r.fx("bubble", off(r, sea, rnd(20, 70) * d, 14, { vy: -40, sway: 5, s: 0.7 + i * 0.15, life: 0.8 }));
    r.to({ gx: 6 * d, gy: 3, b: 4 * d });
    yield r.w8(260);
  }
  const arms = [[96, -1], [156, 1]].map(([x, s], i) => put(r, clamp(r.m.x + x * d, 30, r.U - 30), r.base, [130, 20, 130, 180], drawTentacle, { high: 0, lean: 8 * s, curl: 5 * s, n: i * 2, back: true }));
  sea.rough = 3;
  slide(r, arms[0], "high", 1, 700, spring2);
  yield r.w8(250);
  slide(r, arms[1], "high", 0.86, 700, spring2);
  startled(r, { gx: 6 * d, gy: -5, b: -6 * d });
  r.burst("drop", 10, () => off(r, arms[0], rnd(-20, 60), 14, { vx: rnd(-120, 120), vy: rnd(-320, -120), g: 620, s: 1.1, life: 0.8 }));
  yield r.w8(900);
  sea.rough = 1.4;
  yield* ends(r, "kraken", d, arms, sea);
  for (const t of arms) t.gone = true;
  yield slide(r, sea, "full", -0.4, 700);
  sea.gone = true;
  rest(r);
};

// ---- a rocket made of cardboard ----

const CARDBOARD = "#c2a07a",
  FLUTES = "#8f6f4d";
// The same one on the rocket, and later on somebody's head.
function drawNose(g) {
  solid(g, "M-23 0Q-19 -24 0 -41Q19 -24 23 0Q0 7 -23 0Z", "#b5534a", 5);
  g.path("M-13 -12Q-10 -22 -3 -30", "", "#e6a596", 2, 0.6);
}
function drawCapsule(g, a) {
  g.turn(a.tilt, 0, 0);
  if (a.burn > 0.03) {
    g.save();
    g.turn(180, 0, -10);
    // It does not burn through the floor.
    const room = Math.max(12, a.y - (a.ground || 0) + 16);
    flame(g, a.age * 2.2, 0, -10, 13 + Math.max(0, 52 * a.burn - room) * 0.22, Math.min(52 * a.burn, room), Math.sin(a.age * 31) * 0.6);
    g.restore();
  }
  // Cardboard: boxes, tape, marker, and a plastic nose.
  for (const s of [-1, 1]) {
    solid(g, `M${22 * s} -46Q${33 * s} -34 ${43 * s} -6L${42 * s} 0L${21 * s} -13Z`, "#b5534a", 2.4);
    g.path(`M${24 * s} -38Q${32 * s} -26 ${38 * s} -8`, "", "#7a302c", 0.8, 0.6);
  }
  solid(g, "M-15 -14L-19 -5H19L15 -14Z", "#74787f", 1.8, 0.8);
  solid(g, "M-25 -13V-80L-20 -92H20L25 -80V-13Z", CARDBOARD, 6);
  let d = "";
  for (let i = 0; i < 12; i++) d += `M${-23 + i * 4.2} -12.6V-14.6`;
  g.path(d + "M-25 -46H25M-25 -45H25", "", FLUTES, 0.8, 0.7);
  g.save();
  g.move(0, -84);
  drawNose(g);
  g.restore();
  g.path("M-25 -84L-12 -80L-13 -75.4L-26 -79.4ZM25 -30L11 -33L10 -28.4L24.6 -25ZM-26 -24L-15 -30L-13 -26L-25 -19Z", "#e8dcc0", "#b9a986", 0.6, 0.95);
  // With the marker, so that everybody up there knows whose it is.
  g.path("M-5 -16.8L-4.2 -27H0.6L5 -22.8L4.6 -16.8Z", "", "#3b3a44", 1.6, 0.8);
  g.path("M0.6 -27L0.8 -23L5 -22.8M-1.9 -20.6V-20M2 -20.6V-20", "", "#3b3a44", 1.5, 0.8);
  g.path("M14 -40V-33M17 -40V-33M20 -40V-33", "", "#3b3a44", 1, 0.55);
  knob(g, 0, -61, 17, 17, "#8a8f98", 2, 0.9);
  for (let i = 0; i < 8; i++) g.oval(Math.cos(i * 0.785) * 15, -61 + Math.sin(i * 0.785) * 15, 1, 1, "#4a4d55", "", 0, 1);
  g.oval(0, -61, 12.6, 12.6, a.in ? "#f6f3ee" : "#2f3448", "", 0, 1);
  if (a.in) {
    g.save();
    g.move(0, -60);
    g.size(0.94, 0.94);
    paintFace(g, { shut: a.shut, wide: a.wide, joy: a.joy });
    g.restore();
  }
  g.path("M-9 -66Q-7 -71 -1 -71.6L-6 -61Q-8 -59 -10 -60Z", WH, "", 0, 0.45);
}
// Tab goes wherever the rocket goes.
const aboard = (r, c) => {
  r.m.x = c.x;
  r.m.y = c.y - r.fl + 60;
};
function* countdown(r, c) {
  for (const n of [3, 2, 1]) {
    for (let i = 0; i < n; i++) r.fx("twinkle", off(r, c, (i - (n - 1) / 2) * 20, 144, { vy: 0, s: 1.1, life: 0.45 }));
    c.shake = 2;
    S.pat();
    yield r.w8(600);
  }
}
function* getsOut(r, c, d) {
  c.in = false;
  r.m.x = clamp(c.x - 20 * d, r.lo, r.hi);
  r.m.y = c.y - r.fl + 40;
  slipsOut(r);
  const x0 = r.m.x,
    y0 = r.m.y,
    x1 = clamp(c.x - 84 * d, r.lo, r.hi);
  yield r.fn("path", 420, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.y = y0 * (1 - p * p) + Math.sin(p * Math.PI) * 40;
  }, lin);
  r.m.y = 0;
  r.kick({ sy: -4 });
}
ENDS.rocket = {
  // It lifts off by one hand's breadth. Then it remembers that it is made of cardboard.
  *hop(r, d, c) {
    c.burn = 1;
    c.wide = true;
    S.glide();
    r.burst("dust", 8, (i) => off(r, c, (i - 3.5) * 12, 4, { vx: (i - 3.5) * 60, vy: -24, s: 1.4, life: 0.8 }));
    for (const h of [14, 20, 12]) {
      c.shake = 4;
      const y0 = r.base;
      yield r.fn("path", 360, (p) => {
        c.y = y0 + h * Math.sin(p * Math.PI);
        c.tilt = Math.sin(p * 12) * 4;
        aboard(r, c);
      }, lin);
      S.pat();
      r.burst("dust", 3, () => off(r, c, rnd(-30, 30), 4, { vx: rnd(-60, 60), vy: -24, s: 1.1, life: 0.6 }));
    }
    c.tilt = 0;
    c.burn = 0.3;
    c.joy = true;
    yield r.w8(700);
    // Space! It looks out of the window. It looks rather like home.
    c.joy = false;
    c.wide = false;
    c.burn = 0;
    r.burst("puff", 3, () => off(r, c, rnd(-10, 10), 0, { vx: rnd(-40, 40), vy: -20, s: 0.8, grow: 0.5, life: 0.7 }));
    yield r.w8(900);
    c.in = false;
    yield slide(r, c, "ky", 1.06, 160);
    // The walls fall off on all sides, and there it stands.
    S.crush();
    c.gone = true;
    r.m.x = clamp(c.x, r.lo, r.hi);
    r.m.y = 0;
    slipsOut(r, 200);
    for (const s of [-1, 1])
      put(r, c.x + 14 * s, r.base + 40, [60, 50, 60, 90], (g) => {
        solid(g, "M-12 40H12V-40H-12Z", CARDBOARD, 4);
        g.path("M-10 -33V-36M-5 -33V-36M0 -33V-36M5 -33V-36M10 -33V-36M-12 6H12M-12 7.4H12", "", FLUTES, 0.8, 0.7);
        g.path("M-12 -20L-3 -17L-4 -12.6L-12 -15Z", "#e8dcc0", "#b9a986", 0.6, 0.95);
      }, {
        t: 0,
        // It topples about its lower edge.
        move(a, dt) {
          a.t = Math.min(1, a.t + dt * 2.2);
          const q = (a.t * a.t * Math.PI) / 2,
            x = -12 * s,
            y = 40;
          a.rot = (s * q * 180) / Math.PI;
          a.x = c.x + 26 * s + x * Math.cos(q) + s * y * Math.sin(q);
          a.y = r.base - s * x * Math.sin(q) + y * Math.cos(q);
          if (a.t === 1) {
            a.move = null;
            a.shake = 2;
          }
        },
      });
    const n = put(r, c.x, r.base + 86, [40, 20, 40, 50], drawNose);
    startled(r, { gx: 0 });
    yield r.w8(500);
    // The nose comes last, and it fits.
    yield slide(r, n, "y", r.fl + 80, 300, inn);
    r.kick({ sy: -4 });
    n.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y - r.y + 80 * r.v.sy;
      a.rot = r.v.b * 0.3;
    };
    r.to({ gy: -6, oL: 1, oR: 1 });
    yield r.w8(600);
    glad(r, { gy: 0 });
    r.to({ b: 7 });
    yield r.w8(250);
    r.to({ b: -7 });
    yield r.w8(250);
    r.to({ b: 0 });
    yield* FLOURISH.salutes(r);
    n.move = null;
    n.leave(r);
  },
  // Not this time. It goes as soon as nobody is in it any more.
  *alone(r, d, c) {
    c.burn = 0.5;
    yield r.w8(250);
    c.burn = 0;
    r.burst("puff", 3, () => off(r, c, rnd(-10, 10), 0, { vx: rnd(-40, 40), vy: -20, s: 0.8, grow: 0.5, life: 0.7 }));
    c.wide = true;
    yield r.w8(700);
    c.wide = false;
    yield slide(r, c, "tilt", 5, 200);
    yield slide(r, c, "tilt", 0, 300);
    yield r.w8(400);
    yield* getsOut(r, c, d);
    bored(r, { gx: 6 * d });
    yield r.w8(600);
    // Every engineer knows what to do now.
    cross(r, { gx: 6 * d });
    yield* dash(r, c.x - 66 * d, 120);
    r.to({ b: -10 * d });
    yield r.w8(200);
    r.to({ b: 12 * d });
    r.kick({ b: 130 * d });
    yield r.w8(90);
    S.crush();
    c.shake = 5;
    startled(r, { b: -4 * d, gx: 6 * d });
    c.burn = 1;
    yield r.w8(350);
    c.vy = 60;
    c.g = -900;
    r.kick({ ear: 16, b: -60 * d });
    r.tw("soot", 0.5, 80);
    r.burst("puff", 8, () => off(r, c, rnd(-30, 30), 4, { vx: rnd(-140, 140), vy: rnd(-40, 0), s: rnd(1, 1.6), grow: 0.8, life: 1 }));
    S.glide();
    r.to({ gy: -8, gx: 4 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(1300);
    r.to({ gy: -8, oL: 1, oR: 1 });
    r.fx("twinkle", { x: 60 + 40 * d, y: -110, vy: 0, s: 1.3, life: 0.7 });
    yield r.w8(700);
    // It waves after it for a while.
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -10 });
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, gy: 0, gx: 0, oL: 0.6, oR: 0.6 });
    r.tw("soot", 0, 600);
    yield r.w8(700);
  },
  // Forward is a direction, too.
  *car(r, d, c) {
    c.burn = 1;
    c.wide = true;
    S.glide();
    for (let i = 0; i < 3; i++) {
      yield slide(r, c, "tilt", (i % 2 ? 7 : -7) * d, 130);
      c.shake = 3;
    }
    // Over it goes, with the engine on.
    c.shut = true;
    const t0 = c.tilt,
      lies = (t) => { c.tilt = t; c.y = r.base + 26 * Math.abs(Math.sin((t * Math.PI) / 180)); };
    yield r.fn("path", 420, (p) => lies(mix(t0, -90 * d, p)), inn);
    lies(-90 * d);
    S.crush();
    r.burst("dust", 8, (i) => off(r, c, -d * i * 14, 4, { vx: rnd(-60, 60), vy: -30, s: 1.3, life: 0.7 }));
    let s = -d,
      last = 0;
    const along = function* (to, ms) {
      const x0 = c.x;
      s = Math.sign(to - x0) || s;
      c.tilt = 90 * s;
      yield r.fn("path", ms, (p) => {
        c.x = mix(x0, to, p);
        c.y = r.base + 26 + Math.abs(Math.sin(p * 20)) * 3;
        r.m.x = clamp(c.x + 62 * s, 46, r.U - 46);
        r.m.y = 0;
        if (Clock.now - last > 70) {
          last = Clock.now;
          r.fx("puff", off(r, c, -20 * s, 0, { vx: -80 * s, vy: -20, s: 0.9, grow: 0.5, life: 0.7 }));
        }
      }, ease);
    };
    const lo = 130,
      hi = r.U - 130,
      w = Math.min(300, (hi - lo) / 2),
      mid = clamp(c.x, lo + w, hi - w);
    for (const [q, ms] of [[-d, 900], [d, 1300], [-d, 1300]]) {
      yield* along(mid + w * q * 0.9, ms);
      // Round, like a bottle.
      const t = c.tilt;
      S.crush();
      yield r.fn("path", 420, (p) => {
        c.tilt = t + 180 * p * Math.sign(t);
        // In the air, as long as it stands on its nose.
        c.y = r.base + mix(26, 112, Math.sin(p * Math.PI));
        c.shake = 2;
      }, lin);
    }
    c.burn = 0;
    c.shut = false;
    c.wide = true;
    r.burst("puff", 3, () => off(r, c, -20 * s, 0, { vx: -60 * s, vy: -20, s: 0.9, grow: 0.6, life: 0.9 }));
    yield r.w8(900);
    // It rolls out at the window.
    c.in = false;
    const x = clamp(c.x + 10 * d, r.lo, r.hi);
    r.m.x = x;
    r.m.y = 6;
    slipsOut(r);
    yield r.tw("x", clamp(x - 84 * d, r.lo, r.hi), 380, out);
    r.m.y = 0;
    r.kick({ sy: -4 });
    r.to({ orb: 1, oL: 0.8, oR: 0.8 });
    r.tw("sick", 0.6, 400);
    for (let i = 0; i < 5; i++) {
      r.to({ t: i % 2 ? 15 : -15, b: i % 2 ? 12 : -12 });
      yield r.tw("x", clamp(r.m.x + (i % 2 ? 18 : -18), r.lo, r.hi), 330);
    }
    r.to({ t: 0, b: 0, sy: 0.6 });
    yield r.w8(900);
    r.tw("sick", 0, 800);
    r.to({ orb: 0, sy: 1, oL: 1, oR: 1 });
    yield slide(r, c, "kx", 0.2, 260, inn);
    S.crush();
    startled(r, { gx: 6 * d });
    yield r.w8(800);
  },
};
CLIPS.rocket = function* (r) {
  const d = yield* stage(r, 230),
    c = put(r, r.m.x + 100 * d, r.base, [140, 140, 140, 140], drawCapsule, { burn: 0, ground: r.base, tilt: 0, in: false, shut: false, wide: false, joy: false, high: -10, tone: "#ff9a4a" });
  c.move = (a) => { a.glow = a.burn * 0.8; };
  c.ky = 0.06;
  for (let i = 1; i <= 4; i++) {
    r.kick({ b: 60 * d });
    r.to({ b: 8 * d, gx: 6 * d });
    slide(r, c, "ky", i / 4, 240, spring2);
    c.shake = 2;
    S.fold();
    r.burst("bit", 3, () => off(r, c, rnd(-24, 24), 30 * i, { vx: rnd(-80, 80), vy: rnd(-120, -30), g: 420, vr: 300, col: "#d9b384", s: 1.2, life: 0.6 }));
    yield r.w8(360);
  }
  r.to({ b: -6 * d, gy: -4, oL: 1.1, oR: 1.1 });
  yield r.w8(600);
  yield* FLOURISH.salutes(r);
  r.to({ b: 0, gy: 0 });
  // All aboard.
  r.to({ sy: 0.8 });
  yield r.w8(200);
  r.to({ sy: 1.1 });
  yield* slipsIn(r, c.x, 60, 460);
  c.in = true;
  c.shake = 3;
  r.kick({ sy: -2 });
  c.ky = 0.93;
  slide(r, c, "ky", 1, 320, spring2);
  yield r.w8(500);
  yield* countdown(r, c);
  yield* ends(r, "rocket", d, c);
  c.in = false;
  c.leave(r);
  rest(r);
};

// ---- something from out there ----

function drawRock(g, a) {
  if (a.hot > 0.02) g.glow("", 0, -18, 56, "#ff9a4a", a.hot);
  // Under the soot there is something else.
  veiled(g, a.cheese, () => {
    g.save();
    g.size(1.3, 1.5);
    drawCheese(g, a);
    g.restore();
  });
  veiled(g, 1 - a.cheese, () => drawBoulder(g, a));
}
function drawBoulder(g, a) {
  // Facets: the light decides which of them are bright.
  solid(g, "M-23 -1L-27 -15L-18 -31L-4 -37L13 -33L26 -19L23 -3L5 1Z", "#77716f", 3);
  g.path("M-18 -31L-4 -37L-1 -24L-15 -18Z", "#a39c96", "", 0, 0.9);
  g.path("M-4 -37L13 -33L10 -21L-1 -24Z", "#8e8782", "", 0, 0.9);
  g.path("M10 -21L26 -19L23 -3L8 -7ZM-15 -18L-6 -6L-23 -1L-27 -15Z", "#5b5655", "", 0, 0.75);
  g.path("M-15 -18L-1 -24L10 -21L8 -7L-6 -6Z", "", "#4a4545", 0.8, 0.5);
  for (const [x, y, s] of [[-8, -13, 3.4], [4, -15, 2.4], [15, -12, 2.8], [2, -29, 2]]) {
    g.oval(x, y, s, s * 0.7, "#4a4545", "", 0, 0.8);
    g.oval(x + 0.6, y + 0.6, s * 0.7, s * 0.4, "#7d7672", "", 0, 0.9);
  }
  if (a.hot > 0.3) {
    g.path("M-23 -1L-27 -15L-18 -31L-4 -37", "", "#ffbf6b", 2.2, a.hot);
    g.path("M-20 -12L-12 -16L-9 -8M-2 -30L3 -22L12 -26", "", "#ff8a3c", 1.2, a.hot * 0.9);
  }
  if (a.crack > 0.02) g.path("M-3 -37L3 -28L-4 -21L5 -13L0 -5L3 0", "", "#211d1d", 2 * a.crack, a.crack);
}
ENDS.meteor = {
  // Knock, knock. From inside.
  *visitor(r, d, m) {
    for (let i = 0; i < 3; i++) {
      m.shake = 4;
      S.pat();
      r.kick({ ear: 5 });
      yield r.w8(320);
    }
    startled(r, { gx: 6 * d });
    slide(r, m, "crack", 1, 120);
    yield r.w8(600);
    m.gone = true;
    S.crush();
    bang(r, m, 12, ["#7d7496", "#5a5274", "#a59cc0"], { up: 18 });
    const v = beast(r, m.x, r.base, [34, 10, 34, 60], drawVisitor, { nod: 0, look: 0, joy: false, helmet: false, d: -d });
    v.ky = 0.4;
    yield slide(r, v, "ky", 1, 400, spring2);
    r.to({ oL: 1.5, oR: 1.5, b: 6 * d });
    for (const s of [-3, 3, 0]) yield slide(r, v, "look", s, 220);
    yield r.w8(300);
    // In peace. It salutes; so does the other one, with what it has.
    yield* FLOURISH.salutes(r);
    yield slide(r, v, "nod", 18, 200);
    yield slide(r, v, "nod", 0, 200);
    // It jumps on the glass, and looks in.
    v.joy = false;
    yield arc(r, v, r.m.x + 28 * d, r.fl + 60, 60, 460);
    S.pat();
    r.kick({ b: -60 * d });
    r.to({ gx: 6 * d, gy: -3, oL: 1.7, oR: 1.7, b: 0 });
    yield r.w8(800);
    for (let i = 0; i < 2; i++) {
      r.blink();
      yield r.w8(330);
    }
    v.joy = true;
    glad(r);
    r.fx("heart", off(r, v, 0, 44, { vy: -30, sway: 5, s: 1, life: 1.1 }));
    yield r.w8(800);
    yield arc(r, v, m.x + 10 * d, r.base, 60, 460);
    v.joy = false;
    // Its taxi is there.
    const u = put(r, v.x, r.Hh + 60, [40, 20, 40, 30], (g, a) => {
      g.path("M-12 -8Q-12 -22 0 -22Q12 -22 12 -8Z", "#cfe4ff", "#8fb0ea", 1.6, 0.6);
      g.path("M-28 0C-20 -10 20 -10 28 0C20 9 -20 9 -28 0Z", "#ffd23d", "#c98a1e", 1.8, 1);
      g.path("M-12 1H-7V5H-12ZM-2 1H3V5H-2ZM8 1H13V5H8Z", INK, "", 0, 1);
      if (Math.floor(a.age * 4) % 2) g.oval(0, -24, 2.4, 2.4, "#ff5f6f", "", 0, 1);
    });
    r.to({ gy: -7, oL: 1.2, oR: 1.2 });
    yield slide(r, u, "y", r.fl + 130, 800, spring2);
    // It gets smaller on its way to the door.
    slide(r, v, "k", 0.2, 420, inn);
    yield arc(r, v, u.x, u.y - 4, 20, 420);
    v.gone = true;
    u.shake = 3;
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -9 });
      yield r.w8(230);
    }
    slide(r, u, "x", u.x + 420 * d, 900, inn);
    yield slide(r, u, "y", r.Hh + 120, 900, inn);
    u.gone = true;
    r.to({ ex: 0, ey: 0, gy: 0, gx: 0 });
  },
  // So it is true what they say about the moon.
  *cheese(r, d, m) {
    yield slide(r, m, "hot", 0, 600);
    r.to({ [d > 0 ? "rx" : "lx"]: 12 * d, [d > 0 ? "ry" : "ly"]: -10, b: 8 * d });
    yield r.w8(400);
    for (let i = 0; i < 4; i++) {
      r.to({ [d > 0 ? "rx" : "lx"]: (i % 2 ? 18 : 9) * d });
      r.fx("dust", off(r, m, rnd(-16, 4), 20, { vx: -30 * d, vy: -16, s: 0.7, life: 0.4 }));
      yield r.w8(130);
    }
    // Under the soot, it is rather yellow.
    slide(r, m, "cheese", 1, 280);
    r.fx("twinkle", off(r, m, 0, 34, { vy: 0, s: 1.2, life: 0.6 }));
    startled(r, { gx: 6 * d, rx: 0, ry: 0, lx: 0, ly: 0 });
    yield r.w8(600);
    yield* dash(r, m.x - 44 * d, 100);
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 4 * d : 14 * d, oL: 0, oR: 0, c: -1 });
      if (i % 2) {
        m.k -= 0.09;
        r.burst("crumb", 4, () => off(r, m, -16 * d, 18, { vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.5 }));
      }
      yield r.w8(210);
    }
    r.to({ b: 0, bl: 0.5 });
    yield r.w8(400);
    // Whose is it, though?
    const s = mouse(r, edgeOf(r, d), r.base, {
      d: -d,
      loads(g) {
        g.path("M-8 -2H2V12H-8Z", "#e9ecf8", "#8296f2", 1.4, 1);
      },
      wears(g) {
        g.oval(3, -1, 14, 13.4, "#cfe4ff", "#8fb0ea", 1.8, 0.28);
        g.path("M-5 -8Q-2 -12 3 -12", "", WH, 2, 0.9);
      },
    });
    startled(r, { gx: 7 * d, bl: 0 });
    yield slide(r, s, "x", m.x + 42 * d, 900);
    s.run = false;
    // An astronaut, too. It puts up a flag.
    yield r.w8(300);
    const f = put(r, m.x, m.y + 32 * m.k, [4, 2, 26, 36], (g, a) => {
      g.path("M0 2V-30", "", "#6b7390", 2, 1);
      g.path(`M1 -30Q10 ${f1(-32 + Math.sin(a.age * 5) * 2)} 20 -30V-18Q10 ${f1(-20 + Math.sin(a.age * 5) * 2)} 1 -18Z`, "#ffc2cf", "#b03a6e", 1.3, 1);
    });
    yield grows(r, f, 300);
    r.to({ oL: 0.7, oR: 0.7 });
    yield r.w8(700);
    yield* FLOURISH.salutes(r);
    // And off it goes with it. Push.
    s.run = true;
    s.d = -d;
    for (const a of [m, f]) slide(r, a, "x", a.x - 40 * d, 10);
    yield r.w8(20);
    r.to({ gx: 6 * d });
    s.x = m.x - 40 * d;
    s.d = d;
    const x0 = m.x,
      to = d > 0 ? r.U + 140 : -140;
    yield r.fn("path", clamp(Math.abs(to - x0) * 7, 1600, 3600), (p) => {
      m.x = mix(x0, to, p);
      f.x = m.x;
      s.x = m.x - 40 * d;
      m.rot = Math.sin(p * 40) * 3;
      r.g.gx = clamp((m.x - r.m.x) / 14, -8, 8);
    }, inn);
    m.gone = f.gone = s.gone = true;
    bored(r);
    yield r.w8(500);
    // One crumb is left.
    r.to({ gy: 6, oL: 1, oR: 1 });
    yield r.w8(300);
    glad(r, { gy: 0 });
    r.fx("crumb", { x: 60, y: 98, vy: -40, g: 300, s: 1.1, life: 0.4 });
    yield r.w8(600);
  },
  // Whatever it is, it attracts things.
  *magnet(r, d, m) {
    m.hot = 0.4;
    m.tone = "#b9a5ff";
    m.glow = 0.6;
    open(r, { gx: 6 * d });
    const bits = [],
      KINDS = [
        (g) => g.path("M-9 4V-5Q-9 -9 -5 -9H4Q8 -9 8 -5V3Q8 6 5 6H-3Q-6 6 -6 3V-4", "", "#8b93b0", 2.4, 1),
        (g) => {
          g.path("M-12 0H2", "", "#8b93b0", 3, 1);
          g.oval(7, 0, 5, 7, "#c3cbe0", "#5c6480", 1.6, 1);
        },
        (g) => {
          g.oval(0, 0, 7, 7, "#ffd23d", "#c99a12", 1.6, 1);
          g.path("M0 -3V3", "", "#c99a12", 1.8, 1);
        },
        (g) => {
          g.path("M-8 6V-3Q-8 -10 0 -10Q8 -10 8 -3V6Z", "#c3cbe0", "#5c6480", 1.6, 1);
          g.path("M-10 6H10", "", "#5c6480", 2, 1);
        },
      ];
    // First the small things, from all over the place.
    for (let i = 0; i < 8; i++) {
      const s = i % 3 ? d : -d,
        a = put(r, clamp(m.x + (170 + i * 22) * s, 10, r.U - 10), r.base + rnd(6, 60), [16, 16, 16, 16], (g, q) => KINDS[q.n % 4](g), { n: i, k: 0.2 });
      bits.push(a);
      slide(r, a, "k", 1, 160);
      slide(r, a, "rot", rnd(-400, 400), 520, lin);
      const t = rnd(0.3, 2.9);
      spawn((function* () {
        yield arc(r, a, m.x + Math.cos(t) * 24, r.base + 16 + Math.sin(t) * 17, 14, 520, inn);
        m.shake = 2;
        S.pat();
      })());
      r.to({ gx: 6 * d, oL: 1 + i * 0.06, oR: 1 + i * 0.06 });
      yield r.w8(230);
    }
    yield r.w8(500);
    // Then its own antenna. There is iron in that.
    r.hat.vx = 220 * d;
    startled(r, { gx: 6 * d });
    r.hurry = true;
    r.dir = -d;
    for (let i = 0; i < 7; i++) {
      r.to({ b: 19 * d, ga: 0.8, oL: 0.8, oR: 0.8 });
      r.hat.vx = 260 * d;
      r.fx("dust", { x: 60 + 30 * d, y: 106, vx: 50 * d, vy: -20, s: 0.9, life: 0.5 });
      const x = r.m.x;
      yield r.tw("x", clamp(i % 2 ? x - 5 * d : x + 12 * d, r.lo, r.hi), 190);
    }
    r.hurry = false;
    r.to({ ga: 0, b: 12 * d });
    yield r.tw("x", clamp(m.x - 40 * d, r.lo, r.hi), 160, inn);
    S.crush();
    m.shake = 4;
    r.squeeze = true;
    yield r.w8(700);
    r.squeeze = false;
    bored(r, { b: 9 * d, gx: 5 * d });
    yield r.w8(600);
    // It pulls. It pulls harder. It has an idea: it turns the thing off.
    for (let i = 0; i < 2; i++) {
      r.to({ b: -16 * d, sy: 1.06 });
      yield r.w8(200);
      r.to({ b: 10 * d, sy: 0.96 });
      S.pat();
      yield r.w8(200);
    }
    const w = put(r, m.x, r.base + 38, [10, 4, 10, 14], (g, a) => {
      g.path("M-7 0H7V-4H-7Z", "#5c6480", "#23263a", 1.2, 1);
      g.path(`M0 -4L${f1(5 * a.on)} -12`, "", "#e5405e", 3.4, 1);
    }, { on: 1 });
    yield grows(r, w, 200);
    r.to({ gx: 5 * d, gy: -2, oL: 1.2, oR: 1.2 });
    yield r.w8(600);
    slide(r, w, "on", -1, 90);
    S.pat();
    slide(r, m, "glow", 0, 200);
    slide(r, m, "hot", 0, 200);
    for (const b of bits) Object.assign(b, { g: 1000, vx: rnd(-60, 60), vy: rnd(0, 80), vr: rnd(-200, 200), bounce: 0.35, low: 6 });
    r.to({ b: 0 });
    yield r.tw("x", clamp(r.m.x - 40 * d, r.lo, r.hi), 260, out);
    yield r.w8(400);
    glad(r);
    yield r.w8(600);
    for (const b of [...bits, w]) b.leave(r);
  },
};
CLIPS.meteor = function* (r) {
  const d = yield* stage(r, 260),
    x = r.m.x + 106 * d;
  r.to({ gy: -8, gx: 5 * d, oL: 1.2, oR: 1.2 });
  const m = put(r, clamp(x + 300 * d, -60, r.U + 60), r.Hh + 60, [64, 40, 64, 64], drawRock, { hot: 1, cheese: 0, crack: 0, high: 18, tone: "#ff9a4a", glow: 0.8 });
  r.kick({ ear: 8 });
  const x0 = m.x,
    y0 = m.y;
  yield r.fn("path", 900, (p) => {
    // It turns about its middle, not about its foot.
    const a = 4 * Math.PI * p;
    m.rot = 720 * p;
    m.x = mix(x0, x, p) - 18 * Math.sin(a);
    m.y = mix(y0, r.base, p) + 18 * (1 - Math.cos(a));
    r.g.gx = clamp((m.x - r.m.x) / 14, -8, 8);
    r.fx("puff", off(r, m, rnd(-8, 8), 18, { vy: -20, s: rnd(0.7, 1.2), grow: 0.4, life: 0.6 }));
  }, lin);
  m.rot = 0;
  S.crush();
  r.kick({ sy: 6, ear: 14 });
  r.jump(200);
  r.burst("dust", 10, (i) => off(r, m, (i - 4.5) * 9, 4, { vx: (i - 4.5) * 60, vy: rnd(-90, -20), s: rnd(1, 1.7), life: 0.8 }));
  r.burst("spark", 6, () => off(r, m, 0, 14, { vx: rnd(-170, 170), vy: rnd(-190, -40), s: 1.2, life: 0.4 }));
  startled(r, { gx: 6 * d, gy: 3 });
  yield r.w8(700);
  slide(r, m, "glow", 0.35, 900);
  slide(r, m, "hot", 0.5, 900);
  // Closer. Not too close.
  r.to({ oL: 1.2, oR: 1.2 });
  yield go(r, m.x - 70 * d, { v: 46, rate: 8, lean: 8 });
  r.to({ b: 11 * d, gy: 4 });
  yield r.w8(600);
  yield* ends(r, "meteor", d, m);
  if (!m.gone) m.leave(r);
  rest(r);
};

// ---- the strongest sheet in the world ----

function drawBarbell(g, a) {
  const b = a.bend;
  tube(g, `M-64 ${f1(b)}Q0 ${f1(-b * 1.4)} 64 ${f1(b)}`, 3, STEEL, 0.8);
  let d = "";
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) d += `M${s * (12 + i * 1.8)} ${f1(-b * 0.55 - 1.4)}L${s * (13 + i * 1.8)} ${f1(-b * 0.55 + 1.4)}`;
  g.path(d, "", "#6f7682", 0.7, 0.7);
  for (const s of [-1, 1]) {
    // Iron plates from the side, the largest inside.
    solid(g, `M${39.6 * s} ${f1(b - 20)}Q${44 * s} ${f1(b - 22)} ${46 * s} ${f1(b - 19)}V${f1(b + 19)}Q${44 * s} ${f1(b + 22)} ${39.6 * s} ${f1(b + 20)}Z`, "#4b5160", 1.8, 0.9);
    solid(g, `M${46.6 * s} ${f1(b - 15)}Q${50 * s} ${f1(b - 16.6)} ${52 * s} ${f1(b - 14)}V${f1(b + 14)}Q${50 * s} ${f1(b + 16.6)} ${46.6 * s} ${f1(b + 15)}Z`, "#a3483f", 1.6, 0.9);
    solid(g, `M${53 * s} ${f1(b - 4.4)}H${57 * s}V${f1(b + 4.4)}H${53 * s}Z`, STEEL, 1.2, 0.8);
  }
}
// The corners go wherever the bar is.
function grips(r, w, on) {
  // It takes hold of it, it does not have it at once.
  w.hold = 0;
  if (on) slide(r, w, "hold", 1, 200);
  w.move = on ? (a) => {
    if (a.leaving) return;
    const up = a.y - r.fl - r.m.y + r.y;
    if (up < 60) {
      r.v.lx = r.g.lx = mix(r.v.lx, -2, a.hold);
      r.v.rx = r.g.rx = mix(r.v.rx, 2, a.hold);
      r.v.ly = r.g.ly = r.v.ry = r.g.ry = -Math.max(0, up) * a.hold;
    }
  } : null;
  if (!on) r.to({ lx: 0, rx: 0, ly: 0, ry: 0 });
}
function* strains(r, w, to, ms) {
  r.squeeze = true;
  const y0 = w.y;
  yield r.fn("path", ms, (p) => {
    w.y = mix(y0, to, p) + Math.sin(p * 40) * 1.2;
    w.bend = (5 + Math.sin(p * 30) * 1.5) * Math.min(1, p * 7);
    r.g.sy = mix(0.82, 1.02, p);
    r.m.hot = 0;
    r.g.t = Math.sin(p * 46) * 1.6;
  }, lin);
  r.g.t = 0;
}
ENDS.strong = {
  // Up! And then?
  *lifts(r, d, w) {
    yield* strains(r, w, r.fl + 34, 1100);
    sweat(r, 1);
    yield r.w8(400);
    r.to({ sy: 0.8 });
    yield r.w8(250);
    grips(r, w, false);
    r.squeeze = false;
    r.to({ sy: 1.12, oL: 1.4, oR: 1.4, gy: -6 });
    yield slide(r, w, "y", r.fl + 124, 260, out);
    slide(r, w, "bend", 6, 120);
    r.kick({ sy: -3 });
    glad(r, { sy: 1.06 });
    r.burst("twinkle", 4, (i) => off(r, w, -60 + i * 40, 20, { vy: -10, s: 1, life: 0.7 }));
    yield r.w8(900);
    // It sinks in a little. And a little more.
    open(r, { gy: -5 });
    for (const q of [0.82, 0.62, 0.42]) {
      sweat(r, q < 0.7 ? -1 : 1);
      slide(r, w, "y", r.fl + 40 + 84 * q, 300);
      r.to({ sy: q });
      r.squeeze = q < 0.7;
      yield r.w8(420);
    }
    r.squeeze = false;
    r.to({ oL: 1.7, oR: 1.7, gy: 0 });
    yield r.w8(400);
    r.m.qv = 110;
    r.tw("qy", 0.22, 90);
    r.tw("qx", 1.5, 90);
    yield slide(r, w, "y", r.base + 22, 110, inn);
    S.crush();
    r.burst("dust", 8, (i) => ({ x: 60 + (i - 3.5) * 16, y: 106, vx: (i - 3.5) * 50, vy: -24, s: 1.2, life: 0.7 }));
    yield r.w8(1100);
    // Two corners wave from below.
    for (let i = 0; i < 4; i++) {
      slide(r, w, "rot", i % 2 ? 3 : -3, 120);
      yield r.w8(160);
    }
    slide(r, w, "x", w.x + 130 * d, 700);
    slide(r, w, "rot", 360 * d, 700);
    yield r.w8(400);
    r.tw("qy", 1, 420, spring2);
    yield r.tw("qx", 1, 420, spring2);
    r.to({ sy: 1, orb: 0.8, oL: 0.7, oR: 0.7 });
    yield r.w8(800);
    r.to({ orb: 0 });
  },
  // Not one finger's breadth. Then comes the cleaner.
  *mouse(r, d, w) {
    for (let i = 0; i < 2; i++) {
      yield* strains(r, w, r.base + 23, 700);
      r.squeeze = false;
      w.y = r.base + 19;
      slide(r, w, "bend", 0, 110, spring2);
      w.shake = 2;
      S.pat();
      r.to({ oL: 0.8, oR: 0.8, sy: 0.9 });
      sweat(r, i ? 1 : -1);
      yield r.w8(450);
    }
    grips(r, w, false);
    bored(r, { sy: 0.84 });
    r.fx("puff", { x: 60 + 16 * d, y: 92, vx: 30 * d, vy: -10, s: 0.6, grow: 0.4, life: 0.7 });
    yield r.w8(700);
    yield go(r, clamp(r.m.x - 50 * d, r.lo, r.hi), { v: 60, rate: 9 });
    const m = mouse(r, d > 0 ? r.U + 40 : -40, r.base, { d: -d, wears: (g) => g.path("M-8 -3Q-6 -13 4 -11Q10 -9 9 -5Q0 -8 -8 -3Z", "#e5405e", "#8e1a30", 1.3, 1) });
    r.to({ gx: 6 * d, oL: 1, oR: 1 });
    yield slide(r, m, "x", w.x + 4 * d, clamp(Math.abs(m.x - w.x) * 5, 900, 2200), glide);
    m.run = false;
    yield r.w8(400);
    // Hup.
    S.pat();
    slide(r, m, "ky", 1.2, 100).then(() => slide(r, m, "ky", 1, 200));
    yield slide(r, w, "y", r.base + 40, 220, spring2);
    startled(r, { gx: 6 * d });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      yield slide(r, w, "y", r.base + 62, 150);
      yield slide(r, w, "y", r.base + 40, 150);
    }
    m.d = d;
    m.run = true;
    w.move = (a) => {
      a.x = m.x;
      a.y = r.base + 40 + Math.abs(Math.sin(a.age * 12)) * 3;
    };
    yield slide(r, m, "x", d > 0 ? r.U + 120 : -120, 1500, inn);
    m.gone = w.gone = true;
    r.to({ oL: 1.4, oR: 1.4, gx: 4 * d });
    yield r.w8(500);
    bored(r, { gx: 0 });
    yield r.w8(900);
    // A push-up, then. Just one.
    r.to({ sy: 0.6 });
    yield r.w8(400);
    r.squeeze = true;
    yield* tremble(r, 5);
    r.to({ sy: 1 });
    r.squeeze = false;
    yield r.w8(300);
    glad(r);
    yield r.w8(500);
  },
  // There was nothing in it at all.
  *hollow(r, d, w) {
    r.squeeze = true;
    r.to({ sy: 0.78 });
    yield r.w8(500);
    grips(r, w, false);
    r.squeeze = false;
    // With all its might: straight through to the top.
    slide(r, w, "rot", 30 * d, 700);
    yield slide(r, w, "y", r.Hh - 40, 500, out);
    r.to({ sy: 1.2, oL: 1.6, oR: 1.6, gy: -8 });
    r.jump(220);
    S.pat();
    w.shake = 4;
    yield r.w8(250);
    // It comes down like what it is: two balloons and a stick.
    slide(r, w, "rot", -20 * d, 2600);
    const y0 = w.y,
      x0 = w.x;
    yield r.fn("path", 2600, (p) => {
      w.y = mix(y0, r.base + 19, p);
      w.x = x0 + Math.sin(p * 12) * 26;
      r.g.gx = clamp((w.x - r.m.x) / 8, -7, 7);
      r.g.gy = mix(-8, 4, p);
    }, lin);
    slide(r, w, "rot", 0, 160);
    r.to({ oL: 0.6, oR: 1.1, b: 4 * d });
    yield r.w8(700);
    yield* looksAround(r, 420);
    // Nobody has seen that. One corner is enough, then.
    const x1 = clamp(r.m.x + 52 * d, 40, r.U - 40);
    slide(r, w, "x", x1, 300);
    yield slide(r, w, "y", r.fl + 96, 380, spring2);
    r.to({ [d > 0 ? "rx" : "lx"]: 16 * d, [d > 0 ? "ry" : "ly"]: -50, b: -5 * d, sy: 1.1, oL: 0, oR: 0, c: -1, gx: 0 });
    for (let i = 0; i < 3; i++) {
      slide(r, w, "y", r.fl + (i % 2 ? 96 : 112), 260);
      r.fx("twinkle", off(r, w, rnd(-50, 50), 20, { vy: -10, s: 0.9, life: 0.6 }));
      yield r.w8(360);
    }
    // Then it makes a mistake: the corner is a pointed one.
    r.to({ [d > 0 ? "ry" : "ly"]: -58 });
    yield r.w8(150);
    S.crush();
    r.fx("boom", off(r, w, 0, 0, { vy: 0, s: 0.9, life: 0.2 }));
    bang(r, w, 12, ["#e5405e", "#3d64d8", "#ff9aa8"], { up: 0 });
    w.gone = true;
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0, sy: 1 });
    startled(r);
    yield r.w8(900);
    r.to({ gx: -6 * d, gy: -4, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 2; i++) {
      r.fx("note", { x: 60 - 24 * d, y: 78, vx: -26 * d, vy: -22, sway: 4, s: 0.8, life: 0.8 });
      yield r.w8(260);
    }
  },
};
CLIPS.strong = function* (r) {
  const d = yield* stage(r, 180),
    w = put(r, r.m.x + 190 * d, r.base + 19, [70, 30, 70, 40], drawBarbell, { bend: 0, rot: 0 });
  // It rolls in by itself.
  w.k = 0.2;
  slide(r, w, "k", 1, 400);
  r.to({ gx: 6 * d, oL: 1.2, oR: 1.2 });
  yield slide(r, w, "x", r.m.x, 900, out);
  S.pat();
  yield r.w8(200);
  // Warming up.
  r.to({ gx: 0 });
  for (const s of [1, -1, 1]) {
    r.to({ b: 15 * s, sy: 0.96 });
    yield r.w8(260);
  }
  r.to({ b: 0, sy: 1 });
  r.jump(120);
  // A little chalk.
  r.burst("dust", 6, () => ({ x: 60 + rnd(-36, 36), y: 104, vx: rnd(-50, 50), vy: -40, s: 1, life: 0.6 }));
  yield r.w8(400);
  cross(r, { gy: 5 });
  yield r.w8(450);
  grips(r, w, true);
  r.to({ sy: 0.82 });
  yield r.w8(350);
  yield* ends(r, "strong", d, w);
  r.squeeze = false;
  grips(r, w, false);
  if (!w.gone) w.leave(r);
  rest(r);
};

// ---- eyes that can do more than look ----

// Two beams from the eyes to a place that it looks at. on: how strong.
function beams(r, to, o = {}) {
  return put(r, r.m.x, r.fl, [260, 20, 260, 220], (g, a) => {
    if (a.on < 0.03) return;
    const [tx, ty] = a.to,
      q = Math.sin(a.age * 60) * 1.2;
    for (const s of [-14, 14]) {
      const x = s + r.v.gx,
        y = -28 * r.v.sy;
      g.path(`M${f1(x)} ${f1(y)}L${f1(tx - a.x)} ${f1(-(ty - a.y))}`, "", "#ff5f6f", (7 + q) * a.on, 0.75);
      g.path(`M${f1(x)} ${f1(y)}L${f1(tx - a.x)} ${f1(-(ty - a.y))}`, "", "#fff0c0", (2.6 + q * 0.3) * a.on, 1);
    }
    g.oval(tx - a.x, -(ty - a.y), (7 + q * 2) * a.on, (7 + q * 2) * a.on, "#ffe9a0", "#ff8f3c", 1.6, 0.9);
  }, Object.assign({ on: 0, to, tone: "#ff7a6a", high: 30, far: 200, move: (a) => { a.x = r.m.x; a.glow = a.on * 0.6; } }, o));
}
function drawCob(g, a) {
  solid(g, "M-9 -5C-13 -30 -7 -50 0 -51C7 -50 13 -30 9 -5Q0 0 -9 -5Z", "#d9a93f", 2.4, 0.9);
  // Grains in rows that bend with the cob.
  for (let y = 0; y < 9; y++)
    for (let i = -2; i <= 2; i++) {
      const v = -9 - y * 4.6,
        w = 9.4 * Math.sin(Math.min(1, (52 + v) / 26) * 1.571),
        x = i * w * 0.42;
      if (w > 2) g.oval(x, v + Math.abs(i) * 0.5, w * 0.19 * (1 - Math.abs(i) * 0.12) + 0.3, 2, a.hot > y / 9 ? "#f3b765" : i < 0 ? "#f3d37e" : "#e9c25e", "#a9782a", 0.5, 1);
    }
  g.path("M-3 -50Q-6 -55 -9 -54M0 -51Q0 -57 3 -58M2 -50Q6 -54 9 -52", "", "#b98a4a", 0.9, 0.9);
  solid(g, "M-3 0Q-19 -6 -17 -24Q-16 -31 -12 -35Q-10 -16 -1 -3Z", "#8fae6a", 2, 0.8);
  solid(g, "M3 0Q19 -6 17 -22Q16 -29 13 -32Q10 -15 1 -3Z", "#7d9d5c", 2, 0.8);
  g.path("M-13 -28Q-13 -12 -4 -3M14 -25Q13 -11 5 -3M-15 -20Q-13 -9 -5 -3", "", "#5b7a48", 0.8, 0.7);
}
function drawPop(g, a) {
  const n = a.n || 0;
  g.turn((n * 67) % 360, 0, -6);
  for (const [x, y, s] of [[-5, -4, 4.8], [4.6, -3.6, 5.2], [1.4, -10, 5.4], [-4, -9.4, 4], [5.6, -8.6, 3.4]]) knob(g, x, y, s, s * 0.92, n % 2 ? "#f4e8cc" : "#fbf4e2", 1.5, 0.6);
  g.path("M-3 -5Q0 -8 3 -5Q1 -3 -3 -5Z", "#d9a24a", "", 0, 0.9);
  g.path("M-6 -8Q-4 -10 -2 -8.6M3 -12Q5 -12 5.4 -10", "", "#c9b083", 0.8, 0.8);
}
ENDS.laser = {
  // Far too much butter would have been nice.
  *popcorn(r, d, ray) {
    const c = put(r, r.m.x + 130 * d, r.base, [20, 4, 20, 54], drawCob, { hot: 0 });
    yield grows(r, c, 300);
    r.to({ oL: 0.6, oR: 0.6, brow: 0.6, gx: 6 * d, gy: 2 });
    yield r.w8(500);
    ray.to = [c.x, r.base + 28];
    S.glide();
    slide(r, ray, "on", 1, 160);
    slide(r, c, "hot", 1, 1300, lin);
    for (let i = 0; i < 5; i++) {
      c.shake = 1 + i;
      yield r.w8(260);
    }
    slide(r, ray, "on", 0, 120);
    startled(r, { gx: 6 * d });
    const all = [];
    c.gone = true;
    S.crush();
    for (let i = 0; i < 26; i++) {
      const p = put(r, c.x + rnd(-6, 6), r.base + 24, [14, 4, 14, 20], drawPop, { n: i, g: 900, vx: rnd(-190, 110) * d, vy: rnd(260, 620), vr: rnd(-400, 400), bounce: 0.25, low: 0, k: rnd(0.7, 1.15) });
      all.push(p);
      if (i % 3 === 0) {
        S.pat();
        yield r.w8(90);
      }
    }
    yield r.w8(900);
    // One lies on its head. That is where one starts.
    glad(r);
    for (let i = 0; i < 6; i++) {
      const p = all.filter((q) => !q.gone).sort((a, b) => Math.abs(a.x - r.m.x) - Math.abs(b.x - r.m.x))[0];
      if (!p) break;
      const s = Math.sign(p.x - r.m.x) || 1;
      if (Math.abs(p.x - r.m.x) > 44) yield* dash(r, p.x - 30 * s, 200);
      r.to({ b: 14 * s, oL: 1, oR: 1 });
      yield r.w8(130);
      p.gone = true;
      r.to({ sy: 0.9, b: 4 * s, oL: 0, oR: 0, c: -1 });
      r.burst("crumb", 2, () => ({ x: 60 + rnd(-8, 8), y: 96, vx: rnd(-40, 40), vy: -30, g: 420, s: 0.9, life: 0.5 }));
      yield r.w8(150);
      r.to({ sy: 1.03 });
      yield r.w8(130);
    }
    r.to({ b: 0, sy: 0.92, bl: 0.6 });
    yield r.w8(700);
    for (const p of all) p.leave(r);
  },
  // Who puts a mirror there?
  *mirror(r, d, ray) {
    const c = put(r, r.m.x + 120 * d, r.base, [26, 4, 26, 84], (g) => {
      g.path("M-12 0L-6 -10H6L12 0Z", "#a9683a", "#4a2a14", 1.6, 1);
      g.oval(0, -46, 20, 34, "#cfe4ff", "#f0c04a", 4.4, 1);
      g.path("M-10 -58Q-6 -70 2 -72M-12 -44L4 -62", "", WH, 2.6, 0.9);
    });
    yield grows(r, c, 300);
    r.to({ oL: 0.6, oR: 0.6, brow: 0.6, gx: 6 * d, gy: -1 });
    yield r.w8(500);
    ray.to = [c.x - 10 * d, r.base + 46];
    slide(r, ray, "on", 1, 160);
    S.glide();
    // And back again. It is a very good mirror.
    const back = put(r, c.x, c.y, [190, 10, 190, 170], (g, a) => {
      if (a.on < 0.03) return;
      const q = Math.sin(a.age * 60),
        x0 = -10 * d,
        tx = mix(x0, a.to[0] - a.x, a.far),
        ty = mix(-46, -(a.to[1] - a.y), a.far);
      g.path(`M${x0} -46L${f1(tx)} ${f1(ty)}`, "", "#ff5f6f", 8 + q, 0.75 * a.on);
      g.path(`M${x0} -46L${f1(tx)} ${f1(ty)}`, "", "#fff0c0", 3, a.on);
      if (a.far > 0.95) g.oval(tx, ty, 7 + q, 7 + q, "#fff0c0", "#ff5f6f", 3, a.on);
    }, { on: 1, far: 0, to: [0, 0], pinned: true, move: (a) => { a.to = r.tip ? [r.tip[0], r.tip[1] - 6] : [r.m.x + 24, r.fl + 70]; } });
    yield slide(r, back, "far", 1, 140, lin);
    // It wonders for a moment what is so warm up there.
    r.to({ oL: 1.2, oR: 1.2, brow: 0, gy: -6, ear: 0.6 });
    for (let i = 0; i < 4; i++) {
      r.fx("steam", { x: 90, y: 30, vy: -34, sway: 4, s: 0.5 + i * 0.15, life: 0.8 });
      yield r.w8(210);
    }
    S.crush();
    r.squeeze = true;
    r.kick({ ear: 20, sy: -4 });
    slide(r, ray, "on", 0, 80);
    back.gone = true;
    r.tw("soot", 0.45, 150);
    r.burst("spark", 6, () => ({ x: 84, y: 46, vx: rnd(-120, 120), vy: rnd(-160, -20), s: 1.1, life: 0.4 }));
    yield r.w8(500);
    r.squeeze = false;
    r.to({ oL: 1.4, oR: 1.4, gx: 5, gy: -6, ear: 0.6 });
    for (let i = 0; i < 4; i++) {
      r.fx("steam", { x: 88, y: 34, vy: -40, sway: 5, s: 1, life: 1 });
      yield r.w8(200);
    }
    // Blow. Blow.
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 1.06, gy: -6 });
      yield r.w8(160);
      r.to({ sy: 0.94 });
      r.fx("gust", { x: 66, y: 76, vx: 30, vy: -110, rot: -80, s: 0.6, life: 0.35 });
      yield r.w8(200);
    }
    r.tw("soot", 0, 500);
    // The mirror, meanwhile, looks very good.
    r.to({ gx: 6 * d, gy: 0, sy: 1, oL: 0.8, oR: 0.8 });
    yield* dash(r, c.x - 60 * d, 130);
    r.to({ b: -4 * d, sy: 1.08, oL: 0.4, oR: 0.9, gx: 6 * d });
    r.fx("twinkle", off(r, c, 0, 60, { vy: 0, s: 1.2, life: 0.6 }));
    yield r.w8(1000);
    c.leave(r);
  },
  // Somebody is in the ice.
  *thaws(r, d, ray) {
    const c = beast(r, edgeOf(r, d), r.base, [46, 10, 46, 76], drawPenguin, { flees: 230, ice: 1, cold: false, flap: 0, joy: false, d: -d, stride: 20 });
    // It comes sliding along by itself.
    r.to({ gx: 7 * d });
    yield slide(r, c, "x", r.m.x + 130 * d, 1300, out);
    open(r, { gx: 6 * d });
    yield r.w8(700);
    startled(r, { gx: 6 * d });
    yield r.w8(400);
    // Gently. On the lowest setting.
    r.to({ oL: 0.8, oR: 0.8, brow: 0, gy: 1 });
    ray.to = [c.x - 14 * d, r.base + 40];
    yield slide(r, ray, "on", 0.5, 300);
    slide(r, c, "ice", 0, 2300, lin);
    for (let i = 0; i < 8; i++) {
      ray.to = [c.x - 14 * d, r.base + 46 - i * 4];
      r.fx("steam", off(r, c, rnd(-20, 20), 60 - i * 5, { vy: -34, sway: 5, s: 1, life: 1 }));
      r.fx("drop", off(r, c, rnd(-26, 26), 14, { vy: 10, g: 400, s: 0.9, life: 0.4 }));
      yield r.w8(290);
    }
    yield slide(r, ray, "on", 0, 150);
    c.cold = true;
    r.burst("drop", 6, () => off(r, c, 0, 30, { vx: rnd(-120, 120), vy: rnd(-200, -60), g: 520, s: 0.9, life: 0.6 }));
    yield r.w8(800);
    // Brr. Nobody has thought of that.
    open(r);
    yield* dash(r, c.x - 50 * d, 110);
    r.to({ b: 15 * d, oL: 0, oR: 0, c: 0.6, bl: 0.5, ga: 0 });
    slide(r, c, "x", c.x - 8 * d, 300);
    for (let i = 0; i < 3; i++) {
      r.kick({ b: 30 * d });
      yield r.w8(330);
    }
    c.cold = false;
    c.joy = true;
    r.burst("heart", 3, (i) => off(r, c, -14 + i * 14, 52, { vy: -30, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
    for (let i = 0; i < 4; i++) {
      slide(r, c, "flap", i % 2 ? 0 : 1, 120);
      yield r.w8(150);
    }
    r.to({ b: 0, bl: 0 });
    glad(r);
    c.d = d;
    yield slide(r, c, "x", c.x + 190 * d, 2300);
    c.leave(r);
  },
};
CLIPS.laser = function* (r) {
  const d = yield* stage(r, 250),
    ray = beams(r, [r.m.x + 130 * d, r.base + 20]);
  // Something is in its eye.
  r.to({ gx: 0 });
  for (let i = 0; i < 3; i++) {
    r.blink();
    r.kick({ b: i % 2 ? 40 : -40 });
    yield r.w8(230);
  }
  // A try, at the floor.
  r.to({ gx: 6 * d, gy: 5, oL: 0.7, oR: 0.7, brow: 0.7 });
  yield r.w8(400);
  ray.to = [r.m.x + 84 * d, r.base];
  yield slide(r, ray, "on", 0.8, 100);
  S.glide();
  r.burst("spark", 3, () => ({ x: 60 + 84 * d, y: 106, vx: rnd(-90, 90), vy: rnd(-140, -40), s: 1, life: 0.35 }));
  yield r.w8(250);
  yield slide(r, ray, "on", 0, 90);
  startled(r, { gx: 0, gy: 0 });
  r.fx("steam", { x: 60 + 84 * d, y: 104, vy: -34, sway: 4, s: 1, life: 1 });
  yield r.w8(600);
  glad(r);
  r.jump(200);
  yield r.w8(500);
  yield* ends(r, "laser", d, ray);
  ray.gone = true;
  rest(r);
};

// ---- the cat in the tree ----

function drawTree(g, a) {
  const q = Math.sin(a.age * 1.3) * 1.5 + a.sway,
    rust = (i, k = 1) => q * k * 1.4 + Math.sin(a.age * 1.9 + i * 1.7) * 0.9;
  // Roots, a trunk that forks, and the branch on which the cat sits.
  solid(g, `M-22 1Q-12 -3 -9 -14Q-6 -34 -9 -62Q-9 -72 -20 ${-80}L${f1(-57 + q)} -90.4Q${f1(-60 + q)} -88 ${f1(-57 + q)} -86L-19 -74Q-10 -72 -7 -78L${f1(-13 + q)} -112L${f1(-7 + q)} -114L0 -88L${f1(12 + q)} -118L${f1(18 + q)} -115L8 -82Q6 -62 8 -40Q9 -14 13 -7Q17 -1 26 1Q12 0 6 -3Q0 1 -5 -3Q-12 0 -22 1Z`, "#86654a", 4, 1);
  g.path(`M-5 -6Q-1 -30 -4 -60M1 -8Q4 -34 2 -66M6 -10Q7 -26 5 -44M-6 -70Q-4 -76 -5 -84M${f1(-24 + q * 0.4)} -79L${f1(-46 + q)} -86`, "", "#5b4230", 1.1, 0.6);
  knob(g, 0, -47, 2.6, 4, "#5b4230", 0.8, 0.4);
  // Three layers of leaves: dark at the back, light where the sun is.
  const heap = (list, col, deep) => {
    list.forEach(([x, y, s], i) => {
      const u = x + rust(i),
        n = 7;
      let d = "";
      for (let k = 0; k <= n; k++) {
        const w = (k / n) * 6.283,
          w2 = ((k + 0.5) / n) * 6.283,
          j = 1 + 0.09 * Math.sin(k * 5 + i);
        d += (k ? "" : `M${f1(u + Math.cos(w) * s * 0.92)} ${f1(y + Math.sin(w) * s * 0.8)}`) + (k < n ? `Q${f1(u + Math.cos(w2) * s * 1.2 * j)} ${f1(y + Math.sin(w2) * s * 1.05 * j)} ${f1(u + Math.cos(((k + 1) / n) * 6.283) * s * 0.92)} ${f1(y + Math.sin(((k + 1) / n) * 6.283) * s * 0.8)}` : "");
      }
      g.piece(d + "Z");
    });
    g.body(col, deep, 1, "", 1);
  };
  heap([[-20, -126, 17], [32, -124, 18], [10, -118, 16], [-10, -150, 18], [34, -148, 16]], "#4f7548", 4);
  heap([[-14, -136, 17], [22, -132, 19], [12, -156, 20], [36, -138, 14]], "#6b9158", 4);
  heap([[-12, -143, 11], [6, -160, 13], [24, -143, 11]], "#8aae6b", 2.6);
  let d = "";
  for (let i = 0; i < 26; i++) {
    const x = -26 + ((i * 29) % 70) + rust(i) * 1.1,
      y = -160 + ((i * 17) % 46) + ((i * 29) % 70 > 50 ? 8 : 0);
    d += `M${f1(x)} ${f1(y)}Q${f1(x + 2)} ${f1(y - 2)} ${f1(x + 4)} ${f1(y)}`;
  }
  g.path(d, "", "#3f6140", 1, 0.5);
  for (const [x, y, w] of [[-57, -92, 1], [-50, -91, -1], [-61, -88, 1]]) solid(g, `M${f1(x + q)} ${y}Q${f1(x + q - 6)} ${y - 7 * w - 2} ${f1(x + q - 9)} ${y - 5}Q${f1(x + q - 6)} ${y + 2} ${f1(x + q)} ${y}Z`, "#7da564", 1, 0.6);
}
// Up the trunk, the way cats do it: a leap against the bark, claws in, and then pull by pull, with its belly to the tree. s: on which
// side of the trunk, 1 is to the right. From up there it steps over to the branch.
const BARK = 9; // half of the trunk
const BRANCH = [[-19, 80], [-46, 87.6]]; // where that begins, and where one can sit
function* climbsTree(r, c, t, d, s) {
  c.d = -s;
  c.sees = [t.x, r.base + 110];
  yield slide(r, c, "x", t.x + 40 * s, Math.max(160, (Math.abs(c.x - t.x - 40 * s) / 330) * 1000), glide);
  // It measures the height.
  c.sqV = -2;
  yield r.w8(230);
  const x0 = c.x,
    y0 = c.y;
  yield r.fn("cat", 270, (p) => {
    c.x = mix(x0, t.x + BARK * s, p);
    c.y = mix(y0, r.base + 32, out(p));
    c.rot = 90 * s * ease(p);
    c.tiltHead = 48 * ease(p); // it looks where it is going, and not into the bark
  }, lin);
  const bark = (n) => r.burst("crumb", n, () => ({ x: 60 + t.x - r.m.x + BARK * s, y: 110 - c.y - r.oy() - rnd(-16, 18), vx: rnd(10, 50) * s, vy: rnd(-30, 10), g: 420, s: rnd(0.6, 1), life: 0.7 }));
  bark(3);
  S.step(0);
  slide(r, t, "sway", -1.4 * s, 90).then(() => slide(r, t, "sway", 0, 400));
  for (let i = 0; i < 5; i++) {
    // The front paws reach up, and the hind legs push. Then it hangs there for a moment and slips a little.
    yield slide(r, c, "y", c.y + 9.2, 170, ease);
    S.step(i % 2);
    if (i % 2) bark(2);
    yield slide(r, c, "y", c.y - 1.2, 70);
  }
  const x1 = c.x,
    y1 = c.y,
    [bx, by] = BRANCH[0];
  yield r.fn("cat", 520, (p) => {
    const q = ease(p);
    c.x = mix(x1, t.x + bx * d, q);
    c.y = mix(y1, r.base + by, out(p)) + Math.sin(p * Math.PI) * 5;
    c.rot = 90 * s * (1 - ease(clamp(p * 1.25, 0, 1)));
    c.tiltHead = 48 * (1 - q);
  }, lin);
  c.rot = c.tiltHead = 0;
  c.sees = null;
  c.d = -d;
  // Along the branch, one paw in front of the other.
  slide(r, c, "y", r.base + BRANCH[1][1], 620, lin);
  yield slide(r, c, "x", t.x + BRANCH[1][0] * d, 620, lin);
  slide(r, t, "sway", 1.6, 160).then(() => slide(r, t, "sway", 0, 500));
}
// And down again, tail first.
function* climbsDown(r, c, t, d, s) {
  c.d = -s;
  const x0 = c.x,
    y0 = c.y;
  yield r.fn("cat", 620, (p) => {
    c.x = mix(x0, t.x + BARK * s, ease(p));
    c.y = mix(y0, r.base + 66, p);
    c.rot = 90 * s * ease(clamp(p * 1.6 - 0.6, 0, 1));
    c.tiltHead = 30 * ease(p);
  }, lin);
  for (let i = 0; i < 4; i++) {
    yield slide(r, c, "y", c.y - 8.6, 190);
    S.step(i % 2);
    yield r.w8(60);
  }
  const x1 = c.x,
    y1 = c.y;
  yield r.fn("cat", 300, (p) => {
    c.x = mix(x1, t.x + 42 * s, p);
    c.y = mix(y1, r.base, inn(p));
    c.rot = 90 * s * (1 - ease(p));
    c.tiltHead = 30 * (1 - p);
  }, lin);
  c.rot = c.tiltHead = 0;
}
function* meows(r, c, n = 1) {
  for (let i = 0; i < n; i++) {
    slide(r, c, "mew", 1, 90).then(() => slide(r, c, "mew", 0, 260));
    c.hyV = 0;
    slide(r, c, "tiltHead", -9, 110).then(() => slide(r, c, "tiltHead", 0, 260));
    r.fx("bang", off(r, c, 14 * c.d, 56, { vy: -14, s: 0.8, life: 0.6 }));
    yield r.w8(420);
  }
}
// One jump, with the cape behind it.
function* bounds(r, x, y, ms, high = 30) {
  r.to({ sy: 0.74 });
  yield r.w8(170);
  r.to({ sy: 1.08 });
  r.ground(null);
  const x0 = r.m.x,
    y0 = r.m.y,
    s = Math.sign(x - x0) || 1;
  yield r.fn("path", Math.min(ms, 480), (p) => {
    r.m.x = mix(x0, x, p);
    r.m.y = mix(y0, y, p) + 4 * high * p * (1 - p);
    r.hat.x += (-24 * s - r.hat.x) * 0.2;
  }, lin);
  r.kick({ sy: -3 });
  S.pat();
}
ENDS.rescue = {
  // Saved! Once more?
  *again(r, d, t, c) {
    for (let i = 0; i < 2; i++) {
      yield* bounds(r, c.x - 34 * d, c.y - r.fl - 20, i ? 420 : 700);
      r.to({ b: 10 * d, oL: 0, oR: 0, c: -1 });
      yield r.w8(250);
      c.x = r.m.x + 20 * d;
      c.move = (a) => {
        a.x = r.m.x + 24 * d;
        a.y = r.fl + r.m.y + 34;
      };
      yield* bounds(r, t.x - 130 * d, 0, i ? 420 : 800, 10);
      r.m.y = 0;
      r.kick({ sy: -3 });
      c.move = null;
      yield slide(r, c, "y", r.base, 160);
      r.to({ b: 0 });
      glad(r, { sy: 1.1 });
      yield r.w8(i ? 400 : 700);
      // It has seen a bird.
      c.d = d;
      open(r, { gx: 5 * d, sy: 1 });
      yield* climbsTree(r, c, t, d, -d);
      startled(r, { gx: 6 * d, gy: -6 });
      yield r.w8(600);
      yield* meows(r, c);
    }
    bored(r, { gx: 6 * d, gy: -5 });
    yield r.w8(700);
    // It stays up there. They both look at the view.
    yield* bounds(r, t.x - 84 * d, 100, 700);
    r.to({ sy: 0.86, gx: -6 * d, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(1300);
    c.joy = true;
    r.to({ oL: 0, oR: 0, c: -1, b: 6 * d });
    r.fx("heart", off(r, c, -10 * d, 56, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(1100);
    r.to({ b: 0, sy: 1 });
    yield* bounds(r, t.x - 140 * d, 0, 600, 10);
  },
  // It did not want to come down. It wanted a cushion.
  *cushion(r, d, t, c) {
    yield* dash(r, c.x, 200);
    r.to({ gx: 0, gy: -7, sy: 0.9, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    // Jump! It holds out everything it has.
    r.to({ lx: -14, rx: 14, ly: -16, ry: -16, sy: 0.82 });
    yield* meows(r, c);
    c.ky = 0.8;
    yield r.w8(400);
    c.ky = 1;
    yield arc(r, c, r.m.x + 2, r.fl + 82, 26, 420);
    r.kick({ sy: -9 });
    S.pat();
    r.hat.y = 8;
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0, sy: 0.9 });
    c.move = (a) => {
      a.x = r.m.x + 2;
      a.y = r.fl + r.m.y - r.y + 74 * r.v.sy + 4;
    };
    glad(r, { sy: 0.94 });
    yield r.w8(700);
    // Round and round. And down.
    for (let i = 0; i < 4; i++) {
      c.d *= -1;
      r.kick({ b: 30 * c.d });
      yield r.w8(230);
    }
    c.joy = true;
    yield slide(r, c, "ky", 0.72, 400);
    open(r, { gy: -6 });
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      r.fx("zl", off(r, c, 18, 40, { vy: -18, sway: 4, s: 0.7, life: 1.4 }));
      yield r.w8(600);
    }
    // Well then. Carefully, home with it.
    bored(r, { sy: 0.88, gy: 0 });
    yield go(r, clamp(r.m.x - 110 * d, r.lo, r.hi), { v: 36, rate: 5, lean: 2 });
    yield r.w8(500);
    r.squeeze = true;
    r.to({ sy: 1.08 });
    yield r.w8(260);
    r.squeeze = false;
    r.to({ sy: 0.86 });
    r.burst("drop", 3, () => ({ x: 60, y: 90, vx: rnd(-60, 60), vy: -40, g: 400, s: 0.6, life: 0.4 }));
    c.joy = false;
    c.ky = 1;
    c.move = null;
    c.d = -d;
    yield arc(r, c, r.m.x - 74 * d, r.base, 40, 420);
    startled(r, { gx: -6 * d, sy: 1 });
    yield r.w8(300);
    c.goesOff(-d);
    yield r.w8(700);
  },
  // Now there are two of them up there.
  *stuck(r, d, t, c) {
    yield* bounds(r, t.x - 86 * d, 100, 800);
    r.to({ gx: 6 * d, oL: 0, oR: 0, c: -1 });
    yield r.w8(500);
    c.d = -d;
    open(r, { gx: 0 });
    yield r.w8(300);
    // Do not look down.
    r.to({ gy: 7, oL: 1.2, oR: 1.2 });
    yield r.w8(600);
    startled(r, { gy: 3 });
    r.squeeze = true;
    t.shake = 2;
    slide(r, t, "sway", 4, 200).then(() => slide(r, t, "sway", -3, 300)).then(() => slide(r, t, "sway", 0, 300));
    yield* tremble(r, 8);
    r.squeeze = false;
    r.to({ oL: 1.5, oR: 1.5, gx: 7 * d, gy: 0 });
    yield r.w8(400);
    // The cat looks at it for a while. Then it shows how it is done.
    yield* meows(r, c);
    yield* climbsDown(r, c, t, d, -d);
    c.d = -d;
    r.to({ gx: -2 * d, gy: 7 });
    yield r.w8(700);
    yield* meows(r, c, 2);
    // One corner after the other.
    r.to({ sy: 1.2, ly: 14, ry: 14, oL: 0.6, oR: 0.6 });
    yield r.w8(500);
    r.to({ ly: 0, ry: 0, sy: 1, oL: 1.7, oR: 1.7 });
    r.kick({ t: -160 * d });
    const y0 = r.m.y,
      x0 = r.m.x;
    yield r.fn("path", 420, (p) => {
      r.m.y = y0 * (1 - p * p);
      r.m.x = mix(x0, t.x - 118 * d, p);
      r.m.spin = -160 * d * p;
    }, lin);
    r.m.y = 0;
    S.crush();
    dust(r, 6);
    r.kick({ sy: -6 });
    yield r.w8(700);
    c.d = -d;
    yield slide(r, c, "x", r.m.x + 50 * d, 500);
    r.tw("spin", 0, 300);
    yield r.w8(300);
    // It is patted, for being brave.
    for (let i = 0; i < 3; i++) {
      slide(r, c, "rot", -14 * d, 110).then(() => slide(r, c, "rot", 0, 110));
      r.kick({ sy: -2 });
      yield r.w8(300);
    }
    c.joy = true;
    glad(r, { bl: 0.6, b: 5 * d });
    r.fx("heart", off(r, c, 0, 56, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(1000);
    r.to({ bl: 0, b: 0 });
  },
};
CLIPS.rescue = function* (r) {
  const d = yield* stage(r, 260),
    t = put(r, r.m.x + 170 * d, r.base, [84, 4, 84, 190], drawTree, { d, sway: 0, back: true });
  yield grows(r, t, 500);
  // Up it goes, because it can. Down is another matter.
  const c = cat(r, edgeOf(r, d), r.base, { d: -d, k: 0.8, mew: 0, tiltHead: 0 });
  yield* climbsTree(r, c, t, d, d);
  yield r.w8(350);
  yield* meows(r, c, 2);
  startled(r, { gx: 7 * d, gy: -6 });
  yield r.w8(500);
  // This is a case for somebody.
  cross(r, { gx: 4 * d, gy: -3, sy: 1.1 });
  for (let i = 0; i < 6; i++) {
    r.hat.vx = -190 * d;
    yield r.w8(80);
  }
  r.to({ sy: 0.7 });
  yield r.w8(260);
  r.to({ sy: 1, brow: 0.3 });
  yield* ends(r, "rescue", d, t, c);
  r.m.y = 0;
  if (!c.gone) c.leave(r);
  t.leave(r);
  rest(r);
};
