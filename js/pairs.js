// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Two of them at the same time. What becomes of that is a matter of what each of them is like: one of them hunts what the other one is, or both of them
// like to play, or one of them is glad to have somebody to walk behind. Tab stands in the middle of it.

// After whom somebody runs without having to think.
const HUNTS = { cat: ["mouse", "bird"], pup: ["cat", "duck"] };
const isAfter = (a, b) => (HUNTS[a.folk] || []).includes(b.folk);
function whoElse(r, c) {
  const list = [];
  for (const n in FOLK) {
    if ((n === "bird" && r.Hh < 420) || (n === "penguin" && c.name !== "penguin" && !SEASON.winter())) continue;
    let w = (HUNTS[c.name] || []).includes(n) || (HUNTS[n] || []).includes(c.name) ? 1.5 : n === c.name ? 0.9 : 0.5;
    if (n === "snail") w *= 0.6;
    if (FOLK[n].when) w *= clamp(FOLK[n].when(), 0, 1);
    list.push([n, w * (0.1 + fresher([c.name, n].sort().join(" and "), 25))]);
  }
  return oneOf(list);
}
// Somebody has an eye on somebody else. Returns what ends that.
function eyesOn(r, w, o) {
  const me = { on: true };
  spawn((function* () {
    while (me.on && !w.gone && !o.gone) {
      w.sees = [o.x, o.y + 24 * o.k];
      yield r.w8(80);
    }
    w.sees = null;
  })());
  return () => { me.on = false; };
}
const dirTo = (a, b) => Math.sign(b.x - a.x) || 1;
const awayYet = (...all) => all.some((w) => w.gone || w.leaving);
// So far from Tab that nobody touches it.
const besideTab = (r, w, s, more = 0) => clamp(r.m.x + s * (52 + 24 * w.k + more), 26, r.U - 26);

