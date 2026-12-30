// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What Tab wears when the user has chosen something, and how it changes. What it does in it is in stories.js.

// A path in the coordinates of the sheet, read once, that bends with the sheet when it is drawn. M L H V Q C Z, all absolute.
function cut(d) {
  let x = 0,
    y = 0;
  return (d.match(/[MLQCZHV][^MLQCZHV]*/g) || []).map((s) => {
    let c = s[0],
      n = (s.slice(1).match(/-?[\d.]+/g) || []).map(Number);
    if (c === "H") [c, n] = ["L", [n[0], y]];
    if (c === "V") [c, n] = ["L", [x, n[0]]];
    if (n.length) [x, y] = n.slice(-2);
    return [c, n];
  });
}
function drape(W, shape) {
  let d = "";
  for (const [c, n] of shape) {
    d += c;
    for (let i = 0; i < n.length; i += 2) {
      const [x, y] = W(n[i], n[i + 1]);
      d += (i ? " " : "") + x.toFixed(2) + " " + y.toFixed(2);
    }
  }
  return d;
}

// ---- hats ----

// The one on the forehead of the pharaoh. It sees everything, and it has an opinion. up: how far it has risen. look: where to.
// hiss: its tongue. nap: it hangs over the edge. wide: its hood. g: where all of that is going. own: seconds during which somebody
// else says so, see charms().
const COBRA = { t: 0, up: 0, look: 0, hiss: 0, nap: 0, wide: 1, g: { up: 0, look: 0, hiss: 0, nap: 0, wide: 1 }, own: 0, next: 2, flick: 0 };
function charms(o, s = 1.5) {
  Object.assign(COBRA.g, o);
  COBRA.own = s;
}
function cobraLives(r, dt) {
  const c = COBRA,
    q = c.g;
  c.t += dt;
  c.own -= dt;
  if (c.own <= 0) {
    // Whoever comes near is looked at from above.
    const near = r.actors.find((a) => a instanceof Critter && !a.gone && Math.abs(a.x - r.m.x) < 130 && a.y < r.fl + 130),
      asleep = r.v.oL < 0.12 && r.v.oR < 0.12 && !r.g.c;
    c.next -= dt;
    if (c.next < 0) {
      c.next = rnd(2.2, 6);
      q.look = asleep ? 0 : pick([-1, 0, 0, 1]);
      if (!asleep && Math.random() < 0.45) c.flick = 0.32;
    }
    q.up = near ? 0.7 : 0;
    if (near) q.look = Math.sign(near.x - r.m.x) || 1;
    q.nap = asleep ? 1 : 0;
    q.wide = near ? 1.25 : 1;
    c.flick -= dt;
    q.hiss = c.flick > 0 ? 1 : 0;
  }
  let on = false;
  for (const k in q) {
    c[k] = nears(c[k], q[k], k === "hiss" ? 26 : 8, dt);
    if (Math.abs(c[k] - q[k]) > 0.01) on = true;
    else c[k] = q[k];
  }
  return on;
}
function drawCobra(g, x, y, q = 0) {
  const c = COBRA,
    t = c.t,
    up = 21 + c.up * 11 - c.nap * 12,
    s = Math.sin(t * 1.7) * 1.4 * (1 - c.nap) + c.look * 3 + q * 0.3 + c.nap * 9,
    hx = x + s,
    hy = y - up,
    w = (7 + c.up * 1.4) * c.wide * (1 - c.nap * 0.35),
    neck = `M${f1(x)} ${f1(y + 3)}Q${f1(x - 5)} ${f1(y - up * 0.3)} ${f1(x + s * 0.3)} ${f1(y - up * 0.5)}T${f1(hx)} ${f1(hy)}`;
  g.path(neck, "", "#1f6b4c", 7.6, 1);
  g.path(neck, "", "#46b184", 5, 1);
  g.save();
  g.move(hx, hy);
  g.turn(s * 2 + c.nap * 70, 0, 8);
  solid(g, `M0 -7C${f1(w * 0.8)} -6.6 ${f1(w)} -1.6 ${f1(w)} 2.4C${f1(w)} 6.4 3.4 10 0 11.4C-3.4 10 ${f1(-w)} 6.4 ${f1(-w)} 2.4C${f1(-w)} -1.6 ${f1(-w * 0.8)} -6.6 0 -7Z`, "#46b184", 2, 0.9);
  g.path(`M0 3.4C${f1(w * 0.42)} 3.4 ${f1(w * 0.42)} 7.4 0 9.4C${f1(-w * 0.42)} 7.4 ${f1(-w * 0.42)} 3.4 0 3.4Z`, "#ffe08a", "", 0, 1);
  const e = clamp(c.look, -1, 1) * 1.2,
    shut = c.nap > 0.5 || Math.sin(t * 0.9) > 0.985;
  if (c.hiss > 0.05) g.path(`M${f1(e)} 0.6V${f1(0.6 + 6 * c.hiss)}L${f1(e - 2)} ${f1(0.6 + 9 * c.hiss)}M${f1(e)} ${f1(0.6 + 6 * c.hiss)}L${f1(e + 2)} ${f1(0.6 + 9 * c.hiss)}`, "", "#d8394f", 1.3, 1);
  for (const u of [-2.6, 2.6])
    if (shut) g.path(`M${f1(u + e - 1.3)} -1.6H${f1(u + e + 1.3)}`, "", INK, 1.2, 1);
    else {
      g.oval(u + e, -1.8, 1.4, 1.8, INK, "", 0, 1);
      g.oval(u + e + 0.4, -2.5, 0.5, 0.6, WH, "", 0, 1);
    }
  g.restore();
}
// The cloth at both sides of the face. It belongs to the hat, and goes with it, but it hangs where the sheet has its sides.
const LAPPETS = [cut("M35 31Q26 37 22 52Q16 70 16.4 92Q17 97 22 97H31Q35 96 34 91Q31 74 33.6 58Q34 48 42 41Z"), cut("M57 30Q74 40 95 60Q101 74 102.4 92Q102 97 97 97H88.6Q85 96 86 91Q88.6 78 86.4 68Q72 56 54 45Z")],
  LAPSTRIPES = cut("M8 48Q24 42 40 47M8 58Q22 52 38 57M8 68Q22 62 38 67M8 78Q22 72 38 77M8 88Q22 82 38 87M60 26Q64 38 57 52M72 32Q75 44 68 58M84 40Q86 54 79 66M98 50Q95 62 82 72M78 82Q92 72 108 77M78 92Q92 82 108 87");
