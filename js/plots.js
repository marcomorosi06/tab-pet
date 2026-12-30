// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More that it has going on, see company.js: a kite, a letter and a puzzle, and what one story leaves behind for the next one.

// ---- small tools ----

// A pencil that it holds in its corner. Its point is this far from the corner.
const POINT = [20, 18];
PROP.stylus = {
  at: "ear",
  o: [6, 5],
  p(g) {
    g.move(...POINT);
    g.turn(-48, 0, 0);
    pencil(g);
  },
};
// Its corner goes where the point of the pencil, or whatever off is, has to be. x: on the screen. y: over the panel.
function reaches(r, x, y, off = POINT, soft = 1.3) {
  const u = x - r.m.x - r.inward + 60 - off[0] - 95 - 4,
    // Paper does not stretch for ever. For the rest of the way it leans over.
    far = clamp(u - 13, 0, 11);
  r.to({ ear: 1, t: 0, ex: clamp(u - far, -30, 15), ey: clamp(110 - y + r.fl - off[1] - 26, -22, 42), b: 4 + far, sy: 1 }, soft);
}
// ---- the vase ----

const FADED = ["#dcb9a6", "#cda18f"];
// Where it stands: on the other side of its place, where nothing else is. 0: nowhere.
function vaseAt(r) {
  const x = homeOf(r) - 62;
  if (x >= 26) return x;
  return plotAt(r) + 104 <= r.U - 28 ? plotAt(r) + 104 : 0;
}
function drawBloom(g, n, age, k = 1) {
  for (let i = 0; i < 6; i++) {
    // They fall in no particular order.
    if ((i * 5) % 6 >= n) continue;
    g.save();
    g.turn(i * 60, 0, 0);
    g.size(k, k * (1 - 0.18 * age));
    g.path("M0 0L-6 -9L0 -16L6 -9Z", tone(PETAL[i % 2], FADED[i % 2], age), tone("#e8699a", "#b07f70", age), 1, 1);
    g.restore();
  }
  g.oval(0, 0, 4.4 * k, 4.4 * k, tone("#ffd84d", "#c79a52", age), tone("#f0b91f", "#a87c3c", age), 1, 1);
}
function drawVase(g, a) {
  if (a.flower > 0.02) {
    const s = a.sway * 0.7,
      d = a.droop,
      X = s + 13 * d,
      Y = -52 + 15 * d;
    g.path(`M0 -14Q${f1(s * 0.3 - 2)} ${f1(-36 - 4 * d)} ${f1(X)} ${f1(Y)}`, "", tone("#5fb56e", "#9aa06a", d), 3, a.flower);
    g.save();
    g.move(s * 0.35 - 1, -31);
    g.turn(-8 + 34 * d + s, 0, 0);
    g.path("M0 0Q-4 -9 -15 -8Q-12 1 0 0Z", tone("#8fdc98", "#b9b884", d), tone("#58ad68", "#8f9460", d), 1, a.flower);
    g.restore();
    g.save();
    g.move(X, Y);
    g.turn(s * 1.6 + 62 * d, 0, 0);
    drawBloom(g, a.petals, d, a.flower);
    g.restore();
  }
  for (const p of a.lost) {
    g.save();
    g.move(p.x, -p.y);
    g.turn(p.a, 0, 0);
    g.size(1, p.lies ? 0.5 : 0.55 + 0.45 * Math.abs(Math.cos(p.t * 2.6)));
    g.path("M-7 0L0 -4.4L7 0L0 4.4Z", FADED[p.i % 2], "#b07f70", 0.9, p.k);
    g.restore();
  }
  // Folded from one sheet, of course.
  g.path("M-5 -23H5L4 -18L10 -9L6.5 0H-6.5L-10 -9L-4 -18Z", WH, BLUE, 1.5, 1);
  g.path("M4 -18L10 -9L6.5 0H1L4.4 -9L1 -18Z", SH, "", 0, 1);
  g.path("M-9 -11L0 -7.6L9 -11", "", "#ff8fa8", 1.8, 0.95);
  g.path("M-5 -23H5", "", BLUE, 1.8, 1);
}
class Vase extends Keepsake {
  body() {
    return [11, this.flower > 0.5 ? 64 : 24];
  }
  // It stands on a small foot.
  struck(d, v) {
    return super.struck(d, v > 150 ? Math.max(v, 240) : v);
  }
  lands(v) {
    if (v > 520) this.roll = (Math.sign(this.su) || pick([-1, 1])) * 620;
  }
  spilt() {
    this.r.burst("drop", 8, () => off(this.r, this, 24 * this.fell + rnd(-4, 4), 10, { vx: rnd(20, 130) * this.fell, vy: rnd(-90, -10), g: 620, s: rnd(0.45, 0.7), life: 0.8 }));
    // A petal or two do not survive that.
    if (this.flower > 0.5 && this.petals > 3) {
      this.petals--;
      this.r.burst("bit", 2, () => off(this.r, this, 50 * this.fell, 14, { vx: rnd(-20, 70) * this.fell, vy: rnd(-90, -40), g: 220, vr: rnd(-200, 200), col: pick(PETAL), s: 1, life: 0.9 }));
    }
    for (const p of this.lost) p.goes = true;
    mishap(this);
  }
  poked(d) {
    this.nudge(26 * d);
    if (this.petals < 6 && this.petals > 3) this.sheds();
  }
  constructor(r, x) {
    super(r, x, [30, 8, 30, 76], drawVase, { flower: 0, petals: 6, droop: 0, lost: [] });
    this.speed.droop = 0.8;
  }
  sheds() {
    if (this.petals < 1) return;
    this.petals--;
    this.lost.push({ x: 13 * this.droop + rnd(-5, 5), y: 46 - 14 * this.droop, t: rnd(0, 2), a: rnd(-30, 30), i: this.petals, k: 1, s: rnd(0, 6) });
    this.wants({ droop: clamp((6 - this.petals) / 6, 0, 0.9) });
    this.nudge(rnd(-6, 6));
  }
  lives(dt) {
    let busy = false;
    for (const p of this.lost) {
      if (p.lies && !p.goes) continue;
      busy = true;
      if (p.goes) {
        p.k = Math.max(0, p.k - dt * 2.5);
        continue;
      }
      // Down like a leaf: from side to side, slower at the ends.
      p.t += dt;
      p.y -= (15 + 11 * Math.abs(Math.cos(p.t * 2.6))) * dt;
      p.x += Math.cos(p.t * 2.6 + p.s) * 20 * dt;
      p.a = Math.cos(p.t * 2.6 + p.s) * 26;
      if (p.y <= 1.6 + (p.i % 3)) {
        p.y = 1.6 + (p.i % 3);
        p.a = 0;
        p.lies = true;
      }
    }
    this.lost = this.lost.filter((p) => p.k > 0);
    return busy;
  }
}
// The flower gets water, and a place where it can see it.
function* shelves(r) {
  const x = vaseAt(r);
  yield* walks(r, clamp(x - 48, 46, r.U - 46), { v: 70 });
  r.to({ gx: 4, gy: 3 });
  yield r.w8(200);
  yield* rummages(r, 2);
  const a = new Vase(r, r.m.x);
  shelf.thing = a;
  a.wants({ x });
  enter(r, a);
  yield r.w8(420);
  yield* turnsBack(r);
  r.to({ gx: 7, gy: 3, ear: 1, b: 5, oL: 0.85, oR: 0.85 }, 0.6);
  yield r.w8(260);
  // In it goes, from above.
  r.tw("mx", x - r.m.x - 36, 420);
  yield r.tw("my", -34, 420);
  yield r.tw("my", -13, 300, inn);
  a.flower = 1;
  a.goal.flower = 1;
  r.v.pr = r.g.pr = 0;
  r.setProp("");
  a.nudge(16);
  S.pat();
  r.kick({ ear: 4 });
  shelf.until = Clock.now + rnd(35, 60) * 60000 * brisk;
  yield r.w8(450);
  // A bit to the left. There.
  r.to({ ex: 8, ey: 34, b: 9 }, 0.6);
  yield r.w8(380);
  a.nudge(-9);
  r.to({ ex: 0, ey: 0, b: -4, oL: 0.75, oR: 1.1 }, 0.6);
  yield r.w8(750);
  glad(r, { b: 2, bl: 0.5 });
  yield r.w8(900);
}
// It has been beautiful.
PROP.dry = {
  at: "ear",
  o: [3, 4],
  p(g) {
    g.move(3, 6);
    g.turn(24, 0, 0);
    g.path("M0 16Q-3 4 0 -8", "", "#9aa06a", 2.6, 1);
    g.move(0, -10);
    g.size(0.82, 0.82);
    drawBloom(g, 3, 1);
  },
};
CLIPS.farewell = function* (r) {
  const a = vaseOf(r);
  if (!a || (a.on && !(yield* bringsDown(r, a)))) return;
  const s = a.x - 54 >= 46 ? 1 : -1;
  yield* walks(r, clamp(a.x - 54 * s, 46, r.U - 46), { v: 60 });
  r.to({ gx: 7 * s, gy: 2, b: 7 * s, ear: 0.4 }, 0.5);
  yield r.w8(900);
  if (a.flower < 0.5) {
    // Empty. It does not know either.
    r.to({ gy: -2, b: 14 * s, oL: 1.2, oR: 1.2 }, 0.5);
    yield r.w8(900);
  } else {
    // One touch, and another one falls.
    r.to({ ex: 4 * s, ey: 16, b: 11 * s }, 0.5);
    yield r.w8(520);
    a.nudge(20 * s);
    if (a.petals > 2) a.sheds();
    r.to({ ex: 0, ey: 0, oL: 0.8, oR: 0.8, brow: -0.7, ear: -0.4 }, 0.4);
    yield r.w8(1700);
    r.to({ sy: 1.05, brow: -0.3, oL: 0, oR: 0, c: 0.4 }, 0.35);
    yield r.w8(750);
    r.to({ sy: 0.97, oL: 0.9, oR: 0.9, b: 9 * s, gx: 6 * s }, 0.4);
    yield r.w8(350);
    // It is not thrown away.
    r.setProp("dry");
    a.wants({ flower: 0 });
    a.flower = 0;
    r.to({ b: 0, gx: 5, gy: -4, ear: 1, brow: 0 }, 0.5);
    yield r.w8(1300);
    glad(r, { c: -0.5, gy: 0 });
    yield r.w8(800);
    r.to({ oL: 1, oR: 1 });
  }
  for (const p of a.lost) p.goes = true;
  yield* rummages(r, 1);
  a.wants({ x: r.m.x, k: 0.6 });
  yield r.w8(800);
  const had = r.prop === "dry";
  a.gone = true;
  shelf.thing = null;
  r.to({ pr: 0 });
  yield r.w8(260);
  if (had) r.setProp("book");
  yield* turnsBack(r);
  if (had) {
    // Between two pages, and then it leans on it with all that it weighs.
    r.to({ gy: 6, oL: 0.8, oR: 0.8, ear: 0.7 });
    yield r.w8(700);
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 0.8, oL: 0, oR: 0, c: 0.3 }, 0.8);
      yield r.w8(330);
      S.pat();
      r.to({ sy: 1.03 }, 0.7);
      yield r.w8(280);
    }
    shelf.pressed = true;
    glad(r, { bl: 0.5, sy: 0.97 });
    yield r.w8(1100);
    r.to({ pr: 0, oL: 1, oR: 1 });
    yield r.w8(320);
  }
};
// How time goes by for it.
function fades(r) {
  const a = vaseOf(r);
  if (!a || a.flower < 0.5 || Clock.now < shelf.until || a.petals < 3) return;
  if (Math.random() < 0.22) a.sheds();
}

// ---- comfort ----

// All of it has fallen down. There is one thing that helps then.
CLIPS.comfort = function* (r) {
  r.to({ oL: 0.7, oR: 0.7, brow: -0.8, ear: -0.7, sy: 0.94, gy: 4 }, 0.4);
  yield r.w8(900);
  r.to({ sy: 1.04, oL: 0, oR: 0, c: 0.4 }, 0.35);
  yield r.w8(700);
  // Sits down, with a book.
  r.to({ sy: 0.92, lx: -7, rx: 7, oL: 0.8, oR: 0.8, brow: -0.6, ear: -0.4 }, 0.5);
  yield r.w8(450);
  r.setProp("book");
  yield r.w8(600);
  const face = [
    { brow: -0.5, ear: -0.35, sy: 0.92 },
    { brow: -0.25, ear: 0, sy: 0.93 },
    { brow: 0, ear: 0.3, sy: 0.94 },
    { brow: 0, ear: 0.6, sy: 0.96, c: -0.6 },
  ];
  for (const f of face) yield* readsOn(r, 2, { face: Object.assign({ lx: -7, rx: 7 }, f) });
  // Ha. That one was good.
  glad(r, { gx: 0, b: 0, ear: 0.8 });
  for (let i = 0; i < 5; i++) {
    r.to({ sy: i % 2 ? 1 : 0.92 }, 0.9);
    yield r.w8(140);
  }
  yield r.w8(500);
  r.to({ oL: 1, oR: 1, gy: 0, sy: 0.95 });
  yield r.w8(700);
  r.to({ pr: 0, lx: 0, rx: 0, sy: 1.03, ear: 0.8 }, 0.6);
  yield r.w8(450);
  yield* nods(r, 1);
};

// ---- the letter ----

const PW = 46, // the sheet
  PH = 56;
