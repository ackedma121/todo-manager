"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAdvancedConfigForTag = exports.updateTagOrder = exports.deleteTags = exports.deleteTag = exports.updateTag = exports.addTag = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.addTag = (0, store_1.createAction)('[Tag] Add Tag', (tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityId: tagProps.tag.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateTag = (0, store_1.createAction)('[Tag] Update Tag', (tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityId: tagProps.tag.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.deleteTag = (0, store_1.createAction)('[Tag] Delete Tag', 
// Tag titles for the push-on-delete two-way-sync effect ride on
// DeletedTagTitlesSidecarService — never in the action payload, so user
// content stays out of the exportable op-log (rule 9).
(tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityId: tagProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.deleteTags = (0, store_1.createAction)('[Tag] Delete multiple Tags', (tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityIds: tagProps.ids,
        opType: operation_types_1.OpType.Delete,
        isBulk: true,
    },
}));
exports.updateTagOrder = (0, store_1.createAction)('[Tag] Update Tag Order', (tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityIds: tagProps.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
exports.updateAdvancedConfigForTag = (0, store_1.createAction)('[Tag] Update Advanced Config', (tagProps) => ({
    ...tagProps,
    meta: {
        isPersistent: true,
        entityType: 'TAG',
        entityId: tagProps.tagId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=tag.actions.js.map