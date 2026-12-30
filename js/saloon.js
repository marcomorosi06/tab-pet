// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// More scenes for the gunslinger, and for the one in pink.

// ---- bottles on a fence ----

const FLASKS = [["#5fb58a", "#2f7a57"], ["#c98a3e", "#7d4f1a"], ["#7fa3ff", "#3d50b5"], ["#d8657a", "#8e2f3f"]];
function drawBottle(g, a) {
  const [c, e] = a.col,
    d = "M-6.4 0Q-7 -1 -7 -3V-16Q-7 -20 -3.4 -23.4Q-2.6 -25 -2.6 -31H2.6Q2.6 -25 3.4 -23.4Q7 -20 7 -16V-3Q7 -1 6.4 0Z";
  // Glass: one sees the far wall through it, and what is left inside.
  g.path(d, c, e, 1.4, 0.72);
  g.save();
  g.clip(d);
  g.path("M-8 -9H8V1H-8Z", tone(c, "#1c1630", 0.35), "", 0, 0.55);
  g.path("M5.4 -24V0", "", tone(c, "#1c1630", 0.3), 2.6, 0.5);
  g.path("M-4.8 -18V-3M-1.6 -30V-25", "", WH, 1.5, 0.65);
  g.restore();
  g.path("M-7 -15.6H7V-6.4H-7Z", "#e6dabd", "#a08f68", 0.5, 0.96);
  g.path("M-4.6 -13.4H4.6M-3 -8.6H3M0 -12.4L1.6 -10.8L0 -9.4L-1.6 -10.8Z", "", "#7a5a3a", 0.8, 0.9);
  tube(g, "M-2.4 -30.6H2.4", 2, tone(c, "#ffffff", 0.1), 0.6);
}
function drawFence(g) {
  // Weathered rails that are not quite straight, and posts driven into the ground.
  for (const [y0, y1, h, c] of [[-44, -45.4, 9, "#a1835f"], [-25, -23.8, 8, "#94775a"]]) {
    solid(g, `M-90 ${y0 + 1}L-88 ${y0 + h}L-20 ${f1(mix(y0, y1, 0.4) + h + 0.8)}L88 ${y1 + h}L91 ${y1 + 1.6}L30 ${f1(mix(y0, y1, 0.6) - 0.8)}Z`, c, 2, 0.9);
    g.path(`M-84 ${y0 + 3}Q-40 ${y0 + 5} -8 ${y0 + 3.4}T70 ${y1 + 3.6}`.replace(/T(\S+) (\S+)/, "Q30 " + (y0 + 1.6) + " $1 $2") + `M-60 ${y0 + 6}Q-30 ${y0 + 7} 4 ${y0 + 6}M24 ${y1 + 6.2}Q50 ${y1 + 5} 82 ${y1 + 6}`, "", GRAIN, 0.8, 0.55);
    g.oval(-34, y0 + 4.4, 2.2, 1.2, GRAIN, "", 0, 0.6);
  }
  for (const [x, t] of [[-72, -1.6], [72, 1.4]]) {
    solid(g, `M${x - 5.6} 0L${f1(x - 4.6 + t)} -54L${f1(x + t)} -58L${f1(x + 4.8 + t)} -53L${x + 5.6} 0Z`, "#8a6d50", 2.4, 0.9);
    g.path(`M${x - 2} -4L${f1(x - 1.4 + t)} -50M${x + 2} -8L${f1(x + 1.6 + t)} -40`, "", GRAIN, 0.8, 0.6);
    for (const y of [-40, -20]) g.oval(x + t * 0.6, y, 1.2, 1.2, "#3a3027", "", 0, 1);
    hairs(g, x - 8, 0, x + 8, 0, 1, -6, 7, "#8b9a5c", 1.1, 0.9);
  }
}
// One shot at a thing. It hits.
function* shootsAt(r, d, a, cols) {
  r.to({ gx: 7 * d, oL: 0.75, oR: 0.75 });
  yield r.tw("aim", -6 + rnd(-3, 3), 160);
  yield* shoots(r, d);
  if (!a) return;
  a.gone = true;
  S.crush();
  bang(r, a, 9, cols, { up: 14 });
  r.fx("spark", at(r, a, { y: 110 - a.y - r.oy() - 14, vy: 0, s: 1.4, life: 0.2 }));
}
ENDS.bottles = {
  // It does not fall. It is asked nicely.
  *stubborn(r, d, last, fence) {
    yield* shoots(r, d);
    last.shake = 3;
    slide(r, last, "rot", 14, 150);
    yield r.w8(160);
    yield slide(r, last, "rot", -9, 220);
    yield slide(r, last, "rot", 0, 200);
    startled(r, { gx: 7 * d });
    yield r.w8(700);
    cross(r);
    for (let i = 0; i < 2; i++) {
      yield* shoots(r, d);
      r.fx("spark", at(r, last, { y: 110 - last.y - r.oy() - rnd(0, 40), vy: 0, s: 1.2, life: 0.2 }));
      yield r.w8(260);
    }
    // Empty.
    for (let i = 0; i < 3; i++) {
      r.m.aim = 5;
      r.tw("aim", 0, 60);
      yield r.w8(170);
    }
    yield* holsters(r);
    yield go(r, clamp(last.x - 46 * d, r.lo, r.hi), { v: 90, rate: 12 });
    r.to({ b: 12 * d, gx: 6 * d, gy: -3 });
    yield r.w8(600);
    // One breath.
    r.to({ sy: 1.1, b: -6 * d });
    yield r.w8(300);
    r.to({ sy: 0.9, b: 13 * d });
    r.burst("gust", 3, (i) => ({ x: 60 + 24 * d, y: 78 + i * 7, vx: 170 * d, s: 0.7, life: 0.35 }));
    yield slide(r, last, "rot", 90 * d, 420, inn);
    Object.assign(last, { g: 700, vx: 60 * d, vr: 200 * d, low: 5 });
    yield r.w8(700);
    last.gone = true;
    bang(r, last, 7, last.col, { up: 4 });
    startled(r);
    yield r.w8(300);
    // And then the fence.
    fence.shake = 2;
    yield r.w8(400);
    yield slide(r, fence, "ky", 0.12, 260, inn);
    S.crush();
    r.burst("dust", 8, (i) => at(r, fence, { x: 60 + fence.x - r.m.x - 70 + i * 20, y: 106, vx: rnd(-50, 50), vy: -26, s: 1.2, life: 0.7 }));
    glad(r, { b: 0 });
    yield r.w8(900);
  },
  // Not even looking.
  *blind(r, d, last) {
    r.to({ gx: 0, gy: 0, b: -6 * d, oL: 0.55, oR: 0.55 });
    yield r.w8(500);
    // A bell, on the other side of all places. It hangs from a post, like the one at the station; the less room, the higher.
    const bx = clamp(r.m.x - 118 * d, 34, r.U - 34),
      up = 136 + Math.max(0, 118 - Math.abs(bx - r.m.x)) * 0.9,
      post = put(r, bx - 26 * d, r.base, [44, 4, 44, 300], (g) => {
        // Cast iron, with a curl. Somebody has been very proud of that station.
        for (const [c, w] of [["#2f2b45", 5.4], ["#6d6788", 3]]) g.path(`M0 ${f1(-up + 4)}C${2 * d} ${f1(-up - 30)} ${14 * d} ${f1(-up - 44)} ${26 * d} ${f1(-up - 34)}M${1 * d} ${f1(-up - 6)}C${12 * d} ${f1(-up - 8)} ${17 * d} ${f1(-up - 20)} ${11 * d} ${f1(-up - 24)}Q${5 * d} ${f1(-up - 25)} ${7 * d} ${f1(-up - 18)}`, "", c, w, 1);
        for (const [c, w] of [["#5e3a1e", 8], ["#a9744a", 5]]) g.path(`M0 0V${f1(-up)}`, "", c, w, 1);
        knob(g, 0, -up - 4, 6, 6, "#f0c04a", 1.6, 0.9);
        g.path("M-11 0Q-8 -10 0 -10Q8 -10 11 0Z", "#8a5a34", "#5e3a1e", 1.8, 1);
      }, { back: true }),
      bell = put(r, bx, r.base + up, [20, 30, 20, 60], (g) => {
        g.path("M0 -22V-33", "", "#6b5030", 2.4, 1);
        g.path("M-13 2Q-9 -4 -9 -11Q-9 -22 0 -22Q9 -22 9 -11Q9 -4 13 2Z", "#f0c04a", "#a9782a", 1.8, 1);
        g.oval(0, 4, 3.4, 3.4, "#a9782a", "", 0, 1);
      });
    // They come up together, and they go together.
    bell.move = (a) => {
      const q = post.k * (post.shrink === undefined ? 1 : ease(Math.max(0.05, post.shrink)));
      if (!a.leaving) a.k = Math.max(0.05, post.k);
      a.x = post.x + 26 * d * q;
      a.y = r.base + up * q;
    };
    yield grows(r, post, 360);
    bell.shake = 3;
    yield r.w8(200);
    // Down with it while it turns round. Its corner is on the other side then, and so is the bell.
    r.tw("aim", -90, 180);
    yield r.tw("turn", 1, 240);
    r.m.turn = 1;
    yield r.tw("side", -d, 90);
    const [x, y] = tipOf(r),
      a = clamp((Math.atan2(bell.y + 8 - y, Math.max(1, (x - bx) * d)) * 180) / Math.PI, 12, 90),
      q = (a * Math.PI) / 180,
      out3 = { x: x - Math.cos(q) * 44 * d, y: y + Math.sin(q) * 44 };
    yield r.tw("aim", a, 240, spring2);
    yield r.w8(260);
    // From behind, by way of the bell.
    r.kick({ b: 90 * d, ear: 8 });
    r.fx("boom", off(r, out3, 0, 0, { vy: 0, s: 0.5, grow: 0.4, life: 0.16 }));
    r.burst("puff", 3, () => off(r, out3, rnd(-6, 6), rnd(-4, 6), { vx: rnd(-50, 0) * d, vy: rnd(-50, -10), s: 0.7, grow: 0.5, life: 0.6 }));
    S.crush();
    r.m.aim = a + 28;
    r.tw("aim", a, 170);
    yield r.w8(50);
    bell.shake = 5;
    S.pat();
    r.fx("spark", at(r, bell, { vy: 0, s: 1.6, life: 0.25 }));
    yield r.w8(110);
    last.gone = true;
    bang(r, last, 10, last.col, { up: 14 });
    yield r.w8(420);
    r.tw("aim", -90, 170);
    yield r.w8(170);
    yield r.tw("side", d, 90);
    yield r.tw("turn", 0, 220);
    r.m.turn = 0;
    r.to({ gx: -4 * d, oL: 0.05, oR: 1, b: -5 });
    r.fx("twinkle", { x: 80, y: 70, vy: 0, s: 1.1, life: 0.5 });
    bell.leave(r);
    post.leave(r);
    yield r.tw("aim", 720, 620);
    yield r.w8(500);
  },
  // Somebody else wanted that one.
  *crow(r, d, last) {
    const c = bird(r, edgeOf(r, d), r.fl + 300, CROW, {
      fly: true,
      d: -d,
      grabs(g, q) {
        if (!q.loot) return;
        g.save();
        g.move(-2, 24);
        g.turn(clamp(-q.speed * q.d * 0.05, -24, 24), 0, -30);
        drawBottle(g, last);
        g.restore();
      },
    });
    r.to({ gx: 7 * d, gy: -6 });
    yield arc(r, c, last.x, last.y + 31, -20, 900, out);
    c.fly = false;
    last.shake = 2;
    startled(r, { gx: 6 * d });
    yield r.w8(600);
    for (let i = 0; i < 3; i++) {
      c.jaw = 1;
      c.d = i === 1 ? d : -d;
      laughs(r, at(r, c, { y: 110 - c.y - r.oy() - 44, s: 0.8 }), 27);
      yield r.w8(200);
      c.jaw = 0;
      yield r.w8(160);
    }
    cross(r);
    yield r.tw("aim", 6, 200);
    yield r.w8(500);
    // No. One does not shoot at birds.
    r.to({ brow: 0, oL: 0.8, oR: 0.8 });
    yield r.tw("aim", -80, 300);
    c.fly = true;
    last.gone = true;
    c.loot = true;
    c.goesOff(-d, 330);
    for (let i = 0; i < 12; i++) {
      watch(r, c.x, c.y);
      yield r.w8(100);
    }
    r.hat.vy = -60;
    r.to({ ex: -18, ey: 6, gx: 0, gy: 0 });
    yield r.w8(600);
    r.to({ ex: 0, ey: 0 });
  },
  // There was somebody in it.
  *ghost(r, d, last) {
    yield* shootsAt(r, d, last, last.col);
    const s = spirit(r, last.x, last.y, { d: -d });
    s.k = 0.1;
    startled(r, { gx: 7 * d, gy: -3 });
    smoke(r, s, 6);
    yield slide(r, s, "k", 1.1, 600, spring2);
    yield slide(r, s, "y", s.y + 40, 500);
    yield r.w8(400);
    // A hundred years of peace, and now this.
    s.cross = true;
    r.to({ sy: 0.82, b: -8 * d });
    yield arc(r, s, r.m.x + 52 * d, r.fl + 30, 20, 900);
    for (let i = 0; i < 4; i++) {
      slide(r, s, "rot", i % 2 ? 12 : -12, 150);
      r.fx("steam", at(r, s, { y: 110 - s.y - r.oy() - 66, vy: -30, s: 0.8, life: 0.6 }));
      r.kick({ b: -20 * d });
      yield r.w8(230);
    }
    // Tab takes its hat off.
    r.hat.vy = -90;
    r.to({ gy: 6, oL: 0.5, oR: 0.5, ear: -0.5, bl: 0.6 });
    yield r.w8(800);
    s.cross = false;
    slide(r, s, "rot", 0, 200);
    yield r.w8(500);
    // Well. It is nice out here, actually.
    open(r, { sy: 1, b: 0, bl: 0, gy: -4 });
    r.fx("heart", at(r, s, { y: 110 - s.y - r.oy() - 60, vy: -30, sway: 5, s: 0.8, life: 1.1 }));
    slide(r, s, "k", 0.5, 1800);
    yield arc(r, s, r.m.x - 60 * d, r.fl + 360, 30, 1900, ease);
    s.gone = true;
    r.burst("twinkle", 4, () => at(r, s, { y: 110 - s.y - r.oy() - 20, vx: rnd(-40, 40), vy: rnd(-40, 20), s: 0.8, life: 0.7 }));
    yield r.w8(300);
  },
};
CLIPS.bottles = function* (r) {
  // On its right, like the cactus.
  const d = yield* stage(r, 300, 1),
    x = r.m.x + clamp(roomAt(r, d) - 96, 130, 220) * d;
  // Puts them up, one after the other.
  const fence = put(r, x, r.base, [94, 4, 94, 62], drawFence, { back: true });
  fence.ky = 0.05;
  r.to({ gx: 6 * d });
  yield slide(r, fence, "ky", 1, 320, spring2);
  const all = [];
  for (let i = 0; i < 4; i++) {
    const b = put(r, x + (i * 40 - 60) * d, r.base + 44, [10, 4, 10, 36], drawBottle, { col: FLASKS[i], back: true });
    b.k = 0.01;
    slide(r, b, "k", 1, 260, spring2);
    all.push(b);
    S.pat();
    yield r.w8(170);
  }
  // Ten steps. Well, two.
  r.to({ oL: 0.6, oR: 0.6, brow: 0.5 });
  yield r.w8(350);
  yield* draws(r, d, 360);
  for (const b of all.slice(0, 3)) {
    yield* shootsAt(r, d, b, b.col);
    yield r.w8(b === all[0] ? 520 : 200);
    if (b === all[0]) {
      r.fx("steam", { x: 60 + 66 * d, y: 18, vy: -26, sway: 4, s: 0.8, life: 0.8 });
      yield r.w8(300);
    }
  }
  r.to({ brow: 0, oL: 1, oR: 1 });
  yield r.w8(450);
  yield* ends(r, "bottles", d, all[3], fence);
  yield* holsters(r);
  fence.leave(r);
  rest(r);
};

