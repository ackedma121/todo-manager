"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alertDialog = exports.confirmDialog = void 0;
const app_constants_1 = require("../app.constants");
/**
 * Workaround for Electron focus bug after native dialogs.
 * When native confirm() or alert() dialogs are shown and closed in Electron,
 * input elements lose focus and become unresponsive.
 *
 * See: https://github.com/electron/electron/issues/19977
 * See: https://github.com/electron/electron/issues/20821
 */
const restoreFocusAfterNativeDialog = (previouslyFocusedElement) => {
    if (app_constants_1.IS_ELECTRON) {
        setTimeout(() => {
            window.blur();
            window.focus();
            // Restore focus to the previously focused element
            if (previouslyFocusedElement &&
                typeof previouslyFocusedElement.focus === 'function') {
                previouslyFocusedElement.focus();
            }
        }, 0);
    }
};
/**
 * Wrapper around native confirm() that fixes Electron focus bug.
 * Use this instead of window.confirm() or confirm().
 */
const confirmDialog = (message) => {
    const previouslyFocusedElement = document.activeElement;
    const result = window.confirm(message);
    restoreFocusAfterNativeDialog(previouslyFocusedElement);
    return result;
};
exports.confirmDialog = confirmDialog;
/**
 * Wrapper around native alert() that fixes Electron focus bug.
 * Use this instead of window.alert() or alert().
 */
const alertDialog = (message) => {
    const previouslyFocusedElement = document.activeElement;
    window.alert(message);
    restoreFocusAfterNativeDialog(previouslyFocusedElement);
};
exports.alertDialog = alertDialog;
//# sourceMappingURL=native-dialogs.js.map