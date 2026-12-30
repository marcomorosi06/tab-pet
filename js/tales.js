// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More of what Tab only does in certain clothes: the old ones, the programmer, and everybody with a large hat.

// ---- grandpa ----

// Wants crumbs.
class Pigeon extends Flyer {
  constructor(r, x, y, n) {
    const [look2, s] = [pick([["#a4a8b3", "#4f525e", "#b4b7c0", "#5f6370", "#6a6058", ""], ["#c9c4bd", "#6b6460", "#d8d3cb", "#8a7f78", "#7a6a5e", ""], ["#7f8696", "#3c414f", "#8d94a4", "#474d5c", "#5c5650", ""]]), rnd(0.6, 0.72)];
    super(x, y, [40, 30, 40, 60], drawBird, { look2, spread: 1, beat: rnd(0, 1), jaw: 0, stride: 13, sits: 99, k: s, peck: 0, sheen: true, fly: 1 });
    this.n = n;
    this.d = this.f = x > r.m.x ? -1 : 1;
    this.to = null; // where it wants to go, and how fast
    this.wait = rnd(0, 0.6);
    this.pace = 0;
    this.loot = ""; // a hat
    this.grabs = (g, a) => {
      if (!a.loot) return;
      g.save();
      g.move(4, 12);
      g.size(1.5, 1.5);
      drawHat(g, a.loot, clamp(-a.speed * 0.04, -8, 8));
      g.restore();
    };
  }
  size() {
    // With a hat it needs more room, and some of them are rather large.
    this.box = this.loot ? [90, 110, 90, 120] : [40, 30, 40, 60];
    return super.size();
  }
  step(dt, r) {
    if (this.leaving) {
      this.fly = 1;
      // Up and away, faster and faster.
      this.pace = Math.min(1, this.pace + dt * 2.2);
      this.x += this.vx * this.pace * dt;
      this.y += this.vy * (0.5 + this.pace * 0.5) * dt;
      this.vy += 160 * dt;
      if (this.y > r.Hh + 60 || this.x < -60 || this.x > r.U + 60) this.gone = true;
      return;
    }
    if (this.to) {
      const [x, y, v] = this.to,
        dx = x - this.x,
        dy = y - this.y,
        l = Math.hypot(dx, dy),
        // It gets going, and it slows down before it is there.
        want = Math.min(v, 34 + l * (this.fly ? 2.6 : 5));
      this.pace = nears(this.pace, want, 6, dt);
      const s = Math.min(l, this.pace * dt);
      if (l < 2) {
        this.x = x;
        this.y = y;
        this.to = null;
        this.pace = 0;
        this.wait = rnd(0.2, 0.9);
      } else {
        this.x += (dx / l) * s;
        // In a curve, not in a line: down early, and then along.
        this.y += (dy / l) * s + (this.fly && l > 60 ? Math.sin(this.age * 3 + this.n) * 12 * dt : 0);
        if (Math.abs(dx) > 3) this.d = Math.sign(dx);
      }
      this.peck *= Math.exp(-dt * 12);
      return;
    }
    if (this.perched) {
      this.peck *= Math.exp(-dt * 12);
      return;
    }
    this.fly = 0;
    this.y = r.base;
    this.wait -= dt;
    // Down quickly, up again a little slower, and a look round in between.
    const t = (this.age * 2.1 + this.n * 0.37) % 1,
      at = t < 0.22 ? Math.sin((t / 0.22) * 1.571) : t < 0.55 ? Math.cos(((t - 0.22) / 0.33) * 1.571) : 0;
    this.peck = nears(this.peck, this.wait > 0 ? 0 : at, 26, dt);
    if (this.wait < -rnd(0.9, 1.8)) {
      this.wait = rnd(0.3, 1);
      if (Math.random() < 0.6) this.to = [clamp(this.home + rnd(-50, 50), 30, r.U - 30), r.base, 62];
    }
  }
  leave(r) {
    if (this.leaving) return;
    this.leaving = true;
    this.to = null;
    this.pace = 0.15;
    const s = Math.sign(this.x - (r ? r.m.x : this.x)) || pick([-1, 1]);
    this.vx = s * rnd(200, 400);
    this.vy = rnd(130, 260);
    this.d = s;
  }
}
ENDS.pigeons = {
  *cap(r, d, all, crumbs) {
    // One sits down on the cap. There is always one.
    const bold = all[1] || all[0];
    bold.fly = 1;
    bold.perched = true;
    bold.to = [r.m.x - 14, r.fl + 84, 300];
    r.to({ oL: 1.2, oR: 1.2, bl: 0, c: 0.5, gx: -2, gy: -7 });
    yield* until(r, () => !bold.to, 3000);
    bold.fly = 0;
    bold.d = d;
    r.kick({ sy: -3 });
    yield r.w8(500);
    for (const s of [-1, 1, -1]) {
      bold.d = s;
      r.to({ b: 4 * s });
      yield r.w8(300);
    }
    const hat = r.hat.kind;
    if (hat) {
      bold.loot = hat;
      r.hat.back = Clock.now + 9000;
      r.hat.kind = "";
      r.hat.at = 0;
    }
    bold.fly = 1;
    bold.to = [clamp(r.m.x + 90 * d, 40, r.U - 40), r.fl + 190, 170];
    r.to({ oL: 1.7, oR: 1.7, b: 0, sy: 1.14 });
    r.fx("bang", { x: 60, y: 12, vy: -14, s: 1.1, life: 0.7 });
    yield r.w8(600);
    // My cap!
    r.m.mx = r.m.my = r.m.ma = 0;
    r.setProp("cane");
    r.to({ brow: 1, oL: 1, oR: 1, gx: 6 * d, gy: -5 });
    yield r.w8(250);
    const dance = [1, -1, 1, -1, 1, -1];
    for (const s of dance) {
      r.tw("ma", 34 * s, 120);
      r.tw("my", -26, 120);
      r.jump(130);
      r.burst("steam", 1, () => ({ x: rnd(40, 80), y: 12, vy: -50, s: 0.8, life: 0.5 }));
      bold.to = [clamp(r.m.x + (90 + 40 * s) * d, 40, r.U - 40), r.fl + 190 + 30 * s, 220];
      yield r.w8(230);
    }
    for (const p of all) {
      p.leave(r);
      r.fx("feather", at(r, p, { vx: rnd(-40, 40), vy: 14, sway: 12, rot: rnd(0, 360), s: rnd(0.8, 1.1), life: 2 }));
    }
    yield r.tw("ma", 0, 160);
    r.tw("my", 0, 160);
    r.to({ gy: -7, gx: 4 * d });
    yield r.w8(900);
    r.to({ gy: 2, gx: 0, sy: 0.84, b: 6, brow: 0.7, oL: 0.7, oR: 0.7 }, 0.6);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 34 : -34 });
      yield r.w8(240);
    }
    r.to({ pr: 0, brow: 0 });
    yield r.w8(300);
    r.setProp("");
    // It is brought back. From a great height.
    r.hat.back = Math.min(r.hat.back, Clock.now + 400);
    yield r.w8(1500);
  },
  // One has to keep quite still. One has to keep quite still for long enough.
  *statue(r, d, all) {
    r.to({ oL: 1, oR: 1, bl: 0, gx: 0, sy: 0.9 });
    yield r.w8(300);
    const own = all.slice(0, 5),
      spots = [[-14, 84], [16, 80], [0, 100], [-34, 40], [36, 44]];
    for (const [i, p] of own.entries()) {
      p.fly = 1;
      p.perched = true;
      p.to = [r.m.x + spots[i][0], r.fl + spots[i][1], 340];
      r.to({ gx: clamp((p.x - r.m.x) / 14, -7, 7), gy: -3 });
      yield* until(r, () => !p.to, 2500);
      p.fly = 0;
      p.d = i % 2 ? 1 : -1;
      r.kick({ sy: -2, b: i % 2 ? 20 : -20 });
      yield r.w8(200);
    }
    // A monument.
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(900);
    for (let i = 0; i < 4; i++) {
      const p = own[i % own.length];
      p.d *= -1;
      r.fx("note", off(r, p, 0, 30, { vy: -26, sway: 5, s: 0.7, life: 0.9 }));
      yield r.w8(260);
    }
    // And that is what happens to monuments.
    const w = put(r, r.m.x + 10, r.fl + 92, [10, 10, 10, 10], (g, a) => g.path("M-5 -3Q0 -8 5 -3Q7 3 2 4Q0 9 -2 4Q-7 3 -5 -3Z", WH, "#a5a9bf", 1.3, 1));
    S.pat();
    w.move = (a) => {
      a.x = r.m.x + 10;
      a.y = r.fl + r.m.y - r.y + 84 * r.v.sy;
    };
    r.to({ gy: -8, oL: 1.2, oR: 1.2 });
    yield r.w8(900);
    cross(r, { gy: -4 });
    yield r.w8(500);
    r.squeeze = true;
    r.to({ sy: 0.84 });
    yield r.w8(250);
    r.squeeze = false;
    r.to({ sy: 1.1 });
    r.kick({ b: 130 });
    for (const p of all) {
      p.leave(r);
      r.fx("feather", off(r, p, 0, 0, { vx: rnd(-40, 40), vy: 14, sway: 12, rot: rnd(0, 360), s: rnd(0.8, 1.1), life: 2 }));
    }
    yield r.w8(300);
    for (let i = 0; i < 5; i++) {
      r.kick({ b: i % 2 ? 110 : -110 });
      yield r.w8(90);
    }
    w.move = null;
    Object.assign(w, { g: 900, vx: 90 * d, vy: 120, low: 2 });
    bored(r, { sy: 0.9, gy: 0 });
    yield r.w8(900);
  },
  // Many small ones are strong, too.
  *lift(r, d, all) {
    for (let i = all.length; i < 6; i++) {
      const p = enter(r, new Pigeon(r, clamp(r.m.x + rnd(-200, 200), 20, r.U - 20), r.Hh + 30 + i * 12, i));
      all.push(p);
    }
    r.to({ oL: 1, oR: 1, bl: 0, gx: 0, gy: -5 });
    const six = all.slice(0, 6),
      spots = [[-34, 80], [34, 78], [-20, 92], [20, 90], [-6, 98], [8, 96]];
    for (const [i, p] of six.entries()) {
      p.fly = 1;
      p.perched = true;
      p.to = [r.m.x + spots[i][0], r.fl + spots[i][1], clamp(Math.hypot(p.x - r.m.x, p.y - r.fl) / 1.2, 420, 1100)];
    }
    // Until all of them have a hold of it.
    yield r.w8(700);
    yield* until(r, () => !six.some((p) => p.to), 2400);
    startled(r, { gy: 4 });
    const along = () => {
      for (const [i, p] of six.entries()) {
        p.to = null;
        p.wait = 9;
        p.x = r.m.x + spots[i][0] * (0.9 + 0.1 * r.v.sy) + r.v.b * 0.5;
        p.y = r.fl + r.m.y - r.y + spots[i][1] * r.v.sy + Math.sin(p.age * 14 + i) * 3;
        p.d = d;
        p.fly = 1;
      }
    };
    // They pull. Tab gets longer. The floor lets nobody go that easily.
    for (const q of [1.16, 1.05, 1.28]) {
      r.to({ sy: q, oL: 1.5, oR: 1.5 });
      yield r.fn("path", 420, along, lin);
      r.burst("feather", 2, () => ({ x: rnd(20, 100), y: 10, vx: rnd(-50, 50), vy: -20, g: 60, sway: 10, rot: rnd(0, 360), s: 0.8, life: 1.4 }));
    }
    // So it is the other way: along the floor, at full speed.
    S.glide();
    const x0 = r.m.x,
      x1 = clamp(x0 + 240 * d, r.lo + 10, r.hi - 10);
    r.to({ sy: 1.12, b: 17 * d });
    for (const [a, b, ms] of [[x0, x1, 1500], [x1, mix(x0, x1, 0.2), 1200]]) {
      const s = Math.sign(b - a) || d;
      r.to({ b: 17 * s, gx: 5 * s });
      yield r.fn("path", ms, (q) => {
        r.m.x = mix(a, b, ease(q));
        r.g.t = Math.sin(q * 40) * 4;
        along();
        for (const p of six) p.d = s;
        if (Math.random() < 0.35) r.fx("dust", { x: 60 - 24 * s, y: 106, vx: -50 * s, vy: -26, s: 1, life: 0.6 });
      }, lin);
      if (s === d) r.to({ oL: 0, oR: 0, c: -1 });
    }
    r.to({ t: 0, b: 0, sy: 1, gx: 0 });
    for (const p of all) p.leave(r);
    r.kick({ sy: -5 });
    r.to({ orb: 0.8, oL: 0.6, oR: 0.6, gy: 0 });
    yield r.w8(900);
    r.to({ orb: 0 });
    // At its age!
    glad(r);
    yield r.w8(900);
  },
};
CLIPS.pigeons = function* (r) {
  const d = yield* stage(r, 200);
  r.to({ sy: 0.84, b: 5, oL: 0.8, oR: 0.8 }, 0.6);
  yield r.w8(600);
  const all = [],
    crumbs = (n) => r.burst("crumb", n, () => ({ x: 60 + 26 * d, y: 60, vx: rnd(20, 170) * d, vy: rnd(-170, -60), g: 620, floor: 0, s: rnd(0.8, 1.3), life: 0.62 })),
    come = (n) => {
      for (let i = 0; i < n; i++) {
        const p = enter(r, new Pigeon(r, clamp(r.m.x + rnd(-200, 420) * d, 20, r.U - 20), r.Hh + rnd(30, 90), all.length));
        p.home = clamp(r.m.x + rnd(56, 190) * d, 40, r.U - 40);
        p.to = [p.home, r.base, 330];
        all.push(p);
      }
    };
  // Here, pretty ones.
  for (let i = 0; i < 4; i++) {
    r.to({ [d > 0 ? "rx" : "lx"]: 14 * d, [d > 0 ? "ry" : "ly"]: -12, b: 9 * d, gx: 6 * d, gy: 3 });
    yield r.w8(170);
    crumbs(5);
    r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 4 * d });
    yield r.w8(350);
    come([1, 1, 2, 2][i]);
    r.kick({ ear: 5 });
    yield r.w8(1000);
  }
  r.to({ oL: 0, oR: 0, c: -1, bl: 0.5, b: 0 });
  yield r.w8(900);
  yield* ends(r, "pigeons", d, all, crumbs);
  r.to({ gy: 0, oL: 0.9, oR: 0.9, sy: 1, b: 0 });
  yield r.w8(400);
  rest(r);
};
ENDS.backache = {
  *sneeze(r, x) {
    // And a sneeze is all it takes.
    r.to({ oL: 0.3, oR: 0.3, brow: -0.4, ear: 0.4 });
    for (let i = 0; i < 3; i++) {
      r.kick({ sy: 2 });
      yield r.w8(230);
    }
    r.squeeze = true;
    yield r.w8(160);
    r.kick({ b: -260, sy: -5 });
    r.burst("gust", 3, (i) => ({ x: 96, y: 78 + i * 8, vx: 260, s: 0.7, life: 0.35 }));
    r.burst("crack", 2, (i) => ({ x: 40 + i * 40, y: 50, vy: -30, rot: i * 80, s: 1.2, life: 0.5 }));
    r.to({ b: 0, t: 0, sy: 1.16, brow: 0 });
    yield r.w8(260);
    r.squeeze = false;
    r.to({ oL: 1.5, oR: 1.5, ear: 1 });
    yield r.w8(600);
    for (const s of [8, -8, 0]) {
      r.to({ b: s });
      yield r.w8(230);
    }
    // Good as new. Who needs a cane?
    r.to({ oL: 0, oR: 0, c: -1 });
    toss(r, true);
    r.jump(230);
    yield r.w8(900);
    r.to({ oL: 1.2, oR: 1.2, gx: 6 });
    yield r.w8(500);
  },
  // It bends down for the cane, which is what it should not have done.
  *again(r) {
    r.to({ pr: 0 });
    yield r.w8(200);
    r.setProp("");
    const s = put(r, r.m.x + 34, r.base, [36, 4, 36, 14], (g) => {
      g.path("M-30 -3H24Q32 -3 32 -9Q32 -14 27 -14", "", "#5e3a1e", 6.4, 1);
      g.path("M-30 -3H24Q32 -3 32 -9Q32 -14 27 -14", "", "#a9744a", 3.6, 1);
    });
    S.pat();
    r.to({ gy: 6, gx: 5 });
    yield r.w8(700);
    for (const q of [42, 52, 62]) {
      r.to({ b: q });
      r.burst("crack", 1, () => ({ x: rnd(34, 84), y: rnd(46, 70), vy: -30, rot: rnd(0, 90), s: 0.8, life: 0.4 }));
      yield* tremble(r, 3);
    }
    S.crush();
    r.burst("crack", 3, (i) => ({ x: [26, 60, 94][i], y: [70, 40, 74][i], vx: (i - 1) * 60, vy: -30, rot: i * 60, s: 1.2, life: 0.5 }));
    startled(r, { b: -34, t: -10 });
    r.kick({ b: -160 });
    yield r.w8(900);
    // The other way round, then. One sees the sky. It is rather nice, really.
    r.to({ gy: -8, gx: 0, brow: 0, oL: 0.8, oR: 0.8 });
    yield r.w8(900);
    r.fx("note", { x: 40, y: 20, vy: -24, sway: 5, s: 0.8, life: 1 });
    yield r.w8(500);
    // It leans against nothing at all, and over it goes.
    startled(r, { gy: 0 });
    yield r.tw("spin", -88, 420, inn);
    S.crush();
    dust(r, 5);
    r.kick({ sy: -5 });
    r.to({ b: 0, t: 0 });
    r.burst("crack", 1, () => ({ x: 60, y: 60, vy: -30, s: 1.3, life: 0.5 }));
    yield r.w8(700);
    // Click.
    open(r, { oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    r.jump(150);
    yield r.tw("spin", 0, 300);
    for (const q of [8, -8, 0]) {
      r.to({ b: q });
      yield r.w8(230);
    }
    glad(r);
    yield r.w8(600);
    // The cane stays where it is. Nobody here bends down today.
    bored(r, { gx: 6, gy: 5 });
    yield r.w8(700);
    s.leave(r);
    r.to({ gx: 0, gy: 0 });
  },
  // The doctor is in. The doctor is a cat.
  *doctor(r) {
    r.to({ brow: -0.6, oL: 0.6, oR: 0.6 });
    const d = freeSide(r),
      c = cat(r, d > 0 ? r.U + 40 : -40, r.base, { d: -d });
    yield slide(r, c, "x", r.m.x + 74 * d, 1500, out);
    r.to({ gx: 6 * d });
    yield r.w8(500);
    // It has a look at it. That will have to lie down.
    slide(r, c, "rot", -10 * d, 200).then(() => slide(r, c, "rot", 0, 200));
    yield r.w8(500);
    r.tws.delete("ma");
    r.to({ pr: 0 });
    yield r.w8(200);
    r.setProp("");
    slide(r, c, "kx", 1.16, 80).then(() => slide(r, c, "kx", 1, 160));
    r.kick({ b: -60 * d });
    startled(r, { gx: 0 });
    yield r.tw("spin", -88 * d, 420, inn);
    S.pat();
    dust(r, 4);
    r.to({ b: 14, t: 4, oL: 0.7, oR: 0.7 });
    yield r.w8(400);
    // And then it walks up and down on it, with all four feet.
    yield arc(r, c, r.m.x + 6 * d, r.fl + 34, 40, 420);
    for (let i = 0; i < 8; i++) {
      slide(r, c, "x", r.m.x + (i % 2 ? 22 : -14) * d, 220);
      slide(r, c, "y", r.fl + (i % 2 ? 36 : 31), 110);
      c.d = i % 4 < 2 ? d : -d;
      r.squeeze = i % 2 === 0;
      r.kick({ sy: -3, b: i % 2 ? 40 : -40 });
      if (i % 2) r.burst("crack", 1, () => ({ x: rnd(34, 84), y: rnd(50, 90), vy: -30, rot: rnd(0, 90), s: 0.9, life: 0.4 }));
      S.step(i % 2);
      yield r.w8(230);
    }
    r.squeeze = false;
    r.to({ b: 0, t: 0, oL: 0, oR: 0, c: 0.6, bl: 0.5 });
    c.joy = true;
    yield r.w8(900);
    c.joy = false;
    c.d = -d;
    yield arc(r, c, r.m.x + 76 * d, r.base, 30, 400);
    r.to({ bl: 0, brow: 0 });
    open(r);
    r.jump(160);
    yield r.tw("spin", 0, 320);
    for (const q of [12, -12, 0]) {
      r.to({ b: q });
      yield r.w8(200);
    }
    r.jump(260);
    glad(r, { gx: 5 * d });
    yield r.w8(700);
    // That makes one fish.
    const f = put(r, r.m.x + 30 * d, r.fl + 40, [20, 10, 20, 10], (g) => {
      g.path("M-14 0Q0 -11 12 0Q0 11 -14 0ZM-14 0L-22 -6V6Z", "#7fc8f5", "#3d6f9c", 1.6, 1);
      g.oval(5, -1, 1.6, 2, INK, "", 0, 1);
    });
    yield grows(r, f, 200);
    yield arc(r, f, c.x - 14 * d, r.base + 30, 20, 360);
    c.joy = true;
    f.gone = true;
    r.fx("heart", off(r, c, 0, 66, { vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(700);
    c.d = d;
    c.goesOff(d);
    yield r.w8(600);
  },
};
CLIPS.backache = function* (r) {
  // When it was young...
  r.m.mx = r.m.my = r.m.ma = 0;
  r.setProp("cane");
  r.to({ b: 7, sy: 0.92, oL: 0.8, oR: 0.8 });
  yield go(r, near(r, 70), { v: 30, rate: 5, lean: 6 });
  yield r.w8(400);
  r.to({ ear: 1, gy: -5, oL: 1.1, oR: 1.1, b: 0, sy: 1 });
  for (let i = 0; i < 3; i++) {
    r.fx("note", { x: 20 + i * 36, y: 24, vy: -24, sway: 5, s: 0.9, life: 1.3 });
    r.kick({ ear: 6 });
    yield r.w8(260);
  }
  // ...there was a dance for this.
  r.to({ oL: 0, oR: 0, c: -1 });
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ t: 9 * s, b: 8 * s, sy: 1.08 });
    r.tw("ma", -16 * s, 180);
    r.jump(110);
    if (i % 2) r.fx("note", { x: 60 + 46 * s, y: 30, vy: -26, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(250);
  }
  r.to({ t: 0, b: 0, sy: 0.8 });
  yield r.w8(160);
  r.tw("turn", 2, 420);
  r.jump(230);
  yield r.w8(380);
  r.m.turn = 0;
  // Crack.
  S.crush();
  r.burst("crack", 3, (i) => ({ x: [26, 60, 94][i], y: [70, 40, 74][i], vx: (i - 1) * 60, vy: -30, rot: i * 60, s: 1.1, life: 0.5 }));
  r.to({ b: 34, t: 10, sy: 0.8, oL: 1.8, oR: 1.8, c: 0.5, ear: -0.6, gx: 5 }, 2);
  r.kick({ b: 120 });
  yield r.w8(900);
  // Nobody move.
  r.to({ gx: -6 });
  yield r.w8(380);
  r.to({ gx: 6 });
  yield r.w8(380);
  r.to({ oL: 0.6, oR: 0.6, brow: -0.8 });
  for (let i = 0; i < 3; i++) {
    sweat(r, i % 2 ? 1 : -1);
    yield* tremble(r, 4);
    r.to({ b: 22 });
    yield r.w8(200);
    r.burst("crack", 1, () => ({ x: rnd(34, 84), y: rnd(46, 70), vy: -30, rot: rnd(0, 90), s: 0.8, life: 0.4 }));
    r.to({ b: 35 });
    r.kick({ ear: -8 });
    yield r.w8(340);
  }
  // Very small steps.
  const x = near(r, -46);
  r.tws.delete("x");
  for (let i = 0; i < 6; i++) {
    r.tw("ma", i % 2 ? -9 : 6, 130);
    r.kick({ sy: -1.2 });
    yield r.tw("x", mix(r.m.x, x, 0.3), 210);
    S.pat();
    yield r.w8(120);
  }
  yield* ends(r, "backache", x);
  rest(r);
};

// ---- grandma ----

const WOOL = [["#e5405e", "#fff4e0"], ["#3fa58c", "#fff4e0"], ["#7a63d0", "#ffd84d"], ["#3d7fd8", "#ffc2dc"]];
// The needles, what hangs from them, and the ball where it comes from.
class Knitting extends Actor {
  constructor(r, d, col) {
    super(r.m.x, r.fl);
    this.d = d;
    this.col = col;
    this.n = 0; // how long it is
    this.ph = 0;
    this.k = 0;
    this.ball = { x: 62 * d, y: 0, rot: 0, r: 13 };
    this.calm = true;
  }
  size() {
    return [Math.max(125, -this.ball.x + 34), 14, Math.max(125, this.ball.x + 34), 76];
  }
  step(dt, r) {
    if (!this.loose) this.x = r.m.x;
  }
  paint(g) {
    const q = Math.sin(this.ph) * 9,
      b = this.ball,
      [c1, c2] = this.col,
      w = 24;
    g.size(this.k, this.k);
    // The thread.
    g.path(`M${6 * this.d} -11Q${f1((6 * this.d + b.x) / 2)} ${f1(2 - 10 * Math.abs(Math.sin(this.ph * 0.5)))} ${f1(b.x)} ${f1(-b.r - b.y)}`, "", c1, 2, 1);
    if (b.r > 2) {
      g.save();
      g.move(b.x, -b.r - b.y);
      g.turn(b.rot, 0, 0);
      g.oval(0, 0, b.r, b.r, c1, blend(c1, "#2b2740", 0.35), 1.6, 1);
      g.path(`M${f1(-b.r * 0.8)} ${f1(-b.r * 0.3)}Q0 ${f1(-b.r)} ${f1(b.r * 0.8)} ${f1(-b.r * 0.2)}M${f1(-b.r * 0.9)} ${f1(b.r * 0.2)}Q0 ${f1(-b.r * 0.5)} ${f1(b.r * 0.8)} ${f1(b.r * 0.4)}M${f1(-b.r * 0.5)} ${f1(b.r * 0.7)}Q0 ${f1(-b.r * 0.1)} ${f1(b.r * 0.4)} ${f1(b.r * 0.8)}`, "", blend(c1, "#ffffff", 0.4), 1.5, 1);
      g.restore();
    }
    // What it is going to be: down to the ground, and then along it.
    const down = Math.min(this.n, 11),
      along = this.n - down;
    for (let s = Math.floor(along / 12); s >= 0; s--) {
      const a = s * 12,
        e = Math.min(along, a + 12);
      if (e > a) g.path(`M${f1(-this.d * a)} 0H${f1(-this.d * e)}V-7H${f1(-this.d * a)}Z`, s % 2 ? c2 : c1, blend(c1, "#2b2740", 0.3), 1, 1);
    }
    if (down > 1)
      for (let i = 0; i * 7 < down; i++) g.path(`M${-w / 2} ${f1(-12 + i * 7)}H${w / 2}V${f1(Math.min(-12 + i * 7 + 7, -12 + down))}H${-w / 2}Z`, (i + Math.floor(along / 12)) % 2 ? c2 : c1, blend(c1, "#2b2740", 0.3), 1, 1);
    for (const s of [-1, 1]) {
      g.save();
      g.move(4 * s, -12);
      g.turn((78 + q * s * 0.7) * s, 0, 0);
      g.path("M0 9V-26", "", "#8a5a34", 4.4, 1);
      g.path("M0 9V-26", "", "#dca56a", 2.6, 1);
      g.oval(0, -27, 3.2, 3.2, "#ff8fa6", "#c9546e", 1, 1);
      g.restore();
    }
  }
}
CLIPS.knitting = function* (r) {
  const d = yield* stage(r, 170),
    col = pick(WOOL),
    k = enter(r, new Knitting(r, d, col));
  r.to({ sy: 0.86, gy: 6, oL: 0.8, oR: 0.8, b: 3 }, 0.6);
  yield slide(r, k, "k", 1, 350, spring2);
  const work = (ms, to, speed) => {
    const n0 = k.n;
    let said = 0;
    return r.fn("knit", ms, (p) => {
      k.ph += 0.016 * speed;
      k.n = mix(n0, to, p);
      k.ball.r = mix(13, 7, k.n / 170);
      k.ball.rot += speed * 0.32 * d;
      r.g.lx = Math.sin(k.ph) * 4;
      r.g.rx = -Math.sin(k.ph) * 4;
      if (Math.floor(k.ph / 3.14) !== said) {
        said = Math.floor(k.ph / 3.14);
        S.step(said % 2);
      }
    }, lin);
  };
  yield work(2600, 24, 13);
  r.fx("note", { x: 30, y: 46, vy: -22, sway: 5, s: 0.8, life: 1.3 });
  yield work(2200, 60, 19);
  // Dozes off. Knits on.
  r.to({ oL: 0.25, oR: 0.25 }, 0.5);
  yield work(900, 72, 9);
  r.to({ oL: 0, oR: 0, c: 0.6, b: 9, sy: 0.8 }, 0.5);
  for (let i = 0; i < 2; i++) {
    zzz(r);
    yield work(900, 100 + i * 40, 24);
  }
  r.to({ oL: 1.5, oR: 1.5, b: 0, sy: 1 });
  r.kick({ ear: 10 });
  yield r.w8(250);
  r.to({ gx: -8 * d, gy: 6 });
  yield r.w8(800);
  // How long was that?
  r.fx("bang", { x: 60, y: 12, vy: -14, s: 1, life: 0.8 });
  yield r.w8(400);
  // The last of the wool.
  slide(r, k.ball, "r", 0, 280, inn);
  if (Math.random() < 0.6) {
    // It goes round, and round once more.
    r.to({ gx: 0, gy: 0 });
    r.scarf = { col, k: 0, high: pick([0, 0, 1]) };
    slide(r, k, "n", 0, 900, lin);
    r.tw("turn", 6, 950, ease);
    yield slide(r, r.scarf, "k", 1, 950, lin);
    r.m.turn = 0;
    k.gone = true;
    if (r.scarf.high) {
      r.to({ oL: 1.4, oR: 1.4 });
      for (const s of [1, -1, 1]) {
        r.to({ gx: 7 * s });
        yield r.w8(330);
      }
      r.to({ sy: 1.16, gx: 0 });
      yield* tremble(r, 5);
      yield slide(r, r.scarf, "high", 0, 160);
      r.burst("puff", 2, () => ({ x: rnd(40, 80), y: 88, vy: -30, s: 0.6, grow: 0.4, life: 0.6 }));
      r.to({ sy: 1 });
    }
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.8, ear: 1 });
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? 6 : -6 });
      if (i % 2) r.fx("heart", { x: rnd(30, 90), y: 36, vy: -30, sway: 5, s: 0.8, life: 1.2 });
      yield r.w8(330);
    }
    r.to({ bl: 0, b: 0, oL: 1, oR: 1 });
    const s = r.scarf;
    r.scarf.until = Clock.now + rnd(60, 120) * 1000;
    yield r.w8(400);
    if (s.k < 1) s.k = 1;
  } else {
    // One end is loose, and somebody pulls it.
    r.to({ gx: 8 * d, gy: 4, oL: 1.2, oR: 1.2 });
    yield r.w8(300);
    r.to({ [d > 0 ? "ex" : "ax"]: 22 * d, b: 10 * d });
    yield r.w8(260);
    slide(r, k, "n", 0, 1100, inn);
    for (let i = 0; i < 9; i++) {
      r.burst("bit", 3, () => ({ x: 60 - d * rnd(0, 110) * (1 - i / 9), y: 104, vx: rnd(-60, 60), vy: rnd(-120, -30), g: 420, vr: 400, col: pick(col), s: rnd(0.8, 1.4), life: 0.6 }));
      r.to({ oL: 1.3 + i * 0.05, oR: 1.3 + i * 0.05 });
      yield r.w8(120);
    }
    r.to({ ex: 0, ax: 0, b: 0 });
    yield r.w8(700);
    // Well. Once more, then. Tomorrow.
    r.to({ oL: 0.4, oR: 0.4, sy: 0.84, gx: 0, c: 0.6 }, 0.5);
    r.fx("steam", { x: 40, y: 88, vx: -20, vy: -14, s: 0.9, life: 1 });
    yield r.w8(900);
    yield slide(r, k, "k", 0, 220);
    k.gone = true;
  }
  rest(r);
};
// The scarf that it has knitted for itself. See Rig.paint.
function paintScarf(r, g, W, c) {
  const { col, k, high } = r.scarf,
    up = high * 20,
    n = 9,
    a = Math.min(1, k * 1.4);
  let y0 = 95 - up;
  const P = (x, y) => {
    const [u, v] = W(x, y);
    return f1(u) + " " + f1(v);
  };
  for (let i = 0; i < n; i++) {
    const x1 = mix(22, 22 + 76 * a, i / n),
      x2 = mix(22, 22 + 76 * a, (i + 1) / n),
      sag = (x) => Math.sin(((x - 22) / 76) * Math.PI) * 5;
    g.path(`M${P(x1, y0 + sag(x1))}L${P(x2, y0 + sag(x2))}L${P(x2, y0 + 11 + up * 0.9 + sag(x2))}L${P(x1, y0 + 11 + up * 0.9 + sag(x1))}Z`, col[i % 2], blend(col[0], "#2b2740", 0.3), 1.2, 1);
  }
  if (k < 0.9 || c < 0) return;
  // The end that hangs down.
  const q = clamp(r.hat.x, -18, 18);
  const [x, y] = W(78, 101 - up);
  g.save();
  g.move(x, y);
  g.turn(-q * 1.6, 0, 0);
  for (let i = 0; i < 3; i++) g.path(`M-6 ${i * 6}H6V${i * 6 + 6}H-6Z`, col[(i + 1) % 2], blend(col[0], "#2b2740", 0.3), 1.2, 1);
  g.path("M-4.5 18V22M-1.5 18V23M1.5 18V23M4.5 18V22", "", col[0], 1.6, 1);
  g.restore();
}

