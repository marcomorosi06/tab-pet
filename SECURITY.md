# Security

## Reporting a problem

Write to marcomorosi.dev@gmail.com, and please not in a public issue, so that it can be fixed before everybody knows. Say which version of Tab, Plasma
and Linux you have, and how it can be repeated.

## In short

Tab isolates itself on every start, however it is started. Before that it reads one thing: 15 values from its settings
file, with a reader that knows nothing else. If any step fails it says why and does not run. The window for that is
confined as well; if not even this works, the reason goes to standard error only. It needs Plasma 6.6 or
newer (6.8 is better, see below), Linux 6.3 or newer (7.1 is better), x86_64 or aarch64, and xdg-dbus-proxy 0.1.9 or newer.

## The box of start.sh

`start.sh` adds a layer around everything below, with bubblewrap, the tool that Flatpak uses. It is closed before the first
instruction of Tab runs, so it also covers the start, which Tab can not confine by itself.

- New namespaces for users, mounts, processes, network, IPC and host name. No network device that leads anywhere.
- Of the files: libraries, fonts, cursors, time zone and the folder with the settings of Tab, the only one that
  can be written. Not the home folder, not even its name. No /proc, /sys, /tmp, and of /dev only null and urandom.
- Three sockets: the compositor, and both buses behind xdg-dbus-proxy. The proxy runs in a box of its own.
  Tab looks whether the bus is filtered, and stops if it is not.
- Of the environment: addresses of these sockets, language, and the cursor theme.

Tab does not start if the box can not be made. `./start.sh check` runs a small script in the same box and prints what it can
reach. A start without `start.sh`, for example from the package, has the layers below only.

## How Tab starts

0. A small parent process starts the real one, and starts it again when the sound setting needs it, at most five times in
   ten minutes. systemd does not add restarts of its own. It handles no data and looks only at how its child ended. It is not confined.
1. Tab reads its settings. A Tab under control of an attacker could have written them, so the reader takes at most 16 KiB
   from a regular file, and knows 15 keys whose values are yes or no, a number in a range, one of a few words, or a
   drawing: up to 12 KiB of letters, digits and three other characters. Nothing looks into the drawing before Tab is confined.
   The file stays open, so that Tab can change it later without any right to create or open files for writing.
2. It starts its helpers, xdg-dbus-proxy (in the box it is there already) and, if sounds are built in and on, one for sound. Each is confined first. It asks the
   compositor for a security context and connects through it, with a filter in between that is a confined process too.
3. It gives up files, programs and the network.
4. It starts to use the compositor through the filter, and the session and system bus through the proxy.
5. It lets go of the terminal and switches to a short list of allowed system calls. From here on it has three connections
   and can not get a fourth, and it can not load or create code.

### Starting with the session

"At login" in the menu needs a file in the folder where the session looks for what it has to start. Tab can not write there, and that stays
so: whoever can write there can start any program at the next login. It can only send one digit through a pipe: 0 for no, 1 for alone, 2 for with
windows. At the other end is somebody who knows nothing but these three digits, and who writes the same text every time, with the path of the program
that was started and none that Tab could name. With `start.sh` that is `start.sh` itself, outside of the box. Without it that is a helper that is started
before Tab confines itself. It can open only that one folder, can not start programs, and has no other connection. The folder has to belong to you. If it
is not there yet it is made. A path that would have to be escaped in such a file is refused, and then the menu says that it can not be done.

What is left of that: somebody in control of Tab could make it start with the session, or not, with or without windows. Nothing else.

## What the main process can not do

| Limit | Enforced by |
| --- | --- |
| Open a new connection, or send to an address, local or remote | seccomp. It can not look into `sendmsg`, so datagram sockets can not be created, and any from before are closed |
| Use the internet, netlink, Bluetooth or raw sockets, even while starting | seccomp, and Landlock for TCP |
| Start programs or processes; trace, signal, limit or inspect other processes | seccomp, for signals including those that `fcntl` and `ioctl` can arrange, and Landlock |
| Create namespaces | seccomp |
| Run code that was not there at the start | seccomp, PR_SET_MDWE |
| Type into a terminal | seccomp, and it keeps none |
| Open files in the home folder, the runtime folder, /proc, /tmp, or /etc except for fonts, time zone and library lists | Landlock |
| Watch folders, read or change extended attributes | seccomp |
| Change permissions, owners or times of any file | seccomp |
| See where links point to, the name of the computer, or the list of applications | seccomp, Landlock |
| Create files, or make any file larger than 256 MiB | Landlock, resource limit |
| Set options of sockets, such as a program that the kernel runs on them | seccomp |
| List installed libraries (since Linux 7.0) | Landlock |
| Use any system call that is not on the list, or that the kernel adds later | seccomp |
| Gain privileges, leave core dumps, or have its memory read by the same user | prctl, resource limit |

