#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
# SPDX-License-Identifier: EUPL-1.2
#
# Builds Tab in this folder when needed, and starts it. Nothing is installed except, after asking, missing packages of
# Fedora, and with "windows" the script for KWin.
#
# Tab runs in a box made by bubblewrap, which is closed before its first instruction: no network, no home folder, no
# other processes, an empty environment, and only filtered access to D-Bus. Inside, Tab confines itself further.
#
#   ./start.sh           start Tab
#   ./start.sh check     show from the inside what the box around Tab lets through
#   ./start.sh where     print where on the disk Tab leaves something
#   ./start.sh windows   also let KWin tell Tab where windows are: adds its script and switches it on
#
# "At login" in the menu of Tab makes an entry for the session that runs one of these:
#
#   ./start.sh login             start Tab with the session, without windows
#   ./start.sh login windows     the same, with windows
set -euo pipefail

# Paper sounds are switched off for now. ON builds them in and opens the box for the sound server, which would also allow
# recording.
sound=OFF
umask 077
cd -- "$(dirname -- "$(readlink -f -- "${BASH_SOURCE[0]}")")"

say() { printf '%s\n' "$*"; }
die() { printf '%s\n' "$*" >&2; exit 1; }
# For steps that need an answer from you, such as a password for sudo.
terminal() { [[ -t 0 ]] || die "$1 Run ./start.sh once in a terminal."; }

[[ $EUID -ne 0 ]] || die "Please do not run Tab as root."
case "$*" in
    "" | windows | check | where | login | "login windows") ;;
    *) die "Usage: ./start.sh [windows | check | where | login [windows]]" ;;
