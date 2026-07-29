import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  getBackendUrl: () => ipcRenderer.invoke("get-backend-url"),
  setBackendUrl: (url: string) => ipcRenderer.invoke("set-backend-url", url),
  openSettings: () => ipcRenderer.invoke("open-settings"),
  storeGet: (key: string) => ipcRenderer.invoke("store-get", key),
  storeSet: (key: string, value: any) => ipcRenderer.invoke("store-set", key, value),
  storeDelete: (key: string) => ipcRenderer.invoke("store-delete", key),
  storeHas: (key: string) => ipcRenderer.invoke("store-has", key),
  typeAnswer: (text: string) => ipcRenderer.invoke("type-answer", text),
});
