"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncSimpleCounterTime = exports.updateSimpleCounterOrder = exports.tickSimpleCounterLocal = exports.setSimpleCounterCounterOn = exports.setSimpleCounterCounterOff = exports.turnOffAllSimpleCounterCounters = exports.toggleSimpleCounterCounter = exports.decreaseSimpleCounterCounterToday = exports.increaseSimpleCounterCounterToday = exports.setSimpleCounterCounterForDate = exports.setSimpleCounterCounterToday = exports.updateAllSimpleCounters = exports.deleteSimpleCounters = exports.deleteSimpleCounter = exports.upsertSimpleCounter = exports.updateSimpleCounter = exports.addSimpleCounter = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.addSimpleCounter = (0, store_1.createAction)('[SimpleCounter] Add SimpleCounter', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: counterProps.simpleCounter.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.updateSimpleCounter = (0, store_1.createAction)('[SimpleCounter] Update SimpleCounter', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: counterProps.simpleCounter.id,
        opType: operation_types_1.OpType.Update,
    },
}));
// Upsert is typically used for sync/import, so no persistence metadata
exports.upsertSimpleCounter = (0, store_1.createAction)('[SimpleCounter] Upsert SimpleCounter', (0, store_1.props)());
exports.deleteSimpleCounter = (0, store_1.createAction)('[SimpleCounter] Delete SimpleCounter', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: counterProps.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.deleteSimpleCounters = (0, store_1.createAction)('[SimpleCounter] Delete multiple SimpleCounters', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityIds: counterProps.ids,
        opType: operation_types_1.OpType.Delete,
        isBulk: true,
    },
}));
exports.updateAllSimpleCounters = (0, store_1.createAction)('[SimpleCounter] Update all SimpleCounters', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityIds: counterProps.items.map((item) => item.id),
        opType: operation_types_1.OpType.Update,
        isBulk: true,
    },
}));
exports.setSimpleCounterCounterToday = (0, store_1.createAction)('[SimpleCounter] Set SimpleCounter Counter Today', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: counterProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.setSimpleCounterCounterForDate = (0, store_1.createAction)('[Simple Counter] Set SimpleCounter Counter For Date', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: counterProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
// Non-persistent - local UI update only
// Sync happens via setSimpleCounterCounterToday with absolute value
exports.increaseSimpleCounterCounterToday = (0, store_1.createAction)('[SimpleCounter] Increase SimpleCounter Counter Today', (0, store_1.props)());
// Non-persistent - local UI update only
// Sync happens via setSimpleCounterCounterToday with absolute value
exports.decreaseSimpleCounterCounterToday = (0, store_1.createAction)('[SimpleCounter] Decrease SimpleCounter Counter Today', (0, store_1.props)());
// Non-persistent - isOn state is local only (shouldn't sync across devices)
exports.toggleSimpleCounterCounter = (0, store_1.createAction)('[SimpleCounter] Toggle SimpleCounter Counter', (0, store_1.props)());
// Internal cleanup action - typically triggered automatically, no persistence
exports.turnOffAllSimpleCounterCounters = (0, store_1.createAction)('[SimpleCounter] Turn off all simple counters');
// Non-persistent - isOn state is local only (shouldn't sync across devices)
exports.setSimpleCounterCounterOff = (0, store_1.createAction)('[SimpleCounter] Set SimpleCounter Counter Off', (0, store_1.props)());
// Non-persistent - isOn state is local only (shouldn't sync across devices)
exports.setSimpleCounterCounterOn = (0, store_1.createAction)('[SimpleCounter] Set SimpleCounter Counter On', (0, store_1.props)());
// Non-persistent local tick for immediate UI updates (StopWatch only)
// Accumulated and synced periodically via syncSimpleCounterTime
exports.tickSimpleCounterLocal = (0, store_1.createAction)('[SimpleCounter] Tick Local', (0, store_1.props)());
exports.updateSimpleCounterOrder = (0, store_1.createAction)('[SimpleCounter] Update SimpleCounter Order', (counterProps) => ({
    ...counterProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityIds: counterProps.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
// Persistent sync action for batched StopWatch time updates
// Dispatched every 5 minutes and when counter stops
// Local dispatch: no-op (state already updated by tickSimpleCounterLocal)
// Remote dispatch: applies accumulated duration
exports.syncSimpleCounterTime = (0, store_1.createAction)('[SimpleCounter] Sync counter time', (actionProps) => ({
    ...actionProps,
    meta: {
        isPersistent: true,
        entityType: 'SIMPLE_COUNTER',
        entityId: actionProps.id,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=simple-counter.actions.js.map