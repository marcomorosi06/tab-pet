// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More scenes for the programmer, and for the wizard.

// ---- somebody who listens ----

// Draws in the air what it means: boxes, arrows, and a question mark.
function* explains(r, n) {
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ [s > 0 ? "rx" : "lx"]: 12 * s, [s > 0 ? "ry" : "ly"]: -14, b: 6 * s, gy: -2, oL: 1.1, oR: 1.1 });
    r.burst("glyph", 2, () => ({ x: 60 + 40 * s + rnd(-14, 14), y: rnd(20, 60), vx: 12 * s, vy: -18, s: 1, life: 1, n: Math.floor(rnd(0, 8)), col: pick(["#5fe0b0", "#ffd23d", "#7fa3ff"]) }));
    yield r.w8(330);
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0 });
    yield r.w8(90);
  }
  r.to({ b: 0 });
}
function* quacks(r, k, n, o = {}) {
  for (let i = 0; i < n; i++) {
    slide(r, k, "beak", 1, 80).then(() => slide(r, k, "beak", 0, 110));
    S.pat();
    r.fx("note", at(r, k, { x: 60 + k.x - r.m.x + 26 * k.d, y: 60, vx: 30 * k.d, vy: -16, s: 0.7, life: 0.7 }));
    yield r.w8(o.ms || 260);
  }
}
ENDS.duck = {
  // While explaining it... wait.
  *aha(r, d, k, l) {
    yield* explains(r, 3);
    r.to({ [d > 0 ? "rx" : "lx"]: 12 * d, [d > 0 ? "ry" : "ly"]: -14 });
    yield r.w8(500);
    // In the middle of the sentence.
    startled(r, { gx: 0, gy: -4 });
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0 });
    yield r.w8(500);
    yield* lightUp(r);
    yield r.w8(400);
    yield* lightOff(r);
    r.setProp("");
    yield* dash(r, l.x - 62 * l.side2, 260);
    r.screen = true;
    r.to({ b: 7 * l.side2, gx: 6 * l.side2, gy: 3 });
    yield* typing(r, l, 1100, 50);
    l.col = "#8fe08a";
    l.run = 1;
    glad(r);
    r.jump(220);
    yield r.w8(600);
    // Credit where it is due.
    yield* dash(r, k.x - 56 * d, 200);
    r.to({ b: 14 * d, oL: 0, oR: 0, c: 0.6, bl: 0.6 });
    r.burst("heart", 3, (i) => at(r, k, { x: 60 + k.x - r.m.x - 12 + i * 12, y: 46, vy: -30, sway: 5, s: 0.9, life: 1.2 }));
    yield* quacks(r, k, 2);
    yield r.w8(500);
  },
  // It knew all along.
  *expert(r, d, k, l) {
    yield* explains(r, 2);
    // A sigh, from rather low down.
    yield slide(r, k, "nod", 14, 200);
    yield slide(r, k, "nod", -14, 260);
    yield slide(r, k, "nod", 0, 200);
    startled(r, { gx: 5 * d, gy: 3 });
    yield r.w8(400);
    k.specs = true;
    r.fx("twinkle", at(r, k, { y: 74, vy: 0, s: 0.9, life: 0.4 }));
    yield r.w8(500);
    k.d = Math.sign(l.x - k.x) || 1;
    const x0 = k.x;
    for (let i = 1; i <= 4; i++) yield arc(r, k, mix(x0, l.x - 34 * k.d, i / 4), r.base, 12, 170);
    r.to({ gx: clamp((l.x - r.m.x) / 14, -8, 8), b: 6 * k.d, oL: 1.3, oR: 1.3 });
    for (let i = 0; i < 13; i++) {
      slide(r, k, "nod", i % 2 ? 16 : 2, 60);
      S.step(i % 2);
      if (i % 2) l.lines.push(codeLine());
      r.fx("glyph", at(r, l, { y: 60, vx: rnd(-30, 30), vy: -60, s: 0.9, life: 0.8, n: i % 8, col: "#ffd23d" }));
      yield r.w8(90);
    }
    k.nod = 0;
    l.run = 1;
    l.col = "#8fe08a";
    r.burst("bit", 10, () => at(r, l, { y: 50, vx: rnd(-120, 120), vy: rnd(-240, -90), g: 420, vr: 300, col: pick(["#ffd23d", "#8fe08a", "#7fa3ff"]), s: 1.2, life: 0.9 }));
    startled(r);
    yield r.w8(700);
    // It leaves its glasses on.
    k.d *= -1;
    yield* quacks(r, k, 1);
    bored(r, { sy: 0.9 });
    yield r.w8(700);
    r.to({ sy: 0.76, b: 10 * Math.sign(k.x - r.m.x), gy: 5, oL: 0.6, oR: 0.6 });
    r.fx("note", { x: 60, y: 30, vy: -20, s: 0.6, life: 0.1 });
    yield r.w8(900);
  },
  // It goes on for a while.
  *sleeps(r, d, k) {
    yield* explains(r, 5);
    slide(r, k, "nod", 10, 700);
    yield* explains(r, 4);
    k.eyes = true;
    yield slide(r, k, "nod", 24, 500);
    r.fx("zl", at(r, k, { x: 60 + k.x - r.m.x + 16, y: 60, vy: -18, sway: 4, s: 0.7, life: 1.4 }));
    yield r.w8(600);
    open(r, { gx: 6 * d, gy: 3 });
    yield r.w8(700);
    bored(r, { gx: 6 * d, gy: 3 });
    yield r.w8(600);
    // Over it falls.
    yield slide(r, k, "rot", 90 * d * k.d, 360, inn);
    S.pat();
    startled(r);
    yield r.w8(400);
    // Now a whisper, and a blanket: one sheet of it, for a moment.
    r.to({ oL: 0.6, oR: 0.6, b: 8 * d, sy: 0.9 });
    yield go(r, k.x - 36 * d, { v: 40, rate: 6, lean: 6 });
    r.to({ b: 22 * d, t: 6 * d, sy: 0.84, oL: 0, oR: 0, c: 0.6, bl: 0.4 });
    for (let i = 0; i < 2; i++) {
      zzz(r);
      r.fx("zl", at(r, k, { x: 60 + k.x - r.m.x + 10 * d, y: 86, vy: -18, sway: 4, s: 0.6, life: 1.3 }));
      yield r.w8(1100);
    }
    r.to({ bl: 0, t: 0 });
  },
};
CLIPS.duck = function* (r) {
  const d = yield* stage(r, 230),
    s = -d,
    l = enter(r, new Laptop(r, clamp(r.m.x + 66 * s, 50, r.U - 50), d));
  l.side2 = s;
  slide(r, l, "open", 1, 300);
  slide(r, l, "lit", 1, 300);
  yield slide(r, l, "k", 1, 260, spring2);
  r.screen = true;
  r.to({ b: 6 * s, gx: 6 * s, gy: 3 });
  yield* typing(r, l, 700, 90);
  l.col = "#ff5f6f";
  l.run = 0.3;
  startled(r, { gx: 6 * s });
  yield r.w8(500);
  // It does not work, and it does not say why.
  for (let i = 0; i < 2; i++) {
    r.to({ t: i ? 6 : -6, oL: 0.6, oR: 1.1, gx: 5 * s });
    yield r.w8(450);
  }
  r.squeeze = true;
  r.kick({ b: 80 * s });
  yield r.w8(400);
  r.squeeze = false;
  r.screen = false;
  // There is only one who can help now.
  r.to({ t: 0, b: 0, gx: 6 * d });
  const k = beast(r, r.m.x + 78 * d, r.Hh + 40, [46, 14, 46, 66], drawDuck, { d: -d, flees: 260, beak: 0, nod: 0, specs: false, eyes: false, g: 1100, bounce: 0.35 });
  yield* until(r, () => !k.g, 2000);
  yield* quacks(r, k, 1);
  open(r, { gx: 5 * d, gy: 3, b: 5 * d });
  yield r.w8(500);
  yield* ends(r, "duck", d, k, l);
  k.leave(r);
  l.leave(r);
  rest(r);
};

// ---- it is Friday, after all ----

