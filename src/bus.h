// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <string>

namespace Bus
{
// Starts xdg-dbus-proxy with the short list of things Tab may say, and points this process at it.
// The proxy ends when this process does. Returns an empty string, or the reason for the failure.
std::string startProxy();
// Whether start.sh has put a box around Tab.
bool inBox();
// The path in an address like unix:path=/run/user/1000/bus, or nothing for other kinds of address.
std::string socketOf(const std::string &address);
}
