"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unique = void 0;
const unique = (array) => array.filter((v, i, a) => a.indexOf(v) === i);
exports.unique = unique;
//# sourceMappingURL=unique.js.map