"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JiraWorklogExportDefaultTime = void 0;
var JiraWorklogExportDefaultTime;
(function (JiraWorklogExportDefaultTime) {
    JiraWorklogExportDefaultTime["AllTime"] = "AllTime";
    JiraWorklogExportDefaultTime["TimeToday"] = "TimeToday";
    JiraWorklogExportDefaultTime["TimeYesterday"] = "TimeYesterday";
    JiraWorklogExportDefaultTime["AllTimeMinusLogged"] = "AllTimeMinusLogged";
})(JiraWorklogExportDefaultTime || (exports.JiraWorklogExportDefaultTime = JiraWorklogExportDefaultTime = {}));
/*
Outline:

Issue Saving:
-------------
* Save all issues once they are linked to a task (and delete them when the task is deleted)
* Update an issue via polling (combine polling interval with todays tasks issues)
tasksToPoll$ = store.select("Issues that belong to todays tasks v") or do this via an effect

Use state for communication and hooks
-------------------------------------
searching ==> "search_start" and "search_success" action handled by an observable
of the searching component which merges the different available streams into one

isAutoPoll ==> own state
?polling ==> handle in own state

worklog ==> on task done
updateTicket ==> on task update
isShowComponents ==> via generic task tags
isCheckToReAssignTicket ==> via change current task
transitioning ==> via time tracking state

 */
//# sourceMappingURL=jira.model.js.map