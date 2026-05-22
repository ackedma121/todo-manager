"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initIpcInterfaces = void 0;
const main_1 = require("electron-log/main");
const plugin_node_executor_1 = require("./plugin-node-executor");
const ipc_handlers_1 = require("./ipc-handlers");
const clipboard_image_handler_1 = require("./clipboard-image-handler");
const local_rest_api_1 = require("./local-rest-api");
const initIpcInterfaces = () => {
    // Initialize plugin node executor (registers IPC handlers)
    // This is needed for plugins with nodeExecution permission
    // The constructor automatically sets up the IPC handlers
    (0, main_1.log)('Initializing plugin node executor');
    if (!plugin_node_executor_1.pluginNodeExecutor) {
        (0, main_1.log)('Warning: Plugin node executor failed to initialize');
    }
    (0, ipc_handlers_1.initAppDataIpc)();
    (0, ipc_handlers_1.initAppControlIpc)();
    (0, ipc_handlers_1.initSystemIpc)();
    (0, ipc_handlers_1.initJiraIpc)();
    (0, ipc_handlers_1.initGlobalShortcutsIpc)();
    (0, ipc_handlers_1.initExecIpc)();
    (0, clipboard_image_handler_1.initClipboardImageHandlers)();
    (0, local_rest_api_1.initLocalRestApi)();
};
exports.initIpcInterfaces = initIpcInterfaces;
//# sourceMappingURL=ipc-handler.js.map