function lappets(r, g, W) {
  const h = r.hat;
  if (h.kind !== "nemes" || h.at < 0.05 || h.up > 30) return;
  g.save();
  g.move(0, h.y * 0.4 - h.up);
  for (const p of LAPPETS) {
    const d = drape(W, p);
    solid(g, d, "#f0c04a", 2.4, 0.9 * h.at);
    g.save();
    g.clip(d);
    g.path(drape(W, LAPSTRIPES), "", "#3f66b8", 4, h.at);
    g.restore();
    g.path(d, "", "#8f6a22", 1.6, h.at);
  }
  g.restore();
}
Object.assign(HATS, {
  cowboy(g, x) {
    const t = x * 0.3,
      u = f1(x * 0.14);
    g.path(`M-16 -5L${f1(-13 + t)} -25Q${f1(-12 + t)} -28 ${f1(-8 + t)} -28H${f1(11 + t)}Q${f1(15 + t)} -28 ${f1(16 + t)} -25L19 -5Z`, "#34313a", "#131118", 1.7, 1);
    g.path(`M${f1(-11 + t)} -25.6Q${f1(1 + t)} -21 ${f1(14 + t)} -25.6`, "", "#211f27", 2.4, 1);
    // Dust, sweat, and one hole that it does not talk about.
    g.path(`M${f1(-12 + t)} -20Q${f1(-7 + t)} -22 ${f1(-6 + t)} -17Q${f1(-10 + t)} -14 ${f1(-12 + t)} -20ZM${f1(6 + t)} -24Q${f1(12 + t)} -25 ${f1(12 + t)} -20Q${f1(7 + t)} -18 ${f1(6 + t)} -24Z`, "#6f6a70", "", 0, 0.5);
    g.oval(3 + t, -17, 1.5, 1.7, "#131118", "#5d5963", 0.8, 1);
    // Small plates of silver all round.
    g.path("M-16.6 -11.5Q1 -7 18.4 -11.5L19 -5Q1 -1 -16 -5Z", "#7d5230", "", 0, 1);
    for (const [p, y] of [[-12, -7.4], [-4, -6], [5, -6], [14, -7.4]]) g.oval(p, y, 2.5, 2.1, "#dfe4ee", "#5c6480", 0.9, 1);
    g.path(`M-37 ${f1(-3 - x * 0.12)}Q-34 -6 -20 -5.4Q1 -2 22 -5.4Q36 -6 39 ${f1(-3 + x * 0.12)}Q37 3 22 4Q1 7 -20 4Q-35 3 -37 ${f1(-3 - x * 0.12)}Z`, "#3d3944", "#131118", 1.7, 1);
    g.path(`M-31 ${u}Q1 5 33 ${u}`, "", "#5d5963", 1.7, 0.8);
    g.path("M-30 1.4Q-24 -0.6 -19 2.4M20 2.6Q26 0 31 1.2", "", "#8b8588", 1.6, 0.55);
  },
  bow(g, x) {
    const [a, b, c] = tailOf(x),
      q = a * 0.5;
    for (const s of [-1, 1]) {
      const e = (s > 0 ? b : c) * 0.55;
      g.path(`M${2 * s} 0Q${f1(9 * s + q * 0.4)} 8 ${f1(6 * s + e)} 17L${f1(12 * s + e)} 13L${f1(15 * s + e)} 17Q${f1(15 * s + q * 0.4)} 6 ${4 * s} -4Z`, "#ff5f9e", "#d63a7c", 1.4, 1);
    }
    for (const s of [-1, 1]) {
      g.path(`M0 -5C${6 * s} -19 ${23 * s} ${f1(-23 + q * s * 0.4)} ${25 * s} -11C${27 * s} 0 ${23 * s} 9 ${17 * s} 8C${11 * s} 8 ${5 * s} 2 0 -5Z`, "#ff7fb4", "#d63a7c", 1.6, 1);
      g.path(`M${3 * s} -5Q${12 * s} -8 ${18 * s} -14M${3 * s} -3.6Q${12 * s} -1 ${17 * s} 3`, "", "#e84f8e", 1.8, 1);
    }
    g.path("M-5 -9Q0 -11.5 5 -9Q7 -4 5 1Q0 3.4 -5 1Q-7 -4 -5 -9Z", "#ff5f9e", "#d63a7c", 1.4, 1);
    g.path("M-2.6 -7.4Q0 -8.6 2 -7.8", "", "#ffc2dc", 1.5, 1);
  },
  cap(g, x) {
    g.path(`M-21 -3C-24 -15 -10 ${f1(-21 + x * 0.1)} 6 -20C20 -19 24 -10 22 -3Z`, "#8d8f7c", "#5f6152", 1.6, 1);
    g.path("M-13 -17L-15 -4M-2 -20L-4 -3M9 -20L8 -3M-21 -9Q0 -14 22 -10", "", "#74766a", 1.2, 0.9);
    g.oval(1, -20, 2.6, 1.8, "#6b6d5e", "#5f6152", 0.8, 1);
    g.path("M-22 -4C-32 -3 -35 2 -31 4C-18 -1 8 -1 23 -2L22 -6C8 -5 -10 -6 -22 -4Z", "#75776a", "#5f6152", 1.5, 1);
  },
  bun(g, x) {
    const q = x * 0.35;
    // Two knitting needles through it.
    g.path(`M${f1(-15 + q)} -33L${f1(20 + q)} -15M${f1(21 + q)} -35L${f1(-12 + q)} -14`, "", "#c98a4b", 2.6, 1);
    g.oval(-15.5 + q, -33.4, 2.6, 2.6, "#ff8fa6", "#c9546e", 0.8, 1);
    g.oval(21.5 + q, -35.4, 2.6, 2.6, "#ff8fa6", "#c9546e", 0.8, 1);
    g.oval(3 + q, -23, 13, 11.5, "#e3e5ee", "#a5a9bf", 1.6, 1);
    g.path(`M${f1(-5 + q)} -27Q${f1(3 + q)} -34 ${f1(11 + q)} -26M${f1(-3 + q)} -21Q${f1(4 + q)} -28 ${f1(10 + q)} -19`, "", "#bfc3d6", 1.5, 1);
    g.path("M-21 8C-27 2 -25 -8 -17 -9C-16 -16 -6 -18 0 -14C6 -18 17 -16 19 -9C27 -8 29 1 22 5C15 8 14 0 9 1C4 4 -2 4 -6 1C-12 0 -13 10 -21 8Z", "#e3e5ee", "#a5a9bf", 1.6, 1);
    g.path("M-17 -2Q-14 -9 -8 -8M0 -8Q6 -10 11 -6M-21 3Q-19 -1 -16 0", "", "#bfc3d6", 1.5, 1);
  },
  headset(g, x) {
    g.path(`M-21 22C-24 -14 ${f1(-8 + x * 0.2)} -13 12 -13C34 -13 40 2 43 22`, "", "#23263a", 6.4, 1);
    g.path(`M-19 8C-18 -11 ${f1(-6 + x * 0.2)} -11 12 -11C29 -11 36 -2 39 8`, "", "#4a5078", 2, 1);
    for (const s of [0, 1]) {
      const u = s ? 45 : -22;
      g.path(`M${u - 6} 18Q${u - 7} 14 ${u - 2} 14H${u + 3}Q${u + 7} 14 ${u + 6} 18V33Q${u + 7} 37 ${u + 3} 37H${u - 2}Q${u - 7} 37 ${u - 6} 33Z`, "#2d3150", "#171a2b", 1.4, 1);
      g.path(`M${u} 19V32`, "", "#5fe0b0", 2.4, 1);
    }
  },
  wizard(g, x) {
    // It is made of cloth: first it bends in the middle, and the tip comes after that.
    const [a, , c] = tailOf(x),
      tx = 10 + clamp(c, -26, 26) * 1.2,
      ty = Math.abs(c) * 0.16;
    g.path(`M-17 -3C-12 -22 ${f1(-6 + a * 0.45)} -40 ${f1(tx)} ${f1(-56 + ty)}C${f1(tx + 3)} ${f1(-50 + ty)} ${f1(tx + 5)} ${f1(-50 + ty)} ${f1(tx + 9)} ${f1(-47 + ty)}C${f1(9 + a * 0.8 + c * 0.3)} -38 16 -20 19 -4Z`, "#4a4fc4", "#2f3390", 1.8, 1);
    g.path("M-8 -15L-5.6 -11.4L-1.4 -11.2L-4 -7.8L-3 -3.8L-7 -5.4L-10.4 -3L-10.4 -7.2L-13.6 -9.8L-9.6 -11Z", "#ffd84d", "", 0, 1);
    g.oval(4 + a * 0.3, -27, 4.6, 4.6, "#ffe9a0", "", 0, 1);
    g.oval(6 + a * 0.3, -28.4, 4, 4, "#4a4fc4", "", 0, 1);
    g.oval(11, -12, 1.7, 1.7, "#ffd84d", "", 0, 1);
    g.oval(3 + a * 0.5 + c * 0.1, -39, 1.4, 1.4, "#ffd84d", "", 0, 1);
    g.path("M-32 -1C-22 -9 22 -10 34 -2C24 7 -20 8 -32 -1Z", "#5a60dc", "#2f3390", 1.8, 1);
    g.path("M-17 -4.4Q1 -9 19 -5", "", "#ffd84d", 3, 1);
  },
  pirate(g, x, front = 1) {
    const q = x * 0.2;
    g.path(`M-33 2C-31 -12 -19 ${f1(-27 + q)} 1 -29C21 ${f1(-27 - q)} 33 -12 35 1C24 -5 14 -4 1 -4C-12 -4 -22 -4 -33 2Z`, "#2b2740", "#15121f", 1.8, 1);
    g.path(`M-31 -1C-28 -13 -17 ${f1(-24 + q)} 1 -26C19 ${f1(-24 - q)} 30 -13 33 -2`, "", "#f0c04a", 2, 1);
    if (front < 0.02) return;
    g.oval(1, -16, 5.6, 5.2, "#f3f0e6", "", 0, front);
    g.path("M-2 -13H4V-9.6H-2Z", "#f3f0e6", "", 0, front);
    g.oval(-1.2, -16, 1.5, 1.8, "#2b2740", "", 0, front);
    g.oval(3.2, -16, 1.5, 1.8, "#2b2740", "", 0, front);
    g.path("M-8 -9L10 -21M-8 -21L10 -9", "", "#f3f0e6", 1.8, 0.95 * front);
  },
  antenna(g, x) {
    // A wire: it whips.
    const [a, b] = tailOf(x);
    g.path(`M0 -8Q${f1(a * 0.45)} -18 ${f1(b)} -26`, "", "#9aa3c4", 2.4, 1);
    g.oval(b, -28, 4, 4, "#ff5f6f", "#b92f4d", 1.2, 1);
    g.oval(b - 1.2, -29.4, 1.2, 1.2, WH, "", 0, 0.9);
  },
  toque(g, x) {
    const t = tailOf(x),
      q = t[0] * 0.5,
      p = t[1] * 0.55;
    g.path(`M-16 -8C-28 ${f1(-12 + q * 0.2)} ${f1(-27 + q)} -32 ${f1(-13 + q)} -30C${f1(-10 + p)} -42 ${f1(10 + p)} -43 ${f1(13 + q)} -32C${f1(27 + q)} -35 31 -14 17 -8Z`, WH, "#b9c5ff", 1.8, 1);
    g.path(`M-7 -9Q-9 -18 ${f1(-8 + q * 0.5)} -24M3 -9Q3 -18 ${f1(4 + q * 0.6)} -27M11 -9Q14 -16 ${f1(14 + q * 0.5)} -22`, "", "#d5dcfb", 2, 1);
    g.path("M-17 -10Q0 -5 18 -10L17 2Q0 7 -16 2Z", "#f6f8ff", "#b9c5ff", 1.6, 1);
  },
  // A deerstalker: a peak in front and one behind, and the flaps for the ears tied up on top.
  tweed(g, x) {
    const q = x * 0.25;
    solid(g, "M20 -7C31 -7.6 38 -3 40.6 4.6C32 1.6 22 1.8 8 2.4Z", "#a5774b", 2.4, 0.9);
    solid(g, "M-18 -7C-30 -8 -39 -3 -42.6 6.4C-33 2.2 -21 2 -6 2.4Z", "#a5774b", 2.4, 0.9);
    const crown = "M-22.4 -1.4C-25 -17 -14 -30 1 -30C16 -30 27 -17 24.4 -1.4Q1 4.6 -22.4 -1.4Z";
    solid(g, crown, "#bd8f5e", 5, 0.9);
    // A few checks are enough to see what it is made of.
    g.save();
    g.clip(crown);
    g.path("M-11.4 3C-12.6 -10 -8 -22 0 -31M13.4 3C14.6 -10 10 -22 2 -31M-26 -11Q1 -6 28 -11", "", "#94673f", 1.7, 0.6);
    g.restore();
    g.path("M-22 -1.2Q1 4.8 24 -1.2", "", "#94673f", 2.6, 1);
    solid(g, `M1 -29.6Q${f1(-5 + q * 0.6)} -37 ${f1(-9 + q)} -33.4Q${f1(-10 + q)} -28.4 1 -29ZM1 -29.6Q${f1(7 + q * 0.6)} -37 ${f1(11 + q)} -33.4Q${f1(12 + q)} -28.4 1 -29Z`, "#a5774b", 1.6, 0.9);
  },
  // Not a hat at all. Combed back with a great deal of something out of a small tin.
  slick(g, x) {
    const q = x * 0.35;
    solid(g, `M-20.6 15C-25 6 -26 -5 -19 -11.4C-12 -18.6 ${f1(-1 + q * 0.4)} -19.6 ${f1(9 + q)} -18.4C${f1(18 + q)} -17.4 24.4 -12 25.4 -4.6C25.6 -1.6 23 0.6 19.6 0.2C11 -4.4 -2 -4.8 -11.4 -0.8C-14.6 3 -16 10.4 -16.8 15.4Q-18.6 17.4 -20.6 15Z`, "#40302c", 3, 0.9);
    g.path(`M-19.6 6C-20.4 -4 -14 -10.6 ${f1(-1 + q * 0.4)} -11.8Q${f1(11 + q * 0.6)} -12.8 20.6 -5.4M-15.6 -1C-12 -6.6 -4 -8.4 4 -8.2Q13 -7.8 19 -3.4M-14.6 -11.8Q-6 -16 ${f1(6 + q)} -15`, "", "#251917", 1.3, 0.85);
    // It has cost something, so it shines.
    g.path(`M-9.4 -13.4Q-2 -15.8 ${f1(5 + q * 0.8)} -14.6`, "", "#a58a7e", 2.4, 0.85);
  },
  // From one shoulder to the other: with that on it everybody can see who gives the orders.
  galea(g, x) {
    // Horsehair. Its ends come after the rest of it.
    const t = tailOf(x),
      q = t[0] * 0.42,
      P = (a, r2) => `${f1(1 + Math.cos(a) * r2 * 1.02 + mix(q, t[2] * 0.5, clamp((r2 - 24) / 17, 0, 1)) * Math.sin(-a) * (r2 / 46))} ${f1(-9 + Math.sin(a) * r2)}`;
    let brush = "";
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      brush += `${i ? "L" : "M"}${P(a, i % 2 ? 41.4 : 38.6)}`;
    }
    solid(g, `${brush}L${P(0, 24)}Q${f1(20 + q * 0.3)} -32 ${f1(1 + q * 0.4)} -32Q${f1(-18 + q * 0.3)} -32 ${P(Math.PI, 24)}Z`, "#c33b46", 3, 0.9);
    let hair = "";
    for (let i = 1; i < 12; i++) hair += `M${P(Math.PI + (i / 12) * Math.PI, 27)}L${P(Math.PI + (i / 12) * Math.PI, 37)}`;
    g.path(hair, "", "#8f2431", 1.3, 0.8);
    solid(g, "M-21 -2C-22 -20 -12 -29.4 1 -29.4C14 -29.4 24 -20 23 -2Q1 3 -21 -2Z", "#b9c0cc", 5, 0.9);
    g.path("M-13 -20Q-8 -26 -1 -26.6", "", WH, 2.4, 0.8);
    g.path("M1 -29V-6", "", "#8d95a6", 1.6, 0.9);
    solid(g, "M-25 -4.4Q1 1.6 27 -4.4L27.6 1.4Q1 8.4 -25.6 1.4Z", "#d3a94f", 1.8, 0.9);
    for (const u of [-18, -6, 8, 20]) g.oval(u, 0.6 - Math.abs(u - 1) * 0.05, 1.3, 1.3, "#8f6a22", "", 0, 1);
  },
  // Olive leaves on a bald head, and what is left of its hair below them.
  curls(g, x) {
    const q = x * 0.24;
    for (const [s, u, v, k] of [[-1, -19.6, 15, 1], [1, 23, 10, 0.86]]) {
      const X = (n) => f1(u + n * s * k + q * 0.4),
        Y = (n) => f1(v + n * k);
      solid(g, `M${X(1)} ${Y(9)}C${X(7)} ${Y(9.6)} ${X(9)} ${Y(4)} ${X(6.4)} ${Y(1)}C${X(9)} ${Y(-3)} ${X(5)} ${Y(-7.6)} ${X(1)} ${Y(-6)}C${X(-3)} ${Y(-8)} ${X(-7)} ${Y(-5)} ${X(-5)} ${Y(-1)}C${X(-7)} ${Y(3)} ${X(-3)} ${Y(9)} ${X(1)} ${Y(9)}Z`, "#eceef6", 2, 0.9);
      g.path(`M${X(1)} ${Y(5.4)}Q${X(5)} ${Y(4.4)} ${X(3)} ${Y(1)}M${X(3.6)} ${Y(-2)}Q${X(2)} ${Y(-5)} ${X(-1.6)} ${Y(-2.6)}`, "", "#aeb2c6", 1.3, 1);
    }
    const at = (p) => [mix(-20, 25, p) + q * 0.4, 9 - 34 * p * (1 - p) * 0.42 - p * 5],
      [ax, ay] = at(0),
      [bx, by] = at(1),
      [mx, my] = at(0.5);
    g.path(`M${f1(ax)} ${f1(ay)}Q${f1(mx)} ${f1(2 * my - (ay + by) / 2)} ${f1(bx)} ${f1(by)}`, "", "#5b7a3c", 2.4, 1);
    // They grow towards the front, from both sides.
    for (let i = 0; i < 9; i++) {
      const p = (i + 0.4) / 9,
        [lx, ly] = at(p),
        s = p < 0.5 ? 1 : -1,
        up = i % 2 ? 1 : -1;
      g.save();
      g.move(lx, ly);
      g.turn(-up * 34 * s + q * (up > 0 ? 1.6 : 0.5), 0, 0);
      g.path(`M0 0Q${4 * s} -4.4 ${10.4 * s} -1Q${5 * s} 3 0 0Z`, i % 3 ? "#8fae58" : "#a5bf6c", "#5b7a3c", 1.1, 1);
      g.restore();
    }
    for (const p of [0.34, 0.66]) knob(g, at(p)[0], at(p)[1] + 2.4, 2, 2.2, "#6f7a3a", 0.8, 0.7);
  },
  // Laurel, but of gold. What it covers is nobody's business.
  laurel(g, x) {
    const q = x * 0.3;
    // Two ribbons at the back of its head.
    const t = tailOf(x);
    for (const k of [1, 0]) ribbon(g, -17, 6 + k * 2, t, -1.3 + 0.6 * k, 6.6 + k, [4, 5, 5.4, 5.2, 4.6], ["#8d4aa3", "#5a2a6e"], streamsAt, k);
    // Combed forward, all of it.
    solid(g, "M-20 4C-22 -5 -13 -12 1 -12C15 -12 24 -5 22 4Q19 9 16.4 3.4Q13 9.6 9.4 3.6Q6 9.8 2.4 3.6Q-1.6 9.8 -5 3.6Q-9 9.4 -12.4 3.4Q-16 9 -20 4Z", "#7d6a5c", 2, 0.9);
    g.path("M-15 -4Q-13 0 -14 3M-7 -7Q-5 -2 -6 3M2 -8Q3 -3 2 3M10 -7Q10 -2 9.6 3M17 -4Q17 0 16.6 3", "", "#5b4b40", 1.2, 0.8);
    const at = (s, p) => [1 + s * mix(23.5, 3.2, p) + q * p * 0.4, 5 - 19 * Math.sin(p * 1.45)];
    for (const s of [-1, 1]) {
      const [ax, ay] = at(s, 0),
        [bx, by] = at(s, 1),
        [mx, my] = at(s, 0.5);
      g.path(`M${f1(ax)} ${f1(ay)}Q${f1(2 * mx - (ax + bx) / 2)} ${f1(2 * my - (ay + by) / 2)} ${f1(bx)} ${f1(by)}`, "", "#a9782a", 2.6, 1);
      for (let i = 0; i < 6; i++) {
        const p = (i + 0.2) / 6,
          [lx, ly] = at(s, p),
          [nx, ny] = at(s, p + 0.1),
          w = (Math.atan2(ny - ly, nx - lx) * 180) / Math.PI,
          up = i % 2 ? 1 : -1;
        g.save();
        g.move(lx, ly);
        g.turn(w + up * s * 30 + q * (up > 0 ? 0.8 : 0.2), 0, 0);
        g.path("M-1 0Q5 -5.6 13 -0.6Q5.6 4.4 -1 0Z", i % 3 ? "#f0c04a" : "#ffdc7c", "#a9782a", 1.2, 1);
        g.path("M1 -0.2L9 -0.6", "", "#c9962f", 0.9, 0.8);
        g.restore();
      }
    }
  },
  // Hair like weather, and round it what makes a god of it.
  olympus(g, x, front = 1) {
    const q = x * 0.4,
      F = "#eef1fb";
    for (const s of [-1, 1]) {
      const X = (n) => f1(1 + s * n + q * 0.5),
        X2 = (n) => f1(1 + s * n + q * 1.1);
      solid(g, `M${X(12)} -6C${X(24)} -12 ${X(33)} -4 ${X(31)} 5C${X2(38)} 9 ${X2(37)} 19 ${X2(31)} 21C${X2(33)} 28 ${X2(25)} 32 ${X2(20)} 27C${X2(23)} 22 ${X2(19)} 17 ${X(23)} 12C${X(17)} 9 ${X(20)} 3 ${X(12)} 2Z`, F, 2.4, 0.9);
      g.path(`M${X(20)} -3Q${X(28)} -2 ${X(25)} 5M${X(26)} 9Q${X2(33)} 11 ${X2(28)} 17M${X2(28)} 22Q${X2(28)} 27 ${X2(23)} 26`, "", "#c6cee8", 1.7, 1);
    }
    solid(g, `M-23 2C-31 -4 -28 -16 -19 -15C-20 -25 ${f1(-7 + q)} -30 ${f1(-1 + q)} -24C${f1(6 + q)} -32 ${f1(20 + q)} -27 20 -17C30 -17 32 -4 25 2Q1 8 -23 2Z`, F, 3.4, 0.9);
    g.path(`M-20 -9Q-14 -15 -9 -10M${f1(-7 + q * 0.6)} -20Q${f1(1 + q * 0.6)} -23 ${f1(3 + q * 0.6)} -16M${f1(9 + q * 0.6)} -21Q${f1(17 + q * 0.6)} -21 ${f1(15 + q * 0.6)} -13`, "", "#c6cee8", 1.8, 1);
    // A band of gold. The thing in front is a warning.
    solid(g, "M-25 -4.6Q1 2.4 27 -4.6L27.4 0.8Q1 8 -25.4 0.8Z", "#f0c04a", 1.8, 0.9);
    g.path("M-20 -2Q1 3.6 22 -2", "", "#ffe9a0", 1.2, 0.9);
    if (front > 0.02) g.path("M4.6 -13L-6.4 0.4H-0.6L-3.4 10L8.8 -3.6H2.4L7.4 -13Z", "#ffe37c", "#a9782a", 1.7, front);
  },
  // A cloth with stripes, and somebody on its forehead that has a will of its own, see COBRA.
  nemes(g, x, front = 1) {
    const q = x * 0.5,
      B = "#3f66b8",
      Y = "#f0c04a";
    // The rest of it hangs down at the sides, see lappets().
    for (const s of [-1, 1]) {
      const X = (n, k = 1) => f1(1 + s * n + q * k * 0.4);
      solid(g, `M${X(17, 0)} -8C${X(27, 0)} -5 ${X(31, 0.4)} 4 ${X(31, 0.8)} 13H${X(20, 0.8)}Q${X(20, 0.4)} 6 ${X(15, 0)} 2Z`, Y, 2, 0.9);
      g.path(`M${X(20, 0.1)} 1.4Q${X(26, 0.2)} -1 ${X(29.6, 0.4)} 1.6M${X(20.4, 0.6)} 9Q${X(26, 0.6)} 6.6 ${X(31, 0.7)} 9`, "", B, 3, 1);
      g.path(`M${X(17, 0)} -8C${X(27, 0)} -5 ${X(31, 0.4)} 4 ${X(31, 0.8)} 13H${X(20, 0.8)}Q${X(20, 0.4)} 6 ${X(15, 0)} 2Z`, "", "#8f6a22", 1.5, 1);
    }
    const top = `M-23 3C-30 -14 -17 -27 1 -27C19 -27 32 -14 25 3Q1 10 -23 3Z`;
    solid(g, top, Y, 4, 0.9);
    g.save();
    g.clip(top);
    g.path("M-13 6C-22 -8 -15 -22 -7 -30M-4.6 6C-9 -8 -6 -20 -2.4 -30M6.6 6C11 -8 8 -20 4.4 -30M15 6C24 -8 17 -22 9 -30M-22 6C-33 -6 -27 -20 -16 -28M24 6C35 -6 29 -20 18 -28", "", B, 3.6, 1);
    g.restore();
    g.path(top, "", "#8f6a22", 1.6, 1);
    solid(g, "M-24.6 -1.6Q1 6 26.6 -1.6L26.8 4.4Q1 12 -24.8 4.4Z", "#ffd35c", 1.8, 0.9);
    g.path("M-20 3Q1 8.6 22 3", "", "#a9782a", 1.2, 0.8);
    // It looks to the front, always.
    if (front < 0.02) return;
    g.save();
    g.move(1, 3);
    g.size(front, 1);
    drawCobra(g, 0, 0, q);
    g.restore();
  },
  // A square, because everything in it has corners.
  tocco(g, x) {
    const q = clamp(x, -18, 18);
    solid(g, "M-17.6 -13L-16.4 1.6Q1 8 18.4 1.6L19.6 -13Z", "#2f3558", 3, 0.9);
    solid(g, "M-35 -14.4L-1 -26.4Q1 -27 3 -26.4L37 -14.4Q38.4 -13.6 37 -12.8L3 -1.4Q1 -0.8 -1 -1.4L-35 -12.8Q-36.4 -13.6 -35 -14.4Z", "#3b4270", 2.2, 0.9);
    g.path("M-28 -14.8L1 -24.6L18 -19", "", "#6470ab", 1.4, 0.8);
    // The tassel goes where it wants.
    const t = tailOf(x),
      cord = [[1, -14], [15, -15.6], [28 + q * 0.06, -13.4]];
    let [px, py] = cord[2];
    for (let i = 0; i < 3; i++) {
      const w = clamp(t[i] * 0.1, -2.6, 2.6),
        l = Math.hypot(0.15 + w, 1);
      px += ((0.15 + w) / l) * 4.6;
      py += (1 / l) * 4.6;
      cord.push([px, py]);
    }
    g.path(curveOf(cord), "", "#a9782a", 3.2, 1);
    g.path(curveOf(cord), "", "#f0c04a", 1.8, 1);
    ribbon(g, px, py - 0.6, t.slice(2).concat(t[3]), 0.05, 5, [4.6, 6.4, 8.4], ["#f0c04a", "#8f6a22"], 0);
    g.oval(1, -14, 2.6, 2, "#f0c04a", "#a9782a", 1, 1);
  },
  band(g, x) {
    // The ends of the band fly behind.
    const t = tailOf(x).map((q) => -Math.abs(q) * 0.4 + q * 1.1 - 7);
    for (const k of [1, 0]) ribbon(g, -18, 16 + k * 2, t, -1.2 + 0.5 * k, 7.6 + k, [5, 6.6, 7, 6.6, 5.4], ["#d8394f", "#9c2236"], streamsAt, k);
  },
});

