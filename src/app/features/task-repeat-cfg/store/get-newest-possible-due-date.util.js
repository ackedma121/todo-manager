"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNewestPossibleDueDate = void 0;
const task_repeat_cfg_model_1 = require("../task-repeat-cfg.model");
const get_diff_in_days_1 = require("../../../util/get-diff-in-days");
const get_diff_in_month_1 = require("../../../util/get-diff-in-month");
const get_diff_in_years_1 = require("../../../util/get-diff-in-years");
const get_diff_in_weeks_1 = require("../../../util/get-diff-in-weeks");
const date_str_to_utc_date_1 = require("../../../util/date-str-to-utc-date");
const get_effective_last_task_creation_day_util_1 = require("./get-effective-last-task-creation-day.util");
const get_effective_repeat_start_date_util_1 = require("./get-effective-repeat-start-date.util");
const get_nth_weekday_of_month_util_1 = require("./get-nth-weekday-of-month.util");
const log_1 = require("../../../core/log");
const getNewestPossibleDueDate = (taskRepeatCfg, today) => {
    // FOR DEBUG
    // return new Date();
    if (!Number.isInteger(taskRepeatCfg.repeatEvery) || taskRepeatCfg.repeatEvery < 1) {
        log_1.Log.warn(`Invalid repeatEvery value "${taskRepeatCfg.repeatEvery}" for TaskRepeatCfg "${taskRepeatCfg.id}"`);
        return null;
    }
    const checkDate = new Date(today);
    // Get the effective last task creation day with fallback logic
    const startDateStr = (0, get_effective_repeat_start_date_util_1.getEffectiveRepeatStartDate)(taskRepeatCfg);
    const startDateDate = (0, date_str_to_utc_date_1.dateStrToUtcDate)(startDateStr);
    // Get the effective last task creation day with fallback logic
    const lastTaskCreationDateStr = (0, get_effective_last_task_creation_day_util_1.getEffectiveLastTaskCreationDay)(taskRepeatCfg) || '1970-01-01';
    const lastTaskCreation = (0, date_str_to_utc_date_1.dateStrToUtcDate)(lastTaskCreationDateStr);
    // Use noon (12:00) to avoid DST issues - noon is never affected by DST transitions
    checkDate.setHours(12, 0, 0, 0);
    lastTaskCreation.setHours(12, 0, 0, 0);
    startDateDate.setHours(12, 0, 0, 0);
    if (startDateDate > checkDate) {
        return null;
    }
    switch (taskRepeatCfg.repeatCycle) {
        case 'DAILY': {
            const nrOfDaysToCheck = taskRepeatCfg.repeatEvery + 1;
            // TODO add unit test for today
            for (let i = 0; i < nrOfDaysToCheck; i++) {
                const diffInDays = (0, get_diff_in_days_1.getDiffInDays)(startDateDate, checkDate);
                if (checkDate <= lastTaskCreation || diffInDays < 0) {
                    break;
                }
                if (diffInDays % taskRepeatCfg.repeatEvery === 0) {
                    return checkDate;
                }
                checkDate.setDate(checkDate.getDate() - 1);
            }
            return null;
        }
        case 'WEEKLY': {
            // eslint-disable-next-line no-mixed-operators
            const nrOfDaysToCheck = taskRepeatCfg.repeatEvery * 7 + 1;
            for (let i = 0; i < nrOfDaysToCheck; i++) {
                const diffInWeeks = (0, get_diff_in_weeks_1.getDiffInWeeks)(startDateDate, checkDate);
                if (checkDate <= lastTaskCreation || diffInWeeks < 0) {
                    break;
                }
                const todayDay = checkDate.getDay();
                const todayDayStr = task_repeat_cfg_model_1.TASK_REPEAT_WEEKDAY_MAP[todayDay];
                if (diffInWeeks % taskRepeatCfg.repeatEvery === 0 &&
                    todayDayStr &&
                    taskRepeatCfg[todayDayStr] === true) {
                    return checkDate;
                }
                checkDate.setDate(checkDate.getDate() - 1);
            }
            return null;
        }
        case 'MONTHLY': {
            const nrOfMonthsToCheck = taskRepeatCfg.repeatEvery;
            if ((0, get_nth_weekday_of_month_util_1.hasNthWeekdayAnchor)(taskRepeatCfg)) {
                return (0, get_nth_weekday_of_month_util_1.findMonthlyNthWeekdayOccurrence)(taskRepeatCfg, checkDate, {
                    direction: -1,
                    maxMonths: nrOfMonthsToCheck + 1,
                    accept: (candidate, cursor) => {
                        const diffInMonth = (0, get_diff_in_month_1.getDiffInMonth)(startDateDate, cursor);
                        return (candidate <= checkDate &&
                            candidate > lastTaskCreation &&
                            diffInMonth >= 0 &&
                            diffInMonth % taskRepeatCfg.repeatEvery === 0);
                    },
                });
            }
            const dayOfMonthRepeat = startDateDate.getDate();
            // Handle month-end dates properly
            const setDateSafely = (date, day) => {
                date.setDate(1); // First set to 1st to avoid overflow
                const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
                date.setDate(Math.min(day, lastDayOfMonth));
            };
            // Start by checking if the repeat day has passed this month
            const lastDayOfCurrentMonth = new Date(checkDate.getFullYear(), checkDate.getMonth() + 1, 0).getDate();
            const adjustedDayForCurrentMonth = Math.min(dayOfMonthRepeat, lastDayOfCurrentMonth);
            if (today.getDate() < adjustedDayForCurrentMonth) {
                // The repeat day hasn't occurred yet this month, so check previous month
                checkDate.setMonth(checkDate.getMonth() - 1);
            }
            setDateSafely(checkDate, dayOfMonthRepeat);
            for (let i = 0; i < nrOfMonthsToCheck; i++) {
                const diffInMonth = (0, get_diff_in_month_1.getDiffInMonth)(startDateDate, checkDate);
                if (checkDate <= lastTaskCreation || diffInMonth < 0) {
                    break;
                }
                if (diffInMonth % taskRepeatCfg.repeatEvery === 0) {
                    return checkDate;
                }
                checkDate.setMonth(checkDate.getMonth() - 1);
                setDateSafely(checkDate, dayOfMonthRepeat);
            }
            return null;
        }
        case 'YEARLY': {
            const nrOfYearsToCheck = taskRepeatCfg.repeatEvery;
            const dayOfMonthRepeat = startDateDate.getDate();
            const monthOfMonthRepeat = startDateDate.getMonth();
            checkDate.setDate(1);
            checkDate.setMonth(monthOfMonthRepeat);
            checkDate.setDate(dayOfMonthRepeat);
            if (today.getMonth() < monthOfMonthRepeat) {
                checkDate.setFullYear(checkDate.getFullYear() - 1);
            }
            if (today.getMonth() === monthOfMonthRepeat && today.getDate() < dayOfMonthRepeat) {
                checkDate.setFullYear(checkDate.getFullYear() - 1);
            }
            for (let i = 0; i < nrOfYearsToCheck; i++) {
                const diffInYears = (0, get_diff_in_years_1.getDiffInYears)(startDateDate, checkDate);
                if (checkDate <= lastTaskCreation || diffInYears < 0) {
                    break;
                }
                if (diffInYears % taskRepeatCfg.repeatEvery === 0) {
                    return checkDate;
                }
                checkDate.setFullYear(checkDate.getFullYear() - 1);
            }
            return null;
        }
        default:
            return null;
    }
};
exports.getNewestPossibleDueDate = getNewestPossibleDueDate;
//# sourceMappingURL=get-newest-possible-due-date.util.js.map