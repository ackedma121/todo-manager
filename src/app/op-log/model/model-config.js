"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultMainModelData = exports.MODEL_CONFIGS = exports.CROSS_MODEL_VERSION = void 0;
const planner_reducer_1 = require("../../features/planner/store/planner.reducer");
const boards_reducer_1 = require("../../features/boards/store/boards.reducer");
const project_reducer_1 = require("../../features/project/store/project.reducer");
const default_global_config_const_1 = require("../../features/config/default-global-config.const");
const note_reducer_1 = require("../../features/note/store/note.reducer");
const issue_provider_reducer_1 = require("../../features/issue/store/issue-provider.reducer");
const metric_reducer_1 = require("../../features/metric/store/metric.reducer");
const task_reducer_1 = require("../../features/tasks/store/task.reducer");
const tag_reducer_1 = require("../../features/tag/store/tag.reducer");
const simple_counter_reducer_1 = require("../../features/simple-counter/store/simple-counter.reducer");
const section_reducer_1 = require("../../features/section/store/section.reducer");
const task_repeat_cfg_reducer_1 = require("../../features/task-repeat-cfg/store/task-repeat-cfg.reducer");
const time_tracking_reducer_1 = require("../../features/time-tracking/store/time-tracking.reducer");
const check_fix_entity_state_consistency_1 = require("../../util/check-fix-entity-state-consistency");
const plugin_persistence_model_1 = require("../../plugins/plugin-persistence.model");
const menu_tree_reducer_1 = require("../../features/menu-tree/store/menu-tree.reducer");
exports.CROSS_MODEL_VERSION = 4.5;
exports.MODEL_CONFIGS = {
    task: {
        defaultData: task_reducer_1.initialTaskState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    timeTracking: {
        defaultData: time_tracking_reducer_1.initialTimeTrackingState,
        isMainFileModel: true,
    },
    project: {
        defaultData: project_reducer_1.initialProjectState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    tag: {
        defaultData: tag_reducer_1.initialTagState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    simpleCounter: {
        defaultData: simple_counter_reducer_1.initialSimpleCounterState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    section: {
        defaultData: section_reducer_1.initialSectionState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    note: {
        defaultData: note_reducer_1.initialNoteState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    taskRepeatCfg: {
        defaultData: task_repeat_cfg_reducer_1.initialTaskRepeatCfgState,
        isMainFileModel: true,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    reminders: {
        defaultData: [],
        isMainFileModel: true,
    },
    planner: {
        defaultData: planner_reducer_1.plannerInitialState,
        isMainFileModel: true,
    },
    boards: {
        defaultData: boards_reducer_1.initialBoardsState,
        isMainFileModel: true,
    },
    menuTree: {
        defaultData: menu_tree_reducer_1.menuTreeInitialState,
    },
    pluginUserData: {
        defaultData: plugin_persistence_model_1.initialPluginUserDataState,
    },
    pluginMetadata: {
        defaultData: plugin_persistence_model_1.initialPluginMetaDataState,
    },
    globalConfig: {
        defaultData: default_global_config_const_1.DEFAULT_GLOBAL_CONFIG,
    },
    issueProvider: {
        defaultData: issue_provider_reducer_1.issueProviderInitialState,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    metric: {
        defaultData: metric_reducer_1.initialMetricState,
        repair: check_fix_entity_state_consistency_1.fixEntityStateConsistency,
    },
    archiveYoung: {
        defaultData: {
            task: { ids: [], entities: {} },
            timeTracking: time_tracking_reducer_1.initialTimeTrackingState,
            lastTimeTrackingFlush: 0,
        },
        repair: (d) => ({
            ...d,
            task: (0, check_fix_entity_state_consistency_1.fixEntityStateConsistency)(d.task),
        }),
        cacheOnLoad: true,
    },
    archiveOld: {
        defaultData: {
            task: { ids: [], entities: {} },
            timeTracking: time_tracking_reducer_1.initialTimeTrackingState,
            lastTimeTrackingFlush: 0,
        },
        repair: (d) => ({
            ...d,
            task: (0, check_fix_entity_state_consistency_1.fixEntityStateConsistency)(d.task),
        }),
    },
};
/**
 * Creates a default/empty main model data object using the defaultData from MODEL_CONFIGS.
 * This is used for USE_REMOTE sync resolution to reset local state before applying remote ops.
 *
 * Only includes models that have isMainFileModel: true, as these are the ones
 * stored in the main sync file and need to be reset.
 */
const getDefaultMainModelData = () => {
    const result = {};
    for (const [key, config] of Object.entries(exports.MODEL_CONFIGS)) {
        if (config.isMainFileModel) {
            result[key] = config.defaultData;
        }
    }
    return result;
};
exports.getDefaultMainModelData = getDefaultMainModelData;
//# sourceMappingURL=model-config.js.map