// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What nobody tells you about. Whoever cannot stop knocking on Tab finds out, and everybody whom it can be meets it in a way of
// their own. Nothing of that is written down anywhere: not here, and not on the disk.

// ---- knocking ----

const TENTH = 10, // that is when
  tally3 = { n: 0, at: -1e9 };
// One more. Returns whether that was the one.
function knocked() {
  tally3.n = Clock.now - tally3.at < 1500 ? tally3.n + 1 : 1;
  tally3.at = Clock.now;
  if (tally3.n < TENTH) return false;
  tally3.n = 0;
  return true;
}

// ---- things that belong to it ----

// A sheet on two nails. pict: what is on it.
function drawPoster(g, a) {
  g.path("M-2 0V-62M2 0V-62", "", "#5b4b40", 7, 1);
  g.path("M0 0V-62", "", "#a5744a", 6, 1);
  g.save();
  g.move(0, -78);
  g.turn(Math.sin(a.age * 2) * 1.2 + (a.hangs || 0), 0, -30);
  solid(g, "M-25 -31L-8 -32L10 -30L25 -31L24 -4L25 28L6 30L-14 28L-25 30L-24 2Z", "#f0dcae", 2.2, 0.95);
  a.pict(g, a);
  for (const x of [-20, 20]) g.oval(x, -27, 1.8, 1.8, "#5b6178", "#3a3d45", 0.8, 1);
  g.restore();
}
// Its own face, the way the sheriff has drawn it.
function drawFace2(g, hat, more) {
  g.path("M-14 16L-13 -10H4L14 0L15 16Z", "#fbfcff", "#5b4b40", 1.8, 1);
  g.path("M4 -10L6 -1L14 0Z", "#dfe6fb", "#5b4b40", 1.2, 1);
  g.oval(-5, 5, 1.9, 2.7, INK, "", 0, 1);
  g.oval(6, 5, 1.9, 2.7, INK, "", 0, 1);
  if (hat) {
    g.save();
    g.move(-3, -9);
    g.size(0.5, 0.5);
    HATS[hat](g, 0);
    g.restore();
  }
  if (more) more();
}
const STAR5 = (x, y, k) => `M${f1(x)} ${f1(y - 5 * k)}L${f1(x + 1.5 * k)} ${f1(y - 1.6 * k)}L${f1(x + 5 * k)} ${f1(y - 1.4 * k)}L${f1(x + 2.2 * k)} ${f1(y + 0.8 * k)}L${f1(x + 3.2 * k)} ${f1(y + 4.4 * k)}L${f1(x)} ${f1(y + 2.4 * k)}L${f1(x - 3.2 * k)} ${f1(y + 4.4 * k)}L${f1(x - 2.2 * k)} ${f1(y + 0.8 * k)}L${f1(x - 5 * k)} ${f1(y - 1.4 * k)}L${f1(x - 1.5 * k)} ${f1(y - 1.6 * k)}Z`;
// A moustache on a string. It is not false, it is only not grown.
const drawFalse = (g) => g.path("M0 0Q-7 6 -13 2Q-17 0 -19 -4Q-15 -2 -12 -3Q-8 -6 0 -2Q8 -6 12 -3Q15 -2 19 -4Q17 0 13 2Q7 6 0 0Z", "#3a2a20", "#1f1610", 1.2, 1);
// On its face, wherever that is.
const onFace = (r, a, up = 26) => {
  a.move = (q) => {
    q.x = r.m.x + r.v.gx * 0.9 + r.v.b * 0.25;
    q.y = r.fl + up + r.m.y - r.y + (r.v.sy - 1) * 26 - r.v.gy * 0.7;
    q.rot = r.v.b * 0.8 + r.m.spin;
  };
  return a;
};
// They bite, although nobody is in them. Somebody has wound them up.
function drawTeeth(g, a) {
  const o = a.open9 * 26;
  for (const s of [1, -1]) {
    g.save();
    g.turn(s > 0 ? -o * 0.5 : o * 0.5, -13, 0);
    solid(g, s > 0 ? "M-15 -1Q-16 -11 0 -12Q16 -11 15 -1Z" : "M-15 1Q-16 10 0 11Q16 10 15 1Z", "#ff8fa6", 1.8, 0.95);
    let t = "";
    for (let i = 0; i < 6; i++) t += s > 0 ? `M${-13 + i * 4.4} -6H${-9.4 + i * 4.4}V0Q${-11 + i * 4.4} 1 ${-13 + i * 4.4} 0Z` : `M${-13 + i * 4.4} 5H${-9.4 + i * 4.4}V0Q${-11 + i * 4.4} -1 ${-13 + i * 4.4} 0Z`;
    g.path(t, WH, "#a5a9bf", 0.8, 1);
    g.restore();
  }
  if (a.key5) {
    g.save();
    g.move(-17, 0);
    g.size(Math.cos(a.age * 14), 1);
    g.path("M0 0H-6M-6 -4Q-13 -7 -13 0Q-13 7 -6 4Z", "#e2bd63", "#a5834a", 1.4, 1);
    g.restore();
  }
}
function drawSlipper(g, a) {
  solid(g, "M-20 5Q-23 0 -18 -2H-2Q4 -12 14 -10Q23 -7 22 2Q22 6 17 6H-16Q-19 6 -20 5Z", "#c2657c", 2.4, 0.95);
  g.path("M-19 6H20", "", "#7a4a20", 3.4, 1);
  g.path("M0 -3Q8 -12 17 -7", "", "#fff0f6", 3, 1);
  g.oval(11, -11, 4.4, 4.2, "#fff0f6", "#c9a0b0", 1.2, 1);
}
// A hat that stands on its head. Somebody may live in it.
function drawTophat2(g) {
  g.path("M-26 -34C-20 -14 -8 -3 4 0C10 -2 20 -16 27 -34Z", "#4a4fc4", "#2f3390", 1.8, 1);
  g.path("M-6 -24L-3.6 -20.4L0.6 -20.2L-2 -16.8L-1 -12.8L-5 -14.4L-8.4 -12L-8.4 -16.2L-11.6 -18.8L-7.6 -20Z", "#ffd84d", "", 0, 1);
  g.oval(12, -23, 3.4, 3.4, "#ffe9a0", "", 0, 1);
  g.path("M-42 -36C-24 -28 26 -28 44 -36C36 -42 -34 -42 -42 -36Z", "#5a60dc", "#2f3390", 1.8, 1);
}
// All that one ever sees of it. out5: how far it looks out.
function drawBunny(g, a) {
  const o = a.out5,
    e = Math.sin(a.age * 3) * 3 + a.ear;
  if (o < 0.03) return;
  g.move(0, 46 * (1 - o));
  // What of it is below the brim is in there.
  for (const s of [-1, 1]) {
    g.save();
    g.turn(s * 7 + e * 0.6 * s + (s > 0 ? 8 * (a.bend || 0) : 0), 3 * s, -22);
    solid(g, `M${3 * s - 4} -20Q${5 * s - 7} -44 ${5 * s} -50Q${5 * s + 7} -44 ${3 * s + 4} -20Z`, WH, 1.8, 0.9);
    g.path(`M${3 * s} -24Q${5 * s - 2} -38 ${5 * s} -44Q${5 * s + 2.6} -38 ${3 * s + 1.4} -24Z`, "#ffc2dc", "", 0, 0.9);
    g.restore();
  }
  solid(g, "M-13 0Q-15 -22 0 -24Q15 -22 13 0Z", WH, 2.4, 0.95);
  peep(g, [[-5 + a.hx, -13 + a.hy * 0.4], [5 + a.hx, -13 + a.hy * 0.4]], 1.7, 2.4, { lid: a.lid, joy: a.joy });
  g.path("M-1.6 -7.6H1.6L0 -5.8ZM0 -5.8V-3M-9 -7L-15 -8M-9 -5L-15 -4M9 -7L15 -8M9 -5L15 -4", "#ff8fa6", "#a5a9bf", 1, 0.9);
  g.path("M-2 -3.4H2V0.4H-2ZM0 -3.4V0.4", WH, "#a5a9bf", 0.8, 1);
}
// A log with a band round it. Until just now it was somebody.
function drawLog2(g, a) {
  solid(g, "M-17 0L-16 -44Q0 -50 16 -44L17 0Q0 5 -17 0Z", "#a5744a", 3.4, 0.95);
  g.path("M-9 -38Q-11 -20 -9 -4M2 -40Q0 -22 3 -3M10 -36Q12 -24 10 -8", "", "#7a5232", 1.6, 0.8);
  g.oval(0, -45, 15.6, 5, "#e2c088", "#8f5f3c", 1.6, 1);
  g.oval(0, -45, 9, 2.8, "", "#b98a5a", 1.2, 1);
  g.oval(0, -45, 3.6, 1.2, "", "#b98a5a", 1.2, 1);
  if (a.band3) {
    g.path("M-17 -34Q0 -29 17 -34V-27Q0 -22 -17 -27Z", "#d8394f", "#9c2236", 1.2, 1);
    g.path("M-16 -31Q-28 -30 -34 -22L-29 -20Q-24 -26 -16 -27Z", "#d8394f", "#9c2236", 1.2, 1);
  }
}
// Paid with this: strokes, five and five. long4: how much of it has come out.
function drawTill(g, a) {
  const l = 74 * a.long4;
  if (l > 2) {
    solid(g, `M-12 -24V${f1(-24 - l)}Q-6 ${f1(-27 - l)} 0 ${f1(-24 - l)}Q6 ${f1(-21 - l)} 12 ${f1(-24 - l)}V-24Z`, "#fbfcff", 1.4, 0.9);
    let d = "";
    for (let k = 0; k < 2; k++) {
      const y = -34 - k * 18;
      for (let i = 0; i < 4; i++) if (y - 10 > -24 - l + 4) d += `M${-7 + i * 4} ${y}V${y - 9}`;
      if (y - 10 > -24 - l + 4) d += `M-9 ${y - 1}L8 ${y - 8}`;
    }
    if (d) g.path(d, "", "#5b6178", 1.6, 1);
    if (a.long4 > 0.95) {
      g.path(`M-8 -70H8`, "", "#5b6178", 1.4, 1);
      g.oval(0, -80, 5.6, 5.6, "#ffd84d", "#a87516", 1.4, 1);
      g.path("M0 -83V-77", "", "#a87516", 1.4, 1);
    }
  }
  // An old one, with a handle. The new ones do not go "ping".
  tube(g, "M19 -15L25 -19", 2.6, "#c9a24e", 0.8, 0.6);
  knob(g, 25.4, -20.4, 2.9, 2.9, "#d8394f", 1, 0.9);
  solid(g, "M-20 -8C-21.6 -18 -18 -28 -11 -28H11C18 -28 21.6 -18 20 -8Z", "#5a8f7a", 3, 0.95);
  solid(g, "M-10 -26H10V-20.6H-10Z", "#2b4a3f", 0, 0.7);
  g.path("M-6 -23.3h0.1M0 -23.3h0.1M6 -23.3h0.1", "", "#9fe0c2", 2.4, 1);
  for (let i = 0; i < 8; i++) knob(g, -10.5 + (i % 4) * 7, -16.8 + (i > 3 ? 4.4 : 0), 2.3, 1.9, i === 3 ? "#ffcf5a" : i === 7 ? "#e8707c" : "#f3efe2", 0.7, 0.7);
  // The part that matters.
  const o = a.in7 || 0;
  solid(g, "M-24 0V-7Q-24 -9 -22 -9H22Q24 -9 24 -7V0Z", "#a8744a", 1.8, 0.95);
  if (o > 0.05) {
    g.path(`M-21 -7H21V${f1(-6 + 7 * o)}H-21Z`, "#4a3222", "", 0, 1);
    for (const x of [-14, -9, 3, 8, 13]) g.oval(x, -4 + 1.6 * o, 3.4, 1.6, "#ffd35c", "#a87516", 0.8, o);
  }
  solid(g, `M-22 ${f1(-6.6 + 6.6 * o)}H22V${f1(-0.4 + 6.4 * o)}H-22Z`, "#c08a58", 1.2, 0.9);
  knob(g, 0, -3.4 + 6.4 * o, 2, 1.7, "#ffcf5a", 0.7, 0.8);
}
// What one may do, and what one may not. Rolled down from above. down7: how far.
function drawLesson(g, a) {
  const l = 92 * a.down7;
  if (l > 3) {
    solid(g, `M-58 0V${f1(l)}H58V0Z`, "#fbf6e6", 1.6, 0.95);
    if (a.down7 > 0.8) {
      const q = Math.sin(a.age * 7) * 3;
      // On the left: no.
      g.save();
      g.move(-28, 44);
      g.path("M-14 22L-13 -2H3L13 8L14 22Z", "#ffffff", "#5b6178", 1.8, 1);
      g.path("M-7 13V15M5 13V15M-9 8l4 2M7 8l-4 2", "", INK, 2, 1);
      g.path(`M${f1(22 + q)} -16L${f1(8 + q)} -4M${f1(8 + q)} -4l1 -5M${f1(8 + q)} -4l5 0`, "", "#d98f5a", 5, 1);
      g.path("M-20 -26L20 30M20 -26L-20 30", "", "#d8394f", 3.6, a.wrong || 0);
      g.restore();
      // On the right: yes, as often as you like.
      g.save();
      g.move(28, 44);
      g.path("M-14 22L-13 -2H3L13 8L14 22Z", "#ffffff", "#5b6178", 1.8, 1);
      g.path("M-9 14Q-6 10 -3 14M3 14Q6 10 9 14", "", INK, 2, 1);
      g.path(`M${f1(-14 + q * 2)} -9Q${f1(q * 2)} -17 ${f1(14 + q * 2)} -9`, "", "#d98f5a", 6, 1);
      g.path("M0 -30C-3 -36 -11 -34 -10 -28C-9 -23 -3 -20 0 -17C3 -20 9 -23 10 -28C11 -34 3 -36 0 -30Z", "#ff7d9a", "#d63a7c", 1.2, a.right2 || 0);
      g.restore();
      g.path("M0 12V80", "", "#c9b48a", 1.4, 1);
    }
  }
  g.path(`M-62 ${f1(l)}H62`, "", "#8f5f3c", 5.4, 1);
  solid(g, "M-62 -5H62V5H-62Z", "#a5744a", 1.4, 0.95);
}
// One question among many. It has weight.
function drawQuestion(g, a) {
  const u = a.straight2;
  for (const [c, w] of [["#2f4fb0", 8.4], ["#5f8ddb", 5.4]]) {
    if (u > 0.5) g.path("M0 -30V-12", "", c, w, 1);
    else g.path(`M${f1(-8 + 6 * u)} ${f1(-22 - 4 * u)}Q${f1(-8 + 6 * u)} ${f1(-31 + u)} ${f1(u * 0.5)} -31Q${f1(9 - 8 * u)} -31 ${f1(8 - 7 * u)} -22Q${f1(7 - 6 * u)} -17 0 -12`, "", c, w, 1);
    g.oval(0, -3, w * 0.5, w * 0.5, c, "", 0, 1);
  }
}
const question = (r, x, y, more) => put(r, x, y, [14, 4, 14, 36], drawQuestion, Object.assign({ low: 0, sides: 360, d: 1, straight2: 0 }, more));
// A cable full of small lamps. at7: where it is tied up, one place after the other. on7: how bright.
const LAMPS = ["#ff7d9a", "#ffd84d", "#7fe0a8", "#7fb0ff"];
function drawLamps(g, a) {
  const pts = a.at7.map(([x, y]) => [x - a.x, a.y - y]);
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  const bulbs = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1] = pts[i],
      sag = 16;
    d += `Q${f1((x0 + x1) / 2)} ${f1((y0 + y1) / 2 + sag * 2)} ${f1(x1)} ${f1(y1)}`;
    for (const p of [0.2, 0.5, 0.8]) bulbs.push([mix(x0, x1, p), mix(y0, y1, p) + sag * 4 * p * (1 - p) + 5]);
  }
  g.path(d, "", "#2f4a3c", 3.6, 1);
  g.path(d, "", "#7fb89a", 1.8, 1);
  bulbs.forEach(([x, y], i) => {
    const on = a.on7 * (0.75 + 0.25 * Math.sin(a.age * 6 + i * 1.7));
    if (on > 0.05) g.glow("", x, y, 15, LAMPS[i % 4], 0.6 * on);
    g.oval(x, y, 3.2, 4.4, tone("#8d95a6", LAMPS[i % 4], clamp(on * 1.3, 0, 1)), "#5b6178", 0.8, 1);
  });
}
// Hats, one on top of the other. list: which ones, from below.
const TOWER2 = ["flower", "cap", "santa", "party", "witch", "toque"];

