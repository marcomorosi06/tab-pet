// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The small desktop in the booklet. Every outfit has a wallpaper of its own, one for the day and one for the night, and the
// clock of the computer says which. In each of them something moves. Windows and the panel take their colors from it.

const VIEW = { x: -350, y: 22, w: 328, h: 330, floor: 296 }; // on the left page, in pixels from the top of the spine

// When it gets light and dark, by month, in the middle of the north. Tab itself is sleepy later than that, see night().
const DUSK = [17, 18, 19, 20, 21, 21, 21, 20, 20, 19, 17, 17],
  DAWN = [8, 7, 7, 6, 6, 5, 6, 6, 7, 7, 7, 8];
const isDarkOut = () => day.known && (day.hour >= DUSK[clamp(day.month, 1, 12) - 1] || day.hour < DAWN[clamp(day.month, 1, 12) - 1]);

const ROUND = Math.PI * 2;
// The string of lights between the box and the tree.
const TINSEL = [[30.4, 80.6], [33, 82], [32.6, 85], [34.4, 90], [38.6, 89.4], [40.4, 89.4], [44.6, 88.4], [46.6, 88], [50.4, 86.6], [52, 86], [55.4, 85], [57, 84.8], [60, 83.4], [61.4, 83], [62.6, 80.8], [61.4, 78.6], [61.8, 75.6], [62.4, 73.4]];
// The pictures are as wide as the stage and as high as it is with its panel. up: how far each is moved up, so that the panel does
// not hide what it is about, and nothing at the top gets lost. hue: what windows and the panel take from it, by day and by
// night. moves: what moves in the picture itself, by name, see STIRS. by day only: noon. by night only: dark. live: what is
// drawn on top of it, see LIVE. All places are in hundredths of its width and height.
const LAKE = ["water", 52, 66.3, 82, 72, 0.3];
const WALLS = {
  astronaut: {
    up: 28,
    hue: ["#5468cf", "#8492f2"],
    moves: [["breathe", 69.5, 87, 7.5, 4.6], ["sail", 29.4, 70.5, 7.5, 5.6, 0.4, 14], ["drift", 77.2, 19.6, 7.5, 5, 0.9, 0.6, 7], ["drift", 68.9, 30.8, 2, 2.2, 0.7, 0.3, 5]],
    noon: [["wink", 2.6, 3, 9, [30.2, 27.2], [37.9, 25.2]]],
    live: [["stars", 14, 0, 2, 100, 52], ["lamp", 78.8, 16.4, 4, "#ff6b5e", 1.1], ["lamp", 87, 61, 9, "#ffcf6b", 0.25], ["comet"], ["puff", 89, 74, "#e4e6ff", 0.5]],
  },
  bow: {
    up: 14,
    hue: ["#de6a9a", "#b793ea"],
    moves: [["water", 27, 57.4, 73, 81, 0.55], ["water", 0, 59, 27, 79, 0.35], ["water", 73, 70, 100, 78, 0.3], ["drift", 71.5, 65.4, 7.5, 5.6, 0.7, 0.25, 6], ["drift", 83, 67.2, 7, 2.6, 0.8, 0.3, 5], ["leaves", 91, 12, 13, 15, 0.55], ["leaves", 3, 4, 6, 5, 0.5], ["flap", 97.6, 35.3, 3, 2.6, 7], ["breathe", 94.8, 72.6, 3.6, 3], ["drift", 82.8, 81.8, 4.2, 3.2, 0.8, 0, 11], ["drift", 28.6, 54.8, 3, 2, 0.8, 0, 13]],
    live: [["fall", 11, "petal", ["#ffd9e2", "#ffb9cb", "#f58fae"]], ["glitter", 9, 40, 58, 60, 80], ["lamp", 29, 22, 9, "#ffe39a", 0.12], ["lamp", 76, 25, 9, "#ffe39a", 0.12], ["lamp", 8, 35, 8, "#ffe39a", 0.12], ["lamp", 92, 35, 8, "#ffe39a", 0.12]],
  },
  chef: {
    up: 32,
    hue: ["#c9632f", "#5fb0a6"],
    moves: [["breathe", 50.4, 30.6, 14, 13, 0.035, 5], ["drip", 64.2, 49, 4, 6.5, 0.12, 4], ["water", 44, 69, 61, 79.4, 0.45], ["drift", 80.5, 76.6, 8, 4.6, 0.2, 0.5, 2.2], ["rattle", 82, 66.6, 12.5, 7, 73, 70.6, 4], ["wink", 1.1, 1.3, 4.3, [78.9, 73.6], [81.4, 73.3]], ["drift", 27, 75.4, 5.2, 6.6, 0.6, 0.25, 5], ["drift", 59, 69, 6, 2.2, 0.5, 0.25, 4.4], ["breathe", 94, 60, 6, 2.8], ["swing", 98.8, 58, 2, 2.8, 99, 60.6, 9, 3], ["drift", 79.3, 53.8, 3, 4, 0.6, 0.8, 6], ["flap", 9.4, 25.2, 3, 2.5, 5], ["flap", 91.6, 47.8, 2.4, 2, 6], ["flap", 2, 17.2, 3.4, 3, 4.5]],
    live: [["puff", 79, 60, "#fffdf2", 1], ["puff", 89, 74, "#fffdf2", 0.6], ["gleam", 45, 25], ["gleam", 26, 93], ["flutter", 2, ["#e7b34e", "#c98a2e"]], ["lamp", 50, 30, 26, "#fff0b0", 0.05]],
  },
  coder: {
    up: 4,
    hue: ["#3a9a89", "#63c9b2"],
    moves: [["breathe", 31, 5.6, 15, 3.2, 0.07, 4], ["wink", 1, 1.5, 4.3, [65.2, 34.1], [70, 34.1]], ["swing", 80.4, 4.6, 4.2, 4.6, 80.4, 8.4, 6, 2.2], ["swing", 93, 19.8, 4, 4, 93, 16.6, 4, 3.4], ["swing", 94, 27.2, 4.2, 4, 93.6, 24, 5, 3], ["swing", 93, 35.1, 4, 4, 93, 32, 4, 3.8], ["drift", 40.4, 45, 2.4, 2.4, 1, 0.2, 2.6], ["hop", 71, 68.4, 5, 3.4, 0.7, 1.7], ["breathe", 98.6, 90.5, 6, 5, 0.05, 2.6], ["drift", 53.2, 68.4, 1.6, 1.7, 0.2, 0.7, 6]],
    live: [["typing", 19, 37.3], ["lamp", 82, 2.6, 4, "#ff5e5e", 0.9], ["windows", [[7.5, 76], [13.4, 76], [19.4, 76], [31, 76], [71.6, 76], [86.5, 76]], "#ffd27a"], ["ants"]],
  },
  detective: {
    up: 32,
    hue: ["#b0803a", "#76aab2"],
    moves: [["swing", 15.2, 53, 3.8, 3.6, 15.2, 50, 6, 3.4], ["swing", 94.2, 55.6, 3.4, 3.6, 94.2, 52.2, 6, 3], ["drift", 27.4, 84.4, 3.6, 4, 0.1, 0.7, 3.4], ["wink", 0.8, 1, 4.1, [28.8, 83]], ["drift", 66.7, 68, 3.6, 4.4, 0.4, 0.15, 4], ["wink", 1, 1.4, 8, [43.4, 35.6], [45.9, 35.6]], ["smoke", 22, 16.5, 9, 5, 0.7], ["smoke", 6, 9, 8, 5, 0.7]],
    live: [["mist", "#fff1cf", "#a9c9cc"], ["lamp", 95, 47, 13, "#ffdf8a", 0.3], ["moths", 95, 47, 3], ["gleam", 56, 92], ["lamp", 54, 47, 20, "#fff3c4", 0.05], ["windows", [[4, 40], [18.5, 44.6], [8.5, 66], [9, 53.5]], "#ffe7a3"]],
  },
  grandma: {
    up: 26,
    hue: ["#8a5fb8", "#b49af0"],
    moves: [["swing", 17.6, 29.5, 14, 14.2, 17.6, 29.5, 5, 8], ["swing", 84.4, 54, 12, 15, 84.4, 69, 3.4, 3.4], ["drift", 64, 20.4, 7.5, 5, 0.6, 0.6, 6], ["swing", 39.4, 77.6, 2.4, 3, 41.4, 80, 12, 2.6], ["breathe", 44.4, 78.2, 4.6, 4], ["hop", 4.4, 60.4, 4.6, 3.6, 0.5, 2.9], ["breathe", 14, 62.6, 5, 3.6], ["hop", 7.8, 69.8, 4.6, 3.6, 0.6, 3.7], ["wink", 0.6, 1.1, 5, [7.8, 87], [9.2, 87]], ["drift", 90.6, 82.8, 5.6, 3.8, 0.9, 0, 9], ["swing", 70.8, 43, 2.2, 3.6, 71, 48, 6, 4], ["swing", 75, 51, 3, 5, 76, 57, 4, 4.6], ["drift", 54.6, 85, 2.8, 4, 0.3, 0.4, 5], ["swing", 98.6, 66, 1.8, 3.4, 98.8, 62.6, 6, 3]],
    live: [["puff", 42, 43, "#fff6ff", 0.7], ["fall", 7, "fluff", ["#fff4dc", "#f3d6f0", "#d9c6f2"]], ["stars", 9, 30, 0, 100, 34], ["lamp", 49.4, 49, 5, "#ffe39a", 0.12], ["lamp", 59.8, 49, 5, "#ffe39a", 0.12], ["gleam", 60, 18]],
  },
  grandpa: {
    up: 24,
    hue: ["#b9581f", "#d0a07a"],
    moves: [["leaves", 58, 10, 46, 22, 0.55], ["swing", 55.4, 37.4, 9.4, 9, 57, 28.6, 4, 3.8], ["wink", 0.5, 0.7, 5, [88.8, 47], [90, 47]], ["wink", 0.5, 0.6, 3.7, [52.5, 38.4], [54, 38.4]], ["wink", 0.9, 1.4, 11, [90.2, 62.6], [93.6, 62.6]], ["peck", 34.6, 83.8, 5.6, 4.6, 35.6, 87.4, 7, 3.1], ["peck", 57.4, 84.8, 5.4, 3.4, 58, 87, 7, 2.3], ["peck", 46.6, 82.2, 5, 3, 46.6, 84, 7, 4.1], ["peck", 71, 81.4, 5.4, 4.4, 70, 84.6, 7, 3.6], ["peck", 65.6, 68.8, 5.4, 5, 66, 72.6, 5, 4.7], ["drift", 6, 30.6, 8, 6, 1.2, 0.8, 7], ["drift", 65.4, 87.8, 4, 3, 0.3, 0.3, 4]],
    live: [["fall", 12, "leaf", ["#e08a2e", "#c9561f", "#f0b03f", "#9c3d1c"]], ["flies", 7, 50, 62, 96, 88], ["lamp", 40, 57, 15, "#ffe9a8", 0.2]],
  },
  cowboy: {
    up: 14,
    hue: ["#d9603a", "#a59ad6"],
    moves: [["peck", 88.6, 31, 3.6, 4.6, 89, 35, 9, 5], ["swing", 92, 39.2, 4.8, 4.4, 91.6, 35, 5, 3.4], ["swing", 84, 45.3, 3.8, 3.2, 82.6, 42.2, 6, 2.9], ["swing", 17.6, 47.6, 2.8, 4.4, 17.6, 43.4, 6, 3.1], ["swing", 74, 48.8, 2.8, 3, 74, 46.4, 6, 3.6], ["swing", 27.4, 53.6, 1.8, 2.4, 27.4, 51.4, 6, 2.7], ["peck", 14, 64.4, 5, 6, 13, 70, 6, 4.4], ["swing", 77.4, 70.2, 4, 4, 77.4, 70.2, 16, 2.6]],
    live: [["tumble"], ["stars", 12, 0, 0, 100, 26], ["dust", "#ffd9a0"], ["windows", [[94, 45], [85, 61], [97, 61], [3, 45]], "#ffe08a"], ["lamp", 48, 44, 30, "#fff3c4", 0.04]],
  },
  hero: {
    up: 20,
    hue: ["#4a62b5", "#8aa0f6"],
    moves: [["sail", 3, 39.6, 4.6, 6, 0.5, 9], ["swing", 11.8, 39.8, 3.4, 2.6, 11.8, 38, 9, 2.2], ["swing", 18.4, 44.2, 4.2, 4.2, 18.4, 41, 7, 2.6], ["swing", 26.5, 44.2, 4.4, 3, 26.5, 41.8, 8, 2.4], ["drift", 34.4, 19.8, 5.2, 3.6, 1.2, 0.9, 5], ["sail", 82.6, 72.8, 4.6, 3.6, 0.45, 8], ["breathe", 78, 73.4, 4, 4.4, 0.05, 2.8], ["wink", 1.7, 2.8, 4.9, [89.1, 46.2], [94.9, 46.2]], ["wink", 0.6, 0.7, 3.3, [76.5, 70]], ["sail", 27.4, 76.4, 2, 1.6, 0.25, 7], ["drift", 35.6, 29.6, 9, 3, 1.4, 0, 17], ["drift", 12, 11.6, 14, 5.6, 1.2, 0, 21]],
    noon: [["drift", 81, 13, 19, 7, 1.2, 0, 24]],
    dark: [["drift", 81.2, 15.4, 13, 9, 0.9, 0.4, 3.6]],
    live: [["signal"], ["lamp", 87.8, 25.4, 5, "#ff5e5e", 0.8], ["stars", 9, 0, 0, 66, 26], ["dart"], ["windows", [[6, 59], [10, 65], [26, 63], [36, 72], [84, 57], [93, 59]], "#ffe08a"]],
  },
  ninja: {
    up: 20,
    hue: ["#cf4630", "#97a2ec"],
    moves: [["leaves", 4, 5, 6.5, 7, 0.6], ["swing", 9.4, 72, 3.4, 4.8, 9.4, 68, 7, 3], ["swing", 21.6, 71.6, 3, 4.6, 21.6, 67.6, 7, 2.8], ["swing", 35, 69, 3.4, 4.8, 35, 64.6, 7, 3.2], ["swing", 47.3, 65.4, 3.2, 4.6, 47.3, 61, 7, 2.9], ["drift", 15.6, 65.4, 3, 3.4, 1, 0.2, 6], ["flap", 10, 18, 5.6, 4.2, 2.2, 0.22], ["drift", 20, 28.2, 3.4, 2.8, 0.9, 0.7, 4], ["drift", 2.2, 28.4, 2.6, 2.2, 0.6, 0.6, 3.4], ["wink", 0.9, 1.3, 4.4, [27.6, 83.8], [30.1, 83.8]], ["wink", 0.9, 1, 13, [85, 77.4]], ["sail", 88.6, 76.4, 3, 1.8, 0.3, 7], ["water", 24, 73, 66, 80, 0.4], ["swing", 34, 78.8, 2.2, 1.8, 33, 80.4, 8, 3]],
    live: [["fall", 10, "maple", ["#d8402c", "#b52c2c", "#ee7a35"]], ["lamp", 9.5, 71.5, 9, "#ff8a4a", 0.35], ["lamp", 21.7, 71, 8, "#ff8a4a", 0.35], ["lamp", 35, 68.4, 8, "#ff8a4a", 0.35], ["lamp", 47.4, 64.6, 8, "#ff8a4a", 0.35], ["cranes"], ["glitter", 7, 36, 74, 62, 80]],
  },
  pirate: {
    up: 28,
    hue: ["#23808a", "#69b0e0"],
    moves: [["swing", 51, 40, 27, 25, 51, 58, 1.5, 6], ["sail", 54.6, 15.6, 5.6, 4.6, 0.45, 11], ["water", 0, 58, 100, 65.6, 0.5], ["water", 42, 65.6, 100, 77, 0.55], ["swing", 9, 47, 8, 10.6, 5, 57, 5, 5], ["swing", 79.6, 47, 8, 10.6, 84, 57, 5, 4.4], ["swing", 91.6, 53, 4.4, 5, 93, 57.6, 7, 3.7], ["swing", 22.2, 41.6, 5.4, 5.6, 22.2, 48, 4, 4.2], ["wink", 1.6, 1.2, 6, [19.6, 55.8], [25.2, 55.8]], ["wink", 0.6, 0.9, 5, [48.8, 34.2], [51.3, 34.2]], ["swing", 38.4, 67, 3.2, 4, 37.6, 71.6, 8, 2.6], ["drift", 61.2, 87, 6.4, 4.4, 0.8, 0, 2.6], ["wink", 0.7, 0.8, 3.4, [60.5, 86.8], [62, 86.8]], ["breathe", 71.4, 80.8, 5.6, 2.6, 0.07], ["drift", 76.3, 67, 4.8, 2.4, 0.7, 0.5, 5], ["flame", 42.8, 83.8, 1.6, 2.6, 0.25]],
    live: [["glitter", 10, 40, 60, 60, 78], ["lamp", 42.8, 83.5, 12, "#ffcf6b", 0.4], ["gleam", 25, 77], ["gleam", 32, 78], ["gleam", 29, 74], ["gulls"], ["windows", [[33.4, 48.6]], "#ffe08a"]],
  },
  wizard: {
    up: 22,
    hue: ["#6a58c4", "#8fdcc0"],
    moves: [["breathe", 62, 64, 36, 14, 0.04, 6], ["drift", 64, 21.4, 9.4, 7.6, 0.6, 0.9, 4.4], ["wink", 1, 1.1, 4.7, [83.8, 13.4], [85.8, 13.4]], ["swing", 79.7, 25.6, 3.6, 7, 79.7, 17.6, 7, 3], ["swing", 89.2, 31.6, 3.2, 9, 89.2, 20.6, 6, 3.4], ["swing", 98, 32, 3.4, 7, 97.8, 25, 7, 2.7], ["sail", 38, 27, 4, 2.6, 0.35, 9], ["swing", 62, 78.8, 2.8, 2, 62, 80.6, 12, 2.4], ["drift", 20, 8, 12, 5, 1.6, 0, 9], ["swing", 54.8, 13, 1.6, 2.4, 53, 11, 12, 2.8], ["wink", 0.5, 0.6, 3.1, [87.7, 79.4], [89.1, 79.4]], ["sail", 11, 45, 7, 20, 0.4, 14], ["swing", 95, 52, 7, 5, 88, 54, 4, 5]],
    live: [["trail"], ["bubbles", 45.5, 77], ["flies", 6, 4, 60, 60, 80], ["lamp", 79.7, 28.4, 6, "#ff8fd0", 0.5], ["lamp", 89.2, 36, 6, "#7dffd0", 0.4], ["lamp", 97.8, 36.6, 6, "#ffb35e", 0.45], ["stars", 8, 0, 0, 74, 20], ["lamp", 45, 85, 7, "#ff9a3e", 0.5]],
  },
  economist: {
    up: 0,
    hue: ["#4f8a63", "#7f98e4"],
    moves: [["ring", 7, 84.4, 4.8, 3.8, 7, 87, 0], ["ring", 19, 85.6, 4.8, 3.8, 19, 88, 6.5], ["wink", 1.8, 1.1, 10, [48.2, 73.7], [54.5, 73.7]]],
    noon: [["swing", 8.4, 47, 9.6, 15, 7.6, 34.6, 3.2, 4.2], ["swing", 28.8, 46.6, 8.6, 15, 29, 33.2, 3.2, 3.8], ["breathe", 28.6, 54, 6.4, 4.4, 0.05, 4.4], ["wink", 0.9, 1, 3.9, [7.7, 51.1], [10, 51.1]], ["drift", 75.3, 29.3, 5.6, 5.8, 0.1, 1.4, 5], ["hop", 86.6, 35, 3, 3.6, 0.4, 2.4], ["swing", 76, 84, 2.8, 4, 73, 86.6, 7, 2.8], ["wink", 1.1, 1.1, 4.6, [68.8, 78.8], [71, 78.7]], ["wink", 1.2, 1.3, 3.1, [78.8, 59], [80.8, 59]], ["hop", 86.8, 44, 5.6, 3.6, 0.5, 3.1], ["drift", 47.6, 53.8, 6.4, 3.2, 1.4, 0.5, 6]],
    dark: [["breathe", 88, 83, 14, 8, 0.05, 4.6], ["breathe", 67, 85, 7, 4, 0.07, 3.4], ["breathe", 9.4, 58.6, 6.6, 6, 0.05, 4], ["breathe", 86.6, 44.2, 5.4, 3.6, 0.05, 3.8], ["hop", 86.6, 35.4, 3, 3.6, 0.3, 3.1], ["swing", 27.4, 45, 8, 14, 27.4, 29, 2, 5]],
    live: [["fall", 8, "sheet", ["#fdf8f0", "#f2e6e4", "#f6c4c8"], 1], ["gleam", 85, 74], ["gleam", 90, 86], ["gleam", 76, 28], ["lamp", 84.5, 20, 6, "#ffe9a0", 0.1], ["lamp", 66, 58, 4, "#ffe9a0", 0.15], ["shine", 86, 70, 12, "#ffe58a"]],
  },
  professor: {
    up: 0,
    hue: ["#a8603a", "#7f9cf0"],
    moves: [["swing", 49.4, 20.2, 6.2, 7.2, 49.4, 20.4, 8, 7, 0.75], ["drift", 36, 19.4, 5, 4.6, 0.4, 0.8, 5], ["hop", 59, 23.4, 3, 2.8, 0.9, 1.5], ["drift", 63.8, 19, 3.2, 3.2, 0.3, 0.7, 4.3], ["wink", 0.9, 1, 4.4, [90.2, 48.9], [91.8, 48.9]], ["drift", 77, 69.4, 2.6, 1.8, 0.9, 0, 11], ["swing", 94.1, 75.4, 1.4, 2, 94.1, 77.4, 9, 2.2], ["swing", 87.6, 71.6, 4, 2.6, 87.6, 69, 8, 1.1], ["hop", 66.2, 87.2, 2.2, 2.4, 0.4, 1.9], ["hop", 70, 87.7, 2.2, 2.2, 0.4, 2.3], ["breathe", 4.9, 79.4, 5, 5, 0.05, 3.8]],
    noon: [["wink", 0.8, 1.2, 4.2, [12.1, 80.2], [14.4, 80.2]], ["wink", 0.8, 1.2, 3.5, [27.3, 80.3], [29.6, 80.3]], ["wink", 0.8, 0.9, 3.9, [31.2, 62.2], [32.6, 62.2]], ["breathe", 20.6, 81.6, 3.8, 5, 0.03, 3.1], ["swing", 22.6, 62.4, 2.2, 3, 23.6, 65, 10, 2.8], ["drift", 84.6, 15.4, 9.4, 4.4, 1, 0, 19]],
    dark: [["breathe", 13.2, 80.6, 4, 5, 0.05, 4.2], ["breathe", 28, 80.6, 4, 5, 0.05, 3.6], ["swing", 85, 51.4, 7, 7, 80, 62, 4, 5], ["drift", 23.4, 45, 6.4, 4.6, 1, 0.1, 3.4], ["hop", 4, 46.4, 2.6, 2.4, 0.6, 1.3], ["hop", 10.2, 46.2, 3, 2.4, 0.6, 1.5], ["hop", 15.4, 46.6, 2.6, 2.4, 0.6, 1.2], ["drift", 83.4, 7, 3.4, 4.4, 0.4, 1.2, 4]],
    live: [["fall", 8, "fluff", ["#fff0c4", "#ffe3a8"]], ["stars", 8, 70, 0, 94, 18], ["lamp", 49.6, 20.4, 11, "#ffcf6b", 0.12], ["lamp", 76.4, 39.2, 5, "#fff6d8", 0.05], ["lamp", 96, 70, 7, "#d8ffc8", 0.08]],
  },
  centurion: {
    up: 0,
    hue: ["#b5483a", "#8fa4ee"],
    moves: [["sail", 23.6, 39.6, 5, 4, 0.3, 10], ["swing", 3.6, 47.4, 2.6, 6.4, 4, 41, 6, 3], ["swing", 57.4, 14, 5.4, 14, 57.4, 1.4, 1.8, 5]],
    noon: [["hop", 11.7, 63.6, 3.4, 5, 0.6, 1.3, 0], ["hop", 16.2, 65.4, 3, 4, 0.6, 1.3, 0.2], ["hop", 21.4, 66, 3.4, 5, 0.6, 1.3, 0.4], ["hop", 26.8, 67.2, 3.4, 5, 0.6, 1.3, 0.6], ["hop", 32.6, 69, 3.6, 5.2, 0.6, 1.3, 0.8], ["sail", 29.6, 63, 2.2, 2.4, 0.2, 8], ["peck", 9.8, 77.4, 3.2, 2.8, 9.8, 81, 8, 2.7], ["peck", 5.4, 78.6, 2.8, 2.6, 7, 82, 8, 3.3], ["peck", 14, 79, 2.8, 2.6, 12.6, 82, 8, 2.2], ["swing", 14.8, 84.4, 1.8, 2.6, 13.4, 87, 14, 0.7], ["wink", 0.9, 0.9, 4.3, [86.7, 59.1], [88.7, 59.1]], ["swing", 82.4, 66.8, 2.6, 3.8, 84.4, 69.4, 8, 3], ["peck", 66.4, 78.6, 2.6, 3.4, 68, 82, 9, 3.4], ["peck", 76, 78.6, 2.6, 3.4, 74, 82, 9, 2.6], ["breathe", 69, 85.4, 4.4, 2.8, 0.06]],
    dark: [["flame", 77.8, 62, 3.6, 4.4, 0.5], ["wink", 1.2, 1.2, 3.8, [6.2, 79.4], [13.4, 79.4]], ["peck", 9.8, 77.4, 3.2, 3, 9.8, 81, 6, 4], ["drift", 25.4, 81.6, 5, 4.2, 1.2, 0.2, 7], ["peck", 70.4, 78, 2.4, 3.6, 68, 81.6, 8, 3.1], ["peck", 74.8, 80.6, 2.4, 3.2, 72.6, 84.6, 8, 2.5], ["breathe", 67, 60.6, 3, 4, 0.05, 3.6], ["breathe", 85, 60.4, 3, 4, 0.05, 4], ["swing", 71.6, 70.6, 2.4, 2.6, 73, 73, 8, 3]],
    live: [["fall", 6, "petal", ["#e0473a", "#c83a34", "#f0776a"]], ["stars", 8, 0, 0, 28, 26], ["shine", 77.8, 62.6, 13, "#ff9a4a"], ["sparks", 77.8, 58]],
  },
  socrates: {
    up: 0,
    hue: ["#3f86b8", "#929ff0"],
    moves: [["leaves", 24, 27, 34, 19, 0.5], ["swing", 31.6, 49, 3.6, 18, 31.6, 32, 3, 4], ["water", 47, 28.4, 69, 32, 0.3], ["wink", 1.7, 2.2, 13, [85.2, 55.3], [89.6, 55.3]]],
    noon: [["drift", 70, 7.6, 4.8, 5, 0.7, 1.2, 3], ["swing", 71.4, 6, 2.6, 3.4, 71, 9.6, 12, 0.5], ["breathe", 23, 48.8, 3.4, 3.8, 0.06, 3.6], ["swing", 18.6, 64, 3.8, 5.6, 17.6, 69, 5, 1.8], ["swing", 86.8, 74, 2.8, 4.4, 87.6, 78, 10, 3], ["breathe", 91.6, 77, 5, 2.4, 0.07, 3.4], ["drift", 80.4, 83.4, 2.6, 2.6, 0.9, 0.1, 8], ["wink", 0.9, 1.2, 4.1, [69.4, 67], [71.8, 66.8]], ["smoke", 23, 63.2, 1.8, 3, 0.5], ["wink", 0.6, 0.5, 5, [44.4, 47], [46, 47]]],
    dark: [["wink", 1, 1.05, 4.3, [22.1, 47.9], [24.2, 47.9]], ["swing", 17.4, 62.6, 7.4, 5, 17, 57, 5, 4], ["wink", 0.75, 0.75, 3.6, [87, 44], [88.5, 44]], ["breathe", 71, 67, 4.4, 4.4, 0.05, 4]],
    live: [["fall", 5, "leaf", ["#8fb060", "#6f9448", "#b8c878"]], ["stars", 10, 48, 0, 100, 16], ["lamp", 31.6, 61, 9, "#ffc060", 0.25], ["moths", 32, 50, 4], ["flies", 6, 60, 55, 98, 84], ["gleam", 87, 20]],
  },
  caesar: {
    up: 0,
    hue: ["#a8509c", "#b494f4"],
    moves: [["drift", 67.3, 78.7, 3.8, 3.4, 0.5, 0.35, 4]],
    noon: [["sail", 10, 44, 4.6, 40, 0.3, 46], ["sail", 29.6, 36, 3, 23, 0.4, 30], ["drift", 75.4, 13.6, 5.6, 4.4, 1, 1.3, 3.2], ["swing", 77, 12.8, 2.4, 2.6, 75.4, 14, 14, 0.4], ["swing", 72, 56.6, 6.4, 5.4, 68, 52, 3, 1.7], ["wink", 1.1, 1.1, 3.9, [72.7, 57]], ["drift", 95.4, 84.4, 5.4, 3.4, 0.7, 0, 2.2], ["wink", 0.7, 0.8, 4.4, [94.7, 83.6], [96.1, 83.6]], ["swing", 73, 79, 3, 4.4, 75.4, 80.6, 9, 3], ["wink", 0.5, 0.6, 3.3, [75.3, 79.9], [76.2, 79.9]], ["wink", 0.7, 1, 4, [31.3, 63.8], [33.4, 63.8]], ["smoke", 55, 7.5, 24, 5, 0.6]],
    dark: [["sail", 10, 60, 9, 22, 0.45, 40], ["sail", 24.6, 52, 6, 17, 0.45, 34], ["flame", 30.4, 48.2, 1, 1.7, 0.3], ["swing", 79.4, 69.6, 4.2, 3.6, 79.4, 74, 9, 1.8], ["swing", 82.6, 71.4, 5.4, 5.6, 82.6, 76.4, 3, 1.8], ["wink", 1.1, 1.5, 4.2, [68.8, 66.5], [71.7, 66.5]], ["wink", 0.6, 0.6, 3.7, [91.2, 74.2], [92.5, 74.2]], ["drift", 77, 84.4, 5, 3.2, 0.8, 0, 2.2], ["wink", 0.7, 0.8, 4.4, [76.2, 83.6], [77.7, 83.6]], ["swing", 71.4, 55.6, 6, 5, 68, 52, 2, 3.4], ["drift", 90, 55.4, 3, 2.4, 0.3, 0.8, 2.6], ["swing", 85.6, 76, 3, 2.6, 88, 78, 8, 3]],
    live: [["glitter", 5, 63, 90, 72, 99], ["fall", 6, "petal", ["#ffc2d4", "#f58fae", "#ffe0ea"]], ["stars", 9, 34, 0, 100, 28], ["shine", 27, 48, 14, "#ff9a5a"], ["puff", 90, 57, "#ff9ab8", 0.3], ["gleam", 90, 41]],
  },
  zeus: {
    up: 0,
    hue: ["#3f7fd0", "#8fa2f6"],
    moves: [["flame", 68, 63.4, 5, 6, 0.45], ["swing", 97.4, 33, 2, 3, 97.4, 36, 4, 3]],
    noon: [["swing", 18, 69.6, 8, 8.4, 19, 77, 4, 3], ["wink", 0.95, 0.95, 4.4, [16.8, 69.1], [20.9, 68.7]], ["swing", 8.8, 78, 3, 4.8, 11, 82.6, 12, 0.7], ["drift", 93.4, 12.4, 5, 6.6, 0.8, 1.2, 4], ["breathe", 87, 74.2, 7.6, 3.8, 0.07, 3.6], ["swing", 92.6, 78, 1.8, 3.2, 92.6, 75, 8, 3.2], ["peck", 72.6, 84.6, 3.2, 3.4, 71.6, 88, 6, 2], ["swing", 4.6, 84.6, 2.8, 2.8, 5.8, 87, 10, 1.1], ["drift", 57.3, 20, 9, 5, 1.2, 0.7, 6], ["drift", 11, 42, 17, 22, 0.8, 0.2, 15]],
    dark: [["drift", 20.4, 54, 7.4, 4.4, 1.2, 1.2, 3.2], ["wink", 1.2, 1.2, 3.8, [83.2, 76.7], [85.4, 76.7]], ["flap", 90.2, 46.8, 1.3, 1.3, 7, 0.5], ["flap", 89, 53, 1.3, 1.3, 8, 0.5], ["flap", 89.6, 56.2, 1.5, 1.4, 6.6, 0.5], ["flap", 90.6, 59.2, 1.4, 1.3, 7.6, 0.5], ["flap", 96.4, 63.6, 1.8, 1.7, 6.2, 0.5], ["flap", 94.2, 68, 1.7, 1.5, 8.2, 0.5], ["flap", 90.2, 71.8, 1.6, 1.5, 7, 0.5], ["swing", 14.4, 77.6, 2.4, 3, 15.6, 80, 10, 1.1], ["flame", 80.6, 67.2, 0.9, 1.4, 0.3], ["drift", 87.4, 47.8, 2.6, 2.6, 0.5, 0.7, 3.8]],
    live: [["flash", 11, 11], ["stars", 10, 30, 0, 100, 26], ["shine", 57, 51, 13, "#ffb27a"], ["sparks", 68, 58], ["gleam", 50, 87], ["fall", 5, "fluff", ["#ffffff", "#f4f7ff"]]],
  },
  pharaoh: {
    up: 0,
    hue: ["#c98a2e", "#4fb8cc"],
    moves: [["water", 0, 50.6, 100, 61, 0.5], ["water", 31, 60, 65, 79.4, 0.55], ["water", 75, 67, 100, 73.4, 0.5], ["drift", 88.4, 64.6, 9, 2.8, 0.8, 0.3, 6], ["swing", 58.2, 14.6, 1.3, 1.6, 59.2, 15, 16, 2.6], ["drift", 34, 86.2, 4.6, 3, 0.8, 0, 3.2], ["drift", 34, 82.2, 2.4, 1.6, 0.8, 0, 12]],
    noon: [["wink", 0.6, 0.6, 4.6, [11.6, 67.2]], ["swing", 14, 63.4, 2, 2, 14, 66, 7, 2.2], ["swing", 25.7, 74.4, 1.8, 3.6, 24.6, 70.6, 7, 3], ["drift", 70, 69, 3.2, 2, 0.3, 0.3, 3], ["wink", 1.5, 2.2, 5, [86.9, 83.4], [90.4, 83]], ["drift", 9.8, 66.2, 1.4, 2.2, 0.3, 0.8, 3.4]],
    dark: [["drift", 59, 3.4, 8.4, 3.4, 1.2, 0.4, 5], ["drift", 59, 8.6, 3, 2.6, 0.3, 1, 3.4], ["flame", 69.7, 67.4, 4, 4.8, 0.6], ["breathe", 85.4, 84.4, 8.4, 4, 0.07, 4.2]],
    live: [["glitter", 9, 48, 64, 64, 79], ["shine", 69.7, 67, 14, "#ff9a3e"], ["sparks", 69.7, 62], ["stars", 12, 0, 0, 100, 34], ["shine", 59, 12, 9, "#8ff4ff"]],
  },
  // What comes on the desktop when nothing special is on, by what the calendar says. The last ones stay behind the seasons.
  plain: {
    up: 0,
    hue: ["#cf8763", "#86a0ee"],
    moves: [["drift", 26.2, 15.8, 6, 6.6, 1, 1.4, 4.6], ["swing", 22.4, 27.8, 3.4, 6.6, 23.6, 21.6, 7, 3.2], ["breathe", 11.2, 86.8, 7.6, 3, 0.08, 4], LAKE, ["drift", 97, 12.6, 9, 7, 1, 0.5, 5], ["hop", 80.8, 84.8, 1.6, 1.8, 0.4, 2.6]],
    live: [["shine", 68, 85.4, 8, "#ffb04a"], ["stars", 10, 2, 2, 60, 34], ["fall", 4, "fluff", ["#fff6e4", "#ffe9d0"]], ["windows", [[99, 73]], "#ffc070"]],
  },
  spring: {
    up: 0,
    hue: ["#6fa83a", "#86b8dc"],
    moves: [["drift", 56.4, 9.8, 3.4, 3.4, 1.2, 1.4, 6], ["drift", 62.8, 52, 4, 6.4, 1, 1.2, 6.6], ["swing", 7.2, 80.6, 2.8, 4.4, 9.4, 85.4, 11, 2.8], ["wink", 1, 1.05, 4.4, [18.7, 83.3], [20.8, 83.3]], ["hop", 27.2, 84.4, 2.4, 2.4, 0.6, 2.7], ["swing", 70, 78, 4, 9, 69.2, 88.6, 5, 4.4], ["flap", 48.8, 81.2, 1.3, 1.3, 8, 0.5], LAKE, ["drift", 86, 64.2, 2.6, 4, 0.6, 0.6, 5], ["peck", 34.6, 66.6, 1.6, 1.2, 34.6, 67.6, 7, 4], ["peck", 46.4, 66.4, 1.6, 1.2, 46.4, 67.4, 7, 3.3]],
    live: [["fall", 8, "fluff", ["#ffffff", "#f6fbe8"]], ["flies", 8, 4, 62, 96, 92], ["shine", 75.6, 85, 8, "#ffb04a"], ["stars", 6, 2, 2, 60, 24]],
  },
  summer: {
    up: 0,
    hue: ["#3f97c4", "#93a0f4"],
    moves: [["leaves", 43.6, 61.2, 4.2, 3.6, 0.28], LAKE, ["swing", 4.8, 84.4, 2.6, 2.8, 5.2, 87.6, 10, 2.8], ["swing", 11.6, 84.4, 3.6, 2.8, 11, 87.8, 9, 1.8]],
    noon: [["drift", 22, 22.6, 23, 13, 1.4, 0.2, 18], ["drift", 90, 38, 17, 7, 1.4, 0, 23], ["swing", 95, 15.4, 3.4, 4.4, 94, 18.6, 10, 0.6], ["drift", 88, 29.6, 10, 4.4, 1.8, 0.8, 6], ["drift", 20.4, 68.8, 12, 5, 0.3, 0.25, 5], ["drift", 73.6, 69.6, 2.2, 2, 0.3, 0.25, 4]],
    dark: [["drift", 10.4, 55.6, 4, 2.4, 1.2, 0.5, 4], ["flame", 69.6, 78, 1.4, 1.6, 0.3], ["wink", 0.6, 0.6, 4.2, [14.1, 87.7], [15.2, 86.3]]],
    live: [["moths", 29.8, 82, 4], ["shine", 29.8, 85.6, 8, "#ffb04a"], ["shine", 69.6, 78.4, 5, "#ff9a4a"], ["comet"], ["stars", 14, 0, 0, 100, 40], ["flies", 7, 30, 62, 90, 90], ["glitter", 5, 62, 72, 67, 71]],
  },
  autumn: {
    up: 0,
    hue: ["#d3742f", "#d4a883"],
    moves: [["leaves", 43, 60.8, 4, 3.6, 0.26], ["leaves", 30.2, 62, 2.6, 2.4, 0.26], ["leaves", 90, 62, 2.6, 2.6, 0.26], ["leaves", 95.6, 63, 2.4, 2.4, 0.26], LAKE, ["smoke", 69, 74.4, 1.4, 2.2, 0.4]],
    noon: [["drift", 15.6, 13.4, 15, 9.4, 1.2, 1, 5], ["drift", 36.6, 23.6, 9.4, 4, 1.2, 0.9, 5], ["swing", 1.8, 81.6, 2.2, 3.8, 3, 85.6, 10, 2.8], ["wink", 1, 1.1, 4.2, [12.3, 86.2], [14.5, 86.3]], ["breathe", 23.6, 85.6, 11.6, 5, 0.05, 3], ["wink", 1.1, 1.4, 3.6, [22.5, 85], [24.2, 85]]],
    dark: [["wink", 1.1, 1.1, 4.2, [11.2, 81.6], [13.8, 81.6]], ["drift", 77.8, 66, 2.6, 3, 1, 1, 5]],
    live: [["fall", 11, "leaf", ["#e08a2e", "#c9561f", "#f0b03f", "#9c3d1c"]], ["shine", 67, 85.4, 8, "#ffb04a"], ["stars", 8, 0, 2, 56, 34], ["shine", 69.4, 78, 4, "#ff9a4a"]],
  },
  winter: {
    up: 0,
    hue: ["#6f8fd0", "#63d0b4"],
    moves: [["swing", 41.6, 18.2, 9, 9, 41.6, 18.2, 9, 8, 0.72], ["breathe", 23.4, 84.6, 4.8, 5.4, 0.04, 4], ["sail", 36.4, 88.8, 8, 2, 0.4, 7], ["drift", 67, 67.6, 3.6, 2, 0.8, 0, 4], ["swing", 14, 48.2, 1.8, 1.4, 14, 49.4, 14, 0.9], ["drift", 81.4, 86.6, 2, 2.2, 0.5, 0, 4]],
    dark: [["aurora", 50, 17, 52, 21, 1.1, 26]],
    live: [["snow", 26], ["shine", 68, 85.4, 8, "#ffb04a"], ["stars", 8, 0, 2, 100, 30]],
  },
  christmas: {
    up: 0,
    hue: ["#b43c3c", "#e2b463"],
    moves: [["drift", 13.7, 12.4, 8, 12, 0.7, 1.1, 6], ["drift", 29.4, 14.8, 6, 8.4, 0.7, 1, 5.4], ["drift", 42.7, 13.2, 4.2, 6.4, 0.6, 0.9, 5], ["drift", 52.2, 11.2, 3.2, 4.8, 0.5, 0.8, 4.6], ["drift", 60.7, 9.4, 2.4, 3.6, 0.5, 0.7, 4.2], ["swing", 5.8, 23, 3.2, 2.6, 6.6, 25.6, 12, 0.8], ["wink", 1.2, 1.5, 4.6, [11, 72], [14, 72]], ["sail", 50, 41.8, 19, 3.4, 0.4, 9], ["drift", 68.4, 4.8, 2.6, 2.4, 0.8, 0.6, 3.6], ["hop", 25, 81.8, 4, 1.8, 0.7, 2.6]],
    live: [["snow", 26], ["shine", 81.8, 9.4, 9, "#ffd97a"], ["lights", TINSEL], ["windows", [[18.4, 37], [23.2, 37], [14, 61], [93.6, 37]], "#ffd27a"], ["glints", 18]],
  },
  newyear: {
    up: 0,
    hue: ["#a8845a", "#c493e6"],
    moves: [["swing", 1.4, 42.4, 7.2, 7.2, 1.4, 42.4, 6, 4, 0.86], ["drift", 84.6, 79.4, 2.6, 2, 0.3, 0.4, 3], ["swing", 99, 72, 5, 7, 99, 79, 3, 3.4]],
    noon: [["breathe", 71.6, 75.6, 5.6, 2.4, 0.09, 4], ["drift", 41.8, 31.2, 2.4, 3.6, 0.8, 1.2, 6]],
    dark: [["swing", 72.2, 71.8, 4, 4, 72.2, 75.6, 7, 1.1], ["swing", 76, 81, 2.2, 4.6, 75.2, 77, 8, 2.6]],
    live: [["bursts"], ["sparks", 29.4, 73], ["shine", 29.4, 73, 7, "#ffe2a0"], ["fall", 12, "bit", ["#ffd84d", "#ff8fa6", "#7fd8d0", "#c9a6ff", "#ffffff"]], ["gleam", 88, 76], ["gleam", 50, 65]],
  },
  halloween: {
    up: 0,
    hue: ["#d05f2a", "#f09a45"],
    moves: [["drift", 13.2, 36.4, 1.6, 2.4, 0.1, 1.2, 5]],
    noon: [["swing", 85.6, 46.4, 3.4, 4.6, 86, 42, 9, 3], ["breathe", 82, 42.6, 4.4, 2, 0.08, 4], ["peck", 26, 42.4, 2.8, 2.2, 25.4, 44, 9, 2.4], ["peck", 21.6, 86.8, 3.2, 3.2, 22, 89.4, 6, 2], ["swing", 14.2, 66.4, 1.6, 1.4, 14.2, 67.4, 8, 3]],
    dark: [["swing", 85.4, 46.6, 2.8, 5, 83.6, 42.4, 7, 3], ["flame", 71.7, 79.6, 1.6, 3, 0.35], ["hop", 87.9, 78.8, 2.8, 3, 0.7, 1.1], ["hop", 25.4, 73.4, 4.4, 5.4, 0.6, 1.9], ["wink", 0.8, 0.9, 4, [24.65, 74.25], [26.3, 74.25]], ["hop", 32, 74.4, 1.9, 2.6, 0.4, 1.4], ["hop", 67.2, 75, 3, 3.2, 0.4, 1.7], ["hop", 73.6, 74.4, 3, 3.4, 0.5, 2.1], ["hop", 79, 73.2, 2.6, 3.2, 0.5, 1.6], ["drift", 87, 71.2, 1.5, 1.7, 0.15, 0.35, 3.4], ["swing", 20, 70.6, 5, 3.8, 20, 66, 5, 3], ["drift", 75, 39.4, 6, 2.6, 1.2, 0.8, 3]],
    live: [["shine", 71.7, 79.6, 16, "#ffc060"], ["sparks", 71.7, 77]],
  },
};
// Which one it is without an outfit: by the feast, or else by the season. Whoever does not want to see any of that has the plain one.
const YEAR = [["newyear", "newYear"], ["christmas", "christmas"], ["halloween", "spooky"], ["winter", "winter"], ["spring", "spring"], ["summer", "summer"], ["autumn", "autumn"]];
const timeOfYear = () => (YEAR.find(([, when]) => SEASON[when]()) || ["plain"])[0];

