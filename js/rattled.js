// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The days of the skeleton. Whatever it does, wherever it goes, and whenever that is: there is Tab in a bed sheet, and it has a
// question. Neither of them ever says anything. The one asks, the other one falls apart.

// ---- what it wears to work ----

Object.assign(GARB, {
  paperhat: {
    head(g) {
      solid(g, "M-14 -4L-11 -19Q1 -23 14 -19L15.6 -5Q1 -11 -14 -4Z", "#fbf8f0", 2, 0.9);
      g.path("M-13 -9.4Q1 -16 15 -10.4", "", "#d8394f", 2.6, 1);
    },
  },
  apron: {
    chest(g) {
      solid(g, "M-3 -9Q3 -11 8.6 -8L9.4 12Q2 15 -5 12Z", "#fbf8f0", 1.6, 0.9);
      g.path("M-3 -9L-5 -13M8 -8L5 -13", "", "#d8394f", 1.6, 1);
      g.path("M0 2H5.4V7H0Z", "", "#c9d2ee", 1.2, 1);
    },
  },
  goggles: {
    head(g, a) {
      const q = a.tail[1] * 0.4;
      // Leather, and a scarf that knows how fast this is.
      solid(g, "M-14 3C-17 -12 -8 -20 1.4 -20C11 -20 17 -13 15 -4Q8 -8.6 -2 -7.6Q-8 -6.4 -9.6 2L-10.6 8Q-14 8 -14 3Z", "#7a5138", 2.6, 0.9);
      g.path("M-13.4 -6.6Q1 -12.6 15 -7", "", "#4a2f1d", 3.2, 1);
      for (const [x, r2] of [[2, 5.6], [10.6, 4.2]]) {
        g.oval(x, -12.4, r2, 4.4, "#cfe4ff", "#c9a14f", 1.8, 0.95);
        g.path(`M${x - 2} -13.4L${x} -15`, "", WH, 1.3, 0.9);
      }
      g.path(`M-8 12Q${f1(-20 + q)} 10 ${f1(-34 + q * 1.6)} ${f1(13 + Math.sin(a.age * 13) * 3)}`, "", "#3f8f8a", 5, 1);
      g.path(`M-8 12Q${f1(-20 + q)} 10 ${f1(-34 + q * 1.6)} ${f1(13 + Math.sin(a.age * 13) * 3)}`, "", "#54aaa3", 2.4, 1);
    },
  },
  comb: {
    head(g) {
      // Behind its ear, if it had one.
      g.save();
      g.move(-11, -3);
      g.turn(-24, 0, 0);
      solid(g, "M-9 -3H9V0H-9Z", "#5f8ddb", 0.8, 0.8);
      g.path("M-7 0V4M-4.6 0V4M-2.2 0V4M0.2 0V4M2.6 0V4M5 0V4M7.4 0V4", "", "#5f8ddb", 1.2, 1);
      g.restore();
    },
  },
  smock: {
    chest(g) {
      solid(g, "M-9 -10Q0 -13 8.4 -9.6L10 13Q0 17 -10 13Z", "#d7ecf7", 2, 0.9);
      g.path("M4 -10L5.4 14M7 -4H7.1M7.6 2H7.7M8 8H8.1", "", "#7fa9c4", 1.5, 1);
    },
  },
  bowtie: {
    chest(g, a) {
      g.save();
      g.move(4.4, -12);
      g.turn(a.tail[1] * 0.3, 0, 0);
      for (const s of [-1, 1]) solid(g, `M0 0Q${3 * s} -3.6 ${7 * s} -4Q${8.4 * s} 0 ${7 * s} 4Q${3 * s} 3.4 0 0Z`, "#c2485a", 1, 0.8);
      knob(g, 0, 0, 2, 2.2, "#a83a4a", 0.6, 0.7);
      g.restore();
    },
  },
});

// ---- between two halves of a bun ----

const FILLING = {
  low: [6, (g) => {
    solid(g, "M-16 -0.6Q-17.6 -6 -15 -6.4H15Q17.6 -6 16 -0.6Q0 1.6 -16 -0.6Z", "#e0a559", 1.8, 0.9);
  }],
  patty: [5.6, (g) => {
    solid(g, "M-16.6 -1Q-18 -5.6 -15 -6H15Q18 -5.6 16.6 -1Q0 1 -16.6 -1Z", "#7a4b38", 1.6, 0.9);
    g.path("M-10 -3.6H-7M-2 -2.6H1M6 -3.8H9M12 -2.4H13", "", "#4f2c20", 1.3, 0.9);
  }],
  cheese: [1.8, (g) => {
    solid(g, "M-17 -2H17L13 0L9 3.4L4 0H-3L-8 2.6L-12 0Z", "#f5c542", 0.9, 0.8);
  }],
  tomato: [3, (g) => {
    solid(g, "M-14.6 -0.4Q-16 -3 -14 -3.2H14Q16 -3 14.6 -0.4Z", "#d8504a", 0.9, 0.8);
    g.path("M-9 -1.8H-6M-1.6 -1.8H1.4M6 -1.8H9", "", "#ffd0b0", 1.2, 0.9);
  }],
  leaf: [3, (g) => {
    solid(g, "M-18 -1Q-16 3 -13 0Q-10 3.4 -7 0Q-4 3 -1 0Q2 3.4 5 0Q8 3 11 0Q14 3 18 -1Q17 -4 13 -3.6H-13Q-17 -4 -18 -1Z", "#8fbf62", 1.2, 0.8);
  }],
  // A speciality of the house.
  ask: [16, (g, a) => {
    g.save();
    g.move(0, 1);
    g.size(0.46, 0.46);
    drawQuery(g, { age: a.age, n: 0, wob: 0.5, line: 0, long: 0, glows: 0 });
    g.restore();
  }],
  top: [11, (g) => {
    solid(g, "M-16.4 -0.6C-18 -7 -10 -12.6 0 -12.6C10 -12.6 18 -7 16.4 -0.6Q0 1 -16.4 -0.6Z", "#e5ab5f", 3, 0.9);
    for (const [x, y] of [[-8, -7], [-2.6, -9.6], [3.4, -8], [9, -6], [0, -5.4]]) g.oval(x, y, 1.3, 0.9, "#fff3cf", "", 0, 1);
  }],
};
function drawBurger(g, a) {
  let y = 0;
  for (const [i, n] of a.has2.entries()) {
    const [h, f] = FILLING[n];
    g.save();
    g.move(Math.sin(a.age * 2 + i * 1.3) * a.gap * 0.16, -y);
    g.turn(Math.sin(a.age * 1.7 + i) * a.gap * 0.3, 0, 0);
    f(g, a);
    g.restore();
    y += h + a.gap;
  }
  a.tall = y;
}
const burger = (r, x, y, has2, more) => put(r, x, y, [24, 6, 24, 70], drawBurger, Object.assign({ has2, gap: 0 }, more));
// One of them by itself.
const slab2 = (r, b, n, more) => {
  let y = 0;
  for (const q of b.has2) {
    if (q === n) break;
    y += FILLING[q][0] + b.gap;
  }
  b.has2 = b.has2.filter((q) => q !== n);
  return burger(r, b.x, b.y + y, [n], Object.assign({ sudden: true }, more));
};
function drawBooth(g, a) {
  for (const x of [-52, 52]) tube(g, `M${x} 0V-104`, 4.4, "#d9c9a8", 0.8);
  g.path("M-50 -30H50V-96H-50Z", "#6d5a4c", "", 0, 0.28);
  // What there is to eat here: this.
  g.save();
  g.move(-26, -66);
  solid(g, "M-17 11H17V-20H-17Z", "#3a3f55", 1.4, 0.9);
  g.move(0, 4);
  g.size(0.62, 0.62);
  drawBurger(g, { has2: ["low", "patty", "leaf", "top"], gap: 0, age: 0 });
  g.restore();
  // Stripes in the sun.
  for (let i = 0; i < 7; i++) {
    const x = -63 + i * 18;
    solid(g, `M${x} -98L${f1(x * 0.86 + 1)} -120H${f1((x + 18) * 0.86 + 1)}L${x + 18} -98Q${x + 9} ${f1(-88 + Math.sin(a.age * 2.2 + i) * 1.4)} ${x} -98Z`, i % 2 ? "#fbf3e2" : "#d8596b", 1.6, 0.9);
  }
}
function drawCounter(g, a) {
  solid(g, "M-54 0H54V-32H-54Z", "#c98a5a", 3, 1);
  for (let i = 0; i < 6; i++) g.path(`M${-54 + i * 18} -1V-31H${-45 + i * 18}V-1Z`, "#d8596b", "", 0, 0.9);
  solid(g, "M-60 -32H60V-38H-60Z", WOOD, 1.8, 0.9);
  // It is hot there.
  solid(g, "M22 -38H50V-42H22Z", "#4b5160", 1.2, 0.8);
  if (a.hot > 0.05) warmAir(g, a, 36, -44, 22, a.hot);
}
// Whoever is thinking walks slowly, and does not look where.
function dazed(r, k, d) {
  const q = query(r, k.x, k.y + 60, { k: 0.01 });
  slide(r, q, "k", 0.42, 260, spring2);
  q.move = (a) => {
    const [x, h] = headOf(k);
    a.x = k.x + x * k.d;
    a.y = k.y + h + 14 + Math.sin(a.age * 3) * 2;
    a.gone = k.gone;
  };
  k.d = d;
  k.goesOff(d, 74);
  return q;
}
ENDS.burger = {
  // It only wants to know from where on it is none any more.
  *apart(r, d, s, b, k) {
    yield go(r, b.x - 60 * d, { v: 74, rate: 10 });
    r.to({ gx: 7 * d, gy: -3, b: 7 * d, oL: 1.2, oR: 0.9 });
    s.d = -d;
    s.sees = [r.m.x, r.fl + 50];
    yield slide(r, b, "gap", 9, 420, spring2);
    s.to({ lid: 0.9, brow: -0.4, jaw: 0.25 });
    yield r.w8(700);
    const mine = [],
      // Off it comes, and to wherever it suits.
      takes = function* (n, x, y, wears) {
        r.to({ [d > 0 ? "ex" : "ax"]: 17 * d, [d > 0 ? "ey" : "ay"]: 6, b: 12 * d, gy: -3 }, 1.2);
        yield r.w8(150);
        const l = slab2(r, b, n);
        mine.push(l);
        S.pat();
        r.to({ b: 3 * d, ex: 0, ax: 0, ear: 1.2 });
        const [u, v] = typeof x === "function" ? x() : [x, y];
        yield arc(r, l, u, v, 34, 420);
        l.sqV = -3;
        if (wears) l.move = (a, dt) => {
          const [p, q] = wears();
          a.x = nears(a.x, p, 26, dt);
          a.y = nears(a.y, q, 26, dt);
          if (k.gone && a.duck) a.gone = true;
        };
        return l;
      },
      onSkull = () => {
        const [x, y] = s.skull();
        return [x - 1 * s.d, y + 17];
      },
      onDuck = () => [k.x + headOf(k)[0] * k.d, k.y + headOf(k)[1]];
    // Is it still one like this?
    yield* takes("top", onSkull, 0, onSkull);
    const q = yield* wonders(r, [b.x, b.y + 54], { k: 0.42, high: 20 });
    s.to({ lid: 0.5, brow: 0.2, jaw: 0 });
    s.sees = [b.x, b.y + 20];
    yield r.w8(700);
    // And like this?
    const l2 = yield* takes("leaf", onDuck, 0, onDuck);
    l2.duck = true;
    k.sqV = -2;
    slide(r, q, "k", 0.55, 200, spring2);
    yield r.w8(420);
    yield* takes("tomato", () => { const [x, y] = s.skull(); return [x + 5 * s.d, y - 1]; }, 0, () => { const [x, y] = s.skull(); return [x + 6 * s.d, y - 2]; });
    slide(r, mine[mine.length - 1], "kx", 0.44, 120);
    slide(r, mine[mine.length - 1], "ky", 2.4, 120);
    s.to({ brow: 0.6 });
    slide(r, q, "k", 0.7, 200, spring2);
    yield r.w8(420);
    // Somebody has an answer to that.
    const c = cat(r, edgeOf(r, -d), r.base, { d, flees: 520 });
    slide(r, c, "x", b.x - 24 * d, clamp(Math.abs(c.x - b.x) * 1.5, 500, 1500), lin).then(() => {
      const p = slab2(r, b, "patty");
      p.move = (a) => {
        a.x = c.x + 40 * c.d;
        a.y = c.y + 26;
        a.gone = c.gone;
      };
      S.pat();
      c.goesOff(d, 520);
    });
    r.to({ gx: -7 * d, oL: 1.4, oR: 1.4 });
    yield* until(r, () => c.away, 1700);
    r.to({ gx: 7 * d });
    s.d = d;
    yield r.w8(300);
    s.d = -d;
    s.to({ jaw: 0.6, lid: 1.05, brow: -0.6 });
    yield r.w8(500);
    yield* takes("cheese", b.x + 30 * d, b.y + 1);
    slide(r, q, "k", 0.9, 200, spring2);
    yield r.w8(350);
    // There is one half left. It lifts that, and there is nothing under it.
    yield* takes("low", b.x - 34 * d, b.y + 34);
    const last = mine[mine.length - 1];
    slide(r, last, "rot", 24 * d, 200);
    s.sees = [b.x, b.y];
    s.to({ jaw: 1.5, lid: 1.1, brow: -1 });
    r.to({ gy: 2, oL: 1.3, oR: 1.3 });
    slide(r, q, "k", 1.2, 260, spring2);
    yield r.w8(900);
    yield* fallsApart(r, s, 200);
    for (const l of mine) if (!l.duck && l !== last) {
      l.move = null;
      l.g = 900;
      l.low = 38;
      l.vx = rnd(-40, 40);
      l.vy = 60;
    }
    // One of its bones has come over the counter.
    const bit2 = put(r, s.x, r.base + 50, [16, 6, 16, 6], (g) => {
      g.limb("M-10 0H10", 3.4);
      for (const x of [-10, 10]) {
        g.lump(x, -1.6, 2.6, 2.4);
        g.lump(x, 1.8, 2.6, 2.4);
      }
      g.body(BONE, 0, 0.8, "", 1);
    }, { vr: 700 });
    yield arc(r, bit2, r.m.x + 38 * d, r.base + 3, 60, 520);
    bit2.vr = 0;
    bit2.rot = 0;
    S.pat();
    startled(r, { gx: 5 * d, gy: 5, b: 0 });
    yield r.w8(600);
    // Is that still somebody?
    r.to({ [d > 0 ? "ex" : "ax"]: 8 * d, [d > 0 ? "ey" : "ay"]: 30, b: 9 * d });
    yield r.w8(200);
    slide(r, bit2, "rot", 60, 260);
    yield slide(r, bit2, "y", r.fl + 58, 300, out);
    q.move = null;
    slide(r, q, "x", bit2.x, 400);
    slide(r, q, "y", bit2.y + 26, 400);
    slide(r, q, "k", 0.6, 300);
    r.to({ gy: -1, oL: 1.1, oR: 1.1 });
    yield r.w8(900);
    // It looks over the edge, takes what is its own, and shuts the shop.
    yield* pulls2(r, s, { lid: 0.35, slump: 1 });
    s.d = -d;
    s.sees = [bit2.x, bit2.y];
    yield r.w8(300);
    s.to({ lean: 20, lg: 1, lx: 30, ly: 62 });
    yield r.w8(350);
    yield arc(r, bit2, ...s.hand(true), 6, 240);
    bit2.gone = true;
    s.q.rattle = 1;
    s.relax({ lid: 0.7, brow: 1 });
    S.pat();
    yield r.w8(350);
    q.leave(r);
    yield* points2(r, s, 800);
    r.to({ gx: 0, gy: 0, b: 0, oL: 1, oR: 1, ex: 0, ey: 0, ax: 0, ay: 0 });
    r.blink();
    yield r.w8(400);
    // All it has got out of it is half a bun. It is very happy with that.
    last.move = null;
    yield arc(r, last, r.m.x + 6 * d, r.fl + 34, 20, 260);
    last.gone = true;
    glad(r, { bl: 0.5 });
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: i % 2 ? 2 : -2 });
      r.burst("crumb", 2, () => ({ x: 60 + rnd(-8, 8), y: 84, vx: rnd(-50, 50), vy: -40, g: 420, s: 1, life: 0.6 }));
      yield r.w8(170);
    }
    for (const l of mine) if (!l.gone && !l.duck) l.leave(r);
    yield r.w8(300);
  },
  // Trade is a matter of what one has too much of.
  *queue(r, d, s, b, k) {
    const line2 = [k];
    for (let i = 1; i < 3; i++) {
      const q = quietly(r, 0.86, edgeOf(r, d) + i * 60 * d, -d, { sees: [b.x, b.y] });
      line2.push(q);
      slide(r, q, "x", k.x + i * 48 * d, clamp(Math.abs(q.x - k.x) * 4.4, 900, 2600), glide);
    }
    yield go(r, b.x - 60 * d, { v: 74, rate: 10 });
    yield* until(r, () => Math.abs(line2[2].x - k.x) < 110, 2600);
    const lost = [];
    for (const q of line2) {
      // Hungry? Why? Who is it that is hungry?
      const a = yield* wonders(r, [q.x, q.y + 62], { k: 0.42, high: 46, ms: 460 });
      yield r.w8(430);
      a.gone = true;
      q.sqV = -2;
      lost.push(dazed(r, q, d));
      s.d = d;
      s.sees = [q.x + 60 * d, q.y + 20];
      s.to({ head: 6, lid: 0.7, jaw: 0.2 * lost.length, brow: -0.3 * lost.length });
      yield r.w8(420);
    }
    r.to({ ear: 0.8, ex: 0, ey: 0, b: 0 });
    glad(r, { gx: 4 * d });
    yield r.w8(500);
    // It looks into the till. Somebody lives in there.
    s.d = -d;
    s.sees = [s.x - 20 * d, r.base + 36];
    s.to({ head: 18, slump: 1, lid: 0.8, jaw: 0, brow: -0.8 });
    yield r.w8(400);
    const m = enter(r, new Butterfly(s.x - 24 * d, r.base + 46));
    m.col = ["#c9c2b4", "#a89f8e"];
    m.home = [s.x - 60 * d, r.base + 190];
    yield r.w8(700);
    m.leave(r);
    yield* sighs(r, s);
    // One of them has been left lying about.
    const one = query(r, r.m.x + 40 * d, r.fl + 88, { k: 0.1 });
    slide(r, one, "k", 0.46, 220, spring2);
    r.to({ ear: 1.3, ey: -10, ex: 3 * d, gx: 6 * d, oL: 1.2, oR: 1.2, c: 0.5 });
    yield arc(r, one, b.x - 2 * d, b.y + 34, 30, 460);
    S.pat();
    s.sees = [one.x, one.y + 10];
    s.to({ slump: 0.5, head: 6, lid: 0.6, brow: 0 });
    yield r.w8(900);
    // Now wait a moment.
    s.to({ lid: 1.05, head: -6, rg: 1, rx: 14, ry: 73, point: 1, slump: 0 });
    r.fx("bang", off(r, s, 0, 116, { vy: -14, s: 1.1, life: 0.6 }));
    yield r.w8(500);
    s.to({ rg: 1, rx: 20, ry: 50, point: 0 });
    b.has2 = ["low"];
    const lid2 = burger(r, b.x, b.y + 30, ["top"], { sudden: true });
    yield arc(r, lid2, b.x - 4 * d, b.y + 62, 6, 200);
    yield slide(r, one, "y", b.y + 6, 180, inn);
    one.gone = true;
    b.has2 = ["low", "ask"];
    S.pat();
    yield slide(r, lid2, "y", b.y + 22, 180, inn);
    lid2.gone = true;
    b.has2 = ["low", "ask", "top"];
    b.sqV = -3;
    S.pat();
    s.relax({ joy: 0.6, lid: 0.9 });
    s.d = d;
    yield r.w8(500);
    // Somebody tries it.
    const t = quietly(r, 1, edgeOf(r, d), -d, { sees: [b.x, b.y] });
    yield slide(r, t, "x", b.x + 72 * d, clamp(Math.abs(t.x - b.x) * 2.6, 700, 1700), out);
    const eats = burger(r, b.x, b.y, ["low", "ask", "top"], { sudden: true });
    b.has2 = [];
    yield arc(r, eats, t.x - 18 * d, t.y + 30, 24, 360);
    t.beak = 1;
    yield r.w8(200);
    eats.gone = true;
    for (let i = 0; i < 5; i++) {
      t.beak = i % 2 ? 0.7 : 0;
      r.burst("crumb", 2, () => off(r, t, -18 * d, 30, { vx: rnd(-50, 50), vy: -40, g: 420, s: 1, life: 0.6 }));
      yield r.w8(140);
    }
    t.beak = 0;
    yield r.w8(300);
    t.joy = true;
    startles(t);
    r.burst("heart", 3, (i) => off(r, t, -14 + i * 14, 52, { vy: -30, sway: 6, s: 0.9, life: 1.3 }));
    yield* quacks(r, t, 3, { ms: 150 });
    // It gets about. All of them come back, and faster than they have gone.
    const crowd = [0, 1, 2].map((i) => quietly(r, 0.86, edgeOf(r, d) + i * 40 * d, -d, { sees: [b.x, b.y] }));
    crowd.forEach((q, i) => slide(r, q, "x", t.x + (i + 1) * 44 * d, clamp(Math.abs(q.x - t.x) * 1.9, 600, 1500), out));
    startled(r, { gx: 7 * d });
    s.to({ jaw: 0.5, joy: 1 });
    yield r.w8(900);
    for (let i = 0; i < 6; i++) {
      const q = [t].concat(crowd)[i % 4],
        n = burger(r, s.x + 10 * d, b.y + 4, ["low", "ask", "top"], { k: 0.8 });
      s.to({ rg: 1, rx: i % 2 ? 27 : 18, ry: i % 2 ? 56 : 46 }, 0.7);
      arc(r, n, q.x - 12 * d, q.y + 32, 40, 420).then(() => {
        n.gone = true;
        q.sqV = -2;
        q.joy = true;
      });
      const m2 = put(r, q.x, q.y + 30, [8, 8, 8, 8], (g, a) => g.oval(0, 0, 5.4 * Math.max(0.2, Math.abs(Math.cos(a.age * 9))), 5.4, "#ffd23d", "#c99a12", 1.4, 1));
      arc(r, m2, b.x + 12 * d, b.y + 3, 54, 480).then(() => {
        m2.gone = true;
        S.pat();
      });
      yield r.w8(230);
    }
    yield r.w8(400);
    // There is one on the house.
    s.d = -d;
    s.sees = [r.m.x, r.fl + 50];
    s.to({ rg: 1, rx: 30, ry: 58, joy: 1, lid: 1, jaw: 0.2 });
    const gift = burger(r, ...s.hand(), ["low", "patty", "cheese", "leaf", "top"], { k: 0.9 });
    yield r.w8(400);
    yield arc(r, gift, r.m.x + 34 * d, r.fl + 40, 20, 360);
    glad(r, { gx: 4 * d, bl: 0.5 });
    gift.move = (a) => {
      a.x = r.m.x + 34 * d + r.v.b * 0.5;
      a.y = r.fl + 40;
    };
    yield r.w8(900);
    gift.move = null;
    yield arc(r, gift, r.m.x + 8 * d, r.fl + 30, 14, 240);
    gift.gone = true;
    r.burst("crumb", 5, () => ({ x: 60 + rnd(-8, 8), y: 84, vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.6 }));
    r.kick({ sy: -3 });
    yield r.w8(700);
    for (const q of [t].concat(crowd)) q.leave(r);
  },
  // The only way to get some peace.
  *truce(r, d, s, b, k) {
    yield go(r, b.x - 60 * d, { v: 74, rate: 10 });
    s.d = -d;
    s.sees = [r.m.x, r.fl + 60];
    const stuck = [];
    for (let i = 0; i < 3; i++) {
      const q = yield* wonders(r, [s.skull()[0] + (i - 1) * 9, s.skull()[1] + 16], { k: 0.4, high: 26, ms: 360 });
      stuck.push(q);
      yield r.w8(330);
      s.q.rattle = 0.5;
      S.pat();
      const lay = (i - 1) * 9;
      q.move = (a) => {
        const [x, y] = s.skull();
        a.x = x + lay;
        a.y = y + 16;
        a.rot = lay * 3;
      };
      s.to({ lid: 0.55 - i * 0.16, brow: 0.2 + i * 0.35, head: 4 + i * 4 });
      yield r.w8(220);
    }
    yield r.w8(500);
    // Without a word.
    s.to({ rg: 1, rx: 27, ry: 50, lean: 14, lid: 0.35, brow: 0.6 });
    yield r.w8(260);
    b.move = (a) => {
      const [x, y] = s.hand();
      a.x = x + 6 * s.d;
      a.y = y - 12;
    };
    yield r.w8(120);
    s.to({ rx: 33, ry: 54, lean: 26 }, 0.7);
    r.to({ oL: 1.5, oR: 1.5, gx: 4 * d, b: 0, ex: 0, ey: 0, ear: 0.6 });
    yield r.w8(230);
    b.move = null;
    yield arc(r, b, r.m.x + 6 * d, r.fl + 26, 4, 120);
    b.gone = true;
    S.crush();
    r.kick({ sy: -4, b: -80 * d });
    r.squeeze = true;
    r.burst("crumb", 6, () => ({ x: 60 + rnd(-14, 14), y: 88, vx: rnd(-110, 110), vy: rnd(-120, -30), g: 480, s: 1.1, life: 0.7 }));
    s.relax({ lid: 0.4 });
    yield r.w8(300);
    r.squeeze = false;
    // It is silent. It chews. That is all that one hears.
    r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: 0, bl: 0.5 });
    for (let i = 0; i < 8; i++) {
      r.to({ sy: i % 2 ? 0.93 : 1.03, b: i % 2 ? 3 : -3 }, 1);
      if (i === 3) r.to({ oL: 0, oR: 0, c: -1 });
      if (i % 2) r.fx("crumb", { x: 60 + rnd(-8, 8), y: 90, vx: rnd(-30, 30), vy: -20, g: 420, s: 0.8, life: 0.5 });
      yield r.w8(190);
    }
    r.burst("heart", 2, (i) => ({ x: 46 + i * 26, y: 18, vy: -28, sway: 5, s: 0.9, life: 1.3 }));
    s.sees = [s.x, s.y + 200];
    s.to({ head: -8, lid: 1 });
    yield r.w8(500);
    for (const q of stuck) {
      q.move = null;
      q.g = 700;
      q.vx = rnd(-60, 60);
      q.vy = 90;
      q.vr = 200;
      q.landed = (a) => a.leave(r);
      yield r.w8(130);
    }
    // Nothing. Not one. It has forgotten what that is like.
    s.sees = [r.m.x, r.fl + 40];
    s.to({ joy: 1, lid: 1, head: 5, rg: 1, rx: 20, ry: 42, lg: 1, lx: 22, ly: 42, slump: 0.9, lean: 12 }, 1.6);
    yield r.w8(900);
    // It has one itself. It does not get very far down.
    const own = burger(r, s.x + 14 * s.d, r.base + 44, ["low", "patty", "cheese", "tomato", "top"], { k: 0.1 });
    slide(r, own, "k", 0.9, 200, spring2);
    yield r.w8(400);
    for (let i = 0; i < 2; i++) {
      own.move = null;
      s.to({ rx: 14, ry: 68, jaw: 0.7, joy: 0.6 });
      yield arc(r, own, s.skull()[0] + 12 * s.d, s.skull()[1] - 18, 0, 240);
      s.to({ jaw: 0 });
      S.pat();
      own.k = 0.9 - 0.25 * (i + 1);
      yield r.w8(220);
      r.burst("crumb", 4, () => off(r, s, rnd(-4, 8) * s.d, 58, { vx: rnd(-20, 20), vy: 10, g: 620, s: 1.3, life: 0.6 }));
      s.to({ rx: 20, ry: 46 });
      yield arc(r, own, s.x + 16 * s.d, r.base + 46, 0, 240);
      s.sees = [s.x, r.base + 30];
      s.to({ head: 14, lid: 0.8 });
      yield r.w8(380);
      k.sees = [s.x, r.base + 30];
      s.sees = [r.m.x, r.fl + 40];
      s.to({ head: 4, lid: 1, joy: 1 });
      yield r.w8(200);
    }
    own.leave(r);
    k.joy = true;
    glad(r, { gx: 4 * d, bl: 0.4 });
    yield r.w8(900);
    r.to({ bl: 0 });
  },
};
CLIPS.burger = function* (r) {
  const d = yield* stage(r, 340),
    x = clamp(r.m.x + 190 * d, 76, r.U - 76),
    rear = put(r, x, r.base, [70, 4, 70, 130], drawBooth, { back: true, d: 1 }),
    s = bones(r, x + 4 * d, { d, back: true, wears: ["paperhat", "apron"], pose: { heap: 1 }, sees: [x + 70 * d, r.base + 30] }),
    front = put(r, x, r.base, [64, 2, 64, 50], drawCounter, { back: true, d, hot: 0 }),
    gone2 = () => [rear, front];
  s.q.heap = 1;
  s.exit = (a) => {
    // It ducks, and is gone together with its shop.
    a.goal.heap = 1;
    a.until = a.age + 0.9;
  };
  grows(r, rear, 380);
  yield grows(r, front, 380);
  slide(r, front, "hot", 1, 600);
  r.to({ gx: 7 * d, oL: 1.2, oR: 1.2, ear: 1 });
  yield* pulls2(r, s, { lid: 0.5 });
  const k = quietly(r, 1, edgeOf(r, d), -d, { sees: [x, r.base + 50], flees: 170 });
  slide(r, k, "x", x + 84 * d, clamp(Math.abs(k.x - x) * 3.4, 900, 2300), glide).then(() => { k.nod = 0; });
  // Up, over, and down again.
  const p = burger(r, x + 36 * d, r.base + 42, ["patty"], { k: 0.9, back: true });
  for (let i = 0; i < 2; i++) {
    s.to({ rg: 1, rx: 26, ry: 47, head: 14, lean: 9 });
    yield r.w8(280);
    s.to({ ry: 58, head: -6 }, 0.7);
    s.sees = [x + 36 * d, r.base + 120];
    slide(r, p, "rot", (i + 1) * 180, 520, lin);
    S.glide();
    yield arc(r, p, x + 36 * d, r.base + 42, 62, 540);
    p.sqV = -2;
    S.pat();
    r.burst("steam", 2, () => off(r, p, rnd(-8, 8), 4, { vx: rnd(-14, 14), vy: -34, s: 0.8, life: 0.7 }));
  }
  s.sees = [x - 30 * d, r.base + 40];
  p.rot = 0;
  // From below to above, as it has always been done.
  const b = burger(r, x - 30 * d, r.base + 38, [], { d: 1 });
  s.d = -d;
  s.to({ rg: 1, rx: 24, ry: 52, head: 10, lean: 6 });
  for (const n of ["low", "patty", "cheese", "tomato", "leaf", "top"]) {
    if (n === "patty") {
      yield arc(r, p, b.x, b.y + 6, 26, 260);
      p.gone = true;
    }
    b.has2 = b.has2.concat(n);
    b.sqV = -1.6;
    s.to({ ry: 46 + b.has2.length * 2, rx: b.has2.length % 2 ? 26 : 20 }, 0.7);
    S.pat();
    yield r.w8(150);
  }
  s.to({ rg: 0, head: -4, joy: 0.7, lid: 0.9 });
  shinesOn(r, b, 26);
  yield r.w8(500);
  s.to({ joy: 0, lid: 0.55, head: 4 });
  s.sees = [k.x, k.y + 30];
  s.d = d;
  r.to({ gx: 6 * d, gy: -2 });
  yield* until(r, () => Math.abs(k.x - x) < 90, 1500);
  // There is a small matter that somebody would like to have cleared up.
  yield* ends(r, "burger", d, s, b, k);
  if (!b.gone) b.leave(r);
  if (!k.gone && !k.leaving) k.leave(r);
  s.leave(r);
  yield r.w8(500);
  s.gone = true;
  for (const a of gone2()) a.leave(r);
  rest(r);
};

