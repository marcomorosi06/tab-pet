// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The user draws on Tab. It comes closer, holds still, more or less, and watches. Lines belong to the sheet: they bend with
// it. They may also leave it: a hat or ears that are drawn above it stay there.

const PAINTS = ["#1d1926", "#ffffff", "#8b8fa8", "#8a5a34", "#e5405e", "#ff9a3c", "#ffd23d", "#5fd48a", "#3fb8e8", "#3d64d8", "#9a7fd0", "#ff8fc0"];
const COLORLINE = PAINTS.join("");
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const MOST = 12 * 1024 - 200; // characters that are kept, see Settings
const THICK = [2, 4.5, 9];

// ---- lines as text, see Canvas::readLines() ----

const pack = (v) => {
  const n = Math.round(clamp((v + 60) / 0.05, 0, 4095));
  return ABC[n >> 6] + ABC[n & 63];
};
const packLine = (s) => "." + ABC[s.c] + ABC[clamp(Math.round((s.w - 0.5) * 4), 0, 63)] + s.p.map(([x, y]) => pack(x) + pack(y)).join("");
const packAll = () => {
  const t = easel.list.map(packLine).join("");
  return t || art.tint ? ABC[art.tint] + t : "";
};
// How far the drawing goes, seen from Tab's feet: left, top, right, bottom.
const span = { of: "", box: [0, 0, 0, 0] };
function artSpan() {
  if (!art.shown) return [0, 0, 0, 0];
  if (span.of !== art.lines) {
    span.of = art.lines;
    span.box = [0, 0, 0, 0];
    for (const { p } of unpack(art.lines)) for (const [x, y] of p) span.box = [Math.min(span.box[0], x - 60), Math.min(span.box[1], y - 110), Math.max(span.box[2], x - 60), Math.max(span.box[3], y - 110)];
  }
  return span.box;
}
// tint: 0 for white paper, otherwise one more than the number of the color.
function unpack(text) {
  const n = (c) => ABC.indexOf(c),
    list = [];
  for (const s of text.slice(1).split(".")) {
    if (s.length < 6 || (s.length - 2) % 4 || list.length > 600) continue;
    const p = [];
    for (let i = 2; i < s.length; i += 4) p.push([(n(s[i]) * 64 + n(s[i + 1])) * 0.05 - 60, (n(s[i + 2]) * 64 + n(s[i + 3])) * 0.05 - 60]);
    const c = n(s[0]),
      w = 0.5 + n(s[1]) / 4;
    if (c >= 0 && c < PAINTS.length && w >= 0.5 && p.every((q) => q.every((v) => v >= -60 && v <= 145))) list.push({ c, w, p });
  }
  return list;
}
function setArt(text, shown) {
  const tint = clamp(ABC.indexOf(text[0] || "A"), 0, PAINTS.length);
  art.lines = text;
  art.tint = tint;
  art.paper = tint && PAINTS[tint - 1] !== WH ? PAINTS[tint - 1] : "";
  art.shown = shown;
}

// Leaves out the points that make no difference.
function simpler(p, far) {
  if (p.length < 3) return p;
  const keep = new Set([0, p.length - 1]),
    todo = [[0, p.length - 1]];
  while (todo.length) {
    const [a, b] = todo.pop(),
      [x0, y0] = p[a],
      dx = p[b][0] - x0,
      dy = p[b][1] - y0,
      l = Math.hypot(dx, dy);
    let most = far,
      at = 0;
    for (let i = a + 1; i < b; i++) {
      const u = p[i][0] - x0,
        v = p[i][1] - y0,
        d = l < 0.01 ? Math.hypot(u, v) : Math.abs(u * dy - v * dx) / l;
      if (d > most) {
        most = d;
        at = i;
      }
    }
    if (at) {
      keep.add(at);
      todo.push([a, at], [at, b]);
    }
  }
  return p.filter((_, i) => keep.has(i));
}

// ---- where it is ----

