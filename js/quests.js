// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab only does as a wizard, a pirate, an astronaut, a hero, a cook, a detective, or a ninja.

// ---- the wizard ----

// Behind the smoke it draws itself together, and what comes out is something else.
function* becomes(r, change) {
  poof(r, 12);
  r.m.qv = 92;
  r.tw("qx", 0.14, 140, inn);
  yield r.tw("qy", 0.14, 140, inn);
  change();
  r.tw("qx", 1, 320, spring2);
  r.tw("qy", 1, 320, spring2);
}
const SPELLS = {
  // It wanted to be a prince.
  *frog(r) {
    yield* becomes(r, () => {
      r.m.fold = FORM.frog.ops.length;
      r.setForm("frog");
      dressed.k = 0;
    });
    r.kick({ sy: 5 });
    r.to({ oL: 1.7, oR: 1.7, ear: 0, ex: 0, ey: 0 });
    yield r.w8(700);
    for (const s of [-6, 6, 0]) {
      r.to({ gx: s, gy: 5 });
      yield r.w8(330);
    }
    r.to({ gy: 0 });
    yield* croak(r, 1);
    r.to({ oL: 1.8, oR: 1.8 });
    yield r.w8(450);
    yield* croak(r, 2);
    const d = freeSide(r);
    yield* frogJump(r, clamp(r.m.x + 90 * d, r.lo, r.hi));
    yield* frogJump(r, clamp(r.m.x - 60 * d, r.lo, r.hi), { quick: true });
    yield r.w8(300);
    r.to({ oL: 0.5, oR: 0.5 });
    yield r.w8(700);
    yield* becomes(r, () => {
      r.setForm("");
      for (const k of ["pa", "pb", "pc"]) r.m[k] = 0;
    });
    r.kick({ sy: 5, ear: 12 });
    r.to(pose({ oL: 1.4, oR: 1.4 }));
    yield r.w8(500);
    // Something has stayed.
    r.fx("note", { x: 92, y: 60, vx: 14, vy: -26, sway: 5, s: 0.9, life: 1.1 });
    r.kick({ sy: -2.5 });
    r.to({ oL: 1.8, oR: 1.8 });
    yield r.w8(800);
  },
  // Very, very small.
  *tiny(r) {
    poof(r, 10);
    r.m.qv = 110;
    r.tw("qx", 0.34, 130, out);
    yield r.tw("qy", 0.34, 130, out);
    r.to({ oL: 1.6, oR: 1.6, gy: -7 });
    yield r.w8(800);
    r.to({ gy: 0, oL: 1.3, oR: 1.3 });
    const d = freeSide(r);
    for (const s of [d, -d, d]) {
      r.hurry = true;
      yield go(r, clamp(r.m.x + 70 * s, r.lo, r.hi), { v: 150, rate: 34, lean: 8 });
    }
    r.hurry = false;
    r.to({ gy: -7, sy: 1.15 });
    for (let i = 0; i < 3; i++) {
      r.jump(150);
      yield r.w8(300);
    }
    yield* tremble(r, 6);
    // Back, and a little more than that.
    poof(r, 10);
    r.tw("qx", 1.45, 170, out);
    yield r.tw("qy", 1.5, 170, out);
    r.to({ sy: 1, gy: 6, oL: 1.5, oR: 1.5 });
    S.crush();
    yield r.w8(900);
    r.tw("qx", 1, 420, spring2);
    yield r.tw("qy", 1, 420, spring2);
  },
  // Rain. Only for one.
  *cloud(r) {
    const c = enter(r, new SmallCloud(r));
    poof(r, 5, 0.6);
    yield slide(r, c, "k", 1, 400, spring2);
    r.to({ gy: -8, oL: 1.3, oR: 1.3, ear: 0.6 });
    yield r.w8(800);
    c.rain = 1;
    r.to({ oL: 0.4, oR: 0.4, gy: 0, sy: 0.9, ear: -0.6, brow: -0.5 });
    yield r.w8(1400);
    const d = freeSide(r);
    r.to({ oL: 1, oR: 1 });
    // It comes along.
    yield go(r, clamp(r.m.x + 120 * d, r.lo, r.hi), { v: 130, rate: 16, lean: 9 });
    yield r.w8(500);
    r.hurry = true;
    yield go(r, clamp(r.m.x - 170 * d, r.lo, r.hi), { v: 250, rate: 26, lean: 13 });
    r.hurry = false;
    yield r.w8(700);
    r.to({ brow: 0.9, gy: -7, oL: 0.7, oR: 0.7 });
    yield r.w8(500);
    // Enough. Shoo.
    for (let i = 0; i < 3; i++) {
      r.tw("ma", i % 2 ? -30 : 30, 100);
      r.kick({ ear: 8 });
      yield r.w8(150);
    }
    c.rain = 0;
    c.leave();
    yield r.w8(400);
    for (let i = 0; i < 5; i++) {
      r.kick({ b: i % 2 ? 110 : -110 });
      r.burst("drop", 4, () => ({ x: rnd(26, 94), y: rnd(40, 100), vx: rnd(-160, 160), vy: rnd(-140, -20), g: 620, s: rnd(0.5, 0.9), life: 0.6 }));
      yield r.w8(80);
    }
    r.to({ brow: 0, sy: 1, ear: 0.4 });
  },
};
class SmallCloud extends Actor {
  constructor(r) {
    super(r.m.x, r.fl + 178);
    this.calm = true;
    this.k = 0;
    this.rain = 0;
    this.drops = [];
  }
  size() {
    return [54, 190, 54, 40];
  }
  step(dt, r) {
    this.x += (r.m.x - this.x) * Math.min(1, dt * 5);
    if (this.rain && Math.random() < dt * 60) this.drops.push({ x: rnd(-28, 28), y: 8 });
    for (const p of this.drops) p.y += 420 * dt;
    this.drops = this.drops.filter((p) => p.y < 100 + Math.abs(p.x) * 0.2);
  }
  paint(g) {
    let d = "";
    for (const p of this.drops) d += `M${f1(p.x)} ${f1(p.y)}L${f1(p.x - 0.8)} ${f1(p.y + 9)}`;
    if (d) g.path(d, "", "#8fb9d9", 1.5, 0.85);
    g.size(this.k, this.k);
    const b = (i) => Math.sin(this.age * 1.3 + i * 1.9) * 1.2,
      heap = (list, c, deep) => {
        list.forEach(([x, y, s], i) => g.lump(x + b(i) * 0.6, y + b(i + 3) * 0.5, s + b(i + 1) * 0.4, s * 0.86));
        g.body(c, deep, 0.9, "", 1);
      };
    // Heavy and dark below, still light on top.
    heap([[-22, -8, 12], [-4, -15, 14], [14, -12, 13], [28, -4, 11]], "#a7adb8", 4);
    heap([[-32, 0, 9], [-18, 2, 11], [-2, 1, 12], [15, 3, 11], [31, 3, 8.6]], "#858c9a", 4);
    g.path("M-12 -1L-5 1.4M13 -1L6 1.4", "", INK, 2, 1);
    for (const s of [-1, 1]) g.oval(0.5 + 8 * s, 4, 1.7, 2.2, INK, "", 0, 1);
  }
}
CLIPS.spell = function* (r) {
  r.m.ma = 0;
  r.m.lit = 0;
  r.to({ ear: 1, oL: 0.8, oR: 0.8 });
  r.setProp("wand");
  yield r.w8(450);
  r.to({ gy: -4, b: -5 });
  // Round and round in the air.
  r.tw("lit", 0.8, 700);
  yield r.fn("ma", 1700, (p) => {
    const a = p * 17;
    r.m.ma = Math.sin(a) * 34;
    r.g.ex = 6 + Math.cos(a) * 9;
    r.g.ey = -6 + Math.sin(a) * 7;
    r.g.b = Math.sin(a) * 5;
    if (Math.random() < 0.28) r.fx("twinkle", { x: 98 + Math.sin(a) * 26, y: -8 + rnd(-10, 10), vx: rnd(-20, 20), vy: rnd(-10, 40), s: rnd(0.5, 1), life: 0.7 });
  }, lin);
  // And now the word.
  r.to({ oL: 0.5, oR: 0.5, brow: 0.8, ex: 10, ey: -12, b: -9, sy: 1.1 });
  r.tw("lit", 1.2, 260);
  yield r.w8(420);
  r.to({ b: 11, sy: 0.92, ex: 4, ey: 4, brow: 0 }, 1.7);
  r.tw("ma", 60, 110);
  S.glide();
  yield r.w8(160);
  // A pause in which nothing happens.
  r.tw("lit", 0.1, 200);
  yield r.w8(700);
  r.to({ oL: 1.1, oR: 0.8, gx: 6, gy: -3, b: 0, sy: 1 });
  yield r.tw("ma", 0, 200);
  for (let i = 0; i < 3; i++) {
    r.tw("ma", i % 2 ? -16 : 16, 70);
    yield r.w8(90);
  }
  yield r.w8(300);
  r.tw("lit", 1.4, 90);
  const how = (r.lastSpell = pick(Object.keys(SPELLS).filter((n) => n !== r.lastSpell)));
  if (how !== "cloud") {
    r.to({ pr: 0 });
    r.setProp("");
  }
  yield* SPELLS[how](r);
  r.to({ pr: 0, ex: 0, ey: 0, gx: 0, gy: 0 });
  yield r.w8(250);
  if (r.prop) r.setProp("");
  if (Math.random() < 0.5) {
    // As intended.
    r.to({ oL: 0, oR: 0, c: -1, b: -7, ear: 1 });
    yield r.w8(700);
  }
  rest(r);
};

// ---- the pirate ----

