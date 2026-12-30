// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "bus.h"
#include "events.h"
#include "feed.h"
#include "login.h"
#include "pet.h"
#include "rundir.h"
#include "sandbox.h"
#include "settings.h"
#include "sound.h"
#include "wayland.h"

#include <QApplication>
#include <QCommandLineParser>
#include <QDBusConnection>
#include <QDBusMessage>
#include <QMessageBox>
#include <QFile>
#include <QSocketNotifier>
#include <QStandardPaths>
#include <algorithm>
#include <array>
#include <csignal>
#include <cstdio>
#include <ctime>
#include <cstring>
#include <fcntl.h>
#include <string_view>
#include <sys/prctl.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <vector>
#include <unistd.h>

extern char **environ;

namespace
{
// A terminal may hold names, keys and tokens in its environment. Tab keeps what it needs and wipes the rest, also from
// the memory where the kernel has put it.
void keepNeededEnvironment()
{
    static const std::array<std::string_view, 14> needed = {
        "HOME", "LANG", "LC_ALL", "LC_CTYPE", "TZ", "XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "WAYLAND_DISPLAY", "DBUS_SESSION_BUS_ADDRESS",
        "DBUS_SYSTEM_BUS_ADDRESS", "XCURSOR_THEME", "XCURSOR_SIZE", "TAB_BOX", "TAB_PLACE",
    };
    size_t kept = 0;
    for (char **e = environ; *e; ++e) {
        const std::string_view all(*e), name = all.substr(0, all.find('='));
        if (std::find(needed.begin(), needed.end(), name) != needed.end())
            environ[kept++] = *e;
        else
            explicit_bzero(*e, all.size());
    }
    environ[kept] = nullptr;
}

constexpr int Refused = 78; // EX_CONFIG: systemd does not try again

int stopPipe[2] = {-1, -1};

// Logging out or stopping the service ends Tab the same way as the menu does, so its place is remembered.
void quitOnSignals(QApplication *app)
{
    if (pipe2(stopPipe, O_CLOEXEC) != 0)
        return;
    auto *n = new QSocketNotifier(stopPipe[0], QSocketNotifier::Read, app);
    QObject::connect(n, &QSocketNotifier::activated, app, &QCoreApplication::quit);
    struct sigaction sa = {};
    sa.sa_handler = [](int) {
        const char c = 1;
        [[maybe_unused]] const ssize_t n = write(stopPipe[1], &c, 1);
    };
    sigaction(SIGTERM, &sa, nullptr);
    sigaction(SIGINT, &sa, nullptr);
    sigaction(SIGHUP, &sa, nullptr);
}

bool confined = false;

// Tab never runs with weaker protection than its documents promise. It says why and stops. The window that tells is
// confined like Tab itself. If not even that works, the reason goes to standard error only.
int refuse(const std::string &reason, int &argc, char **argv)
{
    std::fprintf(stderr, "Tab did not start, because it could not be isolated.\n%s\n", reason.c_str());
    std::unique_ptr<QApplication> own;
    if (!qApp) {
        if (!qEnvironmentVariableIsSet("WAYLAND_DISPLAY"))
            return Refused;
        const std::string display = qgetenv("WAYLAND_DISPLAY").toStdString(), run = qgetenv("XDG_RUNTIME_DIR").toStdString();
        if (!confined && !Sandbox::enter(Sandbox::Role::Window, {display[0] == '/' ? display : run + "/" + display}).empty())
            return Refused;
        own = std::make_unique<QApplication>(argc, argv);
        if (!Sandbox::closeDoor(Sandbox::Role::Window).empty())
            return Refused;
    }
    QMessageBox::critical(nullptr, QStringLiteral("Tab"),
                          QCoreApplication::translate("main", "Tab did not start, because it could not be isolated from the rest of the system.\n\n%1")
                              .arg(QString::fromStdString(reason)));
    return Refused;
}

// Tab closes its own door, so it can not start anything again, not even itself. This small parent can: it reads nothing,
// talks to nobody, and looks only at how Tab ended. It allows few restarts in a short time, so that they can not be used
// to try something again and again. Returns -1 in the child, which goes on to become Tab.
int supervise(bool *again)
{
    constexpr time_t Window = 600;
    std::array<time_t, 5> restarts;
    restarts.fill(-Window - 1);
    size_t next = 0;
    sigset_t watched, before;
    sigemptyset(&watched);
    for (const int s : {SIGCHLD, SIGTERM, SIGINT, SIGHUP})
        sigaddset(&watched, s);
    sigprocmask(SIG_BLOCK, &watched, &before);
    while (true) {
        const pid_t parent = getpid();
        const pid_t child = fork();
        if (child < 0)
            return 1;
        if (child == 0) {
            sigprocmask(SIG_SETMASK, &before, nullptr);
            prctl(PR_SET_PDEATHSIG, SIGTERM);
            if (getppid() != parent)
                _exit(1);
            return -1;
        }
        int status = 0;
        bool stopping = false;
        while (waitpid(child, &status, WNOHANG) != child) {
            const int s = sigwaitinfo(&watched, nullptr);
            if (s == SIGTERM || s == SIGINT || s == SIGHUP) {
                stopping = true;
                kill(child, SIGTERM);
            }
        }
        const int code = WIFEXITED(status) ? WEXITSTATUS(status) : 128 + WTERMSIG(status);
        if (code != Pet::StartAgain || stopping)
            return code;
        timespec now{};
        clock_gettime(CLOCK_BOOTTIME, &now);
        if (now.tv_sec - restarts[next] <= Window) {
            std::fputs("Tab asked to be started again too often, so it stays closed.\n", stderr);
            return Refused;
        }
        *again = true;
        restarts[next] = now.tv_sec;
        next = (next + 1) % restarts.size();
    }
}

// How it is to be started. All of these come from an entry that Tab has made itself, or from start.sh.
struct Begins {
    bool login = false; // with the session, whose desktop may not be there yet
    int windows = -1; // 1 with them, 0 without, -1 as it is set in the menu
};
// false: this is something else.
bool readBegins(int argc, char **argv, Begins *b)
{
    for (int i = 1; i < argc; ++i) {
        const std::string_view a = argv[i];
        if (a == "--login")
            b->login = true;
        else if (a == "--windows")
            b->windows = 1;
        else if (a == "--no-windows")
            b->windows = 0;
        else
            return false;
    }
    return true;
}

int commandLine(int argc, char **argv)
{
    QCoreApplication app(argc, argv);
    QCommandLineParser cli;
    cli.setApplicationDescription(QCoreApplication::translate("main", "A small paper friend for your Plasma desktop."));
    cli.addHelpOption();
    cli.addVersionOption();
    const QCommandLineOption reactTo(QStringLiteral("react"),
                                     QCoreApplication::translate("main", "Ask the running Tab for a reaction: done, fail, hello, love or look."), QStringLiteral("name"));
    cli.addOption(reactTo);
    cli.addOption({QStringLiteral("login"), QCoreApplication::translate("main", "Start Tab and let the desktop appear first.")});
    cli.addOption({QStringLiteral("windows"), QCoreApplication::translate("main", "Start Tab with \"Climb windows\" on, until you change it in the menu.")});
    cli.addOption({QStringLiteral("no-windows"), QCoreApplication::translate("main", "Start Tab with \"Climb windows\" off, until you change it in the menu.")});
    cli.process(app);
    if (!cli.isSet(reactTo))
        cli.showHelp(1);
    QDBusMessage m = QDBusMessage::createMethodCall(QLatin1String(Feed::Service), QLatin1String(Feed::Path), QLatin1String(Feed::Service), QStringLiteral("React"));
    m.setAutoStartService(false);
    m.setArguments({cli.value(reactTo)});
    if (QDBusConnection::sessionBus().call(m, QDBus::Block, 1000).type() != QDBusMessage::ErrorMessage)
        return 0;
    std::fputs("Tab is not running.\n", stderr);
    return 1;
}

// Where this program is.
std::string ownPath()
{
    char path[1025];
    const ssize_t n = readlink("/proc/self/exe", path, sizeof(path));
    return n > 0 && n < static_cast<ssize_t>(sizeof(path)) ? std::string(path, static_cast<size_t>(n)) : std::string();
}

// The folder of the settings, the way one writes it: without the name of the user. In the box Tab does not know where that is
// outside, so start.sh tells it.
QString shownPlace(const QString &dir)
{
    if (qEnvironmentVariableIsSet("TAB_BOX"))
        return qEnvironmentVariable("TAB_PLACE");
    const QString home = qEnvironmentVariable("HOME") + QLatin1Char('/');
    return home.size() > 1 && dir.startsWith(home) ? QStringLiteral("~/") + dir.mid(home.size()) : dir;
}
}