// Everything in units from the bottom left of the screen. z: how much larger Tab is.
function layEasel(r) {
  const h = clamp(r.Hh * 0.66, 260, Math.min(r.Hh - r.base - 40, (r.U * 0.9) / 1.42)),
    cell = h / 8.6,
    z = (h - 20) / 166,
    wide = 160 * z,
    w = wide + cell * 3 + 44,
    l = (r.U - w) / 2,
    b = r.base + (r.Hh - r.base - h) * 0.42;
  Object.assign(easel, { l, b, w, h, z, cell, wide, tx: l + 12 + 80 * z, ty: b + 10 + 9 * z, side: l + wide + 28 });
}
// What can be pressed: [kind, number, column, row].
const BUTTONS = [
  ...PAINTS.map((_, i) => ["paint", i, i % 3, Math.floor(i / 3)]),
  ...THICK.map((_, i) => ["thick", i, i, 4.25]),
  ["tool", "pen", 0, 5.35],
  ["tool", "fill", 1, 5.35],
  ["tool", "rub", 2, 5.35],
  ["undo", 0, 0, 6.6],
  ["clear", 0, 1, 6.6],
  ["done", 0, 2, 6.6],
];
const buttonAt = ([, , c, r]) => [easel.side + (c + 0.5) * easel.cell, easel.b + easel.h - 14 - (r + 0.5) * easel.cell];
function under(x, y) {
  return BUTTONS.find((q) => {
    const [u, v] = buttonAt(q);
    return Math.max(Math.abs(x - u), Math.abs(y - v)) < easel.cell * 0.48;
  });
}
const onSheet = (x, y) => [60 + (x - easel.tx) / easel.z, 110 - (y - easel.ty) / easel.z];
const inField = ([x, y]) => x > -20 && x < 140 && y > -46 && y < 119;

// ---- opening and closing ----

function openEasel(r) {
  layEasel(r);
  easel.on = true;
  easel.list = unpack(art.lines);
  easel.past = [];
  easel.line = null;
  easel.hot = null;
  easel.touched = Clock.now;
  art.shown = true;
  S.fold();
}
// What has been drawn is kept, however it ends.
function closeEasel(r) {
  if (!easel.on) return;
  endLine(r);
  easel.on = false;
  easel.proud = art.lines !== easel.was;
  easel.was = art.lines;
  if (easel.proud) host.drawn(art.lines);
}
function stepEasel(r, dt) {
  const goal = easel.on ? 1 : 0;
  if (easel.k === goal) return false;
  easel.k = goal ? Math.min(1, easel.k + dt * 2.4) : Math.max(0, easel.k - dt * 3.2);
  return true;
}
// What Tab has scribbled on its own face is not the user's drawing, and is not kept with it. But the rubber takes it away as well,
// and so does the bin.
const scribbled = (r) => (r.ink ? r.ink.s.reduce((a, s) => a + s.p.slice(0, s.n).filter((q) => q[2]).length, 0) : 0);
const noted = (r) => ({ text: art.lines, left: scribbled(r), ink: r.ink && Object.assign({}, r.ink, { tool: null, s: r.ink.s.map((s) => Object.assign({}, s, { p: s.p.map((q) => q.slice()) })) }) });
function wipe(r, x, y, size) {
  if (r.ink) for (const s of r.ink.s) for (const q of s.p) if (q[2] && Math.hypot(q[0] - x, q[1] - y) < size + s.w * 0.35) q[2] = false;
}
function change(r) {
  easel.past.push(noted(r));
  if (easel.past.length > 40) easel.past.shift();
}
function redo(text, r, ink) {
  r.ink = ink;
  setArt(text, true);
  easel.list = unpack(text);
}

// ---- the hand ----

