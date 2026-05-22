"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYSTEM_TAG_IDS = exports.IN_PROGRESS_TAG = exports.IMPORTANT_TAG = exports.URGENT_TAG = exports.DEFAULT_TAG = exports.TODAY_TAG = void 0;
const work_context_const_1 = require("../work-context/work-context.const");
/**
 * TODAY_TAG is a "virtual tag" - it behaves differently from regular tags:
 *
 * 1. Should NOT be in task.tagIds - membership is determined by task.dueDay
 * 2. TODAY_TAG.taskIds stores the ordering of today's tasks
 * 3. Move operations (drag/drop, Ctrl+↑/↓) work uniformly via tag.reducer.ts
 *
 * This pattern keeps the work context system simple while separating
 * "today" ordering (TODAY_TAG.taskIds) from future days (planner.days).
 *
 * See: docs/ai/today-tag-architecture.md
 */
exports.TODAY_TAG = {
    color: null,
    created: Date.now(),
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    icon: 'wb_sunny',
    title: 'Today',
    id: 'TODAY',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        isAutoContrast: true,
        huePrimary: '400',
        hueAccent: '500',
        hueWarn: '500',
        primary: work_context_const_1.DEFAULT_TODAY_TAG_COLOR,
        // backgroundImageDark: 'assets/bg/NIGHT_manuel-will.jpg',
        backgroundImageDark: '',
        isDisableBackgroundTint: true,
    },
};
exports.DEFAULT_TAG = {
    color: null,
    created: Date.now(),
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    icon: null,
    title: '',
    id: '',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        primary: work_context_const_1.DEFAULT_TAG_COLOR,
    },
};
// TODO translate
exports.URGENT_TAG = {
    color: null,
    created: Date.now(),
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    icon: 'emergency',
    title: 'urgent',
    id: 'EM_URGENT',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        primary: '#c618e1',
        backgroundImageDark: '',
        isDisableBackgroundTint: false,
    },
};
exports.IMPORTANT_TAG = {
    color: null,
    created: Date.now(),
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    icon: 'priority_high',
    title: 'important',
    id: 'EM_IMPORTANT',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        primary: '#e11826',
        backgroundImageDark: '',
        isDisableBackgroundTint: false,
    },
};
exports.IN_PROGRESS_TAG = {
    color: null,
    created: Date.now(),
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    title: 'in-progress',
    id: 'KANBAN_IN_PROGRESS',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        backgroundImageDark: '',
        isDisableBackgroundTint: false,
    },
};
/**
 * IDs of system-created tags that should be excluded when counting user-created tags.
 * These tags are created automatically and don't represent user data.
 */
exports.SYSTEM_TAG_IDS = new Set([
    exports.TODAY_TAG.id,
    exports.URGENT_TAG.id,
    exports.IMPORTANT_TAG.id,
    exports.IN_PROGRESS_TAG.id,
]);
//# sourceMappingURL=tag.const.js.map