// ---- where is it going in such a hurry? ----

function drawRacer(g, a) {
  const w = a.x * 4.6 * a.d,
    buzz = a.runs ? Math.sin(a.age * 74) * 0.5 * a.runs : 0,
    s = a.who;
  g.move(0, buzz);
  g.turn(a.tip, -36, 0);
  if (a.fire > 0.02) {
    g.save();
    g.move(-63, -17);
    g.turn(-90, 0, 0);
    flame(g, a.age * 2.2, 0, 0, 4.4, 14 + 30 * a.fire, 0);
    g.restore();
  }
  for (const x of [-37, 37]) wheel(g, x + 5, -11, 10, w, "#2f3038", "#8d95a6", 9, 0.24);
  // Whoever sits in it: from the collarbones upwards.
  if (s) {
    const q = s.q,
      lean = -q.lean * 0.4 + a.back2;
    g.save();
    g.move(-15, -27);
    g.turn(lean, 0, 0);
    g.limb("M-1 4L1 -13", 3.2);
    for (const y of [-3, -8]) g.limb(`M-5 ${y - 1}Q3 ${y + 3} 8 ${y}`, 2.3);
    g.body(BONE, 0, 0.8, "", 1);
    g.save();
    g.move(5 + q.nx, -25 - q.ny);
    g.turn(q.head, 0, 0);
    drawSkull(g, s);
    g.restore();
    const [hx, hy] = q.rg > 0.5 ? [q.rx - 8, 34 - q.ry] : [21, -3];
    tube(g, `M0 -11Q${f1(hx * 0.4 + 2)} ${f1(Math.max(hy, -11) + 6)} ${f1(hx)} ${f1(hy)}`, 3, BONE, 0.8);
    knob(g, hx, hy, 2.8, 2.8, BONE, 0, 0.8);
    g.restore();
  }
  // From the time when one could still see where the engine is.
  solid(g, "M-60 -12Q-64 -25 -48 -27L-27 -29Q-20 -36 -7 -35L9 -31Q42 -28 60 -15Q63 -10 58 -8H-55Q-59 -8 -60 -12Z", "#d8394f", 5, 1);
  g.path("M-52 -18Q0 -24 56 -13", "", "#fbf3e2", 3, 1);
  solid(g, "M-26 -28Q-18 -34 -4 -31L0 -27Q-12 -25 -26 -28Z", "#4a2f35", 0.8, 0.7);
  solid(g, "M2 -31L10 -41L13 -40L8 -30Z", "#cfe4ff", 0.6, 0.7, 0.75);
  g.oval(-42, -18, 8.4, 8, "#fbf3e2", "#8f1f35", 1.2, 1);
  // Its number: nothing. It has not won anything yet.
  g.oval(-42, -18, 2.6, 3.8, "", "#4a4560", 1.8, 1);
  g.path("M20 -25L23 -14M27 -23.6L30 -14M34 -22L37 -14", "", "#8f1f35", 1.8, 0.9);
  tube(g, "M10 -13Q-20 -7 -62 -14", 3, "#aeb6c2", 0.8);
  tube(g, "M4 -30L9 -38", 2.2, "#4b5160", 0.6);
  g.oval(9.6, -38.6, 2, 5.4, "", "#4b5160", 2, 1);
  solid(g, "M58 -19Q66 -16 64 -9L58 -8Z", "#aeb6c2", 1, 0.8);
  for (const x of [-37, 37]) wheel(g, x, -11.6, 11.4, w, "#33343c", "#aeb6c2", 9, 0.24);
}
// It drives there. ride: Tab goes with it, so far from its middle, and that high.
function* roars(r, c, x, ms, e = ease, ride) {
  const x0 = c.x;
  let last = 0;
  yield r.fn("drive", ms, (p) => {
    const was = c.x;
    c.x = mix(x0, x, p);
    const v = Math.abs(c.x - was);
    if (ride) {
      r.m.x = c.x + ride[0];
      r.m.y = ride[1] + Math.sin(c.x * 0.13) * Math.min(1.6, v * 0.2);
    }
    if (Clock.now - last > 60 && v > 2 && c.x > -60 && c.x < r.U + 60) {
      last = Clock.now;
      r.fx("puff", off(r, c, -58 * c.d, 12, { vx: -50 * c.d, vy: -18, s: rnd(0.5, 0.9), grow: 0.6, life: 0.6 }));
      if (v > 9) r.fx("dash", off(r, c, rnd(-40, 40), rnd(20, 60), { vx: -260 * c.d, vy: 0, s: 1, life: 0.25 }));
    }
  }, e);
}
// Two notes, and they do not go together.
function honks(r, c, n = 2) {
  for (let i = 0; i < n; i++)
    r.later(i * 170, () => {
      S.pat();
      c.shake = 1.5;
      r.fx("note", off(r, c, 44 * c.d, 46, { vx: 40 * c.d, vy: -34, sway: 3, s: 1.1, life: 0.7 }));
    });
}
ENDS.racer = {
  // It is faster than everything. Except for that one.
  *beside(r, d, c, s) {
    const run2 = function* (to, ms) {
      const x0 = c.x,
        y0 = r.m.x,
        way = Math.sign(to - x0);
      c.d = way;
      c.runs = 1;
      c.fire = 1;
      S.glide();
      s.to({ lean: 14, brow: 0.6, lid: 0.7 });
      s.sees = [c.x + 400 * way, 40];
      r.dir = way;
      r.rate = 30;
      r.hurry = true;
      // With its corners behind its back, and hardly out of breath.
      r.to({ ga: 0.9, b: 5 * way, gx: -5 * way, gy: 0, oL: 1.05, oR: 1.05, c: 0.5, brow: 0 });
      let last = 0,
        seen2 = 0;
      yield r.fn("drive", ms, (p) => {
        c.x = mix(x0, to, p);
        r.m.x = clamp(mix(y0, to + 64 * way, clamp(p * 1.06, 0, 1)), r.lo, r.hi);
        if (Clock.now - last > 70) {
          last = Clock.now;
          r.fx("puff", off(r, c, -58 * way, 12, { vx: -60 * way, vy: -16, s: 0.8, grow: 0.6, life: 0.6 }));
          r.fx("dash", off(r, c, rnd(-40, 40), rnd(20, 70), { vx: -260 * way, vy: 0, s: 1, life: 0.25 }));
        }
        // It looks to the side. No. It looks once more.
        if (!seen2 && p > 0.3) {
          seen2 = 1;
          s.sees = [r.m.x, 40];
          s.to({ head: -4, lid: 1.1, brow: -0.5, jaw: 0.5 });
          r.fx("ask", { x: 96, y: 6, vy: -16, s: 1, life: 0.7 });
        }
      }, inn);
      r.hurry = false;
      r.to({ ga: 0, b: 0 });
      r.rate = 9;
    };
    const side = c.x < r.U / 2 ? 1 : -1;
    yield* run2(side > 0 ? r.U + 130 : -130, clamp(Math.abs((side > 0 ? r.U : 0) - c.x) * 1.9, 900, 2200));
    r.to({ gx: 6 * side, oL: 0.8, oR: 0.8 });
    yield r.w8(700);
    glad(r, { gx: 0 });
    yield r.w8(300);
    // Back again, and much faster than that. It has shaken it off. It thinks.
    c.d = -side;
    s.relax({ joy: 0.5, lid: 0.9 });
    s.sees = [c.x - 500 * side, 60];
    c.fire = 1.3;
    r.to({ oL: 1.2, oR: 1.2, gx: 7 * side, c: 0.5 });
    const goes = roars(r, c, r.m.x + 6 * side, 460, lin);
    yield r.w8(180);
    r.jump(330);
    yield* goes;
    r.ground(null);
    // It lands on the bonnet. There is a good view from there.
    r.squeeze = false;
    r.to({ gx: 5 * side, gy: 1, oL: 1, oR: 1, sy: 0.92, b: -8 * side });
    s.sees = null;
    const end = side > 0 ? 120 : r.U - 120,
      far = clamp(Math.abs(c.x - end), 200, 2400);
    r.later(420, () => {
      s.sees = [r.m.x, 70];
      s.to({ joy: 0, lid: 1.15, jaw: 1, brow: -0.8, head: -9 });
      r.fx("ask", { x: 92, y: 6, vy: -16, s: 1.1, life: 0.8 });
    });
    yield* roars(r, c, end, clamp(far * 1.5, 900, 2600), lin, [45 * -side, 27]);
    // The brakes are good. It is not strapped in.
    S.crush();
    c.fire = 0;
    c.runs = 0;
    slide(r, c, "tip", 9 * -side * c.d, 160).then(() => slide(r, c, "tip", 0, 300, spring2));
    r.to({ sy: 1 });
    yield r.w8(300);
    // Then it gets off. This is not going to be settled by engines.
    c.who = null;
    const w = bones(r, c.x - 6 * side, { d: -side, wears: ["goggles"], pose: { lid: 0.4, brow: 0.7 }, sees: [r.m.x, 60] });
    w.y = r.base + 12;
    slide(r, w, "x", c.x + 78 * side, 460);
    yield arc(r, w, c.x + 78 * side, r.base, 40, 420);
    w.d = -side;
    r.to({ gx: 7 * side });
    yield r.w8(300);
    w.to({ rg: 1, rx: 24, ry: 44, lean: 10 });
    yield* sighs(r, w);
    w.d = side;
    slide(r, w, "x", c.x + 300 * side, 3400, lin);
    yield r.w8(900);
    // So it has a car now.
    r.to({ gx: 0, gy: -3, oL: 1.3, oR: 1.3 });
    yield r.w8(500);
    glad(r, { gx: 6 * side });
    r.jump(110);
    const x1 = r.m.x;
    yield r.fn("path", 300, (p) => {
      r.m.x = mix(x1, c.x + 15 * side, p);
      r.m.y = 27 - 9 * p + 40 * p * (1 - p);
    }, lin);
    c.d = side;
    c.runs = 1;
    honks(r, c, 2);
    yield r.w8(400);
    r.to({ gx: 7 * side, b: -5 * side, ear: 1.3 });
    slide(r, w, "x", w.x + 700 * side, 2600);
    yield* roars(r, c, clamp(w.x + 40 * side, 90, r.U - 90), 1500, ease, [-15 * side, 18]);
    w.sees = [r.m.x, 80];
    w.to({ jaw: 1, lid: 1.1, brow: -1, lean: 16 });
    r.fx("ask", { x: 92, y: 6, vy: -16, s: 1.1, life: 0.8 });
    yield r.w8(600);
    w.goesOff(side, 380);
    c.runs = 0;
    r.to({ gx: 6 * side, b: 0 });
    yield r.w8(800);
    r.jump(130);
    yield r.tw("y", 0, 220);
  },
  // The signs were quite clear.
  *circle(r, d, c, s) {
    const p = put(r, clamp(r.m.x + 6 * d, 60, r.U - 60), r.base, [40, 4, 40, 130], (g, a) => {
      tube(g, "M0 0V-118", 5, WOOD2, 0.8);
      g.save();
      g.move(0, -104);
      g.size(Math.abs(a.way2) < 0.08 ? 0.08 : a.way2, 1);
      solid(g, "M-16 -9H22L34 0L22 9H-16Z", "#fbf3e2", 1.6, 0.9);
      g.path("M-9 0H20M13 -5L20 0L13 5", "", "#d8394f", 3.2, 1);
      g.restore();
      knob(g, 0, -119, 4, 4, BRASS, 1, 0.8);
    }, { way2: d, back: true });
    grows(r, p, 300);
    r.to({ gx: 6 * d, oL: 1, oR: 1 });
    yield r.w8(500);
    // It asks where that goes. And turns it round, to see it better.
    const turn3 = function* () {
      r.to({ ear: 1.35, ex: 2 * d, ey: -14, gy: -5, gx: 0 }, 1.3);
      yield r.w8(120);
      S.pat();
      yield slide(r, p, "way2", -Math.sign(p.way2), 200);
      r.to({ ear: 1, ey: 0, ex: 0, gy: 0 });
    };
    c.runs = 1;
    s.to({ lean: 12, lid: 0.7 });
    const way = Math.min(200, Math.abs(clamp(p.x + 200, 90, r.U - 90) - p.x), Math.abs(clamp(p.x - 200, 90, r.U - 90) - p.x)) || 120;
    let side = Math.sign(c.x - p.x) || 1;
    for (let i = 0; i < 3; i++) {
      // It follows the arrow, as one does.
      const to = Math.sign(p.way2);
      c.d = to;
      c.back = i % 2 === 0;
      s.sees = [p.x, r.base + 104];
      yield* roars(r, c, p.x + way * to, clamp(Math.abs(p.x + way * to - c.x) * 2.7, 420, 1100));
      side = to;
      slide(r, c, "tip", 5, 100).then(() => slide(r, c, "tip", 0, 200));
      yield* turn3();
      c.d = Math.sign(p.way2);
      s.to({ head: 9, brow: 0.3 + i * 0.3 });
      yield r.w8(230);
    }
    // Then it does not look at the arrow any more.
    slide(r, p, "way2", -p.way2, 200);
    S.glide();
    c.fire = 0.7;
    s.sees = null;
    s.to({ lid: 1, jaw: 0.6, head: 10, brow: -0.5 });
    const a0 = side > 0 ? 0 : Math.PI,
      eyes2 = (x) => r.to({ gx: clamp((x - r.m.x) / 14, -8, 8), oL: 1.2, oR: 1.2 });
    yield r.fn("drive", 4200, (q) => {
      const a = a0 + ease(q) * Math.PI * 2 * 5,
        u = Math.cos(a),
        v = Math.sin(a);
      c.x = p.x + u * way * 0.86;
      c.y = r.base;
      c.back = v < 0;
      c.d = v > 0 ? -1 : 1;
      c.k = 1 + 0.09 * v;
      c.tip = -4 * c.d;
      eyes2(c.x);
      if (Math.random() < 0.3) r.fx("puff", off(r, c, -58 * c.d, 12, { vx: -40 * c.d, vy: -18, s: 0.7, grow: 0.6, life: 0.6 }));
    }, lin);
    c.k = 1;
    c.tip = 0;
    c.fire = c.runs = 0;
    c.back = false;
    slide(r, p, "way2", 0.1, 90).then(() => slide(r, p, "way2", d, 200, spring2));
    S.crush();
    yield r.w8(200);
    // Round and round it goes, and that is only its skull.
    s.to({ lid: 0.6, jaw: 0.4, brow: -0.4 });
    for (let i = 0; i < 8; i++) {
      s.to({ nx: 5 * Math.cos(i * 1.1), ny: 3 * Math.sin(i * 1.1), head: 14 * Math.sin(i * 1.1) });
      if (i % 2) r.fx("twinkle", off(r, c, (-14 + 12 * Math.cos(i)) * c.d, 80, { vx: rnd(-20, 20), vy: -12, s: 0.8, life: 0.8 }));
      yield r.w8(150);
    }
    c.who = null;
    const w = bones(r, c.x - 10 * c.d, { d: -c.d, wears: ["goggles"], pose: { lid: 0.5 } });
    w.y = r.base + 12;
    yield arc(r, w, clamp(c.x + 74 * -c.d, 40, r.U - 40), r.base, 30, 380);
    for (let i = 0; i < 3; i++) {
      w.to({ lean: i % 2 ? 24 : -20, head: i % 2 ? -16 : 20, rg: 1, rx: i % 2 ? 22 : -14, ry: 64, lg: 1, lx: i % 2 ? 24 : -10, ly: 60 });
      slide(r, w, "x", w.x + (i % 2 ? 14 : -14), 260);
      yield r.w8(280);
    }
    yield* fallsApart(r, w, 500);
    r.to({ gx: clamp((w.x - r.m.x) / 14, -8, 8), gy: 4, oL: 1.2, oR: 1.2 });
    yield go(r, w.x - 58 * Math.sign(w.x - r.m.x), { v: 80, rate: 10 });
    const h = Math.sign(w.x - r.m.x) || 1;
    // There, there.
    for (let i = 0; i < 3; i++) {
      r.to({ [h > 0 ? "ex" : "ax"]: 22 * h, [h > 0 ? "ey" : "ay"]: i % 2 ? 34 : 22, b: 9 * h, gx: 6 * h, gy: 4 });
      yield r.w8(230);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    const q = yield* wonders(r, [w.x, w.y + 46], { k: 0.4, high: 20 });
    yield r.w8(700);
    w.to({ lid: 0.05 });
    yield r.w8(800);
    q.leave(r);
    p.leave(r);
    yield* pulls2(r, w);
  },
  // Nothing goes any more. Then somebody has to pull.
  *hook(r, d, c, s) {
    c.runs = 1;
    s.to({ lean: 10, lid: 0.7 });
    c.d = d;
    yield* roars(r, c, clamp(c.x + 150 * d, 110, r.U - 110), 1000, out);
    for (let i = 0; i < 3; i++) {
      c.shake = 4;
      c.runs = 1.6;
      r.burst("puff", 3, () => off(r, c, 40 * d, 30, { vx: rnd(-20, 30) * d, vy: rnd(-60, -30), s: 1.1, grow: 0.7, life: 0.9 }));
      S.pat();
      yield r.w8(300);
      c.runs = 0;
      yield r.w8(150);
    }
    s.to({ head: 14, lid: 0.3, slump: 1, brow: -0.4 });
    r.to({ gx: 7 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    // Its skull goes down on the wheel. It hoots.
    s.to({ nx: 13, ny: -17, head: 40, lid: 0 });
    yield r.w8(300);
    honks(r, c, 1);
    yield r.w8(900);
    yield go(r, clamp(c.x + 152 * d, r.lo, r.hi), { v: 120, rate: 13 });
    // It turns to it. It has a question that is good for something, for once.
    r.to({ gx: -7 * d, ear: 1.35, ey: -14, ex: 0 });
    yield r.w8(260);
    const q = query(r, ...tipOf(r), { k: 0.1, wob: 0 });
    slide(r, q, "k", 0.8, 240, spring2);
    yield r.w8(420);
    s.sees = [q.x, q.y];
    s.to({ nx: 0, ny: 0, head: 0, lid: 0.4 });
    yield r.w8(500);
    // It comes in from the side, and grips.
    slide(r, q, "rot", 90 * d, 300);
    q.d = -1;
    yield arc(r, q, c.x + 88 * d, r.base + 13, 10, 340);
    S.pat();
    c.shake = 3;
    s.to({ lid: 1, head: -4, jaw: 0.2 });
    q.move = (a) => {
      a.x = c.x + 88 * d;
      a.y = r.base + 13;
      a.rot = 90 * d;
    };
    const rope = put(r, q.x, q.y, [130, 60, 130, 60], (g, a) => {
      const x = (r.m.x + 20 * -d - a.x),
        y = -(r.fl + 34 - a.y);
      g.path(`M0 0Q${f1(x / 2)} ${f1(y / 2 + a.slack)} ${f1(x)} ${f1(y)}`, "", "#8f6a3c", 3.4, 1);
      g.path(`M0 0Q${f1(x / 2)} ${f1(y / 2 + a.slack)} ${f1(x)} ${f1(y)}`, "", "#d9b466", 1.8, 1);
    }, { slack: 16, move: (a) => { a.x = q.x + 10 * d; a.y = q.y; } });
    r.to({ gx: 5 * d, ear: 0.6, ex: d > 0 ? -44 : 0, ey: 30, b: 0 });
    yield r.w8(300);
    // Heave.
    for (let i = 0; i < 3; i++) {
      r.squeeze = i < 2;
      slide(r, rope, "slack", 0, 120);
      r.to({ b: 26 * d, sy: 0.9, lx: -10 * d, rx: -10 * d });
      c.shake = 2;
      yield r.w8(300);
      r.to({ b: 12 * d });
      slide(r, rope, "slack", 9, 160);
      if (i) sweat(r, -d);
      yield r.w8(160);
    }
    r.squeeze = false;
    r.to({ lx: 0, rx: 0 });
    slide(r, rope, "slack", 0, 160);
    const x0 = r.m.x,
      x1 = clamp(r.m.x + 260 * d, r.lo, r.hi),
      c0 = c.x;
    r.dir = d;
    r.rate = 9;
    r.to({ ga: 0.9, b: 20 * d, brow: 0.4, gx: 5 * d, oL: 0.8, oR: 0.8 });
    s.to({ lid: 0.7, joy: 0.4, lean: -9, head: -7 });
    r.later(900, () => {
      // It is being pulled. Nobody asks it anything. It could sleep.
      s.to({ lid: 0, joy: 0, head: -16, jaw: 0.2 });
    });
    for (let i = 0; i < 4; i++) r.later(1500 + i * 700, () => r.fx("z", off(r, c, -10 * d, 74, { vx: 7, vy: -18, sway: 4, s: 0.8 + i * 0.1, life: 1.3 })));
    yield r.fn("drive", clamp(Math.abs(x1 - x0) * 16, 1600, 4200), (p) => {
      r.m.x = mix(x0, x1, p);
      c.x = c0 + r.m.x - x0;
    }, lin);
    r.to({ ga: 0, b: 0, brow: 0, gx: -6 * d, ex: 0, ey: 0 });
    yield r.w8(700);
    glad(r, { gx: -5 * d });
    r.fx("heart", off(r, c, -8 * d, 92, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(900);
    rope.leave(r);
    q.move = null;
    q.leave(r);
    yield r.w8(300);
  },
};
CLIPS.racer = function* (r) {
  const d = yield* stage(r, 300),
    s = new Bones(0, 0, { d: 1, wears: ["goggles"], pose: { lid: 0.6, lean: 6 } }),
    from = edgeOf(r, -d) - 60 * d,
    c = put(r, from, r.base, [140, 8, 140, 104], drawRacer, { d, who: s, runs: 1, fire: 0.6, tip: 0, back2: 0, hx: 0 });
  // Whoever sits in it sees and blinks as if it were there itself.
  c.move = (a, dt) => {
    if (!a.who) return;
    s.x = a.x;
    s.y = a.y;
    s.d = a.d;
    s.tick(dt, r);
  };
  c.exit = (a) => {
    a.runs = 1;
    a.fire = 1;
    a.goesOff(a.x > r.U / 2 ? 1 : -1, 520);
  };
  r.to(PONDERS, 0.8);
  yield r.w8(300);
  // It stands in the middle of the road, and thinks.
  const at2 = r.m.x - 128 * d,
    comes = roars(r, c, at2, clamp(Math.abs(at2 - from) * 1.7, 700, 1900), out);
  r.later(500, () => {
    r.to({ gx: -7 * d, gy: 0, oL: 1.2, oR: 1.2, ex: 0, ey: 0, ear: 1 });
  });
  yield* comes;
  S.crush();
  c.fire = 0;
  slide(r, c, "tip", 7, 130).then(() => slide(r, c, "tip", 0, 300, spring2));
  s.to({ lean: 20, jaw: 0.4, lid: 1.1 });
  s.sees = [r.m.x, r.fl + 40];
  yield r.w8(400);
  s.to({ lean: 4, jaw: 0, lid: 0.55 });
  honks(r, c, 2);
  yield r.w8(700);
  // Where to?
  const q = yield* wonders(r, [c.x + 46 * d, r.base + 30], { k: 0.56, high: 30 });
  yield r.w8(700);
  s.to({ lid: 0.35, head: 8 });
  s.sees = [q.x, q.y];
  yield r.w8(500);
  s.to({ rg: 1, rx: 26, ry: 62, brow: 0.5 });
  yield r.w8(400);
  s.to({ rg: 0 });
  q.leave(r);
  // Round it, then.
  c.runs = 1;
  c.back = true;
  r.to({ ear: 1, ex: 0, ey: 0, b: 0 });
  yield* roars(r, c, clamp(r.m.x + 120 * d, 100, r.U - 100), 900);
  c.back = false;
  r.to({ gx: 7 * d });
  yield r.w8(300);
  yield* ends(r, "racer", d, c, s);
  r.tws.delete("drive");
  if (!c.gone) c.leave(r);
  rest(r);
};

// ---- a haircut, or at least that ----

Object.assign(GARB, {
  beard: {
    head(g, a) {
      const q = a.tail[1] * 0.2,
        j = clamp(a.q.jaw, 0, 1.6) * 5.4;
      g.save();
      g.move(3, j);
      solid(g, `M-12 5Q3 11 13 6C18 9 17 15 13 17C15 23 9 27 5 25C${f1(3 + q)} 30 ${f1(-2 + q)} 31 ${f1(-4 + q)} 27C-8 30 -14 26 -12 20C-17 19 -18 10 -12 5Z`, "#eceef6", 2.6, 0.9);
      g.path("M-9 10Q-12 14 -8 16M-3 13Q-7 17 -3 20M4 12Q8 16 4 19M10 10Q13 13 9 15", "", "#bfc3d6", 1.5, 1);
      g.restore();
    },
  },
});
function drawPole(g, a) {
  solid(g, "M-11 0H11V-6H-11Z", BRASS, 1.2, 0.9);
  g.path("M-8 -6H8V-92H-8Z", WH, "#8296f2", 1.4, 1);
  g.save();
  g.clip("M-8 -6H8V-92H-8Z");
  const t = (a.age * 22) % 24;
  for (let i = -1; i < 6; i++) {
    const y = -94 + i * 24 + t;
    g.path(`M-10 ${f1(y + 12)}L10 ${f1(y)}V${f1(y + 6)}L-10 ${f1(y + 18)}Z`, "#d8394f", "", 0, 1);
    g.path(`M-10 ${f1(y + 24)}L10 ${f1(y + 12)}V${f1(y + 18)}L-10 ${f1(y + 30)}Z`, "#5f8ddb", "", 0, 1);
  }
  g.restore();
  g.path("M-4.6 -10V-88", "", WH, 2.4, 0.5);
  knob(g, 0, -97, 9, 8, BRASS, 2, 0.9);
}
function drawBarberChair(g) {
  solid(g, "M-16 0Q0 -5 16 0Z", "#8d95a6", 1, 0.8);
  tube(g, "M0 -2V-10", 7, "#aeb6c2", 0.8);
  solid(g, "M-34 -9H30Q34 -9 34 -13V-15H-36Q-38 -10 -34 -9Z", "#b8404a", 2, 0.9);
  solid(g, "M30 -14Q40 -34 38 -62Q36 -70 29 -68Q27 -40 22 -14Z", "#b8404a", 3, 0.9);
  tube(g, "M-30 -11Q-40 -8 -44 -2", 4, "#aeb6c2", 0.8);
}
// What lies on the floor of such a place in the evening.
function drawTuft(g, a) {
  solid(g, "M-13 0C-19 -3 -16 -10 -10 -9C-9 -15 0 -16 3 -11C9 -15 17 -9 13 -4C17 0 11 2 8 0Q-4 3 -13 0Z", "#eceef6", 1.6, 0.8);
  g.path("M-8 -5Q-10 -2 -6 -1M1 -8Q-3 -5 1 -3M8 -7Q11 -4 7 -3", "", "#bfc3d6", 1.4, 1);
}
const tuft = (r, x, y, more) => put(r, x, y, [20, 4, 20, 20], drawTuft, Object.assign({ g: 260, vr: rnd(-160, 160), low: 1, sides: 360, soft: true }, more));
// Its near hand holds them, and they are never quite still.
function drawSnips(g, a, h) {
  const w = a.snips * 24 + 3;
  g.save();
  g.move(h[0] + 3, h[1] - 1);
  g.turn(-14, 0, 0);
  for (const s of [-1, 1]) {
    g.save();
    g.turn(w * s, 0, 0);
    g.path("M0 0L19 -1.4L17 1.8Z", "#d5dbe8", "#6b7390", 1, 1);
    g.oval(-5, 1.6 * s, 3.2, 2.6, "", "#d8394f", 1.8, 1);
    g.restore();
  }
  g.oval(0, 0, 1.3, 1.3, "#6b7390", "", 0, 1);
  g.restore();
}
function* clips2(r, s, n, x, y) {
  s.sees = [r.m.x, r.fl + 34];
  for (let i = 0; i < n; i++) {
    s.to({ rg: 1, rx: x + (i % 2 ? 3 : -2), ry: y + (i % 3) * 3, head: 6 + (i % 2) * 3 }, 0.7);
    slide(r, s, "snips", 1, 70).then(() => slide(r, s, "snips", 0, 60));
    if (i % 2) S.pat();
    yield r.w8(130);
  }
}
function poofAt(r, x, y, n) {
  r.burst("puff", n, (i) => ({ x: 60 + x - r.m.x + (i - n / 2) * 12, y: 110 - y - r.oy() + rnd(-8, 8), vx: (i - n / 2) * 24, vy: rnd(-30, 0), s: 0.8, grow: 0.5, life: 0.5 }));
}
// It is up there, comfortable, and has all the time in the world.
const SEAT = 15;
ENDS.trim = {
  // It has always grown faster than anybody could cut it.
  *regrows(r, d, s, c) {
    const heap = [];
    let ms = 260;
    for (const [i, to] of [1.25, 1.7, 2.3, 3].entries()) {
      yield* clips2(r, s, 4 + i, 26, 44 - i * 3);
      S.crush();
      heap.push(tuft(r, r.m.x + rnd(6, 20) * d, r.fl + 34, { k: 0.8 + i * 0.14, vx: rnd(10, 60) * d, vy: 60 }));
      r.tw("beard", 0.35, 90);
      r.kick({ sy: 1.4 });
      s.to({ rg: 0, joy: 0.6, lid: 0.9, head: -4 });
      yield r.w8(Math.max(140, 420 - i * 90));
      // One question more, and there it is again. There is even more of it.
      const q = yield* wonders(r, [s.skull()[0], s.skull()[1] + 18], { k: 0.34 + i * 0.05, high: 16, ms: 260, wait: 90 });
      r.tw("beard", to, ms, spring2);
      s.to({ joy: 0, lid: 1.1, jaw: 0.3 + i * 0.25, brow: -0.4 - i * 0.2, head: 4 });
      yield r.w8(ms + 120);
      q.leave(r);
      ms = Math.max(160, ms - 30);
      s.to({ jaw: 0, brow: 0.4 + i * 0.2, lid: 0.7 });
    }
    r.to({ ear: 0.8, ex: 0, ey: 0, b: 0, gx: 5 * d, oL: 1.1, oR: 1.1 });
    // It hums. Then it sneezes.
    yield r.w8(400);
    r.to({ sy: 1.12, oL: 0, oR: 0, c: 0.6, gy: -5 }, 0.7);
    yield r.w8(420);
    r.squeeze = true;
    r.to({ sy: 0.86, b: 10 * d }, 1.7);
    S.crush();
    r.tw("beard", 1, 120);
    const all = put(r, s.x, r.base, [60, 4, 60, 100], (g, a) => {
      const k = a.fluff;
      if (k < 0.02) return;
      g.size(k, k);
      for (const [x, y, q] of [[-26, -2, 1.5], [22, -1, 1.6], [-12, -22, 1.9], [16, -24, 1.8], [0, -46, 1.7], [-20, -38, 1.3], [22, -46, 1.2], [2, -4, 1.9], [4, -66, 1.3]]) {
        g.save();
        g.move(x, y);
        g.size(q, q);
        drawTuft(g, a);
        g.restore();
      }
    }, { fluff: 0 });
    r.burst("fluff", 9, () => off(r, s, rnd(-50, 50), rnd(20, 90), { vx: rnd(-90, 90), vy: rnd(-90, 10), g: 60, sway: 8, s: rnd(0.8, 1.5), life: rnd(0.9, 1.6) }));
    yield slide(r, all, "fluff", 1, 170, spring2);
    r.squeeze = false;
    r.to({ sy: 1, b: 0, gy: 0, oL: 1.3, oR: 1.3, gx: 6 * d });
    s.relax({ lid: 1 });
    yield r.w8(900);
    // Is there anybody?
    r.to({ gx: 7 * d, b: 7 * d });
    yield r.w8(500);
    const f = put(r, s.x + 6 * s.d, r.base + 84, [20, 40, 40, 30], (g, a) => {
      g.path(`M0 26V${f1(-14)}`, "", BONE, 3.6, 1);
      g.path(`M1 -14Q12 ${f1(-19 + Math.sin(a.age * 7) * 2)} 24 -14V1Q12 ${f1(-4 + Math.sin(a.age * 7 + 1) * 2)} 1 0Z`, WH, "#8296f2", 1.2, 1);
      g.path("M0 -16V26", "", "#8f6440", 1.8, 1);
    }, { y: r.base + 40, k: 0.9 });
    yield slide(r, f, "y", r.base + 96, 260, spring2);
    for (let i = 0; i < 4; i++) yield slide(r, f, "rot", i % 2 ? 14 : -14, 170);
    glad(r, { gx: 5 * d, b: 0, bl: 0.3 });
    yield r.w8(500);
    f.leave(r);
    slide(r, all, "fluff", 0.02, 420);
    for (const h of heap) h.leave(r);
    s.to({ lid: 0.3, slump: 1, head: 12 });
    yield r.w8(500);
    all.gone = true;
    yield r.w8(400);
  },
  // It is not the head that asks.
  *swap(r, d, s, c) {
    yield* clips2(r, s, 4, 26, 44);
    // All of it, in one piece.
    S.crush();
    r.tw("beard", 0, 80);
    const b = put(r, r.m.x + 4 * d, r.fl + SEAT + 12, [26, 20, 26, 26], (g) => {
      g.save();
      g.move(0, -18);
      GARB.beard.head(g, { tail: [0, 0], q: { jaw: 0 } });
      g.restore();
    }, { sudden: true });
    r.kick({ sy: 2 });
    startled(r, { gx: 4 * d, gy: 3 });
    s.to({ rg: 0, head: -10, lid: 1.1 });
    slide(r, b, "rot", -340 * d, 620, lin);
    yield arc(r, b, s.skull()[0], s.skull()[1] - 8, 70, 640);
    b.gone = true;
    s.wears = s.wears.concat("beard");
    S.pat();
    s.q.rattle = 1;
    s.sees = [s.x + 60 * s.d, r.base + 90];
    s.to({ jaw: 0.5, brow: -0.6 });
    yield r.w8(600);
    r.to({ gx: 6 * d, gy: 0, oL: 1.1, oR: 1.1 });
    // Something is going on in there.
    s.to({ jaw: 0, brow: 0, lid: 0.4, head: 0, slump: 0, lean: -5 }, 1.8);
    yield r.w8(700);
    s.to({ rg: 1, rx: 14, ry: 88, point: 1, lid: 1.05, brow: -0.3, head: -8 });
    s.sees = [r.m.x, r.fl + 60];
    yield r.w8(300);
    const asks2 = function* (to, k = 0.5) {
      s.to({ ry: 92 }, 0.7);
      yield r.w8(90);
      s.to({ ry: 84 }, 0.7);
      const [x, y] = s.hand(),
        q = query(r, x, y + 8, { k: 0.08 });
      S.pat();
      slide(r, q, "k", k, 220, spring2);
      slide(r, q, "rot", 360 * s.d, 420, lin).then(() => { q.rot = 0; });
      yield arc(r, q, ...to, 26, 440);
      return q;
    };
    const mine = [yield* asks2([r.m.x + 22 * d, r.fl + r.m.y + 82])];
    // It looks at that thing. It looks at you. Who, me?
    r.to({ gx: 3 * d, gy: -7, oL: 1.3, oR: 1.3 });
    yield r.w8(500);
    r.to({ gx: 0, gy: 0, oL: 0.9, oR: 0.9, sy: 0.96 });
    yield r.w8(500);
    mine.push(yield* asks2([r.m.x - 4 * d, r.fl + r.m.y + 88]));
    bored(r, { gx: 5 * d });
    yield r.w8(400);
    mine.push(yield* asks2([r.m.x - 28 * d, r.fl + r.m.y + 80]));
    r.to({ oL: 0.3, oR: 0.3, sy: 0.9, brow: 0.4 });
    yield r.w8(600);
    // Goodness, what a bore.
    r.to({ gx: -6 * d, gy: -4, oL: 0.6, oR: 0.6, brow: 0 });
    r.fx("steam", { x: 60, y: 60, vy: -20, s: 1, life: 0.9 });
    for (const q of mine) q.leave(r);
    yield r.w8(400);
    r.jump(150);
    r.tw("y", 0, 260);
    yield r.tw("x", clamp(r.m.x - 62 * d, r.lo, r.hi), 300);
    c.leave(r);
    slide(r, s, "x", r.m.x + 150 * d, 1500);
    yield go(r, clamp(r.m.x - 66 * d, r.lo, r.hi), { v: 60, rate: 9, oL: 0.6, oR: 0.6 });
    slide(r, s, "x", r.m.x + 76 * d, 1000);
    const q2 = yield* asks2([r.m.x + 10 * d, r.fl + 90], 0.6);
    cross(r, { gx: 6 * d });
    yield r.w8(600);
    // That is enough. It takes back what belongs to it.
    q2.leave(r);
    r.to({ brow: 0.6, [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: 8, b: 14 * d }, 1.5);
    yield r.w8(200);
    s.wears = s.wears.filter((n) => n !== "beard");
    const back2 = put(r, s.skull()[0], s.skull()[1] - 8, [26, 20, 26, 26], (g) => {
      g.save();
      g.move(0, -18);
      GARB.beard.head(g, { tail: [0, 0], q: { jaw: 0 } });
      g.restore();
    }, { sudden: true, d: s.d });
    S.crush();
    s.to({ rg: 0, point: 0, head: 16, jaw: 0.4, lid: 0.9 });
    s.q.rattle = 1;
    r.to({ ex: 0, ax: 0, ey: 0, ay: 0, b: 0 });
    yield arc(r, back2, r.m.x + 2 * d, r.fl + 13, 20, 300);
    back2.gone = true;
    r.m.beard = 0.9;
    r.tw("beard", 1, 200, spring2);
    r.kick({ sy: -3 });
    S.pat();
    glad(r, { gx: 4 * d, brow: 0 });
    yield r.w8(500);
    // What was that? It shakes its skull, and something rattles in there.
    for (let i = 0; i < 4; i++) {
      s.to({ head: i % 2 ? 16 : -14, lid: 0.7, jaw: 0 }, 0.6);
      yield r.w8(130);
    }
    s.to({ head: 6, slump: 0.8, lid: 0.45 });
    yield* wonders(r, [s.x + 4 * d, s.y + 112], { k: 0.5, high: 24 });
    yield* palms(r, s, 700);
  },
  // One can also make something of it.
  *topiary(r, d, s, c) {
    s.to({ rg: 1, rx: 16, ry: 70, head: -6, lid: 0.35 });
    // It measures with one thumb. It has an idea.
    yield r.w8(800);
    s.to({ lid: 1, head: 4 });
    r.fx("twinkle", off(r, s, 10 * s.d, 90, { vy: -8, s: 1.2, life: 0.6 }));
    yield r.w8(300);
    r.to({ gx: 0, gy: -5, oL: 0, oR: 0, c: 0.6 });
    for (let k = 0; k < 3; k++) {
      yield* clips2(r, s, 5, 24 + k * 2, 40 + k * 5);
      r.burst("fluff", 4, () => ({ x: 60 + rnd(-20, 26) * d, y: 96, vx: rnd(-90, 90), vy: rnd(-110, -20), g: 90, sway: 7, s: rnd(0.6, 1.1), life: rnd(0.8, 1.4) }));
      tuft(r, r.m.x + rnd(-10, 24) * d, r.fl + 30, { k: 0.4, vx: rnd(-50, 60) * d, vy: 70 });
      s.to({ rg: 0, head: -8 });
      yield r.w8(230);
    }
    poofAt(r, r.m.x, r.fl + 28, 4);
    r.trimmed = "heart";
    r.m.beard = 0.7;
    r.tw("beard", 1, 260, spring2);
    s.to({ joy: 0.8, lid: 1, rg: 1, rx: 18, ry: 62, head: -4 });
    r.to({ oL: 1.2, oR: 1.2, gy: 0 });
    yield r.w8(500);
    // The mirror, please.
    const m = put(r, ...s.hand(), [22, 26, 22, 30], (g, a) => {
      tube(g, "M0 16V26", 4, WOOD2, 0.8);
      g.oval(0, 0, 16, 18, "#d9ebff", "", 0, 1);
      g.save();
      g.move(0, 8);
      g.size(0.5, 0.5);
      g.path("M0 13C-9 6 -21 0 -20 -9C-19 -17 -7 -18 0 -10C7 -18 19 -17 20 -9C21 0 9 6 0 13Z", "#ffffff", "#a5a9bf", 2, a.sight);
      for (const x of [-12, 12]) g.oval(x, -28, 4, 6, INK, "", 0, a.sight);
      g.restore();
      g.oval(0, 0, 16, 18, "", WOOD2, 3, 1);
      g.path("M-9 -8Q-6 -13 0 -14", "", WH, 2, 0.9);
    }, { k: 0.1, sight: 0.8, d: 1 });
    m.move = (a) => {
      const [x, y] = s.hand();
      a.x = x + 8 * s.d;
      a.y = y + 8;
    };
    slide(r, m, "k", 0.9, 220, spring2);
    r.to({ gx: 6 * d, gy: -1, b: 5 * d });
    yield r.w8(900);
    startled(r, { gx: 6 * d });
    yield r.w8(400);
    glad(r, { bl: 0.8, gx: 5 * d });
    for (const q of [-7, 7]) {
      r.to({ t: q, b: q });
      yield r.w8(330);
    }
    r.to({ t: 0, b: 0 });
    r.burst("heart", 3, (i) => ({ x: 34 + i * 24, y: 10, vy: -28, sway: 6, s: 0.9, life: 1.3 }));
    yield r.w8(700);
    m.move = null;
    m.leave(r);
    // It pays. That has never happened before.
    const coin = put(r, ...tipOf(r), [10, 10, 10, 10], (g, a) => g.oval(0, 0, 7 * Math.max(0.2, Math.abs(Math.cos(a.age * 7))), 7, "#e8e4da", "#8d8371", 1.5, 1), { k: 0.1 });
    r.to({ ear: 1.3, ex: 6 * d, ey: -10, gx: 6 * d, oL: 1, oR: 1, bl: 0.4 });
    slide(r, coin, "k", 1, 160);
    s.sees = null;
    s.to({ joy: 0, lid: 1.1, rg: 1, rx: 24, ry: 58, jaw: 0.4 });
    yield arc(r, coin, ...s.hand(), 40, 520);
    S.pat();
    coin.move = (a) => {
      const [x, y] = s.hand();
      a.x = x + 3 * s.d;
      a.y = y;
    };
    // Is it real? It bites on it.
    s.to({ rx: 13, ry: 69, jaw: 0.7 });
    yield r.w8(330);
    s.to({ jaw: 0.1 });
    s.q.rattle = 0.7;
    S.pat();
    yield r.w8(400);
    s.to({ joy: 1, lid: 1, rx: 20, ry: 78 });
    yield r.w8(400);
    // And there: no question. The whole time.
    r.jump(150);
    r.tw("y", 0, 260);
    yield r.tw("x", clamp(r.m.x - 60 * d, r.lo, r.hi), 300);
    glad(r, { gx: 5 * d });
    r.to({ [d > 0 ? "ex" : "ax"]: 10, [d > 0 ? "ey" : "ay"]: -10 });
    s.to({ lg: 1, lx: 20, ly: 76 });
    for (let i = 0; i < 4; i++) {
      s.to({ lx: i % 2 ? 26 : 14 }, 0.7);
      r.kick({ ear: i % 2 ? 8 : -8 });
      yield r.w8(170);
    }
    yield r.w8(400);
    coin.move = null;
    coin.gone = true;
  },
};
CLIPS.trim = function* (r) {
  const d = yield* stage(r, 240),
    x = clamp(r.m.x + 74 * d, 60, r.U - 60),
    p = put(r, x + 128 * d, r.base, [16, 4, 16, 110], drawPole, { back: true }),
    c = put(r, x, r.base, [48, 4, 48, 76], drawBarberChair, { d: -d, back: true });
  grows(r, p, 340);
  yield grows(r, c, 380);
  const s = bones(r, x + 118 * d, { d: -d, k: 0.01, wears: ["comb", "smock"], pose: { heap: 1 }, near: (g, a, h) => drawSnips(g, a, h), snips: 0, sees: [r.m.x, r.fl + 50] });
  s.q.heap = 1;
  slide(r, s, "k", 1, 200);
  yield* pulls2(r, s);
  // Next, please. It opens and shuts them twice.
  s.to({ rg: 1, rx: 20, ry: 58 });
  for (let i = 0; i < 2; i++) {
    yield slide(r, s, "snips", 1, 100);
    S.pat();
    yield slide(r, s, "snips", 0, 90);
  }
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  yield go(r, x - 52 * d, { v: 70, rate: 10 });
  r.jump(180);
  r.tw("y", SEAT, 300);
  yield r.tw("x", x, 320);
  r.kick({ sy: -3 });
  r.to({ gx: 3 * d, gy: 0, oL: 0.9, oR: 0.9, sy: 0.98 });
  s.to({ rg: 0 });
  yield strolls(r, s, x + 58 * d, 70);
  s.d = -d;
  yield r.w8(250);
  // Only a little, down there.
  r.to({ ex: d > 0 ? -26 : -20, ey: 62, ear: 0.6 }, 0.8);
  yield r.w8(500);
  r.to({ ex: 0, ey: 0, ear: 0.8 });
  s.to({ head: 12 });
  yield r.w8(200);
  s.to({ head: 4 });
  yield* ends(r, "trim", d, s, c);
  if (r.m.y) {
    r.jump(120);
    r.tw("y", 0, 240);
    yield r.tw("x", clamp(r.m.x - 40 * d, r.lo, r.hi), 280);
  }
  if (r.trimmed) {
    // It lasts until the next question.
    yield r.w8(300);
    r.trimmed = "";
    r.m.beard = 0.6;
    r.tw("beard", 1, 420, spring2);
  }
  s.leave(r);
  if (!c.gone) c.leave(r);
  p.leave(r);
  rest(r);
};

// ---- a table for two ----

function drawDinner(g, a) {
  tube(g, "M0 -2V-34", 5, WOOD2, 0.8);
  solid(g, "M-16 0Q0 -6 16 0Z", WOOD2, 1, 0.8);
  solid(g, "M-50 -38H50L54 -17Q45 -13 38 -17Q30 -12 22 -17Q13 -12 5 -17Q-4 -12 -12 -17Q-20 -12 -28 -17Q-37 -12 -44 -17Q-50 -13 -54 -17Z", "#fbf8f0", 3, 0.9);
  g.path("M-51 -21Q-45 -17 -38 -21Q-30 -16 -22 -21Q-13 -16 -5 -21Q4 -16 12 -21Q20 -16 28 -21Q37 -16 44 -21L52 -21", "", "#d8596b", 1.6, 0.8);
  solid(g, "M-50 -38H50Q51 -41 48 -41H-48Q-51 -41 -50 -38Z", WH, 0.8, 0.9);
  for (const x of [-30, 30]) {
    if (a.bare && x * a.bare > 0) continue;
    solid(g, `M${x - 14} -41H${x + 14}L${x + 9} -44H${x - 9}Z`, "#dfe6f7", 0.8, 0.8);
  }
  g.save();
  g.move(0, -41);
  g.size(0.8, a.wax);
  drawCandle(g, a);
  g.restore();
}
function drawStool(g) {
  tube(g, "M-9 0L-6 -20M9 0L6 -20", 3, WOOD2, 0.8);
  solid(g, "M-13 -20H13Q15 -24 12 -25H-12Q-15 -24 -13 -20Z", "#c2485a", 1.4, 0.9);
}
// Petals: which of them are still there.
function drawRose(g, a) {
  tube(g, "M0 0Q2 -14 0 -26", 2.4, LEAF2, 0.7);
  solid(g, "M1 -12Q9 -14 11 -20Q3 -20 1 -12Z", LEAF, 0.8, 0.7);
  const n = a.petals;
  for (let i = 0; i < n; i++) {
    const t = i * 1.257 - 1.57;
    knob(g, Math.cos(t) * 5, -31 + Math.sin(t) * 4.6, 5, 4.6, i % 2 ? "#e5607a" : "#d8394f", 1, 0.8);
  }
  if (n > 2) knob(g, 0, -31, 4, 4, "#c02a45", 0.8, 0.7);
  else knob(g, 0, -27.6, 2.4, 2.6, "#a5bf6c", 0.6, 0.7);
}
ENDS.dinner = {
  // Is it still a rose if there is one petal less?
  *petals(r, d, s, t) {
    const f = put(r, ...s.hand(), [14, 6, 14, 42], drawRose, { petals: 5, soft: true, d: 1 });
    f.move = (a) => {
      const [x, y] = s.hand();
      a.x = x;
      a.y = y - 8;
      a.rot = 10 * s.d;
    };
    s.to({ rg: 1, rx: 26, ry: 60, joy: 0.5, lid: 0.8, head: 8, lean: 10 }, 1.4);
    r.to({ gx: 6 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(900);
    // It takes it. It looks at it from all sides.
    f.move = null;
    r.to({ ear: 1.1, ex: d > 0 ? 6 : -30, ey: 6 });
    yield arc(r, f, r.m.x + 30 * d, r.fl + 58, 16, 380);
    f.move = (a) => {
      a.x = r.m.x + 30 * d + r.v.b * 0.5;
      a.y = r.fl + 58;
      a.rot = -8 * d;
    };
    s.to({ rg: 0, joy: 0.8, lid: 0.9, head: -4 });
    r.fx("heart", off(r, s, 0, 108, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
    // This one: yes. This one: no.
    for (let i = 4; i >= 0; i--) {
      r.kick({ ear: 6 });
      r.to({ gx: 5 * d, gy: i % 2 ? -2 : 1, oL: i % 2 ? 1.2 : 0.9, oR: i % 2 ? 0.9 : 1.2 });
      f.petals = i;
      S.pat();
      r.fx("petal2", off(r, f, 0, 31, { vx: rnd(-30, 30), vy: -20, g: 34, sway: 12, vr: 120, s: 1, life: 2 }));
      s.to({ joy: 0, lid: 0.9, brow: -0.2 * (5 - i), head: 4 + (5 - i) * 2, jaw: 0.08 * (5 - i) });
      yield r.w8(430);
    }
    yield r.w8(300);
    const q = yield* wonders(r, [t.x, t.y + 70], { k: 0.6, high: 20 });
    s.sees = [f.x, f.y];
    yield r.w8(700);
    f.move = null;
    // It gives it back. It is a very nice stalk.
    yield arc(r, f, s.x - 22 * d, r.base + 42, 14, 420);
    s.to({ slump: 1.2, lean: 16, head: 22, lid: 0.35, jaw: 0, brow: -0.8 }, 1.4);
    r.fx("crack", off(r, s, 0, 60, { vy: -10, s: 0.8, life: 0.6 }));
    S.crush();
    yield r.w8(1000);
    r.to({ ear: 0.8, ex: 0, ey: 0, gy: 0, oL: 1, oR: 1, gx: 6 * d });
    r.blink();
    yield r.w8(700);
    // Oh. Now it has understood something. For the first time today.
    r.to({ oL: 0.8, oR: 0.8, brow: -0.6, gy: 3 });
    yield r.w8(600);
    q.leave(r);
    r.to({ brow: 0, ear: 0.2, ex: -6, ey: 20 });
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 30 : -30, sy: 1 });
      S.fold();
      yield r.w8(150);
    }
    // One can fold them, too. These have as many petals as one likes.
    const p = put(r, ...tipOf(r), [16, 6, 16, 42], (g) => {
      tube(g, "M0 0Q-2 -12 0 -24", 2.4, "#a5bf6c", 0.7);
      solid(g, "M0 -22L-13 -32L-6 -42L0 -36L6 -42L13 -32Z", WH, 1.4, 0.9);
      solid(g, "M0 -22L-6 -34L0 -42L6 -34Z", FO, 1, 0.8);
      g.path("M0 -22V-42M-13 -32L0 -30L13 -32", "", "#8296f2", 1, 0.8);
    }, { k: 0.1 });
    slide(r, p, "k", 1, 240, spring2);
    r.to({ ear: 1.2, ex: 6 * d, ey: -4, gx: 6 * d, gy: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    s.sees = [p.x, p.y + 20];
    yield arc(r, p, s.x - 24 * d, r.base + 46, 26, 520);
    s.to({ head: 0, lid: 1.05, jaw: 0.4, brow: -0.4, slump: 0.4, lean: 6 });
    yield r.w8(700);
    s.to({ rg: 1, rx: 22, ry: 54, joy: 1, jaw: 0.1, lid: 1, brow: 0 });
    p.move = (a) => {
      const [x, y] = s.hand();
      a.x = x;
      a.y = y - 6;
      a.rot = 10 * s.d;
    };
    yield r.w8(300);
    s.to({ rx: 14, ry: 66, head: -8 });
    glad(r, { gx: 5 * d, bl: 0.7, ex: 0, ey: 0, ear: 0.8 });
    r.burst("heart", 3, (i) => off(r, t, -20 + i * 20, 70, { vy: -26, sway: 5, s: 0.9, life: 1.4 }));
    yield r.w8(1300);
    f.leave(r);
    p.move = null;
    p.leave(r);
  },
  // One question before the soup, one with it, and one after it.
  *bill(r, d, s, t) {
    const pile = [];
    for (let i = 0; i < 7; i++) {
      const q = yield* wonders(r, [t.x + ((i * 37) % 70 - 34), t.y + 42 + Math.floor(i / 3) * 17], { k: 0.4, high: 26, ms: Math.max(220, 400 - i * 30), wait: Math.max(60, 220 - i * 26), sticks: true });
      pile.push(q);
      slide(r, t, "wax", Math.max(0.16, 1 - (i + 1) * 0.13), 260);
      s.to({ lid: Math.max(0, 0.7 - i * 0.12), head: 4 + i * 4, slump: 0.5 + i * 0.14, lean: 5 + i * 2.4 });
      yield r.w8(Math.max(90, 260 - i * 26));
    }
    slide(r, t, "lit", 0, 200);
    r.fx("steam", off(r, t, 0, 58, { vy: -24, s: 0.8, life: 1 }));
    // It has fallen asleep a while ago. There is a cobweb.
    s.to({ rg: 1, rx: 20, ry: 48, lid: 0, jaw: 0.3 });
    const web = put(r, s.x, s.y + 96, [40, 40, 40, 40], (g, a) => {
      const k = a.spun;
      g.fade(clamp(k, 0, 1) * 0.9);
      for (let i = 0; i < 4; i++) g.path(`M0 4L${f1(-12 - i * 7)} ${f1((-4 + i * 11) * k + 10)}`, "", WH, 1.1, 1);
      for (const q of [0.35, 0.6, 0.85]) g.path(`M${f1(-12 * q)} ${f1(-2 * q + 6)}Q${f1(-17 * q)} ${f1(8 * q + 4)} ${f1(-19 * q)} ${f1(12 * q + 5)}Q${f1(-24 * q)} ${f1(18 * q + 5)} ${f1(-26 * q)} ${f1(22 * q + 5)}Q${f1(-31 * q)} ${f1(28 * q + 6)} ${f1(-33 * q)} ${f1(33 * q + 6)}`, "", WH, 1, 1);
      g.fade(1);
    }, { spun: 0, d: -s.d, move: (a) => { const [x, y] = s.skull(); a.x = x - 6 * s.d; a.y = y + 4; } });
    slide(r, web, "spun", 1, 900);
    for (let i = 0; i < 3; i++) {
      r.fx("z", off(r, s, 0, 104, { vx: 6, vy: -18, sway: 4, s: 0.8 + i * 0.1, life: 1.3 }));
      r.to({ gx: 6 * d, gy: i - 1, oL: 1, oR: 1 });
      yield r.w8(430);
    }
    // The waiter. He has brought something that wakes everybody.
    const w = quietly(r, 1, edgeOf(r, d), -d, { sees: [t.x, t.y + 40] });
    yield slide(r, w, "x", s.x + 62 * d, clamp(Math.abs(w.x - s.x) * 3, 800, 2200), glide);
    const b = put(r, w.x - 18 * d, r.base + 30, [16, 260, 40, 12], (g, a) => {
      const l = a.long2,
        m = Math.min(l, 34);
      solid(g, `M-9 0H9V${f1(m)}H-9Z`, "#fbfbf6", 1, 0.8);
      if (l > 34) solid(g, `M-9 34H9L${f1(9 + (l - 34) * 0.9 * a.way3)} 37H${f1(-9 + (l - 34) * 0.9 * a.way3)}Z`, "#efeee4", 0.8, 0.7);
      for (let i = 0; i < Math.floor(m / 5); i++) g.path(`M-6 ${4 + i * 5}H${1 + (i % 3)}M4 ${4 + i * 5}H7`, "", "#8a90a8", 1.1, 0.9);
    }, { long2: 10, way3: 1 });
    yield r.w8(350);
    S.fold();
    yield slide(r, b, "long2", 110, 700, inn);
    s.d = d;
    s.sees = [w.x, r.base + 30];
    web.leave(r);
    s.to({ lid: 1.15, head: -8, jaw: 1, brow: -1, slump: 0, lean: -4, rg: 0 }, 0.7);
    s.q.rattle = 1;
    S.pat();
    r.to({ gx: 7 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(900);
    // And who is going to pay for that? It asks out of interest.
    s.d = -d;
    s.sees = [r.m.x, r.fl + 60];
    s.to({ jaw: 0, brow: 0.7, lid: 0.7 });
    yield r.w8(400);
    const last = yield* wonders(r, [b.x, r.base + 66], { k: 0.6, high: 40, ms: 480 });
    yield r.w8(400);
    glad(r, { gx: -5 * d, ear: 0.8, ex: 0, ey: 0 });
    yield r.w8(200);
    r.to({ oL: 0.8, oR: 0.8, gy: -5 });
    r.fx("note", { x: 60 - 28 * d, y: 78, vx: -20 * d, vy: -24, sway: 4, s: 0.8, life: 0.9 });
    yield go(r, clamp(r.m.x - 130 * d, r.lo, r.hi), { v: 74, rate: 9, gy: -4 });
    s.to({ jaw: 0.5, head: 10 });
    yield* fallsApart(r, s, 400);
    // Its pockets are turned out. It has none.
    r.to({ gx: 6 * d, gy: 0 });
    yield r.w8(600);
    // It is not like that. There: a coin. It comes flying.
    const c = put(r, ...tipOf(r), [10, 10, 10, 10], (g, a) => g.oval(0, 0, 7 * Math.max(0.2, Math.abs(Math.cos(a.age * 8))), 7, "#ffd23d", "#c99a12", 1.5, 1), { k: 0.1 });
    r.to({ ear: 1.3, ex: 6 * d, ey: -12, oL: 1, oR: 1 });
    slide(r, c, "k", 1.2, 160);
    yield arc(r, c, w.x - 14 * d, r.base + 34, 110, 800);
    S.pat();
    c.gone = true;
    w.joy = true;
    startles(w);
    slide(r, b, "long2", 1, 400).then(() => { b.gone = true; });
    yield* quacks(r, w, 2, { ms: 160 });
    s.to({ heap: 0, lid: 1, jaw: 0 });
    yield r.w8(700);
    s.sees = [r.m.x, r.fl + 60];
    s.to({ joy: 0.8, lid: 0.9, rg: 1, rx: 20, ry: 76 });
    yield r.w8(900);
    last.leave(r);
    for (const q of pile) q.leave(r);
    w.leave(r);
  },
  // What is beautiful? Now that is a good one.
  *vain2(r, d, s, t) {
    const q = yield* wonders(r, [t.x + 4 * d, t.y + 72], { k: 0.6, high: 20 });
    yield r.w8(500);
    yield* shrugs(r, s, 600);
    q.leave(r);
    // It has brought something to make itself clear.
    const m = put(r, ...tipOf(r), [22, 26, 22, 30], (g, a) => {
      tube(g, "M0 16V28", 4, WOOD2, 0.8);
      g.oval(0, 0, 16, 18, "#d9ebff", "", 0, 1);
      if (a.sight > 0.05) {
        g.save();
        g.clip("M-15 0C-15 -22 15 -22 15 0C15 22 -15 22 -15 0Z");
        g.fade(a.sight);
        g.move(-2, 4);
        g.size(-0.86, 0.86);
        drawSkull(g, a.of2);
        g.fade(1);
        g.restore();
      }
      g.oval(0, 0, 16, 18, "", WOOD2, 3, 1);
      g.path("M-9 -8Q-6 -13 0 -14", "", WH, 2, 0.9);
    }, { k: 0.1, sight: 0, of2: s, d: 1 });
    slide(r, m, "k", 1, 220, spring2);
    r.to({ ear: 1.1, ex: d > 0 ? 8 : -30, ey: 8, gx: 6 * d, b: 8 * d });
    yield arc(r, m, t.x + 8 * d, r.base + 72, 14, 420);
    s.sees = [m.x, m.y];
    s.to({ head: 6, lid: 0.6 });
    yield slide(r, m, "sight", 1, 260);
    yield r.w8(400);
    s.to({ lid: 1.1, head: 10, lean: 13, jaw: 0.3 });
    yield r.w8(700);
    // Who is that? What cheekbones.
    s.to({ jaw: 0.05, joy: 0.7, lid: 0.9, head: -6 });
    for (let i = 0; i < 3; i++) {
      s.to({ head: i % 2 ? 12 : -12, nx: i % 2 ? 3 : -3, rg: 1, rx: 13, ry: 74 });
      r.fx("heart", off(r, s, -4 + i * 6, 106, { vy: -26, sway: 5, s: 0.8, life: 1.2 }));
      yield r.w8(430);
    }
    startled(r, { gx: 6 * d, b: 0 });
    yield r.w8(400);
    // That one, or nobody.
    s.to({ rg: 1, rx: 24, ry: 64, head: 0, nx: 0, joy: 1, lid: 1 });
    yield r.w8(200);
    yield arc(r, m, ...s.hand(), 6, 240);
    m.move = (a) => {
      const [x, y] = s.hand();
      a.x = x + 4 * s.d;
      a.y = y + 14;
    };
    s.to({ rx: 18, ry: 60, seat: 0, head: -4 }, 1.3);
    yield r.w8(500);
    s.d = d;
    s.sees = null;
    yield r.w8(300);
    s.move = null;
    for (let i = 0; i < 3; i++) r.later(i * 700, () => r.fx("heart", off(r, s, 14 * d, 100, { vy: -24, sway: 5, s: 0.9, life: 1.2 })));
    slide(r, s, "x", edgeOf(r, d) + 40 * d, clamp(Math.abs(edgeOf(r, d) - s.x) * 9, 2600, 7000), lin).then(() => {
      s.gone = true;
      m.gone = true;
    });
    r.to({ gx: 7 * d, oL: 0.9, oR: 1.3 });
    yield r.w8(1600);
    // Well. More for it, then. Two plates.
    r.to({ gx: 0, gy: 0 });
    r.blink();
    yield r.w8(400);
    r.to({ gx: 5 * d, gy: 4, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    glad(r, { gx: 4 * d, bl: 0.6 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 12 * d : 4 * d, sy: i % 2 ? 0.94 : 1.02 });
      r.burst("crumb", 2, () => ({ x: 60 + 20 * d + rnd(-8, 8), y: 80, vx: rnd(-50, 50), vy: -40, g: 420, s: 1, life: 0.6 }));
      yield r.w8(210);
    }
    r.to({ b: 0, bl: 0 });
    yield r.w8(400);
  },
};
CLIPS.dinner = function* (r) {
  const d = yield* stage(r, 270),
    x = clamp(r.m.x + 96 * d, 70, r.U - 70),
    t = put(r, x, r.base, [58, 4, 58, 84], drawDinner, { lit: 0, blow: 0, wax: 1, back: false }),
    st = put(r, x + 84 * d, r.base, [16, 2, 16, 28], drawStool, { back: true });
  grows(r, st, 300);
  yield grows(r, t, 360);
  const s = bones(r, edgeOf(r, d), { d: -d, wears: ["beanie", "bowtie"], sees: [r.m.x, r.fl + 50], back: true });
  slide(r, t, "lit", 1, 400);
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  yield arrives(r, s, x + 84 * d, 2300);
  s.d = -d;
  s.to({ seat: 24, lean: 8, slump: 0.6 });
  S.pat();
  yield r.w8(400);
  // It has tied that itself. It is a little nervous.
  s.to({ rg: 1, rx: 10, ry: 60, lid: 0.8 });
  for (let i = 0; i < 3; i++) {
    s.to({ rx: i % 2 ? 13 : 8 }, 0.6);
    yield r.w8(140);
  }
  s.to({ rg: 1, rx: 24, ry: 46, lg: 1, lx: 27, ly: 47, joy: 0.4 });
  yield go(r, x - 74 * d, { v: 60, rate: 9 });
  r.to({ gx: 6 * d, sy: 0.96, oL: 0.9, oR: 0.9 });
  r.blink();
  yield r.w8(600);
  s.to({ rg: 0, lg: 0, joy: 0 });
  yield* ends(r, "dinner", d, s, t);
  if (!s.gone && !s.away) {
    s.to({ seat: 0 });
    yield r.w8(200);
    s.leave(r);
  }
  t.leave(r);
  st.leave(r);
  rest(r);
};
Object.assign(BITS, {
  petal2(g, p, a) {
    g.path("M0 -4.6Q4.6 -2 2.4 4Q0 2.6 -2.4 4Q-4.6 -2 0 -4.6Z", "#e5607a", "#a83a52", 0.8, a);
  },
});

// ---- a child that asks why ----

Object.assign(HATS, {
  // It is a few minutes old, and has a beard.
  bonnet(g, x) {
    const q = x * 0.2;
    for (const k of [0, 1]) g.path(`M${f1(-17 + k * 38)} 14Q${f1(-20 + k * 44 + q)} 26 ${f1(-15 + k * 34 + q)} 32`, "", "#8fc1e8", 2.6, 1);
    solid(g, "M-24 16C-27 -10 -14 -20 2 -20C20 -20 32 -10 30 14Q26 4 20 1Q1 -8 -14 4Q-20 8 -24 16Z", "#cfe6fa", 3, 0.9);
    g.path("M-24 16Q-27 11 -23 8Q-24 3 -19 2Q-18 -3 -13 -2Q-10 -7 -5 -5Q-1 -9 4 -6Q9 -9 13 -4Q18 -5 20 0Q26 0 26 5Q31 8 30 14", "", WH, 3, 1);
    knob(g, 2, -20, 4, 3.6, "#8fc1e8", 1, 0.8);
  },
});
// A carriage for somebody who does not want to sleep. hood: how far that is up.
function drawPram(g, a) {
  g.turn(a.tip, 0, 0);
  g.move(0, Math.sin(a.age * 9) * 0.4 * a.walks);
  tube(g, "M30 -34Q46 -40 52 -56", 3, "#aeb6c2", 0.7);
  tube(g, "M49 -58L57 -54", 4.6, "#4b5160", 0.6);
  g.path("M-22 -8L18 -24M22 -8L-18 -24", "", "#aeb6c2", 2.4, 1);
  solid(g, "M-34 -44H34Q34 -20 14 -18H-12Q-34 -20 -34 -44Z", "#5f8ddb", 4, 1);
  g.path("M-33 -38Q0 -34 33 -38", "", "#cfe0f8", 2.2, 0.9);
  solid(g, "M-37 -46H37V-42H-37Z", "#fbf8f0", 0.8, 0.8);
  for (const x of [-22, 22]) wheel(g, x, -8.4, 7.6, a.x * 6 * a.d, "#4b5160", "#fbf8f0", 8, 0.18);
}
// The hood is behind whoever sits in it.
function drawHood(g, a) {
  g.turn(a.tip, 0, 0);
  const k = a.hood;
  solid(g, `M-34 -44C${f1(-52 - 4 * k)} ${f1(-60 - 14 * k)} ${f1(-40 + 6 * k)} ${f1(-74 - 16 * k)} ${f1(-14 + 14 * k)} ${f1(-70 - 20 * k)}L0 -44Z`, "#4a76c4", 4, 1);
  g.path(`M-2 -46L${f1(-42)} ${f1(-60 - 10 * k)}M-2 -46L${f1(-32 + 4 * k)} ${f1(-72 - 14 * k)}`, "", "#365a9c", 1.6, 0.9);
}
// In the carriage: smaller, and up there. It goes where that goes.
function* lies(r, p, k = 0.56) {
  r.m.qv = 110;
  r.ground(null);
  const x0 = r.m.x;
  r.tw("qx", k, 420, ease);
  r.tw("qy", k, 420, ease);
  S.glide();
  yield r.fn("path", 460, (q) => {
    r.m.x = mix(x0, p.x - 2 * p.d, q);
    r.m.y = mix(0, 26, q) + 100 * q * (1 - q);
    r.m.spin = 360 * q * p.d;
  }, lin);
  r.m.spin = 0;
  S.land(0.3);
  p.shake = 2;
}
const inside2 = (r, p) => {
  r.m.x = p.x - 2 * p.d;
  r.m.y = 26;
};
function* pushes(r, s, p, x, ms, e = ease) {
  const p0 = p.x,
    way = x - p0;
  s.to({ rg: 1, rx: 25, ry: 56, lg: 1, lx: 26, ly: 57, lean: 10 });
  yield r.fn("drive", ms, (q) => {
    p.x = p0 + way * q;
    p.walks = Math.sin(q * Math.PI);
    s.x = p.x + 80 * p.d;
    inside2(r, p);
    r.g.b = Math.sin(q * 26) * 3 * p.walks;
  }, e);
}
function* climbsOut(r, p, d) {
  r.tw("qx", 1, 420, ease);
  r.tw("qy", 1, 420, ease);
  const x0 = r.m.x,
    x1 = clamp(p.x - 78 * d, r.lo, r.hi);
  yield r.fn("path", 440, (q) => {
    r.m.x = mix(x0, x1, q);
    r.m.y = mix(26, 0, q) + 90 * q * (1 - q);
  }, lin);
  r.m.y = 0;
  r.kick({ sy: -3 });
  S.pat();
}
ENDS.sonny = {
  // One of them has to sleep.
  *lullaby(r, d, s, p, h) {
    r.tryOn = "bonnet";
    let wild = 5;
    for (let i = 0; i < 4; i++) {
      const q = yield* wonders(r, [s.skull()[0] + (i - 1.5) * 10, s.skull()[1] + 22], { k: 0.32, high: 14, ms: 280, wait: 120 });
      s.sees = [r.m.x, r.m.y + 40];
      s.to({ lid: 0.7 - i * 0.14, head: 10 + i * 3 });
      // To and fro. And to and fro. It helps against everything.
      const x0 = p.x;
      for (let k = 0; k < 2; k++) {
        r.fx("note", off(r, s, -10 * d, 100, { vx: -14 * d, vy: -20, sway: 5, s: 0.8, life: 1.1 }));
        yield r.fn("drive", 700 - i * 70, (t) => {
          p.x = x0 + Math.sin(t * 6.283) * wild * d;
          p.tip = Math.sin(t * 6.283) * wild * 0.5;
          h.tip = p.tip;
          inside2(r, p);
          s.to({ rx: 25 + Math.sin(t * 6.283) * 3 }, 0.6);
        }, lin);
      }
      wild += 3;
      q.leave(r);
    }
    p.tip = h.tip = 0;
    r.to({ ear: 0.8, ex: 0, ey: 0, oL: 1.3, oR: 1.3, gx: 5 * d, gy: -3, b: 0 });
    // It works.
    s.to({ lid: 0, head: 24, slump: 1.2, jaw: 0.3 }, 1.6);
    for (let i = 0; i < 3; i++) {
      r.fx("z", off(r, s, 0, 104, { vx: 6, vy: -18, sway: 4, s: 0.8 + i * 0.1, life: 1.3 }));
      yield r.w8(420);
    }
    yield* fallsApart(r, s, 100);
    s.to({ lid: 0 });
    r.to({ gy: 4, gx: 6 * d });
    yield r.w8(600);
    // It gets out, on the tips of its corners.
    yield* climbsOut(r, p, d);
    r.tryOn = "";
    r.hat.at = 0.4;
    yield r.w8(300);
    p.back = true;
    yield go(r, s.x - 46 * d, { v: 40, rate: 6, lean: 2, sy: 1.06 });
    r.to({ gx: 5 * d, gy: 5, b: 9 * d, oL: 0.7, oR: 0.7 });
    yield r.w8(300);
    const c = put(r, s.x, r.base + 60, [42, 20, 42, 24], (g, a) => {
      solid(g, `M-36 ${f1(6 + 6 * a.down)}Q-24 ${f1(-16 * a.down - 2)} 0 ${f1(-19 * a.down - 2)}Q26 ${f1(-16 * a.down - 2)} 38 ${f1(6 + 6 * a.down)}Q20 12 0 ${f1(9)}Q-20 12 -36 ${f1(6 + 6 * a.down)}Z`, "#cfe0f8", 3, 0.9);
      g.path(`M-28 ${f1(-2 * a.down + 3)}Q0 ${f1(-13 * a.down + 2)} 29 ${f1(-2 * a.down + 3)}`, "", "#5f8ddb", 2.2, 0.8);
      g.path("M-12 -8V3M8 -9V4", "", "#8fc1e8", 1.6, 0.8);
    }, { down: 0 });
    slide(r, c, "down", 1, 360);
    yield slide(r, c, "y", r.base + 11, 380, inn);
    S.fold();
    // Sleep well, dad.
    glad(r, { bl: 0.5, gx: 4 * d, gy: 3 });
    r.fx("heart", off(r, s, -6 * d, 50, { vy: -22, sway: 5, s: 0.9, life: 1.4 }));
    for (let i = 0; i < 3; i++) {
      r.fx("z", off(r, s, 0, 44, { vx: 6, vy: -18, sway: 4, s: 0.9, life: 1.3 }));
      r.to({ b: i % 2 ? 6 * d : 11 * d });
      yield r.w8(500);
    }
    r.to({ b: 0, bl: 0.2 });
    c.leave(r);
    yield* pulls2(r, s, { lid: 0.7 });
    yield* shrugs(r, s, 300);
  },
  // There are people who have learned how to deal with this.
  *school(r, d, s, p, h) {
    r.tryOn = "bonnet";
    const q0 = yield* wonders(r, [s.skull()[0], s.skull()[1] + 22], { k: 0.5, high: 16 });
    yield r.w8(400);
    // It has an idea.
    s.to({ lid: 1.05, head: -8 });
    r.fx("bang", off(r, s, 0, 116, { vy: -14, s: 1, life: 0.6 }));
    yield r.w8(400);
    q0.leave(r);
    const x1 = clamp(p.x - 170 * d, 70, r.U - 70),
      b = put(r, clamp(x1 - 118 * d, 40, r.U - 40), r.base, [44, 4, 44, 96], (g, a) => {
        tube(g, "M-26 0L-20 -44M26 0L20 -44", 3.6, WOOD, 0.8);
        solid(g, "M-38 -88H38V-36H-38Z", WOOD, 2, 0.9);
        g.path("M-34 -84H34V-40H-34Z", "#3f6355", "", 0, 1);
        let t = "";
        for (let i = 0; i < a.marks; i++) {
          const x = -27 + (i % 6) * 11,
            y = -76 + Math.floor(i / 6) * 15;
          t += `M${x - 2.4} ${y - 1}Q${x - 2} ${y - 6} ${x + 1} ${y - 5.4}Q${x + 4} ${y - 4} ${x} ${y}V${y + 1.6}M${x} ${y + 5}V${f1(y + 5.1)}`;
        }
        if (t) g.path(t, "", "#eef4ee", 1.8, 0.95);
        else g.path("M-24 -70H-14M-19 -75V-65M-8 -70H2M8 -73H16M8 -68H16M-24 -52L-14 -58L-4 -50L8 -58", "", "#eef4ee", 1.8, 0.8);
      }, { marks: 0, back: true });
    grows(r, b, 340);
    const t = quietly(r, 1.12, b.x + 44 * d, d, { specs: true, sees: [p.x, r.base + 40] });
    t.k = 0.01;
    slide(r, t, "k", 1.12, 260, spring2);
    p.d = -p.d;
    h.d = p.d;
    yield* pushesBack(r, s, p, h, x1, 1500);
    // Here you are. Goodbye!
    yield* climbsOut(r, { x: r.m.x + 78 * d - 4 * d }, d);
    r.tryOn = "bonnet";
    r.tw("qx", 0.72, 200);
    r.tw("qy", 0.72, 200);
    t.sees = [r.m.x, r.base + 30];
    s.to({ rg: 1, rx: 18, ry: 86, lg: 0, joy: 1, lid: 1, lean: -2, head: -6, slump: 0 });
    for (let i = 0; i < 3; i++) {
      s.to({ rx: i % 2 ? 26 : 12 }, 0.6);
      yield r.w8(170);
    }
    p.leave(r);
    h.leave(r);
    s.d = d;
    s.to({ rg: 0, joy: 1 });
    // One can hear how light it feels.
    slide(r, s, "x", clamp(s.x + 190 * d, 30, r.U - 30), 1300);
    r.fx("note", off(r, s, 10 * d, 100, { vx: 14 * d, vy: -22, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(500);
    r.to({ gx: -6 * d, oL: 1.1, oR: 1.1 });
    let ms = 320;
    for (let i = 0; i < 8; i++) {
      const q = yield* wonders(r, [b.x + rnd(-24, 24), r.base + rnd(46, 82)], { k: 0.28, high: 18, ms: Math.max(150, ms * 0.8), wait: Math.max(40, ms * 0.3) });
      b.marks = 3 * (i + 1);
      b.shake = 1.4;
      q.gone = true;
      S.pat();
      t.sqV = -1;
      t.nod = i % 2 ? 12 : -10;
      if (i > 3) t.beak = 0.6;
      ms *= 0.8;
      yield r.w8(ms * 0.3);
    }
    // The teacher needs a holiday.
    s.sees = [b.x, 40];
    t.beak = 1;
    t.nod = 0;
    yield* quacks(r, t, 3, { ms: 110 });
    s.to({ joy: 0, lid: 1.1, brow: -1, jaw: 0.6 });
    s.d = -d;
    r.to({ ear: 0.8, ex: 0, ey: 0 });
    // It comes at a run, and brings somebody back.
    t.d = d;
    const x0 = r.m.x;
    t.legs = 900;
    slide(r, t, "x", s.x - 104 * d, 900, inn);
    yield r.w8(160);
    r.squeeze = true;
    r.jump(120);
    yield r.fn("path", 720, (q) => {
      r.m.x = clamp(mix(x0, s.x - 56 * d, q), r.lo, r.hi);
      r.m.y = 16 * Math.abs(Math.sin(q * 12)) + 8 * q;
    }, inn);
    r.m.y = 0;
    r.squeeze = false;
    S.pat();
    s.q.rattle = 1;
    t.d = -d;
    t.goesOff(-d, 520);
    r.to({ gx: 5 * d, oL: 1.2, oR: 1.2 });
    yield r.w8(600);
    yield* wonders(r, [s.skull()[0], s.skull()[1] + 22], { k: 0.44, high: 14 });
    yield* palms(r, s, 900);
    r.tw("qx", 1, 400, spring2);
    r.tw("qy", 1, 400, spring2);
    b.leave(r);
    r.tryOn = "";
    r.hat.at = 0.4;
    yield r.w8(400);
  },
  // One way, please. Window seat.
  *plane2(r, d, s, p, h) {
    r.tryOn = "bonnet";
    const q0 = yield* wonders(r, [s.skull()[0], s.skull()[1] + 22], { k: 0.5, high: 16 });
    yield r.w8(500);
    q0.leave(r);
    s.to({ lid: 0.8, joy: 0.4, rg: 0, lg: 0 });
    const f = put(r, s.x + 10 * s.d, r.base + 40, [66, 30, 66, 40], (g, a) => {
      g.turn(a.dips || 0, 0, 0);
      solid(g, "M62 -4L-54 -26L-34 0L-50 12Z", WH, 1.8, 0.9);
      solid(g, "M62 -4L-34 0L-40 20Z", "#cdd6ff", 1.4, 0.9);
      g.path("M-34 0L62 -4", "", "#8296f2", 1.4, 1);
      // There, and only there.
      g.save();
      g.move(-16, -9);
      g.size(0.22, 0.22);
      drawColumn(g, { high: 50 });
      g.restore();
    }, { d: -s.d, k: 0.05, dips: 0 });
    s.to({ rg: 1, rx: 24, ry: 48, lg: 1, lx: 26, ly: 44 });
    S.fold();
    yield slide(r, f, "k", 1, 380, spring2);
    yield r.w8(400);
    // It is put in. It is a large white bird.
    slide(r, f, "y", r.base + 74, 420);
    slide(r, f, "x", p.x + 4 * d, 420);
    s.to({ rx: 22, ry: 74, ly: 76, lx: 26 });
    r.to({ oL: 1.4, oR: 1.4, gy: -5, ear: 1 });
    yield r.w8(460);
    const on = [f.x, f.y];
    r.jump(100);
    yield r.fn("path", 260, (q) => { r.m.y = mix(26, f.y - r.base + 2, q) + 30 * q * (1 - q); }, lin);
    f.sqV = -2;
    const rides = () => {
      r.m.x = f.x - 6 * f.d;
      r.m.y = f.y - r.base + 1;
    };
    // Off with it.
    s.to({ rx: 2, lx: 6, ry: 80, ly: 80, lean: -12, brow: 0.5 }, 1.2);
    slide(r, f, "x", f.x + 16 * d, 320);
    yield r.fn("path", 330, rides, lin);
    s.to({ rx: 30, lx: 30, ry: 74, ly: 74, lean: 20 }, 0.5);
    S.glide();
    r.to({ oL: 1.7, oR: 1.7, ear: 0.2, gx: -5 * d, sy: 0.9 });
    p.leave(r);
    h.leave(r);
    const out4 = d > 0 ? -160 : r.U + 160,
      x0 = f.x;
    // All the way out of the picture.
    r.beyond = true;
    f.dips = -7;
    yield r.fn("path", clamp(Math.abs(out4 - x0) * 1.5, 700, 1700), (q) => {
      f.x = mix(x0, out4, q);
      f.y = r.base + 74 + 26 * Math.sin(q * 5);
      f.dips = -8 * Math.cos(q * 5);
      rides();
    }, inn);
    // Gone! Really gone! It dances.
    s.d = d;
    s.relax({ joy: 1, lid: 1, jaw: 0.3 });
    for (let i = 0; i < 6; i++) {
      s.to({ rg: 1, rx: i % 2 ? 22 : -12, ry: i % 2 ? 88 : 60, lg: 1, lx: i % 2 ? -8 : 24, ly: i % 2 ? 60 : 88, hx: i % 2 ? 4 : -4, lean: i % 2 ? 10 : -10, ax: i % 2 ? 6 : 0, ay: i % 2 ? 9 : 0, by: i % 2 ? 0 : 9 }, 0.7);
      s.sqV = 1.4;
      r.fx("note", off(r, s, i % 2 ? 20 : -20, 100, { vx: i % 2 ? 14 : -14, vy: -22, sway: 5, s: 0.9, life: 1.1 }));
      yield r.w8(260);
    }
    s.relax({ joy: 0.8, lid: 0.9, slump: 1, lean: -9, head: -8 });
    yield r.w8(500);
    // It is round, the world. Somebody might have thought of that.
    r.fx("bang", off(r, s, 0, 116, { vy: -14, s: 1, life: 0.6 }));
    const in4 = d > 0 ? r.U + 160 : -160;
    f.x = in4;
    f.d = d > 0 ? -1 : 1;
    const x4 = s.x + 46 * d;
    s.sees = [in4, r.base + 100];
    r.to({ gx: 5 * -d, oL: 1.8, oR: 1.8, ear: -0.3, ax: 0, sy: 0.84 });
    s.to({ joy: 0, lid: 1.1, jaw: 0.8, brow: -1, lean: 0, head: 0 });
    yield r.fn("path", clamp(Math.abs(in4 - x4) * 1.7, 800, 2000), (q) => {
      f.x = mix(in4, x4, q);
      f.y = r.base + 74 + 40 * Math.sin(q * 9) * (1 - q);
      f.dips = -16 * Math.cos(q * 9) * (1 - q);
      rides();
    }, lin);
    // Into its arms.
    r.beyond = false;
    S.crush();
    f.g = 700;
    f.vr = 300;
    f.vx = -120 * d;
    f.landed = (a) => a.leave(r);
    yield* fallsApart(r, s, 0);
    const x5 = r.m.x,
      y5 = r.m.y;
    r.tw("qx", 1, 400, ease);
    r.tw("qy", 1, 400, ease);
    yield r.fn("path", 380, (q) => {
      r.m.x = clamp(mix(x5, s.x + 66 * d, q), r.lo, r.hi);
      r.m.y = Math.max(0, y5 * (1 - q * q) + 20 * q * (1 - q));
    }, lin);
    r.m.y = 0;
    r.tryOn = "";
    r.hat.at = 0.4;
    r.kick({ sy: -4 });
    r.to({ sy: 1, ear: 0.9, oL: 1, oR: 1, gx: -6 * d, gy: 4 });
    yield r.w8(700);
    glad(r, { bl: 0.6, gx: -5 * d });
    r.fx("heart", { x: 60 - 20 * d, y: 20, vy: -26, sway: 5, s: 1, life: 1.3 });
    yield r.w8(900);
    r.to({ bl: 0 });
    yield* pulls2(r, s, { lid: 0.35 });
    yield* sighs(r, s);
  },
};
// The other way round: the carriage in front of it, and it behind.
function* pushesBack(r, s, p, h, x, ms) {
  const p0 = p.x,
    d2 = Math.sign(x - p0) || 1;
  s.d = d2;
  yield strolls(r, s, p0 - 80 * d2, 120);
  s.d = d2;
  s.to({ rg: 1, rx: 25, ry: 56, lg: 1, lx: 26, ly: 57, lean: 12 });
  yield r.fn("drive", ms, (q) => {
    p.x = mix(p0, x, q);
    h.x = p.x;
    p.walks = Math.sin(q * Math.PI);
    s.x = p.x - 80 * d2;
    inside2(r, p);
  });
}
CLIPS.sonny = function* (r) {
  const d = yield* stage(r, 330),
    x = clamp(r.m.x + 118 * d, 80, r.U - 80),
    from = edgeOf(r, d),
    s = bones(r, from + 80 * d, { d: -d, sees: [x, r.base + 40], back: true }),
    h = put(r, from, r.base, [60, 4, 60, 100], drawHood, { d: d, hood: 1, tip: 0, back: true }),
    p = put(r, from, r.base, [60, 4, 64, 70], drawPram, { d: d, tip: 0, walks: 1 });
  // The handle is on its side.
  h.move = (a) => {
    a.x = p.x;
    a.d = p.d;
    a.gone = p.gone;
  };
  p.d = d;
  s.to({ rg: 1, rx: 25, ry: 56, lg: 1, lx: 26, ly: 57, lean: 10, joy: 0.6, lid: 0.8 });
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  const x0 = p.x;
  yield r.fn("drive", clamp(Math.abs(x0 - x) * 4, 1300, 3000), (q) => {
    p.x = mix(x0, x, q);
    p.walks = Math.sin(q * Math.PI);
    s.x = p.x + 80 * d;
  }, glide);
  // It looks in. There is nobody in it.
  s.to({ joy: 0, head: 12, lid: 0.9 });
  yield r.w8(500);
  r.to({ b: 9 * d, gx: 6 * d });
  yield r.w8(400);
  r.to({ b: 0, sy: 0.8 });
  yield r.w8(200);
  r.to({ sy: 1 });
  r.tryOn = "bonnet";
  r.hat.at = 0.2;
  yield* lies(r, p);
  s.sees = [p.x, r.base + 60];
  s.to({ lid: 1.15, jaw: 0.5, brow: -0.5, head: 6 });
  s.q.rattle = 0.8;
  r.to({ oL: 1.4, oR: 1.4, gx: 5 * d, gy: -3 });
  yield r.w8(700);
  // So that is what that is like.
  s.to({ jaw: 0.1, joy: 0.8, brow: 0, lid: 1, head: 14 });
  r.fx("heart", off(r, s, -10 * d, 104, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
  glad(r, { bl: 0.6 });
  yield r.w8(900);
  s.to({ joy: 0 });
  r.to({ oL: 1.2, oR: 1.2, c: 0.5, bl: 0.2 });
  yield* ends(r, "sonny", d, s, p, h);
  r.tryOn = "";
  if (r.m.qx !== 1) {
    r.tw("qx", 1, 300);
    yield r.tw("qy", 1, 300);
  }
  if (!p.gone) p.leave(r);
  if (!h.gone) h.leave(r);
  if (!s.gone) s.leave(r);
  rest(r);
};

// ---- somewhere, at some time, there has to be some peace ----

Object.assign(GARB, {
  // Long ago: everything was simple, and nothing was cooked.
  fur: {
    chest(g) {
      solid(g, "M-10 -9Q-2 -13 4 -10L10 6L7 10L9 14L3 13L1 17L-3 13L-8 16L-8 11L-12 9Z", "#c98a4e", 2.2, 0.9);
      for (const [x, y] of [[-5, -4], [2, 2], [-4, 7], [5, 8]]) g.oval(x, y, 1.8, 1.4, "#6e4a2d", "", 0, 0.9);
    },
    head(g, a) {
      const q = a.tail[1] * 0.2;
      solid(g, `M-14 0C-19 -9 -15 -19 -9 -18L-10 -24L-4 -20L${f1(-1 + q)} -27L3 -20L${f1(9 + q)} -25L10 -18C17 -18 18 -9 15 -5Q1 -11 -14 0Z`, "#4a3429", 2.4, 0.9);
      g.save();
      g.move(3, -21);
      g.turn(38, 0, 0);
      g.path("M-9 0H9", "", "#e0d8c6", 3, 1);
      for (const s of [-9, 9]) {
        g.oval(s, -1.6, 2, 2, "#e0d8c6", "", 0, 1);
        g.oval(s, 1.6, 2, 2, "#e0d8c6", "", 0, 1);
      }
      g.restore();
    },
  },
  // Then: iron, from top to toe. That keeps out a great deal.
  visor: {
    head(g, a) {
      const k = a.visor === undefined ? 0 : a.visor,
        q = a.tail[1] * 0.3;
      g.path(`M-2 -20Q${f1(-12 + q)} -34 ${f1(-24 + q * 1.6)} -24Q${f1(-16 + q)} -24 ${f1(-10 + q)} -16`, "#d8394f", "#8f1f35", 1.4, 1);
      solid(g, "M-15 8C-18 -10 -10 -20 1 -20C13 -20 18 -11 16 -3L14 -6H-6L-9 8Q-12 11 -15 8Z", "#b4bbc8", 3, 0.9);
      g.save();
      g.turn(-52 * (1 - k), -4, -6);
      solid(g, "M-7 -8H15L20 1L14 10L-6 8Z", "#c7cdd8", 2, 0.9);
      g.path("M2 -2H15M4 3H14M4 6H12", "", "#4a4560", 1.8, 0.9);
      g.restore();
      knob(g, -5, -6, 2.2, 2.2, BRASS, 0.8, 0.7);
    },
    chest(g) {
      solid(g, "M-10 -11Q0 -15 9 -10L11 10Q0 16 -10 11Z", "#b4bbc8", 3, 0.9);
      g.path("M0 -12V13M-9 4Q0 8 10 4", "", "#6b7390", 1.4, 0.9);
    },
  },
  // And then: up there nobody can hear anybody ask.
  bubble: {
    head(g) {
      g.oval(1, -3, 21, 21, "#cfe4ff", "#8fb0ea", 2.2, 0.25);
      g.oval(1, -3, 21, 21, "", "#8fb0ea", 2.2, 1);
      g.path("M-13 -10Q-9 -19 0 -21", "", WH, 3.4, 0.9);
      solid(g, "M-13 14Q1 21 15 14L13 19Q1 24 -11 19Z", "#c3cbe6", 1, 0.8);
    },
    chest(g) {
      solid(g, "M-11 -11Q0 -14 9 -10L11 11Q0 16 -11 12Z", "#eceff9", 2.6, 0.9);
      g.path("M-2 0H7V6H-2Z", "#c3cbe6", "#7c87ad", 1, 1);
      g.oval(0.6, 3, 1.2, 1.2, "#ff5f6f", "", 0, 1);
      g.oval(4.4, 3, 1.2, 1.2, "#5fd48a", "", 0, 1);
    },
    back(g) {
      solid(g, "M-15 -13H-6V10H-15Q-18 10 -18 7V-10Q-18 -13 -15 -13Z", "#c3cbe6", 1.8, 0.9);
    },
  },
});
// open: how far it stands open. What one sees through it is somewhere else.
function drawDoor(g, a) {
  solid(g, "M-34 0V-110H34V0H27V-103H-27V0Z", WOOD, 2, 1);
  const k = a.open;
  if (k > 0.01) {
    g.save();
    g.clip("M-27 0V-103H27V0Z");
    g.path("M-27 0V-103H27V0Z", "#fff0c4", "", 0, 1);
    g.glow("", 0, -50, 60, "#ffd27a", 0.8);
    // It goes round and round in there.
    for (let i = 0; i < 4; i++) {
      const q = (a.age * 0.5 + i / 4) % 1;
      g.oval(0, -52, 46 * (1 - q) + 2, 52 * (1 - q) + 2, "", "#f0a850", 2.4, 0.7 * q);
    }
    for (let i = 0; i < a.eyes; i++) {
      const x = [-13, 12, 0][i],
        y = [-30, -44, -72][i];
      g.save();
      g.move(x, y);
      g.size(0.95, 0.95);
      miniTab(g, { wide: true });
      g.path("M-7 6Q0 9 7 6Q8 12 3 13Q0 16 -3 13Q-8 12 -7 6Z", "#eceef6", "#a5a9bf", 1, 1);
      g.restore();
    }
    g.restore();
  }
  // The leaf turns away from us.
  const w = 54 * Math.cos(k * 1.35),
    y = 9 * Math.sin(k * 1.35);
  if (w > 1) {
    solid(g, `M-27 0V-103L${f1(-27 + w)} ${f1(-103 - y)}V${f1(-0 + y * 0.5)}Z`, "#a5583c", 2, 0.9);
    for (const [t, b] of [[-94, -56], [-46, -10]]) g.path(`M${f1(-27 + w * 0.18)} ${t}H${f1(-27 + w * 0.82)}V${b}H${f1(-27 + w * 0.18)}Z`, "", "#7a3a26", 1.6, 0.9);
    knob(g, -27 + w * 0.88, -50, 3, 3, BRASS, 0.8, 0.8);
  }
}
const goesIn = function* (r, s, o) {
  yield strolls(r, s, o.x, 130);
  yield slide(r, s, "k", 0.72, 200);
  s.hides = true;
  s.k = 0.01;
};
const ERAS = [
  { wears: ["fur"], x: 74, idles: function* (r, s, d) {
    // It has made fire. It is proud of that, and warm.
    const f = put(r, s.x + 40 * d, r.base, [30, 4, 30, 80], drawFire, { k: 0.01, high2: 0.7, high: 26, far: 140, tone: "#ff9a4a", back: true });
    slide(r, f, "k", 0.6, 260, spring2);
    s.to({ rg: 1, rx: 20, ry: 40, lg: 1, lx: 24, ly: 42, joy: 0.8, lid: 0.9, lean: 12 });
    yield r.w8(800);
    return f;
  } },
  { wears: ["visor"], x: 80, idles: function* (r, s, d) {
    // The visor goes down. Clonk.
    s.visor = 0;
    s.to({ slump: -0.2, lean: -3, head: -4, joy: 0.6, lid: 0.8, rg: 1, rx: 14, ry: 50 });
    yield r.w8(500);
    slide(r, s, "visor", 1, 160, inn);
    yield r.w8(170);
    S.pat();
    s.q.rattle = 0.6;
    yield r.w8(500);
    return null;
  } },
  { wears: ["bubble"], x: 78, idles: function* (r, s, d) {
    // So light, and so quiet.
    slide(r, s, "y", r.base + 34, 900);
    s.to({ rg: 1, rx: 24, ry: 74, lg: 1, lx: -16, ly: 70, lean: 14, joy: 1, lid: 0.9, ax: 8, ay: 6, bx: -8, by: 2 }, 2.4);
    yield r.w8(1100);
    return null;
  } },
];
ENDS.eras = {
  // It has looked everywhere now. It is the same everywhere.
  *crowd(r, d, s, o) {
    yield slide(r, o, "open", 0.9, 260);
    s.d = Math.sign(o.x - s.x) || d;
    s.to({ lean: 14, lid: 0.8 });
    o.eyes = 0;
    for (let i = 1; i <= 3; i++) {
      yield r.w8(330);
      o.eyes = i;
      o.shake = 1.4;
      S.pat();
      s.to({ lid: 0.9 + i * 0.1, jaw: i * 0.35, brow: -0.3 * i, lean: 14 - i * 9 });
      r.fx("ask", off(r, o, [-13, 12, 0][i - 1], 60 + i * 16, { vy: -18, s: 0.9, life: 0.8 }));
    }
    r.to({ gx: 6 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(600);
    // Shut it. Quickly.
    slide(r, o, "open", 0, 140, inn).then(() => {
      o.eyes = 0;
      S.crush();
    });
    yield strolls(r, s, o.x + 34 * d, 260);
    s.d = d;
    s.to({ lean: -17, lg: 1, lx: -16, ly: 56, rg: 1, rx: -20, ry: 44, jaw: 0.2, brow: 0.6, lid: 0.8, bx: 12 });
    for (let i = 0; i < 6; i++) {
      o.shake = 4 + i;
      s.q.rattle = 0.4 + i * 0.12;
      S.pat();
      slide(r, o, "rot", (i % 2 ? 2 : -1) * d, 90);
      r.burst("dust", 1, () => off(r, o, rnd(-26, 26), 106, { vy: 20, s: 0.7, life: 0.5 }));
      yield r.w8(230 - i * 20);
    }
    slide(r, o, "rot", 0, 100);
    // Out they come.
    S.crush();
    slide(r, o, "open", 1, 110);
    s.goal.heap = 1;
    r.burst("puff", 8, () => off(r, o, rnd(-20, 20), rnd(10, 90), { vx: rnd(-60, 160) * d, vy: rnd(-60, 10), s: 1.2, grow: 0.6, life: 0.7 }));
    const all = [0, 1, 2, 3, 4].map((i) => query(r, o.x, r.base + 20 + i * 14, { k: 0.1 }));
    all.forEach((q, i) => {
      slide(r, q, "k", 0.44 + (i % 3) * 0.08, 240, spring2);
      arc(r, q, s.x + (i * 30 - 50) * d, r.base, 60 + (i % 3) * 22, 560 + i * 60).then(() => { q.sqV = -3; });
    });
    yield r.w8(1000);
    startled(r, { gx: 6 * d });
    s.to({ lid: 0.5, head: -10 });
    all.forEach((q, i) => tags(r, q, () => s.x + Math.sin(r.time * 1.4 + i * 1.26) * 56, 0));
    yield r.w8(900);
    glad(r, { gx: 5 * d, bl: 0.4 });
    yield r.w8(900);
    for (const q of all) {
      q.move = null;
      q.leave(r);
    }
    yield* pulls2(r, s, { lid: 0.3 });
    s.wears = ["beanie"];
    yield* sighs(r, s);
  },
  // Then it takes its door with it.
  *carries2(r, d, s, o) {
    s.wears = ["beanie"];
    poofAt(r, s.x, r.base + 60, 5);
    s.d = Math.sign(o.x - s.x) || d;
    s.to({ rg: 1, rx: 13, ry: 72, lid: 0.8, head: 6, brow: 0.5 });
    yield r.w8(700);
    s.to({ lid: 1, brow: 0, head: -6 });
    r.fx("bang", off(r, s, 0, 116, { vy: -14, s: 1, life: 0.6 }));
    yield r.w8(400);
    yield strolls(r, s, o.x + 8 * d, 120);
    s.d = d;
    // On its back with it. Hup.
    s.to({ lean: 30, slump: 0.6, lg: 1, lx: -8, ly: 84, rg: 1, rx: -4, ry: 80, lid: 0.3, head: -12 });
    for (let i = 0; i < 2; i++) {
      o.shake = 3;
      yield slide(r, o, "y", r.base + 5, 140);
      yield slide(r, o, "y", r.base, 100, inn);
      S.pat();
    }
    slide(r, o, "rot", 24 * d, 320);
    yield slide(r, o, "y", r.base + 16, 320, out);
    const away2 = slide(r, s, "x", clamp(s.x + 230 * d, 60, r.U - 60), 2600, lin);
    o.move = (a) => {
      a.x = s.x - 12 * d;
      a.y = r.base + 16 + bounces(s, 3);
    };
    r.to({ gx: 7 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(900);
    // It has a look at the back of it. There is a handle, too.
    r.hurry = true;
    yield* dash(r, o.x - 48 * d, 210);
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 12, b: 9 * d, gx: 6 * d });
    yield r.w8(120);
    S.pat();
    slide(r, o, "open", 0.95, 240);
    yield r.w8(200);
    const x0 = r.m.x,
      y0 = 0;
    r.jump(120);
    r.ground(null);
    r.m.qv = 74;
    r.tw("qx", 0.3, 320, inn);
    r.tw("qy", 0.3, 320, inn);
    yield r.fn("path", 330, (p) => {
      r.m.x = mix(x0, o.x, p);
      r.m.y = mix(y0, 26, p) + 40 * p * (1 - p);
    }, lin);
    r.m.qx = r.m.qy = 0.02;
    slide(r, o, "open", 0, 160, inn).then(() => S.pat());
    // It gets heavier. It wonders why.
    s.to({ lean: 40, lid: 0.15, jaw: 0.3 });
    for (let i = 0; i < 3; i++) {
      r.m.x = o.x;
      r.fx("drop", off(r, s, 8 * d, 86, { vx: 10 * d, vy: -30, g: 300, s: 0.6, life: 0.7 }));
      yield r.w8(300);
    }
    yield away2;
    o.move = null;
    slide(r, o, "rot", 0, 260);
    yield slide(r, o, "y", r.base, 260, inn);
    S.crush();
    r.m.x = o.x;
    s.to({ lean: -8, rg: 0, lg: 0, jaw: 0, joy: 0.7, lid: 0.9, slump: 0 });
    yield strolls(r, s, s.x + 44 * d, 70);
    // Here. Nobody knows this place.
    yield* stretch2(r, s);
    s.d = -d;
    s.sees = [o.x, r.base + 50];
    s.to({ joy: 0.8 });
    yield r.w8(200);
    S.pat();
    yield slide(r, o, "open", 0.95, 240);
    r.m.y = 0;
    r.tw("qx", 1, 300, spring2);
    r.tw("qy", 1, 300, spring2);
    r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0, ear: 1.2, gx: 5 * d, oL: 1.2, oR: 1.2 });
    s.to({ joy: 0, lid: 1.15, jaw: 1.2, brow: -1, head: -8 });
    s.q.rattle = 1;
    yield r.w8(400);
    const q = yield* wonders(r, [s.skull()[0], s.skull()[1] + 20], { k: 0.56, high: 20 });
    yield r.w8(400);
    yield* fallsApart(r, s, 700);
    q.leave(r);
    yield* pulls2(r, s, { lid: 0.35 });
  },
  // One can also just sit down.
  *stays2(r, d, s, o) {
    s.wears = ["beanie"];
    poofAt(r, s.x, r.base + 60, 5);
    yield* sighs(r, s);
    // It looks at it for a while. It asks nothing. It only sits there.
    r.to({ gx: 6 * d, oL: 0.9, oR: 0.9, ear: 0.7 });
    yield r.w8(700);
    s.d = -d;
    s.sees = [r.m.x, r.fl + 40];
    yield strolls(r, s, r.m.x + 62 * d, 80);
    s.d = d;
    s.to({ seat: 5, lean: 4, slump: 1, head: 8, lid: 0.5, rg: 1, rx: 18, ry: 20, lg: 1, lx: 20, ly: 22 }, 1.5);
    S.pat();
    yield r.w8(700);
    r.to({ sy: 0.88, gx: 5 * d });
    yield r.w8(700);
    // The sun goes down over there, whoever is asked.
    const sun = put(r, clamp(s.x + 170 * d, 60, r.U - 60), r.base + 74, [60, 90, 60, 60], (g, a) => {
      g.glow("", 0, 0, 74, "#ffb35c", 0.55 * a.warm);
      g.oval(0, 0, 24, 24, tone("#ffd84d", "#f0744a", 1 - a.high3), "", 0, a.warm);
      g.path("M-46 14Q-30 8 -14 13Q0 8 14 13Q30 8 48 14", "", "#ffd9b0", 3, 0.7 * a.warm);
    }, { back: true, warm: 0, high3: 1 });
    slide(r, sun, "warm", 1, 900);
    slide(r, sun, "high3", 0, 5200, lin);
    slide(r, sun, "y", r.base + 20, 5600, lin);
    s.sees = [sun.x, r.base + 50];
    r.to({ gx: 7 * d, gy: -2 });
    yield r.w8(1500);
    // It has a sandwich with it. That is enough for two.
    const b = burger(r, ...s.hand(), ["low", "cheese", "leaf", "low"], { k: 0.6 });
    s.to({ rx: 20, ry: 32 });
    yield r.w8(600);
    s.d = -d;
    s.sees = [r.m.x, r.fl + 40];
    yield r.w8(400);
    const half = burger(r, b.x - 4, b.y, ["low", "leaf"], { k: 0.6 });
    S.pat();
    s.to({ rx: 27, ry: 34 });
    yield arc(r, half, r.m.x + 30 * d, r.fl + 30, 12, 380);
    r.to({ gx: 4 * d, gy: 2, oL: 1.2, oR: 1.2 });
    yield r.w8(400);
    half.gone = true;
    glad(r, { bl: 0.6, gx: 3 * d });
    s.d = d;
    s.sees = [sun.x, r.base + 40];
    b.move = (a) => {
      const [x, y] = s.hand();
      a.x = x;
      a.y = y;
    };
    s.to({ rx: 14, ry: 46, jaw: 0.6 });
    yield r.w8(330);
    s.to({ jaw: 0, joy: 0.7, lid: 0.8 });
    r.burst("crumb", 3, () => off(r, s, rnd(-4, 6) * d, 32, { vx: rnd(-16, 16), vy: 10, g: 500, s: 1.1, life: 0.5 }));
    yield r.w8(900);
    r.to({ gx: 7 * d, gy: -2, oL: 0.8, oR: 0.8, c: 0.5, b: 5 * d });
    yield r.w8(900);
    // One "?" more. This time it is the other one that has it.
    const q = query(r, s.x, s.y + 66, { k: 0.05 });
    slide(r, q, "k", 0.4, 320, spring2);
    s.to({ head: -6, lid: 0.8 });
    yield r.w8(900);
    yield* shrugs2(r, d);
    slide(r, q, "y", s.y + 110, 1200, out);
    slide(r, q, "k", 0.02, 1200, inn).then(() => { q.gone = true; });
    yield r.w8(700);
    s.to({ joy: 0.9 });
    glad(r, { b: 0, gx: 4 * d, bl: 0.5 });
    r.fx("heart", { x: 60 + 34 * d, y: 40, vy: -24, sway: 5, s: 0.9, life: 1.4 });
    yield r.w8(1300);
    slide(r, sun, "warm", 0, 600).then(() => { sun.gone = true; });
    b.leave(r);
    s.to({ seat: 0, joy: 0, rg: 0, lg: 0 });
    r.to({ sy: 1 });
    yield r.w8(400);
  },
};
// It does not know that either. It has never known so much at once.
function* shrugs2(r, d) {
  r.to({ gx: 5 * d, oL: 1.3, oR: 0.8 });
  yield r.w8(350);
  r.to({ ax: -8, ay: -9, ex: 6, ey: -8, sy: 0.92, ear: 0.9, t: 5 * d });
  yield r.w8(620);
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 0.92, t: 0, oR: 1, oL: 1 });
}
function* stretch2(r, s) {
  s.to({ rg: 1, rx: -4, ry: 92, lg: 1, lx: 10, ly: 94, lean: -9, slump: -0.4, head: -10, lid: 0.1, jaw: 0.4 }, 1.4);
  yield r.w8(700);
  s.relax({ joy: 0.7, lid: 0.9 });
  yield r.w8(300);
}
CLIPS.eras = function* (r) {
  const d = yield* stage(r, 330),
    o = put(r, clamp(r.m.x + 150 * d, 60, r.U - 60), r.base, [40, 4, 40, 124], drawDoor, { open: 0, eyes: 0, d, back: true });
  yield grows(r, o, 380);
  const s = bones(r, edgeOf(r, d), { d: -d, sees: [o.x, r.base + 50] });
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  yield arrives(r, s, o.x + 70 * d, 2200);
  // Peace. It only wants some peace. It looks left, and it looks right.
  s.sees = [r.m.x, r.fl + 40];
  s.to({ lid: 0.9 });
  yield r.w8(300);
  const q0 = yield* wonders(r, [s.x - 26 * d, r.base + 80], { k: 0.46, high: 40, ms: 460 });
  yield r.w8(460);
  s.to({ lid: 0.4, brow: 0.6 });
  yield r.w8(500);
  slide(r, o, "open", 0.9, 240);
  S.pat();
  yield* goesIn(r, s, o);
  yield slide(r, o, "open", 0, 160, inn);
  S.pat();
  q0.leave(r);
  r.to({ ear: 0.8, ex: 0, ey: 0, b: 0, gx: 6 * d, oL: 1.3, oR: 1.3 });
  yield r.w8(400);
  // Two of them are enough for one evening.
  const skip = Math.floor(Math.random() * 3),
    tour = ERAS.filter((e, i) => i !== skip);
  for (const [i, era] of tour.entries()) {
    // Another time. It looks out first.
    o.shake = 3;
    r.burst("twinkle", 3, () => off(r, o, rnd(-24, 24), rnd(20, 90), { vy: -14, s: 1, life: 0.5 }));
    yield r.w8(200);
    s.wears = era.wears;
    s.visor = 0;
    s.relax({ lid: 0.8 });
    s.x = o.x;
    s.d = d;
    yield slide(r, o, "open", 0.9, 200);
    s.k = 0.72;
    yield slide(r, s, "k", 1, 160);
    s.sees = null;
    yield strolls(r, s, o.x + era.x * d, 110);
    slide(r, o, "open", 0, 200);
    const thing = yield* era.idles(r, s, d);
    // And who comes round the corner?
    const near = o.x - (44 - i * 6) * d;
    if (Math.abs(r.m.x - near) > 20) yield go(r, clamp(near, r.lo, r.hi), { v: 110, rate: 12, sy: 1.03 });
    const q = yield* wonders(r, [s.x, s.y + 118], { k: 0.44, high: 26, ms: 380, wait: 120 });
    s.d = -d;
    s.sees = [r.m.x, r.fl + 50];
    if (s.visor) slide(r, s, "visor", 0, 140);
    s.to({ joy: 0, lid: 1.1, brow: -0.6, jaw: 0.5 });
    s.q.rattle = 0.8;
    yield r.w8(480);
    s.to({ lid: 0.45, brow: 0.5 + i * 0.2, jaw: 0 });
    yield r.w8(330);
    if (s.y > r.base) yield slide(r, s, "y", r.base, 240, inn);
    q.leave(r);
    if (thing) thing.leave(r);
    s.relax({ lid: 0.5, brow: 0.7 });
    if (i < tour.length - 1) {
      slide(r, o, "open", 0.9, 180);
      yield* goesIn(r, s, o);
      yield slide(r, o, "open", 0, 140, inn);
      S.pat();
      r.to({ gx: 5 * d, ear: 0.8, ex: 0, ey: 0, b: 0 });
      yield r.w8(200);
    }
  }
  r.to({ ear: 0.8, ex: 0, ey: 0, b: 0, gx: 6 * d });
  yield* ends(r, "eras", d, s, o);
  if (!o.gone) o.leave(r);
  s.leave(r);
  rest(r);
};

// ---- on the sofa ----

Object.assign(GARB, {
  // Whoever wears these hears nothing. That is what they are for.
  earphones: {
    head(g) {
      g.path("M-11 0C-15 -28 17 -30 15 -4", "", "#23263a", 4.6, 1);
      solid(g, "M-9.6 -7H-4.4Q-2.4 -7 -2.4 -5V6Q-2.4 8 -4.4 8H-9.6Q-12 8 -12 6V-5Q-12 -7 -9.6 -7Z", "#d8596b", 1.6, 0.9);
    },
  },
});
function drawSofa(g) {
  solid(g, "M-70 -10V-46Q-70 -60 -56 -60H56Q70 -60 70 -46V-10Z", "#6f8fb8", 5, 1);
  g.path("M0 -58V-28", "", "#4f6d94", 1.8, 0.8);
  solid(g, "M-62 -10V-22Q-62 -27 -57 -27H-3Q1 -27 1 -22V-10Z", "#83a3ca", 3, 0.9);
  solid(g, "M-1 -10V-22Q-1 -27 4 -27H57Q62 -27 62 -22V-10Z", "#83a3ca", 3, 0.9);
  for (const s of [-1, 1]) solid(g, `M${58 * s} -4V-32Q${58 * s} -40 ${67 * s} -40Q${77 * s} -40 ${77 * s} -32V-4Z`, "#6f8fb8", 3, 0.9);
  for (const x of [-64, 64]) solid(g, `M${x - 4} -4H${x + 4}L${x + 3} 0H${x - 3}Z`, WOOD2, 0.8, 0.8);
}
function drawBag(g, a) {
  g.turn(a.tip || 0, 0, 0);
  solid(g, "M-13 0L-15 -30Q-7 -27 0 -30Q8 -27 15 -30L13 0Q0 3 -13 0Z", "#d8394f", 3, 0.9);
  // One can see what they taste of.
  g.path("M0 -7C-8 -9 -8 -17 -2 -22C-2 -18 2 -18 2 -23C8 -19 9 -10 0 -7Z", "#ffb33d", "", 0, 1);
  g.path("M0 -8C-3 -10 -3 -13 0 -16C3 -13 4 -10 0 -8Z", "#fff0b8", "", 0, 1);
  g.path("M-14 -28L-13 -25M14 -28L13 -25", "", "#8f1f35", 1.2, 1);
}
const onSofa = 26;
ENDS.screen = {
  // When it goes out, somebody else is in it.
  *black(r, d, s, f, o) {
    // It looks at it. It looks at that. It looks at it.
    for (let i = 0; i < 2; i++) {
      r.to({ gx: 6 * d, gy: 1, b: 5 * d });
      yield r.w8(500);
      r.to({ gx: 3 * d, gy: -4 });
      yield r.w8(450);
    }
    const q = yield* wonders(r, [f.x, f.y + 16], { k: 0.34, high: 16 });
    yield r.w8(400);
    s.to({ rg: 1, rx: 20, ry: 57 });
    yield r.w8(150);
    q.vx = 160 * d;
    q.vy = 60;
    q.g = 700;
    q.landed = (a) => a.leave(r);
    s.to({ rx: 22, ry: 48 });
    yield r.w8(700);
    // Three. Two. One.
    for (const k of [0.4, 1, 0.3, 1]) {
      f.shows = k;
      yield r.w8(130);
    }
    f.shows = 0;
    f.dark = s;
    S.pat();
    s.to({ lid: 0.9, head: 8, jaw: 0.1 });
    for (let i = 0; i < 4; i++) {
      s.to({ ry: i % 2 ? 48 : 53 }, 0.6);
      f.shake = 2;
      yield r.w8(110);
    }
    yield r.w8(400);
    // There is a face in it. It has never noticed that it looks like this.
    s.to({ rx: 23, ry: 62, head: 0, lid: 1.15, jaw: 0.4, brow: -0.6 });
    yield r.w8(900);
    s.to({ rg: 1, lg: 1, lx: 14, ly: 88, jaw: 1.4, brow: -1, lean: -8 });
    s.q.rattle = 1;
    S.crush();
    r.burst("spark", 4, () => off(r, s, rnd(-20, 20), 104, { vx: rnd(-90, 90), vy: rnd(-80, -20), s: 1, life: 0.35 }));
    startled(r, { gx: 6 * d });
    yield r.w8(700);
    yield* fallsApart(r, s, 500);
    // It has a look, too. There are two of them in there now.
    f.move = null;
    f.g = 0;
    yield arc(r, f, r.m.x + 34 * d, r.fl + onSofa + 34, 20, 340);
    f.d = d;
    r.to({ gx: 5 * d, gy: 2, b: 7 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    yield* pulls2(r, s, { seat: onSofa, lid: 0.8, slump: 0.7 });
    s.d = -d;
    s.sees = [f.x, f.y];
    yield r.w8(500);
    // One waves. The other one waves back.
    r.to({ ear: 1.2, ex: 6, ey: -10 });
    s.to({ rg: 1, rx: 12, ry: 76 });
    for (let i = 0; i < 4; i++) {
      r.kick({ ear: i % 2 ? 9 : -9 });
      s.to({ rx: i % 2 ? 18 : 8 }, 0.6);
      yield r.w8(180);
    }
    glad(r, { gx: 5 * d, gy: 1, bl: 0.5 });
    s.to({ joy: 1, lid: 1, brow: 0, jaw: 0.2 });
    r.burst("heart", 2, (i) => off(r, f, -8 + i * 16, 18, { vy: -26, sway: 5, s: 0.8, life: 1.3 }));
    yield r.w8(1200);
    r.to({ ex: 0, ey: 0, b: 0, bl: 0 });
    f.leave(r);
  },
  // It only wanted to know what those are.
  *snacks(r, d, s, f, o) {
    const b = put(r, r.m.x + 42 * d, r.base + onSofa, [18, 4, 18, 36], drawBag, { k: 0.01 });
    slide(r, b, "k", 1, 240, spring2);
    s.to({ lg: 1, lx: 27, ly: 44 });
    r.to({ gx: 6 * d, gy: 3, oL: 1.2, oR: 1.2 });
    yield r.w8(700);
    const eats = function* (n, ms) {
      for (let i = 0; i < n; i++) {
        r.to({ [d > 0 ? "ex" : "ax"]: 10 * d, [d > 0 ? "ey" : "ay"]: 30, b: 10 * d });
        yield r.w8(ms);
        b.shake = 1.6;
        S.fold();
        r.to({ [d > 0 ? "ex" : "ax"]: -14 * d, [d > 0 ? "ey" : "ay"]: 40, b: -2 * d });
        r.burst("bit", 2, () => ({ x: 60 + rnd(-8, 8), y: 88, vx: rnd(-50, 50), vy: -60, g: 460, vr: 300, col: "#ff9a4a", s: 0.9, life: 0.6 }));
        r.kick({ sy: 1.6 });
        yield r.w8(ms);
      }
    };
    yield* eats(1, 260);
    r.to({ gy: 0, gx: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    // Oh. Oh!
    r.to({ oL: 1.6, oR: 1.6, ear: 1.3, ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1.06 });
    r.burnt = true;
    r.tw("sick", 0.75, 700);
    for (let i = 0; i < 6; i++) {
      r.fx("steam", { x: 34 + (i % 3) * 26, y: 40, vx: rnd(-10, 10), vy: -40, s: 1.1, life: 0.8 });
      r.kick({ b: i % 2 ? 50 : -50 });
      if (i === 3) r.squeeze = true;
      yield r.w8(140);
    }
    r.fx("bang", { x: 60, y: 4, vy: -20, s: 1.3, life: 0.7 });
    flame2(r);
    yield r.w8(500);
    r.squeeze = false;
    r.tw("sick", 0.3, 600);
    s.sees = [r.m.x, r.fl + 70];
    s.to({ joy: 1, lid: 1, jaw: 0.3, head: 4 });
    s.q.rattle = 0.4;
    r.to({ oL: 0.6, oR: 1.2, sy: 1, ear: 0.6 });
    yield r.w8(600);
    // More.
    r.to({ gx: 6 * d, gy: 3, oL: 1.1, oR: 1.1 });
    yield* eats(5, 110);
    // And what does one do meanwhile? That there?
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    f.move = null;
    s.to({ jaw: 0.2, joy: 0, lid: 0.9 });
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 14, b: 9 * d });
    yield arc(r, f, r.m.x + 30 * d, r.fl + onSofa + 40, 12, 240);
    f.d = -d;
    f.scrolls = 3;
    f.move = (a) => {
      a.x = r.m.x + 30 * d + r.v.b * 0.4;
      a.y = r.fl + onSofa + 40;
    };
    // Its eyes do not leave it any more.
    r.to({ gx: 5 * d, gy: 2, oL: 0.55, oR: 0.55, b: 2 * d, sy: 0.86, brow: 0, ear: 0.1, ex: 0, ey: 0, ax: 0, ay: 0 }, 0.7);
    r.tw("sick", 0, 1200);
    for (let i = 0; i < 4; i++) {
      r.to({ gy: i % 2 ? 0 : 4 });
      yield r.w8(330);
    }
    s.sees = [r.m.x, r.fl + 60];
    s.d = -d;
    s.to({ head: 8, lid: 0.8 });
    yield r.w8(700);
    // Now it is the other one that has a question.
    s.to({ rg: 1, rx: 14, ry: 84, point: 1, lid: 1, head: -6 });
    const [hx, hy] = s.hand(),
      q = query(r, hx, hy + 6, { k: 0.08 });
    slide(r, q, "k", 0.5, 220, spring2);
    yield arc(r, q, r.m.x + 8 * d, r.fl + onSofa + 82, 24, 460);
    q.sqV = -3;
    yield r.w8(700);
    // It does not know that, bro.
    r.to({ ear: 0.9, ax: -6, ay: -8, ex: 4, ey: -6 });
    yield r.w8(420);
    r.to({ ear: 0.1, ax: 0, ay: 0, ex: 0, ey: 0 });
    yield r.w8(500);
    s.to({ point: 0, rg: 0, lid: 0.5, head: 14, slump: 1 });
    r.fx("steam", off(r, s, 10 * -d, 80, { vx: -16 * d, vy: -10, s: 0.8, life: 0.8 }));
    yield r.w8(600);
    for (let i = 0; i < 3; i++) {
      r.to({ gy: i % 2 ? 0 : 4 });
      yield r.w8(330);
    }
    // It wakes up. Where has the day gone?
    q.leave(r);
    r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: 0, sy: 1.04, ear: 1 });
    yield r.w8(500);
    f.move = null;
    f.leave(r);
    b.leave(r);
    yield* shakesHead(r, 4);
    yield r.w8(200);
  },
  // Closer. A little closer.
  *selfie(r, d, s, f, o) {
    const q = yield* wonders(r, [f.x, f.y + 18], { k: 0.34, high: 16 });
    yield r.w8(500);
    s.to({ lid: 0.8, head: -4 });
    yield r.w8(300);
    // Good. If it has to be.
    q.leave(r);
    s.to({ lg: 1, lx: 18, ly: 92, rg: 0 }, 1.1);
    f.move = (a) => {
      const [x, y] = s.hand(true);
      a.x = x + 5 * s.d;
      a.y = y + 8;
      a.d = -s.d;
      a.rot = 14 * s.d;
    };
    r.to({ ear: 1, ex: 0, ey: 0, gx: 6 * d, gy: -6, oL: 1.1, oR: 1.1 });
    s.sees = [f.x + 20 * d, r.base + 120];
    yield r.tw("x", r.m.x + 14 * d, 400);
    const looks = [
      () => {
        r.to({ gx: 6 * d, gy: -6, oL: 1.6, oR: 1.6 });
        s.to({ lid: 0.45, head: -4 });
      },
      () => {
        // Two fingers behind its skull. They are a corner.
        r.to({ ear: 1.35, ex: 14 * (d > 0 ? 1 : 0), ey: -14, oL: 0, oR: 0, c: -1, b: 10 * d });
        s.to({ joy: 0.8, lid: 0.9, head: 8, rg: 1, rx: 12, ry: 82 });
      },
      () => {
        r.to({ oL: 0.3, oR: 1.5, ear: 0.3, ex: -10, ey: 20, sy: 0.84, b: -6 * d });
        s.to({ joy: 0, lid: 1.15, jaw: 1.4, head: -18, rg: 1, rx: -10, ry: 76 });
      },
    ];
    for (const [i, look] of looks.entries()) {
      look();
      yield r.w8(620);
      flashes(r, f);
      if (!i) {
        // It has never seen anything like it.
        r.to({ oL: 0.05, oR: 0.05 });
        r.squeeze = true;
        yield r.w8(400);
        r.squeeze = false;
        r.to({ oL: 1.3, oR: 1.3 });
        r.fx("ask", { x: 96, y: 6, vy: -16, s: 1, life: 0.8 });
        s.to({ joy: 0.7 });
        yield r.w8(500);
      } else yield r.w8(260);
    }
    r.to({ b: 0, sy: 1, ear: 0.9, ex: 0, ey: 0, gy: 0, oL: 1, oR: 1 });
    s.relax({ seat: onSofa, lid: 0.8, rg: 1, rx: 22, ry: 48 });
    f.move = null;
    // They look at it together. It has turned out well.
    const p = put(r, f.x, f.y, [34, 30, 34, 34], (g, a) => {
      solid(g, "M-30 -28H30V24H-30Z", "#fbfbf6", 1.6, 0.9);
      g.path("M-26 -24H26V14H-26Z", "#9fc6e0", "", 0, 1);
      g.save();
      g.clip("M-26 -24H26V14H-26Z");
      g.save();
      g.move(-11, 6);
      g.size(1.05, 1.05);
      miniTab(g, { joy: true });
      g.path("M-7 5Q0 8 7 5Q9 12 3 13Q0 16 -3 13Q-9 12 -7 5Z", "#eceef6", "#a5a9bf", 1, 1);
      g.path("M-9 -12Q-2 -17 6 -13", "", "#8fae58", 2.6, 1);
      g.restore();
      g.move(13, 1);
      g.size(0.7, 0.7);
      drawSkull(g, a.of2);
      g.restore();
    }, { k: 0.1, of2: { q: { jaw: 0.3, lid: 1, joy: 1, brow: 0 }, lid: 1, hx: -1, hy: 0, wears: ["beanie"], tail: [0, 0], age: 0 } });
    f.gone = true;
    slide(r, p, "k", 1, 300, spring2);
    slide(r, p, "rot", 360 * d, 420, out).then(() => { p.rot = -4; });
    yield arc(r, p, (r.m.x + s.x) / 2, r.base + 128, 20, 460);
    s.d = -d;
    s.sees = [p.x, p.y];
    r.to({ gx: 4 * d, gy: -7 });
    yield r.w8(900);
    glad(r, { bl: 0.7, gx: 4 * d, gy: -5 });
    s.to({ joy: 1, lid: 1 });
    r.fx("heart", off(r, p, 0, 34, { vy: -22, sway: 5, s: 1, life: 1.4 }));
    yield r.w8(1300);
    // It is allowed to keep it.
    yield arc(r, p, r.m.x + 6 * d, r.fl + onSofa + 30, 10, 320);
    p.gone = true;
    S.fold();
    r.kick({ sy: -2 });
    yield r.w8(500);
    r.to({ bl: 0 });
  },
};
function flame2(r) {
  // That is how hot they are.
  r.burst("ember", 9, (i) => ({ x: 60 + rnd(-6, 6), y: 90, vx: (i - 4) * 26, vy: rnd(-210, -120), g: 160, s: rnd(1, 2), life: rnd(0.5, 0.9) }));
  S.glide();
}
Object.assign(BITS, {
  ember(g, p, a) {
    g.glow("", 0, 0, 9, "#ffb04a", 0.5 * a);
    g.path("M0 -6Q4 -1 2.6 2.6Q0 5 -2.6 2.6Q-4 -1 0 -6Z", "#ff8a3c", "", 0, a);
    g.path("M0 -2Q2 1 1.2 2.4Q0 3.6 -1.2 2.4Q-2 1 0 -2Z", "#ffe08a", "", 0, a);
  },
});
CLIPS.screen = function* (r) {
  const d = yield* stage(r, 260),
    x = clamp(r.m.x + 112 * d, 84, r.U - 84),
    o = put(r, x, r.base, [80, 2, 80, 66], drawSofa, { back: true });
  yield grows(r, o, 380);
  const s = bones(r, edgeOf(r, d), { d: -d, wears: ["beanie", "earphones"], sees: [x, r.base + 40] });
  r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
  yield arrives(r, s, x + 34 * d, 2200);
  s.d = d;
  // Finally. It sits down. This is its evening.
  s.to({ seat: onSofa, slump: 1.1, lean: -3, head: 14, lid: 0.45, rg: 1, rx: 22, ry: 48 }, 1.1);
  o.sqV = -2;
  S.pat();
  yield r.w8(500);
  const f = phone(r, s, { scrolls: 1 });
  s.sees = [s.x + 22 * d, r.base + 48];
  yield r.w8(900);
  // And who sits down next to it?
  yield go(r, x - 84 * d, { v: 70, rate: 10 });
  r.jump(200);
  r.tw("y", onSofa, 320);
  yield r.tw("x", x - 36 * d, 330);
  o.sqV = -3;
  r.kick({ sy: -3 });
  s.y += 5;
  slide(r, s, "y", r.base, 200, spring2);
  s.to({ lid: 0.35, brow: 0.4 });
  s.sees = [r.m.x, r.fl + 60];
  r.to({ gx: 6 * d, gy: 1, oL: 1.1, oR: 1.1 });
  yield r.w8(600);
  s.to({ brow: 0, lid: 0.45 });
  s.sees = [s.x + 22 * d, r.base + 48];
  yield* ends(r, "screen", d, s, f, o);
  if (r.m.y) {
    r.jump(130);
    r.tw("y", 0, 260);
    yield r.tw("x", clamp(x - 92 * d, r.lo, r.hi), 300);
    r.kick({ sy: -3 });
  }
  if (!f.gone) f.leave(r);
  s.d = d;
  s.relax({ lid: 0.5 });
  yield r.w8(250);
  s.leave(r);
  o.leave(r);
  rest(r);
};
