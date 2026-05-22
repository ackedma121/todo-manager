"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveNoteToOtherProject = exports.deleteNote = exports.updateNote = exports.addNote = exports.updateNoteOrder = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.updateNoteOrder = (0, store_1.createAction)('[Note] Update Note Order', (noteProps) => ({
    ...noteProps,
    meta: {
        isPersistent: true,
        entityType: 'NOTE',
        entityIds: noteProps.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
exports.addNote = (0, store_1.createAction)('[Note] Add Note', (noteProps) => ({
    ...noteProps,
    meta: {
        isPersistent: true,
        entityType: 'NOTE',
        entityId: noteProps.note.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateNote = (0, store_1.createAction)('[Note] Update Note', (noteProps) => ({
    ...noteProps,
    meta: {
        isPersistent: true,
        entityType: 'NOTE',
        entityId: noteProps.note.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.deleteNote = (0, store_1.createAction)('[Note] Delete Note', (noteProps) => ({
    ...noteProps,
    meta: {
        isPersistent: true,
        entityType: 'NOTE',
        entityId: noteProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.moveNoteToOtherProject = (0, store_1.createAction)('[Note] Move to other project', (noteProps) => ({
    ...noteProps,
    meta: {
        isPersistent: true,
        entityType: 'NOTE',
        entityId: noteProps.note.id,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=note.actions.js.map