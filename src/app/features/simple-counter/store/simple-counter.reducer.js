"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.simpleCounterReducer = exports.initialSimpleCounterState = exports.selectEnabledSimpleStopWatchCounters = exports.selectEnabledAndToggledSimpleCounters = exports.selectEnabledSimpleCounters = exports.selectHasSimpleCounterData = exports.selectSimpleCounterById = exports.selectAllSimpleCounters = exports.selectTotal = exports.selectAll = exports.selectEntities = exports.selectIds = exports.selectSimpleCounterFeatureState = exports.adapter = exports.SIMPLE_COUNTER_FEATURE_NAME = void 0;
const entity_1 = require("@ngrx/entity");
const store_1 = require("@ngrx/store");
const simple_counter_model_1 = require("../simple-counter.model");
const simple_counter_const_1 = require("../simple-counter.const");
const array_to_dictionary_1 = require("../../../util/array-to-dictionary");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const update_all_in_dictionary_1 = require("../../../util/update-all-in-dictionary");
const simple_counter_actions_1 = require("./simple-counter.actions");
exports.SIMPLE_COUNTER_FEATURE_NAME = 'simpleCounter';
exports.adapter = (0, entity_1.createEntityAdapter)();
exports.selectSimpleCounterFeatureState = (0, store_1.createFeatureSelector)(exports.SIMPLE_COUNTER_FEATURE_NAME);
_a = exports.adapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll, exports.selectTotal = _a.selectTotal;
exports.selectAllSimpleCounters = (0, store_1.createSelector)(exports.selectSimpleCounterFeatureState, exports.selectAll);
exports.selectSimpleCounterById = (0, store_1.createSelector)(exports.selectSimpleCounterFeatureState, (state, props) => state.entities[props.id]);
exports.selectHasSimpleCounterData = (0, store_1.createSelector)(exports.selectSimpleCounterFeatureState, (state) => state.ids.length > 0);
exports.selectEnabledSimpleCounters = (0, store_1.createSelector)(exports.selectAllSimpleCounters, (items) => items.filter((item) => item.isEnabled));
exports.selectEnabledAndToggledSimpleCounters = (0, store_1.createSelector)(exports.selectAllSimpleCounters, (items) => items && items.filter((item) => item.isEnabled && item.isOn));
exports.selectEnabledSimpleStopWatchCounters = (0, store_1.createSelector)(exports.selectEnabledSimpleCounters, (items) => items.filter((item) => item.type === simple_counter_model_1.SimpleCounterType.StopWatch && item.isEnabled));
exports.initialSimpleCounterState = exports.adapter.getInitialState({
    ids: simple_counter_const_1.DEFAULT_SIMPLE_COUNTERS.map((value) => value.id),
    entities: (0, array_to_dictionary_1.arrayToDictionary)(simple_counter_const_1.DEFAULT_SIMPLE_COUNTERS),
});
const disableIsOnForAll = (state) => {
    return {
        ...state,
        entities: (0, update_all_in_dictionary_1.updateAllInDictionary)(state.entities, { isOn: false }),
    };
};
const normalizeCountOnDay = (state) => {
    const entities = {};
    for (const id of Object.keys(state.entities)) {
        const entity = state.entities[id];
        if (entity) {
            entities[id] = entity.countOnDay ? entity : { ...entity, countOnDay: {} };
        }
    }
    return { ...state, entities };
};
const _reducer = (0, store_1.createReducer)(exports.initialSimpleCounterState, (0, store_1.on)(load_all_data_action_1.loadAllData, (oldState, { appDataComplete }) => appDataComplete.simpleCounter
    ? {
        ...disableIsOnForAll(normalizeCountOnDay(appDataComplete.simpleCounter)),
    }
    : oldState), (0, store_1.on)(simple_counter_actions_1.updateAllSimpleCounters, (state, { items }) => {
    // Use a Set to ensure unique IDs while preserving order
    const allNewItemIds = [...new Set(items.map((item) => item.id))];
    const itemIdsToRemove = state.ids.filter((id) => !allNewItemIds.includes(id));
    let newState = state;
    newState = exports.adapter.removeMany(itemIdsToRemove, newState);
    newState = exports.adapter.upsertMany(items, newState);
    // Explicitly set ids order to match items order (upsertMany doesn't preserve order)
    return { ...newState, ids: allNewItemIds };
}), (0, store_1.on)(simple_counter_actions_1.updateSimpleCounterOrder, (state, { ids }) => {
    // Filter out stale/deleted IDs that no longer exist in current state
    const stateIdSet = new Set(state.ids);
    const validIds = ids.filter((id) => stateIdSet.has(id));
    if (validIds.length === 0) {
        return state;
    }
    const enabledSet = new Set(validIds);
    const result = [];
    let enabledIdx = 0;
    for (const id of state.ids) {
        if (enabledSet.has(id)) {
            result.push(validIds[enabledIdx++]);
        }
        else {
            result.push(id);
        }
    }
    return { ...state, ids: result };
}), (0, store_1.on)(simple_counter_actions_1.setSimpleCounterCounterToday, (state, { id, newVal, today }) => {
    const entity = state.entities[id];
    if (!entity) {
        return state;
    }
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...entity.countOnDay,
                [today]: newVal,
            },
        },
    }, state);
}), (0, store_1.on)(simple_counter_actions_1.setSimpleCounterCounterForDate, (state, { id, newVal, date }) => {
    const entity = state.entities[id];
    if (!entity) {
        return state;
    }
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...entity.countOnDay,
                [date]: newVal,
            },
        },
    }, state);
}), 
// Non-persistent local UI update for ClickCounter
// Sync happens via setSimpleCounterCounterToday with absolute value
(0, store_1.on)(simple_counter_actions_1.increaseSimpleCounterCounterToday, (state, { id, increaseBy, today }) => {
    const oldEntity = state.entities[id];
    if (!oldEntity) {
        return state;
    }
    const currentTotalCount = oldEntity.countOnDay || {};
    const currentVal = currentTotalCount[today] || 0;
    const newValForToday = currentVal + increaseBy;
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...currentTotalCount,
                [today]: newValForToday,
            },
        },
    }, state);
}), 
// Non-persistent local UI update for ClickCounter
(0, store_1.on)(simple_counter_actions_1.decreaseSimpleCounterCounterToday, (state, { id, decreaseBy, today }) => {
    const oldEntity = state.entities[id];
    if (!oldEntity) {
        return state;
    }
    const currentTotalCount = oldEntity.countOnDay || {};
    const currentVal = currentTotalCount[today] || 0;
    const newValForToday = Math.max(0, currentVal - decreaseBy);
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...currentTotalCount,
                [today]: newValForToday,
            },
        },
    }, state);
}), 
// Non-persistent local tick for StopWatch - immediate UI update
(0, store_1.on)(simple_counter_actions_1.tickSimpleCounterLocal, (state, { id, increaseBy, today }) => {
    const oldEntity = state.entities[id];
    if (!oldEntity) {
        return state;
    }
    const currentTotalCount = oldEntity.countOnDay || {};
    const currentVal = currentTotalCount[today] || 0;
    const newValForToday = currentVal + increaseBy;
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...currentTotalCount,
                [today]: newValForToday,
            },
        },
    }, state);
}), 
// Batched sync for StopWatch time - only applies for remote actions
(0, store_1.on)(simple_counter_actions_1.syncSimpleCounterTime, (state, action) => {
    // Local dispatch: no-op (state already updated by tickSimpleCounterLocal)
    if (!action.meta.isRemote) {
        return state;
    }
    const { id, date, duration } = action;
    const counter = state.entities[id];
    if (!counter) {
        return state;
    }
    const currentTotalCount = counter.countOnDay || {};
    const currentVal = currentTotalCount[date] || 0;
    return exports.adapter.updateOne({
        id,
        changes: {
            countOnDay: {
                ...currentTotalCount,
                [date]: currentVal + duration,
            },
        },
    }, state);
}), (0, store_1.on)(simple_counter_actions_1.toggleSimpleCounterCounter, (state, { id }) => {
    const entity = state.entities[id];
    if (!entity) {
        return state;
    }
    return exports.adapter.updateOne({
        id,
        changes: { isOn: !entity.isOn },
    }, state);
}), (0, store_1.on)(simple_counter_actions_1.setSimpleCounterCounterOn, (state, { id }) => exports.adapter.updateOne({
    id,
    changes: { isOn: true },
}, state)), (0, store_1.on)(simple_counter_actions_1.setSimpleCounterCounterOff, (state, { id }) => exports.adapter.updateOne({
    id,
    changes: { isOn: false },
}, state)), (0, store_1.on)(simple_counter_actions_1.addSimpleCounter, (state, { simpleCounter }) => exports.adapter.addOne(simpleCounter, state)), (0, store_1.on)(simple_counter_actions_1.updateSimpleCounter, (state, { simpleCounter }) => exports.adapter.updateOne(simpleCounter, state)), (0, store_1.on)(simple_counter_actions_1.upsertSimpleCounter, (state, { simpleCounter }) => exports.adapter.upsertOne(simpleCounter, state)), (0, store_1.on)(simple_counter_actions_1.deleteSimpleCounter, (state, { id }) => exports.adapter.removeOne(id, state)), (0, store_1.on)(simple_counter_actions_1.deleteSimpleCounters, (state, { ids }) => exports.adapter.removeMany(ids, state)), (0, store_1.on)(simple_counter_actions_1.turnOffAllSimpleCounterCounters, (state) => {
    const updates = state.ids
        .filter((id) => state.entities[id]?.type === simple_counter_model_1.SimpleCounterType.StopWatch &&
        state.entities[id]?.isOn)
        .map((id) => ({
        id,
        changes: {
            isOn: false,
        },
    }));
    return exports.adapter.updateMany(updates, state);
}));
const simpleCounterReducer = (state = exports.initialSimpleCounterState, action) => _reducer(state, action);
exports.simpleCounterReducer = simpleCounterReducer;
//# sourceMappingURL=simple-counter.reducer.js.map