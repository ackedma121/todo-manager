"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addNewTagsFromShortSyntax = exports.roundTimeSpentForDay = exports.toggleStart = exports.addSubTask = exports.removeTimeSpent = exports.moveSubTaskToBottom = exports.moveSubTaskToTop = exports.moveSubTaskDown = exports.moveSubTaskUp = exports.moveSubTask = exports.toggleTaskHideSubTasks = exports.removeTagsForAllTasks = exports.updateTaskUi = exports.__updateMultipleTaskSimple = exports.unsetCurrentTask = exports.setSelectedTask = exports.setCurrentTask = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.setCurrentTask = (0, store_1.createAction)('[Task] SetCurrentTask', (0, store_1.props)());
exports.setSelectedTask = (0, store_1.createAction)('[Task] SetSelectedTask', (0, store_1.props)());
exports.unsetCurrentTask = (0, store_1.createAction)('[Task] UnsetCurrentTask');
exports.__updateMultipleTaskSimple = (0, store_1.createAction)('[Task] Update multiple Tasks (simple)', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityIds: taskProps.taskUpdates.map((u) => u.id),
        opType: operation_types_1.OpType.Update,
        isBulk: true,
    },
}));
exports.updateTaskUi = (0, store_1.createAction)('[Task] Update Task Ui', (0, store_1.props)());
exports.removeTagsForAllTasks = (0, store_1.createAction)('[Task] Remove Tags from all Tasks', (0, store_1.props)());
exports.toggleTaskHideSubTasks = (0, store_1.createAction)('[Task] Toggle Show Sub Tasks', (0, store_1.props)());
exports.moveSubTask = (0, store_1.createAction)('[Task] Move sub task', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.taskId,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveSubTaskUp = (0, store_1.createAction)('[Task] Move up', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.id,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveSubTaskDown = (0, store_1.createAction)('[Task] Move down', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.id,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveSubTaskToTop = (0, store_1.createAction)('[Task] Move to top', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.id,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.moveSubTaskToBottom = (0, store_1.createAction)('[Task] Move to bottom', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.id,
        opType: operation_types_1.OpType.Move,
    },
}));
exports.removeTimeSpent = (0, store_1.createAction)('[Task] Remove time spent', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.addSubTask = (0, store_1.createAction)('[Task] Add SubTask', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: taskProps.task.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.toggleStart = (0, store_1.createAction)('[Task] Toggle start');
exports.roundTimeSpentForDay = (0, store_1.createAction)('[Task] RoundTimeSpentForDay', (taskProps) => ({
    ...taskProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityIds: taskProps.taskIds,
        opType: operation_types_1.OpType.Update,
        isBulk: true,
    },
}));
exports.addNewTagsFromShortSyntax = (0, store_1.createAction)('[Task] Add new tags from short syntax', (0, store_1.props)());
//# sourceMappingURL=task.actions.js.map