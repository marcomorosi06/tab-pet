# SPDX-FileCopyrightText: 2026 Tab desktop pet contributors
# SPDX-License-Identifier: EUPL-1.2
cmake_minimum_required(VERSION 3.22)
project(tab-pet VERSION 0.27.5 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTORCC ON)
if(NOT CMAKE_BUILD_TYPE)
    set(CMAKE_BUILD_TYPE Release)
endif()

# Switched off for now. The code stays in src/sound.cpp.
option(TAB_WITH_SOUND "Paper sounds through PulseAudio or PipeWire" OFF)
option(TAB_WITH_IDLE "Fall asleep when nobody is at the computer (KIdleTime)" ON)
option(TAB_BUILD_TESTS "Build the tests" ON)

if(NOT CMAKE_SYSTEM_PROCESSOR MATCHES "^(x86_64|AMD64|aarch64|arm64)$")
    message(FATAL_ERROR "Tab can only be isolated on x86_64 and aarch64, and does not run without isolation.")
endif()
set(TAB_DBUS_PROXY "/usr/bin/xdg-dbus-proxy" CACHE FILEPATH "Where xdg-dbus-proxy is when Tab runs")
# Older versions can be talked around: CVE-2026-94422, CVE-2026-93676, CVE-2026-34080.
if(EXISTS "${TAB_DBUS_PROXY}")
    execute_process(COMMAND "${TAB_DBUS_PROXY}" --version OUTPUT_VARIABLE PROXY_VERSION OUTPUT_STRIP_TRAILING_WHITESPACE)
    string(REGEX MATCH "[0-9.]+$" PROXY_VERSION "${PROXY_VERSION}")
    if(PROXY_VERSION VERSION_LESS 0.1.9)
        message(WARNING "xdg-dbus-proxy ${PROXY_VERSION} is older than 0.1.9 and lets programs out of their sandbox, unless your distribution has repaired it.")
    endif()
endif()

include(GNUInstallDirs)
include(CheckPIESupported)
check_pie_supported()
find_package(Qt6 6.6 REQUIRED COMPONENTS Core Gui Widgets DBus Qml)
find_package(LayerShellQt 6.0 REQUIRED)
find_package(PkgConfig REQUIRED)
pkg_check_modules(WAYLAND REQUIRED IMPORTED_TARGET wayland-client)
pkg_get_variable(WAYLAND_PROTOCOLS wayland-protocols pkgdatadir)
find_program(WAYLAND_SCANNER wayland-scanner REQUIRED)
add_compile_options(-Wall -Wextra -fstack-protector-strong -fstack-clash-protection)
if(CMAKE_SYSTEM_PROCESSOR MATCHES "x86_64|AMD64")
    add_compile_options(-fcf-protection=full)
endif()
add_compile_options("$<$<CONFIG:Release,RelWithDebInfo>:-U_FORTIFY_SOURCE;-D_FORTIFY_SOURCE=3>")
add_compile_definitions(QT_NO_CAST_FROM_ASCII QT_NO_CAST_TO_ASCII TAB_VERSION="${PROJECT_VERSION}")
add_link_options(-Wl,-z,relro,-z,now,-z,noexecstack)

# Runs before Tab is confined or keeps it so. No Qt in here.
add_library(tabguard STATIC src/gate.cpp src/login.cpp src/rundir.cpp src/sandbox.cpp src/settings.cpp)
target_include_directories(tabguard PUBLIC src)

set(CONTEXT_XML "${WAYLAND_PROTOCOLS}/staging/security-context/security-context-v1.xml")
add_custom_command(
    OUTPUT security-context-v1-client-protocol.h security-context-v1-protocol.c
    COMMAND ${WAYLAND_SCANNER} client-header "${CONTEXT_XML}" security-context-v1-client-protocol.h
    COMMAND ${WAYLAND_SCANNER} private-code "${CONTEXT_XML}" security-context-v1-protocol.c
    DEPENDS "${CONTEXT_XML}" VERBATIM)
add_library(tabwayland STATIC src/wayland.cpp security-context-v1-client-protocol.h security-context-v1-protocol.c)
target_include_directories(tabwayland PUBLIC src PRIVATE ${CMAKE_CURRENT_BINARY_DIR})
target_link_libraries(tabwayland PRIVATE PkgConfig::WAYLAND PUBLIC tabguard)

