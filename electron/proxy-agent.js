"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProxyAwareAgent = exports.getProxyUrl = void 0;
const https_1 = require("https");
const https_proxy_agent_1 = require("https-proxy-agent");
const main_1 = require("electron-log/main");
/**
 * Reads the proxy URL from standard environment variables.
 * Checks HTTPS_PROXY, https_proxy, HTTP_PROXY, http_proxy (in that order).
 */
const getProxyUrl = () => process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    undefined;
exports.getProxyUrl = getProxyUrl;
/**
 * Builds a node-fetch–compatible HTTPS agent that respects:
 *  1. Proxy environment variables (HTTPS_PROXY / HTTP_PROXY)
 *  2. An opt-in flag to accept self-signed certificates on the **target** server
 *
 * @param allowSelfSigned  When `true`, TLS certificate errors on both the
 *                         proxy **and** the target connection are ignored.
 *                         This is intentional – the user opted in via the
 *                         provider's "Allow self-signed certificates" setting.
 * @returns An `HttpsProxyAgent`, an `https.Agent`, or `undefined` when neither
 *          a proxy nor self-signed handling is needed.
 */
const createProxyAwareAgent = (allowSelfSigned = false) => {
    const proxyUrl = (0, exports.getProxyUrl)();
    if (proxyUrl) {
        (0, main_1.log)(`Using proxy.${allowSelfSigned ? ' (self-signed certs allowed)' : ''}`);
        const agent = new https_proxy_agent_1.HttpsProxyAgent(proxyUrl, {
            // Disables certificate validation for the proxy connection
            ...(allowSelfSigned ? { rejectUnauthorized: false } : {}), // lgtm[js/disabling-certificate-validation]
        });
        if (allowSelfSigned) {
            // Disables certificate validation for the *target* connection.
            // Node's HTTPS stack reads `agent.options` when establishing the final
            // TLS socket through the CONNECT tunnel.
            // CodeQL alert js/disabling-certificate-validation is expected here.
            agent.options.rejectUnauthorized = false; // lgtm[js/disabling-certificate-validation]
        }
        return agent;
    }
    if (allowSelfSigned) {
        // No proxy – plain agent that skips certificate validation
        return new https_1.Agent({
            rejectUnauthorized: false, // lgtm[js/disabling-certificate-validation]
        });
    }
    // No proxy, no self-signed override → use Node defaults
    return undefined;
};
exports.createProxyAwareAgent = createProxyAwareAgent;
//# sourceMappingURL=proxy-agent.js.map