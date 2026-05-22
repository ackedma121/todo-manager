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
exports.initializeProtocolHandling = exports.processPendingProtocolUrls = exports.processProtocolUrl = exports.PROTOCOL_PREFIX = exports.PROTOCOL_NAME = void 0;
const main_1 = require("electron-log/main");
const path = __importStar(require("path"));
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const various_shared_1 = require("./various-shared");
exports.PROTOCOL_NAME = 'superproductivity';
exports.PROTOCOL_PREFIX = `${exports.PROTOCOL_NAME}://`;
// Store pending URLs to process after window is ready
let pendingUrls = [];
const processProtocolUrl = (url, mainWin) => {
    (0, main_1.log)('Processing protocol URL:', url);
    // Only process after window is ready
    if (!mainWin || !mainWin.webContents) {
        (0, main_1.log)('Window not ready, deferring protocol URL processing');
        pendingUrls.push(url);
        // Process any pending protocol URLs after window is created
        setTimeout(() => {
            (0, exports.processPendingProtocolUrls)(mainWin);
        }, 10000);
        return;
    }
    try {
        const urlObj = new URL(url);
        const action = urlObj.hostname;
        const pathParts = urlObj.pathname.split('/').filter(Boolean);
        (0, main_1.log)('Protocol action:', action);
        (0, main_1.log)('Protocol path parts:', pathParts);
        switch (action) {
            case 'create-task':
                if (pathParts.length > 0) {
                    const taskTitle = decodeURIComponent(pathParts[0]);
                    (0, main_1.log)('Creating task with title:', taskTitle);
                    // Send IPC message to create task
                    if (mainWin && mainWin.webContents) {
                        mainWin.webContents.send(ipc_events_const_1.IPC.ADD_TASK_FROM_APP_URI, { title: taskTitle });
                    }
                }
                break;
            case 'task-toggle-start':
                // Send IPC message to toggle task start
                if (mainWin && mainWin.webContents) {
                    mainWin.webContents.send(ipc_events_const_1.IPC.TASK_TOGGLE_START);
                }
                break;
            default:
                (0, main_1.log)('Unknown protocol action:', action);
        }
    }
    catch (error) {
        (0, main_1.log)('Error processing protocol URL:', error);
    }
};
exports.processProtocolUrl = processProtocolUrl;
const processPendingProtocolUrls = (mainWin) => {
    if (pendingUrls.length > 0) {
        (0, main_1.log)(`Processing ${pendingUrls.length} pending protocol URLs`);
        const urls = [...pendingUrls];
        pendingUrls = [];
        urls.forEach((url) => (0, exports.processProtocolUrl)(url, mainWin));
    }
};
exports.processPendingProtocolUrls = processPendingProtocolUrls;
const initializeProtocolHandling = (IS_DEV, appInstance, getMainWindow) => {
    // Register protocol handler
    if (IS_DEV && process.defaultApp) {
        if (process.argv.length >= 2) {
            appInstance.setAsDefaultProtocolClient(exports.PROTOCOL_NAME, process.execPath, [
                path.resolve(process.argv[1]),
            ]);
        }
    }
    else {
        appInstance.setAsDefaultProtocolClient(exports.PROTOCOL_NAME);
    }
    // Handle protocol on Windows/Linux via second instance
    appInstance.on('second-instance', (event, commandLine) => {
        const mainWin = getMainWindow();
        // Someone tried to run a second instance, we should focus our window instead.
        if (mainWin) {
            (0, various_shared_1.showOrFocus)(mainWin);
        }
        // Handle protocol url from second instance
        const url = commandLine.find((arg) => arg.startsWith(exports.PROTOCOL_PREFIX));
        if (url) {
            (0, exports.processProtocolUrl)(url, mainWin);
        }
    });
    // Handle protocol on macOS
    appInstance.on('open-url', (event, url) => {
        if (url.startsWith(exports.PROTOCOL_PREFIX)) {
            event.preventDefault();
            (0, exports.processProtocolUrl)(url, getMainWindow());
        }
    });
    // Handle protocol URL passed as command line argument for testing
    process.argv.forEach((val) => {
        if (val && val.startsWith(exports.PROTOCOL_PREFIX)) {
            (0, main_1.log)('Protocol URL from command line:', val);
            // Process after app is ready
            appInstance.whenReady().then(() => {
                (0, exports.processProtocolUrl)(val, getMainWindow());
            });
        }
    });
};
exports.initializeProtocolHandling = initializeProtocolHandling;
//# sourceMappingURL=protocol-handler.js.map