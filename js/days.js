// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What time does to Tab: the hour and the season.

const day = { hour: 12, month: 6, day: 15, known: false, dress: true, morning: false, yawned: -1e9, rung: false };
const night = () => day.known && (day.hour >= 22 || day.hour < 6);
const early = () => day.known && day.hour >= 6 && day.hour < 10;
const between = (m1, d1, m2, d2) => {
  const n = day.month * 100 + day.day,
    a = m1 * 100 + d1,
    b = m2 * 100 + d2;
  return day.known && day.dress && (a <= b ? n >= a && n <= b : n >= a || n <= b);
};
// Seasons as they are in the north.
const SEASON = {
  newYear: () => between(12, 31, 1, 1),
  christmas: () => between(12, 6, 1, 6),
  winter: () => between(12, 1, 2, 29),
  spring: () => between(3, 20, 6, 10),
  summer: () => between(6, 20, 9, 5),
  autumn: () => between(9, 22, 11, 30),
  spooky: () => between(10, 24, 11, 1),
};
// The night of all nights for rockets.
const bigNight = () => SEASON.newYear() && (day.day === 31 ? day.hour >= 20 : day.hour < 3);
// The last hour of the year: it stays up for that.
const waitsUp = () => SEASON.newYear() && day.day === 31 && day.hour === 23;
// It has struck twelve, and there has been no rocket yet.
const struckTwelve = () => SEASON.newYear() && day.day === 1 && day.hour === 0 && !day.rung;
// What it wears on its head now.
function hatNow(r) {
  if (night() && r.capOn) return "night";
  if (SEASON.newYear()) return "party";
  if (SEASON.christmas()) return "santa";
  if (SEASON.spooky()) return "witch";
  if (SEASON.spring()) return "flower";
  return "";
}

// ---- the hat ----