// Every line of it: how high, from where to where. Then two pictures, and who has written it.
const LINES = [
  [51, -18, -1],
  [44.5, -18, 17],
  [39, -18, 16],
  [33.5, -18, 5],
];
const SCRIPT = LINES.length;
// p: how much of the line is written, from 0 to 1.
function scribble(g, [y, a, b], p, seed) {
  let d = "",
    pen = false;
  const end = mix(a, b, p);
  for (let x = a; x <= end; x += 1.3) {
    // Words, and between them nothing.
    if (Math.sin(x * 0.62 + seed * 2.1) < -0.82) {
      pen = false;
      continue;
    }
    d += (pen ? "L" : "M") + pt(x, -y + Math.sin(x * 2.4 + seed) * 1.35 + Math.sin(x * 1.1 + seed * 3) * 0.5);
    pen = true;
  }
  if (d) g.path(d, "", "#5c6690", 1.25, 1);
}
// Where the pencil is when so much of it is written. Seen from the middle of its lower edge.
function penAt(w) {
  const i = Math.floor(w),
    p = w - i;
  if (i < SCRIPT) {
    const [y, a, b] = LINES[i];
    return [mix(a, b, p), y + Math.sin(p * 40) * 0.8];
  }
  if (i < SCRIPT + 2) {
    // To and fro, from above to below.
    const x = i === SCRIPT ? -10 : 10;
    return [x + 8 * Math.sin(p * 26), mix(27, 13, p)];
  }
  return [mix(-14, 14, p), 5.5 + 2 * Math.sin(p * 12)];
}
function drawLetter(g, a) {
  const f1st = ease(clamp(a.fold / 0.5, 0, 1)),
    f2nd = ease(clamp((a.fold - 0.5) / 0.5, 0, 1));
  if (a.board > 0.03) {
    // A board that stands by itself, with a clip.
    g.save();
    g.move(a.bx, 0);
    g.size(a.board, a.board);
    g.path("M6 -50L20 0", "", WOOD2, 3.4, 1);
    g.path("M-27 -66Q-27 -69 -24 -69H24Q27 -69 27 -66V-3Q27 0 24 0H-24Q-27 0 -27 -3Z", "#d6a873", WOOD2, 1.5, 1);
    g.path("M-23 -65V-6", "", "#e6c49a", 1.6, 0.8);
    g.restore();
  }
  g.save();
  // On the board it is a little higher than on the ground.
  g.move(0, -a.up - 4 * a.board + PH * 0.5 * f1st);
  g.turn(a.lean, 0, -PH / 2);
  if (a.wings > 0.02) {
    const q = Math.sin(a.age * 15) * 0.5 + 0.5;
    for (const s of [-1, 1]) {
      g.save();
      g.move(s * (PW / 2 - 3), -PH + 14);
      g.size(s * a.wings, a.wings * mix(-0.55, 1, q));
      g.path("M0 4Q6 -16 25 -17Q23 -9 26 -4Q19 -3 18 3Q10 2 0 8Z", WH, BLUE, 1.5, 1);
      g.path("M4 3Q10 -8 20 -10", "", FO, 1.3, 1);
      g.restore();
    }
  }
  const half = -PH / 2,
    hw = PW / 2;
  // The upper half, and as long as it is open the lower one.
  if (f1st <= 0) g.path(`M${-hw} ${-PH}H${hw}V0H${-hw}Z`, "#fffdf4", BLUE, 1.4, 1);
  else g.path(`M${-hw} ${-PH}H${hw}V${half}H${-hw}Z`, "#fffdf4", BLUE, 1.4, 1);
  if (f1st > 0 && f1st < 0.5) g.path(`M${-hw} ${half}V${f1(half - half * Math.cos(f1st * Math.PI))}H${hw}V${half}`, "#fffdf4", BLUE, 1.4, 1);
  if (f2nd < 1) {
    g.save();
    if (f1st > 0) g.clip(`M${-hw} ${-PH}H${hw}V${half}H${-hw}Z`);
    a.writes(g);
    g.restore();
  }
  if (f1st > 0 && f1st < 0.5) {
    g.save();
    g.move(0, half);
    g.size(1, Math.cos(f1st * Math.PI) + 0.001);
    g.move(0, -half);
    g.clip(`M${-hw} ${half}H${hw}V0H${-hw}Z`);
    a.writes(g);
    g.restore();
  }
  if (f1st >= 0.5) {
    // The back of the lower half comes up over the rest.
    const h = half * -Math.cos(f1st * Math.PI);
    g.path(`M${-hw} ${half}V${f1(half + h)}H${hw}V${half}Z`, SH, BLUE, 1.4, 1);
  }
  if (f2nd > 0.01) {
    g.path(`M${-hw} ${half}L-3 ${f1(half - 13)}M${hw} ${half}L3 ${f1(half - 13)}`, "", BLUE, 1.2, f2nd);
    g.path(`M${-hw} ${-PH}L0 ${f1(-PH + 17 * f2nd)}L${hw} ${-PH}Z`, WH, BLUE, 1.4, 1);
  }
  if (a.seal > 0.02) {
    g.save();
    g.move(0, -PH + 15.5);
    g.size(a.seal, a.seal);
    g.path("M-5.6 0Q-5.2 -5.6 0.4 -5.4Q5.8 -5 5.4 0.4Q5 5.8 -0.4 5.4Q-6 5 -5.6 0Z", "#e5405e", "#b02c48", 1.1, 1);
    g.path("M0 3C-4.6 0 -2.6 -3.6 0 -1.4C2.6 -3.6 4.6 0 0 3Z", "#ff9db2", "", 0, 1);
    g.restore();
  }
  g.restore();
}
class Letter extends Keepsake {
  body() {
    return this.board > 0.5 ? [27, 69] : [23, this.fold > 0.4 ? 28 : 56];
  }
  spilt() {
    S.fold();
    mishap(this);
  }
  lands(v) {
    if (v > 600) this.roll = (Math.sign(this.su) || pick([-1, 1])) * 620;
  }
  constructor(r, x) {
    super(r, x, [48, 10, 48, 92], drawLetter, { w: 0, board: 1, bx: 0, up: 0, lean: 0, fold: 0, seal: 0, wings: 0, blot: 0, bug: 0, slip: 0, star: 0, aside: 6 });
    this.speed = { k: 7, x: 5, fold: 3.4, seal: 9, board: 5, bx: 5, up: 4, wings: 5, bug: 4, star: 5, blot: 5 };
    // What it writes about: what the day was like.
    this.about = today.filter((q) => q !== "letter").slice(-2);
    for (const q of ["fish", "pat"]) if (this.about.length < 2) this.about.push(q);
  }
  // All that is on it.
  writes(g) {
    LINES.forEach((q, i) => this.w > i && scribble(g, q, clamp(this.w - i, 0, 1), i + 1));
    this.about.forEach((what, i) => {
      const p = clamp(this.w - SCRIPT - i, 0, 1);
      if (p < 0.02) return;
      g.save();
      g.move(i ? 10 : -10, -19.5);
      if (p < 1) g.clip(`M-12 -11H12V${f1(mix(-10, 11, p))}H-12Z`);
      g.size(0.56, 0.56);
      DREAMS[what](g, 0.35);
      g.restore();
    });
    const p = clamp(this.w - SCRIPT - 2, 0, 1);
    if (p > 0.02) {
      scribble(g, [5.5, -16, 2], clamp(p * 1.6, 0, 1), 7);
      if (p > 0.6) {
        // So that one knows whom it is from.
        const k = clamp((p - 0.6) / 0.4, 0, 1);
        g.save();
        g.move(12, -5.5);
        g.size(k, k);
        g.path("M-5 -5H2.4L5.4 -8L5 4.6H-5Z", WH, BLUE, 1, 1);
        g.path("M-2 -1.4V0.6M2 -1.4V0.6", "", INK, 1.5, 1);
        g.restore();
      }
    }
    if (this.slip > 0.02) g.path(`M6 -33.5Q${f1(mix(6, 15, this.slip))} ${f1(mix(-33.5, -29, this.slip))} ${f1(mix(6, 11, this.slip))} ${f1(mix(-33.5, -21, this.slip))}`, "", "#5c6690", 1.3, 1);
    if (this.star > 0.02) {
      g.save();
      g.move(12, -50);
      g.size(this.star, this.star);
      g.path("M0 -4.6L1.3 -1.4L4.6 -1.2L2 0.9L2.9 4.1L0 2.3L-2.9 4.1L-2 0.9L-4.6 -1.2L-1.3 -1.4Z", "#ffd84d", "#c99a12", 0.8, 1);
      g.restore();
    }
    if (this.blot > 0.02) {
      const k = this.blot;
      g.save();
      g.move(12, -33);
      g.size(k, k);
      if (this.bug > 0.02) {
        g.path("M-3 2.6L-6.4 5M-3.6 0L-7.4 0.6M3 2.6L6.4 5M3.6 0L7.4 0.6M-1.4 -3.6L-3 -7M1.4 -3.6L3 -7", "", "#3f4766", 1, this.bug);
      }
      g.path("M-4.6 0.4Q-5 -4 -0.6 -4.4Q4.4 -4.6 4.8 0Q4.6 4.6 0 4.4Q-4.4 4.4 -4.6 0.4Z", "#4d5680", "", 0, 1);
      if (this.bug > 0.02)
        for (const s of [-1, 1]) {
          g.oval(1.7 * s, -0.8, 1.5 * this.bug, 1.8 * this.bug, WH, "", 0, 1);
          g.oval(1.7 * s + 0.4, -0.5, 0.7 * this.bug, 0.9 * this.bug, INK, "", 0, 1);
        }
      g.restore();
    }
  }
  // Off it goes, by itself.
  flies() {
    this.free = 0.001;
    this.vy = 0;
    this.goal.lean = 0;
    this.busy = 1;
    this.r.run();
  }
  lives(dt, r) {
    if (this.wings > 0.02) this.busy = 0.2;
    if (!this.free) return false;
    this.free += dt;
    const q = Math.min(1, this.free / 1.6),
      d = this.x > r.U / 2 ? -1 : 1;
    // Every beat of the wings lifts it a little.
    this.alt += q * (92 + 42 * Math.sin(this.age * 15 - 0.6)) * dt;
    this.x += d * q * (30 + 26 * Math.sin(this.free * 1.7)) * dt;
    this.goal.x = this.x;
    this.lean = d * (7 + 6 * Math.sin(this.free * 1.7)) * q;
    this.goal.lean = this.lean;
    if (this.alt > r.Hh - r.base + 30) this.gone = true;
    return true;
  }
}
// Writes on until so much of it is there. fast: how much of a hurry it is in.
function* pens(r, a, to, fast = 1) {
  while (a.w < to - 0.001) {
    const from = a.w,
      end = Math.min(to, Math.floor(from + 0.001) + 1),
      [x, y] = penAt(from);
    // Over to where the next line begins.
    reaches(r, a.x + x, a.y + 4 + y);
    r.to({ gx: 7, gy: 3, oL: 0.85, oR: 0.85 });
    yield r.w8(330);
    yield r.fn("pen", (from >= SCRIPT ? 2300 : 1900) * (end - from) * fast, (p) => {
      a.w = mix(from, end, p);
      a.busy = 0.2;
      const [u, v] = penAt(Math.min(a.w, end - 0.001));
      reaches(r, a.x + u, a.y + 4 + v, POINT, 1.6);
    }, lin);
    if (Math.random() < 0.4) r.blink();
    yield r.w8(160);
  }
}
// What comes next? With the end of the pencil on its chin.
function* ponders(r, ms = 1500) {
  r.to({ ex: -14, ey: 22, b: -3, t: -2, gx: -5, gy: -6, oL: 1.05, oR: 0.85, ear: 0.85 }, 0.6);
  yield r.w8(ms * 0.6);
  r.blink();
  r.to({ gx: 4 });
  yield r.w8(ms * 0.4);
}
const LETTER = {
  begin: (r, x) => new Letter(r, x + 6),
  waits: [2, 6],
  steps: [
    // To whom?
    function* (r, a) {
      yield* turnsBack(r);
      r.setProp("stylus");
      r.to({ gx: 7, gy: 2, ear: 1 });
      yield r.w8(600);
      yield* ponders(r, 2000);
      r.to({ oL: 1.35, oR: 1.35, sy: 1.05, b: 0 });
      r.kick({ ear: 6 });
      yield r.w8(400);
      yield* pens(r, a, 1);
      // Reads that. Yes. That is how one begins.
      r.to({ ex: -4, ey: 4, b: -3, gx: 6, gy: 0, oL: 0.8, oR: 0.8 }, 0.5);
      yield r.w8(900);
      yield* pens(r, a, 2);
      yield* ponders(r, 1500);
      r.to({ ex: 0, ey: 0, pr: 0, b: 0, t: 0, gx: 5, gy: 2, oL: 0.9, oR: 0.9 }, 0.6);
      yield r.w8(500);
      yield* nods(r, 1);
    },
    // And now all that has happened.
    function* (r, a) {
      r.setProp("stylus");
      r.to({ gx: 6, gy: -1, ear: 1 });
      yield r.w8(700);
      yield* pens(r, a, 3);
      yield* ponders(r, 1300);
      if (isLazy()) {
        yield* pens(r, a, 3.9, 1.5);
        // The line gets longer, and so do the eyes.
        for (const o of [0.6, 0.35, 0.5, 0.2, 0]) {
          r.to({ oL: o, oR: o, sy: 0.97 - (1 - o) * 0.06, b: 4 + (1 - o) * 7 }, 0.3);
          yield r.w8(420);
        }
        a.wants({ slip: 1 });
        a.speed.slip = 1.1;
        reaches(r, a.x + 11, a.y + 25, POINT, 0.3);
        r.to({ sy: 0.88, b: 14, c: 1 }, 0.3);
        yield r.w8(900);
        for (const s of [0.7, 0.9, 1.1]) {
          zzz(r, s);
          yield r.w8(750);
        }
        startled(r, { ex: 0, ey: 0, sy: 1.1, b: -6 });
        yield r.w8(700);
        r.to({ gx: 7, gy: 3, sy: 1, b: 7, oL: 1.1, oR: 0.8 }, 0.5);
        yield r.w8(1000);
        // One could take that for a flourish.
        r.to({ sy: 1.05, b: 0 }, 0.5);
        yield r.w8(300);
        r.to({ sy: 0.97 }, 0.5);
        yield r.w8(400);
        a.w = Math.max(a.w, SCRIPT);
      } else if (isClumsy()) {
        yield* pens(r, a, 3.6);
        // Pressed too hard.
        reaches(r, a.x + 12, a.y + 37);
        yield r.w8(260);
        r.kick({ b: 30 });
        a.wants({ blot: 1 });
        S.pat();
        r.burst("bit", 4, () => ({ x: a.x - r.m.x + 72, y: 72, vx: rnd(-60, 60), vy: rnd(-90, -30), g: 420, col: "#4d5680", s: 0.7, life: 0.5 }));
        startled(r, { ex: -4, ey: 4, b: -7, gx: 7, gy: 3 });
        yield r.w8(1000);
        r.to({ brow: -1, oL: 0.8, oR: 0.8, ear: 0.3, sy: 0.93 }, 0.4);
        yield r.w8(1200);
        // Or is that somebody?
        r.to({ brow: 0, oL: 0.8, oR: 1.25, ear: 0.9, sy: 1, b: 7 }, 0.6);
        yield r.w8(750);
        for (let i = 0; i < 7; i++) {
          reaches(r, a.x + 12 + 7 * Math.cos(i * 2.2), a.y + 37 + 5 * Math.sin(i * 2.2));
          r.to({ oL: 0.85, oR: 0.85 });
          a.wants({ bug: (i + 1) / 7 });
          yield r.w8(210);
        }
        r.to({ ex: 0, ey: 0 });
        glad(r, { bl: 0.4, b: 3 });
        yield r.w8(1000);
        a.w = Math.max(a.w, SCRIPT);
      } else {
        yield* pens(r, a, SCRIPT);
        // There was still room up there.
        reaches(r, a.x + 12, a.y + 54);
        yield r.w8(300);
        for (let i = 0; i < 6; i++) {
          reaches(r, a.x + 12 + 5 * Math.cos(i * 2.5), a.y + 54 + 5 * Math.sin(i * 2.5));
          a.wants({ star: (i + 1) / 6 });
          yield r.w8(190);
        }
        r.to({ ex: 0, ey: 0, b: -3, oL: 0.8, oR: 1.1 }, 0.6);
        yield r.w8(900);
      }
      r.to({ ex: 0, ey: 0, pr: 0, b: 0, t: 0, gx: 5, gy: 2, oL: 0.9, oR: 0.9, bl: 0, brow: 0 }, 0.6);
      yield r.w8(700);
    },
    // Pictures say more. And its name.
    function* (r, a) {
      r.setProp("stylus");
      r.to({ gx: 6, gy: 1, ear: 1 });
      yield r.w8(700);
      yield* pens(r, a, SCRIPT + 1);
      yield* ponders(r, 1200);
      yield* pens(r, a, SCRIPT + 2);
      r.to({ ex: -4, ey: 4, b: -4, gx: 6, gy: 0 }, 0.5);
      yield r.w8(700);
      yield* pens(r, a, SCRIPT + 3);
      r.to({ ex: 0, ey: 0, pr: 0 }, 0.6);
      // From the beginning, line by line.
      for (const y of [-3, 0, 2, 4]) {
        r.to({ gx: 5, gy: y, b: 6, oL: 0.9, oR: 0.9 }, 0.5);
        yield r.w8(260);
        r.to({ gx: 8 }, 0.3);
        yield r.w8(620);
      }
      r.to({ bl: 0.7, oL: 0, oR: 0, c: -0.8, b: 0, sy: 0.96 }, 0.5);
      yield r.w8(1200);
      r.to({ bl: 0.2, oL: 1, oR: 1 });
    },
    // Folded once, and once more. It knows how that is done.
    function* (r, a) {
      bends(r, { b: 8, gy: 2 });
      yield r.w8(700);
      r.to({ ex: 10, ey: 14, b: 11 }, 0.6);
      yield r.w8(380);
      a.wants({ board: 0, bx: -AWAY });
      S.fold();
      yield r.w8(520);
      r.to({ ex: 12, ey: 50, b: 14 }, 0.7);
      yield r.w8(330);
      r.to({ ey: 8, b: 9 }, 0.45);
      a.wants({ fold: 0.5 });
      S.fold();
      yield r.w8(900);
      // Along the crease.
      r.to({ ex: 0, ey: 48, b: 13 }, 0.7);
      yield r.w8(260);
      r.to({ ex: 15, b: 17 }, 0.4);
      yield r.w8(420);
      a.nudge(4);
      r.to({ ex: 10, ey: 20, b: 10 }, 0.6);
      yield r.w8(300);
      a.wants({ fold: 1 });
      S.fold();
      r.to({ ey: 44 }, 0.45);
      yield r.w8(900);
      // A seal. With all that it weighs.
      r.to({ ex: 6, ey: 12, b: 4, sy: 1.07, oL: 1.1, oR: 1.1 }, 0.6);
      yield r.w8(520);
      r.to({ ey: 44, b: 14, sy: 0.93, oL: 0, oR: 0, c: 0.2 }, 1.2);
      yield r.w8(170);
      a.wants({ seal: 1 });
      a.nudge(12);
      S.pat();
      yield r.w8(560);
      r.to({ ex: 0, ey: 0, b: 3, sy: 1.02, oL: 1.1, oR: 1.1 }, 0.6);
      yield r.w8(700);
      glad(r, { bl: 0.4 });
      yield r.w8(900);
    },
    // Whom is it for?
    function* (r, a) {
      a.wants({ board: 0, fold: 1, seal: 1 });
      bends(r, { b: 7, gy: 2 });
      yield r.w8(800);
      if (fond() && !wary()) {
        // For you.
        r.to({ gx: 0, gy: 0, b: 0, oL: 1.1, oR: 1.1, bl: 0.6 }, 0.6);
        yield r.w8(700);
        r.to({ gx: 6, gy: 1, ex: 8, ey: 26, b: 8 }, 0.6);
        yield r.w8(360);
        a.wants({ up: 9, lean: -5 });
        r.to({ ex: 10, ey: 16, b: 5 }, 0.5);
        yield r.w8(600);
        a.wants({ seal: 0, fold: 0, up: 12 });
        S.fold();
        r.to({ gx: 0, gy: 0, ex: 8, ey: 8, bl: 0.95, oL: 1.25, oR: 1.25, sy: 0.98 }, 0.5);
        yield r.w8(1300);
        r.fx("heart", { x: a.x - r.m.x + 60, y: 26, vy: -24, sway: 6, s: 0.8, life: 1.6 });
        r.blink();
        // It looks away, and back again. Has it been read?
        r.to({ gx: -6, gy: 3 });
        yield r.w8(1100);
        r.to({ gx: 0, gy: 0 });
        yield r.w8(900);
        glad(r, { sy: 1.03 });
        yield r.w8(1300);
        r.to({ oL: 0.95, oR: 0.95, gx: 6, bl: 0.4 });
        a.wants({ fold: 1, up: 0, lean: 0 });
        r.to({ ex: 0, ey: 0, b: 4 }, 0.5);
        yield r.w8(1100);
        // It keeps it for you.
        yield* putsAway(r, a);
        return;
      }
      // Oh. Is somebody looking?
      startled(r, { gx: 0, gy: 0, b: 0 });
      yield r.w8(750);
      r.to({ gx: -6, gy: -5, oL: 0.9, oR: 0.9, bl: 0.5, sy: 1.03, c: 0 }, 0.5);
      yield r.w8(900);
      for (let i = 0; i < 2; i++) {
        r.fx("note", { x: 34, y: 40, vx: -10, vy: -24, sway: 4, s: 0.85, life: 1.2 });
        yield r.w8(420);
      }
      // It will find its way.
      r.to({ gx: 7, gy: 1, b: 7, ex: 8, ey: 20, bl: 0.2 }, 0.6);
      yield r.w8(500);
      a.wants({ wings: 1 });
      S.fold();
      r.to({ ex: 4, ey: 6, b: 2, oL: 1.2, oR: 1.2 }, 0.6);
      yield r.w8(1100);
      a.flies();
      S.glide();
      yield r.fn("after", 3400, (p) => {
        const up = clamp(a.alt / 200, 0, 1);
        r.to({ gx: clamp((a.x - r.m.x) / 9, -8, 8), gy: mix(1, -8, up), ear: 1.1, ex: 0, ey: 0, sy: mix(1, 1.08, up), b: clamp((a.x - r.m.x) / 14, -5, 5) });
      }, lin);
      // Waves until it is gone.
      for (let i = 0; i < 6; i++) {
        r.to({ ex: i % 2 ? 9 : -8, ey: -8, b: i % 2 ? 3 : -3, gy: -8 }, 0.8);
        yield r.w8(200);
      }
      r.to({ ex: 0, ey: 0, b: 0, gy: -5 });
      yield r.w8(900);
      r.to({ gy: 0, gx: 0 });
      glad(r);
      yield r.w8(700);
      for (let i = 0; i < 40 && !a.gone; i++) yield r.w8(200);
    },
  ],
};

