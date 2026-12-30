// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The puppet: springs, gravity, timers, tweens, particles, and painting through the host canvas `g`.

// Every channel is a spring: [stiffness, damping]. Low damping wobbles, high damping is crisp.
const CO = [280, 12];
const SPR = {
  sy: [260, 17],
  b: [130, 10],
  t: [170, 15],
  h: [260, 24],
  ear: [330, 13],
  oL: [900, 52],
  oR: [900, 52],
  lid: [2600, 92],
  c: [700, 50],
  gx: [420, 36],
  gy: [420, 36],
  bl: [50, 14],
  grip: [500, 42],
  lx: CO,
  ly: CO,
  rx: CO,
  ry: CO,
  ax: CO,
  ay: CO,
  ex: CO,
  ey: CO,
  ga: [220, 28],
  bum: [300, 11],
  pr: [260, 15],
  water: [60, 14],
  orb: [200, 26],
  brow: [400, 38],
};
// sy: stretch, b: sheet bend, t: tilt, h: sink behind the panel, ear: folded corner (-1 limp, 0 folded, 1 raised),
// oL/oR: eye opening, lid: blink, c: closed-eye curve, gx/gy: gaze, bl: blush, grip: 1 when held from the top,
// lx ly / rx ry / ax ay / ex ey: pull on the bottom left, bottom right, top left and folded corners,
// ga: walking amount, bum: hip sway, pr: prop size, water: water level, orb: orbiting stars, brow: frown
const REST = {
  sy: 1,
  b: 0,
  t: 0,
  h: 0,
  ear: 0,
  oL: 1,
  oR: 1,
  lid: 1,
  c: 0.5,
  gx: 0,
  gy: 0,
  bl: 0,
  grip: 0,
  lx: 0,
  ly: 0,
  rx: 0,
  ry: 0,
  ax: 0,
  ay: 0,
  ex: 0,
  ey: 0,
  ga: 0,
  bum: 0,
  pr: 0,
  water: 0,
  orb: 0,
  brow: 0,
};
const FINE = new Set(["sy", "ear", "oL", "oR", "lid", "c", "bl", "grip", "ga", "pr", "water", "orb", "brow"]);
const G = 1400;
const pose = (o) => Object.assign({}, REST, o);

// ---- time: one clock driven by the host, no timers of its own ----
const Clock = {
  now: 0,
  q: [],
  after(ms, f) {
    const e = { at: this.now + ms, f };
    this.q.push(e);
    return e;
  },
  cancel(e) {
    const i = this.q.indexOf(e);
    if (i >= 0) this.q.splice(i, 1);
  },
  run() {
    for (let guard = 0; guard < 500; guard++) {
      let b = null;
      for (const e of this.q) if (e.at <= this.now && (!b || e.at < b.at)) b = e;
      if (!b) return;
      this.cancel(b);
      b.f();
    }
  },
  // Milliseconds until something is due, or -1 when there is nothing to wait for.
  next() {
    let m = -1;
    for (const e of this.q) {
      const d = Math.max(0, e.at - this.now);
      if (m < 0 || d < m) m = d;
    }
    return m;
  },
};

// ---- tasks: clips are generators that yield tasks or other generators ----
class Task {
  constructor() {
    this.done = false;
    this.cbs = [];
  }
  then(f) {
    if (this.done) f();
    else this.cbs.push(f);
    return this;
  }
  finish() {
    if (this.done) return;
    this.done = true;
    const c = this.cbs;
    this.cbs = [];
    for (const f of c) f();
  }
}
function spawn(gen) {
  const t = new Task();
  const step = () => {
    for (;;) {
      const n = gen.next();
      if (n.done) {
        t.finish();
        return;
      }
      let a = n.value;
      if (a && typeof a.next === "function") a = spawn(a);
      if (a instanceof Task && !a.done) {
        a.then(step);
        return;
      }
    }
  };
  step();
  return t;
}

// Sound requests go to the host, which decides whether they are played.
const S = {
  mine: false,
  last: {},
  ok(k, gap) {
    if (Clock.now - (this.last[k] === undefined ? -9999 : this.last[k]) < gap) return false;
    this.last[k] = Clock.now;
    return true;
  },
  send(n, v = 1) {
    host.sound(n, v * (this.mine ? 1 : 0.55));
  },
  pat() {
    if (this.ok("pat", 120)) this.send("pat");
  },
  land(v) {
    if (v > 0.45 && this.ok("pat", 120)) this.send("pat", v);
  },
  step(l) {
    if (this.ok("step", 160)) this.send(l ? "step1" : "step2");
  },
  fold() {
    if (this.ok("fold", 100)) this.send("fold");
  },
  crush() {
    if (this.ok("crush", 100)) this.send("crush");
  },
  glide() {
    if (this.ok("glide", 500)) this.send("glide");
  },
};

// Between two colours, #rrggbb.
function soaked(a, b, k) {
  const at = (c, i) => parseInt(c.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(mix(at(a, i), at(b, i), k)).toString(16).padStart(2, "0")).join("");
}

// How wide and how high it is when it is folded, compared with the plain sheet.
function foldedSize(F, p) {
  const n = (F.crumple ? crumpled(p) : folded(F, p)).map((q) => q.d.match(/-?[\d.]+/g) || []).reduce((a, b) => a.concat(b.map(Number)), []),
    x = n.filter((_, i) => i % 2 === 0),
    y = n.filter((_, i) => i % 2);
  return x.length ? [clamp((Math.max(...x) - Math.min(...x)) / 74, 0.3, 1.7), clamp((Math.max(...y) - Math.min(...y)) / 76, 0.3, 1.5)] : null;
}
// An eye. o: how far it is open, 1 is normal. glows: how much a cheek comes up from below, as with everybody who smiles. frown: how the upper lid
// lies: the inner end lower, or the outer one. Between open, half asleep, happy and furious there are no steps. An eye that is only a little less open is a
// smaller eye, and still round. The lid comes down over it when it gets tired: cut off at the top it looks annoyed.
function eyeShape(x, y, w, h, o, glows, frown) {
  const shut = 1 - clamp(o, 0, 1),
    H = h * (o > 1 ? o : mix(1, o, 0.72)),
    n = 9,
    up = [],
    low = [],
    lid = Math.pow(clamp((0.68 - o) / 0.68, 0, 1), 0.75) * (1 - 0.85 * glows) * (2 * H - 1.4) + Math.abs(frown) * 0.42 * H,
    cheek = glows * (2 * H - 3.4);
  w *= 1 + 0.22 * glows * shut;
  for (let i = 0; i <= n; i++) {
    const u = -Math.cos((i / n) * Math.PI),
      e = Math.sqrt(1 - u * u) * H,
      a = Math.max(-e, -H + lid + frown * u * 0.62 * H),
      b = Math.min(e, H - cheek * (1 - 0.42 * u * u)),
      m = (a + b) / 2,
      half = Math.max((b - a) / 2, i === 0 || i === n ? 0 : 0.5);
    up.push([x + u * w, y + m - half]);
    low.push([x + u * w, y + m + half]);
  }
  // From where to where there is room for the light in it, a little to the right of its middle.
  return ["M" + up.concat(low.slice().reverse()).map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z", up[6][1], low[6][1]];
}
// Eyes that have seen the world go round.
function spiral(x, y, R, wide, turn) {
  let d = "";
  for (let i = 0; i <= 18; i++) {
    const p = i / 18,
      q = turn + p * 13.2;
    d += `${i ? "L" : "M"}${f1(x + Math.cos(q) * R * p * wide)} ${f1(y + Math.sin(q) * R * p)}`;
  }
  return d;
}
const spring2 = (p) => 1 - Math.cos(p * Math.PI * 1.5) * Math.pow(1 - p, 2);

// ---- light ----
const GLASS = "M-5.5 -14C-5.5 -21 -15 -25 -15 -36.5C-15 -45.5 -8.5 -52 0 -52C8.5 -52 15 -45.5 15 -36.5C15 -25 5.5 -21 5.5 -14Z";
// A bulb of clear glass that stands on its thread. lit: how much light it gives, 1 is normal. hot: how much the wire glows,
// which lasts a little longer. The wire is at (0, -34).
function lightBulb(g, lit, hot, time, spread = 1) {
  const on = lit * (1 + 0.025 * Math.sin(time * 31) + 0.02 * Math.sin(time * 47)),
    warm = clamp(Math.max(hot, lit), 0, 1);
  if (on > 0.01) {
    g.glow("", 0, -34, 104 * spread * (0.8 + 0.2 * on), "#ffbe3d", 0.5 * on);
    // Shafts of light that get wider and weaker and end nowhere, long and short ones, and wander round it.
    for (const [n, long, a0, wide] of [[6, 100, 0, 0.115], [6, 66, 0.52, 0.085]]) {
      let star = "";
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * 6.283 + time * 0.13 + Math.sin(i * 5.1) * 0.16,
          w = wide * (1 + 0.22 * Math.sin(time * 1.9 + i * 2.4)),
          at = (q, k) => `${f1(Math.cos(q) * k)} ${f1(-34 + Math.sin(q) * k)}`;
        star += `M${at(a - 0.07, 12)}L${at(a - w, long)}L${at(a + w, long)}L${at(a + 0.07, 12)}Z`;
      }
      g.glow(star, 0, -34, long * spread, "#ffdf8a", 0.5 * on);
    }
    g.glow("", 0, -34, 46, "#fff0b8", 0.95 * on);
  }
  // The glass. Dark it is nearly nothing, lit it is full of light.
  g.path(GLASS, "#e9efff", "#8296f2", 2.4, on > 0.5 ? 1 : 0.92);
  if (on > 0.01) {
    g.path(GLASS, "#ffcf45", "", 0, Math.min(1, on));
    g.glow(GLASS, 0, -35, 20, "#fffdf0", Math.min(1, on * 1.15));
  }
  // Two supports and the coil between them.
  g.path("M-2.6 -14L-6 -33M2.6 -14L6 -33M0 -14V-26", "", on > 0.4 ? "#d99a2b" : "#9aa3c4", 1.2, 0.9);
  const wire = warm > 0.5 ? soaked("#ff9a3c", "#ffffff", (warm - 0.5) * 2) : soaked("#6b7390", "#ff9a3c", warm * 2);
  if (warm > 0.03) g.glow("", 0, -34, 12, "#ff8a2b", 0.8 * warm * (1 - Math.min(1, on) * 0.8));
  g.path("M-6 -33Q-5 -38 -3.6 -33.5Q-2.4 -38.5 -1.2 -33.5Q0 -38.5 1.2 -33.5Q2.4 -38.5 3.6 -33.5Q5 -38 6 -33", "", wire, 1.9, 1);
  // Light from outside on the glass.
  g.path("M-10.6 -36Q-10.6 -44 -4.6 -47.2", "", "#ffffff", 2.6, 0.95);
  g.oval(-9.6, -31, 1.3, 1.5, "#ffffff", "", 0, 0.9);
  // Thread, collar and contact.
  g.path("M-6 -14.5H6V-6.5Q6 -4.5 4 -4.5H-4Q-6 -4.5 -6 -6.5Z", "#b7bed8", "#6b7390", 1.6, 1);
  g.path("M-6.4 -11L6.4 -12.4M-6.4 -7.8L6.4 -9.2", "", "#6b7390", 1.5, 1);
  g.path("M-3.4 -13V-6", "", "#eef1fb", 1.6, 0.9);
  g.path("M-3.4 -4.2H3.4L1.8 -1.2H-1.8Z", "#2b2740", "", 0, 1);
  if (on > 0.05) g.glow("M-6 -14.5H6V-4.5H-6Z", 0, -17, 14, "#ffd873", 0.8 * Math.min(1, on));
}
// Where light comes from that falls on Tab, in the coordinates it is painted in: [x, y, how much], and
// if it is not a lamp also its color and how far it reaches.
function lightOn(r, W) {
  if (r.prop === "bulb" && r.m.lit > 0.01) {
    const [x, y] = W(52, 32),
      k = Math.max(0, r.v.pr);
    return [x, y + (hatRoom(r) - 34) * k, r.m.lit * Math.min(1, k)];
  }
  for (const a of r.actors) {
    const q = a.light && a.light(r),
      far = r.inward * ((a.leans || 0) - 1);
    if (q && q[2] > 0.01) return far ? [q[0] + far].concat(q.slice(1)) : q;
  }
  return null;
}
// How much room it needs from its feet to the top of the screen, with what it has on its head.
const HATUP = { wizard: 58, party: 52, galea: 51, witch: 43, bun: 41, toque: 41, santa: 38, tweed: 36 };
const headroom = (r) => 84 + (r.hat && r.hat.kind ? HATUP[r.hat.kind] || 32 : 6);
// What floats over the head has to clear what is worn on it.
function hatRoom(r) {
  return r.hat && r.hat.kind ? -30 * clamp(r.hat.at, 0, 1) - 6 * (1 - clamp(r.hat.at, 0, 1)) : -6;
}
function shineOn(g, d, light) {
  const k = Math.min(1.3, light[2]);
  g.glow(d, light[0], light[1], light[4] || 168, light[3] || "#ffc53d", 0.95 * k);
  if (!light[3]) g.glow(d, light[0], light[1], 92, "#fff3c4", 0.9 * k);
}