// It sits loosely: it stays behind when Tab moves, and lifts off when Tab falls.
function wobble(r, dt) {
  const h = r.hat,
    // It waits until there is a head the right way up.
    tumbles = h.back && (r.flight || Math.abs(turned(r.m.spin)) > 8),
    kind = Clock.now < h.back || tumbles ? "" : r.hand || r.form ? h.kind || "" : plainHat(r),
    want = kind ? 1 : 0;
  // It comes back at that time, whether anything else moves then or not.
  if (h.back > Clock.now && h.due !== h.back) {
    h.due = h.back;
    Clock.after(h.back - Clock.now + 20, () => r.run());
  }
  if (kind && !h.kind) {
    h.kind = kind;
    if (h.back) {
      // There it is again. From above.
      h.back = 0;
      h.up = 260;
      h.fall = 0;
      h.at = 1;
    }
  }
  if (h.was && (h.was.at -= dt * 5) <= 0) h.was = null;
  if (kind && kind !== h.kind && h.at < 0.1) h.kind = kind;
  if (h.up > 0) {
    h.fall += 900 * dt;
    h.up -= h.fall * dt;
    if (h.up <= 0) {
      h.up = 0;
      h.y = 4;
      h.vx = rnd(-160, 160);
      r.kick({ sy: -3.4, ear: -6 });
      r.to({ gy: -5 });
      r.later(420, () => r.to({ gy: 0 }));
    }
  }
  const goal = kind === h.kind ? want : 0,
    oy = r.oy();
  // A cape swings like a hat does.
  if (!h.kind && !suit().back && !suit().cloth && !suit().skirt) return !!h.was;
  if (h.px === undefined) {
    h.px = r.m.x;
    h.py = oy;
  }
  // How far the tip and the whole hat lag behind.
  h.px += (r.m.x - h.px) * (1 - Math.exp(-dt / 0.09));
  h.py += (oy - h.py) * (1 - Math.exp(-dt / 0.045));
  // Whoever goes head over heels has left and right, up and down somewhere else.
  const s = (r.m.spin * Math.PI) / 180,
    gx = h.px - r.m.x,
    gy = h.py - oy,
    tx = clamp((gx * Math.cos(s) + gy * Math.sin(s)) * 0.9 - r.v.b * 0.9 - r.v.t * 0.6, -26, 26),
    ty = clamp(gy * Math.cos(s) - gx * Math.sin(s), -20, 3);
  // Whoever is thrown about does not keep it straight. It stays like that until somebody puts it right.
  if (kind && Math.abs(h.vx || 0) > 420) h.skew = clamp((h.skew || 0) + h.vx * dt * 0.02, -14, 14);
  if (h.back) h.skew = 0;
  h.tilt = nears(h.tilt || 0, h.skew || 0, 9, dt);
  h.vx = (h.vx || 0) + ((tx - h.x) * 190 - (h.vx || 0) * 11) * dt;
  h.x += h.vx * dt;
  h.y += (ty - h.y) * Math.min(1, dt * 22);
  h.at += (goal - h.at) * (1 - Math.exp(-dt / 0.12));
  if (!goal && h.at < 0.03) {
    h.kind = "";
    h.at = 0;
  }
  const swings = streams(h, dt);
  return swings || h.up > 0 || Math.abs(h.vx) > 1.2 || Math.abs(tx - h.x) > 0.4 || Math.abs(ty - h.y) > 0.3 || Math.abs(goal - h.at) > 0.02 || Math.abs((h.skew || 0) - (h.tilt || 0)) > 0.2;
}
// front: 0 from behind. What is on its forehead cannot be seen from there.
const HATS = {
  santa(g, x) {
    // The cone falls over to the side where the tip is, and the bobble swings for a moment longer.
    const [a, b, c] = tailOf(x),
      mid = 15 + a,
      tx = 15 + b,
      ty = -33 + Math.abs(b) * 0.25,
      o = clamp((c - b) * 0.3, -3.4, 3.4);
    g.path(`M-17 -5Q-13 -30 ${f1(mid * 0.45)} -36Q${f1(mid * 0.9)} -38 ${f1(tx + 5)} ${f1(ty + 8)}Q${f1(tx * 0.7)} -24 ${f1(12 + a * 0.2)} -18L17 -5Z`, "#e5405e", "#c22b48", 1.6, 1);
    g.path(`M-9 -10Q-7 -24 ${f1(mid * 0.35)} -31`, "", "#ff7d90", 2.4, 0.9);
    g.oval(tx + 6 + o, ty + 10 - Math.abs(o) * 0.4, 6, 6, WH, "#c6d0ff", 1.4, 1);
    g.path("M-20 -4Q-21 -11 -13 -10Q-8 -13 -3 -10Q3 -13 8 -10Q15 -12 20 -8Q23 -1 17 1Q10 4 4 2Q-3 4 -9 2Q-18 4 -20 -4Z", WH, "#c6d0ff", 1.4, 1);
  },
  party(g, x) {
    const [a, b, c, d] = tailOf(x),
      tip = f1(2 + a * 0.5);
    g.path(`M-15 0L${tip} -40L16 -1Q0 5 -15 0Z`, "#6f83e8", "#4f63cc", 1.4, 1);
    g.path(`M-12 -8L12 -12M-8 -18L${f1(9 + a * 0.1)} -22`, "", "#ffd84d", 3.4, 1);
    // Three streamers, and no two of them do the same.
    g.path(`M${tip} -40L${f1(-5 + b)} ${f1(-48 + Math.abs(b) * 0.2)}M${tip} -40L${f1(3 + d)} ${f1(-51 + Math.abs(d) * 0.2)}M${tip} -40L${f1(10 + c)} ${f1(-47 + Math.abs(c) * 0.2)}`, "", "#ff6b7f", 2.6, 1);
  },
  witch(g, x) {
    const [a, , d] = tailOf(x),
      c = d > 0 ? d * 0.4 : d; // it is stiff to the side it leans to anyway
    g.path(`M-13 -4L${f1(-2 + a * 0.4)} -30L${f1(12 + c)} ${f1(-41 + Math.abs(c) * 0.15)}L14 -5Z`, "#3b3160", "#2a2248", 1.4, 1);
    g.path("M-29 -2Q0 -11 30 -3Q16 5 0 4Q-18 5 -29 -2Z", "#3b3160", "#2a2248", 1.4, 1);
    g.path("M-12.5 -8Q0 -12 13.5 -9V-4Q0 -7 -13 -3Z", "#ffa23d", "", 0, 1);
  },
  night(g, x) {
    // A long cap that hangs down on one side, as far as it swings.
    const [a, b, c] = tailOf(x).map((v) => clamp(v, -20, 5)),
      tx = -25 + b,
      ty = -7 - Math.abs(b) * 0.5,
      cap = `M17 -5C18 -20 10 -32 -3 -31C${f1(-15 + a * 0.4)} -30 ${f1(tx - 3)} ${f1(ty - 14)} ${f1(tx - 3)} ${f1(ty)}L${f1(tx + 5)} ${f1(ty - 1)}C${f1(tx + 7)} ${f1(ty - 8)} -18 -15 -17 -5Z`;
    g.path(cap, "#7fa3ff", "#5f7fe0", 1.6, 1);
    // Stripes that go round it.
    g.path(`M11 -19Q3 -24 -8 -21M14 -12Q0 -18 -14 -13M${f1(tx + 8)} ${f1(ty - 12)}Q${f1(tx + 2)} ${f1(ty - 14)} ${f1(tx - 1)} ${f1(ty - 10)}`, "", "#b9ccff", 2.6, 1);
    g.oval(tx + 1 + clamp((c - b) * 0.3, -3, 3), ty + 3, 5.4, 5.4, WH, "#c6d0ff", 1.3, 1);
    g.path("M-18 -2Q0 -8 18 -3", "", "#c6d0ff", 8.6, 1);
    g.path("M-18 -2Q0 -8 18 -3", "", WH, 6.4, 1);
  },
  flower(g, x) {
    g.turn(x * 0.8, 0, 0);
    for (let i = 0; i < 5; i++) {
      const q = (i / 5) * 6.283;
      g.oval(Math.cos(q) * 6.4, -7 + Math.sin(q) * 6.4, 4.8, 4.8, "#ffb3d1", "#ff8fb8", 1, 1);
    }
    g.oval(0, -7, 3.8, 3.8, "#ffd84d", "#f0b91f", 1, 1);
  },
};
function drawHat(g, kind, x) {
  g.lit(1);
  HATS[kind](g, x);
  g.lit(0);
}
// On an animal, or on whatever it is folded into, the hat sits above the eyes.
const BROW = { frog: [0, 12, 0.8], crab: [0, 8, 0.72], crane: [-1, 7, 0.5], plane: [0, 9, 0.5], boat: [0, 40, 0.62], ball: [0, 20, 0.8] };
function hatOnFold(r, g, eyes) {
  const h = r.hat,
    q = BROW[r.form];
  if (!h.kind || h.at < 0.02 || !q || eyes.length < 2) return;
  const n = FORM[r.form].crumple ? 1 : FORM[r.form].ops.length,
    f = r.m.fold,
    // The first fold halves the sheet, and the hat comes down with it. The last one makes an animal of it.
    one = clamp(f, 0, 1),
    end = n > 1 ? clamp(f - (n - 1), 0, 1) : one,
    k = mix(1, q[2], clamp(f / n, 0, 1)) * h.at,
    up = mix(mix(48, 21, one), q[1], end),
    x = (eyes[0].ex + eyes[1].ex) / 2 + q[0] * end - mix(14, 0, clamp(f / Math.max(1, n - 1), 0, 1)),
    y = (eyes[0].ey + eyes[1].ey) / 2 - up * r.v.sy;
  g.save();
  g.move(x, y + h.y * 0.5 - h.up);
  g.size(k, k);
  drawHat(g, h.kind, h.x * 0.7);
  g.restore();
}
// What the hat keeps the light from.
const SHADES = { cowboy: 37, pirate: 33, wizard: 32, witch: 28, tweed: 24, cap: 24, santa: 20, toque: 18, galea: 26, tocco: 34, olympus: 27, nemes: 30 };
function hatShade(r, g, W, body) {
  const h = r.hat,
    w = SHADES[h.kind];
  if (!w || h.at < 0.5) return;
  const [x, y] = W(45, 35),
    k = clamp(1 + (h.y - h.up) / 24, 0, 1);
  if (k < 0.05) return;
  g.save();
  g.clip(body);
  g.oval(x + 1 + h.x * 0.1, y + 2, w, 9.5, "#5a66b8", "", 0, 0.2 * k);
  g.restore();
}
function paintHat(r, g, W, c, ear) {
  const h = r.hat,
    kind = h.kind || (h.was ? h.was.kind : ""),
    on = h.kind ? h.at : h.was ? h.was.at : 0;
  if (!kind || on < 0.02 || (r.probe && h.up > 0)) return;
  // A hat sits on the paper, and goes with it when that lifts a shoulder. The antenna is on the helmet, and the band is tied lower down.
  const tied = kind === "antenna" || kind === "band" ? 1 : 0,
    [x1, y1] = W(31, 34, 0, tied),
    [x2, y2] = W(60, 34, 0, tied),
    k = on * (0.4 + 0.6 * Math.min(1, Math.abs(c) * 1.6)),
    a = (r.m.spin * Math.PI) / 180;
  g.save();
  // Above is above, whichever way Tab is turned.
  // At the edge of the screen a brim has no room. The hat is pushed over a little there.
  const pushed = h.up || r.glass ? 0 : r.clings * clamp(-r.wallWas * c * 1.6, 0, 1) * 8;
  g.move((x1 + x2) / 2 - r.wallWas * pushed - h.up * Math.sin(a), (y1 + y2) / 2 + h.y - h.up * Math.cos(a) - (1 - on) * 26);
  const q = clamp(Math.atan2(y2 - y1, Math.abs(x2 - x1)) * 57.3 || 0, -24, 24) - 7 - r.wallWas * pushed * 0.7 + (h.tilt || 0);
  if (!r.probe && !r.glass) r.hatAt = [r.m.x + (x1 + x2) / 2 - 60, 110 - (y1 + y2) / 2 - h.y - r.v.h - r.oy(), q + r.v.t];
  if (kind === "headset") {
    g.restore();
    return headsetOn(r, g, W, c, on);
  }
  g.turn(q, 0, 0);
  g.size(k * (c < 0 ? -1 : 1), on);
  g.lit(1);
  wearsTail(h.tail, c < 0 ? -1 : 1, r.time, () => HATS[kind](g, h.x * (c < 0 ? -1 : 1), clamp(c * 5, 0, 1)));
  g.lit(0);
  g.restore();
}
// It has slept on its face.
function wrinkles(r, g, W) {
  const k = r.m.crease,
    P = (x, y) => {
      const [u, v] = W(x, y, 0, 1);
      return f1(u) + " " + f1(v);
    };
  g.path(`M${P(27, 58)}L${P(41, 64)}L${P(50, 59)}L${P(63, 70)}L${P(78, 66)}M${P(63, 70)}L${P(60, 88)}L${P(66, 98)}L${P(62, 110)}M${P(60, 88)}L${P(44, 97)}L${P(26, 94)}M${P(41, 64)}L${P(38, 44)}L${P(42, 34)}M${P(66, 98)}L${P(82, 92)}L${P(94, 96)}`, "", paperOf() ? tinted("#aebcff", paperOf()) : "#b9c5ff", 2, clamp(k, 0, 1) * 0.95);
  g.path(`M${P(42, 66)}L${P(51, 61)}L${P(62, 72)}M${P(45, 99)}L${P(27, 96)}M${P(62, 90)}L${P(68, 99)}`, "", paperOf() ? tinted("#eef1ff", paperOf()) : "#eaeeff", 1.6, clamp(k, 0, 1));
}

// ---- the hours ----