// a: who was here first, b: who has come. Returns how it has ended, as in deeds.js.
const TOGETHER = {
  // One of them sees the other one, and the other one sees that.
  *hunt(r, c, h, p) {
    c.eyes.ends();
    c.eyes = follows2(r, h, WORRIED);
    const ends = eyesOn(r, h, p);
    h.d = dirTo(h, p);
    settlesDown(h, false);
    slide(r, h, "sq", 0.8, 160);
    p.d = dirTo(p, h);
    yield r.w8(620);
    // Its behind says that it is about to.
    for (let i = 0; i < 4; i++) {
      slide(r, h, "rot", i % 2 ? 3 : -3, 90);
      yield r.w8(110);
    }
    slide(r, h, "rot", 0, 90);
    yield* flinches(r, p, h.x);
    // Is there a corner that one could disappear round?
    const l = cornerFor(r, h, p);
    if (l && (c.how2 ? c.how2 === "corner" : Math.random() < 0.65)) {
      ends();
      return yield* roundTheCorner(r, c, h, p, l);
    }
    // The safest place is behind Tab, or on it.
    const up = p.like2.rides,
      s = Math.sign(h.x - r.m.x) || 1;
    if (up) {
      yield* gets(r, p, r.m.x - s * 44, 1.9);
      yield* mountsUp(r, p, s);
    } else {
      if (Math.abs(p.x - r.m.x) < 62) yield* gets(r, p, besideTab(r, p, dirTo(r.m, p), 14), 2);
      p.back = true;
      spawn(gets(r, p, r.m.x, 2));
    }
    startled(r, { gx: 7 * s, brow: -0.3 });
    if (Math.sign(h.x - r.m.x) === s) yield* gets(r, h, besideTab(r, h, s), 1.9);
    h.d = -s;
    // Not past Tab. It can make itself quite broad.
    const broad = { ax: -15, ay: -4, ex: 15, ey: 4, ear: 1, lx: -8, rx: 8, sy: 0.95, oL: 1.2, oR: 1.2, brow: 0.2 };
    r.to(broad, 1.1);
    c.eyes.how = Object.assign({}, broad, { b: 0 });
    let side = s;
    for (let i = 0, n = pick([2, 3]); i < n && !awayYet(h, p); i++) {
      yield r.w8(rnd(260, 520));
      if (!up) {
        // It looks round the corner on the other side.
        p.d = -side;
        spawn(gets(r, p, r.m.x - side * 34, 1.2));
        yield r.w8(520);
      }
      h.comesForward(r);
      side = -side;
      spawn(gets(r, h, besideTab(r, h, side), 1.75));
      yield r.w8(180);
      if (!up) spawn(gets(r, p, r.m.x - side * 20, 1.8));
      yield r.w8(520);
      h.d = -side;
    }
    // That will do.
    c.eyes.ends();
    cross(r, { gx: 7 * side, b: 5 * side });
    yield r.w8(240);
    r.to({ [side > 0 ? "ry" : "ly"]: -15 });
    yield r.w8(150);
    r.to({ [side > 0 ? "ry" : "ly"]: 0 }, 1.6);
    yield r.w8(70);
    r.kick({ sy: -3 });
    dust(r, 2);
    S.pat();
    ends();
    if (awayYet(h)) return "nice";
    // Hunting? Who? It looks at something far away, which is much more interesting.
    settlesDown(h);
    h.sees = [h.x + 300 * side, h.y + 60];
    h.d = side;
    slide(r, h, "lid", 0.5, 200);
    yield r.w8(900);
    r.to(Object.assign({ brow: 0, lx: 0, rx: 0, gx: 4 * side }, HANDSDOWN));
    moved("pride", 0.3);
    c.eyes = follows2(r, p, TOUCHED);
    if (up) yield* hopsDown2(r, p, -side);
    else {
      yield* gets(r, p, besideTab(r, p, -side), 0.9);
      p.back = false;
      p.comesForward(r);
    }
    if (awayYet(h, p)) return "nice";
    p.d = side;
    h.sees = null;
    if (Math.random() < 0.55) {
      getsToKnow(p, 0.2);
      delights(r, p);
      r.fx("heart", off(r, p, 0, 40 * p.k, { vy: -24, sway: 5, s: 0.7, life: 1.2 }));
      yield r.w8(700);
      return "nice";
    }
    // It has seen enough of the world for today.
    p.goesOff(-side, p.like2.run);
    yield r.w8(700);
    return "nice";
  },
  // You are it! And now you are.
  *tag(r, c, a, b) {
    c.eyes.ends();
    const L = clamp(r.m.x - 250, 40, r.U - 40),
      R = clamp(r.m.x + 250, 40, r.U - 40),
      far = (x) => (Math.abs(x - L) > Math.abs(x - R) ? L : R);
    let run = b,
      it = a;
    yield* gets(r, it, run.x - dirTo(it, run) * (it.like2.nose[0] + 14) * it.k, 1.3);
    c.eyes = follows2(r, run, { oL: 1.15, oR: 1.15, brow: 0, ear: 0.9 });
    for (let i = 0, n = pick([3, 4]); i < n && !awayYet(a, b); i++) {
      const d = dirTo(it, run);
      // There. A touch, and off it goes.
      if (it.like2.paws && !it.like2.flies) slide(r, it, "paw", 1, 90).then(() => slide(r, it, "paw", 0, 120));
      yield slide(r, it, "x", it.x + 7 * d, 90);
      run.sqV = -3.4;
      S.pat();
      r.fx("spark", off(r, run, -10 * d, 24 * run.k, { vx: 20 * d, vy: -20, s: 0.6, life: 0.4 }));
      yield slide(r, it, "x", it.x - 9 * d, 130);
      [run, it] = [it, run];
      c.eyes.ends();
      c.eyes = follows2(r, it, { oL: 1.15, oR: 1.15, brow: 0, ear: 0.9 });
      const to = far(run.x),
        s = dirTo(run, { x: to });
      spawn(gets(r, run, to, 1.8));
      yield r.w8(260);
      for (let k = 0; k < 8 && Math.abs(run.x - it.x) < 66; k++) yield r.w8(50);
      // Past Tab, one of them in front of it and one behind it. That is settled as soon as they are apart.
      if (Math.abs(run.x - r.m.x) > 60) run.back = true;
      if (Math.abs(it.x - r.m.x) > 60) {
        it.back = false;
        it.comesForward(r);
      }
      yield* gets(r, it, to - s * (it.like2.nose[0] + 16) * it.k, 1.85);
      yield r.w8(140);
    }
    if (!awayYet(a, b)) {
      // Enough. One step back, and then nobody is behind anybody any more.
      const d = dirTo(it, run);
      if (Math.abs(run.x - it.x) < 58) yield slide(r, it, "x", clamp(run.x - 58 * d, 24, r.U - 24), 260);
      a.back = b.back = false;
    }
    // Out of breath, all of them.
    c.eyes.ends();
    for (const w of [a, b]) {
      if (awayYet(w)) continue;
      w.d = dirTo(w, r.m);
      settlesDown(w);
      delights(r, w);
    }
    r.to(Object.assign({ gx: 0 }, TOUCHED));
    r.tw("dizzy", 0.5, 100);
    for (let i = 0; i < 4; i++) {
      r.to({ b: i % 2 ? -5 : 5 });
      a.sqV = b.sqV = i % 2 ? 1.4 : -1.2;
      yield r.w8(190);
    }
    r.tw("dizzy", 0, 300);
    r.to({ b: 0 });
    c.eyes = follows2(r, a, CALMLY);
    return "nice";
  },
  // Somebody leads. Everybody else walks behind.
  *line(r, c, a, b) {
    c.eyes.ends();
    const d = roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      // Behind Tab, and behind whoever walks behind Tab. Whoever walks holds its nose out, and its tail as well.
      nose = (w) => w.like2.nose[0] * w.k * 1.2 + 6,
      gap = 42 + nose(a),
      at = (i) => clamp(r.m.x - d * (gap + i * (reachOf(a).half * 1.7 + nose(b))), 24, r.U - 24);
    r.to({ gx: 4 * d, oL: 1.1, oR: 1.1 });
    for (const w of [a, b]) w.comesForward(r);
    const first = spawn(gets(r, a, at(0), 1.5));
    yield* gets(r, b, at(1), 1.5);
    yield first;
    yield r.w8(200);
    a.d = b.d = d;
    r.to({ sy: 1.08, gy: -3, oL: 0.8, oR: 0.8, ear: 1, gx: 0 });
    yield r.w8(500);
    const far = Math.min(roomAt(r, d) - 60, rnd(150, 260));
    if (far > 70) {
      const v = Math.min(62, a.like2.v * 1.2, b.like2.v * 1.2),
        ms = (far / v) * 1000,
        goes = spawn(go(r, r.m.x + far * d, { v, rate: 10, gx: 2 * d, sy: 1.06 }));
      r.fx("note", { x: 60 + 20 * d, y: 20, vx: 8 * d, vy: -22, sway: 6, s: 0.8, life: 1.3 });
      yield r.w8(150);
      slide(r, a, "x", a.x + far * d, ms, lin);
      yield r.w8(130);
      const last = slide(r, b, "x", b.x + far * d, ms, lin);
      yield goes;
      // It has stopped. Not everybody was looking.
      yield last;
      if (!awayYet(a, b)) {
        yield slide(r, b, "x", b.x + 16 * d, 120);
        b.sqV = a.sqV = -3;
        S.pat();
        yield slide(r, a, "x", a.x + 18 * d, 100);
        r.kick({ b: 60 * d, ear: 8 });
        r.to({ gx: -7 * d, oL: 1.3, oR: 1.3, sy: 1 });
        slide(r, b, "x", b.x - 12 * d, 260);
        yield slide(r, a, "x", a.x - 14 * d, 260);
      }
    }
    yield r.w8(400);
    for (const w of [a, b]) settlesDown(w);
    r.to(Object.assign({ gx: -5 * d }, TOUCHED));
    yield r.w8(600);
    c.eyes = follows2(r, a, CALMLY);
    return "nice";
  },
  // Nose to nose. What does that one smell of?
  *noses(r, c, a, b) {
    c.eyes.how = PUZZLED;
    // They meet beside Tab, not in front of it, and where somebody is who needs a day to go anywhere.
    const slow = [a, b].find((w) => w.like2.slow),
      s = slow ? dirTo(r.m, slow) : roomAt(r, 1) > roomAt(r, -1) ? 1 : -1,
      [near, far] = (a.x - b.x) * s < 0 ? [a, b] : [b, a],
      nose = (w) => w.like2.nose[0] * w.k + 3,
      x = clamp(slow ? slow.x - (slow === far ? s : -s) * nose(slow) : r.m.x + s * rnd(130, 160), 60, r.U - 60);
    a.comesForward(r);
    b.comesForward(r);
    const comes = spawn(gets(r, far, x + s * nose(far), 1));
    yield* gets(r, near, x - s * nose(near), 1);
    yield comes;
    if (awayYet(a, b)) return "meh";
    near.d = s;
    far.d = -s;
    const e1 = eyesOn(r, near, far),
      e2 = eyesOn(r, far, near);
    yield r.w8(300);
    for (let i = 0; i < pick([2, 3]); i++) {
      slide(r, near, "x", near.x + 3 * s, 120).then(() => slide(r, near, "x", near.x - 3 * s, 150));
      yield r.w8(210);
      slide(r, far, "x", far.x - 3 * s, 120).then(() => slide(r, far, "x", far.x + 3 * s, 150));
      yield r.w8(320);
    }
    e1();
    e2();
    if (Math.random() < 0.3) {
      // Oh. Of that.
      const w = pick([near, far]),
        o = w === near ? far : near;
      yield* flinches(r, w, o.x);
      o.sqV = 3;
      yield r.w8(500);
      settlesDown(o);
      yield* speaks(r, o);
      yield* gets(r, w, o.x + dirTo(o, w) * ((o.like2.nose[0] * o.k + w.like2.nose[0] * w.k) + 8), 0.6);
      w.d = dirTo(w, o);
    }
    for (const w of [near, far]) delights(r, w);
    r.fx("heart", off(r, near, s * near.like2.nose[0] * near.k, 46, { vy: -24, sway: 5, s: 0.8, life: 1.3 }));
    c.eyes.how = TOUCHED;
    yield r.w8(900);
    return "nice";
  },
};
// Up onto Tab, and there it stays, whatever Tab does.
function* mountsUp(r, w, s) {
  w.d = s;
  w.comesForward(r);
  yield* flits(r, w, r.m.x + r.v.b * 0.95 + bestSeat(r), seatHigh(r), 30);
  yield* staysUp(r, w, bestSeat(r));
  r.kick({ sy: -2.4, ear: 5 });
  settlesDown(w);
}
// What it is like up there. How high it is from 24 px left of the middle of its head to 24 px right of it, in steps of 8, while it just stands there: the sheet
// itself, and what it may have on. The last one is where one sits best, seen from the middle.
const UNCROWNED = [79, 79, 80, 79, 74, 66, 58, -9],
  CROWNS = {
    santa: [106, 112, 114, 109, 107, 66, 58, -11],
    party: [84, 110, 101, 85, 74, 66, 58, 6],
    witch: [96, 111, 119, 85, 84, 83, 58, 9],
    night: [107, 108, 106, 97, 74, 66, 58, -15],
    flower: [91, 94, 89, 79, 74, 66, 58, 4],
    cowboy: [105, 106, 107, 103, 85, 86, 85, -14],
    bow: [92, 87, 94, 98, 95, 66, 58, -14],
    cap: [95, 98, 98, 96, 88, 66, 58, -12],
    bun: [109, 112, 111, 115, 88, 66, 58, -14],
    headset: [90, 92, 93, 94, 93, 90, 83, -3],
    wizard: [115, 129, 131, 126, 86, 85, 58, 11],
    pirate: [104, 107, 106, 103, 99, 91, 58, -12],
    antenna: [85, 90, 91, 91, 91, 87, 83, 1],
    toque: [116, 117, 115, 112, 107, 66, 58, -14],
    tweed: [110, 108, 112, 103, 94, 86, 82, -17],
    slick: [94, 96, 97, 96, 91, 66, 58, -8],
    galea: [125, 126, 127, 123, 120, 113, 103, -13],
    curls: [79, 81, 80, 80, 76, 73, 58, -8],
    laurel: [95, 99, 98, 89, 81, 66, 58, -13],
    olympus: [103, 104, 106, 104, 96, 85, 72, -8],
    nemes: [103, 105, 104, 102, 97, 80, 62, -11],
    tocco: [101, 104, 103, 101, 99, 97, 58, -8],
    band: [79, 79, 80, 79, 74, 66, 58, -9],
    bonnet: [95, 100, 98, 96, 92, 81, 58, -13],
  };