// ---- one for everybody ----

const EGGS = {
  // So that was what the knocking was good for. It has been pumping.
  *none(r) {
    const x0 = clamp(r.m.x, Math.min(110, r.U / 2), Math.max(r.U - 110, r.U / 2));
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 1, oL: 1.2 + i * 0.2, oR: 1.2 + i * 0.2, c: 0.5, ear: 0.4, gx: 0, gy: -2, lx: -4 * i, rx: 4 * i });
      r.tw("qx", 1.12 + i * 0.1, 160, spring2);
      r.tw("qy", 1.08 + i * 0.07, 160, spring2);
      S.pat();
      yield r.w8(260);
    }
    // It must not laugh now.
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 36 : -36 });
      yield r.w8(80);
    }
    // Pffft.
    const s = x0 > r.U / 2 ? -1 : 1,
      wide = Math.min(210, r.U * 0.3),
      high = clamp(r.Hh - r.fl - 120, 0, 240);
    let was = [r.m.x, 0],
      n = 0;
    r.to({ oL: 1.6, oR: 1.6, gy: 0, lx: 0, rx: 0, ear: -0.8 });
    S.glide();
    yield r.fn("balloon", 2500, (p) => {
      const e = Math.pow(Math.sin(p * Math.PI), 0.7),
        x = mix(r.m.x, clamp(mix(was[0], x0, 0.08) + 0, r.lo, r.hi), 0) * 0 + clamp(x0 + s * (wide * Math.sin(p * 9.4) + 46 * Math.sin(p * 23)) * e, r.lo, r.hi),
        y = high * e * (0.62 + 0.38 * Math.sin(p * 14.5 - 1.2));
      const a = (Math.atan2(x - was[0], Math.max(0.5, y - was[1])) * 180) / Math.PI;
      r.m.x = mix(r.m.x, x, Math.min(1, p * 6));
      r.m.y = y;
      r.m.spin = nears(r.m.spin, p > 0.9 ? 0 : clamp(a, -150, 150), 9, 0.016);
      r.m.qx = mix(1.32, 0.62, p);
      r.m.qy = mix(1.22, 0.58, p);
      if (n++ % 3 === 0) r.burst("puff", 1, () => ({ x: 60 + rnd(-8, 8), y: 104 - r.m.y, vx: rnd(-30, 30), vy: rnd(10, 60), s: rnd(0.5, 0.9) * (1 - p * 0.5), grow: 0.4, life: 0.5 }));
      was = [x, y];
    }, lin);
    Object.assign(r.m, { y: 0, spin: 0 });
    S.pat();
    r.kick({ sy: -5 });
    r.to({ sy: 0.86, oL: 0.5, oR: 1.1, gx: 0, gy: 0, ear: -0.4 });
    yield r.w8(700);
    // So small, all of a sudden. It takes its corner, and blows.
    for (let i = 0; i < 4; i++) {
      r.to({ ex: -26, ey: 46, ear: 0.6, oL: 0.05, oR: 0.05, c: 0.4, sy: 0.94, bl: 0.5 });
      yield r.w8(200);
      r.to({ sy: 1.06 });
      const k = 0.62 + (i + 1) * 0.105;
      r.tw("qx", i === 3 ? 1 : k, 190, spring2);
      r.tw("qy", i === 3 ? 1 : k - 0.02, 190, spring2);
      S.pat();
      yield r.w8(210);
    }
    r.to({ ex: 0, ey: 0, ear: 1.1, oL: 1.1, oR: 1.1, bl: 0, c: 0, sy: 1 });
    yield r.w8(300);
    glad(r, { ear: 1 });
    yield r.w8(600);
  },
  // So much for so little: it has not paid for one cup of coffee.
  *cowboy(r) {
    const d = yield* stage(r, 250),
      p = put(r, r.m.x + 78 * d, r.base, [32, 4, 32, 114], drawPoster, { d: 1, pict: (g) => {
        g.save();
        g.move(0, 2);
        drawFace2(g, "cowboy");
        g.restore();
        for (const x of [-14, 0, 14]) g.path(STAR5(x, 24, 0.9), "#d8394f", "", 0, 1);
      } });
    yield grows(r, p, 300);
    S.land(0.4);
    r.to({ gx: 6 * d, gy: -3, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
    // That one looks familiar. Something about the eyes.
    r.to({ b: 9 * d, oL: 0.6, oR: 1.2 });
    yield r.w8(500);
    r.to({ gx: 0, b: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    startled(r, { gx: 6 * d });
    yield r.w8(400);
    yield* looksAround(r, 240);
    const m = onFace(r, put(r, r.m.x, r.fl + 26, [22, 8, 22, 8], drawFalse, { k: 0.1 }));
    slide(r, m, "k", 1.05, 200, spring2);
    S.pat();
    r.to({ oL: 0.5, oR: 0.5, c: 0.4 });
    yield r.w8(400);
    // The law. It has four legs, and a star.
    const c = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.2, onHead: (g) => { g.move(1, -8); g.size(0.5, 0.5); HATS.cowboy(g, 0); }, sees: [p.x, r.base + 80] });
    r.to({ gx: 6 * d });
    yield slide(r, c, "x", p.x + 66 * d, clamp(Math.abs(c.x - p.x) * 3, 900, 2300), glide);
    yield r.w8(700);
    // It looks at the picture. It looks at Tab. It looks at the picture.
    c.sees = [r.m.x, r.fl + 40];
    for (let i = 0; i < 3; i++) {
      r.fx("note", { x: 60 - 20 * d, y: 30, vx: -14 * d, vy: -24, sway: 5, s: 0.8, life: 1 });
      r.to({ gx: 0, gy: -5, b: i % 2 ? 4 : -4 });
      if (i === 1) c.sees = [p.x, r.base + 80];
      yield r.w8(420);
    }
    c.sees = [r.m.x, r.fl + 40];
    yield r.w8(300);
    c.sqV = 1.6;
    c.d = d;
    yield slide(r, c, "x", c.x + 60 * d, 700, inn);
    // That went well. It is a very good moustache. It only does not hold.
    glad(r, { gx: 0, gy: 0, b: 0 });
    yield r.w8(300);
    m.move = null;
    Object.assign(m, { g: 600, vy: 40, vr: 120 * d, low: 4, sides: 180 });
    yield r.w8(420);
    c.d = -d;
    c.sqV = 3;
    r.fx("bang", off(r, c, 0, 74, { vy: -16, s: 1.2, life: 0.7 }));
    r.to({ oL: 1.7, oR: 1.7, c: 0.4, gx: 7 * d });
    yield r.w8(500);
    // Who has a hat has an exit.
    r.hat.vy = 130;
    r.to({ gx: 4 * d, gy: 2, sy: 0.92, b: 9 * d, oL: 0, oR: 0, c: -0.6, ex: -18, ey: 0 });
    yield r.w8(450);
    r.fx("heart", off(r, c, 0, 72, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    c.joy = true;
    yield r.w8(700);
    c.leave(r);
    m.leave(r);
    p.leave(r);
  },
  // It has had enough of being knocked on. It has only been sitting there all the time.
  *bow(r) {
    r.kick({ ear: 10 });
    r.hat.vx = 260;
    r.to({ oL: 1.4, oR: 1.4, gy: -6 });
    yield r.w8(300);
    const [x, y] = crownOf(r),
      f = put(r, x, y, [34, 30, 34, 34], (g, a) => {
        g.size(0.28 + 0.72 * Math.abs(Math.sin(a.age * (a.sits6 ? 2.4 : 17))), 1);
        HATS.bow(g, 0);
        g.path("M-2 -10Q-7 -20 -12 -19M2 -10Q7 -20 12 -19", "", "#d63a7c", 1.6, 1);
        g.oval(-12, -19, 1.8, 1.8, "#d63a7c", "", 0, 1);
        g.oval(12, -19, 1.8, 1.8, "#d63a7c", "", 0, 1);
      }, { sudden: true, sits6: false, d: 1 });
    hatAway(r, 30000);
    const flies4 = function* (u, w, ms) {
      const x0 = f.x,
        y0 = f.y;
      yield r.fn("flits", ms, (p) => {
        f.x = mix(x0, u, ease(p));
        f.y = mix(y0, w, ease(p)) + Math.sin(p * Math.PI * 2.4) * 15 + Math.sin(p * Math.PI) * 12;
        f.rot = Math.sin(p * 13) * 12;
        r.g.gx = clamp((f.x - r.m.x) / 14, -8, 8);
        r.g.gy = clamp((r.fl + 40 - f.y) / 12, -8, 6);
      }, lin);
    };
    const s = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      top = (h) => Math.min(r.fl + h, r.Hh - 30);
    yield* flies4(r.m.x + 60 * s, top(150), 900);
    // Its bow! It has feelers.
    yield* flies4(clamp(r.m.x - 70 * s, 20, r.U - 20), top(120), 900);
    for (let i = 0; i < 3; i++) {
      // Nearly.
      r.to({ sy: 0.84 });
      yield r.w8(110);
      r.to({ sy: 1.14, ex: 6 * Math.sign(f.x - r.m.x), ey: -20 }, 1.6);
      r.jump(230);
      const u = clamp(r.m.x + [64, -56, 40][i] * s, 20, r.U - 20);
      yield* flies4(u, top([96, 150, 110][i]), 560);
      r.to({ ex: 0, ey: 0, sy: 1 });
      yield* until(r, () => !r.air, 900);
    }
    // It gives up. It sits down, and keeps quite still.
    r.to({ sy: 0.9, oL: 0.6, oR: 0.6, gx: 0, gy: 5, ear: -0.4, brow: -0.6 });
    yield r.w8(900);
    yield* flies4(r.m.x + 2, r.fl + 48, 1000);
    f.sits6 = true;
    f.rot = 0;
    onFace(r, f, 42);
    r.to({ gx: 0, gy: 1, oL: 1.3, oR: 1.3, ear: 0.6, brow: 0, c: 0 });
    yield r.w8(1000);
    glad(r, { bl: 0.7 });
    yield r.w8(600);
    // Now it goes home by itself.
    f.move = null;
    f.sits6 = false;
    yield* flies4(crownOf(r)[0], crownOf(r)[1] + 2, 700);
    f.gone = f.sudden = true;
    r.hat.kind = "bow";
    r.hat.at = 1;
    r.hat.back = 0;
    r.kick({ sy: -2, ear: 6 });
    S.pat();
    r.burst("twinkle", 5, () => ({ x: 46 + rnd(-20, 20), y: 26 + rnd(-14, 14), vy: -8, s: 1, life: 0.7 }));
    r.to({ oL: 1, oR: 1, sy: 1 });
    yield r.w8(400);
  },
  // Something in there has come loose.
  *grandpa(r) {
    const d = yield* stage(r, 230);
    r.kick({ sy: -3 });
    r.to({ oL: 1.5, oR: 1.5, c: 0.6, gx: 5 * d, gy: 4 });
    const t = put(r, r.m.x + 14 * d, r.fl + 26, [20, 14, 20, 16], drawTeeth, { open9: 0, key5: true, low: 12, k: 0.4, sides: 180 });
    slide(r, t, "k", 1, 160);
    yield arc(r, t, r.m.x + 62 * d, r.base + 13, 40, 460);
    S.pat();
    t.bites = true;
    // They have been wound up. They are in the best of moods.
    const chat = (n, ms, dx) =>
      r.fn("chatter", ms, (p) => {
        t.open9 = Math.abs(Math.sin(p * n * Math.PI));
        t.y = r.base + 13 + Math.abs(Math.sin(p * n * 0.5 * Math.PI)) * 9;
        t.x += dx;
        t.d = Math.sign(dx) || t.d;
        r.g.gx = clamp((t.x - r.m.x) / 12, -8, 8);
      }, lin);
    r.to({ gy: 5, oL: 1.1, oR: 1.1, c: 0 });
    for (let i = 0; i < 3; i++) r.later(i * 300, () => S.pat());
    yield chat(8, 1000, 0.7 * d);
    // Here! At once!
    r.to({ brow: 0.7, sy: 0.92 });
    yield r.w8(200);
    chat(16, 2100, 0.62 * d);
    yield go(r, clamp(t.x + 6 * d, r.lo, r.hi), { v: 74, rate: 13, lean: 8, brow: 0.7 });
    r.to({ sy: 0.78, b: 16 * d, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 62 }, 1.7);
    S.land(0.4);
    r.tws.delete("chatter");
    yield r.w8(220);
    // Got them. They have got it, too.
    t.move = (q) => {
      const [x, y] = d > 0 && r.tip ? r.tip : [r.m.x + 34 * d, r.fl + 40];
      q.x = x;
      q.y = y;
      q.open9 = 0.25;
    };
    t.key5 = false;
    S.pat();
    r.to({ sy: 1.12, oL: 1.7, oR: 1.7, brow: 0, c: 0.6, b: 0, ex: 14, ey: -8, ax: 0, ay: 0 }, 1.7);
    for (let i = 0; i < 6; i++) {
      r.to({ ex: i % 2 ? 24 : -4, ey: i % 2 ? 4 : -14 });
      r.kick({ b: i % 2 ? 60 : -60 });
      yield r.w8(110);
    }
    // Into the glass, where they belong.
    const s = clearAt(r, d) > 90 ? d : -d,
      w = put(r, r.m.x + 72 * s, r.base, [18, 4, 18, 44], (g, a) => {
        g.path("M-14 -34L-11 -2Q0 2 11 -2L14 -34", "#cfe8ff", "#8fb7dd", 2, 0.5);
        g.path("M-13 -25Q0 -21 13 -25L11 -3Q0 1 -11 -3Z", "#8cc8f4", "", 0, 0.55 + 0.1 * Math.sin(a.age * 4));
        g.path("M-10 -30L-8.6 -12", "", WH, 2, 0.8);
      }, { k: 0.1 });
    slide(r, w, "k", 1, 200, spring2);
    yield r.w8(240);
    t.move = null;
    r.to({ ex: 20 * s, ey: 10, b: 12 * s }, 1.7);
    yield arc(r, t, w.x, r.base + 17, 50, 420);
    slide(r, t, "k", 0.72, 90);
    t.open9 = 0;
    r.burst("drop", 6, (i) => off(r, w, (i - 2.5) * 3, 32, { vx: (i - 2.5) * 26, vy: rnd(-140, -70), g: 460, s: 0.8, life: 0.6 }));
    S.pat();
    r.to({ ex: 0, ey: 0, b: 0, sy: 1, oL: 0.8, oR: 0.8, gx: 5 * s, gy: 4 });
    yield r.w8(500);
    // They smile. They cannot do anything else.
    for (let i = 0; i < 3; i++) r.fx("bubble", off(r, w, rnd(-5, 5), 28, { vy: -24, sway: 3, s: 0.5, life: 0.8 }));
    glad(r, { gx: 5 * s });
    yield r.w8(700);
    yield arc(r, t, r.m.x, r.fl + 24, 40, 420);
    t.gone = true;
    w.leave(r);
    r.kick({ sy: -2 });
    S.pat();
    yield r.w8(300);
  },
  // She does not have to get up for that.
  *grandma(r) {
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6, brow: 0.7, sy: 0.96 });
    yield r.w8(700);
    // Down there, without looking.
    r.to({ [r.m.x < r.U / 2 ? "ex" : "ax"]: 0, sy: 0.88, b: 8, ex: 18, ey: 66 });
    yield r.w8(300);
    const s = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      l = put(r, r.m.x + 20, r.fl + 12, [24, 14, 24, 14], drawSlipper, { k: 0.2, d: s, unmirrored: true });
    slide(r, l, "k", 1, 160);
    S.pat();
    r.to({ sy: 1.06, b: -16 * s, ex: s > 0 ? -20 : 26, ey: -14, ear: 1.1, brow: 0.9, oL: 0.8, oR: 0.8 }, 1.4);
    l.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = x;
      a.y = y + 6;
      a.rot = -40 * s;
    };
    yield r.w8(620);
    // Everybody who has had a grandmother ducks now.
    r.to({ b: 19 * s, ex: s > 0 ? 26 : -26, ey: 8, sy: 1.1 }, 1.9);
    yield r.w8(80);
    l.move = null;
    S.glide();
    const x0 = l.x,
      y0 = l.y,
      far = s > 0 ? r.U + 70 : -70,
      n = [0];
    const spins2 = (from, to, ms, high) =>
      r.fn("slipper", ms, (p) => {
        l.x = mix(from, to, p);
        l.y = y0 + Math.sin(p * Math.PI) * high;
        l.rot += 19 * s;
        if (n[0]++ % 4 === 0) r.fx("dash", at(r, l, { vx: -120 * s, vy: 0, s: 0.8, life: 0.25 }));
      }, lin);
    yield spins2(x0, far, clamp(Math.abs(far - x0) * 1.2, 300, 900), 12);
    r.to({ b: 0, ex: 0, ey: 0, sy: 1, brow: 0.3, oL: 0.5, oR: 0.5 });
    // Wait for it.
    yield r.w8(650);
    r.to({ gx: 5 * s, gy: -2 });
    yield r.w8(300);
    l.x = l.seenX = s > 0 ? -70 : r.U + 70;
    l.rot = l.seenR = 0;
    spins2(l.x, r.m.x - 40 * s, clamp(Math.abs(l.x - r.m.x) * 1.1, 400, 1100), 26).then(() => { l.back8 = true; });
    yield* until(r, () => l.back8, 1500);
    // She has not even turned round.
    S.pat();
    r.to({ [s > 0 ? "ax" : "ex"]: -30 * s, [s > 0 ? "ay" : "ey"]: 20, oL: 0.3, oR: 0.3 });
    slide(r, l, "rot", 0, 200);
    yield r.w8(400);
    arc(r, l, r.m.x - 14 * s, r.fl + 6, 10, 300);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 6 });
    yield r.w8(320);
    slide(r, l, "k", 0.02, 160).then(() => { l.gone = true; });
    r.kick({ sy: -2 });
    // And now it is good again. There is a biscuit.
    r.to({ brow: 0, oL: 0.9, oR: 0.9, b: 0, gx: 0, gy: 2 });
    yield r.w8(400);
    glad(r, { bl: 0.7 });
    r.burst("heart", 3, (i) => ({ x: 40 + i * 20, y: 20, vy: -26, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(800);
  },
  // Have you tried to turn it off and on again?
  *coder(r) {
    // In the middle of it.
    r.to({ gx: 5, gy: -3, ear: 1, oL: 1.1, oR: 0.6, b: 5 });
    yield r.w8(160);
    r.stop();
    const w = put(r, r.m.x, Math.min(r.fl + 128, r.Hh - 24), [16, 18, 16, 18], (g, a) => {
        g.turn(a.turned2, 0, 0);
        solid(g, "M-10 -14H10V-11Q10 -5 2 0Q10 5 10 11V14H-10V11Q-10 5 -2 0Q-10 -5 -10 -11Z", "#eef3ff", 2, 0.95);
        const q = a.sand;
        g.path(`M${f1(-7 * (1 - q))} ${f1(-9 + 8 * q)}H${f1(7 * (1 - q))}L0 -1ZM-8 12Q0 ${f1(12 - 12 * q)} 8 12Z`, "#e2b457", "", 0, 1);
      }, { turned2: 0, sand: 0 });
    for (let k = 0; k < 2; k++) {
      yield slide(r, w, "sand", 1, 700, lin);
      yield slide(r, w, "turned2", 180, 260);
      w.turned2 = 0;
      w.sand = 0;
      // A line of it is in the wrong place.
      const x = r.m.x;
      for (const q of [9, -7, 4]) {
        r.tw("x", clamp(x + q, r.lo, r.hi), 60);
        r.tw("qx", 1 + q * 0.012, 60);
        S.pat();
        yield r.w8(60);
      }
      r.tw("x", x, 60);
      yield r.tw("qx", 1, 60);
    }
    w.leave(r);
    yield r.w8(200);
    // Off.
    S.crush();
    r.tw("qx", 1.35, 90);
    yield r.tw("qy", 0.03, 90, inn);
    r.fx("flash", { x: 60, y: 74, s: 0.7, grow: 1, life: 0.2 });
    yield r.tw("qx", 0.02, 120, inn);
    const dot = put(r, r.m.x, r.fl + 36, [30, 24, 30, 20], (g, a) => {
      g.glow("", 0, 0, 14 * a.lit7, "#cfe8ff", 0.8 * a.lit7);
      g.oval(0, 0, 2.4 * a.lit7, 2.4 * a.lit7, WH, "", 0, a.lit7);
      // One block. Two. Three. They always take the same time, and it is always too long.
      for (let i = 0; i < 4; i++) g.path(`M${-19 + i * 10} 14H${-11 + i * 10}V20H${-19 + i * 10}Z`, i < a.done2 ? "#5fe0b0" : "#3a4058", "#5a6288", 0.8, a.load);
    }, { lit7: 1, load: 0, done2: 0, d: 1 });
    slide(r, dot, "lit7", 0.4, 500);
    yield r.w8(900);
    slide(r, dot, "load", 1, 200);
    yield r.w8(350);
    for (let i = 0; i < 4; i++) {
      dot.done2 = i + 1;
      S.pat();
      yield r.w8(i === 2 ? 900 : 230);
    }
    slide(r, dot, "load", 0, 150);
    r.to(pose({ oL: 0, oR: 0, c: 0 }));
    r.fx("flash", { x: 60, y: 74, s: 0.7, grow: 1, life: 0.2 });
    yield r.tw("qx", 1.2, 110, out);
    r.tw("qx", 1, 240, spring2);
    dot.gone = true;
    yield r.tw("qy", 1, 240, spring2);
    r.kick({ sy: 3, ear: 9 });
    yield r.w8(300);
    // First the one, then the other.
    r.to({ oL: 1 });
    yield r.w8(260);
    r.to({ oR: 1 });
    r.burst("note", 3, (i) => ({ x: 48 + i * 14, y: 26 - i * 6, vy: -22, sway: 4, s: 0.8, life: 1 }));
    yield r.w8(400);
    // Hello. Have we met?
    r.to({ ear: 1.2, ex: 6, ey: -12, gx: 0, gy: 0 });
    for (let i = 0; i < 3; i++) {
      r.kick({ ear: i % 2 ? -8 : 8 });
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0 });
    glad(r);
    yield r.w8(600);
  },
  // Usually it is the other way round.
  *wizard(r) {
    const d = yield* stage(r, 230);
    r.hat.vy = 210;
    r.kick({ sy: 3 });
    r.to({ oL: 1.5, oR: 1.5, gy: -7 });
    yield r.w8(300);
    const h0 = hatFrom(r, "wizard", 60000),
      X = r.m.x + 84 * d;
    slide(r, h0, "rot", 180 * d, 520);
    yield arc(r, h0, X, r.base + 40, 70, 560);
    h0.gone = h0.sudden = true;
    const b = beast(r, X, r.base + 38, [24, 4, 24, 70], drawBunny, { out5: 0, d: -d, bend: 0, move: () => {}, exit: (a) => { slide(r, a, "out5", 0, 160).then(() => { a.gone = true; }); } }),
      h = put(r, X, r.base, [46, 4, 46, 44], drawTophat2, { sudden: true, d: 1 });
    h.sqV = -3;
    S.land(0.4);
    r.to({ gx: 6 * d, gy: 2, oL: 1.1, oR: 1.1 });
    yield r.w8(500);
    for (let i = 0; i < 2; i++) {
      h.shake = 2;
      S.pat();
      yield r.w8(230);
    }
    yield slide(r, b, "out5", 1, 300, spring2);
    b.sees = [r.m.x, r.fl + 40];
    startled(r, { gx: 6 * d });
    yield r.w8(700);
    // It has something of Tab's.
    const w = put(r, X - 16 * d, r.base + 48, [30, 30, 30, 30], (g) => {
      g.path("M0 12L0 -14", "", "#2b2540", 5, 1);
      g.path("M0 12L0 -14", "", "#6a5a8c", 3, 1);
      g.path(STAR5(0, -18, 1.3), "#ffe9a0", "#c98a12", 1.2, 1);
    }, { rot: 0, k: 0.1, d: 1 });
    slide(r, w, "k", 1, 160, spring2);
    r.to({ oL: 1.2, oR: 1.2, b: 7 * d });
    for (let i = 0; i < 3; i++) {
      slide(r, w, "rot", (i % 2 ? 24 : -50) * d, 200);
      r.burst("twinkle", 3, () => off(r, w, -10 * d + rnd(-8, 8), 18 + rnd(-6, 6), { vx: -rnd(20, 90) * d, vy: rnd(-30, 30), s: rnd(0.7, 1.1), life: 0.6 }));
      yield r.w8(220);
    }
    // And where is Tab now?
    poof(r, 10);
    r.m.qx = r.m.qy = 0.02;
    yield r.w8(700);
    b.joy = true;
    for (let i = 0; i < 2; i++) {
      b.sqV = -2.4;
      yield r.w8(260);
    }
    b.joy = false;
    // Down there it is getting narrow.
    h.shake = 3;
    b.sqV = 3;
    yield r.w8(300);
    slide(r, b, "out5", 0, 160);
    w.leave(r);
    yield r.w8(300);
    const x0 = r.m.x;
    r.m.x = clamp(X, r.lo, r.hi);
    h.comesForward(r);
    r.to(pose({ oL: 1.3, oR: 1.3, ear: 1.1 }));
    r.m.qx = r.m.qy = 0.05;
    r.m.y = 0;
    r.tw("qx", 0.52, 260, spring2);
    r.tw("qy", 0.62, 260, spring2);
    yield r.tw("y", 26, 260, spring2);
    r.to({ gx: 0, gy: -5 });
    yield r.w8(700);
    r.to({ gx: -6 });
    yield r.w8(300);
    r.to({ gx: 6 });
    yield r.w8(300);
    // From in here it all looks quite different.
    glad(r, { gx: 0 });
    yield r.w8(500);
    r.to({ sy: 0.8 });
    yield r.w8(140);
    r.to({ sy: 1.16, oL: 1.1, oR: 1.1 }, 1.7);
    h.sqV = -2;
    S.pat();
    r.tw("qx", 1, 420, spring2);
    r.tw("qy", 1, 420, spring2);
    const from = r.m.x,
      y0 = r.m.y;
    yield r.fn("out6", 480, (p) => {
      r.m.x = mix(from, x0, ease(p));
      r.m.y = y0 * (1 - p) + 4 * 46 * p * (1 - p);
    }, lin);
    r.m.y = 0;
    r.kick({ sy: -4 });
    r.to({ sy: 1, gx: 6 * d });
    yield slide(r, b, "out5", 1, 260, spring2);
    b.sees = [r.m.x, r.fl + 40];
    yield r.w8(300);
    // One bows to a colleague.
    r.to({ b: 14 * d, sy: 0.92, oL: 0, oR: 0, c: 0.4 });
    b.sqV = -3;
    yield r.w8(600);
    r.to({ b: 0, sy: 1, oL: 1, oR: 1, c: 0 });
    yield slide(r, b, "out5", 0, 200);
    b.gone = true;
    const h2 = put(r, h.x, r.base + 40, [62, 46, 62, 90], (g) => drawHat(g, "wizard", 0), { rot: 180, sudden: true });
    h.gone = h.sudden = true;
    slide(r, h2, "rot", 360, 480);
    yield arc(r, h2, crownOf(r)[0], crownOf(r)[1], 60, 520);
    h2.gone = h2.sudden = true;
    r.hat.kind = "wizard";
    r.hat.at = 1;
    r.hat.back = 0;
    r.kick({ sy: -3 });
    S.pat();
    yield r.w8(300);
  },
  // It has been watching the whole time. It is a quick learner.
  *pirate(r) {
    const s = r.m.x > r.U / 2 ? -1 : 1,
      // From the side, or on a large screen from above, where that is nearer.
      far = Math.abs(edgeOf(r, s) - r.m.x) > 700,
      p = bird(r, far ? r.m.x + 600 * s : edgeOf(r, s), far ? r.Hh + 50 : Math.min(r.fl + 220, r.Hh - 40), PARROT, { fly: true, d: -s, ox: bestSeat(r), tuft: "#ff8f9e" });
    r.to({ gx: 6 * s, gy: -6, ear: 0.8 });
    slide(r, p, "x", r.m.x + p.ox, clamp(Math.abs(p.x - r.m.x) * 1.8, 700, 1500), out);
    yield slide(r, p, "y", seatHigh(r), clamp(Math.abs(p.x - r.m.x) * 1.8, 700, 1500));
    p.fly = false;
    p.move = (a) => onHat(r, a);
    S.pat();
    r.hat.y = 6;
    r.kick({ sy: -3 });
    r.to({ gx: 0, gy: -7, oL: 1.2, oR: 1.2 });
    yield r.w8(500);
    glad(r, { gy: -4 });
    yield r.w8(500);
    // Knock. Knock knock knock.
    r.to({ oL: 0.9, oR: 0.9 });
    for (let i = 0; i < TENTH; i++) {
      slide(r, p, "bow2", 1, 50).then(() => slide(r, p, "bow2", 0, 70));
      p.sqV = -1.4;
      p.rot = 0;
      slide(r, p, "rot", 34 * p.d, 50).then(() => slide(r, p, "rot", 0, 80));
      r.kick({ sy: -2.4, ear: i % 2 ? 6 : -6 });
      r.hat.y = 7;
      S.pat();
      r.to({ oL: Math.max(0.3, 0.9 - i * 0.07), oR: Math.max(0.3, 0.9 - i * 0.07), gy: -7, brow: Math.min(0.9, i * 0.12) });
      yield r.w8(170);
    }
    yield r.w8(400);
    // It looks at whoever has taught it that.
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6, brow: 0.9 });
    yield r.w8(900);
    p.d = -p.d;
    yield* parrotSays(r, p, 2);
    // It is a good imitation, though.
    r.to({ brow: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(200);
    glad(r, { gy: -3 });
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: i % 2 ? 2.4 : -2.4 });
      yield r.w8(140);
    }
    p.move = null;
    p.fly = true;
    p.goesOff(s, 260);
    p.move = (a, dt) => {
      a.x += 240 * s * dt;
      a.y += 150 * dt;
      if (a.y > r.Hh + 80 || a.x < -90 || a.x > r.U + 90) a.gone = true;
    };
    p.away = null;
    yield r.w8(500);
  },
  // Somebody has touched the switch.
  *astronaut(r) {
    const d = yield* stage(r, 200),
      high = clamp(r.Hh - r.fl - 150, 24, 84),
      up = [];
    r.to({ oL: 1.3, oR: 1.3, ear: 1, gx: 0, gy: 3 });
    const afloat = (a, y, sway, i) => {
      a.fl0 = a.y;
      a.goal9 = y;
      a.move = (q, dt) => {
        if (q.drops6) return;
        q.fl0 = nears(q.fl0, q.goal9, 0.9, dt);
        q.y = q.fl0 + Math.sin(q.age * 1.3 + i) * 7;
        q.x += Math.sin(q.age * 0.7 + i * 2) * sway * dt;
        q.rot += (i % 2 ? 26 : -20) * dt;
      };
      up.push(a);
      return a;
    };
    // Everything that lay in a drawer.
    const list = [
      ["#e2a93c", (g) => { g.path("M-14 0H8L15 0", "", "#a87516", 6, 1); g.path("M-14 0H8", "", "#ffd84d", 4, 1); g.path("M8 -2L15 0L8 2Z", "#ffe9c8", "#5b4b40", 0.8, 1); }],
      ["", (g) => { solid(g, "M-9 9V-7H9V9Q0 12 -9 9Z", "#e5707f", 1.8, 0.95); g.path("M9 -4Q16 -4 15 2Q14 6 9 5", "", "#a83a5e", 2.4, 1); }],
      ["", (g) => { solid(g, "M-11 -11H11V11H-11Z", "#fff1a8", 1.6, 0.95); g.path("M-6 -4H6M-6 1H4M-6 6H5", "", "#c9b15a", 1.4, 1); }],
      ["", (g) => drawApple(g, {})],
    ];
    list.forEach(([, f], i) => {
      const a = put(r, clamp(r.m.x + [-62, 58, 104, -20][i] * d, 24, r.U - 24), r.base + 12, [18, 16, 18, 18], f, { k: 0.1, low: 10, sides: 180, bounce: 0.35 });
      slide(r, a, "k", 1, 200, spring2);
      afloat(a, r.fl + [70, 96, 48, 128][i] * (high / 84), 14, i);
    });
    r.later(200, () => S.pat());
    r.to({ lx: -5, rx: 5, sy: 1.04 });
    r.tw("y", high, 2600, ease);
    r.tw("spin", 26 * d, 2600);
    yield r.w8(900);
    // The tea has come out of its cup. It has become a ball.
    const t = afloat(put(r, up[1].x, up[1].y, [12, 12, 12, 12], (g, a) => {
      const q = Math.sin(a.age * 5) * 1.6;
      g.oval(0, 0, 8 + q, 8 - q, "#b5713a", "#8a4f24", 1.2, 0.9);
      g.oval(-2.6, -3, 2.2, 1.6, WH, "", 0, 0.6);
    }, { k: 0.1, low: 6 }), r.fl + 120 * (high / 84), 10, 5);
    slide(r, t, "k", 1, 300);
    r.to({ gx: 5 * d, gy: -4 });
    yield r.w8(1100);
    // It tries to swim. It does not get anywhere, but beautifully.
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? 22 : -10, ey: i % 2 ? 20 : -10, ax: i % 2 ? -22 : 10, ay: i % 2 ? 20 : -6, lx: i % 2 ? 9 : -9, rx: i % 2 ? -9 : 9 });
      r.tw("spin", (i % 2 ? 12 : 30) * d, 420);
      yield r.w8(420);
    }
    // There it is. A lever, and next to it an arrow that points down.
    const v = put(r, r.m.x + 44 * d, r.fl + high + 34, [22, 24, 22, 30], (g, a) => {
      solid(g, "M-12 -14H12V16H-12Z", "#dfe4ee", 2.2, 0.95);
      g.path("M0 9V-2M-4 5L0 9L4 5", "", "#5f8ddb", 2.4, 1);
      g.path(`M0 -8L${f1(Math.sin(a.pull4 * 2 - 1) * 14)} ${f1(-10 - Math.cos(a.pull4 * 2 - 1) * 12)}`, "", "#5b6178", 3.4, 1);
      g.oval(Math.sin(a.pull4 * 2 - 1) * 15, -10 - Math.cos(a.pull4 * 2 - 1) * 13, 3.6, 3.6, "#e5405e", "#9c2236", 1.2, 1);
    }, { k: 0.1, pull4: 0, d });
    slide(r, v, "k", 1, 200, spring2);
    r.tw("spin", 0, 400);
    r.to({ gx: 6 * d, gy: 0, oL: 1.2, oR: 1.2, ax: 0, ay: 0, lx: 0, rx: 0, [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 14 });
    yield r.w8(520);
    yield slide(r, v, "pull4", 1, 140, inn);
    S.land(0.4);
    v.leave(r);
    // Everything remembers what it weighs.
    const h = r.m.y;
    r.to({ oL: 1.7, oR: 1.7, c: 0.5, ex: 0, ey: 0, sy: 1.1 });
    for (const [i, a] of up.entries()) {
      if (i === 3) {
        // It is right above it by now, and still has not noticed.
        slide(r, a, "x", r.m.x, 500);
        a.goal9 = Math.min(r.fl + 150, r.Hh - 20);
        continue;
      }
      a.drops6 = true;
      Object.assign(a, { g: 1300, vy: 0, vr: rnd(-160, 160) });
      if (a === t) a.landed = (q) => {
        r.burst("drop", 8, (n) => off(r, q, (n - 3.5) * 3, 4, { vx: (n - 3.5) * 34, vy: rnd(-120, -40), g: 460, col: "#b5713a", s: 0.8, life: 0.5 }));
        q.gone = true;
      };
    }
    yield r.fn("y", Math.sqrt((2 * h) / 1300) * 1000 + 40, (p) => { r.m.y = h * (1 - p * p); }, lin);
    r.m.y = 0;
    r.kick({ sy: -7 });
    S.land(1);
    dust(r, 6);
    r.to({ sy: 0.9, c: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(700);
    // The apple is a little late. It always is.
    const a = up[3];
    if (!a.gone) {
      a.move = null;
      yield falls5(r, a, r.fl + 84);
      r.kick({ sy: -5, ear: 8 });
      r.to({ oL: 0.02, oR: 0.02, brow: 0.5 });
      Object.assign(a, { g: 900, vx: 90 * d, vy: 160, vr: 300 * d });
      yield r.w8(700);
    }
    r.to({ brow: 0, oL: 0.8, oR: 0.8, sy: 1, gx: 0 });
    yield r.w8(200);
    glad(r);
    yield r.w8(500);
    for (const q of up) if (!q.gone) q.leave(r);
  },
  // Nobody has ever recognized it. It is only a pair of glasses.
  *hero(r) {
    const d = yield* stage(r, 210);
    r.to({ sy: 1.1, b: -6 * d, lx: -6, rx: 6, brow: 0.4, oL: 0.9, oR: 0.9 });
    r.hat.vx = -170 * d;
    const c = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.2 }),
      hearts2 = (n) => r.burst("heart", n, (i) => off(r, c, (i - (n - 1) / 2) * 16, 74, { vy: -24, sway: 5, s: 0.9, life: 1.2 }));
    yield slide(r, c, "x", r.m.x + 96 * d, clamp(Math.abs(c.x - r.m.x) * 2.6, 800, 2100), glide);
    // It is it! It really is!
    c.joy = true;
    c.sqV = 3;
    hearts2(3);
    r.to({ gx: 6 * d });
    yield r.w8(1100);
    const p = onFace(r, put(r, r.m.x, r.fl + 40, [26, 14, 26, 14], drawSpecs, { k: 0.1, d: 1 }), 36);
    for (let i = 0; i < 3; i++) {
      // On.
      r.to({ ex: -8, ey: 34, sy: 0.92, b: 0, lx: 0, rx: 0, brow: 0, gx: 0, gy: 3, ear: -0.3 });
      yield r.w8(200);
      slide(r, p, "k", 1, 120);
      S.pat();
      r.to({ ex: 0, ey: 0 });
      yield r.w8(i ? 260 : 500);
      // Where has it gone? It was here a moment ago.
      c.joy = false;
      c.sqV = 1.4;
      c.sees = [r.m.x + (i % 2 ? 200 : -200), r.fl + 90];
      r.fx("ask", off(r, c, 0, 76, { vy: -14, s: 1.1, life: 0.9 }));
      yield r.w8(700);
      c.sees = [r.m.x + (i % 2 ? -200 : 200), r.fl + 90];
      yield r.w8(300);
      // Off.
      r.to({ ex: -8, ey: 34 });
      yield r.w8(140);
      slide(r, p, "k", 0.02, 90);
      r.to({ ex: 0, ey: 0, sy: 1.12, b: -6 * d, lx: -6, rx: 6, brow: 0.4, gx: 6 * d, gy: 0, ear: 1.1 }, 1.5);
      r.hat.vx = -200 * d;
      S.pat();
      yield r.w8(200);
      c.sees = null;
      c.joy = true;
      c.sqV = 3;
      hearts2(2);
      yield r.w8(520);
    }
    // And once more, for the way home.
    r.to({ ex: -8, ey: 34, sy: 0.92, b: 0, lx: 0, rx: 0, brow: 0, gx: 0, ear: -0.3 });
    yield r.w8(160);
    slide(r, p, "k", 1, 100);
    r.to({ ex: 0, ey: 0 });
    yield r.w8(400);
    c.joy = false;
    c.sits = 99;
    c.d = -d;
    // It walks past the greatest hero of all times, and asks it for the way.
    yield slide(r, c, "x", r.m.x + 52 * d, 500);
    r.fx("ask", off(r, c, 0, 76, { vy: -14, s: 1, life: 1 }));
    r.to({ gx: 6 * d, gy: 3, oL: 0.9, oR: 0.9 });
    yield r.w8(700);
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 20, gx: -6 * d, b: -5 * d });
    yield r.w8(600);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 0 });
    c.goesOff(-d, 150);
    yield r.w8(700);
    r.to({ gx: 0, oL: d > 0 ? 0.05 : 0.9, oR: d > 0 ? 0.9 : 0.05, c: -1 });
    yield r.w8(700);
    p.leave(r);
  },
  // That was yeast.
  *chef(r) {
    const top = Math.min(3.3, Math.max(1.4, (r.Hh - r.fl - 80) / 44)),
      kind = r.hat.kind;
    hatAway(r, 60000);
    const h = put(r, crownOf(r)[0], crownOf(r)[1], [80, 10, 80, 150], (g, a) => {
      g.turn(Math.sin(a.age * 2.2) * 3 * (a.k - 0.9), 0, 0);
      drawHat(g, kind === "toque" ? kind : "toque", Math.sin(a.age * 2.2) * 5);
    }, { sudden: true, k: 1, d: 1 });
    h.move = (a) => {
      a.x = crownOf(r)[0] + r.v.b * 0.3;
      a.y = crownOf(r)[1];
      a.rot = r.v.b * 0.9;
    };
    r.to({ gy: -7, oL: 1.1, oR: 1.1 });
    for (let i = 0; i < 5; i++) {
      slide(r, h, "k", mix(1, top, (i + 1) / 5), 300, spring2);
      h.sqV = 1.6;
      S.fold();
      r.to({ sy: 1 - i * 0.05, b: (i % 2 ? 5 : -5) * (0.4 + i * 0.25), oL: 1.1 + i * 0.1, oR: 1.1 + i * 0.1 });
      yield r.w8(380);
    }
    // Do not breathe. Do not slam any doors.
    r.to({ oL: 1.6, oR: 1.6, gx: 0, lx: -6, rx: 6 });
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 9 : -9 });
      yield r.w8(230);
    }
    r.to({ b: 0 });
    const m = mouse(r, edgeOf(r, r.m.x > r.U / 2 ? 1 : -1), r.base, { sits: 0.1, flees: 260, d: r.m.x > r.U / 2 ? -1 : 1 });
    yield slide(r, m, "x", r.m.x + 74 * -m.d, clamp(Math.abs(m.x - r.m.x) * 2.6, 700, 1700), glide);
    r.to({ gx: -6 * m.d, gy: 5 });
    m.sees = [r.m.x, r.fl + 150];
    yield r.w8(400);
    // A sneeze is enough. It does not have to be a large one.
    m.sqV = 3;
    yield r.w8(250);
    m.sqV = -4;
    r.burst("puff", 2, (i) => off(r, m, 16 * m.d, 18, { vx: (50 + i * 20) * m.d, vy: -4, s: 0.6, grow: 0.4, life: 0.4 }));
    S.pat();
    r.to({ oL: 1.8, oR: 1.8 });
    yield r.w8(330);
    h.pinched = true;
    slide(r, h, "ky", 0.18, 520, inn);
    yield slide(r, h, "k", 1.7, 520, inn);
    r.burst("puff", 12, () => ({ x: 46 + rnd(-40, 50), y: 30 + rnd(-10, 14), vx: rnd(-120, 120), vy: rnd(-30, 40), s: rnd(0.9, 1.5), grow: 0.6, life: rnd(0.6, 1) }));
    S.crush();
    r.kick({ sy: -5 });
    r.to({ sy: 0.86, oL: 0.05, oR: 0.05, lx: 0, rx: 0, gx: 0, gy: 0 });
    yield r.w8(900);
    // Flour. Everywhere.
    r.to({ oL: 0.9, oR: 0.9, sy: 0.96 });
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 80 : -80 });
      r.burst("dust", 2, () => ({ x: 60 + rnd(-30, 30), y: 40 + rnd(0, 40), vx: rnd(-80, 80), vy: rnd(-40, 20), s: 1, life: 0.6 }));
      yield r.w8(80);
    }
    slide(r, h, "ky", 1, 300, spring2);
    yield slide(r, h, "k", 1, 300, spring2);
    h.gone = h.sudden = true;
    r.hat.kind = "toque";
    r.hat.at = 1;
    r.hat.back = 0;
    r.to({ gx: -6 * m.d, gy: 4 });
    m.sqV = 2;
    yield r.w8(300);
    glad(r, { gx: -5 * m.d });
    m.joy = true;
    yield r.w8(700);
    m.leave(r);
  },
  // Somebody was here. Ten times.
  *detective(r) {
    const d = yield* stage(r, 260);
    r.to({ gx: 3, gy: 6, oL: 0.6, oR: 0.6, b: 5 });
    yield r.w8(700);
    // It draws. It has a very exact memory.
    const b = put(r, r.m.x + 50 * d, r.fl + 42, [30, 32, 30, 34], (g, a) => {
      solid(g, "M-23 -27H23V27H-23Z", "#fbf6e6", 2, 0.95);
      g.path("M-23 -27H23V-21H-23Z", "#8f5f3c", "", 0, 1);
      const n = a.n8;
      if (n > 0) g.path("M-9 -15V16L-2 9L4 21L9 18.6L3.4 7H13Z", n > 1 ? "#ffffff" : "", "#2b2540", 2.2, Math.min(1, n));
      if (n > 1) {
        // With the eyes that such people have.
        g.path("M-6 -3L-1 -1M7 -4L2 -1", "", INK, 1.6, n - 1);
        g.oval(-3, 1.6, 1.3, 1.8, INK, "", 0, n - 1);
        g.oval(3.4, 1.8, 1.3, 1.8, INK, "", 0, n - 1);
      }
    }, { k: 0.1, n8: 0, d: 1, rot: 4 * d });
    slide(r, b, "k", 1, 200, spring2);
    for (let i = 0; i < 6; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: (24 + (i % 2) * 8) * d, [d > 0 ? "ey" : "ay"]: 34 + (i % 3) * 7, b: 7 * d, gx: 6 * d, gy: 3 });
      slide(r, b, "n8", (i + 1) / 3, 200);
      S.pat();
      yield r.w8(210);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    b.comesForward(r);
    slide(r, b, "k", 1.35, 260, spring2);
    // Have you seen this one?
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 1.1 });
    yield r.w8(1300);
    // A mouse. It is looking for a mouse.
    slide(r, b, "k", 1, 200);
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 0.1, flees: 300 });
    m.holds = (g) => { g.move(5, 4); g.size(0.44, 0.44); drawCheese(g, {}); };
    yield slide(r, m, "x", r.m.x + 112 * d, clamp(Math.abs(m.x - r.m.x) * 2.8, 800, 2000), glide);
    r.to({ gx: 7 * d, gy: 4 });
    yield r.w8(330);
    r.fx("bang", { x: 60, y: 2, vy: -16, s: 1.2, life: 0.7 });
    r.to({ brow: 0.8, oL: 0.8, oR: 0.8, [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 24, b: 8 * d }, 1.5);
    m.sqV = 3;
    m.lid = 1;
    yield r.w8(700);
    // The nose, yes. The arrow, no.
    slide(r, b, "x", b.x + 16 * d, 260);
    r.to({ gx: 5 * d, gy: 1 });
    yield r.w8(400);
    r.to({ gx: 7 * d, gy: 5, brow: 0.3 });
    yield r.w8(400);
    r.to({ gx: 5 * d, gy: 1 });
    yield r.w8(350);
    m.sees = [b.x, b.y];
    m.joy = true;
    m.sqV = 2;
    yield r.w8(400);
    r.to({ brow: 0, ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 0.6, oR: 1.1 });
    // It has an alibi. It is yellow, and it has holes.
    r.fx("ask", { x: 74, y: 2, vy: -14, s: 1.1, life: 1 });
    yield r.w8(600);
    m.leave(r);
    yield r.w8(400);
    // It keeps the drawing. One never knows. It looks once more at the one out there.
    slide(r, b, "k", 0.02, 220).then(() => { b.gone = true; });
    r.to({ gx: 0, gy: 0, oL: 0.4, oR: 0.4, brow: 0.6, b: 0, sy: 0.94 });
    yield r.w8(1100);
    r.to({ brow: 0, sy: 1 });
  },
  // Whom have you been knocking on?
  *ninja(r) {
    const d = yield* stage(r, 200),
      x0 = r.m.x;
    r.burst("puff", 12, (i) => ({ x: 60 + rnd(-34, 34), y: 104 - i * 6, vx: rnd(-60, 60), vy: rnd(-50, -5), s: rnd(1.1, 1.8), grow: 0.7, life: rnd(0.7, 1.1) }));
    S.crush();
    const l = put(r, x0, r.base, [40, 4, 24, 52], drawLog2, { band3: true, sudden: true, low: 0, sides: 90 });
    r.m.qx = r.m.qy = 0.02;
    yield r.w8(900);
    // Wood.
    for (let i = 0; i < 2; i++) {
      l.shake = 1.6;
      S.pat();
      yield r.w8(300);
    }
    yield r.w8(500);
    // From above. Of course from above.
    const h = clamp(r.Hh - r.fl - 90, 60, 420);
    r.to(pose({ sy: 0.8, brow: 0.6, oL: 0.8, oR: 0.8, gy: 5 }));
    r.m.y = h;
    r.m.qx = r.m.qy = 0.1;
    r.tw("qx", 1, 120);
    r.tw("qy", 1, 120);
    r.m.spin = -360 * d;
    r.tw("spin", 0, 460, lin);
    yield r.fn("y", 480, (p) => { r.m.y = mix(h, 46, p * p); }, lin);
    r.m.spin = 0;
    S.land(0.5);
    l.sqV = -2;
    r.kick({ sy: -5 });
    r.to({ sy: 0.8, b: -5 * d, gy: 0 });
    yield r.w8(500);
    yield* FLOURISH.ninjaPose(r);
    yield r.w8(200);
    // It would have been a perfect exit. Logs are round.
    r.to({ gx: 0, gy: 6, oL: 1.4, oR: 1.4 });
    l.rot = l.seenR = 0;
    l.shake = 1;
    yield r.w8(300);
    slide(r, l, "rot", 90 * d, 240, inn);
    r.tw("y", 34, 240, inn);
    yield r.w8(250);
    S.land(0.5);
    // One can run on that. For a while.
    const to = clamp(x0 + 110 * d, r.lo, r.hi),
      from = r.m.x;
    r.dir = -d;
    r.rate = 26;
    r.to({ ga: 1, lean: 0, b: -8 * d, oL: 1.6, oR: 1.6, sy: 1 });
    l.y = r.base + 17;
    l.draw = (g, a) => {
      // From its end one sees how old it is.
      g.turn(a.rolls8 || 0, 0, 0);
      knob(g, 0, 0, 17, 17, "#a5744a", 3, 0.95);
      g.oval(0, 0, 13, 13, "#e2c088", "", 0, 1);
      g.oval(0, 0, 8, 8, "", "#b98a5a", 1.4, 1);
      g.oval(0, 0, 3.4, 3.4, "", "#b98a5a", 1.4, 1);
      g.path("M0 0L11 3", "", "#b98a5a", 1.4, 1);
    };
    l.rot = l.seenR = 0;
    yield r.fn("logrun", 1300, (p) => {
      r.m.x = mix(from, to, ease(p));
      l.x = r.m.x;
      l.rolls8 = ((r.m.x - from) / 17) * 57.3;
      r.m.y = 34 + Math.abs(Math.sin(p * 22)) * 2;
      r.g.b = Math.sin(p * 17) * 11;
      r.kick({ ex: Math.sin(p * 40) * 30 });
    }, lin);
    r.to({ ga: 0, b: 22 * d });
    const x1 = r.m.x;
    slide(r, l, "x", clamp(l.x + 120 * d, -60, r.U + 60), 900, out);
    slide(r, l, "rolls8", l.rolls8 + 400 * d, 900, out);
    r.tw("spin", 90 * d, 260);
    yield r.fn("y", 330, (p) => { r.m.y = mix(34, 0, p * p); r.m.x = mix(x1, x1 - 20 * d, p); }, lin);
    S.land(0.8);
    dust(r, 5);
    r.m.y = sink(90);
    r.to({ b: 0, oL: 0, oR: 0, sy: 1 });
    yield r.w8(700);
    r.to({ oL: 0.4, oR: 0.9 });
    yield r.w8(400);
    // Nobody has seen that. That is what one is a ninja for.
    r.tw("y", 0, 240);
    yield r.tw("spin", 0, 260);
    r.to({ oL: 0.8, oR: 0.8 });
    yield* looksAround(r, 240);
    r.burst("puff", 5, () => ({ x: 60 + rnd(-30, 30), y: 100, vx: rnd(-40, 40), vy: -20, s: 1, grow: 0.5, life: 0.6 }));
    l.leave(r);
    yield r.w8(300);
  },
  // Every one of them has been counted.
  *economist(r) {
    const d = yield* stage(r, 200),
      t = put(r, r.m.x + 70 * d, r.base, [28, 8, 28, 112], drawTill, { long4: 0, in7: 0, d: 1 });
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6, brow: 0.3 });
    yield grows(r, t, 260);
    for (let i = 0; i < 5; i++) {
      // Click, click, click.
      r.to({ gx: 6 * d, gy: 4, [d > 0 ? "ex" : "ax"]: (24 + (i % 3) * 5) * d, [d > 0 ? "ey" : "ay"]: 56 - (i % 2) * 8, b: 7 * d });
      S.pat();
      t.sqV = -0.7;
      yield r.w8(130);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    // It takes a while. It was a long list.
    for (let i = 0; i < 8; i++) {
      slide(r, t, "long4", (i + 1) / 8, 100, lin);
      t.shake = 0.7;
      S.pat();
      yield r.w8(120);
    }
    slide(r, t, "in7", 1, 160, spring2);
    r.fx("bang", off(r, t, 0, 108, { vy: -14, s: 0.9, life: 0.6 }));
    yield r.w8(400);
    // One corner is open. It has time.
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, brow: 0, ex: 26, ey: 34, ear: 1, b: 4 });
    for (let i = 0; i < 3; i++) {
      yield r.w8(420);
      r.kick({ ey: 60 });
      S.pat();
    }
    // From above, where the customers are.
    const c = coinOf(r, tipOf(r)[0], Math.min(r.Hh + 30, r.fl + 260), { k: 1.2, vr: 400 });
    r.to({ gy: -6 });
    yield falls5(r, c, tipOf(r)[1] + 12);
    c.vr = 0;
    c.rot = 0;
    c.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = x;
      a.y = y + 10;
    };
    r.kick({ ey: 90, sy: -2 });
    r.to({ gx: 5, gy: -2, oL: 1.3, oR: 1.3 });
    yield r.w8(400);
    // It bites on it. It is real.
    r.to({ ex: -26, ey: 58, ear: 0.6, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    S.pat();
    r.kick({ sy: 2 });
    glad(r);
    r.burst("twinkle", 4, () => off(r, c, rnd(-12, 12), rnd(-8, 12), { vy: -10, s: 1, life: 0.6 }));
    yield r.w8(400);
    c.move = null;
    r.to({ ex: 0, ey: 0 });
    yield arc(r, c, t.x, r.base + 8, 46, 380);
    c.gone = true;
    slide(r, t, "in7", 0, 120);
    t.sqV = -1.6;
    S.land(0.3);
    // It was a pleasure. At any time.
    r.to({ gx: 0, b: 12, sy: 0.94, oL: 0, oR: 0, c: -1 });
    yield r.w8(700);
    r.to({ b: 0, sy: 1 });
    t.leave(r);
  },
  // Let us go through that together once more.
  *professor(r) {
    const d = yield* stage(r, 260),
      y = Math.min(r.base + 142, r.Hh - 16),
      c = put(r, r.m.x + 104 * d, y, [70, 104, 70, 12], drawLesson, { down7: 0, wrong: 0, right2: 0, d: 1 });
    r.to({ gx: 0, gy: 0, oL: 0.6, oR: 0.6, brow: 0.4 });
    yield r.w8(500);
    r.to({ gx: 6 * d, gy: -5, [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: -16 });
    yield r.w8(200);
    r.to({ [d > 0 ? "ey" : "ay"]: 30, b: 8 * d }, 1.6);
    S.glide();
    yield slide(r, c, "down7", 1, 420, spring2);
    c.shake = 1.4;
    // This here.
    const w = put(r, r.m.x + 30 * d, r.fl + 60, [70, 60, 70, 60], (g) => {
      g.path("M0 0L46 -14", "", "#5b4b40", 4.4, 1);
      g.path("M0 0L46 -14", "", "#e2c088", 2.6, 1);
      g.oval(46, -14, 2.8, 2.8, "#d8394f", "", 0, 1);
    }, { d, k: 0.1 });
    w.move = (a) => {
      a.x = r.m.x + 28 * d + r.v.b * 0.4;
      a.y = r.fl + 52;
    };
    slide(r, w, "k", 1, 160);
    r.to({ [d > 0 ? "ex" : "ax"]: 12 * d, [d > 0 ? "ey" : "ay"]: 26, b: 3 * d });
    yield r.w8(250);
    const left = d > 0;
    for (const [k, rot] of [["wrong", left ? 4 : -14], ["right2", left ? -14 : 4]]) {
      slide(r, w, "rot", rot * d, 200);
      for (let i = 0; i < 3; i++) {
        w.sqV = 1.4;
        S.pat();
        r.kick({ b: 30 * d });
        c.shake = 0.6;
        yield r.w8(210);
      }
      yield slide(r, c, k, 1, 200, spring2);
      if (k === "wrong") yield* shakesHead(r, 3);
      else {
        glad(r, { gx: 6 * d });
        r.fx("heart", off(r, c, 28, -20, { vy: -24, sway: 5, s: 1, life: 1.2 }));
        yield r.w8(500);
      }
      yield r.w8(300);
    }
    // Any questions?
    r.to({ gx: 0, gy: 0, oL: 0.8, oR: 0.8, c: 0, ear: 1.1 });
    r.fx("ask", { x: 74, y: 2, vy: -14, s: 1.2, life: 1.1 });
    yield r.w8(1300);
    // Rrrrt.
    w.leave(r);
    S.glide();
    yield slide(r, c, "down7", 0, 180, inn);
    c.vr = 1400 * d;
    S.land(0.4);
    r.kick({ sy: 4, ear: 9 });
    r.hat.vy = 120;
    r.to({ gx: 6 * d, gy: -5, oL: 1.6, oR: 1.6 });
    yield r.w8(700);
    c.vr = 0;
    c.rot = 0;
    r.to({ oL: 0.8, oR: 0.8 });
    c.leave(r);
    yield r.w8(300);
  },
  // From the left! From the right! From above!
  *centurion(r) {
    const d = yield* stage(r, 200),
      all = [],
      shield = (dx, up, turn2, k, back) => {
        const a = put(r, r.m.x + dx * 3, r.fl + up + (up > 60 ? 160 : 0), [44, 50, 44, 50], (g) => { g.turn(turn2, 0, 0); g.size(k * 1.24, k); drawScutum(g, 0, 0, 0, 1); }, { d: 1, back: !!back, rot: 0 });
        a.dx3 = dx;
        a.up3 = up;
        all.push(a);
        S.glide();
        slide(r, a, "y", r.fl + up, 170, inn);
        return slide(r, a, "x", r.m.x + dx, 170, inn).then(() => {
          S.land(0.6);
          a.shake = 2;
          r.kick({ sy: -1.6 });
        });
      };
    r.to({ brow: 0.8, sy: 0.84, oL: 0.8, oR: 0.8, gx: 0, gy: 0 });
    hatAway(r, 60000);
    yield r.w8(200);
    yield shield(-29, 23, -5, 1.6);
    yield r.w8(90);
    yield shield(29, 23, 5, 1.6);
    yield r.w8(90);
    yield shield(0, 24, 0, 1.72);
    yield r.w8(90);
    yield shield(0, 58, 90, 2.1);
    r.to({ sy: 0.72, brow: 0, oL: 1, oR: 1 });
    yield r.w8(600);
    // Knock, knock. It does not feel anything.
    for (let i = 0; i < 3; i++) {
      all[2].shake = 1.6;
      S.pat();
      yield r.w8(200);
    }
    // Forward. Slowly.
    const s = clearAt(r, d) > 80 ? d : -d,
      walks4 = function* (n, ms) {
        const x0 = r.m.x;
        yield r.fn("march", ms, (p) => {
          r.m.x = clamp(x0 + n * p, r.lo, r.hi);
          for (const a of all) {
            a.x = r.m.x + a.dx3;
            a.y = r.fl + a.up3 + Math.abs(Math.sin(p * ms * 0.007)) * 3;
          }
        }, lin);
      };
    for (let i = 0; i < 2; i++) {
      yield* walks4(18 * s, 600);
      S.step(i);
      yield r.w8(120);
    }
    // Somebody has never in its life seen anybody so beautiful.
    const t = beast(r, edgeOf(r, s), r.base, [46, 10, 48, 66], drawTortoise, { d: -s, tuck: 0, stride: 17, legs: 420, flees: 60, sits: 99, high: 0 });
    yield slide(r, t, "x", r.m.x + 104 * s, clamp(Math.abs(t.x - r.m.x) * 3.4, 1200, 2800), out);
    t.joy = true;
    r.burst("heart", 3, (i) => off(r, t, -20 * s + i * 8, 46, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(500);
    yield slide(r, t, "x", r.m.x + 82 * s, 900);
    t.sqV = 1;
    all[s > 0 ? 1 : 0].shake = 1;
    S.pat();
    r.fx("heart", off(r, t, -26 * s, 40, { vy: -24, sway: 5, s: 1.2, life: 1.4 }));
    yield r.w8(700);
    // A slit opens.
    slide(r, all[2], "y", r.fl - 9, 260);
    r.to({ gx: 6 * s, gy: 4, oL: 1.4, oR: 1.4, sy: 0.8 });
    yield r.w8(900);
    r.kick({ ear: 8 });
    r.to({ bl: 0.8, gx: 0 });
    yield r.w8(400);
    r.to({ gx: 6 * s });
    // It is not what it looks like.
    all.forEach((a, i) => {
      a.g = 900;
      a.back = true;
      a.vx = [-190, 190, -80, 120][i];
      a.vy = 160;
      a.vr = [-220, 220, 90, -300][i];
      a.low = 8;
      a.sides = 180;
    });
    S.crush();
    r.to({ sy: 1.06, bl: 0.4 });
    t.joy = false;
    t.sqV = 2;
    r.fx("bang", off(r, t, -20 * s, 48, { vy: -16, s: 1, life: 0.6 }));
    yield slide(r, t, "tuck", 1, 160);
    S.pat();
    yield r.w8(700);
    yield slide(r, t, "tuck", 0, 400);
    // One can still be friends.
    r.to({ sy: 0.94, b: 9 * s, gx: 6 * s, gy: 5, oL: 0.8, oR: 0.8, [s > 0 ? "ex" : "ax"]: 26 * s, [s > 0 ? "ey" : "ay"]: 50 });
    yield r.w8(300);
    for (let i = 0; i < 3; i++) {
      r.kick(s > 0 ? { ex: 60 } : { ax: -60 });
      yield r.w8(150);
    }
    t.joy = true;
    glad(r, { gx: 5 * s });
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, bl: 0 });
    for (const a of all) a.leave(r);
    r.hat.back = Clock.now + 200;
    t.leave(r);
    yield r.w8(400);
  },
  // It has never been asked so often. So it asks back.
  *socrates(r) {
    const d = yield* stage(r, 230),
      all = [];
    r.to(PONDERS);
    yield r.w8(500);
    r.fx("ask", { x: 74, y: 2, vy: -14, s: 1, life: 0.9 });
    yield r.w8(400);
    r.to({ ex: 4, ey: -14, ear: 1.3, gy: -7, oL: 1.3, oR: 1.3 });
    // One. Three. And then the weather changes.
    for (let i = 0; i < 15; i++) {
      const n = i % 5,
        row = Math.floor(i / 5),
        x = r.m.x + (n - 2) * 21 + (row % 2 ? 9 : -4),
        up = row * 21,
        q = question(r, clamp(x, 16, r.U - 16), Math.min(r.Hh + 40, r.fl + 460), { rot: rnd(-30, 30), k: 0.95 });
      q.goes = up;
      all.push(q);
      slide(r, q, "y", r.fl + up, 460, inn).then(() => {
        S.pat();
        q.sqV = -1.4;
        if (doing() === "egg" && Math.abs(q.x - r.m.x) < 34) r.kick({ sy: -1.4 });
      });
      slide(r, q, "rot", [-24, 12, -8, 20, 30, -40, 6][i % 7], 460);
      if (i === 6) r.to({ ex: 0, ey: 0, sy: 0.9, oL: 1.6, oR: 1.6, gy: 0 });
      if (i === 11) r.to({ sy: 0.8, oL: 1.2, oR: 1.2 });
      yield r.w8(i < 3 ? 330 : 95);
    }
    yield r.w8(900);
    // It has to be the one who tidies up here. Of course it has.
    const b = bones(r, edgeOf(r, d), { d: -d });
    yield arrives(r, b, r.m.x + 122 * d, 2400);
    yield* palms(r, b, 700);
    const w = put(r, b.x, r.base, [50, 6, 50, 100], (g) => {
      g.path("M8 -78L-24 -8", "", "#5b4b40", 5.4, 1);
      g.path("M8 -78L-24 -8", "", "#c99a68", 3.6, 1);
      solid(g, "M-38 -2L-20 -14L-12 -4L-16 0H-36Z", "#5f8ddb", 1.8, 0.95);
    }, { d: d });
    w.move = (a) => {
      const [x, y] = b.hand();
      a.x = x - 2 * d;
      a.y = Math.max(r.base, y - 50);
      a.d = d;
    };
    b.to({ rg: 1, rx: 16, ry: 42, lg: 1, lx: 18, ly: 30, lean: 13, lid: 0.35 });
    // With one sweep. It has practice.
    slide(r, b, "x", r.m.x - 40 * d, 900, inn);
    for (const q of all.slice().sort((p, o) => (o.x - p.x) * d)) {
      r.later(clamp(Math.abs(q.x - (r.m.x + 122 * d)) * 4.4, 60, 1100), () => {
        if (q.gone || q.leaving || q === all[all.length - 1]) return;
        S.pat();
        Object.assign(q, { g: 700, vx: -d * rnd(260, 460), vy: rnd(120, 330), vr: rnd(-500, 500), low: -300 });
        q.until = q.age + 1.6;
      });
    }
    yield r.w8(1100);
    r.to({ sy: 1, oL: 1.1, oR: 1.1, gx: -5 * d });
    // One of them is left. On top.
    const last = all[all.length - 1];
    last.g = last.vx = last.vy = last.vr = 0;
    last.rot = last.seenR = 0;
    last.comesForward(r);
    yield arc(r, last, crownOf(r)[0] + 6, crownOf(r)[1], 20, 260);
    last.move = (q) => {
      q.x = crownOf(r)[0] + 6 + r.v.b * 0.3;
      q.y = crownOf(r)[1];
      q.rot = r.v.b * 0.8;
    };
    r.to({ gy: -7 });
    w.leave(r);
    b.d = d;
    b.relax({ lid: 0.3 });
    yield r.w8(500);
    yield strolls(r, b, r.m.x - 58 * d, 60);
    b.d = d;
    // Give me that.
    b.to({ rg: 1, rx: 24, ry: 78, lid: 0.6 });
    yield r.w8(350);
    last.move = (q) => {
      const [x, y] = b.hand();
      q.x = x + 4 * d;
      q.y = y - 6;
      q.rot = 0;
    };
    b.to({ rx: 22, ry: 56, lg: 1, lx: 24, ly: 70, brow: 0.6 });
    yield r.w8(400);
    // It takes it by both ends, and pulls it straight.
    b.q.rattle = 0.8;
    yield slide(r, last, "straight2", 1, 420, spring2);
    S.pat();
    r.burst("twinkle", 4, () => off(r, last, rnd(-8, 8), rnd(0, 34), { vy: -8, s: 1, life: 0.6 }));
    b.to({ brow: 0, joy: 0.6, lg: 0, lid: 0.6 });
    r.to({ oL: 1.6, oR: 1.6, gx: -6 * d, gy: -2, ear: 1.3 });
    yield r.w8(700);
    // An answer. For you.
    b.to({ rx: 30, ry: 50 });
    yield r.w8(250);
    r.to({ [d > 0 ? "ax" : "ex"]: -18 * d, [d > 0 ? "ay" : "ey"]: 20 });
    last.move = null;
    yield arc(r, last, r.m.x - 16 * d, r.fl + 78, 14, 330);
    glad(r, { gx: -4 * d });
    b.to({ rg: 0 });
    r.fx("heart", { x: 60, y: 6, vy: -26, sway: 5, s: 1, life: 1.3 });
    yield r.w8(900);
    // It turns it over. It thinks about it. And then it bends the top of it a little.
    r.to({ oL: 0.7, oR: 1.1, c: 0, gx: -5 * d, gy: -4 });
    yield r.w8(500);
    yield slide(r, last, "straight2", 0, 300);
    S.pat();
    last.sqV = 2;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gx: -7 * d, oL: 1.2, oR: 1.2 });
    r.fx("ask", { x: 60 - 24 * d, y: 0, vy: -14, s: 1.3, life: 1 });
    yield r.w8(700);
    yield* fallsApart(r, b, 900);
    b.leave(r);
    last.leave(r);
    glad(r, { bl: 0.4 });
    yield r.w8(500);
  },
  // You, too?
  *caesar(r) {
    const d = yield* stage(r, 230);
    r.to({ gx: 0, gy: 0, oL: 1.2, oR: 1.2, brow: -0.6, sy: 0.98 });
    yield r.w8(900);
    // To its heart. Then to its forehead. One has to see that from the last row, too.
    r.to({ ex: -34, ey: 60, ear: 0.6, b: -4 });
    yield r.w8(700);
    r.to({ ex: -26, ey: 4, ear: 1, b: -12, gy: -6, sy: 1.08, oL: 0.05, oR: 0.05 }, 0.8);
    r.fx("drop", { x: 46, y: 78, vy: 20, g: 120, s: 1, life: 0.9 });
    yield r.w8(900);
    // It staggers. To the left. To the right. There has to be room for it.
    for (const s of [d, -d, d]) {
      r.dir = s;
      r.to({ ex: s > 0 ? 20 : -24, ey: 4, b: 15 * s, t: 4 * s, sy: 0.96, oL: 0.5, oR: 0.5 });
      r.tw("x", clamp(r.m.x + 26 * s, r.lo, r.hi), 380);
      S.step(1);
      yield r.w8(460);
    }
    // One more look. Is anybody still watching?
    r.to({ gx: 0, gy: 0, oL: 0.9, oR: 0.05, b: 0, t: 0, ex: -26, ey: 4 });
    yield r.w8(500);
    r.to({ oL: 0.02, oR: 0.02 });
    r.hat.vx = 180;
    yield r.tw("spin", 88 * d, 900, inn);
    r.m.y = sink(88);
    S.land(0.6);
    dust(r, 4);
    r.to({ ex: 0, ey: 0, sy: 1, ear: 0 });
    yield r.w8(900);
    // It lifts one corner. It has forgotten something.
    r.to({ ear: 1.2, ey: -12 });
    yield r.w8(420);
    r.kick({ ear: -9 });
    r.to({ ear: 0, ey: 0 });
    yield r.w8(600);
    // Silence. It is a difficult audience.
    r.to({ oL: d > 0 ? 0.05 : 1, oR: d > 0 ? 1 : 0.05 });
    yield r.w8(700);
    r.to({ oL: 0.02, oR: 0.02 });
    const all = [0, 1, 2].map((i) => senator(r, edgeOf(r, d) + i * 30 * d, { d: -d, k: 1 }));
    all.forEach((l, i) => slide(r, l, "x", clamp(r.m.x + (92 + i * 34) * d, 20, r.U - 20), clamp(Math.abs(l.x - r.m.x) * 2, 900, 1900), out));
    yield r.w8(1300);
    // Bravo!
    for (let k = 0; k < 3; k++) {
      all.forEach((l, i) => { l.sqV = (k + i) % 2 ? 3 : -2; });
      S.pat();
      r.burst("petal2", 4, () => ({ x: 60 + rnd(-60, 60), y: -10, vx: rnd(-20, 20), vy: rnd(30, 70), sway: 8, rot: rnd(0, 360), s: 1, life: 1.5 }));
      if (k === 0) r.to({ oL: 1, oR: 1 });
      yield r.w8(230);
    }
    r.tw("y", 0, 260);
    yield r.tw("spin", 0, 280);
    r.kick({ sy: 3 });
    // Oh, please. No. Yes.
    for (let k = 0; k < 2; k++) {
      r.to({ b: 17 * d, sy: 0.88, oL: 0, oR: 0, c: -1, [d > 0 ? "ex" : "ax"]: 24 * d, [d > 0 ? "ey" : "ay"]: 26 });
      all.forEach((l) => { l.sqV = 3; });
      S.pat();
      yield r.w8(520);
      r.to({ b: 0, sy: 1.06, ex: 0, ey: 0, ax: 0, ay: 0 });
      r.burst("petal2", 4, () => ({ x: 60 + rnd(-60, 60), y: -10, vx: rnd(-20, 20), vy: rnd(30, 70), sway: 8, rot: rnd(0, 360), s: 1, life: 1.5 }));
      yield r.w8(330);
    }
    for (const l of all) l.leave(r);
    yield r.w8(300);
  },
  // It is full of it, up to the last hair.
  *zeus(r) {
    const d = yield* stage(r, 300);
    r.tw("beard", 1.5, 400);
    for (let i = 0; i < 4; i++) {
      r.kick({ sy: 2, ear: i % 2 ? 9 : -9 });
      r.to({ oL: 1.2 + i * 0.12, oR: 1.2 + i * 0.12, gx: 0, gy: 0 });
      r.burst("spark", 4, () => ({ x: rnd(16, 104), y: rnd(20, 100), vx: rnd(-130, 130), vy: rnd(-130, 60), s: rnd(0.7, 1.1), life: 0.3 }));
      r.hat.vy = -120;
      S.pat();
      yield r.w8(260);
    }
    // It must not touch anything now.
    r.to({ ear: 1.4, ex: 4, ey: -18, lx: -7, rx: 7, sy: 1.08, oL: 1.4, oR: 1.4 });
    yield r.w8(500);
    // Somebody has been looking for a socket.
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, flees: 200 }),
      place = r.m.x + 62 * d,
      l = put(r, r.m.x, r.base, [260, 10, 260, 150], drawLamps, { at7: [[0, 0], [0, 0]], on7: 0, d: 1, back: true });
    l.at7 = [[m.x, r.base + 8], [m.x + 30 * d, r.base + 4]];
    r.fn("drags", 4000, () => { if (l.at7.length === 2) l.at7 = [[m.x - 12 * d, r.base + 10], [m.x + 60 * d, r.base + 6]]; }, lin);
    yield slide(r, m, "x", place, clamp(Math.abs(m.x - place) * 2.8, 900, 2300), glide);
    r.to({ gx: 6 * d, gy: 5 });
    m.sits = 0.1;
    m.sees = [r.m.x, r.fl + 60];
    yield r.w8(500);
    r.fx("ask", off(r, m, 0, 34, { vy: -14, s: 0.9, life: 0.9 }));
    yield r.w8(600);
    r.to({ oL: 0.8, oR: 0.8, gx: 6 * d, gy: 4 });
    yield* nods(r, 1);
    // Along two sticks, and into its sleeve.
    r.tws.delete("drags");
    const posts = [128, 212].map((x) => {
      const q = put(r, clamp(r.m.x + x * d, 14, r.U - 14), r.base, [6, 4, 6, 96], (g) => { g.path("M0 0V-88", "", "#5b4b40", 5, 1); g.path("M0 0V-88", "", "#a5744a", 3.2, 1); g.oval(0, -89, 3.4, 3.4, "#a5744a", "#5b4b40", 1.2, 1); }, { back: true });
      grows(r, q, 220);
      return q;
    });
    const from = l.at7.map((p) => p.slice()),
      ends2 = () => [[r.m.x + 34 * d, r.fl + 46], [posts[0].x, r.base + 88], [posts[1].x, r.base + 88]];
    l.at7 = [from[0], from[0], from[1]];
    m.sits = 99;
    yield r.fn("strings", 620, (p) => {
      const to = ends2(),
        a = [from[0], from[0], from[1]];
      l.at7 = to.map((q, i) => [mix(a[i][0], q[0], ease(p)), mix(a[i][1], q[1], ease(p))]);
    }, lin);
    S.pat();
    yield r.w8(250);
    // Click.
    m.sits = 0.1;
    r.kick({ sy: 3, ear: 9 });
    yield slide(r, l, "on7", 1.1, 120);
    r.to({ oL: 1.6, oR: 1.6 });
    r.burst("spark", 6, () => ({ x: 60 + 34 * d, y: 66, vx: rnd(-120, 120), vy: rnd(-120, 40), s: 1, life: 0.3 }));
    yield slide(r, l, "on7", 0.1, 90);
    yield r.w8(120);
    slide(r, l, "on7", 1, 300);
    m.joy = true;
    m.sees = [posts[0].x, r.base + 90];
    yield r.w8(400);
    // It had no idea that it could do something like that.
    r.to({ gx: 7 * d, gy: -5, oL: 1.2, oR: 1.2, ex: 0, ey: 0, lx: 0, rx: 0, sy: 1 });
    r.tw("beard", 1.15, 900);
    yield r.w8(900);
    glad(r, { gx: 6 * d, gy: -4, bl: 0.3 });
    const k = cat(r, edgeOf(r, d), r.base, { d: -d, sits: 0.1, sees: [posts[0].x, r.base + 90] });
    yield slide(r, k, "x", clamp(r.m.x + 170 * d, 40, r.U - 40), clamp(Math.abs(k.x - r.m.x) * 2, 800, 1900), glide);
    // One could stay like this for a while.
    for (let i = 0; i < 3; i++) {
      r.fx("note", { x: 60 + rnd(-20, 20), y: 14, vy: -20, sway: 5, s: 0.8, life: 1.1 });
      slide(r, l, "on7", i % 2 ? 1.1 : 0.7, 400);
      yield r.w8(560);
    }
    r.fx("heart", off(r, k, 0, 74, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(700);
    // It is empty now. That feels good.
    slide(r, l, "on7", 0, 500);
    r.tw("beard", 1, 400);
    r.to({ sy: 0.95, oL: 0.6, oR: 0.6, c: 0, gx: 0, gy: 0, bl: 0 });
    r.fx("puff", { x: 60, y: 50, vy: -18, s: 0.8, grow: 0.5, life: 0.8 });
    yield r.w8(600);
    for (const q of [l, m, k].concat(posts)) q.leave(r);
    yield r.w8(200);
  },
  // One has been warned about that. It stands on every door.
  *pharaoh(r) {
    const d = yield* stage(r, 220);
    charms({ up: 1.5, hiss: 1, wide: 1.5, look: 0 }, 1.6);
    r.to({ oL: 0.5, oR: 0.5, brow: 0.9, gx: 0, gy: 0, sy: 1.04 });
    yield r.w8(700);
    charms({ up: 0.4, hiss: 0, wide: 1 }, 6);
    // The light is not what it was.
    r.to({ ex: -40, ey: 60, ear: 0.6, brow: 0.6, sy: 0.96 });
    const wrap3 = put(r, r.m.x, r.fl, [60, 6, 60, 110], (g, a) => {
      // Round after round, from below upwards. Where it is not yet, one still sees who it was.
      const n = a.wound * 11;
      for (let i = 0; i < Math.ceil(n); i++) {
        const y = -7 - i * 7.4,
          k = clamp(n - i, 0, 1),
          w = 35 - Math.abs(i - 4) * 0.7 - (i > 8 ? (i - 8) * 3 : 0),
          q = (i % 2 ? 1 : -1) * 2.4;
        if (i === 4 || i === 5) {
          // It has left itself something to look through.
          if (i === 4) continue;
        }
        g.path(`M${f1(-w)} ${f1(y - q)}Q0 ${f1(y + 4)} ${f1(-w + 2 * w * k)} ${f1(y + q)}`, "", "#a99a72", 9.6, 1);
        g.path(`M${f1(-w)} ${f1(y - q)}Q0 ${f1(y + 4)} ${f1(-w + 2 * w * k)} ${f1(y + q)}`, "", "#efe7cf", 7.8, 1);
      }
      if (a.tail6 > 0.02) {
        const s = Math.sin(a.age * 4) * 5;
        g.path(`M-30 -20Q${f1(-46)} ${f1(-22 + s)} ${f1(-34 - 34 * a.tail6)} ${f1(-4 + s * 0.3)}`, "", "#a99a72", 7.6, 1);
        g.path(`M-30 -20Q${f1(-46)} ${f1(-22 + s)} ${f1(-34 - 34 * a.tail6)} ${f1(-4 + s * 0.3)}`, "", "#efe7cf", 5.8, 1);
      }
      if (a.glow5 > 0.02)
        for (const x of [-13, 13]) {
          g.glow("", x + a.see4, -34, 13, "#9dffb0", 0.8 * a.glow5);
          g.oval(x + a.see4, -34, 4, 4.6, "#d8ffe0", "", 0, a.glow5);
        }
    }, { wound: 0, tail6: 0, glow5: 0, see4: 0, d });
    wrap3.move = (a) => {
      a.x = r.m.x + r.v.b * 0.2;
      a.y = r.fl + r.m.y - r.y;
      a.rot = r.v.b * 0.8;
      a.ky = r.v.sy;
    };
    slide(r, wrap3, "wound", 1, 1500, lin);
    for (let i = 0; i < 10; i++) {
      r.kick({ b: i % 2 ? 40 : -40 });
      if (i % 2) S.fold();
      yield r.w8(150);
    }
    r.to({ oL: 0.02, oR: 0.02, brow: 0, ex: 0, ey: 0, sy: 1 });
    yield r.w8(500);
    slide(r, wrap3, "glow5", 1, 300);
    slide(r, wrap3, "tail6", 1, 300);
    S.land(0.4);
    yield r.w8(600);
    // It comes. It is in no hurry. It has had three thousand years.
    const s = clearAt(r, d) > 120 ? d : -d;
    wrap3.d = s;
    for (let i = 0; i < 4; i++) {
      r.dir = s;
      r.to({ b: (i % 2 ? 11 : -3) * s, t: (i % 2 ? 4 : -4), [s > 0 ? "ex" : "ax"]: 34 * s, [s > 0 ? "ey" : "ay"]: 16 });
      r.tw("x", clamp(r.m.x + 22 * s, r.lo, r.hi), 420);
      wrap3.see4 = 3 * s;
      S.step(i);
      dust(r, 1);
      yield r.w8(520);
    }
    r.to({ t: 0, b: 0 });
    // Hoo.
    r.to({ sy: 1.14, [s > 0 ? "ey" : "ay"]: -10 }, 1.4);
    r.burst("puff", 3, (i) => ({ x: 60 + 30 * s, y: 60, vx: (40 + i * 24) * s, vy: (i - 1) * 16, s: 0.8, grow: 0.7, life: 0.8 }));
    yield r.w8(700);
    // Somebody up there has got hold of the wrong end. It lets go when it is asked nicely. Or when it has to sneeze.
    slide(r, wrap3, "glow5", 0.3, 100).then(() => slide(r, wrap3, "glow5", 1, 100));
    charms({ up: 1.8, look: -s, hiss: 1, wide: 1.3 }, 2.4);
    yield r.w8(400);
    r.to({ gy: -7, sy: 1, ex: 0, ey: 0, ax: 0, ay: 0 });
    wrap3.see4 = 0;
    yield r.w8(400);
    slide(r, wrap3, "glow5", 0, 200);
    slide(r, wrap3, "wound", 0, 900, inn);
    slide(r, wrap3, "tail6", 0, 300);
    r.to({ oL: 1.5, oR: 1.5, c: 0.5 });
    S.glide();
    r.tw("turn", 6 * s, 1000, ease);
    for (let i = 0; i < 9; i++) {
      r.burst("fluff", 2, () => ({ x: 60 + rnd(-30, 30), y: 104 - i * 9, vx: rnd(-160, 160), vy: rnd(-60, 20), s: 1, life: 0.6 }));
      yield r.w8(110);
    }
    r.m.turn = 0;
    wrap3.gone = true;
    r.tw("dizzy", 1, 120);
    r.to({ b: 9 * s, oL: 1.2, oR: 0.7 });
    yield r.w8(700);
    r.tw("dizzy", 0, 400);
    charms({ up: 0.9, look: s, hiss: 0, wide: 1.1 }, 1.4);
    r.to({ b: 0, gy: -6, oL: 0.9, oR: 0.9, c: 0 });
    yield r.w8(500);
    glad(r, { gy: -2 });
    yield r.w8(600);
  },
  // For every knock there is one.
  *season(r) {
    const top = Math.max(2, Math.min(TOWER2.length, Math.floor((r.Hh - r.fl - 90) / 26))),
      all = [];
    if (r.hat.kind) hatAway(r, 60000);
    r.to({ gy: -6, oL: 1.1, oR: 1.1 });
    let up = 0;
    for (let i = 0; i < top; i++) {
      const kind = TOWER2[i],
        h = put(r, crownOf(r)[0], r.Hh + 60, [62, 46, 62, 90], (g) => drawHat(g, kind, 0), { d: 1, k: 0.96 }),
        at9 = up;
      h.sits8 = 0;
      all.push(h);
      yield slide(r, h, "y", crownOf(r)[1] + at9, clamp(Math.sqrt(h.y - crownOf(r)[1] - at9) * 17, 330, 700), inn);
      up += [12, 16, 26, 32, 30, 24][i];
      h.move = (a) => {
        // The higher up, the more it swings.
        const q = Math.sin(a.age * 2.4) * (i * 0.9);
        a.x = crownOf(r)[0] + r.v.b * (0.3 + i * 0.22) + q;
        a.y = crownOf(r)[1] + at9;
        a.rot = r.v.b * 0.9 + q;
      };
      h.sqV = -2;
      S.pat();
      r.kick({ sy: -2.6 });
      r.to({ sy: 1 - i * 0.025, b: (i % 2 ? 3 : -3) * (1 + i * 0.4), oL: 1.1 + i * 0.08, oR: 1.1 + i * 0.08 });
      yield r.w8(230);
    }
    // Nobody move.
    for (let i = 0; i < 6; i++) {
      r.to({ b: (i % 2 ? 1 : -1) * (5 + i * 1.6), lx: i % 2 ? 5 : -5, rx: i % 2 ? 5 : -5 });
      yield r.w8(260 - i * 14);
    }
    const s = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1;
    r.to({ b: 17 * s, oL: 1.7, oR: 1.7 });
    yield r.w8(160);
    all.slice(1).forEach((h, i) => {
      h.move = null;
      Object.assign(h, { g: 900, vx: (60 + i * 46) * s, vy: 60 + i * 16, vr: (120 + i * 40) * s, low: 4, sides: 360, bounce: 0.3 });
    });
    S.crush();
    yield r.w8(300);
    r.to({ b: 0, sy: 1, lx: 0, rx: 0, gx: 5 * s, gy: 4 });
    yield r.w8(900);
    // One is left. It is the right one.
    r.to({ gx: 0, gy: -6, oL: 0.9, oR: 0.9 });
    yield r.w8(400);
    glad(r, { gy: 0 });
    yield r.w8(700);
    all.forEach((h, i) => r.later(i * 70, () => h.leave(r)));
    r.hat.back = Clock.now + 500;
    yield r.w8(700);
  },
};
CLIPS.egg = function* (r) {
  const f = EGGS[told.force] || EGGS[dressed.name] || EGGS.none;
  if (EGGS[told.force]) told.force = "";
  yield* f(r);
  rest(r);
  r.blink();
  yield r.w8(200);
};
