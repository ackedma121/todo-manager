"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixEntityStateConsistencyOrError = exports.fixEntityStateConsistency = exports.isEntityStateConsistent = void 0;
const dev_error_1 = require("./dev-error");
const array_equals_1 = require("./array-equals");
const log_1 = require("../core/log");
const isEntityStateConsistent = (data, additionalStr = '') => {
    if (!data ||
        !data.entities ||
        !data.ids ||
        Object.keys(data.entities).length !== data.ids.length ||
        !(0, array_equals_1.arrayEquals)(Object.keys(data.entities).sort(), [...data.ids].sort())) {
        log_1.Log.log(`Inconsistent entity state "${additionalStr}": ids=${data?.ids?.length}, entities=${data?.entities ? Object.keys(data.entities).length : 0}`);
        (0, dev_error_1.devError)(`Inconsistent entity state "${additionalStr}"`);
        return false;
    }
    return true;
};
exports.isEntityStateConsistent = isEntityStateConsistent;
const fixEntityStateConsistency = (data) => {
    if (!data ||
        !data.entities ||
        !data.ids ||
        Object.keys(data.entities).length !== data.ids.length ||
        !(0, array_equals_1.arrayEquals)(Object.keys(data.entities).sort(), [...data.ids].sort())) {
        log_1.Log.err(`FIXING ENTITY STATE: ids=${data?.ids?.length}, entities=${Object.keys(data.entities).length}`);
        return {
            ...data,
            ids: Object.keys(data.entities),
        };
    }
    return data;
};
exports.fixEntityStateConsistency = fixEntityStateConsistency;
const fixEntityStateConsistencyOrError = (data) => {
    if (!data ||
        !data.entities ||
        !data.ids ||
        Object.keys(data.entities).length !== data.ids.length ||
        !(0, array_equals_1.arrayEquals)(Object.keys(data.entities).sort(), [...data.ids].sort())) {
        log_1.Log.log(`Fixing entity state: ids=${data?.ids?.length}, entities=${Object.keys(data.entities).length}`);
        return {
            ...data,
            ids: Object.keys(data.entities),
        };
    }
    throw new Error('Could not fix entity state');
};
exports.fixEntityStateConsistencyOrError = fixEntityStateConsistencyOrError;
//# sourceMappingURL=check-fix-entity-state-consistency.js.map