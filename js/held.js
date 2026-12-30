// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Being carried about, in the middle of anything. A folded Tab stays folded in the hand, and what belongs to a scene comes
// along, hangs on, or falls off on the way. See also held() of the actors.

let thrownAt = null; // how fast a folded Tab left the hand
// Taken by the hand as it is. What it has begun to fold it finishes, or forgets.
function pickUp(r) {
  const F = FORM[r.form],
    n = F.crumple ? 1 : F.ops.length;
  if (r.m.fold < n * 0.55) return false;
  const m = r.m,
    was = [m.pa, m.pb, m.pc, m.pd],
    d = Math.sign(r.face * m.roll) || 1;
  r.stop();
  [m.pa, m.pb, m.pc, m.pd] = was;
  if (m.fold < n) r.tw("fold", n, 160, out);
  if (r.form === "plane") {
    // The same picture, not turned round.
    r.face = d;
    if (d < 0) m.spin += 180;
  }
  m.spin = turned(m.spin);
  r.tw("spin", 0, 220);
  if (m.turn) r.tw("turn", Math.round(m.turn / 2) * 2, 180);
  r.squeeze = false;
  r.to(pose({ oL: 1.4, oR: 1.4, gy: 3, ear: 0, water: 0 }));
  return true;
}

// What it does with itself up there. vy: how fast it is going up.
const CARRIED = {
  // Kicks.
  frog(r, dt, vy) {
    const t = r.time,
      kick = Math.max(0, Math.sin(t * 4.1)) * Math.abs(Math.sin(t * 17));
    r.m.pa += (clamp(0.72 + vy / 1500, 0.35, 1) - 0.5 * kick - r.m.pa) * Math.min(1, dt * 16);
    r.m.pb += (0.25 * kick - r.m.pb) * Math.min(1, dt * 16);
    r.m.pc = Math.max(0, Math.sin(t * 5.2) - 0.55) * 2;
    if (Math.random() < dt * 0.9) r.fx("note", { x: 30 + rnd(0, 60), y: 50, vx: rnd(-14, 14), vy: -26, sway: 5, s: 0.8, life: 0.9 });
  },
  // Flies along with the hand.
  crane(r, dt, vy) {
    const fast = Math.hypot(r.sway, vy);
    r.beat = (r.beat || 0) + dt * (8 + Math.min(14, fast / 60));
    r.m.pa = Math.sin(r.beat) * 0.9;
    r.m.pb += (clamp(-vy / 500, 0, 0.5) - r.m.pb) * Math.min(1, dt * 8);
    r.m.pc += (clamp(vy / 500, -0.3, 0.4) - r.m.pc) * Math.min(1, dt * 8);
    if (Math.abs(r.sway) > 60) r.face += (Math.sign(r.sway) - r.face) * Math.min(1, dt * 9);
    if (Math.abs(r.face) < 0.1) r.face = 0.1 * (Math.sign(r.sway) || 1);
  },
  // Pinches the air. And the pointer, if it could.
  crab(r, dt) {
    const t = r.time;
    r.m.pa = Math.abs(Math.sin(t * 9));
    r.m.pb = Math.abs(Math.cos(t * 9));
    r.m.pd += (1 - r.m.pd) * Math.min(1, dt * 8);
    r.m.pc += dt * 13;
  },
  // Points to where it is going.
  plane(r, dt, vy) {
    if (Math.abs(r.sway) > 90) r.face += (Math.sign(r.sway) - r.face) * Math.min(1, dt * 12);
    if (Math.abs(r.face) < 0.1) r.face = 0.1 * (Math.sign(r.sway) || 1);
    const s = Math.sign(r.face),
      fast = Math.hypot(r.sway, vy),
      to = fast > 120 ? clamp((Math.atan2(vy, Math.abs(r.sway) + 60) * -57.3) * s, -70, 70) : Math.sin(r.time * 3) * 5;
    r.tws.delete("spin");
    r.m.spin += (to - r.m.spin) * Math.min(1, dt * 10);
    if (fast > 300 && Math.random() < dt * 22) r.fx("dash", { x: 60 - 46 * s, y: 84, vy: 0, rot: r.m.spin, s: clamp(fast / 500, 0.6, 1.5), life: 0.45 });
  },
  // Dry land would have been better. The rest of the sea runs out of it.
  boat(r, dt) {
    r.m.deep *= Math.exp(-dt * 4);
    if (r.time - (r.wetAt || 0) < 2.2 && Math.random() < dt * 16) r.fx("drop", { x: rnd(34, 86), y: 106, vx: r.sway * -0.1, vy: 20, g: 620, s: rnd(0.4, 0.9), life: 0.6 });
  },
  ball(r, dt) {
    r.tws.delete("spin");
    r.m.spin += r.sway * 0.5 * dt;
  },
};
function takeAlong(r, dt, vy) {
  const f = CARRIED[r.form];
  if (f) f(r, dt, vy);
  feelsAir(r, dt, vy);
  const fast = Math.hypot(r.sway, vy);
  if (fast > 300 && (r.m.shade > 0.9 || (r.prop && r.g.pr && THINGS[r.prop]))) swept(r, r.sway);
  if (fast > 1500 && Clock.now > r.hat.back && r.hat.kind && r.hat.at > 0.9) hatOff(r);
}
// Its hat has had enough.
function hatOff(r) {
  const h = r.hat,
    d = Math.sign(r.sway) || 1;
  r.flung.push({ what: "hat", hat: h.kind, thing: { c: [0, -12], low: 6 }, m: {}, x: r.m.x + r.inward - 15, y: r.oy() + 22, rot: 0, k: 1, vx: -d * rnd(160, 320), vy: rnd(-420, -260), vr: -d * rnd(300, 700), end: "bounce", age: 0, hits: 0, rest: 0, gone: 1 });
  h.back = Clock.now + rnd(3500, 6000);
  h.kind = "";
  h.at = 0;
}

