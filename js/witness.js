// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Whoever is with Tab when the hand takes it out of the middle of something does not just go. They look after it. And if it is
// because a game begins, some of them would like to play, too. All of that is over after a few seconds, and nothing waits for it.

// ---- things ----

// The hand has taken it while it was busy with something. It does not let go of that at once: it holds on to it with both arms,
// until the way gets too long or too fast. Which one: small, near, and of nobody else.
function clutches(r) {
  const near = (a) => Math.hypot(a.x - r.m.x, a.y - r.fl - r.m.y - 34),
    a = r.actors
      .filter((q) => q.draw && !(q instanceof Critter) && !(q instanceof Keepsake) && !q.leaving && !q.exit && !q.held && !q.pinned && !q.away && q.k > 0.5 && Math.max(...q.box) <= 36 && Math.max(...q.box) >= 8 && near(q) < 74)
      .sort((p, q) => near(p) - near(q))[0];
  if (!a) return null;
  const v = { t: 0, max: rnd(1.1, 2.4), rot: ((((a.rot || 0) + 180) % 360) + 360) % 360 - 180 };
  a.leaving = true;
  a.still = a.back = false;
  a.shrink = a.until = a.lies = undefined;
  a.g = a.vx = a.vy = a.vr = 0;
  a.sudden = true;
  a.comesForward(r);
  a.move = (q, dt) => {
    v.t += dt;
    if (!r.hand || v.t > v.max || Math.abs(r.sway) > 950) {
      // There it goes.
      q.move = null;
      const d = Math.sign(r.sway) || pick([-1, 1]);
      Object.assign(q, { g: 1000, vx: clamp(r.sway * 0.5, -260, 260) + 30 * d, vy: r.hand ? 90 : 40, vr: d * rnd(120, 300), low: Math.max(3, q.low || 0), bounce: q.bounce || 0.3, sides: 360, until: q.age + 1.5 + Math.sqrt(Math.max(0, q.y - r.base) / 500) });
      if (r.hand) r.to({ oL: 1.5, oR: 1.5, gy: 7 });
      return;
    }
    const near2 = 1 - Math.exp(-dt / 0.05);
    v.rot = nears(v.rot, clamp(r.sway * 0.02, -26, 26), 8, dt);
    q.rot = v.rot;
    q.x += (r.m.x + 6 + r.v.t * 0.6 - q.x) * near2;
    q.y += (r.fl + r.m.y - r.y + 22 - q.y) * near2;
  };
  return a;
}
// The paper clip has come in the middle of a scene that has nothing to say about that itself. It looks at one, and at the other,
// and that is decided.
function* oneLook(r) {
  const plain = r.m.y < 1 && !r.m.spin && !r.m.turn && !r.form && r.m.qx === 1 && r.m.qy === 1 && !r.hairdo,
    a = plain && r.actors.filter((q) => q.draw && !(q instanceof Critter) && !(q instanceof Keepsake) && !q.leaving && q.k > 0.5 && Math.abs(q.x - r.m.x) > 20 && Math.abs(q.x - r.m.x) < 190).sort((p, q) => Math.abs(p.x - r.m.x) - Math.abs(q.x - r.m.x))[0];
  if (!a) return;
  const s = clipSide(r),
    d = a.x > r.m.x ? 1 : -1;
  r.squeeze = false;
  r.to(pose({ gx: 7 * s, gy: -6, oL: 1.4, oR: 1.4, ear: 1.2, sy: 1.04 }));
  yield r.w8(300);
  r.to({ gx: 7 * d, gy: 4, oL: 0.8, oR: 0.8, ear: 0.6, sy: 1 });
  yield r.w8(270);
  // That can wait.
  r.to({ gx: 7 * s, gy: -7, oL: 1.4, oR: 1.4, ear: 1.3, sy: 0.88, c: -1 });
  yield r.w8(170);
}

// ---- the others ----

