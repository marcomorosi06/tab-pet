// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as a professor. It knows everything, except where it has put it.

// ---- in front of the board ----

// chalk: what is on it, each [path, color], and how much of the last one. swung: how far it has been turned over. back3: what is on
// the other side.
function drawChalkboard(g, a) {
  g.path("M-52 -4L-46 -100M52 -4L46 -100M-60 0H-42M42 0H60", "", "#8f5f3c", 5, 1);
  g.save();
  g.move(0, -62);
  const f = Math.cos(a.swung * Math.PI);
  g.size(1, Math.abs(f) < 0.04 ? 0.04 : Math.abs(f));
  solid(g, "M-66 -40H66V40H-66Z", "#a5744a", 3, 0.95);
  g.path("M-60 -34H60V34H-60Z", "#2f5a4c", "", 0, 1);
  g.path("M-50 20Q-10 30 40 18M-30 -20Q10 -28 50 -14", "", "#3a6a5a", 7, 0.5);
  if (f >= 0)
    a.chalk.forEach(([p, c], i) => {
      const n = clamp(a.shown3 - i, 0, 1);
      if (n > 0.02) g.path(p, "", c || "#f3f6ee", 2.3, n);
    });
  else if (a.back3) a.back3(g, a);
  g.restore();
  solid(g, "M-50 -20H50V-24H-50Z", "#8f5f3c", 1, 0.9);
}
// Three of them, and none of them has done the reading. nods4: how far it has fallen asleep. cap2: it wears one.
function drawPupil(g, a) {
  const z = a.nods4;
  g.turn(waddle(a, 8) + z * 9, 0, 0);
  g.move(0, -bounces(a, 4));
  solid(g, "M-12 0L-11 -27H4L12 -19L12.6 0Z", WH, 2.4, 0.9);
  g.path("M4 -27L6 -20L12 -19Z", FO, "", 0, 1);
  solid(g, "M-12.4 -7H12.6V0H-12.6Z", a.hue, 0.9, 0.9);
  peep(g, [[-3.6 + a.hx * 0.6, -15 + a.hy * 0.4 + z * 2], [5 + a.hx * 0.6, -15 + a.hy * 0.4 + z * 2]], 1.8, 2.7, { lid: a.lid * (1 - z), joy: a.joy });
  if (a.cap2) {
    g.save();
    g.move(-3, -26);
    g.size(0.44, 0.44);
    drawHat(g, "tocco", a.speed * 0.05);
    g.restore();
  }
  // It knows the answer. It has known it for ten minutes.
  if (a.arm3 > 0.05) g.path(`M10 -12Q17 -16 ${f1(16 + Math.sin(a.age * 9) * 2)} ${f1(-14 - 18 * a.arm3)}`, "", "#a3b0da", 6, 1), g.path(`M10 -12Q17 -16 ${f1(16 + Math.sin(a.age * 9) * 2)} ${f1(-14 - 18 * a.arm3)}`, "", WH, 4, 1);
}
const pupil = (r, x, hue, more) => beast(r, x, r.base, [24, 6, 26, 56], drawPupil, Object.assign({ hue, nods4: 0, cap2: false, arm3: 0, stride: 24, tempo: 2.7, small: true, sits: 99, flees: 190, legs: 290 }, more));
const HUES = ["#e5707f", "#5f8ddb", "#5fb07a"];
const APPLE = (x, y, k = 1) => `M${x} ${y - 5 * k}Q${x + 9 * k} ${y - 10 * k} ${x + 9 * k} ${y + 1 * k}Q${x + 6 * k} ${y + 10 * k} ${x} ${y + 7 * k}Q${x - 6 * k} ${y + 10 * k} ${x - 9 * k} ${y + 1 * k}Q${x - 9 * k} ${y - 10 * k} ${x} ${y - 5 * k}M${x} ${y - 5 * k}L${x + 3 * k} ${y - 11 * k}`;
// One apple, and one more, and that makes...
const SUM = [
  [APPLE(-44, -12), "#ffb6c6"],
  ["M-29 -12H-19M-24 -17V-7"],
  [APPLE(-6, -12), "#ffb6c6"],
  ["M8 -15H18M8 -9H18"],
];
const writes2 = function* (r, d, b, list, ms = 300) {
  for (const l of list) {
    b.chalk.push(l);
    slide(r, b, "shown3", b.chalk.length, ms, lin);
    for (let i = 0; i < Math.ceil(ms / 100); i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 34 : 24) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? -4 : 10, b: (i % 2 ? 9 : 5) * d, gx: 6 * d, gy: -1 });
      if (i % 2) r.burst("dust", 1, () => off(r, b, rnd(-40, 40), rnd(50, 80), { vx: rnd(-10, 10), vy: 10, s: 0.5, life: 0.5, col: "#dfe4f6" }));
      yield r.w8(100);
    }
    S.pat();
  }
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
};
ENDS.lecture = {
  // Its voice has something soothing.
  *asleep3(r, d, b, all) {
    yield* writes2(r, d, b, [["M26 -2Q24 -18 34 -18Q44 -18 40 -8Q36 -2 35 4M35 10V10.4", "#ffe08a"]], 300);
    r.to({ gx: -5 * d, oL: 0.8, oR: 0.8 });
    // It explains it once more, from the beginning. In the beginning there was the apple tree.
    for (let i = 0; i < 6; i++) {
      r.to({ b: i % 2 ? 5 : -5, ex: i % 2 ? 10 : 2, ey: -8, gy: -2, oL: 0.8 - i * 0.05, oR: 0.8 - i * 0.05 });
      r.fx("bubble", { x: 60 - 34 * d, y: 60, vx: -14 * d, vy: -18, sway: 5, s: 0.6, life: 1.1 });
      if (i % 2) {
        const p = all[(i - 1) / 2];
        slide(r, p, "nods4", 1, 600);
        r.later(500, () => r.fx("z", off(r, p, 6, 34, { vx: 5, vy: -18, sway: 4, s: 0.8, life: 1.3 })));
      }
      yield r.w8(430);
    }
    r.to({ b: 0, ex: 0, ey: 0, gx: -6 * d, gy: 3, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    // All of them. It could be offended.
    for (const p of all) r.fx("z", off(r, p, 6, 34, { vx: 5, vy: -18, sway: 4, s: 0.8, life: 1.3 }));
    r.to({ brow: 0.6, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    r.to({ brow: 0, sy: 1.12, oL: 0.1, oR: 0.1, c: 0.6, gx: 0 });
    yield r.w8(700);
    r.to({ sy: 0.94, oL: 0.4, oR: 0.4 });
    yield r.w8(300);
    const x = all[1].x;
    yield go(r, clamp(x + 76 * d, r.lo, r.hi), { v: 46, rate: 6, lean: 2, oL: 0.4, oR: 0.4 });
    r.to({ oL: 0, oR: 0, c: 0.6, sy: 0.88, b: -7 * d, ear: 0 });
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.4 });
    yield r.w8(1000);
    // Somebody opens one eye. Then all of them go on tiptoe.
    all[2].nods4 = 0;
    all[2].sqV = 2;
    yield r.w8(300);
    for (const p of all) {
      p.nods4 = 0;
      p.d = -d;
      yield r.w8(110);
    }
    all.forEach((p, i) => r.later(i * 110, () => p.goesOff(-d, 90)));
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.4 });
    yield r.w8(1300);
  },
  // The smallest one has raised its hand for a long time.
  *solves(r, d, b, all) {
    // It writes, and writes. It has got lost somewhere behind the third apple.
    yield* writes2(r, d, b, [["M24 -20q6 -6 8 2q-2 8 6 4q8 -6 6 6M22 4q4 -8 8 0q4 8 8 0q4 -8 8 0", "#a6f0d0"], ["M-50 14H-38M-34 8L-26 20M-26 8L-34 20M-20 14q4 -8 8 0t8 0M4 20V8L14 20V8M20 14H34M38 8q8 0 8 6t-8 6", "#ffe08a"]], 420);
    r.to(PONDERS);
    yield r.w8(700);
    const p = all[2];
    p.arm3 = 1;
    p.sqV = 3;
    S.pat();
    r.to({ ex: 0, ey: 0, ear: 0.9, gx: -6 * d, gy: 4, oL: 1, oR: 1 });
    yield r.w8(700);
    r.to({ oL: 0.7, oR: 1.2 });
    p.arm3 = 0;
    p.d = d;
    yield slide(r, p, "x", b.x - 20 * d, clamp(Math.abs(p.x - b.x) * 8, 900, 2000), glide);
    r.to({ gx: 6 * d, gy: 3 });
    // One line through all of it. Next to it something small.
    p.sqV = 3;
    b.chalk.push(["M22 18L48 -22M-52 22L46 6", "#ff9db2"]);
    slide(r, b, "shown3", b.chalk.length, 260);
    S.pat();
    yield r.w8(420);
    p.sqV = 3;
    b.chalk = SUM.concat([[APPLE(29, -14, 0.8), "#ffb6c6"], [APPLE(47, -14, 0.8), "#ffb6c6"]]);
    b.shown3 = 4;
    r.burst("dust", 8, () => off(r, b, rnd(-50, 50), rnd(40, 80), { vx: rnd(-30, 30), vy: rnd(-10, 20), s: 1, life: 0.7, col: "#dfe4f6" }));
    yield slide(r, b, "shown3", 6, 500, lin);
    S.pat();
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3 });
    yield r.w8(600);
    // Two. Of course. It takes off its hat.
    r.to({ gx: 0, gy: -4, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    p.d = -d;
    r.to({ gx: 5 * d, gy: 5, b: 7 * d, oL: 1, oR: 1 });
    const h = hatFrom(r, "tocco", 5200);
    slide(r, h, "k", 0.44, 460);
    yield arc(r, h, p.x - 3 * p.f, r.base + 26, 40, 520);
    h.gone = h.sudden = true;
    p.cap2 = true;
    p.sqV = -2;
    p.joy = true;
    S.pat();
    yield r.w8(200);
    glad(r, { gx: 5 * d });
    cheers2(r, 14);
    for (const q of all.slice(0, 2)) q.sqV = 3;
    yield r.w8(400);
    p.sqV = 3;
    r.fx("heart", off(r, p, 0, 46, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(800);
    r.hat.back = Clock.now + 400;
    yield r.w8(500);
  },
  // On the other side there is a better drawing.
  *flips4(r, d, b, all) {
    b.back3 = (g, a) => {
      // Somebody has watched it very closely, and somebody has talent.
      g.path("M-16 28L-18 -8H4L18 6L19 28Z", "", "#f3f6ee", 2.6, 1);
      g.path("M4 -8L7 5L18 6", "", "#f3f6ee", 1.8, 1);
      g.path("M-30 -12L-6 -20L16 -12L-6 -5ZM16 -12L22 -4", "", "#ffe08a", 2.2, 1);
      g.oval(-6, 8, 5.4, 5.4, "", "#f3f6ee", 1.8, 1);
      g.oval(8, 8, 5.4, 5.4, "", "#f3f6ee", 1.8, 1);
      g.path("M-0.6 8H2.6M-6 8V8.4M8 8V8.4M-8 20Q0 14 10 21", "", "#f3f6ee", 2, 1);
      g.path("M-46 -20q6 6 0 12M-38 -14q4 4 0 8M36 -22q-6 6 0 12M44 -26q-8 8 0 18", "", "#ffb6c6", 1.8, 1);
      if (a.more5) g.path("M-9 16Q-15 12 -19 17M9 16Q15 11 20 16M-14 -26L-10 -34L-6 -27L-2 -35L2 -27L6 -34L9 -25", "", "#ffb6c6", 2.2, a.more5);
    };
    yield* writes2(r, d, b, [["M26 -2Q24 -18 34 -18Q44 -18 40 -8Q36 -2 35 4M35 10V10.4", "#ffe08a"]], 260);
    // It is full. It turns it over.
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 18, b: 9 * d, gx: 6 * d });
    yield r.w8(220);
    r.to({ [d > 0 ? "ey" : "ay"]: -16, b: -4 * d }, 1.4);
    yield slide(r, b, "swung", 1, 460, ease);
    S.pat();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.6, oR: 1.6 });
    for (const p of all) p.sees = [r.m.x, r.fl + 200];
    yield r.w8(600);
    // Who... was that?
    r.to({ gx: -6 * d, brow: 0.8, oL: 0.7, oR: 0.7 });
    yield r.w8(500);
    for (const p of all) {
      p.shake = 1;
      p.hy = -3;
    }
    r.fx("note", off(r, all[0], 0, 40, { vy: -20, sway: 5, s: 0.8, life: 1 }));
    yield r.w8(400);
    // It looks at it once more. It lays its head to one side.
    r.to({ gx: 6 * d, brow: 0.3, b: 9 * d, oL: 0.8, oR: 1.1 });
    yield r.w8(600);
    r.to({ b: -9 * d });
    yield r.w8(500);
    glad(r, { b: 0, gx: 5 * d });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 2.4 });
      yield r.w8(150);
    }
    // There is something missing.
    r.to({ [d > 0 ? "ex" : "ax"]: 34 * d, [d > 0 ? "ey" : "ay"]: 6, b: 9 * d, oL: 0.8, oR: 0.8, c: 0 });
    for (let i = 0; i < 4; i++) {
      r.kick(d > 0 ? { ey: i % 2 ? 90 : -90 } : { ay: i % 2 ? 90 : -90 });
      b.more5 = (i + 1) / 4;
      S.pat();
      yield r.w8(150);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { sy: 1.05, gx: -4 * d });
    for (const p of all) {
      p.joy = true;
      p.sqV = 3;
      p.sees = null;
    }
    cheers2(r, 12);
    yield r.w8(1000);
  },
};
CLIPS.lecture = function* (r) {
  const d = yield* stage(r, 260),
    b = put(r, r.m.x + 128 * d, r.base, [72, 4, 72, 112], drawChalkboard, { chalk: [], shown3: 0, swung: 0, back: true }),
    s = -d,
    // On the other side of it, in a row.
    all = [0, 1, 2].map((i) => pupil(r, edgeOf(r, s) + i * 36 * s, HUES[i], { d, k: [1, 0.94, 0.74][i] }));
  grows(r, b, 420);
  all.forEach((p, i) => slide(r, p, "x", clamp(r.m.x + (78 + (2 - i) * 34) * s, 20, r.U - 20), clamp(Math.abs(p.x - r.m.x) * 3, 900, 2000), out));
  r.to({ gx: 5 * s, oL: 0.9, oR: 0.9 });
  yield r.w8(1000);
  yield* FLOURISH.lectures(r);
  yield* writes2(r, d, b, SUM, 260);
  r.to({ gx: 5 * s, oL: 0.8, oR: 0.8 });
  yield r.w8(400);
  yield* ends(r, "lecture", d, b, all);
  for (const p of all) if (!p.gone && !p.leaving) p.leave(r);
  b.leave(r);
  rest(r);
};

// ---- somebody has to mark them ----

