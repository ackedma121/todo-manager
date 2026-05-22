"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTaskAttachment = exports.updateTaskAttachment = exports.addTaskAttachment = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
// NOTE: all is handled in task reducer too
exports.addTaskAttachment = (0, store_1.createAction)('[TaskAttachment] Add TaskAttachment', (attachmentProps) => ({
    ...attachmentProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: attachmentProps.taskId,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateTaskAttachment = (0, store_1.createAction)('[TaskAttachment] Update TaskAttachment', (attachmentProps) => ({
    ...attachmentProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: attachmentProps.taskId,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.deleteTaskAttachment = (0, store_1.createAction)('[TaskAttachment] Delete TaskAttachment', (attachmentProps) => ({
    ...attachmentProps,
    meta: {
        isPersistent: true,
        entityType: 'TASK',
        entityId: attachmentProps.taskId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=task-attachment.actions.js.map