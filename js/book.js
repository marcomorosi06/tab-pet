// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Tab is the menu. A right click, and it grows into a booklet, whose cover swings open. On the right page are the choices,
// with index tabs at the top. On the left page is a small desktop, and on it another Tab, which really does what the
// pointer is on, again and again: it is the same code, with a stage instead of the screen.

// ---- the stage ----

const BW = 372, // a page, in pixels
  BH = 496,
  MX = 22; // margin
const MENU = { on: false, a: null, hot: -1, data: null, unit: 0.6, sec: 0, shut: new Task() };
// The colors that it is printed in now, see bookLook().
const MC = Object.assign({}, CREAM_BOOK);
const STAGE = { make: null };

const pt = (x, y) => f1(x) + " " + f1(y);
function boxPath(x, y, w, h, r) {
  const e = x + w,
    b = y + h;
  return r <= 0
    ? `M${pt(x, y)}H${f1(e)}V${f1(b)}H${f1(x)}Z`
    : `M${pt(x + r, y)}H${f1(e - r)}Q${pt(e, y)} ${pt(e, y + r)}V${f1(b - r)}Q${pt(e, b)} ${pt(e - r, b)}H${f1(x + r)}Q${pt(x, b)} ${pt(x, b - r)}V${f1(y + r)}Q${pt(x, y)} ${pt(x + r, y)}Z`;
}

// How much larger or smaller Tab is on the stage, for each size.
const ZOOM = { "0.45": 0.75, "0.6": 1, "0.9": 1.5 };

const code2 = (v) => {
  const n = Math.round((v + 60) / 0.05);
  return ABC[n >> 6] + ABC[n & 63];
};
// For the preview of drawing: a star, a smile and two cheeks.
const SAMPLE = (() => {
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)),
    turn = (x, y, a, b, n) => line(n, (p) => [x + Math.cos(p * 6.283) * a, y + Math.sin(p * 6.283) * b]);
  return [
    { pen: "FK", col: PAINTS[5], at: line(10, (p) => [48 + Math.cos(p * 6.283 - 1.57) * (Math.round(p * 10) % 2 ? 4 : 10), 55 + Math.sin(p * 6.283 - 1.57) * (Math.round(p * 10) % 2 ? 4 : 10)]) },
    { pen: "EK", col: PAINTS[4], at: line(10, (p) => [51 + p * 18, 95 + Math.sin(p * Math.PI) * 6]) },
    { pen: "LL", col: PAINTS[11], at: turn(38, 94, 3.5, 2.5, 8) },
    { pen: "LL", col: PAINTS[11], at: turn(82, 94, 3.5, 2.5, 8) },
  ];
})();

const mvWin = (id, x, w, top, bottom = 0) => ({ id, x, fullW: w, a: x, b: x + w, parts: [x, x + w], top, bottom, active: false });
const win1 = (U) => [mvWin(1, U * 0.52, U * 0.42, 190)];
const again =
  (...names) =>
  (s, n) =>
    s.play(names[n % names.length]);

// What is on the stage for a choice. z: pixels for each unit there. wins(U, H): windows. begin(s): once. next(s, n): whenever
// Tab has nothing to do, for the nth time. tick(s, dt): all the time. x: where Tab begins.
const CUES = {
  calm: { next: (s, n) => (n % 3 === 2 ? s.play("walk") : s.api.gesture(2 + ((n * 5) % 4))), rest: 700 },
  walk: { next: again("walk", "stroll") },
  "game-clip": {
    x: 0.7,
    begin(s) {
      s.api.toy(true, s.U * 0.6, 190);
    },
    tick(s) {
      const t = s.age;
      s.cursor = null;
      s.api.point(s.U * 0.55 + Math.sin(t * 0.9) * s.U * 0.3, 175 + Math.sin(t * 1.7) * 45);
    },
  },
  "game-ball": {
    x: 0.3,
    begin(s) {
      s.api.ball(true);
      s.wait = 1.2;
    },
    // The pointer picks it up, swings it and lets go.
    tick(s, dt) {
      s.wait -= dt;
      if (s.grip) {
        const p = (s.grip.t += dt) / 0.75,
          d = s.grip.x < s.U / 2 ? 1 : -1,
          q = clamp(p, 0, 1);
        const x = s.grip.x - d * 40 * Math.sin(Math.min(1, q * 2) * 1.57) + (q > 0.5 ? d * 150 * (q * 2 - 1) ** 2 : 0),
          y = s.grip.y + 30 * q + (q > 0.5 ? 80 * (q * 2 - 1) ** 2 : 0);
        s.cursor = [x, y];
        if (p >= 1) {
          s.api.ballDrop();
          s.grip = null;
          s.wait = 6;
        } else s.api.ballHold(x, y);
      } else if (s.wait < 0 && s.ball && s.ball[0] && !s.ball[3]) s.grip = { t: 0, x: clamp(s.ball[1], 60, s.U - 60), y: s.ball[2] };
      else if (s.wait < 0.6 && s.ball && s.ball[0]) s.cursor = [s.ball[1], s.ball[2]];
      else if (s.wait < 4.5) s.cursor = null;
    },
  },
  seek: {
    z: 0.62,
    x: 0.25,
    wins: win1,
    next(s) {
      s.play("seek");
      s.wait = 5;
      s.cursor = [s.U * 0.2, 260];
    },
    // The pointer looks here and there, and then finds it.
    tick(s, dt) {
      if (s.api.doing() !== "seek") return;
      s.wait -= dt;
      const to = s.wait > 3.4 ? [s.U * 0.2, 250] : s.wait > 1.8 ? [s.U * 0.75, 240] : [s.st[0], 40 - s.st[1]],
        c = s.cursor || to,
        k = 1 - Math.exp(-dt * 5);
      s.cursor = [c[0] + (to[0] - c[0]) * k, c[1] + (to[1] - c[1]) * k];
      if (s.wait < 0) {
        s.api.pat();
        s.wait = 3;
      }
    },
  },
  // A drawing comes about, line by line.
  draw: {
    z: 1.35,
    begin(s) {
      s.api.drawing("", true);
      s.wait = -0.8;
    },
    tick(s, dt) {
      s.wait += dt;
      const n = Math.floor(clamp(s.wait, 0, 99) * 13),
        all = SAMPLE.reduce((a, l) => a + l.at.length, 0);
      if (s.wait > all / 13 + 3) s.wait = -0.6;
      if (n === s.drew) return;
      s.drew = n;
      let left = Math.min(n, all),
        text = "A",
        tip = null;
      for (const l of SAMPLE) {
        const at = l.at.slice(0, left);
        if (!at.length) break;
        left -= at.length;
        text += l.pen + at.map(([u, v]) => code2(u) + code2(v)).join("") + ".";
        tip = [at[at.length - 1], l.col];
      }
      s.api.drawing(text === "A" ? "" : text, true);
      s.pencil = tip && n < all ? tip : null;
    },
  },
  drawn: { z: 1.35, own: true, next: (s, n) => s.api.gesture(2 + ((n * 5) % 4)), rest: 900 },
  windows: {
    z: 0.62,
    x: 0.25,
    wins: win1,
    next: (s, n) => (s.q.on === false ? s.play("walk") : s.play(n % 2 ? "hopdown" : "visit")),
  },
  floating: {
    begin(s) {
      s.api.lift(s.q.on ? 16 : 0);
      s.up = s.q.on ? 16 : 0;
    },
    next: again("walk", "wave"),
  },
  seasons: { next: (s, n) => (s.q.on === false ? CUES.calm.next(s, n) : s.play(["gift", "butterfly", "beach", "leaves", "snow"][n % 5])) },
  remember: {
    next: (s, n) => (s.q.on === false ? (n % 2 ? s.play("walk") : s.api.gesture(3)) : n % 2 ? s.play("love") : s.api.pat()),
    begin(s) {
      s.api.bond(s.q.on === false ? 0 : 90);
    },
    tick(s) {
      s.cursor = s.q.on !== false && s.age % 9 < 6 ? [s.st[0] + 14 + Math.sin(s.age * 5) * 5, 62 - s.st[1]] : null;
    },
  },
  // Hello. Do we know each other?
  forgetful: {
    next: (s, n) => (s.q.on ? s.play(n % 2 ? "walk" : "greetsback") : n % 2 ? s.play("love") : s.api.pat()),
    begin(s) {
      s.api.bond(s.q.on ? 0 : 90);
    },
  },
  reactions: { next: (s, n) => (s.q.on === false ? CUES.calm.next(s, n) : s.api.react(["done", "love", "fail", "hello"][n % 4])), rest: 1100 },
  sound: { next: again("tune", "dance") },
  still: { next: (s) => s.api.gesture(0), rest: 2600 },
  quiet: { next: (s, n) => s.api.gesture(2 + (n % 4)), rest: 1500 },
  normal: { next: again("walk", "stretch", "stroll", "wave") },
  lively: { next: again("run", "cartwheel", "dance", "backflip", "hops"), rest: 120 },
  size: { next: again("wave", "walk") },
  quit: { next: again("goodbye"), rest: 1300 },
  // Somebody has to start it. A click, and it comes.
  "login-0": {
    begin(s) {
      s.api.unseen();
      s.wait = 1.5;
    },
    tick(s, dt) {
      const was = s.wait,
        icon = [79 / s.z, -17 / s.z];
      s.wait -= dt;
      const p = ease(clamp(1.2 - s.wait, 0, 1));
      s.cursor = s.wait > 1.25 || s.wait < -0.5 ? null : [mix(s.U * 0.6, icon[0], p), mix(120, icon[1], p) - (s.wait < 0.12 && s.wait > -0.05 ? 3 : 0)];
      if (was > 0 && s.wait <= 0) s.play("arrives");
      if (s.wait < -4 && s.api.doing() === "calm") s.wait = 2.6;
    },
  },
  // It is there as soon as the desktop is.
  "login-1": { begin: (s) => s.api.arrive(false), next: again("arrives"), rest: 1900 },
  "login-2": { z: 0.62, x: 0.25, wins: win1, begin: (s) => s.api.arrive(false), next: (s, n) => s.play(["visit", "hopdown", "arrives"][n % 3]), rest: 500 },
  // It has built something, and then that is gone.
  tidy: { z: 0.72, x: 0.24, next: (s, n) => (n % 2 ? s.api.tidy() : s.api.furnish()), rest: 1300 },
  vanity: { z: 0.8, x: 0.34, next: again("vanity"), rest: 900 },
  meets: { z: 0.55, x: 0.36, begin: (s) => s.api.furnish("flowerpot", s.U * 0.6), next: again("meets"), rest: 900 },
  whatever: {
    z: 0.62,
    x: 0.3,
    begin(s) {
      s.api.furnish("vase", s.U * 0.52);
      s.api.furnish("novel", s.U * 0.72);
    },
    next: again("whatever"),
    rest: 500,
  },
  // Tricks that need something to climb on.
  visit: { z: 0.62, x: 0.25, wins: win1, next: (s, n) => s.play(n % 2 ? "hopdown" : "visit") },
  leap: { z: 0.6, x: 0.5, wins: (U) => [mvWin(1, U * 0.04, U * 0.34, 130), mvWin(2, U * 0.6, U * 0.35, 200)], next: (s, n) => s.play(n % 3 === 2 ? "hopdown" : "leap") },
  swing: { z: 0.5, wins: (U, H) => [mvWin(1, U * 0.16, U * 0.68, H - 50, 230)], next: again("swing") },
  perch: { z: 0.58, x: 0.3, wins: (U) => [mvWin(1, U * 0.45, U * 0.42, 290, 24)], next: again("perch") },
  lurk: { z: 0.66, x: 0.25, wins: (U) => [mvWin(1, U * 0.36, U * 0.45, 130)], next: again("lurk") },
};