// what: what is on it instead of an answer. mark2: a circle and what is in it.
function drawExam(g, a) {
  solid(g, "M-17 -22H12L17 -17V22H-17Z", "#fbfcff", 1.8, 0.95);
  g.path("M12 -22V-17H17", "#dfe6fb", "#a3b0da", 1, 1);
  if (a.what) a.what(g, a);
  else g.path("M-12 -14H4M-12 -8H12M-12 -2H8M-12 4H11", "", "#a3b0da", 1.6, 1);
  if (a.mark2 > 0.02) {
    g.save();
    g.move(6, 12);
    g.size(a.mark2, a.mark2);
    g.oval(0, 0, 8, 8, "", "#d8394f", 2, 1);
    if (a.star) g.path("M0 -5L1.5 -1.6L5 -1.4L2.2 0.8L3.2 4.4L0 2.4L-3.2 4.4L-2.2 0.8L-5 -1.4L-1.5 -1.6Z", "#ffd84d", "#d8394f", 1, 1);
    else g.path("M-3.4 0L-0.6 3L4 -3.4", "", "#d8394f", 2.2, 1);
    g.restore();
  }
}
const exam = (r, x, y, more) => put(r, x, y, [22, 26, 22, 26], drawExam, Object.assign({ mark2: 0, star: false }, more));
const DOODLES = [
  // A dinosaur.
  (g) => {
    g.path("M-12 6Q-8 -6 2 -4Q4 -14 10 -13Q13 -10 8 -8Q9 2 3 4L4 10M-4 4L-5 10M-12 6L-15 2M-8 -2l1 -4l3 3l1 -4l3 3", "", "#5fb07a", 2, 1);
    g.oval(9, -11, 0.9, 0.9, INK, "", 0, 1);
  },
  // A rocket, and where it is going.
  (g) => {
    g.path("M-10 8L-2 -8Q4 -16 6 -14Q8 -10 2 -4L-6 10ZM-10 8L-14 12M-6 10L-9 15M8 2a0 0", "", "#e5707f", 2, 1);
    g.oval(9, 3, 4.6, 4.6, "", "#e2a93c", 1.8, 1);
    g.path("M2 5L16 1", "", "#e2a93c", 1.6, 1);
  },
  // Tab.
  (g) => {
    g.path("M-9 10L-10 -8H2L9 -1V10ZM2 -8L4 -2L9 -1M-4 1V2.4M4 1V2.4M-3 6Q0 8.4 4 6M-15 -9L-4 -14L8 -9L-4 -5Z", "", "#5f8ddb", 2, 1);
  },
];
ENDS.exams = {
  // A proven method. It is handed down from professor to professor.
  *stairs2(r, d, k, m) {
    r.to({ gx: 5 * d, oL: 1, oR: 1, c: 0 });
    yield r.w8(300);
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    const st = put(r, r.m.x + 150 * d, r.base, [72, 4, 72, 80], (g) => {
      for (let i = 0; i < 4; i++) solid(g, `M${-68 + i * 34} 0V${-60 + i * 15}H${-34 + i * 34}V0Z`, i % 2 ? "#b98a5a" : "#c99a68", 1.8, 0.95);
      ["#5fd48a", "#a6dba0", "#ffd84d", "#ff9d7a"].slice().reverse().forEach((c, i) => g.oval(-51 + i * 34, -49 + i * 15, 5, 5, c, "#5b4b40", 1.2, 1));
    }, { d, back: true });
    yield grows(r, st, 420);
    // The nearer, the... no. The further. Or was it the other way round?
    yield r.w8(200);
    const all = [];
    for (let i = 0; i < 6; i++) {
      const p = exam(r, r.m.x + 20 * d, r.fl + 80, { k: 0.8, vr: 300 });
      k.n3 = Math.max(0, k.n3 - 2);
      all.push(p);
      if (i % 3 === 0) {
        r.to({ b: -9 * d, ex: -8 * d, ey: -12 });
        yield r.w8(160);
        r.to({ b: 11 * d, ex: 28 * d, ey: -2 }, 1.7);
        S.glide();
      }
      const n = [1, 3, 0, 2, 3, 1][i],
        x = st.x + (-51 + n * 34) * d + rnd(-6, 6);
      arc(r, p, x, r.base + 68 - n * 15 + 4, 60 + i * 6, 640 + i * 40).then(() => {
        p.vr = 0;
        p.rot = [84, -86, 92, -80, 88, 95][i];
        p.step5 = n;
        S.pat();
      });
      yield r.w8(90);
    }
    r.to({ b: 0, ex: 0, ey: 0, gx: 6 * d, gy: 2, oL: 1.1, oR: 1.1 });
    yield r.w8(900);
    // One has not landed yet.
    const w = exam(r, r.m.x + 20 * d, r.fl + 84, { k: 0.8, what: DOODLES[2] }),
      kid = pupil(r, edgeOf(r, d), HUES[1], { d: -d, k: 0.94 });
    slide(r, kid, "x", clamp(st.x + 104 * d, 24, r.U - 24), 1200, out);
    r.to({ b: 11 * d, ex: 28 * d, ey: -2 }, 1.7);
    r.fn("fly3", 2400, (q) => {
      w.x = mix(r.m.x + 20 * d, clamp(st.x + 104 * d, 24, r.U - 24), q) + Math.sin(q * 9) * 22;
      w.y = mix(r.fl + 84, r.base + 44, q) + Math.sin(q * 5) * 46 * (1 - q * 0.6);
      w.rot = Math.sin(q * 9) * 26;
      r.g.gx = clamp((w.x - r.m.x) / 14, -8, 8);
    }, lin);
    yield r.w8(300);
    r.to({ b: 0, ex: 0, ey: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(2150);
    // Past the first one, past the best one, and into its hands. With distinction!
    kid.sqV = -1.4;
    kid.arm3 = 0.8;
    w.star = true;
    slide(r, w, "mark2", 1.3, 260, spring2);
    glitters(r, w, 6, 8);
    S.pat();
    glad(r, { gx: 6 * d, sy: 1.05 });
    kid.joy = true;
    cheers2(r, 14);
    yield r.w8(1100);
    w.leave(r);
    kid.leave(r);
    for (const p of all) p.leave(r);
    st.leave(r);
  },
  // Page two had been less interesting.
  *doodle3(r, d, k, m) {
    const p = exam(r, r.m.x + 34 * d, r.fl + 34, { k: 0.2, what: DOODLES[0] });
    k.n3--;
    slide(r, p, "k", 1.1, 260, spring2);
    r.to({ gx: 5 * d, gy: 3, oL: 1.2, oR: 0.8, b: 6 * d });
    yield r.w8(800);
    // It is quite good. It has a hat missing.
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    for (const [i, w] of DOODLES.slice(1).entries()) {
      k.n3--;
      slide(r, p, "x", p.x + 60 * d, 220).then(() => { p.what = w; p.x = p.seenX = r.m.x + 34 * d; p.k = 0.3; slide(r, p, "k", 1.1, 200, spring2); });
      S.fold();
      yield r.w8(520);
      r.to({ oL: 1.3, oR: 1.3, gx: 5 * d, gy: 3, b: (i ? 8 : 4) * d, c: 0 });
      yield r.w8(700);
      if (!i) glad(r, { gx: 5 * d });
    }
    // That one is very like somebody.
    r.to({ oL: 0.7, oR: 1.2, gx: 0 });
    yield r.w8(400);
    glad(r, { bl: 0.6 });
    yield r.w8(400);
    // It draws something next to it. Then it draws everywhere.
    const own = [];
    p.what = (g, a) => {
      DOODLES[2](g, a);
      for (const o of own) g.path(o[0], "", o[1], 1.8, 1);
    };
    const c = put(r, p.x, p.y, [6, 18, 14, 18], (g) => {
      g.path("M0 0L10 -14", "", "#d8394f", 3.4, 1);
      g.path("M0 0l1.6 -2.4", "", INK, 2.4, 1);
    }, { k: 0.1 });
    grows(r, c, 140);
    for (const [i, o] of [["M-13 14q3 -4 0 -6q-4 2 0 6M-15 -16l3 3m0 -3l-3 3", "#e5707f"], ["M12 -14q3 -3 3 1q0 3 -3 5q-3 -2 -3 -5q0 -4 3 -1", "#e5405e"], ["M12 8q-3 4 0 8q3 -4 0 -8M-14 2l-1.4 4l3.6 -2.4h-4.4l3.6 2.4z", "#e2a93c"]].entries()) {
      r.to({ [d > 0 ? "ex" : "ax"]: (26 + i * 5) * d, [d > 0 ? "ey" : "ay"]: 30, b: 8 * d, gx: 5 * d, gy: 4, oL: 0.7, oR: 0.7 });
      for (let n = 0; n < 3; n++) {
        arc(r, c, p.x + [-12, 12, 10][i] + (n % 2 ? 3 : -3), p.y + [0, 10, -12][i], 0, 90);
        S.pat();
        yield r.w8(100);
      }
      own.push(o);
    }
    c.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    p.star = true;
    yield slide(r, p, "mark2", 1.1, 260, spring2);
    glad(r, { gx: 4 * d, sy: 1.04 });
    glitters(r, p, 5, 6);
    yield r.w8(900);
    p.leave(r);
  },
  // A ring is a ring.
  *coffee2(r, d, k, m) {
    // It reaches for the cup. It reaches next to it.
    r.to({ gx: 6 * d, gy: -3, [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 40, b: 6 * d, oL: 0.6, oR: 0.6, c: 0.4 });
    yield r.w8(400);
    m.move = null;
    slide(r, m, "rot", 90 * d, 200, inn);
    yield arc(r, m, m.x + 6 * d, k.top5(), 4, 200);
    S.crush();
    const s = put(r, k.x, r.base + 2, [70, 4, 70, 60], (g, a) => {
      const n = a.runs6,
        wet = clamp(n * 8, 0, 1),
        lake = clamp(n * 2.2 - 1.2, 0, 1);
      if (lake > 0.02) g.oval(0, -2, 20 + 32 * lake, 4.6 * lake, "#8a5a3a", "#5b3a24", 1, 1);
      // Down over the edges of all these sheets, every trickle at its own speed.
      const h = k.n3 * 3 + 1;
      let t = "",
        ends2 = "";
      for (const [x, w, far, bow] of [[-17, 0.62, 0.5, -1.2], [-9, 1, 1, 1.4], [1, 0.8, 0.72, -1], [10, 1.1, 1, 1.6], [17, 0.5, 0.36, -1]]) {
        const y = -h + h * far * Math.min(1, n * (1.5 - far * 0.5));
        t += `M${x} ${f1(-h)}Q${f1(x + bow * 2)} ${f1(mix(-h, y, 0.35))} ${f1(x + bow * 0.4)} ${f1(mix(-h, y, 0.6))}T${f1(x + bow)} ${f1(y)}`;
        if (far < 1) g.oval(x + bow, y, 2.6 * w + 0.6, 3.4 * w + 0.8, "#8a5a3a", "", 0, wet);
        else ends2 += `M${f1(x + bow - 5)} -1.4Q${f1(x + bow)} -7 ${f1(x + bow + 5)} -1.4Z`;
      }
      g.path(t, "", "#8a5a3a", 3.8, wet);
      g.path(ends2, "#8a5a3a", "", 0, clamp(n * 6 - 4, 0, 1));
      g.oval(0, -h, 21 * Math.min(1, n * 2), 2.4, "#8a5a3a", "", 0, wet);
      g.path(`M-7.6 ${f1(-h * 0.84)}V${f1(mix(-h * 0.84, -h * 0.5, n))}M11.4 ${f1(-h * 0.88)}V${f1(mix(-h * 0.88, -h * 0.6, n))}`, "", "#b98a5a", 1.2, n * 0.8);
    }, { runs6: 0 });
    slide(r, s, "runs6", 1, 900, out);
    startled(r, { gx: 6 * d, gy: 4, ex: 0, ey: 0, ax: 0, ay: 0, b: -5 * d });
    yield r.w8(700);
    // All of them. It lifts one up with two fingers.
    r.to({ ex: d > 0 ? 24 : 0, ey: d > 0 ? 30 : 0, ax: d > 0 ? 0 : -24, ay: d > 0 ? 0 : 30, b: 7 * d, oL: 1, oR: 1 });
    const RING = (g) => {
      g.oval(-1, -2, 11, 11, "", "#8a5a3a", 3, 0.9);
      g.oval(-1, -2, 8, 8, "", "#b98a5a", 1, 0.8);
      g.path("M6 12q3 2 2 5M-12 14q-1 2 1 4", "", "#8a5a3a", 2, 0.9);
    };
    const p = exam(r, k.x, k.top5(), { k: 0.4, what: RING });
    slide(r, p, "k", 1.1, 220, spring2);
    yield arc(r, p, r.m.x + 40 * d, r.fl + 58, 10, 380);
    for (let i = 0; i < 3; i++) {
      r.fx("drop", off(r, p, rnd(-10, 10), -20, { vy: 20, g: 300, col: "#8a5a3a", s: 0.7, life: 0.5 }));
      yield r.w8(150);
    }
    r.to({ oL: 0.6, oR: 1.2, b: 10 * d, gy: 0 });
    yield r.w8(600);
    // Round. Very round. Who else has handed in something so round?
    r.to({ b: -4 * d, oL: 1.2, oR: 1.2 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(400);
    // It hangs them up. All of them.
    const wall = [];
    p.leave(r);
    for (let i = 0; i < 3; i++) {
      const f = put(r, k.x, k.top5(), [28, 32, 28, 32], (g, a) => {
        solid(g, "M-23 -28H23V28H-23Z", "#e2b457", 2.4, 0.95);
        drawExam(g, a);
      }, { what: RING, mark2: 0, k: 0.4 });
      wall.push(f);
      slide(r, f, "k", 0.9, 240, spring2);
      arc(r, f, r.m.x + (-6 + i * 56) * d, Math.min(r.fl + 148, r.Hh - 34), 10, 420).then(() => { S.pat(); f.shake = 1; });
      r.to({ gx: (i * 3) * d, gy: -5, ex: d > 0 ? 6 + i * 8 : 4, ey: -14, b: i * 3 * d });
      yield r.w8(330);
    }
    r.to({ ex: 0, ey: 0, b: 0 });
    yield r.w8(200);
    const kid = pupil(r, edgeOf(r, d), HUES[2], { d: -d, sees: [r.m.x + 50 * d, r.fl + 150] });
    yield slide(r, kid, "x", r.m.x + 96 * d, clamp(Math.abs(kid.x - r.m.x) * 3, 900, 1900), glide);
    kid.sqV = 2;
    kid.joy = true;
    // Contemporary.
    r.to({ gx: 0, gy: -5, oL: 0.6, oR: 0.6, sy: 1.08 });
    yield r.w8(400);
    glad(r, { gy: -4, bl: 0.4 });
    r.burst("twinkle", 4, (i) => off(r, wall[i % 3], rnd(-16, 16), rnd(-16, 16), { vy: -6, s: 1, life: 0.8 }));
    yield r.w8(1000);
    for (const f of wall) f.leave(r);
    s.leave(r);
    kid.leave(r);
  },
};
CLIPS.exams = function* (r) {
  const d = yield* stage(r, 280),
    k = put(r, r.m.x + 74 * d, r.base, [26, 4, 26, 100], (g, a) => {
      for (let i = 0; i < a.n3; i++) {
        const w = Math.sin(i * 2.3) * 2.4;
        solid(g, `M${f1(-20 + w)} ${-i * 3}H${f1(20 + w)}V${-i * 3 - 3}H${f1(-20 + w)}Z`, i % 4 ? "#fbfcff" : "#e6ebf9", 0.4, 0.8);
      }
    }, { n3: 0 }),
    m = put(r, r.m.x + 74 * d, r.base, [14, 4, 18, 30], (g) => {
      solid(g, "M-9 0V-16H9V0Q0 3 -9 0Z", "#5fb07a", 1.8, 0.95);
      g.path("M9 -13Q16 -13 15 -7Q14 -3 9 -4", "", "#3a7a50", 2.4, 1);
      g.path("M-7.6 -15H7.6V-12H-7.6Z", "#6b4526", "", 0, 1);
    }, { k: 0.1, d });
  k.top5 = () => r.base + k.n3 * 3 + 9;
  m.move = (q) => { q.y = r.base + k.n3 * 3; };
  // It grows while one looks at it.
  for (let i = 0; i < 4; i++) {
    k.n3 += 6;
    k.sqV = -1.4;
    S.pat();
    r.to({ gx: 5 * d, gy: 5 - i * 2, oL: 1 + i * 0.14, oR: 1 + i * 0.14 });
    yield r.w8(230);
  }
  grows(r, m, 260);
  yield r.w8(400);
  r.to({ oL: 0.5, oR: 0.5, c: 0.5, gx: 0, gy: 0 });
  r.fx("puff", { x: 60, y: 50, vx: 6, vy: -16, s: 0.8, grow: 0.5, life: 0.8 });
  yield r.w8(500);
  // One. Two. It is only half past nine.
  for (let i = 0; i < 2; i++) {
    const p = exam(r, k.x, r.base + k.n3 * 3, { rot: 80, k: 0.8 });
    k.n3--;
    slide(r, p, "rot", 0, 200);
    yield arc(r, p, r.m.x + 32 * d, r.fl + 36, 14, 280);
    r.to({ gx: 5 * d, gy: 4, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 30, b: 6 * d, oL: 0.7, oR: 0.7 });
    for (let n = 0; n < 2; n++) {
      r.kick(d > 0 ? { ex: 80 } : { ax: 80 });
      yield r.w8(110);
    }
    slide(r, p, "mark2", 1, 130);
    S.pat();
    yield r.w8(230);
    p.leave(r);
  }
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  yield* ends(r, "exams", d, k, m);
  if (!m.gone && !m.leaving) m.leave(r);
  k.leave(r);
  rest(r);
};

// ---- an experiment ----

// What hangs from the top of the screen: hook is where.
function drawWeight(g, a) {
  g.path(`M0 -14L${f1(a.hook[0] - a.x)} ${f1(a.y - a.hook[1])}`, "", "#5b6178", 2.2, 0.95);
  knob(g, 0, 0, 15, 15, "#8d95a6", 2.6, 0.95);
  g.oval(-5, -6, 4.4, 3, WH, "", 0, 0.5);
  g.path("M-4 -15Q0 -21 4 -15", "", "#5b6178", 2.6, 1);
}
function drawApple(g, a) {
  g.path("M0 -8Q-1 -14 3 -17", "", "#6b4526", 2, 1);
  solid(g, "M0 -9Q9 -14 11 -4Q11 7 3 9Q0 8 -3 9Q-11 7 -11 -4Q-9 -14 0 -9Z", a.col2 || "#e5405e", 2.4, 0.95);
  g.path("M2 -13Q9 -19 14 -13Q8 -9 2 -13Z", "#6ab04c", "#3a7a50", 1, 1);
  g.path("M-7 -3Q-7 -8 -3 -8", "", "#ffb6c6", 1.8, 0.9);
  if (a.bitten) g.oval(12, -1, 5, 5.4, "#fff3d6", "#c9b48a", 0.8, 1);
}
function drawMelon(g) {
  solid(g, "M-21 0Q-21 -15 0 -15Q21 -15 21 0Q21 15 0 15Q-21 15 -21 0Z", "#5fb07a", 3, 0.95);
  g.path("M-12 -12Q-17 0 -12 12M-1 -14Q-5 0 -1 14M10 -13Q8 0 10 13", "", "#3a7a50", 3, 0.9);
}
// Somebody lives in there. out4: how much of it one sees. It reads a lot, and it does not like noise.
function drawWorm(g, a) {
  const o = a.out4,
    s = Math.sin(a.age * 3) * 1.6 + (a.sways || 0);
  if (o < 0.03) return;
  const x = s,
    y = -24 * o;
  g.path(`M0 2Q${f1(-4 - s * 0.4)} ${f1(y * 0.5)} ${f1(x)} ${f1(y)}`, "", "#6d9a3c", 13, 1);
  g.path(`M0 2Q${f1(-4 - s * 0.4)} ${f1(y * 0.5)} ${f1(x)} ${f1(y)}`, "", "#a6d86a", 10.4, 1);
  g.path(`M${f1(-6 - s * 0.2)} ${f1(y * 0.32)}Q0 ${f1(y * 0.32 + 3)} 5 ${f1(y * 0.32)}M${f1(-6)} ${f1(y * 0.62)}Q0 ${f1(y * 0.62 + 3)} 5 ${f1(y * 0.62)}`, "", "#6d9a3c", 1.2, 0.8 * o);
  if (o < 0.5) return;
  g.save();
  g.move(x, y);
  g.turn((a.hx || 0) * 3, 0, 0);
  peep(g, [[-3.4 + a.hx, -1 + a.hy * 0.5], [4 + a.hx, -1 + a.hy * 0.5]], 1.5, 2.1, { lid: a.lid, joy: a.joy });
  g.save();
  g.move(0.3 + a.hx, -1);
  g.size(0.4, 0.4);
  spectacles(g, [{ ex: -11, ey: 0 }, { ex: 11, ey: 0 }], 0.86, 1, "#3a2f3a", 0.15, 0);
  g.restore();
  if (a.cross2) g.path(`M${f1(-7 + a.hx)} -7L${f1(-1.4 + a.hx)} -5M${f1(7.6 + a.hx)} -7L${f1(2 + a.hx)} -5`, "", INK, 1.6, 1);
  g.restore();
}
const worm = (r, x, y, more) => beast(r, x, y, [22, 8, 22, 40], drawWorm, Object.assign({ out4: 0, cross2: false, sits: 0, move: () => {}, exit: (a) => { slide(r, a, "out4", 0, 200).then(() => { a.gone = true; }); } }, more));
// It goes the way things go, down, and quicker and quicker.
function falls5(r, a, y, then) {
  const h = Math.max(20, a.y - y);
  return slide(r, a, "y", y, Math.sqrt((2 * h) / 1500) * 1000, inn).then(() => {
    S.pat();
    if (then) then();
  });
}
function drawTile(g, a) {
  solid(g, "M-8 0V-32H0V0Z", a.col2, 1.6, 0.95);
  g.oval(-4, -23, 1.7, 1.7, WH, "", 0, 0.95);
  g.oval(-4, -9, 1.7, 1.7, WH, "", 0, 0.95);
  g.path("M-7 -16H-1", "", WH, 1, 0.8);
}
function drawLever(g, a) {
  solid(g, "M-9 0L0 -13L9 0Z", "#8f5f3c", 1.4, 0.95);
  g.turn(a.tips2, 0, -13);
  solid(g, "M-30 -16H30V-12H-30Z", "#c99a68", 1.2, 0.95);
}
function drawCup(g, a) {
  g.path("M10 -13Q18 -13 17 -7Q16 -2 9 -4", "", "#7c8fd0", 2.8, 1);
  solid(g, "M-11 -17H11Q11 -2 5 0H-5Q-11 -2 -11 -17Z", "#fbfcff", 2.2, 0.95);
  g.path("M-10 -11Q0 -8 10 -11", "", "#e5707f", 2, 0.9);
  if (a.tea > 0.02) g.oval(0, -17, 9.6, 2.4, "#b5713a", "#8a4f24", 0.8, a.tea);
}
ENDS.physics = {
  // It cannot come any further than where it has started. Tab knows that. Everybody knows that.
  *pendulum(r, d) {
    const x0 = r.m.x,
      far = 112,
      X = x0 + (36 + far) * d,
      nose = r.fl + 48,
      top = Math.max(r.Hh + 10, nose + far * 1.5),
      L = Math.hypot(far, top - nose),
      at2 = (x) => top - Math.sqrt(Math.max(1, L * L - (x - X) * (x - X))),
      w = put(r, X, r.Hh + 60, [26, 26, 26, 26], drawWeight, { hook: [X, top], pinned: true, t5: 0, reach5: far, d: 1 });
    w.size = (q) => [Math.abs(w.x - X) + 26, 24, Math.abs(w.x - X) + 26, Math.max(30, top - w.y)];
    w.exit = (a) => { a.move = (q, dt) => { q.y += 620 * dt; q.x = nears(q.x, X, 6, dt); if (q.y > r.Hh + 60) q.gone = true; }; };
    r.to({ gx: 5 * d, gy: -7, oL: 1.1, oR: 1.1, ex: 0, ey: 0, b: 0 });
    yield slide(r, w, "y", at2(X), 900, ease);
    r.to({ gy: 0 });
    yield go(r, clamp(X - 38 * d, r.lo, r.hi), { v: 90, rate: 11, lean: 4 });
    // It takes hold of it, and goes back with it, step by step.
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 24, b: 5 * d, gx: 5 * d, gy: 1, oL: 0.8, oR: 0.8 });
    yield r.w8(260);
    w.move = (q, dt) => {
      q.x = nears(q.x, r.m.x + 37 * d, 24, dt);
      q.y = at2(q.x);
    };
    yield* backsOff(r, d, Math.abs(r.m.x - x0));
    r.to({ b: 0, gx: 6 * d, oL: 1, oR: 1 });
    yield r.w8(500);
    // It looks at whoever is watching. Then it lets go.
    r.to({ gx: 0, oL: 0.6, oR: 0.6, c: 0.4 });
    yield r.w8(420);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gx: 6 * d, oL: 1.2, oR: 1.2 });
    w.x = x0 + 36 * d;
    w.reach5 = far;
    w.t5 = 0;
    const T = 2.5;
    w.move = (q, dt) => {
      q.t5 += dt;
      q.x = X - q.reach5 * d * Math.cos((q.t5 / T) * Math.PI * 2) * (1 - 0.02 * (q.t5 / T));
      q.y = at2(q.x);
      if (doing() === "physics") r.g.gx = clamp((q.x - r.m.x) / 15, -8, 8);
    };
    S.glide();
    yield r.w8(1350);
    // Here it comes.
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3, sy: 1.05 });
    S.glide();
    yield r.w8(560);
    r.to({ oL: 0.02, oR: 0.02, brow: -0.7, ear: -0.5, sy: 0.9 });
    yield r.w8(620);
    // And there it goes again. One eye. The other one.
    r.to({ oL: d > 0 ? 0.05 : 0.9, oR: d > 0 ? 0.9 : 0.05, brow: 0, ear: 0.6 });
    yield r.w8(420);
    glad(r, { sy: 1.08, ear: 1.1 });
    cheers2(r, 12);
    yield r.w8(520);
    // It thanks the audience.
    r.to({ b: 21 * d, sy: 0.92, ear: 0 });
    while (w.t5 < 2 * T - 0.07) yield r.w8(30);
    // Quite correct: it comes back to where it has started.
    S.land(0.8);
    r.kick({ b: -190 * d, sy: -5, ear: 14 });
    r.hat.vx = -260 * d;
    r.hat.vy = 160;
    w.reach5 = Math.abs(X - w.x) * 0.72;
    w.t5 = 0;
    r.burst("spark", 5, () => at(r, w, { vx: rnd(-120, 120), vy: rnd(-130, -20), s: 1, life: 0.4 }));
    r.to({ b: -6 * d, oL: 1.7, oR: 0.6, c: 0, sy: 0.95 });
    r.tw("x", clamp(r.m.x - 16 * d, r.lo, r.hi), 240, out);
    r.tw("dizzy", 1, 200);
    yield r.w8(900);
    r.tw("dizzy", 0, 500);
    r.to({ b: 0, oL: 0.9, oR: 0.9, [d > 0 ? "ex" : "ax"]: -8 * d, [d > 0 ? "ey" : "ay"]: -10 });
    yield r.w8(400);
    // And that has been proved, too.
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, sy: 1.02 });
    yield r.w8(700);
    w.leave(r);
  },
  // This is how it began, that other time.
  *apples(r, d) {
    const x0 = r.m.x,
      t = put(r, x0 + 38 * d, r.base, [84, 4, 84, 190], drawTree, { d, sway: 0, back: true });
    yield grows(r, t, 460);
    // Shade, a trunk, and nothing to do until four.
    r.to({ sy: 0.86, b: 8 * d, oL: 0, oR: 0, c: 0.4, ear: 0, ex: 0, ey: 0, gx: 0, gy: 0 });
    yield r.w8(500);
    for (let i = 0; i < 2; i++) {
      r.fx("z", { x: 92, y: 18, vx: 6, vy: -18, sway: 4, s: 1, life: 1.3 });
      yield r.w8(420);
    }
    const a = put(r, x0 - 8 * d, Math.min(r.fl + 150, r.Hh - 20), [16, 12, 18, 20], drawApple, { k: 0.1, d, sides: 360, low: 9 });
    slide(r, a, "k", 1, 200, spring2);
    slide(r, t, "sway", 1.4, 160).then(() => slide(r, t, "sway", 0, 400));
    yield r.w8(200);
    yield falls5(r, a, crownOf(r)[1] + 12);
    // !
    r.kick({ sy: -5, ear: 12 });
    r.hat.vy = 150;
    Object.assign(a, { g: 900, vx: -70 * d, vy: 190, vr: -420 * d, bounce: 0.4 });
    r.to({ sy: 1, b: 0, oL: 1.7, oR: 1.7, c: 0, gx: 0, gy: -7 });
    yield r.w8(620);
    r.to({ gx: -6 * d, gy: 5, oL: 1, oR: 1 });
    yield r.w8(500);
    // From up there, to down here. Every time?
    r.to({ gy: -7, ear: 1.2 });
    yield r.w8(260);
    r.to({ gy: 6 });
    yield r.w8(260);
    r.kick({ sy: 3, ear: 9 });
    r.fx("bang", { x: 60, y: 0, vy: -16, s: 1.2, life: 0.7 });
    r.to({ oL: 1.4, oR: 1.4, gx: 0, gy: 0, c: -0.6 });
    yield r.w8(500);
    // Once is not science. It gives the trunk a push.
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 20, b: 10 * d, c: 0, oL: 0.8, oR: 0.8, gx: 5 * d, gy: -5 }, 1.6);
    S.land(0.6);
    slide(r, t, "sway", 4, 90).then(() => slide(r, t, "sway", 0, 600, spring2));
    r.burst("bit", 5, () => off(r, t, rnd(-50, 40), rnd(110, 160), { vx: rnd(-30, 30), vy: 30, g: 60, vr: rnd(-200, 200), col: "#8aae6b", s: 1.1, life: 1.1 }));
    const m = put(r, x0 + 78 * d, Math.min(r.fl + 150, r.Hh - 20), [24, 18, 24, 18], drawMelon, { k: 0.3, low: 15, sides: 180, rot: 20 * d });
    slide(r, m, "k", 1, 160, spring2);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(150);
    r.to({ gx: 7 * d, gy: 5, oL: 1.2, oR: 1.2 });
    yield falls5(r, m, r.base + 15, () => { m.sqV = -3; });
    r.burst("dust", 4, (i) => off(r, m, (i - 1.5) * 14, 0, { vx: (i - 1.5) * 50, vy: -20, s: 0.9, life: 0.5 }));
    r.kick({ sy: 2 });
    yield r.w8(400);
    glad(r, { gx: 4 * d });
    yield r.w8(500);
    // And how large may it get, before that stops being true?
    const s2 = put(r, x0, r.base + 1, [60, 6, 60, 6], (g, q) => g.oval(0, 0, 50 * q.dark, 5 * q.dark, "#1c2030", "", 0, 0.42), { dark: 0, calm: true });
    slide(r, s2, "dark", 1, 1500, inn);
    r.to({ oL: 1, oR: 1, c: 0, gx: 0, gy: 0 });
    yield r.w8(520);
    r.to({ gy: 6, oL: 0.8, oR: 1.1 });
    yield r.w8(430);
    r.to({ gy: -8, oL: 1.7, oR: 1.7, ear: 1.3 });
    yield r.w8(230);
    const s = (d > 0 ? x0 - r.lo : r.hi - x0) > 108 ? -d : d,
      big = put(r, x0, r.Hh + 90, [62, 46, 62, 92], drawApple, { k: 4.2, d });
    slide(r, big, "y", r.base + 38, 420, inn).then(() => {
      if (big.gone || big.leaving) return;
      S.land(1.6);
      big.sqV = -3;
      s2.gone = true;
      r.burst("dust", 8, (i) => off(r, big, (i - 3.5) * 16, -34, { vx: (i - 3.5) * 46, vy: -30, s: 1.4, life: 0.7 }));
      slide(r, t, "sway", 5, 90).then(() => slide(r, t, "sway", 0, 700, spring2));
      a.sqV = m.sqV = -3;
      if (doing() === "physics") r.kick({ sy: 5, ear: 10 });
    });
    yield go(r, clamp(x0 + 112 * s, r.lo, r.hi), { v: 330, rate: 17, lean: 9 * 1 });
    r.to({ gx: -7 * s, gy: -2, oL: 1.6, oR: 1.6, b: 6 * s, c: 0 });
    yield r.w8(800);
    // Still true. Then somebody comes out to see what that was.
    const h = worm(r, x0 + 12 * d, r.base + 78, { d: s, k: 1.3 });
    r.fx("puff", off(r, h, 0, 0, { vy: -14, s: 0.7, grow: 0.5, life: 0.5 }));
    slide(r, h, "out4", 1, 420, spring2);
    yield r.w8(700);
    r.to({ oL: 1.2, oR: 1.2, b: 0 });
    h.joy = true;
    yield r.w8(300);
    // One flat in the best position, and it is all to eat.
    glad(r, { gx: -5 * s });
    r.to({ [s > 0 ? "ax" : "ex"]: 6 * s, [s > 0 ? "ay" : "ey"]: -20, ear: 1.3 });
    for (let i = 0; i < 3; i++) {
      r.kick({ ear: i % 2 ? -7 : 7 });
      h.sways = i % 2 ? 4 : -4;
      yield r.w8(210);
    }
    h.sways = 0;
    r.fx("heart", off(r, h, 0, 40, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(700);
    s2.gone = true;
    h.leave(r);
    for (const q of [big, a, m, t]) q.leave(r);
  },
  // One thing leads to another. At the end there is tea.
  *chain(r, d) {
    const x0 = r.m.x,
      tiles = [];
    r.to({ ex: 0, ey: 0, b: 0, gx: 5 * d, gy: 4 });
    for (let i = 0; i < 7; i++) {
      const q = put(r, x0 + (50 + i * 18) * d, r.base, [14, 4, 40, 36], drawTile, { col2: ["#e5707f", "#e2a93c", "#5fb07a", "#5f8ddb"][i % 4], d, k: 0.1 });
      slide(r, q, "k", 1, 190, spring2);
      tiles.push(q);
      S.pat();
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 26 : 16) * d, [d > 0 ? "ey" : "ay"]: 34, b: (4 + i) * d });
      yield r.w8(95);
    }
    const lx = x0 + 214 * d,
      v = put(r, lx, r.base, [36, 4, 36, 30], drawLever, { tips2: -20, d }),
      c = put(r, lx + 25 * d, r.base + 21, [8, 8, 8, 8], (g) => {
        solid(g, "M-5 -5H5V5H-5Z", WH, 1.4, 0.95);
        g.path("M-2 -2H0", "", "#dfe6fb", 1.2, 1);
      }, { d });
    // The far end is down, and on it there is one lump of sugar.
    v.tips2 = 20;
    c.y = r.base + 5;
    grows(r, v, 220);
    slide(r, c, "k", 1, 200);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, gx: 7 * d, gy: 3, oL: 0.9, oR: 0.9 });
    yield r.w8(400);
    // The cup.
    const m = put(r, r.m.x, r.fl + 40, [16, 4, 20, 22], drawCup, { k: 0.1, tea: 1, d });
    slide(r, m, "k", 1, 200, spring2);
    let s = d;
    m.move = (q, dt) => {
      q.x = nears(q.x, r.m.x + 34 * s, 26, dt);
      q.y = r.fl + 32 + r.m.y + (r.v.sy - 1) * 30 - (q.tilts || 0);
      q.d = s;
    };
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6, c: 0.5 });
    yield r.w8(420);
    // With one finger.
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 26, b: 9 * d, gx: 6 * d, gy: 2, oL: 1, oR: 1, c: 0 }, 1.6);
    yield r.w8(160);
    const FALL = 105;
    tiles.forEach((q, i) =>
      r.later(i * FALL, () => {
        if (q.gone || q.leaving) return;
        S.pat();
        slide(r, q, "rot", (i < 6 ? 60 : 78) * d, 250, inn).then(() => { q.sqV = -0.6; });
      })
    );
    const cx = clamp(x0 + 300 * d, r.lo, r.hi);
    let up = false;
    r.later(6 * FALL + 235, () => {
      if (c.gone || c.leaving) return;
      S.land(0.6);
      slide(r, v, "tips2", -20, 90, out);
      v.sqV = -1.4;
      up = true;
      c.vr = 700 * d;
      const from = c.x,
        y0 = c.y + 24,
        high = Math.max(120, Math.min(r.Hh + 40 - y0, 330));
      r.fn("sugar", 2100, (p) => {
        c.x = mix(from, m.x, ease(p));
        c.y = mix(y0, m.y + 24, p) + 4 * high * p * (1 - p);
      }, lin).then(() => {
        if (c.gone || c.leaving) return;
        c.gone = c.sudden = true;
        S.pat();
        m.sqV = -2;
        r.burst("drop", 5, (i) => off(r, m, (i - 2) * 4, 20, { vx: (i - 2) * 30, vy: -80, g: 420, col: "#b5713a", s: 0.8, life: 0.5 }));
        up = false;
      });
    });
    yield r.w8(140);
    // And now it has to be at the other end before it is.
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield go(r, cx, { v: 215, rate: 16, lean: 8 });
    r.dir = -d;
    s = -d;
    r.to({ b: 0, gx: -4 * d, gy: -8, oL: 1.3, oR: 1.3, ear: 1.1 });
    // It has gone up. It has not come down yet. A little to the left. A little to the right.
    for (let i = 0; up || c.y > r.base + 100; i++) {
      if (c.gone || i > 24) break;
      if (i % 3 === 1) {
        r.tw("x", clamp(cx + ([-9, 7, -5, 4][(i / 3) | 0] || 0), r.lo, r.hi), 190);
        S.step(i);
      }
      r.to({ b: (i % 2 ? 3 : -3) });
      yield r.w8(95);
    }
    r.kick({ sy: -2 });
    r.to({ b: 0, gy: 4, gx: -5 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(520);
    // Everything has been calculated.
    r.to({ gy: 0, gx: 0, oL: 0.5, oR: 0.5, c: 0.5 });
    m.tilts = -14;
    slide(r, m, "rot", 18 * d, 260);
    yield r.w8(700);
    slide(r, m, "tea", 0.2, 500);
    glad(r, { sy: 1.05, bl: 0.5 });
    r.fx("heart", { x: 60, y: 10, vy: -26, sway: 5, s: 1.1, life: 1.4 });
    slide(r, m, "rot", 0, 300);
    m.tilts = 0;
    cheers2(r, 12);
    yield r.w8(1000);
    m.leave(r);
    v.leave(r);
    for (const q of tiles) q.leave(r);
  },
};
CLIPS.physics = function* (r) {
  const d = yield* stage(r, 330);
  // Something heavy.
  r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: -14, ear: 1, b: 4 * d, gx: 6 * d, gy: -3, oL: 0.9, oR: 0.9 });
  const w = put(r, r.m.x + 52 * d, r.fl + 88, [12, 12, 12, 12], (g) => {
    knob(g, 0, 0, 9, 9, "#8d95a6", 2, 0.95);
    g.oval(-3, -3.4, 2.6, 1.8, WH, "", 0, 0.5);
  }, { k: 0.1, low: 9 });
  slide(r, w, "k", 1, 180, spring2);
  yield r.w8(520);
  r.to({ gy: 6 });
  yield falls5(r, w, r.base + 9);
  r.burst("dust", 3, (i) => off(r, w, (i - 1) * 8, -8, { vx: (i - 1) * 50, vy: -20, s: 0.8, life: 0.4 }));
  r.kick({ sy: 2 });
  yield r.w8(200);
  nods(r);
  yield r.w8(420);
  // And something light. That takes longer. It has the time.
  const f = put(r, r.m.x + 52 * d, r.fl + 92, [18, 10, 18, 10], (g) => {
    g.path("M-14 4Q-4 -8 14 -5Q6 7 -14 4Z", "#dfe6fb", "#7c8fd0", 1.4, 1);
    g.path("M-16 5Q0 0 11 -4M-4 1L-2 -5M2 -0.6L5 -5.4M-1 0L2 4", "", "#7c8fd0", 1, 0.9);
  }, { k: 0.1 });
  slide(r, f, "k", 1, 180, spring2);
  r.to({ gx: 6 * d, gy: -3 });
  yield r.w8(320);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  const y0 = f.y;
  yield r.fn("feather3", 1500, (p) => {
    f.x = r.m.x + 52 * d + Math.sin(p * 11) * 15 * (1 - p * 0.4);
    f.y = mix(y0, r.base + 5, p) + Math.abs(Math.cos(p * 11)) * 5 * (1 - p);
    f.rot = Math.sin(p * 11 + 1.4) * 24 * (1 - p);
    r.g.gx = 6 * d + Math.sin(p * 11) * 2;
    r.g.gy = mix(-3, 6, p);
    r.g.b = Math.sin(p * 11) * 4;
  }, lin);
  nods(r);
  w.leave(r);
  f.leave(r);
  r.to({ b: 0, gx: 0, gy: 0, oL: 0.7, oR: 0.7 });
  yield r.w8(450);
  yield* ends(r, "physics", d);
  rest(r);
};

