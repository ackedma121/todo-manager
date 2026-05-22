"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.tagReducer = exports.initialTagState = exports.selectTagsByIds = exports.selectTagById = exports.computeOrderedTaskIdsForTag = exports.selectTodayTagTaskIds = exports.selectAllTagsWithoutMyDay = exports.selectAllTagIds = exports.selectAllTags = exports.selectTotal = exports.selectAll = exports.selectEntities = exports.selectIds = exports.selectTagFeatureState = exports.tagAdapter = exports.TAG_FEATURE_NAME = void 0;
/**
 * Tag Reducer
 *
 * IMPORTANT: TODAY_TAG is a "Virtual Tag"
 * -----------------------------------------
 * TODAY_TAG (ID: 'TODAY') is handled specially:
 * - Should NEVER be in task.tagIds - membership is determined by task.dueDay
 * - TODAY_TAG.taskIds only stores ordering for the today list
 * - Move handlers below work uniformly for ALL tags including TODAY
 *
 * This pattern keeps move operations (drag/drop, Ctrl+↑/↓) simple.
 * See: docs/ai/today-tag-architecture.md
 */
const entity_1 = require("@ngrx/entity");
const store_1 = require("@ngrx/store");
const tag_const_1 = require("../tag.const");
const work_context_model_1 = require("../../work-context/work-context.model");
const work_context_meta_actions_1 = require("../../work-context/store/work-context-meta.actions");
const work_context_meta_helper_1 = require("../../work-context/store/work-context-meta.helper");
const array_move_1 = require("../../../util/array-move");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const tag_actions_1 = require("./tag.actions");
const log_1 = require("../../../core/log");
exports.TAG_FEATURE_NAME = 'tag';
const WORK_CONTEXT_TYPE = work_context_model_1.WorkContextType.TAG;
exports.tagAdapter = (0, entity_1.createEntityAdapter)();
exports.selectTagFeatureState = (0, store_1.createFeatureSelector)(exports.TAG_FEATURE_NAME);
_a = exports.tagAdapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll, exports.selectTotal = _a.selectTotal;
exports.selectAllTags = (0, store_1.createSelector)(exports.selectTagFeatureState, exports.selectAll);
exports.selectAllTagIds = (0, store_1.createSelector)(exports.selectTagFeatureState, exports.selectIds);
exports.selectAllTagsWithoutMyDay = (0, store_1.createSelector)(exports.selectAllTags, (tags) => tags.filter((tag) => tag.id !== tag_const_1.TODAY_TAG.id));
/**
 * @deprecated Use `selectTodayTaskIds` from work-context.selectors.ts instead.
 *
 * This selector returns raw stored taskIds which may be stale or incomplete.
 * `selectTodayTaskIds` computes membership from task.dueDay (virtual tag pattern)
 * and is self-healing.
 * Exception: cleanup code that removes stale raw TODAY_TAG ids needs this stored order.
 *
 * See: docs/ai/today-tag-architecture.md
 */
exports.selectTodayTagTaskIds = (0, store_1.createSelector)(exports.selectTagFeatureState, (state) => {
    return state.entities[tag_const_1.TODAY_TAG.id].taskIds;
});
/**
 * Helper function to compute ordered task IDs for a tag using board-style hybrid pattern.
 *
 * This pattern makes `task.tagIds` the single source of truth for tag membership,
 * while `tag.taskIds` is used only for ordering. This provides:
 *
 * 1. **Atomic consistency**: Membership determined by task.tagIds (single source of truth)
 * 2. **Order preservation**: User-specified order from tag.taskIds
 * 3. **Self-healing**:
 *    - Stale taskIds in tag.taskIds → gracefully filtered out
 *    - Tasks with tagId not in tag.taskIds → auto-added at end
 *
 * @param tagId - The ID of the tag to get tasks for
 * @param tag - The tag entity (or undefined if not found)
 * @param taskEntities - Map of task entities
 * @returns Ordered array of task IDs
 */
