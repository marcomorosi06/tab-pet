// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Whoever does not come every day: at night, when it gets cold, on one night of the year, or only to somebody who is dressed for it. They can do everything
// that the others can, see deeds.js. What is in here is only what is different about them.

// ---- two who have not been here before ----

// Off the ground with both feet, and down again. As long as it touches the ground it stays where it is, and in the air it makes up for that. Returns how far it
// is from where it should be, how high up it is, and how far through the jump: 0 on the ground.
function boundOf(a, high) {
  const DOWN = 0.36,
    t = ((a.phase % 1) + 1) % 1,
    far = a.walk * clamp(Math.abs(a.speed) / Math.max(0.6, a.pacing || 1), 0, 96);
  if (t < DOWN) return [(DOWN / 2 - t) * far, 0, 0, a.walk * Math.sin((t / DOWN) * Math.PI)];
  const u = (t - DOWN) / (1 - DOWN);
  return [(DOWN * u - DOWN / 2) * far, 4 * u * (1 - u) * high * a.walk * (0.7 + 0.5 * a.fast), u, 0];
}
// flat: how far it has made itself small, with its ears on its back.
function drawRabbit(g, a) {
  const C = "#cdb594",
    K = "#80684c",
    P = "#f7ecdc",
    [dx, up, u, low] = boundOf(a, 13),
    air = Math.max(u ? Math.sin(u * Math.PI) * a.walk : 0, a.fly2 * 0.8),
    flat = Math.max(a.flat || 0, a.fast * 0.35),
    reach2 = u ? mix(-1, 1, u) * a.walk : 0, // pushes off, and gets ready to land
    bend = low * 2.4 + flat * 3,
    hip = [-9, -12 + bend * 0.6],
    chest = [8, -12.6 + bend * 0.8],
    hx = mix(15, 18, flat) + a.hx * 0.6,
    hy = mix(-26, -15, flat) + bend * 0.3 + a.hy * 0.4,
    sniff = Math.sin(a.age * 15) * 0.5 * (Math.sin(a.age * 1.1) > 0 ? 1 : 0),
    back = clamp(-a.ear * 1.5 + a.tail[1] * 0.5, -26, 50) + flat * 52 + air * 14;
  g.move(dx, -up);
  g.turn(-reach2 * 7 * air, 0, -12);
  // An ear is two pieces, and the upper one comes after the lower one.
  const ear = (x, more) => {
    const p = ((-96 - back * 0.8 + more) * Math.PI) / 180,
      q = ((-96 - back * 1.25 + more * 1.6 - a.tail[2] * 0.6) * Math.PI) / 180,
      at = [[hx + x, hy - 4], [hx + x + Math.cos(p) * 10, hy - 4 + Math.sin(p) * 10]];
    at.push([at[1][0] + Math.cos(q) * 10.4, at[1][1] + Math.sin(q) * 10.4]);
    solid(g, strand(at, [4, 8, 2]), C, 1.2, 0.8);
    g.path(strand([[mix(at[0][0], at[1][0], 0.4), mix(at[0][1], at[1][1], 0.4)], at[1], [mix(at[1][0], at[2][0], 0.7), mix(at[1][1], at[2][1], 0.7)]], [1.6, 3.6, 1]), "#e9b7ab", "", 0, 0.9);
  };
  const foot = (x, y, back2, far) => {
    // The long one behind, and the short one in front.
    const s = back2 ? air * (reach2 < 0 ? 1 : -0.5) : air * (reach2 > 0 ? 1 : 0.2);
    if (back2) skin(g, [[`M${x} ${y}Q${f1(x - 5 - 5 * s)} ${f1(-6 - 2 * air)} ${f1(x - 3 - 9 * s)} ${f1(-2.4 + 2 * air)}L${f1(x + 8 - 9 * s)} ${f1(-2.4 + 5 * air * Math.max(0, s))}`, 4.8]], far ? tone(C, "#3b2340", 0.14) : C, K, 1);
    else skin(g, [[`M${x} ${y}L${f1(x + 1 + 8 * s)} ${f1(-2.4 - 2.6 * air * (reach2 > 0 ? 1 : 0))}`, 4.4]], far ? tone(C, "#3b2340", 0.14) : C, K, 1);
  };
  ear(1, 12);
  foot(-6, -9, true, true);
  foot(11, -9, false, true);
  knob(g, hip[0] - 11.4, hip[1] - 1 - air * 2, 4.4, 4.4, P, 1.2, 0.7);
  g.lump(hip[0], hip[1], 11 + air * 1.6, 10.4 - air);
  g.limb(`M${hip[0]} ${f1(hip[1])}Q0 ${f1(hip[1] - 4)} ${chest[0]} ${f1(chest[1])}`, 16);
  g.limb(`M${chest[0]} ${f1(chest[1] - 2)}L${f1(hx - 2)} ${f1(hy + 2)}`, 10);
  g.lump(hx, hy, 8.8, 7.4);
  g.body(C, 2.4, 0.85, "", 1);
  g.path(`M-6 ${f1(hip[1] + 8.4)}Q4 ${f1(hip[1] + 9.6)} 13 ${f1(chest[1] + 3)}`, "", P, 3.4, 0.9);
  // What it sits on.
  g.path(`M${f1(hip[0] + 3)} ${f1(hip[1] - 7)}Q${f1(hip[0] + 11)} ${f1(hip[1] - 2)} ${f1(hip[0] + 7)} ${f1(hip[1] + 6)}`, "", K, 1.1, 0.5);
  foot(-9, -8, true, false);
  foot(8, -8, false, false);
  ear(-2.4, 0);
  g.oval(hx + 6, hy + 2.6, 3.6, 2.8, P, "", 0, 0.9);
  peep(g, [[hx + 3.2, hy - 1]], 1.8, 2.5, { lid: a.lid, joy: a.joy });
  g.oval(hx + 8.8, hy + 0.8 + sniff, 1.7, 1.3, "#d98a86", "", 0, 1);
  g.path(`M${f1(hx + 6.6)} ${f1(hy + 2.4)}L${f1(hx + 14)} ${f1(hy + 1 + sniff * 2)}M${f1(hx + 6.4)} ${f1(hy + 3.2)}L${f1(hx + 13)} ${f1(hy + 5 - sniff * 2)}`, "", K, 0.7, 0.5);
}

