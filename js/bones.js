// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The skeleton. It is from today, it has not slept well, and all that it wants is to mind its own business. It has joints: one
// tells it where its hands are to be and how it holds itself, and it gets there by itself.

const BONE = "#f3ecdc",
  SOCKET = "#2b2740",
  WOOLEN = "#3f8f8a";

// Two bones from a to b: where the joint between them is, and how far they get. way: to which side they bend.
function joint(a, b, l1, l2, way) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    h = Math.hypot(x, y) || 1,
    far = clamp(h, Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.05),
    [ux, uy] = [x / h, y / h],
    p = (l1 * l1 - l2 * l2 + far * far) / (2 * far),
    q = Math.sqrt(Math.max(0, l1 * l1 - p * p)) * way;
  return { mid: [a[0] + ux * p - uy * q, a[1] + uy * p + ux * q], end: [a[0] + ux * far, a[1] + uy * far] };
}

// How it holds itself. What nobody mentions stays as it is.
const SLOUCH = {
  hx: 0, // its hips, away from where they are when it stands
  hy: 0,
  lean: 5, // its back, forwards, in degrees
  slump: 0.55, // and how round that is
  head: 4, // its skull: how far it is tilted,
  nx: 0, // moved
  ny: 0,
  jaw: 0, // open
  lid: 0.55, // its eyes, as far as one can call them that
  brow: 0, // 1: cross, -1: worried
  joy: 0,
  lx: 0, // the hand on the far side: where to, from between its feet and upwards, and how much it means that
  ly: 0,
  lg: 0,
  rx: 0, // the hand on this side
  ry: 0,
  rg: 0,
  point: 0, // one finger of that
  ax: 0, // the feet, away from where they stand. a: far, b: near
  ay: 0,
  bx: 0,
  by: 0,
  seat: 0, // sits, that high. The knees go forward by themselves
  off: 0, // has its skull in its hand
  heap: 0, // has come apart
  rattle: 0,
};
// What it wears. head, chest, back: drawn there, in the coordinates of that part.
const GARB = {
  beanie: {
    head(g, a) {
      solid(g, "M-13.8 -2.6C-16 -14 -8.4 -21.4 1 -21.6C11.4 -21.8 17 -14 15 -4.6Q1 -10 -13.8 -2.6Z", WOOLEN, 3, 0.9);
      solid(g, "M-15 -1.8C-15.4 -4.4 -15 -6.4 -13.6 -7.6Q1 -14.4 14.6 -9.4Q16.8 -7 15.8 -3.4Q1 -8.8 -15 -1.8Z", "#54aaa3", 1.6, 0.9);
      g.path("M-9.4 -8.4L-10.2 -3.8M-4.4 -10.2L-4.8 -5.6M1 -11L1 -6.4M6.4 -10.8L6.8 -6M11.2 -9.8L12 -4.8", "", "#2f746f", 1, 0.7);
      knob(g, 0.6 + a.tail[1] * 0.1, -23, 4, 3.8, "#8fd0c8", 1.4, 0.8);
    },
  },
};