// ---- the puzzle ----

const CELL = 15,
  COLS = 4,
  ROWS = 3;
// Which way the knob of every edge looks. Between columns, and between rows.
const KNOBS_AT = [
  { v: [[1, -1, 1], [-1, 1, 1], [1, 1, -1]], h: [[1, -1, -1, 1], [-1, 1, 1, -1]] },
  { v: [[-1, 1, -1], [1, -1, 1], [-1, -1, 1]], h: [[-1, 1, -1, -1], [1, 1, -1, 1]] },
  { v: [[1, 1, -1], [1, -1, -1], [-1, 1, 1]], h: [[-1, -1, 1, 1], [1, -1, 1, -1]] },
];
// The outline of a piece, around its middle.
const CUTS = KNOBS_AT.map((KNOB) => {
  const all = [],
    c = CELL / 2,
    // s: 1 out of the piece, -1 into it, 0 the edge of the picture.
    side = (x1, y1, x2, y2, s) => {
      if (!s) return `L${pt(x2, y2)}`;
      const at = (u, v) => pt(x1 + (x2 - x1) * u + (y2 - y1) * v * s, y1 + (y2 - y1) * u - (x2 - x1) * v * s);
      return `L${at(0.39, 0)}Q${at(0.27, 0.23)} ${at(0.5, 0.25)}Q${at(0.73, 0.23)} ${at(0.61, 0)}L${pt(x2, y2)}`;
    };
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      const up = y ? -KNOB.h[y - 1][x] : 0,
        right = x < COLS - 1 ? KNOB.v[y][x] : 0,
        down = y < ROWS - 1 ? KNOB.h[y][x] : 0,
        left = x ? -KNOB.v[y][x - 1] : 0;
      all.push(`M${pt(-c, -c)}` + side(-c, -c, c, -c, up) + side(c, -c, c, c, right) + side(c, c, -c, c, down) + side(-c, c, -c, -c, left) + "Z");
    }
  return all;
});
const PIECE = CUTS[0];
// The middle of piece i, seen from the middle of the lower edge of the picture.
const spotOf = (i) => [((i % COLS) - (COLS - 1) / 2) * CELL, (ROWS - 1 - Math.floor(i / COLS) + 0.5) * CELL];
// From below to above, the corners first. The last one is the one of the two in the middle, which is missing.
const ORDERS = [[8, 11, 9, 10, 4, 7, 5, 0, 3, 1, 2, 6], [11, 8, 10, 9, 7, 4, 6, 3, 0, 2, 1, 5]];
const KNOBS = 13; // from the middle of a piece to the end of what sticks out of it
function drawPuzzle(g, a) {
  g.save();
  g.turn(a.sway * 0.3, 0, 0);
  if (a.frame > 0.02) {
    // A tray that leans on something. Its floor is where the picture will be.
    g.path("M10 -40L27 0", "", WOOD2, 3.2, 1);
    g.path("M-35 -54H35V0H-35Z", "#d6a873", WOOD2, 1.5, 1);
    g.path("M-31 -50H31V-4H-31Z", "#f0dcc0", "#a87f52", 1, 1);
    g.path("M-33 -52H33", "", "#e9c79c", 1.4, 0.9);
  }
  g.move(0, -4.5);
  const put = a.parts.filter((p) => p.p >= 1 && !p.loose);
  if (put.length) {
    let d = "";
    // The whole picture, and the tray again where a piece is missing. Looking through many small holes takes much longer.
    g.save();
    g.clip("M-30 -45H30V0H-30Z");
    a.picture(g, ALL);
    g.restore();
    if (put.length < 12) {
      let gaps = "";
      for (let i = 0; i < 12; i++) if (!put.some((p) => p.i === i)) gaps += a.pathAt(i);
      g.path(gaps, "#f0dcc0", "", 0, 1);
      g.path(gaps, "", "#f0dcc0", 0.6, 1);
    }
    for (const p of put) d += a.pathAt(p.i);
    g.path(d, "", "#5b6472", 0.9, mix(0.7, 0.22, a.done));
    if (a.shine > 0.01 && a.shine < 0.99) {
      const x = mix(-52, 52, a.shine);
      g.save();
      g.clip("M-30 -45H30V0H-30Z");
      g.path(`M${f1(x - 6)} 0L${f1(x + 8)} -45H${f1(x + 18)}L${f1(x + 4)} 0Z`, WH, "", 0, 0.55);
      g.restore();
    }
  }
  g.restore();
  for (const p of a.parts) {
    if (p.p >= 1 && !p.loose) continue;
    if (p.lost) continue;
    const [x, y] = spotOf(p.i);
    g.save();
    g.move(p.x, -p.y);
    // On the ground one sees them from the side.
    g.size(p.k, p.k * mix(1, 0.46, p.flat));
    g.turn(p.a, 0, 0);
    g.path(a.cut[p.i], "#e9dcc6", "#5b6472", 1.6, 1);
    g.save();
    g.clip(a.cut[p.i]);
    g.move(-x, y);
    a.picture(g, (l, t, r, b) => l < x + KNOBS && r > x - KNOBS && t < KNOBS - y && b > -KNOBS - y);
    g.restore();
    g.restore();
  }
}
class Jigsaw extends Keepsake {
  body() {
    return [36, 55];
  }
  get flat() {
    return true;
  }
  // The tray stays on its feet. What is in it does not.
  struck(d, v) {
    if (v < 200) {
      this.nudge(d * v * 0.12);
      return false;
    }
    const n = this.jolts(v > 700 ? 12 : 5);
    for (const p of this.parts) {
      if (!p.loose || p.lies || p.lost) continue;
      p.vx = d * rnd(60, 90 + v * 0.25);
      p.vy = rnd(110, 150 + v * 0.16);
      p.va = rnd(-500, 500);
    }
    this.tosses(d * clamp(v * 0.3, 60, 340), clamp(50 + v * 0.1, 60, 190));
    if (n) mishap(this);
    return true;
  }
  lands(v) {
    if (v > 420 && this.jolts(4)) mishap(this);
  }
  // The next piece, into its place. That is allowed.
  poked(d) {
    const p = this.next();
    if (!p || this.count > 10 || this.busy > 0.25 && this.parts.some((q) => q.held)) return this.nudge(14 * d);
    p.tok = this.r.tok;
    p.lies = false;
    this.puts(p);
    return "thanks";
  }
  constructor(r, x) {
    super(r, x, [48, 12, 48, 70], drawPuzzle, { k: 1, frame: 1, parts: [], paths: [], done: 0, shine: 0, aside: 12 });
    this.speed.shine = 2;
    this.shows = nextPicture();
    this.picture = PICTURES[this.shows];
    this.cut = pick(CUTS); // no two of them are cut the same way
    this.order = pick(ORDERS);
  }
  // The piece that it holds is not always inside the frame.
  size() {
    const o = super.size();
    for (const p of this.parts) {
      if (p.home === undefined && (p.lost || p.lies || p.p >= 1)) continue;
      o[0] = Math.max(o[0], 17 - p.x);
      o[2] = Math.max(o[2], 17 + p.x);
      o[3] = Math.max(o[3], 17 + p.y);
    }
    return o;
  }
  pathAt(i) {
    // Moved by hand: a path for many of them at once can not be moved one by one.
    const had = this.paths[i];
    if (had) return had;
    const [x, y] = spotOf(i);
    let n = 0;
    return this.paths[i] = this.cut[i].replace(/-?\d+(\.\d+)?/g, (q) => f1(Number(q) + (n++ % 2 ? -y : x)));
  }
  get count() {
    return this.parts.filter((p) => !p.loose && !p.lost).length;
  }
  // One of them comes out of its corner and falls onto the heap.
  spills(n) {
    const i = this.order[n],
      [x, y] = this.at();
    this.parts.push({ i, x, y, a: rnd(-180, 180), k: 0.2, flat: 0, p: 0, loose: true, lost: n === 11, vx: rnd(-20, 34), vy: rnd(40, 90), va: rnd(-300, 300), to: -30 + ((n * 5) % 12) * 5.2 + rnd(-1.5, 1.5), low: 3.4 + (n % 3) * 2.4 });
    this.wakes();
  }
  at() {
    const [x, y] = this.r.tip || [this.r.m.x + 38, this.r.fl + 60];
    return [x + 2 - this.x, y + 5 - this.y];
  }
  wakes() {
    this.busy = 0.3;
    this.r.run();
  }
  next() {
    return this.parts.find((p) => p.loose && !p.lost && !p.held);
  }
  takes(p) {
    p.held = true;
    p.lies = false;
    p.tok = this.r.tok;
    this.wakes();
  }
  // Into its place. wrong: into the one of another.
  puts(p, wrong) {
    const [x, y] = spotOf(wrong === undefined ? p.i : wrong);
    Object.assign(p, { held: false, loose: false, wrong: wrong !== undefined, p: 0, x0: p.x, y0: p.y, a0: p.a, to: [x, y + 4.5], turn: wrong !== undefined ? p.a : 0 });
    this.wakes();
  }
  heaps(p) {
    Object.assign(p, { loose: true, wrong: false, p: 0, vx: rnd(-20, 20), vy: 90, va: 200, to: clamp(p.x + rnd(-12, 12), -32, 32), low: rnd(3.4, 8) });
    this.wakes();
  }
  // The last n of them jump out of it.
  jolts(n) {
    const out = this.parts.filter((p) => !p.loose).slice(-n);
    out.forEach((p, i) => {
      const [x, y] = spotOf(p.i);
      Object.assign(p, { x, y: y + 4.5, a: 0, flat: 0 });
      this.heaps(p);
      p.vy = rnd(90, 160);
    });
    this.done = 0;
    this.nudge(26);
    return out.length;
  }
  gathers(x) {
    this.parts.forEach((p, i) => Object.assign(p, { loose: true, lost: false, held: false, home: x - this.x, delay: i * 0.04 }));
    this.wakes();
  }
  lives(dt) {
    let busy = false;
    for (const p of this.parts) {
      if (p.lost) continue;
      if (p.k < 1) {
        p.k = Math.min(1, p.k + dt * 7);
        busy = true;
      }
      if (p.home !== undefined) {
        busy = true;
        if ((p.delay -= dt) > 0) continue;
        p.x = nears(p.x, p.home, 7, dt);
        p.y = nears(p.y, 2, 9, dt);
        p.flat = nears(p.flat, 1, 9, dt);
        if (Math.abs(p.x - p.home) < 3) p.out = true;
      } else if (p.held) {
        busy = true;
        const [x, y] = this.at();
        p.x = nears(p.x, x, 26, dt);
        p.y = nears(p.y, y, 26, dt);
        p.flat = nears(p.flat, 0, 10, dt);
        p.a = nears(p.a, p.tilt || 0, 6, dt);
        // It has been called away. The piece is on the heap again.
        if (p.tok !== this.r.tok) this.heaps(Object.assign(p, { held: false }));
      } else if (p.loose) {
        if (p.lies) continue;
        busy = true;
        p.vy -= 700 * dt;
        p.y += p.vy * dt;
        p.x = nears(p.x + p.vx * dt, p.to, 3.4, dt);
        p.a += p.va * dt;
        if (p.y < 14) p.flat = nears(p.flat, 1, 12, dt);
        if (p.y <= p.low) {
          p.y = p.low;
          p.vx = 0;
          if (p.vy < -80) S.step(p.i % 2);
          p.vy = p.vy < -80 ? -p.vy * 0.22 : 0;
          p.va *= 0.4;
          p.flat = nears(p.flat, 1, 16, dt);
          if (!p.vy && Math.abs(p.va) < 6 && p.flat > 0.98 && Math.abs(p.x - p.to) < 0.4) {
            p.flat = 1;
            p.lies = true;
          }
        }
      } else if (p.p < 1) {
        busy = true;
        p.p = Math.min(p.wrong ? 0.98 : 1, p.p + dt / 0.36);
        const q = ease(p.p);
        p.x = mix(p.x0, p.to[0], q);
        p.y = mix(p.y0, p.to[1], q) + Math.sin(q * Math.PI) * 3;
        p.a = mix(p.a0, p.turn, q);
        p.flat = nears(p.flat, 0, 14, dt);
        if (p.p === 1) {
          S.step(1);
          this.swayV += rnd(-3, 3);
        }
        if (p.wrong && p.tok !== this.r.tok) this.heaps(p);
      }
    }
    this.parts = this.parts.filter((p) => !p.out);
    return busy;
  }
}
// Bends down to the heap, takes one of them.
function* picksUp(r, a) {
  const p = a.next();
  if (!p) return null;
  r.to({ b: 15, sy: 0.93, gx: 7, gy: 6, ex: clamp(a.x + p.x - r.m.x - 50, 0, 15), ey: 44, ear: 1, oL: 0.95, oR: 0.95 }, 0.7);
  yield r.w8(isLazy() ? 420 : 300);
  a.takes(p);
  yield r.w8(120);
  return p;
}
function* brings(r, a, i, soft = 0.7) {
  const [x, y] = spotOf(i);
  // Its corner holds the piece at its middle.
  reaches(r, a.x + x, a.y + y + 4.5, [2, -5], soft);
  r.to({ gx: 7, gy: mix(5, -1, y / 40), oL: 0.85, oR: 1.05 });
  yield r.w8(isLazy() ? 480 : 340);
}
// Until so many of them are in their places.
function* fits(r, a, n, wrong = -1) {
  while (a.count < Math.min(n, 11)) {
    const p = yield* picksUp(r, a);
    if (!p) break;
    if (a.count === wrong) {
      // This is the place for it. It has to be.
      wrong = -1;
      const no = a.order.find((i) => i !== p.i && !a.parts.some((q) => q.i === i && !q.loose && !q.lost));
      p.tilt = 90;
      yield* brings(r, a, no);
      a.puts(p, no);
      yield r.w8(450);
      // It does not go in.
      const hard = isClumsy() ? 4 : 3;
      for (let i = 0; i < hard; i++) {
        r.to({ b: 13 + i, sy: 0.94, brow: 0.6, oL: 0.7, oR: 0.7 }, 1.1);
        yield r.w8(130);
        a.nudge(9 + 3 * i);
        S.pat();
        r.to({ b: 6, sy: 1.02 }, 0.9);
        yield r.w8(190);
      }
      if (isClumsy()) {
        // Now it is less than before.
        r.to({ b: 19, sy: 0.88 }, 1.3);
        yield r.w8(110);
        a.jolts(3);
        startled(r, { b: -6, sy: 1.06, gx: 7, gy: 4 });
        yield r.w8(1100);
        r.to({ bl: 0.5, brow: -0.5, oL: 0.85, oR: 0.85, sy: 0.95, b: 2 }, 0.5);
        yield r.w8(900);
        r.to({ bl: 0, brow: 0, sy: 1 });
        continue;
      }
      r.to({ brow: 0, b: -3, t: -4, oL: 0.75, oR: 1.2, gy: 1 }, 0.5);
      yield r.w8(1000);
      reaches(r, a.x + spotOf(no)[0], a.y + spotOf(no)[1] + 4.5, [2, -5]);
      yield r.w8(300);
      // Turned round, and somewhere else.
      p.tilt = 0;
      Object.assign(p, { wrong: false, loose: true, p: 0 });
      a.takes(p);
      yield r.w8(320);
      r.to({ oL: 1.3, oR: 1.3 });
      r.kick({ ear: 5 });
    }
    yield* brings(r, a, p.i);
    a.puts(p);
    yield r.w8(400);
    if (Math.random() < 0.3) r.blink();
  }
  r.to({ ex: 0, ey: 0, b: 2, t: 0, sy: 1, oL: 1, oR: 1, brow: 0 }, 0.6);
  yield r.w8(400);
}
// It has been on its back the whole time.
function* findsIt(r, a) {
  const last = a.parts.find((p) => p.lost);
  if (!last) return;
  // The heap is empty.
  r.to({ b: 13, gx: 8, gy: 6, oL: 1.15, oR: 1.15, sy: 0.95 }, 0.6);
  yield r.w8(900);
  r.to({ b: 4, gy: 0, sy: 1 });
  yield r.w8(300);
  // Under one foot, under the other one.
  for (const [k, d] of [["ly", -1], ["ry", 1]]) {
    r.to({ [k]: -16, b: -6 * d, t: -3 * d, gx: 5 * d, gy: 7 }, 0.7);
    yield r.w8(620);
    r.to({ [k]: 0, b: 0, t: 0 });
    yield r.w8(180);
  }
  yield* looksAround(r, 420);
  // Well.
  r.to({ sy: 0.9, brow: -0.8, ear: -0.5, oL: 0.8, oR: 0.8, gx: 0, gy: 3 }, 0.4);
  yield r.w8(1300);
  const s = put(r, r.m.x, r.fl + 40, [12, 12, 12, 12], (g, q) => {
    if (q.off) {
      g.path(a.cut[last.i], "#e9dcc6", "#5b6472", 1.6, 1);
    } else {
      const c = Math.cos(r.m.turn * Math.PI);
      if (c > -0.12) return;
      g.size(-c, 1);
      g.path(a.cut[last.i], "#e9dcc6", "#5b6472", 1.6, 1);
    }
    const [x, y] = spotOf(last.i);
    g.clip(a.cut[last.i]);
    g.move(-x, y);
    a.picture(g, ALL);
  }, {
    rot: 17,
    // It goes with it, and turns with it.
    move: (q) => {
      if (q.off) return;
      const c = Math.cos(r.m.turn * Math.PI);
      q.x = q.seenX = r.m.x + 11 * c + r.v.b * 0.3 + r.v.bum * 0.2;
      q.y = q.seenY = r.oy() + 47 * r.v.sy;
    },
  });
  // It gives up, and turns to go.
  yield turn(r, 1, 620);
  yield r.w8(900);
  // There is something. An itch.
  for (let i = 0; i < 5; i++) {
    r.kick({ bum: i % 2 ? 90 : -90, sy: 1 });
    yield r.w8(170);
  }
  yield r.w8(350);
  for (let i = 0; i < 6; i++) {
    r.kick({ b: i % 2 ? 60 : -60, bum: i % 2 ? 60 : -60 });
    yield r.w8(85);
  }
  s.off = true;
  Object.assign(s, { vx: 62, vy: 130, g: 800, vr: 420, low: 3, sides: 180, bounce: 0.3 });
  yield r.w8(650);
  yield turn(r, 2, 380);
  r.m.turn = 0;
  r.to({ gx: 7, gy: 6, ear: 0.8, sy: 1, brow: 0 });
  yield r.w8(380);
  startled(r, { gx: 7, gy: 6, b: 7 });
  yield r.w8(800);
  r.to({ b: 15, sy: 0.93, ex: clamp(s.x - r.m.x - 44, -6, 15), ey: 44 }, 0.7);
  yield r.w8(330);
  Object.assign(last, { lost: false, loose: true, x: s.x - a.x, y: s.y - a.y, a: s.rot, k: 1, flat: 0, p: 0 });
  s.gone = true;
  a.takes(last);
  // Holds it up. This one.
  r.to({ ex: 0, ey: -8, b: 0, sy: 1.07, gx: 6, gy: -6, oL: 1.2, oR: 1.2 }, 0.6);
  yield r.w8(900);
  yield* brings(r, a, last.i, 0.45);
  yield r.w8(300);
  a.puts(last);
  yield r.w8(420);
}
const PUZZLE = {
  begin: (r, x) => new Jigsaw(r, x + 12),
  waits: [2, 6],
  steps: [
    // One corner, another corner.
    function* (r, a) {
      a.wants({ x: a.place + 12 });
      yield* turnsBack(r);
      if (a.parts.length < 12) {
        r.to({ gx: 6, gy: 2, ex: 15, ey: 4, b: 14, sy: 1.04 }, 0.6);
        yield r.w8(520);
        // Out with them.
        while (a.parts.length < 12) {
          a.spills(a.parts.length);
          r.kick({ ear: a.parts.length % 2 ? 3 : -3, b: a.parts.length % 2 ? 24 : -24 });
          yield r.w8(95);
        }
        r.to({ ex: 0, ey: 0, b: 4, sy: 1, gy: 6, oL: 1.2, oR: 1.2 }, 0.6);
        yield r.w8(900);
        r.blink();
        yield r.w8(400);
      }
      yield* fits(r, a, 4);
      r.to({ gx: 7, gy: 2, oL: 0.8, oR: 0.8 }, 0.5);
      yield r.w8(900);
      yield* nods(r, 1);
    },
    // This one goes there.
    function* (r, a) {
      bends(r, { b: 7 });
      yield r.w8(700);
      yield* fits(r, a, 8, 5);
      if (isCurious()) {
        // From quite near one sees how it is printed.
        r.to({ b: 21, t: 5, gx: 7, gy: 2, oL: 1.4, oR: 1.1, sy: 0.96 }, 0.5);
        yield r.w8(1300);
        r.to({ b: 0, t: 0, sy: 1, oL: 1, oR: 1 }, 0.5);
        yield r.w8(300);
      } else if (isLazy()) {
        yield CLIPS.yawn(r);
      }
      r.to({ gx: 6, gy: 2, oL: 0.85, oR: 0.85 });
      yield r.w8(700);
    },
    // Nearly there. One is missing.
    function* (r, a) {
      bends(r, { b: 6 });
      yield r.w8(700);
      yield* fits(r, a, 11);
      r.to({ b: 9, gx: 7, gy: 1, oL: 1.2, oR: 1.2 }, 0.5);
      yield r.w8(1000);
      // It counts them. There is a hole.
      r.to({ gy: 6, b: 13 }, 0.5);
      yield r.w8(700);
      r.to({ gy: 0, b: 2, oL: 1.35, oR: 0.8 }, 0.5);
      yield r.w8(900);
      yield* looksAround(r, 420);
      r.to({ sy: 1.04, oL: 0, oR: 0, c: 0.4 }, 0.35);
      yield r.w8(700);
      r.to({ sy: 0.95, brow: -0.4 }, 0.35);
      yield r.w8(900);
      r.to({ brow: 0 });
    },
    function* (r, a) {
      yield* fits(r, a, 11);
      yield* findsIt(r, a);
      a.wants({ done: 1, shine: 1 });
      r.to({ ex: 0, ey: 0, b: 0, sy: 1.05, gx: 7, gy: 1, oL: 1.4, oR: 1.4 }, 0.6);
      yield r.w8(700);
      for (let i = 0; i < 3; i++) r.fx("twinkle", { x: a.x - r.m.x + 60 + [-26, 24, 2][i], y: [62, 70, 48][i], vy: 0, s: 0.8, life: 0.8 });
      glad(r, { ear: 1.1, bl: 0.4 });
      yield* hops(r, 2, 150);
      yield r.w8(700);
      r.to({ oL: 0.9, oR: 0.9, gx: 7, gy: 1, sy: 0.98, bl: 0.2 }, 0.5);
      yield r.w8(1600);
    },
    // It has looked at it for a long time. Then it is a box full of pieces again.
    function* (r, a) {
      r.to({ gx: 6, gy: 1, b: 5, oL: 0.9, oR: 0.9 }, 0.5);
      if (a.count > 8) yield r.w8(1700);
      r.blink();
      r.to({ sy: 1.04 }, 0.35);
      yield r.w8(600);
      r.to({ ex: 14, ey: 22, b: 13, sy: 0.95 }, 0.8);
      yield r.w8(240);
      for (let i = 0; i < 3; i++) {
        a.nudge(i % 2 ? -34 : 34);
        a.jolts(4);
        r.to({ b: i % 2 ? 9 : 15 }, 1);
        yield r.w8(200);
      }
      a.jolts(12);
      r.to({ ex: 0, ey: 0, b: 3, sy: 1, gy: 5 }, 0.6);
      yield r.w8(1000);
      a.gathers(r.m.x);
      for (let i = 0; i < 5; i++) {
        r.to({ rx: i % 2 ? 9 : 0, b: i % 2 ? 9 : 4 });
        yield r.w8(210);
      }
      r.to({ rx: 0, b: 0 });
      yield r.w8(400);
      yield* putsAway(r, a);
    },
  ],
};

