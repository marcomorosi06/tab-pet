// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The paper ball, in costume. What somebody wears decides how the ball comes back, and for some also how they get it.

// gives: with the ball in its corner, to where it came from, on side s. takes: the ball is some way off, on side s.
const MANNERS = {
  // With the rope, of course. Not every time with success.
  cowboy: {
    *takes(r, s) {
      const q = enter(r, new Lasso(r));
      q.wide = 27;
      q.spin = 14;
      r.to({ ear: 1.1, gx: 7 * s, oL: 0.7, oR: 0.7, brow: 0.4 });
      for (let t = 0; t < 700 && free(); t += 50) yield r.w8(50);
      const stop = function* () {
        r.to({ brow: 0, ex: 0, ey: 0 });
        yield* takesIn(r, q, 260);
      };
      if (!free()) return yield* stop();
      yield* windsUp(r, q, s);
      const miss = Math.random() < 0.3 ? 62 * s : 0;
      let x = ball.x,
        y = ball.y;
      yield* throwsLoop(r, q, () => {
        if (free()) [x, y] = [ball.x, ball.y];
        return [x + miss, y + 4];
      }, 380, { w: 25, high: 40, lead: clamp(ball.vx * 0.3, -90, 90) });
      r.to({ ex: 6 * s, ey: 4, b: 5 * s });
      if (!free()) return yield* stop();
      if (miss) {
        // A fine throw. Only the ball was somewhere else.
        const u = q.cx;
        yield* pullsTight(r, q, () => [u, r.fl + 6], 5);
        r.to({ gx: 7 * s, gy: 4, oL: 1.2, oR: 0.9, b: 0 });
        yield r.w8(450);
        r.to({ b: -8 * s });
        yield* stop();
        r.to({ gx: 0, gy: 7, oL: 0.6, oR: 0.6 });
        yield r.w8(450);
        r.to({ gx: -5 * s, gy: -5, oL: 1, oR: 1 });
        r.fx("note", { x: 60 - 30 * s, y: 78, vx: -16 * s, vy: -24, sway: 4, s: 0.8, life: 0.9 });
        yield r.w8(550);
        return;
      }
      // Got it. One pull, and it comes flying.
      const at0 = [ball.x - r.m.x, ball.y - (r.fl + r.m.y - r.y)],
        held = at0.slice();
      ball.tab = held;
      yield* pullsTight(r, q, () => [ball.x, ball.y], 17);
      r.to({ b: -13 * s, ex: -12 * s, ey: -6, sy: 0.94 }, 1.8);
      yield r.fn("path", 470, (p) => {
        held[0] = mix(at0[0], 6 * s, ease(p));
        held[1] = mix(at0[1], 92, ease(p)) + Math.sin(p * Math.PI) * 70;
      }, lin);
      if (!ball.tab) return yield* stop();
      S.pat();
      r.kick({ sy: -3 });
      r.to({ oL: 0, oR: 0, c: -1, b: 0, ex: 0, ey: 0, sy: 1, brow: 0 });
      q.on = null;
      yield* stop();
      r.hat.vy = 50;
      yield r.w8(300);
    },
    // Like at the saloon: along the whole bar.
    *gives(r, s) {
      holds(38 * s, 24);
      r.to({ b: 12 * s, sy: 0.88, gx: 7 * s, oL: 0.6, oR: 0.6 });
      yield r.w8(400);
      r.hat.vx = -90 * s;
      r.to({ b: -13 * s });
      holds(10 * s, 24);
      yield r.w8(230);
      r.to({ b: 18 * s }, 1.8);
      if (!ball.tab) return;
      ball.tab = null;
      ball.deep = false;
      ball.vx = clamp((ball.from - ball.x) * 1.25, -900, 900);
      ball.vy = 60;
      yield r.w8(420);
      r.to({ oL: 0.05, oR: 1, b: 0 });
      yield r.w8(350);
    },
  },
  // A turn with it, a kiss, and off.
  bow: {
    *gives(r, s) {
      holds(0, 104);
      r.to({ sy: 1.14, ear: 1.1, oL: 0, oR: 0, c: -1, bl: 0.6 });
      yield r.w8(260);
      r.hat.vx = 240;
      yield r.tw("turn", 4, 1000, ease);
      r.m.turn = 0;
      if (!ball.tab) return;
      holds(24 * s, 74);
      r.to({ b: 10 * s, sy: 1 });
      yield r.w8(260);
      r.fx("heart", { x: 60 + 26 * s, y: 44, vx: 14 * s, vy: -34, sway: 5, s: 1.1, life: 1.2 });
      r.kick({ b: 40 * s });
      yield r.w8(300);
      r.to({ b: 15 * s, sy: 1.1 }, 1.6);
      if (ball.tab) throwTo(r, ball.from, { t: 1.05 });
      yield r.w8(350);
      r.to({ bl: 0 });
    },
  },
  // With the cane, as they did in those days.
  grandpa: {
    *gives(r, s) {
      holds(44 * s, 24);
      r.to({ b: 10 * s, sy: 0.9, gx: 6 * s, gy: 6 });
      yield r.w8(330);
      if (!ball.tab) return;
      ball.tab = null;
      r.to({ b: 0, sy: 0.95 });
      const swing = (a) => {
        // Held at the top. mx and my say where its foot is.
        const q = (a * Math.PI) / 180;
        r.m.ma = a;
        r.m.mx = 60 + 22 * s - 104 - Math.sin(q) * 58;
        r.m.my = -60 + Math.cos(q) * 58;
      };
      r.setProp("cane");
      swing(10 * s);
      yield r.w8(250);
      // Takes aim. Twice. One has time.
      for (const a of [-6, 10, -6]) {
        const a0 = r.m.ma;
        yield r.fn("cane", 230, (p) => swing(mix(a0, a * s, p)));
      }
      const a0 = r.m.ma;
      r.to({ b: -7 * s, brow: 0.4 });
      yield r.fn("cane", 320, (p) => swing(mix(a0, 78 * s, p)));
      r.to({ b: 9 * s }, 1.8);
      yield r.fn("cane", 110, (p) => swing(mix(78 * s, -26 * s, p)), inn);
      if (free() && Math.abs(ball.x - r.m.x) < 90) {
        S.pat();
        r.fx("spark", { x: 60 + 42 * s, y: 92, vy: 0, s: 1, life: 0.2 });
        throwTo(r, ball.from, { t: 0.95 });
      }
      yield r.fn("cane", 190, (p) => swing(mix(-26 * s, -62 * s, p)), out);
      yield r.w8(250);
      if (Math.random() < 0.35) {
        // That was the back.
        r.to({ brow: 0 });
        r.squeeze = true;
        r.fx("crack", { x: 30, y: 66, vx: -20, vy: -20, s: 1, life: 0.6 });
        r.to({ b: 14 * s, sy: 0.88 });
        yield r.w8(650);
        r.squeeze = false;
      }
      r.to({ pr: 0, b: 0, sy: 1, brow: 0 });
      yield r.w8(200);
      r.setProp("");
      Object.assign(r.m, { mx: 0, my: 0, ma: 0 });
    },
  },
  // It must be cold, the poor thing.
  grandma: {
    *gives(r, s) {
      if (!ball.cap) {
        holds(0, 52);
        r.to({ gy: 5, gx: 0, sy: 0.94, oL: 0.7, oR: 0.7 });
        yield r.w8(400);
        for (let i = 0; i < 8; i++) {
          if (!ball.tab) return;
          ball.tab[1] = i % 2 ? 50 : 54;
          r.kick({ b: i % 2 ? 26 : -26 });
          r.fx("twinkle", { x: 60 + rnd(-22, 22), y: rnd(40, 70), vy: -14, s: 0.6, life: 0.4 });
          yield r.w8(150);
        }
        ball.cap = true;
        ball.squash = 0.7;
        S.pat();
        ball.rot = 0;
        holds(0, 88);
        r.to({ gy: -7, oL: 0, oR: 0, c: -1, sy: 1 });
        r.fx("heart", { x: 88, y: 20, vy: -28, sway: 5, s: 0.9, life: 1.1 });
        yield r.w8(800);
      }
      // Carefully. And wrap up warm.
      if (!ball.tab) return;
      holds(30 * s, 50);
      r.to({ b: 8 * s, oL: 0.8, oR: 0.8, gx: 6 * s });
      yield r.w8(380);
      if (ball.tab) throwTo(r, ball.from, { t: 1.2 });
      yield r.w8(400);
    },
  },
  // First the calculation.
  coder: {
    *gives(r, s) {
      holds(34 * s, 78);
      r.to({ gx: 6 * s, gy: -2, oL: 0.7, oR: 0.7 });
      yield r.w8(300);
      if (!ball.tab) return;
      const t = 1,
        x0 = ball.x,
        y0 = ball.y,
        vx = ((ball.from - x0) / t) * 1.17,
        vy = (r.fl + 30 - y0 + 625 * t * t) / t,
        list = [];
      for (let i = 1, x = 0, y = 0, u = vx, v = vy; i <= 50; i++) {
        v -= 25;
        u *= 0.993;
        x += u * 0.02;
        y += v * 0.02;
        if (i % 3 === 0) list.push([x, y]);
      }
      const far = Math.max(...list.map(([x]) => Math.abs(x))) + 20,
        top = Math.max(...list.map(([, y]) => y)) + 30,
        c = put(r, x0, y0, [far, y0 - r.base + 20, far, top], (g, a) => {
          const n = Math.floor(a.n);
          let d = "";
          for (let i = 0; i < Math.min(n, list.length); i++) d += `M${f1(list[i][0])} ${f1(-list[i][1])}h0.1`;
          if (d) g.path(d, "", "#5fe0b0", 5, 0.95);
          if (n >= list.length) {
            const [x, y] = list[list.length - 1],
              k = 12 + Math.sin(a.age * 9) * 2;
            g.path(`M${f1(x - k)} ${f1(-y)}H${f1(x + k)}M${f1(x)} ${f1(-y - k)}V${f1(-y + k)}`, "", "#5fe0b0", 2.4, 1);
            g.oval(x, -y, k * 0.7, k * 0.7, "", "#5fe0b0", 2.4, 1);
          }
        });
      r.screen = true;
      yield slide(r, c, "n", list.length, 900, lin);
      yield r.w8(450);
      r.screen = false;
      const wrong = Math.random() < 0.25;
      r.to({ b: 14 * s, sy: 1.1 }, 1.7);
      if (ball.tab) {
        throwTo(r, ball.from, { t });
        // It worked on its own machine.
        if (wrong) ball.vx *= -0.5;
      }
      yield r.w8(250);
      if (wrong) {
        startled(r, { gx: -7 * s, b: 0 });
        yield r.w8(700);
        r.to({ oL: 0.5, oR: 1 });
      }
      c.leave(r);
      yield r.w8(250);
    },
  },
  wizard: {
    *gives(r, s) {
      r.m.ma = -18 * s;
      r.m.lit = 0;
      r.setProp("wand");
      r.to({ ear: 1.1, gx: 5 * s, gy: -5 });
      r.tw("lit", 1, 300);
      const held = [0, 88];
      if (!ball.tab) return;
      ball.tab = held;
      let last = 0;
      // Up it goes, and nobody is holding it.
      yield r.fn("path", 1500, (p) => {
        held[0] = mix(0, 52 * s, ease(Math.min(1, p * 1.5))) + Math.sin(p * 13) * 6;
        held[1] = 88 + 42 * ease(Math.min(1, p * 1.5)) + Math.sin(p * 9) * 7;
        r.m.ma = -18 * s + Math.sin(p * 18) * 12;
        if (Clock.now - last > 70) {
          last = Clock.now;
          r.fx("twinkle", { x: 60 + held[0] + rnd(-18, 18), y: 110 - held[1] + rnd(-16, 16), vy: 22, s: rnd(0.5, 0.9), life: 0.5 });
        }
      }, lin);
      r.tw("ma", 46 * s, 120);
      r.to({ b: 12 * s }, 1.7);
      if (ball.tab) throwTo(r, ball.from, { t: 1.15 });
      for (let i = 0; i < 10 && free(); i++) {
        r.fx("twinkle", { x: 60 + ball.x - r.m.x + rnd(-8, 8), y: 110 - ball.y - r.oy() + rnd(-8, 8), vy: 10, s: rnd(0.6, 1), life: 0.6 });
        yield r.w8(50);
      }
      r.to({ pr: 0, b: 0 });
      r.tw("lit", 0, 200);
      yield r.w8(220);
      r.setProp("");
      r.m.ma = 0;
    },
  },
  // On top of it, as on a barrel in a storm.
  pirate: {
    *gives(r, s) {
      if (roomAt(r, -s) < 110 && roomAt(r, s) < 110) return yield* RETURNS.plain(r, s);
      const way = roomAt(r, -s) > 110 ? -s : s;
      holds(0, 24);
      r.to({ sy: 0.8, gy: 6 });
      yield r.w8(200);
      yield r.fn("y", 260, (p) => { r.m.y = 34 * ease(p) + Math.sin(p * Math.PI) * 26; }, lin);
      if (!ball.tab) return void r.tw("y", 0, 200);
      const under = [0, 17 - 34],
        x0 = r.m.x;
      ball.tab = under;
      r.to({ oL: 1.4, oR: 1.4, gy: 0, sy: 1, ear: 1.2 });
      yield r.fn("path", 1300, (p) => {
        r.m.x = clamp(x0 + way * 104 * ease(p), r.lo, r.hi);
        r.m.y = 34;
        under[0] = Math.sin(p * 15) * 5;
        r.g.t = Math.sin(p * 15) * 9;
        r.g.b = -Math.sin(p * 15 + 0.6) * 13;
      }, lin);
      r.to({ t: 0, b: 0 });
      if (ball.tab) {
        ball.tab = null;
        throwTo(r, ball.from, { t: 0.9 });
      }
      const y0 = r.m.y;
      yield r.fn("y", 220, (p) => { r.m.y = y0 * (1 - p * p) + Math.sin(p * Math.PI) * 12; }, lin);
      r.m.y = 0;
      r.kick({ sy: -4 });
      dust(r, 3);
      r.to({ oL: 0.8, oR: 0.8, brow: 0.3 });
      yield r.w8(400);
      r.to({ brow: 0 });
    },
  },
  // Up there one only has to let go of it.
  astronaut: {
    *gives(r, s) {
      const held = [0, 92];
      if (!ball.tab) return;
      ball.tab = held;
      r.to({ gy: -7, oL: 1.1, oR: 1.1 });
      yield r.fn("path", 1100, (p) => {
        held[0] = Math.sin(p * 5) * 16 * p;
        held[1] = 92 + 34 * ease(p);
      }, lin);
      if (!ball.tab) return;
      // One small push.
      r.to({ ex: 10 * s, ey: -12, b: 5 * s }, 0.8);
      yield r.w8(260);
      throwTo(r, ball.from, { t: 2.1, airy: true });
      r.to({ ex: 0, ey: 0, b: 0 });
      for (let i = 0; i < 12 && free(); i++) {
        faceBall(r, { oL: 1.1, oR: 1.1 });
        yield r.w8(90);
      }
    },
  },
  // As softly as it can. That is not very softly.
  hero: {
    *gives(r, s) {
      holds(46 * s, 62);
      r.to({ b: -16 * s, sy: 0.84, brow: 0.6, gx: 7 * s, oL: 0.8, oR: 0.8, ear: 1.1, ex: -14 * s, ey: 12 });
      for (let i = 0; i < 6; i++) {
        r.hat.vx = -150 * s;
        yield r.w8(90);
      }
      if (!ball.tab) return;
      r.to({ b: 20 * s, sy: 1.14, ex: 26 * s, ey: 24 }, 2);
      yield r.w8(70);
      r.fx("boom", { x: 60 + 50 * s, y: 48, vy: 0, s: 1, grow: 1, life: 0.2 });
      S.crush();
      ball.squash = 0.5;
      throwTo(r, ball.from, { t: 0.5 });
      r.hat.vx = 300 * s;
      yield r.w8(260);
      r.to({ b: 0, brow: 0, ex: 0, ey: 0 });
      if (Math.random() < 0.5) {
        r.to({ oL: 1.5, oR: 1.5, sy: 0.95 });
        sweat(r, 1);
        yield r.w8(600);
      }
    },
  },
  // Up, round, once more, and served.
  chef: {
    *gives(r, s) {
      const pan = put(r, r.m.x + 74 * s, r.fl + 30, [56, 16, 40, 24], drawPan, { d: s, up: 0 });
      pan.k = 0.01;
      pan.move = (a) => {
        a.x = r.m.x + 78 * s;
        a.y = r.fl + r.m.y - r.y + 34 + a.up;
      };
      const held = [78 * s, 62];
      if (!ball.tab) return;
      ball.tab = held;
      r.to({ b: 6 * s, gx: 7 * s, [s > 0 ? "rx" : "lx"]: 8 * s, [s > 0 ? "ry" : "ly"]: -30 });
      yield slide(r, pan, "k", 1, 260, spring2);
      for (let i = 0; i < 3; i++) {
        if (!ball.tab) break;
        yield slide(r, pan, "up", -8, 130);
        slide(r, pan, "up", 14, 90, out).then(() => slide(r, pan, "up", 0, 220));
        const last = i === 2;
        if (last) {
          r.to({ b: 14 * s }, 1.7);
          yield r.w8(80);
          if (ball.tab) throwTo(r, ball.from, { t: 1 });
          S.pat();
          break;
        }
        S.pat();
        const a = ball.rot;
        yield r.fn("path", 520, (p) => {
          held[1] = 62 + Math.sin(p * Math.PI) * (46 + i * 20);
          ball.rot = a + p * 360;
          r.g.gy = -Math.sin(p * Math.PI) * 7;
        }, lin);
      }
      yield r.w8(300);
      pan.leave(r);
      r.to({ b: 0, rx: 0, ry: 0, lx: 0, ly: 0, oL: 0, oR: 0, c: -1 });
      yield r.w8(350);
    },
  },
  // Where was it at the time in question?
  detective: {
    *gives(r, s) {
      Object.assign(r.m, { side: s, big: 0, ma: 0, mx: 0, my: 0 });
      holds(44 * s, 60);
      r.setProp("lens");
      r.to({ b: 11 * s, gx: 6 * s, oL: 0.8, oR: 0.8 });
      yield r.tw("big", 1, 320);
      const a = ball.rot;
      yield r.fn("spinball", 1200, (p) => { ball.rot = a + 300 * ease(p); });
      yield r.w8(250);
      // A clue. On paper, of all things.
      r.fx("bang", { x: 60, y: 8, vy: -14, s: 1.1, life: 0.7 });
      r.kick({ ear: 12, sy: 3 });
      yield r.w8(450);
      r.tw("big", 0, 220);
      r.to({ b: -6 * s, gx: 0, gy: 0, oL: 0.6, oR: 0.6 });
      yield* nods(r, 2);
      r.to({ pr: 0 });
      yield r.w8(200);
      r.setProp("");
      if (!ball.tab) return;
      // It may go. For now.
      r.to({ b: 14 * s }, 1.6);
      yield r.w8(60);
      if (ball.tab) throwTo(r, ball.from);
      yield r.w8(300);
    },
  },
  // Too fast for the eye, so it happens twice.
  ninja: {
    *gives(r, s) {
      holds(0, 96);
      r.to({ sy: 0.72, brow: 0.6, oL: 0.6, oR: 0.6, gx: 5 * s });
      yield r.w8(380);
      if (!ball.tab) return;
      ball.tab = null;
      ball.vx = 10 * s;
      ball.vy = 560;
      r.to({ sy: 1.16 }, 1.8);
      r.jump(430);
      yield r.w8(110);
      const spin = r.tw("spin", 360 * s, 430, ease);
      yield* until(r, () => !free() || (ball.vy < 60 && Math.abs(ball.y - heart(r)) < 70), 900);
      if (free()) {
        r.fx("spark", { x: 60 + 24 * s, y: 50, vy: 0, s: 1.6, life: 0.25 });
        for (const k of [0, 1]) r.fx("dash", { x: 60 + 30 * s, y: 46 + k * 18, vx: 260 * s, vy: 0, s: 1, life: 0.25 });
        S.pat();
        throwTo(r, ball.from, { t: 0.62 });
      }
      yield spin;
      r.m.spin = 0;
      yield* until(r, () => !r.air, 1200);
      r.to({ sy: 0.8, b: -5 * s });
      dust(r, 4);
      yield r.w8(380);
      r.to({ brow: 0, sy: 1, b: 0 });
    },
  },
};
function manners(r, what) {
  const m = r.form ? null : MANNERS[dressed.name];
  return (m && m[what]) || null;
}