CLIPS.yawn = function* (r) {
  day.yawned = Clock.now;
  r.to({ oL: 0.6, oR: 0.6, ear: -0.2, gx: 0, gy: 2 });
  yield r.w8(350);
  r.to({ sy: 0.92, oL: 0.4, oR: 0.4 }, 0.6);
  yield r.w8(400);
  // Everything goes up. Then nothing is left of that.
  r.to({ sy: 1.24, ay: -12, ax: -5, ey: -16, ex: 5, ear: 0.9, oL: 0, oR: 0, c: -0.9, b: -5 }, 0.45);
  for (let i = 0; i < 9; i++) {
    r.kick({ b: i % 2 ? 26 : -26 });
    yield r.w8(95);
  }
  r.burst("drop", 1, () => ({ x: 32, y: 80, vx: -20, vy: -20, g: 260, s: 0.5, life: 0.8 }));
  r.to({ sy: 0.84, ay: 0, ax: 0, ey: 0, ex: 0, ear: -0.7, b: 4, oL: 0.35, oR: 0.35 }, 0.7);
  yield r.w8(650);
  r.to({ lid: 0 });
  yield r.w8(380);
  r.to({ lid: 1, oL: 0.6, oR: 0.6, sy: 0.95 });
  yield r.w8(350);
  rest(r);
};
// Got up on the wrong side. Irons itself, and then there is coffee.
CLIPS.morning = function* (r) {
  day.morning = true;
  r.m.crease = 1;
  r.to(pose({ oL: 0.3, oR: 0.12, ear: -0.8, sy: 0.84, b: 9, t: 5, ax: 5, ay: 9 }), 0.5);
  yield r.w8(1100);
  // One eye. The other eye. No: the first one again.
  for (const [a, b] of [[0.6, 0.1], [0.1, 0.6], [0.5, 0.45]]) {
    r.to({ oL: a, oR: b }, 0.7);
    yield r.w8(450);
  }
  yield CLIPS.yawn(r);
  r.to({ ear: -0.6, sy: 0.9, ax: 4, ay: 7, oL: 0.6, oR: 0.6 });
  // Sees itself.
  r.to({ gx: -4, gy: 6 });
  yield r.w8(550);
  r.to({ gx: 4 });
  yield r.w8(450);
  r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: 0, sy: 1.05 });
  yield r.w8(380);
  // Flat on the floor, and back and forth.
  const x = r.m.x;
  r.squeeze = true;
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ sy: 0.24, b: 0, ax: 0, ay: 0, ear: -0.6 }, 1.2);
    yield r.w8(150);
    r.tw("crease", 0.75 - i * 0.2, 300);
    r.fx("steam", { x: 60 + 40 * s, y: 92, vy: -30, sway: 4, s: 0.9, life: 0.9 });
    yield r.tw("x", clamp(x + 34 * s, r.lo, r.hi), 330);
    if (i % 2 === 0) dust(r, 1, s);
  }
  r.tw("x", x, 250);
  r.squeeze = false;
  r.to({ sy: 1.2, ear: 0.9, oL: 1.1, oR: 1.1 }, 1.4);
  for (let i = 0; i < 5; i++) {
    r.kick({ b: i % 2 ? 90 : -90 });
    yield r.w8(70);
  }
  r.to({ sy: 1 });
  yield r.w8(300);
  // Better. Not good.
  r.to({ oL: 0.6, oR: 0.6, gx: 7, gy: 3 });
  yield r.w8(400);
  yield CLIPS.coffee(r);
  yield r.tw("crease", 0, 500);
  r.to({ oL: 0, oR: 0, c: -1, ear: 1.1 });
  r.fx("twinkle", { x: 84, y: 46, vy: 0, s: 1, life: 0.6 });
  yield r.w8(700);
};

// ---- for somebody it likes ----

// The user is back. How it shows that depends on how well they know each other.
CLIPS.welcome = function* (r) {
  if (inLove()) {
    r.to({ oL: 1.5, oR: 1.5, ear: 1.3, sy: 1.12 });
    yield r.w8(250);
    for (let i = 0; i < 3; i++) {
      r.jump(280 - i * 30);
      r.to({ oL: 0, oR: 0, c: -1, bl: 1 });
      r.fx("heart", { x: 30 + i * 30, y: 36, vy: -34, sway: 5, s: 1, life: 1.4 });
      r.tw("turn", 2, 380).then(() => { r.m.turn = 0; });
      yield r.w8(480);
    }
    r.to({ bl: 0 });
    if (Math.random() < 0.5) yield CLIPS.flower(r);
  } else {
    r.to({ ear: 1, oL: 1.2, oR: 1.2 });
    yield r.w8(300);
    for (let i = 0; i < 5; i++) {
      r.to({ ex: i % 2 ? 10 : -8, ey: -9, b: i % 2 ? 4 : -4 });
      yield r.w8(170);
    }
    r.to({ ex: 0, ey: 0, b: 0, oL: 0, oR: 0, c: -1 });
    if (fond()) r.jump(190);
    yield r.w8(600);
  }
  rest(r);
  yield r.w8(150);
};
// A flower made of paper. For you.
PROP.bloom = {
  at: "fix",
  o: [60, 110],
  p(g, m) {
    const k = clamp(m.pa, 0, 1);
    g.move(96 + m.mx, 104 + m.my);
    g.turn(m.ma, 0, 0);
    g.path("M0 6Q-3 -10 0 -26", "", "#5fb56e", 3.4, 1);
    g.path("M-1 -8Q-12 -12 -13 -20Q-3 -18 -1 -8Z", "#7fd88a", "", 0, 1);
    g.move(0, -32);
    for (let i = 0; i < 6; i++) {
      g.save();
      g.turn(i * 60 + (1 - k) * 80, 0, 0);
      g.path(`M0 0L${f1(-6 * k)} -9L0 ${f1(-8 - 8 * k)}L${f1(6 * k)} -9Z`, i % 2 ? "#ff8fb8" : "#ffb3d1", "#e8699a", 1, 1);
      g.restore();
    }
    g.oval(0, 0, 4.4, 4.4, "#ffd84d", "#f0b91f", 1, 1);
  },
};
CLIPS.flower = function* (r) {
  // Turns away and folds something. Not to be looked at yet.
  r.to({ gx: 5, oL: 0.8, oR: 0.8 });
  yield r.w8(250);
  yield turn(r, 1, 280);
  for (let i = 0; i < 6; i++) {
    works2(r, i);
    S.fold();
    if (i % 2) r.fx("bit", { x: i % 4 === 1 ? 24 : 96, y: 70, vx: i % 4 === 1 ? -60 : 60, vy: -80, g: 420, vr: 300, col: "#ffb3d1", s: 1, life: 0.6 });
    yield r.w8(190);
  }
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1 });
  r.m.pa = 0;
  r.m.mx = r.m.my = r.m.ma = 0;
  r.setProp("bloom");
  yield turn(r, 2, 280);
  r.m.turn = 0;
  r.to({ bl: 1, oL: 0.9, oR: 0.9, gx: 6, gy: 3, rx: 5, ry: -6 });
  yield r.tw("pa", 1, 500, spring2);
  yield r.w8(300);
  // Holds it out.
  r.to({ gx: 0, gy: 0, oL: 1.2, oR: 1.2, b: -5, rx: 8, ry: -16 });
  r.tw("mx", -4, 350);
  r.tw("my", -12, 350);
  yield r.tw("ma", 10, 350);
  for (let i = 0; i < 3; i++) {
    r.kick({ b: i % 2 ? 24 : -24 });
    r.fx("heart", { x: 92, y: 44, vy: -28, sway: 5, s: 0.7 + i * 0.15, life: 1.3 });
    yield r.w8(420);
  }
  r.to({ oL: 0, oR: 0, c: -1 });
  yield r.w8(900);
  // Puts it behind its ear. One has to do something with it.
  r.to({ rx: 0, ry: 0, pr: 0, b: 0 });
  yield r.w8(300);
  r.to({ bl: 0 });
};

// ---- the seasons ----

