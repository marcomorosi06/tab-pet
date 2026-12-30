// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "settings.h"

#include <charconv>
#include <cerrno>
#include <cmath>
#include <cstring>
#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

namespace
{
constexpr const char *File = "tab-pet.conf";

enum Kind { Flag, Number, Word, Drawing };
constexpr std::string_view Activities = " still quiet normal lively ";
constexpr std::string_view Outfits = " season none cowboy bow grandpa grandma coder wizard pirate astronaut hero chef detective ninja economist professor centurion caesar socrates zeus pharaoh ";
constexpr struct {
    const char *key;
    const char *initial;
    Kind kind;
    double lowest, highest;
    std::string_view words = {};
    bool personal = false; // no choice in the menu, and not kept while "forgetful" is on
} Known[] = {
    {"sound", "false", Flag, 0, 0},
    {"windows", "true", Flag, 0, 0},
    {"reactions", "false", Flag, 0, 0},
    {"floating", "false", Flag, 0, 0},
    {"activity", "normal", Word, 0, 0, Activities},
    {"size", "0.6", Number, 0.4, 1.5},
    {"place", "-1", Number, -1, 1, {}, true},
    {"seasons", "true", Flag, 0, 0},
    {"remember", "true", Flag, 0, 0},
    {"forgetful", "false", Flag, 0, 0},
    {"nature", "", Word, 0, 0, " lazy curious clumsy ", true},
    {"bond", "0", Number, 0, 100, {}, true},
    {"outfit", "season", Word, 0, 0, Outfits},
    {"drawing", "", Drawing, 0, 0, {}, true},
    {"drawn", "true", Flag, 0, 0, {}, true},
};

bool toNumber(std::string_view s, double *out)
{
    const auto [end, error] = std::from_chars(s.data(), s.data() + s.size(), *out);
    return error == std::errc() && end == s.data() + s.size() && std::isfinite(*out);
}

// One of the words, which stand between spaces.
bool isWord(std::string_view words, std::string_view value)
{
    if (value.empty() || value.size() > 16 || value.find(' ') != std::string_view::npos)
        return false;
    return words.find(" " + std::string(value) + " ") != std::string_view::npos;
}

bool isPersonal(std::string_view key)
{
    for (const auto &k : Known) {
        if (key == k.key)
            return k.personal;
    }
    return false;
}

// Lines as letters, digits, hyphens, underscores and dots. What they mean is of interest only once Tab is confined, see
// Canvas::ink().
bool isDrawing(std::string_view value)
{
    return value.size() <= Settings::MaxDrawing
        && value.find_first_not_of("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.") == std::string_view::npos;
}

// The key as this program spells it, or null if the pair is not acceptable.
const char *accepted(std::string_view key, std::string_view value)
{
    for (const auto &k : Known) {
        if (key != k.key)
            continue;
        double n = 0;
        bool ok = false;
        switch (k.kind) {
        case Flag:
            ok = value == "true" || value == "false";
            break;
        case Number:
            ok = value.size() <= 32 && toNumber(value, &n) && n >= k.lowest && n <= k.highest;
            break;
        case Word:
            ok = isWord(k.words, value);
            break;
        case Drawing:
            ok = isDrawing(value);
            break;
        }
        return ok ? k.key : nullptr;
    }
    return nullptr;
}
}

Settings::~Settings()
{
    if (m_file >= 0)
        close(m_file);
}

std::string Settings::open(const std::string &folder)
{
    for (size_t at = folder.find('/', 1); at != std::string::npos; at = folder.find('/', at + 1))
        mkdir(folder.substr(0, at).c_str(), 0700);
    mkdir(folder.c_str(), 0700);
    const int dir = ::open(folder.c_str(), O_RDONLY | O_DIRECTORY | O_CLOEXEC);
    struct stat st = {};
    if (dir < 0 || fstat(dir, &st) != 0 || st.st_uid != geteuid() || fchmod(dir, 0700) != 0) {
        const std::string why = std::strerror(errno);
        if (dir >= 0)
            close(dir);
        return "The settings folder could not be used: " + why;
    }
    // No links, and nothing that could block, like a pipe. Without a usable file Tab runs, but remembers nothing.
    m_file = openat(dir, File, O_RDWR | O_CREAT | O_NOFOLLOW | O_NONBLOCK | O_NOCTTY | O_CLOEXEC, 0600);
    close(dir);
    if (m_file < 0)
        return {};
    if (fstat(m_file, &st) != 0 || !S_ISREG(st.st_mode) || st.st_uid != geteuid() || fchmod(m_file, 0600) != 0) {
        close(m_file);
        m_file = -1;
        return {};
    }
    std::string text(MaxBytes + 1, '\0');
    const ssize_t n = pread(m_file, text.data(), text.size(), 0);
    m_written = text.substr(0, n > 0 ? static_cast<size_t>(n) : 0);
    parse(m_written);
    return {};
}

void Settings::parse(std::string_view text)
{
    m_values.clear();
    if (text.size() > MaxBytes)
        return;
    while (!text.empty()) {
        const size_t end = text.find('\n');
        const std::string_view line = text.substr(0, end);
        text.remove_prefix(end == std::string_view::npos ? text.size() : end + 1);
        const size_t eq = line.find('=');
        if (eq == std::string_view::npos)
            continue;
        if (const char *key = accepted(line.substr(0, eq), line.substr(eq + 1)))
            m_values[key] = std::string(line.substr(eq + 1));
    }
    if (flag("forgetful"))
        std::erase_if(m_values, [](const auto &v) { return isPersonal(v.first); });
}

std::string Settings::text(const char *key) const
{
    if (const auto it = m_values.find(key); it != m_values.end())
        return it->second;
    for (const auto &k : Known) {
        if (std::strcmp(key, k.key) == 0)
            return k.initial;
    }
    return {};
}

double Settings::number(const char *key) const
{
    double n = 0;
    toNumber(text(key), &n);
    return n;
}

void Settings::set(const char *key, const std::string &value)
{
    const char *known = accepted(key, value);
    if (!known || text(known) == value)
        return;
    m_values[known] = value;
    save();
}

void Settings::set(const char *key, double value)
{
    char s[32];
    const auto [end, error] = std::to_chars(s, s + sizeof(s), value);
    if (error == std::errc())
        set(key, std::string(s, end));
}

void Settings::save()
{
    if (m_file < 0)
        return;
    const bool forgetful = flag("forgetful");
    std::string out = "[General]\n";
    for (const auto &[key, value] : m_values) {
        if (!forgetful || !isPersonal(key))
            out += key + "=" + value + "\n";
    }
    // Writing the same again would only change the date of the file.
    if (out == m_written)
        return;
    m_written.clear();
    // One short write. If it is cut off, the reader ignores the broken line.
    if (pwrite(m_file, out.data(), out.size(), 0) == static_cast<ssize_t>(out.size()) && ftruncate(m_file, static_cast<off_t>(out.size())) == 0)
        m_written = out;
}