// Headphones do not sit on a head, they hold on to it. Both cups stay at its sides, whatever becomes of those, and the band goes
// over what is between them. BAND, SHINE: along the plain sheet. CUPS: their middles.
const BAND = [[27.3, 58.4], [20, 23], [36, 22.1], [55.8, 19.6], [77.6, 17], [85.4, 31.1], [90.9, 50.6]],
  SHINE = [[27.6, 44.3], [26.3, 25.3], [38.2, 23.8], [56.1, 21.6], [73, 19.6], [81, 27.6], [85.2, 37.2]],
  CUPS = [[26.7, 61.5], [93.2, 53.3]];
function headsetOn(r, g, W, c, on) {
  const h = r.hat,
    s = c < 0 ? -1 : 1,
    a = (r.m.spin * Math.PI) / 180,
    // The band has a little play. The cups have none.
    line = (list) => {
      const p = list.map(([x, y], i) => {
        const free = i > 0 && i < 6 ? 1 : 0,
          [u, v] = W(x, y);
        return f1(u + free * clamp(h.x * 0.14, -3, 3)) + " " + f1(v + free * clamp(h.y * 0.3, -5, 1));
      });
      return `M${p[0]}C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[6]}`;
    },
    [mx, my] = W(60, 44);
  g.save();
  g.move(-h.up * Math.sin(a), -h.up * Math.cos(a) - (1 - on) * 26);
  g.move(mx, my);
  g.size(on, on);
  g.move(-mx, -my);
  g.lit(1);
  g.path(line(BAND), "", "#23263a", 6.4, 1);
  g.path(line(SHINE), "", "#4a5078", 2, 1);
  for (const [x, y] of CUPS) {
    const [u, v] = W(x, y),
      [x1, y1] = W(x, y - 12),
      [x2, y2] = W(x, y + 12);
    g.save();
    g.move(u, v);
    // As its side leans, and a little against each other.
    g.turn((Math.atan2(x1 - x2, y2 - y1) * 180) / Math.PI - 7 * s, 0, 0);
    g.size(0.7 + 0.3 * Math.min(1, Math.abs(c)), 1);
    g.path("M-6 -7.5Q-7 -11.5 -2 -11.5H3Q7 -11.5 6 -7.5V7.5Q7 11.5 3 11.5H-2Q-7 11.5 -6 7.5Z", "#2d3150", "#171a2b", 1.4, 1);
    g.path("M0 -6.5V6.5", "", "#5fe0b0", 2.4, 1);
    g.restore();
  }
  g.lit(0);
  g.restore();
}

// ---- clothes ----

const HAIR = "#26243a"; // of the ninja, see barber.js

// Clothes are not laid on the sheet: where they are, the sheet itself is made of cloth, to its very edge, and its outline is
// the outline of the cloth. ON: which part of the sheet. The regions reach out far over its sides.
const ON = {
    // Up at the shoulders, and down to below the eyes.
    coat: cut("M-12 74L25 77Q32 90 46 93.4Q60 95.6 74 93.4Q88 90 96 77L132 74V132H-12Z"),
    low: cut("M-12 90L24 90Q60 99 96 90L132 90V132H-12Z"),
    left: cut("M-12 74L25 77Q32 89 41 93Q44 102 41 132H-12Z"),
    right: cut("M132 74L96 77Q88 89 79 93Q76 102 79 132H132Z"),
    belt: cut("M-12 101.6Q60 107.6 132 103.4V110Q60 113 -12 108Z"),
    waist: cut("M-12 102Q60 107 132 102V108Q60 112 -12 108Z"),
    hem: cut("M-12 105.6Q60 110 132 105.6V132H-12Z"),
    back: cut("M-12 62Q60 72 132 62V132H-12Z"),
    all: cut("M-12 10H132V132H-12Z"),
    brow: cut("M-12 10H132V66Q60 63 -12 68Z"),
    mask: cut("M-12 92Q60 98 132 91V132H-12Z"),
    tape: cut("M-12 56Q60 49.6 132 55V65Q60 59.6 -12 66Z"),
  },
  // What the sheet looks like where nobody says, as when it is half folded.
  BARE = cut("M35 34H62L92 64L95.5 101Q97 110 88 110H32Q23 110 24.5 101L27 42Q27 34 35 34Z");
// on: where. rim: its outline and its seams. soft: no seam.
const wrap = (on, fill, rim, soft) => ({ on, fill, rim, soft });
function paintCloth(g, W, body, p) {
  const at = drape(W, p.on);
  g.save();
  g.clip(at);
  g.form(body, p.fill, 5, 1, "", 1);
  g.restore();
  if (p.soft) return;
  g.save();
  g.clip(body);
  g.path(at, "", p.rim, 2, 1);
  g.restore();
}
// Cloth that is moved makes folds. The lower Tab sits and the more it leans, the deeper they are; they come a little late.
function folds(r, g, W, dark, pale) {
  const v = r.v,
    q = clamp(r.hat.x, -16, 16),
    low = clamp((1 - v.sy) * 3, 0, 1),
    L = clamp(0.35 + low + Math.max(0, -v.b) * 0.05, 0, 1),
    R = clamp(0.35 + low + Math.max(0, v.b) * 0.05, 0, 1),
    line = (a) => `M${a.map(([x, y]) => W(x, y).map(f1).join(" ")).join("Q").replace(/Q([^Q]*)Q/, "Q$1 ")}`;
  g.path(line([[23, 90], [30 + 3 * L, 98 + q * 0.1], [31 + 9 * L, 95.5]]) + line([[97, 90], [90 - 3 * R, 98 - q * 0.1], [89 - 9 * R, 95.5]]), "", dark, 2.2, 0.3 + 0.35 * Math.max(L, R));
  if (low > 0.15) g.path(line([[28, 102], [60, 107 + low * 2], [92, 102]]), "", dark, 1.8, 0.5 * low);
  if (pale) g.path(line([[27.6, 81], [28.6, 88], [33, 93]]), "", pale, 2, 0.55);
}
// A cloth round the neck: the knot, and two ends that swing.
function scarfEnds(r, g, W, x, y, fill, rim, len = 11) {
  const [u, v] = W(x, y),
    t = r.hat.tail || [0, 0, 0];
  for (const s of [-1, 1]) ribbon(g, u + s, v, t, s, len / 3, [3, 5, 5.6, 5.8], [fill, rim], r.time, s);
  g.oval(u, v, 3.4, 2.9, fill, rim, 1.3, 1);
}
const GLASS_RIM = "#23263a";
// cloth: what it has on, one over the other: a part of the sheet (see wrap), or [path, fill, rim, width]. fold: the colors of
// its folds. back: far behind the sheet. under: below the eyes. over: above them. paper: the color of the sheet. scenes: what only it
// does in this, and how often. flourish: what it does once it has put it on. stiff: how much of a shoulder it can lift in it.
// A long piece of cloth over one shoulder. That is all that it owns.
const TOGA = cut("M-12 50L24 60Q35 70 39 84Q50 94 66 97.6Q88 101 132 99V132H-12Z"),
  TOGA_BACK = cut("M-12 58Q40 60 132 90V132H-12Z");
