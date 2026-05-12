import { contextBridge, ipcRenderer } from "electron";

export type CompoundAppInfo = {
  version: string;
  platform: NodeJS.Platform;
};

export type CompoundBridge = {
  getAppInfo: () => Promise<CompoundAppInfo>;
};

const bridge: CompoundBridge = {
  getAppInfo: () => ipcRenderer.invoke("app:get-info") as Promise<CompoundAppInfo>
};

contextBridge.exposeInMainWorld("compound", bridge);
