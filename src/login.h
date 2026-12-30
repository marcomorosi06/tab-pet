// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <string>

// Whether Tab starts with the session. Tab itself can not write anywhere but in its settings, and that stays so. It can only
// send one digit through a pipe. Somebody else at the other end, who knows nothing but these three digits, keeps one file for
// it, always with the same text: start.sh outside of the box, and without the box a helper that can open only that one folder.
class Login
{
public:
    enum Choice { Off = 0, Alone = 1, WithWindows = 2 };
    static constexpr const char *File = "org.tabpet.Tab.desktop";

    // In the box, before anything else: both ends are files there. The first process holds them as long as Tab lives.
    void openInBox();
    // Without the box. folder: where the session looks for what it has to start. program: what to put there.
    void startHelper(const std::string &folder, const std::string &program);
    ~Login();
    Login() = default;
    Login(const Login &) = delete;
    Login &operator=(const Login &) = delete;

    bool possible() const { return m_ask >= 0 && m_said >= 0; }
    // What is in the file now, as the other end says.
    Choice now() const;
    void ask(Choice c);

    // The file. Empty if the path has something in it that would have to be escaped.
    static std::string text(const std::string &program, Choice c);
    // What such a file does.
    static Choice read(const std::string &text);

private:
    int m_ask = -1, m_said = -1;
};
