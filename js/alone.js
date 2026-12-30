// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab gets up to on its own: copies of itself, drawings on its face, and what a sheet of paper has to fear.

// Moves something that belongs to another object, like r.tw() does for Tab itself.
let tweens = 0,
  tweens2 = 0;
function slide(r, o, key, to, ms, e = ease) {
  const a = o[key] || 0,
    far = Math.abs(to - a);
  // A creature goes no faster than its legs can carry it, however far it has to come. Small people get going, and they slow
  // down before they are there: for them that is how fast they are at most, not all the way.
  if (o.legs && key === "x") {
    if (o.small && e !== inn) e = ambles;
    ms = Math.max(ms, (far / o.legs) * (o.small ? 1330 : 1000));
  }
  const mine = claims(o, key);
  if (key === "y") staysAt(o);
  // Where it is going to be then, see comesAcross() in mishaps.js.
  if (key === "x") o.bound = to;
  return r.fn("slide" + (tweens = (tweens + 1) % 1000), ms, (p) => {
    if (!mine()) return;
    o[key] = mix(a, to, p);
    if (p >= 1 && key === "x") o.bound = undefined;
  }, e);
}
// Whoever moves something last moves it. Whoever has been at it before that lets go, or it would be pulled to and fro.
function claims(o, key) {
  const by = o.movers || (o.movers = {}),
    id = (tweens2 = (tweens2 + 1) % 1e9);
  by[key] = id;
  return () => by[key] === id;
}
// Gets going softly, and stops softly.
function ambles(p) {
  const a = 0.25,
    k = 2 * a * (1 - a);
  return p < a ? (p * p) / k : p > 1 - a ? 1 - ((1 - p) * (1 - p)) / k : (p - a / 2) / (1 - a);
}

// ---- the paper chain ----

