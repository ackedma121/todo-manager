"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.noteReducer = exports.selectNotesById = exports.selectNoteById = exports.selectNoteTodayOrder = exports.selectAllNotes = exports.selectNoteFeatureState = exports.NOTE_FEATURE_NAME = exports.selectTotal = exports.selectAll = exports.selectEntities = exports.selectIds = exports.initialNoteState = exports.adapter = void 0;
const entity_1 = require("@ngrx/entity");
const note_actions_1 = require("./note.actions");
const store_1 = require("@ngrx/store");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const dev_error_1 = require("../../../util/dev-error");
const work_context_model_1 = require("../../work-context/work-context.model");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
exports.adapter = (0, entity_1.createEntityAdapter)();
exports.initialNoteState = exports.adapter.getInitialState({
    todayOrder: [],
});
_a = exports.adapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll, exports.selectTotal = _a.selectTotal;
exports.NOTE_FEATURE_NAME = 'note';
exports.selectNoteFeatureState = (0, store_1.createFeatureSelector)(exports.NOTE_FEATURE_NAME);
exports.selectAllNotes = (0, store_1.createSelector)(exports.selectNoteFeatureState, exports.selectAll);
exports.selectNoteTodayOrder = (0, store_1.createSelector)(exports.selectNoteFeatureState, (state) => state.todayOrder);
exports.selectNoteById = (0, store_1.createSelector)(exports.selectNoteFeatureState, (state, props) => {
    const n = state.entities[props.id];
    if (!n) {
        throw new Error('No note');
    }
    return n;
});
exports.selectNotesById = (0, store_1.createSelector)(exports.selectNoteFeatureState, (state, props) => props.ids.map((id) => {
    const note = state.entities[id];
    if (!note) {
        (0, dev_error_1.devError)('Note data not found for ' + id);
    }
    return note;
}));
const _reducer = (0, store_1.createReducer)(exports.initialNoteState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (state, { appDataComplete }) => appDataComplete.note ? appDataComplete.note : state), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteProject, (state, { noteIds }) => {
    return exports.adapter.removeMany(noteIds, {
        ...state,
        todayOrder: state.todayOrder.filter((idI) => !noteIds.includes(idI)),
    });
}), (0, store_1.on)(note_actions_1.updateNoteOrder, (state, { ids, activeContextType }) => activeContextType !== work_context_model_1.WorkContextType.PROJECT
    ? {
        ...state,
        todayOrder: ids,
        // ids: unique([...ids, ...state.ids]),
    }
    : state), (0, store_1.on)(note_actions_1.addNote, (state, { note }) => ({
    ...state,
    entities: {
        ...state.entities,
        [note.id]: note,
    },
    // add to top rather than bottom
    ids: [note.id, ...state.ids],
    todayOrder: note.isPinnedToToday ? [note.id, ...state.todayOrder] : state.todayOrder,
})), (0, store_1.on)(note_actions_1.updateNote, (state, { note }) => {
    if ('isPinnedToToday' in note.changes) {
        return {
            ...state,
            ...exports.adapter.updateOne(note, state),
            todayOrder: note.changes.isPinnedToToday
                ? [note.id, ...state.todayOrder]
                : state.todayOrder.filter((id) => id !== note.id),
        };
    }
    return exports.adapter.updateOne(note, state);
}), (0, store_1.on)(note_actions_1.deleteNote, (state, { id }) => {
    return {
        ...exports.adapter.removeOne(id, state),
        todayOrder: state.todayOrder.filter((i) => i !== id),
    };
}), (0, store_1.on)(note_actions_1.moveNoteToOtherProject, (state, { targetProjectId, note }) => exports.adapter.updateOne({
    id: note.id,
    changes: {
        projectId: targetProjectId,
    },
}, state)));
const noteReducer = (state = exports.initialNoteState, action) => _reducer(state, action);
exports.noteReducer = noteReducer;
//# sourceMappingURL=note.reducer.js.map