// Let go of, and still folded: comes down as what it is, looks round, and opens up in its own time.
const ASHORE = {
  *frog(r) {
    r.tw("pa", 0, 70);
    r.m.pb = 1;
    r.kick({ sy: -3 });
    yield r.w8(260);
    r.to({ oL: 0.7, oR: 0.7, gy: -7, gx: 0 });
    r.tw("pb", 0.35, 200);
    yield r.w8(500);
    yield* croak(r, 2);
    const d = freeSide(r);
    for (let i = 0, n = pick([1, 2, 3]); i < n; i++) yield* frogJump(r, clamp(r.m.x + rnd(60, 120) * d, r.lo, r.hi), { quick: i > 0 });
    yield r.w8(350);
  },
  *crab(r) {
    r.to({ oL: 0.6, oR: 0.6, gy: -8, gx: 0 });
    r.tw("pd", 1, 100);
    // You. Yes, you.
    for (let i = 0; i < 2; i++) {
      yield* snap(r, -1);
      yield* snap(r, 1);
    }
    const d = freeSide(r);
    yield* scuttle(r, clamp(r.m.x + rnd(80, 160) * d, r.lo, r.hi), 300);
    r.tw("pd", 0, 200);
    r.to({ oL: 1, oR: 1 });
    yield* snap(r, -d);
    yield r.w8(400);
  },
  *boat(r) {
    r.to({ oL: 1.2, oR: 1.2, gy: 5 });
    yield r.w8(400);
    // Rocks, in case that helps.
    for (let i = 0; i < 4; i++) {
      r.to({ t: i % 2 ? -8 : 8 });
      yield r.w8(230);
    }
    r.to({ t: 0, gy: 0, gx: -6 });
    yield r.w8(450);
    r.to({ gx: 6 });
    yield r.w8(450);
    r.to({ oL: 0.5, oR: 0.5, gx: 0 });
    yield r.w8(500);
  },
  *plane(r) {
    r.to({ oL: 0.6, oR: 0.6 });
    for (const q of [6, -5, 3, 0]) yield r.tw("spin", q, 110);
    r.to({ gy: -6, oL: 1.1, oR: 1.1 });
    yield r.w8(600);
  },
};
CLIPS.landed = function* (r) {
  const f = r.form;
  if (!f) {
    yield CLIPS.fall(r);
    return;
  }
  if (f === "plane" && r.m.y > 110) {
    yield CLIPS.soars(r);
    return;
  }
  r.to({ t: 0, b: 0, gx: 0, sy: 1, grip: 0 });
  r.face = Math.sign(r.face) || 1;
  if (f === "crane" && r.m.y > 20) {
    // Sails down, and takes its time.
    const w = new Wings(r),
      to = landing(r);
    r.flight = w;
    w.max = 150;
    r.to({ oL: 1.1, oR: 1.1, gy: 4 });
    yield* craneTo(r, w, clamp(r.m.x, 90, r.U - 90), (to ? to.top() : r.base) + 26, 12, 7000);
    r.flight = null;
    r.ground(to && isThere(to) && to.over(r.m.x, 10) ? to : null);
    yield r.tw("y", 0, 60 + Math.max(0, r.m.y) * 4);
  } else {
    r.ground(landing(r));
    const h = r.m.y,
      time = Math.sqrt((2 * Math.max(0, h)) / G) * 1000;
    r.to({ oL: 1.6, oR: 1.6, gy: 6 });
    r.tw("spin", f === "ball" ? r.m.spin : 0, 200);
    if (f === "frog") r.tw("pa", 1, 120);
    if (h > 2) yield r.fn("path", time, (p) => { r.m.y = h * (1 - p * p); });
    r.m.y = 0;
    S.land(1);
    dust(r, 4);
    if (f === "ball") {
      for (const k of [0.36, 0.13, 0.04]) {
        const up = Math.min(150, h * k);
        if (up < 3) break;
        r.kick({ sy: -3 });
        yield r.fn("path", Math.sqrt((2 * up) / G) * 2000, (p) => {
          r.m.y = up * 4 * p * (1 - p);
          r.m.spin += 5;
        });
        r.m.y = 0;
        S.pat();
        dust(r, 2);
      }
    }
  }
  r.m.y = 0;
  r.face = Math.sign(r.face) || 1;
  r.tw("spin", 0, 180);
  for (const k of ["pa", "pc"]) if (f === "crane") r.tw(k, 0, 200);
  if (f === "ball") {
    yield r.w8(500);
    yield* uncrumple(r, freeSide(r));
    return;
  }
  if (ASHORE[f]) yield* ASHORE[f](r);
  r.face = 1;
  yield unfold(r);
  yield* swagger(r, 0.25);
};
// A plane that is let go does not fall.
CLIPS.soars = function* (r) {
  if (r.form !== "plane") {
    yield CLIPS.plane(r);
    return;
  }
  const v = thrownAt || [0, 0],
    d = Math.sign(v[0]) || Math.sign(r.face) || 1,
    g = new Glider(r, d);
  thrownAt = null;
  r.ground(null);
  g.y = r.fl + r.m.y + 28;
  g.set("fly");
  g.a = g.nose = Math.hypot(v[0], v[1]) > 200 ? Math.atan2(v[1], v[0]) : d > 0 ? -0.25 : Math.PI + 0.25;
  g.v = clamp(Math.hypot(v[0], v[1]) * 0.55, 190, 720);
  r.face = 1;
  r.m.roll = d;
  g.flip = g.want = d;
  r.flight = g;
  r.to(pose({ oL: 1.4, oR: 1.4, ear: 0 }));
  for (let t = 0; t < (g.v > 400 ? 900 : 350); t += 50) {
    if (!g.goal && g.v > 400) r.kick({ ear: 2 });
    yield r.w8(50);
  }
  if (g.v > 330 && Math.random() < 0.6) yield* STUNTS[pick(["loop", "roll"])](r, g);
  if (!g.over) yield* flyTo(r, g, { x: clamp(g.x + rnd(260, 520) * Math.sign(Math.cos(g.a) || 1), 180, r.U - 180), y: clamp(g.y + rnd(-80, 160), r.base + 170, Math.max(r.base + 180, r.Hh - 190)), r: 90 });
  yield* planeHome(r, g);
};
// What belongs to a scene and wants to come back to it when Tab is on its feet again.
function waiting(r) {
  return r.actors.find((a) => a.after && !a.leaving);
}
