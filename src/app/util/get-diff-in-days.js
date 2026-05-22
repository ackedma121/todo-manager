"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDiffInDays = void 0;
const getDiffInDays = (d1, d2) => {
    const d1Copy = new Date(d1);
    const d2Copy = new Date(d2);
    // NOTE we want the diff regarding the dates not the absolute one
    d1Copy.setHours(0, 0, 0, 0);
    d2Copy.setHours(0, 0, 0, 0);
    const diffTime = d2Copy.getTime() - d1Copy.getTime();
    // NOTE: we use math round to avoid JS math weirdness and summer winter time problems
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
};
exports.getDiffInDays = getDiffInDays;
//# sourceMappingURL=get-diff-in-days.js.map