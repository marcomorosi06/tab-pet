// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does as Socrates. It asks. Nobody says a word in any of this: a question is a thing here, made of blue enamel. It
// can be thrown, tripped over, leaned on and sold between two halves of a bun.

const ASK = "#5f8ddb";
const HOOK = [[-8.6, -27], [-9.6, -40.6], [10.6, -41.4], [10.2, -27.6], [10, -18.6], [0, -20], [0, -10.6]],
  NAIL = [[0, -41], [0, -37], [0, -33], [0, -29], [0, -23], [0, -17], [0, -11]];
// line: 1 when it has been answered. long: it has a stick instead of a dot.
function drawQuery(g, a) {
  const u = a.line,
    P = (i) => f1(mix(HOOK[i][0], NAIL[i][0], u)) + " " + f1(mix(HOOK[i][1], NAIL[i][1], u)),
    col = u ? tone(ASK, "#f5b93a", u) : a.col || ASK;
  if (a.glows) g.glow("", 0, -24, 50, "#ffe08a", 0.6 * a.glows);
  g.save();
  g.turn(Math.sin(a.age * 4.2 + a.n) * 3 * a.wob, 0, -8);
  g.limb(`M${P(0)}C${P(1)} ${P(2)} ${P(3)}C${P(4)} ${P(5)} ${P(6)}${a.long ? `L0 ${f1(-10.6 + 10.6 * a.long)}` : ""}`, 6.8);
  g.body(col, 2, 0.9, "", 1);
  g.path(`M${f1(mix(-5.6, -1.6, u))} ${f1(mix(-32, -38, u))}Q${f1(mix(-2.6, -1.6, u))} -37 ${f1(mix(1.6, -1.6, u))} ${f1(mix(-37.4, -32, u))}`, "", WH, 1.7, 0.75);
  g.restore();
  if (!a.nodot) knob(g, 0, -4, 4.1, 4.1, col, 1.4, 0.9);
}
const query = (r, x, y, more) => put(r, x, y, [22, 8, 22, 48], drawQuery, Object.assign({ n: rnd(0, 6), wob: 1, line: 0, long: 0, nodot: false, glows: 0, puffed: true }, more));
// The tip of its corner, on the screen.
function tipOf(r) {
  return r.tip || [r.m.x + 34, r.fl + r.m.y + 82];
}
// It goes up, and out of it comes the next one. to: [x, y] on the screen, where that flies. Returns it.
function* wonders(r, to, o = {}) {
  const s = to[0] > r.m.x ? 1 : -1;
  r.to({ ear: 1.35, ex: 3 * s, ey: -14, b: 5 * s, gx: 6 * s, gy: -1, oL: 1.25, oR: 1.25, c: 0.5, brow: 0 }, 1.3);
  r.kick({ ear: 7 });
  yield r.w8(o.wait === undefined ? 230 : o.wait);
  const [x, y] = tipOf(r),
    q = query(r, x, y - 4, { k: 0.08 });
  S.pat();
  slide(r, q, "k", o.k || 0.56, 240, spring2);
  slide(r, q, "rot", (o.spin === undefined ? 360 : o.spin) * s, o.ms || 420, lin).then(() => { q.rot = 0; });
  arc(r, q, to[0], to[1], o.high === undefined ? 34 : o.high, o.ms || 420).then(() => {
    q.sqV = -3;
    if (o.sticks) q.wob = 0.4;
  });
  return q;
}
// It gets there in small hops, like a bird. gap: how far from him.
function tags(r, q, who, gap) {
  q.at = 0;
  q.move = (a, dt) => {
    const to = who() + gap,
      far = to - a.x;
    if (a.at <= 0 && Math.abs(far) > 12) a.at = 1;
    if (a.at > 0) {
      a.at -= dt * 3.6;
      a.x += clamp(far, -1, 1) * Math.min(Math.abs(far), 190 * dt);
      if (a.at <= 0) a.sqV = -2.2;
    }
    a.y = r.base + 15 * Math.sin(clamp(a.at, 0, 1) * Math.PI);
  };
}
// Its beard is stroked. That is where the thoughts are.
function* strokes(r, n = 3) {
  for (let i = 0; i < n; i++) {
    r.to({ ey: i % 2 ? 53 : 66 }, 1);
    r.kick({ sy: 0.5 });
    yield r.w8(210);
  }
}

// ---- it walks and thinks ----

