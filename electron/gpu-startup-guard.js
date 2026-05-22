"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.markGpuStartupSuccess = exports.evaluateGpuStartupGuard = void 0;
const fs = __importStar(require("fs"));
const path_1 = require("path");
const main_1 = require("electron-log/main");
// Content-based crash marker: a JSON-encoded `{ ts, electronVersion }` is
// written whenever a launch is in flight and removed on IPC.APP_READY.
// A leftover file therefore means the previous launch never finished
// booting, which on Snap/Flatpak is overwhelmingly a GPU-process init
// failure (Mesa/libgbm ABI drift against the core22 snap runtime, missing
// DRI nodes under confinement). The marker is ignored if older than
// STALE_THRESHOLD_MS (suspend/SIGKILL false-negatives) or if the Electron
// version has changed since it was written (stale marker from a previous
// build should not trigger recovery).
const MARKER_FILE = '.gpu-launch-incomplete';
const STALE_THRESHOLD_MS = 5 * 60 * 1000;
// Leftovers from earlier iterations of this guard. Cleaned up on startup
// so users who ran an intermediate build don't carry stale state.
const LEGACY_MARKER_FILES = ['.gpu-startup-state', '.gpu-startup-state.json'];
const isTruthyEnv = (v) => !!v && /^(1|true|yes|on)$/i.test(v.trim());
const readMarker = (path) => {
    let raw;
    try {
        raw = fs.readFileSync(path, 'utf8');
    }
    catch (e) {
        if (e.code !== 'ENOENT') {
            (0, main_1.warn)('gpu-startup-guard: failed to read marker', e);
        }
        return null;
    }
    if (!raw)
        return null;
    try {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.ts !== 'number' || typeof parsed?.electronVersion !== 'string') {
            return null;
        }
        return { ts: parsed.ts, electronVersion: parsed.electronVersion };
    }
    catch {
        return null;
    }
};
let markerPath = null;
/**
 * Must run after `app.setPath('userData', ...)` and before
 * `app.whenReady()`. Only auto-detects under Snap/Flatpak confinement on
 * Linux — the failure mode this guards against is specific to confined
 * packages with drifting Mesa stacks. `SP_DISABLE_GPU` / `SP_ENABLE_GPU`
 * env vars work everywhere.
 */
const evaluateGpuStartupGuard = (userDataPath) => {
    const isConfinedLinux = process.platform === 'linux' && (!!process.env.SNAP || !!process.env.FLATPAK_ID);
    // Set the module-level marker path unconditionally on confined Linux so
    // `markGpuStartupSuccess` can clean up a stale marker even when this
    // launch took an env-var override path and never checked it.
    if (isConfinedLinux) {
        markerPath = (0, path_1.join)(userDataPath, MARKER_FILE);
    }
    if (isTruthyEnv(process.env.SP_ENABLE_GPU)) {
        return { disableGpu: false, reason: null, markerPath };
    }
    if (isTruthyEnv(process.env.SP_DISABLE_GPU)) {
        return { disableGpu: true, reason: 'env', markerPath };
    }
    if (!isConfinedLinux) {
        // Reset module-level state so a second call (tests, reinit) doesn't
        // leak a previous confined-launch's path into markGpuStartupSuccess().
        markerPath = null;
        return { disableGpu: false, reason: null, markerPath: null };
    }
    // Narrow markerPath for fs calls below — it was set on the
    // isConfinedLinux branch above, but TS can't track module-let
    // assignment across the early returns.
    const activeMarker = markerPath;
    for (const old of LEGACY_MARKER_FILES) {
        try {
            fs.unlinkSync((0, path_1.join)(userDataPath, old));
        }
        catch (e) {
            if (e.code !== 'ENOENT') {
                (0, main_1.warn)('gpu-startup-guard: failed to remove legacy marker', e);
            }
        }
    }
    // A leftover marker only counts as a previous crash if it's recent AND
    // matches the current Electron version. Older / mismatched markers are
    // treated as "clean" — a crash from a different Electron or from more
    // than STALE_THRESHOLD_MS ago is almost certainly a systemd SIGKILL,
    // suspend-mid-boot, or post-upgrade residue, not a GPU init loop.
    const marker = readMarker(activeMarker);
    const previousCrash = marker !== null &&
        Date.now() - marker.ts < STALE_THRESHOLD_MS &&
        marker.electronVersion === process.versions.electron;
    // mkdirSync is load-bearing on first-ever install: Electron's
    // `app.setPath('userData', ...)` does NOT create the directory, so
    // $SNAP_USER_COMMON/.config/superproductivity may not exist yet on the
    // first launch of a fresh Snap install. Without this, writeFileSync
    // would fail silently and the guard would never write a marker.
    try {
        fs.mkdirSync(userDataPath, { recursive: true });
        const content = {
            ts: Date.now(),
            electronVersion: process.versions.electron,
        };
        fs.writeFileSync(activeMarker, JSON.stringify(content));
    }
    catch (e) {
        (0, main_1.warn)('gpu-startup-guard: failed to write marker', e);
    }
    return {
        disableGpu: previousCrash,
        reason: previousCrash ? 'crash-recovery' : null,
        markerPath: activeMarker,
    };
};
exports.evaluateGpuStartupGuard = evaluateGpuStartupGuard;
/**
 * Clears the crash marker. Must be preceded by `evaluateGpuStartupGuard`
 * in the same process — relies on the module-level `markerPath` that
 * `evaluateGpuStartupGuard` sets. No-op otherwise.
 *
 * Intended to be called from the `IPC.APP_READY` handler (after Angular
 * boot), not from `ready-to-show`: a blank/broken renderer can still
 * paint a first frame, and clearing the marker on that signal would
 * defeat the crash-recovery path.
 */
const markGpuStartupSuccess = () => {
    if (!markerPath)
        return;
    try {
        fs.unlinkSync(markerPath);
    }
    catch (e) {
        if (e.code !== 'ENOENT') {
            // Non-ENOENT failure means the marker is still there. Next launch
            // will unnecessarily disable GPU — log so the cause is diagnosable.
            (0, main_1.warn)('gpu-startup-guard: failed to clear marker', e);
        }
    }
};
exports.markGpuStartupSuccess = markGpuStartupSuccess;
//# sourceMappingURL=gpu-startup-guard.js.map