"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdleTimeHandler = void 0;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const readline_1 = require("readline");
const util_1 = require("util");
const electron_1 = require("electron");
const main_1 = __importDefault(require("electron-log/main"));
const CONFIG_1 = require("./CONFIG");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
const log = main_1.default.scope('IdleTimeHandler');
const WAYLAND_IDLE_HELPER_READY_TIMEOUT_MS = 3000;
const WAYLAND_IDLE_HELPER_KILL_TIMEOUT_MS = 500;
const WAYLAND_IDLE_HELPER_FAILURE_THRESHOLD = 3;
const WAYLAND_IDLE_NOTIFY_RETRY_INTERVAL_MS = 60_000;
const WAYLAND_IDLE_NOTIFY_DEMOTION_COOLDOWN_MS = 5 * 60_000;
class IdleTimeHandler {
    _environment;
    _methodDetectionPromise = null;
    _workingMethod = 'none';
    _waylandIdleHelperProcess = null;
    _waylandIdleHelperReady = false;
    _waylandIdleHelperReadyPromise = null;
    _waylandIdleSinceMs = null;
    _waylandIdleHelperFailureCount = 0;
    _waylandIdleNotifyPromotionPromise = null;
    _lastWaylandIdleNotifyRetryMs = 0;
    _lastWaylandIdleNotifyDemotionMs = 0;
    _waylandHelperTimeoutMs = CONFIG_1.CONFIG.MIN_IDLE_TIME;
    _resetWaylandIdleAfterResume = () => {
        this._waylandIdleSinceMs = null;
    };
    constructor() {
        this._environment = this._detectEnvironment();
        this._methodDetectionPromise = this._initializeWorkingMethod();
        electron_1.powerMonitor.on('resume', this._resetWaylandIdleAfterResume);
    }
    _detectEnvironment() {
        const sessionType = process.env.XDG_SESSION_TYPE;
        const currentDesktop = process.env.XDG_CURRENT_DESKTOP;
        const waylandDisplay = process.env.WAYLAND_DISPLAY;
        const gnomeShellSession = process.env.GNOME_SHELL_SESSION_MODE;
        const isWayland = sessionType === 'wayland' || !!waylandDisplay;
        const normalizedDesktop = currentDesktop?.toLowerCase() ?? '';
        const isGnomeDesktop = normalizedDesktop.includes('gnome') ||
            normalizedDesktop.includes('ubuntu') ||
            !!gnomeShellSession;
        const isGnomeWayland = isWayland && isGnomeDesktop;
        const isSnap = !!process.env.SNAP || !!process.env.SNAP_NAME;
        const environment = {
            isWayland,
            isGnomeWayland,
            isSnap,
            sessionType,
            currentDesktop,
            waylandDisplay,
            gnomeShellSession,
        };
        log.debug('Environment detection:', environment);
        return environment;
    }
    get currentMethod() {
        return this._workingMethod;
    }
    dispose() {
        electron_1.powerMonitor.off('resume', this._resetWaylandIdleAfterResume);
        const child = this._waylandIdleHelperProcess;
        if (child) {
            this._stopWaylandIdleHelperProcess(child);
        }
        this._resetWaylandIdleHelperState();
    }
    async getIdleTime() {
        const methodUsed = await this._ensureWorkingMethod();
        this._maybePromoteToWaylandIdleNotify(methodUsed);
        switch (methodUsed) {
            case 'powerMonitor':
                try {
                    return electron_1.powerMonitor.getSystemIdleTime() * 1000;
                }
                catch (error) {
                    this._logError('powerMonitor failed', error);
                    return 0;
                }
            case 'gnomeDBus':
                try {
                    const result = await this._getGnomeIdleTime();
                    return result ?? 0;
                }
                catch (error) {
                    this._logError('GNOME DBus error', error);
                    return 0;
                }
            case 'waylandIdleNotify':
                try {
                    const isReady = await this._ensureWaylandIdleHelperStarted();
                    if (!isReady || this._waylandIdleSinceMs === null) {
                        if (!isReady) {
                            this._handleWaylandIdleHelperFailure();
                        }
                        return 0;
                    }
                    this._waylandIdleHelperFailureCount = 0;
                    return Math.max(0, Date.now() - this._waylandIdleSinceMs);
                }
                catch (error) {
                    this._logError('Wayland idle-notify helper error', error);
                    this._handleWaylandIdleHelperFailure();
                    return 0;
                }
            case 'xprintidle':
                try {
                    const result = await this._getXprintidleTime();
                    return result ?? 0;
                }
                catch (error) {
                    this._logError('xprintidle error', error);
                    return 0;
                }
            case 'loginctl':
                try {
                    const result = await this._getLoginctlIdleTime();
                    return result ?? 0;
                }
                catch (error) {
                    this._logError('loginctl error', error);
                    return 0;
                }
            case 'none':
            default:
                this._logError('No working idle detection method available', undefined);
                return 0;
        }
    }
    async _initializeWorkingMethod() {
        try {
            const method = await this._determineWorkingMethod();
            this._workingMethod = method;
            log.info(`Idle detection method ready: ${method}`);
            return method;
        }
        catch (error) {
            log.warn('Idle detection initialization failed', error);
            this._workingMethod = 'none';
            return 'none';
        }
    }
    async _ensureWorkingMethod() {
        if (!this._methodDetectionPromise) {
            this._methodDetectionPromise = this._initializeWorkingMethod();
        }
        return this._methodDetectionPromise;
    }
    _maybePromoteToWaylandIdleNotify(currentMethod) {
        if (!this._environment.isWayland ||
            currentMethod === 'gnomeDBus' ||
            currentMethod === 'waylandIdleNotify' ||
            this._waylandIdleNotifyPromotionPromise) {
            return;
        }
        const now = Date.now();
        if (this._isWaylandIdleNotifyDemotionCoolingDown(now)) {
            return;
        }
        if (this._lastWaylandIdleNotifyRetryMs &&
            now - this._lastWaylandIdleNotifyRetryMs < WAYLAND_IDLE_NOTIFY_RETRY_INTERVAL_MS) {
            return;
        }
        // Stamp before the async helper-ready attempt so repeated idle polls do not
        // start duplicate helper processes while the up-to-3s readiness check runs.
        this._lastWaylandIdleNotifyRetryMs = now;
        void this._tryPromoteToWaylandIdleNotify();
    }
    _isWaylandIdleNotifyDemotionCoolingDown(now = Date.now()) {
        return (!!this._lastWaylandIdleNotifyDemotionMs &&
            now - this._lastWaylandIdleNotifyDemotionMs <
                WAYLAND_IDLE_NOTIFY_DEMOTION_COOLDOWN_MS);
    }
    async _tryPromoteToWaylandIdleNotify() {
        this._waylandIdleNotifyPromotionPromise = this._ensureWaylandIdleHelperStarted()
            .then((works) => {
            if (!works) {
                return;
            }
            log.info('Promoted idle detection method to waylandIdleNotify');
            this._workingMethod = 'waylandIdleNotify';
            this._methodDetectionPromise = Promise.resolve('waylandIdleNotify');
            this._lastWaylandIdleNotifyDemotionMs = 0;
        })
            .catch((error) => {
            log.debug('Wayland idle-notify promotion failed', error);
        })
            .finally(() => {
            this._waylandIdleNotifyPromotionPromise = null;
        });
        await this._waylandIdleNotifyPromotionPromise;
    }
    async _determineWorkingMethod() {
        log.debug('Determining idle detection method...');
        if (!this._environment.isWayland) {
            log.debug('Using powerMonitor for non-Wayland session');
            return 'powerMonitor';
        }
        for (const candidate of this._buildWaylandCandidates()) {
            log.debug(`Testing ${candidate.name}...`);
            try {
                const works = await candidate.test();
                if (works) {
                    log.info(`Selected ${candidate.name} for idle detection`);
                    return candidate.name;
                }
                log.debug(`${candidate.name} test failed`);
            }
            catch (error) {
                log.warn(`${candidate.name} test error`, error);
            }
        }
        log.warn('No working idle detection method found for Wayland. Idle detection will be disabled.');
        return 'none';
    }
    _buildWaylandCandidates() {
        const candidates = [];
        if (this._environment.isGnomeWayland) {
            candidates.push({
                name: 'gnomeDBus',
                test: async () => {
                    try {
                        const idleTime = await this._getGnomeIdleTime();
                        return idleTime !== null;
                    }
                    catch (error) {
                        if (this._environment.isSnap) {
                            log.debug('GNOME DBus test failed in snap environment', error);
                        }
                        return false;
                    }
                },
            });
        }
        if (this._isWaylandIdleNotifyDemotionCoolingDown()) {
            log.debug('Skipping waylandIdleNotify during demotion cooldown');
        }
        else {
            candidates.push({
                name: 'waylandIdleNotify',
                test: async () => this._ensureWaylandIdleHelperStarted(),
            });
        }
        candidates.push({
            name: 'xprintidle',
            test: async () => {
                try {
                    const idleTime = await this._getXprintidleTime();
                    return idleTime !== null;
                }
                catch {
                    return false;
                }
            },
        });
        if (this._environment.isSnap) {
            log.debug('Skipping loginctl in snap environment');
        }
        else {
            candidates.push({
                name: 'loginctl',
                test: async () => {
                    try {
                        const idleTime = await this._getLoginctlIdleTime();
                        return idleTime !== null;
                    }
                    catch {
                        return false;
                    }
                },
            });
        }
        return candidates;
    }
    async _getGnomeIdleTime() {
        const isSnap = this._environment.isSnap;
        if (isSnap) {
            log.debug('Attempting GNOME idle detection inside snap environment');
        }
        let command = 'gdbus call --session --dest org.gnome.Mutter.IdleMonitor --object-path /org/gnome/Mutter/IdleMonitor/Core --method org.gnome.Mutter.IdleMonitor.GetIdletime';
        try {
            await execAsync('which gdbus', { timeout: 1000 });
        }
        catch {
            if (isSnap) {
                log.warn('gdbus unavailable in snap environment, skipping dbus-send fallback to avoid libdbus mismatch');
                return null;
            }
            command =
                'dbus-send --print-reply --dest=org.gnome.Mutter.IdleMonitor /org/gnome/Mutter/IdleMonitor/Core org.gnome.Mutter.IdleMonitor.GetIdletime';
        }
        let stdout;
        try {
            const result = await execAsync(command, { timeout: 5000 });
            stdout = result.stdout;
        }
        catch (error) {
            if (isSnap) {
                log.warn('gdbus idle monitor failed in snap environment', error);
                return null;
            }
            throw error;
        }
        const match = stdout.match(/uint64\s+(\d+)|(?:\(uint64\s+)?(\d+)(?:,\))?/);
        if (match) {
            const idleMs = parseInt(match[1] || match[2], 10);
            if (idleMs >= 0 && idleMs < Number.MAX_SAFE_INTEGER) {
                return idleMs;
            }
        }
        return null;
    }
    async _ensureWaylandIdleHelperStarted() {
        if (this._waylandIdleHelperReady && this._waylandIdleHelperProcess) {
            return true;
        }
        if (this._waylandIdleHelperReadyPromise) {
            return this._waylandIdleHelperReadyPromise;
        }
        const helperPath = this._resolveWaylandIdleHelperPath();
        if (!helperPath) {
            return false;
        }
        this._waylandIdleHelperReadyPromise = new Promise((resolve) => {
            let isSettled = false;
            const settle = (value) => {
                if (isSettled) {
                    return;
                }
                isSettled = true;
                resolve(value);
            };
            const child = (0, child_process_1.spawn)(helperPath, ['--timeout-ms', String(this._waylandHelperTimeoutMs)], {
                stdio: ['pipe', 'pipe', 'pipe'],
            });
            child.unref();
            this._waylandIdleHelperProcess = child;
            this._waylandIdleHelperReady = false;
            this._waylandIdleSinceMs = null;
            const readyTimeout = setTimeout(() => {
                log.warn('Wayland idle helper did not become ready in time');
                this._stopWaylandIdleHelperProcess(child);
                if (this._waylandIdleHelperProcess === child) {
                    this._resetWaylandIdleHelperState();
                }
                settle(false);
            }, WAYLAND_IDLE_HELPER_READY_TIMEOUT_MS);
            const stdout = (0, readline_1.createInterface)({ input: child.stdout });
            const stderr = (0, readline_1.createInterface)({ input: child.stderr });
            let isOutputClosed = false;
            const closeOutput = () => {
                if (isOutputClosed) {
                    return;
                }
                isOutputClosed = true;
                stdout.close();
                stderr.close();
            };
            stdout.on('line', (line) => {
                const message = line.trim();
                if (!message) {
                    return;
                }
                if (message === 'ready') {
                    clearTimeout(readyTimeout);
                    this._waylandIdleHelperReady = true;
                    this._waylandIdleHelperFailureCount = 0;
                    settle(true);
                    return;
                }
                if (message === 'idle') {
                    this._waylandIdleSinceMs = Date.now() - this._waylandHelperTimeoutMs;
                    return;
                }
                if (message === 'resumed') {
                    this._waylandIdleSinceMs = null;
                    return;
                }
                log.debug(`Wayland idle helper sent unexpected message: ${message}`);
            });
            stderr.on('line', (line) => {
                log.debug(`Wayland idle helper stderr: ${line}`);
            });
            child.on('error', (error) => {
                clearTimeout(readyTimeout);
                closeOutput();
                log.warn('Failed to start Wayland idle helper', error);
                if (this._waylandIdleHelperProcess === child) {
                    this._resetWaylandIdleHelperState();
                }
                settle(false);
            });
            child.on('exit', (code, signal) => {
                clearTimeout(readyTimeout);
                closeOutput();
                if (this._waylandIdleHelperProcess !== child) {
                    settle(false);
                    return;
                }
                if (this._waylandIdleHelperReady) {
                    log.warn(`Wayland idle helper exited (code=${code ?? 'null'}, signal=${signal ?? 'null'})`);
                }
                this._resetWaylandIdleHelperState();
                settle(false);
            });
        }).finally(() => {
            this._waylandIdleHelperReadyPromise = null;
        });
        return this._waylandIdleHelperReadyPromise;
    }
    _resetWaylandIdleHelperState() {
        this._waylandIdleHelperProcess = null;
        this._waylandIdleHelperReady = false;
        this._waylandIdleSinceMs = null;
    }
    _stopWaylandIdleHelperProcess(child) {
        if (child.exitCode !== null || child.signalCode !== null) {
            return;
        }
        let didExit = false;
        child.once('exit', () => {
            didExit = true;
        });
        child.kill('SIGTERM');
        const killTimer = setTimeout(() => {
            if (!didExit && child.exitCode === null && child.signalCode === null) {
                child.kill('SIGKILL');
            }
        }, WAYLAND_IDLE_HELPER_KILL_TIMEOUT_MS);
        killTimer.unref();
    }
    _handleWaylandIdleHelperFailure() {
        this._waylandIdleHelperFailureCount += 1;
        if (this._waylandIdleHelperFailureCount < WAYLAND_IDLE_HELPER_FAILURE_THRESHOLD) {
            return;
        }
        log.warn('Wayland idle helper failed repeatedly; re-detecting idle method');
        this._waylandIdleHelperFailureCount = 0;
        this._lastWaylandIdleNotifyDemotionMs = Date.now();
        this._workingMethod = 'none';
        this._methodDetectionPromise = null;
    }
    _resolveWaylandIdleHelperPath() {
        const helperPath = electron_1.app.isPackaged
            ? path_1.default.join(path_1.default.dirname(process.execPath), 'wayland-idle-helper')
            : path_1.default.join(__dirname, 'bin', 'wayland-idle-helper');
        if (!(0, fs_1.existsSync)(helperPath)) {
            log.debug(`Wayland idle helper binary not found at ${helperPath}`);
            return null;
        }
        return helperPath;
    }
    async _getLoginctlIdleTime() {
        const { stdout } = await execAsync('loginctl show-session -p IdleSinceHint', {
            timeout: 3000,
        });
        const match = stdout.match(/IdleSinceHint=(\d+)/);
        if (match && match[1]) {
            const idleSince = parseInt(match[1], 10);
            if (idleSince === 0) {
                return 0;
            }
            if (idleSince > 0) {
                const nowMs = Date.now() * 1000;
                const idleMs = nowMs - idleSince;
                if (idleMs >= 0 && idleMs < Number.MAX_SAFE_INTEGER) {
                    return Math.floor(idleMs / 1000);
                }
            }
        }
        return null;
    }
    async _getXprintidleTime() {
        const { stdout } = await execAsync('xprintidle', { timeout: 3000 });
        const idleMs = parseInt(stdout.trim(), 10);
        if (!isNaN(idleMs) && idleMs >= 0) {
            return idleMs;
        }
        return null;
    }
    _logError(context, error) {
        log.debug(`${context} (falling back to 0):`, error);
    }
}
exports.IdleTimeHandler = IdleTimeHandler;
//# sourceMappingURL=idle-time-handler.js.map