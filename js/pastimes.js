// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How the seven newest ones play with the paper ball, and what they do in front of the mirror. See sports.js and mirror.js.

// ---- somebody else fetches it ----

// a comes along on side s, takes the ball, and brings it. on: where it has it then, [x, y] on the screen. Returns whether Tab has it
// now. Somebody else may have taken it in the meantime: that is how it is with balls.
function* fetches(r, s, a, on, v = 150) {
  const there = () => free() && ball.win === null && ball.quiet();
  let ok = false;
  a.sees = [ball.x, r.base + 10];
  for (let i = 0; i < 3 && there() && !ok; i++) {
    const x = ball.x + 26 * s;
    yield slide(r, a, "x", x, clamp((Math.abs(a.x - x) / v) * 1000, 260, 2600), i ? ease : out);
    ok = there() && Math.abs(ball.x - a.x) < 64;
  }
  if (!ok) return false;
  S.pat();
  a.sqV = -1.6;
  const held = [ball.x - r.m.x, ball.y - r.fl],
    from = held.slice();
  ball.tab = held;
  yield r.fn("fetch", 260, (p) => {
    const [x, y] = on();
    held[0] = mix(from[0], x - r.m.x, ease(p));
    held[1] = mix(from[1], y - r.fl, ease(p)) + Math.sin(p * Math.PI) * 14;
  }, lin);
  const x = r.m.x + 62 * s,
    ms = clamp((Math.abs(a.x - x) / v) * 1000, 300, 3600);
  a.sees = null;
  slide(r, a, "x", x, ms, ease);
  for (let t = 0; t < ms + 80 && ball.tab === held; t += 16) {
    const [u, w] = on();
    held[0] = u - r.m.x;
    held[1] = w - r.fl;
    r.g.gx = 6 * s;
    yield r.w8(16);
  }
  return ball.tab === held;
}
// From its hands into Tab's.
function* handsOver(r, s) {
  if (!ball.tab) return;
  const held = ball.tab,
    from = held.slice();
  r.to({ [s > 0 ? "ex" : "ax"]: 22 * s, [s > 0 ? "ey" : "ay"]: 24, b: 6 * s });
  yield r.fn("fetch", 320, (p) => {
    held[0] = mix(from[0], 0, ease(p));
    held[1] = mix(from[1], 88, ease(p)) + Math.sin(p * Math.PI) * 20;
  }, lin);
  S.pat();
  r.kick({ sy: -2 });
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
}
// Whoever fetches it does so on the ground.
const onFloor = (r) => Math.abs(r.fl - r.base) < 2 && ball.win === null && free();

function drawOnager(g, a) {
  const q = mix(174, 78, a.arm5) * (Math.PI / 180),
    x = 4 + Math.cos(q) * 46,
    y = -15 - Math.sin(q) * 46;
  g.path("M8 -8L20 -44M26 -8L20 -44", "", "#5b4b40", 7.4, 1);
  g.path("M8 -8L20 -44M26 -8L20 -44", "", "#b98a5a", 5, 1);
  g.path(`M4 -15L${f1(x)} ${f1(y)}`, "", "#5b4b40", 7, 1);
  g.path(`M4 -15L${f1(x)} ${f1(y)}`, "", "#c99a68", 4.6, 1);
  // The rope it is wound up with. One hears that it does not like it.
  if (a.arm5 < 0.9) g.path(`M-30 -10L${f1(mix(4, x, 0.72))} ${f1(mix(-15, y, 0.72))}`, "", "#e2c088", 1.8, 1);
  g.save();
  g.move(x, y);
  g.turn(-90 - (q * 180) / Math.PI, 0, 0);
  solid(g, "M-11 -2Q0 9 11 -2Q0 2 -11 -2Z", "#a5744a", 1.6, 0.9);
  g.restore();
  solid(g, "M-36 -13H34V-6H-36Z", "#a5744a", 2.4, 0.95);
  for (const w of [-24, 24]) {
    g.oval(w, -7, 8, 8, "#8f5f3c", "#5b4b40", 2, 1);
    g.path(`M${w - 5} -7H${w + 5}M${w} -12V-2`, "", "#5b4b40", 1.6, 1);
  }
}
const spoonOf = (a) => {
  const q = mix(174, 78, a.arm5) * (Math.PI / 180);
  return [a.x + (4 + Math.cos(q) * 46) * a.d, a.y + 15 + Math.sin(q) * 46];
};
// Up or down. wags: it has not made up its mind.
function drawThumb(g, a) {
  g.turn(mix(0, 180, a.down4) + Math.sin(a.age * 5) * 9 * a.wags, 0, 0);
  solid(g, "M-13 -4Q-14 -10 -8 -10L-5 -25Q2 -27 3 -20L1 -10H14Q19 -9 18 -4Q20 0 17 4Q18 9 13 13H-6Q-13 13 -13 6Z", "#ffd9b0", 2.4, 0.95);
  g.path("M3 -3H15M3 3H15.6M3 8.6H13", "", "#c98a5a", 1.4, 0.9);
  g.path("M-15 -5V9", "", "#e2bd63", 5, 1);
}

