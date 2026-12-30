// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// Tells Tab where windows are, over the session bus of this computer. This file is the whole list of what Tab can learn:
// for each window on the screen where Tab stands, a number, a position, a size, and whether it is active or, like a dialog, only
// covers others, and how far a floating panel stands above its reserved space. While Tab sleeps also that the pointer has moved abruptly near it, but
// not where or how. Titles, applications, contents, other screens, other desktops and other activities are not sent.
//
// Nothing is sent until Tab says it wants it, and nothing after it stops wanting it or closes. It
// does not want it on Do Not Disturb, or when nobody has touched the computer for a while. Meanwhile this script only
// notices that a window without a name has appeared, which is how it finds out that Tab has started or wants more.

const SERVICE = "org.tabpet.Tab";
const timer = new QTimer();
const ids = new Map();
let next = 1;
let tab = null; // { owner: address on the bus }, or null
let links = [];
let mark = null; // where the pointer was a moment ago, only while Tab sleeps

// Ordinary application windows. Panels, popups and Tab itself do not count.
function ordinary(w) {
    return w.managed && w.normalWindow && !w.skipTaskbar && !w.specialWindow;
}

// Whatever else can lie in front of them: dialogs, a terminal that drops down, a player that is in no taskbar. Tab does not
// climb on these, but it has to know that they hide what is behind them.
function covers(w) {
    return !ordinary(w) && !w.specialWindow && !w.popupWindow && (w.normalWindow || w.dialog || w.utility) && (w.moveable || w.resizeable || w.fullScreen) && w.resourceClass !== "";
}

// Since Plasma 6.7 every screen can show a different desktop.
function desktopOf(output) {
    return workspace.currentDesktopForScreen ? workspace.currentDesktopForScreen(output) : workspace.currentDesktop;
}

function visible(w, output) {
    const here = w.onAllDesktops || w.desktops.indexOf(desktopOf(output)) >= 0;
    // A window without a list of activities is on all of them.
    const now = w.activities.length === 0 || w.activities.indexOf(workspace.currentActivity) >= 0;
    // A window that has been closed is kept for a while, for its animation, and some versions of KWin forget to let go of it.
    return !w.deleted && !w.minimized && !w.hidden && here && now;
}

// "Show desktop" puts all windows aside without minimizing them, and does not say so to scripts. But then none of them is
// found where it is. That is believed only once it has been seen that windows are found otherwise.
let finds = false;
function putAside(list, output) {
    if (!list.length || !workspace.windowAt || desktopOf(output) !== workspace.currentDesktop) {
        return false;
    }
    try {
        for (const w of list) {
            const g = w.frameGeometry;
            for (const [u, v] of [[0.5, 0.5], [0.25, 0.3], [0.75, 0.7]]) {
                const x = g.x + g.width * u;
                const y = g.y + g.height * v;
                if (workspace.windowAt({ x: x, y: y }, -1).indexOf(w) >= 0) {
                    finds = finds || g.x > 0 || g.y > 0;
                    return false;
                }
            }
        }
    } catch (e) {
        return false;
    }
    return finds;
}

// A floating panel reserves the same space as one at the edge, but stands higher until a window touches it. Its own
// window is taller than the reserved space by the gaps above and below. This follows PanelView and Panel.qml of Plasma.
function panelLift(output, area) {
    const bottom = area.y + area.height;
    const edge = output.geometry.y + output.geometry.height;
    const panel = workspace.windowList().find((w) => {
        const g = w.frameGeometry;
        return w.dock && w.output === output && g.width > g.height && Math.abs(g.y + g.height - edge) < 2 && g.y < bottom && bottom < edge;
    });
    if (!panel) {
        return 0;
    }
    const p = panel.frameGeometry;
    const touched = workspace.windowList().some((w) => {
        const g = w.frameGeometry;
        return ordinary(w) && visible(w, w.output) && g.x < p.x + p.width && g.x + g.width > p.x && g.y < p.y + p.height - 1 && g.y + g.height > p.y - 1;
    });
    return touched ? 0 : Math.min(100, Math.round((bottom - p.y) / 2));
}

function tabWindow() {
    // Tab closes its memory to others, so KWin can not read its name. A window of Plasma, for example, has one. One window
    // of Tab covers the screen. While it sleeps there is a small one where it lies.
    const own = workspace.windowList().filter((w) => w.skipTaskbar && !w.dock && w.resourceClass === "");
    return own.sort((a, b) => a.frameGeometry.width - b.frameGeometry.width)[0];
}

function link(signal, f) {
    signal.connect(f);
    links.push([signal, f]);
}

