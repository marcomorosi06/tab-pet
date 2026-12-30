// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How Tab gets here when it is started, and how it says hello. It never just is there: it flies in, climbs out from behind the
// panel, or is printed. Whoever has an outfit of its own also has its own way to say hello.

const BELOW = 170; // that far down nothing of it is to be seen, hat included
const TOP_ROOM = 420; // from here on there is room for flying

// Behind the panel, from one frame to the next.
function gone(r) {
  r.v.h = r.g.h = BELOW;
  r.w.h = 0;
  r.fresh = false;
}
// It is here already, and is to show how it got here. So it goes first.
function* ducks(r) {
  if (r.fresh || r.v.h > 120) return gone(r);
  r.to({ sy: 0.82, gy: 5, ear: 0.6 }, 1.2);
  yield r.w8(150);
  r.to({ sy: 1.05, h: BELOW }, 1.3);
  yield r.w8(520);
  gone(r);
  yield r.w8(250);
}
// In front of the panel again, but not where one could see it.
function above(r, y) {
  r.v.h = r.g.h = 0;
  r.w.h = 0;
  r.m.y = y;
}
// The side with more room, seen from there.
const farSide = (r) => (r.m.x > r.U / 2 ? -1 : 1);

// Where it belongs. If it has to begin once more in the middle of it, that is still the same place, see play().
function belongsAt(r) {
  if (!r.belongs) r.belongs = { x: r.m.x };
  return r.belongs.x;
}
// The last steps, to where it belongs.
function* lastSteps(r, x) {
  r.to({ oL: 1, oR: 1 });
  yield go(r, x, { v: 120, rate: 12 });
}

// ---- the printer ----

const SLOT = 46, // how high above its feet the paper comes out,
  PLATEN = 4, // how much higher the lower end of the line is that is being printed,
  STRIPE = 7, // and how high that line is
  HALFSHEET = 60, // half the width of the paper
  FOOT = 9, // paper below the feet of Tab
  SHEETWHITE = "#f8f9ff",
  TRIM = "#a5b0dc";