ENDS.ponder = {
  // Some questions are too heavy for one.
  *heavy(r, d, q) {
    r.to({ ex: 0, ey: 0, ear: 1, gx: 0, gy: -7, oL: 1.2, oR: 1.2 });
    for (const [k, h] of [[1.1, 0.98], [1.45, 0.92], [1.85, 0.84], [2.3, 0.74]]) {
      slide(r, q, "k", k, 330, spring2);
      r.to({ sy: h });
      r.kick({ sy: -1 });
      S.pat();
      if (k > 1.4) sweat(r, k > 2 ? 2 : 1);
      yield r.w8(520);
    }
    r.squeeze = true;
    yield* tremble(r, 8);
    q.move = null;
    slide(r, q, "rot", 8 * d, 200);
    yield slide(r, q, "y", r.fl + 6, 230, inn);
    S.crush();
    r.m.qv = 110;
    r.tw("qy", 0.3, 60);
    r.tw("qx", 1.35, 60);
    r.burst("dust", 8, (i) => ({ x: -10 + i * 20, y: 106, vx: (i - 3.5) * 40, vy: -30, s: 1.2, life: 0.7 }));
    q.sqV = -3;
    yield r.w8(900);
    // Its dot comes off, and that is something else entirely.
    q.nodot = true;
    q.long = 0.01;
    const dot = put(r, q.x, q.y + 9, [12, 12, 12, 12], (g) => knob(g, 0, 0, 9, 9, ASK, 2.4, 0.9), { g: 700, low: 9, bounce: 0.6, vx: 90 * d, vy: 260 });
    S.pat();
    slide(r, q, "k", 1.24, 420);
    slide(r, q, "rot", 0, 300);
    r.tw("qx", 1, 420, spring2);
    r.tw("qy", 1, 420, spring2);
    r.squeeze = false;
    r.to({ sy: 1, oL: 0.7, oR: 1.2, gx: 0, gy: 0, ear: 0.6 });
    yield arc(r, q, r.m.x + 44 * d, r.fl, 50, 420);
    slide(r, q, "long", 1, 260);
    yield r.w8(400);
    // What is left of it makes a good stick.
    startled(r, { gx: 7 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(520);
    glad(r, { gx: 4 * d });
    const right = d > 0;
    let beat = 0;
    q.k = 1.24;
    q.move = (a) => {
      const tap = Math.max(0, Math.sin(r.ph)) * r.v.ga;
      a.x = r.m.x + 45 * d + Math.sin(r.ph) * 7 * d * r.v.ga;
      a.y = r.fl + tap * 11;
      a.rot = Math.sin(r.ph) * 9 * d * r.v.ga;
      if (tap < 0.05 && beat > 0.3) S.pat();
      beat = tap;
    };
    r.to({ [right ? "ex" : "ax"]: 6 * d, [right ? "ey" : "ay"]: 14 });
    // Its dot comes along, like a dog.
    dot.g = 0;
    dot.vx = dot.vy = 0;
    let t0 = 0;
    dot.move = (a, dt) => {
      t0 += dt * 5.4;
      const far = r.m.x - 58 * d - a.x;
      a.x += clamp(far, -170 * dt, 170 * dt);
      a.y = r.base + 9 + Math.abs(Math.sin(t0)) * clamp(Math.abs(far) * 0.6, 0, 16);
      a.rot = a.x * 3;
    };
    for (const s of [1, 1]) {
      yield go(r, clamp(r.m.x + 78 * d * s, r.lo + 40, r.hi - 40), { v: 52, rate: 8, lean: 4 });
      r.fx("note", { x: 60 - 20 * d, y: 34, vx: -10 * d, vy: -24, sway: 5, s: 0.9, life: 1.2 });
      yield r.w8(260);
    }
    // It wants to go home.
    dot.move = null;
    yield arc(r, dot, q.x, r.base + 5, 46, 420);
    dot.gone = true;
    q.nodot = false;
    q.long = 0;
    q.move = null;
    q.sqV = 3;
    r.burst("twinkle", 4, () => off(r, q, rnd(-16, 16), rnd(8, 50), { vy: -14, s: rnd(0.6, 1), life: 0.6 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gx: 7 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(700);
    yield* nods(r, 2);
    yield r.w8(200);
  },
  // Every answer has little ones.
  *answers(r, d, q) {
    r.to({ gx: 0, gy: -7, oL: 1.5, oR: 1.5, ear: 1.3, ex: 0, ey: -4 }, 1.4);
    slide(r, q, "k", 1, 320, spring2);
    slide(r, q, "glows", 1, 300);
    q.wob = 0;
    yield slide(r, q, "line", 1, 420, spring2);
    r.burst("spark", 6, () => off(r, q, rnd(-22, 22), rnd(8, 50), { vx: rnd(-60, 60), vy: rnd(-70, 0), s: 1.1, life: 0.5 }));
    // It has it! It has it!
    glad(r, { ex: 8, ey: -14, ax: -8, ay: -12, gy: 0 });
    for (let i = 0; i < 3; i++) {
      r.jump(250);
      r.kick({ b: i % 2 ? 70 : -70 });
      yield r.w8(430);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.8, oR: 0.8, gy: -7 });
    yield r.w8(600);
    // Just a moment.
    for (let i = 0; i < 3; i++) {
      q.shake = 4;
      r.kick({ ear: 5 });
      yield r.w8(260);
    }
    S.crush();
    const kids = [0, 1, 2].map((i) => query(r, q.x, q.y + 10, { k: 0.1 }));
    r.burst("puff", 5, () => off(r, q, rnd(-14, 14), rnd(4, 44), { vx: rnd(-60, 60), vy: rnd(-40, 10), s: 1, grow: 0.5, life: 0.5 }));
    q.gone = true;
    startled(r, { gy: -6 });
    kids.forEach((k, i) => {
      slide(r, k, "k", 0.5, 260, spring2);
      arc(r, k, clamp(r.m.x + [-64, 58, 92][i], 20, r.U - 20), r.base, 60 + i * 12, 520 + i * 60).then(() => { k.sqV = -3; });
    });
    yield r.w8(900);
    for (const k of kids) {
      watch(r, k.x, k.y + 20, { oL: 1.3, oR: 1.3 });
      r.kick({ ear: 6 });
      yield r.w8(420);
    }
    // Three new ones! It could not be happier.
    glad(r, { gx: 0, gy: 0, bl: 0.6 });
    r.burst("heart", 2, (i) => ({ x: 44 + i * 30, y: 16, vy: -28, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(800);
    // It goes, and they come along.
    const s = roomAt(r, d) > 150 ? d : -d;
    kids.sort((a, b) => (b.x - a.x) * s);
    kids.forEach((k, i) => tags(r, k, () => r.m.x, -s * (50 + i * 27)));
    r.to({ bl: 0.3 });
    yield go(r, clamp(r.m.x + 190 * s, r.lo, r.hi), { v: 66, rate: 9 });
    yield r.w8(600);
    r.to({ gx: -7 * s, gy: 3, oL: 0, oR: 0, c: -1 });
    yield r.w8(700);
    for (const k of kids) {
      k.move = null;
      k.leave(r);
      r.fx("twinkle", off(r, k, 0, 20, { vy: -20, s: 1, life: 0.6 }));
      S.pat();
      yield r.w8(190);
    }
  },
  // The only thing that it knows.
  *empty(r, d, q) {
    slide(r, q, "k", 0.7, 300);
    r.to({ ex: 0, ey: 0, gx: 0, gy: 6, oL: 0.6, oR: 0.6, ear: 0.4 });
    yield r.w8(500);
    // Knocks at its own head. That sounds like a pot.
    for (let i = 0; i < 3; i++) {
      r.to({ ex: -20, ey: 6, ear: 1 }, 1.5);
      yield r.w8(130);
      r.kick({ sy: -2, b: -30 });
      S.pat();
      r.burst("dash", 2, (k) => ({ x: 48 + k * 22, y: 22, vx: (k ? 1 : -1) * 90, vy: -60, s: 0.7, life: 0.25 }));
      r.to({ ex: -8, ey: -10 }, 1.5);
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, oL: 1.3, oR: 0.8, gy: -5, t: 5 });
    yield r.w8(600);
    // It opens the lid, and has a look inside.
    q.move = null;
    slide(r, q, "x", r.m.x - 52, 500);
    slide(r, q, "y", r.fl + 74, 500);
    r.to({ t: 0, ear: 1.35, ex: 6, ey: -12, gy: -7, gx: 4, oL: 1.4, oR: 1.4, sy: 1.05 }, 0.7);
    yield r.w8(800);
    // Somebody lives there.
    const [x, y] = tipOf(r),
      m = enter(r, new Butterfly(x - 10, y - 16));
    m.col = ["#c9c2b4", "#a89f8e"];
    m.home = [x + 34 * d, y + 62];
    r.burst("dust", 3, () => ({ x: 84, y: 34, vx: rnd(-20, 30), vy: -20, s: 0.7, life: 0.6 }));
    for (let i = 0; i < 12; i++) {
      watch(r, m.x, m.y, { oL: 1.3, oR: 1.3 });
      m.home = [r.m.x + (30 + i * 9) * d, r.fl + 120 + i * 7];
      yield r.w8(150);
    }
    m.leave(r);
    r.to({ ear: 0.5, ex: 0, ey: 0, gx: 0, gy: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(700);
    // Nothing. As it has always said.
    glad(r, { sy: 1.02 });
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 10 });
    yield r.w8(500);
    yield* nods(r, 2);
    q.sqV = 2;
    yield r.w8(180);
    r.burst("bubble", 5, () => off(r, q, rnd(-12, 12), rnd(6, 34), { vx: rnd(-20, 20), vy: rnd(-40, -10), s: rnd(0.4, 0.8), life: 0.9 }));
    S.pat();
    q.gone = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(700);
  },
};
CLIPS.ponder = function* (r) {
  const d = yield* stage(r, 240),
    q = query(r, r.m.x, r.fl + 90, { k: 0.01 });
  q.move = (a, dt) => {
    a.x = nears(a.x, r.m.x + r.v.b * 0.9, 7, dt);
    a.y = nears(a.y, r.fl + r.m.y - r.y + 84 * r.v.sy + 10 + Math.sin(a.age * 2.2) * 2.6, 12, dt);
    a.rot = clamp((r.m.x - a.x) * 0.5, -18, 18);
  };
  r.to(PONDERS, 0.8);
  slide(r, q, "k", 0.34, 420, spring2);
  yield r.w8(600);
  // Up and down. The faster it walks, the slower it thinks.
  for (const s of [d, -d, d]) {
    yield go(r, clamp(r.m.x + 62 * s, r.lo, r.hi), { v: 37, rate: 6.4, lean: 5, gy: -7 });
    r.to({ gx: 4 * s });
    slide(r, q, "k", q.k + 0.17, 320, spring2);
    yield* strokes(r, 3);
  }
  yield* ends(r, "ponder", d, q);
  if (!q.gone) q.leave(r);
  rest(r);
};

// ---- the shadows on the wall ----

// What somebody can do with two corners and a fire. w: what moves in it.
const SHADES2 = {
  self: () => "M-27 0L-24 -62Q-24 -66 -20 -66H8L27 -46L28 0Z",
  rabbit: (w) => `M-20 0C-30 -16 -26 -34 -8 -37C${f1(-20 - w * 6)} -50 ${f1(-22 - w * 9)} -74 ${f1(-14 - w * 9)} -76C${f1(-5 - w * 6)} -76 -3 -56 -2 -40C${f1(1 + w * 4)} -56 ${f1(8 + w * 12)} -74 ${f1(17 + w * 12)} -71C${f1(22 + w * 9)} -66 12 -48 8 -36C24 -32 30 -20 22 -12Q16 -7 12 -8L16 0Z`,
  bird: (w) => `M-6 -30Q${f1(-26)} ${f1(-56 - w * 18)} -58 ${f1(-46 - w * 30)}Q-46 ${f1(-34 - w * 10)} -30 ${f1(-24 - w * 4)}Q-16 -16 -4 -16Q8 -14 18 -20L30 -26L20 -30Q16 -36 8 -33Q${f1(26)} ${f1(-52 - w * 18)} 50 ${f1(-48 - w * 28)}Q34 ${f1(-30 - w * 8)} 6 -26Z`,
  wolf: (w) => `M-34 0C-40 -30 -28 -52 -10 -56L-8 -80L6 -61L16 -78L20 -56L52 -44Q56 -40 52 -37L24 ${f1(-34 - w * 4)}L${f1(46 - w * 6)} ${f1(-28 + w * 14)}Q46 ${f1(-23 + w * 14)} ${f1(40 - w * 6)} ${f1(-23 + w * 12)}L14 ${f1(-20 + w * 6)}L10 0Z`,
};
const SLAB = "M-68 0L-65 -86Q-64 -106 -46 -112Q-20 -124 8 -118Q40 -122 57 -108Q68 -96 66 -78L69 0Z";
function drawSlab(g, a) {
  solid(g, SLAB, "#b3a898", 6, 1);
  g.save();
  g.clip(SLAB);
  g.path("M-68 -30L-40 -36L-34 -20L-60 -14M66 -60L44 -66L38 -52M-50 -112L-44 -96L-54 -84M30 -120L36 -104", "", "#8f8474", 1.4, 0.6);
  // The light of the fire on it is never quite still.
  const f = 0.86 + 0.09 * Math.sin(a.age * 8.1) + 0.05 * Math.sin(a.age * 13.7);
  g.glow("", 0, -46, 78 * f, "#ffc46a", 0.75 * a.bright * f);
  if (a.fig && a.bright > 0.05) {
    g.move(a.fx + Math.sin(a.age * 6.3) * 0.7, 0);
    g.size(a.fk * a.fw2 * a.side * (1 + 0.012 * Math.sin(a.age * 9)), a.fk);
    g.path(SHADES2[a.fig](a.wave), "#3b3452", "", 0, 0.82 * Math.min(1, a.bright));
    if (a.fig !== "self" && a.fig !== "bird") g.oval(a.fig === "wolf" ? 12 : 9, a.fig === "wolf" ? -52 : -25, 2.2, 2.6 * (a.blinking ? 0.2 : 1), "#ffd58a", "", 0, 0.95);
  }
  g.restore();
}
// Another figure: the hands turn, and there it is.
function* becomes2(r, w, fig, ms = 150) {
  yield slide(r, w, "fw2", 0.04, ms, inn);
  w.fig = fig;
  yield slide(r, w, "fw2", 1, ms + 40, spring2);
}
function drawShadowBunny(g, a) {
  const hop = bounces(a, 9);
  g.move(0, -hop);
  g.size(0.62, 0.62 * (1 - 0.1 * Math.abs(Math.sin(a.phase * 6.28)) * a.walk));
  g.path(SHADES2.rabbit(a.wave), "#3b3452", "#5a5278", 1.4, 0.92);
  g.oval(9, -25, 2.4, 2.8 * a.lid, "#ffd58a", "", 0, 1);
}
ENDS.cave = {
  // This one does not need the hands any more.
  *rabbit(r, d, w, fire, crowd) {
    r.to({ ear: 1.35, ex: 4, ey: -10, ax: -7, ay: -13, gx: 6 * d }, 1.2);
    yield* becomes2(r, w, "rabbit");
    for (let i = 0; i < 4; i++) {
      r.kick({ ear: i % 2 ? -9 : 9, ax: i % 2 ? 60 : -60 });
      slide(r, w, "wave", i % 2 ? 0 : 1, 170);
      yield r.w8(230);
    }
    for (const m of crowd) m.joy = true;
    yield r.w8(400);
    // It takes a bow. The rabbit does not.
    r.to({ ear: 0.7, ex: 0, ey: 0, ax: 0, ay: 0, sy: 0.84, b: 9 * d, oL: 0, oR: 0, gy: 4 });
    yield r.w8(700);
    r.to({ sy: 1, b: 0, oL: 1, oR: 1, gy: 0 });
    yield r.w8(350);
    slide(r, w, "wave", 1, 90).then(() => slide(r, w, "wave", 0, 160));
    startled(r, { gx: 7 * d });
    yield r.w8(700);
    w.blinking = true;
    yield r.w8(120);
    w.blinking = false;
    yield r.w8(500);
    // It has a look round, and goes.
    w.side = d;
    for (let i = 0; i < 2; i++) {
      slide(r, w, "wave", 1, 120).then(() => slide(r, w, "wave", 0, 160));
      yield slide(r, w, "fx", w.fx - 22 * d, 260);
      yield r.w8(160);
    }
    const b = beast(r, w.x + w.fx - 18 * d, r.base, [30, 8, 30, 56], drawShadowBunny, { d: -d, wave: 0, k: 1, stride: 34, flees: 210 });
    w.fig = "";
    b.over = { a: b.x + 6 * d, b: b.x - 90 * d, up: 16 };
    S.pat();
    yield slide(r, b, "x", r.m.x + 52 * d, 900);
    b.over = null;
    for (const m of crowd) {
      m.joy = false;
      m.d = -d;
    }
    for (let i = 0; i < 4; i++) {
      slide(r, b, "wave", i % 2, 90);
      yield r.w8(130);
    }
    // They look at each other. Then it hops over it, and is gone.
    r.to({ gx: 5 * d, gy: 4, b: 5 * d, oL: 1.5, oR: 1.5 });
    yield r.w8(600);
    b.over = { a: r.m.x + 50 * d, b: r.m.x - 60 * d, up: 118 };
    const goes = slide(r, b, "x", r.m.x - 74 * d, 620, lin);
    r.to({ gx: 0, gy: -7, b: 0 });
    yield r.w8(320);
    r.to({ gx: -7 * d, gy: 2 });
    yield goes;
    b.over = null;
    b.goesOff(-d, 240);
    yield r.w8(900);
    // All that is left on the wall is nothing. It asks itself something.
    const q = yield* wonders(r, [r.m.x + 58 * d, r.base], { k: 0.6 });
    yield r.w8(1100);
    q.leave(r);
  },
  // Good. Perhaps a little too good.
  *wolf(r, d, w, fire, crowd) {
    r.to({ ear: 0.9, ex: 22 * (d > 0 ? 1 : 0.4), ey: 14, ax: -8, ay: 6, brow: 0.9, gx: 6 * d, oL: 0.8, oR: 0.8 }, 1.2);
    w.side = -d;
    yield* becomes2(r, w, "wolf");
    for (let i = 0; i < 2; i++) {
      r.kick({ ey: -90 });
      yield slide(r, w, "wave", 1, 200);
      yield slide(r, w, "wave", 0, 160);
    }
    for (const m of crowd) {
      startles(m);
      m.d = -d;
      m.goesOff(-d, 360);
    }
    r.fx("bang", off(r, crowd[0], 0, 44, { vy: -20, s: 1, life: 0.6 }));
    yield r.w8(700);
    // That was a success. It takes its corners down.
    glad(r, { ex: 0, ey: 0, ax: 0, ay: 0, brow: 0, gx: 0 });
    yield* nods(r, 1);
    yield r.w8(350);
    yield slide(r, w, "fk", 1.16, 420);
    yield slide(r, w, "wave", 1, 420);
    yield r.w8(200);
    r.to({ gx: 7 * d, oL: 1.1, oR: 0.8 }, 0.6);
    yield r.w8(420);
    startled(r, { gx: 7 * d, sy: 0.9 });
    r.squeeze = false;
    yield slide(r, w, "wave", 0, 160);
    slide(r, w, "fk", 1.34, 300);
    yield slide(r, w, "wave", 1, 200);
    for (let i = 0; i < 2; i++) {
      r.kick({ b: -80 * d });
      yield r.w8(80);
    }
    r.to({ gx: 7 * d });
    yield* backsOff(r, d, 27);
    // There is a fire behind it. It had forgotten that.
    S.pat();
    r.kick({ sy: 5, b: 120 * d });
    r.jump(230);
    r.tw("x", clamp(r.m.x + 24 * d, r.lo, r.hi), 330);
    r.burst("puff", 3, (i) => ({ x: 60 - 26 * d, y: 100 - i * 8, vx: -30 * d, vy: -30 - i * 10, s: 0.7, grow: 0.5, life: 0.7, col: "#8f8aa8" }));
    yield r.w8(560);
    // And who has done it? He has been sitting behind it all the time.
    const p = pup(r, w.x + 34 * d, r.base, { d: -d, back: true, flees: 260 });
    r.actors = [p].concat(r.actors.filter((a) => a !== p));
    slide(r, w, "wave", 0, 200);
    yield slide(r, p, "x", w.x - 74 * d, 900);
    w.fig = "";
    p.back = false;
    p.glad = 1;
    p.joy = true;
    p.sees = [r.m.x, r.fl + 40];
    yield r.w8(300);
    r.to({ oL: 0.6, oR: 0.6, sy: 0.96, gx: 6 * d, brow: 0 });
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1, life: 0.9 });
    yield r.w8(700);
    yield go(r, p.x - 66 * d, { v: 70, rate: 10 });
    glad(r, { gx: 5 * d, bl: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 24 : 14) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 16 : 6, b: (i % 2 ? 9 : 5) * d });
      yield r.w8(240);
    }
    r.fx("heart", off(r, p, 0, 70, { vy: -26, sway: 5, s: 0.9, life: 1.2 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(800);
    p.joy = false;
    p.glad = 0;
    p.leave(r);
  },
  // Somebody turns round for the first time.
  *sun(r, d, w, fire, crowd) {
    const [one, two] = crowd;
    r.to({ ear: 1.3, ex: 6, ey: -8, ax: -9, ay: -11, gx: 6 * d }, 1.2);
    yield* becomes2(r, w, "bird");
    for (let i = 0; i < 6; i++) {
      slide(r, w, "wave", i % 2 ? 0 : 1, 200);
      r.kick({ ex: i % 2 ? -40 : 40, ax: i % 2 ? 40 : -40 });
      yield r.w8(220);
    }
    // There is something that they ought to know.
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.9, oR: 0.9 });
    yield* becomes2(r, w, "self");
    yield go(r, one.x - 46 * d, { v: 60, rate: 9 });
    r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: 24, b: 8 * d, gx: 6 * d, gy: 4 });
    yield r.w8(260);
    r.fx("bang", off(r, one, 0, 42, { vy: -18, s: 0.8, life: 0.5 }));
    one.d = -d;
    yield r.w8(350);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    // So bright!
    one.glares = 1;
    one.lid = 0;
    slide(r, one, "rot", -8 * d, 200);
    yield r.w8(500);
    // It knows what helps against that.
    r.jump(130);
    const [tx, ty] = tipOf(r),
      s = put(r, tx, ty, [20, 14, 20, 14], (g) => {
        g.path("M-12 -4H12M-9 -4Q-10 5 -4 5Q0 5 -1 -4M9 -4Q10 5 4 5Q0 5 1 -4", INK, INK, 2, 1);
        g.path("M-7 -2L-5 2M4 -2L6 2", "", WH, 1.2, 0.8);
      }, { k: 0.1 });
    slide(r, s, "k", 0.72, 200, spring2);
    yield arc(r, s, one.x - 12 * d, r.base + 24, 40, 480);
    s.move = (a) => {
      a.x = one.x + 10 * one.d;
      a.y = one.y + 23 + bounces(one, 2);
      a.d = one.d;
      a.rot = one.rot;
    };
    slide(r, one, "rot", 0, 200);
    S.pat();
    one.joy = true;
    yield r.w8(700);
    // It goes back, and tells the other one everything.
    one.d = d;
    for (let i = 0; i < 4; i++) {
      r.fx("glyph", off(r, one, 8 * d, 40, { vx: 14 * d, vy: -24, s: 1, life: 0.9, n: i, col: "#ffd58a" }));
      slide(r, one, "ky", 1.09, 90).then(() => slide(r, one, "ky", 1, 90));
      yield r.w8(230);
    }
    two.d = -d;
    yield r.w8(700);
    // That one has a good look at it, and turns back to the wall. It is just getting exciting.
    two.d = d;
    r.fx("steam", off(r, two, 6 * d, 30, { vx: 16 * d, vy: -10, s: 0.6, life: 0.7 }));
    yield* becomes2(r, w, "rabbit", 200);
    slide(r, w, "wave", 1, 300).then(() => slide(r, w, "wave", 0, 300));
    yield r.w8(700);
    bored(r, { gx: 4 * d });
    yield r.w8(700);
    one.d = -d;
    yield r.w8(250);
    glad(r, { gx: 4 * d });
    // One is better than none.
    r.fx("heart", { x: 60 + 16 * d, y: 24, vy: -26, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(1000);
    s.move = (a) => {
      a.x = one.x + 10 * one.d;
      a.y = one.y + 23 + bounces(one, 2);
      a.d = one.d;
      a.gone = one.gone;
    };
    one.leave(r);
    yield r.w8(400);
  },
};
// Jumps up on the spot, and the hair with it.
function startles(m) {
  m.sqV = 4;
  m.lid = 1;
}
// Away from it, step by step, without taking its eyes off it.
function* backsOff(r, d, far) {
  const x = clamp(r.m.x - far * d, r.lo, r.hi);
  r.dir = d;
  r.rate = -11;
  r.to({ ga: 0.8, b: -3 * d, gx: 7 * d });
  yield r.tw("x", x, Math.abs(r.m.x - x) * 11 + 60, lin);
  r.to({ ga: 0, b: 0 });
  r.rate = 9;
}
CLIPS.cave = function* (r) {
  const d = yield* stage(r, 260),
    w = put(r, clamp(r.m.x + 176 * d, 70, r.U - 70), r.base, [72, 6, 72, 130], drawSlab, { back: true, bright: 0, fig: "", fx: 0, fk: 1, fw2: 1, side: -d, wave: 0 });
  yield grows(r, w, 420);
  const x = clamp(r.m.x - 62 * d, 30, r.U - 30),
    fire = put(r, x, r.base, [40, 4, 40, 110], drawFire, { k: 0.72, high2: 0.05, high: 26, far: 170, tone: "#ff9a4a", back: true, move: (a) => { a.glow = a.high2 * (0.6 + 0.08 * Math.sin(a.age * 9)); } });
  r.to({ gx: -7 * d, gy: 4, oL: 0.9, oR: 0.9 });
  yield r.w8(200);
  S.pat();
  slide(r, fire, "high2", 0.8, 700);
  yield slide(r, w, "bright", 1, 700);
  // The audience comes, and sits down in front.
  const crowd = [0, 1].map((i) => mouse(r, d > 0 ? r.U + 40 + i * 36 : -40 - i * 36, r.base, { d: -d, flees: 300, sees: [w.x, r.base + 50] }));
  crowd.forEach((m, i) => {
    const to = w.x - (76 + i * 34) * d;
    slide(r, m, "x", to, clamp(Math.abs(m.x - to) * 4.4, 700, 2100), glide).then(() => { m.d = d; });
  });
  w.fig = "self";
  w.fw2 = 0.04;
  slide(r, w, "fw2", 1, 300, spring2);
  r.to({ gx: 6 * d, gy: 0, oL: 1, oR: 1 });
  yield* until(r, () => crowd.every((m) => m.d === d), 2600);
  yield r.w8(300);
  // Its corners are warmed up.
  for (let i = 0; i < 2; i++) {
    r.to({ ear: i ? 0.8 : 1.3, ax: i ? 0 : -6, ay: i ? 0 : -10 });
    yield r.w8(200);
  }
  yield* ends(r, "cave", d, w, fire, crowd);
  slide(r, fire, "high2", 0.02, 500);
  yield slide(r, w, "bright", 0, 420);
  for (const m of crowd) if (!m.gone && !m.leaving) m.leave(r);
  fire.leave(r);
  w.leave(r);
  rest(r);
};

// ---- with a light, in the middle of the day ----

function drawLantern(g, a) {
  g.turn(a.swings || 0, 0, -30);
  g.path("M0 -30Q-1 -34 3 -34M0 -30L-8 -20M0 -30L8 -20", "", "#7a5a2c", 1.8, 1);
  if (a.burns) g.glow("", 0, -9, 60, "#ffd27a", 0.5 * a.burns);
  solid(g, "M-9 -20H9L6 -24H-6Z", "#b98a3c", 1.2, 0.8);
  g.path("M-8 -19H8L9.4 0H-9.4Z", "#fff0c4", "", 0, 0.42);
  if (a.burns > 0.03) flame(g, a.age + a.n, 0, -3.4, 3.2 * a.burns, 12 * a.burns, clamp((a.swings || 0) * -0.05, -1, 1));
  g.path("M-8 -19L-9.4 0M8 -19L9.4 0M0 -20V-0.6", "", "#8f6526", 1.5, 1);
  solid(g, "M-11 0.6H11V-3H-11Z", "#b98a3c", 1.2, 0.8);
}
// It hangs from its corner, and swings with every step.
function carriesLight(r, d) {
  const l = put(r, r.m.x + 40 * d, r.fl + 40, [16, 6, 16, 38], drawLantern, { k: 0.01, burns: 0, n: rnd(0, 5), swings: 0, tone: "#ffd27a", far: 190, high: 9 });
  let was = r.m.x;
  l.move = (a, dt) => {
    const right = r.v.ex >= 0 && r.v.ear > 0.2,
      [x, y] = a.held2 ? a.held2 : tipOf(r);
    a.x = x + (right ? 4 : -4);
    a.y = y - 31 * a.k;
    springs(a, "swings", clamp((was - r.m.x) / Math.max(dt, 0.008) * 0.12, -26, 26), 60, 5, dt);
    was = r.m.x;
    a.glow = a.burns * (0.5 + 0.05 * Math.sin(a.age * 11));
  };
  l.leaves = () => {
    l.move = null;
    l.glow = 0;
  };
  return l;
}
const BAND2 = "M-31 -56H-25V-50H-29V-46H-19V-56H-13V-50H-17V-46H-7V-56H-1V-50H-5V-46H5V-56H11V-50H7V-46H17V-56H23V-50H19V-46H29V-56H33";
// A jar as they have them in every cellar. up: how far somebody lifts its lid from inside. legs: how much of them one sees.
function drawJar(g, a) {
  const k = a.legs,
    bob = k * (9 + Math.abs(Math.sin(a.phase * 6.28)) * 4 * a.walk);
  if (k > 0.02)
    for (const i of [1, 0]) {
      const [x, y] = footAt(a.phase + i * 0.5, 26 * a.walk, 9 * a.walk),
        hx = i ? 7 : -7;
      g.limb(`M${hx} ${f1(-bob - 2)}Q${f1(hx + x * 0.5 + 6)} ${f1(-bob * 0.5 - y * 0.5)} ${f1(hx + x)} ${f1(-4 - y)}`, 3.6);
      g.body(i ? "#dcd4c4" : BONE, 0, 0.8, "", 1);
      g.save();
      g.move(hx + x, -y);
      solid(g, "M-5.4 -1.4L-5 -7Q-2.6 -8.6 -0.4 -6.6Q2.6 -4 6.6 -3.8Q9.8 -3.4 9.4 -1.2Z", i ? "#c2485a" : "#d8596b", 1.4, 0.8);
      solid(g, "M-5.8 -2Q-6.4 0.4 -4.6 0.4H8.6Q10.4 0.2 9.8 -2Z", "#f6f7fc", 0.6, 0.7);
      g.restore();
    }
  g.move(0, -bob);
  g.turn(a.lean * 0.5 + Math.sin(a.phase * 6.28) * 3 * a.walk * k, 0, 0);
  // Whoever is in there.
  if (a.up > 0.02) {
    g.save();
    g.clip(`M-30 -78H30V${f1(-80 - 37 * a.up)}H-30Z`);
    g.path("M-17 -76H17V-120H-17Z", "#2b2740", "", 0, 1);
    g.move(-2, -62 - 35 * a.up);
    g.size(0.92, 0.92);
    drawSkull(g, a.who);
    g.restore();
  }
  solid(g, "M-15 -80C-18 -72 -34 -66 -34 -46C-34 -24 -20 -14 -15 0Q0 5 15 0C20 -14 34 -24 34 -46C34 -66 18 -72 15 -80Z", "#c8734a", 6, 1);
  g.save();
  g.clip("M-15 -80C-18 -72 -34 -66 -34 -46C-34 -24 -20 -14 -15 0Q0 5 15 0C20 -14 34 -24 34 -46C34 -66 18 -72 15 -80Z");
  g.path("M-40 -60H40V-42H-40Z", "#4a2f35", "", 0, 0.92);
  g.path(BAND2, "", "#e0a066", 2, 1);
  g.path("M-40 -37H40M-40 -16H40", "", "#4a2f35", 2.6, 0.9);
  g.path("M-26 -34L-20 -19M-14 -34L-11 -19M0 -34V-19M14 -34L11 -19M26 -34L20 -19", "", "#4a2f35", 2, 0.75);
  g.restore();
  for (const s of [-1, 1]) g.path(`M${14 * s} -76Q${29 * s} -82 ${29 * s} -66`, "", "#8f4a2e", 5.6, 1);
  for (const s of [-1, 1]) g.path(`M${14 * s} -76Q${29 * s} -82 ${29 * s} -66`, "", "#c8734a", 3.4, 1);
  solid(g, "M-19 -78H19Q21 -81 19 -84H-19Q-21 -81 -19 -78Z", "#d98a5c", 1.6, 0.9);
  // Its lid, on whatever comes up from below.
  g.save();
  g.move(0, -84 - 35 * a.up);
  g.turn(a.tilts || 0, a.up > 0.5 ? 0 : -16, 0);
  solid(g, "M-18 0Q-16 -7 0 -8Q16 -7 18 0Q0 3 -18 0Z", "#c8734a", 2, 0.9);
  knob(g, 0, -10, 4, 3.6, "#d98a5c", 1.2, 0.8);
  g.restore();
}
ENDS.lantern = {
  // It has found one. It is on the other side of the glass.
  *you(r, d, l) {
    yield* looksAround(r, 330);
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 1.2, b: 0 });
    yield r.w8(500);
    // Nearer. Nearer still.
    r.m.qv = 110;
    for (const k of [1.22, 1.5]) {
      r.to({ sy: 0.94, gy: -2 });
      yield r.w8(110);
      r.kick({ sy: 2.4 });
      r.tw("qx", k, 260, out);
      r.tw("qy", k, 260, out);
      r.to({ sy: 1 });
      yield r.w8(420);
    }
    r.to({ ex: 14 * d, ey: -6, ear: 1.3, oL: 1.35, oR: 1.35 }, 0.8);
    slide(r, l, "burns", 1.25, 300);
    for (const [x, y] of [[-6, -2], [6, -3], [0, 1]]) {
      r.to({ gx: x, gy: y });
      yield r.w8(520);
    }
    r.blink();
    yield r.w8(500);
    // It is you.
    startled(r, { gx: 0, gy: 0, ex: 14 * d, ey: -10 });
    yield r.w8(500);
    glad(r, { bl: 0.8, ex: 14 * d, ey: -8 });
    r.burst("heart", 3, (i) => ({ x: 30 + i * 30, y: -10 - (i % 2) * 10, vy: -30, sway: 6, s: 1.3, life: 1.5 }));
    yield r.w8(1100);
    // It does not need the light any more.
    r.to({ oL: 0.7, oR: 0.7, c: 0.5, sy: 1.08 });
    yield r.w8(200);
    r.to({ sy: 0.94 });
    r.fx("puff", { x: 92, y: 40, vx: 20, vy: -14, s: 0.7, grow: 0.5, life: 0.5 });
    yield slide(r, l, "burns", 0, 140);
    r.fx("steam", at(r, l, { vy: -26, s: 0.8, life: 1 }));
    glad(r, { bl: 0.6 });
    r.tw("qx", 1, 420, ease);
    yield r.tw("qy", 1, 420, ease);
    yield r.w8(500);
    r.to({ bl: 0 });
  },
  // Somebody has gone to a great deal of trouble not to be found.
  *jar(r, d, l) {
    const j = beast(r, clamp(r.m.x + 150 * d, 50, r.U - 50), r.base, [40, 6, 40, 130], drawJar, { d: -d, legs: 0, up: 0, tilts: 0, stride: 32, flees: 330, sits: 99, legs2: 1, who: new Bones(0, 0, { d: 1 }) });
    j.who.q.lid = 0.45;
    yield grows(r, j, 360);
    startled(r, { gx: 7 * d });
    yield r.w8(400);
    yield go(r, j.x - 74 * d, { v: 60, rate: 9 });
    r.to({ [d > 0 ? "ex" : "ax"]: 12 * d, gx: 6 * d, b: 5 * d });
    yield r.w8(300);
    for (let i = 0; i < 3; i++) {
      r.to({ b: 13 * d }, 1.6);
      yield r.w8(100);
      j.shake = 2.4;
      S.pat();
      r.to({ b: 5 * d });
      yield r.w8(170);
    }
    yield r.w8(400);
    // Two eyes. They have not slept well.
    r.to({ b: 0, gy: -4 });
    slide(r, j, "tilts", 9, 420);
    yield slide(r, j, "up", 1, 460, out);
    j.who.sees = null;
    const looks = (a, x, y) => {
      a.who.hx = x;
      a.who.hy = y;
    };
    looks(j, 2.4, 1);
    yield r.w8(900);
    j.who.q.lid = 0.12;
    yield r.w8(200);
    j.who.q.lid = 0.45;
    yield r.w8(500);
    slide(r, j, "tilts", 0, 160);
    yield slide(r, j, "up", 0, 180, inn);
    S.pat();
    yield r.w8(500);
    // But it does have a question.
    const q = yield* wonders(r, [j.x, j.y + 78], { k: 0.5, high: 60, ms: 560 });
    slide(r, j, "tilts", -40, 200);
    yield r.w8(480);
    q.gone = true;
    slide(r, j, "tilts", 0, 120);
    r.to({ ear: 0.8, ex: 0, ey: 0, ax: 0, ay: 0, b: 6 * d, gx: 6 * d });
    for (let i = 0; i < 7; i++) {
      j.shake = 5;
      if (i % 2) S.pat();
      yield r.w8(110);
    }
    yield r.w8(300);
    // A hand comes out, and it knows exactly what it wants.
    const h = put(r, j.x, j.y + 82, [70, 30, 70, 60], (g, a) => {
      const s = -d * a.reach;
      tube(g, `M0 0Q${f1(10 * -d)} -26 ${f1(26 * s)} -24L${f1(56 * s)} ${f1(-6 - a.dip)}`, 3.2, BONE, 0.85);
      knob(g, 26 * s, -24, 2.6, 2.6, BONE, 0, 0.8);
      g.save();
      g.move(56 * s, -6 - a.dip);
      g.limb(`M0 0L${f1(-9 * d)} ${f1(-2.4 - 2.4 * a.gap)}M0 0L${f1(-9 * d)} ${f1(1.4 + 2.4 * a.gap)}M0 0L${f1(-5 * d)} 6`, 2.3);
      g.lump(0, 0, 3, 3);
      g.body(BONE, 0, 0.8, "", 1);
      g.restore();
    }, { reach: 0.05, gap: 1, dip: 0 });
    slide(r, j, "tilts", 30, 200);
    slide(r, h, "reach", 1, 420, out);
    r.to({ gx: 4 * d, gy: 1, oL: 1.4, oR: 1.4, b: 0 });
    yield r.w8(250);
    l.held2 = [j.x - 68 * d, j.y + 112];
    yield r.w8(350);
    yield slide(r, h, "gap", 0, 90);
    S.pat();
    l.burns = 0;
    r.fx("steam", at(r, l, { vy: -26, s: 0.9, life: 1 }));
    yield r.w8(260);
    yield slide(r, h, "reach", 0.05, 260, inn);
    h.gone = true;
    l.held2 = null;
    slide(r, j, "tilts", 0, 140);
    r.to({ oL: 0.7, oR: 0.7, gx: 5 * d });
    yield r.w8(800);
    // The jar has thought about it, and prefers to live somewhere else.
    slide(r, j, "legs", 1, 200, spring2);
    startled(r, { gx: 7 * d });
    yield r.w8(300);
    j.d = d;
    yield r.w8(200);
    j.goesOff(d, 330);
    yield r.w8(500);
    r.hurry = true;
    r.to({ [d > 0 ? "ex" : "ax"]: 12 * d });
    yield* dash(r, r.m.x + 120 * d, 210);
    const far = yield* wonders(r, [clamp(r.m.x + 190 * d, 20, r.U - 20), r.base], { k: 0.56, high: 60, ms: 620 });
    yield r.w8(1000);
    bored(r, { ex: 0, ey: 0, b: 0 });
    yield r.w8(500);
    far.leave(r);
  },
  // So much light, and so many who have been looking for it.
  *moths(r, d, l) {
    const all = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1,
        m = enter(r, new Butterfly(clamp(r.m.x + (170 + i * 20) * s, 10, r.U - 10), r.fl + 150 + (i % 3) * 30));
      m.col = [["#cfc6b2", "#a99f88"], ["#b9b3a6", "#8d8674"], ["#ddd2b8", "#b5a988"]][i % 3];
      m.home = [l.x, l.y + 20];
      m.slow = 0.8;
      all.push(m);
      if (i < 3) {
        watch(r, m.x, m.y, { oL: 1.3, oR: 1.3 });
        yield r.w8(520);
      }
    }
    const round2 = () => all.forEach((m, i) => { m.home = [l.x + Math.sin(r.time * 3 + i * 1.05) * 20, l.y + 18 + Math.cos(r.time * 2.6 + i * 1.7) * 15]; });
    for (let i = 0; i < 9; i++) {
      round2();
      r.to({ gx: 6 * d, gy: -3 });
      yield r.w8(110);
    }
    // They have taken it by its handle.
    startled(r, { gy: -6, gx: 4 * d });
    r.ground(null);
    const x0 = r.m.x,
      x1 = clamp(x0 + 210 * d, r.lo, r.hi),
      high = Math.min(96, Math.max(20, r.Hh - r.fl - 230));
    r.to({ ear: 1.3, ex: 0, ey: -10, lx: 0, rx: 0 });
    S.glide();
    yield r.fn("path", 2600, (p) => {
      round2();
      const e = Math.sin(Math.min(1, p * 2.4) * 1.57);
      r.m.x = mix(x0, x1, ease(p));
      r.m.y = high * e * (p > 0.8 ? 1 - ((p - 0.8) / 0.2) ** 2 : 1) + Math.sin(p * 21) * 3 * e;
      r.g.b = Math.sin(p * 13) * 9;
      r.g.lx = Math.sin(p * 30) * 9;
      r.g.rx = -Math.sin(p * 30) * 9;
      if (p > 0.24 && r.g.c !== -1) glad(r, { bl: 0.5 });
    }, lin);
    r.m.y = 0;
    r.to({ b: 0, lx: 0, rx: 0, ex: 0, ey: 0, sy: 0.9 });
    r.kick({ sy: -3 });
    S.pat();
    dust(r, 3);
    yield r.w8(300);
    r.to({ sy: 1, oL: 1.1, oR: 1.1, c: 0.5 });
    // They are friends now.
    all.slice(0, 2).forEach((m, i) => { m.on = [i ? 20 : -14, 80]; });
    for (const m of all.slice(2)) m.leave(r, "bye");
    yield r.w8(900);
    glad(r, { gy: -6, bl: 0.5 });
    yield r.w8(1100);
    for (const m of all) m.leave(r, "bye");
    r.to({ bl: 0 });
  },
};
CLIPS.lantern = function* (r) {
  const d = yield* stage(r, 260),
    l = carriesLight(r, d);
  r.to({ ear: 1.2, ex: 8 * (d > 0 ? 1 : -0.4), ey: -4, oL: 0.8, oR: 0.8 });
  yield slide(r, l, "k", 1, 260, spring2);
  yield slide(r, l, "burns", 1, 420);
  // Here? No. There? Nobody.
  yield r.w8(300);
  for (const [s, gy, ey] of [[1, 5, 16], [-1, -4, -14], [1, 0, -4]]) {
    yield go(r, clamp(r.m.x + 46 * s * d, r.lo, r.hi), { v: 40, rate: 7, lean: 5, gx: 6 * s * d, gy });
    r.to({ ex: 9 * s, ey, gx: 7 * s * d, gy, oL: 0.7, oR: 1.15, b: 6 * s * d }, 0.8);
    yield r.w8(700);
    r.blink();
    yield r.w8(200);
  }
  r.to({ b: 0, ex: 6, ey: -6, gy: 0 });
  yield* ends(r, "lantern", d, l);
  l.leaves();
  l.leave(r);
  rest(r);
};

