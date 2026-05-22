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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setWasMaximizedBeforeHide = exports.getWasMaximizedBeforeHide = exports.createWindow = exports.getIsAppReady = exports.getWin = void 0;
const electron_window_state_1 = __importDefault(require("electron-window-state"));
const electron_1 = require("electron");
const error_handler_with_frontend_inform_1 = require("./error-handler-with-frontend-inform");
const path = __importStar(require("path"));
const path_1 = require("path");
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const fs_1 = require("fs");
const main_1 = require("electron-log/main");
const common_const_1 = require("./common.const");
const task_widget_1 = require("./task-widget/task-widget");
const indicator_1 = require("./indicator");
const shared_state_1 = require("./shared-state");
const simple_store_1 = require("./simple-store");
const simple_store_const_1 = require("./shared-with-frontend/simple-store.const");
const gpu_startup_guard_1 = require("./gpu-startup-guard");
let mainWin;
/**
 * Returns theme-aware background color for titlebar overlay.
 * Semi-transparent to ensure window controls are always visible.
 */
const getTitleBarColor = (isDark) => {
    // Dark: matches --bg (#131314) with 0% opacity (fully transparent)
    // Light: matches --bg (#f8f8f7) with 0% opacity (fully transparent)
    return isDark ? 'rgba(19, 19, 20, 0)' : 'rgba(248, 248, 247, 0)';
};
const mainWinModule = {
    win: undefined,
    isAppReady: false,
};
const getWin = () => {
    if (!mainWinModule.win) {
        throw new Error('No main window');
    }
    return mainWinModule.win;
};
exports.getWin = getWin;
const getIsAppReady = () => {
    return mainWinModule.isAppReady;
};
exports.getIsAppReady = getIsAppReady;
const createWindow = async ({ IS_DEV, ICONS_FOLDER, quitApp, app, customUrl, }) => {
    // make sure the main window isn't already created
    if (mainWin) {
        (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)('Main window already exists');
        return mainWin;
    }
    // workaround for https://github.com/electron/electron/issues/16521
    if (!common_const_1.IS_MAC) {
        electron_1.Menu.setApplicationMenu(null);
    }
    const mainWindowState = (0, electron_window_state_1.default)({
        defaultWidth: 800,
        defaultHeight: 800,
    });
    const simpleStore = await (0, simple_store_1.loadSimpleStoreAll)();
    const persistedIsUseCustomWindowTitleBar = simpleStore[simple_store_const_1.SimpleStoreKey.IS_USE_CUSTOM_WINDOW_TITLE_BAR];
    const legacyIsUseObsidianStyleHeader = simpleStore[simple_store_const_1.SimpleStoreKey.LEGACY_IS_USE_OBSIDIAN_STYLE_HEADER];
    const userPrefersCustomWindowTitleBar = persistedIsUseCustomWindowTitleBar ??
        legacyIsUseObsidianStyleHeader ??
        !common_const_1.IS_GNOME_DESKTOP;
    // GNOME + Wayland combinations can miss native controls when titleBarStyle is hidden.
    // Force native decorations on GNOME to keep window controls available.
    const isUseCustomWindowTitleBar = common_const_1.IS_GNOME_DESKTOP
        ? false
        : userPrefersCustomWindowTitleBar;
    // On macOS use 'hiddenInset' so AppKit positions the traffic lights at the
    // standard inset other native apps use (Notes, Mail, VS Code) instead of
    // crowding the top-left corner. Other platforms keep the existing logic.
    const titleBarStyle = common_const_1.IS_MAC
        ? 'hiddenInset'
        : isUseCustomWindowTitleBar
            ? 'hidden'
            : 'default';
    // Determine initial symbol color based on system theme preference
    const initialSymbolColor = electron_1.nativeTheme.shouldUseDarkColors ? '#fff' : '#000';
    const titleBarOverlay = isUseCustomWindowTitleBar && !common_const_1.IS_MAC
        ? {
            color: getTitleBarColor(electron_1.nativeTheme.shouldUseDarkColors),
            symbolColor: initialSymbolColor,
            height: 44,
        }
        : undefined;
    // The store-screenshot pipeline forces a fixed 1280×800 window so the
    // PNG dimensions match what the Mac App Store accepts (2560×1600 @2x).
    // On laptop displays, menu bar + dock leave less than 800pt available
    // below the menu bar, so by default macOS clamps `setBounds(800)` down
    // to the available area and the captured PNG ends up 20–40 px short of
    // the required height. Setting `enableLargerThanScreen` lets the
    // window keep its configured 800pt outer height regardless. Gated on
    // the env var the screenshot fixture sets so normal users still get
    // the default screen-clamping behavior.
    const isScreenshotMode = process.env.SP_SCREENSHOT_MODE === '1';
    mainWin = new electron_1.BrowserWindow({
        x: mainWindowState.x,
        y: mainWindowState.y,
        width: mainWindowState.width,
        height: mainWindowState.height,
        minHeight: 240,
        minWidth: 300,
        title: IS_DEV ? 'Todo Manager D' : 'Todo Manager',
        titleBarStyle,
        titleBarOverlay,
        enableLargerThanScreen: isScreenshotMode,
        show: false,
        webPreferences: {
            scrollBounce: true,
            backgroundThrottling: false,
            webSecurity: true,
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            // make remote module work with those two settings
            contextIsolation: true,
            // Additional settings for better Linux/Wayland compatibility
            enableBlinkFeatures: 'OverlayScrollbar',
            // Disable spell checker to prevent connections to Google services (#5314)
            // This maintains our "offline-first with zero data collection" promise
            spellcheck: false,
        },
        icon: ICONS_FOLDER + '/icon_256x256.png',
        // Wayland compatibility: disable transparent/frameless features that can cause issues
        transparent: false,
        // frame: true,
    });
    // see: https://pratikpc.medium.com/bypassing-cors-with-electron-ab7eaf331605
    mainWin.webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
        const { requestHeaders } = details;
        removeKeyInAnyCase(requestHeaders, 'Origin');
        removeKeyInAnyCase(requestHeaders, 'Referer');
        removeKeyInAnyCase(requestHeaders, 'Cookie');
        removeKeyInAnyCase(requestHeaders, 'sec-ch-ua');
        removeKeyInAnyCase(requestHeaders, 'sec-ch-ua-mobile');
        removeKeyInAnyCase(requestHeaders, 'sec-ch-ua-platform');
        removeKeyInAnyCase(requestHeaders, 'sec-fetch-dest');
        removeKeyInAnyCase(requestHeaders, 'sec-fetch-mode');
        removeKeyInAnyCase(requestHeaders, 'sec-fetch-site');
        removeKeyInAnyCase(requestHeaders, 'accept-encoding');
        removeKeyInAnyCase(requestHeaders, 'accept-language');
        removeKeyInAnyCase(requestHeaders, 'priority');
        removeKeyInAnyCase(requestHeaders, 'accept');
        // NOTE this is needed for GitHub api requests to work :(
        // office365 needs a User-Agent as well (#4677)
        if (['github.com', 'office365.com', 'outlook.live.com'].includes(new URL(details.url).hostname)) {
            removeKeyInAnyCase(requestHeaders, 'User-Agent');
        }
        callback({ requestHeaders });
    });
    mainWin.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        const { responseHeaders } = details;
        upsertKeyValue(responseHeaders, 'Access-Control-Allow-Origin', ['*']);
        upsertKeyValue(responseHeaders, 'Access-Control-Allow-Headers', ['*']);
        upsertKeyValue(responseHeaders, 'Access-Control-Allow-Methods', ['*']);
        // CORS preflight must return 2xx to pass the browser check. Force all
        // OPTIONS responses to 200 OK unconditionally: some servers reject
        // preflights with 401 (auth required, < 300) or 405 (>= 300), both of
        // which the browser rejects even with the injected CORS headers.
        const statusLine = details.method === 'OPTIONS' ? 'HTTP/1.1 200 OK' : undefined;
        callback({
            responseHeaders,
            statusLine,
        });
    });
    // Deny unnecessary permissions (webcam, microphone, geolocation, etc.)
    // The app only needs notifications for desktop reminders
    const allowedPermissions = ['notifications'];
    mainWin.webContents.session.setPermissionRequestHandler((_webContents, permission, callback) => {
        callback(allowedPermissions.includes(permission));
    });
    mainWin.webContents.session.setPermissionCheckHandler((_webContents, permission) => {
        return allowedPermissions.includes(permission);
    });
    mainWindowState.manage(mainWin);
    (0, exports.setWasMaximizedBeforeHide)(mainWin.isMaximized());
    // Fix for #7276: electron-window-state saves state in its `closed` handler,
    // which calls win.isMaximized() on an already-hidden window (tray/shortcut
    // hide → quit). electron#27838 makes isMaximized() return false in that
    // case, so the persisted state loses the maximized flag. will-quit is the
    // only process-level hook guaranteed to fire after every window `closed`
    // event, so the library's write has always completed by the time we patch.
    app.once('will-quit', () => {
        if (!(0, exports.getWasMaximizedBeforeHide)())
            return;
        const file = path.join(app.getPath('userData'), 'window-state.json');
        try {
            const state = JSON.parse((0, fs_1.readFileSync)(file, 'utf8'));
            if (!state || typeof state !== 'object' || Array.isArray(state))
                return;
            if (state.isMaximized === true)
                return;
            state.isMaximized = true;
            (0, fs_1.writeFileSync)(file, JSON.stringify(state));
        }
        catch (err) {
            (0, main_1.error)('Failed to patch window-state.json for maximized flag:', err);
        }
    });
    const url = customUrl
        ? customUrl
        : IS_DEV
            ? 'http://localhost:4200'
            : `file://${(0, path_1.normalize)((0, path_1.join)(__dirname, '../.tmp/angular-dist/browser/index.html'))}`;
    mainWin.loadURL(url).then(() => {
        // Set window title for dev mode
        if (IS_DEV) {
            mainWin.setTitle('Todo Manager D');
        }
        // load custom stylesheet if any
        const CSS_FILE_PATH = app.getPath('userData') + '/styles.css';
        (0, fs_1.stat)(app.getPath('userData') + '/styles.css', (err) => {
            if (err) {
                (0, main_1.log)('No custom styles detected at ' + CSS_FILE_PATH);
            }
            else {
                (0, main_1.log)('Loading custom styles from ' + CSS_FILE_PATH);
                const styles = (0, fs_1.readFileSync)(CSS_FILE_PATH, { encoding: 'utf8' });
                try {
                    mainWin.webContents.insertCSS(styles);
                    (0, main_1.log)('Custom styles loaded successfully');
                }
                catch (cssError) {
                    (0, main_1.error)('Failed to load custom styles:', cssError);
                }
            }
        });
    });
    // show gracefully
    mainWin.once('ready-to-show', () => {
        mainWin.show();
        // Workaround for Windows phantom focus bug (electron#20464):
        // show() can silently fail to acquire keyboard focus after reboot.
        // blur() is not supported on Wayland and limited on macOS, so only
        // apply the blur+focus cycle on Windows.
        const IS_WINDOWS = process.platform === 'win32';
        setTimeout(() => {
            if (mainWin.isDestroyed())
                return;
            if (IS_WINDOWS) {
                mainWin.blur();
            }
            mainWin.focus();
            if (!mainWin.webContents.isDestroyed()) {
                mainWin.webContents.focus();
            }
        }, 60);
    });
    initWinEventListeners(app);
    if (common_const_1.IS_MAC) {
        createMenu(quitApp);
    }
    else {
        mainWin.setMenu(null);
        mainWin.setMenuBarVisibility(false);
    }
    // update prop
    mainWinModule.win = mainWin;
    // listen for app ready
    electron_1.ipcMain.on(ipc_events_const_1.IPC.APP_READY, () => {
        mainWinModule.isAppReady = true;
        // Signal the GPU startup guard that the full boot chain completed
        // (including Angular init) — not just that the compositor painted a
        // frame. This avoids clearing the crash counter on blank/broken
        // renderers that still fire `ready-to-show`.
        (0, gpu_startup_guard_1.markGpuStartupSuccess)();
    });
    // Register F11 key handler for fullscreen toggle
    mainWin.webContents.on('before-input-event', (event, input) => {
        if (input.type === 'keyDown' && input.key === 'F11') {
            event.preventDefault();
            mainWin.setFullScreen(!mainWin.isFullScreen());
        }
    });
    // Notify renderer of fullscreen state changes (used for app border visibility)
    mainWin.on('enter-full-screen', () => {
        mainWin.webContents.send(ipc_events_const_1.IPC.ENTER_FULL_SCREEN);
    });
    mainWin.on('leave-full-screen', () => {
        mainWin.webContents.send(ipc_events_const_1.IPC.LEAVE_FULL_SCREEN);
    });
    mainWin.webContents.on('did-finish-load', () => {
        if (mainWin.isFullScreen()) {
            mainWin.webContents.send(ipc_events_const_1.IPC.ENTER_FULL_SCREEN);
        }
    });
    // Listen for theme changes to update title bar overlay color and symbol
    if (isUseCustomWindowTitleBar && !common_const_1.IS_MAC) {
        electron_1.ipcMain.on(ipc_events_const_1.IPC.UPDATE_TITLE_BAR_DARK_MODE, (ev, isDarkMode) => {
            try {
                const symbolColor = isDarkMode ? '#fff' : '#000';
                mainWin.setTitleBarOverlay({
                    color: getTitleBarColor(isDarkMode),
                    symbolColor,
                    height: 44,
                });
            }
            catch (e) {
                // setTitleBarOverlay may not be available on all platforms
                (0, main_1.log)('Failed to update title bar overlay:', e);
            }
        });
    }
    return mainWin;
};
exports.createWindow = createWindow;
// isMaximized() can return an incorrect value after hide() — this is a known issue on certain platforms/configurations (electron#27838).
// to ensure maximized window state is restored reliably across all platforms, we manually track maximized state before hiding
let wasMaximizedBeforeHide = false;
const getWasMaximizedBeforeHide = () => wasMaximizedBeforeHide;
exports.getWasMaximizedBeforeHide = getWasMaximizedBeforeHide;
const setWasMaximizedBeforeHide = (value) => {
    wasMaximizedBeforeHide = value;
};
exports.setWasMaximizedBeforeHide = setWasMaximizedBeforeHide;
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function initWinEventListeners(app) {
    const openUrlInBrowser = (url) => {
        // needed for mac; especially for jira urls we might have a host like this www.host.de//
        const urlObj = new URL(url);
        urlObj.pathname = urlObj.pathname.replace('//', '/');
        const wellFormedUrl = urlObj.toString();
        // shell.openExternal returns Promise<void>; surface the failure to the
        // renderer (snack via IPC.ERROR) so users on sandboxed packagings
        // (Flatpak without OpenURI portal, etc.) see why nothing happened.
        electron_1.shell.openExternal(wellFormedUrl).catch((err) => {
            (0, main_1.error)('Failed to open external URL via shell.openExternal:', err);
            // Best-effort renderer notification — guard against the case where the
            // frontend isn't ready (e.g. during shutdown or pre-load), in which
            // case errorHandlerWithFrontendInform throws synchronously.
            try {
                (0, error_handler_with_frontend_inform_1.errorHandlerWithFrontendInform)('Could not open the link in your browser. Copy the URL manually if available.', err);
            }
            catch (informErr) {
                (0, main_1.error)('Could not surface open-external failure to renderer:', informErr);
            }
        });
    };
    // open new window links in browser
    mainWin.webContents.on('will-navigate', (ev, url) => {
        if (!url.includes('localhost')) {
            ev.preventDefault();
            openUrlInBrowser(url);
        }
    });
    mainWin.webContents.setWindowOpenHandler((details) => {
        openUrlInBrowser(details.url);
        return { action: 'deny' };
    });
    // TODO refactor quitting mess
    appCloseHandler(app);
    appMinimizeHandler(app);
    // Handle restore and show events to hide task widget
    mainWin.on('restore', () => {
        if (!(0, task_widget_1.getIsTaskWidgetAlwaysShow)()) {
            (0, task_widget_1.hideTaskWidget)();
        }
    });
    mainWin.on('show', () => {
        if (!(0, task_widget_1.getIsTaskWidgetAlwaysShow)()) {
            (0, task_widget_1.hideTaskWidget)();
        }
    });
    mainWin.on('focus', () => {
        if (mainWin.isVisible() && !mainWin.isMinimized() && !(0, task_widget_1.getIsTaskWidgetAlwaysShow)()) {
            (0, task_widget_1.hideTaskWidget)();
        }
    });
    // Handle hide event to show task widget
    mainWin.on('hide', () => {
        (0, task_widget_1.showTaskWidget)();
    });
    // Handle maximize and unmaximize events to change wasMaximizedBeforeHide flag accordingly
    mainWin.on('maximize', () => {
        (0, exports.setWasMaximizedBeforeHide)(true);
    });
    mainWin.on('unmaximize', () => {
        (0, exports.setWasMaximizedBeforeHide)(false);
    });
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function createMenu(quitApp) {
    // Create application menu to enable copy & pasting on MacOS
    const menuTpl = [
        {
            label: 'Application',
            submenu: [
                { role: 'about' },
                { type: 'separator' },
                { role: 'hide' },
                { role: 'hideOthers' },
                { role: 'unhide' },
                { type: 'separator' },
                {
                    label: 'Quit',
                    accelerator: 'CmdOrCtrl+Q',
                    click: quitApp,
                },
            ],
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' },
            ],
        },
    ];
    // we need to set a menu to get copy & paste working for mac os x
    electron_1.Menu.setApplicationMenu(electron_1.Menu.buildFromTemplate(menuTpl));
}
// TODO this is ugly as f+ck
const appCloseHandler = (app) => {
    let ids = [];
    const _quitApp = () => {
        (0, shared_state_1.setIsQuiting)(true);
        // Destroy task widget before closing main window to ensure window-all-closed fires
        (0, task_widget_1.destroyTaskWidget)();
        mainWin.close();
    };
    electron_1.ipcMain.on(ipc_events_const_1.IPC.REGISTER_BEFORE_CLOSE, (ev, { id }) => {
        ids.push(id);
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.UNREGISTER_BEFORE_CLOSE, (ev, { id }) => {
        ids = ids.filter((idIn) => idIn !== id);
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.BEFORE_CLOSE_DONE, (ev, { id }) => {
        ids = ids.filter((idIn) => idIn !== id);
        (0, main_1.log)(ipc_events_const_1.IPC.BEFORE_CLOSE_DONE, id, ids);
        if (ids.length === 0) {
            // Destroy task widget before closing main window
            (0, task_widget_1.destroyTaskWidget)();
            mainWin.close();
        }
    });
    mainWin.on('close', (event) => {
        // NOTE: this might not work if we run a second instance of the app
        (0, main_1.log)('close event: isQuiting=', (0, shared_state_1.getIsQuiting)(), 'pendingBeforeCloseIds=', ids);
        if (!(0, shared_state_1.getIsQuiting)()) {
            if ((0, shared_state_1.getIsMinimizeToTray)()) {
                const indicator = (0, indicator_1.ensureIndicator)();
                if (indicator) {
                    event.preventDefault();
                    (0, exports.setWasMaximizedBeforeHide)(mainWin.isMaximized());
                    mainWin.hide();
                    (0, task_widget_1.showTaskWidget)();
                    return;
                }
            }
            event.preventDefault();
            if (ids.length > 0) {
                (0, main_1.log)('Actions to wait for ', ids);
                mainWin.webContents.send(ipc_events_const_1.IPC.NOTIFY_ON_CLOSE, ids);
            }
            else {
                _quitApp();
            }
        }
    });
    mainWin.on('closed', () => {
        // Dereference the window object
        mainWin = null;
        mainWinModule.win = null;
    });
    mainWin.webContents.on('render-process-gone', (event, detailed) => {
        (0, main_1.log)('!crashed, reason: ' + detailed.reason + ', exitCode = ' + detailed.exitCode);
        if (detailed.reason == 'crashed') {
            process.exit(detailed.exitCode);
            // relaunch app
            // app.relaunch({ args: process.argv.slice(1).concat(['--relaunch']) });
            // app.exit(0);
        }
    });
};
const appMinimizeHandler = (app) => {
    if (!(0, shared_state_1.getIsQuiting)()) {
        // TODO find reason for the typing error
        // @ts-ignore
        mainWin.on('minimize', (event) => {
            if ((0, shared_state_1.getIsMinimizeToTray)()) {
                const indicator = (0, indicator_1.ensureIndicator)();
                if (!indicator) {
                    return;
                }
                event.preventDefault();
                (0, exports.setWasMaximizedBeforeHide)(mainWin.isMaximized());
                mainWin.hide();
                (0, task_widget_1.showTaskWidget)();
            }
            else {
                // For regular minimize (not to tray), also show task widget
                (0, task_widget_1.showTaskWidget)();
                if (common_const_1.IS_MAC) {
                    app.dock?.show();
                }
            }
        });
    }
};
const upsertKeyValue = (obj, keyToChange, value) => {
    if (!obj)
        return obj;
    const keyToChangeLower = keyToChange.toLowerCase();
    for (const key of Object.keys(obj)) {
        if (key.toLowerCase() === keyToChangeLower) {
            // Reassign old key
            obj[key] = value;
            // Done
            return obj;
        }
    }
    // Insert at end instead
    obj[keyToChange] = value;
    return obj;
};
const removeKeyInAnyCase = (obj, keyToRemove) => {
    if (!obj)
        return obj;
    const keyToRemoveLower = keyToRemove.toLowerCase();
    for (const key of Object.keys(obj)) {
        if (key.toLowerCase() === keyToRemoveLower) {
            delete obj[key];
            return obj;
        }
    }
    return obj;
};
//# sourceMappingURL=main-window.js.map