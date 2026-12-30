// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// main.js: the app itself. Opens the windows and answers what they ask for.

const { app, BrowserWindow, dialog, ipcMain, Menu, powerSaveBlocker, screen, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const {
  IMAGE_TYPES, DEFAULT_TIMER,
  readExhibit, saveTimer, savePainting, renamePainting, addPainting, changeDirectory
} = require('./folder.js');

const isMac = process.platform === 'darwin';

let gallery = null; // the main window
let exhibit = null; // the full screen window
let start = null;   // the painting the exhibit starts from
let folder = null;  // the Pablo folder
let watcher = null; // notices when the folder changes

// ---------- Windows ----------

function openGallery() {
  gallery = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 820,
    minHeight: 520,
    backgroundColor: '#000000',
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 16, y: 17 },
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  gallery.setMenuBarVisibility(false); // Windows and Linux draw their own menus
  gallery.loadFile('dist/index.html');
  gallery.on('closed', () => { gallery = null; });
}

// Opens the full screen window, on whatever screen the app is on.
function openExhibit() {
  if (exhibit) {
    exhibit.reload();
    return;
  }

  const { bounds } = screen.getDisplayMatching(gallery.getBounds());

  exhibit = new BrowserWindow({
    ...bounds,
    fullscreen: true,
    frame: false,
    backgroundColor: '#000000',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  exhibit.loadFile('dist/index.html', { hash: 'exhibit' });

  // Keep the screen awake until the exhibit closes.
  const awake = powerSaveBlocker.start('prevent-display-sleep');
  exhibit.on('closed', () => {
    powerSaveBlocker.stop(awake);
    exhibit = null;
  });
}

// ---------- The Pablo folder ----------

// Remembers which folder was picked, so Pablo opens with it next time.
const settingsFile = path.join(app.getPath('userData'), 'settings.json');

function loadFolder() {
  try {
    useFolder(JSON.parse(fs.readFileSync(settingsFile, 'utf8')).folder);
  } catch {
    useFolder(null); // nothing saved yet
  }
}

// Switches to a folder and watches it, so paintings added or removed show up on their own.
function useFolder(newFolder) {
  folder = newFolder;
  if (watcher) watcher.close();
  watcher = null;
  if (!folder) return;
  try {
    let wait = null;
    watcher = fs.watch(folder, () => {
      clearTimeout(wait);
      wait = setTimeout(update, 300);
    });
    watcher.on('error', update);
  } catch {
    // The folder is missing, such as a USB drive that isn't plugged in
  }
}

function saveFolder(newFolder) {
  fs.writeFileSync(settingsFile, JSON.stringify({ folder: newFolder }, null, 2));
  useFolder(newFolder);
  update();
}

// Everything the windows show. No folder, or a missing one, gives an empty exhibit.
function currentExhibit() {
  try {
    return { ...readExhibit(folder), start };
  } catch {
    return { folder: null, timer: DEFAULT_TIMER, paintings: [], start };
  }
}

// Tells both windows that something changed.
function update() {
  for (const window of [gallery, exhibit]) {
    if (window) window.webContents.send('exhibit', currentExhibit());
  }
}

// Makes a new Pablo folder wherever the person picks.
async function newFolder() {
  const result = await dialog.showSaveDialog({
    title: 'New Pablo Folder',
    buttonLabel: 'Create',
    defaultPath: path.join(app.getPath('pictures'), 'Pablo')
  });
  if (result.canceled) return;
  fs.mkdirSync(result.filePath, { recursive: true });
  saveFolder(result.filePath);
}

async function setFolder() {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] });
  if (!result.canceled) saveFolder(result.filePaths[0]);
}

// Empties the gallery. The folder and its paintings are never deleted.
function clearFolder() {
  saveFolder(null);
}

function pickImages(properties) {
  const extensions = IMAGE_TYPES.map(type => type.slice(1));
  return dialog.showOpenDialog({ properties, filters: [{ name: 'Paintings', extensions }] });
}

// Copies paintings into the Pablo folder.
async function addPaintings() {
  if (!folder) await newFolder();
  if (!folder) return;
  const result = await pickImages(['openFile', 'multiSelections']);
  const problems = [];
  for (const source of result.filePaths) {
    try {
      addPainting(folder, source);
    } catch (error) {
      problems.push(error.message);
    }
  }
  update();
  if (problems.length > 0) dialog.showErrorBox('Some paintings weren’t added', problems.join('\n'));
}

// ---------- Menus ----------

// Tells the main window to open About.
function showAbout() {
  if (gallery) gallery.webContents.send('about');
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{
      label: 'Pablo',
      submenu: [
        { label: 'About Pablo', click: showAbout },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
    {
      label: 'File',
      submenu: [
        { label: 'New Folder…', accelerator: 'CmdOrCtrl+N', click: newFolder },
        { label: 'Set Folder…', accelerator: 'CmdOrCtrl+O', click: setFolder },
        { label: 'Add Paintings…', click: addPaintings },
        { label: 'Clear Folder', click: clearFolder },
        { type: 'separator' },
        { role: 'close' }
      ]
    },
    { role: 'editMenu' },
    { role: 'windowMenu' },
    { role: 'help', submenu: [{ label: 'About Pablo', click: showAbout }] }
  ]));
}

// ---------- What the windows can ask for ----------

// Buttons, and the menus and window buttons in the Windows and Linux top bar.
const actions = {
  'new-folder': newFolder,
  'set-folder': setFolder,
  'add-paintings': addPaintings,
  'clear-folder': clearFolder,
  'cut': () => gallery.webContents.cut(),
  'copy': () => gallery.webContents.copy(),
  'paste': () => gallery.webContents.paste(),
  'select-all': () => gallery.webContents.selectAll(),
  'about': showAbout,
  'github': () => shell.openExternal('https://github.com/H4D33D/pablo'),
  'minimize': () => gallery.minimize(),
  'maximize': () => (gallery.isMaximized() ? gallery.unmaximize() : gallery.maximize()),
  'close': () => gallery.close()
};
ipcMain.handle('run', (event, name) => actions[name]());

ipcMain.handle('get-exhibit', currentExhibit);

ipcMain.handle('start-exhibit', (event, file) => {
  start = file;
  openExhibit();
});

// Makes a change to the folder, then sends back the painting's file name, or what went wrong.
function handleChange(name, change) {
  ipcMain.handle(name, async (event, ...details) => {
    try {
      return { file: await change(...details) };
    } catch (error) {
      const locked = ['EACCES', 'EPERM', 'EROFS'].includes(error.code);
      return { error: locked ? 'Pablo isn’t allowed to save in this folder.' : error.message };
    } finally {
      update();
    }
  });
}

handleChange('save-timer', seconds => saveTimer(folder, seconds));
handleChange('save-painting', (file, settings) => savePainting(folder, file, settings));
handleChange('rename-painting', (file, name) => renamePainting(folder, file, name));
handleChange('change-directory', async file => {
  const result = await pickImages(['openFile']);
  return result.canceled ? file : changeDirectory(folder, file, result.filePaths[0]);
});

app.whenReady().then(() => {
  buildMenu();
  loadFolder();
  openGallery();
});
app.on('window-all-closed', () => app.quit());
