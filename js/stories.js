// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab only does in certain clothes. Every outfit has scenes of its own, see OUTFIT.

// ---- what it holds ----

// aim: where it points, in degrees up from the ground, side: to the right or to the left.
Object.assign(PROP, {
  colt: {
    at: "ear",
    o: [0, 0],
    p(g, m) {
      g.size(m.side, 1);
      g.turn(-m.aim, 0, 0);
      g.path("M-4 1L-9 16Q-9 20 -4 20L2 19Q4 10 6 5Z", "#7a4a2a", "#4a2a14", 1.6, 1);
      g.path("M-7 -8H34V-2H14Q13 6 5 6H-5Z", "#aeb6cf", "#5c6480", 1.8, 1);
      g.path("M2 -10H15V3H2Z", "#8b93b0", "#5c6480", 1.4, 1);
      g.path("M5 -8V1M9 -8V1M12.6 -8V1", "", "#5c6480", 1.1, 1);
      g.path("M-7 -8L-11 -13M33 -8V-11", "", "#5c6480", 2.4, 1);
      g.path("M6 5Q9 11 13 5", "", "#5c6480", 1.8, 1);
      g.path("M17 -6.4H31", "", WH, 1.4, 0.8);
      if (m.flag > 0.02) {
        // So that is what was in it.
        const w = 46 * m.flag;
        g.path(`M34 -5H${f1(36 + w * 0.2)}`, "", "#7a5030", 2, 1);
        g.path(`M36 -6Q44 ${f1(-2 + 4 * Math.sin(m.aim))} ${f1(36 + w)} -5V${f1(-5 + 26 * m.flag)}Q44 ${f1(26 * m.flag - 2)} 36 ${f1(26 * m.flag - 6)}Z`, "#fffdf2", "#d8394f", 1.8, 1);
        if (m.flag > 0.7) {
          g.save();
          g.move(36 + w / 2, 8);
          g.size(m.side, 1);
          g.path("M-20 -6V6H-16.5Q-13 6 -13 3Q-13 0 -16 0H-20M-20 -6H-17Q-14 -6 -14 -3Q-14 0 -17 0M-10 6L-6 -6L-2 6M-8.4 2H-3.6M2 6V-6L9 6V-6M20 -4Q18 -6 16 -6Q12.5 -6 12.5 0Q12.5 6 16.5 6Q20 6 20 1H17", "", "#d8394f", 2.4, 1);
          g.restore();
        }
      }
    },
  },
  cane: {
    at: "fix",
    o: [104, 110],
    p(g, m) {
      g.move(104 + m.mx, 110 + m.my);
      g.turn(m.ma, 0, 0);
      g.path("M0 0V-50Q0 -60 -9 -60Q-17 -60 -17 -52", "", "#5e3a1e", 6.4, 1);
      g.path("M0 0V-50Q0 -60 -9 -60Q-17 -60 -17 -52", "", "#a9744a", 3.6, 1);
      g.path("M0 0V-5", "", "#3a2416", 6, 1);
    },
  },
  wand: {
    at: "ear",
    o: [0, 0],
    p(g, m) {
      g.turn(m.ma, 0, 0);
      g.path("M-3 9L3 -32", "", "#2b2740", 5.4, 1);
      g.path("M2.2 -27L3 -32", "", "#f6f8ff", 5, 1);
      g.glow("", 3, -33, 22, "#ffe9a0", m.lit);
      g.path("M3 -44L6 -36L14 -33L6 -30L3 -22L0 -30L-8 -33L0 -36Z", "#ffd84d", "#c99a12", 1.2, 1);
    },
  },
  lens: {
    at: "ear",
    o: [0, 0],
    eye: true,
    // e: the eye that it is held over, see the rig: open, gaze, and how far the glass is on its way there.
    p(g, m, e) {
      g.move(m.mx, m.my);
      g.turn(m.ma, 0, 0);
      g.path("M0 0V24", "", "#4a2a14", 7, 1);
      g.path("M0 2V22", "", "#a9744a", 4, 1);
      const near = e ? clamp(m.big * 4 - 3, 0, 1) : 0;
      g.oval(0, -17, 19, 19, near > 0 ? "#eef4ff" : "#cfe4ff", "#6b7390", 4.4, mix(0.35, 1, near));
      if (near > 0) {
        // What is behind it, only larger.
        g.save();
        g.clip("M-17 -17C-17 -27 -9 -34 0 -34C9 -34 17 -27 17 -17C17 -7 9 0 0 0C-9 0 -17 -7 -17 -17Z");
        const k = mix(1, 2.05, near);
        if (e.open > 0.16) {
          g.oval(e.gx * 0.8, -17 + e.gy * 0.6, 5.2 * k * mix(1, e.open, 0.25), 8.2 * Math.min(1.25, e.open) * k, INK, "", 0, 1);
          g.oval(e.gx * 0.9 + 3.4, -17 + e.gy * 0.6 - 6 * e.open, 3, 3, WH, "", 0, 1);
        } else g.path(`M-11 ${f1(-17 - e.c * 4)}Q0 ${f1(-17 + e.c * 13)} 11 ${f1(-17 - e.c * 4)}`, "", INK, 5.4, 1);
        g.restore();
      }
      g.oval(0, -17, 19, 19, "", "#aeb6cf", 3, 1);
      g.path("M-12 -23Q-9 -30 -2 -31", "", WH, 2.6, 0.9);
    },
  },
});
Object.assign(THINGS, {
  colt: { c: [10, 2], low: 12, ends: { bounce: 4, thud: 1, explode: 0.6 } },
  cane: { c: [100, 80], low: 5, ends: { bounce: 4, bonk: 1 } },
  wand: { c: [2, -16], low: 6, ends: { bounce: 3, explode: 1.6 } },
  lens: { c: [0, -8], low: 18, ends: { shatter: 3, bounce: 1.5 } },
});
Object.assign(COLORS, { colt: ["#aeb6cf", "#7a4a2a"], cane: ["#a9744a"], wand: ["#2b2740", "#ffd84d"], lens: ["#cfe4ff", "#ffffff", "#aeb6cf"] });
Object.assign(BITS, {
  spark(g, p, a) {
    g.path("M-5 0H5M0 -5V5", "", "#ffc21a", 2.2, a);
  },
  crack(g, p, a) {
    g.path("M-9 -8L-3 -1L-8 2L2 10M4 -10L9 -2L4 0L11 8", "", "#ffb300", 3.2, a);
  },
  glyph(g, p, a) {
    g.path(["M3 -6Q-1 -6 -1 -3Q-1 0 -4 0Q-1 0 -1 3Q-1 6 3 6", "M-3 -6Q1 -6 1 -3Q1 0 4 0Q1 0 1 3Q1 6 -3 6", "M4 -5L-4 0L4 5", "M-4 -5L4 0L-4 5", "M0 -4V-3.9M0 2V3Q0 5 -2 6", "M-4 -2H4M-4 3H4", "M3 -6L-3 6", "M-4 -5L4 5M4 -5L-4 5"][p.n % 8], "", p.col || "#5fe0b0", 2.4, a);
  },
  crumb(g, p, a) {
    g.oval(0, 0, 1.8, 1.5, "#d9a066", "#a9744a", 0.6, a);
  },
  // What is this? And why?
  ask(g, p, a) {
    g.path("M-4.4 -5.4C-4.4 -11.6 5 -11.8 5 -5.8C5 -1.8 0 -2 0 2.4M0 7.4V7.5", "", p.col || "#4f7fd0", 3.6, a);
  },
  feather(g, p, a) {
    g.path("M0 8Q-5 0 0 -9Q5 0 0 8ZM0 11V-4", "#d5dbe8", "#8b93b0", 1.2, a);
  },
  coin(g, p, a) {
    const k = Math.abs(Math.cos(p.age * 9 + p.rot));
    g.oval(0, 0, 5.5 * Math.max(0.15, k), 5.5, "#ffd23d", "#c99a12", 1.4, a);
  },
  trail(g, p, a) {
    g.path("M-7 0H7", "", "#e5405e", 3, a);
  },
  rose(g, p, a) {
    g.path("M0 2V16M0 9Q6 8 8 4", "", "#3f9357", 2, a);
    g.oval(0, -2, 5.6, 5.4, "#e5405e", "#9c2236", 1.2, a);
    g.path("M-2.6 -3Q0 -6 2 -3Q3 0 0 0", "", "#9c2236", 1.3, a);
  },
});
// A scene for two needs room between them: goes to where there is enough. Returns the direction. side: only that one will do.
function* stage(r, room, side) {
  const q = clearing(r, room, side);
  if (q) {
    // Between its things, or beside them.
    const far = Math.abs(q.x - r.m.x);
    if (far > 3) yield go(r, q.x, { v: clamp(far * 0.6, 62, 130), rate: clamp(far * 0.06, 9, 14) });
    return q.d;
  }
  const d = side && r.hi - r.lo > room ? side : freeSide(r);
  if (roomAt(r, d) < room && r.hi - r.lo > 200) yield go(r, clamp(d > 0 ? r.hi - room : r.lo + room, r.lo, r.hi));
  return d;
}
const faceTo = (r, a, o = {}) => r.to(Object.assign({ gx: clamp((a.x - r.m.x) / 14, -8, 8), gy: 0 }, o));
function poof(r, n = 10, far = 1) {
  S.crush();
  r.burst("puff", n, () => ({ x: 60 + rnd(-34, 34) * far, y: rnd(40, 106), vx: rnd(-80, 80) * far, vy: rnd(-70, 10), s: rnd(1, 1.8), grow: 0.6, life: rnd(0.5, 0.9) }));
}

// ---- the gunslinger ----

