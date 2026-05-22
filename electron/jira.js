"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupRequestHeadersForImages = exports.sendJiraRequest = void 0;
const main_window_1 = require("./main-window");
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const electron_1 = require("electron");
const node_fetch_1 = __importDefault(require("node-fetch"));
const main_1 = require("electron-log/main");
const proxy_agent_1 = require("./proxy-agent");
const sendJiraRequest = ({ requestId, requestInit, url, jiraCfg, }) => {
    const mainWin = (0, main_window_1.getWin)();
    const agent = (0, proxy_agent_1.createProxyAwareAgent)(jiraCfg?.isAllowSelfSignedCertificate);
    (0, node_fetch_1.default)(url, {
        ...requestInit,
        ...(agent ? { agent } : {}),
    })
        .then(async (response) => {
        // log('JIRA_RAW_RESPONSE', response);
        if (!response.ok) {
            (0, main_1.error)('Jira Error Error Response ELECTRON: ', response);
            try {
                (0, main_1.log)(JSON.stringify(response));
            }
            catch (e) { }
            let errText;
            try {
                errText = await response.text();
            }
            catch (e2) {
                throw Error(response.statusText);
            }
            throw Error(errText || response.statusText);
        }
        return response;
    })
        .then((res) => res.text())
        .then((text) => {
        try {
            return text ? JSON.parse(text) : {};
        }
        catch (e) {
            console.error('Error: Cannot parse json');
            console.log('Error: text response', text);
            // throw new Error(e);
            return text;
        }
    })
        .then((response) => {
        mainWin.webContents.send(ipc_events_const_1.IPC.JIRA_CB_EVENT, {
            response,
            requestId,
        });
    })
        .catch((err) => {
        mainWin.webContents.send(ipc_events_const_1.IPC.JIRA_CB_EVENT, {
            error: err,
            requestId,
        });
    });
};
exports.sendJiraRequest = sendJiraRequest;
// TODO simplify and do encoding in frontend service
const setupRequestHeadersForImages = (jiraCfg) => {
    const { host, protocol } = parseHostAndPort(jiraCfg);
    // TODO export to util fn
    const _b64EncodeUnicode = (str) => {
        return Buffer.from(str || '').toString('base64');
    };
    const encoded = _b64EncodeUnicode(`${jiraCfg.userName}:${jiraCfg.password}`);
    const filter = {
        urls: [`${protocol}://${host}/*`],
    };
    // thankfully only the last attached listener will be used
    // @see: https://electronjs.org/docs/api/web-request
    electron_1.session.defaultSession.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
        if (jiraCfg.usePAT) {
            details.requestHeaders.authorization = `Bearer ${jiraCfg.password}`;
        }
        else {
            details.requestHeaders.authorization = `Basic ${encoded}`;
        }
        callback({ requestHeaders: details.requestHeaders });
    });
};
exports.setupRequestHeadersForImages = setupRequestHeadersForImages;
const MATCH_PROTOCOL_REG_EX = /(^[^:]+):\/\//;
const MATCH_PORT_REG_EX = /:\d{2,4}/;
const parseHostAndPort = (config) => {
    let host = config.host;
    let protocol;
    let port;
    if (!host) {
        throw new Error('No host given');
    }
    // parse port from host and remove it
    if (host.match(MATCH_PORT_REG_EX)) {
        const match = MATCH_PORT_REG_EX.exec(host);
        host = host.replace(MATCH_PORT_REG_EX, '');
        port = parseInt(match[0].replace(':', ''), 10);
    }
    // parse protocol from host and remove it
    if (host.match(MATCH_PROTOCOL_REG_EX)) {
        const match = MATCH_PROTOCOL_REG_EX.exec(host);
        host = host
            .replace(MATCH_PROTOCOL_REG_EX, '')
            // remove trailing slash just in case
            .replace(/\/$/, '');
        protocol = match[1];
    }
    else {
        protocol = 'https';
    }
    // log({host, protocol, port});
    return { host, protocol, port };
};
//# sourceMappingURL=jira.js.map