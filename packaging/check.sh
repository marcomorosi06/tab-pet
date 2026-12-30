# SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
# SPDX-License-Identifier: EUPL-1.2
# Runs inside the box of Tab instead of Tab, and tries what must not work. Started by: ./start.sh check
# This shows the outer box only. The limits that Tab adds inside are tried by ctest.
# shellcheck disable=SC2317 # called through "refused"
shopt -s nullglob dotglob
bad=0
good() { echo "ok    $1"; }
fail() { echo "OPEN  $1"; bad=1; }
refused() { local what=$1; shift; if "$@" 2>/dev/null; then fail "$what"; else good "$what"; fi; }
home=$1
see() { local f=("$1"/*); ((${#f[@]})) || [[ -e $1 ]]; }
put() { : >"$1"; }
net() { exec 3<>/dev/tcp/1.1.1.1/443; }
others() { kill -0 "$1"; }

refused "no internet" net
refused "no home folder" see "$home"
refused "no /home" see /home
refused "no /proc, so no other programs" see /proc
refused "no /tmp" see /tmp
refused "no /sys" see /sys
refused "no list of applications" see /usr/share/applications
refused "no machine-id" see /etc/machine-id
refused "no user list" see /etc/passwd
refused "no disks or cameras" see /dev/dri
refused "nothing writable in /" put /new
refused "nothing writable in /usr/lib" put /usr/lib/new
named() { [[ $HOSTNAME != tab ]]; }
refused "no name of the computer" named
n=0
for ((p = 2; p < 5000; p++)); do ((p != $$)) && others "$p" 2>/dev/null && n=$((n + 1)); done
some() { ((n > 0)); }
refused "no other process in reach" some
echo
echo "Environment:"; compgen -e | while read -r v; do echo "  $v=${!v}"; done
echo "In /:  $(cd / && echo *)"
echo "In /run/tab (sockets, and the pipe for \"At login\"):  $(cd /run/tab && echo *)"
echo "In /config/tab-pet (the only folder that can be written):  $(cd /config/tab-pet && echo *)"
exit $bad