// The corner reaches down to the belt, and comes up with what hangs there. spin: how far it turns round on the way.
function* draws(r, d, spin = 0) {
  r.to({ ear: 1, ex: 2, ey: 74, gx: 4, gy: 4, b: 5 }, 1.9);
  yield r.w8(200);
  Object.assign(r.m, { side: 1, aim: -90, flag: 0 });
  r.setProp("colt");
  r.v.pr = r.g.pr = 1;
  r.hat.vx = 90;
  r.to({ ex: 0, ey: 0, gx: 6 * d, gy: 0, b: -6 * d, oL: 0.7, oR: 0.7 }, 1.8);
  // Round its own axis, if it is wanted on the other side.
  r.tw("side", d, 90);
  yield r.tw("aim", spin, spin ? 460 : 130, out);
  r.m.aim = 0;
  r.m.side = d;
}
// Twirls it, brings it down to the holster, and pushes it in.
function* holsters(r) {
  if (r.prop !== "colt") return;
  if (r.m.flag > 0.02) yield r.tw("flag", 0, 200);
  r.m.aim = ((r.m.aim + 180) % 360) - 180;
  r.to({ ear: 1, ex: 4, ey: -4, brow: 0, oL: 1, oR: 1 });
  yield r.tw("aim", r.m.aim + (r.m.aim > 0 ? 720 - r.m.aim : -r.m.aim - 720), 520);
  r.m.aim = 0;
  yield r.w8(60);
  r.tw("aim", -90, 190);
  r.to({ ex: 2, ey: 48, gx: 5, gy: 5, b: 6 }, 1.7);
  yield r.w8(160);
  yield r.tw("side", 1, 90);
  // In.
  r.setProp("");
  r.v.pr = r.g.pr = 0;
  r.to({ ey: 76 }, 1.8);
  S.pat();
  yield r.w8(170);
  r.hat.vx = -130;
  r.kick({ sy: -1.6 });
  r.to({ ex: 0, ey: 0, gx: 0, gy: 0, b: 0 });
  yield r.w8(240);
}
// Grows where nobody waters it, and has been waiting.
class Cactus extends Actor {
  constructor(r, x, d) {
    super(x, r.base);
    this.calm = true;
    this.k = 0; // how far it has come out of the ground
    this.d = d; // which way it looks
    this.lid = 0.5;
    this.gy = 0;
    this.lean = 0;
    this.arm = 0;
    this.hat = 1;
    this.joy = 0;
    this.grin = 0;
    this.wide = 0;
  }
  size() {
    return [60, 8, 60, 150];
  }
  step(dt) {
    if (!this.leaving) return;
    this.k -= dt * 3;
    if (this.k <= 0) this.gone = true;
  }
  leave() {
    this.leaving = true;
  }
  paint(g) {
    g.clip("M-90 -200H90V1H-90Z");
    g.move(0, (1 - this.k) * 100 + Math.abs(Math.sin(this.age * 16)) * -4 * this.joy);
    g.turn(this.lean, 0, 0);
    g.size(this.d, 1);
    const a = this.arm * 10,
      C = "#6d9468",
      R = "#44684a",
      // One of its arms: out, up, and thicker where it bends.
      arm = (s, y, x, top) => taper([[10 * s, y], [(x - 5) * s, y - 0.6], [x * s, y - 9], [x * s, (y + top) / 2 - 4], [x * s, top]], [5.6, 6.2, 6.6, 6.2, 5]);
    g.piece(arm(-1, -34, 27, -56 - a));
    g.piece(arm(1, -26, 27, -50 - a * 1.4));
    g.piece("M-14 2C-17 -20 -16.4 -46 -15 -62C-14 -73 -8 -78 0 -78C8 -78 14 -73 15 -62C16.4 -46 17 -20 14 2Z");
    g.body(C, 6, 1.1, "", 1);
    // Ribs, which come together at the top, and thorns along them in stars of three.
    let ribs = "",
      thorns = "";
    for (const x of [-10.4, -5, 0.6, 6, 10.8]) ribs += `M${x} 0C${f1(x * 1.24)} -26 ${f1(x * 1.14)} -56 ${f1(x * 0.3)} -76`;
    ribs += `M-27 -40V${f1(-58 - a)}M27 -32V${f1(-52 - a * 1.4)}M-22 -33.4Q-26 -34 -27 -40M22 -25.4Q26 -26 27 -32`;
    for (const [x, y] of [[-11.6, -12], [-12, -28], [-5, -20], [0.6, -10], [6.6, -24], [12, -12], [12, -30], [-10, -70], [9.6, -71], [0.4, -73], [-27, -47], [27, -40], [-27, -56 - a], [27, -50 - a * 1.4]]) thorns += `M${x} ${f1(y)}L${f1(x - 3)} ${f1(y - 2.4)}M${x} ${f1(y)}L${f1(x + 0.2)} ${f1(y - 3.8)}M${x} ${f1(y)}L${f1(x + 3)} ${f1(y - 2.2)}`;
    g.path(ribs, "", R, 1.2, 0.6);
    g.path(thorns, "", "#efe6cd", 0.8, 0.95);
    // A bad one, through and through: narrow eyes under one heavy brow, and a gold tooth.
    const e = this.wide ? 1.4 : 1,
      grin = Math.max(this.joy, this.grin || 0),
      jaw = 3 + 5 * grin + (this.joy ? 3 * Math.abs(Math.sin(this.age * 16)) : 0);
    for (const [x, s] of [[1, -1], [13, 1]]) {
      const h = 5 * e * (1 - this.lid * 0.45) * (this.joy ? 0.7 : 1);
      g.path(`M${x - 5} -54.6Q${x} ${f1(-55 - h * 1.5)} ${x + 5} -54.6Q${x} ${f1(-55 + h * 0.9)} ${x - 5} -54.6Z`, "#e9d48a", "#33452f", 1, 1);
      g.oval(x + 1.6, -55 + this.gy * 0.5, 1.8, Math.min(h, 2.9), INK, "", 0, 1);
      g.oval(x + 2.2, -56 + this.gy * 0.5, 0.6, 0.6, WH, "", 0, 1);
      g.path(`M${x - 3.6} -50.4Q${x} -48.8 ${x + 3.6} -50.6`, "", R, 1, 0.8);
      if (s < 0) g.path("M-4 -63L-8 -49", "", "#93b286", 1, 0.9);
    }
    g.path(this.wide ? "M-7 -67Q0 -66 7 -63Q14 -66 21 -67L19 -70Q12 -69 7 -66.4Q1 -69 -5 -70Z" : "M-8 -65Q0 -63 7 -57.6Q14 -63 22 -65L20 -69Q12 -67 7 -62.4Q1 -67 -6 -69Z", "#2b1f1a", "", 0, 1);
    if (grin > 0.05) {
      g.path(`M-5 -41Q7 ${f1(-37 + jaw * 0.3)} 20 -43Q18 ${f1(-38 + jaw)} 7 ${f1(-38 + jaw)}Q-3 ${f1(-38 + jaw)} -5 -41Z`, "#3a1a1e", "#2b1f1a", 1, 1);
      g.path("M-2.6 -40.4L-1.4 -36.6L1.6 -37.2L2 -39.6ZM2.6 -39.6L3 -36.4L6.6 -36.4L7 -39.4ZM12.4 -40L12 -37L15 -38L16.4 -41.4Z", "#efe6cd", "", 0, 1);
      g.path("M7.6 -39.4L8 -36.4L11.4 -36.8L11.8 -39.8Z", BRASS, "", 0, 1);
    }
    solid(g, "M7 -47Q1 -51 -6 -45.4Q-9 -43 -11.4 -46.4Q-11 -39.6 -4 -40.4Q2 -42 7 -45Q12 -42 18 -40.4Q25 -39.6 25.4 -46.4Q23 -43 20 -45.4Q13 -51 7 -47Z", "#3a2a24", 1.4, 0.6);
    g.move(0, -74);
    const k = this.hat ? 0.9 : 0.55; // under that hat there is another one: it had expected this
    g.size(k, k);
    HATS.cowboy(g, 0);
  }
}
// Rolls through every scene of that kind.
class Tumbleweed extends Actor {
  constructor(r, x, d, v = 210) {
    super(x, r.base);
    this.calm = true;
    this.d = d;
    this.v = v;
    this.h = 0;
    this.vy = 120;
    this.rot = 0;
    this.k = 1;
    this.stays = ["held", "drop", "fall", "thrown"];
    this.held = () => {};
    this.goal = null; // the speed that the wind wants it to have
    this.hops = []; // how hard it will bounce the next times, when somebody has to know that
    this.was = x;
    this.skims = false; // whether it stays close to the ground
  }
  size() {
    return [34, 10, 34, 70 + this.h];
  }
  bounce() {
    return this.hops.length ? this.hops.shift() : this.tied || this.skims ? 40 : rnd(90, 190);
  }
  // Where it will be in t seconds, if nothing gets in its way: [x, h].
  ahead(t) {
    let h = this.h,
      vy = this.vy,
      n = 0;
    for (let k = 0; k < t; k += 1 / 60) {
      vy -= 620 / 60;
      h += vy / 60;
      if (h <= 0) {
        h = 0;
        vy = this.hops[n++] || 120;
      }
    }
    return [this.x + this.v * this.d * t, h];
  }
  step(dt, r) {
    // tied: something else says where it is. It falls, and rolls over the ground, all the same.
    if (this.goal !== null) this.v = nears(this.v, this.goal, 2.2, dt);
    if (!this.tied) this.x += this.v * this.d * dt;
    this.vy -= 620 * dt;
    this.h += this.vy * dt;
    if (this.h <= 0) {
      this.h = 0;
      this.vy = this.tied && Math.abs(this.x - this.was) < 0.2 ? 0 : this.bounce();
    }
    this.rot += clamp(this.x - this.was, -40, 40) * 2.73;
    this.was = this.x;
    if (!this.tied && (this.x < -20 || this.x > r.U + 20)) this.gone = true;
  }
  leave() {
    if (this.tied || this.v < 100) this.goal = 230;
    this.tied = false;
  }
  paint(g) {
    g.move(0, -21 - this.h);
    g.turn(this.rot, 0, 0);
    // Dry twigs, bent into a ball: dark ones at the back, pale ones in front, and ends that stick out.
    for (const [n, c, w, o] of [[8, "#6b5232", 1.8, 0], [9, "#9a7b4c", 1.5, 2.1], [8, "#c9a86c", 1.2, 4.3]]) {
      let d = "";
      for (let i = 0; i < n; i++) {
        const q = (i / n) * 6.283 + o,
          l = 1.7 + ((i * 7) % 5) * 0.3,
          R = 20.4 - ((i * 3) % 4),
          bow = 0.16 + ((i * 5) % 7) * 0.13,
          a = [Math.cos(q) * R, Math.sin(q) * R],
          b = [Math.cos(q + l) * R, Math.sin(q + l) * R],
          m = [Math.cos(q + l / 2) * R * (1.24 - bow * 1.5), Math.sin(q + l / 2) * R * (1.24 - bow * 1.5)];
        d += `M${f1(a[0])} ${f1(a[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}`;
        if (i % 2) d += `L${f1(b[0] * 1.24 + 2)} ${f1(b[1] * 1.2 - 1)}`;
      }
      g.path(d, "", c, w, 1);
    }
  }
}
function* shoots(r, d) {
  r.kick({ b: -90 * d, ear: 8 });
  r.fx("boom", { x: 60 + (34 + 44) * d + (d > 0 ? 0 : 34), y: 26, vy: 0, s: 0.5, grow: 0.4, life: 0.16 });
  r.burst("puff", 3, () => ({ x: 60 + 70 * d, y: 26, vx: rnd(10, 70) * d, vy: rnd(-50, -10), s: 0.7, grow: 0.5, life: 0.6 }));
  S.crush();
  r.m.aim = 34;
  yield r.tw("aim", 0, 170);
}
// The villain laughs. Tab does not: it does not understand what has just happened, and would rather be somewhere else.
function* gloats(r, c, d) {
  c.wide = 0;
  c.lid = 0.5;
  c.gy = 0;
  slide(r, c, "grin", 1, 260);
  slide(r, c, "lean", -9 * d, 500);
  faceTo(r, c, { oL: 1.5, oR: 1.5, brow: -0.5, c: 0.5, sy: 1.06, b: -4 * d });
  yield r.w8(520);
  c.joy = 1;
  for (let i = 0; i < 6; i++) {
    laughs(r, at(r, c, { y: -8, vy: -46, s: rnd(0.95, 1.15), life: 0.9 }));
    if (i === 1) r.to({ gx: 0, oL: 1.7, oR: 1.3, b: 0 }); // Did anybody else see that?
    if (i === 3) {
      r.to({ gx: 7 * d, oL: 1.1, oR: 1.6, sy: 0.92 });
      sweat(r, -d);
    }
    yield r.w8(230);
  }
  c.joy = 0;
  // One of its spines, only to make itself clear. It goes through the hat.
  c.lid = 0.8;
  slide(r, c, "lean", 8 * d, 200);
  yield r.w8(330);
  slide(r, c, "lean", -13 * d, 80);
  const n = put(r, c.x - 24 * d, c.y + 62, [14, 5, 14, 5], (g) => g.path("M-11 0L11 -1.6V1.6Z", "#f4ffe9", "#2c7a4b", 1.2, 1), { rot: 0 });
  yield slide(r, n, "x", r.m.x + 22 * d, 130, lin);
  n.gone = true;
  S.pat();
  r.hat.vx = -150 * d;
  r.hat.vy = 70;
  r.squeeze = true;
  r.to({ sy: 0.74, b: -13 * d }, 1.8);
  yield* tremble(r, 9);
  r.squeeze = false;
  r.to({ oL: 1.6, oR: 1.6, sy: 0.9, b: -8 * d, gx: 7 * d });
  yield go(r, clamp(r.m.x - 36 * d, r.lo, r.hi), { v: 70, rate: 14, lean: 0, keep: 1 });
  // The feet stop. Only the eyes stay where they were.
  r.to({ ga: 0 });
  faceTo(r, c, { oL: 1.5, oR: 1.5, brow: -0.5 });
  yield r.w8(450);
}
const DUELS = {
  // There was a flag in it. In both of them.
  *flag(r, c, d) {
    r.tw("flag", 1, 200, spring2);
    r.kick({ ear: 5 });
    c.wide = 1;
    c.lid = 0;
    r.to({ oL: 1.6, oR: 1.6, brow: 0 });
    yield r.w8(1000);
    faceTo(r, c, { oL: 1.1, oR: 1.1 });
    yield r.w8(400);
    yield* gloats(r, c, d);
    r.tw("flag", 0, 200);
    yield r.w8(250);
  },
  // Right through the hat.
  *hat(r, c, d) {
    yield* shoots(r, d);
    r.flung.push({ what: "hat", hat: "cowboy", thing: { c: [0, -12], low: 6 }, m: {}, x: c.x, y: 110 - c.y - 76, rot: 0, k: 0.9, vx: 170 * d, vy: -420, vr: 600 * d, end: "bounce", age: 0, hits: 0, rest: 0, gone: 1 });
    c.hat = 0;
    c.wide = 1;
    c.lid = 0;
    yield slide(r, c, "lean", 9 * d, 70, out);
    yield slide(r, c, "lean", 0, 400, spring2);
    c.gy = -4;
    yield r.w8(700);
    // Another hat. Who does that?
    c.gy = 0;
    r.to({ brow: 0, oL: 1.6, oR: 1.1, b: 5 * d });
    yield r.w8(900);
    yield* gloats(r, c, d);
  },
  // Out it came. That is all one can say about its speed.
  *lazy(r, c, d) {
    yield* shoots(r, d);
    const b = put(r, r.m.x + 74 * d, r.fl + 84, [16, 12, 16, 12], (g, a) => {
      g.path("M-9 -4.6H2Q9 -4 10.6 0Q9 4 2 4.6H-9Z", "#ffc94d", "#8a5a12", 1.7, 1);
      g.path("M-5 -4V4", "", "#8a5a12", 1.6, 1);
      g.path("M-1 -2.6H4", "", "#fff3cf", 1.4, 0.9);
      // It is not even properly awake.
      if (a.lid2 > 0.5) g.path("M4.6 -0.6H7.4", "", INK, 1.4, 1);
      else g.oval(6, -0.6, 1, 1.4, INK, "", 0, 1);
    }, { d, lid2: 1 });
    const x0 = b.x,
      stop = c.x - 52 * d,
      y0 = b.y;
    c.lid = 0.1;
    r.to({ brow: 0, oL: 1.3, oR: 1.3 });
    const goes = (from, to, ms, e) =>
      r.fn("path", ms, (p) => {
        b.x = mix(from, to, p);
        b.y = y0 + Math.sin(b.age * 5) * 3;
        b.rot = Math.cos(b.age * 5) * 5;
        watch(r, b.x, b.y);
        c.gy = clamp((c.y + 55 - b.y) / 40, -5, 4);
      }, e);
    yield goes(x0, mix(x0, stop, 0.45), 2000, ease);
    // Both of them look at each other. Both of them look at it again.
    faceTo(r, c, { oL: 0.9, oR: 0.9 });
    c.lid = 0.5;
    yield r.w8(700);
    watch(r, b.x, b.y);
    // Perhaps it needs some help.
    yield go(r, clamp(b.x - 62 * d, r.lo, r.hi), { v: 60, rate: 9, lean: 4 });
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 1.12, b: -7 * d, oL: 0, oR: 0, c: 0.4 });
      yield r.w8(330);
      r.to({ sy: 0.9, b: 14 * d });
      r.burst("gust", 3, (k) => ({ x: 60 + 26 * d, y: 22 + k * 8, vx: 130 * d, s: 0.6, life: 0.3 }));
      b.lid2 = 0;
      yield goes(b.x, mix(b.x, stop, i ? 1 : 0.5), 650, out);
    }
    r.to({ sy: 1, b: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(450);
    // There it is. Nearly. It has had enough.
    b.lid2 = 1;
    c.lid = 0;
    yield slide(r, b, "rot", 80, 260);
    Object.assign(b, { g: 800, vx: 12 * d, vy: 0, vr: 60, bounce: 0.4, low: 5 });
    b.landed = (a) => { a.rot = 0; };
    r.to({ gx: 6 * d, gy: 6 });
    c.gy = 5;
    yield r.w8(900);
    r.fx("z", off(r, b, 0, 14, { vy: -16, sway: 4, s: 0.6, life: 1.2 }));
    faceTo(r, c, { oL: 0.8, oR: 1.1 });
    c.gy = 0;
    yield r.w8(700);
    yield* gloats(r, c, d);
    b.leave(r);
    yield r.w8(250);
  },
};
CLIPS.duel = function* (r) {
  // It holds that thing in the corner on the right, and points it to the right. Never at its own hat.
  const d = yield* stage(r, 270, 1),
    far = clamp(roomAt(r, d) - 10, 130, 250);
  r.to({ gx: 6 * d, ear: 0.8 });
  const w = enter(r, new Tumbleweed(r, d > 0 ? -18 : r.U + 18, d, 260 * Math.max(1, roomAt(r, -d) / 520)));
  yield r.w8(900);
  const c = enter(r, new Cactus(r, r.m.x + far * d, -d));
  slide(r, c, "k", 1, 420, spring2);
  r.burst("dust", 5, () => at(r, c, { x: 60 + c.x - r.m.x + rnd(-22, 22), y: 106, vx: rnd(-60, 60), vy: -20, s: rnd(0.7, 1.2), life: 0.6 }));
  r.kick({ ear: 10, sy: 2 });
  r.to({ oL: 1.4, oR: 1.4, gx: 7 * d });
  yield r.w8(650);
  // Eye to eye.
  r.to({ oL: 0.5, oR: 0.5, brow: 0.9, b: 5 * d, sy: 0.96 }, 0.6);
  c.lid = 0.8;
  yield r.w8(900);
  r.hat.vx = -90 * d;
  sweat(r, -d);
  yield r.w8(800);
  for (const k of [1, -1]) {
    r.to({ [d > 0 ? "rx" : "lx"]: 5 * d, b: (5 + 2 * k) * d });
    yield r.w8(260);
  }
  c.arm = 0.5;
  yield r.w8(700);
  r.to({ lid: 0 });
  yield r.w8(110);
  r.to({ lid: 1 });
  yield r.w8(500);
  // Now.
  yield* draws(r, d);
  c.arm = 1;
  const how = (r.lastDuel = pick(Object.keys(DUELS).filter((n) => n !== r.lastDuel)));
  yield* DUELS[how](r, c, d);
  if (w.leave) w.leave();
  // It puts the gun away, and does not let that plant out of its sight. Down it goes, with a grin.
  r.to({ gx: 6 * d, gy: 0, b: -4 * d, oL: 1.2, oR: 1.2, c: 0.5, brow: -0.3, sy: 0.96 });
  yield* holsters(r);
  yield r.w8(250);
  c.leave();
  yield r.w8(700);
  // What was that?
  r.to({ gx: 0, gy: 0, b: 0, oL: 1.4, oR: 1 });
  yield r.w8(700);
  r.to({ t: 7, oL: 0.9, oR: 1.3 });
  sweat(r, -d);
  yield r.w8(700);
  r.to({ t: 0 });
  rest(r);
};

