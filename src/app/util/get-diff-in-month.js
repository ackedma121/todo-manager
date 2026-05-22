"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDiffInMonth = void 0;
const getDiffInMonth = (d1, d2) => {
    let months = (d2.getFullYear() - d1.getFullYear()) * 12;
    months -= d1.getMonth();
    months += d2.getMonth();
    return months;
};
exports.getDiffInMonth = getDiffInMonth;
//# sourceMappingURL=get-diff-in-month.js.map