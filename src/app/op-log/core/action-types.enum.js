"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionType = void 0;
/**
 * CRITICAL: These string values are IMMUTABLE.
 *
 * They are used for:
 * - Encoding/decoding operations in IndexedDB
 * - Sync between clients
 * - Action matching in reducers
 *
 * NEVER change a string value. To rename an action:
 * 1. Add the new enum member with the OLD string value
 * 2. Update ACTION_TYPE_ALIASES if needed for gradual migration
 *
 * The enum values must match exactly what NgRx action creators produce.
 */
var ActionType;
(function (ActionType) {
    // Archive actions (A)
    ActionType["ARCHIVE_COMPRESS"] = "[Archive] Compress Archive";
    ActionType["ARCHIVE_FLUSH_YOUNG_TO_OLD"] = "[Archive] Flush Young to Old";
    ActionType["ARCHIVE_REMOTE_DATA_APPLIED"] = "[Archive] Remote Archive Data Applied";
    // Board actions (B)
    ActionType["BOARDS_ADD"] = "[Boards] Add Board";
    ActionType["BOARDS_REMOVE"] = "[Boards] Remove Board";
    ActionType["BOARDS_UPDATE"] = "[Boards] Update Board";
    ActionType["BOARDS_UPDATE_PANEL_CFG"] = "[Boards] Update Panel Cfg";
    ActionType["BOARDS_UPDATE_PANEL_TASK_IDS"] = "[Boards] Update Panel Cfg TaskIds";
    ActionType["BOARDS_SORT"] = "[Boards] Sort Boards";
    // GlobalConfig actions (C)
    ActionType["GLOBAL_CONFIG_UPDATE_SECTION"] = "[Global Config] Update Global Config Section";
    // Metric actions (E)
    ActionType["METRIC_ADD"] = "[Metric] Add Metric";
    ActionType["METRIC_DELETE"] = "[Metric] Delete Metric";
    ActionType["METRIC_UPDATE"] = "[Metric] Update Metric";
    ActionType["METRIC_UPSERT"] = "[Metric] Upsert Metric";
    ActionType["METRIC_LOG_FOCUS_SESSION"] = "[Metric] Log Focus Session";
    // Tag actions (G)
    ActionType["TAG_ADD"] = "[Tag] Add Tag";
    ActionType["TAG_UPDATE"] = "[Tag] Update Tag";
    ActionType["TAG_DELETE"] = "[Tag] Delete Tag";
    ActionType["TAG_DELETE_MULTIPLE"] = "[Tag] Delete multiple Tags";
    ActionType["TAG_UPDATE_ORDER"] = "[Tag] Update Tag Order";
    ActionType["TAG_UPDATE_ADVANCED_CONFIG"] = "[Tag] Update Advanced Config";
    // Task Shared actions (H) - multi-entity
    ActionType["TASK_SHARED_ADD"] = "[Task Shared] addTask";
    ActionType["TASK_SHARED_UPDATE"] = "[Task Shared] updateTask";
    ActionType["TASK_SHARED_DELETE"] = "[Task Shared] deleteTask";
    ActionType["TASK_SHARED_DELETE_MULTIPLE"] = "[Task Shared] deleteTasks";
    ActionType["TASK_SHARED_MOVE_TO_ARCHIVE"] = "[Task Shared] moveToArchive";
    ActionType["TASK_SHARED_RESTORE"] = "[Task Shared] restoreTask";
    ActionType["TASK_SHARED_RESTORE_DELETED"] = "[Task Shared] restoreDeletedTask";
    ActionType["TASK_SHARED_CONVERT_TO_MAIN"] = "[Task Shared] convertToMainTask";
    ActionType["TASK_SHARED_SCHEDULE_WITH_TIME"] = "[Task Shared] scheduleTaskWithTime";
    ActionType["TASK_SHARED_RESCHEDULE_WITH_TIME"] = "[Task Shared] reScheduleTaskWithTime";
    ActionType["TASK_SHARED_UNSCHEDULE"] = "[Task Shared] unscheduleTask";
    ActionType["TASK_SHARED_DISMISS_REMINDER"] = "[Task Shared] dismissReminderOnly";
    ActionType["TASK_SHARED_UPDATE_MULTIPLE"] = "[Task Shared] updateTasks";
    ActionType["TASK_SHARED_MOVE_TO_PROJECT"] = "[Task Shared] moveToOtherProject";
    ActionType["TASK_SHARED_DELETE_PROJECT"] = "[Task Shared] deleteProject";
    ActionType["TASK_SHARED_PLAN_FOR_TODAY"] = "[Task Shared] planTasksForToday";
    ActionType["TASK_SHARED_REMOVE_FROM_TODAY"] = "[Task Shared] removeTasksFromTodayTag";
    ActionType["TASK_SHARED_ADD_TAG"] = "[Task Shared] addTagToTask";
    ActionType["TASK_SHARED_REMOVE_TAGS_ALL"] = "[Task Shared] removeTagsForAllTasks";
    ActionType["TASK_SHARED_MOVE_IN_TODAY"] = "[Task Shared] moveTaskInTodayTagList";
    ActionType["TASK_SHARED_BATCH_UPDATE_PROJECT"] = "[Task Shared] batchUpdateForProject";
    ActionType["TASK_SHARED_DELETE_ISSUE_PROVIDER"] = "[Task Shared] deleteIssueProvider";
    ActionType["TASK_SHARED_DELETE_ISSUE_PROVIDERS"] = "[Task Shared] deleteIssueProviders";
    ActionType["TASK_SHARED_DELETE_REPEAT_CFG"] = "[Task Shared] deleteTaskRepeatCfg";
    ActionType["TASK_SHARED_APPLY_SHORT_SYNTAX"] = "[Task Shared] applyShortSyntax";
    ActionType["TASK_SHARED_SET_DEADLINE"] = "[Task Shared] setDeadline";
    ActionType["TASK_SHARED_PLAN_DEADLINE_FOR_TODAY"] = "[Task Shared] planDeadlineTasksForToday";
    ActionType["TASK_SHARED_REMOVE_DEADLINE"] = "[Task Shared] removeDeadline";
    ActionType["TASK_SHARED_CLEAR_DEADLINE_REMINDER"] = "[Task Shared] clearDeadlineReminder";
    // IssueProvider actions (I)
    ActionType["ISSUE_PROVIDER_ADD"] = "[IssueProvider/API] Add IssueProvider";
    ActionType["ISSUE_PROVIDER_UPDATE"] = "[IssueProvider/API] Update IssueProvider";
    ActionType["ISSUE_PROVIDER_SORT_FIRST"] = "[IssueProvider/API] Sort IssueProviders First";
    // TimeTracking actions (K)
    ActionType["TIME_TRACKING_SYNC_SESSIONS"] = "[TimeTracking] Sync sessions";
    ActionType["TIME_TRACKING_SYNC_TIME_SPENT"] = "[TimeTracking] Sync time spent";
    ActionType["TIME_TRACKING_UPDATE_CONTEXT_DATA"] = "[TimeTracking] Update Work Context Data";
    // Planner actions (L)
    ActionType["PLANNER_UPSERT_DAY"] = "[Planner] Upsert Planner Day";
    ActionType["PLANNER_TRANSFER_TASK"] = "[Planner] Transfer Task";
    ActionType["PLANNER_MOVE_IN_LIST"] = "[Planner] Move In List";
    ActionType["PLANNER_MOVE_BEFORE_TASK"] = "[Planner] Move Before Task";
    ActionType["PLANNER_PLAN_TASK_FOR_DAY"] = "[Planner] Plan Task for Day";
    // MenuTree actions (M)
    ActionType["MENU_TREE_UPDATE_PROJECT"] = "[MenuTree] Update Project Tree";
    ActionType["MENU_TREE_UPDATE_TAG"] = "[MenuTree] Update Tag Tree";
    ActionType["MENU_TREE_UPDATE_FOLDER"] = "[MenuTree] Update Folder";
    ActionType["MENU_TREE_DELETE_FOLDER"] = "[MenuTree] Delete Folder";
    // Note actions (N)
    ActionType["NOTE_ADD"] = "[Note] Add Note";
    ActionType["NOTE_UPDATE"] = "[Note] Update Note";
    ActionType["NOTE_DELETE"] = "[Note] Delete Note";
    ActionType["NOTE_UPDATE_ORDER"] = "[Note] Update Note Order";
    ActionType["NOTE_MOVE_TO_PROJECT"] = "[Note] Move to other project";
    // Project actions (P)
    ActionType["PROJECT_ADD"] = "[Project] Add Project";
    ActionType["PROJECT_UPDATE"] = "[Project] Update Project";
    ActionType["PROJECT_UPDATE_ORDER"] = "[Project] Update Project Order";
    ActionType["PROJECT_UPDATE_ADVANCED_CFG"] = "[Project] Update Project Advanced Cfg";
    ActionType["PROJECT_ARCHIVE"] = "[Project] Archive Project";
    ActionType["PROJECT_UNARCHIVE"] = "[Project] Unarchive Project";
    ActionType["PROJECT_TOGGLE_HIDE"] = "[Project] Toggle hide from menu";
    ActionType["PROJECT_MOVE_TASK_IN_BACKLOG"] = "[Project] Move Task in Backlog";
    ActionType["PROJECT_MOVE_TASK_UP_BACKLOG"] = "[Project] Move Task Up in Backlog";
    ActionType["PROJECT_MOVE_TASK_DOWN_BACKLOG"] = "[Project] Move Task Down in Backlog";
    ActionType["PROJECT_MOVE_TASK_TOP_BACKLOG"] = "[Project] Move Task to Top in Backlog";
    ActionType["PROJECT_MOVE_TASK_BOTTOM_BACKLOG"] = "[Project] Move Task to Bottom in Backlog";
    ActionType["PROJECT_MOVE_TO_BACKLOG"] = "[Project] Move Task from regular to backlog";
    ActionType["PROJECT_MOVE_FROM_BACKLOG"] = "[Project] Move Task from backlog to regular";
    ActionType["PROJECT_AUTO_MOVE_TO_BACKLOG"] = "[Project] Auto Move Task from regular to backlog";
    ActionType["PROJECT_AUTO_MOVE_FROM_BACKLOG"] = "[Project] Auto Move Task from backlog to regular";
    ActionType["PROJECT_MOVE_ALL_BACKLOG"] = "[Project] Move all backlog tasks to regular";
    // TaskRepeatCfg actions (R)
    ActionType["REPEAT_CFG_ADD"] = "[TaskRepeatCfg][Task] Add TaskRepeatCfg to Task";
    ActionType["REPEAT_CFG_UPDATE"] = "[TaskRepeatCfg] Update TaskRepeatCfg";
    ActionType["REPEAT_CFG_UPDATE_MULTIPLE"] = "[TaskRepeatCfg] Update multiple TaskRepeatCfgs";
    ActionType["REPEAT_CFG_DELETE"] = "[TaskRepeatCfg] Delete TaskRepeatCfg";
    ActionType["REPEAT_CFG_DELETE_MULTIPLE"] = "[TaskRepeatCfg] Delete multiple TaskRepeatCfgs";
    ActionType["REPEAT_CFG_DELETE_INSTANCE"] = "[TaskRepeatCfg] Delete Single Instance";
    ActionType["REPEAT_CFG_UPSERT"] = "[TaskRepeatCfg] Upsert TaskRepeatCfg";
    // Section actions (S)
    ActionType["SECTION_ADD"] = "[Section] Add Section";
    ActionType["SECTION_DELETE"] = "[Section] Delete Section";
    ActionType["SECTION_UPDATE"] = "[Section] Update Section";
    ActionType["SECTION_UPDATE_ORDER"] = "[Section] Update Section Order";
    ActionType["SECTION_ADD_TASK"] = "[Section] Add Task to Section";
    ActionType["SECTION_REMOVE_TASK"] = "[Section] Remove Task from Section";
    // SimpleCounter actions (S)
    ActionType["COUNTER_ADD"] = "[SimpleCounter] Add SimpleCounter";
    ActionType["COUNTER_UPDATE"] = "[SimpleCounter] Update SimpleCounter";
    ActionType["COUNTER_UPSERT"] = "[SimpleCounter] Upsert SimpleCounter";
    ActionType["COUNTER_DELETE"] = "[SimpleCounter] Delete SimpleCounter";
    ActionType["COUNTER_DELETE_MULTIPLE"] = "[SimpleCounter] Delete multiple SimpleCounters";
    ActionType["COUNTER_UPDATE_ALL"] = "[SimpleCounter] Update all SimpleCounters";
    ActionType["COUNTER_SET_TODAY"] = "[SimpleCounter] Set SimpleCounter Counter Today";
    ActionType["COUNTER_INCREASE_TODAY"] = "[SimpleCounter] Increase SimpleCounter Counter Today";
    ActionType["COUNTER_DECREASE_TODAY"] = "[SimpleCounter] Decrease SimpleCounter Counter Today";
    ActionType["COUNTER_TOGGLE"] = "[SimpleCounter] Toggle SimpleCounter Counter";
    ActionType["COUNTER_TURN_OFF_ALL"] = "[SimpleCounter] Turn off all simple counters";
    ActionType["COUNTER_SET_OFF"] = "[SimpleCounter] Set SimpleCounter Counter Off";
    ActionType["COUNTER_SET_ON"] = "[SimpleCounter] Set SimpleCounter Counter On";
    // Note: Inconsistent spacing in source - '[Simple Counter]' vs '[SimpleCounter]'
    ActionType["COUNTER_SET_FOR_DATE"] = "[Simple Counter] Set SimpleCounter Counter For Date";
    ActionType["COUNTER_SYNC_TIME"] = "[SimpleCounter] Sync counter time";
    ActionType["COUNTER_UPDATE_ORDER"] = "[SimpleCounter] Update SimpleCounter Order";
    // Task actions (T)
    ActionType["TASK_UPDATE_MULTIPLE_SIMPLE"] = "[Task] Update multiple Tasks (simple)";
    ActionType["TASK_ADD_SUB"] = "[Task] Add SubTask";
    ActionType["TASK_MOVE_SUB"] = "[Task] Move sub task";
    ActionType["TASK_MOVE_UP"] = "[Task] Move up";
    ActionType["TASK_MOVE_DOWN"] = "[Task] Move down";
    ActionType["TASK_MOVE_TOP"] = "[Task] Move to top";
    ActionType["TASK_MOVE_BOTTOM"] = "[Task] Move to bottom";
    ActionType["TASK_REMOVE_TIME_SPENT"] = "[Task] Remove time spent";
    ActionType["TASK_ROUND_TIME_SPENT"] = "[Task] RoundTimeSpentForDay";
    ActionType["TASK_ADD_TAGS_SHORT_SYNTAX"] = "[Task] Add new tags from short syntax";
    // Plugin actions (U)
    ActionType["PLUGIN_UPSERT_USER_DATA"] = "[Plugin] Upsert User Data";
    ActionType["PLUGIN_DELETE_USER_DATA"] = "[Plugin] Delete User Data";
    ActionType["PLUGIN_UPSERT_METADATA"] = "[Plugin] Upsert Metadata";
    ActionType["PLUGIN_DELETE_METADATA"] = "[Plugin] Delete Metadata";
    // WorkContextMeta actions (W)
    ActionType["WORK_CONTEXT_MOVE_UP"] = "[WorkContextMeta] Move Task Up in Today";
    ActionType["WORK_CONTEXT_MOVE_DOWN"] = "[WorkContextMeta] Move Task Down in Today";
    ActionType["WORK_CONTEXT_MOVE_TOP"] = "[WorkContextMeta] Move Task To Top in Today";
    ActionType["WORK_CONTEXT_MOVE_BOTTOM"] = "[WorkContextMeta] Move Task To Bottom in Today";
    ActionType["WORK_CONTEXT_MOVE"] = "[WorkContextMeta] Move Task in Today";
    // TaskAttachment actions (X)
    ActionType["ATTACHMENT_ADD"] = "[TaskAttachment] Add TaskAttachment";
    ActionType["ATTACHMENT_UPDATE"] = "[TaskAttachment] Update TaskAttachment";
    ActionType["ATTACHMENT_DELETE"] = "[TaskAttachment] Delete TaskAttachment";
    // System-level actions (Y)
    ActionType["LOAD_ALL_DATA"] = "[SP_ALL] Load(import) all data";
    ActionType["LOAD_BACKUP_DATA"] = "[SP_ALL] Load(import) backup file";
    ActionType["MIGRATION_GENESIS_IMPORT"] = "[Migration] Genesis Import";
    ActionType["RECOVERY_DATA_IMPORT"] = "[Recovery] Data Recovery Import";
    // Repair actions (Z)
    ActionType["REPAIR_AUTO"] = "[Repair] Auto Repair";
})(ActionType || (exports.ActionType = ActionType = {}));
//# sourceMappingURL=action-types.enum.js.map