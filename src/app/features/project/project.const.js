"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INBOX_PROJECT = exports.LEGACY_NO_LIST_TAG_ID = exports.DEFAULT_PROJECT = exports._MISSING_PROJECT_ = exports.DEFAULT_PROJECT_ICON = void 0;
const work_context_const_1 = require("../work-context/work-context.const");
exports.DEFAULT_PROJECT_ICON = 'list_alt';
exports._MISSING_PROJECT_ = 'missing project';
exports.DEFAULT_PROJECT = {
    isHiddenFromMenu: false,
    isArchived: false,
    isEnableBacklog: false,
    backlogTaskIds: [],
    noteIds: [],
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        primary: work_context_const_1.DEFAULT_PROJECT_COLOR,
    },
};
exports.LEGACY_NO_LIST_TAG_ID = 'NO_LIST';
exports.INBOX_PROJECT = {
    ...exports.DEFAULT_PROJECT,
    ...work_context_const_1.WORK_CONTEXT_DEFAULT_COMMON,
    icon: 'inbox',
    title: 'Inbox',
    // _TAG to distinguish from legacy default project
    id: 'INBOX_PROJECT',
    theme: {
        ...work_context_const_1.WORK_CONTEXT_DEFAULT_THEME,
        primary: 'rgb(144, 187, 165)',
        backgroundImageDark: '',
        isDisableBackgroundTint: false,
    },
};
//# sourceMappingURL=project.const.js.map