"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.devError = exports._resetDevErrorState = void 0;
const environment_1 = require("../../environments/environment");
const log_1 = require("../core/log");
const native_dialogs_1 = require("./native-dialogs");
let isShowAlert = true;
/** @internal - for testing only */
const _resetDevErrorState = () => {
    isShowAlert = true;
};
exports._resetDevErrorState = _resetDevErrorState;
const devError = (errStr) => {
    if (environment_1.environment.production) {
        log_1.Log.err(errStr);
        // TODO add super simple snack message if possible
    }
    else {
        if (isShowAlert) {
            (0, native_dialogs_1.alertDialog)('devERR: ' + errStr);
            isShowAlert = false;
        }
        if ((0, native_dialogs_1.confirmDialog)(`Throw an error for error? ––– ${errStr}`)) {
            throw new Error(errStr);
        }
    }
};
exports.devError = devError;
//# sourceMappingURL=dev-error.js.map