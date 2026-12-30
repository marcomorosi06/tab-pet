// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Of which paper Tab is, and what follows from that: the line around it, its folded shapes, the scraps that fly off it, and
// the booklet that it opens into. White paper has blue lines. Any other has a line of its own color.

const RIMS = {};
// The line around paper of that color: the same hue, but strong enough to be seen, on the paper and next to it.
function rimFor(c) {
  if (!c || c === WH) return BLUE;
  if (RIMS[c]) return RIMS[c];
  if (isDark(c)) return (RIMS[c] = blend(c, "#ffffff", 0.45));
  const v = hex(c),
    grey = (v[0] + v[1] + v[2]) / 3;
  return (RIMS[c] = "#" + v.map((q) => Math.round(clamp((grey + (q - grey) * 1.3) * 0.76, 0, 255)).toString(16).padStart(2, "0")).join(""));
}
// The line around it where nothing is painted.
function plainRim() {
  return art.shown && art.paper ? rimFor(art.paper) : suit().edge || BLUE;
}

// ---- what has been painted on it, seen from afar ----

// The sheet in small squares, and in each of them the number of the color that lies on top, or -1.
const SQ = { x: 21.6, y: 31.2, s: 2.4, w: 32, h: 34 };
function squares(list) {
  const at = new Array(SQ.w * SQ.h).fill(-1);
  for (const { c, w, p } of list) {
    const r = w / 2 + 0.6,
      dab = (x, y) => {
        const i1 = Math.min(SQ.w - 1, Math.floor((x + r - SQ.x) / SQ.s)),
          j1 = Math.min(SQ.h - 1, Math.floor((y + r - SQ.y) / SQ.s));
        for (let j = Math.max(0, Math.floor((y - r - SQ.y) / SQ.s)); j <= j1; j++)
          for (let i = Math.max(0, Math.floor((x - r - SQ.x) / SQ.s)); i <= i1; i++) if (Math.hypot(SQ.x + (i + 0.5) * SQ.s - x, SQ.y + (j + 0.5) * SQ.s - y) <= r) at[j * SQ.w + i] = c;
      };
    dab(p[0][0], p[0][1]);
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1],
        [x1, y1] = p[k],
        n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.6);
      for (let q = 1; q <= n; q++) dab(mix(x0, x1, q / n), mix(y0, y1, q / n));
    }
  }
  return at;
}
// The outline of the sheet. P: where a point of it is now.
function outline(P, arch, hem) {
  const low = 110 - 12 * hem;
  return `M${P(35, 34)}Q${P(49, 32.5)} ${P(62, 34)}L${P(92, 64)}C${P(92.5, 80)} ${P(94, 92)} ${P(95.5, 101)}Q${P(97, 110)} ${P(88, 110)}${hem > 0.01 ? `Q${P(81, low)} ${P(74, 110)}Q${P(67, low)} ${P(60, 110)}Q${P(53, low)} ${P(46, 110)}Q${P(39, low)}` : `Q${P(60, 110 - arch)}`} ${P(32, 110)}Q${P(23, 110)} ${P(24.5, 101)}C${P(27, 84)} ${P(27.5, 62)} ${P(27, 42)}Q${P(27, 34.5)} ${P(35, 34)}Z`;
}
// Such a line as points, always the same number of them for the same letters.
function beads(d) {
  const at = [];
  let x = 0,
    y = 0;
  for (const part of d.match(/[MLQC][^MLQCZ]*/g) || []) {
    const how = part[0],
      q = part.slice(1).trim().split(" ").map(Number),
      n = q.length,
      a = q[n - 2],
      b = q[n - 1];
    if (how === "M") at.push([a, b]);
    else {
      const steps = how === "Q" ? 6 : 10;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps,
          u = 1 - t;
        if (how === "L") at.push([mix(x, a, t), mix(y, b, t)]);
        else if (how === "Q") at.push([u * u * x + 2 * u * t * q[0] + t * t * a, u * u * y + 2 * u * t * q[1] + t * t * b]);
        else at.push([u ** 3 * x + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t ** 3 * a, u ** 3 * y + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t ** 3 * b]);
      }
    }
    x = a;
    y = b;
  }
  return at;
}
function lookAtPaint() {
  const text = art.shown ? art.lines : "";
  // A line that is just being drawn counts when it is finished.
  if (text === coat.of || (easel.line && coat.of !== null)) return;
  coat.of = text;
  if (!coat.at) {
    coat.at = beads(outline((x, y) => x + " " + y, 0, 0));
    coat.hem = beads(outline((x, y) => x + " " + y, 0, 1)).map(([x, y]) => coat.at.reduce((best, q, i) => (Math.hypot(q[0] - x, q[1] - Math.max(y, y > 96 && x > 36 && x < 84 ? 110 : 0)) < Math.hypot(coat.at[best][0] - x, coat.at[best][1] - Math.max(y, y > 96 && x > 36 && x < 84 ? 110 : 0)) ? i : best), 0));
    coat.now = coat.at.map(() => [130, 150, 242, 0]);
  }
  const list = text.length > 1 ? unpack(text) : [],
    on = list.length ? squares(list) : null,
    rgb = PAINTS.map((c) => hex(rimFor(c))),
    count = (o, c) => {
      o[c] = (o[c] || 0) + 1;
    },
    first = (o, all) => Object.keys(o).find((c) => o[c] > all * 0.5);
  const near = coat.at.map(([x, y]) => {
    // What lies next to it, a little further in.
    const sum = [0, 0, 0, 0];
    if (!on) return sum;
    const l = Math.max(1, Math.hypot(60 - x, 74 - y));
    for (const far of [2.5, 5, 8]) {
      const u = x + ((60 - x) / l) * far,
        v = y + ((74 - y) / l) * far,
        c = on[clamp(Math.floor((v - SQ.y) / SQ.s), 0, SQ.h - 1) * SQ.w + clamp(Math.floor((u - SQ.x) / SQ.s), 0, SQ.w - 1)];
      if (c < 0) continue;
      sum[3]++;
      for (let i = 0; i < 3; i++) sum[i] += rgb[c][i];
      sum.top = sum.top === undefined ? c : sum.top;
    }
    return sum;
  });
  const n = near.length,
    edge = {},
    sheet = {};
  coat.want = near.map((q, i) => {
    // Colors run into each other.
    const sum = [0, 0, 0, 0];
    let of = 0;
    for (let k = -3; k <= 3; k++) {
      const o = near[(i + k + n) % n],
        w = 4 - Math.abs(k);
      of += 3 * w;
      for (let j = 0; j < 4; j++) sum[j] += o[j] * w;
    }
    if (q.top !== undefined) count(edge, q.top);
    // One thin line that comes near the edge does not make it colored.
    const k = clamp((sum[3] / of - 0.22) / 0.4, 0, 1);
    return sum[3] ? [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3], k * k * (3 - 2 * k)] : [coat.now[i][0], coat.now[i][1], coat.now[i][2], 0];
  });
  let cells = 0;
  if (on)
    for (let j = 1; j < SQ.h - 1; j++)
      for (let i = 2; i < SQ.w - 2; i++) {
        const x = SQ.x + (i + 0.5) * SQ.s,
          y = SQ.y + (j + 0.5) * SQ.s;
        if (y < 34 || y > 110 || x - y > 28) continue;
        cells++;
        if (on[j * SQ.w + i] >= 0) count(sheet, on[j * SQ.w + i]);
      }
  const most = first(edge, n),
    all = first(sheet, cells);
  coat.most = most === undefined ? "" : PAINTS[most];
  coat.all = all === undefined ? "" : PAINTS[all];
  // Something goes over the edge. It gets a line around it there, and the sheet and that are one.
  coat.over = list.some((s) => s.p.some(([x, y]) => x < 28 + s.w / 2 || x > 93 - s.w / 2 || y < 34 + s.w / 2 || y > 109 - s.w / 2 || x - y > 27 - s.w * 0.7));
  coat.busy = true;
}
// Goes on to what it should be, softly. true: there is something painted at the edge.
function coated(r) {
  lookAtPaint();
  if (coat.busy) {
    const dt = coat.time ? clamp((Clock.now - coat.time) / 1000, 0, 0.05) : 1;
    coat.time = Clock.now;
    let far = 0;
    coat.now.forEach((q, i) => {
      const w = coat.want[i],
        k = q[3] < 0.02 ? 1 : 1 - Math.exp(-dt * 9);
      for (let j = 0; j < 3; j++) q[j] += (w[j] - q[j]) * k;
      q[3] += (w[3] - q[3]) * (1 - Math.exp(-dt * 9));
      far = Math.max(far, Math.abs(w[3] - q[3]), Math.abs(w[0] - q[0]) / 255, Math.abs(w[1] - q[1]) / 255, Math.abs(w[2] - q[2]) / 255);
    });
    if (far < 0.01) {
      coat.now = coat.want.map((q) => q.slice());
      coat.busy = false;
      coat.time = 0;
    } else if (r) r.run();
  }
  return coat.now.some((q) => q[3] > 0.01);
}
const inHex = (q) => "#" + [0, 1, 2].map((i) => Math.round(q[i] / 3) * 3).map((v) => clamp(v, 0, 255).toString(16).padStart(2, "0")).join("");
// The line around the sheet, in the colors that it has next to it. at: the points of it, see beads(). skip: which ones to leave out.
function paintCoat(g, at, base, width, skip = null) {
  const plain = hex(base),
    wavy = at.length !== coat.at.length;
  let run = "",
    last = "";
  const color = (i) => {
    const q = coat.now[wavy ? coat.hem[i] : i];
    return q[3] < 0.01 ? "" : inHex([0, 1, 2].map((j) => mix(plain[j], q[j], q[3])));
  };
  for (let i = 0; i + 1 < at.length; i++) {
    const c = skip && skip(i) ? "" : color(i);
    if (c !== last) {
      if (last) g.path(run, "", last, width, 1);
      run = `M${f1(at[i][0])} ${f1(at[i][1])}`;
      last = c;
    }
    if (c) run += `L${f1(at[i + 1][0])} ${f1(at[i + 1][1])}`;
  }
  if (last) g.path(run, "", last, width, 1);
}
// The folded corner, when it stands up: what is painted below it.
function cornerRim(base, k) {
  const sum = [0, 0, 0, 0];
  let n = 0;
  coat.at.forEach(([x, y], i) => {
    if (x < 62 || y > 66) return;
    n++;
    for (let j = 0; j < 4; j++) sum[j] += coat.now[i][j];
  });
  const plain = hex(base);
  return inHex([0, 1, 2].map((j) => mix(plain[j], sum[j] / n, (sum[3] / n) * k)));
}
// The line around Tab, if it has to be a single color.
function rimOf() {
  lookAtPaint();
  return coat.most ? rimFor(coat.most) : plainRim();
}
// Its color, all in all. Whoever paints all of it with a pencil has a colored Tab, too.
function wholeColor() {
  lookAtPaint();
  return coat.all ? (coat.all === WH ? "" : coat.all) : paperOf();
}
// Small pieces of the paper that it is made of.
function scraps(...cols) {
  const sheet = paperOf(),
    c = pick(cols);
  return sheet ? tinted(c, sheet) : c;
}
// Everything that a folded sheet needs to know about its paper. null: it is white, with nothing on it.
function skinOf() {
  const sheet = paperOf(),
    edge = rimOf();
  return sheet || edge !== BLUE ? { sheet, edge } : null;
}

