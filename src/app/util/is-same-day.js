"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSameDay = void 0;
const is_valid_date_1 = require("./is-valid-date");
const log_1 = require("../core/log");
const isSameDay = (date1, date2, offsetMs = 0) => {
    const d1 = new Date(typeof date1 === 'number' ? date1 - offsetMs : date1.getTime() - offsetMs);
    const d2 = new Date(typeof date2 === 'number' ? date2 - offsetMs : date2.getTime() - offsetMs);
    const isValid = (0, is_valid_date_1.isValidDate)(d1) && (0, is_valid_date_1.isValidDate)(d2);
    if (!isValid) {
        log_1.Log.log(date1, date2);
        throw new Error('Invalid dates passed');
    }
    return (d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear());
};
exports.isSameDay = isSameDay;
//# sourceMappingURL=is-same-day.js.map