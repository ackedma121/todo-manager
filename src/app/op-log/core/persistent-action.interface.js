"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isPersistentAction = void 0;
// Helper type guard - only actions with explicit isPersistent: true are persisted
const isPersistentAction = (action) => {
    const a = action;
    return !!a && !!a.meta && a.meta.isPersistent === true;
};
exports.isPersistentAction = isPersistentAction;
//# sourceMappingURL=persistent-action.interface.js.map