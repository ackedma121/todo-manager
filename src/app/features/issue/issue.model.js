"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IssueLocalState = exports.isValidIssueProviderKey = exports.isPluginIssueProvider = void 0;
const isPluginIssueProvider = (key) => {
    return typeof key === 'string' && key.startsWith('plugin:');
};
exports.isPluginIssueProvider = isPluginIssueProvider;
const BUILT_IN_KEYS = new Set([
    'JIRA',
    'GITLAB',
    'CALDAV',
    'ICAL',
    'OPEN_PROJECT',
    'GITEA',
    'TRELLO',
    'REDMINE',
    'LINEAR',
    'AZURE_DEVOPS',
    'NEXTCLOUD_DECK',
]);
const MIGRATED_KEYS = new Set([
    'GITHUB',
    'CLICKUP',
]);
const isValidIssueProviderKey = (key) => {
    return BUILT_IN_KEYS.has(key) || MIGRATED_KEYS.has(key) || key.startsWith('plugin:');
};
exports.isValidIssueProviderKey = isValidIssueProviderKey;
var IssueLocalState;
(function (IssueLocalState) {
    IssueLocalState["OPEN"] = "OPEN";
    IssueLocalState["IN_PROGRESS"] = "IN_PROGRESS";
    IssueLocalState["DONE"] = "DONE";
})(IssueLocalState || (exports.IssueLocalState = IssueLocalState = {}));
//# sourceMappingURL=issue.model.js.map