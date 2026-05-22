"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandlerWithFrontendInform = void 0;
const main_window_1 = require("./main-window");
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const main_1 = require("electron-log/main");
const WAIT_FOR_WIN_TIMEOUT_DURATION = 4000;
const errorHandlerWithFrontendInform = (e = 'UNDEFINED ERROR', additionalLogInfo) => {
    const errObj = new Error(e);
    if (_isReadyForFrontEndError()) {
        _handleError(e, additionalLogInfo, errObj);
    }
    else {
        // try again a little later, when window might be ready
        setTimeout(() => {
            _handleError(e, additionalLogInfo, errObj);
        }, WAIT_FOR_WIN_TIMEOUT_DURATION);
    }
};
exports.errorHandlerWithFrontendInform = errorHandlerWithFrontendInform;
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function _isReadyForFrontEndError() {
    const mainWin = (0, main_window_1.getWin)();
    const isAppReady = (0, main_window_1.getIsAppReady)();
    return mainWin && mainWin.webContents && isAppReady;
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function _handleError(e, additionalLogInfo, errObj) {
    const mainWin = (0, main_window_1.getWin)();
    const stack = errObj.stack;
    console.error('ERR', e);
    (0, main_1.log)(stack);
    (0, main_1.error)(e, stack);
    if (additionalLogInfo) {
        (0, main_1.log)('Additional Error info: ', additionalLogInfo);
    }
    if (_isReadyForFrontEndError()) {
        mainWin.webContents.send(ipc_events_const_1.IPC.ERROR, {
            error: e,
            errorStr: _getErrorStr(e),
            stack,
        });
    }
    else {
        (0, main_1.error)('Electron Error: Frontend not loaded. Could not send error to renderer.');
        throw errObj;
    }
}
const OBJECT_OBJECT_STR = '[object Object]';
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function _getErrorStr(e) {
    if (typeof e === 'string') {
        return e;
    }
    if (e == null) {
        return 'Unknown error';
    }
    // Check for message property first (standard Error and custom errors)
    if (typeof e.message === 'string' && e.message) {
        return e.message;
    }
    if (e instanceof Error) {
        return e.toString();
    }
    // Check for name property
    if (typeof e.name === 'string' && e.name) {
        return e.name;
    }
    if (typeof e === 'object') {
        try {
            const jsonStr = JSON.stringify(e);
            if (jsonStr && jsonStr !== '{}') {
                return jsonStr;
            }
        }
        catch {
            // Circular reference - fall through
        }
        // Try toString but check for [object Object]
        const str = String(e);
        if (str && str !== OBJECT_OBJECT_STR) {
            return str;
        }
    }
    return 'Unknown error (unable to extract message)';
}
//# sourceMappingURL=error-handler-with-frontend-inform.js.map