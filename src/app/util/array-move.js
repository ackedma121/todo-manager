"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.arrayMoveToEnd = exports.arrayMoveToStart = exports.arrayMoveRightUntil = exports.arrayMoveLeftUntil = exports.arrayMoveRight = exports.arrayMoveLeft = exports.arrayMove = void 0;
const arrayMove = (arrIN, from, to, on = 1) => {
    const arr = arrIN.slice(0);
    arr.splice(to, 0, ...arr.splice(from, on));
    return arr;
};
exports.arrayMove = arrayMove;
const arrayMoveLeft = (arr, val) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    const newIndex = oldIndex - 1;
    if (newIndex >= 0) {
        return (0, exports.arrayMove)(arr, oldIndex, newIndex);
    }
    return arr;
};
exports.arrayMoveLeft = arrayMoveLeft;
const arrayMoveRight = (arr, val) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    const newIndex = oldIndex + 1;
    if (newIndex < arr.length) {
        return (0, exports.arrayMove)(arr, oldIndex, newIndex);
    }
    return arr;
};
exports.arrayMoveRight = arrayMoveRight;
const arrayMoveLeftUntil = (arr, val, skipDoneConditionFn) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    let newIndex = oldIndex - 1;
    while (skipDoneConditionFn(arr[newIndex]) && newIndex > 0) {
        newIndex--;
    }
    if (newIndex >= 0) {
        return (0, exports.arrayMove)(arr, oldIndex, newIndex);
    }
    return arr;
};
exports.arrayMoveLeftUntil = arrayMoveLeftUntil;
const arrayMoveRightUntil = (arr, val, skipDoneConditionFn) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    let newIndex = oldIndex + 1;
    while (skipDoneConditionFn(arr[newIndex]) && newIndex < arr.length) {
        newIndex++;
    }
    if (newIndex < arr.length) {
        return (0, exports.arrayMove)(arr, oldIndex, newIndex);
    }
    return arr;
};
exports.arrayMoveRightUntil = arrayMoveRightUntil;
const arrayMoveToStart = (arr, val) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    return (0, exports.arrayMove)(arr, oldIndex, 0);
};
exports.arrayMoveToStart = arrayMoveToStart;
const arrayMoveToEnd = (arr, val) => {
    const oldIndex = arr.indexOf(val);
    if (oldIndex === -1) {
        return arr;
    }
    return (0, exports.arrayMove)(arr, oldIndex, arr.length - 1);
};
exports.arrayMoveToEnd = arrayMoveToEnd;
//# sourceMappingURL=array-move.js.map