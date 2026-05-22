"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logFocusSession = exports.deleteMetric = exports.upsertMetric = exports.updateMetric = exports.addMetric = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
var MetricActionTypes;
(function (MetricActionTypes) {
    MetricActionTypes["AddMetric"] = "[Metric] Add Metric";
    MetricActionTypes["UpdateMetric"] = "[Metric] Update Metric";
    MetricActionTypes["UpsertMetric"] = "[Metric] Upsert Metric";
    MetricActionTypes["DeleteMetric"] = "[Metric] Delete Metric";
    MetricActionTypes["LogFocusSession"] = "[Metric] Log Focus Session";
})(MetricActionTypes || (MetricActionTypes = {}));
exports.addMetric = (0, store_1.createAction)(MetricActionTypes.AddMetric, (metricProps) => ({
    ...metricProps,
    meta: {
        isPersistent: true,
        entityType: 'METRIC',
        entityId: metricProps.metric.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateMetric = (0, store_1.createAction)(MetricActionTypes.UpdateMetric, (metricProps) => ({
    ...metricProps,
    meta: {
        isPersistent: true,
        entityType: 'METRIC',
        entityId: metricProps.metric.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.upsertMetric = (0, store_1.createAction)(MetricActionTypes.UpsertMetric, (metricProps) => ({
    ...metricProps,
    meta: {
        isPersistent: true,
        entityType: 'METRIC',
        entityId: metricProps.metric.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.deleteMetric = (0, store_1.createAction)(MetricActionTypes.DeleteMetric, (metricProps) => ({
    ...metricProps,
    meta: {
        isPersistent: true,
        entityType: 'METRIC',
        entityId: metricProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.logFocusSession = (0, store_1.createAction)(MetricActionTypes.LogFocusSession, (metricProps) => ({
    ...metricProps,
    meta: {
        isPersistent: true,
        entityType: 'METRIC',
        entityId: metricProps.day,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=metric.actions.js.map