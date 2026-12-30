// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "sound.h"
#include "sandbox.h"

#include <algorithm>
#include <cerrno>
#include <cmath>
#include <csignal>
#include <fcntl.h>
#include <poll.h>
#include <random>
#include <string>
#include <unistd.h>

#ifdef TAB_SOUND
#include <pulse/pulseaudio.h>
#endif

namespace
{
constexpr double Pi = 3.14159265358979323846;
constexpr double Rate = Sound::Rate;

double noise()
{
    static thread_local std::minstd_rand gen{std::random_device{}()};
    return std::uniform_real_distribution<double>(-1, 1)(gen);
}

void need(std::vector<float> &out, double seconds)
{
    const size_t n = static_cast<size_t>(seconds * Rate);
    if (out.size() < n)
        out.resize(n, 0.f);
}

// A breath of filtered noise with a slow start and a soft tail.
void brush(std::vector<float> &out, double at, double d, double f1, double f2, double g, double attack)
{
    need(out, at + d * 1.8);
    const size_t from = static_cast<size_t>(at * Rate);
    const size_t n = static_cast<size_t>(d * 1.8 * Rate);
    double brown = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (size_t i = 0; i < n && from + i < out.size(); ++i) {
        const double t = i / Rate;
        brown = brown * 0.86 + noise() * 0.14;
        const double x = brown * 3;
        const double w = 2 * Pi * (f1 + (f2 - f1) * std::min(1.0, t / d)) / Rate;
        const double alpha = std::sin(w); // band-pass, Q = 0.5
        const double a0 = 1 + alpha;
        const double y = (alpha * x - alpha * x2 + 2 * std::cos(w) * y1 - (1 - alpha) * y2) / a0;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        const double up = d * attack;
        const double env = t < up ? t / up : std::exp(-(t - up) / (d * 0.22));
        out[from + i] += static_cast<float>(y * g * env);
    }
}

// A fingertip on a stack of paper.
void thump(std::vector<float> &out, double g)
{
    need(out, 0.3);
    double phase = 0;
    for (size_t i = 0; i < static_cast<size_t>(0.3 * Rate); ++i) {
        const double t = i / Rate;
        phase += 2 * Pi * 170 * std::pow(95.0 / 170.0, std::min(1.0, t / 0.09)) / Rate;
        const double env = t < 0.012 ? t / 0.012 : std::exp(-(t - 0.012) / 0.035);
        out[i] += static_cast<float>(std::sin(phase) * g * env);
    }
}

// Everything passes a low-pass filter, so nothing is sharp. The end is faded to silence.
void finish(std::vector<float> &out)
{
    const double a = 1 - std::exp(-2 * Pi * 1500 / Rate);
    double y1 = 0, y2 = 0;
    const size_t fade = std::min<size_t>(out.size(), 600);
    for (size_t i = 0; i < out.size(); ++i) {
        y1 += a * (out[i] * 1.5 - y1);
        y2 += a * (y1 - y2);
        const size_t left = out.size() - i;
        out[i] = static_cast<float>(left < fade ? y2 * left / fade : y2);
    }
}
}

std::vector<float> Sound::render(int id)
{
    std::vector<float> o;
    const std::string name = id >= 0 && id < static_cast<int>(std::size(Names)) ? Names[id] : "";
    if (name.empty())
        return o;
    if (name == "pat") {
        thump(o, 0.1);
        brush(o, 0, 0.07, 600, 400, 0.06, 0.2);
    } else if (name == "step1") {
        brush(o, 0, 0.07, 420, 300, 0.075, 0.25);
    } else if (name == "step2") {
        brush(o, 0, 0.07, 340, 250, 0.075, 0.25);
    } else if (name == "fold") {
        brush(o, 0, 0.26, 500, 1000, 0.09, 0.6);
    } else if (name == "crush") {
        for (int i = 0; i < 4; ++i)
            brush(o, i * 0.045 + std::abs(noise()) * 0.02, 0.08, 800 + noise() * 300, 600, 0.07, 0.25);
    } else if (name == "glide") {
        brush(o, 0, 0.5, 350, 550, 0.04, 0.5);
    }
    finish(o);
    return o;
}