// ---- by the fire ----

PROP.harp = {
  at: "fix",
  o: [60, 98],
  p(g, m) {
    g.move(60 + m.mx, 97 + m.my);
    g.turn(-5, 0, 0);
    g.path("M-15 -4H15V4H-15Z", "#8a3a2a", "#4a1c12", 1.6, 1);
    g.path("M-17 -6Q0 -8 17 -6V-2.4H-17ZM-17 6Q0 8 17 6V2.4H-17Z", "#f0c04a", "#a9782a", 1.4, 1);
    g.path("M-10 4.6H10", "", "#a9782a", 1.2, 1);
  },
};
THINGS.harp = { c: [60, 98], low: 6, ends: { bounce: 4, bonk: 1 } };
COLORS.harp = ["#d5dbe8", "#8a3a2a"];
function drawFire(g, a) {
  const h = a.high2,
    t = a.age;
  // Stones around it, those at the back first.
  for (const [x, w] of [[-19, 6], [-7, 6.6], [6, 6], [18, 6.4]]) solid(g, `M${x - w} -7Q${x - w} -12.4 ${x} -12.6Q${x + w} -12 ${x + w} -7Z`, "#807b76", 1.4, 0.7);
  g.glow("", 0, -14, 30 + 26 * h, "#ffb35c", 0.5 * Math.min(1, h));
  tube(g, "M-21 -4L16 -12.4", 6.4, "#6b4a36", 0.8);
  tube(g, "M20 -4L-17 -12.4", 6.4, "#7a5540", 0.8);
  g.oval(16.6, -12.6, 2.2, 3, "#c9a17a", "#4a3022", 0.6, 1);
  g.oval(-17.6, -12.6, 2.2, 3, "#c9a17a", "#4a3022", 0.6, 1);
  g.path(`M-12 -5L-3 -7.4M4 -7L12 -5`, "", "#ff8a3c", 1.8, 0.6 + 0.3 * Math.sin(t * 6));
  // Tongues: each has a rhythm of its own.
  const tongues = [[-9, 5, 26, 0], [8, 5, 28, 2.1], [-3, 7, 44, 1.1], [4, 6, 36, 3.4]];
  for (const [layer, c, k] of [[0, "#d9622e", 1], [1, "#f09a3e", 0.74], [2, "#f9cf6b", 0.5], [3, "#fff0bd", 0.28]])
    for (const [x, w, l, o] of tongues) {
      const q = Math.sin(t * 8.3 + o) * 0.5 + Math.sin(t * 13.7 + o * 2) * 0.35,
        L = l * h * k * (1 + 0.16 * Math.sin(t * 9.1 + o * 3)),
        W = w * (0.4 + 0.6 * k),
        tx = x * (1 - 0.1 * k) + q * 4 * k + Math.sin(t * 2.1) * 2 * k,
        mx = x + q * 1.6;
      g.path(`M${f1(x - W)} -8Q${f1(mx - W * 1.3)} ${f1(-8 - L * 0.4)} ${f1(mx - W * 0.3)} ${f1(-8 - L * 0.66)}Q${f1(tx)} ${f1(-8 - L * 0.8)} ${f1(tx)} ${f1(-8 - L)}Q${f1(mx + W * 0.9)} ${f1(-8 - L * 0.7)} ${f1(mx + W * 1.2)} ${f1(-8 - L * 0.36)}Q${f1(x + W * 1.2)} -10 ${f1(x + W * 0.8)} -8Q${x} -5 ${f1(x - W)} -8Z`, c, "", 0, layer ? 0.95 : 0.88);
    }
  // Embers.
  for (let i = 0; i < 7; i++) {
    const q = (t * (0.5 + (i % 3) * 0.14) + i * 0.29) % 1;
    g.oval(Math.sin(i * 2.7 + q * 4) * (5 + q * 9), -16 - q * 58 * h, 1.1 * (1 - q) + 0.3, 1.1 * (1 - q) + 0.3, "#ffb04a", "", 0, (1 - q) * Math.min(1, h * 1.4));
  }
  for (const [x, w] of [[-24, 6], [-13, 6.6], [0, 7], [13, 6.4], [24, 6]]) solid(g, `M${x - w} 0.6Q${x - w - 0.6} -6 ${x - 1} -6.4Q${x + w} -6.4 ${x + w} 0.6Z`, "#99938c", 1.8, 0.8);
}
function drawCan(g, a) {
  solid(g, "M-11 -1.4V-23H11V-1.4Q0 2 -11 -1.4Z", STEEL, 3.4, 0.9);
  g.path("M-11 -20.4Q0 -17.4 11 -20.4V-5Q0 -2 -11 -5Z", "#b5553d", "", 0, 1);
  g.path("M7 -19.4Q9.6 -19.6 11 -20.4V-5Q9 -4 7 -3.8Z", "#7f3626", "", 0, 0.6);
  g.path("M-11 -18.8Q0 -15.8 11 -18.8M-11 -6.4Q0 -3.4 11 -6.4", "", "#ecdcb8", 1, 0.95);
  for (const [x, y, r] of [[-4, -11.4, 24], [2.4, -10.2, -18], [-0.6, -13.6, 5]]) {
    g.save();
    g.move(x, y);
    g.turn(r, 0, 0);
    g.path("M-3 0.6Q-3 -2 0 -2Q3 -2 3 0.8Q2 2.2 0.4 0.8Q-2 2 -3 0.6Z", "#ecdcb8", "", 0, 1);
    g.restore();
  }
  knob(g, 0, -23, 11, 3, STEEL, 0.6, 0.8);
  g.oval(0, -22.8, 9, 2.2, a.lid ? "#6d3a24" : "#ced4dc", "", 0, 1);
  if (a.lid) {
    for (const [x, y] of [[-4, -23], [2, -22.4], [5, -23.2]]) g.oval(x, y, 1.6, 0.9, "#a5643f", "", 0, 1);
    solid(g, "M-8 -24Q-18 -27 -19 -35Q-12 -35 -7 -26Z", "#ced4dc", 1, 0.6);
  }
}
function* plays(r, n, ms = 300) {
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    r.tw("mx", 9 * s, ms * 0.8);
    r.to({ b: 5 * s, t: 3 * s, oL: 0, oR: 0, c: 0.6 });
    if (Math.random() < 0.8) r.fx("note", { x: 60 + rnd(-20, 20), y: 60, vx: rnd(-16, 16), vy: rnd(-34, -20), sway: 6, s: rnd(0.7, 1.05), life: 1.5 });
    yield r.w8(ms);
  }
  r.tw("mx", 0, 100);
  r.to({ b: 0, t: 0 });
}
ENDS.campfire = {
  // Beans. Nobody has opened the can before.
  *beans(r, d, fire) {
    const can = put(r, fire.x - 4 * d, r.base + 12, [20, 4, 20, 34], drawCan);
    yield grows(r, can);
    r.setProp("");
    open(r, { gx: 7 * d });
    for (let i = 0; i < 6; i++) {
      can.shake = 1 + i * 0.7;
      slide(r, can, "kx", 1 + i * 0.07, 260);
      r.fx("steam", at(r, can, { y: 110 - can.y - r.oy() - 30, vy: -30, sway: 4, s: 0.6 + i * 0.1, life: 0.7 }));
      if (i === 3) r.to({ b: 8 * d, oL: 0.7, oR: 1.2 });
      yield r.w8(330);
    }
    startled(r);
    r.to({ b: -12 * d });
    yield r.w8(330);
    S.crush();
    can.gone = true;
    slide(r, fire, "high2", 1.9, 70, out).then(() => slide(r, fire, "high2", 1, 900));
    r.fx("boom", at(r, can, { y: 80, vy: 0, s: 1.3, grow: 1, life: 0.25 }));
    r.burst("bit", 22, () => at(r, can, { y: 78, vx: rnd(-190, 190), vy: rnd(-420, -160), g: 620, vr: 300, col: pick(["#b5502e", "#8e3a20", "#d97a4a"]), s: rnd(0.9, 1.5), life: rnd(0.8, 1.3) }));
    r.squeeze = true;
    r.kick({ b: -160 * d, sy: -5 });
    yield r.tw("soot", 0.7, 160);
    yield r.w8(700);
    r.squeeze = false;
    bored(r, { sy: 0.9 });
    yield r.w8(700);
    // One has come down on the tip of the hat.
    r.to({ gy: -8, oL: 1, oR: 1 });
    r.fx("bit", { x: 46, y: -40, vy: 60, g: 300, col: "#b5502e", s: 1.5, life: 0.5 });
    yield r.w8(600);
    r.hat.vy = 50;
    for (let i = 0; i < 3; i++) {
      r.to({ sy: i % 2 ? 1.04 : 0.92, oL: 0, oR: 0, c: -1, gy: 0 });
      yield r.w8(180);
    }
    for (let i = 0; i < 5; i++) {
      r.kick({ b: i % 2 ? 120 : -120 });
      r.burst("puff", 1, () => ({ x: rnd(30, 90), y: rnd(50, 100), vx: rnd(-80, 80), vy: -20, s: 0.7, grow: 0.4, life: 0.5 }));
      yield r.w8(90);
    }
    yield r.tw("soot", 0, 300);
  },
  // It is not the only one who knows this song.
  *duet(r, d, fire) {
    const p = pup(r, edgeOf(r, d), r.base, { d: -d });
    yield r.w8(500);
    // Out there, somebody answers.
    r.burst("note", 2, (i) => at(r, p, { x: 60 + clamp(p.x, 40, r.U - 40) - r.m.x - i * 14 * d, y: 40, vy: -24, sway: 6, s: 0.8, life: 1.3 }));
    startled(r, { gx: 7 * d });
    yield r.w8(800);
    yield slide(r, p, "x", fire.x + 62 * d, 1500);
    r.to({ sy: 0.88, b: -5 * d });
    yield r.w8(600);
    p.glad = 1;
    open(r, { sy: 0.92, b: 0, gx: 5 * d });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      yield* plays(r, 2, 280);
      open(r, { gx: 5 * d });
      yield slide(r, p, "howl", 1, 200);
      r.burst("note", 2, (k) => at(r, p, { x: 60 + p.x - r.m.x - 16 * d + k * 10, y: 34, vx: -10 * d, vy: -30, sway: 7, s: 0.9, life: 1.3 }));
      yield r.w8(450);
      yield slide(r, p, "howl", 0, 200);
    }
    // Both of them at once.
    slide(r, p, "howl", 1, 200);
    yield* plays(r, 6, 190);
    slide(r, p, "howl", 0, 300);
    r.setProp("");
    glad(r, { gx: 4 * d });
    r.burst("heart", 2, (i) => ({ x: 70 + i * 14, y: 40, vy: -30, sway: 5, s: 0.8, life: 1.2 }));
    yield r.w8(500);
    yield slide(r, p, "x", r.m.x + 44 * d, 600);
    slide(r, p, "low2", 1, 700);
    r.to({ b: 6 * d, sy: 0.88, oL: 0, oR: 0, c: 0.6 });
    yield r.w8(1800);
    slide(r, p, "low2", 0, 300);
    yield r.w8(300);
  },
  // The hat comes down, and that is that. Nearly.
  *ember(r, d, fire) {
    yield* plays(r, 4, 420);
    r.setProp("");
    r.to({ sy: 0.8, b: -7 * d, oL: 0.3, oR: 0.3, gy: 4 }, 0.5);
    r.hat.vy = 40;
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, c: 0.6 }, 0.5);
    for (let i = 0; i < 2; i++) {
      zzz(r);
      yield r.w8(900);
    }
    const s = put(r, fire.x, r.base + 50, [8, 8, 8, 8], (g, a) => {
      g.oval(0, 0, 2.6 + Math.sin(a.age * 20) * 0.6, 2.6, "#ffb35c", "#ff6a3c", 1, 1);
    });
    yield arc(r, s, r.m.x + 34, r.fl + 64, 46, 1700);
    s.gone = true;
    for (let i = 0; i < 5; i++) {
      r.fx("puff", { x: 96, y: 34, vx: rnd(-6, 6), vy: -34, s: 0.4 + i * 0.12, grow: 0.4, life: 0.8 });
      r.m.lit = 0;
      r.tw("soot", 0.1 * i, 100);
      yield r.w8(230);
    }
    // Something smells of paper.
    r.to({ oL: 0.7, oR: 0 });
    yield r.w8(260);
    r.to({ gx: 8, gy: -5, oL: 1, oR: 1 });
    yield r.w8(360);
    startled(r, { sy: 1.1, b: 0 });
    yield r.w8(160);
    yield* dash(r, r.m.x - 70 * d, 330);
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 24 : -20, ey: i % 2 ? 14 : -8 }, 1.8);
      r.fx("puff", { x: 90, y: 40, vx: i % 2 ? 60 : -60, vy: -20, s: 0.5, grow: 0.4, life: 0.5 });
      yield r.w8(120);
    }
    r.to({ ex: 0, ey: 0 });
    yield r.tw("soot", 0, 300);
    r.fx("steam", { x: 92, y: 30, vy: -22, s: 0.8, life: 0.9 });
    bored(r, { gx: 5 * d, b: 0, sy: 0.94 });
    yield r.w8(900);
  },
};
CLIPS.campfire = function* (r) {
  const d = yield* stage(r, 240),
    fire = put(r, r.m.x + 92 * d, r.base, [40, 4, 40, 110], drawFire, { high2: 0.1, high: 26, far: 190, tone: "#ff9a4a", move: (a) => { a.glow = a.high2 * (0.62 + 0.1 * Math.sin(a.age * 13)); } });
  yield grows(r, fire, 260);
  // Two stones. And again.
  r.to({ b: 11 * d, gx: 6 * d, gy: 4, sy: 0.9 });
  for (let i = 0; i < 3; i++) {
    r.kick({ b: 46 * d });
    r.fx("spark", at(r, fire, { y: 96, vx: rnd(-30, 30), vy: -40, s: 0.9, life: 0.3 }));
    yield r.w8(260);
  }
  yield slide(r, fire, "high2", 1, 500, spring2);
  open(r, { b: 0, gx: 5 * d, gy: 0, sy: 0.88 });
  fire.still = false;
  yield r.w8(600);
  Object.assign(r.m, { mx: 0, my: 0 });
  r.setProp("harp");
  yield r.w8(400);
  yield* plays(r, 6);
  yield* ends(r, "campfire", d, fire);
  if (r.prop) r.setProp("");
  yield slide(r, fire, "high2", 0.05, 500);
  smoke(r, fire, 3, 10);
  fire.leave(r);
  rest(r);
};