// ---- the kite ----

// Its middle is so high above its lower end.
const KM = 38;
function drawKite(g, a) {
  // The string that it flies on, from its middle to the corner of Tab.
  if (a.line > 0.02 && a.end) {
    const [cx, cy] = a.middle(),
      ex = a.end[0] - a.x,
      ey = -(a.end[1] - a.y),
      far = Math.hypot(ex - cx, ey - cy);
    g.path(`M${pt(cx, cy)}Q${pt((ex + cx) / 2 + 4, (ey + cy) / 2 + far * a.slack)} ${pt(ex, ey)}`, "", "#8b93b5", 1.2, a.line);
  }
  // The tail, with its bows.
  if (a.tail > 0.02) {
    const at = a.knots.map(([x, y]) => [x - a.x, -(y - a.y)]);
    let d = `M${pt(...at[0])}`;
    for (let i = 1; i < at.length; i++) {
      const p = at[i - 1],
        q = at[i];
      d += `Q${pt(...p)} ${pt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)}`;
    }
    d += `L${pt(...at[at.length - 1])}`;
    g.path(d, "", "#8b93b5", 1.4, Math.min(1, a.tail));
    for (let i = 1; i < at.length; i++) {
      const k = clamp(a.tail - i + 1, 0, 1),
        [x, y] = at[i],
        [u, v] = at[i - 1];
      if (k < 0.03) continue;
      g.save();
      g.move(x, y);
      g.turn((Math.atan2(y - v, x - u) * 180) / Math.PI + 90, 0, 0);
      g.size(k, k);
      g.path("M0 0L-6 -3.4V3.4ZM0 0L6 -3.4V3.4Z", i % 2 ? "#ffd84d" : "#8fb0ff", i % 2 ? "#c99a12" : "#5f7fe0", 1, 1);
      g.restore();
    }
  }
  g.save();
  g.turn(a.ang, 0, -KM);
  const c = a.cloth,
    q = (x, y) => pt(x * c, -KM + (y + KM) * c);
  if (c > 0.02) {
    g.path(`M${q(0, -64)}L${q(-21, -42)}L0 ${-KM}Z`, "#ff8294", "", 0, 1);
    g.path(`M${q(0, -64)}L${q(21, -42)}L0 ${-KM}Z`, "#ffd84d", "", 0, 1);
    g.path(`M${q(0, 0)}L${q(-21, -42)}L0 ${-KM}Z`, "#ffd84d", "", 0, 1);
    g.path(`M${q(0, 0)}L${q(21, -42)}L0 ${-KM}Z`, "#ff6b7f", "", 0, 1);
    g.path(`M${q(0, -64)}L${q(-21, -42)}L${q(0, 0)}L${q(21, -42)}Z`, "", "#c94a60", 1.6, 1);
  }
  // Two sticks. Later one sees them through the paper.
  const al = mix(1, 0.4, c);
  if (a.sticks > 0.02) g.path(`M0 ${f1(-64 * clamp(a.sticks, 0, 1))}V0`, "", WOOD2, 2.6, al);
  if (a.sticks > 1.02) {
    const w = 21 * (a.sticks - 1);
    g.path(`M${f1(-w)} -42H${f1(w)}`, "", WOOD2, 2.6, al);
    g.path("M-3 -45L3 -39M3 -45L-3 -39", "", "#8b93b5", 1.4, clamp((a.sticks - 1.7) / 0.3, 0, 1) * al);
  }
  // Somebody looks down from it.
  if (a.face > 0.02) {
    const e = clamp(a.face * 2.4, 0, 1),
      f = clamp(a.face * 2.4 - 0.8, 0, 1),
      m = clamp((a.face - 0.7) / 0.3, 0, 1);
    if (e > 0) g.oval(-6, -38, 2.6 * e, 4 * e, INK, "", 0, 1);
    if (f > 0) g.oval(6, -38, 2.6 * f, 4 * f, INK, "", 0, 1);
    if (m > 0) g.path(`M-5 -28Q${f1(-5 + 5 * m)} ${f1(-28 + 5 * m)} ${f1(-5 + 10 * m)} -28`, "", INK, 1.9, 1);
  }
  if (a.torn > 0.02) g.path("M9 -30L13 -24L10 -21L15 -15", "", "#8a2f42", 1.6, a.torn * (1 - a.patch));
  if (a.patch > 0.02) {
    g.save();
    g.move(11, -23);
    g.turn(28, 0, 0);
    g.size(a.patch, a.patch);
    g.path("M-8 -4H8V4H-8Z", "#fff1d6", "#cba877", 1, 0.96);
    g.path("M-4 -4V4M4 -4V4", "", "#cba877", 0.8, 0.8);
    g.restore();
  }
  g.restore();
}
class Kite extends Keepsake {
  body() {
    return this.cloth > 0.5 ? [20, 63] : [this.sticks > 1.5 ? 20 : 7, 60];
  }
  get flat() {
    return true;
  }
  get broken() {
    return !!this.hurt;
  }
  // It is on its way to the clouds, and slow enough for somebody who wants to get it back.
  grip() {
    const f = this.free;
    this.free = 0;
    const h = this.handle();
    this.free = f;
    return h;
  }
  // Whether it is somewhere where Tab can get it.
  isBack() {
    return !this.hand && !this.free && !this.falls && !this.alt && !this.gone && !this.leaving && !this.folds;
  }
  // The hand has it now, and not the string.
  lose() {
    this.fly = this.drag = this.falls = false;
    this.free = 0;
    this.goal.line = this.goal.high = this.high = 0;
  }
  // It is made for the air. It sails.
  tosses(u = 0, w = 0) {
    this.hand = null;
    this.loose = false;
    this.lose();
    if (this.strays && Math.hypot(u, w) > 260) return this.sent(u, w);
    this.falls = true;
    this.dive = 0;
    this.alt = Math.max(this.alt, 0.5);
    this.u = u * 0.8;
    this.w = w * 0.8;
    delete this.goal.x;
    this.busy = 0.3;
    this.r.run();
  }
  // Off with it, wherever it wants to go. Nobody will see it again.
  sent(u, w) {
    this.free = 0.4;
    this.offs = 1;
    this.side = Math.sign(u) || this.side;
    this.u = clamp(u * 0.9, -900, 900);
    this.w = clamp(w * 0.9, 60, 900);
    delete this.goal.x;
    this.r.run();
  }
  struck(d, v) {
    if (v < 200) {
      this.nudge(d * v * 0.1);
      return false;
    }
    this.tosses(d * clamp(v * 0.6, 90, 620), clamp(90 + v * 0.2, 120, 360));
    if (this.cloth > 0.9) {
      this.torn = 1;
      this.patch = this.goal.patch = 0;
      this.hurt = true;
      S.crush();
      mishap(this);
    }
    return true;
  }
  poked(d) {
    if (this.fly) {
      this.gust = 1.1;
      this.r.kick({ ex: 40 * this.side, b: 30 * this.side, ear: 4 });
    } else this.tosses(24 * d, 130);
  }
  constructor(r, x) {
    super(r, x, [34, 10, 34, 76], drawKite, { back: true, k: 1, sticks: 0, cloth: 0, face: 0, tail: 0, torn: 0, patch: 0, ang: 0, line: 0, slack: 0.1, vx: 0 });
    this.speed = { k: 7, x: 5, sticks: 3, cloth: 4, face: 3, tail: 3, patch: 7, line: 6, high: 0.75 };
    this.high = 0; // how high it is meant to be
    this.t = 0;
    this.u = 0; // its speed sideways, and upwards
    this.w = 0;
    this.knots = [];
    this.side = 1;
    this.loop = 0;
    this.gust = 0;
    this.strays = false; // it has got away, and nobody has brought it back yet
    this.tied = 0; // how many knots there are in the string now
    for (let i = 0; i < 6; i++) this.knots.push([this.x + i * 7, this.r.base + 1]);
    this.old = this.knots.map((q) => q.slice());
  }
  size() {
    const [l, b, e, t] = super.size(),
      xs = this.knots.map((q) => q[0] - this.x),
      ys = this.knots.map((q) => q[1] - this.y);
    if (this.end && this.line > 0.02) {
      xs.push(this.end[0] - this.x);
      ys.push(this.end[1] - this.y - 10);
    }
    // Turned over it needs as much room on every side.
    const all = this.alt ? 62 : 0;
    return [Math.max(l, all, 8 - Math.min(...xs)), Math.max(b, all ? 34 : 0, 10 - Math.min(...ys)), Math.max(e, all, 8 + Math.max(...xs)), Math.max(t, all ? 106 : 0)];
  }
  // Where the string is tied, seen from its lower end.
  middle() {
    return [0, -KM];
  }
  flies(high, side) {
    this.fly = true;
    this.drag = this.falls = false;
    this.tok = this.r.tok;
    this.side = side;
    this.wants({ high, line: 1 });
    delete this.goal.x;
  }
  // It follows on its string. d: which way Tab runs.
  follows(d) {
    this.drag = d;
    this.tok = this.r.tok;
    this.wants({ line: 1 });
    delete this.goal.x;
  }
  // Somebody else has the string now, and has not noticed that yet.
  towed(w, d) {
    this.hand = null;
    this.loose = this.falls = this.fly = false;
    this.by = { w, from: w.x };
    this.drag = d;
    this.lift = 170;
    this.wants({ line: 1 });
    delete this.goal.x;
  }
  drops() {
    this.by = null;
    this.lift = 0;
    this.fly = this.drag = false;
    this.falls = this.alt > 0;
    this.goal.line = 0;
    this.goal.high = 0;
    this.high = 0;
    if (!this.falls) this.rests();
  }
  rests() {
    this.falls = false;
    this.dive = 0;
    this.alt = 0;
    this.u = this.w = 0;
    this.goal.ang = 0;
    // It stays where it has come down. That is where it goes on, then.
    this.x = clamp(this.x, 16, this.r.U - 16);
    this.settles();
    this.speed.ang = 5;
    this.busy = 0.3;
  }
  lets() {
    this.free = 0.001;
    this.offs = 0;
    this.strays = true;
    this.fly = false;
    this.goal.line = 1;
    this.r.run();
  }
  lives(dt, r) {
    if (dt <= 0) return false;
    let busy = true;
    this.t += dt;
    const t = this.t,
      by = this.by,
      tip = by ? [by.w.x, by.w.y + 26] : r.tip || [r.m.x + 38, r.fl + 60];
    // As far as the string goes round its foot. Then it is free again, but not whole.
    if (by && (by.w.gone || by.w.x < 90 || by.w.x > r.U - 90 || Math.abs(by.w.x - by.from) > 560)) this.drops();
    if (this.hand) this.ang = nears(this.ang, clamp(this.hand.v * 0.06, -38, 38), 9, dt);
    if ((this.fly || this.drag) && !this.by && this.tok !== r.tok) this.drops();
    if (this.fly || this.drag) this.end = [tip[0] - 1, tip[1] - 2];
    // The end of the string hangs down from the hand that has got it.
    else if (this.strays && this.hand) {
      this.line = nears(this.line, 1, 6, dt);
      const [ex, ey] = this.end || [this.x, this.y - 20];
      this.end = [nears(ex, this.x - clamp(this.hand.v * 0.05, -30, 30) + 5 * Math.sin(t * 3), 7, dt), nears(ey, Math.max(r.base + 2, this.y - 58), 7, dt)];
    }
    // Nobody holds it any more: it comes along.
    else if (this.end && !this.free && this.line > 0.02) this.end = [nears(this.end[0], this.x, 11, dt), nears(this.end[1], r.base + this.alt + 24, 11, dt)];
    this.gust = nears(this.gust, 0, 0.9, dt);
    if (this.fly) {
      // It wanders about on the wind, and the string holds it.
      const up = clamp(this.high / 120, 0, 1),
        x = tip[0] + this.side * (30 + this.high * 0.36) + up * (24 * Math.sin(t * 0.62) + 9 * Math.sin(t * 1.55 + 1)) + this.side * 26 * this.gust,
        y = this.high + up * (13 * Math.sin(t * 0.87 + 2) + 6 * Math.sin(t * 2.1)) + 14 * this.gust;
      this.u += ((x - this.x) * 7 - this.u * 3.4) * dt;
      this.w += ((Math.max(0, y) - this.alt) * 7 - this.w * 3.4) * dt;
      this.x += this.u * dt;
      this.alt = Math.max(0, this.alt + this.w * dt);
      const lean = up * (this.side * 13 + clamp(this.u * 0.42, -26, 26) + 4 * Math.sin(t * 3.1));
      this.ang = nears(this.ang, lean + this.loop, this.loop ? 14 : 5, dt);
      this.slack = nears(this.slack, 0.05 + 0.09 * (1 - up) + 0.02 * Math.sin(t * 2), 3, dt);
      if (this.goal.high === 0 && this.alt < 3) this.drops();
    } else if (this.drag) {
      // Over the ground behind it, from one bump to the next.
      const d = this.drag,
        x = (this.by ? this.by.w.x : r.m.x) - d * 66;
      this.u = clamp((x - this.x) * 9, this.by ? -700 : -420, this.by ? 700 : 420);
      this.x += this.u * dt;
      this.w -= 700 * dt;
      this.alt += this.w * dt;
      const v = Math.abs(this.u);
      if (this.alt <= 0) {
        this.alt = 0;
        this.w = v > 40 ? rnd(60, 120) + (this.lift || 0) : 0;
      }
      // Not higher than this: it has hardly any wind.
      this.w += (this.lift || 0) * 6 * clamp(1 - this.alt / 90, -1, 1) * dt;
      if (this.alt > 60) this.w *= Math.exp(-3 * dt);
      this.ang = nears(this.ang, -d * clamp(v * 0.3, 0, 48) + (v > 40 ? 14 * Math.sin(t * 17) : 0), 12, dt);
      this.slack = nears(this.slack, v > 40 ? 0.03 : 0.16, 6, dt);
    } else if (this.falls && this.dive) {
      // Head first.
      this.w = nears(this.w, -330, 2.2, dt);
      this.u = nears(this.u, 0, 2, dt);
      this.x = clamp(this.x + this.u * dt, 30, r.U - 30);
      this.alt += this.w * dt;
      this.ang = nears(this.ang, 150 * this.dive, 4.2, dt);
      if (this.alt <= 0) {
        S.pat();
        this.rests();
      }
    } else if (this.falls) {
      // Without anybody who holds it, it comes down like a leaf. Thrown it sails first.
      this.w = nears(this.w, -78 - 30 * Math.abs(Math.cos(t * 2.4)), 2.4, dt);
      this.u = nears(this.u, 62 * Math.cos(t * 2.4), Math.abs(this.u) > 160 ? 0.9 : 3, dt);
      this.x += this.u * dt;
      this.alt += this.w * dt;
      this.ang = nears(this.ang, 34 * Math.cos(t * 2.4 + 0.6), 4, dt);
      if (this.alt <= 0) {
        S.pat();
        this.rests();
      }
    } else if (this.free) {
      this.free += dt;
      const q = Math.min(1, this.free / 1.4);
      // It takes its time, for somebody could still catch it. Sent off it does not.
      const slow = !this.offs && this.free < 16;
      this.u = nears(this.u, this.side * (this.offs ? 210 : slow ? 30 + 44 * Math.sin(t * 0.8) : 70 + 34 * Math.sin(t * 1.1)), this.offs ? 0.9 : 1.6, dt);
      this.w = nears(this.w, (this.offs ? 250 : slow ? 30 : 92) + 26 * Math.sin(t * 1.7), 1.4, dt);
      this.x += this.u * dt;
      this.alt += this.w * q * dt;
      this.ang = nears(this.ang, this.side * 16 + 11 * Math.sin(t * 2.2), 3, dt);
      // The end of the string goes with it.
      const [ex, ey] = this.end || tip;
      this.end = [nears(ex, this.x - this.side * 26 + 8 * Math.sin(t * 4), 3.2, dt), nears(ey, this.y - 62, 3, dt)];
      if (this.alt > r.Hh - r.base + 120 || this.x < -130 || this.x > r.U + 130) this.gone = true;
    } else busy = false;
    if (this.falls && (this.x < 14 || this.x > r.U - 14)) {
      // Out by the side, with the wind.
      if (Math.abs(this.u) > 420) this.out = true;
      else if (!this.out) this.u *= -0.4;
    }
    if (this.x < -80 || this.x > r.U + 80) this.gone = true;
    this.y = r.base + this.alt;
    // The tail: every knot hangs on the one before it.
    const wind = this.fly || this.free ? this.side * (120 + 260 * this.gust) : 0;
    const q = (this.ang * Math.PI) / 180;
    this.knots[0] = [this.x - KM * Math.sin(q), this.y + KM - KM * Math.cos(q)];
    for (let i = 1; i < this.knots.length; i++) {
      const p = this.knots[i],
        o = this.old[i],
        vx = (p[0] - o[0]) * 0.94,
        vy = (p[1] - o[1]) * 0.94;
      this.old[i] = [p[0], p[1]];
      p[0] += vx + (wind + (wind ? 70 * Math.sin(t * 5 - i * 1.1) : 0)) * dt * dt;
      p[1] += vy - (wind ? 230 : 640) * dt * dt;
      const h = this.knots[i - 1],
        dx = p[0] - h[0],
        dy = p[1] - h[1],
        far = Math.hypot(dx, dy) || 1,
        s = 9.5;
      if (far > s) {
        p[0] = h[0] + (dx / far) * s;
        p[1] = h[1] + (dy / far) * s;
      }
      if (p[1] < r.base + 1.4) {
        p[1] = r.base + 1.4;
        // It lies there, and does not slide by itself. Side by side, not in a heap.
        o[0] = this.old[i][0] = p[0] - (p[0] - this.old[i][0]) * 0.3;
        if (Math.abs(p[0] - h[0]) < 6) p[0] += ((i % 2 ? 1 : -1) * 0 + (p[0] >= h[0] ? 1 : -1)) * 14 * dt;
      }
      if (Math.hypot(p[0] - this.old[i][0], p[1] - this.old[i][1]) > 0.06) busy = true;
    }
    return busy || this.line > 0.02;
  }
}
// Its eyes go where the kite goes, and its corner holds the string. o: how it stands there.
function* minds(r, a, ms, o = {}) {
  yield r.fn("minds", ms, () => {
    const u = clamp((a.x - r.m.x) / 14, -8, 8),
      up = clamp(a.alt / 110, 0, 1),
      pull = a.gust * 5 * a.side;
    r.to(Object.assign({ gx: u, gy: mix(2, -8, up), ear: 1.05, ex: mix(4, 9, up) * a.side + pull, ey: mix(8, -6, up), b: -5 * a.side + pull * 0.6, t: -1.5 * a.side, sy: 1.02 }, o));
  }, lin);
}
function* tugs(r, a, n = 1) {
  a.gust = n;
  r.kick({ ex: 60 * a.side, b: 46 * a.side, ear: 3 });
  r.burst("gust", 2, (i) => ({ x: 60 - a.side * (54 + 20 * i), y: 40 + i * 24, vx: a.side * 210, vy: 0, drag: 1.6, s: 0.8, life: 0.55 }));
  S.glide();
}
const howHigh = (r) => Math.min(200, r.Hh - r.base - 150);
// Lets out the string, a little at a time.
function* sendsUp(r, a) {
  const s = r.m.x > r.U - 190 ? -1 : 1;
  bends(r, { ex: 14, ey: 30, b: 10 });
  yield r.w8(380);
  a.flies(26, s);
  S.fold();
  r.to({ ex: 8, ey: 0, sy: 1.06, b: -3 }, 0.6);
  yield* minds(r, a, 1300);
  for (const p of [0.35, 0.68, 1]) {
    // The wind comes. Now.
    yield* tugs(r, a, 0.7);
    a.wants({ high: howHigh(r) * p });
    yield* minds(r, a, 1500);
  }
}
const KITE = {
  can: (r) => plotAt(r) > 0 && r.Hh - r.base > 290 && (r.m.x > 190 || r.U - r.m.x > 190),
  begin: (r, x) => new Kite(r, x),
  waits: [2, 5],
  steps: [
    // Two sticks, and paper.
    function* (r, a) {
      a.place = a.place || a.x;
      yield* turnsBack(r);
      r.to({ gx: 7, gy: 4, ear: 1 });
      yield r.w8(350);
      if (a.sticks < 2) {
        r.to({ ex: 14, ey: 48, b: 14 }, 0.7);
        yield r.w8(300);
        a.wants({ sticks: 1 });
        r.to({ ey: -6, b: 6, gy: -3 }, 0.35);
        yield r.w8(900);
        r.to({ ex: 2, ey: 20 }, 0.7);
        yield r.w8(300);
        a.wants({ sticks: 2 });
        r.to({ ex: 14, b: 14 }, 0.35);
        S.step(1);
        yield r.w8(850);
        // Round and round with the string.
        for (let i = 0; i < 9; i++) {
          reaches(r, a.x + 8 * Math.cos(i * 1.9), a.y + 42 + 8 * Math.sin(i * 1.9), [2, -5]);
          r.to({ gx: 7, gy: 1, oL: 0.75, oR: 0.75 });
          yield r.w8(130);
        }
        r.to({ b: 0, ex: 4, ey: 10 }, 0.8);
        r.kick({ b: -40 });
        a.nudge(8);
        yield r.w8(500);
      }
      // One corner of the paper after the other.
      r.to({ oL: 1, oR: 1 });
      a.wants({ cloth: 0.5 });
      S.fold();
      yield r.w8(500);
      a.wants({ cloth: 1 });
      for (const [x, y] of [[0, 62], [19, 42], [-19, 42], [0, 8]]) {
        reaches(r, a.x + x, a.y + y, [2, -5]);
        yield r.w8(330);
        S.pat();
        r.kick({ sy: -0.8 });
        yield r.w8(150);
      }
      r.to({ ex: 0, ey: 0, b: -4, t: -2, gx: 7, gy: 0, oL: 0.8, oR: 1.1 }, 0.5);
      yield r.w8(1000);
      yield* nods(r, 1);
    },
    // It has no face yet. And a kite needs a tail.
    function* (r, a) {
      r.to({ gx: 7, gy: 0, b: 6 }, 0.6);
      yield r.w8(700);
      r.setProp("stylus");
      yield r.w8(350);
      for (const [x, y, p] of [[-6, 38, 0.42], [6, 38, 0.72], [0, 27, 1]]) {
        reaches(r, a.x + x, a.y + y);
        r.to({ gx: 7, gy: 1, oL: 0.8, oR: 0.8 });
        yield r.w8(380);
        a.wants({ face: p });
        for (let i = 0; i < 5; i++) {
          reaches(r, a.x + x + 3 * Math.cos(i * 2.2) * (p === 1 ? 2 : 1), a.y + y + 3 * Math.sin(i * 2.2));
          yield r.w8(120);
        }
      }
      r.to({ ex: -4, ey: 4, b: -4, gx: 6, gy: 0, oL: 1, oR: 1 }, 0.6);
      yield r.w8(400);
      // They look at each other.
      glad(r, { bl: 0.4 });
      yield r.w8(900);
      r.to({ pr: 0, oL: 0.9, oR: 0.9, bl: 0 });
      yield r.w8(300);
      for (let i = 1; i <= 5; i++) {
        reaches(r, a.x + 5 + i * 6, a.y + 6, [2, -5]);
        r.to({ gx: 8, gy: 6, b: 9 });
        yield r.w8(230);
        a.wants({ tail: i });
        r.kick({ ear: 3 });
        S.fold();
        yield r.w8(230);
      }
      r.to({ ex: 0, ey: 0, b: 2, gx: 7, gy: 0 }, 0.6);
      yield r.w8(900);
    },
    // Up with it! Or not.
    function* (r, a) {
      const d = r.m.x > r.U / 2 ? -1 : 1,
        room = d < 0 ? r.m.x - 60 : r.U - 60 - r.m.x,
        way = Math.min(330, room);
      r.to({ gx: 0, gy: -7, ear: 1.1, b: 0 });
      yield r.w8(600);
      // Which way does the wind blow? There is none. Then it has to run.
      r.to({ ex: 0, ey: -12, sy: 1.06 });
      yield r.w8(900);
      r.to({ gx: 6 * d, ex: 10, ey: 24, b: 9, sy: 1 }, 0.6);
      yield r.w8(380);
      if (d > 0) {
        // To the other side of it first.
        yield go(r, clamp(a.x + 62, 46, r.U - 46), { v: 90, rate: 11 });
      }
      a.lift = 0;
      a.follows(d);
      r.to({ ear: 0.9, oL: 0.9, oR: 0.9 });
      yield r.w8(350);
      const from = r.m.x;
      yield go(r, clamp(from + d * way * 0.45, 46, r.U - 46), { v: 150, rate: 15, ear: 0.4, ex: -10 * d, ey: 8, keep: 1 });
      // It lifts. It flies!
      a.lift = 150;
      r.to({ gx: -4 * d, oL: 1.3, oR: 1.3 });
      yield go(r, clamp(from + d * way, 46, r.U - 46), { v: 165, rate: 16, ear: 0.6, ex: -10 * d, ey: 2, gx: -5 * d });
      // No.
      a.lift = 0;
      r.to({ b: 0, gx: -7 * d, gy: 2, ex: 0, ey: 4 });
      yield r.w8(420);
      a.dive = d;
      a.drops();
      for (let i = 0; i < 40 && a.falls; i++) {
        r.to({ gx: clamp((a.x - r.m.x) / 14, -8, 8), gy: mix(4, -7, clamp(a.alt / 90, 0, 1)), oL: 1.35, oR: 1.35 });
        yield r.w8(60);
      }
      if (!a.torn) {
        a.torn = 1;
        S.crush();
        r.burst("dust", 3, (i) => ({ x: a.x - r.m.x + 60 + (i - 1) * 14, y: 108, vx: (i - 1) * 34, vy: -12, s: 0.8, life: 0.6 }));
        startled(r, { gx: -7 * d, gy: 5 });
      }
      yield r.w8(900);
      r.to({ brow: -0.8, ear: -0.5, sy: 0.93, oL: 0.8, oR: 0.8 }, 0.4);
      yield r.w8(1100);
      r.to({ brow: 0, ear: 0.6, sy: 1, oL: 1, oR: 1 });
      // Goes back for it.
      yield go(r, clamp(a.x - 58, 46, r.U - 46), { v: 80 });
      yield* mends(r, a);
      r.to({ gx: 6, gy: 1 });
    },
    // There is wind today.
    function* (r, a) {
      if (a.torn && a.patch < 0.9) yield* mends(r, a);
      r.to({ gx: 0, gy: -8, ear: 1.2, sy: 1.04, b: 0 });
      yield r.w8(400);
      r.burst("gust", 3, (i) => ({ x: -10 - i * 12, y: 30 + i * 22, vx: 220, vy: 0, drag: 1.2, s: 0.9, life: 0.7 }));
      S.glide();
      r.kick({ ear: 10, b: 60 });
      yield r.w8(600);
      startled(r, { gy: -7 });
      yield r.w8(500);
      yield* sendsUp(r, a);
      glad(r, { gy: -8, ear: 1.2 });
      yield r.w8(900);
      if (isLazy()) {
        // Like this it does not need anybody. It sits down under it.
        yield* minds(r, a, 1500, { sy: 0.9, lx: -7, rx: 7, oL: 0.8, oR: 0.8 });
        yield* minds(r, a, 2600, { sy: 0.88, lx: -7, rx: 7, oL: 0.45, oR: 0.45, ear: 0.7 });
        yield* minds(r, a, 5200, { sy: 0.86, lx: -7, rx: 7, oL: 0, oR: 0, c: 0.9, ear: 0.6, gx: 0, gy: 2 });
        yield* tugs(r, a, 1.3);
        startled(r, { gy: -8 });
        yield r.w8(500);
      } else if (isClumsy()) {
        yield* minds(r, a, 2400);
        // That was a strong one.
        yield* tugs(r, a, 1.7);
        const x = r.m.x;
        r.to({ oL: 1.7, oR: 1.7, sy: 1.16, b: 9 * a.side, lx: -4, rx: 4 }, 0.8);
        r.tw("x", clamp(x + 26 * a.side, r.lo, r.hi), 620, out);
        yield r.fn("hangs", 1050, (p) => {
          r.m.y = 30 * Math.sin(p * Math.PI) ** 0.8;
          r.to({ ly: 5 * Math.sin(p * 30), ry: -5 * Math.sin(p * 30), gx: 6 * a.side, gy: -6 });
        }, lin);
        r.m.y = 0;
        S.land(0.5);
        r.to({ sy: 0.86, ly: 0, ry: 0, lx: 0, rx: 0, b: 0 }, 1);
        yield r.w8(320);
        // Holds on to the ground from now on.
        yield* minds(r, a, 1700, { sy: 0.92, lx: -8, rx: 8, oL: 1.3, oR: 1.3 });
      } else {
        yield* minds(r, a, 2600);
        // Can it do that, too?
        yield* tugs(r, a, 1);
        r.to({ ex: -8, ey: -10 }, 0.8);
        yield r.fn("loop", 1500, (p) => {
          a.loop = 360 * p * a.side;
          a.u += Math.cos(p * Math.PI * 2) * 13 * a.side;
          a.w += Math.sin(p * Math.PI * 2) * 13;
          r.to({ gx: clamp((a.x - r.m.x) / 14, -8, 8), gy: -8, oL: 1.35, oR: 1.35, ex: 9 * Math.cos(p * 12), ey: -8 + 5 * Math.sin(p * 12) });
        }, lin);
        a.loop = 0;
        a.ang -= 360 * a.side;
        glad(r, { gy: -8 });
        r.jump(120);
        yield r.w8(700);
      }
      yield* minds(r, a, 3000);
      yield* tugs(r, a, 0.8);
      yield* minds(r, a, 3400, { oL: 0.9, oR: 0.9 });
      yield* reelsIn(r, a);
      r.to({ ex: 0, ey: 0, b: 3, t: 0, gx: 6, gy: 3, lx: 0, rx: 0, sy: 1 }, 0.6);
      yield r.w8(600);
      glad(r, { bl: 0.5 });
      yield* hops(r, 2, 130);
      yield r.w8(600);
    },
    // It has been up there, and has seen how far it goes.
    function* (r, a) {
      r.to({ gx: 7, gy: 0, b: 5, ear: 0.9 }, 0.6);
      yield r.w8(900);
      yield* sendsUp(r, a);
      yield* minds(r, a, 3800, { oL: 0.95, oR: 0.95 });
      yield* tugs(r, a, 1);
      yield* minds(r, a, 1800);
      // One more, and the string is out of its corner.
      yield* tugs(r, a, 1.8);
      yield r.w8(140);
      if (a.tied) return yield* holdsTight(r, a);
      a.lets();
      startled(r, { gx: 7 * a.side, gy: -8, ex: 16 * a.side, ey: -14, sy: 1.12 });
      r.jump(150);
      const eye = (ms, o) => r.fn("eye", ms, () => r.to(Object.assign({ gx: clamp((a.x - r.m.x) / 16, -8, 8), gy: -8 }, o)), lin);
      yield eye(1200, {});
      r.to({ ex: 0, ey: 0, sy: 0.96, oL: 1, oR: 1, brow: -0.7, ear: 0.2, b: 0, t: 0 }, 0.4);
      yield eye(1700, {});
      // Look how it flies.
      r.to({ brow: 0, ear: 0.9, sy: 1.03 }, 0.4);
      yield eye(700, {});
      for (let i = 0; i < 8; i++) {
        r.to({ ex: i % 2 ? 9 : -8, ey: -9, b: i % 2 ? 3 : -3 }, 0.8);
        yield eye(200, {});
      }
      r.to({ ex: 0, ey: 0, b: 0 });
      for (let i = 0; i < 16 && !a.gone; i++) yield eye(200, {});
      r.to({ gx: 0, gy: 0 });
      glad(r, { sy: 0.98 });
      yield r.w8(1100);
    },
  ],
};
// Not this time. There are knots in it.
function* holdsTight(r, a) {
  startled(r, { gx: 7 * a.side, gy: -8, ex: 15 * a.side, ey: -12, sy: 1.12 });
  r.jump(120);
  yield r.w8(420);
  // It looks at the string, at the kite, and at the string again.
  for (const [gx, gy] of [[5 * a.side, 3], [7 * a.side, -8], [5 * a.side, 3]]) {
    r.to({ gx, gy, oL: 1.15, oR: 1.15, sy: 1.02 });
    yield r.w8(420);
  }
  r.to({ oL: 0, oR: 0, c: -1, sy: 1.07, ear: 1.2, gx: 0, gy: 0 }, 0.6);
  yield r.w8(900);
  yield* minds(r, a, 3600);
  yield* reelsIn(r, a);
  r.to({ gx: 6, gy: 3, b: 3, sy: 1 }, 0.6);
  yield r.w8(700);
  yield* putsAway(r, a);
}
// Down again, hand over hand.
function* reelsIn(r, a) {
  a.speed.high = 1;
  a.wants({ high: 0 });
  for (let i = 0; i < 9 && a.fly; i++) {
    r.to({ ex: i % 2 ? 10 * a.side : -4 * a.side, ey: i % 2 ? -8 : 14, b: i % 2 ? 2 : -4, gx: clamp((a.x - r.m.x) / 14, -8, 8), gy: mix(2, -8, clamp(a.alt / 110, 0, 1)), oL: 1, oR: 1 }, 0.8);
    yield r.w8(330);
  }
  for (let i = 0; i < 30 && a.fly; i++) yield* minds(r, a, 160);
  a.drops();
  a.speed.high = 0.75;
}

