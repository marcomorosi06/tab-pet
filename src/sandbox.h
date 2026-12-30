// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <initializer_list>
#include <string>
#include <vector>

// The process gives up what it never needs. Nothing here can be undone, and nothing is optional:
// every function that returns text returns an empty string, or the reason why Tab must not run.
namespace Sandbox
{
enum class Role {
    Window, // may read fonts, cursors and the like
    Sound, // may read the settings of the sound system
    Filter, // only passes data on
};

// Before any connection is opened and any thread exists. Nothing stays writable except what is already open.
// sockets: the only ones, or folders with them, that it can connect to (enforced since Linux 7.1).
std::string enter(Role role, const std::vector<std::string> &sockets = {});
// After the last connection is open and the last library is loaded: from here on there is a short list of
// allowed system calls, without new connections, new code or anything the kernel may add later.
std::string closeDoor(Role role);
// For xdg-dbus-proxy, between fork and exec. It may create sockets in socketDir, and start the program once: only
// through the pointer that this function leaves in *program, which is lost when the program starts.
std::string enterProxy(const std::string &socketDir, const std::vector<std::string> &sockets, const char **program);

// For a helper that keeps one file: it can open, change and remove files in this folder, wait, and nothing else.
std::string onlyFolder(const std::string &folder);

// Other processes of the same user can not read our memory any more. Starting a program undoes this.
void closeMemory();
// Closes every descriptor from this number on. 3 leaves the standard streams.
void closeFrom(unsigned first);
// For a helper: keeps these as 3, 4 and so on, next to the standard streams, and closes the rest.
bool keepOnly(std::initializer_list<int> fds);
// Points the standard streams to nowhere: all of them, or only those that are a terminal.
void leaveTerminal(bool all);
}