// ---- props and particles, painted in their own coordinates ----
const PROP = {
  mug: {
    at: "fix",
    o: [104, 110],
    p(g, m) {
      g.move(103 + m.mx, 98 + m.my);
      g.turn(m.ma, 0, 0);
      g.path("M9 -7Q20 -8 20 0Q20 8 8 6", "", "#f0809a", 4.4, 1);
      g.path("M-11 -12H11V5Q11 12 4 12H-4Q-11 12 -11 5Z", "#ff9fb2", "", 0, 1);
      g.path("M-7.5 -6V3Q-7.5 7.5 -4.5 8.5", "", "#ffd0da", 2, 1);
      // What is left in it.
      g.oval(0, -12, 11, 3, "#e0728c", "", 0, 1);
      if (m.ml > 0.04) {
        const k = 0.6 + 0.4 * m.ml;
        g.oval(0, -11 - m.ml, 9.4 * k, 2.2 * k, "#6b3a2a", "", 0, 1);
        g.oval(-3 * k, -11.5 - m.ml, 2.6 * k, 0.7 * k, "#a4694e", "", 0, 1);
      }
    },
  },
  book: {
    at: "fix",
    o: [60, 110],
    p(g) {
      g.path("M26 94Q44 88 60 96Q76 88 94 94V110Q76 104 60 111Q44 104 26 110Z", "#ffd84d", "", 0, 1);
      g.path("M60 96V111", "", "#c99a12", 2, 1);
    },
  },
  heart: {
    at: "head",
    o: [0, 0],
    p(g) {
      g.path("M0 -6C-25 -23 -17 -44 0 -32C17 -44 25 -23 0 -6Z", "#ff7d9a", "", 0, 1);
      g.path("M-11 -30Q-14 -26 -11 -22", "", "#ffc2cf", 2.6, 1);
    },
  },
  balloon: {
    at: "ear",
    o: [0, 0],
    p(g) {
      g.path("M0 0Q5 -16 0 -32", "", "#ffffff", 1.6, 1);
      g.path("M0 -32L-4 -27H4Z", "#ff6b7f", "", 0, 1);
      g.oval(0, -54, 19, 22, "#ff6b7f", "", 0, 1);
      g.oval(-7, -61, 4, 6, "#ffb3bd", "", 0, 1);
    },
  },
  brolly: {
    at: "ear",
    o: [0, 0],
    p(g) {
      g.path("M-24 16V-42", "", "#1d1926", 3, 1);
      g.path(
        "M-86 -20Q-80 -62 -24 -64Q32 -62 38 -20Q28 -28 17 -20Q7 -28 -4 -20Q-14 -28 -24 -20Q-34 -28 -45 -20Q-55 -28 -65 -20Q-76 -28 -86 -20Z",
        "#ffd84d",
        "",
        0,
        1,
      );
    },
  },
  bell: {
    at: "head",
    o: [0, 0],
    p(g) {
      // It lies on its head. There is no other way to hold it without hands.
      g.move(-6, 5);
      g.size(0.72, 0.72);
      drawBarbell(g, { bend: 2.5 });
    },
  },
  pencil: {
    at: "fix",
    o: [0, 0],
    p(g) {
      pencil(g);
    },
  },
  bulb: {
    at: "head",
    o: [0, 0],
    p(g, m) {
      lightBulb(g, m.lit, m.hot, Clock.now / 1000);
    },
  },
};
// a: opacity, q: age from 0 to 1
const BITS = {
  // Dust that only shows in the light.
  mote(g, p, a) {
    g.glow("", 0, 0, 5, "#ffe9a6", a);
    g.oval(0, 0, 1, 1, "#fffbe8", "", 0, a);
  },
  // Where somebody has trodden who has been in something. rot: which way that was.
  print(g, p, a) {
    const s = p.rot < 0 ? -1 : 1;
    g.path(`M${-9 * s} -0.4Q${-8 * s} -2.6 ${-1 * s} -2.4Q${8 * s} -2.6 ${9 * s} -0.6Q${8 * s} 0.6 0 0.5Q${-8 * s} 0.6 ${-9 * s} -0.4Z`, p.col || "#8fb4ff", "", 0, a * 0.55);
  },
  z(g, p, a) {
    g.path("M-5 -6H5L-5 6H5", "", "#1d1926", 5.4, a * 0.55);
    g.path("M-5 -6H5L-5 6H5", "", "#ffffff", 3, a);
  },
  // A broken one.
  zl(g, p, a) {
    g.path("M-5 -6H5L1 -1L-1 -2L-2 1", "", "#1d1926", 5.4, a * 0.55);
    g.path("M-5 -6H5L1 -1L-1 -2L-2 1", "", "#ffffff", 3, a);
  },
  zr(g, p, a) {
    g.path("M-1 2L1 0L-5 6H5", "", "#1d1926", 5.4, a * 0.55);
    g.path("M-1 2L1 0L-5 6H5", "", "#ffffff", 3, a);
  },
  heart(g, p, a, q) {
    const k = q < 0.14 ? ease(q / 0.14) * 1.12 : q > 0.8 ? (1 - q) * 5 : 1;
    g.size(k, k);
    g.path("M0 7C-13 -2 -8 -12 0 -5C8 -12 13 -2 0 7Z", "#ff7d9a", "", 0, 1);
  },
  note(g, p, a) {
    g.oval(-2, 5, 4, 3, "#ffd84d", "", 0, a);
    g.path("M1.5 5V-8L8 -5", "", "#ffd84d", 2.4, a);
  },
  dust(g, p, a, q) {
    const k = (q < 0.2 ? 0.5 + q * 2.5 : 1) * (1 - q * q);
    g.size(k, k);
    g.path("M-11 0Q-13 -7 -6 -8Q-2 -14 4 -9Q12 -9 11 0Z", p.col || "#8193f3", "", 0, 1);
  },
  puff(g, p, a, q) {
    const k = q < 0.2 ? q * 5 : 1 - (q - 0.2) * 1.1;
    g.size(k, k);
    g.path("M-12 5Q-18 -3 -9 -6Q-5 -14 3 -9Q13 -11 13 -1Q16 6 7 6H-7Q-11 7 -12 5Z", "#ffffff", "#8296f2", 1.2, 1);
  },
  steam(g, p, a) {
    g.path("M0 8Q-4 4 0 0Q4 -4 0 -8", "", "#a9b8ff", 2.4, a * 0.85);
  },
  bubble(g, p, a, q) {
    const k = Math.min(1, 0.35 + q * 2);
    g.size(k, k);
    g.oval(0, 0, 10, 10, "", "#a9b8ff", 1.8, 1);
    g.path("M-6 -2Q-5 -6 -1 -6.5", "", "#ffffff", 2, 1);
  },
  rain(g, p, a) {
    g.path("M0 -6V5", "", "#7fc8f5", 2.2, a);
  },
  flake(g, p, a) {
    g.oval(0, 0, 2.8, 2.8, "#ffffff", "#a9b8ff", 0.8, a);
  },
  gust(g, p, a) {
    g.path("M-20 0Q-4 -4 20 0", "", "#c6d0ff", 2.4, a * 0.85);
  },
  bit(g, p, a) {
    g.path("M-3 -2L3 -3L2 3Z", p.col, "", 0, a);
  },
  dash(g, p, a) {
    g.path("M-8 0H8", "", "#a9b8ff", 2.6, a * 0.8);
  },
  // Round while it is slow, and long when it is fast, with the thin end behind it.
  drop(g, p, a) {
    const l = clamp(Math.hypot(p.vx, p.vy) / 300, 0, 1),
      col = p.col || "#7fcdf6",
      t = f1(-3.4 - 4.6 * l),
      m = f1(-1.6 - l);
    g.turn((Math.atan2(p.vy, p.vx) * 180) / Math.PI - 90, 0, 0);
    g.path(`M0 ${t}Q1.5 ${m} 2.9 0Q3.6 3.2 0 3.6Q-3.6 3.2 -2.9 0Q-1.5 ${m} 0 ${t}Z`, col, p.col ? blend(p.col, "#2a1a14", 0.35) : "#3f9fdd", 1, a);
    g.oval(-1, 1.2, 0.8, 1, WH, "", 0, a * 0.85);
  },
  // Salt, and whatever else is as fine as that.
  grain(g, p, a) {
    g.oval(0, 0, 1.3, 1.3, p.col || WH, "#a9b0cc", 0.6, a);
  },
  // Where one has landed.
  plip(g, p, a, q) {
    const col = p.col || "#7fcdf6",
      w = 2.5 + 7 * out(q);
    g.oval(0, 0, w, w * 0.24, q < 0.35 ? col : "", p.col ? blend(p.col, "#2a1a14", 0.2) : "#5fb8ec", 1.1, a * 0.9);
    for (const s of [-1, 0.3, 1]) g.oval(s * (2 + 7 * q), -13 * q * (1 - q) * (1.5 - Math.abs(s) * 0.4), 1.1 * (1 - q * 0.6), 1.1 * (1 - q * 0.6), col, "", 0, a);
  },
  fish(g, p, a) {
    const d = p.vx < 0 ? -1 : 1;
    g.size(d, 1);
    g.path("M-9 0Q-1 -9 11 0Q-1 8 -9 0ZM-7 0L-16 -6L-14 0L-16 6Z", "#ffa45c", "", 0, a);
    g.path("M-1 -5L-6 -12L4 -5Z", "#e8843a", "", 0, a);
    g.oval(6, -1, 1.5, 1.5, "#1d1926", "", 0, a);
  },
  fin(g, p, a) {
    const d = p.vx < 0 ? -1 : 1;
    g.size(d, 1);
    g.path("M-12 12Q-4 -2 -8 -14Q10 -8 12 12Z", "#6c7a92", "", 0, 1);
  },
  // HA. That one word everybody knows.
  laugh(g, p, a, q) {
    const k = q < 0.16 ? 0.4 + 4.5 * q : 1 + 0.12 * Math.cos((q - 0.16) * 22) * (1 - q);
    g.size(k, k);
    for (const [c, w, o] of [["#1d1926", 5.2, a * 0.5], ["#ffd84d", 2.8, a]]) g.path("M-12 -6V6M-12 0H-5M-5 -6V6M1 6L5.5 -6L10 6M2.6 2H8.4", "", c, w, o);
  },
  boom(g, p, a) {
    g.path("M0 -34L8 -14L28 -24L18 -5L38 2L17 9L25 28L6 16L-3 36L-10 16L-30 25L-19 7L-38 0L-18 -7L-27 -27L-8 -15Z", "#ffb300", "", 0, a);
    g.path("M0 -18L5 -7L16 -12L10 -1L20 3L8 7L10 17L1 9L-6 18L-7 7L-19 8L-10 0L-17 -11L-5 -7Z", "#fff2b0", "", 0, a);
  },
  twinkle(g, p, a, q) {
    const k = Math.sin(q * Math.PI);
    g.size(k, k);
    g.path("M0 -11L2 -2L11 0L2 2L0 11L-2 2L-11 0L-2 -2Z", "#ffffff", "#ffc21a", 1.2, 1);
  },
  bang(g, p, a) {
    g.path("M0 -8V1M0 7V7.1", "", "#ffb300", 4, a);
  },
};

