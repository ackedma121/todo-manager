"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initJiraIpc = void 0;
const electron_1 = require("electron");
const ipc_events_const_1 = require("../shared-with-frontend/ipc-events.const");
const jira_1 = require("../jira");
const initJiraIpc = () => {
    electron_1.ipcMain.on(ipc_events_const_1.IPC.JIRA_SETUP_IMG_HEADERS, (ev, { jiraCfg }) => {
        (0, jira_1.setupRequestHeadersForImages)(jiraCfg);
    });
    electron_1.ipcMain.on(ipc_events_const_1.IPC.JIRA_MAKE_REQUEST_EVENT, (ev, request) => {
        (0, jira_1.sendJiraRequest)(request);
    });
};
exports.initJiraIpc = initJiraIpc;
//# sourceMappingURL=jira.js.map