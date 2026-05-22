// electron/preload.ts
var import_electron = require("electron");

// electron/shared-with-frontend/get-dist-channel.ts
var getDistChannel = () => {
  const p = process;
  switch (process.platform) {
    case "win32":
      if (process.env.PORTABLE_EXECUTABLE_DIR) {
        return "win-portable";
      }
      return p.windowsStore ? "win-store" : "win-nsis";
    case "darwin":
      return p.mas ? "mac-store" : "mac-dmg";
    case "linux":
      if (process.env.APPIMAGE) {
        return "linux-appimage";
      }
      if (process.env.SNAP) {
        return "linux-snap";
      }
      if (process.env.FLATPAK_ID) {
        return "linux-flatpak";
      }
      return "linux-native";
    default:
      return null;
  }
};

// electron/preload.ts
var _send = (channel, ...args) => import_electron.ipcRenderer.send(channel, ...args);
var _invoke = (channel, ...args) => import_electron.ipcRenderer.invoke(channel, ...args);
var isGnomeDesktop = () => {
  if (process.platform !== "linux") {
    return false;
  }
  const desktopValues = [
    process.env.XDG_CURRENT_DESKTOP,
    process.env.XDG_SESSION_DESKTOP,
    process.env.DESKTOP_SESSION,
    process.env.GNOME_SHELL_SESSION_MODE
  ].filter((value) => !!value).map((value) => value.toLowerCase());
  return desktopValues.some(
    (value) => value.includes("gnome") || value.includes("ubuntu")
  );
};
var ea = {
  on: (channel, listener) => {
    import_electron.ipcRenderer.on(channel, listener);
  },
  // SYNC
  // ----
  getDistChannel: () => getDistChannel(),
  // INVOKE
  // ------
  getUserDataPath: () => _invoke("GET_PATH", "userData"),
  getBackupPath: () => _invoke("GET_BACKUP_PATH"),
  checkBackupAvailable: () => _invoke("BACKUP_IS_AVAILABLE"),
  loadBackupData: (backupPath) => _invoke("BACKUP_LOAD_DATA", backupPath),
  fileSyncSave: (filePath) => _invoke("FILE_SYNC_SAVE", filePath),
  fileSyncLoad: (filePath) => _invoke("FILE_SYNC_LOAD", filePath),
  fileSyncRemove: (filePath) => _invoke("FILE_SYNC_REMOVE", filePath),
  fileSyncListFiles: (args) => _invoke("FILE_SYNC_LIST_FILES", args),
  checkDirExists: (dirPath) => _invoke("CHECK_DIR_EXISTS", dirPath),
  pickDirectory: () => _invoke("PICK_DIRECTORY"),
  showOpenDialog: (options) => _invoke("SHOW_OPEN_DIALOG", options),
  toFileUrl: (filePath) => import_electron.ipcRenderer.invoke("TO_FILE_URL" /* TO_FILE_URL */, filePath),
  readLocalImageAsDataUrl: (filePathOrUrl) => _invoke("READ_LOCAL_IMAGE_AS_DATA_URL", filePathOrUrl),
  // STANDARD
  // --------
  setZoomFactor: (zoomFactor) => {
    import_electron.webFrame.setZoomFactor(zoomFactor);
  },
  getZoomFactor: () => import_electron.webFrame.getZoomFactor(),
  isLinux: () => process.platform === "linux",
  isGnomeDesktop,
  isMacOS: () => process.platform === "darwin",
  isAppleSilicon: () => process.platform === "darwin" && process.arch === "arm64",
  isSnap: () => process && process.env && !!process.env.SNAP,
  isFlatpak: () => process && process.env && !!process.env.FLATPAK_ID,
  // CLIPBOARD IMAGES
  // ----------------
  saveClipboardImage: (basePath, fileName, base64Data, mimeType) => _invoke("CLIPBOARD_IMAGE_SAVE", {
    basePath,
    fileName,
    base64Data,
    mimeType
  }),
  loadClipboardImage: (basePath, imageId) => _invoke("CLIPBOARD_IMAGE_LOAD", { basePath, imageId }),
  deleteClipboardImage: (basePath, imageId) => _invoke("CLIPBOARD_IMAGE_DELETE", { basePath, imageId }),
  listClipboardImages: (basePath) => _invoke("CLIPBOARD_IMAGE_LIST", { basePath }),
  getClipboardImagePath: (basePath, imageId) => _invoke("CLIPBOARD_IMAGE_GET_PATH", { basePath, imageId }),
  getClipboardFilePaths: () => _invoke("CLIPBOARD_GET_FILE_PATHS"),
  copyClipboardImageFile: (basePath, filePath) => _invoke("CLIPBOARD_COPY_IMAGE_FILE", {
    basePath,
    filePath
  }),
  readClipboardImage: (basePath) => _invoke("CLIPBOARD_READ_IMAGE", { basePath }),
  getPathForFile: (file) => {
    try {
      return import_electron.webUtils.getPathForFile(file);
    } catch (error) {
      console.error("[CLIPBOARD] Error getting path for file:", error);
      return null;
    }
  },
  // SEND
  // ----
  relaunch: () => _send("RELAUNCH"),
  exit: () => _send("EXIT"),
  flashFrame: () => _send("FLASH_FRAME"),
  showOrFocus: () => _send("SHOW_OR_FOCUS"),
  lockScreen: () => _send("LOCK_SCREEN"),
  shutdownNow: () => _send("SHUTDOWN_NOW"),
  reloadMainWin: () => _send("RELOAD_MAIN_WIN"),
  openDevTools: () => _send("OPEN_DEV_TOOLS"),
  showEmojiPanel: () => _send("SHOW_EMOJI_PANEL"),
  informAboutAppReady: () => _send("APP_READY"),
  openPath: (path) => _send("OPEN_PATH", path),
  openExternalUrl: (url) => _send("OPEN_EXTERNAL", url),
  saveFileDialog: (filename, data) => _invoke("SAVE_FILE_DIALOG", { filename, data }),
  shareNative: (payload) => _invoke("SHARE_NATIVE", payload),
  scheduleRegisterBeforeClose: (id) => _send("REGISTER_BEFORE_CLOSE", { id }),
  unscheduleRegisterBeforeClose: (id) => _send("UNREGISTER_BEFORE_CLOSE", { id }),
  setDoneRegisterBeforeClose: (id) => _send("BEFORE_CLOSE_DONE", { id }),
  setProgressBar: (args) => _send("SET_PROGRESS_BAR", args),
  sendAppSettingsToElectron: (globalCfg) => _send("TRANSFER_SETTINGS_TO_ELECTRON", globalCfg),
  sendSettingsUpdate: (globalCfg) => _send("UPDATE_SETTINGS", globalCfg),
  updateTaskWidgetSettings: (cfg) => _send("UPDATE_TASK_WIDGET_SETTINGS", cfg),
  updateTitleBarDarkMode: (isDarkMode) => _send("UPDATE_TITLE_BAR_DARK_MODE", isDarkMode),
  registerGlobalShortcuts: (keyboardCfg) => _send("REGISTER_GLOBAL_SHORTCUTS", keyboardCfg),
  showFullScreenBlocker: (args) => _send("FULL_SCREEN_BLOCKER", args),
  makeJiraRequest: (args) => _send("JIRA_MAKE_REQUEST_EVENT", args),
  jiraSetupImgHeaders: (args) => _send("JIRA_SETUP_IMG_HEADERS", args),
  backupAppData: (appData) => _send("BACKUP", appData),
  updateCurrentTask: (task, isPomodoroEnabled, currentPomodoroSessionTime, isFocusModeEnabled, currentFocusSessionTime, focusModeMode) => _send(
    "CURRENT_TASK_UPDATED",
    task,
    isPomodoroEnabled,
    currentPomodoroSessionTime,
    isFocusModeEnabled,
    currentFocusSessionTime,
    focusModeMode
  ),
  exec: (command) => _send("EXEC", command),
  updateTodayTasks: (tasks) => _send("TODAY_TASKS_UPDATED", tasks),
  onSwitchTask: (listener) => {
    import_electron.ipcRenderer.on("SWITCH_TASK", (_, taskId) => listener(taskId));
  },
  // Plugin API
  pluginExecNodeScript: (pluginId, manifest, request) => _invoke(
    "PLUGIN_EXEC_NODE_SCRIPT",
    pluginId,
    manifest,
    request
  ),
  // Plugin OAuth
  pluginOAuthPrepare: () => _invoke("PLUGIN_OAUTH_PREPARE"),
  pluginOAuthStart: (url) => _send("PLUGIN_OAUTH_START", { url }),
  onPluginOAuthCb: (listener) => {
    import_electron.ipcRenderer.on(
      "PLUGIN_OAUTH_CB" /* PLUGIN_OAUTH_CB */,
      (_, data) => listener(data)
    );
  },
  onLocalRestApiRequest: (listener) => {
    import_electron.ipcRenderer.on(
      "LOCAL_REST_API_REQUEST" /* LOCAL_REST_API_REQUEST */,
      (_event, payload) => listener(payload)
    );
  },
  sendLocalRestApiResponse: (payload) => _send("LOCAL_REST_API_RESPONSE" /* LOCAL_REST_API_RESPONSE */, payload)
};
import_electron.contextBridge.exposeInMainWorld("ea", ea);
