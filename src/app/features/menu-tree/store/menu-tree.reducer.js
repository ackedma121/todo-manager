"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.menuTreeReducer = exports.menuTreeInitialState = exports.menuTreeFeatureKey = void 0;
const store_1 = require("@ngrx/store");
const menu_tree_model_1 = require("./menu-tree.model");
const load_all_data_action_1 = require("../../../root-store/meta/load-all-data.action");
const menu_tree_actions_1 = require("./menu-tree.actions");
const task_shared_actions_1 = require("../../../root-store/meta/task-shared.actions");
const tag_actions_1 = require("../../tag/store/tag.actions");
exports.menuTreeFeatureKey = 'menuTree';
exports.menuTreeInitialState = {
    projectTree: [],
    tagTree: [],
};
const _sanitizeTree = (tree) => Array.isArray(tree) ? tree : [];
const _deleteFolderFromTree = (tree, folderId) => {
    return tree
        .filter((node) => node.id !== folderId)
        .map((node) => {
        if (node.k === menu_tree_model_1.MenuTreeKind.FOLDER) {
            return {
                ...node,
                children: _deleteFolderFromTree(node.children, folderId),
            };
        }
        return node;
    });
};
const _updateFolderInTree = (tree, folderId, name) => {
    return tree.map((node) => {
        if (node.id === folderId && node.k === menu_tree_model_1.MenuTreeKind.FOLDER) {
            return {
                ...node,
                name,
            };
        }
        if (node.k === menu_tree_model_1.MenuTreeKind.FOLDER) {
            return {
                ...node,
                children: _updateFolderInTree(node.children, folderId, name),
            };
        }
        return node;
    });
};
const _deleteItemFromTree = (tree, itemId, itemKind) => {
    const _walk = (nodes) => {
        let hasChanged = false;
        const nextNodes = [];
        for (const node of nodes) {
            if (node.k === itemKind && node.id === itemId) {
                hasChanged = true;
                continue;
            }
            if (node.k === menu_tree_model_1.MenuTreeKind.FOLDER) {
                const [children, childChanged] = _walk(node.children);
                if (childChanged) {
                    hasChanged = true;
                    nextNodes.push({
                        ...node,
                        children,
                    });
                }
                else {
                    nextNodes.push(node);
                }
                continue;
            }
            nextNodes.push(node);
        }
        if (!hasChanged) {
            return [nodes, false];
        }
        return [nextNodes, true];
    };
    const [nextTree, hasChanged] = _walk(tree);
    return hasChanged ? nextTree : tree;
};
const _deleteItemsFromTree = (tree, itemIds, itemKind) => {
    return itemIds.reduce((acc, id) => _deleteItemFromTree(acc, id, itemKind), tree);
};
const _itemExistsInTree = (tree, itemId, itemKind) => {
    for (const node of tree) {
        if (node.k === itemKind && node.id === itemId) {
            return true;
        }
        if (node.k === menu_tree_model_1.MenuTreeKind.FOLDER) {
            if (_itemExistsInTree(node.children, itemId, itemKind)) {
                return true;
            }
        }
    }
    return false;
};
exports.menuTreeReducer = (0, store_1.createReducer)(exports.menuTreeInitialState, (0, store_1.on)(load_all_data_action_1.loadAllData, (_state, { appDataComplete }) => {
    const stored = appDataComplete && typeof appDataComplete === 'object'
        ? appDataComplete.menuTree
        : undefined;
    if (!stored) {
        return exports.menuTreeInitialState;
    }
    return {
        projectTree: _sanitizeTree(stored.projectTree),
        tagTree: _sanitizeTree(stored.tagTree),
    };
}), (0, store_1.on)(menu_tree_actions_1.updateProjectTree, (state, { tree }) => ({
    ...state,
    projectTree: tree,
})), (0, store_1.on)(menu_tree_actions_1.updateTagTree, (state, { tree }) => ({
    ...state,
    tagTree: tree,
})), (0, store_1.on)(menu_tree_actions_1.deleteFolder, (state, { folderId, treeType }) => ({
    ...state,
    projectTree: treeType === menu_tree_model_1.MenuTreeKind.PROJECT
        ? _deleteFolderFromTree(state.projectTree, folderId)
        : state.projectTree,
    tagTree: treeType === menu_tree_model_1.MenuTreeKind.TAG
        ? _deleteFolderFromTree(state.tagTree, folderId)
        : state.tagTree,
})), (0, store_1.on)(menu_tree_actions_1.updateFolder, (state, { folderId, name, treeType }) => ({
    ...state,
    projectTree: treeType === menu_tree_model_1.MenuTreeKind.PROJECT
        ? _updateFolderInTree(state.projectTree, folderId, name)
        : state.projectTree,
    tagTree: treeType === menu_tree_model_1.MenuTreeKind.TAG
        ? _updateFolderInTree(state.tagTree, folderId, name)
        : state.tagTree,
})), (0, store_1.on)(task_shared_actions_1.TaskSharedActions.deleteProject, (state, { projectId }) => ({
    ...state,
    projectTree: _deleteItemFromTree(state.projectTree, projectId, menu_tree_model_1.MenuTreeKind.PROJECT),
})), (0, store_1.on)(tag_actions_1.deleteTag, (state, { id }) => ({
    ...state,
    tagTree: _deleteItemFromTree(state.tagTree, id, menu_tree_model_1.MenuTreeKind.TAG),
})), (0, store_1.on)(tag_actions_1.deleteTags, (state, { ids }) => ({
    ...state,
    tagTree: _deleteItemsFromTree(state.tagTree, ids, menu_tree_model_1.MenuTreeKind.TAG),
})), (0, store_1.on)(tag_actions_1.addTag, (state, { tag }) => {
    // Only add to tree if tag doesn't already exist
    if (_itemExistsInTree(state.tagTree, tag.id, menu_tree_model_1.MenuTreeKind.TAG)) {
        return state;
    }
    return {
        ...state,
        tagTree: [
            ...state.tagTree,
            {
                k: menu_tree_model_1.MenuTreeKind.TAG,
                id: tag.id,
            },
        ],
    };
}));
//# sourceMappingURL=menu-tree.reducer.js.map