// ---- somebody has caught it ----

// The corner on that side. s: 1 is the right one.
const holdsOut = (s, x, y) => (s > 0 ? { ex: x, ey: y } : { ax: -x, ay: y });
// It had got used to the thought that the kite is gone. And now somebody has it, up there.
CLIPS.hopes = function* (r) {
  const a = keepsakes(r).find((q) => q.strays);
  if (!a) return;
  const free = () => r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
  startled(r, { gy: -6, gx: clamp((a.x - r.m.x) / 14, -8, 8), ear: 1.2 });
  yield r.w8(300);
  let hop = 0;
  for (let i = 0; i < 9000 && !a.gone && !a.folds && !a.offs; i++) {
    if (a.isBack()) break;
    const d = a.x - r.m.x,
      s = Math.sign(d) || 1,
      near = clamp(1 - Math.hypot(d, Math.max(0, a.y - r.fl - 60)) / 520, 0, 1);
    // Within reach.
    if (a.hand && Math.abs(d) < 84 && a.y - r.fl < 96) break;
    const [gx, gy] = looksTo(r, a);
    r.to(Object.assign({ gx, gy, b: gx * 0.9, sy: 1.02 + 0.06 * near, oL: 1.2 + 0.3 * near, oR: 1.2 + 0.3 * near, ear: 1 + 0.3 * near, brow: 0 }, near > 0.35 ? Object.assign({ ex: 0, ey: 0, ax: 0, ay: 0 }, holdsOut(s, 8, -14 - 6 * Math.sin(i * 0.9))) : { ex: 0, ey: 0, ax: 0, ay: 0 }));
    // Here! Here it belongs!
    if (a.hand && (hop -= 70) < 0) {
      hop = mix(1500, 520, near);
      r.jump(mix(70, 210, near));
    }
    yield r.w8(70);
  }
  free();
  if (a.gone || a.folds || a.offs) return yield* waveOff(r, a);
  if (!a.hand) {
    // It has come down over there. It runs.
    r.hurry = true;
    const s = Math.sign(a.x - r.m.x) || 1;
    yield go(r, clamp(a.x - 62 * s, 46, r.U - 46), { v: 230, rate: 20, ear: 0.9, oL: 1.3, oR: 1.3 });
    r.hurry = false;
    if (a.gone || a.folds) return yield* waveOff(r, a);
    // Somebody has it again.
    if (a.hand || Math.abs(a.x - r.m.x) > 110) return yield* CLIPS.hopes(r);
  }
  yield* reunited(r, a);
};
// Off it goes, for good. Have a good journey.
function* waveOff(r, a) {
  const d = a.gone ? 0 : Math.sign(a.x - r.m.x) || 1;
  r.to({ oL: 1.1, oR: 1.1, brow: 0, ear: 1, sy: 1.03 });
  for (let i = 0; i < 12; i++) {
    r.to({ gx: a.gone ? 6 * d : clamp((a.x - r.m.x) / 16, -8, 8), gy: a.folds ? 3 : -8, ex: i > 2 ? (i % 2 ? 10 : -8) : 0, ey: i > 2 ? -10 : 0, b: i % 2 ? 3 : -3 }, 0.8);
    yield r.w8(210);
  }
  r.to({ ex: 0, ey: 0, b: 0, gx: 0, gy: 0 });
  glad(r, { sy: 0.99 });
  yield r.w8(900);
  rest(r);
  yield r.w8(250);
}
// It has it again! There is nothing better in the world.
function* reunited(r, a) {
  const s = a.x < r.m.x ? -1 : 1,
    x = clamp(r.m.x + 50 * s, 24, r.U - 24),
    x0 = a.x,
    y0 = a.alt,
    kiss = (n) => r.burst("heart", n, (i) => ({ x: 60 + 24 * s + rnd(-20, 20), y: 34 + rnd(-8, 8), vx: (i - (n - 1) / 2) * 26, vy: rnd(-46, -26), sway: 6, s: rnd(0.6, 1), life: rnd(1.2, 1.7) }));
  if (touch.a === a) touch.a = null;
  a.hand = null;
  a.lose();
  a.strays = false;
  a.falls = false;
  a.rot = 0;
  a.busy = 0.5;
  delete a.goal.x;
  // Out of the hand, and into its corner.
  r.to(Object.assign({ gx: 6 * s, gy: -2, b: 8 * s, oL: 1.4, oR: 1.4 }, holdsOut(s, 13, 0)), 1);
  S.fold();
  yield r.fn("takes", 420, (p) => {
    a.x = mix(x0, x, p);
    a.alt = mix(y0, 8, p) + 16 * Math.sin(p * Math.PI);
    a.ang = mix(a.ang, 0, p * 0.3);
  }, ease);
  if (a.gone) return;
  a.place = x;
  if (a.behind !== undefined) a.back = a.behind;
  a.returns = false;
  know(4);
  mind.love = clamp(mind.love + 0.45, 0, 1);
  warms(0.6, 0.3);
  recalls("kite");
  // One moment it can not believe it.
  r.to({ gx: 7 * s, gy: 0, oL: 1.6, oR: 1.6, c: 0.5, b: 3 * s, sy: 1.06 });
  yield r.w8(420);
  // And then it can. The kite jumps with it.
  glad(r, Object.assign({ ear: 1.35, bl: 0.7 }, holdsOut(s, 12, -10)));
  r.tw("loves", 1, 260);
  for (let i = 0, n = isLazy() ? 2 : 4; i < n; i++) {
    r.jump(isLazy() ? 150 : 210);
    if (i % 2 === 0) kiss(3);
    r.to({ b: (i % 2 ? -7 : 9) * s }, 1);
    yield r.fn("joins", 400, (p) => {
      a.alt = 8 + 26 * Math.sin(p * Math.PI);
      a.ang = (i % 2 ? -14 : 14) * Math.sin(p * Math.PI);
    }, lin);
    S.pat();
  }
  r.tw("loves", 0, 260);
  yield r.fn("lands", 160, (p) => { a.alt = 8 * (1 - p); }, lin);
  a.rests();
  a.goal.x = a.place = x;
  // Into its arms, as far as a sheet has any.
  r.to(Object.assign({ b: 17 * s, sy: 0.96, oL: 0, oR: 0, c: -1, bl: 0.9, gx: 5 * s, ear: 0.7 }, holdsOut(s, 14, 12)), 0.7);
  yield r.w8(420);
  for (let i = 0; i < 6; i++) {
    r.to({ b: (i % 2 ? 13 : 19) * s, sy: i % 2 ? 0.98 : 0.94 }, 0.6);
    a.nudge((i % 2 ? -5 : 5) * s);
    if (i % 2) r.fx("heart", { x: 60 + 34 * s, y: 26, vy: -24, vx: 6 * s, sway: 5, s: 0.7, life: 1.4 });
    yield r.w8(270);
  }
  // Wait. That must not happen again. A knot. And another one, on top of it.
  r.to(Object.assign({ b: 0, sy: 1, oL: 1.1, oR: 1.1, bl: 0.3, gx: 5 * s, gy: 3, brow: 0 }, holdsOut(s, 0, 0)), 0.7);
  yield r.w8(520);
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 5; i++) {
      r.to(Object.assign({ b: 7 * s, gx: 5 * s, gy: 5, oL: 0.75, oR: 0.75 }, holdsOut(s, 7 + 6 * Math.cos(i * 1.9), 22 + 7 * Math.sin(i * 1.9))), 1.2);
      yield r.w8(110);
    }
    r.to(holdsOut(s, 15, 10), 1.4);
    r.kick({ b: -30 * s, sy: -1 });
    S.fold();
    a.nudge(4 * s);
    a.tied++;
    yield r.w8(330);
  }
  r.to(Object.assign({ b: 0, brow: 0, oL: 1, oR: 1 }, holdsOut(s, 0, 0)), 0.7);
  yield* nods(r, 1);
  // That was you.
  r.to({ gx: 0, gy: -5, oL: 1.2, oR: 1.2, bl: 0.8, ear: 1.1, t: 5 * s }, 0.6);
  yield r.w8(750);
  glad(r, { bl: 1, ear: 1.2, t: 0 });
  r.fx("heart", { x: 60, y: 14, vy: -26, sway: 6, s: 1.25, life: 1.7 });
  r.jump(120);
  yield r.w8(1200);
  if (thread.kind && thread.thing !== a) clears(r, a);
  else Object.assign(thread, { kind: "kite", step: KITE.steps.length - 1, thing: a, at: Clock.now + rnd(3, 7) * 60000 * brisk });
  rest(r);
  yield r.w8(250);
}
// A strip of tape, and it is as good as new.
function* mends(r, a) {
  bends(r, { b: 9, gy: 2 });
  yield r.w8(500);
  r.to({ ex: -8, ey: 10, b: 0, gx: 3 }, 0.8);
  yield r.w8(260);
  r.kick({ ear: -6 });
  S.fold();
  reaches(r, a.x + 11, a.y + 23, [2, -5]);
  r.to({ gx: 7, gy: 2, oL: 0.85, oR: 0.85 });
  yield r.w8(340);
  a.wants({ patch: 1 });
  for (let i = 0; i < 3; i++) {
    r.to({ b: 11, sy: 0.96 }, 1);
    yield r.w8(120);
    S.pat();
    a.nudge(5);
    r.to({ b: 6, sy: 1.01 }, 1);
    yield r.w8(140);
  }
  r.to({ ex: 0, ey: 0, b: 0, oL: 1, oR: 1 }, 0.6);
  a.wants({ x: a.place, ang: 0 });
  a.speed.ang = 5;
  yield r.w8(700);
  yield* nods(r, 1);
}
Object.assign(PLOT, { kite: KITE, letter: LETTER, puzzle: PUZZLE });
for (const k of ["kite", "letter", "puzzle"])
  CLIPS[k] = function* (r) {
    yield* tends(r, k);
  };