// ---- marble ----

const MARBLE = "#e3e4ea",
  VEINS = "#b9bcca";
const FIGURES = {
  // It has caught itself rather well.
  self(g, a) {
    solid(g, "M-29 0L-26.6 -68Q-26.6 -76 -18 -76H7L33 -50L35.6 0Z", MARBLE, 7, 1);
    solid(g, "M7 -76L11 -56Q18 -52 33 -50Z", "#f4f5f8", 2, 0.8);
    g.path("M-29 -4Q-22 -30 -26 -48M-22 0Q-14 -16 -20 -40", "", VEINS, 1.6, 0.8);
    // Its beard has taken the longest.
    solid(g, "M-18 -23Q3 -17 24 -23C29 -19 27 -14 23 -12C25 -6 19 -2 15 -4C12 1 6 2 3 -1C0 2 -6 1 -9 -4C-13 -2 -19 -6 -17 -12C-21 -14 -23 -19 -18 -23Z", "#d3d6e0", 2.4, 0.9);
    g.path("M-14 -17Q-17 -13 -12 -11M-6 -14Q-10 -9 -5 -7M2 -12Q-1 -7 3 -4M11 -14Q15 -9 10 -7M19 -17Q22 -13 17 -11", "", "#a3a8bd", 1.8, 1);
    solid(g, "M3 -23C-1 -27 -8 -27 -12 -22C-15 -19 -19 -19 -21 -21C-20 -14 -11 -12 -5 -15C-2 -16 1 -17 3 -18C5 -17 8 -16 11 -15C17 -12 26 -14 27 -21C25 -19 21 -19 18 -22C14 -27 7 -27 3 -23Z", "#eff0f5", 1.4, 0.9);
    for (const x of [-11, 17]) {
      if (a.wakes > 0.05) {
        g.oval(x + (a.lx || 0), -34, 5.2, 8.2 * a.wakes, "#6b7086", "", 0, 1);
        g.oval(x + 1.6 + (a.lx || 0), -37, 1.5, 1.5 * a.wakes, WH, "", 0, 1);
      } else {
        g.oval(x, -34, 5.4, 8, "#cdd0dc", "", 0, 1);
        g.path(`M${x - 5} -36Q${x} -45 ${x + 5} -36`, "", "#a3a8bd", 1.4, 1);
      }
    }
  },
  // Somebody has asked for a little more here, and a little less there.
  idol(g) {
    for (const s of [-1, 1]) {
      tube(g, `M${17 * s} -56Q${40 * s} -62 ${37 * s} -78`, 13, MARBLE, 0.9, 1.4);
      tube(g, `M${37 * s} -78Q${38 * s} -92 ${24 * s} -94`, 10, MARBLE, 0.9, 1.4);
      knob(g, 23 * s, -95, 6, 5.6, MARBLE, 1.4, 0.9);
    }
    solid(g, "M-26 -62Q0 -72 26 -62Q28 -40 14 -26L16 0H-16L-14 -26Q-28 -40 -26 -62Z", MARBLE, 5, 1);
    g.path("M-20 -54Q-10 -44 0 -52Q10 -44 20 -54M0 -52V-28M-9 -40H9M-8 -33H8", "", VEINS, 1.8, 1);
    solid(g, "M-17 -26Q0 -20 17 -26L15 -10Q0 -4 -15 -10Z", "#f0f1f5", 1.6, 0.9);
    g.save();
    g.move(0, -78);
    solid(g, "M-11 0C-13 -10 -6 -15 1 -15C9 -15 13 -9 12 -1Q12 2 10 4V9H2V6Q-9 7 -11 0Z", MARBLE, 2.6, 0.9);
    g.oval(1.6, -1.6, 3.4, 4, "#aeb2c4", "", 0, 1);
    g.oval(8.8, -1.6, 2.2, 3.6, "#aeb2c4", "", 0, 1);
    solid(g, "M-12.4 -3C-14 -13 -7 -19 1 -19C10 -19 15 -13 13.4 -5Q1 -9 -12.4 -3Z", "#f0f1f5", 1.6, 0.9);
    g.restore();
  },
};
// cut: how much of the figure has come out of the block yet, from the top.
function drawMarble(g, a) {
  solid(g, "M-40 0H40V-7H-40Z", "#c9ccd6", 1.6, 0.9);
  solid(g, "M-35 -7H35V-13H-35Z", "#d8dae2", 1.4, 0.9);
  g.move(0, -13);
  g.size(a.rest2, a.rest2);
  const y = mix(-112, 4, a.cut),
    zig = Array.from({ length: 11 }, (_, i) => `L${f1(-50 + i * 10)} ${f1(y + (i % 2 ? 3 : -3) + Math.sin(i * 2.1) * 2)}`).join("");
  if (a.cut > 0.01) {
    g.save();
    g.clip(`M-60 -130V${f1(y)}${zig}L60 ${f1(y)}V-130Z`);
    FIGURES[a.fig](g, a);
    g.restore();
  }
  if (a.cut < 0.99) {
    g.save();
    g.clip(`M-60 20V${f1(y)}${zig}L60 ${f1(y)}V20Z`);
    solid(g, "M-34 0L-38 -40L-33 -92L-24 -102L14 -105L33 -98L38 -60L35 0Z", MARBLE, 7, 1);
    g.path("M-38 -40L-20 -48L-14 -66L-24 -84M38 -60L22 -54L16 -30L26 -14M-10 -102L-4 -86L8 -80", "", VEINS, 1.6, 0.9);
    g.restore();
    if (a.cut > 0.01) g.path(`M${f1(-36)} ${f1(y)}${zig.split("L").slice(2, 10).map((p) => "L" + p).join("")}`, "", VEINS, 1.4, 1);
  }
}
// One corner has the chisel, and the other one the hammer.
function tools(r, d, m) {
  const t = put(r, r.m.x + 40 * d, r.fl + 60, [50, 40, 50, 40], (g, a) => {
    g.save();
    g.move((a.mx - a.x), -(a.my - a.y));
    g.turn(90 * d, 0, 0);
    tube(g, "M0 4V20", 3.4, STEEL, 0.8);
    solid(g, "M-2.6 4H2.6L1.6 -2H-1.6Z", STEEL, 0.6, 0.7);
    knob(g, 0, 22, 3, 3, WOOD, 0.8, 0.7);
    g.restore();
    g.turn(a.hit * d, 0, 26);
    tube(g, "M0 26V-2", 3.6, WOOD, 0.8);
    solid(g, "M-9 -14H9Q11 -8 9 -2H-9Q-11 -8 -9 -14Z", WOOD2, 2.4, 0.9);
  }, { hit: -34, mx: 0, my: 0, k: 0.01 });
  t.move = (a) => {
    const [x, y] = tipOf(r);
    a.x = x - 2 * d;
    a.y = y - 20;
    a.mx = m.x - 39 * d * m.rest2;
    a.my = clamp(m.y + 13 - mix(-112, 4, m.cut) * m.rest2, r.fl + 16, r.fl + 100);
  };
  slide(r, t, "k", 1, 240, spring2);
  return t;
}
function shinesOn(r, a, up) {
  r.burst("twinkle", 5, () => off(r, a, rnd(-34, 34), rnd(up * 0.3, up * 1.3), { vy: -8, s: rnd(0.7, 1.2), life: rnd(0.6, 1) }));
}
function* carves(r, d, m, t, n, to) {
  const from = m.cut;
  for (let i = 0; i < n; i++) {
    r.to({ ex: (d > 0 ? 2 : -14), ey: -10, b: -5 * d, gx: 6 * d, gy: clamp(2 - (t.my - r.fl - 50) * 0.08, -6, 6) });
    yield slide(r, t, "hit", -46, 110);
    r.to({ b: 5 * d }, 1.8);
    yield slide(r, t, "hit", 24, 70, inn);
    S.pat();
    m.shake = 1.2;
    m.cut = mix(from, to, (i + 1) / n);
    r.kick({ sy: -1 });
    r.burst("bit", 3, () => ({ of: m, x: 60 + t.mx - r.m.x + rnd(-6, 6), y: 110 - t.my - r.oy(), vx: rnd(-150, 60) * d, vy: rnd(-190, -40), g: 620, vr: rnd(-400, 400), col: pick([MARBLE, "#f4f5f8", VEINS]), s: rnd(0.8, 1.8), life: 0.7 }));
    if (i % 3 === 2) r.fx("puff", off(r, m, -26 * d, t.my - m.y, { vx: -20 * d, vy: -8, s: 0.6, grow: 0.5, life: 0.6 }));
    slide(r, t, "hit", -20, 90);
    yield r.w8(70);
  }
  slide(r, t, "hit", -34, 200);
}
ENDS.statue = {
  // Perfect is when there is nothing left that one could take away.
  *pebble(r, d, m, t) {
    yield* carves(r, d, m, t, 5, 0.5);
    let k = 1;
    for (const to of [0.72, 0.48, 0.27, 0.13]) {
      // One step back. Its head goes to one side.
      yield go(r, clamp(r.m.x - 30 * d, r.lo, r.hi), { v: 70, rate: 9, lean: -4 });
      r.to({ t: 8, oL: 1.1, oR: 0.5, gx: 6 * d, gy: 2 - k * 4, ear: 0.9, ex: 0, ey: 0 });
      yield r.w8(560);
      yield* shakesHead(r, 2);
      r.to({ t: 0 });
      yield go(r, m.x - (38 * to + 46) * d, { v: 100, rate: 12 });
      for (let i = 0; i < 3; i++) {
        yield slide(r, t, "hit", -46, 70);
        yield slide(r, t, "hit", 30, 50, inn);
        S.pat();
        r.kick({ sy: -1.4 });
        slide(r, m, "rest2", mix(k, to, (i + 1) / 3), 90);
        r.burst("puff", 2, () => off(r, m, rnd(-30, 30) * k, rnd(20, 90) * k, { vx: rnd(-60, 60), vy: rnd(-30, 0), s: rnd(0.8, 1.3) * (0.4 + k * 0.6), grow: 0.5, life: 0.6 }));
        r.burst("bit", 4, () => off(r, m, rnd(-20, 20) * k, rnd(20, 80) * k, { vx: rnd(-190, 190), vy: rnd(-260, -60), g: 640, vr: rnd(-400, 400), col: MARBLE, s: rnd(0.8, 1.8), life: 0.7 }));
      }
      k = to;
      yield r.w8(160);
    }
    t.move = null;
    t.leave(r);
    yield go(r, clamp(m.x - 66 * d, r.lo, r.hi), { v: 60, rate: 9 });
    r.to({ gx: 6 * d, gy: 4, b: 9 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(900);
    glad(r, { gx: 4 * d, bl: 0.5, b: 0 });
    shinesOn(r, m, 26);
    yield r.w8(700);
    // Somebody who knows about these things.
    const k2 = quietly(r, 1, d > 0 ? r.U + 40 : -40, -d, { specs: true, sees: [m.x, m.y + 22] });
    yield slide(r, k2, "x", m.x + 66 * d, clamp(Math.abs(k2.x - m.x) * 5, 900, 2600), glide);
    yield r.w8(600);
    slide(r, k2, "nod", 9, 200);
    yield r.w8(500);
    slide(r, k2, "nod", -7, 260);
    yield r.w8(500);
    slide(r, k2, "nod", 0, 200);
    yield* quacks(r, k2, 2, { ms: 190 });
    r.burst("heart", 2, (i) => off(r, k2, -6 + i * 12, 50, { vy: -26, sway: 5, s: 0.8, life: 1.2 }));
    r.to({ sy: 0.86, b: 14 * d, oL: 0, oR: 0, c: -1, gy: 3 }, 0.7);
    yield r.w8(700);
    r.to({ sy: 1, b: 0 });
    yield r.w8(500);
    k2.leave(r);
  },
  // At last somebody who asks back.
  *alive(r, d, m, t) {
    yield* carves(r, d, m, t, 12, 1);
    t.move = null;
    t.leave(r);
    yield go(r, clamp(m.x - 84 * d, r.lo, r.hi), { v: 60, rate: 9, lean: -4 });
    glad(r, { gx: 6 * d, bl: 0.4 });
    shinesOn(r, m, 60);
    yield r.w8(800);
    r.to({ oL: 0.9, oR: 0.9, c: 0.5, bl: 0 });
    yield r.w8(350);
    // Did it...?
    slide(r, m, "wakes", 1, 90).then(() => slide(r, m, "wakes", 0, 90));
    yield r.w8(420);
    r.to({ gx: 8 * d, oL: 1.5, oR: 0.8, b: 7 * d });
    yield r.w8(900);
    yield go(r, m.x - 62 * d, { v: 34, rate: 6 });
    r.to({ gx: 8 * d, gy: -2, b: 12 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(700);
    yield slide(r, m, "wakes", 1, 200, spring2);
    startled(r, { gx: 7 * d, b: -10 * d });
    r.jump(210);
    r.tw("x", clamp(r.m.x - 34 * d, r.lo, r.hi), 340);
    yield r.w8(900);
    // It asks it. There is nothing else that it can do.
    const q = yield* wonders(r, [m.x - 24 * d, m.y + 62], { k: 0.5, high: 24, ms: 380 });
    yield r.w8(400);
    m.lx = 0;
    q.gone = true;
    yield r.w8(500);
    m.shake = 2;
    r.burst("dust", 4, () => off(r, m, rnd(-20, 20), 80, { vx: rnd(-40, 40), vy: -10, s: 0.8, life: 0.7 }));
    const back = query(r, m.x, m.y + 92, { k: 0.08, col: "#c3c7d6" });
    slide(r, back, "k", 0.62, 240, spring2);
    r.to({ ex: 0, ey: 0, b: 0, gx: 6 * d, gy: -4 });
    yield arc(r, back, r.m.x + 44 * d, r.fl + 60, 30, 520);
    startled(r, { gx: 6 * d });
    yield r.w8(500);
    // This is the best day of its life.
    glad(r, { bl: 0.8, gx: 6 * d });
    r.burst("heart", 3, (i) => ({ x: 34 + i * 24, y: 14, vy: -30, sway: 6, s: 0.9, life: 1.3 }));
    r.jump(240);
    yield r.w8(560);
    // To and fro, and faster and faster.
    let ms = 460;
    back.col = ASK;
    for (let i = 0; i < 8; i++) {
      const away2 = i % 2 === 0;
      r.kick({ b: (away2 ? 60 : -40) * d, ear: 5 });
      r.to({ gx: 7 * d, oL: 1.1, oR: 1.1, c: 0.5, b: away2 ? 8 * d : -3 * d });
      S.pat();
      slide(r, back, "rot", (away2 ? 360 : -360) * d, ms, lin).then(() => { back.rot = 0; });
      yield arc(r, back, away2 ? m.x - 32 * d : r.m.x + 40 * d, r.base + (away2 ? 74 : 62), 26, ms);
      back.col = away2 ? "#c3c7d6" : ASK;
      m.shake = away2 ? 2 : 0;
      ms = Math.max(170, ms * 0.8);
    }
    back.leave(r);
    slide(r, m, "wakes", 0.5, 300);
    glad(r, { b: 0, bl: 0.7, gx: 5 * d });
    yield r.w8(900);
    yield slide(r, m, "wakes", 0, 260);
    yield r.w8(500);
    r.to({ bl: 0 });
  },
  // A model that can hold still is worth a great deal.
  *model(r, d, m, t) {
    m.fig = "idol";
    const s = bones(r, edgeOf(r, d), { d: -d, sees: [r.m.x, r.fl + 50] });
    r.to({ gx: 7 * d, ex: 0, ey: 0 });
    yield arrives(r, s, clamp(m.x + 104 * d, 30, r.U - 30));
    s.d = -d;
    yield r.w8(250);
    // Like this?
    s.to({ lg: 1, lx: 20, ly: 82, rg: 1, rx: -22, ry: 76, lean: -4, slump: 0, head: -4, lid: 0.8, bx: -4 }, 1.2);
    yield r.w8(500);
    for (const to of [0.34, 0.67, 1]) {
      yield* carves(r, d, m, t, 4, to);
      // Its arms get heavy.
      s.to({ ly: 82 - to * 14, ry: 76 - to * 12, lid: 0.8 - to * 0.5, head: to * 16, slump: to * 0.5 }, 2);
      if (to > 0.6) r.fx("z", off(r, s, 6 * -d, 92, { vx: 6, vy: -18, sway: 4, s: 0.8, life: 1.3 }));
      yield r.w8(260);
    }
    t.move = null;
    t.leave(r);
    yield r.w8(200);
    r.to({ ex: 0, ey: 0, b: 0, gx: 7 * d });
    r.fx("bang", { x: 60 + 20 * d, y: 10, vy: -16, s: 1, life: 0.6 });
    s.q.rattle = 1;
    s.relax({ lid: 1 });
    yield r.w8(400);
    yield strolls(r, s, m.x + 78 * d, 90);
    s.sees = [m.x, m.y + 80];
    s.to({ head: -10, lid: 1.05, jaw: 0.7 });
    yield r.w8(1000);
    // It looks down at itself. It looks up at that.
    s.sees = [s.x - 4 * d, s.y + 30];
    s.to({ head: 16, jaw: 0.2, slump: 0.9 });
    yield r.w8(700);
    s.sees = [m.x, m.y + 80];
    s.to({ head: -8, slump: 0, lean: -3, joy: 1, lid: 1, jaw: 0.3 });
    yield r.w8(500);
    r.burst("heart", 2, (i) => off(r, s, -8 + i * 16, 100, { vy: -26, sway: 5, s: 0.9, life: 1.2 }));
    glad(r, { gx: 5 * d, bl: 0.4 });
    yield r.w8(700);
    // For the family.
    const f = phone(r, s);
    s.d = d;
    s.to({ rg: 1, rx: 24, ry: 74, lg: 1, lx: -12, ly: 80, joy: 1, lean: -8 });
    yield r.w8(600);
    flashes(r, f);
    yield r.w8(600);
    f.leave(r);
    s.relax({ joy: 1, lid: 1 });
    // And then there is just one more thing.
    const q = yield* wonders(r, [m.x, m.y + 112], { k: 0.6, high: 40, ms: 520 });
    yield r.w8(500);
    s.d = -d;
    s.sees = [q.x, q.y + 10];
    s.to({ joy: 0, lid: 0.45, head: -6 });
    yield r.w8(700);
    yield* sighs(r, s);
    s.d = d;
    s.goesOff(d, 150);
    yield r.w8(900);
    q.leave(r);
  },
};
CLIPS.statue = function* (r) {
  const d = yield* stage(r, 270),
    m = put(r, clamp(r.m.x + 118 * d, 50, r.U - 50), r.base, [48, 4, 48, 130], drawMarble, { cut: 0, fig: "self", rest2: 1, wakes: 0, back: true });
  yield* dropsIn(r, m, r.base, 420);
  r.kick({ sy: -3 });
  startled(r, { gx: 6 * d });
  yield r.w8(500);
  // Round it once with its eyes. There is something in there.
  r.to({ oL: 0.6, oR: 1.1, gx: 7 * d, gy: -6, b: -6 * d, t: 5 }, 0.8);
  yield r.w8(600);
  r.to({ gy: 5, t: -5 }, 0.8);
  yield r.w8(500);
  r.to({ t: 0, b: 0, gy: 0 });
  yield go(r, m.x - 84 * d, { v: 60, rate: 9 });
  const t = tools(r, d, m);
  r.to({ ear: 1.2, ex: d > 0 ? 2 : -14, ey: -10 });
  yield r.w8(320);
  yield* carves(r, d, m, t, 3, 0.2);
  yield* ends(r, "statue", d, m, t);
  if (!t.gone && !t.leaving) {
    t.move = null;
    t.leave(r);
  }
  if (!m.gone) m.leave(r);
  rest(r);
};

// ---- the race that nobody can win ----

function drawTortoise(g, a) {
  const t = a.tuck,
    C = "#93a765",
    D = "#6f8449";
  g.turn(a.lean * 0.2, 0, 0);
  if (a.board) {
    // Somebody has given it wheels.
    solid(g, "M-34 -9Q-40 -11 -42 -15H-37Q-34 -12 -30 -12H28Q32 -12 35 -15H40Q38 -11 32 -9Z", "#c2485a", 1.2, 0.8);
    for (const x of [-22, 20]) knob(g, x, -5, 4.6, 4.6, "#f3e9d6", 1.2, 0.8);
    g.move(0, -11);
  }
  for (const [x, i] of [[-15, 0.5], [16, 0]]) {
    const [fx, fy] = footAt(a.phase + i + 0.25, 11 * a.walk, 3.4 * a.walk);
    tube(g, `M${x} ${f1(mix(-9, -11, t))}L${f1(x + fx * (1 - t))} ${f1(mix(-2.4, -9, t) - fy)}`, 7, D, 0.8);
  }
  tube(g, `M-22 -8L${f1(mix(-31, -22, t))} -5`, 3, C, 0.7);
  const nx = mix(33, 17, t) + a.hx * (1 - t),
    ny = mix(-24, -13, t) + a.hy * 0.5 + bounces(a, 1.2);
  g.limb(`M16 -11Q26 -12 ${f1(nx - 2)} ${f1(ny + 3)}`, 7.4);
  g.lump(nx + 2.6, ny, 7, 6);
  g.body(C, 1.8, 0.9, "", 1);
  if (t < 0.8) {
    peep(g, [[nx + 4.6, ny - 1.6]], 1.6, 2.3, { lid: a.lid * (a.cool ? 0.5 : 0.8), joy: a.joy });
    g.path(`M${f1(nx + 4)} ${f1(ny + 3)}Q${f1(nx + 7)} ${f1(ny + 3.4)} ${f1(nx + 9)} ${f1(ny + 2)}`, "", "#55693a", 1.1, 0.9);
    if (a.cool) g.path(`M${f1(nx - 3)} ${f1(ny - 3.4)}H${f1(nx + 9.6)}L${f1(nx + 8)} ${f1(ny + 1)}H${f1(nx + 3)}L${f1(nx + 2)} ${f1(ny - 2)}Z`, INK, "", 0, 1);
  }
  solid(g, "M-26 -8C-28 -26 -13 -36 1 -36C16 -36 28 -26 25 -8Q0 -2 -26 -8Z", "#8a7248", 5, 1);
  g.path("M-9 -34L-13 -22L-3 -14L9 -14L15 -23L11 -34M-13 -22L-25 -19M-3 -14L-7 -6M9 -14L12 -6M15 -23L25 -20M-13 -22L1 -27L15 -23M1 -27V-36", "", "#5f4d2e", 1.5, 0.85);
  solid(g, "M-28 -10Q0 -3 27 -10Q28.6 -6 25 -5Q0 1.4 -26 -5Q-29.6 -6 -28 -10Z", "#c2b06a", 1.4, 0.9);
  for (const [x, i] of [[-12, 0], [19, 0.5]]) {
    const [fx, fy] = footAt(a.phase + i, 11 * a.walk, 3.4 * a.walk);
    if (t < 0.95) tube(g, `M${x} ${f1(mix(-7, -8, t))}L${f1(x + fx * (1 - t))} ${f1(mix(-2.6, -8, t) - fy)}`, 7.4, C, 0.8);
  }
  if (a.wreath) {
    g.save();
    g.move(nx + 1, ny - 7 - 40 * a.high);
    g.size(0.42, 0.42);
    g.move(-1, 8);
    HATS.curls(g, 0);
    g.restore();
  }
}
const COLUMN = "#e8e4da";
// The kind that one leaves standing around when there is no temple left. high: how tall.
function drawColumn(g, a) {
  const h = a.high;
  solid(g, "M-17 0H17V-5H-17Z", COLUMN, 1.4, 0.9);
  solid(g, "M-14.6 -5H14.6V-9H-14.6Z", COLUMN, 1.2, 0.9);
  solid(g, `M-12 -9L-10.4 ${f1(-h + 9)}H10.4L12 -9Z`, COLUMN, 4, 0.9);
  let d = "";
  for (const x of [-7, -2.4, 2.4, 7]) d += `M${f1(x * 1.06)} -11L${f1(x * 0.94)} ${f1(-h + 11)}`;
  g.path(d, "", "#b9b19d", 1.4, 0.8);
  solid(g, `M-10.6 ${f1(-h + 9)}Q-15 ${f1(-h + 6)} -15.6 ${f1(-h + 4)}H15.6Q15 ${f1(-h + 6)} 10.6 ${f1(-h + 9)}Z`, COLUMN, 1.4, 0.9);
  solid(g, `M-18 ${f1(-h + 4)}H18V${f1(-h)}H-18Z`, COLUMN, 1.4, 0.9);
  if (a.prize) {
    g.save();
    g.move(-1, -h - 11);
    g.size(0.7, 0.7);
    HATS.curls(g, 0);
    g.restore();
  }
}
// It wears its own already. This one is worth something else.
function* crowns(r, c, t) {
  c.prize = false;
  t.wreath = true;
  t.high = 1;
  S.pat();
  yield slide(r, t, "high", 0, 460, inn);
  S.pat();
  t.sqV = -2;
}
ENDS.tortoise = {
  // Half of the way. Half of the half. And half of that.
  *never(r, d, t, c, run2) {
    let gap = Math.abs(t.x - r.m.x) - 58,
      ms = 620;
    for (let i = 0; i < 6; i++) {
      const to = t.x - (58 + gap * 0.42) * d,
        way = Math.abs(to - r.m.x);
      r.hurry = i < 2;
      yield go(r, clamp(to, r.lo, r.hi), { v: Math.max(50, way / (ms / 1000)), rate: 16 + i * 5, lean: 12 - i * 1.6 });
      gap = Math.abs(t.x - r.m.x) - 58;
      if (i < 4) {
        const q = query(r, r.m.x - 34 * d, r.base, { k: 0.01, back: true });
        slide(r, q, "k", 0.62 * 0.72 ** i, 200, spring2);
        run2.push(q);
        r.to({ gx: 7 * d, oL: 1.2, oR: 1.2, b: 6 * d });
        yield r.w8(240 - i * 40);
      }
      ms *= 0.66;
    }
    r.hurry = false;
    // It gets no nearer than this.
    cross(r, { gx: 7 * d, ear: 0.4 });
    r.squeeze = false;
    r.to({ b: 11 * d, sy: 0.92 });
    let n = 0,
      next = 0;
    yield* whileMoving(r, (dt) => {
      r.m.x = clamp(nears(r.m.x, t.x - 60 * d, 4, dt), r.lo, r.hi);
      if ((next -= dt) < 0) {
        const s = n % 2 ? 1 : -1;
        next = 0.066;
        r.kick({ lx: 90 * s, rx: -90 * s, b: 20 * s });
        if (n++ % 5 === 0) sweat(r, -d);
      }
      return (c.x - t.x) * d <= 40;
    }, 2700);
    yield* until(r, () => (c.x - t.x) * d < 40, 5000);
    t.halt = true;
    yield* crowns(r, c, t);
    r.to({ b: 0, sy: 0.9, brow: 0, oL: 0.5, oR: 0.5, gx: 6 * d });
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1.1, life: 0.9 });
    yield r.w8(900);
    t.d = -d;
    yield r.w8(700);
    t.joy = true;
    yield r.w8(600);
    // Well. It is only right.
    glad(r, { sy: 0.86, b: 9 * d, gy: 3 });
    yield r.w8(700);
    r.to({ sy: 1, b: 0 });
    yield r.w8(300);
    t.joy = false;
    t.d = d;
    t.halt = false;
    yield r.w8(700);
  },
  // There is a way out of it. One only must not think.
  *jump(r, d, t, c, run2) {
    for (let i = 0; i < 3; i++) {
      const to = t.x - (58 + (Math.abs(t.x - r.m.x) - 58) * 0.4) * d;
      yield go(r, clamp(to, r.lo, r.hi), { v: 200 - i * 50, rate: 18, lean: 10 });
      r.to({ gx: 7 * d, oL: 1.3, oR: 1.3, b: 6 * d });
      yield r.w8(200);
    }
    // It stops, and thinks. Then it stops that, too.
    r.to(Object.assign({}, PONDERS));
    yield* strokes(r, 2);
    r.to({ ex: 0, ey: 0, brow: 0.7, gx: 7 * d, gy: 0, sy: 0.78, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    r.to({ sy: 1.2, ear: 1.3, b: 12 * d }, 1.6);
    S.glide();
    const x0 = r.m.x,
      x1 = clamp(t.x + 96 * d, r.lo, r.hi);
    r.ground(null);
    let over = false;
    yield r.fn("path", 640, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = 4 * 74 * p * (1 - p);
      r.m.spin = -360 * p * -d;
      if (!over && p > 0.5) {
        over = true;
        t.tuck = 0.6;
        t.halt = true;
      }
    }, lin);
    r.m.y = r.m.spin = 0;
    r.to({ b: 0, brow: 0, sy: 0.8 });
    S.land(0.7);
    dust(r, 5);
    yield r.w8(260);
    startled(r, { gx: -7 * d, sy: 1 });
    yield r.w8(700);
    // It has overtaken it. That can not be.
    slide(r, t, "tuck", 0, 400);
    r.to({ gx: 0, gy: -5, oL: 1.4, oR: 1 });
    const q = yield* wonders(r, [r.m.x - 10 * d, r.fl + 100], { k: 0.5, high: 20 });
    yield r.w8(600);
    slide(r, q, "line", 1, 200);
    glad(r, { ex: 6, ey: -14, ax: -8, ay: -12, gx: 0, gy: 0 });
    r.jump(240);
    yield r.w8(520);
    q.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    r.hurry = true;
    yield* dash(r, c.x - 56 * d, 230);
    r.to({ gx: 6 * d, gy: -6, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // It has the prize in its corner. It looks back.
    c.prize = false;
    const w = put(r, c.x, c.y + c.high + 9, [30, 20, 30, 26], (g) => HATS.curls(g, 0), { k: 0.7, sudden: true });
    w.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = nears(a.x, x, 12, 0.016);
      a.y = nears(a.y, y - 6, 12, 0.016);
    };
    r.to({ ear: 1.2, ex: 6 * d, ey: -6 });
    yield r.w8(500);
    r.to({ gx: -7 * d, gy: 2, oL: 0.9, oR: 0.9 });
    t.halt = false;
    yield r.w8(900);
    r.to({ gx: 0, gy: 4, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    yield go(r, t.x + 62 * d, { v: 80, rate: 10 });
    t.halt = true;
    r.to({ gx: -6 * d, gy: 3, ear: 0.5, ex: d > 0 ? -34 : 14, ey: 34, b: -8 * d });
    yield r.w8(520);
    w.gone = true;
    t.wreath = true;
    t.high = 0.16;
    yield slide(r, t, "high", 0, 160, inn);
    S.pat();
    t.joy = true;
    glad(r, { ex: 0, ey: 0, b: 0, bl: 0.5, gx: -4 * d });
    r.fx("heart", off(r, t, 20 * d, 50, { vy: -26, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(1100);
    t.joy = false;
    t.halt = false;
    r.to({ bl: 0 });
  },
  // It has thought about this for a hundred and twenty years.
  *wheels(r, d, t, c, run2) {
    for (let i = 0; i < 2; i++) {
      const to = t.x - (58 + (Math.abs(t.x - r.m.x) - 58) * 0.35) * d;
      yield go(r, clamp(to, r.lo, r.hi), { v: 210 - i * 60, rate: 20, lean: 11 });
    }
    // It has it. It has nearly...
    r.to({ gx: 7 * d, brow: 0.5, b: 8 * d });
    yield go(r, clamp(t.x + 70 * d, r.lo, r.hi), { v: 110, rate: 16, lean: 9 });
    glad(r, { gx: -6 * d, b: 0 });
    yield r.w8(500);
    t.halt = true;
    t.d = d;
    slide(r, t, "tuck", 0.25, 160);
    yield r.w8(300);
    // Let us see.
    t.board = true;
    t.cool = true;
    t.sqV = 4;
    S.pat();
    r.to({ oL: 1.4, oR: 1.4, c: 0.5, gx: -7 * d });
    yield r.w8(600);
    slide(r, t, "tuck", 0, 160);
    S.glide();
    t.legs = 2000;
    const goes = slide(r, t, "x", c.x - 26 * d, clamp(Math.abs(c.x - t.x) * 2.2, 500, 1300), inn);
    for (let i = 0; !goes.done; i++) {
      r.burst("dust", 1, () => off(r, t, -30 * d, 4, { vx: -90 * d, vy: -24, s: 0.9, life: 0.5 }));
      watch(r, t.x, t.y + 20);
      if (Math.abs(t.x - r.m.x) < 30) {
        r.kick({ b: 90 * d, ear: 9 });
        r.hat.vx = 160 * d;
        r.to({ oL: 1.6, oR: 1.6, sy: 0.92 });
      }
      yield r.w8(60);
    }
    yield* crowns(r, c, t);
    r.to({ gx: 7 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(900);
    // Would it be so kind?
    yield go(r, t.x - 66 * d, { v: 90, rate: 11 });
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 22, gx: 6 * d, gy: 3 });
    yield r.w8(300);
    const q = yield* wonders(r, [t.x + 4 * d, t.y + 50], { k: 0.44, high: 16 });
    yield r.w8(600);
    t.d = -d;
    yield r.w8(400);
    t.joy = true;
    q.leave(r);
    yield r.w8(400);
    // It may ride along.
    r.jump(210);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    r.ground(null);
    const x0 = r.m.x;
    yield r.fn("path", 380, (p) => {
      r.m.x = mix(x0, t.x, p);
      r.m.y = mix(0, 46, p) + 60 * p * (1 - p);
    }, lin);
    S.land(0.4);
    t.sqV = -3;
    r.kick({ sy: -3 });
    glad(r, { bl: 0.4 });
    yield r.w8(350);
    t.d = -d;
    t.joy = false;
    S.glide();
    const to = clamp(t.x - 330 * d, 60, r.U - 60),
      from = t.x;
    r.to({ b: 10 * d, ear: 1.3 });
    yield r.fn("path", 1500, (p) => {
      t.x = mix(from, to, p);
      r.m.x = clamp(t.x, r.lo, r.hi);
      r.m.y = 46 + Math.abs(Math.sin(p * 30)) * 1.6;
      r.g.b = Math.sin(p * Math.PI) * 9 * d;
      if (Math.random() < 0.3) r.fx("dash", { x: 60 + 40 * d, y: rnd(40, 100), vx: 200 * d, vy: 0, s: 0.8, life: 0.25 });
    });
    r.to({ b: 0 });
    yield r.w8(500);
    r.jump(120);
    const x2 = r.m.x;
    yield r.fn("path", 360, (p) => {
      r.m.x = clamp(x2 + 62 * d * p, r.lo, r.hi);
      r.m.y = 46 * (1 - p * p) + 40 * p * (1 - p);
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -3 });
    r.to({ gx: -6 * d });
    yield r.w8(600);
  },
};
CLIPS.tortoise = function* (r) {
  const d = yield* stage(r, 460),
    far = clamp(r.m.x + 440 * d, 40, r.U - 40),
    c = put(r, far, r.base, [24, 4, 24, 100], drawColumn, { high: 58, prize: true, back: true }),
    t = beast(r, clamp(r.m.x + 58 * d, 30, r.U - 30), r.base, [46, 10, 48, 66], drawTortoise, { d, tuck: 1, stride: 17, legs: 90, flees: 34, sits: 99, board: false, cool: false, wreath: false, high: 0, halt: true, sees: [far, r.base + 30] }),
    left = [];
  t.k = 0.01;
  grows(r, c, 360);
  yield slide(r, t, "k", 1, 260, spring2);
  // Whoever is there first gets it.
  r.to({ gx: 7 * d, gy: -3, oL: 1.2, oR: 1.2 });
  shinesOn(r, c, 70);
  yield r.w8(700);
  r.to({ gx: 6 * d, gy: 4 });
  yield slide(r, t, "tuck", 0, 420);
  yield r.w8(400);
  // Against that one? It lets it go first. Please.
  glad(r, { gx: 5 * d });
  r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: 24, b: 7 * d });
  yield r.w8(500);
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  t.halt = false;
  t.move = (a, dt) => {
    if (!a.halt) a.x += 25 * dt * a.d;
  };
  t.walksItself = true;
  // Meanwhile it warms up.
  for (let i = 0; i < 4; i++) {
    r.to({ b: i % 2 ? 15 : -15, sy: i % 2 ? 0.9 : 1.06, oL: 0, oR: 0, c: 0.5, [i % 2 ? "rx" : "lx"]: i % 2 ? 12 : -12 });
    yield r.w8(330);
    r.to({ lx: 0, rx: 0 });
  }
  r.to({ b: 0, sy: 1, oL: 1, oR: 1, gx: 7 * d });
  for (let i = 0; i < 2; i++) {
    r.fx("note", { x: 60 - 24 * d, y: 70, vx: -14 * d, vy: -22, sway: 4, s: 0.8, life: 0.9 });
    yield r.w8(280);
  }
  // Now.
  r.to({ sy: 0.82, b: 13 * d, brow: 0.4 });
  yield r.w8(300);
  r.to({ brow: 0, sy: 1 });
  yield* ends(r, "tortoise", d, t, c, left);
  for (const q of left) if (!q.gone) q.leave(r);
  if (!t.gone) t.leave(r);
  if (!c.gone) c.leave(r);
  rest(r);
};
