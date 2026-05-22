"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardPanelCfgTaskTypeFilter = exports.BoardPanelCfgScheduledState = exports.BoardPanelCfgTaskDoneState = void 0;
var BoardPanelCfgTaskDoneState;
(function (BoardPanelCfgTaskDoneState) {
    BoardPanelCfgTaskDoneState[BoardPanelCfgTaskDoneState["All"] = 1] = "All";
    BoardPanelCfgTaskDoneState[BoardPanelCfgTaskDoneState["Done"] = 2] = "Done";
    BoardPanelCfgTaskDoneState[BoardPanelCfgTaskDoneState["UnDone"] = 3] = "UnDone";
})(BoardPanelCfgTaskDoneState || (exports.BoardPanelCfgTaskDoneState = BoardPanelCfgTaskDoneState = {}));
var BoardPanelCfgScheduledState;
(function (BoardPanelCfgScheduledState) {
    BoardPanelCfgScheduledState[BoardPanelCfgScheduledState["All"] = 1] = "All";
    BoardPanelCfgScheduledState[BoardPanelCfgScheduledState["Scheduled"] = 2] = "Scheduled";
    BoardPanelCfgScheduledState[BoardPanelCfgScheduledState["NotScheduled"] = 3] = "NotScheduled";
})(BoardPanelCfgScheduledState || (exports.BoardPanelCfgScheduledState = BoardPanelCfgScheduledState = {}));
var BoardPanelCfgTaskTypeFilter;
(function (BoardPanelCfgTaskTypeFilter) {
    BoardPanelCfgTaskTypeFilter[BoardPanelCfgTaskTypeFilter["All"] = 1] = "All";
    BoardPanelCfgTaskTypeFilter[BoardPanelCfgTaskTypeFilter["NoBacklog"] = 2] = "NoBacklog";
    BoardPanelCfgTaskTypeFilter[BoardPanelCfgTaskTypeFilter["OnlyBacklog"] = 3] = "OnlyBacklog";
})(BoardPanelCfgTaskTypeFilter || (exports.BoardPanelCfgTaskTypeFilter = BoardPanelCfgTaskTypeFilter = {}));
//# sourceMappingURL=boards.model.js.map