// ---- how well one can read something ----

function lightness(c) {
  const [r, g, b] = hex(c).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// 1: not at all. 21: black on white. Running text needs 4.5.
function contrast(a, b) {
  const x = lightness(a),
    y = lightness(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// c, moved towards another color until text of the color ink can be read on it that well.
function readable(c, ink, towards, least) {
  for (let t = 0; t <= 1; t += 0.05) {
    const to = blend(c, towards, t);
    if (contrast(to, ink) >= least) return to;
  }
  return towards;
}

// ---- the booklet ----

// Printed in one ink on cream paper, and used with a red pencil. Nothing else has a color of its own.
const CREAM_BOOK = {
  paper: "#fbf8ee",
  edge: "#d9d3c2",
  ink: "#262b45",
  grey: "#6d6f7b",
  pale: "#b5b3ab",
  blue: BLUE,
  red: "#cf4256",
  front: WH, // the cover
  flap: FO, // its folded corner
  block: "#f3efe2", // the other pages, seen from the side
  under: "#e4dfcf", // an index tab that is further back
  curl: "#f0ecde", // the corner that turns the page
  dusk: "#8f8a78", // paper that one looks along
  fold: "#5b5340", // the shadow at the spine
  wire: "#7f88ab",
  shine: "#dfe3f0",
  dark: false,
};
const PENCILS = ["#cf4256", "#a8123f", "#1f4fb8", "#ffd23d", "#ff9db0"];
// The booklet is made of the paper that Tab is made of. Its cover has that very color. The pages are as near to it as they can
// be while one can still read what is on them; dark paper is printed in a light ink.
function bookLook(sheet, rim) {
  if (!sheet) return rim === BLUE ? CREAM_BOOK : Object.assign({}, CREAM_BOOK, { blue: rim });
  const dark = isDark(sheet),
    ink = dark ? blend("#fffaf0", sheet, 0.06) : blend("#1b1f38", sheet, 0.1),
    paper = dark ? readable(sheet, ink, "#0d0f1a", 8.5) : readable(blend(sheet, "#fffdf8", 0.18), ink, "#fffdf8", 9),
    edge = blend(paper, dark ? "#ffffff" : rim, dark ? 0.24 : 0.42),
    side = blend(paper, edge, 0.35),
    pencil = PENCILS.map((c) => ({ c, k: Math.min(contrast(c, paper), 5) + hex(c).reduce((a, v, i) => a + Math.abs(v - hex(paper)[i]), 0) / 300 }));
  return {
    paper,
    edge,
    ink,
    grey: readable(blend(ink, paper, 0.38), paper, ink, 4.6),
    pale: blend(ink, paper, 0.58),
    blue: rim,
    red: contrast(PENCILS[0], paper) >= 3.8 ? PENCILS[0] : pencil.reduce((a, b) => (b.k > a.k ? b : a)).c,
    front: sheet,
    flap: deeper(sheet, 1),
    block: side,
    under: blend(paper, edge, 0.5),
    curl: blend(paper, dark ? "#ffffff" : edge, dark ? 0.1 : 0.22),
    dusk: blend(paper, "#1a1828", 0.45),
    fold: blend(paper, "#1a1828", 0.75),
    wire: blend("#7f88ab", rim, 0.3),
    shine: "#eef0f7",
    dark,
  };
}
