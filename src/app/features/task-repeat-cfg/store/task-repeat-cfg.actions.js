"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTaskRepeatCfgInstance = exports.deleteTaskRepeatCfgs = exports.deleteTaskRepeatCfg = exports.upsertTaskRepeatCfg = exports.updateTaskRepeatCfgs = exports.updateTaskRepeatCfg = exports.addTaskRepeatCfgToTask = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.addTaskRepeatCfgToTask = (0, store_1.createAction)('[TaskRepeatCfg][Task] Add TaskRepeatCfg to Task', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityId: cfgProps.taskRepeatCfg.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateTaskRepeatCfg = (0, store_1.createAction)('[TaskRepeatCfg] Update TaskRepeatCfg', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityId: cfgProps.taskRepeatCfg.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateTaskRepeatCfgs = (0, store_1.createAction)('[TaskRepeatCfg] Update multiple TaskRepeatCfgs', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityIds: cfgProps.ids,
        opType: operation_types_1.OpType.Update,
        isBulk: true,
    },
}));
// Upsert is typically used for sync/import, so no persistence metadata
exports.upsertTaskRepeatCfg = (0, store_1.createAction)('[TaskRepeatCfg] Upsert TaskRepeatCfg', (0, store_1.props)());
exports.deleteTaskRepeatCfg = (0, store_1.createAction)('[TaskRepeatCfg] Delete TaskRepeatCfg', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityId: cfgProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.deleteTaskRepeatCfgs = (0, store_1.createAction)('[TaskRepeatCfg] Delete multiple TaskRepeatCfgs', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityIds: cfgProps.ids,
        opType: operation_types_1.OpType.Delete,
        isBulk: true,
    },
}));
exports.deleteTaskRepeatCfgInstance = (0, store_1.createAction)('[TaskRepeatCfg] Delete Single Instance', (cfgProps) => ({
    ...cfgProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK_REPEAT_CFG',
        entityId: cfgProps.repeatCfgId,
        opType: operation_types_1.OpType.Update, // Deleting an instance updates the cfg's excluded dates
    },
}));
//# sourceMappingURL=task-repeat-cfg.actions.js.map