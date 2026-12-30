// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#pragma once
#include <QObject>
#include <vector>

// Soft paper sounds, computed on the fly by a small helper process.
// The helper exists only while sounds are on. It is the only part that talks to the audio server, over one connection,
// and it accepts two bytes per sound from Tab and nothing else.
class Sound : public QObject
{
    Q_OBJECT
public:
    static constexpr int Rate = 44100;
    static constexpr const char *Names[] = {"pat", "step1", "step2", "fold", "crush", "glide"};

    // Call before anything else: the helper must not inherit open connections. Returns the pipe to it, or -1.
    static int startHelper();
    static std::vector<float> render(int id);

    explicit Sound(int pipe, QObject *parent = nullptr);
    bool hasHelper() const { return m_pipe >= 0; }
    void setEnabled(bool on) { m_enabled = on; }
    void endHelper();
    void play(const QString &name, double level);

private:
    int m_pipe;
    bool m_enabled = false;
};
