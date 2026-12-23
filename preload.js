// Mini Todo — güvenli köprü (contextBridge)
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('miniTodo', {
  isDesktop: true,
  load: () => ipcRenderer.invoke('todos:load'),
  save: (list) => ipcRenderer.invoke('todos:save', list),
  testNotification: () => ipcRenderer.invoke('notify:test'),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  info: () => ipcRenderer.invoke('app:info'),
  onChanged: (cb) => ipcRenderer.on('todos:changed', (_e, list) => cb(list)),
  onFocus: (cb) => ipcRenderer.on('todos:focus', (_e, id) => cb(id)),
  onNew: (cb) => ipcRenderer.on('todos:new', () => cb())
});
