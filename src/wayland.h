// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <string>

// Without this, every program on a Plasma desktop can ask the compositor for simulated input, screen capture, the
// list of windows and the clipboard. A security context tells the compositor to treat a program as restricted. What it
// still offers then depends on its version, so a filter in a process of its own lets only a short list through.
namespace Wayland
{
// Opens a restricted and filtered connection to the compositor, which the next wl_display_connect uses.
// Returns an empty string, or the reason for the failure.
std::string enterContext();
// Nobody can come in that way any more. The connections that exist stay.
void leaveDoor();
}
