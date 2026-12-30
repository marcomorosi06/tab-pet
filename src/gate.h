// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once

// Stands between Tab and the compositor, in a process of its own. Tab sees only the Wayland interfaces on a short list.
// The rest is never mentioned to it, and asking for it anyway ends the connection.
namespace Gate
{
// Passes messages on until one side closes or breaks the rules.
void run(int client, int compositor);
}
