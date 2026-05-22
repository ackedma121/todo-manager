"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectTaskRepeatCfgByIdAllowUndefined = exports.selectTaskRepeatCfgsByTagId = exports.selectTaskRepeatCfgsByProjectId = exports.selectAllUnprocessedTaskRepeatCfgs = exports.selectTaskRepeatCfgsForExactDay = exports.selectTaskRepeatCfgsSortedByTitleAndProject = exports.selectTaskRepeatCfgsWithAndWithoutStartTime = exports.selectTaskRepeatCfgsWithStartTime = exports.selectTaskRepeatCfgById = exports.selectAllTaskRepeatCfgs = exports.selectTaskRepeatCfgFeatureState = exports.TASK_REPEAT_CFG_FEATURE_NAME = exports.adapter = void 0;
const store_1 = require("@ngrx/store");
const entity_1 = require("@ngrx/entity");
const is_same_day_1 = require("../../../util/is-same-day");
const get_newest_possible_due_date_util_1 = require("./get-newest-possible-due-date.util");
const get_db_date_str_1 = require("../../../util/get-db-date-str");
const get_effective_last_task_creation_day_util_1 = require("./get-effective-last-task-creation-day.util");
exports.adapter = (0, entity_1.createEntityAdapter)();
exports.TASK_REPEAT_CFG_FEATURE_NAME = 'taskRepeatCfg';
const { selectAll } = exports.adapter.getSelectors();
exports.selectTaskRepeatCfgFeatureState = (0, store_1.createFeatureSelector)(exports.TASK_REPEAT_CFG_FEATURE_NAME);
exports.selectAllTaskRepeatCfgs = (0, store_1.createSelector)(exports.selectTaskRepeatCfgFeatureState, selectAll);
exports.selectTaskRepeatCfgById = (0, store_1.createSelector)(exports.selectTaskRepeatCfgFeatureState, (state, props) => {
    const cfg = state.entities[props.id];
    if (!cfg) {
        throw new Error('Missing taskRepeatCfg');
    }
    return cfg;
});
exports.selectTaskRepeatCfgsWithStartTime = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs) => {
    return taskRepeatCfgs.filter((cfg) => !!cfg.startTime);
});
exports.selectTaskRepeatCfgsWithAndWithoutStartTime = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs) => {
    const withStartTime = [];
    const withoutStartTime = [];
    taskRepeatCfgs.forEach((cfg) => {
        if (cfg.startTime) {
            withStartTime.push(cfg);
        }
        else {
            withoutStartTime.push(cfg);
        }
    });
    return { withStartTime, withoutStartTime };
});
exports.selectTaskRepeatCfgsSortedByTitleAndProject = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs) => {
    return [...taskRepeatCfgs].sort((a, b) => {
        if (a.projectId !== b.projectId) {
            if (a.projectId === null) {
                return -1;
            }
            if (b.projectId === null) {
                return 1;
            }
            if (a.projectId < b.projectId) {
                return -1;
            }
            if (a.projectId > b.projectId) {
                return 1;
            }
        }
        return (a.title || '').localeCompare(b.title || '');
    });
});
// Returns task repeat configs where the calculated due date matches the specified day
// Note: This includes overdue tasks if their calculated due date happens to be the specified day
exports.selectTaskRepeatCfgsForExactDay = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs, { dayDate }) => {
    const dateToCheckTimestamp = dayDate;
    const dateToCheckDate = new Date(dateToCheckTimestamp);
    const dateStr = (0, get_db_date_str_1.getDbDateStr)(dateToCheckTimestamp);
    return (taskRepeatCfgs &&
        taskRepeatCfgs.filter((taskRepeatCfg) => {
            // Skip paused repeat configs - they should not generate task instances
            if (taskRepeatCfg.isPaused) {
                return false;
            }
            const effectiveLastDay = (0, get_effective_last_task_creation_day_util_1.getEffectiveLastTaskCreationDay)(taskRepeatCfg);
            if (effectiveLastDay === dateStr ||
                // also check for if future instance was already created via the work-view button
                (effectiveLastDay && effectiveLastDay > dateStr)) {
                return false;
            }
            // Check if this date is in the deleted instances list
            if (taskRepeatCfg.deletedInstanceDates?.includes(dateStr)) {
                return false;
            }
            const rd = (0, get_newest_possible_due_date_util_1.getNewestPossibleDueDate)(taskRepeatCfg, dateToCheckDate);
            return !!rd && (0, is_same_day_1.isSameDay)(rd, dateToCheckDate);
        }));
});
// Returns all task repeat configs that need task creation up to the specified day
// This includes all overdue tasks regardless of their specific due date
exports.selectAllUnprocessedTaskRepeatCfgs = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs, { dayDate }) => {
    const dateToCheckTimestamp = dayDate;
    const dateToCheckDate = new Date(dateToCheckTimestamp);
    const dateStr = (0, get_db_date_str_1.getDbDateStr)(dateToCheckTimestamp);
    return (taskRepeatCfgs &&
        taskRepeatCfgs.filter((taskRepeatCfg) => {
            // Skip paused repeat configs - they should not generate task instances
            if (taskRepeatCfg.isPaused) {
                return false;
            }
            const effectiveLastDay = (0, get_effective_last_task_creation_day_util_1.getEffectiveLastTaskCreationDay)(taskRepeatCfg);
            if (effectiveLastDay === dateStr ||
                // also check for if future instance was already created via the work-view button
                (effectiveLastDay && effectiveLastDay > dateStr)) {
                return false;
            }
            // Check if this date is in the deleted instances list
            if (taskRepeatCfg.deletedInstanceDates?.includes(dateStr)) {
                return false;
            }
            const rd = (0, get_newest_possible_due_date_util_1.getNewestPossibleDueDate)(taskRepeatCfg, dateToCheckDate);
            return !!rd;
        }));
});
exports.selectTaskRepeatCfgsByProjectId = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs, props) => {
    return taskRepeatCfgs
        .filter((cfg) => cfg.projectId === props.projectId)
        .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
});
exports.selectTaskRepeatCfgsByTagId = (0, store_1.createSelector)(exports.selectAllTaskRepeatCfgs, (taskRepeatCfgs, props) => {
    return taskRepeatCfgs
        .filter((cfg) => cfg.tagIds?.includes(props.tagId))
        .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
});
exports.selectTaskRepeatCfgByIdAllowUndefined = (0, store_1.createSelector)(exports.selectTaskRepeatCfgFeatureState, (state, props) => state.entities[props.id]);
// FOR DEBUG
// export const selectTaskRepeatCfgsForExactDay = createSelector(
//   selectAllTaskRepeatCfgs,
//   (
//     taskRepeatCfgs: TaskRepeatCfg[],
//     { dayDate }: { dayDate: number },
//   ): TaskRepeatCfg[] => {
//     return taskRepeatCfgs;
//   },
// );
// export const selectAllUnprocessedTaskRepeatCfgs = createSelector(
//   selectAllTaskRepeatCfgs,
//   (
//     taskRepeatCfgs: TaskRepeatCfg[],
//     { dayDate }: { dayDate: number },
//   ): TaskRepeatCfg[] => {
//     return taskRepeatCfgs;
//   },
// );
//# sourceMappingURL=task-repeat-cfg.selectors.js.map