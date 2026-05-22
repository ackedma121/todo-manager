"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roundTsToMinutes = void 0;
const roundTsToMinutes = (timestamp) => {
    // Convert timestamp to minutes, round it, and convert back to milliseconds
    return Math.round(timestamp / 60000) * 60000;
};
exports.roundTsToMinutes = roundTsToMinutes;
//# sourceMappingURL=round-ts-to-minutes.js.map