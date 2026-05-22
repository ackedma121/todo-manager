"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeTaskFromSection = exports.addTaskToSection = exports.updateSectionOrder = exports.updateSection = exports.deleteSection = exports.addSection = void 0;
const store_1 = require("@ngrx/store");
const operation_types_1 = require("../../../op-log/core/operation.types");
exports.addSection = (0, store_1.createAction)('[Section] Add Section', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        entityId: payload.section.id,
        opType: operation_types_1.OpType.Create,
    },
}));
exports.deleteSection = (0, store_1.createAction)('[Section] Delete Section', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        entityId: payload.id,
        opType: operation_types_1.OpType.Delete,
    },
}));
exports.updateSection = (0, store_1.createAction)('[Section] Update Section', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        entityId: payload.section.id,
        opType: operation_types_1.OpType.Update,
    },
}));
exports.updateSectionOrder = (0, store_1.createAction)('[Section] Update Section Order', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        entityIds: payload.ids,
        opType: operation_types_1.OpType.Move,
        isBulk: true,
    },
}));
/**
 * Atomically place `taskId` into `sectionId` at `afterTaskId`.
 * `sourceSectionId` is part of the payload so replay is deterministic:
 * different from `sectionId` → strip from source (meta covers both via
 * `entityIds`); equal or `null` → single-entity update on `sectionId`.
 *
 * FOLLOW-UP: a `task.sectionId` membership model would atomize cross-
 * section moves and obviate most of section-shared.reducer.ts. Needs a
 * migration path for existing data — out of scope.
 */
exports.addTaskToSection = (0, store_1.createAction)('[Section] Add Task to Section', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        ...(payload.sourceSectionId && payload.sourceSectionId !== payload.sectionId
            ? { entityIds: [payload.sourceSectionId, payload.sectionId] }
            : { entityId: payload.sectionId }),
        opType: operation_types_1.OpType.Move,
    },
}));
/**
 * Remove `taskId` from `sectionId` and atomically reposition it in the
 * work-context's `taskIds` so it lands at the dropped slot in the
 * no-section bucket. The work-context reorder happens in
 * `sectionSharedMetaReducer` so a single op covers both state mutations
 * — partial replay can't leave the task half-moved.
 *
 * `workContextAfterTaskId` is the anchor in the WORK-CONTEXT taskIds
 * (project.taskIds or tag.taskIds), not the section's. `null` means
 * "place at the start of the no-section bucket". The op stays typed as
 * a SECTION update; the cross-feature mutation rides along the same
 * pattern as `TaskSharedActions.deleteTask` etc. in
 * section-shared.reducer.ts.
 *
 * FOLLOW-UP (simplicity): `removeTaskFromSection` and `addTaskToSection`
 * now carry near-identical anchor-style payloads. Folding them into one
 * action with a nullable `sectionId` would drop one action, one op-log
 * code (S6), one reducer branch, and one ACTION_HANDLERS entry. The
 * obstacles are an opType change (Move vs Update) and an op-log meta
 * migration — out of scope for this bug fix.
 */
exports.removeTaskFromSection = (0, store_1.createAction)('[Section] Remove Task from Section', (payload) => ({
    ...payload,
    meta: {
        isPersistent: true,
        entityType: 'SECTION',
        entityId: payload.sectionId,
        opType: operation_types_1.OpType.Update,
    },
}));
//# sourceMappingURL=section.actions.js.map