// A cushion full of pins with a face at one end. Every pin has two places: one while it walks, and one while it is a ball.
const PRICKLES = [];
for (let i = 0; i < 28; i++) {
  const ball = ((150 + (i * 360) / 28) * Math.PI) / 180,
    far = i % 2 ? 18.6 : 14.8;
  let x, y;
  if (i < 19) {
    // Over its back, from its tail to its forehead.
    const p = ((158 + (i * 162) / 18) * Math.PI) / 180,
      k = i % 2 ? 1.17 : 1;
    x = -4 + Math.cos(p) * 20 * k;
    y = -12.6 + Math.sin(p) * 15 * k * (Math.sin(p) > 0 ? 0.7 : 1);
  } else if (i < 24) {
    // Down behind its ear.
    x = mix(14, 5, (i - 18) / 6) + (i % 2 ? 2.6 : -0.6);
    y = mix(-22, -5, (i - 18) / 6);
  } else {
    x = mix(5, -19, (i - 23) / 5);
    y = -4.6;
  }
  PRICKLES.push([x, y, Math.cos(ball) * far, -15.4 + Math.sin(ball) * far]);
}
function drawHedgehog(g, a) {
  const c = clamp(a.curl || 0, 0, 1),
    o = 1 - c,
    C = "#8f735c",
    K = "#57412f",
    F = "#efdabb",
    D = "#c9a47c",
    bob = bounces(a, 1.2) * o,
    hx = mix(14, 4, c) + a.hx * 0.5 * o,
    hy = mix(-12, -14, c) + a.hy * 0.4 * o + Math.sin(a.age * 9) * 0.3 * o,
    at = ([x0, y0, x1, y1]) => [mix(x0, x1, c), mix(y0, y1, c) - bob];
  g.turn(waddle(a, 2.4) * o, 0, 0);
  for (const [x, i, far] of [[-13, 0.5, 1], [6, 0, 1], [-9, 0, 0], [10, 0.5, 0]]) {
    const [u, v] = footAt(a.phase + i, 9 * a.walk, 3 * a.walk);
    if (o > 0.1) tube(g, `M${x} -8L${f1(x + u * o)} ${f1(mix(-2, -8, c) - v)}`, 4.2 * Math.min(1, o * 1.6), far ? tone(D, "#3b2340", 0.16) : D, 0.7);
  }
  if (o > 0.12) {
    g.lump(-3, -7.6 - bob, 16 * o + 2, 5.4);
    g.lump(hx, hy - bob, 8.6 * o, 7.8 * o);
    g.limb(`M${f1(hx + 2)} ${f1(hy + 1 - bob)}L${f1(hx + 10.6 * o)} ${f1(hy + 3 * o - bob)}`, 6.4 * o);
    g.body(F, 1.6, 0.8, "", 1);
  }
  const line = PRICKLES.map((p, i) => `${i ? "L" : "M"}${at(p).map(f1).join(" ")}`).join("");
  solid(g, `${line}Z`, C, 3, 0.8);
  // A few of them stand in the middle.
  let d = "";
  for (const [u, v] of [[-14, -12], [-9, -19], [-6, -11], [-1, -21], [1, -14], [7, -18]]) {
    const q = Math.atan2(v + 12, u + 2) * (1 - 0) - c * 0.5,
      x = mix(u, u * 0.8 + 1, c),
      y = mix(v, v - 0.4, c) - bob;
    d += `M${f1(x)} ${f1(y)}L${f1(x + Math.cos(q) * 5)} ${f1(y + Math.sin(q) * 5)}`;
  }
  g.path(d, "", K, 1.5, 0.75);
  if (o > 0.3) {
    knob(g, hx - 2.4, hy - 6.6 * o - bob, 3 * o, 3.2 * o, D, 1, 0.7);
    peep(g, [[hx + 3.4 * o, hy - 1.6 * o - bob]], 1.6, 2.1, { lid: a.lid, joy: a.joy });
    g.path(`M${f1(hx + 4 * o)} ${f1(hy + 5 * o - bob)}Q${f1(hx + 7 * o)} ${f1(hy + 6 * o - bob)} ${f1(hx + 9 * o)} ${f1(hy + 4.6 * o - bob)}`, "", "#a5794f", 1, 0.9);
  }
  if (o > 0.12) g.oval(hx + 14 * o, hy + 2.6 * o - bob, 2.3 * Math.min(1, o * 1.5), 2 * Math.min(1, o * 1.5), INK, "", 0, 1);
}

