// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Old stories, as far as Socrates gets mixed up in them. All of them end better than they did at the time.

// ---- wings, made of feathers and wax ----

// Both of them, behind its back. n: how many feathers there still are on each side, out of nine.
function drawWings(g, a, r) {
  const f = a.flap,
    v = r.v;
  for (const s of [-1, 1]) {
    g.save();
    g.move(30 * s + v.b * 0.5, -48 * v.sy);
    g.size(s, 1);
    g.turn(-58 * f + 14 + (s > 0 ? a.off2 : -a.off2), 0, 0);
    for (let i = 8; i >= 0; i--) {
      if (i >= a.n) continue;
      const q = i / 8,
        t = mix(74, 6, q) + f * 6 * (1 - q),
        l = mix(26, 50, Math.sin(q * 2.2) * 0.9);
      g.save();
      g.move(q * 32, -q * 5);
      g.turn(t - 90 + 90, 0, 0);
      solid(g, `M0 -4Q${f1(l * 0.6)} -7 ${f1(l)} 0Q${f1(l * 0.6)} 6 0 4Z`, i % 2 ? "#fbf8f0" : "#e6e1d4", 1.4, 0.8);
      g.path(`M2 0H${f1(l * 0.8)}`, "", "#b9b19d", 1, 0.7);
      g.restore();
    }
    // The wax that holds it all together. So far.
    tube(g, `M0 0Q18 ${f1(-8 + a.melts * 4)} 36 -4`, 6, tone("#e9c46a", "#f0a850", a.melts), 0.8, 1);
    if (a.melts > 0.1) for (let i = 0; i < 3; i++) g.oval(8 + i * 11, 1 + ((a.age * 26 + i * 9) % 16) * a.melts, 1.6, 2.4, "#f0c04a", "", 0, a.melts);
    g.restore();
  }
}
// How warm it is there, and what it thinks of that.
function drawSun(g, a) {
  const t = a.age;
  g.glow("", 0, 0, 92, "#ffce6b", 0.6 * a.k);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.283 + t * 0.25,
      l = 33 + 5 * Math.sin(t * 2.4 + i * 1.7);
    g.path(`M${f1(Math.cos(q - 0.13) * 25)} ${f1(Math.sin(q - 0.13) * 25)}L${f1(Math.cos(q) * l)} ${f1(Math.sin(q) * l)}L${f1(Math.cos(q + 0.13) * 25)} ${f1(Math.sin(q + 0.13) * 25)}Z`, "#f5b93a", "", 0, 1);
  }
  knob(g, 0, 0, 24, 24, "#ffd84d", 4, 0.9);
  peep(g, [-8, 8].map((x) => [x + a.lx * 3, -2 + a.ly * 2]), 2.3, 3.4, { joy: a.joy, lid: a.lid2 === undefined ? 1 : a.lid2 });
  if (a.joy) for (const x of [-14, 14]) g.oval(x, 5, 3.4, 2, "#f0873c", "", 0, 0.5);
  g.path(a.joy ? "M-5 7Q0 12 5 7" : "M-3.4 8.4Q0 9.4 3.4 8.4", "", "#a9651a", 1.8, 1);
}
const quill = (r, x, y, more) => {
  const q = put(r, x, y, [12, 12, 12, 12], (g) => {
    solid(g, "M0 -11Q7 -2 0 10Q-6 -1 0 -11Z", "#fbf8f0", 1.2, 0.8);
    g.path("M0 -7V13", "", "#b9b19d", 1, 0.8);
  }, Object.assign({ n: rnd(0, 6), falls: 46 }, more));
  // It takes its time, and never comes down straight.
  q.move = (a, dt) => {
    a.y -= a.falls * dt * (0.5 + 0.5 * Math.abs(Math.sin(a.age * 2.3 + a.n)));
    a.x += Math.cos(a.age * 2.3 + a.n) * 34 * dt;
    a.rot = Math.sin(a.age * 2.3 + a.n) * 42;
    if (a.y < r.base + 3) {
      a.y = r.base + 3;
      a.rot = 84;
      a.move = null;
      a.leaves = 1;
    }
  };
  return q;
};
// From where it is to there, by its own wings. Every beat lifts it a little.
function* flaps(r, w, x, y, ms, o = {}) {
  const x0 = r.m.x,
    y0 = r.m.y,
    s = Math.sign(x - x0) || 1;
  r.ground(null);
  let beat = 0;
  yield r.fn("path", ms, (p) => {
    const e = o.lin ? p : ease(p),
      ph = (p * ms) / (o.slow || 230);
    w.flap = 0.5 + 0.5 * Math.sin(ph * 2 * Math.PI);
    if (Math.floor(ph) !== beat) {
      beat = Math.floor(ph);
      S.glide();
      r.kick({ sy: 0.8 });
    }
    r.m.x = clamp(mix(x0, x, e), r.lo, r.hi);
    r.m.y = Math.max(0, mix(y0, y, e) + Math.sin(ph * 2 * Math.PI - 1) * (o.bob === undefined ? 5 : o.bob));
    r.g.b = clamp((s * Math.abs(x - x0)) / ms * 26, -13, 13);
    r.g.lx = Math.sin(ph * 6.28) * 5;
    r.g.rx = -Math.sin(ph * 6.28 + 1) * 5;
  }, lin);
}
const dove = (r, x, y, more) => bird(r, x, y, pick([["#c9c4bd", "#6b6460", "#d8d3cb", "#8a7f78", "#7a6a5e", ""], ["#a4a8b3", "#4f525e", "#b4b7c0", "#5f6370", "#6a6058", ""]]), more);
ENDS.icarus = {
  // Somebody had told it. It wanted to know why.
  *melts(r, d, w, sun, top) {
    r.to({ gx: 4 * d, gy: -6, oL: 1.3, oR: 1.3 });
    sun.lx = -d;
    yield* flaps(r, w, sun.x - 84 * d, top, 1500);
    const q = yield* wonders(r, [sun.x - 40 * d, sun.y - 22], { k: 0.42, high: 14 });
    // It is warm. It is very warm.
    sun.joy = false;
    slide(r, w, "melts", 1, 900);
    r.tw("sick", 0.35, 900);
    r.burnt = true;
    for (let i = 0; i < 3; i++) {
      sweat(r, i % 2 ? 1 : -1);
      yield* flaps(r, w, r.m.x, top, 300, { slow: 150 });
    }
    r.to({ gx: 0, gy: 0, oL: 1.1, oR: 0.8 });
    let x = r.m.x;
    while (w.n > 0) {
      w.n--;
      for (const s of [-1, 1]) quill(r, r.m.x + s * rnd(30, 60), r.fl + r.m.y + rnd(30, 70), { k: rnd(0.8, 1.1) });
      r.to({ gx: w.n % 2 ? 7 : -7, gy: w.n > 4 ? 0 : 3, oL: 1.2 + (9 - w.n) * 0.06, oR: 1.2 + (9 - w.n) * 0.06 });
      yield* flaps(r, w, x, Math.max(top - (9 - w.n) * 2, 10), 170 - w.n * 6, { slow: Math.max(60, 130 - (9 - w.n) * 9), bob: 3 });
    }
    q.leave(r);
    // It has understood. It looks at you. It waves.
    r.to({ b: 0, gx: 0, gy: 0, oL: 1.5, oR: 1.5, lx: 0, rx: 0 });
    yield r.w8(500);
    r.to({ ear: 1.3, ex: 6, ey: -10 });
    for (let i = 0; i < 3; i++) {
      r.kick({ ear: i % 2 ? 9 : -9 });
      yield r.w8(150);
    }
    w.gone = true;
    const y0 = r.m.y;
    r.to({ ear: 1.35, ex: 0, ey: -8, ax: -4, ay: -10, oL: 1.7, oR: 1.7, gy: 6 });
    yield r.fn("path", Math.sqrt(y0 / 700) * 1000 + 60, (p) => { r.m.y = y0 * (1 - p * p); }, lin);
    r.m.y = 0;
    S.crush();
    r.m.qv = 110;
    r.tw("qy", 0.26, 50);
    r.tw("qx", 1.4, 50);
    r.squeeze = true;
    r.burst("feather", 8, (i) => ({ x: 10 + i * 14, y: 96, vx: (i - 3.5) * 34, vy: rnd(-150, -60), g: 120, sway: 9, rot: rnd(0, 360), s: 0.9, life: 1.6 }));
    r.burst("dust", 6, (i) => ({ x: i * 24, y: 106, vx: (i - 2.5) * 46, vy: -30, s: 1.2, life: 0.7 }));
    yield r.w8(900);
    r.squeeze = false;
    r.tw("qx", 1, 420, spring2);
    r.tw("qy", 1, 420, spring2);
    r.tw("sick", 0, 900);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, ear: 0.8, oL: 0.7, oR: 1.1, gx: 5 * d, gy: -6 });
    yield r.w8(700);
    sun.joy = true;
    // Next time in the evening, then.
    yield* nods(r, 2);
    slide(r, sun, "y", r.base - 40, 1400, inn);
    slide(r, sun, "lid2", 0, 500);
    r.to({ gy: 0 });
    yield r.w8(1300);
    glad(r, { gx: 4 * d });
    yield r.w8(600);
  },
  // Not too high, and not too low. It is possible.
  *middle(r, d, w, sun, top) {
    const cx = sun.x,
      R = Math.min(150, Math.abs(sun.x - r.m.x) + 40, Math.max(90, sun.x - r.lo), Math.max(90, r.hi - sun.x)),
      cy = sun.y - r.fl - 30,
      a0 = d > 0 ? Math.PI : 0;
    yield* flaps(r, w, cx - R * d, clamp(cy, 10, top), 1100);
    glad(r, { gx: 5 * d });
    sun.joy = true;
    r.ground(null);
    let k = 0;
    // Once round it, at a proper distance. There is not always room above it.
    const up = clamp(top + 40 - cy, 16, 90),
      low = Math.min(cy - 6, 96),
      off2 = r.m.y - cy; // how far it still is from that round when it begins
    yield r.fn("path", 3600, (p) => {
      const t = a0 + ease(p) * Math.PI * 2 * d;
      r.m.x = clamp(cx + Math.cos(t) * R, r.lo, r.hi);
      r.m.y = Math.max(0, cy + Math.sin(t) * (Math.sin(t) > 0 ? up : low) + off2 * (1 - ease(Math.min(1, p * 4))));
      w.flap = 0.5 + 0.5 * Math.sin(p * 60);
      r.g.b = clamp(-Math.sin(t) * 18 * d, -18, 18);
      sun.lx = clamp((r.m.x - sun.x) / 60, -1, 1);
      sun.ly = clamp((sun.y - r.fl - r.m.y - 40) / 60, -1, 1);
      if (Math.floor(p * 12) !== k) {
        k = Math.floor(p * 12);
        r.fx("twinkle", { x: 60 + rnd(-30, 30), y: 100, vx: 0, vy: 20, s: 0.8, life: 0.8 });
      }
    }, lin);
    sun.lx = -d;
    sun.ly = 0.6;
    yield* flaps(r, w, r.m.x - 30 * d, 0, 1300);
    r.m.y = 0;
    r.kick({ sy: -3 });
    dust(r, 3);
    r.to({ b: 0, lx: 0, rx: 0 });
    yield r.w8(300);
    // One of them winks.
    slide(r, sun, "lid2", 0, 90).then(() => slide(r, sun, "lid2", 1, 120));
    yield r.w8(400);
    r.to({ sy: 0.84, b: 14 * d, oL: 0, oR: 0, c: -1, gy: 3 }, 0.7);
    slide(r, w, "flap", 0.9, 300);
    yield r.w8(700);
    r.to({ sy: 1.05, b: 0 });
    r.burst("twinkle", 5, () => ({ x: rnd(20, 100), y: rnd(20, 90), vy: -10, s: rnd(0.7, 1.2), life: 0.8 }));
    yield r.w8(600);
  },
  // It had only borrowed them.
  *owners(r, d, w, sun, top) {
    yield* flaps(r, w, r.m.x + 60 * d, top * 0.86, 1200);
    glad(r, { gx: 4 * d });
    yield* flaps(r, w, r.m.x + 20 * d, top * 0.86, 600);
    const all = [];
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1,
        b = dove(r, clamp(r.m.x + s * (r.U * 0.5 + 60), -40, r.U + 40), r.fl + r.m.y + 90, { d: -s, fly: true, rises: true, k: 0.94 }),
        y1 = r.fl + r.m.y + 34;
      all.push(b);
      r.to({ gx: 7 * s, gy: -2, oL: 1.2, oR: 1.2, c: 0.5 });
      const goes = arc(r, b, r.m.x + s * 62, y1, 10, 780, out);
      while (!goes.done) yield* flaps(r, w, r.m.x, top * 0.86, 200, { bob: 4 });
      // That one is mine.
      b.peck = 1;
      w.n -= 2;
      S.pat();
      r.kick({ b: 60 * s, ear: 8 });
      const f = quill(r, b.x - 18 * s, b.y + 30);
      f.move = (a) => {
        a.x = b.x + 20 * b.d;
        a.y = b.y + 32;
        a.rot = 60;
        a.gone = b.gone;
      };
      b.d = s;
      b.goesOff(s, 240);
      r.to({ oL: 1.2 + i * 0.1, oR: 1.2 + i * 0.1 });
      yield* flaps(r, w, r.m.x, Math.max(top * 0.86 - i * 7, 10), 260, { slow: 150 - i * 20, bob: 4 });
    }
    // One feather. That is not many.
    r.to({ gx: -7 * d, gy: 2 });
    yield* flaps(r, w, r.m.x, Math.max(top * 0.7, 10), 420, { slow: 90, bob: 3 });
    r.to({ gx: 7 * d });
    yield* flaps(r, w, r.m.x, Math.max(top * 0.66, 10), 320, { slow: 60, bob: 2 });
    const last = dove(r, clamp(r.m.x + d * (r.U * 0.4 + 40), -40, r.U + 40), r.fl + r.m.y + 130, { d: -d, fly: true, rises: true, k: 1.2 });
    r.to({ gy: -6, gx: 5 * d, oL: 1.7, oR: 1.7 });
    const comes = arc(r, last, r.m.x + 16, r.fl + r.m.y + 86, 0, 700, out);
    while (!comes.done) yield* flaps(r, w, r.m.x, Math.max(r.m.y - 5, 8), 140, { slow: 50, bob: 1 });
    w.gone = true;
    quill(r, r.m.x - 20, r.fl + r.m.y + 40);
    // It takes the whole of it, by its corner, and puts it back where it belongs.
    r.to({ ear: 1.35, ex: -6, ey: -14, b: 0, lx: 0, rx: 0, oL: 1.3, oR: 1.3 });
    const x0 = r.m.x,
      y0 = r.m.y,
      x1 = clamp(x0 - 110 * d, r.lo, r.hi);
    last.d = -d;
    yield r.fn("path", 1800, (p) => {
      r.m.x = mix(x0, x1, ease(p));
      r.m.y = Math.max(0, y0 * (1 - ease(p)) + Math.sin(p * 40) * 2 * (1 - p));
      r.g.b = Math.sin(p * 11) * 8;
      last.x = r.m.x + 20;
      last.y = r.fl + r.m.y + 84;
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -2 });
    r.to({ b: 0, ex: 0, ey: 0, ear: 0.8, gy: -5, oL: 1, oR: 1 });
    S.pat();
    last.move = null;
    last.goesOff(-d, 260);
    yield r.w8(700);
    r.to({ gy: 0, oL: 0.5, oR: 0.5 });
    yield r.w8(400);
    glad(r);
    yield r.w8(500);
  },
};
CLIPS.icarus = function* (r) {
  const d = yield* stage(r, 300),
    // Up to where the screen ends, and there is not always much of that.
    top = clamp(r.Hh - r.fl - 210, 60, 230),
    sun = put(r, clamp(r.m.x + 230 * d, 80, r.U - 80), r.fl + top + 76, [94, 94, 94, 94], drawSun, { k: 0.01, lx: -d, ly: 0.6, joy: true, pinned: true, back: true });
  slide(r, sun, "k", 1, 700, spring2);
  r.to({ gx: 6 * d, gy: -6, oL: 1.1, oR: 1.1 });
  yield r.w8(700);
  // It has brought a pot, and a pillow full of feathers.
  const pot = put(r, r.m.x + 54 * d, r.base, [20, 4, 20, 36], (g, a) => {
    solid(g, "M-15 -22Q-19 -8 -12 0H12Q19 -8 15 -22Z", "#c8734a", 3, 0.9);
    solid(g, "M-17 -25H17V-21H-17Z", "#d98a5c", 1, 0.8);
    g.oval(0, -23, 13, 2.6, "#e9c46a", "", 0, 1);
    warmAir(g, a, 0, -26, 14, 0.7);
  });
  grows(r, pot, 300);
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ b: 12 * s, gx: 5 * s, gy: 4, [s > 0 ? "ex" : "ax"]: 16 * s, [s > 0 ? "ey" : "ay"]: 26 });
    r.burst("feather", 2, () => ({ x: 60 + rnd(-40, 40), y: rnd(30, 80), vx: rnd(-60, 60), vy: rnd(-90, -20), g: 70, sway: 9, rot: rnd(0, 360), s: rnd(0.6, 1), life: 1.3 }));
    S.fold();
    yield r.w8(200);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
  }
  pot.leave(r);
  const w = enter(r, new Thing(r.m.x, r.fl, [110, 40, 110, 130], drawWings, { flap: 0, n: 9, melts: 0, off2: 0, back: true, leans: 1 }));
  w.move = (a) => {
    a.x = r.m.x;
    a.y = r.fl + r.m.y - r.y;
    a.rot = r.v.t;
  };
  w.exit = (a) => {
    // Whatever comes between, nobody keeps them.
    for (let i = 0; i < Math.min(4, a.n); i++) quill(r, a.x + rnd(-50, 50), a.y + rnd(30, 70));
    a.gone = true;
  };
  r.to({ b: 0, gx: 0, gy: 0, sy: 1.08, oL: 1.3, oR: 1.3 });
  poofAt(r, r.m.x, r.fl + 46, 4);
  yield slide(r, w, "flap", 1, 260);
  yield slide(r, w, "flap", 0.2, 200);
  r.to({ gx: -7 * d });
  yield r.w8(330);
  r.to({ gx: 7 * d });
  yield r.w8(330);
  // A few on the spot, to try it.
  r.to({ gx: 0, sy: 0.84 });
  yield r.w8(200);
  r.to({ sy: 1.06 });
  yield* flaps(r, w, r.m.x, 26, 700);
  r.to({ gx: 5 * d, gy: -4 });
  yield* ends(r, "icarus", d, w, sun, top);
  if (r.m.y) {
    yield r.tw("y", 0, 60 + r.m.y * 2, inn);
    r.kick({ sy: -3 });
  }
  r.to({ b: 0, lx: 0, rx: 0 });
  if (!w.gone) w.leave(r);
  if (!sun.gone) sun.leave(r);
  for (const a of r.actors) if (a.leaves) a.leave(r);
  rest(r);
};