// It comes up from behind the panel, pulls in a sheet, prints Tab on it line by line, and goes down again. Tab is there all the time, between the sheet
// and its front, and what has not been printed yet is covered with paper.
class Printer extends Actor {
  constructor(r) {
    super(r.m.x, r.fl - 130);
    this.home = r.fl;
    this.high = headroom(r) + 7; // how far the sheet goes up above the feet of Tab
    this.up = r.hat && r.hat.kind ? HATUP[r.hat.kind] || 32 : 0;
    this.done = this.high; // down to where it is printed, seen from those feet
    this.sweep = 0; // where the line being printed has begun: -1 on the left, 1 on the right, 0: there is none
    this.hx = 71; // where the head is
    this.stock = 0; // how far the next sheet has been pulled in
    this.fed = false; // it has come out again in front
    this.free = false; // Tab has left it
    this.sy = 0; // where the feet of Tab are on it, seen from the bottom of the printer
    this.vy = 0;
    this.lamp = 0; // 0 off, 1 busy, 2 done
    this.shake = 0;
    this.wave = 0; // how much the sheet trembles
    this.pinned = true;
    this.calm = true; // nothing of all this is drawn over the panel
    this.down = false;
  }
  size() {
    return [92, 12, 92, SLOT + this.high + 50];
  }
  step(dt, r) {
    const to = this.down ? this.home - 150 : this.home;
    // Up with a little too much swing, down with none.
    this.vy += ((to - this.y) * (this.down ? 80 : 170) - this.vy * (this.down ? 18 : 17)) * dt;
    this.y += this.vy * dt;
    this.shake = Math.max(0, this.shake - dt * 5);
    this.wave = Math.max(0, this.wave - dt * 2.2);
    if (!this.free) this.sy = r.fl + r.m.y - this.y;
    else if (this.down) this.sy -= 420 * dt;
    if (this.down && this.y < this.home - 142) this.gone = true;
  }
  leave() {
    this.free = this.down = true;
    this.still = false;
  }
  // The sheet, with a hole in it once Tab has left.
  sheet(g) {
    const top = -this.sy - this.high,
      low = -this.sy + FOOT,
      w = Math.sin(this.age * 38) * 3 * this.wave;
    if (top > -SLOT) return;
    let d = `M${-HALFSHEET} ${f1(low)}L${f1(w - HALFSHEET)} ${f1(top)}H${f1(w + HALFSHEET)}L${HALFSHEET} ${f1(low)}Z`;
    if (this.free) {
      const f = -this.sy,
        q = (x, y) => `${f1(x + (w * y) / this.high)} ${f1(f - y)}`;
      d += `M${q(-31, 0)}L${q(-31, 70)}Q${q(-31, 75)} ${q(-26, 75)}` + (this.up ? `Q${q(-24, 75 + this.up)} ${q(-6, 73 + this.up)}Q${q(8, 73 + this.up)} ${q(10, 72)}` : `L${q(5, 75)}`) + `L${q(31, 48)}L${q(31, 0)}Z`;
    }
    g.path(d, SHEETWHITE, TRIM, 1.4, 1);
  }
  paintBack(g) {
    // What it pulls the paper from. The next one goes down into it.
    const h = 74;
    g.path(`M-34 -40L-30 ${-h - 22}Q-29 ${-h - 27} -24 ${-h - 27}H24Q29 ${-h - 27} 30 ${-h - 22}L34 -40Z`, "#aeb9f0", "#5a68b0", 2, 1);
    for (let i = 0; i < 3; i++) {
      const y = i === 2 ? this.stock * (h - 30) : 0;
      if (i < 2 || this.stock < 1) g.path(`M${-HALFSHEET + 3 - i} -38V${f1(y - h - 8 + i * 3.5)}H${HALFSHEET - 3 + i}V-38Z`, i === 2 ? "#f0f2fc" : "#dfe4f6", TRIM, 1.2, 1);
    }
    if (this.fed) this.sheet(g);
  }
  paint(g) {
    const line = "#5a68b0",
      j = Math.sin(this.age * 90) * this.shake * 0.7;
    // Paper with nothing on it yet lies over Tab. The edges of the sheet stay as they are.
    if (this.fed && !this.free) {
      const x0 = -HALFSHEET + 0.7,
        x1 = HALFSHEET - 0.7,
        y = Math.max(-this.sy - this.high + 0.7, -this.sy - this.done),
        low = -SLOT + 6,
        next = this.sweep ? y + STRIPE : y;
      if (next < low) g.path(`M${x0} ${f1(next)}H${x1}V${low}H${x0}Z`, SHEETWHITE, "", 0, 1);
      if (this.sweep) {
        const x = clamp(this.hx, x0, x1),
          [a, b] = this.sweep < 0 ? [x, x1] : [x0, x];
        // One tenth more, so that no line is to be seen between the two of them.
        g.path(`M${f1(a)} ${f1(y)}H${f1(b)}V${f1(next + 0.4)}H${f1(a)}Z`, SHEETWHITE, "", 0, 1);
      }
    }
    g.move(j, 0);
    // The rail with its belt, and the head on it. Four colors, as it should be.
    for (const s of [-1, 1]) g.path(`M${76 * s - 5} -38V-65Q${76 * s - 5} -70 ${76 * s} -70Q${76 * s + 5} -70 ${76 * s + 5} -65V-38Z`, "#cfd8ff", line, 2, 1);
    g.path("M-72 -65.4H72V-62H-72Z", "#7c89c9", line, 1, 1);
    let teeth = "";
    for (let i = 0; i < 24; i++) {
      const x = -71 + ((((i * 6 + this.hx) % 142) + 142) % 142);
      teeth += `M${f1(x)} -64.6V-62.8`;
    }
    g.path(teeth, "", "#dfe5ff", 1, 0.8);
    const x = this.hx;
    g.path(`M${f1(x - 12)} -73Q${f1(x - 12)} -76 ${f1(x - 9)} -76H${f1(x + 9)}Q${f1(x + 12)} -76 ${f1(x + 12)} -73V-56L${f1(x + 7)} -50.5H${f1(x - 7)}L${f1(x - 12)} -56Z`, "#39407a", line, 1.6, 1);
    ["#46c5e8", "#ef6aa8", "#ffd84d", "#1f2340"].forEach((c, i) => g.path(`M${f1(x - 9.4 + i * 4.8)} -72.6H${f1(x - 5.2 + i * 4.8)}V-62.5H${f1(x - 9.4 + i * 4.8)}Z`, c, "", 0, 1));
    // The body, with the slot at the top.
    g.path("M-86 -31Q-86 -44 -73 -44H73Q86 -44 86 -31V-8Q86 0 78 0H-78Q-86 0 -86 -8Z", "#eef1ff", line, 2.4, 1);
    g.path("M-85 -13H85V-8Q85 -1 78 -1H-78Q-85 -1 -85 -8Z", "#cfd8ff", "", 0, 1);
    g.path("M-86 -13H86M-26 -7H26", "", line, 1.5, 1);
    g.path(`M${-HALFSHEET - 7} ${-SLOT}H${HALFSHEET + 7}Q${HALFSHEET + 10} ${-SLOT} ${HALFSHEET + 10} -43Q${HALFSHEET + 10} -39.5 ${HALFSHEET + 6} -39.5H${-HALFSHEET - 6}Q${-HALFSHEET - 10} -39.5 ${-HALFSHEET - 10} -43Q${-HALFSHEET - 10} ${-SLOT} ${-HALFSHEET - 7} ${-SLOT}Z`, "#8f9fe6", line, 2, 1);
    // How far it is.
    const part = clamp((this.high - this.done) / (this.high + FOOT), 0, 1);
    g.path("M-70 -32.5Q-70 -34.5 -68 -34.5H-22Q-20 -34.5 -20 -32.5V-20.5Q-20 -18.5 -22 -18.5H-68Q-70 -18.5 -70 -20.5Z", "#39407a", line, 1.4, 1);
    if (this.lamp) {
      g.path("M-65 -25H-25V-22.5H-65Z", "#5563a8", "", 0, 1);
      if (part > 0.02) g.path(`M-65 -25H${f1(-65 + 40 * part)}V-22.5H-65Z`, "#7fe0b0", "", 0, 1);
      g.path("M-48 -32H-43.6L-41 -29.6V-27H-48Z", "#eef1ff", "", 0, 1);
    }
    for (const q of [38, 49]) g.oval(q, -26.5, 3, 3, "#aab6f0", line, 1.2, 1);
    const on = this.lamp === 1 ? Math.sin(this.age * 9) > -0.4 : this.lamp > 0;
    if (on) g.glow("", 64, -26.5, 9, "#58c98b", 0.7);
    g.oval(64, -26.5, 3.6, 3.6, on ? "#58c98b" : "#8f9ac9", line, 1.2, 1);
    for (const s of [-1, 1]) g.path(`M${62 * s - 9} -0.5H${62 * s + 9}V2.5H${62 * s - 9}Z`, line, "", 0, 1);
  }
}
// ---- the ways to get here ----