// ---- what they do all by themselves ----

// Whoever has a house, or pins, or wings, uses them. These run in every frame, for as long as that one is here.
const shut = (w) => Clock.now < (w.scared || 0) || w.dangles || w.falls;
const HABITS = {
  goose(w, dt) {
    const low = w.sees && w.sees[1] - w.y < 26 && Math.abs(w.sees[0] - w.x) < 130;
    w.neck = nears(w.neck, w.dozes || w.hiss || low ? 1 : 0, 7, dt);
    if (w.dangles || w.falls) w.flap = 0.5 + 0.5 * Math.sin(w.age * 26);
    else if (w.flaps) w.flap = 0;
    w.flaps = !!(w.dangles || w.falls);
  },
  tortoise(w, dt) {
    w.tuck = nears(w.tuck, shut(w) ? 1 : w.dozes ? 0.9 : 0, shut(w) ? 18 : 3, dt);
  },
  hedgehog(w, dt) {
    w.curl = nears(w.curl, shut(w) || w.dozes ? 1 : 0, shut(w) ? 17 : 5, dt);
  },
  rabbit(w, dt) {
    w.flat = nears(w.flat, w.dozes ? 1 : Clock.now < (w.scared || 0) ? 0.8 : 0, 8, dt);
  },
  owl(w, dt) {
    const air = w.fly || w.falls || w.dangles;
    w.flap2 = air ? 0.5 + 0.5 * Math.sin(w.age * 23) : nears(w.flap2, 0, 9, dt);
    // It turns its head as far as it wants to.
    if (w.age > (w.tilts || 0)) {
      w.tilts = w.age + rnd(1.6, 4);
      w.tiltTo = Math.random() < 0.5 ? 0 : pick([-15, 15, 22]);
    }
    w.tilt = nears(w.tilt, w.dozes || air ? 0 : w.tiltTo || 0, 9, dt);
  },
  crab(w, dt) {
    w.claw = nears(w.claw || 0, w.joy ? 0.5 + 0.5 * Math.sin(w.age * 11) : Math.max(w.paw || 0, shut(w) ? 1 : 0), 14, dt);
  },
  visitor(w, dt) {
    w.nod = nears(w.nod, w.joy ? Math.sin(w.age * 9) * 6 : 0, 9, dt);
  },
};
// It says something. The others do that in speaks().
Object.assign(SAYS, {
  *goose(r, w) {
    w.hiss = false;
    yield* honks2(r, [w], 2, 150);
  },
  *owl(r, w) {
    // Hoo. Hoo-hoo.
    for (const s of [0.9, 0.6]) {
      w.sqV = 1.8;
      r.fx("note", off(r, w, 10 * w.d, 40, { vx: 12 * w.d, vy: -20, sway: 5, s, life: 1 }));
      yield r.w8(300);
    }
  },
  *crab(r, w) {
    for (let i = 0; i < 2; i++) {
      yield slide(r, w, "paw", 1, 90);
      S.pat();
      yield slide(r, w, "paw", 0.2, 90);
    }
    slide(r, w, "paw", 0, 120);
  },
  *spirit(r, w) {
    w.sqV = 2;
    r.fx("dash", off(r, w, 22, 40, { vx: 60, vy: -6, s: 0.6, life: 0.3 }));
    r.fx("dash", off(r, w, -22, 40, { vx: -60, vy: -6, s: 0.6, life: 0.3 }));
    yield r.w8(380);
  },
  *visitor(r, w) {
    // It thinks that is how one does it here.
    w.joy = true;
    yield r.w8(520);
    w.joy = false;
  },
});