add_library(tabcore STATIC src/bus.cpp src/canvas.cpp src/engine.cpp src/feed.cpp src/picture.cpp src/sound.cpp)
target_include_directories(tabcore PUBLIC src)
target_compile_definitions(tabcore PRIVATE TAB_DBUS_PROXY="${TAB_DBUS_PROXY}")
target_link_libraries(tabcore PUBLIC tabguard Qt6::Core Qt6::Gui Qt6::DBus Qt6::Qml)
if(TAB_WITH_SOUND)
    pkg_check_modules(PULSE REQUIRED IMPORTED_TARGET libpulse)
    target_link_libraries(tabcore PRIVATE PkgConfig::PULSE)
    target_compile_definitions(tabcore PUBLIC TAB_SOUND)
endif()

add_executable(tab-pet src/main.cpp src/pet.cpp src/events.cpp tab.qrc)
target_link_libraries(tab-pet PRIVATE tabcore tabwayland Qt6::Widgets LayerShellQt::Interface)
if(TAB_WITH_IDLE)
    find_package(KF6IdleTime REQUIRED)
    target_link_libraries(tab-pet PRIVATE KF6::IdleTime)
    target_compile_definitions(tab-pet PRIVATE TAB_IDLE)
endif()

install(TARGETS tab-pet RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR})
install(FILES packaging/org.tabpet.Tab.desktop DESTINATION ${CMAKE_INSTALL_DATADIR}/applications)
install(FILES packaging/org.tabpet.Tab.svg DESTINATION ${CMAKE_INSTALL_DATADIR}/icons/hicolor/scalable/apps)
configure_file(packaging/tab-pet.service.in tab-pet.service @ONLY)
install(FILES ${CMAKE_CURRENT_BINARY_DIR}/tab-pet.service DESTINATION lib/systemd/user)
install(DIRECTORY kwin/ DESTINATION ${CMAKE_INSTALL_DATADIR}/kwin/scripts/tab-windows)
install(FILES LICENSE THIRD_PARTY_LICENSES.md PRIVACY.md DESTINATION ${CMAKE_INSTALL_DATADIR}/licenses/tab-pet)

if(TAB_BUILD_TESTS)
    enable_testing()
    # Not a test by itself: run it inside a Plasma session to see what the compositor offers to Tab.
    add_executable(show_context tests/show_context.cpp)
    target_link_libraries(show_context PRIVATE tabwayland)
    find_package(Qt6 REQUIRED COMPONENTS Test)
    foreach(name IN ITEMS feed settings gate clips arrive games company mirror mishaps aloft eggs life alive ledges sandbox login sound)
        add_executable(test_${name} tests/test_${name}.cpp tab.qrc)
        target_link_libraries(test_${name} PRIVATE tabcore Qt6::Test)
        add_test(NAME ${name} COMMAND test_${name})
        # Slow machines, and TAB_TEST_ALL, take their time.
        set_tests_properties(${name} PROPERTIES TIMEOUT 14400 ENVIRONMENT "QT_QPA_PLATFORM=offscreen;QV4_FORCE_INTERPRETER=1;QV4_GC_TIMELIMIT=0;QTEST_FUNCTION_TIMEOUT=7200000")
    endforeach()
    # In these Tab plays everything it knows, for hours on its own clock. To leave them out: ctest -LE scenes
    set_tests_properties(clips arrive games company mirror mishaps aloft eggs life alive ledges PROPERTIES LABELS scenes)
    # What the Qt of this computer makes of the script, in a few seconds.
    add_test(NAME script COMMAND test_clips nothingTwice noLostAssignments smallLetters copiesOfCopies chainIsDressed
        onlyKnownReactions restsWhenStill dragging paperClip windows newWindow floatingPanel)
    set_tests_properties(script PROPERTIES ENVIRONMENT "QT_QPA_PLATFORM=offscreen;QV4_FORCE_INTERPRETER=1;QV4_GC_TIMELIMIT=0")
    # The filter is also tried against the real library that compositors use.
    pkg_check_modules(WAYLAND_SERVER REQUIRED IMPORTED_TARGET wayland-server)
    target_link_libraries(test_gate PRIVATE PkgConfig::WAYLAND_SERVER)
    # Needs a bus of its own, so that it never touches the one of the desktop.
    find_program(DBUS_RUN_SESSION dbus-run-session)
    if(DBUS_RUN_SESSION AND EXISTS "${TAB_DBUS_PROXY}")
        add_executable(test_bus tests/test_bus.cpp)
        target_link_libraries(test_bus PRIVATE tabcore Qt6::Test)
        add_test(NAME bus COMMAND ${DBUS_RUN_SESSION} -- $<TARGET_FILE:test_bus>)
    endif()
endif()