// ---- up the hill with it ----

const HILL = [260, 92]; // how long it is, and how high
// Its foot is at 0, and it goes up to the right. From above, behind that, it falls off steeply.
function drawHill(g, a) {
  const [w, h] = HILL,
    t = a.age,
    ground = `M-6 0Q${w * 0.3} ${-h * 0.24} ${w * 0.55} ${-h * 0.62}Q${w * 0.74} ${-h * 0.96} ${w * 0.88} ${-h}Q${w * 0.98} ${-h - 2} ${w} ${-h * 0.9}Q${w + 10} ${-h * 0.4} ${w + 14} 0Z`;
  // Behind it, the trees that point upwards there.
  for (const [x, l, k] of [[0.36, 50, 1], [0.44, 38, 0.8], [0.985, 34, 0.75]]) {
    const u = w * x,
      y = -slope(u) + 7,
      e = Math.sin(t * 1.1 + x * 9) * 1.6;
    g.path(`M${f1(u)} ${f1(y)}V${f1(y - 8)}`, "", "#7a5a3c", 4 * k, 1);
    solid(g, `M${f1(u - 7 * k)} ${f1(y - 5)}C${f1(u - 10 * k)} ${f1(y - l * 0.5)} ${f1(u - 4 * k + e)} ${f1(y - l * 0.86)} ${f1(u + e)} ${f1(y - l)}C${f1(u + 4 * k + e)} ${f1(y - l * 0.86)} ${f1(u + 10 * k)} ${f1(y - l * 0.5)} ${f1(u + 7 * k)} ${f1(y - 5)}Q${f1(u)} ${f1(y - 1)} ${f1(u - 7 * k)} ${f1(y - 5)}Z`, "#5d8259", 3 * k, 0.95);
    g.path(`M${f1(u - 3 * k)} ${f1(y - 12)}Q${f1(u - 4 * k)} ${f1(y - l * 0.5)} ${f1(u - 1 + e * 0.6)} ${f1(y - l * 0.74)}M${f1(u + 2.6 * k)} ${f1(y - 11)}Q${f1(u + 4 * k)} ${f1(y - l * 0.4)} ${f1(u + 1.6 + e * 0.4)} ${f1(y - l * 0.62)}`, "", "#456846", 1.5, 0.7);
  }
  solid(g, ground, "#a3b673", 7, 1);
  g.save();
  g.clip(ground);
  // The sun is up there, and does not get everywhere.
  g.path(`M-6 6Q${w * 0.34} ${-h * 0.1} ${w * 0.62} ${-h * 0.42}Q${w * 0.8} ${-h * 0.68} ${w * 0.92} ${-h * 0.6}Q${w * 1.02} ${-h * 0.5} ${w + 20} ${-h * 0.62}V8H-6Z`, "#8fa663", "", 0, 0.85);
  g.path(`M${w * 0.4} 6Q${w * 0.6} ${-h * 0.06} ${w * 0.76} ${-h * 0.24}Q${w * 0.9} ${-h * 0.36} ${w + 20} ${-h * 0.24}V8Z`, "#7f9857", "", 0, 0.85);
  g.restore();
  // A track. It has been this way before.
  g.path(`M10 -3Q${w * 0.3} ${-h * 0.25} ${w * 0.55} ${-h * 0.62}Q${w * 0.72} ${-h * 0.93} ${w * 0.86} ${-h * 0.985}`, "", "#dccf9f", 4, 0.9);
  // Stones that nobody pushes.
  for (const [x, y, k] of [[0.5, 0.09, 1], [0.565, 0.05, 0.6], [0.86, 0.4, 0.8], [0.72, 0.16, 0.5]]) {
    g.save();
    g.move(w * x, -h * y);
    g.size(k, k);
    solid(g, "M-9 4C-11 -4 -5 -9 1 -9C8 -9 12 -2 10 4Q0 7 -9 4Z", "#b9b4aa", 2.6, 0.9);
    g.path("M-3 -4L1 -1", "", "#8b857a", 1.4, 0.8);
    g.restore();
  }
  for (const [x, y] of [[0.16, 0.1], [0.4, 0.39], [0.96, 0.94], [0.64, 0.42], [0.9, 0.2]]) hairs(g, w * x, -h * y, w * x + 12, -h * y - 4, 1, -7, 4, "#64803f", 1.8, 0.95);
  // Poppies.
  let red = "";
  for (const [x, y] of [[0.33, 0.14], [0.36, 0.2], [0.6, 0.27], [0.79, 0.52], [0.82, 0.46], [0.96, 0.32]]) red += `M${f1(w * x)} ${f1(-h * y)}h0.1`;
  g.path(red, "", "#e5564f", 4.4, 1);
  g.path(red, "", "#5b2430", 1.4, 1);
}
// How high the ground is there. x: from the foot, to the right.
function slope(x) {
  const [w, h] = HILL,
    p = clamp(x / w, 0, 1.06);
  if (p < 0.55) {
    const t = p / 0.55;
    return h * (0.48 * t * (1 - t) + 0.62 * t * t);
  }
  if (p < 0.88) {
    const t = (p - 0.55) / 0.33;
    return h * mix(0.62, 1, Math.sin(t * 1.57));
  }
  return p < 1 ? h : h * Math.max(0, 1 - (p - 1) / 0.06);
}
const STONE = 25;
function drawStone(g, a) {
  g.turn(a.roll, 0, 0);
  solid(g, "M-24 4C-26 -10 -16 -24 -2 -25C13 -26 25 -15 25 -1C25 14 13 25 -1 25C-14 25 -23 16 -24 4Z", "#aaa59e", 6, 1);
  g.path("M-14 -12L-6 -4L-10 6M8 -18L12 -8L4 -2M10 10L2 14", "", "#7d776e", 1.8, 0.8);
  if (a.face2) peep(g, [[-7, -2], [7, -2]], 2.4, 3.4, { lid: a.face2, joy: a.joy });
}
ENDS.sisyphus = {
  // One has to imagine it happy.
  *again(r, d, b, H) {
    for (let i = 0; i < 2; i++) {
      yield* rollsDown(r, d, b, H, i > 0);
      yield* pushesUp(r, d, b, H, 0.86, 1900 - i * 500);
      yield r.w8(350);
    }
    yield* rollsDown(r, d, b, H, true);
    // It looks at it. It looks at the hill. It looks at you.
    r.to({ gx: 6 * d, gy: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(600);
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 1.1 });
    yield r.w8(600);
    // Well. The weather is nice, and it has nothing else to do today.
    glad(r, { ear: 1 });
    yield r.w8(300);
    for (let i = 0; i < 2; i++) {
      r.fx("note", { x: 60 - 24 * d, y: 60, vx: -14 * d, vy: -24, sway: 5, s: 0.9, life: 1.2 });
      yield r.w8(260);
    }
    // Once more, with a song.
    const goes = pushesUp(r, d, b, H, 0.5, 1700, true);
    yield* goes;
    b.face2 = 1;
    b.joy = true;
    r.fx("heart", off(r, b, 0, 34, { vy: -24, sway: 5, s: 1, life: 1.4 }));
    yield r.w8(900);
  },
  // One can also hold a question against it.
  *wedge(r, d, b, H) {
    yield* pushesUp(r, d, b, H, 0.86, 900);
    r.squeeze = false;
    r.to({ oL: 1.2, oR: 1.2, gx: 5 * d, ear: 1.3, ey: -8 });
    yield r.w8(250);
    // It holds it with its back, and thinks.
    const q = query(r, ...tipOf(r), { k: 0.1, wob: 0 });
    slide(r, q, "k", 0.5, 220, spring2);
    yield r.w8(450);
    slide(r, q, "rot", 90 * d, 260);
    yield arc(r, q, b.x - 24 * d, b.y - 20, 10, 320);
    S.pat();
    q.move = null;
    r.to({ b: 0, ear: 0.8, ey: 0 });
    yield r.w8(200);
    // Carefully. Carefully.
    for (let i = 0; i < 3; i++) {
      r.to({ b: (6 - i * 3) * d });
      b.shake = 1.4;
      yield r.w8(230);
    }
    startled(r, { gx: 5 * d });
    yield r.w8(400);
    // It stays there. It has never stayed there.
    glad(r, { ex: 8, ey: -14, ax: -8, ay: -12 });
    for (let i = 0; i < 2; i++) {
      r.kick({ b: i ? 60 : -60 });
      const y0 = r.m.y;
      yield r.fn("path", 380, (p) => { r.m.y = y0 + 90 * p * (1 - p); }, lin);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    // On the other side, somebody has the same trouble.
    const top = H.x + HILL[0] * 0.9 * d,
      m = mouse(r, clamp(top + 150 * d, -40, r.U + 40), r.base, { d: -d, k: 1.1, flees: 260 }),
      c = put(r, m.x - 26 * d, r.base + 11, [16, 14, 16, 14], (g, a) => {
        g.turn(a.roll, 0, 0);
        knob(g, 0, 0, 11, 11, "#f5c542", 2.4, 0.9);
        for (const [x, y, s] of [[-4, -3, 2.4], [4, 2, 2], [-1, 6, 1.5]]) g.oval(x, y, s, s * 0.8, "#c9971e", "", 0, 1);
      }, { roll: 0 });
    c.move = (a) => {
      a.x = m.x - 26 * d;
      a.roll = -a.x * 5;
    };
    yield slide(r, m, "x", top + 40 * d, 1400, glide);
    r.to({ gx: 6 * d, gy: 5, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // It looks up, right through under it. That is a good piece of wood.
    c.move = null;
    m.sees = [q.x, q.y];
    yield arc(r, m, q.x + 34 * d, H.y + HILL[1] * 0.96, 30, 420);
    m.joy = true;
    yield r.w8(500);
    r.to({ oL: 1.7, oR: 1.7, gx: 6 * d, brow: -0.8 });
    yield arc(r, m, q.x + 14 * d, q.y - 4, 4, 240);
    S.pat();
    q.move = (a) => {
      a.x = m.x - 12 * d;
      a.y = m.y + 12;
      a.gone = m.gone;
    };
    m.d = d;
    slide(r, m, "x", top + 80 * d, 500).then(() => m.leave(r));
    slide(r, m, "y", r.base, 460, inn);
    yield r.w8(260);
    // Oh no.
    r.to({ sy: 0.86, oL: 1.7, oR: 1.7 });
    r.fx("bang", { x: 60, y: 6, vy: -14, s: 1.1, life: 0.5 });
    yield r.w8(260);
    yield* rollsDown(r, d, b, H, false);
    c.leave(r);
    r.to({ oL: 0.5, oR: 0.5, brow: 0, gx: 0 });
    yield r.w8(700);
    glad(r);
    yield r.w8(500);
  },
  // Seen from the side, it is only a hill.
  *flat(r, d, b, H) {
    yield* rollsDown(r, d, b, H, false);
    r.to(PONDERS);
    yield* strokes(r, 3);
    r.to({ ex: 0, ey: 0, ear: 1.3, gx: 6 * d, gy: 0, oL: 1.4, oR: 1.4 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.7 });
    yield r.w8(500);
    // It takes hold of the hill, at its very corner.
    yield go(r, H.x - 40 * d, { v: 90, rate: 11 });
    r.to({ [d > 0 ? "rx" : "lx"]: 14 * d, b: -10 * d, sy: 0.9, brow: 0.6, gx: 5 * d, gy: 4 });
    yield r.w8(200);
    for (let i = 0; i < 2; i++) {
      r.squeeze = true;
      H.shake = 2;
      r.to({ b: -24 * d });
      yield r.w8(260);
      r.to({ b: -10 * d });
      yield r.w8(150);
    }
    r.squeeze = false;
    // And shakes it out like a cloth.
    S.glide();
    r.to({ b: -26 * d, sy: 1.1, brow: 0 }, 1.6);
    slide(r, H, "ky", 1.24, 130, out);
    yield r.w8(140);
    slide(r, H, "ky", 0.02, 230, inn);
    r.burst("dust", 8, (i) => off(r, H, (20 + i * 32) * d, 6, { vx: (i - 3) * 20, vy: -30, s: 1.1, life: 0.7 }));
    yield r.w8(260);
    S.land(0.6);
    H.gone = true;
    r.to({ b: 0, lx: 0, rx: 0, sy: 1 });
    yield r.w8(300);
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    // Then it goes by itself. With one corner.
    r.to({ oL: 0.9, oR: 0.9, c: 0.5 });
    yield go(r, b.x - 52 * d, { v: 100, rate: 12 });
    r.to({ b: 6 * d, gx: 4 * d, gy: -4, oL: 0, oR: 0, c: 0.6 });
    const x0 = r.m.x,
      x1 = clamp(x0 + 200 * d, r.lo, r.hi - 0);
    r.dir = d;
    r.rate = 8;
    r.to({ ga: 0.8 });
    for (let i = 0; i < 3; i++) r.later(i * 500, () => r.fx("note", { x: 60 - 20 * d, y: 60, vx: -14 * d, vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield r.fn("path", Math.abs(x1 - x0) * 11 + 200, (p) => {
      r.m.x = mix(x0, x1, p);
      b.x = r.m.x + 54 * d;
      b.roll = b.x * 2.3;
    }, ease);
    r.to({ ga: 0, b: 0, gy: 0, oL: 1, oR: 1 });
    yield r.w8(300);
    // Here. This is where it always wanted to have it.
    b.shake = 1;
    S.pat();
    yield* nods(r, 1);
    r.jump(210);
    r.ground(null);
    const x2 = r.m.x;
    yield r.fn("path", 360, (p) => {
      r.m.x = mix(x2, b.x, p);
      r.m.y = mix(0, STONE * 2 - 3, p) + 80 * p * (1 - p);
    }, lin);
    r.kick({ sy: -3 });
    glad(r, { bl: 0.4, sy: 0.92 });
    b.face2 = 0.1;
    slide(r, b, "face2", 1, 300);
    yield r.w8(1100);
    r.jump(120);
    yield r.fn("path", 340, (p) => {
      r.m.x = clamp(mix(b.x, x2, p), r.lo, r.hi);
      r.m.y = Math.max(0, (STONE * 2 - 3) * (1 - p * p) + 60 * p * (1 - p));
    }, lin);
    r.m.y = 0;
    r.to({ bl: 0, sy: 1 });
  },
};
// Behind it, and up. to: how far, as a part of the hill.
function* pushesUp(r, d, b, H, to, ms, happy) {
  const at2 = () => (b.x - H.x) * d,
    from = at2(),
    end = HILL[0] * to,
    ground = (u) => H.y + (u > 0 ? slope(u) : 0);
  // First of all it has to get there.
  if (Math.abs(r.m.x - (b.x - 52 * d)) > 14) {
    const x0 = r.m.x,
      y0 = r.m.y,
      x1 = b.x - 52 * d;
    r.dir = Math.sign(x1 - x0) || d;
    r.rate = 12;
    r.to({ ga: 1, b: 5 * r.dir, gx: 5 * r.dir });
    yield r.fn("path", Math.abs(x1 - x0) * 7 + 80, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = Math.max(0, mix(y0, 0, Math.min(1, p * 3)), slope((r.m.x - H.x) * d));
    }, lin);
  }
  r.dir = d;
  r.rate = 7;
  r.to(happy ? { ga: 0.9, b: 12 * d, gx: 4 * d, gy: -3 } : { ga: 0.8, b: 20 * d, gx: 5 * d, gy: 0, brow: 0.7, oL: 0.8, oR: 0.8 });
  let last = 0;
  yield r.fn("path", ms, (p) => {
    // Every step a jerk.
    const e = p + Math.sin(p * 30) * 0.012,
      u = mix(from, end, clamp(e, 0, 1));
    b.x = H.x + u * d;
    b.y = ground(u) + STONE - 2;
    b.roll = b.x * 2.3;
    r.m.x = clamp(b.x - 50 * d, r.lo, r.hi);
    r.m.y = Math.max(0, ground(u - 46) - r.fl);
    if (!happy && Clock.now - last > 520) {
      last = Clock.now;
      sweat(r, -d);
      r.fx("dust", { x: 60 - 20 * d, y: 108, vx: -50 * d, vy: -20, s: 0.8, life: 0.5 });
    }
  }, lin);
  r.to({ ga: 0 });
}
// And down again. over: with Tab under it.
function* rollsDown(r, d, b, H, over) {
  const from = (b.x - H.x) * d,
    to = -118,
    far = from - to,
    x1 = r.m.x;
  r.to({ oL: 1.6, oR: 1.6, brow: -0.4, gx: 5 * d, b: -4 * d });
  if (from < 30) return;
  let hit = false;
  const y1 = r.m.y;
  yield r.fn("path", 900, (p) => {
    const u = from - far * p * p;
    b.x = clamp(H.x + u * d, 30, r.U - 30);
    b.y = H.y + (u > 0 ? slope(u) : 0) + STONE - 2;
    b.roll = b.x * 2.3;
    if (!over && !hit && p > 0.16) {
      // Up, and out of its way.
      hit = true;
      r.kick({ sy: 3 });
    }
    if (over && !hit && Math.abs(b.x - r.m.x) < 26) {
      hit = true;
      S.crush();
      r.squeeze = true;
      r.m.qv = 110;
      r.tw("qy", 0.16, 70);
      r.tw("qx", 1.5, 70);
      // Flat on the hill, and that is not level.
      const u = (r.m.x - H.x) * d;
      r.tw("slant", (-Math.atan2(slope(u + 46) - slope(u - 46), 92) * 180 * d) / Math.PI, 70);
      r.burst("dust", 5, (i) => ({ x: 10 + i * 24, y: 106, vx: (i - 2) * 50, vy: -26, s: 1, life: 0.6 }));
    }
    if (!over) {
      r.m.y = Math.max(0, y1 * (1 - p) + slope((r.m.x - H.x) * d) * p) + (p > 0.12 && p < 0.72 ? Math.sin(((p - 0.12) / 0.6) * Math.PI) * 74 : 0);
    }
  }, lin);
  S.land(0.7);
  b.shake = 2;
  r.burst("dust", 4, (i) => off(r, b, (i - 1.5) * 16, -STONE + 4, { vx: (i - 1.5) * 44, vy: -26, s: 1, life: 0.6 }));
  if (over) {
    yield r.w8(420);
    r.squeeze = false;
    r.tw("qx", 1, 360, spring2);
    r.tw("qy", 1, 360, spring2);
    r.tw("slant", 0, 300, out);
    r.to({ oL: 0.6, oR: 1.1, b: 0, brow: 0 });
    yield r.w8(300);
  } else r.to({ b: 0, brow: 0 });
  // Down to where it lies.
  const x0 = r.m.x,
    y0 = r.m.y,
    x2 = clamp(b.x + 62 * d, r.lo, r.hi);
  r.dir = Math.sign(x2 - x0) || -d;
  r.rate = 11;
  r.to({ ga: 1, gx: 5 * r.dir, oL: 1, oR: 1 });
  yield r.fn("path", clamp(Math.abs(x2 - x0) * 7, 200, 1600), (p) => {
    r.m.x = mix(x0, x2, p);
    r.m.y = Math.max(0, Math.min(mix(y0, 0, p * 0.6), slope((r.m.x - H.x) * d) + (1 - Math.min(1, p * 4)) * y0));
  }, lin);
  r.m.y = 0;
  r.to({ ga: 0 });
}
CLIPS.sisyphus = function* (r) {
  const d = yield* stage(r, 400),
    x = clamp(r.m.x + 96 * d, d > 0 ? 120 : HILL[0] + 30, d > 0 ? r.U - HILL[0] - 30 : r.U - 120),
    H = put(r, x, r.base, [280, 4, 280, 120], drawHill, { d, back: true });
  yield grows(r, H, 460);
  const b = put(r, x - 38 * d, r.base + STONE - 2, [30, 30, 30, 30], drawStone, { roll: 0, face2: 0, d: 1 });
  yield* dropsIn(r, b, r.base + STONE - 2, 420);
  S.land(0.6);
  r.kick({ sy: -3 });
  r.to({ gx: 6 * d, oL: 1.3, oR: 1.3 });
  yield r.w8(500);
  // Up with it. Whoever has told it to must have had a reason.
  r.to({ gx: 6 * d, gy: -6, oL: 0.9, oR: 0.9 });
  yield r.w8(500);
  yield* pushesUp(r, d, b, H, 0.8, 2300);
  // There it is! Nearly.
  r.to({ oL: 1.2, oR: 1.2, brow: 0, gy: -3 });
  yield r.w8(300);
  yield* ends(r, "sisyphus", d, b, H);
  if (r.m.y) {
    const y0 = r.m.y;
    yield r.fn("path", 160 + y0 * 3, (p) => { r.m.y = y0 * (1 - p * p); }, lin);
    r.m.y = 0;
    r.kick({ sy: -2 });
  }
  r.to({ b: 0, brow: 0, ga: 0 });
  if (!b.gone) b.leave(r);
  if (!H.gone) H.leave(r);
  rest(r);
};

// ---- somebody asks it something, for once ----

// The cat, when it takes itself seriously. It has a headdress, small wings that are only for show, and a block of stone.
function drawSphinx(g, a, r) {
  const f = 0.5 + 0.5 * Math.sin(a.age * 2) * (a.ruffled || 0);
  g.save();
  g.move(-8, -30);
  g.turn(-24 - 26 * f, 0, 0);
  for (let i = 0; i < 4; i++) {
    g.save();
    g.turn(i * 15 - 10, 0, 0);
    solid(g, `M0 -3Q-14 -7 ${f1(-27 + i * 3)} -2Q-14 4 0 3Z`, i % 2 ? "#f0d9a0" : "#d8b566", 1.2, 0.8);
    g.restore();
  }
  g.restore();
  drawCat(g, a, r);
  const [x, y] = headOf(a);
  g.save();
  g.move(x - 3 + (a.askew || 0) * 8, -y + 1 + (a.askew || 0) * 12);
  g.turn((a.askew || 0) * 30 + a.lean * 0.3, 0, 0);
  // Striped, gold and blue. It hangs down at the sides, as it has to.
  solid(g, "M-14 -2C-15 -15 15 -15 15 -2L19 21L11 23L11 3Q1 -4 -9 3L-10 23L-18 21Z", "#f0c04a", 2.4, 0.9);
  g.path("M-15 5L-9.6 6M-16.4 11L-10 12M-17.4 17L-10 18M16.4 5L11 6M17.6 11L11.4 12M18.6 17L11.4 18M-8 -10L-5 -2.6M1 -12V-3.6M9 -10L7 -2.6", "", "#3f74ad", 2, 0.95);
  knob(g, 1, -7, 2.6, 2.6, "#d8394f", 0.8, 0.7);
  g.restore();
}
// What it wants to know. k: how much of it has been shown: on four, on two, on three.
function drawRiddle(g, a) {
  solid(g, "M-52 -30Q-58 -30 -58 -24V14Q-58 20 -52 20H-8L0 32L6 20H52Q58 20 58 14V-24Q58 -30 52 -30Z", "#fbf3dd", 2, 0.9, 0.97);
  const it = (x, k, f) => {
    if (k <= 0.02) return;
    g.save();
    g.move(x, 10);
    g.size(ease(Math.min(1, k)), ease(Math.min(1, k)));
    f();
    g.restore();
  };
  const face = (x, y, s = 1) => {
    for (const u of [-2.6, 2.6]) g.oval(x + u * s, y, 1.1 * s, 1.8 * s, INK, "", 0, 1);
  };
  it(-37, a.shows2, () => {
    // Early in the morning.
    g.path("M-12 -13H6L13 -6V-1H-13V-12Z", WH, "#8296f2", 1.4, 1);
    g.path("M-10 -1V4M-4 -1V4M4 -1V4M10 -1V4", "", "#8296f2", 2.2, 1);
    face(5, -7);
  });
  it(0, a.shows2 - 1, () => {
    g.path("M-8 -25H4L9 -19V0H-9V-24Z", WH, "#8296f2", 1.4, 1);
    g.path("M-5 0V5M5 0V5", "", "#8296f2", 2.2, 1);
    face(0, -12);
  });
  it(36, a.shows2 - 2, () => {
    // And late in the evening.
    g.turn(9, 0, 0);
    g.path("M-9 -23H3L8 -17V0H-9V-22Z", "#eef0f8", "#8296f2", 1.4, 1);
    g.path("M-5 0V5M4 0V5", "", "#8296f2", 2.2, 1);
    g.path("M-9 -8Q0 -3 7 -8Q6 1 -1 2Q-8 1 -9 -8Z", "#d9dcea", "", 0, 1);
    face(-1, -13);
    g.restore();
    g.save();
    g.move(36, 10);
    g.path("M13 5V-12Q13 -16 17 -15", "", "#8f6440", 2, 1);
  });
}
ENDS.sphinx = {
  // It does not know how to say that. But it can show it.
  *shows(r, d, c, b, q) {
    r.to(PONDERS);
    yield* strokes(r, 3);
    r.to({ ex: 0, ey: 0, ear: 1.3, gx: 5 * d, gy: 0, oL: 1.4, oR: 1.4 });
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(500);
    // Small, on all its corners.
    r.m.qv = 110;
    r.tw("qx", 0.66, 260, ease);
    r.tw("qy", 0.5, 260, ease);
    r.to({ ear: 0.3, lx: -9, rx: 9 });
    c.sees = [r.m.x, r.fl + 20];
    for (const s of [d, -d]) yield go(r, r.m.x + 34 * s, { v: 44, rate: 13, lean: 2 });
    q.beats = 1;
    yield r.w8(200);
    // Large, on two of them.
    r.tw("qx", 1, 300, spring2);
    r.tw("qy", 1, 300, spring2);
    r.to({ sy: 1.14, ear: 1.2, lx: 0, rx: 0, brow: 0.2 });
    yield r.w8(300);
    for (const s of [d, -d]) yield go(r, r.m.x + 34 * s, { v: 80, rate: 10, lean: 3, sy: 1.12 });
    c.sees = null;
    yield r.w8(200);
    // And old. It has not far to go for that.
    r.setProp("cane");
    r.m.mx = d > 0 ? 0 : -88;
    r.m.my = r.m.ma = 0;
    r.to({ sy: 0.86, b: 13 * d, ear: 0.1, oL: 0.6, oR: 0.6, brow: -0.3 });
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 34 : -34 });
      S.pat();
      yield r.w8(230);
    }
    r.to({ pr: 0, sy: 1, b: 0, ear: 1, brow: 0, oL: 1.1, oR: 1.1, gx: 6 * d });
    yield r.w8(260);
    r.setProp("");
    // It has to think about that for a moment. Then it has to purr.
    slide(r, q, "k", 0.02, 220, inn).then(() => { q.gone = true; });
    c.lid = 0;
    yield r.w8(300);
    startles(c);
    c.joy = true;
    c.ruffled = 1;
    r.burst("heart", 3, (i) => off(r, c, -12 + i * 14, 84, { vy: -28, sway: 5, s: 0.9, life: 1.3 }));
    glad(r, { gx: 5 * d });
    yield r.w8(900);
    // It may pass. The block goes to one side.
    yield arc(r, c, b.x + 78 * d, r.base, 36, 420);
    c.d = -d;
    yield slide(r, b, "ky", 0.02, 380, inn);
    S.land(0.5);
    r.burst("dust", 5, (i) => off(r, b, (i - 2) * 18, 3, { vx: (i - 2) * 34, vy: -24, s: 1, life: 0.6 }));
    b.gone = true;
    r.to({ sy: 0.86, b: 12 * d, oL: 0, oR: 0, gy: 3 });
    yield r.w8(500);
    r.to({ sy: 1, b: 0, gy: 0 });
    yield go(r, clamp(b.x + 10 * d, r.lo, r.hi), { v: 74, rate: 10, oL: 0, oR: 0, c: -1 });
    yield r.w8(400);
  },
  // Why does it want to know that?
  *asks3(r, d, c, b, q) {
    const mine = [];
    r.to({ gx: 5 * d, oL: 1, oR: 1 });
    yield r.w8(400);
    for (let i = 0; i < 4; i++) {
      const p = yield* wonders(r, [b.x + (i * 22 - 34) * d, b.y + 40 + (i % 2) * 6], { k: 0.42, high: 60, ms: Math.max(260, 460 - i * 50), wait: Math.max(80, 230 - i * 40) });
      mine.push(p);
      yield r.w8(230 - i * 20);
      c.sees = [p.x, p.y];
      slide(r, c, "askew", (i + 1) * 0.24, 260, spring2);
      c.ruffled = 0.4 + i * 0.3;
      if (!i) slide(r, q, "k", 0.02, 220, inn).then(() => { q.gone = true; });
      r.fx("ask", off(r, c, 14 * -d, 76, { vy: -18, s: 0.8, life: 0.6, col: "#f0c04a" }));
      slide(r, c, "rot", i % 2 ? 7 : -7, 160);
      yield r.w8(230);
    }
    // It has never been asked anything. It has to sit down. It is sitting already.
    slide(r, c, "rot", 0, 160);
    c.lid = 0;
    yield r.w8(400);
    c.shake = 3;
    yield r.w8(400);
    c.over = null;
    S.glide();
    yield arc(r, c, b.x + 92 * d, r.base, 16, 460, inn);
    S.pat();
    r.burst("dust", 3, (i) => off(r, c, (i - 1) * 16, 3, { vx: (i - 1) * 40, vy: -20, s: 0.9, life: 0.5 }));
    r.to({ gx: 6 * d, gy: 1, oL: 1.3, oR: 1.3 });
    yield r.w8(500);
    dazed(r, c, d);
    yield r.w8(900);
    // The place is free now. It is a good place for asking.
    r.to({ gx: 5 * d, gy: -4 });
    yield r.w8(400);
    for (const p of mine) p.leave(r);
    yield go(r, b.x - 62 * d, { v: 80, rate: 10 });
    const x0 = r.m.x;
    r.jump(150);
    r.ground(null);
    yield r.fn("path", 420, (p) => {
      r.m.x = mix(x0, b.x, p);
      r.m.y = mix(0, 40, p) + 120 * p * (1 - p);
    }, lin);
    r.kick({ sy: -3 });
    S.land(0.4);
    glad(r, { sy: 0.94, ear: 1.2, bl: 0.4 });
    yield r.w8(1100);
    r.to({ oL: 0.7, oR: 0.7, c: 0.5, bl: 0 });
    const last = yield* wonders(r, [r.m.x, r.fl + 150], { k: 0.6, high: 10 });
    yield r.w8(900);
    last.leave(r);
    r.jump(100);
    yield r.fn("path", 360, (p) => {
      r.m.x = clamp(mix(b.x, b.x - 66 * d, p), r.lo, r.hi);
      r.m.y = Math.max(0, 40 * (1 - p * p) + 60 * p * (1 - p));
    }, lin);
    r.m.y = 0;
  },
  // There is an answer that always works.
  *wool(r, d, c, b, q) {
    r.to({ gx: 0, gy: 4, oL: 0.9, oR: 0.9, ex: -20, ey: 44, ear: 0.6 });
    yield r.w8(500);
    startled(r, { gx: 4 * d, ex: 0, ey: 0 });
    const w = put(r, r.m.x + 34 * d, r.fl + 40, [16, 16, 16, 16], (g, a) => {
      g.turn(a.roll, 0, 0);
      knob(g, 0, 0, 13, 13, "#e5405e", 2.6, 0.9);
      g.path("M-11 -5Q0 -13 10 -7M-12 2Q1 -8 12 -1M-9 9Q3 -2 11 5M-6 -11Q4 -1 2 12", "", "#ff9db2", 1.6, 0.85);
    }, { roll: 0, k: 0.1, low: 13, bounce: 0.45 });
    slide(r, w, "k", 1, 200, spring2);
    yield r.w8(300);
    c.sees = [w.x, w.y];
    slide(r, q, "k", 0.02, 220, inn).then(() => { q.gone = true; });
    c.lid = 1;
    // One can see that it is trying not to look.
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 20, b: 5 * d });
      yield slide(r, w, "y", r.fl + 62, 150, out);
      yield slide(r, w, "y", r.fl + 40, 150, inn);
      S.pat();
      c.sees = i % 2 ? [w.x, w.y] : [c.x, c.y + 300];
      slide(r, c, "askew", (i + 1) * 0.14, 200);
    }
    r.to({ b: 14 * d }, 1.6);
    const goes = arc(r, w, b.x + 150 * d, r.base + 13, 60, 720);
    slide(r, w, "roll", 720 * d, 1500, out);
    c.sees = null;
    c.sqV = 3;
    c.d = d;
    c.joy = true;
    S.glide();
    yield r.w8(160);
    slide(r, c, "askew", 1, 300);
    const hat2 = c;
    yield arc(r, c, b.x + 116 * d, r.base, 50, 560);
    yield goes;
    // So much for the dignity.
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? -1 : 1;
      c.paw = 1;
      slide(r, c, "paw", 0, 200);
      S.pat();
      slide(r, w, "roll", w.roll + 160 * s, 260);
      slide(r, w, "x", w.x + 24 * s, 260);
      yield slide(r, c, "x", c.x + 24 * s, 280);
    }
    r.burst("heart", 2, (i) => off(r, c, -8 + i * 16, 70, { vy: -26, sway: 5, s: 0.8, life: 1.2 }));
    glad(r, { gx: 6 * d, b: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(700);
    // It could go now. It would rather play.
    r.to({ sy: 0.8 });
    yield r.w8(150);
    r.hurry = true;
    yield* dash(r, w.x - 96 * d, 220);
    c.d = -d;
    slide(r, w, "roll", w.roll - 500 * d, 700);
    yield slide(r, w, "x", r.m.x + 46 * d, 600);
    r.to({ [d > 0 ? "rx" : "lx"]: 18 * d, b: -8 * d }, 1.6);
    S.pat();
    yield r.w8(100);
    slide(r, w, "roll", w.roll + 500 * d, 700);
    r.to({ rx: 0, lx: 0, b: 0 });
    yield slide(r, w, "x", c.x - 24 * d, 520);
    c.paw = 1;
    slide(r, c, "paw", 0, 200);
    S.pat();
    yield r.w8(600);
    // It takes the ball with it. It forgets the block.
    w.move = (a) => {
      a.x = c.x + 34 * c.d;
      a.y = r.base + 15;
      a.gone = c.gone;
      a.roll = a.x * 4;
    };
    c.d = d;
    c.leave(r);
    yield r.w8(700);
  },
};
CLIPS.sphinx = function* (r) {
  const d = yield* stage(r, 330),
    x = clamp(r.m.x + 168 * d, 70, r.U - 70),
    b = put(r, x, r.base, [50, 4, 50, 50], (g) => {
      solid(g, "M-48 0H48V-9H-48Z", "#d9bd84", 1.6, 0.9);
      solid(g, "M-42 -9H42L40 -34H-40Z", "#e6cd98", 4, 0.9);
      solid(g, "M-46 -34H46V-41H-46Z", "#d9bd84", 1.6, 0.9);
      // Birds, eyes, and water. Nobody can read it.
      g.path("M-30 -16Q-26 -24 -20 -18L-16 -20M-22 -14V-12M-8 -20Q0 -27 8 -20Q0 -14 -8 -20M18 -24L22 -20L26 -24L30 -20L34 -24M18 -16L22 -12L26 -16L30 -12L34 -16", "", "#a07c3e", 1.8, 0.85);
      g.oval(0, -20, 1.8, 1.8, "#a07c3e", "", 0, 1);
    }, { back: true });
  yield* dropsIn(r, b, r.base, 420);
  S.land(0.5);
  startled(r, { gx: 6 * d });
  const c = beast(r, d > 0 ? r.U + 60 : -60, r.base, [60, 10, 56, 112], drawSphinx, { d: -d, like: drawCat, joy: false, stride: 29, askew: 0, ruffled: 0 });
  yield slide(r, c, "x", x + 70 * d, clamp(Math.abs(c.x - x) * 2.6, 800, 2200), glide);
  yield arc(r, c, x, r.base + 41, 30, 420);
  S.pat();
  c.d = -d;
  c.sees = [r.m.x, r.fl + 40];
  yield r.w8(500);
  // Halt. Nobody gets past here without an answer.
  yield go(r, r.m.x + 34 * d, { v: 60, rate: 9 });
  c.paw = 1;
  yield r.w8(300);
  r.to({ gx: 6 * d, gy: -3, oL: 1.3, oR: 1.3 });
  const q = put(r, x - 6 * d, r.base + 168, [62, 36, 62, 36], drawRiddle, { k: 0.01, shows2: 0, d: 1, pinned: true });
  yield slide(r, q, "k", 1, 260, spring2);
  slide(r, c, "paw", 0, 300);
  for (let i = 1; i <= 3; i++) {
    S.pat();
    yield slide(r, q, "shows2", i, 260);
    r.to({ gx: (4 + i) * d, gy: -4 });
    yield r.w8(520);
  }
  // It narrows its eyes. It has eaten people for less than that. So it says.
  c.lid = 0.4;
  yield r.w8(500);
  yield* ends(r, "sphinx", d, c, b, q);
  if (!q.gone) q.leave(r);
  if (!c.gone && !c.leaving) c.leave(r);
  if (!b.gone) b.leave(r);
  rest(r);
};

