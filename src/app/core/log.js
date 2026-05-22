"use strict";
// IMPORTANT: Log history is exportable and often shared in bug reports.
// Never pass user-generated content (task titles, notes, project names, etc.)
// to Log methods — use IDs and counts instead.
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskLog = exports.DroidLog = exports.IssueLog = exports.PluginLog = exports.OpLog = exports.SyncLog = exports.Log = exports.LogLevel = void 0;
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["CRITICAL"] = 0] = "CRITICAL";
    LogLevel[LogLevel["ERROR"] = 1] = "ERROR";
    LogLevel[LogLevel["NORMAL"] = 2] = "NORMAL";
    LogLevel[LogLevel["VERBOSE"] = 3] = "VERBOSE";
    LogLevel[LogLevel["DEBUG"] = 4] = "DEBUG";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
// Always VERBOSE: exported logs keep the action-type/sync trace for debugging
// user reports. Payloads are never logged (see header above / rule #9). For
// deep local debugging call Log.setLevel(LogLevel.DEBUG) ad hoc.
const LOG_LEVEL = LogLevel.VERBOSE;
const MAX_DATA_LENGTH = 400;
const truncateSerialized = (value) => value.length > MAX_DATA_LENGTH ? 'short:' + value.substring(0, MAX_DATA_LENGTH) : value;
const isDomRelatedObject = (value) => {
    if (!value || typeof value !== 'object') {
        return false;
    }
    // Check if DOM constructors exist before using instanceof
    // This prevents crashes in non-DOM environments (workers, Electron main, SSR tests)
    if (typeof HTMLCollection !== 'undefined' && value instanceof HTMLCollection) {
        return true;
    }
    if (typeof NodeList !== 'undefined' && value instanceof NodeList) {
        return true;
    }
    if (typeof Element !== 'undefined' && value instanceof Element) {
        return true;
    }
    return false;
};
const formatDomObjectLabel = (value) => `[DOM: ${value.constructor?.name ?? 'unknown'}]`;
const serializeErrorMessage = (error) => truncateSerialized(String(error));
const serializeErrorArg = (error) => {
    const result = {
        name: error.name,
        message: error.message,
    };
    if (error.stack) {
        result.stack = error.stack;
    }
    return result;
};
// IMPORTANT: All Log class methods and context loggers (SyncLog, etc.) record logs to history
// for later export. The trade-off is that line numbers will show log.ts instead of the
// actual calling location. This is a fundamental limitation of JavaScript - any wrapper
// function breaks line number preservation.
//
// Available logging methods:
// 1. Direct console.log() - preserves line numbers but NO recording
// 2. Log.normal() etc - records to history (shows log.ts line numbers)
// 3. SyncLog.error() etc - records to history with context (shows log.ts line numbers)
/**
 * Modern logging class that preserves line numbers using pre-bound console methods
 */
