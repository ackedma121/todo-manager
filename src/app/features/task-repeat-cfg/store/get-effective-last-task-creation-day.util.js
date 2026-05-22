"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEffectiveLastTaskCreationDay = void 0;
const get_db_date_str_1 = require("../../../util/get-db-date-str");
/**
 * Gets the effective last task creation day string, with fallback logic for backward compatibility.
 * Prefers lastTaskCreationDay if available, otherwise falls back to lastTaskCreation timestamp.
 *
 * @param cfg The task repeat configuration
 * @returns The date string in YYYY-MM-DD format, or undefined if neither field exists
 */
const getEffectiveLastTaskCreationDay = (cfg) => {
    if (cfg.lastTaskCreationDay) {
        return cfg.lastTaskCreationDay;
    }
    if (cfg.lastTaskCreation) {
        return (0, get_db_date_str_1.getDbDateStr)(cfg.lastTaskCreation);
    }
    return undefined;
};
exports.getEffectiveLastTaskCreationDay = getEffectiveLastTaskCreationDay;
//# sourceMappingURL=get-effective-last-task-creation-day.util.js.map