class Theatre {
  constructor() {
    this.key = "";
    this.due = null; // what comes next, and in how many seconds
    this.veil = 1; // 1: the stage is empty
    this.api = null;
    this.idle = 0;
    this.wall = null; // see wallOf()
    this.past = null; // the wallpaper before that
    this.shift = 1; // how much of the new one is there
    this.time = 0; // the wallpaper goes on, whatever is played
    this.look = null; // the paper of the one on the stage: {sheet, rim}
  }
  // v: the choice. q: all about it. Quick movements of the pointer over the rows change nothing.
  show(v, q, soon) {
    const key = v + "|" + (q.on === undefined ? "" : q.on);
    if (key === (this.due ? this.due.key : this.key)) return;
    this.due = key === this.key ? null : { key, v, q, in: soon ? 0 : 0.11 };
  }
  begin({ key, v, q }) {
    const isSize = v in ZOOM,
      wear = OUTFIT[v] ? v : dressed.name,
      cue = CUES[v] || (isSize ? CUES.size : OUTFIT[v] ? null : CLIPS[v] ? { next: again(v) } : null);
    this.key = key;
    this.q = q;
    this.wear = wear;
    this.age = this.n = this.idle = this.up = this.wait = 0;
    this.cursor = this.pencil = this.grip = this.toy = this.ball = null;
    this.drew = -1;
    this.st = null;
    this.api = null;
    const own = cue && cue.own ? true : art.shown,
      sheet = (own && (art.paper || coat.all)) || OUTFIT[wear].paper || "";
    this.look = { sheet: coat.all && art.shown ? wholeColor() : sheet, rim: art.shown && (art.paper || coat.most) ? rimOf() : art.paper && own ? rimFor(art.paper) : OUTFIT[wear].edge || BLUE };
    this.hang();
    if (!STAGE.make) return;
    const nothing = () => {},
      api = STAGE.make({
        sleeping: nothing,
        sound: nothing,
        easel: nothing,
        aside: nothing,
        keepsake: nothing,
        handle: nothing,
        parted: nothing,
        drawn: nothing,
        state: (...a) => {
          this.st = a;
        },
        toy: (...a) => {
          this.toy = a;
        },
        ball: (...a) => {
          this.ball = a;
        },
      });
    this.cue = cue || {
      // An outfit is put on, and then come the scenes that belong to it.
      begin: (s) => (v === "perform" ? null : s.api.outfit(wear, true)),
      next: (s, n) => (s.api.scenesOf(wear).length ? s.api.inCharacter() : again("wave", "walk", "dance")(s, n)),
    };
    this.z = (this.cue.z || 0.86) * (isSize ? ZOOM[v] : 1);
    this.U = VIEW.w / this.z;
    this.H = VIEW.floor / this.z;
    this.api = api;
    if (day.known) api.time(day.hour, day.month, day.day);
    api.seasons(day.dress);
    api.outfit(OUTFIT[v] ? dressed.name : wear);
    api.drawing(art.lines, this.cue.own || art.shown);
    api.bond(60);
    api.beside(false, false, true);
    api.start(this.U, this.H, this.cue.x || 0.5, "still");
    this.wins = this.cue.wins ? this.cue.wins(this.U, this.H) : [];
    api.windows(this.wins);
    if (this.cue.begin) this.cue.begin(this);
  }
  play(name) {
    this.api.play(name);
  }
  // The wallpaper for what it wears, and for the time of the day.
  hang() {
    if (!this.look) return;
    const w = wallOf(this.wear, this.look.sheet);
    if (this.wall && w.key === this.wall.key) return;
    this.past = this.wall;
    this.shift = this.past ? 0 : 1;
    this.wall = w;
  }
  step(dt) {
    this.time += dt;
    this.hang();
    if (this.shift < 1 && (this.shift = Math.min(1, this.shift + dt * 2.6)) >= 1) this.past = null;
    if (this.due) {
      this.due.in -= dt;
      if (this.due.in <= 0) {
        this.veil = this.api ? Math.min(1, this.veil + dt * 9) : 1;
        if (this.veil >= 1) {
          const d = this.due;
          this.due = null;
          this.begin(d);
        }
      }
    } else if (this.shift > 0.45) this.veil = Math.max(0, this.veil - dt * 5);
    if (!this.api) return;
    this.age += dt;
    if (this.cue.tick) this.cue.tick(this, dt);
    this.api.advance(dt * 1000);
    // As soon as it has nothing to do, it does it again. That is the loop.
    if (this.cue.next && this.api.doing() === "calm" && !this.st[2]) {
      this.idle += dt * 1000;
      if (this.idle > (this.n ? this.cue.rest || 350 : 150)) {
        this.idle = 0;
        this.cue.next(this, this.n++);
      }
    } else this.idle = 0;
  }
  paint(g, dense) {
    const V = VIEW,
      wall = this.wall;
    if (!wall) return;
    const backdrop = (alpha) => {
        const k = ease(this.shift);
        if (this.past) {
          paintWall(g, this.past, dense, alpha);
          enliven(g, this.past, this.time, alpha * (1 - k));
        }
        paintWall(g, wall, dense, alpha * k);
        enliven(g, wall, this.time, alpha * k);
      };
    g.save();
    g.clip(boxPath(V.x, V.y, V.w, V.h, 0));
    backdrop(1);
    const st = this.st;
    if (this.api && st) {
      g.save();
      g.move(V.x, V.y + V.floor);
      g.size(this.z, this.z);
      const drawWin = (w) => {
        g.save();
        g.move(w.x, -w.top);
        if (!g.still(`win${wall.key}|${w.id}|${Math.round(w.fullW)}|${Math.round(w.top - w.bottom)}`, -14, -8, w.fullW + 28, w.top - w.bottom + 26, dense * this.z, 1)) {
          paintWindow(g, w.fullW, w.top - w.bottom, w.id, wall);
          g.stillEnd();
        }
        g.restore();
      };
      this.wins.forEach(drawWin);
      g.save();
      g.move(st[0] - 60, st[1] - 110);
      g.clip(`M-3000 -3000H3000V${f1(110 - st[1] - st[4])}H-3000Z`);
      this.api.paint(g);
      g.restore();
      // It hides behind that one.
      if (st[5]) this.wins.filter((w) => Math.abs(w.x - st[6]) < 2).forEach(drawWin);
      if (this.pencil) {
        const [[u, v], col] = this.pencil;
        paintPencil(g, st[0] + u - 60, st[1] + v - 110, col);
      }
      if (this.toy && CUES["game-clip"] === this.cue) paintStick(g, this.toy);
      if (this.cursor) paintCursor(g, this.cursor[0], -this.cursor[1], 1 / this.z);
      g.restore();
    }
    // Between two scenes there is only the wallpaper.
    if (this.veil > 0) backdrop(this.veil);
    // The panel is in front of what hangs over its edge.
    const up = (this.up || 0) * (this.z || 1);
    g.save();
    g.move(0, -up);
    const bar = (w, alpha) => {
      if (g.still("bar" + w.key + (up > 0) + (day.known ? day.day : ""), V.x, V.y + V.floor - 2, V.w, V.h - V.floor + 4, dense, alpha)) return;
      paintBar(g, up > 0, w.trim);
      g.stillEnd();
    };
    if (this.past) bar(this.past, 1);
    bar(wall, ease(this.shift));
    g.restore();
    g.restore();
    g.path(boxPath(V.x, V.y, V.w, V.h, 0), "", MC.ink, 1.3, 1);
  }
}
// ---- pictures ----

