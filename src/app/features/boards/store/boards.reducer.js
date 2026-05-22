"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.boardsFeature = exports.boardsReducer = exports.deduplicatePanelIds = exports.fixBuggyDefaultBoardFilters = exports.initialBoardsState = exports.BOARDS_FEATURE_NAME = void 0;
const store_1 = require("@ngrx/store");
const boards_actions_1 = require("./boards.actions");
const boards_model_1 = require("../boards.model");
const boards_const_1 = require("../boards.const");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const nanoid_1 = require("nanoid");
const boards_util_1 = require("../boards.util");
const tag_const_1 = require("../../tag/tag.const");
const sanitizeBoard = (board) => ({
    ...board,
    panels: (board.panels || []).map(boards_util_1.sanitizePanelCfg),
});
const sanitizeBoardsState = (state) => ({
    ...state,
    boardCfgs: state.boardCfgs.map(sanitizeBoard),
});
exports.BOARDS_FEATURE_NAME = 'boards';
exports.initialBoardsState = {
    boardCfgs: boards_const_1.DEFAULT_BOARDS,
};
/**
 * Fix for #7498: pre-existing default boards persisted to user state still
 * have the buggy filters that make tasks vanish on done-toggle. We narrowly
 * patch only panels still matching the original default IDs so customized
 * panels are never touched. Idempotent: re-running is a no-op.
 */
const EISENHOWER_PANEL_IDS = new Set([
    'URGENT_AND_IMPORTANT',
    'NOT_URGENT_AND_IMPORTANT',
    'URGENT_AND_NOT_IMPORTANT',
    'NOT_URGENT_AND_NOT_IMPORTANT',
]);
const fixBuggyDefaultBoardFilters = (boardsState) => {
    let changed = false;
    const boardCfgs = boardsState.boardCfgs.map((board) => {
        let boardChanged = false;
        const panels = board.panels.map((panel) => {
            // Eisenhower quadrants: revert taskDoneState UnDone → All so completed
            // tasks remain visible (struck through) instead of vanishing — Eisenhower
            // has no Done column.
            if (board.id === 'EISENHOWER_MATRIX' &&
                EISENHOWER_PANEL_IDS.has(panel.id) &&
                panel.taskDoneState === boards_model_1.BoardPanelCfgTaskDoneState.UnDone) {
                boardChanged = true;
                return { ...panel, taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All };
            }
            // Kanban DONE column: drop the IN_PROGRESS_TAG exclusion so a completed
            // task that still carries the tag actually lands here.
            if (board.id === 'KANBAN_DEFAULT' &&
                panel.id === 'DONE' &&
                panel.excludedTagIds?.includes(tag_const_1.IN_PROGRESS_TAG.id)) {
                boardChanged = true;
                return {
                    ...panel,
                    excludedTagIds: panel.excludedTagIds.filter((id) => id !== tag_const_1.IN_PROGRESS_TAG.id),
                };
            }
            return panel;
        });
        if (boardChanged) {
            changed = true;
            return { ...board, panels };
        }
        return board;
    });
    return changed ? { ...boardsState, boardCfgs } : boardsState;
};
exports.fixBuggyDefaultBoardFilters = fixBuggyDefaultBoardFilters;
/**
 * Fix for #6983: Replace duplicate panel IDs across boards with unique ones.
 * Boards duplicated before the fix in 99d9fac reused panel IDs from the original,
 * causing updatePanelCfgTaskIds to always match the first board's panel.
 */
