"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createValidatedHandler = exports.validatePathInUserData = void 0;
const electron_1 = require("electron");
const path = __importStar(require("path"));
/**
 * Validates if the given path is within the userData directory.
 */
const validatePathInUserData = (basePath) => {
    const userDataPath = electron_1.app.getPath('userData');
    const resolvedBasePath = path.resolve(basePath);
    const resolvedUserDataPath = path.resolve(userDataPath);
    return resolvedBasePath.startsWith(resolvedUserDataPath);
};
exports.validatePathInUserData = validatePathInUserData;
/**
 * Creates a validated IPC handler with consistent error handling and optional path validation.
 */
const createValidatedHandler = (handler, options) => {
    return async (_, args) => {
        try {
            // Add path validation if requested
            if (options?.validatePath && 'basePath' in args) {
                const basePath = args.basePath;
                if (!(0, exports.validatePathInUserData)(basePath)) {
                    throw new Error('Invalid base path');
                }
            }
            return await handler(args);
        }
        catch (error) {
            console.error(`IPC handler error:`, error);
            if (options?.errorValue !== undefined) {
                return options.errorValue;
            }
            throw error;
        }
    };
};
exports.createValidatedHandler = createValidatedHandler;
//# sourceMappingURL=ipc-handler-wrapper.js.map