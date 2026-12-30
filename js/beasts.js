// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Animals and other visitors. They are not pictures that are moved about: each has joints, and what a scene says is only where
// it goes. How fast it really goes decides how its legs move, so that no foot slides, how far it leans, how it stretches on the
// way up and gives way when it lands, and what its ears and its tail do a little later than the rest.

// One step of a spring. o[k] follows to, o[k + "V"] is how fast.
function springs(o, k, to, hard, soft, dt) {
  const v = k + "V";
  for (let i = 0; i < 2; i++) {
    const h = dt / 2;
    o[v] = (o[v] || 0) + ((to - o[k]) * hard - (o[v] || 0) * soft) * h;
    o[k] += o[v] * h;
  }
}
function nears(a, b, rate, dt) {
  return a + (b - a) * (1 - Math.exp(-rate * dt));
}

// Turns round, at the same speed whatever is in the way: it takes a third of a second, starts gently and ends gently.
function turns(o, dt) {
  // Some look the same from both sides.
  if (o.f === undefined || o.square) o.f = o.square ? 1 : o.d;
  if (o.square) return;
  if (o.f === o.d) return;
  const at = Math.asin(clamp(o.f, -1, 1)),
    to = (o.d * Math.PI) / 2,
    step = (dt * Math.PI) / 0.32;
  o.f = Math.abs(to - at) <= step ? o.d : Math.sin(at + Math.sign(to - at) * step);
}

// Who waddles, or creeps, has another gait than who runs on four legs.
const TEMPO = new Map([[drawDuck, 3.4], [drawPenguin, 3.2], [drawVisitor, 3.6], [drawSnail, 2]]);
class Critter extends Thing {
  constructor(x, y, box, draw, more) {
    super(x, y, box, draw, more);
    const m = {
      f: this.d, // which way it faces, on its way from one side to the other
      phase: rnd(0, 1), // of its step
      speed: 0,
      rise: 0, // upwards
      fast: 0, // 0 walks, 1 runs
      walk: 0, // 0 stands, 1 goes
      fly2: 0, // 0 on the ground, 1 in the air
      lean: 0,
      sq: 1, // squashed and stretched
      ear: 0,
      sit: 1, // how far it has sat down
      lid: 1,
      has: 0, // how much one sees of what it carries
      blinks: rnd(0.6, 3),
      hx: 0, // where it looks
      hy: 0,
      tail: [0, 0, 0, 0, 0, 0],
      wag: 1,
      stride: 30,
      tempo: TEMPO.get(this.draw) || 5, // how many steps a second it can do, of both feet: whoever is faster takes longer ones
      wider: 0, // how much longer they are just now
      sits: 0.5, // seconds until it sits down
      rest: 0,
      carried: false,
      legs: 640, // how fast it can be
      sees3: null, // what it does because Tab has been taken away, see witness.js
    };
    for (const k in m) if (this[k] === undefined) this[k] = m[k];
    this.last = [x, y];
  }
  tick(dt, r) {
    super.tick(dt, r);
    if (dt <= 0) return;
    if (this.sees3) afterwards(this, dt, r);
    const held = !!this.move && !this.walksItself,
      height = this.y + (this.hopUp || 0),
      dx = this.x - this.last[0],
      dy = height - this.last[1],
      jump = Math.abs(dx) > 90 || Math.abs(dy) > 90; // put somewhere else
    this.last[0] = this.x;
    this.last[1] = height;
    const climbs = Math.abs(this.rot) > 45 && Math.abs(this.rot) < 135,
      was = this.rise,
      vx = jump ? 0 : clamp(dx / dt, -900, 900),
      vy = jump ? 0 : clamp(dy / dt, -1400, 1400);
    this.speed = nears(this.speed, vx, 22, dt);
    this.rise = nears(this.rise, vy, 26, dt);
    const v = Math.abs(climbs ? this.rise : this.speed),
      up = !held && !climbs && Math.abs(this.rise) > 46;
    this.fly2 = nears(this.fly2, up ? 1 : 0, up ? 24 : 15, dt);
    // The feet stay where they are while the body goes over them.
    if (!held) {
      const steps = jump ? 0 : Math.abs(climbs ? dy : dx) / dt / mix(this.stride, this.stride * 2.1, this.fast) / this.tempo,
        can = steps / (1 + steps ** 4) ** 0.25;
      this.pacing = can * this.tempo;
      this.phase += this.pacing * dt;
      this.wider = nears(this.wider, clamp(steps - can, 0, 1.4), 8, dt);
    }
    this.walk = nears(this.walk, !held && v > 9 ? 1 : 0, v > 9 ? 16 : 9, dt);
    this.fast = nears(this.fast, clamp((v - 110) / 130, 0, 1), 9, dt);
    this.rest = v > 9 || this.fly2 > 0.3 ? 0 : this.rest + dt;
    this.sit = nears(this.sit, (this.rest > this.sits || held) && !this.dangles ? 1 : 0, this.rest > this.sits ? 6 : 13, dt);
    if (this.dangles) {
      // Somebody holds it. Its feet go on by themselves for a while.
      const q = 1 - (this.limp || 0);
      this.phase += dt * (0.35 + 1.5 * q);
      this.walk = nears(this.walk, 0.12 + 0.6 * q, 9, dt);
      this.fly2 = nears(this.fly2, 0.45 + 0.2 * q, 9, dt);
    }
    const side = this.square ? 1 : this.d;
    springs(this, "lean", clamp(this.speed * side * 0.034, -15, 15) * (held ? 0.6 : 1), 190, 17, dt);
    // Down on the ground all at once: it gives way, and comes back.
    if (!climbs && was < -120 && this.rise > was * 0.45) this.sqV = (this.sqV || 0) - clamp(-was / 105, 1.5, 6);
    springs(this, "sq", (this.ducks > Clock.now ? 0.62 : 1) + clamp(Math.abs(this.rise) / 2600, 0, 0.17) * this.fly2, 330, 17, dt);
    this.sq = clamp(this.sq, 0.6, 1.35);
    springs(this, "ear", clamp(-this.rise * 0.045 - v * 0.05, -26, 26), 210, 13, dt);
    // It turns round, it does not flip.
    turns(this, dt);
    if (this.leaving && this.low2) this.low2 = nears(this.low2, 0, 12, dt); // nobody goes lying down
    this.has = nears(this.has, this.load || this.loot || this.slice ? 1 : 0, 26, dt);
    // Blinks, and looks at what there is to see: mostly Tab.
    this.blinks -= dt;
    if (this.blinks < 0) this.blinks = Math.random() < 0.2 ? 0.16 : rnd(1.6, 4.4);
    this.lid = this.dozes ? nears(this.lid, 0, 7, dt) : nears(this.lid, this.blinks < 0.085 ? 0 : 1, 60, dt);
    const at = this.dozes ? [this.x + 14 * this.d, this.y + 12] : this.sees || [r.m.x, r.fl + r.m.y + 34],
      far = (at[0] - this.x) * side;
    this.hx = nears(this.hx, clamp(far / 26, -2.6, 2.6), 7, dt);
    this.hy = nears(this.hy, clamp((this.y + 34 - at[1]) / 26, -2.6, 2.6), 7, dt);
    // The tail: every piece follows the one before it.
    const wag = this.joy ? 1.6 : 1;
    let to = Math.sin(this.age * (2.1 + this.walk * 2)) * 10 * this.wag * wag - this.speed * this.d * 0.05 - this.rise * 0.03;
    for (let i = 0; i < this.tail.length; i++) {
      this.tail[i] = nears(this.tail[i], to, 15 - i * 1.7, dt);
      to = this.tail[i] * 1.12 + Math.sin(this.age * 2.6 - i * 0.8) * 2.4 * this.wag;
    }
    // What only somebody like that does.
    if (this.habit) this.habit(this, dt, r);
  }
  leave(r, name) {
    if (this.leaving) return;
    if (this.exit) return super.leave(r);
    // It would like to see how that goes on. See witness.js.
    if (name && witnesses(this, r, name)) return;
    const out2 = this.x < 0 ? -1 : this.x > r.U ? 1 : 0;
    this.goesOff(out2 || (Math.abs(this.x - r.m.x) < 6 ? this.d : Math.sign(this.x - r.m.x)), this.flees || 460);
  }
  paint(g, r) {
    if (this.slipX || this.slipY) g.move(this.slipX, -this.slipY);
    if (this.shake > 0.05) g.move(Math.sin(this.age * 70) * this.shake, 0);
    g.turn(this.rot + this.slipR, 0, 0);
    const k = this.k || 0.001,
      wide = 1 / Math.sqrt(this.sq),
      f = Math.abs(this.f) < 0.12 ? 0.12 * Math.sign(this.f || 1) : this.f;
    g.size(k * this.shownX * wide * f, k * this.shownY * this.sq || 0.001);
    this.draw(g, this, r);
  }
}
// What it carries comes into its paws, and out of them. false: there is nothing to draw.
function carries(g, a) {
  if (a.has < 0.03) return false;
  if (a.has < 0.98) g.size(a.has, a.has);
  return true;
}
const beast = (r, x, y, box, draw, more) => enter(r, new Critter(x, y, box, draw, more));

// ---- drawing with joints ----

