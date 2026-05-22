"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initAppDataIpc = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const backup_1 = require("../backup");
const initAppDataIpc = () => {
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.GET_PATH, (ev, name) => {
        return electron_1.app.getPath(name);
    });
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.GET_BACKUP_PATH, () => {
        if (process?.windowsStore) {
            return backup_1.BACKUP_DIR_WINSTORE;
        }
        else {
            return backup_1.BACKUP_DIR;
        }
    });
};
exports.initAppDataIpc = initAppDataIpc;
//# sourceMappingURL=app-data.js.map