// ---- and who they are ----

// when: how likely it is that they come just now, next to 1 for a cat. shy2: it hides in itself when something frightens it, and for how long.
const DARK = () => day.known && (day.hour >= 20 || day.hour < 6);
Object.assign(FOLK, {
  hedgehog: { v: 46, run: 150, bold: 0.3, weight: 0.3, nose: [27, 9], head: [15, 24], nibbles: 0.6, naps: 0.7, hides: 0.4, rubs: 0.3, small: 1, shy2: [1400, 2600], brings: "leaf", eats: "acorn", when: () => (SEASON.winter() ? 0.05 : SEASON.autumn() ? 1.3 : DARK() ? 1 : 0.35), make: (r, x, d) => beast(r, x, r.base, [34, 6, 34, 40], drawHedgehog, { d, curl: 0, stride: 17, tempo: 4, sits: 99, legs: 900, flees: 150, habit: HABITS.hedgehog }) },
  rabbit: { v: 96, run: 400, bold: 0.3, weight: 0.45, nose: [25, 25], head: [15, 36], nibbles: 1.1, hides: 0.5, naps: 0.5, circles: 0.6, plays: 0.6, follows: 0.3, shy2: [500, 1000], brings: "daisy", eats: "carrot", when: () => (SEASON.spring() ? 1.5 : 0.5), make: (r, x, d) => beast(r, x, r.base, [40, 6, 40, 62], drawRabbit, { d, flat: 0, stride: 44, tempo: 2.9, sits: 99, legs: 900, flees: 400, habit: HABITS.rabbit }) },
  goose: { v: 58, run: 220, bold: 1.1, weight: 0.85, nose: [33, 38], head: [16, 58], nibbles: 0.8, naps: 0.4, follows: 0.8, plays: 0.3, circles: 0.3, hisses: 1.6, brings: "daisy", eats: "bread", when: () => (dressed.name === "centurion" ? 1.8 : 0.45), make: (r, x, d) => goose(r, x, { d, k: 0.86, legs: 900, flees: 220, habit: HABITS.goose }) },
  tortoise: { v: 15, run: 24, bold: 0.5, weight: 1.2, nose: [40, 24], head: [32, 32], nibbles: 0.9, naps: 0.8, slow: 1, shy2: [1800, 3000], brings: "daisy", eats: "leaf", when: () => (SEASON.winter() ? 0.05 : dressed.name === "socrates" ? 1.6 : SEASON.summer() ? 0.8 : 0.35), make: (r, x, d) => beast(r, x, r.base, [46, 10, 48, 66], drawTortoise, { d, tuck: 0, stride: 17, k: 0.86, legs: 90, flees: 34, sits: 99, high: 0, board: false, cool: false, wreath: false, habit: HABITS.tortoise }) },
  owl: { v: 40, run: 90, bold: 0.5, weight: 0.35, nose: [8, 26], head: [0, 40], flies: 1, climbs: 1.2, naps: 0.3, rides: 0.7, small: 1, brings: "twig", eats: "cheese", when: () => (DARK() ? (dressed.name === "zeus" || dressed.name === "socrates" ? 2 : 1.3) : 0), make: (r, x, d) => owl(r, x, r.base + 230, { d, k: 0.92, legs: 900, fly: true, bare2: true, square: true, rises: true, tiltTo: 0, habit: HABITS.owl }) },
  crab: { v: 70, run: 210, bold: 0.6, weight: 0.25, nose: [24, 18], head: [0, 34], paws: 1.2, hides: 0.8, circles: 0.5, plays: 0.4, small: 1, brings: "pebble", eats: "fish", when: () => (dressed.name === "pirate" ? 1.6 : SEASON.summer() ? 0.7 : 0.08), make: (r, x, d) => beast(r, x, r.base, [38, 4, 38, 46], drawCrab2, { d, claw: 0, stride: 14, tempo: 6, k: 0.9, sits: 99, legs: 900, flees: 240, square: true, onHead2: null, habit: HABITS.crab }) },
  spirit: { v: 62, run: 170, bold: 0.5, weight: 0, nose: [15, 40], head: [0, 62], hides: 1.4, plays: 0.7, circles: 0.8, follows: 0.8, brings: "cookie", eats: "cookie", when: () => (SEASON.spooky() ? (DARK() ? 2.4 : 0.9) : day.known && day.hour === 0 ? 0.25 : 0), make: (r, x, d) => spirit(r, x, r.base, { d, k: 0.8, legs: 900, flees: 170, square: true }) },
  visitor: { v: 52, run: 190, bold: 0.4, weight: 0.3, nose: [16, 26], head: [0, 34], hides: 0.7, plays: 0.5, follows: 0.7, circles: 0.4, small: 1, brings: "pebble", eats: "cookie", when: () => (dressed.name === "astronaut" ? 1.8 : 0.03), make: (r, x, d) => beast(r, x, r.base, [34, 8, 34, 70], drawVisitor, { d, nod: 0, look: 0, helmet: false, stride: 13, sits: 99, legs: 900, flees: 190, square: true, habit: HABITS.visitor }) },
});
Object.assign(NAPES, { hedgehog: [-3, 25, 0], rabbit: [8, 25, 48], goose: [4, 27, 20], tortoise: [-2, 34, 0], owl: [0, 36, 0], crab: [0, 21, 0], spirit: [0, 58, 0], visitor: [0, 31, 0] });
Object.assign(HUNTS, { owl: ["mouse"], goose: ["pup", "cat"] });
HUNTS.pup.push("rabbit");
Object.assign(TREATS, {
  carrot(g) {
    solid(g, "M-9 -3.4Q-11 1 -8 3.4Q4 3 13 -0.4Q4 -4.4 -9 -3.4Z", "#ef8f45", 1.4, 0.9);
    g.path("M-4 -3L-3 0M1 2.6L2 0", "", "#c46a2a", 1, 0.8);
    g.path("M-9.6 -1Q-15 -6 -17 -3M-10 0.4H-18M-9.6 1.4Q-14 5 -16.4 4", "", "#6f9e5c", 2, 1);
  },
});
for (const [d, b] of [[drawHedgehog, [18, 28, 0.7]], [drawRabbit, [20, 40, 1]], [drawGoose, [27, 62, 1.4]], [drawTortoise, [28, 36, 1.6]], [drawOwl, [16, 38, 0.7]], [drawCrab2, [28, 28, 0.6]], [drawSpirit, [16, 60, 0.2]]]) BULK.set(d, b);