const computeOrderedTaskIdsForTag = (tagId, tag, taskEntities) => {
    if (!tag) {
        return [];
    }
    const storedOrder = tag.taskIds;
    // Find all tasks that have this tag in their tagIds (membership source of truth)
    // Include all tasks (including subtasks) that have this tag in their tagIds
    const tasksWithTag = [];
    for (const taskId of Object.keys(taskEntities)) {
        const task = taskEntities[taskId];
        if (task && task.tagIds?.includes(tagId)) {
            tasksWithTag.push(taskId);
        }
    }
    if (tasksWithTag.length === 0) {
        return [];
    }
    // Filter out subtasks whose parent also has this tag
    // (subtasks should only appear nested under their parent, not as separate top-level items)
    const tasksWithTagSet = new Set(tasksWithTag);
    const topLevelTasksWithTag = tasksWithTag.filter((taskId) => {
        const task = taskEntities[taskId];
        return !task?.parentId || !tasksWithTagSet.has(task.parentId);
    });
    if (topLevelTasksWithTag.length === 0) {
        return [];
    }
    // Order tasks according to stored order, with unordered tasks appended at end
    // PERF: Use Map for O(1) lookup instead of indexOf which is O(n) per task
    const orderedTasks = [];
    const unorderedTasks = [];
    const topLevelTasksSet = new Set(topLevelTasksWithTag);
    const storedOrderMap = new Map(storedOrder.map((id, idx) => [id, idx]));
    for (const taskId of topLevelTasksWithTag) {
        const orderIndex = storedOrderMap.get(taskId);
        if (orderIndex !== undefined) {
            orderedTasks[orderIndex] = taskId;
        }
        else {
            // Task has tagId but not in stored order - auto-add at end
            unorderedTasks.push(taskId);
        }
    }
    // Filter out undefined slots (stale IDs in stored order) and append unordered
    return [
        ...orderedTasks.filter((id) => id !== undefined && topLevelTasksSet.has(id)),
        ...unorderedTasks,
    ];
};
exports.computeOrderedTaskIdsForTag = computeOrderedTaskIdsForTag;
exports.selectTagById = (0, store_1.createSelector)(exports.selectTagFeatureState, (state, props) => {
    const tag = state.entities[props.id];
    if (!tag) {
        throw new Error('No tag ' + props.id);
    }
    return tag;
});
exports.selectTagsByIds = (0, store_1.createSelector)(exports.selectTagFeatureState, (state, props) => props.isAllowNull
    ? props.ids.map((id) => state.entities[id]).filter((tag) => !!tag)
    : props.ids.map((id) => {
        const tag = state.entities[id];
        if (!tag) {
            throw new Error('No tag ' + id);
        }
        return tag;
    }));
