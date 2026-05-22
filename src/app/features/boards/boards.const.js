"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_PANEL_CFG = exports.DEFAULT_BOARD_CFG = exports.DEFAULT_BOARDS = void 0;
const boards_model_1 = require("./boards.model");
const tag_const_1 = require("../tag/tag.const");
const t_const_1 = require("../../t.const");
exports.DEFAULT_BOARDS = [
    {
        id: 'EISENHOWER_MATRIX',
        title: t_const_1.T.F.BOARDS.DEFAULT.EISENHAUER_MATRIX,
        cols: 2,
        panels: [
            {
                id: 'URGENT_AND_IMPORTANT',
                title: t_const_1.T.F.BOARDS.DEFAULT.URGENT_IMPORTANT,
                includedTagIds: [tag_const_1.IMPORTANT_TAG.id, tag_const_1.URGENT_TAG.id],
                excludedTagIds: [],
                taskIds: [],
                // Show both done and undone tasks so the done-toggle (which only flips
                // isDone) leaves the task visible — Eisenhower has no Done column. #7498
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All,
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.All,
                isParentTasksOnly: true,
            },
            {
                id: 'NOT_URGENT_AND_IMPORTANT',
                title: t_const_1.T.F.BOARDS.DEFAULT.NOT_URGENT_IMPORTANT,
                includedTagIds: [tag_const_1.IMPORTANT_TAG.id],
                excludedTagIds: [tag_const_1.URGENT_TAG.id],
                taskIds: [],
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All,
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.All,
                isParentTasksOnly: true,
            },
            {
                id: 'URGENT_AND_NOT_IMPORTANT',
                title: t_const_1.T.F.BOARDS.DEFAULT.URGENT_NOT_IMPORTANT,
                includedTagIds: [tag_const_1.URGENT_TAG.id],
                excludedTagIds: [tag_const_1.IMPORTANT_TAG.id],
                taskIds: [],
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All,
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.All,
                isParentTasksOnly: true,
            },
            {
                id: 'NOT_URGENT_AND_NOT_IMPORTANT',
                title: t_const_1.T.F.BOARDS.DEFAULT.NOT_URGENT_NOT_IMPORTANT,
                includedTagIds: [],
                excludedTagIds: [tag_const_1.IMPORTANT_TAG.id, tag_const_1.URGENT_TAG.id],
                taskIds: [],
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All,
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.All,
                isParentTasksOnly: true,
            },
        ],
    },
    {
        id: 'KANBAN_DEFAULT',
        title: t_const_1.T.F.BOARDS.DEFAULT.KANBAN,
        cols: 3,
        panels: [
            {
                id: 'TODO',
                title: t_const_1.T.F.BOARDS.DEFAULT.TO_DO,
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.UnDone,
                includedTagIds: [],
                excludedTagIds: [tag_const_1.IN_PROGRESS_TAG.id],
                taskIds: [],
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.NoBacklog,
                isParentTasksOnly: false,
            },
            {
                id: 'IN_PROGRESS',
                title: t_const_1.T.F.BOARDS.DEFAULT.IN_PROGRESS,
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.UnDone,
                includedTagIds: [tag_const_1.IN_PROGRESS_TAG.id],
                excludedTagIds: [],
                taskIds: [],
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.NoBacklog,
                isParentTasksOnly: false,
            },
            {
                id: 'DONE',
                title: t_const_1.T.F.BOARDS.DEFAULT.DONE,
                taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.Done,
                includedTagIds: [],
                // Don't filter out completed tasks that still carry the in-progress
                // tag — they should land here as soon as they're marked done. #7498
                excludedTagIds: [],
                taskIds: [],
                scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
                backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.NoBacklog,
                isParentTasksOnly: false,
            },
        ],
    },
];
exports.DEFAULT_BOARD_CFG = {
    id: '',
    cols: 1,
    panels: [],
    title: '',
};
exports.DEFAULT_PANEL_CFG = {
    id: '',
    title: '',
    taskIds: [],
    taskDoneState: boards_model_1.BoardPanelCfgTaskDoneState.All,
    excludedTagIds: [],
    includedTagIds: [],
    scheduledState: boards_model_1.BoardPanelCfgScheduledState.All,
    backlogState: boards_model_1.BoardPanelCfgTaskTypeFilter.All,
    isParentTasksOnly: false,
    projectId: '',
};
//# sourceMappingURL=boards.const.js.map