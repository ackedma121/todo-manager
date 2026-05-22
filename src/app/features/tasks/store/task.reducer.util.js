"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeTaskFromParentSideEffects = exports.deleteTaskHelper = exports.updateTimeEstimateForTask = exports.updateTimeSpentForTask = exports.updateStartDateForRepeatableTask = exports.updateDoneOnForTask = exports.reCalcTimeEstimateForParentIfParent = exports.reCalcTimeSpentForParentIfParent = exports.reCalcTimesForParentIfParent = exports.getTaskById = void 0;
const calc_total_time_spent_1 = require("../util/calc-total-time-spent");
const task_adapter_1 = require("./task.adapter");
const filter_out_id_1 = require("../../../util/filter-out-id");
const log_1 = require("../../../core/log");
const dev_error_1 = require("../../../util/dev-error");
const get_db_date_str_1 = require("../../../util/get-db-date-str");
const getTaskById = (taskId, state) => {
    if (!state.entities[taskId]) {
        throw new Error('Task not found: ' + taskId);
    }
    else {
        return state.entities[taskId];
    }
};
exports.getTaskById = getTaskById;
// SHARED REDUCER ACTIONS
// ----------------------
const reCalcTimesForParentIfParent = (parentId, state) => {
    const stateWithTimeEstimate = (0, exports.reCalcTimeEstimateForParentIfParent)(parentId, state);
    return (0, exports.reCalcTimeSpentForParentIfParent)(parentId, stateWithTimeEstimate);
};
exports.reCalcTimesForParentIfParent = reCalcTimesForParentIfParent;
const reCalcTimeSpentForParentIfParent = (parentId, state) => {
    if (parentId) {
        const parentTask = state.entities[parentId];
        if (!parentTask) {
            log_1.TaskLog.err(`Parent task ${parentId} not found in reCalcTimeSpentForParentIfParent`);
            return state;
        }
        const subTasks = parentTask.subTaskIds
            .map((id) => state.entities[id])
            .filter((task) => !!task);
        const timeSpentOnDayParent = {};
        subTasks.forEach((subTask) => {
            if (subTask.timeSpentOnDay) {
                Object.keys(subTask.timeSpentOnDay).forEach((strDate) => {
                    if (subTask.timeSpentOnDay[strDate]) {
                        if (!timeSpentOnDayParent[strDate]) {
                            timeSpentOnDayParent[strDate] = 0;
                        }
                        timeSpentOnDayParent[strDate] += subTask.timeSpentOnDay[strDate];
                    }
                });
            }
        });
        return task_adapter_1.taskAdapter.updateOne({
            id: parentId,
            changes: {
                timeSpentOnDay: timeSpentOnDayParent,
                timeSpent: (0, calc_total_time_spent_1.calcTotalTimeSpent)(timeSpentOnDayParent),
            },
        }, state);
    }
    else {
        return state;
    }
};
exports.reCalcTimeSpentForParentIfParent = reCalcTimeSpentForParentIfParent;
const reCalcTimeEstimateForParentIfParent = (parentId, state, upd) => {
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found in reCalcTimeEstimateForParentIfParent`);
        return state;
    }
    const subTasks = parentTask.subTaskIds
        .map((id) => {
        const task = state.entities[id];
        if (!task)
            return null;
        // we do this since we also need to consider the done value of the update
        return upd && upd.id === id ? { ...task, ...upd.changes } : task;
    })
        .filter((task) => !!task);
    // TaskLog.log(
    //   subTasks.reduce((acc: number, st: Task) => {
    //     TaskLog.log(
    //       (st.isDone ? 0 : Math.max(0, st.timeEstimate - st.timeSpent)) / 60 / 1000,
    //     );
    //
    //     return acc + (st.isDone ? 0 : Math.max(0, st.timeEstimate - st.timeSpent));
    //   }, 0) /
    //     60 /
    //     1000,
    // );
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            timeEstimate: subTasks.reduce((acc, st) => acc + (st.isDone ? 0 : Math.max(0, st.timeEstimate - st.timeSpent)), 0),
        },
    }, state);
};
exports.reCalcTimeEstimateForParentIfParent = reCalcTimeEstimateForParentIfParent;
const updateDoneOnForTask = (upd, state, todayStr) => {
    const task = state.entities[upd.id];
    const isToDone = upd.changes.isDone === true;
    const isToUnDone = upd.changes.isDone === false;
    if (isToDone || isToUnDone) {
        const hasExistingSchedule = typeof task.dueDay === 'string' || typeof task.dueWithTime === 'number';
        const hasScheduleInUpdate = Object.prototype.hasOwnProperty.call(upd.changes, 'dueDay') ||
            Object.prototype.hasOwnProperty.call(upd.changes, 'dueWithTime');
        const doneOn = typeof upd.changes.doneOn === 'number' ? upd.changes.doneOn : Date.now();
        const completionDay = typeof upd.changes.doneOn === 'number'
            ? (0, get_db_date_str_1.getDbDateStr)(upd.changes.doneOn)
            : todayStr;
        const changes = {
            ...(isToDone
                ? {
                    doneOn,
                    ...(!task.parentId && !hasExistingSchedule && !hasScheduleInUpdate
                        ? { dueDay: completionDay }
                        : {}),
                }
                : {}),
            ...(isToUnDone ? { doneOn: undefined } : {}),
        };
        return task_adapter_1.taskAdapter.updateOne({
            id: task.id,
            changes,
        }, state);
    }
    else {
        return state;
    }
};
exports.updateDoneOnForTask = updateDoneOnForTask;
const updateStartDateForRepeatableTask = (upd, state) => {
    const task = state.entities[upd.id];
    const isToDone = upd.changes.isDone === true;
    const isToUnDone = upd.changes.isDone === false;
    if (isToDone || isToUnDone) {
        const changes = {
            ...(isToDone ? { doneOn: Date.now(), dueDay: undefined } : {}),
            ...(isToUnDone ? { doneOn: undefined } : {}),
        };
        return task_adapter_1.taskAdapter.updateOne({
            id: task.id,
            changes,
        }, state);
    }
    else {
        return state;
    }
};
exports.updateStartDateForRepeatableTask = updateStartDateForRepeatableTask;
/**
 * Incrementally updates parent's timeSpentOnDay based on delta from subtask change.
 * Much faster than full recalculation when only one day changed.
 */
const updateParentTimeSpentIncremental = (parentId, oldTimeSpentOnDay, newTimeSpentOnDay, state) => {
    const parent = state.entities[parentId];
    if (!parent)
        return state;
    // Find what days changed and by how much
    const allDays = new Set([
        ...Object.keys(oldTimeSpentOnDay || {}),
        ...Object.keys(newTimeSpentOnDay),
    ]);
    let totalDelta = 0;
    const parentTimeSpentOnDay = { ...parent.timeSpentOnDay };
    for (const day of allDays) {
        const oldVal = oldTimeSpentOnDay?.[day] || 0;
        const newVal = newTimeSpentOnDay[day] || 0;
        const delta = newVal - oldVal;
        if (delta !== 0) {
            totalDelta += delta;
            const currentParentVal = parentTimeSpentOnDay[day] || 0;
            const newParentVal = currentParentVal + delta;
            if (newParentVal > 0) {
                parentTimeSpentOnDay[day] = newParentVal;
            }
            else {
                delete parentTimeSpentOnDay[day];
            }
        }
    }
    return task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            timeSpentOnDay: parentTimeSpentOnDay,
            timeSpent: parent.timeSpent + totalDelta,
        },
    }, state);
};
const updateTimeSpentForTask = (id, newTimeSpentOnDay, state) => {
    if (!newTimeSpentOnDay) {
        return state;
    }
    const task = (0, exports.getTaskById)(id, state);
    const oldTimeSpentOnDay = task.timeSpentOnDay;
    const timeSpent = (0, calc_total_time_spent_1.calcTotalTimeSpent)(newTimeSpentOnDay);
    const stateAfterUpdate = task_adapter_1.taskAdapter.updateOne({
        id,
        changes: {
            timeSpentOnDay: newTimeSpentOnDay,
            timeSpent,
        },
    }, state);
    // Use incremental update for parent instead of full recalculation
    return task.parentId
        ? updateParentTimeSpentIncremental(task.parentId, oldTimeSpentOnDay, newTimeSpentOnDay, stateAfterUpdate)
        : stateAfterUpdate;
};
exports.updateTimeSpentForTask = updateTimeSpentForTask;
const updateTimeEstimateForTask = (upd, newEstimate = null, state) => {
    if (typeof newEstimate === 'number' || 'isDone' in upd.changes) {
        const task = (0, exports.getTaskById)(upd.id, state);
        const stateAfterUpdate = typeof newEstimate === 'number'
            ? task_adapter_1.taskAdapter.updateOne({
                id: upd.id,
                changes: {
                    timeEstimate: newEstimate,
                },
            }, state)
            : state;
        return task.parentId
            ? (0, exports.reCalcTimeEstimateForParentIfParent)(task.parentId, stateAfterUpdate, upd)
            : stateAfterUpdate;
    }
    return state;
};
exports.updateTimeEstimateForTask = updateTimeEstimateForTask;
const deleteTaskHelper = (state, taskToDelete) => {
    let stateCopy = task_adapter_1.taskAdapter.removeOne(taskToDelete.id, state);
    let currentTaskId = state.currentTaskId === taskToDelete.id ? null : state.currentTaskId;
    // PARENT TASK side effects
    // also delete from parent task if any
    if (taskToDelete.parentId) {
        stateCopy = (0, exports.removeTaskFromParentSideEffects)(stateCopy, taskToDelete, true);
    }
    // SUB TASK side effects
    // also delete all sub tasks if any
    const payloadSubTaskIds = taskToDelete.subTaskIds || [];
    // DEFENSIVE FIX: Also check state for subtasks not in subTaskIds.
    // This handles race conditions where subtasks were added but parent's
    // subTaskIds wasn't synced before a SYNC_IMPORT + moveToArchive.
    // See: https://github.com/johannesjo/todo-manager/issues/XXXX
    const stateSubTaskIds = state.ids.filter((id) => state.entities[id]?.parentId === taskToDelete.id);
    // Find orphans: subtasks in state but NOT in payload's subTaskIds
    const orphanSubTaskIds = stateSubTaskIds.filter((id) => !payloadSubTaskIds.includes(id));
    // Log devError if we found orphan subtasks - this indicates an upstream bug
    if (orphanSubTaskIds.length > 0) {
        (0, dev_error_1.devError)(`[deleteTaskHelper] Found ${orphanSubTaskIds.length} orphan subtask(s) not in parent's subTaskIds. ` +
            `Parent: ${taskToDelete.id}, Orphans: ${orphanSubTaskIds.join(', ')}. ` +
            `This indicates a sync race condition - subtasks added but parent.subTaskIds not updated before archive.`);
    }
    // Combine both lists to ensure all subtasks are removed
    const allSubTaskIds = [...new Set([...payloadSubTaskIds, ...stateSubTaskIds])];
    if (allSubTaskIds.length > 0) {
        stateCopy = task_adapter_1.taskAdapter.removeMany(allSubTaskIds, stateCopy);
        // unset current if one of them is the current task
        currentTaskId =
            !!currentTaskId && allSubTaskIds.includes(currentTaskId) ? null : currentTaskId;
    }
    return {
        ...stateCopy,
        currentTaskId,
    };
};
exports.deleteTaskHelper = deleteTaskHelper;
const removeTaskFromParentSideEffects = (state, taskToRemove, isCopyTimesAfterLast = false) => {
    const parentId = taskToRemove.parentId;
    const parentTask = state.entities[parentId];
    if (!parentTask) {
        log_1.TaskLog.err(`Parent task ${parentId} not found in removeTaskFromParentSideEffects`);
        return state;
    }
    const isWasLastSubTask = parentTask.subTaskIds.length === 1;
    let newState = task_adapter_1.taskAdapter.updateOne({
        id: parentId,
        changes: {
            subTaskIds: parentTask.subTaskIds.filter((0, filter_out_id_1.filterOutId)(taskToRemove.id)),
            // copy over sub task time stuff if it was the last sub task
            ...(isWasLastSubTask && isCopyTimesAfterLast
                ? {
                    timeSpentOnDay: taskToRemove.timeSpentOnDay,
                    timeEstimate: taskToRemove.timeEstimate,
                }
                : {}),
        },
    }, state);
    // also update time spent for parent if it was not copied over from sub task
    if (!isWasLastSubTask || !isCopyTimesAfterLast) {
        newState = (0, exports.reCalcTimeSpentForParentIfParent)(parentId, newState);
        newState = (0, exports.reCalcTimeEstimateForParentIfParent)(parentId, newState);
    }
    return newState;
};
exports.removeTaskFromParentSideEffects = removeTaskFromParentSideEffects;
//# sourceMappingURL=task.reducer.util.js.map