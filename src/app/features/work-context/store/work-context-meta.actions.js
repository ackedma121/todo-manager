"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveTaskToBottomInTodayList = exports.moveTaskToTopInTodayList = exports.moveTaskDownInTodayList = exports.moveTaskUpInTodayList = exports.moveTaskInTodayList = void 0;
// Shared actions for tags and projects
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.moveTaskInTodayList = (0, store_1.createAction)('[WorkContextMeta] Move Task in Today', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: taskProps.workContextType === 'TAG' ? 'TAG' : 'PROJECT',
        entityId: taskProps.workContextId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveTaskUpInTodayList = (0, store_1.createAction)('[WorkContextMeta] Move Task Up in Today', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: taskProps.workContextType === 'TAG' ? 'TAG' : 'PROJECT',
        entityId: taskProps.workContextId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveTaskDownInTodayList = (0, store_1.createAction)('[WorkContextMeta] Move Task Down in Today', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: taskProps.workContextType === 'TAG' ? 'TAG' : 'PROJECT',
        entityId: taskProps.workContextId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveTaskToTopInTodayList = (0, store_1.createAction)('[WorkContextMeta] Move Task To Top in Today', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: taskProps.workContextType === 'TAG' ? 'TAG' : 'PROJECT',
        entityId: taskProps.workContextId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveTaskToBottomInTodayList = (0, store_1.createAction)('[WorkContextMeta] Move Task To Bottom in Today', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: taskProps.workContextType === 'TAG' ? 'TAG' : 'PROJECT',
        entityId: taskProps.workContextId,
        opType: operation_types_1.OpType.Move,
    },
}));
//# sourceMappingURL=work-context-meta.actions.js.map