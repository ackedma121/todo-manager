"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_TASK = exports.TaskReminderOptionId = exports.TaskDetailTargetPanel = exports.HideSubTasksMode = void 0;
var HideSubTasksMode;
(function (HideSubTasksMode) {
    // Show is undefined
    HideSubTasksMode[HideSubTasksMode["HideDone"] = 1] = "HideDone";
    HideSubTasksMode[HideSubTasksMode["HideAll"] = 2] = "HideAll";
})(HideSubTasksMode || (exports.HideSubTasksMode = HideSubTasksMode = {}));
var TaskDetailTargetPanel;
(function (TaskDetailTargetPanel) {
    TaskDetailTargetPanel["Default"] = "Default";
    TaskDetailTargetPanel["Attachments"] = "Attachments";
    TaskDetailTargetPanel["Notes"] = "Notes";
    TaskDetailTargetPanel["DONT_OPEN_PANEL"] = "DONT_OPEN_PANEL";
})(TaskDetailTargetPanel || (exports.TaskDetailTargetPanel = TaskDetailTargetPanel = {}));
// NOTE: do not change these, as they are used inside task repeat model directly
// (new can be added though)
var TaskReminderOptionId;
(function (TaskReminderOptionId) {
    TaskReminderOptionId["DoNotRemind"] = "DoNotRemind";
    TaskReminderOptionId["AtStart"] = "AtStart";
    TaskReminderOptionId["m5"] = "m5";
    TaskReminderOptionId["m10"] = "m10";
    TaskReminderOptionId["m15"] = "m15";
    TaskReminderOptionId["m30"] = "m30";
    TaskReminderOptionId["h1"] = "h1";
})(TaskReminderOptionId || (exports.TaskReminderOptionId = TaskReminderOptionId = {}));
exports.DEFAULT_TASK = {
    id: '',
    subTaskIds: [],
    timeSpentOnDay: {},
    timeSpent: 0,
    timeEstimate: 0,
    isDone: false,
    title: '',
    tagIds: [],
    created: Date.now(),
    attachments: [],
};
//# sourceMappingURL=task.model.js.map