"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initFullScreenBlocker = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const path_1 = require("path");
const initFullScreenBlocker = (IS_DEV) => {
    let isFullScreenWindowOpen = false;
    electron_1.ipcMain.on(ipc_events_const_1.IPC.FULL_SCREEN_BLOCKER, (ipcEvent, { msg, takeABreakCfg }) => {
        if (isFullScreenWindowOpen) {
            return;
        }
        let isClosable = false;
        const win = new electron_1.BrowserWindow({
            title: msg,
            fullscreen: true,
            alwaysOnTop: true,
            transparent: true,
            skipTaskbar: true,
            frame: false,
        });
        const randomImgUrl = takeABreakCfg.motivationalImgs?.length
            ? takeABreakCfg.motivationalImgs[Math.floor(Math.random() * takeABreakCfg.motivationalImgs.length)]
            : '';
        win.setAlwaysOnTop(true, 'floating');
        win.setVisibleOnAllWorkspaces(true);
        win.setFullScreenable(false);
        isFullScreenWindowOpen = true;
        win.loadURL(`file://${(0, path_1.normalize)((0, path_1.join)(__dirname, IS_DEV
            ? '../src/static/break-reminder-overlay.html'
            : '../dist/static/break-reminder-overlay.html'))}` +
            `#msg=${encodeURIComponent(msg)}&img=${encodeURIComponent(randomImgUrl ?? '')}&time=${takeABreakCfg.timedFullScreenBlockerDuration}`);
        const closeTimeout = setTimeout(() => {
            isClosable = true;
            win.close();
        }, takeABreakCfg.timedFullScreenBlockerDuration || 5000);
        win.on('close', (evI) => {
            if (isClosable) {
                if (closeTimeout) {
                    clearTimeout(closeTimeout);
                }
                isFullScreenWindowOpen = false;
            }
            else {
                evI.preventDefault();
            }
        });
        win.on('closed', () => {
            // Clean up references
            isFullScreenWindowOpen = false;
            if (closeTimeout) {
                clearTimeout(closeTimeout);
            }
        });
    });
};
exports.initFullScreenBlocker = initFullScreenBlocker;
//# sourceMappingURL=full-screen-blocker.js.map