// One skin around several parts. A part is [path, width] for a limb, or [x, y, rx, ry] for a round one.
function skin(g, parts, col, dark, rim = 1.7) {
  for (const p of parts)
    if (typeof p[0] === "string") g.limb(p[0], p[1]);
    else g.lump(p[0], p[1], p[2], p[3]);
  g.body(col, 0, clamp(rim * 0.66, 0.5, 1), "", 1);
}
// Something that gets thinner on its way: through these points, and as wide there as that. A closed shape.
function strand(pts, w) {
  const n = pts.length - 1,
    L = [],
    R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      x = (-(b[1] - a[1]) / l) * w[i] * 0.5,
      y = ((b[0] - a[0]) / l) * w[i] * 0.5;
    L.push([p[0] + x, p[1] + y]);
    R.unshift([p[0] - x, p[1] - y]);
  });
  const side = (q) => {
    let d = `${f1(q[0][0])} ${f1(q[0][1])}`;
    for (let i = 1; i < n; i++) {
      const e = i < n - 1 ? [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2] : q[n];
      d += `Q${f1(q[i][0])} ${f1(q[i][1])} ${f1(e[0])} ${f1(e[1])}`;
    }
    return d;
  };
  return `M${side(L)}L${side(R)}Z`;
}
// Something very small that hums, unless it sits somewhere. sting: whether it has one.
function drawGnat(g, a, sting) {
  const K = "#3b3452",
    C = sting ? "#6d6390" : "#5a5470",
    q = Math.sin(a.age * 3) * 0.8;
  g.path(`M-1.6 2L-4.4 ${f1(5.4 + q)}L-3.4 ${f1(10 + q)}M0.8 2.6L1.4 ${f1(6.4 - q)}L-0.4 ${f1(11 - q)}M2.8 2L5 ${f1(5.6 + q)}L3.6 ${f1(10 + q)}`, "", K, 0.9, 1);
  if (sting) {
    g.path("M-1 -1C-5 -1.6 -10.4 1 -12.6 6.4C-8 7 -2.4 5 1 2.4Z", C, K, 1.1, 1);
    g.path("M-4.6 -0.4L-3 4.4M-7.6 1L-6.4 5.8", "", K, 1.5, 1);
    g.path("M6.4 1.8L11 8.6", "", K, 1.1, 1);
  } else {
    g.oval(-4.6, 1.4, 4.8, 3.6, C, K, 1.1, 1);
    g.path("M-5.6 -1.8Q-4 1.4 -5.4 4.6", "", K, 1.2, 0.7);
  }
  for (const [l, u] of [[-11, 0], [-6, 1.4]]) {
    const w = a.still2 ? -0.35 : Math.sin(a.age * 46 + u);
    g.path(`M0 -1.6C${l * 0.4} ${f1(-5 - 6 * w)} ${l} ${f1(-7 - 7 * w)} ${f1(l * 1.2)} ${f1(-4 - 5 * w)}C${l * 1.1} ${f1(-1 - 2 * w)} ${l * 0.4} -0.6 0 -1.6Z`, "#dfe9ff", "#a3b0da", 0.9, 0.8);
  }
  g.oval(0.6, 0, 3.7, 3.3, C, K, 1.1, 1);
  g.oval(5, -0.2, 3.1, 3, C, K, 1.1, 1);
  g.oval(6, -1, 1.9, 2, WH, K, 0.7, 1);
  g.oval(6.6, -0.8, 0.9, 1.1, INK, "", 0, 1);
}
// Where a foot is at that moment of its step: first on the ground, under the body, then up and forward again.
function footAt(phase, stride, lift) {
  const t = ((phase % 1) + 1) % 1;
  if (t < 0.58) return [stride * (0.5 - t / 0.58), 0];
  const u = (t - 0.58) / 0.42,
    s = u * u * (3 - 2 * u);
  return [stride * (s - 0.5), lift * Math.sin(u * Math.PI)];
}
// Four feet. s says what it looks like, see CAT.
function legsOf(a, s) {
  const go = a.walk * (1 - a.sit),
    R = a.fast,
    air = a.fly2 * (1 - a.sit),
    up = clamp(a.rise / 300, -1, 1),
    stride = mix(s.step, s.step * (s.dash || 1.9), R) * go,
    lift = mix(s.lift, s.lift * 1.8, R) * go;
  return s.order.map((o, i) => {
    const [x, y] = footAt(a.phase + mix(o[0], o[1], R), stride, lift),
      front = i < 2,
      hip = front ? a.J.shoulder : a.J.hip,
      base = mix(hip[0] + (front ? s.reach[0] : s.reach[1]) + (i % 2 ? 2.4 : -1.2), front ? s.sitFront + (i % 2) * 5 : s.sitBack + (i % 2) * 6, a.sit);
    // In the air they reach out on the way up, and forward for the ground on the way down.
    const fx = base + x + air * (front ? mix(3, s.step * 0.7, (up + 1) / 2) : -mix(1, s.step * 0.8, (up + 1) / 2)),
      fy = -y - air * (front ? 7 + up * 3 : 4 + up * 4),
      // One paw, by itself.
      paw = i ? 0 : a.paw || 0;
    return [hip, [fx + 15 * paw, fy - 21 * paw], front, i % 2 === 1];
  });
}
// A leg as one bent line from the body to the foot, and the paw.
function legPath(leg, s, a) {
  const [h, p, front] = leg,
    bend = (front ? -0.8 : 1) * s.knee * (1 - 0.6 * a.sit),
    mx = (h[0] + p[0]) / 2 - bend,
    my = (h[1] + p[1]) / 2;
  return `M${f1(h[0])} ${f1(h[1] * 0.72)}Q${f1(mx)} ${f1(my)} ${f1(p[0])} ${f1(p[1] - s.paw * 0.5)}L${f1(p[0] + s.toe)} ${f1(p[1] - s.paw * 0.5)}`;
}
// The line of the tail, piece by piece.
function tailPath(a, x, y, at, len) {
  const n = a.tail.length;
  let d = `M${f1(x)} ${f1(y)}`,
    t = at,
    px = x,
    py = y;
  const pts = [];
  for (let i = 0; i < n; i++) {
    t += a.tail[i] * 0.55;
    const k = (t * Math.PI) / 180;
    px += (Math.cos(k) * len) / n;
    py += (Math.sin(k) * len) / n;
    pts.push([px, py]);
  }
  for (let i = 0; i < n - 1; i++) d += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1((pts[i][0] + pts[i + 1][0]) / 2)} ${f1((pts[i][1] + pts[i + 1][1]) / 2)}`;
  a.tip2 = pts[n - 1];
  a.along = pts;
  return d + `L${f1(pts[n - 1][0])} ${f1(pts[n - 1][1])}`;
}

// ---- the cat ----

const CAT = {
  hip: [[-15, -23.4], [-7, -11]], // standing, and sitting
  shoulder: [[11, -23.6], [5, -23]],
  head: [[22.6, -35.6], [8, -43]],
  order: [[0, 0], [0.5, 0.12], [0.75, 0.55], [0.25, 0.66]],
  reach: [3, -2],
  step: 17,
  lift: 5,
  knee: 4,
  paw: 5,
  toe: 2.6,
  sitFront: 8,
  sitBack: 2,
};
// low2: it lies down, with its head on its paws.
function drawCat(g, a, r) {
  const s = a.sit,
    lie = a.low2 || 0,
    M = (k) => [mix(CAT[k][0][0], CAT[k][1][0], s), mix(CAT[k][0][1], CAT[k][1][1], s)],
    go = a.walk * (1 - s),
    beat = a.phase * Math.PI * 2,
    bob = go * mix(Math.sin(beat * 2) * 0.9, Math.sin(beat) * 3.4, a.fast),
    pitch = go * a.fast * Math.sin(beat + 0.9) * 3.4,
    breath = Math.sin(a.age * 2.2) * 0.5 * (1 - go),
    hip = M("hip"),
    sh = M("shoulder"),
    hd = M("head");
  hip[1] += bob - pitch;
  sh[1] += bob + pitch - breath;
  const up = clamp(a.rise / 260, -1, 1) * a.fly2 * (1 - s);
  sh[1] -= up * 6;
  hip[1] += up * 3;
  hd[0] += a.hx * 1.1 + a.lean * 0.16;
  hd[1] += bob * 0.5 + pitch * 0.6 - breath * 1.4 - up * 8 + a.hy * 0.5 - (a.curl || 0) * -14;
  if (lie > 0) {
    for (const [q, x, y] of [[hip, -10, -9], [sh, 7, -9.6 - breath], [hd, 19, -11.6 - breath * 0.6]]) {
      q[0] = mix(q[0], x, lie);
      q[1] = mix(q[1], y, lie);
    }
  }
  a.J = { hip, shoulder: sh };
  const C = a.col || "#c98a58",
    K = tone(C, "#2c1616", 0.66),
    band = tone(C, "#3f1c10", 0.46),
    pale = "#f3e6d5",
    far = tone(C, "#33203c", 0.3),
    legs = legsOf(a, CAT).map((l, i) => (lie > 0.02 ? [l[0], [mix(l[1][0], l[2] ? 21 + i * 3 : -4 + i * 3, lie), l[1][1]], l[2], l[3]] : l)),
    stands = 1 - Math.max(clamp((s - 0.35) * 3, 0, 1), lie),
    paw = (l, al) => g.path(`M${f1(l[1][0] - 1)} ${f1(l[1][1] - 1.4)}H${f1(l[1][0] + 3)}`, "", pale, 1.9, al);
  solid(g, legShape(legs[1], 3.8, 1.45, Math.max(s, lie)), far, 1.2, 0.9);
  paw(legs[1], 0.6);
  if (stands > 0.02) {
    solid(g, legShape(legs[3], 5.6, 1.45), far, 1.2, 0.9);
    paw(legs[3], 0.6);
  }
  // The tail, as thick at the root as in the middle, with rings and a dark tip.
  tailPath(a, hip[0] - 5.4, hip[1] - 2.6 * (1 - lie), mix(mix(-128, -192, s), -190, lie), 40);
  const T = [[hip[0] - 3, hip[1] - 2], ...a.along],
    TW = [2.6, 2.4, 2.3, 2.3, 2.2, 2, 1.5];
  solid(g, taper(T, TW), C, 1.4, 0.9);
  for (const i of [2, 3, 4]) {
    const p = T[i],
      q = T[i + 1],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      nx = (-(q[1] - p[1]) / l) * 1.8,
      ny = ((q[0] - p[0]) / l) * 1.8;
    g.path(`M${f1(p[0] - nx)} ${f1(p[1] - ny)}L${f1(p[0] + nx)} ${f1(p[1] + ny)}`, "", band, 1.6, 0.85);
  }
  g.path(`M${f1(mix(T[5][0], T[6][0], 0.5))} ${f1(mix(T[5][1], T[6][1], 0.5))}L${f1(T[6][0])} ${f1(T[6][1])}`, "", band, 3, 0.95);
  // Spine: over the haunches, down in the small of the back, up to the shoulder blades and into the neck.
  const arch = mix(mix(-1.6 - a.fast * go * Math.sin(beat) * 4, -3, s), -2.6, lie),
    mid = [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2 + arch + 1],
    nk = [mix(sh[0], hd[0], 0.62), mix(sh[1], hd[1], 0.62)];
  g.piece(taper([[hip[0] - 2.6, hip[1] + mix(0.4, 3, s * (1 - lie))], [hip[0] + 2, hip[1] + mix(-0.6, 0, s)], mid, [sh[0] - 1, sh[1] + 0.6], nk, hd], [mix(6.4, 8.6, s), mix(7.4, 9.6, s), mix(6.6, 8, s), 7.6, mix(6.2, 6.2, s), 5.6]));
  if (stands < 0.98) {
    // Sitting: the thigh lies folded against the belly, with the foot in front of it.
    g.lump(hip[0] + 3.4, hip[1] + 2.4, 9 * (1 - stands), 8.6 * (1 - stands));
    g.piece(taper([[hip[0] - 1, -2], [hip[0] + 7, -1.9], [hip[0] + 12.6 * (1 - stands), -1.7]], [2, 2, 1.8]));
  }
  g.body(C, 3.2, 0.9, "", 1);
  if (stands < 0.6) {
    g.path(`M${f1(hip[0] + 8)} ${f1(hip[1] - 5)}Q${f1(hip[0] + 14.4)} ${f1(hip[1] + 1)} ${f1(hip[0] + 10.6)} ${f1(hip[1] + 7.6)}`, "", K, 1, 0.55);
    g.path(`M${f1(hip[0] + 9.6)} -1.6H${f1(hip[0] + 12.4)}`, "", pale, 2.4, 0.95);
  }
  g.path(`M${f1(hip[0] + 5)} ${f1(hip[1] + 6)}Q${f1(mid[0] + 1)} ${f1(mid[1] + 6.6)} ${f1(sh[0] + 1)} ${f1(sh[1] + 7)}`, "", pale, 2, 0.7 * stands);
  if (s > 0.3 && lie < 0.6) {
    g.path(`M${f1(nk[0] + 1)} ${f1(nk[1])}Q${f1(sh[0] + 8.4)} ${f1(sh[1] + 2)} ${f1(sh[0] + 4)} ${f1(sh[1] + 11)}Q${f1(sh[0] - 1)} ${f1(sh[1] + 4)} ${f1(nk[0] + 1)} ${f1(nk[1])}Z`, pale, "", 0, clamp((s - 0.3) * 2, 0, 1) * 0.95 * (1 - lie / 0.6));
  }
  // Mackerel stripes, which follow the ribs.
  let d = "";
  for (let i = 0; i < 7; i++) {
    const p = -0.06 + i * 0.155,
      x = mix(hip[0], sh[0], p),
      y = mix(hip[1], sh[1], p) + (arch + 1) * 4 * Math.max(0, p * (1 - p)) - mix(6.6, 8.4, s * (1 - p)),
      l = [6.4, 8.6, 7, 8.8, 7, 8.6, 6][i] * mix(1, 1.15, s);
    d += `M${f1(x)} ${f1(y)}Q${f1(x + 2.4)} ${f1(y + l * 0.45)} ${f1(x + 0.2 - (i % 2))} ${f1(y + l)}`;
  }
  g.path(d, "", band, 1.3, 0.8);
  if (stands > 0.02) {
    etchLeg(g, legs[2], 6.6, 1.6, C, K);
    paw(legs[2], 1);
    g.path(`M${f1(hip[0] + 5)} ${f1(hip[1] + 1)}Q${f1(hip[0] + 3.4)} ${f1(hip[1] + 4)} ${f1(hip[0] + 0.4)} ${f1(hip[1] + 4.6)}M${f1(hip[0] + 4.4)} ${f1(hip[1] + 5)}Q${f1(hip[0] + 2.6)} ${f1(hip[1] + 7)} ${f1(hip[0] + 0.4)} ${f1(hip[1] + 7.4)}`, "", band, 1.2, 0.7);
  }
  etchLeg(g, legs[0], 4.4, 1.6, C, K, Math.max(s, lie));
  paw(legs[0], 1);
  // The head.
  g.save();
  g.move(hd[0] + 1.6, hd[1]);
  g.turn((a.tiltHead || 0) + a.hy * 2.4 - up * 10 + a.lean * 0.3, 0, 6);
  g.size(0.86, 0.86);
  const ear = clamp(a.ear, -22, 22) * 0.5 + (a.flat || 0) * 22,
    hx = a.hx * 0.9,
    hy = a.hy * 0.6,
    tip = (e, k) => {
      const w = ((e * (15 + ear * e * 0.4) + ear * 0.5) * Math.PI) / 180;
      return [e * 6.4 + 0.8 + Math.sin(w) * 13 * k + e * 1.2, -6 - Math.cos(w) * 11.4 * k];
    };
  for (const e of [-1, 1]) {
    const [tx, ty] = tip(e, 1),
      x = e * 6.4 + 0.8;
    g.piece(`M${f1(x - 5 - (e < 0 ? 0.6 : 0))} -3.4Q${f1((x - 5 + tx) / 2 - (e < 0 ? 1.2 : 0.2))} ${f1(ty * 0.6)} ${f1(tx)} ${f1(ty)}Q${f1((x + 5 + tx) / 2 + (e > 0 ? 1.2 : 0.2))} ${f1(ty * 0.6)} ${f1(x + 5 + (e > 0 ? 0.6 : 0))} -3.4Z`);
  }
  // Broad across the eyes, with cheeks, and narrow at the chin.
  g.piece("M-11.6 -1C-11.8 -7 -6 -9.6 0.8 -9.6C7.6 -9.6 13.4 -7 13.2 -1C13.2 2 12 3.6 10.4 5C8 8.6 4.6 10.2 0.8 10.2C-3 10.2 -6.4 8.6 -8.8 5C-10.4 3.6 -11.6 2 -11.6 -1Z");
  g.body(C, 2.4, 1, "", 1);
  for (const e of [-1, 1]) {
    const [tx, ty] = tip(e, 0.78),
      x = e * 6.6 + 0.8;
    g.path(`M${f1(x - 2.4)} -8Q${f1((x + tx) / 2 - 1.4)} ${f1(ty * 0.7)} ${f1(tx)} ${f1(ty)}Q${f1((x + tx) / 2 + 1.6)} ${f1(ty * 0.7)} ${f1(x + 2.4)} -8Z`, "#b9806f", "", 0, 0.8);
  }
  g.path("M-3 -5.6L-2.4 -9M0.8 -5.4V-9.4M4.6 -5.6L4 -9M-11 0.6L-7.6 0M-10.4 3L-7.4 2.2M12.6 0.6L9.2 0M12 3L9 2.2", "", band, 1.3, 0.85);
  g.path(`M${f1(0.4 + hx)} ${f1(-1.4 + hy)}Q${f1(2 + hx)} ${f1(-2.4 + hy)} ${f1(3.4 + hx)} ${f1(-1.4 + hy)}Q${f1(4 + hx)} ${f1(1.6 + hy)} ${f1(7 + hx)} ${f1(4.6 + hy)}Q${f1(6 + hx)} 9.2 ${f1(1.8 + hx)} 9.4Q${f1(-2.4 + hx)} 9.2 ${f1(-3.4 + hx)} ${f1(4.6 + hy)}Q${f1(-0.2 + hx)} ${f1(1.6 + hy)} ${f1(0.4 + hx)} ${f1(-1.4 + hy)}Z`, pale, "", 0, 1);
  const eyes = [-1, 1].map((e) => [1.6 + e * 5 + hx, -0.8 + hy]);
  if (a.joy || a.lid < 0.25) peep(g, eyes, 2, 2.6, { joy: a.joy, lid: 0 });
  else
    for (const [x, y] of eyes) {
      // Almonds, a little higher at the outer end.
      const o = (a.wide ? 2.9 : 2.3) * a.lid,
        e = x > 1.6 + hx ? 1 : -1;
      g.path(`M${f1(x - 2.9 * e)} ${f1(y + 0.9)}Q${f1(x - 0.6 * e)} ${f1(y - o)} ${f1(x + 2.9 * e)} ${f1(y - 0.9)}Q${f1(x + 1 * e)} ${f1(y + o)} ${f1(x - 2.9 * e)} ${f1(y + 0.9)}Z`, "#c3bd63", "", 0, 1);
      g.path(`M${f1(x - 3.1 * e)} ${f1(y + 1)}Q${f1(x - 0.6 * e)} ${f1(y - o - 0.2)} ${f1(x + 3.2 * e)} ${f1(y - 1)}`, "", K, 1.1, 1);
      g.oval(x + a.hx * 0.2, y - 0.2, a.wide ? 1.8 : 1.05, 1.9 * a.lid, INK, "", 0, 1);
      g.oval(x + a.hx * 0.2 + 0.5, y - 0.9, 0.45, 0.45, WH, "", 0, 1);
    }
  const mew = a.mew || 0;
  if (mew > 0.05) g.oval(1.8 + hx, 6.8 + hy, 1.7, 2.6 * mew, "#6f2a34", K, 0.6, 1);
  g.path(`M${f1(0.6 + hx)} ${f1(3 + hy)}H${f1(3.2 + hx)}L${f1(1.9 + hx)} ${f1(4.5 + hy)}Z`, "#b9676e", "", 0, 1);
  if (mew < 0.3) g.path(`M${f1(1.9 + hx)} ${f1(4.5 + hy)}V${f1(5.4 + hy)}Q${f1(0.6 + hx)} ${f1(6.8 + hy)} ${f1(-0.8 + hx)} ${f1(6 + hy)}M${f1(1.9 + hx)} ${f1(5.4 + hy)}Q${f1(3.2 + hx)} ${f1(6.8 + hy)} ${f1(4.6 + hx)} ${f1(6 + hy)}`, "", K, 0.8, 1);
  const w = Math.sin(a.age * 7) * 0.8 * (a.joy ? 1 : 0.3);
  g.path(`M-2 ${f1(4.6 + hy)}Q-8 ${f1(3 + w)} -14.6 ${f1(4 + w)}M-2 ${f1(5.6 + hy)}Q-8 ${f1(6 - w)} -13.6 ${f1(8.4 - w)}M6 ${f1(4.6 + hy)}Q12 ${f1(3 - w)} 18.6 ${f1(4 - w)}M6 ${f1(5.6 + hy)}Q12 ${f1(6 + w)} 17.6 ${f1(8.4 + w)}`, "", "#fffaf2", 0.6, 0.9);
  if (a.onHead) a.onHead(g, a);
  g.restore();
}
const cat = (r, x, y, more) => beast(r, x, y, [60, 10, 56, 86], drawCat, Object.assign({ joy: false, stride: 29 }, more));

// ---- the one that answers when somebody plays by the fire ----

const PUP = {
  hip: [[-17, -28.6], [-9, -12.4]],
  shoulder: [[13, -29], [7, -28]],
  head: [[26, -42], [15, -45]],
  order: [[0, 0], [0.5, 0.12], [0.75, 0.55], [0.25, 0.66]],
  reach: [2, -2],
  step: 19,
  lift: 6.5,
  knee: 5,
  paw: 5,
  toe: 3,
  sitFront: 10,
  sitBack: 1,
};
// Its colors: the coat, its lines, the grey on its back, what is light, and what is on the other side.
const COYOTE = { C: "#b59a78", K: "#4d3d33", G: "#7f7166", L: "#eadcc4", far: "#86705c" };
// howl: its nose goes up. low2: it lies down. glad: its tail has good news. tones: another coat.
function drawPup(g, a, r) {
  const s = a.sit,
    lie = a.low2,
    M = (k) => [mix(PUP[k][0][0], PUP[k][1][0], s), mix(PUP[k][0][1], PUP[k][1][1], s)],
    go = a.walk * (1 - s),
    beat = a.phase * Math.PI * 2,
    bob = go * mix(Math.sin(beat * 2) * 1.1, Math.sin(beat) * 3.8, a.fast),
    pitch = go * a.fast * Math.sin(beat + 0.9) * 3.8,
    breath = Math.sin(a.age * 2.4) * 0.6 * (1 - go),
    up = clamp(a.rise / 260, -1, 1) * a.fly2 * (1 - s),
    hip = M("hip"),
    sh = M("shoulder"),
    hd = M("head");
  hip[1] = mix(hip[1] + bob - pitch + up * 3, -9, lie);
  sh[1] = mix(sh[1] + bob + pitch - breath - up * 6, -11 - breath, lie);
  sh[0] = mix(sh[0], 13, lie);
  hip[0] = mix(hip[0], -14, lie);
  hd[0] = mix(hd[0] + a.hx * 1.1 + a.lean * 0.16 - a.howl * 3, 30, lie);
  hd[1] = mix(hd[1] + bob * 0.5 + pitch * 0.6 - breath * 1.4 - up * 8 + a.hy * 0.5 - a.howl * 3, -10 - breath * 0.6, lie);
  a.J = { hip, shoulder: sh };
  // A coyote: long legs, a deep chest, sand below and grey above.
  const { C, K, G, L, far } = a.tones || COYOTE,
    legs = legsOf(a, PUP).map((l, i) => (lie > 0.02 ? [l[0], [mix(l[1][0], l[2] ? 28 + i * 2 : -2 + i * 3, lie), l[1][1]], l[2], l[3]] : l)),
    down = Math.max(clamp((s - 0.35) * 3, 0, 1), lie),
    stands = 1 - down;
  solid(g, legShape(legs[1], 4, 1.45, Math.max(s, lie)), far, 1.2, 0.9);
  if (stands > 0.02) solid(g, legShape(legs[3], 6, 1.45), far, 1.2, 0.9);
  const wag = a.glad * Math.sin(a.age * 17) * 20 * (1 - a.howl);
  tailPath(a, hip[0] - 6, hip[1] - 1, mix(mix(-206, -168, s), -184, lie) + wag, 34);
  // A brush that hangs, full in the middle, dark at the end.
  const T = [[hip[0] - 3, hip[1] - 1.6], ...a.along],
    brush = taper(T, [2.6, 3, 4.4, 5.4, 5.6, 4.4, 1]);
  solid(g, brush, G, 2.4, 0.9);
  g.save();
  g.clip(brush);
  g.oval(T[6][0], T[6][1], 7, 7, "#38302c", "", 0, 0.9);
  hairs(g, T[2][0], T[2][1], T[5][0], T[5][1], T[5][0] - T[3][0] > 0 ? 3 : -3, 3, 8, L, 0.9, 0.5);
  g.restore();
  const arch = mix(-0.6 - a.fast * go * Math.sin(beat) * 4, -3, s) * (1 - lie),
    mid = [(hip[0] + sh[0]) / 2 - 1, (hip[1] + sh[1]) / 2 + arch - 0.4],
    nk = [mix(sh[0], hd[0], 0.6), mix(sh[1], hd[1], 0.6) + 1.4],
    spine = [[hip[0] - 3, hip[1] + mix(0.6, 3, s * (1 - lie))], [hip[0] + 2, hip[1]], mid, [sh[0] - 1.6, sh[1] + 1.4], nk, [hd[0] - 1, hd[1] + 1]];
  g.piece(taper(spine, [mix(6.2, 8, s), mix(7.2, 9.4, s), 5.8, 9, 6.6, 5.4]));
  if (down > 0.02) {
    g.lump(hip[0] + 4, hip[1] + 2.6 * (1 - lie), 9.4 * down, mix(8.8, 7.4, lie) * down);
    g.piece(taper([[hip[0], -2.2], [hip[0] + 8, -2.1], [hip[0] + 14.4 * down, -1.9]], [2.1, 2.1, 1.9]));
  }
  g.body(C, 3.4, 0.9, "", 1);
  // The saddle, with longer hair over the shoulders.
  g.path(`M${f1(hip[0] - 5)} ${f1(hip[1] - 4)}Q${f1(mid[0])} ${f1(mid[1] - 6.4)} ${f1(sh[0] - 1)} ${f1(sh[1] - 7)}Q${f1(sh[0] + 4)} ${f1(sh[1] - 5)} ${f1(sh[0] - 3)} ${f1(sh[1] - 1)}Q${f1(mid[0])} ${f1(mid[1] - 1)} ${f1(hip[0] - 5)} ${f1(hip[1] - 4)}Z`, G, "", 0, 0.85);
  hairs(g, sh[0] - 9, sh[1] - 3, sh[0] + 3, sh[1] - 4, -4, 2.4, 7, K, 0.9, 0.5);
  g.path(`M${f1(nk[0] + 3)} ${f1(nk[1] + 2)}Q${f1(sh[0] + 8.6)} ${f1(sh[1] + 2)} ${f1(sh[0] + 4)} ${f1(sh[1] + 9 - 4 * lie)}Q${f1(sh[0] + 1)} ${f1(sh[1] + 2)} ${f1(nk[0] + 3)} ${f1(nk[1] + 2)}Z`, L, "", 0, 0.95);
  if (stands > 0.02) etchLeg(g, legs[2], 7, 1.6, C, K);
  else g.path(`M${f1(hip[0] + 9)} ${f1(hip[1] - 4)}Q${f1(hip[0] + 15)} ${f1(hip[1] + 1)} ${f1(hip[0] + 11)} ${f1(hip[1] + 7)}`, "", K, 1, 0.5);
  etchLeg(g, legs[0], 4.8, 1.6, C, K, Math.max(s, lie));
  // The others of its heads, if there are any, see Cerberus.
  if (a.heads)
    for (const h of a.heads) {
      const x = hd[0] + h.x * (1 - lie * 0.4),
        y = hd[1] + h.y * (1 - lie * 0.75);
      g.piece(taper([[sh[0] - 1, sh[1] + 1], [mix(sh[0], x, 0.55), mix(sh[1], y, 0.5) + 2], [x - 2 * h.f2, y + 2]], [8, 6.4, 5]));
      g.body(C, 2, 0.9, "", 1);
      pupHead(g, h, x + 1, y, lie, up, a.tones);
    }
  pupHead(g, a, hd[0] + 1, hd[1], lie, up, a.tones);
}
// Its head, there. lie: how far it has lain down. up: whether it is on its way up.
function pupHead(g, a, x0, y0, lie, up, tones) {
  const { C, K, G, L, far, inner } = tones || COYOTE;
  g.save();
  g.move(x0, y0);
  if (a.f2) g.size(a.f2, 1);
  g.turn((a.tiltHead || 0) - a.howl * 50 + a.hy * 2.4 * (1 - lie) - up * 10 + a.lean * 0.3 + lie * 6, 0, 4);
  g.size(0.86, 0.86);
  const lag = clamp(a.ear, -22, 22) * 0.5 - a.howl * 16 - lie * 12,
    ear = (x, o, k = 1) => {
      const w = ((o + lag) * Math.PI) / 180,
        tx = x + Math.sin(w) * 20 * k,
        ty = -5 - Math.cos(w) * 18 * k;
      return `M${f1(x - 5 * k)} -4Q${f1((x - 5 + tx) / 2 - 2.6)} ${f1((ty - 5) / 2 - 3)} ${f1(tx)} ${f1(ty)}Q${f1((x + 5 + tx) / 2 + 2.6)} ${f1((ty - 5) / 2 - 1)} ${f1(x + 5 * k)} -4Z`;
    },
    open2 = clamp(a.howl, 0, 1) * 5 + (a.glad && lie < 0.5 ? 1.6 + Math.sin(a.age * 9) * 1 : 0),
    ex = a.hx * 0.7;
  solid(g, ear(3.4, 10), tones ? far : "#94806a", 1.8, 0.9);
  if (open2 > 0.4) {
    solid(g, `M4 6Q13 ${f1(7 + open2 * 1.4)} 21 ${f1(5 + open2 * 1.6)}L22.4 ${f1(3 + open2 * 1.5)}Q14 4 8 2Z`, L, 0.8, 0.8);
    g.path(`M8 4Q15 ${f1(5 + open2)} 21.6 ${f1(3.6 + open2 * 1.3)}L23 3Q14 3 8 2Z`, "#6a2c34", "", 0, 1);
    if (a.glad && a.howl < 0.3) g.path(`M13 ${f1(4 + open2)}Q17 ${f1(10 + open2)} 19 ${f1(4 + open2)}Z`, "#c47a80", "", 0, 1);
  }
  // A flat brow, a long narrow muzzle, and cheeks with hair.
  g.piece("M-11.6 1.4C-12 -7 -3 -11.4 5 -8C9 -6.2 11.6 -4 15 -3.4C21 -2.8 27 -2.4 27.6 0.2C28 3 23 4.4 14 4.8C9 5.4 8 8 4 9.4C-3 11 -11 9 -11.6 1.4Z");
  g.body(C, 2.2, 1, "", 1);
  g.path("M-8 7.6Q-2 4 3 4.4Q9 1.6 15 1Q22 0.8 27 0.6Q27 3.2 14 4.4Q9 5 7 7Q1 10.4 -8 7.6Z", L, "", 0, 0.95);
  g.path("M-2 -8.6Q6 -7.6 14 -2.8Q20 -2 25 -1.6", "", G, 2, 0.75);
  hairs(g, -8, 8, 1, 9, -2, 3, 4, L, 1.6, 0.95);
  solid(g, ear(-5.4, -13), C, 1.8, 0.9);
  g.path(ear(-5, -13, 0.62), inner || "#c0a08c", "", 0, 0.85);
  g.oval(26.8, -1, 2.3, 1.8, "#29221f", "", 0, 1);
  g.oval(26.2, -1.7, 0.8, 0.5, "#a59c96", "", 0, 0.9);
  g.path("M25 2.6Q18 3.8 11.6 3.4", "", K, 0.8, 0.8);
  const shut = a.howl > 0.35 || lie > 0.6 || a.lid < 0.25;
  if (shut) peep(g, [[7 + ex, -3]], 2, 2, { lid: 0 });
  else {
    g.path(`M${f1(4.4 + ex)} -2.2Q${f1(6.4 + ex)} ${f1(-5.6)} ${f1(10 + ex)} -2.4Q${f1(7 + ex)} -0.8 ${f1(4.4 + ex)} -2.2Z`, "#d0a24a", "", 0, 1);
    g.oval(7 + ex, -3, 1.4, 1.6 * a.lid, INK, "", 0, 1);
    g.oval(7.6 + ex, -3.6, 0.45, 0.45, WH, "", 0, 1);
    g.path(`M${f1(4 + ex)} -2.4Q${f1(6.4 + ex)} -5.8 ${f1(10.4 + ex)} -2.4`, "", K, 1.1, 1);
  }
  if (a.onHead) a.onHead(g, a);
  g.restore();
}
const pup = (r, x, y, more) => beast(r, x, y, [58, 10, 62, 96], drawPup, Object.assign({ howl: 0, low2: 0, glad: 0, stride: 33 }, more));

// ---- the mouse ----

const MOUSE = {
  hip: [[-8, -8.8], [-5, -8.2]],
  shoulder: [[6, -8.6], [3, -12]],
  order: [[0, 0], [0.5, 0.1], [0.5, 0.5], [0, 0.6]],
  reach: [2, 0],
  step: 9,
  lift: 3,
  knee: 1,
  paw: 2.4,
  dash: 1.35,
  toe: 1.6,
  sitFront: 8,
  sitBack: -2,
};
function drawMouse(g, a, r) {
  const s = a.sit,
    M = (k) => [mix(MOUSE[k][0][0], MOUSE[k][1][0], s), mix(MOUSE[k][0][1], MOUSE[k][1][1], s)],
    go = a.walk * (1 - s),
    beat = a.phase * Math.PI * 2,
    bob = go * Math.sin(beat * (a.fast > 0.5 ? 1 : 2)) * mix(0.5, 1.7, a.fast),
    hip = M("hip"),
    sh = M("shoulder"),
    sniff = Math.sin(a.age * 13) * 0.5 * (a.walk < 0.4 ? 1 : 0.2) * (Math.sin(a.age * 1.3) > -0.2 ? 1 : 0);
  hip[1] += bob - go * a.fast * Math.sin(beat + 1) * 1.6;
  sh[1] += bob + go * a.fast * Math.sin(beat + 1) * 1.6 - Math.sin(a.age * 5) * 0.2;
  a.J = { hip, shoulder: sh };
  // A wood mouse: brown above, white below, large dark eyes and large ears.
  const C = "#a98a6d",
    K = "#5b4538",
    P = "#dcb1a2",
    PK = "#8f6258",
    legs = legsOf(a, MOUSE),
    line = (l) => legPath(l, MOUSE, a),
    hx = sh[0] + mix(7, 4, s) + a.hx * 0.5,
    hy = sh[1] + mix(-1, -6, s) + a.hy * 0.3 + bob * 0.4;
  skin(g, [[tailPath(a, hip[0] - 6, hip[1] + 3, 178 - a.fast * 14, 27), 1.5]], P, PK, 0.8);
  skin(g, [[line(legs[1]), 2], [line(legs[3]), 2.2]], P, PK, 0.8);
  const near = [line(legs[0]), 2.1];
  skin(g, [[line(legs[2]), 2.3]].concat(s < 0.5 ? [near] : []), P, PK, 0.8);
  // The ear on the other side.
  const q = clamp(a.ear, -20, 20) * 0.1;
  knob(g, hx + 1.6 + q * 0.6, hy - 6.6 - q * 0.2, 4, 5, tone(C, "#3b2340", 0.2), 1.2, 0.7);
  g.lump(hip[0], hip[1], 7.6, mix(6.2, 7.2, s));
  g.limb(`M${f1(hip[0])} ${f1(hip[1])}Q${f1((hip[0] + sh[0]) / 2)} ${f1((hip[1] + sh[1]) / 2 - 1.8)} ${f1(sh[0])} ${f1(sh[1])}`, 11.6);
  g.piece(`M${f1(hx - 6)} ${f1(hy - 1)}Q${f1(hx - 4)} ${f1(hy - 6.4)} ${f1(hx + 2)} ${f1(hy - 5.4)}Q${f1(hx + 7)} ${f1(hy - 3)} ${f1(hx + 11.4)} ${f1(hy + 1.6)}Q${f1(hx + 9)} ${f1(hy + 5)} ${f1(hx + 1)} ${f1(hy + 5.6)}Q${f1(hx - 6)} ${f1(hy + 5)} ${f1(hx - 6)} ${f1(hy - 1)}Z`);
  g.body(C, 2.2, 0.8, "", 1);
  g.path(`M${f1(hip[0] - 3)} ${f1(hip[1] + 5)}Q${f1((hip[0] + sh[0]) / 2)} ${f1((hip[1] + sh[1]) / 2 + 6.4)} ${f1(sh[0] + 2)} ${f1(sh[1] + 4.6)}L${f1(hx + 8)} ${f1(hy + 3.8)}`, "", CREAM, 2.6, 0.85);
  if (s >= 0.5) skin(g, [near], P, PK, 0.8);
  g.path(`M${f1(hip[0] + 4)} ${f1(hip[1] - 4)}Q${f1(hip[0] + 7.6)} ${f1(hip[1] + 0.6)} ${f1(hip[0] + 5)} ${f1(hip[1] + 4.6)}`, "", K, 0.9, 0.4);
  // And the one on this side, like a dish: it catches the wind.
  knob(g, hx - 3 + q * 0.6, hy - 6 - q * 0.2, 4.9, 5.7, C, 1.2, 0.8);
  g.oval(hx - 2.6 + q * 0.6, hy - 5.5 - q * 0.2, 3.1, 3.9, "#d5a396", "", 0, 0.9);
  peep(g, [[hx + 3.6 + a.hx * 0.2, hy - 0.8]], a.joy || a.lid < 0.25 ? 1.5 : 1.8, 2.1, { joy: a.joy, lid: a.lid });
  g.oval(hx + 11, hy + 1.7 + sniff, 1.4, 1.2, "#c4707a", "", 0, 1);
  g.path(`M${f1(hx + 8.4)} ${f1(hy + 2.4)}Q${f1(hx + 12)} ${f1(hy + sniff)} ${f1(hx + 15)} ${f1(hy - 1 + sniff * 2)}M${f1(hx + 8.4)} ${f1(hy + 3)}Q${f1(hx + 12)} ${f1(hy + 4)} ${f1(hx + 15)} ${f1(hy + 5.4 - sniff * 2)}M${f1(hx + 8)} ${f1(hy + 2.8)}L${f1(hx + 15.6)} ${f1(hy + 2.2 + sniff)}`, "", K, 0.5, 0.8);
  if (a.loads) {
    g.save();
    g.move(hip[0] + 5, hip[1] - 9);
    a.loads(g, a, r);
    g.restore();
  }
  if (a.wears) {
    g.save();
    g.move(hx, hy);
    a.wears(g, a, r);
    g.restore();
  }
  if (a.holds) {
    g.save();
    g.move(hx + 9, hy + 6);
    a.holds(g, a, r);
    g.restore();
  }
}
const mouse = (r, x, y, more) => beast(r, x, y, [44, 8, 50, 70], drawMouse, Object.assign({ joy: false, stride: 15, tempo: 7, sits: 0.35, wag: 0.8 }, more));

// ---- birds ----

// beat: how far a wing is through its stroke. It goes down fast and spread, and comes up slower and folded.
function drawWing(g, a, w, x, y, near) {
  const p = ((a.beat || 0) + (near ? 0 : 0.06)) % 1,
    down = p < 0.42,
    q = down ? p / 0.42 : (p - 0.42) / 0.58,
    e = q * q * (3 - 2 * q),
    lift = down ? mix(1, -0.75, e) : mix(-0.75, 1, e),
    fold = down ? 1 : 1 - 0.42 * Math.sin(q * Math.PI),
    k = a.spread,
    col = near ? w[0] : tone(w[0], "#2a2238", 0.28),
    dark = w[1];
  if (k < 0.8) {
    // Folded: three rows of feathers, the longest cross over the tail.
    const o = k * 30 + clamp(Math.abs(a.rise) * 0.02, 0, 4) + (a.jaw || 0) * 4;
    solid(g, `M${f1(x + 6)} ${f1(y + 6)}C${f1(x)} ${f1(y + 13)} ${f1(x - 14)} ${f1(y + 14 - o * 0.6)} ${f1(x - 29)} ${f1(y + 12 - o)}C${f1(x - 18)} ${f1(y + 4 - o)} ${f1(x - 8)} ${f1(y - 3 - o)} ${f1(x + 6)} ${f1(y + 6)}Z`, dark, 1.6, 0.8);
    solid(g, `M${f1(x + 9)} ${f1(y + 3)}C${f1(x + 6)} ${f1(y - 4 - o * 0.5)} ${f1(x - 8)} ${f1(y - 4 - o)} ${f1(x - 18)} ${f1(y + 7 - o)}C${f1(x - 10)} ${f1(y + 11 - o * 0.3)} ${f1(x + 5)} ${f1(y + 12)} ${f1(x + 9)} ${f1(y + 3)}Z`, col, 2.4, 0.8);
    if (near) g.path(`M${f1(x - 12)} ${f1(y + 6 - o)}Q${f1(x - 7)} ${f1(y + 9 - o * 0.6)} ${f1(x - 2)} ${f1(y + 7 - o * 0.3)}M${f1(x - 6)} ${f1(y + 2.4 - o * 0.8)}Q${f1(x - 1)} ${f1(y + 6 - o * 0.4)} ${f1(x + 4)} ${f1(y + 4)}`, "", w[2], 0.9, 0.55);
  }
  if (k < 0.3) return;
  // Spread: an arm, and long feathers that fan out on the way down and close on the way up. It comes out from under the folded one.
  const out2 = ease(clamp((k - 0.28) / 0.5, 0, 1));
  g.save();
  g.move(x + 2, y);
  g.size(out2, out2);
  g.move(-x - 2, -y);
  const L = 44 * fold,
    sx = x + 2,
    sy = y,
    ex = x - 6 * k,
    ey = y - lift * 16 * k,
    hx = x - 2 * k + (down ? 3 : -4),
    hy = y - lift * L * 0.62 * k,
    fan = down ? 1 : 0.55,
    long = (i, n, len) => {
      const u = i / (n - 1),
        rx = mix(hx, sx - 9, u),
        ry = mix(hy, sy + 2, u ** 1.2),
        an = ((lift > 0 ? -1 : 1) * mix(78, 6, u) * Math.abs(lift) ** 0.6 + (180 - 0) * 0 + mix(-8, 0, u)) * (Math.PI / 180),
        l = len * mix(1, 0.62, u) * mix(0.8, 1, fan),
        tx = rx - Math.cos(an) * l * mix(0.62, 1, u * fan + (1 - fan)),
        ty = ry + Math.sin(an) * l,
        nx = Math.sin(an) * 2.6,
        ny = Math.cos(an) * 2.6;
      return `M${f1(rx - nx)} ${f1(ry - ny)}Q${f1(mix(rx, tx, 0.6) - nx * 1.3)} ${f1(mix(ry, ty, 0.6) - ny * 1.3)} ${f1(tx)} ${f1(ty)}Q${f1(mix(rx, tx, 0.5) + nx * 1.2)} ${f1(mix(ry, ty, 0.5) + ny * 1.2)} ${f1(rx + nx)} ${f1(ry + ny)}Z`;
    };
  for (let i = 0; i < 8; i++) solid(g, long(i, 8, 27), near ? dark : tone(dark, "#1a1428", 0.25), 0.8, 0.6);
  g.piece(`M${f1(sx + 6)} ${f1(sy + 1)}Q${f1(ex + 9)} ${f1(ey - 1)} ${f1(hx + 2)} ${f1(hy)}Q${f1(hx - 3)} ${f1(hy + (lift > 0 ? 2 : -2))} ${f1(hx - 7)} ${f1(mix(hy, sy, 0.32))}Q${f1(ex - 10)} ${f1(mix(hy, sy, 0.6))} ${f1(sx - 15)} ${f1(sy + 2)}Q${f1(sx - 4)} ${f1(sy + 8)} ${f1(sx + 6)} ${f1(sy + 1)}Z`);
  g.body(col, 2, 0.8, "", 1);
  if (near) g.path(`M${f1(hx - 2)} ${f1(mix(hy, sy, 0.22))}Q${f1(ex - 3)} ${f1(mix(hy, sy, 0.6))} ${f1(sx - 8)} ${f1(sy + 2)}`, "", w[3] || dark, w[3] ? 2.2 : 1, w[3] ? 0.95 : 0.5);
  g.restore();
}
// look: body, wing, dark, beak, belly.
function drawBird(g, a, r) {
  const [C, K, W, WF, B, light] = a.look2,
    f = a.spread,
    hop = a.walk * (1 - f) * Math.abs(Math.sin(a.phase * Math.PI * 2)) * 4,
    bob = -hop + Math.sin(a.age * 2.4) * 0.5 * (1 - f) + f * (0.5 - Math.abs(((a.beat || 0) % 1) - 0.42)) * -4,
    tip = mix(-a.lean * 0.4, clamp(-a.rise * 0.08, -24, 20) + 4, f);
  const l = 1 - f;
  if (l > 0.15) {
    for (const e of [0, 1]) {
      const [fx, fy] = footAt(a.phase + e * 0.5, 9 * a.walk, 3 * a.walk),
        x = -2 + e * 5;
      g.path(`M${x} ${f1(-7 + bob)}L${f1(x - 1.6 + fx * 0.4)} ${f1(-4 - fy * 0.6)}L${f1(x + fx)} ${f1(-0.6 - fy)}M${f1(x + fx - 3)} ${f1(-0.4 - fy)}H${f1(x + fx + 5)}M${f1(x + fx)} ${f1(-0.6 - fy)}L${f1(x + fx + 4)} ${f1(0.8 - fy)}`, "", e ? "#a5694f" : "#8a5644", 1.4, l);
    }
  } else g.path(`M-8 -5L-17 -2M-5 -4L-14 -0.6`, "", "#8a5644", 1.6, f);
  if (a.grabs) a.grabs(g, a, r);
  g.save();
  g.move(0, bob);
  g.turn(tip, 0, -16);
  // The tail is a fan of feathers. It spreads when it lands.
  const tl = a.tail[2] * 0.4,
    wide = 1 + f * 1.3 + clamp(-a.rise / 160, 0, 1);
  for (let i = -2; i <= 2; i++) {
    const y = -8 + i * 1.5 * wide + tl;
    solid(g, `M-10 -15L${f1(-33 + Math.abs(i))} ${f1(y - 1.7)}Q-35 ${f1(y)} ${f1(-33 + Math.abs(i))} ${f1(y + 1.6)}L-11 -10Z`, i % 2 ? WF : tone(W, WF, 0.4), 0.7, 0.6);
  }
  if (f > 0.1) drawWing(g, a, [W, WF, K, ""], 0, -19, false);
  const hx = 12 + (a.peck || 0) * 10 + a.hx * 1.5 + (a.walk > 0.2 ? Math.sin(a.phase * Math.PI * 4) * 2.6 * (1 - f) : 0),
    hy = -30 + a.hy * 0.8 + hop * 0.55 * (1 - f) + (a.peck || 0) * 25;
  // One line from the breast to the tail, and a small head on it.
  g.piece(`M${f1(10)} -20Q15 -12 8 -6Q0 -1 -9 -5L-20 -11Q-16 -21 -6 -23Q3 -25 10 -20Z`);
  g.limb(`M2 -16Q8 -21 ${f1(hx - 1)} ${f1(hy + 2)}`, 11);
  g.lump(hx, hy, 7, 6.7);
  g.body(C, 2.6, 0.8, "", 1);
  if (a.sheen) {
    g.path(`M${f1(hx - 5)} ${f1(hy + 5)}Q${f1(hx + 0.6)} ${f1(hy + 9)} ${f1(hx + 5)} ${f1(hy + 5.4)}`, "", "#5f8f7d", 3.4, 0.75);
    g.path(`M${f1(hx - 4.6)} ${f1(hy + 8.4)}Q${f1(hx + 1)} ${f1(hy + 12)} ${f1(hx + 4.6)} ${f1(hy + 9)}`, "", "#80698f", 2.6, 0.7);
  }
  if (light) {
    g.oval(4.6, -11.6, 6.4, 6, light, "", 0, 0.9);
    g.oval(hx + 2.4, hy + 0.8, 4.2, 4.4, light, "", 0, 0.95);
  }
  drawWing(g, a, [W, WF, K, light ? "#d9b04a" : ""], 0, -20, true);
  if (a.tuft) for (const e of [0, 1, 2]) g.path(`M${f1(hx - 1)} ${f1(hy - 5.6)}Q${f1(hx - 5 - e * 2)} ${f1(hy - 12 + a.ear * 0.1 + e * 1.6)} ${f1(hx - 9 - e * 1.6)} ${f1(hy - 10.6 + e * 3 + a.ear * 0.16)}`, "", a.tuft, 2, 1);
  const j = a.jaw || 0,
    big = light ? 1 : 0.74,
    X = (u) => f1(hx + 4.6 + u * big),
    Y = (v) => f1(hy + v * big);
  if (j > 0.04) g.path(`M${X(0)} ${Y(3)}Q${X(7)} ${Y(5 + j * 4)} ${X(8)} ${Y(6 + j * 6)}Q${X(2)} ${Y(7 + j * 4)} ${X(-1)} ${Y(5)}Z`, tone(B, "#3a2418", 0.25), "", 0, 1);
  solid(g, `M${X(0)} ${Y(-3 - j * 1.6)}Q${X(9)} ${Y(-4 - j * 5)} ${X(11.6)} ${Y((light ? 6 : 2.6) - j * 3)}Q${X(6)} ${Y(2.4 - j * 2)} ${X(-0.6)} ${Y(3)}Z`, B, 1, 0.7);
  peep(g, [[hx + 2 + a.hx * 0.3, hy - 1.2 + a.hy * 0.2]], 1.6, 1.9, { lid: a.lid });
  g.restore();
}
const CROW = ["#474a5a", "#262834", "#3d4050", "#2c2f3d", "#5a5750", ""],
  PARROT = ["#bf4a44", "#6b2430", "#4b6fa8", "#35507f", "#4a4642", "#efe3cd"];
class Flyer extends Critter {
  tick(dt, r) {
    super.tick(dt, r);
    this.spread = nears(this.spread, this.fly ? 1 : 0, 11, dt);
    // Harder on the way up and in the same place, hardly at all on the way down.
    if (this.spread > 0.02) {
      const work = this.flaps || this.rise < -70 && Math.abs(this.speed) > 60 ? 1.4 : 3.1 + clamp(this.rise / 120, 0, 1.8) - clamp(Math.abs(this.speed) / 400, 0, 0.8);
      this.beat = (this.beat || 0) + dt * work;
      this.fly2 = 0;
    } else this.beat = 0.9;
  }
}
const bird = (r, x, y, look2, more) => enter(r, new Flyer(x, y, [58, 40, 58, 80], drawBird, Object.assign({ look2, spread: more.fly ? 1 : 0, beat: 0, jaw: 0, stride: 20, sits: 99, rises: true }, more)));

// The top of its head: how far in front of its feet, and how high. So that things stay on it, whether it runs, sits or lies.
// like: whom it is at heart, when somebody has dressed it up.
function headOf(a) {
  const s = a.sit || 0,
    who = a.like || a.draw,
    k = who === drawCat ? CAT : who === drawPup ? PUP : null;
  if (k) {
    const lie = a.low2 || 0;
    return [mix(mix(k.head[0][0], k.head[1][0], s), k === CAT ? 19 : 30, lie) + 1.6 + a.hx * 1.1, mix(-mix(k.head[0][1], k.head[1][1], s), k === CAT ? 11.6 : 10, lie) + 9];
  }
  if (a.like2 && a.like2.head) return a.like2.head;
  if (who === drawMouse) return [mix(14, 9, s), mix(13, 17, s)];
  return who === drawDuck ? [6, 45] : who === drawVisitor ? [0, 31] : who === drawSnail ? [18, 28] : [0, 48];
}

// ---- somebody who has been in a bottle ----

function drawSpirit(g, a) {
  // It hangs from its head. The further down, the later it follows, and the less of it there is.
  const t = a.age,
    T = a.tail,
    lag = (p) => {
      const i = Math.min(T.length - 2, Math.floor(p * (T.length - 1))),
        q = p * (T.length - 1) - i;
      return -mix(T[i], T[i + 1], q) * p * p * 1.7;
    },
    hover = Math.sin(t * 2.3) * 2.4,
    H = 62 + clamp(a.rise * 0.05, -9, 12),
    puff = 1 + Math.sin(t * 2.3 + 1) * 0.03 + (a.cross ? Math.sin(t * 22) * 0.012 : 0),
    wave2 = (p) => lag(p) + Math.sin(t * 3.4 - p * 5.4) * 3.4 * p * p,
    // Wide at the shoulders, then a tail that runs out like smoke.
    wide = (p) => (p < 0.26 ? Math.sin((p / 0.26) * 1.571) * 16 : mix(16.6, 1, ((p - 0.26) / 0.74) ** 1.3)) * puff,
    veil = (k, al, col) => {
      const l = [],
        r = [];
      for (let i = 0; i <= 14; i++) {
        const p = i / 14;
        l.push(`${f1(-wide(p) * k + wave2(p))} ${f1(-H + p * H * 1.06)}`);
        r.unshift(`${f1(wide(p) * k + wave2(p) + Math.sin(t * 2.7 - p * 7) * 1.4 * p)} ${f1(-H + p * H * 1.06)}`);
      }
      g.path("M" + l.join("L") + "L" + r.join("L") + "Z", col, "", 0, al);
    };
  g.move(0, hover);
  g.glow("", 0, -38, 50, "#bfe6d4", 0.4);
  veil(1.12, 0.3, "#9fcdb9");
  veil(1, 0.78, "#cfe9dc");
  veil(0.66, 0.6, "#eef9f2");
  // Threads of mist that peel off its sides.
  let d = "";
  for (let i = 0; i < 5; i++) {
    const q = (t * 0.45 + i / 5) % 1,
      p = 0.42 + q * 0.5,
      s = i % 2 ? 1 : -1,
      x = s * wide(p) + wave2(p),
      y = -H + p * H;
    d += `M${f1(x)} ${f1(y)}Q${f1(x + s * 7 * q)} ${f1(y + 3)} ${f1(x + s * 11 * q)} ${f1(y - 4 + 10 * q)}`;
  }
  g.path(d, "", "#cfe9dc", 1.8, 0.6);
  const wave = a.cross ? Math.sin(t * 13) * 26 - 44 : a.joy ? Math.sin(t * 8) * 22 - 60 : Math.sin(t * 2.3) * 9 + 14;
  for (const s of [-1, 1]) {
    const w = ((s > 0 ? wave : a.joy ? 16 : wave * 0.8 + 5) * Math.PI) / 180,
      x = s * 13 + wave2(0.4),
      ex = x + s * Math.cos(w) * 15,
      ey = -34 + Math.sin(w) * 15;
    g.path(taper([[x - s * 3, -35], [x + s * 6, -33 + Math.sin(w) * 4], [ex, ey], [ex + s * 3, ey + 4 - Math.sin(w) * 2]], [4.6, 3.6, 2.6, 0.8]), "#dcf0e6", "#86b8a2", 0.8, 0.92);
  }
  g.path(`M${f1(-9 + wave2(0.15))} ${f1(-H + 13)}Q${f1(-7)} ${f1(-H + 5)} ${f1(0)} ${f1(-H + 4)}`, "", WH, 2, 0.8);
  g.move(wave2(0.3) + a.hx * 1.5, -H + 20 + a.hy);
  const e = [[-5.6, 0], [5.6, 0]];
  if (a.joy || a.lid < 0.25) peep(g, e, 2.4, 3.4, { joy: a.joy, lid: 0 });
  else for (const [x] of e) g.oval(x, 0, 2.6, (a.cross ? 2.6 : 4.2) * a.lid, "#2f4a42", "", 0, 0.95);
  if (a.cross) g.path("M-10 -6.6L-2 -3M10 -6.6L2 -3", "", "#2f4a42", 1.8, 1);
  const m = a.cross ? 2.4 + Math.sin(t * 15) * 1.6 : a.joy ? 2.6 : 0;
  if (m > 0.4) g.oval(0, 9, 3, m + 0.6, "#2f4a42", "", 0, 0.95);
  else g.path("M-3 7.4Q0 10 3 7.4", "", "#2f4a42", 1.5, 1);
}
const spirit = (r, x, y, more) => beast(r, x, y, [48, 24, 48, 90], drawSpirit, Object.assign({ cross: false, joy: false, sits: 99, wag: 0.7, rises: true, flees: 60 }, more));

// ---- others, who come only once ----

// What every one of them does between two steps: it rocks from one foot to the other, and up and down.
const waddle = (a, deg) => Math.sin(a.phase * Math.PI * 2) * deg * a.walk;
const bounces = (a, high) => Math.abs(Math.sin(a.phase * Math.PI * 2)) * high * a.walk * (1 + 0.7 * a.wider);
const paddle = (g, a, x, w, col, line) => {
  for (const e of [0, 1]) {
    const [fx, fy] = footAt(a.phase + e * 0.5, 9 * a.walk, 4 * a.walk + a.fly2 * 3);
    g.path(`M${f1(x + e * w + fx - 3)} ${f1(-fy)}H${f1(x + e * w + fx + 5)}`, "", line, 5.4, 1);
    g.path(`M${f1(x + e * w + fx - 3)} ${f1(-fy)}H${f1(x + e * w + fx + 5)}`, "", col, 3, 1);
  }
};
// The rubber duck. nod, beak, eyes, specs as the scene wants.
function drawDuck(g, a) {
  g.turn(a.nod + waddle(a, 7) + a.lean * 0.5, 0, 0);
  g.move(0, -bounces(a, 3));
  const t = a.tail[1] * 0.3,
    w = (a.beak || 0) * 5 + clamp(Math.abs(a.rise) * 0.02, 0, 7) + bounces(a, 3),
    hx = a.hx * 0.7,
    hy = a.hy * 0.5 - (a.beak || 0) * 1.4,
    Y = "#edc04c";
  // Rubber: one piece, with the seam of the mould and a hard gleam.
  g.piece(`M-18 -4C-27 -9 -29 ${f1(-20 + t)} -26.4 ${f1(-24 + t)}C-21 -19 -13 -20 -6 -21H13C24 -18 25 -5 15 -1C6 1 -10 1 -18 -4Z`);
  g.limb(`M${f1(5 + hx)} ${f1(-30 + hy)}L3 -14`, 19);
  g.lump(5 + hx, -33 + hy, 13.6, 13);
  g.body(Y, 4.2, 1, "", 1);
  g.path("M-19 -4.6Q0 1.4 17 -3.6", "", "#b98a2a", 0.9, 0.5);
  g.path(`M${f1(-3 + hx)} ${f1(-41 + hy)}Q${f1(-1 + hx)} ${f1(-43.6 + hy)} ${f1(2 + hx)} ${f1(-44 + hy)}M-19 -14Q-18 -17 -15 -17.6`, "", WH, 2.2, 0.8);
  solid(g, `M-15 -11Q-4 ${f1(-19 - w)} 4 -11Q-2 ${f1(-3 - w * 0.4)} -9 ${f1(-5 - w * 0.6)}Q-13 ${f1(-6 - w)} -15 -11Z`, "#f3cc62", 1.8, 0.8);
  const bx = 17 + hx,
    by = -33.4 + hy,
    b = a.beak || 0;
  if (b > 0.05) solid(g, `M${f1(bx - 2)} ${f1(by + 2)}Q${f1(bx + 6)} ${f1(by + 3 + b * 4)} ${f1(bx + 9)} ${f1(by + 3 + b * 6)}Q${f1(bx + 4)} ${f1(by + 7 + b * 5)} ${f1(bx - 3)} ${f1(by + 5)}Z`, "#b9552a", 1, 0.8);
  solid(g, `M${f1(bx - 2.4)} ${f1(by - 2.6 - b)}Q${f1(bx + 5)} ${f1(by - 3 - b * 3)} ${f1(bx + 11)} ${f1(by - 1.6 - b * 4)}Q${f1(bx + 12.4)} ${f1(by + 1.4 - b * 3)} ${f1(bx + 6)} ${f1(by + 3.4 - b)}Q${f1(bx + 1)} ${f1(by + 4.4)} ${f1(bx - 2.4)} ${f1(by + 3)}Z`, "#d9733a", 1.4, 0.8);
  const x = 9.6 + hx * 1.3,
    y = -35.6 + hy;
  peep(g, [[x, y]], a.eyes ? 2.3 : 2.1, 3, { lid: a.eyes ? 0 : a.lid });
  if (a.specs) {
    g.oval(x, y, 5.6, 5.6, "#e9f1fb", "", 0, 0.35);
    g.oval(x, y, 5.6, 5.6, "", "#3a3432", 1.4, 1);
    g.path(`M${f1(x - 5.6)} ${f1(y - 1)}L${f1(x - 14)} ${f1(y - 3)}`, "", "#3a3432", 1.3, 1);
  }
}
// Green, with one eye. It goes in hops, and what it has on its head goes after it.
function drawVisitor(g, a) {
  g.turn(a.nod + a.lean * 0.6, 0, 0);
  const breath = Math.sin(a.age * 2.6) * 0.8,
    feel = (s) => -a.tail[2] * 0.5 + Math.sin(a.age * 3.1 + s) * 1.8 - a.ear * 0.1,
    C = "#93b58c",
    glow = 0.5 + 0.5 * Math.sin(a.age * 3.3);
  for (const s of [-1, 1]) {
    const x = 9 * s + feel(s),
      y = -43 - breath + a.ear * 0.16;
    g.path(`M${4 * s} ${f1(-28 - breath)}Q${f1(4 * s + feel(s) * 0.2)} ${f1(-37 - breath)} ${f1(x)} ${f1(y)}`, "", "#5f7f63", 1.8, 1);
    g.glow("", x, y, 9, "#f0dc8a", 0.35 + 0.4 * glow);
    knob(g, x, y, 2.4, 2.4, "#ead08a", 0.8, 0.6);
  }
  const foot = (i) => a.fly2 * 5 + Math.max(0, Math.sin(a.phase * 6.28 + i * 2.1)) * 4 * a.walk,
    arm = (s) => `M${11 * s} -14Q${f1(18 * s)} ${f1(-13 - a.fly2 * 8)} ${f1(19.6 * s)} ${f1(-7 - a.fly2 * 12 + Math.sin(a.age * 3 + s) * 1.4)}`;
  for (const s of [-1, 1]) tube(g, arm(s), 2.6, C, 0.7);
  // Soft, like something from a pond.
  solid(g, `M-13 ${f1(-foot(0))}Q-16 ${f1(-3 - foot(0))} -13.6 -8Q${f1(-17 - breath * 0.4)} -16 -13 ${f1(-23 - breath * 0.5)}Q-8 ${f1(-31 - breath)} 0 ${f1(-31 - breath)}Q8 ${f1(-31 - breath)} 13 ${f1(-23 - breath * 0.5)}Q${f1(17 + breath * 0.4)} -16 13.6 -8Q16 ${f1(-3 - foot(1))} 13 ${f1(-foot(1))}Q8.4 ${f1(1 - foot(1))} 7 ${f1(-4 - foot(1) * 0.5)}Q5 ${f1(1 - foot(2))} 0 ${f1(0.6 - foot(2))}Q-5 ${f1(1 - foot(2))} -7 ${f1(-4 - foot(0) * 0.5)}Q-8.4 ${f1(1 - foot(0))} -13 ${f1(-foot(0))}Z`, C, 3.6, 0.9);
  g.path("M-9 -9Q0 -4.6 9 -9Q8 -3 0 -3Q-8 -3 -9 -9Z", "#c7d8b4", "", 0, 0.7);
  for (const [x, y, q] of [[-9.6, -13, 1.5], [10.4, -20, 1.2], [9, -12, 1.7], [-6, -27, 1.1]]) g.oval(x, y - breath * 0.6, q, q * 0.8, "#6f946f", "", 0, 0.6);
  if (a.joy || a.lid < 0.2) peep(g, [[0, -17]], 4, 5, { joy: a.joy, lid: 0 });
  else {
    knob(g, 0, -17.6, 6.8, 6.8 * a.lid, "#fbfaf0", 1.6, 0.8);
    const lx = clamp(a.look + a.hx * 0.7, -3.2, 3.2);
    peep(g, [[lx, -17.4 + a.hy * 0.5]], 3, 3.8, { lid: a.lid });
  }
  g.path("M-2.6 -7.4Q0 -5.6 2.6 -7.4", "", "#4b6650", 1.2, 1);
  if (a.helmet) {
    g.oval(0, -18, 19, 19, "#dfeaf6", "#9fb2c9", 1.4, 0.3);
    g.path("M-13 -25Q-9 -33 -1 -34.6", "", WH, 2, 0.8);
  }
}
// A small penguin, in ice or out of it.
function drawPenguin(g, a) {
  const t = a.cold ? Math.sin(a.age * 50) * 1.2 : 0,
    out = a.ice > 0.02 ? 0 : 1,
    k = waddle(a, 9) * out,
    w = Math.max(a.flap, a.fly2, bounces(a, 0.35)) * 1,
    br = Math.sin(a.age * 2.4) * 0.6 * out,
    back = "#3d4354";
  g.save();
  for (const e of [0, 1]) {
    const [fx, fy] = out ? footAt(a.phase + e * 0.5, 9 * a.walk, 4 * a.walk + a.fly2 * 3) : [0, 0],
      x = -7 + e * 9 + fx;
    solid(g, `M${f1(x - 4)} ${f1(0.6 - fy)}Q${f1(x - 3)} ${f1(-3.4 - fy)} ${f1(x + 1)} ${f1(-3.4 - fy)}Q${f1(x + 6)} ${f1(-3 - fy)} ${f1(x + 7.4)} ${f1(0.6 - fy)}Z`, "#c98a56", 0.8, 0.6);
  }
  g.turn(k + a.lean * 0.5, 0, 0);
  g.move(t, -bounces(a, 2));
  for (const s of [-1, 1]) {
    const q = w + (a.cold ? 0.1 : 0) + Math.abs(Math.sin(a.phase * 6.28)) * 0.15 * a.walk;
    solid(g, `M${13 * s} -33Q${f1((21 + q * 9) * s)} ${f1(-27 - q * 12)} ${f1((21 + q * 14) * s)} ${f1(-11 - q * 27)}Q${f1((17 + q * 8) * s)} ${f1(-14 - q * 16)} ${13.6 * s} -20Z`, back, 1.4, 0.8);
  }
  // The body like a pear, the head without a neck.
  solid(g, `M-13 -1C${f1(-20 - br)} -10 ${f1(-17 - br)} -27 -11.4 ${f1(-36 - br)}C-10 ${f1(-46 - br)} -6 ${f1(-49 - br)} 0 ${f1(-49 - br)}C6 ${f1(-49 - br)} 10 ${f1(-46 - br)} 11.4 ${f1(-36 - br)}C${f1(17 + br)} -27 ${f1(20 + br)} -10 13 -1Q0 2 -13 -1Z`, back, 4, 0.9);
  g.path(`M-9.6 -1.6C${f1(-14.6 - br)} -10 ${f1(-12 - br)} -24 -8.4 -30.6Q-9.6 -39 -5 -39.4Q-1 -39.4 0 -35.4Q1 -39.4 5 -39.4Q9.6 -39 8.4 -30.6C${f1(12 + br)} -24 ${f1(14.6 + br)} -10 9.6 -1.6Q0 0.4 -9.6 -1.6Z`, "#f4f1ea", "", 0, 1);
  g.path("M-8.4 -30.4Q-4 -25.6 0 -25.6Q4 -25.6 8.4 -30.4Q5 -22.6 0 -22.6Q-5 -22.6 -8.4 -30.4Z", "#e6c07a", "", 0, 0.75);
  hairs(g, -8, -5, 8, -5, 0.2, 2.4, 6, "#cfcabd", 0.8, 0.8);
  peep(g, [-4.8, 4.8].map((x) => [x + a.hx * 0.8, -35.2 + a.hy * 0.4]), 1.7, a.cold ? 1 : 2.2, { joy: a.joy, lid: a.lid });
  solid(g, `M${f1(-2.8 + a.hx)} -31.4Q${f1(a.hx)} -33 ${f1(2.8 + a.hx)} -31.4L${f1(a.hx * 1.3)} ${f1(-26 + (a.cold ? Math.sin(a.age * 40) : 0))}Z`, "#b9683f", 0.8, 0.6);
  g.restore();
  if (a.ice > 0.02) {
    const h = 62 * a.ice,
      q = 24 + 10 * a.ice;
    g.path(`M${f1(-q)} 0L${f1(-q + 3)} ${f1(-h * 0.7)}L${f1(-q + 9)} ${f1(-h)}L${f1(q - 12)} ${f1(-h - 4)}L${f1(q - 2)} ${f1(-h * 0.82)}L${f1(q)} 0Z`, "#bcd9e8", "#7ea9c2", 1.2, 0.55);
    g.path(`M${f1(-q + 9)} ${f1(-h)}L${f1(-q + 13)} ${f1(-h * 0.62)}L${f1(-q + 3)} ${f1(-h * 0.7)}ZM${f1(q - 12)} ${f1(-h - 4)}L${f1(q - 15)} ${f1(-h * 0.7)}L${f1(q - 2)} ${f1(-h * 0.82)}Z`, "#e6f4fa", "", 0, 0.6);
    g.path(`M${f1(-q + 13)} ${f1(-h * 0.62)}L${f1(-q + 11)} 0M${f1(q - 15)} ${f1(-h * 0.7)}L${f1(q - 11)} 0M${f1(-q + 13)} ${f1(-h * 0.62)}L${f1(q - 15)} ${f1(-h * 0.7)}`, "", WH, 1, 0.55);
  }
}
// The snail. Its foot goes in waves, and its house follows with some delay.
function drawSnail(g, a) {
  if (a.over) {
    // On its back, or on the way from there to its foot.
    g.move(0, -24 * a.over);
    g.turn((180 + Math.sin(a.age * 2.4) * 5) * a.over, 0, -4 - 10 * (1 - a.over) * a.over);
  }
  const t = a.age,
    w = (x) => Math.sin(a.phase * 14 + t * 3 - x * 0.3) * 0.9 * (0.3 + a.walk),
    grow = 1 + Math.sin(a.phase * 14 + t * 3) * 0.04,
    feel = (i) => Math.sin(t * 2.2 + i) * 2.4 + a.hx * 0.8 - a.ear * 0.1,
    C = "#c9ad86",
    K = "#6f573d",
    X = (x) => f1(x * grow);
  let d = `M-29 0Q-22 -5 -12 -6.6L${X(8)} -8Q${X(15)} -10 ${X(16)} -17Q${X(19)} -21.6 ${X(23.6)} -17.6Q${X(26.4)} -12 ${X(25)} -5Q${X(23)} 0 ${X(17)} 0`;
  for (let x = 14; x >= -26; x -= 5) d += `Q${x + 2.5} ${f1(w(x) - 0.4)} ${x} 0`;
  for (const [i, x] of [[0, 17.6], [1, 22]]) {
    const tx = x * grow + feel(i) + 2,
      ty = -32 - i * 0.6 + a.hy * 0.4;
    tube(g, `M${X(x)} -17Q${X(x)} -26 ${f1(tx)} ${f1(ty)}`, 1.7, C, 0.6);
    knob(g, tx, ty, 1.9, 1.9, "#4a3a30", 0.6, 0.4);
    g.oval(tx + 0.5, ty - 0.6, 0.6, 0.6, WH, "", 0, a.lid);
  }
  tube(g, `M${X(24)} -9Q${X(28)} -7 ${f1(28.4 * grow + feel(2) * 0.3)} -4`, 1.3, C, 0.5);
  solid(g, d + "Z", C, 1.8, 0.8);
  let s = "";
  for (let i = 0; i < 9; i++) s += `M${f1(-19 + i * 4.6)} -3.4L${f1(-17.6 + i * 4.6)} -4.6`;
  g.path(s, "", K, 0.8, 0.45);
  g.path(`M${X(21)} -9Q${X(22.6)} -7.6 ${X(24)} -9.4`, "", K, 0.9, 1);
  g.save();
  g.turn(-a.lean * 0.8 + Math.sin(a.phase * 14 + t * 3 - 1) * 1.6 * (0.3 + a.walk), -3, -6);
  // The house: a spiral that gets wider, with ribs across it.
  solid(g, "M9.6 -6C2 -4 -12 -4 -16.4 -11C-20 -20 -12 -31 -1 -30C9 -29 14 -20 11.4 -12Q11 -8 9.6 -6Z", "#a9694f", 4.4, 0.9);
  g.path("M9.6 -7C2 -6 -8 -7 -10.4 -13C-12.6 -20 -5 -26 1.4 -23.6C7 -21 6.4 -13.6 1.4 -12.4C-3.4 -11.6 -5.6 -16.4 -2.4 -18.8Q0.6 -20.2 1.6 -17.6", "", "#e3b58f", 2.2, 0.9);
  let ribs = "";
  for (let i = 0; i < 9; i++) {
    const q = 2.7 + i * 0.52,
      c = [-2.2 + Math.cos(q) * 10.4, -17.6 + Math.sin(q) * 9.8];
    ribs += `M${f1(c[0])} ${f1(c[1])}L${f1(-2.2 + Math.cos(q + 0.12) * 14.2)} ${f1(-17.6 + Math.sin(q + 0.12) * 12.8)}`;
  }
  g.path(ribs, "", "#6d3a2c", 0.9, 0.5);
  g.restore();
}
// The cow. It chews, whatever happens.
function drawCow(g, a) {
  const air = a.fly2,
    t = a.age,
    chew = Math.sin(t * 5),
    sway = (i) => Math.sin(t * 5 + i * 1.7) * 7 * air,
    H = "#efe8dd",
    K = "#4a3a35",
    P = "#4b3b37",
    b = Math.sin(t * 1.8) * 0.7,
    // Upper leg, knee, and a hoof.
    leg = (x, i, back) => {
      const s = sway(i),
        q = Math.abs(s) * 0.3,
        kx = x + s * 0.5 + (back ? -2.6 : 1);
      return [`M${x} -24L${f1(kx)} ${f1(-12 - q * 0.3)}L${f1(x + s)} ${f1(-3 - q)}`, x + s, -q];
    },
    hoof = ([d, x, y], col, w) => {
      tube(g, d, w, col, 0.9);
      solid(g, `M${f1(x - 3)} ${f1(y - 4.4)}H${f1(x + 3)}L${f1(x + 3.8)} ${f1(y)}H${f1(x - 3.4)}Z`, "#4f453f", 0.8, 0.5);
    };
  hoof(leg(-21, 1, true), "#cbc3ba", 4.8);
  hoof(leg(16, 3), "#cbc3ba", 4.6);
  const tl = tailPath(a, -37, -44, 104, 30);
  g.path(tl, "", K, 2.4, 1);
  g.path(tl, "", H, 1.3, 1);
  solid(g, `M${f1(a.tip2[0] - 2)} ${f1(a.tip2[1] - 2)}Q${f1(a.tip2[0] - 4)} ${f1(a.tip2[1] + 5)} ${f1(a.tip2[0])} ${f1(a.tip2[1] + 9)}Q${f1(a.tip2[0] + 4)} ${f1(a.tip2[1] + 5)} ${f1(a.tip2[0] + 2)} ${f1(a.tip2[1] - 2)}Z`, P, 0.8, 0.6);
  // The udder, and then all of it: hip bones, a hanging belly, and the dewlap.
  solid(g, "M-22 -17Q-20 -9 -13 -9Q-7 -9 -5 -16Z", "#dba79b", 1.6, 0.7);
  g.path("M-17 -10V-7M-11 -10V-7", "", "#c08a80", 1.8, 1);
  const body = `M-39 ${f1(-41 - b)}Q-38 ${f1(-47 - b)} -30 ${f1(-47 - b)}L-14 ${f1(-45 - b)}Q4 ${f1(-44 - b)} 22 ${f1(-49 - b)}Q36 ${f1(-51 - b)} 41 ${f1(-43)}L38 -30Q34 -19 26 -19Q8 ${f1(-12 + b)} -8 ${f1(-14 + b)}Q-22 -16 -30 -20Q-39 -24 -39 ${f1(-41 - b)}Z`;
  solid(g, body, H, 5, 1);
  g.save();
  g.clip(body);
  g.path("M-42 -50H-20Q-15 -40 -22 -34Q-27 -26 -35 -30L-44 -28ZM-4 -52Q-10 -40 0 -34Q8 -27 17 -32Q24 -40 18 -54ZM30 -54Q26 -40 33 -34L46 -32V-54ZM2 -20Q8 -25 15 -21L16 -10H0Z", P, "", 0, 0.94);
  g.restore();
  hoof(leg(-30, 0, true), H, 5.4);
  hoof(leg(27, 2), H, 5.2);
  g.save();
  g.move(38 + a.hx * 0.6, -47 + a.hy * 0.5 + Math.sin(t * 1.8 - 0.8) * 0.9);
  g.turn(a.nod + a.lean * 0.3 - air * Math.sin(t * 4) * 5, 0, 0);
  const flick = (Math.sin(t * 0.9) > 0.93 ? Math.sin(t * 34) * 14 : 0) + a.ear * 0.5;
  g.path("M7 -13Q9 -20 14 -21", "", "#8f8272", 3, 1);
  g.path("M7 -13Q9 -20 14 -21", "", "#e3d8c2", 1.8, 1);
  // The lower jaw goes round and round.
  solid(g, `M6 5Q14 ${f1(12 + chew)} ${f1(22 + chew * 1.4)} ${f1(14 + chew)}Q${f1(27 + chew * 1.4)} 13 26 9L10 0Z`, "#d9cfc4", 1.2, 0.8);
  solid(g, "M-7 -9Q-4 -15 4 -15Q11 -14 14 -8L25 3Q30 8 26.4 11.6Q22 14 15 10.6Q6 8 0 5Q-8 1 -7 -9Z", P, 2.4, 0.9);
  g.path("M6 -14.4Q12 -11 14 -7L22 1.4Q20 5 15 3Q8 -2 6 -14.4Z", H, "", 0, 0.95);
  solid(g, "M19 1.4Q25 1.6 28 6.4Q29.6 10.6 25.6 12Q20 13 16.6 9Q15 4 19 1.4Z", "#dba79b", 1.6, 0.7);
  g.path("M24.6 5.4L26.4 7", "", "#7d4f48", 1.6, 1);
  g.save();
  g.turn(flick, -3, -11);
  solid(g, "M-2 -12Q-10 -18 -18 -13Q-13 -6 -3 -8Z", P, 1.4, 0.7);
  g.path("M-5 -11Q-10 -13.6 -14.6 -12Q-10 -8.6 -5 -9.6Z", "#c9958a", "", 0, 0.9);
  g.restore();
  g.path("M2 -14.6Q0 -20 3.4 -23.4", "", "#8f8272", 3.2, 1);
  g.path("M2 -14.6Q0 -20 3.4 -23.4", "", "#efe5d0", 2, 1);
  g.path("M1 -15Q5 -16.6 7 -11Q3 -11 1 -15Z", H, "", 0, 1);
  peep(g, [[5.4 + a.hx * 0.2, -5.4]], 1.9, 2.5, { lid: a.lid });
  g.path("M3 -9Q6 -10 8.4 -7.6", "", "#2f2421", 0.9, 0.8);
  g.restore();
}

// ---- the scissors ----

// They walk on the points of their blades. They cut paper, but never Tab.
class Scissors extends Actor {
  constructor(r, x) {
    super(x, r.base);
    this.open = 12; // half of the angle between the blades
    this.rot = 0; // 0 upright, 90 lying with the points to the left
    this.ph = 0;
    this.walk = 0; // speed
    this.gx = 0;
    this.gy = 0;
    this.eye = 1;
    this.brow = 0;
    this.lid = 0.12; // how bored it looks
    this.shut = 0;
    this.dizzy = 0;
    this.up = 0;
    this.s = 1;
    this.blink = 0;
  }
  size() {
    return [110, 70, 110, 130 + this.up];
  }
  // Its customer is being taken away! Runs after it, and jumps.
  held() {
    this.stays = ["held", "drop", "fall", "thrown"];
    this.chase = this.age + rnd(2.4, 3.4);
    this.vy = 0;
    this.rot = 0;
    this.shut = 0;
    this.lid = 0;
    this.brow = 1.3;
  }
  step(dt, r) {
    this.blink = Math.max(0, this.blink - dt);
    if (!this.blink && Math.random() < dt * 0.25) this.blink = 0.12;
    if (this.chase && !this.leaving) {
      const d = r.m.x - this.x;
      this.walk = clamp(d * 3, -260, 260);
      this.vy -= 1300 * dt;
      this.up = Math.max(0, this.up + this.vy * dt);
      if (!this.up) {
        this.vy = Math.abs(d) < 160 ? rnd(330, 470) : 0;
        if (this.vy) S.pat();
      }
      this.gy = -5;
      if (this.age > this.chase) {
        this.chase = 0;
        this.gy = 0;
        this.lid = 0.5;
        this.leave(r);
      }
    }
    if (this.walk) {
      this.x += this.walk * dt;
      this.ph += Math.abs(this.walk) * dt * 0.075;
      this.open = nears(this.open, 4 + 17 * Math.abs(Math.sin(this.ph)), 26, dt);
      this.gx = 4 * Math.sign(this.walk);
    }
    if (this.leaving) {
      this.walk = this.away;
      this.rot += (0 - this.rot) * Math.min(1, dt * 8);
      this.up += (0 - this.up) * Math.min(1, dt * 8);
      if (this.age > this.end || this.x < 40 || this.x > r.U - 40) this.shrink = this.shrink === undefined ? 1 : this.shrink;
    }
  }
  leave(r) {
    if (this.leaving) return;
    this.leaving = true;
    this.away = (r && this.x > r.m.x ? 1 : -1) * 320;
    this.end = this.age + 2.2;
  }
  paint(g) {
    g.move(0, -this.up - Math.abs(Math.sin(this.ph)) * (this.walk ? 5 : 0));
    g.turn(this.rot, 0, -46);
    g.size(this.s, this.s);
    const o = this.open,
      RED = "#b9524a";
    for (const s of [-1, 1]) {
      g.save();
      g.turn(o * s, 0, -46);
      // The blade goes down on one side, the handle up on the other. Forged steel, ground at the edge.
      const t = -s;
      solid(g, `M${-5.6 * t} -53C${1 * t} -57 ${8 * t} -51 ${7.4 * t} -42C${6.6 * t} -26 ${3.6 * t} -10 ${0.4 * t} 1C${-1.8 * t} -10 ${-3.4 * t} -28 ${-5.6 * t} -53Z`, "#b3bac4", 2.4, 1);
      g.path(`M${7 * t} -42C${6.2 * t} -26 ${3.4 * t} -10 ${0.4 * t} 0C${1.2 * t} -14 ${2.6 * t} -30 ${3 * t} -45Z`, s > 0 ? "#dfe4ea" : "#8a929e", "", 0, 0.95);
      g.path(`M${3 * t} -45C${2.6 * t} -30 ${1.2 * t} -14 ${0.4 * t} -1`, "", "#6b7380", 0.6, 0.7);
      solid(g, taper([[-0.6 * s, -48], [5 * s, -56], [11 * s, -61], [14 * s, -70]], [4, 4.4, 4.2, 4.6]), RED, 2, 1);
      g.restore();
    }
    const face = [];
    for (const s of [-1, 1]) {
      // The middle of the ring, turned with its half.
      const a = (o * s * Math.PI) / 180;
      face.push([17 * s * Math.cos(a) + 36 * Math.sin(a), -46 + 17 * s * Math.sin(a) - 36 * Math.cos(a), s]);
    }
    for (const [x, y, s] of face) {
      // The rings are enamelled, and thicker on the outside.
      solid(g, `M${f1(x)} ${f1(y - 19)}C${f1(x + 11)} ${f1(y - 19)} ${f1(x + 17 + (s > 0 ? 1.6 : 0))} ${f1(y - 11)} ${f1(x + 16.6 + (s > 0 ? 1.6 : 0))} ${f1(y)}C${f1(x + 16)} ${f1(y + 12)} ${f1(x + 9)} ${f1(y + 19)} ${f1(x)} ${f1(y + 19)}C${f1(x - 9)} ${f1(y + 19)} ${f1(x - 16)} ${f1(y + 12)} ${f1(x - 16.6 - (s < 0 ? 1.6 : 0))} ${f1(y)}C${f1(x - 17 - (s < 0 ? 1.6 : 0))} ${f1(y - 11)} ${f1(x - 11)} ${f1(y - 19)} ${f1(x)} ${f1(y - 19)}Z`, RED, 3, 1);
      knob(g, x, y, 10.6, 12.8, "#f6f0e6", 2, 0.9);
      g.path(`M${f1(x - 12.6)} ${f1(y - 9)}Q${f1(x - 8)} ${f1(y - 16)} ${f1(x + 1)} ${f1(y - 16.4)}`, "", "#eab3a4", 1.6, 0.85);
      const eye = this.blink ? 0.1 : this.eye;
      if (this.shut || eye < 0.2) g.path(this.shut ? `M${f1(x - 5 * s)} ${f1(y - 4)}L${f1(x + 4 * s)} ${f1(y)}L${f1(x - 5 * s)} ${f1(y + 4)}` : `M${f1(x - 6)} ${f1(y + 1)}Q${f1(x)} ${f1(y + 4)} ${f1(x + 6)} ${f1(y + 1)}`, "", INK, 2.4, 1);
      else if (this.dizzy) {
        const q = this.age * 9;
        g.oval(x + Math.cos(q + s) * 4, y + Math.sin(q + s) * 4, 3, 3, INK, "", 0, 1);
      } else {
        peep(g, [[x + this.gx, y + 1.5 + this.gy]], 3.5, 4.9 * Math.min(1.2, eye));
        // A heavy lid.
        const l = clamp(this.lid, 0, 0.9) * 22;
        if (l > 1) {
          const half = Math.sqrt(Math.max(0, 1 - ((11 - l) / 12) ** 2)) * 9.8;
          g.path(`M${f1(x - half)} ${f1(y - 11 + l)}Q${f1(x - 9)} ${f1(y - 11.8)} ${f1(x)} ${f1(y - 12.4)}Q${f1(x + 9)} ${f1(y - 11.8)} ${f1(x + half)} ${f1(y - 11 + l)}Q${f1(x)} ${f1(y - 9 + l)} ${f1(x - half)} ${f1(y - 11 + l)}Z`, "#c9736a", "#7a322e", 0.9, 1);
        }
      }
      if (Math.abs(this.brow) > 0.05) g.path(`M${f1(x + 10 * s)} ${f1(y - 23 - 3 * this.brow)}Q${f1(x)} ${f1(y - 25)} ${f1(x - 9 * s)} ${f1(y - 20 + 4.5 * this.brow)}`, "", INK, 3, 1);
    }
    // The screw is its nose.
    knob(g, 0, -46, 4.6, 4.6, BRASS, 1.4, 0.9);
    g.path("M-2.6 -47.4L2.6 -44.6", "", "#6b5222", 1.3, 1);
  }
}
let lastScissors = "";
function* snip(r, z, n, ms = 70) {
  for (let i = 0; i < n; i++) {
    yield slide(r, z, "open", 30, ms, out);
    yield slide(r, z, "open", 2, Math.max(66, ms * 0.6), inn);
    S.pat();
  }
}
// Walks there, with the points first one and then the other.
function* stalk(r, z, x, v) {
  z.walk = v * (Math.sign(x - z.x) || 1);
  const d = Math.sign(z.walk);
  yield* until(r, () => (x - z.x) * d <= 0, 6000);
  z.walk = 0;
  yield slide(r, z, "open", 11, 120);
}
// A sheet of paper, folded (0 to 2), cut (0 to 4), and opened again (0 to 1).
function drawFlake(g, a) {
  g.turn(a.rot || 0, 0, 0);
  const line = "#8296f2";
  if (a.open < 0.3) {
    // It gets out of the way of what comes out of it.
    const shut = 1 - ease(clamp(a.open / 0.3, 0, 1));
    g.save();
    g.size(Math.max(0.01, shut), Math.max(0.01, shut));
    const f = a.fold,
      one = Math.min(1, f),
      two = clamp(f - 1, 0, 1),
      // A square, half of it, and a wedge.
      p = [[-24, -24], [mix(24, 0, one), mix(-24, -20, one)], [mix(24, 20, one), mix(24, 22, one)], [mix(-24, -18, two), 24]];
    p[0] = [mix(-24, -14, two), mix(-24, -18, two)];
    let edge = `M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[1][0])} ${f1(p[1][1])}`;
    const side = (u, v, n, from) => {
      // Bites out of this edge, as many as have been cut.
      for (let i = 0; i < n; i++) {
        const q = (i + 0.6) / n,
          x = mix(u[0], v[0], q),
          y = mix(u[1], v[1], q);
        if (a.cut > i * 2 + from) edge += `L${f1(mix(u[0], v[0], q - 0.16))} ${f1(mix(u[1], v[1], q - 0.16))}L${f1(x * 0.45)} ${f1(y * 0.45 + 1)}L${f1(mix(u[0], v[0], q + 0.16))} ${f1(mix(u[1], v[1], q + 0.16))}`;
      }
      edge += `L${f1(v[0])} ${f1(v[1])}`;
    };
    side(p[1], p[2], 2, 0);
    side(p[2], p[3], 2, 1);
    g.path(edge + "Z", a.hue, line, 2, 1);
    if (f > 0.05) g.path(`M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[2][0] * 0.96)} ${f1(p[2][1] * 0.96)}`, "", line, 1.2, 0.6);
    g.restore();
    if (a.open < 0.02) return;
  }
  const grown = ease(clamp(a.open / 0.34, 0.01, 1));
  g.size(grown, grown);
  // Six arms. While it opens they come out from behind each other like a fan.
  const o = a.open,
    arm = "M0 2L-4.4 -5L-2.8 -9.5L-9 -14.5L-7.2 -18L-2.6 -15.2L-3.2 -21L-8 -25L-5.6 -28.4L0 -25.6L5.6 -28.4L8 -25L3.2 -21L2.6 -15.2L7.2 -18L9 -14.5L2.8 -9.5L4.4 -5Z";
  for (const inside of [false, true])
    for (let i = 0; i < 6; i++) {
      g.save();
      g.turn((i - 2.5) * 60 * Math.min(1.08, o) + 30, 0, 0);
      if (inside) g.path(arm, a.hue, a.hue, 0.4, 1);
      else g.path(arm, line, line, 3.2, 1);
      g.restore();
    }
  g.path("M0 -6L5.2 -3V3L0 6L-5.2 3V-3Z", "#ffffff", line, 1.4, 1);
}
const SCISSORS = {
  // Rock, paper, scissors. One of the two can only ever be scissors, and the other one is paper by birth.
  *game(r, z, d) {
    const beats = function* () {
      for (let i = 0; i < 3; i++) {
        r.to({ oL: 1, oR: 1, b: 0, sy: 0.9, gx: 6 * d, gy: 0, brow: 0 });
        r.jump(130);
        slide(r, z, "up", 24, 130, out).then(() => slide(r, z, "up", 0, 130, inn));
        yield r.w8(290);
        S.pat();
        r.kick({ sy: -3 });
        yield r.w8(130);
      }
    };
    const wins = function* (n) {
      z.gx = -4 * d;
      yield* snip(r, z, n, 80);
      z.brow = -0.7;
      for (const q of [10, -8, 0]) yield slide(r, z, "rot", q, 130);
      z.brow = 0;
    };
    z.gx = -5 * d;
    yield r.w8(300);
    // Paper! That was to be expected.
    yield* beats();
    r.to({ sy: 0.94, oL: 1.3, oR: 1.3, ear: 1.2, ex: 10, ey: -12, lx: -6, rx: 6 }, 1.6);
    yield r.w8(380);
    yield* wins(2);
    r.to({ ex: 0, ey: 0, lx: 0, rx: 0, ear: -0.2, oL: 0.7, oR: 0.7, gy: 4 });
    yield r.w8(700);
    // Once more. What else is there?
    yield* beats();
    r.to({ sy: 1.08, oL: 1.4, oR: 1.4, ear: 1.2, ex: -12, ey: -8, b: -5 * d }, 1.6);
    yield r.w8(380);
    yield* wins(3);
    bored(r);
    r.to({ ex: 0, ey: 0, gx: -5 * d });
    yield r.w8(800);
    // There it looks at its own corner, and then at nothing in particular. Hm.
    r.to({ gx: 6, gy: -6, oL: 1, oR: 0.6, ear: 0.4 });
    yield r.w8(900);
    r.to({ oL: 0.6, oR: 0.6, gx: 6 * d, gy: 0, c: -0.6, brow: 0.5 });
    yield r.w8(500);
    yield* beats();
    // Stone.
    r.m.fold = 0;
    r.setForm("ball");
    S.crush();
    yield r.tw("fold", 1, 170, out);
    r.to({ brow: 0, c: 0, oL: 1, oR: 1 });
    z.eye = 1.5;
    z.gy = 3;
    yield slide(r, z, "open", 26, 160);
    yield r.w8(500);
    // It has to try that, of course.
    const x0 = z.x;
    yield slide(r, z, "rot", 66 * d, 220);
    yield slide(r, z, "x", r.m.x + 78 * d, 200);
    yield slide(r, z, "open", 15, 90, inn);
    S.land(0.7);
    r.burst("twinkle", 4, () => ({ x: 60 + 28 * d, y: 84 + rnd(-12, 8), vx: rnd(-20, 110) * d, vy: rnd(-90, 10), s: rnd(0.6, 1), life: 0.5 }));
    for (let i = 0; i < 6; i++) {
      yield slide(r, z, "rot", 66 * d + (i % 2 ? 6 : -6) * (1 - i / 6), 50);
    }
    slide(r, z, "x", x0, 300);
    yield slide(r, z, "rot", 0, 300);
    // Well played. It bows.
    z.gy = 0;
    z.eye = 1;
    slide(r, z, "open", 8, 110);
    yield slide(r, z, "rot", -26 * d, 380);
    yield r.w8(350);
    yield slide(r, z, "rot", 0, 260);
    for (const p of [0.6, 0.25]) {
      S.crush();
      yield r.tw("fold", p, 110, out);
      yield r.w8(50);
    }
    yield r.tw("fold", 0, 90, out);
    r.flattens();
    r.kick({ sy: 3, ear: 8 });
    z.leave(r);
    glad(r, { gx: 5 * d });
    r.jump(200);
    r.burst("twinkle", 5, () => ({ x: rnd(24, 96), y: rnd(30, 100), vy: -8, s: rnd(0.6, 1.1), life: rnd(0.5, 0.9) }));
    yield r.w8(900);
  },
  // They have not come to cut something off. They have brought a sheet of their own.
  *flake(r, z, d) {
    r.to({ oL: 1.4, oR: 1.4, b: -8 * d, sy: 0.9 });
    yield* tremble(r, 6);
    const a = put(r, r.m.x + 78 * d, r.base + 25, [40, 40, 40, 44], drawFlake, { fold: 0, cut: 0, open: 0, hue: pick(["#ffffff", "#ffd9e2", "#d9ecff", "#fff0c4"]) });
    yield grows(r, a, 280);
    r.to({ b: 0, sy: 1, oL: 1.1, oR: 1.1, gx: 6 * d, gy: 2 });
    yield r.w8(350);
    // Folded twice.
    for (const k of [1, 2]) {
      S.fold();
      yield slide(r, a, "fold", k, 260);
      yield r.w8(90);
    }
    z.lid = 0.45;
    yield slide(r, z, "rot", 48 * d, 260);
    const x0 = z.x;
    for (let i = 0; i < 4; i++) {
      slide(r, z, "x", x0 - (10 + 7 * (i % 2)) * d, 130);
      yield slide(r, z, "open", 24, 110, out);
      yield slide(r, z, "open", 3, 70, inn);
      S.pat();
      a.cut = i + 1;
      a.shake = 1.5;
      r.burst("bit", 2, () => at(r, a, { vx: rnd(-50, 50), vy: rnd(-90, -20), g: 420, vr: rnd(-400, 400), col: a.hue, s: rnd(0.5, 0.9), life: 0.8 }));
      r.to({ gy: i % 2 ? 1 : 4 });
      yield r.w8(110);
    }
    slide(r, z, "x", x0, 240);
    yield slide(r, z, "rot", 0, 260);
    z.lid = 0.1;
    // And now.
    S.fold();
    yield slide(r, a, "open", 1, 620, spring2);
    r.burst("twinkle", 5, () => at(r, a, { vx: rnd(-60, 60), vy: rnd(-70, 10), s: rnd(0.6, 1.1), life: 0.6 }));
    r.to({ oL: 1.6, oR: 1.6, gy: -1, ear: 1.2, bl: 0.6 });
    yield r.w8(700);
    // For me?
    z.gx = -5 * d;
    for (const q of [9, 0]) yield slide(r, z, "rot", -q * d, 200);
    yield arc(r, a, r.m.x + 34 * d, r.fl + 96, 30, 480);
    S.pat();
    glad(r, { b: -5 * d, gx: 5 * d, gy: -4, bl: 0.9 });
    slide(r, a, "rot", 240 * d, 2400, out);
    for (let i = 0; i < 2; i++) {
      r.fx("heart", { x: 60 - 18 * d + i * 20, y: 20, vy: -28, sway: 5, s: 0.8, life: 1.2 });
      yield r.w8(420);
    }
    z.brow = -0.6;
    yield* snip(r, z, 2);
    z.leave(r);
    yield r.w8(1300);
    // The wind wants it, too. That is how it is with snowflakes.
    r.to({ bl: 0, gy: -6, oL: 1, oR: 1, b: 0 });
    slide(r, a, "y", a.y + 70, 1100, inn);
    slide(r, a, "rot", a.rot + 200 * d, 1100, lin);
    yield r.w8(450);
    slide(r, a, "kx", 0.02, 650, inn);
    yield slide(r, a, "ky", 0.02, 650, inn);
    a.gone = true;
    r.to({ gy: -3 });
    yield r.w8(450);
  },
  // Scissors, paper... and stone.
  *rock(r, z, d) {
    r.to({ oL: 1.5, oR: 1.5, b: -10 * d, sy: 0.9 });
    yield* tremble(r, 10);
    yield* snip(r, z, 2);
    // An idea.
    r.to({ oL: 1, oR: 1, b: 0, gx: 6 * d });
    yield* lightUp(r, { quick: 1 });
    yield r.w8(520);
    r.tw("lit", 0, 120);
    r.to({ pr: 0 });
    yield r.w8(200);
    r.m.fold = 0;
    r.setForm("ball");
    r.squeeze = true;
    z.walk = -d * 190;
    for (const p of [0.35, 0.7, 1]) {
      S.crush();
      yield r.tw("fold", p, 110, out);
      yield r.w8(40);
    }
    yield* until(r, () => (z.x - r.m.x) * d < 96, 3000);
    z.walk = 0;
    // Lunges at it.
    slide(r, z, "up", 18, 130);
    yield slide(r, z, "rot", 78 * d, 150);
    yield slide(r, z, "open", 34, 120);
    slide(r, z, "x", r.m.x + 74 * d, 110, inn);
    yield slide(r, z, "open", 16, 90, inn);
    S.land(1);
    r.burst("twinkle", 5, () => ({ x: 60 + 28 * d + rnd(-10, 10), y: 84 + rnd(-14, 10), vx: rnd(-60, 120) * d, vy: rnd(-90, 20), s: rnd(0.6, 1.1), life: 0.5 }));
    z.shut = 1;
    for (let i = 0; i < 10; i++) {
      yield slide(r, z, "rot", 78 * d + (i % 2 ? 9 : -9) * (1 - i / 10), 50);
    }
    r.squeeze = false;
    r.to({ oL: 0.5, oR: 0.5, gx: 6 * d });
    yield r.w8(350);
    // Once more, with more run-up. That was not a good idea either.
    z.shut = 0;
    z.brow = 1.5;
    yield slide(r, z, "x", r.m.x + 170 * d, 380);
    r.later(330, () => { r.squeeze = true; });
    slide(r, z, "open", 34, 150);
    yield slide(r, z, "x", r.m.x + 72 * d, 260, inn);
    S.land(1);
    r.burst("twinkle", 8, () => ({ x: 60 + 28 * d, y: 84 + rnd(-14, 10), vx: rnd(-40, 190) * d, vy: rnd(-160, 20), s: rnd(0.6, 1.3), life: 0.6 }));
    slide(r, z, "open", 3, 90);
    z.brow = 0;
    z.dizzy = 1;
    const x0 = z.x;
    yield r.fn("bounce", 620, (p) => {
      z.x = x0 + 130 * d * out(p);
      z.up = 18 * (1 - p) + Math.sin(p * Math.PI) * 70;
      z.rot = 78 * d + 282 * d * p;
    });
    z.rot = 0;
    r.squeeze = false;
    r.to({ oL: 1, oR: 1 });
    for (let i = 0; i < 6; i++) {
      yield slide(r, z, "rot", (i % 2 ? 9 : -9) * (1 - i / 6), 110);
    }
    z.dizzy = 0;
    z.eye = 1.3;
    yield r.w8(250);
    z.leave(r);
    for (const p of [0.7, 0.4, 0.15]) {
      S.crush();
      r.kick({ sy: 2 });
      yield r.tw("fold", p, 110, out);
      yield r.w8(70);
    }
    yield r.tw("fold", 0, 90, out);
    r.flattens();
    r.kick({ sy: 2, ear: 8 });
    r.to({ ear: 1, oL: 1.1, oR: 1.1, gx: 6 * d });
    yield r.w8(500);
    coolAt = -1e9;
    yield* swagger(r, 1);
  },
};
CLIPS.scissors = function* (r) {
  const d = freeSide(r),
    edge = d > 0 ? r.U - 60 : 60,
    far = Math.abs(edge - r.m.x) > 620;
  r.to({ ear: 1, gx: 5 * d, oL: 1.15, oR: 1.15 });
  yield r.w8(400);
  const z = enter(r, new Scissors(r, far ? r.m.x + 330 * d : edge));
  z.gx = -5 * d;
  // Looks out from behind the panel first.
  z.up = -140;
  z.open = 4;
  yield slide(r, z, "up", -70, 420);
  yield r.w8(400);
  z.gx = 5 * d;
  yield r.w8(320);
  z.gx = -5 * d;
  yield r.w8(260);
  yield slide(r, z, "up", 46, 200, out);
  yield slide(r, z, "up", 0, 140, inn);
  S.land(0.6);
  r.to({ oL: 1.4, oR: 1.4, ear: 1.2, gx: 8 * d });
  yield* snip(r, z, 2, 110);
  const all = Object.keys(SCISSORS);
  lastScissors = all.includes(told.force) ? told.force : pick(all.filter((n) => n !== lastScissors));
  told.force = "";
  yield* stalk(r, z, r.m.x + { rock: 215, game: 124, flake: 142 }[lastScissors] * d, 160);
  yield* SCISSORS[lastScissors](r, z, d);
  yield r.w8(200);
};
