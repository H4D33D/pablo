// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// preload.js: the bridge between the window and main.js.

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pablo', {
    isMac: process.platform === 'darwin',
    run: (name) => ipcRenderer.invoke('run', name),
    onAbout: (callback) => ipcRenderer.on('about', () => callback()),

    // The exhibit: the folder, the timer and the paintings
    getExhibit: () => ipcRenderer.invoke('get-exhibit'),
    onExhibit: (callback) => ipcRenderer.on('exhibit', (event, exhibit) => callback(exhibit)),
    startExhibit: (file) => ipcRenderer.invoke('start-exhibit', file),

    // Changes that are saved in the folder
    saveTimer: (seconds) => ipcRenderer.invoke('save-timer', seconds),
    savePainting: (file, settings) => ipcRenderer.invoke('save-painting', file, settings),
    renamePainting: (file, name) => ipcRenderer.invoke('rename-painting', file, name),
    changeDirectory: (file) => ipcRenderer.invoke('change-directory', file)
})
