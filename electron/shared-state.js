"use strict";
/**
 * Shared state module for Electron main process
 * Provides a single source of truth for application-wide flags
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setIsTrayShowCurrentCountdown = exports.getIsTrayShowCurrentCountdown = exports.setIsTrayShowCurrentTask = exports.getIsTrayShowCurrentTask = exports.setIsMinimizeToTray = exports.getIsMinimizeToTray = exports.setIsLocked = exports.getIsLocked = exports.setIsQuiting = exports.getIsQuiting = void 0;
let isQuiting = false;
let isLocked = false;
let isMinimizeToTray = false;
let isTrayShowCurrentTask = false;
let isTrayShowCurrentCountdown = false;
const getIsQuiting = () => isQuiting;
exports.getIsQuiting = getIsQuiting;
const setIsQuiting = (value) => {
    isQuiting = value;
};
exports.setIsQuiting = setIsQuiting;
const getIsLocked = () => isLocked;
exports.getIsLocked = getIsLocked;
const setIsLocked = (value) => {
    isLocked = value;
};
exports.setIsLocked = setIsLocked;
const getIsMinimizeToTray = () => isMinimizeToTray;
exports.getIsMinimizeToTray = getIsMinimizeToTray;
const setIsMinimizeToTray = (value) => {
    isMinimizeToTray = value;
};
exports.setIsMinimizeToTray = setIsMinimizeToTray;
const getIsTrayShowCurrentTask = () => isTrayShowCurrentTask;
exports.getIsTrayShowCurrentTask = getIsTrayShowCurrentTask;
const setIsTrayShowCurrentTask = (value) => {
    isTrayShowCurrentTask = value;
};
exports.setIsTrayShowCurrentTask = setIsTrayShowCurrentTask;
const getIsTrayShowCurrentCountdown = () => isTrayShowCurrentCountdown;
exports.getIsTrayShowCurrentCountdown = getIsTrayShowCurrentCountdown;
const setIsTrayShowCurrentCountdown = (value) => {
    isTrayShowCurrentCountdown = value;
};
exports.setIsTrayShowCurrentCountdown = setIsTrayShowCurrentCountdown;
//# sourceMappingURL=shared-state.js.map