// What it has on: its name, and how much of that can be seen. While it is folded there is nothing to hang clothes on. See
// wardrobe.js.
const dressed = { name: "season", next: "", k: 1 };
// What the user has drawn on it, and the place where that is done. See easel.js.
const art = { lines: "", tint: 0, paper: "", shown: true };
// What that looks like from afar, see lookAtPaint(). at: the points of the plain outline. want, now: for each of them [red, green, blue, how much]. most: what covers more than half
// of the outline. all: what covers more than half of the sheet.
const coat = { of: null, at: null, hem: null, want: [], now: [], most: "", all: "", time: 0, busy: false, over: false };
const easel = { on: false, k: 0, list: [], past: [], line: null, hot: null, bump: null, tool: "pen", color: 0, thick: 1, touched: 0, was: "", proud: false };

// What one is to see of its thoughts.
const ALOUD = new Set(["ask", "bang", "note", "heart", "z", "laugh"]);
// Its head is up there, and so is the top of the screen.
function meetsTop(r) {
  const q = r.lid;
  // What goes up comes down, only a little sooner, unless it is just turning over.
  if (r.air && r.vy < 0 && !r.tws.has("spin") && !r.m.spin) r.vy *= -0.3;
  if (q.v < 70 || Clock.now - r.banged < 800) return;
  r.banged = Clock.now;
  S.land(clamp(q.v / 700, 0.2, 0.7));
  r.kick({ sy: -clamp(q.v / 130, 1, 4), ear: -7 });
  if (r.hat.kind) r.hat.y = Math.max(r.hat.y, 5);
  for (const s of [-1, 1]) r.fx("crack", { x: 60 + 26 * s, y: 118 - r.Hh - r.oy(), vx: 34 * s, vy: 26, s: 0.9, life: 0.5 });
}

