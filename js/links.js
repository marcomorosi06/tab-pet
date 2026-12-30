// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// What lies between two scenes. When something interrupts Tab it does not become another Tab from one frame to the next:
// it ends what it was, as it is now, and where it is.
const FOLDED = new Set(["frog", "crane", "crab", "plane", "boat"]);

// Opens the sheet again from whatever fold it is in, in a third of a second.
function* openUp(r) {
  const n = r.m.fold;
  for (const k of ["pa", "pb", "pc", "pd"]) if (r.m[k]) r.tw(k, 0, 110);
  if (r.m.roll !== 1) r.tw("roll", 1, 110);
  r.to({ gx: 0, gy: -2, t: 0, b: 0, h: 0, lid: 1 });
  r.squeeze = true;
  if (n > 5) {
    S.fold();
    yield r.tw("fold", 5, 110, ease);
    r.kick({ sy: 1.4 });
  }
  yield r.tw("fold", 0, 46 * Math.min(5, n) + 20, inn);
  S.fold();
  r.setForm("");
  r.m.fold = 0;
  r.face = 1;
  r.v.ear = 0.84;
  r.v.ey = 4;
  r.kick({ sy: 5, ear: 9, b: r.m.x > r.U / 2 ? -60 : 60 });
  r.to(pose({ ear: 1, oL: 1.3, oR: 1.3 }));
  if (r.m.y < 1) dust(r, 2);
  yield r.w8(140);
  r.squeeze = false;
}

// A crumpled sheet bounces, and comes open a little more each time.
function* uncrumple(r, d) {
  r.squeeze = false;
  r.to({ oL: 1.4, oR: 1.4, gx: 4 * d, gy: -4 });
  for (const [v, f] of [[210, 0.72], [260, 0.42], [320, 0]]) {
    r.jump(v);
    r.kick({ t: 70 * d });
    S.crush();
    yield r.tw("fold", Math.min(r.m.fold, f), 200, out);
    yield r.w8((v / G) * 2000 - 170);
    dust(r, 2);
  }
  r.setForm("");
  r.kick({ sy: 5, ear: 9 });
  yield r.w8(120);
}

