// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What happens to the things that Tab has in its corners when something interrupts it, what it does when the paper clip
// turns up, and the sunglasses.

// Where the middle of a thing is in its own drawing, how far it reaches down from there, and what can become of it, with
// how often. The last ones are rare on purpose.
const THINGS = {
  book: { c: [60, 103], low: 7, ends: { bounce: 4, flap: 2, bonk: 1, explode: 0.8 } },
  mug: { c: [103, 98], low: 12, ends: { shatter: 4, upright: 1.6, bounce: 1.5, explode: 0.8 } },
  balloon: { c: [0, -54], low: 22, ends: { jet: 3, soar: 3 } },
  brolly: { c: [-24, -30], low: 34, ends: { soar: 4, bounce: 2, jet: 0.6 } },
  bell: { c: [-6, 5], low: 15, ends: { thud: 5, bounce: 0.7 } },
  bulb: { c: [0, -28], low: 24, ends: { shatter: 5, bounce: 1.4, explode: 0.6 } },
  pencil: { c: [0, -20], low: 5, ends: { bounce: 1 } },
  heart: { c: [0, -20], low: 18, ends: { shatter: 2, soar: 3 } },
};
const COLORS = { book: ["#ffd84d", "#fff6c9", "#c99a12"], mug: ["#ff9fb2", "#ff9fb2", "#6b3a2a"], balloon: ["#ff6b7f"], brolly: ["#ffd84d"], bell: ["#4b5160", "#a3483f"], bulb: ["#e9efff", "#c9d4ff", "#ffffff", "#b7bed8"], heart: ["#ff7d9a"], pencil: ["#ffd84d", "#ffe0b5", "#ff8fa8"], shades: ["#1d1926"], hat: ["#e5405e", "#ffffff"] };
function weighted(ends) {
  const all = Object.keys(ends);
  let x = Math.random() * all.reduce((a, n) => a + ends[n], 0);
  for (const n of all) if ((x -= ends[n]) <= 0) return n;
  return all[0];
}

// Lets go of what it has. far: thrown away for good, otherwise it just slips out.
function toss(r, far = false) {
  const what = r.prop,
    thing = THINGS[what];
  if (!thing) return null;
  const at = r.propAt || [60, 80],
    s = r.m.x > r.U / 2 ? -1 : 1,
    d = Math.random() < 0.7 ? s : -s;
  const f = {
    what,
    thing,
    m: Object.assign({}, r.m),
    x: r.m.x + r.inward - 60 + at[0] + (PROP[what].at === "fix" ? thing.c[0] + (what === "mug" ? r.m.mx : 0) : thing.c[0]),
    y: r.oy() + at[1] + thing.c[1] + (what === "mug" ? r.m.my : 0),
    rot: what === "mug" ? r.m.ma : 0,
    k: clamp(r.v.pr, 0.2, 1.2),
    vx: far ? d * rnd(150, 330) : d * rnd(25, 70),
    vy: far ? rnd(-560, -380) : rnd(-190, -90),
    vr: far ? d * rnd(300, 800) : d * rnd(40, 160),
    end: weighted(thing.ends),
    age: 0,
    hits: 0,
    rest: 0,
    gone: 1,
  };
  f.m.mx = f.m.my = f.m.ma = 0;
  r.prop = "";
  r.v.pr = r.g.pr = 0;
  r.w.pr = 0;
  r.flung.push(f);
  if (r.flung.length > 4) r.flung.shift();
  r.run();
  return f;
}