esac
windows=0
[[ "$*" != *windows ]] || windows=1
config=${XDG_CONFIG_HOME:-$HOME/.config}/tab-pet
script=${XDG_DATA_HOME:-$HOME/.local/share}/kwin/scripts/tab-windows
# What the session starts. Only this one file is ever written there, always with the text below.
autostart=${XDG_CONFIG_HOME:-$HOME/.config}/autostart
entry=$autostart/org.tabpet.Tab.desktop
# What the entry that is there does: 0 nothing, 1 starts Tab, 2 starts it with windows. One that was made by hand in System Settings, for
# this very start.sh, counts too.
others() { grep -lsF -- "$PWD/start.sh" "$autostart"/*.desktop | while IFS= read -r f; do [[ $f == "$entry" || -L $f ]] || printf '%s\n' "$f"; done; }
login_is() {
    local f line is=0
    while IFS= read -r f; do
        if [[ ! -f $f || -L $f ]] || grep -qx 'Hidden=true' "$f"; then continue; fi
        line=$(grep -m 1 '^Exec=' "$f") || continue
        if [[ $line == *" windows" || $line == *" --windows" ]]; then is=2; elif ((is == 0)); then is=1; fi
    done < <(printf '%s\n' "$entry"; others)
    printf '%s' "$is"
}
login_set() {
    local f more=""
    # In the entry the path is in quotes. These would have to be escaped there, in ways on which not everybody agrees.
    [[ $1 == 0 || $PWD != *[\"\`\$\\%[:cntrl:]]* ]] || return 0
    if [[ $1 != 0 ]]; then
        [[ $1 != 2 ]] || more=" windows"
        mkdir -p "$autostart"
        printf '%s\n' "[Desktop Entry]" "Type=Application" "Name=Tab" "Comment=A small paper friend that lives on your panel" \
            "Exec=\"$PWD/start.sh\" login$more" "Icon=$PWD/packaging/org.tabpet.Tab.svg" "OnlyShowIn=KDE;" "StartupNotify=false" >"$autostart/.org.tabpet.Tab.new"
        mv -f -- "$autostart/.org.tabpet.Tab.new" "$entry"
    else
        rm -f -- "$entry"
    fi
    while IFS= read -r f; do rm -f -- "$f"; done < <(others)
}
if [[ ${1-} == where ]]; then
    # One path in each line, only what is there.
    for p in "$config" "$script" "$entry" "$PWD/build"; do
        [[ ! -e $p ]] || say "$p"
    done
    exit
fi
[[ -n ${WAYLAND_DISPLAY-} ]] || die "Tab needs a Plasma session on Wayland."

# 1. Packages.
if command -v dnf >/dev/null && command -v rpm >/dev/null; then
    missing=()
    if [[ $sound == ON ]] && ! rpm -q --quiet --whatprovides 'pkgconfig(libpulse)'; then missing+=('pkgconfig(libpulse)'); fi
    for p in cmake gcc-c++ ninja-build bubblewrap xdg-dbus-proxy /usr/bin/wayland-scanner \
        'cmake(Qt6Core)' 'cmake(Qt6Gui)' 'cmake(Qt6Widgets)' 'cmake(Qt6DBus)' 'cmake(Qt6Qml)' 'cmake(LayerShellQt)' 'cmake(KF6IdleTime)' \
        'pkgconfig(wayland-client)' 'pkgconfig(wayland-protocols)'; do
        rpm -q --quiet --whatprovides "$p" || missing+=("$p")
    done
    if ((${#missing[@]})); then
        terminal "Packages are missing: ${missing[*]}."
        say "Tab needs these packages of Fedora. dnf shows the details and asks before it installs them:"
        say "  ${missing[*]}"
        sudo dnf install "${missing[@]}"
    fi
fi
proxy=/usr/bin/xdg-dbus-proxy
[[ -x $proxy ]] || die "xdg-dbus-proxy is missing. Please install it."
old_proxy() {
    local v
    v=$("$proxy" --version) && v=${v##* }
    [[ $(printf '%s\n' 0.1.9 "$v" | sort -V | head -n 1) != 0.1.9 ]]
}
# Older versions let programs out of their sandbox: CVE-2026-94422.
if old_proxy; then
    if command -v dnf >/dev/null; then
        terminal "xdg-dbus-proxy is older than 0.1.9 and not safe."
        say "xdg-dbus-proxy is older than 0.1.9 and not safe. Updating it:"
        sudo dnf upgrade --refresh xdg-dbus-proxy
        old_proxy && die "There is no newer xdg-dbus-proxy yet, so Tab stays closed."
    else
        say "Warning: xdg-dbus-proxy is older than 0.1.9. Check that your distribution has repaired CVE-2026-94422."
    fi
fi

# 2. Build. This takes a minute the first time, and a moment when nothing has changed.
mkdir -p build
log=$PWD/build/start.log
: >"$log"
[[ -x build/tab-pet ]] || say "Building Tab, only this once..."
fresh=()
if [[ -f build/CMakeCache.txt ]] && ! grep -qxF "CMAKE_HOME_DIRECTORY:INTERNAL=$PWD" build/CMakeCache.txt; then
    fresh=(--fresh) # the folder has been moved
fi
if ! { cmake "${fresh[@]}" -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release -DTAB_BUILD_TESTS=OFF -DTAB_WITH_SOUND="$sound" && cmake --build build; } >"$log" 2>&1; then
    tail -n 25 "$log" >&2
    die "Tab could not be built. The whole output is in $log"
fi

# 3. The KWin script: only on request, and kept equal to this version from then on.
kwin() { busctl --user --quiet call org.kde.KWin /Scripting org.kde.kwin.Scripting "$@"; }
changed=0
if [[ $windows == 1 || -d $script ]] && ! diff -rq kwin "$script" >/dev/null 2>&1; then
    mkdir -p "$script"
    cp -rT kwin "$script"
    changed=1
fi
if ((windows)); then
    kwriteconfig6 --file kwinrc --group Plugins --key tab-windowsEnabled true
    changed=1
fi
if ((changed)); then
    # Unload the old version, then let KWin load what is switched on. This is what System Settings does, too. KWin remembers
    # its list of scripts for some seconds, so a new one may need a second try.
    loaded() { [[ $(busctl --user call org.kde.KWin /Scripting org.kde.kwin.Scripting isScriptLoaded s tab-windows 2>/dev/null) == "b true" ]]; }
    ready=0
    kwin unloadScript s tab-windows >/dev/null 2>&1 || true
    for _ in 1 2 3; do
        kwin start >/dev/null 2>&1 || break
        sleep 0.3
        loaded && ready=1 && break
        ((windows)) || break # somebody has switched it off, and it stays off
        sleep 4
    done
    if ((windows)); then
        if ((ready)); then
            say "Tab can see windows now. To stop that: System Settings, Window Management, KWin Scripts."
        else
            say "KWin did not load the script. Log out and in again, so that it does."
        fi
    fi
fi

# 4. Start. Tab keeps running when the terminal is closed.
# One that is already running may be an older version, so it makes room.
running() { pgrep -u "$EUID" -x -r R,S,D tab-pet >/dev/null; }
if [[ ${1-} != check ]] && running; then
    pkill -TERM -o -u "$EUID" -x -r R,S,D tab-pet || true
    for _ in {1..25}; do
        running || break
        sleep 0.2
    done
    running && die "The Tab that is already running does not stop. Quit it (right-click, Quit) and try again."
fi

bwrap=/usr/bin/bwrap
[[ -x $bwrap ]] || die "bubblewrap is missing. Please install it. Tab does not start without its box."
run=${XDG_RUNTIME_DIR:?Tab needs a session with XDG_RUNTIME_DIR.}
wayland=$WAYLAND_DISPLAY
[[ $wayland == /* ]] || wayland=$run/$wayland
bus=${DBUS_SESSION_BUS_ADDRESS:-unix:path=$run/bus}
[[ $bus == unix:path=* ]] || die "The session bus has an address that can not be put into a box: $bus"
bus=${bus#unix:path=}
bus=${bus%%[,;]*}
mkdir -p "$config"

# What both boxes have in common: libraries, and nothing that tells who and where you are.
box=("$bwrap" --unshare-all --unshare-user --disable-userns --new-session --hostname tab --clearenv
    --setenv LC_ALL C.UTF-8 --setenv HOME /nowhere --setenv XDG_RUNTIME_DIR /run/tab
    --ro-bind /usr/lib /usr/lib --ro-bind-try /usr/lib64 /usr/lib64 --symlink usr/lib /lib --symlink usr/lib64 /lib64
    --ro-bind-try /etc/ld.so.cache /etc/ld.so.cache --dev-bind /dev/null /dev/null --dev-bind /dev/urandom /dev/urandom
    --perms 0700 --dir /run/tab)

# The real buses stay outside. This proxy lets through what Tab may say, and is in a box of its own. The pipe ends it
# when Tab ends.
mkdir -p "$run/tab-pet"
out=$(mktemp -d "$run/tab-pet/box.XXXXXX")
trap 'rm -rf -- "$out"' EXIT
mkfifo "$out/pipe"
# shellcheck disable=SC2094 # opened for both first, so that neither end has to wait for the other
exec {both}<>"$out/pipe" {reader}<"$out/pipe" {writer}>"$out/pipe" {both}>&-
setsid "${box[@]}" --ro-bind "$proxy" "$proxy" --ro-bind "$bus" /run/tab/bus --ro-bind-try /run/dbus/system_bus_socket /run/tab/system --bind "$out" /run/tab/out --remount-ro / \
    "$proxy" --fd="$writer" \
    unix:path=/run/tab/bus /run/tab/out/session --filter --own=org.tabpet.Tab --see=org.kde.KWin \
    --call='org.freedesktop.Notifications=org.freedesktop.DBus.Properties.Get@/org/freedesktop/Notifications' \
    --broadcast='org.freedesktop.Notifications=org.freedesktop.DBus.Properties.PropertiesChanged@/org/freedesktop/Notifications' \
    unix:path=/run/tab/system /run/tab/out/system --filter \
    --call='org.freedesktop.UPower=org.freedesktop.DBus.Properties.Get@/org/freedesktop/UPower/devices/DisplayDevice' \
    >"$log" 2>&1 </dev/null {reader}<&- &
exec {writer}>&-
if ! read -r -n 1 -t 10 -u "$reader" _; then
    cat "$log" >&2
    die "The box for the D-Bus proxy could not be made, so Tab stays closed."
fi

# Tab can not make an entry for the session itself, and shall not. It can put a digit into this pipe, see src/login.h. Out here
# something waits for that, knows only these three digits, and says in the other file what the entry does now.
mkfifo "$out/login"
login_is >"$out/login-is"
# shellcheck disable=SC2094 # as above
exec {both}<>"$out/login" {asked}<"$out/login" {asks}>"$out/login" {says}>>"$out/login-is" {both}>&-
keeps_login() {
    local c
    trap '' HUP
    set +e
    while read -r -n 1 -u "$asked" c; do
        [[ $c == [012] ]] || continue
        [[ $c != 0 && $(login_is) == "$c" && -f $entry ]] || login_set "$c"
        login_is >&"$says"
        sleep 0.2 # whoever asks all the time has to wait
    done
}
# A new version is in another folder. The entry goes with the one that was started last.
if [[ ${1-} != check && -f $entry && ! -L $entry ]] && grep -q '^Exec=.*/start\.sh" login' "$entry" && ! grep -qF -- "\"$PWD/start.sh\"" "$entry"; then
    is=$(login_is)
    ((is == 0)) || login_set "$is"
fi

# For the booklet: where the settings are, without the name of the user.
place=$config
[[ $place != "$HOME"/* ]] || place="~${place#"$HOME"}"
tab=("${box[@]}" --sync-fd "$reader"
    --setenv TAB_BOX 1 --setenv TAB_PLACE "$place" --setenv WAYLAND_DISPLAY wayland --setenv XDG_CONFIG_HOME /config
    --setenv DBUS_SESSION_BUS_ADDRESS unix:path=/run/tab/bus --setenv DBUS_SYSTEM_BUS_ADDRESS unix:path=/run/tab/system
    --ro-bind "$out/login" /run/tab/login --ro-bind "$out/login-is" /run/tab/login-is
    --ro-bind "$wayland" /run/tab/wayland --ro-bind "$out/session" /run/tab/bus --ro-bind "$out/system" /run/tab/system
    --perms 0700 --tmpfs /run/tab/tab-pet
    --bind "$config" /config/tab-pet)
if [[ $sound == ON ]]; then
    tab+=(--ro-bind-try "$run/pulse/native" /run/tab/pulse/native --ro-bind-try /etc/pulse /etc/pulse)
fi
for p in /etc/fonts /etc/localtime /etc/locale.alias /var/cache/fontconfig /usr/share/{fonts,fontconfig,X11,icons} /usr/share/xml/fontconfig; do
    tab+=(--ro-bind-try "$p" "$p")
done
for v in XCURSOR_THEME XCURSOR_SIZE; do
    [[ -z ${!v-} ]] || tab+=(--setenv "$v" "${!v}")
done

if [[ ${1-} == check ]]; then
    # shellcheck disable=SC2016 # this runs inside
    "${tab[@]}" --ro-bind /usr/bin/bash /bin/bash --ro-bind "$PWD/packaging/check.sh" /check.sh --remount-ro / /bin/bash /check.sh "$HOME" </dev/null
    exit
fi

# How to begin. With "windows" and with the session it matters whether there are windows. Otherwise it is as in the menu.
begin=()
case "$*" in
    windows) begin=(--windows) ;;
    login) begin=(--login --no-windows) ;;
    "login windows") begin=(--login --windows) ;;
esac
setsid "${tab[@]}" --ro-bind "$PWD/build/tab-pet" /tab-pet --remount-ro / /tab-pet "${begin[@]}" >"$log" 2>&1 </dev/null {asked}<&- {asks}>&- {says}>&- &
pid=$!
# It ends when Tab does: then nobody has the other end of the pipe any more.
keeps_login </dev/null >/dev/null 2>&1 {reader}<&- {asks}>&- &
exec {reader}<&- {asked}<&- {says}>&-
for _ in {1..15}; do
    sleep 0.2
    if ! kill -0 "$pid" 2>/dev/null; then
        code=0
        wait "$pid" || code=$?
        cat "$log" >&2
        exit "$code"
    fi
done
exec {asks}>&-
# No log is kept: only what went wrong at the start was of interest.
rm -f -- "$log"
say "Tab $(sed -n 's/^project(tab-pet VERSION \([0-9.]*\).*/\1/p' CMakeLists.txt) is running in its box. Right-click it for the menu and to quit."