#ifdef TAB_SOUND
namespace
{
struct Voice {
    std::vector<float> data;
    size_t at;
    float gain;
};

// One connection to the audio server for as long as the helper lives, and a stream only while something is audible.
struct Player {
    pa_mainloop *loop = nullptr;
    pa_mainloop_api *api = nullptr;
    pa_context *context = nullptr;
    pa_stream *stream = nullptr;
    std::vector<Voice> voices;
    size_t silent = 0;

    void stop()
    {
        if (!stream)
            return;
        pa_stream_set_write_callback(stream, nullptr, nullptr);
        pa_stream_disconnect(stream);
        pa_stream_unref(stream);
        stream = nullptr;
    }

    void start()
    {
        silent = 0;
        if (stream)
            return;
        pa_sample_spec spec{};
        spec.format = PA_SAMPLE_FLOAT32NE;
        spec.rate = Sound::Rate;
        spec.channels = 1;
        pa_buffer_attr attr{};
        attr.maxlength = attr.prebuf = attr.minreq = attr.fragsize = static_cast<uint32_t>(-1);
        attr.tlength = static_cast<uint32_t>(Sound::Rate * 0.04 * sizeof(float));
        stream = pa_stream_new(context, "Paper sounds", &spec, nullptr);
        if (!stream)
            return;
        pa_stream_set_write_callback(
            stream,
            [](pa_stream *, size_t bytes, void *self) {
                static_cast<Player *>(self)->fill(bytes);
            },
            this);
        if (pa_stream_connect_playback(stream, nullptr, &attr, PA_STREAM_ADJUST_LATENCY, nullptr, nullptr) < 0)
            stop();
    }

    void fill(size_t bytes)
    {
        std::vector<float> mix(bytes / sizeof(float), 0.f);
        silent = voices.empty() ? silent + mix.size() : 0;
        for (Voice &v : voices) {
            for (size_t i = 0; i < mix.size() && v.at < v.data.size(); ++i)
                mix[i] += v.data[v.at++] * v.gain;
        }
        std::erase_if(voices, [](const Voice &v) {
            return v.at >= v.data.size();
        });
        for (float &x : mix)
            x = std::clamp(x, -0.8f, 0.8f);
        pa_stream_write(stream, mix.data(), mix.size() * sizeof(float), nullptr, 0, PA_SEEK_RELATIVE);
    }