// One step of the things that fly around. true while it has to go on.
function flying(r, dt) {
  for (const f of r.flung) {
    f.age += dt;
    if (f.m.lit) f.m.lit = f.age > 0.45 ? 0 : Math.random() < 0.3 ? 0.15 : 0.9; // without a thread to stand on
    if (f.end === "soar" || f.end === "jet" || f.away) {
      if (f.end === "jet") {
        // The air goes out of it, and it goes everywhere.
        f.vx += Math.sin(f.age * 17 + f.hits) * 3200 * dt;
        f.vy += (Math.cos(f.age * 13) * 2600 - 500) * dt;
        f.vx *= 1 - 2 * dt;
        f.vy *= 1 - 2 * dt;
        f.rot += 900 * dt;
        f.k = Math.max(0.2, f.k - dt * 0.55);
      } else {
        f.vy += (-90 - f.vy) * Math.min(1, dt * 2.2);
        f.vx += Math.sin(f.age * 4) * 120 * dt;
        f.rot += (Math.sin(f.age * 3) * 14 - f.rot) * Math.min(1, dt * 3);
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.age > (f.end === "jet" ? 1.1 : 1.6)) f.gone -= dt * 2.4;
      if (f.end === "jet" && f.gone < 0.6) {
        shards(r, f, 5);
        f.gone = 0;
      }
      continue;
    }
    if (f.rest) {
      f.rest -= dt;
      if (f.rest <= 0) f.gone -= dt * 3;
      if (f.rest < 0) f.rest = -1e-6;
      continue;
    }
    f.vy += 1500 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.rot += f.vr * dt;
    f.x = clamp(f.x, 12, r.U - 12);
    const floor = 110 - r.fl - f.thing.low * f.k;
    if (f.vy > 0 && f.y >= floor) {
      f.y = floor;
      f.hits++;
      ending(r, f);
    }
  }
  r.flung = r.flung.filter((f) => f.gone > 0);
  return r.flung.length > 0;
}
const here = (r, f) => ({ x: f.x - r.m.x - r.inward + 60, y: f.y - r.oy() });
function shards(r, f, n, fast = 1) {
  const at = here(r, f),
    col = COLORS[f.what];
  r.burst("bit", n, (i) => ({ x: at.x, y: at.y, vx: rnd(-190, 190) * fast, vy: rnd(-260, -40) * fast, g: 620, vr: rnd(-600, 600), col: col[i % col.length], s: rnd(1, 2.1), life: rnd(0.6, 1) }));
}
// It meets the ground.
function ending(r, f) {
  const at = here(r, f);
  S.land(0.6);
  if (f.end === "explode") {
    // Nobody knows why.
    f.gone = 0;
    r.fx("boom", { x: at.x, y: at.y - 8, vy: 0, s: 1, grow: 0.9, life: 0.34 });
    shards(r, f, 16, 1.9);
    r.burst("puff", 7, (i) => ({ x: at.x + rnd(-16, 16), y: at.y - rnd(0, 26), vx: rnd(-90, 90), vy: rnd(-90, -15), s: rnd(0.9, 1.7), grow: 0.6, life: rnd(0.6, 1.1) }));
    const d = Math.sign(r.m.x - f.x) || 1;
    if (Math.abs(r.m.x - f.x) < 190) {
      // Black in the face, and then it shakes that off in its own time.
      r.tw("soot", 0.8, 80);
      r.later(900, () => r.tw("soot", 0, 1600));
      r.kick({ b: 190 * d, ear: 16, sy: -4 });
      if (!r.air && r.m.y < 1) r.jump(240);
    }
    return;
  }
  if (f.end === "shatter") {
    f.gone = 0;
    shards(r, f, 11);
    return;
  }
  if (f.end === "thud") {
    // Heavy. Everything that stands around is lifted off the ground.
    f.vx = f.vy = f.vr = 0;
    f.rot = 0;
    f.rest = 0.9;
    r.burst("dust", 4, (i) => ({ x: at.x + (i - 1.5) * 22, y: 108, vx: (i - 1.5) * 50, vy: -14, s: 0.9, life: 0.6 }));
    if (!r.air && r.m.y < 1) r.jump(210);
    return;
  }
  if (f.end === "upright") {
    // As if that had been the plan.
    f.vx = f.vy = f.vr = 0;
    f.rot = 0;
    f.rest = 1.5;
    r.fx("twinkle", { x: at.x + 10, y: at.y - 16, vy: -6, s: 1, life: 0.7 });
    return;
  }
  if (f.end === "flap") {
    // It is a kind of bird.
    f.away = true;
    f.end = "soar";
    f.flaps = true;
    f.age = 0;
    f.rot = 0;
    f.vy = -120;
    f.vx = (Math.sign(f.vx) || 1) * 60;
    return;
  }
  if (f.end === "bonk" && f.hits === 1) {
    // Comes back.
    f.vy = -560;
    f.vx = (r.m.x - f.x) / 0.62;
    f.vr = -f.vr;
    r.later(560, () => {
      if (Math.abs(r.m.x - f.x) > 60 || r.air) return;
      r.kick({ sy: -6, ear: 10 });
      r.squeeze = true;
      r.later(260, () => { r.squeeze = false; });
      f.vy = -150;
      f.vx = 110 * (Math.random() < 0.5 ? -1 : 1);
    });
    return;
  }
  if (f.hits > 2 || Math.abs(f.vy) < 150) {
    f.rest = 0.7;
    f.rot = Math.round(f.rot / 180) * 180 + (f.what === "pencil" ? 90 : 0);
    return;
  }
  f.vy *= -0.45;
  f.vx *= 0.7;
  f.vr *= 0.6;
}
function paintFlung(r, g) {
  for (const f of r.flung) {
    const at = here(r, f),
      k = f.k * clamp(f.gone, 0, 1);
    if (k < 0.02) continue;
    g.save();
    g.move(at.x, at.y);
    g.turn(f.rot, 0, 0);
    g.size(k * (f.flaps ? 0.55 + 0.45 * Math.abs(Math.sin(f.age * 13)) : 1), k);
    if (f.what === "hat") {
      g.move(0, 12);
      drawHat(g, f.hat, Math.sin(f.age * 9) * 12);
    } else if (f.what === "shades") shades(g, 0, 0, 1, 1, 2);
    else {
      g.move(-f.thing.c[0], -f.thing.c[1]);
      g.lit(1);
      PROP[f.what].p(g, f.m);
      g.lit(0);
    }
    g.restore();
  }
}

