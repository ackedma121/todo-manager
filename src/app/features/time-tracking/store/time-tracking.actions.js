"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncTimeSpent = exports.TimeTrackingActions = exports.syncTimeTracking = exports.updateWorkContextData = void 0;
/* eslint-disable @typescript-eslint/naming-convention */
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
// Standalone persistent action for updating work context data (manual worklog edits)
exports.updateWorkContextData = (0, store_1.createAction)('[TimeTracking] Update Work Context Data', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'TIME_TRACKING',
        entityId: `${actionProps.ctx.type}:${actionProps.ctx.id}:${actionProps.date}`,
        opType: operation_types_1.OpType.Update,
    },
}));
/**
 * Persistent action for syncing TIME_TRACKING session data to other clients.
 * Dispatched periodically (every 5 minutes) alongside syncTimeSpent.
 *
 * Uses action-payload capture (not state diffing) for efficient granular sync.
 */
exports.syncTimeTracking = (0, store_1.createAction)('[TimeTracking] Sync sessions', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'TIME_TRACKING',
        entityId: `${actionProps.contextType}:${actionProps.contextId}:${actionProps.date}`,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.TimeTrackingActions = (0, store_1.createActionGroup)({
    source: 'TimeTracking',
    events: {
        'Add time spent': (0, store_1.props)(),
        'Update whole State': (0, store_1.props)(),
    },
});
/**
 * Persistent action for syncing accumulated time spent to other clients.
 * Dispatched every 5 minutes during active tracking and when tracking stops.
 *
 * Local dispatch: Ignored by reducer (state already updated by addTimeSpent ticks)
 * Remote dispatch: Applied to update timeSpentOnDay and timeTracking state
 */
exports.syncTimeSpent = (0, store_1.createAction)('[TimeTracking] Sync time spent', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: actionProps.taskId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=time-tracking.actions.js.map