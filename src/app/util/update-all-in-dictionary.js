"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAllInDictionary = void 0;
const updateAllInDictionary = (oldD, changes) => {
    const newD = {};
    const ids = Object.keys(oldD);
    ids.forEach((id) => {
        newD[id] = {
            ...oldD[id],
            ...changes,
        };
    });
    return newD;
};
exports.updateAllInDictionary = updateAllInDictionary;
//# sourceMappingURL=update-all-in-dictionary.js.map