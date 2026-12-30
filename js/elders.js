// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More scenes for grandpa, and for grandma.

// ---- the rocking chair ----

function drawChair(g, a) {
  g.turn(a.tip, 0, 0);
  const W = "#9a6b48";
  // The far side first.
  tube(g, "M-20 -4L-24 -40M32 -4L33 -40", 3.2, "#74503a", 0.7);
  tube(g, "M-46 -10Q-30 1 0 1Q30 1 46 -10", 4.4, W, 0.9);
  // The back: turned posts, spindles, and a rail with a curve.
  for (let i = 0; i < 4; i++) tube(g, `M${f1(-28 + i * 1.6)} -24Q${f1(-34 + i * 1.4)} -52 ${f1(-36 + i * 1.6)} -78`, 1.7, "#b58860", 0.5);
  tube(g, "M-25 -2Q-28 -40 -37 -86", 4.4, W, 0.9);
  solid(g, "M-42 -90Q-36 -94 -30 -88L-27 -78Q-33 -80 -39 -77Z", W, 1.6, 0.9);
  tube(g, "M27 -2L30 -42", 4.2, W, 0.9);
  for (const y of [-12, -30]) knob(g, 28.4 + (y < -20 ? 1 : 0), y, 3, 2, W, 0.8, 0.7);
  tube(g, "M-26 -10L28 -10", 2.2, "#b58860", 0.6);
  tube(g, "M-30 -44Q0 -48 35 -43", 4, "#ad7f59", 0.8);
  solid(g, "M-31 -23Q0 -28 32 -23L31 -17H-29Z", W, 1.8, 0.9);
  // A cushion.
  solid(g, "M-29 -23Q-31 -29 -24 -29Q0 -33 25 -29Q31 -29 29 -23Q0 -21 -29 -23Z", "#a9655c", 2.4, 0.8);
  g.path("M-20 -26Q0 -29 20 -26", "", "#7a4640", 0.8, 0.5);
}
// Tab and the chair are one, for as long as that lasts.
function* rocks(r, ch, ms, wide, speed, more) {
  const x0 = ch.x,
    from = ch.far2 || 0;
  yield r.fn("rock", ms, (p) => {
    ch.ph += 0.016 * speed;
    // From however far it was swinging to how far it should.
    ch.far2 = mix(from, typeof wide === "function" ? wide(p) : wide, Math.min(1, (p * ms) / 500));
    const q = Math.sin(ch.ph) * ch.far2;
    ch.tip = q;
    r.m.x = ch.x + q * 1.1;
    r.m.spin = q * 0.9;
    r.m.y = 14 + Math.abs(q) * 0.1;
    if (more) more(p, x0);
  }, lin);
}
const offChair = (r) => {
  r.m.spin = 0;
  r.m.y = 0;
};
ENDS.rocking = {
  // There was a tail behind it.
  *cat(r, d, ch) {
    const c = cat(r, edgeOf(r, -d), r.base, { d, joy: true });
    slide(r, c, "x", ch.x - 74 * d, 1600);
    yield* rocks(r, ch, 1700, 7, 2.6);
    yield* rocks(r, ch, 1500, (p) => 7 + 6 * p, 3);
    // Right on it.
    c.joy = false;
    c.wide = true;
    c.flat = 1;
    c.earV = -300;
    S.crush();
    Object.assign(c, { g: 900, vy: 620, vx: 190 * d, vr: 520 * d, low: 0 });
    c.landed = (a) => { a.rot = 0; };
    r.burst("crack", 3, (i) => at(r, c, { x: 60 + c.x - r.m.x + (i - 1) * 22, y: 70, vx: (i - 1) * 60, vy: -60, rot: i * 70, s: 1.1, life: 0.5 }));
    startled(r);
    // Over the chair, and onto the cap.
    yield arc(r, c, r.m.x - 8, r.fl + 98, 60, 520);
    Object.assign(c, { g: 0, vx: 0, vy: 0, vr: 0, rot: 0 });
    r.kick({ sy: -5 });
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 60 : -60 });
      laughs(r, at(r, c, { y: 110 - c.y - r.oy() - 60, s: 0.8 }), 27);
      yield r.w8(170);
    }
    c.move = (a) => {
      a.x = r.m.x - 8;
      a.y = r.fl + r.m.y - r.y + 92;
    };
    r.to({ gy: -8, oL: 0.8, oR: 0.8, brow: 0.6 });
    yield r.w8(900);
    c.joy = true;
    c.wide = false;
    c.flat = 0;
    r.burst("heart", 2, (i) => ({ x: 46 + i * 20, y: -40, vy: -24, sway: 5, s: 0.7, life: 1.1 }));
    // It stays, then. Nobody asked the chair.
    r.to({ brow: 0, oL: 0.4, oR: 0.4, gy: 0 });
    yield* rocks(r, ch, 2600, 5, 1.9);
    offChair(r);
    c.move = null;
    glad(r);
    Object.assign(c, { g: 800, vy: 160, vx: 130 * d, low: 0 });
    c.landed = null;
    yield r.w8(700);
    c.goesOff(d);
  },
  // Asleep, and on its way.
  *walks(r, d, ch) {
    r.to({ oL: 0.3, oR: 0.3, b: 4 }, 0.5);
    yield* rocks(r, ch, 1500, 6, 2.4);
    r.to({ oL: 0, oR: 0, c: 0.6 }, 0.5);
    for (let i = 0; i < 4; i++) {
      zzz(r);
      const to = clamp(ch.x + 56 * d, 70, r.U - 70),
        from = ch.x;
      yield* rocks(r, ch, 950, 9 + i, 3.4, (p) => {
        ch.x = mix(from, to, ease(p));
      });
      S.step(i % 2);
    }
    const w = put(r, ch.x + 108 * d, r.base, [26, 4, 26, 110], (g) => {
      const C = "#d8505f",
        K = "#8e2f3f";
      solid(g, "M-18.6 0L-17 -8H17L18.6 0Z", "#4a3a48", 1.4, 0.9);
      solid(g, "M-15.6 -7V-72H15.6V-7Z", C, 4.4, 0.95);
      g.path("M-10.6 -66V-30", "", "#ff9aa2", 2.4, 0.6);
      // Somebody has been in a hurry.
      g.save();
      g.turn(-13, 0, -52);
      solid(g, "M-7 -62H8V-50H-7Z", "#fbf8f0", 1, 0.8);
      g.path("M-7 -62L0.6 -56L8 -62", "", "#b9b1a0", 1.2, 1);
      g.restore();
      solid(g, "M-11 -53H11V-46.6H-11Z", K, 0.8, 0.9);
      g.path("M-8.6 -51.2H8.6", "", "#2f1620", 2.6, 1);
      solid(g, "M-7 -40H7V-28H-7Z", "#f3e7cf", 1, 0.8);
      g.path("M-4.4 -36.4H4.4M-4.4 -33.8H4.4M-4.4 -31.2H1.6", "", "#b39a78", 1.1, 1);
      knob(g, 10.4, -34, 1.7, 1.7, "#ffcf5a", 0.5, 0.7);
      g.path("M-15 -20H15", "", K, 1.6, 0.6);
      // Its cap has been painted so often that it does not come off.
      solid(g, "M-18.6 -70.6C-20 -76 -17 -78 -14.6 -78.6C-13 -88 -6 -92 0 -92C6 -92 13 -88 14.6 -78.6C17 -78 20 -76 18.6 -70.6Z", C, 3, 0.95);
      g.path("M-13.6 -78.4H13.6", "", K, 1.4, 0.6);
      g.path("M-8.6 -82Q-6.6 -87 -2 -88.6", "", "#ff9aa2", 2, 0.7);
    });
    grows(r, w, 260);
    const from = ch.x;
    yield* rocks(r, ch, 700, 13, 4, (p) => { ch.x = mix(from, w.x - 62 * d, p); });
    // The post is where it has always been.
    S.crush();
    w.shake = 6;
    slide(r, w, "rot", 10 * d, 120).then(() => slide(r, w, "rot", 0, 400, spring2));
    r.burst("twinkle", 4, () => at(r, w, { y: 30, vx: rnd(-80, 80), vy: rnd(-80, 0), s: 1, life: 0.6 }));
    for (let i = 0; i < 4; i++) r.fx("flake", at(r, w, { y: 60, vx: -rnd(40, 140) * d, vy: rnd(-160, -60), g: 240, s: 1, life: 1.2 }));
    startled(r, { b: -12 * d });
    yield r.w8(700);
    yield* looksAround(r);
    // Good morning. It lifts its cap.
    r.hat.vy = -90;
    r.to({ b: 8 * d, gx: 6 * d, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    offChair(r);
    w.leave(r);
  },
  // Now with some swing.
  *over(r, d, ch) {
    open(r, { ear: 0.8 });
    r.fx("note", { x: 80, y: 20, vy: -26, sway: 5, s: 1, life: 1.2 });
    glad(r);
    yield* rocks(r, ch, 2800, (p) => 8 + 26 * p, 4.6, () => {
      if (Math.random() < 0.06) r.fx("note", { x: rnd(20, 100), y: 10, vy: -30, sway: 5, s: 0.8, life: 0.9 });
    });
    startled(r);
    const s = Math.sin(ch.ph) > 0 ? 1 : -1,
      a = ch.tip,
      x0 = r.m.x;
    yield r.fn("rock", 620, (p) => {
      ch.tip = mix(a, 62 * s, p * p);
      r.m.spin = mix(a, 70 * s, p * p);
      r.m.x = mix(x0, x0 + 34 * s, p);
      r.m.y = 14 + 20 * Math.sin(p * Math.PI);
    }, lin);
    S.crush();
    r.burst("dust", 6, (i) => ({ x: 60 + (i - 3) * 18, y: 106, vx: (i - 3) * 40, vy: -30, s: 1.1, life: 0.7 }));
    // Rolls on alone.
    const x1 = r.m.x;
    yield r.fn("rock", 900, (p) => {
      r.m.spin = mix(70 * s, 360 * s, p);
      r.m.x = clamp(x1 + 90 * s * p, 60, r.U - 60);
      r.m.y = 14 * (1 - p) + Math.abs(Math.sin(p * 9)) * 8;
    }, out);
    offChair(r);
    r.to({ orb: 1, oL: 0.6, oR: 0.6, sy: 0.9 });
    yield r.w8(1000);
    r.to({ orb: 0, sy: 1 });
    // Again!
    glad(r, { ear: 1 });
    yield* hops(r, 2, 170);
  },
};
CLIPS.rocking = function* (r) {
  const d = yield* stage(r, 320),
    ch = put(r, r.m.x, r.base, [110, 30, 110, 120], drawChair, { tip: 0, ph: 0, back: true });
  ch.k = 0.01;
  r.jump(200);
  yield slide(r, ch, "k", 1, 260, spring2);
  yield r.tw("y", 14, 160);
  r.kick({ sy: -4 });
  r.fx("steam", { x: 40, y: 88, vx: -20, vy: -14, s: 0.9, life: 1 });
  r.to({ oL: 0.6, oR: 0.6, c: 0.6 });
  yield* rocks(r, ch, 2600, 6, 2.3);
  yield* ends(r, "rocking", d, ch);
  ch.leave(r);
  r.tws.delete("rock");
  if (r.m.y) yield r.tw("y", 0, 160);
  rest(r);
};

// ---- fishing ----

PROP.rod = {
  at: "fix",
  o: [60, 100],
  p(g, m) {
    g.move(60 + 30 * m.side, 94);
    g.size(m.side, 1);
    g.turn(m.ma, 0, 0);
    g.path("M-14 12L4 -4", "", "#5e3a1e", 5.4, 1);
    g.path(`M4 -4Q${f1(34)} ${f1(-40 + m.my)} 62 ${f1(-48 + m.my * 1.8)}`, "", "#a9744a", 2.8, 1);
    g.oval(-4, 4, 4, 4, "#c3cbe0", "#5c6480", 1.5, 1);
  },
};
THINGS.rod = { c: [80, 80], low: 6, ends: { bounce: 3, boomerang: 1 } };
COLORS.rod = ["#a9744a"];
// A round hole in the ice, or whatever it is that this desktop rests on.
function drawPond(g, a) {
  const t = a.age;
  solid(g, "M-43 0Q-44 -6 -28 -7.4Q0 -10 26 -7.6Q44 -6 43 0Q40 6.6 18 7.4Q-10 9 -30 6.6Q-42 5 -43 0Z", "#9c8a6a", 1.4, 0.8);
  g.path("M-39 0Q-39 -4.6 -26 -5.8Q0 -8 24 -6Q39 -4.6 39 0Q37 5 17 5.8Q-10 7 -28 5Q-38 4 -39 0Z", "#3f6f86", "", 0, 1);
  g.path("M-37 -1Q-30 -4.6 -8 -5.6Q12 -6.6 28 -4.6Q10 -3 -6 -2.4Q-26 -1.6 -37 -1Z", "#8fb9c6", "", 0, 0.65);
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.35 + i / 3) % 1;
    g.oval(-6 + i * 9, 0.6, 3 + 15 * q, 0.6 + 2.8 * q, "", "#cfe6ea", 0.9, 0.7 * (1 - q));
  }
  for (const [x, y, s] of [[-26, 2.6, 6], [27, -1.6, 5]]) {
    const b = Math.sin(t * 1.7 + x) * 0.4;
    solid(g, `M${x} ${f1(y + b)}L${x + s} ${f1(y - 1 + b)}Q${x + s * 0.7} ${f1(y - 3 + b)} ${x} ${f1(y - 2.8 + b)}Q${x - s} ${f1(y - 2 + b)} ${x - s} ${f1(y + b)}Q${x - s * 0.6} ${f1(y + 2 + b)} ${x} ${f1(y + 2 + b)}Q${x + s * 0.6} ${f1(y + 1.8 + b)} ${x} ${f1(y + b)}Z`, LEAF2, 0.8, 0.6);
  }
  for (const [x, h] of [[-37, 24], [-34, 18], [-40, 16], [38, 20], [41, 14]]) {
    const w = Math.sin(t * 1.3 + x) * 1.6;
    g.path(`M${x} 0Q${f1(x + w * 0.3)} ${-h * 0.5} ${f1(x + w)} ${-h}`, "", LEAF2, 1.6, 1);
    if (h > 17) tube(g, `M${f1(x + w * 0.96)} ${-h + 1}L${f1(x + w * 1.1)} ${-h - 6}`, 2.4, "#6b4a36", 0.5);
  }
}
// From the tip of the rod to what hangs on it.
class FishLine extends Actor {
  constructor(r, x) {
    super(x, r.base);
    this.bob = 0; // how deep the float is
    this.up = 0; // how far the catch has come out of the water
    this.what = null;
    this.calm = true;
    this.back = false;
  }
  size() {
    return [110, 56, 110, 190 + this.up];
  }
  paint(g, r) {
    const s = r.m.side,
      tx = r.m.x + (30 + 62) * s - this.x,
      ty = -(r.fl + r.m.y - r.y - r.base) - 16 - 48 + r.m.my * 1.8;
    const y = -6 - this.up + this.bob * 9 + Math.sin(this.age * 2.4) * 1.4;
    g.path(`M${f1(tx)} ${f1(ty)}Q${f1(tx * 0.4)} ${f1((ty + y) / 2 + 14)} 0 ${f1(y)}`, "", "#dfe5f5", 1.3, 0.95);
    if (this.what) {
      g.save();
      g.move(0, y);
      this.what(g, this);
      g.restore();
    } else if (this.bob < 1) {
      g.oval(0, y, 5, 5, "#e5405e", "#9c2236", 1.4, 1);
      g.path(`M-5 ${f1(y)}Q0 ${f1(y - 7)} 5 ${f1(y)}Z`, WH, "", 0, 1);
    }
  }
}
function drawFish(g, t, col = "#8fa9bd", dark = "#4a6478") {
  // Hangs by its mouth, and bends from the middle to the tail.
  const w = Math.sin(t * 22),
    b = (y) => w * ((y / 44) ** 2) * 9,
    X = (x, y) => `${f1(x + b(y))} ${y}`;
  g.turn(w * 8, 0, 0);
  solid(g, `M${X(-2, 42)}Q${X(-8, 52)} ${X(-12, 58)}Q${X(-3, 55)} ${X(0, 52)}Q${X(3, 55)} ${X(12, 58)}Q${X(8, 52)} ${X(2, 42)}Z`, dark, 1, 0.8);
  solid(g, `M${X(9, 16)}Q${X(18, 22)} ${X(15, 32)}L${X(7, 33)}Z`, dark, 1, 0.7);
  solid(g, `M0 -1Q${X(4, 1)} ${X(8, 10)}C${X(13, 22)} ${X(9, 36)} ${X(2, 45)}H${f1(-2 + b(45))}C${X(-10, 36)} ${X(-12, 22)} ${X(-8, 10)}Q${X(-4, 1)} 0 -1Z`, col, 3, 0.9);
  g.path(`M${X(-3, 3)}Q${X(-9, 14)} ${X(-8, 26)}Q${X(-6, 36)} ${X(-1, 43)}Q${X(-3, 24)} ${X(-3, 3)}Z`, "#e8e4d6", "", 0, 0.75);
  let d = "";
  for (let r = 0; r < 6; r++) for (let i = 0; i < 3; i++) d += `M${X(-1 + i * 3.4 - (r % 2) * 1.6, 17 + r * 4)}Q${X(0.8 + i * 3.4 - (r % 2) * 1.6, 19.4 + r * 4)} ${X(2.6 + i * 3.4 - (r % 2) * 1.6, 17 + r * 4)}`;
  g.path(d, "", dark, 0.7, 0.55);
  g.path(`M${X(-7, 13)}Q${X(0, 16.6)} ${X(7, 12)}`, "", dark, 1.1, 0.7);
  solid(g, `M${X(1, 18)}Q${X(9 + w * 2, 21)} ${X(8 + w * 3, 28)}Q${X(3, 26)} ${X(1, 18)}Z`, dark, 0.8, 0.5);
  g.oval(2.6 + b(8), 8, 2.6, 2.6, "#efe6c4", dark, 0.6, 1);
  g.oval(2.6 + b(8), 8, 1.4, 1.5, INK, "", 0, 1);
}
const splashAt = (r, x, n, k = 1) => r.burst("drop", n, () => ({ x: 60 + x - r.m.x + rnd(-22, 22), y: 110 - r.base - r.oy() - 4, vx: rnd(-130, 130) * k, vy: rnd(-300, -120) * k, g: 720, s: rnd(0.7, 1.3), life: rnd(0.5, 0.9) }));
function* reels(r, l, d, to, ms) {
  for (let i = 0; i < 4; i++) {
    r.to({ b: -12 * d, sy: 0.94 });
    r.tw("my", 18, 120);
    slide(r, l, "up", to * ((i + 1) / 4), ms / 4);
    yield r.w8(ms / 5);
    r.to({ b: 2 * d });
    r.tw("my", 4, 120);
    yield r.w8(ms / 10);
  }
}
ENDS.fishing = {
  // It goes in. Something comes out.
  *pulled(r, d, l, pond) {
    startled(r, { gx: 6 * d });
    r.tw("my", 30, 200);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: 40 * d });
      r.tw("x", r.m.x + (i % 2 ? -4 : 10) * d, 120);
      splashAt(r, l.x, 2, 0.6);
      yield r.w8(170);
    }
    r.to({ b: 22 * d, ear: 1.2 });
    const x0 = r.m.x;
    l.what = () => {};
    yield r.fn("path", 420, (p) => {
      r.m.x = mix(x0, l.x, p);
      r.m.y = Math.sin(p * Math.PI) * 70;
      r.m.spin = 150 * d * p;
      // From here on the pond is in front of it.
      if (p > 0.5) r.sink = r.base + 3;
    }, lin);
    splashAt(r, l.x, 14, 1.2);
    S.crush();
    r.setProp("");
    l.gone = true;
    // Head first, and nothing is left to be seen of it.
    r.tw("spin", 180 * d, 200);
    r.tw("qx", 0.8, 200);
    yield r.fn("path", 230, (p) => { r.m.y = -150 * p; }, lin);
    splashAt(r, l.x, 7, 0.8);
    r.v.h = r.g.h = 150;
    r.m.y = r.m.spin = 0;
    r.m.qx = 1;
    for (let i = 0; i < 5; i++) {
      r.burst("bubble", 2, () => ({ x: 60 + rnd(-18, 18), y: 104, vy: -26, sway: 4, s: rnd(0.6, 1), life: 0.9 }));
      yield r.w8(330);
    }
    // Back, and not alone.
    splashAt(r, l.x, 12);
    const f = put(r, l.x, r.base + 60, [40, 30, 40, 70], (g, a) => {
      g.turn(-90, 0, 0);
      g.size(0.8, 0.8);
      drawFish(g, a.age, "#ffb35c", "#b8671e");
    });
    r.to({ h: 0, sy: 1.1 });
    r.jump(380);
    f.move = (a) => {
      a.x = r.m.x - 6;
      a.y = r.fl + r.m.y - r.y + 92 - r.v.h;
    };
    r.tw("x", clamp(l.x - 84 * d, r.lo, r.hi), 620, lin);
    yield r.w8(330);
    r.sink = null;
    yield r.w8(450);
    bored(r, { sy: 0.9 });
    for (let i = 0; i < 4; i++) {
      r.burst("drop", 2, () => ({ x: rnd(26, 94), y: rnd(60, 100), vx: rnd(-20, 20), vy: 20, g: 420, s: 0.7, life: 0.5 }));
      yield r.w8(230);
    }
    r.to({ gy: -8, oL: 1, oR: 1 });
    yield r.w8(600);
    // It kisses it good-bye with its tail.
    r.burst("heart", 1, () => ({ x: 50, y: -20, vy: -24, s: 0.8, life: 0.9 }));
    f.move = null;
    r.kick({ b: -70 * d });
    yield arc(r, f, pond.x, r.base, 90, 620);
    f.gone = true;
    splashAt(r, pond.x, 8, 0.8);
    yield* shakesHead(r, 4);
  },
  // Everybody catches one of these.
  *boot(r, d, l) {
    l.what = (g, a) => {
      g.turn(Math.sin(a.age * 3) * 10, 0, 0);
      g.path("M-8 4Q-9 0 0 0Q9 0 8 4L7 24Q8 30 20 33Q25 35 24 42H-9Z", "#7a5a3a", "#3f2c1a", 2, 1);
      g.path("M-9 42H24", "", "#3f2c1a", 4, 1);
      g.path("M-2 8L6 11M-2 14L6 17M-2 20L6 23", "", "#f0dcae", 1.6, 1);
    };
    yield* reels(r, l, d, 64, 1200);
    splashAt(r, l.x, 6, 0.7);
    bored(r, { gx: 6 * d, b: 0 });
    yield r.w8(900);
    // Is there something in it?
    r.to({ b: 9 * d, gy: 1 });
    yield r.w8(500);
    const m = put(r, l.x, r.base + 66, [34, 4, 34, 46], (g, a) => {
      const C = "#f0744a",
        K = "#b8452a",
        u = a.claw * 5;
      for (const s of [-1, 1]) {
        tube(g, `M${9 * s} -6Q${20 * s} -8 ${20 * s} ${f1(-16 - u)}`, 4, C, 0.9);
        solid(g, `M${19 * s} ${f1(-13 - u)}C${10 * s} ${f1(-16 - u)} ${10 * s} ${f1(-29 - u)} ${f1((19 - a.claw * 2) * s)} ${f1(-32 - u)}Q${21 * s} ${f1(-28 - u)} ${19.4 * s} ${f1(-24 - u)}Q${23 * s} ${f1(-26 - u)} ${f1((23.4 + a.claw * 2) * s)} ${f1(-30.6 - u)}C${30 * s} ${f1(-27 - u)} ${29 * s} ${f1(-14 - u)} ${19 * s} ${f1(-13 - u)}Z`, C, 2, 0.95);
      }
      solid(g, "M-13 0C-15 -9 -9 -15 0 -15C9 -15 15 -9 13 0Z", C, 3, 0.95);
      g.path("M-7.6 -11Q-4 -13 0 -13", "", "#ffb08c", 1.8, 0.9);
      g.path("M-2.8 -3.4Q0 -5 2.8 -3.4", "", K, 1.5, 1);
      for (const s of [-1, 1]) {
        g.path(`M${4.6 * s} -13V-18`, "", K, 2, 1);
        g.oval(4.6 * s, -20, 3, 3.3, WH, K, 1, 1);
        g.oval(4.6 * s, -19.8, 1.4, 1.9, INK, "", 0, 1);
      }
    }, { claw: 0, k: 0.1 });
    yield slide(r, m, "k", 1, 220, spring2);
    startled(r, { gx: 6 * d });
    for (let i = 0; i < 3; i++) {
      yield slide(r, m, "claw", 1, 110);
      yield slide(r, m, "claw", 0, 110);
    }
    // Occupied.
    r.hat.vy = -80;
    r.to({ oL: 0.6, oR: 0.6, b: 0 });
    yield r.w8(500);
    yield slide(r, m, "k", 0.05, 200);
    m.gone = true;
    yield slide(r, l, "up", 0, 700);
    splashAt(r, l.x, 5, 0.6);
    yield r.w8(400);
  },
  // This one was never going to be dinner.
  *talks(r, d, l, pond) {
    l.what = (g, a) => drawFish(g, a.wet ? a.age : 0.07, "#8fd0a0", "#3d8a5a");
    l.wet = true;
    yield* reels(r, l, d, 84, 1300);
    splashAt(r, l.x, 8, 0.8);
    glad(r, { ear: 1 });
    r.jump(170);
    yield r.w8(700);
    l.wet = false;
    open(r, { gx: 6 * d, gy: -2 });
    yield r.w8(500);
    // They look at each other for quite some time.
    r.to({ b: 8 * d });
    yield r.w8(900);
    for (let i = 0; i < 3; i++) {
      r.fx("bubble", at(r, l, { x: 60 + l.x - r.m.x, y: 20, vy: -26, sway: 4, s: 0.7, life: 1 }));
      yield r.w8(260);
    }
    r.to({ oL: 0.7, oR: 0.7, ear: -0.5, bl: 0.4, brow: -0.6 });
    sweat(r, -d);
    yield r.w8(900);
    yield slide(r, l, "up", 0, 500);
    splashAt(r, pond.x, 6, 0.7);
    r.to({ brow: 0, bl: 0, b: 0 });
    l.what = null;
    yield r.w8(700);
    // Something is thrown back at it. It is gold.
    const c = put(r, l.x, r.base, [12, 12, 12, 12], (g, a) => BITS.coin(g, { age: a.age, rot: 0 }, 1), { k: 1.3 });
    splashAt(r, l.x, 4, 0.6);
    yield arc(r, c, r.m.x + 10 * d, r.fl + 60, 60, 620);
    c.gone = true;
    startled(r, { gx: 0 });
    r.fx("twinkle", { x: 66, y: 50, vy: -10, s: 1.2, life: 0.6 });
    yield r.w8(500);
    glad(r, { b: -5 });
    yield r.w8(800);
  },
};
CLIPS.fishing = function* (r) {
  const d = yield* stage(r, 210),
    pond = put(r, r.m.x + 106 * d, r.base + 4, [48, 12, 50, 32], drawPond, { back: true });
  yield grows(r, pond, 400);
  Object.assign(r.m, { side: d, ma: 0, my: 0 });
  r.setProp("rod");
  r.to({ sy: 0.9, oL: 0.8, oR: 0.8 });
  yield r.w8(400);
  // Out it goes.
  yield r.tw("ma", -50, 300);
  r.kick({ b: 70 * d });
  r.tw("ma", 12, 130);
  yield r.w8(130);
  S.glide();
  const l = enter(r, new FishLine(r, r.m.x + 40 * d));
  l.up = 90;
  l.x = pond.x;
  yield slide(r, l, "up", 0, 420, inn);
  splashAt(r, l.x, 3, 0.5);
  r.tw("ma", 0, 300);
  r.to({ gx: 5 * d, gy: 3 });
  yield r.w8(1300);
  // Patience. It has plenty of it.
  r.to({ oL: 0.25, oR: 0.25 }, 0.5);
  yield r.w8(900);
  r.to({ oL: 0, oR: 0, c: 0.6, b: 5 });
  zzz(r);
  yield r.w8(1100);
  for (let i = 0; i < 2; i++) {
    slide(r, l, "bob", 0.8, 120).then(() => slide(r, l, "bob", 0, 160));
    splashAt(r, l.x, 1, 0.4);
    if (i) r.to({ oL: 1.2, oR: 0.2, gx: 6 * d });
    yield r.w8(620);
  }
  open(r, { b: 0, gx: 6 * d, ear: 1 });
  l.bob = 1;
  splashAt(r, l.x, 4, 0.7);
  yield* ends(r, "fishing", d, l, pond);
  if (!l.gone) l.leave(r);
  r.to({ pr: 0 });
  yield r.w8(220);
  if (r.prop) r.setProp("");
  pond.leave(r);
  rest(r);
};

