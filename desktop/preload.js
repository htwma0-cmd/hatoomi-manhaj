const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hatoomiDesktop', {
  isDesktop: true,
  version: '1.0.0',
  retry: () => ipcRenderer.send('hatoomi:retry'),
  notify: (payload) => {
    try { ipcRenderer.send('hatoomi:notify', payload); } catch (e) {}
  },
});