// ---- where is it? ----

const drawSpecs = (g) => spectacles(g, [{ ex: -13, ey: 0 }, { ex: 13, ey: 0 }], 1, 1, "#3a2f3a", 0.16, 0);
// Lenses that make everything larger: also whoever is behind them. at: where the eyes are.
function bigEyes(g, a, x, y, k) {
  g.save();
  g.move(x, y);
  g.size(k, k);
  for (const s of [-13, 13]) {
    g.oval(s, 0, 10.6, 10.6, "#f4f9ff", "", 0, 0.95);
    if (a.joy) g.path(`M${s - 6} 2Q${s} -7 ${s + 6} 2`, "", INK, 3, 1);
    else {
      g.oval(s + (a.hx || 0) * 1.2, 0.6, 5.4, 6.8 * Math.max(0.12, a.lid === undefined ? 1 : a.lid), INK, "", 0, 1);
      g.oval(s + (a.hx || 0) * 1.2 + 1.8, -2.2, 1.7, 1.9, WH, "", 0, 0.95);
    }
  }
  drawSpecs(g);
  g.restore();
}
function drawPretzel(g, a) {
  const D = "M-13 9Q-3 15 0 6Q3 -4 -3 -8Q-14 -15 -18 -4Q-20 6 -10 7Q0 6 9 11M13 9Q3 15 0 6Q-3 -4 3 -8Q14 -15 18 -4Q20 6 10 7Q0 6 -9 11";
  if (a.bitten) {
    const E = "M-13 9Q-3 15 0 6Q3 -4 -3 -8Q-14 -15 -18 -4Q-20 6 -10 7Q-2 6 5 9M0 6Q-3 -4 3 -8";
    g.path(E, "", "#7a4a20", 7.4, 1);
    g.path(E, "", "#c9843c", 5, 1);
  } else {
    g.path(D, "", "#7a4a20", 7.4, 1);
    g.path(D, "", "#c9843c", 5, 1);
  }
  for (const [x, y] of [[-17, -5], [-9, -10], [-14, 7], [-2, 8]].concat(a.bitten ? [] : [[16, -5], [9, -10], [13, 7], [4, 9]])) g.path(`M${x} ${y}l1.6 0.8`, "", WH, 1.8, 0.95);
}
// The page of the day. It has pictures on it: that much one can still make out.
function drawSheet2(g, a) {
  solid(g, "M-20 -26H15L20 -21V26H-20Z", "#fbfcff", 1.8, 0.95);
  g.path("M-14 -18H9M-14 -12H13M-14 -6H11M-14 8H13M-14 14H8M-14 20H11", "", "#a3b0da", 1.7, a.blur ? 0.3 : 0.95);
  if (a.blur) g.path("M-14 -17H9M-13 -11H13M-15 -5H11M-14 9H13M-13 15H8M-15 21H11", "", "#a3b0da", 3, 0.25);
  g.path("M2 -2H13V5H2Z", "#ffd84d", "#c99a12", 1.2, 0.9);
}
// Nearer. Further away. It does not help.
function* squints(r, d, p) {
  for (let i = 0; i < 3; i++) {
    p.near3 = i % 2 ? 18 : -14;
    r.to({ oL: 0.32, oR: 0.32, brow: 0.35, b: (i % 2 ? -5 : 8) * d, gx: 5 * d, gy: 2 });
    yield r.w8(420);
  }
  p.near3 = 0;
}
// A knot in its own corner. One makes it so that one remembers something.
function drawKnot(g, a) {
  g.path("M-2 2Q-9 8 -13 4M2 3Q7 10 12 8", "", "#7c8fd0", 6.4, 1);
  g.path("M-2 2Q-9 8 -13 4M2 3Q7 10 12 8", "", WH, 4, 1);
  knob(g, 0, 0, 6.6, 5.8, WH, 1.8, 0.95);
  g.path("M-5 -1Q0 -5 5 0M-3.6 3Q0 0 4.4 3.4", "", "#a3b0da", 1.4, 0.9);
}
const MINDS = [
  // A cake. No.
  (g) => {
    solid(g, "M-12 8V-4H12V8Z", "#ffb6c6", 1.6, 0.95);
    g.path("M-12 -4Q-8 1 -4 -4Q0 1 4 -4Q8 1 12 -4", WH, "", 0, 1);
    g.path("M0 -5V-11", "", "#5f8ddb", 2.4, 1);
    g.oval(0, -13.4, 1.8, 2.6, "#ffb35c", "", 0, 1);
  },
  // An umbrella. No.
  (g) => {
    g.path("M0 -12V8Q0 12 -4 11", "", "#8f5f3c", 2, 1);
    solid(g, "M-14 -1Q-12 -14 0 -14Q12 -14 14 -1Q9 -5 5 -1Q0 -5 -5 -1Q-9 -5 -14 -1Z", "#e5707f", 1.4, 0.95);
  },
  // The moon. Perhaps?
  (g) => {
    g.path("M4 -12Q-10 -10 -10 1Q-8 12 6 10Q-2 4 -2 -2Q-2 -8 4 -12Z", "#ffe08a", "#c99a12", 1.4, 1);
    g.path("M9 -6l0 0.2M12 2l0 0.2", "", "#ffe08a", 3, 1);
  },
];
function drawMind(g, a) {
  g.oval(-16, 24, 2.6, 2.4, "#fbfcff", "#a3b0da", 1.2, 1);
  g.oval(-11, 17, 4, 3.6, "#fbfcff", "#a3b0da", 1.2, 1);
  solid(g, "M-20 8Q-30 4 -25 -6Q-26 -18 -13 -17Q-6 -27 5 -20Q18 -23 21 -11Q31 -4 23 5Q18 14 6 11Q-8 17 -20 8Z", "#fbfcff", 1.4, 0.95);
  g.save();
  g.size(0.86, 0.86);
  if (a.mind) a.mind(g, a);
  g.restore();
  if (a.no4 > 0.02) g.path(`M-14 -14L${f1(-14 + 28 * Math.min(1, a.no4 * 2))} ${f1(-14 + 26 * Math.min(1, a.no4 * 2))}` + (a.no4 > 0.5 ? `M14 -14L${f1(14 - 28 * (a.no4 * 2 - 1))} ${f1(-14 + 26 * (a.no4 * 2 - 1))}` : ""), "", "#d8394f", 3.4, 0.9);
}
const drawBowl = (g, a) => {
  if (a.fills > 0.02) g.path(`M-13 -9Q-6 ${f1(-9 - 9 * a.fills)} 0 ${f1(-9 - 8 * a.fills)}Q7 ${f1(-9 - 10 * a.fills)} 13 -9Z`, "#a8673c", "#7a4a20", 1.2, 1);
  solid(g, "M-15 -9H15L19 0H-19Z", "#5f8ddb", 1.6, 0.95);
  g.path("M-8 -5Q-2 -9.4 4 -5L9 -8V-1.6L4 -5Q-2 -0.6 -8 -5Z", WH, "", 0, 0.95);
};
ENDS.absent = {
  // It has looked everywhere, except in one place.
  *forehead(r, d, p) {
    r.tw("specs", 1, 260, ease);
    S.pat();
    yield r.w8(280);
    r.to({ ex: 14, ey: 34, ax: -14, ay: 34, oL: 0, oR: 0 });
    for (let i = 0; i < 3; i++) {
      r.kick({ ex: i % 2 ? 60 : -60, ax: i % 2 ? 60 : -60 });
      yield r.w8(180);
    }
    // And now, where was it?
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.8, oR: 0.8, gx: 5 * d, gy: 2, b: 0 });
    p.blur = true;
    yield r.w8(400);
    yield* squints(r, d, p);
    // They cannot be far. They never are.
    r.to({ gx: 0, brow: 0, oL: 0.45, oR: 0.45, b: 0 });
    slide(r, p, "k", 0.02, 200);
    yield r.w8(300);
    for (const s of [-d, d]) {
      r.dir = s;
      r.to({ b: 16 * s, sy: 0.9, [s > 0 ? "ex" : "ax"]: 24 * s, [s > 0 ? "ey" : "ay"]: 62, [s > 0 ? "ax" : "ex"]: 0, [s > 0 ? "ay" : "ey"]: 0, gx: 5 * s, gy: 5 });
      for (let i = 0; i < 4; i++) {
        r.kick(s > 0 ? { ex: i % 2 ? 120 : -120 } : { ax: i % 2 ? 120 : -120 });
        S.pat();
        yield r.w8(170);
      }
    }
    // Something with two round holes. There they are!
    const z = put(r, r.m.x + 40 * d, r.base + 12, [24, 16, 24, 16], drawPretzel, { k: 0.1, d });
    slide(r, z, "k", 1, 200, spring2);
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1, life: 0.6 });
    yield r.w8(400);
    r.to({ b: 0, sy: 1, ex: 0, ey: 0, ax: 0, ay: 0, [d > 0 ? "ex" : "ax"]: 4 * d, [d > 0 ? "ey" : "ay"]: 26, gx: 0, gy: 0 });
    yield arc(r, z, r.m.x + 1, r.fl + 34, 20, 420);
    z.move = (q) => {
      q.x = r.m.x + r.v.gx * 0.9 + r.v.b * 0.3;
      q.y = r.fl + 32 + r.m.y + (r.v.sy - 1) * 34 - r.v.gy * 0.7;
      q.rot = r.v.b * 0.8;
    };
    S.pat();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    glad(r);
    yield r.w8(400);
    // Much better.
    p.blur = false;
    slide(r, p, "k", 1, 200, spring2);
    r.to({ gx: 6 * d, gy: 1, oL: 0.9, oR: 0.9, c: 0.4, b: 4 * d });
    for (let i = 0; i < 3; i++) {
      r.to({ gx: (i % 2 ? 8 : 4) * d, gy: 1 + i });
      yield r.w8(330);
    }
    // It smells good, too.
    r.to({ gx: 0, gy: 4, b: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(300);
    for (let i = 0; i < 2; i++) {
      r.kick({ sy: 1.6 });
      yield r.w8(160);
    }
    r.to({ sy: 0.94, c: 1 });
    S.crush();
    z.bitten = true;
    r.burst("crumb", 8, () => off(r, z, rnd(0, 16), rnd(-6, 8), { vx: rnd(-40, 60), vy: rnd(-60, 0), g: 420, s: 0.9, life: 0.7 }));
    yield r.w8(300);
    r.to({ sy: 1.03, c: -0.4, oL: 0.1, oR: 0.1 });
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: i % 2 ? 1.4 : -1.4 });
      yield r.w8(150);
    }
    // There is pepper on it.
    r.to({ oL: 1.1, oR: 1.1, c: 0.4, gy: -4, sy: 1.08 });
    yield r.w8(330);
    r.to({ sy: 1.14, gy: -7, oL: 0.2, oR: 0.2 });
    yield r.w8(260);
    r.to({ sy: 0.8, b: 14 * d, gy: 5, oL: 0, oR: 0, c: 1 }, 1.9);
    z.move = null;
    Object.assign(z, { g: 700, vx: 150 * d, vy: 130, vr: 420 * d, low: 12, sides: 180, bounce: 0.3 });
    r.burst("puff", 4, (i) => ({ x: 60 + 26 * d, y: 78, vx: (60 + i * 24) * d, vy: (i - 1.5) * 24, s: 0.8, grow: 0.7, life: 0.6 }));
    r.hat.vy = 130;
    // What was that, on its nose?
    r.tw("specs", 0, 190, inn).then(() => { S.pat(); r.kick({ sy: -1.4 }); });
    yield r.w8(330);
    r.to({ sy: 1, b: 0, gy: 0, gx: 0, oL: 1.5, oR: 1.5, c: 0 });
    yield r.w8(700);
    r.to({ gx: 0, gy: 2, oL: 1, oR: 1 });
    r.fx("ask", { x: 74, y: 0, vy: -14, s: 1.1, life: 0.9 });
    yield r.w8(500);
    // Nobody has seen that.
    r.to({ gx: 7 * d, gy: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    r.to({ gx: -7 * d });
    yield r.w8(330);
    glad(r, { gx: 4 * d, bl: 0.8 });
    yield r.w8(900);
    z.leave(r);
  },
  // Somebody else has been waiting for them for a long time.
  *borrowed(r, d, p) {
    p.blur = true;
    // It puts them down for a moment.
    r.to({ [d > 0 ? "ax" : "ex"]: -6 * d, [d > 0 ? "ay" : "ey"]: 34, oL: 0.5, oR: 0.5, gx: 0 });
    yield r.w8(200);
    r.m.specs = 2;
    const q = put(r, r.m.x, r.fl + 34, [26, 14, 26, 14], drawSpecs, { d: 1 }),
      home = clamp(r.m.x - 58 * d, 30, r.U - 30);
    yield arc(r, q, home, r.base + 12, 12, 420);
    S.pat();
    r.to({ ex: 14, ey: 34, ax: -14, ay: 34, oL: 0, oR: 0, brow: -0.2 });
    const m = mouse(r, edgeOf(r, -d), r.base, { d, sits: 99, flees: 130, sees: [home, r.base + 14] });
    for (let i = 0; i < 3; i++) {
      r.kick({ ex: i % 2 ? 60 : -60, ax: i % 2 ? 60 : -60 });
      yield r.w8(200);
    }
    // While it rubs its eyes.
    yield slide(r, m, "x", home - 13 * d, clamp(Math.abs(m.x - home) * 3, 500, 1500), glide);
    m.sqV = 2;
    q.gone = q.sudden = true;
    m.wears = (g, a) => bigEyes(g, a, 4, -1, 0.62);
    m.box = [44, 8, 50, 70];
    S.pat();
    yield r.w8(300);
    m.sees = [m.x + 60 * d, r.base + 20];
    m.sit = 0.5;
    m.sits = 0;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.4, oR: 0.4, brow: 0.2, gx: -4 * d, gy: 5 });
    yield r.w8(500);
    // It has them. They are warm, and they have whiskers.
    r.to({ [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: 60, b: -14 * d, sy: 0.94 });
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ax: i % 2 ? 120 : -120 } : { ex: i % 2 ? 120 : -120 });
      S.pat();
      yield r.w8(180);
    }
    m.d = d;
    m.sees = [r.m.x, r.fl + 60];
    r.to({ [d > 0 ? "ax" : "ex"]: -14 * d, [d > 0 ? "ay" : "ey"]: 44, b: -4 * d, sy: 1 });
    // Up with them, and on.
    m.sqV = 3;
    m.wag = 2;
    const x1 = m.x,
      y1 = m.y;
    yield r.fn("lifts6", 420, (t) => {
      m.x = mix(x1, r.m.x - 7 * d, ease(t));
      m.y = mix(y1, r.fl + 45, ease(t));
    });
    m.wears = null;
    r.m.specs = 0;
    m.move = (a) => {
      a.x = r.m.x - 6 * d + r.v.b * 0.5;
      a.y = r.fl + 44 + r.m.y + (r.v.sy - 1) * 40;
      a.rot = r.v.b * 0.6;
    };
    S.pat();
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0, gx: 0, gy: 0, oL: 1.2, oR: 1.2 });
    r.kick({ sy: -2 });
    yield r.w8(600);
    // Everything is so clear! There is only something that tickles.
    glad(r);
    yield r.w8(500);
    p.blur = false;
    r.to({ gx: 5 * d, gy: 2, oL: 0.9, oR: 0.9, c: 0.3 });
    m.sees = [p.x, p.y];
    yield r.w8(700);
    r.to({ gx: 0, gy: -7, oL: 1.1, oR: 1.1 });
    m.sees = [r.m.x + 3 * d, r.fl + 10];
    yield r.w8(600);
    m.joy = true;
    m.sqV = 2;
    r.kick({ ear: 8 });
    r.to({ oL: 0.6, oR: 1.2 });
    yield r.w8(500);
    // It may stay. It turns the pages.
    glad(r, { gx: 4 * d, gy: 1 });
    r.fx("heart", off(r, m, 0, 30, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(500);
    r.to({ oL: 0.8, oR: 0.8, gx: 6 * d, gy: 3, c: 0.4 });
    m.sees = [p.x, p.y];
    m.joy = false;
    for (let i = 0; i < 3; i++) {
      r.to({ gx: (i % 2 ? 7 : 3) * d, gy: 2 + i });
      yield r.w8(420);
    }
    m.move = null;
    m.sits = 99;
    m.rot = 0;
    p.sqV = 1;
    glad(r);
    yield arc(r, m, r.m.x - 60 * d, r.base, 18, 480);
    yield r.w8(200);
  },
  // There is something that it must not forget.
  *knot(r, d, p) {
    r.to({ gx: 5 * d, gy: 2, b: 0 });
    yield r.w8(300);
    slide(r, p, "k", 0.02, 200);
    const k = put(r, tipOf(r)[0], tipOf(r)[1], [16, 12, 16, 12], drawKnot, { k: 0.1, d: 1 }),
      f = put(r, 0, 0, [32, 30, 32, 28], drawMind, { k: 0.02, no4: 0, mind: null, d: 1 });
    f.move = (q) => {
      q.x = r.m.x + 46 * -d + 2;
      q.y = Math.min(r.fl + 118, r.Hh - 30);
      q.d = -d;
    };
    f.x = f.seenX = r.m.x - 44 * d;
    f.y = f.seenY = Math.min(r.fl + 118, r.Hh - 30);
    k.move = (q) => {
      const [x, y] = tipOf(r);
      q.x = x - 2;
      q.y = y - 3;
      q.rot = r.v.ear * 14 - 14;
    };
    r.to({ ear: 1.3 });
    slide(r, k, "k", 1, 260, spring2);
    r.kick({ ear: 8 });
    yield r.w8(400);
    // What is that? It has done it itself. It has had a reason.
    r.to({ gx: 6, gy: -7, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    r.fx("ask", { x: 92, y: 0, vy: -12, s: 1.1, life: 1 });
    const x = clamp(r.m.x + 96 * d, 40, r.U - 40),
      c = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.1, sees: [r.m.x, r.fl + 40] }),
      b = put(r, 0, r.base, [22, 4, 22, 20], drawBowl, { fills: 0, d: 1 });
    b.move = (q) => { q.x = c.x - 40 * d; };
    b.x = b.seenX = c.x - 40 * d;
    yield slide(r, c, "x", x, clamp(Math.abs(c.x - x) * 3, 800, 1900), glide);
    b.move = null;
    r.to(PONDERS);
    // It is not looking. She waits.
    for (let i = 0; i < 3; i++) {
      f.mind = MINDS[i];
      f.no4 = 0;
      slide(r, f, "k", 1, 200, spring2);
      yield r.w8(i ? 200 : 420);
      // She pushes the bowl a little nearer.
      slide(r, c, "paw", 0.8, 120, out).then(() => slide(r, c, "paw", 0, 200));
      slide(r, b, "x", b.x - 7 * d, 180);
      S.pat();
      yield r.w8(320);
      slide(r, f, "no4", 1, 200);
      r.kick({ b: 60 });
      yield r.w8(330);
      slide(r, f, "k", 0.02, 130);
      yield r.w8(160);
    }
    c.ear = 12;
    c.sqV = 2;
    r.fx("note", off(r, c, 0, 70, { vy: -20, sway: 5, s: 1, life: 1 }));
    yield r.w8(330);
    r.to({ ex: 0, ey: 0, gx: 6 * d, gy: 4, oL: 1, oR: 1, c: 0 });
    yield r.w8(600);
    // Oh!
    f.leave(r);
    r.fx("bang", { x: 60, y: 2, vy: -18, s: 1.2, life: 0.7 });
    startled(r, { gx: 6 * d, gy: 4 });
    yield r.w8(500);
    yield go(r, clamp(b.x - 34 * d, r.lo, r.hi), { v: 90, rate: 11, lean: 5 });
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 26, b: 12 * d, gx: 5 * d, gy: 5, oL: 0.7, oR: 0.7 });
    for (let i = 0; i < 5; i++) {
      r.burst("bit", 3, () => off(r, b, rnd(-6, 6), 34, { vx: rnd(-10, 10), vy: 40, g: 500, vr: rnd(-300, 300), col: "#a8673c", s: 1, life: 0.28 }));
      slide(r, b, "fills", (i + 1) / 5, 120);
      S.pat();
      yield r.w8(140);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    c.sees = [b.x, 0];
    c.joy = true;
    for (let i = 0; i < 3; i++) {
      c.sqV = -1.4;
      b.shake = 0.6;
      slide(r, b, "fills", 1 - (i + 1) * 0.3, 200);
      r.burst("crumb", 2, () => off(r, b, rnd(-8, 8), 12, { vx: rnd(-30, 30), vy: -40, g: 400, s: 0.7, life: 0.5 }));
      yield r.w8(260);
    }
    r.fx("heart", off(r, c, 0, 72, { vy: -24, sway: 5, s: 1.1, life: 1.4 }));
    glad(r, { gx: 4 * d, ear: 1.3 });
    yield r.w8(400);
    // It may come undone now.
    r.kick({ ear: 14 });
    slide(r, k, "k", 0.02, 200).then(() => { k.gone = true; });
    r.burst("fluff", 3, () => ({ x: 96, y: 26, vx: rnd(-30, 30), vy: rnd(-40, -10), s: 0.6, life: 0.6 }));
    S.fold();
    yield r.w8(700);
    b.leave(r);
    c.leave(r);
  },
};
CLIPS.absent = function* (r) {
  const d = yield* stage(r, 200),
    // It is on its way to somewhere. It reads while it walks.
    p = put(r, r.m.x + 43 * d, r.fl + 29, [24, 28, 24, 28], drawSheet2, { k: 0.1, blur: false, near3: 0, d: 1 });
  p.move = (q, dt) => {
    q.shift = nears(q.shift || 0, q.near3, 9, dt);
    q.x = r.m.x + (43 + q.shift) * d + r.v.b * 0.4;
    q.y = r.fl + 29 + r.m.y + (r.v.sy - 1) * 30;
    q.rot = r.v.b * 0.5;
  };
  slide(r, p, "k", 1, 220, spring2);
  r.to({ gx: 5 * d, gy: 3, oL: 0.8, oR: 0.8, c: 0.3, [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 34 });
  yield r.w8(400);
  for (const s of [1, -1]) {
    const to = clamp(r.m.x + 46 * d * s, r.lo, r.hi);
    r.dir = d * s;
    r.rate = 6;
    r.to({ ga: 0.7, b: 2 * d * s, gx: 5 * d, gy: 3 });
    yield r.tw("x", to, 900, lin);
    r.to({ ga: 0, b: 0 });
    yield r.w8(260);
  }
  // Its eyes are tired. It pushes them up for a moment.
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gx: 0, gy: 0, sy: 1.04, oL: 0.2, oR: 0.2, c: 0.4 });
  yield r.w8(260);
  r.to({ [d > 0 ? "ax" : "ex"]: -4 * d, [d > 0 ? "ay" : "ey"]: 26 });
  yield r.w8(160);
  yield* ends(r, "absent", d, p);
  if (!p.leaving) p.leave(r);
  if (r.m.specs) r.tw("specs", 0, 300);
  rest(r);
};

