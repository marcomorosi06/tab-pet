// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Everybody meets a cat in their own way, and a flower pot, too. Whoever Tab is just now has one way of dealing with whatever it is, and that has to go with
// all of them. a: whom or what it is done to, see aimW() and aimT(). s: on which side of Tab that is.

const aimW = (w) => ({ w, heavy: w.like2.weight, x: () => w.x, low: () => w.y, top: () => headAt(w)[1], half: () => (bulkOf(w) || [20])[0], jolt: (v) => { w.sqV = 3; w.shake = Math.min(3, Math.abs(v) / 9); } });
const aimT = (t) => ({ t, heavy: likenessOf(t).heavy, x: () => reachOf(t).x, low: () => reachOf(t).low, top: () => reachOf(t).top, half: () => reachOf(t).half, jolt: (v) => t.nudge(v) });
// It is still there, and still something that one can do that with.
const holdsStill = (a) => (a.w ? !a.w.gone && !a.w.leaving : !isLost(a.t));
// So far from its edge, on the side on which Tab is anyway.
function* nearTo(r, a, gap, o = {}) {
  let s = Math.sign(a.x() - r.m.x) || 1;
  // What it has in its corner is always in the same one. o.right: so it had better have everything else on that side.
  if (o.right && s < 0 && a.x() - a.half() - 34 - gap > 50) {
    s = 1;
    if (a.w) a.w.comesForward(r);
  }
  const x = clamp(a.x() - s * (a.half() + 34 + gap), 46, r.U - 46);
  if (Math.abs(x - r.m.x) > 6) yield go(r, x, Object.assign({ v: 78 * nat("pace"), rate: 10.5 }, o));
  if (a.w && holdsStill(a)) {
    a.w.d = Math.sign(r.m.x - a.w.x) || a.w.d;
    settlesDown(a.w);
  }
  return Math.sign(a.x() - r.m.x) || 1;
}
const overIt = (r, a, dx, up, o) => Object.assign({ x: 60 + a.x() - r.m.x + dx, y: 110 - a.top() - up - r.oy() }, o);

// Something for its head. It goes wherever that goes, also out of the picture.
function* putsOnIt(r, a, s, draw, k = 0.5) {
  s = yield* nearTo(r, a, 22);
  r.to({ gx: 0, gy: 4, oL: 0.85, oR: 0.85, c: 0.5, brow: 0 });
  yield* rummages(r, 2);
  yield* turnsBack(r);
  if (!holdsStill(a)) return "meh";
  s = Math.sign(a.x() - r.m.x) || 1;
  const it = put(r, r.m.x + 52 * s, r.fl + 66, [40, 24, 40, 60], (g) => {
    g.size(k, k);
    draw(g);
  }, { k: 0.1, d: 1 });
  slide(r, it, "k", 1, 220, spring2);
  r.to(Object.assign({ sy: 1.05, oL: 1.1, oR: 1.1 }, reaching(r, r.m.x + 56 * s, r.fl + 78, s)));
  yield r.w8(420);
  yield arc(r, it, a.x(), a.top() - 4, 26, 420);
  r.to(reaching(r, a.x() - s * a.half() * 0.4, a.top() + 8, s));
  const w = a.w;
  it.stays = STAYSON;
  it.wearer = w || a.t;
  // Whoever goes with it on takes it along.
  it.exit = (q) => { q.until = q.age + (w ? 12 : 0.4); if (!w) slide(r, q, "k", 0.02, 300); };
  it.move = () => {
    if (w ? w.gone : isLost(a.t)) return void (it.gone = true);
    if (w) {
      const [x, y] = headAt(w);
      it.x = x;
      it.y = y - 4;
      it.rot = w.rot + (w.tiltHead || 0) * (w.d || 1);
      it.d = w.f === undefined ? w.d : w.f;
    } else {
      const q = reachOf(a.t);
      it.x = q.x + (a.t.sway || 0) * 0.5;
      it.y = q.top - 4;
    }
    it.seenX = it.x;
    it.seenY = it.y;
  };
  a.jolt(8 * s);
  S.pat();
  yield r.w8(300);
  // A step back. Oh yes.
  r.to(HANDSDOWN);
  yield* backsOff(r, s, 26);
  r.to(Object.assign({ gx: 5 * s, t: 4 * s }, TOUCHED));
  yield r.w8(500);
  if (w && holdsStill(a)) {
    w.sees = [w.x, w.y + 130];
    yield r.w8(700);
    if (trusts(w) < 0.3 && !w.like2.slow) {
      // It is not somebody who wears hats.
      for (let i = 0; i < 8; i++) {
        slide(r, w, "rot", i % 2 ? 8 : -8, 45);
        yield r.w8(50);
      }
      slide(r, w, "rot", 0, 60);
      Object.assign(it, { move: null, exit: null, stays: [], g: 720, vx: 120 * s, vy: 190, vr: 300 * s, low: 4, wearer: null });
      w.sees = null;
      r.to({ oL: 0.9, oR: 0.9, brow: -0.4, t: 0, gy: 4 });
      yield r.w8(900);
      it.leave(r);
      return "meh";
    }
    w.sees = null;
    delights(r, w);
    getsToKnow(w, 0.12);
    yield r.w8(600);
  }
  moved("pride", 0.2);
  r.to({ t: 0 });
  return "nice";
}
// A bobble hat, as one is knitted in the time that somebody needs to look away.
function drawBobble(g, cols) {
  solid(g, "M-26 0Q-30 -34 0 -36Q30 -34 26 0Z", cols[0], 3, 0.9);
  for (const y of [-12, -22]) g.path(`M${-27 + (y < -20 ? 3 : 0)} ${y}Q0 ${y - 7} ${27 - (y < -20 ? 3 : 0)} ${y}`, "", cols[1], 3.4, 0.9);
  solid(g, "M-29 3Q-31 -8 -25 -8H25Q31 -8 29 3Q0 8 -29 3Z", cols[1], 2.4, 0.9);
  for (let x = -20; x <= 20; x += 8) g.path(`M${x} -6V3`, "", cols[0], 1.6, 0.8);
  knob(g, 0, -40, 9, 8.4, "#fdf6ea", 2, 0.9);
}

