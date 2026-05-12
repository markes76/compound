import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";

type AppInfo = {
  version: string;
  platform: NodeJS.Platform;
};

let mainWindow: BrowserWindow | null = null;

function setupIpcHandlers(): void {
  ipcMain.removeHandler("app:get-info");
  ipcMain.handle("app:get-info", (): AppInfo => {
    return {
      version: app.getVersion(),
      platform: process.platform
    };
  });
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 920,
    minHeight: 640,
    title: "Compound",
    backgroundColor: "#f4f7f6",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "../preload/index.cjs")
    }
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.webContents.once("did-finish-load", () => {
    const smokeExitMs = Number(process.env.COMPOUND_SMOKE_EXIT_MS ?? "0");
    if (Number.isFinite(smokeExitMs) && smokeExitMs > 0) {
      setTimeout(() => app.quit(), smokeExitMs);
    }
  });

  void mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(() => {
  setupIpcHandlers();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
