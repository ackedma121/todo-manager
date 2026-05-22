"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlannerActions = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
/* eslint-disable @typescript-eslint/naming-convention */
exports.PlannerActions = (0, store_1.createActionGroup)({
    source: 'Planner',
    events: {
        'Upsert Planner Day': (plannerProps) => ({
            ...plannerProps,
            meta: {
                isPersistent: true,
                entityType: 'PLANNER',
                entityId: plannerProps.day,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Internal cleanup action - no persistence
        'Cleanup Old And Undefined Planner Tasks': (plannerProps) => ({
            ...plannerProps,
        }),
        'Transfer Task': (plannerProps) => ({
            ...plannerProps,
            meta: {
                isPersistent: true,
                entityType: 'PLANNER',
                entityId: plannerProps.task.id,
                opType: operation_types_1.OpType.Move,
            },
        }),
        'Move In List': (plannerProps) => ({
            ...plannerProps,
            meta: {
                isPersistent: true,
                entityType: 'PLANNER',
                entityId: plannerProps.targetDay,
                opType: operation_types_1.OpType.Move,
            },
        }),
        'Move Before Task': (plannerProps) => ({
            ...plannerProps,
            meta: {
                isPersistent: true,
                entityType: 'PLANNER',
                entityId: plannerProps.fromTask.id,
                opType: operation_types_1.OpType.Move,
            },
        }),
        'Plan Task for Day': (plannerProps) => ({
            ...plannerProps,
            meta: {
                isPersistent: true,
                entityType: 'PLANNER',
                entityId: plannerProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // UI state action - no persistence
        'Update Planner Dialog Last Shown': (plannerProps) => ({
            ...plannerProps,
        }),
    },
});
//# sourceMappingURL=planner.actions.js.map