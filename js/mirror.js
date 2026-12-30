// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// A mirror, and somebody who likes what is in it. What the glass shows is no second drawing: it is Tab, painted once more and the
// other way round, with all that it wears, holds and does at that moment. So it is right for every outfit, and stays right.

// ---- how it looks ----

// All around the middle of its lower edge. The frame hangs between two posts, at PIVOT.
const PIVOT = -62,
  MIDDLE = -64, // of the glass
  GOLD = "#f3c65c",
  GOLD_RIM = "#a9742e",
  PANE = "M-21 -17.5H21Q27.5 -17.5 27.5 -24V-83C27.5 -100 15.5 -110.5 0 -110.5C-15.5 -110.5 -27.5 -100 -27.5 -83V-24Q-27.5 -17.5 -21 -17.5Z",
  FRAME = "M-26 -11H26Q34 -11 34 -19V-84C34 -104 19 -117 0 -117C-19 -117 -34 -104 -34 -84V-19Q-34 -11 -26 -11Z";
// Where a blow has hit it, and what is left between the cracks: [outline, how far it has slipped, how far it is turned].
const CRACKS = "M5 -68L-28 -47M5 -68L-17 -108M5 -68L24 -104M5 -68L29 -58M5 -68L-4 -16M-8.6 -59.4L-14 -80M12 -76L16 -61.4";
const SHARDS = [
  ["M5 -68L-30 -46V-120H-22Z", [-1.6, 1.2], -3],
  ["M5 -68L-22 -120H32Z", [0.6, -2], 2],
  ["M5 -68L32 -120H40V-54Z", [2, 0.6], 4],
  ["M5 -68L40 -54V-8H-5.6Z", [1.2, 2.2], -2.5],
  ["M5 -68L-5.6 -8H-40V-39Z", [-1.4, 1.6], 3],
];
// Two strips of sticking plaster: where each one goes, and how it is turned.
const TAPES = [[-8, -58, 34], [15, -76, -48]];
// How large somebody is in it who stands so far away. The eye of whoever looks is that far from the glass, and that high.
const FOCUS = 150,
  EYE = 58;