Object.assign(MANNERS, {
  // It buys low and sells high. In between one has to keep calm.
  economist: {
    *gives(r, s) {
      if (!ball.tab) return;
      const late = Math.random() < 0.28,
        way = [50, 66, 56, 84, 70, 106, 96, 130].concat(late ? [122, 90, 96, 44, 17] : []),
        held = [38 * s, 50],
        at4 = (n) => mix(way[Math.floor(n)], way[Math.min(way.length - 1, Math.floor(n) + 1)], n % 1),
        rises5 = (n) => at4(n) >= at4(Math.max(0, n - 0.5)),
        c = put(r, r.m.x + 38 * s, r.fl, [150, 6, 150, 170], (g, a) => {
          // It runs away behind it, as those lines do.
          let d = `M0 ${f1(-at4(a.n5))}`;
          for (let i = Math.floor(a.n5 - 0.001); i >= 0; i--) d += `L${f1((i - a.n5) * 13)} ${f1(-way[i])}`;
          g.path(d, "", WH, 6.4, 0.95);
          g.path(d, "", rises5(a.n5) ? "#3fae73" : "#d8394f", 3.4, 1);
        }, { n5: 0, d: s, back: true });
      ball.tab = held;
      r.to({ gx: 7 * s, gy: 0, oL: 0.8, oR: 0.8, b: 3 * s });
      const rides = (to, ms) =>
        r.fn("rides7", ms, (p) => {
          c.n5 = p * (to - c.n0) + c.n0;
          held[1] = at4(c.n5);
          r.g.gy = clamp((60 - held[1]) / 10, -7, 7);
          r.g[s > 0 ? "ex" : "ax"] = 14 * s;
          r.g[s > 0 ? "ey" : "ay"] = clamp(72 - held[1], -18, 50);
        }, lin);
      c.n0 = 0;
      yield rides(7, 1900);
      const tidy = () => {
        c.leave(r);
        r.to({ ex: 0, ey: 0, ax: 0, ay: 0, gy: 0 });
      };
      if (ball.tab !== held) return tidy();
      if (late) {
        // It could go on like that. It would be a pity to sell now.
        r.to({ oL: 0.5, oR: 0.5, c: 0.6 });
        yield r.w8(300);
        c.n0 = 7;
        r.to({ oL: 1.6, oR: 1.6, c: 0 });
        yield rides(way.length - 1, 900);
        if (ball.tab === held) ball.squash = 0.6;
        S.land(0.5);
        r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 12 * s, gy: 6, brow: -0.7, oL: 1.2, oR: 1.2 });
        yield r.w8(650);
        r.to({ sy: 0.88, oL: 0.5, oR: 0.5 });
        yield r.w8(420);
        // Away with it, before somebody sees that.
        r.to({ sy: 1.04, b: 15 * s, brow: 0.5 }, 1.7);
        if (ball.tab === held) throwTo(r, ball.from, { t: 0.8 });
      } else {
        // Now!
        r.fx("bang", { x: 60 + 20 * s, y: 6, vy: -16, s: 1.1, life: 0.5 });
        r.to({ b: 15 * s, sy: 1.12, oL: 1.1, oR: 1.1, [s > 0 ? "ex" : "ax"]: 30 * s }, 1.8);
        yield r.w8(70);
        if (ball.tab === held) throwTo(r, ball.from, { t: 1 });
        S.pat();
        for (let i = 0; i < 4; i++) r.fx("coin", { x: 60 + rnd(-24, 24), y: rnd(-10, 20), vx: rnd(-40, 40), vy: rnd(-90, -20), g: 420, s: rnd(0.7, 1), life: 0.8 });
      }
      tidy();
      yield r.w8(330);
      r.to({ brow: 0, b: 0 });
      if (!late) glad(r, { gx: 5 * s });
      yield r.w8(350);
    },
  },
  // It has to be marked first.
  professor: {
    *gives(r, s) {
      holds(26 * s, 54);
      r.to({ gx: 5 * s, gy: 4, oL: 0.6, oR: 0.6, b: 7 * s, brow: 0.2 });
      const a = ball.rot;
      yield r.fn("spinball", 900, (p) => { if (ball.tab) ball.rot = a + 250 * ease(p); });
      if (!ball.tab) return;
      // Hm. The creases are on the wrong side. The form, on the other hand...
      r.to({ oL: 0.5, oR: 1.1 });
      yield r.w8(330);
      if (!ball.tab) return;
      ball.rot = 0;
      for (let i = 0; i < 3; i++) {
        r.kick(s > 0 ? { ex: 90, ey: 50 } : { ax: -90, ay: 50 });
        S.pat();
        yield r.w8(110);
      }
      if (!ball.tab) return;
      const best = ball.stars >= 3;
      ball.stars = Math.min(3, ball.stars + 1);
      ball.squash = 0.8;
      r.burst("twinkle", 5, () => ({ x: 60 + 26 * s + rnd(-20, 20), y: 56 + rnd(-20, 16), vy: -10, s: rnd(0.7, 1.1), life: 0.6 }));
      holds(0, 90);
      glad(r, { gx: 0, gy: -6 });
      yield r.w8(best ? 800 : 480);
      // And now with a little more follow-through.
      r.to({ b: -13 * s, sy: 0.92, oL: 0.8, oR: 0.8 });
      yield r.w8(230);
      r.to({ b: 16 * s, sy: 1.1 }, 1.7);
      if (ball.tab) throwTo(r, ball.from);
      yield r.w8(400);
      yield* nods(r, 1);
    },
  },
  // One could throw it. One is, however, an army.
  centurion: {
    *gives(r, s) {
      if (roomAt(r, s) < 130 || !ball.tab) return yield* RETURNS.plain(r, s);
      const c = put(r, r.m.x + 88 * s, r.fl, [46, 4, 46, 66], drawOnager, { arm5: 0.55, d: s, k: 0.1 }),
        load = [c.x - r.m.x, 60],
        // It stays in the spoon as long as the spoon stays with it.
        rides = () => {
          const [x, y] = spoonOf(c);
          load[0] = x - r.m.x;
          load[1] = y - r.fl + 13;
        };
      r.to({ gx: 6 * s, oL: 0.9, oR: 0.9 });
      yield slide(r, c, "k", 1, 260, spring2);
      if (!ball.tab) return void c.leave(r);
      rides();
      const to = load.slice(),
        from = ball.tab.slice();
      // It starts out from its hand, not from the spoon.
      load.splice(0, 2, ...from);
      ball.tab = load;
      r.to({ b: 10 * s, [s > 0 ? "ex" : "ax"]: 28 * s, [s > 0 ? "ey" : "ay"]: 34 });
      yield r.fn("load", 330, (p) => {
        load[0] = mix(from[0], to[0], ease(p));
        load[1] = mix(from[1], to[1], ease(p)) + Math.sin(p * Math.PI) * 24;
      }, lin);
      r.fn("inspoon", 6000, () => { if (ball.tab === load) rides(); }, lin);
      // Winding up. Click. Click. Click.
      for (let i = 0; i < 3; i++) {
        r.to({ b: (i % 2 ? 12 : 6) * s, sy: 0.9 });
        slide(r, c, "arm5", 0.55 - (i + 1) * 0.18, 150, spring2);
        c.shake = 0.8;
        S.pat();
        yield r.w8(210);
      }
      // One eye closed, the tongue in the corner of its mouth.
      r.to({ b: 3 * s, sy: 1, [s > 0 ? "ex" : "ax"]: 10 * s, [s > 0 ? "ey" : "ay"]: -10, oL: s > 0 ? 0.05 : 0.9, oR: s > 0 ? 0.9 : 0.05, c: 0.4 });
      yield r.w8(520);
      r.to({ [s > 0 ? "ex" : "ax"]: 30 * s, [s > 0 ? "ey" : "ay"]: 12, sy: 1.1, oL: 1, oR: 1, c: -1, brow: 0.6 }, 1.8);
      const wrong = Math.random() < 0.28;
      yield slide(r, c, "arm5", 1, 125, inn);
      S.land(0.8);
      c.shake = 3;
      c.sqV = 2;
      dust(r, 3);
      if (ball.tab === load) {
        rides();
        if (wrong) {
          ball.tab = null;
          ball.own = true;
          ball.vx = (r.m.x - ball.x) / 1.16;
          ball.vy = 690;
          r.to({ gy: -7, gx: 3 * s, brow: 0, oL: 1.3, oR: 1.3, c: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
          yield* until(r, () => !free() || (ball.vy < 0 && ball.y < heart(r) + 62), 1900);
          if (free() && Math.abs(ball.x - r.m.x) < 40) {
            // That is what one has a helmet for.
            ball.vy = 230;
            ball.vx = 110 * s;
            S.land(1);
            r.hat.vy = 90;
            r.hat.vx = 240;
            r.kick({ sy: -7 });
            r.squeeze = true;
            r.burst("twinkle", 5, () => ({ x: 60 + rnd(-30, 30), y: 20 + rnd(-10, 10), vx: rnd(-60, 60), vy: rnd(-60, 0), s: 1, life: 0.6 }));
            yield r.w8(600);
            r.squeeze = false;
          }
        } else {
          throwTo(r, ball.from, { t: 1.25 });
          yield r.w8(300);
          r.to({ sy: 1.08, ex: 0, ey: 0, ax: 0, ay: 0, brow: 0.3, gy: -4 });
          yield r.w8(400);
        }
      }
      r.tws.delete("inspoon");
      r.to({ brow: 0, c: 0 });
      c.leave(r);
      yield r.w8(200);
    },
  },
  // The way one throws a discus. There are statues of that.
  socrates: {
    *gives(r, s) {
      if (!ball.tab) return;
      // Is this still the same ball that it has caught?
      holds(26 * s, 72);
      r.to({ gx: 6 * s, gy: 0, oL: 0.8, oR: 1.1, b: 5 * s });
      r.fx("ask", { x: 60 + 26 * s, y: 8, vy: -14, s: 1, life: 0.9 });
      yield r.w8(750);
      if (!ball.tab) return;
      holds(-44 * s, 40);
      r.to({ b: -21 * s, t: -7 * s, sy: 0.84, gx: 5 * s, gy: 5, oL: 0.7, oR: 0.7, [s > 0 ? "ax" : "ex"]: -26 * s, [s > 0 ? "ay" : "ey"]: 34, [s > 0 ? "ex" : "ax"]: 8 * s, [s > 0 ? "ey" : "ay"]: 60 });
      // It holds that for a while. In case somebody has a chisel with them.
      yield r.w8(850);
      const held = ball.tab;
      if (!held) return;
      r.to({ b: 0, t: 0, sy: 1.02, ax: 0, ay: 0, ex: 0, ey: 0 });
      r.tw("turn", 4, 780, inn);
      yield r.fn("path", 780, (p) => {
        const a = p * p * Math.PI * 4;
        held[0] = -Math.cos(a) * 44 * s;
        held[1] = 44 + p * 26;
        r.g.b = Math.sin(a) * 8;
        r.hat.vx = 60 * s;
      }, lin);
      r.m.turn = 0;
      r.to({ b: 17 * s, sy: 1.14, [s > 0 ? "ex" : "ax"]: 28 * s, [s > 0 ? "ey" : "ay"]: -6 }, 1.8);
      if (ball.tab === held) {
        ball.squash = 0.6;
        throwTo(r, ball.from, { t: 0.95 });
        S.glide();
      }
      yield r.w8(420);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 4 * s, sy: 1 });
      yield r.w8(300);
    },
    // Does it come by itself, if one gives it the time to think about it?
    *takes(r, s) {
      if (!onFloor(r)) return;
      r.to(PONDERS);
      r.to({ gx: 7 * s, gy: 3 });
      for (let i = 0; i < 2 && free(); i++) {
        r.fx("ask", { x: 60 + 34 * s, y: 4, vx: 20 * s, vy: -14, s: 1 + i * 0.3, life: 1 });
        r.kick({ ey: 50 });
        yield r.w8(620);
      }
      if (!onFloor(r)) return void r.to({ ex: 0, ey: 0 });
      // Somebody who cannot bear to look at that any longer.
      const b = bones(r, edgeOf(r, s), { d: -s });
      b.to({ lid: 0.3, slump: 0.9 });
      const got = yield* fetches(r, s, b, () => b.hand(), 190);
      r.to({ ex: 0, ey: 0, gx: 7 * s, gy: -1, oL: 1.2, oR: 1.2 });
      if (got) {
        b.to({ rg: 1, rx: 27, ry: 58, lid: 0.35, head: 10 });
        yield r.w8(260);
        yield* handsOver(r, s);
        // Was that so difficult?
        yield* shrugs(r, b, 420);
        r.to({ ear: 1.2, gx: 7 * s });
        r.fx("ask", { x: 74, y: 2, vy: -14, s: 1, life: 0.8 });
        b.to({ head: -10, lid: 0.05, slump: 0 });
        yield r.w8(520);
      } else yield* shrugs(r, b, 400);
      b.leave(r);
      yield r.w8(200);
    },
  },
  // Somebody has to decide about it.
  caesar: {
    *gives(r, s) {
      holds(40 * s, 26);
      const y = Math.min(r.fl + 122, r.Hh - 34),
        t = put(r, r.m.x + 42 * s, y, [30, 30, 30, 34], drawThumb, { down4: 0.5, wags: 1, k: 0.1, d: s });
      r.to({ sy: 1.08, gx: 6 * s, gy: 3, oL: 0.55, oR: 0.55, b: -3 * s });
      yield slide(r, t, "k", 1, 240, spring2);
      yield r.w8(650);
      // Down?
      t.wags = 0;
      if (Math.random() < 0.6) {
        yield slide(r, t, "down4", 1, 330, spring2);
        S.pat();
        // It is so small. It has not done anything. It has only been thrown.
        for (let i = 0; i < 3 && ball.tab; i++) {
          ball.squash = 0.8;
          ball.rot += i % 2 ? 26 : -26;
          r.fx("drop", { x: 60 + 40 * s + rnd(-6, 6), y: 78, vx: rnd(-30, 30), vy: -60, g: 420, s: 0.7, life: 0.5 });
          yield r.w8(230);
        }
        r.to({ oL: 1, oR: 1, brow: -0.6, b: 6 * s });
        yield r.w8(400);
      }
      // Up.
      yield slide(r, t, "down4", 0, 330, spring2);
      S.pat();
      r.to({ brow: 0 });
      r.burst("petal2", 7, () => ({ x: 60 + 40 * s + rnd(-40, 40), y: -6, vx: rnd(-20, 20), vy: rnd(20, 60), sway: 8, rot: rnd(0, 360), s: rnd(0.8, 1.1), life: 1.5 }));
      if (ball.tab) holds(24 * s, 78);
      glad(r, { gx: 5 * s });
      yield r.w8(520);
      // To the people!
      r.to({ b: -9 * s, sy: 0.95, oL: 0.7, oR: 0.7 });
      yield r.w8(200);
      r.to({ b: 17 * s, sy: 1.1, [s > 0 ? "ex" : "ax"]: 20 * s, [s > 0 ? "ey" : "ay"]: 44 }, 1.6);
      if (ball.tab) throwTo(r, ball.from, { t: 1.1 });
      t.leave(r);
      yield r.w8(400);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
    },
    // One has people for that.
    *takes(r, s) {
      if (!onFloor(r)) return;
      r.to({ sy: 1.08, gx: 5 * s, gy: 2, oL: 0.5, oR: 0.5, [s > 0 ? "ex" : "ax"]: 22 * s, [s > 0 ? "ey" : "ay"]: 6 });
      yield r.w8(330);
      for (let i = 0; i < 2; i++) {
        r.kick(s > 0 ? { ey: 80 } : { ay: 80 });
        S.pat();
        yield r.w8(170);
      }
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
      const l = senator(r, edgeOf(r, s), { d: -s }),
        got = yield* fetches(r, s, l, () => [l.x, l.y + 51], 200);
      if (got) {
        slide(r, l, "bow", 1, 200);
        yield r.w8(150);
        yield* handsOver(r, s);
        r.to({ oL: 0.6, oR: 0.6, gx: 4 * s });
        yield* nods(r, 1);
        slide(r, l, "bow", 0, 200);
      } else {
        l.sqV = 2;
        r.fx("ask", off(r, l, 0, 56, { vy: -14, s: 1, life: 0.8 }));
        yield r.w8(400);
      }
      l.leave(r);
      yield r.w8(150);
    },
  },
  // Not everything that comes from heaven is good for a ball.
  zeus: {
    *gives(r, s) {
      if (!ball.tab) return;
      const held = [54 * s, 70],
        from = ball.tab.slice(),
        c = cloudy(r, r.m.x + 54 * s, r.fl + 38, { wide: 30, k: 0.1, face: 1 });
      c.up8 = 0;
      c.move = (a) => {
        a.x = r.m.x + 54 * s;
        a.y = r.fl + 38 + a.up8 + Math.sin(a.age * 3) * 2;
        if (ball.tab === held) held[1] = a.y - r.fl + 36;
      };
      slide(r, c, "k", 1, 260, spring2);
      ball.tab = held;
      r.to({ b: 8 * s, gx: 6 * s });
      yield r.fn("load", 300, (p) => { held[0] = mix(from[0], 54 * s, ease(p)); }, lin);
      c.sqV = -2;
      S.fold();
      // Up with it.
      slide(r, c, "up8", clamp(r.Hh - r.fl - 130, 0, 46), 700, ease);
      r.to({ b: -5 * s, gy: -5, [s > 0 ? "ex" : "ax"]: 10 * s, [s > 0 ? "ey" : "ay"]: -14 });
      yield r.w8(720);
      if (ball.tab !== held) return void c.leave(r);
      // It frowns.
      c.face = 2;
      slide(r, c, "grey", 1, 300);
      r.to({ brow: 0.8, sy: 1.1, oL: 0.8, oR: 0.8 });
      yield r.w8(430);
      r.to({ [s > 0 ? "ex" : "ax"]: 26 * s, [s > 0 ? "ey" : "ay"]: 14, b: 12 * s }, 1.8);
      yield r.w8(70);
      if (ball.tab === held) {
        strikes(r, [ball.x - 26 * s, Math.min(r.Hh + 40, ball.y + 150)], [ball.x, ball.y + 8]);
        throwTo(r, ball.from, { t: 0.72 });
        ball.squash = 0.55;
        for (let i = 0; i < 7; i++) {
          if (!free()) break;
          r.burst("spark", 2, () => ({ x: 60 + ball.x - r.m.x, y: 110 - ball.y - r.oy(), vx: rnd(-110, 110), vy: rnd(-110, 60), s: 0.9, life: 0.35 }));
          yield r.w8(45);
        }
      }
      if (Math.random() < 0.35) {
        // A little of it always goes in the other direction.
        frizzed(r, 700);
        r.to({ oL: 1.6, oR: 1.6, brow: 0, c: 0.4, b: 0, ex: 0, ey: 0, ax: 0, ay: 0 });
        yield r.w8(700);
      }
      c.face = 1;
      slide(r, c, "grey", 0, 300);
      r.to({ brow: 0, b: 0, ex: 0, ey: 0, ax: 0, ay: 0, sy: 1, c: 0 });
      yield r.w8(250);
      c.leave(r);
    },
    // It sends for it.
    *takes(r, s) {
      if (!free()) return;
      const c = cloudy(r, r.m.x + 20 * s, r.fl + 96, { wide: 30, k: 0.1, face: 1 }),
        flies3 = function* (x, y, ms) {
          c.hx = 3 * Math.sign(x - c.x || 1);
          slide(r, c, "y", y, ms, ease);
          yield slide(r, c, "x", x, ms, ease);
        };
      slide(r, c, "k", 1, 240, spring2);
      r.to({ [s > 0 ? "ex" : "ax"]: 22 * s, [s > 0 ? "ey" : "ay"]: -8, gx: 7 * s, b: 5 * s });
      yield r.w8(330);
      const above = () => clamp(ball.y + 58, r.fl + 40, r.Hh - 40);
      yield* flies3(ball.x, above(), 750);
      for (let i = 0; i < 2 && free() && Math.abs(c.x - ball.x) > 16; i++) yield* flies3(ball.x, above(), 260);
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0 });
      if (free() && Math.abs(c.x - ball.x) < 40) {
        // A deep breath.
        const held = [ball.x - r.m.x, ball.y - r.fl],
          from = held.slice();
        ball.tab = held;
        c.sqV = 3;
        S.glide();
        for (let i = 0; i < 4; i++) r.fx("dash", { x: 60 + held[0] + rnd(-12, 12), y: 110 - ball.y - r.oy() + rnd(-6, 10), vy: -160, s: 0.7, life: 0.25 });
        yield r.fn("load", 330, (p) => {
          held[0] = mix(from[0], c.x - r.m.x, p);
          held[1] = mix(from[1], c.y - r.fl + 4, inn(p));
        }, lin);
        c.wide = 36;
        c.joy = true;
        r.fn("carry", 3000, () => {
          if (ball.tab !== held) return;
          held[0] = c.x - r.m.x;
          held[1] = c.y - r.fl + 4;
        }, lin);
        c.comesForward(r);
        yield* flies3(r.m.x, Math.min(r.fl + 136, r.Hh - 40), clamp(Math.abs(c.x - r.m.x) * 4, 500, 1500));
        r.tws.delete("carry");
        c.joy = false;
        slide(r, c, "grey", 0.8, 200);
        r.to({ gx: 0, gy: -6, oL: 1.2, oR: 1.2 });
        for (let i = 0; i < 5; i++) {
          pours2(r, c, 2);
          yield r.w8(70);
        }
        if (ball.tab === held) {
          // Here you are.
          yield r.fn("load", 260, (p) => { held[0] = 0; held[1] = mix(c.y - r.fl + 4, 90, inn(p)); }, lin);
          S.pat();
          c.wide = 30;
          r.kick({ sy: -3 });
          r.to({ oL: 0.2, oR: 0.2, c: 0.4 });
          for (let i = 0; i < 4; i++) {
            pours2(r, c, 2);
            yield r.w8(80);
          }
        }
        r.to({ oL: 0.9, oR: 0.9, c: 0 });
      } else {
        c.joy = false;
        yield r.w8(300);
      }
      c.leave(r);
      yield r.w8(200);
    },
  },
  // It has somebody on its forehead who is very quick.
  pharaoh: {
    *gives(r, s) {
      holds(0, 104);
      r.to({ gy: -6, sy: 1.04, oL: 1, oR: 1 });
      charms({ up: 1, look: 0, wide: 1.2 }, 4);
      yield r.w8(520);
      if (!ball.tab) return void charms({ up: 0, wide: 1 }, 0.4);
      // Up with it.
      r.to({ sy: 0.86 });
      yield r.w8(130);
      r.to({ sy: 1.12 }, 1.7);
      ball.tab = null;
      ball.own = true;
      ball.vx = 0;
      ball.vy = 520;
      yield r.w8(150);
      r.to({ sy: 1, gy: -7 });
      charms({ up: 0.2, look: s, wide: 1.4 }, 4);
      yield* until(r, () => !free() || (ball.vy < 0 && ball.y < r.fl + r.m.y + 134), 1500);
      if (free() && Math.abs(ball.x - r.m.x) < 50) {
        // Tock.
        charms({ up: 2.1, look: s, wide: 1.5, hiss: 1 }, 1.6);
        S.pat();
        r.fx("spark", { x: 60, y: -14, vy: 0, s: 1.3, life: 0.2 });
        r.kick({ sy: -3 });
        ball.squash = 0.6;
        throwTo(r, ball.from, { t: 0.95 });
      }
      yield r.w8(330);
      charms({ up: 0.8, look: -s, hiss: 0, wide: 1 }, 1);
      r.to({ gy: -5, oL: 0.7, oR: 0.7 });
      yield r.w8(420);
      glad(r, { gy: -3 });
      yield r.w8(300);
    },
    // There is somebody who does nothing else all day.
    *takes(r, s) {
      if (!onFloor(r)) return;
      r.to({ gx: 6 * s, gy: 2, oL: 0.7, oR: 0.7 });
      for (let i = 0; i < 2; i++) {
        r.to({ ex: 18, ey: 40, ax: -18, ay: 40 });
        yield r.w8(110);
        r.to({ ex: 4, ey: 40, ax: -4, ay: 40 });
        S.pat();
        yield r.w8(130);
      }
      r.to({ ex: 0, ey: 0, ax: 0, ay: 0 });
      const k = scarab(r, edgeOf(r, s), { d: -s });
      k.pushes = 0;
      const got = yield* fetches(r, s, k, () => {
        // Backwards, as always.
        k.d = s;
        k.pushes = nears(k.pushes, 1, 8, 0.016);
        return [k.x - 31 * s, r.base + 18];
      }, 170);
      if (got) {
        r.fx("heart", off(r, k, 0, 30, { vy: -22, sway: 4, s: 0.8, life: 1.1 }));
        yield* handsOver(r, s);
        slide(r, k, "pushes", 0, 260);
        k.d = -s;
        r.to({ gx: 6 * s, gy: 5 });
        yield* nods(r, 1);
      } else {
        // Where has it gone? It was such a good one.
        slide(r, k, "pushes", 0, 170);
        r.fx("ask", off(r, k, 0, 34, { vy: -14, s: 0.9, life: 0.9 }));
        k.d = s;
        yield r.w8(330);
        k.d = -s;
        yield r.w8(330);
      }
      k.leave(r);
      yield r.w8(150);
    },
  },
});

