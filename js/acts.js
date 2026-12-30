// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Scenes with a larger cast: the presents, the crabs and the flower.

// ---- presents ----

// A string of lights, round and round. The bulbs take turns.
const BULBS_AT = [];
for (const [y, n, o] of [[47, 4, 0], [65, 5, 0.5], [101, 5, 0.2]]) for (let i = 0; i < n; i++) BULBS_AT.push([(i + 0.5 + o * 0.4) / n, y]);
const BULB_COLORS = ["#ff5f6f", "#ffd23d", "#5fd48a", "#5fa8ff", "#ff8fd0"];
const wrapY = (u, y) => y + Math.sin(u * Math.PI) * 5 - u * 5;
function paintWrap(r, g, W, back) {
  const w = r.wrap,
    at = (u, y) => {
      const x0 = y < 60 ? 28 : 26,
        x1 = y < 60 ? Math.min(92, 62 + (y - 34)) : 95;
      return W(mix(x0, x1, u), wrapY(u, y));
    };
  [47, 65, 101].forEach((y, i) => {
    const q = clamp(w.k * 3 - i, 0, 1);
    if (q < 0.02) return;
    let d = "";
    for (let n = 0; n <= 8; n++) {
      const [x, v] = at((n / 8) * q, y);
      d += (n ? "L" : "M") + f1(x) + " " + f1(v);
    }
    g.path(d, "", "#3f7a55", 1.8, 1);
  });
  BULBS_AT.forEach(([u, y], i) => {
    const line = y < 60 ? 0 : y < 80 ? 1 : 2;
    if (w.k * 3 - line < u) return;
    const [x, v] = at(u, y),
      c = BULB_COLORS[i % 5],
      on = w.lit * ((i + w.step) % 3 === 0 ? 0.35 : 1);
    if (on > 0.02) g.glow("", x, v + 3, 17, c, 0.75 * on);
    g.path(`M${f1(x - 2.4)} ${f1(v + 1)}Q${f1(x - 3.2)} ${f1(v + 6)} ${f1(x)} ${f1(v + 8)}Q${f1(x + 3.2)} ${f1(v + 6)} ${f1(x + 2.4)} ${f1(v + 1)}Z`, on > 0.6 ? soaked(c, "#ffffff", 0.25) : soaked(c, "#4a4560", 0.45 * (1 - on)), "", 0, 1);
    g.path(`M${f1(x - 1.8)} ${f1(v)}H${f1(x + 1.8)}`, "", "#2f5d41", 2.6, 1);
  });
}
// One step every half a second, and nothing in between: that costs next to nothing.
function blinkLights(r) {
  const w = r.wrap;
  if (!w || w.off) return;
  w.step++;
  r.run();
  Clock.after(520, () => {
    if (r.wrap === w) blinkLights(r);
  });
}
CLIPS.unwraps = function* (r) {
  const w = r.wrap;
  if (!w) return;
  r.to({ gy: 5, oL: 0.9, oR: 0.9 });
  yield r.w8(400);
  for (const q of [0.2, 0.9, 0.1, 0.6]) {
    w.lit = q;
    yield r.w8(80);
  }
  w.off = true;
  w.lit = 0;
  r.tw("turn", 4, 1300, ease);
  yield slide(r, w, "k", 0, 1300, ease);
  r.m.turn = 0;
  r.wrap = null;
  r.to({ orb: 0.8, oL: 0.8, oR: 1.1 });
  yield r.w8(900);
  r.to({ orb: 0 });
  yield r.w8(200);
};
// A very small Tab.
class Mini extends Actor {
  constructor(r, x, y) {
    super(x, y);
    this.doll = new Doll(0, 1);
    this.key = copying();
    this.doll.out = 1;
    this.vy = 0;
    this.s = 0.46;
    this.calm = true;
    this.on = false; // sits on Tab
    this.turn = 0;
    this.low = y;
  }
  size() {
    return [30, 10, 30, 60];
  }
  // Holds on to Tab with everything it has.
  held() {
    this.on = true;
    this.stays = ["held", "drop", "fall", "thrown", "calm"];
    this.bye = this.age + 5;
  }
  hop(v) {
    this.vy = v;
  }
  // In front of all of them, or behind them. Only while it is above the box: there nobody can see that.
  goesTo2(r, front) {
    const i = r.actors.indexOf(this);
    if (i < 0 || i === (front ? r.actors.length - 1 : 0)) return;
    r.actors.splice(i, 1);
    if (front) r.actors.push(this);
    else r.actors.unshift(this);
  }
  leave() {
    if (this.leaving) return;
    if (this.on && !this.bye) {
      this.bye = this.age + 2.5;
      return;
    }
    this.leaving = true;
    this.on = false;
    this.low = -1e9;
    this.vy = 260;
    this.end = this.age + 0.5;
  }
  step(dt, r) {
    if (this.bye && this.age > this.bye && !this.leaving) {
      this.bye = 1e9;
      this.on = false;
      this.leaving = true;
      this.low = r.base;
      this.vy = 300;
      this.vx = (r.m.x > r.U / 2 ? -1 : 1) * 130;
      this.end = this.age + 2.4;
    }
    const p = this.doll;
    if (this.on) {
      this.x = r.m.x + r.v.b * 0.9 + bestSeat(r);
      this.y = seatHigh(r);
      p.q = { b: clamp(r.sway * -0.02, -14, 14), sy: 1, t: r.v.t, y: 0, turn: 0, o: r.hand ? 1.5 : r.v.oL, c: r.v.c, ph: 0, ga: 0, gx: r.v.gx * 0.6 };
      return;
    }
    if (this.vy || this.y > this.low) {
      this.vy -= 1100 * dt;
      this.y += this.vy * dt;
      this.x += (this.vx || 0) * dt;
      if (this.y <= this.low) {
        this.y = this.low;
        this.vy = this.vx && this.leaving ? 230 : 0;
        p.squash = 0.66;
      }
    }
    p.squash += (1 - p.squash) * Math.min(1, dt * 9);
    this.b2 = nears(this.b2 || 0, this.b || 0, 24, dt);
    this.t2 = nears(this.t2 || 0, this.t || 0, 24, dt);
    p.q = { b: this.b2, sy: 1, t: this.t2, y: 0, turn: this.turn, o: this.o === undefined ? 1 : this.o, c: this.o === 0 ? -1 : 0.5, ph: this.age * 14, ga: this.ga || 0, gx: 0 };
    p.gx = this.gx || 0;
    if (this.leaving && this.age > this.end) this.shrink = this.shrink === undefined ? 1 : this.shrink;
  }
  paint(g, r) {
    g.size(this.s, this.s);
    this.doll.paint(g, this.age, r, this.key, g.grain());
  }
}
class Box extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.k = 1;
    this.lid = 0; // how far the lid has gone
    this.lx = 0;
    this.lidK = 1; // whether there still is one
    this.squash = 1;
    this.rot = 0;
    // Paper, the same in the shade, ribbon, the same in the shade, marks.
    this.col = pick([["#ff6b7f", "#d9405c", "#ffd84d", "#d9a520", "#ff9aa8"], ["#6fa8ff", "#4a7fe0", "#ffffff", "#c9d6f5", "#9cc4ff"], ["#62c98a", "#3f9f68", "#ff6b7f", "#d9405c", "#93e0b0"], ["#a98bff", "#7f5fe0", "#ffd84d", "#d9a520", "#c9b5ff"]]);
    this.pat = pick(["dots", "stripes", "stars"]);
    this.calm = true;
    this.up = 0;
    this.spring = 0;
    this.shine = 0; // how much light comes out of it
    this.chute = 0;
    this.bow = 1;
    this.pull = 0; // how far the ribbon has been pulled
  }
  size() {
    return this.leaving || this.tied || this.chute || this.shine || this.lid ? [110, 90, 110, 260 + this.up] : [70, 10, 70, 170 + this.up];
  }
  // The lid flies off, and what is in there shines.
  *opens(r, d) {
    r.kick({ b: 60 * d });
    S.land(0.6);
    this.bow = 0;
    this.pull = 1;
    slide(r, this, "shine", 1, 160);
    slide(r, this, "lx", 74 * d, 560, lin);
    this.squash = 0.8;
    slide(r, this, "squash", 1, 300, spring2);
    r.burst("twinkle", 7, () => ({ x: 60 + this.x - r.m.x + rnd(-30, 30), y: 110 - this.up - 46 - rnd(0, 90), vy: -30, s: rnd(0.5, 1.1), life: rnd(0.5, 1) }));
    r.burst("mote", 10, () => ({ x: 60 + this.x - r.m.x + rnd(-26, 26), y: 70 - rnd(0, 60), vx: rnd(-12, 12), vy: rnd(-40, -10), sway: 5, s: rnd(0.8, 1.6), life: rnd(1, 2) }));
    yield slide(r, this, "lid", 1, 560, lin);
    r.later(700, () => {
      if (!this.dim) slide(r, this, "shine", 0.35, 900);
    });
  }
  light(r) {
    return [this.x - r.m.x + 60, 110 - 44 - this.up - (this.y - r.fl), this.shine * 0.9, "#ffd56b", 200];
  }
  // Tab has hold of the ribbon, and the box dangles from it. Until the bow comes undone.
  held(r) {
    if (this.k < 0.5 || this.lid > 0.5) {
      this.leave(r);
      return;
    }
    this.tied = this.age + rnd(1.6, 2.6);
    this.stays = ["held"];
    this.y += this.up;
    this.up = 0;
    this.vx = this.vy = 0;
    this.rope = 0;
  }
  // Kicked away.
  step(dt, r) {
    if (this.leaving || this.walks) this.lidK = this.lid > 0.5 ? Math.max(0, this.lidK - dt * 5) : this.lidK;
    if (this.fallsOver && this.chute > 0) this.chute = Math.max(0, this.chute - dt * 1.3);
    if (this.walks && !this.leaving) {
      // Hops off by itself.
      this.ph = (this.ph || 0) + dt * 9;
      this.x += this.walks * 120 * dt;
      this.up = Math.abs(Math.sin(this.ph)) * 12;
      this.rot = Math.sin(this.ph) * 6;
      if (this.ph > 13 || this.x < 60 || this.x > r.U - 60) this.shrink = this.shrink === undefined ? 1 : this.shrink;
      return;
    }
    if (this.tied && !this.leaving) {
      const tx = r.m.x,
        ty = r.fl + r.m.y - r.y + 4,
        n = 3,
        h = dt / n;
      for (let i = 0; i < n; i++) {
        this.vy -= 1300 * h;
        this.vx *= 1 - 1.4 * h;
        this.vy *= 1 - 1.4 * h;
        this.x += this.vx * h;
        this.y += this.vy * h;
        const dx = this.x - tx,
          dy = this.y + 44 - ty,
          d = Math.hypot(dx, dy) || 1,
          len = 46;
        if (d > len) {
          this.x = tx + (dx / d) * len;
          this.y = ty + (dy / d) * len - 44;
          const v = (this.vx * dx + this.vy * dy) / d;
          if (v > 0) {
            this.vx -= (v * dx) / d;
            this.vy -= (v * dy) / d;
          }
        }
        if (this.y < r.base) {
          this.y = r.base;
          this.vy = 0;
        }
      }
      this.rot += (clamp((this.x - tx) * -1.1, -60, 60) - this.rot) * Math.min(1, dt * 12);
      this.line = [tx - this.x, ty - this.y];
      if (this.age > this.tied || Math.hypot(this.vx, this.vy) > 900) this.leave(r);
      return;
    }
    if (!this.leaving) return;
    this.line = null;
    this.vy -= 1300 * dt;
    this.x += this.vx * dt;
    this.up += this.vy * dt;
    this.rot += this.vx * 1.5 * dt;
    if (this.y + this.up < r.base) {
      this.up = r.base - this.y;
      this.vy = Math.abs(this.vy) * 0.45;
      this.vx *= 0.7;
      this.squash = 0.7;
      if (this.tied && this.lid < 0.1) {
        // It did not survive that. Whatever was in it is out now.
        slide(r, this, "lid", 1, 380, out);
        slide(r, this, "lx", rnd(-60, 60), 380, lin);
        for (let i = 0; i < 22; i++) r.fx("bit", { x: 60 + this.x - r.m.x + rnd(-10, 10), y: 110 - r.base - r.oy() - 30, vx: rnd(-190, 190), vy: rnd(-400, -160), g: 430, vr: rnd(-500, 500), col: pick(["#ff6b7f", "#ffd84d", "#7fd88a", "#6fb7ff", FO]), s: rnd(1, 1.9), life: rnd(1, 1.6) });
        this.end = this.age + 1.5;
      }
    }
    this.squash += (1 - this.squash) * Math.min(1, dt * 7);
    if (this.age > this.end) this.shrink = this.shrink === undefined ? 1 : this.shrink;
  }
  leave(r) {
    if (this.leaving) return;
    this.leaving = true;
    if (this.tied) {
      this.end = this.age + 5;
      return;
    }
    this.vx = (r && this.x < r.m.x ? -1 : 1) * rnd(260, 380);
    this.vy = rnd(330, 460);
    this.end = this.age + 0.75;
  }
  paint(g) {
    const [a, b, c, e, dots] = this.col,
      L = this.shine;
    if (this.line) g.path(`M0 -44L${f1(this.line[0])} ${f1(-this.line[1])}`, "", c, 3, 1);
    if (!this.tied && !this.leaving) g.oval(0, 1, 32 * this.k, 3.4 * this.k, "#1d1926", "", 0, 0.16 / (1 + this.up / 40));
    g.move(0, -this.up);
    if (this.chute > 0.02) {
      // Hangs from a parachute, which then lies down next to it.
      const q = this.chute,
        o = this.fallsOver ? 1 - q : 0;
      g.save();
      g.move(0, -46);
      g.turn(80 * o * (this.fallsOver || 1), 0, 0);
      g.size(1, mix(1, 0.4, o));
      g.path("M-40 -66L-22 0M40 -66L22 0M-14 -72L-4 0M14 -72L4 0", "", "#8a90ac", 1.3, Math.min(1, q * 2));
      const w = [-44, -26, -9, 9, 26, 44];
      for (let i = 0; i < 5; i++) g.path(`M0 -108C${f1(w[i] * 0.9)} -108 ${f1(w[i])} -88 ${w[i]} -66Q${f1((w[i] + w[i + 1]) / 2)} -74 ${w[i + 1]} -66C${f1(w[i + 1])} -88 ${f1(w[i + 1] * 0.9)} -108 0 -108Z`, i % 2 ? WH : c === "#ffffff" ? a : c, "#8296f2", 1.2, Math.min(1, q * 2));
      g.restore();
    }
    g.turn(this.rot, 0, -22 * this.k);
    // What is squashed gives way, it does not change from one frame to the next.
    this.sq2 = mix(this.sq2 || 1, this.squash, 0.45);
    g.size(this.k / Math.sqrt(this.sq2), this.k * this.sq2);
    if (L > 0.01) {
      // Everything that is in there.
      const f = 1 + 0.04 * Math.sin(this.age * 9);
      g.glow(`M-22 -36L${f1(-74 * f)} -230H${f1(74 * f)}L22 -36Z`, 0, -36, 200 * f, "#ffe08a", 0.85 * L);
      g.glow("", 0, -40, 92, "#ffd56b", 0.75 * L);
    }
    if (this.spring > 0.02) {
      // Somebody has been waiting in there.
      const h = 84 * this.spring;
      let d = "M0 -30";
      for (let i = 1; i <= 8; i++) d += `L${i % 2 ? 9 : -9} ${f1(-30 - (h * i) / 8)}`;
      g.path(d, "", "#6b7390", 4.4, 1);
      g.path(d, "", "#c9d2ea", 2, 1);
      g.save();
      g.move(0, -38 - h);
      g.turn(Math.sin(this.age * 11) * 9 * this.spring, 0, 10);
      g.path("M-15 -8L0 -42L15 -8Z", "#6f83e8", "#4f63cc", 1.6, 1);
      g.path("M-11 -17L11 -13M-6 -27L7 -24", "", "#ffd84d", 3, 1);
      g.oval(0, -43, 4.4, 4.4, "#ff6b7f", "#d9405c", 1.2, 1);
      g.path("M-18 8Q-21 -14 0 -16Q21 -14 18 8Q0 15 -18 8Z", "#ffe9a8", "#c99a12", 1.8, 1);
      g.oval(-7, -3, 3.2, 4.8, INK, "", 0, 1);
      g.oval(7, -3, 3.2, 4.8, INK, "", 0, 1);
      g.oval(0, 1.6, 3.6, 3.2, "#ff6b7f", "", 0, 1);
      g.path("M-9 5Q0 12.5 9 5", "", INK, 2.6, 1);
      g.restore();
    }
    if (this.lid > 0.02) g.path("M-25 -37H25V-29H-25Z", L > 0.05 ? soaked(b, "#fff3c0", Math.min(0.9, L)) : soaked(b, "#1d1926", 0.35), "#8296f2", 1.6, 1);
    // The box.
    g.path("M-25 -35H25V-2.5Q25 0 22.5 0H-22.5Q-25 0 -25 -2.5Z", a, "#8296f2", 2.2, 1);
    const marks = [[-18, -26], [-10, -12], [-19, -6], [11, -27], [19, -13], [11, -5]];
    if (this.pat === "dots") for (const [x, y] of marks) g.oval(x, y, 2.4, 2.4, dots, "", 0, 1);
    else if (this.pat === "stars") for (const [x, y] of marks) g.path(`M${x} ${y - 4}L${x + 1.2} ${y - 1.2}L${x + 4} ${y}L${x + 1.2} ${y + 1.2}L${x} ${y + 4}L${x - 1.2} ${y + 1.2}L${x - 4} ${y}L${x - 1.2} ${y - 1.2}Z`, dots, "", 0, 1);
    else g.path("M-23 -22L-13 -34M-23 -8L-6 -29M-16 -1L-6 -13M8 -22L18 -34M8 -8L24 -27M13 -1L24 -14", "", dots, 3, 1);
    g.path("M17 -35H25V-2.5Q25 0 22.5 0H17Z", b, "", 0, 0.3);
    const tied = 1 - this.pull;
    if (tied > 0.02) {
      g.path("M-5 -35H5V0H-5Z", c, "", 0, tied);
      g.path("M3 -35H5V0H3Z", e, "", 0, tied);
      g.path("M-25 -21H25V-13H-25Z", c, "", 0, tied);
      g.path("M-25 -15H25V-13H-25Z", e, "", 0, tied);
    }
    if (this.lidK > 0.01) {
      // Up it goes, over itself, and down on the floor next to the box.
      const q = this.lid;
      g.save();
      g.move(this.lx, 34 * q * q - Math.sin(q * Math.PI) * 104);
      g.turn(q * 360, 0, -41);
      if (this.lidK < 1) {
        g.move(0, -41);
        g.size(this.lidK, this.lidK);
        g.move(0, 41);
      }
      g.path("M-28 -45Q-28 -47 -26 -47H26Q28 -47 28 -45V-36Q28 -34 26 -34H-26Q-28 -34 -28 -36Z", a, "#8296f2", 2.2, 1);
      g.path("M-26 -46H26V-43H-26Z", dots, "", 0, 0.8);
      g.path("M18 -47H26Q28 -47 28 -45V-36Q28 -34 26 -34H18Z", b, "", 0, 0.3);
      if (tied > 0.02) g.path("M-5.5 -47H5.5V-34H-5.5Z", c, "", 0, tied);
      if (this.bow > 0.03) {
        g.move(0, -47);
        g.size(this.bow, this.bow);
        g.path("M-2 -1C-8 5 -16 8 -21 4L-18 10L-24 12C-15 17 -5 8 0 1ZM2 -1C8 5 16 8 21 4L18 10L24 12C15 17 5 8 0 1Z", e, "", 0, 1);
        for (const s of [-1, 1]) {
          g.path(`M0 -1C${-9 * s} -18 ${-26 * s} -20 ${-25 * s} -8C${-24 * s} 1 ${-9 * s} 2 0 -1Z`, c, e, 1.6, 1);
          g.path(`M${-5 * s} -4C${-11 * s} -12 ${-20 * s} -13 ${-20 * s} -7C${-19 * s} -3 ${-11 * s} -2 ${-5 * s} -4Z`, e, "", 0, 1);
          g.path(`M${-8 * s} -11Q${-15 * s} -17 ${-21 * s} -14`, "", WH, 1.6, 0.7);
        }
        g.oval(0, -2, 5.4, 4.8, c, e, 1.6, 1);
      }
      g.restore();
    }
  }
}
const INSIDE = {
  // A string of lights. Where do they belong? Everywhere.
  *lights(r, box, d) {
    r.to({ oL: 1.4, oR: 1.4, gy: 3 });
    yield r.w8(350);
    const w = (r.wrap = { k: 0, lit: 0, step: 0, until: 1e12, off: false });
    r.jump(210);
    r.tw("turn", 6, 1700, ease);
    slide(r, w, "k", 1, 1700, ease);
    for (let i = 0; i < 12; i++) {
      r.fx("twinkle", { x: rnd(16, 104), y: rnd(30, 104), vy: -8, s: rnd(0.5, 0.9), life: 0.4 });
      yield r.w8(140);
    }
    r.m.turn = 0;
    r.to({ gy: 6, gx: -3, oL: 1.1, oR: 1.1, orb: 0.5 });
    yield r.w8(650);
    r.to({ gx: 4, orb: 0 });
    yield r.w8(450);
    // Nothing. A push. Light!
    r.to({ brow: 0.6, oL: 0.8, oR: 0.8 });
    yield r.w8(450);
    r.to({ brow: 0, sy: 0.84 });
    yield r.w8(140);
    r.kick({ sy: 5, b: 90 });
    for (const q of [0.7, 0.1, 0.8, 0.2]) {
      w.lit = q;
      yield r.w8(70);
    }
    w.lit = 1;
    blinkLights(r);
    r.to({ oL: 1.5, oR: 1.5, sy: 1.08, ear: 1.2, gx: 0, gy: 4 });
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.8 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 13 : -13, t: i % 2 ? 4 : -4 });
      r.jump(150);
      r.fx("note", { x: i % 2 ? 100 : 20, y: 44, vx: i % 2 ? 12 : -12, vy: -26, sway: 5, s: 0.9, life: 1.1 });
      yield r.w8(310);
    }
    w.until = Clock.now + rnd(60, 110) * 1000;
    r.to({ b: 0, t: 0 });
  },
  // There is somebody in it.
  *mini(r, box, d) {
    const p = new Mini(r, box.x, r.fl);
    p.low = r.fl;
    r.actors.unshift(p); // behind the front of the box
    p.o = 1.2;
    r.run();
    for (const [y, ms] of [[16, 260], [2, 120], [22, 240]]) {
      yield r.fn("mini", ms, (q) => { p.low = p.y = mix(p.y, r.fl + y, q); }, ease);
      r.to(y > 0 ? { oL: 1.5, oR: 1.5, gy: 5 } : { oL: 1.1, oR: 1.1 });
      yield r.w8(420);
    }
    // They look at each other.
    p.gx = -7 * d;
    r.to({ gx: 7 * d, gy: 5, b: 8 * d });
    yield r.w8(800);
    for (let i = 0; i < 2; i++) {
      r.to({ oL: 0, oR: 0, c: 0.5 });
      yield r.w8(110);
      r.to({ oL: 1.3, oR: 1.3 });
      yield r.w8(160);
      p.o = 0;
      yield r.w8(110);
      p.o = 1.2;
      yield r.w8(260);
    }
    // Out it comes. Whatever Tab does, it does too.
    const x0 = p.x,
      y0 = p.y,
      x1 = r.m.x + 46 * d;
    yield r.fn("mini", 380, (q) => {
      if (q > 0.45) p.goesTo2(r, true);
      p.x = mix(x0, x1, q);
      p.low = p.y = mix(y0, r.fl, q) + Math.sin(q * Math.PI) * 62;
    });
    p.low = r.fl;
    p.doll.squash = 0.6;
    S.pat();
    yield r.w8(350);
    for (const [b, jump] of [[12, 0], [-12, 0], [0, 230], [0, 260]]) {
      r.to({ b, oL: b ? 1 : 0, oR: b ? 1 : 0, c: -1 });
      if (jump) r.jump(jump);
      yield r.w8(190);
      p.b = b;
      p.o = b ? 1 : 0;
      if (jump) p.hop(jump * 0.9);
      yield r.w8(330);
    }
    r.fx("heart", { x: 60 + 24 * d, y: 60, vy: -26, sway: 5, s: 0.8, life: 1.3 });
    p.b = 0;
    p.o = 1;
    yield r.w8(500);
    // Up on the head, where the view is best.
    r.to({ sy: 0.82, oL: 1, oR: 1, gy: 4, gx: 6 * d });
    yield r.w8(250);
    const ax = p.x;
    yield r.fn("mini", 420, (q) => {
      p.x = mix(ax, r.m.x + bestSeat(r), q);
      p.low = p.y = mix(r.fl, seatHigh(r), q) + Math.sin(q * Math.PI) * 60;
    });
    p.on = true;
    r.kick({ sy: -3 });
    r.to({ sy: 1, gx: 0, gy: -6 });
    yield r.w8(500);
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.7 });
    const a = r.m.x,
      far = clamp(a - 120 * d, r.lo, r.hi);
    for (const x of [far, a]) yield go(r, x, { v: 130, rate: 15, oL: 0, oR: 0 });
    r.to({ oL: 0, oR: 0, c: -1 });
    r.jump(240);
    yield r.w8(700);
    // It has to go back now.
    p.on = false;
    p.low = r.fl;
    const bx = p.x,
      by = p.y;
    yield r.fn("mini", 520, (q) => {
      p.x = mix(bx, box.x - 30 * d, q);
      p.low = p.y = mix(by, r.fl, q) + Math.sin(q * Math.PI) * 50;
    });
    p.low = r.fl;
    r.to({ gx: 7 * d, gy: 4, oL: 1.2, oR: 1.2, bl: 0, b: 6 * d });
    p.gx = -7 * d;
    for (let i = 0; i < 4; i++) {
      p.t = i % 2 ? 16 : -10;
      r.to({ ex: i % 2 ? 10 : -6, ey: -11 });
      yield r.w8(220);
    }
    p.t = 0;
    r.to({ ex: 0, ey: 0 });
    const cx = p.x;
    yield r.fn("mini", 420, (q) => {
      if (q > 0.45) p.goesTo2(r, false);
      p.x = mix(cx, box.x, q);
      p.low = p.y = mix(r.fl, r.fl - 1, q) + Math.sin(q * Math.PI) * 74;
    });
    p.gone = p.sudden = true; // in the box
    // The lid comes back the way it went.
    slide(r, box, "lx", 0, 460, lin);
    yield slide(r, box, "lid", 0, 460, lin);
    box.shine = 0;
    S.pat();
    box.squash = 0.8;
    slide(r, box, "squash", 1, 300, spring2);
    yield r.w8(400);
    // The box has feet, as it turns out.
    box.walks = d;
    for (let i = 0; i < 9; i++) {
      watch(r, box.x, box.y + 20);
      yield r.w8(130);
    }
    r.to({ gx: 5 * d, gy: 0, oL: 0.8, oR: 0.8, ear: 0.4 });
    yield r.w8(600);
  },
  // In it there is a smaller one. In it there is a smaller one.
  *small(r, box, d) {
    let b = box;
    for (let n = 0; n < 3; n++) {
      if (n) yield* b.opens(r, d);
      r.to({ gy: 6, b: 14 * d, oL: 1.3, oR: 1.3 });
      yield r.w8(380);
      const next = new Box(r, b.x);
      next.k = b.k * 0.68;
      next.up = 14;
      // The one around it folds down flat.
      const old = b;
      slide(r, old, "squash", 0.04, 190, inn).then(() => {
        old.gone = true;
      });
      b = enter(r, next);
      r.burst("puff", 2, () => ({ x: 60 + b.x - r.m.x, y: 96, vx: rnd(-40, 40), vy: -20, s: 0.6, grow: 0.3, life: 0.5 }));
      yield slide(r, b, "up", 0, 200, inn);
      r.to({ oL: 1 - n * 0.25, oR: 1 - n * 0.12, brow: n * 0.5, b: 5 * d });
      yield r.w8(450);
    }
    yield* b.opens(r, d);
    r.to({ gy: 7, b: 19 * d, oL: 0.7, oR: 1.3, brow: 0 });
    yield r.w8(700);
    r.fx("heart", { x: 60 + b.x - r.m.x, y: 92, vy: -26, s: 0.3, grow: 1.4, life: 2 });
    r.to({ gy: -3, b: 0, oL: 1.3, oR: 1.3 });
    yield r.w8(800);
    r.to({ oL: 0, oR: 0, c: -1, bl: 1 });
    yield r.w8(900);
    return b;
  },
  *jack(r, box, d) {
    yield r.w8(180);
    S.glide();
    slide(r, box, "spring", 1, 260, spring2);
    r.to({ oL: 1.7, oR: 1.7, sy: 1.2, ear: 1.4 }, 1.8);
    r.fx("bang", { x: 60, y: 0, vy: -14, s: 1.5, life: 0.8 });
    r.jump(330);
    r.tw("x", clamp(r.m.x - 70 * d, r.lo, r.hi), 420, out);
    yield r.w8(700);
    for (let i = 0; i < 8; i++) {
      box.spring = 1 + (i % 2 ? 0.12 : -0.12) * (1 - i / 8);
      yield r.w8(80);
    }
    yield* tremble(r, 9);
    // Goes back, gives it a tap. It nods. A friend!
    yield go(r, clamp(box.x - 64 * d, r.lo, r.hi), { v: 70 });
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, [d > 0 ? "ey" : "ay"]: -8 });
      yield r.w8(110);
      S.pat();
      slide(r, box, "spring", 0.62, 100).then(() => slide(r, box, "spring", 1, 300, spring2));
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
      yield r.w8(380);
      r.to({ oL: 0, oR: 0, c: -1 });
    }
    yield slide(r, box, "spring", 0, 250);
  },
  *party(r, box, d) {
    S.land(1);
    for (let i = 0; i < 26; i++) r.fx("bit", { x: 60 + box.x - r.m.x + rnd(-10, 10), y: 74, vx: rnd(-200, 200), vy: rnd(-420, -190), g: 430, vr: rnd(-500, 500), col: pick(["#ff6b7f", "#ffd84d", "#7fd88a", "#6fb7ff", FO]), s: rnd(1, 1.9), life: rnd(1.1, 1.7) });
    r.to({ oL: 1.5, oR: 1.5, gy: -7 });
    r.jump(190);
    yield r.w8(500);
    for (let i = 0; i < 4; i++) {
      r.to({ oL: 0, oR: 0, c: -1, b: i % 2 ? 12 : -12 });
      r.jump(170);
      yield r.w8(330);
    }
  },
  *coal(r, box, d) {
    // A lump of coal. It had hoped that nobody knew about that.
    box.dim = true;
    slide(r, box, "shine", 0, 200);
    r.to({ gy: 6, b: 14 * d });
    yield r.w8(500);
    r.fx("puff", { x: 60 + box.x - r.m.x, y: 78, vy: -40, s: 1, grow: 0.5, life: 0.8 });
    r.tw("soot", 0.65, 180);
    r.squeeze = true;
    r.kick({ b: -120 * d });
    yield r.w8(500);
    r.squeeze = false;
    r.to({ b: 0, gx: 0, gy: 0, oL: 0.5, oR: 0.5 });
    yield r.w8(900);
    r.to({ gx: -6 });
    yield r.w8(450);
    r.to({ gx: 6, bl: 0.8 });
    yield r.w8(450);
    r.tw("soot", 0, 900);
    for (let i = 0; i < 8; i++) {
      r.kick({ b: i % 2 ? 90 : -90 });
      yield r.w8(70);
    }
    r.to({ bl: 0 });
  },
};
let lastGift = "";
CLIPS.gift = function* (r) {
  const d = freeSide(r);
  if (roomAt(r, d) < 96) {
    yield CLIPS.walk(r);
    return;
  }
  // Something is coming down.
  const at = r.m.x + 84 * d,
    box = enter(r, new Box(r, at));
  // From above the edge of the screen.
  box.up = r.Hh - r.fl + 24;
  box.chute = 1;
  const high = box.up;
  r.to({ gx: 5 * d, gy: -8, ear: 1.1, oL: 1.3, oR: 1.3 });
  const falls = r.fn("comes", clamp(high * 3.6, 2300, 3800), (p) => {
    box.up = high * (1 - p);
    box.x = at + Math.sin(p * 9) * 26 * (1 - p);
    box.rot = Math.cos(p * 9) * 8 * (1 - p * 0.6);
  });
  for (let i = 0; !falls.done; i++) {
    watch(r, box.x, r.fl + box.up + 20, { b: 4 * d });
    if (i === 14) r.jump(150);
    if (i % 6 === 0) r.fx("twinkle", { x: 60 + box.x - r.m.x + rnd(-26, 26), y: 110 - box.up - rnd(0, 50), vy: 10, s: rnd(0.4, 0.8), life: 0.6 });
    yield r.w8(70);
  }
  slide(r, box, "rot", 0, 120);
  box.x = at;
  box.squash = 0.86;
  slide(r, box, "squash", 0.68, 60).then(() => slide(r, box, "squash", 1, 460, spring2));
  box.fallsOver = d; // the parachute
  S.land(0.8);
  r.jump(110);
  r.burst("dust", 2, (i) => ({ floor: 1, x: 60 + 84 * d + (i ? 34 : -34), vx: i ? 50 : -50, vy: 0, drag: 3, s: 0.8, life: 0.5 }));
  yield r.w8(500);
  // For me? For me!
  r.to({ gx: 0, gy: 0, oL: 1.4, oR: 1.4, b: 0 });
  yield r.w8(450);
  r.to({ gx: 7 * d, gy: 4, bl: 0.7, oL: 0, oR: 0, c: -1 });
  r.jump(200);
  yield r.w8(480);
  // Once over it, to see it from the other side. And back.
  const a = r.m.x,
    other = at + 84 * d;
  if (other > r.lo && other < r.hi) {
    for (const x of [other, a]) {
      const x0 = r.m.x,
        s = Math.sign(x - x0);
      r.to({ oL: 1.2, oR: 1.2, sy: 0.78, gx: 6 * s, gy: 3 });
      yield r.w8(150);
      r.to({ sy: 1.1 });
      r.tw("spin", 360 * s, 540);
      yield r.fn("path", 560, (p) => {
        r.m.x = mix(x0, x, p);
        r.m.y = Math.sin(p * Math.PI) * 118;
      });
      r.m.y = r.m.spin = 0;
      r.kick({ sy: -3 });
      dust(r, 2);
      r.to({ sy: 1, gx: -6 * s, gy: 4, b: -9 * s });
      yield r.w8(520);
    }
  }
  // Shakes it, and listens.
  r.to({ oL: 1.1, oR: 1.1, b: 10 * d, bl: 0, gx: 6 * d });
  slide(r, box, "up", 24, 180);
  for (let i = 0; i < 6; i++) {
    yield slide(r, box, "rot", i % 2 ? 11 : -11, 85);
    r.kick({ ear: 5 });
  }
  box.rot = 0;
  yield slide(r, box, "up", 0, 130, inn);
  r.to({ t: 9 * d, b: 17 * d, oL: 0.7, oR: 0.7, gx: 4 * d });
  yield r.w8(750);
  // Takes the end of the ribbon, and pulls.
  const close = clamp(at - 58 * d, r.lo, r.hi);
  r.to({ t: 0, b: 6 * d, oL: 1, oR: 1, gx: 7 * d, gy: 3 });
  yield r.tw("x", close, 200);
  for (let i = 0; i < 2; i++) {
    r.to({ b: -16 * d, sy: 0.92, oL: 0.5, oR: 0.5, [d > 0 ? "ex" : "ax"]: 16 * d });
    slide(r, box, "pull", 0.35 + i * 0.25, 160);
    yield slide(r, box, "x", box.x - 5 * d, 160);
    yield r.w8(200);
    r.to({ b: -6 * d });
    slide(r, box, "pull", 0.2, 120);
    yield r.w8(170);
  }
  r.to({ b: -20 * d });
  slide(r, box, "pull", 1, 130);
  yield slide(r, box, "bow", 0, 160, inn);
  S.glide();
  // It gives way all at once.
  r.squeeze = true;
  r.to({ ex: 0, ax: 0, b: 0, sy: 1 });
  r.burst("bit", 6, () => ({ x: 60 + box.x - r.m.x, y: 66, vx: rnd(-150, 150), vy: rnd(-190, -60), g: 420, vr: rnd(-500, 500), col: box.col[2], s: rnd(1, 1.8), life: 0.9 }));
  const x0 = r.m.x,
    x1 = clamp(a - 14 * d, r.lo, r.hi);
  yield r.fn("path", 420, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.spin = -360 * d * p;
    r.m.y = sink(r.m.spin, true) + Math.sin(p * Math.PI) * 20;
  }, out);
  r.m.spin = r.m.y = 0;
  dust(r, 3);
  r.squeeze = false;
  r.to({ oL: 1.4, oR: 1.4, gx: 7 * d, gy: 3 });
  yield r.w8(300);
  // Something in there wants out.
  for (let i = 0; i < 11; i++) {
    box.shine = 0.1 + i * 0.035;
    box.lid = i % 2 ? 0.045 : 0.01;
    box.rot = (i % 2 ? 2.4 : -2.4) * (0.4 + i / 11);
    if (i === 5) r.to({ b: 12 * d, oL: 1.1, oR: 1.1 });
    yield r.w8(78);
  }
  box.rot = 0;
  const left = { lights: r.wrap ? 0 : 3, mini: 3, jack: 2, small: 1.6, party: 1.4, coal: 1, [lastGift || "none"]: 0 };
  delete left.none;
  lastGift = foretold(INSIDE) || weighted(left);
  r.to({ b: -8 * d, oL: 1.5, oR: 1.5 });
  yield* box.opens(r, d);
  const end = (yield* INSIDE[lastGift](r, box, d)) || box;
  slide(r, end, "shine", 0, 250);
  end.leave(r);
  r.to(pose({ oL: 0, oR: 0, c: -1, ear: 1 }));
  yield r.w8(700);
};