class Plate extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.list = []; // cookies: how far each is off, and how far above its place
    this.k = 0;
    this.lean = 0;
    this.calm = true;
  }
  size() {
    return [100, 10, 100, 60 + this.list.length * 8 + 120];
  }
  step(dt) {
    for (const c of this.list) if (c.up > 0) {
      c.v += 900 * dt;
      c.up = Math.max(0, c.up - c.v * dt);
      if (!c.up) {
        this.lean += c.off * 0.35;
        S.pat();
      }
    }
    this.lean *= Math.exp(-dt * 0.6);
  }
  paint(g) {
    g.size(this.k, this.k);
    solid(g, "M-30 -7H30Q26 0 15 1.4H-15Q-26 0 -30 -7Z", "#ece6dc", 2, 0.9);
    g.path("M-27 -3.6Q0 0.6 27 -3.6", "", "#7f96ad", 1.1, 0.8);
    knob(g, 0, -7, 30, 3.2, "#f6f2ea", 0.6, 0.8);
    g.oval(0, -6.8, 22, 1.9, "#ddd6ca", "", 0, 1);
    this.list.forEach((c, i) => {
      const t = Math.sin(this.age * 3.1) * this.lean * 0.05 * i + this.lean * 0.03 * i * i * 0.4;
      paintCookie(g, c.off + t, -11 - i * 7.4 - c.up, c.n);
    });
  }
}
function paintCookie(g, x, y, n) {
  // Baked: cracked on top, thicker in the middle.
  solid(g, `M${f1(x - 15)} ${f1(y + 0.4)}Q${f1(x - 15)} ${f1(y - 3.4)} ${f1(x - 6)} ${f1(y - 4.6)}Q${f1(x + 3)} ${f1(y - 5.8)} ${f1(x + 10)} ${f1(y - 4)}Q${f1(x + 15.6)} ${f1(y - 2.4)} ${f1(x + 15)} ${f1(y + 0.8)}Q${f1(x + 13)} ${f1(y + 4)} ${f1(x + 1)} ${f1(y + 4.4)}Q${f1(x - 13)} ${f1(y + 4.4)} ${f1(x - 15)} ${f1(y + 0.4)}Z`, "#c99359", 1.8, 0.8);
  g.path(`M${f1(x - 10)} ${f1(y - 1.6)}L${f1(x - 5)} ${f1(y - 0.4)}L${f1(x - 1)} ${f1(y - 1.8)}M${f1(x + 3)} ${f1(y + 0.8)}L${f1(x + 8)} ${f1(y - 0.8)}L${f1(x + 11)} ${f1(y + 0.4)}`, "", "#8f5f31", 0.8, 0.6);
  for (const [a, b] of [[-9, -1.8], [-3, 0.6], [2.6, -2.8], [8.4, -1.6], [10.6, 0.8]]) {
    g.oval(x + a + (n % 3) * 0.8, y + b, 1.9, 1.3, "#4b2e20", "", 0, 1);
    g.oval(x + a + (n % 3) * 0.8 - 0.5, y + b - 0.4, 0.6, 0.35, "#a5785c", "", 0, 1);
  }
}
ENDS.cookies = {
  *tower(r, d, p, give) {
    r.to({ oL: 1.5, oR: 1.5, bl: 0, b: 0, gx: 7 * d, gy: -6 });
    yield r.fn("tower", 1500, (q) => {
      p.lean = Math.sin(q * 15) * (4 + 22 * q);
      r.g.b = Math.sin(q * 15) * 8;
    }, lin);
    yield slide(r, p, "lean", 60, 170, inn);
    S.crush();
    const n = p.list.length;
    p.list = [{ off: 0, up: 0, v: 0, n: 0 }];
    p.lean = 0;
    r.burst("crumb", 22, (i) => ({ x: 60 + (78 + rnd(-10, 40)) * d, y: 96 - (i / 22) * n * 8, vx: rnd(-150, 190), vy: rnd(-180, 20), g: 620, s: rnd(1, 2.4), life: rnd(0.5, 1) }));
    r.burst("puff", 4, () => ({ x: 60 + (78 + rnd(-30, 30)) * d, y: 100, vx: rnd(-60, 60), vy: -20, s: 0.9, grow: 0.4, life: 0.6 }));
    r.kick({ ear: 12, sy: 3 });
    r.to({ oL: 1.7, oR: 1.7 });
    yield r.w8(900);
    // One is left. That one is for Tab.
    r.to({ gx: 5, gy: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(350);
    r.to({ gx: -5 });
    yield r.w8(350);
    r.to({ gx: 6 * d, gy: 4, oL: 1, oR: 1 });
    p.list = [];
    for (let i = 0; i < 4; i++) {
      r.to({ sy: i % 2 ? 1.05 : 0.9, oL: 0, oR: 0, c: -1 });
      r.burst("crumb", 2, () => ({ x: 60 + rnd(-8, 8), y: 96, vx: rnd(-40, 40), vy: -30, g: 420, s: 0.9, life: 0.5 }));
      yield r.w8(190);
    }
    r.to({ sy: 1, bl: 0.7 });
    yield r.w8(500);
    yield slide(r, p, "k", 0, 220);
    p.gone = true;
    r.to({ bl: 0 });
  },
  // Somebody takes the one at the very bottom.
  *mouse(r, d, p) {
    open(r, { bl: 0, b: 0, gx: 7 * d, gy: -6 });
    yield r.w8(400);
    glad(r, { gx: 0, gy: 0, sy: 1.05 });
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, holds(g, a) { if (carries(g, a)) paintCookie(g, 6, -1, 1); } });
    yield slide(r, m, "x", p.x + 46 * d, 900);
    m.run = false;
    yield r.w8(500);
    r.to({ oL: 1, oR: 1, sy: 1, gx: 6 * d, gy: 3 });
    // No. No no no no.
    yield slide(r, m, "x", p.x + 36 * d, 300);
    startled(r, { gx: 6 * d });
    yield r.w8(300);
    m.loot = true;
    const low = p.list.shift();
    for (const c of p.list) {
      c.up = 7.4;
      c.v = 0;
    }
    slide(r, m, "x", m.x + 26 * d, 90);
    S.pat();
    yield r.fn("tower", 1200, (q) => { p.lean = Math.sin(q * 18) * 16 * (1 - q); }, lin);
    p.lean = 0;
    // It stands. Both of them let out their breath.
    r.fx("puff", { x: 60 + 14 * d, y: 92, vx: 20 * d, vy: -14, s: 0.5, grow: 0.4, life: 0.6 });
    r.fx("puff", off(r, m, 16 * -d, 14, { vx: -14 * d, vy: -10, s: 0.3, grow: 0.3, life: 0.6 }));
    r.to({ oL: 0.6, oR: 0.6, sy: 0.92 });
    yield r.w8(900);
    // Thin, that one, too.
    r.to({ oL: 1, oR: 1, sy: 1, gx: 6 * d, gy: 5 });
    yield r.w8(500);
    glad(r, { b: 5 * d });
    for (let i = 0; i < 3; i++) {
      const c = p.list.pop();
      if (!c) break;
      const t = put(r, p.x, p.y + 11 + p.list.length * 7.4, [18, 8, 18, 8], (g) => paintCookie(g, 0, 0, c.n));
      yield arc(r, t, m.x, r.base + 18 + i * 7.4, 40, 330);
      m.ky = 0.8;
      slide(r, m, "ky", 1, 240, spring2);
      t.move = ((k) => (a) => {
        a.x = m.x;
        a.y = r.base + 18 + k * 7.4;
      })(i);
      S.pat();
      yield r.w8(120);
    }
    m.d = d;
    m.run = true;
    m.goesOff(d, 300);
    yield r.w8(1500);
    r.to({ b: 0, bl: 0.5 });
    yield r.w8(400);
    r.to({ bl: 0 });
    slide(r, p, "k", 0, 220).then(() => { p.gone = true; });
    for (const a of r.actors) if (a !== p && !a.gone) a.leave(r);
    yield r.w8(300);
  },
  // If nobody takes one, it will have to do it itself.
  *itself(r, d, p) {
    r.to({ gx: 0, gy: 0, b: 0, oL: 1.1, oR: 1.1, bl: 0 });
    yield r.w8(1100);
    r.to({ gx: 6 * d, gy: -2 });
    yield r.w8(500);
    bored(r, { gx: 0 });
    yield r.w8(700);
    // Only to see whether they are good.
    let n = 0;
    while (p.list.length) {
      const fast = Math.max(70, 260 - n * 22);
      r.to({ b: 13 * d, sy: 0.94, gx: 5 * d, oL: 1, oR: 1 });
      yield r.w8(fast);
      p.list.pop();
      r.burst("crumb", 3, () => ({ x: 60 + 20 * d, y: 84, vx: rnd(-60, 60), vy: -50, g: 420, s: 1, life: 0.5 }));
      r.to({ b: 2 * d, sy: 1.02, oL: 0, oR: 0, c: -1 });
      S.step(n % 2);
      n++;
      r.m.qv = 74;
      r.tw("qx", 1 + n * 0.035, 200);
      yield r.w8(fast);
    }
    r.to({ sy: 0.9, oL: 0.4, oR: 0.4, b: 0 });
    yield r.w8(700);
    // There is one crumb left on the plate. Who has eaten all of them?
    r.to({ gx: 6 * d, gy: 5, oL: 1, oR: 1 });
    yield r.w8(500);
    startled(r, { gx: 0, gy: 0 });
    yield r.w8(500);
    yield* looksAround(r);
    r.kick({ sy: 4 });
    r.fx("puff", { x: 60, y: 92, vy: -26, s: 0.5, grow: 0.4, life: 0.6 });
    yield r.w8(300);
    // It points at you.
    r.to({ rx: 4, ry: -10, ex: -8, ey: 20, gx: 0, oL: 0.7, oR: 0.7 });
    yield r.w8(900);
    r.to({ rx: 0, ry: 0, ex: 0, ey: 0 });
    glad(r, { bl: 0.6 });
    r.tw("qx", 1, 900);
    yield r.w8(700);
    r.to({ bl: 0, sy: 1 });
    slide(r, p, "k", 0, 220).then(() => { p.gone = true; });
    yield r.w8(250);
  },
};
CLIPS.cookies = function* (r) {
  const d = yield* stage(r, 150),
    p = enter(r, new Plate(r, r.m.x + 78 * d));
  yield slide(r, p, "k", 1, 320, spring2);
  const give = (n, quick) => {
    r.to({ [d > 0 ? "ex" : "ax"]: 16 * d, [d > 0 ? "ey" : "ay"]: 8, b: 8 * d });
    r.later(quick ? 70 : 150, () => r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 2 * d }));
    for (let i = 0; i < n; i++) p.list.push({ off: rnd(-4, 4), up: 60 + i * 20, v: 0, n: p.list.length });
  };
  r.to({ gx: 6 * d, gy: 2 });
  give(1);
  yield r.w8(500);
  for (let i = 0; i < 2; i++) {
    r.fx("steam", { x: 60 + (78 + rnd(-10, 10)) * d, y: 92, vy: -24, sway: 4, s: 0.9, life: 1.2 });
    yield r.w8(200);
  }
  // For you. You are so thin.
  r.to({ gx: 0, gy: -3, oL: 1.2, oR: 1.2, b: 5 * d, ear: 0.8 });
  yield r.w8(900);
  r.to({ gx: 6 * d, gy: 2 });
  give(1);
  yield r.w8(500);
  r.to({ gx: 0, gy: -3, bl: 0.6 });
  yield r.w8(700);
  // One more. One more!
  for (let i = 0; i < 9; i++) {
    r.to({ gx: 6 * d, gy: 2 - i });
    give(1, true);
    yield r.w8(Math.max(130, 330 - i * 26));
  }
  yield* ends(r, "cookies", d, p, give);
  rest(r);
};