PROP.map = {
  at: "fix",
  o: [60, 110],
  p(g) {
    g.path("M24 92Q42 86 60 92Q78 98 96 92V113Q78 119 60 113Q42 107 24 113Z", "#f0dcae", "#a9782a", 1.8, 1);
    g.path("M30 108L38 101M43 103L50 99M55 103L62 100M67 98L73 101", "", "#a9744a", 2, 1);
    g.path("M78 98L86 106M86 98L78 106", "", "#e5405e", 3, 1);
  },
};
THINGS.map = { c: [60, 102], low: 8, ends: { soar: 3, flap: 1, bounce: 1 } };
COLORS.map = ["#f0dcae", "#a9782a"];
class Spot extends Actor {
  constructor(r, x) {
    super(x, r.base);
    this.k = 0;
    this.calm = true;
    this.back = true;
  }
  size() {
    return [24, 8, 24, 24];
  }
  paint(g) {
    g.size(this.k, this.k * 0.5);
    g.path("M-13 -14L13 6M13 -14L-13 6", "", "#9c2236", 9, 1);
    g.path("M-13 -14L13 6M13 -14L-13 6", "", "#e5405e", 6, 1);
  }
}
class Chest extends Actor {
  constructor(r, x) {
    super(x, r.base);
    this.calm = true;
    this.k = 0; // how far out of the ground
    this.open = 0;
    this.lit = 0;
    this.kind = "";
    this.shake = 0;
    this.up = 0; // what looks out of it
    this.snap = 0;
  }
  size() {
    return [110, 10, 110, 150];
  }
  light(r) {
    return [60 + this.x - r.m.x, 80, this.lit * 0.8, "#ffd23d", 170];
  }
  step(dt) {
    this.shake *= Math.exp(-dt * 6);
    if (!this.leaving) return;
    this.k -= dt * 3;
    this.lit = Math.max(0, this.lit - dt * 4);
    if (this.k <= 0) this.gone = true;
  }
  leave() {
    this.leaving = true;
  }
  paint(g) {
    g.clip("M-130 -300H130V1H-130Z");
    g.move(Math.sin(this.age * 60) * this.shake, (1 - this.k) * (52 + 34 * this.open));
    if (this.lit > 0.02) g.glow("M-20 -26L-64 -120H64L20 -26Z", 0, -22, 108, "#ffd98a", 0.75 * this.lit);
    const strap = "#8a7a56";
    g.path("M-28 -24H28V-32H-28Z", "#2b1d15", "", 0, 1);
    if (this.open > 0.02) {
      // What is in there comes up into the light with the lid.
      const low = 16 * (1 - clamp(this.open * 1.4, 0, 1));
      g.save();
      g.clip("M-30 -90H30V-26H-30Z");
      g.move(0, low);
      if (this.kind === "gold") {
        // Coins, a string of pearls, a cup.
        for (let i = 0; i < 26; i++) {
          const x = -23 + ((i * 17) % 47),
            y = -26 - Math.max(0, 9 - Math.abs(x) * 0.36) * (((i * 7) % 10) / 10) - (i > 13 ? 3 : 0);
          knob(g, x, y, 3.8, 1.9, i % 3 ? "#dcae4d" : "#c4923a", 0.6, 0.5);
        }
        solid(g, "M6 -38H16Q16 -30 11 -30Q6 -30 6 -38Z", "#e3bb62", 1.4, 0.7);
        let p = "";
        for (let i = 0; i < 8; i++) g.oval(-18 + i * 2.6, -33 + Math.sin(i * 0.8) * 3, 1.4, 1.4, "#f7f1e6", "#a89a86", 0.4, 1);
        for (let i = 0; i < 3; i++) {
          const q = (this.age * 0.7 + i / 3) % 1,
            x = [-12, 4, 17][i],
            s = 3.4 * Math.sin(q * Math.PI);
          p += `M${f1(x - s)} -37H${f1(x + s)}M${x} ${f1(-37 - s)}V${f1(-37 + s)}`;
        }
        g.path(p, "", "#fffbe6", 1, 1);
      }
      if (this.kind === "crab" && this.up > 0.02) {
        g.save();
        g.move(0, -24 - this.up * 18);
        g.size(0.62, 0.62);
        g.move(-60, -110);
        const s = { a: this.snap, b: 1 - this.snap, c: this.age * 6, d: 1 },
          col = SHEETS[0];
        for (const f of folded(FORM.crab, 9, s)) g.path(f.d, f.fill ? (f.fill === WH ? col[2] : f.fill === FO ? col[1] : col[0]) : "", f.fill ? col[1] : f.stroke, f.w || 1.6, 1);
        const [x1, y1, x2, y2, k] = FORM.crab.eyes(s);
        for (const ex of [x1, x2]) g.oval(ex, y1, 5.2 * k, 8 * k, INK, "", 0, 1);
        g.restore();
      }
      g.restore();
    }
    // Staves, iron bands with rivets, and a handle at the side.
    solid(g, "M-30 -26H30L28 0H-28Z", "#8f633f", 3.4, 1);
    g.path("M-29.4 -17.6H29.4M-28.8 -9H28.8", "", "#4a3022", 1, 0.8);
    g.path("M-14 -22Q-4 -23.4 4 -21.6M8 -13.4Q16 -12 24 -13.4M-25 -4.6Q-14 -6 -4 -4.4M-8 -13.6L-2 -13", "", "#5f4029", 0.8, 0.6);
    for (const x of [-20, 20]) {
      solid(g, `M${x - 3.4} -26H${x + 3.4}V0H${x - 3.4}Z`, strap, 1.2, 0.7);
      for (const y of [-22, -13, -4]) g.oval(x, y, 1, 1, "#4d4430", "", 0, 1);
    }
    g.save();
    g.move(-30, -26.6);
    g.turn(-this.open * 104, 0, 0);
    g.move(30, 26.6);
    solid(g, "M-30 -26.6V-33Q-29 -46.6 -14 -47H14Q29 -46.6 30 -33V-26.6Z", "#9c6d47", 3.8, 1);
    g.path("M-29.6 -34H29.6M-25 -41H25", "", "#4a3022", 1, 0.7);
    for (const x of [-20, 20]) solid(g, `M${x - 3.4} -26.6V-44.6L${x + 3.4} ${x < 0 ? -46 : -44}V-26.6Z`, strap, 1.2, 0.7);
    g.restore();
    if (this.open < 0.5) {
      solid(g, "M-6 -32H6V-22Q6 -17 0 -16Q-6 -17 -6 -22Z", BRASS, 1.8, 0.8);
      g.oval(0, -26, 1.8, 1.8, "#3a2a1c", "", 0, 1);
      g.path("M0 -25L-1.2 -20.6H1.2Z", "#3a2a1c", "", 0, 1);
    }
  }
}
CLIPS.treasure = function* (r) {
  const d = yield* stage(r, 300);
  r.setProp("map");
  r.to({ gy: 6, oL: 0.8, oR: 0.9, sy: 0.95 });
  yield r.w8(700);
  for (const s of [-5, 5, -3]) {
    r.to({ gx: s });
    yield r.w8(330);
  }
  // It is upside down.
  r.kick({ ear: 5 });
  r.tw("turn", 2, 360);
  yield r.w8(400);
  r.m.turn = 0;
  r.to({ gx: 5 * d, gy: 0, oL: 1.2, oR: 1.2, ear: 1 });
  yield r.w8(350);
  r.to({ pr: 0 });
  yield r.w8(200);
  r.setProp("");
  const x = clamp(r.m.x + 230 * d, r.lo + 20, r.hi - 20),
    spot = enter(r, new Spot(r, x));
  // One, two, three, four, and turn around, and five.
  const walk = function* (to) {
    const from = r.m.x,
      n = Math.max(2, Math.round(Math.abs(to - from) / 34));
    for (let i = 1; i <= n; i++) {
      r.dir = Math.sign(to - from) || 1;
      r.to({ b: 6 * r.dir, sy: 0.94 });
      r.jump(95);
      const a = r.m.x;
      yield r.fn("x", 190, ((x0, x1) => (p) => { r.m.x = mix(x0, x1, p); })(a, mix(from, to, i / n)), lin);
      r.fx("trail", { x: 60 - 14 * r.dir, y: 108, vy: 0, s: 0.9, life: 4 });
      r.to({ b: 0, sy: 1 });
      yield r.w8(70);
    }
  };
  yield* walk(mix(r.m.x, x, 0.55));
  yield turn(r, 2, 300);
  r.m.turn = 0;
  r.to({ gx: 5 * d });
  yield* walk(x);
  slide(r, spot, "k", 1, 250, spring2);
  r.to({ gy: 7, gx: 0, oL: 1.4, oR: 1.4 });
  r.fx("bang", { x: 60, y: 10, vy: -14, s: 1.1, life: 0.7 });
  yield r.w8(700);
  // Here.
  r.to({ brow: 0.6, oL: 0.8, oR: 0.8 });
  r.squeeze = true;
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ h: 8 + i * 7, t: 8 * s, b: 8 * s }, 1.5);
    r.burst("bit", 4, () => ({ x: 60 + rnd(-20, 20), y: 106, vx: rnd(40, 160) * s, vy: rnd(-300, -120), g: 720, vr: 400, col: pick(["#8a6a3a", "#6f5228", "#b08d50"]), s: rnd(1, 2), life: 0.8 }));
    if (i === 1) spot.leave();
    S.crush();
    yield r.w8(160);
  }
  // That sounded like wood.
  r.squeeze = false;
  r.burst("crack", 1, () => ({ x: 60, y: 96, vy: -30, s: 1, life: 0.4 }));
  r.kick({ sy: 5 });
  r.to({ oL: 1.6, oR: 1.6, t: 0, b: 0, brow: 0 });
  yield r.w8(600);
  const c = enter(r, new Chest(r, r.m.x));
  c.kind = r.lastChest = pick(["gold", "crab", "map"].filter((n) => n !== r.lastChest));
  r.to({ h: 0 });
  r.jump(330);
  const x1 = clamp(r.m.x - 80 * d, r.lo, r.hi);
  r.tw("x", x1, 420, lin);
  yield r.w8(230);
  yield slide(r, c, "k", 1, 420, spring2);
  r.burst("dust", 5, () => at(r, c, { x: 60 + c.x - r.m.x + rnd(-40, 40), y: 106, vx: rnd(-70, 70), vy: -24, s: 1, life: 0.6 }));
  yield r.w8(400);
  r.to({ gx: 7 * d, b: 8 * d, oL: 1.3, oR: 1.3 });
  yield r.w8(500);
  // The lock does not want to. Then it does.
  for (let i = 0; i < 3; i++) {
    r.kick({ b: 60 * d });
    c.shake = 3;
    S.pat();
    yield r.w8(260);
  }
  yield slide(r, c, "open", 1, 260, spring2);
  if (c.kind === "gold") {
    slide(r, c, "lit", 1, 300);
    r.to({ oL: 1.8, oR: 1.8, ear: 1.3, sy: 1.1 });
    r.burst("coin", 12, () => at(r, c, { x: 60 + c.x - r.m.x + rnd(-12, 12), y: 84, vx: rnd(-130, 130), vy: rnd(-420, -220), g: 760, rot: rnd(0, 6), s: 1, life: rnd(0.8, 1.1) }));
    yield r.w8(900);
    r.to({ oL: 0, oR: 0, c: -1 });
    for (let i = 0; i < 3; i++) {
      r.jump(220);
      r.burst("coin", 4, () => at(r, c, { x: 60 + c.x - r.m.x, y: 84, vx: rnd(-150, 150), vy: rnd(-380, -220), g: 760, rot: rnd(0, 6), s: 1, life: 0.9 }));
      yield r.w8(420);
    }
    yield* swagger(r, 0.6);
  } else if (c.kind === "crab") {
    r.to({ b: 14 * d, gy: 4 });
    yield r.w8(700);
    slide(r, c, "up", 1, 140, spring2);
    r.kick({ ear: 14 });
    r.to({ oL: 1.8, oR: 1.8, b: 16 * d });
    for (let i = 0; i < 3; i++) {
      yield slide(r, c, "snap", 1, 70);
      S.pat();
      yield slide(r, c, "snap", 0, 70);
    }
    // It has the nose that Tab does not have.
    r.squeeze = true;
    r.kick({ b: -140 * d });
    for (let i = 0; i < 4; i++) {
      r.to({ b: (i % 2 ? 16 : -4) * d });
      yield r.w8(120);
    }
    r.jump(250);
    yield r.tw("x", clamp(r.m.x - 70 * d, r.lo, r.hi), 330);
    r.squeeze = false;
    r.to({ oL: 0.7, oR: 0.7, brow: 0.8, b: 0, gx: 7 * d });
    yield r.w8(500);
    slide(r, c, "up", 0, 200);
    yield r.w8(150);
    yield slide(r, c, "open", 0, 160, inn);
    S.pat();
    r.to({ brow: 0 });
    yield r.w8(500);
  } else {
    r.to({ b: 14 * d, gy: 5 });
    yield r.w8(700);
    // Another map.
    r.setProp("map");
    r.to({ gx: 0, gy: 6, b: 0, oL: 1, oR: 1 });
    yield r.w8(900);
    r.to({ gy: 0, gx: 0, oL: 0.35, oR: 0.35, sy: 0.86, ear: -0.4 }, 0.6);
    yield r.w8(1100);
    toss(r, true);
    r.to({ sy: 1, oL: 0.7, oR: 0.7, brow: 0.6 });
    yield r.w8(700);
  }
  c.leave();
  r.to({ brow: 0, gx: 0 });
  yield r.w8(400);
  rest(r);
};

