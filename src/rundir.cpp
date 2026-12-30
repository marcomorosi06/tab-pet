// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "rundir.h"

#include <cerrno>
#include <cstdlib>
#include <sys/stat.h>
#include <unistd.h>

std::string privateRunDir(std::string *dir)
{
    const char *run = getenv("XDG_RUNTIME_DIR");
    if (!run || run[0] != '/')
        return "XDG_RUNTIME_DIR is not set";
    *dir = std::string(run) + "/tab-pet";
    if (mkdir(dir->c_str(), 0700) != 0 && errno != EEXIST)
        return "The folder for the sockets of Tab could not be created";
    struct stat st = {};
    if (lstat(dir->c_str(), &st) != 0 || !S_ISDIR(st.st_mode) || st.st_uid != getuid() || (st.st_mode & 0077) != 0)
        return "The folder for the sockets of Tab is not private";
    return {};
}