// ---- tea ----

function drawTable(g, a) {
  solid(g, "M-15 0Q-8 -5 -3 -5V-28H3V-5Q8 -5 15 0Q8 -1 3 0Q0 1.6 -3 0Q-8 -1 -15 0Z", "#c9b8a0", 1.6, 0.9);
  // A cloth that falls in folds, with a hem of lace.
  const sway = Math.sin(a.age * 1.4) * 0.6;
  let d = "M-49 -33",
    lace = "",
    folds = "";
  for (let i = 0; i < 10; i++) {
    const x = -49 + i * 9.8,
      y = -16 - (i % 2) * 2.4;
    d += i ? "" : `L${f1(-50 + sway)} ${y}`;
    d += `Q${f1(x + 4.9 + sway)} ${f1(y + 4)} ${f1(x + 9.8 + sway)} ${f1(-16 - ((i + 1) % 2) * 2.4)}`;
    lace += `M${f1(x + 4.9 + sway)} ${f1(y + 0.4)}h0`.replace("h0", `L${f1(x + 5 + sway)} ${f1(y + 0.4)}`);
    if (i) folds += `M${f1(x)} -31Q${f1(x + sway * 0.5 - 0.6)} -24 ${f1(x + sway)} ${f1(y - 1)}`;
  }
  solid(g, d + "L49 -33Z", "#f1ebe2", 2.4, 0.9);
  g.path(folds, "", "#a89a92", 1, 0.4);
  g.path(lace, "", "#c4a0a0", 1.6, 0.9);
  knob(g, 0, -33, 49, 5.4, "#faf6ef", 1.2, 0.9);
  g.oval(0, -33, 42, 4.2, "", "#d9b9b6", 0.8, 0.8);
  for (const [i, c] of a.cups.entries()) {
    if (!c) continue;
    const x = -28 + i * 56;
    knob(g, x, -34, 12, 2.6, "#f7f2ea", 0.8, 0.7);
    tube(g, `M${x + 7} -43Q${x + 13.6} -43.6 ${x + 12} -39.4Q${x + 10} -37 ${x + 6} -37.6`, 1.5, "#f7f2ea", 0.6);
    solid(g, `M${x - 8.4} -45.4H${x + 8.4}Q${x + 7.6} -36 ${x + 3} -35.2H${x - 3}Q${x - 7.6} -36 ${x - 8.4} -45.4Z`, "#f7f2ea", 2, 0.8);
    g.path(`M${x - 4.4} -40.6Q${x - 2} -42.8 ${x - 1} -40.4Q${x + 0.6} -42.6 ${x + 2.2} -40.4M${x - 1} -40.4V-38`, "", "#b9707a", 1, 0.9);
    knob(g, x, -45.4, 8.4, 1.9, "#f7f2ea", 0.4, 0.6);
    if (c.full) {
      g.oval(x, -45.2, 6.8, 1.3, "#8f5a34", "", 0, 1);
      warmAir(g, a, x, -47, 14, 0.8);
    }
    for (let k = 0; k < (c.sugar || 0); k++) solid(g, `M${f1(x - 3 + (k % 3) * 1.4)} ${-47 - k * 5}H${f1(x + 2 + (k % 3) * 1.4)}V${-51.6 - k * 5}H${f1(x - 3 + (k % 3) * 1.4)}Z`, "#fbf8f2", 1, 0.5);
  }
}
function drawPot(g, a) {
  tube(g, "M-15 -8Q-29 -9 -27 -19Q-25 -25 -16 -21", 2.8, "#f3ece2", 0.8);
  solid(g, "M13 -14Q20 -12 24 -21Q25 -25 30 -25.6L31.6 -22.6Q28 -20 27 -14Q24 -5 13 -4Z", "#f3ece2", 1.8, 0.9);
  solid(g, "M-16 -4C-23 -14 -17 -26 0 -26C17 -26 23 -14 16 -4Q13 0 8 0H-8Q-13 0 -16 -4Z", "#f3ece2", 4.4, 0.9);
  // A rose, painted by hand.
  g.path("M-10 -10Q-16 -13 -13 -16Q-9 -15 -10 -10ZM6 -8Q12 -7 12 -11Q8 -12.6 6 -8Z", "#7f9a6c", "", 0, 0.95);
  knob(g, -2, -12, 6.4, 5.8, "#c77f86", 1.4, 0);
  g.path("M-5.4 -12Q-4 -16 -0.6 -15Q2.6 -13.4 0.8 -10.8Q-2 -9.4 -3 -11.6Q-2.6 -13.4 -0.8 -12.8M-7 -10Q-3 -5.4 2.6 -8", "", "#8f4a54", 0.9, 0.85);
  g.path("M-13 -3Q0 0 13 -3", "", BRASS, 0.9, 0.9);
  g.path("M-15 -17Q-13 -22 -7 -23.6", "", WH, 1.6, 0.9);
  g.save();
  g.move(0, -26 - a.lid * 16);
  g.turn(a.lid * 16, 0, 0);
  solid(g, "M-10 1.4Q-7 -5 0 -5.4Q7 -5 10 1.4Q0 3.4 -10 1.4Z", "#f3ece2", 1.6, 0.8);
  g.path("M-9 0Q0 2.4 9 0", "", BRASS, 0.8, 0.9);
  knob(g, 0, -7, 2.4, 2.2, "#c77f86", 0.8, 0.6);
  g.restore();
}
function* sips(r, d, table, i) {
  r.to({ gx: 5 * d, gy: 4, b: 9 * d, [d > 0 ? "rx" : "lx"]: 8 * d, [d > 0 ? "ry" : "ly"]: -22 });
  yield r.w8(420);
  glad(r, { b: 4 * d });
  yield r.w8(500);
  table.cups[i].full = false;
  r.to({ rx: 0, ry: 0, lx: 0, ly: 0, b: 0, gy: 0 });
}
ENDS.tea = {
  // One lump, or two, or all of them.
  *sugar(r, d, table, i) {
    const c = table.cups[i];
    c.sugar = 0;
    for (let k = 0; k < 8; k++) {
      r.to({ gx: 5 * d, gy: 3 - k, oL: 1, oR: 1 });
      r.kick({ ear: 4 });
      c.sugar++;
      S.pat();
      yield r.w8(k < 2 ? 520 : 150);
      if (k === 1) {
        r.to({ gx: 0, gy: 0, b: -5 });
        yield r.w8(700);
      }
    }
    yield r.w8(400);
    yield* sips(r, d, table, i);
    c.sugar = 0;
    yield r.w8(500);
    // There it is.
    startled(r, { gx: 0 });
    r.squeeze = false;
    for (let k = 0; k < 12; k++) {
      r.kick({ b: k % 2 ? 60 : -60 });
      r.to({ oL: 1.2 + k * 0.05, oR: 1.2 + k * 0.05 });
      yield r.w8(60);
    }
    for (const s of [1, -1, 1, -1, 1]) {
      r.burst("twinkle", 2, () => ({ x: rnd(20, 100), y: rnd(40, 100), vy: -30, s: 0.7, life: 0.5 }));
      yield* dash(r, r.m.x - 110 * d * (s > 0 ? 1 : -0.9), 620);
    }
    for (let k = 0; k < 3; k++) {
      yield r.tw("turn", 2, 340, lin);
      r.m.turn = 0;
    }
    // And there it goes.
    r.to({ sy: 0.62, oL: 0.15, oR: 0.15, ear: -1, b: 7 }, 0.6);
    yield r.w8(1500);
    open(r, { sy: 1, b: 0, ear: 0.4 });
    yield r.w8(300);
  },
  // The lid has a visitor.
  *mouse(r, d, table, i, pot) {
    for (let k = 0; k < 3; k++) {
      pot.shake = 1.5;
      slide(r, pot, "lid", 0.25, 90).then(() => slide(r, pot, "lid", 0, 90));
      r.to({ gx: 6 * d, gy: 1, oL: 1.2, oR: 1.2 });
      yield r.w8(420);
    }
    const m = mouse(r, pot.x, pot.y + 16, {
      d: -d,
      wears(g) {
        g.move(-2, -10);
        g.size(0.32, 0.32);
        HATS.bow(g, 0);
      },
    });
    m.k = 0.3;
    slide(r, m, "k", 1, 260, out);
    slide(r, pot, "lid", 1, 160, spring2);
    startled(r, { gx: 6 * d });
    yield arc(r, m, table.x - 4 * d, table.y + 37, 26, 420);
    slide(r, pot, "lid", 0, 260);
    yield r.w8(700);
    // It is wearing the same thing.
    r.to({ gx: 5 * d, b: 8 * d, oL: 1.3, oR: 0.7 });
    yield r.w8(700);
    for (let k = 0; k < 2; k++) {
      yield* FLOURISH.curtsy(r);
      yield slide(r, m, "ky", 0.7, 160);
      yield slide(r, m, "ky", 1, 200, spring2);
    }
    // So there is a second cup after all.
    const c = table.cups[1 - i];
    c.full = true;
    r.burst("heart", 2, (k) => at(r, m, { x: 60 + m.x - r.m.x + k * 12, y: 110 - m.y - r.oy() - 24, vy: -28, sway: 5, s: 0.7, life: 1.1 }));
    m.run = true;
    yield slide(r, m, "x", table.x + (-28 + (1 - i) * 56) * 0.5, 300);
    m.run = false;
    yield* sips(r, d, table, i);
    c.full = false;
    glad(r);
    yield r.w8(800);
    m.exit = (a) => {
      a.run = true;
      a.d = d;
      Object.assign(a, { g: 700, low: 0, vx: 220 * d, vy: 120 });
      a.landed = (q) => q.goesOff(d);
    };
  },
  // It had been boiling a moment ago.
  *hot(r, d, table, i) {
    yield* sips(r, d, table, i);
    open(r);
    yield r.w8(400);
    r.to({ bl: 1, oL: 1.3, oR: 1.3 });
    yield r.w8(250);
    startled(r, { sy: 1.2, bl: 1 });
    r.m.sick = 0;
    for (let k = 0; k < 5; k++) {
      r.burst("steam", 2, (q) => ({ x: q ? 98 : 24, y: 42, vx: q ? 60 : -60, vy: -30, s: 0.9, life: 0.6 }));
      r.kick({ ear: 14 });
      yield r.w8(120);
    }
    for (const s of [1, -1, 1]) yield* dash(r, r.m.x - 130 * d * s, 480);
    // The skirt makes a good fan.
    r.to({ sy: 0.94 });
    for (let k = 0; k < 8; k++) {
      r.hat.vx = k % 2 ? 260 : -260;
      r.to({ b: k % 2 ? 8 : -8, bl: 1 - k / 8 });
      r.fx("gust", { x: 60 + (k % 2 ? 40 : -40), y: 90, vx: k % 2 ? 90 : -90, s: 0.6, life: 0.3 });
      yield r.w8(150);
    }
    bored(r, { b: 0, bl: 0, sy: 0.92 });
    r.fx("steam", { x: 60, y: 90, vy: -20, s: 0.9, life: 1 });
    yield r.w8(800);
  },
};
CLIPS.tea = function* (r) {
  const d = yield* stage(r, 190),
    i = d > 0 ? 0 : 1,
    table = put(r, r.m.x + 88 * d, r.base, [62, 4, 62, 100], drawTable, { cups: [null, null] });
  yield grows(r, table);
  const pot = put(r, table.x, r.base + 34, [34, 4, 34, 50], drawPot, { d: -d, lid: 0 });
  yield grows(r, pot, 320, 0.8);
  for (const k of [i, 1 - i]) {
    table.cups[k] = { full: false, sugar: 0 };
    S.pat();
    r.to({ gx: 5 * d, gy: 2 });
    yield r.w8(230);
  }
  yield* FLOURISH.curtsy(r);
  // Pours. From rather high up.
  r.to({ [d > 0 ? "ex" : "ax"]: 14 * d, gy: -2, gx: 5 * d });
  slide(r, pot, "y", pot.y + 34, 350);
  yield slide(r, pot, "rot", -32 * d, 350);
  const tea = put(r, pot.x - 30 * d, pot.y + 5, [14, 40, 14, 10], (g, a) => stream(g, { x0: 0, y0: 0, run: 2, h: 27, w: 4.6, col: "#c4803f", rim: "#7a4a22", t: a.age, from: a.from, to: a.to }), { d, from: 0, to: 0 });
  yield flows(r, tea);
  yield r.w8(320);
  table.cups[i].full = true;
  yield r.w8(260);
  yield dries(r, tea);
  tea.gone = true;
  r.to({ ex: 0, ax: 0 });
  slide(r, pot, "rot", 0, 250);
  yield slide(r, pot, "y", r.base + 34, 300);
  for (let k = 0; k < 2; k++) {
    r.fx("steam", at(r, table, { x: 60 + table.x - r.m.x - 28 * d, y: 60, vy: -22, sway: 5, s: 0.7, life: 1.1 }));
    yield r.w8(230);
  }
  yield* ends(r, "tea", d, table, i, pot);
  pot.leave(r);
  yield r.w8(150);
  table.leave(r);
  rest(r);
};

