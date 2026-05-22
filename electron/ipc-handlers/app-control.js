"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initAppControlIpc = void 0;
const electron_1 = require("electron");
const fs_1 = require("fs");
const path_1 = require("path");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const main_window_1 = require("../main-window");
const various_shared_1 = require("../various-shared");
const shared_state_1 = require("../shared-state");
const lockscreen_1 = require("../lockscreen");
const error_handler_with_frontend_inform_1 = require("../error-handler-with-frontend-inform");
const simple_store_1 = require("../simple-store");
const simple_store_const_1 = require("../shared-with-frontend/simple-store.const");
const local_rest_api_1 = require("../local-rest-api");
// On Linux, packaged builds ship a shell wrapper (`superproductivity`) next
// to the Electron ELF (`superproductivity-bin`) that injects
// `--ozone-platform=x11` on Snap+Wayland — see tools/afterPack.js. A raw
// app.relaunch() re-runs process.execPath, which is the renamed ELF, so
// the wrapper is bypassed and Snap+Wayland launches would re-crash after
// relaunch. Point execPath at the sibling wrapper when it's present.
const getRelaunchExecPath = () => {
    if (process.platform !== 'linux')
        return undefined;
    const wrapperPath = (0, path_1.join)((0, path_1.dirname)(process.execPath), 'superproductivity');
    return (0, fs_1.existsSync)(wrapperPath) ? wrapperPath : undefined;
};
const initAppControlIpc = () => {
    electron_1.ipcMain.on(ipc_events_const_1.IPC.SHUTDOWN_NOW, various_shared_1.quitApp);
    electron_1.ipcMain.on(ipc_events_const_1.IPC.EXIT, (ev, exitCode) => electron_1.app.exit(exitCode));
    electron_1.ipcMain.on(ipc_events_const_1.IPC.RELAUNCH, () => {
        const execPath = getRelaunchExecPath();
        electron_1.app.relaunch(execPath ? { execPath } : undefined);
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.OPEN_DEV_TOOLS, () => (0, main_window_1.getWin)().webContents.openDevTools());
    electron_1.ipcMain.on(ipc_events_const_1.IPC.RELOAD_MAIN_WIN, () => (0, main_window_1.getWin)().reload());
    const updateSettings = async (ev, cfg) => {
        (0, shared_state_1.setIsMinimizeToTray)(cfg.misc.isMinimizeToTray);
        (0, shared_state_1.setIsTrayShowCurrentTask)(!!cfg.misc.isTrayShowCurrentTask);
        (0, shared_state_1.setIsTrayShowCurrentCountdown)(!!cfg.misc.isTrayShowCurrentCountdown);
        (0, local_rest_api_1.updateLocalRestApiConfig)(cfg);
        if (cfg.misc.isUseCustomWindowTitleBar !== undefined) {
            await (0, simple_store_1.saveSimpleStore)(simple_store_const_1.SimpleStoreKey.IS_USE_CUSTOM_WINDOW_TITLE_BAR, cfg.misc.isUseCustomWindowTitleBar);
        }
    };
    electron_1.ipcMain.on(ipc_events_const_1.IPC.TRANSFER_SETTINGS_TO_ELECTRON, updateSettings);
    electron_1.ipcMain.on(ipc_events_const_1.IPC.UPDATE_SETTINGS, updateSettings);
    electron_1.ipcMain.on(ipc_events_const_1.IPC.SHOW_OR_FOCUS, () => {
        const mainWin = (0, main_window_1.getWin)();
        (0, various_shared_1.showOrFocus)(mainWin);
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.LOCK_SCREEN, () => {
        if ((0, shared_state_1.getIsLocked)()) {
            return;
        }
        try {
            (0, lockscreen_1.lockscreen)();
        }
        catch (e) {
            (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)(e);
        }
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.SET_PROGRESS_BAR, (ev, { progress, progressBarMode }) => {
        const mainWin = (0, main_window_1.getWin)();
        if (mainWin) {
            if (progressBarMode === 'none') {
                mainWin.setProgressBar(-1);
            }
            else {
                mainWin.setProgressBar(Math.min(Math.max(progress, 0), 1), {
                    mode: progressBarMode,
                });
            }
        }
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.FLASH_FRAME, (ev) => {
        const mainWin = (0, main_window_1.getWin)();
        if (mainWin) {
            mainWin.flashFrame(false);
            mainWin.flashFrame(true);
            mainWin.once('focus', () => {
                mainWin.flashFrame(false);
            });
        }
    });
};
exports.initAppControlIpc = initAppControlIpc;
//# sourceMappingURL=app-control.js.map