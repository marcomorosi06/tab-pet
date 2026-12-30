// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Every animation. A clip is either a list of [time in ms, action] or a generator.

// Shaken, it makes itself small and keeps its eyes wide open.
const rest = (r) => r.to(r.nerves > Clock.now ? Object.assign({}, REST, { sy: 0.93, oL: 1.18, oR: 1.18, ear: 0.3 }) : mood()),
  shake = (at, n, a, gap = 85) =>
    Array.from({ length: n }, (_, i) => [at + i * gap, (r) => r.to({ b: (i % 2 ? -a : a) * (1 - (i / n) * 0.6) })]);
// ---- the light bulb over its head ----

// Stands there dark for a moment, stutters, and is on. The wire stays red a little longer than there is light.
function* lightUp(r, o = {}) {
  r.setProp("bulb");
  yield r.w8(o.quick ? 120 : 240);
  for (const [lit, ms] of o.quick ? [[0.5, 40], [0.05, 60]] : [[0.3, 40], [0, 90], [0.6, 50], [0.1, 130], [0.45, 40], [0.05, 60]]) {
    r.m.lit = lit;
    r.m.hot = Math.max(lit, 0.35);
    yield r.w8(ms);
  }
  yield* blaze(r);
}
function* blaze(r) {
  r.m.hot = 1;
  r.burst("mote", 9, () => ({ x: 56 + rnd(-46, 46), y: rnd(-58, 24), vx: rnd(-7, 7), vy: rnd(-16, -4), sway: 5, s: rnd(0.6, 1.3), life: rnd(1.2, 2.4) }));
  yield r.tw("lit", 1.35, 70, out);
  r.tw("lit", 1, 320);
}
function* lightOff(r) {
  yield r.tw("lit", 0, 130);
  yield r.tw("hot", 0.3, 300);
  r.tw("hot", 0, 300);
  r.to({ pr: 0 });
}
const eureka = (r) => {
  r.to({ oL: 1.35, oR: 1.35, ear: 1.1, b: 0, t: 0, gx: 0, gy: -5 });
  r.jump(200);
};
const BULBS = {
  *plain(r) {
    yield* lightUp(r);
    eureka(r);
    yield r.w8(1500);
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(500);
    yield* lightOff(r);
    yield r.w8(250);
  },
  // A loose contact. Helps a little.
  *loose(r) {
    r.setProp("bulb");
    r.to({ oL: 1.2, oR: 1.2, ear: 0.6, b: 0, t: 0, gx: -1, gy: -7 });
    yield r.w8(380);
    for (const lit of [0.35, 0, 0.5, 0.08, 0.22, 0]) {
      r.m.lit = lit;
      r.m.hot = 0.45;
      yield r.w8(rnd(50, 150));
    }
    r.tw("hot", 0, 500);
    yield r.w8(520);
    r.to({ oL: 0.7, oR: 1, brow: 0.6 });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      // Knocks on it with the folded corner.
      r.to({ ear: 1.3, ex: -22, ey: -16 });
      yield r.w8(130);
      r.kick({ pr: -1.6 });
      S.pat();
      if (i < 2) {
        r.m.lit = 0.5 + i * 0.2;
        r.m.hot = 0.8;
        yield r.w8(70);
        r.m.lit = 0.05;
        yield r.w8(60);
        r.tw("lit", 0, 60);
        r.tw("hot", 0, 400);
      }
      r.to({ ex: 0, ey: 0, ear: 0.9 });
      if (i < 2) yield r.w8(330);
    }
    r.to({ brow: 0 });
    yield* blaze(r);
    eureka(r);
    yield r.w8(1500);
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(500);
    yield* lightOff(r);
    yield r.w8(250);
  },
  // Too good an idea.
  *burst(r) {
    yield* lightUp(r);
    eureka(r);
    yield r.w8(700);
    r.to({ oL: 1.5, oR: 1.5, sy: 0.94, gy: -7 });
    for (let i = 0; i < 9; i++) {
      r.m.lit = 1.05 + i * 0.09 + (i % 2 ? 0.16 : 0);
      r.kick({ pr: i % 2 ? 0.5 : -0.5 });
      yield r.w8(80 - i * 4);
    }
    r.to({ oL: 0, oR: 0, c: 1 });
    r.squeeze = true;
    yield r.tw("lit", 2, 90);
    // That was it.
    const [x, y] = r.propAt || [56, 20];
    r.burst("bit", 14, (i) => ({ x, y: y - 34, vx: rnd(-210, 210), vy: rnd(-260, 10), g: 640, vr: rnd(-600, 600), col: ["#e9efff", "#c9d4ff", "#ffffff", "#ffd873"][i % 4], s: rnd(0.9, 1.8), life: rnd(0.5, 0.9) }));
    r.burst("puff", 3, () => ({ x: x + rnd(-8, 8), y: y - rnd(24, 40), vx: rnd(-14, 14), vy: rnd(-34, -18), s: rnd(0.7, 1), grow: 0.8, life: rnd(0.8, 1.3) }));
    r.m.lit = r.m.hot = 0;
    r.setProp("");
    S.land(0.5);
    r.kick({ sy: -4, ear: 10 });
    r.tw("soot", 0.72, 80);
    yield r.w8(600);
    r.squeeze = false;
    r.to({ oL: 1.2, oR: 1.2, sy: 1, gy: 0, ear: -0.5 });
    yield r.w8(900);
    for (let i = 0; i < 2; i++) {
      r.to({ lid: 0 });
      yield r.w8(90);
      r.to({ lid: 1 });
      yield r.w8(140);
    }
    r.tw("soot", 0, 900);
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 150 : -150 });
      yield r.w8(80);
    }
    // What was it again?
    r.to({ gx: 6, gy: -5, t: 5 });
    yield r.w8(900);
  },
};
const zzz = (r, s = 0.8) =>
  r.fx("z", {
    x: r.m.x > r.U - 110 ? 18 : 88,
    y: 40,
    vx: r.m.x > r.U - 110 ? -11 : 11,
    vy: -20,
    s,
    grow: 1,
    sway: 6,
    rot: -8,
    life: 2.6,
  });
const turn = (r, to, ms = 420) => r.tw("turn", to, ms);
// Landing: one puff on each side. With a direction: a single puff left behind.
const dust = (r, n = 2, d = 0) => {
  const o = (q, s) => ({
    floor: 1,
    x: 60 + q * (44 + (1 - s) * 16),
    vx: q * (46 + (1 - s) * 50),
    vy: 0,
    drag: 3.2,
    s,
    life: 0.5,
  });
  // Dust lies on something: none on a wall or in the air, and none beyond the end of a window.
  if (r.m.y > 6) return;
  const room = (q) => !r.win || (r.m.x + q * 70 > r.win.l() && r.m.x + q * 70 < r.win.l() + r.win.w());
  if (d) return room(-d) && r.fx("dust", o(-d, 0.8));
  for (const q of [-1, 1]) {
    if (!room(q)) continue;
    r.fx("dust", o(q, n > 3 ? 1 : 0.65));
    if (n > 3) r.fx("dust", o(q, 0.5));
  }
};
const sweat = (r, side = -1) => r.bead(side < 0 ? 37 : 86, side < 0 ? 48 : 72, side < 0 ? 84 : 98, { life: 1.3 });
// Goofy walk: rocks from one bottom corner to the other.
function* go(r, x, o = {}) {
  const { v = 62, rate = 9, lean = 4, keep = 0 } = o,
    extra = {};
  for (const k in o) if (k in REST) extra[k] = o[k];
  const d = Math.sign(x - r.m.x) || 1,
    n = Math.abs(x - r.m.x);
  if (n < 3) return;
  r.dir = d;
  r.gait = gaitNow(v, rate);
  if (r.v.ga < 0.05) strides(r, 9);
  r.rate = rate * r.gait.rate;
  r.ph = 0;
  r.to(Object.assign({ gx: 4 * d, b: lean * d, ga: 1 }, extra));
  yield r.tw("x", x, (n / v) * 1000, lin);
  if (!keep) r.to({ ga: 0, b: 0, gx: 0 });
}
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const lasts = (r) => Clock.now < r.until;