// ---- the rope ----

// Half of the time it is in front, half of the time behind.
class SkipRope extends Actor {
  constructor(r) {
    super(r.m.x, r.fl);
    this.ph = Math.PI;
    this.v = 0;
    this.flat = 0; // 1: over the head, like a rotor
    this.knot = 0;
    this.calm = true;
  }
  size() {
    return [110, 24, 110, 220];
  }
  step(dt, r) {
    this.x = r.m.x;
    this.y = r.fl + r.m.y;
    this.ph += this.v * dt;
    if (this.leaving) this.v *= 0.9;
  }
  arc(g, front) {
    // From one way of being swung to the other: the one goes while the other one comes.
    if (this.flat > 0.01 && front) {
      const k = 70 + 10 * Math.sin(this.ph * 3);
      g.oval(0, -104, k, 9, "", "#ff5f9e", 3, 0.9 * this.flat);
      g.oval(Math.cos(this.ph) * k, -104 + Math.sin(this.ph) * 9, 4, 4, "#ffd84d", "#a9782a", 1, this.flat);
    }
    const seen = (1 - this.flat) * (1 - this.knot);
    if (seen < 0.01 || Math.cos(this.ph) > 0 !== front) return;
    const y = -46 + Math.sin(this.ph) * 78;
    g.path(`M-44 -42C-74 ${f1(y)} 74 ${f1(y)} 44 -42`, "", "#d63a7c", 4.4, seen);
    g.path(`M-44 -42C-74 ${f1(y)} 74 ${f1(y)} 44 -42`, "", "#ff8fbd", 2.4, seen);
    for (const s of [-1, 1]) g.path(`M${44 * s} -42L${36 * s} -38`, "", "#ffd84d", 6, seen);
  }
  paintBack(g) {
    this.arc(g, false);
  }
  paint(g) {
    this.arc(g, true);
    if (this.knot < 0.01) return;
    for (const y of [-20, -38, -56]) g.path(`M-40 ${y}Q0 ${y + 13} 38 ${y - 5}`, "", "#ff5f9e", 4, this.knot);
    g.oval(6, -32, 6 * this.knot, 5 * this.knot, "#ff8fbd", "#d63a7c", 2, this.knot);
  }
}
// n rounds, each in so many milliseconds.
function* skips(r, rope, n, ms) {
  for (let i = 0; i < n; i++) {
    rope.v = (Math.PI * 2000) / ms;
    const left = (((rope.ph - Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
      wait = ((Math.PI * 2 - left) / rope.v) * 1000;
    yield r.w8(Math.max(16, wait - ms * 0.22));
    r.jump(clamp(ms * 0.36, 90, 210));
    r.kick({ sy: 1.6, ear: 4 });
    S.step(i % 2);
    yield r.w8(ms * 0.3);
  }
}
ENDS.rope = {
  // A little too much at once.
  *knot(r, d, rope) {
    yield* skips(r, rope, 6, 300);
    rope.v = 0;
    slide(r, rope, "knot", 1, 160);
    S.fold();
    r.tw("qx", 0.7, 150, spring2);
    startled(r, { sy: 1.12 });
    yield r.w8(700);
    for (let i = 0; i < 3; i++) {
      r.jump(140);
      r.to({ t: i % 2 ? 10 : -10, gx: i % 2 ? 6 : -6 });
      yield r.w8(330);
    }
    // Over it goes, stiff as a board.
    r.to({ gx: 0 });
    yield r.tw("spin", 90 * d, 520, inn);
    S.crush();
    dust(r, 5);
    yield r.w8(900);
    r.to({ gy: -4, oL: 0.6, oR: 0.6 });
    yield r.w8(700);
    r.tw("spin", 0, 360);
    r.jump(220);
    yield r.w8(420);
    yield* tremble(r, 7);
    slide(r, rope, "knot", 0, 120);
    r.tw("qx", 1, 260, spring2);
    r.burst("bit", 8, () => ({ x: 60, y: rnd(50, 90), vx: rnd(-200, 200), vy: rnd(-160, 0), g: 420, vr: 400, col: pick(["#ff5f9e", "#ffd84d"]), s: 1.2, life: 0.6 }));
    glad(r, { bl: 0.6, t: 0 });
    yield r.w8(700);
    r.to({ bl: 0 });
  },
  // Over its head, like a rotor. It is sure that it will work.
  *rotor(r, d, rope) {
    yield* skips(r, rope, 5, 260);
    slide(r, rope, "flat", 1, 220);
    rope.v = 26;
    open(r, { gy: -7, sy: 1.1 });
    yield r.w8(700);
    // On tiptoe. Flap, flap. Any moment now.
    r.to({ sy: 1.2, oL: 0, oR: 0, c: -1 });
    for (let i = 0; i < 14; i++) {
      r.to({ lx: i % 2 ? -9 : 0, rx: i % 2 ? 9 : 0, t: i % 2 ? 4 : -4 });
      if (i % 4 === 0) r.jump(90);
      yield r.w8(110);
    }
    r.to({ lx: 0, rx: 0, t: 0, oL: 0.3, oR: 0, gy: 5 });
    yield r.w8(600);
    // No.
    r.to({ oL: 0.7, oR: 0.7, gy: 0 });
    rope.v = 8;
    yield r.w8(400);
    slide(r, rope, "flat", 0, 220);
    rope.v = 0;
    r.to({ sy: 0.9, ear: -0.4, gx: 0 });
    yield r.w8(900);
    glad(r, { sy: 1 });
    yield r.w8(500);
  },
  // All the way to a hundred. The audience is on its feet.
  *record(r, d, rope) {
    for (const ms of [330, 270, 220, 180]) {
      yield* skips(r, rope, 4, ms);
      r.fx("twinkle", { x: rnd(0, 120), y: rnd(0, 40), vy: -10, s: 1, life: 0.6 });
    }
    r.to({ oL: 0.7, oR: 0.7, brow: 0.6 });
    // The big one: twice round in one jump.
    r.to({ sy: 0.74 });
    rope.v = 12;
    yield r.w8(260);
    r.to({ sy: 1.14, brow: 0 });
    rope.v = 34;
    r.jump(430);
    r.tw("turn", 2, 620);
    yield r.w8(760);
    r.m.turn = 0;
    rope.v = 0;
    rope.ph = Math.PI;
    glad(r, { sy: 1 });
    for (let i = 0; i < 4; i++) {
      r.burst("bit", 6, () => ({ x: rnd(-30, 150), y: rnd(-60, 0), vx: rnd(-40, 40), vy: 60, g: 60, sway: 14, vr: rnd(-300, 300), col: pick(["#ff5f9e", "#ffd84d", "#7fa3ff", "#5fd48a"]), s: rnd(1, 1.6), life: 1.5 }));
      yield r.w8(230);
    }
    yield* FLOURISH.curtsy(r);
    r.to({ sy: 0.8, oL: 0.3, oR: 0.3 });
    sweat(r, -1);
    yield r.w8(900);
  },
};
CLIPS.rope = function* (r) {
  const d = freeSide(r),
    rope = enter(r, new SkipRope(r));
  r.to({ ear: 0.7, gy: 2 });
  yield r.w8(500);
  // First a few slow ones.
  rope.v = 3;
  open(r, { gy: -4 });
  yield r.w8(500);
  yield* skips(r, rope, 3, 620);
  // Hm. That was the foot.
  if (Math.random() < 0.5) {
    rope.v = 0;
    r.kick({ t: 60, sy: -3 });
    bored(r, { gy: 6 });
    yield r.w8(700);
    cross(r, { gy: 0 });
    yield r.w8(300);
  }
  open(r, { gy: 0 });
  yield* skips(r, rope, 5, 400);
  glad(r);
  yield* ends(r, "rope", d, rope);
  rope.leave();
  rest(r);
};
