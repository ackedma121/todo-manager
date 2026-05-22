"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveAllProjectBacklogTasksToRegularList = exports.moveProjectTaskToRegularList = exports.moveProjectTaskToBacklogList = exports.moveProjectTaskInBacklogList = exports.moveProjectTaskToBottomInBacklogList = exports.moveProjectTaskToTopInBacklogList = exports.moveProjectTaskDownInBacklogList = exports.moveProjectTaskUpInBacklogList = exports.moveProjectTaskToRegularListAuto = exports.moveProjectTaskToBacklogListAuto = exports.toggleHideFromMenu = exports.unarchiveProject = exports.archiveProject = exports.updateProjectOrder = exports.updateProjectAdvancedCfg = exports.updateProject = exports.addProjects = exports.addProject = exports.loadProjects = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.loadProjects = (0, store_1.createAction)('[Project] Load Projects', (0, store_1.props)());
exports.addProject = (0, store_1.createAction)('[Project] Add Project', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.project.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.addProjects = (0, store_1.createAction)('[Project] Add Projects', (0, store_1.props)());
exports.updateProject = (0, store_1.createAction)('[Project] Update Project', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.project.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateProjectAdvancedCfg = (0, store_1.createAction)('[Project] Update Project Advanced Cfg', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.projectId,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateProjectOrder = (0, store_1.createAction)('[Project] Update Project Order', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityIds: projectProps.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
exports.archiveProject = (0, store_1.createAction)('[Project] Archive Project', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.id,
        opType: operation_types_1.OpType.Update, // Archiving is an update
    },
}));
exports.unarchiveProject = (0, store_1.createAction)('[Project] Unarchive Project', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.toggleHideFromMenu = (0, store_1.createAction)('[Project] Toggle hide from menu', (projectProps) => ({
    ...projectProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: projectProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
// MOVE TASK ACTIONS
// -----------------
exports.moveProjectTaskToBacklogListAuto = (0, store_1.createAction)('[Project] Auto Move Task from regular to backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskToRegularListAuto = (0, store_1.createAction)('[Project] Auto Move Task from backlog to regular', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskUpInBacklogList = (0, store_1.createAction)('[Project] Move Task Up in Backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskDownInBacklogList = (0, store_1.createAction)('[Project] Move Task Down in Backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskToTopInBacklogList = (0, store_1.createAction)('[Project] Move Task to Top in Backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskToBottomInBacklogList = (0, store_1.createAction)('[Project] Move Task to Bottom in Backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskInBacklogList = (0, store_1.createAction)('[Project] Move Task in Backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskToBacklogList = (0, store_1.createAction)('[Project] Move Task from regular to backlog', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveProjectTaskToRegularList = (0, store_1.createAction)('[Project] Move Task from backlog to regular', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveAllProjectBacklogTasksToRegularList = (0, store_1.createAction)('[Project] Move all backlog tasks to regular', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'PROJECT',
        entityId: taskProps.projectId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=project.actions.js.map