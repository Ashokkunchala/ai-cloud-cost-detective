import { app, BrowserWindow, globalShortcut, ipcMain, screen, session } from "electron";
import * as path from "path";
import Store from "electron-store";

let mainWindow: BrowserWindow | null = null;
let settingsWindow: BrowserWindow | null = null;
let isVisible = true;
let aiBackendUrl = process.env.AI_BACKEND_URL || "https://whis-local-ai.ashokkunchla.workers.dev";

const store = new Store();

app.commandLine.appendSwitch("enable-features", "SpeechRecognition");

ipcMain.handle("store-get", (_, key) => store.get(key));
ipcMain.handle("store-set", (_, key, value) => {
  store.set(key, value);
  return true;
});
ipcMain.handle("store-delete", (_, key) => {
  store.delete(key);
  return true;
});
ipcMain.handle("store-has", (_, key) => store.has(key));

app.setName("Windows Audio Service");

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.size;

  mainWindow = new BrowserWindow({
    width: 480,
    height: 640,
    minWidth: 380,
    minHeight: 500,
    frame: true,
    transparent: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    resizable: true,
    hasShadow: true,
    backgroundColor: "#1a1a2e",
    title: "Windows Audio Service",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "..", "src", "overlay.html"));

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 500,
    height: 480,
    resizable: false,
    title: "Settings",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, "..", "src", "settings.html"));
  settingsWindow.setMenuBarVisibility(false);

  settingsWindow.once("ready-to-show", () => {
    settingsWindow?.show();
  });

  settingsWindow.on("closed", () => {
    settingsWindow = null;
  });
}

function toggleVisibility() {
  if (!mainWindow) return;
  isVisible = !isVisible;
  if (isVisible) {
    mainWindow.show();
  } else {
    mainWindow.hide();
  }
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === "media") {
      callback(true);
    } else {
      callback(false);
    }
  });

  createWindow();

  globalShortcut.register("Escape", toggleVisibility);
  globalShortcut.register("CommandOrControl+Shift+S", toggleVisibility);
});

app.on("window-all-closed", () => {
  globalShortcut.unregisterAll();
  app.quit();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

ipcMain.handle("get-backend-url", () => aiBackendUrl);

ipcMain.handle("set-backend-url", (_event, url: string) => {
  aiBackendUrl = url;
  return true;
});

ipcMain.handle("open-settings", () => {
  createSettingsWindow();
});

ipcMain.handle("type-answer", async (_event, text: string) => {
  try {
    const robotjs = require("@jitsi/robotjs");
    robotjs.typeStringDelayed(text, 10);
    return { success: true };
  } catch (e: any) {
    console.error("Failed to type answer:", e);
    return { success: false, error: e.message };
  }
});
