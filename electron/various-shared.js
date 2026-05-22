"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quitApp = quitApp;
exports.showOrFocus = showOrFocus;
const electron_1 = require("electron");
const main_1 = require("electron-log/main");
const main_window_1 = require("./main-window");
const task_widget_1 = require("./task-widget/task-widget");
const shared_state_1 = require("./shared-state");
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function quitApp() {
    (0, shared_state_1.setIsQuiting)(true);
    electron_1.app.quit();
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function showOrFocus(passedWin) {
    // default to main winpc
    const win = passedWin || (0, main_window_1.getWin)();
    // sometimes when starting a second instance we get here although we don't want to
    if (!win) {
        (0, main_1.info)('special case occurred when showOrFocus is called even though, this is a second instance of the app');
        return;
    }
    if (win.isVisible()) {
        win.focus();
    }
    else {
        // restore explicitly - always call restore() before show()
        // On Linux, event.preventDefault() on the minimize event has no effect, so the
        // window may be minimized. On some desktop environments (e.g. GNOME/Wayland),
        // isMinimized() returns false for a hidden+minimized window, so calling restore()
        // only when isMinimized() is true would skip it and leave show() to fail alone.
        win.restore();
        win.show();
        if ((0, main_window_1.getWasMaximizedBeforeHide)())
            win.maximize();
    }
    // Hide task widget when main window is shown
    if (!(0, task_widget_1.getIsTaskWidgetAlwaysShow)()) {
        (0, task_widget_1.hideTaskWidget)();
    }
    // focus window afterwards always
    setTimeout(() => {
        if (win.isDestroyed())
            return;
        win.focus();
        // Ensure Chromium renderer also gets keyboard focus (electron#20464)
        if (!win.webContents.isDestroyed()) {
            win.webContents.focus();
        }
    }, 60);
}
//# sourceMappingURL=various-shared.js.map