const deduplicatePanelIds = (boardsState) => {
    const seenIds = new Set();
    let changed = false;
    const boardCfgs = boardsState.boardCfgs.map((board) => {
        let boardChanged = false;
        const panels = board.panels.map((panel) => {
            if (seenIds.has(panel.id)) {
                changed = true;
                boardChanged = true;
                return { ...panel, id: (0, nanoid_1.nanoid)() };
            }
            seenIds.add(panel.id);
            return panel;
        });
        return boardChanged ? { ...board, panels } : board;
    });
    return changed ? { ...boardsState, boardCfgs } : boardsState;
};
exports.deduplicatePanelIds = deduplicatePanelIds;
exports.boardsReducer = (0, store_1.createReducer)(exports.initialBoardsState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => appDataComplete.boards
    ? sanitizeBoardsState((0, exports.fixBuggyDefaultBoardFilters)((0, exports.deduplicatePanelIds)(appDataComplete.boards)))
    : state), (0, store_1.on)(boards_actions_1.BoardsActions.addBoard, (state, { board }) => {
    return {
        ...state,
        boardCfgs: [...state.boardCfgs, sanitizeBoard(board)],
    };
}), (0, store_1.on)(boards_actions_1.BoardsActions.updateBoard, (state, { id, updates }) => {
    const sanitizedUpdates = updates.panels
        ? { ...updates, panels: updates.panels.map(boards_util_1.sanitizePanelCfg) }
        : updates;
    return {
        ...state,
        boardCfgs: state.boardCfgs.map((cfg) => cfg.id === id ? { ...cfg, ...sanitizedUpdates } : cfg),
    };
}), (0, store_1.on)(boards_actions_1.BoardsActions.removeBoard, (state, { id }) => {
    return {
        ...state,
        boardCfgs: state.boardCfgs.filter((cfg) => cfg.id !== id),
    };
}), 
// on(BoardsActions.updatePanelCfg, (state, { panelCfg: panelCfgUpdate }) => {
//   let panelCfgToUpdate;
//   const boardCfg = state.boardCfgs.find((cfg) => {
//     panelCfgToUpdate = cfg.panels.find((panel) => panel.id === panelCfgUpdate.id);
//     return !!panelCfgToUpdate;
//   });
//
//   if (boardCfg && panelCfgToUpdate) {
//     return {
//       ...state,
//       boardCfgs: state.boardCfgs.map((boardCfgInner) => {
//         if (boardCfgInner.id === boardCfg.id) {
//           return {
//             ...boardCfgInner,
//             panels: boardCfgInner.panels.map((panel) => {
//               if (panel.id === panelCfgUpdate.id) {
//                 return {
//                   ...panel,
//                   ...panelCfgUpdate,
//                 };
//               }
//               return panel;
//             }),
//           };
//         }
//         return boardCfgInner;
//       }),
//     };
//   }
//
//   return state;
// }),
(0, store_1.on)(boards_actions_1.BoardsActions.sortBoards, (state, { ids }) => {
    const byId = new Map(state.boardCfgs.map((b) => [b.id, b]));
    const ordered = ids.map((id) => byId.get(id)).filter((b) => !!b);
    const seen = new Set(ids);
    // Preserve boards missing from `ids` (e.g. stale dispatch from another client).
    const tail = state.boardCfgs.filter((b) => !seen.has(b.id));
    return { ...state, boardCfgs: [...ordered, ...tail] };
}), (0, store_1.on)(boards_actions_1.BoardsActions.updatePanelCfgTaskIds, (state, { panelId, taskIds }) => {
    let panelCfgToUpdate;
    const boardCfg = state.boardCfgs.find((cfg) => {
        panelCfgToUpdate = cfg.panels.find((panel) => panel.id === panelId);
        return !!panelCfgToUpdate;
    });
    if (boardCfg && panelCfgToUpdate) {
        return {
            ...state,
            boardCfgs: state.boardCfgs.map((boardCfgInner) => {
                if (boardCfgInner.id === boardCfg.id) {
                    return {
                        ...boardCfgInner,
                        panels: boardCfgInner.panels.map((panel) => {
                            if (panel.id === panelId) {
                                return {
                                    ...panel,
                                    taskIds,
                                };
                            }
                            return panel;
                        }),
                    };
                }
                return boardCfgInner;
            }),
        };
    }
    return state;
}));
exports.boardsFeature = (0, store_1.createFeature)({
    name: exports.BOARDS_FEATURE_NAME,
    reducer: exports.boardsReducer,
});
//# sourceMappingURL=boards.reducer.js.map