// The panel, with a few programs and the time.
function paintBar(g, floats, trim) {
  const { x, y, w, h, floor } = VIEW,
    t = y + floor,
    q = h - floor,
    fill = trim.panel,
    ink = trim.ink;
  // A little of the wallpaper comes through, as Plasma does it.
  if (floats) g.path(boxPath(x + 8, t, w - 16, q - 8, 5), fill, trim.rim, 0.6, 0.9);
  else {
    g.path(boxPath(x - 4, t, w + 8, q + 6, 0), fill, "", 0, 0.9);
    g.path(`M${pt(x, t + 0.4)}H${f1(x + w)}`, "", trim.rim, 0.8, 0.45);
  }
  const m = t + (floats ? (q - 8) / 2 : q / 2),
    l = x + 24;
  for (const [a, b] of [
    [-4, -4],
    [2, -4],
    [-4, 2],
    [2, 2],
  ])
    g.path(boxPath(l + a, m + b, 4, 4, 0), ink, "", 0, 1);
  // A folder, a page, a terminal.
  g.path(`M${pt(l + 21, m + 6)}V${f1(m - 6)}H${f1(l + 27)}L${pt(l + 29, m - 4)}H${f1(l + 36)}V${f1(m + 6)}Z`, "", ink, 1.4, 1);
  g.path(`M${pt(l + 50, m - 7)}H${f1(l + 57)}L${pt(l + 61, m - 3)}V${f1(m + 7)}H${f1(l + 50)}Z`, "", ink, 1.4, 1);
  g.path(boxPath(l + 75, m - 6, 16, 12, 0), "", ink, 1.4, 1);
  g.path(`M${pt(l + 78, m - 2.5)}L${pt(l + 81, m)}L${pt(l + 78, m + 2.5)}`, "", ink, 1.2, 1);
  g.path(`M${pt(l + 47, m + 12)}H${f1(l + 64)}`, "", trim.hue, 2, 1);
  g.weight(400);
  if (day.known) g.text(x + w - 18, m, `${day.day}/${day.month}`, 11.5, ink, 1, 1);
}
// A window like any other. The upper left corner at 0, 0.
function paintWindow(g, w, h, kind, wall) {
  const c = wall.trim;
  for (let i = 3; i > 0; i--) g.path(boxPath(-i * 2, i, w + i * 4, h + i * 2, 4 + i), "#11151f", "", 0, 0.05);
  g.path(boxPath(0, 0, w, h, 3), c.body, c.rim, 1, 1);
  g.path(boxPath(0, 0, w, 22, 3), c.bar, c.rim, 1, 1);
  // Its icon, and what it is called.
  g.path(boxPath(8, 7, 8, 8, 1.5), c.hue, "", 0, 1);
  if (w > 130) g.path(`M23 11H${f1(Math.min(w - 60, 23 + w * 0.22))}`, "", c.title, 2.6, 0.75);
  const b = c.glyph;
  g.path(`M${pt(w - 48, 9.5)}L${pt(w - 44, 13)}L${pt(w - 40, 9.5)}M${pt(w - 31, 13)}L${pt(w - 27, 9.5)}L${pt(w - 23, 13)}M${pt(w - 14, 7.5)}L${pt(w - 7, 14.5)}M${pt(w - 7, 7.5)}L${pt(w - 14, 14.5)}`, "", b, 1.4, 1);
  if (h < 60) return;
  g.save();
  g.clip(boxPath(1, 23, w - 2, h - 25, 0));
  if (kind === 1) {
    // A letter.
    const long = [0.42, 0, 0.93, 0.97, 0.9, 0.95, 0.61, 0, 0.96, 0.91, 0.94, 0.38, 0, 0.92, 0.97, 0.55];
    // Its paper is as wide as the window, with a band at the side in the color of the desktop.
    g.path(boxPath(0, 22, 5, h, 0), c.hue, "", 0, 0.8);
    long.forEach((q, i) => q && g.path(`M18 ${40 + i * 11}H${f1(18 + (w - 36) * q)}`, "", i ? c.line : c.title, i ? 2.4 : 4, 1));
  } else {
    // A list of files.
    g.path(boxPath(0, 22, w * 0.3, h, 0), c.side, "", 0, 1);
    for (let i = 0; 38 + i * 17 < h; i++) {
      if (i === 2) g.path(boxPath(w * 0.3 + 1, 30 + i * 17, w, 16, 0), c.sel, "", 0, 1);
      g.path(boxPath(w * 0.3 + 10, 33 + i * 17, 8, 10, 0), c.sheet, c.rim, 1, 1);
      g.path(`M${pt(w * 0.3 + 26, 38 + i * 17)}H${f1(w * 0.3 + 26 + w * [0.31, 0.44, 0.27, 0.38, 0.22][i % 5])}`, "", c.title, 2.4, 0.62);
      if (i < 5) g.path(`M12 ${38 + i * 17}H${f1(12 + w * [0.16, 0.13, 0.18, 0.11, 0.15][i])}`, "", c.title, 2.4, 0.62);
    }
  }
  g.restore();
}
function paintCursor(g, x, y, k) {
  g.save();
  g.move(x, y);
  g.size(k, k);
  g.path("M0 0V19L4.6 15L7.8 22.4L11 21L7.9 13.8H14Z", "#22263f", WH, 1.6, 1);
  g.restore();
}
function paintPencil(g, x, y, col) {
  g.save();
  g.move(x, y);
  g.turn(32, 0, 0);
  g.path("M0 0L-4.4 -11H4.4Z", "#f3d3a8", "#5b4a3a", 1, 1);
  g.path("M0 0L-1.7 -4.2H1.7Z", col, "", 0, 1);
  g.path("M-4.4 -11H4.4V-50H-4.4Z", col, "#5b4a3a", 1, 1);
  g.path("M-1.4 -11H1.6V-50H-1.4Z", WH, "", 0, 0.35);
  g.path("M-4.4 -50H4.4V-55H-4.4Z", "#c9cde0", "#5b4a3a", 1, 1);
  g.path("M-4.4 -55V-59Q0 -64 4.4 -59V-55Z", "#ff9fb5", "#5b4a3a", 1, 1);
  g.restore();
}
// The stick with the string and the paper clip, as the program draws it on the screen.
function paintStick(g, [hx, hy, tx, ty, cx, cy]) {
  const slack = Math.max(0, STRING - Math.hypot(tx - cx, ty - cy)) * 0.8;
  g.path(`M${pt(tx, -ty)}Q${pt((tx + cx) / 2, -(ty + cy) / 2 + slack)} ${pt(cx, -cy)}`, "", "#6f7899", 1.6, 1);
  const stick = `M${pt(hx + 10.5, -hy + 12.6)}Q${pt(hx - 16.5, -hy - 19.8)} ${pt(tx, -ty)}`;
  g.path(stick, "", "#7a5030", 8, 1);
  g.path(stick, "", "#d9a066", 5, 1);
  g.save();
  g.move(cx, -cy);
  g.turn((Math.atan2(tx - cx, Math.max(1, ty - cy)) * 180) / Math.PI, 0, 0);
  const wire = "M-5 -2V14Q-5 21 1 21Q7 21 7 14V-5Q7 -10 2 -10Q-2 -10 -2 -5V11Q-2 14 1 14Q4 14 4 11V-1";
  g.path(wire, "", "#3d4fb5", 4.4, 1);
  g.path(wire, "", "#9fb0ff", 2.2, 1);
  g.restore();
}

// ---- the booklet ----

const SECTIONS = ["play", "outfit", "tricks"];
const Next = 1100,
  Section = 1000;

