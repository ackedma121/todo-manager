"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.arrayToDictionary = void 0;
const arrayToDictionary = (arr) => {
    return arr.reduce((acc, sc) => ({
        ...acc,
        [sc.id]: sc,
    }), {});
};
exports.arrayToDictionary = arrayToDictionary;
//# sourceMappingURL=array-to-dictionary.js.map