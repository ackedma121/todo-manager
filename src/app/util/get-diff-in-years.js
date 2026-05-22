"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDiffInYears = void 0;
const getDiffInYears = (d1, d2) => {
    let diffYears = d2.getFullYear() - d1.getFullYear();
    // If d1's month or day is greater than d2's month or day, subtract 1 from the difference
    if (d1.getMonth() > d2.getMonth() ||
        (d1.getMonth() === d2.getMonth() && d1.getDate() > d2.getDate())) {
        diffYears--;
    }
    return diffYears;
};
exports.getDiffInYears = getDiffInYears;
//# sourceMappingURL=get-diff-in-years.js.map