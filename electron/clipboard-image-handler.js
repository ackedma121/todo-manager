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
exports.initClipboardImageHandlers = void 0;
const electron_1 = require("electron");
const fs_1 = require("fs");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const ipc_events_const_1 = require("./shared-with-frontend/ipc-events.const");
const ipc_handler_wrapper_1 = require("./ipc-handler-wrapper");
const mime_type_mapping_const_1 = require("./shared-with-frontend/mime-type-mapping.const");
const SUPPORTED_IMAGE_EXTENSIONS = [
    '.png',
    '.jpg',
    '.jpeg',
    '.gif',
    '.webp',
    '.svg',
    '.bmp',
];
/**
 * Ensures the clipboard-images directory exists.
 */
const ensureDir = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};
/**
 * Gets the MIME type from file extension.
 */
const getMimeFromExt = (ext) => {
    const extLower = ext.toLowerCase();
    return (mime_type_mapping_const_1.EXTENSION_MIME_TYPES[extLower] || 'image/png');
};
/**
 * Finds the image file by ID (checking various extensions).
 * @electron-only This function is only available in the Electron main process.
 */
const findImageFile = (basePath, imageId) => {
    for (const ext of SUPPORTED_IMAGE_EXTENSIONS) {
        const filePath = path.join(basePath, `${imageId}${ext}`);
        if (fs.existsSync(filePath)) {
            return filePath;
        }
    }
    return null;
};
const initClipboardImageHandlers = () => {
    // Save clipboard image
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_IMAGE_SAVE, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath, fileName, base64Data, }) => {
        ensureDir(basePath);
        const filePath = path.join(basePath, fileName);
        const buffer = Buffer.from(base64Data, 'base64');
        await fs_1.promises.writeFile(filePath, new Uint8Array(buffer));
        return filePath;
    }, { validatePath: true }));
    // Load clipboard image
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_IMAGE_LOAD, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath, imageId }) => {
        const filePath = findImageFile(basePath, imageId);
        if (!filePath) {
            return null;
        }
        const buffer = await fs_1.promises.readFile(filePath);
        const ext = path.extname(filePath);
        const mimeType = getMimeFromExt(ext);
        return {
            base64: buffer.toString('base64'),
            mimeType,
        };
    }, { validatePath: true, errorValue: null }));
    // Delete clipboard image
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_IMAGE_DELETE, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath, imageId }) => {
        const filePath = findImageFile(basePath, imageId);
        if (!filePath) {
            return false;
        }
        await fs_1.promises.unlink(filePath);
        return true;
    }, { validatePath: true, errorValue: false }));
    // List clipboard images
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_IMAGE_LIST, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath }) => {
        if (!fs.existsSync(basePath)) {
            return [];
        }
        const files = await fs_1.promises.readdir(basePath);
        const imageExtensions = new Set(SUPPORTED_IMAGE_EXTENSIONS);
        const images = [];
        for (const file of files) {
            const ext = path.extname(file).toLowerCase();
            if (!imageExtensions.has(ext)) {
                continue;
            }
            const filePath = path.join(basePath, file);
            const stats = await fs_1.promises.stat(filePath);
            const id = path.basename(file, ext);
            images.push({
                id,
                mimeType: getMimeFromExt(ext),
                createdAt: stats.birthtimeMs,
                size: stats.size,
            });
        }
        return images;
    }, { validatePath: true, errorValue: [] }));
    // Get clipboard image file path
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_IMAGE_GET_PATH, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath, imageId }) => {
        return findImageFile(basePath, imageId);
    }, { validatePath: true, errorValue: null }));
    // Copy image file from clipboard to clipboard-images directory
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_COPY_IMAGE_FILE, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath, filePath }) => {
        ensureDir(basePath);
        // Generate unique ID
        const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
        const ext = path.extname(filePath).toLowerCase();
        const destFileName = `${id}${ext}`;
        const destPath = path.join(basePath, destFileName);
        // Copy the file
        await fs_1.promises.copyFile(filePath, destPath);
        // Get file stats
        const stats = await fs_1.promises.stat(destPath);
        const mimeType = getMimeFromExt(ext);
        return {
            id,
            mimeType,
            size: stats.size,
            createdAt: Date.now(),
        };
    }, { validatePath: true, errorValue: null }));
    // Read image directly from clipboard
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_READ_IMAGE, (0, ipc_handler_wrapper_1.createValidatedHandler)(async ({ basePath }) => {
        const image = electron_1.clipboard.readImage();
        if (image.isEmpty()) {
            return null;
        }
        ensureDir(basePath);
        // Generate unique ID
        const id = Date.now().toString(36) + Math.random().toString(36).substring(2);
        const fileName = `${id}.png`;
        const filePath = path.join(basePath, fileName);
        // Save as PNG
        const pngBuffer = image.toPNG();
        await fs_1.promises.writeFile(filePath, new Uint8Array(pngBuffer));
        const stats = await fs_1.promises.stat(filePath);
        return {
            id,
            mimeType: 'image/png',
            size: stats.size,
            createdAt: Date.now(),
        };
    }, { validatePath: true, errorValue: null }));
    electron_1.ipcMain.handle(ipc_events_const_1.IPC.CLIPBOARD_GET_FILE_PATHS, (0, ipc_handler_wrapper_1.createValidatedHandler)(async () => {
        const filePaths = [];
        // Note: Electron's clipboard API on Windows doesn't reliably read file paths
        // when files are copied. clipboard.readImage() is used as fallback.
        // Try reading plain text (sometimes contains file paths)
        const plainText = electron_1.clipboard.readText();
        if (plainText && plainText.startsWith('file://')) {
            const lines = plainText.split('\n');
            for (const line of lines) {
                const trimmed = line.trim();
                if (trimmed.startsWith('file://')) {
                    let filePath = trimmed.substring(7);
                    if (process.platform === 'win32' && filePath.startsWith('/')) {
                        filePath = filePath.substring(1);
                    }
                    filePath = decodeURIComponent(filePath);
                    if (process.platform === 'win32') {
                        filePath = filePath.replace(/\//g, '\\');
                    }
                    filePaths.push(filePath);
                }
            }
        }
        // Filter to only existing image files
        const imageFiles = filePaths.filter((filePath) => {
            if (!fs.existsSync(filePath))
                return false;
            const ext = path.extname(filePath).toLowerCase();
            return SUPPORTED_IMAGE_EXTENSIONS.includes(ext);
        });
        return imageFiles;
    }, { errorValue: [] }));
};
exports.initClipboardImageHandlers = initClipboardImageHandlers;
//# sourceMappingURL=clipboard-image-handler.js.map