const smaller = (far) => FOCUS / (FOCUS + far);
// A heart, in one stroke. p: how much of it is there.
function heartLine(p) {
  let d = "";
  for (let i = 0, n = Math.ceil(26 * p); i <= n; i++) {
    const [x, y] = heartPoint(Math.min(p, i / 26));
    d += (i ? "L" : "M") + pt(x, -y);
  }
  return d;
}
// From the dip at its top down along one side, and up again along the other one.
function heartPoint(p) {
  const a = p * Math.PI * 2;
  return [9.4 * Math.sin(a) ** 3, 0.6 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
}

function drawMirror(g, a, r) {
  g.path("M-38 -8H38", "", GOLD_RIM, 6, 1);
  g.path("M-38 -8H38", "", "#dcab45", 3.2, 1);
  for (const s of [-1, 1]) {
    g.save();
    g.move(39 * s, 0);
    g.size(s, 1);
    g.path("M-10 0C-9.6 -5.6 -5 -8.4 0 -8.4C5 -8.4 8 -5.4 8.4 0H3.8C3.4 -2.4 2 -3.6 0 -3.6C-2.6 -3.6 -4.6 -2.4 -5.2 0Z", GOLD, GOLD_RIM, 1.5, 1);
    g.path("M-2.6 -8V-66Q-2.6 -67.6 -1 -67.6H1Q2.6 -67.6 2.6 -66V-8Z", GOLD, GOLD_RIM, 1.5, 1);
    g.oval(0, -70.4, 3.6, 3.6, GOLD, GOLD_RIM, 1.5, 1);
    g.restore();
  }
  const swing = a.sway * 0.3;
  g.save();
  g.turn(swing, 0, PIVOT);
  // A crown. Somebody has to say how it is.
  g.path("M-10 -114.6L-12.4 -125L-5.6 -120.4L0 -128.4L5.6 -120.4L12.4 -125L10 -114.6Z", "#ffd84d", GOLD_RIM, 1.5, 1);
  g.path(FRAME, GOLD, GOLD_RIM, 2, 1);
  g.path("M-30.8 -26V-84C-30.8 -101 -18 -113.6 -2 -113.8", "", "#ffedb8", 1.8, 0.95);
  g.oval(0, -116.4, 2.7, 2.7, "#ff7d9a", "#c2415f", 1, 1);
  if (a.split > 0.01)
    // Everybody in there has a face of their own now.
    for (const [d, [dx, dy], q] of SHARDS) {
      g.save();
      g.clip(PANE);
      g.clip(d);
      behindGlass(g, a, r, swing, dx * 1.6 * a.split, dy * 1.6 * a.split, q * 1.6 * a.split);
      g.restore();
    }
  else {
    g.save();
    g.clip(PANE);
    behindGlass(g, a, r, swing, 0, 0, 0);
    g.restore();
  }
  g.save();
  g.clip(PANE);
  onGlass(g, a, r);
  g.restore();
  g.path(PANE, "", GOLD_RIM, 1.5, 1);
  g.restore();
  // The frame turns on these.
  for (const s of [-1, 1]) g.oval(36 * s, PIVOT, 3, 3, "#ffe08a", GOLD_RIM, 1.4, 1);
}
// The room in the mirror. Whichever way the mirror hangs or lies: what is behind the glass stands upright.
function behindGlass(g, a, r, swing, dx, dy, q) {
  const late = night(),
    rot = a.rot + a.slipR,
    k = (rot * Math.PI) / 180,
    // From here on everything is as it is on the screen, seen from where the mirror stands.
    x = -MIDDLE * Math.sin(k),
    floor = a.alt + a.lifted();
  g.turn(-swing, 0, PIVOT);
  g.turn(-rot, 0, 0);
  if (q) {
    g.move(x + dx, floor - 60 + dy);
    g.turn(q, 0, 0);
    g.move(-x, 60 - floor);
  }
  g.path("M-400 -500H400V300H-400Z", late ? "#aebfe9" : "#e2edff", "", 0, 1);
  // Where the wall ends, a long way off.
  const line = floor - EYE * (1 - smaller(620));
  g.path(`M-400 ${f1(line)}H400V300H-400Z`, late ? "#96a9dc" : "#c8d8f7", "", 0, 1);
  g.path(`M-400 ${f1(line)}H400`, "", late ? "#8699d0" : "#b3c7ee", 1.4, 1);
  if (a.k < 0.3) return;
  const cx = a.x + x * a.k,
    home = r.m.x + r.inward,
    // Where somebody is in there who stands at that place, and how large: [x, where the floor is, size]. In front of the mirror one is
    // in the middle of it, and beside it, too. Whoever comes from further away comes in from that side.
    spot = (at) => {
      const size = smaller(Math.abs(at - cx));
      return [x + clamp((at - cx) * 0.1 - 9 * clamp((at - cx) / 60, -1, 1), -34, 34), floor - EYE * (1 - size), size];
    },
    mine = spot(home),
    here = r.asMenu ? 0 : clamp((640 - Math.abs(home - cx)) / 160, 0, 1) * (1 - easel.k) * (1 - a.hidden),
    list = [{ o: null, at: mine, up: -r.oy() - r.base, far: Math.abs(home - cx) }];
  for (const o of r.ghosts.length ? r.ghosts.concat(r.actors) : r.actors) {
    const at = o.x + r.inward * o.leans;
    if (o instanceof Mirror || o.unseen || Math.abs(at - cx) > 420 || (o.k !== undefined && o.k < 0.05)) continue;
    // What is close to Tab belongs to it: what it sits on is under it in there as well. And there is as much of that as of Tab.
    const near = clamp((120 - Math.abs(at - home)) / 40, 0, 1) * (o.keeps ? 0 : 1),
      own = near < 1 ? spot(at) : mine,
      place = own.map((v, i) => mix(v, i ? mine[i] : mine[0] - (at - home) * mine[2], near));
    if (near && here < 0.98) continue;
    for (const back of o.paintBack ? [true, false] : [o.back])
      list.push({ o, back, at: place, up: o.y - r.base, far: near > 0.5 ? list[0].far + (back ? 0.5 : -0.5) : Math.abs(at - cx) });
  }
  // Whatever is far away comes first.
  list.sort((p, s) => s.far - p.far);
  const was = veil;
  for (const { o, back, at, up } of list) {
    if (!o && here < 0.02) continue;
    const size = at[2] * (o ? 1 : 1 + a.grown);
    g.save();
    g.move(at[0], at[1]);
    g.size(-size, size);
    if (!o || o.keeps) g.oval(0, 0, 30, 4.4, late ? "#7387c4" : "#a9bfe8", "", 0, 0.75 * (o ? 1 : here) * clamp(1 - up / 90, 0, 1));
    // Nothing of it is below its floor. That is how it is out here, too.
    g.clip("M-900 -900H900V0H-900Z");
    g.move(0, -up);
    if (o) paintActor(r, g, o, back);
    else {
      if (here < 1) g.size(here, here);
      seenInGlass(g, a, r);
    }
    g.restore();
    veil = was;
    g.fade(was);
  }
}
// Tab, as the glass has it: now, or a moment ago, or as it likes.
function seenInGlass(g, a, r) {
  const real = r.v,
    turned = r.m.turn,
    shut = r.squeeze,
    late = a.lag > 0 && a.past.length ? a.past.find((q) => q.t >= r.time - a.lag) || a.past[a.past.length - 1] : null;
  g.move(-60, -110);
  g.lit(0);
  r.glass = true;
  try {
    let v = late ? late.v : real;
    if (late) r.m.turn = late.turn;
    if (a.will > 0.01) {
      v = Object.assign({}, v);
      for (const k in a.own) v[k] = mix(v[k], a.own[k], a.will);
      if (a.will > 0.5) r.squeeze = false;
    }
    r.v = v;
    r.paint(g);
  } finally {
    r.v = real;
    r.m.turn = turned;
    r.squeeze = shut;
    r.glass = false;
    g.vein("");
    g.lit(1);
  }
}
// What is on the glass, and what the light makes of it.
function onGlass(g, a, r) {
  const q = clamp((r.m.x - a.x) * 0.05, -9, 9);
  g.path(`M${f1(-30 + q)} -56L${f1(4 + q)} -114H${f1(13 + q)}L${f1(-30 + q)} -40Z`, WH, "", 0, 0.26);
  g.path(`M${f1(-30 + q)} -33L${f1(18 + q)} -114H${f1(21.5 + q)}L${f1(-30 + q)} -27Z`, WH, "", 0, 0.2);
  if (a.fog > 0.01) {
    // Breath. It is thickest in the middle.
    const haze = night() ? "#a9bae8" : "#c3d2f6",
      k = 0.6 + 0.4 * a.fog;
    for (const [w, h, o] of [[20.5, 18, 0.35], [18, 15.8, 0.45], [15, 13, 0.55]]) g.oval(a.fogAt[0], a.fogAt[1], w * k, h * k, haze, "", 0, o * a.fog);
    if (a.heart > 0.01) {
      g.save();
      g.move(...a.fogAt);
      // Where the finger has been one can see through it again.
      g.path(heartLine(a.heart), "", "#8ba5e6", 4.6, 0.7 * a.fog);
      g.path(heartLine(a.heart), "", WH, 2.8, a.fog);
      g.restore();
    }
  }
  for (const m of a.marks) {
    g.save();
    g.move(m.x, m.y);
    if (m.kiss) {
      g.size(m.k, m.k);
      g.path("M0 5.4C-8.4 0 -5 -6.6 0 -2.6C5 -6.6 8.4 0 0 5.4Z", "#ff7d9a", "", 0, 0.62);
      g.path("M-2.6 -1.2L-1.6 1.6M2.6 -1.2L1.6 1.6", "", "#ffd3dd", 1, 0.7);
    } else if (m.dust) {
      g.turn(m.a, 0, 0);
      g.size(m.k, m.k);
      g.path("M-13 1Q-14 -9 -4 -9Q3 -14 10 -7Q17 -2 11 5Q6 12 -3 9Q-12 9 -13 1Z", "#8d99bf", "", 0, 0.42);
      g.path("M-8 -2H-7.9M-1 -5H-0.9M6 -3H6.1M-4 4H-3.9M3 3H3.1", "", "#6f7ba6", 1.7, 0.55);
    } else {
      // A thumb.
      g.turn(m.a, 0, 0);
      g.size(m.k, m.k);
      g.oval(0, 0, 4.4, 5.6, "#8ea6dd", "", 0, 0.3);
      g.path("M-2.8 2.4Q-3 -3.6 0 -3.6Q3 -3.6 2.8 2.4M-1.2 3Q-1.4 -1.6 0 -1.6Q1.4 -1.6 1.2 3", "", "#6f88c8", 0.9, 0.75);
    }
    g.restore();
  }
  if (a.crack > 0.01) {
    const p = a.crack * mix(1, 0.6, a.tape / 2);
    g.path(CRACKS, "", "#5b6c9e", 2.1, 0.5 * p);
    g.path(CRACKS, "", WH, 1.2, 0.95 * p);
  }
  if (a.tape > 0.01)
    for (const [i, [x, y, q]] of TAPES.entries()) {
      const k = clamp(a.tape - i, 0, 1);
      if (k < 0.02) continue;
      g.save();
      g.move(x, y);
      g.turn(q, 0, 0);
      g.size(k, 0.5 + 0.5 * k);
      g.path("M-11 -4.4H11Q13.4 -4.4 13.4 0Q13.4 4.4 11 4.4H-11Q-13.4 4.4 -13.4 0Q-13.4 -4.4 -11 -4.4Z", "#f6d3ac", "#c99a6a", 1, 1);
      g.path("M-4.4 -4.2H4.4V4.2H-4.4Z", "#fdeedd", "", 0, 1);
      g.path("M-8 -1.6H-7.8M-8 1.6H-7.8M8 -1.6H7.8M8 1.6H7.8", "", "#c99a6a", 1.2, 0.8);
      g.restore();
    }
  if (a.glint > 0 && a.glint < 1) {
    const x = mix(-70, 60, a.glint);
    g.path(`M${f1(x)} -14L${f1(x + 26)} -114H${f1(x + 42)}L${f1(x + 16)} -14Z`, WH, "", 0, 0.7);
  }
}

// ---- the thing itself ----

// a: the mirror, if there is one. at: when it looks into it again. seen: what it has done there lately. role, way: what it has already
// shown of its clothes, and of itself. spied: when somebody has caught it at that.
const vanity = { a: null, at: 0, seen: [], role: "", way: "", spied: -1e9 };
// Its own one, if it stands somewhere.
function mirrorOf(r) {
  const a = vanity.a;
  return a && !a.gone && !a.leaving && !a.folds && r.actors.includes(a) ? a : null;
}
// It is gone. It takes a while until it has another one.
function noMirror() {
  vanity.a = null;
  vanity.at = Clock.now + rnd(20, 45) * 60000 * brisk;
}
class Mirror extends Keepsake {
  constructor(r, x) {
    super(r, x, [50, 10, 50, 134], drawMirror, { k: 0.4, crack: 0, split: 0, tape: 0, fog: 0, fogAt: [-8, -66], heart: 0, marks: [], glint: 0, lag: 0, late: 0, past: [], own: {}, will: 0, grown: 0, hidden: 0, visits: 0, plan: 2, taps: [] });
    this.speed = { k: 6, x: 5, fog: 3.2, split: 9, will: 16, grown: 6, hidden: 11 };
  }
  body() {
    return [40, 118];
  }
  get broken() {
    return !!this.fell || (this.crack > 0.5 && this.tape < 1.5);
  }
  // Where that is on the glass. null: beside it.
  onIt(x, y) {
    const k = (-this.rot * Math.PI) / 180,
      dx = (x - this.x) / this.k,
      dy = -(y - this.y) / this.k,
      u = dx * Math.cos(k) - dy * Math.sin(k),
      v = dx * Math.sin(k) + dy * Math.cos(k);
    return Math.abs(u) < 24 && v < -22 && v > -105 && Math.hypot(u, Math.min(0, v + 83)) < 24 ? [u, v] : null;
  }
  // A finger on it. That does not come off by itself.
  poked(d, x, y) {
    const at = x === undefined ? null : this.onIt(x, y);
    this.isLeft();
    this.nudge(26 * d);
    if (!at || this.broken) return "";
    if (this.fog > 0.3) return "";
    this.marks = this.marks.concat({ x: at[0], y: at[1], k: 1, a: rnd(-25, 25) }).slice(-6);
    this.taps = this.taps.filter((t) => Clock.now - t < 9000).concat(Clock.now);
    // Somebody in there has felt that.
    if (!this.busyWith) this.acts({ oL: 0, oR: 0, c: -1, bl: 0.6 }, 700);
    return "wipes";
  }
  // The other one does something by itself for a moment.
  acts(own, ms) {
    this.own = own;
    this.wants({ will: 1 });
    this.till = Clock.now + ms;
  }
  // Whoever points at it is looked at, and only from in there. true: it was not looking there yet.
  over(x, y) {
    this.isLeft();
    if (this.lag || this.broken || this.hidden > 0.1 || this.busyWith) return false;
    const u = clamp((x - this.x) / 5, -8, 8),
      v = clamp((this.y + 62 - y) / 8, -6, 6),
      was = this.own;
    this.acts({ gx: -u, gy: v, oL: 1.1, oR: 1.1, lid: 1, b: -u * 0.5 }, 1100);
    return was.gx === undefined || Math.abs(was.gx + u) + Math.abs(was.gy - v) > 0.4 || this.will < 1;
  }
  shaken(v) {
    this.sway += (clamp(-v * 0.05, -30, 30) - this.sway) * 0.2;
  }
  // It is made of glass, after all.
  breaks() {
    if (this.crack && this.tape < 1.5) return;
    this.crack = this.split = 1;
    this.tape = this.fog = this.heart = 0;
    this.marks = [];
    this.plain();
    S.crush();
    this.r.burst("bit", 9, () => off(this.r, this, rnd(-22, 22) + 40 * this.fell, this.fell ? 8 : rnd(40, 96), { vx: rnd(-130, 130), vy: rnd(-190, -20), g: 640, vr: rnd(-500, 500), col: pick(["#dce9ff", "#ffffff", "#b9cdf6"]), s: rnd(0.8, 1.6), life: rnd(0.5, 0.9) }));
  }
  // Whoever was busy with it does something else by now, and it has not noticed that yet.
  stirs() {
    return this.show !== undefined && this.show !== this.r.tok;
  }
  isLeft() {
    if (!this.stirs()) return;
    this.show = undefined;
    this.plain();
  }
  // Only a mirror again, whatever somebody has just been doing in front of it.
  plain() {
    this.late = 0;
    this.busyWith = false;
    this.wants({ will: 0, grown: 0, hidden: 0, fog: 0 });
  }
  lands(v) {
    this.nudge(rnd(-1, 1) * v * 0.08);
    if (v > 620 && !this.fell) this.roll = (Math.sign(this.su) || pick([-1, 1])) * 620;
  }
  spilt() {
    this.breaks();
    mishap(this);
  }
  struck(d, v) {
    // A paper ball does not weigh much. But glass is glass.
    if (touch.by === "ball" && !this.fell) {
      this.nudge(d * v * 0.12);
      if (v > 900) {
        this.breaks();
        mishap(this);
      }
      return true;
    }
    return super.struck(d, v);
  }
  lives(dt, r) {
    this.isLeft();
    if (this.till && Clock.now > this.till) {
      this.till = 0;
      this.wants({ will: 0 });
    }
    // It does not jump back in time. It gets slower for a while, and catches up afterwards.
    if (this.lag < this.late) this.lag = Math.min(this.late, this.lag + dt * 0.88);
    else if (this.lag > this.late) this.lag = Math.max(this.late, this.lag - dt * 2.4);
    if (this.lag > 0) {
      this.past.push({ t: r.time, v: Object.assign({}, r.v), turn: r.m.turn });
      while (this.past.length > 2 && this.past[1].t < r.time - this.lag) this.past.shift();
    } else if (this.past.length) this.past = [];
    let busy = this.lag > 0 || !!this.till;
    if (this.glint > 0) {
      this.glint = this.glint >= 1 ? 0 : Math.min(1, this.glint + dt * 1.7);
      busy = true;
    }
    if (this.marks.some((q) => q.wiped)) {
      for (const q of this.marks) if (q.wiped) q.k = Math.max(0, q.k - dt * 3.6);
      this.marks = this.marks.filter((q) => q.k > 0.02);
      busy = true;
    }
    if (this.fog < 0.02 && !this.goal.fog) this.heart = 0;
    // What is in it moves whenever Tab does, and then all of it is painted anyway.
    return busy;
  }
}

// ---- getting there ----

const NEAR = 88, // from its middle to the middle of the glass
  WIPE = [2, -5]; // it wipes with the tip of its corner itself
const sideOf = (r, m) => Math.sign(m.x - r.m.x) || 1;
// Where one can stand in front of it without having to lean away from the side of the screen.
const roomy = (r) => (r.U > 420 ? [ELBOW, r.U - ELBOW] : [46, r.U - 46]);
// Where there is room for it and for somebody in front of it: not far, and rather on its right, where its corner is.
function placeForGlass(r) {
  let best = null;
  const taken = keepsakes(r).filter((a) => !(a instanceof Mirror) && !a.on),
    [lo, hi] = roomy(r);
  for (const d of [1, -1])
    for (let q = 0; q <= r.U; q += 14)
      for (const s of q ? [-1, 1] : [1]) {
        const at = r.m.x + q * s,
          x = at + NEAR * d;
        if (at < lo || at > hi || x < 50 || x > r.U - 50) continue;
        if (taken.some((a) => Math.abs(a.x - x) < 50 + a.body()[0])) continue;
        // It does not like to stand in front of its other things either.
        const cost = q + (d < 0 ? 70 : 0) + (taken.some((a) => Math.abs(a.x - at) < 30 + a.body()[0]) ? 90 : 0);
        if (best && best.cost <= cost) continue;
        best = { at, x, d, cost };
      }
  return best;
}
// Goes there. Where there is none yet it has one behind it, like everything else. null: there is no room, or somebody has it.
function* toTheGlass(r, plain) {
  let m = mirrorOf(r);
  if (m && (m.hand || m.loose)) return null;
  if (m && m.broken) yield* repairs(r, m);
  if (m && m.on && !(yield* bringsDown(r, m))) return null;
  if (m) {
    if (m.gone) return null;
    // Rather on its left: then the corner is next to the glass.
    const [lo, hi] = roomy(r),
      s = m.x - NEAR >= lo ? 1 : m.x + NEAR <= hi ? -1 : m.x > r.U / 2 ? 1 : -1,
      x = clamp(m.x - NEAR * s, 46, r.U - 46);
    if (Math.abs(x - r.m.x) > 6) {
      // The further away it is, the more of a hurry it is in.
      const more = clamp((Math.abs(x - r.m.x) - 200) / 500, 0, 1);
      r.to({ ear: 1, gx: 6 * Math.sign(x - r.m.x) });
      yield r.w8(260);
      yield* walks(r, x, { v: 76 + 74 * more, rate: 10 + 6 * more });
    }
    return m.gone ? null : m;
  }
  const p = placeForGlass(r);
  if (!p) return null;
  if (Math.abs(p.at - r.m.x) > 6) yield* walks(r, p.at, { v: 84, rate: 11 });
  yield* rummages(r, 3);
  m = new Mirror(r, r.m.x);
  vanity.a = m;
  // Nobody has looked into it for a while.
  if (!plain) m.marks = [[-13, -42, 20], [1, -68, -30], [-10, -92, 80]].map(([x, y, a]) => ({ x, y, a, k: 1, dust: true }));
  m.wants({ x: p.x, k: 1 });
  m.place = p.x;
  enter(r, m);
  S.glide();
  yield r.w8(620);
  yield* turnsBack(r);
  // It hangs a little askew.
  m.nudge(20 * p.d);
  r.to({ gx: 7 * p.d, gy: -2, b: 5 * p.d, ear: 0.9 }, 0.7);
  yield r.w8(420);
  return m.gone ? null : m;
}
// To so far away from its middle.
function* closer(r, m, far, o = {}) {
  const x = clamp(m.x - sideOf(r, m) * far, 46, r.U - 46);
  if (Math.abs(x - r.m.x) > 4) yield go(r, x, Object.assign({ v: 66, rate: 9, gx: 6 * sideOf(r, m) }, o));
}
// Whether one can go on with it.
const stands = (m) => !m.gone && !m.folds && !m.leaving && !m.hand && !m.loose && !m.broken;
function shines(r, m, n = 3) {
  m.glint = 0.001;
  m.busy = 0.5;
  r.burst("twinkle", n, (i) => off(r, m, [-20, 16, -4, 22, -14][i % 5], [92, 64, 108, 98, 50][i % 5], { vy: 0, s: rnd(0.7, 1), life: rnd(0.6, 0.9) }));
}
// With its corner on the glass, where something is, round and round, until nothing is left of it.
function* polishes(r, m) {
  yield* closer(r, m, 66);
  const d = sideOf(r, m),
    // From below up, and the ones that are nearest first.
    spots = m.marks.slice().sort((a, b) => (a.x - b.x) * d).map((q) => ({ x: q.x, y: q.y, q }));
  if (m.fog > 0.1) spots.push({ x: m.fogAt[0], y: m.fogAt[1], fog: true });
  for (const [n, s] of spots.entries()) {
    const turns = s.fog ? 9 : n ? 5 : 7;
    for (let i = 0; i < turns; i++) {
      if (!stands(m)) return;
      const a = i * 1.75,
        w = s.fog ? 11 : 6;
      if (d > 0) reaches(r, m.x + clamp(s.x, -24, 2) + w * Math.cos(a), m.y - s.y + w * Math.sin(a), WIPE, 1.4);
      // On that side it has no corner. It takes its shoulder.
      else r.to({ b: -15 + 4 * Math.cos(a), sy: 1.02 + 0.06 * Math.sin(a), ax: -9 + 3 * Math.cos(a), ay: -4 + 5 * Math.sin(a), ear: 0.7 }, 1.2);
      r.to({ gx: 7 * d, gy: clamp((-60 - s.y) / 9, -4, 5), oL: 0.7, oR: 0.7, brow: 0.2 });
      if (i === 2 && s.q) s.q.wiped = true;
      if (s.fog) {
        m.goal.fog = Math.max(0, 1 - (i + 2) / turns) * 0.8;
        m.busy = 0.3;
      }
      if (i % 2) S.pat();
      yield r.w8(125);
    }
  }
  m.wants({ fog: 0 });
  r.to({ ex: 0, ey: 0, ax: 0, ay: 0, b: 0, sy: 1, oL: 1, oR: 1, brow: 0 }, 0.7);
  yield r.w8(300);
}

// ---- what one does in front of it ----

// How it looks with that on, or thinks that it does.
const TRIES = {
  cowboy: (d) => ({ oL: 0.5, oR: 0.5, brow: 0.6, b: -5 * d, t: -3 * d }),
  pirate: (d) => (d > 0 ? { oR: 0, oL: 1.1, brow: 0.5, b: 8 * d } : { oL: 0, oR: 1.1, brow: 0.5, b: 8 * d }),
  wizard: () => ({ oL: 1.35, oR: 1.35, gy: -6, sy: 1.08, ex: 8, ey: -10 }),
  toque: () => ({ oL: 0, oR: 0, c: -1, ex: -18, ey: 18 }),
  tweed: (d) => ({ oL: 0.55, oR: 1.2, brow: 0.3, b: 10 * d }),
  party: () => ({ oL: 0, oR: 0, c: -1, sy: 1.08, ear: 1.2 }),
  flower: () => ({ oL: 0, oR: 0, c: 0.5, bl: 0.9, t: 6 }),
  bow: (d) => ({ oL: 1.1, oR: 1.1, bl: 0.8, b: 6 * d, t: 4 * d }),
  cap: () => ({ oL: 0.55, oR: 0.55, brow: -0.5, sy: 0.93, b: 6 }),
  antenna: () => ({ oL: 1.4, oR: 1.4, gy: -6, sy: 1.04 }),
};

// r, the mirror, and on which side of Tab it stands.
const VAIN = {
  // From the left. From the right. It can not decide which side is the better one.
  *profiles(r, m, d) {
    r.to({ gx: 5 * d, gy: -1, b: 7 * d, t: 3 * d, ear: 1.05, oL: 0.85, oR: 0.85, sy: 1.04 }, 0.5);
    r.tw("turn", 0.2, 420);
    yield r.w8(900);
    r.to({ gx: 8 * d, gy: -3, b: -8 * d, t: -5 * d, ear: 0.55, sy: 1.06 }, 0.5);
    yield r.w8(1050);
    r.tw("turn", 0, 380);
    r.to({ b: 4 * d, t: 0, brow: 0.35, oL: 0.65, oR: 1.05 }, 0.6);
    yield r.w8(700);
    glad(r, { b: 0, ear: 1, bl: 0.35, gx: 5 * d });
    yield* nods(r, 1);
    yield r.w8(450);
  },
  // Its corner is its hair. Up? Down? To the side?
  *corner(r, m, d) {
    const styles = [
      { ear: 1.35, ex: -4, ey: -14 },
      { ear: -0.7, ex: 0, ey: 2 },
      { ear: 0.75, ex: 14, ey: 8 },
      { ear: 0.55, ex: -10, ey: -8 },
    ].sort(() => Math.random() - 0.5);
    for (const [i, s] of styles.slice(0, 3).entries()) {
      // One shake of the head, and it is somewhere else.
      r.kick({ b: i % 2 ? 90 : -90, ear: i % 2 ? 9 : -9 });
      r.to(Object.assign({ gx: 7 * d, gy: -2, sy: 1.02, b: 4 * d, brow: 0, oL: 1.1, oR: 1.1 }, s), 0.9);
      yield r.w8(720);
      if (i < 2) {
        r.to({ brow: -0.5, oL: 0.6, oR: 0.6, b: -3 * d });
        yield r.w8(520);
        yield* shakesHead(r, 2);
      }
    }
    // That is it.
    r.to({ brow: 0.3, oL: 0.8, oR: 1.1, sy: 1.06 });
    if (r.tip) r.fx("twinkle", { x: 60 + r.tip[0] - r.m.x - r.inward, y: 110 - (r.tip[1] - r.fl), vy: 0, s: 1, life: 0.9 });
    yield r.w8(520);
    glad(r, { bl: 0.4 });
    yield r.w8(800);
  },
  // One eye. And the other one does the same, at the same time. They understand each other.
  *wink(r, m, d) {
    r.to({ gx: 7 * d, gy: -1, b: 7 * d, ear: 1, oL: 0.8, oR: 0.8 }, 0.6);
    yield r.w8(600);
    r.to(d > 0 ? { oR: 0, c: -0.4, oL: 1.15 } : { oL: 0, c: -0.4, oR: 1.15 });
    r.to({ ex: 13, ey: -5, t: 3 * d }, 1.3);
    r.kick({ ear: 5 });
    shines(r, m, 2);
    yield r.w8(620);
    r.to({ oL: 1, oR: 1, ex: 0, ey: 0, t: 0 }, 0.8);
    yield r.w8(380);
    r.to(d > 0 ? { oR: 0, c: -0.4 } : { oL: 0, c: -0.4 });
    r.to({ ex: 13, ey: -5, b: 10 * d }, 1.3);
    yield r.w8(420);
    r.to({ oL: 1, oR: 1, ex: 0, ey: 0, b: 2 * d, brow: 0 }, 0.8);
    yield r.w8(300);
  },
  // What does one look like from behind? One never knows.
  *behind(r, m, d) {
    r.to({ gx: 6 * d, oL: 0.8, oR: 0.8, ear: 0.7 });
    yield r.w8(350);
    yield turn(r, 1, 420);
    r.to({ sy: 1.03, b: 5 * d }, 0.6);
    yield r.w8(320);
    for (let i = 0; i < 4; i++) {
      r.kick({ bum: i % 2 ? 74 : -74 });
      yield r.w8(210);
    }
    // Over its shoulder.
    r.to({ gx: 7 * d, gy: 2, oL: 1.1, oR: 1.1 });
    yield turn(r, 0.64, 380);
    yield r.w8(820);
    r.kick({ ear: 6 });
    r.to({ oL: 0, oR: 0, c: -1, bl: 0.5 });
    yield r.w8(650);
    yield turn(r, 2, 480);
    r.m.turn = 0;
    glad(r, { b: 0, gx: 4 * d, bl: 0.5 });
    r.jump(130);
    yield r.w8(620);
  },
  // It holds its breath. One can not do that for long.
  *flex(r, m, d) {
    r.to({ sy: 0.9, ear: 0.3, gx: 6 * d }, 0.6);
    yield r.w8(320);
    r.squeeze = false;
    r.to({ sy: 1.17, lx: -8, rx: 8, ax: -6, ay: -8, ear: 1.25, ex: 6, ey: -6, brow: 0.8, oL: 0.75, oR: 0.75, b: 3 * d }, 0.9);
    yield r.w8(380);
    for (let i = 0; i < 9; i++) {
      r.kick({ sy: i % 2 ? 0.5 : -0.5, b: i % 2 ? 9 : -9 });
      if (i === 4) shines(r, m, 3);
      yield r.w8(85);
    }
    // Out with it.
    r.fx("puff", { x: 60 + 40 * d, y: 52, vx: 40 * d, vy: -12, drag: 1.5, s: 1.2, grow: 0.4, life: 0.8 });
    r.to({ sy: 0.84, lx: 0, rx: 0, ax: 0, ay: 0, ex: 0, ey: 0, ear: -0.2, brow: 0, oL: 0.5, oR: 0.5 }, 0.7);
    yield r.w8(620);
    r.to({ sy: 1, oL: 1, oR: 1, ear: 0.6, b: 0 }, 0.6);
    yield r.w8(300);
  },
  // The other way round it goes away first, to be able to come back.
  *catwalk(r, m, d) {
    const home = r.m.x,
      far = clamp(home - 150 * d, 50, r.U - 50);
    if (Math.abs(far - home) < 70) return yield* VAIN.profiles(r, m, d);
    yield go(r, far, { v: 92, rate: 11 });
    r.to({ gx: -3 * d, sy: 1.05, oL: 0.55, oR: 0.55, ear: 1.1, brow: 0 }, 0.7);
    yield r.w8(520);
    // Over its shoulder, and off.
    r.to({ gx: 8 * d, b: -5 * d });
    yield r.w8(520);
    yield go(r, home, { v: 74, rate: 7.4, lean: 9, ear: 1.15, sy: 1.06, oL: 0.55, oR: 0.55, brow: 0 });
    // Hip.
    r.to({ gx: 6 * d, b: 11 * d, t: -4 * d, [d > 0 ? "rx" : "lx"]: 9 * d, sy: 1.08, ear: 1.2, oL: 0.6, oR: 0.6 }, 1.1);
    yield r.w8(240);
    shines(r, m, 5);
    yield r.w8(950);
    r.to({ b: 0, t: 0, lx: 0, rx: 0, sy: 1, oL: 1, oR: 1, brow: 0, ear: 0.8 }, 0.6);
    yield r.w8(380);
  },
  // Who are you looking at?
  *talk(r, m, d) {
    r.to({ gx: 7 * d, brow: 0.55, oL: 0.65, oR: 0.65, b: 4 * d, ear: 1 });
    yield r.w8(520);
    for (let i = 0; i < 2; i++) {
      // Me?
      r.to({ ex: -26, ey: 26, b: -5 * d, gx: 5 * d }, 1);
      yield r.w8(460);
      // You?
      r.to({ ex: d > 0 ? 14 : -4, ey: 4, b: 9 * d, gx: 8 * d }, 1.2);
      yield r.w8(420);
      // It turns away as if that were that. And back!
      r.to({ ex: 0, ey: 0, b: -4 * d, gx: -7 * d, oL: 0.8, oR: 0.8 });
      yield r.w8(i ? 760 : 520);
      r.kick({ ear: 7, b: 60 * d });
      r.to({ gx: 8 * d, b: 11 * d, oL: 0.6, oR: 0.6, brow: 0.75, sy: 1.06 }, 1.5);
      yield r.w8(620);
    }
    // Nobody can keep a straight face at that.
    r.to({ brow: 0, b: 3 * d, sy: 1 });
    glad(r, { ear: 1 });
    for (let i = 0; i < 6; i++) {
      laughs(r, { s: rnd(0.75, 0.9) });
      r.kick({ b: i % 2 ? 80 : -80 });
      yield r.w8(140);
    }
    yield r.w8(400);
  },
  // Breathes on it, and paints a heart into that.
  *breath(r, m, d) {
    if (d < 0) return yield* VAIN.wink(r, m, d);
    yield* closer(r, m, 68);
    m.fogAt = [-9, -64];
    r.to({ sy: 1.09, b: -4, ear: 1, oL: 1, oR: 1, gx: 6 }, 0.6);
    yield r.w8(480);
    r.to({ sy: 0.94, b: 12, oL: 0.35, oR: 0.35 }, 0.7);
    r.fx("steam", { x: 104, y: 58, vx: 16, vy: -4, s: 0.7, life: 0.8 });
    m.wants({ fog: 1 });
    yield r.w8(760);
    r.to({ sy: 1, oL: 0.85, oR: 0.85 });
    const [x0, y0] = heartPoint(0);
    reaches(r, m.x + m.fogAt[0] + x0, m.y - m.fogAt[1] + y0, WIPE);
    yield r.w8(420);
    yield r.fn("heart", 1500, (p) => {
      if (!stands(m)) return;
      m.heart = p;
      m.busy = 0.2;
      const [x, y] = heartPoint(p);
      reaches(r, m.x + m.fogAt[0] + x, m.y - m.fogAt[1] + y, WIPE, 1.6);
      r.to({ gx: 7, gy: clamp(-y / 4, -4, 5), oL: 0.8, oR: 0.8 });
    }, lin);
    r.to({ ex: 0, ey: 0, b: -4, sy: 1.02 }, 0.6);
    yield r.w8(420);
    glad(r, { bl: 0.7 });
    m.acts({ oL: 0, oR: 0, c: -1, bl: 1 }, 1100);
    yield r.w8(1100);
    r.to({ oL: 1, oR: 1, bl: 0.2 });
    yield r.w8(250);
    if (!stands(m)) return;
    yield* polishes(r, m);
    if (!stands(m)) return;
    shines(r, m, 2);
    yield* closer(r, m, NEAR, { v: 50 });
  },
  // Nobody has seen that. Except for one.
  *kiss(r, m, d) {
    yield* looksAround(r, 330);
    yield* closer(r, m, 62, { v: 46, rate: 7 });
    r.to({ b: 6 * d, oL: 0, oR: 0, c: 0.4, ear: 0.5, gx: 4 * d }, 0.5);
    yield r.w8(420);
    r.to({ b: 17 * d, sy: 1.02 }, 0.6);
    yield r.w8(430);
    if (!stands(m)) return;
    m.marks = m.marks.concat({ x: -19 * d, y: -58, k: 1, kiss: true }).slice(-7);
    m.busy = 0.3;
    S.pat();
    r.fx("heart", { x: 60 + 44 * d, y: 34, vy: -26, sway: 5, s: 0.7, life: 1.2 });
    yield r.w8(260);
    r.to({ b: -4 * d, oL: 1.1, oR: 1.1, bl: 1, sy: 0.98 }, 0.6);
    yield* closer(r, m, NEAR, { v: 52, bl: 1 });
    r.to({ gx: -6 * d, gy: -5, bl: 0.9 });
    yield r.w8(850);
    r.to({ gx: 6 * d, gy: 0 });
    yield r.w8(520);
    r.to({ bl: 0.3 });
  },
  // Does it do everything that one does? Really everything?
  *other(r, m, d) {
    m.busyWith = true;
    r.to({ gx: 7 * d, ex: 9, ey: -12, ear: 1.15, b: 2 * d });
    yield r.w8(520);
    r.to({ ex: 0, ey: 0, ear: 0.8 });
    yield r.w8(420);
    // It looks away. The other one does not. It has seen that you are there.
    r.to({ gx: -7 * d, gy: -2, b: -4 * d, ear: 0.6, oL: 1, oR: 1 }, 0.7);
    m.own = { gx: 0, gy: 1, b: 0, t: 0, oL: 1.1, oR: 1.1, lid: 1, ear: 1 };
    m.wants({ will: 1 });
    yield r.w8(900);
    m.own = Object.assign({}, m.own, d > 0 ? { oL: 0, c: -0.5 } : { oR: 0, c: -0.5 });
    yield r.w8(520);
    m.own = Object.assign({}, m.own, { oL: 1.1, oR: 1.1 });
    yield r.w8(260);
    // Was there something?
    m.will = m.goal.will = 0;
    r.kick({ ear: 8 });
    r.to({ gx: 8 * d, gy: 0, b: 7 * d, oL: 1.35, oR: 1.35 }, 1.5);
    yield r.w8(700);
    r.to({ oL: 0.55, oR: 0.55, brow: 0.55, b: 11 * d, sy: 0.97 }, 0.6);
    yield r.w8(850);
    // Left, right, left. It can not be caught like that. Faster!
    for (const [i, s] of [1, -1, 1].entries()) {
      r.to({ b: 11 * s, t: 4 * s, brow: 0.3 }, 1.2);
      yield r.w8(300 - i * 40);
    }
    r.to({ b: 0, t: 0 });
    yield r.w8(330);
    if (!stands(m)) return;
    m.late = 0.34;
    m.busy = 0.3;
    for (const s of [-1, 1, -1, 1]) {
      r.to({ b: 13 * s, t: 5 * s, ex: 6 * s, ey: -8, ear: 1.1 }, 1.4);
      yield r.w8(170);
    }
    r.to({ b: 0, t: 0, ex: 0, ey: 0, ear: 0.9 }, 1.4);
    yield r.w8(120);
    // Ha!
    startled(r, { gx: 8 * d, gy: 0, sy: 1.08 });
    yield r.w8(950);
    m.late = 0;
    // They look at each other for a long time. Who laughs first?
    r.to({ oL: 0.6, oR: 0.6, brow: 0.5, b: 13 * d, sy: 0.96 }, 0.5);
    yield r.w8(1100);
    m.own = { oL: 0, oR: 0, c: -1, brow: 0, bl: 0.7, b: -5, sy: 1.05 };
    m.wants({ will: 1 });
    yield r.w8(620);
    r.to({ brow: 0, b: -4 * d });
    glad(r, { bl: 0.5 });
    m.wants({ will: 0 });
    for (let i = 0; i < 6; i++) {
      laughs(r, { s: rnd(0.75, 0.9) });
      r.kick({ b: i % 2 ? 80 : -80, sy: 0.6 });
      yield r.w8(140);
    }
    yield r.w8(400);
    m.busyWith = false;
  },
  // Whose is this? And this? It has more hats than one would think.
  *hats(r, m, d) {
    if (!["none", "season"].includes(dressed.name) || hatNow(r)) return yield* VAIN.corner(r, m, d);
    const kinds = Object.keys(TRIES).sort(() => Math.random() - 0.5).slice(0, 3);
    for (const [i, k] of kinds.entries()) {
      // Takes it from behind its back.
      r.to({ ex: -30, ey: -4, ear: 1.05, sy: 0.95, gx: 4 * d, gy: -4 });
      yield r.w8(230);
      r.tryOn = k;
      r.kick({ sy: -1.6 });
      yield r.w8(270);
      r.to({ ex: 0, ey: 0, sy: 1.03, gx: 7 * d, gy: -3 });
      yield r.w8(320);
      r.to(Object.assign({ gx: 7 * d }, TRIES[k](d)), 0.8);
      yield r.w8(1150);
      if (i < 2) {
        r.to({ brow: 0, b: 0, t: 0, oL: 0.9, oR: 0.9, c: 0.5, bl: 0 });
        yield* shakesHead(r, 2);
      }
    }
    // It is most beautiful without.
    r.to({ brow: 0, b: 0, t: 0, oL: 0.7, oR: 0.7, c: 0.5, bl: 0 });
    yield r.w8(320);
    r.to({ ex: -28, ey: -6 });
    yield r.w8(200);
    r.tryOn = "";
    r.to({ ex: 0, ey: 0, ear: 1.1, oL: 1.05, oR: 1.05 });
    yield r.w8(520);
    glad(r, { bl: 0.45 });
    yield r.w8(750);
  },
};
// What only one of them does.
const OWN_WAY = {
  // It sits down first. Beauty is tiring.
  *lazy(r, m, d) {
    yield* closer(r, m, 76, { v: 44, rate: 6 });
    r.to({ sy: 1.04, oL: 0.6, oR: 0.6 }, 0.4);
    yield r.w8(520);
    r.to({ sy: 0.86, lx: -8, rx: 8, b: 9 * d, gx: 6 * d, gy: -1, ear: 0.2, oL: 0.75, oR: 0.75 }, 0.4);
    yield r.w8(1500);
    glad(r, { c: -0.7, bl: 0.3 });
    yield r.w8(1100);
    // With its head against the glass. The other one holds it.
    r.to({ b: 17 * d, t: 2 * d, sy: 0.88, oL: 0.35, oR: 0.35, c: 0.8 }, 0.3);
    yield r.w8(900);
    r.to({ oL: 0, oR: 0, ear: -0.5 }, 0.3);
    yield r.w8(700);
    for (let i = 0; i < 2; i++) {
      zzz(r, 0.6 + i * 0.25);
      yield r.w8(760);
    }
    startled(r, { gx: 6 * d, b: 3 * d, ear: 0.7, sy: 1.02, lx: 0, rx: 0 });
    yield r.w8(520);
    r.to({ oL: 0.8, oR: 0.8, gx: -5 * d, b: 0, t: 0 }, 0.6);
    yield r.w8(520);
    r.to({ gx: 6 * d });
    yield r.w8(380);
  },
  // There has to be somebody behind that.
  *curious(r, m, d) {
    r.to({ gx: 7 * d, b: 12 * d, oL: 1.3, oR: 1.1, sy: 0.96 }, 0.6);
    yield r.w8(900);
    const home = r.m.x,
      over = m.x + NEAR * d,
      free = over > 46 && over < r.U - 46 && !keepsakes(r).some((a) => a !== m && !a.on && Math.abs(a.x - over) < 60);
    if (!free) {
      // Round the edge, as far as it goes.
      yield* closer(r, m, 58);
      r.to({ b: 19 * d, gx: 8 * d, sy: 1.04, oL: 1.4, oR: 1.2 }, 0.6);
      yield r.w8(1000);
      r.to({ b: 0, gx: -4 * d, oL: 0.8, oR: 1.2, t: 5 }, 0.6);
      yield r.w8(700);
      return yield* closer(r, m, NEAR);
    }
    for (let i = 0; i < 2; i++) {
      const s = i ? d : -d,
        x = i ? home : over;
      yield go(r, x, { v: i ? 190 : 104, rate: i ? 18 : 12, ear: 1 });
      if (!stands(m)) return;
      // There it is again!
      startled(r, { gx: 8 * s, b: 6 * s });
      yield r.w8(i ? 620 : 950);
      r.to({ oL: 0.6, oR: 1.15, b: 13 * s, brow: 0.3 }, 0.6);
      yield r.w8(i ? 500 : 750);
    }
    // It is quick, that one.
    r.to({ gx: 0, gy: -5, t: 6, b: 0, oL: 0.9, oR: 0.9, brow: 0 }, 0.6);
    yield r.w8(900);
    r.to({ t: 0, gx: 7 * d, gy: 0 });
    glad(r);
    yield* nods(r, 1);
    yield r.w8(300);
  },
  // From quite near one looks best. From nearer still one does not see the glass.
  *clumsy(r, m, d) {
    yield* closer(r, m, 66, { v: 50 });
    r.to({ gx: 7 * d, b: 7 * d, oL: 1.25, oR: 1.25, sy: 1.02 }, 0.6);
    yield r.w8(650);
    r.to({ b: 1 * d, oL: 0.9, oR: 0.9, brow: 0.2 }, 0.6);
    yield r.w8(380);
    r.to({ b: 25 * d, oL: 1.4, oR: 1.4 }, 1.5);
    yield r.w8(135);
    r.squeeze = true;
    r.kick({ sy: -4, b: -120 * d, ear: -8 });
    S.land(0.6);
    if (stands(m)) m.nudge(150 * d);
    // One time out of five that is too much for it.
    if (stands(m) && Math.random() < 0.2) {
      touch.by = "self";
      m.tosses(90 * d, 130, 330 * d);
    }
    r.burst("twinkle", 3, (i) => ({ x: 60 + (30 + 9 * i) * d, y: 40 + 7 * (i % 2), vy: -6, s: 0.8, life: 0.7 }));
    r.to({ b: -9 * d, sy: 0.92 }, 1.1);
    r.tw("x", clamp(r.m.x - 14 * d, r.lo, r.hi), 240, out);
    yield r.w8(620);
    r.squeeze = false;
    r.to({ b: 0, sy: 1, oL: 0.7, oR: 1.1, gy: -4, gx: 3 * d });
    yield r.w8(450);
    if (!stands(m)) return;
    // It swings, and swings. Hold still!
    r.to({ gx: 8 * d, gy: -2, oL: 1.4, oR: 1.4, brow: 0 });
    for (let i = 0; i < 3 && stands(m); i++) {
      r.to({ b: (i % 2 ? 4 : 10) * d }, 0.8);
      yield r.w8(230);
    }
    yield* closer(r, m, 70);
    if (d > 0) reaches(r, m.x - 30, m.y + 70, WIPE);
    else r.to({ b: -15 });
    m.swayV = 0;
    m.wants({});
    yield r.w8(520);
    r.to({ ex: 0, ey: 0, b: 0, gx: 0, gy: 0, bl: 0.6, oL: 0.9, oR: 0.9 });
    yield r.w8(700);
    r.to({ gx: 6 * d, bl: 0.2 });
    yield* closer(r, m, NEAR);
  },
};
// ---- what goes with what it wears ----

const ROLES = {
  // One of them is faster. Perhaps.
  *cowboy(r, m, d) {
    r.to({ gx: 8 * d, oL: 0.42, oR: 0.42, brow: 0.7, b: 5 * d, sy: 0.98, ear: 0.6 }, 0.6);
    yield r.w8(900);
    if (d < 0) {
      // Its corner is on the wrong side for that. The other one says that it does not matter: up to the brim, and up with the hat.
      r.to({ brow: 0, oL: 0.9, oR: 0.9, sy: 1.03, b: 0 });
      yield r.w8(400);
      for (let i = 0; i < 2; i++) {
        r.to({ ex: -20, ey: 4, ear: 1 });
        yield r.w8(270);
        r.hat.up = 0.4;
        r.hat.fall = -175 - 25 * i;
        r.to({ gx: 7 * d, gy: 2, sy: 0.93, oL: 0.55, oR: 0.55, b: 5 * d, ey: -9 }, 1.1);
        yield r.w8(430);
        r.to({ sy: 1.02, gy: 0, oL: 0.9, oR: 0.9, b: 0, ex: 0, ey: 0 });
        yield r.w8(i ? 500 : 300);
      }
      // Next time.
      r.to({ oL: 0.95, oR: 0.05, c: 0.4 });
      yield r.w8(330);
      r.to({ oR: 0.95, c: 0 });
      yield r.w8(200);
      return;
    }
    // One needs room for that. It goes there backwards, and does not let the other one out of its sight.
    const back = clamp(m.x - 178 * d, 46, r.U - 46);
    if ((r.m.x - back) * d > 40) {
      r.dir = d;
      r.rate = -7;
      r.to({ ga: 0.8, b: 2 * d, gx: 8 * d });
      yield r.tw("x", back, Math.abs(r.m.x - back) * 19, lin);
      r.to({ ga: 0, b: -3 * d });
      r.rate = 9;
      yield r.w8(350);
    }
    r.to({ b: -3 * d });
    r.hat.vx = -110;
    r.to({ ex: 4, ey: 40 }, 0.6);
    yield r.w8(700);
    // A leaf falls somewhere.
    r.blink();
    yield r.w8(420);
    yield* draws(r, d);
    r.to({ gx: 8 * d, brow: 0.8, oL: 0.6, oR: 0.6, b: 4 * d });
    yield r.w8(300);
    S.fold();
    yield r.tw("flag", 1, 150, out);
    yield r.w8(850);
    // At the same time. Again.
    r.to({ brow: 0, oL: 1.2, oR: 1.2, b: 0 });
    yield r.w8(750);
    yield* holsters(r);
    // Respect.
    r.to({ gx: 7 * d, gy: 2, sy: 0.93, oL: 0.6, oR: 0.6, ex: 0, ey: 0, b: 3 * d });
    r.hat.vx = 90 * d;
    yield r.w8(520);
    r.to({ sy: 1.02, gy: 0, oL: 0.9, oR: 0.9 });
    yield r.w8(350);
    yield* closer(r, m, NEAR);
  },
  // Once round itself, and the skirt comes later.
  *bow(r, m, d) {
    yield* FLOURISH.curtsy(r);
    r.to({ sy: 1.06, ear: 1.1, ex: 4, ey: -10, gx: 0, gy: -3 });
    r.tw("turn", 4, 1250, ease);
    for (let i = 0; i < 9; i++) {
      r.hat.vx = 240;
      yield r.w8(130);
    }
    r.m.turn = 0;
    r.hat.vx = -260;
    r.to({ sy: 0.94, b: 7 * d, gx: 7 * d, gy: 0, ex: 0, ey: 0, oL: 0, oR: 0, c: -1, bl: 0.8 });
    yield r.w8(780);
    // For the one who is prettiest of all.
    r.to({ oL: 0.9, oR: 0.9, ex: -8, ey: 28, sy: 1 });
    yield r.w8(380);
    r.to({ ex: 14, ey: 2, b: 11 * d }, 1.3);
    r.fx("heart", { x: 60 + 34 * d, y: 46, vx: 30 * d, vy: -14, sway: 3, s: 0.8, life: 1.1 });
    yield r.w8(800);
    r.to({ ex: 0, ey: 0, b: 3 * d, bl: 0.4 });
  },
  // Who is this friendly old gentleman?
  *grandpa(r, m, d) {
    r.to({ gx: 7 * d, b: 11 * d, oL: 0.45, oR: 0.45, sy: 0.96, brow: 0.3 }, 0.5);
    yield r.w8(1000);
    r.to({ b: 3 * d, oL: 1.1, oR: 1.1, brow: 0, sy: 1.02 }, 0.6);
    yield r.w8(400);
    for (let i = 0; i < 3; i++) {
      // Good day. The other one is just as polite.
      r.to({ ex: -26, ey: 4, ear: 1 }, 0.9);
      yield r.w8(230);
      r.hat.up = 0.4;
      r.hat.fall = -165 - 25 * i;
      r.to({ sy: 0.9, gy: 3, b: 7 * d, ey: -8, oL: 0, oR: 0, c: -0.8 }, 0.8);
      yield r.w8(400);
      r.to({ sy: 1.01, gy: 0, b: 2 * d, ex: 0, ey: 0, oL: 1, oR: 1 }, 0.7);
      yield r.w8(i === 1 ? 260 : 620);
    }
    // It is always a pleasure.
    yield* nods(r, 1);
    r.to({ gx: 5 * d, oL: 0.8, oR: 0.8, b: 5 * d }, 0.5);
    yield r.w8(700);
  },
  // Her hair is right. Her cheeks could do with some color.
  *grandma(r, m, d) {
    r.to({ gx: 6 * d, gy: -4, oL: 0.8, oR: 0.8, ex: -20, ey: -8, ear: 1.05 }, 0.7);
    for (let i = 0; i < 4; i++) {
      r.to({ ex: i % 2 ? -26 : -16, ey: i % 2 ? -3 : -10 }, 0.9);
      r.hat.vx = i % 2 ? 70 : -70;
      yield r.w8(230);
    }
    r.to({ gy: 1, ex: -30, ey: 40, oL: 0.9, oR: 0.9 }, 0.8);
    yield r.w8(380);
    for (let i = 0; i < 4; i++) {
      r.kick({ b: i % 2 ? 26 : -26, ax: i % 2 ? 40 : -40 });
      r.to({ bl: 0.25 + i * 0.22 });
      S.pat();
      yield r.w8(190);
    }
    r.to({ ex: 0, ey: 0, ear: 0.8 }, 0.7);
    yield r.w8(300);
    glad(r, { bl: 0.9, b: 6 * d, t: 3 * d });
    yield r.w8(800);
    yield* FLOURISH.curtsy(r);
    r.to({ bl: 0.4, t: 0 });
  },
  // There is a delay in this. It has to do with the mirror, not with the one in front of it.
  *coder(r, m, d) {
    m.busyWith = true;
    r.to({ gx: 7 * d, b: 5 * d, oL: 0.8, oR: 0.8 });
    yield r.w8(700);
    if (!stands(m)) return;
    m.late = 0.6;
    m.busy = 0.3;
    const test = function* () {
      for (const s of [1, -1, 1]) {
        r.to({ b: 14 * s, t: 5 * s, ear: s > 0 ? 1.2 : 0.3 }, 1.4);
        yield r.w8(400);
      }
      r.to({ b: 0, t: 0, ear: 0.8 }, 1.2);
    };
    yield* test();
    r.to({ gx: 8 * d, oL: 0.5, oR: 0.5, brow: 0.6 });
    yield r.w8(900);
    // It knows that. It has seen this before.
    r.to({ gx: 0, gy: 7, brow: 0.2, oL: 0.8, oR: 0.8, sy: 0.96 });
    r.screen = true;
    for (let i = 0; i < 14; i++) {
      r.kick(i % 2 ? { lx: 70 } : { rx: -70 });
      if (i % 3 === 0) S.pat();
      yield r.w8(i === 9 ? 320 : 78);
    }
    r.to({ ex: 10, ey: 30, ear: 1 }, 1.4);
    yield r.w8(170);
    r.screen = false;
    if (!stands(m)) return;
    m.late = 0;
    shines(r, m, 3);
    r.to({ ex: 0, ey: 0, gx: 7 * d, gy: 0, oL: 1.1, oR: 1.1, sy: 1, brow: 0 });
    yield r.w8(520);
    yield* test();
    yield r.w8(200);
    glad(r, { gx: 6 * d });
    r.jump(130);
    yield r.w8(700);
    m.busyWith = false;
  },
  // Larger than life. And then not.
  *wizard(r, m, d) {
    m.busyWith = true;
    r.m.ma = 0;
    r.setProp("wand");
    r.to({ ear: 1, gx: 7 * d, gy: -2, oL: 0.8, oR: 0.8, brow: 0.3 });
    yield r.w8(560);
    const casts = function* () {
      r.to({ ex: -10, ey: -12, b: -7 * d }, 0.8);
      r.tw("lit", 1, 300);
      yield r.w8(330);
      r.to({ ex: 14, ey: 6, b: 11 * d }, 1.5);
      yield r.tw("ma", 52 * d, 160, out);
      for (let i = 0; i < 7; i++) {
        r.fx("twinkle", { x: 60 + (46 + i * 5) * d, y: 44 - 3 * Math.sin(i), vx: 90 * d, vy: rnd(-30, 20), drag: 2, s: rnd(0.6, 1), life: 0.6 });
        yield r.w8(30);
      }
      r.tw("ma", 0, 300);
      r.tw("lit", 0, 500);
    };
    yield* casts();
    if (!stands(m)) return;
    m.wants({ grown: 0.42 });
    shines(r, m, 3);
    r.to({ ex: 0, ey: 0, b: 0, sy: 1.1, oL: 0.6, oR: 0.6, brow: 0.2, ear: 1.2 }, 0.6);
    yield r.w8(1300);
    glad(r, { sy: 1.06 });
    yield r.w8(600);
    // A little more.
    r.to({ oL: 0.9, oR: 0.9 });
    yield* casts();
    if (!stands(m)) return;
    m.wants({ grown: -0.55 });
    r.to({ ex: 0, ey: 0 });
    startled(r, { gx: 8 * d, gy: 3, b: 7 * d });
    yield r.w8(1200);
    r.to({ gx: 0, gy: -3, oL: 1.1, oR: 1.1, brow: -0.5, bl: 0.6 });
    yield r.w8(700);
    yield* casts();
    if (!stands(m)) return;
    m.wants({ grown: 0 });
    r.to({ ex: 0, ey: 0, b: 0, brow: 0, bl: 0.2, oL: 0, oR: 0, c: 0.5, sy: 0.96 }, 0.6);
    yield r.w8(600);
    r.to({ pr: 0, oL: 1, oR: 1, sy: 1, gx: 6 * d });
    yield r.w8(350);
    m.busyWith = false;
  },
  // There is a patch over its right eye. Over there it is the left one.
  *pirate(r, m, d) {
    r.to({ gx: 7 * d, b: 9 * d, oL: 0.6, oR: 0.6, brow: 0.6 }, 0.6);
    yield r.w8(900);
    r.to({ t: 7, b: -4 * d, oL: 1.25, oR: 1.25, brow: 0 }, 0.6);
    yield r.w8(650);
    // Feels for it. Here.
    r.to({ t: 0, ex: -20, ey: 46, ear: 1 }, 0.8);
    yield r.w8(620);
    // And there?
    r.to({ ex: 14, ey: 16, b: 9 * d, gx: 8 * d }, 0.9);
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, b: 0, gx: 0, gy: -4, t: -6, oL: 0.8, oR: 0.8 }, 0.6);
    yield r.w8(900);
    // It turns round, quickly. Perhaps like this?
    r.to({ t: 0 });
    yield turn(r, 2, 420);
    r.m.turn = 0;
    r.to({ gx: 8 * d, b: 7 * d, oL: 1.3, oR: 1.3 });
    yield r.w8(700);
    // Whatever. Arr.
    r.to({ brow: 0.9, oL: 0.7, oR: 0.7, sy: 1.1, b: -5 * d, lx: -6, rx: 6, ear: 1.1 }, 1.2);
    r.kick({ sy: 2 });
    r.hat.vx = 140;
    r.fx("puff", { x: 60 + 38 * d, y: 46, vx: 34 * d, vy: -10, drag: 1.4, s: 0.9, grow: 0.4, life: 0.7 });
    yield r.w8(950);
    r.to({ brow: 0, sy: 1, lx: 0, rx: 0, b: 0 }, 0.7);
  },
  // Less weight, and more dignity.
  *astronaut(r, m, d) {
    r.to({ sy: 0.88, gx: 6 * d }, 0.6);
    yield r.w8(420);
    r.to({ sy: 1.08, h: -30, t: -7 * d, lx: -5, rx: 5, ear: 1.1, oL: 1.1, oR: 1.1 }, 0.24);
    r.burst("dust", 3, (i) => ({ x: 34 + i * 26, y: 107, vx: (i - 1) * 30, vy: -10, s: 0.8, life: 0.7 }));
    yield r.w8(1250);
    r.to({ t: 6 * d, h: -24, ex: -20, ey: 12 }, 0.24);
    yield r.w8(1250);
    // The other one salutes, too. That is how it has to be.
    r.to({ ex: 8, ey: -8, h: -29 }, 0.6);
    shines(r, m, 2);
    yield r.w8(700);
    r.to({ ex: 0, ey: 0, t: 0, h: 0, lx: 0, rx: 0, sy: 1 }, 0.3);
    yield r.w8(1250);
    r.kick({ sy: -1.6 });
    S.land(0.5);
    r.burst("dust", 3, (i) => ({ x: 34 + i * 26, y: 107, vx: (i - 1) * 40, vy: -14, s: 0.8, life: 0.5 }));
    glad(r, { gx: 5 * d });
    yield r.w8(750);
  },
  // Where does the wind come from? It always comes when it stands like that.
  *hero(r, m, d) {
    r.to({ sy: 0.86, gx: 5 * d }, 0.7);
    yield r.w8(260);
    r.to({ sy: 1.16, b: -9 * d, t: -3 * d, lx: -7, rx: 7, brow: 0.5, oL: 0.85, oR: 0.85, ear: 1.1, gx: 6 * d }, 1.2);
    for (let i = 0; i < 16; i++) {
      r.hat.vx = -170 * d;
      if (i === 4) shines(r, m, 5);
      if (i % 5 === 2) r.fx("gust", { x: 60 + 60 * d, y: rnd(40, 90), vx: -190 * d, vy: 0, s: 0.7, life: 0.5 });
      yield r.w8(80);
    }
    // From the other side.
    r.to({ b: 10 * d, t: 3 * d, gx: 8 * d, ex: 10, ey: -12 }, 1.2);
    for (let i = 0; i < 9; i++) {
      r.hat.vx = 170 * d;
      yield r.w8(80);
    }
    // Is anybody looking?
    r.to({ gx: 0, gy: -3, b: 0, t: 0, ex: 0, ey: 0, sy: 1, lx: 0, rx: 0, brow: 0, bl: 0.6, ear: 0.7 }, 0.7);
    yield r.w8(750);
    r.to({ gx: 6 * d, gy: 0, bl: 0.2 });
    yield r.w8(250);
  },
  // The hat has to be straight. It has to be exactly straight.
  *chef(r, m, d) {
    r.to({ gx: 6 * d, gy: -5, ex: -22, ey: -6, ear: 1.05, oL: 0.8, oR: 0.8 }, 0.8);
    yield r.w8(330);
    for (const v of [130, -150, 90, -50]) {
      r.hat.vx = v;
      r.to({ ex: v > 0 ? -16 : -26 }, 1);
      yield r.w8(330);
    }
    r.to({ gy: 0, ex: 0, ey: 0, sy: 1.04 });
    yield r.w8(420);
    // To its mouth, and away. Perfect.
    r.to({ ex: -18, ey: 44, oL: 0, oR: 0, c: 0.6, b: -4 * d }, 1);
    yield r.w8(520);
    r.to({ ex: 14, ey: -8, b: 9 * d, c: -1, sy: 1.08, ear: 1.2 }, 1.5);
    S.pat();
    for (let i = 0; i < 4; i++) r.fx("twinkle", { x: 98 + 6 * i, y: 40 - 7 * i, vx: rnd(10, 50), vy: rnd(-50, -10), s: rnd(0.6, 1), life: 0.7 });
    yield r.w8(900);
    r.to({ ex: 0, ey: 0, b: 0, sy: 1, oL: 1, oR: 1 }, 0.7);
  },
  // A print. So somebody was here.
  *detective(r, m, d) {
    if (d < 0) return yield* VAIN.talk(r, m, d);
    m.busyWith = true;
    if (!m.marks.some((q) => !q.dust && !q.kiss)) m.marks = m.marks.concat({ x: -10, y: -70, k: 1, a: 14 });
    const q = m.marks.find((p) => !p.dust && !p.kiss);
    r.m.ma = r.m.mx = r.m.my = r.m.big = 0;
    r.m.side = 1;
    r.setProp("lens");
    r.to({ ear: 1, gx: 7, gy: -2, oL: 0.8, oR: 0.8, brow: 0.3 });
    yield r.w8(520);
    yield* closer(r, m, 72, { v: 40, rate: 7, ear: 1 });
    yield r.tw("big", 1, 380);
    r.to({ b: 11, brow: 0.5 }, 0.5);
    yield r.w8(1000);
    r.kick({ ear: 6 });
    r.to({ b: 15, sy: 0.97, gy: -3 }, 0.5);
    yield r.w8(900);
    r.tw("big", 0, 300);
    r.to({ pr: 0, b: 0, sy: 1, gx: 0, gy: -5, t: 5, brow: 0 }, 0.7);
    yield r.w8(800);
    if (!stands(m)) return;
    // To compare them it puts its own corner next to it.
    r.to({ t: 0, gx: 7, gy: -1 });
    reaches(r, m.x + q.x - 9, m.y - q.y - 8, WIPE);
    yield r.w8(520);
    if (!stands(m)) return;
    m.marks = m.marks.concat({ x: q.x - 9, y: q.y + 8, k: 1, a: q.a });
    m.busy = 0.2;
    S.pat();
    yield r.w8(260);
    r.to({ ex: 0, ey: 0, b: 6 }, 0.7);
    yield r.w8(700);
    // The same one.
    startled(r, { gx: 8, gy: -1, b: 4 });
    yield r.w8(800);
    r.to({ gx: -7, gy: -5, bl: 0.9, oL: 0.9, oR: 0.9, b: -3 }, 0.6);
    r.fx("note", { x: 28, y: 40, vx: -10, vy: -24, sway: 5, s: 0.8, life: 1.3 });
    yield r.w8(900);
    r.to({ gx: 6, gy: 0, bl: 0.6 });
    yield r.w8(300);
    if (!stands(m)) return;
    yield* polishes(r, m);
    r.to({ bl: 0 });
    yield* closer(r, m, NEAR);
    m.busyWith = false;
  },
  // It is so good that even its reflection can not find it.
  *ninja(r, m, d) {
    m.busyWith = true;
    yield* FLOURISH.ninjaPose(r);
    r.to({ gx: 7 * d, oL: 0.7, oR: 0.7, brow: 0.4 });
    yield r.w8(420);
    if (!stands(m)) return;
    // Gone!
    r.burst("puff", 6, () => off(r, m, rnd(-16, 16), rnd(24, 74), { vx: rnd(-26, 26), vy: rnd(-30, -4), s: rnd(0.8, 1.2), grow: 0.5, life: rnd(0.5, 0.8) }));
    S.crush();
    m.wants({ hidden: 1 });
    yield r.w8(520);
    startled(r, { gx: 8 * d, gy: 0, b: 5 * d });
    yield r.w8(900);
    // Behind it?
    yield* closer(r, m, 60, { v: 60 });
    r.to({ b: 18 * d, gx: 8 * d, oL: 1.3, oR: 1.1, brow: 0 }, 0.6);
    yield r.w8(800);
    yield* closer(r, m, NEAR, { v: 60 });
    // Then it is itself, too?
    r.to({ b: 0, gx: -3 * d, gy: 7, oL: 1.1, oR: 1.1 }, 0.7);
    yield r.w8(520);
    r.to({ gx: 3 * d });
    yield r.w8(420);
    if (!stands(m)) return;
    m.wants({ hidden: 0 });
    r.burst("puff", 3, () => off(r, m, rnd(-14, 14), rnd(24, 60), { vx: rnd(-26, 26), vy: rnd(-30, -4), s: rnd(0.7, 1), grow: 0.5, life: rnd(0.4, 0.6) }));
    r.to({ gx: 8 * d, gy: 0 });
    startled(r, { gx: 8 * d, gy: 0 });
    r.jump(150);
    yield r.w8(700);
    // One bows to somebody who can do that.
    r.to({ sy: 0.82, b: 9 * d, oL: 0, oR: 0, c: 0.4, gy: 4 }, 0.6);
    yield r.w8(700);
    r.to({ sy: 1.02, b: 0, oL: 0.9, oR: 0.9, gy: 0 }, 0.7);
    yield r.w8(400);
    m.busyWith = false;
  },
  // Whatever the time of the year has put on its head.
  *season(r, m, d) {
    const hat = hatNow(r);
    if (hat === "santa") {
      r.to({ gx: 6 * d, sy: 1.08, lx: -6, rx: 6, oL: 0, oR: 0, c: -1 }, 0.7);
      yield r.w8(420);
      for (let i = 0; i < 3; i++) {
        r.kick({ sy: -2.6 });
        r.hat.vx = i % 2 ? 150 : -150;
        r.fx("laugh", { x: 60 + 34 * d, y: 38 - 4 * i, vx: 26 * d, vy: -24, s: 0.85, life: 0.9 });
        yield r.w8(330);
      }
      r.to({ lx: 0, rx: 0, sy: 1, oL: 1, oR: 1 });
      yield r.w8(400);
      return;
    }
    if (hat === "witch") {
      // Boo!
      r.to({ sy: 0.8, gx: 7 * d, oL: 0.6, oR: 0.6, brow: 0.8 }, 0.6);
      yield r.w8(700);
      r.to({ sy: 1.2, ear: 1.35, ex: 6, ey: -12, ax: -8, ay: -10, oL: 1.3, oR: 1.3, brow: 0.9, b: 7 * d }, 1.7);
      yield r.w8(260);
      // That was convincing.
      r.kick({ ear: 10 });
      r.squeeze = true;
      r.to({ sy: 0.76, ear: -0.6, ax: 0, ay: 0, ex: 0, ey: 0, b: -10 * d, brow: 0 }, 1.6);
      r.tw("x", clamp(r.m.x - 22 * d, r.lo, r.hi), 220, out);
      yield r.w8(800);
      r.squeeze = false;
      r.to({ sy: 0.95, oL: 1.2, oR: 0.4, b: -3 * d, ear: 0.2 }, 0.7);
      yield r.w8(700);
      glad(r, { sy: 1, b: 0, ear: 0.9, bl: 0.4 });
      yield r.w8(700);
      return;
    }
    if (hat === "party") {
      r.to({ gx: 0, gy: -4, sy: 1.1, ear: 1.2 });
      r.burst("bit", 12, () => ({ x: 60 + rnd(-20, 20), y: 20, vx: rnd(-130, 130), vy: rnd(-260, -90), g: 420, vr: rnd(-500, 500), col: pick(["#ff7d9a", "#ffd84d", "#7fa3ff", "#5fd48a"]), s: rnd(0.9, 1.6), life: 1.2 }));
      glad(r, { ear: 1.2 });
      yield* hops(r, 2, 150);
      yield r.w8(400);
      return;
    }
    yield* VAIN.corner(r, m, d);
  },
};

