"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IS_GNOME_DESKTOP = exports.IS_MAC = void 0;
exports.IS_MAC = process.platform === 'darwin';
exports.IS_GNOME_DESKTOP = process.platform === 'linux' &&
    [
        process.env.XDG_CURRENT_DESKTOP,
        process.env.XDG_SESSION_DESKTOP,
        process.env.DESKTOP_SESSION,
        process.env.GNOME_SHELL_SESSION_MODE,
    ]
        .filter((v) => !!v)
        .map((v) => v.toLowerCase())
        .some((v) => v.includes('gnome') || v.includes('ubuntu'));
//# sourceMappingURL=common.const.js.map