class Rig {
  constructor() {
    this.v = pose({});
    this.g = pose({});
    this.w = {};
    for (const k in REST) this.w[k] = 0;
    this.m = { wallX: 0, x: 100, y: 0, spin: 0, turn: 0, fold: 0, qx: 1, qy: 1, slant: 0, mx: 0, my: 0, ma: 0, ml: 1, wet: 0, soot: 0, qv: 74, shade: 0, low: 0, shine: 2, swell: 1, deep: 0, roll: 1, pa: 0, pb: 0, pc: 0, pd: 0, sick: 0, crease: 0, lit: 0, hot: 0, hem: 0, weep: 0, dizzy: 0, loves: 0, specs: 0, beard: 1, aim: 0, side: 1, flag: 0, big: 0 };
    // qx, qy: squashed along the screen. slant: and that is not level. mx, my, ma, ml: where the mug is, how it is tilted, how much is in it.
    // wet: how much coffee the folded corner has soaked up. soot: how black it is. qv: the height from which it is squashed.
    // shade: the sunglasses, from behind the corner, 0, to the face, 1. low: how far they have slid down. shine: see shades().
    // pa to pd: pose of a folded animal, see origami.js. sick: how green it is. crease: how crumpled it got up.
    // roll: 1 the right way up, -1 upside down, for the plane.
    // swell: how high the waves are. deep: how far the boat has sunk.
    this.flung = []; // things it has let go of, see flair.js
    this.ghosts = []; // who has just gone
    this.actors = []; // who else is there, see stage.js
    this.scarf = null; // what it has knitted, see tales.js
    this.pancake = null; // what has landed in its face, see kitchen.js
    this.screen = false; // something to read in its glasses
    this.wrap = null; // a string of lights around it
    this.cords = null; // wool, or the cords of two telephones, around it
    this.ink = null; // what it has drawn on its face, see alone.js
    this.hat = { x: 0, y: 0, at: 0, up: 0, back: 0, fall: 0 }; // how far the hat lags behind, see days.js
    this.hurry = false; // while it runs after the ball, see hurried()
    this.capOn = false; // goes to bed with a nightcap
    this.tryOn = ""; // a hat that it only wears in front of the mirror
    this.float = 0;
    this.burnt = false; // red from the sun instead of green
    this.blankFace = false; // pretends to be an empty sheet
    this.umbrella = false; // whether an umbrella is above it
    this.propAt = null;
    this.away = null; // what it has just put away
    this.y = 0;
    this.vy = 0;
    this.air = false;
    this.long = 0; // how much longer the air makes it, and how far its lower edge gives way in it
    this.arch = 0;
    this.soft = 1;
    this.squeeze = false;
    this.fl = 0;
    this.reeling = false; // it has been shaken, and has not come to rest yet
    this.looks = null; // where it looks up there, if that is not where it is going
    this.hand = null; // where it is being carried: x, y, and the part of the way that is still missing
    this.fresh = false; // it has just been started, and nobody has seen it yet, see arrive.js
    this.flight = null; // while it flies, thrown by the hand
    this.skids = null; // while it rolls on after that, or does not look where it is going: where it was. by: whose fault that is
    this.proud = -1e9; // when it last did something daring
    this.trim = 0; // how far it leans by itself on the water
    this.afloat = false; // the waves carry it
    this.probe = false; // only finding out how wide it is, without anything that floats around it
    this.glass = false; // it is painted once more, in a mirror
    this.nerves = 0; // until then it is shaken, after a fright
    this.toy = null; // the game, while it is played
    this.until = 0; // how long an activity goes on
    this.brew = "#a9714b"; // what has made the folded corner wet
    this.keepShades = false; // the next interruption leaves the sunglasses where they are
    this.oops = null; // how it looks after it has lost something. See clumsy().
    this.sway = 0; // speed at which it is carried, smoothed, in units per second
    this.base = 0; // height of the panel above the edge of the usable area, and where it is going
    this.lift = 0;
    this.win = null;
    this.tgt = null;
    this.behind = null;
    this.ph = 0;
    this.rate = 9;
    this.dir = 1;
    this.face = 1;
    this.time = 0;
    this.form = "";
    this.prop = "";
    this.fxs = [];
    this.beads = [];
    this.tws = new Map();
    this.leaver = null; // who is just being told to go
    this.tm = [];
    this.tok = 0;
    this.raf = 0;
    this.sink = null; // how high the water is that it dives into
    this.wallAt = 0; // at which edge of the screen it is climbing: 1 the right one, -1 the left one. m.wallX: where it stood then
    this.clings = 0; // how close it is to that edge, 1 is right at it
    this.wallWas = 1;
    this.goes = 0;
    this.q = pose({}); // where the springs are really heading: what the scene wants, and what Tab feels. See soul.js
    this.step = { lift: 9, roll: 13, bob: 0.07, hop: 0, rate: 1, limp: 0, heavy: 0, swing: 11 }; // how it walks just now, see gaits.js
    this.gait = null; // and how it is going to
    this.soles = null; // what it has stepped in
    this.flank = null; // how far the sheet reaches from its middle, to the left and to the right
    this.behindBy = 0; // and at which side of a window it looks out from behind it, in the same way
    this.side = 0; // which side of a window it is climbing: 1 the left one, -1 the right one
    this.beside = [false, false]; // whether another screen goes on there
    this.shown = 0; // where it was painted last
    this.inward = 0; // how far that is from where it stands, see show()
    this.beyond = false; // somebody takes it with them, out through the side of the screen
    this.press = 1; // how flat it is because it is under the top of the screen, and how flat it has to be
    this.presses = 1;
    this.lid = { t: 0, room: null, v: 0, low: 110, down: 0 }; // when that was measured, how much room there was, how fast that became less, from where it is squashed, and how much lower it is
    this.noTop = false; // on the stage in the menu nothing is above it
    this.banged = -1e9; // when its head has met that top
    this.alone = false; // painted without anybody around it
    this.hem = null; // where it is not to be seen while others are, see hems()
    this.U = 600;
    this.Hh = 400;
  }
  // Size of the usable screen area, in paper units.
  size(u, h) {
    this.U = u;
    this.Hh = h;
    forgetsRims();
    if (this.win) this.fl = this.win.top();
    this.m.x = clamp(this.m.x, this.lo, Math.max(this.lo, this.hi));
    this.run();
  }
  // The floor is the panel, or the title bar of the window it stands on.
  get H() {
    return this.Hh - this.fl;
  }
  get lo() {
    if (!this.win) return 46;
    // On a part that is too narrow to walk on it stands in the middle.
    const k = Math.min(40, this.win.w() / 2);
    return clamp(this.win.l() + k, 46, this.U - 46);
  }
  get hi() {
    if (!this.win) return this.U - 46;
    const k = Math.min(40, this.win.w() / 2);
    return clamp(this.win.l() + this.win.w() - k, 46, this.U - 46);
  }
  // A floating panel rises when no window touches it, and Tab stands on it.
  raise(u, now) {
    this.lift = u;
    if (now) this.base = u;
    if (now && !this.win) this.fl = u;
    if (this.base !== u) this.run();
  }
  oy() {
    return this.y - this.m.y - this.fl;
  }
  ground(w) {
    if (w) w.take(this.m.x);
    const f = w ? w.top() : this.base;
    this.m.y += this.fl - f;
    this.fl = f;
    this.win = w;
    this.behind = null;
  }
  to(goals, soft = 1) {
    Object.assign(this.g, goals);
    this.soft = soft;
    this.run();
  }
  kick(o) {
    for (const k in o) this.w[k] += o[k];
    this.run();
  }
  jump(v) {
    this.vy = -v;
    this.air = true;
    this.w.ear -= 3;
    this.run();
  }
  // No two of them are the same. Whoever is tired or sad takes longer for it, and now and then there are two.
  blink(again) {
    const slow = lidTime();
    this.to({ lid: 0 }, this.soft);
    this.later(rnd(80, 115) * slow, () => {
      this.to({ lid: 1 }, this.soft);
      if (!again && Math.random() < 0.1) this.later(130, () => this.blink(true));
    });
  }
  later(ms, f) {
    this.tm.push(Clock.after(ms, f));
  }
  // Tasks made by a clip that was interrupted never finish, so an old clip can not touch the new one.
  w8(ms) {
    const k = this.tok,
      t = new Task();
    Clock.after(ms, () => {
      if (k === this.tok) t.finish();
    });
    return t;
  }
  fn(key, ms, f, e = lin) {
    const t = new Task();
    this.tws.set(key, { f, ms, e, p: 0, t, of: this.leaver, tok: this.tok });
    this.run();
    return t;
  }
  tw(key, to, ms, e = ease) {
    const a = this.m[key];
    return this.fn(
      key,
      ms,
      (p) => {
        this.m[key] = mix(a, to, p);
      },
      e,
    );
  }
  fx(type, o = {}) {
    if (this.fxs.length > 70) return;
    const p = { type, x: 60, y: 40, vx: 0, vy: -20, g: 0, s: 1, grow: 0, rot: 0, vr: 0, sway: 0, drag: 0, life: 1.2, age: 0 };
    Object.assign(p, o);
    // Particles live in the scene, not on the pet, so they stay put when it moves away. of: who they come from, if not from Tab.
    p.x += this.m.x - 60 + this.inward * (p.of ? p.of.leans || 0 : 1);
    p.y = p.floor ? 110 - this.fl : p.y + this.oy();
    // What it thinks does not disappear at the top of the screen. It thinks it a little to the side.
    if (ALOUD.has(type) && !this.noTop && 110 - p.y > this.Hh - 24) {
      const s = this.m.x > this.U / 2 ? -1 : 1;
      p.x += (p.of ? 40 : 54) * s;
      p.y = 136 - this.Hh;
      p.vx += 8 * s;
      p.vy *= 0.2;
    }
    p.of = null;
    // Dust comes from the ground, however high up the thing is held by which it was counted.
    if (type === "dust" && p.y < 106 - this.fl && p.y > 60 - this.fl) p.y = 107 - this.fl;
    this.fxs.push(p);
    this.run();
  }
  // Every z that still hangs in the air breaks in two.
  shatter() {
    const z = this.fxs.filter((p) => p.type === "z");
    this.fxs = this.fxs.filter((p) => p.type !== "z");
    for (const p of z)
      for (const s of [-1, 1])
        this.fxs.push(Object.assign({}, p, { type: s < 0 ? "zl" : "zr", age: 0, life: 0.55, grow: 0, sway: 0, vx: s * rnd(50, 120), vy: rnd(-110, -40), g: 620, vr: s * rnd(200, 520) }));
    this.run();
  }
  // The floor, or what is below that: a pot, or water. into: [middle, half its width, height].
  lands(p, dt) {
    const w = p.into,
      pot = w && Math.abs(p.x - w[0]) < w[1],
      floor = pot ? w[2] : this.win && (p.x < this.win.l() || p.x > this.win.l() + this.win.w()) ? this.base : this.fl,
      y = 110 - floor;
    if (p.y < y || p.y - p.vy * dt * 1.5 > y) return;
    Object.assign(p, { type: "plip", y, vx: 0, vy: 0, g: 0, rot: 0, vr: 0, sway: 0, grow: 0, age: 0, life: 0.34 });
  }
  // A bead clings to the paper: it swells, slides down and is gone at the bottom.
  bead(x, y0, y1, { life = 1.5, s = 1 } = {}) {
    this.beads.push({ x, y0, y1, life, s, age: 0 });
    this.run();
  }
  burst(type, n, o) {
    for (let i = 0; i < n; i++) this.fx(type, o(i));
  }
  // Nothing that has begun goes on. How Tab looks does not change.
  halt() {
    this.tok++;
    this.tm.forEach((e) => Clock.cancel(e));
    this.tm = [];
    // Only whoever is on the way out goes on with that, or it would stay there halfway. A copy: this engine skips the next one when one is deleted on the way.
    for (const [k, w] of [...this.tws]) if (!w.of || w.of.gone) this.tws.delete(k);
    this.flight = null;
    this.skids = null;
    this.side = 0;
    this.wallAt = 0;
    this.beyond = false;
  }
  stop() {
    this.halt();
    // What was squashed, wet or black does not change from one frame to the next.
    if (this.m.qx !== 1) this.tw("qx", 1, 200, out);
    if (this.m.slant) this.tw("slant", 0, 200, out);
    if (this.m.qy !== 1) this.tw("qy", 1, 200, out);
    for (const k of ["wet", "soot"]) if (this.m[k]) this.tw(k, 0, 900);
    // How its stomach is has nothing to do with what it does.
    const green = greenness();
    if (this.m.sick !== green) this.tw("sick", green, 900);
    if (this.m.dizzy) this.tw("dizzy", this.reeling ? 1 : 0, 500);
    if (this.m.hem) this.tw("hem", 0, 260);
    if (this.m.weep) this.tw("weep", 0, 400);
    // It grows back.
    if (this.trimmed) this.m.beard = 0.5;
    this.trimmed = "";
    if (this.m.beard !== 1) this.tw("beard", 1, 900, spring2);
    if (this.m.loves) this.tw("loves", 0, 400);
    if (this.m.specs) this.tw("specs", 0, 400);
    // Whoever moves it about with the sunglasses on will see what becomes of them. See swept().
    if (this.keepShades && this.m.shade > 0.4) this.tw("shade", 1, 120);
    else {
      if (this.m.shade > 0.5) lose(this, false);
      this.m.shade = 0;
    }
    this.keepShades = false;
    this.m.low = this.m.deep = 0;
    this.sink = null;
    this.m.swell = this.m.roll = 1;
    this.afloat = false;
    this.cords = null;
    this.blankFace = this.umbrella = this.hurry = this.screen = false;
    this.tryOn = "";
    // Whatever somebody was doing with its hat is over, too.
    if (this.hat.back > Clock.now + 7000) this.hat.back = Clock.now + rnd(900, 1900);
    if (this.pancake) losesMask(this);
    this.m.pa = this.m.pb = this.m.pc = this.m.pd = 0;
    if (this.ink && this.ink.tool) {
      flingPencil(this);
      this.ink.tool = null;
    }
    this.squeeze = false;
    this.g.lid = 1;
    this.soft = 1;
  }
  // Back to a plain sheet that falls to the floor from wherever it was.
  reset(keep, holds) {
    // What it has in its corners slips out, unless it goes on holding it.
    if (this.prop && this.g.pr && !holds) toss(this);
    const was = FORM[this.form] ? foldedSize(FORM[this.form], this.m.fold) : null;
    this.stop();
    this.tgt = null;
    this.behind = null;
    this.setForm("");
    this.face = 1;
    this.springsOpen(was);
    this.m.spin = ((((this.m.spin + 180) % 360) + 360) % 360) - 180;
    if (Math.abs(this.m.spin) > 1) this.tw("spin", 0, 260);
    else this.m.spin = 0;
    if (this.m.turn) {
      this.m.turn %= 2;
      this.tw("turn", this.m.turn > 1 ? 2 : 0, 220);
    }
    if (!keep && this.m.y > 0) {
      this.y -= this.m.y;
      this.m.y = 0;
      this.vy = 0;
      this.air = true;
    } else if (!keep && this.m.y < 0) this.tw("y", 0, 160);
    const x = clamp(this.m.x, this.lo, this.hi);
    if (Math.abs(x - this.m.x) > 1) this.tw("x", x, 300);
    this.to(pose(holds && this.prop ? { pr: 1 } : {}));
    this.run();
  }
  // The sheet begins as large as what it was folded into, and springs open from there.
  springsOpen(was) {
    if (!was) return;
    this.m.qv = 110;
    this.m.qx = was[0];
    this.m.qy = was[1];
    this.tw("qx", 1, 260, spring2);
    this.tw("qy", 1, 260, spring2);
  }
  // Out of whatever it is now.
  flattens() {
    const was = FORM[this.form] ? foldedSize(FORM[this.form], this.m.fold) : null;
    this.setForm("");
    // With its corner where the sheet has one, for now.
    this.v.ear = 0.84;
    this.v.ex = 0;
    this.v.ey = 4;
    this.springsOpen(was);
  }
  setForm(f) {
    this.form = f;
    if (!f) this.m.fold = 0;
    this.run();
  }
  setProp(p) {
    if (p === "mug" && this.prop !== p) {
      this.m.ml = 1;
      this.m.mx = this.m.my = this.m.ma = 0;
    }
    if (p === "bulb") this.m.lit = this.m.hot = 0;
    // Whatever it had until now does not disappear from one moment to the next.
    if (this.prop && this.prop !== p && this.v.pr > 0.1) this.away = { what: this.prop, k: Math.min(1, this.v.pr) };
    this.prop = p;
    this.v.pr = 0;
    this.to({ pr: p ? 1 : 0 });
  }
  run() {
    this.raf = 1;
  }
  tick(full) {
    const dt = full / 6;
    let carried = false;
    this.time += full;
    for (const [k, w] of [...this.tws]) {
      w.p = Math.min(1, w.p + (full * 1000) / w.ms);
      w.f(w.e(w.p));
      if (w.p === 1 && this.tws.get(k) === w) {
        this.tws.delete(k);
        this.leaver = w.of;
        w.t.finish();
        this.leaver = null;
      }
    }
    this.m.x = clamp(this.m.x, 20, this.U - 20);
    // How fast it is really going, whoever moves it.
    const went = this.wentX === undefined || full <= 0 ? 0 : (this.m.x - this.wentX) / full;
    this.wentX = this.m.x;
    this.goes = nears(this.goes, Math.abs(went) > 2600 ? 0 : clamp(went, -900, 900), 13, full);
    // The next time it changes its colour that may have another reason.
    if (this.burnt && this.m.sick < 0.01 && !this.tws.has("sick")) this.burnt = false;
    // It rolls on, or slides, and there stands something.
    if (this.skids) {
      const v = (this.m.x - this.skids.x) / full;
      this.skids.x = this.m.x;
      if (Math.abs(v) > 110) bumps(this, this.m.x, this.fl + this.m.y + 34, 27, v * 1.7, 0, this.skids.by || "tab");
    }
    // A drop does not disappear in the air. It is there until it hits something.
    this.fxs = this.fxs.filter((p) => (p.age += full) < p.life || (p.type === "drop" && p.g > 100 && p.age < 3));
    this.beads = this.beads.filter((p) => (p.age += full) < p.life);
    for (const p of this.fxs) {
      p.vx *= 1 - Math.min(1, p.drag * full);
      p.vy += p.g * full;
      p.x += p.vx * full;
      p.y += p.vy * full;
      p.rot += p.vr * full;
      if (p.type === "drop" && p.vy > 0) this.lands(p, full);
    }
    if (this.v.ga > 0.02) {
      strides(this, full);
      const a = Math.sin(this.ph);
      this.ph += this.rate * full;
      if (a * Math.sin(this.ph) < 0) {
        S.step(a > 0);
        if (this.v.ga > 0.4) treads(this, a > 0);
        this.w.ear += 3 * this.v.ga;
        this.w.b -= this.dir * 8 * this.v.ga;
      }
    }

    if (this.base !== this.lift) {
      const d = this.lift - this.base,
        s = full * 70;
      this.base = Math.abs(d) <= s ? this.lift : this.base + Math.sign(d) * s;
      if (!this.win) this.fl = this.base;
      forgetsRims();
    }

    // Carried: it follows the hand with a little weight, and swings by how fast it really moves. How often the mouse
    // reports does not matter.
    if (this.hand) {
      const h = this.hand,
        near = 1 - Math.exp(-full / 0.06),
        x = this.m.x,
        y = this.m.y;
      const rest = Math.exp(-full / 0.16);
      h.ox *= rest;
      h.oy *= rest;
      this.m.x += (h.x + h.ox - x) * near;
      this.m.y += (h.y + h.oy - this.m.y) * near;
      this.sway += ((this.m.x - x) / full - this.sway) * (1 - Math.exp(-full / 0.08));
      this.g.t = clamp(this.sway * 0.012, -13, 13);
      this.g.b = clamp(this.sway * 0.01, -10, 10);
      this.g.gx = this.looks ? this.looks[0] : clamp(this.sway * 0.01, -5, 5);
      this.g.gy = this.looks ? this.looks[1] : 3;
      takeAlong(this, full, (this.m.y - y) / full);
      // Swept through what stands there.
      if (Math.abs(this.sway) > 400 && this.v.grip > 0.5) bumps(this, this.m.x, this.fl + this.m.y + 36, 26, this.sway, 0, "tab");
      if (Math.abs(h.x - this.m.x) + Math.abs(h.y - this.m.y) + Math.abs(h.ox) + Math.abs(h.oy) > 0.5 || Math.abs(this.sway) > 4) carried = true;
    }

    if (this.afloat) {
      // Up and down with the water below it, and leaning the way the water does.
      const a = this.wave(-24),
        b = this.wave(24);
      this.g.h = -7 - ((a + b) / 2) * 1.15 + this.m.deep;
      this.g.t = clamp((a - b) * 1.5 + this.trim, -32, 32);
      carried = true;
    }
    if (this.flight) {
      this.flight.step(full, this);
      carried = true;
    }
    if (this.toy) {
      this.toy.step(full, this);
      carried = true;
    }

    if (this.press < 0.97 || this.lid.down > 1) meetsTop(this);
    const things = this.flung.length > 0 && flying(this, full),
      others = (this.actors.length > 0 || this.ghosts.length > 0) && acting(this, full),
      hat = wobble(this, full),
      clothes = settleClothes(this, full),
      board = stepEasel(this, full);
    if (this.oops && Clock.now - this.oops.at > 2900) this.oops = null;
    let live = this.oops || things || others || hat || clothes || board || carried || this.base !== this.lift || this.air || this.tws.size || this.fxs.length || this.beads.length || this.m.weep > 0.02 || this.g.ga || this.g.orb || this.g.water;
    playsItself(this, full);
    const goal = feltGoals(this),
      snap = tension(this);
    for (let i = 0; i < 6; i++) {
      for (const k in SPR) {
        let [a, d] = SPR[k];
        a *= snap * snap;
        d *= snap;
        if (k === "sy" || k === "b" || k === "t") {
          a *= this.soft ** 2;
          d *= this.soft;
        }
        if (this.g.grip && (k === "t" || k === "b")) {
          a = k === "t" ? 95 : 115;
          d = k === "t" ? 10 : 11;
        }
        this.w[k] += ((goal[k] - this.v[k]) * a - this.w[k] * d) * dt;
        this.v[k] += this.w[k] * dt;
      }
      this.w.ear -= (this.w.sy * 9 + Math.abs(this.w.b) * 0.06) * dt * 3;
      if (this.air) {
        this.vy += G * dt;
        this.y += this.vy * dt;
        if (this.y >= 0) {
          // Only upright does it give way: squashed on its side it would grow longer along the ground.
          const v = Math.min(430, this.vy) * Math.max(0, Math.cos((this.m.spin * Math.PI) / 180));
          this.w.sy -= v * 0.0125;
          this.w.ear += v * 0.035;
          this.w.lx -= v * 0.35;
          this.w.rx += v * 0.35;
          S.land(v / 430);
          if (this.toy) thuds(this, this.vy);
          this.y = 0;
          this.vy = 0;
          this.air = false;
        }
      }
    }
    if (Math.abs(this.press - this.presses) > 0.004 || Clock.now - this.banged < 260) live = true;
    if (this.away && (this.away.k -= full * 7) > 0) live = true;
    else this.away = null;
    // Paper gives way to the air, and takes a moment to do so.
    const longer = this.air ? Math.min(0.13, Math.abs(this.vy) / 2000) : 0,
      hollow = this.air || this.v.grip > 0.3 || this.m.y > 2 ? 5 : 0;
    this.long = nears(this.long, longer, 20, full);
    this.arch = nears(this.arch, hollow, 20, full);
    if (Math.abs(this.long - longer) < 0.002) this.long = longer;
    else live = true;
    if (Math.abs(this.arch - hollow) < 0.08) this.arch = hollow;
    else live = true;
    for (const k in SPR) {
      const e = FINE.has(k) ? 0.004 : 0.05;
      if (Math.abs(goal[k] - this.v[k]) > e || Math.abs(this.w[k]) > e * 12) live = true;
    }
    if (!live) {
      Object.assign(this.v, goal);
      for (const k in this.w) this.w[k] = 0;
      if (this.prop && !this.g.pr) this.setProp("");
    }
    this.raf = live ? 1 : 0;
  }
  // Near the side of the screen it is measured first, and drawn so that all of it can be seen, whatever it does: it leans
  // against the side instead of going through it. What counts is the most room that it has needed lately. A dance would push it
  // back and forth otherwise, with every step.
  // Only Tab does that. What stands around stays where it is, see leansOn().
  show(g) {
    this.inward = 0;
    if (showEasel(this, g)) return;
    let dx = 0;
    this.shown = this.m.x;
    const side = !this.asMenu && !this.beyond && (this.m.x < 260 || this.m.x > this.U - 260),
      // From its feet to the top of the screen. What flies, or goes out up there on purpose, does not mind that top.
      high = this.Hh + this.oy(),
      under = !this.asMenu && !this.noTop && !this.flight && (this.hand || this.m.y < 130 || this.press < 1 || this.lid.down > 0) && high > 8 && high < 300;
    if (side || under) {
      this.probe = true;
      g.measure(true);
      this.paint(g);
      g.measure(false);
      this.probe = false;
    }
    this.fits(under, g);
    if (side) {
      const now = Clock.now,
        room = this.room || (this.room = { l: 60 - g.left(), r: g.right() - 60, lt: now, rt: now, t: now }),
        dt = clamp((now - room.t) / 1000, 0, 0.05);
      room.t = now;
      this.needs(room, "l", 60 - g.left(), now, dt);
      this.needs(room, "r", g.right() - 60, now, dt);
      // Wider than the screen: it can not lean against both sides.
      room.fit = nears(room.fit === undefined ? 1 : room.fit, room.l + room.r < this.U ? 1 : 0, 12, dt);
      dx = (Math.max(0, room.l - this.m.x) - Math.max(0, this.m.x + room.r - this.U)) * room.fit;
      // Squashed against the side, it touches it with what is drawn, and not only by calculation.
      const f = this.flight,
        k = !f || !f.side || f.wall ? 0 : f.phase === "splat" ? Math.min(1, f.t / 0.07) : f.phase === "peel" ? 1 - Math.min(1, f.t / 0.2) : 0;
      if (k > 0) dx = mix(dx, f.side < 0 ? room.l - this.m.x : this.U - this.m.x - room.r, k);
      // Whoever climbs has the edge in its hands, however thin it makes itself. That goes for the sheet. A brim gives way a little.
      this.clings = nears(this.clings, this.wallAt ? 1 : 0, 13, dt);
      if (this.wallAt) this.wallWas = this.wallAt;
      if (this.clings > 0.004 && this.flank) {
        const s = this.wallWas,
          to = s > 0 ? this.U - this.m.x - this.flank[1] : this.flank[0] - this.m.x,
          all = s > 0 ? this.U - this.m.x - g.right() + 60 : 60 - g.left() - this.m.x,
          off = Math.max(0, (this.m.wallX - this.m.x) * s);
        dx = mix(dx, (s > 0 ? Math.min(to, all + 38) : Math.max(to, all - 38)) - off * s, this.clings);
      }
      this.shown += dx;
    } else {
      this.room = null;
      this.clings = 0;
    }
    this.inward = dx;
    g.save();
    g.move(dx, 0);
    this.paint(g);
    g.restore();
  }
  // There is a top, too. under: whether that matters now. What is too high for it does not get any higher, and what does not fit
  // between that and the floor at all is squashed: it is made of paper. As soon as there is room again it comes back.
  fits(under, g) {
    const q = this.lid,
      now = Clock.now,
      dt = clamp((now - q.t) / 1000, 0, 0.05),
      floor = 110 - this.fl - this.oy(),
      lid = 110 - this.Hh - this.oy(),
      low = under ? Math.min(g.bottom(), floor) : 110,
      tall = under ? low - g.top() : 0,
      room = under ? g.top() - lid : null;
    this.presses = under ? clamp((floor - lid) / tall, 0.3, 1) : 1;
    this.press = this.presses < this.press ? this.presses : nears(this.press, this.presses, 13, dt);
    if (this.press > 0.997) this.press = 1;
    q.low = low;
    q.down = under ? Math.max(0, lid - low + tall * this.press) : 0;
    q.left = under ? low - tall * this.press + q.down - lid : null; // what is still free above it
    q.v = under && q.room !== null && dt > 0 ? (q.room - room) / dt : 0;
    q.room = room;
    q.t = now;
  }
  // More room at once, less of it only when it has not been needed for a while, and then slowly. In flight it finds the side by
  // itself, and has to touch it: only what it needs right now counts there.
  needs(room, side, want, now, dt) {
    if (this.flight) {
      room[side] = want;
      room[side + "t"] = now;
      return;
    }
    const v = room[side];
    if (want > v - 1.5) room[side + "t"] = now;
    if (want > v) room[side] = want;
    else if (now - room[side + "t"] > 2200) room[side] = v + (want - v) * (1 - Math.exp(-dt * 1.4));
  }
  // Tab itself is not to be seen below the edge of the window on which it stands, nor where the window is behind which it hides. Everybody else is.
  hems(g) {
    const { floor, cover } = this.hem,
      x = (q) => f1(q - this.m.x + 60 - this.inward),
      low = 110 - this.oy() - floor;
    let d = `M-4000 -4000H4000V${f1(low)}H-4000Z`;
    if (cover) d += `M${x(cover.x)} ${f1(110 - this.oy() - cover.top)}V${f1(Math.min(low, 110 - this.oy() - cover.bottom))}H${x(cover.x + cover.fullW)}V${f1(110 - this.oy() - cover.top)}Z`;
    g.clip(d);
  }
  paint(g) {
    // It has become the menu: the menu draws it now.
    if (this.asMenu) {
      for (const back of [true, false]) paintActors(this, g, back);
      return;
    }
    const F = FORM[this.form],
      v = this.oops && !F ? clumsy(this) : this.v;
    const S = Math.sin(this.ph),
      C = Math.cos(this.ph),
      ga = v.ga;
    const sy = clamp(
        v.sy + this.long + ga * this.step.bob * Math.cos(2 * this.ph),
        0.1,
        1.6,
      ),
      sx = Math.min(1.75, sy ** -0.75);
    let c = Math.cos(this.m.turn * Math.PI);
    const back = c < 0;
    if (Math.abs(c) < 0.05) c = back ? -0.05 : 0.05;
    // Waddle: the weight sits on one bottom corner while the other one is pulled up and flung forward.
    const fwd = this.dir * (c < 0 ? -1 : 1),
      upL = Math.max(0, S) * ga,
      upR = Math.max(0, -S) * ga;
    // One of them is spared a little by whoever limps.
    const far2 = this.step.swing * ga,
      lx = v.lx + fwd * C * far2,
      rx = v.rx - fwd * C * far2,
      ly = v.ly - upL * this.step.lift,
      ry = v.ry - upR * this.step.lift * (1 - this.step.limp);
    const free = suit().stiff ? mix(1, suit().stiff, dressed.k) : 1;
    const pull = (x, y) => {
      const u = clamp((y - 62) / 46, 0, 1),
        l = clamp((62 - x) / 30, 0, 1),
        r = 1 - clamp((90 - x) / 30, 0, 1),
        d = clamp((58 - y) / 22, 0, 1);
      return [x + u * (l * lx + r * rx) + d * l * v.ax * free, y + u * (l * ly + r * ry) + d * l * v.ay * free];
    };
    // Bend the sheet: the higher the point, the further it leans. When held, the top stays put and the base swings.
    const W = (x0, y0, hip = 0, raw) => {
      const [x, y] = raw ? [x0, y0] : pull(x0, y0),
        f = (110 - y) / 76,
        q = v.b * (f * f - v.grip) + v.bum * clamp(1 - f * 1.6, 0, 1) + hip;
      return [60 + (x - 60) * sx * c + q, 110 - (110 - y) * sy + Math.abs(v.b) * f * f * 0.1];
    };
    const P = (...q) => {
      const [x, y] = W(...q);
      return f1(x) + " " + f1(y);
    };
    const arch = Math.max(this.arch, ga * 5);
    const piv = v.grip > 0.02 ? 110 - v.grip * 76 : 110,
      wad = (S + this.step.limp * 0.5 * (S > 0 ? S : 0)) * this.step.roll * ga,
      pvx = wad > 0 ? 60 + 32 * Math.abs(c) : 60 - 32 * Math.abs(c);
    // In a mirror there is only Tab itself. Who else is in there is decided by the mirror.
    const here = !this.probe && !this.glass && !this.alone;
    if (here && (this.actors.length || this.ghosts.length)) paintActors(this, g, true);
    if (!this.glass) this.sea(g, 36, 2.2);
    // What it wears is of the same hand: pink lines on pink paper.
    if (!this.probe) g.vein(suit().edge || "");
    g.save();
    if (here && this.hem) this.hems(g);
    if (here)
      for (const a of this.actors)
        if (a.roof) {
          const q = this.inward * (a.leans - 1);
          g.move(q, 0);
          a.roof(g, this);
          g.move(-q, 0);
        }
    // What is under water is not to be seen.
    if (this.sink !== null && here) g.clip(`M-3000 -3000H3000V${f1(110 - this.sink - this.oy())}H-3000Z`);
    if (!this.probe && (this.press !== 1 || this.lid.down)) {
      g.move(60, this.lid.low + this.lid.down);
      g.size(this.press ** -0.5, this.press);
      g.move(-60, -this.lid.low);
    }
    g.move(0, v.h - Math.abs(S) ** 1.4 * this.step.hop * ga);
    if (this.m.qx !== 1 || this.m.qy !== 1) {
      g.move(60, this.m.qv);
      // Hidden is hidden: not even a dot of it stays behind.
      const none = Math.abs(this.m.qx) < 0.03 && Math.abs(this.m.qy) < 0.06 ? 0.001 : 1;
      if (this.m.slant) g.turn(this.m.slant, 0, 0);
      g.size(this.m.qx * none, this.m.qy * none);
      g.move(-60, -this.m.qv);
    }
    g.turn(this.m.spin, 60, F ? F.cy : 74);
    g.turn(v.t, 60, piv);
    g.turn(wad, pvx, 110);
    // At the edge of the screen the corner has no room there: it bends upwards along it.
    const tight = this.clings > 0.01 && this.flank && !this.probe && !this.glass && !F ? clamp(this.clings * this.wallWas * c * 1.6, 0, 1) * clamp(1.5 - Math.abs(this.m.spin) / 30, 0, 1) : 0;
    const L = clamp(v.ear, -0.15, mix(1.35, 0.92, tight)),
      low = clamp(-v.ear, 0, 1.2),
      sheet = paperOf(),
      pale = this.m.sick > 0.01 ? soaked(back ? BACK : sheet || WH, this.burnt ? "#ff9a8f" : "#b5dd8f", this.m.sick) : back ? (sheet ? deeper(sheet, 0.55) : BACK) : sheet || WH,
      flip = sheet ? deeper(sheet, 1) : FO,
      col = this.m.soot > 0.01 ? soaked(pale, "#4a4560", this.m.soot) : pale;
    let tx = mix(66 - low * 4, 97, L) + v.ex,
      ty = mix(60 + low * 6, 24, L) + v.ey,
      tucked = 0;
    if (tight > 0) {
      tucked = tight * Math.max(0, (this.wallWas * (W(tx, ty)[0] - 60) + 2.6 - this.flank[this.wallWas > 0 ? 1 : 0]) / Math.max(0.2, sx * Math.abs(c)));
      tx -= tucked;
      ty -= tucked * 0.2;
    }
    if (here || this.probe) {
      // Where the tip of the corner is on the screen. Ropes are tied to it.
      const spin = ([x, y], q, ox, oy) => {
          const k = (q * Math.PI) / 180,
            u = x - ox,
            w = y - oy;
          return [ox + u * Math.cos(k) - w * Math.sin(k), oy + u * Math.sin(k) + w * Math.cos(k)];
        },
        whole = (q) => spin(spin(spin(q, wad, pvx, 110), v.t, 60, piv), this.m.spin, 60, 74),
        [a, b] = whole(W(tx - 2, ty + 3)),
        u = (a - 60) * this.m.qx * this.press ** -0.5,
        w = this.m.qv + (b - this.m.qv) * this.m.qy;
      if (this.probe) {
        // How far the sheet itself reaches, to the left and to the right.
        const xs = [[28, 35], [28, 58], [28, 84], [28, 109], [92, 62], [92, 84], [92, 109], [66, 35]].map((q) => (whole(W(...q))[0] - 60) * this.m.qx);
        this.flank = [2.6 - Math.min(...xs), Math.max(...xs) + 2.6];
      } else this.tip = [this.m.x + this.inward + u, 110 - this.lid.low - this.lid.down + (this.lid.low - w - v.h) * this.press - this.oy()];
    }
    const far = sx * c;
    let eW = 1;
    let eyes,
      worn = "";
    if (F) {
      const p = this.m.fold;
      g.save();
      if (this.m.roll !== 1) {
        g.move(60, F.cy);
        g.size(1, this.m.roll);
        g.move(-60, -F.cy);
      }
      g.move(60, 110);
      g.size(sx * c * this.face, sy);
      g.move(-60, -110);
      const bend = { a: this.m.pa, b: this.m.pb, c: this.m.pc, d: this.m.pd };
      const skin = skinOf(),
        drawn = art.shown && art.lines.length > 1;
      // What has been painted over the edge of the sheet can not be folded. It fades while that begins.
      if (drawn && coat.over && p < 0.6) g.print("M-60 -60H180V180H-60Z", ...STAYS, art.lines, inkColors(), 1 - p / 0.6);
      for (const q of F.crumple ? crumpled(p, skin) : folded(F, p, bend, skin)) {
        g.path(q.d, q.fill, q.stroke, q.w || 1.6, 1);
        // Whatever the user has drawn is still on it.
        if (drawn && q.T && q.see > 0.02) g.print(q.d, ...q.T, art.lines, inkColors(), q.see);
      }
      g.restore();
      if (dressed.k > 0.02 && p < 1) wearUnder(this, g, W, "", [], back, c, 1);
      const K = (F.live ? F.path.concat([F.eyes(bend)]) : F.path) || [
          [46, 82, 74, 82, 1],
          [50, 84, 70, 84, 0.85],
        ],
        at = Math.min(K.length - 2, Math.max(0, Math.floor(p))),
        E = K[at].map((q, i) => mix(q, K[at + 1][i], clamp(p - at, 0, 1))),
        gz = F.gaze || mix(1, 0.4, clamp(p / (K.length - 1), 0, 1));
      eW = E[4];
      eyes = [
        [E[0], E[1]],
        [E[2], E[3]],
      ].map(([x, y], i) => ({
        ex: 60 + (x - 60 + v.gx * gz) * sx * c * this.face,
        ey: F.cy + (110 - (110 - y + eyesUp() * clamp(1 - p, 0, 1) - v.gy * gz) * sy - F.cy) * this.m.roll,
        o: (i ? v.oR : v.oL) * v.lid,
      }));
    } else {
      const body = outline(P, arch, this.m.hem);
      const flap = (dx, dy) =>
        `M${P(62, 34)}Q${P(mix(61, 78.5, L) + dx + v.ex * 0.4, mix(50.5, 29, L) + dy + v.ey * 0.4)} ${P(tx + dx, ty + dy)}Q${P(mix(75.5, 98, L) + dx + v.ex * 0.4 - tucked * 0.7, mix(65, 49, L) + dy + v.ey * 0.4)} ${P(92, 64)}Z`;
      const up = L > 0.5,
        lift = clamp(L, 0, 0.5),
        front = flap(0, 0),
        seen = !back || up;
      // Light is only bright next to something that is darker.
      const light = this.probe ? null : lightOn(this, W),
        dim = light ? 0.13 * Math.min(1.2, light[2]) * clamp(1.5 - (1.5 * Math.hypot(light[0] - 60, light[1] - 72)) / (light[4] || 168), 0, 1) : 0,
        tone = dim ? soaked(col, "#4b4c8c", dim) : col;
      if (!this.probe || dressed.name === "hero") wearBehind(this, g, W, back);
      // A thin rim keeps the white paper readable on white windows.
      // It has the colors that lie next to it.
      const edge = plainRim(),
        painted = !this.probe && coated(this),
        brim = painted && L > 0.3 ? cornerRim(edge, clamp((L - 0.3) * 4, 0, 1)) : edge;
      if (!back && (coat.over || easel.line)) paintArt(this, g, W, 1e9, true);
      g.path(body, edge, edge, 5.5, 1);
      if (painted) paintCoat(g, beads(body), edge, 5.5);
      if (seen) g.path(front, brim, brim, 5.5, 1);
      g.path(body, tone, tone, 2, 1);
      if (!up && !back) g.path(flap(-2 - lift * 8, 3.5 + lift * 8), sheet ? deeper(sheet, 0.4) : SH, sheet ? deeper(sheet, 0.4) : SH, 2.4, 1);
      const hood = dressed.k > 0.5 && suit().hood && !this.hairdo ? suit().cloth[0] : null;
      if (hood && seen) g.path(front, hood.rim, hood.rim, 5.5, 1);
      const corner = hood ? hood.fill : this.m.wet > 0.01 ? soaked(up ? tone : flip, this.brew, this.m.wet) : up ? tone : dim ? soaked(flip, "#4b4c8c", dim) : flip;
      if (seen) g.path(front, corner, corner, 2.4, 1);
      if (up) g.path(`M${P(63, 35)}L${P(91, 63)}`, "", hood ? hood.rim : back ? edge : flip, 2, 1);
      if (light) shineOn(g, seen ? body + front : body, light);
      // The back of the sheet: two round cheeks at the bottom. Whoever wears anything keeps them to themselves, and nobody loses them out of
      // the sheet when it is squashed.
      const bare = suit().rear || suit().skirt ? 1 - dressed.k : 1;
      if (c < -0.15 && bare > 0.02) {
        const q = Math.abs(c),
          flat = clamp(sy, 0.5, 1),
          [x1, y1] = W(49, 96, v.bum * 0.35),
          [x2, y2] = W(71, 96, v.bum * 0.35),
          [xm, ym] = W(60, 90, v.bum * 0.35),
          [, yb] = W(60, 106),
          // Of the same paper as the rest of it.
          round = sheet ? soaked(sheet, WH, 0.45) : "#dde3ff";
        g.save();
        g.clip(body);
        for (const [x, y] of [[x1, y1], [x2, y2]]) g.oval(x, y, 13.5 * q, 13 * flat, round, "", 0, bare);
        g.path(`M${f1(xm)} ${f1(ym)}Q${f1(xm + 1.5)} ${f1((ym + yb) / 2)} ${f1(xm)} ${f1(yb)}`, "", edge, 2.6, bare);
        g.restore();
      }
      worn = body;
      if (this.m.crease > 0.01 && !back) wrinkles(this, g, W);
      if (!back && v.bl > 0.01)
        for (const x of [34, 86]) {
          const [bx, by] = W(x + v.gx * 0.5, 94, 0, 1);
          g.oval(bx, by, 5.5 * Math.abs(c), 3, "#ff9db2", "", 0, clamp(v.bl, 0, 1));
        }
      eyes = [
        [46, v.oL],
        [74, v.oR],
      ].map(([x, o], i) => {
        const [ex, ey] = W(x + v.gx, 82 - eyesUp() + v.gy, 0, 1);
        return { ex, ey, o: o * v.lid };
      });
    }
    const hide = back || this.blankFace,
      // That has hurt a little.
      pinched = this.squeeze || Clock.now - this.banged < 240,
      thin = Math.abs(c),
      ek = eW * Math.min(1, sy / 0.6);
    if (!F) {
      wearUnder(this, g, W, worn, eyes, back, c, ek);
      if (worn && !this.probe) hatShade(this, g, W, worn);
      if (!back) paintArt(this, g, W);
    }
    // Small rings under the eyes while it is shaken. They fade at the end.
    const bags = hide || F ? 0 : clamp((this.nerves - Clock.now) / 6000, 0, 1);
    if (bags > 0.02)
      eyes.forEach((q) => {
        const y = q.ey + Math.max(4, 8.2 * q.o * ek) + 2.6,
          w = 4.6 * ek * thin;
        g.path(`M${f1(q.ex - w)} ${f1(y - 1.2)}Q${f1(q.ex)} ${f1(y + 2.6)} ${f1(q.ex + w)} ${f1(y - 1.2)}`, "", "#a79fca", 1.9, bags * 0.85);
      });
    // On dark paper the eyes have a light rim.
    const rim = sheet && isDark(sheet) ? "#f4f6ff" : "";
    let shut = "";
    eyes.forEach((q, i) => {
      const open = q.o > 0.16 && !pinched && !hide,
        x = q.ex,
        y = q.ey,
        s = (i ? -1 : 1) * (far < 0 ? -1 : 1);
      const dz = clamp(this.m.dizzy, 0, 1);
      if (open && dz > 0.02) g.path(spiral(x, y, 7.6 * ek * mix(0.5, 1, dz), thin, this.time * (i ? -7 : 7)), "", rim || INK, 2.2, dz);
      // In love: one sees it.
      const lv = clamp(this.m.loves, 0, 1);
      if (open && lv > 0.02) {
        const u = f1(8.4 * ek * thin * lv * (1 + 0.1 * Math.sin(this.time * 9))) * 1,
          h = 8.4 * ek * lv * (1 + 0.1 * Math.sin(this.time * 9));
        g.path(`M${f1(x)} ${f1(y + h)}C${f1(x - u * 1.3)} ${f1(y + h * 0.1)} ${f1(x - u * 1.1)} ${f1(y - h * 1.1)} ${f1(x - u * 0.45)} ${f1(y - h * 0.95)}Q${f1(x - u * 0.1)} ${f1(y - h * 0.9)} ${f1(x)} ${f1(y - h * 0.45)}Q${f1(x + u * 0.1)} ${f1(y - h * 0.9)} ${f1(x + u * 0.45)} ${f1(y - h * 0.95)}C${f1(x + u * 1.1)} ${f1(y - h * 1.1)} ${f1(x + u * 1.3)} ${f1(y + h * 0.1)} ${f1(x)} ${f1(y + h)}Z`, "#e5405e", rim, 2, 1);
        g.oval(x - u * 0.45, y - h * 0.45, 1.7 * ek, 1.5 * ek, WH, "", 0, lv);
      }
      if (open && dz < 0.98 && lv < 0.98) {
        const e = (1 - dz) * (1 - lv);
        const k = i === (far < 0 ? 1 : 0) ? 1 : -1, // which way its nose would be
          glows = clamp(-v.c, 0, 1) * clamp((1.05 - q.o) / 0.5, 0, 1),
          frown = clamp(v.brow, -1, 1) * k * (far < 0 ? -1 : 1);
        const [shape, top, low] = eyeShape(x, y, 5.2 * mix(1, Math.min(q.o, 1.3), 0.25) * ek * thin * e, 8.2 * ek * e, q.o, glows, frown);
        g.path(shape, INK, rim || INK, rim ? 2.4 * e : 0.7 * e, 1);
        // The light in it. It is always below the lid, and it is gone when there is no room for it.
        const room = clamp((low - top) / (6.5 * ek) - 0.3, 0, 1);
        if (room > 0.38 && thin > 0.5 && dz < 0.1) g.oval(x + (1.6 + v.gx * 0.12) * ek, Math.max(y - 3.2 * Math.min(q.o, 1.35) * ek, top + 2.4 * ek * room), 1.5 * ek * room, 1.5 * ek * room, WH, "", 0, 1);
      }
      // A brow grows out of its middle. A little of that is only seen in the lid.
      const much = clamp((Math.abs(v.brow) - 0.2) * 4, 0, 1);
      if (much > 0.2 && !hide)
        g.path(`M${f1(x - (0.5 + 6.5 * much) * s * thin)} ${f1(y - 12 - 0.5 * much - v.brow * (0.7 + 1.3 * much))}L${f1(x + (0.5 + 5.5 * much) * s * thin)} ${f1(y - 12 + 0.5 * much + v.brow * (0.7 + 3.3 * much))}`, "", rim || INK, 3.6 * mix(0.5, 1, much), 1);
      if (open || hide) return;
      const r = 6.5 * ek * thin;
      shut += pinched
        ? `M${f1(x - 5 * s * ek)} ${f1(y - 5 * ek)}L${f1(x + 5 * s * ek)} ${f1(y)}L${f1(x - 5 * s * ek)} ${f1(y + 5 * ek)}`
        : `M${f1(x - r)} ${f1(y - v.c * 2 * ek)}Q${f1(x)} ${f1(y + v.c * 7 * ek)} ${f1(x + r)} ${f1(y - v.c * 2 * ek)}`;
    });
    if (shut) g.path(shut, "", rim || INK, 3.6, 1);
    if (this.m.weep > 0.02 && !F && !hide) {
      const down = (x, y) => {
        const [a, b] = W(x + v.gx, y, 0, 1);
        return f1(a) + " " + f1(b);
      };
      weeps(g, down, [46, 74], 83 - eyesUp() + v.gy + (this.squeeze ? 2 : v.c * 3.2 * (v.oL < 0.2 ? 1 : 0) + 7 * clamp(v.oL, 0, 1.2)), 109, this.time, this.m.weep);
    }
    if (this.oops && !F && !hide) oopsMouth(this, g, W, thin);
    if (!F && this.ink && !hide) paintInk(this, g, W);
    if (!F && this.wrap && !this.probe) paintWrap(this, g, W, back);
    if (!F && this.cords && !this.probe) paintCords(this, g, W);
    if (!F && this.scarf) paintScarf(this, g, W, c);
    if (!F) wearOver(this, g, W, hide ? [] : eyes, back, c, ek);
    if (!F && this.pancake && !hide) paintMask(this, g, W, eyes, sheet || WH);
    if (!F) {
      paintHat(this, g, W, c, L);
      if (!back && this.hat.kind && !this.hat.up) artOnHat(this, g, W);
    } else hatOnFold(this, g, eyes);
    if (this.m.shade > 0.02 && !hide && eyes.length > 1) {
      // Comes out from behind the folded corner and turns over on its way.
      const p = this.m.shade,
        [a, b] = eyes,
        [cx, cy] = W(tx - 4, ty + 6);
      g.save();
      g.move(mix(cx, (a.ex + b.ex) / 2, p), mix(cy, (a.ey + b.ey) / 2 - 1 + this.m.low, p) - Math.sin(p * Math.PI) * 26);
      g.turn((1 - p) * 300, 0, 0);
      const k = Math.min(1, p * 2.5);
      shades(g, 0, 0, k * mix(1, Math.abs(b.ex - a.ex) / 22, p), k * ek, this.m.shine);
      g.restore();
    }
    for (const what of [this.away && this.away.what, this.prop]) {
      if (!what) continue;
      const p = PROP[what],
        [xx, yy] = p.at === "ear" ? W(tx - 2, ty + 2) : p.at === "head" ? W(52, 32) : [0, 0],
        k = what === this.prop ? Math.max(0, v.pr) : this.away.k,
        // What is held over an eye goes from the ear to that eye.
        q = p.eye && !F && !hide && this.m.big > 0.01 ? eyes[this.m.side < 0 ? 0 : eyes.length - 1] : null,
        near = q ? clamp(this.m.big, 0, 1) : 0,
        x = q ? mix(xx, q.ex, near) : xx,
        y = q ? mix(yy, q.ey + 17, near) : p.at === "head" ? yy + hatRoom(this) : yy;
      if (k > 0.01) {
        if (here && what === this.prop) this.propAt = [x, y];
        g.save();
        g.move(x + p.o[0], y + p.o[1]);
        g.size(k, k);
        g.move(-p.o[0], -p.o[1]);
        g.lit(1);
        p.p(g, this.m, q && { open: this.squeeze ? 0 : q.o, gx: v.gx, gy: v.gy, c: v.c });
        g.lit(0);
        g.restore();
      }
    }
    if (!F)
      for (const p of this.beads) {
        const q = p.age / p.life,
          z = (q < 0.3 ? ease(q / 0.3) : q > 0.88 ? (1 - q) / 0.12 : 1) * p.s,
          [x, y] = W(p.x, mix(p.y0, p.y1, q < 0.3 ? 0 : inn((q - 0.3) / 0.7)), 0, 1);
        g.save();
        g.move(x, y);
        g.size(z, z);
        g.path("M0 -7Q6 1 4.2 3.4Q2.5 5.6 0 5.6Q-2.5 5.6 -4.2 3.4Q-6 1 0 -7Z", "#45aef5", "", 0, 1);
        g.path("M-1.8 2.2Q-1.6 4 .2 4.2", "", WH, 1.3, 1);
        g.restore();
      }
    g.restore();
    if (this.probe) return;
    g.vein("");
    if (here && (this.actors.length || this.ghosts.length)) paintActors(this, g, false);
    g.save();
    if (here && this.hem) this.hems(g);
    if (this.flung.length && !this.glass) paintFlung(this, g);
    for (const p of this.fxs) {
      // In the mirror one sees what floats around Tab, but not what comes out of the mirror itself.
      if (this.glass && Math.abs(p.x - this.m.x - this.inward) > 58) continue;
      const q = p.age / p.life,
        al = p.type === "drop" && p.g > 100 ? Math.min(1, p.age * 25) : Math.min(1, q * 8, (1 - q) * 2.5),
        k = p.s + p.grow * q;
      g.save();
      g.move(p.x - this.m.x + 60 - this.inward + Math.sin(p.age * 2.6 + p.rot) * p.sway, p.y - this.oy());
      g.turn(p.rot, 0, 0);
      g.size(k, k);
      BITS[p.type](g, p, al, q);
      g.restore();
    }
    if (v.orb > 0.03)
      for (let i = 0; i < 3; i++) {
        const q = this.time * 5 + i * 2.1,
          [x, y] = W(60, 26),
          k = v.orb * (1 + 0.25 * Math.sin(q));
        g.save();
        g.move(x + Math.cos(q) * 34 * v.orb, y + v.h + Math.sin(q) * 8);
        g.size(k, k);
        g.path("M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z", "#ffc21a", "", 0, 1);
        g.restore();
      }
    g.restore();
    if (!this.glass) this.sea(g, 29, -2.8);
  }
  // A puddle that only exists under the boat.
  sea(g, h, s) {
    const w = this.v.water;
    if (w < 0.01 || this.probe) return;
    g.save();
    g.move(-this.inward, 0);
    let top = "";
    for (let x = -78; x <= 198; x += 9) {
      const e = ease(clamp(Math.min(x + 78, 198 - x) / 50, 0, 1));
      top += `L${x} ${f1(112 - (h - 19 + this.wave(x - 60, s)) * w * e)}`;
    }
    g.path("M-78 112" + top + "L198 112Z", s > 0 ? "#57b4ec" : "#7fd0ff", "", 0, s > 0 ? 1 : 0.78);
    // Foam on the wave in front.
    if (s < 0) g.path("M" + top.slice(1), "", "#e2f6ff", 2, 0.9 * w);
    g.restore();
  }
  // Height of the water beside Tab, dx away. The waves stay where they are while it passes over them.
  wave(dx, s = 1) {
    const x = this.m.x + dx;
    return (Math.sin(x * 0.045 + this.time * 2.4 * s) * 3 + Math.sin(x * 0.019 - this.time * 1.5) * 3.2) * this.m.swell;
  }
}
