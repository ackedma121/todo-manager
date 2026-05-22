"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskReducer = exports.initialTaskState = exports.TASK_FEATURE_NAME = exports.taskAdapter = void 0;
const task_actions_1 = require("./task.actions");
const task_model_1 = require("../task.model");
const calc_total_time_spent_1 = require("../util/calc-total-time-spent");
const task_repeat_cfg_actions_1 = require("../../task-repeat-cfg/store/task-repeat-cfg.actions");
const task_reducer_util_1 = require("./task.reducer.util");
const task_adapter_1 = require("./task.adapter");
Object.defineProperty(exports, "taskAdapter", { enumerable: true, get: function () { return task_adapter_1.taskAdapter; } });
const work_context_meta_helper_1 = require("../../work-context/store/work-context-meta.helper");
const array_move_1 = require("../../../util/array-move");
const filter_out_id_1 = require("../../../util/filter-out-id");
const task_attachment_actions_1 = require("../task-attachment/task-attachment.actions");
const unique_1 = require("../../../util/unique");
const round_duration_1 = require("../../../util/round-duration");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const store_1 = require("@ngrx/store");
const planner_actions_1 = require("../../planner/store/planner.actions");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
const time_tracking_actions_1 = require("../../time-tracking/store/time-tracking.actions");
const log_1 = require("../../../core/log");
const dev_error_1 = require("../../../util/dev-error");
exports.TASK_FEATURE_NAME = 'tasks';
/**
 * Checks if moving a task under a new parent would create a circular reference.
 * A circular reference occurs when taskId would become a subtask of one of its descendants.
 */
