"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskRepeatCfgReducer = exports.initialTaskRepeatCfgState = exports.selectTotal = exports.selectAll = exports.selectEntities = exports.selectIds = exports.TASK_REPEAT_CFG_FEATURE_NAME = void 0;
const task_repeat_cfg_actions_1 = require("./task-repeat-cfg.actions");
const store_1 = require("@ngrx/store");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
const task_repeat_cfg_selectors_1 = require("./task-repeat-cfg.selectors");
var task_repeat_cfg_selectors_2 = require("./task-repeat-cfg.selectors");
Object.defineProperty(exports, "TASK_REPEAT_CFG_FEATURE_NAME", { enumerable: true, get: function () { return task_repeat_cfg_selectors_2.TASK_REPEAT_CFG_FEATURE_NAME; } });
_a = task_repeat_cfg_selectors_1.adapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll, exports.selectTotal = _a.selectTotal;
exports.initialTaskRepeatCfgState = task_repeat_cfg_selectors_1.adapter.getInitialState({
// additional entity state properties
});
exports.taskRepeatCfgReducer = (0, store_1.createReducer)(exports.initialTaskRepeatCfgState, (0, store_1.on)(load_all_data_action_1.loadAllData, (oldState, { appDataComplete }) => appDataComplete.taskRepeatCfg ? appDataComplete.taskRepeatCfg : oldState), 
// delete all project tasks from tags on project delete
(0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteProject, (state, { projectId }) => {
    const taskRepeatCfgs = state.ids.map((id) => state.entities[id]);
    const allCfgIdsForProject = taskRepeatCfgs.filter((cfg) => cfg.projectId === projectId);
    return task_repeat_cfg_selectors_1.adapter.removeMany(allCfgIdsForProject.map((repeatCfg) => repeatCfg.id), state);
    // const cfgsIdsToRemove: string[] = allCfgIdsForProject
    //   .filter((cfg) => !cfg.tagIds || cfg.tagIds.length === 0)
    //   .map((cfg) => cfg.id as string);
    // if (cfgsIdsToRemove.length > 0) {
    //   // this._taskRepeatCfgService.deleteTaskRepeatCfgsNoTaskCleanup(cfgsIdsToRemove);
    //   return adapter.removeMany(cfgsIdsToRemove, state);
    // }
    // const cfgsToUpdate: string[] = allCfgIdsForProject
    //   .filter((cfg) => cfg.tagIds && cfg.tagIds.length > 0)
    //   .map((taskRepeatCfg) => taskRepeatCfg.id as string);
    // if (cfgsToUpdate.length > 0) {
    //   // this._taskRepeatCfgService.updateTaskRepeatCfgs(cfgsToUpdate, { projectId: null });
    // }
}), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteTaskRepeatCfg, (state, { taskRepeatCfgId }) => task_repeat_cfg_selectors_1.adapter.removeOne(taskRepeatCfgId, state)), 
// INTERNAL
(0, store_1.on)(task_repeat_cfg_actions_1.addTaskRepeatCfgToTask, (state, { taskRepeatCfg }) => task_repeat_cfg_selectors_1.adapter.addOne(taskRepeatCfg, state)), (0, store_1.on)(task_repeat_cfg_actions_1.updateTaskRepeatCfg, (state, { taskRepeatCfg }) => task_repeat_cfg_selectors_1.adapter.updateOne(taskRepeatCfg, state)), (0, store_1.on)(task_repeat_cfg_actions_1.upsertTaskRepeatCfg, (state, { taskRepeatCfg }) => task_repeat_cfg_selectors_1.adapter.upsertOne(taskRepeatCfg, state)), (0, store_1.on)(task_repeat_cfg_actions_1.deleteTaskRepeatCfg, (state, { id }) => task_repeat_cfg_selectors_1.adapter.removeOne(id, state)), (0, store_1.on)(task_repeat_cfg_actions_1.deleteTaskRepeatCfgs, (state, { ids }) => task_repeat_cfg_selectors_1.adapter.removeMany(ids, state)), (0, store_1.on)(task_repeat_cfg_actions_1.updateTaskRepeatCfgs, (state, { ids, changes }) => task_repeat_cfg_selectors_1.adapter.updateMany(ids.map((id) => ({
    id,
    changes,
})), state)), (0, store_1.on)(task_repeat_cfg_actions_1.deleteTaskRepeatCfg, (state, { id }) => task_repeat_cfg_selectors_1.adapter.removeOne(id, state)), (0, store_1.on)(task_repeat_cfg_actions_1.deleteTaskRepeatCfgInstance, (state, { repeatCfgId, dateStr }) => {
    const cfg = state.entities[repeatCfgId];
    if (!cfg)
        return state;
    const deletedDates = cfg.deletedInstanceDates || [];
    if (!deletedDates.includes(dateStr)) {
        return task_repeat_cfg_selectors_1.adapter.updateOne({
            id: repeatCfgId,
            changes: {
                deletedInstanceDates: [...deletedDates, dateStr],
            },
        }, state);
    }
    return state;
}));
//# sourceMappingURL=task-repeat-cfg.reducer.js.map