// ---- how it feels about that ----

const MOODS = {
  // It has had a bad day. The one in there has not given up on it.
  *cheers(r, m, d) {
    m.busyWith = true;
    r.to({ sy: 0.88, ear: -0.6, oL: 0.6, oR: 0.6, brow: -0.8, gx: 4 * d, gy: 5, b: 4 * d }, 0.4);
    yield r.w8(1500);
    r.to({ gx: 6 * d, gy: 1 }, 0.5);
    yield r.w8(700);
    if (!stands(m)) return;
    m.own = { sy: 1.02, ear: 0.9, oL: 0, oR: 0, c: -0.9, brow: 0, bl: 0.6, b: 0, gx: 0, gy: 0 };
    m.wants({ will: 1 });
    yield r.w8(900);
    r.to({ oL: 1.2, oR: 1.2, brow: -0.3, sy: 0.94, ear: 0.1, b: 7 * d, gx: 8 * d }, 0.6);
    yield r.w8(900);
    // It waves!
    for (let i = 0; i < 5; i++) {
      m.own = Object.assign({}, m.own, { ex: i % 2 ? 12 : -8, ey: i % 2 ? -6 : -12, b: i % 2 ? 4 : -4 });
      m.busy = 0.3;
      yield r.w8(180);
    }
    m.own = Object.assign({}, m.own, { ex: 0, ey: 0, b: 0 });
    r.to({ brow: 0, sy: 0.98, ear: 0.5, oL: 0.9, oR: 0.9, b: 4 * d });
    yield r.w8(550);
    glad(r, { c: -0.5, ear: 0.7, bl: 0.4 });
    m.wants({ will: 0 });
    yield r.w8(700);
    r.to({ sy: 1.03, c: -1, ear: 0.95 });
    soothes(r);
    yield r.w8(900);
    m.busyWith = false;
  },
  // Yawning is catching.
  *yawns(r, m, d) {
    m.busyWith = true;
    r.to({ gx: 6 * d, oL: 0.5, oR: 0.5, sy: 0.96, ear: 0, b: 4 * d }, 0.5);
    yield r.w8(1000);
    if (!stands(m)) return;
    m.late = 1.15;
    m.busy = 0.3;
    const once = function* (k) {
      r.to({ sy: 1.05 + 0.13 * k, ay: -10 * k, ax: -4 * k, ey: -13 * k, ear: 0.8, oL: 0, oR: 0, c: -0.9, b: -4 * d }, 0.5);
      yield r.w8(900);
      r.to({ sy: 0.95, ay: 0, ax: 0, ey: 0, ear: -0.1, oL: 0.45, oR: 0.45, c: 0.5, b: 5 * d }, 0.5);
      yield r.w8(420);
    };
    yield* once(1);
    r.to({ gx: 7 * d, oL: 0.8, oR: 0.8 }, 0.6);
    yield r.w8(950);
    // Oh no.
    yield* once(1.15);
    r.to({ gx: 7 * d, oL: 0.7, oR: 0.7, brow: 0.3 }, 0.6);
    yield r.w8(950);
    yield* once(0.8);
    if (!stands(m)) return;
    m.late = 0;
    r.to({ gx: -4 * d, oL: 0.6, oR: 0.6, brow: 0 }, 0.6);
    yield r.w8(700);
    m.busyWith = false;
  },
};
// Whether something has just been smoothed over by somebody who is not there.
function soothes(r) {
  feel.hurt *= 0.6;
  r.fx("heart", { x: 92, y: 36, vy: -26, sway: 5, s: 0.7, life: 1.3 });
}