// ---- books, books, books ----

const SPINES = ["#e5707f", "#5f8ddb", "#e2a93c", "#5fb07a", "#8d6ab0", "#d98f5a", "#4f9fa6"];
// full: how many of its books are still in it, 0 to 1. gap: one is missing.
function drawShelf(g, a) {
  solid(g, "M-31 0V-132H31V0Z", "#a5744a", 3, 0.95);
  for (let i = 0; i < 4; i++) g.path(`M-26 ${-6 - i * 31}V${-33 - i * 31}H26V${-6 - i * 31}Z`, "#6b4526", "", 0, 0.9);
  // One path for each color: there are many of them.
  const all = SPINES.map(() => "");
  let k = 0;
  for (let i = 0; i < 4; i++) {
    let x = -25;
    const y = -6 - i * 31;
    for (let n = 0; x < 19; n++) {
      const w = 4.6 + ((n * 7 + i * 5 + a.row * 3) % 4),
        h = 18 + ((n * 5 + i * 11 + a.row * 7) % 7);
      k++;
      if (((k * 29) % 41) / 41 < a.full && !(a.gap && i === 2 && n === 3)) all[(n * 3 + i + a.row * 2) % SPINES.length] += `M${f1(x)} ${y}V${y - h}H${f1(x + w)}V${y}Z`;
      x += w + 0.5;
    }
  }
  all.forEach((p, i) => p && g.path(p, SPINES[i], "#3a2a22", 0.7, 0.95));
  g.path("M-26 -6H26M-26 -37H26M-26 -68H26M-26 -99H26", "", "#c99a68", 2.6, 1);
}
// A thick one. wide2: how far it is open. sign: what is on it. It has a title without a word.
function drawTome(g, a) {
  const o = a.wide2 || 0;
  if (o < 0.05) {
    solid(g, "M-16 -20H15Q18 -20 18 -17V17Q18 20 15 20H-16Q-19 20 -19 17V-17Q-19 -20 -16 -20Z", a.col2 || "#e5707f", 2.2, 0.95);
    g.path("M-13 -20V20", "", "#3a2a22", 1.4, 0.5);
    if (a.sign) a.sign(g, a);
    return;
  }
  const w = 6 + 18 * o;
  solid(g, `M${f1(-w - 2)} -17Q${f1(-w / 2)} -21 0 -16Q${f1(w / 2)} -21 ${f1(w + 2)} -17V18Q${f1(w / 2)} 14 0 19Q${f1(-w / 2)} 14 ${f1(-w - 2)} 18Z`, a.col2 || "#e5707f", 2, 0.95);
  g.path(`M${f1(-w)} -16Q${f1(-w / 2)} -20 0 -14V16Q${f1(-w / 2)} 11 ${f1(-w)} 15ZM${f1(w)} -16Q${f1(w / 2)} -20 0 -14V16Q${f1(w / 2)} 11 ${f1(w)} 15Z`, "#fff6d8", "#c9b48a", 1.2, 1);
  let l = "";
  for (let i = 0; i < 4; i++) l += `M${f1(-w + 4)} ${-9 + i * 6}Q${f1(-w / 2)} ${-12 + i * 6} -4 ${-8 + i * 6}M4 ${-8 + i * 6}Q${f1(w / 2)} ${-12 + i * 6} ${f1(w - 4)} ${-9 + i * 6}`;
  if (o > 0.7) g.path(l, "", "#b8a98a", 1.3, 0.9);
}
// What is in it: a shelf, four screws, and one of them is left over.
const MANUAL = (g) => {
  g.path("M-8 -12H6V8H-8ZM-8 -5H6M-8 1H6", "", WH, 2, 1);
  g.path("M9 -10V6Q9 10 13 10", "", "#ffd84d", 2.4, 1);
  g.oval(-4, 13, 1.7, 1.7, WH, "", 0, 1);
};
const drawLadder = (g) => {
  g.path("M-11 0L-7 -124M11 0L7 -124", "", "#6b4526", 5.4, 1);
  g.path("M-11 0L-7 -124M11 0L7 -124", "", "#d9a86a", 3.4, 1);
  let d = "";
  for (let i = 0; i < 7; i++) d += `M${f1(-10 + i * 0.5)} ${-12 - i * 17}H${f1(10 - i * 0.5)}`;
  g.path(d, "", "#6b4526", 4.6, 1);
  g.path(d, "", "#d9a86a", 2.8, 1);
  for (const x of [-11, 11]) g.oval(x, -1, 4, 4, "#5b6178", "#3a3d45", 1.2, 1);
};
ENDS.library = {
  // It was a little tight.
  *topples(r, d, all, x1) {
    const b = put(r, all[0].x - 6 * d, r.base + 80, [22, 22, 22, 22], drawTome, { d: 1, wide2: 0, k: 0.7, rot: 0, sign: MANUAL });
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 6, b: 9 * d, gx: 6 * d, gy: -3, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    // It pulls. It pulls harder.
    for (let i = 0; i < 3; i++) {
      r.to({ b: (3 - i * 6) * d, oL: 0.3, oR: 0.3, brow: 0.5 });
      slide(r, all[0], "rot", -(2 + i * 2) * d, 160, out);
      slide(r, b, "x", b.x - 4 * d, 160);
      r.kick({ sy: -2 });
      yield r.w8(230);
      if (i < 2) {
        slide(r, all[0], "rot", 0, 160);
        r.to({ b: 7 * d });
        yield r.w8(170);
      }
    }
    // There!
    r.to({ b: -16 * d, brow: 0, oL: 1.2, oR: 1.2 }, 1.7);
    S.pat();
    all[0].gap = true;
    slide(r, b, "k", 0.94, 200);
    arc(r, b, r.m.x + 32 * d, r.fl + 40, 26, 300);
    r.tw("x", clamp(r.m.x - 18 * d, r.lo, r.hi), 260, out);
    yield r.w8(330);
    b.move = (q) => {
      q.x = r.m.x + 34 * d + r.v.b * 0.4;
      q.y = r.fl + 36 + r.m.y + (r.v.sy - 1) * 30;
    };
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 30, b: 0, gx: 4 * d, gy: 2 });
    glad(r, { gx: 4 * d });
    // It comes back from the other side. It has gained speed.
    yield slide(r, all[0], "rot", 7 * d, 300, ease);
    r.to({ gx: 7 * d, gy: -4, oL: 1.4, oR: 1.4, c: 0 });
    // One after the other. It is a very large library.
    const lies4 = [66, 72, 90];
    all.forEach((s, i) =>
      r.later(i * 190, () => {
        if (s.gone || s.leaving) return;
        slide(r, s, "rot", lies4[i] * d, 520, inn).then(() => {
          if (s.gone || s.leaving) return;
          S.land(1);
          s.full = 0.12;
          s.shake = 2;
          r.burst("dust", 5, (n) => off(r, s, (30 + n * 24) * d, 6, { vx: (n - 2) * 40, vy: -30, s: 1.4, life: 0.8 }));
          r.burst("bit", 7, (n) => off(r, s, (20 + n * 16) * d, 30, { vx: rnd(-60, 60), vy: rnd(-200, -90), g: 560, vr: rnd(-400, 400), col: SPINES[n], s: rnd(2, 3), life: 1.1 }));
          if (doing() === "library") r.kick({ sy: 3, ear: 7 });
        });
      })
    );
    yield r.w8(420);
    r.to({ gx: 6 * d, gy: 3, oL: 1.7, oR: 1.7, sy: 0.94, ear: -0.4, b: -5 * d });
    yield r.w8(1000);
    r.to({ sy: 1, b: 0, ear: 0.3, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // It looks to the left. It looks to the right. It has the book.
    r.to({ gx: -7 * d, gy: 0 });
    yield r.w8(330);
    r.to({ gx: 5 * d, gy: 3, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    // And what is it about?
    b.comesForward(r);
    slide(r, b, "k", 1.5, 260, spring2);
    yield r.w8(900);
    r.to({ oL: 1.4, oR: 1.4 });
    yield r.w8(300);
    slide(r, b, "wide2", 1, 240);
    S.fold();
    r.to({ gy: 3, oL: 0.9, oR: 0.9 });
    yield r.w8(700);
    slide(r, b, "wide2", 0, 160);
    slide(r, b, "k", 0.94, 200);
    glad(r, { gx: 5 * d });
    yield r.w8(300);
    // One page after the other. It works!
    yield go(r, clamp(r.m.x + 14 * d, r.lo, r.hi), { v: 60 });
    r.to({ [d > 0 ? "ax" : "ex"]: 0, b: 10 * d, gx: 6 * d, gy: 2, oL: 0.8, oR: 0.8, c: 0 });
    for (const [i, s] of all.slice().reverse().entries()) {
      r.kick({ sy: -4 });
      yield slide(r, s, "rot", 0, 300, spring2);
      s.sqV = 1.6;
      S.pat();
      r.burst("bit", 6, (n) => off(r, s, rnd(-50, 50), rnd(0, 20), { vx: rnd(-10, 10), vy: rnd(-330, -220), g: 480, vr: rnd(-300, 300), col: SPINES[(n + i) % 7], s: 2.6, life: 0.55 }));
      slide(r, s, "full", 1, 420, lin);
      yield r.w8(90);
    }
    r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
    glad(r, { gx: 4 * d, sy: 1.05 });
    cheers2(r, 12);
    yield r.w8(700);
    // One screw is left over.
    const n2 = put(r, r.m.x + 20 * d, r.fl + 60, [6, 8, 6, 8], (g) => {
      g.path("M0 -4V7M-3 -1L3 -3M-3 2L3 0M-3 5L3 3", "", "#5b6178", 2, 1);
      g.path("M-5 -6H5L3 -3H-3Z", "#c3cad8", "#5b6178", 1.2, 1);
    }, { g: 700, vy: 60, low: 6, bounce: 0.4, sides: 180, k: 1.3 });
    yield r.w8(500);
    r.to({ gx: 3 * d, gy: 6, oL: 1.2, oR: 1.2, c: 0 });
    yield r.w8(500);
    r.to({ gx: 0, gy: -5, oL: 0.6, oR: 0.6 });
    r.fx("note", { x: 60 - 20 * d, y: 10, vy: -20, sway: 5, s: 0.9, life: 1 });
    r.tw("x", clamp(r.m.x + 14 * d, r.lo, r.hi), 400);
    yield r.w8(700);
    n2.gone = true;
    b.leave(r);
  },
  // In here somebody is reading.
  *hush(r, d, all, x1) {
    const b = put(r, all[0].x - 14 * d, r.base + 80, [28, 22, 28, 60], drawTome, { d: 1, wide2: 0, k: 0.7, col2: "#8d6ab0" });
    all[0].gap = true;
    S.pat();
    slide(r, b, "k", 1.1, 260);
    r.to({ [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: 26, b: 5 * d, gx: 5 * d, gy: 1, oL: 0.9, oR: 0.9 });
    yield arc(r, b, r.m.x + 42 * d, r.fl + 34, 20, 340);
    slide(r, b, "wide2", 1, 260);
    S.fold();
    yield r.w8(500);
    // Its shoes. They have never made such a noise.
    const w = worm(r, b.x + 6 * d, b.y + 14, { d: -d, k: 1.05 });
    w.move = (q) => {
      q.x = b.x + 5 * d;
      q.y = b.y + 13 * b.k;
    };
    b.back = false;
    yield slide(r, w, "out4", 1, 340, spring2);
    r.to({ oL: 1.5, oR: 1.5, b: -5 * d });
    r.kick({ ear: 8 });
    S.pat();
    yield r.w8(400);
    glad(r, { gx: 5 * d });
    r.fx("note", { x: 60, y: 14, vy: -20, sway: 5, s: 1.1, life: 1 });
    yield r.w8(400);
    // Sh!
    w.cross2 = true;
    const hush2 = () => r.burst("bit", 3, (i) => off(r, w, -10 * d, 40, { vx: -(90 + i * 20) * d, vy: (i - 1) * 26, g: 0, col: "#dfe6fb", s: 0.9, life: 0.4 }));
    for (let i = 0; i < 2; i++) {
      w.sways = -5 * d;
      hush2();
      S.glide();
      yield r.w8(130);
      w.sways = 0;
      yield r.w8(130);
    }
    r.to({ oL: 1.4, oR: 1.4, c: 0.4, sy: 0.9, ear: -0.3, gx: 5 * d });
    yield r.w8(600);
    w.cross2 = false;
    // On tiptoe, then. Nobody hears a sheet of paper on tiptoe.
    r.to({ sy: 1.12, oL: 0.8, oR: 0.8 });
    b.move = (q) => {
      q.x = r.m.x + 42 * d;
      q.y = r.fl + 34 + r.m.y;
    };
    for (let i = 0; i < 3; i++) {
      r.dir = -d;
      r.rate = 5;
      r.to({ ga: 0.8, h: 0 });
      yield r.tw("x", clamp(r.m.x - 13 * d, r.lo, r.hi), 330, ease);
      r.to({ ga: 0 });
      r.fx("note", { x: 60, y: 102, vx: -20 * d, vy: -30, s: 0.6, life: 0.6 });
      S.step(i);
      w.cross2 = true;
      r.kick({ sy: -2 });
      r.to({ gx: 6 * d, oL: 1.3, oR: 1.3 });
      yield r.w8(330);
      w.cross2 = false;
      r.to({ oL: 0.7, oR: 0.7 });
    }
    // It has come very close to a feather duster in here. It has been dusty since the year of the first page.
    r.to({ sy: 1.05, gy: -6, oL: 0.9, oR: 0.9, c: 0.4 });
    r.burst("dust", 4, () => ({ x: 60 + rnd(-16, 16), y: 40, vx: rnd(-10, 10), vy: rnd(4, 14), s: 0.7, life: 1, col: "#dfe4f6" }));
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 1.08 + i * 0.05, gy: -7, oL: 0.5 - i * 0.2, oR: 0.5 - i * 0.2, b: -(3 + i * 3) * d });
      w.lid = 1;
      w.sqV = 1.5;
      yield r.w8(300);
    }
    // It holds it. It holds it with both corners.
    r.to({ sy: 0.86, ex: 6, ey: 44, ax: -6, ay: 44, oL: 0, oR: 0, brow: 0.6, b: 0 });
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: i % 2 ? 2 : -2 });
      yield r.w8(150);
    }
    r.to({ sy: 1, ex: 0, ey: 0, ax: 0, ay: 0, brow: 0, oL: 0.9, oR: 0.9 });
    r.fx("puff", { x: 60, y: 60, vx: 10 * d, vy: -20, s: 0.7, grow: 0.5, life: 0.7 });
    yield r.w8(400);
    // It has gone away. The worm nods to it. And then...
    w.joy = true;
    w.sqV = 2;
    yield r.w8(420);
    w.joy = false;
    w.sqV = 3;
    w.lid = 0;
    w.sways = -7 * d;
    yield r.w8(260);
    w.sways = 9 * d;
    S.land(1.2);
    r.burst("puff", 5, (i) => off(r, w, 0, 40, { vx: -(60 + i * 26) * d, vy: (i - 2) * 26, s: 0.9, grow: 0.7, life: 0.7 }));
    r.to({ b: -14 * d, oL: 0.05, oR: 0.05, ear: -0.8 }, 1.8);
    r.hat.vx = -240 * d;
    for (const s of all) {
      s.shake = 3;
      s.full = 0.3;
      r.burst("bit", 8, (n) => off(r, s, rnd(-24, 24), 30 + n * 12, { vx: rnd(-90, 90), vy: rnd(-90, 0), g: 560, vr: rnd(-400, 400), col: SPINES[n % 7], s: rnd(2.2, 3), life: 1 }));
    }
    yield r.w8(700);
    // Every single one of them.
    w.sways = 0;
    w.cross2 = false;
    r.to({ b: 0, oL: 1.5, oR: 1.5, ear: 0.4, gx: 5 * d });
    yield r.w8(500);
    r.to({ [d > 0 ? "ax" : "ex"]: -4 * d, [d > 0 ? "ay" : "ey"]: 50, oL: 0.7, oR: 0.7 });
    r.burst("bit", 3, (i) => ({ x: 60 + 20 * d, y: 74, vx: (90 + i * 20) * d, vy: (i - 1) * 26, g: 0, col: "#dfe6fb", s: 0.9, life: 0.4 }));
    S.glide();
    yield r.w8(400);
    w.joy = true;
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, gx: 5 * d });
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: i % 2 ? 2.4 : -2.4 });
      w.sqV = i % 2 ? 2 : -2;
      yield r.w8(150);
    }
    r.fx("heart", off(r, w, 0, 40, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(700);
    w.leave(r);
    yield r.w8(180);
    slide(r, b, "wide2", 0, 160);
    yield r.w8(160);
    b.leave(r);
  },
  // There is a ladder on wheels. That is the only reason why one becomes a professor.
  *rolls5(r, d, all, x1) {
    const l = put(r, all[0].x - 34 * d, r.base, [18, 6, 18, 128], drawLadder, { k: 0.1, kx: 1.5, d: 1, back: true });
    grows(r, l, 240);
    r.to({ gx: 6 * d, gy: -4, oL: 1.1, oR: 1.1 });
    yield r.w8(420);
    // Nobody is looking.
    r.to({ gx: -7 * d, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(360);
    r.to({ gx: 7 * d });
    yield r.w8(300);
    glad(r, { gx: 5 * d });
    yield go(r, clamp(l.x - 4 * d, r.lo, r.hi), { v: 90, rate: 11, lean: 5 });
    // Up, rung by rung.
    r.ground(null);
    r.to({ gx: 4 * d, gy: -5, oL: 0.9, oR: 0.9, c: 0, b: 3 * d });
    const y0 = r.m.y;
    for (let i = 0; i < 3; i++) {
      r.to({ [i % 2 ? "ex" : "ax"]: 10 * (i % 2 ? 1 : -1), [i % 2 ? "ey" : "ay"]: -14, [i % 2 ? "ax" : "ex"]: 0, [i % 2 ? "ay" : "ey"]: 0, b: (i % 2 ? 5 : -5) });
      yield r.tw("y", y0 + 13 * (i + 1), 200, ease);
      S.step(i);
    }
    r.to({ ex: 0, ey: 0, b: -4 * d, ax: 0, ay: 0, [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 40, gx: 7 * d, gy: 0 });
    yield r.w8(300);
    // One push...
    l.move = (q, dt) => {
      q.x = r.m.x + 4 * d;
      q.rot = nears(q.rot, clamp((q.rolls2 || 0) * d, -9, 9), 8, dt);
    };
    r.to({ [d > 0 ? "ax" : "ex"]: -36 * d, b: 9 * d }, 1.8);
    S.glide();
    l.rolls2 = 7;
    const far = clamp(all[2].x + 6 * d, r.lo, r.hi);
    r.to({ gx: 8 * d, gy: -3, oL: 1.3, oR: 1.3, c: -1, ear: -0.5, ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: -10 });
    const run = r.tw("x", far, 900, glide);
    let took = null;
    for (let i = 0; !run.done; i++) {
      r.fx("dash", { x: 60 - 34 * d, y: 60 + (i % 3) * 12, vx: -200 * d, s: 1, life: 0.3 });
      if (i % 2) r.burst("dust", 1, () => ({ x: 60 - 14 * d, y: 110 + r.m.y, vx: -60 * d, vy: -10, s: 0.8, life: 0.4 }));
      S.step(i);
      if (!took && (all[1].x - r.m.x) * d < 10) {
        // And in passing...
        took = put(r, all[1].x, r.fl + r.m.y + 62, [22, 22, 22, 22], drawTome, { d: 1, wide2: 0, k: 0.6, col2: "#5fb07a", sign: (g) => g.path("M0 -11L3 -3.6L11 -3L5 2L7 10L0 5.6L-7 10L-5 2L-11 -3L-3 -3.6Z", "#ffd84d", "", 0, 1) });
        all[1].gap = true;
        r.to({ [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: -14 });
        S.pat();
        took.move = (q, dt) => {
          q.x = nears(q.x, r.m.x + 30 * d, 26, dt);
          q.y = nears(q.y, r.fl + r.m.y + 78, 26, dt);
        };
      }
      yield r.w8(70);
    }
    // The ladder has arrived. Tab has not.
    l.rolls2 = 0;
    l.move = null;
    slide(r, l, "rot", 0, 400, spring2);
    l.sqV = -1.4;
    S.land(0.7);
    const to = clamp(r.m.x + 74 * d, r.lo, r.hi),
      from = r.m.x,
      up = r.m.y;
    r.to({ b: 16 * d, oL: 1.7, oR: 1.7, c: 0.4, ear: 1.3, ax: 0, ay: 0, ex: 0, ey: 0 });
    // Books that nobody has put back in years. They are soft, if there are enough of them.
    const heap = put(r, to, r.base, [46, 4, 46, 40], (g, q) => {
      const n = 1 - 0.3 * q.sat;
      [[-26, 0, 0, 1], [-4, 0, 1, 1], [20, 0, 2, 1], [-16, 9, 3, 0.9], [8, 9, 4, 0.95], [-4, 18, 5, 0.86]].forEach(([x, y, c, w]) => {
        solid(g, `M${f1(x - 13 * w)} ${f1(-y * n)}H${f1(x + 13 * w)}V${f1(-y * n - 9)}H${f1(x - 13 * w)}Z`, SPINES[c], 1.6, 0.95);
        g.path(`M${f1(x - 11 * w)} ${f1(-y * n - 2.6)}H${f1(x + 13 * w)}M${f1(x - 11 * w)} ${f1(-y * n - 5.6)}H${f1(x + 13 * w)}`, "", "#fff6d8", 1.4, 0.9);
      });
    }, { sat: 0, k: 0.1, back: true });
    slide(r, heap, "k", 1, 200, spring2);
    yield r.fn("flies5", 460, (p) => {
      r.m.x = mix(from, to, p);
      r.m.y = mix(up, 20, p) + 4 * 30 * p * (1 - p);
    }, lin);
    S.land(0.9);
    heap.sat = 1;
    heap.sqV = -3;
    r.kick({ sy: -7 });
    r.hat.vy = 190;
    r.burst("puff", 5, (i) => ({ x: 20 + i * 20, y: 112, vx: (i - 2) * 40, vy: -20, s: 1, grow: 0.5, life: 0.6 }));
    r.to({ b: 0, sy: 0.92, oL: 1.2, oR: 1.2, c: 0, ear: 0.2, gx: 4 * d, gy: 2 });
    yield r.w8(500);
    // It has it. It even is the right one.
    if (took) {
      took.move = (q) => {
        q.x = r.m.x + 34 * d;
        q.y = r.fl + 34 + r.m.y;
      };
      slide(r, took, "k", 1.1, 260, spring2);
      r.burst("twinkle", 4, () => off(r, took, rnd(-20, 20), rnd(-10, 30), { vy: -8, s: 1, life: 0.8 }));
    }
    glad(r, { gx: 4 * d, sy: 1 });
    yield r.w8(700);
    if (took) {
      slide(r, took, "wide2", 1, 240);
      S.fold();
    }
    r.to({ oL: 0.8, oR: 0.8, gx: 5 * d, gy: 3, c: 0.3, sy: 0.96 });
    for (let i = 0; i < 3; i++) {
      r.to({ gx: (i % 2 ? 7 : 3) * d });
      yield r.w8(420);
    }
    // It looks at the ladder. Once more?
    r.to({ gx: -7 * d, gy: -3, oL: 1.1, oR: 1.1, ear: 1.1 });
    yield r.w8(500);
    glad(r, { gx: -5 * d });
    yield r.w8(500);
    r.to({ sy: 1.04, ear: 0 });
    yield r.tw("y", y0, 240, inn);
    if (took) took.leave(r);
    heap.leave(r);
    l.leave(r);
  },
};
CLIPS.library = function* (r) {
  const d = yield* stage(r, 330),
    all = [0, 1, 2].map((i) => put(r, r.m.x + (116 + i * 64) * d, r.base, [140, 6, 140, 140], drawShelf, { row: i, full: 1, gap: false, d: 1, back: true })),
    x1 = r.m.x;
  for (const s of all) {
    grows(r, s, 360);
    yield r.w8(120);
  }
  r.to({ gx: 6 * d, gy: -4, oL: 1, oR: 1 });
  yield r.w8(420);
  // Along the backs, with one finger. Not that one. Not that one either.
  yield go(r, clamp(all[0].x - 50 * d, r.lo, r.hi), { v: 70, rate: 9 });
  for (let i = 0; i < 4; i++) {
    r.to({ [d > 0 ? "ex" : "ax"]: (24 + (i % 2) * 8) * d, [d > 0 ? "ey" : "ay"]: 20 - i * 8, b: 6 * d, gx: 6 * d, gy: 2 - i * 2, oL: 0.8, oR: 0.8 });
    S.pat();
    yield r.w8(230);
  }
  // That one!
  r.kick({ ear: 9 });
  r.to({ oL: 1.2, oR: 1.2 });
  r.fx("bang", { x: 60, y: 4, vy: -16, s: 1, life: 0.6 });
  yield r.w8(330);
  yield* ends(r, "library", d, all, x1);
  for (const s of all) s.leave(r);
  rest(r);
};

// ---- a cat, a box, and a question ----

const BOX5 = 52; // how high it is
// Two halves: far is what is behind whoever is in it. lid5: 0 is open, 1 is closed. ajar: one side of it is up a little.
// peeks: somebody looks out through the hole for the hands.
function drawBox5(g, a) {
  if (a.far) {
    if (a.lid5 < 0.9) g.path("M-44 -51L-37 -61H37L44 -51Z", "#5b3f28", "#7a5534", 1.2, 1);
    return;
  }
  solid(g, "M-44 0V-52H44V0Z", "#c99a68", 3, 0.95);
  g.path("M-6 -52H6V-40L0 -43L-6 -40Z", "#e6c79c", "", 0, 0.9);
  g.path("M22 -10V-24M22 -24l-4 5M22 -24l4 5M33 -10V-24M33 -24l-4 5M33 -24l4 5M17 -6H38", "", "#7a5534", 1.7, 0.8);
  // One can look out of it. One can also look into it.
  g.path("M-27 -34H-7Q-3 -34 -3 -29Q-3 -24 -7 -24H-27Q-31 -24 -31 -29Q-31 -34 -27 -34Z", "#3a2a22", "#7a5534", 1.4, 1);
  if (a.peeks > 0.05)
    for (const x of [-23, -11]) {
      g.oval(x, -29, 3.9, 3.9 * a.peeks, WH, "", 0, 1);
      g.oval(x + (a.look5 || 0) * 1.4, -29, 2, 2.4 * a.peeks, INK, "", 0, 1);
    }
  for (const s of [-1, 1]) {
    const q = mix(244, s === (a.d5 || 1) ? 34 * a.ajar : 0, a.lid5) * (Math.PI / 180),
      x = 44 * s,
      ex = x - s * Math.cos(q) * 43,
      ey = -53 - Math.sin(q) * 43;
    g.path(`M${x} -53L${f1(ex)} ${f1(ey)}`, "", "#7a5534", 6.4, 1);
    g.path(`M${x} -53L${f1(ex)} ${f1(ey)}`, "", "#d9ae7c", 4, 1);
  }
}
const MIAO = (g, awake, a = 1) => {
  g.path("M-10 -3L-10.4 -13L-4 -8.4H4L10.4 -13L10 -3Q11 8.6 0 9Q-11 8.6 -10 -3Z", "#f0a050", "#8f5f3c", 1.4, a);
  if (awake) {
    g.oval(-4, -1.4, 1.7, 2.6, INK, "", 0, a);
    g.oval(4, -1.4, 1.7, 2.6, INK, "", 0, a);
  } else g.path("M-6.4 -1.4Q-4 1 -1.6 -1.4M6.4 -1.4Q4 1 1.6 -1.4", "", INK, 1.6, a);
  g.path("M-1.4 3H1.4L0 4.6ZM-14 1L-8 2M-14 5L-8 4M14 1L8 2M14 5L8 4", "#e5707f", "#8f5f3c", 0.9, a);
};
// Into it, and down: in there it makes itself small.
function* into(r, k, b, ms = 420) {
  k.sqV = -2;
  k.back2 = true;
  k.sits = 0;
  yield arc(r, k, b.x, r.base + 34, 46, ms);
  b.sqV = -1.6;
  b.shake = 1.6;
  S.land(0.4);
}
const shuts = (r, b, to = 1, ms = 260) => {
  slide(r, b.far5, "lid5", to, ms, to ? inn : out);
  return slide(r, b, "lid5", to, ms, to ? inn : out).then(() => {
    if (to) {
      S.pat();
      b.sqV = -1;
    }
  });
};
// It lifts the lid, and looks.
function* lifts7(r, d, b) {
  r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 14, b: 8 * d, gx: 6 * d, gy: 0, oL: 1, oR: 1, ear: 0.6 });
  yield r.w8(200);
  r.to({ [d > 0 ? "ey" : "ay"]: -16, b: -3 * d });
  yield shuts(r, b, 0, 230);
  r.to({ gy: 1 });
}
// Whoever is in there. n: how many, and how each of them looks.
const inside5 = (r, b, x, more) => {
  const k = cat(r, b.x + x, r.base + 20, Object.assign({ k: 0.62, sits: 0, d: more.d || 1, sees: [r.m.x, r.fl + 40] }, more));
  k.sit = 1;
  b.comesForward(r);
  return k;
};
const pops5 = (r, k, y = 42) => {
  const y0 = r.base + y;
  k.y = k.seenY = r.base - 6;
  return slide(r, k, "y", y0, 260, spring2);
};
ENDS.catbox = {
  // As long as nobody looks, everything is true.
  *count(r, d, b, k, f) {
    f.leave(r);
    k.gone = k.sudden = true;
    yield* lifts7(r, d, b);
    // One that is awake, and one that is asleep.
    const two = [inside5(r, b, -19, { d: -d }), inside5(r, b, 19, { d: -d })],
      z = two[1];
    z.tick = function (dt, q) {
      this.blinks = 0.05;
      Critter.prototype.tick.call(this, dt, q);
    };
    two.forEach((q) => pops5(r, q));
    S.pat();
    r.kick({ ear: 10, sy: 3 });
    r.to({ oL: 1.6, oR: 1.6 });
    r.later(500, () => r.fx("z", off(r, z, 8, 60, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 })));
    yield r.w8(1100);
    r.to({ oL: 0.6, oR: 1.2, b: 6 * d });
    yield r.w8(400);
    // It is not sure. It closes it again.
    for (const q of two) slide(r, q, "y", r.base - 8, 200);
    r.to({ [d > 0 ? "ey" : "ay"]: 14, b: 8 * d });
    yield shuts(r, b, 1);
    for (const q of two) q.gone = q.sudden = true;
    r.to({ gx: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(400);
    yield* lifts7(r, d, b);
    // None.
    r.to({ b: 10 * d, gy: 4, oL: 1.4, oR: 1.4 });
    r.fx("puff", off(r, b, 0, 60, { vy: -20, s: 0.8, grow: 0.5, life: 0.7 }));
    yield r.w8(800);
    r.fx("ask", { x: 70, y: 0, vy: -14, s: 1.1, life: 0.9 });
    yield r.w8(400);
    r.to({ [d > 0 ? "ey" : "ay"]: 14, b: 8 * d });
    yield shuts(r, b, 1);
    // Something rumbles.
    for (let i = 0; i < 3; i++) {
      b.shake = 2 + i;
      S.pat();
      r.to({ oL: 1 + i * 0.25, oR: 1 + i * 0.25, b: -(i * 3) * d, ex: 0, ey: 0, ax: 0, ay: 0 });
      yield r.w8(260);
    }
    slide(r, b.far5, "lid5", 0, 90, out);
    slide(r, b, "lid5", 0, 90, out);
    S.land(0.6);
    r.kick({ sy: 4, ear: 12, b: -60 * d });
    // So many. And none of them is asleep.
    const all = [];
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? -d : d,
        c = cat(r, b.x, r.base + 20, { k: 0.4 + (i % 3) * 0.05, d: s, sits: 0.6, joy: i === 2, flees: 170, stride: 13 });
      b.comesForward(r);
      all.push(c);
      const to = i % 2 ? r.m.x + (i === 1 ? 6 : -34) * d : b.x + (62 + i * 16) * d;
      arc(r, c, clamp(b.x + (to - b.x) * 0.7, 20, r.U - 20), r.base, 74, 480).then(() => slide(r, c, "x", clamp(to, 20, r.U - 20), 500, glide));
      yield r.w8(230);
    }
    r.to({ gx: 0, gy: 5, oL: 1.3, oR: 1.3, b: 0 });
    yield r.w8(500);
    // And there is the first one. It has been behind Tab all the time.
    const c0 = cat(r, edgeOf(r, -d), r.base, { d, sits: 0.2 });
    yield slide(r, c0, "x", r.m.x - 66 * d, clamp(Math.abs(c0.x - r.m.x) * 2.6, 700, 1700), glide);
    c0.joy = true;
    r.to({ gx: -6 * d, gy: 1, oL: 1, oR: 1 });
    yield r.w8(400);
    // The result is: cats.
    glad(r, { gx: 0, gy: 0, sy: 1.04 });
    r.burst("heart", 4, (i) => ({ x: 24 + i * 24, y: 20, vy: -26, sway: 5, s: 0.9, life: 1.3 }));
    for (const c of all) c.sqV = 2;
    yield r.w8(1200);
    all.forEach((c, i) => r.later(i * 90, () => c.leave(r)));
    c0.leave(r);
  },
  // Somebody lives in there.
  *lodger(r, d, b, k, f) {
    f.leave(r);
    k.gone = k.sudden = true;
    yield* lifts7(r, d, b);
    // It has a lamp. It has a cup. It was just about to turn the page.
    const m = mouse(r, b.x - 6 * d, r.base + 20, { d: -d, sits: 0, k: 0.95 }),
      lamp = put(r, b.x + 20 * d, r.base + 22, [18, 4, 18, 52], (g, a) => {
        g.path("M0 0V-34", "", "#8f5f3c", 2.4, 1);
        solid(g, "M-11 -30L-6 -44H6L11 -30Z", "#ffd84d", 1.4, 0.95);
        if (a.on2) g.path("M-9 -28L-16 -6H16L9 -28Z", "#ffe9a0", "", 0, 0.3);
      }, { on2: true });
    m.sit = 1;
    b.comesForward(r);
    pops5(r, m, 45);
    lamp.y = r.base - 20;
    slide(r, lamp, "y", r.base + 44, 260, spring2);
    r.kick({ ear: 10, sy: 3 });
    r.to({ oL: 1.6, oR: 1.6 });
    S.pat();
    yield r.w8(900);
    // It looks at Tab. It looks at the draught that Tab has let in.
    m.lid = 0.5;
    m.sqV = 2;
    yield r.w8(300);
    r.to({ oL: 1, oR: 1, b: -4 * d, ear: 0 });
    yield r.w8(300);
    slide(r, m, "y", r.base + 2, 200);
    slide(r, lamp, "y", r.base - 20, 200);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield shuts(r, b, 1, 160);
    S.land(0.4);
    r.kick({ b: -40 * d });
    m.gone = m.sudden = lamp.gone = lamp.sudden = true;
    r.to({ oL: 0.7, oR: 1.3 });
    yield r.w8(700);
    // One knocks.
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 24 : 32) * d, [d > 0 ? "ey" : "ay"]: 26, b: 7 * d, gx: 6 * d, gy: 1, oL: 0.9, oR: 0.9 });
      b.shake = 1;
      S.pat();
      yield r.w8(190);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(400);
    // Both of them. They have been sharing the rent.
    yield shuts(r, b, 0, 260);
    const c = inside5(r, b, 0, { d: -d, k: 0.72 }),
      n = mouse(r, b.x, r.base + 70, { d: -d, sits: 0, k: 0.9 });
    n.sit = 1;
    c.lid = 0.6;
    n.move = (q) => {
      q.x = c.x - 7 * d;
      q.y = c.y + 53 * c.k * c.sq - 2;
    };
    // Its cup is with it.
    n.wears = (g) => {
      g.path("M12 6H18Q18 12 15 12Q12 12 12 6Z", "#fbfcff", "#7c8fd0", 1, 1);
    };
    b.comesForward(r);
    pops5(r, c, 40);
    S.pat();
    r.to({ oL: 1.5, oR: 1.5, gx: 6 * d, gy: -1 });
    r.fx("steam", off(r, n, -8 * d, 34, { vy: -18, sway: 4, s: 0.6, life: 1 }));
    yield r.w8(1000);
    // It apologizes. It bows, and closes it very gently.
    r.to({ b: 14 * d, sy: 0.94, oL: 0, oR: 0, c: 0.3 });
    yield r.w8(420);
    r.to({ b: 0, sy: 1, oL: 0.8, oR: 0.8 });
    yield r.w8(160);
    // And it has a present for the new flat.
    const g2 = put(r, r.m.x + 20 * d, r.fl + 50, [22, 6, 22, 24], drawCheese, { k: 0.1, d });
    slide(r, g2, "k", 0.7, 200, spring2);
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 6, b: 6 * d, gx: 6 * d });
    yield r.w8(200);
    yield arc(r, g2, b.x - 30 * d, r.base + 56, 20, 380);
    c.lid = n.lid = 1;
    c.joy = n.joy = true;
    c.sqV = 2;
    r.fx("heart", off(r, c, -10 * d, 74, { vy: -24, sway: 5, s: 1.1, life: 1.4 }));
    r.fx("heart", off(r, n, 0, 30, { vy: -24, sway: 5, s: 0.8, life: 1.3 }));
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, gx: 5 * d });
    yield r.w8(900);
    slide(r, g2, "y", r.base + 10, 200);
    slide(r, c, "y", r.base - 26, 240);
    yield r.w8(160);
    yield shuts(r, b, 1, 260);
    for (const q of [c, n, g2]) q.gone = q.sudden = true;
    r.fx("note", off(r, b, 0, 60, { vy: -20, sway: 5, s: 1, life: 1 }));
    yield r.w8(500);
    // They are moving. It has legs of its own, that flat.
    for (let i = 0; i < 2; i++) {
      b.shake = 1.4;
      yield r.w8(150);
    }
    b.carried = 1;
  },
  // Science sometimes demands that one gets in.
  *itself(r, d, b, k, f) {
    f.leave(r);
    yield* lifts7(r, d, b);
    slide(r, k, "k", 0.8, 200);
    yield pops5(r, k, 36);
    k.joy = true;
    k.sees = [r.m.x, r.fl + 40];
    yield r.w8(400);
    // It is so comfortable in there. How comfortable, exactly?
    k.joy = false;
    k.sits = 99;
    k.d = d;
    const cx = clamp(b.x + 84 * d, 40, r.U - 40);
    k.k = 0.8;
    slide(r, k, "k", 1, 400);
    yield arc(r, k, cx, r.base, 60, 520);
    k.d = -d;
    k.sits = 0.1;
    k.sees = [b.x, r.base + 50];
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.6, oR: 1.1, b: 0, gx: 6 * d });
    yield r.w8(400);
    glad(r, { gx: 5 * d });
    yield r.w8(300);
    r.to({ oL: 1, oR: 1, c: 0 });
    // In with one jump.
    r.ground(null);
    r.kick({ sy: -5 });
    yield r.w8(110);
    const from = r.m.x;
    b.comesForward(r);
    k.comesForward(r);
    yield r.fn("inbox", 460, (p) => {
      r.m.x = mix(from, b.x, ease(p));
      r.m.y = 4 * 62 * p * (1 - p);
      r.g.sy = mix(1, 0.56, clamp(p * 2 - 1, 0, 1));
      r.m.qx = mix(1, 0.74, ease(p));
    }, lin);
    r.m.y = 0;
    S.land(0.5);
    b.sqV = -2;
    b.shake = 2;
    r.to({ sy: 0.62, oL: 1.1, oR: 1.1, gx: 6 * d, gy: -3, ear: -0.6 });
    yield r.w8(500);
    glad(r, { sy: 0.62 });
    yield r.w8(400);
    r.to({ sy: 0.5, ear: -1 });
    r.hat.back = Clock.now + 60000;
    hatAway(r, 60000);
    yield shuts(r, b, 1, 260);
    r.m.qx = r.m.qy = 0.02;
    slide(r, b, "peeks", 1, 160);
    // And now she is the one who has to find out.
    k.sqV = 2;
    yield r.w8(500);
    slide(r, k, "x", b.x + 58 * d, 460, glide);
    yield r.w8(520);
    k.sees = [b.x, r.base + 62];
    slide(r, k, "paw", 1.2, 150, out);
    b.d5 = d;
    slide(r, b, "ajar", 1, 200);
    b.look5 = d;
    yield r.w8(600);
    k.ear = 9;
    k.sqV = 1.6;
    r.fx("ask", off(r, k, 0, 78, { vy: -14, s: 1.1, life: 1 }));
    b.peeks = 0.1;
    slide(r, b, "peeks", 1, 200);
    yield r.w8(600);
    slide(r, k, "paw", 0, 160);
    yield slide(r, b, "ajar", 0, 140);
    S.pat();
    b.shake = 0.8;
    yield r.w8(300);
    // It is alive. It is warm. It is a lid. She has everything that she needs.
    k.sits = 99;
    k.sqV = -2;
    yield arc(r, k, b.x, r.base + BOX5 + 3, 46, 460);
    k.sits = 0;
    b.sqV = -2.6;
    b.look5 = 0;
    S.land(0.5);
    yield r.w8(300);
    k.joy = true;
    r.fx("z", off(r, k, 8, 74, { vx: 6, vy: -18, sway: 4, s: 1, life: 1.4 }));
    k.move = (q) => {
      q.x = b.x;
      q.y = b.y + (BOX5 + 3) * b.sq;
    };
    // Hello?
    for (let i = 0; i < 3; i++) {
      b.shake = 1.6;
      b.look5 = i % 2 ? 1 : -1;
      b.sqV = 1.2;
      S.pat();
      yield r.w8(230);
    }
    b.look5 = 0;
    r.fx("ask", off(r, b, -17, 44, { vx: -20 * d, vy: -30, s: 0.9, life: 1 }));
    yield r.w8(600);
    // It has thought about it. Then it gets up, with everything.
    r.m.qx = 0.7;
    r.m.qy = 1;
    r.to({ sy: 0.56, oL: 0.02, oR: 0.02, ear: -1, gx: 0, gy: 0 });
    b.move = b.far5.move = (q) => {
      q.x = r.m.x;
      q.y = r.base + (q.up7 || 0) + Math.abs(Math.sin(r.ph || 0)) * 1.5;
    };
    slide(r, b.far5, "up7", 9, 200);
    yield slide(r, b, "up7", 9, 200);
    b.look5 = -d;
    const way = (d > 0 ? r.m.x - r.lo : r.hi - r.m.x) > 90 ? -d : d;
    for (const s of [way, -way]) {
      b.look5 = s;
      yield go(r, clamp(r.m.x + 74 * s, r.lo, r.hi), { v: 58, rate: 13, lean: 0, oL: 0.02, oR: 0.02 });
      yield r.w8(160);
    }
    r.fx("heart", off(r, k, 0, 70, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(300);
    slide(r, b.far5, "up7", 0, 160);
    yield slide(r, b, "up7", 0, 160);
    b.sqV = -1.4;
    S.pat();
    // Up, and out.
    k.move = null;
    k.sits = 99;
    k.joy = false;
    k.sqV = -3;
    slide(r, b, "peeks", 0, 90);
    slide(r, b.far5, "lid5", 0, 110, out);
    slide(r, b, "lid5", 0, 110, out);
    arc(r, k, clamp(b.x + 92 * d, 40, r.U - 40), r.base, 50, 520);
    r.hat.back = Clock.now + 200;
    r.to({ sy: 1.12, oL: 1.3, oR: 1.3, ear: 1.3 }, 1.6);
    r.tw("qx", 1, 300, spring2);
    r.burst("puff", 3, (i) => ({ x: 40 + i * 20, y: 60, vy: -30, s: 0.8, grow: 0.5, life: 0.6 }));
    S.land(0.4);
    yield r.w8(600);
    // It has been both. It would not want to miss either of them.
    glad(r, { sy: 1.02 });
    cheers2(r, 12);
    yield r.w8(900);
    b.move = b.far5.move = null;
  },
};
CLIPS.catbox = function* (r) {
  const d = yield* stage(r, 250),
    x = r.m.x + 96 * d,
    far = put(r, x, r.base, [50, 4, 50, 66], drawBox5, { far: true, lid5: 0, ajar: 0 }),
    b = put(r, x, r.base, [92, 4, 92, 100], drawBox5, { far5: far, lid5: 0, ajar: 0, peeks: 0, d5: d });
  slide(r, far, "k", 1, 240, spring2);
  yield grows(r, b, 240);
  r.to({ gx: 5 * d, gy: 2, oL: 0.9, oR: 0.9 });
  yield r.w8(260);
  // One does not have to ask her twice.
  const k = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.2, sees: [x, r.base + 30] });
  b.comesForward(r);
  yield slide(r, k, "x", x + 74 * d, clamp(Math.abs(k.x - x) * 2.8, 700, 1700), glide);
  k.sqV = 2;
  yield r.w8(300);
  yield* into(r, k, b);
  slide(r, k, "k", 0.8, 200);
  k.joy = true;
  yield r.w8(400);
  k.joy = false;
  slide(r, k, "k", 0.6, 200);
  slide(r, k, "y", r.base + 4, 200);
  r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: -10, b: 6 * d, gx: 6 * d });
  yield r.w8(200);
  r.to({ [d > 0 ? "ey" : "ay"]: 16, b: 10 * d });
  yield shuts(r, b, 1);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  yield r.w8(200);
  // Is she awake in there, or asleep? Until somebody looks, she is both.
  const f = put(r, x + 6 * d, Math.min(r.base + 118, r.Hh - 30), [32, 30, 32, 28], drawMind, { k: 0.02, no4: 0, d, mind: (g, a) => {
    const w = 0.5 + 0.5 * Math.sin(a.age * 7);
    MIAO(g, w > 0.5, 0.35 + 0.65 * Math.abs(w - 0.5) * 2);
  } });
  slide(r, f, "k", 1.15, 260, spring2);
  r.to(PONDERS);
  r.to({ gx: 5 * d, gy: -5 });
  for (let i = 0; i < 3; i++) {
    yield r.w8(520);
    r.to({ b: i % 2 ? 4 : -4, gx: (5 + (i % 2) * 2) * d });
  }
  r.to({ b: 0, ex: 0, ey: 0, ear: 0.4 });
  yield* ends(r, "catbox", d, b, k, f);
  if (b.carried) {
    // It goes for a walk, in search of a quieter street.
    b.exit = far.exit = (a) => {
      a.until = undefined;
      a.move = (q, dt) => {
        q.t9 = (q.t9 || 0) + dt;
        q.x += d * 90 * Math.min(1, q.t9 * 2) * dt;
        q.y = r.base + 7 * Math.min(1, q.t9 * 5) + Math.abs(Math.sin(q.t9 * 13)) * 2;
        if (q.x < -110 || q.x > r.U + 110) q.gone = true;
      };
    };
    b.legs5 = far.legs5 = true;
  }
  if (!k.gone && !k.leaving) k.leave(r);
  far.leave(r);
  b.leave(r);
  r.m.qx = r.m.qy = 1;
  rest(r);
};