// A telescope, and what one sees at its other end. n: how far it has been pulled out.
function drawSpyglass(g, a) {
  const n = a.n2 || 0;
  tube(g, `M${f1(18 + 26 * n)} 0H${f1(20 + 42 * n)}`, 8, "#e0b85a", 1, 0.9);
  tube(g, `M${f1(8 + 10 * n)} 0H${f1(16 + 30 * n)}`, 10.5, "#c99a3c", 1, 0.9);
  tube(g, "M-4 0H14", 13, "#7a4a2e", 1.2, 0.9);
  g.oval(20 + 42 * n, 0, 2.2, 4.6, "#cfe6ff", "#8a6420", 1.2, 1);
}
// How much is it?
function drawTag2(g, a) {
  const sw = Math.sin(a.age * 3.4) * 5;
  g.turn(sw, 0, 0);
  g.path("M0 0Q4 6 1 11", "", "#8b7a66", 1.2, 1);
  solid(g, "M1 10L11 17V36Q11 38 9 38H-7Q-9 38 -9 36V17Z", "#fff3d6", 1.8, 0.9);
  g.oval(1, 15.6, 1.7, 1.7, "#8b7a66", "", 0, 1);
  g.path("M5 23Q1 20.4 -2.6 22.6Q-4.6 25.6 1 26.8Q6.6 28 4.6 31Q1 33.6 -3 30.8M1 19.6V34.4", "", "#3f8f5c", 1.7, 1);
  if (a.crossed > 0) g.path(`M-7 ${f1(33)}L${f1(-7 + 16 * a.crossed)} ${f1(33 - 12 * a.crossed)}`, "", "#e0483e", 2.4, 1);
}
// What somebody draws into the air who explains something: how high, how wide, and what follows from that.
function drawChalk(g, a) {
  const { hi, wi } = a;
  if (a.wipes) g.fade(1 - a.wipes);
  const part = (i) => clamp(a.p2 * 4 - i, 0, 1),
    line = (x1, y1, x2, y2, q) => { if (q > 0.01) g.path(`M${f1(x1)} ${f1(y1)}L${f1(mix(x1, x2, q))} ${f1(mix(y1, y2, q))}`, "", "#fdfdf6", 2, 0.95); };
  line(-wi - 12, 0, -wi - 12, -hi, part(0));
  if (part(0) > 0.9) g.path(`M${f1(-wi - 16)} 0H${f1(-wi - 8)}M${f1(-wi - 16)} ${f1(-hi)}H${f1(-wi - 8)}`, "", "#fdfdf6", 1.8, 0.95);
  line(-wi, -hi - 10, wi, -hi - 10, part(1));
  if (part(1) > 0.9) g.path(`M${f1(-wi)} ${f1(-hi - 14)}V${f1(-hi - 6)}M${f1(wi)} ${f1(-hi - 14)}V${f1(-hi - 6)}`, "", "#fdfdf6", 1.8, 0.95);
  // A triangle and a circle are a square. Nobody has asked.
  const q = part(2),
    y = -hi - 30;
  if (q > 0.02) {
    g.fade(q * (1 - (a.wipes || 0)));
    g.path(`M-30 ${f1(y)}L-23 ${f1(y - 12)}L-16 ${f1(y)}ZM-10 ${f1(y - 6)}H-3M-6.5 ${f1(y - 9.5)}V${f1(y - 2.5)}M12 ${f1(y - 8)}H19M12 ${f1(y - 4)}H19`, "", "#fdfdf6", 1.8, 0.95);
    g.oval(4.4, y - 6, 5, 5, "", "#fdfdf6", 1.8, 0.95);
    g.path(`M24 ${f1(y)}V${f1(y - 11)}H35V${f1(y)}Z`, "", "#fdfdf6", 1.8, 0.95 * part(3));
    g.fade(1 - (a.wipes || 0));
  }
}