// The colors of a desktop whose wallpaper has that hue, as Plasma would make them.
const TRIMS = {};
function trimOf(hue, dark) {
  const key = hue + dark;
  if (TRIMS[key]) return TRIMS[key];
  const text = dark ? "#e3e6ec" : "#33373a";
  return (TRIMS[key] = dark
    ? { body: blend("#1d2027", hue, 0.1), bar: blend("#2a2e37", hue, 0.26), rim: blend("#11131a", hue, 0.34), glyph: blend("#e8ebf2", hue, 0.15), title: blend("#dfe3ea", hue, 0.12), line: blend("#565c69", hue, 0.24), side: blend("#23272f", hue, 0.16), sel: blend("#2a2e37", hue, 0.5), sheet: blend("#2a2e37", hue, 0.2), hue, panel: blend("#1b1e24", hue, 0.12), ink: text }
    : { body: blend("#fdfdfd", hue, 0.03), bar: blend("#e6e8ea", hue, 0.24), rim: blend("#8b9096", hue, 0.42), glyph: blend("#40454a", hue, 0.2), title: blend("#5b6166", hue, 0.3), line: blend("#c4c7ca", hue, 0.16), side: blend("#eff0f1", hue, 0.1), sel: blend("#ffffff", hue, 0.32), sheet: "#ffffff", hue, panel: blend("#f1f2f3", hue, 0.09), ink: text });
}

