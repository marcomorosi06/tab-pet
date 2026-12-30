// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab does in a suit. It buys what goes up and sells what goes down, a moment after both of them have turned round.

const UPS = "#5fd48a",
  DOWNS = "#ff6f7f";

// ---- the line ----

// A screen on two legs. pts: where the line has been, 0 at the bottom and 1 at the top. over: how far it has been turned over.
function drawBoard(g, a) {
  g.save();
  g.move(0, -62);
  // Round the pin that goes through its middle, like the blackboards of long ago.
  const flat2 = Math.cos(a.over * Math.PI);
  g.size(1, Math.abs(flat2) < 0.04 ? 0.04 : flat2);
  solid(g, "M-66 -44H66Q70 -44 70 -40V40Q70 44 66 44H-66Q-70 44 -70 40V-40Q-70 -44 -66 -44Z", "#2d3150", 4, 0.95);
  g.path("M-63 -38H63V38H-63Z", "#1c1e33", "", 0, 1);
  g.path("M-63 -19H63M-63 0H63M-63 19H63M-32 -38V38M0 -38V38M32 -38V38", "", "#343a5e", 1, 0.9);
  const p = a.pts,
    n = p.length,
    X = (i) => -58 + (i * 112) / (a.room3 - 1),
    Y = (v) => 32 - v * 64;
  if (n > 1) {
    const up = a.over > 0.5 || (!a.stops3 || a.over ? p[n - 1] >= p[Math.max(0, n - 5)] : p[n - 1] >= p[Math.max(0, n - 12)]),
      c = up ? UPS : DOWNS;
    const line2 = p.map((v, i) => `${i ? "L" : "M"}${f1(X(i))} ${f1(Y(v))}`).join("");
    g.path(`${line2}L${f1(X(n - 1))} 38L-58 38Z`, c, "", 0, 0.16);
    g.path(line2, "", c, 3, 1);
    g.oval(X(n - 1), Y(p[n - 1]), 3.6 + Math.sin(a.age * 8) * 0.8, 3.6 + Math.sin(a.age * 8) * 0.8, c, WH, 1.2, 1);
    // The same thing again, for people who are in a hurry.
    if (!a.plain) g.path(up ? "M50 -22V-34M45 -29L50 -34L55 -29" : "M50 -34V-22M45 -27L50 -22L55 -27", "", c, 3, 1);
  }
  g.restore();
  g.path("M-73 -62H-79L-84 0M73 -62H79L84 0M-88 0H-76M76 0H88", "", "#5b6184", 4.4, 1);
}
const board2 = (r, x, more) => put(r, x, r.base, [76, 4, 76, 112], drawBoard, Object.assign({ pts: [0.42, 0.45], room3: 34, over: 0, back: true }, more));
// It goes on by itself, with a will of its own. trend: where to, per second. wild: how much it shakes on the way.
const ticks = (r, b) => {
  b.trend = 0;
  b.wild = 0.05;
  let wait = 0;
  b.move = (a, dt) => {
    wait -= dt;
    if (wait > 0 || a.stops3) return;
    wait = 0.085;
    const v = a.pts[a.pts.length - 1];
    a.pts.push(clamp(v + a.trend * 0.085 + rnd(-a.wild, a.wild), -0.02, a.top3 || 1.02));
    if (a.pts.length > a.room3) a.pts.shift();
  };
};
const lastOf = (b) => [b.x + (-58 + ((b.pts.length - 1) * 112) / (b.room3 - 1)) * b.d, b.y + 62 - 32 + b.pts[b.pts.length - 1] * 64];
ENDS.market = {
  // Up. It does not know any more where the frame is.
  *climbs(r, d, b) {
    b.trend = 0.62;
    b.top3 = 1.06;
    r.to({ oL: 1.2, oR: 1.2, gx: 6 * d, sy: 1.05 });
    yield r.w8(900);
    b.stops3 = true;
    const [x0, y0] = lastOf(b),
      high = Math.min(170, r.Hh - y0 - 30),
      l = put(r, x0, y0, [60, 130, 200, high + 40], (g, a) => {
        const n = 9,
          m = a.up7 * n;
        let p = "M0 0",
          x = 0,
          y = 0;
        for (let i = 1; i <= m + 1; i++) {
          const k = Math.min(1, m - i + 1);
          if (k <= 0) break;
          const nx = x + (i % 2 ? 9 : 5) * k,
            ny = y - ((high / n) * (i % 2 ? 1.5 : 0.5) + (a.bends || 0) * -i * 3) * k;
          p += `L${f1(nx + (a.bends || 0) * i * i * 1.3)} ${f1(ny + (a.bends || 0) * i * i * 2.2)}`;
          x = nx;
          y = ny;
        }
        g.path(p, "", "#2b6b4a", 7, 0.5);
        g.path(p, "", UPS, 4, 1);
      }, { up7: 0, d: b.d, bends: 0 });
    slide(r, l, "up7", 1, 1000, out);
    b.shake = 2;
    S.glide();
    r.to({ gy: -7, oL: 1.6, oR: 1.6, ear: 1.3 });
    r.burst("twinkle", 5, () => off(r, l, rnd(-10, 40) * d, rnd(20, high), { vy: -10, s: rnd(0.8, 1.2), life: 0.9 }));
    yield r.w8(1000);
    cheers2(r, 12);
    yield* hops(r, 2, 200);
    // Somebody wants to go up there with a flag.
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99, legs: 760, holds: (g) => {
      g.path("M0 4V-18", "", "#8f6440", 1.8, 1);
      solid(g, "M0 -18Q6 -20 12 -17V-9Q6 -12 0 -10Z", DOWNS, 1, 0.9);
    } });
    yield slide(r, m, "x", b.x + 30 * d, clamp(Math.abs(m.x - b.x) * 2, 500, 1100));
    yield arc(r, m, x0, y0, 30, 460);
    m.rot = -70 * m.d;
    for (let i = 1; i <= 5; i++) {
      yield arc(r, m, x0 + i * 12 * d, y0 + (high * i) / 5, 4, 190);
      S.pat();
      r.to({ gy: -7, gx: 6 * d });
    }
    m.rot = 0;
    r.fx("bang", off(r, m, 0, 40, { vy: -14, s: 1, life: 0.6 }));
    yield r.w8(400);
    // Up there one has a very good view. Of the way down.
    r.to({ oL: 1.6, oR: 1.6, ear: 0.6 });
    slide(r, l, "bends", 1, 520, inn);
    yield r.w8(160);
    m.shake = 3;
    m.vy = 0;
    arc(r, m, x0 + 96 * d, r.base, 26, 640, inn);
    yield r.w8(520);
    S.land(0.6);
    l.leave(r);
    b.stops3 = false;
    b.trend = -0.9;
    r.to({ gy: 0, gx: 5 * d, sy: 0.92 });
    yield r.w8(900);
    b.stops3 = true;
    // Tab has sold already. By accident: it had been holding the plan upside down.
    r.to({ gx: 0, gy: 6, oL: 1, oR: 1, sy: 1, b: 0 });
    r.burst("coin", 7, () => ({ x: rnd(20, 100), y: rnd(-30, 0), vx: rnd(-20, 20), vy: 60, g: 460, vr: rnd(-300, 300), s: rnd(0.9, 1.3), life: 0.9 }));
    S.crush();
    yield r.w8(500);
    glad(r, { bl: 0.4 });
    yield r.w8(800);
    m.leave(r);
  },
  // It is a question of how one looks at it.
  *turns3(r, d, b) {
    b.trend = -0.62;
    r.to({ oL: 1.5, oR: 1.5, gx: 6 * d, sy: 1.02 });
    yield r.w8(700);
    r.to({ ex: -30, ey: -4, ax: 30, ay: -4, sy: 0.9, brow: -0.8, gy: 2 });
    r.kick({ sy: -3 });
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 60 : -60 });
      r.fx("drop", { x: i % 2 ? 100 : 20, y: 46, vx: i % 2 ? 40 : -40, vy: -30, g: 300, s: 0.7, life: 0.6 });
      yield r.w8(200);
    }
    b.stops3 = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 0.5, oR: 0.5, c: 0.5, sy: 0.86, gx: 4 * d });
    yield r.w8(700);
    // It lays its head to one side. And further.
    r.to({ brow: 0, b: 12 * d, oL: 0.8, oR: 1.2 });
    yield r.w8(450);
    r.to({ sy: 1 });
    yield r.tw("spin", 90 * d, 400, ease);
    yield r.w8(300);
    r.fx("bang", { x: 60, y: 20, vy: -16, s: 1.1, life: 0.6 });
    yield r.tw("spin", 0, 300, spring2);
    // Ah!
    r.to({ b: 0, oL: 1.2, oR: 1.2 });
    yield go(r, b.x - 92 * d, { v: 130, rate: 14, lean: 6 });
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 12, b: 9 * d });
    yield r.w8(240);
    S.glide();
    r.to({ [d > 0 ? "ey" : "ay"]: -16, b: -6 * d }, 1.4);
    yield slide(r, b, "over", 1, 620, ease);
    S.land(0.5);
    b.plain = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d, sy: 1.06 });
    cheers2(r, 14);
    yield r.w8(500);
    yield* FLOURISH.deals(r);
    glad(r);
    yield r.w8(400);
  },
  // Whoever moves the line moves the world.
  *paws(r, d, b) {
    const k = cat(r, edgeOf(r, d), r.base, { d: -d, legs: 900 });
    yield slide(r, k, "x", b.x + 76 * d, clamp(Math.abs(k.x - b.x) * 3, 800, 1800), glide);
    b.stops3 = true;
    k.sees = lastOf(b);
    k.ear = 12;
    r.to({ gx: 7 * d, oL: 1.2, oR: 0.8 });
    yield r.w8(450);
    // There is something at the end that moves.
    k.sqV = 2;
    for (let i = 0; i < 7; i++) {
      const up = i % 2;
      slide(r, k, "paw", 1, 90);
      const v = b.pts[b.pts.length - 1],
        to = up ? 0.9 : 0.12;
      for (let q = 1; q <= 4; q++) {
        b.pts.push(mix(v, to, q / 4));
        if (b.pts.length > b.room3) b.pts.shift();
        yield r.w8(32);
      }
      slide(r, k, "paw", 0.2, 90);
      S.pat();
      k.sees = lastOf(b);
      b.shake = 1.4;
      // All over the world people jump up, and sit down again.
      if (i < 5) {
        r.to(up ? { sy: 1.12, oL: 1.5, oR: 1.5, ear: 1.4, ex: 6, ey: -14, gx: 5 * d } : { sy: 0.84, oL: 0.8, oR: 0.8, ear: 0.2, ex: 0, ey: 0, brow: -0.6, gx: 5 * d });
      }
      if (i === 4) r.to({ brow: 0, oL: 0.6, oR: 1.2, sy: 1, ex: 0, ey: 0 });
      yield r.w8(150);
    }
    slide(r, k, "paw", 0, 100);
    // Just a moment.
    r.fx("bang", { x: 60, y: 6, vy: -16, s: 1.1, life: 0.6 });
    yield r.w8(400);
    const f = put(r, r.m.x + 34 * d, r.fl + 60, [20, 30, 20, 20], (g, a) => {
      g.path("M0 0L0 -4", "", "#8f6440", 2, 1);
      g.path(`M0 0Q${f1(Math.sin(a.age * 5) * 4)} 10 0 18`, "", "#dfe4ee", 1.2, 1);
      g.move(0, 22);
      g.size(0.8, 0.8);
      GIFTS[0](g);
    }, { k: 0.1 });
    grows(r, f, 180);
    f.move = (a) => {
      const [x, y] = tipOf(r);
      a.x = x + 4 * d;
      a.y = y;
    };
    r.to({ ex: 26 * (d > 0 ? 1 : 0.4), ey: -4, ear: 1.3, gx: 6 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(300);
    k.sees = [f.x, f.y];
    // Up with it, and up goes the line.
    r.to({ ey: -26, sy: 1.08, ear: 1.5 });
    slide(r, k, "paw", 1.2, 260);
    for (let q = 1; q <= 9; q++) {
      b.pts.push(mix(0.2, 1, q / 9));
      if (b.pts.length > b.room3) b.pts.shift();
      yield r.w8(60);
    }
    glad(r, { sy: 1.08, gx: 5 * d });
    r.burst("coin", 6, () => ({ x: rnd(20, 100), y: rnd(-30, 0), vx: rnd(-20, 20), vy: 60, g: 460, vr: rnd(-300, 300), s: rnd(0.9, 1.3), life: 0.9 }));
    S.crush();
    yield r.w8(500);
    // And one has to pay one's best people.
    f.move = null;
    slide(r, k, "paw", 0, 160);
    yield arc(r, f, k.x + 20 * k.f, r.base + 50, 30, 420);
    f.gone = true;
    k.joy = true;
    S.crush();
    r.to({ ex: 0, ey: 0, sy: 1 });
    r.fx("heart", off(r, k, 0, 90, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(900);
  },
};
CLIPS.market = function* (r) {
  const d = yield* stage(r, 340),
    b = board2(r, r.m.x + 150 * d, { d: 1 });
  grows(r, b, 420);
  ticks(r, b);
  b.trend = 0.05;
  r.to({ gx: 6 * d, oL: 0.9, oR: 0.9 });
  yield r.w8(700);
  // It follows it with its whole body.
  for (let i = 0; i < 3; i++) {
    b.trend = i % 2 ? -0.5 : 0.5;
    yield r.w8(130);
    r.to(i % 2 ? { sy: 0.9, oL: 1.3, oR: 1.3, brow: -0.4, b: 4 * d, gx: 6 * d } : { sy: 1.08, oL: 1, oR: 1, brow: 0, b: 7 * d, gx: 6 * d });
    if (i % 2) r.fx("drop", { x: 60 - 20 * d, y: 40, vx: -30 * d, vy: -40, g: 300, s: 0.7, life: 0.6 });
    yield r.w8(430);
  }
  b.trend = 0;
  r.to({ brow: 0, b: 0, sy: 1 });
  yield r.w8(260);
  yield* ends(r, "market", d, b);
  b.stops3 = true;
  b.leave(r);
  rest(r);
};

// ---- two of them are always ringing ----

// off3: its receiver has been taken off. rings: how much. hue: which one it is.
function drawTelephone(g, a) {
  if (a.rings > 0.05) {
    g.turn(Math.sin(a.age * 62) * 3.4 * a.rings, 0, 0);
    for (const s of [-1, 1]) g.path(`M${s * 24} -26q${s * 6} -4 ${s * 5} -11M${s * 30} -22q${s * 9} -6 ${s * 8} -17`, "", "#ffd84d", 2.2, a.rings);
  }
  solid(g, "M-20 0Q-22 -14 -13 -19H13Q22 -14 20 0Z", a.hue, 3, 0.95);
  knob(g, 0, -9, 7.4, 7, "#f7f8fd", 1.4, 0.9);
  for (let i = 0; i < 8; i++) g.oval(Math.cos(i * 0.785) * 4.6, -9 + Math.sin(i * 0.785) * 4.3, 1, 1, "#5b6184", "", 0, 0.9);
  if (!a.off3) drawReceiver(g, 0, -23, 0, a.hue);
  else g.path("M-9 -19V-22M9 -19V-22", "", "#2b2f45", 3, 1);
}
function drawReceiver(g, x, y, turn2, hue) {
  g.save();
  g.move(x, y);
  g.turn(turn2, 0, 0);
  solid(g, "M-21 5Q-24 -6 -14 -7H14Q24 -6 21 5Q20 8 14 7Q10 6 11 0H-11Q-10 6 -14 7Q-20 8 -21 5Z", hue, 2, 0.95);
  g.restore();
}
// Something has been wound round it: the wool of a detective, or the cords of two telephones, with a receiver at each end of
// them. That bends when Tab bends, and lies down when Tab lies down. turns3: how many times round. zigs: like the cord of a telephone.
function paintCords(r, g, W) {
  const w = r.cords,
    at = (u, y) => W(mix(26, y < 60 ? Math.min(92, 62 + (y - 34)) : 95, u), y + Math.sin(u * Math.PI) * 5);
  for (let i = 0; i < Math.min(5, w.turns3); i++) {
    const k = Math.min(1, w.turns3 - i);
    let d = "";
    for (let n = 0; n <= 16 * k; n++) {
      const [x, y] = at(n / 16, 97 - i * 12);
      d += `${n ? "L" : "M"}${f1(x)} ${f1(y + (w.zigs ? (n % 2 ? 2.6 : -2.6) : (0.5 - n / 16) * (i % 2 ? 11 : -11)))}`;
    }
    g.path(d, "", w.zigs ? tone(w.hues[i % 2 ? 0 : 1], "#1c1630", 0.35) : w.hues[0], 2.4, 1);
  }
  if (!w.zigs || w.turns3 < 3.5) return;
  const [x0, y0] = at(0, 58),
    [x1, y1] = at(1, 80);
  drawReceiver(g, x0, y0, 78, w.hues[0]);
  drawReceiver(g, x1, y1, -74, w.hues[1]);
}
// Its cord is there only while somebody holds it.
function cord(r, p, q, hue) {
  return put(r, p.x, r.base, [160, 6, 160, 130], (g, a) => {
    const x = q.x - a.x,
      y = -(q.y - a.y);
    let d = `M${f1(14 * (x < 0 ? -1 : 1))} -6`;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14,
        w = i % 2 ? 4 : -4;
      d += `L${f1(mix(14 * (x < 0 ? -1 : 1), x, k) + w * 0.6)} ${f1(mix(-6, y + 6, k) + Math.sin(k * Math.PI) * 13 + w)}`;
    }
    g.path(d, "", tone(hue, "#1c1630", 0.35), 2, 1);
  }, { pinned: true, sudden: true });
}
// The voice at the other end. It is always the same: it is of the opinion that this could have been done yesterday.
const voice = (r, q, d, n = 2, big = 1) => {
  for (let i = 0; i < n; i++) r.fx("dash", off(r, q, rnd(8, 16) * d, rnd(-10, 10), { vx: rnd(60, 150) * d * big, vy: rnd(-70, 30), s: 0.7 * big, life: 0.24 }));
};
function* lifts4(r, d, p, far) {
  r.to({ [far === (d > 0) ? "ex" : "ax"]: 0, gx: clamp((p.x - r.m.x) / 14, -7, 7), gy: 4 });
  p.rings = 0;
  p.off3 = true;
  const q = put(r, p.x, r.base + 23, [26, 12, 26, 14], (g, a) => drawReceiver(g, 0, 0, a.lies2 || 0, p.hue));
  q.cord2 = cord(r, p, q, p.hue);
  S.pat();
  return q;
}
ENDS.phones = {
  // With both of them, and all the way round.
  *tangled(r, d, p, q) {
    const one = yield* lifts4(r, d, p[0]),
      two = yield* lifts4(r, d, p[1]);
    arc(r, one, r.m.x - 34, r.fl + 62, 20, 260);
    yield arc(r, two, r.m.x + 34, r.fl + 62, 20, 260);
    one.lies2 = 90;
    two.lies2 = 90;
    r.to({ gx: -6, gy: 0, oL: 1.1, oR: 1.1, sy: 1.04 });
    for (let i = 0; i < 5; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({ gx: 6 * s, b: 6 * s, oL: 1.1 + i * 0.1, oR: 1.1 + i * 0.1 });
      voice(r, s < 0 ? one : two, -s, 3);
      yield r.w8(260 - i * 26);
    }
    // Left says buy, right says sell. It turns round to look for a pencil. And once more.
    one.gone = one.cord2.gone = two.gone = two.cord2.gone = true;
    const w = (r.cords = { turns3: 0, zigs: true, hues: [p[0].hue, p[1].hue] });
    slide(r, w, "turns3", 5, 1100, lin);
    r.squeeze = true;
    S.glide();
    yield r.tw("turn", 4, 1100, ease);
    r.m.turn = 0;
    r.squeeze = false;
    r.to({ gx: 0, b: 0, oL: 1.4, oR: 1.4, lx: 4, rx: -4 });
    yield r.w8(400);
    for (let i = 0; i < 6; i++) {
      r.kick({ b: i % 2 ? 110 : -110, sy: 2 });
      r.squeeze = i % 2 === 1;
      S.pat();
      yield r.w8(130);
    }
    r.squeeze = false;
    r.to({ b: 5, oL: 1.4, oR: 1.4 });
    yield r.w8(250);
    r.to({ b: -9 });
    yield r.tw("spin", -88, 520, inn);
    S.land(0.6);
    yield r.w8(500);
    // It rings. Somebody else has time.
    r.to({ oL: 0.6, oR: 0.6, gx: 3 });
    p[0].off3 = false;
    p[0].rings = 1;
    const m = mouse(r, edgeOf(r, d), r.base, { d: -d, sits: 99 });
    yield slide(r, m, "x", p[0].x + 30 * (p[0].x > r.m.x ? 1 : -1), clamp(Math.abs(m.x - p[0].x) * 2.6, 700, 1600), glide);
    p[0].rings = 0;
    m.d = p[0].x > m.x ? 1 : -1;
    yield r.w8(300);
    m.d = r.m.x > m.x ? 1 : -1;
    m.sqV = 2;
    r.fx("ask", off(r, m, 0, 40, { vy: -14, s: 0.9, life: 0.9 }));
    // For you.
    yield r.w8(700);
    r.to({ oL: 0, oR: 0, c: 0.5 });
    yield r.w8(500);
    // It slips out of it the way it has got in.
    slide(r, w, "turns3", 0, 420, inn).then(() => { r.cords = null; });
    r.to({ lx: 0, rx: 0 });
    yield r.tw("spin", 0, 320, spring2);
    r.kick({ sy: 3 });
    m.goesOff(m.x > r.m.x ? 1 : -1, 200);
    yield r.w8(300);
  },
  // They have a great deal to say to each other.
  *each(r, d, p, q) {
    const one = yield* lifts4(r, d, p[0]),
      two = yield* lifts4(r, d, p[1]);
    arc(r, one, r.m.x - 34, r.fl + 62, 20, 260);
    yield arc(r, two, r.m.x + 34, r.fl + 62, 20, 260);
    one.lies2 = two.lies2 = 90;
    r.to({ gx: 0, gy: 0, oL: 1.2, oR: 1.2 });
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1;
      r.to({ gx: 6 * s, b: 5 * s });
      voice(r, s < 0 ? one : two, -s, 3);
      yield r.w8(230);
    }
    r.to({ b: 0, gx: 0, oL: 0.6, oR: 0.6 });
    yield r.w8(400);
    // One moment, please. It has somebody here for you.
    r.fx("bang", { x: 60, y: 6, vy: -16, s: 1.1, life: 0.6 });
    r.to({ oL: 1.2, oR: 1.2, gy: 4 });
    one.lies2 = 0;
    two.lies2 = 180;
    arc(r, one, r.m.x + 82 * d, r.base + 34, 14, 420);
    yield arc(r, two, r.m.x + 82 * d, r.base + 19, 14, 420);
    r.to({ gx: 6 * d, gy: 2 });
    for (let i = 0; i < 4; i++) {
      voice(r, i % 2 ? one : two, i % 2 ? 1 : -1, 3);
      one.shake = two.shake = 1.4;
      yield r.w8(210);
    }
    glad(r, { gx: 4 * d, sy: 1.04 });
    yield r.w8(300);
    // A coffee.
    const c = put(r, r.m.x - 40 * d, r.fl + 34, [14, 6, 16, 34], (g, a) => {
      solid(g, "M-9 0V-15H9V0Q0 3 -9 0Z", "#fbfcff", 1.8, 0.95);
      g.path("M9 -12Q16 -12 15 -6Q14 -2 9 -3", "", "#a3b0da", 2.4, 1);
      g.path("M-7.6 -14H7.6V-11H-7.6Z", "#6b4526", "", 0, 1);
      for (const x of [-3, 3]) g.path(`M${x} -18q${f1(Math.sin(a.age * 3 + x) * 3)} -5 0 -10`, "", WH, 1.6, 0.5);
    }, { k: 0.1 });
    grows(r, c, 220);
    r.to({ [d > 0 ? "ax" : "ex"]: -18 * d, [d > 0 ? "ay" : "ey"]: 26, oL: 0.5, oR: 0.5, b: -7 * d, sy: 0.96, gx: 0 });
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      yield arc(r, c, r.m.x - 14 * d, r.fl + 30, 0, 260, ease);
      r.to({ oL: 0, oR: 0, c: -0.8, b: -3 * d });
      yield r.w8(230);
      yield arc(r, c, r.m.x - 40 * d, r.fl + 34, 0, 240, ease);
      r.to({ oL: 0.5, oR: 0.5, b: -7 * d });
      if (i === 1) for (const t of [one, two]) voice(r, t, 1, 2);
      yield r.w8(160);
    }
    // They have got on well with each other. One hears it.
    r.burst("heart", 2, (i) => off(r, i ? one : two, 0, 20, { vy: -24, sway: 5, s: 0.9, life: 1.3 }));
    r.to({ gx: 5 * d, oL: 1.2, oR: 1.2, b: 0 });
    yield r.w8(700);
    glad(r, { bl: 0.4 });
    yield r.w8(500);
    for (const t of [one, two]) {
      t.cord2.gone = true;
      t.leave(r);
    }
    c.leave(r);
  },
  // One understands every word. So does everybody else in the city.
  *loud(r, d, p, q) {
    p[1].rings = 0;
    const one = yield* lifts4(r, d, p[0]);
    yield arc(r, one, r.m.x + 40 * d, r.fl + 62, 20, 280);
    one.lies2 = 90;
    r.to({ gx: 6 * d, gy: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(400);
    const gust2 = function* (n) {
      for (let i = 0; i < n; i++) {
        voice(r, one, -d, 5, 2);
        one.shake = 3;
        r.hat.vx = -240 * d;
        r.kick({ b: -50 * d, ear: 14 * (d > 0 ? -1 : 1) });
        r.burst("bit", 1, () => ({ x: 60, y: 60, vx: -260 * d, vy: rnd(-80, 0), g: 200, vr: 400, col: "#fbfcff", s: 1.2, life: 0.7 }));
        yield r.w8(110);
      }
    };
    // Its hair had cost something.
    r.squeeze = true;
    r.to({ b: -14 * d, sy: 0.94, ear: d > 0 ? 0.2 : 1.4 });
    S.crush();
    yield* gust2(9);
    r.squeeze = false;
    r.tieUp = 2;
    const h = put(r, r.m.x - 14, r.fl + 76, [40, 20, 40, 40], (g, a) => {
      for (let i = 0; i < 7; i++) {
        const w = -30 + i * 14;
        g.path(`M${-12 + i * 4} 2Q${f1(-14 + i * 4 + Math.sin(a.age * 4 + i) * 2 + w * 0.2)} -12 ${f1(-12 + i * 4 + w * 0.5)} ${-20 - (i % 3) * 5}`, "", "#40302c", 3.4, 1);
      }
    }, { sudden: true });
    h.move = (a) => {
      const [x, y, t] = r.hatAt || [r.m.x - 14, r.fl + 76, 0];
      a.x = x;
      a.y = y + 6;
      a.rot = t;
    };
    r.to({ b: 0, sy: 1, oL: 1.4, oR: 1.4, gx: 0, ear: 0.9 });
    yield r.w8(700);
    // It takes a breath.
    r.to({ sy: 1.16, b: -7 * d, brow: 0.8, oL: 0.7, oR: 0.7, gx: 5 * d });
    yield r.w8(500);
    r.to({ sy: 0.9, b: 12 * d, oL: 0, oR: 0, c: 0.6 }, 1.6);
    for (let i = 0; i < 6; i++) {
      r.fx("dash", { x: 60 + 40 * d, y: 50 + i * 6, vx: 260 * d, vy: rnd(-40, 40), s: 1.4, life: 0.26 });
      one.shake = 4;
      if (i === 2) S.crush();
      yield r.w8(80);
    }
    // At the other end somebody has fainted.
    r.to({ sy: 1, b: 0, brow: 0, oL: 1.1, oR: 1.1 });
    one.lies2 = 100;
    yield slide(r, one, "y", r.base + 8, 420, inn);
    one.lies2 = 0;
    S.pat();
    yield r.w8(300);
    r.fx("steam", off(r, one, 0, 8, { vy: -18, s: 0.8, life: 0.9 }));
    r.to({ gx: 5 * d, gy: 5 });
    yield r.w8(400);
    // Comb.
    r.to({ gx: 0, gy: -3, ex: -26, ey: -8, ear: 0.9, oL: 0.6, oR: 0.6 });
    for (let i = 0; i < 4; i++) {
      r.kick({ ex: i % 2 ? 90 : -90 });
      h.k = 1 - (i + 1) * 0.2;
      yield r.w8(150);
    }
    h.gone = true;
    r.tieUp = 0;
    r.to({ ex: 0, ey: 0, gy: 0 });
    glad(r, { sy: 1.05 });
    r.fx("twinkle", { x: 46, y: 26, vy: -6, s: 1.2, life: 0.7 });
    yield r.w8(700);
    one.cord2.gone = true;
    one.leave(r);
  },
};
CLIPS.phones = function* (r) {
  const d = yield* stage(r, 270),
    p = [put(r, clamp(r.m.x + 78 * d, 30, r.U - 30), r.base, [36, 4, 36, 44], drawTelephone, { hue: "#d8394f", rings: 0, off3: false }), put(r, clamp(r.m.x - 78 * d, 30, r.U - 30), r.base, [36, 4, 36, 44], drawTelephone, { hue: "#3f74ad", rings: 0, off3: false })];
  for (const a of p) {
    grows(r, a, 300);
    yield r.w8(160);
  }
  yield r.w8(300);
  // This one. No, that one. This one!
  for (let i = 0; i < 4; i++) {
    const a = p[i % 2],
      s = Math.sign(a.x - r.m.x) || 1;
    a.rings = 1;
    S.pat();
    r.kick({ ear: 8 });
    r.to({ gx: 7 * s, b: 6 * s, oL: 1.2 + i * 0.1, oR: 1.2 + i * 0.1 });
    yield r.w8(420 - i * 60);
    if (i < 2) a.rings = 0;
  }
  r.to({ b: 0 });
  yield* ends(r, "phones", d, p);
  for (const a of p) a.leave(r);
  r.tieUp = 0;
  r.squeeze = false;
  rest(r);
};

// ---- the desk ----

// in3, out3: how many sheets lie on the left and on the right of it.
function drawDesk(g, a) {
  solid(g, "M-52 0V-26H-28V0ZM28 0V-26H52V0Z", "#8f5f3c", 2.4, 0.95);
  g.path("M-46 -18H-34M-46 -9H-34M34 -18H46M34 -9H46", "", "#e2b457", 2, 1);
  solid(g, "M-60 -26H60V-33H-60Z", "#a5744a", 1.8, 0.95);
  const pile = (x, n, slope2) => {
    for (let i = 0; i < Math.min(26, Math.ceil(n)); i++) {
      const w = Math.sin(i * 2.7) * 2 + slope2 * i * i * 0.09;
      solid(g, `M${f1(x - 13 + w)} ${f1(-33 - i * 3)}H${f1(x + 13 + w)}V${f1(-36 - i * 3)}H${f1(x - 13 + w)}Z`, i % 3 ? "#fbfcff" : "#e6ebf9", 0.4, 0.8);
    }
  };
  pile(-38, a.in3, a.leans3 || 0);
  pile(38, a.out3, 0);
}
const desk2 = (r, x, more) => put(r, x, r.base, [66, 4, 66, 130], drawDesk, Object.assign({ in3: 6, out3: 0, leans3: 0 }, more));
const topOf2 = (n) => 33 + n * 3;
const CHAIR2 = 21; // how high one sits behind it
function drawSwivel(g) {
  g.path("M-16 0L0 -5L16 0M0 -4V-20", "", "#2b2f45", 4, 1);
  solid(g, "M-36 -20H36V-27H-36Z", "#2d3150", 1.6, 0.95);
  solid(g, "M-33 -24C-38 -60 -34 -104 -22 -108H22C34 -104 38 -60 33 -24Z", "#3a4070", 4, 0.95);
  g.path("M-20 -96Q0 -90 20 -96M-24 -72Q0 -64 24 -72M-25 -48Q0 -40 25 -48", "", "#2b2f45", 1.8, 0.8);
}
function drawForm(g, a) {
  solid(g, "M-11 -14H11V14H-11Z", "#fbfcff", 1.2, 0.95);
  g.path("M-7 -9H7M-7 -4H5M-7 1H7", "", "#a3b0da", 1.6, 1);
  if (a.done4) {
    g.oval(3, 7, 5, 5, "", "#d8394f", 1.6, 1);
    g.path("M0.6 7L2.4 9L6 4.6", "", "#d8394f", 1.6, 1);
  }
}
function drawStamp(g) {
  solid(g, "M-4 -6V-18Q0 -23 4 -18V-6Z", "#8f6440", 1.4, 0.9);
  solid(g, "M-9 0V-7H9V0Z", "#d8394f", 1.4, 0.9);
}
// One sheet from the left, one stamp, and off to the right with it.
function* files2(r, k, st, ms = 300) {
  const f = put(r, k.x - 38, r.base + topOf2(k.in3) + 4, [14, 16, 14, 16], drawForm, { rot: 82, sudden: true });
  k.in3 = Math.max(0, k.in3 - 1);
  slide(r, f, "rot", 0, ms * 0.6);
  r.to({ gx: -4, gy: 4 });
  yield arc(r, f, k.x, r.base + 48, 12, ms);
  r.to({ gx: 0, gy: 5, b: 0, ex: 0, ey: 30 }, 1.6);
  yield slide(r, st, "y", r.base + 42, ms * 0.24, inn);
  S.land(0.5);
  k.shake = 0.7;
  f.done4 = true;
  r.kick({ sy: -1.6 });
  slide(r, st, "y", r.base + 74, ms * 0.36, out);
  slide(r, f, "rot", 88, ms * 0.7);
  r.to({ gx: 4, gy: 4 });
  yield arc(r, f, k.x + 38, r.base + topOf2(k.out3) + 3, 16, ms * 0.8);
  k.out3++;
  f.gone = f.sudden = true;
}
ENDS.desk = {
  // In the end one stamps whatever is there.
  *stamp2(r, d, k, st) {
    for (let i = 0; i < 4; i++) {
      r.to({ oL: 0.6 - i * 0.12, oR: 0.6 - i * 0.12, c: 0.5, sy: 1 - i * 0.03 });
      yield* files2(r, k, st, 320 + i * 60);
    }
    r.to({ oL: 0, oR: 0, sy: 0.88, b: 7 * d, ear: 0 }, 0.6);
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
    yield r.w8(900);
    // The corner goes on working.
    for (let i = 0; i < 2; i++) {
      yield slide(r, st, "y", r.base + 42, 140, inn);
      S.pat();
      yield slide(r, st, "y", r.base + 70, 200, out);
      yield r.w8(200);
    }
    r.fx("z", { x: 90, y: 24, vx: 6, vy: -18, sway: 4, s: 1.1, life: 1.3 });
    r.to({ b: 12 * d });
    yield r.w8(400);
    // It nods. The stamp is in the way.
    yield arc(r, st, r.m.x + 6, r.fl + r.m.y + 66, 0, 200);
    r.to({ b: 0, sy: 0.84, gy: 6 }, 1.7);
    yield r.w8(130);
    S.land(0.7);
    r.kick({ sy: -5, ear: 12 });
    const mark = put(r, r.m.x, r.fl + r.m.y + 60, [12, 12, 12, 12], (g) => {
      g.oval(0, 0, 9, 9, "", "#d8394f", 2.4, 0.9);
      g.path("M-4 0L-1 3.4L5 -4", "", "#d8394f", 2.6, 0.9);
    }, { sudden: true });
    mark.move = (a) => {
      a.x = r.m.x + 2 + r.v.b * 0.4;
      a.y = r.fl + r.m.y - r.y + 60 * r.v.sy;
      a.rot = -r.v.b * 0.6;
    };
    arc(r, st, r.m.x + 46 * d, r.base + 34, 26, 420).then(() => S.pat());
    r.to({ oL: 1.5, oR: 1.5, sy: 1.02, gy: 0 });
    yield r.w8(700);
    r.to({ gy: -7 });
    yield r.w8(500);
    // Approved. That is something, after all.
    r.to({ gy: 0, oL: 0.7, oR: 0.7, sy: 1.06 });
    yield r.w8(300);
    glad(r);
    r.kick({ sy: 2 });
    yield r.w8(800);
    mark.leave(r);
  },
  // Whoever is quick gets more to do.
  *tower2(r, d, k, st) {
    for (let i = 0; i < 2; i++) yield* files2(r, k, st, 210);
    glad(r);
    yield r.w8(250);
    // Thank you, just put it there.
    const m = mouse(r, edgeOf(r, -1), r.base, { d: 1, sits: 99, legs: 900, flees: 420 });
    r.to({ gx: -6, gy: 0, oL: 1, oR: 1, c: 0 });
    m.loads = (g) => { for (let i = 0; i < 5; i++) solid(g, `M-12 ${-4 - i * 3}H12V${-7 - i * 3}H-12Z`, "#fbfcff", 0.4, 0.8); };
    for (let i = 0; i < 4; i++) {
      yield slide(r, m, "x", k.x - 70, i ? 330 : clamp(Math.abs(m.x - k.x) * 2, 500, 1100));
      m.sqV = 2;
      S.pat();
      k.in3 += 5;
      k.leans3 = i > 1 ? 0.3 * (i - 1) : 0;
      r.to({ gx: -5, gy: -i * 2, oL: 1.1 + i * 0.12, oR: 1.1 + i * 0.12, sy: 1 - i * 0.03 });
      yield r.w8(120);
      m.d = -1;
      yield slide(r, m, "x", k.x - 118, 200);
      m.d = 1;
    }
    m.goesOff(-1, 420);
    m.d = -1;
    // It does not breathe. Nobody breathes.
    r.to({ gx: -6, gy: -6, oL: 1.5, oR: 1.5, b: 5 });
    for (let i = 0; i < 4; i++) {
      k.leans3 += (i % 2 ? -0.2 : 0.42);
      yield r.w8(230);
    }
    const f = put(r, k.x - 30, r.base + 170, [16, 10, 16, 20], (g, a) => {
      g.turn(Math.sin(a.age * 3) * 24, 0, 0);
      solid(g, "M0 8C-6 2 -5 -10 1 -17C6 -11 6 2 0 8Z", "#fbfcff", 1.4, 0.9);
      g.path("M0 10V-13", "", "#a3b0da", 1, 1);
    });
    yield arc(r, f, k.x - 34, r.base + topOf2(24), 0, 1100, lin);
    f.leave(r);
    // One feather.
    k.leans3 = 1.6;
    r.to({ oL: 1.7, oR: 1.7, b: 8 });
    yield r.w8(160);
    k.in3 = 0;
    k.leans3 = 0;
    S.crush();
    S.land(1);
    const heap = put(r, r.m.x, r.base, [80, 4, 80, 90], (g, a) => {
      const n = a.rises2;
      for (let i = 0; i < 30; i++) {
        const u = ((i * 37) % 100) / 100 - 0.5,
          h = (1 - Math.abs(u) * 1.7) * 66 * (((i * 53) % 100) / 100);
        g.save();
        g.move(u * 130, -h * n - 4);
        g.turn(((i * 71) % 120) - 60, 0, 0);
        g.size(n, n);
        solid(g, "M-12 -8H12V8H-12Z", i % 4 ? "#fbfcff" : "#e6ebf9", 0.8, 0.85);
        g.restore();
      }
      if (a.flag2 > 0.02) {
        g.path(`M8 ${f1(-60 * n)}V${f1(-60 * n - 34 * a.flag2)}`, "", "#8f6440", 2.4, 1);
        const q = Math.sin(a.age * 7) * 3;
        g.path(`M9 ${f1(-60 * n - 34 * a.flag2)}Q18 ${f1(-63 * n - 34 * a.flag2 + q)} 28 ${f1(-59 * n - 34 * a.flag2 - q)}V${f1(-45 * n - 34 * a.flag2 - q)}Q18 ${f1(-49 * n - 34 * a.flag2 + q)} 9 ${f1(-46 * n - 34 * a.flag2)}Z`, "#fbfcff", "#a3b0da", 1.6, a.flag2);
      }
    }, { rises2: 0.1, flag2: 0 });
    slide(r, heap, "rises2", 1, 200, spring2);
    for (let i = 0; i < 14; i++) r.fx("bit", { x: rnd(0, 120), y: rnd(20, 90), vx: rnd(-160, 160), vy: rnd(-220, -40), g: 300, vr: rnd(-300, 300), col: "#fbfcff", s: rnd(1.2, 2.2), life: 1.1 });
    r.squeeze = true;
    r.to({ sy: 0.5, b: 0 }, 1.6);
    st.gone = true;
    yield r.w8(900);
    // It surrenders.
    yield slide(r, heap, "flag2", 1, 300, spring2);
    yield r.w8(900);
    r.squeeze = false;
    r.to({ sy: 1, oL: 0.9, oR: 0.9, gy: -2 });
    heap.leave(r);
    k.shake = 2;
    r.burst("bit", 10, () => ({ x: rnd(10, 110), y: rnd(30, 100), vx: rnd(-200, 200), vy: rnd(-240, -60), g: 420, vr: rnd(-300, 300), col: "#fbfcff", s: rnd(1.2, 2), life: 1 }));
    yield r.w8(300);
    yield* shakesHead(r, 4);
    r.to({ oL: 0.5, oR: 0.5, c: 0.4 });
    yield r.w8(500);
  },
  // There is another use for paper.
  *planes3(r, d, k, st) {
    yield* files2(r, k, st, 260);
    r.to({ oL: 0.5, oR: 0.5, c: 0.5, gx: 0, gy: 0 });
    yield r.w8(500);
    // It has a sheet there. It has corners there. It is, after all, of the trade.
    st.leave(r);
    const flies = function* (i) {
      const f = put(r, r.m.x + 10 * d, r.base + 52, [16, 16, 16, 16], (g, a) => {
        const p = a.folds3;
        if (p < 0.5) {
          g.size(1 - p * 0.6, 1);
          return drawForm(g, a);
        }
        const n = (p - 0.5) * 2;
        solid(g, `M-15 ${f1(5 * n)}L17 0L-13 ${f1(-9 * n)}L-8 0Z`, "#fbfcff", 1.4, 0.95);
        g.path("M-8 0L17 0", "", "#a3b0da", 1.2, 1);
      }, { folds3: 0, d });
      k.in3 = Math.max(0, k.in3 - 1);
      slide(r, f, "folds3", 1, 320, lin);
      S.fold();
      r.to({ gy: 5, ex: d > 0 ? 12 : 0, ey: 34, oL: 0.9, oR: 0.9, c: 0 });
      yield r.w8(330);
      yield arc(r, f, r.m.x - 20 * d, r.fl + r.m.y + 88, 6, 160);
      r.to({ b: -9 * d, gy: 0, gx: 6 * d, ex: -6 * d, ey: -10 });
      yield r.w8(110);
      r.to({ b: 11 * d, ex: 20 * d, ey: 2 }, 1.7);
      S.glide();
      const x0 = f.x,
        y0 = f.y,
        way = i % 2 ? -d : d;
      f.d = way;
      const far = way > 0 ? r.U + 70 - x0 : -70 - x0;
      f.goes3 = r.fn("plane" + i, 2100, (p) => {
        const w = p * 6.283;
        const lx = p < 0.55 ? Math.sin(w * 1.8) * 40 * way : 0,
          ly = p < 0.55 ? (1 - Math.cos(w * 1.8)) * 26 : 0;
        const nx = x0 + far * p + lx,
          ny = y0 + 30 * Math.sin(p * 3) + ly;
        f.rot = clamp(-Math.atan2(ny - f.y, Math.abs(nx - f.x) + 0.01) * 57.3, -90, 90) * 0.8;
        f.x = nx;
        f.y = ny;
      }, lin);
      f.goes3.then(() => { f.gone = true; });
    };
    for (let i = 0; i < 2; i++) {
      yield* flies(i);
      yield r.w8(200);
      r.to({ gx: (i ? -6 : 6) * d, gy: -3, b: 0, ex: 0, ey: 0 });
      glad(r, { gx: (i ? -6 : 6) * d, gy: -3 });
      yield r.w8(450);
    }
    // The whole office.
    const two = [-1, 1].map((s) => mouse(r, edgeOf(r, s), r.base, { d: -s, sits: 99, legs: 900, joy: true }));
    two.forEach((m, i) => slide(r, m, "x", k.x + (i ? 96 : -96), clamp(Math.abs(m.x - k.x) * 2, 600, 1300), out));
    yield* flies(2);
    two.forEach((m) => { m.sqV = 3; m.d = m.x > k.x ? -1 : 1; });
    yield* flies(3);
    two.forEach((m) => { m.sqV = 3; });
    r.burst("bit", 10, () => ({ x: rnd(0, 120), y: rnd(-30, 20), vx: rnd(-90, 90), vy: rnd(-60, 30), g: 160, vr: rnd(-300, 300), col: "#fbfcff", s: rnd(1.2, 2), life: 1.4 }));
    glad(r, { sy: 1.06, bl: 0.4 });
    yield* hops(r, 2, 190);
    k.in3 = 0;
    yield r.w8(600);
  },
};
CLIPS.desk = function* (r) {
  const d = yield* stage(r, 200),
    k = desk2(r, r.m.x, { in3: 9, out3: 0 }),
    st = put(r, r.m.x + 30, r.base + 34, [12, 4, 12, 26], drawStamp),
    ch = put(r, r.m.x, r.base, [40, 4, 40, 112], drawSwivel, { back: true });
  k.k = 0.01;
  grows(r, ch, 300);
  r.jump(230);
  r.ground(null);
  r.tw("y", CHAIR2, 260, out);
  yield r.w8(200);
  grows(r, k, 340);
  grows(r, st, 340);
  // It sits behind it. One sees its face, and that it is important.
  r.to({ gy: 4, oL: 0.9, oR: 0.9 });
  yield r.w8(500);
  yield* FLOURISH.deals(r);
  const p = put(r, r.m.x + 16 * d, r.base + 46, [10, 20, 10, 20], (g) => {
    g.save();
    g.turn(28, 0, 0);
    g.path("M0 0V-22", "", "#27417c", 3.4, 1);
    g.path("M0 0V-22", "", "#5f8ddb", 2, 1);
    g.path("M0 0L0 4", "", "#ffd84d", 2, 1);
    g.restore();
  }, { k: 0.1, d });
  grows(r, p, 160);
  const f = put(r, r.m.x - 2 * d, r.base + 36, [14, 16, 14, 16], drawForm, { rot: 80 });
  f.back = false;
  // It writes. The pen can hardly follow.
  for (let i = 0; i < 9; i++) {
    r.to({ gx: (i % 3) * 3 - 3, gy: 6, ex: d > 0 ? 8 + (i % 2) * 6 : 0, ey: 40, oL: 0.7, oR: 0.7, b: (i % 2 ? 3 : 1) * d });
    slide(r, p, "x", r.m.x + (6 + (i % 3) * 9) * d, 80);
    if (i % 3 === 2) S.fold();
    yield r.w8(100);
  }
  p.leave(r);
  f.leave(r);
  r.to({ ex: 0, ey: 0, b: 0, gx: 0 });
  st.x = r.m.x;
  yield arc(r, st, r.m.x, r.base + 74, 6, 200);
  yield* files2(r, k, st, 300);
  yield* files2(r, k, st, 250);
  yield* ends(r, "desk", d, k, st);
  k.leave(r);
  ch.leave(r);
  if (!st.gone) st.leave(r);
  r.squeeze = false;
  r.to({ gy: 4 });
  yield r.tw("y", 0, 200, inn);
  r.kick({ sy: -3 });
  S.pat();
  rest(r);
};

// ---- as long as it gets larger ----

// Soap, and a great deal of hope. size2: its radius. inside2: what one sees in there. shines3: how much it wobbles.
function drawBubble2(g, a) {
  const R = a.size2,
    w = Math.sin(a.age * 3) * 0.03 * (a.wob2 || 1);
  if (R < 1) return;
  g.save();
  g.size(1 + w, 1 - w);
  g.path(roundPath(R), "#cfe6ff", "", 0, 0.16);
  if (a.inside2) {
    g.save();
    a.inside2(g, a);
    g.restore();
  }
  g.path(roundPath(R), "", "#a9b8f0", 2.6, 0.9);
  for (const [k, c] of [[0.93, "#ffb6dd"], [0.87, "#ffe9a0"], [0.81, "#a6f0d0"]]) {
    let d = "";
    for (let i = 0; i <= 8; i++) {
      const q = -2.5 + i * 0.16 + a.age * 0.2;
      d += `${i ? "L" : "M"}${f1(Math.cos(q) * R * k)} ${f1(Math.sin(q) * R * k)}`;
    }
    g.path(d, "", c, Math.max(1.2, R * 0.05), 0.75);
  }
  g.path(`M${f1(-R * 0.6)} ${f1(-R * 0.44)}Q${f1(-R * 0.44)} ${f1(-R * 0.66)} ${f1(-R * 0.18)} ${f1(-R * 0.74)}`, "", WH, Math.max(1.6, R * 0.09), 0.95);
  g.oval(R * 0.44, R * 0.5, R * 0.09, R * 0.07, WH, "", 0, 0.8);
  g.restore();
}
const COINFACE = (g, k = 1) => {
  g.size(k, k);
  knob(g, 0, 0, 13, 13, "#ffd35c", 2.4, 0.95);
  // Whose head is on it is no question.
  g.path("M-5.4 6.4L-4.6 -6.4H0.8L6 -1.4L5.4 6.4Z", "#fff0b8", "#a9782a", 1.5, 1);
  g.path("M0.8 -6.4L0.9 -1.6L6 -1.4", "", "#a9782a", 1.2, 1);
  g.path("M-2 1.8V2.6M2.2 1.8V2.6", "", "#a9782a", 2, 1);
};
const pipe = (g) => {
  g.path("M-12 -2H4", "", "#6b4526", 5, 1);
  solid(g, "M2 -12H16V0Q15 5 9 5Q2 5 2 0Z", "#8f5f3c", 1.8, 0.95);
};
function* pops3(r, b, n = 14) {
  b.gone = true;
  S.pat();
  S.land(0.7);
  r.burst("drop", n, (i) => at(r, b, { x: 60 + b.x - r.m.x + Math.cos(i) * b.size2 * 0.8, y: 110 - b.y - r.oy() + Math.sin(i) * b.size2 * 0.8, vx: Math.cos(i) * rnd(60, 150), vy: Math.sin(i) * rnd(60, 150) - 40, g: 300, s: rnd(0.6, 1), life: 0.6 }));
  r.fx("flash", at(r, b, { s: 0.8, grow: 5, life: 0.2 }));
}
ENDS.bubble = {
  // It would have held for another moment.
  *pops2(r, d, b, p) {
    const all = [mouse, (q, x, y, o) => quietly(q, 0.8, x, o.d, o), cat].map((f, i) => f(r, edgeOf(r, d) + i * 46 * d, r.base, { d: -d, legs: 700, sits: 0.4 }));
    all.forEach((q, i) => slide(r, q, "x", r.m.x + (190 + i * 52) * d, clamp(Math.abs(q.x - r.m.x) * 2.6, 900, 1900), glide));
    r.to({ gx: 7 * d, oL: 1.1, oR: 1.1 });
    yield* until(r, () => Math.abs(all[2].x - r.m.x - 294 * d) < 8, 2000);
    // Everybody would like to be in it.
    for (const [i, q] of all.entries()) {
      const c = put(r, q.x - 10 * d, q.y + 40, [14, 14, 14, 14], (g) => COINFACE(g, 0.8));
      q.sqV = 2;
      yield arc(r, c, b.x, b.y, 40, 330);
      c.gone = true;
      b.held2 = i + 1;
      slide(r, b, "size2", b.size2 + 13, 260, spring2);
      b.wob2 = 1 + i;
      S.pat();
      r.to({ oL: 1.1 + i * 0.15, oR: 1.1 + i * 0.15, sy: 1 + i * 0.03 });
      yield r.w8(130);
    }
    glad(r, { gx: 6 * d, sy: 1.08 });
    all.forEach((q) => { q.joy = true; q.sees = [b.x, b.y]; });
    yield r.w8(700);
    // Somebody very small comes, and only wants to sit down. It has a sting, and nothing against anybody.
    const f = put(r, b.x + 110 * d, b.y + 90, [16, 16, 16, 16], (g, a) => {
      drawGnat(g, a, true);
    }, { d: -d });
    r.fn("fly3", 1500, (k) => {
      f.x = mix(b.x + 110 * d, b.x + 8, k) + Math.sin(k * 17) * 16 * (1 - k);
      f.y = mix(b.y + 90, b.y + b.size2 + 8, k) + Math.cos(k * 13) * 12 * (1 - k);
    }, lin);
    r.to({ gx: 6 * d, gy: -4, oL: 1.4, oR: 1.4, c: 0 });
    yield r.w8(1000);
    all.forEach((q) => { q.joy = false; });
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: -4, oL: 1.7, oR: 1.7 });
    yield r.w8(520);
    yield* pops3(r, b, 20);
    r.kick({ ear: 14, sy: 4 });
    r.hat.vy = -120;
    all.forEach(startles);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    // One coin falls out of it. It had been three.
    const c = put(r, b.x, b.y, [14, 14, 14, 14], (g) => COINFACE(g, 0.62), { g: 760, vy: 40, vr: 300, low: 9, bounce: 0.5, sides: 180 });
    f.leave(r);
    yield r.w8(1000);
    r.to({ gx: 6 * d, gy: 5, oL: 0.9, oR: 0.9 });
    yield r.w8(400);
    // They all look at it. Nobody says anything.
    all.forEach((q) => { q.sees = [r.m.x, r.fl + 40]; q.d = -d; });
    r.to({ gx: 7 * d, gy: 0 });
    yield r.w8(700);
    r.to({ gx: -5 * d, gy: -5, oL: 0.7, oR: 0.7, bl: 0.6 });
    r.fx("note", { x: 46, y: 20, vy: -22, sway: 5, s: 0.9, life: 1.1 });
    yield r.w8(700);
    all.forEach((q, i) => r.later(i * 160, () => { q.d = d; q.leave(r); }));
    yield r.w8(500);
    c.leave(r);
  },
  // From in there everything looks round and golden.
  *inside(r, d, b, p) {
    slide(r, b, "size2", 60, 900);
    r.to({ gx: 5 * d, gy: -3, oL: 1.4, oR: 1.4 });
    yield r.w8(700);
    // It comes nearer. It is large, and it is soft.
    yield arc(r, b, r.m.x + 30 * d, r.fl + 60, 10, 700, ease);
    b.wob2 = 3;
    slide(r, b, "low3", 1, 300);
    r.to({ oL: 1.7, oR: 1.7, b: -8 * d });
    yield arc(r, b, r.m.x, r.fl + 50, 0, 260);
    S.glide();
    p.leave(r);
    b.move = (a) => {
      a.x = r.m.x;
      a.y = r.fl + r.m.y - r.y + 46;
    };
    r.to({ b: 0, gy: 0, sy: 0.96 });
    yield r.w8(400);
    r.ground(null);
    const top = clamp(r.Hh - r.fl - 170, 40, 120);
    r.to({ gy: 6, oL: 1.3, oR: 1.3, lx: -4, rx: 4 });
    yield r.tw("y", top, 1500, ease);
    glad(r, { gy: 0 });
    // In there one can also turn somersaults.
    r.tw("spin", 360 * d, 1200, ease).then(() => { r.m.spin = 0; });
    const s = roomAt(r, d) > 150 ? d : -d;
    yield r.tw("x", clamp(r.m.x + 150 * s, r.lo, r.hi), 1500, ease);
    r.fx("note", { x: 84, y: 20, vx: 8, vy: -22, sway: 5, s: 1, life: 1.2 });
    yield r.w8(200);
    // A bird has never seen anything like it.
    const k = bird(r, edgeOf(r, s), r.fl + r.m.y + 80, ["#aab2c8", "#8d97b5", "#5f6888", "#e9993f", "#dfe4f0"], { d: -s, fly: true, k: 0.9 });
    k.move = null;
    yield arc(r, k, r.m.x + 104 * s, r.fl + r.m.y + 60, 0, clamp(Math.abs(k.x - r.m.x) * 2.4, 700, 1500), out);
    r.to({ gx: 6 * s, oL: 1.3, oR: 1.3 });
    // Not with the beak. Please. Not with the beak.
    yield r.w8(300);
    yield* shakesHead(r, 4);
    k.jaw = 0.5;
    yield arc(r, k, r.m.x + 74 * s, r.fl + r.m.y + 54, 0, 300, inn);
    yield* pops3(r, b, 18);
    b.move = null;
    r.to({ oL: 1.8, oR: 1.8, gx: 0, gy: 6, lx: 0, rx: 0 });
    k.d = s;
    arc(r, k, edgeOf(r, s), r.fl + 230, 0, 900, inn).then(() => { k.gone = true; });
    yield r.w8(330);
    // For a moment nothing happens.
    r.to({ gx: 0, gy: 0 });
    yield r.w8(200);
    r.tieUp = 0;
    yield r.tw("y", 0, clamp(top * 3.2, 200, 420), inn);
    S.land(1);
    r.kick({ sy: -6 });
    r.burst("dust", 4, (i) => ({ x: 24 + i * 24, y: 108, vx: (i - 1.5) * 50, vy: -20, s: 1, life: 0.5 }));
    r.to({ sy: 0.94, oL: 0.6, oR: 0.6, c: 0.4 });
    yield r.w8(600);
    // Again!
    glad(r, { sy: 1.06 });
    yield r.w8(600);
  },
  // Buy low, sell high, and be round the corner.
  *sells(r, d, b, p) {
    const k = cat(r, edgeOf(r, d), r.base, { d: -d, legs: 700, sits: 0.3 });
    slide(r, b, "size2", 44, 700);
    yield slide(r, k, "x", b.x + 84 * d, clamp(Math.abs(k.x - b.x) * 3, 900, 2000), glide);
    k.sees = [b.x, b.y];
    k.joy = true;
    r.to({ gx: 6 * d, oL: 0.7, oR: 1.1 });
    yield r.w8(400);
    // It is just the thing for you. It is the last one.
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: -4, b: 5 * d, sy: 1.05 });
    r.burst("twinkle", 4, () => at(r, b, { x: 60 + b.x - r.m.x + rnd(-30, 30), y: 110 - b.y - r.oy() + rnd(-30, 30), vy: -6, s: 1, life: 0.8 }));
    yield r.w8(600);
    const f = put(r, k.x - 18 * d, r.base + 30, [22, 6, 22, 24], GIFTS[0], { k: 0.1, d: -d });
    grows(r, f, 180);
    yield r.w8(260);
    yield arc(r, f, r.m.x + 34 * d, r.fl + 34, 24, 420);
    f.move = (a) => {
      a.x = r.m.x + 30 * d;
      a.y = r.fl + 32;
    };
    S.pat();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    yield* nods(r, 1);
    // Sold. It is yours. Good day.
    b.move = null;
    yield arc(r, b, k.x - 34 * d, r.base + 76, 10, 520, ease);
    k.sees = [b.x, b.y];
    r.to({ gx: -5 * d, gy: -4, oL: 0.6, oR: 0.6, b: 0 });
    r.fx("note", { x: 46, y: 20, vy: -22, sway: 5, s: 0.9, life: 1.1 });
    slide(r, k, "paw", 0.7, 500);
    go(r, r.m.x);
    yield go(r, clamp(r.m.x - 70 * d, r.lo, r.hi), { v: 70, rate: 9, lean: 2, oL: 0.6, oR: 0.6, gy: -4 });
    // One claw. A cat has eighteen of them.
    yield* pops3(r, b, 16);
    startles(k);
    k.joy = false;
    slide(r, k, "paw", 0, 100);
    r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: 0 });
    yield r.w8(500);
    k.sees = [r.m.x, r.fl + 40];
    k.d = Math.sign(r.m.x - k.x) || -d;
    yield r.w8(600);
    r.to({ gx: 6 * d, bl: 0.6 });
    yield r.w8(500);
    // It has a conscience, too. It is only a little late, as always.
    r.to({ oL: 0.6, oR: 0.6, gx: 0, gy: 4 });
    yield r.w8(500);
    yield go(r, clamp(k.x - 88 * d, r.lo, r.hi), { v: 110, rate: 12, lean: 4 });
    f.move = null;
    r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 30, b: 7 * d });
    yield arc(r, f, k.x - 22 * d, r.base + 20, 20, 420);
    f.gone = true;
    S.crush();
    k.joy = true;
    k.sqV = -1.6;
    r.fx("heart", off(r, k, 0, 90, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * d });
    yield r.w8(800);
  },
};
CLIPS.bubble = function* (r) {
  const d = yield* stage(r, 330),
    p = put(r, r.m.x + 40 * d, r.fl + 34, [16, 8, 20, 16], pipe, { k: 0.1, d });
  grows(r, p, 220);
  p.move = (a) => {
    a.x = r.m.x + (42 + r.v.b * 0.3) * d;
    a.y = r.fl + 30 + r.v.b * 0.2;
  };
  r.to({ gx: 4 * d, gy: 3, oL: 0.8, oR: 0.8 });
  yield r.w8(400);
  const b = put(r, r.m.x + 52 * d, r.fl + 36, [70, 70, 70, 70], drawBubble2, { size2: 0, wob2: 1, held2: 1, low3: 0, inside2: (g, a) => {
    // It is not much. But it looks like a lot.
    for (let i = 0; i < a.held2; i++) {
      g.save();
      g.move((i - (a.held2 - 1) / 2) * 18, Math.sin(a.age * 2 + i) * 3 + a.size2 * 0.74 * (a.low3 || 0));
      COINFACE(g, Math.min(1, a.size2 / 34) * 0.9);
      g.restore();
    }
  } });
  b.move = (a) => {
    if (a.free) return;
    a.x = r.m.x + (52 + a.size2 * 0.5) * d;
    a.y = r.fl + 38 + a.size2;
  };
  for (let i = 0; i < 4; i++) {
    r.to({ sy: 1.08, b: -4 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(220);
    r.to({ sy: 0.94, b: 6 * d, oL: 0, oR: 0, c: 0.6 }, 1.4);
    slide(r, b, "size2", 9 + i * 8, 320, spring2);
    yield r.w8(300);
  }
  // It floats. It is worth a fortune.
  b.free = true;
  r.to({ b: 0, sy: 1, oL: 1.3, oR: 1.3, gx: 6 * d, gy: -2 });
  yield arc(r, b, r.m.x + 112 * d, r.fl + 92, 6, 600, ease);
  b.move = (a) => {
    a.y += Math.cos(a.age * 2) * 0.12;
  };
  yield r.w8(300);
  yield* ends(r, "bubble", d, b, p);
  if (!b.gone) b.leave(r);
  p.move = null;
  if (!p.gone && !p.leaving) p.leave(r);
  rest(r);
};

// ---- two animals ----

// Small, stocky, and easily excited. ties: it has one of its own. swirl: how dizzy.
function drawBull(g, a) {
  const C = "#94604a",
    K = "#4d2f24",
    far = "#744a39",
    b = bounces(a, 4),
    low = a.charge2,
    legs = [[-21, 1], [13, 3], [-17, 0], [19, 2]].map(([x, i]) => {
      const [u, v] = footAt(a.phase + i * 0.25, 18 * a.walk * (1 + a.fast * 0.5), 7 * a.walk);
      return [[x, -26 + b], [x + u * 0.4 + (i < 2 ? -2.4 : 1.4), -14 - v * 0.3], [x + u, -5 - v], i];
    }),
    leg = ([h, k, f]) => strand([h, k, f], [17, 11, 8]),
    hoof = ([, , f]) => {
      solid(g, `M${f1(f[0] - 5)} ${f1(f[1] - 1.4)}H${f1(f[0] + 4.6)}L${f1(f[0] + 7)} ${f1(f[1] + 5)}H${f1(f[0] - 5.8)}Z`, "#3a2c30", 1, 0.8);
      g.path(`M${f1(f[0] + 1.4)} ${f1(f[1] + 0.4)}V${f1(f[1] + 4)}`, "", "#1f171b", 1.2, 0.9);
    };
  for (const l of legs.filter((q) => q[3] % 2)) {
    solid(g, leg(l), far, 1.4, 0.95);
    hoof(l);
  }
  const q = Math.sin(a.age * 5) * (a.joy ? 10 : 4);
  tube(g, `M-31 ${f1(-40 + b)}Q-43 ${f1(-38 + b)} ${f1(-40 + q)} ${f1(-22 + b)}`, 3.4, C, 0.9);
  solid(g, `M${f1(-42 + q)} ${f1(-23 + b)}Q${f1(-45 + q)} ${f1(-15 + b)} ${f1(-40 + q)} ${f1(-10 + b)}Q${f1(-35 + q)} ${f1(-16 + b)} ${f1(-38 + q)} ${f1(-23 + b)}Z`, K, 0.8, 0.8);
  // Most of it is in front.
  g.piece(`M-34 ${f1(-29 + b)}C-37 ${f1(-46 + b)} -22 ${f1(-48 + b)} -8 ${f1(-49 + b)}C2 ${f1(-64 + b)} 28 ${f1(-64 + b)} 35 ${f1(-46 + b)}C40 ${f1(-30 + b)} 32 ${f1(-15 + b)} 14 ${f1(-14 + b)}C2 ${f1(-13 + b)} -8 ${f1(-17 + b)} -20 ${f1(-16 + b)}C-30 ${f1(-16 + b)} -33 ${f1(-20 + b)} -34 ${f1(-29 + b)}Z`);
  for (const l of legs.filter((e) => e[3] % 2 === 0)) g.piece(leg(l));
  g.body(C, 5, 0.95, "", 1);
  for (const l of legs.filter((e) => e[3] % 2 === 0)) hoof(l);
  etch(g, `M-25 ${f1(-34 + b)}Q-17 ${f1(-27 + b)} -21 ${f1(-17 + b)}M8 ${f1(-42 + b)}Q4 ${f1(-28 + b)} 11 ${f1(-19 + b)}`, K, 1.8, 0.45);
  if (a.ties) {
    g.save();
    g.move(27, -22 + b);
    solid(g, "M-3.4 0H3.4L5.8 13L0 18.6L-5.8 13Z", "#d8394f", 1.4, 0.95);
    g.path("M-4 -4H4L3 1H-3Z", "#b52b43", "#8f1f35", 1.2, 1);
    g.restore();
  }
  g.save();
  g.move(34 + a.hx * 0.6, -42 + b + low * 14 - a.hy * 0.4);
  g.turn(low * 34, 0, 0);
  for (const s of [-1, 1]) {
    solid(g, `M${s * 8} -9Q${s * 24} -9 ${s * 23} -27Q${s * 15} -18 ${s * 5} -17Z`, "#f3e9d6", 1.8, 0.9);
    g.path(`M${s * 22.4} -23Q${s * 21} -20 ${s * 19.4} -18.4`, "", "#8f8272", 2.4, 0.8);
    solid(g, `M${s * 11} -6Q${s * 24} -9 ${s * 23} 0Q${s * 17} 4 ${s * 11} 1Z`, C, 1, 0.9);
    g.path(`M${s * 14} -3.4Q${s * 18} -5 ${s * 20} -2`, "", "#d59c8c", 2, 0.8);
  }
  solid(g, "M-14 -8C-15 -18 15 -18 14 -8C15 0 12 9 11 13C8 19 -8 19 -11 13C-12 9 -15 0 -14 -8Z", C, 3.2, 0.95);
  // Curls, and a ring that it is proud of.
  solid(g, "M-9 -14Q-10 -20 -5 -19Q-2 -23 1.4 -19.4Q7 -21 8 -14.6Q5 -9 2.4 -10.6Q0 -6.4 -2.6 -10Q-6.4 -8 -9 -14Z", K, 1.4, 0.9);
  solid(g, "M-11 9C-11 4 11 4 11 9C13 17 7 19.4 0 19.4C-7 19.4 -13 17 -11 9Z", "#eebfa3", 1.8, 0.95);
  for (const s of [-1, 1]) g.oval(s * 4.4, 10.8, 1.9, 1.5, K, "", 0, 1);
  g.path("M-2.6 14.6C-4.4 21 4.4 21 2.6 14.6", "", "#8f6a22", 3.2, 1);
  g.path("M-2.6 14.6C-4.4 21 4.4 21 2.6 14.6", "", "#ffcf5a", 1.8, 1);
  if (a.swirl > 0.1) for (const s of [-1, 1]) g.path(spiral(s * 5.4, -3, 4.4, 1, a.age * 7 * s), "", INK, 1.6, 1);
  else {
    peep(g, [[-5.6, -3], [5.6, -3]], 2.4, 3.2, { lid: a.lid, joy: a.joy });
    if (low > 0.3) g.path("M-10.4 -10L-3 -6.8M10.4 -10L3 -6.8", "", INK, 2, 1);
  }
  g.restore();
}
const bull = (r, x, more) => beast(r, x, r.base, [60, 6, 66, 84], drawBull, Object.assign({ charge2: 0, ties: false, swirl: 0, stride: 30, sits: 99, legs: 800, flees: 260 }, more));
// The other one. It would like to sleep, and so should everything else.
function drawBear(g, a) {
  const C = "#7f8aa8",
    far = "#6c7793",
    K = "#4d5674",
    b = bounces(a, 3),
    // Its paw: hand4 is where, to the front and upwards.
    r2 = a.pulls4 || 0,
    [hx, hy] = a.hand4 || [36, 30],
    up = clamp((hy - 40) / 24, 0, 1) * r2,
    arm = (x, y, hand) => `M${f1(x)} ${f1(y + b)}Q${f1(mix(mix(x, hand[0], 0.5) - 3, hand[0] + 2, up))} ${f1(mix(mix(y, hand[1], 0.5) + 4, y + 6, up) + b)} ${f1(hand[0])} ${f1(hand[1] + b)}`,
    foot = (s) => {
      const p = a.phase * 6.283 + (s > 0 ? 0 : 3.14),
        up = Math.max(0, Math.sin(p)) * 5 * a.walk,
        x = s * 11.6 + Math.cos(p) * 4 * a.walk;
      return `M${f1(s * 11 - 9)} ${f1(-16 + b)}L${f1(x - 9)} ${f1(-4 - up)}Q${f1(x - 9)} ${f1(-0.4 - up)} ${f1(x - 5)} ${f1(-0.4 - up)}H${f1(x + 9)}Q${f1(x + 14)} ${f1(-1 - up)} ${f1(x + 12)} ${f1(-6 - up)}Q${f1(x + 9)} ${f1(-9 - up)} ${f1(s * 11 + 9)} ${f1(-16 + b)}Z`;
    };
  tube(g, arm(17, -41, [mix(24, hx + 6, r2), mix(-24, -5 - hy, r2)]), 11, far, 0.95, 1.2);
  g.piece(`M-24 ${f1(-16 + b)}C-29 ${f1(-36 + b)} -19 ${f1(-54 + b)} 1 ${f1(-54 + b)}C21 ${f1(-54 + b)} 30 ${f1(-36 + b)} 25 ${f1(-16 + b)}C21 ${f1(-6 + b)} -19 ${f1(-6 + b)} -24 ${f1(-16 + b)}Z`);
  for (const s of [-1, 1]) g.piece(foot(s));
  g.body(C, 5, 0.95, "", 1);
  g.oval(5, -25 + b, 13, 14.6, "#a9b3cc", "", 0, 0.8);
  // Whatever it does with that arm, it would rather put its head on it.
  tube(g, arm(mix(-13, 4, r2), -41, [mix(-15, hx, r2), mix(-22, -hy, r2)]), 12, C, 0.95, 2);
  g.save();
  g.move(6 + a.hx * 0.6, -62 + b - a.hy * 0.4);
  for (const s of [-1, 1]) {
    knob(g, s * 14, -12, 6.4, 6.4, C, 1.4, 0.9);
    g.oval(s * 14, -11.6, 3, 3, "#a9b3cc", "", 0, 0.8);
  }
  solid(g, "M-19 0C-20 -15 -10 -19 0 -19C10 -19 20 -15 19 0C18 11 8 14 0 14C-8 14 -18 11 -19 0Z", C, 3.4, 0.95);
  g.oval(3, 5, 9, 7, "#c9d2e6", "", 0, 1);
  g.oval(3, 1.6, 3.4, 2.4, INK, "", 0, 1);
  g.path("M3 4V7Q0 10 -3 8M3 7Q6 10 9 8", "", K, 1.4, 1);
  if (a.swirl > 0.1) for (const s of [-1, 1]) g.path(spiral(1 + s * 7, -5, 4.2, 1, a.age * 7 * s), "", INK, 1.6, 1);
  else {
    peep(g, [[-6, -4.6], [8, -4.6]], 2.1, 2.8, { lid: a.lid * 0.7, joy: a.joy });
    if (!a.joy) g.path("M-9.4 -7.4H-2.8M4.8 -7.4H11.4", "", K, 1.8, 0.9);
  }
  // It has come just as it was.
  solid(g, `M-13.6 -13.4C-12 -25 -2 -29 6 -26C${f1(0 + Math.sin(a.age * 2))} -26 ${f1(-14 + Math.sin(a.age * 2))} -26 ${f1(-23 + Math.sin(a.age * 2))} -17C-20 -27 -10 -34 2 -32C10 -30 14 -22 14.6 -13.4Q0 -19 -13.6 -13.4Z`, "#5f7fd0", 2.4, 0.95);
  knob(g, -23.4 + Math.sin(a.age * 2), -15.6, 3.8, 3.8, "#eef1ff", 1.2, 0.9);
  tube(g, "M-13.4 -13.6Q0 -19.4 14.4 -13.6", 4.4, "#eef1ff", 0.9);
  g.restore();
}
const bear = (r, x, more) => beast(r, x, r.base, [36, 6, 54, 102], drawBear, Object.assign({ pulls4: 0, swirl: 0, stride: 24, tempo: 3.4, sits: 99, legs: 420, flees: 130 }, more));
// Up or down, that is all that anybody ever wants to know. It lies on somebody, and has two ends. tail, tip: how high these are, next to the middle. heart5: from 0, as
// it comes, to 1, when somebody has bent it into something better.
function drawTrend(g, q) {
  const h = q.heart5,
    N = 30,
    K = 1.72,
    JAGS = [0, 4.6, -3.4, 5.4, -4.6, 3.6, -3, 0],
    way = clamp((q.tip - q.tail) / 42, -1, 1),
    col = tone(way > 0 ? tone("#ffd84d", UPS, way) : tone("#ffd84d", DOWNS, -way), "#ff7d9a", h),
    pts = [];
  for (let i = 0; i <= N; i++) {
    const p = i / N,
      u = p * 2 - 1,
      j = p * 7,
      n = Math.min(6, Math.floor(j)),
      w = (p * 2 - 1) * Math.PI,
      x = u * q.half,
      y = (u < 0 ? q.tail : q.tip) * Math.abs(u) ** 1.2 + mix(JAGS[n], JAGS[n + 1], j - n),
      hx = 16 * Math.sin(w) ** 3 * K,
      hy = (13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w) + 17) * K;
    pts.push([mix(x, hx, h), -mix(y, hy, h)]);
  }
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${f1(x)} ${f1(y)}`).join("");
  if (h > 0.7) g.path(`${line}Z`, "#ffc2cf", "", 0, (h - 0.7) / 0.3);
  g.limb(line, 8.4);
  if (h < 0.92) {
    const [x, y] = pts[N],
      [u, v] = pts[N - 3],
      l = Math.hypot(x - u, y - v) || 1,
      c = (x - u) / l,
      s = (y - v) / l,
      m = 1 - h * h,
      P = (a, b) => `${f1(x + (a * c - b * s) * m)} ${f1(y + (a * s + b * c) * m)}`;
    g.piece(`M${P(-8, -14)}L${P(15, 0)}L${P(-8, 14)}Z`);
  }
  g.body(col, 2, 0.95, "", 1);
}
// It has straightened itself, and whoever has just had an end of that sits down on the ground.
function* flat2(r, k, b, d) {
  slide(r, k, "x", k.x + 10 * d, 260);
  slide(r, b, "x", b.x - 10 * d, 260);
  k.sqV = -3;
  b.sqV = -3;
  yield r.w8(280);
}
ENDS.bulls = {
  // Red. That was a mistake this morning, in front of the wardrobe.
  *matador(r, d, k) {
    r.to({ gy: 6, gx: 0, oL: 1.3, oR: 1.3 });
    yield r.w8(400);
    r.to({ gx: 6 * d, gy: 0 });
    yield r.w8(250);
    r.fx("bang", { x: 60, y: 4, vy: -16, s: 1.1, life: 0.6 });
    // It takes the thing out of its pocket, and shakes it out. It gets larger and larger.
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 14, b: -5 * d, oL: 0.7, oR: 0.7, sy: 1.08 });
    const c = put(r, r.m.x - 40 * d, r.fl + 40, [30, 30, 30, 30], (g, a) => {
      const w = Math.sin(a.age * 6) * 3;
      g.path("M-20 -22H20", "", "#8f6440", 3, 1);
      solid(g, `M-18 -21H18Q${f1(26 + w)} 0 ${f1(22 - w)} 26Q${f1(8 + w)} ${f1(32)} 0 26Q${f1(-10 - w)} 33 ${f1(-20 + w)} 27Q${f1(-24 - w)} 2 -18 -21Z`, "#ff9db2", 3, 0.95);
      g.path(`M-8 -18Q${f1(-12 + w)} 4 -9 24M7 -18Q${f1(12 + w)} 4 9 24`, "", "#c9546e", 1.6, 0.8);
    }, { k: 0.1, d });
    grows(r, c, 260);
    let s = d;
    for (let i = 0; i < 3; i++) {
      // It scrapes.
      k.d = -s;
      k.sees = [c.x, 30];
      slide(r, k, "charge2", 1, 220);
      for (let n = 0; n < 2; n++) {
        k.sqV = 1.4;
        r.fx("dust", off(r, k, -20 * k.d, 3, { vx: 50 * s, vy: -20, s: 1, life: 0.5 }));
        r.fx("steam", off(r, k, 40 * k.d, 34, { vx: 20 * k.d, vy: -8, s: 0.6, life: 0.5 }));
        S.pat();
        yield r.w8(200);
      }
      const to = clamp(r.m.x - 170 * s, 50, r.U - 50);
      c.move = null;
      arc(r, c, r.m.x + 6 * s, r.fl + 46, 0, 200);
      const goes = slide(r, k, "x", to, clamp(Math.abs(to - k.x) * 2.2, 500, 900), inn);
      yield* until(r, () => (k.x - r.m.x) * s < 74, 900);
      // Ole.
      r.to({ b: 14 * s, lx: 5 * s, rx: 5 * s, oL: 0, oR: 0, c: -0.6, gx: -5 * s });
      r.tw("turn", s, 420, ease).then(() => { r.m.turn = 0; });
      arc(r, c, r.m.x - 34 * s, r.fl + 58, 34, 420);
      S.glide();
      yield goes;
      k.sqV = -2;
      r.burst("dust", 3, () => off(r, k, rnd(-20, 20), 3, { vx: -90 * s, vy: -20, s: 1, life: 0.5 }));
      slide(r, k, "charge2", 0, 200);
      k.swirl = i * 0.5;
      r.to({ b: 0, lx: 0, rx: 0, oL: 0.7, oR: 0.7, sy: 1.08, gx: -6 * s });
      r.fx("petal2", { x: rnd(20, 100), y: -10, vy: 50, sway: 12, vr: 90, col: "#e5405e", s: 1.2, life: 1.4 });
      yield r.w8(200);
      s = -s;
    }
    // Everything goes round.
    k.swirl = 1;
    for (let i = 0; i < 4; i++) {
      slide(r, k, "x", k.x + (i % 2 ? 12 : -12), 200);
      yield r.w8(210);
    }
    k.sqV = -5;
    S.land(0.6);
    yield r.w8(300);
    c.leave(r);
    r.to({ gx: clamp((k.x - r.m.x) / 14, -7, 7), oL: 1, oR: 1, sy: 1 });
    const w = Math.sign(k.x - r.m.x) || d;
    yield go(r, k.x - 74 * w, { v: 90, rate: 11, lean: 4 });
    r.to({ [w > 0 ? "ex" : "ax"]: 30 * w, [w > 0 ? "ey" : "ay"]: 18, b: 7 * w });
    for (let i = 0; i < 4; i++) {
      r.kick(w > 0 ? { ey: 70 } : { ay: 70 });
      S.pat();
      yield r.w8(180);
      if (i === 1) k.swirl = 0;
    }
    k.joy = true;
    k.d = -w;
    k.sees = [r.m.x, r.fl + 40];
    r.fx("heart", off(r, k, 0, 70, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    glad(r, { gx: 5 * w });
    yield r.w8(900);
  },
  // One pulls it up, and one pulls it down. In between there is a head, and that is Tab's.
  *tug(r, d, k) {
    k.d = -d;
    slide(r, k, "x", r.m.x + 97 * d, 800);
    const b = bear(r, edgeOf(r, -d), { d });
    slide(r, b, "x", r.m.x - 93 * d, clamp(Math.abs(b.x - r.m.x) * 4, 900, 1900), glide);
    r.to({ gx: -6 * d, oL: 1.4, oR: 1.4 });
    yield* until(r, () => Math.abs(b.x - r.m.x + 93 * d) < 8, 2000);
    // It comes down as such things do: all at once, and on somebody's head.
    r.to({ gx: 0, gy: -8, oL: 1.5, oR: 1.5 });
    const t = put(r, r.m.x, r.fl + 270, [84, 60, 84, 90], drawTrend, { d, half: 63, tip: 26, tail: -26, heart5: 0, lift: 0, grip: 0, paw: 46, k: 1, sudden: true });
    k.sees = b.sees = [r.m.x, r.fl + 200];
    yield slide(r, t, "y", loadHigh(r) + 2, 430, inn);
    S.land(0.8);
    r.kick({ sy: -9, ear: -10 });
    r.burst("spark", 5, (i) => ({ x: 24 + i * 18, y: 14, vx: (i - 2) * 40, vy: -50, g: 160, s: 0.8, life: 0.5 }));
    // Everybody has an end of it now. What they do with that, it has to do as well.
    t.move = (q, dt) => {
      q.x = r.m.x + r.v.b * 0.5;
      q.y = loadHigh(r) + 2 + q.lift;
      const horns = k.y + 63 - 14 * k.charge2 + 34 * Math.sin((Math.abs(k.rot) * Math.PI) / 180),
        sways = Math.sin(q.age * 9) * 5 * (1 - q.grip) * (1 - q.heart5);
      q.tip = nears(q.tip, mix(sways, horns - q.y, q.grip), 24, dt);
      q.tail = nears(q.tail, mix(-sways, r.base + q.paw - q.y, q.grip), 24, dt);
      b.hand4 = [clamp((q.x - q.half * d - b.x) * d + 3, 22, 46), clamp(q.y + q.tail - r.base, 38, 96)];
    };
    r.to({ sy: 0.8, gy: -6, brow: -0.4 });
    slide(r, b, "pulls4", 1, 260);
    slide(r, t, "grip", 1, 420);
    k.sees = b.sees = null;
    yield r.w8(620);
    for (let i = 0; i < 7; i++) {
      const up = i % 2 === 0;
      if (up) {
        // Up with its head, and up with all of it.
        slide(r, k, "charge2", -0.75, 140);
        slide(r, k, "rot", 15 * d, 150).then(() => slide(r, k, "rot", 0, 200));
        arc(r, k, k.x, r.base, 13, 340);
        slide(r, t, "paw", 44, 230);
        b.sqV = -2.6;
      } else {
        slide(r, k, "charge2", 0.8, 190);
        k.sqV = -2.6;
        slide(r, t, "paw", 93, 230);
        b.sqV = 2.8;
        arc(r, b, b.x, r.base, 7, 320);
      }
      const s = (up ? 1 : -1) * d;
      r.to({ gx: 7 * s, gy: up ? -6 : 3, b: 7 * s, t: 2 * s, sy: up ? 0.84 : 0.76, oL: up ? 1.4 : 0.8, oR: up ? 1.4 : 0.8 });
      r.kick({ ear: 7 });
      S.pat();
      yield r.w8(350);
    }
    // Enough!
    slide(r, t, "grip", 0, 160);
    slide(r, k, "charge2", 0, 200);
    slide(r, b, "pulls4", 0, 240);
    r.to({ gx: 0, gy: 0, b: 0, t: 0, brow: 0.9, oL: 0.7, oR: 0.7, sy: 1.1, ear: 1, ex: 21, ey: -8, ax: -26, ay: -19 }, 1.3);
    S.land(0.8);
    startles(k);
    startles(b);
    yield* flat2(r, k, b, d);
    yield r.w8(420);
    // Not up, and not down. If one takes both ends at once, and thinks about it for a moment...
    r.to({ brow: 0, oL: 1, oR: 1, gy: -5, sy: 1 });
    yield r.w8(260);
    slide(r, t, "heart5", 1, 950, ease);
    r.to({ ex: -31, ey: -8, ax: 26, ay: -19 }, 0.32);
    yield r.w8(980);
    S.pat();
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.4, ear: 1.1, ey: -15, ay: -26 });
    slide(r, t, "lift", 8, 260);
    k.sees = b.sees = [r.m.x, r.fl + 130];
    for (let i = 0; i < 2; i++) {
      yield slide(r, t, "k", 1.16, 110);
      yield slide(r, t, "k", 1, 190);
      yield r.w8(110);
    }
    k.joy = b.joy = true;
    // Then they do not have to be so far apart.
    slide(r, k, "x", r.m.x + 78 * d, 700, ambles);
    slide(r, b, "x", r.m.x - 68 * d, 700, ambles);
    yield r.w8(900);
    // In the end it goes up.
    t.move = null;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: -6 });
    yield slide(r, t, "y", t.y + 62, 800, inn);
    r.burst("heart", 7, (i) => at(r, t, { x: 60 + t.x - r.m.x + (i - 3) * 9, y: 110 - t.y - r.oy() - 26, vx: (i - 3) * 26, vy: -34 + Math.abs(i - 3) * 7, sway: 5, s: rnd(0.8, 1.2), life: 1.4 }));
    t.gone = true;
    glad(r, { bl: 0.4, sy: 1.05 });
    moved("fond", 0.2);
    yield r.w8(1100);
    k.sees = b.sees = null;
    b.leave(r);
  },
  // It has come about the job.
  *hired(r, d, k) {
    k.d = -d;
    yield slide(r, k, "x", r.m.x + 104 * d, 700);
    r.to({ sy: 0.86, b: -8 * d, oL: 1.4, oR: 1.4 });
    r.squeeze = true;
    yield r.w8(400);
    r.squeeze = false;
    // It only looks at it. With very large eyes.
    k.sees = [r.m.x, r.fl + 10];
    r.to({ oL: 0.7, oR: 1.1, sy: 1, b: 0, gx: 5 * d });
    yield r.w8(500);
    k.sqV = 1.4;
    r.fx("heart", off(r, k, 34 * k.d, 66, { vy: -22, sway: 5, s: 0.8, life: 1.1 }));
    r.to({ gy: 6, gx: 0 });
    yield r.w8(500);
    // That one? You like that one?
    r.to({ gx: 5 * d, gy: 0, oL: 1, oR: 1 });
    yield r.w8(300);
    r.to({ [d > 0 ? "ax" : "ex"]: -26 * d, [d > 0 ? "ay" : "ey"]: 40, b: -7 * d, gx: -4 * d });
    yield r.w8(330);
    const t = put(r, r.m.x + 28 * d, r.fl + 46, [10, 24, 10, 8], (g) => {
      solid(g, "M-3.4 0H3.4L5.4 14L0 20L-5.4 14Z", "#d8394f", 1.4, 0.95);
      g.path("M-4 -4H4L3 1H-3Z", "#b52b43", "#8f1f35", 1.2, 1);
    }, { k: 0.1 });
    grows(r, t, 200);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, b: 6 * d, gx: 5 * d, [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 30 });
    yield r.w8(250);
    yield slide(r, k, "x", r.m.x + 84 * d, 300);
    yield arc(r, t, k.x - 27 * d, r.base + 25, 12, 330);
    t.gone = t.sudden = true;
    k.ties = true;
    S.pat();
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    k.sqV = 2;
    k.joy = true;
    yield r.w8(500);
    // It suits it. It looks at least like a department head.
    glad(r, { gx: 5 * d });
    yield r.w8(400);
    const p = put(r, r.m.x + 34 * d, r.fl + 40, [14, 14, 14, 20], (g) => {
      solid(g, "M-13 0V-15H13V0Z", "#8f5f3c", 2, 0.95);
      g.path("M-5 -15V-19H5V-15M-13 -8H13", "", "#4d2f24", 2, 1);
      g.oval(0, -8, 2, 2, "#ffd35c", "", 0, 1);
    }, { k: 0.1 });
    grows(r, p, 180);
    yield r.w8(250);
    yield arc(r, p, k.x - 50 * d, r.base + 14, 10, 300);
    p.move = (a) => {
      a.x = k.x + 52 * k.f;
      a.y = r.base + 10 + bounces(k, 3);
      a.gone = k.gone;
    };
    // Off to work with it. All morning.
    k.d = d;
    yield r.w8(200);
    slide(r, k, "x", edgeOf(r, d) + 40 * d, clamp(Math.abs(k.x - edgeOf(r, d)) * 5, 1100, 2400), glide).then(() => { k.gone = true; });
    r.to({ ex: 8, ey: -14, ear: 1.2, gx: 6 * d });
    for (let i = 0; i < 5; i++) {
      r.to({ ex: i % 2 ? 16 : 4 });
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0 });
    // And it itself has the day off.
    r.to({ gx: 0, sy: 1.1, oL: 0, oR: 0, c: -1, b: -8 });
    yield r.w8(500);
    r.to({ sy: 0.94, b: 0, oL: 0.3, oR: 0.3, c: -0.4 });
    r.fx("note", { x: 80, y: 24, vx: 8, vy: -24, sway: 5, s: 1, life: 1.2 });
    yield r.w8(900);
  },
};
CLIPS.bulls = function* (r) {
  const d = yield* stage(r, 340);
  r.to({ gx: 0, gy: 5, oL: 0.8, oR: 0.8 });
  yield* FLOURISH.deals(r);
  // The floor shakes a little. Then a little more.
  for (let i = 0; i < 3; i++) {
    r.kick({ sy: 1.4 + i * 0.5, ear: 6 });
    r.hat.vy = -30 - i * 14;
    S.pat();
    r.to({ gx: 5 * d, oL: 1 + i * 0.15, oR: 1 + i * 0.15 });
    yield r.w8(230);
  }
  const k = bull(r, edgeOf(r, d), { d: -d, sees: [r.m.x, r.fl + 12] });
  yield slide(r, k, "x", r.m.x + 176 * d, clamp(Math.abs(k.x - r.m.x) * 2.4, 800, 1800), out);
  r.burst("dust", 4, () => off(r, k, rnd(-20, 30) * k.d, 3, { vx: 70 * k.d, vy: -20, s: 1, life: 0.5 }));
  k.sqV = -2;
  startled(r, { gx: 7 * d, sy: 1.04 });
  yield r.w8(500);
  yield* ends(r, "bulls", d, k);
  if (!k.gone && !k.leaving) k.leave(r);
  r.squeeze = false;
  rest(r);
};

// ---- it eats money ----

// Pink, round, with a slot. fat2: how full it is. slot: how far it is open.
function drawPiggy(g, a) {
  const C = "#ff9fc0",
    far = "#ef86a8",
    K = "#c9546e",
    n = 1 + a.fat2 * 0.34,
    b = bounces(a, 4),
    q = Math.sin(a.age * 6) * 1.4,
    hx = a.hx * 0.5,
    hy = -a.hy * 0.3;
  g.save();
  g.move(0, b);
  g.size(n, n);
  const legs = [[-14, 1], [13, 3], [-10, 0], [17, 2]].map(([x, i]) => {
      const [u, v] = footAt(a.phase + i * 0.25, 12 * a.walk, 5 * a.walk);
      return [x, x + u, -(v + b) / n, i];
    }),
    leg = ([x, u, y]) => `M${f1(x - 6)} -15L${f1(u - 4.6)} ${f1(y)}H${f1(u + 4.6)}L${f1(x + 6)} -15Z`,
    hoof = ([, u, y]) => g.path(`M${f1(u - 4)} ${f1(y - 1.6)}H${f1(u + 4)}`, "", K, 3, 0.75);
  for (const l of legs.filter((e) => e[3] % 2)) {
    solid(g, leg(l), far, 1, 0.95);
    hoof(l);
  }
  tube(g, `M-26 -27C${f1(-33 + q)} -24 ${f1(-38 + q)} -30 ${f1(-34 + q)} -33C${f1(-30 + q)} -35.6 ${f1(-28 + q)} -30 ${f1(-32 + q)} -28.6C${f1(-37 + q)} -27.4 ${f1(-40 + q)} -32 ${f1(-39 + q)} -35`, 2.8, far, 0.9);
  // Its ears are thin. The rest of it is not.
  solid(g, "M19 -39C20 -46 23 -51 29 -52C31 -47 30 -41.6 27 -37Z", far, 1, 0.95);
  g.piece("M-29 -26C-30 -41 -16 -46.6 -1 -46.6C9 -46.6 17 -44 22.4 -39.4C30.4 -37 33.6 -29.6 32 -22C30.4 -15 24 -12.4 19 -10.6C10 -7 -8 -6 -16 -8C-26 -10.4 -29 -17 -29 -26Z");
  for (const l of legs.filter((e) => e[3] % 2 === 0)) g.piece(leg(l));
  g.body(C, 5, 0.95, "", 1);
  for (const l of legs.filter((e) => e[3] % 2 === 0)) hoof(l);
  g.path("M-23.4 -31Q-21 -38 -14 -40.6", "", WH, 3, 0.8);
  // The way in. It is the only one.
  g.path("M-9 -41.6H5", "", "#ffd0df", 5.4 + (a.slot || 0) * 4, 1);
  g.path("M-9 -42H5", "", "#7a2a44", 3 + (a.slot || 0) * 4, 1);
  // Somebody has painted a flower on it.
  for (let i = 0; i < 5; i++) g.oval(-9 + Math.cos(i * 1.257 - 0.3) * 4.2, -22 + Math.sin(i * 1.257 - 0.3) * 4.2, 2.9, 2.9, "#ffd0df", "", 0, 1);
  g.oval(-9, -22, 2.5, 2.5, "#ffcf5a", "", 0, 1);
  solid(g, "M5.6 -40C5 -47 8.6 -53 15.4 -54.6C18.6 -50 18.6 -44 16.4 -39Q10.6 -36.4 5.6 -40Z", C, 1.6, 0.95);
  g.path("M9.6 -41.6Q9.6 -47 14 -50", "", K, 2, 0.5);
  g.save();
  g.move(hx, hy);
  g.oval(11.6, -23.4, 3.6, 2.4, "#ff6f9c", "", 0, 0.45);
  solid(g, "M28.4 -31.6C33 -33 37.6 -29.6 37.8 -25C38 -20.4 34.4 -17.4 29.8 -18.2C26.6 -20 25.8 -29 28.4 -31.6Z", "#ffb9d0", 1.8, 0.95);
  g.oval(31.2, -25.6, 1.3, 2, K, "", 0, 1);
  g.oval(34.8, -25.2, 1.2, 1.9, K, "", 0, 1);
  g.path("M17.4 -17.6Q21.4 -14.6 25.4 -16.4", "", K, 1.7, 0.9);
  if (a.wide3) for (const x of [15.4, 25]) g.oval(x, -31, 3.8, 4.8, WH, K, 1, 1), g.oval(x + 0.4, -30.6, 1.8, 2.5, INK, "", 0, 1);
  else peep(g, [[15.6, -30], [24.6, -30.6]], 2.1, 2.9, { lid: a.lid, joy: a.joy });
  g.restore();
  g.restore();
}
const piggy2 = (r, x, more) => beast(r, x, r.base, [44, 6, 48, 70], drawPiggy, Object.assign({ fat2: 0, slot: 0, wide3: false, stride: 20, tempo: 3.6, sits: 99, legs: 420, flees: 150 }, more));
const slotOf = (k) => [k.x, k.y + 46 * (1 + k.fat2 * 0.34)];
function* feeds(r, k, q, ms = 330) {
  k.slot = 1;
  const [x, y] = slotOf(k);
  yield arc(r, q, x, y, 34, ms);
  q.gone = true;
  k.slot = 0;
  k.sqV = -2;
  S.pat();
}
const coinOf = (r, x, y, more) => put(r, x, y, [14, 14, 14, 14], (g) => COINFACE(g, 0.7), Object.assign({ low: 9, bounce: 0.4, sides: 180 }, more));
ENDS.piggy = {
  // There is no hammer in this house.
  *tickles2(r, d, k) {
    r.to({ gx: 6 * d, gy: 3, oL: 0.8, oR: 1.1 });
    // It needs one of them back. For the parking meter.
    r.to({ [d > 0 ? "ex" : "ax"]: 30 * d, [d > 0 ? "ey" : "ay"]: 34, b: 9 * d });
    for (let i = 0; i < 3; i++) {
      k.rot = i % 2 ? 10 : -10;
      S.pat();
      yield r.w8(200);
    }
    k.rot = 0;
    k.shake = 0;
    r.to({ oL: 0.6, oR: 0.6, b: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
    yield r.w8(400);
    // It has a feather.
    const f = put(r, r.m.x + 30 * d, r.fl + 40, [12, 20, 12, 20], drawPlume, { k: 0.1, d });
    grows(r, f, 200);
    r.to({ [d > 0 ? "ex" : "ax"]: 32 * d, [d > 0 ? "ey" : "ay"]: 30, b: 8 * d, oL: 0.7, oR: 0.7, c: -0.6 });
    yield r.w8(300);
    for (let i = 0; i < 10; i++) {
      arc(r, f, k.x + (i % 2 ? 8 : -12) * d, r.base + 20, 0, 90);
      k.shake = 2.4;
      k.joy = true;
      k.sqV = i % 2 ? 2 : -2;
      if (i > 2) {
        k.slot = 1;
        const [x, y] = slotOf(k);
        coinOf(r, x, y, { g: 700, vx: rnd(-120, 120), vy: rnd(180, 300), vr: rnd(-400, 400) }).coin2 = true;
        k.fat2 = Math.max(0, k.fat2 - 0.12);
        S.pat();
      }
      if (i === 4) glad(r, { gx: 5 * d });
      yield r.w8(130);
    }
    k.slot = 0;
    f.leave(r);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(500);
    // One is enough. The others go back in. It has principles.
    const all = r.actors.filter((a) => a.coin2);
    r.to({ gx: 5 * d, gy: 5, oL: 1, oR: 1, c: 0 });
    for (const [i, c] of all.entries()) {
      if (i === 0) {
        c.g = c.vx = c.vy = c.vr = 0;
        yield arc(r, c, r.m.x + 20 * d, r.fl + 36, 20, 260);
        c.gone = true;
        S.pat();
        continue;
      }
      c.g = c.vx = c.vy = c.vr = 0;
      yield* feeds(r, k, c, 200);
      k.fat2 += 0.1;
    }
    glad(r, { gx: 5 * d });
    r.fx("heart", off(r, k, 0, 64, { vy: -24, sway: 5, s: 1, life: 1.3 }));
    yield r.w8(700);
  },
  // It is growing.
  *hungry(r, d, k) {
    const MEAL = [
      (g) => COINFACE(g, 1),
      (g) => { g.turn(40, 0, 0); g.path("M0 12V-14", "", "#27417c", 4.4, 1); g.path("M0 12V-14", "", "#5f8ddb", 2.8, 1); },
      (g) => drawReceiver(g, 0, 0, 0, "#d8394f"),
      (g) => { solid(g, "M-13 7V-8H13V7Z", "#8f5f3c", 2, 0.95); g.path("M-5 -8V-12H5V-8", "", "#4d2f24", 2, 1); },
    ];
    for (const [i, m] of MEAL.entries()) {
      k.wide3 = true;
      k.sees = [r.m.x, r.fl + 40];
      r.fx("ask", off(r, k, 0, 60 + i * 5, { vy: -12, s: 0.7, life: 0.6 }));
      r.to({ gx: 5 * d, gy: 2, oL: 1 + i * 0.12, oR: 1 + i * 0.12, b: 0 });
      yield r.w8(330);
      const q = put(r, r.m.x + 30 * d, r.fl + 44, [22, 14, 22, 16], m, { k: 0.1, d });
      grows(r, q, 160);
      r.to({ [d > 0 ? "ex" : "ax"]: 28 * d, [d > 0 ? "ey" : "ay"]: 24, b: 6 * d });
      yield r.w8(200);
      yield* feeds(r, k, q);
      k.wide3 = false;
      k.joy = true;
      slide(r, k, "fat2", (i + 1) * 0.42, 260, spring2);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
      yield r.w8(230);
      k.joy = false;
    }
    // Now it looks at the tie.
    k.wide3 = true;
    k.sees = [r.m.x, r.fl + 6];
    r.to({ gy: 6, gx: 0, oL: 1.5, oR: 1.5 });
    yield r.w8(400);
    r.to({ b: -11 * d, sy: 0.9, gx: 5 * d, gy: 0 });
    yield* shakesHead(r, 4);
    yield r.w8(300);
    // It is really full. It is terribly full.
    k.wide3 = false;
    for (let i = 0; i < 3; i++) {
      k.sqV = -2;
      k.shake = 2;
      S.pat();
      r.to({ oL: 1.4, oR: 1.4 });
      yield r.w8(230);
    }
    k.sqV = 4;
    k.slot = 1;
    S.crush();
    S.land(0.6);
    // Excuse me.
    r.burst("bubble", 5, () => off(r, k, rnd(-6, 6), 70, { vx: rnd(-20, 20), vy: -40, s: rnd(0.8, 1.4), life: 1 }));
    slide(r, k, "fat2", 0.1, 400, spring2);
    const [sx, sy] = slotOf(k);
    MEAL.forEach((m, i) => {
      const q = put(r, sx, sy, [22, 14, 22, 16], m, { g: 700, vx: (-150 + i * 70) * d, vy: 300 + i * 20, vr: rnd(-300, 300), low: 8, sides: 360, bounce: 0.3 });
      r.later(1500 + i * 60, () => q.leave(r));
    });
    r.kick({ ear: 11 });
    r.hat.vx = -120 * d;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, oL: 1.4, oR: 1.4 });
    yield r.w8(900);
    k.slot = 0;
    k.joy = true;
    k.sees = null;
    glad(r, { gx: 5 * d });
    yield r.w8(800);
  },
  // It can not. It simply can not.
  *mercy(r, d, k) {
    // Both pockets are empty. There is only one thing left.
    r.to({ gx: 0, gy: 5, ex: 16, ey: 14, ax: -16, ay: 14, sy: 0.94, oL: 0.7, oR: 0.7 });
    r.fx("bit", { x: 40, y: 100, vx: -14, vy: 10, g: 60, col: "#a9b0cf", s: 1, life: 0.8 });
    yield r.w8(600);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: 0, gx: 5 * d, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    r.to({ [d > 0 ? "ax" : "ex"]: -30 * d, [d > 0 ? "ay" : "ey"]: 30, b: -5 * d, gx: -4 * d });
    yield r.w8(250);
    const h = put(r, r.m.x - 36 * d, r.fl + 34, [16, 24, 16, 24], (g, a) => {
      g.turn(a.swing || 0, 0, 14);
      g.path("M0 20V-10", "", "#8f6440", 4, 1);
      solid(g, "M-12 -8V-20H10L14 -14L10 -8Z", "#8d95a6", 2, 0.95);
    }, { k: 0.1, d });
    grows(r, h, 200);
    k.sees = [h.x, h.y];
    r.to({ gx: 6 * d, brow: 0.3, oL: 0.8, oR: 0.8 });
    yield r.w8(400);
    yield arc(r, h, r.m.x + 34 * d, r.fl + 86, 20, 360);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: -10, b: -6 * d });
    k.wide3 = true;
    k.shake = 1;
    yield r.w8(500);
    // It looks at it. It looks back.
    for (let i = 0; i < 3; i++) {
      k.shake = 1.4;
      r.fx("drop", off(r, k, 30 * k.d, 34, { vy: 8, g: 180, s: 0.7, life: 0.7 }));
      r.to({ brow: 0.3 - i * 0.4, oL: 0.8 + i * 0.1, oR: 0.8 + i * 0.1, b: (-6 + i * 3) * d });
      yield r.w8(400);
    }
    // The hammer weighs a ton.
    h.move = null;
    r.to({ [d > 0 ? "ex" : "ax"]: 10 * d, [d > 0 ? "ey" : "ay"]: 40, sy: 0.94, brow: -0.7, gy: 4 });
    Object.assign(h, { g: 800, vx: -40 * d, vy: 20, vr: -200 * d, low: 8 });
    yield r.w8(500);
    yield go(r, clamp(k.x - 66 * d, r.lo, r.hi), { v: 80, rate: 10, lean: 4 });
    r.to({ [d > 0 ? "ex" : "ax"]: 38 * d, [d > 0 ? "ey" : "ay"]: 22, b: 11 * d, oL: 0, oR: 0, c: 0.4, brow: 0 });
    k.wide3 = false;
    k.joy = true;
    r.burst("heart", 3, (i) => off(r, k, -14 + i * 14, 60, { vy: -26, sway: 5, s: 0.9, life: 1.3 }));
    yield r.w8(900);
    // It thinks. Then it does something that it has never done before.
    k.sqV = 2;
    r.to({ b: 0, ex: 0, ey: 0, ax: 0, ay: 0, oL: 1, oR: 1, c: 0, gx: 6 * d, gy: 3 });
    k.shake = 2;
    yield r.w8(300);
    k.slot = 1;
    k.sqV = 4;
    const [sx, sy] = slotOf(k),
      c = coinOf(r, sx, sy, {});
    S.pat();
    yield arc(r, c, r.m.x + 24 * d, r.fl + 60, 46, 520);
    k.slot = 0;
    r.to({ [d > 0 ? "ex" : "ax"]: 20 * d, [d > 0 ? "ey" : "ay"]: 18, oL: 1.5, oR: 1.5 });
    glitters(r, c, 4, 4);
    yield r.w8(500);
    glad(r, { gx: 5 * d, bl: 0.7 });
    yield r.w8(400);
    // It will get it back. With interest.
    yield* feeds(r, k, c, 360);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
    k.joy = true;
    k.d = -d;
    yield r.w8(700);
    h.leave(r);
  },
};
CLIPS.piggy = function* (r) {
  const d = yield* stage(r, 280),
    k = piggy2(r, edgeOf(r, d), { d: -d });
  r.to({ gx: 7 * d, oL: 1, oR: 1 });
  yield slide(r, k, "x", r.m.x + 96 * d, clamp(Math.abs(k.x - r.m.x) * 4, 1100, 2300), glide);
  k.sqV = 2;
  glad(r, { gx: 5 * d });
  yield r.w8(400);
  // Good evening. One for you, one for later.
  for (let i = 0; i < 2; i++) {
    const c = coinOf(r, r.m.x + 28 * d, r.fl + 60, { k: 0.1 });
    grows(r, c, 140);
    r.to({ [d > 0 ? "ex" : "ax"]: 26 * d, [d > 0 ? "ey" : "ay"]: 8, b: 6 * d, gx: 5 * d, oL: 0.9, oR: 0.9, c: 0 });
    yield r.w8(170);
    yield* feeds(r, k, c);
    k.fat2 += 0.1;
    k.joy = true;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    yield r.w8(230);
    k.joy = false;
  }
  yield* ends(r, "piggy", d, k);
  k.rot = 0;
  if (!k.gone && !k.leaving) k.leave(r);
  rest(r);
};