function bestSeat(r) {
  return (CROWNS[r.hat.kind] || UNCROWNED)[7];
}
// How high above the floor one sits there, so far from the middle.
function seatHigh(r, aside = bestSeat(r)) {
  const q = clamp(aside / 8 + 3, 0, 6),
    i = Math.min(5, Math.floor(q)),
    at = (list) => mix(list[i], list[i + 1], q - i);
  return crownAt(r, at(UNCROWNED), at(CROWNS[r.hat.kind] || UNCROWNED)) - 1;
}
// And how high something lies that it carries up there. Whatever is soft or pointed gives way to that.
function loadHigh(r) {
  return crownAt(r, 80, Math.min(110, Math.max(...(CROWNS[r.hat.kind] || UNCROWNED).slice(0, 5)))) - 1;
}
function crownAt(r, bare, worn) {
  return r.fl + r.m.y - r.y - r.v.h + bare * r.v.sy * r.press + (worn - bare) * r.hat.at;
}
function* hopsDown2(r, w, s) {
  w.move = null;
  w.rot = 0;
  settlesDown(w, false);
  yield* flits(r, w, clamp(r.m.x + s * 74, 30, r.U - 30), r.base, 26);
}
function whatOfIt(a, b) {
  if (isAfter(a, b)) return ["hunt", a, b];
  if (isAfter(b, a)) return ["hunt", b, a];
  const list = [["noses", 1]];
  if (a.like2.plays > 0.35 && b.like2.plays > 0.35) list.push(["tag", 1.4]);
  if (!a.like2.slow && !b.like2.slow && !a.like2.flies && !b.like2.flies) list.push(["line", (a.like2.follows || 0.15) + (b.like2.follows || 0.15)]);
  return [oneOf(list), a, b];
}
// Somebody else has heard that there is something going on here.
function* joins(r, c, name = whoElse(r, c)) {
  if (!name || r.U < 700) return "meh";
  did([c.name, name].sort().join(" and "));
  const { w } = c,
    s = w.x > r.m.x ? -1 : 1,
    o = (c.other = invites(r, name, s > 0 ? r.U + 80 : -80, -s));
  if (o.like2.slow) {
    o.x = clamp(r.m.x + s * 190, 24, r.U - 24);
    o.k = 0.05;
    slide(r, o, "k", 0.92, 260, spring2);
  }
  settlesDown(w);
  const looks = eyesOn(r, w, o);
  c.eyes.ends();
  c.eyes = follows2(r, o, PUZZLED);
  // Not everybody comes from the side of the screen, see doors.js.
  const way = o.like2.slow ? null : comesInBy(r, { q: o.like2, name, side: s, way: c.way2 }, clamp(r.m.x + s * (118 + 20 * o.k), 34, r.U - 34));
  if (way) yield* takesTheWay(r, o, way, { side: s });
  if (awayYet(w, o)) {
    looks();
    return "meh";
  }
  yield* gets(r, o, clamp(r.m.x + s * (118 + 20 * o.k), 34, r.U - 34), 1.55);
  o.d = -s;
  yield r.w8(300);
  looks();
  if (awayYet(w, o)) return "meh";
  let [how, a, b] = whatOfIt(w, o);
  if (c.how) how = c.how;
  c.log = (c.log || []).concat(how);
  const out = yield* TOGETHER[how](r, c, a, b);
  // One of them has something else to do. Or both go together, that is up to them.
  if (!o.gone && !o.leaving) {
    if (!w.gone && !w.leaving && how !== "hunt" && Math.random() < 0.4) c.friends = true;
    else {
      settlesDown(o, false);
      o.back = false;
      o.goesOff(o.x > r.m.x ? 1 : -1, o.like2.v * 1.9);
      yield r.w8(700);
    }
  }
  return out;
}
