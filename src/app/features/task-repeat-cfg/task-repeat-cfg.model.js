"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_TASK_REPEAT_CFG = exports.TASK_REPEAT_WEEKDAY_MAP = void 0;
const get_db_date_str_1 = require("../../util/get-db-date-str");
exports.TASK_REPEAT_WEEKDAY_MAP = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
];
exports.DEFAULT_TASK_REPEAT_CFG = {
    lastTaskCreation: Date.now(),
    lastTaskCreationDay: (0, get_db_date_str_1.getDbDateStr)(),
    title: null,
    defaultEstimate: undefined,
    // id: undefined,
    projectId: null,
    startTime: undefined,
    startDate: undefined,
    repeatEvery: 1,
    remindAt: undefined,
    isPaused: false,
    quickSetting: 'DAILY',
    repeatCycle: 'WEEKLY',
    repeatFromCompletionDate: false,
    waitForCompletion: false,
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
    tagIds: [],
    order: 0,
    notes: undefined,
    shouldInheritSubtasks: false,
    disableAutoUpdateSubtasks: false,
    skipOverdue: false,
};
//# sourceMappingURL=task-repeat-cfg.model.js.map