From the compositor it gets 13 interfaces: what is needed to draw, to receive pointer and keyboard, to stand on the
panel, to open a menu and to notice that nobody is there. The list is in `src/gate.cpp`. The filter does not mention
anything else to Tab and ends the connection if Tab asks for it. So the clipboard, input methods, changing the
screens, the window list, screen capture and simulated input are out of reach, and so is whatever a future Plasma
adds.

Over the session bus it can own the name `org.tabpet.Tab`, see who owns `org.kde.KWin`, and read properties of the
notification service. Over the system bus it can read properties of the battery. The proxy hides and refuses the rest,
systemd included, so Tab can not ask another program to act for it.

## What others can say to Tab

One D-Bus object with four methods. There is no tray icon, because its menu could be operated by any program.

- `Wanted`: nothing, windows, or windows and abrupt movements of the pointer. Everyone but KWin gets "nothing".
- `Stirred`: accepted from KWin only, and only while Tab sleeps. It has no arguments.
- `Windows`: accepted from KWin only, up to 32 KiB and 128 windows, with exactly the expected keys and types. Each of them is six numbers.
- `React`: off by default. Five fixed names, at most one every two seconds.

The animation code is compiled into the program. No script, plugin or theme is loaded from a user folder.

## What remains

- **The compositor.** An attacker in control of Tab could still draw anything above other windows, ask for keyboard focus
  and, while it has focus, read what is typed.
- **The Wayland filter.** Somebody who controls Tab and then the filter as well is left with the security context.
  Since Plasma 6.8 that alone withholds simulated input, screen capture, the window list and the clipboard, but not
  changing the screens. Plasma 6.6 and 6.7 do not withhold the clipboard.
- **The unconfined start**, without the box. Every restart runs steps 1 and 2 without limits, and with the same memory layout as before.
- **The sound helper**, only if sounds are built in, which they are not at present. Its one connection to the audio server also allows recording. It is
  confined like the main process and takes two bytes per sound.
- **Screens.** Tab can read what Wayland tells about every screen, see PRIVACY.md. It can not change them.
- **The proxy.** Versions before 0.1.9 could be talked around (CVE-2026-94422, CVE-2026-93676, CVE-2026-34080). The
  Fedora package requires 0.1.9; elsewhere, check that your distribution has repaired it. It must keep its connections
  to both buses. A flaw in it would open them, and through systemd the whole account. It has the limits of step 3, but
  not the list of step 5: it can open local sockets in its own folder and load libraries. It can not start programs.
  It leaves no core dump, but unlike the other processes its memory can be read by programs of the same user, because
  starting a program resets that protection.
- **Names and dates of files.** Landlock does not control `stat`. Tab could find out whether a path it guesses exists,
  with its size and dates, but not list a folder or read the file.
- **Programs of the same user outside a sandbox.** They can load their own script into KWin. While the Tab script is
  enabled they can read the positions of windows on the session bus, for example with `dbus-monitor`. They can also take
  the bus name of Tab and receive them in its place, as long as some window without a name exists that is not in the
  taskbar. Nothing in Tab can prevent this.
- **Names of the system.** Until step 5, and in the proxy always, the name of the computer and the target of links can be
  read. These processes have not handled input from Tab at that point, except the proxy.
- **The software below.** Qt, KDE Frameworks, KWin, LayerShellQt, libwayland, libpulse, xdg-dbus-proxy and the kernel are
  trusted, and flaws are found in them regularly. Keep them updated; nothing here replaces that.

## Check it yourself

`ctest` tries every limit above on a real process. `build/show_context wayland-info`, run inside a Plasma session, lists
what Tab is offered.

## What was tested where

- KWin 6.6.7, Qt 6.10, Linux 6.18: all tests, and everything that can be seen and clicked.
- KWin 6.8.4, Qt 6.11, Linux 7.3: all tests, start with sounds, position above the panel, and the exchange with the KWin
  script. Without drawing, because the test machine had no graphics.
- The box of `start.sh`: on both, and in a virtual machine with systemd, dbus-broker and Linux 7.3.
- Activities and different desktops on each screen: only with a stand-in for KWin.
- Not yet: Fedora itself, a start by systemd, several screens, aarch64.

## Known faults in Qt 6.10 that Tab works around

- The incremental garbage collector of the script engine can crash when generators are suspended. Tab turns it off.
- An assignment whose value is a function call can be lost in short arrow functions. A test keeps that form out.

## Not there yet

- The release archives are not signed.
