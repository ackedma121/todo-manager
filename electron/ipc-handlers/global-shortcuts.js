"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initGlobalShortcutsIpc = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const main_window_1 = require("../main-window");
const various_shared_1 = require("../various-shared");
const indicator_1 = require("../indicator");
const shared_state_1 = require("../shared-state");
const common_const_1 = require("../common.const");
const error_handler_with_frontend_inform_1 = require("../error-handler-with-frontend-inform");
const initGlobalShortcutsIpc = () => {
    electron_1.ipcMain.on(ipc_events_const_1.IPC.REGISTER_GLOBAL_SHORTCUTS_EVENT, (_ev, cfg) => {
        registerShowAppShortCuts(cfg);
    });
};
exports.initGlobalShortcutsIpc = initGlobalShortcutsIpc;
const registerShowAppShortCuts = (cfg) => {
    // unregister all previous
    electron_1.globalShortcut.unregisterAll();
    const GLOBAL_KEY_CFG_KEYS = [
        'globalShowHide',
        'globalToggleTaskStart',
        'globalAddNote',
        'globalAddTask',
    ];
    if (cfg) {
        const mainWin = (0, main_window_1.getWin)();
        Object.keys(cfg)
            .filter((key) => GLOBAL_KEY_CFG_KEYS.includes(key))
            .forEach((key) => {
            let actionFn;
            const shortcut = cfg[key];
            switch (key) {
                case 'globalShowHide':
                    actionFn = () => {
                        if (!mainWin.isFocused()) {
                            (0, various_shared_1.showOrFocus)(mainWin);
                            return;
                        }
                        // Hide strategy differs by platform:
                        // - macOS: the dock icon always remains after hide(), so the
                        //   window stays reachable without any tray. Match the native
                        //   Cmd+H gesture users expect from a "show/hide" shortcut.
                        // - Windows/Linux: hide() removes the taskbar entry. Without a
                        //   visible tray icon the window becomes unreachable (see #7282).
                        //   Only hide to tray when minimize-to-tray is enabled AND the
                        //   tray was successfully (re)created; otherwise minimize so a
                        //   taskbar handle remains as a safety net. blur() is a Windows
                        //   focus workaround (electron#20464) and a no-op elsewhere.
                        (0, main_window_1.setWasMaximizedBeforeHide)(mainWin.isMaximized());
                        if (common_const_1.IS_MAC) {
                            mainWin.hide();
                        }
                        else if ((0, shared_state_1.getIsMinimizeToTray)() && (0, indicator_1.ensureIndicator)()) {
                            mainWin.blur();
                            mainWin.hide();
                        }
                        else {
                            mainWin.minimize();
                        }
                    };
                    break;
                case 'globalToggleTaskStart':
                    actionFn = () => {
                        mainWin.webContents.send(ipc_events_const_1.IPC.TASK_TOGGLE_START);
                    };
                    break;
                case 'globalAddNote':
                    actionFn = () => {
                        (0, various_shared_1.showOrFocus)(mainWin);
                        mainWin.webContents.send(ipc_events_const_1.IPC.ADD_NOTE);
                    };
                    break;
                case 'globalAddTask':
                    actionFn = () => {
                        (0, various_shared_1.showOrFocus)(mainWin);
                        // NOTE: delay slightly to make sure app is ready
                        mainWin.webContents.send(ipc_events_const_1.IPC.SHOW_ADD_TASK_BAR);
                    };
                    break;
                default:
                    actionFn = () => undefined;
            }
            if (shortcut && shortcut.length > 0) {
                try {
                    const ret = electron_1.globalShortcut.register(shortcut, actionFn);
                    if (!ret) {
                        (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)('Global Shortcut registration failed: ' + shortcut, shortcut);
                    }
                }
                catch (e) {
                    (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)('Global Shortcut registration failed: ' + shortcut, { e, shortcut });
                }
            }
        });
    }
};
//# sourceMappingURL=global-shortcuts.js.map