// Whether it can be bothered: it stands on the ground, it can be seen, and there is not too much going on already.
function witnesses(a, r, name) {
  const pet = a.draw === drawCat || a.draw === drawPup,
    how = name === "held" ? "looksUp" : !pet ? "" : name === "menu" ? "waits" : name === "ballgame" ? "playsBall" : name === "toy" ? "wantsClip" : "";
  if (!how || a.fly || a.rises || a.away || a.k < 0.45 || a.x < 16 || a.x > r.U - 16 || a.y > r.base + 60) return false;
  if (how !== "looksUp" && r.actors.filter((q) => q.sees3 && q.sees3.how !== "looksUp").length > 1) return false;
  a.leaving = true;
  a.still = false;
  a.move = null;
  a.shrink = a.until = undefined;
  a.g = a.vx = a.vy = a.vr = 0;
  a.over = null;
  a.sees3 = { how, t: 0, max: 0, up: 0, v: 0, ran: 0, idle: 0, said: false, back: false, low: a.y };
  // It is still about Tab.
  if (how !== "looksUp") a.back = true;
  r.run();
  return true;
}
// Whether one of the others is nearer to it.
const sooner = (r, a, x) => r.actors.some((z) => z !== a && z.sees3 && z.sees3.how === a.sees3.how && (Math.abs(z.x - x) < Math.abs(a.x - x) || (z.x === a.x && r.actors.indexOf(z) < r.actors.indexOf(a))));
// Up it goes, so high.
function hopsUp(q, high) {
  if (q.up > 0 || q.v > 0) return;
  q.v = Math.sqrt(2300 * high);
}
// Towards x, as fast as it needs to be. Returns how far that still is.
function trots(a, q, x, dt, r, most) {
  const far = clamp(x, 24, r.U - 24) - a.x,
    want = Math.abs(far) < 7 ? 0 : Math.sign(far) * clamp(Math.abs(far) * 4.4, 50, most);
  q.ran = nears(q.ran, want, 9, dt);
  if (Math.abs(q.ran) < 5 && !want) q.ran = 0;
  a.x = clamp(a.x + q.ran * dt, 24, r.U - 24);
  if (Math.abs(q.ran) > 24) a.d = Math.sign(q.ran);
  return Math.abs(far);
}
// Returns false when it has had enough.
const WITNESS = {
  // Where is it going? Up there?
  looksUp(a, q, dt, r) {
    if (!q.max) {
      q.max = rnd(1.2, 2.3);
      a.joy = false;
      if (a.glad) a.glad = 0;
      hopsUp(q, rnd(8, 17));
      a.sqV = (a.sqV || 0) + 2;
      if (a instanceof Bones) a.relax({ lid: 1, head: -15, slump: 0.2, jaw: 0.4 });
    }
    a.sees = [r.m.x, r.fl + r.m.y + 40];
    if (Math.abs(r.m.x - a.x) > 20) a.d = Math.sign(r.m.x - a.x);
    if (r.flight) {
      // Everybody down!
      if (!q.said) {
        q.said = true;
        q.max = q.t + 0.8;
        a.sqV = (a.sqV || 0) - 5;
        if (a instanceof Bones) a.to({ hy: 9, lean: 30, brow: -1 });
      }
    } else if (!r.hand && !q.back) {
      // There it is again.
      q.back = true;
      q.max = q.t + rnd(0.5, 0.9);
      if (a instanceof Bones) {
        if (q.said) r.fx("puff", off(r, a, 8 * a.d, 74, { vx: 12 * a.d, vy: -8, s: 0.6, grow: 0.5, life: 0.8 }));
        a.relax({ lid: 0.3, slump: 0.9, brow: 0.4 });
      } else {
        a.joy = true;
        hopsUp(q, 16);
      }
    } else if (a instanceof Bones && r.hand && !q.said && q.t > 0.85) {
      // Peace at last. It could dance.
      q.said = true;
      q.max = 2.6;
      a.relax({ lid: 1, joy: 1, jaw: 0.5, slump: 0, lean: -4, lg: 1, lx: -22, ly: 100, rg: 1, rx: 25, ry: 104 }, 0.8);
      hopsUp(q, 20);
      r.fx("note", off(r, a, 0, 112, { vy: -22, sway: 5, s: 0.9, life: 1.1 }));
    }
    return q.t < q.max;
  },
  // Somebody reads something. It sits down next to that, and does not understand a word.
  waits(a, q, dt, r) {
    const b = MENU.a;
    if (!q.max) q.max = rnd(16, 24);
    if (doing() !== "menu") {
      // And now?
      q.max = 0;
      q.how = doing() === "ballgame" ? "playsBall" : doing() === "toy" ? "wantsClip" : "looksUp";
      return true;
    }
    if (!b || !b.box || !b.s) return true;
    if (!q.side) {
      const l = b.x - b.box[0] - 52,
        e = b.x + b.box[2] + 52,
        ok = [l > 34 ? -1 : 0, e < r.U - 34 ? 1 : 0].filter((s) => s);
      if (!ok.length) return false;
      q.side = ok.includes(Math.sign(a.x - b.x)) ? Math.sign(a.x - b.x) : ok[0];
      // Next to whoever sits there already.
      q.goal = (q.side < 0 ? l : e) + 48 * q.side * r.actors.filter((z) => z !== a && z.sees3 && z.sees3.side === q.side).length;
      if (q.goal < 34 || q.goal > r.U - 34) return false;
    }
    if (trots(a, q, q.goal, dt, r, 260) < 8) {
      a.d = -q.side;
      a.sees = [b.x, b.top - 90];
    }
    return q.t < q.max;
  },
  // Mine!
  playsBall(a, q, dt, r) {
    if (!ball.on) return false;
    if (!q.max) {
      q.max = q.t + rnd(8, 12);
      q.idle = rnd(0.1, 0.6);
      a.sits = 0.7;
      a.glad = 1;
    }
    const up = ball.y - r.base,
      far = Math.abs(ball.x - a.x),
      open2 = free() && !ball.win && up < 74;
    a.sees = [ball.x, ball.y];
    q.idle -= dt;
    if (open2 && q.idle < 0 && !sooner(r, a, ball.x)) {
      trots(a, q, ball.x - 10 * a.d, dt, r, 320);
      if (far < 27 && up < 40 && q.up < 6) {
        // A paw is as good as a foot.
        const s = ball.x < 170 ? 1 : ball.x > r.U - 170 ? -1 : a.d;
        Object.assign(ball, { vx: s * rnd(120, 215), vy: rnd(150, 330), own: false, deep: false, still: false, airy: false, from: a.x, touched: Clock.now, tame: Clock.now + 1600, hits: 0 });
        a.d = s;
        a.paw = 1;
        a.sqV = (a.sqV || 0) + 2.4;
        S.pat();
        hopsUp(q, 9);
        q.idle = rnd(0.35, 0.9);
      }
    } else {
      // Not now. It stays near it, and looks up.
      trots(a, q, far > 150 || far < 58 ? ball.x - (far > 150 ? 120 : 84) * (Math.sign(ball.x - a.x) || 1) : a.x, dt, r, 190);
      if (Math.abs(q.ran) < 20 && far > 16) a.d = Math.sign(ball.x - a.x);
      if (ball.mine && far < 64 && up < 200 && q.idle < 0) {
        a.sqV = (a.sqV || 0) - 2;
        hopsUp(q, clamp(up - 46, 14, 96));
        q.idle = rnd(0.8, 1.5);
      }
    }
    return q.t < q.max;
  },
  // It dangles. It glitters. It has to be caught.
  wantsClip(a, q, dt, r) {
    if (!toy.on) return false;
    if (!q.max) {
      q.max = q.t + rnd(7, 11);
      q.idle = rnd(0.2, 0.7);
      a.sits = 0.6;
      a.glad = 1;
    }
    a.sees = [toy.cx, toy.cy];
    q.idle -= dt;
    // Everybody from their own side.
    const x = toy.cx + (sooner(r, a, toy.cx) ? 46 * (Math.sign(a.x - toy.cx) || 1) : 0),
      far = Math.abs(x - a.x),
      up = toy.cy - r.base;
    if (q.up > 0) {
      a.x = clamp(a.x + q.ran * dt, 24, r.U - 24);
      if (!q.hit && Math.hypot(toy.cx - a.x, toy.cy - a.y - 34) < 32) {
        q.hit = true;
        a.paw = 1;
        nudge(a.d * rnd(160, 300), rnd(60, 160));
        S.pat();
      }
    } else {
      trots(a, q, far > 24 ? x : a.x, dt, r, 300);
      if (Math.abs(q.ran) < 24 && Math.abs(toy.cx - a.x) > 12) a.d = Math.sign(toy.cx - a.x);
      if (Math.abs(toy.cx - a.x) < 62 && up < 220 && q.idle < 0) {
        if (!q.low3) {
          // It wiggles first. They all do.
          q.low3 = q.t + 0.34;
          a.sqV = (a.sqV || 0) - 3.4;
        } else if (q.t > q.low3) {
          q.low3 = 0;
          q.hit = false;
          q.ran = clamp((toy.cx - a.x) * 2.4, -150, 150);
          hopsUp(q, clamp(up - 36, 18, 150));
          q.idle = rnd(0.7, 1.5);
        }
      }
    }
    return q.t < q.max;
  },
};
// One step of that. When it is over it goes the way it would have gone at once.
function afterwards(a, dt, r) {
  const q = a.sees3;
  q.t += dt;
  // It may have been up on something that is not there any more.
  if (q.low > r.base) q.low = Math.max(r.base, q.low - (q.fell = (q.fell || 40) + 1100 * dt) * dt);
  else q.low = r.base;
  if (q.v || q.up > 0) {
    q.v -= 1150 * dt;
    q.up = Math.max(0, q.up + q.v * dt);
    if (!q.up) q.v = 0;
  }
  const goes = WITNESS[q.how](a, q, dt, r) === false;
  a.y = q.low + q.up;
  a.rot *= Math.exp(-dt * 10);
  if (a.paw) a.paw = Math.max(0, a.paw - dt * 3.4);
  if (!goes || q.up > 0) return;
  a.sees3 = a.sees = null;
  a.paw = 0;
  a.joy = false;
  a.goesOff(a.x < 0 ? -1 : a.x > r.U ? 1 : Math.sign(a.x - r.m.x) || a.d, a.flees || 460);
}