// ---- a visit ----

// It is beautiful. One look is enough to see that.
function* glances(r, m, d) {
  r.to({ gx: 7 * d, gy: -1, b: 7 * d, ear: 1, oL: 1.2, oR: 1.2 }, 0.6);
  yield r.w8(620);
  // From top to toe.
  r.to({ gy: -6, sy: 1.05, b: 4 * d }, 0.6);
  yield r.w8(430);
  r.to({ gy: 7, sy: 0.97, b: 9 * d, oL: 0.95, oR: 0.95 }, 0.5);
  yield r.w8(620);
  // Not bad. Not bad at all.
  r.to({ gy: -1, sy: 1.03, b: 2 * d, t: 4 * d, oL: 0.55, oR: 0.55, c: 0 }, 0.6);
  yield r.w8(640);
  r.to({ t: 0 });
  yield* nods(r, 1);
  r.to({ oL: 0.9, oR: 0.9 });
  yield r.w8(260);
}
const LOOKS = Object.assign({}, VAIN, OWN_WAY, ROLES, MOODS);
// What it does this time: what it has not done lately, and rather what is like it.
function turnsOf(n) {
  const all = Object.keys(VAIN),
    out_ = [];
  for (let i = 0; i < n; i++) {
    const fresh = all.filter((k) => !vanity.seen.includes(k) && !out_.includes(k)),
      list = fresh.length ? fresh : all.filter((k) => !out_.includes(k));
    let q = Math.random() * list.reduce((a, k) => a + natLikes("vain", k), 0);
    const k = list.find((c) => (q -= natLikes("vain", c)) < 0) || list[0];
    out_.push(k);
    vanity.seen = vanity.seen.concat(k).slice(-7);
  }
  return out_;
}
function planVisit(r) {
  const list = [],
    asked = told.force;
  if (LOOKS[asked]) {
    told.force = "";
    return [LOOKS[asked]];
  }
  if (wary()) return [MOODS.cheers];
  if (dressed.name !== "none" && (dressed.name !== "season" || hatNow(r)) && ROLES[dressed.name] && vanity.role !== dressed.name) {
    vanity.role = dressed.name;
    list.push(ROLES[dressed.name]);
  }
  if (OWN_WAY[nature.name] && vanity.way !== nature.name && list.length < 1) {
    vanity.way = nature.name;
    list.push(OWN_WAY[nature.name]);
  }
  // A late visit is a short one.
  const late = feel.late || tiredness() > 0.6;
  for (const k of turnsOf(Math.max(0, (late || isLazy() ? 2 : 3) - list.length))) list.push(VAIN[k]);
  if (late) list.push(MOODS.yawns);
  return list;
}
// Every scene ends in front of it, and as somebody who stands there.
function* shows(r, m, list) {
  for (const f of list) {
    if (!stands(m)) return;
    if (m.marks.length) {
      yield* polishes(r, m);
      if (!stands(m)) return;
    }
    const d = sideOf(r, m);
    yield* f(r, m, d);
    if (m.gone) return;
    m.plain();
    r.to(pose({ gx: 6 * d, ear: 0.8, b: 2 * d }), 0.7);
    yield r.w8(380);
  }
}
// One more look, over its shoulder. One never gets enough of it.
function* partsFrom(r, m) {
  const d = sideOf(r, m),
    x = clamp(r.m.x - 70 * d, 46, r.U - 46);
  if (!stands(m)) return;
  m.visits++;
  if (m.visits >= m.plan) return yield* hangsUp(r, m);
  if (!hasIdeas()) staysOn(m);
  vanity.at = Clock.now + rnd(2.5, 6) * 60000 * brisk * nat("waits");
  if (Math.abs(x - r.m.x) > 30) {
    yield* walks(r, x);
    r.to({ gx: 8 * d, b: 7 * d, ear: 1 }, 0.6);
    yield r.w8(520);
    r.to(d > 0 ? { oR: 0, c: -0.4 } : { oL: 0, c: -0.4 });
    r.kick({ ear: 5 });
    yield r.w8(420);
    r.to({ oL: 1, oR: 1, b: 0, gx: 0 });
    yield r.w8(250);
  }
}
// Back to where it came from. m: the mirror. Somebody waves in there until the end.
function* hangsUp(r, m) {
  const d = sideOf(r, m);
  r.to({ gx: 7 * d, b: 5 * d, ear: 1 });
  for (let i = 0; i < 4; i++) {
    r.to({ ex: i % 2 ? 12 : -8, ey: i % 2 ? -6 : -12, b: i % 2 ? 8 * d : 3 * d });
    yield r.w8(150);
  }
  r.to({ ex: 0, ey: 0, b: 0 });
  yield r.w8(250);
  if (!stands(m)) return;
  yield* putsAway(r, m, 0.4);
  vanity.a = null;
  vanity.at = Clock.now + rnd(25, 60) * 60000 * brisk;
}
// Nobody who only moves when somebody touches it will ever come back to the mirror. So it is put away after a few minutes.
function staysOn(m) {
  m.until = Clock.now + 200000;
  const looks = () => {
    if (mirrorOf(m.r) !== m || hasIdeas()) return;
    if (Clock.now >= m.until && isIdle() && !m.hand) act("hangsup");
    else Clock.after(Math.max(20000, m.until - Clock.now), looks);
  };
  Clock.after(200000, looks);
}
CLIPS.hangsup = function* (r) {
  const m = yield* toTheGlass(r);
  if (m && stands(m)) yield* hangsUp(r, m);
  rest(r);
  yield r.w8(250);
};
// Whether it would like to. There has to be room for both of them.
function isVain(r) {
  const m = mirrorOf(r);
  return m ? !m.hand && !m.loose && Clock.now > vanity.at && canGetAt(r, m) : Clock.now > vanity.at && !!placeForGlass(r);
}
CLIPS.vanity = function* (r) {
  const m = yield* toTheGlass(r);
  if (!m || !stands(m)) {
    // There is no room for a mirror here, or somebody else has it. It knows what it looks like.
    glad(r, { ear: 1 });
    yield r.w8(900);
    return rest(r);
  }
  m.show = r.tok;
  if (m.marks.length) {
    yield* polishes(r, m);
    if (!stands(m)) return;
    shines(r, m, 3);
    startled(r, { gx: 7 * sideOf(r, m), gy: 0, sy: 1.04 });
    yield r.w8(520);
  }
  yield* closer(r, m, NEAR);
  yield* glances(r, m, sideOf(r, m));
  yield* shows(r, m, planVisit(r));
  if (!stands(m)) return;
  // And you? What do you say?
  if (fond() && !wary() && Math.random() < 0.6) {
    r.to({ gx: 0, gy: -4, sy: 1.05, ear: 1.05, oL: 1.15, oR: 1.15 }, 0.7);
    yield r.w8(750);
    glad(r, { bl: 0.5 });
    if (inLove()) r.fx("heart", { x: 92, y: 34, vy: -26, sway: 5, s: 0.8, life: 1.3 });
    yield r.w8(750);
  }
  yield* partsFrom(r, m);
  rest(r);
  yield r.w8(250);
};
// Well? The user has drawn something on it. It has never looked better.
CLIPS.admires = function* (r) {
  yield r.w8(420);
  const m = yield* toTheGlass(r, true);
  if (!m || !stands(m)) {
    r.to({ gx: -5, gy: 7, oL: 1.3, oR: 1.3 });
    yield r.w8(700);
    glad(r, { bl: 0.7, ear: 1.1 });
    r.jump(170);
    yield r.w8(800);
    return rest(r);
  }
  m.show = r.tok;
  const d = sideOf(r, m);
  startled(r, { gx: 7 * d, gy: 0, b: 6 * d });
  yield r.w8(720);
  // Where is it? There. And there.
  for (const [x, y, b, t] of [[6, -6, 9, 4], [7, 5, 12, -3], [4, 0, 5, 6]]) {
    r.to({ gx: x * d, gy: y, b: b * d, t: t * d, oL: 1.15, oR: 1.15, ear: 0.95 }, 0.6);
    yield r.w8(520);
  }
  // It has to see that from the side as well.
  r.to({ t: 0, b: 0, sy: 1.05, gx: 6 * d, gy: 0 }, 0.6);
  yield turn(r, 0.24, 300);
  yield r.w8(420);
  yield turn(r, -0.24, 420);
  yield r.w8(420);
  yield turn(r, 0, 260);
  if (!stands(m)) return;
  shines(r, m, 3);
  glad(r, { bl: 0.9, ear: 1.15, gx: 4 * d });
  yield* hops(r, 2, 170);
  r.burst("heart", 3, (i) => ({ x: 34 + i * 26, y: 38, vy: -34, sway: 5, s: 0.9, life: 1.3 }));
  yield r.w8(500);
  // You have done this.
  r.to({ gx: 0, gy: -3, oL: 1.1, oR: 1.1, sy: 1.04, bl: 0.7 });
  yield r.w8(700);
  glad(r, { bl: 0.8, ear: 1.1 });
  yield* nods(r, 2);
  yield r.w8(300);
  // It leaves it there for a while. One might have to have another look.
  m.plan = Math.max(m.plan, m.visits + 1);
  vanity.at = Clock.now + rnd(1.5, 3) * 60000 * brisk;
  if (!hasIdeas()) staysOn(m);
  r.to({ bl: 0, gx: 5 * d });
  yield r.w8(250);
  rest(r);
};
// Somebody has touched it. One can see that from here.
CLIPS.wipes = function* (r) {
  const m = mirrorOf(r);
  if (!m || !stands(m)) return;
  const s = sideOf(r, m);
  startled(r, { gx: 7 * s, gy: -1, b: 4 * s });
  yield r.w8(560);
  // By whom?
  r.to({ gx: 0, gy: -4, oL: 0.65, oR: 0.65, brow: 0.45, b: 0 }, 0.7);
  yield r.w8(700);
  // Somebody who does that all the time wants something.
  const often = m.taps.length > 3 && !wary();
  r.to({ gx: 6 * s, gy: 0, oL: 0.9, oR: 0.9, brow: 0 });
  if (isLazy()) {
    r.to({ sy: 1.07, oL: 0, oR: 0, c: 0.4 }, 0.4);
    yield r.w8(520);
    r.to({ sy: 0.94, oL: 0.7, oR: 0.7 }, 0.4);
    yield r.w8(420);
  }
  const at = yield* toTheGlass(r);
  if (!at || !stands(m)) return;
  m.show = r.tok;
  if (m.marks.length) yield* polishes(r, m);
  if (!stands(m)) return;
  shines(r, m, 2);
  yield r.w8(320);
  if (often) {
    m.taps = [];
    r.to({ gx: 0, gy: -3, oL: 1, oR: 1 });
    yield r.w8(420);
    yield* VAIN.breath(r, m, sideOf(r, m));
    if (!stands(m)) return;
    r.to({ gx: 0, gy: -3 });
    glad(r, { bl: 0.6 });
  } else {
    // Clean. And nobody touches it now.
    yield* closer(r, m, NEAR);
    r.to({ gx: 0, gy: -4, brow: 0.3, oL: 0.8, oR: 0.8 });
    yield r.w8(620);
    r.to({ brow: 0, gy: 0 });
    glad(r);
  }
  yield r.w8(650);
  rest(r);
  yield r.w8(250);
};