function endLine(r) {
  const s = easel.line;
  easel.line = null;
  if (!s) return;
  if (s.rub) {
    for (const q of easel.list) q.p = simpler(q.p, 0.3);
    setArt(packAll(), true);
    const was = easel.past[easel.past.length - 1],
      left = scribbled(r);
    if (was && was.text === art.lines && was.left === left) easel.past.pop();
    if (!left) r.ink = null;
    return;
  }
  s.p = simpler(s.p, 0.3);
  easel.list.push(s);
  if (packAll().length > MOST) {
    // Not one more. It shakes its head.
    easel.list.pop();
    easel.past.pop();
    easel.full = Clock.now;
    for (let i = 0; i < 5; i++) r.later(i * 90, () => r.kick({ b: i % 2 ? 60 : -60 }));
  }
  setArt(packAll(), true);
}
// Cuts out of all lines what lies under the rubber.
function rub([x, y], size, r) {
  wipe(r, x, y, size);
  const next = [];
  for (const s of easel.list) {
    const far = size + s.w * 0.35;
    if (!s.p.some(([u, v], i) => toSegment(x, y, u, v, ...(s.p[i + 1] || [u, v])) < far)) {
      next.push(s);
      continue;
    }
    let part = [];
    const end = () => {
      if (part.length > 1 || (part.length && s.p.length === 1)) next.push({ c: s.c, w: s.w, p: part });
      part = [];
    };
    s.p.forEach((q, i) => {
      const to = s.p[i + 1] || q,
        n = Math.max(1, Math.ceil(Math.hypot(to[0] - q[0], to[1] - q[1]) / 1.5));
      for (let k = 0; k < (s.p[i + 1] ? n : 1); k++) {
        const u = mix(q[0], to[0], k / n),
          v = mix(q[1], to[1], k / n);
        if (Math.hypot(u - x, v - y) < far) end();
        else part.push([u, v]);
      }
    });
    end();
  }
  easel.list = next.slice(0, 600);
  setArt(packAll(), true);
}
function toSegment(x, y, a, b, c, d) {
  const l = (c - a) ** 2 + (d - b) ** 2,
    t = l ? clamp(((x - a) * (c - a) + (y - b) * (d - b)) / l, 0, 1) : 0;
  return Math.hypot(x - a - t * (c - a), y - b - t * (d - b));
}
// It holds still while there is a pencil on it.
function holdStill(r) {
  for (const k of ["sy", "b", "t", "h", "lx", "ly", "rx", "ry", "ax", "ay", "ex", "ey", "ga", "bum"]) {
    r.v[k] = r.g[k] = REST[k];
    r.w[k] = 0;
  }
}
const TELLS = [
  (r) => {
    r.squeeze = true;
    r.kick({ sy: 2, b: 40 });
    r.later(320, () => { r.squeeze = false; });
  },
  (r) => {
    r.to({ oL: 0, oR: 0, c: -1 });
    r.later(650, () => r.to({ oL: 1.1, oR: 1.1, c: 0.5 }));
  },
  (r) => r.kick({ ear: 11 }),
  (r) => {
    r.to({ bl: 0.9 });
    r.later(1200, () => r.to({ bl: 0 }));
  },
  (r) => r.blink(),
  (r) => r.blink(),
];
function press(q, r) {
  const [kind, n] = q;
  S.pat();
  easel.bump = { q, at: Clock.now };
  if (kind === "paint") {
    easel.color = n;
    if (easel.tool === "rub") easel.tool = "pen";
    r.to({ gx: 8, gy: -3 });
  } else if (kind === "thick") easel.thick = n;
  else if (kind === "tool") easel.tool = n;
  else if (kind === "undo") {
    if (!easel.past.length) return;
    const was = easel.past.pop();
    redo(was.text, r, was.ink);
    r.kick({ ear: -9 });
  } else if (kind === "clear") {
    if (!art.lines && !scribbled(r)) return;
    change(r);
    const cols = easel.list
      .map((s) => PAINTS[s.c])
      .concat(r.ink ? r.ink.s.map((s) => s.c) : [])
      .concat(art.paper || WH);
    redo("", r, null);
    // Shakes all of it off.
    S.crush();
    r.squeeze = true;
    for (let i = 0; i < 7; i++)
      r.later(i * 70, () => {
        r.kick({ b: i % 2 ? 110 : -110 });
        r.burst("bit", 4, () => ({ x: rnd(20, 100), y: rnd(34, 106), vx: rnd(-160, 160), vy: rnd(-170, 10), g: 420, vr: rnd(-500, 500), col: pick(cols), s: rnd(0.9, 1.8), life: rnd(0.5, 0.9) }));
      });
    r.later(560, () => { r.squeeze = false; });
  } else if (kind === "done") {
    closeEasel(r);
    act(easel.proud && art.lines ? "admires" : "calm", true);
  }
}
// what: down, move or up. Says what is there: 1 the sheet and what is around it, 2 something to press.
function sketchOn(what, x, y, r) {
  if (!easel.on || easel.k < 0.98) return 0;
  const at = onSheet(x, y),
    there = under(x, y),
    size = THICK[easel.thick];
  easel.touched = Clock.now;
  easel.hot = there || null;
  // It looks at the point of the pencil, and shuts the eye that it comes too close to.
  const s = easel.line;
  r.to({ gx: clamp((at[0] - 60) / 7, -8, 8), gy: clamp((at[1] - 82) / 9, -7, 6) });
  const close = [46, 74].map((e) => s && Math.hypot(at[0] - e, at[1] - 82) < 13);
  r.to({ oL: close[0] ? 0.08 : 1.1, oR: close[1] ? 0.08 : 1.1 });
  if (what === "down") {
    endLine(r);
    if (there) {
      press(there, r);
      return 2;
    }
    if (!inField(at)) return 0;
    if (easel.tool === "fill") {
      if (art.tint === easel.color + 1) return 1;
      change(r);
      art.tint = easel.color === 1 ? 0 : easel.color + 1;
      setArt(packAll(), true);
      S.fold();
      // That was cold.
      r.to({ oL: 1.6, oR: 1.6 });
      r.kick({ sy: 4, ear: 12, b: 60 });
      r.burst("drop", 6, () => ({ x: rnd(26, 94), y: rnd(90, 108), vx: rnd(-70, 70), vy: rnd(-90, -20), g: 520, s: rnd(0.5, 0.9), life: 0.6 }));
      r.later(700, () => r.to({ oL: 1.1, oR: 1.1 }));
      return 1;
    }
    change(r);
    holdStill(r);
    if (easel.tool === "rub") {
      easel.line = { rub: true, p: [at] };
      rub(at, size * 0.9, r);
    } else {
      easel.line = { c: easel.color, w: size, p: [at] };
      art.lines = ABC[art.tint] + art.lines.slice(1) + packLine(easel.line);
      easel.base = art.lines.length;
    }
  } else if (what === "move" && s) {
    holdStill(r);
    const q = s.p[s.p.length - 1],
      to = [clamp(at[0], -20, 140), clamp(at[1], -46, 119)];
    if (Math.hypot(to[0] - q[0], to[1] - q[1]) < 0.7) return 1;
    if (s.rub) {
      for (let i = 1, n = Math.ceil(Math.hypot(to[0] - q[0], to[1] - q[1]) / size); i <= n; i++) rub([mix(q[0], to[0], i / n), mix(q[1], to[1], i / n)], size * 0.9, r);
      s.p = [to];
      if (Math.random() < 0.3) r.fx("bit", { x: to[0], y: to[1], vx: rnd(-30, 30), vy: -10, g: 260, vr: 200, col: "#ff8fa8", s: 0.7, life: 0.6 });
    } else {
      s.p.push(to);
      art.lines += pack(to[0]) + pack(to[1]);
      // So long a line is rather two.
      if (s.p.length > 400) {
        endLine(r);
        change(r);
        easel.line = { c: s.c, w: s.w, p: [to] };
        art.lines += packLine(easel.line);
      }
    }
  } else if (what === "up") {
    const ticklish = s && !s.rub && s.p.some((q) => q[1] > 94);
    endLine(r);
    if (s && Math.random() < (ticklish ? 0.5 : 0.22)) pick(TELLS)(r);
  }
  r.run();
  return there ? 2 : inField(at) ? 1 : 0;
}