const SHAWL = cut("M-12 72L25 75Q32 89 46 93Q60 95.4 74 93Q88 89 96 75L132 72V98Q98 100 78 107Q60 112 42 107Q22 100 -12 98Z");
const OUTFIT = {
  season: {},
  none: {},
  cowboy: {
    hat: "cowboy",
    scenes: { duel: 5, lasso: 4, rodeo: 4, bottles: 4, campfire: 4 },
    flourish: "duelist",
    cloth: [
      // A shirt with a wide check, and over it a short waistcoat of leather, open.
      wrap(ON.coat, "#b8553a", "#7a3020"),
      [cut("M50 101V112M70 101V112"), "", "#cc7350", 3.4],
      [cut("M44 102.4Q60 104.6 76 102.4"), "", "#cc7350", 3],
      wrap(ON.left, "#7b553b", "#4a2f1d"),
      wrap(ON.right, "#7b553b", "#4a2f1d"),
      // Its collar.
      [cut("M45 91L60 96.6L52.6 101.6Q46 97 45 91ZM75 91L60 96.6L67.4 101.6Q74 97 75 91Z"), "#cf6a49", "#7a3020", 1.5],
      wrap(ON.belt, "#4e3324", "#2f1d13"),
    ],
    fold: ["#4a2f1d", "#a37a58"],
    rear: [
      wrap(ON.back, "#7b553b", "#4a2f1d"),
      [cut("M60 70V104"), "", "#4a2f1d", 1.8],
      [cut("M28 72Q60 92 92 72"), "", "#94694a", 2.2],
      wrap(ON.belt, "#4e3324", "#2f1d13"),
    ],
    over(r, g, W, eyes, thin) {
      const [bx, by] = W(60, 107.4);
      g.path(`M${f1(bx - 5)} ${f1(by - 3.8)}H${f1(bx + 5)}Q${f1(bx + 6.4)} ${f1(by - 3.8)} ${f1(bx + 6.4)} ${f1(by - 2.4)}V${f1(by + 1.8)}Q${f1(bx + 6.4)} ${f1(by + 3.2)} ${f1(bx + 5)} ${f1(by + 3.2)}H${f1(bx - 5)}Q${f1(bx - 6.4)} ${f1(by + 3.2)} ${f1(bx - 6.4)} ${f1(by + 1.8)}V${f1(by - 2.4)}Q${f1(bx - 6.4)} ${f1(by - 3.8)} ${f1(bx - 5)} ${f1(by - 3.8)}Z`, "#e2b457", "#8a6420", 1.4, 1);
      g.path(`M${f1(bx - 3)} ${f1(by + 0.4)}L${f1(bx)} ${f1(by - 1.8)}L${f1(bx + 3)} ${f1(by + 0.4)}`, "", "#8a6420", 1.3, 1);
      // The holster hangs from the belt by one loop: it swings after every step, and flies up when Tab falls.
      const [hx, hy] = W(95, 104),
        q = lags(r, 0, 20),
        s = Math.sign(thin) || 1,
        lift = clamp(-r.hat.y, 0, 14);
      g.save();
      g.move(hx, hy);
      g.size(s * clamp(Math.abs(thin), 0.3, 1), 1);
      g.turn(clamp(-9 + q * 1.3 * s - lift * 3, -70, 40), 0, 0);
      if (gunIsHome(r)) {
        // As far out as it is being pulled or pushed. Its barrel is behind the leather.
        const up = -27 * (r.m.sunk || 0),
          end = Math.min(11, up + 27);
        g.path(`M-2.4 ${f1(up)}H4V${f1(end)}H-2.4Z`, "#aeb6cf", "#5c6480", 1.3, 1);
        g.save();
        g.move(0, up);
        g.path("M-2.6 2L-3.6 -4Q-9 -6 -11.6 -12.6L-6 -14.6Q-3 -9.6 3.6 -9.2L5 2Z", "#7a4a2a", "#4a2a14", 1.5, 1);
        g.path("M-4 0.6L-4.4 -6L4.6 -6.8L5.2 0.6Z", "#aeb6cf", "#5c6480", 1.3, 1);
        g.path("M-2 -5.6V0M1.4 -6V0", "", "#5c6480", 1, 1);
        g.restore();
      }
      g.path("M-6.4 -1.6Q0 -4 7 -1.6Q8 7 5 13.4Q1 16.4 -2.6 13.6Q-7 7 -6.4 -1.6Z", "#94643e", "#4a2f1d", 1.7, 1);
      g.path("M-5.4 2.2Q0.4 4 6.6 2.2", "", "#c8935f", 1.7, 1);
      g.restore();
    },
  },
  bow: {
    hat: "bow",
    paper: "#ffd3e4",
    scenes: { kiss: 4, ballet: 4, tea: 4, rope: 4 },
    flourish: "curtsy",
    under(r, g, W) {
      for (const x of [33, 87]) {
        const [u, v] = W(x, 93);
        g.oval(u, v, 6, 3.4, "#ff8fb4", "", 0, 0.8);
      }
    },
    edge: "#e07fae",
    skirt: true,
    // A skirt of three layers that is wider than the sheet. Every layer swings a little later than the one above it, and all
    // of them fly up when Tab falls.
    over(r, g, W, eyes, thin) {
      const up = clamp(-r.hat.y, 0, 16),
        n = 7;
      for (const [wide, low, part, c, e, j] of [[53, 107.5, 0.75, "#ff8fbc", "#d9578f", 2], [51, 104.5, 0.5, "#ffb0d0", "#e0619a", 1], [47, 101.5, 0.3, "#ffd0e3", "#ee86b3", 0]]) {
        const q = lags(r, j, 18),
          [x1, y1] = W(23.5, 95),
          [x2, y2] = W(96.5, 95),
          lag = -q * part,
          rise = up * part * 1.3,
          [a, ha] = W(60 - wide, low - rise),
          [b, hb] = W(60 + wide, low - rise),
          L = [a - lag, ha + lag * 0.25],
          R = [b - lag, hb - lag * 0.25];
        let d = `M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + 3.6)} ${f1(x2)} ${f1(y2)}Q${f1(mix(x2, R[0], 0.8))} ${f1(mix(y2, R[1], 0.1))} ${f1(R[0])} ${f1(R[1] - 2)}`;
        for (let k = 0; k < n; k++) {
          const u = (k + 1) / n,
            m = (k + 0.5) / n,
            hang = (z) => Math.sin(z * Math.PI) * 4,
            flow = Math.sin(r.time * 4 + k * 1.3 + wide) * Math.min(1, Math.abs(q) * 0.12);
          d += `Q${f1(mix(R[0], L[0], m))} ${f1(mix(R[1], L[1], m) + hang(m) + 4.6 + flow)} ${f1(mix(R[0], L[0], u))} ${f1(mix(R[1], L[1], u) + hang(u) - (k === n - 1 ? 2 : 0))}`;
        }
        g.path(`${d}Q${f1(mix(x1, L[0], 0.8))} ${f1(mix(y1, L[1], 0.1))} ${f1(x1)} ${f1(y1)}Z`, c, e, 1.4, 1);
      }
      const [x1, y1] = W(23.5, 94.6),
        [x2, y2] = W(96.5, 94.6);
      g.path(`M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + 3.6)} ${f1(x2)} ${f1(y2)}`, "", "#e0619a", 4.6, 1);
      g.path(`M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + 3.6)} ${f1(x2)} ${f1(y2)}`, "", "#ff8fbc", 2.4, 1);
      lashes(g, eyes, thin, r);
    },
  },
  grandpa: {
    hat: "cap",
    scenes: { pigeons: 4, backache: 4, rocking: 4, fishing: 4 },
    flourish: "grumbles",
    fold: ["#566240", "#b7c497"],
    rear: [wrap(ON.back, "#8c9a6b", "#566240"), [cut("M34 72V104M47 74V105M60 75V105M73 74V105M86 72V104"), "", "#a3b181", 1.8], wrap(ON.hem, "#79875a", "#566240")],
    under(r, g, W) {
      const [x, y] = W(60, 103.4),
        q = lags(r, 0, 14) * 0.8;
      g.save();
      g.move(x, y);
      g.turn(q, 0, 0);
      for (const s of [-1, 1]) g.path(`M0 0Q${3 * s} -3.4 ${8.4 * s} -4.4Q${10 * s} 0 ${8.4 * s} 4.4Q${3 * s} 3.4 0 0Z`, "#c2485a", "#7c2230", 1.3, 1);
      g.oval(0, 0, 2.4, 2.6, "#a83a4a", "#7c2230", 1.2, 1);
      g.restore();
    },
    cloth: [
      // A shirt, and a cardigan that somebody has knitted for it.
      wrap(ON.coat, "#f3f0e6", "#b8ad95"),
      wrap(ON.left, "#8c9a6b", "#566240"),
      wrap(ON.right, "#8c9a6b", "#566240"),
      wrap(ON.hem, "#79875a", "#566240"),
      [cut("M30 86V104M36 93V104M84 93V104M90 86V104"), "", "#a3b181", 1.8],
    ],
    over(r, g, W, eyes, thin, k) {
      spectacles(g, eyes, thin, k, "#c9a23b", 0.12, 3);
      for (const [i, q] of eyes.entries()) {
        const s = (i ? -1 : 1) * Math.sign(thin);
        g.path(`M${f1(q.ex - 9 * s)} ${f1(q.ey - 13.5)}Q${f1(q.ex - 1 * s)} ${f1(q.ey - 19 - r.v.oL * 1.6)} ${f1(q.ex + 8 * s)} ${f1(q.ey - 12.5 + r.v.brow * 3)}`, "", "#a5a9bf", 6, 1);
        g.path(`M${f1(q.ex - 9 * s)} ${f1(q.ey - 13.5)}Q${f1(q.ex - 1 * s)} ${f1(q.ey - 19 - r.v.oL * 1.6)} ${f1(q.ex + 8 * s)} ${f1(q.ey - 12.5 + r.v.brow * 3)}`, "", "#f1f2f8", 4, 1);
      }
      moustache(g, W, 60, 95, 1.15, "#f1f2f8", "#a5a9bf", r.v.b * 0.12);
    },
  },
  grandma: {
    hat: "bun",
    scenes: { knitting: 4, cookies: 4, garden: 4, scooter: 4 },
    flourish: "curtsy",
    cloth: [
      // A dress with small flowers, and a shawl over it.
      wrap(ON.coat, "#7f8fd6", "#4f5da6"),
      wrap(SHAWL, "#b79be6", "#7a5fb4"),
      [cut("M22 88Q60 108 98 88M23 95Q60 115 97 95"), "", "#d6c3f5", 2],
    ],
    fold: ["#6b52a0", "#d6c3f5"],
    rear: [wrap(ON.back, "#b79be6", "#7a5fb4"), [cut("M22 78Q60 100 98 78M23 88Q60 110 97 88"), "", "#d6c3f5", 2]],
    under(r, g, W) {
      for (const x of [33, 87]) {
        const [u, v] = W(x, 85);
        g.oval(u, v, 5, 2.8, "#ff9db2", "", 0, 0.7);
      }
      // The fringe swings, every thread a little later than its neighbor.
      let d = "";
      for (let i = 0; i <= 14; i++) {
        const q = lags(r, i % 4, 14),
          x = 25 + i * 5,
          y = 99 + 10 * Math.sin((i / 14) * Math.PI) * 0.95,
          [u, v] = W(x, y),
          w = q * 0.34 + Math.sin(r.time * 3 - i * 0.6) * 0.5 * Math.min(1, Math.abs(q));
        d += `M${f1(u)} ${f1(v)}Q${f1(u)} ${f1(v + 2)} ${f1(u + w)} ${f1(v + 4.6)}`;
      }
      g.path(d, "", "#7a5fb4", 2.2, 1);
    },
    over(r, g, W, eyes, thin, k) {
      spectacles(g, eyes, thin, k, "#b0566e", 0.12, 4.5, true);
      const [x, y] = W(60, 102);
      g.oval(x, y, 4.4, 4.4, "#ffd84d", "#a9782a", 1.2, 1);
      g.oval(x, y, 2, 2, "#ff7d9a", "", 0, 1);
    },
  },
  coder: {
    hat: "headset",
    scenes: { coding: 5, duck: 4, deploy: 4, robot: 4 },
    flourish: "typist",
    fold: ["#36437a", "#8d9ddb"],
    rear: [wrap(ON.back, "#5b6cab", "#36437a"), [cut("M32 66Q60 72 88 66Q90 88 60 96Q30 88 32 66Z"), "#6f81c4", "#36437a", 1.8]],
    under(r, g, W) {
      // The strings of the hood.
      for (const x of [54, 66]) {
        const q = lags(r, x > 60 ? 2 : 1, 14),
          [u, v] = W(x, 98.6);
        g.path(`M${f1(u)} ${f1(v)}Q${f1(u + q * 0.1)} ${f1(v + 4)} ${f1(u + q * 0.45)} ${f1(v + 7.6 - Math.abs(q) * 0.12)}`, "", "#eef1fb", 2, 1);
        g.oval(u + q * 0.45, v + 7.8 - Math.abs(q) * 0.12, 1.5, 1.7, "#c9d2f0", "", 0, 1);
      }
    },
    cloth: [
      // A hoodie, with its hood down.
      wrap(ON.coat, "#5b6cab", "#36437a"),
      [cut("M25 77Q32 90 46 93.4Q60 95.6 74 93.4Q88 90 96 77L97 86Q88 96 74 99.6Q60 102 46 99.6Q32 96 24 86Z"), "#6f81c4", "#36437a", 1.6],
      [cut("M42 112L46 105.4Q60 107.6 74 105.4L78 112Z"), "#50609c", "#36437a", 1.5],
    ],
    over(r, g, W, eyes, thin, k) {
      spectacles(g, eyes, thin, k, GLASS_RIM, 0.1, 0, false, true);
      // What is on the screen can be read in the glasses.
      if (r.screen) for (const q of eyes) g.path(`M${f1(q.ex - 6)} ${f1(q.ey - 5)}H${f1(q.ex + 2)}M${f1(q.ex - 6)} ${f1(q.ey - 1.5)}H${f1(q.ex + 5)}M${f1(q.ex - 6)} ${f1(q.ey + 2)}H${f1(q.ex)}`, "", "#5fe0b0", 1.3, 0.5 + 0.2 * Math.sin(r.time * 20));
    },
  },
  wizard: {
    hat: "wizard",
    scenes: { spell: 5, potion: 4, broom: 4, crystal: 4 },
    flourish: "sparkles",
    cloth: [
      wrap(ON.coat, "#4a4fc4", "#2f3390"),
      wrap(ON.hem, "#ffd84d", "#b98a1c"),
    ],
    fold: ["#2f3390", "#7c82ea"],
    rear: [wrap(ON.back, "#4a4fc4", "#2f3390"), [cut("M60 72V104M44 72V104M76 72V104"), "", "#3c41ab", 2], wrap(ON.hem, "#ffd84d", "#b98a1c")],
    dots: { list: [[30, 92], [90, 94], [35, 101], [86, 101.6]], r: 1.5, c: "#ffe9a0" },
    over(r, g, W, eyes, thin) {
      const q = lags(r, 1, 16) * 0.35,
        P = (x, y) => {
          const [u, v] = W(x, y);
          return f1(u) + " " + f1(v);
        },
        [tx, ty] = W(60, 121);
      g.path(`M${P(36, 93)}Q${P(60, 98)} ${P(84, 93)}C${P(84, 104)} ${P(76, 113)} ${f1(tx - q + 2)} ${f1(Math.min(ty, 121))}C${P(44, 113)} ${P(36, 104)} ${P(36, 93)}Z`, "#f1f2f8", "#a5a9bf", 1.6, 1);
      g.path(`M${P(47, 99)}Q${P(50, 107)} ${P(56, 113)}M${P(60, 100)}V${f1(ty - 6)}M${P(73, 99)}Q${P(70, 107)} ${P(64, 113)}`, "", "#c9cddd", 1.7, 1);
      moustache(g, W, 60, 94, 1, "#f1f2f8", "#a5a9bf", r.v.b * 0.12);
    },
  },
  pirate: {
    hat: "pirate",
    scenes: { treasure: 4, cannon: 4, parrot: 4, kraken: 4 },
    flourish: "duelist",
    fold: ["#232948", "#5f6aa6"],
    rear: [wrap(ON.back, "#3b4474", "#232948"), [cut("M60 72V104"), "", "#232948", 1.8], wrap(ON.waist, "#e5405e", "#9c2236")],
    // The ends of the sash.
    under(r, g, W) {
      for (const [x, y] of [[31, 88], [36, 97], [89, 88], [84, 97]]) {
        const [u, v] = W(x, y);
        g.oval(u, v, 1.5, 1.5, "#f0c04a", "", 0, 1);
      }
    },
    cloth: [
      wrap(ON.coat, "#f6f3ec", "#a9a4b8"),
      [cut("M20 97.6Q60 102 100 97.6"), "", "#e5405e", 3.4],
      wrap(ON.left, "#3b4474", "#232948"),
      wrap(ON.right, "#3b4474", "#232948"),
      wrap(ON.waist, "#e5405e", "#9c2236"),
    ],
    over(r, g, W, eyes, thin, k) {
      const q = eyes[1],
        [x1, y1] = W(28, 58),
        [x2, y2] = W(95, 92);
      if (!q) return;
      g.path(`M${f1(x1)} ${f1(y1)}L${f1(q.ex - 6)} ${f1(q.ey - 6)}M${f1(q.ex + 7)} ${f1(q.ey + 2)}L${f1(x2)} ${f1(y2)}`, "", INK, 2.2, 1);
      const t = thin * k;
      g.path(`M${f1(q.ex - 10 * t)} ${f1(q.ey - 8)}Q${f1(q.ex)} ${f1(q.ey - 12)} ${f1(q.ex + 10 * t)} ${f1(q.ey - 7)}Q${f1(q.ex + 11 * t)} ${f1(q.ey + 8)} ${f1(q.ex)} ${f1(q.ey + 11)}Q${f1(q.ex - 10 * t)} ${f1(q.ey + 6)} ${f1(q.ex - 10 * t)} ${f1(q.ey - 8)}Z`, "#2b2740", INK, 1.2, 1);
      const [kx, ky] = W(38, 105);
      scarfEnds(r, g, (x, y) => [x, y], kx, ky, "#e5405e", "#9c2236", 10);
      const [ex, ey] = W(24.6, 69);
      g.oval(ex - 1, ey + 3, 3.4, 4, "", "#f0c04a", 2, 1);
    },
  },
  astronaut: {
    hat: "antenna",
    stiff: 0.25,
    scenes: { moon: 4, ufo: 4, rocket: 4, meteor: 4 },
    flourish: "salutes",
    fold: ["#98a3c8", ""],
    rear: [wrap(ON.back, "#eceff9", "#98a3c8"), [cut("M38 74H82Q86 74 86 78V98Q86 102 82 102H38Q34 102 34 98V78Q34 74 38 74Z"), "#c3cbe6", "#7c87ad", 1.8], wrap(ON.hem, "#ff9d5c", "#c0602a")],
    cloth: [
      wrap(ON.coat, "#eceff9", "#98a3c8"),
      wrap(ON.hem, "#ff9d5c", "#c0602a"),
      [cut("M44 98.6Q44 97 46 97H74Q76 97 76 98.6V104Q76 106 74 106H46Q44 106 44 104Z"), "#c3cbe6", "#7c87ad", 1.4],
    ],
    under(r, g, W) {
      const on = Math.floor(r.time * 1.5) % 3;
      ["#ff5f6f", "#ffd23d", "#5fd48a"].forEach((c, i) => {
        const [x, y] = W(52 + i * 8, 101.6);
        g.oval(x, y, 2.1, 2.1, c, "", 0, i === on ? 1 : 0.45);
      });
    },
    // A glass bubble around all of it.
    over(r, g, W, eyes, thin) {
      const [x1] = W(16, 70),
        [x2] = W(104, 70),
        [, top] = W(60, 20),
        [, low] = W(60, 98),
        cx = (x1 + x2) / 2,
        w = Math.max(16, Math.abs(x2 - x1) / 2),
        h = (low - top) / 2,
        cy = (low + top) / 2;
      g.oval(cx, cy, w, h, "#cfe4ff", "#8fb0ea", 2.4, 0.26);
      g.oval(cx, cy, w, h, "", "#8fb0ea", 2.6, 1);
      g.path(`M${f1(cx - w * 0.8)} ${f1(cy - h * 0.28)}Q${f1(cx - w * 0.68)} ${f1(cy - h * 0.74)} ${f1(cx - w * 0.3)} ${f1(cy - h * 0.86)}`, "", WH, 4.6, 0.9);
      g.path(`M${f1(cx + w * 0.84)} ${f1(cy + h * 0.18)}Q${f1(cx + w * 0.78)} ${f1(cy + h * 0.46)} ${f1(cx + w * 0.64)} ${f1(cy + h * 0.6)}`, "", WH, 2.6, 0.7);
      g.path(`M${f1(cx - w * 0.82)} ${f1(low - 8)}Q${f1(cx)} ${f1(low + 5)} ${f1(cx + w * 0.82)} ${f1(low - 8)}`, "", "#6b7390", 6.4, 1);
      g.path(`M${f1(cx - w * 0.82)} ${f1(low - 8)}Q${f1(cx)} ${f1(low + 5)} ${f1(cx + w * 0.82)} ${f1(low - 8)}`, "", "#c3cbe6", 3.8, 1);
    },
  },
  hero: {
    scenes: { heroics: 4, strong: 4, laser: 4, rescue: 4 },
    flourish: "heroPose",
    fold: ["#27429a", "#7f9cf2"],
    // From behind, one sees the cape and nothing else.
    rear: [wrap(ON.back, "#e5405e", "#9c2236"), [cut("M44 72Q42 90 40 106M60 73V106M76 72Q78 90 80 106"), "", "#c22b48", 2.4]],
    back(r, g, W) {
      flowing(r, g, W, [29, 66, 91], [10, 112, 110], 1.3, { fill: "#e5405e", rim: "#9c2236", fold: "#c22b48" });
    },
    cloth: [
      wrap(ON.coat, "#3d64d8", "#27429a"),
      wrap(ON.waist, "#ffd84d", "#b98a1c"),
      [cut("M50 95.4Q60 97 70 95.4L73 99.6L60 110L47 99.6Z"), "#ffd84d", "#b98a1c", 1.5],
      [cut("M54.4 99.2Q60 100.4 65.6 99.2M60 100V106"), "", "#e5405e", 2.8],
    ],
    under(r, g, W, eyes, thin, k) {
      const [a, b] = eyes,
        t = thin * k;
      if (!b) return;
      g.path(`M${f1(a.ex - 13 * t)} ${f1(a.ey - 10)}Q${f1(a.ex)} ${f1(a.ey - 15)} ${f1((a.ex + b.ex) / 2)} ${f1(a.ey - 6)}Q${f1(b.ex)} ${f1(b.ey - 15)} ${f1(b.ex + 13 * t)} ${f1(b.ey - 10)}Q${f1(b.ex + 14 * t)} ${f1(b.ey + 12)} ${f1(b.ex)} ${f1(b.ey + 11)}Q${f1((a.ex + b.ex) / 2 + 4 * t)} ${f1(a.ey + 10)} ${f1((a.ex + b.ex) / 2)} ${f1(a.ey + 3)}Q${f1((a.ex + b.ex) / 2 - 4 * t)} ${f1(a.ey + 10)} ${f1(a.ex)} ${f1(a.ey + 11)}Q${f1(a.ex - 14 * t)} ${f1(a.ey + 12)} ${f1(a.ex - 13 * t)} ${f1(a.ey - 10)}Z`, "#e5405e", "#9c2236", 1.6, 1);
      for (const q of [a, b]) g.oval(q.ex, q.ey, 8 * t, 10 * Math.max(0.25, Math.min(1.15, q.o)), WH, "", 0, 1);
    },
  },
  chef: {
    hat: "toque",
    scenes: { pancakes: 5, pizza: 4, soup: 4, onion: 4 },
    flourish: "curtsy",
    cloth: [
      wrap(ON.coat, "#fbfcff", "#a3b0da"),
      [cut("M60 96V112"), "", "#c9d2ee", 1.6],
      [cut("M24 80Q32 91 46 94Q60 96.4 74 94Q88 91 96 80L97 88Q88 96 74 99.4Q60 102 46 99.4Q32 96 23 88Z"), "#e5405e", "#9c2236", 1.6],
    ],
    fold: ["#a3b0da", ""],
    rear: [wrap(ON.back, "#fbfcff", "#a3b0da"), [cut("M28 66Q60 76 92 66L92 72Q60 82 28 72Z"), "#e5405e", "#9c2236", 1.6], [cut("M60 80V106"), "", "#c9d2ee", 1.8]],
    dots: { list: [[53, 104.6], [67, 104.6]], r: 1.6, c: "#7c87ad" },
    over(r, g, W) {
      const [x, y] = W(79, 97.4);
      scarfEnds(r, g, W, 79, 97.4, "#e5405e", "#9c2236", 9);
      g.oval(x, y, 1, 1, "#ff9db2", "", 0, 1);
      moustache(g, W, 60, 93, 0.85, "#3a2a20", "#3a2a20", r.v.b * 0.12, true);
    },
  },
  detective: {
    hat: "tweed",
    scenes: { clues: 4, paper: 4, board: 4, thief: 4 },
    flourish: "suspects",
    cloth: [
      wrap(ON.coat, "#f3f0e6", "#b8ad95"),
      wrap(cut("M-12 74L25 77Q32 89 42 93L60 109L78 93Q88 89 96 77L132 74V132H-12Z"), "#cfae7e", "#8a6b40"),
      [cut("M42 93L60 109L53 111L45 103L38 102.6L34 90.6ZM78 93L60 109L67 111L75 103L82 102.6L86 90.6Z"), "#dcc096", "#8a6b40", 1.5],
      wrap(ON.belt, "#a98555", "#6f5430"),
    ],
    fold: ["#8a6b40", "#e8d3b0"],
    rear: [wrap(ON.back, "#cfae7e", "#8a6b40"), [cut("M24 80Q60 94 96 80"), "", "#8a6b40", 1.8], wrap(ON.belt, "#a98555", "#6f5430")],
    // A pipe for soap bubbles.
    over(r, g, W) {
      const [x, y] = W(52, 95);
      g.path(`M${f1(x)} ${f1(y)}Q${f1(x - 12)} ${f1(y + 2)} ${f1(x - 18)} ${f1(y + 7)}`, "", "#3a2416", 3.2, 1);
      g.path(`M${f1(x - 26)} ${f1(y - 2)}H${f1(x - 14)}L${f1(x - 15)} ${f1(y + 7)}Q${f1(x - 20)} ${f1(y + 12)} ${f1(x - 25)} ${f1(y + 7)}Z`, "#7a4a2a", "#3a2416", 1.4, 1);
      g.path(`M${f1(x - 26)} ${f1(y - 2)}H${f1(x - 14)}`, "", "#a9b8ff", 2, 1);
    },
  },
  ninja: {
    hat: "band",
    scenes: { vanish: 4, dummy: 4, slice: 4, meditate: 4, fade: 5 },
    flourish: "ninjaPose",
    // All of it is dark, but for the part that the eyes need.
    cloth: [
      wrap(ON.brow, "#363a5c", "#1c1e33"),
      wrap(ON.mask, "#363a5c", "#1c1e33"),
      [cut("M26 101Q44 99 58 112M94 98Q70 101 52 112"), "", "#50557f", 2],
      wrap(ON.tape, "#d8394f", "#9c2236"),
      [cut("M47 52.4Q58 51 70 52.2L70 60.6Q58 59.4 47 60.8Z"), "#d5dbe8", "#7c87ad", 1.4],
    ],
    rear: [wrap(ON.all, "#363a5c", "#1c1e33"), [cut("M26 78Q60 96 94 78"), "", "#50557f", 2], wrap(ON.tape, "#d8394f", "#9c2236")],
    hood: true,
    // What of it comes off with the hood. See barber.js.
    bare: [0, 3, 4],
    over(r, g, W) {
      if (r.hairdo && !r.form) drawMop(r, g, W);
    },
  },
  economist: {
    hat: "slick",
    scenes: { market: 5, phones: 5, desk: 5, bubble: 5, bulls: 5, piggy: 5 },
    flourish: "deals",
    fold: ["#1b223c", "#6f7dab"],
    rear: [wrap(ON.back, "#34406a", "#1b223c"), [cut("M27 64V112M35 66V112M43 68V112M51 69V112M60 70V112M69 69V112M77 68V112M85 66V112M93 64V112"), "", "#5a6896", 1], [cut("M60 96V112"), "", "#1b223c", 2]],
    cloth: [
      // A shirt that somebody has ironed, and a jacket with thin stripes.
      wrap(ON.coat, "#fbfcff", "#a3b0da"),
      wrap(ON.left, "#34406a", "#1b223c"),
      wrap(ON.right, "#34406a", "#1b223c"),
      [cut("M26.6 82V112M32 88V112M37.4 91V112M82.6 91V112M88 88V112M93.4 82V112"), "", "#5a6896", 1],
      [cut("M40.6 92.6L52.6 108L47.6 111.6L42.6 105L36 104.6L33.4 88.8ZM79.4 92.6L67.4 108L72.4 111.6L77.4 105L84 104.6L86.6 88.8Z"), "#414f80", "#1b223c", 1.5],
      [cut("M47 93.4L60 98.4L52.4 104.4L45 97.6ZM73 93.4L60 98.4L67.6 104.4L75 97.6Z"), WH, "#a3b0da", 1.4],
    ],
    // There is a handkerchief in its pocket. Nobody has ever used it.
    under(r, g, W) {
      const [x, y] = W(88, 101);
      g.path(`M${f1(x - 4)} ${f1(y)}L${f1(x - 2.6)} ${f1(y - 3.8)}L${f1(x)} ${f1(y - 1.6)}L${f1(x + 2.4)} ${f1(y - 4)}L${f1(x + 4)} ${f1(y)}Z`, "#ff9db2", "#c9546e", 0.9, 1);
    },
    // The tie. In a hurry it goes over the shoulder.
    over(r, g, W) {
      const [x, y] = W(60, 98.6),
        [, low] = W(60, 114),
        k = r.tieUp || 0,
        len = clamp(Math.min(low, y + 17) - y - 3, 7, 14) / 3,
        t = (r.hat.tail || [0, 0, 0]).map((q) => q * 1.5),
        pts = ribbon(g, x, y + 3, t, 0, len, [5, 7.4, 9.6, 10.4], ["#d8394f", "#8f1f35"], r.time),
        [ex, ey] = pts[3],
        [mx, my] = pts[2],
        l = Math.hypot(ex - mx, ey - my) || 1,
        ux = (ex - mx) / l,
        uy = (ey - my) / l;
      // It ends in a point, and there are stripes on it, across.
      g.path(`M${f1(ex - uy * 5.2)} ${f1(ey + ux * 5.2)}L${f1(ex + ux * 5)} ${f1(ey + uy * 5)}L${f1(ex + uy * 5.2)} ${f1(ey - ux * 5.2)}Z`, "#d8394f", "#8f1f35", 1.3, 1);
      let d = "";
      for (const i of [1, 2]) d += `M${f1(pts[i][0] - uy * 3.4 - ux)} ${f1(pts[i][1] + ux * 3.4 - uy)}L${f1(pts[i][0] + uy * 3.4 + ux)} ${f1(pts[i][1] - ux * 3.4 + uy)}`;
      g.path(d, "", "#ff9db2", 1.5, 0.9);
      g.path(`M${f1(x - 4)} ${f1(y - 2 - k)}H${f1(x + 4)}L${f1(x + 2.8)} ${f1(y + 4)}H${f1(x - 2.8)}Z`, "#b52b43", "#8f1f35", 1.3, 1);
    },
  },
  professor: {
    hat: "tocco",
    scenes: { lecture: 5, exams: 5, physics: 5, absent: 5, library: 5, catbox: 5 },
    flourish: "lectures",
    fold: ["#2c4034", "#86a48c"],
    rear: [wrap(ON.back, "#5a7762", "#2c4034"), [cut("M28 74Q60 84 92 74M27 86Q60 96 93 86M26 98Q60 107 94 98M42 66V110M60 68V110M78 66V110"), "", "#6d8b74", 1.2], [cut("M60 96V112"), "", "#2c4034", 1.8]],
    cloth: [
      // Tweed. It has been to every library in the country.
      wrap(ON.coat, "#f6f0e2", "#b8ad95"),
      wrap(cut("M40 88H80V132H40Z"), "#d9a24a", "#8f6526"),
      wrap(ON.left, "#5a7762", "#2c4034"),
      wrap(ON.right, "#5a7762", "#2c4034"),
      [cut("M20 84L40 96M20 93L41 106M22 103L38 112M34 84V112M100 84L80 96M100 93L79 106M98 103L82 112M86 84V112"), "", "#6d8b74", 1.1],
      [cut("M41 92.6L48.4 104L43 106.6L36 100L34 88.4ZM79 92.6L71.6 104L77 106.6L84 100L86 88.4Z"), "#66856f", "#2c4034", 1.4],
      // And both of its elbows.
      [cut("M20 95Q28 92 31 98Q32 105 26 107Q20 107 18 104ZM100 95Q92 92 89 98Q88 105 94 107Q100 107 102 104Z"), "#a8764a", "#6b4526", 1.4],
    ],
    dots: { list: [[60, 106.4]], r: 1.4, c: "#8f6526" },
    over(r, g, W, eyes, thin, k) {
      // Up on its forehead, or somebody else has them. See absent.
      const up = r.m.specs || 0;
      if (up < 1.5) spectacles(g, eyes, thin, k, "#3a2f3a", 0.1, 2.4 - 25 * Math.min(1, up));
      // A bow tie, the kind that one ties oneself. One sees that.
      const [x, y] = W(60, 98.4),
        t = lags(r, 0, 18) * 0.5;
      g.save();
      g.move(x, y);
      g.turn(-4 + t, 0, 0);
      for (const s of [-1, 1]) g.path(`M0 0Q${4 * s} -4.4 ${10 * s} -5.2Q${12 * s} 0 ${10 * s} 5Q${4 * s} 4 0 0Z`, "#c2485a", "#7c2230", 1.4, 1);
      g.path("M-7.6 -2.2L-3.4 -0.8M7.6 -2.2L3.4 -0.8M-7.6 2.4L-3.4 1M7.6 2.4L3.4 1", "", "#8f2c3d", 1, 0.8);
      g.oval(0, 0, 2.8, 3, "#a83a4a", "#7c2230", 1.2, 1);
      g.restore();
    },
  },
  centurion: {
    hat: "galea",
    scenes: { legion: 5, pilum: 4, arch: 4, chariot: 4, arena: 5, horse: 5, geese: 5, cerberus: 5 },
    flourish: "commands",
    fold: ["#5c6480", "#e3e7ef"],
    rear: [wrap(ON.back, "#a8303f", "#6b1826"), [cut("M44 72Q42 90 40 106M60 73V106M76 72Q78 90 80 106"), "", "#87212f", 2.2]],
    back(r, g, W) {
      flowing(r, g, W, [28, 70, 92], [15, 110, 105], 1.2, { fill: "#a8303f", rim: "#6b1826", fold: "#87212f" });
    },
    cloth: [
      // Bands of iron, one over the other, and below them what is left of a red shirt.
      wrap(ON.coat, "#b4bbc8", "#5c6480"),
      [cut("M20 88Q34 97 60 99.4Q86 97 100 88M20 95.6Q38 103.4 60 105Q82 103.4 100 95.6M60 95V108"), "", "#6b7390", 1.7],
      [cut("M20 90.4Q34 99.4 58 101.6M20 98Q38 105.8 58 107.2"), "", "#dfe4ec", 1.3],
      wrap(ON.hem, "#b8404a", "#7a2230"),
      [cut("M30 107V113M38 108V113M46 109V113M54 109V113M62 109V113M70 109V113M78 108.6V113M86 108V113M94 107V113"), "", "#7a2230", 1.4],
      // A scarf, because iron is cold.
      [cut("M24 78Q32 89.6 46 93Q60 95.4 74 93Q88 89.6 96 78L97 86Q88 95 74 98.6Q60 101 46 98.6Q32 95 23 86Z"), "#c2485a", "#7a2230", 1.6],
    ],
    dots: { list: [[33, 97.6], [87, 97.6], [45, 101.6], [75, 101.6]], r: 1.3, c: "#d3a94f" },
    over(r, g, W) {
      scarfEnds(r, g, W, 72, 97.6, "#c2485a", "#7a2230", 9);
      // For having been first over a wall that turned out to be the wrong one.
      const [x, y] = W(38, 100.6);
      g.oval(x, y, 3.8, 3.8, "#e2bd63", "#8f6a22", 1.2, 1);
      g.path(`M${f1(x - 1.8)} ${f1(y + 0.4)}Q${f1(x)} ${f1(y - 3)} ${f1(x + 1.8)} ${f1(y + 0.4)}`, "", "#8f6a22", 1, 1);
    },
  },
  caesar: {
    hat: "laurel",
    scenes: { rubicon: 5, salad: 5, carpet: 5, wolves: 5, triumph: 5, cupid: 5, tide: 5 },
    flourish: "decrees",
    fold: ["#9aa0bd", ""],
    rear: [wrap(TOGA_BACK, "#7d3f94", "#4d2260"), [cut("M34 62Q48 84 46 112M52 66Q66 88 64 112M74 74Q84 92 82 112"), "", "#64307a", 2.2], [cut("M-12 60Q40 62 132 92"), "", "#f0c04a", 3]],
    back(r, g, W) {
      // Purple. There is a snail somewhere that has been working for this for years.
      flowing(r, g, W, [26, 74, 94], [16, 110, 104], 1.1, { fill: "#7d3f94", rim: "#4d2260", fold: "#64307a", hem: "#f0c04a" });
    },
    cloth: [
      wrap(ON.coat, "#f4f2ee", "#a5a0b4"),
      [cut("M44 97V113M76 97V113"), "", "#7d3f94", 3.6],
      wrap(TOGA, "#fbfaf7", "#a5a0b4"),
      [cut("M22 74Q31 85 29 113M29 80Q40 94 38 113M74 103Q79 107 78 113M88 104Q93 108 92 113"), "", "#d3cfdd", 1.8],
      [cut("M20 62.6Q33 72 37 86Q49 96.6 66 100Q86 103.4 104 102"), "", "#7d3f94", 5.6],
      [cut("M19 60Q34 70 38.6 84.6Q50 94.4 66.4 97.6Q86 101 104 99.8"), "", "#f0c04a", 1.4],
    ],
    over(r, g, W) {
      // What holds all of it together.
      const [x, y] = W(38, 87.6);
      g.oval(x, y, 5.4, 5.4, "#f0c04a", "#8f6a22", 1.5, 1);
      g.oval(x, y, 2.6, 2.6, "#c2485a", "#8f6a22", 1, 1);
      g.oval(x - 0.8, y - 0.9, 0.8, 0.7, WH, "", 0, 0.9);
    },
  },
  zeus: {
    hat: "olympus",
    scenes: { bolt: 5, throne: 4, pandora: 5, prometheus: 5, atlas: 5, athena: 5, midas: 5, medusa: 5 },
    flourish: "thunders",
    fold: ["#9fb4d6", ""],
    rear: [wrap(ON.back, "#f7f8fd", "#9aa6cc"), [cut("M30 62Q46 84 44 112M50 64Q64 88 62 112M72 64Q82 90 80 112"), "", "#d3daee", 2], [cut("M22 62Q60 74 98 62"), "", "#f0c04a", 3.4]],
    cloth: [
      wrap(ON.coat, "#fbfcff", "#9aa6cc"),
      [cut("M34 90V113M46 95V113M74 95V113M86 90V113"), "", "#d9e0f2", 1.9],
      [cut("M20 71Q31 86 46 90.4Q60 93 74 90.4Q89 86 100 71"), "", "#6fa6e6", 4],
      wrap(ON.waist, "#f0c04a", "#a9782a"),
    ],
    over(r, g, W, eyes, thin, k, back) {
      // Gods do not walk. They have something under them that does.
      const t = r.time,
        puffs = [0, 1, 2, 3, 4, 5, 6].map((i) => [...W(23 + i * 12.4, 108.4), 8.4 + Math.sin(t * 1.3 + i * 1.9) * 0.9 + (i % 2) * 1.8]);
      for (const [x, y, w] of puffs) g.oval(x, y, w, w * 0.74, "#f4f7ff", "#8fa2d8", 2.6, 1);
      for (const [x, y, w] of puffs) g.oval(x, y, w, w * 0.74, "#f4f7ff", "", 0, 1);
      if (back) return;
      const B = r.m.beard;
      curlyBeard(r, g, W, thin, { wide: 1.12, low: 4, fill: "#eef1fb", rim: "#a5b0d6", curl: "#c6cee8" });
      if (B > 0.3) moustache(g, W, 60, 91, 0.92 * clamp(B * 1.6, 0.4, 1), "#f8f9fe", "#a5b0d6", r.v.b * 0.12);
    },
  },
  pharaoh: {
    hat: "nemes",
    scenes: { pyramid: 5, mummy: 5, scales: 5, nose: 5, reliefs: 5, bastet: 5, camel: 5, scarab: 5, nile: 5 },
    flourish: "reigns",
    fold: ["#a99a72", ""],
    rear: [wrap(ON.back, "#f7f2e2", "#a99a72"), [cut("M22 62Q60 76 98 62"), "", "#3f66b8", 7], [cut("M22 62Q60 76 98 62"), "", "#f0c04a", 2.4], wrap(ON.waist, "#f0c04a", "#a9782a")],
    cloth: [
      wrap(ON.coat, "#f7f2e2", "#a99a72"),
      [cut("M40 104V113M48 105V113M56 106V113M64 106V113M72 105V113M80 104V113"), "", "#d9cda8", 1.6],
      // A collar of beads, row after row. It weighs as much as Tab.
      [cut("M22 74Q32 89 46 93Q60 95.4 74 93Q88 89 98 74L101 84Q90 98 75 101.6Q60 104 45 101.6Q30 98 19 84Z"), "#f0c04a", "#8f6a22", 1.6],
      [cut("M20.6 78.4Q31 92 45.6 96Q60 98.4 74.4 96Q89 92 99.4 78.4"), "", "#3f66b8", 2.6],
      [cut("M19.8 81.8Q30 95.4 45.2 99Q60 101.4 74.8 99Q90 95.4 100.2 81.8"), "", "#2fa59a", 2],
      wrap(ON.waist, "#3f66b8", "#27417c"),
    ],
    dots: { list: [[30, 90.4], [38, 94.6], [47, 97.6], [56, 98.8], [64, 98.8], [73, 97.6], [82, 94.6], [90, 90.4]], r: 1.3, c: "#d8394f" },
    over(r, g, W, eyes, thin) {
      kohl(r, g, eyes, thin);
      // The beard is tied on. Everybody knows, nobody says it.
      const q = lags(r, 1, 16) * 0.5,
        [x, y] = W(60, 98.6),
        [, ty] = W(60, 118),
        h = clamp(Math.min(ty, 118) - y, 6, 24);
      const d = `M${f1(x - 3.6)} ${f1(y)}H${f1(x + 3.6)}L${f1(x + 4.8 - q)} ${f1(y + h - 3)}Q${f1(x + 5 - q)} ${f1(y + h)} ${f1(x + 1 - q)} ${f1(y + h + 0.6)}Q${f1(x - 4.6 - q)} ${f1(y + h)} ${f1(x - 4.6 - q)} ${f1(y + h - 3)}Z`;
      g.path(d, "#3f66b8", "#27417c", 1.5, 1);
      let l = "";
      for (let i = 1; i < 4; i++) l += `M${f1(x - 3.8 - q * i * 0.25)} ${f1(y + (h * i) / 4)}H${f1(x + 4 - q * i * 0.25)}`;
      g.path(l, "", "#f0c04a", 1.7, 1);
      lappets(r, g, W);
    },
  },
  socrates: {
    hat: "curls",
    scenes: { ponder: 4, cave: 4, lantern: 4, statue: 4, tortoise: 4, icarus: 4, sisyphus: 4, sphinx: 4, maze: 4, burger: 5, racer: 5, trim: 5, dinner: 5, sonny: 5, eras: 5, screen: 5 },
    flourish: "asks",
    fold: ["#b39a6c", ""],
    rear: [wrap(TOGA_BACK, "#f1e4c8", "#a98f60"), [cut("M34 62Q48 84 46 112M52 66Q66 88 64 112M74 74Q84 92 82 112"), "", "#cfb98a", 2], [cut("M-12 60Q40 62 132 92"), "", "#3f74ad", 3]],
    cloth: [
      wrap(TOGA, "#f1e4c8", "#a98f60"),
      [cut("M22 72Q31 84 29 113M28 76Q39 93 37 113M36 88Q47 100 46 113M74 102Q79 106 78 113M88 103Q93 107 92 113"), "", "#cfb98a", 1.8],
      // Its border goes round corners. It can not do anything else.
      [cut("M20 62.6Q33 72 37 86Q49 96.6 66 100Q86 103.4 104 102"), "", "#3f74ad", 3.6],
      [cut("M20 62.6Q33 72 37 86Q49 96.6 66 100Q86 103.4 104 102"), "", "#dbe8f5", 1],
    ],
    over(r, g, W, eyes, thin) {
      const q = lags(r, 1, 16) * 0.35,
        P = (x, y) => {
          const [u, v] = W(x, y);
          return f1(u) + " " + f1(v);
        },
        B = r.m.beard,
        [tx, ty] = W(60, 117),
        low = Math.min(ty, 118) - 5 + Math.max(0, B - 1) * 30,
        w = 1 + clamp(B - 1, -0.6, 1.4) * 0.34,
        X = (x) => 60 + (x - 60) * w,
        // What has been cut off is gone from below.
        Y = (y) => (B < 1 ? mix(90, y, clamp(B, 0, 1)) : y);
      // Like a hedge in the garden of somebody who has time.
      if (r.trimmed) {
        const [hx, hy] = W(60, 103),
          up = Math.min(0, 112 - hy);
        g.save();
        g.move(hx - q * 0.6, hy + up);
        g.size(clamp(B, 0.1, 1.3) * (thin < 0 ? -1 : 1), clamp(B, 0.1, 1.3));
        solid(g, "M0 13C-9 6 -21 0 -20 -9C-19 -17 -7 -18 0 -10C7 -18 19 -17 20 -9C21 0 9 6 0 13Z", "#eceef6", 2.4, 0.9);
        g.path("M-12 -9Q-15 -5 -11 -3M-4 -3Q-8 1 -4 3M5 -5Q9 -1 5 1M12 -9Q16 -6 12 -3M0 5Q-3 8 0 9", "", "#bfc3d6", 1.6, 1);
        g.restore();
      }
      if (!r.trimmed) curlyBeard(r, g, W, thin, { wide: 1, low: 0, fill: "#eceef6", rim: "#a5a9bf", curl: "#bfc3d6" });
      if (B > 0.3) moustache(g, W, 60, 91.4, 0.78 * clamp(B * 1.6, 0.4, 1), "#f6f7fb", "#a5a9bf", r.v.b * 0.12);
    },
  },
};
// Curls, down to the middle of its chest, and further when something has happened to them, see r.m.beard.
function curlyBeard(r, g, W, thin, o) {
  const B = r.m.beard;
  if (B < 0.06) return;
  const q = lags(r, 1, 16) * 0.35,
    P = (x, y) => {
      const [u, v] = W(x, y);
      return f1(u) + " " + f1(v);
    },
    [tx, ty] = W(60, 117),
    low = Math.min(ty, 118) - 5 + Math.max(0, B - 1) * 30 + o.low,
    w = (1 + clamp(B - 1, -0.6, 1.4) * 0.34) * o.wide,
    X = (x) => 60 + (x - 60) * w,
    // What has been cut off is gone from below.
    Y = (y) => (B < 1 ? mix(90, y, clamp(B, 0, 1)) : y),
    end = B < 1 ? mix(P(60, 91).split(" ")[1] * 1, low, B) : low;
  g.path(`M${P(X(41), 90)}Q${P(60, Y(96))} ${P(X(79), 90)}C${P(X(84), Y(94))} ${P(X(82), Y(99))} ${P(X(78), Y(100.6))}C${P(X(80), Y(106))} ${P(X(74), Y(109.4))} ${P(X(70), Y(108))}C${f1(tx + 9 * w - q)} ${f1(end + 3)} ${f1(tx + 3 - q)} ${f1(end + 5)} ${f1(tx - q)} ${f1(end + 2)}C${f1(tx - 3 - q)} ${f1(end + 5)} ${f1(tx - 9 * w - q)} ${f1(end + 3)} ${P(X(50), Y(108))}C${P(X(46), Y(109.4))} ${P(X(40), Y(106))} ${P(X(42), Y(100.6))}C${P(X(38), Y(99))} ${P(X(36), Y(94))} ${P(X(41), 90)}Z`, o.fill, o.rim, 1.6, clamp(B * 4, 0, 1));
  if (B > 0.7) g.path(`M${P(X(47), 96)}Q${P(X(44), 100)} ${P(X(48), 102)}M${P(X(55), 99)}Q${P(X(51), 103)} ${P(X(55), 106)}M${P(X(65), 99)}Q${P(X(69), 103)} ${P(X(65), 106)}M${P(X(73), 96)}Q${P(X(76), 100)} ${P(X(72), 102)}M${P(60, 103)}Q${P(57.6, 106)} ${P(60, 109)}`, "", o.curl, 1.7, 1);
  // Longer than it has ever been.
  if (B > 1.15)
    for (let i = 0; i < 3; i++) {
      const y = 116 + i * 10 * Math.min(1, B - 1);
      if (y < low) g.path(`M${f1(tx - 9 * w - q)} ${f1(y)}Q${f1(tx - 13 * w - q)} ${f1(y + 4)} ${f1(tx - 8 * w - q)} ${f1(y + 6)}M${f1(tx + 7 * w - q)} ${f1(y - 3)}Q${f1(tx + 12 * w - q)} ${f1(y + 1)} ${f1(tx + 7 * w - q)} ${f1(y + 4)}`, "", o.curl, 1.7, 1);
    }
}
// Round glasses. low: how far down they have slid. half: cut off at the top. square: what people with keyboards wear.
function spectacles(g, eyes, thin, k, rim, see, low, half, square) {
  if (eyes.length < 2) return;
  const [a, b] = eyes,
    t = Math.abs(thin) * k,
    y = (a.ey + b.ey) / 2 + low;
  for (const q of [a, b]) {
    const d = square
      ? `M${f1(q.ex - 11 * t)} ${f1(y - 9)}Q${f1(q.ex)} ${f1(y - 10.5)} ${f1(q.ex + 11 * t)} ${f1(y - 9)}Q${f1(q.ex + 12 * t)} ${f1(y + 8)} ${f1(q.ex + 6 * t)} ${f1(y + 9.5)}H${f1(q.ex - 6 * t)}Q${f1(q.ex - 12 * t)} ${f1(y + 8)} ${f1(q.ex - 11 * t)} ${f1(y - 9)}Z`
      : half
        ? `M${f1(q.ex - 10.5 * t)} ${f1(y - 1)}H${f1(q.ex + 10.5 * t)}Q${f1(q.ex + 10 * t)} ${f1(y + 8.5)} ${f1(q.ex)} ${f1(y + 8.5)}Q${f1(q.ex - 10 * t)} ${f1(y + 8.5)} ${f1(q.ex - 10.5 * t)} ${f1(y - 1)}Z`
        : `M${f1(q.ex - 11 * t)} ${f1(y)}Q${f1(q.ex - 11 * t)} ${f1(y - 11)} ${f1(q.ex)} ${f1(y - 11)}Q${f1(q.ex + 11 * t)} ${f1(y - 11)} ${f1(q.ex + 11 * t)} ${f1(y)}Q${f1(q.ex + 11 * t)} ${f1(y + 11)} ${f1(q.ex)} ${f1(y + 11)}Q${f1(q.ex - 11 * t)} ${f1(y + 11)} ${f1(q.ex - 11 * t)} ${f1(y)}Z`;
    g.path(d, "#dcebff", "", 0, see);
    g.path(d, "", rim, square ? 3 : 2.2, 1);
    g.path(`M${f1(q.ex - 7 * t)} ${f1(y + (half ? 1.5 : -3))}L${f1(q.ex - 4 * t)} ${f1(y + (half ? 5 : -7))}`, "", WH, 1.8, 0.85);
  }
  const s = Math.sign(b.ex - a.ex) || 1;
  g.path(`M${f1(a.ex + 11 * t * s)} ${f1(y - 1)}Q${f1((a.ex + b.ex) / 2)} ${f1(y - 4)} ${f1(b.ex - 11 * t * s)} ${f1(y - 1)}`, "", rim, square ? 3 : 2.2, 1);
}
function moustache(g, W, x, y, k, fill, rim, turn, thinOne) {
  const [u, v] = W(x, y),
    [u2] = W(x + 10, y),
    s = clamp((u2 - u) / 10, -1.3, 1.3) * k;
  g.save();
  g.move(u, v);
  g.turn(turn, 0, 0);
  g.size(s || 0.05, k);
  if (thinOne) g.path("M0 0C-4 -3 -9 -1 -12 2C-15 4 -19 2 -18 -3C-14 -1 -11 -4 -6 -4C-3 -4 -1 -3 0 -2C1 -3 3 -4 6 -4C11 -4 14 -1 18 -3C19 2 15 4 12 2C9 -1 4 -3 0 0Z", fill, rim, 1.2, 1);
  else g.path("M0 -1C-4 -5 -11 -5 -15 0C-18 3 -21 3 -23 1C-22 8 -13 10 -7 7C-4 6 -1 5 0 4C1 5 4 6 7 7C13 10 22 8 23 1C21 3 18 3 15 0C11 -5 4 -5 0 -1Z", fill, rim, 1.5, 1);
  g.restore();
}
// A line that goes on where the eye has ended.
function kohl(r, g, eyes, thin) {
  if (r.squeeze || eyes.length < 1) return;
  let d = "";
  eyes.forEach((q, i) => {
    const s = (i ? 1 : -1) * Math.sign(thin || 1),
      t = Math.max(0.3, Math.abs(thin));
    d += `M${f1(q.ex + s * 4.4 * t)} ${f1(q.ey + 1)}Q${f1(q.ex + s * 8 * t)} ${f1(q.ey - 0.6)} ${f1(q.ex + s * 11.6 * t)} ${f1(q.ey - 1.6)}`;
    d += `M${f1(q.ex + s * 3 * t)} ${f1(q.ey + 7)}Q${f1(q.ex + s * 6 * t)} ${f1(q.ey + 10)} ${f1(q.ex + s * 9 * t)} ${f1(q.ey + 9.4)}`;
  });
  g.path(d, "", "#27417c", 2.2, 1);
}
function lashes(g, eyes, thin, r) {
  if (r.squeeze) return;
  let d = "";
  eyes.forEach((q, i) => {
    const s = (i ? 1 : -1) * Math.sign(thin),
      h = q.o > 0.16 ? 8.2 * q.o : 0;
    for (const [a, l] of [[0.2, 5], [0.62, 5.6], [1.05, 5]]) {
      const x = q.ex + s * Math.cos(a) * 5,
        y = q.ey - Math.sin(a) * h;
      d += `M${f1(x)} ${f1(y)}L${f1(x + s * Math.cos(a) * l)} ${f1(y - Math.sin(a) * l)}`;
    }
  });
  g.path(d, "", INK, 1.9, 1);
}

