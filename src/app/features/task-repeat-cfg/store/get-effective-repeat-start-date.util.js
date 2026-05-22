"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEffectiveRepeatStartDate = void 0;
const getEffectiveRepeatStartDate = (cfg) => {
    if (cfg.repeatFromCompletionDate && cfg.lastTaskCreationDay) {
        return cfg.lastTaskCreationDay;
    }
    return cfg.startDate || '1970-01-01';
};
exports.getEffectiveRepeatStartDate = getEffectiveRepeatStartDate;
//# sourceMappingURL=get-effective-repeat-start-date.util.js.map