// A copy of a copy of a copy. The further away from Tab, the less is left of the original: of its shape, its face, what it
// wears, what the user has drawn on it, and its idea of what is going on.
const COPY = [
  { late: 0.11, k: 0.96, col: "#ffffff", gap: 84 },
  { late: 0.27, k: 0.9, col: "#f7f7fd", gap: 80 },
  { late: 0.52, k: 0.85, col: "#eeeef6", gap: 78 },
  { late: 0.95, k: 0.78, col: "#e4e3ea", gap: 73 },
  { late: 1.7, k: 0.68, col: "#dad6cf", gap: 68 },
];
// The outlines, from the top left clockwise, feet at 0.
const CUT = [
  [[-33, -76], [2, -76], [32, -46], [33, -26], [36, 0], [-36, 0], [-34, -30]],
  [[-32, -75], [5, -77], [31, -49], [35, -24], [34, 0], [-37, -1], [-31, -33]],
  [[-29, -70], [-12, -76], [9, -71], [33, -55], [30, -28], [38, -2], [-30, 1], [-37, -28]],
  [[-26, -66], [-6, -61], [4, -72], [27, -62], [25, -40], [35, -18], [27, 1], [-6, -4], [-31, 0], [-27, -24], [-35, -44]],
  [[-18, -44], [-3, -62], [12, -49], [30, -47], [22, -26], [29, -6], [8, -8], [-5, 1], [-27, -3], [-20, -20]],
];
// Where they have their eyes, as far as one can call them that. What is worn over the eyes goes there, too.
const EYESAT = [
  [[-14, -28], [14, -28]],
  [[-13, -30], [15, -26]],
  [[-12, -31], [16, -28]],
  [[-9, -42], [13, -34]],
  [[-5, -35], [13, -35]],
];
// How the hat is put on: moved by, tilted, and how large it has come out.
const PUTON = [[0, 0, 0, 1], [3, 1, 8, 0.97], [4, 2, -15, 0.9], [8, 13, 19, 1.12], [9, 19, -27, 0.66]];
// Somebody who stands still and has on what Tab has on, and nothing else.
function model(r) {
  const h = r.hat;
  return Object.assign(Object.create(r), {
    v: pose({}),
    m: Object.assign({}, r.m, { spin: 0, turn: 0, qx: 1, qy: 1, shade: 0, sunk: 0, sick: 0, soot: 0, wet: 0, crease: 0, specs: 0, beard: 1 }),
    hat: Object.assign({}, h, { at: h.kind ? 1 : 0, x: 0, y: 0, up: 0, vx: 0, vy: 0, was: null }),
    glass: true,
    flung: [],
    fxs: [],
    actors: [],
    ghosts: [],
    hairdo: null,
    squeeze: false,
    oops: null,
    prop: "",
    air: false,
    ph: 0,
  });
}
// Every one of them is copied only once, and has a name for that.
let copyings = 0;
const copying = () => `copy${(copyings = (copyings + 1) % 1000)}`;
class Doll {
  constructor(i, d) {
    this.i = i;
    this.d = d; // on which side of Tab
    this.c = COPY[i];
    this.out = 0; // 0 inside Tab, 1 in its place
    this.x = 0;
    this.y = 0;
    this.vy = 0;
    this.spin = 0;
    this.gx = 0;
    this.eye = 1;
    this.squash = 1;
    this.red = 0;
    this.own = 0; // how much it does what it wants
    this.q = { b: 0, sy: 1, t: 0, y: 0, turn: 0, o: 1, c: 0.5, ph: 0, ga: 0, gx: 0 };
    this.free = false; // has left the chain
  }
  // The sheet itself, and everything that is below its eyes: what it wears, and what the user has drawn on it. All of it as well as
  // the copier could do that.
  below(g, r, d, behind) {
    const { i, c } = this,
      n = i + 1,
      V = (x, y) => [x - 60, y - 110],
      // Copies of colored paper are colored, less and less.
      sheet = paperOf(),
      own = (q) => (sheet && i < 4 ? blend(tinted(q, sheet), c.col, i * 0.24) : q),
      rim = sheet && i < 4 ? rimOf() : BLUE,
      paper = own(c.col === WH || !sheet ? c.col : WH),
      over = () => suit().hood && suit().cloth[0].fill;
    if (!behind) {
      g.copy(n, 1);
      wearBehind(r, g, V, false);
      if (coat.over) paintArt(null, g, V, 1e9, true);
    }
    g.copy(n, 0);
    g.path(d, rim, rim, 5.5, 1);
    const col = behind && i < 3 ? soaked(own(BACK), paper, i * 0.25) : paper;
    g.path(d, col, col, 2, 1);
    // Nobody has copied the other side.
    if (behind) return g.copy(0, 0);
    // The folded corner: a fold, the drawing of a fold, a misunderstanding.
    if (i === 1) g.path("M5 -77L4 -55L31 -49Z", own("#c9d2ff"), rim, 1.4, 1);
    if (i === 2) g.path("M-12 -74L-14 -58L-31 -60", "", rim, 2, 1);
    if (i === 3) g.path("M8 -66L13 -58L5 -55L16 -50", "", "#9aa0b8", 2, 1);
    g.copy(n, 1);
    wearUnder(r, g, V, d, this.eyes(), false, 1, 1);
    if (i === 0) {
      const f = over() || own(FO);
      g.path("M2 -76L6 -50L32 -46Z", f, f, 2, 1);
    }
    if (i < 3) hatShade(r, g, V, d);
    paintArt(null, g, V);
    g.copy(0, 0);
    // Toner.
    for (let q = 0; q < (i - 1) * 4; q++) g.oval(mix(-24, 24, HASH(q + i * 9)), mix(-60, -6, HASH(q * 3 + i)), 0.8 + HASH(q) * 0.8, 0.9, "#8a8da3", "", 0, 0.55);
  }
  // What it has over its eyes and on its head.
  above(g, r) {
    const [x, y, q, k] = PUTON[this.i],
      V = (u, v) => [u - 60, v - 110];
    g.copy(this.i + 1, 1);
    wearOver(r, g, V, this.eyes(), false, 1, 1);
    g.save();
    g.move(x - 14, y - 76);
    g.turn(q, 0, 0);
    g.size(k, k);
    g.move(14, 76);
    paintHat(r, g, V, 1, 0);
    if (r.hat.kind) artOnHat(r, g, V);
    g.restore();
    g.copy(0, 0);
  }
  eyes() {
    return EYESAT[this.i].map(([x, y]) => ({ ex: x, ey: y - this.high(), o: 1 }));
  }
  // With a collar under them the eyes sit a little higher.
  high() {
    return this.i < 3 ? eyesUp() : 0;
  }
  // r: whom it has been copied from. key: which of all the copies this is. grain: how fine the picture has to be.
  paint(g, time, r, key, grain) {
    const { i, c, q } = this,
      k = c.k * Math.min(1, this.out * 1.4),
      wild = this.own;
    if (k < 0.04) return;
    g.save();
    g.turn(this.spin, 0, -34 * k);
    // Its own way of doing what Tab does.
    const flip = [1, 1, -1, 1, -1][i],
      b = (q.b * [1, 1.35, 1.1, 1.8, 2.2][i] * flip + (i > 2 ? Math.sin(time * (3 + i)) * 2.5 * (i - 2) : 0)) * (1 - wild) + Math.sin(time * 9) * 12 * wild,
      sy = clamp((1 + (q.sy - 1) * [1, 1.3, 0.7, 2, 2.4][i]) * (this.sq2 = mix(this.sq2 || 1, this.squash, 0.45)), 0.2, 1.7),
      cos = Math.cos(q.turn * Math.PI),
      sx = Math.min(1.5, sy ** -0.7) * (Math.abs(cos) < 0.12 ? 0.12 * (Math.sign(cos) || 1) : cos),
      rock = Math.sin(q.ph) * 12 * q.ga * [1, 1.2, -1, 1.6, 2][i],
      behind = cos < 0;
    g.turn(q.t * [1, 1.3, -1.2, 2, -2][i] + [0, -2, 4, -7, 11][i] + rock, 0, 0);
    g.size(k * sx, k * sy);
    g.lean(clamp(-b / 76 / sx, -0.7, 0.7));
    this.sheet(g, r, key, grain, behind ? "back" : "below", 1);
    if (behind) {
      g.restore();
      return; // its back is empty
    }
    const o = Math.max(0, q.o * this.eye),
      gx = this.gx + q.gx * (i < 3 ? 1 : 0),
      up = this.high(),
      shutEye = (x, y, r0, cv) => {
        const u = x + gx,
          v = y - up;
        g.path(`M${f1(u - r0)} ${f1(v - cv * 2)}Q${f1(u)} ${f1(v + cv * 7)} ${f1(u + r0)} ${f1(v - cv * 2)}`, "", INK, 3.4, 1);
      },
      open = (x, y, rx, ry) => {
        const u = x + gx,
          v = y - up;
        g.oval(u, v, rx, ry * Math.max(0.15, o), INK, "", 0, 1);
        if (o > 0.6) g.oval(u + 1.5, v - ry * 0.38, 1.4, 1.4, WH, "", 0, 1);
      };
    if (i === 0) for (const x of [-14, 14]) o > 0.16 ? open(x, -28, 5.2, 8.2) : shutEye(x, -28, 6.5, q.c);
    if (i === 1) {
      o > 0.16 ? open(-13, -30, 5.6, 8.8) : shutEye(-13, -30, 6.5, q.c);
      o > 0.16 ? open(15, -26, 4.4, 6.6) : shutEye(15, -26, 5.5, q.c);
    }
    if (i === 2) {
      // One eye was still legible.
      o > 0.16 ? open(-12, -31, 4.4, 9.6) : shutEye(-12, -31, 6, -q.c);
      const u = 16 + gx,
        v = -28 - up;
      g.path(`M${f1(u - 5)} ${f1(v - 5)}L${f1(u + 5)} ${f1(v + 5)}M${f1(u + 5)} ${f1(v - 5)}L${f1(u - 5)} ${f1(v + 5)}`, "", INK, 3, 1);
      g.path("M-4 -13L9 -11", "", INK, 2.4, 1);
    }
    if (i === 3) {
      // Drawn from memory, by somebody who was not there.
      const m = 13 + gx,
        n = -34;
      g.oval(-9 + gx, -42, 3, 3, INK, "", 0, 1);
      g.oval(m, n, 6.4, 6.4, WH, INK, 2.4, 1);
      g.oval(m + Math.sin(time * 2.3) * 2.6, n + Math.cos(time * 1.7) * 2.6, 2, 2, INK, "", 0, 1);
      g.path("M-11 -18L-5 -13L1 -20L6 -13L12 -18", "", INK, 2.4, 1);
    }
    if (i === 4) {
      // There was something with eyes.
      const u = 4 + gx * 0.4,
        v = -35;
      g.oval(u, v, 9, 9.6, WH, INK, 2.4, 1);
      g.oval(u + Math.sin(time * 5.1) * 4, v + Math.cos(time * 3.7) * 4, 3, 3, INK, "", 0, 1);
      g.path("M-6 -17Q1 -11 9 -18", "", INK, 2.4, 1);
      g.path("M2 -14Q3 -6 7 -9L7 -15Z", "#ff8fa8", "", 0, 1);
    }
    if (this.red > 0.02) for (const x of [-22, 22]) g.oval(x, -17, 5, 2.8, "#ff9db2", "", 0, clamp(this.red, 0, 1));
    this.sheet(g, r, key, grain, "above", 1);
    g.restore();
  }
  // One of its pictures: what is below its eyes, what is above them, or its back. It is copied once. After that it stays as bad
  // as it is.
  sheet(g, r, key, grain, part, alpha) {
    // As far as hats, capes and clouds go, and as far as somebody has drawn. On a hat that sits askew that is further still.
    const [al, at, ar, ab] = artSpan(),
      l = Math.min(-74, al - 18),
      u = Math.min(-150, at - 24),
      dense = Math.max(0.2, grain * this.c.k * 1.2);
    if (g.still(`${key}|${this.i}${part}|${Math.round(dense * 50)}`, l, u, Math.max(74, ar * 1.3 + 24) - l, Math.max(30, ab + 20) - u, dense, alpha)) return;
    const k = dressed.k;
    dressed.k = 1;
    if (part === "above") this.above(g, model(r));
    else this.below(g, model(r), "M" + CUT[this.i].map((p) => p.join(" ")).join("L") + "Z", part === "back");
    dressed.k = k;
    g.stillEnd();
  }
}
const PRINTED = ["below", "above", "back"];
class Chain extends Actor {
  constructor(r, d, n) {
    super(r.m.x, r.fl);
    this.across = r.U; // how wide the screen is
    this.d = d;
    this.dolls = [];
    for (let i = 0; i < n; i++) this.dolls.push(new Doll(i, d));
    this.log = [];
    this.conga = false;
    this.key = copying();
    this.back = true;
    this.made = 0; // how many of their pictures there are
    this.hands = 1; // whether they still hold on to each other
    this.calm = false;
    this.stays = ["held", "drop", "fall", "thrown", "regroup"];
    this.towed = 0; // since when they have been hanging from Tab
    this.after = ""; // see settle()
  }
  // Tab is taken up. They do not let go. The last one does not hold on very well.
  held(r) {
    this.log = this.log.slice(-2);
    const all = this.dolls.filter((p) => p.out > 0.5);
    if (!all.length || this.hands < 1) {
      this.leave(r);
      return;
    }
    for (const p of all) {
      p.y = Math.max(0, p.y + (p.free ? 0 : Math.max(0, p.q.y)));
      p.out = 1;
      p.vx = p.vy = 0;
      p.own = p.gx = 0;
    }
    this.dolls = all;
    this.towed = 0.001;
    this.back = false;
    this.after = "regroup";
    this.y = r.fl;
  }
  // A chain of weights. Each one is pulled by the one before it.
  tow(dt, r) {
    const floor = r.base;
    this.towed += dt;
    this.x = r.m.x;
    this.hand = r.m.y - r.y;
    if (this.y !== r.fl) {
      // Their heights count from where Tab stands.
      for (const p of this.dolls) p.y += this.y - r.fl;
      this.y = r.fl;
    }
    const n = 4,
      h = dt / n,
      low = floor - r.fl;
    let before = { x: r.m.x, y: r.m.y - r.y + 8 };
    for (const p of this.dolls) {
      if (p.solo) {
        this.alone(p, dt, r, low);
        continue;
      }
      const x0 = p.x,
        y0 = p.y,
        len = p.c.gap * 0.86;
      for (let i = 0; i < n; i++) {
        p.vy -= 1500 * h;
        p.vx = clamp(p.vx * (1 - 2.4 * h), -760, 760);
        p.vy = clamp(p.vy * (1 - (p.vy > 0 ? 5 : 1.6) * h), -980, 420);
        p.x += p.vx * h;
        p.y += p.vy * h;
        const dx = p.x - before.x,
          dy = p.y - before.y,
          d = Math.hypot(dx, dy) || 1;
        if (d > len) {
          p.x = before.x + (dx / d) * len;
          p.y = before.y + (dy / d) * len;
          const v = (p.vx * dx + p.vy * dy) / d;
          if (v > 0) {
            p.vx -= (v * dx) / d;
            p.vy -= (v * dy) / d;
          }
        }
        if (p.y < low) {
          p.y = low;
          p.vy = Math.max(0, p.vy);
          p.vx *= 1 - 5 * h;
        }
        // On the ground nobody sits on anybody.
        const gap = p.x - before.x;
        if (p.y <= low + 2 && before.y <= low + 30 && Math.abs(gap) < len * 0.62) p.vx += (Math.sign(gap) || this.d) * 1700 * h;
        p.x = clamp(p.x, 16, r.U - 16);
      }
      p.vx += ((p.x - x0) / dt - p.vx) * 0.5;
      p.vy += ((p.y - y0) / dt - p.vy) * 0.5;
      // Hangs from one hand, or is dragged over the ground.
      const taut = Math.hypot(p.x - before.x, p.y - before.y) > len * 0.9,
        to = taut ? clamp(Math.atan2(before.x - p.x, Math.max(10, before.y - p.y + 24)) * 57.3, -80, 80) : clamp(p.vx * 0.05, -24, 24);
      p.spin += (to - p.spin) * Math.min(1, dt * 9);
      p.squash += (1 - p.squash) * Math.min(1, dt * 9);
      p.q = { b: clamp(p.vx * -0.02, -12, 12), sy: 1 + clamp(p.vy / 4000, -0.1, 0.12), t: 0, y: 0, turn: 0, o: 1.4, c: 0.5, ph: 0, ga: 0, gx: clamp(p.vx / 90, -5, 5) };
      before = p;
    }
    const last = this.dolls[this.dolls.length - 1],
      one = this.dolls[this.dolls.length - 2];
    if (this.dolls.length > 1 && !last.solo && this.towed > 0.55 && (Math.hypot(last.vx, last.vy) > 620 || this.towed > 1.9)) {
      // Rip.
      last.solo = { at: this.age, next: this.age + 1.1, hops: 0, end: this.age + rnd(13, 19) };
      last.vy += 120;
      last.vx *= 1.15;
      S.crush();
      r.burst("bit", 5, () => ({ x: 60 + (last.x + one.x) / 2 - r.m.x, y: 110 - r.fl - this.y + r.fl - (last.y + one.y) / 2 - 26, vx: rnd(-90, 90), vy: rnd(-120, 10), g: 420, vr: rnd(-400, 400), col: pick([WH, "#e6e6ee"]), s: rnd(0.7, 1.2), life: 0.8 }));
    }
  }
  // Nobody tells it what to do now.
  alone(p, dt, r, low) {
    const s = p.solo,
      t = this.age;
    if (p.vy || p.y > low + 0.5) {
      p.vy -= 1300 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 24 || p.x > r.U - 24) {
        p.x = clamp(p.x, 24, r.U - 24);
        p.vx *= -0.5;
      }
      if (!s.hops) p.spin += p.vx * dt * 1.4;
      if (p.y <= low) {
        p.y = low;
        p.squash = 0.6;
        S.pat();
        if (p.vy < -260) {
          p.vy *= -0.4;
          p.vx *= 0.6;
        } else p.vy = p.vx = 0;
      }
    } else {
      p.y = low;
      p.spin += (Math.round(p.spin / 360) * 360 - p.spin) * Math.min(1, dt * 10);
    }
    p.squash += (1 - p.squash) * Math.min(1, dt * 8);
    p.q = { b: 0, sy: 1, t: 0, y: 0, turn: s.turn || 0, o: s.hops ? 1.1 : 1.5, c: 0.5, ph: 0, ga: 0, gx: p.gx };
    if (s.turn) s.turn = Math.max(0, s.turn - dt * 3);
    p.own += ((s.mood === "dance" ? 1 : 0.15) - p.own) * Math.min(1, dt * 6);
    if (t < s.next || p.vy || this.leaving) return;
    s.hops++;
    // Looks, hops about, dances, spins, jumps after Tab.
    s.mood = t > s.end ? "off" : s.hops === 1 ? "look" : pick(["hop", "hop", "dance", "spin", "jump", "look"]);
    const d = r.m.x > p.x ? 1 : -1;
    s.next = t + rnd(0.5, 1.1);
    if (s.mood === "look") p.gx = (Math.random() < 0.6 ? d : -d) * 8;
    if (s.mood === "dance") s.next = t + 1.7;
    if (s.mood === "spin") {
      s.turn = 2;
      p.vy = 210;
    }
    if (s.mood === "hop") {
      p.gx = 6 * (s.way = Math.random() < 0.25 ? -(s.way || d) : s.way || -d);
      p.vy = rnd(200, 320);
      p.vx = s.way * rnd(70, 170);
      s.next = t + rnd(0.15, 0.5);
    }
    if (s.mood === "jump") {
      p.gx = 6 * d;
      p.vy = rnd(380, 520);
    }
    if (s.mood === "off") {
      // Has seen enough of the world: folds itself up small.
      s.end = 1e9;
      s.next = 1e9;
      p.vy = 260;
      p.gone = true;
    }
  }
  // Where a copy belongs, seen from Tab.
  place(i) {
    let x = 0;
    for (let n = 0; n <= i; n++) x += COPY[n].gap;
    return x * this.d;
  }
  // What Tab did that long ago.
  then(late) {
    const t = Clock.now - late * 1000;
    for (let i = this.log.length - 1; i >= 0; i--) if (this.log[i].at <= t) return this.log[i];
    return this.log[0];
  }
  step(dt, r) {
    const v = r.v;
    this.dolls = this.dolls.filter((p) => !p.gone || (p.out -= dt * 1.6) > 0.05);
    if (this.towed && !this.leaving) {
      this.tow(dt, r);
      if (!this.dolls.length) this.gone = true;
      return;
    }
    this.x = r.m.x;
    this.y = r.fl;
    this.log.push({ at: Clock.now, x: r.m.x, b: v.b, sy: v.sy, t: v.t, y: r.m.y - r.y, turn: r.m.turn, o: ((v.oL + v.oR) / 2) * v.lid, c: v.c, ph: r.ph, ga: v.ga, gx: v.gx });
    while (this.log.length > 2 && this.log[1].at < Clock.now - 4200) this.log.shift();
    for (const p of this.dolls) {
      const q = this.then(p.c.late);
      p.q = q;
      if (p.vy || p.y > 0) {
        p.vy -= 900 * dt;
        p.y += p.vy * dt;
        if (p.y <= 0) {
          p.y = 0;
          p.vy = this.leaving ? 0 : -p.vy * 0.3;
          if (Math.abs(p.vy) < 60) p.vy = 0;
          p.squash = 0.75;
        }
      }
      p.squash += (1 - p.squash) * Math.min(1, dt * 9);
      if (p.free && !this.leaving) continue;
      if (this.leaving) {
        // Nobody holds them any more: they sail down like leaves.
        p.x += Math.sin(this.age * 5 + p.i) * 60 * dt + this.d * 30 * dt;
        p.y = Math.max(0, p.y - 60 * dt);
        p.spin += Math.sin(this.age * 4 + p.i * 2) * 160 * dt;
        p.out -= dt * 1.1;
        continue;
      }
      const home = this.place(p.i) * p.out,
        at = this.conga ? q.x + this.place(p.i) * 0.96 : r.m.x + home;
      const k = this.conga ? 1 - Math.exp(-dt / (0.05 + p.i * 0.05)) : 1 - Math.exp(-dt / 0.05);
      p.x += (at - p.x) * (p.out < 0.98 ? 1 : k);
    }
    if (this.leaving && this.dolls.every((p) => p.out <= 0)) this.gone = true;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.hands = 0;
    if (!this.towed) for (const p of this.dolls) p.y = Math.max(p.y, p.q.y);
    this.towed = 0;
  }
  size(r) {
    let l = 40,
      e = 40,
      u = 190,
      b = 20;
    // With what they have on, and what is drawn on them, they are a little larger.
    const [al, at, ar, ab] = artSpan(),
      wide = Math.max(68, 10 - al, 10 + ar),
      tall = Math.max(r.hat.kind ? 138 : 92, 14 - at);
    for (const p of this.dolls) {
      const k = p.c.k,
        // Upside down, all of that is somewhere else.
        round = Math.hypot(wide, tall - 34) * k,
        over = Math.abs(p.spin) > 4 || p.own > 0.1,
        side = over ? Math.max(round, wide * k) : (wide * 1.15 + (tall - 92) * 0.8) * k + 8;
      l = Math.max(l, this.x - p.x + side);
      e = Math.max(e, p.x - this.x + side);
      u = Math.max(u, this.up(p) + (over ? 34 * k + round : tall * k * 1.12) + 10);
      b = Math.max(b, (over ? round - 34 * k : ab * k) + 20 - p.y);
    }
    // One that runs away over the edge of the screen is not drawn out there.
    return [Math.min(l, Math.max(40, this.x - 15)), b, Math.min(e, Math.max(40, this.across - this.x - 15)), u];
  }
  up(p) {
    // How high it jumps, when Tab jumps.
    if (this.towed) return p.y;
    return p.y + Math.max(0, p.q.y) * [1, 0.8, 0.45, 1.25, 0.15][p.i] * (1 - p.own);
  }
  paint(g, r) {
    const grain = g.grain();
    // While Tab is still busy with the scissors: one picture at a time.
    if (this.made < this.dolls.length * 3 && !this.leaving) {
      this.dolls[Math.floor(this.made / 3)].sheet(g, r, this.key, grain, PRINTED[this.made % 3], 0);
      this.made++;
    }
    // Seen edge on, a body ends nearer to its middle, and so does its hand.
    const wide = (q) => Math.abs(Math.cos(q.turn * Math.PI)),
      own = this.log[this.log.length - 1];
    let px = this.x,
      py = own ? Math.max(0, own.y) : 0,
      pw = own ? wide(own) : 1;
    for (const p of this.dolls) {
      const y = this.up(p);
      if (this.towed && !p.solo && p.out > 0.5) {
        // Pulled tight, from middle to middle. The bodies are drawn over it.
        const a = [px - this.x, -(p === this.dolls[0] ? own ? own.y : 0 : py) - 30],
          e = [p.x - this.x, -y - 26];
        if (p === this.dolls[0]) a[1] = -(this.hand || 0) - 34;
        const rope = `M${f1(a[0])} ${f1(a[1])}L${f1(e[0])} ${f1(e[1])}`;
        g.path(rope, "", rimOf(), 11 - p.i, 1);
        g.path(rope, "", paperOf() || p.c.col, 7.5 - p.i, 1);
      } else if (this.hands && !this.towed && !p.free && p.out > 0.5) {
        // Little bridges of paper from hand to hand.
        const a = px + this.d * 26 * pw - this.x,
          e = p.x - this.d * 24 * wide(p.q) - this.x;
        const bridge = `M${f1(a)} ${f1(-30 - py)}Q${f1((a + e) / 2)} ${f1(-24 - (py + y) / 2 + p.i * 2)} ${f1(e)} ${f1(-26 * p.c.k - y)}`;
        g.path(bridge, "", rimOf(), 11 - p.i, 1);
        g.path(bridge, "", paperOf() || p.c.col, 7.5 - p.i, 1);
      }
      px = p.x;
      py = y;
      pw = p.q ? wide(p.q) : 1;
    }
    for (const p of this.dolls) {
      g.save();
      g.move(p.x - this.x, -this.up(p));
      p.paint(g, this.age + p.i, r, this.key, grain);
      g.restore();
    }
  }
}
// Everybody looks at that one.
function stare(r, ch, p) {
  for (const o of ch.dolls) if (o !== p) o.gx = p.x > o.x ? 7 : -7;
  r.to({ gx: p.x > r.m.x ? 8 : -8 });
}
const LINE = {
  // One jump, and it goes down the line. What arrives at the end is something else.
  *wave(r, ch) {
    for (let k = 0; k < 2; k++) {
      r.to({ sy: 0.78, oL: 1.2, oR: 1.2 }, 1.5);
      yield r.w8(130);
      r.to({ sy: 1.08 });
      r.jump(310);
      yield r.w8(900);
    }
    const p = ch.dolls[ch.dolls.length - 1];
    yield r.w8(700);
    // Now? Now!
    p.vy = 420;
    const s = slide(r, p, "spin", p.spin + 340, 900);
    stare(r, ch, p);
    yield s;
    p.spin = 0;
    p.squash = 0.4;
    yield r.w8(500);
    yield slide(r, p, "red", 1, 250);
    r.to({ oL: 0.45, oR: 0.45 });
    yield r.w8(900);
    slide(r, p, "red", 0, 900);
    for (const o of ch.dolls) o.gx = 0;
    r.to({ gx: 0, oL: 1, oR: 1 });
  },
  // Rehearsed for weeks.
  *dance(r, ch) {
    const beat = 260;
    for (let n = 0; n < 2; n++) {
      for (const [goals, v, spin] of [[{ b: 15 }], [{ b: -15 }], [{ b: 15, sy: 0.8 }], [{ b: -15, sy: 1.15 }], [{ b: 0, sy: 0.7 }], [{ sy: 1.1 }, 240], [{ t: 12 }], [{ t: -12 }], [{ t: 0 }, 0, 1]]) {
        r.to(goals, 1.4);
        if (v) r.jump(v);
        if (spin) {
          yield turn(r, 2, beat * 2);
          r.m.turn = 0;
        }
        if (Math.random() < 0.4) r.fx("note", { x: rnd(20, 100), y: 34, vy: -28, sway: 5, s: 0.9, life: 1.1 });
        yield r.w8(beat);
      }
      const last = ch.dolls[ch.dolls.length - 1];
      if (n === 0) last.own = 1;
    }
    // Tada.
    r.to({ oL: 0, oR: 0, c: -1, ear: 1.2, sy: 1.08, ay: -10, ey: -8 });
    yield r.w8(900);
    for (const p of ch.dolls) p.own = 0;
    r.to({ oL: 1, oR: 1, ay: 0, ey: 0, sy: 1 });
    yield r.w8(400);
  },
  // Everybody holds on to the one in front.
  *conga(r, ch) {
    const a = r.m.x,
      last = ch.dolls[ch.dolls.length - 1],
      to = clamp(a - ch.d * 210, r.lo, r.hi);
    if (Math.abs(to - a) < 90) return;
    ch.conga = true;
    for (let i = 0; i < 2; i++) r.fx("note", { x: 60 + i * 30, y: 34, vy: -28, sway: 5, s: 1, life: 1.2 });
    yield go(r, to, { v: 78, rate: 10, lean: 7, ear: 0.9 });
    yield r.w8(300);
    // The last one has lost touch, looks the other way, and then has to hurry.
    last.gx = 8 * ch.d;
    yield r.w8(500);
    last.gx = -8 * ch.d;
    last.vy = 200;
    yield r.w8(300);
    last.gx = 0;
    r.to({ gx: 6 * ch.d });
    yield r.w8(500);
    ch.conga = false;
    yield go(r, a, { v: 95, rate: 11, lean: 6 });
  },
  // Please hold still. Please.
  *photo(r, ch) {
    r.to({ sy: 1.06, ear: 1, oL: 1.1, oR: 1.1, c: -1 });
    for (const p of ch.dolls) p.gx = 0;
    yield r.w8(800);
    for (const p of ch.dolls.slice(2)) {
      p.vy = rnd(80, 200);
      p.gx = rnd(-8, 8);
      p.eye = rnd(0, 0.8);
      yield r.w8(160);
    }
    r.fx("boom", { x: 60, y: -30, vy: 0, s: 0.7, grow: 2.2, life: 0.16 });
    yield r.w8(260);
    for (const p of ch.dolls) p.eye = 1;
    r.to({ oL: 0.5, oR: 1.2, gx: 6 * ch.d, c: 0.5 });
    yield r.w8(900);
    r.to({ oL: 1, oR: 1, gx: 0, sy: 1 });
  },
};
// They have come down somewhere. One after the other they come home, the last one when it feels like it.
CLIPS.regroup = function* (r) {
  const ch = waiting(r);
  if (!ch || !(ch instanceof Chain)) return;
  ch.after = "";
  const all = ch.dolls.slice(),
    hop = function* (p, x, up = 200) {
      const x0 = p.x,
        y0 = p.y,
        far = Math.abs(x - x0),
        n = Math.max(1, Math.round(far / 62));
      p.vx = p.vy = 0;
      p.gx = 6 * (Math.sign(x - x0) || 1);
      for (let i = 1; i <= n && !ch.gone; i++) {
        const a = mix(x0, x, (i - 1) / n),
          b = mix(x0, x, i / n),
          ya = mix(y0, 0, (i - 1) / n),
          yb = mix(y0, 0, i / n);
        yield r.fn("slide" + (tweens = (tweens + 1) % 1000), up, (q) => {
          p.x = mix(a, b, q);
          p.y = mix(ya, yb, q) + Math.sin(q * Math.PI) * (26 + Math.abs(yb - ya) * 0.3);
        });
        p.squash = 0.72;
        S.pat();
      }
    };
  // Everybody still there?
  r.to({ oL: 1.3, oR: 1.3, ear: 1, gx: 0 });
  yield r.w8(250);
  for (const p of all) {
    p.vx = p.vy = 0;
    if (!p.solo) slide(r, p, "spin", Math.round(p.spin / 360) * 360, 260);
    if (!p.solo && p.y > ch.y * 0 + (r.base - r.fl) + 1) slide(r, p, "y", r.base - r.fl, 260, inn);
  }
  for (const p of all) {
    watch(r, p.x, r.base + 40);
    yield r.w8(230);
  }
  ch.hands = 0;
  for (const p of all) {
    if (p.solo && !p.gone) {
      // It was having such a good time.
      if (Math.random() < 0.4 && ch.dolls.includes(p)) {
        r.to({ gx: 8 * Math.sign(p.x - r.m.x), ear: 1.2, oL: 1.2, oR: 1.2 });
        for (let i = 0; i < 3; i++) {
          r.to({ ex: i % 2 ? 10 : -8, ey: -12 });
          yield r.w8(190);
        }
        r.to({ ex: 0, ey: 0 });
        // No, thank you. It stays out, as long as it likes.
        p.gx = -8 * Math.sign(p.x - r.m.x);
        p.solo.next = ch.age + 0.4;
        p.solo.end = Math.min(p.solo.end, ch.age + rnd(5, 8));
        yield* until(r, () => !ch.dolls.includes(p), 11000);
        r.to({ oL: 0.6, oR: 0.6, gx: 0 });
        yield r.w8(500);
        continue;
      }
      p.solo.next = 1e9;
      r.to({ brow: 0.8, gx: 8 * Math.sign(p.x - r.m.x) });
      yield r.w8(450);
      r.to({ brow: 0 });
    }
    if (!ch.dolls.includes(p) || p.gone) continue;
    p.own = 0;
    p.spin = Math.round(p.spin / 360) * 360;
    yield* hop(p, r.m.x + 34 * (Math.sign(p.x - r.m.x) || 1), p.solo ? 130 : 170);
    slide(r, p, "x", r.m.x, 120);
    yield slide(r, p, "out", 0, 130, inn);
    p.gone = true;
    r.kick({ sy: -2.6, b: p.i % 2 ? 50 : -50 });
    r.m.qx = Math.min(1.32, r.m.qx + 0.07);
    S.pat();
  }
  ch.gone = true;
  r.m.qv = 110;
  r.tw("qx", 1, 700);
  r.to({ oL: 0, oR: 0, c: -1, gx: 0, gy: 0, ear: 1 });
  yield r.w8(700);
};
CLIPS.twins = function* (r) {
  if (r.win && r.hi - r.lo < 190) yield CLIPS.hopdown(r);
  // Walks to where there is room for all of them.
  const need = 383 + 30,
    d = freeSide(r);
  const at = d > 0 ? Math.max(r.lo, Math.min(r.m.x, r.hi - need)) : Math.min(r.hi, Math.max(r.m.x, r.lo + need));
  if (Math.abs(at - r.m.x) > 8) yield go(r, at);
  let n = 0;
  for (let x = 24; n < 5 && x + COPY[n].gap < roomAt(r, d) + 30; n++) x += COPY[n].gap;
  if (n < 2) {
    yield CLIPS.walk(r);
    return;
  }
  // Pleats itself, and cuts.
  const ch = enter(r, new Chain(r, d, n));
  r.to({ gx: 5 * d, gy: 6, oL: 0.9, oR: 0.9 });
  yield r.w8(400);
  r.m.qv = 110;
  for (const q of [0.76, 0.55, 0.36]) {
    S.fold();
    r.kick({ sy: 1.5 });
    yield r.tw("qx", q, 130, out);
    yield r.w8(90);
  }
  r.squeeze = true;
  for (let i = 0; i < 6; i++) {
    r.burst("bit", 3, () => ({ x: rnd(48, 72), y: rnd(40, 100), vx: rnd(-120, 120), vy: rnd(-110, 0), g: 520, vr: rnd(-400, 400), col: scraps(WH, SH, FO), s: rnd(0.8, 1.6), life: 0.7 }));
    r.kick({ t: i % 2 ? 50 : -50 });
    yield r.w8(110);
  }
  r.squeeze = false;
  ch.log = [];
  r.to({ oL: 1.3, oR: 1.3, gx: 8 * d, ear: 1, gy: 0 });
  r.tw("qx", 1, 320, spring2);
  // One after the other, each one out of the one before.
  for (const p of ch.dolls) {
    p.squash = 0.5;
    slide(r, p, "out", 1, 260 + p.i * 70, p.i > 2 ? ease : spring2);
    S.fold();
    yield r.w8(p.i > 2 ? 330 : 190);
    if (p.i === 4) {
      // The last one needs a moment.
      yield r.w8(350);
      r.burst("puff", 2, () => ({ x: 60 + p.x - r.m.x, y: 96, vx: rnd(-40, 40), vy: -20, s: 0.7, grow: 0.4, life: 0.6 }));
    }
  }
  yield r.w8(500);
  // Looks along the line. Nods. Nods. Frowns. Oh dear.
  for (const p of ch.dolls) {
    r.to({ gx: (4 + p.i) * d, b: (2 + p.i * 2) * d, oL: p.i < 2 ? 1 : 1 + p.i * 0.12, oR: p.i < 2 ? 1 : 1 - p.i * 0.1, brow: p.i > 2 ? 0.7 : 0 });
    p.gx = -6 * d;
    if (p.i < 2) r.kick({ sy: -2 });
    yield r.w8(380);
  }
  yield r.w8(400);
  // What is that one wearing? Is its own still what it was? It is.
  if (r.hat.kind && n > 3) {
    r.to({ gx: -2 * d, gy: -8, b: 0, oL: 1.3, oR: 1.3, brow: -0.4 });
    yield r.w8(420);
    r.hat.vy = -170;
    r.hat.vx = 30 * d;
    S.pat();
    r.kick({ sy: 1.6 });
    yield r.w8(450);
    r.to({ gx: 0, gy: 0, oL: 0, oR: 0, c: 0.6, brow: 0 });
    yield r.w8(520);
  }
  r.to({ gx: 0, b: 0, oL: 1, oR: 1, brow: 0 });
  for (const p of ch.dolls) p.gx = 0;
  const acts = Object.keys(LINE).sort(() => Math.random() - 0.5);
  for (const a of acts.slice(0, pick([2, 3]))) {
    yield* LINE[a](r, ch);
    yield r.w8(450);
  }
  // Back they go.
  r.to({ oL: 0.8, oR: 0.8, ear: 0.9 });
  r.kick({ b: -80 * d });
  yield r.w8(300);
  ch.hands = 0;
  const last = ch.dolls[ch.dolls.length - 1],
    rebel = Math.random() < 0.45;
  for (const p of ch.dolls.slice().reverse()) {
    if (p === last && rebel) continue;
    yield slide(r, p, "out", 0, 210, inn);
    r.kick({ sy: -2.4, b: -50 * d });
    r.m.qx = Math.min(1.32, r.m.qx + 0.07);
    S.pat();
  }
  r.tw("qx", 1, 900);
  if (rebel) {
    // That one has other plans.
    last.free = true;
    last.own = 0.6;
    last.gx = 8 * d;
    r.to({ gx: 8 * d, oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    last.vy = 180;
    yield r.w8(350);
    if (Math.random() < 0.5) {
      // Freedom!
      const end = d > 0 ? Math.min(r.U + 60, last.x + 620) : Math.max(-60, last.x - 620);
      slide(r, last, "x", end, Math.abs(end - last.x) * 6.5, lin);
      for (let i = 0; i < 14 && Math.abs(end - last.x) > 30; i++) {
        last.vy = rnd(90, 230);
        last.squash = 0.7;
        watch(r, last.x, r.fl + 30);
        yield r.w8(260);
      }
      slide(r, last, "out", 0, 500);
      r.to({ ear: 1, oL: 1, oR: 1 });
      // Waves after it.
      for (let i = 0; i < 4; i++) {
        r.to({ ex: i % 2 ? 9 : -6, ey: -10 });
        yield r.w8(190);
      }
      r.to({ ex: 0, ey: 0 });
    } else {
      // Has to be fetched.
      r.to({ brow: 1, oL: 0.7, oR: 0.7 });
      yield go(r, clamp(last.x - 60 * d, r.lo, r.hi), { v: 190, rate: 18, lean: 8 });
      for (let i = 0; i < 2; i++) {
        last.vy = 240;
        const to = clamp(last.x + 70 * d, 30, r.U - 30);
        slide(r, last, "x", to, 380);
        yield r.w8(430);
        yield go(r, clamp(last.x - 58 * d, r.lo, r.hi), { v: 230, rate: 20, lean: 9 });
      }
      last.gx = -8 * d;
      yield r.w8(350);
      r.to({ sy: 0.8 });
      r.jump(200);
      yield r.tw("x", clamp(last.x - 10 * d, r.lo, r.hi), 240);
      slide(r, last, "x", r.m.x, 120);
      yield slide(r, last, "out", 0, 160);
      r.to({ brow: 0, sy: 1 });
      r.tw("qx", 1.2, 80).then(() => r.tw("qx", 1, 500));
      r.kick({ sy: -4 });
    }
  }
  ch.gone = true;
  r.to({ oL: 0, oR: 0, c: 0.7, sy: 0.92, gx: 0, b: 0 });
  yield r.w8(350);
  // Excuse me.
  r.to({ oL: 1.4, oR: 1.4, sy: 1.1 });
  r.burst("bit", 4, () => ({ x: 60, y: 80, vx: rnd(-90, 90), vy: rnd(-190, -90), g: 420, vr: rnd(-300, 300), col: scraps(WH, FO), s: 1.4, life: 0.9 }));
  yield r.w8(600);
};

// ---- drawings on its face ----

const line = (...p) => p;
const ring = (x, y, rx, ry = rx, a = 0, b = 360) => Array.from({ length: 19 }, (_, i) => [x + Math.cos(((a + ((b - a) * i) / 18) * Math.PI) / 180) * rx, y + Math.sin(((a + ((b - a) * i) / 18) * Math.PI) / 180) * ry]);
const curve = (a, c, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [(1 - i / n) ** 2 * a[0] + 2 * (1 - i / n) * (i / n) * c[0] + (i / n) ** 2 * b[0], (1 - i / n) ** 2 * a[1] + 2 * (1 - i / n) * (i / n) * c[1] + (i / n) ** 2 * b[1]]);
const PENCIL = "#3c3a55";
// Strokes: points, width, colour. after: what it does with its new face.
const DOODLE = {
  moustache: {
    strokes: [
      [curve([60, 95], [48, 104], [36, 97]).concat(curve([36, 97], [29, 92], [31, 87], 6)), 4.6],
      [curve([60, 95], [72, 104], [84, 97]).concat(curve([84, 97], [91, 92], [89, 87], 6)), 4.6],
    ],
    *after(r) {
      // Monsieur.
      r.to({ oL: 0.7, oR: 1.15, sy: 1.1, b: -5, ear: 0.2 });
      yield r.w8(900);
      for (const s of [-1, 1]) {
        r.to({ [s < 0 ? "lx" : "rx"]: 6 * s, [s < 0 ? "ly" : "ry"]: -14, gx: 5 * s, gy: 5 });
        yield r.w8(330);
        r.to({ lx: 0, ly: 0, rx: 0, ry: 0 });
        yield r.w8(160);
      }
      r.to({ oL: 0, oR: 0, c: 0.5, b: 22, sy: 0.92, gx: 0, gy: 0 }, 0.7);
      yield r.w8(700);
      r.to({ b: -4, sy: 1.06, oL: 0.8, oR: 0.8 }, 0.7);
      yield r.w8(600);
    },
  },
  pirate: {
    strokes: [
      [line([27, 58], [38, 70], [46, 76]), 2.6],
      [ring(46, 83, 11, 11), 3],
      [[[39, 78], [53, 78], [38, 82], [54, 82], [38, 86], [54, 86], [40, 90], [52, 90]], 4.6],
      [line([55, 77], [72, 58], [84, 50]), 2.6],
      [line([66, 98], [80, 94]), 2.4],
      [line([70, 93], [72, 101]), 2],
      [line([75, 92], [77, 99]), 2],
    ],
    *after(r) {
      r.to({ oR: 1.2, brow: 0.8, sy: 1.08, b: 6 });
      yield r.w8(500);
      // A wooden leg.
      const x = r.m.x,
        d = freeSide(r);
      for (let i = 0; i < 4; i++) {
        r.to({ ly: -14, t: 7 });
        yield r.tw("x", clamp(x + 18 * (i + 1) * d, r.lo, r.hi), 190);
        r.to({ ly: 0, t: -3 });
        r.kick({ sy: -2.5 });
        S.pat();
        yield r.w8(170);
      }
      r.to({ t: 0, gx: 8 * d, gy: -4, ear: 1.1 });
      yield r.w8(900);
      r.to({ gx: -8 * d });
      yield r.w8(700);
      r.to({ brow: 0 });
    },
  },
  cat: {
    strokes: [
      [[[56, 92], [64, 92], [60, 97], [56, 92]], 3.4, "#ff7d9a"],
      [curve([60, 97], [56, 104], [51, 100], 6), 2.4],
      [curve([60, 97], [64, 104], [69, 100], 6), 2.4],
      [line([42, 93], [25, 89]), 2],
      [line([42, 97], [26, 98]), 2],
      [line([78, 93], [95, 89]), 2],
      [line([78, 97], [94, 98]), 2],
      [line([31, 44], [36, 36], [42, 44]), 2.6],
    ],
    *after(r) {
      r.to({ sy: 0.8, lx: -9, rx: 9, oL: 0.6, oR: 0.6, b: 0 }, 0.7);
      yield r.w8(400);
      // Washes behind its ear.
      for (let i = 0; i < 5; i++) {
        r.to({ rx: 4, ry: i % 2 ? -40 : -24, ear: 0.2, oL: 0, oR: 0, c: -0.8 });
        yield r.w8(200);
      }
      r.to({ rx: 0, ry: 0, lx: 0 });
      yield r.w8(200);
      // There was a mouse.
      const d = freeSide(r);
      r.to({ gx: 8 * d, gy: 4, oL: 1.4, oR: 1.4, sy: 0.72, ear: 1 });
      for (let i = 0; i < 6; i++) {
        r.kick({ bum: i % 2 ? 110 : -110 });
        yield r.w8(80);
      }
      r.to({ sy: 1.1 });
      r.jump(230);
      yield r.tw("x", clamp(r.m.x + 85 * d, r.lo, r.hi), 330);
      r.to({ sy: 0.7, gy: 7 });
      yield r.w8(500);
      r.to({ sy: 1, oL: 1, oR: 1, gx: 0, gy: 0 });
    },
  },
  glasses: {
    strokes: [
      [ring(46, 82, 13, 13), 2.8],
      [ring(74, 82, 13, 13), 2.8],
      [curve([59, 81], [60, 78], [61, 81], 4), 2.8],
      [line([33, 80], [26, 76]), 2.4],
      [line([87, 80], [94, 76]), 2.4],
    ],
    *after(r) {
      // Professor Tab knows something.
      r.to({ oL: 0.75, oR: 0.75, sy: 1.08, ear: 1 });
      yield r.w8(600);
      for (let i = 0; i < 3; i++) {
        r.to({ ey: -16, ex: 3, b: 4, gx: 4 });
        yield r.w8(230);
        r.to({ ey: -4, b: 0 });
        yield r.w8(200);
      }
      r.to({ oL: 1.3, oR: 1.3, sy: 1.1 });
      yield* lightUp(r, { quick: 1 });
      yield r.w8(1100);
      r.to({ oL: 0.6, oR: 1, gy: -6 });
      yield* lightOff(r);
      yield r.w8(700);
    },
  },
  tattoo: {
    strokes: [
      [curve([79, 103], [66, 93], [72, 88], 8).concat(curve([72, 88], [77, 85], [79, 91], 6)), 2.6, "#e8577a"],
      [curve([79, 103], [92, 93], [86, 88], 8).concat(curve([86, 88], [81, 85], [79, 91], 6)), 2.6, "#e8577a"],
      [line([66, 99], [92, 89]), 2],
      [line([92, 89], [88, 88], [92, 89], [91, 93]), 2],
    ],
    *after(r) {
      // Did not hurt at all.
      r.squeeze = true;
      r.kick({ b: 120 });
      yield r.w8(450);
      r.squeeze = false;
      r.to({ oL: 0.6, oR: 0.6, brow: 0.6 });
      for (const s of [1, -1, 1]) {
        r.to({ b: 9 * s, sy: 1.1, rx: 9, lx: -9, ay: s < 0 ? -12 : 0, ey: s > 0 ? -12 : 0 });
        for (let i = 0; i < 4; i++) {
          r.kick({ bum: i % 2 ? 60 : -60 });
          yield r.w8(90);
        }
      }
      r.to({ b: 0, sy: 1, rx: 0, lx: 0, ay: 0, ey: 0, brow: 0 });
      yield* swagger(r, 0.5);
    },
  },
  beard: {
    strokes: [
      [Array.from({ length: 23 }, (_, i) => [30 + i * 2.75, i % 2 ? 107 - Math.abs(i - 11) * 0.9 : 94 - Math.abs(i - 11) * 0.35]), 3.6, "#a7abc6"],
      [curve([38, 69], [45, 64], [54, 70], 6), 3.6, "#a7abc6"],
      [curve([66, 70], [75, 64], [82, 69], 6), 3.6, "#a7abc6"],
    ],
    *after(r) {
      // A wizard. The spell is somewhat bigger than expected.
      r.to({ oL: 0.55, oR: 0.55, sy: 0.96, ear: 1 });
      yield r.w8(600);
      for (let i = 0; i < 6; i++) {
        r.to({ ex: Math.cos(i) * 10, ey: Math.sin(i) * 10 - 6 });
        r.fx("twinkle", { x: 98 + Math.cos(i) * 12, y: 24 + Math.sin(i) * 12, vy: -8, s: 0.8, life: 0.6 });
        yield r.w8(130);
      }
      r.to({ ex: 14, ey: 6, oL: 1.3, oR: 1.3, sy: 1.1 });
      r.fx("boom", { x: 118, y: 60, vy: 0, s: 0.8, grow: 0.9, life: 0.34 });
      r.burst("puff", 6, () => ({ x: 112 + rnd(-14, 14), y: rnd(40, 80), vx: rnd(-40, 60), vy: rnd(-60, -10), s: rnd(0.7, 1.3), grow: 0.5, life: rnd(0.6, 1) }));
      r.burst("twinkle", 5, () => ({ x: 112 + rnd(-30, 30), y: rnd(20, 90), vy: -10, s: rnd(0.5, 1), life: rnd(0.5, 1) }));
      r.kick({ b: -190 });
      r.tw("soot", 0.5, 80);
      yield r.w8(500);
      r.tw("soot", 0, 1300);
      r.to({ ex: 0, ey: 0, oL: 1.4, oR: 1.4, sy: 0.9 });
      yield r.w8(900);
      r.to({ oL: 0.7, oR: 0.7, gx: -6 });
      yield r.w8(500);
      r.to({ gx: 6 });
      yield r.w8(500);
      r.to({ gx: 0, sy: 1 });
    },
  },
  game: {
    // Noughts and crosses, against itself.
    strokes: [
      [line([41, 39], [41, 63]), 2],
      [line([49, 39], [49, 63]), 2],
      [line([33, 47], [57, 47]), 2],
      [line([33, 55], [57, 55]), 2],
    ],
    *after(r, draw) {
      const cell = (n) => [37 + (n % 3) * 8, 43 + Math.floor(n / 3) * 8],
        x = (n) => {
          const [a, b] = cell(n);
          return [[line([a - 2.6, b - 2.6], [a + 2.6, b + 2.6]), 2, "#e8577a"], [line([a + 2.6, b - 2.6], [a - 2.6, b + 2.6]), 2, "#e8577a"]];
        },
        o = (n) => [[ring(...cell(n), 2.8), 2, "#4f74e8"]];
      const wins2 = Math.random() < 0.5;
      for (const [k, n] of (wins2 ? [[x, 4], [o, 0], [x, 2], [o, 6], [x, 3], [o, 5], [x, 1], [o, 7], [x, 8]] : [[x, 4], [o, 0], [x, 8], [o, 2], [x, 6]]).entries()) {
        r.to(k % 2 ? { oL: 1.1, oR: 0.6, gx: -4, gy: -6 } : { oL: 0.6, oR: 1.1, gx: -6, gy: -6 });
        yield r.w8(240);
        yield* draw(n[0](n[1]));
      }
      if (wins2) {
        // Nobody has won. How can that be?
        r.to({ oL: 0.5, oR: 0.5, gx: 0, gy: 0, brow: 1 });
        yield r.w8(900);
        yield* tremble(r, 6);
      } else {
        yield* draw([[line([59, 37], [31, 65]), 2.6, "#e8577a"]]);
        // Won! Lost!
        r.to({ oL: 0, oR: 0, c: -1 });
        r.jump(230);
        yield r.w8(600);
        r.to({ c: 0.8, sy: 0.84, b: -8 });
        sweat(r, -1);
        yield r.w8(1100);
      }
      r.to({ brow: 0, sy: 1, b: 0, oL: 1, oR: 1 });
    },
  },
  third: {
    // A third eye. It does not stay a drawing.
    strokes: [
      [curve([46, 56], [60, 42], [74, 56], 12), 2.6],
      [curve([46, 56], [60, 66], [74, 56], 12), 2.6],
      [ring(60, 55, 5, 5), 3],
      [[[57, 53], [63, 55], [57, 57]], 4],
    ],
    *after(r) {
      r.to({ gy: -8, oL: 1.1, oR: 1.1 });
      yield r.w8(700);
      r.ink.alive = true;
      r.to({ gy: -3, oL: 1.5, oR: 1.5, sy: 1.1 });
      yield r.w8(700);
      for (const s of [1, -1, 1]) {
        r.ink.look = 5 * s;
        yield r.w8(260);
        r.to({ gx: 7 * s });
        yield r.w8(380);
      }
      r.ink.look = 0;
      r.ink.wink = 1;
      yield r.w8(240);
      r.ink.wink = 0;
      r.to({ gx: 0, sy: 0.88 });
      yield* tremble(r, 8);
      r.ink.alive = false;
    },
  },
};
// Points close together, so that the rubber can take them away one by one.
function stroke([pts, w, c = PENCIL]) {
  const p = [];
  pts.forEach((a, i) => {
    const b = pts[i + 1];
    if (!b) {
      p.push([a[0], a[1], true]);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6));
    for (let k = 0; k < n; k++) p.push([mix(a[0], b[0], k / n) + rnd(-0.35, 0.35), mix(a[1], b[1], k / n) + rnd(-0.35, 0.35), true]);
  });
  return { p, w, c, n: 0 };
}
function pencil(g) {
  g.path("M0 0L-3.4 -8V-33H3.4V-8Z", "#8296f2", "#8296f2", 3.6, 1);
  g.path("M0 0L-3.4 -8H3.4Z", "#ffe0b5", "", 0, 1);
  g.path("M0 0L-1.3 -3H1.3Z", PENCIL, "", 0, 1);
  g.path("M-3.4 -8H3.4V-33H-3.4Z", "#ffd84d", "", 0, 1);
  g.path("M-1 -8V-33", "", "#ffe98f", 1.6, 1);
  g.path("M-3.4 -33H3.4V-36H-3.4Z", "#b9c0da", "", 0, 1);
  g.path("M-3.4 -36H3.4V-39Q3.4 -42 0 -42Q-3.4 -42 -3.4 -39Z", "#ff8fa8", "", 0, 1);
}
// It is interrupted while it draws. The pencil flies.
function flingPencil(r) {
  const t = r.ink.tool,
    d = t.x > 60 ? 1 : -1;
  r.flung.push({ what: "pencil", thing: THINGS.pencil, m: {}, x: r.m.x + r.inward - 60 + t.x + 10, y: r.oy() + t.y - 16, rot: t.a, k: 1, vx: d * rnd(90, 220), vy: rnd(-430, -280), vr: d * rnd(300, 700), end: "bounce", age: 0, hits: 0, rest: 0, gone: 1 });
}
function paintInk(r, g, W) {
  const k = r.ink,
    P = ([x, y]) => {
      const [u, v] = W(x, y, 0, 1);
      return f1(u) + " " + f1(v);
    };
  for (const s of k.s) {
    let d = "",
      on = false;
    for (let i = 0; i < s.n; i++) {
      const q = s.p[i];
      if (q[2]) d += (on ? "L" : "M") + P([q[0] + (k.alive && s === k.s[2] ? k.look || 0 : 0), q[1]]);
      on = q[2];
    }
    if (d && !(k.wink && s === k.s[2])) g.path(d, "", s.c, s.w, 1);
  }
  const t = k.tool;
  if (!t) return;
  // A pencil with a rubber at its other end.
  const [x, y] = W(t.x, t.y, 0, 1);
  g.save();
  g.move(x, y);
  g.turn(t.a, 0, 0);
  if (t.flip > 0.02) {
    g.move(0, -20 * t.flip);
    g.turn(180 * t.flip, 0, 0);
    g.move(0, 20 * t.flip);
  }
  pencil(g);
  g.restore();
}
// The folded corner holds the pencil and follows it.
function holdTool(r, x, y, wild = 0) {
  const t = r.ink.tool;
  t.x = x;
  t.y = y;
  const a = (t.a * Math.PI) / 180;
  r.g.ex = clamp(x + Math.sin(a) * 34 - 97 + wild, -62, 12);
  r.g.ey = clamp(y - Math.cos(a) * 34 - 24, -14, 52);
  r.g.gx = clamp((x - 60) / 4.5, -7, 7);
  r.g.gy = clamp((y - 74) / 5, -7, 7);
  r.run();
}
function* sketch(r, strokes, speed = 1) {
  for (const q of strokes) {
    const s = stroke(q);
    r.ink.s.push(s);
    const [x0, y0] = [r.ink.tool.x, r.ink.tool.y];
    yield r.fn("pencil", 110, (p) => holdTool(r, mix(x0, s.p[0][0], p), mix(y0, s.p[0][1], p) - Math.sin(p * Math.PI) * 5), ease);
    yield r.fn("pencil", (s.p.length * 15) / speed, (p) => {
      s.n = Math.max(1, Math.ceil(p * s.p.length));
      const at = s.p[s.n - 1];
      holdTool(r, at[0], at[1]);
      if (s.n % 5 === 0) r.kick({ ear: rnd(-1, 1) });
    });
    s.n = s.p.length;
  }
}
// Takes the rubber over all of it, again and again, until nothing is left. Almost.
function* rubOut(r) {
  const k = r.ink;
  if (!k) return;
  if (!k.tool) {
    k.tool = { x: 96, y: 40, a: 35, flip: 0 };
    r.to({ ear: 1 });
    yield r.w8(220);
  }
  yield r.fn("flip", 260, (p) => { k.tool.flip = p; }, ease);
  r.to({ oL: 0.7, oR: 0.7, ear: 1 });
  const left = () => k.s.reduce((a, s) => a.concat(s.p.slice(0, s.n).filter((q) => q[2])), []);
  for (let pass = 0; pass < 14; pass++) {
    const pts = left();
    if (!pts.length) break;
    const [tx, ty] = pts[Math.floor(Math.random() * pts.length)],
      x0 = k.tool.x,
      y0 = k.tool.y;
    let last = 0;
    yield r.fn("pencil", 330, (p) => {
      const s = Math.sin(p * Math.PI * 7) * 12;
      holdTool(r, mix(x0, tx, Math.min(1, p * 4)) + s, mix(y0, ty, Math.min(1, p * 4)) + s * 0.35);
      for (const q of k.s) for (const z of q.p) if (Math.hypot(z[0] - k.tool.x, z[1] - k.tool.y) < 8.5) z[2] = false;
      if (p - last > 0.2) {
        last = p;
        r.kick({ b: s * 4 });
        r.fx("bit", { x: k.tool.x, y: k.tool.y, vx: rnd(-40, 40), vy: rnd(-40, 0), g: 380, vr: rnd(-200, 200), col: pick(["#ff8fa8", "#cfd3e6"]), s: 0.8, life: 0.6 });
      }
    });
  }
  // The pencil goes back behind the ear.
  yield r.fn("flip", 180, (p) => { k.tool.flip = 1 - p; }, ease);
  yield r.fn("pencil", 200, (p) => holdTool(r, mix(k.tool.x, 96, p), mix(k.tool.y, 36, p)), ease);
  r.ink = null;
  r.to({ ex: 0, ey: 0, gx: 0, gy: 0, ear: 0.9, oL: 1, oR: 1 });
  // Blows the crumbs away.
  r.to({ gy: 7, sy: 1.06 });
  yield r.w8(250);
  r.to({ sy: 0.92, b: 6 });
  r.burst("bit", 6, () => ({ x: rnd(30, 90), y: 104, vx: rnd(60, 190), vy: rnd(-90, -20), g: 300, vr: rnd(-300, 300), col: pick(["#ff8fa8", "#cfd3e6"]), s: 0.8, life: 0.7 }));
  yield r.w8(400);
  rest(r);
  r.blink();
  yield r.w8(200);
}
let lastInk = "";
CLIPS.doodle = function* (r) {
  if (r.ink) {
    yield* rubOut(r);
    return;
  }
  // An idea. The pencil was behind its ear all the time.
  r.to({ ear: 1, oL: 1.2, oR: 1.2, gy: -6 });
  yield r.w8(400);
  lastInk = pick(Object.keys(DOODLE).filter((n) => n !== lastInk));
  const what = DOODLE[lastInk];
  r.ink = { s: [], tool: { x: 96, y: 40, a: 35, flip: 0 }, until: 0 };
  r.kick({ ear: 8 });
  // Twirls it.
  yield r.fn("flip", 420, (p) => { r.ink.tool.a = 35 + 360 * p; }, ease);
  r.ink.tool.a = 35;
  r.to({ oL: 0.85, oR: 0.85, c: 0.2 });
  yield* sketch(r, what.strokes);
  const x0 = r.ink.tool.x,
    y0 = r.ink.tool.y;
  if (lastInk !== "game") yield r.fn("pencil", 220, (p) => holdTool(r, mix(x0, 96, p), mix(y0, 36, p)), ease);
  if (lastInk !== "game") r.ink.tool = null;
  r.to({ ex: 0, ey: 0, gx: 0, gy: 0, oL: 1, oR: 1, ear: 0.8 });
  yield r.w8(300);
  yield* what.after(r, (s) => sketch(r, s, 1.3));
  if (!r.ink) return;
  // Sometimes it likes that so much that it keeps it for a while, or forgets that it is there.
  if (Math.random() < 0.45 && lastInk !== "game") {
    r.ink.until = Clock.now + rnd(60, 150) * 1000;
    r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
    yield r.w8(700);
    return;
  }
  yield r.w8(400);
  yield* rubOut(r);
};
// Comes across its own reflection, so to speak.
CLIPS.washes = function* (r) {
  if (!r.ink) return;
  r.to({ gx: -5, gy: 6, oL: 1.3, oR: 1.3 });
  yield r.w8(600);
  r.to({ oL: 1.5, oR: 1.5, sy: 1.1, bl: 0.8, gx: 0 });
  yield r.w8(500);
  r.to({ bl: 0 });
  yield* rubOut(r);
};

// ---- scissors ----


// ---- dripping water ----

// It gathers somewhere up there, hangs, and falls.
class Drip extends Actor {
  constructor(r, x, big = 1, wait = 0.5) {
    super(x, Math.min(r.Hh - 12, r.fl + 430));
    this.big = big;
    this.wait = wait;
    this.vy = 0;
    this.k = 0;
    this.hit = null; // called when it meets Tab or the floor
    this.floor = r.fl;
    this.back = false;
    this.sudden = true; // it ends in a splash
  }
  size() {
    const s = 16 * this.big;
    return [s + 24, this.y - this.floor + 6, s + 24, s + 14];
  }
  // It is flat for a moment, and then it is a splash.
  bursts(there) {
    this.flat = 0;
    if (this.hit) this.hit(there, this);
  }
  step(dt, r) {
    if (this.flat !== undefined) {
      this.flat += dt / 0.08;
      if (this.flat >= 1) this.gone = true;
      return;
    }
    this.k = Math.min(1, this.k + dt / Math.max(0.15, this.wait));
    if (this.k < 1) return;
    this.vy -= 1150 * dt;
    const before = this.y;
    this.y += this.vy * dt;
    const head = heart(r) + (r.umbrella ? 92 : 34) * r.v.sy,
      reach = r.umbrella ? 62 : 30;
    if (!this.missed && before >= head && this.y < head) {
      if (Math.abs(this.x - r.m.x) < reach + 4 * this.big) {
        this.y = head;
        return this.bursts(true);
      }
      this.missed = true;
    }
    if (this.y <= this.floor + 4) {
      this.y = this.floor + 4;
      this.bursts(false);
    }
  }
  paint(g) {
    // Where it will hit. The closer, the darker.
    const up = this.y - this.floor,
      near = clamp(1 - up / 430, 0, 1);
    if (this.k >= 1 && this.flat === undefined) g.oval(0, up - 2, (5 + 11 * near) * this.big, 2.6, "#5d6fb8", "", 0, 0.12 + 0.3 * near);
    const s = this.big * mix(0.25, 1, this.k),
      long = clamp(1 + Math.abs(this.vy) / 1500, 1, 1.5);
    if (this.flat !== undefined) {
      g.move(0, 10 * s);
      g.size(1 + this.flat, 1 - 0.9 * this.flat);
      g.move(0, -10 * s);
    }
    g.size(s / Math.sqrt(long), s * long);
    g.path("M0 -13Q9 1 7.4 6Q5 11 0 11Q-5 11 -7.4 6Q-9 1 0 -13Z", "#57b4ec", "#3f97d6", 1.4, 1);
    g.path("M-3.4 4Q-3 7.6 0.4 8", "", WH, 1.8, 0.9);
  }
}
const wetSplash = (r, x, y, n, fast = 1) => r.burst("drop", n, () => ({ x: 60 + x - r.m.x + rnd(-5, 5), y: 110 - y - r.oy(), vx: rnd(-130, 130) * fast, vy: rnd(-190, -50) * fast, g: 640, s: rnd(0.5, 1), life: rnd(0.4, 0.7) }));
// Lets a drop fall on that place and waits until it is down.
function* plop(r, x, o = {}) {
  const q = enter(r, new Drip(r, x, o.big || 1, o.wait === undefined ? 0.5 : o.wait));
  let how = null;
  q.hit = (on) => {
    how = on ? "hit" : "missed";
    wetSplash(r, q.x, q.y, on ? 5 : 4 + 6 * (q.big - 1), 0.7 + 0.4 * q.big);
  };
  if (o.look !== false) {
    for (let i = 0; i < 60 && how === null; i++) {
      watch(r, q.x, q.y);
      if (o.dodge && q.y - r.fl < o.dodge && !q.told) {
        q.told = true;
        o.then();
      }
      yield r.w8(40);
    }
  } else yield* until(r, () => how !== null, 3000);
  return how;
}
const DRIPS = {
  // Right, left, and a pirouette. It gets better and better at it, until it gets cocky.
  *dodges(r) {
    const a = r.m.x;
    for (let i = 0; i < 5; i++) {
      const s = i % 2 ? 1 : -1,
        to = clamp(r.m.x + s * 62, r.lo, r.hi);
      yield* plop(r, r.m.x, {
        wait: 0.5 - i * 0.07,
        dodge: 190 - i * 14,
        then() {
          if (i < 2) {
            r.to({ oL: 1.4, oR: 1.4, b: 12 * s });
            r.jump(130);
          } else {
            // One long step on one foot, and not a hair out of place.
            r.to({ oL: 0.6, oR: 0.6, b: 18 * s, sy: 0.9, [s > 0 ? "rx" : "lx"]: 17 * s, [s > 0 ? "lx" : "rx"]: -8 * s });
            dust(r, 2, -s);
          }
          if (i === 3) r.tw("turn", 2, 330).then(() => { r.m.turn = 0; });
          r.tw("x", to, 230, out);
        },
      });
      r.to({ b: 0, sy: 1, lx: 0, rx: 0 });
      yield r.w8(160);
    }
    r.to({ oL: 0, oR: 0, c: -1, sy: 1.08, ear: 1, b: -6, gx: 0, gy: 0 });
    yield r.w8(650);
    // And then comes the one that it did not hear.
    yield* soaks(r);
    yield go(r, a);
  },
  // An umbrella, just in time. Then it folds it up a little too early.
  *umbrella(r) {
    yield* plop(r, r.m.x);
    yield* hitByDrop(r);
    r.to({ brow: 0.6, oL: 0.7, oR: 0.7 });
    yield r.w8(350);
    r.setProp("brolly");
    r.umbrella = true;
    r.to({ ear: 1.1, ey: -4, brow: 0, oL: 0.6, oR: 0.6, gx: 0 });
    yield r.w8(450);
    for (let i = 0; i < 4; i++) {
      yield* plop(r, r.m.x + rnd(-40, 30), { wait: 0.15, look: i === 0 });
      r.kick({ ey: 60, sy: -1 });
      if (i === 1) r.to({ oL: 0, oR: 0, c: -1 });
      if (i === 2) r.fx("note", { x: 30, y: 50, vy: -24, sway: 5, s: 0.9, life: 1.1 });
    }
    r.to({ oL: 1, oR: 1, gy: -6 });
    yield r.w8(700);
    r.umbrella = false;
    r.to({ pr: 0, ey: 0, ear: 0.5 });
    yield r.w8(500);
    yield* soaks(r);
  },
  // Free drinks.
  *mug(r) {
    yield* plop(r, r.m.x);
    yield* hitByDrop(r);
    r.to({ gy: -7, oL: 0.8, oR: 1.2 });
    yield r.w8(400);
    r.setProp("mug");
    r.m.ml = 0;
    r.to({ gx: 7, gy: 4 });
    yield r.w8(400);
    for (let i = 0; i < 4; i++) {
      const x = r.m.x + 43,
        q = enter(r, new Drip(r, x, 0.8, 0.2));
      q.floor = r.fl + 18;
      let down = false;
      q.hit = () => { down = true; };
      for (let k = 0; k < 40 && !down; k++) {
        watch(r, q.x, q.y);
        yield r.w8(40);
      }
      r.m.ml = Math.min(0.9, r.m.ml + 0.24);
      r.tw("ma", i % 2 ? 5 : -5, 80).then(() => r.tw("ma", 0, 120));
      r.burst("drop", 2, () => ({ x: 103, y: 84, vx: rnd(-50, 50), vy: rnd(-120, -60), g: 640, s: 0.5, life: 0.5 }));
      r.kick({ ear: 4 });
      r.to({ sy: i % 2 ? 1.03 : 0.98 });
      yield r.w8(140);
    }
    yield* carry(r, true);
    yield r.tw("ma", -60, 300);
    r.to({ oL: 0, oR: 0, c: 0.5 });
    yield r.tw("ml", 0, 700);
    r.to({ oL: 1.4, oR: 0.4 });
    r.squeeze = false;
    // Old pipes.
    yield r.tw("ma", 0, 200);
    r.m.sick = 0.35;
    yield r.w8(500);
    r.burst("drop", 7, () => ({ x: 74, y: 94, vx: rnd(60, 190), vy: rnd(-120, -20), g: 560, s: rnd(0.5, 0.9), life: 0.6 }));
    r.tw("sick", 0, 900);
    r.to({ pr: 0, rx: 0, ry: 0, oL: 0.6, oR: 0.6, b: -5 });
    yield r.w8(700);
  },
};
function* hitByDrop(r) {
  r.kick({ sy: -4, ear: -10 });
  r.squeeze = true;
  r.brew = "#6f86d8";
  r.m.wet = 0.4;
  r.bead(58, 36, 100);
  r.later(1200, () => r.tw("wet", 0, 1200));
  yield r.w8(320);
  r.squeeze = false;
  r.to({ oL: 1.2, oR: 1.2, gy: -7, gx: 0 });
  yield r.w8(380);
}
// The big one.
function* soaks(r) {
  r.to({ gy: 0, oL: 1, oR: 1 });
  const q = enter(r, new Drip(r, r.m.x, 3.4, 1.1));
  let down = false;
  q.hit = () => { down = true; };
  yield* until(r, () => q.y - r.fl < 330, 3000);
  r.to({ gy: -8, oL: 1.6, oR: 1.6, sy: 0.86 });
  yield* until(r, () => down, 2000);
  S.land(1);
  wetSplash(r, r.m.x, heart(r) + 10, 22, 1.7);
  r.to({ sy: 0.5, lx: -10, rx: 10, ear: -0.9, oL: 0, oR: 0, c: 0.2, gy: 0 }, 1.8);
  r.brew = "#6f86d8";
  r.m.wet = 0.8;
  yield r.w8(500);
  r.to({ oL: 0.5, oR: 0.5, sy: 0.78 }, 0.6);
  yield r.w8(700);
  r.to({ lx: 0, rx: 0 });
  r.tw("wet", 0, 1500);
  if (r.ink) {
    // That was the drawing.
    r.ink = null;
    r.burst("bit", 4, () => ({ x: rnd(30, 90), y: 100, vx: rnd(-40, 40), vy: 20, g: 200, col: PENCIL, s: 0.8, life: 0.6 }));
  }
  yield* dripping(r);
}
let lastDrip = "";
CLIPS.drip = function* (r) {
  lastDrip = pick(Object.keys(DRIPS).filter((n) => n !== lastDrip));
  // The first one only just misses it.
  yield* plop(r, clamp(r.m.x + 46 * pick([-1, 1]), 20, r.U - 20), { wait: 0.7, look: false });
  r.to({ gx: 6, gy: 6, ear: 1, oL: 1.2, oR: 1.2 });
  yield r.w8(450);
  r.to({ gx: 0, gy: -7 });
  yield r.w8(600);
  yield* DRIPS[lastDrip](r);
  r.umbrella = false;
};

// ---- the gale ----

// What comes past.
const JUNK = {
  leaf(g) {
    g.path("M-12 2Q-4 -10 12 -3Q4 9 -12 2Z", "#e8a13c", "#c9822a", 1.2, 1);
    g.path("M-12 2L9 -2", "", "#c9822a", 1.4, 1);
  },
  sock(g) {
    g.path("M-5 -14H6V2Q6 6 12 8Q16 10 14 14H-1Q-6 13 -5 6Z", "#ff9fb2", "#e0728c", 1.4, 1);
    g.path("M-5 -9H6", "", WH, 3, 1);
  },
  paper(g) {
    g.path("M-13 -9L12 -11L14 9L-11 11Z", "#f6f6fb", "#a9b0cc", 1.6, 1);
    g.path("M-8 -4L8 -5M-8 0L9 -1M-7 4L4 3", "", "#b9bfd6", 1.6, 1);
  },
  hat(g) {
    g.path("M-9 2V-12H9V2Z", "#2d2940", "", 0, 1);
    g.path("M-16 4H16", "", "#2d2940", 4, 1);
    g.path("M-9 -1H9", "", "#ff6b7f", 3, 1);
  },
  // There is always a cow.
  cow(g, t) {
    g.size(1.5, 1.5);
    g.path("M-16 -8H10L14 -13L19 -12L21 -4L16 0H12V6H-16Z", WH, "#8a90ac", 1.6, 1);
    g.path("M-10 -8L-3 -8L-5 0L-11 -1ZM3 2L9 1L8 6H3Z", "#3c3a55", "", 0, 1);
    for (const x of [-13, -6, 5, 10]) g.path(`M${x} 6L${f1(x + Math.sin(t * 14 + x) * 4)} 13`, "", "#8a90ac", 3, 1);
    g.oval(17, -8, 1.4, 1.6, INK, "", 0, 1);
    g.path("M-16 -6Q-22 -4 -20 3", "", "#8a90ac", 1.8, 1);
    g.oval(20, -3, 2, 1.8, "#ffb9c6", "", 0, 1);
  },
};
class Junk extends Actor {
  constructor(r, what, d) {
    // From outside, and if that is far away, faster.
    const way = d > 0 ? r.m.x + 50 : r.U - r.m.x + 50;
    super(d > 0 ? -50 : r.U + 50, r.fl + rnd(60, 170));
    this.what = what;
    this.d = d;
    this.vx = what === "cow" ? Math.max(780, way / 0.8) : Math.max(rnd(430, 620), way / 1.2, (r.U + 110) / 1.8);
    this.rot = 0;
    this.y0 = this.y;
  }
  size() {
    return [44, 44, 44, 44];
  }
  step(dt, r) {
    // The storm has it, and it gets faster and faster. It must not be here any more when Tab takes off.
    if (this.what === "cow") this.vx += (900 + Math.max(0, this.vx - 780)) * dt;
    this.x += this.vx * this.d * dt;
    this.y = this.y0 + Math.sin(this.age * 5) * 22;
    this.rot += (this.what === "cow" ? 260 : 420) * this.d * dt;
    if (this.x < -60 || this.x > r.U + 60) this.gone = true;
  }
  leave() {
    this.vx = 900;
  }
  paint(g) {
    g.turn(this.rot, 0, 0);
    if (this.d < 0) g.size(-1, 1);
    JUNK[this.what](g, this.age);
  }
}
CLIPS.gale = function* (r) {
  const a = r.m.x,
    d = r.U - a > a ? 1 : -1; // where it blows to
  const gust = (n, hard) => r.burst("gust", n, () => ({ x: 60 - d * rnd(20, 170), y: rnd(-30, 100), vx: d * rnd(300, 520) * hard, vy: rnd(-14, 14), s: rnd(0.6, 1.1) + hard * 0.4, life: 0.7 }));
  // A breeze. Nice.
  r.to({ ear: 0.7, gx: -5 * d, oL: 0, oR: 0, c: -0.6 });
  for (let i = 0; i < 6; i++) {
    if (i % 2) gust(1, 0.7);
    r.to({ ear: i % 2 ? 1 : 0.6, b: (4 + i) * d });
    yield r.w8(230);
  }
  enter(r, new Junk(r, "leaf", d));
  blows(r, d, 0.4);
  r.to({ oL: 1.2, oR: 1.2, gx: -7 * d });
  yield r.w8(500);
  // Digs in.
  r.squeeze = true;
  const things = ["paper", "sock", "leaf", "hat"].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 22; i++) {
    gust(2, 1 + i / 40);
    r.to({ b: (22 + i * 0.7 + (i % 2 ? 5 : -5)) * d, t: (5 + i * 0.3) * d, sy: 0.94, ear: i % 2 ? 1.25 : 0.8, ex: (i % 2 ? 15 : 6) * d, ey: 7, lx: -7, rx: 7 });
    if (i % 6 === 3) enter(r, new Junk(r, things[(i / 6) | 0] || "leaf", d));
    if (i % 3 === 1) blows(r, d, i > 9 ? 1 : 0.6);
    if (i % 4 === 0) r.tw("x", clamp(r.m.x + 9 * d, r.lo, r.hi), 300);
    yield r.w8(88);
  }
  r.squeeze = false;
  r.to({ oL: 1.5, oR: 1.5 });
  enter(r, new Junk(r, "cow", d));
  // Follows it with its eyes. That was a cow.
  for (let i = 0; i < 14; i++) {
    const cow = r.actors.find((q) => q.what === "cow");
    if (cow) watch(r, cow.x, cow.y);
    gust(1, 1.2);
    r.g.b = (25 + (i % 2 ? 4 : -4)) * d;
    yield r.w8(110);
  }
  // Its feet go. Only one corner still holds on.
  const corner = r.m.x + 34 * d;
  let hang = 0;
  const flag = (spin) => {
    const q = (spin * Math.PI) / 180;
    r.m.spin = spin;
    // The corner stays where it is while the sheet turns around it.
    const cx = 34 * d,
      cy = 36;
    r.m.x = clamp(corner - (cx * Math.cos(q) - cy * Math.sin(q)), 30, r.U - 30);
    r.m.y = Math.max(0, cx * Math.sin(q) + cy * Math.cos(q) - 36);
  };
  r.to({ oL: 1.6, oR: 1.6, t: 0, lx: 0, rx: 0 });
  yield r.fn("lift", 420, (p) => flag(62 * d * p), ease);
  for (let i = 0; i < 24; i++) {
    gust(2, 1.5);
    r.kick({ b: i % 2 ? 120 : -120, ear: i % 2 ? 5 : -5 });
    r.to({ b: 0, ax: i % 2 ? 5 : -5, ex: i % 2 ? -6 : 8 });
    hang = 62 * d + Math.sin(i * 1.7) * 9;
    const from = r.m.spin;
    yield r.fn("lift", 80, (p) => flag(mix(from, hang, p)), lin);
    if (i === 10) sweat(r, -d);
    if (i === 16) r.squeeze = true;
  }
  r.squeeze = false;
  r.to({ ax: 0, ex: 0 });
  if (Math.random() < 0.5) {
    // It stops, all at once. Tab does not notice for a moment.
    r.to({ oL: 1.3, oR: 1.3, gx: 0 });
    yield r.w8(700);
    r.to({ gx: -6, gy: -3 });
    yield r.w8(350);
    r.to({ gx: 6 });
    yield r.w8(350);
    const s = r.m.spin,
      y = r.m.y;
    yield r.fn("lift", 200, (p) => {
      r.m.spin = s + (90 * d - s) * p;
      r.m.y = y * (1 - p);
    }, inn);
    yield* touchdown(r, 500);
    r.to({ ear: 1.2, oL: 1.2, oR: 0.7 });
    yield r.w8(600);
    r.blink();
    yield go(r, a);
  } else {
    // And off it goes.
    gust(6, 2);
    r.tws.delete("lift");
    hurl(new Flight(r, 900 * d, 420));
    yield* CLIPS.thrown(r);
  }
};