// The paper clip on its stick has come, in the middle of something. From: the scene.
const clipSide = (r) => (toy.cx > r.m.x ? 1 : -1);
// Pushes the paper clip.
const nudge = (x, y) => {
  toy.vx += x;
  toy.vy += y;
};
const LINKS = {
  // To a frog everything that dangles is a fly.
  *frog(r) {
    const s = clipSide(r);
    r.to({ gx: 7 * s, gy: -6, oL: 1.5, oR: 1.5 });
    r.tw("pa", 0, 130);
    r.tw("pb", 0, 130);
    if (r.m.y > 0) yield r.tw("y", 0, 60 + r.m.y * 1.6, inn);
    yield r.tw("pb", 0.8, 240);
    r.tw("pc", 0.9, 200);
    yield r.w8(260);
    r.tw("pc", 0, 90);
    const t = enter(r, new Tongue(r));
    const aim = () => {
      const x = toy.cx - r.m.x,
        y = toy.cy - r.fl - 18,
        d = Math.hypot(x, y) || 1,
        k = Math.min(1, 360 / d);
      t.to = [x * k, y * k];
      return d < 365;
    };
    const got = aim();
    S.pat();
    yield slide(r, t, "k", 1, 110, out);
    if (got) {
      // It sticks. That is no fly at all.
      r.to({ oL: 1.6, oR: 1.6 });
      for (let i = 0; i < 9 && toy.on; i++) {
        aim();
        nudge((r.m.x - toy.cx) * 1.6, (r.fl + 30 - toy.cy) * 1.1);
        t.slack = i % 2 ? 9 : -9;
        r.m.pb = i % 2 ? 0.9 : 0.5;
        r.kick({ t: i % 2 ? 26 : -26 });
        yield r.w8(60);
      }
      nudge(520 * s, 260);
    }
    t.slack = 26;
    yield slide(r, t, "k", 0, 90, inn);
    t.gone = true;
    r.kick({ sy: -5 });
    r.squeeze = true;
    yield r.w8(230);
    yield* openUp(r);
  },
  // Flies up to it and pecks at it.
  *crane(r) {
    const w = new Wings(r);
    w.max = 380;
    r.ground(null);
    r.flight = w;
    r.to({ oL: 1.4, oR: 1.4 });
    const s = clipSide(r);
    for (let i = 0; i < 12 && toy.on; i++) {
      w.goal = [clamp(toy.cx - 46 * s, 90, r.U - 90), clamp(toy.cy - 20, r.base + 60, r.Hh - 110)];
      if (w.near(34)) break;
      yield r.w8(110);
    }
    r.flight = null;
    yield faces(r, s);
    if (Math.hypot(toy.cx - r.m.x, toy.cy - r.fl - r.m.y - 60) < 150)
      for (let i = 0; i < 2; i++) {
        yield r.tw("pb", 0.9, 90);
        S.pat();
        nudge(330 * s, 120);
        yield r.tw("pb", 0.1, 110);
      }
    // It can not do both, fly and open itself.
    r.to({ oL: 1.6, oR: 1.6 });
    yield r.tw("pa", 1, 120);
    r.tw("spin", 0, 180);
    yield* openUp(r);
  },
  // Out of the ground, and at it with both claws.
  // The party is over. All that is left of it is in no mood for guests.
  *rave(r) {
    yield* LINKS.crab(r);
  },
  *crab(r) {
    const s = clipSide(r);
    if (r.g.h > 5 || r.v.h > 5) {
      r.to({ h: 0, oL: 1.5, oR: 1.5 }, 1.8);
      r.jump(190);
      yield r.w8(230);
    }
    r.to({ h: 0, gx: 7 * s, gy: -6, oL: 1.5, oR: 1.5 });
    r.tw("pd", 1, 140);
    if (r.m.roll !== 1) yield r.tw("roll", 1, 160);
    if (Math.abs(toy.cx - r.m.x) > 60) yield* scuttle(r, clamp(r.m.x + Math.min(150, Math.abs(toy.cx - r.m.x) - 40) * s, r.lo, r.hi), 330);
    for (let i = 0; i < 4; i++) {
      const near = Math.hypot(toy.cx - r.m.x, toy.cy - r.fl - 70) < 130;
      yield* snap(r, i % 2 ? -1 : 1);
      if (near) nudge(rnd(90, 240) * (i % 2 ? -1 : 1), 150);
    }
    r.tw("pd", 0, 120);
    yield* openUp(r);
  },
  // Says boo to it. It is not impressed.
  *ghost(r) {
    const s = clipSide(r);
    r.to({ oL: 1.6, oR: 1.6, gx: 6 * s, gy: -5, sy: 0.9 });
    yield r.w8(220);
    r.to({ sy: 1.28, ear: 1.3, ax: -10, ay: -14, ex: 8, ey: -14, b: 14 * s, lx: 0, rx: 0, ly: 0, ry: 0 }, 1.8);
    nudge(260 * s, 60);
    yield r.w8(620);
    r.to({ sy: 1, b: 0, ax: 0, ay: 0, ex: 0, ey: 0, oL: 0.8, oR: 0.8, ear: 0.4 });
    r.tw("hem", 0, 320);
    yield r.tw("y", 0, 120 + Math.max(0, r.m.y) * 5, inn);
    r.kick({ sy: -3 });
    yield r.w8(160);
  },
  // Two things made of steel meet. Tab is not needed for that.
  *scissors(r) {
    const z = r.actors.find((a) => a instanceof Scissors);
    if (!z || z.leaving) return;
    const s = clipSide(r);
    z.walk = 0;
    z.shut = 0;
    slide(r, z, "rot", 0, 200);
    slide(r, z, "up", 0, 160);
    slide(r, z, "open", 8, 160);
    r.to({ sy: 0.8, oL: 1.5, oR: 1.5, gx: 7 * s, gy: -5, ear: -0.2 });
    yield slide(r, z, "brow", -0.6, 220);
    z.gx = toy.cx > z.x ? 4 : -4;
    for (let i = 0; i < 2; i++) {
      r.fx("heart", { x: z.x - r.m.x + 60, y: 10 - i * 8, vy: -30, sway: 5, s: 0.8 + i * 0.3, life: 1.2 });
      yield r.w8(260);
    }
    r.to({ gx: z.x > r.m.x ? 7 : -7, gy: 0 });
    yield r.w8(330);
    r.to({ gx: 7 * s, gy: -5 });
    yield r.w8(300);
    // But Tab is quicker.
    z.brow = 1;
    r.to({ gx: 0, oL: 0.7, oR: 1.1, sy: 1 });
    yield r.w8(160);
  },
  // All of them want to have it.
  *twins(r) {
    const c = r.actors.find((a) => a instanceof Chain);
    if (!c || c.leaving) return;
    const s = clipSide(r);
    r.to({ gx: 7 * s, gy: -7, oL: 1.4, oR: 1.4, ear: 1.2, b: 0, t: 0, ga: 0, sy: 0.84 });
    if (r.m.turn) yield r.tw("turn", Math.round(r.m.turn / 2) * 2, 200);
    r.m.turn = 0;
    yield r.w8(260);
    for (let i = 0; i < 3; i++) {
      r.to({ sy: 1.12 }, 1.6);
      r.jump(240);
      yield r.w8(380);
      r.to({ sy: 0.82 }, 1.6);
      yield r.w8(110);
    }
    // And then nobody holds on any more.
    r.to({ sy: 1 });
  },
  // Stands up, and the tent with it.
  *camp(r) {
    const t = r.actors.find((a) => a instanceof Tent);
    if (!t || t.leaving || t.k < 0.9) return;
    const s = clipSide(r);
    t.still = false;
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 0.5, gx: 6 * s, gy: -3, sy: 0.96 });
    slide(r, t, "lamp", 0, 160);
    yield slide(r, t, "open", 0.75, 260, out);
    r.to({ oL: 1.6, oR: 1.6, gy: -7 });
    yield r.w8(380);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 80 : -80 });
      yield slide(r, t, "lean", i % 2 ? 22 : -22, 90);
    }
    slide(r, t, "lean", 0, 80);
    r.to({ sy: 1.2, ear: 1.2 }, 1.8);
    r.jump(300);
    t.leave(r, null);
    yield r.w8(420);
  },
  // One eye. No. One eye. Yes!
  *asleep(r) {
    if (r.actors.some((a) => a instanceof Tent && !a.leaving)) {
      yield* LINKS.camp(r);
      return;
    }
    const s = clipSide(r),
      e = s > 0 ? "oR" : "oL";
    r.to({ [e]: 0.55, gx: 5 * s, gy: -5 });
    yield r.w8(420);
    r.to({ [e]: 0, gx: 0, gy: 0, sy: 0.84 }, 0.7);
    yield r.w8(480);
    r.to({ [e]: 0.8, gx: 7 * s, gy: -6, ear: 0.5 });
    yield r.w8(260);
    r.to({ oL: 1.6, oR: 1.6, sy: 1.16, ear: 1.3 }, 1.8);
    r.jump(210);
    yield r.w8(420);
  },
  // Turns round in the air and comes at it.
  *plane(r) {
    if (r.form !== "plane" || r.m.fold < FORM.plane.ops.length - 0.01) return;
    const x0 = r.m.x,
      y0 = r.m.y,
      s = clipSide(r),
      high = y0 > 20;
    if (high) {
      const x1 = clamp(toy.cx + 60 * s, 60, r.U - 60),
        ms = clamp(Math.abs(x1 - x0) * 2.4, 420, 950),
        a0 = r.m.spin;
      r.to({ oL: 1.4, oR: 1.4, gx: 0, gy: 0 });
      let hit = false;
      if (Math.sign(r.face) !== s) yield r.fn("face", 180, (p) => { r.face = mix(-s, s, p) || 0.1; }, ease);
      yield r.fn("path", ms, (p) => {
        const y1 = Math.max(0, toy.cy - r.fl - 40),
          y = mix(y0, y1, p) - Math.sin(p * Math.PI) * Math.min(90, y0 * 0.5);
        r.m.spin = mix(a0, -s * clamp((y - r.m.y) * 5, -34, 34), Math.min(1, p * 3));
        r.m.x = mix(x0, x1, p);
        r.m.y = Math.max(0, y);
        if (!hit && Math.hypot(toy.cx - r.m.x, toy.cy - r.fl - r.m.y - 40) < 46) {
          hit = true;
          S.pat();
          nudge(620 * s, 320);
        }
      });
    }
    yield* openUp(r);
  },
  // Man overboard.
  *boat(r) {
    if (r.form !== "boat") return;
    const s = clipSide(r);
    r.to({ gx: 6 * s, gy: -6, oL: 1.4, oR: 1.4 });
    for (let i = 0; i < 3; i++) {
      r.kick({ t: (i % 2 ? -1 : 1) * 60 });
      yield r.w8(150);
    }
    splash(r, 10, 1);
    r.to({ water: 0 }, 0.6);
    r.jump(260);
    yield* openUp(r);
  },
  // Bounces, and comes open a little more each time.
  *ball(r) {
    if (r.form !== "ball") return;
    yield* uncrumple(r, clipSide(r));
  },
  // Had hidden so well.
  *seek(r) {
    if (r.behind || r.v.h < 20) return;
    r.to({ oL: 1.5, oR: 1.5, gy: -7, gx: 6 * clipSide(r) });
    yield r.w8(260);
    r.to({ h: 0, ear: 1.3, sy: 1.1 }, 1.8);
    r.jump(260);
    yield r.w8(380);
  },
  // One more look at the box, and one at the paper clip. Kicks the box away.
  *gift(r) {
    const b = r.actors.find((a) => a instanceof Box);
    if (!b || b.leaving) return;
    const s = clipSide(r),
      d = b.x > r.m.x ? 1 : -1;
    r.to({ gx: 7 * s, gy: -6, oL: 1.4, oR: 1.4, b: 0, t: 0, sy: 1, ear: 1.1 });
    yield r.w8(330);
    r.to({ gx: 7 * d, gy: 5, oL: 0.9, oR: 0.9 });
    yield r.w8(280);
    r.to({ gx: 7 * s, gy: -6, [d > 0 ? "rx" : "lx"]: 26 * d, b: -10 * d }, 1.8);
    yield r.w8(90);
    b.leave(r);
    yield r.w8(160);
    r.to({ lx: 0, rx: 0, b: 0 });
  },
};