// ---- wearing it ----

function suit() {
  return OUTFIT[dressed.name] || OUTFIT.none;
}
function plainHat(r) {
  // In front of the mirror it tries on others.
  if (r.tryOn) return r.tryOn;
  return dressed.name === "season" ? hatNow(r) : dressed.name === "none" ? "" : night() && r.capOn ? "night" : suit().hat || "";
}
// With a collar under them the eyes sit a little higher.
function eyesUp() {
  return suit().cloth ? 4.6 * ease(dressed.k) : 0;
}
// The sheet itself: white, the color of what it wears, or the color that the user has given it.
function paperOf() {
  // Clothes come off while it is folded. The paper stays the same.
  return (art.shown && art.paper) || suit().paper || "";
}
function gunIsHome(r) {
  return r.prop !== "colt" && !r.flung.some((f) => f.what === "colt");
}
function settleClothes(r, dt) {
  const goal = r.form ? 0 : 1;
  if (dressed.name === "cowboy") {
    // Whatever has become of it: it goes into its holster from above, and is not simply there.
    const home = gunIsHome(r);
    if (home && r.gunWasOut) r.m.sunk = 1;
    r.gunWasOut = !home;
    if (r.m.sunk > 0) {
      r.m.sunk = Math.max(0, r.m.sunk - dt * 6.5);
      return true;
    }
  }
  const alive2 = (dressed.name === "pharaoh" && cobraLives(r, dt)) || hairLives(r, dt);
  if (dressed.k === goal) return alive2;
  dressed.k = goal > dressed.k ? Math.min(1, dressed.k + dt * 7) : Math.max(0, dressed.k - dt * 8);
  return true;
}
// What is drawn behind the sheet, on it, and above the eyes.
function wearBehind(r, g, W, back) {
  const o = suit();
  if (o.back && !back && dressed.k > 0.02) faded(g, () => o.back(r, g, W));
}
function wearUnder(r, g, W, body, eyes, back, thin, k) {
  const o = suit();
  if (dressed.k < 0.02 || !(o.cloth || o.under || o.dots)) return;
  faded(g, () => {
    const leaf = body || drape(W, BARE);
    const piece = (p) => {
      if (p.on) return paintCloth(g, W, leaf, p);
      g.save();
      g.clip(leaf);
      g.path(drape(W, p[0]), p[1], p[2], p[3], 1);
      g.restore();
    };
    if (back && o.rear) return r.hairdo && o.bare ? [wrap(ON.back, "#363a5c", "#1c1e33"), wrap(cut("M-12 10H132V66Q60 74 -12 66Z"), HAIR, HAIR)].forEach(piece) : o.rear.forEach(piece);
    // Cloth lies on the paper, and so it throws a shadow on it.
    if (o.cloth && o.cloth[0].on === ON.coat) {
      g.save();
      g.clip(leaf);
      g.path(drape(W, ON.coat), "", "#5a66b8", 6.5, 0.16);
      g.restore();
    }
    (o.cloth || []).forEach((p, i) => (r.hairdo && o.bare && o.bare.includes(i)) || piece(p));
    g.save();
    g.clip(leaf);
    if (o.fold && !back) folds(r, g, W, o.fold[0], o.fold[1]);
    if (o.dots && !back)
      for (const [x, y] of o.dots.list) {
        const [u, v] = W(x, y);
        g.oval(u, v, o.dots.r, o.dots.r, o.dots.c, "", 0, 1);
      }
    if (o.under && !back) o.under(r, g, W, eyes, thin, k);
    g.restore();
  });
}
// What of that one sees from behind, too: something under it, or all round it.
const AROUND = new Set(["bow", "astronaut", "zeus"]);
function wearOver(r, g, W, eyes, back, thin, k) {
  const o = suit();
  if (!o.over || dressed.k < 0.02 || (back && !AROUND.has(dressed.name))) return;
  if (r.m.shade > 0.3 && (dressed.name === "coder" || dressed.name === "grandpa" || dressed.name === "grandma" || dressed.name === "pirate")) return;
  faded(g, () => o.over(r, g, W, back ? [] : eyes, thin, k, back));
}
// The canvas knows no layers. What goes away shrinks towards the sheet while it does.
function faded(g, f) {
  g.lit(1);
  if (dressed.k > 0.99) {
    f();
    return g.lit(0);
  }
  const k = ease(dressed.k);
  g.save();
  g.move(60, 110);
  g.size(0.6 + 0.4 * k, k);
  g.move(-60, -110);
  f();
  g.restore();
  g.lit(0);
}