// The program sends the menu as it is: {t text, h hint, v name, i number, kind 1 on or off, 2 one of several, on, off, items}.
// Here it is sorted into the parts of the booklet. Whatever has no page of its own is on the last one.
function readMenu(text) {
  const d = JSON.parse(text),
    own = SECTIONS.map((v) => d.items.find((q) => q.v === v)).filter(Boolean);
  return {
    note: d.note || "",
    place: d.place || "",
    secs: own.concat([{ t: d.rest, v: "settings", items: d.items.filter((q) => !own.includes(q)) }]),
  };
}

// Small drawings beside the games, in the ink of the text.
const ICON = {
  "game-clip"(g) {
    g.turn(28, 0, 0);
    g.path("M-6 -3V9Q-6 17 1 17Q8 17 8 9V-10Q8 -17 2.5 -17Q-3 -17 -3 -10V8Q-3 11.5 1 11.5Q4.5 11.5 4.5 8V-6", "", MC.ink, 1.7, 1);
  },
  "game-ball"(g) {
    g.path("M-15 -2L-11 -12L-3 -10L3 -16L11 -11L10 -5L17 2L12 8L11 15L2 13L-6 17L-10 9L-17 6Z", "", MC.ink, 1.7, 1);
    g.path("M-11 -12L-5 -2L-15 -2M-3 -10L-5 -2L4 1L3 -16M4 1L10 -5M4 1L12 8M4 1L-1 7L-10 9M-1 7L2 13", "", MC.ink, 1, 1);
  },
  // Somebody behind a corner.
  seek(g) {
    g.path("M2 -17V17M2 -17H18M2 17H18", "", MC.ink, 1.7, 1);
    g.path("M2 -9H-6L-13 -2L-14 14H2M-6 -9L-7 -1L-13 -2", "", MC.ink, 1.7, 1);
    g.oval(-8, 5, 1.6, 2.7, MC.ink, "", 0, 1);
    g.oval(-2, 5, 1.6, 2.7, MC.ink, "", 0, 1);
  },
  draw(g) {
    g.path("M-15 15L-12 6L9 -15L15 -9L-6 12ZM-12 6L-6 12M5 -11L11 -5", "", MC.ink, 1.7, 1);
    g.path("M-1 17Q4 13 8 16T17 14", "", MC.ink, 1.2, 1);
  },
  // A pot, and it is spick and span.
  tidy(g) {
    g.path("M-13 -1H9V4H-13ZM-11 4L-8 17H4L7 4", "", MC.ink, 1.7, 1);
    g.path("M-2 -1V-15M-2 -6Q-4 -13 -12 -12Q-10 -5 -2 -6M-2 -9Q1 -16 8 -15Q7 -8 -2 -9", "", MC.ink, 1.5, 1);
    g.path("M14 -4V4M10 0H18M15 -15V-10M12.5 -12.5H17.5", "", MC.ink, 1.3, 1);
  },
};

// ---- the pencil ----

// A ring drawn by hand around something: it does not quite close, and overshoots. p: how much of it is there.
function circled(g, x, y, a, b, p, seed = 0) {
  if (p <= 0) return;
  const at = [],
    n = Math.max(2, Math.ceil(44 * p));
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * p,
      q = -2.2 + u * 7.1,
      far = 1.02 + 0.07 * u + 0.025 * Math.sin(q * 2 + seed);
    at.push(pt(x + Math.cos(q) * a * far, y + Math.sin(q) * b * far + (u - 0.5) * 2.5));
  }
  g.path("M" + at.join("L"), "", MC.red, 1.7, 0.9);
}
// A line under it, from left to right.
function underline(g, x, y, w, p, seed = 0) {
  if (p <= 0.01) return;
  const at = [],
    n = Math.max(2, Math.ceil((w * p) / 7));
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * w * p;
    at.push(pt(x + u, y + Math.sin(u * 0.045 + seed) * 0.9 + Math.sin(u * 0.13 + seed * 2) * 0.35 - (u / w) * 1.2));
  }
  g.path("M" + at.join("L"), "", MC.red, 1.7, 0.9);
}

// The real Tab, drawn by the same code that draws it on the panel, only smaller and somewhere else on the stage: whatever
// it wears, holds or has drawn on it is exactly as it is. o: name (other clothes), gx, gy (where it looks), open (eyes), sy.
function realTab(r, g, x, y, s, o) {
  const keep = { asMenu: r.asMenu, ghosts: r.ghosts, actors: r.actors, flung: r.flung, fxs: r.fxs, v: r.v, hat: r.hat, form: r.form, oops: r.oops, name: dressed.name, k: dressed.k },
    dress = o.name && OUTFIT[o.name];
  r.asMenu = false;
  r.actors = [];
  r.ghosts = [];
  r.flung = [];
  r.fxs = [];
  r.form = "";
  r.oops = false;
  const open = o.open === undefined ? 1 : o.open;
  r.v = Object.assign({}, r.v, { gx: -(o.gx || 0), gy: -(o.gy || 0), oL: open, oR: open, lid: 1 });
  if (dress) {
    dressed.name = o.name;
    dressed.k = 1;
    r.hat = Object.assign({}, r.hat, { kind: o.name === "season" ? hatNow(r) : dress.hat || "", at: 1, up: 0, x: 0, y: 0, vx: 0 });
  }
  g.save();
  g.move(x, y);
  g.size(s / Math.sqrt(o.sy || 1), s * (o.sy || 1));
  g.move(-60, -110 + r.oy());
  try {
    r.paint(g);
  } finally {
    g.restore();
    Object.assign(r, { asMenu: keep.asMenu, ghosts: keep.ghosts, actors: keep.actors, flung: keep.flung, fxs: keep.fxs, v: keep.v, hat: keep.hat, form: keep.form, oops: keep.oops });
    dressed.name = keep.name;
    dressed.k = keep.k;
  }
}

// ---- by hand ----