class Bones extends Critter {
  constructor(x, y, more) {
    super(x, y, [44, 12, 50, 108], drawBones, Object.assign({ sits: 99, stride: 30, tempo: 3.4, wag: 0.4, flees: 250, legs: 420, wears: ["beanie"], held: null }, more));
    this.goal = Object.assign({}, SLOUCH, this.pose);
    this.q = Object.assign({}, this.goal);
    this.soft = 1;
    this.fallen = 0;
  }
  // How it is to hold itself from now on. soft: how much time it takes.
  to(o, soft = 1) {
    Object.assign(this.goal, o);
    this.soft = soft;
  }
  // Drops everything that it was doing.
  relax(o = {}, soft = 1) {
    this.goal = Object.assign({}, SLOUCH, o);
    this.soft = soft;
  }
  tick(dt, r) {
    super.tick(dt, r);
    if (dt <= 0) return;
    const h = 190 / (this.soft * this.soft),
      s = 21 / this.soft;
    for (const k in this.goal) if (k !== "heap") springs(this.q, k, this.goal[k], h, s, dt);
    // Bones fall by themselves. To put them together again takes longer.
    const to = this.goal.heap;
    if (this.q.heap !== to) this.q.heap = to > this.q.heap ? Math.min(to, this.q.heap + dt * 2.1) : Math.max(to, this.q.heap - dt * 1.25);
    this.q.rattle *= Math.exp(-dt * 6);
  }
  leave(r, name) {
    if (this.leaving) return;
    // Nobody leaves in pieces.
    this.relax({ lid: this.goal.lid });
    super.leave(r, name);
  }
  // Where its near hand is, or the far one, on the screen. For what it holds.
  hand(far) {
    const p = (far ? this.lh : this.rh) || [8, -40],
      f = this.f === undefined ? this.d : this.f;
    return [this.x + p[0] * f * this.k, this.y - p[1] * this.k];
  }
  // The same for the middle of its skull.
  skull() {
    const p = this.at2 || [4, -76],
      f = this.f === undefined ? this.d : this.f;
    return [this.x + p[0] * f * this.k, this.y - p[1] * this.k];
  }
}
// Where they lie when it has come apart: x, y, turned by, and how long after the first ones they fall.
const HEAP = {
  far1: [-13, -4, 14, 0.1],
  far2: [9, -3, -8, 0.05],
  leg1: [15, -5, 24, 0],
  leg2: [-3, -4, 172, 0],
  leg3: [-18, -3, 4, 0.02],
  leg4: [2, -8, 12, 0.04],
  arm1: [12, -10, -22, 0.16],
  arm2: [-9, -11, 30, 0.14],
};
function drawBones(g, a) {
  const q = a.q,
    go = a.walk * (1 - clamp(q.seat / 8, 0, 1)),
    run = a.fast,
    air = a.fly2,
    ph = a.phase * 2 * Math.PI,
    sway = Math.sin(a.age * 1.7) * 0.5,
    apart = (wait) => {
      const p = clamp((q.heap - wait) / (1 - 0.3), 0, 1);
      return p * p * (3 - 2 * p);
    },
    R = (deg) => (deg * Math.PI) / 180,
    shiver = q.rattle > 0.02 ? Math.sin(a.age * 83) * q.rattle * 1.6 : 0,
    // Its hips. When it sits they are as high as what it sits on.
    hip = [q.hx + shiver, mix(-33.4, -q.seat - 4, clamp(q.seat / 8, 0, 1)) + q.hy - Math.abs(Math.sin(ph)) * mix(1.6, 4, run) * go + (0.6 + sway * 0.4) * (1 - go)],
    lean = R(q.lean + a.lean * 0.75 + 8 * run * go),
    up = [Math.sin(lean), -Math.cos(lean)],
    fw = [-up[1], up[0]], // forwards, seen from its back
    spine = (p, out2 = 0) => {
      const bend = -Math.sin(p * Math.PI) * 5.4 * q.slump;
      return [hip[0] + up[0] * 28 * p + fw[0] * (bend + out2), hip[1] + up[1] * 28 * p + fw[1] * (bend + out2)];
    },
    neck = spine(1),
    line = (l) => "M" + l.map((p) => f1(p[0]) + " " + f1(p[1])).join("L"),
    // A bone from one place to another, or wherever it has fallen.
    bone = (name, p, e, w, col = BONE) => {
      const h = HEAP[name],
        k = h ? apart(h[3]) : 0;
      let [x1, y1, x2, y2] = [p[0], p[1], e[0], e[1]];
      if (k > 0) {
        const l = Math.hypot(x2 - x1, y2 - y1) / 2,
          t = R(h[2]);
        // It falls faster and faster, but goes to the side at one speed.
        const kx = k,
          ky = k * k;
        x1 = mix(x1, h[0] - Math.cos(t) * l, kx);
        y1 = mix(y1, h[1] - Math.sin(t) * l, ky);
        x2 = mix(x2, h[0] + Math.cos(t) * l, kx);
        y2 = mix(y2, h[1] + Math.sin(t) * l, ky);
      }
      g.limb(line([[x1, y1], [x2, y2]]), w);
      for (const [u, v] of [[x1, y1], [x2, y2]]) g.lump(u, v, w * 0.72, w * 0.68);
      g.body(col, 0, 0.85, "", 1);
    },
    foot = (i) => {
      const t = (((a.phase + i * 0.5) % 1) + 1) % 1,
        [x, y] = footAt(t, mix(25, 46, run) * go, mix(6, 13, run) * go),
        u = clamp((t - 0.5) / 0.5, 0, 1),
        tilt = (t > 0.5 ? 46 * Math.sin(Math.min(1, u * 1.7) * Math.PI) * (1 - u) - 14 * Math.sin(u * Math.PI) * u : 0) * go * mix(0.8, 1.2, run),
        still = i ? 4.6 : -4.6,
        sat = clamp(q.seat / 8, 0, 1);
      return [mix(still, 0, go) + x + sat * (i ? 17 : 13) + (i ? q.ax : q.bx) + air * (i ? 7 : -8), -y - (i ? q.ay : q.by) - air * 7, tilt + air * 24];
    },
    shoe = (f, i) => {
      const h = i ? [20, 0, 6, 0.02] : [-12, 0, -10, 0.05],
        k = apart(h[3]);
      g.save();
      g.move(mix(f[0], h[0], k), mix(f[1], h[1], k * k));
      g.turn(mix(f[2], h[2], k), 4, 0);
      solid(g, "M-5.4 -1.4L-5 -7Q-2.6 -8.6 -0.4 -6.6Q2.6 -4 6.6 -3.8Q9.8 -3.4 9.4 -1.2Z", i ? "#c2485a" : "#d8596b", 1.4, 0.8);
      g.path("M0 -5.8L1.6 -7M2 -4.6L3.4 -5.8", "", WH, 1.1, 1);
      solid(g, "M-5.8 -2Q-6.4 0.4 -4.6 0.4H8.6Q10.4 0.2 9.8 -2Z", "#f6f7fc", 0.6, 0.7);
      g.restore();
    },
    leg = (i) => {
      const f = foot(i),
        h = [hip[0] + (i ? 2.4 : -1.6), hip[1] + 2],
        j = joint(h, [f[0], f[1] - 5], 15.4, 15.4, -1);
      bone(i ? "leg1" : "leg3", h, j.mid, 3.6, i ? "#dcd4c4" : BONE);
      bone(i ? "leg2" : "leg4", j.mid, [f[0] - 0.4, f[1] - 4], 3.2, i ? "#dcd4c4" : BONE);
      shoe([f[0], f[1], f[2]], i);
    },
    shoulder = (i) => {
      const s = spine(0.93);
      return [s[0] + fw[0] * (i ? 2.4 : -1.4), s[1] + fw[1] * (i ? 2.4 : -1.4) + 1];
    },
    arm = (i) => {
      const s = shoulder(i),
        swing = Math.sin(ph + (i ? Math.PI : 0)) * mix(0.42, 1.05, run) * go + sway * 0.03,
        bend = mix(0.12, 1.5, run * go),
        // It hangs, and swings, unless it has something to do.
        e0 = [s[0] + Math.sin(swing) * 13 + a.tail[1] * 0.05, s[1] + Math.cos(swing) * 13],
        h0 = [e0[0] + Math.sin(swing + bend) * 13, e0[1] + Math.cos(swing + bend) * 13],
        k = clamp(i ? q.lg : q.rg, 0, 1),
        to = [mix(h0[0], i ? q.lx : q.rx, k) + shiver, mix(h0[1], -(i ? q.ly : q.ry), k)],
        j = joint(s, to, 13, 13, 1),
        up2 = i ? "far1" : "arm1",
        low = i ? "far2" : "arm2";
      bone(up2, s, j.mid, 3.2, i ? "#dcd4c4" : BONE);
      bone(low, j.mid, j.end, 2.9, i ? "#dcd4c4" : BONE);
      const h = apart(HEAP[low][3]),
        t = Math.atan2(j.end[1] - j.mid[1], j.end[0] - j.mid[0]),
        x = mix(j.end[0], HEAP[low][0] + 13, h),
        y = mix(j.end[1], -3, h * h);
      // Three fingers are enough for everything that it does all day.
      g.save();
      g.move(x, y);
      g.turn((t * 180) / Math.PI, 0, 0);
      const p = i ? 0 : clamp(q.point, 0, 1);
      g.limb(`M0 -1.8Q3 -3.4 ${f1(mix(5, 3.6, p))} -2.6M1 0Q4 -0.6 ${f1(mix(6, 9.6, p))} ${f1(mix(0, -0.6, p))}M0 1.8Q3 3 ${f1(mix(5, 3.4, p))} 2.8`, 2);
      g.lump(0.4, 0, 2.7, 2.9);
      g.body(i ? "#dcd4c4" : BONE, 0, 0.8, "", 1);
      g.restore();
      if (i) a.lh = [x, y];
      else a.rh = [x, y];
      return [x, y, t];
    },
    chest = () => {
      const k = apart(0.1),
        c = spine(0.62, 3),
        x = mix(c[0], -7, k),
        y = mix(c[1], -9, k * k),
        t = mix((lean * 180) / Math.PI, 84, k);
      g.save();
      g.move(x, y);
      g.turn(t, 0, 0);
      // The back of its cage, dark because one looks through.
      g.path("M-7.4 -9.4Q-9.4 1 -6.6 8.4Q1 10.4 7.4 6.8Q9.6 -2 6.4 -9.6Q0 -12 -7.4 -9.4Z", "#4a4560", "", 0, 0.42);
      for (const [y0, w, u] of [[-8.4, 6.4, 2.4], [-3.6, 8, 3], [1.4, 8.2, 3], [6, 6.8, 2.4]]) g.limb(`M-6.4 ${f1(y0 - 1.6)}Q${f1(w * 0.3)} ${f1(y0 + u + 1.4)} ${f1(w)} ${f1(y0)}`, 2.3);
      g.limb("M6.2 -9Q8.8 -1 6.4 6.4", 2.5);
      g.body(BONE, 0, 0.75, "", 1);
      for (const n of a.wears) if (GARB[n] && GARB[n].chest) GARB[n].chest(g, a);
      g.restore();
    },
    back = () => {
      // The spine, bone by bone, and what it sits on.
      const k = apart(0.06);
      for (let i = 0; i < 7; i++) {
        const [x, y] = spine((i + 0.3) / 7);
        g.lump(mix(x, -16 + i * 4.6, k), mix(y, -2.4, k * k), 2.5, 2);
      }
      g.body(BONE, 0, 0.75, "", 1);
      g.save();
      g.move(mix(hip[0], 6, k), mix(hip[1], -5, k * k));
      g.turn(mix((lean * 60) / Math.PI, 160, k), 0, 0);
      solid(g, "M-7.6 -4.6Q-3 -7 0.4 -4.4Q4 -7 7.4 -3.8Q7.4 2.6 3 4.2Q0 1.6 -2.8 4.4Q-7.6 2.6 -7.6 -4.6Z", BONE, 1.6, 0.85);
      g.restore();
      for (const n of a.wears) if (GARB[n] && GARB[n].back) {
        const c = spine(0.62, -4);
        g.save();
        g.move(c[0], c[1]);
        g.turn((lean * 180) / Math.PI, 0, 0);
        GARB[n].back(g, a);
        g.restore();
      }
    };
  arm(1);
  if (a.far) a.far(g, a, a.lh);
  leg(1);
  back();
  chest();
  leg(0);
  // Its skull: on its neck, in its hand, or on top of all the others.
  const k = apart(0.2),
    nod = [neck[0] + up[0] * 13 + fw[0] * 3.4 + q.nx + a.hx * 0.3, neck[1] + up[1] * 13 + fw[1] * 3.4 - q.ny - a.hy * 0.3 + sway * 0.6 * (1 - go)],
    hand = a.rh || nod;
  let [sx, sy] = [mix(nod[0], hand[0] + 4, clamp(q.off, 0, 1)), mix(nod[1], hand[1] - 9, clamp(q.off, 0, 1))];
  sx = mix(sx, 3, k);
  sy = mix(sy, -20, k * k);
  a.at2 = [sx, sy];
  if (q.off < 0.4 && k < 0.5) {
    g.limb(line([neck, [mix(neck[0], sx, 0.6), mix(neck[1], sy, 0.6)]]), 3);
    g.body(BONE, 0, 0.75, "", 1);
  }
  g.save();
  g.move(sx + shiver, sy);
  g.turn(q.head + a.lean * 0.2 - k * 14, 0, 0);
  drawSkull(g, a);
  g.restore();
  arm(0);
  if (a.near) a.near(g, a, a.rh);
}
function drawSkull(g, a) {
  const q = a.q,
    jaw = clamp(q.jaw, 0, 1.6),
    lid = clamp(q.lid * a.lid, 0, 1.15),
    joy = clamp(q.joy, 0, 1);
  // The part that drops.
  g.save();
  g.move(0, jaw * 5.4);
  g.turn(jaw * 15, -5, 5);
  solid(g, "M-6.6 4.6Q-7.4 9.6 -3.4 13Q0.4 16.4 6 16Q11.2 15.6 11.4 11.4L10.8 9.4Q6 11.4 2.4 10.2L-1 5.4Z", "#e9e1cf", 1.6, 0.85);
  g.path("M3.6 10.6V12.4M6.2 10.8V12.6M8.8 10.4V12.2", "", "#a99f8c", 0.9, 0.9);
  g.restore();
  if (jaw > 0.15) g.path(`M2.4 9.6L10.6 9.2L${f1(10.8 - jaw)} ${f1(9.8 + jaw * 7)}L${f1(2.6 - jaw)} ${f1(10 + jaw * 7.6)}Z`, "#4a4560", "", 0, 0.75);
  solid(g, "M-13 0C-14.4 -11 -6.4 -16.6 1.6 -16.6C11 -16.6 15.4 -9.6 14 -1.6Q13.8 2.2 12 4L11.8 9.2Q11.8 10.8 10.2 10.8H3.4Q1.8 10.8 1.6 9.2L1.2 6.8Q-3.4 8 -7 6.4Q-12.4 5 -13 0Z", BONE, 3.4, 0.9);
  g.path("M4.2 7.8V10.4M6.6 7.8V10.6M9 7.8V10.4", "", "#a99f8c", 0.9, 0.9);
  // Nose.
  g.path("M7.6 1.8L5.9 5.2Q7 6 7.7 5Q8.6 6 9.6 5Z", SOCKET, "", 0, 0.9);
  for (const [x, y, u, v, s] of [[10.3, -2.4, 2.7, 4.2, 1], [2, -2.2, 4.1, 5, -1]]) {
    g.save();
    g.clip(`M${x - u} ${y}C${x - u} ${f1(y - v * 1.33)} ${x + u} ${f1(y - v * 1.33)} ${x + u} ${y}C${x + u} ${f1(y + v * 1.33)} ${x - u} ${f1(y + v * 1.33)} ${x - u} ${y}Z`);
    g.oval(x, y, u, v, SOCKET, "", 0, 1);
    g.oval(x + clamp(a.hx, -2.6, 2.6) * 0.5 * (u / 4), y + 0.6 + clamp(a.hy, -2.6, 2.6) * 0.55, 1.15, 1.35, "#fff3cf", "", 0, 1);
    // What it has instead of lids.
    const top = y - v + 2 * v * (1 - Math.min(1, lid)),
      slant = q.brow * 2.4 * s;
    if (lid < 1.04 || Math.abs(q.brow) > 0.1) {
      const d = `M${f1(x - u - 1)} ${f1(top + slant)}L${f1(x + u + 1)} ${f1(top - slant)}`;
      g.path(`${d}V${f1(y - v - 6)}H${f1(x - u - 1)}Z`, "#e4dbc8", "", 0, 1);
      g.path(d, "", "#8d8371", 1.1, 1);
    }
    if (joy > 0.05) g.path(`M${f1(x - u - 1)} ${f1(y + v + 3)}V${f1(y + v - joy * v * 0.9)}Q${f1(x)} ${f1(y + v - joy * v * 2.1)} ${f1(x + u + 1)} ${f1(y + v - joy * v * 0.9)}V${f1(y + v + 3)}Z`, "#e4dbc8", "#8d8371", 1, 1);
    g.restore();
    g.oval(x, y, u, v, "", "#8d8371", 0.8, 0.8);
  }
  for (const n of a.wears) if (GARB[n] && GARB[n].head) GARB[n].head(g, a);
}

