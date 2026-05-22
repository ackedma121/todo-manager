"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metricReducer = exports.initialMetricState = exports.metricAdapter = exports.METRIC_FEATURE_NAME = void 0;
const entity_1 = require("@ngrx/entity");
const metric_actions_1 = require("./metric.actions");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const store_1 = require("@ngrx/store");
const metric_const_1 = require("../metric.const");
exports.METRIC_FEATURE_NAME = 'metric';
exports.metricAdapter = (0, entity_1.createEntityAdapter)();
exports.initialMetricState = exports.metricAdapter.getInitialState({
// additional entity state properties
});
exports.metricReducer = (0, store_1.createReducer)(exports.initialMetricState, (0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => appDataComplete.metric?.ids ? appDataComplete.metric : state), (0, store_1.on)(metric_actions_1.addMetric, (state, { metric }) => exports.metricAdapter.addOne(metric, state)), (0, store_1.on)(metric_actions_1.updateMetric, (state, { metric }) => {
    const existing = state.entities[metric.id];
    if (existing) {
        return exports.metricAdapter.updateOne(metric, state);
    }
    // If entity doesn't exist, create it with defaults + changes
    return exports.metricAdapter.upsertOne({
        id: metric.id,
        ...metric_const_1.DEFAULT_METRIC_FOR_DAY,
        ...metric.changes,
    }, state);
}), (0, store_1.on)(metric_actions_1.upsertMetric, (state, { metric }) => exports.metricAdapter.upsertOne(metric, state)), (0, store_1.on)(metric_actions_1.deleteMetric, (state, { id }) => exports.metricAdapter.removeOne(id, state)), (0, store_1.on)(metric_actions_1.logFocusSession, (state, { day, duration }) => {
    if (duration <= 0) {
        return state;
    }
    const existing = state.entities[day];
    if (existing) {
        const focusSessions = existing.focusSessions ?? [];
        return exports.metricAdapter.updateOne({
            id: day,
            changes: {
                focusSessions: [...focusSessions, duration],
            },
        }, state);
    }
    const newMetric = {
        id: day,
        ...metric_const_1.DEFAULT_METRIC_FOR_DAY,
        focusSessions: [duration],
    };
    return exports.metricAdapter.upsertOne(newMetric, state);
}));
//# sourceMappingURL=metric.reducer.js.map