// Rockets, with their own sparks.
class Rocket extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.mode = "stands";
    this.a = 0;
    this.v = 0;
    this.sparks = [];
    this.col = pick([["#ff6b7f", "#ffd84d"], ["#6fb7ff", "#ffffff"], ["#7fd88a", "#ffd84d"], ["#b58cff", "#ff9fd0"], ["#ffb14d", "#ff6b7f"]]);
    this.shape = pick(["ring", "ball", "heart", "willow"]);
    this.fuse = 0;
    this.goal = 0;
  }
  size() {
    const q = this.bright() > 0.01 ? [230, 230, 230, 230] : [50, 60, 50, 70];
    for (const p of this.sparks) {
      q[0] = Math.max(q[0], 40 + this.x - p.x);
      q[1] = Math.max(q[1], 40 + this.y - p.y);
      q[2] = Math.max(q[2], 40 + p.x - this.x);
      q[3] = Math.max(q[3], 40 + p.y - this.y);
    }
    return q;
  }
  step(dt, r) {
    if (this.mode === "flies") {
      this.v = Math.min(620, this.v + 900 * dt);
      this.a += (Math.sin(this.age * 7) * 5 + (this.bent || 0) - this.a) * Math.min(1, dt * 5);
      const q = (this.a * Math.PI) / 180;
      this.x += Math.sin(q) * this.v * dt;
      this.y += Math.cos(q) * this.v * dt;
      for (let i = 0; i < 2; i++) this.sparks.push({ x: this.x - Math.sin(q) * 26 + rnd(-3, 3), y: this.y - Math.cos(q) * 4, vx: rnd(-30, 30), vy: rnd(-120, -40), t: 0, l: rnd(0.25, 0.5), c: pick(["#ffd84d", "#ffb14d", "#fff2b0"]), s: rnd(1.2, 2.4) });
      if (this.y > this.goal) this.burst();
    }
    const heavy = this.shape === "willow" && this.mode === "burst";
    for (const p of this.sparks) {
      p.t += dt;
      p.vy -= (heavy ? 150 : 95) * dt;
      const k = 1 - (heavy ? 1.1 : 1.7) * dt;
      p.vx *= k;
      p.vy *= k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.sparks = this.sparks.filter((p) => p.t < p.l);
    if (this.mode === "burst" && !this.sparks.length) this.gone = true;
  }
  burst() {
    this.mode = "burst";
    S.land(1);
    const n = 78;
    this.flash = this.age;
    for (let i = 0; i < n; i++) {
      const q = (i / n) * 6.283;
      let v = rnd(60, 330),
        a = rnd(0, 6.283),
        vx = Math.cos(a) * v,
        vy = Math.sin(a) * v;
      if (this.shape === "ring") [vx, vy] = [Math.cos(q) * (i % 3 ? 310 : 170), Math.sin(q) * (i % 3 ? 310 : 170)];
      if (this.shape === "heart") [vx, vy] = [16 * Math.sin(q) ** 3 * 17, (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) * 17];
      this.sparks.push({ x: this.x, y: this.y, vx, vy, t: 0, l: this.shape === "willow" ? rnd(1.3, 2) : rnd(0.9, 1.4), c: this.col[i % 3 ? 0 : 1], s: rnd(2.6, 4.4) });
    }
  }
  // It lights up everything around for a moment.
  bright() {
    return this.mode === "burst" ? Math.max(0, 1 - (this.age - this.flash) / 0.75) ** 1.5 : 0;
  }
  light(r) {
    return [this.x - r.m.x + 60, 110 - (this.y - r.fl), this.bright() * 1.2, this.col[0], 760];
  }
  leave(r) {
    if (this.mode === "burst") return;
    this.leaving = true;
    if (this.mode === "flies" || !r) return;
    // Goes off by itself, and not quite upwards.
    this.mode = "flies";
    this.bent = rnd(-26, 26);
    this.goal = Math.min(r.Hh - 60, this.y + rnd(150, 240));
  }
  paint(g) {
    const lit = this.bright();
    if (lit > 0.01) {
      g.glow("", 0, 0, 225, this.col[0], 0.5 * lit);
      g.glow("", 0, 0, 90, "#ffffff", 0.9 * lit * lit);
    }
    if (this.mode === "flies") g.glow("", 0, 6, 46, "#ffb84d", 0.7);
    for (const p of this.sparks) {
      const k = 1 - p.t / p.l;
      const x = p.x - this.x,
        y = this.y - p.y;
      if (this.mode === "burst") g.path(`M${f1(x)} ${f1(y)}L${f1(x - p.vx * 0.075)} ${f1(y + p.vy * 0.075)}`, "", p.c, p.s * (0.5 + k * 0.6), Math.min(1, k * 2.2));
      else g.oval(x, y, p.s * k, p.s * k, p.c, "", 0, 1);
    }
    if (this.mode === "burst") return;
    g.turn(this.a, 0, 0);
    g.path("M0 6V-30", "", "#b98a5a", 2.4, 1);
    g.path("M-6 -30H6V-54H-6Z", this.col[0], "#8296f2", 1.6, 1);
    g.path("M-8 -54L0 -68L8 -54Z", this.col[1], "#8296f2", 1.6, 1);
    g.path("M-6 -44H6", "", this.col[1], 3, 1);
    if (this.fuse > 0 && this.mode === "stands") {
      const l = 14 * (1 - this.fuse);
      g.path(`M3 -30Q8 -26 ${f1(8 + l * 0.4)} ${f1(-26 + l)}`, "", "#6b7390", 1.6, 1);
      g.oval(8 + l * 0.4, -26 + l, 2.4 + Math.sin(this.age * 50), 2.4, "#ffb300", "", 0, 1);
    }
  }
}
CLIPS.fireworks = function* (r) {
  if (r.win) yield CLIPS.hopdown(r);
  const d = freeSide(r),
    a = r.m.x;
  for (let n = 0; n < 4; n++) {
    const bad = n === 2;
    const x = clamp(a + (n % 2 ? 130 : 90) * d, 60, r.U - 60);
    yield go(r, clamp(x - 44 * d, r.lo, r.hi), { v: 110, rate: 12 });
    const k = enter(r, new Rocket(r, x));
    k.goal = r.base + Math.min(r.Hh * 0.62, rnd(330, 520));
    r.to({ gx: 6 * d, gy: 5, rx: d > 0 ? 8 : 0, lx: d < 0 ? -8 : 0 });
    S.pat();
    yield r.w8(380);
    r.to({ rx: 0, lx: 0, oL: 0.8, oR: 0.8 });
    k.fuse = 0.02;
    yield r.w8(200);
    // Away from here.
    slide(r, k, "fuse", 1, 900, lin);
    r.to({ oL: 1.4, oR: 1.4 });
    yield go(r, clamp(x - 190 * d, r.lo, r.hi), { v: 290, rate: 24, lean: 12, ear: -0.7 });
    r.to({ sy: 0.8, ax: 14, ay: 30, ex: -14, ey: 34, oL: 0.6, oR: 0.6, gx: 7 * d, gy: -2, ear: 0.6 });
    yield* until(r, () => k.fuse >= 1, 1500);
    if (bad) {
      // Nothing. Goes and looks. One should not do that.
      k.fuse = 0;
      yield r.w8(900);
      r.to(pose({ oL: 0.7, oR: 1.1 }));
      yield go(r, clamp(x - 50 * d, r.lo, r.hi), { v: 50 });
      r.to({ b: 14 * d, gy: 4, oL: 1, oR: 1 });
      yield r.w8(650);
      k.goal = r.base + 150;
      k.mode = "flies";
      k.bent = 12 * d;
      r.tw("soot", 0.8, 80);
      r.to({ b: -20 * d, oL: 1.7, oR: 1.7, ear: 1.4, sy: 1.15, gy: -6 }, 1.8);
      yield r.w8(600);
      r.to({ b: 0, sy: 0.9, oL: 0.6, oR: 0.6, gx: 0, gy: 0, ear: 0.2 });
      yield r.w8(1000);
      r.fx("puff", { x: 60, y: 92, vy: -30, s: 0.7, grow: 0.4, life: 0.8 });
      yield r.w8(400);
      r.tw("soot", 0, 900);
      for (let i = 0; i < 7; i++) {
        r.kick({ b: i % 2 ? 80 : -80 });
        yield r.w8(70);
      }
      continue;
    }
    k.mode = "flies";
    S.glide();
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, sy: 1.02, ear: 1 });
    for (let t = 0; t < 4000 && !k.gone; t += 50) {
      watch(r, k.x, k.y, { oL: k.mode === "burst" ? 1.5 : 1.2, oR: k.mode === "burst" ? 1.5 : 1.2 });
      if (k.mode === "burst" && !k.heard) {
        k.heard = true;
        if (struckTwelve()) day.rung = true;
        r.jump(150);
        shocks(r, n === 3);
      }
      yield r.w8(50);
      if (k.mode === "burst" && k.sparks.length < 14) break;
    }
  }
  r.to({ oL: 0, oR: 0, c: -1, ear: 1.2, gx: 0, gy: 0 });
  for (let i = 0; i < 3; i++) {
    r.jump(230);
    yield r.w8(380);
  }
  yield r.w8(400);
};