const FLOURISH = {
  // Pulls the hat down, and looks at you from below it.
  *duelist(r) {
    r.to({ oL: 0.55, oR: 0.55, brow: 0.5, b: -5, t: -3, ex: -18, ey: 4, ear: 0.9 });
    yield r.w8(450);
    r.hat.vx = -120;
    r.kick({ ear: -8 });
    yield r.w8(500);
    r.to({ ex: 0, ey: 0, brow: 0, oR: 0.05, oL: 0.9 });
    yield r.w8(420);
  },
  *curtsy(r) {
    r.to({ sy: 0.86, b: 8, lx: -6, rx: 6, oL: 0, oR: 0, c: -1, bl: 0.7 });
    yield r.w8(600);
    r.to({ sy: 1.05, b: 0, lx: 0, rx: 0, oL: 1.1, oR: 1.1 });
    yield r.w8(350);
  },
  *grumbles(r) {
    r.to({ sy: 0.9, b: 9, brow: 0.8, oL: 0.6, oR: 0.6 }, 0.6);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 40 : -40 });
      yield r.w8(170);
    }
    r.to({ brow: 0 });
    yield r.w8(300);
  },
  *typist(r) {
    r.to({ gy: 6, oL: 0.8, oR: 0.8 });
    for (let i = 0; i < 8; i++) {
      r.kick(i % 2 ? { lx: 60 } : { rx: -60 });
      yield r.w8(80);
    }
    r.to({ gy: 0, oL: 1.2, oR: 1.2 });
    yield r.w8(300);
  },
  *sparkles(r) {
    r.to({ ex: 8, ey: -10, ear: 1.2, oL: 1.3, oR: 1.3 });
    for (let i = 0; i < 8; i++) {
      r.fx("twinkle", { x: 98 + rnd(-8, 12), y: 22 + rnd(-10, 12), vx: rnd(10, 60), vy: rnd(-50, 10), s: rnd(0.7, 1.2), life: 0.7 });
      yield r.w8(70);
    }
    r.to({ ex: 0, ey: 0 });
    yield r.w8(200);
  },
  *salutes(r) {
    r.to({ sy: 1.1, ear: 1, ex: -20, ey: 10 });
    yield r.w8(600);
    r.to({ ex: 6, ey: -6 }, 1.5);
    yield r.w8(260);
    r.to({ ex: 0, ey: 0 });
  },
  *heroPose(r) {
    r.to({ sy: 1.14, b: -8, t: -3, lx: -6, rx: 6, brow: 0.4, oL: 0.9, oR: 0.9 });
    for (let i = 0; i < 12; i++) {
      r.hat.vx = 150;
      yield r.w8(75);
    }
    r.to({ brow: 0 });
  },
  *suspects(r) {
    for (const s of [1, -1]) {
      r.to({ gx: 8 * s, oL: 0.5, oR: 0.5, b: 5 * s });
      r.fx("bubble", { x: 30, y: 88, vx: rnd(-14, 4), vy: -26, sway: 5, s: 0.6, life: 1.6 });
      yield r.w8(480);
    }
    r.to({ gx: 0, b: 0 });
  },
  // Pulls its tie straight, looks at a watch that it does not have, and has no time.
  *deals(r) {
    r.to({ ex: -36, ey: 66, ear: 0.6, gy: 4, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    for (const s of [1, -1, 1]) {
      r.hat.vx = 60 * s;
      r.kick({ b: 20 * s });
      yield r.w8(130);
    }
    r.to({ ex: 6, ey: 42, gx: 6, gy: 5, b: 3 });
    yield r.w8(480);
    r.to({ ex: 0, ey: 0, gx: 0, gy: 0, b: 0, sy: 1.08, oL: 1.3, oR: 1.3, ear: 1.1 }, 1.4);
    yield r.w8(320);
    r.to({ sy: 1, oL: 0.75, oR: 0.75 });
    yield r.w8(200);
  },
  // One corner goes up. Attention, please.
  *lectures(r) {
    r.to({ gy: -3, b: -4, oL: 0.7, oR: 0.7, sy: 1.06 });
    yield r.w8(300);
    r.to({ ex: 4, ey: -18, ear: 1.3, b: 5 }, 1.3);
    for (let i = 0; i < 3; i++) {
      r.kick({ ear: i % 2 ? -7 : 7 });
      r.hat.vx = i % 2 ? 110 : -110;
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, b: 0, sy: 1 });
    yield r.w8(200);
  },
  // It holds on to its belt and looks along the line, whether there is one or not. Then it stamps, and every buckle rattles.
  *commands(r) {
    r.to({ ex: -8, ey: 72, ear: 0.5, sy: 1.08, brow: 0.5, oL: 0.8, oR: 0.8, gx: -7, gy: 2 }, 1.2);
    S.pat();
    yield r.w8(330);
    r.to({ gx: 7 }, 0.45);
    yield r.w8(480);
    r.to({ gx: 0, gy: 0 });
    for (const s of [-1, 1]) {
      r.to({ [s < 0 ? "ly" : "ry"]: -13, b: 5 * s, sy: 1.12 }, 1.8);
      yield r.w8(130);
      r.to({ ly: 0, ry: 0, b: 0, sy: 1.02 }, 2);
      r.kick({ sy: -2.4 });
      r.hat.vx = 150 * s;
      S.step(s > 0 ? 1 : 0);
      r.fx("dust", { x: 60 + 22 * s, y: 108, vx: 36 * s, vy: -16, s: 0.8, life: 0.45 });
      yield r.w8(150);
    }
    r.to({ ex: 0, ey: 0, b: 0, sy: 1, brow: 0, gx: 0 });
    yield r.w8(200);
  },
  // Its hand in its beard, its eyes on the sky. And then there is one more question.
  *asks(r) {
    r.to({ ex: -26, ey: 62, ear: 0.6, gx: -4, gy: -7, oL: 0.8, oR: 0.8, b: -4 }, 0.7);
    for (let i = 0; i < 3; i++) {
      r.kick({ ey: i % 2 ? -60 : 60 });
      yield r.w8(260);
    }
    r.to({ ex: 4, ey: -14, ear: 1.3, gx: 0, gy: -3, oL: 1.3, oR: 1.3, b: 4 }, 1.4);
    r.fx("ask", { x: 98, y: 8, vy: -16, s: 1.2, life: 1.1 });
    r.kick({ ear: 8 });
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, b: 0 });
    yield r.w8(150);
  },
  // One corner up, and everybody is quiet. It thinks about that. Yes, yes. Go on.
  *decrees(r) {
    r.to({ sy: 1.1, ex: 0, ey: -16, ear: 1.3, gy: -3, oL: 0.7, oR: 0.7, b: -4 }, 1.2);
    r.hat.vy = -40;
    yield r.w8(620);
    r.to({ ex: -28, ey: 44, ear: 0.6, b: 4, gx: 5 });
    yield r.w8(420);
    // Two small waves, from below.
    r.to({ ex: 10, ey: 52, ear: 0.8, b: -3, gx: -5 }, 0.8);
    yield r.w8(160);
    for (let i = 0; i < 2; i++) {
      r.kick({ ey: -90 });
      yield r.w8(200);
    }
    r.to({ ex: 0, ey: 0, b: 0, gx: 0, gy: 0, sy: 1 });
    yield r.w8(200);
  },
  // It has weather in its sleeve.
  *thunders(r) {
    r.to({ sy: 1.12, brow: 0.7, oL: 0.8, oR: 0.8, ex: 10, ey: -20, ear: 1.4, b: -5 }, 1.2);
    yield r.w8(420);
    r.burst("spark", 9, () => ({ x: 104 + rnd(-6, 6), y: 12 + rnd(-6, 6), vx: rnd(-160, 160), vy: rnd(-160, 100), s: rnd(0.7, 1.2), life: rnd(0.25, 0.5) }));
    r.hat.vy = -90;
    r.kick({ sy: 3, ear: 9 });
    S.pat();
    yield r.w8(420);
    r.to({ brow: 0, oL: 1.2, oR: 1.2, ex: 0, ey: 0, b: 0, sy: 1 });
    r.fx("puff", { x: 104, y: 14, vy: -14, s: 0.8, grow: 0.5, life: 0.8 });
    yield r.w8(380);
  },
  // Arms crossed over its chest, and the one on its forehead has a look round.
  *reigns(r) {
    r.to({ sy: 1.08, ex: -40, ey: 60, ear: 0.6, ax: 0, ay: 0, oL: 0.6, oR: 0.6, gy: -2 }, 0.9);
    yield r.w8(350);
    for (const s of [1, -1]) {
      charms({ up: 1, look: s, wide: 1.2 });
      yield r.w8(380);
    }
    charms({ hiss: 1 });
    yield r.w8(200);
    charms({ hiss: 0, look: 0, up: 0, wide: 1 }, 0.5);
    yield r.w8(160);
    r.to({ ex: 0, ey: 0, gy: 0, sy: 1, oL: 1, oR: 1 });
    yield r.w8(250);
  },
  *ninjaPose(r) {
    r.to({ sy: 0.72, b: -7, oL: 0.6, oR: 0.6, brow: 0.6, rx: 10 }, 1.5);
    yield r.w8(380);
    r.kick({ sy: 5 });
    r.to({ sy: 1.06, b: 5, rx: 0, lx: -8 });
    yield r.w8(420);
    r.to({ brow: 0, lx: 0 });
  },
};
// Puts something else on. Behind a cloud, so that nobody sees it without.
CLIPS.dresses = function* (r) {
  const to = dressed.next || dressed.name;
  r.to({ sy: 0.8, oL: 1.2, oR: 1.2, ear: -0.3 });
  yield r.w8(200);
  r.to({ sy: 1.12, ear: 0.8 });
  r.squeeze = true;
  r.tw("turn", 6, 900, ease);
  for (let i = 0; i < 9; i++) {
    r.burst("puff", 2, () => ({ x: rnd(22, 98), y: rnd(34, 106), vx: rnd(-60, 60), vy: rnd(-50, 10), s: rnd(0.9, 1.6), grow: 0.5, life: rnd(0.45, 0.8) }));
    if (i === 4) changeInto(r, to);
    if (i % 2) r.burst("bit", 2, () => ({ x: 60, y: rnd(40, 90), vx: rnd(-190, 190), vy: rnd(-200, -40), g: 520, vr: rnd(-500, 500), col: pick(["#ff7d9a", "#ffd84d", "#7fa3ff", "#5fd48a"]), s: rnd(0.9, 1.6), life: 0.8 }));
    yield r.w8(100);
  }
  r.m.turn = 0;
  r.squeeze = false;
  r.to(pose({ ear: 1, oL: 1.2, oR: 1.2 }));
  r.kick({ sy: 3, ear: 9 });
  r.burst("twinkle", 4, () => ({ x: rnd(24, 96), y: rnd(26, 100), vy: -8, s: rnd(0.6, 1.1), life: rnd(0.5, 0.9) }));
  yield r.w8(450);
  const f = FLOURISH[suit().flourish];
  if (f) yield* f(r);
  else {
    // Looks down at itself.
    r.to({ gx: -5, gy: 7, ear: 0.4 });
    yield r.w8(420);
    r.to({ gx: 5 });
    yield r.w8(380);
    r.to({ gx: 0, gy: 0, oL: 0, oR: 0, c: -1, ear: 1.1 });
    yield r.w8(500);
  }
  rest(r);
};
function changeInto(r, name) {
  if (name !== dressed.name) r.scarf = null;
  dressed.name = name;
  dressed.next = "";
  r.hat.back = 0;
  r.hat.up = 0;
  r.hat.kind = plainHat(r);
  r.hat.at = r.hat.kind ? 1 : 0;
  r.kick({ ear: 6 });
}
