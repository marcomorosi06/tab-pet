// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2

// The entry that starts Tab with the session: what is in it, and that whoever writes it writes nothing else.
#include "login.h"

#include <QDir>
#include <QFile>
#include <QTemporaryDir>
#include <QTest>
#include <sys/stat.h>
#include <unistd.h>

class TestLogin : public QObject
{
    Q_OBJECT
    static constexpr const char *Program = "/usr/bin/tab-pet";
    QByteArray contents(const QString &path)
    {
        QFile f(path);
        return f.open(QIODevice::ReadOnly) ? f.readAll() : QByteArray();
    }
    void write(const QString &path, const QByteArray &text)
    {
        QFile f(path);
        QVERIFY(f.open(QIODevice::WriteOnly));
        f.write(text);
    }
    QStringList everything(const QString &folder)
    {
        return QDir(folder).entryList(QDir::AllEntries | QDir::Hidden | QDir::System | QDir::NoDotAndDotDot, QDir::Name);
    }
    // Whether somebody listens. Without Landlock nobody does, and Tab says that it can not be done.
    bool works(Login &l, const QString &file)
    {
        l.ask(Login::Alone);
        const bool there = QTest::qWaitFor([&] { return QFile::exists(file); }, 3000);
        l.ask(Login::Off);
        return there && QTest::qWaitFor([&] { return !QFile::exists(file) && l.now() == Login::Off; }, 3000);
    }

private Q_SLOTS:
    void init() { QTest::failOnWarning(QRegularExpression(QStringLiteral(".*"))); }

    void saysWhatItStarts()
    {
        const std::string alone = Login::text(Program, Login::Alone), with = Login::text(Program, Login::WithWindows);
        QVERIFY(alone.find("\nExec=\"/usr/bin/tab-pet\" --login --no-windows\n") != std::string::npos);
        QVERIFY(with.find("\nExec=\"/usr/bin/tab-pet\" --login --windows\n") != std::string::npos);
        QVERIFY(alone.find("\nOnlyShowIn=KDE;\n") != std::string::npos);
        QVERIFY(Login::text(Program, Login::Off).empty());
        QCOMPARE(Login::read(alone), Login::Alone);
        QCOMPARE(Login::read(with), Login::WithWindows);
        QCOMPARE(Login::read({}), Login::Off);
        // As start.sh writes it.
        QCOMPARE(Login::read("[Desktop Entry]\nExec=\"/home/me/tab/start.sh\" login\n"), Login::Alone);
        QCOMPARE(Login::read("[Desktop Entry]\nExec=\"/home/me/tab/start.sh\" login windows\n"), Login::WithWindows);
        QCOMPARE(Login::read("[Desktop Entry]\nExec=\"/home/me/tab/start.sh\" login windows"), Login::WithWindows);
        // Switched off in System Settings.
        QCOMPARE(Login::read(with + "Hidden=true\n"), Login::Off);
        QCOMPARE(Login::read("Hidden=true\n" + with), Login::Off);
        QCOMPARE(Login::read(with + "Hidden=false\n"), Login::WithWindows);
    }

    // What would have to be escaped in such a file makes no file at all.
    void oddPaths_data()
    {
        QTest::addColumn<QByteArray>("path");
        QTest::addColumn<bool>("good");
        const std::pair<const char *, bool> rows[] = {{"/usr/bin/tab-pet", true}, {"/home/me/my tab/tab-pet", true}, {"/opt/caf\xc3\xa9/tab-pet", true}, {"/a'b/tab-pet", true},
            {"", false}, {"tab-pet", false}, {"/a\"b/tab-pet", false}, {"/a`b`/tab-pet", false}, {"/a$b/tab-pet", false}, {"/a\\b/tab-pet", false}, {"/a%fb/tab-pet", false},
            {"/a\nExec=sh/tab-pet", false}, {"/a\rb/tab-pet", false}, {"/a\tb/tab-pet", false}, {"/a\x7f/tab-pet", false}};
        int n = 0;
        for (const auto &[path, good] : rows)
            QTest::addRow("%d", ++n) << QByteArray(path) << good;
        QTest::addRow("long") << "/" + QByteArray(2000, 'a') << false;
    }
    void oddPaths()
    {
        QFETCH(QByteArray, path);
        QFETCH(bool, good);
        for (const auto c : {Login::Alone, Login::WithWindows}) {
            const QByteArray text = QByteArray::fromStdString(Login::text(path.toStdString(), c));
            QCOMPARE(!text.isEmpty(), good);
            QCOMPARE(int(text.count("Exec=")), good ? 1 : 0);
        }
    }