class Butterfly extends Bug {
  constructor(x, y) {
    super(x, y);
    this.col = pick([["#d98f45", "#b5622f"], ["#8aa6cf", "#5f7fae"], ["#e3c36a", "#c08f3c"]]);
    this.slow = 1;
    this.on = null; // a place on Tab
  }
  size() {
    return [22, 22, 22, 22];
  }
  // Whatever happens to Tab, it goes on fluttering round it for a while, and then it has other things to do.
  leave(r, why) {
    this.on = null;
    this.caught = false;
    if (this.bye || this.leaving) return;
    if (why === undefined) super.leave();
    else this.bye = this.age + rnd(4, 7);
  }
  step(dt, r) {
    if (this.bye && !this.leaving) {
      this.home = [r.m.x + Math.sin(this.age * 1.7) * 60, heart(r) + 74 + Math.sin(this.age * 1.1) * 16];
      if (this.age > this.bye) super.leave();
    }
    if (this.on) {
      // It alights: the last bit of the way it is drawn in, and then it goes where that place goes.
      this.held2 = Math.min(1, (this.held2 || 0) + dt * 4);
      const q = this.held2 ** 2;
      this.x = mix(this.x, r.m.x + this.on[0] + r.v.b * 0.8, q);
      this.y = mix(this.y, r.fl + r.m.y - r.y + this.on[1] * r.v.sy, q);
      return;
    }
    this.held2 = 0;
    super.step(dt, r);
  }
  paint(g) {
    const k = this.on ? 0.35 + 0.65 * Math.abs(Math.sin(this.age * 2.2)) : 0.2 + 0.8 * Math.abs(Math.sin(this.age * 15)),
      [c, e] = this.col,
      K = tone(e, "#1c1630", 0.6),
      X = (x, s) => f1(x * k * s);
    for (const s of [-1, 1]) {
      solid(g, `M0 1.6C${X(5, s)} 0 ${X(13, s)} 2 ${X(12.6, s)} 7C${X(12, s)} 11 ${X(8, s)} 12 ${X(6.4, s)} 14.6Q${X(4, s)} 13 ${X(3, s)} 9Q${X(1, s)} 6 0 1.6Z`, e, 1, 0.6);
      solid(g, `M0 0.6C${X(2, s)} -6 ${X(8, s)} -15 ${X(16, s)} -15.4C${X(20, s)} -15 ${X(18, s)} -8 ${X(15.4, s)} -4C${X(12, s)} 1 ${X(5, s)} 2.6 0 0.6Z`, c, 1.4, 0.6);
      // Veins, a dark margin, and an eye that is none.
      g.path(`M0 0Q${X(7, s)} -6 ${X(14, s)} -13M0 0Q${X(8, s)} -3 ${X(16, s)} -8M0 0Q${X(7, s)} 0 ${X(12.6, s)} -1.6`, "", K, 0.6, 0.7);
      g.path(`M${X(9, s)} -12.4Q${X(17, s)} -17 ${X(17.6, s)} -11Q${X(17, s)} -6 ${X(13, s)} -1.6`, "", K, 1.6, 0.8);
      g.oval(8.4 * k * s, 7, 1.7 * k, 1.7, K, "", 0, 0.9);
      g.oval(8.8 * k * s, 6.6, 0.6 * k, 0.6, WH, "", 0, 1);
    }
    g.path("M0 -4.6V6.4", "", "#2f2622", 2.2, 1);
    g.path("M0 -4.6Q-1.6 -9 -4.6 -11.6M0 -4.6Q1.6 -9 4.6 -11.6", "", "#2f2622", 0.7, 1);
    for (const s of [-1, 1]) g.oval(4.8 * s, -11.8, 0.8, 0.8, "#2f2622", "", 0, 1);
  }
}
CLIPS.butterfly = function* (r) {
  const d = freeSide(r),
    f = enter(r, new Butterfly(clamp(r.m.x + 300 * d, 20, r.U - 20), r.fl + 210));
  f.home = [r.m.x + 90 * d, r.fl + 120];
  for (let i = 0; i < 26; i++) {
    watch(r, f.x, f.y, { oL: 1.2, oR: 1.2, ear: 0.9 });
    if (i === 16) f.home = [r.m.x + 50 * d, r.fl + 100];
    yield r.w8(90);
  }
  // Wants to play. It is always a little quicker.
  for (let i = 0; i < 3; i++) {
    const x = clamp(r.m.x + rnd(60, 120) * (Math.random() < 0.3 ? -d : d), r.lo, r.hi);
    f.home = [x + 20 * d, r.fl + 112];
    yield r.w8(350);
    r.to({ sy: 0.76, gy: -6 });
    yield r.w8(160);
    r.to({ sy: 1.12, ay: -10, ey: -12 });
    r.jump(290);
    f.home[1] = r.fl + 190;
    yield r.tw("x", x, 420);
    r.to({ ay: 0, ey: 0, sy: 1 });
    for (let k = 0; k < 8; k++) {
      watch(r, f.x, f.y);
      yield r.w8(70);
    }
  }
  // Gives up, and sits down. Then it comes by itself.
  r.to({ sy: 0.82, oL: 0.6, oR: 0.6, gy: 4, gx: 0, ear: -0.2 });
  yield r.w8(700);
  f.home = [r.m.x, r.fl + 84];
  yield r.w8(900);
  const sx = f.x,
    sy = f.y;
  f.caught = true;
  yield r.fn("lands", 500, (p) => {
    f.x = mix(sx, r.m.x, p);
    f.y = mix(sy, r.fl + 36, p) + Math.sin(p * 9) * 5 * (1 - p);
  });
  f.caught = false;
  f.on = [0, 34];
  // On its nose. Do not move. Do not breathe.
  r.to({ oL: 1.3, oR: 1.3, gx: 0, gy: 3, sy: 0.95 });
  yield r.w8(900);
  r.to({ bl: 1 });
  yield r.w8(700);
  for (let i = 0; i < 3; i++) {
    // Not now!
    r.to({ sy: 1 + i * 0.06, oL: 0.5 - i * 0.15, oR: 0.5 - i * 0.15, gy: -2 });
    yield r.w8(280);
    if (i < 2) {
      r.to({ sy: 0.95, oL: 1.2, oR: 1.2 });
      yield r.w8(380);
    }
  }
  r.squeeze = true;
  r.to({ sy: 0.72, b: 12, bl: 0 }, 1.8);
  r.burst("drop", 6, () => ({ x: 60, y: 86, vx: rnd(-140, 140), vy: rnd(-60, 30), g: 300, s: rnd(0.4, 0.7), life: 0.5 }));
  f.on = null;
  f.home = [r.m.x + 30, r.fl + 190];
  f.vy = 400;
  yield r.w8(400);
  r.squeeze = false;
  r.to({ sy: 1, b: 0, oL: 0.7, oR: 0.7, ear: -0.4 });
  for (let k = 0; k < 14; k++) {
    watch(r, f.x, f.y);
    yield r.w8(80);
  }
  // It forgives. It sits on the folded corner, where nothing tickles.
  f.home = [r.m.x + 30, r.fl + 108];
  r.to({ ear: 1, oL: 1.1, oR: 1.1 });
  yield r.w8(900);
  f.on = [35, 92];
  r.to({ gx: 7, gy: -6 });
  yield r.w8(700);
  r.to({ oL: 0, oR: 0, c: -1, bl: 0.8, gx: 0, gy: 0 });
  r.fx("heart", { x: 60, y: 30, vy: -28, sway: 5, s: 0.8, life: 1.3 });
  yield r.w8(2200);
  f.on = null;
  f.leave();
  r.to({ oL: 1, oR: 1, bl: 0 });
  for (let k = 0; k < 10; k++) {
    watch(r, f.x, f.y);
    yield r.w8(80);
  }
  r.to({ gx: 0, gy: 0 });
};

