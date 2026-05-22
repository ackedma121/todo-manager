"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.timeTrackingFeature = exports.timeTrackingReducer = exports.initialTimeTrackingState = exports.TIME_TRACKING_FEATURE_KEY = void 0;
const time_tracking_actions_1 = require("./time-tracking.actions");
const store_1 = require("@ngrx/store");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const round_ts_to_minutes_1 = require("../../../util/round-ts-to-minutes");
const tag_const_1 = require("../../tag/tag.const");
exports.TIME_TRACKING_FEATURE_KEY = 'timeTracking';
// export const initialTimeTrackingState: TimeTrackingState = {
exports.initialTimeTrackingState = {
    tag: {},
    project: {},
    // lastFlush: 0,
};
exports.timeTrackingReducer = (0, store_1.createReducer)(exports.initialTimeTrackingState, (0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => appDataComplete.timeTracking
    ? appDataComplete.timeTracking
    : state), (0, store_1.on)(time_tracking_actions_1.TimeTrackingActions.updateWholeState, (state, { newState }) => newState), (0, store_1.on)(time_tracking_actions_1.TimeTrackingActions.addTimeSpent, (state, { task, date }) => {
    const isUpdateProject = !!task.projectId;
    return {
        ...state,
        ...(isUpdateProject
            ? {
                project: {
                    ...state.project,
                    [task.projectId]: {
                        ...state.project[task.projectId],
                        [date]: {
                            ...state.project[task.projectId]?.[date],
                            e: (0, round_ts_to_minutes_1.roundTsToMinutes)(Date.now()),
                            s: (0, round_ts_to_minutes_1.roundTsToMinutes)(state.project[task.projectId]?.[date]?.s || Date.now()),
                        },
                    },
                },
            }
            : {}),
        tag: {
            ...state.tag,
            ...[tag_const_1.TODAY_TAG.id, ...(task.tagIds || [])].reduce((acc, tagId) => {
                acc[tagId] = {
                    ...state.tag[tagId],
                    [date]: {
                        ...state.tag[tagId]?.[date],
                        e: (0, round_ts_to_minutes_1.roundTsToMinutes)(Date.now()),
                        s: (0, round_ts_to_minutes_1.roundTsToMinutes)(state.tag[tagId]?.[date]?.s || Date.now()),
                    },
                };
                return acc;
            }, {}),
        },
    };
}), (0, store_1.on)(time_tracking_actions_1.updateWorkContextData, (state, { ctx, date, updates }) => {
    const prop = ctx.type === 'TAG' ? 'tag' : 'project';
    return {
        ...state,
        [prop]: {
            ...state[prop],
            [ctx.id]: {
                ...(state[prop]?.[ctx.id] || {}),
                [date]: {
                    ...(state[prop]?.[ctx.id]?.[date] || {}),
                    ...updates,
                },
            },
        },
    };
}), (0, store_1.on)(time_tracking_actions_1.syncTimeTracking, (state, { contextType, contextId, date, data }) => {
    const prop = contextType === 'TAG' ? 'tag' : 'project';
    return {
        ...state,
        [prop]: {
            ...state[prop],
            [contextId]: {
                ...(state[prop]?.[contextId] || {}),
                [date]: data,
            },
        },
    };
}));
exports.timeTrackingFeature = (0, store_1.createFeature)({
    name: exports.TIME_TRACKING_FEATURE_KEY,
    reducer: exports.timeTrackingReducer,
});
//# sourceMappingURL=time-tracking.reducer.js.map