// ---- sunglasses ----

// w: how wide, 1 is normal. shine: where the reflection is, from -1 to 1.
function shades(g, x, y, w, h, shine) {
  g.save();
  g.move(x, y);
  g.size(w, h);
  const lens = "M-25 -7H-3Q-2 6 -11 8H-15Q-25 7 -25 -7ZM25 -7H3Q2 6 11 8H15Q25 7 25 -7Z";
  g.path(lens + "M-4 -6H4", "#1d1926", "#1d1926", 2.6, 1);
  g.path("M-21 -4L-16 -4L-19 2ZM7 -4L12 -4L9 2Z", "#5b5578", "", 0, 1);
  if (Math.abs(shine) < 1) {
    const q = shine * 23;
    g.path(`M${f1(q - 2)} -6L${f1(q + 3)} -6L${f1(q - 1)} 6L${f1(q - 6)} 6Z`, "#ffffff", "", 0, 0.9 * (1 - Math.abs(shine)));
  }
  g.restore();
}
// Out from behind the folded corner and onto the face: from there to there in one go.
function* putOn(r) {
  r.to({ ear: 0.9, gx: 4, gy: -5, oL: 0.8, oR: 0.8 });
  yield r.w8(160);
  r.m.low = 0;
  r.kick({ ear: 7 });
  yield r.tw("shade", 1, 340, out);
  r.kick({ sy: -2.2, b: 25 });
  r.to({ ear: 0.4, gx: 0, gy: 0 });
  r.m.shine = -1;
  r.tw("shine", 1, 620);
  r.fx("twinkle", { x: 84, y: 76, vy: 0, s: 0.9, life: 0.55 });
  yield r.w8(380);
}
function* takeOff(r) {
  r.to({ ear: 0.9, oL: 0.9, oR: 0.9 });
  r.m.low = 0;
  yield r.tw("shade", 0, 280, inn);
  r.kick({ ear: -6 });
  yield r.w8(120);
}
const COOL = {
  // Leans back and nods, slowly.
  *nod(r) {
    r.to({ b: -11, t: -4, sy: 1.04, lx: -3 }, 0.5);
    yield r.w8(420);
    for (let i = 0; i < 2; i++) {
      r.to({ sy: 0.95, b: -7 }, 0.8);
      yield r.w8(230);
      r.to({ sy: 1.05, b: -12 }, 0.8);
      yield r.w8(260);
    }
    yield r.w8(400);
  },
  // A few steps as if the panel were a stage.
  *strut(r) {
    const s = r.m.x > (r.lo + r.hi) / 2 ? -1 : 1;
    for (let i = 0; i < 2; i++) {
      yield go(r, clamp(r.m.x + 46 * s, r.lo, r.hi), { v: 58, rate: 7, lean: -9 });
      r.to({ b: -8 * s, bum: 8 * s });
      yield r.w8(260);
      r.to({ bum: 0 });
    }
    r.m.shine = -1;
    yield r.tw("shine", 1, 500);
  },
  // Lets them slide down, looks over them, winks, and pushes them up again.
  *over(r) {
    r.to({ b: 5, gy: -1, oL: 0.75, oR: 0.75 });
    yield r.tw("low", 13, 420);
    yield r.w8(420);
    r.to({ oR: 0.05, c: 0.6 });
    yield r.w8(260);
    r.to({ oR: 0.75 });
    yield r.w8(380);
    r.to({ ex: -8, ey: 14 }, 1.5);
    yield r.tw("low", 0, 150);
    r.to({ ex: 0, ey: 0, b: -8 });
    r.m.shine = -1;
    yield r.tw("shine", 1, 520);
  },
  // Turns around once, on one corner, and stands there as if nothing had happened.
  *twirl(r) {
    r.to({ sy: 1.12, ay: -8 });
    yield turn(r, 2, 420);
    r.m.turn = 0;
    r.to({ t: 9, b: 7, sy: 0.98, ay: 0, lx: 6 });
    r.m.shine = -1;
    yield r.tw("shine", 1, 520);
    yield r.w8(700);
  },
  // Behind it something goes off. It does not look.
  *blast(r) {
    r.to({ b: -5, t: -2 });
    yield r.w8(500);
    const s = r.m.x > r.U / 2 ? -1 : 1;
    r.fx("boom", { x: 60 - 70 * s, y: 84, vy: 0, s: 1, grow: 0.9, life: 0.34 });
    r.burst("puff", 5, () => ({ x: 60 - 70 * s + rnd(-14, 14), y: rnd(70, 100), vx: rnd(-50, 50), vy: rnd(-80, -20), s: rnd(0.8, 1.4), grow: 0.5, life: rnd(0.6, 1) }));
    r.kick({ ear: 12 });
    yield go(r, clamp(r.m.x + 70 * s, r.lo, r.hi), { v: 44, rate: 6, lean: -5 });
    yield r.w8(400);
  },
};
let lastCool = "",
  coolAt = -1e9;