const wouldCreateCircularReference = (state, taskId, newParentId) => {
    // Check if newParentId is taskId itself or a descendant of taskId
    let current = newParentId;
    const visited = new Set();
    while (current) {
        if (current === taskId)
            return true; // Would create cycle
        if (visited.has(current))
            return false; // Already visited, no cycle
        visited.add(current);
        const task = state.entities[current];
        current = task?.parentId || '';
    }
    return false;
};
// Normalize timeSpentOnDay at the data boundary so all consumers can trust the
// invariant: timeSpentOnDay is always a valid object, never undefined. This mirrors
// normalizeCountOnDay in simple-counter.reducer.ts. Fixing it here (rather than
// adding optional-chaining guards at every access site) is correct because:
//   1. The TypeScript type says timeSpentOnDay is required — the compiler won't catch
//      unguarded accesses, so individual guards are invisible and get reverted.
//   2. The undefined comes from legacy persisted data written before the field existed.
//      It is a data-integrity issue, not a valid domain state; the type is correct.
//   3. Normalizing once at load time is cheaper and more reliable than N guards.
const normalizeTimeSpentOnDay = (state) => {
    let hasUndefined = false;
    for (const id of state.ids) {
        if (state.entities[id] && !state.entities[id].timeSpentOnDay) {
            hasUndefined = true;
            break;
        }
    }
    if (!hasUndefined)
        return state;
    const entities = {};
    for (const id of state.ids) {
        const task = state.entities[id];
        entities[id] = task && !task.timeSpentOnDay ? { ...task, timeSpentOnDay: {} } : task;
    }
    return { ...state, entities };
};
const normalizeSubTaskIds = (state) => {
    const parentIdsWithDuplicates = [];
    for (const id of state.ids) {
        const task = state.entities[id];
        if (task?.subTaskIds && new Set(task.subTaskIds).size !== task.subTaskIds.length) {
            parentIdsWithDuplicates.push(id);
        }
    }
    if (parentIdsWithDuplicates.length === 0)
        return state;
    const entities = { ...state.entities };
    for (const id of parentIdsWithDuplicates) {
        const task = state.entities[id];
        if (task) {
            entities[id] = {
                ...task,
                subTaskIds: (0, unique_1.unique)(task.subTaskIds),
            };
        }
    }
    return { ...state, entities };
};
// REDUCER
// -------
exports.initialTaskState = task_adapter_1.taskAdapter.getInitialState({
    // TODO maybe at least move those properties to an ui property
    currentTaskId: null,
    selectedTaskId: null,
    taskDetailTargetPanel: task_model_1.TaskDetailTargetPanel.Default,
    lastCurrentTaskId: null,
    isDataLoaded: false,
});
exports.taskReducer = (0, store_1.createReducer)(exports.initialTaskState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => {
    if (!appDataComplete.task)
        return state;
    const task = appDataComplete.task;
    // Sanitize: ensure ids only contains IDs that have entities
    const ids = task.ids;
    const hasOrphans = ids.some((id) => !task.entities[id]);
    if (hasOrphans) {
        (0, dev_error_1.devError)('loadAllData: Found orphaned task IDs in loaded state — sanitizing');
    }
    const sanitized = hasOrphans
        ? { ...task, ids: ids.filter((id) => !!task.entities[id]) }
        : task;
    return normalizeSubTaskIds(normalizeTimeSpentOnDay({
        ...sanitized,
        currentTaskId: null,
        selectedTaskId: null,
        lastCurrentTaskId: task.currentTaskId,
        isDataLoaded: true,
    }));
}), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteProject, (state, { allTaskIds }) => {
    return task_adapter_1.taskAdapter.removeMany(allTaskIds, {
        ...state,
        currentTaskId: state.currentTaskId && allTaskIds.includes(state.currentTaskId)
            ? null
            : state.currentTaskId,
    });
}), (0, store_1.on)(time_tracking_actions_1.TimeTrackingActions.addTimeSpent, (state, { task, date, duration }) => {
    // NaN/Infinity → JSON.stringify → null → auto-fix zeroes the day. Catch source.
    if (!Number.isFinite(duration)) {
        (0, dev_error_1.devError)(`addTimeSpent: non-finite duration for task ${task.id} on ${date}: ${duration}`);
        return state;
    }
    const currentTimeSpentForTickDay = (task.timeSpentOnDay && +task.timeSpentOnDay[date]) || 0;
    return (0, task_reducer_util_1.updateTimeSpentForTask)(task.id, {
        ...task.timeSpentOnDay,
        [date]: currentTimeSpentForTickDay + duration,
    }, state);
}), 
// Sync time spent from remote clients
// Local: no-op (state already updated by addTimeSpent ticks)
// Remote: apply the batched duration
(0, store_1.on)(time_tracking_actions_1.syncTimeSpent, (state, action) => {
    // Only apply for remote actions - local state is already up-to-date
    if (!action.meta.isRemote) {
        return state;
    }
    const { taskId, date, duration } = action;
    const task = state.entities[taskId];
    if (!task) {
        log_1.TaskLog.warn(`[syncTimeSpent] Task ${taskId} not found, skipping`);
        return state;
    }
    if (!Number.isFinite(duration)) {
        (0, dev_error_1.devError)(`syncTimeSpent (remote): non-finite duration for task ${taskId} on ${date}: ${duration}`);
        return state;
    }
    const currentTimeSpentForDay = (task.timeSpentOnDay && +task.timeSpentOnDay[date]) || 0;
    return (0, task_reducer_util_1.updateTimeSpentForTask)(taskId, {
        ...task.timeSpentOnDay,
        [date]: currentTimeSpentForDay + duration,
    }, state);
}), 
//--------------------------------
// TODO check if working
(0, store_1.on)(task_actions_1.setCurrentTask, (state, { id }) => {
    if (id) {
        const task = (0, task_reducer_util_1.getTaskById)(id, state);
        const subTaskIds = task.subTaskIds;
        let taskToStartId = id;
        if (subTaskIds && subTaskIds.length) {
            const undoneTasks = subTaskIds
                .map((tid) => (0, task_reducer_util_1.getTaskById)(tid, state))
                .filter((ta) => !ta.isDone);
            taskToStartId = undoneTasks.length ? undoneTasks[0].id : subTaskIds[0];
        }
        return {
            ...task_adapter_1.taskAdapter.updateOne({
                id: taskToStartId,
                changes: { isDone: false, doneOn: undefined },
            }, state),
            currentTaskId: taskToStartId,
            selectedTaskId: state.selectedTaskId && taskToStartId,
        };
    }
    else {
        return {
            ...state,
            currentTaskId: null,
        };
    }
}), (0, store_1.on)(task_actions_1.unsetCurrentTask, (state) => {
    // Preserve lastCurrentTaskId when currentTaskId is already null (no-op unset).
    return {
        ...state,
        currentTaskId: null,
        lastCurrentTaskId: state.currentTaskId ?? state.lastCurrentTaskId,
    };
}), (0, store_1.on)(task_actions_1.setSelectedTask, (state, { id, taskDetailTargetPanel, isSkipToggle }) => {
    if (state.taskDetailTargetPanel === task_model_1.TaskDetailTargetPanel.DONT_OPEN_PANEL &&
        taskDetailTargetPanel !== null &&
        id) {
        return {
            ...state,
            taskDetailTargetPanel: task_model_1.TaskDetailTargetPanel.DONT_OPEN_PANEL,
            selectedTaskId: id,
        };
    }
    if (isSkipToggle) {
        return {
            ...state,
            taskDetailTargetPanel: taskDetailTargetPanel || null,
            selectedTaskId: id,
        };
    }
    const isExplicitTargetPanel = !!taskDetailTargetPanel &&
        taskDetailTargetPanel !== task_model_1.TaskDetailTargetPanel.Default &&
        taskDetailTargetPanel !== task_model_1.TaskDetailTargetPanel.DONT_OPEN_PANEL;
    if (id && id === state.selectedTaskId && isExplicitTargetPanel) {
        return {
            ...state,
            taskDetailTargetPanel,
        };
    }
    return {
        ...state,
        taskDetailTargetPanel: !id || id === state.selectedTaskId ? null : taskDetailTargetPanel || null,
        selectedTaskId: id === state.selectedTaskId ? null : id,
    };
}), 
// Task Actions
// ------------
(0, store_1.on)(task_actions_1.__updateMultipleTaskSimple, (state, { taskUpdates }) => {
    return task_adapter_1.taskAdapter.updateMany(taskUpdates, state);
}), (0, store_1.on)(task_actions_1.updateTaskUi, (state, { task }) => {
    return task_adapter_1.taskAdapter.updateOne(task, state);
}), 
// Bulk task updates - used for archive task batch operations
(0, store_1.on)(task_shared_actions_1.TaskSharedActions.updateTasks, (state, { tasks }) => {
    return task_adapter_1.taskAdapter.updateMany(tasks, state);
}), 
// TODO simplify
(0, store_1.on)(task_actions_1.toggleTaskHideSubTasks, (state, { taskId, isShowLess, isEndless }) => {
    const task = (0, task_reducer_util_1.getTaskById)(taskId, state);
    const subTasks = task.subTaskIds.map((id) => (0, task_reducer_util_1.getTaskById)(id, state));
    const doneTasksLength = subTasks.filter((t) => t.isDone).length;
    const isDoneTaskCaseNeeded = doneTasksLength && doneTasksLength < subTasks.length;
    // for easier calculations we use 0 instead of undefined for show state
    const oldVal = task._hideSubTasksMode || 0;
    let newVal = isShowLess ? oldVal + 1 : oldVal - 1;
    if (!isDoneTaskCaseNeeded && newVal === 1) {
        if (isShowLess) {
            newVal = 2;
        }
        else {
            newVal = 0;
        }
    }
    if (isEndless) {
        if (newVal < 0) {
            newVal = 2;
        }
        else if (newVal > 2) {
            newVal = 0;
        }
    }
    else {
        if (newVal < 0) {
            newVal = 0;
        }
        else if (newVal > 2) {
            newVal = 2;
        }
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            _hideSubTasksMode: newVal || undefined,
        },
    }, state);
}), (0, store_1.on)(task_actions_1.moveSubTask, (state, { taskId, srcTaskId, targetTaskId, afterTaskId }) => {
    // Guard against invalid moves (e.g. 'UNDONE' passed as ID) that may
    // appear in older op-log entries. Also reject self-moves where the
    // task being moved is its own src/target — that would put a task into
    // its own subTaskIds.
    if (!state.entities[srcTaskId] ||
        !state.entities[targetTaskId] ||
        taskId === srcTaskId ||
        taskId === targetTaskId) {
        log_1.TaskLog.warn('Ignoring invalid moveSubTask action', {
            taskId,
            srcTaskId,
            targetTaskId,
        });
        return state;
    }
    // Prevent circular references (task becoming subtask of its own descendant)
    if (wouldCreateCircularReference(state, taskId, targetTaskId)) {
        log_1.TaskLog.err(`Cannot move task ${taskId} under ${targetTaskId}: would create circular reference`);
        return state;
    }
    let newState = state;
    const oldPar = (0, task_reducer_util_1.getTaskById)(srcTaskId, state);
    const newPar = (0, task_reducer_util_1.getTaskById)(targetTaskId, state);
    // for old parent remove
    newState = task_adapter_1.taskAdapter.updateOne({
        id: oldPar.id,
        changes: {
            subTaskIds: oldPar.subTaskIds.filter((0, filter_out_id_1.filterOutId)(taskId)),
        },
    }, newState);
    newState = (0, task_reducer_util_1.reCalcTimesForParentIfParent)(oldPar.id, newState);
    // for new parent add using anchor-based positioning
    const newParSubTaskIds = newState.entities[newPar.id].subTaskIds;
    newState = task_adapter_1.taskAdapter.updateOne({
        id: newPar.id,
        changes: {
            subTaskIds: (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, newParSubTaskIds),
        },
    }, newState);
    newState = (0, task_reducer_util_1.reCalcTimesForParentIfParent)(newPar.id, newState);
    // change parent id for moving task
    newState = task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            parentId: newPar.id,
            projectId: newPar.projectId,
        },
    }, newState);
    return newState;
}), (0, store_1.on)(task_actions_1.moveSubTaskUp, (state, { id, parentId }) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found`);
        return state;
    }
    const parentSubTaskIds = parentTask.subTaskIds;
    // Check if the subtask is actually in the parent's subtask list
    if (!parentSubTaskIds.includes(id)) {
        log_1.TaskLog.err(`Subtask ${id} not found in parent ${parentId} subtasks`);
        return state;
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            subTaskIds: (0, array_move_1.arrayMoveLeft)(parentSubTaskIds, id),
        },
    }, state);
}), (0, store_1.on)(task_actions_1.moveSubTaskDown, (state, { id, parentId }) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found`);
        return state;
    }
    const parentSubTaskIds = parentTask.subTaskIds;
    // Check if the subtask is actually in the parent's subtask list
    if (!parentSubTaskIds.includes(id)) {
        log_1.TaskLog.err(`Subtask ${id} not found in parent ${parentId} subtasks`);
        return state;
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            subTaskIds: (0, array_move_1.arrayMoveRight)(parentSubTaskIds, id),
        },
    }, state);
}), (0, store_1.on)(task_actions_1.moveSubTaskToTop, (state, { id, parentId }) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found`);
        return state;
    }
    const parentSubTaskIds = parentTask.subTaskIds;
    // Check if the subtask is actually in the parent's subtask list
    if (!parentSubTaskIds.includes(id)) {
        log_1.TaskLog.err(`Subtask ${id} not found in parent ${parentId} subtasks`);
        return state;
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            subTaskIds: (0, array_move_1.arrayMoveToStart)(parentSubTaskIds, id),
        },
    }, state);
}), (0, store_1.on)(task_actions_1.moveSubTaskToBottom, (state, { id, parentId }) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found`);
        return state;
    }
    const parentSubTaskIds = parentTask.subTaskIds;
    // Check if the subtask is actually in the parent's subtask list
    if (!parentSubTaskIds.includes(id)) {
        log_1.TaskLog.err(`Subtask ${id} not found in parent ${parentId} subtasks`);
        return state;
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            subTaskIds: (0, array_move_1.arrayMoveToEnd)(parentSubTaskIds, id),
        },
    }, state);
}), (0, store_1.on)(task_actions_1.removeTimeSpent, (state, { id, date, duration }) => {
    const task = (0, task_reducer_util_1.getTaskById)(id, state);
    const currentTimeSpentForTickDay = (task.timeSpentOnDay && +task.timeSpentOnDay[date]) || 0;
    return (0, task_reducer_util_1.updateTimeSpentForTask)(id, {
        ...task.timeSpentOnDay,
        [date]: Math.max(currentTimeSpentForTickDay - duration, 0),
    }, state);
}), (0, store_1.on)(task_actions_1.addSubTask, (state, { task, parentId }) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        (0, dev_error_1.devError)(`Parent task ${parentId} not found when trying to add sub task`);
        return state;
    }
    // add item1
    const stateCopy = task_adapter_1.taskAdapter.addOne({
        ...task,
        // update timeSpent if first sub task and non present
        // Guard timeSpentOnDay: legacy/imported tasks may have undefined here
        ...(parentTask.subTaskIds.length === 0 &&
            Object.keys(task.timeSpentOnDay || {}).length === 0
            ? {
                timeSpentOnDay: parentTask.timeSpentOnDay,
                timeSpent: (0, calc_total_time_spent_1.calcTotalTimeSpent)(parentTask.timeSpentOnDay),
            }
            : {}),
        // update timeEstimate if first sub task and non present
        ...(parentTask.subTaskIds.length === 0 && !task.timeEstimate
            ? { timeEstimate: parentTask.timeEstimate }
            : {}),
        parentId,
        // should always be empty
        tagIds: [],
        // should always be the one of the parent
        projectId: parentTask.projectId,
    }, state);
    // Keep this guard at the reducer boundary: normal creators generate fresh IDs,
    // but op-log replay/import or direct action dispatch can replay the same task ID.
    const parentSubTaskIds = parentTask.subTaskIds.includes(task.id)
        ? parentTask.subTaskIds
        : [...parentTask.subTaskIds, task.id];
    const stateWithParentTask = {
        ...stateCopy,
        // update current task to new sub task if parent was current before
        ...(state.currentTaskId === parentId ? { currentTaskId: task.id } : {}),
        // also add to parent task
        entities: {
            ...stateCopy.entities,
            [parentId]: {
                ...parentTask,
                subTaskIds: parentSubTaskIds,
            },
        },
    };
    return (0, task_reducer_util_1.reCalcTimesForParentIfParent)(parentId, stateWithParentTask);
}), (0, store_1.on)(task_actions_1.toggleStart, (state) => {
    if (state.currentTaskId) {
        return {
            ...state,
            lastCurrentTaskId: state.currentTaskId,
        };
    }
    return state;
}), (0, store_1.on)(task_actions_1.roundTimeSpentForDay, (state, { day, taskIds, isRoundUp, roundTo, projectId }) => {
    const isLimitToProject = !!projectId || projectId === null;
    const idsToUpdateDirectly = taskIds.filter((id) => {
        const task = (0, task_reducer_util_1.getTaskById)(id, state);
        return ((task.subTaskIds.length === 0 || !!task.parentId) &&
            (!isLimitToProject || task.projectId === projectId));
    });
    const subTaskIds = idsToUpdateDirectly.filter((id) => !!(0, task_reducer_util_1.getTaskById)(id, state).parentId);
    const parentTaskToReCalcIds = (0, unique_1.unique)(subTaskIds.map((id) => (0, task_reducer_util_1.getTaskById)(id, state).parentId));
    const updateSubsAndMainWithoutSubs = idsToUpdateDirectly.map((id) => {
        // Guard timeSpentOnDay: legacy/imported tasks may have undefined here
        const spentOnDayBefore = (0, task_reducer_util_1.getTaskById)(id, state).timeSpentOnDay || {};
        const timeSpentOnDayUpdated = {
            ...spentOnDayBefore,
            [day]: (0, round_duration_1.roundDurationVanilla)(spentOnDayBefore[day], roundTo, isRoundUp),
        };
        return {
            id,
            changes: {
                timeSpentOnDay: timeSpentOnDayUpdated,
                timeSpent: (0, calc_total_time_spent_1.calcTotalTimeSpent)(timeSpentOnDayUpdated),
            },
        };
    });
    // // update subs
    const newState = task_adapter_1.taskAdapter.updateMany(updateSubsAndMainWithoutSubs, state);
    // reCalc parents
    return parentTaskToReCalcIds.reduce((acc, parentId) => (0, task_reducer_util_1.reCalcTimeSpentForParentIfParent)(parentId, acc), newState);
}), 
// TAG STUFF
// ---------
(0, store_1.on)(task_shared_actions_1.TaskSharedActions.addTagToTask, (state, { taskId, tagId }) => {
    const task = state.entities[taskId];
    if (!task)
        return state;
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            tagIds: (0, unique_1.unique)([...task.tagIds, tagId]),
        },
    }, state);
}), 
// TASK ARCHIVE STUFF
// ------------------
(0, store_1.on)(task_shared_actions_1.TaskSharedActions.moveToArchive, (state, { tasks }) => {
    let copyState = state;
    tasks.forEach((task) => {
        copyState = (0, task_reducer_util_1.deleteTaskHelper)(copyState, task);
    });
    return {
        ...copyState,
    };
}), 
// REPEAT STUFF
// ------------
(0, store_1.on)(task_repeat_cfg_actions_1.addTaskRepeatCfgToTask, (state, { taskRepeatCfg, taskId }) => {
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            repeatCfgId: taskRepeatCfg.id,
        },
    }, state);
}), 
// TASK ATTACHMENTS
// ----------------
(0, store_1.on)(task_attachment_actions_1.addTaskAttachment, (state, { taskId, taskAttachment }) => {
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            attachments: [...(0, task_reducer_util_1.getTaskById)(taskId, state).attachments, taskAttachment],
        },
    }, state);
}), (0, store_1.on)(task_attachment_actions_1.updateTaskAttachment, (state, { taskId, taskAttachment }) => {
    const attachments = (0, task_reducer_util_1.getTaskById)(taskId, state).attachments;
    const updatedAttachments = attachments.map((attachment) => attachment.id === taskAttachment.id
        ? {
            ...attachment,
            ...taskAttachment.changes,
        }
        : attachment);
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            attachments: updatedAttachments,
        },
    }, state);
}), (0, store_1.on)(task_attachment_actions_1.deleteTaskAttachment, (state, { taskId, id }) => {
    return task_adapter_1.taskAdapter.updateOne({
        id: taskId,
        changes: {
            attachments: (0, task_reducer_util_1.getTaskById)(taskId, state).attachments.filter((at) => at.id !== id),
        },
    }, state);
}), 
// PLANNER STUFF
// --------------
// NOTE: transferTask is now handled in planner-shared.reducer.ts
(0, store_1.on)(planner_actions_1.PlannerActions.moveBeforeTask, (state, { toTaskId, fromTask }) => {
    const targetTask = state.entities[toTaskId];
    if (!targetTask) {
        return state;
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: fromTask.id,
        changes: {
            dueDay: targetTask.dueDay,
            dueWithTime: undefined,
        },
    }, state);
}), (0, store_1.on)(planner_actions_1.PlannerActions.planTaskForDay, (state, { task, day }) => {
    return task_adapter_1.taskAdapter.updateOne({
        id: task.id,
        changes: {
            dueDay: day,
            dueWithTime: undefined,
            remindAt: undefined,
        },
    }, state);
}), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.removeTasksFromTodayTag, (state, { taskIds }) => {
    const validTaskIds = taskIds.filter((id) => !!state.entities[id]);
    if (validTaskIds.length !== taskIds.length) {
        (0, dev_error_1.devError)(`removeTasksFromTodayTag: ${taskIds.length - validTaskIds.length} orphan ID(s) filtered`);
    }
    return {
        ...state,
        // we do this to maintain the order of tasks when they are moved to overdue
        ids: [...validTaskIds, ...state.ids.filter((id) => !taskIds.includes(id))],
    };
}), 
// Same reordering for the non-persistent variant (#6992)
(0, store_1.on)(task_shared_actions_1.TaskSharedActions.localRemoveOverdueFromToday, (state, { taskIds }) => {
    const validTaskIds = taskIds.filter((id) => !!state.entities[id]);
    return {
        ...state,
        ids: [...validTaskIds, ...state.ids.filter((id) => !taskIds.includes(id))],
    };
}));
//# sourceMappingURL=task.reducer.js.map