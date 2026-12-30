// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <map>
#include <string>
#include <string_view>

// The settings file is the one thing Tab can write, and it is read before Tab is confined. So a Tab under somebody
// else's control could leave anything in it. This reader knows 15 keys with fixed kinds of values, and nothing else:
// no types, no escapes, no includes. Lines it does not know, and values out of range, count as not there.
class Settings
{
public:
    static constexpr size_t MaxDrawing = 12 * 1024;
    static constexpr size_t MaxBytes = 16 * 1024;

    Settings() = default;
    Settings(const Settings &) = delete;
    Settings &operator=(const Settings &) = delete;
    ~Settings();
    // Creates the folder if needed, makes it private, and reads the file once. The file stays
    // open, so that Tab can change it later without the right to create or open any file. Returns "", or the reason for
    // the failure.
    std::string open(const std::string &folder);
    void parse(std::string_view text);

    bool has(const char *key) const { return m_values.contains(key); }
    bool flag(const char *key) const { return text(key) == "true"; }
    double number(const char *key) const;
    std::string text(const char *key) const;

    // Ignores what it would not accept from the file.
    void set(const char *key, const std::string &value);
    void set(const char *key, double value);
    void set(const char *key, bool value) { set(key, std::string(value ? "true" : "false")); }
    void set(const char *key, const char *value) = delete;

private:
    // With "forgetful" on, only what is chosen in the menu gets into the file.
    void save();
    int m_file = -1;
    std::string m_written; // what is in the file
    std::map<std::string, std::string, std::less<>> m_values;
};
