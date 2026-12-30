# Third-party software

Tab contains no third-party images, fonts or sounds: drawings and sounds are computed by its own code, and
the wallpapers in `wallpapers/` were made for it and supplied by its maintainer (see `wallpapers/README.md`). They are kept in a format of
its own, and read by its own code. One small piece of
third-party code is built in, the description of the Wayland protocol `security-context-v1` from wayland-protocols. The
build turns it into C code. Its license (MIT):

    Copyright (C) 2021 Simon Ser

    Permission is hereby granted, free of charge, to any person obtaining a
    copy of this software and associated documentation files (the "Software"),
    to deal in the Software without restriction, including without limitation
    the rights to use, copy, modify, merge, publish, distribute, sublicense,
    and/or sell copies of the Software, and to permit persons to whom the
    Software is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice (including the next
    paragraph) shall be included in all copies or substantial portions of the
    Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL
    THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
    FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
    DEALINGS IN THE SOFTWARE.

The words on `docs/outfits.png` and `docs/feelings.png` are drawn with the font Inter (SIL Open Font License 1.1). The font itself is not part of
this package, and its license does not extend to pictures made with it.

It links dynamically to these libraries, which your distribution provides:

| Library | Used for | License |
| --- | --- | --- |
| Qt 6 (Core, Gui, Widgets, DBus, Qml) | Windows, drawing, D-Bus, script engine | LGPL-3.0-only, GPL-2.0-only or GPL-3.0-only |
| LayerShellQt | Place on the panel layer | LGPL-2.1-only, LGPL-3.0-only, or a later version that KDE e.V. has accepted |
| KIdleTime (optional) | Noticing that nobody is there | LGPL-2.1-or-later |
| libwayland-client | Restricted connection to the compositor | MIT |
| libpulse (optional, not used at present) | Sound output | LGPL-2.1-or-later |
| libGL, from libglvnd or Mesa | Comes along with Qt, not used by Tab itself | MIT and similar |
| glibc | C library | LGPL-2.1-or-later |
| libstdc++, libgcc | C++ runtime | GPL-3.0-or-later with the GCC Runtime Library Exception 3.1 |

Qt Qml brings Qt Network along, under the same terms as the rest of Qt. Tab does not use it.

Started as a separate program, not linked: xdg-dbus-proxy (LGPL-2.1-or-later) and, by start.sh, bubblewrap (LGPL-2.0-or-later).

Used only to run the tests: Qt Test (same terms as Qt) and libwayland-server (MIT).

Tab itself is licensed under the EUPL-1.2, see LICENSE. That does not change the terms of anything listed here: each of these
parts keeps its own license. The libraries are linked dynamically and are not part of this package. Whoever ships them
together with Tab must also ship their license texts and offer their source code.