function* pose3(r) {
  coolAt = Clock.now;
  yield* putOn(r);
  lastCool = weighted({ nod: 3, strut: 3, over: 3, twirl: 2, blast: lastCool === "blast" ? 0 : 0.7, [lastCool || "nod"]: 0 });
  yield* COOL[lastCool](r);
  r.to({ t: 0, b: 0, lx: 0, sy: 1, gx: 0, gy: 0 });
  yield r.w8(250);
  yield* takeOff(r);
  rest(r);
}
// After something that went really well. Not every time, or it would not be special.
function* swagger(r, chance = 0.4) {
  if (r.nerves > Clock.now || r.toy || r.air || Math.abs(r.m.y) > 2 || Clock.now - coolAt < 60000 || Math.random() > chance) return false;
  yield* pose3(r);
  return true;
}
CLIPS.cool = function* (r) {
  yield* pose3(r);
};

// ---- the paper clip turns up ----

// With something in its corners: what is more important is clear at once, more or less.
const LETGO = {
  // Over the shoulder, without looking.
  *shoulder(r) {
    r.to({ oL: 1.35, oR: 1.35, ear: 1.2, gx: 0 });
    yield r.w8(260);
    r.to({ b: -14, sy: 1.1 }, 1.5);
    toss(r, true);
    yield r.w8(160);
    r.to({ b: 4, sy: 1 });
  },
  // This one. That one. This one...
  *torn(r) {
    for (let i = 0; i < 3; i++) {
      r.to({ gx: 2, gy: 7, b: 5, oL: 1, oR: 1 }, 1.4);
      yield r.w8(150);
      r.to({ gx: clamp((toy.cx - r.m.x) / 14, -8, 8), gy: -6, b: -4, oL: 1.4, oR: 1.4 }, 1.4);
      yield r.w8(170);
    }
    toss(r, true);
    r.jump(230);
    yield r.w8(250);
  },
  // Forgets that it was holding something.
  *forgets(r) {
    r.to({ oL: 1.5, oR: 1.5, ear: 1.3, sy: 1.1, gy: -5 });
    yield r.w8(420);
    toss(r, false);
    yield r.w8(380);
    r.to({ gy: 7, oL: 0.9, oR: 0.9 });
    yield r.w8(220);
  },
  // Winds up like a pitcher.
  *pitch(r) {
    r.to({ b: 14, t: 6, sy: 0.86, ear: -0.4, oL: 0.6, oR: 0.6 });
    yield r.w8(260);
    yield turn(r, 2, 260);
    r.m.turn = 0;
    const f = toss(r, true);
    if (f) f.vx *= 1.5;
    r.to({ b: -16, t: -6, sy: 1.12 }, 1.7);
    yield r.w8(200);
    r.to({ b: 0, t: 0, sy: 1 });
  },
};
const SEES = {
  // Runs on the spot first.
  *engine(r) {
    r.dir = toy.cx > r.m.x ? 1 : -1;
    r.rate = 34;
    r.to({ ga: 1, b: 13 * r.dir, ear: -0.6, oL: 1.3, oR: 1.3 });
    for (let i = 0; i < 7; i++) {
      dust(r, 1, r.dir);
      yield r.w8(85);
    }
    r.to({ ga: 0, b: 0 });
  },
  // Looks, looks away, and looks again.
  *twice(r) {
    const s = toy.cx > r.m.x ? 1 : -1;
    r.to({ gx: 7 * s, gy: -4 });
    yield r.w8(260);
    r.to({ gx: -5 * s, gy: 1, oL: 0.8, oR: 0.8 });
    yield r.w8(420);
    r.to({ gx: 8 * s, gy: -5, oL: 1.6, oR: 1.6, ear: 1.3, sy: 1.22 }, 1.9);
    r.kick({ ear: 9 });
    r.jump(120);
    yield r.w8(300);
  },
  // Does not care. Not at all. Well.
  *bored(r) {
    const s = toy.cx > r.m.x ? 1 : -1;
    r.to({ gx: -6 * s, oL: 0.55, oR: 0.55, b: -4 * s });
    r.fx("note", { x: 60 - 34 * s, y: 40, vx: -14 * s, vy: -24, sway: 5, s: 0.9, life: 1.2 });
    yield r.w8(520);
    r.to({ gx: 7 * s });
    yield r.w8(240);
    r.to({ gx: -6 * s });
    yield r.w8(260);
    r.to({ oL: 1.4, oR: 1.4, gx: 7 * s, b: 5 * s, ear: 1.2 }, 1.6);
    yield r.w8(160);
  },
  // Too much joy for one sheet.
  *faints(r) {
    r.to({ oL: 1.6, oR: 1.6, sy: 1.15, ear: 1.3 });
    r.fx("heart", { x: 92, y: 30, vy: -30, sway: 5, s: 1, life: 1 });
    yield r.w8(240);
    r.to({ oL: 0, oR: 0, c: -1 });
    yield r.tw("spin", 86, 300, inn);
    dust(r, 3);
    yield r.w8(330);
    yield r.tw("spin", 0, 170, out);
    r.jump(220);
    yield r.w8(200);
  },
  *top(r) {
    r.to({ oL: 1.3, oR: 1.3, sy: 1.1 });
    yield turn(r, 4, 620);
    r.m.turn = 0;
    r.to({ b: 9, oL: 1, oR: 0.6 });
    yield r.w8(180);
    r.to({ b: 0 });
  },
  // Springs up and down with every bit of it.
  *boing(r) {
    for (const v of [130, 190, 260]) {
      r.to({ sy: 0.7, ear: -0.3 }, 1.7);
      yield r.w8(80);
      r.to({ sy: 1.14, ear: 1, oL: 1.4, oR: 1.4 }, 1.7);
      r.jump(v);
      yield r.w8((v / G) * 2000 + 20);
    }
  },
  *wiggle(r) {
    r.to({ sy: 0.7, lx: -8, rx: 8, ear: -0.4, oL: 1.5, oR: 1.5, gy: -5 });
    for (let i = 0; i < 8; i++) {
      r.kick({ bum: i % 2 ? 110 : -110 });
      yield r.w8(75);
    }
    r.to({ lx: 0, rx: 0 });
  },
  *shades(r) {
    yield* putOn(r);
    r.to({ b: -9, sy: 1.04 });
    yield r.w8(380);
    r.m.shade = 0;
    lose(r, true);
    r.to({ oL: 1.6, oR: 1.6, ear: 1.2, b: 0 });
    yield r.w8(180);
  },
};
// The sunglasses fall off.
function lose(r, far) {
  const s = Math.random() < 0.5 ? -1 : 1;
  r.flung.push({ what: "shades", thing: { c: [0, 0], low: 6 }, m: r.m, x: r.m.x + r.inward, y: r.oy() + 84, rot: 0, k: 1, vx: s * (far ? 170 : 60), vy: far ? -420 : -170, vr: s * (far ? 500 : 130), end: "bounce", age: 0, hits: 0, rest: 0, gone: 1 });
  r.run();
}
// The wind takes what it has in its corners, or the sunglasses off its face, while it is being moved. Careless of it.
function swept(r, v) {
  const d = Math.sign(v) || (Math.random() < 0.5 ? -1 : 1),
    cool = r.m.shade > 0.5;
  if (cool) {
    r.m.shade = r.m.low = 0;
    r.tws.delete("shade");
    lose(r, true);
  } else if (!toss(r, true)) return;
  const f = r.flung[r.flung.length - 1];
  f.vx = -d * rnd(230, 420);
  f.vy = rnd(-560, -400);
  f.vr = -d * rnd(500, 1000);
  if (cool) f.end = weighted({ bounce: 3, flap: 2.4, upright: 1.6, shatter: 1 });
  r.kick({ sy: 3, ear: 14, b: -90 * d });
  r.oops = { at: Clock.now, last: Clock.now, f, d: -d, dropped: false, s: { k: 0, gx: 0, gy: 0, oL: 1, oR: 1, ear: 0.6, ex: 0, ey: 0, bl: 0, up: 0, mouth: 0, lid: 1 } };
  r.run();
}
// Looks after them, snatches at them with the folded corner, misses, and then it is embarrassed. This only lies over
// whatever else it does, because it is being carried about meanwhile.
function clumsy(r) {
  const o = r.oops,
    t = Clock.now - o.at,
    f = o.f,
    s = o.s,
    seen = r.flung.includes(f);
  if (seen) o.d = Math.sign(f.x - r.m.x) || o.d;
  const dx = seen ? clamp((f.x - r.m.x) / 14, -9, 9) : 8 * o.d,
    dy = seen ? clamp((f.y - r.oy() - 80) / 14, -8, 5) : 4,
    q = t - 240;
  let to;
  if (t < 240) to = { k: 1, gx: dx, gy: dy, oL: 1.6, oR: 1.6, ear: 1.3, ex: 0, ey: -6, bl: 0, up: 1, mouth: 0, lid: 1 };
  else if (t < 1000) {
    // Got it... no... got it... no.
    const reach = Math.max(0, Math.sin((q / 253) * Math.PI));
    to = { k: 1, gx: dx, gy: dy, oL: 1.45, oR: 1.45, ear: 1.1, ex: (o.d > 0 ? 30 : -40) * reach, ey: (o.d > 0 ? -18 : -26) * reach, bl: 0, up: 0.8, mouth: 0, lid: 1 };
  } else if (t < 1480) {
    // Gone. Looks straight at you, hoping that nobody has seen it.
    to = { k: 1, gx: 0, gy: 0, oL: 1.15, oR: 1.15, ear: -0.35, ex: 0, ey: 0, bl: 0.3, up: 0, mouth: 0, lid: t > 1180 && t < 1270 ? 0 : 1 };
  } else {
    const away = t > 2050 ? -1 : 1;
    if (!o.dropped) {
      o.dropped = true;
      sweat(r, -o.d);
    }
    to = { k: t < 2650 ? 1 : 0, gx: 7 * o.d * away, gy: -5, oL: o.d > 0 ? 0.95 : 0.62, oR: o.d > 0 ? 0.62 : 0.95, ear: 0.8, ex: Math.sin(t / 45) * 5, ey: 3, bl: 1, up: 0.7, mouth: 1, lid: t > 2050 && t < 2130 ? 0 : 1 };
  }
  const dt = Clock.now - o.last,
    slow = 1 - Math.exp(-dt / 48),
    fast = 1 - Math.exp(-dt / 22);
  o.last = Clock.now;
  for (const k in to) s[k] += (to[k] - s[k]) * (k === "ex" || k === "lid" ? fast : slow);
  const v = Object.assign({}, r.v);
  for (const k of ["gx", "gy", "oL", "oR", "ear", "ex", "ey", "bl"]) v[k] = mix(v[k], s[k], s.k);
  v.lid = mix(v.lid, s.lid, s.k);
  v.c = mix(v.c, 0, s.k);
  return v;
}
// Raised eyebrows, one higher than the other, and a small crooked smile that asks not to be asked.
function oopsMouth(r, g, W, thin) {
  const s = r.oops.s,
    a = s.k * thin;
  if (a < 0.05) return;
  if (s.up > 0.05)
    for (const i of [0, 1]) {
      const [x, y] = W((i ? 74 : 46) + s.gx, 66 - (i ? 3 : 0) * s.mouth + s.gy * 0.7, 0, 1),
        t = (i ? 1 : -1) * 2.2 * s.up;
      g.path(`M${f1(x - 5.5 * thin)} ${f1(y - t * 0.2)}Q${f1(x)} ${f1(y - 4)} ${f1(x + 5.5 * thin)} ${f1(y + t)}`, "", "#1d1926", 2.6, Math.min(1, s.up) * s.k);
    }
  if (s.mouth > 0.05) {
    const [x, y] = W(60 + s.gx * 0.8, 98, 0, 1);
    g.path(`M${f1(x - 6 * a)} ${f1(y - 0.5)}Q${f1(x - 3 * a)} ${f1(y - 3.4)} ${f1(x)} ${f1(y)}Q${f1(x + 3 * a)} ${f1(y + 3)} ${f1(x + 7 * a)} ${f1(y - 2.5)}`, "", "#1d1926", 2.6, s.mouth * s.k);
  }
}
let lastSeen = "";
function* seesClip(r) {
  const all = r.prop && THINGS[r.prop] ? LETGO : SEES;
  // It does not have two pairs of sunglasses.
  const spare = !r.flung.some((f) => f.what === "shades");
  lastSeen = pick(Object.keys(all).filter((n) => n !== lastSeen && (n !== "shades" || spare)));
  yield* all[lastSeen](r);
  if (r.prop) toss(r, true);
  r.to({ ga: 0, lx: 0, rx: 0, b: 0, t: 0, sy: 1, gx: 0, gy: 0, ear: 1 });
}
