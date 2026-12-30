// SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
// SPDX-License-Identifier: EUPL-1.2
#include "settings.h"
#include <QFile>
#include <QTemporaryDir>
#include <QTest>
#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>

class TestSettings : public QObject
{
    Q_OBJECT
    QTemporaryDir m_dir;
    QString m_file = m_dir.filePath(QStringLiteral("tab-pet.conf"));

    void write(const QByteArray &data)
    {
        QFile f(m_file);
        QVERIFY(f.open(QIODevice::WriteOnly));
        f.write(data);
    }
    void read(Settings &s) { QCOMPARE(QString::fromStdString(s.open(m_dir.path().toStdString())), QString()); }
    void readsAsInitial()
    {
        Settings s;
        read(s);
        isInitial(s);
    }
    static void isInitial(const Settings &s)
    {
        QVERIFY(!s.flag("sound") && s.flag("windows") && !s.flag("reactions"));
        QCOMPARE(s.text("activity"), std::string("normal"));
        QCOMPARE(s.number("size"), 0.6);
        QCOMPARE(s.number("place"), -1.0);
        QVERIFY(s.flag("seasons") && s.flag("remember") && !s.flag("forgetful"));
        QCOMPARE(s.number("bond"), 0.0);
        QCOMPARE(s.text("outfit"), std::string("season"));
        QVERIFY(s.text("drawing").empty() && s.flag("drawn") && !s.has("outfit"));
    }

private Q_SLOTS:
    void firstStart() { readsAsInitial(); }
    void whatOlderVersionsWrote()
    {
        write("[General]\nactivity=still\nplace=0.15296875\nreactions=true\nsize=0.9\nsound=true\nwindows=false\n");
        Settings s;
        read(s);
        QVERIFY(s.flag("sound") && !s.flag("windows") && s.flag("reactions"));
        QCOMPARE(s.text("activity"), std::string("still"));
        QCOMPARE(s.number("size"), 0.9);
        QCOMPARE(s.number("place"), 0.15296875);
    }
    void nothingElse_data()
    {
        QTest::addColumn<QByteArray>("text");
        // What QSettings would turn into an object, for example into a picture that it then decodes.
        QTest::newRow("object") << QByteArray("[General]\nsound=@Variant(\\0\\0\\0\\x46\\0\\0\\0\\x1\\x89PNG)\nsize=@Variant(\\0)\nactivity=@ByteArray(still)\n");
        QTest::newRow("almost") << QByteArray("sound=1\nsound=True\nsound= true\n sound=true\nsound=true\r\nSOUND=true\nsound\n=true\n");
        QTest::newRow("numbers") << QByteArray("size=nan\nsize=inf\nsize=9\nsize=-1\nsize=0.6x\nsize=\nplace=1e999\nplace=2\nbond=101\nbond=-1\nbond=nan\n");
        QTest::newRow("activity") << QByteArray("activity=wild\nactivity=\nunknown=true\n");
        QTest::newRow("outfit") << QByteArray("outfit=king\noutfit=\noutfit=season none\noutfit= none\noutfit=none \n");
        QTest::newRow("drawing") << "drawing=A.AG AA\ndrawing=A;B\ndrawing=@Variant(\\0)\ndrawing=A/B\ndrawing=" + QByteArray(Settings::MaxDrawing + 1, 'A') + "\n";
        QTest::newRow("nature") << QByteArray("nature=king\nnature=lazy curious\nnature= lazy\nnature=lazy \nnature=\n");
        QTest::newRow("zeros") << QByteArray(200, '\0');
        QTest::newRow("too long") << "sound=true\n" + QByteArray(Settings::MaxBytes, '\n');
    }
    void nothingElse()
    {
        QFETCH(QByteArray, text);
        write(text);
        readsAsInitial();
    }
    void noLinksOrPipes()
    {
        QFile::remove(m_file);
        const QByteArray other = QFile::encodeName(m_dir.filePath(QStringLiteral("other"))), file = QFile::encodeName(m_file);
        QFile f(QFile::decodeName(other));
        QVERIFY(f.open(QIODevice::WriteOnly));
        f.write("sound=true\n");
        f.close();
        QCOMPARE(symlink(other, file), 0);
        readsAsInitial();
        unlink(file);
        QCOMPARE(mkfifo(file, 0600), 0);
        readsAsInitial(); // and does not wait for somebody to write
        unlink(file);
    }
    void writesWhatItReads()
    {
        Settings s;
        read(s);
        s.set("activity", std::string("lively"));
        s.set("activity", std::string("still")); // shorter: nothing of the longer text may stay
        s.set("activity", std::string("normal"));
        s.set("sound", true);
        s.set("size", 0.45);
        s.set("place", 0.1234567890123);
        s.set("bond", 63.0);
        s.set("remember", false);
        s.set("size", 7.0); // not acceptable
        s.set("activity", std::string("still\nwindows=false"));
        s.set("outfit", std::string("cowboy"));
        s.set("outfit", std::string("naked"));
        const std::string lines = "B." + std::string(Settings::MaxDrawing - 2, 'x');
        s.set("drawing", lines);
        s.set("drawing", lines + "y");
        Settings again;
        read(again);
        QVERIFY(again.flag("sound") && again.flag("windows"));
        QCOMPARE(again.number("size"), 0.45);
        QCOMPARE(again.number("place"), 0.1234567890123);
        QCOMPARE(again.text("activity"), std::string("normal"));
        QCOMPARE(again.number("bond"), 63.0);
        QVERIFY(!again.flag("remember") && again.flag("seasons"));
        QCOMPARE(again.text("outfit"), std::string("cowboy"));
        QVERIFY(again.text("drawing") == lines);
        struct stat st = {};
        QCOMPARE(stat(QFile::encodeName(m_file), &st), 0);
        QCOMPARE(st.st_mode & 0777, 0600u);
    }
    QByteArray content()
    {
        QFile f(m_file);
        return f.open(QIODevice::ReadOnly) ? f.readAll() : QByteArray("?");
    }
    // "Don't remember anything": only what is chosen in the menu stays in the file, and nothing else touches it.
    void forgetful()
    {
        write("[General]\nbond=80\ndrawing=B.abc\ndrawn=false\nnature=lazy\noutfit=wizard\nplace=0.4\nwindows=false\n");
        {
            Settings s;
            read(s);
            s.set("forgetful", true);
            const QByteArray only("[General]\nforgetful=true\noutfit=wizard\nwindows=false\n");
            QCOMPARE(content(), only);
            // Until it closes everything goes on as before.
            QCOMPARE(s.number("bond"), 80.0);
            QCOMPARE(s.text("nature"), std::string("lazy"));
            struct timespec old[2] = {{1000, 0}, {1000, 0}};
            QCOMPARE(utimensat(AT_FDCWD, QFile::encodeName(m_file), old, 0), 0);
            s.set("place", 0.7);
            s.set("bond", 81.0);
            s.set("drawing", std::string("B.def"));
            QCOMPARE(content(), only);
            struct stat st = {};
            QCOMPARE(stat(QFile::encodeName(m_file), &st), 0);
            QCOMPARE(st.st_mtim.tv_sec, 1000);
            s.set("size", 0.9);
            QCOMPARE(content(), QByteArray("[General]\nforgetful=true\noutfit=wizard\nsize=0.9\nwindows=false\n"));
        }
        // Even if somebody has put them back.
        write(content() + "bond=80\ndrawing=B.abc\nnature=clumsy\nplace=0.4\ndrawn=false\n");
        Settings again;
        read(again);
        QVERIFY(again.flag("forgetful") && !again.flag("windows"));
        QCOMPARE(again.number("bond"), 0.0);
        QVERIFY(again.text("nature").empty());
        QCOMPARE(again.number("place"), -1.0);
        QVERIFY(again.text("drawing").empty() && again.flag("drawn"));
        // Changed its mind: from now on it counts again.
        again.set("forgetful", false);
        again.set("bond", 5.0);
        QVERIFY(content().contains("bond=5\n"));
    }
};
QTEST_GUILESS_MAIN(TestSettings)
#include "test_settings.moc"