class Log {
    /** Current log level threshold */
    static level = LOG_LEVEL;
    /** Current context string */
    static context = '';
    /** Array to store log entries for download */
    static logHistory = [];
    /** Maximum number of log entries to keep in memory */
    static maxHistorySize = 1000;
    /** Pre-bound console functions that preserve line numbers */
    static c = console.log.bind(console); // critical
    static e = (console.error || console.log).bind(console);
    static w = (console.warn || console.log).bind(console);
    static l = console.log.bind(console); // log (formerly normal)
    static i = (console.info || console.log).bind(console); // info
    static v = console.log.bind(console); // verbose
    static d = (console.debug || console.log).bind(console);
    /** Set the logging level dynamically */
    static setLevel(lvl) {
        this.level = lvl;
    }
    /** Set the context for subsequent log messages */
    static setContext(ctx) {
        this.context = ctx;
    }
    /** Get formatted prefix with context */
    static getPrefix() {
        return this.context.length ? `[${this.context}]` : '';
    }
    /** Record log entry to history */
    static recordLog(level, context, args) {
        // Safely serialize the first argument for the message field
        let msg = '';
        if (args.length > 0) {
            try {
                const firstArg = args[0];
                if (typeof firstArg === 'string') {
                    msg = firstArg;
                }
                else if (firstArg instanceof Error) {
                    msg = serializeErrorMessage(firstArg);
                }
                else if (typeof firstArg === 'object' && firstArg !== null) {
                    // Handle DOM objects (HTMLCollection, NodeList, etc.)
                    if (isDomRelatedObject(firstArg)) {
                        msg = formatDomObjectLabel(firstArg);
                    }
                    else {
                        // Try to serialize objects to JSON
                        const serialized = JSON.stringify(firstArg);
                        msg = truncateSerialized(serialized);
                    }
                }
                else {
                    msg = String(firstArg);
                }
            }
            catch {
                // Fallback for circular references or other serialization errors
                msg = String(args[0]);
            }
        }
        const entry = {
            time: new Date().toISOString(),
            lvl: level,
            ctx: context,
            msg: msg,
            args: args.slice(1),
        };
        this.logHistory.push(entry);
        // Keep history size under control
        if (this.logHistory.length > this.maxHistorySize) {
            this.logHistory = this.logHistory.slice(-this.maxHistorySize);
        }
    }
    static critical(...args) {
        // Critical always logs (level 0)
        this.recordLog('CRITICAL', this.context, args);
        this.c(this.getPrefix(), ...args);
    }
    static err(...args) {
        if (this.level >= LogLevel.ERROR) {
            this.recordLog('ERROR', this.context, args);
            this.e(this.getPrefix(), ...args);
        }
    }
    static warn(...args) {
        if (this.level >= LogLevel.ERROR) {
            this.recordLog('WARN', this.context, args);
            this.w(this.getPrefix(), ...args);
        }
    }
    static log(...args) {
        if (this.level >= LogLevel.NORMAL) {
            this.recordLog('LOG', this.context, args);
            this.l(this.getPrefix(), ...args);
        }
    }
    static info(...args) {
        if (this.level >= LogLevel.NORMAL) {
            this.recordLog('INFO', this.context, args);
            this.i(this.getPrefix(), ...args);
        }
    }
    static verbose(...args) {
        if (this.level >= LogLevel.VERBOSE) {
            this.recordLog('VERBOSE', this.context, args);
            this.v(this.getPrefix(), ...args);
        }
    }
    static debug(...args) {
        if (this.level >= LogLevel.DEBUG) {
            this.recordLog('DEBUG', this.context, args);
            this.d(this.getPrefix(), ...args);
        }
    }
    // special helper to make a specially visible log
    static x(...args) {
        if (this.level >= LogLevel.NORMAL) {
            this.recordLog('LOG', this.context, args);
            this.l('XXXXXXX: ', ...args);
        }
    }
    // Backwards compatibility aliases
    static error = Log.err;
    static normal = Log.log;
    /** Get the current log history */
    static getLogHistory() {
        return [...this.logHistory];
    }
    /** Clear the log history */
    static clearLogHistory() {
        this.logHistory = [];
    }
    /** Export log history as JSON string for download */
    static exportLogHistory() {
        // Safe JSON serialization to avoid circular structure errors
        const safeHistory = this.logHistory.map((entry) => ({
            timestamp: entry.time,
            level: entry.lvl,
            context: entry.ctx,
            message: entry.msg,
            args: entry.args.map((arg) => {
                try {
                    // Handle DOM objects
                    if (isDomRelatedObject(arg)) {
                        return formatDomObjectLabel(arg);
                    }
                    if (arg instanceof Error) {
                        return serializeErrorArg(arg);
                    }
                    // Try to serialize each arg safely
                    const r = JSON.stringify(arg);
                    if (r.length > MAX_DATA_LENGTH) {
                        return 'short:' + r.substring(0, MAX_DATA_LENGTH);
                    }
                    return JSON.parse(r);
                }
                catch {
                    // If circular reference or any other error, convert to string representation
                    return String(arg);
                }
            }),
        }));
        return JSON.stringify(safeHistory, null, 2);
    }
    /** Export log history as formatted text for download */
    static exportLogHistoryAsText() {
        return this.logHistory
            .map((entry) => {
            const date = new Date(entry.time).toISOString();
            const context = entry.ctx ? `[${entry.ctx}] ` : '';
            const argsStr = entry.args.length > 0 ? ` ${entry.args.map(String).join(' ')}` : '';
            return `${date} [${entry.lvl}] ${context}${entry.msg}${argsStr}`;
        })
            .join('\n');
    }
    /**
     * Create a new logger instance with a specific context
     * All logs are recorded to history for later export
     * @param context - The context string to prefix logs with
     */
    static withContext(context) {
        const contextPrefix = `[${context}]`;
        // Return wrapper functions that always record logs
        // Note: Using explicit Log.level instead of this.level to ensure correct
        // static property access in test environments where this binding may vary
        return {
            critical: (...args) => {
                Log.recordLog('CRITICAL', context, args);
                console.log(contextPrefix, ...args);
            },
            err: (...args) => {
                if (Log.level >= LogLevel.ERROR) {
                    Log.recordLog('ERROR', context, args);
                    console.error(contextPrefix, ...args);
                }
            },
            log: (...args) => {
                if (Log.level >= LogLevel.NORMAL) {
                    Log.recordLog('LOG', context, args);
                    console.log(contextPrefix, ...args);
                }
            },
            info: (...args) => {
                if (Log.level >= LogLevel.NORMAL) {
                    Log.recordLog('INFO', context, args);
                    console.info(contextPrefix, ...args);
                }
            },
            verbose: (...args) => {
                if (Log.level >= LogLevel.VERBOSE) {
                    Log.recordLog('VERBOSE', context, args);
                    console.log(contextPrefix, ...args);
                }
            },
            debug: (...args) => {
                if (Log.level >= LogLevel.DEBUG) {
                    Log.recordLog('DEBUG', context, args);
                    console.debug(contextPrefix, ...args);
                }
            },
            // Backwards compatibility aliases
            error: (...args) => {
                if (Log.level >= LogLevel.ERROR) {
                    Log.recordLog('ERROR', context, args);
                    console.error(contextPrefix, ...args);
                }
            },
            normal: (...args) => {
                if (Log.level >= LogLevel.NORMAL) {
                    Log.recordLog('LOG', context, args);
                    console.log(contextPrefix, ...args);
                }
            },
            warn: (...args) => {
                if (Log.level >= LogLevel.ERROR) {
                    Log.recordLog('WARN', context, args);
                    console.warn(contextPrefix, ...args);
                }
            },
        };
    }
}
exports.Log = Log;
// Pre-configured logger instances for specific contexts
// All context loggers now record to history
exports.SyncLog = Log.withContext('sync');
exports.OpLog = Log.withContext('ol');
exports.PluginLog = Log.withContext('plugin');
exports.IssueLog = Log.withContext('issue');
exports.DroidLog = Log.withContext('droid');
exports.TaskLog = Log.withContext('task');
//# sourceMappingURL=log.js.map