// ---- the labyrinth ----

const GATES = [-112, 0, 112]; // where one gets in, and out, and in again
const HEDGE = "#7f9a62";
const ARCH = (x) => `M${x - 40} 0V-62C${x - 40} -96 ${x + 40} -96 ${x + 40} -62V0Z`;
// What is behind it: nothing that one could see. eyes: [door, how open].
function drawInside(g, a) {
  for (const x of GATES) g.path(ARCH(x), "#2b2740", "", 0, 1);
  for (const [i, k, wide] of a.eyes) if (k > 0.02) for (const u of [-9, 9]) g.oval(GATES[i] + u, -50, wide ? 4.4 : 3.4, (wide ? 6 : 4) * k, "#ffe08a", "", 0, 1);
}
// The wall, with holes in it. It is in front of whoever is in there.
function drawMaze(g, a) {
  const W = "#dccdb0",
    top = -112,
    sway = Math.sin(a.age * 1.3);
  g.save();
  g.clip("M-200 0.6V-160H200V0.6Z");
  const wall = `M-176 3V${top}H176V3Z${GATES.map((x) => `M${x - 40} 3V-62C${x - 40} -96 ${x + 40} -96 ${x + 40} -62V3Z`).join("")}`;
  solid(g, wall, W, 3, 0.95);
  g.save();
  g.clip(wall);
  // Large stones, no two rows of them alike.
  let s = "",
    dark = "",
    pale = "";
  for (let j = 0; j < 5; j++) {
    const y = -j * 19;
    s += `M-180 ${y}H180`;
    for (let i = 0; i < 12; i++) {
      const x = -190 + i * 34 + (j % 2) * 17 + HASH(i * 3 + j) * 6;
      s += `M${f1(x)} ${y}V${y - 19}`;
      if (HASH(i * 7 + j * 5) > 0.72) dark += `M${f1(x)} ${y}H${f1(x + 32)}V${y - 19}H${f1(x)}Z`;
      else if (HASH(i * 5 + j * 11) > 0.76) pale += `M${f1(x)} ${y}H${f1(x + 32)}V${y - 19}H${f1(x)}Z`;
    }
  }
  g.path(dark, "#cbb994", "", 0, 0.9);
  g.path(pale, "#ebdfc6", "", 0, 0.9);
  g.path(s, "", "#ad9b7b", 1.5, 0.7);
  // Somebody has painted waves above that. They knew the sea there.
  g.path(`M-180 ${top - 2}H180V-93H-180Z`, "#4f78c4", "", 0, 1);
  let w = "";
  for (let i = 0; i < 21; i++) w += `M${-178 + i * 17} -96Q${-174 + i * 17} -106 ${-167 + i * 17} -105Q${-161 + i * 17} -103 ${-164 + i * 17} -99.6Q${-168 + i * 17} -98 ${-168 + i * 17} -101.4`;
  g.path(w, "", "#fff3d6", 1.9, 1);
  g.path("M-180 -92.6H180M-180 -109.6H180", "", "#c2483b", 2.4, 1);
  g.restore();
  // The stones of the arches.
  for (const x of GATES) {
    const arch = `M${x - 43.4} 2V-62C${x - 43.4} -100 ${x + 43.4} -100 ${x + 43.4} -62V2`;
    g.path(arch, "", "#8f7e60", 8.6, 1);
    g.path(arch, "", "#efe3ca", 6, 1);
    let k = `M${x - 47} -20H${x - 40}M${x - 47} -41H${x - 40}M${x + 40} -20H${x + 47}M${x + 40} -41H${x + 47}`;
    for (let i = 0; i < 7; i++) {
      const q = Math.PI * (0.04 + i * 0.153),
        c = Math.cos(q),
        n = Math.sin(q);
      k += `M${f1(x - c * 39.6)} ${f1(-62 - n * 25)}L${f1(x - c * 47.4)} ${f1(-62 - n * 32)}`;
    }
    g.path(k, "", "#8f7e60", 1.4, 0.9);
  }
  // Columns that get thinner towards the bottom. Only they had those.
  for (const x of [-165, -56, 56, 165]) {
    solid(g, `M${x - 9.6} 3V-5H${x + 9.6}V3Z`, "#efe3ca", 1.4, 0.95);
    solid(g, `M${x - 5.6} -5L${x - 8.4} -74H${x + 8.4}L${x + 5.6} -5Z`, "#c9493d", 3, 0.95);
    g.path(`M${x - 3.4} -12L${x - 4.8} -70`, "", "#e88a78", 1.8, 0.7);
    solid(g, `M${x - 12.6} -91H${x + 12.6}V-84H${x - 12.6}Z`, "#efe3ca", 1.2, 0.95);
    solid(g, `M${x - 9.4} -84Q${x - 14} -79 ${x - 9.4} -74H${x + 9.4}Q${x + 14} -79 ${x + 9.4} -84Z`, "#373052", 2, 0.95);
    g.path(`M${x - 7.6} -81.4H${x - 1}`, "", "#7d74a8", 1.8, 0.9);
    g.path(`M${x - 8} -71.6H${x + 8}`, "", "#ffcf5a", 2.2, 1);
  }
  // Grown over at the top, and hanging down in places.
  for (const [x, l] of [[-139, 40], [-27, 26], [32, 34], [138, 30]]) {
    const e = x + sway * 2.4;
    g.path(`M${x} ${top + 6}Q${x + 3} ${top + 6 + l * 0.5} ${f1(e)} ${top + 6 + l}`, "", "#5f7c46", 2.2, 1);
    let v = "";
    for (let i = 1; i < 6; i++) {
      const y = top + 8 + (l * i) / 5.4,
        u = mix(x + 1, e, i / 5),
        q = i % 2 ? 1 : -1;
      v += `M${f1(u)} ${f1(y)}Q${f1(u + 4 * q)} ${f1(y - 4.6)} ${f1(u + 8 * q)} ${f1(y + 0.6)}Q${f1(u + 4 * q)} ${f1(y + 4)} ${f1(u)} ${f1(y)}Z`;
    }
    g.path(v, HEDGE, "#5f7c46", 1, 1);
  }
  let d = `M-182 ${top + 2}`;
  for (let i = 0; i < 18; i++) d += `Q${-172 + i * 20} ${f1(top - 16 - (i % 3) * 4 + Math.sin(a.age * 1.3 + i) * 0.8)} ${-162 + i * 20} ${top - 5}`;
  solid(g, `${d}V${top + 3}Q160 ${top + 8} 140 ${top + 2}Q110 ${top + 9} 80 ${top + 2}Q40 ${top + 8} 0 ${top + 2}Q-40 ${top + 9} -80 ${top + 2}Q-120 ${top + 8} -150 ${top + 2}Q-170 ${top + 7} -182 ${top + 2}Z`, HEDGE, 4, 0.95);
  let leaf = "",
    light = "";
  for (let i = 0; i < 34; i++) {
    const x = -174 + i * 10.4,
      y = top - 1 - HASH(i * 3) * 12 * (0.4 + Math.abs(Math.sin((i * 10.4 + 5) * 0.157)));
    if (i % 3) leaf += `M${f1(x - 3)} ${f1(y)}q3 -4 6 0`;
    else light += `M${f1(x - 3)} ${f1(y)}q3 -4 6 0`;
  }
  g.path(leaf, "", "#5f7c46", 1.8, 0.8);
  g.path(light, "", "#b4cb8c", 1.8, 0.9);
  for (const [x, y] of [[-160, -5], [-98, -12], [-20, -8], [47, -13], [120, -7]]) {
    for (const q of [0, 1, 2, 3, 4]) g.oval(x + Math.cos(q * 1.257) * 2.6, top + y + Math.sin(q * 1.257) * 2.6, 1.8, 1.8, "#ffb3c7", "", 0, 1);
    g.oval(x, top + y, 1.6, 1.6, "#ffe08a", "", 0, 1);
  }
  g.restore();
}
// It comes out of the dark, bit by bit. dim: how much of it has.
const drawMinotaur = (g, a) => veiled(g, a.dim, () => drawCow(g, a));
function emerges(r, c, x, s) {
  c.x = x;
  c.d = c.f = s;
  c.dim = 0;
  c.k = 1;
  slide(r, c, "dim", 1, 260);
}
ENDS.maze = {
  // In here, out there. That one is faster than one thinks.
  *doors(r, d, m, inn2, c) {
    const at = (i) => m.x + GATES[i],
      // Through that door, and out of that one.
      runs = function* (who, a, b2, v, gap = 0) {
        const s = Math.sign(at(b2) - at(a)) || 1;
        if (who === r) {
          r.hurry = true;
          yield go(r, at(b2) + gap, { v, rate: 26, lean: 12, oL: 1.5, oR: 1.5 });
          r.hurry = false;
        } else {
          who.d = s;
          yield slide(r, who, "x", at(b2) + gap, (Math.abs(at(b2) + gap - who.x) / v) * 1000, lin);
        }
      };
    startled(r, { sy: 0.9 });
    inn2.eyes = [];
    emerges(r, c, at(1) + 90 * d, -d);
    // After it!
    slide(r, c, "x", at(1), 420, lin);
    yield* runs(r, 1, d > 0 ? 0 : 2, 330);
    yield* runs(r, 0, d > 0 ? 2 : 0, 360);
    c.d = -d;
    yield slide(r, c, "x", at(d > 0 ? 0 : 2), 380, lin);
    // One looks out to the left, the other one to the right.
    r.to({ gx: -7 * d, gy: 0, b: -6 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(420);
    c.d = d;
    slide(r, c, "x", at(1) - 22 * d, 700, lin);
    r.to({ ga: 0.7, b: 3 * d, gx: 7 * d });
    r.dir = -d;
    r.rate = 9;
    // Backwards, both of them. There is a moment when one knows that somebody is there.
    yield r.tw("x", at(1) + 28 * d, 760, lin);
    c.d = -d;
    r.to({ ga: 0, b: 0 });
    yield r.w8(200);
    S.pat();
    r.kick({ b: 30 * d });
    c.shake = 2;
    r.to({ gx: 0, oL: 1.7, oR: 1.7 });
    c.lid = 1;
    yield r.w8(700);
    r.to({ gx: -8 * d });
    c.d = d;
    yield r.w8(500);
    startles(c);
    c.nod = -14;
    r.fx("bang", off(r, c, 20 * d, 80, { vy: -16, s: 1.2, life: 0.6 }));
    r.fx("bang", { x: 60, y: 6, vy: -16, s: 1.2, life: 0.6 });
    r.jump(260);
    yield r.w8(420);
    // And now everybody who has ever got lost in here.
    slide(r, c, "x", at(0) - 230, 900, lin);
    c.d = -1;
    c.nod = 0;
    r.hurry = true;
    const dodge = go(r, at(2), { v: 340, rate: 28, lean: 12, oL: 1.5, oR: 1.5 }),
      lot = [];
    for (let i = 0; i < 5; i++) {
      const q = i % 3 === 0 ? quietly(r, 0.9, at(0) - 200, 1, {}) : i % 3 === 1 ? mouse(r, at(2) + 200, r.base, { d: -1 }) : cat(r, at(0) - 220, r.base, { d: 1 });
      q.back = true;
      q.legs = 900;
      lot.push(q);
      const s = q.d;
      r.later(i * 240, () => slide(r, q, "x", s > 0 ? at(2) + 230 : at(0) - 230, 1100, lin).then(() => { q.gone = true; }));
    }
    r.actors = r.actors.filter((a) => a !== m && a !== inn2);
    r.actors.unshift(inn2);
    r.actors.push(m);
    yield dodge;
    yield* runs(r, 2, 0, 360);
    yield* runs(r, 0, 1, 330);
    r.hurry = false;
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, sy: 0.92 });
    yield r.w8(500);
    for (const q of lot) q.gone = true;
    // It has had enough of that. Here is the way out: it has a door, after all.
    c.gone = true;
    glad(r, { sy: 1 });
    yield r.w8(500);
  },
  // Whoever holds on to the thread gets out again. And so does everybody else.
  *thread(r, d, m, inn2, c) {
    const at = (i) => m.x + GATES[i],
      way = [[r.m.x, r.fl + 30]],
      line2 = put(r, m.x, r.base, [260, 10, 260, 90], (g, a) => {
        let p = "";
        way.concat([[r.m.x, r.fl + 26 + Math.sin(r.ph) * 2]]).forEach(([x, y], i) => { p += `${i ? "L" : "M"}${f1(x - a.x)} ${f1(-(y - a.y))}`; });
        g.path(p, "", "#9c2236", 3.4, 1);
        g.path(p, "", "#e5405e", 1.9, 1);
      }).goesBehind(r, m);
    inn2.eyes = [[1, 1, true]];
    yield r.w8(600);
    r.to({ gx: 0, oL: 1.4, oR: 1.4, sy: 0.92 });
    yield r.w8(400);
    inn2.eyes = [];
    emerges(r, c, at(1) + 27 * d, -d);
    // Round it, and round it again. It has a plan. It says so.
    for (const [i, x] of [at(d > 0 ? 0 : 2), at(d > 0 ? 2 : 0), at(1) - 50 * d, at(1) + 96 * d, at(d > 0 ? 0 : 2)].entries()) {
      r.hurry = true;
      yield go(r, x, { v: 330, rate: 26, lean: 12 });
      way.push([r.m.x, r.fl + 18 + (i * 13) % 46]);
      c.d = r.m.x > c.x ? 1 : -1;
      if (i > 1) {
        c.shake = 3;
        c.wound = (c.wound || 0) + 1;
      }
    }
    r.hurry = false;
    // One pull.
    r.to({ b: -14 * d, gx: 6 * d, brow: 0.5, sy: 0.92 });
    yield r.w8(250);
    S.crush();
    r.to({ b: -26 * d }, 1.6);
    line2.gone = true;
    const knot = put(r, c.x, r.base, [60, 6, 60, 80], (g) => {
      for (let i = 0; i < 6; i++) {
        const y = -14 - i * 8;
        g.path(`M-34 ${y + 6}Q0 ${y - 8 + (i % 2) * 14} 36 ${y}`, "", "#9c2236", 3.4, 1);
        g.path(`M-34 ${y + 6}Q0 ${y - 8 + (i % 2) * 14} 36 ${y}`, "", "#e5405e", 1.9, 1);
      }
      g.path("M0 -60Q-16 -74 -8 -60M0 -60Q16 -74 8 -60", "", "#e5405e", 2.4, 1);
    }, { move: (a) => { a.x = c.x; } }).goesBehind(r, m);
    c.shake = 4;
    c.sqV = -3;
    yield r.w8(500);
    c.d = d > 0 ? -1 : 1;
    c.lid = 0.6;
    c.nod = 12;
    r.to({ b: 0, brow: 0, gx: 5 * Math.sign(c.x - r.m.x), oL: 1.2, oR: 1.2 });
    yield r.w8(800);
    // It does not look dangerous. It looks as if nobody had ever come to see it.
    const q = yield* wonders(r, [c.x, r.base + 76], { k: 0.4, high: 14 });
    yield r.w8(600);
    r.fx("drop", off(r, c, 40 * c.d, 50, { vy: 4, g: 160, s: 0.8, life: 0.8 }));
    yield r.w8(500);
    q.leave(r);
    r.to({ brow: -0.6, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    knot.leave(r);
    c.nod = 0;
    S.fold();
    r.to({ brow: 0 });
    yield r.w8(300);
    // Then it takes it along, on the same thread.
    const s = d > 0 ? -1 : 1,
      lead = put(r, c.x, r.base + 50, [170, 60, 170, 60], (g, a) => {
        const x = r.m.x - a.x,
          y = -(r.fl + 34 - a.y),
          u = 34 * c.d;
        g.path(`M${f1(u)} 4Q${f1((x + u) / 2)} ${f1(Math.max(4, y) + 14)} ${f1(x)} ${f1(y)}`, "", "#9c2236", 3.2, 1);
        g.path(`M${f1(u)} 4Q${f1((x + u) / 2)} ${f1(Math.max(4, y) + 14)} ${f1(x)} ${f1(y)}`, "", "#e5405e", 1.8, 1);
      }, { move: (a) => { a.x = c.x; } });
    c.d = s;
    c.over = null;
    const x9 = clamp(m.x + s * 250, r.lo, r.hi);
    r.actors = r.actors.filter((a) => a !== c && a !== lead).concat(c, lead);
    slide(r, c, "x", x9 - s * 100, Math.abs(x9 - r.m.x) * 13 + 500, lin);
    c.back = false;
    yield go(r, x9, { v: 78, rate: 10 });
    r.to({ gx: -6 * s });
    yield r.w8(500);
    glad(r, { gx: -5 * s, bl: 0.5 });
    c.joy = true;
    r.fx("heart", off(r, c, 30 * s, 72, { vy: -26, sway: 5, s: 1, life: 1.4 }));
    yield r.w8(1100);
    lead.leave(r);
  },
  // Both of them have heard terrible things about the other one.
  *shy2(r, d, m, inn2, c) {
    const at = (i) => m.x + GATES[i],
      far = d > 0 ? 2 : 0;
    inn2.eyes = [[1, 1, true]];
    yield r.w8(500);
    startled(r, { sy: 0.86, gx: 0 });
    yield r.w8(300);
    r.hurry = true;
    yield go(r, at(d > 0 ? 0 : 2), { v: 330, rate: 26, lean: 12 });
    r.hurry = false;
    r.to({ sy: 0.72, ear: -0.4, gx: 6 * d, oL: 1.5, oR: 1.5 });
    inn2.eyes = [[far, 1, true]];
    yield* tremble(r, 5);
    // They tremble. Both of them.
    for (let i = 0; i < 6; i++) {
      inn2.shake = 2;
      yield r.w8(120);
    }
    inn2.eyes = [[far, 0.4, false]];
    yield r.w8(500);
    r.to({ sy: 0.86, oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    // One corner. One hoof.
    const q = yield* wonders(r, [at(1), r.base], { k: 0.5, high: 30 });
    r.to({ ear: 0.8 });
    yield r.w8(700);
    inn2.eyes = [[far, 1, false]];
    emerges(r, c, at(far) + 40 * d, -d);
    c.nod = 14;
    r.actors = r.actors.filter((a) => a !== c && a !== m).concat(c, m);
    inn2.eyes = [];
    yield slide(r, c, "x", at(far) - 14 * d, 1300, out);
    // It has brought something. It has been carrying that around for three thousand years.
    const f = put(r, c.x - 50 * d, r.base + 30, [12, 8, 12, 12], (g) => {
      g.path("M0 0Q2 -10 0 -18", "", LEAF2, 2, 1);
      for (let i = 0; i < 7; i++) {
        const t = i * 0.9;
        g.oval(Math.cos(t) * 5, -22 + Math.sin(t) * 5, 3.4, 3.4, WH, "#c9cde0", 0.7, 1);
      }
      g.oval(0, -22, 3, 3, "#f0c04a", "", 0, 1);
    }, { back: true, move: (a) => { a.x = c.x - 52 * d; a.y = r.base + 24 - c.nod * 0.4; } });
    r.to({ sy: 1, gx: 6 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(700);
    q.leave(r);
    yield go(r, at(1) - 18 * d, { v: 60, rate: 8 });
    yield slide(r, c, "x", at(1) + 80 * d, 800);
    f.move = null;
    r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: 26 });
    yield arc(r, f, r.m.x + 34 * d, r.fl + 34, 12, 360);
    f.move = (a) => {
      a.x = r.m.x + 34 * d;
      a.y = r.fl + 34;
    };
    c.nod = 0;
    c.joy = true;
    glad(r, { bl: 0.7, gx: 4 * d });
    r.burst("heart", 3, (i) => ({ x: 40 + i * 34, y: 6, vy: -26, sway: 5, s: 1, life: 1.4 }));
    yield r.w8(1300);
    f.move = null;
    f.leave(r);
    c.d = d;
    c.goesOff(d, 120);
    r.to({ gx: 6 * d, bl: 0.3 });
    yield r.w8(900);
  },
};
CLIPS.maze = function* (r) {
  const d = yield* stage(r, 440),
    x = clamp(r.m.x + 240 * d, 190, r.U - 190),
    inn2 = put(r, x, r.base, [180, 2, 180, 130], drawInside, { eyes: [], back: true, d: 1 }),
    c = beast(r, x, r.base, [66, 12, 72, 84], drawMinotaur, { k: 0.001, dim: 0, nod: 0, back: true, d: -d, legs: 900, sits: 99, flees: 200 }),
    m = put(r, x, r.base, [186, 2, 186, 140], drawMaze, { d: 1 });
  grows(r, inn2, 460);
  yield grows(r, m, 460);
  r.to({ gx: 6 * d, oL: 1.2, oR: 1.2 });
  yield r.w8(500);
  yield go(r, x + (d > 0 ? GATES[0] : GATES[2]) - 74 * d, { v: 80, rate: 10 });
  // It is dark in there. It is not afraid. It only looks like that.
  r.to({ b: 12 * d, gx: 7 * d, oL: 1.3, oR: 0.9 });
  yield r.w8(700);
  r.to({ b: 0 });
  yield go(r, x + (d > 0 ? GATES[0] : GATES[2]), { v: 52, rate: 7, lean: 3 });
  r.to({ gx: 0, gy: -4, oL: 1.1, oR: 1.1 });
  yield* looksAround(r, 320);
  yield go(r, x, { v: 52, rate: 7, lean: 3 });
  r.to({ gx: -5 * d });
  yield r.w8(400);
  // Behind it, two eyes open.
  inn2.eyes = [[d > 0 ? 2 : 0, 1, false]];
  yield r.w8(700);
  inn2.eyes = [];
  r.to({ gx: 7 * d, oL: 1.4, oR: 1.4 });
  yield r.w8(500);
  yield* ends(r, "maze", d, m, inn2, c);
  if (Math.abs(r.m.x - x) < 160 && !c.gone) yield r.w8(100);
  if (c.k < 0.1) c.gone = true;
  if (!c.gone && !c.leaving) c.leave(r);
  m.leave(r);
  inn2.leave(r);
  rest(r);
};
