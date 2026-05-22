"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plannerFeature = exports.plannerReducer = exports.plannerInitialState = exports.plannerFeatureKey = void 0;
const store_1 = require("@ngrx/store");
const planner_actions_1 = require("./planner.actions");
const move_item_in_array_1 = require("../../../util/move-item-in-array");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
const log_1 = require("../../../core/log");
exports.plannerFeatureKey = 'planner';
exports.plannerInitialState = {
    days: {},
    addPlannedTasksDialogLastShown: undefined,
    // addPlannedTasksDialogLastShown: undefined,
};
exports.plannerReducer = (0, store_1.createReducer)(exports.plannerInitialState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => appDataComplete.planner ? appDataComplete.planner : state), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.scheduleTaskWithTime, (state, action) => {
    const daysCopy = { ...state.days };
    Object.keys(daysCopy).forEach((day) => {
        const filtered = daysCopy[day].filter((id) => id !== action.task.id);
        if (filtered.length !== daysCopy[day].length) {
            daysCopy[day] = filtered;
        }
    });
    return {
        ...state,
        days: {
            ...daysCopy,
        },
    };
}), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.unscheduleTask, (state, action) => {
    const daysCopy = { ...state.days };
    Object.keys(daysCopy).forEach((day) => {
        const filtered = daysCopy[day].filter((id) => id !== action.id);
        if (filtered.length !== daysCopy[day].length) {
            daysCopy[day] = filtered;
        }
    });
    return {
        ...state,
        days: {
            ...daysCopy,
        },
    };
}), 
// STANDARD_ACTIONS
// ------------
(0, store_1.on)(planner_actions_1.PlannerActions.upsertPlannerDay, (state, action) => ({
    ...state,
    days: {
        ...state.days,
        [action.day]: action.taskIds,
    },
})), (0, store_1.on)(planner_actions_1.PlannerActions.cleanupOldAndUndefinedPlannerTasks, (state, { today, allTaskIds }) => {
    const daysCopy = { ...state.days };
    const todayDate = new Date(today);
    // Use Set for O(1) lookup instead of O(n) .includes() in filter
    const allTaskIdSet = new Set(allTaskIds);
    let wasChanged = false;
    Object.keys(daysCopy).forEach((day) => {
        // NOTE: also deletes today
        if (new Date(day) <= todayDate) {
            delete daysCopy[day];
            wasChanged = true;
        }
        // remove all deleted tasks if day was not deleted
        if (!!daysCopy[day]) {
            const newDayVal = daysCopy[day].filter((id) => allTaskIdSet.has(id));
            if (newDayVal.length !== daysCopy[day].length) {
                daysCopy[day] = newDayVal;
                wasChanged = true;
            }
        }
    });
    if (!wasChanged) {
        return state;
    }
    return {
        ...state,
        days: {
            ...daysCopy,
        },
    };
}), 
// NOTE: transferTask is now handled in planner-shared.reducer.ts
(0, store_1.on)(planner_actions_1.PlannerActions.moveInList, (state, action) => {
    const targetDays = state.days[action.targetDay] || [];
    return {
        ...state,
        days: {
            ...state.days,
            [action.targetDay]: (0, move_item_in_array_1.moveItemInArray)(targetDays, action.fromIndex, action.toIndex),
        },
    };
}), (0, store_1.on)(planner_actions_1.PlannerActions.moveBeforeTask, (state, action) => {
    // TODO check if we can mutate less
    const daysCopy = { ...state.days };
    // filter out from other days
    let wasMutated = false;
    Object.keys(daysCopy).forEach((dayI) => {
        // Use indexOf once instead of includes + filter (avoids double scan)
        const fromIndex = daysCopy[dayI].indexOf(action.fromTask.id);
        if (fromIndex !== -1) {
            daysCopy[dayI] = [
                ...daysCopy[dayI].slice(0, fromIndex),
                ...daysCopy[dayI].slice(fromIndex + 1),
            ];
            wasMutated = true;
        }
        const toIndex = daysCopy[dayI].indexOf(action.toTaskId);
        if (toIndex > -1) {
            log_1.Log.log('toIndex', toIndex);
            const tidsForDay = [...daysCopy[dayI]];
            tidsForDay.splice(toIndex, 0, action.fromTask.id);
            daysCopy[dayI] = tidsForDay;
            wasMutated = true;
        }
    });
    if (!wasMutated) {
        return state;
    }
    return {
        ...state,
        days: {
            ...daysCopy,
        },
    };
}), 
// NOTE: planTaskForDay is now handled in planner-shared.reducer.ts
(0, store_1.on)(planner_actions_1.PlannerActions.updatePlannerDialogLastShown, (state, { today }) => ({
    ...state,
    addPlannedTasksDialogLastShown: today,
})));
exports.plannerFeature = (0, store_1.createFeature)({
    name: exports.plannerFeatureKey,
    reducer: exports.plannerReducer,
});
//# sourceMappingURL=planner.reducer.js.map