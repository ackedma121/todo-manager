"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initExecIpc = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const child_process_1 = require("child_process");
const main_1 = require("electron-log/main");
const simple_store_1 = require("../simple-store");
const main_window_1 = require("../main-window");
const error_handler_with_frontend_inform_1 = require("../error-handler-with-frontend-inform");
const simple_store_const_1 = require("../shared-with-frontend/simple-store.const");
const COMMAND_MAP_PROP = simple_store_const_1.SimpleStoreKey.ALLOWED_COMMANDS;
const initExecIpc = () => {
    electron_1.ipcMain.on(ipc_events_const_1.IPC.EXEC, execWithFrontendErrorHandlerInform);
};
exports.initExecIpc = initExecIpc;
const execWithFrontendErrorHandlerInform = async (ev, command) => {
    (0, main_1.log)('trying to run command ' + command);
    const existingData = await (0, simple_store_1.loadSimpleStoreAll)();
    const allowedCommands = existingData[COMMAND_MAP_PROP] || [];
    if (!Array.isArray(allowedCommands)) {
        throw new Error('Invalid configuration: allowedCommands must be an array');
    }
    if (allowedCommands.includes(command)) {
        (0, child_process_1.exec)(command, (err) => {
            if (err) {
                (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)(err);
            }
        });
    }
    else {
        const mainWin = (0, main_window_1.getWin)();
        const res = await electron_1.dialog.showMessageBox(mainWin, {
            type: 'question',
            buttons: ['Cancel', 'Yes, execute!'],
            defaultId: 2,
            title: 'Todo Manager – Exec',
            message: 'Do you want to execute this command? ONLY confirm if you are sure you know what you are doing!!',
            detail: command,
            checkboxLabel: 'Remember my answer',
            checkboxChecked: true,
        });
        const { response, checkboxChecked } = res;
        if (response === 1) {
            if (checkboxChecked) {
                await (0, simple_store_1.saveSimpleStore)(COMMAND_MAP_PROP, [...allowedCommands, command]);
            }
            (0, child_process_1.exec)(command, (err) => {
                if (err) {
                    (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)(err);
                }
            });
        }
    }
};
//# sourceMappingURL=exec.js.map