// A rope with a loop. The rope hangs, swings and pulls tight by itself between the corner that holds it and the knot; the loop
// is a ring in the air, with a far side behind things and a near side in front of them.
const STRANDS = 13;
class Lasso extends Actor {
  constructor(r) {
    super(r.m.x, r.base);
    this.calm = true;
    this.pinned = true; // one end of it is where the tip of the corner is
    const [x, y] = this.hand(r);
    this.cx = x;
    this.cy = y;
    this.w = 0; // how wide the loop is
    this.h = 0.3; // how much one sees of it from above
    this.tilt = 0;
    this.ph = 0; // where on it the knot is
    this.spin = 11;
    this.slack = 0.1;
    this.long = 0; // the length of the rope, when that matters more than how slack it is
    this.mode = "whirl";
    this.wide = 36;
    this.lean = 0;
    this.on = null; // what it has caught: a function that says where that is
    this.pts = [];
    for (let i = 0; i <= STRANDS; i++) this.pts.push([x, y, x, y]);
    this.box = [60, 20, 60, 200];
  }
  hand(r) {
    return r.tip || [r.m.x + 34, r.fl + 80];
  }
  size() {
    return this.box;
  }
  knot() {
    const a = (this.tilt * Math.PI) / 180,
      u = Math.cos(this.ph) * this.w,
      v = Math.sin(this.ph) * this.w * this.h;
    return [this.cx + u * Math.cos(a) + v * Math.sin(a), this.cy - v * Math.cos(a) + u * Math.sin(a)];
  }
  step(dt, r) {
    if (dt <= 0) return;
    this.x = r.m.x;
    this.y = r.base;
    const ox = this.cx,
      oy = this.cy;
    if (this.mode === "whirl") {
      // Over the hat, round and round. The corner leads, the loop follows, and the rest of Tab leans against it.
      const q = this.ph;
      springs(this, "cx", r.m.x + 6 + this.lean * 26 + Math.cos(q) * 11, 120, 14, dt);
      springs(this, "cy", r.oy() + 148 + Math.sin(q) * 5, 120, 14, dt);
      this.w = nears(this.w, this.wide, 5, dt);
      this.h = nears(this.h, 0.27 + 0.05 * Math.sin(q * 0.5), 8, dt);
      r.g.ex = Math.cos(q) * 9;
      r.g.ey = -6 - Math.sin(q) * 4;
      r.g.b = this.lean * 9 - Math.cos(q) * 3.4;
    } else if (this.on) {
      [this.cx, this.cy] = this.on();
      // The knot comes round to the side that pulls.
      if (this.long) this.ph += (((((this.cx > r.m.x ? Math.PI : 0) - this.ph) % 6.283) + 9.425) % 6.283 - 3.1416) * Math.min(1, dt * 12);
    }
    this.ph += this.spin * dt;
    const vx = (this.cx - ox) / dt,
      to = this.on ? 0 : clamp(-vx * 0.028, -26, 26) + (this.mode === "whirl" ? Math.sin(this.ph) * 7 : 0);
    springs(this, "tilt", to, 160, 15, dt);
    const [ax, ay] = this.hand(r),
      [bx, by] = this.w > 1 || this.on ? this.knot() : [this.cx, this.cy],
      p = this.pts,
      far = Math.hypot(bx - ax, by - ay),
      rest = (this.long ? Math.max(far * 1.004, this.long) : far * (1 + this.slack) + 3) / STRANDS,
      h = Math.min(dt, 0.02),
      low = r.base + 2,
      // A rope that is pulled does not hang.
      sag = this.long ? 1150 * clamp((this.long - far) / (this.long * 0.15), 0.06, 1) : 1150;
    for (let i = 1; i < STRANDS; i++) {
      const q = p[i],
        ux = (q[0] - q[2]) * 0.965,
        uy = (q[1] - q[3]) * 0.965;
      q[2] = q[0];
      q[3] = q[1];
      q[0] += ux;
      q[1] += uy - sag * h * h;
    }
    p[0][0] = ax;
    p[0][1] = ay;
    p[STRANDS][0] = bx;
    p[STRANDS][1] = by;
    for (let n = 0; n < 9; n++)
      for (let i = 0; i < STRANDS; i++) {
        const a = p[i],
          b = p[i + 1],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          d = Math.hypot(dx, dy) || 0.001,
          e = (d - rest) / d,
          s = i === 0 ? 0 : i === STRANDS - 1 ? 1 : 0.5;
        a[0] += dx * e * s;
        a[1] += dy * e * s;
        b[0] -= dx * e * (1 - s) * (i === STRANDS - 1 ? 0 : 1);
        b[1] -= dy * e * (1 - s) * (i === STRANDS - 1 ? 0 : 1);
      }
    // Nobody pulls so fast that the rope would not come along.
    for (let i = 1; i < STRANDS; i++) {
      const k = i / STRANDS,
        x = ax + (bx - ax) * k,
        y = ay + (by - ay) * k,
        off2 = Math.hypot(p[i][0] - x, p[i][1] - y),
        most = Math.max(26 + far * 0.6, this.long * 0.5);
      if (off2 > most) {
        p[i][0] = x + ((p[i][0] - x) * most) / off2;
        p[i][1] = y + ((p[i][1] - y) * most) / off2;
        p[i][2] = p[i][0];
        p[i][3] = p[i][1];
      }
    }
    let l = 40,
      e = 40,
      u = 60;
    for (const q of p) {
      if (q !== p[0] && q !== p[STRANDS]) q[1] = Math.max(q[1], low);
      l = Math.max(l, this.x - q[0]);
      e = Math.max(e, q[0] - this.x);
      u = Math.max(u, q[1] - this.y);
    }
    this.box = [Math.max(l, this.x - this.cx + this.w) + 12, 16, Math.max(e, this.cx + this.w - this.x) + 12, Math.max(u, this.cy + this.w * 0.6 - this.y) + 14];
  }
  // One half of the ring. It is not quite round, and what is not round travels along it.
  arch(near) {
    const a = (this.tilt * Math.PI) / 180,
      n = 14,
      wob = this.on ? 0.015 : 0.045,
      list = [];
    for (let i = 0; i <= n; i++) {
      const t = (near ? 0 : Math.PI) + (i / n) * Math.PI,
        k = 1 + wob * Math.sin(3 * (t - this.ph) + this.age * 5) + wob * Math.sin(2 * t - this.age * 7),
        u = Math.cos(t) * this.w * k,
        v = Math.sin(t) * this.w * this.h * k;
      list.push([this.cx + u * Math.cos(a) + v * Math.sin(a) - this.x, -(this.cy - v * Math.cos(a) + u * Math.sin(a) - this.y)]);
    }
    return list;
  }
  strand(g, p, dim) {
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`,
      turns = "";
    for (let i = 1; i < p.length - 1; i++) d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${f1((p[i][0] + p[i + 1][0]) / 2)} ${f1((p[i][1] + p[i + 1][1]) / 2)}`;
    const z = p[p.length - 1];
    d += `L${f1(z[0])} ${f1(z[1])}`;
    g.path(d, "", "#6b4a1e", 4.8, 1);
    g.path(d, "", dim ? "#c39b5a" : "#e3c084", 2.9, 1);
    // It is twisted.
    for (let i = 0; i < p.length - 1; i++) {
      const [x, y] = p[i],
        dx = p[i + 1][0] - x,
        dy = p[i + 1][1] - y,
        l = Math.hypot(dx, dy),
        m = Math.min(5, Math.floor(l / 5));
      if (l < 4) continue;
      const ux = dx / l,
        uy = dy / l;
      for (let k = 0; k < m; k++) {
        const q = (k + 0.5) / m,
          px = x + dx * q,
          py = y + dy * q;
        turns += `M${f1(px - ux * 1.1 - uy * 1.1)} ${f1(py - uy * 1.1 + ux * 1.1)}L${f1(px + ux * 1.1 + uy * 1.1)} ${f1(py + uy * 1.1 - ux * 1.1)}`;
      }
    }
    if (turns) g.path(turns, "", "#9a7337", 1.1, 0.9);
  }
  paintBack(g) {
    if (this.w > 2) this.strand(g, this.arch(false), true);
  }
  paint(g, r) {
    // The corner may have moved a little since. The rope does not let go of it.
    const [ax, ay] = this.hand(r),
      dx = ax - this.pts[0][0],
      dy = ay - this.pts[0][1];
    this.strand(g, this.pts.map(([x, y], i) => {
      const k = Math.max(0, 1 - i / 5);
      return [x + dx * k - this.x, this.y - y - dy * k];
    }));
    if (this.w > 2) this.strand(g, this.arch(true));
    if (this.w > 2 || this.on) {
      const [x, y] = this.knot(),
        [u, v] = this.pts[STRANDS - 1];
      g.save();
      g.move(x - this.x, this.y - y);
      g.turn((Math.atan2(this.y - v - (this.y - y), u - x) * 180) / Math.PI, 0, 0);
      g.oval(1.5, 0, 4.6, 3.4, "#e3c084", "#6b4a1e", 1.5, 1);
      g.path("M0 -2.6V2.6M3 -2.6V2.6", "", "#6b4a1e", 1.1, 1);
      g.restore();
    }
  }
}
// The loop flies there in a curve, opens on the way, and lays itself over it. at: says where that is now. It is aimed at where
// that will be, lead further on: a rope does not turn corners. Only at the very end it makes up for what was wrong with that.
function* throwsLoop(r, q, at2, ms, o = {}) {
  q.mode = "fly";
  const x0 = q.cx,
    y0 = q.cy,
    w0 = q.w,
    h0 = q.h;
  q.spin = 5;
  q.slack = 0.2;
  const aim = at2();
  aim[0] += o.lead || 0;
  yield r.fn("rope", ms, (p) => {
    const now = at2(),
      e = p ** 5,
      x = mix(aim[0], now[0], e),
      y = mix(aim[1], now[1], e);
    q.cx = mix(x0, x, p);
    q.cy = mix(y0, y, p * p) + Math.sin(p * Math.PI) * (o.high || 46);
    q.w = mix(w0, o.w || 30, p) + Math.sin(p * Math.PI) * 7;
    q.h = mix(h0, 0.34, p) + Math.sin(p * Math.PI) * 0.34;
  }, lin);
}
// Something that rolls is not where it was when the rope was thrown. The throw goes to the place where both of them arrive at
// the same time, and after that only its weight has a say.
const FLIGHT = 0.5, // seconds
  WINDUP = 0.25,
  REACH = 150;