// ---- the garden ----

PROP.waterer = {
  at: "fix",
  o: [60, 90],
  p(g, m) {
    g.move(60 + 46 * m.side + m.mx, 74 + m.my);
    g.size(m.side, 1);
    g.turn(m.ma, 0, 0);
    g.path("M-14 -8Q-28 -14 -24 2Q-22 10 -13 8", "", "#2f7a57", 3.4, 1);
    g.path("M-14 -11H12L14 12H-15Z", "#5fb58a", "#2f7a57", 1.8, 1);
    g.path("M12 2L32 -12L36 -8L14 10Z", "#5fb58a", "#2f7a57", 1.6, 1);
    g.path("M30 -16L40 -6", "", "#2f7a57", 4, 1);
    g.path("M-6 -2Q-2 -7 1 -2Q6 -5 5 1Q3 6 -1 6Q-7 4 -6 -2Z", "#ffd3e4", "", 0, 0.9);
  },
};
THINGS.waterer = { c: [106, 74], low: 12, ends: { bounce: 3, thud: 2 } };
COLORS.waterer = ["#5fb58a"];
// A pot, a stem with leaves, and at the end of it whatever it has become. n: how far it has grown, in units.
function drawPlant(g, a) {
  const h = a.n,
    s = Math.sin(a.age * 2.1) * (3 + h * 0.04) + a.bend;
  g.oval(0, -31, 19, 3.6, "#4a3527", "", 0, 1);
  if (h > 2) {
    const stem = `M0 -26Q${f1(s * 0.2)} ${f1(-26 - h * 0.5)} ${f1(s)} ${f1(-26 - h)}`;
    tube(g, stem, a.thick, LEAF2, 0.8);
    for (let i = 1; i * 24 < h; i++) {
      const y = -26 - i * 24,
        x = s * (i * 24 / h) ** 2,
        q = i % 2 ? 1 : -1,
        d = Math.sin(a.age * 2.1 + i) * 2;
      solid(g, `M${f1(x)} ${y}C${f1(x + 7 * q)} ${f1(y - 13 + d)} ${f1(x + 20 * q)} ${f1(y - 14 + d)} ${f1(x + 27 * q)} ${f1(y - 5 + d)}C${f1(x + 19 * q)} ${f1(y + 3 + d)} ${f1(x + 8 * q)} ${f1(y + 4)} ${f1(x)} ${y}Z`, i % 2 ? LEAF : "#6f995b", 2, 0.8);
      g.path(`M${f1(x + 2 * q)} ${y - 0.6}Q${f1(x + 12 * q)} ${f1(y - 6 + d)} ${f1(x + 23 * q)} ${f1(y - 5 + d)}M${f1(x + 9 * q)} ${f1(y - 4 + d * 0.5)}L${f1(x + 13 * q)} ${f1(y - 9 + d)}M${f1(x + 14 * q)} ${f1(y - 5 + d * 0.7)}L${f1(x + 18 * q)} ${f1(y - 1 + d)}`, "", LEAF2, 0.8, 0.8);
    }
    g.save();
    g.move(s, -26 - h);
    g.size(a.bloom, a.bloom);
    a.head(g, a);
    g.restore();
  }
  // Terracotta, with a chalky rim and a chip.
  solid(g, "M-18 -26H18L13.4 -1Q0 1.6 -13.4 -1Z", "#b9704c", 4, 0.9);
  solid(g, "M-21 -33.6Q0 -29.6 21 -33.6L20 -25Q0 -21.6 -20 -25Z", "#c67d57", 2.4, 0.9);
  g.path("M-17 -22Q-8 -20.6 -3 -21M-14 -7Q-11 -5.6 -7 -5.6M5 -13Q9 -13.6 13 -15", "", "#e6c3a8", 1.1, 0.5);
  g.path("M9 -30.6L12 -27.8L15 -31.2Z", "#8f5033", "", 0, 0.8);
}
const plantFace = (g, x, y, k, o = {}) => {
  for (const q of [-1, 1]) {
    if (o.joy) g.path(`M${f1(x + (q * 7 - 3.6) * k)} ${f1(y)}Q${f1(x + q * 7 * k)} ${f1(y - 5 * k)} ${f1(x + (q * 7 + 3.6) * k)} ${f1(y)}`, "", INK, 2.4 * k, 1);
    else g.oval(x + q * 7 * k + (o.gx || 0), y, 2.8 * k, 4.4 * k, INK, "", 0, 1);
  }
};
const FLOWERS = {
  sun(g, a) {
    for (const [n, r, c] of [[15, 47, "#d9a03c"], [15, 43, "#ecbf55"]])
      for (let i = 0; i < n; i++) {
        g.save();
        g.turn((i / n) * 360 + (r > 44 ? 12 : 0) + Math.sin(a.age * 2 + i) * 2, 0, 0);
        solid(g, `M-4.4 -19Q-7.4 -31 0 ${-r}Q7.4 -31 4.4 -19Z`, c, 1.4, 0.6);
        g.path(`M0 -22V${-r + 7}`, "", "#a9742a", 0.7, 0.6);
        g.restore();
      }
    knob(g, 0, 0, 22.6, 22.6, "#6f4a30", 4, 0.9);
    // The seeds, in the spirals in which they grow.
    for (let i = 8; i < 70; i++) {
      const q = i * 2.39996,
        d = Math.sqrt(i) * 2.56;
      if (d > 14.6 || Math.sin(q) > 0.7) g.oval(Math.cos(q) * d, Math.sin(q) * d, 1.2, 1.2, i % 3 ? "#4b3020" : "#a37a4a", "", 0, 0.9);
    }
    plantFace(g, 0, -2, 1.05, { joy: a.joy, gx: a.gx });
    if (a.song > 0.05) g.oval(0, 11, 5, 5 * a.song, "#33201a", "", 0, 1);
    else g.path("M-5 8.6Q0 12.6 5 8.6", "", INK, 1.8, 1);
  },
  trap(g, a) {
    const j = a.jaw * 26,
      D = a.side;
    for (const s of [1, -1]) {
      g.save();
      g.turn(-s * (j + 5) + 12 * D, -10 * D, 0);
      solid(g, `M${-12 * D} 0Q${-9 * D} ${-22 * s} ${14 * D} ${-24 * s}Q${33 * D} ${-23 * s} ${37 * D} ${-2 * s}Z`, s > 0 ? "#86a863" : "#6f9254", 3, 0.9);
      g.path(`M${-9 * D} ${-1 * s}Q${10 * D} ${-13 * s} ${34 * D} ${-3 * s}Z`, "#b9524e", "", 0, 1);
      let t = "";
      for (let i = 0; i < 9; i++) t += `M${f1((1 + i * 4) * D)} ${-2 * s}Q${f1((4 + i * 4) * D)} ${4 * s} ${f1((6 + i * 4.2) * D)} ${8.6 * s}`;
      g.path(t, "", "#cfd9a0", 1.3, 1);
      if (s > 0) {
        peep(g, [[7 * D, -17.4], [18 * D, -18]], 2.1, 3, { joy: a.joy });
        for (const [x, y] of [[-3, -12], [12, -21], [27, -15]]) g.oval(x * D, y, 1.2, 0.9, "#5b7a48", "", 0, 0.8);
      }
      g.restore();
    }
  },
  tiny(g, a) {
    for (let i = 0; i < 6; i++) {
      g.save();
      g.turn(i * 60 + Math.sin(a.age * 2 + i) * 3, 0, 0);
      solid(g, "M0 -2Q-6 -6 -4 -11Q0 -14 4 -11Q6 -6 0 -2Z", "#d79aa6", 1, 0.5);
      g.restore();
    }
    knob(g, 0, 0, 4, 4, "#e2b84f", 1, 0.5);
    if (a.joy) plantFace(g, 0, 0, 0.34, { joy: true });
  },
};
function* waters(r, d, p, ms) {
  r.to({ b: 8 * d, gx: 6 * d, gy: 1 });
  // Up with it first: the water has to fall into the pot.
  r.tw("my", -30, 260);
  r.tw("mx", 10 * d, 260);
  yield r.tw("ma", 34, 260);
  for (let t = 0; t < ms; t += 45) {
    for (let i = 0; i < 2; i++) r.fx("drop", { x: 60 + (92 + rnd(0, 4)) * d, y: 58 + rnd(-4, 6), vx: rnd(10, 52) * d, vy: rnd(10, 50), g: 420, s: rnd(0.35, 0.55), into: [p.x, 15, p.y + 33] });
    yield r.w8(45);
  }
  r.to({ b: 0 });
  r.tw("my", 0, 260);
  r.tw("mx", 0, 260);
  yield r.tw("ma", 0, 200);
}
ENDS.garden = {
  // Up, and up. It has something to say, too.
  *sings(r, d, p) {
    p.head = FLOWERS.sun;
    p.gx = 0;
    p.song = 0;
    const top = clamp(r.Hh - r.base - 170, 80, 190);
    for (const k of [0.35, 0.7, 1]) {
      p.thick = 5 + k * 4;
      slide(r, p, "bloom", 0.4 + 0.6 * k, 420, spring2);
      r.to({ gy: -7 * k, gx: 6 * d, oL: 1 + k * 0.6, oR: 1 + k * 0.6, b: -6 * k * d });
      yield slide(r, p, "n", top * k, 460, spring2);
      S.fold();
      yield r.w8(260);
    }
    p.gx = -3 * d;
    yield r.w8(500);
    // It sings. Grandma knows the second voice.
    for (let i = 0; i < 6; i++) {
      slide(r, p, "song", 1, 110).then(() => slide(r, p, "song", 0.1, 160));
      slide(r, p, "bend", i % 2 ? 16 : -16, 300);
      r.fx("note", at(r, p, { y: 110 - p.y - r.oy() - p.n - 60, vx: rnd(-30, 30), vy: -24, sway: 6, s: 1.1, life: 1.2 }));
      glad(r, { t: i % 2 ? 6 : -6, b: i % 2 ? 7 : -7 });
      r.fx("note", { x: 60 + rnd(-30, 30), y: 26, vy: -24, sway: 5, s: 0.8, life: 1.1 });
      yield r.w8(380);
    }
    p.song = 0;
    p.joy = true;
    r.to({ t: 0, b: 0 });
    // And bows, for the applause.
    yield slide(r, p, "bend", -60 * d, 500);
    slide(r, p, "n", top * 0.75, 400);
    yield r.w8(400);
    r.burst("heart", 3, (i) => ({ x: 60 + (20 + i * 14) * d, y: 20, vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(900);
  },
  // It is hungry.
  *bites(r, d, p) {
    p.head = FLOWERS.trap;
    p.side = -d;
    p.jaw = 0;
    p.thick = 6;
    slide(r, p, "bloom", 1, 500, spring2);
    yield slide(r, p, "n", 66, 600, spring2);
    open(r, { gx: 6 * d, gy: -2 });
    yield r.w8(500);
    for (let i = 0; i < 2; i++) {
      yield slide(r, p, "jaw", 1, 120);
      S.pat();
      yield slide(r, p, "jaw", 0, 80);
    }
    startled(r, { b: -9 * d });
    yield r.w8(500);
    // The watering can, then.
    r.to({ b: 10 * d });
    yield slide(r, p, "jaw", 1.2, 160);
    slide(r, p, "bend", -26 * d, 130);
    yield r.w8(130);
    slide(r, p, "jaw", 0, 90);
    S.crush();
    r.setProp("");
    r.kick({ b: -90 * d });
    yield slide(r, p, "bend", 0, 220);
    for (let i = 0; i < 4; i++) {
      slide(r, p, "jaw", i % 2 ? 0.3 : 0, 130);
      bang(r, p, 2, ["#5fb58a", "#2f7a57"], { up: 26 + p.n });
      p.shake = 2;
      yield r.w8(210);
    }
    // Now listen, young plant.
    cross(r, { gx: 7 * d, gy: -3 });
    yield* shakesHead(r, 3);
    r.to({ b: 11 * d });
    for (let i = 0; i < 4; i++) {
      r.kick({ b: 40 * d, ear: 8 });
      slide(r, p, "n", 66 - i * 9, 180);
      slide(r, p, "bloom", 1 - i * 0.1, 180);
      yield r.w8(230);
    }
    // It is sorry. It gives back what is left of it.
    p.joy = true;
    slide(r, p, "bend", 18 * d, 300);
    yield r.w8(500);
    yield slide(r, p, "jaw", 1, 200);
    r.fx("bubble", at(r, p, { y: 110 - p.y - r.oy() - 60, vy: -30, sway: 4, s: 1.1, life: 1 }));
    bang(r, p, 3, ["#5fb58a"], { up: 26 + p.n });
    yield slide(r, p, "jaw", 0, 200);
    open(r, { b: 4 * d, gx: 5 * d });
    yield r.w8(400);
    // There, there. Here is a biscuit.
    r.fx("crumb", { x: 60 + 34 * d, y: 60, vx: 70 * d, vy: -120, g: 420, s: 3.4, life: 0.5 });
    yield r.w8(380);
    slide(r, p, "jaw", 0.8, 90).then(() => slide(r, p, "jaw", 0, 90));
    yield r.w8(300);
    glad(r, { b: 0 });
    r.burst("heart", 3, (i) => at(r, p, { x: 60 + p.x - r.m.x - 14 + i * 14, y: 10, vy: -28, sway: 5, s: 0.8, life: 1.1 }));
    yield r.w8(1000);
  },
  // All this water, for that.
  *tiny(r, d, p) {
    p.head = FLOWERS.tiny;
    p.thick = 2.6;
    r.to({ gx: 6 * d, gy: 2 });
    for (let i = 0; i < 2; i++) {
      p.shake = 2;
      yield r.w8(500);
      r.to({ b: (5 + 4 * i) * d, oL: 1.2, oR: 1.2 });
    }
    slide(r, p, "bloom", 1, 300, spring2);
    yield slide(r, p, "n", 11, 300, spring2);
    r.fx("twinkle", at(r, p, { y: 60, vy: 0, s: 0.8, life: 0.5 }));
    yield r.w8(900);
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, b: 0 });
    yield r.w8(700);
    // It leans down, and tells it something nobody else can hear.
    r.to({ b: 15 * d, gx: 7 * d, gy: 4, oL: 0, oR: 0, c: 0.6, sy: 0.92 });
    yield r.w8(1300);
    p.joy = true;
    for (const n of [16, 12, 18]) yield slide(r, p, "n", n, 190, spring2);
    r.burst("heart", 5, () => at(r, p, { x: 60 + p.x - r.m.x + rnd(-24, 24), y: 50, vy: rnd(-40, -20), sway: 6, s: rnd(0.5, 0.9), life: 1.3 }));
    glad(r, { b: 4 * d, bl: 0.7 });
    yield r.w8(1300);
    r.to({ bl: 0 });
  },
};
CLIPS.garden = function* (r) {
  const d = yield* stage(r, 210),
    p = put(r, r.m.x + 104 * d, r.base, [110, 6, 110, 330], drawPlant, { n: 0, bend: 0, thick: 4, bloom: 0.1, head: FLOWERS.tiny });
  yield grows(r, p);
  r.to({ gx: 6 * d, gy: 4, b: 8 * d });
  yield r.w8(400);
  // A seed. Just one.
  r.fx("crumb", { x: 60 + 40 * d, y: 50, vx: 130 * d, vy: -120, g: 520, s: 1.8, life: 0.5 });
  yield r.w8(600);
  Object.assign(r.m, { side: d, mx: 0, my: 0, ma: 0 });
  r.setProp("waterer");
  yield r.w8(400);
  yield* waters(r, d, p, 1100);
  open(r, { gx: 5 * d, gy: 3 });
  yield r.w8(900);
  // Nothing. It looks at the clock that it does not have.
  bored(r);
  yield r.w8(700);
  yield* waters(r, d, p, 700);
  slide(r, p, "n", 8, 260, spring2);
  yield r.w8(300);
  startled(r, { gx: 6 * d, gy: 2 });
  yield r.w8(500);
  yield* ends(r, "garden", d, p);
  r.to({ pr: 0 });
  slide(r, p, "bloom", 0.1, 260);
  yield slide(r, p, "n", 0, 320);
  if (r.prop) r.setProp("");
  p.leave(r);
  rest(r);
};

// ---- the scooter ----

function drawScooter(g, a) {
  g.turn(a.tip, -26, 0);
  const w = a.x * 3.4 * a.d,
    shiver = Math.sin(a.age * 60) * 0.5 * Math.min(1, a.fire * 2);
  // Behind her: a rocket. That was her own idea.
  if (a.fire > 0.02) {
    g.save();
    g.move(-50, -20);
    g.turn(-90, 0, 0);
    flame(g, a.age * 2.4, 0, 0, 5, 20 + 44 * a.fire, 0);
    g.restore();
  }
  tube(g, "M-28 -12L-34 -15", 2.4, IRON, 0.6);
  solid(g, "M-50 -26H-26Q-20 -24 -17 -20Q-20 -16 -26 -14H-50Z", "#b9524a", 2.6, 0.9);
  solid(g, "M-50 -25L-56 -28V-12L-50 -15Z", STEEL, 1.4, 0.8);
  g.path("M-44 -26V-14M-29 -26V-14", "", CREAM, 1.8, 0.9);
  g.move(0, shiver);
  // A step-through frame of the old kind, with a shield in front.
  solid(g, "M-34 -12Q-32 -20 -20 -17L-12 -11H24Q32 -12 34 -22L41 -46L47 -44L43 -20Q41 -7 28 -6H-24Q-34 -6 -34 -12Z", "#7fa396", 3, 1);
  g.path("M-10 -9H24Q32 -9 36 -20L42 -42", "", CREAM, 1.2, 0.85);
  solid(g, "M-34 -17Q-30 -24 -20 -20L-14 -17Q-22 -15 -34 -17Z", "#6b4436", 1.6, 0.8);
  tube(g, "M43 -30L49 -71", 2.8, STEEL, 0.8);
  tube(g, "M36 -75Q42 -76 52 -70", 2.4, STEEL, 0.6);
  tube(g, "M35 -75.4L41 -75.4", 4, "#33343a", 0.6);
  g.path("M50 -72Q55 -78 53 -84", "", STEEL, 1.4, 1);
  knob(g, 52.6, -86, 3.6, 4.4, "#cfdbe6", 0.8, 0.8);
  // A basket on the handlebars.
  g.save();
  g.move(62, -42);
  g.size(0.42, 0.66);
  wicker(g);
  g.restore();
  knob(g, 50, -34, 4.6, 5, STEEL, 1.2, 0.8);
  g.oval(52, -34, 2.6, 3.8, "#fbe9b0", "", 0, 1);
  solid(g, "M24 -13Q28 -21 38 -19Q46 -16 45 -8L41 -9Q39 -15 34 -15Q28 -15 27 -11Z", "#7fa396", 1.4, 0.8);
  g.move(0, -shiver);
  for (const x of [-26, 35]) wheel(g, x, -8.6, 7, w, "#33343a", STEEL, 9, 0.22);
}
// Drives to x. Tab sits on it.
function* drives(r, s, x, ms, e = ease) {
  const x0 = s.x;
  let last = 0;
  yield r.fn("drive", ms, (p) => {
    const was = s.x;
    s.x = mix(x0, x, p);
    const v = s.x - was;
    r.m.x = s.x - 8 * s.d;
    r.m.y = 15 + Math.abs(Math.sin(s.x * 0.09)) * Math.min(4, Math.abs(v));
    r.g.b = clamp(-v * 1.6, -16, 16);
    if (Clock.now - last > 90 && Math.abs(v) > 1) {
      last = Clock.now;
      r.fx("puff", { x: 60 - 50 * s.d, y: 112 + r.m.y - 20, vx: -40 * s.d, vy: -16, s: rnd(0.4, 0.8), grow: 0.5, life: 0.6 });
    }
  }, e);
}
ENDS.scooter = {
  // On one wheel, over the line.
  *wheelie(r, d, s) {
    const x = clamp(s.x + d * 420, 90, r.U - 90),
      flag = put(r, x, r.base, [34, 4, 34, 130], (g, a) => {
        g.path("M0 0V-112", "", "#5c6480", 4, 1);
        for (let i = 0; i < 12; i++) {
          const u = i % 4,
            q = Math.floor(i / 4),
            w = Math.sin(a.age * 8 + u) * 2;
          g.path(`M${u * 10} ${f1(-110 + q * 9 + w)}H${u * 10 + 10}V${f1(-101 + q * 9 + w)}H${u * 10}Z`, (u + q) % 2 ? INK : WH, "#8296f2", 0.6, 1);
        }
      }, { d, back: true });
    grows(r, flag);
    s.fire = 1;
    S.glide();
    cross(r, { gx: 6 * d });
    slide(r, s, "tip", -24 * d * s.d, 320, spring2);
    r.tw("spin", -20 * d, 320);
    yield* drives(r, s, x, 1200, inn);
    glad(r);
    s.fire = 0;
    r.burst("bit", 18, () => ({ x: 60 + rnd(-70, 70), y: rnd(-50, 10), vx: rnd(-40, 40), vy: 50, g: 60, sway: 12, vr: rnd(-300, 300), col: pick(["#e0619a", "#ffd84d", "#7fa3ff", "#5fd48a"]), s: rnd(1, 1.6), life: 1.5 }));
    slide(r, s, "tip", 0, 260);
    r.tw("spin", 0, 260);
    yield* drives(r, s, clamp(x + 70 * d, 60, r.U - 60), 700, out);
    // First place. There was nobody else.
    yield* looksAround(r);
    glad(r, { ear: 1 });
    r.burst("heart", 2, (i) => ({ x: 46 + i * 24, y: 14, vy: -28, sway: 5, s: 0.9, life: 1.2 }));
    yield r.w8(900);
    flag.leave(r);
  },
  // The brakes are very good.
  *brakes(r, d, s) {
    s.fire = 1;
    S.glide();
    open(r, { gx: 6 * d, oL: 1.5, oR: 1.5 });
    const x = clamp(s.x + d * 330, 120, r.U - 120);
    // A snail. It has fallen off something, and it has the right of way.
    const b = beast(r, x + 84 * d, r.Hh + 20, [36, 10, 36, 46], drawSnail, { d: -d, k: 0.86, stride: 40, flees: 120, over: false, g: 1500, bounce: 0.25 });
    yield* drives(r, s, x, 1000, inn);
    s.fire = 0;
    S.crush();
    slide(r, s, "tip", 30 * d * s.d, 160, out).then(() => slide(r, s, "tip", 0, 400, spring2));
    r.burst("dust", 6, () => ({ x: 60 + rnd(-30, 60) * d, y: 122, vx: rnd(20, 120) * d, vy: -30, s: 1.1, life: 0.6 }));
    r.tws.delete("drive");
    yield* flung(r, 320 * d, 420, 420 * d);
    r.to({ gx: -6 * d, oL: 0.7, oR: 0.7 });
    yield r.w8(700);
    // The snail has not even noticed.
    watch(r, b.x, b.y);
    yield r.w8(700);
    r.hat.vy = -60;
    glad(r, { b: -6 * d });
    yield r.w8(900);
    b.leave(r);
  },
  // Not even half way.
  *battery(r, d, s) {
    yield* drives(r, s, clamp(s.x + d * 160, 60, r.U - 60), 1500, out);
    for (let i = 0; i < 3; i++) {
      s.shake = 2;
      r.fx("puff", { x: 60 - 40 * d, y: 112, vx: -20 * d, vy: -24, s: 0.6, grow: 0.5, life: 0.7 });
      r.kick({ b: 24 * d });
      yield r.w8(330);
    }
    bored(r, { b: 0 });
    yield r.w8(700);
    cross(r);
    r.jump(130);
    yield r.w8(230);
    r.kick({ sy: -5 });
    s.shake = 4;
    yield r.w8(400);
    // Off, and behind it.
    r.jump(220);
    r.tw("y", 0, 260);
    yield r.tw("x", clamp(s.x - 62 * d, r.lo, r.hi), 300);
    r.to({ b: 20 * d, sy: 0.9, brow: 0.4 });
    for (let i = 0; i < 6; i++) {
      const x0 = r.m.x;
      r.to({ b: 24 * d });
      yield r.fn("push", 330, (p) => {
        r.m.x = clamp(x0 + 22 * d * p, r.lo, r.hi);
        s.x = r.m.x + 62 * d;
      });
      r.to({ b: 14 * d });
      if (i % 2) sweat(r, -d);
      yield r.w8(130);
    }
    // And now it goes.
    r.to({ b: 0, brow: 0 });
    yield r.w8(300);
    s.fire = 1;
    S.glide();
    startled(r, { gx: 6 * d });
    // All the way out of the picture.
    const out3 = d > 0 ? r.U + 160 : -160,
      gone = slide(r, s, "x", out3, clamp(Math.abs(out3 - s.x) * 1.6, 1300, 2600), inn);
    yield r.w8(900);
    gone.then(() => {
      s.gone = true;
    });
    r.to({ gx: 0, oL: 0.5, oR: 0.5, sy: 0.9 });
    r.fx("steam", { x: 40, y: 88, vx: -20, vy: -14, s: 1, life: 1 });
    yield r.w8(1000);
    if (!s.gone) yield gone;
  },
};
CLIPS.scooter = function* (r) {
  const d = yield* stage(r, 420),
    s = put(r, clamp(r.m.x + 8 * d, 60, r.U - 60), r.base, [175, 80, 175, 155], drawScooter, { d, tip: 0, fire: 0, back: true });
  s.k = 0.01;
  r.jump(230);
  yield slide(r, s, "k", 1, 280, spring2);
  yield r.tw("y", 15, 160);
  r.kick({ sy: -4 });
  yield r.w8(400);
  // The glasses are pushed up. The engine is asked how it feels.
  r.to({ gx: 5 * d, oL: 0.8, oR: 0.8 });
  for (let i = 0; i < 3; i++) {
    s.shake = 3;
    slide(r, s, "fire", 0.5, 90).then(() => slide(r, s, "fire", 0, 160));
    r.kick({ sy: 1.6 });
    r.burst("puff", 2, () => ({ x: 60 - 60 * d, y: 108, vx: -rnd(30, 90) * d, vy: -20, s: 0.8, grow: 0.6, life: 0.7 }));
    yield r.w8(360);
  }
  yield* ends(r, "scooter", d, s);
  r.tws.delete("drive");
  if (r.m.y) {
    r.jump(120);
    yield r.tw("y", 0, 200);
  }
  if (!s.gone) s.leave(r);
  rest(r);
};