// ---- what they are in a dream ----

Object.assign(DREAMS, {
  kite(g, t) {
    g.move(3 * Math.sin(t * 1.3), 2 * Math.sin(t * 2.1));
    g.turn(16 + 9 * Math.sin(t * 1.7), 0, 0);
    g.path("M0 -14L-8 -5L0 9Z", "#ffd84d", "#c94a60", 1.1, 1);
    g.path("M0 -14L8 -5L0 9Z", "#ff6b7f", "#c94a60", 1.1, 1);
    g.path(`M0 9Q${f1(5 * Math.sin(t * 4))} 13 ${f1(-2 + 4 * Math.sin(t * 4 - 1))} 17`, "", "#8b93b5", 1.6, 1);
  },
  letter(g, t) {
    const q = 0.4 + 0.6 * Math.abs(Math.sin(t * 5));
    for (const s of [-1, 1]) g.path(`M${10 * s} -3L${21 * s} ${f1(-12 * q)}L${17 * s} ${f1(-1 - 3 * q)}Z`, WH, BLUE, 1.3, 1);
    g.path("M-11 -7H11V8H-11Z", WH, BLUE, 1.5, 1);
    g.path("M-11 -7L0 2L11 -7", "", BLUE, 1.4, 1);
    g.oval(0, 1.6, 2.6, 2.6, "#e5405e", "", 0, 1);
  },
  puzzle(g, t) {
    g.turn(14 * Math.sin(t * 1.9), 0, 0);
    g.size(1.25, 1.25);
    g.path(PIECE[5], "#8fb0ff", "#5f7fe0", 1.4, 1);
  },
});

