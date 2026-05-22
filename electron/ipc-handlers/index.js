"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSystemIpc = exports.initJiraIpc = exports.initGlobalShortcutsIpc = exports.initExecIpc = exports.initAppDataIpc = exports.initAppControlIpc = void 0;
var app_control_1 = require("./app-control");
Object.defineProperty(exports, "initAppControlIpc", { enumerable: true, get: function () { return app_control_1.initAppControlIpc; } });
var app_data_1 = require("./app-data");
Object.defineProperty(exports, "initAppDataIpc", { enumerable: true, get: function () { return app_data_1.initAppDataIpc; } });
var exec_1 = require("./exec");
Object.defineProperty(exports, "initExecIpc", { enumerable: true, get: function () { return exec_1.initExecIpc; } });
var global_shortcuts_1 = require("./global-shortcuts");
Object.defineProperty(exports, "initGlobalShortcutsIpc", { enumerable: true, get: function () { return global_shortcuts_1.initGlobalShortcutsIpc; } });
var jira_1 = require("./jira");
Object.defineProperty(exports, "initJiraIpc", { enumerable: true, get: function () { return jira_1.initJiraIpc; } });
var system_1 = require("./system");
Object.defineProperty(exports, "initSystemIpc", { enumerable: true, get: function () { return system_1.initSystemIpc; } });
//# sourceMappingURL=index.js.map