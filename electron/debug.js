'use strict';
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
exports.initDebug = void 0;
const main_1 = require("electron-log/main");
const electron_1 = require("electron");
const localShortcut = __importStar(require("electron-localshortcut"));
const isMacOS = process.platform === 'darwin';
const devToolsOptions = {
    mode: 'bottom',
};
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function toggleDevTools(win = electron_1.BrowserWindow.getFocusedWindow()) {
    if (win) {
        const { webContents } = win;
        if (webContents.isDevToolsOpened()) {
            webContents.closeDevTools();
        }
        else {
            webContents.openDevTools(devToolsOptions);
        }
    }
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function devTools(win = electron_1.BrowserWindow.getFocusedWindow()) {
    if (win) {
        toggleDevTools(win);
    }
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function openDevTools(win = electron_1.BrowserWindow.getFocusedWindow()) {
    if (win) {
        win.webContents.openDevTools(devToolsOptions);
    }
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function refresh(win = electron_1.BrowserWindow.getFocusedWindow()) {
    if (win) {
        win.webContents.reloadIgnoringCache();
    }
}
// eslint-disable-next-line prefer-arrow/prefer-arrow-functions
function inspectElements() {
    const win = electron_1.BrowserWindow.getFocusedWindow();
    const inspect = () => {
        // TODO check
        // win.devToolsWebContents.executeJavaScript('DevToolsAPI.enterInspectElementMode()');
    };
    if (win) {
        if (win.webContents.isDevToolsOpened()) {
            inspect();
        }
        else {
            win.webContents.once('devtools-opened', inspect);
            win.webContents.openDevTools();
        }
    }
}
// const addExtensionIfInstalled = (name, getPath) => {
//   const isExtensionInstalled = nameIN => {
//     return BrowserWindow.getDevToolsExtensions &&
//       {}.hasOwnProperty.call(BrowserWindow.getDevToolsExtensions(), nameIN);
//   };
//
//   try {
//     if (!isExtensionInstalled(name)) {
//       BrowserWindow.addDevToolsExtension(getPath(name));
//     }
//   } catch (_) {
//   }
// };
const initDebug = (opts, isAddReload) => {
    opts = Object.assign({
        enabled: null,
        showDevTools: true,
        ...devToolsOptions,
    }, opts);
    (0, main_1.log)(opts);
    if (opts.enabled === false) {
        return;
    }
    if (opts.devToolsMode !== 'previous' && opts.devToolsMode) {
        devToolsOptions.mode = opts.devToolsMode;
    }
    electron_1.app.on('browser-window-created', (event, win) => {
        // Skip dev tools for task widget window
        if (win.title === 'Todo Manager Task Widget') {
            return;
        }
        if (opts.showDevTools) {
            win.webContents.once('devtools-opened', () => {
                // Workaround for https://github.com/electron/electron/issues/13095
                setImmediate(() => {
                    win.focus();
                });
            });
            /// Workaround for https://github.com/electron/electron/issues/12438
            win.webContents.once('dom-ready', () => {
                openDevTools(win);
            });
        }
    });
    electron_1.app.on('ready', () => {
        localShortcut.register('CmdOrCtrl+Shift+C', inspectElements);
        localShortcut.register(isMacOS ? 'Cmd+Alt+I' : 'Ctrl+Shift+I', devTools);
        localShortcut.register('F12', devTools);
        if (isAddReload) {
            localShortcut.register('CmdOrCtrl+R', refresh);
            localShortcut.register('F5', refresh);
        }
    });
};
exports.initDebug = initDebug;
//# sourceMappingURL=debug.js.map