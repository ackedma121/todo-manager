"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskSharedActions = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../op-log/core/operation.types");
/**
 * Shared actions that affect multiple reducers (tasks, projects, tags)
 * These actions are handled by the task-shared meta-reducer
 */
exports.TaskSharedActions = (0, store_1.createActionGroup)({
    source: 'Task Shared',
    events: {
        // Task Management
        addTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Create,
            },
        }),
        convertToMainTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        deleteTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Delete,
            },
        }),
        // Issue metadata for remote issue deletion is passed via
        // DeletedTaskIssueSidecarService to avoid serializing full Task
        // objects into the op-log. Only taskIds are persisted.
        deleteTasks: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.taskIds,
                opType: operation_types_1.OpType.Delete,
                isBulk: true,
            },
        }),
        // TODO rename to `moveTaskToArchive__` to indicate it should not be called directly
        // Note: Full task payload is required for sync reliability.
        // Remote clients need task data to write to their local archive.
        // See docs/archive-operation-redesign.md for detailed analysis.
        moveToArchive: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.tasks.map((t) => t.id),
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        restoreTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Restore a deleted task (undo delete) - syncs across devices
        restoreDeletedTask: (payload) => ({
            ...payload,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: payload.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Task Scheduling
        scheduleTaskWithTime: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        reScheduleTaskWithTime: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        unscheduleTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        dismissReminderOnly: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Task Deadlines
        setDeadline: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.taskId,
                opType: operation_types_1.OpType.Update,
            },
        }),
        planDeadlineTasksForToday: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.taskIds,
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        removeDeadline: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.taskId,
                opType: operation_types_1.OpType.Update,
            },
        }),
        clearDeadlineReminder: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.taskId,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Task Updates
        updateTask: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        // Bulk task update - creates single operation instead of N operations
        // Critical for repeating task config updates that affect many archived instances
        updateTasks: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.tasks.map((t) => t.id),
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        // Project Management
        moveToOtherProject: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: taskProps.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
        deleteProject: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'PROJECT',
                entityId: taskProps.projectId,
                opType: operation_types_1.OpType.Delete,
            },
        }),
        // Today Tag Management
        planTasksForToday: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.taskIds,
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        removeTasksFromTodayTag: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: taskProps.taskIds,
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        // Non-persistent variant for automated day-change overdue removal.
        // Every device runs removeOverdueFormToday$ independently, so syncing this
        // operation is redundant and causes LWW conflicts with user actions on other
        // devices (see #6992). The meta-reducer handles it identically to
        // removeTasksFromTodayTag but the operation log ignores it.
        localRemoveOverdueFromToday: (taskProps) => ({
            ...taskProps,
        }),
        // Tag Management
        addTagToTask: (props) => ({
            ...props,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: [props.taskId, props.tagId],
                opType: operation_types_1.OpType.Update,
            },
        }),
        removeTagsForAllTasks: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TAG',
                entityIds: taskProps.tagIdsToRemove,
                opType: operation_types_1.OpType.Update,
                isBulk: true,
            },
        }),
        moveTaskInTodayTagList: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityIds: [taskProps.toTaskId, taskProps.fromTaskId],
                opType: operation_types_1.OpType.Move,
                isBulk: true,
            },
        }),
        // Batch Operations
        batchUpdateForProject: (taskProps) => ({
            ...taskProps,
            meta: {
                isPersistent: true,
                entityType: 'PROJECT',
                entityId: taskProps.projectId,
                opType: operation_types_1.OpType.Batch,
            },
        }),
        // Issue Provider Management
        deleteIssueProvider: (props) => ({
            ...props,
            meta: {
                isPersistent: true,
                entityType: 'ISSUE_PROVIDER',
                entityId: props.issueProviderId,
                opType: operation_types_1.OpType.Delete,
            },
        }),
        deleteIssueProviders: (props) => ({
            ...props,
            meta: {
                isPersistent: true,
                entityType: 'ISSUE_PROVIDER',
                entityIds: props.ids,
                opType: operation_types_1.OpType.Delete,
                isBulk: true,
            },
        }),
        // Task Repeat Config Management
        deleteTaskRepeatCfg: (props) => ({
            ...props,
            meta: {
                isPersistent: true,
                entityType: 'TASK_REPEAT_CFG',
                entityId: props.taskRepeatCfgId,
                opType: operation_types_1.OpType.Delete,
            },
        }),
        // Short Syntax - Atomic compound action
        // Combines task updates, project moves, and scheduling into one atomic operation
        applyShortSyntax: (props) => ({
            ...props,
            meta: {
                isPersistent: true,
                entityType: 'TASK',
                entityId: props.task.id,
                opType: operation_types_1.OpType.Update,
            },
        }),
    },
});
//# sourceMappingURL=task-shared.actions.js.map