// Drops of water from below it.
function splash(r, n, fast = 1, x = 60) {
  r.burst("drop", n, () => ({ x: x + rnd(-30, 30), y: 96 + r.v.h, vx: rnd(-120, 120) * fast, vy: rnd(-230, -90) * fast, g: 640, s: rnd(0.7, 1.3), life: rnd(0.5, 0.9) }));
}
// Sails there, with a bow wave. The bow comes up when it is fast.
function* sail(r, to, ms) {
  const d = Math.sign(to - r.m.x) || 1,
    go = r.tw("x", to, ms);
  r.to({ gx: 7 * d, gy: -1 });
  r.trim = -7 * d;
  for (let i = 0; !go.done; i++) {
    r.fx("drop", { x: 60 + 34 * d, y: 98 + r.v.h, vx: rnd(10, 70) * d, vy: rnd(-110, -50), g: 520, s: rnd(0.5, 0.9), life: 0.5 });
    if (i % 2) r.fx("drop", { x: 60 - 36 * d, y: 102 + r.v.h, vx: -40 * d, vy: -40, g: 400, s: 0.6, life: 0.4 });
    yield r.w8(110);
  }
  r.trim = 0;
  r.to({ gx: 0 });
}
// What can happen at sea. d: the way it is going.
const VOYAGE = {
  // The big one. Up, over the top, and down again.
  *wave(r, d) {
    r.to({ gx: 8 * d, gy: -6, oL: 1.4, oR: 1.4 });
    yield r.tw("swell", 2.4, 900);
    r.trim = -16 * d;
    yield r.tw("deep", -46, 620);
    r.to({ gx: 5 * d, gy: 7, oL: 1.6, oR: 1.6 });
    yield r.w8(230);
    r.trim = 24 * d;
    r.tw("deep", 10, 330, inn);
    yield r.tw("x", clamp(r.m.x + 60 * d, r.lo, r.hi), 330, inn);
    splash(r, 18, 1.5);
    r.trim = 0;
    r.tw("deep", 0, 350, out);
    r.tw("swell", 1, 1100);
    r.squeeze = true;
    yield r.w8(380);
    r.squeeze = false;
    // Once more!
    r.to({ oL: 0, oR: 0, c: -1, gx: 0, gy: 0 });
    yield r.w8(700);
    r.to({ oL: 1, oR: 1 });
  },
  // A fin goes round it. What is below it is rather small.
  *fin(r, d) {
    const y = 78;
    r.fx("fin", { x: 60 + 120 * d, y, vx: -115 * d, vy: 0, life: 1.9 });
    for (let i = 0; i < 12; i++) {
      r.to({ gx: clamp((120 - i * 21) * d, -8, 8), oL: 1.2 + i * 0.03, oR: 1.2 + i * 0.03 });
      if (i > 5) r.kick({ t: i % 2 ? 50 : -50 });
      yield r.w8(150);
    }
    r.fx("fin", { x: 60 - 105 * d, y, vx: 100 * d, vy: 0, life: 0.95 });
    yield r.w8(900);
    splash(r, 6, 0.8, 60 - 12 * d);
    r.fx("fish", { x: 60 - 40 * d, y: 84, vx: 105 * d, vy: -330, g: 700, vr: 70 * d, rot: -30 * d, s: 1.1, life: 1 });
    r.to({ gx: 0, gy: -8, oL: 1.5, oR: 1.5 });
    yield r.w8(480);
    r.to({ gx: 7 * d, gy: 0 });
    yield r.w8(420);
    splash(r, 6, 0.7, 60 + 60 * d);
    r.to({ oL: 0.45, oR: 0.45, gx: 0, gy: 2 });
    yield r.w8(900);
    r.to({ oL: 1, oR: 1, gy: 0 });
  },
  // Round and round.
  *whirl(r, d) {
    r.to({ oL: 1.3, oR: 1.3 });
    const from = r.m.x,
      mid = clamp(from, r.lo + 30, Math.max(r.lo + 30, r.hi - 30));
    r.tw("deep", 13, 1500);
    r.fn("x", 1900, (p) => {
      // Away from the side first, so that it goes round there, too.
      const x = mix(from, mid, ease(Math.min(1, p * 3)));
      r.m.x = clamp(x + Math.sin(p * Math.PI * 6) * 30 * Math.sin(p * Math.PI), r.lo, r.hi);
    });
    const spins = r.tw("turn", 6, 1900);
    while (!spins.done) {
      splash(r, 2, 0.7);
      r.trim = 10 * d;
      yield r.w8(130);
    }
    r.m.turn = 0;
    r.trim = 0;
    r.tw("deep", 0, 300, out);
    r.to({ orb: 1, oL: 0.8, oR: 1.2 });
    yield r.w8(1100);
    r.to({ orb: 0, oL: 1, oR: 1 });
  },
  // It is made of paper.
  *leak(r) {
    r.to({ gy: 6, oL: 1.1, oR: 1.1 });
    const jet = (n) => r.burst("drop", n, () => ({ x: 60 + rnd(-5, 5), y: 88 + r.v.h, vx: rnd(-35, 35), vy: rnd(-260, -170), g: 560, s: rnd(0.6, 1.1), life: 0.8 }));
    jet(3);
    yield r.w8(600);
    r.to({ oL: 1.5, oR: 1.5 });
    r.tw("deep", 27, 2300);
    for (let i = 0; i < 15; i++) {
      jet(2);
      r.to({ gx: i % 2 ? 6 : -6, gy: 1 });
      yield r.w8(150);
    }
    // Only its eyes look out, and then nothing but bubbles.
    r.to({ gx: 0, gy: -6, oL: 0.5, oR: 0.5 });
    yield r.w8(700);
    yield r.tw("deep", 40, 700);
    for (let i = 0; i < 4; i++) {
      r.fx("bubble", { x: 60 + rnd(-14, 14), y: 88, vy: -34, sway: 4, s: 0.5, life: 0.9 });
      yield r.w8(210);
    }
    splash(r, 16, 1.3);
    r.to({ oL: 1.6, oR: 1.6 });
    yield r.tw("deep", -30, 260, out);
    return "sunk";
  },
};
// Soaked afterwards: drips, wrings itself out, and shakes like a dog.
function* dripping(r) {
  r.to({ sy: 0.9, ear: -0.3, oL: 0.6, oR: 0.6, gy: 4 });
  r.bead(38, 60, 106);
  yield r.w8(260);
  r.bead(80, 66, 106);
  yield r.w8(450);
  r.bead(58, 50, 106);
  yield r.w8(350);
  r.squeeze = true;
  for (const s of [1, -1, 1]) {
    r.tw("qx", 0.62, 150);
    r.to({ sy: 1.12, bum: 9 * s, b: -8 * s });
    splash(r, 4, 0.5);
    yield r.w8(190);
    r.tw("qx", 1, 140);
    yield r.w8(150);
  }
  r.to({ bum: 0, b: 0, sy: 0.94 });
  for (let i = 0; i < 12; i++) {
    r.kick({ b: i % 2 ? 110 : -110, ear: i % 2 ? 6 : -6 });
    r.fx("drop", { x: i % 2 ? 96 : 24, y: rnd(45, 90), vx: (i % 2 ? 1 : -1) * rnd(80, 200), vy: rnd(-120, 10), g: 500, s: rnd(0.6, 1), life: 0.6 });
    yield r.w8(55);
  }
  r.squeeze = false;
  r.to({ sy: 1, ear: 0.9, oL: 0, oR: 0, c: -1 });
  yield r.w8(600);
}
// Wisps of steam from the mug. away: blown away.
function steam(r, n, away = 0) {
  for (let i = 0; i < n; i++)
    r.fx("steam", { x: 97 + r.m.mx + i * 6, y: 80 + r.m.my, vx: away * rnd(0.8, 1.3), vy: away ? -12 : -20 - i * 3, rot: i * 2, sway: away ? 1 : 4, s: 0.9, grow: 0.4, life: away ? 0.8 : 1.5 });
}
// The corner at the bottom holds the mug, and carries it.
function* carry(r, up) {
  if (up) {
    r.to({ rx: 6, ry: -5, gx: 6, gy: 5, b: 6, bl: 0, oL: 1, oR: 1 });
    yield r.w8(200);
    r.to({ rx: 2, ry: -13, b: 0, gy: 3 });
    r.tw("mx", 2, 340);
    yield r.tw("my", -8, 340);
  } else {
    r.tw("ma", 0, 220);
    r.tw("mx", 0, 340);
    r.to({ rx: 6, ry: -3, b: 4, t: 0, sy: 1, ay: 0 });
    yield r.tw("my", 0, 320, inn);
    r.kick({ sy: -0.8 });
    r.to({ rx: 0, ry: 0, b: 0 });
  }
}
function* blow(r, n) {
  for (let i = 0; i < n; i++) {
    r.to({ sy: 1.09, b: -4, oL: 0.9, oR: 0.9, ear: 0.6 });
    yield r.w8(260);
    r.to({ sy: 0.94, b: 6, oL: 0.35, oR: 0.35, ear: -0.1 });
    steam(r, 3, 75);
    yield r.w8(430);
  }
}
const CUP = {
  // Blows, tips the mug, swallows so that one can see it go down, and puts the mug back.
  *sip(r, all) {
    yield* carry(r, true);
    if (!all) yield* blow(r, Math.random() < 0.5 ? 1 : 2);
    r.to({ oL: 0, oR: 0, c: 0.6, b: -7, sy: 1.02, ear: -0.3 });
    r.tw("mx", -10, 260);
    r.tw("my", -5, 260);
    yield r.tw("ma", all ? -78 : -46, 300);
    for (let i = 0, k = all ? 5 : 3; i < k; i++) {
      r.m.ml = Math.max(0, r.m.ml - (all ? 0.2 : 0.11));
      r.to({ ay: -5, sy: 1.05 }, 1.4);
      yield r.w8(130);
      r.to({ ay: 0, sy: 0.96 }, 1.4);
      r.kick({ bum: i % 2 ? 40 : -40 });
      yield r.w8(170);
    }
    if (all) {
      // The last drop.
      r.tw("ma", -100, 200);
      yield r.w8(500);
      r.m.ml = 0;
    }
    yield* carry(r, false);
    // Warm from the inside.
    r.to({ oL: 0, oR: 0, c: -1, bl: 1, ear: 0.6, sy: 0.95 }, 0.6);
    r.fx("steam", { x: 92, y: 26, vy: -18, sway: 5, s: 0.8, life: 1.3 });
    yield r.w8(450);
    for (const q of [5, -5, 3]) {
      r.to({ b: q }, 0.5);
      yield r.w8(330);
    }
    r.to({ b: 0, bl: 0 });
  },
  // Did not wait.
  *hot(r) {
    yield* carry(r, true);
    r.to({ oL: 0, oR: 0, c: 0.6, b: -7 });
    r.tw("mx", -10, 220);
    r.tw("my", -5, 220);
    yield r.tw("ma", -42, 240);
    r.m.ml -= 0.06;
    yield r.w8(160);
    r.tw("ma", 14, 110);
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3, sy: 1.16, b: 8 });
    r.fx("bang", { x: 60, y: 4, vy: -14, s: 1.1, life: 0.6 });
    yield r.w8(240);
    r.squeeze = true;
    for (let i = 0; i < 9; i++) {
      r.kick({ b: i % 2 ? 80 : -80 });
      if (i % 3 === 0) r.fx("steam", { x: i % 2 ? 24 : 96, y: 60, vx: i % 2 ? -60 : 60, vy: -14, s: 0.9, life: 0.6 });
      yield r.w8(60);
    }
    r.squeeze = false;
    r.tw("ma", 0, 200);
    r.to({ oL: 0.6, oR: 1, sy: 1, gx: 7, gy: 2, b: 3 });
    yield r.w8(600);
    yield* blow(r, 3);
    yield* CUP.sip(r);
  },
  // It is paper, after all: dips the folded corner in, lets it soak, and shakes it dry.
  *dip(r) {
    r.to({ gx: 8, gy: 4, ear: 1.05, b: 8, oL: 1.1, oR: 0.8 });
    yield r.w8(420);
    r.to({ ex: 2, ey: 58, b: 15, sy: 0.93, gy: 6 }, 0.7);
    yield r.w8(420);
    r.to({ oL: 0, oR: 0, c: -1 });
    r.tw("ml", Math.max(0, r.m.ml - 0.28), 1300, lin);
    r.brew = "#a9714b";
    yield r.tw("wet", 0.85, 1300);
    r.to({ ex: 0, ey: 0, ear: 1, b: -2, sy: 1.05, oL: 1.2, oR: 1.2, gx: 5, gy: -7 }, 0.8);
    yield r.w8(800);
    r.squeeze = true;
    r.tw("wet", 0, 620);
    for (let i = 0; i < 9; i++) {
      r.kick({ ear: i % 2 ? 9 : -9, b: i % 2 ? 60 : -60 });
      if (i < 6) r.fx("bit", { x: 92, y: 28, vx: rnd(-110, 130), vy: rnd(-120, -30), g: 420, vr: rnd(-300, 300), col: "#8a5638", s: 0.9, life: 0.6 });
      yield r.w8(70);
    }
    r.squeeze = false;
    r.to({ b: 0, oL: 0, oR: 0, c: -1, gx: 0, gy: 0, sy: 1 });
    yield r.w8(600);
  },
  // Only the smell.
  *sniff(r) {
    r.to({ b: 13, t: 3, gx: 5, gy: 4, oL: 0, oR: 0, c: -0.6, ear: 0.2 }, 0.7);
    yield r.w8(350);
    for (let i = 0; i < 3; i++) {
      r.fx("steam", { x: 98, y: 80, vx: -24, vy: -12, sway: 3, s: 0.9, life: 1 });
      r.to({ sy: 1.05 + i * 0.02, ay: -3 });
      yield r.w8(190);
      r.to({ sy: 1.01, ay: 0 });
      yield r.w8(150);
    }
    r.to({ b: -6, t: 0, sy: 1.08, bl: 1, c: -1 }, 0.5);
    yield r.w8(900);
    r.to({ sy: 0.96, b: 0 }, 0.5);
    r.fx("heart", { x: 88, y: 34, vy: -26, sway: 5, s: 0.8, life: 1.2 });
    yield r.w8(700);
    r.to({ bl: 0, sy: 1 });
  },
};
// Nothing left: looks into it, turns it over, and gets another one.
function* refill(r) {
  r.to({ b: 15, gx: 7, gy: 6, oL: 1.35, oR: 1, ear: 0.9 });
  yield r.w8(800);
  yield* carry(r, true);
  r.to({ oL: 0.8, oR: 0.8, c: 0.5, gy: 4 });
  yield r.tw("ma", 165, 380);
  for (let i = 0; i < 4; i++) {
    r.tw("my", i % 2 ? -14 : -24, 90);
    yield r.w8(100);
  }
  r.fx("drop", { x: 92, y: 88, vy: 10, g: 420, col: "#6b3a2a", s: 0.8 });
  yield r.w8(700);
  r.to({ rx: 0, ry: 0, pr: 0, gx: 0, gy: 5, sy: 0.9 });
  yield r.w8(500);
  r.m.ma = r.m.my = 0;
  r.m.mx = 58;
  r.m.ml = 1;
  r.setProp("mug");
  r.to({ gx: 8, gy: 2, sy: 1.06, oL: 1.3, oR: 1.3 });
  yield r.tw("mx", 0, 420, out);
  steam(r, 3);
  r.to({ oL: 0, oR: 0, c: -1, sy: 1 });
  yield r.w8(500);
}
const near = (r, d) => {
  const s = r.m.x > r.U / 2 ? -1 : 1;
  return clamp(r.m.x + s * d, r.lo, r.hi);
};
// What is folded shows its side. To the other side it turns, like everything here.
function faces(r, d) {
  const from = Math.asin(clamp(r.face, -1, 1));
  return r.fn("face", 240, (p) => {
    const q = Math.sin(mix(from, (d * Math.PI) / 2, p));
    r.face = Math.abs(q) < 0.08 ? 0.08 * d : q;
  }, ease);
}
// Fold step by step: the eyes follow the corner that is moving and blink when a layer passes over them.
function* fold(r, f) {
  const ops = FORM[f].ops;
  r.to(pose({ ear: 0.84, ey: 4, gx: 5, gy: -5, oL: 1.1, oR: 1.1 }));
  yield r.w8(430);
  r.m.fold = 0;
  r.setForm(f);
  for (let i = 0; i < ops.length; i++) {
    const o = ops[i],
      L = o.line;
    if (L && Math.abs(L[2]) < 1 && L[3] > -1) r.to({ gx: L[2] < 0 ? -6 : 6, gy: -5 });
    else r.to({ gx: 0, gy: 0 });
    if (L && (L[2] === 1 || L[3] === -1))
      r.later(90, () => {
        r.to({ lid: 0 });
        r.later(L[2] === 1 ? 560 : 200, () => r.to({ lid: 1 }));
      });
    S.fold();
    if (o.open) r.later(120, () => r.kick({ sy: 3 }));
    const ms = o.m || o.open ? 380 : o.rot ? 300 : L[2] === 1 || L[3] === -1 ? 360 : 270;
    yield r.tw("fold", i + 1, ms, o.m || o.open ? out : ease);
    if (o.m || o.open) r.kick({ sy: 2.4 });
    else if (L) r.kick({ sy: -0.9 });
    yield r.w8(o.rot ? 20 : 60);
  }
  r.to({ oL: 1, oR: 1, gx: 0, gy: 0, ear: 0, ey: 0 });
}
// Undo every fold in reverse, quickly, then shake the sheet flat.
function* unfold(r) {
  const n = FORM[r.form].ops.length;
  r.to({ gx: 0, gy: 0, t: 0, h: 0 });
  r.squeeze = true;
  for (let i = n - 1; i >= 0; i--) {
    S.fold();
    yield r.tw("fold", i, i === n - 1 ? 200 : 150, ease);
    r.kick({ sy: 0.7 });
  }
  r.setForm("");
  r.v.ear = 0.84;
  r.v.ey = 4;
  r.to(pose({ ear: 0.84, ey: 4 }));
  for (const [a, g] of shake(0, 5, 9)) {
    g(r);
    yield r.w8(75);
  }
  r.squeeze = false;
  rest(r);
  r.kick({ ear: -5 });
  r.blink();
  yield r.w8(350);
}

