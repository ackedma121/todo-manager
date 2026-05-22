"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSystemIpc = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const main_window_1 = require("../main-window");
const initSystemIpc = () => {
    electron_1.ipcMain.on(ipc_events_const_1.IPC.OPEN_PATH, (ev, path) => electron_1.shell.openPath(path));
    electron_1.ipcMain.on(ipc_events_const_1.IPC.OPEN_EXTERNAL, (ev, url) => electron_1.shell.openExternal(url));
    electron_1.ipcMain.on(ipc_events_const_1.IPC.SHOW_EMOJI_PANEL, () => electron_1.app.isEmojiPanelSupported() && electron_1.app.showEmojiPanel());
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.SAVE_FILE_DIALOG, async (ev, { filename, data }) => {
        const result = await electron_1.dialog.showSaveDialog((0, main_window_1.getWin)(), {
            defaultPath: filename,
            filters: [
                { name: 'JSON Files', extensions: ['json'] },
                { name: 'All Files', extensions: ['*'] },
            ],
        });
        if (!result.canceled && result.filePath) {
            const fs = await Promise.resolve().then(() => __importStar(require('fs')));
            await fs.promises.writeFile(result.filePath, data, 'utf-8');
            return { success: true, path: result.filePath };
        }
        return { success: false };
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.SHARE_NATIVE, async () => {
        // Desktop platforms use the share dialog instead of native share
        // This allows for more flexibility and better UX with social media options
        return { success: false, error: 'Native share not available on desktop' };
    });
};
exports.initSystemIpc = initSystemIpc;
//# sourceMappingURL=system.js.map