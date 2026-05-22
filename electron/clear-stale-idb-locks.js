"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearStaleLevelDbLocks = void 0;
const path_1 = require("path");
const promises_1 = require("fs/promises");
const main_1 = require("electron-log/main");
/**
 * Deletes stale LevelDB LOCK files left in the IndexedDB directory.
 *
 * When Electron (Chromium) exits uncleanly (e.g., session logout with autostart),
 * the LevelDB LOCK files inside the IndexedDB backing stores are sometimes not
 * cleaned up. On the next launch these orphaned files block IndexedDB from opening,
 * producing the "Internal error opening backing store for indexedDB.open" error.
 *
 * This is safe to call because by the time it runs, `requestSingleInstanceLock()`
 * has already ensured we are the only running instance, so no legitimate process
 * can hold those locks.
 *
 * Only runs on Linux, where this startup race condition has been observed.
 *
 * @see https://github.com/electron/electron/issues/18263
 * @see https://github.com/todo-manager/todo-manager/issues/7191
 */
const clearStaleLevelDbLocks = async (userDataPath) => {
    if (process.platform !== 'linux') {
        return;
    }
    const idbDir = (0, path_1.join)(userDataPath, 'IndexedDB');
    let entries;
    try {
        entries = await (0, promises_1.readdir)(idbDir);
    }
    catch (e) {
        // Directory doesn't exist yet (fresh install) — nothing to clean up.
        // Any other error (e.g., EACCES, EPERM) is unexpected and worth logging.
        if (e.code !== 'ENOENT') {
            (0, main_1.warn)(`[clearStaleLevelDbLocks] Could not read IndexedDB directory:`, e);
        }
        return;
    }
    const leveldbDirs = entries.filter((e) => e.endsWith('.leveldb'));
    await Promise.all(leveldbDirs.map(async (dir) => {
        const lockPath = (0, path_1.join)(idbDir, dir, 'LOCK');
        try {
            await (0, promises_1.unlink)(lockPath);
            (0, main_1.log)(`[clearStaleLevelDbLocks] Removed stale lock: ${lockPath}`);
        }
        catch (e) {
            // LOCK file doesn't exist or is already released — this is the normal case
            if (e.code !== 'ENOENT') {
                (0, main_1.warn)(`[clearStaleLevelDbLocks] Could not remove ${lockPath}:`, e);
            }
        }
    }));
};
exports.clearStaleLevelDbLocks = clearStaleLevelDbLocks;
//# sourceMappingURL=clear-stale-idb-locks.js.map