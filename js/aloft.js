// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What it feels while somebody carries it, and what of that is left when it stands on its own feet again. Nothing of this is
// kept: it is in memory only, and gone after a minute.

// sick: how its stomach is, from 0 to 1. fun, fear: what it makes of all that. acc: how hard it is pulled about right now, flips: how
// often it goes the other way, fast: its speed. lull: for how many seconds it has been rocked gently, idle: for how many nothing has
// happened at all. sleeps: it has dozed off up there.
const aloft = { on: false, at: 0, sick: 0, fun: 0, fear: 0, acc: 0, ax: 0, ay: 0, fast: 0, hard: 0, flips: 0, vx: 0, vy: 0, u: [0, 0, 0, 0], lull: 0, idle: 0, high: 0, how: "", since: 0, heaves: 0, sleeps: false, beat: 0 };
// Some have been trained for that.
const SEA_LEGS = { astronaut: 0.35, hero: 0.5, pirate: 0.55, ninja: 0.7 };
const stomachOf = () => (SEA_LEGS[dressed.name] || 1) * (isClumsy() ? 1.3 : isLazy() ? 1.15 : isCurious() ? 0.85 : 1);
// It gets better by itself, by half within twenty seconds.
function stomach() {
  const s = Math.max(0, Clock.now - aloft.at) / 1000;
  aloft.at = Clock.now;
  if (!aloft.on) aloft.sick *= Math.pow(0.5, s / 20);
  if (aloft.sick < 0.03) aloft.sick = 0;
  return aloft.sick;
}
// How green that makes it.
function greenness() {
  return clamp((stomach() - 0.14) * 1.1, 0, 0.8);
}