// ---- the crabs ----

// More of them, each from a sheet of another color. Tab is in the middle, and they all know the steps.
const SHEETS = [["#ffc9d4", "#ff8fa6", "#ffe3e9"], ["#bff0d4", "#6fd19c", "#def8e8"], ["#ffe7a3", "#f5bd3d", "#fff3cf"], ["#d8ccff", "#a98bff", "#ece5ff"], ["#b8e3ff", "#62b4f2", "#dcf1ff"]];
class Crew extends Actor {
  constructor(r, list) {
    super(r.m.x, r.fl);
    this.list = list; // { dx, k, col, late, out }
    this.beat = 0;
    this.pose = { a: 0, b: 0, c: 0, d: 0 };
    this.hop = 0;
    this.step_ = 0;
    this.ball = 0; // how far the stand with the mirror ball has come up
    this.lit = 0;
    this.log = [];
    this.calm = true;
    this.at = r.m.x;
  }
  size(r) {
    let l = 90,
      e = 90;
    for (const p of this.list) {
      l = Math.max(l, 70 - p.dx - (this.x - this.at));
      e = Math.max(e, 70 + p.dx + (this.x - this.at));
    }
    return [Math.max(l, 235 * this.lit), 10, Math.max(e, 235 * this.lit), this.ball > 0.01 ? 250 : 120];
  }
  // The floor is gone! All of them dig themselves in.
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.since = this.age;
  }
  step(dt, r) {
    if (!this.leaving) {
      this.x = r.m.x;
      this.log.push({ t: this.age, a: r.m.pa, b: r.m.pb, c: r.m.pc, d: r.m.pd, y: r.m.y, x: r.m.x - this.at, o: ((r.v.oL + r.v.oR) / 2) * r.v.lid, cv: r.v.c, sy: r.v.sy, b_: r.v.b });
      while (this.log.length > 2 && this.log[1].t < this.age - 1.2) this.log.shift();
      return;
    }
    const t = this.age - this.since;
    this.lit = Math.max(0, this.lit - dt * 2.5);
    this.ball = Math.max(0, this.ball - dt * 1.6);
    for (const p of this.list) p.out = Math.max(0, p.out - dt * (2.2 + p.late));
    if (t > 1.2 && !this.ball) this.gone = true;
  }
  // What Tab did a moment ago. Between two moments that it remembers there is something in between.
  then(late) {
    const t = this.age - late,
      l = this.log;
    for (let i = l.length - 1; i >= 0; i--)
      if (l[i].t <= t) {
        const a = l[i],
          b = l[i + 1];
        if (!b || b.t <= a.t) return a;
        const q = (t - a.t) / (b.t - a.t),
          o = {};
        for (const k in a) o[k] = mix(a[k], b[k], q);
        return o;
      }
    return l[0];
  }
  light(r) {
    const q = this.age * 1.3;
    return [60 + Math.sin(q) * 60, -70, this.lit * 0.55, BULB_COLORS[Math.floor(this.age * 0.8) % 5], 260];
  }
  // The ball, and colored light that wanders slowly over everything. Nothing flashes.
  paintBack(g, r) {
    if (this.lit > 0.01) {
      for (let i = 0; i < 4; i++) {
        const a = Math.sin(this.age * (0.7 + i * 0.13) + i * 1.7) * 0.75,
          x = Math.sin(a) * 215,
          y = -196 * this.ball + Math.cos(a) * 215,
          w = 26,
          top = -196 * this.ball;
        // Flat light, in two lengths over each other: a soft one would cost more than all the crabs.
        for (const [len, al] of [[1, 0.2], [0.6, 0.2]]) g.path(`M0 ${f1(top)}L${f1((x - w * Math.cos(a)) * len)} ${f1(top + (y + w * Math.sin(a) - top) * len)}L${f1((x + w * Math.cos(a)) * len)} ${f1(top + (y - w * Math.sin(a) - top) * len)}Z`, BULB_COLORS[i], "", 0, al * this.lit);
      }
      // Spots on the floor and in the air.
      for (let i = 0; i < 14; i++) {
        const q = this.age * 0.5 + i * 0.449,
          x = Math.sin(q * 1.3 + i) * 225,
          y = -20 - ((i * 37) % 170) + Math.cos(q) * 12;
        g.oval(x, y, 7, 7, BULB_COLORS[i % 5], "", 0, 0.16 * this.lit);
        g.oval(x, y, 3.6, 3.6, BULB_COLORS[i % 5], "", 0, 0.4 * this.lit);
      }
    }
    if (this.ball > 0.01) {
      // On a stand with three feet, that is pulled out behind Tab, one tube out of the other.
      const y = -24 - 172 * this.ball,
        feet = 26 * Math.min(1, this.ball * 3);
      for (const [c, w] of [["#4b506e", 5], ["#8a90ac", 2.6]]) g.path(`M${f1(-feet)} 0L0 -22L${f1(feet)} 0M0 -22V2`, "", c, w, 1);
      for (const [c, w] of [["#4b506e", 6.4], ["#8a90ac", 3.8]]) g.path(`M0 -16V${f1(mix(-20, y, 0.5))}`, "", c, w, 1);
      for (const [c, w] of [["#4b506e", 4.6], ["#c3cbe6", 2.2]]) g.path(`M0 ${f1(mix(-20, y, 0.5))}V${f1(y + 18)}`, "", c, w, 1);
      g.save();
      g.move(0, y);
      g.size(0.3 + 0.7 * this.ball, 0.3 + 0.7 * this.ball);
      g.glow("", 0, 0, 64, "#ffffff", 0.5 * this.lit);
      g.oval(0, 0, 22, 22, "#c3cbe6", "#6b7390", 2, 1);
      // The mirrors, all of one color in one go.
      const tiles = ["", "", "", "", "", ""];
      for (let i = -2; i <= 2; i++) {
        const h = i * 8,
          w = Math.sqrt(22 * 22 - h * h);
        for (let k = 0; k < 7; k++) {
          const u = ((k / 7 + this.age * 0.16 + i * 0.07) % 1) * 2 - 1,
            x = Math.sin(u * 1.57) * w,
            e = 2.6 * Math.cos(u * 1.4);
          tiles[(k + i + 9) % 3 ? 5 : (k + i + 10) % 5] += `M${f1(x - e)} ${f1(h - 3)}H${f1(x + e)}V${f1(h + 3)}H${f1(x - e)}Z`;
        }
      }
      for (let i = 0; i < 6; i++) if (tiles[i]) g.path(tiles[i], BULB_COLORS[i] || "#eef2ff", "", 0, i < 5 ? 0.4 + 0.5 * this.lit : 0.8);
      g.path("M-12 -13Q-6 -19 2 -19", "", WH, 2.6, 0.9);
      g.restore();
    }
  }
  paint(g) {
    for (const p of this.list) {
      if (p.out < 0.02 || !this.log.length) continue;
      const own = this.dance,
        q = own ? Object.assign(groove(own.b - p.late * 1.1, own.w, p), { x: this.then(0).x, y: 0 }) : this.then(p.late),
        x = this.at + q.x + p.dx + (q.dx || 0) - this.x,
        up = own ? q.up : Math.max(0, q.y) * (p.late > 0.2 ? 0.8 : 1);
      g.save();
      g.move(x, 0);
      // Out of the ground and back into it.
      if (p.out < 1) g.clip("M-90 -260H90V1H-90Z");
      g.move(0, (1 - p.out) * 70 - up);
      g.turn(q.t || 0, 0, 0);
      g.size(p.k / Math.sqrt(q.sy), p.k * q.sy);
      const s = { a: clamp(q.a, 0, 1), b: clamp(q.b, 0, 1), c: q.c, d: clamp(q.d, 0, 1.1) };
      g.save();
      g.move(-60, -110);
      for (const f of folded(FORM.crab, 9, s)) {
        const c = f.fill && (f.fill === WH ? p.col[2] : f.fill === FO ? p.col[1] : p.col[0]);
        g.path(f.d, c || "", f.fill ? p.col[1] : f.stroke, f.w || 1.6, 1);
      }
      const [x1, y1, x2, y2, k] = FORM.crab.eyes(s);
      for (const ex of [x1, x2])
        if (q.o > 0.2) {
          g.oval(ex, y1, 5.2 * k, 8.2 * k * q.o, INK, "", 0, 1);
          g.oval(ex + 1.2, y1 - 2, 1.1, 1.1, WH, "", 0, 1);
        } else g.path(`M${f1(ex - 4.6)} ${f1(y1 + 1.4)}Q${f1(ex)} ${f1(y1 - 5)} ${f1(ex + 4.6)} ${f1(y1 + 1.4)}`, "", INK, 2.8, 1);
      g.restore();
      g.restore();
    }
  }
}
// The pose of a crab at beat b. w: how much of each figure is in it, so that one turns into the next. Every crab has its own
// manner: how high it jumps, how far it sways, and which claw it likes better.
function groove(b, w, p) {
  const tau = Math.PI * 2,
    hop = Math.abs(Math.sin(b * Math.PI)), // off the ground between two beats
    down = Math.pow(1 - hop, 3), // and all of its weight on the beat
    sway = Math.sin(b * Math.PI),
    soft = (x) => x * x * (3 - 2 * x),
    L = soft(0.5 + 0.5 * Math.sin(b * Math.PI + 0.5)),
    R = 1 - L,
    u = p.wild,
    wv = (k) => soft(0.5 + 0.5 * Math.sin(b * Math.PI - k - p.late * 4));
  const sides = { up: 7 * hop * u, dx: 15 * sway, t: 6 * sway, sy: 1 - 0.13 * down + 0.05 * hop, a: 0.15 + 0.85 * L, b: 0.15 + 0.85 * R, c: 2.4 * sway, d: 0.5 + 0.4 * Math.sin(b * Math.PI + 0.9) },
    jump = { up: 40 * Math.pow(hop, 0.8) * u, dx: 0, t: 4 * Math.sin(b * tau) * (p.flip ? -1 : 1), sy: 1 - 0.24 * down + 0.1 * hop, a: soft(hop), b: soft(hop), c: 1.5 * Math.sin(b * tau), d: 0.3 + 0.75 * hop },
    wave = { up: 3 * hop, dx: 6 * sway, t: 9 * sway, sy: 1 - 0.07 * down + 0.04 * Math.sin(b * Math.PI), a: wv(0), b: wv(1.6), c: 1.2 * sway, d: 0.55 + 0.5 * wv(0.8) },
    o = {};
  for (const k in sides) o[k] = sides[k] * w[0] + jump[k] * w[1] + wave[k] * w[2];
  o.sy += 1 - w[0] - w[1] - w[2];
  o.o = w[0] > 0.5 ? 1.05 + 0.15 * hop : 0.1;
  return o;
}
function* crabRave(r) {
  const a = r.m.x,
    colors = SHEETS.slice().sort(() => Math.random() - 0.5),
    list = [];
  // As many as there is room for, the smaller ones further out.
  for (const [s, n] of [[-1, 0], [1, 1], [-1, 2], [1, 3]]) {
    const ring = Math.floor(n / 2),
      dx = s * (104 + ring * 86);
    if (a + dx > 60 && a + dx < r.U - 60) list.push({ dx, k: 0.82 - ring * 0.16, col: colors[n], late: 0.07 + ring * 0.07 + (n % 2) * 0.02, out: 0, flip: n % 2 === 1, wild: [1, 0.82, 1.2, 1.05][n] });
  }
  const crew = enter(r, new Crew(r, list)),
    beat = 236, // ms, half a beat
    up = (v) => r.tw("pd", v, 110, out);
  // Something comes up behind it. Something is coming out of the ground.
  dust(r, 4);
  r.to({ oL: 1.4, oR: 1.4, gy: -7 });
  yield slide(r, crew, "ball", 1, 900, spring2);
  yield slide(r, crew, "lit", 1, 500);
  r.to({ gy: 0 });
  for (const p of list) {
    r.to({ gx: p.dx > 0 ? 7 : -7 });
    r.burst("dust", 2, (i) => ({ floor: 1, x: 60 + p.dx + (i ? 20 : -20), vx: i ? 50 : -50, vy: 0, drag: 3, s: 0.7, life: 0.5 }));
    slide(r, p, "out", 1, 320, spring2);
    yield r.w8(300);
  }
  r.to({ gx: 0, oL: 1.1, oR: 1.1 });
  yield r.w8(300);
  // One, two, one, two. All of it is one movement, from the first beat to the last.
  const figures = [[0, 4], [1, 3], [0, 4], [2, 4], [1, 2], [0, 4], [1, 4]],
    ends2 = [],
    me = { late: 0, wild: 1, flip: false };
  let sum = 0;
  for (const [, n] of figures) ends2.push((sum += n));
  const x0 = r.m.x;
  let last = -1;
  crew.dance = { b: 0, w: [0, 0, 0] };
  yield r.fn("path", sum * beat * 2, (q) => {
    const b = q * sum,
      i = Math.min(figures.length - 1, ends2.findIndex((e) => b < e + 1e-6)),
      from = i ? ends2[i - 1] : 0,
      k = ease(clamp((b - from) / 0.7, 0, 1)),
      w = [0, 0, 0],
      into = ease(clamp(b / 0.8, 0, 1)),
      end = 1 - ease(clamp((b - sum + 0.5) / 0.5, 0, 1));
    w[figures[i][0]] += k * into;
    if (i) w[figures[i - 1][0]] += (1 - k) * into;
    crew.dance = { b, w };
    const o = groove(b, w, me);
    r.m.pa = o.a * end;
    r.m.pb = o.b * end;
    r.m.pc = o.c;
    r.m.pd = o.d;
    r.m.y = o.up * end;
    r.m.x = clamp(x0 + o.dx * end, r.lo, r.hi);
    // Right on the beat, not after a spring.
    r.g.sy = r.v.sy = mix(1, o.sy, into);
    r.g.t = r.v.t = o.t * end;
    r.g.oL = r.g.oR = w[0] > 0.5 ? 1 : 0;
    r.g.c = -1;
    if (Math.floor(b) !== last) {
      last = Math.floor(b);
      S.step(last % 2);
      if (w[1] > 0.5) dust(r, 2);
      if (last % 2) r.fx("note", { x: 60 + rnd(-130, 130), y: rnd(-20, 40), vx: rnd(-12, 12), vy: -26, sway: 6, s: rnd(0.8, 1.3), life: 1.5 });
    }
  }, lin);
  r.m.y = 0;
  r.to({ t: 0 });
  crew.dance = null;
  crew.log = [];
  yield r.w8(20);
  // And hold it.
  up(1);
  r.tw("pa", 0.8, 120);
  r.tw("pb", 0.8, 120);
  r.to({ sy: 1.12, b: 0, t: 0, oL: 0, oR: 0, c: -1 });
  for (let i = 0; i < 24; i++) r.fx("bit", { x: 60 + rnd(-150, 150), y: rnd(-120, -60), vx: rnd(-40, 40), vy: rnd(-40, 20), g: 160, vr: rnd(-500, 500), col: BULB_COLORS[i % 5], s: rnd(1, 1.8), life: rnd(1.1, 1.7) });
  yield r.w8(1100);
  crew.leave();
  r.tw("pa", 0, 200);
  r.tw("pb", 0, 200);
  up(0);
  r.to({ sy: 1, oL: 1.3, oR: 1.3, gx: -8 });
  yield r.w8(650);
  // Where is everybody?
  r.to({ gx: 8 });
  yield r.w8(650);
  r.to({ gx: 0, oL: 0.8, oR: 0.8 });
  yield r.w8(350);
}
CLIPS.rave = function* (r) {
  yield fold(r, "crab");
  yield* crabRave(r);
  yield unfold(r);
  yield* swagger(r, 0.6);
};