const COMING = {
  // First its corner, which looks whether everything is all right. Then all of it.
  *peeks(r) {
    const home = belongsAt(r),
      d = farSide(r),
      aside = clamp(home + 86 * d, r.lo, r.hi);
    r.m.x = aside;
    r.to({ ear: 1.25, ey: -9, oL: 1.15, oR: 1.15 });
    r.to({ h: 72 }, 0.8);
    yield r.w8(520);
    // It feels its way: left, right, and knocks on the panel.
    for (const x of [-9, 11, -4]) {
      r.to({ ex: x, b: x * 0.45 }, 0.8);
      yield r.w8(230);
    }
    for (let i = 0; i < 2; i++) {
      r.to({ ex: 14, ey: 8, ear: 0.95 }, 1.5);
      yield r.w8(105);
      S.pat();
      r.to({ ex: 8, ey: -9, ear: 1.25 }, 1.5);
      yield r.w8(135);
    }
    r.to({ h: BELOW, ex: 0, ey: 0, b: 0 }, 1.4);
    yield r.w8(430);
    // And somewhere else, with its eyes just above the edge.
    r.m.x = home;
    r.to({ h: 19, ear: 0.15, sy: 1, gy: -3 }, 0.75);
    yield r.w8(520);
    for (const [x, ms] of [[-7, 430], [7, 480], [0, 260]]) {
      r.to({ gx: x, b: x * 0.5 });
      yield r.w8(ms);
    }
    r.blink();
    yield r.w8(330);
    // You are here! Down, to get a run-up.
    startled(r, { gx: 0, gy: -3 });
    yield r.w8(320);
    r.to({ h: 66, sy: 0.86, oL: 1, oR: 1 }, 1.4);
    yield r.w8(230);
    r.to({ h: 0, sy: 1.08 }, 1.5);
    r.jump(430);
    yield r.w8(640);
    dust(r, 4);
    r.squeeze = true;
    yield r.w8(260);
    r.squeeze = false;
  },
  // Somebody behind the panel has thrown away a sheet of paper. It did not agree.
  *tossed(r) {
    const home = belongsAt(r),
      d = -farSide(r),
      from = clamp(home - 300 * d, r.lo, r.hi),
      way = home - from,
      deep = -96 - (r.hat.kind ? HATUP[r.hat.kind] || 32 : 0), // nothing of it is to be seen there, hat included
      up = Math.min(180, r.Hh - r.base - 120);
    r.m.fold = 1;
    r.setForm("ball");
    r.squeeze = true;
    above(r, deep);
    r.m.x = from;
    // Every time a little lower. The way it flies is the way it turns.
    const roll = (x) => {
      r.m.spin = ((x - from) / 26) * 57.3;
      r.m.x = x;
    };
    S.crush();
    let x = from;
    for (const [y0, high, part] of [[deep, up, 0.52], [0, up * 0.38, 0.27], [0, up * 0.1, 0.1]]) {
      const a = Math.sqrt((2 * (high - y0)) / G),
        t = a + Math.sqrt((2 * high) / G),
        x0 = x;
      x = x0 + way * part;
      const x1 = x;
      yield r.fn("y", t * 1000, (p) => {
        const s = p * t - a;
        r.m.y = p >= 1 ? 0 : high - (G * s * s) / 2;
        roll(mix(x0, x1, p));
      });
      r.kick({ sy: -2.4 - high / 60, t: 40 * d });
      S.crush();
      dust(r, high > 50 ? 4 : 2);
    }
    const last = x;
    yield r.fn("roll", 620, (p) => roll(mix(last, home, p)), out);
    r.m.x = home;
    yield r.tw("spin", Math.round(r.m.spin / 360) * 360, 260);
    r.m.spin = 0;
    // Is it over? One eye first.
    yield r.w8(380);
    r.squeeze = false;
    r.to({ oL: 0, oR: 0.9, gy: -2 });
    yield r.w8(420);
    r.to({ oL: 1.2, oR: 1.2, gx: -6 });
    yield r.w8(330);
    r.to({ gx: 6 });
    yield r.w8(330);
    r.to({ gx: 0 });
    yield* uncrumple(r, d);
    r.m.crease = 1;
    dust(r, 2);
    // It smooths itself, once on each side.
    for (const s of [-1, 1]) {
      r.to({ gx: 5 * s, gy: 5, oL: 0.8, oR: 0.8, b: -5 * s, [s < 0 ? "lx" : "rx"]: 6 * s, sy: 1.05 }, 0.8);
      r.tw("crease", s < 0 ? 0.5 : 0.12, 320);
      yield r.w8(360);
      r.to({ lx: 0, rx: 0 });
    }
    r.squeeze = true;
    for (let i = 0; i < 5; i++) {
      r.to({ b: i % 2 ? 8 : -8, sy: 1, gx: 0, gy: 0 });
      yield r.w8(70);
    }
    r.squeeze = false;
    r.to({ b: 0 });
    r.tw("crease", 0, 400);
  },
  // Line by line, like everything that is printed. As soon as it has eyes it looks who is doing that.
  *printed(r) {
    const home = belongsAt(r),
      d = -farSide(r);
    // It jumps down where it belongs, so the printer stands beside that.
    r.m.x = clamp(home - 126 * d, Math.min(r.lo + 50, home), Math.max(r.hi - 50, home));
    const p = enter(r, new Printer(r));
    p.stays = ["arrives", "printed"];
    yield r.w8(780);
    p.lamp = 1;
    S.pat();
    yield r.w8(260);
    // To the other end and back: that is how it finds out where it is.
    for (const x of [-71, 71]) {
      p.shake = 0.6;
      yield slide(r, p, "hx", x, 330, ease);
    }
    // It pulls in a sheet.
    S.fold();
    p.shake = 1;
    yield slide(r, p, "stock", 1, 420, ease);
    p.stock = 1;
    above(r, SLOT - p.high - 3);
    r.to(pose({ ear: 0.1, oL: 1.1, oR: 1.1, gx: 0, gy: 0 }));
    r.v.ear = 0.1;
    p.fed = true;
    yield r.w8(160);
    // There is nothing at the top of it. That goes in one go.
    p.shake = 0.8;
    yield r.tw("y", SLOT + PLATEN + STRIPE - p.high + 3, 300, ease);
    p.done = p.high - 3;
    let side = 1,
      sees = false;
    while (p.done > -FOOT + 0.5) {
      // One line, and the next one in the other direction.
      p.sweep = side;
      if (p.hx * side < HALFSHEET) yield slide(r, p, "hx", (HALFSHEET + 5) * side, 120, ease);
      p.shake = 0.45;
      S.step(side > 0 ? 1 : 0);
      if (sees) r.to({ gx: -7 * side, gy: 5 }, 0.7);
      yield slide(r, p, "hx", -(HALFSHEET + 5) * side, 165, ambles);
      p.sweep = 0;
      p.done -= STRIPE;
      side = -side;
      if (!sees && p.done < 15) {
        // Oh. It can see.
        sees = true;
        yield r.w8(200);
        r.blink();
        yield r.w8(260);
        r.to({ gx: 0, gy: 5, oL: 1.3, oR: 1.3 });
        yield r.w8(280);
      }
      yield r.tw("y", r.m.y + STRIPE, 65, ease);
    }
    p.done = -FOOT - 1;
    // Finished. The head goes home.
    slide(r, p, "hx", 71, 380, ease);
    p.lamp = 2;
    S.pat();
    r.to({ gx: 6, gy: 4, oL: 1.1, oR: 1.1 });
    yield r.w8(420);
    r.to({ gx: 0, gy: -2 });
    r.blink();
    yield r.w8(330);
    glad(r);
    yield r.w8(380);
    // It is still a picture on a sheet of paper. First its corner comes off, then the rest, one side after the other.
    r.to({ oL: 0.8, oR: 0.8, c: 0, brow: 0.5, ear: 1.1, gy: 0 });
    r.kick({ ear: 9 });
    p.wave = 0.35;
    S.fold();
    yield r.w8(300);
    for (const s of [-1, 1, -1]) {
      r.to({ b: 8 * s, t: 3 * s }, 1.2);
      p.wave = 0.5;
      p.shake = 0.6;
      yield r.w8(150);
    }
    const x0 = r.m.x,
      y0 = r.m.y;
    r.to({ b: 0, t: 0, sy: 0.84, brow: 0, oL: 1.1, oR: 1.1, gx: 5 * d, gy: 3 }, 1.3);
    yield r.w8(170);
    // And out of it. What is left is a sheet with a hole in it.
    p.free = true;
    p.wave = 1;
    S.crush();
    r.burst("bit", 7, (i) => ({ x: 34 + i * 9, y: 60 + 14 * (i % 3), vx: rnd(-70, 70), vy: rnd(-90, -20), g: 260, vr: rnd(-300, 300), col: SHEETWHITE, s: 0.8, life: 0.7 }));
    r.to({ sy: 1.1, t: 8 * d, ear: 0.7, c: 0.5 });
    yield r.fn("y", 620, (q) => {
      r.m.y = q >= 1 ? 0 : y0 * (1 - q * q) + Math.sin(q * Math.PI) * 58;
      r.m.x = mix(x0, home, q);
    }, lin);
    r.to({ t: 0, sy: 1 });
    r.kick({ sy: -4 });
    dust(r, 4);
    S.land(0.6);
    yield r.w8(260);
    // Nobody needs that any more.
    r.to({ gx: -7 * d, gy: -3 });
    p.shake = 1;
    S.fold();
    yield r.fn("back", 420, (q) => { p.sy = y0 - (p.high + 20) * q; }, inn);
    p.leave();
    yield r.w8(330);
    // Still warm. It waves the ink dry.
    r.to({ gx: 0, gy: 5, ear: 1 });
    for (let i = 0; i < 6; i++) {
      r.to({ b: i % 2 ? 7 : -7, ax: i % 2 ? -9 : 0, ex: i % 2 ? 0 : 9 });
      if (i % 2) r.fx("steam", { x: 60 + 24 * (i - 2.5), y: 40, vy: -20, s: 0.7, life: 0.9 });
      yield r.w8(130);
    }
    r.to({ b: 0, ax: 0, ex: 0, gy: 0 });
    yield* until(r, () => !r.actors.includes(p), 1500);
  },
  // From far above, with an umbrella. It is not raining.
  *floats(r) {
    const home = belongsAt(r),
      d = farSide(r),
      high = r.Hh - r.fl + 130,
      wide = clamp(Math.min(r.hi - home, home - r.lo), 0, 60),
      ms = clamp(high * 3.4, 2600, 4600);
    above(r, high);
    r.prop = "brolly";
    r.v.pr = r.g.pr = 1;
    r.to({ pr: 1, ear: 1, gy: 5, oL: 1.15, oR: 1.15, sy: 1.05 });
    const swing = (p) => Math.sin(p * Math.PI * 4) * (1 - p) * wide * d;
    r.fn("x", ms, (p) => {
      r.m.x = clamp(home + swing(p), r.lo, r.hi);
      // It hangs behind the way it is going, and its lower edge behind that.
      const s = swing(Math.min(1, p + 0.01)) - swing(p);
      r.g.t = clamp(-s * 5, -13, 13);
      r.g.b = clamp(s * 4, -9, 9);
    });
    // Fast at first, and slower the nearer it gets. A gust lifts it once more.
    const down = r.fn("y", ms, (p) => {
      r.m.y = Math.max(0, high * (1 - p) ** 1.35 + 26 * swell((p - 0.62) / 0.2) * (1 - p));
    });
    yield r.w8(ms * 0.4);
    r.to({ gx: 5 * d });
    yield r.w8(ms * 0.13);
    r.to({ gx: 0, oL: 1.4, oR: 1.4 });
    r.later(ms * 0.2, () => glad(r, { gy: 0 }));
    yield down;
    r.m.y = 0;
    r.to({ t: 0, b: 0, sy: 1 });
    r.kick({ sy: -2.2 });
    dust(r, 2);
    yield r.w8(300);
    // Shakes it and puts it away.
    r.to({ oL: 1, oR: 1, c: 0.5, gx: -3, gy: -5 });
    for (let i = 0; i < 4; i++) {
      r.kick({ pr: i % 2 ? -2 : 2, b: i % 2 ? 40 : -40 });
      yield r.w8(110);
    }
    r.to({ pr: 0, gx: 0, gy: 0 });
    yield r.w8(320);
  },
  // As a plane, out of the corner of the screen.
  *flies(r) {
    const home = belongsAt(r),
      d = -farSide(r),
      x = clamp(home - rnd(560, 760) * d, 130, r.U - 130);
    r.m.fold = FORM.plane.ops.length;
    r.setForm("plane");
    above(r, r.Hh - r.fl + 50);
    r.m.x = x;
    r.face = 1;
    const g = new Glider(r, d);
    g.y = r.Hh + 78;
    g.set("fly");
    g.v = 430;
    g.a = g.nose = d > 0 ? -0.72 : Math.PI + 0.72;
    g.coming = true;
    r.m.roll = d;
    r.m.spin = (-g.nose * 180) / Math.PI;
    r.flight = g;
    r.to({ oL: 1.1, oR: 1.1 });
    const top = Math.min(r.Hh - 190, r.base + 560);
    yield* flyTo(r, g, { x: clamp(home + 170 * d, 180, r.U - 180), y: mix(r.base, top, 0.62) + 40, r: 90 });
    // It can not resist.
    if (Math.random() < 0.7) yield* STUNTS[pick(["loop", "roll", "roll"])](r, g);
    yield* planeDown(r, g, clamp(home - 120 * d, 130, r.U - 130));
    yield* lastSteps(r, home);
  },
  // As a crane, in wide curves.
  *sails(r) {
    const home = belongsAt(r),
      d = -farSide(r),
      ops = FORM.crane.ops.length;
    r.m.fold = ops;
    r.setForm("crane");
    r.m.x = clamp(home - rnd(360, 520) * d, 90, r.U - 90);
    r.face = d;
    above(r, r.Hh - r.fl + 40);
    const w = new Wings(r);
    w.coming = true;
    w.vx = 150 * d;
    w.vy = -170;
    r.flight = w;
    r.to({ oL: 1.1, oR: 1.1 });
    const top = Math.min(r.Hh - 150, r.base + 480);
    yield* craneTo(r, w, home + 150 * d, mix(r.base, top, 0.72), 80);
    yield* craneTo(r, w, home - 90 * d, mix(r.base, top, 0.46), 70);
    yield* craneDown(r, w, clamp(home, 90, r.U - 90), null);
    yield unfold(r);
    r.face = 1;
    yield* lastSteps(r, home);
  },
  // The very first time. A blank sheet comes down, like any other. This one opens its eyes.
  *born(r) {
    const home = belongsAt(r),
      high = Math.min(r.Hh - r.fl + 110, 620),
      n = 4,
      wide = clamp(Math.min(r.hi - home, home - r.lo), 0, 64);
    above(r, r.Hh - r.fl + 110);
    r.blankFace = true;
    r.v.ear = r.g.ear = -0.15;
    // Falls like paper does: to one side, to the other side.
    let s = farSide(r);
    if (r.m.y > high) yield r.tw("y", high, clamp((r.m.y - high) * 2.2, 200, 1500), lin);
    for (let i = 1; i <= n; i++) {
      const y0 = r.m.y,
        y1 = high * (1 - i / n) ** 1.1;
      r.to({ t: -24 * s, b: -13 * s, sy: 0.95 }, 0.6);
      r.fn("y", 640, (p) => {
        r.m.y = Math.max(0, mix(y0, y1, p) - Math.sin(p * Math.PI) * 14);
      });
      yield r.tw("x", i === n ? home : clamp(home + wide * s, r.lo, r.hi), 640);
      s = -s;
    }
    r.m.y = 0;
    r.to({ t: 0, b: 0, sy: 1 });
    r.kick({ sy: -1.8 });
    dust(r, 2);
    // Nothing. It is a sheet of paper.
    yield r.w8(1100);
    // Its corner twitches.
    for (const e of [0.35, -0.1, 0.55]) {
      r.to({ ear: e });
      yield r.w8(190);
    }
    r.to({ ear: 0 });
    yield r.w8(520);
    // There are eyes. They are still shut.
    r.blankFace = false;
    r.v.oL = r.v.oR = 0;
    r.to({ oL: 0, oR: 0, c: 0.8 });
    r.kick({ sy: 1.6 });
    r.burst("twinkle", 5, (i) => ({ x: 34 + i * 13, y: 70 + 8 * (i % 2), vy: -9, s: 0.7, life: 0.8 }));
    yield r.w8(560);
    for (const [a, b] of [[0.12, 0], [0.32, 0.12], [0.18, 0.2], [0.6, 0.45], [0, 0], [1.1, 1.1]]) {
      r.to({ oL: a, oR: b });
      yield r.w8(210);
    }
    yield r.w8(380);
    // What is this? A foot. And here is another one!
    r.to({ gx: -5, gy: 7, b: -5, oL: 1.25, oR: 1.25 });
    yield r.w8(420);
    r.to({ lx: -9, ly: -9 });
    yield r.w8(260);
    r.to({ lx: 0, ly: 0 });
    yield r.w8(260);
    r.to({ gx: 5, b: 5 });
    yield r.w8(330);
    r.to({ rx: 9, ry: -9 });
    yield r.w8(260);
    r.to({ rx: 0, ry: 0, b: 0, gx: 6, gy: -7 });
    yield r.w8(420);
    // Something moves up there, and it is part of it.
    r.to({ ear: 1.15 });
    yield r.w8(260);
    for (const x of [8, -8, 6]) {
      r.to({ ex: x, gx: 5 + x * 0.3 });
      yield r.w8(170);
    }
    r.to({ ex: 0, gx: 0, gy: 0 });
    glad(r);
    yield* hops(r, 2, 170);
    yield r.w8(250);
    // And then it sees that somebody is there.
    startled(r, { gx: 0, gy: -2 });
    yield r.w8(650);
    r.blink();
    yield r.w8(350);
  },
};

