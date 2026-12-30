# SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
# SPDX-License-Identifier: EUPL-1.2
# Tab plays every scene there is. That takes ten minutes or more: rpmbuild -tb --with scenes
%bcond_with scenes

Name:           tab-pet
Version:        0.27.7
Release:        1%{?dist}
Summary:        A small paper friend that lives on your Plasma panel
License:        EUPL-1.2 AND MIT
Source0:        %{name}-%{version}.tar.gz

BuildRequires:  cmake >= 3.22
BuildRequires:  gcc-c++
BuildRequires:  ninja-build
BuildRequires:  desktop-file-utils
BuildRequires:  systemd-rpm-macros
BuildRequires:  cmake(Qt6Core) >= 6.6
BuildRequires:  cmake(Qt6Gui)
BuildRequires:  cmake(Qt6Widgets)
BuildRequires:  cmake(Qt6DBus)
BuildRequires:  cmake(Qt6Qml)
BuildRequires:  cmake(Qt6Test)
BuildRequires:  cmake(LayerShellQt) >= 6.0
BuildRequires:  cmake(KF6IdleTime)
BuildRequires:  pkgconfig(wayland-client)
BuildRequires:  pkgconfig(wayland-server)
BuildRequires:  pkgconfig(wayland-protocols)
BuildRequires:  /usr/bin/wayland-scanner
# For the test of the bus rules
BuildRequires:  xdg-dbus-proxy >= 0.1.9
BuildRequires:  dbus-daemon

# Older versions can be talked around: CVE-2026-94422, CVE-2026-93676, CVE-2026-34080.
Requires:       xdg-dbus-proxy >= 0.1.9
# Older versions are not tested. 6.8 and newer also restrict Tab themselves.
Requires:       kwin >= 6.6
Recommends:     plasma-workspace

# The system call filter exists for these two only.
ExclusiveArch:  x86_64 aarch64

%description
Tab is a desktop pet for KDE Plasma 6 on Wayland: a sheet of paper that blinks,
walks, naps, climbs on windows and folds itself into a paper plane. It works
offline, can not open network connections and never sees window titles or
contents.

%prep
%autosetup

%build
%cmake -G Ninja
%cmake_build

%install
%cmake_install

%check
desktop-file-validate %{buildroot}%{_datadir}/applications/org.tabpet.Tab.desktop
%if %{with scenes}
%ctest
%else
%ctest --label-exclude scenes
%endif

%post
%systemd_user_post tab-pet.service

%preun
%systemd_user_preun tab-pet.service

%files
%exclude %{_datadir}/licenses/%{name}/PRIVACY.md
%license %{_datadir}/licenses/%{name}/LICENSE
%license %{_datadir}/licenses/%{name}/THIRD_PARTY_LICENSES.md
%doc README.md PRIVACY.md SECURITY.md CHANGELOG.md
%{_bindir}/tab-pet
%{_datadir}/applications/org.tabpet.Tab.desktop
%{_datadir}/icons/hicolor/scalable/apps/org.tabpet.Tab.svg
%{_datadir}/kwin/scripts/tab-windows/
%{_userunitdir}/tab-pet.service

%changelog
* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.7-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.6-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.5-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.4-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.3-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.2-1
- See CHANGELOG.md

* Wed Dec 30 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.1-1
- See CHANGELOG.md

* Tue Dec 29 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.27.0-1
- See CHANGELOG.md

* Tue Dec 29 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.26.0-1
- What Tab does comes out of what it feels, who comes by, what stands around and what your hand does

* Tue Dec 29 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.25.0-1
- An entrance and a hello, starts with the session if wanted, the kite comes back, climbs only on what one can see

* Sat Dec 26 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.24.0-1
- A wallpaper in the booklet for every outfit, season and feast, and all of them alive

* Fri Dec 25 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.23.3-1
- HA HA HA again, a white flag that is white, nothing to be seen under the clothes, and Tab goes after what you move

