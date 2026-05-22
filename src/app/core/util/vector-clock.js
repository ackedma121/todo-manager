"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.limitVectorClockSize = exports.vectorClockPruned$ = exports.hasVectorClockChanges = exports.vectorClockToString = exports.mergeVectorClocks = exports.incrementVectorClock = exports.compareVectorClocks = exports.sanitizeVectorClock = exports.isValidVectorClock = exports.isVectorClockEmpty = exports.initializeVectorClock = exports.VectorClockComparison = void 0;
const log_1 = require("../log");
const shared_schema_1 = require("@sp/shared-schema");
const operation_log_const_1 = require("../../op-log/core/operation-log.const");
const rxjs_1 = require("rxjs");
/**
 * Result of comparing two vector clocks.
 * Uses enum for client-side ergonomics, values match shared string literals.
 */
var VectorClockComparison;
(function (VectorClockComparison) {
    VectorClockComparison["EQUAL"] = "EQUAL";
    VectorClockComparison["LESS_THAN"] = "LESS_THAN";
    VectorClockComparison["GREATER_THAN"] = "GREATER_THAN";
    VectorClockComparison["CONCURRENT"] = "CONCURRENT";
})(VectorClockComparison || (exports.VectorClockComparison = VectorClockComparison = {}));
/**
 * Initialize a new vector clock for a client
 * @param clientId The client's unique identifier
 * @param initialValue Optional initial value (defaults to 0)
 * @returns A new vector clock
 */
const initializeVectorClock = (clientId, initialValue = 0) => {
    return { [clientId]: initialValue };
};
exports.initializeVectorClock = initializeVectorClock;
/**
 * Check if a vector clock is empty or uninitialized
 * @param clock The vector clock to check
 * @returns True if the clock is null, undefined, or has no entries
 */
const isVectorClockEmpty = (clock) => {
    return !clock || Object.keys(clock).length === 0;
};
exports.isVectorClockEmpty = isVectorClockEmpty;
/**
 * Validates that a value is a valid VectorClock
 * @param clock The value to validate
 * @returns True if valid vector clock structure
 */
const isValidVectorClock = (clock) => {
    if (!clock || typeof clock !== 'object')
        return false;
    // Check it's not an array or other non-plain object
    if (Array.isArray(clock) || clock.constructor !== Object)
        return false;
    // Validate all entries
    return Object.entries(clock).every(([key, value]) => {
        // Client ID must be non-empty string
        if (typeof key !== 'string' || key.length === 0)
            return false;
        // Value must be a non-negative integer (matches server-side validation)
        if (typeof value !== 'number' || !Number.isInteger(value))
            return false;
        // Value must be non-negative and within safe range
        if (value < 0 || value > Number.MAX_SAFE_INTEGER)
            return false;
        return true;
    });
};
exports.isValidVectorClock = isValidVectorClock;
/**
 * Sanitizes a vector clock, removing invalid entries
 * @param clock The vector clock to sanitize
 * @returns A valid vector clock with invalid entries removed
 */
const sanitizeVectorClock = (clock) => {
    if (!clock || typeof clock !== 'object' || Array.isArray(clock))
        return {};
    const sanitized = {};
    try {
        for (const [key, value] of Object.entries(clock)) {
            if (typeof key === 'string' &&
                key.length > 0 &&
                typeof value === 'number' &&
                Number.isInteger(value) &&
                value >= 0 &&
                value <= Number.MAX_SAFE_INTEGER) {
                sanitized[key] = value;
            }
        }
    }
    catch (e) {
        log_1.OpLog.error('Error sanitizing vector clock', e);
        return {};
    }
    return sanitized;
};
exports.sanitizeVectorClock = sanitizeVectorClock;
/**
 * Compare two vector clocks to determine their relationship.
 *
 * Uses the shared implementation from @sp/shared-schema to ensure
 * client and server produce identical results. This wrapper adds
 * null/undefined handling for client-side convenience.
 *
 * @param a First vector clock
 * @param b Second vector clock
 * @returns The comparison result
 */
const compareVectorClocks = (a, b) => {
    // Coerce null/undefined to {} and delegate to shared implementation.
    // This ensures parity: shared treats missing keys as 0, so {} and {a:0} are EQUAL.
    const result = (0, shared_schema_1.compareVectorClocks)(a ?? {}, b ?? {});
    return result;
};
exports.compareVectorClocks = compareVectorClocks;
/**
 * Increment a client's component in the vector clock
 * Creates a new vector clock with the incremented value
 *
 * @param clock The current vector clock
 * @param clientId The client ID to increment
 * @returns A new vector clock with the incremented value
 */
