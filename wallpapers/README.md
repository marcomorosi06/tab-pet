<!--
SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
SPDX-License-Identifier: EUPL-1.2
-->
# Wallpapers

One picture for the day and one for the night, 656 x 660 pixels: for each of the nineteen outfits, for New Year, Christmas and
Halloween, for the four seasons, and a plain one for everything else. They are shown on the small desktop in the booklet, are
built into the program, and are never loaded from anywhere else. `js/wallpaper.js` says when each of them is shown, how it is
placed, and what moves in it.

They are drawn by code, the scenes of the maintainer, but not by the program itself while it runs: light and shadows of a single one keep a
processor busy for up to several minutes. So they were calculated once, at twice this size, and made small. What moves in them is
calculated live, from the picture (`Canvas::stir`) and on top of it (`LIVE` in `js/wallpaper.js`).

`.tw` is a format of this project: squares of 8 x 8 as waves, and a coder that learns while it goes along. `src/picture.h` explains it,
`src/picture.cpp` reads it, and `tools/wallpaper.cpp` turns a PNG into one:

    wallpaper FROM.png TO.tw 84 90

The scenes were made for this project with the help of generative AI, and supplied by its maintainer. There is no code, font, texture or
picture of anybody else in them. The program that calculated the pictures is not part of this package, and none of its code is in it.
All files in this folder: EUPL-1.2, as the rest of the project.