const KNACKS = {
  // One loop, and it stays where it is. Or Tab does not.
  *cowboy(r, c, a) {
    let s = yield* nearTo(r, a, 74);
    const q = enter(r, new Lasso(r));
    q.wide = 15;
    r.to({ ear: 1.1, oL: 0.9, oR: 0.9 });
    if (a.w) a.w.sees = [r.m.x, r.fl + 150];
    yield r.w8(420);
    q.wide = 27;
    yield r.w8(900);
    if (!holdsStill(a)) return yield* takesIn(r, q), "meh";
    s = Math.sign(a.x() - r.m.x) || 1;
    yield* windsUp(r, q, s);
    yield* throwsLoop(r, q, () => [a.x(), a.top() + 8], 430, { w: a.half() + 12, high: 44 });
    const on = () => [a.x(), mix(a.low(), a.top(), 0.5)];
    yield* pullsTight(r, q, on, Math.max(12, a.half() * 0.86));
    a.jolt(-26 * s);
    if (a.w) startles(a.w);
    r.to({ b: -13 * s, sy: 0.95, ex: -4, ey: 6, oL: 0.8, oR: 0.8, brow: 0.5, [s > 0 ? "lx" : "rx"]: 7 * s }, 1.2);
    yield r.w8(380);
    let out = "nice";
    if (a.heavy > 0.62) {
      // It has caught something. Or something has caught it.
      yield* tremble(r, 4);
      r.to({ oL: 1.6, oR: 1.6, brow: -0.5, b: 12 * s }, 1.2);
      const x = clamp(a.x() - s * (a.half() + 46), r.lo, r.hi);
      dust(r, 2, -s);
      yield r.tw("x", x, 420, ease);
      r.kick({ sy: -3 });
      a.jolt(18 * s);
      yield r.w8(500);
    } else if (a.w) {
      const w = a.w;
      w.d = -s;
      yield slide(r, w, "x", w.x - s * Math.min(46, Math.abs(w.x - r.m.x) - 78), 620, ease);
      yield r.w8(300);
    } else if (slipsUp(r, Object.assign(c, { s: -s }), c.k.frail * 0.7)) out = "oops";
    r.to(Object.assign({ brow: 0, lx: 0, rx: 0, sy: 1, b: 0, oL: 1, oR: 1 }, HANDSDOWN));
    yield* takesIn(r, q);
    if (out === "nice") {
      r.proud = Clock.now;
      moved("pride", 0.3);
      glad(r, { gx: 5 * s });
      yield r.w8(500);
    }
    if (a.w) a.w.sees = null;
    return out;
  },
  // A bow makes everything better.
  *bow(r, c, a, s) {
    return yield* putsOnIt(r, a, s, (g) => drawHat(g, "bow", 0), 0.62);
  },
  // When it was as small as you are...
  *grandpa(r, c, a, s) {
    s = yield* nearTo(r, a, 26);
    r.to({ sy: 0.84, lx: -7, rx: 7, gx: 5 * s, gy: 0, oL: 0.75, oR: 0.75, c: 0.5, brow: 0 }, 0.6);
    if (a.w) a.w.sees = [r.m.x, r.fl + 60];
    yield r.w8(700);
    for (let i = 0; i < 6 && holdsStill(a); i++) {
      const u = i % 2;
      r.to(i === 2 ? { ax: -14, ay: -14, ex: 14, ey: -12, ear: 1, gy: -4 } : u ? { ex: 12, ey: 4, ear: 0.9, ax: 0, ay: 0, b: 5 * s, gy: 0 } : { ex: 2, ey: 24, ear: 0.8, ax: -8, ay: 4, b: -3 * s, gy: 1 }, 0.55);
      yield r.w8(rnd(520, 760));
      if (i === 3 && a.w && !a.w.dozes) spawn(dozesOff(r, a.w));
    }
    // Where was it?
    r.to(Object.assign({ gy: -3, oL: 0.6, oR: 0.6 }, HANDSDOWN), 0.6);
    yield r.w8(900);
    r.to({ oL: 0, oR: 0, c: 0.5, gy: 5, sy: 0.8, ear: -0.3 }, 0.4);
    for (let i = 0; i < 3; i++) {
      r.fx("z", { x: 60 + 22 * s, y: 34, vx: 5 * s, vy: -17, sway: 4, s: 0.9, life: 1.8 });
      yield r.w8(820);
    }
    startled(r, { sy: 1.04, gx: 6 * s, lx: 0, rx: 0, ear: 0.8 });
    yield r.w8(700);
    r.to({ oL: 0.8, oR: 0.8, sy: 1 });
    return a.w && a.w.dozes ? "asleep" : "nice";
  },
  // Two needles, a ball of wool, and it is done before anybody has got cold.
  *grandma(r, c, a, s) {
    const cols = pick([["#d96a7c", "#fbe3c8"], ["#5f8fc9", "#fdf0d8"], ["#6fa86a", "#f7dfa5"], ["#b07ac9", "#fde8f0"]]);
    s = yield* nearTo(r, a, 22);
    r.to({ gy: 6, gx: 0, oL: 0.6, oR: 0.6, sy: 0.96, c: 0.5 });
    for (let i = 0; i < 14; i++) {
      const u = i % 2;
      r.to({ ex: u ? -20 : -14, ey: u ? 34 : 28, ear: 0.9, ax: u ? 16 : 20, ay: u ? 28 : 34 }, 1.5);
      if (u) r.fx("bit", { x: 60 + rnd(-8, 8), y: 66, vx: rnd(-20, 20), vy: -30, g: 300, vr: 200, col: cols[i % 4 ? 0 : 1], s: 0.7, life: 0.4 });
      yield r.w8(85);
    }
    r.to(HANDSDOWN);
    return yield* putsOnIt(r, a, s, (g) => drawBobble(g, cols), 0.42);
  },
  // Whoever explains something to somebody else sees what is wrong with it. The other one does not have to say anything, and does not have to be anybody.
  *coder(r, c, a, s) {
    s = yield* nearTo(r, a, 18);
    r.to({ sy: 0.9, lx: -5, rx: 5, gx: 6 * s, gy: 3, oL: 0.7, oR: 0.7, brow: 0.25 }, 0.7);
    if (a.w) a.w.sees = [r.m.x, r.fl + 50];
    yield r.w8(600);
    for (let i = 0; i < 5 && holdsStill(a); i++) {
      r.to([{ ex: 14, ey: 8, ear: 0.9, ax: 0, ay: 0 }, { ax: -13, ay: -2, ex: 0, ey: 0 }, { ex: 10, ey: -10, ax: -9, ay: -10, ear: 1 }, { ex: -14, ey: 26, ax: 0, ay: 0, ear: 0.8 }][i % 4], 0.9);
      r.to({ b: (i % 2 ? 6 : 0) * s, gx: (i === 3 ? -4 : 6) * s, gy: i === 3 ? -5 : 2 });
      if (i === 2) r.fx("ask", { x: 60 + 20 * s, y: 4, vy: -14, s: 0.9, life: 0.8 });
      yield r.w8(rnd(420, 620));
    }
    // Wait.
    r.to(Object.assign({ oL: 0.5, oR: 1.2, gx: 0, gy: -3, b: 0, brow: 0.2 }, HANDSDOWN));
    yield r.w8(850);
    startled(r, { sy: 1.12, lx: 0, rx: 0, gy: -6, ear: 1.2, brow: 0, ex: 5, ey: -14 });
    r.fx("bang", { x: 60, y: 4, vy: -14, s: 1.2, life: 0.8 });
    r.burst("twinkle", 4, (i) => ({ x: 36 + 16 * i, y: 12 - 6 * (i % 2), vy: -8, s: 0.8, life: 0.6 }));
    yield r.w8(700);
    moved("joy", 0.4);
    moved("pride", 0.2);
    if (holdsStill(a)) {
      // Thank you!
      r.to(Object.assign({ sy: 0.97 }, TOUCHED, reaching(r, a.x() - s * a.half() * 0.3, a.top() + 5, s)));
      yield r.w8(320);
      for (let i = 0; i < 3; i++) {
        a.jolt(5);
        S.pat();
        r.to(reaching(r, a.x() - s * a.half() * 0.3, a.top() + (i % 2 ? 4 : 11), s), 1.2);
        yield r.w8(150);
      }
      if (a.w) {
        a.w.sees = null;
        getsToKnow(a.w, 0.12);
        yield* speaks(r, a.w);
      }
    }
    r.to(Object.assign({ sy: 1 }, HANDSDOWN));
    return "nice";
  },
  // Round and round with the wand, and what is on the floor is not on the floor any more.
  *wizard(r, c, a, s) {
    s = yield* nearTo(r, a, 58, { right: true });
    Object.assign(r.m, { ma: 0, lit: 0 });
    r.setProp("wand");
    yield r.w8(380);
    r.tw("lit", 0.9, 700);
    yield r.fn("ma", 1300, (p) => {
      const q = p * 14;
      r.m.ma = Math.sin(q) * 34;
      r.g.ex = 6 + Math.cos(q) * 9;
      r.g.ey = -6 + Math.sin(q) * 7;
      if (Math.random() < 0.25) r.fx("twinkle", { x: 98 + Math.sin(q) * 26, y: -8 + rnd(-10, 10), vx: rnd(-20, 20), vy: rnd(-10, 40), s: rnd(0.5, 1), life: 0.7 });
    }, lin);
    r.to({ b: 11 * s, sy: 0.94, ex: 6, ey: 4, brow: 0.5, gx: 7 * s }, 1.6);
    r.tw("ma", 60, 110);
    S.glide();
    yield r.w8(200);
    const stars = (n) => r.burst("twinkle", n, () => overIt(r, a, rnd(-1.2, 1.2) * a.half(), rnd(-40, 10), { vy: -12, s: rnd(0.6, 1.1), life: rnd(0.5, 0.9) }));
    stars(7);
    if (a.w && holdsStill(a)) {
      const w = a.w,
        x = w.x;
      w.dangles = w.wide = true;
      w.sees = null;
      const y0 = w.y;
      w.move = (q, dt) => {
        q.high2 = nears(q.high2 || 0, 1, 2.6, dt);
        w.y = y0 + (44 + Math.sin(w.age * 2.2) * 6) * q.high2;
        w.x = x + Math.sin(w.age * 1.3) * 9 * q.high2;
        w.rot = Math.sin(w.age * 1.7) * 13 * q.high2;
      };
      r.to({ b: 0, sy: 1.04, ex: 8, ey: -8, brow: 0, gy: -4, oL: 1.1, oR: 1.1 });
      for (let i = 0; i < 6; i++) {
        yield r.w8(400);
        stars(2);
      }
      // And down again. That is the difficult part.
      r.tw("ma", 0, 200);
      w.dangles = w.wide = false;
      w.high2 = 0;
      landsOn(r, w, 0);
      yield* until(r, () => !w.falls, 1500);
      w.on2 = undefined;
      r.burst("puff", 5, (i) => off(r, w, (i - 2) * 12, 6, { vx: (i - 2) * 24, vy: -16, s: 0.7, life: 0.6 }));
      if (trusts(w) < 0.3) yield* flinches(r, w, r.m.x);
      else delights(r, w);
    } else if (a.t && holdsStill(a)) {
      // It dances. One would not have thought that of it.
      r.to({ b: 0, sy: 1.03, brow: 0, oL: 1.2, oR: 1.2 });
      for (let i = 0; i < 9 && holdsStill(a); i++) {
        a.t.nudge(i % 2 ? 46 : -46);
        r.tw("ma", i % 2 ? 24 : -24, 200);
        r.to({ b: i % 2 ? 5 : -5 });
        if (i % 2) r.fx("note", overIt(r, a, rnd(-14, 14), 6, { vy: -24, sway: 5, s: 0.8, life: 1.1 }));
        stars(1);
        yield r.w8(230);
      }
    }
    r.tw("lit", 0, 300);
    r.to({ pr: 0, ex: 0, ey: 0, gy: 0, b: 0 });
    yield r.w8(260);
    r.setProp("");
    moved("pride", 0.25);
    glad(r, { gx: 5 * s });
    yield r.w8(400);
    return "nice";
  },
  // From up close one sees best. From up close.
  *pirate(r, c, a, s) {
    s = yield* nearTo(r, a, 74);
    const it = put(r, r.m.x + 14 * s, r.fl + 31, [80, 14, 80, 14], drawSpyglass, { d: s, n2: 0, k: 0.1 });
    it.move = () => {
      it.x = r.m.x + 14 * s + r.v.b * 0.4;
      it.y = r.fl + 31 * r.v.sy + 1;
      it.rot = -r.v.gy * 1.2 * s;
    };
    slide(r, it, "k", 1, 180);
    r.to(Object.assign({ gx: 4 * s, oL: s > 0 ? 0 : 1, oR: s > 0 ? 1 : 0, c: 0.4, b: 4 * s }, s > 0 ? { ex: 6, ey: 44, ear: 0.7 } : { ax: -6, ay: 40 }));
    yield r.w8(300);
    slide(r, it, "n2", 1, 380, spring2);
    S.pat();
    yield r.w8(500);
    for (const y of [-4, 3, 0]) {
      r.to({ gy: y });
      yield r.w8(420);
    }
    if (a.w && holdsStill(a)) {
      // Somebody else would like to have a look, too.
      const w = a.w;
      yield* gets(r, w, r.m.x + s * (84 + w.like2.nose[0] * w.k), 0.8);
      w.d = -s;
      w.sees = [r.m.x, r.fl + 34];
      yield r.w8(700);
      startled(r, { gx: 0, b: -9 * s, oL: 1.6, oR: 1.6 });
      startles(w);
      it.move = null;
      r.fx("bang", { x: 60, y: 4, vy: -14, s: 1, life: 0.6 });
      Object.assign(it, { g: 760, vy: 210, vx: 40 * s, vr: 260 * s, low: 5 });
      yield* backsOff(r, s, 30);
      yield r.w8(500);
      w.sees = null;
      r.to(Object.assign({ b: 0 }, HANDSDOWN, TOUCHED));
      delights(r, w);
      yield r.w8(600);
      it.leave(r);
      return "nice";
    }
    yield* nods(r, 2);
    slide(r, it, "n2", 0, 240);
    yield r.w8(260);
    slide(r, it, "k", 0.02, 160).then(() => { it.gone = true; });
    r.to(Object.assign({ oL: 1, oR: 1 }, HANDSDOWN));
    moved("wonder", 0.2);
    return "nice";
  },
  // Up there everything weighs a sixth. Down here only for somebody who believes in it.
  *astronaut(r, c, a, s) {
    s = yield* nearTo(r, a, 30);
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 0.86, gy: 3, oL: 0.9, oR: 0.9 });
      yield r.w8(260);
      r.to({ sy: 1.08, ax: -10, ay: -6, ex: 10, ey: -4, ear: 0.9, gy: -4, b: (i % 2 ? 5 : -5), lx: -3, rx: 3 }, 0.6);
      const up = r.fn("y", 1350, (p) => { r.m.y = (46 + 12 * i) * 4 * p * (1 - p); }, lin);
      if (a.w && holdsStill(a) && !a.w.like2.slow) {
        yield r.w8(240);
        a.w.sq = 0.85;
        // It has seen that, and it can do that, too.
        if (i) arc(r, a.w, a.w.x, r.base, 34 + 12 * i, 1000);
      }
      yield up;
      r.m.y = 0;
      dust(r, 2);
      r.kick({ sy: -1.6 });
      yield r.w8(120);
    }
    r.to(Object.assign({ lx: 0, rx: 0, sy: 1, b: 0 }, HANDSDOWN));
    if (a.t && holdsStill(a)) {
      // For a while it holds on to something that stays where it is.
      a.t.nudge(16 * s);
      r.to({ b: 9 * s, gx: 5 * s });
      yield r.w8(600);
    } else if (a.w && holdsStill(a)) delights(r, a.w);
    moved("joy", 0.25);
    r.to({ b: 0 });
    return "nice";
  },
  // Up you go!
  *hero(r, c, a, s) {
    s = yield* nearTo(r, a, 12);
    r.to(Object.assign({ sy: 0.88, oL: 0.8, oR: 0.8, brow: 0.3 }, reaching(r, a.x(), a.low() + 16, s)));
    yield r.w8(420);
    if (a.w && a.heavy < 0.9 && holdsStill(a)) {
      const w = a.w,
        tip = () => (s > 0 ? [97 + r.v.ex, 24 + r.v.ey] : [28 + r.v.ax, 35 + r.v.ay]),
        x0 = w.x,
        y0 = w.y;
      let q = 0;
      w.wide = w.dangles = true;
      w.move = (o, dt) => {
        q = Math.min(1, q + dt * 2.4);
        const [x, y] = tip(),
          f = clamp((110 - y) / 76, 0, 1.3);
        w.x = mix(x0, r.m.x + (x - 60) + r.v.b * f * f, ease(q));
        w.y = mix(y0, r.fl + r.m.y - r.y + (110 - y) * r.v.sy + 2, ease(q));
      };
      r.to({ sy: 1.1, [s > 0 ? "ex" : "ax"]: s > 0 ? -4 : 4, [s > 0 ? "ey" : "ay"]: s > 0 ? -20 : -22, ear: 1.25, b: -4 * s, gy: -4, brow: 0, oL: 0.85, oR: 0.85, c: -0.5, lx: -6, rx: 6 }, 0.7);
      yield r.w8(700);
      for (let i = 0; i < 5; i++) {
        r.fx("gust", { x: 60 - 90 * s, y: 30 + 12 * (i % 3), vx: 300 * s, vy: 0, s: 0.7, life: 0.35 });
        r.kick({ b: 14 * s });
        yield r.w8(260);
      }
      // Gently. That is what one is strong for.
      r.to(Object.assign({ sy: 0.9, lx: 0, rx: 0 }, reaching(r, r.m.x + 62 * s, r.fl + 12, s)), 0.6);
      yield r.w8(560);
      w.wide = w.dangles = false;
      landsOn(r, w, 30 * s);
      yield* until(r, () => !w.falls, 1200);
      w.on2 = undefined;
      delights(r, w);
      getsToKnow(w, 0.15);
      r.fx("heart", off(r, w, 0, 50 * w.k, { vy: -24, sway: 5, s: 0.8, life: 1.3 }));
    } else {
      // That one it leaves where it is, but nobody is going to touch it.
      r.to(HANDSDOWN);
      yield r.tw("turn", 2, 420);
      r.m.turn = 0;
      r.to({ sy: 1.12, lx: -8, rx: 8, gx: -6 * s, gy: -4, oL: 0.8, oR: 0.8, brow: 0.4, c: -0.4, ear: 0.9 });
      for (let i = 0; i < 6; i++) {
        r.fx("gust", { x: 60 + 90 * s, y: 30 + 14 * (i % 3), vx: -320 * s, vy: 0, s: 0.7, life: 0.35 });
        if (i % 2 && a.t) a.t.nudge(-9 * s);
        yield r.w8(250);
      }
    }
    r.to(Object.assign({ sy: 1, lx: 0, rx: 0, b: 0, brow: 0, gx: 4 * s, gy: 0 }, HANDSDOWN));
    r.proud = Clock.now;
    moved("pride", 0.35);
    yield r.w8(400);
    return "nice";
  },
  // A pinch of salt. Everything needs a pinch of salt.
  *chef(r, c, a, s) {
    s = yield* nearTo(r, a, 16);
    const over2 = (y) => reaching(r, a.x() - s * a.half() * 0.2, a.top() + 26 + y, s);
    r.to(Object.assign({ oL: 0.7, oR: 0.7, sy: 1.05, gy: 2 }, over2(0)));
    if (a.w) a.w.sees = [a.x(), a.top() + 60];
    yield r.w8(420);
    for (let i = 0; i < 9 && holdsStill(a); i++) {
      r.to(over2(i % 2 ? 6 : -3), 1.4);
      r.burst("grain", 3, () => overIt(r, a, rnd(-9, 9), 22, { vx: rnd(-12, 12), vy: rnd(10, 40), g: 300, s: rnd(0.7, 1), life: 0.5 }));
      yield r.w8(110);
    }
    r.to(Object.assign({}, HANDSDOWN, { ex: s > 0 ? -22 : 0, ey: s > 0 ? 38 : 0, ear: 0.8, ax: s > 0 ? 0 : 20, ay: s > 0 ? 0 : 36, gy: 5, oL: 0, oR: 0, c: 0.4 }));
    yield r.w8(650);
    r.to(Object.assign({ gy: -4, oL: 0.5, oR: 1.1 }, HANDSDOWN));
    yield r.w8(750);
    if (a.w && holdsStill(a)) {
      const w = a.w;
      w.sees = null;
      w.sqV = 3;
      yield r.w8(330);
      w.sqV = -5;
      r.burst("drop", 4, () => off(r, w, w.like2.nose[0] * w.k * w.d, w.like2.nose[1] * w.k, { vx: w.d * rnd(60, 170), vy: rnd(-60, 30), g: 420, s: 0.6, life: 0.5 }));
      S.crush();
      startled(r, { gx: 6 * s });
      yield r.w8(700);
      r.to({ bl: 0.5, gy: 4, oL: 0.9, oR: 0.9 });
      yield r.w8(500);
      r.to({ bl: 0 });
      return "nice";
    }
    // No. More.
    yield* shakesHead(r, 2);
    r.to(over2(0));
    yield r.w8(200);
    for (let i = 0; i < 4; i++) {
      r.to(over2(i % 2 ? 6 : -3), 1.4);
      r.burst("grain", 5, () => overIt(r, a, rnd(-9, 9), 22, { vx: rnd(-12, 12), vy: rnd(10, 40), g: 300, s: rnd(0.7, 1), life: 0.5 }));
      yield r.w8(110);
    }
    r.to(HANDSDOWN);
    glad(r, { gx: 4 * s });
    yield r.w8(500);
    return "nice";
  },
  // From its nose to its tail, very slowly. There is always something.
  *detective(r, c, a, s) {
    s = yield* nearTo(r, a, 24);
    Object.assign(r.m, { ma: 0, mx: 0, my: 0, big: 0, side: s });
    r.setProp("lens");
    yield r.w8(320);
    r.to({ ex: 6 * s, ey: 10, sy: 0.9, b: 14 * s, gx: 7 * s, gy: 5, oL: 0.8, oR: 0.9 });
    r.tw("big", 1, 420);
    for (let i = 0; i < 4 && holdsStill(a); i++) {
      r.to({ b: (13 + 5 * (i % 2)) * s, sy: 0.92 - 0.05 * i, gy: 2 + 2 * i });
      if (a.w) {
        // One does not feel well when one is looked at like that.
        a.w.sees = [r.m.x, r.fl + 40];
        slide(r, a.w, "x", a.w.x + 6 * s, 380);
      } else if (i === 2) a.jolt(5 * s);
      yield r.w8(rnd(480, 760));
    }
    r.kick({ ear: 10 });
    r.to({ sy: 1.04, b: 0, gx: 0, gy: -4, oL: 1.3, oR: 1.3, ear: 1 });
    r.fx("bang", { x: 60, y: 6, vy: -14, s: 1.1, life: 0.7 });
    yield r.w8(700);
    r.tw("big", 0, 300);
    r.to({ pr: 0, gx: 6 * s, oL: 0.6, oR: 1, ex: 0, ey: 0 });
    yield r.w8(250);
    r.setProp("");
    // It was the...
    if (a.w && holdsStill(a)) {
      a.w.d = s;
      a.w.sees = [a.w.x + 200 * s, a.w.y + 60];
      yield r.w8(700);
      a.w.sees = null;
      yield* nods(r, 2);
    } else yield* nods(r, 1);
    moved("wonder", 0.15);
    moved("pride", 0.15);
    r.to({ oL: 1, oR: 1 });
    return "nice";
  },
  // Somebody has tapped it on its shoulder. There is nobody there.
  *ninja(r, c, a, s) {
    s = yield* nearTo(r, a, 34);
    r.to({ sy: 0.8, gx: 7 * s, oL: 0.7, oR: 0.7 });
    yield r.w8(450);
    for (let i = 0; i < 2 && holdsStill(a); i++) {
      const smoke = () => r.burst("puff", 9, (j) => ({ x: 60 + (j - 4) * 9, y: 100 - 14 * (j % 4), vx: (j - 4) * 16, vy: rnd(-30, -6), s: rnd(0.9, 1.5), life: rnd(0.5, 0.8) }));
      smoke();
      yield r.w8(90);
      r.v.h = r.g.h = BELOW;
      r.w.h = 0;
      yield r.w8(260);
      s = Math.sign(a.x() - r.m.x) || 1;
      r.m.x = clamp(a.x() + s * (a.half() + 50), 46, r.U - 46);
      yield r.w8(140);
      smoke();
      r.v.h = r.g.h = 0;
      r.w.h = 0;
      s = -s;
      r.v.sy = 0.7;
      r.to(Object.assign({ sy: 0.95 }, reaching(r, a.x() - s * a.half() * 0.8, mix(a.low(), a.top(), 0.7), s)));
      yield r.w8(330);
      a.jolt(12 * s);
      S.pat();
      r.to(HANDSDOWN);
      if (a.w) {
        a.w.d = -s;
        a.w.sees = [r.m.x, r.fl + 60];
        startles(a.w);
      }
      yield r.w8(520);
    }
    // And now nobody has seen anything.
    r.to({ gx: 0, gy: -5, oL: 0.7, oR: 0.7, sy: 1 });
    r.fx("note", { x: 60 - 24 * s, y: 34, vx: -8 * s, vy: -22, sway: 5, s: 0.7, life: 1.2 });
    yield r.w8(900);
    if (a.w) a.w.sees = null;
    moved("joy", 0.2);
    return "nice";
  },
  // Everything has a price. It goes up while one looks at it.
  *economist(r, c, a, s) {
    s = yield* nearTo(r, a, 16);
    r.to({ gx: 6 * s, oL: 0.6, oR: 1.1, b: 6 * s, gy: 1 });
    yield r.w8(700);
    const it = put(r, r.m.x + 50 * s, r.fl + 60, [18, 44, 18, 8], drawTag2, { k: 0.1, crossed: 0 }),
      at3 = () => [a.x() - s * a.half() * 0.5, mix(a.low(), a.top(), 0.86) + 4];
    slide(r, it, "k", 0.8, 200, spring2);
    r.to(reaching(r, r.m.x + 58 * s, r.fl + 66, s));
    yield r.w8(300);
    yield arc(r, it, ...at3(), 12, 300);
    it.move = () => {
      if (!holdsStill(a)) return void it.leave(r);
      [it.x, it.y] = at3();
    };
    a.jolt(6 * s);
    r.to(Object.assign({ b: -4 * s, oL: 0.8, oR: 0.8 }, HANDSDOWN));
    yield r.w8(700);
    if (a.w) a.w.sees = [a.x() - 10 * s, a.w.y + 8];
    // Demand.
    startled(r, { gx: 6 * s });
    yield r.w8(400);
    r.to(reaching(r, ...at3(), s));
    yield r.w8(260);
    yield slide(r, it, "crossed", 1, 220);
    yield r.w8(200);
    slide(r, it, "k", 1.15, 260, spring2);
    slide(r, it, "crossed", 0, 60);
    r.fx("twinkle", at(r, it, { vy: -4, s: 1, life: 0.6 }));
    r.to(Object.assign({ sy: 1.07 }, TOUCHED, HANDSDOWN));
    yield r.w8(1000);
    it.move = null;
    Object.assign(it, { g: 420, vy: 60, vx: -20 * s, low: 38 });
    yield r.w8(700);
    it.leave(r);
    if (a.w) a.w.sees = null;
    moved("pride", 0.2);
    r.to({ sy: 1 });
    return "nice";
  },
  // The interesting thing about it is this. And this. And from that follows, as everybody can see...
  *professor(r, c, a, s) {
    s = yield* nearTo(r, a, 38);
    const it = put(r, a.x(), a.low(), [70, 10, 70, 160], drawChalk, { hi: a.top() - a.low(), wi: a.half() + 4, p2: 0, k: 1, wipes: 0 });
    it.exit = (o) => { o.until = o.age + 0.45; slide(r, o, "wipes", 1, 420); };
    r.to({ sy: 1.03, gx: 5 * s, oL: 0.9, oR: 0.9 });
    if (a.w) a.w.sees = [r.m.x, r.fl + 60];
    slide(r, it, "p2", 1, 3600, lin);
    for (let i = 0; i < 8 && holdsStill(a); i++) {
      const y = mix(a.low() + 10, a.top() + 14, ((i * 3) % 8) / 7);
      r.to(Object.assign({ b: (i % 2 ? 6 : 1) * s }, reaching(r, a.x() - s * (a.half() + 8), y, s)), 0.9);
      if (i === 4 && a.w && !a.w.dozes && Math.random() < 0.7) spawn(dozesOff(r, a.w));
      yield r.w8(450);
    }
    r.to(Object.assign({ gx: 0, gy: -4, b: 0, sy: 1.06, oL: 0, oR: 0, c: 0.4, ear: 0.9 }, HANDSDOWN));
    yield r.w8(900);
    r.to({ gx: 7 * s, gy: 2, oL: 1.1, oR: 1.1 });
    it.leave(r);
    yield r.w8(600);
    if (a.w && a.w.dozes) {
      // Is there a question?
      r.to({ oL: 0.7, oR: 0.7, brow: 0.2 });
      yield r.w8(700);
      r.to({ brow: 0 });
      return "asleep";
    }
    if (a.w) a.w.sees = null;
    moved("pride", 0.25);
    return "nice";
  },
  // One, two. One, two. And you, too.
  *centurion(r, c, a, s) {
    s = yield* nearTo(r, a, 40);
    r.to({ sy: 1.1, gx: 6 * s, gy: -2, oL: 1, oR: 1, brow: 0.4 });
    yield r.w8(600);
    for (let i = 0; i < 6; i++) {
      const l = i % 2;
      r.to({ lx: 0, rx: 0, ly: l ? -15 : 0, ry: l ? 0 : -15, sy: 1.08, b: l ? 3 : -3 }, 1.2);
      yield r.w8(150);
      r.to({ ly: 0, ry: 0 }, 1.8);
      yield r.w8(70);
      r.kick({ sy: -2 });
      S.pat();
      if (a.w && holdsStill(a) && !a.w.dozes && !a.w.like2.slow) {
        // It is always a little late.
        r.later(90 + 50 * i, () => {
          a.w.sqV = 3.4;
          if (a.w.like2.paws && !a.w.like2.flies) slide(r, a.w, "paw", l ? 0.7 : 0, 120);
        });
      } else if (a.t) a.jolt(i % 2 ? 7 : -7);
      yield r.w8(190);
    }
    if (a.w) slide(r, a.w, "paw", 0, 120);
    r.to({ b: 0, sy: 1.12 });
    yield r.w8(400);
    if (a.t) {
      // It stands guard over that now. For a whole while.
      yield r.tw("turn", 2, 420);
      r.m.turn = 0;
      r.to({ gx: -6 * s, sy: 1.12, brow: 0.3 });
      yield r.w8(1100);
      r.to({ gx: 6 * s });
      yield r.w8(400);
    } else if (holdsStill(a)) {
      a.w.sees = [r.m.x, r.fl + 70];
      a.w.sqV = 4;
      yield r.w8(500);
      a.w.sees = null;
      yield* nods(r, 1);
      delights(r, a.w);
    }
    r.to({ sy: 1, brow: 0, gy: 0 });
    moved("pride", 0.2);
    return "nice";
  },
  // The people wait. It thinks about it. The people wait.
  *caesar(r, c, a, s) {
    s = yield* nearTo(r, a, 30);
    r.to({ sy: 1.08, gx: 5 * s, gy: -2, oL: 0.55, oR: 0.55, b: -4 * s });
    if (a.w) a.w.sees = [r.m.x, r.fl + 80];
    yield r.w8(900);
    r.to({ ex: 14, ey: 14, ear: 0.95 }, 0.6);
    for (const y of [12, 18, 12, 20]) {
      r.to({ ey: y });
      yield r.w8(330);
    }
    // Up, of course.
    r.to({ ex: 9, ey: -20, ear: 1.25, oL: 0, oR: 0, c: -0.7, sy: 1.12 }, 1.2);
    r.burst("twinkle", 5, (i) => overIt(r, a, (i - 2) * 13, 10 + 6 * (i % 2), { vy: -9, s: 0.8, life: 0.7 }));
    a.jolt(6);
    if (a.w && holdsStill(a)) {
      delights(r, a.w);
      yield* speaks(r, a.w);
    }
    yield r.w8(700);
    r.to(HANDSDOWN);
    if (!holdsStill(a)) return "meh";
    // And a wreath.
    return yield* putsOnIt(r, a, s, (g) => drawHat(g, "laurel", 0), 0.52);
  },
  // Why? And why is that so? And if it is so, why?
  *socrates(r, c, a, s) {
    s = yield* nearTo(r, a, 20);
    const w = a.w && holdsStill(a) ? a.w : null;
    if (w) w.sees = [r.m.x, r.fl + 60];
    for (let i = 0; i < 4 && holdsStill(a); i++) {
      r.to({ gx: 6 * s, gy: 1, b: (3 + 4 * i) * s, oL: 0.8 + 0.1 * i, oR: 1.1 + 0.1 * i, ex: s > 0 ? 10 : 0, ey: s > 0 ? 2 : 0, ax: s > 0 ? 0 : -10, ear: 0.9 });
      r.fx("ask", { x: 60 + 30 * s, y: 8 - 4 * i, vx: 6 * s, vy: -14, s: 0.8 + 0.1 * i, life: 0.8 });
      yield r.w8(700);
      r.to(HANDSDOWN);
      if (w && !w.dozes) {
        slide(r, w, "rot", (i % 2 ? 8 : -8) * w.d, 220);
        r.fx("ask", off(r, w, 0, headAt(w)[1] - w.y + 8, { vy: -14, s: 0.6, life: 0.8 }));
      }
      yield r.w8(560);
    }
    if (w) {
      slide(r, w, "rot", 0, 180);
      yield r.w8(400);
      if (Math.random() < 0.5) {
        // It knows. It has known all the time.
        r.fx("bang", off(r, w, 0, headAt(w)[1] - w.y + 10, { vy: -14, s: 1, life: 0.7 }));
        yield* speaks(r, w, 2);
        startled(r, { gx: 7 * s, ear: 1.2 });
        yield r.w8(800);
        yield* nods(r, 3);
        moved("wonder", 0.5);
        w.sees = null;
        return "nice";
      }
      w.sees = null;
      yield* dozesOff(r, w);
      r.to({ gx: 0, gy: -3, oL: 0.7, oR: 0.7 });
      yield r.w8(900);
      return "asleep";
    }
    // Silence. That is an answer as well, and a good one.
    r.to({ gx: 0, gy: -5, b: 0, oL: 0.6, oR: 0.6, sy: 1.02 }, 0.6);
    yield r.w8(1200);
    yield* nods(r, 3);
    moved("wonder", 0.2);
    return "nice";
  },
  // It has rubbed its feet on the floor. That is enough for somebody like it.
  *zeus(r, c, a, s) {
    s = yield* nearTo(r, a, 24);
    r.to({ gx: 5 * s, gy: 3, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 9; i++) {
      r.to({ lx: i % 2 ? -8 : 4, rx: i % 2 ? 4 : -8 }, 1.4);
      r.fx("spark", { x: 60 + rnd(-24, 24), y: 106, vx: rnd(-40, 40), vy: rnd(-40, -10), s: 0.6, life: 0.3 });
      yield r.w8(80);
    }
    r.to({ lx: 0, rx: 0, ear: 1.25, sy: 1.08 });
    yield r.w8(250);
    r.to(Object.assign({ oL: 1.1, oR: 1.1 }, reaching(r, a.x() - s * a.half() * 0.8, mix(a.low(), a.top(), 0.6), s)), 0.7);
    yield r.w8(380);
    r.burst("spark", 8, () => overIt(r, a, -s * a.half() * 0.8 + rnd(-6, 6), -(a.top() - a.low()) * 0.4, { vx: rnd(-90, 90), vy: rnd(-90, 60), s: rnd(0.8, 1.2), life: 0.4 }));
    r.fx("bang", overIt(r, a, 0, 14, { vy: -14, s: 0.9, life: 0.5 }));
    S.crush();
    a.jolt(34 * s);
    startled(r, {});
    r.to(HANDSDOWN);
    if (a.w && holdsStill(a)) {
      const w = a.w;
      startles(w);
      w.ear = 22;
      w.wide = true;
      for (let i = 0; i < 9; i++) {
        w.shake = 3;
        w.sq = i % 2 ? 1.12 : 1.04;
        r.fx("spark", off(r, w, rnd(-20, 20), rnd(10, 44), { vx: rnd(-40, 40), vy: rnd(-50, 10), s: 0.6, life: 0.3 }));
        yield r.w8(100);
      }
      w.wide = false;
      for (let i = 0; i < 6; i++) {
        slide(r, w, "rot", i % 2 ? 6 : -6, 45);
        yield r.w8(50);
      }
      slide(r, w, "rot", 0, 60);
      if (trusts(w) > 0.35) {
        yield* hasALaugh(r, 5);
        delights(r, w);
        return "nice";
      }
      r.to({ bl: 0.6, gy: 4 });
      yield r.w8(800);
      r.to({ bl: 0 });
      return "shy";
    }
    if (a.t && holdsStill(a)) {
      // It glows. So that is what it is good for.
      const t = a.t;
      Object.assign(t, { glow: 1, tone: "#ffe27a", far: 150 });
      yield slide(r, t, "glow", 46, 260, spring2);
      r.to({ gx: 6 * s, oL: 1.3, oR: 1.3, ear: 0.9 });
      yield r.w8(1500);
      yield slide(r, t, "glow", 0, 500);
      t.glow = 0;
      moved("wonder", 0.3);
    }
    return "nice";
  },
  // From the side, one corner to the front and one to the back. Everybody can do that, one only has to want to.
  *pharaoh(r, c, a, s) {
    s = yield* nearTo(r, a, 38);
    const cat2 = a.w && a.w.folk === "cat";
    if (cat2) {
      // In front of a cat even somebody like that goes down on their knees.
      startled(r, { gx: 6 * s });
      yield r.w8(600);
      for (let i = 0; i < 2; i++) {
        r.to({ sy: 0.72, b: 17 * s, gy: 7, oL: 0, oR: 0, c: 0.5, ax: s < 0 ? -10 : 0, ay: s < 0 ? 34 : 0, ex: s > 0 ? 8 : 0, ey: s > 0 ? 46 : 0, ear: s > 0 ? 0.9 : 0 }, 0.6);
        yield r.w8(900);
        r.to(Object.assign({ sy: 1, b: 0, oL: 0.8, oR: 0.8, gy: 0 }, HANDSDOWN), 0.6);
        yield r.w8(400);
      }
      if (holdsStill(a)) {
        // It takes that as what is due to it.
        a.w.d = -s;
        settlesDown(a.w);
        a.w.sees = [a.w.x - 200 * s, a.w.y + 90];
        slide(r, a.w, "lid", 0.5, 200);
        yield r.w8(900);
        a.w.sees = null;
        getsToKnow(a.w, 0.2);
      }
      return "nice";
    }
    for (let i = 0; i < 3 && holdsStill(a); i++) {
      const u = i % 2 ? -1 : 1;
      r.to({ gx: 8 * u, ex: u > 0 ? 15 : -6, ey: u > 0 ? 12 : -10, ear: 1, ax: u > 0 ? -2 : -14, ay: u > 0 ? -10 : 10, sy: 1.05, b: 0 }, 0.9);
      if (a.w && !a.w.like2.slow) {
        yield r.w8(260);
        a.w.d = u;
        a.w.sq = 1.1;
        if (a.w.like2.paws && !a.w.like2.flies) slide(r, a.w, "paw", 0.8, 160);
      } else if (a.t) a.jolt(8 * u);
      yield r.w8(620);
      yield r.tw("x", clamp(r.m.x + 9 * u, r.lo, r.hi), 160);
      yield r.w8(160);
    }
    if (a.w) {
      slide(r, a.w, "paw", 0, 160);
      a.w.d = -s;
      delights(r, a.w);
    }
    r.to(Object.assign({ gx: 0, sy: 1 }, HANDSDOWN));
    glad(r);
    moved("pride", 0.2);
    yield r.w8(400);
    return "nice";
  },
};
// The hats that one can put on somebody else. The others are hair.
const LENDS = new Set(["cowboy", "wizard", "pirate", "cap", "toque", "tweed", "galea", "nemes", "tocco", "band", "antenna", "santa", "party", "witch"]);
ANSWERS.ownWay = { fits: (c, v) => (KNACKS[dressed.name] && !c.knack && c.out !== "asleep" && c.out !== "oops" ? 1.6 + v.pride : 0), *does(r, c) {
  c.knack = true;
  c.eyes.ends();
  const out = yield* KNACKS[dressed.name](r, c, aimW(c.w), wayTo(r, c.w));
  r.to(Object.assign({ oL: 1, oR: 1, brow: 0, sy: 1, gy: 0, t: 0, bl: 0, b: 0, lx: 0, rx: 0, c: 0.5 }, HANDSDOWN));
  c.eyes = follows2(r, c.w, CALMLY);
  return out || "nice";
} };
// One like its own, only smaller.
ANSWERS.lendsHat = { fits: (c, v) => (LENDS.has(c.wears) && !c.hat && c.out !== "asleep" && c.out !== "oops" && !c.w.dozes ? 0.5 + 0.7 * v.fond + 0.5 * v.joy : 0), *does(r, c) {
  const kind = c.wears;
  c.hat = true;
  c.eyes.ends();
  const out = yield* putsOnIt(r, aimW(c.w), wayTo(r, c.w), (g) => drawHat(g, kind, 0), 0.5);
  c.eyes = follows2(r, c.w, TOUCHED);
  return out;
} };
TINKERS.ownWay = { fits: (c, v) => (KNACKS[dressed.name] ? 1.2 + v.pride * 0.6 : 0), *does(r, c) {
  return yield* KNACKS[dressed.name](r, c, aimT(c.t), wayTo(r, c.t));
} };