    // Takes one request from the pipe. Returns false when Tab is gone.
    bool take(int fd)
    {
        unsigned char m[2];
        const ssize_t n = read(fd, m, sizeof(m));
        if (n < 0)
            return errno == EINTR || errno == EAGAIN;
        if (n != sizeof(m))
            return false;
        std::vector<float> data = Sound::render(m[0]);
        if (!data.empty() && voices.size() < 8) {
            voices.push_back({std::move(data), 0, m[1] / 255.f});
            start();
        }
        return true;
    }
};

[[noreturn]] void helper(int fd)
{
    setsid();
    Sandbox::leaveTerminal(true);
    if (!Sandbox::keepOnly({fd}))
        _exit(1);
    fd = 3;
    const char *run = getenv("XDG_RUNTIME_DIR");
    // The sound server of this session only; never start one and never use one on another computer.
    const std::string socket = std::string(run ? run : "") + "/pulse/native", server = "unix:" + socket;
    // The server may still be starting when the session does, and only a socket that exists can be allowed.
    for (int i = 0; i < 30 && access(socket.c_str(), F_OK) != 0; ++i) {
        pollfd wait{fd, 0, 0};
        if (poll(&wait, 1, 1000) > 0)
            _exit(0); // Tab is gone
    }
    if (!Sandbox::enter(Sandbox::Role::Sound, {socket}).empty())
        _exit(1);
    Player p;
    p.loop = pa_mainloop_new();
    p.api = p.loop ? pa_mainloop_get_api(p.loop) : nullptr;
    for (int i = 0; p.api && i < 30 && !p.context; ++i) {
        // Said here, so that the library does not go looking for it, and tells the sound server no more than this.
        pa_proplist *about = pa_proplist_new();
        for (const auto &[key, value] : {std::pair(PA_PROP_APPLICATION_PROCESS_BINARY, "tab-pet"), std::pair(PA_PROP_APPLICATION_PROCESS_USER, "tab"),
                                         std::pair(PA_PROP_APPLICATION_PROCESS_HOST, "tab"), std::pair(PA_PROP_APPLICATION_ID, "org.tabpet.Tab")})
            pa_proplist_sets(about, key, value);
        p.context = pa_context_new_with_proplist(p.api, "Tab", about);
        pa_proplist_free(about);
        pa_context_connect(p.context, server.c_str(), PA_CONTEXT_NOAUTOSPAWN, nullptr);
        pa_context_state_t state;
        while ((state = pa_context_get_state(p.context)) != PA_CONTEXT_READY && PA_CONTEXT_IS_GOOD(state))
            pa_mainloop_iterate(p.loop, 1, nullptr);
        if (state == PA_CONTEXT_READY)
            break;
        pa_context_unref(p.context);
        p.context = nullptr;
        pollfd wait{fd, 0, 0};
        if (poll(&wait, 1, 1000) > 0)
            _exit(0); // Tab is gone
    }
    if (!p.context || !Sandbox::closeDoor(Sandbox::Role::Sound).empty())
        _exit(1);

    struct Link {
        Player *player;
        bool alive;
    } link{&p, true};
    p.api->io_new(
        p.api, fd, static_cast<pa_io_event_flags_t>(PA_IO_EVENT_INPUT | PA_IO_EVENT_HANGUP),
        [](pa_mainloop_api *, pa_io_event *, int from, pa_io_event_flags_t, void *data) {
            auto *l = static_cast<Link *>(data);
            l->alive = l->player->take(from);
        },
        &link);
    while (link.alive && pa_context_get_state(p.context) == PA_CONTEXT_READY && pa_mainloop_iterate(p.loop, 1, nullptr) >= 0) {
        // Close the stream after two seconds of silence, so nothing keeps the sound card awake.
        if (p.stream && (p.silent > 2 * Sound::Rate || !PA_STREAM_IS_GOOD(pa_stream_get_state(p.stream))))
            p.stop();
    }
    _exit(0);
}
}
#endif

int Sound::startHelper()
{
#ifdef TAB_SOUND
    int fds[2];
    if (pipe2(fds, O_CLOEXEC) != 0)
        return -1;
    const pid_t pid = fork();
    if (pid == 0) {
        close(fds[1]);
        signal(SIGPIPE, SIG_IGN);
        helper(fds[0]);
    }
    close(fds[0]);
    if (pid < 0) {
        close(fds[1]);
        return -1;
    }
    // A full or broken pipe loses a sound; it must never stop Tab.
    fcntl(fds[1], F_SETFL, O_NONBLOCK);
    signal(SIGPIPE, SIG_IGN);
    return fds[1];
#else
    return -1;
#endif
}

Sound::Sound(int pipe, QObject *parent)
    : QObject(parent)
    , m_pipe(pipe)
{
}

void Sound::endHelper()
{
    if (m_pipe >= 0)
        close(m_pipe);
    m_pipe = -1;
}

void Sound::play(const QString &name, double level)
{
    if (!m_enabled || m_pipe < 0)
        return;
    for (size_t i = 0; i < std::size(Names); ++i) {
        if (name == QLatin1String(Names[i])) {
            const unsigned char m[2] = {static_cast<unsigned char>(i), static_cast<unsigned char>(std::clamp(level, 0.0, 1.0) * 255)};
            [[maybe_unused]] const ssize_t n = write(m_pipe, m, sizeof(m));
            return;
        }
    }
}