// A towel, a parasol, and what else belongs to it.
class Parasol extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.k = 0;
    this.calm = true;
    this.back = true;
  }
  size() {
    return [84, 6, 84, 160];
  }
  // It is light. Tab hangs on to it, and then the wind has it.
  held(r) {
    if (this.k < 0.9) {
      this.leave();
      return;
    }
    this.hand = true;
    this.stays = ["held"];
    this.turn = 0;
  }
  step(dt, r) {
    if (this.fly) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy += (90 - this.vy) * Math.min(1, dt * 1.5);
      this.turn += this.vr * dt;
      this.inside = Math.min(1, this.inside + dt * 7);
      if (this.age > this.end) this.shrink = this.shrink === undefined ? 1 : this.shrink;
      return;
    }
    if (this.hand && !this.leaving) {
      this.x = r.m.x + 26;
      this.y = r.fl + r.m.y - r.y - 10;
      this.turn += (clamp(r.sway * -0.05, -38, 38) - this.turn) * Math.min(1, dt * 8);
      if (Math.abs(r.sway) > 420) this.leave();
      return;
    }
    if (this.leaving) this.k = Math.max(0, this.k - dt * 3);
    if (this.leaving && this.k <= 0) this.gone = true;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    if (!this.hand) return;
    // Whoosh. Inside out.
    this.fly = true;
    this.inside = 0;
    this.vx = rnd(-160, 160);
    this.vy = 330;
    this.vr = rnd(-190, 190);
    this.end = this.age + 1.5;
  }
  paint(g) {
    const o = clamp(this.k * 2 - 1, 0, 1),
      h = 138 * Math.min(1, this.k * 2),
      wind = Math.sin(this.age * 2.3);
    if (o > 0.5 && !this.hand && !this.fly) {
      // A towel, with stripes and a fringe. It lies flat on the ground, whichever way the parasol leans.
      solid(g, "M-66 -2.6Q-20 -4 72 -2.6L73 0.6H-67Z", "#6f94a6", 0.8, 0.8, o);
      g.path("M-60 -1H-52M-44 -1H-36M-28 -1H-20M-12 -1H-4M4 -1H12M20 -1H28M36 -1H44M52 -1H60", "", "#f1e9da", 2, o);
      hairs(g, 73, -2.4, 73, 0.4, 4, 0.2, 4, "#f1e9da", 0.8, o);
    }
    g.turn(7 + Math.sin(this.age * 1.4) * 0.8 + (this.turn || 0), 0, this.fly ? -90 : 0);
    g.size(clamp(this.k * 5, 0.01, 1), clamp(this.k * 5, 0.01, 1));
    if (this.fly) {
      // The cloth is on the wrong side now.
      const q = 1 - 2 * this.inside;
      g.move(0, -h + 10);
      g.size(1, Math.abs(q) < 0.1 ? 0.1 : q);
      g.move(0, h - 10);
    }
    tube(g, `M0 2V${f1(-h)}`, 3.4, WOOD, 0.8);
    const w = mix(7, 74, o),
      y = -h;
    if (o > 0.4) g.path(`M0 ${f1(y + 26)}L${f1(-w * 0.55)} ${f1(y + 8)}M0 ${f1(y + 26)}L${f1(w * 0.55)} ${f1(y + 8)}`, "", WOOD2, 1.4, o);
    // The panels, narrow at the sides, where one looks along them.
    const edge = [-1, -0.8, -0.42, 0, 0.42, 0.8, 1];
    for (let i = 0; i < 6; i++) {
      const a = edge[i] * w,
        b = edge[i + 1] * w,
        ya = y + mix(50, 27 - (1 - edge[i] ** 2) * 5, o),
        yb = y + mix(50, 27 - (1 - edge[i + 1] ** 2) * 5, o),
        f = Math.sin(this.age * 3 + i) * 1.4 * o;
      solid(g, `M0 ${f1(y - 15)}Q${f1(a * 0.82)} ${f1(y - 9)} ${f1(a)} ${f1(ya)}Q${f1((a + b) / 2)} ${f1((ya + yb) / 2 - 5 * o)} ${f1(b)} ${f1(yb)}Q${f1(b * 0.82)} ${f1(y - 9)} 0 ${f1(y - 15)}Z`, i % 2 ? "#f1e9da" : "#b9574f", 2.4, 0.8);
      // A frill that moves in the wind.
      if (o > 0.5) solid(g, `M${f1(a)} ${f1(ya)}Q${f1((a + b) / 2)} ${f1((ya + yb) / 2 - 5)} ${f1(b)} ${f1(yb)}L${f1(b + wind)} ${f1(yb + 6 + f)}Q${f1((a * 3 + b) / 4 + wind)} ${f1((ya + yb) / 2 + 5 - f)} ${f1(a + wind)} ${f1(ya + 6 + f)}Z`, i % 2 ? "#b9574f" : "#f1e9da", 1, 0.7);
    }
    knob(g, 0, y - 17, 2.6, 3.4, BRASS, 0.8, 0.7);
  }
}
CLIPS.beach = function* (r) {
  const a = clamp(r.m.x, r.lo + 30, Math.max(r.lo + 30, r.hi - 30));
  yield go(r, a);
  const p = enter(r, new Parasol(r, a + 30));
  yield slide(r, p, "k", 0.5, 250);
  S.pat();
  r.jump(130);
  yield slide(r, p, "k", 1, 450, spring2);
  yield* putOn(r);
  r.to({ oL: 0, oR: 0, c: -0.6 });
  const lies = function* (to, ms) {
    const from = r.m.spin;
    yield r.fn("roll", ms, (q) => {
      r.m.spin = mix(from, to, q);
      r.m.y = sink(r.m.spin) + 3;
    }, ease);
  };
  yield* lies(-84, 420);
  r.to({ sy: 1.05, ear: 0.2 });
  yield r.w8(700);
  // Bakes. One side first.
  for (let i = 0; i < 4 || lasts(r); i++) {
    r.to({ sy: i % 2 ? 1.06 : 1.02 }, 0.4);
    if (i % 3 === 1) r.fx("note", { x: 30, y: 60, vy: -22, sway: 5, s: 0.8, life: 1.3 });
    r.m.shine = -1;
    r.tw("shine", 1, 700);
    r.tw("sick", Math.min(0.5, r.m.sick + 0.08), 900);
    r.burnt = true;
    yield r.w8(950);
    if (i > 14) break;
  }
  // The other one.
  yield* lies(-276, 600);
  yield r.w8(900);
  yield* lies(-360 - 84, 600);
  yield r.w8(500);
  // The tide. It had been told.
  r.to({ water: 1 }, 0.4);
  yield r.w8(700);
  r.to({ oL: 1.5, oR: 1.5 });
  lose(r, false);
  r.m.shade = 0;
  splash(r, 12, 1.2);
  r.m.spin += 360;
  r.squeeze = true;
  p.leave();
  r.later(250, () => r.to({ water: 0 }));
  yield* lies(0, 380);
  r.m.spin = 0;
  r.m.y = 0;
  r.squeeze = false;
  r.tw("sick", 0, 800);
  yield* dripping(r);
  r.burnt = false;
};

