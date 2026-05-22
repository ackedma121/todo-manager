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
exports.BACKUP_DIR_WINSTORE = exports.BACKUP_DIR = void 0;
exports.initBackupAdapter = initBackupAdapter;
const electron_1 = require("electron");
const fs_1 = require("fs");
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const path = __importStar(require("path"));
const main_1 = require("electron-log/main");
const get_backup_timestamp_1 = require("./shared-with-frontend/get-backup-timestamp");
exports.BACKUP_DIR = path.join(electron_1.app.getPath('userData'), `backups`);
exports.BACKUP_DIR_WINSTORE = exports.BACKUP_DIR.replace('Roaming', `Local\\Packages\\53707johannesjo.SuperProductivity_ch45amy23cdv6\\LocalCache\\Roaming`);
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function initBackupAdapter() {
    console.log('Saving backups to', exports.BACKUP_DIR);
    (0, main_1.log)('Saving backups to', exports.BACKUP_DIR);
    // BACKUP
    electron_1.ipcMain.on(ipc_events_const_1.IPC.BACKUP, backupData);
    // IS_BACKUP_AVAILABLE
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.BACKUP_IS_AVAILABLE, () => {
        if (!(0, fs_1.existsSync)(exports.BACKUP_DIR)) {
            return false;
        }
        const files = (0, fs_1.readdirSync)(exports.BACKUP_DIR);
        if (!files.length) {
            return false;
        }
        const filesWithMeta = files.map((fileName) => ({
            name: fileName,
            path: path.join(exports.BACKUP_DIR, fileName),
            folder: exports.BACKUP_DIR,
            created: (0, fs_1.statSync)(path.join(exports.BACKUP_DIR, fileName)).mtime.getTime(),
        }));
        filesWithMeta.sort((a, b) => a.created - b.created);
        (0, main_1.log)('Avilable Backup Files: ', filesWithMeta?.map && filesWithMeta.map((f) => f.path));
        return filesWithMeta.reverse()[0];
    });
    // RESTORE_BACKUP
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.BACKUP_LOAD_DATA, (ev, backupPath) => {
        (0, main_1.log)('Reading backup file: ', backupPath);
        return (0, fs_1.readFileSync)(backupPath, { encoding: 'utf8' });
    });
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function backupData(ev, data) {
    if (!(0, fs_1.existsSync)(exports.BACKUP_DIR)) {
        (0, fs_1.mkdirSync)(exports.BACKUP_DIR);
    }
    const filePath = `${exports.BACKUP_DIR}/${(0, get_backup_timestamp_1.getBackupTimestamp)()}.json`;
    try {
        const backup = JSON.stringify(data);
        (0, fs_1.writeFileSync)(filePath, backup);
        cleanupOldBackups();
    }
    catch (e) {
        (0, main_1.log)('Error while backing up');
        (0, main_1.error)(e);
    }
}
const KEEP_RECENT = 30;
const KEEP_DAILY_DAYS = 21;
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function cleanupOldBackups() {
    if (!(0, fs_1.existsSync)(exports.BACKUP_DIR)) {
        return;
    }
    try {
        const files = (0, fs_1.readdirSync)(exports.BACKUP_DIR).filter((f) => f.endsWith('.json'));
        if (files.length <= KEEP_RECENT) {
            return;
        }
        const filesWithMtime = files.map((fileName) => {
            const filePath = path.join(exports.BACKUP_DIR, fileName);
            return { fileName, filePath, mtime: (0, fs_1.statSync)(filePath).mtime.getTime() };
        });
        // Sort newest first
        filesWithMtime.sort((a, b) => b.mtime - a.mtime);
        // Always keep the most recent backups
        const keep = new Set();
        for (let i = 0; i < Math.min(KEEP_RECENT, filesWithMtime.length); i++) {
            keep.add(filesWithMtime[i].fileName);
        }
        // Keep the last backup of each day for the past N days
        const now = new Date();
        for (let d = 0; d < KEEP_DAILY_DAYS; d++) {
            const date = new Date(now);
            date.setDate(date.getDate() - d);
            const datePrefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            // Find the latest backup for this day (already sorted newest first)
            const dayBackup = filesWithMtime.find((f) => f.fileName.startsWith(datePrefix));
            if (dayBackup) {
                keep.add(dayBackup.fileName);
            }
        }
        // Delete everything not in the keep set
        for (const file of filesWithMtime) {
            if (!keep.has(file.fileName)) {
                try {
                    (0, fs_1.unlinkSync)(file.filePath);
                }
                catch (e) {
                    (0, main_1.log)(`Error deleting backup file ${file.fileName}`);
                    (0, main_1.error)(e);
                }
            }
        }
    }
    catch (e) {
        (0, main_1.log)('Error during backup cleanup');
        (0, main_1.error)(e);
    }
}
//# sourceMappingURL=backup.js.map