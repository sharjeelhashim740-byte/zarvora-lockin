// The only bridge between the Lockin screens and the desktop app. Runs sandboxed.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lockinNative', {
  platform: process.platform,
  signIn: () => ipcRenderer.invoke('lockin:sign-in'),
  onSignedIn: (callback) => {
    ipcRenderer.on('lockin:signed-in', () => callback());
  },
  openExternal: (url) => ipcRenderer.send('lockin:open-external', String(url)),
});
