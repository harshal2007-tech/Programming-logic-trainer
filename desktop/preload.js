'use strict';
/**
 * desktop/preload.js — the only bridge between the sandboxed renderer and the
 * Electron main process. It exposes two fixed operations; there is no generic
 * command executor and no Node API in the page.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pltDesktop', Object.freeze({
  getInfo: () => ipcRenderer.invoke('desktop:info'),
  openLogs: () => ipcRenderer.invoke('desktop:open-logs'),
}));