// Leaves, and then more leaves.
class Leaves extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.list = [];
    this.calm = true;
    this.back = false;
    this.heap = 0;
  }
  size() {
    let q = [60, 20, 60, 60];
    for (const l of this.list) q = [Math.max(q[0], 40 - l.x), Math.max(q[1], 40 - l.y), Math.max(q[2], 40 + l.x), Math.max(q[3], 40 + l.y)];
    return q;
  }
  add() {
    this.list.push({ x: rnd(-110, 110), y: rnd(190, 235), v: rnd(34, 60), q: rnd(0, 6), s: rnd(0.8, 1.25), c: pick(["#e8a13c", "#d9602f", "#c9432f", "#f0c14a", "#a8622e"]), down: false, rot: 0, home: rnd(-58, 58) });
  }
  step(dt, r) {
    const low = this.leaving ? r.base - this.y : 0;
    for (const l of this.list) {
      if (l.on) continue;
      if (l.vy !== undefined) {
        l.vy -= 520 * dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.rot += l.vx * dt * 3;
        if (l.y <= low) {
          l.vy = undefined;
          l.down = true;
          l.y = low + rnd(0, 5);
        }
        continue;
      }
      if (l.down) continue;
      l.q += dt * 2.6;
      l.y -= l.v * dt * (1 - 0.5 * Math.abs(Math.cos(l.q)));
      l.x += Math.cos(l.q) * 46 * dt + (this.heap ? (l.home - l.x) * dt * 0.8 : 0);
      l.rot = Math.cos(l.q) * 34;
      const floor = this.heap ? Math.max(0, 26 - Math.abs(l.x) * 0.42) * this.heap * HASH(l.home) : low;
      if (l.y <= floor) {
        l.y = floor;
        l.down = true;
      }
    }
    this.still = !this.leaving && this.list.every((l) => l.down);
    if (this.leaving) {
      // Some of them still cling to Tab. The others lie about for a while, and go one by one with the wind.
      const t = this.age - this.since;
      for (const l of this.list) {
        if (l.on) {
          l.x = r.m.x - this.x + l.on[0];
          l.y = r.fl + r.m.y - r.y - this.y + l.on[1];
          l.rot = l.on[0] * 2 + r.v.b;
          if (Math.random() < dt * (0.25 + Math.abs(r.sway) / 260) || t > 5) {
            l.on = null;
            l.down = false;
            l.vy = undefined;
            l.v = rnd(50, 80);
          }
          continue;
        }
        if (t > l.go) {
          l.down = true;
          l.x += 300 * dt * this.wind;
          l.y = Math.max(0, l.y + (40 + 60 * Math.sin(t * 9 + l.home)) * dt);
          l.rot += 500 * dt * this.wind;
          l.s -= dt * 0.7;
        }
      }
      this.list = this.list.filter((l) => l.s > 0.05);
      if (!this.list.length) this.gone = true;
    }
  }
  held(r) {
    // Comes out of the heap with half of it on itself.
    this.leave(r);
    for (const l of this.list) {
      const dx = this.x + l.x - r.m.x,
        dy = this.y + l.y - r.fl;
      if (Math.abs(dx) < 60 && dy < 110 && Math.random() < 0.75) l.on = [rnd(-30, 30), rnd(8, 76)];
      else if (Math.abs(dx) < 100) {
        l.down = false;
        l.vy = rnd(120, 300);
        l.vx = rnd(-120, 120);
      }
    }
  }
  // How far they reach now, which after being carried about can be anywhere.
  blow(r, n, fast = 1) {
    this.still = false;
    for (const l of this.list.slice(0, n)) {
      l.down = false;
      l.vy = rnd(130, 330) * fast;
      l.vx = rnd(-120, 120) * fast;
    }
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.still = false;
    this.since = this.age;
    this.wind = Math.random() < 0.5 ? -1 : 1;
    for (const l of this.list) l.go = rnd(2.4, 6.5);
  }
  paint(g) {
    for (const l of this.list) {
      g.save();
      g.move(l.x, -l.y - 3);
      g.turn(l.rot, 0, 0);
      g.size(l.s, l.s);
      g.path("M-11 2Q-5 -9 4 -6Q10 -5 13 -1Q7 7 -2 6Q-8 6 -11 2Z", l.c, "#8f4a22", 1, 1);
      g.path("M-14 3L8 -1", "", "#8f4a22", 1.2, 1);
      g.restore();
    }
  }
}
CLIPS.leaves = function* (r) {
  const p = enter(r, new Leaves(r, r.m.x)),
    a = r.m.x;
  r.to({ gy: -6, oL: 1.2, oR: 1.2, ear: 0.8 });
  for (let i = 0; i < 26; i++) {
    p.add();
    p.still = false;
    const l = p.list[0];
    watch(r, p.x + l.x, p.y + l.y);
    if (i === 8) r.to({ oL: 0, oR: 0, c: -1, b: 7 });
    if (i === 14) {
      r.to({ oL: 1.1, oR: 1.1, b: -7 });
      r.jump(160);
    }
    if (i === 20) p.heap = 1;
    yield r.w8(130);
  }
  yield* until(r, () => p.still, 5000);
  // Puts them together. One has to do this properly.
  for (const s of [1, -1]) {
    yield go(r, clamp(a + 92 * s, r.lo, r.hi), { v: 130, rate: 14 });
    yield r.w8(150);
    for (const l of p.list) if (l.x * s > 10) slide(r, l, "x", l.home * 0.75, 420);
    r.to({ b: -11 * s, gx: -6 * s, gy: 6, sy: 0.9 });
    r.fx("gust", { x: 60 - 30 * s, y: 102, vx: -150 * s, s: 0.7, life: 0.4 });
    yield r.tw("x", clamp(a + 66 * s, r.lo, r.hi), 380);
  }
  for (const l of p.list) slide(r, l, "y", Math.max(0, 34 - Math.abs(l.home) * 0.5) * HASH(l.home + 1), 250);
  r.to(pose({ oL: 0.8, oR: 0.8 }));
  yield r.w8(500);
  // Looks at it. Looks at you. Looks at it.
  const s = r.m.x > a ? 1 : -1;
  r.to({ gx: -7 * s });
  yield r.w8(500);
  r.to({ gx: 0, oL: 1.2, oR: 1.2 });
  yield r.w8(500);
  r.to({ gx: -7 * s, oL: 1.4, oR: 1.4, sy: 0.74 });
  for (let i = 0; i < 6; i++) {
    r.kick({ bum: i % 2 ? 110 : -110 });
    yield r.w8(75);
  }
  r.to({ sy: 1.14, oL: 0, oR: 0, c: -1 });
  const x0 = r.m.x;
  r.tw("spin", 360 * -s, 620);
  yield r.fn("path", 620, (q) => {
    r.m.x = mix(x0, a, q);
    r.m.y = Math.sin(q * Math.PI) * 130;
  });
  r.m.spin = 0;
  r.m.y = 0;
  p.blow(r, 26, 1.25);
  r.to({ h: 88, sy: 0.9 }, 1.8);
  S.crush();
  yield* until(r, () => p.still, 3000);
  for (const l of p.list) slide(r, l, "x", l.home * 0.7, 300);
  yield r.w8(700);
  // Nobody there. Two eyes.
  r.to({ h: 52, oL: 1, oR: 1 }, 0.6);
  yield r.w8(400);
  r.to({ gx: -7 });
  yield r.w8(500);
  r.to({ gx: 7 });
  yield r.w8(500);
  r.to({ gx: 0, h: 0, oL: 0, oR: 0, sy: 1.1 }, 1.8);
  r.jump(300);
  p.still = false;
  p.blow(r, 18, 1);
  yield r.w8(700);
  // One of them has stayed, on top.
  r.to({ gy: -8, oL: 1.1, oR: 1.1, sy: 1 });
  yield r.w8(700);
  r.kick({ b: 130 });
  p.leave();
  r.to({ gy: 0, gx: 6 });
  yield r.w8(700);
};