// Letters as somebody writes them with a pencil: how wide each one is, and its strokes. The line is at 0, small letters are 6 high.
const PEN = {
  a: [6.8, "M5 -5Q3 -6.6 1.2 -4.6Q-0.4 -1.6 1.4 -0.2Q3.4 0.6 5 -3.4M5.1 -5.6Q4.6 -1.4 6 -0.1"],
  b: [6.2, "M0.8 -10.4Q0.4 -5 0.7 -0.2M0.7 -3.4Q2.4 -6.6 4.4 -5Q5.8 -2.6 4 -0.5Q2.2 0.7 0.7 -1.2"],
  c: [5.8, "M4.6 -4.8Q3 -6.4 1.2 -4.4Q-0.4 -1.4 1.6 -0.2Q3.2 0.5 4.9 -1"],
  d: [6.7, "M4.6 -3.8Q3 -6.4 1.2 -4.4Q-0.4 -1.2 1.5 -0.1Q3.4 0.4 4.8 -3.4M5.2 -10.4Q4.6 -4 5.5 -0.1"],
  e: [5.8, "M0.6 -2.9Q3.4 -2.6 4.5 -3.9Q4.6 -6 2.7 -5.8Q0.5 -5.2 0.4 -2.6Q0.7 0.2 3 0.1Q4.2 0 5 -1.2"],
  f: [5, "M5 -9.6Q3.2 -11 2.5 -8.6Q2 -4 2.3 0.2M0.4 -5.5Q2.4 -5.9 4.4 -5.7"],
  g: [6.4, "M4.8 -4.8Q3 -6.6 1.2 -4.6Q-0.2 -1.8 1.5 -0.5Q3.4 0.2 4.9 -3.6M5 -5.6Q5.2 -1 4.7 1.8Q3.6 4.6 0.8 3"],
  h: [6.2, "M0.8 -10.4Q0.4 -5 0.7 0M0.7 -3Q2.2 -6.2 3.9 -5.4Q5 -4.6 4.7 0"],
  i: [2.9, "M1 -5.6Q0.7 -2.6 1.1 0M1.1 -8.2L1.3 -8"],
  j: [4, "M2.2 -5.6Q2.6 0 1.9 2.4Q0.9 4.4 -0.8 3M2.3 -8.2L2.5 -8"],
  k: [6, "M0.8 -10.4Q0.4 -5 0.7 0M4.4 -5.7Q2.8 -3.8 0.8 -3Q3 -2.4 5 0"],
  l: [3.2, "M1 -10.4Q0.4 -5 0.9 -1Q1.3 0.3 2.4 -0.3"],
  m: [8.8, "M0.6 -5.6Q0.9 -2.6 0.7 0M0.8 -3.4Q2.2 -6.4 3.5 -5.2Q4.1 -4 3.8 0M3.9 -3.4Q5.2 -6.4 6.6 -5.2Q7.4 -4 7.1 0"],
  n: [6.3, "M0.6 -5.6Q0.9 -2.6 0.7 0M0.8 -3.2Q2.4 -6.4 4 -5.2Q4.9 -4 4.7 0"],
  o: [6.3, "M3 -5.8Q0.2 -5.4 0.5 -2.2Q1 0.4 3.2 0Q5.5 -0.8 5 -3.6Q4.4 -6 2.4 -5.7"],
  p: [6.2, "M0.6 -5.6Q1 -1 0.7 3.8M0.8 -3.4Q2.4 -6.6 4.4 -5Q5.8 -2.6 4 -0.6Q2.2 0.4 0.9 -1.2"],
  q: [6.6, "M4.8 -4.8Q3 -6.6 1.2 -4.6Q-0.2 -1.8 1.5 -0.5Q3.4 0.2 4.9 -3.6M5 -5.6Q4.8 -1 5 3.6L6.2 2.4"],
  r: [4.6, "M0.7 -5.6Q1 -2.6 0.8 0M0.9 -3.2Q2 -6 4 -5.4"],
  s: [5.3, "M4.2 -5Q2.6 -6.5 1 -5Q0.4 -3.6 2.6 -3Q4.8 -2.2 3.8 -0.6Q2.2 0.7 0.3 -0.7"],
  t: [4.7, "M1.9 -8.6Q1.5 -3.6 1.9 -1Q2.5 0.4 4 -0.5M0.2 -5.6Q2 -6 3.9 -5.8"],
  u: [6.4, "M0.7 -5.6Q0.3 -0.4 2.2 -0.1Q4 -0.1 4.7 -3.4M4.8 -5.6Q4.4 -1.4 5.5 -0.1"],
  v: [5.6, "M0.4 -5.6Q1.6 -2.6 2.5 -0.1Q3.4 -3 4.8 -5.8"],
  w: [7.9, "M0.3 -5.6Q1 -2.4 1.9 -0.1Q2.9 -2.6 3.6 -4.6Q4.4 -2 5.2 -0.1Q6.2 -3 7 -5.8"],
  x: [5.6, "M0.5 -5.6Q2.4 -3 4.7 0M4.5 -5.7Q2.4 -3 0.2 0"],
  y: [6, "M0.6 -5.6Q0.6 -1.8 2.2 -1.6Q4 -1.8 4.7 -5.6M4.7 -5.6Q4.4 0.6 3.2 2.8Q2 4.2 0.4 3"],
  z: [5.9, "M0.5 -5.5Q2.4 -5.8 4.6 -5.6Q2.6 -2.8 0.3 -0.1Q2.6 -0.4 5 0"],
  0: [6.6, "M3 -9Q0.4 -8.4 0.5 -4Q0.9 0.3 3.2 0Q5.6 -0.8 5.3 -5Q4.8 -9.4 2.4 -8.8"],
  1: [4, "M0.6 -7.2Q1.8 -8 2.4 -9.2Q2 -4 2.3 0"],
  2: [6.2, "M0.7 -7.4Q2 -9.8 4 -8.6Q5.6 -6.6 0.5 0Q3 -0.5 5.4 -0.1"],
  3: [6.2, "M0.8 -8.4Q3.4 -9.8 4.6 -7.8Q4.6 -5.2 2 -5Q5.2 -4.8 5 -2Q3.4 0.9 0.4 -0.7"],
  4: [6.6, "M3.2 -9.2Q1.8 -5.6 0.4 -3Q3 -3.2 5.6 -3M4.2 -5.6Q3.8 -2 4 0.2"],
  5: [6.2, "M4.9 -9Q3 -9.2 1.4 -8.9L1 -5.2Q4.4 -6.2 5 -3Q4.4 0.8 0.5 -0.5"],
  6: [6.2, "M4.4 -9.2Q0.8 -6.6 0.7 -2.6Q1.4 0.4 3.4 0Q5.6 -1.4 4.6 -3.8Q2.8 -5.4 0.9 -2.8"],
  7: [6.2, "M0.5 -8.8Q3 -9.2 5.2 -8.9Q3 -4 2 0.1"],
  8: [6.2, "M4.4 -8.4Q1.8 -9.8 1 -7.4Q1.4 -5.6 3.4 -4.6Q5.6 -2.6 3.9 -0.5Q1.6 0.8 0.6 -1.6Q1 -4 3.6 -5.4Q5.2 -7 4.4 -8.4"],
  9: [6.2, "M4.8 -7.4Q3.4 -9.6 1.4 -8.2Q-0.2 -5.6 2 -4.6Q4.2 -4.6 4.9 -7.4Q5 -3 3.8 0.1"],
  "~": [7.6, "M0.3 -3.4Q1.8 -5.6 3.3 -4.2Q4.8 -2.8 6.4 -4.8"],
  "/": [5.4, "M0.3 1.4Q2.6 -4 4.4 -10.2"],
  ".": [2.6, "M0.7 -0.4L1 -0.2"],
  "-": [5, "M0.4 -3Q2 -3.4 3.8 -3.1"],
  "_": [6.6, "M0 1Q3 0.7 6 1"],
  ":": [2.8, "M1 -4.6L1.2 -4.4M1 -0.4L1.2 -0.2"],
};
// No two letters are quite alike, but it is the same every time.
function handwriting(g, x, y, s, k, col) {
  g.save();
  g.move(x, y);
  g.size(k, k);
  let u = 0;
  [...s].forEach((c, i) => {
    const q = PEN[c.toLowerCase()];
    if (!q) return (u += 4.2);
    g.save();
    g.move(u, 0.45 * Math.sin(i * 2.3));
    g.turn(-4 + 2.4 * Math.sin(i * 1.7 + 1), 0, 0);
    g.path(q[1], "", col, 1.15, 0.92);
    g.restore();
    return (u += q[0] + 0.35 * Math.sin(i * 3.1));
  });
  g.restore();
  return u * k;
}

// How each kind of row is written. Where the words are is kept in ink: [x, y under them, width], for the pencil.
function word(g, w, x, y, s, size, off, align = -1, heavy = 400, room = w.w) {
  g.weight(heavy);
  const long = g.textWidth(s, size),
    k = Math.min(1, room / Math.max(1, long));
  g.text(x, y, s, size * k, off ? MC.pale : MC.ink, align, 1);
  w.ink = [x - (long * k * (align + 1)) / 2, y + size * 0.62, long * k];
}
const WRITE = {
  big(g, w, q) {
    g.save();
    g.move(w.x + 20, w.y + w.h / 2);
    if (ICON[q.v]) ICON[q.v](g);
    g.restore();
    word(g, w, w.x + 58, w.y + w.h / 2, q.t, 20, q.off, -1, 400, w.w - 60);
  },
  dress(g, w, q, r) {
    const x = w.x + w.w / 2,
      k = w.fit;
    realTab(r, g, x, w.y + 74 * k, 0.55 * k, { name: q.v });
    g.path(`M${pt(x - 25 * k, w.y + 76.5 * k)}H${f1(x + 25 * k)}`, "", MC.ink, 1, 1);
    word(g, w, x, w.y + 88 * k, q.t, 11.5 * mix(1, k, 0.6), q.off, 0, 400, w.w - 2);
  },
  button(g, w, q) {
    word(g, w, w.x, w.y + w.h / 2, q.t, 14, q.off);
  },
  // A box to tick.
  switch(g, w, q) {
    const m = w.y + w.h / 2;
    g.path(boxPath(w.x + 1, m - 6, 12, 12, 0), "", q.off ? MC.pale : MC.ink, 1.2, 1);
    if (q.on) g.path(`M${pt(w.x + 2.5, m - 1)}Q${pt(w.x + 5, m + 1.5)} ${pt(w.x + 6.5, m + 4.5)}Q${pt(w.x + 10, m - 5)} ${pt(w.x + 18, m - 11)}`, "", q.off ? MC.pale : MC.red, 2.1, 1);
    word(g, w, w.x + 24, m, q.t, 14, q.off, -1, 400, w.w - 26);
  },
  line(g, w, q) {
    word(g, w, w.x, w.y + w.h / 2, q.t, 13, q.off);
  },
  name(g, w, q) {
    word(g, w, w.x, w.y + w.h / 2, q.t, 14, false, -1, 700);
  },
  // One of several, side by side.
  part(g, w, q) {
    word(g, w, w.x + w.w / 2, w.y + w.h / 2, q.t, 14, q.off, 0, 400, w.w - 8);
    if (q.on) circled(g, w.x + w.w / 2, w.y + w.h / 2, w.ink[2] / 2 + 12, 13, 1, w.x);
  },
};