function* meets(r, q, w, miss = false) {
  let T = FLIGHT;
  w.hops = [120, 120, 120];
  if (miss) {
    // The last time that it touches the ground before the loop is there, it jumps.
    let t = 0,
      n = -1,
      h = w.h,
      vy = w.vy;
    while (n < 0 || t < 0.14) {
      t += 1 / 60;
      vy -= 620 / 60;
      h += vy / 60;
      if (h <= 0) {
        h = 0;
        vy = 120;
        n++;
        if (t >= 0.14) break;
      }
    }
    T = t + 0.27;
    w.hops = [120, 120, 120].map((v, i) => (i === n ? 450 : v));
  }
  const [x1, h1] = miss ? [w.ahead(T)[0], 0] : w.ahead(T),
    y1 = r.base + h1 + 46,
    x0 = q.cx,
    y0 = q.cy,
    w0 = q.w,
    h0 = q.h,
    g = 1100,
    up = (y1 - y0 + 0.5 * g * T * T) / T,
    drag = 0.12;
  q.spin = 5;
  q.slack = 0.14;
  yield r.fn("rope", T * 1000, (p) => {
    const t = p * T;
    q.cx = mix(x0, x1, p);
    q.cy = y0 + up * t - 0.5 * g * t * t;
    q.w = mix(w0, 31, p) + Math.sin(p * Math.PI) * 7;
    q.h = mix(h0, 0.34, p) + Math.sin(p * Math.PI) * drag;
  }, lin);
}
// Pulls it tight. What is in it stays in it.
function* pullsTight(r, q, on, w) {
  q.on = on;
  q.spin = 0;
  const w0 = q.w,
    k0 = q.slack,
    ph = q.ph,
    side = Math.cos(ph) * (r.m.x - q.cx) < 0 ? Math.PI : 0;
  S.fold();
  yield r.fn("rope", 170, (p) => {
    q.w = mix(w0, w, p);
    q.slack = mix(k0, 0.01, p);
    // The knot comes round to the side that pulls.
    q.ph = ph + ((((q.cx > r.m.x ? Math.PI : 0) - ph) % 6.283 + 9.425) % 6.283 - 3.1416) * p;
  });
  return side;
}
// Takes it in again: the loop closes, and all of it is gone behind the corner.
function* takesIn(r, q, ms = 380) {
  q.mode = "home";
  q.on = null;
  const x0 = q.cx,
    y0 = q.cy,
    w0 = q.w;
  r.to({ ey: 8, ex: 0 });
  yield r.fn("rope", ms, (p) => {
    const [x, y] = q.hand(r),
      e = p * p;
    q.cx = mix(x0, x, e);
    q.cy = mix(y0, y, e) + Math.sin(p * Math.PI) * 16;
    q.w = w0 * (1 - p);
    q.slack = 0.12 * (1 - p);
  }, lin);
  q.gone = true;
  r.kick({ ear: 8 });
  r.to({ ex: 0, ey: 0 });
}
// Back, and then with all of it forward.
function* windsUp(r, q, s) {
  q.lean = -s;
  q.spin = 15;
  r.to({ sy: 0.88, gx: 7 * s, oL: 0.7, oR: 0.7, brow: 0.5 });
  yield r.w8(230);
  q.mode = "fly";
  r.to({ b: 15 * s, sy: 1.08, ex: 20 * s, ey: 2, brow: 0 }, 1.7);
  r.kick({ b: 90 * s });
}
ENDS.lasso = {
  // The loop is larger than the plan. It comes down round Tab.
  *own(r, d, q, w) {
    yield* windsUp(r, q, d);
    w.leave();
    const x0 = r.m.x;
    r.later(260, () => r.to({ gx: 0, gy: -8, oL: 1.6, oR: 1.6, brow: 0, b: 0, ex: 0, ey: 0 }));
    yield* throwsLoop(r, q, () => [r.m.x + 60 * d, r.oy() + 150], 380, { w: 54, high: 40 });
    const x1 = q.cx,
      y1 = q.cy;
    yield r.fn("rope", 420, (p) => {
      q.cx = mix(x1, r.m.x, ease(p));
      q.cy = mix(y1, r.oy() + 40, p * p);
      q.w = mix(54, 50, p);
      q.h = 0.3;
    }, lin);
    r.m.qv = 110;
    r.tw("qx", 0.62, 170, spring2);
    r.kick({ sy: 5, ear: 14 });
    r.to({ sy: 1.12, oL: 1.7, oR: 1.7, gy: 0 });
    yield* pullsTight(r, q, () => [r.m.x, r.oy() + 40 * r.v.sy], 24);
    yield r.w8(600);
    for (let i = 0; i < 4; i++) {
      r.jump(150);
      r.to({ t: i % 2 ? 6 : -6 });
      yield r.w8(330);
    }
    r.to({ t: 0 });
    r.squeeze = true;
    yield* tremble(r, 8);
    r.squeeze = false;
    // Out of it, upwards. The loop stays where it is, and lies down.
    const fx = q.cx,
      fy = q.cy;
    q.on = null;
    q.mode = "fly";
    q.slack = 0.3;
    r.tw("qx", 1, 260, spring2);
    r.jump(330);
    r.fn("rope", 420, (p) => {
      q.cx = fx;
      q.cy = mix(fy, r.base + 5, p * p);
      q.w = mix(24, 44, ease(p));
      q.h = mix(0.3, 0.16, p);
    }, lin);
    yield r.w8(750);
    dust(r, 4);
    r.to({ gx: 3, gy: 7, oL: 0.7, oR: 0.7 });
    yield r.w8(700);
    yield* takesIn(r, q);
  },
  // Nothing was meant to be caught. This is art.
  *art(r, d, q, w) {
    w.leave();
    const x = () => r.m.x;
    r.to({ gx: 0, gy: -5, oL: 1, oR: 1, brow: 0 });
    q.mode = "fly";
    q.spin = 9;
    const ring = (ms, w1, y1, h1) => {
      const w0 = q.w,
        y0 = q.cy - r.oy(),
        h0 = q.h,
        x0 = q.cx - r.m.x;
      return r.fn("rope", ms, (p) => {
        q.cx = x() + mix(x0, 0, p) + Math.cos(q.ph) * 5;
        q.cy = r.oy() + mix(y0, y1, p) + Math.sin(q.ph * 2) * 2;
        q.w = mix(w0, w1, p);
        q.h = mix(h0, h1, p);
        r.g.ex = Math.cos(q.ph) * 8;
        r.g.ey = -10 - Math.sin(q.ph) * 4;
        r.g.b = -Math.cos(q.ph) * 4;
      });
    };
    // Large, over its head, and down round all of it.
    yield ring(500, 62, 165, 0.24);
    yield ring(700, 66, 46, 0.26);
    r.to({ oL: 0, oR: 0, c: -1, gy: 0 });
    yield ring(900, 68, 22, 0.24);
    // Up and down, like a lift.
    yield ring(620, 66, 112, 0.26);
    yield ring(620, 68, 14, 0.22);
    r.fx("twinkle", { x: 108, y: 60, vy: -10, s: 1, life: 0.6 });
    // And a jump into the air, with the rope under it.
    for (let i = 0; i < 2; i++) {
      r.to({ oL: 1.2, oR: 1.2, gy: 5 });
      r.jump(270);
      yield ring(430, 60 - i * 6, -2, 0.2);
      yield ring(260, 66, 24, 0.24);
    }
    if (Math.random() < 0.45) {
      // One too many.
      r.to({ oL: 1.6, oR: 1.6 });
      yield* pullsTight(r, q, () => [r.m.x, r.oy() + 10], 30);
      r.tw("spin", -84 * d, 300, inn);
      yield r.w8(300);
      r.m.y = sink(r.m.spin);
      S.crush();
      dust(r, 5);
      r.to({ orb: 0.7, oL: 0.6, oR: 0.6 });
      yield r.w8(1000);
      r.tw("y", 0, 260);
      r.to({ orb: 0 });
      yield* takesIn(r, q);
      yield r.tw("spin", 0, 260);
      bored(r);
      yield r.w8(500);
    } else {
      yield ring(420, 30, 150, 0.3);
      yield* takesIn(r, q);
      r.to({ sy: 0.86, b: 9 * d, oL: 0, oR: 0, c: -1 });
      r.hat.vy = 60;
      yield r.w8(800);
    }
  },
  // It has got it. The question is who has got whom.
  *weed(r, d, q, w) {
    yield* windsUp(r, q, d);
    yield* meets(r, q, w);
    // The loop drops over it, and goes along with it. Nothing has stopped it yet.
    const on = () => [w.x, r.base + 22 + w.h],
      c0 = [q.cx - w.x, q.cy - r.base - w.h],
      w0 = q.w;
    q.long = Math.max(120, Math.hypot(w.x - q.hand(r)[0], r.base + 22 - q.hand(r)[1]));
    q.spin = 0;
    yield r.fn("rope", 130, (p) => {
      q.cx = w.x + mix(c0[0], 0, p);
      q.cy = r.base + w.h + mix(c0[1], 22, p * p);
      q.w = mix(w0, 25, p);
    }, lin);
    q.on = on;
    S.fold();
    r.fn("rope", 160, (p) => {
      q.w = mix(25, 21, p);
      q.h = mix(q.h, 0.3, p);
    });
    // What a throw!
    r.to({ oL: 0, oR: 0, c: -1, b: -4 * d, ex: 4 * d, ey: -4, sy: 1.06, brow: 0 });
    r.fx("twinkle", { x: 60 + 34 * d, y: 30, vy: 0, s: 1, life: 0.5 });
    // It just rolls on. Past Tab, with the rope behind it, for as long as there is rope.
    const run = -d,
      past = () => (w.x - r.m.x) * run;
    w.goal = Math.max(w.v, 300);
    let late = false;
    const x9 = r.m.x;
    yield* until(r, () => {
      if (past() > -70 && !late) {
        late = true;
        r.to({ oL: 1.2, oR: 1.2, c: 0.4, sy: 1, b: 0, ex: 0 });
      }
      if (late) r.to({ gx: clamp(past() / 9, -7, 7) * run, gy: 4 });
      const [hx, hy] = q.hand(r);
      // Never out of the picture with the rope still on it.
      if (past() > 60 && (w.x < 40 || w.x > r.U - 40)) return true;
      return w.gone || (past() > 40 && Math.hypot(w.x - 21 * run - hx, r.base + 22 + w.h - hy) >= q.long * 0.97);
    }, 2500);
    if (w.gone || r.m.x !== x9) return;
    // And there the rope ends. The two of them have one speed now, the ground takes it away from them, and that takes a while.
    const gap = w.x - r.m.x,
      v0 = w.v,
      room = Math.max(0, (run > 0 ? r.hi - r.m.x : r.m.x - r.lo) - 4),
      u0 = v0 * 0.72,
      far = Math.min(room, Math.abs(gap) + 60 < roomAt(r, run) ? u0 * 0.85 : 30),
      a = r.m.x,
      // As far away as the rope lets it.
      taut = () => {
        const [hx, hy] = q.hand(r),
          dy = hy - r.base - 22 - w.h;
        return clamp(hx + run * (21 + Math.sqrt(Math.max(100, q.long * q.long - dy * dy))), 24, r.U - 24);
      };
    w.goal = null;
    w.tied = true;
    S.crush();
    r.kick({ b: 130 * run, sy: 3 });
    r.to({ oL: 1.7, oR: 1.7, c: 0.4, gx: 7 * run, b: 26 * run, t: 14 * run, ear: 1.2, ex: 18 * run, ey: 8 }, 1.8);
    let last = 0,
      n = 0;
    if (far > 20)
      yield r.fn("spinning", (2000 * far) / u0, (p) => {
        // Evenly slower and slower, as everything that slides.
        const gone = far * (2 * p - p * p);
        r.m.x = a + run * gone;
        w.x += (taut() - w.x) * Math.min(1, 0.35 + p * 3);
        r.m.y = Math.abs(Math.sin(gone * 0.06)) * 9 * (1 - p);
        if (Clock.now - last > 70 + 90 * p) {
          last = Clock.now;
          n++;
          r.fx("dust", { floor: 1, x: 60 - 24 * run, y: 106, vx: -60 * run * (1 - p), vy: -24 * (1 - p), s: rnd(0.7, 1.3) * (1 - p * 0.5), life: 0.6 });
        }
      }, lin);
    r.m.y = 0;
    w.v = 0;
    r.to({ b: 0, t: 0, oL: 1.1, oR: 1.1, sy: 0.9, ex: 0, ey: 0, gx: 5 * run, gy: 2 });
    yield r.w8(600);
    // Hand over hand. It rolls up to Tab, and the rope gets shorter.
    for (let i = 0; i < 3; i++) {
      r.to({ b: -11 * run, sy: 0.92, ex: -9 * run });
      const from = w.x,
        to = r.m.x + run * Math.max(46, Math.abs(gap) * [0.74, 0.54, 0.36][i]);
      yield r.fn("spinning", 340, (p) => {
        w.x = mix(from, to, p);
        const [hx, hy] = q.hand(r);
        q.long = Math.min(q.long, Math.hypot(w.x - 21 * run - hx, r.base + 22 - hy) + 1);
      }, ease);
      r.to({ b: 5 * run, ex: 10 * run });
      yield r.w8(190);
    }
    r.to(pose({ ear: 1.1, oL: 0, oR: 0, c: -1, gx: 5 * run }));
    r.fx("heart", { x: 60 + 40 * run, y: 60, vy: -30, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(900);
    // Off you go: the loop opens, comes up over it, and home.
    r.to({ oL: 1, oR: 1, c: 0.5, ey: -8 });
    q.on = null;
    q.mode = "fly";
    q.long = 0;
    const y0 = q.cy,
      w1 = q.w;
    yield r.fn("rope", 300, (p) => {
      q.w = mix(w1, 33, Math.min(1, p * 2));
      q.cy = y0 + 52 * p * p;
    }, lin);
    w.d = run;
    w.v = 0;
    w.goal = 230;
    w.tied = false;
    yield* takesIn(r, q);
    for (let i = 0; i < 3; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -9 });
      yield r.w8(190);
    }
  },
  // A fine throw, in the right place at the right time. Only the weed was not.
  *hop(r, d, q, w) {
    yield* windsUp(r, q, d);
    yield* meets(r, q, w, true);
    const x = q.cx,
      w0 = q.w,
      y0 = q.cy;
    q.spin = 2;
    r.to({ oL: 1.4, oR: 1.4, brow: 0, ex: 6 * d, ey: 2 });
    r.fn("rope", 190, (p) => {
      q.cy = mix(y0, r.base + 5, p * p);
      q.h = mix(0.34, 0.16, p);
    }, lin).then(() => dust(r, 1));
    // Over its hat, and gone. Its eyes go along.
    const run = -d;
    yield* until(r, () => {
      const q9 = (w.x - r.m.x) / 14;
      r.to({ gx: clamp(q9, -7, 7), gy: -clamp(8 - Math.abs(q9) * 0.5, 0, 7), b: clamp(q9, -8, 8) });
      return w.gone || (w.x - r.m.x) * run > 210;
    }, 2600);
    r.to({ gx: 7 * run, gy: 0, b: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(500);
    // And what is in the loop? It pulls, to be sure.
    r.to({ gx: 6 * d, gy: 4 });
    yield r.w8(400);
    q.on = () => [x, r.base + 5];
    S.fold();
    yield r.fn("rope", 200, (p) => { q.w = mix(w0, 5, p); });
    r.to({ b: -8 * d, oL: 0.6, oR: 1 });
    yield r.w8(450);
    yield* takesIn(r, q, 300);
    r.to({ gx: -5 * d, gy: -5, b: 0, oL: 1, oR: 1 });
    r.fx("note", { x: 60 - 30 * d, y: 78, vx: -16 * d, vy: -24, sway: 4, s: 0.8, life: 0.9 });
    yield r.w8(700);
  },
};
CLIPS.lasso = function* (r) {
  const d = yield* stage(r, 300);
  // The rope comes out from behind the corner, and the first rounds are small.
  r.to({ ear: 1.1, oL: 0.9, oR: 0.9, gy: -6 });
  yield r.w8(250);
  const q = enter(r, new Lasso(r));
  q.wide = 18;
  yield r.w8(500);
  q.wide = 38;
  q.spin = 12.5;
  r.to({ gy: 0, oL: 0.8, oR: 0.8 });
  // However far away the side of the screen is, it is here in about three seconds. It keeps that speed.
  const room = roomAt(r, d),
    v = clamp(room / 2.8, 165, 430),
    w = enter(r, new Tumbleweed(r, d > 0 ? r.U + 18 : -18, -d, v)),
    // Where it has to be when Tab begins to throw.
    near = REACH + v * (FLIGHT + WINDUP),
    t0 = Clock.now;
  const close = () => w.gone || Math.abs(w.x - r.m.x) < near;
  yield* until(r, () => close() || Clock.now - t0 > 900, 1000);
  r.to({ gx: 7 * d, oL: 0.65, oR: 0.65, brow: 0.5 });
  yield* until(r, close, 6000);
  if (w.gone) yield* ENDS.lasso.own(r, d, q, w);
  else yield* ends(r, "lasso", d, q, w);
  q.gone = true;
  rest(r);
};

// Half horse, half broom.
class Pony extends Actor {
  constructor(r, x, d) {
    super(x, r.base);
    this.calm = true;
    this.d = d;
    this.ph = 0;
    this.v = 0;
    this.nod = 0;
    this.buck = 0;
    this.joy = 0;
    this.up = 0;
    this.tilt = 0;
    this.neck = 0;
    this.mane = 0;
    this.blinks = 2;
  }
  size() {
    return [100, 12, 100, 150 + this.up];
  }
  step(dt, r) {
    this.x += this.v * dt;
    if (dt > 0) {
      // Its gallop is as long as the way it makes.
      const dx = this.was === undefined ? 0 : clamp(Math.abs(this.x - this.was), 0, 60),
        v = dx / dt;
      this.was = this.x;
      this.ph += dx / 25;
      this.go = nears(this.go || 0, v > 12 ? Math.min(1, v / 160) : 0, 12, dt);
      this.up = Math.pow(Math.abs(Math.sin(this.ph)), 0.8) * 12 * this.go;
      springs(this, "tilt", this.buck, 260, 13, dt);
      this.tilt = clamp(this.tilt, -38, 15);
      // The neck comes after the stick, and the mane after the neck.
      springs(this, "neck", -this.tilt * 0.35 - this.go * 6 + Math.cos(this.ph) * 9 * this.go, 170, 11, dt);
      springs(this, "mane", this.neck * 0.8 + this.go * 12, 110, 8, dt);
      turns(this, dt);
      this.blinks -= dt;
      if (this.blinks < 0) this.blinks = rnd(1.6, 4);
    }
    if (this.leaving) {
      this.v += this.d * 900 * dt;
      if (this.x < -80 || this.x > r.U + 80 || this.age > this.end) this.gone = true;
    }
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.end = this.age + 3;
  }
  paint(g) {
    const f = this.f === undefined ? this.d : this.f;
    g.size(Math.abs(f) < 0.1 ? 0.1 * Math.sign(f || 1) : f, 1);
    g.move(0, -this.up);
    g.turn(this.tilt + Math.sin(this.ph * 2) * 5 * (this.go || 0), -34, 0);
    // A broomstick with a wheel.
    tube(g, "M-46 -11L30 -52", 4.4, WOOD, 0.8);
    g.path("M-38 -16L-10 -31M0 -34.4L22 -46.4", "", GRAIN, 0.7, 0.55);
    wheel(g, -46, -10, 8, this.x * this.d * 5.7, "#a9524a", BRASS, 6, 0.2);
    tube(g, "M15 -51L22 -38", 3, WOOD2, 0.7);
    g.save();
    g.move(32, -54);
    g.turn(this.nod + this.neck + Math.sin(this.age * 2) * 1.5, 0, 6);
    const m = clamp(-this.mane * 0.5, -12, 12) + Math.sin(this.age * 2.4) * 0.8,
      C = "#a47350",
      K = "#4b2f20";
    // Sewn from cloth, with wool for a mane.
    solid(g, "M9 -39L10 -51Q16 -47 16.6 -37Z", "#875a3c", 1.2, 0.8);
    solid(g, "M-9 14C-13 -2 -10 -22 0 -33C5 -39 13 -40 19 -36C24 -32.6 30 -22 36.6 -14.6C40.4 -10 39 -4 34.4 -2.6C30 -1.4 27 -4 24 -5.6C19 -8 15.6 -5.6 13.6 -0.6C12 4 11.4 9 12 14Q1 18 -9 14Z", C, 4.4, 1);
    solid(g, "M4 -36L3 -50Q11 -47 12.6 -37Z", C, 1.4, 0.9);
    g.path("M6 -38.4L5.6 -45.4Q9 -43 9.8 -38Z", "#d3a58a", "", 0, 0.9);
    g.path("M29 -17.4C33 -13 37.6 -10.6 36.8 -6Q35 -3 31 -4Q27 -7 26 -11Q26.6 -15 29 -17.4Z", "#c99a78", "", 0, 0.85);
    g.path("M35 -9.6L36.4 -8.2M26 -5.4Q30 -4.4 33 -5.4", "", K, 1.3, 1);
    for (let i = 0; i < 11; i++) {
      const p = i / 10,
        x = mix(9, -10.6, p ** 0.8),
        y = mix(-40, 10, p),
        l = 9 + (i % 3) * 2.4,
        q = m * (0.5 + p * 0.7);
      tube(g, `M${f1(x)} ${f1(y)}Q${f1(x - 6 + q * 0.3)} ${f1(y + 1)} ${f1(x - l * 0.7 + q)} ${f1(y + l)}`, 3.6, i % 2 ? "#5b3c2a" : "#6f4a33", 0.5);
    }
    tube(g, `M10 -40Q16 -37 ${f1(17 + m * 0.2)} -30`, 3, "#6f4a33", 0.5);
    tube(g, "M18 -34Q24 -22 23 -8", 2, "#a9524a", 0.5);
    tube(g, "M22.6 -17L34 -20", 2, "#a9524a", 0.5);
    tube(g, "M22 -15Q10 -4 -6 2", 2, "#a9524a", 0.5);
    knob(g, 22.8, -16.6, 2.4, 2.4, BRASS, 0.8, 0.5);
    g.path("M-7 -14L-4 -13M-8 -8L-5 -7.4M-8.4 -2L-5.4 -1.8", "", "#e6cfa8", 1, 0.8);
    if (this.joy || this.blinks < 0.1) peep(g, [[17.4, -25.6]], 2.6, 3.4, { joy: true });
    else peep(g, [[17.4, -25.6]], 2.3, 3.2);
    g.restore();
  }
}
ENDS.rodeo = {
  *thrown(r, d, p) {
    // And stops. Tab does not.
    r.squeeze = false;
    p.up = 0;
    slide(r, p, "buck", 16 * p.d, 70, out).then(() => slide(r, p, "buck", 0, 500));
    p.joy = 1;
    r.tws.delete("y");
    const f = new Flight(r, -330 * d, 430);
    f.turn = -420 * d;
    r.flight = f;
    r.to(pose({ oL: 1.7, oR: 1.7, ear: 1.3 }));
    while (!f.over) yield r.w8(50);
    r.flight = null;
    yield* touchdown(r, f.hit, f.vx);
    faceTo(r, p, { oL: 0.7, oR: 0.7 });
    for (let i = 0; i < 3; i++) {
      yield slide(r, p, "nod", -16, 110);
      laughs(r, at(r, p, { y: 10, s: 0.85 }), 28);
      yield slide(r, p, "nod", 6, 110);
    }
    yield r.w8(300);
  },
  // Now it is somebody else's turn.
  *swap(r, d, p) {
    r.squeeze = false;
    p.up = 0;
    slide(r, p, "buck", -26 * p.d, 300).then(() => slide(r, p, "buck", 0, 400));
    open(r, { gx: 0 });
    yield r.w8(250);
    // It slides off at the back, without a sound.
    const x0 = r.m.x,
      y0 = r.m.y;
    yield r.fn("y", 500, (q) => {
      r.m.x = clamp(mix(x0, x0 - 86 * p.d, q), r.lo, r.hi);
      r.m.y = y0 * (1 - q * q);
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -4 });
    r.to({ t: 0, b: 0, sy: 1 });
    faceTo(r, p, { oL: 0.7, oR: 0.7 });
    yield r.w8(600);
    p.d = -p.d;
    for (const q of [12, -8, 0]) yield slide(r, p, "nod", q, 130);
    r.to({ gx: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    startled(r);
    // Hop.
    const x1 = p.x;
    yield r.fn("pony", 480, (q) => {
      p.x = mix(x1, r.m.x, q);
      p.y = r.base + 50 * q + Math.sin(q * Math.PI) * 60;
    }, lin);
    r.kick({ sy: -10 });
    S.crush();
    r.hat.y = 9;
    r.to({ sy: 0.72, oL: 1.5, oR: 1.5 });
    p.joy = 1;
    yield r.w8(700);
    cross(r, { sy: 0.78 });
    const to = clamp(r.m.x - 170 * p.d, r.lo, r.hi),
      x2 = r.m.x,
      s = Math.sign(to - x2) || 1;
    r.dir = s;
    for (let i = 0; i < 6; i++) {
      r.jump(120);
      r.to({ b: i % 2 ? 10 * s : 2 * s, t: i % 2 ? 4 : -4 });
      yield r.fn("x", 250, ((a, b) => (q) => {
        r.m.x = mix(a, b, q);
        p.x = r.m.x;
        p.y = r.base + 50 + r.m.y - r.y;
      })(r.m.x, mix(x2, to, (i + 1) / 6)), lin);
      p.nod = i % 2 ? 10 : -6;
      r.fx("dust", { x: 60 - 24 * s, y: 106, vx: -40 * s, vy: -22, s: 0.9, life: 0.5 });
    }
    r.to({ b: 0, t: 0, sy: 0.5 });
    sweat(r, 1);
    yield r.w8(700);
    const x3 = p.x,
      x4 = clamp(p.x + 90 * s, 60, r.U - 60);
    yield r.fn("pony", 420, (q) => {
      p.x = mix(x3, x4, q);
      p.y = r.base + 50 * (1 - q) + Math.sin(q * Math.PI) * 40;
    }, lin);
    p.nod = 0;
    r.to({ sy: 1, brow: 0 });
    r.kick({ sy: 5 });
    faceTo(r, p, { oL: 1, oR: 1 });
    yield r.w8(600);
    // Fair is fair.
    glad(r);
    yield slide(r, p, "nod", 14, 160);
    yield slide(r, p, "nod", 0, 160);
  },
  // There is a carrot for such cases.
  *carrot(r, d, p) {
    r.squeeze = false;
    cross(r, { gx: 5 * p.d });
    const c = put(r, r.m.x + 60 * p.d, r.fl + 84, [60, 30, 60, 20], (g) => {
      g.path("M-44 -6Q-10 -16 4 0", "", "#7a5433", 3, 1);
      g.path("M4 0V8", "", "#dfe5f5", 1.4, 1);
      g.save();
      g.move(4, 18);
      paintCarrot(g);
      g.restore();
    }, { d: p.d });
    c.move = (a) => {
      a.x = r.m.x + 62 * p.d;
      a.y = r.fl + r.m.y + 60;
    };
    yield grows(r, c, 260);
    p.joy = 1;
    p.up = 0;
    r.to({ t: 0, b: 0, brow: 0 });
    glad(r, { gx: 5 * p.d });
    yield r.w8(500);
    // Whoever has the carrot has the reins.
    for (let i = 0; i < 2; i++) {
      const x0 = r.m.x,
        x1 = p.d > 0 ? r.hi - 80 : r.lo + 80;
      yield r.fn("x", clamp(Math.abs(x1 - x0) * 5, 700, 2600), (q) => {
        r.m.x = mix(x0, x1, q);
        p.x = r.m.x - 4 * p.d;
        r.m.y = 30 + p.up;
        r.g.t = Math.sin(p.ph) * 3;
        r.g.b = -4 * p.d;
      }, ease);
      p.up = 0;
      if (i) break;
      p.d = c.d = -p.d;
      r.to({ gx: 5 * p.d });
      yield r.w8(200);
    }
    r.to({ t: 0, b: 0 });
    yield r.w8(300);
    const x0 = r.m.x;
    yield r.fn("y", 380, (q) => {
      r.m.x = clamp(mix(x0, x0 - 80 * p.d, q), r.lo, r.hi);
      r.m.y = 30 * (1 - q * q) + Math.sin(q * Math.PI) * 36;
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -3 });
    c.move = null;
    p.d = Math.sign(r.m.x - p.x) || 1;
    r.to({ gx: 6 * Math.sign(p.x - r.m.x) });
    // Deserved.
    slide(r, c, "x", p.x + 34 * p.d, 300);
    yield slide(r, c, "y", r.base + 66, 300);
    for (let i = 0; i < 4; i++) {
      slide(r, p, "nod", i % 2 ? 0 : 12, 110);
      c.k *= 0.72;
      r.burst("crumb", 2, () => off(r, p, 60 * p.d, 40, { vx: rnd(-40, 40), vy: -40, g: 420, s: 0.9, life: 0.4 }));
      S.step(i % 2);
      yield r.w8(160);
    }
    c.gone = true;
    r.fx("heart", off(r, p, 40 * p.d, 96, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
  },
};
CLIPS.rodeo = function* (r) {
  const d = yield* stage(r, 320);
  r.to({ gx: -7 * d, ear: 1.1, ex: 5, ey: -6 });
  yield r.w8(300);
  // A whistle.
  r.to({ sy: 0.9, oL: 0.6, oR: 0.6 });
  for (let i = 0; i < 2; i++) {
    r.fx("note", { x: 60 - 30 * d, y: 74, vx: -50 * d, vy: -26, sway: 4, s: 1, life: 1 });
    yield r.w8(230);
  }
  r.to({ sy: 1, oL: 1.2, oR: 1.2 });
  const p = enter(r, new Pony(r, d > 0 ? -70 : r.U + 70, d));
  const way = Math.abs(r.m.x - p.x);
  p.v = Math.max(420, way / 1.6) * d;
  yield* until(r, () => (r.m.x - p.x) * d < 70, 5000);
  p.v = 0;
  r.burst("dust", 5, () => at(r, p, { x: 60 + p.x - r.m.x + rnd(-40, 40), y: 106, vx: 70 * d, vy: -24, s: rnd(0.8, 1.3), life: 0.6 }));
  slide(r, p, "x", r.m.x - 4 * d, 260, out);
  r.kick({ ear: 8 });
  yield r.w8(300);
  for (const q of [14, -6, 0]) yield slide(r, p, "nod", q, 130);
  // Up.
  r.to({ sy: 0.78 });
  yield r.w8(160);
  r.to({ sy: 1.1, oL: 1.3, oR: 1.3 });
  yield r.fn("y", 320, (q) => { r.m.y = 30 * q + Math.sin(q * Math.PI) * 46; });
  r.kick({ sy: -4 });
  r.to({ sy: 0.94, gx: 5 * d, ear: 0.9 });
  yield r.w8(260);
  const ride = (to, ms, e) => {
    const x0 = r.m.x;
    return r.fn("x", ms, (q) => {
      const x = mix(x0, to, q),
        n = p.x;
      p.x = x - 4 * d;
      r.m.x = x;
      r.m.y = 30 + p.up + Math.abs(Math.sin(p.ph - 0.5)) * 9;
      r.g.t = Math.sin(p.ph) * 5;
      r.g.b = -9 * d + Math.sin(p.ph) * 5;
      if (Math.random() < 0.2) r.fx("dust", { x: 60 - 40 * d, y: 108 + r.m.y, vx: -50 * d, vy: -22, s: rnd(0.6, 1.1), life: 0.5 });
      return n;
    }, e);
  };
  r.to({ oL: 0, oR: 0, c: -1 });
  const far = d > 0 ? r.hi - 70 : r.lo + 70;
  yield ride(far, clamp(Math.abs(far - r.m.x) * 3.6, 900, 2600), glide);
  // Round it goes, without asking.
  p.d = -d;
  r.to({ oL: 1.6, oR: 1.6, c: 0.5, gx: 0 });
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1;
    slide(r, p, "buck", -24 * s * p.d, 90);
    r.to({ t: 17 * s, b: 13 * s }, 1.4);
    r.fn("y", 250, (q) => { r.m.y = 34 + Math.sin(q * Math.PI) * 38; });
    r.hat.vx = 260 * s;
    yield r.w8(255);
  }
  slide(r, p, "buck", 0, 140);
  r.squeeze = true;
  const back = clamp(r.m.x - d * 240, r.lo + 60, r.hi - 60);
  yield ride(back, 1000, glide);
  yield* ends(r, "rodeo", d, p);
  p.y = r.base;
  p.joy = 0;
  p.leave();
  r.to({ oL: 0, oR: 0, c: -1, ear: 1 });
  r.jump(200);
  yield r.w8(700);
  rest(r);
};

// ---- pink ----

class Kiss extends Actor {
  constructor(r) {
    super(r.m.x, r.fl + 34);
    this.k = 0.1;
    this.tip = 0;
    this.calm = true;
  }
  size() {
    return [52, 48, 52, 52];
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.shrink = 1;
  }
  paint(g) {
    g.turn(this.tip + Math.sin(this.age * 7) * 8, 0, 0);
    g.size(this.k, this.k);
    const b = Math.sin(this.age * 15),
      f = 0.35 + 0.65 * Math.abs(b);
    // Three feathers to a wing.
    for (const s of [-1, 1])
      for (const [l, y, h] of [[27, -15, 9], [24, -7, 7], [19, 0, 5]]) solid(g, `M${10 * s} ${y * 0.3}Q${f1((12 + l * 0.5 * f) * s)} ${f1(y - h - b * 3)} ${f1((12 + l * f) * s)} ${f1(y - b * 4)}Q${f1((13 + l * 0.6 * f) * s)} ${f1(y + h * 0.7)} ${10 * s} ${f1(y * 0.3 + 4)}Z`, "#f7f2ea", 1.2, 0.7);
    solid(g, "M0 17C-9 10 -19 3 -18 -7C-17 -16 -5 -18 0 -9C5 -18 17 -16 18 -7C19 3 9 10 0 17Z", "#c9566a", 4, 0.9);
    g.path("M-13 -7Q-12 -12 -7 -12.4", "", "#f3c3c3", 2.2, 0.9);
  }
}
CLIPS.kiss = function* (r) {
  // To you.
  r.to({ gx: 0, gy: -2, ear: 0.7, b: 6, bl: 0.5 });
  yield r.w8(350);
  for (let i = 0; i < 2; i++) {
    r.to({ lid: 0.1 });
    yield r.w8(80);
    r.to({ lid: 1 });
    yield r.w8(130);
  }
  r.to({ sy: 0.92, oL: 0, oR: 0, c: 0.6, b: -4 });
  yield r.w8(420);
  const k = enter(r, new Kiss(r)),
    d = freeSide(r),
    x0 = r.m.x,
    y0 = r.fl + 30;
  r.kick({ sy: 4, b: 40 });
  r.to({ sy: 1.04, oL: 1.2, oR: 1.2, b: 5 });
  S.pat();
  slide(r, k, "k", 1, 500, spring2);
  yield r.fn("kiss", 1500, (p) => {
    k.x = x0 + Math.sin(p * 7) * 26;
    k.y = y0 + p * 130;
    watch(r, k.x, k.y);
  });
  // Towards you, as large as it gets, and it bursts.
  slide(r, k, "k", 1.6, 420, inn);
  yield r.w8(430);
  if (Math.random() < 0.55) {
    k.gone = true;
    r.burst("heart", 12, (i) => at(r, k, { vx: Math.cos(i * 0.52) * rnd(60, 120), vy: Math.sin(i * 0.52) * rnd(60, 110) - 20, g: 60, s: rnd(0.5, 1.1), life: rnd(0.9, 1.5) }));
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.9, gy: 0, gx: 0 });
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 7 : -7 });
      yield r.w8(260);
    }
  } else {
    // Nobody home? Then it comes back.
    slide(r, k, "k", 0.8, 300);
    const x1 = k.x,
      y1 = k.y;
    yield r.fn("kiss", 1500, (p) => {
      k.x = x1 + Math.sin(p * Math.PI) * 150 * d + (x0 + 40 * d - x1) * p;
      k.y = mix(y1, r.fl + 44, p) + Math.sin(p * Math.PI * 2) * 26;
      k.tip = Math.sin(p * Math.PI * 2) * 20;
      watch(r, k.x, k.y);
    });
    r.to({ oL: 1.5, oR: 1.5 });
    yield slide(r, k, "x", r.m.x + 26 * d, 130, inn);
    k.gone = true;
    r.kick({ b: -80 * d, sy: -3 });
    r.burst("heart", 5, () => ({ x: 60 + 30 * d, y: 70, vx: rnd(-60, 60), vy: rnd(-90, -30), s: rnd(0.5, 0.9), life: rnd(0.8, 1.2) }));
    r.to({ bl: 1, oL: 1.3, oR: 1.3, gx: 0, gy: 0 });
    yield r.w8(500);
    r.to({ ex: -34, ey: 22, oL: 0.5, oR: 0.5, sy: 0.9 });
    yield r.w8(1000);
    r.to({ ex: 0, ey: 0, oL: 0, oR: 0, c: -1, sy: 1 });
    yield r.w8(600);
  }
  r.to({ bl: 0 });
  yield r.w8(250);
  rest(r);
};
CLIPS.ballet = function* (r) {
  const d = yield* stage(r, 260);
  // First position.
  r.to({ sy: 1.1, oL: 0, oR: 0, c: 0.6, ear: 1.1, gx: 0 });
  const tune = () => r.fx("note", { x: rnd(0, 120), y: rnd(0, 40), vx: rnd(-14, 14), vy: -24, sway: 5, s: rnd(0.7, 1), life: 1.4 });
  yield r.w8(400);
  for (const s of [-1, 1]) {
    r.to({ sy: 0.82, b: 5 * s });
    yield r.w8(240);
    r.to({ sy: 1.18, b: 0 });
    tune();
    yield r.w8(300);
  }
  // Tiny steps on the points of its corners.
  r.to({ sy: 1.2, lx: 9, rx: -9 });
  yield go(r, clamp(r.m.x + 70 * d, r.lo, r.hi), { v: 90, rate: 30, lean: 1, lx: 9, rx: -9 });
  tune();
  // Grand jete.
  for (const s of [1, -1]) {
    const x0 = r.m.x,
      x1 = clamp(x0 + 130 * d * s, r.lo, r.hi);
    r.to({ sy: 0.76, lx: 0, rx: 0 });
    yield r.w8(190);
    r.to({ sy: 1.15, lx: -20, rx: 20, ly: -9, ry: -9, t: 8 * d * s, ear: 1.3 });
    tune();
    yield r.fn("path", 760, (p) => {
      r.m.x = mix(x0, x1, p);
      r.m.y = Math.sin(p * Math.PI) * 96;
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -5 });
    r.to({ lx: 0, rx: 0, ly: 0, ry: 0, t: 0, sy: 1 });
    S.pat();
    yield r.w8(260);
  }
  // And now the one with all the turns.
  r.to({ sy: 0.84 });
  yield r.w8(220);
  r.to({ sy: 1.24, lx: 12, rx: -12, ear: 1.2 });
  yield r.tw("turn", 14, 2100, (p) => p * p * (3 - 2 * p));
  r.m.turn = 0;
  if (Math.random() < 0.5) {
    r.to({ orb: 1, oL: 0.6, oR: 0.6, lx: 0, rx: 0, sy: 1 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 14 : -14, t: i % 2 ? 7 : -7, gx: i % 2 ? 6 : -6 }, 0.6);
      yield r.w8(270);
    }
    r.to({ orb: 0, b: 0, t: 0, gx: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(250);
  }
  yield* FLOURISH.curtsy(r);
  // Somebody throws roses.
  for (let i = 0; i < 4; i++) {
    const x = 60 + rnd(-110, 110);
    r.fx("rose", { x: x - 40 * d, y: -70, vx: 60 * d, vy: 0, g: 620, vr: rnd(-260, 260), s: 1, life: 0.75 });
    r.later(700, () => r.fx("rose", { x, y: 100, vx: 0, vy: 0, rot: rnd(60, 110), s: 1, life: 1.8 }));
    yield r.w8(170);
  }
  r.to({ oL: 1.4, oR: 1.4, bl: 0.7 });
  yield r.w8(500);
  yield* FLOURISH.curtsy(r);
  r.to({ bl: 0 });
  rest(r);
};