// The hand has it.
function liftsOff() {
  stomach();
  Object.assign(aloft, { on: true, fun: 0, fear: wary() ? 0.35 : 0, acc: 0, ax: 0, ay: 0, fast: 0, hard: 0, flips: 0, vx: 0, vy: 0, u: [0, 0, 0, 0], lull: 0, idle: 0, how: "", since: Clock.now, heaves: 0, sleeps: false, beat: 0 });
}
function setDown(r) {
  stomach();
  Object.assign(aloft, { on: false, how: "", heaves: 0 });
  r.looks = null;
  r.reeling = aloft.sick > 0.5;
}
// In every frame: what is done to it. vy: how fast it goes up.
function feelsAir(r, dt, vy) {
  if (!aloft.on) return;
  const q = aloft,
    u = q.u,
    vx = r.sway;
  q.at = Clock.now;
  const w = nears(q.vy, vy, 12, dt);
  // A mouse reports in steps. What counts is what remains when they are smoothed out.
  q.ax = nears(q.ax, (vx - q.vx) / dt, 14, dt);
  q.ay = nears(q.ay, (w - q.vy) / dt, 14, dt);
  q.vx = vx;
  q.vy = w;
  q.acc = Math.hypot(q.ax, q.ay);
  q.fast = nears(q.fast, Math.hypot(vx, w), 8, dt);
  // Whether it goes where it has just come from. That is true for whoever is shaken, and for whoever is stirred.
  for (const [i, v] of [vx, w].entries()) {
    u[i] = nears(u[i], v, 5, dt);
    u[i + 2] = nears(u[i + 2], u[i], 5, dt);
  }
  const back = vx * u[2] + w * u[3] < 0 && Math.hypot(vx, w) > 220,
    hard = clamp((q.acc - 2600) / 7600, 0, 1);
  q.hard = hard;
  q.flips = clamp(q.flips + (back ? 1.7 : -0.9) * dt, 0, 1);
  q.high = r.m.y + r.fl - r.base;
  q.sick = clamp(q.sick + (hard * q.flips > 0.03 ? 0.5 * hard * q.flips * stomachOf() : -0.03) * dt, 0, r.form ? 0.8 : 1);
  // Swung is not shaken. And flying is what every sheet of paper dreams of.
  const swings = q.fast > 150 && hard < 0.25 && q.sick < 0.3 && !wary();
  q.fun = clamp(q.fun + (swings ? (q.flips > 0.15 || q.fast > 480 ? 0.24 : 0.06) : -0.05) * dt, 0, 1);
  const scary = wary() ? 0.3 : fond() || isCurious() || dressed.name === "hero" ? 0 : (q.high > 430 ? 0.09 : 0) + (q.fast > 1500 ? 0.35 : 0);
  q.fear = clamp(q.fear + (scary || -0.09) * dt, 0, 1);
  const soft = q.fast < 270 && q.acc < 2200;
  q.lull = soft ? q.lull + dt : Math.max(0, q.lull - 7 * dt);
  q.idle = q.fast < 16 ? q.idle + dt : 0;
  // Its colour, and its eyes.
  r.tws.delete("sick");
  r.tws.delete("dizzy");
  r.m.sick = nears(r.m.sick, r.burnt ? 0 : clamp((q.sick - 0.14) * 1.1, 0, 0.8), 3, dt);
  r.m.dizzy = nears(r.m.dizzy, q.sick > 0.5 ? 1 : 0, 6, dt);
  if (q.sleeps && (q.acc > 4200 || q.fast > 800)) wokenUp(r);
}
function wokenUp(r) {
  aloft.sleeps = false;
  aloft.lull = -14;
  aloft.fear = Math.max(aloft.fear, 0.45);
  r.kick({ ear: 14, sy: 3 });
  r.to({ oL: 1.7, oR: 1.7, c: 0.5, ear: 1.1, lx: 8, rx: -8, sy: 1 }, 1.6);
  r.fx("bang", { x: 60, y: 2, vy: -14, s: 1.1, life: 0.6 });
}
// Something of its own, right below its feet.
const underFeet = (r) => (aloft.high < 190 && !r.form ? keepsakes(r).find((a) => !a.on && !a.fallen && !a.leaving && Math.abs(a.x - r.m.x) < 66 + a.body()[0]) : null);
const RANK = ["hangs", "waits", "views", "flies", "rushes", "steps", "fears", "dozes", "sleeps", "shaken", "queasy", "dizzy", "heaves"];
function howAloft(r) {
  const q = aloft,
    s = q.sick;
  if (q.heaves || s > 0.86) return "heaves";
  if (s > 0.5) return "dizzy";
  if (s > 0.22) return "queasy";
  if (q.sleeps) return "sleeps";
  if (q.hard > 0.22 && q.flips > 0.2) return "shaken";
  if (wary() || q.fear > 0.42) return "fears";
  if (underFeet(r)) return "steps";
  if (q.fun > 0.3 && q.fast > 110) return "flies";
  if (q.fast > 640) return "rushes";
  if (q.lull > 9 && (fond() || isLazy() || tiredness() > 0.4)) return "dozes";
  if (q.idle > 5.5) return "waits";
  if (q.high > 330 && q.fast < 240) return "views";
  return "hangs";
}
// Ten times a second. t: seconds since it has begun to be like that. n: how often it has been asked since then.
const AIRY = {
  hangs(r, t) {
    const q = r.time * 2.3,
      calm = t > 1.2,
      up = t % 6 > 4.6;
    // In the hand of somebody it trusts it lets itself hang.
    if (fond() && calm && aloft.fast < 90) {
      r.looks = up ? [0, -7] : null;
      r.to({ oL: up ? 0.9 : 0, oR: up ? 0.9 : 0, c: -0.8, ear: up ? 0.3 : -0.7, sy: 1.12, brow: 0, bl: inLove() ? 0.6 : 0.2, lx: 3 * Math.sin(q), rx: 3 * Math.sin(q + 2.2), ly: 0, ry: 0, ax: 0, ay: -6, ex: 0, ey: 0 }, 0.5);
      return;
    }
    r.to({ oL: 1.2, oR: 1.2, c: 0.5, ear: fond() ? -0.1 : -0.4, brow: 0, sy: 1.1, bl: 0, lx: calm ? 4 * Math.sin(q) : 0, rx: calm ? 4 * Math.sin(q + 2.2) : 0, ly: 0, ry: 0, ax: 0, ay: -8, ex: 0, ey: 0 });
    // Down there it was nice as well. And who is that?
    r.looks = t > 2.6 && t < 3.6 ? [0, -7] : null;
  },
  // Something passes underneath, and it is its own.
  steps(r) {
    const a = underFeet(r);
    if (!a) return;
    const d = a.x - r.m.x;
    r.looks = [clamp(d / 9, -8, 8), 7];
    r.to({ oL: 1.5, oR: 1.5, c: 0.5, brow: -0.8, ear: 0.3, sy: 0.86, lx: 9, rx: -9, ly: -15, ry: -15, ax: 3, ay: -5, ex: 0, ey: 0 });
  },
  // Whee!
  flies(r, t, n) {
    const d = Math.sign(r.sway) || 1,
      wild = aloft.fast > 520;
    r.looks = null;
    if (dressed.name === "hero" && aloft.fast > 260) {
      // At last. One corner first, and the other one on the hip.
      r.to({ oL: 0.85, oR: 0.85, c: 0.5, brow: 0.6, ear: 1.2, sy: 1.14, [d > 0 ? "ex" : "ax"]: 17 * d, [d > 0 ? "ey" : "ay"]: -14, lx: -5 * d, rx: -5 * d, bl: 0 });
      return;
    }
    r.to({ oL: 0, oR: 0, c: -1, brow: 0, bl: 0.45, ear: 0.9, sy: wild ? 1.14 : 1.06, ax: -9, ay: -15, ex: 7, ey: -11, lx: n % 2 ? -11 : 4, rx: n % 2 ? -4 : 11, ly: n % 2 ? -7 : 0, ry: n % 2 ? 0 : -7 });
    if (n % 3 === 2) laughs(r, { y: 40, s: rnd(0.7, 0.9) });
  },
  // Everything that is not sewn on flies about.
  shaken(r, t, n) {
    const s = n % 2 ? 1 : -1;
    r.looks = [0, 0];
    r.to({ oL: 1.55, oR: 1.55, c: 0.5, brow: -0.6, ear: 0.4 * s, sy: 1.03, bl: 0, ax: 9 * s, ay: -6, ex: 9 * s, ey: -4, lx: -9 * s, rx: -9 * s, ly: s > 0 ? -5 : 0, ry: s > 0 ? 0 : -5 }, 1.3);
    if (n % 4 === 1) r.fx("bit", { x: 60 + 26 * s, y: 60, vx: 120 * s, vy: rnd(-120, -20), g: 460, vr: 400, col: scraps(WH), s: rnd(0.6, 0.9), life: 0.6 });
  },
  // That is a lot of wind.
  rushes(r, t, n) {
    const d = Math.sign(r.sway) || 1;
    r.looks = null;
    r.to({ oL: fond() ? 0.5 : 1.5, oR: fond() ? 0.5 : 1.5, c: 0.5, brow: fond() ? 0.3 : -0.7, ear: -0.9, sy: 1.16, ax: -8 * d, ex: -9 * d, ay: -4, ey: 3, lx: -6 * d, rx: -6 * d });
    if (n % 2) r.fx("dash", { x: 60 - 40 * d, y: rnd(44, 100), vx: -150 * d, vy: 0, s: rnd(0.7, 1.2), life: 0.3 });
  },
  fears(r, t, n) {
    r.looks = aloft.high > 300 ? [n % 6 < 3 ? 2 : -2, 7] : null;
    r.kick({ b: n % 2 ? 16 : -16, ear: rnd(-2, 2) });
    r.to({ oL: 1.4, oR: 1.4, c: 0.5, brow: -0.7, ear: -0.7, sy: 0.98, bl: 0, lx: 7, rx: -7, ly: -6, ry: -6, ax: 6, ay: 4, ex: -5, ey: 5 });
  },
  // From here one can see everything.
  views(r, t) {
    const q = Math.sin(t * 1.1);
    r.looks = [7 * q, 4 + 2 * Math.cos(t * 2.2)];
    r.to({ oL: isCurious() ? 1.45 : 1.25, oR: isCurious() ? 1.45 : 1.25, c: 0.5, brow: 0, ear: isCurious() ? 1.1 : 0.4, sy: 1.08, lx: 4 * Math.sin(t * 2), rx: 4 * Math.sin(t * 2 + 2.2), ly: 0, ry: 0, ax: 0, ay: -8, ex: 0, ey: 0, bl: 0 });
  },
  // Nothing happens. It swings its legs, and hums, and looks up whether anybody is still there.
  waits(r, t, n) {
    const q = t * 3.1,
      up = t % 6 > 4.4;
    r.looks = up ? [0, -7] : [6 * Math.sin(t * 0.8), 2];
    r.to({ oL: up ? 1.15 : 0.62, oR: up ? 1.15 : 0.62, c: 0.5, brow: 0, ear: up ? 0.7 : -0.2, sy: 1.08, lx: 10 * Math.sin(q), rx: 10 * Math.sin(q), ly: -5 * Math.max(0, Math.sin(q)), ry: -5 * Math.max(0, -Math.sin(q)), ax: 0, ay: -6, ex: 0, ey: 0, bl: 0 });
    if (n % 9 === 4 && !up) r.fx("note", { x: n % 2 ? 26 : 94, y: 44, vx: n % 2 ? -10 : 10, vy: -24, sway: 5, s: 0.8, life: 1.2 });
    if (n % 60 === 50) r.fx("steam", { x: 60, y: 92, vy: 14, s: 0.8, life: 0.9 });
  },
  // Rocked like that nobody can keep their eyes open.
  dozes(r, t) {
    const q = clamp(t / 4, 0, 1),
      nods = t % 1.9 > 1.5 && q < 0.95;
    r.looks = [0, 3 * q];
    r.to({ oL: nods ? 0.75 : 0.7 * (1 - q), oR: nods ? 0.6 : 0.6 * (1 - q), c: 0.7, brow: 0, ear: -0.4 - 0.5 * q, sy: 1.1, bl: 0.2, lx: 0, rx: 0, ly: 0, ry: 0, ax: 0, ay: -4, ex: 0, ey: 4 * q }, 0.4);
    if (t > 4.4) aloft.sleeps = true;
  },
  sleeps(r, t, n) {
    r.looks = [0, 3];
    r.to({ oL: 0, oR: 0, c: 0.9, brow: 0, ear: -1, sy: 1.1 + 0.035 * Math.sin(t * 1.7), bl: 0.25, lx: 0, rx: 0, ly: 0, ry: 0, ax: 0, ay: -3, ex: 0, ey: 5 }, 0.35);
    if (n % 16 === 3) zzz(r, 0.8);
  },
  // Not so fast. Please.
  queasy(r, t, n) {
    const q = clamp((aloft.sick - 0.22) / 0.28, 0, 1);
    r.looks = [6 * Math.cos(t * 5), 5 * Math.sin(t * 5)];
    r.to({ oL: 1.35 - 0.3 * q, oR: 0.95 + 0.3 * q, c: 0.5, brow: -0.8, ear: -0.5, sy: 1.04, bl: 0, lx: 4 * Math.sin(t * 4), rx: 4 * Math.sin(t * 4 + 1), ly: 0, ry: 0, ax: 2, ay: -4, ex: -3, ey: 4 });
    if (n % 14 === 9) sweat(r, n % 28 > 14 ? 1 : -1);
  },
  // Up is where?
  dizzy(r, t, n) {
    r.looks = [0, 0];
    r.to({ oL: 1.05, oR: 1.05, c: 0.5, brow: -0.4, ear: -1, orb: 0.8, sy: 1.12, bl: 0.2, lx: 7 * Math.sin(t * 3.2), rx: 7 * Math.sin(t * 3.2 + 1.4), ly: 0, ry: 0, ax: 3 * Math.sin(t * 2.6), ay: 2, ex: 4 * Math.sin(t * 2.9 + 1), ey: 6 });
    // Hic.
    if (n % 11 === 7 && !r.form) {
      r.m.qx = 1.09;
      r.tw("qx", 1, 240, spring2);
      r.kick({ sy: 2.4, ear: 6 });
      r.fx("bubble", { x: 60 + rnd(-6, 6), y: 78, vy: -34, s: 0.4, life: 0.8 });
    }
  },
  // Too late.
  heaves(r) {
    const q = aloft,
      n = q.heaves++,
      d = Math.sign(r.sway) || r.dir || 1;
    r.looks = [0, -1];
    if (n < 9) {
      r.squeeze = false;
      r.to({ oL: 1.5, oR: 1.5, brow: -0.6, bl: 1, ear: -0.4, orb: 0, sy: n % 3 ? 1.02 : 1.1, ax: 5, ex: -5, lx: 5, rx: -5, ly: 0, ry: 0 });
      if (n % 3 === 0) {
        r.m.qx = 1.14 + n * 0.012;
        r.tw("qx", 1, 230);
        r.kick({ sy: 2.5 });
      }
    } else if (n < 23) {
      // Paper has nothing else in it.
      r.squeeze = true;
      r.to({ sy: 0.95, bl: 0, ear: -0.9, ax: 0, ex: 0, lx: 0, rx: 0 });
      r.burst("bit", 3, (k) => ({ x: 60 + 14 * d, y: 84, vx: d * rnd(30, 150) + r.sway * 0.25, vy: rnd(-110, -10), g: 560, vr: rnd(-500, 500), col: CONFETTI[(n + k * 2) % 6], s: rnd(1.1, 1.9), life: 1.1 }));
      if (n % 3 === 0) r.kick({ b: 40 * d, sy: -2 });
    } else {
      r.squeeze = false;
      q.heaves = 0;
      q.sick = 0.4;
      q.flips = 0;
      r.to({ oL: 0.5, oR: 0.5, brow: -0.4, sy: 1.08, ear: -0.7 }, 0.6);
    }
  },
};
// How it takes it, over and over again for as long as it is up there. up(): whether it still is.
function takesIt(r, up) {
  if (!up()) return;
  const q = aloft,
    to = howAloft(r),
    // It does not change its mind with every breath, except when it gets worse.
    how = to === q.how || !q.how || Clock.now - q.since > 420 || RANK.indexOf(to) > RANK.indexOf(q.how) ? to : q.how;
  if (how !== q.how) {
    if (q.how === "dizzy" || q.how === "heaves") r.to({ orb: 0 });
    if (q.how === "heaves") r.squeeze = false;
    q.how = how;
    q.since = Clock.now;
    q.beat = 0;
  }
  // Folded it has only its eyes to show for it.
  if (!r.form && !FOLDED.has(r.form)) AIRY[how](r, (Clock.now - q.since) / 1000, q.beat++);
  else if (how === "queasy" || how === "dizzy") r.to({ orb: how === "dizzy" ? 0.8 : 0 });
  Clock.after(how === "fears" ? 90 : 105, () => takesIt(r, up));
}

