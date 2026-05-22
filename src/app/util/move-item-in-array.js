"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveItemInArray = void 0;
const clamp_1 = require("./clamp");
const moveItemInArray = (arr, fromIndex, toIndex) => {
    const from = (0, clamp_1.clamp)(fromIndex, arr.length - 1);
    const to = (0, clamp_1.clamp)(toIndex, arr.length - 1);
    if (from === to) {
        return arr;
    }
    const array = [...arr];
    const target = array[from];
    const delta = to < from ? -1 : 1;
    for (let i = from; i !== to; i += delta) {
        array[i] = array[i + delta];
    }
    array[to] = target;
    return array;
};
exports.moveItemInArray = moveItemInArray;
//# sourceMappingURL=move-item-in-array.js.map