// ---- the programmer ----

class Laptop extends Actor {
  constructor(r, x, d) {
    super(x, r.base);
    this.d = d; // which way the screen looks
    this.k = 0;
    this.open = 0;
    this.lines = [];
    this.lit = 0;
    this.col = "#5fe0b0";
    this.run = -1; // progress
    this.shake = 0;
    this.calm = true;
  }
  size() {
    return [130, 10, 130, 140];
  }
  step(dt) {
    if (!this.leaving) return;
    this.open = Math.max(0, this.open - dt * 6);
    this.lit = Math.max(0, this.lit - dt * 5);
    if (!this.open) this.k -= dt * 5;
    if (this.k <= 0) this.gone = true;
  }
  leave() {
    this.leaving = true;
  }
  light(r) {
    return [60 + this.x - r.m.x, 78, this.lit * 0.6, this.col, 130];
  }
  paint(g, r) {
    g.size(this.k * this.d, this.k);
    if (this.shake) g.move(Math.sin(this.age * 70) * this.shake, 0);
    // Seen from the side a little, so that what is on it can be read.
    if (this.lit > 0.02) g.glow("", 6, -26, 78, this.col, 0.5 * this.lit);
    g.path("M-32 -1H26L32 -7H-22Z", "#b7bed8", "#6b7390", 1.8, 1);
    g.path("M-22 -3.4H22", "", "#6b7390", 1.6, 1);
    g.save();
    g.move(-22, -7);
    g.size(1, Math.max(0.04, this.open));
    g.path("M-3 2Q-5 -42 -2 -44H50Q54 -44 54 -40V-2Q54 2 50 2Z", "#8b93b0", "#5c6480", 1.8, 1);
    g.path("M1 -2V-40H50V-2Z", "#1b1e33", "", 0, 1);
    this.lines.slice(-6).forEach((l, i) => {
      let x = 5 + l.in * 5;
      for (const [w, c] of l.w) {
        g.path(`M${f1(x)} ${-35 + i * 6}H${f1(x + w)}`, "", c, 2.4, this.lit);
        x += w + 3.6;
      }
    });
    if (this.run >= 0) {
      g.path("M10 -14H42V-8H10Z", "#2c3152", "#5c6480", 1, 1);
      g.path(`M11 -13H${f1(11 + 30 * clamp(this.run, 0, 1))}V-9H11Z`, this.col, "", 0, 1);
    }
    g.restore();
  }
}
// What a program turns into when nobody reads it once more. Made of squares.
const BEAST = ["..X...X..", "..XXXXX..", ".XX.X.XX.", "XXXXXXXXX", "XX.....XX", "XXXXXXXXX", ".XXXXXXX.", ".X.X.X.X."];
class Beast extends Actor {
  constructor(r, x, d) {
    super(x, r.base);
    this.calm = true;
    this.d = d;
    this.k = 0.1;
    this.rows = BEAST.length; // how many of its rows are still there
    this.mad = 0;
    this.h = 0;
    this.vy = 0;
    this.v = 0;
    this.jaw = 0;
    this.joy = 0;
    this.flick = 0;
    this.col = "#5fe0b0";
  }
  size() {
    const s = 70 * this.k;
    return [s, 12, s, 120 * this.k + this.h + 12];
  }
  step(dt, r) {
    this.x = clamp(this.x + this.v * dt, 24, r.U - 24);
    if (this.h > 0 || this.vy) {
      this.vy -= 1100 * dt;
      this.h += this.vy * dt;
      if (this.h <= 0) {
        this.h = 0;
        this.vy = 0;
        S.pat();
        if (this.v) this.vy = rnd(190, 300);
      }
    } else if (this.v) this.vy = rnd(190, 300);
    this.flick = Math.random() < dt * (3 + this.mad * 6) ? 0.07 : Math.max(0, this.flick - dt);
    if (this.leaving) {
      this.v = 0;
      this.rows -= dt * 14;
      if (this.rows <= 0) this.gone = true;
    }
  }
  leave() {
    this.leaving = true;
  }
  paint(g) {
    const s = 8 * this.k,
      n = BEAST.length,
      c = this.mad > 0.5 ? "#ff5f6f" : this.joy ? "#ff8fc0" : this.col,
      dark = blend(c, "#1b1e33", 0.45);
    g.move(this.flick ? rnd(-6, 6) : 0, -this.h);
    g.glow("", 0, -32 * this.k, 60 * this.k, c, 0.4);
    let d = "",
      e = "";
    BEAST.forEach((row, j) => {
      if (j < n - this.rows) return;
      // Its mouth opens between the fourth row and the sixth.
      const gap = (j < 4 ? -this.jaw * 9 : 0) * this.k,
        y = (j - n) * s + gap,
        off = this.flick && j % 3 === 0 ? s : 0;
      for (let i = 0; i < 9; i++) {
        const x = (i - 4.5) * s + off;
        if (row[i] === "X" || (j === 7 && Math.sin(this.age * 18 + i) > 0.6)) d += `M${f1(x)} ${f1(y)}H${f1(x + s * 0.94)}V${f1(y + s * 0.94)}H${f1(x)}Z`;
        else if (j === 2 || (j === 4 && i > 0 && i < 8)) e += `M${f1(x)} ${f1(y)}H${f1(x + s)}V${f1(y + s)}H${f1(x)}Z`;
      }
    });
    if (this.jaw > 0.05 && this.rows > 4) g.path(`M${f1(-3.4 * s)} ${f1(-4.5 * s - this.jaw * 9 * this.k)}H${f1(3.4 * s)}V${f1(-3 * s)}H${f1(-3.4 * s)}Z`, "#1b1e33", "", 0, 1);
    g.path(e, "#1b1e33", "", 0, 1);
    g.path(d, c, dark, 0.8, 1);
    if (this.rows > 5.5) {
      const y = -6 * s - this.jaw * 9 * this.k;
      for (const q of [-1.5, 1.5]) {
        if (this.joy) g.path(`M${f1((q - 0.7) * s)} ${f1(y + s * 0.8)}L${f1(q * s)} ${f1(y + s * 0.1)}L${f1((q + 0.7) * s)} ${f1(y + s * 0.8)}`, "", WH, 2.4 * this.k, 1);
        else g.path(`M${f1((q - 0.15 + this.d * 0.25) * s)} ${f1(y + s * 0.15)}H${f1((q + 0.45 + this.d * 0.25) * s)}V${f1(y + s * 0.85)}H${f1((q - 0.15 + this.d * 0.25) * s)}Z`, WH, "", 0, 1);
      }
      if (this.jaw > 0.2) {
        let t = "";
        for (let i = -3; i < 3; i++) t += `M${f1(i * s)} ${f1(-4 * s - this.jaw * 9 * this.k)}L${f1((i + 0.5) * s)} ${f1(-3.2 * s - this.jaw * 6 * this.k)}L${f1((i + 1) * s)} ${f1(-4 * s - this.jaw * 9 * this.k)}Z`;
        g.path(t, WH, "", 0, 1);
      }
    }
  }
}
const codeLine = () => ({ in: pick([0, 0, 1, 1, 2]), w: Array.from({ length: pick([1, 2, 3]) }, () => [rnd(4, 10), pick(["#5fe0b0", "#ffd23d", "#ff8fc0", "#7fa3ff", "#e6ebf9"])]) });
function* typing(r, l, ms, fast) {
  for (let t = 0; t < ms; t += fast) {
    const s = r.typed ? -1 : 1;
    r.typed = !r.typed;
    r.kick(s > 0 ? { lx: 46, ly: -40, sy: -0.8 } : { rx: -46, ry: -40, sy: -0.8 });
    if (Math.random() < 0.3) l.lines.push(codeLine());
    if (Math.random() < 0.34) r.fx("glyph", at(r, l, { x: 60 + l.x - r.m.x + rnd(-20, 20), y: 60, vx: rnd(-24, 24), vy: rnd(-70, -36), sway: 4, s: rnd(0.7, 1.1), life: rnd(0.7, 1.2), n: Math.floor(rnd(0, 8)), col: pick(["#5fe0b0", "#ffd23d", "#7fa3ff", "#ff8fc0"]) }));
    S.step(s > 0);
    yield r.w8(fast);
  }
}
// Over it, with a somersault, and on in that direction.
function* vaults(r, b, d) {
  r.to({ sy: 0.72, ga: 0 });
  yield r.w8(90);
  const x0 = r.m.x,
    x1 = clamp(b.x + d * 120, r.lo, r.hi);
  b.v = -d * 60;
  r.to({ sy: 1.15 });
  yield r.fn("path", 520, (p) => {
    r.m.x = mix(x0, x1, p);
    r.m.y = Math.sin(p * Math.PI) * 190;
    r.m.spin = p * 360 * d;
  }, lin);
  r.m.y = r.m.spin = 0;
  r.kick({ sy: -4 });
}
// It runs, and what it has made runs behind it.
function* chased(r, b, legs) {
  r.to({ oL: 1.7, oR: 1.7, ear: 1.3, brow: -0.8 });
  for (let i = 0; i < legs; i++) {
    const s = r.m.x < b.x ? -1 : 1,
      d = roomAt(r, s) > 130 ? s : -s,
      to = d > 0 ? r.hi - rnd(0, 40) : r.lo + rnd(0, 40),
      ms = Math.max(300, (Math.abs(to - r.m.x) / 330) * 1000);
    b.d = d;
    if (d !== s) {
      // The other way, then.
      yield* vaults(r, b, d);
      continue;
    }
    b.v = d * 270;
    r.hurry = true;
    r.dir = d;
    r.rate = 30;
    r.to({ ga: 1, b: 15 * d, gx: -7 * d, sy: 0.94 });
    let last = 0;
    yield r.fn("x", ms, ((x0) => (p) => {
      r.m.x = mix(x0, to, p);
      b.jaw = 0.5 + 0.5 * Math.sin(p * 40);
      if (Clock.now - last > 90) {
        last = Clock.now;
        r.fx("dust", { x: 60 - 24 * d, y: 106, vx: -50 * d, vy: -20, s: rnd(0.6, 1), life: 0.5 });
        if (Math.random() < 0.4) r.fx("drop", { x: 60 - 20 * d, y: 60, vx: -90 * d, vy: -60, g: 400, s: 0.6, life: 0.5 });
      }
    })(r.m.x), glide);
    r.to({ ga: 0, b: -8 * d });
  }
  r.hurry = false;
  r.to({ ga: 0, b: 0 });
}
ENDS.coding = {
  // Lid down.
  *shut(r, l, b) {
    // There it is, and somebody stands in the way.
    const past = Math.sign(l.x - r.m.x) || 1;
    r.to({ oL: 1.6, oR: 1.6, ear: 1.2, brow: -0.7, gx: 8 * past });
    if ((b.x - r.m.x) * past > 0 && Math.abs(b.x - r.m.x) < Math.abs(l.x - r.m.x) + 70) {
      // It has to let it come nearer for that. It would rather not.
      b.v = -past * 270;
      r.to({ sy: 0.8, lx: -6, rx: 6, b: -4 * past });
      for (let i = 0; i < 40 && Math.abs(b.x - r.m.x) > 125; i++) {
        r.kick({ b: i % 2 ? 34 : -34 });
        yield r.w8(55);
      }
      r.to({ lx: 0, rx: 0, b: 0 });
      yield* vaults(r, b, past);
      b.v = past * 210;
    }
    // It runs for its life, and looks back at every other step.
    const to = clamp(l.x - 74 * Math.sign(l.x - r.m.x), r.lo, r.hi),
      way = Math.abs(to - r.m.x);
    if (way > 60) {
      const run = dash(r, to, clamp(way / 1.5, 300, 400)),
        from = r.m.x;
      const t = spawn(run);
      for (let i = 0; !t.done; i++) {
        r.fx("dust", { x: 60 - 24 * r.dir, y: 106, vx: -56 * r.dir, vy: -20, s: rnd(0.6, 1), life: 0.5 });
        if (i % 3 === 1) r.fx("drop", { x: 60 - 20 * r.dir, y: 60, vx: -90 * r.dir, vy: -60, g: 400, s: 0.6, life: 0.5 });
        if (Math.abs(r.m.x - from) > way * 0.3) r.to({ gx: (i % 4 < 2 ? -7 : 6) * r.dir });
        yield r.w8(95);
      }
    } else yield* dash(r, to);
    const s = Math.sign(l.x - r.m.x) || 1;
    // The last bit is a leap.
    r.to({ sy: 0.74, ga: 0, b: 6 * s, gx: 7 * s });
    yield r.w8(90);
    r.jump(270);
    r.tw("x", clamp(l.x - 46 * s, r.lo, r.hi), 330, lin);
    r.to({ sy: 1.1 });
    r.to({ b: 22 * s, oL: 1.4, oR: 1.4 });
    yield r.w8(300);
    r.squeeze = true;
    slide(r, l, "open", 0, 110, inn);
    slide(r, l, "lit", 0, 110);
    yield r.w8(120);
    S.crush();
    r.kick({ sy: -6 });
    b.v = 0;
    b.mad = 0;
    b.jaw = 0.6;
    b.flick = 1;
    r.burst("dust", 4, () => ({ x: 60 + rnd(-20, 70) * s, y: 106, vx: rnd(-60, 60), vy: -24, s: 1, life: 0.5 }));
    for (let i = 0; i < 5; i++) {
      b.flick = 0.08;
      yield r.w8(90);
    }
    falls(r, b);
    r.squeeze = false;
    faceTo(r, b, { oL: 1.3, oR: 1.3, b: 0 });
  },
  // Row by row, with the one key that always helps.
  *erase(r, l, b) {
    const s = Math.sign(b.x - r.m.x) || 1;
    b.v = 0;
    r.to({ brow: 1, oL: 0.8, oR: 0.8, gx: 7 * s, b: -8 * s, ga: 0 });
    r.fx("bang", { x: 60, y: 8, vy: -14, s: 1.1, life: 0.6 });
    yield r.w8(350);
    for (let i = 0; i < BEAST.length; i++) {
      r.kick({ b: 46 * s, sy: -2.5 });
      S.pat();
      r.fx("dash", { x: 60 + 30 * s, y: 70, vx: 420 * s, vy: 0, s: 1.2, life: 0.25 });
      yield r.w8(90);
      b.rows--;
      b.jaw = 0;
      b.flick = 0.06;
      b.d = -s;
      r.burst("bit", 3, () => at(r, b, { y: 110 - b.y - r.oy() - b.k * 60 + i * 8, vx: rnd(20, 160) * s, vy: rnd(-120, 10), g: 420, vr: 300, col: "#ff5f6f", s: rnd(1, 1.8), life: 0.6 }));
      yield r.w8(130);
    }
    b.gone = true;
    r.to({ brow: 0, b: 0 });
  },
  // It only wanted to be held.
  *friend(r, l, b) {
    const s = Math.sign(b.x - r.m.x) || 1;
    r.to({ sy: 0.62, b: -8 * s, ear: -0.6, oL: 1.7, oR: 1.7 });
    r.squeeze = true;
    b.v = -s * 160;
    yield* until(r, () => (b.x - r.m.x) * s < 62, 4000);
    b.v = 0;
    b.jaw = 0;
    b.mad = 0;
    yield r.w8(700);
    b.joy = 1;
    r.squeeze = false;
    r.to({ oL: 0.7, oR: 1.2, gx: 6 * s });
    for (let i = 0; i < 3; i++) {
      yield slide(r, b, "x", r.m.x + 40 * s, 160);
      r.kick({ b: -22 * s });
      r.fx("heart", at(r, b, { y: 40, vy: -34, sway: 5, s: 0.8, life: 1.1 }));
      yield slide(r, b, "x", r.m.x + 56 * s, 200);
    }
    r.to({ sy: 1, b: 7 * s, oL: 0, oR: 0, c: -1, bl: 0.7, ear: 0.7 });
    for (let i = 0; i < 4; i++) {
      b.vy = 130;
      r.kick({ sy: 2 });
      r.fx("heart", { x: rnd(30, 90), y: 40, vy: -32, sway: 5, s: 0.9, life: 1.1 });
      yield r.w8(330);
    }
    // Bedtime. Back into the box.
    r.to({ bl: 0, oL: 1, oR: 1, c: 0.5, gx: clamp((l.x - r.m.x) / 14, -8, 8) });
    b.d = Math.sign(l.x - b.x) || 1;
    b.v = b.d * 190;
    yield* until(r, () => Math.abs(l.x - b.x) < 12, 6000);
    b.v = 0;
    slide(r, b, "k", 0.1, 260, inn);
    yield r.w8(270);
    b.gone = true;
    r.fx("twinkle", at(r, l, { y: 70, vy: 0, s: 1.2, life: 0.6 }));
    r.to({ ex: 10, ey: -8, ear: 1 });
    yield r.w8(500);
    r.to({ ex: 0, ey: 0 });
  },
};
// All squares at once.
function falls(r, b) {
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 9; i += 2)
      if (BEAST[j][i] === "X") r.fx("bit", at(r, b, { x: 60 + b.x - r.m.x + (i - 4) * 8 * b.k, y: 110 - b.y - r.oy() - (8 - j) * 8 * b.k - b.h, vx: rnd(-70, 70), vy: rnd(-90, 20), g: 720, vr: rnd(-300, 300), col: pick(["#ff5f6f", "#5fe0b0"]), s: 1.9, life: rnd(0.5, 0.9) }));
  b.gone = true;
}
CLIPS.coding = function* (r) {
  const d = yield* stage(r, 260),
    l = enter(r, new Laptop(r, r.m.x + 62 * d, -d));
  yield slide(r, l, "k", 1, 260, spring2);
  yield r.w8(150);
  r.to({ b: 9 * d, gx: 5 * d, gy: 3 });
  slide(r, l, "open", 1, 380, spring2);
  yield r.w8(250);
  slide(r, l, "lit", 1, 200);
  r.screen = true;
  r.to({ sy: 0.92, b: 6 * d, gx: 6 * d, gy: 3, oL: 0.9, oR: 0.9 });
  yield r.w8(300);
  yield* typing(r, l, 1500, 110);
  // Hm.
  r.to({ gy: -6, gx: 2 * d, b: 0, oL: 0.8, oR: 1.1 });
  yield r.w8(800);
  yield* lightUp(r, { room: 0 });
  r.to({ gx: 6 * d, gy: 3, b: 11 * d, oL: 1.3, oR: 1.3, sy: 0.86 });
  yield r.w8(300);
  yield* lightOff(r);
  yield* typing(r, l, 2300, 52);
  // Enter.
  r.to({ [d > 0 ? "ey" : "ay"]: -26, sy: 1.12, b: -5 * d });
  yield r.w8(330);
  r.to({ ey: 0, ay: 0, sy: 0.9, b: 12 * d }, 1.6);
  S.crush();
  l.lines = [];
  l.run = 0;
  yield r.w8(300);
  r.to({ sy: 1, b: 4 * d });
  yield slide(r, l, "run", 0.72, 900, out);
  r.to({ oL: 1.2, oR: 1.2, b: 10 * d });
  yield r.w8(700);
  yield slide(r, l, "run", 0.99, 1400, lin);
  yield r.w8(700);
  l.run = 1;
  for (let i = 0; i < 8; i++) l.lines.push(codeLine());
  r.to({ oL: 0, oR: 0, c: -1 });
  r.jump(200);
  yield r.w8(600);
  // Is that all of it?
  l.run = -1;
  l.shake = 1.4;
  r.to({ oL: 1.4, oR: 1.4, c: 0.5, gx: 7 * d });
  r.kick({ ear: 8 });
  yield r.w8(700);
  l.shake = 3;
  l.col = "#ff8fc0";
  yield r.w8(500);
  l.shake = 0;
  const b = enter(r, new Beast(r, l.x, -d));
  b.h = 22;
  b.vy = 330;
  r.burst("twinkle", 6, () => at(r, b, { y: 70, vx: rnd(-90, 90), vy: rnd(-120, -20), g: 200, s: 1, life: 0.6 }));
  slide(r, b, "k", 0.5, 300, spring2);
  yield slide(r, b, "x", clamp(l.x + 70 * d, 40, r.U - 40), 480, glide);
  // It is alive! And so small.
  r.to({ oL: 1.6, oR: 1.6, bl: 0.6, b: 8 * d });
  b.d = -d;
  for (let i = 0; i < 3; i++) {
    b.vy = 150;
    r.fx("heart", { x: rnd(40, 80), y: 36, vy: -32, sway: 5, s: 0.8, life: 1 });
    yield r.w8(380);
  }
  // It grows.
  r.to({ bl: 0 });
  for (const k of [0.8, 1.1, 1.5]) {
    yield slide(r, b, "k", k, 260, spring2);
    b.flick = 0.1;
    r.to({ gy: -6 * (k - 0.6), oL: 1.2 + k * 0.4, oR: 1.2 + k * 0.4, b: -5 * d * k });
    S.crush();
    yield r.w8(330);
  }
  b.mad = 1;
  l.col = "#ff5f6f";
  yield slide(r, b, "jaw", 1.4, 180, spring2);
  r.fx("laugh", at(r, b, { y: -10, vy: -30, s: 1.2, life: 0.7 }));
  r.kick({ sy: 5, ear: 16 });
  r.to({ sy: 0.8, oL: 1.8, oR: 1.8, b: -14 * d });
  yield r.w8(560);
  // Run.
  r.screen = false;
  yield* chased(r, b, pick([3, 4]));
  yield* ends(r, "coding", l, b);
  yield r.w8(500);
  // Nobody has seen that.
  r.to({ gx: 7, brow: 0, sy: 1, oL: 0.8, oR: 0.8, ear: 0.2, gy: 0, b: 0 });
  yield r.w8(420);
  r.to({ gx: -7 });
  yield r.w8(420);
  l.leave();
  r.to({ gx: 0, oL: 0.5, oR: 0.5, c: 0.6 });
  r.fx("steam", { x: 34, y: 88, vx: -20, vy: -14, s: 0.9, life: 1 });
  yield r.w8(700);
  rest(r);
};