function drawServer(g, a) {
  g.turn(a.tilt, 0, 0);
  const bad = a.mood === "bad",
    good = a.mood === "good";
  solid(g, "M-27 0V-117H27V0Z", "#4a4f59", 3);
  g.path("M-23 -113H23V-6H-23Z", "#262930", "", 0, 1);
  for (const x of [-25, 25]) for (let i = 0; i < 14; i++) g.oval(x, -110 + i * 8, 0.7, 0.7, "#23262c", "", 0, 0.9);
  for (let i = 0; i < 6; i++) {
    const y = -111 + i * 17.4;
    solid(g, `M-22 ${f1(y)}H22V${f1(y + 15)}H-22Z`, i === 2 ? "#5b6470" : "#666c77", 1.2, 0.6);
    if (i % 3 === 2) {
      // A fan behind a grille.
      for (const fx of [-11, 5]) {
        g.oval(fx, y + 7.5, 5.8, 5.8, "#262930", "", 0, 1);
        const q = a.age * (bad ? 26 : 11) + i + fx;
        let d = "";
        for (let k = 0; k < 5; k++) d += `M${fx} ${f1(y + 7.5)}Q${f1(fx + Math.cos(q + k * 1.257) * 3)} ${f1(y + 7.5 + Math.sin(q + k * 1.257) * 3)} ${f1(fx + Math.cos(q + k * 1.257 + 0.6) * 5)} ${f1(y + 7.5 + Math.sin(q + k * 1.257 + 0.6) * 5)}`;
        g.path(d, "", "#8a919c", 1.4, 0.9);
      }
    } else {
      let d = "";
      for (let k = 0; k < 6; k++) d += `M${-19 + k * 4.4} ${f1(y + 3)}V${f1(y + 12)}`;
      g.path(d, "", "#2b2e35", 2.6, 1);
    }
    for (let k = 0; k < 2; k++) {
      const on = Math.sin(a.age * (7 + i * 1.7) + k * 2 + i * 3) > (bad ? 0 : -0.2),
        c = bad ? "#d9534a" : good ? "#8fbf6a" : k ? "#d9a94a" : "#7fb98a";
      if (on) g.glow("", 14 + k * 4.6, y + 5, 5, c, 0.6);
      g.oval(14 + k * 4.6, y + 5, 1.3, 1.3, on ? c : "#3a3d44", "", 0, 1);
    }
    g.path(`M12.6 ${f1(y + 10.6)}H20`, "", "#a9afb9", 1.2, 0.8);
  }
  g.path("M-24 0V2M24 0V2", "", "#23262c", 4, 1);
}
function drawButton(g, a) {
  solid(g, "M-21 0L-19 -26H19L21 0Z", "#d8b04c", 2.4);
  g.save();
  g.clip("M-21 0L-20.2 -10H20.2L21 0Z");
  g.path("M-26 2L-14 -12M-14 2L-2 -12M-2 2L10 -12M10 2L22 -12", "", "#36322e", 4.6, 0.9);
  g.restore();
  for (const x of [-15.6, 15.6]) g.oval(x, -21.6, 1.2, 1.2, "#7d6224", "", 0, 1);
  knob(g, 0, -26, 16, 3.4, "#8a8f98", 0.9, 0.8);
  const d = a.down;
  solid(g, `M-12.6 -26V${f1(-31 + d * 4.4)}Q-12 ${f1(-41 + d * 7)} 0 ${f1(-41 + d * 7)}Q12 ${f1(-41 + d * 7)} 12.6 ${f1(-31 + d * 4.4)}V-26Q0 -23 -12.6 -26Z`, "#b5423f", 3);
  g.path(`M-7 ${f1(-37 + d * 6.4)}Q-3 ${f1(-39.4 + d * 7)} 2 ${f1(-39 + d * 7)}`, "", "#f0b3a6", 1.6, 0.8);
}
ENDS.deploy = {
  // It works. On the first try. That cannot be right.
  *works(r, d, s) {
    s.mood = "good";
    r.burst("bit", 20, () => at(r, s, { y: 0, x: 60 + s.x - r.m.x + rnd(-30, 30), vx: rnd(-130, 130), vy: rnd(-260, -80), g: 260, sway: 8, vr: rnd(-400, 400), col: pick(["#8fe08a", "#ffd23d", "#7fa3ff", "#ff8fc0"]), s: rnd(1, 1.7), life: rnd(1, 1.6) }));
    r.squeeze = false;
    r.to({ sy: 0.8, oL: 0.3, oR: 1, gx: 6 * d });
    yield r.w8(700);
    open(r, { sy: 1 });
    yield r.w8(700);
    // It does not trust this. It looks behind it, and below.
    r.to({ b: 14 * d, oL: 0.6, oR: 1.1 });
    yield r.w8(700);
    r.to({ b: 14 * d, gy: 7 });
    yield r.w8(600);
    yield* looksAround(r);
    r.to({ b: 0, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(500);
    // On tiptoe, before it changes its mind.
    r.to({ sy: 1.1 });
    yield go(r, clamp(r.m.x - 120 * d, r.lo, r.hi), { v: 70, rate: 9, lean: -3, sy: 1.1 });
    glad(r);
  },
  // All the lamps are red now. One of them is on fire.
  *burns(r, d, s) {
    s.mood = "bad";
    s.shake = 4;
    startled(r, { gx: 6 * d });
    yield r.w8(600);
    const f = put(r, s.x, r.base + 114, [40, 16, 40, 100], drawFire, { high2: 0.1, high: 10, tone: "#ff9a4a", back: false });
    f.draw = (g, a) => {
      const h = a.high2,
        q = (i, v) => Math.sin(a.age * v + i) * 4;
      g.path(`M-20 2Q-22 ${f1(-20 * h)} ${f1(-8 + q(0, 9))} ${f1(-32 * h)}Q-2 ${f1(-20 * h)} ${f1(2 + q(1, 11))} ${f1(-50 * h)}Q10 ${f1(-26 * h)} ${f1(14 + q(2, 8))} ${f1(-28 * h)}Q24 ${f1(-12 * h)} 18 2Z`, "#ff8f3c", "#d9582a", 1.6, 1);
      g.path(`M-10 2Q-10 ${f1(-14 * h)} ${f1(q(3, 12))} ${f1(-26 * h)}Q10 ${f1(-12 * h)} 10 2Z`, "#ffd84d", "", 0, 1);
    };
    f.move = (a) => { a.glow = a.high2 * 0.7; };
    yield slide(r, f, "high2", 1, 400, spring2);
    for (const q of [-1, 1, -1]) yield* dash(r, r.m.x + 70 * d * q, 420);
    // Think. Blow!
    r.to({ sy: 1.14, b: -8 * d, oL: 0.8, oR: 0.8, gx: 6 * d, gy: -5 });
    yield r.w8(350);
    r.to({ sy: 0.9, b: 14 * d });
    r.burst("gust", 4, (i) => ({ x: 60 + 26 * d, y: 60 - i * 8, vx: 190 * d, vy: -60, s: 0.8, life: 0.45 }));
    yield slide(r, f, "high2", 0.4, 200);
    yield slide(r, f, "high2", 1.7, 260, spring2);
    startled(r);
    yield r.w8(450);
    // Then the coffee.
    r.m.mx = r.m.my = r.m.ma = 0;
    r.setProp("mug");
    yield r.w8(400);
    r.to({ b: -10 * d });
    yield r.w8(200);
    r.to({ b: 16 * d });
    r.burst("drop", 12, (i) => ({ x: 60 + 34 * d, y: 70, vx: rnd(60, 160) * d, vy: rnd(-330, -230), g: 620, s: 1, life: 0.6 }));
    yield r.w8(450);
    slide(r, f, "high2", 0, 300).then(() => { f.gone = true; });
    r.burst("steam", 5, () => at(r, s, { x: 60 + s.x - r.m.x + rnd(-20, 20), y: -16, vy: -40, sway: 6, s: 1.2, life: 1.3 }));
    s.mood = "";
    r.to({ b: 0, pr: 0 });
    yield r.w8(300);
    r.setProp("");
    bored(r, { gx: 0, sy: 0.9 });
    yield r.w8(1200);
  },
  // There was this cable on the floor.
  *cable(r, d, s) {
    open(r, { gx: 6 * d });
    yield r.w8(400);
    const c = put(r, s.x - 60 * d, r.base, [70, 10, 70, 20], (g, a) => {
      // In the socket, or pulled out of it: the plug slides over the floor.
      const m2 = (u, v) => f1(mix(u, v, a.out));
      g.path(`M${60 * d} -8Q${m2(20 * d, 30 * d)} ${m2(8, 2)} ${m2(-16 * d, 6 * d)} ${m2(-6, -2)}Q${m2(-40 * d, 4 * d)} ${m2(-16, -2)} ${m2(-60 * d, 2 * d)} -2`, "", "#23263a", 4, 1);
      g.save();
      g.move(mix(-58 * d, 4 * d, a.out), -2);
      g.path(`M${4 * d} 0H${-4 * d}M${-4 * d} -3H${-9 * d}M${-4 * d} 3H${-9 * d}`, "", "#c3cbe0", 2.6, 1);
      g.restore();
    }, { out: 0 });
    s.mood = "good";
    yield r.w8(600);
    glad(r);
    // A little dance.
    for (let i = 0; i < 5; i++) {
      r.to({ t: i % 2 ? 8 : -8, b: i % 2 ? 9 : -9 });
      r.jump(120);
      yield r.w8(240);
    }
    r.to({ t: 0, b: 0 });
    r.tw("turn", 2, 420);
    yield r.tw("x", clamp(c.x - 8 * d, r.lo, r.hi), 420);
    r.m.turn = 0;
    // Oh.
    slide(r, c, "out", 1, 160, out);
    r.kick({ t: 160 * d });
    slide(r, s, "tilt", 8 * d, 120).then(() => slide(r, s, "tilt", 0, 500, spring2));
    s.mood = "off";
    const was = s.draw;
    s.draw = (g, a, q) => {
      was(g, Object.assign({}, a, { age: 0, mood: a.mood }), q);
      if (a.mood === "off") for (let i = 0; i < 5; i++) g.path(`M-16 ${-104 + i * 20 + 4}H8V${-104 + i * 20 + 10}H-16Z`, "#252944", "", 0, 1);
    };
    startled(r, { t: 0 });
    yield r.w8(900);
    r.to({ gy: 7, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    yield* looksAround(r, 420);
    // Puts it back, very slowly, and whistles.
    r.to({ sy: 0.72, b: 12 * d, gy: 6 });
    yield r.w8(500);
    slide(r, c, "out", 0, 160);
    r.fx("spark", at(r, c, { x: 60 + c.x - 56 * d - r.m.x, y: 100, vy: 0, s: 1.2, life: 0.25 }));
    s.mood = "good";
    s.draw = was;
    yield r.w8(400);
    r.to({ sy: 1, b: 0, gy: -5, gx: -6 * d, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 3; i++) {
      r.fx("note", { x: 84, y: 60, vx: 14, vy: -24, sway: 5, s: 0.8, life: 1 });
      yield r.w8(300);
    }
    c.leave(r);
  },
};
CLIPS.deploy = function* (r) {
  const d = yield* stage(r, 260),
    s = put(r, r.m.x + 176 * d, r.base, [60, 4, 60, 126], drawServer, { tilt: 0, mood: "", back: true });
  yield grows(r, s, 420);
  const b = put(r, r.m.x + 74 * d, r.base, [26, 4, 26, 46], drawButton, { down: 0 });
  yield grows(r, b, 260);
  r.to({ gx: 6 * d, gy: 3, oL: 1.2, oR: 1.2 });
  yield r.w8(600);
  // Should it?
  r.to({ gx: 0, gy: 0, b: -4 * d });
  yield r.w8(500);
  r.to({ [d > 0 ? "rx" : "lx"]: 16 * d, [d > 0 ? "ry" : "ly"]: -30, gx: 6 * d, gy: 2, b: 6 * d });
  yield* tremble(r, 4);
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: -6 * d });
  sweat(r, -d);
  yield r.w8(600);
  // It should not. It does.
  r.squeeze = true;
  r.to({ gx: 0 });
  yield r.w8(300);
  r.jump(230);
  r.tw("x", b.x - 18 * d, 230, lin);
  yield r.w8(230);
  r.tw("y", 24, 60);
  yield slide(r, b, "down", 1, 90);
  r.kick({ sy: -6 });
  S.crush();
  yield r.w8(300);
  r.jump(120);
  r.tw("y", 0, 160);
  yield r.tw("x", b.x - 62 * d, 260);
  slide(r, b, "down", 0, 200);
  s.shake = 2;
  for (let i = 0; i < 4; i++) {
    s.shake = 2;
    r.fx("glyph", at(r, s, { y: -10, vx: rnd(-20, 20), vy: -40, s: 1, life: 0.8, n: i }));
    yield r.w8(200);
  }
  r.squeeze = false;
  yield* ends(r, "deploy", d, s);
  s.leave(r);
  b.leave(r);
  rest(r);
};

// ---- a helper ----

// A can on wheels, with an idea of its own. wake: how far its eyes are open.
function drawRobot(g, a) {
  const w = a.x * a.d * 8.2, // as far as it goes, so far its wheels turn
    v = a.lean,
    lag = a.tail[1],
    hum = Math.sin(a.age * 3) * 0.6 * Math.min(1, a.wake * 2),
    jolt = Math.abs(Math.sin(a.x * 0.21)) * 1.2 * a.walk,
    TIN = "#b9b5a6",
    DARK = "#5d6066",
    on = a.mad ? "#e0705a" : "#e9c46a";
  // Tracks and wheels.
  for (const x of [-10.6, 10.6]) wheel(g, x, -7, 6, w, "#3d4046", STEEL, 5, 0.24);
  tube(g, "M-10 -8H10", 3, DARK, 0.6);
  g.move(0, -jolt);
  g.turn(v * 0.7, 0, -8);
  const p = a.arm * 30,
    elbow = (s) => [(27 + hum) * s + lag * 0.2, -31 - p * 0.35],
    hand = (s) => [27 * s + lag * 0.4, -20 - p + hum];
  for (const s of [-1, 1]) {
    // Segmented hoses for arms, and pincers.
    const [ex, ey] = elbow(s),
      [hx, hy] = hand(s);
    tube(g, `M${17 * s} -34Q${f1(ex)} ${f1(ey - 3)} ${f1(hx)} ${f1(hy)}`, 3.6, DARK, 0.7);
    for (let i = 1; i < 6; i++) {
      const t = i / 6,
        x = (1 - t) ** 2 * 17 * s + 2 * t * (1 - t) * ex + t * t * hx,
        y = (1 - t) ** 2 * -34 + 2 * t * (1 - t) * (ey - 3) + t * t * hy;
      g.oval(x, y, 1.9, 1.1, "#8b8e95", "", 0, 0.9);
    }
    knob(g, hx, hy, 2.8, 2.8, TIN, 0.8, 0.7);
    tube(g, `M${f1(hx - 2)} ${f1(hy + 1)}Q${f1(hx - 5)} ${f1(hy + 4)} ${f1(hx - 2.4)} ${f1(hy + 7.6)}`, 2, STEEL, 0.6);
    tube(g, `M${f1(hx + 2)} ${f1(hy + 1)}Q${f1(hx + 5)} ${f1(hy + 4)} ${f1(hx + 2.4)} ${f1(hy + 7.6)}`, 2, STEEL, 0.6);
  }
  solid(g, "M-17 -12L-18 -38Q-18 -41 -15 -41H15Q18 -41 18 -38L17 -12Z", TIN, 3.4);
  let d = "";
  for (const [x, y] of [[-15, -38], [15, -38], [-14.4, -15], [14.4, -15]]) d += `M${x} ${y}L${x + 0.2} ${y}`;
  g.path(d, "", "#7a766a", 1.8, 0.9);
  // A gauge, a vent, and a patch where it has been mended.
  knob(g, -7, -28, 6.6, 6.6, "#8c8778", 1, 0.7);
  g.oval(-7, -28, 5, 5, "#efe9d8", "", 0, 1);
  const n = (-120 + 200 * a.wake + Math.sin(a.age * 7) * 9 * a.wake + (a.mad ? 40 : 0)) * 0.01745;
  g.path(`M-7 -28L${f1(-7 + Math.sin(n) * 4.2)} ${f1(-28 - Math.cos(n) * 4.2)}`, "", PIN, 1.1, 1);
  g.path("M4 -34H13M4 -31H13M4 -28H13", "", "#6d695c", 1.4, 0.9);
  if (a.wake > 0.5) g.glow("", 9, -21, 9, on, 0.35 + 0.25 * Math.sin(a.age * 4));
  knob(g, 9, -21, 2.6, 2.6, a.wake > 0.5 ? on : "#77746a", 0.8, 0.6);
  g.path("M-13 -19H-4V-14.4H-13Z", "#a39e8d", "#7a766a", 0.8, 1);
  g.save();
  g.move(lag * 0.12, -41 - hum - a.ear * 0.05);
  tube(g, "M0 2V-4", 6, DARK, 0.6);
  g.turn(a.nod + v * 0.5, 0, 0);
  const tx = -a.tail[3] * 0.5 - v * 0.5,
    ty = -40 + Math.abs(tx) * 0.2;
  g.path(`M0 -28Q0 -34 ${f1(tx)} ${f1(ty)}`, "", DARK, 1.6, 1);
  if (a.wake > 0.5) g.glow("", tx, ty, 9, "#e0705a", 0.3 + 0.3 * Math.sin(a.age * 5));
  knob(g, tx, ty, 2.6, 2.6, "#b5423f", 0.8, 0.6);
  for (const s of [-1, 1]) solid(g, `M${15 * s} -19H${18.6 * s}V-10H${15 * s}Z`, DARK, 0.8, 0.6);
  solid(g, "M-15 -2L-16 -24Q-15.6 -28 -11 -28.6Q0 -30.4 11 -28.6Q15.6 -28 16 -24L15 -2Z", TIN, 3);
  g.path("M-11 -6Q-12 -6 -12 -8V-20Q-12 -22.6 -9 -22.8Q0 -23.6 9 -22.8Q12 -22.6 12 -20V-8Q12 -6 11 -6Z", "#2b2c2e", "#77736a", 1.2, 1);
  g.path("M-10 -19Q-9 -21.4 -4 -21.6", "", WH, 1.1, 0.35);
  const lx = a.hx * 0.8 * a.wake,
    ly = a.hy * 0.6 * a.wake,
    lid = Math.max(0.12, a.lid);
  for (const e of [-5, 5]) {
    const x = e + lx,
      y = -14.4 + ly;
    if (a.love) BITS_HEART(g, x, y);
    else {
      if (a.wake > 0.2) g.glow("", x, y, 7, on, 0.5 * a.wake);
      if (a.joy) g.path(`M${f1(x - 2.8)} ${f1(y + 1.6)}Q${f1(x)} ${f1(y - 4)} ${f1(x + 2.8)} ${f1(y + 1.6)}`, "", on, 1.8, 1);
      else {
        const h = 3.4 * a.wake * lid;
        g.oval(x, y, 2.4, Math.max(0.5, h), on, "", 0, 1);
        if (a.mad) g.path(`M${f1(x - 3.4)} ${f1(y - 3.6 + (e < 0 ? -1 : 1.4))}L${f1(x + 3.4)} ${f1(y - 3.6 + (e < 0 ? 1.4 : -1))}`, "", "#2b2c2e", 2.4, 1);
      }
    }
  }
  if (a.phones) {
    g.path("M-17 -12C-18 -36 18 -36 17 -12", "", "#33353a", 3.4, 1);
    for (const x of [-17, 17]) knob(g, x, -12, 4, 6.6, "#4b4e55", 1.2, 0.8);
  }
  g.restore();
  if (a.mug) {
    g.save();
    g.move(27 + lag * 0.4, -24 - p + hum);
    g.turn(a.pour * 110 - v * 0.7, 0, 0);
    tube(g, "M-6 -5Q-11.6 -5 -11 -1Q-10 2 -6 1", 1.6, CREAM, 0.6);
    solid(g, "M-6 -9H6L5.4 4Q0 6.4 -5.4 4Z", CREAM, 1.8, 0.8);
    g.path("M-6 -6.4H6", "", "#7f96ad", 1.2, 0.9);
    g.restore();
  }
}
function BITS_HEART(g, x, y) {
  g.path(`M${x} ${y + 4}C${x - 7} ${y - 1} ${x - 4} ${y - 6} ${x} ${y - 2.4}C${x + 4} ${y - 6} ${x + 7} ${y - 1} ${x} ${y + 4}Z`, "#ff5f8f", "", 0, 1);
}
function* robotGoes(r, b, x, v = 130) {
  b.d = Math.sign(x - b.x) || b.d;
  yield slide(r, b, "x", x, (Math.abs(x - b.x) / v) * 1000, ease);
}
ENDS.robot = {
  // Coffee, please.
  *coffee(r, d, b) {
    b.mug = true;
    b.pour = 0;
    r.to({ b: -5 * d, oL: 0.8, oR: 0.8 });
    yield slide(r, b, "arm", 0.4, 300);
    yield* robotGoes(r, b, r.m.x + 44 * d);
    b.d = -d;
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    // Higher. Higher. No, not that high.
    open(r, { gx: 5 * d });
    for (const a of [0.8, 1.3, 2]) {
      slide(r, b, "arm", a, 260);
      r.to({ gy: -3 * a, oL: 1 + a * 0.3, oR: 1 + a * 0.3 });
      yield r.w8(380);
    }
    yield slide(r, b, "pour", 1, 300);
    for (let i = 0; i < 12; i++) {
      r.fx("drop", { x: 60 + 18 * d + rnd(-3, 3), y: 14, vx: rnd(-10, 10), vy: 60, g: 620, col: "#8a5a34", s: rnd(0.8, 1.1), into: [r.m.x, 34, r.fl + 66] });
      if (i === 4) {
        r.squeeze = true;
        r.to({ sy: 0.86 });
        r.m.wet = 0;
        r.tw("wet", 0.8, 500);
      }
      yield r.w8(70);
    }
    slide(r, b, "pour", 0, 200);
    yield slide(r, b, "arm", 0, 300);
    b.joy = true;
    yield r.w8(300);
    r.squeeze = false;
    bored(r, { sy: 0.88 });
    yield r.w8(900);
    for (let i = 0; i < 2; i++) {
      slide(r, b, "arm", 1, 120).then(() => slide(r, b, "arm", 0, 120));
      yield r.w8(260);
    }
    // It licks one corner. Two sugars. Not bad.
    r.to({ gx: 7, gy: -2, oL: 1, oR: 1 });
    yield r.w8(400);
    glad(r, { sy: 1 });
    r.tw("wet", 0, 900);
    b.mug = false;
    yield r.w8(900);
  },
  // Everything you can do.
  *copies(r, d, b) {
    yield* robotGoes(r, b, r.m.x + 78 * d);
    b.d = -d;
    const both = function* (f, g, ms) {
      f();
      yield r.w8(330);
      g();
      yield r.w8(ms);
    };
    yield* both(() => r.to({ b: 12 }), () => slide(r, b, "nod", -12 * d, 200), 300);
    yield* both(() => r.to({ b: -12 }), () => slide(r, b, "nod", 12 * d, 200), 300);
    startled(r, { b: 0, gx: 5 * d });
    slide(r, b, "nod", 0, 200);
    yield r.w8(500);
    yield* both(() => r.jump(230), () => Object.assign(b, { g: 1100, vy: 260 }), 420);
    glad(r);
    yield* both(() => { r.tw("turn", 2, 380).then(() => { r.m.turn = 0; }); }, () => slide(r, b, "kx", -1, 190).then(() => slide(r, b, "kx", 1, 190)), 500);
    // Faster.
    for (let i = 0; i < 6; i++) {
      r.to({ t: i % 2 ? 9 : -9, b: i % 2 ? 10 : -10 });
      slide(r, b, "nod", i % 2 ? 14 : -14, 130);
      slide(r, b, "arm", i % 2, 130);
      if (i % 2) r.fx("note", { x: 60 + 40 * d, y: 10, vy: -26, sway: 5, s: 0.9, life: 1 });
      yield r.w8(210);
    }
    r.to({ t: 0, b: 0 });
    // And folds itself up. The robot thinks about that for a moment.
    open(r, { gx: 5 * d });
    yield* fold(r, FORM.frog ? "frog" : "crane");
    yield r.w8(400);
    b.shake = 3;
    yield slide(r, b, "ky", 0.45, 300);
    for (let i = 0; i < 3; i++) {
      r.fx("spark", at(r, b, { y: 90, vx: rnd(-80, 80), vy: -80, s: 1.1, life: 0.35 }));
      b.shake = 5;
      yield r.w8(180);
    }
    yield slide(r, b, "ky", 1, 300, spring2);
    b.wake = 0.2;
    slide(r, b, "nod", 20, 300);
    yield* unfold(r);
    startled(r, { gx: 5 * d });
    yield r.w8(300);
    // There, there.
    yield go(r, b.x - 48 * d, { v: 110, rate: 14 });
    r.to({ b: 14 * d, bl: 0.5 });
    b.love = true;
    slide(r, b, "nod", 0, 300);
    r.fx("heart", at(r, b, { y: 30, vy: -30, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(1100);
    r.to({ bl: 0, b: 0 });
  },
  // The student has no further questions.
  *boss(r, d, b) {
    b.mad = false;
    const hat = r.hat.kind;
    yield* robotGoes(r, b, r.m.x + 34 * d, 110);
    b.d = -d;
    yield slide(r, b, "arm", 1.6, 300);
    // It needs those more urgently.
    if (hat) hatAway(r, 8000);
    b.phones = true;
    startled(r, { gx: 5 * d });
    yield slide(r, b, "arm", 0, 250);
    const l = enter(r, new Laptop(r, clamp(b.x + 70 * d, 50, r.U - 50), -d));
    slide(r, l, "k", 1, 200, spring2);
    slide(r, l, "open", 1, 300);
    slide(r, l, "lit", 1, 300);
    yield* robotGoes(r, b, l.x - 44 * d);
    for (let i = 0; i < 16; i++) {
      b.arm = i % 2 ? 0.3 : 0;
      if (i % 2) l.lines.push(codeLine());
      r.fx("glyph", at(r, l, { y: 50, vx: rnd(-40, 40), vy: rnd(-90, -50), s: 1, life: 0.8, n: i % 8, col: "#5fe0b0" }));
      r.to({ gx: 6 * d, b: 5 * d });
      yield r.w8(60);
    }
    l.run = 1;
    b.joy = true;
    yield r.w8(500);
    // It is told to fetch the coffee.
    b.d = -d;
    b.joy = false;
    yield slide(r, b, "arm", 1.4, 250);
    for (let i = 0; i < 2; i++) {
      yield slide(r, b, "nod", 8, 120);
      yield slide(r, b, "nod", 0, 120);
    }
    bored(r, { b: 0, sy: 0.92 });
    yield r.w8(700);
    r.m.mx = r.m.my = r.m.ma = 0;
    r.setProp("mug");
    yield go(r, clamp(b.x - 60 * d, r.lo, r.hi), { v: 50, rate: 8, lean: 3 });
    r.to({ b: 8 * d });
    b.joy = true;
    yield r.w8(700);
    // There was a switch at the back.
    yield* looksAround(r, 300);
    r.to({ [d > 0 ? "rx" : "lx"]: 20 * d, [d > 0 ? "ry" : "ly"]: -26 });
    yield r.w8(230);
    S.pat();
    b.joy = false;
    slide(r, b, "wake", 0.05, 300);
    slide(r, b, "nod", 26, 500);
    slide(r, b, "arm", 0, 300);
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0 });
    yield r.w8(600);
    b.phones = false;
    r.hat.back = Math.min(r.hat.back, Clock.now);
    glad(r, { pr: 0 });
    l.leave();
    yield r.w8(900);
    r.setProp("");
  },
};
CLIPS.robot = function* (r) {
  const d = yield* stage(r, 260);
  // Screws, a tin, more screws.
  const b = beast(r, r.m.x + 78 * d, r.base, [46, 8, 46, 120], drawRobot, { d: -d, wag: 0.25, flees: 300, arm: 0, nod: 22, wake: 0.05, joy: false, love: false, mad: false, phones: false, mug: false, pour: 0 });
  b.ky = 0.1;
  r.to({ gx: 6 * d, gy: 3, b: 9 * d, sy: 0.92 });
  for (let i = 1; i <= 5; i++) {
    r.kick({ b: 36 * d });
    slide(r, b, "ky", i / 5, 200, spring2);
    b.shake = 3;
    S.crush();
    r.burst("spark", 2, () => at(r, b, { y: rnd(50, 100), vx: rnd(-80, 80), vy: rnd(-80, 0), s: 0.8, life: 0.3 }));
    bang(r, b, 2, ["#c3cbe0", "#8b93b0"], { up: 20 });
    yield r.w8(330);
  }
  open(r, { b: 0, sy: 1, gx: 5 * d });
  yield r.w8(400);
  r.to({ [d > 0 ? "rx" : "lx"]: 14 * d, [d > 0 ? "ry" : "ly"]: -22 });
  yield r.w8(250);
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0 });
  slide(r, b, "nod", 0, 500);
  yield slide(r, b, "wake", 1, 500);
  for (const s of [12, -12, 0]) yield slide(r, b, "nod", s, 200);
  b.joy = true;
  glad(r, { ear: 1 });
  r.jump(190);
  slide(r, b, "arm", 1.4, 150).then(() => slide(r, b, "arm", 0, 250));
  yield r.w8(700);
  b.joy = false;
  open(r, { gx: 5 * d });
  yield* ends(r, "robot", d, b);
  b.leave(r);
  rest(r);
};

// ---- a potion ----

function drawKettle(g, a) {
  const s = Math.sin(a.age * 6) * 2;
  if (a.glow > 0.05) g.glow("", 0, -44, 70, a.col, 0.5 * a.glow);
  for (const x of [-20, 20]) solid(g, `M${x - 3} -8L${x + (x < 0 ? -5 : 5) - 1.6} 0H${x + (x < 0 ? -5 : 5) + 2.4}L${x + 4} -7Z`, "#3a3d45", 1, 0.8);
  // Cast iron: rough, with a belly, two ears and a band.
  solid(g, "M-33 -44C-35 -38 -42 -32 -40 -21C-38 -8 -22 -4 0 -4C22 -4 38 -8 40 -21C42 -32 35 -38 33 -44Z", IRON, 7);
  g.path("M-39 -27Q0 -19 39 -27", "", "#33363f", 1.2, 0.8);
  let d = "";
  for (let i = 0; i < 22; i++) d += `M${f1(-30 + ((i * 23) % 60))} ${f1(-34 + ((i * 11) % 24))}l0`.replace("l0", `L${f1(-29 + ((i * 23) % 60))} ${f1(-34.4 + ((i * 11) % 24))}`);
  g.path(d, "", "#6a707e", 1.1, 0.5);
  for (const x of [-1, 1]) tube(g, `M${36 * x} -36Q${44 * x} -38 ${43 * x} -31Q${42 * x} -26 ${39 * x} -28`, 2.4, "#5b606c", 0.7);
  knob(g, 0, -44, 37, 7.4, "#5b606c", 1.4, 0.9);
  g.oval(0, -43.6, 32.6, 5.6, tone(a.col, "#1c1630", 0.35), "", 0, 1);
  g.oval(0, -43, 31, 4.9, a.col, "", 0, 1);
  g.path(`M-22 ${f1(-44 + s * 0.3)}Q-12 ${f1(-46.4 - s * 0.2)} 0 ${f1(-44.6)}M4 ${f1(-41.6 - s * 0.3)}Q14 ${f1(-40.4 + s * 0.2)} 22 ${f1(-42.4)}`, "", WH, 1.3, 0.5);
  for (let i = 0; i < 6; i++) {
    const q = (a.age * (0.6 + i * 0.07) + i * 0.37) % 1,
      x = Math.sin(i * 2.4) * 22,
      grows2 = Math.min(1, q * 2.4),
      R = 1 + 3.2 * grows2 * (0.6 + (i % 3) * 0.3);
    // It swells on the surface, and then bursts.
    if (q < 0.7) {
      g.oval(x, -43.4 - R * 0.5, R, R * 0.9, tone(a.col, "#ffffff", 0.25), "", 0, 0.9);
      g.oval(x - R * 0.3, -43.8 - R * 0.8, R * 0.25, R * 0.25, WH, "", 0, 0.9);
    } else for (const e of [-1, 0, 1]) g.oval(x + e * (2 + (q - 0.7) * 16), -46 - (q - 0.7) * 34 * (e ? 0.8 : 1.2), 0.9, 0.9, a.col, "", 0, 1 - (q - 0.7) * 3.3);
  }
  warmAir(g, a, 0, -50, 40, 0.9);
}
const BREW = {
  toad: ["#78c96f", (g) => {
    g.path("M-8 4Q-12 -8 0 -8Q12 -8 8 4Z", "#78c96f", "#2f7a3f", 1.6, 1);
    g.oval(-4, -9, 2.6, 2.6, "#e9ffe0", "#2f7a3f", 1, 1);
    g.oval(4, -9, 2.6, 2.6, "#e9ffe0", "#2f7a3f", 1, 1);
  }],
  star: ["#ffd84d", (g) => g.path("M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z", "#ffd84d", "#c99a12", 1.5, 1)],
  sock: ["#ff8fc0", (g) => {
    g.path("M-5 -11H5V2L12 6Q12 11 6 11L-5 7Z", "#ff8fc0", "#b03a6e", 1.6, 1);
    g.path("M-5 -7H5M-5 -2H5", "", WH, 2, 1);
  }],
  fish: ["#7fc8f5", (g) => {
    g.path("M-11 0Q0 -9 9 0Q0 9 -11 0ZM-11 0L-17 -5V5Z", "#7fc8f5", "#3d6f9c", 1.5, 1);
    g.oval(4, -1, 1.5, 1.8, INK, "", 0, 1);
  }],
  moss: ["#9a7fd0", (g) => {
    for (const [x, y] of [[-6, 2], [0, -4], [6, 2], [0, 4]]) g.oval(x, y, 5, 5, "#9a7fd0", "#5e458e", 1.3, 1);
  }],
};
ENDS.potion = {
  // One sip too many. Or was the kettle always this large?
  *tiny(r, d, k) {
    r.to({ bl: 0.4 });
    yield r.w8(500);
    startled(r, { gy: 5 });
    r.m.qv = 110;
    for (const q of [0.82, 0.62, 0.42]) {
      r.tw("qx", q, 260, spring2);
      r.tw("qy", q, 260, spring2);
      r.kick({ ear: 8 });
      r.burst("twinkle", 2, () => ({ x: rnd(30, 90), y: rnd(60, 100), vy: -20, s: 0.7, life: 0.6 }));
      S.pat();
      yield r.w8(420);
    }
    // It looks up at what it has just been looking into.
    r.to({ gx: 6 * d, gy: -8, oL: 1.4, oR: 1.4 });
    yield r.w8(900);
    r.hurry = true;
    for (const e of [1, -1]) yield go(r, clamp(r.m.x + 26 * e, r.lo, r.hi), { v: 70, rate: 26, lean: 4 });
    r.hurry = false;
    // There is a drop on the rim. If one jumps. And jumps again.
    r.to({ gx: 6 * d, gy: -8, b: 0 });
    for (const v of [130, 170, 230]) {
      r.to({ sy: 0.8 });
      yield r.w8(150);
      r.to({ sy: 1.1 });
      r.jump(v);
      yield r.w8(v * 2 + 60);
    }
    k.shake = 3;
    S.pat();
    r.fx("drop", off(r, k, -30 * d, 46, { vx: -50 * d, vy: -40, g: 420, s: 1.6, life: 0.62 }));
    yield r.w8(600);
    r.squeeze = true;
    yield r.w8(250);
    r.squeeze = false;
    startled(r, { gx: 0, gy: 0 });
    // Back, and rather more than that, and back.
    for (const q of [0.8, 1.3, 1]) {
      r.tw("qx", q, 260, spring2);
      r.tw("qy", q, 260, spring2);
      r.kick({ sy: 3 });
      yield r.w8(360);
    }
    r.to({ bl: 0 });
    yield* looksAround(r, 300);
    glad(r);
    yield r.w8(600);
  },
  // It was the sock.
  *dragon(r, d, k) {
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 3, ear: 8 });
      r.to({ oL: 1.3, oR: 1.3, bl: 0.4 + i * 0.3 });
      r.fx("puff", { x: 60, y: 92, vy: -30, s: 0.5 + i * 0.2, grow: 0.4, life: 0.6 });
      S.pat();
      yield r.w8(480);
    }
    r.to({ sy: 1.16, b: -9 * d, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    // Anybody for something grilled?
    r.to({ sy: 0.88, b: 12 * d, oL: 1.8, oR: 1.8 });
    const f = put(r, r.m.x + 22 * d, r.fl + 16, [20, 40, 190, 60], (g, a) => {
      const l = a.long * 150,
        q = (i) => Math.sin(a.age * 40 + i) * 6;
      g.path(`M0 0Q${f1(l * 0.4)} ${f1(-18 + q(0))} ${f1(l)} ${f1(-12 + q(1))}Q${f1(l * 0.82)} ${f1(q(2))} ${f1(l * 1.04)} ${f1(10 + q(3))}Q${f1(l * 0.4)} ${f1(16 + q(4))} 0 4Z`, "#ff8f3c", "#d9582a", 1.8, 1);
      g.path(`M4 0Q${f1(l * 0.3)} ${f1(-8 + q(1))} ${f1(l * 0.72)} ${f1(-2 + q(2))}Q${f1(l * 0.3)} ${f1(9 + q(3))} 4 3Z`, "#ffd84d", "", 0, 1);
    }, { d, long: 0, glow: 0.8, tone: "#ff9a4a", high: 0 });
    f.move = (a) => { a.x = r.m.x + 22 * d; };
    S.glide();
    yield slide(r, f, "long", 1, 200, out);
    k.shake = 3;
    yield* tremble(r, 8);
    slide(r, f, "long", 0.05, 200).then(() => { f.gone = true; });
    startled(r, { b: 0, sy: 1 });
    yield r.w8(600);
    // The kettle has been quite close to that.
    k.col = "#3a2a20";
    r.burst("puff", 4, () => at(r, k, { x: 60 + k.x - r.m.x + rnd(-20, 20), y: 60, vy: -40, s: 1.1, grow: 0.5, life: 0.9 }));
    r.to({ bl: 0, gx: 6 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(600);
    r.kick({ sy: 2 });
    r.fx("puff", { x: 60 + 14 * d, y: 92, vx: 20 * d, vy: -20, s: 0.5, grow: 0.4, life: 0.6 });
    yield r.w8(700);
    glad(r);
    yield r.w8(500);
  },
  // Youth, at last. Somewhere else than expected.
  *beard(r, d) {
    yield r.w8(500);
    r.to({ gy: 6, oL: 1.2, oR: 1.2 });
    const b = put(r, r.m.x, r.fl, [140, 6, 140, 40], (g, a) => {
      // Down to the floor, and out over it.
      const l = a.long * 110,
        w = (i) => Math.sin(a.age * 2 + i) * 2;
      g.path(`M-22 -15Q0 -9 22 -15Q${f1(26 + l * 0.2)} -8 ${f1(30 + l)} ${f1(-5 + w(0))}Q${f1(36 + l)} 0 ${f1(24 + l)} 0H${f1(-24 - l)}Q${f1(-36 - l)} 0 ${f1(-30 - l)} ${f1(-5 + w(1))}Q${f1(-26 - l * 0.2)} -8 -22 -15Z`, "#f1f2f8", "#a5a9bf", 1.8, 1);
      g.path(`M-14 -8Q${f1(-20 - l * 0.4)} -3 ${f1(-18 - l * 0.8)} -2M14 -8Q${f1(20 + l * 0.4)} -3 ${f1(18 + l * 0.8)} -2M0 -8V-1`, "", "#c9cddd", 1.6, 1);
    }, { long: 0 });
    b.move = (a) => { a.x = r.m.x; a.y = r.fl + r.m.y - r.y; };
    for (const q of [0.25, 0.55, 1]) {
      r.kick({ sy: 1.6 });
      slide(r, b, "long", q, 420, spring2);
      S.fold();
      startled(r, { gy: 6 });
      yield r.w8(560);
    }
    // A step. One does not step on it.
    r.to({ gy: 0, gx: -6 * d });
    yield go(r, clamp(r.m.x - 46 * d, r.lo, r.hi), { v: 60, rate: 9 });
    r.kick({ t: -200 * d });
    yield r.tw("spin", -84 * d, 260, inn);
    S.crush();
    dust(r, 4);
    yield r.w8(900);
    r.tw("spin", 0, 300);
    r.jump(190);
    yield r.w8(500);
    cross(r, { gy: 4 });
    yield r.w8(400);
    // Scissors? Magic? It simply waits for it to fall out.
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 110 : -110 });
      yield r.w8(90);
    }
    r.burst("feather", 5, () => ({ x: rnd(-30, 150), y: 96, vx: rnd(-30, 30), vy: -40, g: 60, sway: 10, rot: rnd(0, 360), s: 0.8, life: 1.2 }));
    yield slide(r, b, "long", 0, 320);
    b.gone = true;
    open(r, { gy: 4 });
    yield r.w8(400);
    glad(r, { gy: 0 });
    yield r.w8(600);
  },
};
CLIPS.potion = function* (r) {
  const d = yield* stage(r, 190),
    k = put(r, r.m.x + 88 * d, r.base, [80, 4, 80, 130], drawKettle, { col: "#5fd48a", high: 44, far: 120, tone: "#8fe08a" });
  yield grows(r, k, 400);
  k.glow = 0.5;
  r.to({ gx: 6 * d, b: 6 * d });
  yield r.w8(500);
  const list = Object.keys(BREW).sort(() => Math.random() - 0.5).slice(0, 4);
  for (const n of list) {
    const [col, draw] = BREW[n],
      t = put(r, r.m.x + 24 * d, r.fl + 96, [20, 20, 20, 20], (g) => draw(g), { vr: 260 * d, k: 1.2, soft: true });
    t.vr = 0;
    r.to({ gy: -5, [d > 0 ? "ex" : "ax"]: 10 * d });
    yield r.w8(240);
    slide(r, t, "rot", 300 * d, 520, lin);
    yield arc(r, t, k.x, r.base + 46, 46, 520);
    t.gone = true;
    S.pat();
    k.col = col;
    k.tone = col;
    r.burst("bubble", 3, () => at(r, k, { x: 60 + k.x - r.m.x + rnd(-20, 20), y: 60, vy: -50, sway: 4, s: rnd(0.6, 1.1), life: 0.8 }));
    k.shake = 2;
    r.kick({ ear: 5 });
    r.to({ ex: 0, ax: 0, gy: 1 });
    yield r.w8(300);
  }
  // Stirred. Never mind the recipe.
  r.to({ b: 10 * d });
  for (let i = 0; i < 5; i++) {
    r.to({ [d > 0 ? "rx" : "lx"]: (i % 2 ? 18 : 8) * d, [d > 0 ? "ry" : "ly"]: -16 });
    yield r.w8(170);
  }
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0 });
  r.to({ oL: 0.7, oR: 1.1 });
  yield r.w8(500);
  // One has to try it oneself.
  r.to({ b: 16 * d, sy: 0.94, gy: 4 });
  yield r.w8(400);
  r.squeeze = true;
  for (let i = 0; i < 3; i++) {
    r.kick({ sy: -2 });
    S.step(i % 2);
    yield r.w8(200);
  }
  r.to({ b: 0, gy: 0, sy: 1 });
  yield r.w8(250);
  r.squeeze = false;
  open(r, { gx: 0 });
  yield* ends(r, "potion", d, k);
  k.leave(r);
  rest(r);
};