// Broken into lines that are not wider than that.
function broken(g, s, size, room) {
  const lines = [];
  let line = "";
  for (const word of s.split(" ")) {
    if (line && g.textWidth(line + " " + word, size) > room) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

class Book extends Actor {
  constructor(r) {
    super(r.m.x, r.base);
    this.r = r;
    this.calm = true;
    this.unseen = true;
    this.k = 0; // how far it has grown
    this.open = 0; // 0 shut, 1 lying flat
    this.flip = null; // a page that is being turned: {p, d, from}
    this.play = new Theatre();
    this.lamp = {}; // how bright each row is marked
    this.lift = 0; // the corner that turns the page
    this.quiet = 0; // seconds since the pointer has moved
    this.no = this.picked = null;
    this.done = null; // what has been chosen, when it closes
    this.serial = 0;
    this.turns = 0;
    this.first = null;
    this.box = [90, 10, 90, 150];
    this.look = ""; // which paper it is made of
    this.wash = null; // it is just getting another color: {k from 0 to 1, to, from}
    this.dye();
    this.renew();
  }
  size() {
    return this.box;
  }
  // The booklet is of the same paper as the one on its stage. While it lies open that color spreads over the pages first, and then
  // everything is printed anew on it.
  dye(dt = 0) {
    const l = (!this.leaving && this.play.look) || { sheet: wholeColor(), rim: rimOf() },
      key = l.sheet + l.rim,
      w = this.wash;
    if (!this.look || (key !== this.look && this.open < 0.4)) {
      this.look = key;
      this.wash = null;
      Object.assign(MC, bookLook(l.sheet, l.rim));
      this.serial++;
      this.stale = true;
      return;
    } else if (key !== this.look && !w && !this.flip && !this.leaving) {
      this.look = key;
      this.wash = { k: 0, from: Object.assign({}, MC), to: bookLook(l.sheet, l.rim), done: false };
    }
    if (!w) return;
    w.k += dt * 3.2;
    if (w.k >= 0.5 && !w.done) {
      w.done = true;
      Object.assign(MC, w.to);
      this.serial++;
      this.stale = true;
    }
    if (w.k >= 1) this.wash = null;
  }
  // A color of the paper while it changes.
  tone(name) {
    const w = this.wash;
    return w ? blend(w.from[name], w.to[name], ease(clamp(w.k, 0, 1))) : MC[name];
  }
  // How much of the new color lies over what is printed.
  get veil() {
    return this.wash ? Math.sin(clamp(this.wash.k, 0, 1) * Math.PI) ** 1.2 : 0;
  }
  get sec() {
    return MENU.data.secs[MENU.sec] || MENU.data.secs[0];
  }
  // Other data: everything is drawn anew.
  renew() {
    this.serial++;
    this.stale = true;
    this.rows = this.layout();
    const hot = this.hotRow();
    // What has just been switched is seen on the stage.
    if (hot && hot.q && hot.q.v) this.play.show(hot.q.v, hot.q, true);
  }
  hotRow() {
    return this.rows.find((w) => w.code === MENU.hot) || null;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.still = false;
  }
  points(i) {
    this.quiet = 0;
    this.still = false;
    if (i === MENU.hot) return;
    MENU.hot = i;
    const w = this.hotRow();
    if (w && w.q && w.q.v && w.cue) this.play.show(w.q.v, w.q);
  }
  // Another page.
  go(i) {
    this.quiet = 0;
    const n = MENU.data.secs.length;
    if (i >= Next) i = Section + ((MENU.sec + 1) % n);
    const to = clamp(i - Section, 0, n - 1);
    if (to === MENU.sec || this.flip) return;
    this.flip = { p: 0, d: to > MENU.sec ? 1 : -1, from: MENU.sec, n: ++this.turns, was: this.caption() };
    MENU.sec = to;
    this.rows = this.layout();
    this.lamp = {};
    // The stage changes with it, but only once there is a picture of how it was, see paint().
  }
  caption() {
    if (this.done) return this.done;
    const w = this.hotRow();
    return w && w.q && w.look !== "tab" ? w.q : this.first || {};
  }
  // What the stage shows before the pointer is on anything.
  begin() {
    const s = this.sec,
      all = s.items || [];
    let q = all[0] || {};
    if (s.v === "outfit") q = all.find((o) => o.kind === 2 && o.on) || q;
    if (s.v === "tricks") q = (all[0] || {}).items ? all[0].items[0] : {};
    if (q.items) q = q.items.find((o) => o.on) || q.items[0];
    this.first = q;
    this.play.show(q.v || "calm", q, true);
  }
  // Everything that can be clicked on the right page: {code, x, y, w, h, look, q}.
  layout() {
    const rows = [],
      s = this.sec,
      W = BW - 2 * MX,
      add = (look, q, x, y, w, h, o) => rows.push(Object.assign({ look, q, x, y, w, h, code: q.i, cue: true }, o));
    MENU.data.secs.forEach((q, i) => add("tab", q, 20 + i * 84, -25, 80, 26, { code: Section + i, cue: false }));
    const all = s.items || [],
      top = 72;
    if (s.v === "play") all.forEach((q, i) => add("big", q, MX, top + 8 + i * 72, W, 60));
    else if (s.v === "outfit") {
      const dress = all.filter((q) => q.kind === 2),
        rest = all.filter((q) => q.kind !== 2),
        // It has a large wardrobe. fit: how large they are drawn.
        [cols, high, fit] = dress.length > 15 ? [6, 91, 0.86] : [5, 110, 1],
        cw = W / cols;
      dress.forEach((q, i) => add("dress", q, MX + (i % cols) * cw, top - 4 + Math.floor(i / cols) * high, cw, high - 8, { fit }));
      const y = top + Math.ceil(dress.length / cols) * high + 4;
      rest.forEach((q, i) => add(q.kind ? "switch" : "button", q, MX + (i % 2) * (W / 2), y + Math.floor(i / 2) * 30, W / 2, 28));
    } else if (s.v === "tricks") {
      // An index in two columns, with all of them.
      const cols = [[], []],
        half = all.reduce((a, q) => a + q.items.length + 1.8, 0) / 2;
      let n = 0;
      for (const q of all) {
        cols[n + (q.items.length + 1.8) / 2 < half ? 0 : 1].push(q);
        n += q.items.length + 1.8;
      }
      const tall = Math.max(...cols.map((c) => c.reduce((a, q) => a + q.items.length + 1.8, -0.6))),
        h = Math.min(21, (BH - 24 - top) / tall);
      cols.forEach((c, k) => {
        let y = top - 6;
        const x = MX + k * (W / 2 + 6);
        for (const q of c) {
          rows.push({ look: "name", q, x, y, w: W / 2, h, code: -9 });
          y += h * 1.2;
          for (const o of q.items) {
            add("line", o, x, y, W / 2 - 6, h);
            y += h;
          }
          y += h * 0.6;
        }
      });
    } else {
      let y = top;
      for (const q of all.filter((o) => o.items)) {
        rows.push({ look: "name", q, x: MX, y, w: 74, h: 32, code: -9 });
        const n = q.items.length,
          each = (W - 72) / n;
        q.items.forEach((o, i) => add("part", o, MX + 72 + i * each, y, each, 32));
        y += 42;
      }
      y += 12;
      for (const q of all.filter((o) => !o.items)) {
        if (!q.kind) y += 14;
        add(q.kind ? "switch" : "button", q, MX, y, W, 30);
        y += 32;
      }
    }
    rows.push({ look: "corner", q: null, x: BW - 40, y: BH - 40, w: 40, h: 40, code: Next });
    return rows;
  }
  // Where it lies, once: on the whole on the screen, as near to Tab as possible.
  settle(r) {
    const u = MENU.unit,
      px = clamp(Math.min((r.U * u - 24) / (2 * BW + 12), ((r.Hh - r.base) * u - 16) / (BH + 40)), 0.4, 1);
    this.s = px / u;
    const w = (BW + 8) * this.s;
    this.cx = clamp(r.m.x, w, Math.max(w, r.U - w));
    this.top = clamp(r.fl + r.m.y + (BH + 8) * this.s, r.base + (BH + 8) * this.s, Math.max(r.base + (BH + 8) * this.s, r.Hh - 34 * this.s));
    this.home = [r.m.x + r.inward, r.fl + r.m.y];
  }
  resized(unit) {
    const k = MENU.unit / unit;
    if (!this.s || Math.abs(k - 1) < 1e-6) return;
    this.s *= k;
    this.cx *= k;
    this.top *= k;
  }
  // On the screen to on the paper.
  spot(x, y) {
    return [(x - this.cx) / this.s, (this.top - y) / this.s];
  }
  at(x, y) {
    if (!this.s) return -1;
    const [u, v] = this.spot(x, y),
      on = Math.abs(u) <= BW + 6 && v >= -2 && v <= BH + 6,
      busy = this.open < 0.8 || (this.flip && this.flip.p < 0.75),
      w = busy ? null : this.rows.find((q) => q.code >= 0 && u >= q.x && u <= q.x + q.w && v >= q.y && v <= q.y + q.h);
    return w ? w.code : on ? -2 : -1;
  }
  // Chosen, and the booklet closes on it.
  takes(i) {
    this.picked = { i, k: 1 };
    this.done = (this.rows.find((w) => w.code === i) || {}).q || null;
  }
  poke(x, y) {
    const [u, v] = this.spot(x, y);
    this.quiet = 0;
    this.still = false;
    if (this.play.api && u > VIEW.x && u < VIEW.x + VIEW.w && v > VIEW.y && v < VIEW.y + VIEW.h) this.play.api.pat();
  }
  step(dt, r) {
    if (!this.s) {
      this.settle(r);
      this.begin();
    }
    this.x = r.m.x;
    this.y = r.base;
    if (this.leaving) {
      this.open = Math.max(0, this.open - dt * 5);
      if (this.open < 0.3) this.k = Math.max(0, this.k - dt * 7);
    } else {
      this.k = Math.min(1, this.k + dt * 5);
      if (this.k > 0.55) this.open = Math.min(1, this.open + dt * 2.3);
    }
    if (this.flip && (this.flip.p += dt * 2.1) >= 1) this.flip = null;
    this.dye(dt);
    for (const w of this.rows) {
      const c = w.code,
        to = c === MENU.hot && !(w.q && w.q.off) ? 1 : 0,
        v = nears(this.lamp[c] || 0, to, 16, dt);
      this.lamp[c] = Math.abs(v - to) < 0.01 ? to : v;
    }
    this.lift = nears(this.lift, MENU.hot === Next ? 1 : 0, 12, dt);
    for (const n of ["no", "picked"]) if (this[n] && (this[n].k -= dt * 2.4) <= 0) this[n] = null;
    // Nobody looks any more: the stage stands still, until the pointer moves again.
    this.quiet += dt;
    if (!this.leaving) this.still = this.quiet > 60;
    if (!this.leaving && this.open > 0.35) this.play.step(dt);
    r.asMenu = this.k > 0.02;
    if (this.leaving && this.k <= 0) {
      r.asMenu = false;
      this.gone = true;
    }
    const m = 20 * this.s;
    this.box = [this.x - this.cx + BW * this.s + m, Math.max(10, this.y - this.top + (BH + 14) * this.s), this.cx - this.x + BW * this.s + m, this.top - this.y + 40 * this.s];
  }
  paint(g, r) {
    if (!this.s) return;
    // Printed paper has no light and shade of its own. The other things that stand around have.
    g.lit(0);
    if (this.stale || (this.leaving && this.open <= 0)) g.forget();
    this.stale = false;
    const k = ease(clamp(this.k, 0, 1)),
      // It starts as the sheet that Tab is, and that sheet becomes the cover.
      l = mix(this.home[0] - 34, this.cx, k),
      e = mix(this.home[0] + 34, this.cx + BW * this.s, k),
      t = mix(this.home[1] + 76, this.top, k),
      b = mix(this.home[1], this.top - BH * this.s, k),
      dense = MENU.unit * this.s;
    g.save();
    g.move(l - this.x, this.y - t);
    g.size((e - l) / BW, (t - b) / BH);
    const o = this.open < 0.5 ? 2 * this.open ** 2 : 1 - 2 * (1 - this.open) ** 2;
    this.shadow(g, o);
    this.boards(g, o);
    const f = this.flip,
      p = f ? f.p * f.p * (3 - 2 * f.p) : 1;
    // The right page. While one is turned, the one that is under it, or the one that it covers.
    if (o > 0.01) {
      this.indexTabs(g, dense);
      this.right(g, dense, f && f.d < 0 && p < 1 ? f : null, f ? 0 : 1);
    }
    if (o >= 1) {
      if (f && !f.shot) {
        f.shot = true;
        this.before(g, dense, f);
        this.begin();
      } else if (f && f.d > 0) this.before(g, dense, f);
      else this.left(g, dense);
    }
    if (f) this.leaf(g, f.d > 0 ? p : 1 - p, dense, f);
    if (o < 1) this.cover(g, o, dense);
    else this.spine(g);
    g.restore();
    g.lit(1);
  }
  shadow(g, o) {
    const l = o > 0.5 ? -BW * (o * 2 - 1) : 0;
    for (let i = 5; i > 0; i--) g.path(boxPath(l - i * 2, i * 1.6, BW - l + i * 4, BH + i * 1.8, 2 + i * 2), "#10131f", "", 0, 0.04);
  }
  // The other pages, of which only the edges show.
  boards(g, o) {
    for (let i = 3; i > 0; i--) {
      g.path(boxPath(0, 0, BW + i * 1.3, BH + i * 1.1, 0), this.tone("block"), MC.edge, 0.8, 1);
      if (o >= 1) g.path(boxPath(-BW - i * 1.3, 0, BW, BH + i * 1.1, 0), this.tone("block"), MC.edge, 0.8, 1);
    }
  }
  spine(g) {
    for (const y of [BH * 0.24, BH * 0.76]) {
      g.path(`M0 ${f1(y - 11)}V${f1(y + 11)}`, "", MC.wire, 3.6, 1);
      g.path(`M-0.5 ${f1(y - 10)}V${f1(y + 9)}`, "", MC.shine, 1.4, 1);
    }
  }
  // The paper itself: a little darker towards the spine. d: 1 for the right page, -1 for the left one.
  sheet(g, d) {
    g.path(boxPath(d > 0 ? 0 : -BW, 0, BW, BH, 0), MC.paper, MC.edge, 1, 1);
    for (let i = 0; i < 16; i++) g.path(boxPath(d > 0 ? i * 2.4 : -(i + 1) * 2.4, 0.6, 2.5, BH - 1.2, 0), MC.fold, "", 0, 0.17 * (1 - i / 16) ** 2);
  }
  indexTabs(g, dense) {
    for (const w of this.rows) {
      if (w.look !== "tab") continue;
      const on = w.code - Section === MENU.sec,
        up = on ? 0 : -4 + 3 * (this.lamp[w.code] || 0);
      g.save();
      g.move(w.x, w.y - up);
      if (!g.still(`tab${w.q.v}|${on}|${w.q.t}`, -3, -3, w.w + 6, w.h + 12, dense, 1)) {
        g.path(`M0 ${w.h + 6}L4 0H${w.w - 4}L${w.w} ${w.h + 6}Z`, on ? MC.paper : MC.under, MC.edge, 1, 1);
        g.weight(on ? 700 : 400);
        g.text(w.w / 2, 11.5, w.q.t, 13 * Math.min(1, (w.w - 14) / Math.max(1, g.textWidth(w.q.t, 13))), MC.ink, 0, 1);
        g.stillEnd();
      }
      if (this.wash) g.path(`M0 ${w.h + 6}L4 0H${w.w - 4}L${w.w} ${w.h + 6}Z`, on ? this.wash.to.paper : this.wash.to.under, "", 0, this.veil);
      g.restore();
    }
  }
  // old: the page as it was before, while the new one falls onto it.
  right(g, dense, old, live) {
    const key = old ? `R${old.from}` : `R${MENU.sec}`;
    if (!g.still("sheetR", -1, -1, BW + 2, BH + 2, dense, 1)) {
      this.sheet(g, 1);
      g.stillEnd();
    }
    this.print(g, dense, key, old);
    if (live) this.marks(g);
    if (this.wash) g.path(boxPath(0, 0, BW, BH, 0), this.wash.to.paper, "", 0, this.veil);
    if (live) this.corner(g);
  }
  // What is written on it is one picture.
  print(g, dense, key, old) {
    if (g.still(key + "|" + this.serial, 0, 0, BW, BH, dense, 1)) return;
    if (old) {
      const now = MENU.sec;
      MENU.sec = old.from;
      this.write(g, this.layout());
      MENU.sec = now;
    } else this.write(g, this.rows);
    g.stillEnd();
  }
  // The pencil: a line under what the pointer is on, and a ring around what has been chosen.
  marks(g) {
    for (const w of this.rows) {
      const i = w.ink;
      if (!i || w.look === "tab") continue;
      const seed = w.y * 0.7 + w.x,
        a = this.lamp[w.code] || 0,
        chosen = this.picked && this.picked.i === w.code;
      if (w.look === "dress" && w.q.on && !this.done) circled(g, w.x + w.w / 2, w.y + 42 * w.fit, 31 * w.fit, 38 * w.fit, 1, seed);
      if (chosen) {
        const p = clamp((1 - this.picked.k) * 4, 0, 1);
        if (w.look === "dress") circled(g, w.x + w.w / 2, w.y + 42 * w.fit, 31 * w.fit, 38 * w.fit, p, seed);
        else circled(g, i[0] + i[2] / 2, i[1] - 8, i[2] / 2 + 13, 14, p, seed);
      } else if (!(w.look === "part" && w.q.on)) underline(g, i[0] - 2, i[1] + 1, i[2] + 4, a, seed);
      // Not now: crossed out for a moment.
      if (this.no && this.no.i === w.code) g.path(`M${pt(i[0] - 4, i[1] - 5)}L${pt(i[0] - 4 + (i[2] + 8) * clamp((1 - this.no.k) * 4, 0, 1), i[1] - 9)}`, "", MC.red, 1.7, Math.min(1, this.no.k * 3));
    }
  }
  corner(g) {
    const n = 15 + 16 * this.lift,
      x = BW,
      y = BH;
    g.path(`M${pt(x - n, y + 0.6)}L${pt(x + 0.6, y - n)}V${f1(y + 0.6)}Z`, MC.under, "", 0, 1);
    for (let i = 3; i > 0; i--) g.path(`M${pt(x - n - i * 1.6, y)}L${pt(x - n * 0.8 - i, y - n * 0.8 - i)}L${pt(x, y - n - i * 1.6)}L${pt(x, y - n)}L${pt(x - n, y)}Z`, "#3b3524", "", 0, 0.05);
    g.path(`M${pt(x - n, y)}Q${pt(x - n * 0.86, y - n * 0.5)} ${pt(x - n * 0.94, y - n * 0.94)}Q${pt(x - n * 0.5, y - n * 0.86)} ${pt(x, y - n)}Z`, MC.curl, MC.edge, 1, 1);
  }
  write(g, rows) {
    const s = this.sec;
    g.weight(700);
    g.text(MX, 38, s.t, 26, MC.ink, -1, 1);
    for (const w of rows) if (WRITE[w.look]) WRITE[w.look](g, w, w.q, this.r);
    // At the very end, as in any booklet, what this is.
    g.weight(400);
    if (s.v !== "settings") return;
    g.text(MX, BH - 24, "Tab " + MENU.data.note, 11, MC.grey, -1, 1);
    // Whoever wants to look after that without Tab has to know where it is.
    if (MENU.data.place) {
      g.save();
      g.move(MX + 128, BH - 80);
      g.turn(-1.6, 0, 0);
      handwriting(g, 2, 0, "my whole diary lives here:", 1.12, MC.red);
      const w = handwriting(g, 14, 25, MENU.data.place, Math.min(1.5, 210 / (6 * MENU.data.place.length)), MC.red);
      underline(g, 12, 32, w + 4, 1, 2);
      g.restore();
    }
  }
  // The left page as it was when the page began to turn: a picture, and nothing moves on it.
  before(g, dense, f) {
    if (g.still("was" + f.n, -BW - 1, -1, BW + 2, BH + 2, dense, 1)) return;
    this.left(g, dense, f.was);
    g.stillEnd();
  }
  left(g, dense, was) {
    if (!g.still("sheetL", -BW - 1, -1, BW + 2, BH + 2, dense, 1)) {
      this.sheet(g, -1);
      g.stillEnd();
    }
    this.play.paint(g, dense);
    const q = was || this.caption(),
      room = VIEW.w;
    if (!g.still(`cap${this.serial}|${q.t}|${q.h}|${q.off}`, -BW + 8, VIEW.y + VIEW.h + 6, BW - 16, 112, dense, 1)) {
      const y = VIEW.y + VIEW.h + 28;
      g.weight(700);
      g.text(VIEW.x, y, q.t || "", 15, MC.ink, -1, 1);
      g.weight(400);
      broken(g, q.h || "", 13.5, room)
        .slice(0, 4)
        .forEach((t, i) => g.text(VIEW.x, y + 22 + i * 18, t, 13.5, MC.ink, -1, 1));
      g.stillEnd();
    }
    // Not over the stage: that one changes by itself.
    if (this.wash) {
      const V = VIEW;
      for (const [x, y, w, h] of [[-BW, 0, BW, V.y], [-BW, V.y, V.x + BW, V.h], [V.x + V.w, V.y, -V.x - V.w, V.h], [-BW, V.y + V.h, BW, BH - V.y - V.h]]) g.path(boxPath(x, y, w, h, 0), this.wash.to.paper, "", 0, this.veil);
    }
  }
  // A leaf that stands up from the spine, seen a little from above. p: 0 on the right, 1 on the left. How it bends: the
  // edge that is being pulled goes ahead, and the middle follows.
  bend(p, stiff) {
    const c = Math.cos(p * Math.PI),
      s = Math.sin(p * Math.PI),
      lag = stiff ? 0 : s * 0.3 * BW,
      n = 12,
      at = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        x = BW * c * u + lag * Math.sin(u * Math.PI) * (0.55 + 0.45 * c),
        up = s * 30 * u ** 1.4;
      at.push([x, -up, BH + up * 0.55]);
    }
    return at;
  }
  strips(g, at, front, behind) {
    const edge = `M${at.map((q) => pt(q[0], q[1])).join("L")}L${at
        .slice()
        .reverse()
        .map((q) => pt(q[0], q[2]))
        .join("L")}Z`;
    g.path(edge, at[at.length - 1][0] > 0 ? front : behind, "", 0, 1);
    for (let i = 0; i + 1 < at.length; i++) {
      const a = at[i],
        b = at[i + 1],
        run = (b[0] - a[0]) / (BW / (at.length - 1)),
        light = clamp(Math.abs(run), 0, 1),
        base = run > 0 ? front : behind;
      g.path(`M${pt(a[0], a[1])}L${pt(b[0] + (run > 0 ? 0.6 : -0.6), b[1])}L${pt(b[0] + (run > 0 ? 0.6 : -0.6), b[2])}L${pt(a[0], a[2])}Z`, tone(MC.dusk, base, 0.55 + 0.45 * light ** 0.6), "", 0, 1);
    }
    g.path(edge, "", MC.edge, 1.2, 1);
  }
  leaf(g, p, dense, f) {
    const at = this.bend(p),
      c = Math.cos(p * Math.PI),
      far = at[at.length - 1][0],
      s = Math.sin(p * Math.PI);
    // Its shadow falls on both pages.
    for (let i = 1; i <= 8; i++) {
      const a = Math.max(-BW, Math.min(0, far - i * 7 * s)),
        b = Math.min(BW, Math.max(0, far + i * 9 * s));
      g.path(boxPath(a, 0, b - a, BH, 0), "#2b2718", "", 0, 0.022 * s);
    }
    this.strips(g, at, MC.paper, MC.paper);
    // What is written on it gets narrower, and pale when one looks along it.
    if (c > 0.12) {
      g.save();
      g.size(c, 1);
      this.print(g, dense, f.d > 0 ? `R${f.from}` : `R${MENU.sec}`, f.d > 0 ? f : null);
      g.restore();
    } else if (c < -0.12) {
      g.save();
      g.size(-c, 1);
      if (f.d > 0) this.left(g, dense);
      else this.before(g, dense, f);
      this.shade(g, 1 + c, -1);
      g.restore();
    }
  }
  // Paper that does not lie flat is darker.
  shade(g, a, d) {
    g.path(boxPath(d > 0 ? 0 : -BW, 0, BW, BH, 0), "#4a4433", "", 0, 0.22 * clamp(a, 0, 1));
  }
  // Tab's own face is on the front.
  cover(g, o, dense) {
    const at = this.bend(o, true),
      c = Math.cos(o * Math.PI);
    // Tab itself is the cover, whatever is on the stage.
    const sheet = paperOf(),
      rim = plainRim(),
      ink = sheet && isDark(sheet) ? "#f4f6ff" : "";
    this.strips(g, at, sheet || WH, MC.paper);
    if (c > 0.05) {
      g.save();
      g.size(c, 1);
      const fd = 86;
      g.path(boxPath(1, 1, BW - 2, BH - 2, 7), "", rim, 6, 1);
      // With everything that has been painted on it, up to the edge.
      const U = (x) => clamp((x - 23.2) * 5.05, 1, BW - 1),
        V = (y) => clamp((y - 31.9) * 6.53, 1, BH - 1);
      if (coated(null)) paintCoat(g, coat.at.map(([x, y]) => [x < 40 ? mix(1, U(x), clamp((x - 30) / 10, 0, 1)) : x > 85 && y > 60 ? BW - 1 : U(x), y < 36 ? 1 : y > 107 ? BH - 1 : V(y)]), rim, 6, (i) => coat.at[i][0] > 61 && coat.at[i][1] < 64);
      g.save();
      g.clip(`M4 4H${BW - fd}L${BW - 4} ${fd}V${BH - 4}H4Z`);
      g.size(5.05, 6.53);
      g.move(-23.2, -31.9);
      paintArt(null, g, (x, y) => [x, y]);
      g.restore();
      g.path(`M${BW - fd} 0L${BW - fd + 10} ${fd - 8}L${BW} ${fd}Z`, sheet ? deeper(sheet, 1) : FO, rim, 4, 1);
      const cy = BH * 0.66,
        shut = this.leaving ? 0.12 : 1;
      for (const u of [0.31, 0.69]) {
        g.oval(BW * u, cy, 26, 45 * shut, INK, ink, 6, 1);
        if (shut > 0.5) g.oval(BW * u + 8, cy - 17, 8, 9, WH, "", 0, 1);
      }
      g.restore();
    } else if (c < -0.2) {
      g.save();
      g.size(-c, 1);
      this.left(g, dense);
      this.shade(g, 1 + c, -1);
      g.restore();
    }
  }
}

CLIPS.menu = function* (r) {
  const m = MENU,
    turn = r.tok;
  if (!m.on || !m.data) return;
  if (!m.a || m.a.leaving || m.a.gone) m.a = enter(r, new Book(r));
  m.shut = new Task();
  S.fold();
  yield m.shut;
  if (turn !== r.tok) return;
  if (m.a) m.a.leave();
  yield* until(r, () => !m.a || m.a.gone, 900);
  r.asMenu = false;
  r.jump(90);
  rest(r);
};
