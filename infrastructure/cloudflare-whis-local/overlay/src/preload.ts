import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  getBackendUrl: () => ipcRenderer.invoke("get-backend-url"),
  setBackendUrl: (url: string) => ipcRenderer.invoke("set-backend-url", url),
  captureScreen: () => ipcRenderer.invoke("capture-screen"),
  openSettings: () => ipcRenderer.invoke("open-settings"),
  onTriggerCapture: (callback: (data: { mode: string }) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, data: { mode: string }) => callback(data);
    ipcRenderer.removeAllListeners("trigger-capture");
    ipcRenderer.on("trigger-capture", handler);
    return () => ipcRenderer.removeListener("trigger-capture", handler);
  },
  onSetMode: (callback: (mode: string) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, mode: string) => callback(mode);
    ipcRenderer.removeAllListeners("set-mode");
    ipcRenderer.on("set-mode", handler);
    return () => ipcRenderer.removeListener("set-mode", handler);
  },
  storeGet: (key: string) => ipcRenderer.invoke("store-get", key),
  storeSet: (key: string, value: any) => ipcRenderer.invoke("store-set", key, value),
  storeDelete: (key: string) => ipcRenderer.invoke("store-delete", key),
  storeHas: (key: string) => ipcRenderer.invoke("store-has", key),
  onVisibilityChanged: (callback: (visible: boolean) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, visible: boolean) => callback(visible);
    ipcRenderer.removeAllListeners("visibility-changed");
    ipcRenderer.on("visibility-changed", handler);
    return () => ipcRenderer.removeListener("visibility-changed", handler);
  },
  typeAnswer: (text: string) => ipcRenderer.invoke("type-answer", text),
});
