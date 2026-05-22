"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateStrToUtcDate = void 0;
// Normalize a date (or ISO datetime) string to a local start-of-day Date
// to avoid offset drift (e.g., DST differences between UTC and local midnight).
const dev_error_1 = require("./dev-error");
const dateStrToUtcDate = (dateStr) => {
    if (!dateStr) {
        return new Date();
    }
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(dateStr);
    if (!match) {
        (0, dev_error_1.devError)(`dateStrToUtcDate: invalid date string: ${dateStr}`);
        return new Date('Invalid Date');
    }
    const [, yearStr, monthStr, dayStr] = match;
    const year = +yearStr;
    const month = +monthStr;
    const day = +dayStr;
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
        (0, dev_error_1.devError)(`dateStrToUtcDate2: invalid date string: ${dateStr}`);
        return new Date('Invalid Date');
    }
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day) {
        (0, dev_error_1.devError)(`dateStrToUtcDate3: invalid date string: ${dateStr}`);
        return new Date('Invalid Date');
    }
    return date;
};
exports.dateStrToUtcDate = dateStrToUtcDate;
//# sourceMappingURL=date-str-to-utc-date.js.map