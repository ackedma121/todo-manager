"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectTotal = exports.selectAll = exports.selectEntities = exports.selectIds = exports.sectionReducer = exports.initialSectionState = exports.adapter = exports.SECTION_FEATURE_NAME = void 0;
const store_1 = require("@ngrx/store");
const entity_1 = require("@ngrx/entity");
const SectionActions = __importStar(require("./section.actions"));
const section_util_1 = require("../section.util");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const work_context_meta_helper_1 = require("../../work-context/store/work-context-meta.helper");
exports.SECTION_FEATURE_NAME = 'section';
exports.adapter = (0, entity_1.createEntityAdapter)();
exports.initialSectionState = exports.adapter.getInitialState({
    ids: [],
});
const removeTaskIdFromSection = (section, taskId) => {
    if (!section.taskIds.includes(taskId))
        return null;
    return {
        id: section.id,
        changes: { taskIds: section.taskIds.filter((id) => id !== taskId) },
    };
};
exports.sectionReducer = (0, store_1.createReducer)(exports.initialSectionState, (0, store_1.on)(SectionActions.addSection, (state, { section }) => exports.adapter.addOne({
    ...section,
    title: (0, section_util_1.sanitizeSectionTitle)(section.title),
    taskIds: section.taskIds ?? [],
}, state)), (0, store_1.on)(SectionActions.deleteSection, (state, { id }) => exports.adapter.removeOne(id, state)), (0, store_1.on)(SectionActions.updateSection, (state, { section }) => {
    // Sanitize when title key is present (regardless of value type) so
    // a malformed peer's `{ title: null }` cannot bypass the cap.
    if (!Object.hasOwn(section.changes, 'title')) {
        return exports.adapter.updateOne(section, state);
    }
    return exports.adapter.updateOne({
        ...section,
        changes: {
            ...section.changes,
            title: (0, section_util_1.sanitizeSectionTitle)(section.changes.title),
        },
    }, state);
}), (0, store_1.on)(SectionActions.updateSectionOrder, (state, { contextId, ids }) => {
    // Build the new context-section order, then splice into state.ids in
    // place of context-matching slots. Other-context sections keep their
    // absolute slot, so the global ids array stays stable across
    // cross-context edits.
    //
    // Defensive: payload may be partial / out-of-date relative to local
    // state (e.g. a remote client deleted a section while another
    // reordered). We accept payload entries that still resolve to a
    // section in this context, dedupe them, then append any context
    // sections the payload missed (in their original relative order) so
    // no section disappears or is duplicated.
    const seen = new Set();
    const ordered = [];
    for (const id of ids) {
        if (seen.has(id))
            continue;
        const s = state.entities[id];
        if (s && s.contextId === contextId) {
            seen.add(id);
            ordered.push(id);
        }
    }
    for (const id of state.ids) {
        const s = state.entities[id];
        if (s && s.contextId === contextId && !seen.has(id)) {
            ordered.push(id);
        }
    }
    let cursor = 0;
    let changed = false;
    const next = state.ids.map((id) => {
        const s = state.entities[id];
        if (!s || s.contextId !== contextId)
            return id;
        const replacement = ordered[cursor++] ?? id;
        if (replacement !== id)
            changed = true;
        return replacement;
    });
    return changed ? { ...state, ids: next } : state;
}), (0, store_1.on)(SectionActions.addTaskToSection, (state, { sectionId, taskId, afterTaskId, sourceSectionId }) => {
    const updates = [];
    // Strip from the explicit source (if any). Replay produces the
    // same result regardless of current state — `null` means "task
    // wasn't in any section" and explicitly NOT a sweep request.
    if (sourceSectionId && sourceSectionId !== sectionId) {
        const src = state.entities[sourceSectionId];
        if (src) {
            const removal = removeTaskIdFromSection(src, taskId);
            if (removal)
                updates.push(removal);
        }
    }
    const target = state.entities[sectionId];
    if (target) {
        const newTaskIds = (0, work_context_meta_helper_1.moveItemAfterAnchor)(taskId, afterTaskId ?? null, target.taskIds.includes(taskId) ? target.taskIds : [...target.taskIds, taskId]);
        updates.push({ id: sectionId, changes: { taskIds: newTaskIds } });
    }
    return updates.length ? exports.adapter.updateMany(updates, state) : state;
}), (0, store_1.on)(SectionActions.removeTaskFromSection, (state, { sectionId, taskId }) => {
    const section = state.entities[sectionId];
    if (!section)
        return state;
    const removal = removeTaskIdFromSection(section, taskId);
    return removal ? exports.adapter.updateOne(removal, state) : state;
}), (0, store_1.on)(load_all_data_action_1.loadAllData, (_state, { appDataComplete }) => 
// SYNC_IMPORT / BACKUP_IMPORT semantics: full state replacement.
// Fall back to the empty initial state when the payload omits
// `section` (legacy backups predate the feature) so we don't keep
// stale local sections after an explicit import.
appDataComplete.section
    ? appDataComplete.section
    : exports.initialSectionState));
_a = exports.adapter.getSelectors(), exports.selectIds = _a.selectIds, exports.selectEntities = _a.selectEntities, exports.selectAll = _a.selectAll, exports.selectTotal = _a.selectTotal;
//# sourceMappingURL=section.reducer.js.map