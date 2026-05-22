"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.issueProvidersFeature = exports.issueProviderReducer = exports.issueProviderInitialState = exports.adapter = exports.ISSUE_PROVIDER_FEATURE_KEY = void 0;
const store_1 = require("@ngrx/store");
const issue_provider_actions_1 = require("./issue-provider.actions");
const entity_1 = require("@ngrx/entity");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
exports.ISSUE_PROVIDER_FEATURE_KEY = 'issueProvider';
exports.adapter = (0, entity_1.createEntityAdapter)();
exports.issueProviderInitialState = exports.adapter.getInitialState({
    ids: [],
    // additional entity state properties
});
exports.issueProviderReducer = (0, store_1.createReducer)(exports.issueProviderInitialState, 
// META ACTIONS
// ------------
(0, store_1.on)(load_all_data_action_1.loadAllData, (oldState, { appDataComplete }) => {
    if (!appDataComplete.issueProvider) {
        return oldState;
    }
    const state = appDataComplete.issueProvider;
    // Migrate pre-plugin GITHUB providers to plugin shape
    const migratedEntities = {};
    let needsMigration = false;
    for (const id of state.ids) {
        const provider = state.entities[id];
        if (provider &&
            provider['issueProviderKey'] === 'GITHUB' &&
            !provider['pluginConfig']) {
            needsMigration = true;
            // TODO: Remove legacy field preservation after a few releases (added v17.3).
            // Spread original provider so legacy fields (repo, token, etc.) survive
            // for older clients that haven't upgraded yet.
            migratedEntities[id] = {
                ...provider,
                pluginId: 'github-issue-provider',
                pluginConfig: {
                    repo: provider['repo'] ?? '',
                    token: provider['token'] ?? '',
                    filterUsername: provider['filterUsernameForIssueUpdates'] ?? '',
                    backlogQuery: provider['backlogQuery'] ?? '',
                    twoWaySync: provider['twoWaySync'] ?? {},
                    isAutoCreateIssues: provider['isAutoCreateIssues'] ?? false,
                },
            };
        }
        // Migrate pre-plugin CLICKUP providers to plugin shape
        if (provider &&
            provider['issueProviderKey'] === 'CLICKUP' &&
            !provider['pluginConfig']) {
            needsMigration = true;
            const teamIds = provider['teamIds'];
            // TODO: Remove legacy field preservation after a few releases.
            // Spread original provider so legacy fields (apiKey, teamIds, etc.) survive
            // for older clients that haven't upgraded yet.
            migratedEntities[id] = {
                ...provider,
                pluginId: 'clickup-issue-provider',
                pluginConfig: {
                    apiKey: provider['apiKey'] ?? '',
                    teamIds: teamIds?.length ? teamIds.join(',') : '',
                    userId: provider['userId'] != null ? String(provider['userId']) : '',
                },
            };
        }
    }
    if (!needsMigration) {
        return state;
    }
    return {
        ...state,
        entities: { ...state.entities, ...migratedEntities },
    };
}), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteProject, (state, { projectId }) => exports.adapter.updateMany(state.ids
    .map((id) => state.entities[id])
    .filter((ip) => ip?.defaultProjectId === projectId)
    .map((ip) => ({ id: ip.id, changes: { defaultProjectId: null } })), state)), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteIssueProvider, (state, { issueProviderId }) => exports.adapter.removeOne(issueProviderId, state)), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteIssueProviders, (state, { ids }) => exports.adapter.removeMany(ids, state)), 
// -----------
(0, store_1.on)(issue_provider_actions_1.IssueProviderActions.addIssueProvider, (state, action) => exports.adapter.addOne(action.issueProvider, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.upsertIssueProvider, (state, action) => exports.adapter.upsertOne(action.issueProvider, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.addIssueProviders, (state, action) => exports.adapter.addMany(action.issueProviders, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.upsertIssueProviders, (state, action) => exports.adapter.upsertMany(action.issueProviders, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.updateIssueProvider, (state, action) => exports.adapter.updateOne(action.issueProvider, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.updateIssueProviders, (state, action) => exports.adapter.updateMany(action.issueProviders, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.loadIssueProviders, (state, action) => exports.adapter.setAll(action.issueProviders, state)), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.sortIssueProvidersFirst, (state, action) => ({
    ...state,
    ids: [...action.ids, ...state.ids.filter((id) => !action.ids.includes(id))],
})), (0, store_1.on)(issue_provider_actions_1.IssueProviderActions.clearIssueProviders, (state) => exports.adapter.removeAll(state)));
exports.issueProvidersFeature = (0, store_1.createFeature)({
    name: exports.ISSUE_PROVIDER_FEATURE_KEY,
    reducer: exports.issueProviderReducer,
    extraSelectors: ({ selectIssueProviderState }) => ({
        ...exports.adapter.getSelectors(selectIssueProviderState),
    }),
});
//# sourceMappingURL=issue-provider.reducer.js.map