// A clip is a list of [time in ms, action] or a generator. Small wind-up first, then the move, then the settle.
// Windows that can not be reached in any other way are reached with a balloon.
function* lift(r, w) {
  const k = Math.min(50, w.w() / 2),
    x = clamp(r.m.x, w.l() + k, w.l() + w.w() - k);
  r.tgt = w;
  yield go(r, clamp(x, r.lo, r.hi), { v: 130, rate: 13 });
  r.to({ ear: 1 });
  yield r.w8(200);
  r.setProp("balloon");
  r.to({ gy: -6, gx: 4 });
  yield r.w8(700);
  r.to({ ex: 4, ey: -12, sy: 1.1, gy: 0, lx: 5, rx: -5, ly: 4, ry: 4 });
  const top = w.top() + 26,
    ms = clamp(top * 9, 2400, 9000);
  r.fn("gx", ms, (p) => r.to({ t: Math.sin((p * ms) / 240) * 7, b: Math.sin((p * ms) / 240 - 1) * 6 }, 0.6));
  yield r.tw("y", top, ms);
  r.prop = "";
  r.to({ pr: 0, t: 0, b: 0 });
  r.burst("bit", 12, () => ({
    x: 95,
    y: -20,
    vx: rnd(-130, 130),
    vy: rnd(-130, 60),
    g: 200,
    vr: rnd(-400, 400),
    col: "#ff6b7f",
    life: 0.8,
  }));
  r.ground(w);
  r.tgt = null;
  r.to(pose({ oL: 1.2, oR: 1.2, ear: 0.8 }));
  r.y = -r.m.y;
  r.m.y = 0;
  r.jump(0);
  yield r.w8(420);
  rest(r);
  r.blink();
  yield r.w8(500);
}

// ---- no floor any more ----

// The window under it has been closed. As everybody knows one only falls when one has noticed that.
const LINGERS = 0.4; // how often it takes a moment for that
const UNAWARE = {
  // One foot down. There has always been something there.
  *feels(r) {
    const s = pick([-1, 1]),
      y = s > 0 ? "ry" : "ly",
      x = s > 0 ? "rx" : "lx";
    yield r.w8(260);
    r.to({ b: -6 * s, gx: 5 * s, gy: 2, sy: 1.03 }, 0.8);
    yield r.w8(190);
    for (let i = 0; i < 3; i++) {
      r.to({ [y]: 19 - 3 * i, [x]: 4 * s * i }, 1.2);
      yield r.w8(150);
      r.to({ [y]: 3 }, 1.2);
      yield r.w8(130);
    }
    r.to({ [y]: 0, [x]: 0, b: 0 });
  },
  // It works as long as nobody looks down.
  *runs(r) {
    const d = r.m.x < 170 ? 1 : r.m.x > r.U - 170 ? -1 : pick([-1, 1]);
    r.dir = d;
    r.rate = 32;
    r.to({ ga: 1, b: 11 * d, gx: 7 * d, gy: -1, ear: -0.4, oL: 1, oR: 1, sy: 0.98 });
    yield r.tw("x", clamp(r.m.x + 64 * d, 46, r.U - 46), 760, lin);
    r.to({ ga: 0, b: -9 * d, ear: 0.9 });
    yield r.w8(190);
    r.to({ b: 0, gx: 3 * d });
  },
  // Was that anything? It does not think so.
  *whistles(r) {
    r.to({ gx: 6, gy: -4, oL: 0.75, oR: 0.75, c: 0.5, ear: 0.7 });
    for (let i = 0; i < 3; i++) {
      r.fx("note", { x: 86, y: 38, vx: 9, vy: -25, sway: 5, s: 0.85, life: 1.2 });
      r.to({ b: i % 2 ? 4 : -4 }, 0.6);
      yield r.w8(270);
    }
    r.to({ b: 0 });
  },
};
const RESIGNED = {
  // It was nice to have met you.
  *waves(r) {
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 9 : -5, ey: i % 2 ? -6 : -10, ear: 1.1 }, 1.1);
      yield r.w8(105);
    }
    r.to({ ex: 0, ey: 0 });
  },
  *gulps(r) {
    r.to({ sy: 1.12, brow: -0.8 }, 0.8);
    yield r.w8(170);
    r.to({ sy: 0.94 }, 1.2);
    yield r.w8(230);
  },
  // If it does not look, perhaps nothing happens.
  *shuts(r) {
    r.to({ sy: 1.05, brow: -0.6 }, 0.6);
    yield r.w8(150);
    r.squeeze = true;
    yield r.w8(330);
    r.squeeze = false;
  },
};
function* noticesLate(r) {
  const one2 = pick(Object.keys(UNAWARE)),
    two2 = pick(Object.keys(RESIGNED));
  yield r.w8(130);
  yield* UNAWARE[one2](r);
  // Something is different. It is so airy down there.
  r.to({ gx: 0, gy: 0, oL: 1.1, oR: 1.1, c: 0.5, ear: 0.8, sy: 1 });
  yield r.w8(200);
  r.to({ gy: 7, oL: 1.45, oR: 1.45, ear: -0.35 }, 0.6);
  yield r.w8(470);
  // You have seen that, too?
  r.to({ gy: 0, ear: 1.1, oL: 1.35, oR: 1.35, sy: 1.04, brow: -0.4 });
  yield r.w8(430);
  yield* RESIGNED[two2](r);
  // Its feet go first. The rest comes after them.
  const y0 = r.m.y;
  r.to({ sy: 1.46, oL: 1.7, oR: 1.7, lx: 5, rx: -5, ear: 1.4, brow: 0 }, 1.7);
  yield r.fn("path", 170, (p) => { r.m.y = y0 - 34 * p; }, inn);
  r.burst("puff", 3, (i) => ({ x: 60 + (i - 1) * 17, y: 52 + 7 * (i % 2), vx: (i - 1) * 15, vy: -7, s: 0.9, grow: 0.5, life: 0.75 }));
  r.to({ lx: 0, rx: 0 });
}