// ---- signs of who it is ----

// It loses its balance while it stands there. Nobody has touched it.
function* totters(r) {
  const s = pick([-1, 1]);
  r.to({ b: 5 * s, gx: 3 * s }, 0.4);
  yield r.w8(420);
  r.to({ b: 15 * s, t: 7 * s, oL: 1.4, oR: 1.4, ear: 1.1, [s > 0 ? "ly" : "ry"]: -13 }, 0.7);
  yield r.w8(330);
  for (let i = 0; i < 4; i++) {
    r.to({ ax: i % 2 ? -9 : 3, ay: i % 2 ? -9 : 2, ex: i % 2 ? 8 : -5, ey: i % 2 ? -8 : 3, b: (i % 2 ? 10 : 16) * s }, 1);
    yield r.w8(110);
  }
  r.to({ b: -9 * s, t: -3 * s, ly: 0, ry: 0, ax: 0, ay: 0, ex: 0, ey: 0 }, 0.9);
  yield r.w8(210);
  r.to({ b: 0, t: 0, gx: 0, sy: 0.96 });
  yield r.w8(320);
  r.to({ oL: 0.9, oR: 0.9, gx: -5 * s, bl: 0.35, sy: 1 });
  yield r.w8(600);
  r.blink();
  rest(r);
  yield r.w8(250);
}
CLIPS.totters = totters;
Object.assign(SIGNS, {
  totters,
  *peers(r) {
    yield* peersAt(r, pick([-1, 1]), 1500);
    rest(r);
  },
  // There is no reason to stand.
  *slumps(r) {
    r.to({ sy: 1.03, oL: 0.6, oR: 0.6 }, 0.3);
    yield r.w8(600);
    r.to({ sy: 0.8, lx: -11, rx: 11, ear: -0.8, oL: 0.25, oR: 0.25, gy: 4 }, 0.22);
    yield r.w8(2600);
    r.blink();
    r.to({ sy: 0.83 }, 0.22);
    yield r.w8(1200);
    r.to({ sy: 0.8 }, 0.22);
    yield r.w8(1500);
    r.to({ sy: 1.02, lx: 0, rx: 0, ear: 0, gy: 0, oL: 0.8, oR: 0.8 }, 0.35);
    yield r.w8(600);
    rest(r);
  },
});