// ---- the astronaut ----

class Flagpole extends Actor {
  constructor(r, x, d) {
    super(x, r.fl);
    this.d = d; // the wind blows away from whoever has put it up
    this.k = 0;
    this.calm = true;
  }
  size() {
    return [70, 8, 70, 110];
  }
  paint(g) {
    g.size(this.d, this.k);
    const w = Math.sin(this.age * 2.2) * 3;
    g.path("M0 0V-84", "", "#6b7390", 4.4, 1);
    g.path("M0 0V-84", "", "#d5dbe8", 2.2, 1);
    g.path(`M1 -82Q18 ${f1(-86 + w)} 46 -82V-54Q18 ${f1(-58 + w)} 1 -54Z`, WH, "#8296f2", 1.8, 1);
    // A sheet of paper with a folded ear. Who else.
    g.path("M16 -77H25L31 -71V-60H16Z", "#dfe5ff", "#8296f2", 1.4, 1);
    g.oval(20.5, -66, 1.3, 2, INK, "", 0, 1);
    g.oval(26.5, -66, 1.3, 2, INK, "", 0, 1);
  }
}
ENDS.moon = {
  // One small step. It has a look at it.
  *print(r, d, f) {
    const s = -d;
    r.to({ [s > 0 ? "rx" : "lx"]: 8 * s, [s > 0 ? "ry" : "ly"]: -20, b: -6 * s, gx: 5 * s, gy: 5 });
    yield r.w8(600);
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 9 * s, sy: 0.84 });
    yield r.w8(130);
    S.crush();
    r.burst("dust", 7, (i) => ({ x: 60 + 30 * s + (i - 3) * 6, y: 106, vx: (i - 3) * 26, vy: -40, g: 24, s: rnd(0.8, 1.3), life: 1.7 }));
    const p = put(r, r.m.x + 30 * s, r.base, [24, 4, 24, 16], (g) => {
      g.path("M-15 0L-13 -9H8L15 -4V0Z", "#4f5a8c", "#c6d0ff", 1.5, 0.95);
      g.path("M-8 -2V-6M-2 -2V-6M4 -2V-5", "", "#c6d0ff", 1.5, 0.8);
    }, { back: true, d: s });
    r.to({ b: 0, sy: 1 });
    yield r.w8(400);
    // A step back, to admire it.
    yield go(r, clamp(r.m.x - 40 * s, r.lo, r.hi), { v: 50, rate: 7 });
    r.to({ gx: 6 * s, gy: 5, b: 5 * s, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    glad(r, { b: 0 });
    yield* FLOURISH.salutes(r);
    yield r.w8(300);
    // So beautiful that it needs another one. And one more. And then there is no stopping it.
    const all = [p];
    for (let i = 0; i < 9; i++) {
      const q = i % 2 ? 1 : -1;
      r.to({ b: 8 * q, sy: 0.88, oL: 0, oR: 0, c: -1, gx: 0, gy: 0 });
      r.jump(120);
      yield r.tw("x", clamp(r.m.x + 22 * (i < 5 ? s : -s), r.lo, r.hi), 190);
      S.step(i % 2);
      all.push(put(r, r.m.x + 12 * q, r.base, [24, 4, 24, 16], p.draw, { back: true, d: q, k: rnd(0.7, 1) }));
      r.burst("dust", 2, () => ({ x: 60 + rnd(-20, 20), y: 106, vx: rnd(-40, 40), vy: -30, g: 24, s: 0.9, life: 1.2 }));
    }
    r.to({ b: 0, sy: 1 });
    open(r, { gy: 5 });
    yield r.w8(700);
    // Which one was the historic one?
    for (const q of [-7, 7, -4, 4]) {
      r.to({ gx: q });
      yield r.w8(260);
    }
    r.to({ gx: 0, gy: 0, oL: 0.7, oR: 1.1 });
    yield r.w8(700);
    glad(r);
    yield r.w8(500);
    for (const a of all) a.leave(r);
  },
  // Golf is played up here, too. The moon is rather round.
  *golf(r, d, f) {
    const s = -d,
      b = put(r, r.m.x + 34 * s, r.base + 6, [6, 6, 6, 6], (g) => g.oval(0, 0, 4.6, 4.6, WH, "#8296f2", 1.4, 1)),
      t = put(r, b.x, r.base, [4, 2, 4, 8], (g) => g.path("M-3 -4H3M0 -4V0", "", "#e5405e", 1.8, 1)),
      c = put(r, r.m.x + 22 * s, r.fl + 50, [44, 60, 44, 60], (g) => {
        g.path("M0 0L14 42H24", "", "#3a3f5e", 5, 1);
        g.path("M0 0L14 42H24", "", "#c3cbe0", 2.4, 1);
      }, { d: s });
    grows(r, b, 200);
    grows(r, t, 200);
    yield grows(r, c, 240);
    r.to({ gx: 6 * s, gy: 5, b: 6 * s });
    for (let i = 0; i < 2; i++) {
      yield slide(r, c, "rot", -12 * s, 260);
      yield slide(r, c, "rot", 4 * s, 260);
    }
    cross(r, { gx: 5 * s, gy: 3, b: -10 * s });
    yield slide(r, c, "rot", 120 * s, 420);
    yield r.w8(160);
    r.to({ b: 12 * s });
    yield slide(r, c, "rot", -40 * s, 110, lin);
    S.pat();
    t.gone = true;
    r.fx("spark", off(r, b, 0, 0, { vy: 0, s: 1.1, life: 0.2 }));
    // Off it flies. It does not come down.
    const far = s > 0 ? r.U + 60 : -60,
      x0 = b.x;
    r.to({ brow: 0, oL: 1.1, oR: 1.1, gy: -5 });
    yield r.fn("ball", 1300, (p) => {
      b.x = mix(x0, far, p);
      b.y = r.base + 6 + 170 * Math.sin(p * 1.8);
      r.g.gx = clamp((b.x - r.m.x) / 14, -8, 8);
    }, lin);
    slide(r, c, "rot", 0, 300);
    r.to({ gx: 7 * s, gy: -3 });
    yield r.w8(900);
    glad(r, { gx: 0, gy: 0, b: 0 });
    yield r.w8(900);
    // Once round the moon takes about this long.
    const y1 = r.fl + 74,
      from = s > 0 ? -60 : r.U + 60,
      to = r.m.x - 24 * s;
    yield r.fn("ball", clamp(Math.abs(to - from) * 2.4, 500, 1500), (p) => {
      b.x = mix(from, to, p);
      b.y = y1 + 50 * (1 - p);
    }, lin);
    S.crush();
    r.kick({ b: 170 * s, ear: 12 });
    Object.assign(b, { g: 260, vx: 40 * s, vy: 140, bounce: 0.5, low: 5 });
    r.to({ orb: 1, oL: 0.6, oR: 0.6, c: 0.5 });
    yield r.w8(1500);
    r.to({ orb: 0, gx: 4 * s, gy: 5, oL: 1.1, oR: 1.1 });
    yield r.w8(700);
    // That counts as a hole in one.
    glad(r, { gx: 0, gy: 0 });
    for (let i = 0; i < 2; i++) {
      r.jump(170);
      yield r.w8(380);
    }
    c.leave(r);
    b.leave(r);
    yield r.w8(400);
  },
  // Somebody lives here.
  *flag(r, d, f) {
    const s = Math.sign(f.x - r.m.x) || d,
      v = beast(r, edgeOf(r, s), r.base, [34, 10, 34, 60], drawVisitor, { nod: 0, look: 0, joy: false, helmet: false, d: -s });
    const bounds = function* (x, n) {
      const x0 = v.x;
      for (let i = 1; i <= n; i++) yield arc(r, v, mix(x0, x, i / n), r.base, 40, 520);
    };
    r.to({ gx: 6 * s, oL: 1, oR: 1 });
    yield* bounds(f.x + 40 * s, clamp(Math.round(Math.abs(v.x - f.x) / 130), 3, 8));
    startled(r, { gx: 6 * s });
    yield r.w8(600);
    // It reads the flag. It shakes its antennae.
    v.look = -3;
    for (const q of [-9, 9, -9, 0]) yield slide(r, v, "nod", q, 150);
    yield r.w8(300);
    // Out with it.
    yield slide(r, v, "ky", 0.85, 160);
    slide(r, v, "ky", 1, 200);
    S.pat();
    f.back = false;
    const x0 = f.x,
      g0 = f.y;
    yield r.fn("flag", 500, (p) => { f.y = g0 + 30 * p; }, out);
    r.to({ oL: 1.4, oR: 1.4, gy: -2 });
    yield r.w8(300);
    const hold = { x: 0 };
    yield r.fn("flag", 900, (p) => {
      f.x = mix(x0, r.m.x + 30 * s, p);
      v.x = f.x + 34 * s;
      v.y = r.base + Math.abs(Math.sin(p * 9)) * 12;
    }, lin);
    v.y = r.base;
    // Here, you have lost something.
    yield slide(r, v, "nod", 16, 200);
    yield slide(r, v, "nod", 0, 200);
    yield r.fn("flag", 250, (p) => { f.y = g0 + 30 * (1 - p); }, inn);
    S.pat();
    r.to({ gx: 5 * s, gy: 0, oL: 1, oR: 1 });
    yield r.w8(600);
    // And it puts up its own. That one has been here for longer.
    const own = put(r, v.x + 46 * s, r.base, [10, 4, 50, 90], (g, a) => {
      const w = Math.sin(a.age * 2.2) * 3;
      g.path("M0 0V-78", "", "#4f9a55", 4, 1);
      g.path(`M1 -76Q16 ${f1(-80 + w)} 42 -76V-50Q16 ${f1(-54 + w)} 1 -50Z`, "#8fe08a", "#4f9a55", 1.8, 1);
      g.oval(21, -63, 7, 7.4, WH, "#4f9a55", 1.2, 1);
      g.oval(21, -63, 3.2, 4, INK, "", 0, 1);
    }, { d: s });
    yield grows(r, own, 360);
    yield r.w8(500);
    yield* FLOURISH.salutes(r);
    v.joy = true;
    for (let i = 0; i < 3; i++) {
      slide(r, v, "nod", i % 2 ? -10 : 10, 130);
      r.to({ b: i % 2 ? -7 : 7 });
      yield r.w8(200);
    }
    v.nod = 0;
    glad(r, { b: 0 });
    r.fx("heart", off(r, v, 0, 46, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
    own.leave(r);
    v.d = s;
    v.joy = false;
    yield* bounds(v.x + 150 * s, 2);
    v.leave(r);
  },
};
CLIPS.moon = function* (r) {
  const d = yield* stage(r, 340);
  r.to({ gy: -6, oL: 1.2, oR: 1.2 });
  yield r.w8(500);
  const star = () => r.fx("twinkle", { x: rnd(-110, 230), y: rnd(-110, 60), vy: 0, s: rnd(0.4, 0.8), life: rnd(0.9, 1.6) });
  const leap = function* (dx, high, ms, spin) {
    const x0 = r.m.x,
      x1 = clamp(x0 + dx, r.lo, r.hi);
    r.to({ sy: 0.84 }, 0.6);
    yield r.w8(330);
    r.to({ sy: 1.1, ear: 1.1, b: 5 * Math.sign(dx) }, 0.5);
    dust(r, 3);
    let last = 0;
    yield r.fn("path", ms, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = 4 * high * p * (1 - p);
      r.m.spin = spin * ease(p);
      r.g.t = Math.sin(p * 9) * 5;
      r.g.gy = p < 0.5 ? -5 : 4;
      if (Clock.now - last > 170) {
        last = Clock.now;
        star();
      }
    }, lin);
    r.m.y = r.m.spin = 0;
    r.kick({ sy: -2.4 });
    r.to({ sy: 1, t: 0, b: 0 }, 0.6);
    S.pat();
    // The dust takes its time, too.
    r.burst("dust", 5, (i) => ({ x: 60 + (i - 2) * 13, y: 107, vx: (i - 2) * 22, vy: -34, g: 24, s: rnd(0.7, 1.2), life: 1.6 }));
  };
  // Everything weighs less here. Hop. Hop. Hop.
  yield* leap(90 * d, 34, 760, 0);
  yield* leap(90 * d, 46, 860, 0);
  yield* leap(80 * d, 34, 760, 0);
  yield r.w8(300);
  const f = enter(r, new Flagpole(r, clamp(r.m.x + 52 * d, 20, r.U - 20), d));
  r.to({ b: 10 * d, gx: 6 * d });
  r.kick({ sy: -3 });
  yield slide(r, f, "k", 1, 420, spring2);
  yield r.w8(300);
  yield* FLOURISH.salutes(r);
  yield r.w8(400);
  yield* ends(r, "moon", d, f);
  f.leave();
  yield r.w8(300);
  rest(r);
};
class Saucer extends Actor {
  constructor(r, x, y) {
    super(x, y);
    this.calm = true;
    this.beam = 0;
    this.reach = 0;
    this.tilt = 0;
    this.shake = 0;
    this.fat = 1;
    this.look = 0;
    this.who = ""; // whether the driver has got out
    this.dark = false;
  }
  size() {
    return [130, this.reach + 30, 130, 70];
  }
  light(r) {
    return [60 + this.x - r.m.x, 20, this.beam * 0.7, "#9dffb0", 240];
  }
  step(dt, r) {
    this.shake *= Math.exp(-dt * 3);
    if (!this.leaving) return;
    this.vy = (this.vy || 0) + 900 * dt;
    this.y += this.vy * dt;
    this.x += (this.side || 1) * 420 * dt;
    this.beam = Math.max(0, this.beam - dt * 6);
    this.tilt += (-18 * (this.side || 1) - this.tilt) * Math.min(1, dt * 7);
    if (this.y > r.Hh + 90) this.gone = true;
  }
  leave() {
    this.leaving = true;
    this.side = pick([-1, 1]);
  }
  paint(g) {
    if (this.beam > 0.02) {
      g.glow(`M-18 12L-62 ${f1(this.reach)}H62L18 12Z`, 0, 0, this.reach * 1.25, "#bfe8c0", 0.8 * this.beam);
      for (let i = 0; i < 4; i++) {
        const q = (this.age * 0.6 + i / 4) % 1;
        g.oval(0, 12 + (1 - q) * (this.reach - 12), 18 + 44 * (1 - q), 3 + 5 * (1 - q), "", "#e6f7dc", 1.2, 0.5 * this.beam * Math.sin(q * 3.14));
      }
    }
    g.move(Math.sin(this.age * 55) * this.shake * 3, Math.sin(this.age * 2.4) * 4);
    g.turn(this.tilt + Math.sin(this.age * 1.9) * 3, 0, 0);
    g.size(this.fat, 2 - this.fat);
    const M = "#a3a9b0";
    // Below it a ring of lamps, above it a dome with somebody in it.
    solid(g, "M-26 8Q-18 16 0 16.4Q18 16 26 8Z", "#5d636c", 2, 0.8);
    g.oval(0, 14, 15, 2.4, this.beam > 0.02 ? "#eafbd8" : "#3f444c", "", 0, 1);
    if (!this.who) {
      solid(g, "M-9 -8Q-14 -22 -7 -28Q0 -32.6 7 -28Q14 -22 9 -8Z", "#93b58c", 2.4, 0.8);
      peep(g, [[-3.6 + this.look, -20.6], [4.6 + this.look, -20.6]], 2, 3.2);
    }
    g.path("M-28 -7Q-28 -38 0 -38.6Q28 -38 28 -7Q0 -2 -28 -7Z", "#cfdde6", "#7f8c98", 1.2, 0.34);
    g.path("M-21 -20Q-18 -31 -7 -34.4Q-15 -28 -17 -17Z", WH, "", 0, 0.6);
    solid(g, "M-60 3Q-40 -8.6 0 -9Q40 -8.6 60 3Q40 13 0 13.4Q-40 13 -60 3Z", M, 6, 1.1);
    solid(g, "M-31 -5.6Q0 -12 31 -5.6Q30 -2 0 -1.6Q-30 -2 -31 -5.6Z", "#878e97", 1.6, 0.7);
    let d = "";
    for (let i = -4; i <= 4; i++) d += `M${i * 7.4} ${f1(-1.8 + Math.abs(i) * 0.1)}Q${f1(i * 10.4)} 4 ${f1(i * 11)} ${f1(12 - Math.abs(i) * 1.1)}`;
    g.path(d, "", "#6b727b", 0.8, 0.55);
    for (let i = 0; i < 7; i++) {
      const on = Math.floor(this.age * 6) % 7 === i && !this.dark,
        x = -42 + i * 14,
        y = 6.6 - Math.abs(i - 3) * 1.1;
      if (on) g.glow("", x, y, 11, "#ffd98a", 0.9);
      knob(g, x, y, 2.9, 2.2, this.dark ? "#4f555e" : on ? "#ffeebc" : "#c98a5a", 0.6, 0.7);
    }
  }
}
ENDS.ufo = {
  // With more power. The lamps go out. All of them.
  *breakdown(r, u) {
    for (let i = 0; i < 5; i++) {
      u.beam = i % 2 ? 0 : 1;
      u.shake = 2.4;
      r.burst("spark", 3, () => off(r, u, rnd(-50, 50), 0, { vx: rnd(-80, 80), vy: rnd(-60, 60), s: 1, life: 0.35 }));
      yield r.w8(150);
    }
    u.beam = 0;
    u.dark = true;
    startled(r, { gy: -8 });
    yield r.w8(500);
    // Down it comes. Not onto Tab, if that can be arranged.
    const d = freeSide(r);
    yield* dash(r, r.m.x + 120 * d, 420);
    r.to({ gx: -6 * d, gy: -5 });
    const y0 = u.y;
    yield r.fn("ufo", 520, (p) => {
      u.y = mix(y0, r.base + 12, p * p);
      u.tilt = Math.sin(p * 9) * 12;
    }, lin);
    S.crush();
    slide(r, u, "tilt", -7 * d, 160, spring2);
    u.shake = 3;
    r.kick({ sy: 5 });
    r.jump(170);
    r.burst("dust", 6, (i) => off(r, u, (i - 2.5) * 32, 4, { vx: (i - 2.5) * 62, vy: -26, s: 1.1 + 0.2 * (i % 2), life: 0.8 }));
    yield r.w8(900);
    // The driver looks out. It looks at the engine. It looks at Tab.
    for (const q of [-4, 4, 4 * d]) {
      u.look = q;
      yield r.w8(350);
    }
    open(r, { gx: -6 * d, gy: 0 });
    yield* dash(r, u.x + 92 * d, 110);
    r.to({ b: -10 * d, oL: 0.7, oR: 1.1 });
    yield r.w8(700);
    // Every engineer, everywhere: off, and on again. And a kick.
    for (let i = 0; i < 2; i++) {
      r.to({ b: 8 * d });
      yield r.w8(160);
      r.to({ b: -15 * d });
      r.kick({ b: -120 * d });
      yield r.w8(80);
      u.shake = 3;
      S.crush();
      r.fx("spark", off(r, u, 52 * d, 8, { vy: 0, s: 1.4, life: 0.2 }));
      yield r.w8(420);
    }
    u.dark = false;
    slide(r, u, "tilt", 0, 320, spring2);
    slide(r, u, "fat", 1.14, 140).then(() => slide(r, u, "fat", 1, 300, spring2));
    glad(r, { b: 0 });
    r.jump(200);
    yield slide(r, u, "y", r.fl + 150, 900);
    // Thank you. Something for the trouble: it has many of those.
    u.beam = 0.8;
    const c = put(r, u.x, u.y - 14, [12, 12, 12, 12], (g) => {
      g.path("M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z", "#ffd84d", "#c99a12", 1.5, 1);
    }, { glow: 0.4, tone: "#ffe9a0", far: 90 });
    slide(r, c, "rot", 180, 900, lin);
    yield slide(r, c, "y", r.fl + 60, 800);
    u.beam = 0;
    yield arc(r, c, r.m.x - 20 * d, r.fl + 40, 10, 300);
    r.to({ gx: -4 * d, gy: 2, oL: 1.4, oR: 1.4 });
    yield r.w8(600);
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -9, gy: -6 });
      slide(r, u, "tilt", i % 2 ? 9 : -9, 200);
      yield r.w8(230);
    }
    u.leave();
    r.to({ ex: 0, ey: 0 });
    yield r.w8(800);
    glad(r, { gy: 0 });
    c.leave(r);
    yield r.w8(400);
  },
  // If it does not come up, somebody has to come down.
  *visits(r, u) {
    const d = freeSide(r),
      s = -d;
    yield slide(r, u, "x", clamp(r.m.x + 96 * s, 60, r.U - 60), 700);
    u.beam = 1;
    u.who = "nobody";
    const v = beast(r, u.x, u.y - 20, [34, 10, 34, 60], drawVisitor, { nod: 0, look: 0, joy: false, helmet: false, k: 0.6, d: -s });
    r.to({ gx: 6 * s, gy: -3, oL: 1.4, oR: 1.4 });
    slide(r, v, "k", 1, 600);
    yield slide(r, v, "y", r.base, 1100);
    u.beam = 0;
    S.pat();
    for (const q of [-3, 3, 0]) yield slide(r, v, "look", q, 200);
    r.to({ gy: 0, oL: 1, oR: 1 });
    // It walks round it once. It measures it. It knocks on it.
    yield arc(r, v, r.m.x + 34 * s, r.base, 16, 420);
    const t = put(r, r.m.x + 40 * s, r.fl, [6, 4, 12, 90], (g, a) => {
      g.path(`M0 0V${f1(-76 * a.n)}`, "", "#c99a12", 6, 1);
      g.path(`M0 0V${f1(-76 * a.n)}`, "", "#ffd84d", 4, 1);
      for (let i = 1; i < 10 * a.n; i++) g.path(`M-2 ${f1(-i * 7.4)}H1`, "", "#5e3a1e", 1.1, 1);
    }, { n: 0 });
    yield slide(r, t, "n", 1, 400);
    r.to({ sy: 1.08, gx: 4 * s });
    yield r.w8(700);
    r.to({ sy: 1 });
    yield slide(r, t, "n", 0, 160);
    t.gone = true;
    for (let i = 0; i < 2; i++) {
      slide(r, v, "nod", -14 * s, 80).then(() => slide(r, v, "nod", 0, 120));
      r.kick({ b: -50 * s });
      S.pat();
      yield r.w8(280);
    }
    // Flat. All the way through. It has to see that from the side.
    startled(r, { gx: 5 * s });
    yield r.w8(400);
    r.tw("turn", 0.5, 260);
    yield r.w8(700);
    slide(r, v, "ky", 1.2, 120).then(() => slide(r, v, "ky", 1, 300, spring2));
    r.fx("bang", off(r, v, 0, 56, { vy: -14, s: 1, life: 0.7 }));
    yield r.w8(700);
    yield r.tw("turn", 0, 260);
    r.m.turn = 0;
    glad(r, { gx: 0 });
    // A picture of the two of them, for those at home.
    v.joy = true;
    u.beam = 0.9;
    yield r.w8(90);
    u.beam = 0;
    r.burst("twinkle", 5, () => ({ x: rnd(-20, 140), y: rnd(0, 90), vy: 0, s: 1, life: 0.35 }));
    yield r.w8(800);
    v.joy = false;
    yield arc(r, v, u.x, r.base, 20, 420);
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -9, gx: 5 * s });
      slide(r, v, "nod", i % 2 ? -12 : 12, 200);
      yield r.w8(230);
    }
    u.beam = 1;
    slide(r, v, "k", 0.6, 900);
    yield slide(r, v, "y", u.y - 20, 900);
    v.gone = true;
    u.beam = 0;
    u.who = "";
    u.leave();
    r.to({ ex: 0, ey: 0, gx: 0, gy: -6 });
    yield r.w8(700);
    r.to({ gy: 0 });
  },
  // Wrong parcel. And again the wrong parcel.
  *parcels(r, u) {
    const d = freeSide(r);
    yield slide(r, u, "x", clamp(r.m.x + 110 * d, 70, r.U - 70), 700);
    r.to({ gx: 6 * d, gy: 0 });
    const lets = function* (box, draw, o = {}) {
      u.beam = 1;
      const a = (o.alive ? beast : put)(r, u.x, u.y - 30, box, draw, Object.assign({ k: 0.2, rot: 40 }, o));
      slide(r, a, "k", 1, 500);
      slide(r, a, "rot", 0, 1000);
      yield slide(r, a, "y", r.base, 1000);
      S.pat();
      yield r.w8(400);
      return a;
    };
    const taken = function* (a) {
      u.beam = 1;
      u.shake = 1.5;
      slide(r, a, "k", 0.2, 700);
      slide(r, a, "rot", 200, 700);
      yield slide(r, a, "y", u.y - 30, 700);
      a.gone = true;
      u.beam = 0;
      yield slide(r, u, "fat", 1.16, 140);
      slide(r, u, "fat", 1, 300, spring2);
      yield r.w8(300);
    };
    const duck = yield* lets([46, 14, 46, 66], drawDuck, { alive: true, beak: 0, nod: 0, specs: false, eyes: false });
    u.look = 0;
    yield* quacks(r, duck, 2);
    u.look = -4;
    yield r.w8(400);
    yield* taken(duck);
    // A cow. There is always a cow.
    const cow = yield* lets([66, 12, 72, 84], drawCow, { alive: true, nod: 0 });
    for (let i = 0; i < 5; i++) yield slide(r, cow, "nod", i % 2 ? 5 : -5, 150);
    u.look = 4;
    yield r.w8(400);
    yield* taken(cow);
    u.look = 0;
    // Third time lucky. Somebody has ordered a pizza.
    const p = yield* lets([44, 8, 44, 14], (g) => {
      g.path("M-36 0V-8H36V0Z", "#f1efe4", "#8f8c7a", 1.8, 1);
      g.path("M-36 -8L-28 -14H28L36 -8Z", "#e5405e", "#8e1a30", 1.6, 1);
      g.path("M-8 -11H8", "", WH, 2, 1);
    });
    u.beam = 0;
    open(r, { gx: 5 * d });
    yield* dash(r, p.x - 66 * d, 130);
    r.to({ b: 10 * d, gx: 6 * d, gy: 4 });
    for (let i = 0; i < 2; i++) {
      r.fx("steam", off(r, p, rnd(-16, 16), 16, { vy: -32, sway: 5, s: 1, life: 1.1 }));
      yield r.w8(250);
    }
    glad(r, { b: 0, gy: -6 });
    for (const q of [8, -8, 0]) {
      u.tilt = q;
      r.to({ ex: q > 0 ? 10 : -8, ey: -9 });
      yield r.w8(200);
    }
    u.leave();
    r.to({ ex: 0, ey: 0 });
    yield r.w8(700);
    r.to({ gy: 0 });
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 4 * d : 14 * d, sy: i % 2 ? 1.02 : 0.94, oL: 0, oR: 0, c: -1 });
      if (i % 2) r.burst("crumb", 3, () => off(r, p, -10 * d, 10, { vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.5 }));
      yield r.w8(200);
    }
    r.to({ b: 0, sy: 1 });
    p.leave(r);
  },
};
CLIPS.ufo = function* (r) {
  const x0 = r.m.x;
  // What is that light?
  r.to({ gy: -8, gx: 2, oL: 1.2, oR: 1.2, ear: 0.6 });
  const high = r.fl + clamp(r.Hh - r.fl - 80, 190, 330),
    u = enter(r, new Saucer(r, clamp(x0 + pick([-1, 1]) * 260, 80, r.U - 80), r.Hh + 80));
  u.reach = high - r.fl;
  yield r.fn("ufo", 1700, ((a, b) => (p) => {
    u.x = mix(a, x0, p) + Math.sin(p * 9) * 34 * (1 - p);
    u.y = mix(b, high, p);
    r.g.gx = clamp((u.x - r.m.x) / 14, -8, 8);
  })(u.x, u.y), out);
  r.to({ oL: 1.6, oR: 1.6, sy: 0.86, ear: -0.2, gx: 0 });
  yield r.w8(600);
  yield slide(r, u, "beam", 1, 160);
  r.kick({ ear: 14 });
  r.to({ sy: 1.05 });
  yield* tremble(r, 5);
  // It pulls. Tab gets longer, and longer. But it stands here, and here it stays.
  r.to({ oL: 1.8, oR: 1.8, ear: 1.4, gy: 5 });
  for (const q of [1.14, 1.02, 1.26, 1.04, 1.4]) {
    r.to({ sy: q, lx: q > 1.1 ? 4 : -4, rx: q > 1.1 ? -4 : 4 });
    u.shake = q > 1.1 ? 2.4 : 0.6;
    if (q > 1.1) r.burst("twinkle", 3, () => ({ x: rnd(10, 110), y: 110, vy: -120, s: rnd(0.4, 0.8), life: 0.8 }));
    yield r.w8(420);
  }
  r.squeeze = true;
  r.hat.vy = -140;
  yield* tremble(r, 8);
  // Plop.
  u.beam = 0;
  S.pat();
  r.squeeze = false;
  r.to({ sy: 0.7, lx: 0, rx: 0, gy: -7 });
  r.kick({ sy: -6 });
  dust(r, 4);
  yield slide(r, u, "fat", 1.16, 200, spring2);
  slide(r, u, "fat", 1, 400, spring2);
  yield r.w8(400);
  r.to({ sy: 1, oL: 1.1, oR: 1.1 });
  for (const q of [-4, 4, 0]) {
    u.look = q;
    yield r.w8(260);
  }
  yield* ends(r, "ufo", u);
  rest(r);
};

