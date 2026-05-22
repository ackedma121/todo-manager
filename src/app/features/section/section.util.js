"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidSectionContext = exports.sanitizeSectionTitle = exports.MAX_SECTION_TITLE_LENGTH = void 0;
const work_context_model_1 = require("../work-context/work-context.model");
const tag_const_1 = require("../tag/tag.const");
exports.MAX_SECTION_TITLE_LENGTH = 200;
/**
 * Authoritative title normalizer. Applied in the reducer so it survives
 * remote sync replay — a peer cannot bypass the cap by talking directly
 * to the op-log. Non-string input (a malformed peer payload with
 * `null`, `undefined`, a Symbol, or an object with a malicious
 * `toString`) returns `''` rather than throwing.
 */
const sanitizeSectionTitle = (title) => typeof title === 'string' ? title.trim().slice(0, exports.MAX_SECTION_TITLE_LENGTH) : '';
exports.sanitizeSectionTitle = sanitizeSectionTitle;
/**
 * Sections are scoped to projects and the singleton TODAY tag only.
 * Custom tags don't host sections — the cleanup overhead (cascading on
 * tag delete + tagIds update) outweighed the use case.
 */
const isValidSectionContext = (contextId, contextType) => contextType === work_context_model_1.WorkContextType.PROJECT ||
    (contextType === work_context_model_1.WorkContextType.TAG && contextId === tag_const_1.TODAY_TAG.id);
exports.isValidSectionContext = isValidSectionContext;
//# sourceMappingURL=section.util.js.map