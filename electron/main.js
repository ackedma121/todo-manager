"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const protocol_handler_1 = require("./protocol-handler");
const start_app_1 = require("./start-app");
const IS_MAC = process.platform === 'darwin';
if (!IS_MAC) {
    // make it a single instance by closing other instances but allow for dev mode
    // because of https://github.com/electron/electron/issues/14094
    const isLockObtained = electron_1.app.requestSingleInstanceLock();
    if (!isLockObtained) {
        const hasProtocolUrl = process.argv.some((arg) => arg.startsWith(protocol_handler_1.PROTOCOL_PREFIX));
        if (!hasProtocolUrl) {
            console.log('Another instance is already running. Exiting.');
        }
        // Force immediate exit without waiting for graceful shutdown
        process.exit(0);
    }
    else {
        console.log('Start app...');
        (0, start_app_1.startApp)();
    }
}
else {
    (0, start_app_1.startApp)();
}
//# sourceMappingURL=main.js.map