// A goose is not afraid of anybody. It makes itself long and low, and comes nearer, and Tab goes back, step by step, until it has had enough of that.
DEEDS.hisses = { fits: (c, r) => (c.q.hisses && trusts(c.w) < 1.2 && !c.hissed ? c.q.hisses * (c.fed ? 0.2 : 0.8) : 0), *does(r, c) {
  const { w } = c,
    s = Math.sign(r.m.x - w.x) || 1,
    room = clearAt(r, s);
  c.hissed = true;
  yield* gets(r, w, r.m.x - s * 128, 1.2);
  w.d = s;
  w.hiss = true;
  w.sees = [r.m.x, r.fl + 34];
  c.eyes.how = WORRIED;
  yield r.w8(420);
  const steps = Math.min(3, Math.floor((room - 20) / 44));
  for (let i = 0; i < steps && !w.gone; i++) {
    // Sss.
    slide(r, w, "beak", 1, 90);
    r.burst("dash", 2, (k) => off(r, w, 44 * w.k * s, 30 + k * 8, { vx: 90 * s, vy: k ? -18 : 10, s: 0.6, life: 0.22 }));
    const goes = slide(r, w, "x", w.x + 44 * s, 420, ambles);
    yield r.w8(150);
    c.eyes.ends();
    r.kick({ sy: -3, ear: 9 });
    yield go(r, clamp(r.m.x + 44 * s, r.lo, r.hi), { v: 130, rate: 16, gx: -7 * s, oL: 1.3, oR: 1.3, brow: -0.6 });
    yield goes;
    slide(r, w, "beak", 0.15, 160);
    c.eyes = follows2(r, w, WORRIED);
    yield r.w8(rnd(260, 520));
  }
  w.beak = 0;
  if (feelsLike("fear") < 0.5 && Math.random() < 0.6) {
    // That will do. It can make itself large, too, and it says boo without saying it.
    c.eyes.ends();
    r.to({ sy: 0.84, gx: -6 * s, brow: 0.7, oL: 0.9, oR: 0.9 });
    yield r.w8(330);
    r.to({ sy: 1.16, ax: -20, ay: -26, ex: 20, ey: -26, ear: 1.1, brow: 1, b: -8 * s }, 1.4);
    S.crush();
    yield r.w8(120);
    w.hiss = false;
    w.sees = null;
    yield* flinches(r, w, r.m.x);
    yield r.w8(700);
    r.to(Object.assign({ sy: 1.04, brow: 0, ear: 0.7 }, HANDSDOWN));
    moved("pride", 0.4);
    getsToKnow(w, 0.12);
    c.eyes = follows2(r, w, CALMLY);
    // They understand each other now.
    return "shy";
  }
  w.hiss = false;
  yield* speaks(r, w);
  moved("fear", 0.2, w.x);
  return "naughty";
} };

