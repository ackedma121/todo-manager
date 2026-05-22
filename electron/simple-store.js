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
exports.loadSimpleStoreAll = exports.saveSimpleStore = void 0;
const fs_1 = require("fs");
const electron_1 = require("electron");
const path = __importStar(require("path"));
const main_1 = require("electron-log/main");
// Lazy getter: userData path can be changed by start-app.ts (--user-data-dir, Snap)
// before any store function is called, so we must not cache it at import time.
const getDataPath = () => path.join(electron_1.app.getPath('userData'), 'simpleSettings');
let _saveQueue = Promise.resolve();
const _getTmpDataPath = () => `${getDataPath()}.${process.pid}.${Date.now()}.tmp`;
const _quarantineCorruptStore = async () => {
    const dataPath = getDataPath();
    const corruptPath = `${dataPath}.corrupt-${Date.now()}`;
    try {
        await fs_1.promises.rename(dataPath, corruptPath);
        (0, main_1.log)(`Quarantined corrupt simpleSettings file to ${corruptPath}`);
    }
    catch (renameErr) {
        (0, main_1.error)('Failed to quarantine corrupt simple store:', renameErr);
    }
};
const _writeStoreAtomically = async (json) => {
    const dataPath = getDataPath();
    const tmpPath = _getTmpDataPath();
    try {
        await fs_1.promises.writeFile(tmpPath, json, { encoding: 'utf8' });
        await fs_1.promises.rename(tmpPath, dataPath);
    }
    catch (e) {
        const nodeErr = e;
        try {
            await fs_1.promises.rm(tmpPath, { force: true });
        }
        catch {
            // Best effort cleanup only.
        }
        if (nodeErr.code === 'EISDIR') {
            // In older app versions simpleSettings was stored as a directory.
            // Remove the legacy directory so we can write the file.
            (0, main_1.log)('simpleSettings is a directory, removing for file-based storage');
            await fs_1.promises.rm(dataPath, { recursive: true });
            await fs_1.promises.writeFile(tmpPath, json, { encoding: 'utf8' });
            await fs_1.promises.rename(tmpPath, dataPath);
        }
        else {
            (0, main_1.error)('Failed to save simple store:', e);
            throw e;
        }
    }
};
const saveSimpleStore = async (dataKey = 'main', data) => {
    const runSave = async () => {
        const prevData = await (0, exports.loadSimpleStoreAll)();
        const json = JSON.stringify({ ...prevData, [dataKey]: data });
        await _writeStoreAtomically(json);
    };
    _saveQueue = _saveQueue.then(runSave, runSave);
    return _saveQueue;
};
exports.saveSimpleStore = saveSimpleStore;
const loadSimpleStoreAll = async () => {
    try {
        const data = await fs_1.promises.readFile(getDataPath(), { encoding: 'utf8' });
        return JSON.parse(data);
    }
    catch (e) {
        const nodeErr = e;
        if (nodeErr.code === 'EISDIR') {
            // In older app versions simpleSettings was stored as a directory.
            // Reading it as a file threw EISDIR which was caught/logged but
            // saveSimpleStore() would subsequently fail with an uncaught EISDIR
            // when writing to the same path. Rename to .bak to unblock writes.
            (0, main_1.log)('simpleSettings is a directory (legacy), renaming to .bak');
            try {
                await fs_1.promises.rename(getDataPath(), getDataPath() + '.bak');
            }
            catch (renameErr) {
                (0, main_1.error)('Failed to rename legacy simpleSettings directory:', renameErr);
            }
        }
        else if (nodeErr.code === 'ENOENT') {
            // ENOENT is expected on first run.
        }
        else if (e instanceof SyntaxError) {
            (0, main_1.error)('Failed to parse simple store JSON, quarantining corrupt file:', e);
            await _quarantineCorruptStore();
        }
        else {
            (0, main_1.error)('Failed to load simple store:', e);
        }
        return {};
    }
};
exports.loadSimpleStoreAll = loadSimpleStoreAll;
//# sourceMappingURL=simple-store.js.map