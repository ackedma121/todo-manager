"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IS_ANDROID_WEB_VIEW_TOKEN = exports.IS_F_DROID_APP = exports.IS_ANDROID_WEB_VIEW = void 0;
const core_1 = require("@angular/core");
exports.IS_ANDROID_WEB_VIEW = !!window.SUPAndroid;
exports.IS_F_DROID_APP = !!window.SUPFDroid;
/**
 * Injection token for IS_ANDROID_WEB_VIEW to enable testing.
 * Use this in effects/services that need to be unit tested.
 */
exports.IS_ANDROID_WEB_VIEW_TOKEN = new core_1.InjectionToken('IS_ANDROID_WEB_VIEW', {
    providedIn: 'root',
    factory: () => exports.IS_ANDROID_WEB_VIEW,
});
//# sourceMappingURL=is-android-web-view.js.map