// How one does that, being somebody like this. See imitates in answers.js.
Object.assign(MIMICS, {
  *rabbit(r, w, s) {
    r.to({ sy: 0.86, ear: 1.15, ay: -20, ax: 4, gy: 0 });
    for (let i = 0; i < 4; i++) {
      r.to({ sy: 0.82 });
      yield r.w8(130);
      r.to({ sy: 1.04 });
      r.jump(170);
      r.later(60, () => r.tw("x", clamp(r.m.x + (i < 2 ? 1 : -1) * 26 * s, r.lo, r.hi), 300, lin));
      yield r.w8(430);
    }
  },
  // A ball. It is good at that.
  *hedgehog(r, w, s) {
    r.to({ sy: 0.76, lx: 9, rx: -9, ear: -0.4, oL: 0, oR: 0, c: 0.4, gy: 5, ax: 7, ay: 8 }, 0.8);
    yield r.w8(800);
    r.to({ oL: 0.6 });
    yield r.w8(400);
    r.kick({ b: 30 * s });
    yield r.w8(400);
  },
  *goose(r, w, s) {
    r.to({ b: 14 * s, sy: 0.94, ear: s > 0 ? 1.1 : 0.4, [s > 0 ? "ex" : "ax"]: 22 * s, [s > 0 ? "ey" : "ay"]: 22, brow: 0.4 }, 0.7);
    yield r.w8(500);
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 3, b: 24 * s });
      r.fx("dash", { x: 60 + 58 * s, y: 74, vx: 90 * s, vy: i * 8 - 8, s: 0.7, life: 0.24 });
      S.pat();
      yield r.w8(230);
    }
  },
  *tortoise(r, w, s) {
    r.to({ sy: 0.66, b: 8 * s, gx: 6 * s, lx: -8, rx: 8, ear: -0.5 }, 0.4);
    yield r.w8(900);
    yield r.tw("x", clamp(r.m.x + 12 * s, r.lo, r.hi), 1900, lin);
  },
  // Its head does not turn. So all of it does.
  *owl(r, w) {
    for (const t of [16, -16, 24]) {
      r.to({ t, b: t * 0.5, oL: 1.35, oR: 1.35, ear: 0.8 }, 0.6);
      w.tiltTo = t;
      w.tilts = w.age + 1.4;
      yield r.w8(620);
    }
    r.to({ oL: 0, oR: 0 });
    yield r.w8(200);
    r.to({ oL: 1.2, oR: 0 });
    yield r.w8(400);
  },
  // Sideways, with everything that it has up in the air.
  *crab(r, w, s) {
    const x = r.m.x;
    r.to({ sy: 0.8, lx: -8, rx: 8, ax: -14, ay: -22, ex: 14, ey: -22, ear: 1.1 });
    for (const to of [x - 34 * s, x + 12 * s, x]) {
      r.to({ ga: 1 });
      r.rate = 26;
      yield r.tw("x", clamp(to, r.lo, r.hi), 420);
      r.to({ ga: 0 });
      for (let i = 0; i < 2; i++) {
        r.kick({ ex: 70, ax: -70 });
        slide(r, w, "paw", 1, 80).then(() => slide(r, w, "paw", 0, 100));
        yield r.w8(170);
      }
    }
  },
  // Boo.
  *spirit(r, w, s) {
    r.to({ sy: 0.86, gx: 3 * s, brow: -0.2 });
    yield r.w8(400);
    r.to({ sy: 1.14, ax: -18, ay: -24, ex: 18, ey: -24, ear: 1.1, oL: 1.4, oR: 1.4, brow: 0 }, 1.3);
    r.tw("x", r.m.x, 10);
    for (let i = 0; i < 6; i++) {
      r.kick({ ex: i % 2 ? 60 : -60, ax: i % 2 ? 60 : -60 });
      yield r.w8(130);
    }
    delights(r, w);
  },
  // Two feelers, and what do they say?
  *visitor(r, w) {
    r.to({ ear: 1.15, ex: -6, ey: -22, ax: 10, ay: -30 });
    for (let i = 0; i < 6; i++) {
      r.to({ ex: i % 2 ? -12 : 0, ax: i % 2 ? 16 : 5 }, 0.9);
      if (i % 2) r.fx("spark", { x: 60 + (i % 4 ? 20 : -16), y: 4, vy: -16, s: 0.6, life: 0.5 });
      yield r.w8(200);
    }
  },
});

