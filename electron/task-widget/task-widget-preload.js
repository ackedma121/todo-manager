"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('taskWidgetAPI', {
    showMainWindow: () => {
        electron_1.ipcRenderer.send('task-widget-show-main-window');
    },
    onUpdateContent: (callback) => {
        const listener = (event, data) => callback(data);
        electron_1.ipcRenderer.on('update-content', listener);
        // Return cleanup function
        return () => {
            electron_1.ipcRenderer.removeListener('update-content', listener);
        };
    },
    onUpdateOpacity: (callback) => {
        const listener = (_event, opacity) => callback(opacity);
        electron_1.ipcRenderer.on('update-opacity', listener);
        return () => {
            electron_1.ipcRenderer.removeListener('update-opacity', listener);
        };
    },
});
//# sourceMappingURL=task-widget-preload.js.map