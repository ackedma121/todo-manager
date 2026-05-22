"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initialPluginMetaDataState = exports.initialPluginUserDataState = exports.MIN_PLUGIN_PERSIST_INTERVAL_MS = exports.MAX_PLUGIN_DATA_SIZE = void 0;
/**
 * Maximum size of plugin data in bytes (1 MB).
 * This prevents malicious or broken plugins from flooding storage with large data.
 */
exports.MAX_PLUGIN_DATA_SIZE = 1024 * 1024; // 1 MB
/**
 * Minimum interval between plugin data persist calls in milliseconds.
 * This rate-limits how often a plugin can call persistDataSynced to prevent
 * flooding the operation log and sync server.
 */
exports.MIN_PLUGIN_PERSIST_INTERVAL_MS = 1000; // 1 second
/**
 * Initial states
 */
exports.initialPluginUserDataState = [];
exports.initialPluginMetaDataState = [];
//# sourceMappingURL=plugin-persistence.model.js.map