// ---- up there ----

// On a window nobody comes by, apart from whoever has wings. It sits down beside Tab, and the two of them look at everything from above.
const UPTHERE = {
  // It has a song, and Tab has a body for that.
  *listens(r, c) {
    const { w } = c;
    c.eyes.ends();
    for (let i = 0; i < 4 && !w.gone; i++) {
      r.to({ b: i % 2 ? 7 : -7, t: i % 2 ? 2 : -2, oL: 0, oR: 0, c: -1, ear: 0.8 }, 0.5);
      yield* speaks(r, w);
      yield r.w8(140);
    }
    r.to({ b: 0, t: 0, oL: 1, oR: 1, c: 0.5 });
    c.eyes = follows2(r, w, CALMLY);
  },
  // What is it looking at? One can not see it from here. Not from there either.
  *points(r, c) {
    const { w } = c,
      s = pick([-1, 1]);
    c.eyes.ends();
    w.d = s;
    w.sees = [w.x + 340 * s, w.y - 260];
    w.sqV = 3;
    yield r.w8(700);
    r.to({ gx: 7 * s, gy: 6, b: 7 * s, oL: 1.15, oR: 1.15, ear: 0.9 }, 0.8);
    yield r.w8(1100);
    r.to({ b: 11 * s, oL: 0.6, oR: 0.6, brow: 0.2 });
    yield r.w8(900);
    w.sees = null;
    w.d = -(Math.sign(w.x - r.m.x) || 1);
    r.to({ b: 0, brow: 0, oL: 1, oR: 1 });
    c.eyes = follows2(r, w, PUZZLED);
    yield r.w8(700);
  },
  // Neither of them has moved. It is only that there is less and less room between them.
  *closer(r, c) {
    const { w } = c,
      s = Math.sign(w.x - r.m.x) || 1;
    c.eyes.ends();
    for (let i = 0; i < 5 && (w.x - r.m.x) * s > 54; i++) {
      const mine = i % 2 === 0;
      if (mine) {
        r.to({ gx: -6 * s, gy: -5, oL: 0.9, oR: 0.9 });
        yield go(r, clamp(r.m.x + 9 * s, r.lo, r.hi), { v: 40, rate: 12, gx: -6 * s, gy: -5 });
      } else {
        w.d = s;
        w.sees = [w.x + 200 * s, w.y + 90];
        yield arc(r, w, w.x - 9 * s, w.y, 6, 200);
      }
      yield r.w8(rnd(420, 800));
    }
    w.d = -s;
    w.sees = null;
    r.to(Object.assign({ b: 7 * s, t: 2 * s, gx: 5 * s }, TOUCHED));
    delights(r, w, 1600);
    r.fx("heart", off(r, w, -14 * s, 50, { vy: -26, sway: 6, s: 0.9, life: 1.5 }));
    getsToKnow(w, 0.1);
    moved("fond", 0.3);
    yield r.w8(1500);
    r.to({ b: 0, t: 0 });
    c.eyes = follows2(r, w, CALMLY);
  },
  // From up here one sees even more.
  *higher(r, c) {
    const { w } = c,
      s = Math.sign(w.x - r.m.x) || 1;
    c.eyes.ends();
    yield* mountsUp(r, w, s);
    c.higher = true;
    r.to({ gx: 2 * s, gy: -8, oL: 1.3, oR: 1.3, sy: 1, b: 0 });
    yield r.w8(700);
    yield* speaks(r, w, 2);
    r.to(Object.assign({ gy: -5 }, TOUCHED));
    yield r.w8(1300);
    r.to({ gy: 4, oL: 1, oR: 1, c: 0.5, b: 8 * s });
    yield r.w8(800);
    r.to({ b: 0 });
  },
  // Far and wide there is no better place for that. Tab does not move.
  *dozes2(r, c) {
    const { w } = c,
      s = Math.sign(w.x - r.m.x) || 1;
    c.eyes.ends();
    yield* dozesOff(r, w);
    r.to(Object.assign({ gx: 5 * s, gy: 3, b: 3 * s }, TOUCHED));
    for (let i = 0; i < 3 && w.dozes; i++) {
      yield r.w8(rnd(1500, 2600));
      r.blink();
    }
    if (w.dozes) yield* wakes(r, c);
    c.eyes = follows2(r, w, CALMLY);
  },
};
// Off its head again, and onto the edge beside it.
function* backToEdge(r, w, s) {
  const l = r.win && ledgeOf(r, r.win, r.m.x + 72 * s);
  stepsDown2(w);
  w.rot = 0;
  settlesDown(w, false);
  if (!l) return landsOn(r, w, 60 * s);
  yield leapsTo(r, w, clamp(r.m.x + 72 * s, l.a + 12, l.b - 12), l.y, 20);
  standsUp(r, w, l);
}
// Who can get up here without wings, and likes to walk along an edge.
const WALKSUP = { cat: 1.3, mouse: 0.8 };
function* dropsBy(r, q) {
  const s = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
    room = roomAt(r, s),
    l = room > 190 && ledgeOf(r, r.win, r.m.x + 150 * s),
    walks2 = l ? Object.keys(WALKSUP).map((k) => [k, WALKSUP[k] * (0.2 + fresher("up there " + k, 20))]) : [],
    name = q.who && FOLK[q.who] && (FOLK[q.who].flies || (l && WALKSUP[q.who])) ? q.who : oneOf([[DARK() ? "owl" : "bird", 1.2]].concat(walks2));
  if (room < 80) return yield* improvises(r);
  did("up there " + name);
  const wings = FOLK[name].flies,
    x = r.m.x + s * rnd(74, Math.min(118, room - 4)),
    w = invites(r, name, wings ? clamp(x + s * 330, -80, r.U + 80) : r.m.x + s * rnd(150, Math.min(330, room)), -s),
    c = { name, w, q: w.like2, t: null, k: likenessOf({}), side: s, out: "", n: 1, last: "" };
  visiting = c;
  c.eyes = follows2(r, w, CALMLY);
  if (wings) {
    w.y = Math.min(r.fl + 210, r.Hh - 50);
    yield* flits(r, w, x, r.fl, 30);
  } else {
    // Along the edge, on foot, as if that were nothing.
    c.eyes.how = PUZZLED;
    yield* comesUp(r, w, l, w.x, -s);
    if (w.edge) yield* gets2(r, w, x);
    c.eyes.how = CALMLY;
  }
  if (w.gone || w.falls || (!wings && !w.edge)) {
    c.eyes.ends();
    return rest(r);
  }
  w.d = -s;
  settlesDown(w);
  r.kick({ sy: -2, ear: 5 });
  yield r.w8(500);
  yield* speaks(r, w, 2);
  for (let i = 0, n = q.beats || pick([2, 2, 3]); i < n && !w.gone && !w.leaving && !c.higher; i++) {
    yield* takesItIn(r, c);
    const what = oneOf(Object.keys(UPTHERE).filter((k) => k !== c.last && (!q.told || q.told.includes(k)) && (k !== "higher" || (w.like2.rides && trusts(w) > 0.3)) && (k !== "dozes2" || (!wings && w.like2.naps))).map((k) => [k, 0.2 + fresher("up " + k, 12)]));
    if (!what) break;
    did("up " + what);
    c.last = what;
    c.log = (c.log || []).concat(what);
    yield* UPTHERE[what](r, c);
    yield r.w8(rnd(300, 900));
  }
  // Off it goes, and Tab would have liked that, too.
  yield* takesItIn(r, c);
  c.over2 = true;
  c.eyes.ends();
  if (!w.gone && !w.leaving) {
    w.sees = null;
    if (wings) {
      w.move = null;
      w.goesOff(w.x > r.m.x ? 1 : -1, w.like2.run * 2);
    } else {
      if (c.higher) yield* backToEdge(r, w, s);
      w.d = s;
      spawn((function* () {
        const e = w.edge && ledgeOf(r, w.edge, w.x);
        if (!e) return w.goesOff(s, w.like2.run);
        yield* gets2(r, w, w.x + s * 70);
        if (w.edge) yield* goesUnder(r, w, e, s);
      })());
    }
  }
  c.eyes = follows2(r, w, TOUCHED);
  yield r.w8(1300);
  c.eyes.ends();
  moved("fond", 0.1);
  rest(r);
  yield r.w8(400);
}
