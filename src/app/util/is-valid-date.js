"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidDate = void 0;
const isValidDate = (date) => {
    return date instanceof Date && !isNaN(date);
};
exports.isValidDate = isValidDate;
//# sourceMappingURL=is-valid-date.js.map