// Tab has already stopped with that. Somebody in there has not noticed yet. was: how it stood.
function leftBehind(r, was) {
  const m = mirrorOf(r);
  if (!m) return;
  m.show = r.tok;
  m.busyWith = true;
  m.own = {};
  for (const k of ["sy", "b", "t", "ear", "ex", "ey", "gx", "gy", "oL", "oR", "c", "bl", "brow", "ax", "ay", "lx", "rx", "ly", "ry"]) m.own[k] = was[k];
  m.own.lid = 1;
  m.will = m.goal.will = 1;
  m.busy = 0.3;
}
// The pointer comes along, just then. It was not doing anything.
CLIPS.caught = function* (r) {
  const m = mirrorOf(r),
    d = m ? sideOf(r, m) : 1;
  r.to(pose({ oL: 1.6, oR: 1.6, gx: 0, gy: -4, ear: 0.4, sy: 1.02 }), 1.4);
  r.kick({ ear: 10, sy: 2 });
  yield r.w8(780);
  if (fond() && !isLazy()) {
    // Well, if you are looking anyway.
    if (m) m.plain();
    r.to(Object.assign({ sy: 1.1, b: -6 * d, t: -3 * d, ear: 1.2, ex: 4, ey: -8, gx: 0, gy: -3, [d > 0 ? "lx" : "rx"]: -8 * d }, d > 0 ? { oL: 1.1, oR: 0, c: -0.4 } : { oL: 0, oR: 1.1, c: -0.4 }), 1);
    r.burst("twinkle", 3, (i) => ({ x: 30 + 30 * i, y: 30 + 8 * (i % 2), vy: 0, s: 0.8, life: 0.8 }));
    yield r.w8(950);
    r.to({ sy: 1, b: 0, t: 0, lx: 0, rx: 0, ex: 0, ey: 0 });
    glad(r, { bl: 0.5 });
    yield r.w8(700);
  } else {
    r.to({ gx: -7 * d, gy: -5, bl: 0.9, oL: 0.95, oR: 0.95, b: -4 * d, ear: 0.5, sy: 1 }, 0.8);
    for (let i = 0; i < 4; i++) {
      r.fx("note", { x: d > 0 ? 28 : 92, y: 38, vx: -9 * d, vy: -25, sway: 5, s: 0.85, life: 1.3 });
      r.to({ b: (i % 2 ? -7 : -1) * d }, 0.6);
      // Oh. Now that one has noticed as well.
      if (i === 1 && m) {
        m.own = Object.assign({}, m.own, { oL: 1.6, oR: 1.6, gx: 0, gy: -3, sy: 1.04, b: 0, t: 0, lx: 0, rx: 0 });
        m.busy = 0.3;
      }
      if (i === 2 && m) m.plain();
      yield r.w8(400);
    }
    r.to({ gx: 0, gy: 0, b: 0, bl: 0.4 });
    yield r.w8(300);
  }
  // As soon as nobody is looking it goes on.
  soonDoes("vanity", rnd(4, 9) * 1000);
  rest(r);
  yield r.w8(250);
};