// ---- how it looks ----

const ICONS = {
  pen(g) {
    g.move(-8, 9);
    g.turn(42, 0, 0);
    g.size(0.82, 0.82);
    pencil(g);
  },
  fill(g) {
    g.path("M-9 -2L1 -12L11 -2L1 8Z", "#e9ecf8", "#4f5a8c", 2, 1);
    g.path("M-7 -1H9L1 7Z", PAINTS[easel.color], "", 0, 1);
    g.path("M-3 -8Q-7 -15 -1 -14Q3 -13 2 -5", "", "#4f5a8c", 2, 1);
    g.path("M12 1Q16 7 12.4 8.6Q8.6 7 12 1Z", PAINTS[easel.color], "#4f5a8c", 1.2, 1);
  },
  rub(g) {
    g.turn(-32, 0, 0);
    g.path("M-12 -6H2V6H-12Q-14 6 -14 4V-4Q-14 -6 -12 -6Z", "#ff8fa8", "#4f5a8c", 1.8, 1);
    g.path("M2 -6H12Q14 -6 14 -4V4Q14 6 12 6H2Z", "#f6f8ff", "#4f5a8c", 1.8, 1);
  },
  undo(g) {
    g.path("M-9 -3H4Q11 -3 11 3.5Q11 10 4 10H-4M-4 -9L-10 -3L-4 3", "", easel.past.length ? "#4f5a8c" : "#c3cbe6", 3.2, 1);
  },
  clear(g, r) {
    const c = art.lines || scribbled(r) ? "#4f5a8c" : "#c3cbe6";
    g.path("M-8 -5L-6.4 11H6.4L8 -5ZM-11 -7H11M-4 -7V-11H4V-7M-2.6 -1V7M2.6 -1V7", "", c, 2.4, 1);
  },
  done(g) {
    g.path("M-9 1L-3 8L10 -7", "", "#ffffff", 4.6, 1);
  },
};
// How Tab stands on the easel: it goes there from where it is, and back.
function atEasel(r) {
  const k = ease(easel.k),
    y = r.fl + r.m.y - r.y;
  return { x: mix(r.m.x, easel.tx, k), y: mix(y, easel.ty, k) + Math.sin(k * Math.PI) * 30, z: mix(1, easel.z, k) };
}
function roomForEasel(r) {
  const q = atEasel(r),
    k = q.z;
  return [[q.x, q.y, [130 * k, 30 * k, 130 * k, 170 * k]], [easel.l, easel.b, [12, 12, easel.w + 12, easel.h + 12]]];
}
function showEasel(r, g) {
  if (!easel.k) return false;
  const q = atEasel(r),
    k = easel.k,
    put = (x, y) => [x - r.m.x + 60, 110 - y - r.oy()],
    [l, t] = put(easel.l, easel.b + easel.h),
    { w, h, cell } = easel,
    a = clamp(k * 1.6 - 0.3, 0, 1);
  // What stands around does not grow with it.
  for (const back of [true, false]) paintActors(r, g, back);
  if (a > 0.01) {
    g.save();
    g.move(l + w / 2, t + h / 2);
    g.size(0.9 + 0.1 * a, 0.9 + 0.1 * a);
    g.move(-w / 2, -h / 2);
    const R = 20;
    g.path(`M${R} 0H${f1(w - R)}Q${f1(w)} 0 ${f1(w)} ${R}V${f1(h - R)}Q${f1(w)} ${f1(h)} ${f1(w - R)} ${f1(h)}H${R}Q0 ${f1(h)} 0 ${f1(h - R)}V${R}Q0 0 ${R} 0Z`, "#f1f3fd", "#8296f2", 2.4, a * 0.98);
    // The part that can be drawn on, with small dots.
    const e = easel.wide + 4;
    g.path(`M${22} 10H${f1(e)}Q${f1(e + 12)} 10 ${f1(e + 12)} 22V${f1(h - 22)}Q${f1(e + 12)} ${f1(h - 10)} ${f1(e)} ${f1(h - 10)}H22Q10 ${f1(h - 10)} 10 ${f1(h - 22)}V22Q10 10 22 10Z`, "#c9d1ee", "", 0, a);
    let grid = "";
    for (let x = 28; x < e; x += 26) for (let y = 28; y < h - 14; y += 26) grid += `M${f1(x)} ${f1(y)}H${f1(x + 0.1)}`;
    g.path(grid, "", "#aab6e0", 2.6, a);
    g.restore();
  }
  g.save();
  const [x, y] = put(q.x, q.y);
  g.move(x, y);
  g.size(q.z, q.z);
  g.move(-60, -110);
  r.alone = true;
  r.paint(g);
  r.alone = false;
  g.restore();
  if (a > 0.5)
    for (const b of BUTTONS) {
      const [kind, n] = b,
        [u, v] = buttonAt(b),
        [bx, by] = put(u, v),
        s = cell / 40,
        chosen = (kind === "paint" && n === easel.color) || (kind === "thick" && n === easel.thick) || (kind === "tool" && n === easel.tool),
        hot = easel.hot === b,
        bump = easel.bump && easel.bump.q === b ? clamp(1 - (Clock.now - easel.bump.at) / 180, 0, 1) : 0;
      g.save();
      g.move(bx, by);
      g.size(s * (1 - bump * 0.14), s * (1 - bump * 0.14));
      if (kind === "paint") {
        if (chosen || hot) g.oval(0, 0, 17.5, 17.5, "", chosen ? "#3d50b5" : "#b9c5ff", 3, 1);
        g.oval(0, 0, 13, 13, PAINTS[n], n === 1 ? "#b9c5ff" : "", 1.6, 1);
        g.path("M-7 -4Q-5 -8.4 -0.6 -9", "", WH, 2, n === 1 ? 0 : 0.5);
      } else {
        const ok = kind === "done";
        g.path("M-11 -17H11Q17 -17 17 -11V11Q17 17 11 17H-11Q-17 17 -17 11V-11Q-17 -17 -11 -17Z", ok ? "#43b978" : chosen ? "#dfe5ff" : hot ? "#ffffff" : "#f8f9ff", ok ? "#2c8f58" : chosen ? "#3d50b5" : "#b9c5ff", chosen || ok ? 2.6 : 1.4, 1);
        if (kind === "thick") g.path("M-8 5Q-3 -7 1 0Q4 7 8 -5", "", easel.tool === "rub" ? "#ff8fa8" : easel.color === 1 ? "#b9c5ff" : PAINTS[easel.color], [2.4, 4.6, 8][n], 1);
        else ICONS[kind === "tool" ? n : kind](g, r);
      }
      g.restore();
    }
  return true;
}
function inkColors() {
  return COLORLINE;
}
// The lines around them, where they go over the edge.
let rimline = "";
function inkRims() {
  return rimline || (rimline = PAINTS.map(rimFor).join(""));
}
// The lines, where the sheet is now. around: only what shows around them.
function paintArt(r, g, W, above = 1e9, around = false) {
  if (!art.shown || art.lines.length < 2) return;
  let grid = "";
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 7; i++) {
      const [x, y] = W(-20 + i * 26, -40 + j * 27);
      grid += x.toFixed(2) + " " + y.toFixed(2) + " ";
    }
  if (around) g.ink(grid, art.lines, inkRims(), above, 4);
  else g.ink(grid, art.lines, COLORLINE, above, 0);
}

// What is drawn above the eyes goes over the hat as well: a feather, or a badge.
function artOnHat(r, g, W) {
  if (!art.shown || art.lines.length < 2) return;
  const P = (x, y) => {
    const [u, v] = W(x, y);
    return f1(u) + " " + f1(v);
  };
  g.save();
  g.clip(`M${P(-40, -60)}L${P(160, -60)}L${P(160, 60)}L${P(-40, 60)}Z`);
  paintArt(r, g, W, 60);
  g.restore();
}

// ---- in front of it ----

CLIPS.easel = function* (r) {
  const alone = !easel.on;
  if (alone) openEasel(r);
  if (r.win) r.ground(r.win);
  r.to(pose({ oL: 1.2, oR: 1.2, ear: 0.5 }));
  yield r.w8(450);
  r.to({ ear: 0 });
  yield r.w8(300);
  if (alone) {
    yield r.w8(900);
    closeEasel(r);
  }
  while (easel.on) {
    yield r.w8(rnd(1800, 4200));
    if (!easel.line) r.blink();
    if (Clock.now - easel.touched > 300000) closeEasel(r);
  }
  yield r.w8(400);
};
