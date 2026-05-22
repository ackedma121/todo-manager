"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRIVATE_CFG_PREFIX = exports.REMOTE_FILE_CONTENT_PREFIX = exports.ConflictReason = exports.SyncStatus = exports.toSyncProviderId = exports.OAUTH_SYNC_PROVIDERS = exports.SyncProviderId = void 0;
// NOTE: do not change!!
var SyncProviderId;
(function (SyncProviderId) {
    SyncProviderId["Dropbox"] = "Dropbox";
    SyncProviderId["WebDAV"] = "WebDAV";
    SyncProviderId["LocalFile"] = "LocalFile";
    SyncProviderId["SuperSync"] = "SuperSync";
    SyncProviderId["Nextcloud"] = "Nextcloud";
})(SyncProviderId || (exports.SyncProviderId = SyncProviderId = {}));
/**
 * Providers that authenticate via OAuth and expose `getAuthHelper()` on the
 * runtime provider. Listed here so UI gates (e.g. Re-authenticate button)
 * stay in lockstep with the provider implementations without an async probe.
 */
exports.OAUTH_SYNC_PROVIDERS = new Set([
    SyncProviderId.Dropbox,
]);
/**
 * Type-safe conversion from string-based sync provider value to SyncProviderId.
 * Validates that a persisted string value is a valid SyncProviderId at runtime.
 */
const toSyncProviderId = (value) => {
    if (value === null || value === undefined)
        return null;
    if (Object.values(SyncProviderId).includes(value)) {
        return value;
    }
    return null;
};
exports.toSyncProviderId = toSyncProviderId;
var SyncStatus;
(function (SyncStatus) {
    SyncStatus["InSync"] = "InSync";
    SyncStatus["UpdateRemote"] = "UpdateRemote";
    SyncStatus["UpdateRemoteAll"] = "UpdateRemoteAll";
    SyncStatus["UpdateLocal"] = "UpdateLocal";
    SyncStatus["UpdateLocalAll"] = "UpdateLocalAll";
    SyncStatus["Conflict"] = "Conflict";
    SyncStatus["IncompleteRemoteData"] = "IncompleteRemoteData";
    SyncStatus["NotConfigured"] = "NotConfigured";
})(SyncStatus || (exports.SyncStatus = SyncStatus = {}));
var ConflictReason;
(function (ConflictReason) {
    ConflictReason["NoLastSync"] = "NoLastSync";
    ConflictReason["BothNewerLastSync"] = "BothNewerLastSync";
    ConflictReason["MatchingModelChangeButLastSyncMismatch"] = "MatchingModelChangeButLastSyncMismatch";
    ConflictReason["UnexpectedRevMismatch"] = "UnexpectedRevMismatch";
})(ConflictReason || (exports.ConflictReason = ConflictReason = {}));
exports.REMOTE_FILE_CONTENT_PREFIX = 'pf_';
/**
 * Database key prefix for private configuration storage.
 * Format: PRIVATE_CFG_PREFIX + providerId
 * NOTE: do not change - this is used to store OAuth tokens in IndexedDB!
 */
exports.PRIVATE_CFG_PREFIX = '__sp_cred_';
//# sourceMappingURL=provider.const.js.map