// While Tab sleeps: whether the pointer moves abruptly near it. The positions stay in here. Tab is only told that it
// happened, once.
function pointerMoved() {
    const p = workspace.cursorPos;
    const t = Date.now();
    const past = t - (mark ? mark.t : 0);
    if (past < 35) {
        return;
    }
    const own = past < 140 && tabWindow();
    if (own) {
        const g = own.frameGeometry;
        const fast = Math.hypot(p.x - mark.x, p.y - mark.y) / past > 2.2;
        if (fast && Math.hypot(p.x - g.x - g.width / 2, p.y - g.y - g.height / 2) < 700) {
            callDBus(tab.owner, "/Tab", SERVICE, "Stirred");
            watchPointer(false);
            return;
        }
    }
    mark = { t: t, x: p.x, y: p.y };
}

let watching = false;
function watchPointer(on) {
    if (on === watching) {
        return;
    }
    watching = on;
    mark = null;
    if (on) {
        workspace.cursorPosChanged.connect(pointerMoved);
    } else {
        workspace.cursorPosChanged.disconnect(pointerMoved);
    }
}

function stop() {
    watchPointer(false);
    timer.stop();
    for (const [signal, f] of links) {
        try {
            signal.disconnect(f);
        } catch (e) {
            // The window is already gone.
        }
    }
    links = [];
    ids.clear();
    tab = null;
}

function watch(w) {
    if (w.dock) {
        link(w.frameGeometryChanged, changed);
    } else if (ordinary(w) || covers(w)) {
        for (const s of [w.frameGeometryChanged, w.minimizedChanged, w.hiddenChanged, w.desktopsChanged, w.activitiesChanged, w.fullScreenChanged, w.stackingOrderChanged]) {
            if (s) {
                link(s, changed);
            }
        }
    }
}

function start(owner) {
    stop();
    tab = { owner: owner };
    workspace.windowList().forEach(watch);
    link(workspace.windowActivated, changed);
    link(workspace.currentDesktopChanged, changed);
    link(workspace.currentActivityChanged, changed);
    link(workspace.screensChanged, changed);
    changed();
}

function changed() {
    if (tab && !timer.active) {
        timer.start();
    }
}

function send() {
    const own = tab && tabWindow();
    if (!own) {
        stop();
        return;
    }
    const area = workspace.clientArea(KWin.MaximizeArea, own.output, desktopOf(own.output));
    const wins = [];
    let full = false;
    const known = workspace.windowList();
    const shown = [];
    for (const w of workspace.stackingOrder) {
        if (!w || !(ordinary(w) || covers(w)) || w.output !== own.output || known.indexOf(w) < 0 || !visible(w, own.output)) {
            continue;
        }
        shown.push(w);
    }
    if (putAside(shown, own.output)) {
        shown.length = 0;
    }
    for (const w of shown) {
        if (!ids.has(w)) {
            ids.set(w, next++);
        }
        const g = w.frameGeometry;
        const active = w === workspace.activeWindow;
        full = full || (active && w.fullScreen);
        // 0: a window. 1: the one in use. 2: only something in front of windows.
        wins.push([ids.get(w), g.x - area.x, g.y - area.y, g.width, g.height, ordinary(w) ? (active ? 1 : 0) : 2]);
    }
    const asked = tab;
    const text = JSON.stringify({
        v: 4,
        area: [area.width, area.height],
        wins: wins.slice(-128),
        full: full,
        lift: panelLift(own.output, area),
    });
    // To the process that asked, not to whoever owns the name by now.
    callDBus(asked.owner, "/Tab", SERVICE, "Windows", text, (more) => {
        if (tab !== asked) {
            return;
        }
        if (!more) {
            stop();
        }
    });
}

function ask() {
    const bus = "org.freedesktop.DBus";
    callDBus(bus, "/org/freedesktop/DBus", bus, "NameHasOwner", SERVICE, (there) => {
        if (!there) {
            return;
        }
        callDBus(bus, "/org/freedesktop/DBus", bus, "GetNameOwner", SERVICE, (owner) => {
            callDBus(owner, "/Tab", SERVICE, "Wanted", (yes) => {
                if (!(yes > 0 && tabWindow())) {
                    stop();
                    return;
                }
                if (!tab || tab.owner !== owner) {
                    start(owner);
                }
                watchPointer(yes === 3);
            });
        });
    });
}

// At most 30 messages a second while a window is being moved, none when nothing changes.
timer.interval = 33;
timer.singleShot = true;
timer.timeout.connect(send);
workspace.windowAdded.connect((w) => {
    if (tab) {
        watch(w);
        changed();
    }
    if (w.skipTaskbar && w.resourceClass === "") {
        ask();
    }
});
workspace.windowRemoved.connect((w) => {
    if (!tab) {
        return;
    }
    ids.delete(w);
    if (!tabWindow()) {
        stop();
    } else {
        changed();
    }
});
ask();