// What is on the wall: {key, name, dark, trim, up}. wear: the outfit of the one on the stage. sheet: the color of its paper.
function wallOf(wear, sheet) {
  const dark = isDarkOut(),
    own = Object.prototype.hasOwnProperty.call(WALLS, wear),
    name = own ? wear : timeOfYear(),
    w = WALLS[name],
    // Without an outfit the windows take the color that Tab has been given.
    hue = own || !sheet ? w.hue[dark ? 1 : 0] : dark === isDark(sheet) ? blend(sheet, dark ? "#ffffff" : "#1a1828", 0.35) : sheet;
  return { key: name + (own ? "" : sheet) + (dark ? "|night" : "|day"), name, dark, hue, up: w.up, trim: trimOf(hue, dark) };
}
// The picture itself. It does not change, so it is kept.
function paintWall(g, w, dense, alpha) {
  const { x, y, w: wide, h } = VIEW;
  if (alpha <= 0 || g.still("wall" + w.key, x, y, wide, h, dense, alpha)) return;
  const pic = `${w.name}-${w.dark ? "night" : "day"}`;
  g.path(boxPath(x, y, wide, h, 0), w.trim.bar, "", 0, 1);
  if (g.picture(pic, x, y - w.up, wide, h, 1) && w.up) {
    // Below its lower edge, where the panel is: the same once more, as in still water. The panel lets a little of it through.
    g.picture(pic, x, y - w.up + h - 0.5, wide, -h, 1);
  }
  g.stillEnd();
}