// ---- hello ----

// Waves with its corner. n: how often. wide: how far.
function* waves(r, n, wide = 1, ms = 145) {
  for (let i = 0; i < n; i++) {
    r.to({ ex: (i % 2 ? 13 : -9) * wide, ey: (i % 2 ? -7 : -13) * wide, b: (i % 2 ? 4 : -4) * wide, ear: 1.15 }, 0.9);
    yield r.w8(ms);
  }
  r.to({ ex: 0, ey: 0, b: 0 });
}
// It reaches for whatever is on its head, and lifts it.
function* lifts(r, high = 17) {
  if (!r.hat.kind && !dressed.name) return;
  r.to({ ex: -16, ey: 2, ear: 1.1, oL: 1, oR: 1, gy: -4 });
  yield r.w8(230);
  r.to({ sy: 0.93, gy: 4, b: 5, ey: -high, oL: 0, oR: 0, c: -0.9 }, 0.8);
  yield r.w8(520);
  r.to({ sy: 1, gy: 0, b: 0, ey: 2 }, 0.9);
  yield r.w8(230);
  r.to({ ex: 0, ey: 0, ear: 0.3, oL: 1, oR: 1, c: 0.5 });
}
const HELLOS = {
  // A finger at the brim. More would nearly be too much.
  *cowboy(r) {
    r.to({ gx: 4, b: -4, oL: 0.55, oR: 0.55, c: 0.3 });
    yield r.w8(420);
    yield* lifts(r, 7);
    r.to({ gx: 0, b: 0 });
    yield* waves(r, 3, 0.7);
  },
  *bow(r) {
    // A curtsy.
    glad(r, { bl: 0.7 });
    r.to({ lx: -10, rx: 10, sy: 0.84, b: 5, ear: 0.9 }, 0.7);
    yield r.w8(620);
    r.to({ lx: 0, rx: 0, sy: 1.05, b: 0 }, 0.8);
    yield r.w8(300);
    yield* waves(r, 4, 0.8);
  },
  *grandpa(r) {
    r.to({ sy: 0.93, oL: 0.6, oR: 0.6 });
    yield r.w8(350);
    yield* lifts(r, 14);
    yield* waves(r, 4, 0.7, 230);
  },
  *grandma(r) {
    glad(r, { bl: 0.6 });
    yield* waves(r, 6, 0.8, 170);
    r.fx("heart", { x: 92, y: 34, vy: -24, sway: 5, s: 0.8, life: 1.3 });
    yield r.w8(400);
  },
  *coder(r) {
    // Up already? It is only noon.
    r.to({ oL: 0.45, oR: 0.45, sy: 0.96 });
    yield r.w8(450);
    yield* waves(r, 3, 0.7, 190);
    yield* nods(r, 1);
  },
  *wizard(r) {
    r.to({ ex: 12, ey: -14, ear: 1.2, gy: -5, gx: 4 });
    yield r.w8(320);
    r.kick({ ear: 8 });
    r.burst("twinkle", 9, () => ({ x: rnd(66, 118), y: rnd(-6, 46), vx: rnd(-10, 22), vy: rnd(-26, -6), s: rnd(0.7, 1.3), life: rnd(0.7, 1.3) }));
    glad(r, { gx: 0, gy: 0 });
    yield r.w8(520);
    yield* waves(r, 4);
  },
  *pirate(r) {
    r.to({ sy: 1.08, oL: 0.7, oR: 1.15, c: -0.6, gx: 5 });
    yield r.w8(420);
    yield* waves(r, 5, 1.25);
  },
  *astronaut(r) {
    // Every movement takes its time up there.
    glad(r);
    r.jump(120);
    yield* waves(r, 5, 1.1, 270);
  },
  *hero(r) {
    r.to({ sy: 1.12, lx: -7, rx: 7, ear: 1.1, oL: 0.85, oR: 0.85, c: -0.5, gx: 6, gy: -4 });
    yield r.w8(900);
    r.to({ lx: 0, rx: 0, gx: 0, gy: 0 });
    yield* waves(r, 4, 1.2);
  },
  *chef(r) {
    glad(r);
    r.to({ ex: -26, ey: 34, ear: 0.8 });
    yield r.w8(330);
    r.to({ ex: 10, ey: -6, ear: 1.1 }, 1.2);
    r.fx("heart", { x: 88, y: 58, vy: -30, sway: 4, s: 0.7, life: 1.1 });
    yield r.w8(420);
    yield* waves(r, 3);
  },
  *detective(r) {
    r.to({ oL: 0.5, oR: 1.3, b: 5, gx: 3 });
    yield r.w8(700);
    r.to({ b: 0, gx: 0 });
    yield* lifts(r, 12);
    yield* waves(r, 3, 0.8);
  },
  *ninja(r) {
    // A bow, and everything around it stays quiet.
    r.to({ sy: 1.04, oL: 0.8, oR: 0.8, ex: 0 });
    yield r.w8(300);
    r.to({ sy: 0.72, oL: 0, oR: 0, c: 0.5, gy: 6 }, 0.6);
    yield r.w8(950);
    r.to({ sy: 1, oL: 1, oR: 1, gy: 0 }, 0.7);
    yield r.w8(350);
  },
  *economist(r) {
    r.to({ sy: 1.06, c: -0.8, oL: 0.9, oR: 0.9 });
    yield* nods(r, 1);
    yield* waves(r, 4, 0.8, 110);
  },
  *professor(r) {
    // Who was that again?
    r.to({ oL: 0.55, oR: 0.55, b: 6, gx: 2, brow: 0.3 });
    yield r.w8(700);
    r.to({ oL: 1.25, oR: 1.25, brow: 0, b: 0, ear: 1.2 });
    yield r.w8(320);
    glad(r);
    yield* waves(r, 5);
  },
  *centurion(r) {
    // Stands to attention, stamps its foot, and forgets about it.
    r.to({ sy: 1.12, oL: 1.1, oR: 1.1, gx: 0, gy: -3 });
    yield r.w8(420);
    r.to({ rx: 6, ry: -14 });
    yield r.w8(200);
    r.to({ rx: 0, ry: 0 }, 1.6);
    yield r.w8(90);
    r.kick({ sy: -3 });
    dust(r, 2);
    S.pat();
    yield r.w8(650);
    glad(r, { sy: 1 });
    yield* waves(r, 4, 0.8);
  },
  *caesar(r) {
    // Without looking. The people love that.
    r.to({ sy: 1.08, oL: 0, oR: 0, c: 0.4, ear: 1, b: -4 });
    yield r.w8(380);
    yield* waves(r, 4, 0.55, 300);
    r.to({ oL: 0.25, oR: 1, gx: 2 });
    yield r.w8(500);
  },
  *socrates(r) {
    r.to(PONDERS);
    yield r.w8(900);
    r.to(pose({ ear: 1.1 }));
    yield r.w8(200);
    glad(r);
    yield* waves(r, 5);
  },
  *zeus(r) {
    r.to({ ex: 10, ey: -16, ear: 1.25, gy: -6, sy: 1.08, oL: 1.1, oR: 1.1 });
    yield r.w8(420);
    r.burst("twinkle", 6, (i) => ({ x: 86 + i * 7, y: 6 + 9 * (i % 3), vx: rnd(-20, 20), vy: -10, s: rnd(0.7, 1.3), life: 0.6 }));
    r.kick({ sy: -3, ear: 10 });
    yield r.w8(200);
    startled(r, { ex: 0, ey: 0 });
    yield r.w8(450);
    glad(r, { sy: 1, gy: 0 });
    yield* waves(r, 4);
  },
  *pharaoh(r) {
    // From the side, as it should be.
    r.to({ gx: 8, ex: 15, ey: 12, ear: 1, ax: -12, ay: 8, sy: 1.05 });
    yield r.w8(600);
    r.to({ gx: -8, ex: -6, ey: -10, ax: -2, ay: -8 });
    yield r.w8(600);
    r.to({ ax: 0, ay: 0, ex: 0, ey: 0, gx: 0, sy: 1 });
    glad(r);
    yield* waves(r, 4);
  },
};
function* saysHello(r, first) {
  r.to(pose({ ear: 0.9, oL: 1.1, oR: 1.1, gy: -2, sy: 1.03 }));
  yield r.w8(320);
  r.blink();
  yield r.w8(240);
  if (first || shy()) {
    // It would like to. It does not quite dare.
    r.to({ gx: 6, gy: 3, ear: 0.3, bl: 0.35, sy: 0.98 });
    yield r.w8(560);
    r.to({ gx: 0, gy: 0, ear: 0.9 });
    yield r.w8(330);
    r.to({ oL: 0.8, oR: 0.8, c: -0.6 });
    yield* waves(r, 4, 0.55, 165);
    r.to({ gx: -5, gy: 3, bl: 0.6, ear: 0.4 });
    yield r.w8(520);
  } else {
    if (night() || early()) {
      // Good morning, or whatever this is.
      r.to({ oL: 0, oR: 0, c: 0.6, sy: 1.13, ear: 1.1, ax: -6, ay: -8, ex: 6, ey: -8 }, 0.5);
      yield r.w8(620);
      r.to({ sy: 0.95, ax: 0, ay: 0, ex: 0, ey: 0, ear: 0.4, oL: 0.7, oR: 0.7 }, 0.7);
      yield r.w8(380);
      r.to({ sy: 1 });
    }
    const own = HELLOS[dressed.name];
    if (own) yield* own(r);
    else {
      glad(r);
      yield* waves(r, isLazy() ? 4 : 7, 1, isLazy() ? 190 : 145);
    }
    if (fond()) {
      glad(r, { bl: 0.6 });
      r.jump(170);
      r.fx("heart", { x: 94, y: 30, vy: -28, sway: 5, s: 0.9, life: 1.4 });
      yield r.w8(420);
    }
  }
  yield r.w8(320);
  rest(r);
  yield r.w8(300);
}

// ---- which one it is ----

let cameBy = ""; // not the same twice in a row
function wayIn(r) {
  const roomy = r.U >= 700 && r.Hh >= TOP_ROOM,
    ways = {
      peeks: shy() ? 4 : night() ? 3 : 1.5,
      tossed: isClumsy() ? 4 : 2.5,
      printed: 3,
      floats: isLazy() ? 4 : 2.5,
      flies: roomy ? 3 : 0,
      sails: roomy ? 2 : 0,
    };
  if (r.U < 330) delete ways.printed;
  if (cameBy) delete ways[cameBy];
  return (cameBy = weighted(ways));
}
function* comesIn(r, way) {
  yield* ducks(r);
  yield* COMING[way](r);
  yield* saysHello(r, way === "born");
}
CLIPS.sayshello = (r) => saysHello(r);
CLIPS.arrives = (r) => comesIn(r, wayIn(r));
const ENTRANCES = new Set(["arrives"]);
for (const way of Object.keys(COMING)) {
  const name = way === "flies" || way === "sails" ? "comes" + way : way;
  ENTRANCES.add(name);
  CLIPS[name] = (r) => comesIn(r, r.U < 700 && (way === "flies" || way === "sails") ? "floats" : way);
}
