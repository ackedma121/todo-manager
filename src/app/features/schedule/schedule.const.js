"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.T_ID_PREFIX = exports.FH = exports.SCHEDULE_TASK_MIN_DURATION_IN_MS = exports.SCHEDULE_FLOW_TYPES = exports.SCHEDULE_VIEW_TYPE_ORDER = exports.SVEType = void 0;
var SVEType;
(function (SVEType) {
    SVEType["Task"] = "Task";
    SVEType["TaskPlannedForDay"] = "TaskPlannedForDay";
    SVEType["ScheduledTask"] = "ScheduledTask";
    SVEType["RepeatProjection"] = "RepeatProjection";
    SVEType["RepeatProjectionSplit"] = "RepeatProjectionSplit";
    SVEType["RepeatProjectionSplitContinued"] = "RepeatProjectionSplitContinued";
    SVEType["RepeatProjectionSplitContinuedLast"] = "RepeatProjectionSplitContinuedLast";
    SVEType["ScheduledRepeatProjection"] = "ScheduledRepeatProjection";
    SVEType["SplitTask"] = "SplitTask";
    SVEType["SplitTaskPlannedForDay"] = "SplitTaskPlannedForDay";
    SVEType["SplitTaskContinued"] = "SplitTaskContinued";
    SVEType["SplitTaskContinuedLast"] = "SplitTaskContinuedLast";
    SVEType["CalendarEvent"] = "CalendarEvent";
    SVEType["WorkdayStart"] = "WorkdayStart";
    SVEType["WorkdayEnd"] = "WorkdayEnd";
    SVEType["LunchBreak"] = "LunchBreak";
})(SVEType || (exports.SVEType = SVEType = {}));
exports.SCHEDULE_VIEW_TYPE_ORDER = {
    [SVEType.WorkdayStart]: 1,
    [SVEType.WorkdayEnd]: 2,
    [SVEType.ScheduledTask]: 3,
    [SVEType.ScheduledRepeatProjection]: 3,
    [SVEType.CalendarEvent]: 3,
    [SVEType.RepeatProjection]: 4,
    [SVEType.Task]: 5,
    [SVEType.TaskPlannedForDay]: 7,
    [SVEType.SplitTask]: 7,
    [SVEType.RepeatProjectionSplit]: 8,
    [SVEType.SplitTaskPlannedForDay]: 9,
    [SVEType.RepeatProjectionSplitContinued]: 10,
    [SVEType.SplitTaskContinued]: 11,
    [SVEType.RepeatProjectionSplitContinuedLast]: 12,
    [SVEType.SplitTaskContinuedLast]: 13,
    [SVEType.LunchBreak]: 14,
};
exports.SCHEDULE_FLOW_TYPES = [
    SVEType.TaskPlannedForDay,
    SVEType.Task,
    SVEType.SplitTask,
    SVEType.SplitTaskContinued,
    SVEType.SplitTaskContinuedLast,
    SVEType.RepeatProjection,
    SVEType.RepeatProjectionSplit,
    SVEType.RepeatProjectionSplitContinued,
    SVEType.RepeatProjectionSplitContinuedLast,
];
// eslint-disable-next-line no-mixed-operators
exports.SCHEDULE_TASK_MIN_DURATION_IN_MS = 10 * 60 * 1000 + 1;
exports.FH = 12;
exports.T_ID_PREFIX = 't-';
//# sourceMappingURL=schedule.const.js.map