* Thu Dec 24 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.23.2-1
- More rockets than presents on New Year's Eve, and one at midnight for certain

* Thu Dec 24 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.23.1-1
- The gunslinger no longer aims across its own hat, and the centurion and Caesar give their orders without a stretched arm

* Thu Dec 24 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.23.0-1
- The things that Tab has standing around can be touched, carried, thrown and put away, and Quit says goodbye
- A mirror that shows Tab as it is, twenty puzzles, and nothing slides at the side of the screen any more
- Seven new outfits from the forum to Wall Street, mishaps with everything that stands around, feelings in the hand, and a top of the screen

* Wed Dec 23 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.22.0-1
- A character of its own, a kite, a letter and a puzzle, and stories that lead to one another

* Wed Dec 23 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.21.1-1
- Don't remember anything, and a more exact PRIVACY.md

* Tue Dec 22 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.21.0-1
- Things that Tab keeps itself busy with, trust apart from friendship, and greetings that fit the time one was away

* Tue Dec 22 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.20.1-1
- Thrown against the side of the screen, Tab touches it again

* Tue Dec 22 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.20.0-1
- A wallpaper for every outfit, and paper, booklet and outline in the colors of Tab

* Tue Dec 22 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.19.0-1
- Animals, things and outfits drawn again in the style of Tab, and smooth animation throughout

* Tue Dec 22 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.18.1-1
- License changed from GPL-3.0-or-later to EUPL-1.2

* Mon Dec 21 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.18.0-1
- The menu is a printed booklet with a stage, and Normal is no longer nearly still

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.6-1
- The menu card keeps its size and its place, and has a scene for every choice

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.5-1
- Tab becomes the menu

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.4-1
- The cactus is a villain

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.3-1
- A lasso and a tumbleweed that obey the laws of motion
- The scissors play with Tab instead of cutting it

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.2-1
- A bullet, fruit and a beam that stay near Tab
- A white flag made of cloth
- Nothing hangs from the top of the screen, and outfits leave room for everything else

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.1-1
- Boots instead of a slipper that covered the screen

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.17.0-1
- The ball behaves with many windows and is played differently in every outfit, a rope that is one, and nobody appears from nowhere

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.16.0-1
- Animals with joints, clothes that belong to the sheet, and smoother movements in all scenes

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.15.0-1
- At least four scenes for every outfit, each with several endings, new pancakes, and a better gunslinger and detective

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.14.0-1
- Outfits with scenes of their own, drawing on Tab, and nothing is left on the screen

* Sun Dec 20 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.13.0-1
- Scenes go on in the hand, one window for everything, a barber, presents, a crab party and hay fever

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.12.0-1
- Origami animals, games, a paper chain, a swing, a tent, seasons, and it gets to know its user

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.11.0-1
- A paper plane that flies, and windows behind others

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.10.0-1
- Stays on the screen, climbs more windows, throws things away, sunglasses, a better boat

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.9.1-1
- Landings depend on height and angle, and the paper clip is followed to other windows

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.9.0-1
- Can be thrown, is startled in its sleep, and stays on the screen

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.8.1-1
- No dust in the air

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.8.0-1
- Real falls, more ways to climb and to play

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.7.1-1
- The balloon is rare

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.7.0-1
- Finds its way over windows

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.6.2-1
- Builds without sound

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.6.1-1
- Starts in its box on Linux 7.1 and newer

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.6.0-1
- Parkour, a game, lasting activities, and a box for start.sh

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.5.2-1
- Shows version and state in the menu

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.5.1-1
- Notices windows

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.5.0-1
- Stands on floating panels, and gets around more

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.4.2-1
- Adds start.sh, for use without a package

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.4.1-1
- Repairs a way around the Wayland filter

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.4.0-1
- Third security release

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.3.0-1
- Second security release

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.2.0-1
- Security release

* Sat Dec 19 2026 Tab desktop pet contributors <tab-pet@localhost> - 0.1.1-1
- First Fedora package
