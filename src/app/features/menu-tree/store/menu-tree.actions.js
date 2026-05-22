"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFolder = exports.deleteFolder = exports.updateTagTree = exports.updateProjectTree = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.updateProjectTree = (0, store_1.createAction)('[MenuTree] Update Project Tree', (treeProps) => ({
    ...treeProps,
    meta: {
        isPersistent: true,
        entityType: 'MENU_TREE',
        entityId: 'projectTree',
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateTagTree = (0, store_1.createAction)('[MenuTree] Update Tag Tree', (treeProps) => ({
    ...treeProps,
    meta: {
        isPersistent: true,
        entityType: 'MENU_TREE',
        entityId: 'tagTree',
        opType: operation_types_1.OpType.Update,
    },
}));
exports.deleteFolder = (0, store_1.createAction)('[MenuTree] Delete Folder', (folderProps) => ({
    ...folderProps,
    meta: {
        isPersistent: true,
        entityType: 'MENU_TREE',
        entityId: folderProps.folderId,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.updateFolder = (0, store_1.createAction)('[MenuTree] Update Folder', (folderProps) => ({
    ...folderProps,
    meta: {
        isPersistent: true,
        entityType: 'MENU_TREE',
        entityId: folderProps.folderId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=menu-tree.actions.js.map