<div align="center">

# Tab

**A small sheet of paper that lives on your KDE Plasma panel.**

It blinks, walks, naps, climbs on your windows and has visitors.<br>
It keeps you company while you work, and does not want anything from you.

<img src="docs/arrive.gif" width="832" alt="A printer comes up behind the panel and prints Tab line by line. Tab pulls itself out of the sheet and says hello.">

[Get it](#get-it) &middot; [What it does](#what-it-does) &middot; [Outfits](#outfits) &middot; [Menu](#the-menu) &middot; [Privacy](#privacy) &middot; [Questions](#questions)

</div>

- **Never the same twice.** What Tab does comes out of what it feels, wears, sees and is in the mood for.
- **You can touch everything.** Tab, its things, and whoever comes to visit.
- **Offline, in a closed box.** No network, no access to your files, no account.
- **Light.** While Tab has nothing to do, nothing is drawn. On a low battery it has fewer ideas.
- **Drawn by code.** No stock images, no icon fonts. The pictures on this page come from the same code.

## Get it

Needs Plasma 6.6 or newer (6.8 recommended) on Wayland, Linux 6.3 or newer, xdg-dbus-proxy 0.1.9 or newer, and an x86_64 or aarch64 processor.

On Fedora:

```sh
tar xzf tab-pet-0.27.7.tar.gz
cd tab-pet-0.27.7
./start.sh windows
```

The first time it asks to install missing packages and builds Tab in this folder; after that it just starts. `windows` adds the KWin script that
tells Tab where your windows are, and switches it on. Without that word Tab stays on the panel and at the edges of the screen. Keep the folder where only you can write.

<details>
<summary><b>Install a package instead</b></summary>
<br>

sudo dnf install rpm-build dnf5-plugins
    tar xzf tab-pet-0.27.7.tar.gz
    sudo dnf builddep tab-pet-0.27.7/packaging/tab-pet.spec
    rpmbuild -tb tab-pet-0.27.7.tar.gz
    sudo dnf install ~/rpmbuild/RPMS/*/tab-pet-0.27.7-*.rpm

The build runs the quick tests, the ones for the sandbox included. In the long ones Tab plays every scene there is and spends three
hours on an empty desktop. That takes half an hour or more, depending on the computer: `rpmbuild -tb --with scenes`.

The package puts Tab into the application menu. To start it with the session, choose that in the menu of Tab under "At login", or let
systemd do it, but not both:

    systemctl --user daemon-reload
    systemctl --user enable --now tab-pet

</details>

<details>
<summary><b>Start it with the session</b></summary>
<br>

"At login" in the menu, on the page with the settings. Tab comes alone, or with windows. That makes
one file, `~/.config/autostart/org.tabpet.Tab.desktop`, and "Stay away" removes it. System Settings, Autostart, lists it, too.

</details>

<details>
<summary><b>Build it for development</b></summary>
<br>

Packages on Ubuntu:

    sudo apt install cmake g++ ninja-build pkg-config qt6-base-dev qt6-declarative-dev qt6-wayland-dev \
        liblayershellqtinterface-dev libkf6idletime-dev libwayland-dev wayland-protocols xdg-dbus-proxy

Build, test and run without installing anything:

    cmake -B build -G Ninja
    cmake --build build
    ctest --test-dir build --output-on-failure
    build/tab-pet

`ctest --test-dir build -LE scenes` runs the quick tests only. Of the many scenes the long ones interrupt a sample in every
possible way. With `TAB_TEST_ALL=1` in front of `ctest` it is all of them, and time for a walk.

Sounds are switched off for now. To build them in: `-DTAB_WITH_SOUND=ON` (needs libpulse), or `sound=ON` at the top of
`start.sh`. To leave out falling asleep: `-DTAB_WITH_IDLE=OFF`. For regular use make a
package, so that your package manager can update and remove it.

</details>

<details>
<summary><b>Remove it</b></summary>
<br>

Without a package: quit Tab, then

    rm -rf ~/.local/share/kwin/scripts/tab-windows ~/.config/tab-pet ~/.config/autostart/org.tabpet.Tab.desktop

and delete its folder. With the package:

    systemctl --user disable --now tab-pet
    sudo dnf remove tab-pet
    rm -rf ~/.config/tab-pet ~/.config/autostart/org.tabpet.Tab.desktop

</details>

## What it does

### It has a hand to deal with: yours

<table>
<tr>
<td width="50%"><img src="docs/throw.gif" alt="The pointer picks Tab up, shakes it and throws it against the side of a window, where it sticks for a moment."></td>
<td width="50%"><img src="docs/ball.gif" alt="Tab catches a paper ball and balances it on its head, with sunglasses on."></td>
</tr>
<tr>
<td>Pick Tab up, carry it, throw it. It sticks to the side of a window for a while.</td>
<td>Throw the paper ball. Tab brings it back, and shows off a little.</td>
</tr>
</table>

| You | Tab |
| --- | --- |
| click on it | is patted |
| drag it | is carried, and feels sick if you shake it |
| let go while moving | flies |
| move the pointer quickly back and forth over it | is tickled |
| middle-click | plays with the paper clip |
| right-click | becomes the menu (with Shift: the plain one) |

You can do that in the middle of anything. What Tab has standing around can be moved and thrown as well: a flower pot, a house of cards, a novel, a kite, a
letter, one of twenty puzzles. A right click puts it away. Be careful with the house of cards, and do not throw Tab at it, unless you want to see Tab angry.

### Your windows are part of its world

<table>
<tr>
<td width="50%"><img src="docs/coyote.gif" alt="A window is closed under Tab. It stands in the air, feels for the floor with one foot, understands, and falls."></td>
<td width="50%"><img src="docs/scruff.gif" alt="The pointer picks up a cat by the scruff of its neck and puts it down on top of a window."></td>
</tr>
<tr>
<td>Close the window on which it stands. It may take a moment until it notices.</td>
<td>Pick up a visitor by the scruff of the neck, and put it on a window.</td>
</tr>
</table>

What you throw bounces off the sides of windows or comes to rest on top of them. Put the flower pot on one, and move the window slowly. Or quickly. Tab climbs up there to water it.
It leans on the side of a window, knocks on it, and hides behind it. Only edges that one can see count, and in "Quiet" and "Normal" the window in which you
work is left alone.

This needs the KWin script: `./start.sh windows`, or System Settings, Window Management, KWin Scripts, "Tab: window positions".
It also tells Tab when a floating panel rises or goes back to the edge. Without it, "Panel is floating" in the menu raises Tab all the time.

### Somebody comes by

<div align="center"><img src="docs/visitor.gif" width="672" alt="A cat walks in, sits down beside Tab, gets a fish, and there are hearts."></div>

A cat, a dog, a duck, a hedgehog, a goose that is not afraid of anybody, an owl at night: fifteen of them can come, and some only at their time of the year.
They smell the flower, want to sit on the house of cards, bring something or ask for something. Whoever has been treated well comes back sooner.

Stroke them, or pick them up. A right click sends them home. Move the pointer quickly in front of a cat and see what happens. Hold it still near a bird.

### It feels something

<div align="center"><img src="docs/feelings.png" width="827" alt="Seven faces of Tab: glad, fond, curious, sad, cross, scared, asleep."></div>

Several things at once, each of them more or less, and all of them pass. One sees it in its eyes, its corner, its walk, and in what it does next.
Every Tab is a bit different, too: lazy, curious or clumsy. Chance decides that on the first start, and you find out by watching.

At first it is a little shy. The more you pat it and play with it, the closer it comes. If you have been rough it is wary for a while, and gets over it by itself.
But Tab is never sad because you were busy.

## Outfits

<div align="center"><img src="docs/outfits.png" width="827" alt="Tab in its nineteen outfits, from gunslinger to pharaoh."></div>

In each of them Tab does things that it does not do otherwise: at least four scenes for every outfit, and most of them can end in several ways.

<table>
<tr>
<td width="33%"><img src="docs/pancakes.gif" alt="Tab as a chef flips a pancake, and it lands in its face."></td>
<td width="33%"><img src="docs/burger.gif" alt="A skeleton sells a burger to Socrates while ducks queue up."></td>
<td width="33%"><img src="docs/mummy.gif" alt="Tab as a pharaoh dances a conga with a mummy."></td>
</tr>
<tr>
<td>Some of them land in the pan.</td>
<td>The unexamined burger is not worth eating.</td>
<td>It only wanted to dance.</td>
</tr>
<tr>
<td><img src="docs/campfire.gif" alt="Tab as a gunslinger plays the mouth organ at a fire, and a coyote sings along."></td>
<td><img src="docs/ufo.gif" alt="A small alien measures Tab in its space helmet."></td>
<td><img src="docs/fishing.gif" alt="Tab as a grandpa falls asleep while fishing and is pulled into the pond."></td>
</tr>
<tr>
<td>A duet.</td>
<td>Somebody is taking notes.</td>
<td>The fish had other plans.</td>
</tr>
</table>

"In season" dresses it for the time of the year, with Halloween, Christmas and New Year. The seasons are those of the northern hemisphere.

None of them is quite right? "Draw on Tab" gives you twelve colors and three pens. Lines bend with the paper and may go beyond its edge: ears, a hat, hair.
The drawing goes together with every outfit.

## The menu

<div align="center"><img src="docs/menu.gif" width="640" alt="Tab unfolds into a booklet. On its left page another Tab shows what the pointer is on."></div>

Tab itself becomes the menu, a booklet. On the right page are the choices, on the left one another Tab shows what the pointer is on. Turn the pages with
the tabs at the top or the corner at the bottom. A click beside it closes it.

| Page | What is there |
| --- | --- |
| Play | The paper clip, the paper ball, hide and seek, "Draw on Tab", "Tidy up" |
| Outfit | Nineteen of them, "In season", "Just paper", and "Do something in it" |
| Tricks | Most of what it does on its own, "A visitor" and "Whatever comes" |
| Settings | How lively it is, what it remembers, when it starts, and more |

**How much it moves** is up to you:

| | |
| --- | --- |
| Still | only moves when you touch it |
| Quiet | blinks and looks around |
| Normal | has an idea about once a minute |
| Lively | rarely sits down, and also climbs on the window in use |

There is no tray icon: other programs could operate it.

## Privacy

Tab knows almost nothing about you, and nobody else learns that from it.

- **No network.** `start.sh` puts Tab into a closed box (bubblewrap): no network, no home folder, no other programs. To see for yourself: `./start.sh check`.
- **It locks itself in as well.** If Tab can not isolate itself it says why and does not start.
- **One folder.** What you choose, your drawing, its spot, its character and how close you two are, a number from 0 to 100: all of it is in `~/.config/tab-pet`.
  `./start.sh where` prints the path to copy.
- **Or nothing at all.** "Remember me" switches off that number. With "Don't remember anything" every start is a fresh one, and only what you choose in the menu stays.

All the details: [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

## Reactions for programs

After "Reactions for programs" is on in the menu Tab can be glad or upset about your build:

```sh
make && tab-pet --react done || tab-pet --react fail
```

That is for the installed package. With `start.sh` the program is in the folder of Tab: write `/path/to/tab-pet-0.27.7/build/tab-pet` instead of `tab-pet`.

Names: `done`, `fail`, `hello`, `love`, `look`.

## Questions

<details>
<summary><b>It does not climb on my windows.</b></summary>
<br>

It only can if KWin tells it where they are: see [windows](#your-windows-are-part-of-its-world). In "Quiet" and "Normal" it leaves alone the one in which you work,
and it only uses edges that one can see.

</details>

<details>
<summary><b>It moves too much. Or too little.</b></summary>
<br>

Right-click on it, and choose how lively it is on the page with the settings. In "Still" and "Quiet" nobody comes to visit by himself. "Tricks" does not wait for chance.

</details>

<details>
<summary><b>Can it have another character?</b></summary>
<br>

Close Tab and change the line `nature=` in the settings file, or take it out and let chance decide again.

</details>

<details>
<summary><b>Does it make sounds?</b></summary>
<br>

Not for now. They are there, but switched off: see "Build it for development".

</details>

<details>
<summary><b>Is that all of it?</b></summary>
<br>

No. The rest is not written down here. Knock, and look into it on special days.

</details>

## Read more

[CHANGELOG.md](CHANGELOG.md) &middot; [PRIVACY.md](PRIVACY.md) &middot; [SECURITY.md](SECURITY.md) &middot; [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)

**Contact:** marcomorosi.dev@gmail.com, for security problems and for anything else. Please do not put security problems in a public issue, see [SECURITY.md](SECURITY.md).

**Made with AI:** the code was written with a lot of help from generative AI, and so were the wallpapers of the booklet.

**License:** [EUPL-1.2](LICENSE), for every file here, also for those that can not carry a note of their own. The pictures in `docs/` are made with Tab's own
drawing code, on a desktop that is made up. What Tab needs from others keeps its own license, see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