// export const selectTodayTag = createSelector(
//   selectTagFeatureState,
//   (s): Tag => s.entities[TODAY_TAG.id] as Tag,
// );
// TODO also add no list tag
const _addMyDayTagIfNecessary = (state) => {
    if (state.ids && !state.ids.includes(tag_const_1.TODAY_TAG.id)) {
        state = {
            ...state,
            ids: [tag_const_1.TODAY_TAG.id, ...state.ids],
            entities: {
                ...state.entities,
                [tag_const_1.TODAY_TAG.id]: tag_const_1.TODAY_TAG,
            },
        };
    }
    return state;
};
exports.initialTagState = _addMyDayTagIfNecessary(exports.tagAdapter.getInitialState({
// additional entity state properties
}));
exports.tagReducer = (0, store_1.createReducer)(exports.initialTagState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (oldState, { appDataComplete }) => _addMyDayTagIfNecessary(appDataComplete.tag ? { ...appDataComplete.tag } : oldState)), 
// NOTE: transferTask is now handled in planner-shared.reducer.ts
// NOTE: planTaskForDay is handled in planner-shared.reducer.ts (meta-reducer with offset-aware todayStr)
// NOTE: moveBeforeTask is handled in planner-shared.reducer.ts (meta-reducer)
// REGULAR ACTIONS
// --------------------
// Move handlers work uniformly for ALL tags, including TODAY_TAG.
// This is why we keep TODAY_TAG.taskIds separate from planner.days -
// it allows drag/drop and keyboard shortcuts (Ctrl+↑/↓) to use the same
// code path for today as for any other tag. See: docs/ai/today-tag-architecture.md
(0, store_1.on)(work_context_meta_actions_1.moveTaskInTodayList, (state, { taskId, afterTaskId, target, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
        return state;
    }
    const tag = state.entities[workContextId];
    if (!tag) {
        throw new Error('No tag');
    }
    const taskIdsBefore = tag.taskIds;
    // When moving to DONE section with null anchor, append to end
    // Otherwise use standard anchor-based positioning
    const taskIds = afterTaskId === null && target === 'DONE'
        ? [...taskIdsBefore.filter((id) => id !== taskId), taskId]
        : (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, taskIdsBefore);
    return exports.tagAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds,
        },
    }, state);
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskUpInTodayList, (state, { taskId, workContextId, workContextType, doneTaskIds }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
        return state;
    }
    // Use Set for O(1) lookup instead of O(n) .includes() in callback
    const doneTaskIdSet = new Set(doneTaskIds);
    return exports.tagAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds: (0, array_move_1.arrayMoveLeftUntil)(state.entities[workContextId].taskIds, taskId, (id) => !doneTaskIdSet.has(id)),
        },
    }, state);
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskDownInTodayList, (state, { taskId, workContextId, workContextType, doneTaskIds }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
        return state;
    }
    // Use Set for O(1) lookup instead of O(n) .includes() in callback
    const doneTaskIdSet = new Set(doneTaskIds);
    return exports.tagAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds: (0, array_move_1.arrayMoveRightUntil)(state.entities[workContextId].taskIds, taskId, (id) => !doneTaskIdSet.has(id)),
        },
    }, state);
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskToTopInTodayList, (state, { taskId, workContextType, workContextId }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.tagAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveToStart)(state.entities[workContextId].taskIds, taskId),
            },
        }, state)
        : state;
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskToBottomInTodayList, (state, { taskId, workContextType, workContextId }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.tagAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveToEnd)(state.entities[workContextId].taskIds, taskId),
            },
        }, state)
        : state;
}), 
// INTERNAL
// --------
(0, store_1.on)(tag_actions_1.addTag, (state, { tag }) => exports.tagAdapter.addOne(tag, state)), (0, store_1.on)(tag_actions_1.updateTag, (state, { tag }) => exports.tagAdapter.updateOne(tag, state)), (0, store_1.on)(tag_actions_1.deleteTag, (state, { id }) => exports.tagAdapter.removeOne(id, state)), (0, store_1.on)(tag_actions_1.deleteTags, (state, { ids }) => exports.tagAdapter.removeMany(ids, state)), (0, store_1.on)(tag_actions_1.updateTagOrder, (state, { ids }) => {
    if (ids.length !== state.ids.length) {
        log_1.Log.log({ state, ids });
        throw new Error('Tag length should not change on re-order');
    }
    return {
        ...state,
        ids,
    };
}), (0, store_1.on)(tag_actions_1.updateAdvancedConfigForTag, (state, { tagId, sectionKey, data }) => {
    const tagToUpdate = state.entities[tagId];
    return exports.tagAdapter.updateOne({
        id: tagId,
        changes: {
            advancedCfg: {
                ...tagToUpdate.advancedCfg,
                [sectionKey]: {
                    ...tagToUpdate.advancedCfg[sectionKey],
                    ...data,
                },
            },
        },
    }, state);
}));
//# sourceMappingURL=tag.reducer.js.map