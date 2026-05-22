"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcTotalTimeSpent = void 0;
const calcTotalTimeSpent = (timeSpentOnDay) => {
    let totalTimeSpent = 0;
    Object.keys(timeSpentOnDay).forEach((strDate) => {
        if (timeSpentOnDay[strDate]) {
            totalTimeSpent += +timeSpentOnDay[strDate];
        }
    });
    return totalTimeSpent;
};
exports.calcTotalTimeSpent = calcTotalTimeSpent;
//# sourceMappingURL=calc-total-time-spent.js.map