// ---- on its own feet again ----

// What it has to do first, after that clip. Its stomach does not care what else there is.
function aftermath(from) {
  if (stomach() > 0.28) return from === "reels" ? "" : "reels";
  if (!["drop", "fall", "landed"].includes(from)) return "";
  const { fun, fear } = aloft;
  aloft.fun = aloft.fear = 0;
  if (fear > 0.45) return "solid";
  return fun > 0.55 && !wary() ? "again" : "";
}
// The floor goes on moving. bad: how it is.
CLIPS.reels = function* (r) {
  const bad = stomach(),
    very = bad > 0.55;
  r.jump(40);
  r.tw("sick", clamp((bad - 0.1) * 1.1, 0.12, 0.8), 260);
  if (very) r.tw("dizzy", 1, 200);
  r.to(pose({ oL: very ? 1.05 : 1.3, oR: very ? 1.05 : 0.8, orb: very ? 0.8 : 0.35, brow: -0.6, ear: -0.8, sy: 0.96 }), 0.8);
  yield r.w8(250);
  // To the left. No, to the right. The feet go there first, and the rest comes after.
  let d = pick([-1, 1]);
  for (let i = 0, n = very ? 5 : 3; i < n; i++, d = -d) {
    const to = clamp(r.m.x + d * rnd(20, 46) * (0.6 + bad), r.lo, r.hi);
    r.dir = d;
    r.rate = 9;
    r.to({ ga: 0.8, b: -13 * d, t: -5 * d, gx: 6 * Math.cos(i * 1.7), gy: 5 * Math.sin(i * 1.7), lx: -5, rx: 5 }, 0.6);
    yield r.tw("x", to, 330 + rnd(0, 120));
    r.to({ ga: 0, b: 17 * d, t: 7 * d, [d > 0 ? "rx" : "lx"]: 12 * d }, 0.7);
    yield r.w8(260);
  }
  r.to({ b: 0, t: 0, gx: 0, gy: 0, lx: -7, rx: 7, sy: 0.92 }, 0.6);
  yield r.w8(300);
  if (very) {
    r.tw("dizzy", 0, 700);
    aloft.sick = 0.3;
    yield* seasick(r, () => true);
  } else {
    // It sits down, very slowly, and keeps everything where it is.
    r.to({ sy: 0.8, lx: -11, rx: 11, orb: 0, oL: 0.7, oR: 0.7, ear: -0.7 }, 0.4);
    yield r.w8(700);
    r.m.qx = 1.08;
    r.tw("qx", 1, 300);
    r.to({ oL: 1.4, oR: 1.4, bl: 0.8 });
    yield r.w8(420);
    // Down again. Good.
    r.to({ oL: 0, oR: 0, c: 0.7, bl: 0, brow: 0 }, 0.5);
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 0.9, ear: -0.4 }, 0.22);
      yield r.w8(760);
      r.to({ sy: 0.8, ear: -0.7 }, 0.22);
      r.fx("steam", { x: 86, y: 86, vx: 12, vy: -14, s: 0.8, life: 1 });
      r.tw("sick", r.m.sick * 0.55, 700);
      yield r.w8(700);
    }
  }
  aloft.sick = 0;
  r.tw("sick", 0, 900);
  // You. With that hand.
  r.to({ oL: 0.62, oR: 0.95, gy: -6, gx: 0, brow: 0.55, lx: 0, rx: 0, sy: 0.96, ear: 0.2 }, 0.6);
  yield r.w8(1000);
  yield* shakesHead(r, 3);
  if (fond() && !wary()) {
    // It is not that easy to be angry with somebody one likes.
    r.to({ brow: 0, oL: 0.9, oR: 0.9, gy: -4 }, 0.5);
    yield r.w8(400);
    glad(r, { bl: 0.4, b: 4 });
    yield r.w8(700);
  }
  rest(r);
  yield r.w8(300);
};
// Once more! Please!
CLIPS.again = function* (r) {
  r.to(pose({ oL: 0, oR: 0, c: -1, bl: 0.6, ear: 1.1 }));
  for (let i = 0; i < 2; i++) {
    r.jump(170 + 40 * i);
    laughs(r);
    yield r.w8(330);
  }
  for (let i = 0, n = inLove() ? 4 : 3; i < n; i++) {
    r.to({ oL: 1.3, oR: 1.3, c: 0.5, gx: 0, gy: -7, ear: 1.25, ex: i % 2 ? 9 : 3, ey: -17, ax: i % 2 ? -3 : -8, ay: -13, bl: 0.4 });
    r.jump(230);
    yield r.w8(410);
  }
  // Well?
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, oL: 1.35, oR: 1.35, gy: -6, sy: 1.05, lx: 3, rx: -3 }, 0.7);
  yield r.w8(700);
  for (let i = 0; i < 4; i++) {
    r.kick({ bum: i % 2 ? 80 : -80 });
    yield r.w8(110);
  }
  yield r.w8(900);
  r.blink();
  // Later, then.
  r.to({ gy: 0, oL: 1, oR: 1, sy: 0.97, lx: 0, rx: 0, ear: 0.4, bl: 0.2 }, 0.5);
  yield r.w8(500);
  warms(0.12, 0.8);
  rest(r);
  yield r.w8(250);
};
// The good old floor.
CLIPS.solid = function* (r) {
  r.squeeze = true;
  r.to(pose({ sy: 0.52, lx: -17, rx: 17, ear: -0.9, ax: -6, ay: 10, ex: 8, ey: 9 }), 1);
  yield r.w8(650);
  yield* tremble(r, 7);
  r.squeeze = false;
  // It does not move. It has always been such a nice floor.
  r.to({ oL: 0, oR: 0, c: -1, bl: 0.6 }, 0.6);
  for (let i = 0; i < 3; i++) {
    const s = i % 2 ? 1 : -1;
    r.to({ b: 7 * s, sy: 0.5 }, 0.6);
    yield r.w8(300);
    if (i === 1) r.fx("heart", { x: 60, y: 84, vy: -22, sway: 5, s: 0.7, life: 1.2 });
    r.to({ sy: 0.56 }, 0.6);
    yield r.w8(220);
  }
  r.to({ b: 0, bl: 0, oL: 0.8, oR: 0.8, c: 0.5, sy: 0.7, gx: -5, ax: 0, ay: 0, ex: 0, ey: 0 }, 0.5);
  yield r.w8(480);
  r.to({ gx: 5 });
  yield r.w8(420);
  // Up. As if there had been a crumb.
  r.to({ sy: 1.04, lx: 0, rx: 0, gx: 0, gy: 0, ear: 0.1, oL: 1, oR: 1 }, 0.6);
  yield r.w8(350);
  for (let i = 0; i < 3; i++) {
    r.to({ ex: i % 2 ? 6 : 14, ey: 34 });
    if (i % 2 === 0) dust(r, 1);
    yield r.w8(150);
  }
  r.to({ ex: 0, ey: 0 });
  rest(r);
  yield r.w8(300);
};
// It has fallen asleep in the hand, and nobody has woken it up.
CLIPS.laid = function* (r) {
  aloft.sleeps = false;
  r.to(pose({ oL: 0, oR: 0, c: 0.9, ear: -0.9, sy: 0.9, b: 5, t: 2, gy: 3 }), 0.5);
  yield r.w8(420);
  r.to({ sy: 0.82, b: 8, t: 3, ear: -1, lx: -4, rx: 5, bl: 0.2 }, 0.3);
  yield r.w8(900);
  // It turns over, half, and sighs.
  r.to({ b: 2, t: 0, sy: 0.88 }, 0.3);
  yield r.w8(700);
  r.to({ b: 9, t: 3, sy: 0.81, bl: 0 }, 0.3);
  zzz(r, 0.7);
  yield r.w8(800);
  yield* bedtime(r);
};