const CLIPS = {
  calm: [
    [0, rest],
    [160, (r) => r.blink()],
  ],
  curious: [
    [0, (r) => r.to(pose({ sy: 0.9, ear: -0.3, gy: 2 }))],
    [110, (r) => r.to({ sy: 1.09, ear: 1, oL: 1, oR: 1.25, gx: 6, gy: -1, b: 7, t: 5, ex: 4, ey: -6 })],
    [850, (r) => r.to({ gx: -6 })],
    [960, (r) => r.to({ b: -8, t: -5, oL: 1.25, oR: 1 })],
    [1500, (r) => r.blink()],
    [1900, (r) => r.to({ gx: 4, gy: -4 })],
    [2010, (r) => r.to({ b: 5, t: 4, oL: 1, oR: 1.2 })],
    [2350, (r) => r.kick({ ear: 7 })],
  ],
  happy: [
    [0, (r) => r.to(pose({ sy: 0.78, ear: -0.4, oL: 0, oR: 0, c: -1, lx: -5, rx: 5 }))],
    [
      140,
      (r) => {
        r.to({ sy: 1, ear: 1, bl: 1, t: -4, lx: 0, rx: 0 });
        r.jump(265);
      },
    ],
    [
      610,
      (r) => {
        r.to({ t: 4 });
        r.jump(195);
      },
    ],
    ...shake(980, 6, 9, 125).map(([a, f]) => [
      a,
      (r) => {
        f(r);
        r.to({ t: r.g.b * 0.35 });
      },
    ]),
    [1760, (r) => r.to({ b: 0, t: 0, ear: 0.95 })],
  ],
  asleep: [
    [0, (r) => r.to(pose({ oL: 0.55, oR: 0.55, ear: -0.3, sy: 0.97 }), 0.5)],
    [700, (r) => r.to({ oL: 0.25, oR: 0.25, b: 7, t: 4, gy: 3, ear: -0.6 }, 0.45)],
    [1500, (r) => r.to({ oL: 0, oR: 0, b: 13, t: 8, sy: 0.92, gy: 5 }, 0.45)],
    [
      2150,
      (r) => {
        r.to({ oL: 1.25, oR: 1.25, b: -2, t: -2, sy: 1.07, ear: 0.5, gy: 0 });
        r.kick({ ear: 6 });
      },
    ],
    [2550, (r) => r.blink()],
    [2850, (r) => r.to({ oL: 0.45, oR: 0.45, sy: 0.98, b: 0, t: 0, ear: -0.3 }, 0.5)],
    [3500, (r) => r.to({ oL: 0, oR: 0, c: 1, sy: 0.83, b: 7, t: 2, ear: -1, gy: 3, lx: -4, rx: 5 }, 0.4)],
    [4400, (r) => zzz(r, 0.6)],
    [5100, (r) => zzz(r, 0.8)],
    [5800, (r) => zzz(r, 1)],
  ],
  breath: [
    [0, (r) => r.to({ sy: 0.9, ear: -0.8 }, 0.2)],
    [
      1300,
      (r) => {
        r.to({ sy: 0.83, ear: -1 }, 0.2);
        if (!r.soundly) zzz(r, 0.7);
      },
    ],
    [1900, (r) => r.soundly || zzz(r, 0.9)],
    [2500, (r) => r.soundly || zzz(r, 1.15)],
  ],
  peek: [
    [0, (r) => r.to({ oR: 0.5, gx: 3, ear: -0.5 })],
    [1100, (r) => r.to({ oR: 0, gx: 0, ear: -1, sy: 0.8 }, 0.5)],
    [1500, (r) => r.to({ sy: 0.83 }, 0.4)],
  ],
  wake: [
    [
      0,
      (r) => {
        r.to(pose({ oL: 1.35, oR: 1.35, ear: 1 }));
        r.jump(150);
      },
    ],
    [420, (r) => r.to({ gx: -6, b: -4 })],
    [760, (r) => r.to({ gx: 6, b: 4 })],
    [
      1100,
      (r) => {
        rest(r);
        r.blink();
      },
    ],
  ],
  drop: [
    [
      0,
      (r) => {
        r.to(pose({ oL: 1.3, oR: 1.3, ear: 0.8 }));
        r.jump(40);
      },
    ],
    [
      430,
      (r) => {
        r.squeeze = true;
        r.to({ ear: 0 });
      },
    ],
    ...shake(480, 5, 9),
    [
      940,
      (r) => {
        r.squeeze = false;
        rest(r);
        r.blink();
      },
    ],
  ],
  tired: [
    [0, (r) => r.to(pose({ oL: 0.6, oR: 0.6, ear: -0.5, sy: 0.96, gy: 2 }), 0.45)],
    [900, (r) => r.to({ lid: 0, b: 4 }, 0.4)],
    [1350, (r) => r.to({ lid: 1, oL: 0.42, oR: 0.42 }, 0.4)],
    [1900, (r) => r.to({ sy: 1.04, ear: -0.2 }, 0.4)],
    [2600, (r) => r.to({ sy: 0.87, ear: -0.9, oL: 0.38, oR: 0.38, b: 6, t: 2, gy: 3, lx: -6, rx: 6 }, 0.4)],
  ],
  stretch: [
    [0, (r) => r.to(pose({ sy: 0.78, oL: 0, oR: 0, c: 0.6, ear: -0.4 }), 0.8)],
    [420, (r) => r.to({ sy: 1.24, ear: 1.15, b: -4, ax: -8, ay: -10, ex: 6, ey: -10 }, 0.8)],
    ...Array.from({ length: 9 }, (_, i) => [800 + i * 65, (r) => r.kick({ b: i % 2 ? 70 : -70, ear: i % 2 ? 2 : -2 })]),
    [1450, (r) => r.to({ sy: 0.9, ear: -0.2, b: 0, oL: 0.5, oR: 0.5, ax: 0, ay: 0, ex: 0, ey: 0 })],
    [
      1750,
      (r) => {
        rest(r);
        r.blink();
      },
    ],
  ],
  hiding: [
    [0, (r) => r.to(pose({ oL: 1.2, oR: 1.2, sy: 1.07, ear: 0.5 }))],
    [200, (r) => r.to({ sy: 0.88, ear: -0.5 })],
    [330, (r) => r.to({ h: 95, sy: 1 })],
    [1150, (r) => r.to({ h: 25, gy: -3, ear: 0, oL: 1, oR: 1 }, 0.6)],
    [1650, (r) => r.to({ gx: -7, b: -3 })],
    [2250, (r) => r.to({ gx: 7, b: 3 })],
    [
      2800,
      (r) => {
        r.to({ gx: 0, b: 0 });
        r.blink();
      },
    ],
  ],
  startled: [
    [0, (r) => r.to(pose({ sy: 0.86 }))],
    [
      70,
      (r) => {
        r.to({ sy: 1.1, oL: 1.4, oR: 1.4, ear: 1.15, b: -9, t: -5 });
        r.jump(310);
        r.fx("bang", { x: 36, y: 12, vy: -14, s: 1.4, life: 1 });
      },
    ],
    [620, (r) => r.kick({ b: 60, ear: 5 })],
    [1000, (r) => r.blink()],
    [1300, (r) => r.blink()],
    [1700, (r) => r.to({ b: -3, t: -2, ear: 0.9, sy: 1, oL: 1.15, oR: 1.15, gx: 5 })],
  ],
  enough: [
    [
      0,
      (r) => {
        r.squeeze = true;
        r.to(pose({ ear: -1, sy: 0.9, b: -11, t: -5 }));
      },
    ],
    ...shake(220, 7, 11, 80),
    [820, (r) => r.to({ b: -10, t: -5 })],
    [
      1700,
      (r) => {
        r.squeeze = false;
        r.to({ oL: 0, oR: 0.6, gx: 4, c: 0.5 });
      },
    ],
    [2500, (r) => r.to({ oL: 0.6, oR: 0.6, gx: -6, b: -6, t: -3, ear: -0.7 })],
  ],
  *love(r) {
    r.to({ oL: 1.3, oR: 1.3, gx: 5, gy: -2, ear: 1 });
    yield r.w8(550);
    r.to({ bl: 1, sy: 0.95, gx: 0, gy: 0 }, 0.6);
    yield r.w8(350);
    r.setProp("heart");
    r.to({ oL: 0, oR: 0, c: -1, ear: 0.95 });
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 6 : -6, t: i % 2 ? 2.5 : -2.5, sy: 1 }, 0.45);
      for (let k = 0; k < 2; k++) {
        r.to({ pr: 1.18 });
        r.kick({ sy: 0.7 });
        yield r.w8(130);
        r.to({ pr: 1 });
        yield r.w8(k ? 420 : 130);
      }
      if (i < 3) r.fx("heart", { x: i % 2 ? 112 : 8, y: 44, vy: -24, sway: 4, s: 0.75 + i * 0.1, life: 1.9 });
    }
    r.to({ pr: 0, b: 0, t: 0 });
    yield r.w8(700);
  },
  *sad(r) {
    r.to({ brow: -1, gy: 2, ear: -0.4 });
    yield r.w8(500);
    r.to({ ear: -1, sy: 0.89, oL: 0.85, oR: 0.85, gy: 4, gx: -2, b: -4 }, 0.45);
    yield r.w8(800);
    r.bead(42, 98, 107, { life: 2, s: 0.85 });
    yield r.w8(1000);
    r.kick({ sy: 1.1 });
    r.bead(78, 98, 107, { life: 2, s: 0.85 });
    yield r.w8(900);
    r.blink();
    yield r.w8(500);
    r.to({ lid: 0, ear: -1.1, ex: 9, ey: 12 }, 0.7);
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 9 : 15, ey: i % 2 ? 12 : 15 });
      yield r.w8(150);
    }
    r.to({ lid: 1, ex: 0, ey: 0, ear: -0.5 });
    yield r.w8(350);
    r.to({ sy: 1.07, gy: -2, gx: 0, b: 0 }, 0.5);
    yield r.w8(650);
    r.to({ sy: 1, brow: -0.4 }, 0.5);
    yield r.w8(450);
    r.to({ oL: 0, oR: 0, c: -0.7, brow: 0, ear: 0 });
    yield r.w8(900);
  },
  *grumpy(r) {
    r.to({ brow: 1, oL: 0.72, oR: 0.72, ear: -0.6, sy: 0.94, gx: -4 });
    yield r.w8(650);
    r.to({ gx: 4 });
    yield r.w8(450);
    r.to({ gx: 0 });
    for (let i = 0; i < 4; i++) {
      const s = i % 2;
      r.to(s ? { ry: -12, rx: 3, t: -4 } : { ly: -12, lx: -3, t: 4 });
      yield r.w8(190);
      r.to({ lx: 0, ly: 0, rx: 0, ry: 0, t: 0 });
      r.kick({ sy: -1.5 });
      yield r.w8(230);
    }
    r.to({ sy: 1.1, ear: 0.3 }, 0.8);
    yield r.w8(380);
    r.squeeze = true;
    r.to({ sy: 0.88, ear: -0.7 });
    r.fx("puff", { x: 100, y: 34, vx: 26, vy: -12, drag: 1.5, s: 1.5, life: 1.1 });
    r.kick({ b: 50 });
    yield r.w8(480);
    r.squeeze = false;
    yield turn(r, 1, 340);
    yield r.w8(650);
    r.kick({ ear: 7 });
    yield r.w8(450);
    yield turn(r, 0, 340);
    r.to({ gx: 5, oL: 0.6, oR: 0.9, brow: 0.7 });
    yield r.w8(700);
    r.to({ brow: 0, gx: 0, oL: 1, oR: 1, sy: 1, ear: 0 }, 0.6);
    yield r.w8(400);
  },
  *dizzy(r) {
    r.to({ orb: 1, ear: -0.2, oL: 0.8, oR: 1.2 });
    for (let i = 0; i < 9; i++) {
      const q = i * 1.1;
      r.to(
        {
          b: Math.cos(q) * 13,
          t: Math.sin(q) * 7,
          gx: Math.sin(q * 1.4) * 7,
          gy: Math.cos(q * 1.4) * 5,
          lx: Math.sin(q) * 6,
          rx: Math.cos(q) * 6,
        },
        0.7,
      );
      yield r.w8(260);
    }
    r.squeeze = true;
    r.to({ orb: 0, b: 0, t: 0 });
    for (const [a, f] of shake(0, 5, 9)) {
      f(r);
      yield r.w8(80);
    }
  },

  *walk(r) {
    const a = r.m.x;
    r.to({ ear: 1, gx: near(r, 9) > a ? 6 : -6 });
    yield r.w8(300);
    yield* walks(r, near(r, 190));
    r.blink();
    yield r.w8(400);
    r.to({ ear: 1 });
    yield r.w8(300);
    yield* walks(r, a);
  },
  // Goes somewhere else and stays there.
  *stroll(r) {
    const room = [r.m.x - r.lo, r.hi - r.m.x],
      d = rnd(0, room[0] + room[1]) < room[0] ? -1 : 1,
      far = Math.min(d < 0 ? room[0] : room[1], 1100),
      x = r.m.x + d * rnd(Math.min(far, 160), far),
      stop = Math.abs(x - r.m.x) > 450 ? mix(r.m.x, x, rnd(0.35, 0.65)) : 0;
    r.to({ ear: 1, gx: 6 * d });
    yield r.w8(350);
    if (stop) {
      yield* walks(r, stop, { v: 85, rate: 10 });
      r.to({ gx: -6 * d, ear: 1 });
      yield r.w8(700);
      r.blink();
      r.to({ gx: 6 * d });
      yield r.w8(450);
    }
    yield* walks(r, x, { v: 85, rate: 10 });
    r.blink();
    yield r.w8(300);
  },
  *run(r) {
    const a = r.m.x,
      x = near(r, 320),
      d = Math.sign(x - a);
    looksAway(r, isClumsy() ? 0.7 : 0.1);
    for (const [to, q] of [
      [x, d],
      [a, -d],
    ]) {
      r.to({ b: -9 * q, sy: 0.86, oL: 1.15, oR: 1.15 });
      yield r.w8(220);
      const n = Math.abs(to - r.m.x),
        puffs = Array.from({ length: Math.ceil(n / 55) }, (_, i) => r.later(i * 200, () => dust(r, 1, q)));
      yield go(r, to, { v: 260, rate: 24, lean: 15, ear: -0.6, keep: 1 });
      r.to({ ga: 0, b: -17 * q, t: -7 * q, sy: 0.9, [q > 0 ? "rx" : "lx"]: 9 * q });
      dust(r, 6, -q);
      yield r.tw("x", clamp(to + 22 * q, r.lo, r.hi), 320, out);
      r.to({ b: 0, t: 0, sy: 1, rx: 0, lx: 0, ear: 0 });
      yield r.w8(350);
    }
    r.skids = null;
    for (let i = 0; i < 3; i++) {
      r.to({ sy: i % 2 ? 1.03 : 0.93 }, 0.8);
      yield r.w8(180);
    }
    sweat(r);
    yield r.w8(1000);
  },
  *tiptoe(r) {
    const a = r.m.x,
      x = near(r, 120),
      d = Math.sign(x - a),
      P = { sy: 1.15, lx: 9, rx: -9, ga: 0.5, gx: 3 * d };
    r.to({ sy: 1.15, lx: 9, rx: -9, ear: -0.2, gx: 3 * d });
    yield r.w8(400);
    for (let i = 1; i <= 3; i++) {
      yield go(r, mix(a, x, i / 3), Object.assign({ v: 40, rate: 11, lean: -4, keep: 1 }, P));
      r.to({ ga: 0, b: 0, ear: 1 });
      yield r.w8(i === 2 ? 700 : 350);
      r.to({ ear: -0.2 });
    }
    r.to({ gx: 0, oL: 1.2, oR: 1.2, ear: 1 });
    yield r.w8(700);
    r.blink();
    yield r.w8(300);
    rest(r);
    yield go(r, a, { v: 150, rate: 18 });
  },
  *moonwalk(r) {
    const a = r.m.x,
      x = near(r, 170),
      d = Math.sign(x - a);
    r.to({ oL: 0.5, oR: 0.5, ear: 0.8, gx: -6 * d });
    yield r.w8(300);
    r.dir = -d;
    r.rate = 7;
    r.to({ b: -9 * d, t: -4 * d, sy: 1.04, gx: -7 * d });
    for (let i = 0; i < 6; i++) {
      const s = i % 2;
      r.to(s ? { lx: 15 * d, rx: 0, ry: -6, ly: 0 } : { rx: 15 * d, lx: 0, ly: -6, ry: 0 });
      r.fx("note", { x: rnd(20, 100), y: 20, vy: -26, sway: 6, s: 1.2, life: 1.3 });
      yield r.tw("x", mix(a, x, (i + 1) / 6), 290);
    }
    r.to({ lx: 0, ly: 0, rx: 0, ry: 0, b: 0 });
    yield r.tw("turn", 2, 360);
    r.m.turn = 0;
    r.to({ ear: 1, t: 6, oL: 0 });
    yield r.w8(700);
    rest(r);
    yield go(r, a);
  },
  *inchworm(r) {
    const a = r.m.x,
      x = near(r, 170),
      d = Math.sign(x - a);
    for (const t of [x, a]) {
      const q = Math.sign(t - r.m.x),
        s = r.m.x;
      for (let i = 1; i <= 5; i++) {
        r.to({ sy: 0.66, b: 16 * q, gx: 6 * q, [q > 0 ? "rx" : "lx"]: 14 * q, ear: -0.4 });
        yield r.w8(260);
        r.to({ sy: 1.2, b: -4 * q, lx: 0, rx: 0, ear: 0.4 });
        yield r.tw("x", mix(s, t, i / 5), 230);
      }
      r.to({ sy: 1, b: 0 });
      yield r.w8(260);
    }
  },
  *hops(r) {
    const a = r.m.x,
      x = near(r, 200);
    for (const t of [x, a]) {
      const s = r.m.x;
      for (let i = 1; i <= 4; i++) {
        r.to({ sy: 0.76, lx: -5, rx: 5, ear: -0.3 });
        yield r.w8(120);
        r.to({ sy: 1, lx: 4, rx: -4, ear: 0.9 });
        r.jump(i === 4 ? 330 : 235);
        yield r.tw("x", mix(s, t, i / 4), i === 4 ? 470 : 335, lin);
        dust(r, 2);
      }
      yield r.w8(350);
    }
  },
  // Up the edge of the screen, to look around from there.
  *climb(r) {
    // Up the edge of the screen. Where another screen goes on there is none.
    if (r.beside[0] && r.beside[1]) {
      yield CLIPS.walk(r);
      return;
    }
    const right = r.beside[0] || (r.m.x > r.U / 2 && !r.beside[1]),
      d = right ? 1 : -1,
      top = rnd(160, Math.max(170, Math.min(r.H - 92, 620)));
    yield go(r, right ? r.U - 45 : 45, { v: 150, rate: 14 });
    r.to({ gy: -7, ear: 1, gx: 3 * d });
    yield r.w8(400);
    r.wallAt = d;
    r.m.wallX = r.m.x;
    yield scaleTo(r, top, d);
    r.to({ ear: 1, ay: -14, gx: -5 * d, gy: 4 });
    for (let i = 0; i < 3; i++) {
      yield r.w8(rnd(700, 1800));
      r.blink();
      r.to({ gx: (i % 2 ? -7 : 2) * d, gy: pick([-5, 0, 6]) });
      r.kick({ b: 40 * d });
    }
    yield r.w8(600);
    // Off again: mostly a leap, sometimes it slides down.
    if (Math.random() < 0.4) {
      yield turn(r, 1, 220);
      r.to({ ly: 10, ry: 10, sy: 1.08, ear: 1 });
      yield r.tw("y", 0, 250 + r.m.y * 1.6, inn);
      r.wallAt = 0;
      r.tw("x", clamp(r.m.x, r.lo, r.hi), 300);
      dust(r, 5);
      r.to({ sy: 0.7 });
      yield turn(r, 0, 200);
      rest(r);
    } else {
      r.to({ sy: 0.8, b: 8 * d });
      yield r.w8(200);
      r.wallAt = 0;
      yield fly(r, clamp(r.m.x - 130 * d, r.lo, r.hi), r.m.y, { peak: 34 });
      yield CLIPS.fall(r, true);
    }
  },
  // Look over the edge, then down.
  *hopdown(r) {
    if (!r.win) return;
    // Not at the end that lies beyond the edge of the screen.
    const a = r.win.l() > 20,
      b = r.win.l() + r.win.w() < r.U - 20,
      right = a === b ? r.m.x > (r.lo + r.hi) / 2 : b,
      d = right ? 1 : -1;
    yield go(r, right ? r.hi + 12 : r.lo - 12);
    r.to({ b: 9 * d, t: 5 * d, gx: 5 * d, gy: 6, oL: 1.2, oR: 1.2 });
    yield r.w8(450);
    r.blink();
    yield r.w8(150);
    const x = r.m.x + 52 * d;
    r.ground(null);
    r.to({ b: 0, t: 0, sy: 0.85 });
    yield r.w8(130);
    r.to({ sy: 1 });
    const x0 = r.m.x,
      y0 = r.m.y;
    yield r.fn("path", 300, (p) => {
      r.m.x = mix(x0, clamp(x, 30, r.U - 30), p);
      r.m.y = y0 + Math.sin(p * Math.PI * 0.8) * 18;
    });
    yield CLIPS.fall(r, true);
  },
  // Slip behind a window and look out from its side.
  *lurk(r) {
    const w = pickWin(r, true);
    if (!w) {
      yield CLIPS.curious2(r);
      return;
    }
    const a = r.m.x,
      c = w.l() + w.w() / 2,
      s = w.l() + w.w() + 60 < r.U ? 1 : -1,
      edge = s > 0 ? w.l() + w.w() : w.l();
    yield go(r, edge + s * 52, { v: 110, rate: 12 });
    r.to({ gx: -5 * s });
    yield r.w8(350);
    if (!isThere(w) || !standsBy(r, w, -s)) return;
    r.behind = w;
    r.behindBy = -s;
    yield go(r, c, { v: 100, rate: 12 });
    yield r.w8(700);
    r.to({ t: 12 * s, b: 9 * s, gx: 6 * s, ear: 1, oL: 1.15, oR: 1.15 });
    yield r.tw("x", edge - s * 2, 420, out);
    yield r.w8(900);
    r.blink();
    yield r.w8(500);
    yield r.tw("x", edge - s * 44, 180);
    yield r.w8(600);
    yield r.tw("x", edge + s * 4, 380, out);
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(700);
    rest(r);
    yield go(r, edge + s * 58);
    r.behind = null;
  },
  *curious2(r) {
    r.to({ ear: 1, gx: 6, b: 6 });
    yield r.w8(700);
    r.to({ gx: -6, b: -6 });
    yield r.w8(700);
  },
  // The window under it is gone: a moment in mid-air, then down.
  // Nothing under it any more. Now and then it takes a moment to notice.
  *coyote(r) {
    if (r.unaware && r.m.y > 70 && Math.random() < LINGERS) yield* noticesLate(r);
    else {
      r.to({ oL: 1.45, oR: 1.45, ear: 1, sy: 1.08 });
      yield r.w8(90);
    }
    yield CLIPS.fall(r);
  },
  // Falls like something with a weight, and lands on what is there. How it gets up depends on how far it fell.
  *fall(r, meant) {
    r.ground(landing(r));
    const h = r.m.y;
    if (h < 6) {
      r.m.y = 0;
      return;
    }
    // Some have provided for that, see feasts.js.
    if (!meant && h > 260 && dressed.name === "economist" && !r.form && (fated("lands") || Math.random() < 0.6)) {
      hurl(Object.assign(new Flight(r, 0, 0), { fell: true }));
      yield CLIPS.thrown(r);
      return;
    }
    const time = Math.sqrt((2 * h) / G) * 1000,
      d = pick([-1, 1]),
      into = clamp(r.m.x, r.lo, r.hi) - r.m.x;
    // It was holding on to the edge of the screen, and that is not where one stands.
    if (into && Math.abs(into) < 5) r.tw("x", r.m.x + into, time);
    r.y -= h;
    r.m.y = 0;
    r.vy = 0;
    r.air = true;
    r.to(pose(meant ? { sy: 1.1, ear: -0.4, oL: 1.1, oR: 1.1, ay: -8 } : { sy: 1.12, ear: 1.3, oL: 1.45, oR: 1.45, lx: -10, rx: 10, ly: -8, ry: -8, gy: 6 }));
    // Meant to: round and round, and on its feet. Otherwise any way it likes, more so from high up.
    const round = h > 130 && Math.random() < (meant ? 0.5 : 0.35) ? 360 * d * (h > 520 ? 2 : 1) : 0,
      q = Math.random(),
      end = round + (meant ? 0 : h < 130 || q < 0.4 ? rnd(-14, 14) : d * (q < 0.8 ? rnd(50, 130) : rnd(140, 180))),
      begin = r.m.spin;
    r.fn("spin", time, (p) => {
      r.m.spin = mix(begin, end, p);
      r.m.y = sink(r.m.spin, true) * p;
    });
    for (let t = 0, i = 0; r.air && t < 3000; t += 60, i++) {
      if (!meant) r.kick({ b: i % 2 ? 55 : -55, lx: i % 2 ? 60 : -60, rx: i % 2 ? 60 : -60 });
      yield r.w8(60);
    }
    r.tws.delete("spin");
    r.m.spin = end;
    r.m.y = sink(end, true);
    const landed = yield* touchdown(r, Math.sqrt(2 * G * h), 0, meant);
    if (landed === "feet") {
      if (h > 260 && !meant && (yield* lands2(r, d))) return;
      if (round && (yield* swagger(r, 0.6))) return;
      if (meant && h > 200) {
        r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
        yield r.w8(450);
      }
    } else {
      const how = Math.random();
      if (h > 400 && how < 0.4) {
        // Sees stars.
        r.to({ orb: 1, sy: 1 });
        for (let i = 0; i < 6; i++) {
          r.to({ b: Math.cos(i * 1.1) * 12, t: Math.sin(i * 1.1) * 6, gx: Math.sin(i * 1.5) * 7 }, 0.7);
          yield r.w8(240);
        }
        r.to({ orb: 0 });
      } else if (how < 0.75) {
        // Shakes the dust off.
        r.squeeze = true;
        for (let i = 0; i < 6; i++) {
          r.to({ b: i % 2 ? 9 : -9, sy: 1 });
          yield r.w8(70);
        }
        r.squeeze = false;
        dust(r, 2);
      } else {
        // Looks up to where it came from.
        r.to({ sy: 1, gy: -7, gx: -3 * d, oL: 1.2, oR: 1.2 });
        yield r.w8(800);
      }
    }
    rest(r);
    r.blink();
    yield r.w8(200);
  },
  *glide(r) {
    const x0 = r.m.x,
      y0 = r.m.y,
      n = clamp(Math.round(y0 / 42), 2, 9),
      side = x0 > r.U / 2 ? -1 : 1,
      w = Math.min(120, r.U * 0.22);
    let s = side;
    r.to(pose({ oL: 0, oR: 0, c: -1, ear: 0.9 }));
    const cx = clamp(x0 + side * w * 0.8, r.lo + 30, Math.max(r.lo + 30, r.hi - 30));
    for (let i = 1; i <= n; i++) {
      const x = clamp(cx + s * w * 0.5, r.lo, r.hi);
      r.to({ t: -20 * s, b: -12 * s, sy: 0.94 }, 0.8);
      const ms = clamp((y0 / n) * 9, 480, 820);
      S.glide();
      r.fn("gx", ms, (p) => r.to({ t: mix(-20 * s, 24 * s, p) }, 0.8));
      const ya = r.m.y,
        yb = y0 * (1 - i / n);
      r.fn("y", ms, (p) => {
        r.m.y = Math.max(0, mix(ya, yb, p) - Math.sin(p * Math.PI) * 12);
      });
      yield r.tw("x", x, ms);
      s = -s;
    }
    r.to({ t: 0, b: 0, sy: 1, ear: 0.3 });
    r.kick({ sy: -1.6 });
    r.m.y = 0;
    yield r.w8(400);
    r.to({ oL: 1, oR: 1 });
    r.blink();
    yield r.w8(400);
  },
  *dropin(r) {
    r.to({ h: 95 });
    yield r.w8(350);
    r.m.y = r.H + 10;
    r.v.h = 0;
    r.w.h = 0;
    r.to({ h: 0, grip: 1, ay: -30, ax: 4, sy: 1.1, ear: -0.4, oL: 1.25, oR: 1.25 });
    r.kick({ t: 140 });
    yield r.tw("y", r.H - 118, 700, out);
    r.kick({ t: -110 });
    yield r.w8(900);
    r.to({ gx: -6 });
    r.blink();
    yield r.w8(700);
    r.to({ gx: 6 });
    r.kick({ t: 100 });
    yield r.w8(900);
    r.to({ gx: 0, gy: 7, oL: 1.4, oR: 1.4 });
    yield r.w8(400);
    r.to({ grip: 0, ay: 0, ax: 0, gy: 0 });
    const fall = Math.sqrt((2 * r.m.y) / G) * 1000;
    r.y = -r.m.y;
    r.m.y = 0;
    r.jump(0);
    yield r.w8(fall);
    dust(r, 6);
    yield r.w8(130);
    r.squeeze = true;
    yield r.w8(500);
    r.squeeze = false;
    rest(r);
    r.blink();
    yield r.w8(300);
  },
  // Wants to know what is beyond the edge of the screen. There is glass.
  *around(r) {
    const a = r.m.x,
      s = a > r.U / 2 ? 1 : -1,
      edge = s > 0 ? r.U - 46 : 46;
    if (Math.abs(edge - a) > 700) {
      yield CLIPS.walk(r);
      return;
    }
    r.to({ ear: 1 });
    yield go(r, edge, { v: 130, rate: 13 });
    // Bump.
    r.m.qx = 0.8;
    r.kick({ b: -90 * s, ear: 8 });
    r.to({ oL: 0, oR: 0, c: 0.5, sy: 1 });
    yield r.tw("qx", 1, 260, out);
    r.tw("x", edge - 16 * s, 240, out);
    r.to({ oL: 1.3, oR: 1.3 });
    yield r.w8(500);
    // Looks along it, up and down.
    for (const y of [-6, 5]) {
      r.to({ gx: 7 * s, gy: y, b: 5 * s, sy: y < 0 ? 1.1 : 0.88 }, 0.6);
      yield r.w8(700);
    }
    // Knocks.
    const A = s > 0 ? "e" : "a";
    r.to({ gy: 0, sy: 1, b: 3 * s });
    for (let i = 0; i < 3; i++) {
      r.to({ [A + "x"]: 7 * s, [A + "y"]: 4 }, 1.6);
      yield r.w8(110);
      r.to({ [A + "x"]: 0, [A + "y"]: 0 }, 1.6);
      yield r.w8(130);
    }
    // Listens.
    r.to({ ear: 1.2, gx: 3 * s, oL: 0.8, oR: 1.2 });
    yield r.w8(900);
    r.blink();
    r.to({ gx: 0, ear: 0.2, b: 0 });
    yield r.w8(350);
    yield go(r, a, { v: 120, rate: 12 });
  },

  *bum(r) {
    r.to({ gx: -5 });
    yield r.w8(250);
    r.to({ gx: 5 });
    yield r.w8(250);
    r.to({ gx: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(250);
    yield turn(r, 1, 480);
    yield r.w8(350);
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({ bum: 11 * s, b: -5 * s, t: 2 * s, [s > 0 ? "ry" : "ly"]: -6, [s > 0 ? "ly" : "ry"]: 0, ear: i % 4 < 2 ? 1 : 0.6 });
      yield r.w8(i < 6 ? 190 : 110);
    }
    r.to({ bum: 0, b: 0, t: 0, ly: 0, ry: 0, sy: 0.84 });
    yield r.w8(150);
    r.to({ sy: 1 });
    r.kick({ bum: 160 });
    r.jump(120);
    yield r.w8(500);
    yield turn(r, 0.0, 420);
    r.to({ oL: 1.4, oR: 1.4, ear: 1, bl: 1 });
    r.kick({ sy: 2 });
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, c: -1, b: -6, ear: 0 });
    yield r.w8(900);
  },
  // Things Tab can do for minutes: sit, read, coffee, bubbles, tune. They last until r.until, and as a trick only briefly.
  // Between two small movements nothing moves at all, so a long one costs next to nothing.
  *sit(r) {
    r.to({ sy: 0.8, ear: 0.2 });
    yield r.w8(250);
    do {
      const look = pick([-5, 5]);
      for (let i = 0; i < 6; i++) {
        r.to({ sy: 0.84, lx: -9, rx: 9, ly: i % 2 ? -11 : 0, ry: i % 2 ? 0 : -11, b: i % 2 ? 3 : -3, gx: look, gy: -2 });
        yield r.w8(360);
      }
      r.to({ ly: 0, ry: 0, b: 0 });
      if (!lasts(r)) break;
      yield r.w8(rnd(1500, 4000));
      r.blink();
      if (Math.random() < 0.4) r.to({ gx: -look, gy: -4 });
      yield r.w8(rnd(1000, 3500));
    } while (lasts(r));
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.w8(800);
  },
  // Sways to a tune in its head.
  *tune(r) {
    r.to({ ear: 0.7, oL: 0.15, oR: 0.15, c: -0.8 });
    yield r.w8(300);
    let i = 0;
    do {
      const s = i % 2 ? 1 : -1;
      r.to({ b: 5 * s, t: -2 * s, sy: i % 2 ? 0.98 : 1.02, ear: s > 0 ? 0.9 : 0.5 }, 0.6);
      if (i % 3 === 0) r.fx("note", { x: s < 0 ? 18 : 102, y: 36, vx: 9 * s, vy: -26, sway: 5, s: 1.1, life: 1.5 });
      if (i % 24 === 23) {
        r.to({ oL: 1, oR: 1, b: 0, t: 0 });
        yield r.w8(rnd(1500, 4000));
        r.to({ oL: 0.15, oR: 0.15 });
      }
      yield r.w8(620);
      i++;
    } while (i < 8 || lasts(r));
    r.to({ b: 0, t: 0, oL: 1, oR: 1 });
    yield r.w8(300);
  },
  *wave(r) {
    r.to({ ax: -12, ay: -14, t: 5, ear: 0.4 });
    yield r.w8(220);
    for (let i = 0; i < 7; i++) {
      r.to({ ax: i % 2 ? -20 : 0, ay: i % 2 ? -8 : -20, oL: i > 3 ? 0 : 1, oR: i > 3 ? 0 : 1, c: -1 });
      yield r.w8(140);
    }
    r.to({ ax: 0, ay: 0, t: 0 });
    yield r.w8(500);
  },
  *dance(r) {
    r.to({ oL: 0, oR: 0, c: -1, ear: 0.9 });
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({
        b: 12 * s,
        t: -5 * s,
        sy: i % 2 ? 0.9 : 1.06,
        lx: s < 0 ? -8 : 0,
        ly: s < 0 ? -9 : 0,
        rx: s > 0 ? 8 : 0,
        ry: s > 0 ? -9 : 0,
        ax: s < 0 ? -8 : 0,
        ay: s < 0 ? -10 : 0,
        ear: s > 0 ? 1.1 : 0.6,
      });
      if (i % 2) r.fx("note", { x: i % 4 < 2 ? 14 : 106, y: 40, vx: i % 4 < 2 ? -14 : 14, vy: -34, sway: 5, s: 1.2, life: 1.4 });
      if (i === 7) {
        r.tw("turn", 2, 420).then(() => {
          r.m.turn = 0;
        });
      }
      if (i === 15) r.jump(230);
      yield r.w8(230);
    }
    yield r.w8(500);
  },
  *pirouette(r) {
    r.to({ sy: 0.8, ear: -0.3 });
    yield r.w8(260);
    r.to({ sy: 1.16, lx: 26, rx: -26, ear: 1.1, ax: -6, ay: -10, ex: 6, ey: -8, oL: 0, oR: 0, c: 0.6 });
    yield r.tw("turn", 10, 2100, (p) => 1 - (1 - p) ** 2.2);
    r.m.turn = 0;
    r.to({ lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, sy: 1, oL: 1, oR: 1 });
    yield CLIPS.dizzy(r);
  },
  *cartwheel(r) {
    const x = near(r, 220),
      a = r.m.x;
    looksAway(r, isClumsy() ? 0.8 : 0.15);
    for (const t of [x, a]) {
      const d = Math.sign(t - r.m.x),
        s = r.m.x;
      r.to({ b: -8 * d, sy: 0.9 });
      yield r.w8(220);
      r.to({ b: 0, sy: 1, ear: 0.9 });
      const k = 4;
      for (let i = 1; i <= k; i++) {
        r.fn("y", 270, (p) => {
          r.m.y = Math.sin(p * Math.PI) * 15;
        });
        r.tw("x", mix(s, t, i / k), 270, lin);
        yield r.tw("spin", 90 * i * d, 270);
        r.kick({ sy: -1.8, ear: 4 });
        dust(r, 2);
        yield r.w8(60);
      }
      r.m.spin = 0;
      yield r.w8(400);
    }
    r.skids = null;
    yield* swagger(r, 0.6);
  },
  *headstand(r) {
    r.to({ sy: 0.82 });
    yield r.w8(200);
    r.to({ sy: 1, ear: 0 });
    r.jump(150);
    yield r.tw("spin", 180, 320);
    r.kick({ sy: -1.5 });
    for (let i = 0; i < 8; i++) {
      r.to({
        lx: i % 2 ? -9 : 4,
        rx: i % 2 ? -4 : 9,
        ly: i % 2 ? 12 : 0,
        ry: i % 2 ? 0 : 12,
        b: i % 2 ? 6 : -6,
        gx: i % 2 ? 4 : -4,
      });
      yield r.w8(260);
    }
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0, b: 14, oL: 1.3, oR: 1.3 });
    yield r.w8(250);
    yield r.tw("spin", 360, 380, inn);
    r.m.spin = 0;
    r.to({ b: 0 });
    r.kick({ sy: -2.5 });
    dust(r, 5);
    yield r.w8(500);
  },
  *backflip(r) {
    r.to({ sy: 0.68, lx: -6, rx: 6, ear: -0.6 });
    yield r.w8(320);
    r.to({ sy: 1, lx: 8, rx: -8, ear: 0.8 });
    r.jump(460);
    yield r.tw("spin", -360, 640);
    r.m.spin = 0;
    r.to({ lx: 0, rx: 0 });
    dust(r, 6);
    yield r.w8(150);
    r.to({ ax: -9, ay: -13, ear: 1.1, ex: 6, ey: -8, oL: 0, oR: 0, c: -1 });
    r.burst("bit", 12, (i) => ({
      y: 30,
      vx: rnd(-110, 110),
      vy: rnd(-160, -60),
      g: 230,
      vr: rnd(-400, 400),
      col: ["#ffd84d", "#ff9fb2", "#9adcff"][i % 3],
      life: 1.3,
    }));
    if (!(yield* swagger(r, 0.7))) yield r.w8(900);
  },
  *sneeze(r) {
    for (const q of [1, 2, 3]) {
      r.to({ b: -5 * q, sy: 1 + 0.05 * q, oL: 0.6 - q * 0.18, oR: 0.6 - q * 0.18, ear: 0.3 * q, c: 0.5 }, 0.8);
      yield r.w8(380);
      if (q < 3) {
        r.to({ b: -3 * q });
        yield r.w8(170);
      }
    }
    r.squeeze = true;
    r.to({ b: 24, sy: 0.78, ear: -1 });
    r.kick({ ear: -14 });
    r.burst("bit", 14, () => ({
      x: 84,
      y: 74,
      vx: rnd(60, 230),
      vy: rnd(-70, 40),
      g: 170,
      vr: rnd(-400, 400),
      col: scraps(WH),
      life: 0.8,
    }));
    r.tw("x", clamp(r.m.x - 26, r.lo, r.hi), 260, out);
    yield r.w8(380);
    r.squeeze = false;
    r.to({ b: 0, sy: 1, ear: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(300);
    r.blink();
    yield r.w8(400);
  },
  *hiccups(r) {
    for (let i = 0; i < 5; i++) {
      yield r.w8([300, 800, 500, 900, 350][i]);
      r.jump(i === 4 ? 230 : 125);
      r.kick({ ear: 13, ay: -160 });
      r.to({ oL: 1.35, oR: 1.35, gx: 0 });
      yield r.w8(260);
      r.to({ oL: 0.9, oR: 0.9, gx: i % 2 ? 6 : -6, gy: -2 });
    }
    yield r.w8(500);
    r.to({ bl: 1, gy: 4, gx: 0 });
    yield r.w8(900);
  },
  *shiver(r) {
    r.to({ sy: 0.9, lx: 7, rx: -7, ear: -0.8, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 34; i++) {
      r.kick({ b: i % 2 ? 110 : -110, ear: i % 2 ? 2 : -2 });
      if (i % 5 === 0) r.fx("flake", { x: rnd(0, 120), y: 0, vx: rnd(-8, 8), vy: 40, sway: 6, life: 2.2 });
      yield r.w8(62);
    }
    yield r.w8(400);
  },
  *taffy(r) {
    r.to({ gx: 5, gy: -5, ear: 0.9 });
    yield r.w8(400);
    r.to({ ex: 30, ey: -30, b: 8, sy: 1.06, oL: 0.6, oR: 0.6 }, 0.6);
    yield r.w8(800);
    r.to({ ex: 52, ey: -40, b: 14 });
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 60 : -60 });
      yield r.w8(70);
    }
    r.to({ ex: 0, ey: 0, b: 0, ear: 0, oL: 1.35, oR: 1.35 });
    r.kick({ ear: -12 });
    yield r.w8(650);
    r.blink();
    yield r.w8(400);
  },

  // Take off, climb, loop once and land further on. It picks the side with more room.
  *boat(r) {
    const a = r.m.x;
    yield fold(r, "boat");
    r.to({ oL: 1.2, oR: 1.2, gy: 5 });
    yield r.w8(250);
    // The water comes from nowhere, and lifts it up.
    r.to({ water: 1 }, 0.6);
    splash(r, 9, 0.8);
    r.afloat = true;
    r.trim = 0;
    yield r.w8(650);
    r.to({ gy: 0, oL: 1, oR: 1 });
    const to = near(r, 260),
      d = Math.sign(to - a) || 1;
    const what = [...Object.keys(VOYAGE)].sort(() => Math.random() - 0.5).slice(0, 2);
    let sunk = false;
    for (let i = 0; i < 2 && !sunk; i++) {
      yield* sail(r, mix(a, to, i ? 1 : 0.45), 1500);
      sunk = (yield* VOYAGE[what[i]](r, d)) === "sunk";
    }
    if (!sunk) yield* sail(r, a, 2300);
    // Ashore.
    r.afloat = false;
    r.tw("swell", 1, 300);
    r.to({ water: 0, h: 0, t: 0, gx: 0 });
    r.m.deep = 0;
    yield r.w8(500);
    yield unfold(r);
    yield* dripping(r);
  },
  *ball(r) {
    r.to(pose({ ear: 0.84, ey: 4 }));
    yield r.w8(400);
    r.m.fold = 0;
    r.setForm("ball");
    r.squeeze = true;
    const a = r.m.x;
    for (const [i, p] of [0.2, 0.4, 0.58, 0.8, 1].entries()) {
      r.to({ t: i % 2 ? 5 : -5, sy: 0.93 });
      S.crush();
      yield r.tw("fold", p, 120, out);
      r.to({ sy: 1 });
      yield r.w8(110);
    }
    r.squeeze = false;
    r.to({ t: 0, oL: 1.2, oR: 1.2 });
    r.kick({ sy: -2 });
    yield r.w8(450);
    r.blink();
    yield r.w8(250);
    // A ball does not see where it rolls.
    looksAway(r, 1);
    for (const t of [near(r, 230), a]) {
      const n = t - r.m.x,
        s = r.m.spin;
      r.to({ b: 0, sy: 0.94 });
      yield r.w8(130);
      r.to({ sy: 1 });
      r.fn(
        "spin",
        1300,
        (p) => {
          r.m.spin = s + (n / 26) * 57.3 * p;
        },
        ease,
      );
      yield r.tw("x", t, 1300);
      yield r.w8(150);
    }
    r.skids = null;
    yield r.tw("spin", Math.round(r.m.spin / 360) * 360, 300);
    r.m.spin = 0;
    r.to({ sy: 0.82 });
    r.squeeze = true;
    yield r.w8(260);
    r.to({ sy: 1 });
    for (const p of [0.72, 0.46, 0.22]) {
      S.crush();
      r.kick({ sy: 2.2 });
      yield r.tw("fold", p, 110, out);
      yield r.w8(120);
    }
    r.squeeze = false;
    r.to({ gx: -4, gy: 6 });
    yield r.w8(500);
    r.to({ gx: 4 });
    yield r.w8(450);
    r.to({ gx: 0, gy: 0 });
    r.squeeze = true;
    for (let i = 0; i < 6; i++) {
      r.to({ t: i % 2 ? 5 : -5 });
      r.tw("fold", 0.22 * (1 - (i + 1) / 6), 80);
      yield r.w8(85);
    }
    r.setForm("");
    r.v.ear = 0.84;
    r.v.ey = 4;
    r.squeeze = false;
    rest(r);
    r.kick({ ear: 6, sy: 1.5 });
    r.blink();
    yield r.w8(500);
  },
  *splat(r) {
    r.to({ oL: 0.3, oR: 0.3, b: 8, t: 4 }, 0.5);
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, c: 0, sy: 0.11, b: 0, t: 0, ear: -0.5 });
    dust(r, 8);
    yield r.w8(1300);
    r.to({ sy: 0.2 });
    yield r.w8(300);
    r.to({ sy: 0.11 });
    yield r.w8(600);
    r.to({ ax: -5, ay: -60 });
    yield r.w8(350);
    r.to({ sy: 0.6, ay: -14, b: -10, oL: 0.5, oR: 0.5 }, 0.6);
    yield r.w8(500);
    r.to({ sy: 1.12, ay: 0, ax: 0, b: 0 });
    r.kick({ ear: 8 });
    yield r.w8(260);
    rest(r);
    r.blink();
    yield r.w8(400);
  },
  *wind(r) {
    const a = r.m.x;
    r.to({ ear: 0.5, gx: -6 });
    yield r.w8(300);
    const gust = () => r.fx("gust", { x: rnd(-120, -20), y: rnd(0, 95), vx: rnd(330, 480), vy: 0, s: rnd(0.7, 1.4), life: 0.8 });
    r.squeeze = true;
    r.tw("x", clamp(a + 45, r.lo, r.hi), 1900);
    for (let i = 0; i < 22; i++) {
      gust();
      r.to({ b: 26 + (i % 2 ? 5 : -4), t: 7, sy: 0.94, ear: i % 2 ? 1.2 : 0.9, ex: i % 2 ? 14 : 7, ey: 8, lx: -5 });
      yield r.w8(88);
    }
    r.squeeze = false;
    r.to(pose({ b: -6 }));
    yield r.w8(450);
    yield go(r, a);
  },

  *coffee(r) {
    // The mug slides in and slops.
    r.m.mx = 58;
    r.m.ma = 8;
    r.setProp("mug");
    r.to({ gx: 8, gy: 2, oL: 1.2, oR: 1.2, ear: 0.9 });
    r.tw("ma", -7, 300);
    yield r.tw("mx", 0, 420, out);
    r.tw("ma", 0, 180);
    r.to({ oL: 0, oR: 0, c: -1, b: 7 });
    steam(r, 3);
    yield r.w8(650);
    let n = 0,
      last = "";
    do {
      if (r.m.ml < 0.2) yield* refill(r);
      last = n ? pick(["sip", "dip", "sniff", "sip"].filter((k) => k !== last)) : pick(["sip", "hot"]);
      yield* CUP[last](r);
      n++;
      if (lasts(r)) {
        // Looks into the distance until the next one, with its corner around the mug.
        r.to({ oL: 0.85, oR: 0.85, c: 0.5, gx: pick([-5, 4]), gy: -3, b: 2, rx: 5, ry: -2, ear: 0.4 }, 0.5);
        for (let i = 0, k = Math.round(rnd(2, 5)); i < k && lasts(r); i++) {
          if (r.m.ml > 0.3) steam(r, 1);
          yield r.w8(rnd(1200, 2400));
          r.blink();
        }
        r.to({ rx: 0, ry: 0 });
      }
    } while (n < 2 || lasts(r));
    // Bottoms up, and then it works.
    if (r.m.ml > 0.1) yield* CUP.sip(r, true);
    r.to({ gx: 0, gy: 0, b: 0, bl: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(450);
    r.to({ oL: 1.6, oR: 0.8 });
    yield r.w8(160);
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3, sy: 1.12, pr: 0 });
    for (let i = 0; i < 16; i++) {
      r.kick({ b: i % 2 ? 75 : -75, ear: i % 2 ? 3 : -3 });
      yield r.w8(42);
    }
    const x = r.m.x,
      to = near(r, 130);
    if (Math.abs(to - x) > 60) {
      yield go(r, to, { v: 420, rate: 30, lean: 15, ear: -0.8 });
      yield go(r, x, { v: 420, rate: 30, lean: 15, ear: -0.8 });
    }
    r.jump(260);
    yield r.w8(650);
  },
  *read(r) {
    r.setProp("book");
    yield r.w8(400);
    let p = 0;
    do {
      for (const y of [4, 5, 6]) {
        r.to({ gx: -6, gy: y, b: -2 });
        yield r.w8(130);
        r.to({ gx: 6, b: 2 }, 0.4);
        yield r.w8(650);
        // A long line, or something to think about.
        if (lasts(r)) yield r.w8(rnd(2500, 6000));
        if (Math.random() < 0.3) r.blink();
      }
      r.kick({ rx: 70, ry: -60 });
      yield r.w8(180);
      if (p % 3 === 1) {
        // Now it gets exciting, or funny.
        r.to(Math.random() < 0.6 || !lasts(r) ? { oL: 1.3, oR: 1.3, ear: 1 } : { oL: 0, oR: 0, c: -1, sy: 1.03 });
        yield r.w8(lasts(r) ? 1400 : 500);
        r.to({ oL: 1, oR: 1, ear: 0.2, sy: 1 });
      } else if (lasts(r) && Math.random() < 0.25) {
        r.to({ gx: 0, gy: -4 });
        yield r.w8(rnd(1200, 2500));
      }
      p++;
    } while (p < 3 || lasts(r));
    r.to({ oL: 0, oR: 0, c: -1, gx: 0, gy: 0 });
    yield r.w8(700);
    r.to({ pr: 0 });
    yield r.w8(350);
  },
  *balloon(r) {
    r.to({ ear: 1 });
    yield r.w8(200);
    r.setProp("balloon");
    r.to({ gy: -6, gx: 4 });
    yield r.w8(700);
    r.to({ ex: 4, ey: -12, sy: 1.1, gy: 0, oL: 1.2, oR: 1.2, lx: 5, rx: -5, ly: 4, ry: 4 });
    const top = clamp(r.H - 185, 40, 280);
    r.fn("gx", 2800, (p) => r.to({ t: Math.sin(p * 12) * 7, b: Math.sin(p * 12 - 1) * 6 }, 0.6));
    yield r.tw("y", top, 2800);
    r.to({ gy: 6 });
    yield r.w8(500);
    r.to({ gy: -6, oL: 1.5, oR: 1.5 });
    yield r.w8(350);
    r.prop = "";
    r.to({ pr: 0 });
    r.burst("bit", 12, () => ({
      x: 95,
      y: -20,
      vx: rnd(-130, 130),
      vy: rnd(-130, 60),
      g: 200,
      vr: rnd(-400, 400),
      col: "#ff6b7f",
      life: 0.8,
    }));
    yield r.w8(280);
    yield CLIPS.fall(r);
  },
  *umbrella(r) {
    const drops = (n) => {
      for (let i = 0; i < n; i++) {
        const x = rnd(-120, 240),
          y = rnd(-130, -60),
          dry = r.prop && x > 0 && x < 140;
        r.fx("rain", { x, y, vy: 290, life: ((dry ? -42 : 106) - y) / 290 });
      }
    };
    for (let i = 0; i < 7; i++) {
      drops(3);
      r.to({ oL: 0.6, oR: 0.6, ear: -0.5, gy: -5 });
      yield r.w8(110);
    }
    r.to({ ear: 1 });
    yield r.w8(120);
    r.setProp("brolly");
    r.to({ oL: 1, oR: 1, gy: 0 });
    const a = r.m.x,
      x = near(r, 120);
    spawn(go(r, x, { v: 45, ear: 1 }));
    for (let i = 0; i < 24; i++) {
      drops(3);
      yield r.w8(105);
    }
    r.to({ oL: 0, oR: 0, c: -1, ga: 0, b: 0 });
    for (let i = 0; i < 7; i++) {
      drops(1);
      yield r.w8(130);
    }
    r.to({ pr: 0, oL: 1, oR: 1, gx: 0 });
    yield r.w8(300);
    yield go(r, a);
  },
  *workout(r) {
    r.setProp("bell");
    r.to({ oL: 0.8, oR: 0.8 });
    yield r.w8(500);
    for (let i = 0; i < 4; i++) {
      r.to({ sy: 0.76, lx: -6, rx: 6, ear: -0.4 }, 0.7);
      yield r.w8(430);
      r.squeeze = true;
      r.to({ sy: 1.14, lx: 0, rx: 0, ay: -5 }, 0.7);
      if (i === 3)
        for (let k = 0; k < 8; k++) {
          r.kick({ b: k % 2 ? 60 : -60 });
          yield r.w8(60);
        }
      yield r.w8(380);
      r.squeeze = false;
      if (i > 0) sweat(r, i % 2 ? -1 : 1);
    }
    r.to({ pr: 0, sy: 0.8, oL: 0.4, oR: 0.4 });
    dust(r, 6);
    yield r.w8(900);
    r.to({ sy: 1.08, ax: -10, ay: -10, ear: 1.1, ex: 6, ey: -6, oL: 0, oR: 0, c: -1 });
    yield r.w8(900);
  },
  *idea(r) {
    r.to({ gx: -5, gy: -6, b: -5, t: -3, ear: -0.2 });
    yield r.w8(700);
    r.to({ gx: 5, b: 5, t: 3 });
    yield r.w8(700);
    r.to({ oL: 0.4, oR: 0.4, gy: 3 });
    yield r.w8(600);
    yield* BULBS[weighted({ plain: 5, loose: 4, burst: 1.6 })](r);
  },
  *snow(r) {
    r.to({ gy: -6, ear: 1, oL: 1.2, oR: 1.2 });
    for (let i = 0; i < 32; i++) {
      r.burst("flake", 2, () => ({
        x: rnd(-130, 250),
        y: rnd(-150, -60),
        vx: rnd(-8, 8),
        vy: rnd(55, 90),
        sway: 9,
        s: rnd(0.7, 1.5),
        life: rnd(2, 2.8),
      }));
      if (i % 8 === 0) r.to({ gx: i % 16 ? 6 : -6, b: i % 16 ? 5 : -5 });
      if (i === 20) {
        r.to({ oL: 0, oR: 0, c: -1, gy: 0 });
        r.jump(200);
      }
      yield r.w8(130);
    }
    yield r.w8(900);
  },
  *bubbles(r) {
    r.to({ gx: 5, gy: -3, ear: 0.8 });
    let i = 0;
    do {
      r.to({ sy: 1.07, b: -4, gy: -3 });
      yield r.w8(260);
      r.to({ sy: 0.92, b: 6 });
      r.fx("bubble", { x: 102, y: 66, vx: 14 + (i % 4) * 4, vy: -24, s: 0.7 + (i % 2) * 0.3, sway: 4, life: 2.1 });
      yield r.w8(330);
      if (i % 4 === 3 && lasts(r)) {
        // Watches them go.
        r.to({ sy: 1, b: 2, gx: 7, gy: -7 });
        yield r.w8(rnd(2500, 4500));
        r.blink();
        yield r.w8(rnd(800, 2000));
      }
      i++;
    } while (i < 4 || lasts(r));
    r.to({ b: 8, gy: -7, ex: 14, ey: -20 });
    yield r.w8(500);
    r.kick({ ex: 260, ey: -260 });
    yield r.w8(700);
  },
};
