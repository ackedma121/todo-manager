"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectReducer = exports.initialProjectState = exports.selectAll = exports.selectEntities = exports.selectIds = exports.selectProjectFeatureState = exports.projectAdapter = exports.PROJECT_FEATURE_NAME = void 0;
const entity_1 = require("@ngrx/entity");
const store_1 = require("@ngrx/store");
const work_context_model_1 = require("../../work-context/work-context.model");
const work_context_meta_actions_1 = require("../../work-context/store/work-context-meta.actions");
const work_context_meta_helper_1 = require("../../work-context/store/work-context-meta.helper");
const array_move_1 = require("../../../util/array-move");
const filter_out_id_1 = require("../../../util/filter-out-id");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const dev_error_1 = require("../../../util/dev-error");
const project_actions_1 = require("./project.actions");
const note_actions_1 = require("../../note/store/note.actions");
const project_const_1 = require("../project.const");
const log_1 = require("../../../core/log");
exports.PROJECT_FEATURE_NAME = 'projects';
const WORK_CONTEXT_TYPE = work_context_model_1.WorkContextType.PROJECT;
exports.projectAdapter = (0, entity_1.createEntityAdapter)();
exports.selectProjectFeatureState = (0, store_1.createFeatureSelector)(exports.PROJECT_FEATURE_NAME);
_a = exports.projectAdapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll;
// DEFAULT
// -------
const _addInboxProjectIfNecessary = (state) => {
    if (state.ids && !state.ids.includes(project_const_1.INBOX_PROJECT.id)) {
        state = {
            ...state,
            ids: [project_const_1.INBOX_PROJECT.id, ...state.ids],
            entities: {
                ...state.entities,
                [project_const_1.INBOX_PROJECT.id]: project_const_1.INBOX_PROJECT,
            },
        };
    }
    return state;
};
exports.initialProjectState = _addInboxProjectIfNecessary(exports.projectAdapter.getInitialState({
    ids: [],
    entities: {},
}));
exports.projectReducer = (0, store_1.createReducer)(exports.initialProjectState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (oldState, { appDataComplete }) => _addInboxProjectIfNecessary(appDataComplete.project ? appDataComplete.project : oldState)), (0, store_1.on)(work_context_meta_actions_1.moveTaskInTodayList, (state, { taskId, afterTaskId, target, workContextType, workContextId }) => {
    if (workContextType !== WORK_CONTEXT_TYPE) {
        return state;
    }
    const taskIdsBefore = state.entities[workContextId].taskIds;
    // When moving to DONE section with null anchor, append to end
    // Otherwise use standard anchor-based positioning
    const taskIds = afterTaskId === null && target === 'DONE'
        ? [...taskIdsBefore.filter((id) => id !== taskId), taskId]
        : (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, taskIdsBefore);
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds,
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskInBacklogList, (state, { taskId, afterTaskId, workContextId }) => {
    const currentBacklogTaskIds = state.entities[workContextId]
        .backlogTaskIds;
    const backlogTaskIds = (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, currentBacklogTaskIds);
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            backlogTaskIds,
        },
    }, state);
}), 
// Project Actions
// ------------
(0, store_1.on)(project_actions_1.addProject, (state, { project }) => exports.projectAdapter.addOne(project, state)), (0, store_1.on)(project_actions_1.addProjects, (state, { projects }) => exports.projectAdapter.addMany(projects, state)), (0, store_1.on)(project_actions_1.updateProject, (state, { project }) => exports.projectAdapter.updateOne(project, state)), 
// on(deleteProjects, (state, { ids }) => projectAdapter.removeMany(ids, state)),
(0, store_1.on)(project_actions_1.loadProjects, (state, { projects }) => exports.projectAdapter.setAll(projects, state)), (0, store_1.on)(project_actions_1.toggleHideFromMenu, (state, { id }) => exports.projectAdapter.updateOne({
    id,
    changes: {
        isHiddenFromMenu: !state.entities[id].isHiddenFromMenu,
    },
}, state)), (0, store_1.on)(project_actions_1.archiveProject, (state, { id }) => exports.projectAdapter.updateOne({
    id,
    changes: {
        isArchived: true,
    },
}, state)), (0, store_1.on)(project_actions_1.unarchiveProject, (state, { id }) => exports.projectAdapter.updateOne({
    id,
    changes: {
        isArchived: false,
    },
}, state)), (0, store_1.on)(project_actions_1.updateProjectAdvancedCfg, (state, { projectId, sectionKey, data }) => {
    const currentProject = state.entities[projectId];
    const advancedCfg = Object.assign({}, currentProject.advancedCfg);
    return exports.projectAdapter.updateOne({
        id: projectId,
        changes: {
            advancedCfg: {
                ...advancedCfg,
                [sectionKey]: {
                    ...advancedCfg[sectionKey],
                    ...data,
                },
            },
        },
    }, state);
}), (0, store_1.on)(project_actions_1.updateProjectOrder, (state, { ids }) => {
    const existingIds = state.ids.filter((id) => id !== project_const_1.INBOX_PROJECT.id);
    let newIds = ids.filter((id) => id !== project_const_1.INBOX_PROJECT.id);
    if (newIds.length !== existingIds.length) {
        const allP = existingIds.map((id) => state.entities[id]);
        const archivedIds = allP.filter((p) => p.isArchived).map((p) => p.id);
        const unarchivedIds = allP.filter((p) => !p.isArchived).map((p) => p.id);
        const hiddenIds = allP.filter((p) => p.isHiddenFromMenu).map((p) => p.id);
        const visibleUnarchivedIds = allP
            .filter((p) => !p.isArchived && !p.isHiddenFromMenu)
            .map((p) => p.id);
        if (newIds.length === visibleUnarchivedIds.length &&
            newIds.length > 0 &&
            visibleUnarchivedIds.includes(ids[0])) {
            // Reordering visible unarchived projects - add back archived and hidden
            newIds = [...ids, ...archivedIds, ...hiddenIds];
        }
        else if (newIds.length === unarchivedIds.length &&
            newIds.length > 0 &&
            unarchivedIds.includes(ids[0])) {
            // Reordering all unarchived projects (including hidden) - add back archived
            newIds = [...ids, ...archivedIds];
        }
        else if (newIds.length === archivedIds.length &&
            newIds.length > 0 &&
            archivedIds.includes(ids[0])) {
            // Reordering archived projects - add back unarchived
            newIds = [...unarchivedIds, ...ids];
        }
        else {
            throw new Error('Invalid param given to UpdateProjectOrder');
        }
    }
    if (!newIds) {
        throw new Error('Project ids are undefined');
    }
    return {
        ...state,
        ids: state.entities[project_const_1.INBOX_PROJECT.id] ? [project_const_1.INBOX_PROJECT.id, ...newIds] : newIds,
    };
}), 
// MOVE TASK ACTIONS
// -----------------
(0, store_1.on)(project_actions_1.moveProjectTaskToBacklogList, (state, { taskId, afterTaskId, workContextId }) => {
    const project = state.entities[workContextId];
    if (!project.isEnableBacklog) {
        log_1.Log.err('Project backlog is disabled');
        return state;
    }
    const todaysTaskIdsBefore = project.taskIds;
    const backlogIdsBefore = project.backlogTaskIds;
    const filteredToday = todaysTaskIdsBefore.filter((0, filter_out_id_1.filterOutId)(taskId));
    const backlogTaskIds = (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, backlogIdsBefore);
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds: filteredToday,
            backlogTaskIds,
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskToRegularList, (state, { taskId, afterTaskId, target, workContextId }) => {
    const backlogIdsBefore = state.entities[workContextId].backlogTaskIds;
    const todaysTaskIdsBefore = state.entities[workContextId].taskIds;
    const filteredBacklog = backlogIdsBefore.filter((0, filter_out_id_1.filterOutId)(taskId));
    // When moving to DONE section with null anchor, append to end
    // Otherwise use standard anchor-based positioning
    const newTodaysTaskIds = afterTaskId === null && target === 'DONE'
        ? [...todaysTaskIdsBefore, taskId]
        : (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId, todaysTaskIdsBefore);
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            taskIds: newTodaysTaskIds,
            backlogTaskIds: filteredBacklog,
        },
    }, state);
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskUpInTodayList, (state, { taskId, workContextType, workContextId, doneTaskIds }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.projectAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveLeftUntil)(state.entities[workContextId].taskIds, taskId, (id) => !doneTaskIds.includes(id)),
            },
        }, state)
        : state;
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskDownInTodayList, (state, { taskId, workContextType, workContextId, doneTaskIds }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.projectAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveRightUntil)(state.entities[workContextId].taskIds, taskId, (id) => !doneTaskIds.includes(id)),
            },
        }, state)
        : state;
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskToTopInTodayList, (state, { taskId, workContextType, workContextId }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.projectAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveToStart)(state.entities[workContextId].taskIds, taskId),
            },
        }, state)
        : state;
}), (0, store_1.on)(work_context_meta_actions_1.moveTaskToBottomInTodayList, (state, { taskId, workContextType, workContextId }) => {
    return workContextType === WORK_CONTEXT_TYPE
        ? exports.projectAdapter.updateOne({
            id: workContextId,
            changes: {
                taskIds: (0, array_move_1.arrayMoveToEnd)(state.entities[workContextId].taskIds, taskId),
            },
        }, state)
        : state;
}), (0, store_1.on)(project_actions_1.moveProjectTaskUpInBacklogList, (state, { taskId, workContextId, doneBacklogTaskIds }) => {
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            backlogTaskIds: (0, array_move_1.arrayMoveLeftUntil)(state.entities[workContextId].backlogTaskIds, taskId, (id) => !doneBacklogTaskIds.includes(id)),
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskDownInBacklogList, (state, { taskId, workContextId, doneBacklogTaskIds }) => {
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            backlogTaskIds: (0, array_move_1.arrayMoveRightUntil)(state.entities[workContextId].backlogTaskIds, taskId, (id) => !doneBacklogTaskIds.includes(id)),
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskToTopInBacklogList, (state, { taskId, workContextId, doneBacklogTaskIds }) => {
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            backlogTaskIds: (0, array_move_1.arrayMoveToStart)(state.entities[workContextId].backlogTaskIds, taskId),
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskToBottomInBacklogList, (state, { taskId, workContextId }) => {
    return exports.projectAdapter.updateOne({
        id: workContextId,
        changes: {
            backlogTaskIds: (0, array_move_1.arrayMoveToEnd)(state.entities[workContextId].backlogTaskIds, taskId),
        },
    }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskToBacklogListAuto, (state, { taskId, projectId }) => {
    const project = state.entities[projectId];
    if (!project.isEnableBacklog) {
        log_1.Log.err('Project backlog is disabled');
        return state;
    }
    const todaysTaskIdsBefore = project.taskIds;
    const backlogIdsBefore = project.backlogTaskIds;
    return backlogIdsBefore.includes(taskId)
        ? state
        : exports.projectAdapter.updateOne({
            id: projectId,
            changes: {
                taskIds: todaysTaskIdsBefore.filter((0, filter_out_id_1.filterOutId)(taskId)),
                backlogTaskIds: [taskId, ...backlogIdsBefore],
            },
        }, state);
}), (0, store_1.on)(project_actions_1.moveProjectTaskToRegularListAuto, (state, { taskId, projectId, isMoveToTop }) => {
    const todaysTaskIdsBefore = state.entities[projectId].taskIds;
    const backlogIdsBefore = state.entities[projectId].backlogTaskIds;
    // we check if task was in backlog before to avoid moving up sub tasks
    return todaysTaskIdsBefore.includes(taskId) || !backlogIdsBefore.includes(taskId)
        ? state
        : exports.projectAdapter.updateOne({
            id: projectId,
            changes: {
                backlogTaskIds: backlogIdsBefore.filter((0, filter_out_id_1.filterOutId)(taskId)),
                taskIds: isMoveToTop
                    ? [taskId, ...todaysTaskIdsBefore]
                    : [...todaysTaskIdsBefore, taskId],
            },
        }, state);
}), 
// Note Actions
// ------------
(0, store_1.on)(note_actions_1.addNote, (state, { note }) => note.projectId
    ? exports.projectAdapter.updateOne({
        id: note.projectId,
        changes: {
            noteIds: [note.id, ...state.entities[note.projectId].noteIds],
        },
    }, state)
    : state), (0, store_1.on)(note_actions_1.deleteNote, (state, { projectId, id }) => projectId
    ? exports.projectAdapter.updateOne({
        id: projectId,
        changes: {
            noteIds: state.entities[projectId].noteIds.filter((nid) => nid !== id),
        },
    }, state)
    : state), (0, store_1.on)(note_actions_1.updateNoteOrder, (state, { ids, activeContextType, activeContextId }) => activeContextType === work_context_model_1.WorkContextType.PROJECT
    ? exports.projectAdapter.updateOne({
        id: activeContextId,
        changes: {
            noteIds: ids,
        },
    }, state)
    : state), 
// Task Actions
// ------------
(0, store_1.on)(note_actions_1.moveNoteToOtherProject, (state, { note, targetProjectId }) => {
    const srcProjectId = note.projectId;
    const updates = [];
    if (srcProjectId === targetProjectId) {
        (0, dev_error_1.devError)('Moving task from same project to same project.');
        return state;
    }
    if (srcProjectId) {
        updates.push({
            id: srcProjectId,
            changes: {
                noteIds: state.entities[srcProjectId].noteIds.filter((id) => id !== note.id),
            },
        });
    }
    if (targetProjectId) {
        updates.push({
            id: targetProjectId,
            changes: {
                noteIds: [...state.entities[targetProjectId].noteIds, note.id],
            },
        });
    }
    return exports.projectAdapter.updateMany(updates, state);
}), (0, store_1.on)(project_actions_1.moveAllProjectBacklogTasksToRegularList, (state, { projectId }) => {
    const project = state.entities[projectId];
    return exports.projectAdapter.updateOne({
        id: projectId,
        changes: {
            taskIds: [...project.taskIds, ...project.backlogTaskIds],
            backlogTaskIds: [],
        },
    }, state);
}));
//# sourceMappingURL=project.reducer.js.map