// ---- what moves in it ----

// From 0 to 1 and round again, for the nth of something that takes s seconds.
const round = (t, s, n) => (t / s + HASH(n * 3 + 1)) % 1;
const swell = (p) => Math.sin(clamp(p, 0, 1) * Math.PI);
function star4(g, x, y, r, c, a) {
  const q = r * 0.2;
  g.path(`M${f1(x)} ${f1(y - r)}L${f1(x + q)} ${f1(y - q)}L${f1(x + r)} ${f1(y)}L${f1(x + q)} ${f1(y + q)}L${f1(x)} ${f1(y + r)}L${f1(x - q)} ${f1(y + q)}L${f1(x - r)} ${f1(y)}L${f1(x - q)} ${f1(y - q)}Z`, c, "", 0, a);
}
// What moves in the picture itself, see stir() in src/canvas.h. All of them say the sixteen numbers of a place: where it is and how large, how much of it
// moves as a whole, around which point it turns and how far, how it is stretched, where it goes, and its waves. Lengths are in
// hundredths. t: seconds. i: which one it is, so that no two of them do the same at the same time.
const STIRS = {
  // Asleep, or just alive. It gets a little higher from below.
  breathe: (t, i, u, v, a, b, k = 0.055, s = 3.8) => [u, v, a, b, 0.35, 0, u, v + b * 0.7, 0, 1 + k * 0.25 * Math.sin((t / s) * ROUND + i), 1 + k * (1 + Math.sin((t / s) * ROUND + i)), 0, 0, 0, 1, 0],
  // It hangs from a point, or stands on one.
  swing: (t, i, u, v, a, b, pu, pv, deg, s, hard = 0.55) => [u, v, a, b, hard, 0, pu, pv, deg * (Math.sin((t / s) * ROUND + i * 1.7) + 0.2 * Math.sin((t / s) * ROUND * 2.3 + i)), 1, 1, 0, 0, 0, 1, 0],
  drift: (t, i, u, v, a, b, du, dv, s) => [u, v, a, b, 0.5, 0, u, v, 0, 1, 1, du * Math.sin((t / s) * ROUND + i * 2.1), dv * Math.sin((t / s) * ROUND * 0.71 + i), 0, 1, 0],
  // Up, and down again, and a little rest. at: when, in parts of s.
  hop: (t, i, u, v, a, b, high, s, at = i * 0.37) => {
    const p = (((t / s + at) % 1) + 1) % 1,
      q = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) : 0,
      low = p > 0.45 && p < 0.65 ? Math.sin(((p - 0.45) / 0.2) * Math.PI) : 0;
    return [u, v, a, b, 0.5, 0, u, v + b * 0.7, 0, 1 + 0.04 * low, 1 - 0.07 * low + 0.03 * q, 0, -high * q, 0, 1, 0];
  },
  // It bends down now and then, twice in a row, as if it had found something.
  peck: (t, i, u, v, a, b, pu, pv, deg, s) => {
    const p = (((t / s + i * 0.37) % 1) + 1) % 1,
      q = p < 0.5 ? Math.sin(p * 4 * Math.PI) ** 2 : 0;
    return [u, v, a, b, 0.5, 0, pu, pv, (u < pu ? -deg : deg) * q + 1.5 * Math.sin(t * 0.9 + i), 1, 1, 0, 0, 0, 1, 0];
  },
  // Wings, seen from above or from the side: they get narrow and wide again.
  flap: (t, i, u, v, a, b, fast, least = 0.35) => [u, v, a, b, 0.6, 0, u, v, 6 * Math.sin(t * 1.3 + i), 1 - (1 - least) * (0.5 + 0.5 * Math.sin(t * fast + i * 2)), 1, 0.25 * Math.sin(t * 0.9 + i), 0.35 * Math.sin(t * 1.7 + i), 0, 1, 0],
  leaves: (t, i, u, v, a, b, k) => [u, v, a, b, 0.6, 0, u, v, 0, 1, 1, k * 0.7 * Math.sin(t * 0.6 + i), 0, k * (0.75 + 0.35 * Math.sin(t * 0.43 + i)), -8, t * 2.1 + i],
  // Cloth in the wind. long: from one fold to the next.
  sail: (t, i, u, v, a, b, k, long) => [u, v, a, b, 0.45, 0, u, v, 0, 1, 1, 0, 0, k, -long, i - t * 2.8],
  smoke: (t, i, u, v, a, b, k) => [u, v, a, b, 0.3, 0, u, v, 0, 1, 1, 0, 0, k, -9, t * 1.1 + i],
  aurora: (t, i, u, v, a, b, k, long) => [u, v, a, b, 0.5, 0, u, v, 0, 1, 1, 0, 0, k * (0.7 + 0.3 * Math.sin(t * 0.3)), -long, t * 0.8],
  water: (t, i, l, top, r, b, k) => [(l + r) / 2, (top + b) / 2, (r - l) / 2, (b - top) / 2, 0.8, 1, 0, 0, 0, 1, 1, 0, 0, k * (0.75 + 0.25 * Math.sin(t * 0.7 + i)), 2.9, t * 2.6 + i],
  // It licks upwards.
  flame: (t, i, u, v, a, b, k) => [u, v, a, b, 0.4, 0, u, v + b * 0.8, 0, 1, 1 + 0.09 * Math.sin(t * 9.1 + i) + 0.07 * Math.sin(t * 5.3), 0, 0, k, b * 1.1, t * 11 + i],
  drip: (t, i, u, v, a, b, k, s) => [u, v, a, b, 0.4, 0, u, v - b * 0.8, 0, 1, 1 + k * (0.5 + 0.5 * Math.sin((t / s) * ROUND)), 0, 0, 0, 1, 0],
  // The lid of a pot.
  rattle: (t, i, u, v, a, b, pu, pv, deg) => {
    const p = t % 3.4;
    return [u, v, a, b, 0.7, 0, pu, pv, p < 1.5 ? -deg * Math.abs(Math.sin(p * 13)) * Math.sin((p / 1.5) * Math.PI) : 0, 1, 1, 0, 0, 0, 1, 0];
  },
  // Somebody calls. First here, then there.
  ring: (t, i, u, v, a, b, pu, pv, at) => {
    const p = (((t - at) % 13) + 13) % 13,
      on = p < 2.4 && p % 1.2 < 0.75;
    return [u, v, a, b, 0.6, 0, pu, pv, on ? 5 * Math.sin(p * 55) : 0, 1, 1, 0, on ? -0.35 * Math.abs(Math.sin(p * 28)) : 0, 0, 1, 0];
  },
};
// Eyes that shut for a moment, now and then twice: they get flat, and what is around them closes over them. Two that are close to
// each other keep to their own halves.
function winks(t, i, a, b, every, eyes) {
  const p = (t + i * 1.9) % every,
    q = Math.max(swell(p / 0.24), i % 2 ? swell((p - 0.34) / 0.22) : 0),
    room = eyes[1] ? clamp(Math.hypot(eyes[1][0] - eyes[0][0], eyes[1][1] - eyes[0][1]) / 2 / a, 1.25, 1.6) : 1.6;
  return q < 0.03 ? [] : eyes.map(([u, v]) => [u, v, a * room, b * room, 1 / room, 2, u, v, 0, 1, 1 - 0.92 * q, 0, 0, 0, 1, 0]);
}
function stirs(g, w, t, alpha) {
  const all = WALLS[w.name],
    { x, y, w: wide, h } = VIEW,
    m = wide / 100,
    n = h / 100,
    top = y - w.up,
    out = [];
  [...all.moves, ...((w.dark ? all.dark : all.noon) || [])].forEach(([what, ...rest], i) => {
    if (what === "wink") out.push(...winks(t, i, rest[0], rest[1], rest[2], rest.slice(3)));
    else out.push(STIRS[what](t, i, ...rest));
  });
  // The small ones first: eyes and wings go where the body goes.
  out.sort((p, q) => p[2] * p[3] - q[2] * q[3]);
  const places = out.map((q) => [x + q[0] * m, top + q[1] * n, q[2] * m, q[3] * n, q[4], q[5], x + q[6] * m, top + q[7] * n, q[8], q[9], q[10], q[11] * m, q[12] * n, q[13] * m, q[14] * m, q[15]]);
  g.stir("wall" + w.key, places.map((q) => q.map((v) => v.toFixed(3)).join(" ") + ";").join(""), alpha);
}
const FALLING = {
  petal: "M0 -3.4Q3.6 -1.6 1.6 3.2Q0 2.2 -1.6 3.2Q-3.6 -1.6 0 -3.4Z",
  leaf: "M0 -4.6Q4 -1.6 0 4.6Q-4 -1.6 0 -4.6Z",
  sheet: "M-3 -4H3V4H-3Z",
  bit: "M-1.6 -1H1.6V1H-1.6Z",
  maple: "M0 -4.6L1.2 -1.8L4.2 -2.6L2.6 0L4 2.2L1 1.8L0 4.6L-1 1.8L-4 2.2L-2.6 0L-4.2 -2.6L-1.2 -1.8Z",
};
// P(u, v): where that is on the page. t: seconds. dark: it is night. m: pixels for a hundredth.
const LIVE = {
  // Only at night, except in space.
  stars(g, P, t, dark, m, n, l, top, r, b) {
    if (!dark && b < 50) return;
    for (let i = 0; i < n; i++) {
      const [x, y] = P(mix(l, r, HASH(i + 11)), mix(top, b, HASH(i + 31))),
        q = swell(round(t, 2.6 + 3 * HASH(i), i));
      star4(g, x, y, 1 + 2.4 * q * (0.5 + HASH(i + 5) * 0.6), "#fffdf0", 0.15 + 0.75 * q);
    }
  },
  // A light. shy: how much it flickers. By day there is little to see of it.
  lamp(g, P, t, dark, m, u, v, r, col, shy) {
    const [x, y] = P(u, v),
      beats = shy >= 0.8 ? (Math.sin(t * 3.2 * shy) > 0.2 ? 1 : 0.12) : 1 - shy * (0.35 + 0.3 * Math.sin(t * 7.3 + u) * Math.sin(t * 3.1 + v) + 0.2 * Math.sin(t * 1.3 + u));
    g.glow("", x, y, r * m * (0.94 + 0.06 * beats), col, (dark ? 0.62 : 0.3) * beats);
  },
  // light: only as long as it is day.
  fall(g, P, t, dark, m, n, what, cols, light) {
    if (light && dark) return;
    for (let i = 0; i < n; i++) {
      const s = 9 + 7 * HASH(i + 3),
        p = round(t, s, i),
        near = 0.6 + 0.7 * HASH(i + 17),
        [x, y] = P(HASH(i + 23) * 120 - 10 + 9 * Math.sin(t * 0.8 + i * 1.7) + p * 12, p * 108 - 6),
        a = clamp(Math.min(p * 12, (1 - p) * 12), 0, 1) * (dark ? 0.75 : 0.95);
      if (what === "fluff") {
        g.glow("", x, y, 2.9 * near, cols[i % cols.length], a);
        continue;
      }
      g.save();
      g.move(x, y);
      g.turn(t * 50 * (i % 2 ? 1 : -1) + i * 70, 0, 0);
      // It turns over while it falls.
      g.size(near * m * 0.34, near * m * 0.34 * mix(0.25, 1, Math.abs(Math.cos(t * 1.9 + i))));
      g.path(FALLING[what], cols[i % cols.length], "", 0, a);
      g.restore();
    }
  },
  // The light on the water.
  glitter(g, P, t, dark, m, n, l, top, r, b) {
    for (let i = 0; i < n; i++) {
      const p = t / (1.1 + 1.2 * HASH(i)) + HASH(i + 21),
        k = Math.floor(p),
        q = swell(p % 1),
        [x, y] = P(mix(l, r, HASH(i * 7 + k * 3 + 1)), mix(top, b, HASH(i * 5 + k * 11 + 2)));
      star4(g, x, y, (0.7 + 0.9 * HASH(i + 9)) * q * (m / 3.28) + 0.6, "#ffffff", 0.85 * q);
    }
  },
  puff(g, P, t, dark, m, u, v, col, k) {
    for (let i = 0; i < 4; i++) {
      const p = (t / 4.4 + i / 4) % 1,
        [x, y] = P(u + Math.sin(p * 5 + i * 2 + t * 0.4) * 1.6 * k, v - p * 15 * k);
      g.oval(x, y, (1 + 3.2 * p) * m * k, (0.9 + 2.6 * p) * m * k, col, "", 0, swell(p) * (dark ? 0.2 : 0.34));
    }
  },
  gleam(g, P, t, dark, m, u, v) {
    const p = round(t, 3.7 + HASH(u) * 2, u) * 4;
    if (p < 1) star4(g, ...P(u, v), 2.1 * m * swell(p), "#ffffff", swell(p));
  },
  comet(g, P, t) {
    const p = ((t + 5) % 11) / 0.9,
      n = Math.floor((t + 5) / 11);
    if (p >= 1) return;
    const [x, y] = P(mix(40, 90, HASH(n)) - 34 * p, mix(2, 12, HASH(n + 4)) + 20 * p);
    for (let i = 5; i > 0; i--) g.path(`M${f1(x)} ${f1(y)}L${f1(x + 6 * i)} ${f1(y - 3.6 * i)}`, "", "#ffffff", 1.5, 0.2 * swell(p));
    g.oval(x, y, 1.4, 1.4, "#ffffff", "", 0, swell(p));
  },
  // Farfalle. They are called butterflies for a reason.
  flutter(g, P, t, dark, m, n, cols) {
    for (let i = 0; i < n; i++) {
      const q = t * (0.22 + 0.05 * i) + i * 2.4,
        [x, y] = P(50 + 44 * Math.sin(q), 14 + 9 * i + 6 * Math.sin(q * 2.7 + i)),
        f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i));
      g.save();
      g.move(x, y);
      g.turn(18 * Math.cos(q * 2.7), 0, 0);
      g.path(`M0 0L${f1(-5 * f)} -3.4L${f1(-5.6 * f)} 0L${f1(-5 * f)} 3.4ZM0 0L${f1(5 * f)} -3.4L${f1(5.6 * f)} 0L${f1(5 * f)} 3.4Z`, cols[0], cols[1], 0.8, dark ? 0.7 : 1);
      g.oval(0, 0, 0.9, 1.7, cols[1], "", 0, dark ? 0.7 : 1);
      g.restore();
    }
  },
  // One more line of code. It is written, looked at, and taken back.
  typing(g, P, t, dark, m, u, v) {
    const p = t % 9,
      parts = [[5, "#e8745c"], [8, "#5b86b8"], [4, "#8cc79c"], [7, "#efa355"]],
      whole = 28,
      long = p < 5 ? Math.floor((p / 5) * whole) : p < 7.6 ? whole : Math.max(0, whole - Math.floor((p - 7.6) * 28));
    let at = 0;
    for (const [n, c] of parts) {
      const w = clamp(long - at, 0, n - 1);
      if (w > 0) {
        const [x, y] = P(u + at, v);
        g.path(`M${f1(x)} ${f1(y)}H${f1(x + w * m)}`, "", c, 2.1, 1);
      }
      at += n;
    }
    if (p > 5 && p < 7.6 && p % 1 > 0.5) return;
    const [x, y] = P(u + long + 0.6, v);
    g.path(`M${f1(x)} ${f1(y - 3)}V${f1(y + 3)}`, "", "#22384e", 1.1, 1);
  },
  // Somebody goes to bed, somebody gets up.
  windows(g, P, t, dark, m, all, col) {
    all.forEach(([u, v], i) => {
      const q = clamp(Math.sin(t * 0.5 + i * 2.1) * 6, 0, 1),
        [x, y] = P(u, v);
      if (q > 0) g.glow("", x, y, 3.2 * m, col, q * (dark ? 0.75 : 0.45));
    });
  },
  ants(g, P, t) {
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.02 + i * 0.13) % 1,
        [x, y] = P(74 + 18 * p, 96.6 - Math.abs(Math.sin(t * 7 + i)) * 0.3);
      g.oval(x, y, 1.1, 0.8, "#14263c", "", 0, swell(p) ** 0.5);
    }
  },
  mist(g, P, t, dark, m, light, cold) {
    for (let i = 0; i < 6; i++) {
      const p = round(t, 34 + 12 * HASH(i), i),
        [x, y] = P(p * 180 - 40, 53 + i * 5.4 + Math.sin(t * 0.3 + i) * 1.5);
      g.oval(x, y, (26 + 14 * HASH(i + 2)) * m, (2.4 + i * 0.5) * m, dark ? cold : light, "", 0, 0.13 * swell(p));
    }
  },
  flies(g, P, t, dark, m, n, l, top, r, b) {
    if (!dark) return;
    for (let i = 0; i < n; i++) {
      const q = swell(round(t, 2.4 + 2 * HASH(i), i)),
        [x, y] = P(mix(l, r, 0.5 + 0.5 * Math.sin(t * 0.21 * (1 + HASH(i)) + i * 2.3)), mix(top, b, 0.5 + 0.5 * Math.sin(t * 0.33 + i * 1.9)));
      g.glow("", x, y, 2.6 * m, "#ffe98a", 0.8 * q);
      g.oval(x, y, 0.9, 0.9, "#fffbd0", "", 0, q);
    }
  },
  tumble(g, P, t, dark, m) {
    const p = (t % 15) / 6;
    if (p > 1) return;
    const hop = Math.abs(Math.sin(p * 14)) * (1 - p * 0.3),
      [x, y] = P(108 - 118 * p, 84 - 5 * hop);
    g.oval(x, P(0, 87.4)[1], (3.4 - hop) * m, 0.6 * m, "#7a3b2c", "", 0, 0.22);
    g.save();
    g.move(x, y);
    g.turn(-p * 900, 0, 0);
    for (let i = 0; i < 4; i++) {
      g.turn(47, 0, 0);
      g.oval(0, 0, 3.2 * m, (1.2 + i * 0.5) * m, "", dark ? "#4a3a52" : "#8f4a34", 1.1, 1);
    }
    g.restore();
  },
  dust(g, P, t, dark, m, col) {
    for (let i = 0; i < 7; i++) {
      const p = round(t, 7 + 5 * HASH(i), i),
        [x, y] = P(104 - 112 * p, 68 + 22 * HASH(i + 6) + Math.sin(t + i) * 0.8);
      g.oval(x, y, (0.5 + HASH(i)) * m, 0.35 * m, dark ? "#b3aad0" : col, "", 0, 0.45 * swell(p));
    }
  },
  // The light in the sky at night is his. It trembles a little, because somebody holds the lamp.
  signal(g, P, t, dark, m) {
    if (!dark) return;
    const q = 0.75 + 0.25 * Math.sin(t * 1.7) * Math.sin(t * 5.3),
      [x, y] = P(80.5, 15),
      [u, v] = P(90, 78);
    g.glow("", x, y, 17 * m, "#fff3b0", 0.42 * q);
    g.glow("", u, v, 9 * m, "#fff3b0", 0.5 * q);
  },
  // Somebody has thrown a paper plane.
  dart(g, P, t, dark, m) {
    const p = (t % 17) / 7;
    if (p > 1) return;
    const [x, y] = P(-6 + 114 * p, 24 - 10 * Math.sin(p * 3.4) + 3 * Math.sin(p * 17)),
      [a, b] = P(-6 + 114 * (p + 0.01), 24 - 10 * Math.sin((p + 0.01) * 3.4) + 3 * Math.sin((p + 0.01) * 17));
    g.save();
    g.move(x, y);
    g.turn((Math.atan2(b - y, a - x) * 180) / Math.PI, 0, 0);
    g.path("M9 0L-7 -5L-4 0Z", dark ? "#aab6ea" : "#ffffff", "#7f8fd8", 0.7, 1);
    g.path("M9 0L-6 4L-4 0Z", dark ? "#7f8fd0" : "#cdd6ff", "#7f8fd8", 0.7, 1);
    g.restore();
  },
  cranes(g, P, t, dark, m) {
    const p = (t % 22) / 13;
    if (p > 1) return;
    for (let i = 0; i < 3; i++) {
      const [x, y] = P(-10 + 122 * p - i * 7, 30 - 18 * p + i * 3.4 + Math.sin(t * 2 + i) * 0.8),
        f = Math.sin(t * 6 - i * 0.9) * 5;
      g.path(`M${f1(x)} ${f1(y)}L${f1(x - 6)} ${f1(y - f)}L${f1(x - 3)} ${f1(y + 1.4)}ZM${f1(x + 1)} ${f1(y)}L${f1(x + 7)} ${f1(y - 3)}L${f1(x + 2)} ${f1(y + 2)}ZM${f1(x - 3)} ${f1(y + 1)}L${f1(x - 10)} ${f1(y - 1)}L${f1(x)} ${f1(y + 2.4)}Z`, dark ? "#b9c3f4" : "#ffffff", dark ? "#7f8fd8" : "#c3a6b8", 0.6, 0.95);
    }
  },
  gulls(g, P, t, dark) {
    for (let i = 0; i < 3; i++) {
      const p = round(t, 26, i),
        [x, y] = P(112 - 124 * p, 26 + 5 * i + 3 * Math.sin(t * 0.7 + i)),
        f = 2 + 1.6 * Math.sin(t * 5 + i * 2);
      g.path(`M${f1(x - 6)} ${f1(y - f)}Q${f1(x - 2.4)} ${f1(y - 2.6)} ${f1(x)} ${f1(y)}Q${f1(x + 2.4)} ${f1(y - 2.6)} ${f1(x + 6)} ${f1(y - f)}`, "", dark ? "#9cc0e6" : "#2f7f88", 1.1, 0.85);
    }
  },
  // A fire or a lamp that only shines when it is dark.
  shine(g, P, t, dark, m, u, v, r, col) {
    if (!dark) return;
    const [x, y] = P(u, v),
      q = 0.8 + 0.12 * Math.sin(t * 7.3 + u) * Math.sin(t * 3.1) + 0.08 * Math.sin(t * 13 + v);
    g.glow("", x, y, r * m * (0.92 + 0.08 * q), col, 0.42 * q);
  },
  sparks(g, P, t, dark, m, u, v) {
    if (!dark) return;
    for (let i = 0; i < 7; i++) {
      const p = round(t, 1.6 + 1.4 * HASH(i), i),
        [x, y] = P(u + (HASH(i + 3) - 0.5) * 4 + Math.sin(t * 2.4 + i * 2) * 1.6 * p, v - 11 * p);
      g.oval(x, y, 0.8 * (1.2 - p), 0.8 * (1.2 - p), i % 2 ? "#ffd98a" : "#ffb04a", "", 0, swell(p));
    }
  },
  // Night butterflies around a light.
  moths(g, P, t, dark, m, u, v, n) {
    if (!dark) return;
    for (let i = 0; i < n; i++) {
      const q = t * (1.1 + 0.3 * HASH(i)) + i * 2.4,
        [x, y] = P(u + (3 + 2 * HASH(i + 5)) * Math.cos(q), v + (2.4 + 2 * HASH(i + 8)) * Math.sin(q * 1.3)),
        f = 0.6 + 1.8 * Math.abs(Math.sin(t * 13 + i));
      g.path(`M${f1(x)} ${f1(y)}L${f1(x - f)} ${f1(y - 1.7)}L${f1(x - f)} ${f1(y + 1)}ZM${f1(x)} ${f1(y)}L${f1(x + f)} ${f1(y - 1.7)}L${f1(x + f)} ${f1(y + 1)}Z`, "#fff3c8", "", 0, 0.9);
    }
  },
  snow(g, P, t, dark, m, n) {
    for (let i = 0; i < n; i++) {
      const near = HASH(i + 17),
        p = round(t, 8 + 9 * (1 - near), i),
        [x, y] = P(HASH(i + 23) * 116 - 8 + 3 * Math.sin(t * 0.7 + i * 1.7) + p * 5, p * 104 - 3);
      g.oval(x, y, 0.7 + 1.3 * near, 0.7 + 1.3 * near, "#ffffff", dark ? "" : "#c9d6f2", dark ? 0 : 0.4, clamp(Math.min(p * 12, (1 - p) * 12), 0, 1) * (0.55 + 0.4 * near));
    }
  },
  // One after the other, and round again.
  lights(g, P, t, dark, m, all) {
    const cols = ["#ff5a5a", "#5ad87a", "#5a9aff", "#ffd05a"];
    all.forEach(([u, v], i) => {
      const q = 0.5 + 0.5 * Math.sin(t * 3.4 - i * 1.57),
        [x, y] = P(u, v);
      g.glow("", x, y, 2.6 * m, cols[i % 4], (dark ? 0.75 : 0.4) * q);
      g.oval(x, y, 0.9, 0.9, "#ffffff", "", 0, 0.7 * q);
    });
  },
  // On the tree.
  glints(g, P, t, dark, m, n) {
    for (let i = 0; i < n; i++) {
      const v = mix(16, 66, Math.sqrt(HASH(i + 3))),
        [x, y] = P(81.6 + (HASH(i + 13) - 0.5) * 2 * (v - 10) * 0.29, v),
        q = swell(round(t, 1.6 + 2 * HASH(i), i));
      star4(g, x, y, 1 + 2.2 * q, i % 3 ? "#ffe9a8" : "#ffffff", (dark ? 0.95 : 0.7) * q);
    }
  },
  // Lightning, twice, and then nothing for a long time.
  flash(g, P, t, dark, m, u, v) {
    if (!dark) return;
    const p = t % 6.5,
      q = Math.max(p < 0.16 ? 1 : 0, p > 0.26 && p < 0.7 ? 1 - (p - 0.26) / 0.44 : 0),
      [x, y] = P(u, v);
    if (q > 0) {
      g.glow("", x, y, 34 * m, "#cfe0ff", 0.75 * q);
      g.glow("", x, y, 12 * m, "#ffffff", 0.8 * q);
    }
  },
  // More rockets, behind the glass of the clock.
  bursts(g, P, t, dark, m) {
    if (!dark) return;
    const cols = ["#ff8fc0", "#8fd8ff", "#ffe08a", "#b8ff9a", "#d8a6ff"];
    for (let i = 0; i < 3; i++) {
      const s = 3.1 + 0.6 * i,
        n = Math.floor(t / s + i / 3),
        p = (t / s + i / 3) % 1,
        u = 30 + 40 * HASH(n * 7 + i),
        v = 20 + 16 * HASH(n * 5 + i + 2);
      if (p < 0.3) {
        const [x, y] = P(u, mix(52, v, ease(p / 0.3)));
        g.path(`M${f1(x)} ${f1(y)}V${f1(y + 7)}`, "", "#ffe9b0", 1.1, 0.8);
        continue;
      }
      const q = (p - 0.3) / 0.7,
        r = 9 * (1 - (1 - q) ** 3),
        c = cols[(n + i) % 5];
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * ROUND,
          [x, y] = P(u + r * Math.cos(a), v + r * Math.sin(a) + 5 * q * q);
        g.oval(x, y, 1.1 * (1 - q) + 0.2, 1.1 * (1 - q) + 0.2, c, "", 0, 1 - q);
      }
      if (q < 0.3) g.glow("", ...P(u, v), 9 * m, c, 0.6 * (1 - q / 0.3));
    }
  },
  // Up through the air from the cauldron, along the ribbon that is there anyway.
  trail(g, P, t, dark, m) {
    const way = [[45, 76], [48, 70], [44, 65], [35, 60], [25, 56], [17, 51], [10.5, 45], [11.5, 38], [9, 31], [0, 25.5]];
    for (let i = 0; i < 12; i++) {
      const p = (t / 7 + i / 12) % 1,
        q = p * (way.length - 1),
        k = Math.min(way.length - 2, Math.floor(q)),
        [x, y] = P(mix(way[k][0], way[k + 1][0], q - k) + Math.sin(t * 3 + i * 2) * 1.3, mix(way[k][1], way[k + 1][1], q - k) + Math.cos(t * 2.6 + i) * 1.3);
      star4(g, x, y, (0.7 + 0.8 * HASH(i)) * m * (0.6 + 0.4 * Math.sin(t * 6 + i)), i % 3 ? "#ffffff" : dark ? "#b6ffe6" : "#ffe27a", clamp(Math.min(p * 8, (1 - p) * 8), 0, 1) * 0.95);
    }
  },
  bubbles(g, P, t, dark, m, u, v) {
    for (let i = 0; i < 5; i++) {
      const p = round(t, 1.8 + HASH(i), i),
        [x, y] = P(u - 3.4 + 6.8 * HASH(i + 8) + Math.sin(t * 2 + i) * 0.4, v - 5 * p);
      g.oval(x, y, (0.4 + 0.6 * p) * m, (0.4 + 0.6 * p) * m, dark ? "#8fffd6" : "#ffa9dc", "#ffffff", 0.5, 0.85 * swell(p));
    }
  },
};
function enliven(g, w, t, alpha = 1) {
  const all = WALLS[w.name];
  if (!all || alpha < 0.02) return;
  const { x, y, w: wide, h } = VIEW,
    P = (u, v) => [x + (u * wide) / 100, y - w.up + (v * h) / 100];
  stirs(g, w, t, alpha);
  g.fade(alpha);
  for (const [what, ...rest] of all.live) LIVE[what](g, P, t, w.dark, wide / 100, ...rest);
  g.fade(1);
}
