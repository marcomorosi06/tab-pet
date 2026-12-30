# Privacy

Tab has no network code, no accounts, no telemetry and no update check. The kernel refuses it any network connection,
and Tab does not start if that can not be arranged (see SECURITY.md).

## What it learns, and when

| What | From | Why | Can be turned off |
| --- | --- | --- | --- |
| For ordinary windows on the screen, desktop and activity where Tab is: position, size, stacking order, and which one is active. For whatever else can cover them, such as dialogs or a terminal that drops down: position, size and that it is one of those | KWin script | To climb on them, and only on what one can see; so that things and visitors can stand on their edges, bounce off them and fall when they go away | Yes: the script is off until you enable it. With "Climb windows" off in the menu nothing is sent |
| Size of the usable part of that screen | Wayland, KWin script | To know where it can walk | Only the script |
| For every screen: name, maker, model, physical size, position, resolution and scale | Wayland | Every Wayland program receives this; Tab uses only the size, and whether another screen goes on beside its own | No |
| How many pixels a floating panel stands above its reserved space, or 0 | KWin script | To stand on it | Same as windows |
| Whether the active window is full screen | KWin script | To stop drawing | Same as windows |
| Pointer position, only while it is over Tab, right in front of it while it walks or runs until it has noticed it, or dragging it | Wayland | To look at you, to jump over the pointer and to be dragged | No |
| That the pointer has moved abruptly near it, only while it sleeps. Not where, how, or how fast | KWin script | To wake up | Same as windows |
| Pointer position while it is over something that Tab has standing around, like the pot, the mirror or the house of cards, and until you let go of it | Wayland | To touch, carry and throw it, and for the one in the mirror to look back | Put it away: "Tidy up" in the menu, or a right click on it. "Still" and "Quiet" do not bring any |
| Pointer position while it is over somebody who has come to visit Tab, right in front of them while they run until they have noticed it, and a little around them while they play with the pointer or you carry them | Wayland | To stroke, poke and carry them, and for them to jump over the pointer or to chase it | They go when you right-click them. "Still" and "Quiet" do not bring anybody |
| Pointer position while it is over the paper ball, and until you let go of the ball | Wayland | To throw the ball | You start the game, and the menu ends it |
| The hour and the date, from the clock and the time zone of the computer | The system | To be sleepy at night, to dress for the season, to celebrate a few days of the year, and to show the booklet by day or by night | No, but "Scenes of the season" can be |
| Pointer position while it is over the easel, the box in which you draw on Tab | Wayland | To draw | You open it, and the green button closes it |
| Pointer position anywhere on the screen, only during the paper clip game | Wayland | To chase the paper clip | You start the game, and any click ends it |
| Pointer position anywhere on the screen, only while the booklet, the menu, is open | Wayland | To see what you point at, and that you click beside it | You open it, and any click beside it closes it |
| "Nobody has touched the computer for 4 minutes" and "somebody is back" | KIdleTime | To fall asleep, to wake up, and to greet you as fits the time you were away | When building |
| Whether it starts when you log in, and whether with windows: one digit | `start.sh`, or a helper of Tab, which look into the one file that does that | To show it in the menu, where you can change it | No |
| Whether Do Not Disturb is on | Notification service | To hide and be silent | No |
| Every 5 minutes: whether there is a battery, its state, and while it is discharging its percentage | UPower | To look tired | No |

Tab has one transparent window as large as the screen. It takes the pointer only where Tab, the paper ball, the things that Tab has standing around and its visitors are, and
during the paper clip game and while the booklet is open everywhere. All the rest goes straight through to what is below, and Tab does not hear of it.

The mirror does not show your screen. Tab can not see that. What is in it is Tab, painted a second time, and what Tab has standing around.

To notice an abrupt movement the KWin script looks at the pointer while Tab sleeps, and at no other time. The positions stay
inside KWin, which knows them anyway. Nothing about them is sent or kept.

Tab is not told window titles, application names, window contents, notification texts or the clipboard. It learns
about keys only while its plain menu is open.

The KWin script asks Tab before it sends anything, sends only to the process that answered, and stops when Tab no
longer wants it or closes. It pauses on Do Not Disturb and while nobody has touched the computer for 4 minutes. The
positions travel over the session bus, where your other programs, unless they are in a sandbox, can read them too (see
SECURITY.md). Leave the script off if you mind.

Sounds are switched off for now, so Tab has no connection to the sound system at all.

## What it keeps

No logs, no history, no statistics. Started with `start.sh`, it does not even know your user name.

One file, `~/.config/tab-pet/tab-pet.conf`, readable by you only: the menu settings, the spot where Tab stands,
what it wears, what you have drawn on it, one word for its own character (lazy, curious or clumsy: chance decides, it says nothing about you), and one number from 0 to 100: how well you know each other. It grows when you pat Tab or play with it. It does not say when
or how often you did, but like every file this one has a date: it is written when something in it changes, half a minute after you have
touched Tab, and when Tab closes. The drawing is kept as lines and colors. When you throw it away in the easel and close that, it is gone from the file.
With "Remember me" off the number is set to 0 and stays there.

With "Don't remember anything" on, only what you choose in the menu stays in the file: the switches, activity, size and outfit. The
number, the drawing, the spot and its character are removed at once and not written again as long as the switch is on. The file, and with it its date,
then changes only when you choose something else in the menu.

You can also look after it yourself. The settings page of the booklet and `./start.sh where` say where it is. Delete the folder whenever you
like, also while Tab runs: what it writes after that is gone when it closes, and the next start is a fresh one.

That folder is the only one in which Tab itself leaves anything. Only when you choose "At login" in the menu one more file is made for it,
`~/.config/autostart/org.tabpet.Tab.desktop`. In it are the path of the program and whether windows are wanted, and it goes when you choose "Stay
away". `start.sh` works outside of the box and leaves a little more: `build` beside it, and only after `./start.sh windows`, or after "With
windows", the KWin script in `~/.local/share/kwin/scripts/tab-windows` and the line `tab-windowsEnabled` in `~/.config/kwinrc`.

Tab can not reach what others have copied. Something that is gone from the file can live on in a backup, in a snapshot of the file system, or in
a part of the disk that has not been used again. What is only in memory can get to the disk when the system swaps or hibernates, and
the system may log when programs start. If you mind, encrypt the whole disk, with the swap space.

It also creates the folder `tab-pet` for two sockets in the runtime folder, which is emptied when you log out. Its moods, how well it gets on
with each of its visitors, what it has done lately, how far it trusts the hand, where its place is, what it dreams of, what it is busy with, how long you have been away (only until you are back),
the hour, the date and everything else in the table above are forgotten when it closes.