int main(int argc, char **argv)
{
    keepNeededEnvironment();
    Sandbox::closeFrom(3);
    Sandbox::closeMemory();
    // Private by default: anything we create is readable by this user only.
    umask(0077);
    // Run the animation code without generating machine code, so no memory is ever writable and executable.
    qputenv("QV4_FORCE_INTERPRETER", "1");
    // Collect garbage in one go. The incremental collector of Qt 6.10 crashes with suspended generators.
    qputenv("QV4_GC_TIMELIMIT", "0");
    // Use the plain built-in look. Desktop theme plugins would load far more code into this process.
    qputenv("QT_QPA_PLATFORMTHEME", "generic");
    qunsetenv("QT_STYLE_OVERRIDE");
    qputenv("QT_NO_XDG_DESKTOP_PORTAL", "1");
    qputenv("QT_WAYLAND_DISABLE_WINDOWDECORATION", "1");
    // Messages go to standard error, which systemd collects, and not through a socket to the log.
    qputenv("QT_FORCE_STDERR_LOGGING", "1");
    // Wayland only: on X11 every program can watch the keyboard and the screen. No extra plugins either.
    qputenv("QT_QPA_PLATFORM", "wayland");
    for (const char *name : {"DISPLAY", "QT_QPA_GENERIC_PLUGINS", "QT_QPA_PLATFORM_PLUGIN_PATH", "QT_PLUGIN_PATH", "QT_IM_MODULE", "QT_IM_MODULES"})
        qunsetenv(name);

    QCoreApplication::setApplicationName(QStringLiteral("tab-pet"));
    QCoreApplication::setApplicationVersion(QStringLiteral(TAB_VERSION));
    QGuiApplication::setApplicationDisplayName(QStringLiteral("Tab"));
    QGuiApplication::setDesktopFileName(QStringLiteral("org.tabpet.Tab"));
    QApplication::setStyle(QStringLiteral("Fusion"));

    Begins begins;
    if (!readBegins(argc, argv, &begins)) {
        // No need for the proxy: this only sends one message.
        const std::string bus = Bus::socketOf(qgetenv("DBUS_SESSION_BUS_ADDRESS").toStdString());
        if (const std::string error = Sandbox::enter(Sandbox::Role::Filter, {bus}); !error.empty()) {
            std::fprintf(stderr, "Not isolated, so not running.\n%s\n", error.c_str());
            return Refused;
        }
        return commandLine(argc, argv);
    }

    // Nothing of that is for Qt.
    argc = 1;
    argv[1] = nullptr;

    Login login;
    if (Bus::inBox())
        login.openInBox();
    bool again = false;
    if (const int code = supervise(&again); code >= 0)
        return code;

    const QString config = QStandardPaths::writableLocation(QStandardPaths::GenericConfigLocation), dir = config + QStringLiteral("/tab-pet");
    const std::string folder = QFile::encodeName(dir).toStdString();
    // The only thing read before Tab is confined. See settings.h for what it accepts.
    Settings settings;
    if (const std::string error = settings.open(folder); !error.empty())
        return refuse(error, argc, argv);

    if (!Bus::inBox())
        login.startHelper(QFile::encodeName(config).toStdString() + "/autostart", ownPath());
    // 1. The helpers, and a filtered connection to the compositor, while that is still possible.
    const int soundPipe = settings.flag("sound") ? Sound::startHelper() : -1;
    if (const std::string error = Bus::startProxy(); !error.empty())
        return refuse(error, argc, argv);
    if (const std::string error = Wayland::enterContext(); !error.empty())
        return refuse(error, argc, argv);
    // 2. Files, programs and the network.
    std::vector<std::string> sockets(1);
    if (const std::string error = privateRunDir(&sockets[0]); !error.empty())
        return refuse(error, argc, argv);
    // In the box the filtered buses are not in that folder.
    if (Bus::inBox()) {
        for (const char *bus : {"DBUS_SESSION_BUS_ADDRESS", "DBUS_SYSTEM_BUS_ADDRESS"})
            sockets.push_back(Bus::socketOf(qgetenv(bus).toStdString()));
    }
    if (const std::string error = Sandbox::enter(Sandbox::Role::Window, sockets); !error.empty())
        return refuse(error, argc, argv);
    confined = true;

    // 3. The connections Tab lives with: the compositor, and both buses through the proxy.
    QApplication app(argc, argv);
    QGuiApplication::setQuitOnLastWindowClosed(false);
    quitOnSignals(&app);
    Feed feed;
    if (!feed.start()) {
        std::fprintf(stderr, "%s.\n", qPrintable(feed.error()));
        return 1;
    }
    // Whatever is said about the bus: this is what an unfiltered one would show.
    if (!feed.busIsFiltered())
        return refuse("The session bus is not filtered", argc, argv);
    Pet pet(&settings, &feed, soundPipe);
    pet.setPlace(shownPlace(dir));
    pet.setLogin(&login);
    pet.setBegins(!again, begins.login, begins.windows);
    Events events;
    QObject::connect(&feed, &Feed::desktopChanged, &pet, &Pet::setDesktop);
    QObject::connect(&feed, &Feed::reactionAsked, &pet, &Pet::react);
    QObject::connect(&events, &Events::changed, &pet, &Pet::desktopEvent);
    events.start();

    // 4. No further connection, no more code, and no terminal, before any input is handled.
    Wayland::leaveDoor();
    Sandbox::leaveTerminal(false);
    if (const std::string error = Sandbox::closeDoor(Sandbox::Role::Window); !error.empty())
        return refuse(error, argc, argv);
    if (!pet.start())
        return 1;
    return app.exec();
}
