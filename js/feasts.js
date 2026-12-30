// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How somebody comes down who has dressed for it, and the days on which there is cake. Both are among the things that nobody
// tells you about, see eggs.js.

// ---- down it comes, on its feet ----

// The way out of a bad year. It is made of gold.
function drawChute(g, a) {
  const o = a.open7,
    q = Math.sin(a.age * 3) * 3,
    w = 62 * o,
    h = 40 * (0.5 + 0.5 * o);
  g.path(`M${f1(-w * 0.94 + q)} 0L-16 ${f1(a.long7)}M${f1(-w * 0.34 + q)} 5L-6 ${f1(a.long7)}M${f1(w * 0.34 + q)} 5L6 ${f1(a.long7)}M${f1(w * 0.94 + q)} 0L16 ${f1(a.long7)}`, "", "#dfe6fb", 1.4, 0.95);
  solid(g, `M${f1(-w + q)} 0C${f1(-w + q)} ${f1(-h * 1.3)} ${f1(w + q)} ${f1(-h * 1.3)} ${f1(w + q)} 0Q${f1(w * 0.67 + q)} -7 ${f1(w * 0.34 + q)} 3Q${f1(q)} -7 ${f1(-w * 0.34 + q)} 3Q${f1(-w * 0.67 + q)} -7 ${f1(-w + q)} 0Z`, "#ffd84d", 4, 0.95);
  g.path(`M${f1(-w * 0.34 + q)} 3Q${f1(-w * 0.36 + q)} ${f1(-h * 0.7)} ${f1(q)} ${f1(-h * 0.97)}Q${f1(w * 0.36 + q)} ${f1(-h * 0.7)} ${f1(w * 0.34 + q)} 3`, "", "#a87516", 1.6, 0.9);
  g.oval(q, -h * 0.46, 8 * o, 9 * o, "", "#a87516", 1.8, 0.9);
  g.path(`M${f1(q)} ${f1(-h * 0.46 - 5 * o)}V${f1(-h * 0.46 + 5 * o)}`, "", "#a87516", 1.8, 0.9);
  g.path(`M${f1(-w * 0.78 + q)} ${f1(-h * 0.42)}Q${f1(-w * 0.6 + q)} ${f1(-h * 0.8)} ${f1(-w * 0.34 + q)} ${f1(-h * 0.88)}`, "", "#fff3bf", 2.6, 0.9);
}
// Called while it falls: whether it has something in its back pocket. Only once in a flight.
function chuteOpens(r, f) {
  if (f.asked7 || dressed.name !== "economist" || r.form || f.phase || f.vy > -140 || f.y - 36 - r.base < 190) return null;
  f.asked7 = true;
  if (!fated("lands") && Math.random() > 0.6) return null;
  const a = put(r, f.x, f.y + 70, [80, 90, 80, 60], drawChute, { open7: 0.1, long7: 40, d: 1, sudden: true });
  a.move = (q, dt) => {
    if (f.over || r.flight !== f) {
      // It comes down after it, behind its back, and lies there like a very expensive tablecloth.
      q.back = true;
      q.falls8 = (q.falls8 || 0) + dt;
      if (q.falls8 < 0.9) q.x = clamp(q.x + 70 * dt * (q.x < 90 ? 1 : -1), 30, r.U - 30);
      q.open7 = nears(q.open7, 0.75, 3, dt);
      q.ky = nears(q.ky, 0.35, 4, dt);
      q.long7 = nears(q.long7, 6, 6, dt);
      q.y = nears(q.y, r.fl + 6, 4, dt);
      if (q.falls8 > 1.6 && !q.leaving) q.leave(r);
      return;
    }
    q.open7 = nears(q.open7, 1, 7, dt);
    q.x = f.x - Math.sin((r.m.spin * Math.PI) / 180) * 80;
    q.y = f.y + 84;
    q.long7 = 62;
    q.rot = r.m.spin * 0.8;
  };
  S.fold();
  r.kick({ sy: 5 });
  return a;
}
// One of its own kind, for as long as it lasts: its outline, in chalk.
const CHALK = "M27 42Q28 34 36 34H62L92 64L95 101Q95.5 110 87 110H33Q24 110 24.5 101Z";
const COMES_DOWN = {
  // On one knee. That one has to pay for it.
  *hero(r, d) {
    // The ground has had to give way.
    const c = put(r, r.m.x, r.fl, [104, 34, 104, 6], (g, a) => {
      for (const [x, w, h, l] of [[-86, 18, 9, 8], [-68, 26, 21, -11], [-48, 22, 14, 7], [47, 22, 15, -7], [67, 28, 23, 12], [87, 18, 10, -9]]) {
        g.save();
        g.move(x, 3);
        g.turn(l * a.deep6, 0, 0);
        g.path(`M${-w / 2} 3L${f1(-w * 0.42)} ${f1(-h * a.deep6)}L${f1(w * 0.4)} ${f1(-h * a.deep6 + 2)}L${w / 2} 3Z`, "#7c8498", "#3a3f52", 1.6, 1);
        g.path(`M${f1(-w * 0.42)} ${f1(-h * a.deep6)}L${f1(w * 0.4)} ${f1(-h * a.deep6 + 2)}`, "", "#b4bbca", 1.6, 0.9);
        g.restore();
      }
    }, { deep6: 1, calm: true, sudden: true, back: true });
    S.land(1.4);
    r.to({ sy: 0.64, b: 15 * d, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 76, oL: 0.02, oR: 0.02, brow: 0.7, ear: 0.4, gx: 4 * d }, 1.6);
    r.burst("dust", 10, (i) => ({ x: 60 + (i - 4.5) * 9, y: 108, vx: (i - 4.5) * 46, vy: -rnd(10, 40), s: 1.3, life: 0.8 }));
    r.hat.vx = 320 * -d;
    yield r.w8(900);
    r.to({ oL: 0.7, oR: 0.7, gy: -4 });
    yield r.w8(450);
    r.to({ sy: 1.14, b: -4 * d, ex: 0, ey: 0, ax: 0, ay: 0, lx: -6, rx: 6, ear: 1.1 }, 0.7);
    for (let i = 0; i < 8; i++) {
      r.hat.vx = -170 * d;
      yield r.w8(80);
    }
    // Nobody ever shows what comes after that.
    r.to({ lx: 0, rx: 0, brow: -0.6, oL: 1.2, oR: 1.2, sy: 0.94, b: 9 * d, [d > 0 ? "ex" : "ax"]: 12 * d, [d > 0 ? "ey" : "ay"]: 70 });
    r.fx("crack", { x: 60 + 20 * d, y: 96, vx: 20 * d, vy: -20, s: 0.9, life: 0.6 });
    for (let i = 0; i < 3; i++) {
      r.kick(d > 0 ? { ex: 60 } : { ax: -60 });
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, brow: 0, b: 0, sy: 1 });
    slide(r, c, "deep6", 0, 600).then(() => { c.gone = true; });
    yield r.w8(400);
  },
  // Heaven has seen that, too.
  *zeus(r, d) {
    r.to({ sy: 0.8, brow: 0.8, oL: 0.8, oR: 0.8 });
    yield r.w8(160);
    for (const s of [d, -d]) {
      const x = clamp(r.m.x + 74 * s, 20, r.U - 20);
      strikes(r, [x - 30 * s, Math.min(r.Hh + 30, r.fl + 420)], [x, r.fl + 2]);
      r.burst("dust", 4, (i) => ({ x: 60 + x - r.m.x, y: 108, vx: (i - 1.5) * 50, vy: -40, s: 1.1, life: 0.6 }));
      r.fx("puff", { x: 60 + x - r.m.x, y: 102, vy: -26, s: 1, grow: 0.6, life: 1 });
      r.kick({ sy: 3, ear: 8 });
      yield r.w8(230);
    }
    r.to({ sy: 1.14, ex: 8, ey: -18, ear: 1.4, lx: -6, rx: 6, b: -5 * d }, 1.4);
    r.hat.vy = 80;
    yield r.w8(900);
    r.to({ brow: 0, ex: 0, ey: 0, lx: 0, rx: 0, sy: 1, b: 0 });
    glad(r);
    yield r.w8(450);
  },
  // Wherever it comes down there will be a monument.
  *pharaoh(r, d) {
    const p = put(r, r.m.x, r.fl, [60, 4, 60, 60], (g, a) => {
      solid(g, "M-52 0L-4 -46H4L52 0Z", "#ecd5a0", 3.4, 0.95);
      g.path("M4 -46L52 0H18Z", "#d8b878", "", 0, 0.8);
      g.path("M-41 -11H40M-29 -22H29M-18 -33H17M-22 -11V0M8 -11V0M-6 -22V-11M22 -22V-11M2 -33V-22", "", "#b89457", 1.5, 0.85);
    }, { back: false, k: 0.1, d: 1 });
    r.to({ sy: 0.8, oL: 1.5, oR: 1.5, gy: 6 });
    for (let i = 0; i < 3; i++) {
      r.kick({ b: i % 2 ? 70 : -70 });
      dust(r, 2);
      S.pat();
      yield r.w8(110);
    }
    slide(r, p, "k", 1, 420, spring2);
    r.burst("dust", 8, (i) => ({ x: 60 + (i - 3.5) * 13, y: 108, vx: (i - 3.5) * 30, vy: -rnd(20, 60), s: 1.2, life: 0.7 }));
    S.land(0.6);
    yield r.tw("y", 46, 400, spring2);
    // It is a little pointed.
    r.to({ sy: 1.06, oL: 1.7, oR: 1.7, gy: 0 });
    charms({ up: 1.4, wide: 1.3, look: d }, 2);
    for (let i = 0; i < 4; i++) {
      r.to({ b: (i % 2 ? 7 : -7) });
      yield r.w8(150);
    }
    profile(r, d, 0);
    yield r.w8(700);
    r.to(pose({ oL: 1.1, oR: 1.1 }));
    S.glide();
    const x0 = r.m.x,
      x1 = clamp(x0 + 66 * d, r.lo, r.hi);
    r.to({ b: -14 * d });
    yield r.fn("y", 420, (q) => {
      r.m.x = mix(x0, x1, inn(q));
      r.m.y = 46 * (1 - inn(q));
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -4 });
    r.to({ b: 0 });
    yield r.w8(200);
    glad(r, { gx: -5 * d });
    yield r.w8(500);
    p.leave(r);
  },
  // This belongs to the empire now.
  *centurion(r, d) {
    r.to({ sy: 0.86, brow: 0.5, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: -10 });
    const s = put(r, r.m.x + 46 * d, r.fl + 60, [30, 6, 30, 108], (g, a) => {
      g.path("M0 0V-96", "", "#5b4b40", 5.4, 1);
      g.path("M0 0V-96", "", "#a5744a", 3.4, 1);
      g.path("M-20 -86H20", "", "#5b4b40", 4.4, 1);
      const q = Math.sin(a.age * 3) * 2;
      solid(g, `M-18 -84H18L${f1(17 + q)} -48L${f1(9 + q)} -52L${f1(q)} -47L${f1(-9 + q)} -52L${f1(-17 + q)} -48Z`, "#c2485a", 2.4, 0.95);
      g.path(`M-14 -79H14M-14 -57Q0 ${f1(-54 + q)} 14 -57`, "", "#e2bd63", 1.8, 0.95);
      g.path(STAR5(0, -68, 1.5), "#e2bd63", "#a5834a", 1, 1);
      g.oval(0, -99, 4.6, 4.6, "#e2bd63", "#a5834a", 1.4, 1);
    }, { k: 0.2, d: 1 });
    slide(r, s, "k", 1, 160);
    yield r.w8(220);
    r.to({ [d > 0 ? "ey" : "ay"]: 30, sy: 0.94, b: 6 * d }, 1.8);
    yield slide(r, s, "y", r.fl, 110, inn);
    S.land(0.7);
    s.shake = 3;
    s.sqV = -2;
    r.burst("dust", 4, (i) => off(r, s, (i - 1.5) * 8, 3, { vx: (i - 1.5) * 50, vy: -30, s: 1, life: 0.6 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(250);
    yield* FLOURISH.commands(r);
    yield r.w8(500);
    s.leave(r);
  },
  // It has come. It has seen. And the third thing as well.
  *caesar(r, d) {
    r.to({ sy: 1.1, lx: -5, rx: 5, oL: 0.8, oR: 0.8, b: 0 }, 1.5);
    S.land(0.4);
    r.kick({ sy: -3 });
    yield r.w8(520);
    r.to({ lx: 0, rx: 0, ex: -20, ey: 8, ear: 1, gx: 7 * d, b: 7 * d, oL: 0.6, oR: 0.6 });
    S.land(0.3);
    yield r.w8(330);
    r.to({ gx: -7 * d, b: -7 * d });
    yield r.w8(330);
    const t = put(r, r.m.x + 50 * d, Math.min(r.fl + 96, r.Hh - 30), [30, 30, 30, 34], drawThumb, { down4: 0, wags: 0, k: 0.1, d });
    slide(r, t, "k", 1.1, 220, spring2);
    r.to({ gx: 5 * d, b: 0, sy: 1.12, [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: -6 }, 1.5);
    S.land(0.5);
    r.burst("petal2", 9, () => ({ x: 60 + rnd(-60, 60), y: -10, vx: rnd(-20, 20), vy: rnd(20, 60), sway: 8, rot: rnd(0, 360), s: 1, life: 1.6 }));
    glad(r, { gx: 4 * d });
    yield r.w8(900);
    t.leave(r);
  },
  // One small jump for a sheet of paper.
  *astronaut(r, d) {
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 0.86 });
      yield r.w8(120);
      r.to({ sy: 1.08, lx: -5, rx: 5, oL: 1.1, oR: 1.1 });
      const x0 = r.m.x,
        x1 = clamp(x0 + 26 * d, r.lo, r.hi);
      yield r.fn("y", 900, (p) => {
        r.m.y = 4 * 30 * p * (1 - p);
        r.m.x = mix(x0, x1, p);
        r.g.b = Math.sin(p * Math.PI) * 7 * d;
      }, lin);
      r.m.y = 0;
      r.burst("dust", 4, (n) => ({ x: 60 + (n - 1.5) * 12, y: 108, vx: (n - 1.5) * 24, vy: -14, s: 1, life: 1 }));
      S.pat();
    }
    r.to({ lx: 0, rx: 0, b: 0 });
    const f = put(r, r.m.x + 48 * d, r.fl + 50, [34, 6, 34, 86], (g, a) => {
      g.path("M0 0V-74", "", "#5b6178", 4, 1);
      g.path("M0 0V-74", "", "#dfe4ee", 2.2, 1);
      // There is no wind up there. It is starched.
      solid(g, "M1 -74H34L31 -64L34 -54H1Z", "#5f8ddb", 2, 0.95);
      g.path(STAR5(15, -64, 1.4), "#ffd84d", "", 0, 1);
    }, { k: 0.2, d });
    slide(r, f, "k", 1, 160);
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 10 });
    yield r.w8(240);
    yield slide(r, f, "y", r.fl, 260, inn);
    S.pat();
    f.sqV = -1.6;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield* FLOURISH.salutes(r);
    glad(r, { gx: 5 * d });
    yield r.w8(700);
    f.leave(r);
  },
  // How far was that? It is not about winning. It is about the second place after the point.
  *professor(r, d) {
    const x0 = clamp(r.m.x - 150 * d, 16, r.U - 16),
      t = put(r, r.m.x, r.fl + 4, [170, 8, 170, 20], (g, a) => {
        const l = a.long8;
        g.path(`M0 0H${f1(-l)}`, "", "#a87516", 6, 1);
        g.path(`M0 0H${f1(-l)}`, "", "#ffd84d", 4, 1);
        let m = "";
        for (let x = 8; x < l; x += 8) m += `M${f1(-x)} 1.6V${x % 40 ? 0 : -1.6}`;
        if (m) g.path(m, "", "#5b4b40", 1.2, 0.9);
        solid(g, "M-3 5V-9H11Q15 -9 15 -3V5Z", "#d8394f", 1.6, 0.95);
        g.oval(6, -2, 3, 3, "#fbfcff", "", 0, 0.9);
      }, { long8: 4, d, k: 0.2 });
    slide(r, t, "k", 1, 160);
    r.to({ sy: 0.86, b: 9 * d, gx: -6 * d, gy: 6, oL: 0.8, oR: 0.8 });
    S.glide();
    yield slide(r, t, "long8", Math.abs(r.m.x - x0), 700, out);
    r.to({ gx: 4 * d, gy: 6, oL: 0.6, oR: 0.6, b: 12 * d });
    yield r.w8(600);
    r.to({ gx: 0, gy: -6, sy: 1, b: 0, oL: 0.7, oR: 1.1 });
    yield r.w8(500);
    yield* nods(r, 1);
    // It winds itself up. It has a mind of its own, and an edge.
    r.to({ gx: 5 * d, gy: 5 });
    S.glide();
    yield slide(r, t, "long8", 2, 190, inn);
    S.pat();
    t.vy = 190;
    t.g = 700;
    t.vr = 400 * d;
    t.low = 5;
    t.sides = 360;
    r.kick({ sy: 5, ear: 10 });
    r.squeeze = true;
    yield r.w8(300);
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 0.5, brow: 0.3, ex: 0, ey: 0 });
    yield r.w8(500);
    r.to({ brow: 0 });
    t.leave(r);
  },
  // Somebody has come down here. Everything has to stay as it is.
  *detective(r, d) {
    const c = put(r, r.m.x, r.fl, [50, 6, 50, 90], (g, a) => {
      g.move(-60, -110);
      g.path(CHALK, "", "#ffffff", 3.4, 0.9 * a.drawn2);
    }, { drawn2: 0, back: true, d: 1 });
    r.to({ gy: 6, gx: 0, oL: 1.1, oR: 1.1, sy: 0.9 });
    yield r.w8(450);
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 18 : -10, ey: 66 - i * 14, b: i % 2 ? 7 : -7 });
      slide(r, c, "drawn2", (i + 1) / 4, 180);
      S.pat();
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, b: 0, sy: 1 });
    yield go(r, clamp(r.m.x + 84 * d, r.lo, r.hi), { v: 90, rate: 11 });
    r.to({ gx: -7 * d, gy: 4, oL: 0.6, oR: 0.6, b: -8 * d, brow: 0.3 });
    yield r.w8(700);
    // Somebody of its size. With its ears. In the prime of life.
    r.to({ ex: -24, ey: 62, ear: 0.6 });
    r.fx("ask", { x: 74, y: 2, vy: -14, s: 1.1, life: 1 });
    yield r.w8(800);
    startled(r, { gx: -7 * d, ex: 0, ey: 0, b: 0 });
    yield r.w8(450);
    r.to({ gx: 0, gy: 5, brow: 0 });
    yield r.w8(400);
    glad(r, { gy: 0 });
    slide(r, c, "drawn2", 0, 500).then(() => { c.gone = true; });
    yield r.w8(500);
  },
  // Nobody has heard anything. That is what the bell is for.
  *ninja(r, d) {
    r.to({ sy: 0.62, brow: 0.6, oL: 0.6, oR: 0.6, b: 8 * d, ex: 20, ey: 40 }, 1.6);
    yield r.w8(500);
    r.fx("feather", { x: 60 + 40 * d, y: -10, vy: 46, sway: 16, s: 1, life: 1.6 });
    r.to({ gx: 6 * d, gy: -5 });
    yield r.w8(700);
    r.to({ gy: 5 });
    yield r.w8(400);
    r.burst("puff", 9, (i) => ({ x: 60 + rnd(-30, 30), y: 104 - i * 7, vx: rnd(-50, 50), vy: rnd(-40, -5), s: rnd(1, 1.6), grow: 0.6, life: rnd(0.6, 0.9) }));
    S.crush();
    r.m.qx = r.m.qy = 0.02;
    yield r.w8(520);
    r.m.x = clamp(r.m.x + 90 * d, r.lo, r.hi);
    r.burst("puff", 5, (i) => ({ x: 60 + rnd(-26, 26), y: 100 - i * 10, vx: rnd(-40, 40), vy: rnd(-30, -5), s: 1.1, grow: 0.5, life: 0.6 }));
    r.m.qx = r.m.qy = 0.05;
    r.tw("qx", 1, 130, out);
    r.tw("qy", 1, 130, out);
    r.to(pose({ sy: 0.9, brow: 0.5, oL: 0.8, oR: 0.8 }));
    yield r.w8(200);
    yield* FLOURISH.ninjaPose(r);
  },
  // Some of them it had in its pockets.
  *wizard(r, d) {
    r.to({ sy: 0.86, gy: -7, oL: 1.2, oR: 1.2 });
    const all = [];
    for (let i = 0; i < 8; i++) {
      const s = put(r, clamp(r.m.x + (i === 7 ? -4 : rnd(-110, 110)), 14, r.U - 14), Math.min(r.fl + 260 + i * 14, r.Hh + 20), [10, 8, 10, 10], (g) => g.path(STAR5(0, 0, 1.4), "#ffe9a0", "#c98a12", 1.2, 1), { g: 520, vr: rnd(-300, 300), low: r.fl - r.base + 6, bounce: 0.5, sides: 72, k: rnd(0.8, 1.2) });
      all.push(s);
      if (i === 7) {
        s.g = 0;
        s.vr = 0;
        const on = !!r.hat.kind;
        yield falls5(r, s, r.fl + (on ? 128 : 80));
        s.gone = true;
        // Without the hat it is only a star on the head.
        if (on) r.hat.vy = 90;
        else r.banged = Clock.now;
        r.kick({ sy: -3 });
        r.burst("twinkle", 5, () => ({ x: 48 + rnd(-16, 16), y: -10 + rnd(-10, 10), vx: rnd(-50, 50), vy: rnd(-50, 0), s: 1, life: 0.6 }));
      }
      yield r.w8(120);
    }
    r.to({ gy: 5, gx: 5 * d, sy: 1 });
    yield r.w8(300);
    glad(r);
    yield r.w8(500);
    all.forEach((s, i) => r.later(i * 60, () => s.leave(r)));
  },
  // Exactly on the spot. That cannot be a coincidence.
  *pirate(r, d) {
    r.kick({ sy: -3 });
    yield r.w8(200);
    yield go(r, clamp(r.m.x - 58 * d, r.lo, r.hi), { v: 100, rate: 12 });
    const x = clamp(r.m.x + 58 * d, 20, r.U - 20),
      c = put(r, x, r.fl + 7, [26, 9, 26, 10], (g, a) => g.path("M-20 -6L20 5M20 -6L-20 5", "", "#d8394f", 5.4, a.on9), { on9: 0, calm: true });
    slide(r, c, "on9", 1, 260);
    r.to({ gx: 7 * d, gy: 6, oL: 1.4, oR: 1.4 });
    r.fx("bang", { x: 60, y: 2, vy: -16, s: 1.2, life: 0.7 });
    yield r.w8(700);
    for (let i = 0; i < 4; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (i % 2 ? 34 : 20) * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 66 : 40, b: (i % 2 ? 16 : 8) * d, sy: 0.88 }, 1.5);
      if (i % 2) {
        S.pat();
        r.burst("bit", 5, () => off(r, c, 0, 4, { vx: -d * rnd(20, 130), vy: rnd(-190, -90), g: 520, vr: 300, col: "#8f6a42", s: rnd(0.9, 1.5), life: 0.8 }));
      }
      yield r.w8(170);
    }
    c.gone = true;
    const j = put(r, x, r.fl + 8, [16, 14, 16, 16], (g, a) => {
      g.glow("", 0, 0, 20, "#8cf0ff", 0.4);
      solid(g, "M-11 -4L-6 -11H6L11 -4L0 11Z", "#7fe0ff", 1.6, 0.95);
      g.path("M-11 -4H11M-4 -4L0 11L4 -4M-6 -11L-4 -4L0 -11L4 -4L6 -11", "", WH, 1.2, 0.8);
    }, { k: 0.3 });
    slide(r, j, "k", 1.1, 200, spring2);
    yield arc(r, j, r.m.x + 28 * d, r.fl + 74, 20, 400);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1.04, gy: -3 });
    glad(r, { gx: 5 * d });
    r.burst("twinkle", 5, () => off(r, j, rnd(-16, 16), rnd(-12, 16), { vy: -10, s: 1, life: 0.7 }));
    yield r.w8(900);
    j.leave(r);
  },
  // Its hat has taken the later one.
  *cowboy(r, d) {
    if (!r.hat.kind) return void (yield* FLOURISH.duelist(r));
    r.hat.at = 1;
    r.hat.up = 0.5;
    r.hat.fall = -Math.sqrt(1800 * clamp(r.Hh - r.fl - 130, 50, 260));
    r.to({ gx: 6 * d, gy: 0, oL: 0.6, oR: 0.6, b: -3 * d });
    yield r.w8(320);
    r.to({ gx: 0, gy: -4 });
    // One step to the left. It does not look up. It never looks up.
    yield r.tw("x", clamp(r.m.x + 7 * d, r.lo, r.hi), 160);
    r.to({ gy: 0, oL: 0.5, oR: 0.5 });
    yield* until(r, () => r.hat.up <= 0, 2200);
    S.pat();
    r.kick({ sy: -2 });
    yield* FLOURISH.duelist(r);
  },
  // It had one in the pan.
  *chef(r, d) {
    const c = put(r, r.m.x - 8, Math.min(r.Hh + 20, r.fl + 380), [26, 10, 26, 10], (g) => {
      g.oval(0, 2, 24, 6, "#a8673c", "#7a4a20", 1.6, 1);
      g.oval(0, 0, 24, 6, "#e9b45f", "", 0, 1);
      g.oval(-4, -1, 8, 2.4, "#fff3bf", "", 0, 0.9);
    }, { k: 1 });
    r.to({ gy: -7, oL: 1.3, oR: 1.3 });
    const tall = r.hat.kind ? 36 : 2;
    yield falls5(r, c, r.fl + 80 + tall);
    r.hat.vy = 60;
    r.hat.y = 8;
    r.kick({ sy: -4 });
    c.move = (a) => {
      a.x = crownOf(r)[0] + 2 + r.v.b * 0.5;
      a.y = crownOf(r)[1] + tall * r.v.sy;
      a.rot = -8 + r.v.b;
    };
    r.to({ oL: 0.02, oR: 0.02, sy: 0.94 });
    yield r.w8(520);
    // It tastes better from up there.
    r.to({ ex: -20, ey: -20, ear: 1.1, oL: 0.9, oR: 0.9, sy: 1 });
    yield r.w8(300);
    c.move = null;
    r.to({ ex: -24, ey: 56, ear: 0.6 });
    slide(r, c, "k", 0.6, 240);
    yield arc(r, c, r.m.x + 2, r.fl + 24, 8, 260);
    S.crush();
    c.gone = true;
    r.burst("crumb", 7, () => ({ x: 60 + rnd(-8, 8), y: 86, vx: rnd(-60, 60), vy: rnd(-70, 0), g: 420, s: 0.9, life: 0.6 }));
    r.to({ ex: 0, ey: 0, oL: 0, oR: 0, c: -1, bl: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: i % 2 ? 1.8 : -1.8 });
      yield r.w8(150);
    }
    yield r.w8(300);
  },
  // Still got it!
  *grandpa(r, d) {
    r.to({ sy: 1.1, brow: 0.4, lx: -5, rx: 5, oL: 0.9, oR: 0.9 }, 1.4);
    yield r.w8(520);
    r.jump(190);
    yield r.w8(430);
    r.squeeze = true;
    r.fx("crack", { x: 30, y: 66, vx: -20, vy: -20, s: 1.1, life: 0.6 });
    r.to({ b: 17 * d, sy: 0.86, lx: 0, rx: 0, brow: -0.4 });
    yield r.w8(900);
    r.squeeze = false;
    // Has anybody seen that?
    r.to({ oL: 0.6, oR: 0.6, brow: 0 });
    yield* looksAround(r, 260);
    r.to({ b: 0, sy: 1 });
    r.fx("note", { x: 40, y: 40, vx: -14, vy: -24, sway: 5, s: 0.8, life: 1 });
    yield r.w8(500);
  },
  // Not one stitch has been dropped.
  *grandma(r, d) {
    yield* FLOURISH.curtsy(r);
    // Only the wool has gone on. It has a hold of the other end.
    const x0 = r.m.x + 22 * d,
      far = clamp(x0 + 96 * d, 16, r.U - 16) - x0,
      b = put(r, x0, r.fl + 34, [12, 12, 12, 12], (g, a) => {
        const to = r.m.x + 20 * d - a.x;
        g.path(`M0 8Q${f1(to * 0.5)} ${f1(10 - a.taut * 16)} ${f1(to)} ${f1(a.y - r.fl - 24)}`, "", "#8d6ab0", 2.2, 1);
        g.turn(a.x * 5.7, 0, 0);
        knob(g, 0, 0, 10.5, 10.5, "#b48fd6", 2.2, 0.95);
        g.path("M-8 -5Q0 -10 8 -5M-10 0Q0 -5 10 0M-8 6Q0 1 8 6M-4 -9Q-8 0 -4 9M5 -8Q9 0 5 8", "", "#8d6ab0", 1.4, 0.9);
      }, { taut: 0, k: 1, d: 1, sudden: true });
    r.to({ gx: 6 * d, gy: 6, oL: 1.2, oR: 1.2, sy: 1 });
    S.pat();
    yield slide(r, b, "y", r.fl + 11, 200, inn);
    slide(r, b, "taut", 0.2, 800);
    yield slide(r, b, "x", x0 + far, 800, out);
    yield r.w8(250);
    r.to({ oL: 0.7, oR: 0.7 });
    for (let i = 0; i < 4; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 56, b: 6 * d });
      yield r.w8(130);
      r.to({ [d > 0 ? "ex" : "ax"]: 6 * d, [d > 0 ? "ey" : "ay"]: 40, b: -5 * d });
      slide(r, b, "taut", 1, 90);
      S.pat();
      yield slide(r, b, "x", x0 + far * (0.75 - 0.25 * i) + (i === 3 ? 10 * d : 0), 210, ease);
      slide(r, b, "taut", 0.3, 90);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 4 * d });
    yield r.w8(500);
    b.leave(r);
  },
  // As if it had been meant that way.
  *bow(r, d) {
    r.to({ sy: 1.12, ex: 4, ey: -12, ear: 1.1, lx: -3, rx: 3 });
    r.tw("turn", 4 * d, 1000, ease);
    for (let i = 0; i < 7; i++) {
      r.hat.vx = 240;
      if (i % 2) r.fx("twinkle", { x: 60 + rnd(-34, 34), y: rnd(20, 90), vy: -8, s: 1, life: 0.6 });
      yield r.w8(130);
    }
    r.m.turn = 0;
    r.to({ ex: 0, ey: 0, lx: 0, rx: 0 });
    yield* FLOURISH.curtsy(r);
  },
  // Everything green.
  *coder(r, d) {
    const c = put(r, r.m.x, Math.min(r.fl + 122, r.Hh - 24), [20, 20, 20, 20], (g, a) => {
      g.oval(0, 0, 16, 16, "#ffffff", "#2f9e62", 3, 1);
      const p = a.done4;
      g.path(`M-8 0L${f1(-8 + 6 * Math.min(1, p * 2))} ${f1(6 * Math.min(1, p * 2))}` + (p > 0.5 ? `L${f1(-2 + 11 * (p * 2 - 1))} ${f1(6 - 12 * (p * 2 - 1))}` : ""), "", "#2f9e62", 4.4, 1);
    }, { done4: 0.05, k: 0.1 });
    r.to({ gx: 0, gy: 5, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    slide(r, c, "k", 1, 200, spring2);
    r.to({ gy: -7, oL: 1.1, oR: 1.1 });
    yield r.w8(300);
    yield slide(r, c, "done4", 1, 330);
    S.pat();
    // At the first attempt. It does not trust that.
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 1.2 });
    yield r.w8(700);
    glad(r);
    yield r.w8(400);
    c.leave(r);
  },
  // With all of its small change.
  *economist(r, d) {
    r.to({ sy: 1.04, oL: 0.7, oR: 0.7 });
    r.burst("coin", 9, () => ({ x: 60 + rnd(-30, 30), y: 60 + rnd(-20, 30), vx: rnd(-140, 140), vy: rnd(-260, -120), g: 620, s: rnd(0.8, 1.1), life: 1 }));
    yield r.w8(250);
    yield* FLOURISH.deals(r);
  },
  // There are judges for that. There is one judge.
  *socrates(r, d) {
    r.to({ sy: 1.08, ex: 6, ey: -14, ear: 1.3, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    const s = r.m.x > r.U / 2 ? 1 : -1;
    if (r.fl !== r.base) {
      r.fx("ask", { x: 74, y: 2, vy: -14, s: 1.1, life: 1 });
      return void (yield r.w8(900));
    }
    const b = bones(r, edgeOf(r, s), { d: -s });
    r.to({ ex: 0, ey: 0, gx: 6 * s });
    yield arrives(r, b, r.m.x + 104 * s, 1900);
    const t = put(r, b.x, r.base + 80, [30, 60, 30, 34], (g, a) => {
      g.path("M0 12V40", "", "#5b4b40", 4.4, 1);
      g.path("M0 12V40", "", "#c99a68", 2.6, 1);
      g.oval(0, 0, 21, 21, "#fbf6e6", "#8f5f3c", 2.4, 1);
      g.save();
      g.size(0.8, 0.8);
      drawThumb(g, a);
      g.restore();
    }, { down4: 0.5, wags: 1, k: 0.1, d: 1 });
    t.move = (a) => {
      const [x, y] = b.hand();
      a.x = x;
      a.y = y + 32;
    };
    slide(r, t, "k", 1, 200, spring2);
    b.to({ rg: 1, rx: 24, ry: 66, lid: 0.4 });
    yield r.w8(700);
    // It thinks about it. For as long as it can be bothered to.
    t.wags = 0;
    yield slide(r, t, "down4", 1, 240, spring2);
    S.pat();
    r.to({ brow: -0.7, oL: 1.2, oR: 1.2, sy: 0.92, ear: -0.4 });
    r.fx("ask", { x: 60 + 20 * s, y: 2, vy: -14, s: 1.2, life: 1 });
    yield r.w8(900);
    // Oh, all right.
    yield* sighs(r, b);
    b.to({ rg: 1, rx: 24, ry: 66, lid: 0.3 });
    yield slide(r, t, "down4", 0, 260, spring2);
    S.pat();
    r.to({ brow: 0 });
    glad(r, { gx: 5 * s, sy: 1.05, ear: 1 });
    r.jump(150);
    yield r.w8(800);
    t.leave(r);
    b.leave(r);
  },
};
// After it has come down on its feet. Returns whether it has done something about that.
function* lands2(r, d) {
  const f = r.form || r.air ? null : COMES_DOWN[dressed.name];
  if (!f || (!fated("lands") && Math.random() > 0.5)) return false;
  yield* f(r, d);
  rest(r);
  return true;
}
// Only that, without anything to come down from.
CLIPS.arrival = function* (r) {
  yield* lands2(r, r.m.x > r.U / 2 ? -1 : 1);
};

// ---- cake ----

// month * 100 + day, who has something to celebrate, and what is on top of it. "": everybody.
const FEASTS = [
  [1219, "", "tab"], // the day of the very first version
  [106, "detective", "glass2"],
  [308, "bow", "mimosa"],
  [314, "professor", "pie"],
  [315, "caesar", "fork2"],
  [401, "", "frog4"],
  [404, "coder", "none4"], // not found
  [421, "centurion", "column"],
  [421, "caesar", "column"],
  [428, "hero", "star"],
  [621, "zeus", "bolt"],
  [720, "astronaut", "moon2"],
  [725, "cowboy", "star"],
  [913, "coder", "screen2"],
  [919, "pirate", "skull"],
  [1002, "grandpa", "flowers"],
  [1002, "grandma", "flowers"],
  [1020, "chef", "whisk"],
  [1031, "wizard", "pumpkin2"],
  [1031, "economist", "piggy2"],
  [1104, "pharaoh", "pyramid2"],
  [1119, "socrates", "ask2"],
  [1205, "ninja", "shuriken"],
];
const feast3 = { had: 0 };
// Whether today is one of those days, for whoever Tab is today. What it has had already it does not have again.
function feastNow() {
  const n = day.month * 100 + day.day;
  if (!day.known || !day.dress || feast3.had === n) return null;
  return FEASTS.find(([d, who]) => d === n && (who === "" || who === dressed.name)) || null;
}
const TOPPING = {
  tab: (g) => { g.save(); g.move(0, -12); g.size(0.7, 0.7); drawFace2(g, ""); g.restore(); },
  glass2: (g) => { g.path("M7 -8L15 0", "", "#5b4b40", 6, 1); g.path("M7 -8L15 0", "", "#a5744a", 3.6, 1); g.oval(-2, -18, 12, 12, "#cfe8ff", "#5b6178", 3, 0.95); g.path("M-9 -20Q-7 -26 -1 -26", "", WH, 2, 0.9); },
  piggy2: (g) => { solid(g, "M-9 -4V1H-5V-3M6 -4V1H10V-4", "#f08fa8", 1.4, 1); solid(g, "M-16 -12Q-16 -23 -1 -23Q8 -23 12 -17L16 -17V-9L12 -8Q9 -2 -1 -2Q-15 -2 -16 -12Z", "#ffb3c4", 2, 0.95); g.path("M4 -22L9 -28L11 -20Z", "#f08fa8", "#b0607a", 1, 1); g.oval(8, -15, 1.5, 1.9, INK, "", 0, 1); g.path("M-6 -22H1", "", "#8a3f58", 2.2, 1); g.path("M-16 -13Q-21 -14 -19 -18", "", "#f08fa8", 2, 1); g.oval(-3, -28, 5, 5, "#ffd84d", "#c98a12", 1.4, 1); },
  mimosa: (g) => { g.path("M0 0Q-2 -14 -10 -22M0 0Q2 -16 8 -26M0 0V-20", "", "#5f8f4a", 2, 1); for (const [x, y] of [[-11, -23], [-6, -17], [-12, -16], [0, -22], [1, -14], [8, -27], [12, -21], [6, -18], [4, -30], [-4, -28]]) g.oval(x, y, 3.4, 3.4, "#ffe14d", "#d8a51e", 0.8, 1); },
  pie: (g) => { g.oval(0, -14, 14, 14, "#e9b45f", "#a8673c", 2.4, 1); g.path("M0 -14H14M0 -14L10 -24", "", "#7a4a20", 1.8, 1); g.path("M0 -14L13.6 -16.4Q13 -20.6 10 -24Z", "#fff3d6", "#a8673c", 1, 1); },
  fork2: (g) => { g.path("M0 0V-16M-5 -26V-19Q-5 -16 0 -16Q5 -16 5 -19V-26M0 -26V-16", "", "#5b6178", 4.4, 1); g.path("M0 0V-16M-5 -26V-19Q-5 -16 0 -16Q5 -16 5 -19V-26M0 -26V-16", "", "#dfe4ee", 2.4, 1); g.oval(6, -4, 5, 4, "#8fbf5a", "#5b8a34", 1.2, 1); },
  column: (g) => { solid(g, "M-8 0V-22H8V0Z", "#f3efe4", 1.6, 0.95); solid(g, "M-11 -22H11V-27H-11ZM-11 0H11V-4H-11Z", "#e2dccb", 1.2, 0.95); g.path("M-4 -5V-21M0 -5V-21M4 -5V-21", "", "#c9c0a8", 1.4, 0.9); },
  star: (g) => { g.path("M0 0V-10", "", "#a5744a", 2.4, 1); g.path(STAR5(0, -18, 2.4), "#ffd84d", "#c98a12", 1.8, 1); },
  bolt: (g) => solid(g, "M5 -30L-8 -13H-1L-5 0L8 -17H1L8 -30Z", "#ffe37c", 1.8, 0.95),
  moon2: (g) => { g.oval(0, -11, 12, 11, "#dfe4ee", "#8d95a6", 1.8, 1); g.oval(-4, -14, 2.8, 2.4, "#b9c0d0", "", 0, 1); g.oval(4, -8, 3.4, 2.8, "#b9c0d0", "", 0, 1); g.path("M2 -21V-37", "", "#5b6178", 3, 1); g.path("M2 -21V-37", "", "#dfe4ee", 1.6, 1); g.path("M3 -37H15V-28H3Z", "#5f8ddb", "", 0, 1); },
  screen2: (g) => { solid(g, "M-14 -5V-25H14V-5Z", "#2d3150", 1.8, 0.95); g.path("M-9 -20H-1M-6 -15.6H6M-6 -11H2", "", "#5fe0b0", 2, 1); g.path("M-16 0H16L13 -5H-13Z", "#4a5078", "", 0, 1); },
  skull: (g) => { g.oval(0, -18, 10, 9, "#f3f0e6", "#8d8878", 1.6, 1); g.path("M-5 -11H5V-5H-5Z", "#f3f0e6", "", 0, 1); g.oval(-4, -18, 2.6, 3, INK, "", 0, 1); g.oval(4, -18, 2.6, 3, INK, "", 0, 1); g.path("M-13 -6L13 1M13 -6L-13 1", "", "#f3f0e6", 3, 1); },
  flowers: (g) => { g.path("M-6 0Q-8 -12 -10 -18M0 0V-24M6 0Q8 -12 10 -17", "", "#5f8f4a", 2, 1); [[-10, -20, "#ff8fa6"], [0, -27, "#ffd84d"], [10, -19, "#a88be0"]].forEach(([x, y, c]) => { for (let i = 0; i < 5; i++) g.oval(x + Math.cos(i * 1.257) * 4.4, y + Math.sin(i * 1.257) * 4.4, 3, 3, c, "", 0, 1); g.oval(x, y, 2.4, 2.4, "#fff3bf", "", 0, 1); }); },
  whisk: (g) => { g.path("M0 0V-12", "", "#a5744a", 4, 1); g.path("M0 -12Q-10 -20 0 -32Q10 -20 0 -12M0 -12Q-4 -22 0 -32Q4 -22 0 -12", "", "#8d95a6", 1.8, 1); },
  pumpkin2: (g) => { solid(g, "M0 -22Q-6 -26 -12 -20Q-19 -12 -12 -3Q0 2 12 -3Q19 -12 12 -20Q6 -26 0 -22Z", "#f0923c", 2, 0.95); g.path("M-7 -15L-3 -13L-8 -11ZM7 -15L3 -13L8 -11ZM-8 -7Q0 -1 8 -7L5 -5L2 -7L0 -4L-2 -7L-5 -5Z", "#5b2f12", "", 0, 1); g.path("M0 -22Q1 -27 5 -28", "", "#5f8f4a", 3, 1); },
  pyramid2: (g) => { solid(g, "M-18 0L0 -28L18 0Z", "#ecd5a0", 1.8, 0.95); g.path("M0 -28L18 0H7Z", "#d8b878", "", 0, 0.8); g.path("M-12 -9H12M-6 -18H6", "", "#b89457", 1.3, 0.9); },
  ask2: (g) => { g.save(); g.size(0.95, 0.95); drawQuestion(g, { straight2: 0 }); g.restore(); },
  shuriken: (g, a) => { g.save(); g.move(0, -17); g.turn(a.age * 60, 0, 0); g.path("M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z", "#8d95a6", "#3a3d45", 1.8, 1); g.oval(0, 0, 3, 3, "#2a2f45", "", 0, 1); g.restore(); },
};
// What comes out of a cake on the wrong day. up6: how far it is out.
function drawFrog4(g, a) {
  const h = 6 + 46 * a.up6,
    q = a.sways6;
  let c = "M0 0";
  for (let i = 1; i <= 6; i++) c += `Q${f1((i % 2 ? 11 : -11) + (q * i) / 6)} ${f1((-h * (i - 0.5)) / 6)} ${f1((q * i) / 6)} ${f1((-h * i) / 6)}`;
  g.path(c, "", "#5b6178", 3.4, 1);
  g.path(c, "", "#c9cfdd", 1.6, 1);
  g.move(q, -h);
  g.turn(q * 0.9, 0, 0);
  solid(g, "M-17 0L-9 -13H9L17 0L10 8H-10Z", "#7cc46a", 2, 0.95);
  g.path("M-9 -13L0 -2L9 -13M-17 0L0 -2L17 0M0 -2V8", "", "#4f8f45", 1.2, 0.9);
  for (const s of [-1, 1]) {
    solid(g, `M${8 * s} -12L${13 * s} -21L${3 * s} -19Z`, "#7cc46a", 1.4, 0.95);
    g.oval(8 * s, -17, 2.4, 2.8, INK, "", 0, 1);
    g.oval(8 * s + 0.8, -18, 0.8, 0.8, WH, "", 0, 1);
  }
  g.path("M-6 3Q0 7 6 3", "", "#2f5a2c", 1.6, 1);
}
// A plate, and what ought to be on it.
function drawNoCake(g, a) {
  g.path("M-46 -2H46", "", "#8fa2d8", 6, 1);
  g.path("M-46 -2H46", "", "#f4f7ff", 3.6, 1);
  const n = Math.floor(a.age * 3) % 2;
  for (const [x0, y0, x1, y1] of [[-38, -26, -24, -26], [-24, -26, -24, -44], [-24, -44, 24, -44], [24, -44, 24, -26], [24, -26, 38, -26], [38, -26, 38, -5], [-38, -26, -38, -5]]) {
    const l = Math.hypot(x1 - x0, y1 - y0);
    let c = "";
    for (let q = n * 3; q < l - 1; q += 8) c += `M${f1(mix(x0, x1, q / l))} ${f1(mix(y0, y1, q / l))}L${f1(mix(x0, x1, Math.min(1, (q + 4) / l)))} ${f1(mix(y0, y1, Math.min(1, (q + 4) / l)))}`;
    g.path(c, "", "#dfe6fb", 1.8, 0.9 * a.seen4);
  }
  for (const [x, y] of [[-20, -5], [4, -5.4], [17, -5]]) g.oval(x, y, 1.6, 1.2, "#e9b45f", "", 0, 1);
}
// Two floors, cream, and a candle on each side. lit8: how many still burn. eaten: how many pieces are gone.
function drawCake2(g, a) {
  g.path("M-46 -2H46", "", "#8fa2d8", 6, 1);
  g.path("M-46 -2H46", "", "#f4f7ff", 3.6, 1);
  const w = 38 - a.eaten * 9;
  solid(g, `M-38 -4V-26H${f1(w)}V-4Z`, "#ffd3dd", 3, 0.95);
  g.path(`M-38 -14H${f1(w)}`, "", "#ff8fa6", 3, 0.95);
  let c = `M-38 -26`;
  for (let x = -38; x < w - 1; x += 9.5) c += `Q${f1(x + 4.7)} ${x % 19 ? -14 : -18} ${f1(Math.min(w, x + 9.5))} -26`;
  g.path(c + "Z", "#fffaf0", "#e6b8c4", 1, 1);
  if (a.eaten < 2) {
    solid(g, "M-24 -26V-44H24V-26Z", "#ffe9c8", 2.4, 0.95);
    g.path("M-24 -44Q-18 -34 -12 -44Q-6 -36 0 -44Q6 -34 12 -44Q18 -36 24 -44Z", "#fffaf0", "#e6c79c", 1, 1);
  }
  for (const [i, x] of [-31, 31].entries()) {
    if (x > w) continue;
    g.path(`M${x} -26V-40`, "", i ? "#5f8ddb" : "#5fb07a", 4, 1);
    if (a.lit8 > i) {
      const q = Math.sin(a.age * 13 + i) * 1.2 + (a.puffs || 0) * 5;
      g.glow("", x, -46, 14, "#ffb35c", 0.7);
      g.path(`M${x} -41Q${x - 3.6} -45 ${f1(x + q)} -52Q${x + 3.6} -45 ${x} -41Z`, "#ffd84d", "#ff9d3c", 1, 1);
    }
  }
  if (a.eaten < 1) {
    g.save();
    g.move(0, -44);
    a.top3(g, a);
    g.restore();
  }
}
// The first of April.
function* leapsOut(r, d, c, all) {
  yield r.w8(350);
  // Something is ticking in there.
  for (let i = 0; i < 4; i++) {
    c.shake = 2.4;
    S.pat();
    r.to({ gx: 7 * d, gy: 3, oL: 0.8 + i * 0.15, oR: 0.8 + i * 0.15 });
    yield r.w8(230 - i * 30);
  }
  c.top3 = () => {};
  const f = put(r, c.x, c.y + 44, [22, 4, 22, 84], drawFrog4, { up6: 0, sways6: 0, d: 1, sudden: true });
  f.move = (a) => {
    a.sways6 = Math.sin(a.age * 11) * 13 * Math.exp(-a.age * 0.9);
  };
  slide(r, f, "up6", 1, 300, spring2);
  S.crush();
  r.burst("crumb", 10, () => off(r, c, rnd(-14, 14), 50, { vx: rnd(-150, 150), vy: rnd(-220, -80), g: 480, s: 1.1, life: 0.9 }));
  startled(r, { gx: 6 * d });
  r.jump(230);
  yield r.w8(420);
  // Everybody else had known.
  for (let i = 0; i < 4; i++) {
    for (const a of all) a.sqV = i % 2 ? 2.4 : -2.4;
    if (i % 2) r.burst("note", 2, (n) => off(r, all[(i + n) % 3], 0, 56, { vx: rnd(-14, 14), vy: -24, sway: 5, s: 0.9, life: 1 }));
    if (i === 1) r.to({ oL: 0.6, oR: 0.6, brow: 0.3 });
    if (i === 2) glad(r, { gx: 5 * d });
    yield r.w8(230);
  }
  for (let i = 0; i < 3; i++) {
    r.kick({ sy: i % 2 ? 2 : -2 });
    yield r.w8(150);
  }
  yield slide(r, f, "up6", 0, 260);
  f.gone = true;
}
// Somebody has looked for something, and it was not there.
function* notFound(r, d, X, all) {
  const [k, m, p] = all,
    c = put(r, X, r.base, [52, 6, 52, 50], drawNoCake, { seen4: 1, d: 1 });
  yield grows(r, c, 300);
  startled(r, { gx: 6 * d });
  yield r.w8(400);
  for (const a of all) {
    a.sqV = 3;
    a.joy = true;
    a.glad = 1;
  }
  cheers2(r, 26);
  glad(r, { gx: 5 * d, bl: 0.6 });
  yield r.w8(1000);
  // Now they have seen it, too.
  r.to(pose({ oL: 1.4, oR: 1.4, gx: 6 * d, gy: 5 }));
  for (const a of all) {
    a.joy = false;
    a.glad = 0;
    a.sees = [X, r.base];
    a.sqV = -2;
  }
  r.fx("ask", { x: 66, y: 2, vy: -14, s: 1.2, life: 1 });
  yield r.w8(900);
  r.to({ ex: -14, ey: 4, ear: 0.7, oL: 0.6, oR: 0.6, brow: 0.3 });
  yield r.w8(600);
  // It takes the thing apart, one possibility after the other.
  r.to({ ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 44, b: 8 * d, brow: 0 });
  for (let i = 0; i < 3; i++) {
    c.shake = 1.6;
    S.pat();
    yield r.w8(260);
  }
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  // One of them has grown rounder.
  k.sees = p.sees = [m.x, r.base + 20];
  slide(r, m, "k", 1.34, 320, spring2);
  r.fx("puff", off(r, m, -d * 12, 22, { vx: -d * 22, vy: -14, s: 0.6, grow: 0.5, life: 0.8 }));
  S.pat();
  yield r.w8(500);
  r.to({ gx: 8 * d, gy: 3, oL: 0.45, oR: 0.45, brow: 0.5 });
  yield r.w8(900);
  // There is one piece left. It has kept that one for somebody.
  m.sees = null;
  const s = put(r, m.x, r.base + 26, [14, 8, 14, 16], (g) => {
    solid(g, "M-13 4L13 6V-4L-13 -7Z", "#ffd3dd", 1.8, 0.95);
    g.path("M-13 -7L13 -4L8 -9L-10 -12Z", "#fffaf0", "#e6b8c4", 1.2, 1);
    g.path("M-13 -1L13 1.4", "", "#ff8fa6", 2, 0.95);
    g.oval(-2, -12, 3, 3, "#d8394f", "#a02638", 1, 1);
  }, { k: 0.1, d: 1 });
  slide(r, s, "k", 1, 220, spring2);
  yield r.w8(300);
  r.to({ brow: 0, oL: 1.1, oR: 1.1 });
  yield arc(r, s, r.m.x + 20 * d, r.fl + 34, 44, 620);
  r.fx("heart", off(r, m, 0, 44, { vy: -22, sway: 5, s: 0.8, life: 1.2 }));
  yield r.w8(350);
  S.crush();
  s.gone = true;
  r.burst("crumb", 7, () => ({ x: 60 + 18 * d + rnd(-8, 8), y: 80, vx: rnd(-60, 60), vy: rnd(-70, 0), g: 420, s: 0.9, life: 0.6 }));
  glad(r, { gx: 5 * d, bl: 0.7 });
  slide(r, c, "seen4", 0, 300);
  for (const a of all) {
    a.joy = true;
    a.glad = 1;
    a.sees = null;
  }
  for (let i = 0; i < 3; i++) {
    r.kick({ sy: i % 2 ? 1.8 : -1.8 });
    yield r.w8(170);
  }
  warms(0.1);
  yield r.w8(900);
  slide(r, m, "k", 1, 600);
  c.leave(r);
  all.forEach((a, i) => r.later(i * 140, () => a.leave(r)));
  rest(r);
}
// It had completely forgotten. Everybody else had not.
CLIPS.feast = function* (r) {
  const q = feastNow() || FEASTS.find(([, , t]) => t === told.force) || FEASTS.find(([, who]) => who === dressed.name) || FEASTS[0];
  told.force = "";
  feast3.had = day.month * 100 + day.day;
  const d = yield* stage(r, 320),
    X = r.m.x + 92 * d,
    kind = q[2];
  // It is only looking out of the window.
  r.to({ gx: -6 * d, gy: -3, oL: 0.7, oR: 0.7 });
  const all = [
    cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.3 }),
    mouse(r, edgeOf(r, d) + 40 * d, r.base, { d: -d, sits: 0.3 }),
    pup(r, edgeOf(r, d) + 90 * d, r.base, { d: -d, sits: 0.3, k: 0.86 }),
  ];
  for (const [i, a] of all.entries()) {
    // On tiptoe, one behind the other.
    slide(r, a, "x", clamp(X + [66, 108, 156][i] * d, 24, r.U - 24), clamp(Math.abs(a.x - X) * 2.4, 1100, 2300) + i * 130, glide);
    const [x, y, k] = [[0, -9, 0.42], [0, -7, 0.27], [-1, -9, 0.46]][i];
    a.onHead = a.wears = (g) => { g.move(x, y); g.size(k, k); HATS.party(g, 0); };
  }
  yield r.w8(1500);
  if (kind === "none4") return void (yield* notFound(r, d, X, all));
  const c = put(r, X, r.base, [52, 6, 52, 92], drawCake2, { lit8: 2, eaten: 0, top3: TOPPING[kind] || TOPPING.tab, d: 1 });
  yield grows(r, c, 300);
  r.fx("note", off(r, all[0], 0, 70, { vy: -20, sway: 5, s: 1, life: 1 }));
  yield r.w8(200);
  startled(r, { gx: 6 * d });
  yield r.w8(500);
  // Surprise!
  for (const a of all) {
    a.sqV = 3;
    a.joy = true;
    a.glad = 1;
  }
  cheers2(r, 26);
  S.land(0.4);
  glad(r, { gx: 5 * d, bl: 0.6 });
  yield r.w8(900);
  for (let i = 0; i < 3; i++) {
    r.burst("note", 2, (n) => off(r, all[(i + n) % 3], 0, 56, { vx: rnd(-14, 14), vy: -22, sway: 5, s: 0.9, life: 1.1 }));
    all[i].sqV = 2;
    r.to({ b: i % 2 ? 4 : -4 });
    yield r.w8(430);
  }
  // One may wish for something. It closes its eyes for that.
  r.to({ oL: 0, oR: 0, c: 0.4, b: 0, sy: 1.04, bl: 0.3 });
  yield r.w8(800);
  r.to({ sy: 1.12, b: -6 * d });
  yield r.w8(300);
  r.to({ sy: 0.92, b: 13 * d, oL: 0.05, oR: 0.05 }, 1.7);
  S.glide();
  slide(r, c, "puffs", d, 160);
  r.burst("puff", 4, (i) => ({ x: 60 + 34 * d, y: 62 + (i - 1.5) * 4, vx: (110 + i * 24) * d, vy: (i - 1.5) * 10, s: 0.7, grow: 0.6, life: 0.6 }));
  yield r.w8(230);
  c.lit8 = 0;
  for (const x of [-31, 31]) r.fx("puff", off(r, c, x, 48, { vy: -20, s: 0.5, grow: 0.5, life: 0.9 }));
  S.pat();
  r.to({ b: 0, sy: 1.04 });
  glad(r, { gx: 5 * d });
  cheers2(r, 18);
  for (const a of all) a.sqV = 3;
  if (kind === "frog4") yield* leapsOut(r, d, c, all);
  else yield r.w8(800);
  // Everybody gets a piece. The mouse gets one that is larger than itself.
  for (let i = 0; i < 4; i++) {
    c.eaten = i + 1;
    c.sqV = -1;
    S.crush();
    r.burst("crumb", 6, () => off(r, c, rnd(-20, 30), rnd(8, 40), { vx: rnd(-70, 70), vy: rnd(-70, 0), g: 420, s: 0.9, life: 0.7 }));
    r.to({ oL: 0.1, oR: 0.1, sy: i % 2 ? 1.02 : 0.96 });
    for (const a of all) a.sqV = i % 2 ? 1.4 : -1.4;
    yield r.w8(330);
  }
  glad(r, { gx: 4 * d, bl: 0.8 });
  r.burst("heart", 3, (i) => ({ x: 40 + i * 20, y: 16, vy: -26, sway: 5, s: 1, life: 1.4 }));
  warms(0.1);
  yield r.w8(1000);
  c.leave(r);
  all.forEach((a, i) => r.later(i * 140, () => a.leave(r)));
  rest(r);
};
