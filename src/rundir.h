// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <string>

// The folder for our sockets in the runtime folder of this session, open to this user only.
// Returns an empty string, or the reason for the failure.
std::string privateRunDir(std::string *dir);