// ---- hay fever ----

class Bloom extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.k = 0; // how far it has grown
    this.open = 0;
    this.lean = 0;
    this.om = 0;
    this.sad = 0;
    this.petals = [1, 1, 1, 1, 1, 1, 1];
    this.col = pick([["#ffd84d", "#f0b91f", "#8a5a2a"], ["#ff9fc4", "#ee6f9f", "#ffd84d"], ["#b9a3ff", "#8f74ee", "#ffd84d"]]);
    this.calm = true;
    this.off = []; // petals that are in the air
  }
  size() {
    const q = [110, 10, 110, 150];
    for (const p of this.off) {
      q[0] = Math.max(q[0], 24 - p.x);
      q[2] = Math.max(q[2], 24 + p.x);
      q[3] = Math.max(q[3], 24 + p.y);
    }
    return q;
  }
  held(r) {
    // Comes along, root and all? No. It only waves.
    this.om += 260;
    this.leave(r);
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.end = this.age + 2.4;
  }
  step(dt) {
    this.om += (-this.lean * 120 - this.om * 5) * dt;
    this.lean += this.om * dt;
    for (const p of this.off) {
      p.t += dt;
      p.x += p.vx * dt + Math.sin(p.t * 5 + p.q) * 30 * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - 1.6 * dt;
      p.vy += (-46 - p.vy) * Math.min(1, dt * 2.4);
      p.rot += p.vr * dt;
    }
    this.off = this.off.filter((p) => p.t < 3 && p.y > -4);
    if (this.leaving && this.age > this.end) {
      this.k = Math.max(0, this.k - dt * 1.6);
      if (!this.k) this.gone = true;
    }
  }
  // Blown at. n petals do not survive that.
  blow(d, hard, n) {
    this.om += 300 * hard * d;
    for (let i = 0; i < this.petals.length && n > 0; i++)
      if (this.petals[i]) {
        this.petals[i] = 0;
        n--;
        const a = (i / 7) * 6.283;
        this.off.push({ x: Math.cos(a) * 13, y: 78 + Math.sin(a) * 13, vx: d * rnd(150, 330) * hard, vy: rnd(30, 150), rot: rnd(0, 360), vr: rnd(-260, 260), t: 0, q: rnd(0, 6) });
      }
  }
  paint(g) {
    const h = 78 * this.k,
      bend = this.lean * 0.5 + this.sad * 14,
      top = [bend, -h + Math.abs(bend) * 0.3];
    g.path(`M0 2Q${f1(-5 * this.k)} ${f1(-h * 0.5)} ${f1(top[0])} ${f1(top[1])}`, "", "#3f9357", 6 * Math.min(1, this.k * 4), 1);
    g.path(`M0 2Q${f1(-5 * this.k)} ${f1(-h * 0.5)} ${f1(top[0])} ${f1(top[1])}`, "", "#6cc583", 3.4 * Math.min(1, this.k * 4), 1);
    if (this.k > 0.3) {
      const l = clamp((this.k - 0.3) * 1.6, 0, 1);
      g.path(`M-2 ${f1(-h * 0.28)}Q${f1(-22 * l)} ${f1(-h * 0.28 - 20 * l)} ${f1(-29 * l)} ${f1(-h * 0.28 - 4)}Q${f1(-16 * l)} ${f1(-h * 0.28 + 5)} -2 ${f1(-h * 0.28)}Z`, "#7fd88a", "#3f9357", 1.4, 1);
      g.path(`M-2 ${f1(-h * 0.45)}Q${f1(17 * l)} ${f1(-h * 0.45 - 20 * l)} ${f1(25 * l)} ${f1(-h * 0.45 - 6)}Q${f1(13 * l)} ${f1(-h * 0.45 + 5)} -2 ${f1(-h * 0.45)}Z`, "#7fd88a", "#3f9357", 1.4, 1);
    }
    const petal = (o) => `M0 -5C${f1(-9 * o)} -11 ${f1(-9 * o)} ${f1(-13 - 12 * o)} 0 ${f1(-13 - 13 * o)}C${f1(9 * o)} ${f1(-13 - 12 * o)} ${f1(9 * o)} -11 0 -5Z`;
    g.save();
    g.move(top[0], top[1]);
    g.turn(this.lean * 0.9 + this.sad * 42, 0, 0);
    // The bud grows with the stem, and goes with it.
    g.size(clamp(this.k * 2.4, 0.01, 1), clamp(this.k * 2.4, 0.01, 1));
    if (this.open > 0.02)
      for (let i = 0; i < 7; i++) {
        if (this.petals[i] < 0.02) continue;
        g.save();
        g.turn((i / 7) * 360 + (1 - this.open) * 60, 0, 0);
        g.size(this.petals[i], this.petals[i]);
        g.path(petal(this.open), this.col[0], this.col[1], 1.5, 1);
        g.restore();
      }
    const c = 5 + 5 * this.open;
    g.oval(0, 0, c, c, this.open > 0.1 ? this.col[2] : "#6cc583", this.open > 0.1 ? "#6b4420" : "#3f9357", 1.5, 1);
    if (this.open > 0.6) for (const [x, y] of [[-3, -2], [2.6, -3], [0, 2.4], [-4, 3], [4.4, 1.6]]) g.oval(x, y, 1.1, 1.1, "#ffe9a0", "", 0, 1);
    g.restore();
    for (const p of this.off) {
      g.save();
      g.move(p.x, -p.y);
      g.turn(p.rot, 0, 0);
      g.size(1, 0.4 + 0.6 * Math.abs(Math.sin(p.t * 4 + p.q)));
      g.move(0, 14);
      g.path(petal(1), this.col[0], this.col[1], 1.5, clamp((3 - p.t) * 2, 0, 1));
      g.restore();
    }
  }
}
// Pollen: it rises from the flower, or goes where the nose would be.
const pollen = (r, f, n, to = 0) => {
  for (let i = 0; i < n; i++) r.fx("pollen", { x: 60 + f.x - r.m.x + rnd(-12, 12), y: 110 - 78 + rnd(-14, 10), vx: to * rnd(30, 80) + rnd(-12, 12), vy: rnd(-26, 8), sway: 6, rot: rnd(0, 6), s: rnd(0.6, 1.2), life: rnd(0.9, 1.8) });
};
BITS.pollen = (g, p, a) => {
  g.glow("", 0, 0, 6, "#ffd84d", 0.7 * a);
  g.oval(0, 0, 1.6, 1.6, "#ffe27a", "#e0a92e", 0.6, a);
};
// Aaa... aaa... how: 0 a small one, 1 a real one, 2 the one that they still talk about.
function* achoo(r, f, d, how) {
  for (let i = 1; i <= 1 + how; i++) {
    const q = i / (1 + how);
    r.to({ sy: 1 + (0.09 + 0.09 * how) * q, b: -(5 + 9 * how) * q * d, oL: 0.5 - 0.4 * q, oR: 0.6 - 0.45 * q, c: 0.5, gy: -6, ear: 0.6 + 0.5 * q, bl: 0.5 + 0.4 * q, brow: -0.6 }, 0.8);
    r.m.qv = 110;
    r.tw("qx", 1 + (0.05 + 0.08 * how) * q, 300);
    yield r.w8(330 + how * 80);
    if (i <= how) {
      // Perhaps not after all.
      r.to({ sy: 1 + 0.05 * q, b: -4 * d, oL: 0.8, oR: 0.4 });
      yield r.w8(260);
    }
  }
  if (how === 2) {
    // Holds it. Holds it. Cannot hold it.
    r.squeeze = true;
    for (let i = 0; i < 9; i++) {
      r.kick({ b: i % 2 ? 70 : -70, sy: 0.8 });
      yield r.w8(55);
    }
  }
  r.squeeze = true;
  r.tw("qx", 1, 90);
  r.to({ b: (20 + 8 * how) * d, sy: 0.74 - 0.08 * how, ear: -1, gy: 5, brow: 0 }, 2);
  r.kick({ ear: -18 });
  S.land(0.5 + how * 0.3);
  r.burst("drop", 5 + how * 6, () => ({ x: 60 + 30 * d, y: rnd(72, 90), vx: d * rnd(90, 260 + how * 130), vy: rnd(-150, 40), g: 430, s: rnd(0.35, 0.75), life: rnd(0.4, 0.8) }));
  r.burst("gust", 3 + how * 3, () => ({ x: 60 + 40 * d, y: rnd(52, 100), vx: d * rnd(260, 520), rot: 0, s: rnd(0.6, 1.2), life: rnd(0.3, 0.5) }));
  r.burst("puff", 2 + how * 2, () => ({ x: 60 + 34 * d, y: rnd(74, 92), vx: d * rnd(60, 190), vy: rnd(-30, 20), s: rnd(0.5, 0.9 + how * 0.2), grow: 0.6, life: rnd(0.5, 0.8) }));
  if (f && !f.gone) f.blow(d, 0.5 + how * 0.5, [0, 3, 9][how]);
}
CLIPS.allergy = function* (r) {
  const d = freeSide(r);
  if (roomAt(r, d) < 90) {
    yield CLIPS.sneeze(r);
    return;
  }
  // Something is growing there.
  r.to({ gx: 7 * d, gy: 6, ear: 1, oL: 1.2, oR: 1.2 });
  const f = enter(r, new Bloom(r, r.m.x + 82 * d));
  r.burst("dust", 2, (i) => ({ floor: 1, x: 60 + 82 * d + (i ? 14 : -14), vx: i ? 26 : -26, vy: 0, drag: 3, s: 0.6, life: 0.5 }));
  slide(r, f, "k", 1, 1500, ease);
  for (let i = 0; i < 5; i++) {
    r.to({ gy: 6 - i * 2.2, b: (4 + i) * d });
    yield r.w8(290);
  }
  slide(r, f, "open", 1, 600, spring2);
  f.om = 60 * d;
  pollen(r, f, 5);
  r.to({ oL: 1.5, oR: 1.5, gy: -2 });
  r.fx("twinkle", { x: 60 + 82 * d, y: 14, vy: -8, s: 1, life: 0.7 });
  yield r.w8(700);
  // So pretty. It has to smell good as well.
  r.to({ oL: 0, oR: 0, c: -1, bl: 0.6 });
  yield r.w8(500);
  const x = r.m.x;
  yield r.tw("x", clamp(f.x - 52 * d, r.lo, r.hi), 450);
  r.to({ b: 14 * d, sy: 1.02, gy: -2, gx: 5 * d });
  yield r.w8(250);
  for (let i = 0; i < 3; i++) {
    // Sniff.
    r.to({ sy: 1.06 + i * 0.03, b: (15 - i * 3) * d });
    pollen(r, f, 4 + i * 2, -d * 0.8);
    f.om -= 26 * d;
    yield r.w8(300);
    r.to({ sy: 1 + i * 0.02 });
    yield r.w8(170);
  }
  r.to({ sy: 1.04, b: 0, gx: 0 });
  r.fx("heart", { x: 60, y: 26, vy: -26, sway: 5, s: 0.8, life: 1.2 });
  yield r.w8(700);
  // One moment.
  r.to({ oL: 1.4, oR: 1.4, bl: 0.4, gy: 0 });
  yield r.w8(420);
  for (let i = 0; i < 5; i++) {
    r.to({ ex: -46 + (i % 2 ? 6 : -6), ey: 34, ear: 1, gx: i % 2 ? 2 : -2, gy: 3, oL: 0.7, oR: 0.9 });
    yield r.w8(110);
  }
  r.to({ ex: 0, ey: 0 });
  yield* achoo(r, f, d, 0);
  yield r.w8(300);
  r.squeeze = false;
  r.to(pose({ oL: 1.3, oR: 1.3, ear: 0.6, bl: 0.5 }));
  yield r.w8(550);
  // Looks at the flower. The flower looks at it.
  r.to({ gx: 7 * d, oL: 0.8, oR: 0.8 });
  pollen(r, f, 7, -d);
  yield r.w8(650);
  yield* achoo(r, f, d, 1);
  yield r.w8(380);
  r.squeeze = false;
  r.to(pose({ oL: 1.5, oR: 1.5, gx: 7 * d, bl: 0.6 }));
  yield r.w8(500);
  // Oh no. Tries to put them back with its looks.
  r.to({ gy: 5, b: 7 * d, oL: 1.1, oR: 1.1 });
  yield r.w8(500);
  pollen(r, f, 9, -d);
  yield r.w8(300);
  yield* achoo(r, f, d, 2);
  // It is light, and that was a lot of air.
  const flight = new Flight(r, -d * 560, 330);
  flight.turn = -d * 520;
  r.flight = flight;
  yield r.w8(200);
  r.squeeze = false;
  r.to(pose({ oL: 1.6, oR: 1.6, ear: 1.2, bl: 0.6 }));
  while (!flight.over) yield r.w8(50);
  r.flight = null;
  yield* touchdown(r, flight.hit, flight.vx);
  r.to(pose({ oL: 0.7, oR: 0.55, bl: 1, gx: 6 * d, orb: 0.6 }));
  slide(r, f, "sad", 1, 900);
  yield r.w8(900);
  // Blows its nose. It is paper, so it has everything with it.
  r.to({ orb: 0, ear: 1, ex: -50, ey: 40, oL: 0, oR: 0, c: 0.6, gx: 0 });
  yield r.w8(300);
  for (let i = 0; i < 3; i++) {
    r.to({ sy: 0.86 });
    r.kick({ ex: i % 2 ? 160 : -160 });
    r.burst("puff", 2, () => ({ x: 60 + rnd(-14, 14), y: 90, vx: rnd(-70, 70), vy: -14, s: 0.5, grow: 0.3, life: 0.4 }));
    yield r.w8(150);
    r.to({ sy: 1.02 });
    yield r.w8(170);
  }
  r.to({ ex: 0, ey: 0, oL: 0.9, oR: 0.9, bl: 0.8 });
  yield r.w8(400);
  // The flower is bald. That was not the idea.
  yield go(r, clamp(f.x - 92 * d, r.lo, r.hi), { v: 80, rate: 10 });
  r.to({ gx: 7 * d, gy: 2, oL: 0.8, oR: 0.8, ear: 0.2, brow: -0.8, b: 6 * d });
  sweat(r, -d);
  yield r.w8(900);
  // Sorry. From here. With the mouth shut.
  r.to({ b: 0, sy: 1.05, oL: 0.6, oR: 0.6, brow: 0 });
  r.fx("heart", { x: 60 + 24 * d, y: 60, vx: 30 * d, vy: -16, sway: 4, s: 0.7, life: 1.5 });
  yield r.w8(650);
  slide(r, f, "sad", 0, 700);
  for (let i = 0; i < 7; i++) {
    slide(r, f.petals, i, 1, 260, spring2);
    if (i === 3) r.to({ oL: 1.3, oR: 1.3, ear: 1 });
    yield r.w8(130);
  }
  f.om = -50 * d;
  yield r.w8(300);
  r.to({ oL: 0, oR: 0, c: -1, bl: 0.5 });
  yield r.w8(500);
  // Steps back all the same. One step. Two.
  r.to({ oL: 1, oR: 1, gx: 6 * d });
  for (let i = 0; i < 3; i++) {
    r.to({ [d > 0 ? "lx" : "rx"]: -7 * d });
    yield r.tw("x", clamp(r.m.x - 16 * d, r.lo, r.hi), 170);
    r.to({ lx: 0, rx: 0 });
    yield r.w8(130);
  }
  f.leave();
  r.to(pose({}));
  yield r.w8(500);
};