// ---- in front of the mirror ----

Object.assign(TRIES, {
  laurel: (d) => ({ oL: 0.55, oR: 0.55, sy: 1.08, b: -4 * d, gy: -5 }),
  galea: () => ({ oL: 0.8, oR: 0.8, brow: 0.7, sy: 1.12, ex: -28, ey: 50 }),
  nemes: () => ({ oL: 0.6, oR: 0.6, sy: 1.06, ex: -40, ey: 60, gy: -3 }),
  tocco: (d) => ({ oL: 0.55, oR: 1.1, b: 6 * d, ex: 4, ey: -16 }),
});
const NEWROLES = {
  // Somebody with whom one could do business.
  *economist(r, m, d) {
    r.to({ gx: 7 * d, ex: -20, ey: -6, ear: 1, oL: 0.6, oR: 0.6 }, 0.7);
    for (let i = 0; i < 3; i++) {
      // Every hair has to be on the right side.
      r.to({ ex: i % 2 ? -8 : -24, ey: i % 2 ? -12 : -4 }, 0.9);
      yield r.w8(260);
    }
    shines(r, m, 2);
    r.to({ ex: 0, ey: 0 });
    yield* FLOURISH.deals(r);
    yield* closer(r, m, 66);
    if (!stands(m)) return;
    r.to({ gx: 7 * d, gy: 1, b: 6 * d, oL: 0.8, oR: 0.8 });
    // And the other one holds out its hand, too. At the same moment! That is what one calls a partner.
    for (let i = 0; i < 3; i++) {
      r.to({ [d > 0 ? "ex" : "ax"]: 22 * d, [d > 0 ? "ey" : "ay"]: i % 2 ? 22 : 38 }, 1.1);
      if (!i) S.pat();
      yield r.w8(170);
    }
    shines(r, m, 3);
    glad(r, { gx: 6 * d });
    yield r.w8(600);
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: -4 * d, oL: 0.05, oR: 0.9 }, 1.3);
    yield r.w8(520);
    r.to({ oL: 0.9, oR: 0.9, b: 0 });
    yield* closer(r, m, NEAR);
  },
  // Somebody in there does not agree.
  *professor(r, m, d) {
    m.busyWith = true;
    r.to({ gx: 6 * d });
    yield* FLOURISH.lectures(r);
    if (!stands(m)) return;
    m.own = { ear: 0.4, ex: 0, ey: 0, oL: 0.6, oR: 0.6, b: 0, gx: 0, gy: 2 };
    m.wants({ will: 1 });
    yield r.w8(350);
    for (let i = 0; i < 5; i++) {
      m.own = Object.assign({}, m.own, { gx: i % 2 ? -7 : 7, b: i % 2 ? -5 : 5 });
      m.busy = 0.3;
      if (i === 1) r.to({ oL: 1.4, oR: 1.4, gx: 7 * d, b: 5 * d });
      yield r.w8(210);
    }
    m.own = Object.assign({}, m.own, { gx: 0, b: 0 });
    // It cannot believe its eyes. So it has to be the glasses.
    r.tw("specs", 1, 220);
    r.to({ ex: -18, ey: 26, oL: 0.35, oR: 0.35, b: 8 * d });
    yield r.w8(420);
    for (let i = 0; i < 4; i++) {
      r.kick({ ex: i % 2 ? 70 : -70 });
      S.pat();
      yield r.w8(130);
    }
    r.tw("specs", 0, 200);
    r.to({ ex: 0, ey: 0, oL: 0.9, oR: 0.9, b: 3 * d });
    yield r.w8(400);
    if (!stands(m)) return;
    r.to({ ex: 4, ey: -16, ear: 1.3 }, 1.2);
    yield r.w8(400);
    // Now it nods.
    for (let i = 0; i < 4; i++) {
      m.own = Object.assign({}, m.own, { gy: i % 2 ? -2 : 6, sy: i % 2 ? 1.02 : 0.95 });
      m.busy = 0.3;
      yield r.w8(190);
    }
    m.wants({ will: 0 });
    r.to({ ex: 0, ey: 0 });
    glad(r, { gx: 6 * d });
    yield r.w8(700);
    m.busyWith = false;
  },
  // A review of the troops. There is one of them.
  *centurion(r, m, d) {
    m.busyWith = true;
    r.to({ gx: 7 * d });
    yield* FLOURISH.commands(r);
    // From the helmet down to the boots.
    r.to({ gx: 8 * d, gy: -6, oL: 0.6, oR: 0.6, brow: 0.6, b: 8 * d }, 0.6);
    yield r.w8(700);
    r.to({ gy: 6, b: 12 * d }, 0.6);
    yield r.w8(700);
    // The helmet sits a little to the left. Of both of them.
    r.to({ gy: -4, ex: -22, ey: -4, b: 4 * d, brow: 0.2 });
    yield r.w8(300);
    r.hat.vx = 190;
    S.pat();
    yield r.w8(420);
    if (!stands(m)) return;
    // At ease.
    m.own = { sy: 1.1, ear: 1.1, ex: -30, ey: 56, oL: 0.8, oR: 0.8, brow: 0.6, b: 0, gx: 0, gy: 0 };
    m.wants({ will: 1 });
    r.to({ ex: 0, ey: 0, sy: 0.94, brow: 0, oL: 0.8, oR: 0.8, b: -5 * d, lx: -5, rx: 5 });
    yield r.w8(1100);
    // At ease!
    r.to({ gx: 8 * d, oL: 0.5, oR: 1.2 });
    yield r.w8(500);
    r.to({ sy: 0.86, lx: 0, rx: 0 });
    yield r.w8(160);
    r.to({ sy: 1.06, brow: 0.7, oL: 0.9, oR: 0.9, [d > 0 ? "ex" : "ax"]: 10 * d, [d > 0 ? "ey" : "ay"]: 50 }, 1.7);
    S.land(0.4);
    yield r.w8(260);
    m.wants({ will: 0 });
    m.busy = 0.3;
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, brow: 0, sy: 0.96, b: 0 });
    yield r.w8(520);
    // A good soldier. One of the best.
    glad(r, { gx: 6 * d });
    yield r.w8(600);
    m.busyWith = false;
  },
  // Know thyself. That is written above the door of a temple, and it has never been tried from so near.
  *socrates(r, m, d) {
    r.to(PONDERS);
    r.to({ gx: 7 * d, gy: 0 });
    yield r.w8(800);
    for (const [i, far] of [76, 60, 46].entries()) {
      // Who is that?
      r.to({ ex: 0, ey: 0, oL: 0.6 + i * 0.25, oR: 1 + i * 0.1, gx: 7 * d });
      r.fx("ask", { x: 60 - 6 * d, y: 0, vy: -14, s: 0.9 + i * 0.25, life: 1 });
      yield r.w8(650);
      if (!stands(m)) return;
      yield* closer(r, m, far, { v: 40, rate: 7 });
      yield r.w8(160);
    }
    // Forehead to forehead. It has the same questions.
    r.to({ b: 9 * d, oL: 0, oR: 0, c: 0.4, gx: 5 * d, gy: 0 }, 0.6);
    S.pat();
    yield r.w8(1000);
    r.to({ oL: 1.2, oR: 1.2, c: 0, b: 5 * d });
    r.fx("bang", { x: 60, y: 0, vy: -16, s: 1.1, life: 0.7 });
    yield r.w8(520);
    glad(r, { gx: 6 * d, bl: 0.4 });
    r.fx("heart", { x: 60 + 20 * d, y: 14, vy: -26, sway: 5, s: 1, life: 1.3 });
    yield r.w8(700);
    yield* closer(r, m, NEAR);
  },
  // Which side goes on the coins?
  *caesar(r, m, d) {
    r.to({ gx: 6 * d, gy: -5, ex: -20, ey: -6, ear: 1.05, oL: 0.7, oR: 0.7 });
    yield r.w8(330);
    for (const v of [120, -90]) {
      r.hat.vx = v;
      r.to({ ex: v > 0 ? -14 : -24 });
      yield r.w8(300);
    }
    r.to({ ex: 0, ey: 0, gy: 0 });
    yield* FLOURISH.decrees(r);
    // This one. It keeps quite still for it.
    r.to({ gx: 8 * d, b: -6 * d, sy: 1.1, oL: 0.5, oR: 0.5, gy: -3 }, 0.7);
    yield r.w8(700);
    if (!stands(m)) return;
    const c = put(r, m.x, m.y + 72, [40, 40, 40, 40], (g, a) => {
      g.oval(0, 0, 31, 31, "", "#a87516", 7, a.on6);
      g.oval(0, 0, 31, 31, "", "#ffd84d", 4, a.on6);
      for (let i = 0; i < 16; i++) g.oval(Math.cos(i * 0.3927) * 31, Math.sin(i * 0.3927) * 31, 1.3, 1.3, "#fff3bf", "", 0, a.on6);
    }, { on6: 0, back: false });
    slide(r, c, "on6", 1, 500);
    shines(r, m, 4);
    S.pat();
    yield r.w8(1300);
    glad(r, { gx: 6 * d, b: 0 });
    slide(r, c, "on6", 0, 400).then(() => { c.gone = true; });
    r.burst("petal2", 6, () => ({ x: 60 + rnd(-40, 40), y: -10, vx: rnd(-20, 20), vy: rnd(20, 60), sway: 8, rot: rnd(0, 360), s: 1, life: 1.4 }));
    yield r.w8(700);
  },
  // The face that it makes when it is angry. It has to practice that, it does not come by itself.
  *zeus(r, m, d) {
    r.to({ gx: 7 * d, ex: -28, ey: 58, ear: 0.6, oL: 0.8, oR: 0.8 }, 0.7);
    for (let i = 0; i < 3; i++) {
      r.kick({ ey: i % 2 ? -50 : 50 });
      yield r.w8(230);
    }
    r.to({ ex: 0, ey: 0, sy: 0.92, oL: 0.9, oR: 0.9 });
    yield r.w8(260);
    r.to({ sy: 1.16, brow: 0.9, oL: 1.2, oR: 1.2, b: 6 * d, ear: 1.3, lx: -7, rx: 7, c: 0.5 }, 1.5);
    r.kick({ sy: 3 });
    yield r.w8(750);
    if (!stands(m)) return;
    // Quite good. A little more light, perhaps.
    r.to({ [d > 0 ? "ex" : "ax"]: 18 * d, [d > 0 ? "ey" : "ay"]: -16 }, 1.4);
    yield r.w8(200);
    const up = Math.min(r.Hh + 30, m.y + 230);
    strikes(r, [m.x - 30 * d, up], [m.x, m.y + 128]);
    shines(r, m, 5);
    m.shake = 3;
    frizzed(r, 1300);
    r.to({ brow: -0.6, oL: 1.7, oR: 1.7, sy: 0.9, ex: 0, ey: 0, ax: 0, ay: 0, lx: 0, rx: 0, b: -8 * d, c: 0.2 }, 1.6);
    r.tw("x", clamp(r.m.x - 14 * d, r.lo, r.hi), 220, out);
    yield r.w8(1000);
    // Both of them have their hair on end. One of them begins to laugh.
    r.to({ brow: 0, sy: 1, b: 3 * d, oL: 1, oR: 1 });
    yield r.w8(300);
    glad(r, { gx: 6 * d });
    for (let i = 0; i < 6; i++) {
      r.kick({ sy: i % 2 ? 2.4 : -2.4 });
      laughs(r);
      yield r.w8(150);
    }
    yield r.w8(400);
    yield* closer(r, m, NEAR);
  },
  // From the side. One is always painted from the side.
  *pharaoh(r, m, d) {
    for (let i = 0; i < 3; i++) {
      profile(r, d, i);
      S.pat();
      r.kick({ sy: 1.4 });
      yield r.w8(560);
    }
    r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1, gx: 6 * d, oL: 0.9, oR: 0.9 });
    yield r.w8(300);
    // Another cobra!
    charms({ up: 1.3, look: d, wide: 1.4 }, 5);
    yield r.w8(520);
    for (let i = 0; i < 3; i++) {
      charms({ hiss: 1, up: 1.5 }, 5);
      S.glide();
      r.hat.vx = 60 * d;
      yield r.w8(170);
      charms({ hiss: 0, up: 1.2 }, 5);
      yield r.w8(150);
    }
    r.to({ gy: -7, oL: 1.3, oR: 1.3 });
    yield r.w8(500);
    // It is only you. Both of you.
    r.to({ ex: -22, ey: -10, ear: 1, gy: -5, oL: 0.7, oR: 0.7, c: -0.6 });
    for (let i = 0; i < 4; i++) {
      r.kick({ ey: i % 2 ? 40 : -40 });
      yield r.w8(170);
    }
    charms({ up: 0.2, look: 0, wide: 1, nap: 0.4 }, 1.4);
    r.fx("heart", { x: 50, y: -8, vy: -22, sway: 4, s: 0.7, life: 1.2 });
    yield r.w8(600);
    r.to({ ex: 0, ey: 0, c: 0 });
    glad(r, { gx: 6 * d });
    yield r.w8(400);
  },
};
Object.assign(ROLES, NEWROLES);
Object.assign(LOOKS, NEWROLES);
// Who has stood in front of a legion, or lives on a mountain, or on a camel, does not get seasick so soon.
Object.assign(SEA_LEGS, { centurion: 0.75, zeus: 0.6, pharaoh: 0.7 });