// ---- the hero ----

ENDS.heroics = {
  *nobody(r, d) {
    // And who is it that needed help?
    r.to({ brow: 0, b: 0, t: 0, lx: 0, rx: 0, sy: 1, gx: -7 });
    yield r.w8(450);
    r.to({ gx: 7 });
    yield r.w8(450);
    r.to({ gx: 0, oL: 0.6, oR: 0.6, ear: -0.2 });
    yield r.w8(900);
    r.to({ oL: 1, oR: 1 });
    yield* nods(r, 1);
  },
  // Nobody has to know that.
  *proud(r, d) {
    r.to({ brow: 0, b: 0, t: 0, lx: 0, rx: 0, sy: 1, gx: 0 });
    yield* swagger(r, 1);
  },
  // Down there.
  *snail(r, d) {
    r.to({ brow: 0, b: 0, t: 0, lx: 0, rx: 0, sy: 1, gx: 0 });
    const x = clamp(r.m.x + 78 * d, 30, r.U - 30),
      a = beast(r, x, r.Hh + 40, [36, 10, 36, 46], drawSnail, { over: 1, d: -d, stride: 40, flees: 170, g: 1100, bounce: 0.3 });
    // It has lost its hold up there.
    r.to({ gx: 5 * d, gy: -7, oL: 1.3, oR: 1.3 });
    yield* until(r, () => !a.g, 2500);
    for (let i = 0; i < 2; i++) {
      r.fx("bang", off(r, a, 0, 34, { vy: -14, s: 0.7, life: 0.6 }));
      a.shake = 2;
      yield r.w8(330);
    }
    r.to({ gx: 6 * d, gy: 6, oL: 1.2, oR: 1.2 });
    yield r.w8(600);
    yield* dash(r, a.x - 50 * d, 140);
    // With one corner. That is what one trains for.
    r.to({ [d > 0 ? "rx" : "lx"]: 12 * d, [d > 0 ? "ry" : "ly"]: -10, b: 8 * d });
    yield r.w8(260);
    slide(r, a, "over", 0, 380, spring2);
    r.to({ [d > 0 ? "ry" : "ly"]: -34 });
    slide(r, a, "y", r.base + 10, 190).then(() => slide(r, a, "y", r.base, 190));
    yield r.w8(400);
    a.over = 0;
    S.pat();
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0 });
    yield r.w8(300);
    r.fx("heart", off(r, a, 0, 34, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    glad(r, { gy: 3, gx: 5 * d });
    yield r.w8(700);
    // Any time.
    yield* FLOURISH.heroPose(r);
    a.d = d;
    slide(r, a, "x", a.x + 22 * d, 3400, glide);
    r.to({ gx: 5 * d, gy: 5 });
    yield r.w8(1400);
    r.to({ oL: 0.6, oR: 0.6 });
    yield r.w8(900);
    // It will take a moment until it is out of the picture.
    r.kick({ sy: 3 });
    r.to({ oL: 0.2, oR: 0.2 });
    yield r.w8(700);
    a.leave(r);
  },
};
CLIPS.heroics = function* (r) {
  // Somebody calls for help. Perhaps.
  r.to({ ear: 1.2, gx: 7, oL: 1.3, oR: 1.3 });
  r.fx("bang", { x: 100, y: 10, vy: -14, s: 1, life: 0.7 });
  yield r.w8(600);
  const d = freeSide(r);
  r.to({ gx: 6 * d, brow: 0.8, oL: 0.8, oR: 0.8, sy: 1.12, b: -6 * d });
  for (let i = 0; i < 8; i++) {
    r.hat.vx = -190 * d;
    yield r.w8(75);
  }
  // Up, up! It has the cape for it, after all.
  for (const v of [210, 280]) {
    r.to({ sy: 0.6, b: 0 });
    yield r.w8(330);
    r.to({ sy: 1.16 });
    r.hat.vy = -220;
    r.jump(v);
    yield r.w8(v * 1.9);
    r.kick({ sy: -5 });
    r.to({ sy: 0.9 });
    yield r.w8(200);
  }
  // Apparently not. Then on foot. One corner in front, and the rest as it should be.
  r.to({ sy: 1, gx: 0, brow: 0, oL: 0.7, oR: 0.7 });
  yield r.w8(500);
  cross(r, { gx: 6 * d });
  yield r.w8(250);
  r.to({ sy: 0.8, b: -9 * d });
  yield r.w8(250);
  const x0 = r.m.x,
    far = clamp(x0 + d * 620, 110, r.U - 110);
  r.hurry = true;
  for (const [to, v] of [[far, 520], [mix(far, x0, 0.75), 560]]) {
    const s = Math.sign(to - r.m.x) || d,
      x1 = r.m.x;
    r.dir = s;
    r.to({ [s > 0 ? "ex" : "ax"]: 24 * s, [s > 0 ? "ey" : "ay"]: 10, b: 24 * s, sy: 0.96, ga: 1, gx: 6 * s }, 1.6);
    r.rate = 30;
    let last = 0;
    yield r.fn("path", clamp((Math.abs(to - x1) / v) * 1000, 300, 2200), (p) => {
      r.m.x = mix(x1, to, p);
      r.hat.x += (-30 * s + Math.sin(p * 60) * 5 - r.hat.x) * 0.3;
      r.hat.y = -12 + Math.sin(p * 70) * 3;
      if (Clock.now - last > 90) {
        last = Clock.now;
        r.fx("dash", { x: 60 - 50 * s, y: rnd(40, 90), vy: 0, rot: 0, s: 1.1, life: 0.3 });
        r.fx("dust", { x: 60 - 26 * s, y: 106, vx: -60 * s, vy: -26, s: 1, life: 0.5 });
      }
    }, ease);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, ga: 0, b: -12 * s });
    r.burst("dust", 4, () => ({ x: 60 + 24 * s, y: 106, vx: 80 * s, vy: -26, s: 1.1, life: 0.5 }));
    yield r.w8(260);
  }
  r.hurry = false;
  r.to({ sy: 0.8, b: 0 });
  yield r.w8(170);
  r.to({ sy: 1.1 });
  r.jump(330);
  yield r.w8(470);
  // The landing that everybody practises.
  r.to({ sy: 0.5, b: 12 * d, lx: -10 * d, rx: 10 * d, gy: 7, oL: 0.6, oR: 0.6 }, 2);
  r.kick({ sy: -9 });
  S.crush();
  r.burst("dust", 8, (i) => ({ x: 60 + (i - 3.5) * 10, y: 106, vx: (i - 3.5) * 60, vy: -30, s: rnd(0.9, 1.5), life: 0.7 }));
  r.burst("crack", 3, (i) => ({ x: 30 + i * 30, y: 106, vy: 0, rot: 90 * i, s: 1.1, life: 0.8 }));
  yield r.w8(900);
  r.to({ gy: -3, brow: 0.9, oL: 0.8, oR: 0.8 });
  yield r.w8(500);
  r.to({ sy: 1.16, b: -7, lx: -5, rx: 5, t: -3 }, 0.6);
  for (let i = 0; i < 14; i++) {
    r.hat.vx = 190;
    yield r.w8(75);
  }
  yield* ends(r, "heroics", d);
  rest(r);
};