// A sheet is all that one needs for a ghost.
class Pumpkin extends Actor {
  constructor(r, x) {
    super(x, r.fl);
    this.lit = 0;
    this.jump = 0;
    this.grow = 0;
    this.calm = true;
  }
  size() {
    return [100, 60, 100, 130];
  }
  // Hops off.
  step(dt) {
    if (!this.leaving) return;
    const was = Math.sin(this.hop * 9);
    this.hop += dt;
    this.x += this.dir * 210 * dt;
    this.jump = Math.abs(Math.sin(this.hop * 9)) * 34;
    if (was * Math.sin(this.hop * 9) < 0) S.pat();
    this.lit = Math.max(0, this.lit - dt * 0.8);
    if (this.hop > 1.2) this.shrink = this.shrink === undefined ? 1 : this.shrink;
  }
  leave(r) {
    if (this.leaving) return;
    this.leaving = true;
    this.hop = 0;
    this.dir = r && this.x < r.m.x ? -1 : 1;
    if (this.grow < 0.5) this.shrink = 1;
  }
  // The candle in it is never quite still.
  candle() {
    return this.lit * (0.82 + 0.1 * Math.sin(this.age * 23) + 0.08 * Math.sin(this.age * 37));
  }
  light(r) {
    return [this.x - r.m.x + 60, 110 - 20 - this.jump, this.candle() * 0.8, "#ff9a2e", 190];
  }
  paint(g) {
    const k = this.grow,
      fire = this.candle();
    g.move(0, -this.jump);
    g.size(Math.max(0.01, k), Math.max(0.01, k));
    if (fire > 0.01) g.glow("", 0, -18, 92, "#ff9a3e", 0.55 * fire);
    const C = "#cf7a37";
    for (const [x, w, h, c] of [[-22, 13, 17, tone(C, "#5b2418", 0.28)], [22, 13, 17, tone(C, "#5b2418", 0.28)], [-13, 14, 20, tone(C, "#5b2418", 0.1)], [13, 14, 20, tone(C, "#5b2418", 0.1)], [0, 13, 21.6, C]]) knob(g, x, -21, w, h, c, 4, 0.9);
    g.path("M-6 -40Q-9 -22 -6 -3M6 -40Q9 -22 6 -3M-19 -37Q-25 -22 -19 -6M19 -37Q25 -22 19 -6", "", "#8a4320", 1, 0.45);
    // The stalk, twisted, and a tendril.
    solid(g, "M-5 -39Q-3 -46 -6 -51L1 -53.4Q4 -46 5 -40Q0 -37.6 -5 -39Z", "#7a8451", 1.8, 0.8);
    g.path("M-1.6 -40Q0 -46 -2.4 -51", "", "#4d5a36", 0.8, 0.8);
    g.path("M4 -41Q14 -48 17 -42Q18 -37.4 13.6 -38Q11 -40 14 -42", "", "#7a8451", 1.4, 1);
    // Cut out with a knife: the rind has an edge.
    const c = soaked("#4a2318", "#ffe9a0", fire),
      rim = soaked("#e6a268", "#ffd07a", fire),
      cut = ["M-20 -30L-7 -25.6L-13 -17Z", "M20 -30L7 -25.6L13 -17Z", "M-2.4 -18.4L2.4 -18.4L0 -22.4Z", "M-21 -14L-14.6 -10.4L-9.6 -13.4L-4 -9L4 -9L9.6 -13.4L14.6 -10.4L21 -14Q13 0 0 0Q-13 0 -21 -14Z"];
    for (const d of cut) g.path(d, rim, rim, 2.2, 1);
    for (const d of cut) g.path(d, c, "", 0, 1);
    g.path("M-9 -2.2L-8 -6.4L-3.6 -5.6L-3.8 -0.8ZM8 -2.6L7 -6.6L3 -5.6L3.4 -1Z", C, "", 0, 1);
    if (fire > 0.01) g.glow("M-36 -44H36V2H-36Z", 0, -15, 32, "#ffe08a", 0.22 * fire);
  }
}
CLIPS.ghost = function* (r) {
  const d = freeSide(r),
    a = r.m.x;
  r.to({ oL: 0.6, oR: 0.6, gx: 6 * d });
  yield r.w8(400);
  yield turn(r, 1, 260);
  yield r.w8(300);
  // Nobody will recognise it.
  r.m.hem = 1;
  yield turn(r, 2, 260);
  r.m.turn = 0;
  r.to({ oL: 1.6, oR: 1.6, ear: 0, sy: 1.1, gy: 0, gx: 0 });
  const float = function* (x, ms) {
    const x0 = r.m.x;
    yield r.fn("path", ms, (p) => {
      r.m.x = mix(x0, x, ease(p));
      r.m.y = r.float * (5 + Math.sin(r.time * 3) * 3);
      r.g.b = Math.sin(r.time * 4) * 9;
      r.g.lx = Math.sin(r.time * 6) * 7;
      r.g.rx = Math.sin(r.time * 6 + 2) * 7;
      r.g.ly = Math.sin(r.time * 7) * 6;
      r.g.ry = Math.sin(r.time * 7 + 2.4) * 6;
    });
  };
  r.float = 0;
  yield r.fn("up", 500, (p) => {
    r.float = p;
    r.m.y = 5 * p;
  }, ease);
  yield* float(clamp(a + 110 * d, r.lo, r.hi), 1500);
  // Whoo.
  r.to({ ax: -8, ay: -16, ex: 10, ey: -16, ear: 1, sy: 1.2 });
  r.fx("note", { x: 30, y: 30, vy: -24, sway: 8, s: 1, life: 1.2 });
  yield* float(r.m.x, 700);
  r.to({ ax: 0, ay: 0, ex: 0, ey: 0, ear: 0, sy: 1.1 });
  const p = enter(r, new Pumpkin(r, clamp(a - 50 * d, 50, r.U - 50)));
  yield* float(clamp(a + 60 * d, r.lo, r.hi), 1400);
  // Somebody is behind it.
  slide(r, p, "grow", 1, 380, spring2);
  yield* float(clamp(a + 34 * d, r.lo, r.hi), 900);
  r.to({ gx: -8 * d });
  yield* float(r.m.x, 700);
  slide(r, p, "lit", 1, 120);
  yield slide(r, p, "jump", 44, 160, out);
  r.to({ oL: 1.9, oR: 1.9 }, 1.8);
  r.fx("bang", { x: 60, y: 0, vy: -14, s: 1.6, life: 0.8 });
  slide(r, p, "jump", 0, 150, inn);
  r.tw("hem", 0, 300);
  const y = r.m.y;
  r.jump(260);
  yield r.tw("y", 0, 60 + y * 3);
  r.to(pose({ oL: 1.7, oR: 1.7, ear: 1.3, sy: 0.9 }));
  yield go(r, clamp(a + 210 * d, r.lo, r.hi), { v: 340, rate: 26, lean: 14, ear: -0.8, oL: 1.6, oR: 1.6 });
  r.to({ gx: -7 * d, sy: 0.82, lx: 5, rx: -5 });
  yield* tremble(r, 12);
  // It only laughs. It is a vegetable.
  for (let i = 0; i < 4; i++) {
    yield slide(r, p, "jump", 10, 90);
    yield slide(r, p, "jump", 0, 90);
  }
  r.to({ oL: 0.5, oR: 0.5, lx: 0, rx: 0, sy: 1 });
  yield r.w8(700);
  yield go(r, clamp(p.x + 62 * d, r.lo, r.hi), { v: 70 });
  // Blows out the candle.
  r.to({ b: 9 * d, sy: 1.08, gx: -6 * d });
  yield r.w8(400);
  r.to({ b: -13 * d, sy: 0.92 });
  r.fx("gust", { x: 60 - 34 * d, y: 92, vx: -160 * d, s: 0.6, life: 0.4 });
  yield r.w8(140);
  p.lit = 0;
  r.fx("steam", { x: 60 - 62 * d, y: 60, vy: -26, sway: 4, s: 1, life: 1.2 });
  r.to(pose({ oL: 0.6, oR: 0.6 }));
  yield r.w8(900);
  p.leave(r);
  yield r.w8(400);
};
