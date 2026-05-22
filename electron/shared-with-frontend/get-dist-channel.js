"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDistChannel = void 0;
/**
 * Detects which distribution channel the running Electron app belongs to.
 * Returns `null` on unknown platforms.
 *
 * Shared between the Electron main process (tray GUID selection) and the
 * preload bridge (channel suffix appended to the diagnostic version string).
 * Safe to call from preload: only reads `process` / `process.env`.
 *
 * Note: deb vs rpm cannot be told apart at runtime (electron-builder sets no
 * env var for native packages), so both report `linux-native`.
 */
const getDistChannel = () => {
    const p = process;
    switch (process.platform) {
        case 'win32':
            if (process.env.PORTABLE_EXECUTABLE_DIR) {
                return 'win-portable';
            }
            return p.windowsStore ? 'win-store' : 'win-nsis';
        case 'darwin':
            return p.mas ? 'mac-store' : 'mac-dmg';
        case 'linux':
            if (process.env.APPIMAGE) {
                return 'linux-appimage';
            }
            if (process.env.SNAP) {
                return 'linux-snap';
            }
            if (process.env.FLATPAK_ID) {
                return 'linux-flatpak';
            }
            return 'linux-native';
        default:
            return null;
    }
};
exports.getDistChannel = getDistChannel;
//# sourceMappingURL=get-dist-channel.js.map