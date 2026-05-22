"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HISTORY_STATE = exports.HANDLED_ERROR_PROP_STR = exports.THEME_COLOR_MAP = exports.HelperClasses = exports.BodyClass = exports.CORS_SKIP_EXTRA_HEADERS = exports.DRAG_DELAY_FOR_TOUCH = exports.TRACKING_INTERVAL = exports.IS_APPLE_SILICON = exports.IS_GNOME_DESKTOP = exports.IS_WEB_BROWSER = exports.IS_ELECTRON = void 0;
const is_android_web_view_1 = require("./util/is-android-web-view");
exports.IS_ELECTRON = navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
// effectively IS_BROWSER
exports.IS_WEB_BROWSER = !exports.IS_ELECTRON && !is_android_web_view_1.IS_ANDROID_WEB_VIEW;
exports.IS_GNOME_DESKTOP = exports.IS_ELECTRON && window.ea.isGnomeDesktop();
// True only inside the Electron build — preload exposes process.arch.
// Web builds can't reliably distinguish Apple Silicon from Intel and stay false.
exports.IS_APPLE_SILICON = exports.IS_ELECTRON && window.ea.isAppleSilicon();
exports.TRACKING_INTERVAL = 1000;
exports.DRAG_DELAY_FOR_TOUCH = 500;
// TODO use
// const CORS_SKIP_EXTRA_HEADER_PROP = 'sp_cors_skip' as const;
// export const CORS_SKIP_EXTRA_HEADERS: { [name: string]: string } = IS_ANDROID_WEB_VIEW
//   ? ({
//       [CORS_SKIP_EXTRA_HEADER_PROP]: 'true',
//     } as const)
//   : {};
exports.CORS_SKIP_EXTRA_HEADERS = is_android_web_view_1.IS_ANDROID_WEB_VIEW
    ? {}
    : {};
var BodyClass;
(function (BodyClass) {
    BodyClass["isElectron"] = "isElectron";
    BodyClass["isWeb"] = "isWeb";
    BodyClass["isMac"] = "isMac";
    BodyClass["isNoMac"] = "isNoMac";
    BodyClass["isNoFirefox"] = "isNoFirefox";
    BodyClass["isExtension"] = "isExtension";
    BodyClass["isAdvancedFeatures"] = "isAdvancedFeatures";
    BodyClass["isNoAdvancedFeatures"] = "isNoAdvancedFeatures";
    BodyClass["isTouchOnly"] = "isTouchOnly";
    BodyClass["isNoTouchOnly"] = "isNoTouchOnly";
    BodyClass["isTouchPrimary"] = "isTouchPrimary";
    BodyClass["isMousePrimary"] = "isMousePrimary";
    BodyClass["isLightTheme"] = "isLightTheme";
    BodyClass["isDarkTheme"] = "isDarkTheme";
    BodyClass["isDisableBackgroundTint"] = "isDisableBackgroundTint";
    BodyClass["isDisableAnimations"] = "isDisableAnimations";
    BodyClass["isObsidianStyleHeader"] = "isObsidianStyleHeader";
    BodyClass["isDataImportInProgress"] = "isDataImportInProgress";
    BodyClass["hasBgImage"] = "hasBgImage";
    BodyClass["hasMobileBottomNav"] = "hasMobileBottomNav";
    BodyClass["isAndroidKeyboardShown"] = "isAndroidKeyboardShown";
    BodyClass["isAndroidKeyboardHidden"] = "isAndroidKeyboardHidden";
    BodyClass["isFullScreen"] = "isFullScreen";
    BodyClass["isAddTaskBarOpen"] = "isAddTaskBarOpen";
    BodyClass["isMaterialSymbolsLoaded"] = "isMaterialSymbolsLoaded";
    // iOS-specific classes
    BodyClass["isIOS"] = "isIOS";
    BodyClass["isIPad"] = "isIPad";
    BodyClass["isNativeMobile"] = "isNativeMobile";
    BodyClass["isKeyboardVisible"] = "isKeyboardVisible";
})(BodyClass || (exports.BodyClass = BodyClass = {}));
var HelperClasses;
(function (HelperClasses) {
    HelperClasses["isHideForAdvancedFeatures"] = "isHideForAdvancedFeatures";
    HelperClasses["isHideForNoAdvancedFeatures"] = "isHideForNoAdvancedFeatures";
})(HelperClasses || (exports.HelperClasses = HelperClasses = {}));
/* eslint-disable @typescript-eslint/naming-convention */
var THEME_COLOR_MAP;
(function (THEME_COLOR_MAP) {
    THEME_COLOR_MAP["light-blue"] = "#03a9f4";
    THEME_COLOR_MAP["pink"] = "#e91e63";
    THEME_COLOR_MAP["indigo"] = "#3f51b5";
    THEME_COLOR_MAP["purple"] = "#9c27b0";
    THEME_COLOR_MAP["deep-purple"] = "#673ab7";
    THEME_COLOR_MAP["blue"] = "#2196f3";
    THEME_COLOR_MAP["cyan"] = "#00bcd4";
    THEME_COLOR_MAP["teal"] = "#009688";
    THEME_COLOR_MAP["green"] = "#4caf50";
    THEME_COLOR_MAP["light-green"] = "#8bc34a";
    THEME_COLOR_MAP["lime"] = "#cddc39";
    THEME_COLOR_MAP["yellow"] = "#ffeb3b";
    THEME_COLOR_MAP["amber"] = "#ffc107";
    THEME_COLOR_MAP["orange"] = "#ff9800";
    THEME_COLOR_MAP["deep-orange"] = "#ff5722";
    THEME_COLOR_MAP["brown"] = "#795548";
    THEME_COLOR_MAP["grey"] = "#9e9e9e";
    THEME_COLOR_MAP["blue-grey"] = "#607d8b";
})(THEME_COLOR_MAP || (exports.THEME_COLOR_MAP = THEME_COLOR_MAP = {}));
exports.HANDLED_ERROR_PROP_STR = 'HANDLED_ERROR_PROP';
/**
 * Constants representing history state keys.
 * Used in the `window.history.pushState/replaceState` methods when opening an overlay
 * that can later be closed by pressing the "back" button in the browser or mobile app.
 *
 * ATTENTION: `window.history.state` can be `null`.
 * Always use optional chaining: `window.history.state?.[HISTORY_STATE.MOBILE_NAVIGATION]`
 */
exports.HISTORY_STATE = {
    MOBILE_NAVIGATION: 'mobileSideNav',
    TASK_DETAIL_PANEL: 'taskDetailPanel',
    DIALOG_FULLSCREEN_MARKDOWN: 'dialogFullscreenMarkdown',
    NOTES: 'notes',
};
//# sourceMappingURL=app.constants.js.map