"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.arrayEquals = void 0;
const arrayEquals = (arr1, arr2) => {
    for (let i = 0; i < arr1.length; ++i) {
        if (arr1[i] !== arr2[i]) {
            return false;
        }
    }
    return true;
};
exports.arrayEquals = arrayEquals;
//# sourceMappingURL=array-equals.js.map