    // One file comes and goes. Everything else in that folder stays as it was.
    void writesOnlyItsFile()
    {
        QTemporaryDir home;
        const QString folder = home.filePath(QStringLiteral("autostart")), file = folder + QStringLiteral("/org.tabpet.Tab.desktop"), other = folder + QStringLiteral("/other.desktop");
        QVERIFY(QDir().mkpath(folder));
        write(other, "[Desktop Entry]\nExec=other\n");
        write(home.filePath(QStringLiteral("secret")), "nothing to see here");
        Login l;
        QVERIFY(!l.possible());
        l.startHelper(folder.toStdString(), Program);
        QVERIFY(l.possible());
        if (!works(l, file))
            QSKIP("This kernel has no Landlock, so nobody writes anything.");
        const std::pair<Login::Choice, const char *> steps[] = {{Login::Alone, "--no-windows\n"}, {Login::WithWindows, "--windows\n"}, {Login::Alone, "--no-windows\n"}};
        for (const auto &[choice, end] : steps) {
            l.ask(choice);
            QTRY_COMPARE(l.now(), choice);
            QCOMPARE(contents(file), QByteArray::fromStdString(Login::text(Program, choice)));
            QVERIFY(contents(file).contains(end));
            QCOMPARE(everything(folder), (QStringList{QStringLiteral("org.tabpet.Tab.desktop"), QStringLiteral("other.desktop")}));
            struct stat st = {};
            QCOMPARE(::stat(qPrintable(file), &st), 0);
            QCOMPARE(int(st.st_mode & 0777), 0600);
        }
        // Off, twice.
        for (int i = 0; i < 2; ++i) {
            l.ask(Login::Off);
            QTRY_COMPARE(l.now(), Login::Off);
            QTRY_COMPARE(everything(folder), QStringList{QStringLiteral("other.desktop")});
        }
        QCOMPARE(contents(other), QByteArray("[Desktop Entry]\nExec=other\n"));
        QCOMPARE(contents(home.filePath(QStringLiteral("secret"))), QByteArray("nothing to see here"));
    }

    // What is not one of the three digits is nothing.
    void ignoresAnythingElse()
    {
        QTemporaryDir home;
        const QString file = home.filePath(QStringLiteral("org.tabpet.Tab.desktop"));
        Login l;
        l.startHelper(home.path().toStdString(), Program);
        if (!works(l, file))
            QSKIP("This kernel has no Landlock, so nobody writes anything.");
        for (const int c : {-48, -1, 3, 7, 40, 79})
            l.ask(static_cast<Login::Choice>(c));
        QTest::qWait(400);
        QCOMPARE(everything(home.path()), QStringList());
        l.ask(Login::WithWindows);
        QTRY_COMPARE(l.now(), Login::WithWindows);
    }

    // An entry of somebody else with the same name is replaced and not written through, wherever it leads.
    void followsNoLink()
    {
        QTemporaryDir home;
        const QString folder = home.filePath(QStringLiteral("autostart")), file = folder + QStringLiteral("/org.tabpet.Tab.desktop"), target = home.filePath(QStringLiteral("target"));
        QVERIFY(QDir().mkpath(folder));
        write(target, "mine\nExec=x windows\n");
        QCOMPARE(::symlink(qPrintable(target), qPrintable(file)), 0);
        Login l;
        l.startHelper(folder.toStdString(), Program);
        l.ask(Login::Alone);
        if (!QTest::qWaitFor([&] { return !QFileInfo(file).isSymLink(); }, 3000))
            QSKIP("This kernel has no Landlock, so nobody writes anything.");
        QTRY_COMPARE(l.now(), Login::Alone);
        QCOMPARE(contents(target), QByteArray("mine\nExec=x windows\n"));
        l.ask(Login::Off);
        QTRY_VERIFY(!QFile::exists(file));
        QCOMPARE(contents(target), QByteArray("mine\nExec=x windows\n"));
    }

    // With a path that can not stand in such a file nobody even starts to listen.
    void staysAwayFromOddPaths()
    {
        QTemporaryDir home;
        Login l;
        l.startHelper(home.path().toStdString(), "/opt/50% off/tab-pet");
        QVERIFY(!l.possible());
        QCOMPARE(l.now(), Login::Off);
        QCOMPARE(everything(home.path()), QStringList());
    }

    // What it did the last time is known at once, also if it was made by hand.
    void knowsWhatIsThere()
    {
        QTemporaryDir home;
        write(home.filePath(QStringLiteral("org.tabpet.Tab.desktop")), QByteArray::fromStdString(Login::text(Program, Login::WithWindows)));
        Login l;
        l.startHelper(home.path().toStdString(), Program);
        if (!QTest::qWaitFor([&] { return l.now() == Login::WithWindows; }, 3000)) {
            l.ask(Login::Off);
            QTest::qWait(500);
            QVERIFY2(QFile::exists(home.filePath(QStringLiteral("org.tabpet.Tab.desktop"))), "it listens, and does not say what is there");
            QSKIP("This kernel has no Landlock, so nobody writes anything.");
        }
    }
};

QTEST_GUILESS_MAIN(TestLogin)
#include "test_login.moc"