// ---- when somebody else has it, and when it is broken ----

// Held up in front of it. That is what one calls service.
const HELD_UP = [
  (d) => ({ gx: 6 * d, b: 7 * d, t: 3 * d, oL: 0.85, oR: 0.85, ear: 1.1, ex: 0, ey: 0, sy: 1.04 }),
  (d) => ({ gx: 7 * d, b: -7 * d, t: -4 * d, ear: 0.5, ex: -8, ey: -8, sy: 1.05, oL: 0.8, oR: 0.8 }),
  (d) => ({ gx: 6 * d, gy: -4, b: 2 * d, t: 0, ear: 1.3, ex: 4, ey: -12, sy: 1.08, oL: 1.1, oR: 1.1 }),
  (d) => Object.assign({ gx: 6 * d, b: 8 * d, t: 3 * d, ear: 0.95, ex: 0, ey: 0, sy: 1.02, c: -0.5 }, d > 0 ? { oL: 1.1, oR: 0 } : { oL: 0, oR: 1.1 }),
  (d) => ({ gx: 5 * d, b: 4 * d, t: 0, ear: 1.1, sy: 1.04, oL: 0, oR: 0, c: -1, bl: 0.6 }),
];
function* servedBy(r, m) {
  let near = 0,
    n = -1;
  r.kick({ ear: 8 });
  for (let i = 0; (m.hand || m.loose) && !m.gone && i < 4000; i++) {
    const dx = m.x - r.m.x,
      d = Math.sign(dx) || 1;
    if (Math.abs(dx) < 175 && m.alt < 70 && !m.loose && Math.abs(m.hand.v) < 260) {
      if (!near) {
        near = Clock.now;
        n = -1;
      }
      const k = Math.floor((Clock.now - near) / 820);
      if (k !== n) {
        n = k;
        r.to(HELD_UP[k % HELD_UP.length](d), 0.7);
        if (k % 5 === 4) shines(r, m, 2);
      }
    } else {
      // Not so fast. It was not finished.
      if (near) r.to(pose({ ear: 1 }));
      near = 0;
      const [u, v] = looksTo(r, m);
      r.to({ gx: u, gy: v, b: u * 1.5, t: u * 0.4, ex: u > 0 ? 8 : -6, ey: -6, oL: 1.3, oR: 1.3, sy: 1.04 });
    }
    yield r.w8(70);
  }
  r.to({ ex: 0, ey: 0, c: 0.5, bl: 0 });
}
// It is all right again, more or less. false: it is not there any more.
function* plasters(r, m) {
  const s = yield* goesTo(r, m);
  if (!s || !m.crack) return;
  r.to({ gx: 7 * s, gy: 0, b: 8 * s, oL: 1.1, oR: 1.1, brow: -0.6 }, 0.6);
  yield r.w8(900);
  // All of them look sad.
  r.to({ b: 12 * s, t: 4 * s, sy: 0.96 }, 0.5);
  yield r.w8(700);
  r.to({ b: 2 * s, t: -3 * s, sy: 1 }, 0.5);
  yield r.w8(700);
  // Plaster. For it, too.
  r.to({ t: 0, brow: 0, gx: -3 * s, gy: 4, ex: -28, ey: 20 }, 0.8);
  yield r.w8(420);
  for (let i = m.tape > 0.9 ? 1 : 0; i < 2; i++) {
    const [x, y] = TAPES[i];
    if (s > 0) reaches(r, m.x + clamp(x, -24, 2), m.y - y, WIPE, 1.2);
    else r.to({ b: -15, ax: -9, ay: i ? -9 : 0, sy: i ? 1.08 : 1 }, 1.1);
    r.to({ gx: 7 * s, gy: i ? -4 : 0, oL: 0.8, oR: 0.8 });
    yield r.w8(330);
    if (m.gone) return;
    if (!getsAt(r, m) || m.loose) return false;
    m.wants({ tape: i + 1, split: i ? 0 : 0.5 });
    m.nudge(9 * s);
    S.fold();
    yield r.w8(150);
    r.kick({ b: 60 * s });
    S.pat();
    yield r.w8(320);
    r.to(i ? { ex: 0, ey: 0, ax: 0, ay: 0 } : { ex: -28, ey: 20, ax: 0, ay: 0, b: 0 }, 0.8);
    yield r.w8(320);
  }
  // It has a look. It is a scar. It suits it.
  yield* closer(r, m, NEAR);
  r.to({ gx: 7 * s, gy: 0, b: 7 * s, t: 5 * s, oL: 0.95, oR: 0.95, sy: 1 }, 0.6);
  yield r.w8(800);
  r.to({ t: -4 * s, b: -3 * s }, 0.6);
  yield r.w8(700);
  glad(r, { t: 0, b: 3 * s, bl: 0.4 });
  shines(r, m, 2);
  yield r.w8(700);
  vanity.at = Math.max(vanity.at, Clock.now + rnd(2, 4) * 60000 * brisk);
}