// ---- what it does all day ----

const bones = (r, x, more) => enter(r, new Bones(x, r.base, more));
// Goes there on its own two feet, and does not hurry. It ends when it is there.
const strolls = (r, s, x, v = 90, e = glide) => {
  if (Math.abs(x - s.x) > 4) s.d = x > s.x ? 1 : -1;
  return slide(r, s, "x", x, (Math.abs(x - s.x) / v) * 1000 + 120, e);
};
// From outside, and not too late.
const arrives = (r, s, x, ms = 2700) => strolls(r, s, x, Math.max(120, (Math.abs(x - s.x) / ms) * 1000), out);
// All the air that it has never had goes out of it.
function* sighs(r, s) {
  s.to({ slump: 0, lean: -5, head: -9, lid: 0.3, jaw: 0.1 }, 1.3);
  yield r.w8(430);
  s.to({ slump: 1.1, lean: 13, head: 16, lid: 0.35, jaw: 0.28 }, 1.3);
  r.fx("puff", off(r, s, 20 * s.d, 66, { vx: 34 * s.d, vy: 4, s: 0.7, grow: 0.6, life: 0.8 }));
  yield r.w8(620);
  s.to({ slump: 0.6, lean: 6, head: 5, jaw: 0 });
  yield r.w8(200);
}
// How should it know?
function* shrugs(r, s, ms = 650) {
  s.to({ rg: 1, rx: -17, ry: 53, lg: 1, lx: 25, ly: 53, slump: -0.3, head: 13, brow: -0.7, lid: 0.6, ny: -3 }, 0.9);
  yield r.w8(ms);
  s.to({ rg: 0, lg: 0, slump: 0.6, head: 4, brow: 0, lid: 0.5, ny: 0 });
  yield r.w8(200);
}
// Not that again.
function* palms(r, s, ms = 800) {
  s.to({ rg: 1, rx: 12, ry: 75, head: 13, lid: 0.05, slump: 0.9, lean: 9 });
  yield r.w8(150);
  S.pat();
  s.q.rattle = 0.6;
  yield r.w8(ms);
  s.to({ rg: 0, head: 4, lid: 0.5, slump: 0.6, lean: 5 });
}
// Shoo.
function* waves2(r, s, n = 3) {
  s.to({ brow: 0.6, lid: 0.6, rg: 1, ry: 58, lean: 8 });
  for (let i = 0; i < n; i++) {
    s.to({ rx: i % 2 ? 26 : 12, ry: i % 2 ? 50 : 60 }, 0.8);
    yield r.w8(170);
  }
  s.to({ rg: 0, brow: 0.3, lean: 5 });
}
// There. And do not come back.
function* points2(r, s, ms = 700) {
  s.to({ brow: 1, lid: 0.75, rg: 1, rx: 27, ry: 62, point: 1, lean: 11, slump: 0, jaw: 0.5 }, 0.8);
  s.q.rattle = 1;
  yield r.w8(ms);
  s.to({ rg: 0, point: 0, lean: 5, slump: 0.5, jaw: 0 });
}
// It shakes from top to toe, and one can hear it.
function* seethes(r, s, n = 6) {
  s.to({ brow: 1, lid: 0.8, slump: 0, lean: 2, rg: 1, rx: 13, ry: 45, lg: 1, lx: 15, ly: 45, jaw: 0.12 });
  for (let i = 0; i < n; i++) {
    s.q.rattle = 0.5 + i * 0.16;
    if (i % 2) S.pat();
    r.fx("steam", off(r, s, rnd(-8, 8), 96, { vx: rnd(-14, 14), vy: -34, s: 0.7, life: 0.6 }));
    yield r.w8(130);
  }
  s.to({ rg: 0, lg: 0 });
}
// That was too much for it.
function* fallsApart(r, s, ms = 900) {
  s.to({ jaw: 0.5, lid: 0.9, brow: -0.6 });
  s.q.rattle = 1;
  yield r.w8(170);
  s.to({ heap: 1, jaw: 0, head: 6 });
  S.crush();
  yield r.w8(330);
  for (let i = 0; i < 3; i++) r.later(i * 90, () => S.pat());
  r.burst("dust", 5, (i) => off(r, s, (i - 2) * 14, 3, { vx: (i - 2) * 40, vy: -26, s: 1, life: 0.6 }));
  s.to({ lid: 0.4, brow: 0 });
  yield r.w8(ms);
}
// Bone by bone.
function* pulls2(r, s, o = {}) {
  s.to(Object.assign({ heap: 0, lid: 0.5 }, o));
  for (let i = 0; i < 4; i++) {
    S.pat();
    yield r.w8(190);
  }
  s.q.rattle = 0.7;
}
// The thing that it looks at when it does not look at anything else. It is in its near hand.
function phone(r, s, o = {}) {
  const [x, y] = s.hand();
  return put(r, x, y, [12, 14, 12, 14], drawPhone, Object.assign({
    k: 0.01,
    soft: true,
    shows: 1,
    move(a) {
      if (a.leaving) return;
      const [u, v] = s.hand(a.far);
      a.k = Math.min(1, a.k + 0.12);
      a.x = u + 4 * s.d;
      a.y = v + 6;
      a.d = s.d;
      a.rot = (s.q.head * 0.3 + 14) * s.d;
    },
  }, o));
}
function drawPhone(g, a) {
  if (a.shows) g.glow("", -3, 0, 26, a.tint || "#bcd6ff", 0.42 * a.shows);
  solid(g, "M-5 -10H4Q6 -10 6 -8V8Q6 10 4 10H-5Q-7 10 -7 8V-8Q-7 -10 -5 -10Z", "#2f3350", 1.4, 0.9);
  g.path("M-5.4 -7.4H4.4V7.4H-5.4Z", a.shows ? tone("#1c1e33", a.tint || "#bcd6ff", a.shows) : "#15172a", "", 0, 1);
  if (a.dark) {
    // Whoever looks into it.
    g.save();
    g.clip("M-5.4 -7.4H4.4V7.4H-5.4Z");
    g.move(-1, 1.4);
    g.size(-0.36, 0.36);
    g.fade(0.55);
    drawSkull(g, a.dark);
    g.fade(1);
    g.restore();
  }
  if (a.shows > 0.5) {
    const t = a.age * (a.scrolls || 0);
    g.save();
    g.clip("M-5.4 -7.4H4.4V7.4H-5.4Z");
    for (let i = 0; i < 4; i++) {
      const y = ((((i * 6 - t * 9) % 24) + 24) % 24) - 10;
      g.path(`M-4 ${f1(y)}H3V${f1(y + 3.6)}H-4Z`, ["#ff9db2", "#8fd0c8", "#ffd27a", "#a99bff"][i], "", 0, 0.95);
    }
    g.restore();
  }
  g.path("M-6 -8V5", "", WH, 1, 0.4);
}
// Smile.
function flashes(r, f) {
  S.pat();
  r.fx("flash", at(r, f, { vy: 0, s: 1, grow: 5, life: 0.3 }));
  r.burst("twinkle", 3, () => at(r, f, { vx: rnd(-60, 60), vy: rnd(-60, 30), s: 1, life: 0.4 }));
}
Object.assign(BITS, {
  // A curl that nobody wants any more.
  fluff(g, p, a) {
    g.path("M-5 2Q-4 -5 1 -4Q5 -2 2 1Q-1 3 -1 -1", "", "#a5a9bf", 3.4, a);
    g.path("M-5 2Q-4 -5 1 -4Q5 -2 2 1Q-1 3 -1 -1", "", "#f1f2f8", 1.9, a);
  },
  flash(g, p, a) {
    g.glow("", 0, 0, 15, "#ffffff", a);
    g.path("M0 -9L1.4 -1.4L9 0L1.4 1.4L0 9L-1.4 1.4L-9 0L-1.4 -1.4Z", "#ffffff", "", 0, a);
  },
});
