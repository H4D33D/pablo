// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// main.js: the app itself. Opens the window.

const { app, BrowserWindow } = require('electron');

function openGallery() {
  const gallery = new BrowserWindow({
    width: 1440,
    height: 900,
    backgroundColor: '#000000',
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 16, y: 17 }
  });
  gallery.loadFile('dist/index.html');
}

app.whenReady().then(openGallery);
app.on('window-all-closed', () => app.quit());