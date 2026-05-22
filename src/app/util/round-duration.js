"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseMsToMinutes = exports.roundDurationVanilla = exports.roundMinutes = exports.roundDuration = void 0;
const roundDuration = (val, roundTo, isRoundUp = false) => {
    const value = typeof val === 'number' ? val : val.asMilliseconds();
    const roundedMs = (0, exports.roundDurationVanilla)(value, roundTo, isRoundUp);
    return {
        asMilliseconds: () => roundedMs,
    };
};
exports.roundDuration = roundDuration;
const roundMinutes = (minutes, factor, isRoundUp) => {
    return isRoundUp
        ? Math.ceil(minutes / factor) * factor
        : Math.round(minutes / factor) * factor;
};
exports.roundMinutes = roundMinutes;
const roundDurationVanilla = (val, roundTo, isRoundUp = false) => {
    const asMinutes = (0, exports.parseMsToMinutes)(val);
    const A_MINUTE = 60000;
    switch (roundTo) {
        case '5M':
            return (0, exports.roundMinutes)(asMinutes, 5, isRoundUp) * A_MINUTE;
        case 'QUARTER':
            return (0, exports.roundMinutes)(asMinutes, 15, isRoundUp) * A_MINUTE;
        case 'HALF':
            return (0, exports.roundMinutes)(asMinutes, 30, isRoundUp) * A_MINUTE;
        case 'HOUR':
            return (0, exports.roundMinutes)(asMinutes, 60, isRoundUp) * A_MINUTE;
        default:
            return val;
    }
};
exports.roundDurationVanilla = roundDurationVanilla;
const parseMsToMinutes = (ms = 0) => {
    return Math.round(ms / 60000);
};
exports.parseMsToMinutes = parseMsToMinutes;
//# sourceMappingURL=round-duration.js.map