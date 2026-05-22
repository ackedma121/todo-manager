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
exports.initLocalFileSyncAdapter = void 0;
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const fs_1 = require("fs");
const main_1 = require("electron-log/main");
const electron_1 = require("electron");
const main_window_1 = require("./main-window");
const url_1 = require("url");
const initLocalFileSyncAdapter = () => {
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.READ_LOCAL_IMAGE_AS_DATA_URL, async (_, filePathOrUrl) => {
        try {
            const normalized = filePathOrUrl.startsWith('file://')
                ? (0, url_1.fileURLToPath)(filePathOrUrl)
                : filePathOrUrl;
            const ext = normalized.toLowerCase().split('.').pop() || '';
            const mimeTypeByExt = {
                png: 'image/png',
                jpg: 'image/jpeg',
                jpeg: 'image/jpeg',
                gif: 'image/gif',
                webp: 'image/webp',
                svg: 'image/svg+xml',
                bmp: 'image/bmp',
                avif: 'image/avif',
            };
            const mimeType = mimeTypeByExt[ext];
            // Reject unsupported file types before reading
            if (!mimeType) {
                return null;
            }
            const fs = await Promise.resolve().then(() => __importStar(require('fs')));
            const stat = await fs.promises.stat(normalized);
            const MAX_FILE_SIZE = 5 * 1024 * 1024;
            if (stat.size > MAX_FILE_SIZE) {
                throw new Error('Background image exceeds 5 MB limit');
            }
            const buffer = await fs.promises.readFile(normalized);
            return `data:${mimeType};base64,${buffer.toString('base64')}`;
        }
        catch (e) {
            (0, main_1.error)(e);
            return null;
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.TO_FILE_URL, (_, filePath) => {
        return (0, url_1.pathToFileURL)(filePath).href;
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.FILE_SYNC_SAVE, (ev, { filePath, dataStr, localRev, }) => {
        try {
            console.log(ipc_events_const_1.IPC.FILE_SYNC_SAVE, filePath);
            console.log('writeFileSync', filePath, !!dataStr);
            // Atomic write: write to temp file first, then rename.
            // renameSync is atomic on ext4/APFS/NTFS, so a crash mid-write
            // won't corrupt the original file.
            const tempPath = filePath + '.tmp';
            (0, fs_1.writeFileSync)(tempPath, dataStr);
            (0, fs_1.renameSync)(tempPath, filePath);
            return getRev(filePath);
        }
        catch (e) {
            (0, main_1.log)('ERR: Sync error while writing to ' + filePath);
            (0, main_1.error)(e);
            return e instanceof Error ? e : new Error(String(e));
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.FILE_SYNC_LOAD, (ev, { filePath, localRev, }) => {
        try {
            console.log(ipc_events_const_1.IPC.FILE_SYNC_LOAD, filePath, localRev);
            const dataStr = (0, fs_1.readFileSync)(filePath, { encoding: 'utf-8' });
            console.log('READ ', dataStr.length);
            return {
                rev: getRev(filePath),
                dataStr,
            };
        }
        catch (e) {
            (0, main_1.log)('ERR: Sync error while loading file from ' + filePath);
            (0, main_1.error)(e);
            return e instanceof Error ? e : new Error(String(e));
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.FILE_SYNC_REMOVE, (ev, { filePath, }) => {
        try {
            console.log(ipc_events_const_1.IPC.FILE_SYNC_REMOVE, filePath);
            (0, fs_1.unlinkSync)(filePath);
            return;
        }
        catch (e) {
            (0, main_1.log)('ERR: Sync error while loading file from ' + filePath);
            (0, main_1.error)(e);
            return e instanceof Error ? e : new Error(String(e));
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CHECK_DIR_EXISTS, (ev, { dirPath, }) => {
        try {
            const r = (0, fs_1.readdirSync)(dirPath);
            console.log(r);
            return true;
        }
        catch (e) {
            (0, main_1.log)('ERR: error while checking dir ' + dirPath);
            if (e.code === 'EACCES') {
                (0, main_1.log)('ERR: Permission denied. If running as a snap, ensure the "home" or "removable-media" interface is connected.');
            }
            (0, main_1.error)(e);
            return e instanceof Error ? e : new Error(String(e));
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.FILE_SYNC_LIST_FILES, (ev, { dirPath, }) => {
        try {
            return (0, fs_1.readdirSync)(dirPath);
        }
        catch (e) {
            (0, main_1.log)('ERR: Sync error while listing files in ' + dirPath);
            if (e.code === 'EACCES') {
                (0, main_1.log)('ERR: Permission denied. If running as a snap, ensure the "home" or "removable-media" interface is connected.');
            }
            (0, main_1.error)(e);
            return e instanceof Error ? e : new Error(String(e));
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.PICK_DIRECTORY, async () => {
        const { canceled, filePaths } = (await electron_1.dialog.showOpenDialog((0, main_window_1.getWin)(), {
            title: 'Select sync folder',
            buttonLabel: 'Select Folder',
            properties: [
                'openDirectory',
                'createDirectory',
                'promptToCreate',
                'dontAddToRecent',
            ],
        }));
        if (canceled) {
            return undefined;
        }
        else {
            return filePaths[0];
        }
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.SHOW_OPEN_DIALOG, async (_, options) => {
        const { canceled, filePaths } = (await electron_1.dialog.showOpenDialog((0, main_window_1.getWin)(), {
            title: options.title || 'Select folder',
            buttonLabel: 'Select',
            properties: options.properties,
            defaultPath: options.defaultPath,
            filters: options.filters,
        }));
        if (canceled) {
            return undefined;
        }
        else {
            return filePaths;
        }
    });
};
exports.initLocalFileSyncAdapter = initLocalFileSyncAdapter;
const getRev = (filePath) => {
    const fileStat = (0, fs_1.statSync)(filePath);
    return fileStat.mtime.getTime().toString();
};
//# sourceMappingURL=local-file-sync.js.map