const incrementVectorClock = (clock, clientId) => {
    if (!clientId ||
        typeof clientId !== 'string' ||
        clientId.length < operation_log_const_1.MIN_CLIENT_ID_LENGTH) {
        log_1.OpLog.critical('incrementVectorClock: Invalid clientId', {
            clientId,
            type: typeof clientId,
            length: clientId?.length,
            stackTrace: new Error().stack,
        });
        throw new Error(`Invalid clientId for vector clock increment: ${clientId}`);
    }
    const newClock = { ...(clock || {}) };
    const currentValue = newClock[clientId] ?? 0;
    // Log for debugging
    log_1.OpLog.verbose('incrementVectorClock', {
        clientId,
        currentValue,
        allClients: Object.keys(newClock),
    });
    // Handle overflow - throw error instead of silently resetting
    // Resetting to 1 would break causality (new ops appear older than previous ops)
    // User must do a SYNC_IMPORT to properly reset clocks across all clients
    if (currentValue >= Number.MAX_SAFE_INTEGER - 1000) {
        log_1.OpLog.critical('Vector clock component overflow detected', {
            clientId,
            currentValue,
        });
        throw new Error('Vector clock overflow detected. A full sync reset (SYNC_IMPORT) is required. ' +
            'This is extremely rare and indicates very long-term usage.');
    }
    newClock[clientId] = currentValue + 1;
    return newClock;
};
exports.incrementVectorClock = incrementVectorClock;
/**
 * Merge two vector clocks by taking the maximum value for each component.
 *
 * Uses the shared implementation from @sp/shared-schema to ensure
 * client and server produce identical results. This wrapper adds
 * null/undefined handling for client-side convenience.
 *
 * @param a First vector clock
 * @param b Second vector clock
 * @returns A new merged vector clock
 */
const mergeVectorClocks = (a, b) => {
    // Handle null/undefined cases (shared implementation requires non-null)
    if ((0, exports.isVectorClockEmpty)(a))
        return { ...(b || {}) };
    if ((0, exports.isVectorClockEmpty)(b))
        return { ...(a || {}) };
    // Delegate to shared implementation
    return (0, shared_schema_1.mergeVectorClocks)(a, b);
};
exports.mergeVectorClocks = mergeVectorClocks;
/**
 * Get a human-readable string representation of a vector clock
 * Useful for debugging and logging
 *
 * @param clock The vector clock
 * @returns A string representation
 */
const vectorClockToString = (clock) => {
    if ((0, exports.isVectorClockEmpty)(clock)) {
        return '{}';
    }
    const entries = Object.entries(clock)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, val]) => `${id}:${val}`);
    return `{${entries.join(', ')}}`;
};
exports.vectorClockToString = vectorClockToString;
/**
 * Check if a vector clock has changes compared to a reference clock
 * Used to determine if local changes exist
 *
 * @param current The current vector clock
 * @param reference The reference vector clock (e.g., last synced)
 * @returns True if current has any components greater than reference OR if reference has clients missing from current
 */
const hasVectorClockChanges = (current, reference) => {
    if ((0, exports.isVectorClockEmpty)(current)) {
        // If current is empty but reference has values, that's a change (reset/corruption)
        return !(0, exports.isVectorClockEmpty)(reference);
    }
    if ((0, exports.isVectorClockEmpty)(reference)) {
        return !(0, exports.isVectorClockEmpty)(current);
    }
    // Check if any component in current is greater than in reference
    for (const [clientId, currentVal] of Object.entries(current)) {
        const refVal = reference[clientId] ?? 0;
        if (currentVal > refVal) {
            return true;
        }
    }
    // Check if reference has any clients missing from current.
    // This detects when a client's entry has been removed/corrupted.
    for (const [clientId, refVal] of Object.entries(reference)) {
        if (refVal > 0 && !(clientId in current)) {
            log_1.OpLog.warn('Vector clock change detected: client missing from current', {
                clientId,
                refValue: refVal,
                currentClock: (0, exports.vectorClockToString)(current),
                referenceClock: (0, exports.vectorClockToString)(reference),
            });
            return true;
        }
    }
    return false;
};
exports.hasVectorClockChanges = hasVectorClockChanges;
/**
 * Emits when vector clock pruning occurs.
 * Subscribe to this to notify the user about the pruning event.
 */
exports.vectorClockPruned$ = new rxjs_1.Subject();
/**
 * Limits the size of a vector clock by keeping only the most active clients.
 * Wraps the shared implementation from @sp/shared-schema with client-side logging.
 *
 * @param clock The vector clock to limit
 * @param currentClientId The current client's ID (always preserved)
 * @returns A vector clock with at most MAX_VECTOR_CLOCK_SIZE entries
 */
const limitVectorClockSize = (clock, currentClientId) => {
    const entries = Object.entries(clock);
    if (entries.length <= shared_schema_1.MAX_VECTOR_CLOCK_SIZE) {
        return clock;
    }
    log_1.OpLog.info('Vector clock pruning triggered', {
        originalSize: entries.length,
        maxSize: shared_schema_1.MAX_VECTOR_CLOCK_SIZE,
        currentClientId,
        pruned: entries.length - shared_schema_1.MAX_VECTOR_CLOCK_SIZE,
    });
    exports.vectorClockPruned$.next({
        originalSize: entries.length,
        maxSize: shared_schema_1.MAX_VECTOR_CLOCK_SIZE,
    });
    return (0, shared_schema_1.limitVectorClockSize)(clock, [currentClientId]);
};
exports.limitVectorClockSize = limitVectorClockSize;
//# sourceMappingURL=vector-clock.js.map