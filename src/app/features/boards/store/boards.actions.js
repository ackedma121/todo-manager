"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardsActions = exports.sortBoards = exports.updatePanelCfgTaskIds = exports.updatePanelCfg = exports.removeBoard = exports.updateBoard = exports.addBoard = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.addBoard = (0, store_1.createAction)('[Boards] Add Board', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityId: actionProps.board.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateBoard = (0, store_1.createAction)('[Boards] Update Board', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityId: actionProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.removeBoard = (0, store_1.createAction)('[Boards] Remove Board', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityId: actionProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.updatePanelCfg = (0, store_1.createAction)('[Boards] Update Panel Cfg', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityId: actionProps.panelCfg.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updatePanelCfgTaskIds = (0, store_1.createAction)('[Boards] Update Panel Cfg TaskIds', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityId: actionProps.panelId,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.sortBoards = (0, store_1.createAction)('[Boards] Sort Boards', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'BOARD',
        entityIds: actionProps.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
// Namespace for backward compatibility with existing code using BoardsActions.*
exports.BoardsActions = {
    addBoard: exports.addBoard,
    updateBoard: exports.updateBoard,
    removeBoard: exports.removeBoard,
    updatePanelCfg: exports.updatePanelCfg,
    updatePanelCfgTaskIds: exports.updatePanelCfgTaskIds,
    sortBoards: exports.sortBoards,
};
//# sourceMappingURL=boards.actions.js.map