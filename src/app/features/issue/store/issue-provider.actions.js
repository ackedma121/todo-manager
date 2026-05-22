"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IssueProviderActions = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
/* eslint-disable @typescript-eslint/naming-convention */
exports.IssueProviderActions = (0, store_1.createActionGroup)({
    source: 'IssueProvider/API',
    events: {
        // Loading action - no persistence (hydrating state)
        'Load IssueProviders': (0, store_1.props)(),
        'Add IssueProvider': (providerProps) => ({
            ...providerProps,
            meta: {
                isPersistent: true,
                entityType: 'ISSUE_PROVIDER',
                entityId: providerProps.issueProvider.id,
                opType: operation_types_1.OpType.Create,
            },
        }),
        // Upsert is typically used for sync/import, so no persistence metadata
        'Upsert IssueProvider': (0, store_1.props)(),
        // Bulk add is typically used for sync/import, so no persistence metadata
        'Add IssueProviders': (0, store_1.props)(),
        // Bulk upsert is typically used for sync/import, so no persistence metadata
        'Upsert IssueProviders': (0, store_1.props)(),
        'Update IssueProvider': (providerProps) => ({
            ...providerProps,
            meta: {
                isPersistent: true,
                entityType: 'ISSUE_PROVIDER',
                entityId: providerProps.issueProvider.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Bulk update is typically used for sync/import, so no persistence metadata
        'Update IssueProviders': (0, store_1.props)(),
        'Sort IssueProviders First': (providerProps) => ({
            ...providerProps,
            meta: {
                isPersistent: true,
                entityType: 'ISSUE_PROVIDER',
                entityIds: providerProps.ids,
                opType: operation_types_1.OpType.Move,
                isBulk: true,
            },
        }),
        // Internal cleanup action - no persistence
        'Clear IssueProviders': (0, store_1.emptyProps)(),
    },
});
//# sourceMappingURL=issue-provider.actions.js.map