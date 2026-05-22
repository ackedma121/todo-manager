"use strict";
// Generic, framework-agnostic primitives come from @sp/sync-core.
// Todo Manager-specific types (entity-type union, app action-type enum,
// sync-import reasons, repair payloads, full-state wrapper) live alongside this
// file in the app.
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertValidFullStatePayload = exports.extractFullStateFromPayload = exports.isWrappedFullStatePayload = exports.isMultiEntityPayload = exports.isFullStateOpType = exports.FULL_STATE_OP_TYPES = exports.ActionType = exports.ENTITY_TYPES = exports.extractActionPayload = exports.OpType = void 0;
const shared_schema_1 = require("@sp/shared-schema");
Object.defineProperty(exports, "ENTITY_TYPES", { enumerable: true, get: function () { return shared_schema_1.ENTITY_TYPES; } });
const sync_core_1 = require("@sp/sync-core");
const action_types_enum_1 = require("./action-types.enum");
Object.defineProperty(exports, "ActionType", { enumerable: true, get: function () { return action_types_enum_1.ActionType; } });
var sync_core_2 = require("@sp/sync-core");
Object.defineProperty(exports, "OpType", { enumerable: true, get: function () { return sync_core_2.OpType; } });
Object.defineProperty(exports, "extractActionPayload", { enumerable: true, get: function () { return sync_core_2.extractActionPayload; } });
const fullStateOpTypeHelpers = (0, sync_core_1.createFullStateOpTypeHelpers)([
    sync_core_1.OpType.SyncImport,
    sync_core_1.OpType.BackupImport,
    sync_core_1.OpType.Repair,
]);
exports.FULL_STATE_OP_TYPES = fullStateOpTypeHelpers.FULL_STATE_OP_TYPES;
exports.isFullStateOpType = fullStateOpTypeHelpers.isFullStateOpType;
/**
 * SP-narrowed type guard that mirrors `@sp/sync-core`'s `isMultiEntityPayload`
 * but narrows to the app's `MultiEntityPayload` (with the SP entity-type union).
 * The runtime check is identical; only the inferred type changes.
 */
const isMultiEntityPayload = (payload) => (0, sync_core_1.isMultiEntityPayload)(payload);
exports.isMultiEntityPayload = isMultiEntityPayload;
/**
 * Type guard to check if a payload is in the wrapped format.
 */
const isWrappedFullStatePayload = (payload) => typeof payload === 'object' &&
    payload !== null &&
    'appDataComplete' in payload &&
    typeof payload.appDataComplete === 'object' &&
    payload.appDataComplete !== null;
exports.isWrappedFullStatePayload = isWrappedFullStatePayload;
/**
 * Extracts the raw application state from a full-state operation payload.
 * Handles both wrapped ({ appDataComplete: ... }) and unwrapped formats.
 */
const extractFullStateFromPayload = (payload) => {
    if ((0, exports.isWrappedFullStatePayload)(payload)) {
        return payload.appDataComplete;
    }
    return payload;
};
exports.extractFullStateFromPayload = extractFullStateFromPayload;
/**
 * Validates that a full-state payload has the expected structure.
 * Throws an error if the payload is malformed.
 */
const assertValidFullStatePayload = (payload, context) => {
    const state = (0, exports.extractFullStateFromPayload)(payload);
    if (typeof state !== 'object' || state === null) {
        throw new Error(`[${context}] Invalid full-state payload: expected object, got ${typeof state}`);
    }
    const expectedKeys = ['task', 'project', 'tag', 'globalConfig'];
    const hasExpectedKeys = expectedKeys.some((key) => key in state);
    if (!hasExpectedKeys) {
        const actualKeys = Object.keys(state).slice(0, 5).join(', ');
        throw new Error(`[${context}] Invalid full-state payload: missing expected keys. ` +
            `Expected some of [${expectedKeys.join(', ')}], got [${actualKeys}...]`);
    }
};
exports.assertValidFullStatePayload = assertValidFullStatePayload;
//# sourceMappingURL=operation.types.js.map