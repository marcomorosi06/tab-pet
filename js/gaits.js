// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// How Tab walks. There is no list of walks, only numbers: what it feels, what it wears and what kind of a sheet it is change them, all at the same time and
// each a little. A tired pirate in a good mood walks like one.

// lift: how high a foot comes off the ground. roll: how far the sheet tips from one foot to the other. bob: how much it goes up and down with that.
// hop: how high it bounces. rate: how many steps it needs for the same way. limp: how much one foot is spared. heavy: how hard it treads.
const STEP = { lift: 9, roll: 13, bob: 0.07, hop: 0, rate: 1, limp: 0, heavy: 0, swing: 11 };
// So many times as much as usual, for whoever wears that.
const WALKS = {
  cowboy: { roll: 1.28, lift: 0.85, rate: 0.93 },
  bow: { roll: 0.72, lift: 0.8, rate: 1.16, bob: 1.2 },
  grandpa: { lift: 0.42, roll: 0.8, rate: 1.08, bob: 0.7 },
  grandma: { lift: 0.5, roll: 0.95, rate: 1.06, bob: 0.8 },
  coder: { lift: 0.7, roll: 0.85, bob: 0.8 },
  wizard: { lift: 0.6, roll: 0.6, bob: 0.7 },
  pirate: { roll: 1.5, limp: 0.4 },
  astronaut: { lift: 1.25, rate: 0.82, hop: 5, bob: 0.7 },
  hero: { roll: 0.8, lift: 1.15 },
  chef: { roll: 1.18 },
  detective: { lift: 0.72, roll: 0.65 },
  ninja: { lift: 0.55, roll: 0.25, bob: 0.3, rate: 1.22 },
  economist: { rate: 1.18, lift: 0.85, roll: 0.75 },
  professor: { rate: 0.95, roll: 1.08, lift: 0.9 },
  centurion: { lift: 1.5, roll: 0.55, heavy: 0.35 },
  caesar: { roll: 0.65, lift: 0.8, rate: 0.9 },
  socrates: { rate: 0.94, lift: 0.75 },
  zeus: { roll: 1.12, rate: 0.92, heavy: 0.25 },
  pharaoh: { roll: 0.36, lift: 0.65, rate: 0.95 },
};
// So much more, or less, when it feels nothing but that.
const TREADS = {
  joy: { lift: 0.4, roll: 0.22, bob: 0.4, hop: 13 },
  sad: { lift: -0.5, roll: -0.25, bob: -0.2, rate: -0.08 },
  cross: { lift: 0.45, roll: -0.2, heavy: 1, rate: 0.06 },
  fear: { lift: -0.35, roll: -0.5, bob: -0.4, rate: 0.35 },
  wonder: { lift: 0.1, bob: 0.1 },
  pride: { lift: 0.2, roll: 0.45, rate: -0.08 },
  shame: { lift: -0.3, roll: -0.3, rate: 0.08 },
  fond: { roll: 0.12 },
  bored: { lift: -0.4, roll: 0.15, rate: -0.08 },
};
// Where all of that adds up to just now. v: how fast it goes, rate: how many steps a scene thinks that it takes.
function gaitNow(v, rate) {
  const q = Object.assign({}, STEP),
    own = WALKS[dressed.name] || {},
    h = wanes(),
    weary = tiredness();
  for (const k in own) {
    if (k === "hop" || k === "limp" || k === "heavy") q[k] = own[k] * dressed.k;
    else q[k] *= mix(1, own[k], dressed.k);
  }
  for (const m in TREADS) {
    // A bit of joy does not make it hop yet.
    const n = h[m];
    if (n < 0.1) continue;
    for (const k in TREADS[m]) {
      if (k === "hop") q.hop += TREADS[m].hop * clamp((n - 0.42) / 0.4, 0, 1);
      else if (k === "heavy") q.heavy += TREADS[m].heavy * n;
      else q[k] *= 1 + TREADS[m][k] * n;
    }
  }
  q.lift *= 1 - 0.35 * weary;
  q.rate *= 1 - 0.06 * weary;
  // A foot that is on the ground stays where it is, so how far a step goes follows from how fast Tab is.
  q.swing = clamp((v / (rate * q.rate)) * 1.57, 4.5, 20);
  // Nobody skips at a run, and nobody waddles there either.
  if (v > 150) {
    q.hop *= 0.35;
    q.roll = Math.min(q.roll, 15);
  }
  return q;
}
// It changes its walk like everybody else, over a step or two.
function strides(r, dt) {
  const to = r.gait || STEP;
  for (const k in STEP) r.step[k] = nears(r.step[k], to[k], 7, dt);
}
// A foot comes down. l: the left one.
function treads(r, l) {
  if (r.step.heavy > 0.3) {
    r.w.sy -= 1.5 * r.step.heavy;
    if (!r.air && r.m.y < 1 && Math.random() < 0.5) r.fx("dust", { x: 60 + (l ? -26 : 26), y: 107, vx: (l ? -1 : 1) * rnd(10, 30), vy: -14, s: 0.6 + 0.3 * r.step.heavy, life: 0.4 });
  }
  leavesPrint(r, l);
}

// ---- what is on its feet ----

// Whoever has been in something leaves traces for a while. col: what it was. n: how many steps it is still to be seen.
function steppedIn(r, col, n = 9) {
  r.soles = { col, n, of: n };
}
function leavesPrint(r, l) {
  // Whoever is wet, or black, leaves that behind, too.
  const q = r.soles || (r.m.wet > 0.25 ? { col: "#a9c6ee", n: 4 * r.m.wet, of: 4 } : r.m.soot > 0.25 ? { col: "#5a5470", n: 4 * r.m.soot, of: 4 } : null);
  if (!q || r.m.y > 2 || r.air) return;
  r.fx("print", { x: 60 + (l ? -20 : 20) + r.dir * 3, y: 110, vx: 0, vy: 0, s: 0.45 + 0.55 * (q.n / q.of), life: 5, col: q.col, rot: r.dir });
  if (--q.n <= 0) r.soles = null;
}