// ---- the detective ----

// Somebody has been here.
class Print extends Actor {
  constructor(r, x, d, low) {
    super(x, r.base);
    this.d = d;
    this.k = 1;
    this.low = low;
    this.calm = true;
    this.back = true;
    this.still = true;
  }
  size() {
    return [14, 6, 14, 14];
  }
  paint(g) {
    g.move(0, -2 - this.low * 4);
    g.size(this.d, 1);
    g.path("M-7 0Q-8 -4 -3 -4H5Q8 -4 7 -1Q7 2 3 2H-4Q-7 2 -7 0Z", "#4f5a8c", "#c6d0ff", 1.2, 0.9);
  }
}
// Two boots, and nothing in them. tapA, tapB: the toe is up. click: the heels are together.
function drawBoots(g, a) {
  for (const e of [1, 0]) {
    const [fx, fy] = footAt(a.phase + e * 0.5, 30 * a.walk, 11 * a.walk),
      tap = e ? a.tapB : a.tapA,
      k = a.click || 0,
      C = e ? "#b98a34" : "#d9a745";
    g.save();
    g.move((e ? 9 : -9) * (1 - k * 0.7) + fx, -fy);
    // On the heel when it taps, over the toe when it walks.
    g.turn(-24 * tap + fy * 1.7 + (e ? 12 : -12) * k, -8, 0);
    const lean = a.tail[1] * 0.12 * (1 - tap),
      bend = clamp(fy * 0.25, 0, 3);
    // Rubber: a wide shaft, a crease at the ankle, a heel.
    solid(g, `M${f1(-10.6 + lean)} -31Q${f1(-1 + lean)} -28 ${f1(8.6 + lean)} -31L${f1(7.6 + bend * 0.4)} -17Q11 -13.4 17 -12Q22 -10 21.6 -3H-9.6Q-11 -8 -9 -14Q-8 -20 ${f1(-10.6 + lean)} -31Z`, C, 3.4, 0.9);
    solid(g, "M-10 -3.4H22V0.4H7L5 -1.4H-1V0.8H-10Z", "#5b4530", 0.8, 0.6);
    knob(g, -1 + lean, -31, 9.8, 2.6, C, 0.6, 0.8);
    g.oval(-1 + lean, -30.8, 7.6, 1.8, "#4a3520", "", 0, 1);
    g.path(`M${f1(-9.6 + lean)} -26Q${f1(-1 + lean)} -23.4 ${f1(8 + lean)} -26`, "", "#8a6426", 0.9, 0.6);
    g.path(`M-7 -15Q-1 -13 ${f1(6 + bend)} -16M-6 -12.4Q0 -11 5 -13`, "", "#8a6426", 0.9, 0.55);
    g.path("M12 -10.4Q16.4 -9.6 18.4 -6.6", "", "#fbe9b0", 1.8, 0.8);
    g.path(`M${f1(-7 + lean * 0.6)} -22L-6 -16`, "", "#fbe9b0", 1.4, 0.6);
    g.restore();
  }
}
ENDS.clues = {
  // It ends here. It goes on behind it.
  *itself(r, d, prints) {
    r.to({ ex: 0, ey: 0, b: 0, sy: 1, gx: 0, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(400);
    const x0 = r.m.x;
    for (let i = 0; i < 3; i++) {
      prints.push(enter(r, new Print(r, x0 - (10 + i * 26) * d, -d, i % 2)));
    }
    yield r.w8(400);
    r.to({ gx: -7 * d, gy: 5, oL: 1.4, oR: 1.4 });
    r.kick({ ear: 8 });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      const s = i % 2 ? d : -d;
      const x = clamp(r.m.x + 34 * s, r.lo, r.hi);
      yield go(r, x, { v: 90, rate: 13, lean: 7 });
      prints.push(enter(r, new Print(r, r.m.x - 16 * s, s, i % 2)));
      r.to({ gx: -7 * s, gy: 6 });
      yield r.w8(380);
    }
    // Slowly it lifts one corner, and looks at what is on it.
    r.to({ gx: -4, gy: 7, oL: 1, oR: 1 });
    yield r.w8(500);
    r.to({ lx: 6, ly: -22, b: -6 });
    yield r.w8(700);
    r.burst("drop", 2, () => ({ x: 32, y: 96, vy: 10, g: 300, s: 0.6, life: 0.6 }));
    r.to({ oL: 1.7, oR: 1.7 });
    r.fx("bang", { x: 60, y: 10, vy: -14, s: 1.2, life: 0.8 });
    yield r.w8(900);
    r.to({ lx: 0, ly: 0, b: 0, gy: 0, gx: 7, oL: 0.6, oR: 0.6 });
    yield r.w8(450);
    r.to({ gx: -7 });
    yield r.w8(450);
  },
  // They were made by boots. Nobody is in them.
  *boots(r, d, prints) {
    r.to({ ex: 0, ey: 0, b: 0, sy: 1, gx: 6 * d, gy: 0, oL: 1.2, oR: 1.2 });
    const a = beast(r, edgeOf(r, d), r.base, [40, 8, 40, 60], drawBoots, { d: -d, stride: 34, legs: 430, flees: 330, sits: 99, tapA: 0, tapB: 0 }),
      x = clamp(r.m.x + 100 * d, 40, r.U - 40);
    let last = a.x,
      n = 0;
    slide(r, a, "x", x, 1700, glide);
    // Step by step, and every step leaves its mark.
    yield* until(r, () => {
      if (Math.abs(a.x - last) > 32) {
        last = a.x;
        prints.push(enter(r, new Print(r, a.x + 14 * d, -d, n++ % 2)));
      }
      return Math.abs(a.x - x) < 1.5;
    }, 8000);
    startled(r, { gx: 6 * d, gy: 2 });
    yield r.w8(700);
    // Is there anybody in there?
    yield go(r, clamp(a.x - 60 * d, r.lo, r.hi), { v: 50, rate: 8, lean: 8 });
    r.to({ b: 17 * d, gx: 6 * d, gy: 4, oL: 1, oR: 1 });
    yield r.tw("big", 1, 320);
    yield r.w8(800);
    a.shake = 2;
    r.kick({ b: 50 * d });
    S.pat();
    yield r.w8(700);
    yield r.tw("big", 0, 240);
    // Nobody. And while it tells you so...
    r.to({ b: 0, gx: 0, gy: 0, oL: 0.7, oR: 1 });
    yield r.w8(500);
    const taps = function* (k) {
      for (let i = 0; i < k; i++) {
        yield slide(r, a, i % 2 ? "tapB" : "tapA", 1, 80, out);
        slide(r, a, i % 2 ? "tapB" : "tapA", 0, 90, inn);
        S.pat();
        yield r.w8(110);
      }
    };
    for (const k of [2, 3]) {
      yield* taps(k);
      r.to({ gx: 8 * d, oL: 1.2, oR: 1.2, b: 5 * d });
      r.kick({ ear: 9 });
      // Not a movement.
      yield r.w8(800);
      r.to({ gx: -2 * d, oL: 0.8, oR: 0.8, b: 0 });
      yield r.w8(450);
    }
    // This time it looks from the corner of its eye.
    r.to({ gx: 7 * d, oL: 0.35, oR: 0.35, brow: 0.5 });
    yield r.w8(900);
    yield* taps(1);
    yield r.w8(350);
    // Well, if everybody knows anyway.
    r.to({ brow: 0, oL: 1.1, oR: 1.1 });
    for (let i = 0; i < 4; i++) {
      r.to({ b: (i % 2 ? 8 : -3) * d, sy: i % 2 ? 0.93 : 1.05, oL: 0, oR: 0, c: -1 });
      r.fx("note", off(r, a, rnd(-14, 14), 46, { vx: rnd(-14, 14), vy: -28, sway: 6, s: 0.9, life: 1.1 }));
      yield* taps(2);
    }
    r.to({ b: 4 * d, sy: 1, c: 0.5 });
    // Both heels together, in the air.
    slide(r, a, "click", 1, 230).then(() => slide(r, a, "click", 0, 230));
    r.later(230, () => r.fx("twinkle", off(r, a, 0, 46, { vy: 0, s: 1.1, life: 0.4 })));
    yield arc(r, a, a.x, r.base, 36, 480);
    glad(r);
    yield r.w8(600);
    a.leave(r);
    r.to({ gx: 6 * d, oL: 0.7, oR: 0.7, c: 0.5 });
    yield* nods(r, 2);
    yield r.w8(400);
  },
  // Small round ones, with claws.
  *cat(r, d, prints) {
    const c = cat(r, edgeOf(r, d), r.base, { d: -d });
    yield slide(r, c, "x", clamp(r.m.x + 96 * d, 30, r.U - 30), 900);
    r.to({ ex: 4 * d, ey: 4, b: 18 * d, gx: 6 * d, gy: 5 });
    yield r.tw("big", 1, 260);
    // Further. Further. Fur.
    yield go(r, c.x - 58 * d, { v: 40, rate: 7, lean: 12 });
    r.to({ gy: 2 });
    yield r.w8(500);
    r.to({ gy: -2, oL: 1.4, oR: 1.4, b: 12 * d });
    yield r.w8(700);
    r.kick({ ear: 14, sy: 4 });
    r.fx("bang", { x: 60, y: 8, vy: -14, s: 1.2, life: 0.8 });
    yield r.w8(600);
    // The witness is questioned.
    r.to({ b: 5 * d, sy: 1.04, oL: 0.8, oR: 0.8, brow: 0.6 });
    for (let i = 0; i < 2; i++) {
      r.kick({ b: 50 * d });
      r.fx("glyph", { x: 60 + 34 * d, y: 66, vx: 24 * d, vy: -26, s: 1.2, life: 0.8, n: 4, col: "#ffd23d" });
      yield r.w8(500);
      slide(r, c, "rot", 8 * d, 160).then(() => slide(r, c, "rot", 0, 160));
      yield r.w8(400);
    }
    // It says nothing. It bats the glass instead.
    c.joy = true;
    slide(r, c, "kx", 1.14, 90).then(() => slide(r, c, "kx", 1, 160));
    r.tw("ma", -26 * d, 90);
    r.kick({ b: -90 * d });
    yield r.w8(220);
    r.tw("ma", 0, 300);
    startled(r, { gx: 6 * d });
    yield r.w8(500);
    r.tw("big", 0, 250);
    glad(r, { bl: 0.5, b: 8 * d });
    r.burst("heart", 2, (i) => off(r, c, -8 + i * 16, 68, { vy: -28, sway: 5, s: 0.9, life: 1.1 }));
    yield r.w8(800);
    r.to({ bl: 0 });
    c.d = d;
    c.goesOff(d);
    for (let i = 0; i < 5; i++) {
      prints.push(enter(r, new Print(r, c.x + 10 * d, d, i % 2)));
      yield r.w8(160);
    }
  },
};
CLIPS.clues = function* (r) {
  const d = yield* stage(r, 330);
  r.to({ gy: 6, gx: 5 * d, oL: 0.8, oR: 0.8 });
  const n = 9,
    prints = [],
    step = Math.min(32, (roomAt(r, d) - 60) / n);
  for (let i = 0; i < n; i++) {
    prints.push(enter(r, new Print(r, r.m.x + (46 + i * step) * d, d, i % 2)));
    yield r.w8(40);
  }
  r.kick({ ear: 9 });
  r.fx("bang", { x: 60, y: 10, vy: -14, s: 1, life: 0.7 });
  r.to({ oL: 1.3, oR: 1.3, ear: 1 });
  yield r.w8(700);
  Object.assign(r.m, { ma: 0, mx: 0, my: 0, big: 0, side: d });
  r.setProp("lens");
  yield r.w8(350);
  // First a look at you.
  r.to({ ex: -8, ey: 8 });
  yield r.tw("big", 1, 420);
  yield r.w8(500);
  for (const s of [-6, 6, 0]) {
    r.to({ gx: s });
    yield r.w8(330);
  }
  r.blink();
  yield r.w8(400);
  // Then after them, bent down.
  r.to({ ex: 6 * d, ey: 10, sy: 0.84, b: 14 * d, gx: 7 * d, gy: 6 });
  const follow = function* () {
    for (const p of prints) {
      const x = clamp(p.x - 30 * d, r.lo, r.hi);
      if (Math.abs(x - r.m.x) > 4) {
        r.dir = Math.sign(x - r.m.x);
        r.rate = 12;
        r.to({ ga: 0.6 });
        yield r.tw("x", x, Math.abs(x - r.m.x) * 11, lin);
        r.to({ ga: 0 });
      }
      if (prints.indexOf(p) % 3 === 1) {
        // Closer.
        r.to({ b: 22 * d, sy: 0.76 });
        r.fx("bubble", { x: 30, y: 84, vx: rnd(-10, 10), vy: -26, sway: 5, s: 0.6, life: 1.4 });
        yield r.w8(420);
        r.to({ b: 14 * d, sy: 0.84 });
      }
    }
  };
  yield* follow();
  yield r.w8(400);
  r.tw("big", 0, 300);
  yield* ends(r, "clues", d, prints);
  // The case is closed. Nothing to see here.
  r.to({ pr: 0, gx: 0, gy: 0, ex: 0, ey: 0, b: 0, sy: 1, oL: 1, oR: 1 });
  yield r.w8(200);
  r.setProp("");
  prints.forEach((p, i) => r.later(i * 50, () => p.leave()));
  r.to({ ga: 0.5, bl: 0.5 });
  for (let i = 0; i < 6; i++) {
    r.kick({ lx: i % 2 ? 60 : -60 });
    yield r.w8(110);
  }
  r.to({ ga: 0, bl: 0, oL: 0, oR: 0, c: -1 });
  r.fx("note", { x: 92, y: 56, vx: 12, vy: -24, sway: 5, s: 0.9, life: 1.2 });
  yield r.w8(700);
  rest(r);
};
// ---- the ninja ----

// A star of folded paper. It sticks in the glass of the screen.
class PaperStar extends Actor {
  constructor(r, x, y, to) {
    super(x, y);
    this.calm = true;
    this.from = [x, y];
    this.to = to;
    this.t = 0;
    this.rot = 0;
    this.k = 0.5;
    this.hit = false;
    this.col = pick(["#8f98b8", "#ff8fa6", "#7fa3ff"]);
    this.stays = ["calm", "held", "drop", "fall", "thrown"];
    this.held = () => {};
    this.life = rnd(2.4, 3.6);
  }
  size() {
    return [44, 44, 44, 44];
  }
  step(dt, r) {
    this.t += dt;
    if (this.lying) {
      this.rot += (this.flat - this.rot) * (1 - Math.exp(-dt * 14));
      return;
    }
    if (this.vy !== undefined) {
      this.vy -= 1200 * dt;
      this.y += this.vy * dt;
      this.rot += 260 * dt;
      if (this.y < r.base + 13 * this.k) {
        // On its points. Once more up, and then it lies there and fades.
        S.pat();
        this.y = r.base + 13 * this.k;
        if (this.bounced) {
          this.lying = true;
          this.flat = Math.round((this.rot - 45) / 90) * 90 + 45;
          this.shrink = 1;
        } else this.vy *= -0.28;
        this.bounced = true;
      }
      return;
    }
    if (!this.hit) {
      const p = Math.min(1, this.t / 0.3);
      this.x = mix(this.from[0], this.to[0], p);
      this.y = mix(this.from[1], this.to[1], p) + Math.sin(p * Math.PI) * 20;
      this.rot += 1500 * dt;
      this.k = 0.5 + p * 0.5;
      if (p === 1) {
        this.hit = true;
        this.t = 0;
        S.pat();
      }
    } else if (this.t > this.life) this.vy = 0;
  }
  leave() {
    if (this.hit && this.vy === undefined) this.vy = 0;
    this.leaving = true;
  }
  paint(g) {
    if (this.hit && this.vy === undefined) {
      g.path("M-8 -9L-17 -20M9 -7L21 -13M7 9L15 21M-9 7L-20 12", "", WH, 1.4, 0.75 * clamp(1.2 - this.t * 3, 0, 1));
      g.turn(Math.sin(this.t * 40) * 9 * Math.exp(-this.t * 7), 0, 0);
    }
    g.turn(this.rot, 0, 0);
    g.size(this.k, this.k);
    // Folded from two strips: four points, each with a bright and a dark half.
    for (let i = 0; i < 4; i++) {
      g.save();
      g.turn(i * 90, 0, 0);
      const c = i % 2 ? "#f6f2ea" : this.col;
      solid(g, "M-5.4 -5.4L0 -20L5.4 -5.4L0 0Z", c, 1.4, 0.7);
      g.path("M0 -20L5.4 -5.4L0 0Z", "#2b2740", "", 0, 0.16);
      g.path("M-5.4 -5.4L5.4 -5.4", "", "#2b2740", 0.6, 0.3);
      g.restore();
    }
    g.path("M-5.4 -5.4L5.4 5.4M5.4 -5.4L-5.4 5.4", "", "#2b2740", 0.7, 0.35);
  }
}
// Gone, in the smoke.
function* melts(r) {
  r.m.qv = 92;
  r.tw("qx", 0.1, 130, inn);
  yield r.tw("qy", 0.1, 130, inn);
  r.v.h = 150;
  r.to({ h: 150 });
  r.m.qx = r.m.qy = 1;
}
ENDS.vanish = {
  *works(r, d) {
    yield* melts(r);
    yield r.w8(1300);
    // A pair of eyes here, and over there.
    const spots = [clamp(r.m.x + 190 * d, r.lo, r.hi), clamp(r.m.x - 120 * d, r.lo, r.hi), clamp(r.m.x + 90 * d, r.lo, r.hi)];
    for (const [i, x] of spots.entries()) {
      r.m.x = x;
      r.to({ h: i === 2 ? 0 : 22, gx: i % 2 ? -7 : 7, oL: 1.1, oR: 1.1, sy: 1, brow: 0 });
      if (i === 2) break;
      yield r.w8(650);
      r.to({ h: 150 });
      yield r.w8(380);
    }
    r.v.h = r.g.h = 0;
    r.w.h = 0;
    r.m.qv = 92;
    r.m.qx = r.m.qy = 0.12;
    slipsOut(r, 300);
    poof(r, 14);
    r.kick({ sy: 6 });
    r.jump(260);
    r.tw("turn", 2, 380);
    yield r.w8(420);
    r.m.turn = 0;
    yield* FLOURISH.ninjaPose(r);
    yield r.w8(300);
  },
  *fails(r, d) {
    // Where is it? There it is.
    r.to({ sy: 0.7, h: 10 });
    for (let i = 0; i < 3; i++) {
      yield r.w8(260);
      r.burst("puff", 3, () => ({ x: 60 + rnd(-34, 34), y: rnd(60, 106), vx: rnd(-30, 30), vy: -26, s: 1.2, grow: 0.5, life: 0.7 }));
    }
    r.to({ h: 0, sy: 0.9, oL: 0.3, oR: 0.3, brow: 0 });
    yield r.w8(600);
    for (let i = 0; i < 4; i++) {
      r.squeeze = i % 2 === 0;
      r.kick({ sy: -3, b: 50 });
      r.fx("puff", { x: 86, y: 92, vx: 40, vy: -8, s: 0.5, grow: 0.4, life: 0.5 });
      yield r.w8(230);
    }
    r.squeeze = false;
    r.to({ sy: 1, oL: 1.2, oR: 1.2, gx: 6 });
    yield r.w8(500);
    r.to({ gx: -6 });
    yield r.w8(500);
    // Then on foot.
    r.hurry = true;
    yield go(r, clamp(r.m.x + 150 * d, r.lo, r.hi), { v: 260, rate: 28, lean: 13 });
    r.hurry = false;
  },
  // A very old trick.
  *log(r, d) {
    const x0 = r.m.x;
    yield* melts(r);
    const l = put(r, x0, r.base, [40, 4, 40, 60], (g) => {
      g.path("M-18 0V-46Q-18 -50 0 -50Q18 -50 18 -46V0Z", "#a9744a", "#5e3a1e", 2.2, 1);
      g.oval(0, -47, 18, 5.4, "#e8c08a", "#5e3a1e", 1.8, 1);
      g.oval(0, -47, 9, 2.6, "", "#b5875a", 1.4, 1);
      g.path("M-10 -36V-12M8 -32V-6M-2 -24V-4", "", "#7d5230", 1.6, 1);
      g.path("M-19 -34Q0 -28 19 -34V-27Q0 -21 -19 -27Z", "#d8394f", "#9c2236", 1.4, 1);
      g.path("M18 -31L32 -36M18 -30L31 -26", "", "#d8394f", 4, 1);
    });
    l.ky = 0.8;
    slide(r, l, "ky", 1, 300, spring2);
    yield r.w8(1100);
    // Logs do not have eyes, as a rule. They do not look around, either.
    const eyes = put(r, x0, r.base + 22, [20, 10, 20, 10], (g, a) => {
      for (const s of [-1, 1]) {
        g.oval(7 * s, 0, 5, 6 * a.o, WH, "#5e3a1e", 1.4, 1);
        if (a.o > 0.4) g.oval(7 * s + a.gx, 0, 2.2, 3.2 * a.o, INK, "", 0, 1);
      }
    }, { o: 0.05, gx: 0 });
    yield slide(r, eyes, "o", 1, 160);
    for (const q of [-2.4, 2.4, 0]) {
      yield slide(r, eyes, "gx", q, 120);
      yield r.w8(380);
    }
    yield slide(r, eyes, "o", 0.05, 90);
    yield slide(r, eyes, "o", 1, 90);
    yield r.w8(300);
    yield slide(r, eyes, "o", 0.05, 90);
    eyes.gone = true;
    // All clear. It was in there the whole time, and now it is on top of it.
    l.shake = 4;
    S.pat();
    r.to({ h: 0, oL: 1.1, oR: 1.1, sy: 1.12, gx: 0 }, 1.6);
    r.burst("bit", 5, () => ({ x: 60 + rnd(-16, 16), y: 60, vx: rnd(-80, 80), vy: rnd(-190, -110), g: 620, vr: rnd(-400, 400), col: "#a9744a", s: rnd(0.8, 1.3), life: 0.8 }));
    yield r.fn("path", 480, (p) => { r.m.y = 46 * p + 44 * Math.sin(p * Math.PI); }, lin);
    S.pat();
    l.ky = 0.86;
    slide(r, l, "ky", 1, 260, spring2);
    r.kick({ sy: -4 });
    r.to({ sy: 1 });
    yield* looksAround(r, 320);
    // Rather narrow, up here.
    r.squeeze = true;
    for (let k = 0; k < 4; k++) {
      r.to({ b: k % 2 ? 11 : -11, sy: k % 2 ? 1.12 : 0.94 }, 1.4);
      l.shake = 2;
      yield r.w8(170);
    }
    r.squeeze = false;
    r.to({ b: 8 * d, sy: 1.1 });
    const x1 = r.m.x;
    yield r.fn("path", 440, (p) => {
      r.m.x = clamp(mix(x1, x1 + 78 * d, p), r.lo, r.hi);
      r.m.y = 46 * (1 - p * p) + 34 * Math.sin(p * Math.PI);
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -5 });
    dust(r, 3);
    open(r, { gx: -6 * d, gy: 2, b: 0, sy: 1 });
    yield r.w8(500);
    // It bows to it. It was a good stand-in.
    r.to({ b: -13 * d, sy: 0.92, oL: 0, oR: 0, c: 0.6 });
    yield r.w8(700);
    r.to({ b: 0, sy: 1 });
    l.leave(r);
    yield* FLOURISH.ninjaPose(r);
    yield r.w8(200);
  },
};
CLIPS.vanish = function* (r) {
  const d = freeSide(r);
  // Nobody has seen it. It sneaks.
  r.to({ sy: 0.66, oL: 0.6, oR: 0.6, b: 9 * d, gx: 6 * d });
  yield go(r, clamp(r.m.x + 60 * d, r.lo, r.hi), { v: 46, rate: 6, lean: 10, sy: 0.66 });
  yield r.w8(400);
  r.to({ gx: 0, b: 0, sy: 1.05, oL: 1.1, oR: 1.1 });
  yield r.w8(300);
  // Oh.
  yield* FLOURISH.ninjaPose(r);
  // Three stars.
  for (let i = 0; i < 3; i++) {
    const x = clamp(r.m.x + [-150, 130, 10][i] + rnd(-30, 30), 40, r.U - 40),
      y = clamp(r.fl + [150, 210, 260][i] + rnd(-20, 20), 60, r.Hh - 40);
    r.to({ gx: clamp((x - r.m.x) / 18, -8, 8), gy: -6, b: -7 * Math.sign(x - r.m.x) });
    yield r.w8(130);
    r.kick({ b: 120 * Math.sign(x - r.m.x), ear: 10 });
    enter(r, new PaperStar(r, r.m.x + 24, r.fl + 70, [x, y]));
    S.glide();
    yield r.w8(230);
  }
  r.to({ gx: 0, gy: 0, b: 0 });
  yield r.w8(450);
  r.to({ oL: 0.6, oR: 0.6, brow: 0.6, sy: 0.9 });
  yield r.w8(400);
  poof(r, 18, 1.2);
  yield* ends(r, "vanish", d);
  rest(r);
};