// ---- the broom ----

function drawBroom(g, a) {
  g.turn(a.tip, 0, 0);
  const w = Math.sin(a.age * 18) * 2 * a.fast;
  // Twigs, each for itself, tied twice.
  for (let i = 0; i < 13; i++) {
    const y = (i - 6) * 2.1,
      k = Math.abs(i - 6),
      e = [-76 + k * 1.1 + ((i * 5) % 7), y * 1.15 + w * (1 + (i % 3) * 0.3)];
    tube(g, `M-30 ${f1(y * 0.34)}Q-50 ${f1(y * 1.3 + w * 0.4)} ${f1(e[0])} ${f1(e[1])}`, 2.3, i % 2 ? "#b58f4e" : "#caa562", 0.45);
  }
  tube(g, "M-34 0Q10 -1.6 58 0", 4, WOOD2, 0.8);
  g.path("M-20 -0.6Q10 -2 40 -0.8M4 1Q24 0.4 50 1", "", GRAIN, 0.7, 0.6);
  g.oval(18, -0.4, 2, 1.2, GRAIN, "", 0, 0.7);
  for (const x of [-32, -37]) tube(g, `M${x} -5.6Q${x - 1.4} 0 ${x} 5.6`, 1.8, "#8c4b3e", 0.6);
  if (a.eyes) peep(g, [[48, -3.4], [48, 3.4]], 2, 2);
}
// The two of them across the floor, just above it, with dust behind. Tab stays where the broom is.
function* rides(r, b, to, ms, e = ease, more = () => {}) {
  const x0 = b.x;
  let was = x0,
    last = 0;
  to = clamp(to, r.lo + 20, r.hi - 20);
  b.d = Math.sign(to - x0) || b.d;
  yield r.fn("path", ms, (p) => {
    b.x = mix(x0, to, p);
    b.y = r.base + 9 + Math.sin(p * 26) * 1.6;
    b.tip = Math.sin(p * 21) * 3;
    r.m.x = b.x;
    r.m.y = b.y - r.fl - 3;
    const v = b.x - was;
    r.g.b = clamp(-v * 2.4, -20, 20);
    r.hat.x += (-v * 3 - r.hat.x) * 0.2;
    was = b.x;
    if (Clock.now - last > 60 && Math.abs(v) > 0.8) {
      last = Clock.now;
      r.fx("dust", off(r, b, -70 * b.d, 2, { vx: -60 * b.d, vy: rnd(-40, -10), s: rnd(0.7, 1.3), life: 0.6 }));
      if (Math.random() < 0.5) r.fx("twinkle", off(r, b, -70 * b.d, 10, { vx: -20 * b.d, vy: -20, s: rnd(0.4, 0.8), life: 0.6 }));
    }
    more(p);
  }, e);
}
// Off it, beside it.
function* dismounts(r, x) {
  const x0 = r.m.x,
    y0 = r.m.y;
  yield r.fn("path", 300, (p) => {
    r.m.x = clamp(mix(x0, x, p), r.lo, r.hi);
    r.m.y = y0 * (1 - p) + Math.sin(p * Math.PI) * 16;
  }, lin);
  r.m.y = 0;
  r.kick({ sy: -3 });
}
ENDS.broom = {
  // Parking backwards, between two specks of dust.
  *master(r, d, b, far) {
    glad(r, { ear: 1.2 });
    yield* rides(r, b, b.x + far * d, 1100);
    yield* rides(r, b, b.x - far * d, 1100);
    // One turn on the spot, as with a sports car.
    r.to({ oL: 0.8, oR: 0.8, brow: 0.5 });
    r.tw("turn", 2, 520, lin);
    const x = b.x;
    yield r.fn("path", 540, (p) => {
      b.kx = Math.cos(p * 6.283);
      b.y = r.base + 9;
      r.m.x = x;
      r.fx("dust", off(r, b, Math.cos(p * 6.283) * 70, 2, { vx: rnd(-60, 60), vy: -24, s: 1.2, life: 0.7 }));
    }, lin);
    b.kx = 1;
    r.m.turn = 0;
    r.kick({ sy: -3 });
    yield* rides(r, b, b.x + 46 * d, 500);
    b.d = d;
    yield* rides(r, b, b.x - 30 * d, 700);
    b.d = d;
    b.fast = 0;
    b.tip = 0;
    r.to({ b: 0, brow: 0 });
    yield* dismounts(r, b.x - 66 * d);
    // Everything behind it is swept now. It had not meant to.
    r.to({ gx: 6 * d, gy: 5 });
    yield r.w8(500);
    r.to({ b: -8, oL: 0, oR: 0, c: -1, gx: 0, gy: 0 });
    r.hat.vy = -60;
    yield r.w8(800);
  },
  // It is ticklish under the bristles.
  *bucks(r, d, b, far) {
    b.eyes = true;
    startled(r, { gy: 4 });
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1,
        x0 = b.x;
      yield r.fn("path", 190, (p) => {
        b.x = x0 + 26 * s * Math.sin(p * Math.PI);
        b.y = r.base + 8 + 8 * Math.sin(p * Math.PI);
        b.tip = 14 * s * Math.sin(p * Math.PI);
        r.m.x = clamp(b.x, r.lo, r.hi);
        r.m.y = b.y - r.fl - 3;
        r.g.t = 14 * s;
        r.g.b = 12 * s;
      }, lin);
      r.hat.vx = 240 * s;
      r.fx("dust", off(r, b, rnd(-60, 60), 2, { vx: rnd(-60, 60), vy: -24, s: 1.1, life: 0.6 }));
    }
    // It stops. Tab slides on for a while, on its bottom.
    r.squeeze = true;
    b.tip = 0;
    slide(r, b, "tip", 22 * b.d, 120).then(() => slide(r, b, "tip", 0, 400));
    const x0 = r.m.x,
      x1 = clamp(x0 + 170 * d, r.lo, r.hi),
      y0 = r.m.y;
    r.to({ t: 0, b: -16 * d, sy: 0.86 });
    yield r.fn("path", 900, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = y0 * Math.max(0, 1 - p * 6);
      if (Math.random() < 0.4) r.fx("dust", { x: 60 + 26 * d, y: 106, vx: 50 * d, vy: -24, s: 1, life: 0.5 });
    }, out);
    r.m.y = 0;
    r.squeeze = false;
    r.to({ orb: 0.6, b: 0, sy: 1, oL: 0.7, oR: 0.7 });
    yield r.w8(800);
    r.to({ orb: 0 });
    // It comes to see what it has done.
    b.d = Math.sign(r.m.x - b.x) || 1;
    slide(r, b, "y", r.base + 40, 500);
    yield slide(r, b, "x", r.m.x - 92 * b.d, 900);
    cross(r, { gx: -7 * b.d });
    yield r.w8(600);
    // Head down.
    yield slide(r, b, "tip", 26 * b.d, 400);
    r.to({ brow: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(500);
    yield go(r, clamp(b.x + 66 * b.d, r.lo, r.hi), { v: 70, rate: 10 });
    r.to({ b: -10 * b.d, bl: 0.5, oL: 0, oR: 0, c: -1 });
    for (let i = 0; i < 4; i++) yield slide(r, b, "rot", i % 2 ? 7 : -7, 120);
    r.fx("heart", { x: 60 - 30 * b.d, y: 60, vy: -30, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(700);
    r.to({ bl: 0 });
  },
  // It gets on at the front, and the broom goes off at the back.
  *without(r, d, b, far) {
    yield* rides(r, b, b.x + far * 0.6 * d, 1000);
    // Look, without holding on!
    glad(r, { lx: -10, rx: 10, b: -6 });
    yield r.w8(600);
    const out2 = d > 0 ? r.U + 140 : -140;
    slide(r, b, "x", out2, clamp(Math.abs(out2 - b.x) * 1.7, 600, 1900), inn);
    r.to({ lx: 0, rx: 0, b: 0 });
    yield r.w8(200);
    yield r.tw("y", 0, 90);
    r.kick({ sy: -5 });
    S.pat();
    dust(r, 4);
    open(r, { gx: 0 });
    yield r.w8(500);
    // It goes on leaning into the bends for a while. It has not noticed.
    for (const s of [1, -1, 1]) {
      r.to({ b: 13 * s, t: 4 * s, oL: 0, oR: 0, c: -1 });
      yield r.w8(330);
    }
    r.to({ b: 0, t: 0, gy: 6, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    startled(r, { gy: 4 });
    yield r.w8(600);
    // And there it is again, sweeping, as if nothing had happened.
    b.d = -d;
    b.y = r.base + 34;
    b.tip = -70;
    b.fast = 0.4;
    slide(r, b, "x", r.m.x + 74 * d, 1500);
    for (let i = 0; i < 5; i++) {
      slide(r, b, "tip", i % 2 ? -86 : -58, 280);
      r.fx("dust", off(r, b, 0, 4, { vx: -50 * d, vy: -20, s: 0.8, life: 0.5 }));
      yield r.w8(300);
    }
    r.to({ gx: 6 * d, gy: 0, oL: 0.5, oR: 0.5 });
    r.kick({ b: -70 * d });
    yield r.w8(300);
    // It sweeps Tab up, too.
    for (let i = 0; i < 3; i++) {
      yield slide(r, b, "tip", -50, 140);
      r.kick({ b: -90 * d, ear: 10 });
      startled(r);
      slide(r, b, "x", b.x - 36 * d, 220);
      yield r.tw("x", clamp(r.m.x - 40 * d, r.lo, r.hi), 240);
      yield slide(r, b, "tip", -80, 140);
    }
    bored(r, { gx: 6 * d });
    yield r.w8(600);
  },
};
CLIPS.broom = function* (r) {
  const d = yield* stage(r, 260);
  // It whistles for it, like for a dog.
  r.to({ sy: 0.92, gx: 6 * d, oL: 0.6, oR: 0.6 });
  for (let i = 0; i < 2; i++) {
    r.fx("note", { x: 60 + 26 * d, y: 84, vx: 40 * d, vy: -20, sway: 4, s: 0.9, life: 0.9 });
    yield r.w8(230);
  }
  const b = put(r, d > 0 ? r.U + 100 : -100, r.base + 70, [96, 90, 96, 90], drawBroom, { d: -d, tip: 0, fast: 1, eyes: false });
  open(r, { sy: 1 });
  yield slide(r, b, "x", r.m.x + 84 * d, clamp(Math.abs(b.x - r.m.x) * 1.25, 900, 2000), out);
  yield slide(r, b, "y", r.base + 9, 400);
  b.fast = 0.3;
  yield r.w8(250);
  r.to({ sy: 0.76 });
  yield r.w8(180);
  r.to({ sy: 1.08 });
  const x0 = r.m.x;
  yield r.fn("path", 360, (p) => {
    r.m.x = mix(x0, b.x, p);
    r.m.y = 6 * p + Math.sin(p * Math.PI) * 30;
  }, lin);
  b.d = d;
  r.kick({ sy: -4 });
  slide(r, b, "y", b.y - 4, 90).then(() => slide(r, b, "y", b.y + 4, 160));
  yield r.w8(400);
  // One pull, a cough, and off.
  for (let i = 0; i < 2; i++) {
    b.shake = 3;
    r.kick({ sy: 2 });
    r.burst("dust", 2, () => off(r, b, -70 * d, 4, { vx: -60 * d, vy: -20, s: 1, life: 0.5 }));
    yield r.w8(260);
  }
  b.fast = 1;
  S.glide();
  open(r, { ear: 1.2, oL: 1.4, oR: 1.4 });
  const far = clamp(r.U / 2 - 90, 120, 260);
  yield* ends(r, "broom", d, b, far);
  r.tws.delete("path");
  if (r.m.y > 0) yield r.tw("y", 0, 120);
  b.leave(r);
  rest(r);
};

// ---- what the ball shows ----

function drawBall(g, a, r) {
  solid(g, "M-21 0Q-20 -5 -14 -6Q-11 -9 -13 -13H13Q11 -9 14 -6Q20 -5 21 0Z", WOOD2, 2.4);
  tube(g, "M-14 -12Q0 -8.4 14 -12", 2.6, BRASS, 0.7);
  g.path("M-15 -3Q0 -0.6 15 -3", "", GRAIN, 0.9, 0.7);
  g.glow("", 0, -36, 62, a.col, 0.3 + 0.5 * a.lit);
  g.oval(0, -36, 27, 27, "#2c3047", "#1d2030", 1.2, 1);
  g.save();
  g.clip("M-26 -36C-26 -50.4 -14.4 -62 0 -62C14.4 -62 26 -50.4 26 -36C26 -21.6 14.4 -10 0 -10C-14.4 -10 -26 -21.6 -26 -36Z");
  // Fog, until it has decided.
  for (let i = 0; i < 7; i++) {
    const q = a.age * (0.35 + i * 0.05) + i * 1.3;
    g.glow("", Math.cos(q) * 14, -36 + Math.sin(q * 1.3) * 12, 20 + (i % 3) * 3, a.col, 0.5 * (1 - a.clear * 0.85));
  }
  if (a.clear > 0.02 && a.view) {
    g.save();
    g.move(0, -36);
    g.size(a.clear, a.clear);
    a.view(g, a, r);
    g.restore();
  }
  g.path("M-26 -36C-26 -20 -14 -10 0 -10C14 -10 26 -20 26 -36C24 -22 12 -15 0 -15C-12 -15 -24 -22 -26 -36Z", "#8fa3cf", "", 0, 0.28);
  g.path("M-21 -44C-18 -54 -10 -59 -2 -59.4C-9 -56 -16 -51 -18 -42Q-20 -41 -21 -44Z", WH, "", 0, 0.6);
  g.restore();
  g.path("M15 -22Q18 -25 19.6 -29", "", WH, 1.6, 0.5);
}
// Tab, as small as it is in there.
function miniTab(g, o = {}) {
  g.path("M-10 -13H4L11 -6V12H-11Z", WH, "#8296f2", 1.6, 1);
  g.path("M4 -13L5 -7L11 -6Z", FO, "", 0, 1);
  for (const x of [-4, 4]) {
    if (o.joy) g.path(`M${x - 2} 1Q${x} -2 ${x + 2} 1`, "", INK, 1.6, 1);
    else g.oval(x, 0, 1.6, o.wide ? 3.6 : 2.4, INK, "", 0, 1);
  }
}
ENDS.crystal = {
  // It sees itself, looking into a ball, in which it sees itself.
  *itself(r, d, b) {
    b.view = (g) => {
      g.save();
      g.move(-9, 5);
      g.size(0.9, 0.9);
      miniTab(g);
      g.path("M-11 -13Q0 -34 5 -36Q8 -20 9 -13Z", "#4a4fc4", "#2f3390", 1.2, 1);
      g.restore();
      g.oval(13, 9, 7, 7, "#8fb0ea", "#cfe4ff", 1.2, 1);
      g.path("M10 13V5H14L16 7V13Z", WH, "#8296f2", 0.7, 1);
    };
    yield slide(r, b, "clear", 1, 600);
    r.to({ b: 13 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(900);
    // It lifts a corner. So does the other one.
    r.to({ ear: 1.1 });
    yield r.w8(500);
    r.to({ ear: 0 });
    yield r.w8(300);
    // Somebody is watching. Slowly it turns towards you.
    r.to({ gx: 0, b: 6 * d });
    yield r.w8(700);
    r.to({ b: 0, gy: -2, oL: 0.7, oR: 1.2 });
    yield r.w8(900);
    startled(r, { gx: 0 });
    yield r.w8(700);
    r.to({ ex: -14, ey: 4 });
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? -22 : -4, ey: -4 });
      yield r.w8(190);
    }
    r.to({ ex: 0, ey: 0 });
    glad(r);
    yield r.w8(500);
  },
  // In a moment, something will fall on its head. It has an idea what to do.
  *warned(r, d, b) {
    const ANVIL = (g) => {
      g.path("M-26 -24H20L30 -20Q24 -10 10 -10V-4L18 0H-16L-8 -4V-10Q-22 -12 -26 -24Z", "#6b7390", "#2c3152", 2, 1);
      g.path("M-22 -21H16", "", "#aeb6cf", 2, 1);
    };
    b.view = (g, a) => {
      const q = (a.age * 0.8) % 1;
      g.save();
      g.move(0, 8);
      miniTab(g, { wide: true });
      g.restore();
      g.save();
      g.move(0, -30 + q * 26);
      g.size(0.5, 0.5);
      ANVIL(g);
      g.restore();
    };
    b.col = "#ff8fa6";
    yield slide(r, b, "clear", 1, 600);
    r.to({ b: 13 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(1300);
    startled(r, { b: 0 });
    yield r.w8(350);
    r.to({ gy: -8 });
    yield r.w8(500);
    // One step to the left should do.
    yield* dash(r, r.m.x - 66 * d, 260);
    bored(r, { gy: 0, b: 5, ear: 0.6 });
    yield r.w8(900);
    // There: a feather.
    const x = r.m.x + 66 * d;
    r.fx("feather", { x: 60 + 66 * d, y: -90, vy: 70, sway: 16, rot: 40, s: 1.2, life: 2.1 });
    r.to({ gx: 6 * d, gy: -5, oL: 0.8, oR: 0.8 });
    yield r.w8(1100);
    r.to({ gy: 4, b: 10 * d });
    yield r.w8(700);
    glad(r, { b: 6 * d, gy: 2 });
    yield* dash(r, x, 160);
    r.to({ gy: 3 });
    yield r.w8(500);
    // And then the rest of it.
    const a = put(r, r.m.x, r.Hh + 60, [40, 6, 40, 40], ANVIL, { g: 2600, low: 30 });
    a.landed = () => {};
    // It gives way when the thing reaches its head, not when that has reached the floor.
    a.move = (q) => {
      if (q.met || q.y > r.fl + 92 * r.v.sy) return;
      q.met = true;
      r.m.qv = 110;
      r.tw("qy", 0.3, 60);
      r.tw("qx", 1.5, 60);
    };
    yield* until(r, () => !a.g, 2500);
    S.crush();
    a.move = null;
    r.kick({ ear: 16 });
    r.burst("dust", 8, (i) => ({ x: 60 + (i - 3.5) * 14, y: 106, vx: (i - 3.5) * 46, vy: -30, s: 1.2, life: 0.7 }));
    r.burst("twinkle", 4, () => ({ x: rnd(20, 100), y: 50, vx: rnd(-80, 80), vy: rnd(-90, -20), s: 1, life: 0.6 }));
    yield r.w8(1200);
    slide(r, a, "y", r.base, 300);
    a.vx = 0;
    slide(r, a, "x", a.x - 86 * d, 320);
    r.tw("qy", 1, 420, spring2);
    r.tw("qx", 1, 420, spring2);
    r.to({ orb: 1, oL: 0.6, oR: 0.6, gy: 0 });
    yield r.w8(1100);
    r.to({ orb: 0 });
    a.leave(r);
  },
  // Great love. It has rather many legs.
  *love(r, d, b) {
    b.col = "#ff8fc0";
    b.view = (g, a) => {
      const k = 1 + 0.12 * Math.sin(a.age * 6);
      g.size(k, k);
      g.path("M0 15C-24 -1 -15 -19 0 -9C15 -19 24 -1 0 15Z", "#ff5f8f", "#d63a7c", 1.6, 1);
    };
    yield slide(r, b, "clear", 1, 600);
    r.to({ b: 12 * d, oL: 1.4, oR: 1.4, bl: 0.9 });
    yield r.w8(900);
    // Now? Here? It puts its hat straight.
    open(r, { b: 0, gx: 0, bl: 0.6 });
    r.hat.vx = -90;
    yield r.w8(350);
    r.to({ sy: 1.08, b: -5 });
    yield* looksAround(r, 420);
    const z = put(r, b.x, r.base + 34, [30, 14, 30, 34], (g, a) => {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.path(`M${8 * s} ${-9 + i * 2}Q${(20 + i) * s} ${f1(-20 + i * 7 + Math.sin(a.age * 8 + i) * 1.5)} ${(19 + i) * s} ${-4 + i * 4}`, "", "#3a2f5e", 2, 1);
      g.oval(0, -8, 12, 11, "#5e4a8e", "#3a2f5e", 1.8, 1);
      for (const s of [-1, 1]) {
        g.oval(4.6 * s, -9, 4, 4.6, WH, "", 0, 1);
        g.oval(4.6 * s + 1.4 * d, -9, 2, 2.6, INK, "", 0, 1);
      }
      g.path("M-3 -1.6Q0 1 3 -1.6", "", INK, 1.6, 1);
      g.oval(0, -19, 2, 2, "#ff8fc0", "", 0, 1);
      g.path("M0 -19L-8 -24V-14ZM0 -19L8 -24V-14Z", "#ff8fc0", "#d63a7c", 1, 1);
    }, { back: true, k: 0.2 });
    slide(r, z, "k", 1, 600, out);
    r.to({ sy: 1, b: 0, gx: -4 * d });
    // It climbs up behind the glass, and sits down on top of it.
    yield slide(r, z, "y", r.base + 77, 1100, out);
    b.shake = 2;
    yield r.w8(250);
    r.to({ gx: 7 * d, gy: -3 });
    yield r.w8(500);
    startled(r, { gx: 7 * d });
    yield r.w8(600);
    r.burst("heart", 3, (i) => at(r, z, { x: 60 + z.x - r.m.x - 12 + i * 12, y: 110 - z.y - r.oy() - 26, vy: -26, sway: 5, s: 0.7, life: 1.2 }));
    yield slide(r, z, "x", z.x - 14 * d, 600);
    r.to({ b: -5 * d, oL: 1.7, oR: 1.7, bl: 0 });
    yield r.w8(400);
    // It gets a kiss on the cheek, and is gone.
    slide(r, z, "y", z.y - 8, 200);
    yield slide(r, z, "x", z.x - 12 * d, 200);
    r.kick({ b: -60 * d });
    r.fx("heart", { x: 60 + 24 * d, y: 60, vy: -40, s: 1, life: 1 });
    slide(r, z, "x", b.x, 500);
    slide(r, z, "y", r.base + 30, 900, inn).then(() => { z.gone = true; });
    r.to({ bl: 1, b: 0 });
    yield r.w8(700);
    // Well. Why not, actually?
    r.to({ oL: 0.8, oR: 0.8, gy: -7, gx: -4 * d });
    yield r.w8(900);
    glad(r, { bl: 0.5, gy: 0, gx: 0 });
    yield r.w8(600);
    r.to({ bl: 0 });
  },
};
CLIPS.crystal = function* (r) {
  const d = yield* stage(r, 200),
    b = put(r, r.m.x + 76 * d, r.base, [66, 4, 66, 110], drawBall, { col: "#9a8fff", lit: 0, clear: 0, view: null, high: 36, tone: "#9a8fff", far: 110 });
  b.move = (a) => {
    a.glow = 0.25 + 0.5 * a.lit;
    a.tone = a.col;
  };
  yield grows(r, b, 380);
  r.to({ gx: 6 * d, gy: 1, b: 7 * d });
  yield r.w8(500);
  // Both corners round it, and then the look.
  for (let i = 0; i < 6; i++) {
    r.to({ [d > 0 ? "rx" : "lx"]: (10 + (i % 2) * 8) * d, [d > 0 ? "ry" : "ly"]: i % 2 ? -22 : -8, ear: i % 2 ? 0.9 : 0.5, oL: 0.6, oR: 0.6 });
    slide(r, b, "lit", 0.3 + i * 0.14, 200);
    r.fx("twinkle", at(r, b, { x: 60 + b.x - r.m.x + rnd(-34, 34), y: rnd(34, 90), vy: -12, s: rnd(0.4, 0.8), life: 0.6 }));
    yield r.w8(260);
  }
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, ear: 0.4, oL: 1, oR: 1 });
  yield* ends(r, "crystal", d, b);
  slide(r, b, "clear", 0, 250);
  yield slide(r, b, "lit", 0, 300);
  b.leave(r);
  rest(r);
};
