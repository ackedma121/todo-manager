"use strict";
// Base mapped types with clearer names
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWorkContextData = void 0;
const isWorkContextData = (obj) => typeof obj === 'object' &&
    obj !== null &&
    ('s' in obj || 'e' in obj || 'b' in obj || 'bt' in obj);
exports.isWorkContextData = isWorkContextData;
//# sourceMappingURL=time-tracking.model.js.map