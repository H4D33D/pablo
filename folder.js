// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// folder.js: everything about the Pablo folder, which holds the paintings and pablo.txt.
//
// pablo.txt looks like this. Paintings that use the defaults are not listed:
//
//   timer: 60
//
//   starry-night.jpg
//     display: fill
//     timer: 120

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
const DISPLAYS = ['fit', 'fill', 'stretch'];
const DEFAULT_TIMER = 60;
const MAX_TIMER = 99999; // seconds, a little over a day

const isImage = file => IMAGE_TYPES.includes(path.extname(file).toLowerCase());
const isTimer = value => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= MAX_TIMER;
const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();

// ---------- pablo.txt ----------

// Reads pablo.txt into { timer, paintings }. No file yet means all defaults.
function readSettings(folder) {
  const settings = { timer: DEFAULT_TIMER, paintings: new Map() };
  const file = path.join(folder, 'pablo.txt');
  if (!fs.existsSync(file)) return settings;

  let painting = null; // the painting the indented lines belong to
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (line.trim() === '') continue;
    const indented = /^\s/.test(line);
    const [, key, value] = line.trim().match(/^(\w+):\s*(.*)$/) || [];

    if (!indented && isImage(line.trim())) {
      painting = {};
      settings.paintings.set(line.trim(), painting);
    } else if (key === 'timer' && isTimer(value)) {
      if (indented && painting) painting.timer = Number(value);
      if (!indented) settings.timer = Number(value);
    } else if (key === 'display' && indented && painting && DISPLAYS.includes(value)) {
      painting.display = value;
    } else if (!indented) {
      painting = null; // not a painting, so skip the lines under it
    }
  }
  return settings;
}

function writeSettings(folder, { timer, paintings }) {
  const lines = [`timer: ${timer}`];
  for (const [file, { display, timer }] of paintings) {
    const changes = [];
    if (display && display !== 'fit') changes.push(`  display: ${display}`);
    if (timer) changes.push(`  timer: ${timer}`);
    if (changes.length > 0) lines.push('', file, ...changes);
  }
  fs.writeFileSync(path.join(folder, 'pablo.txt'), lines.join('\n') + '\n');
}

// ---------- Reading the exhibit ----------

// Finds every image in the folder, in name order, with its settings.
// A painting listed in pablo.txt whose file is gone is marked as missing.
function readExhibit(folder) {
  const settings = readSettings(folder);
  const files = fs.readdirSync(folder).filter(file => !file.startsWith('.') && isImage(file));
  const missing = [...settings.paintings.keys()].filter(file => !files.includes(file));

  const paintings = [...files, ...missing]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map(file => ({
      file,
      name: path.parse(file).name,
      directory: path.join(folder, file),
      url: pathToFileURL(path.join(folder, file)).href,
      missing: missing.includes(file),
      display: settings.paintings.get(file)?.display || 'fit',
      timer: settings.paintings.get(file)?.timer || null
    }));
  return { folder, timer: settings.timer, paintings };
}

// ---------- Changing things ----------

function saveTimer(folder, timer) {
  writeSettings(folder, { ...readSettings(folder), timer });
}

function savePainting(folder, file, { display, timer }) {
  const settings = readSettings(folder);
  settings.paintings.set(file, { display, timer });
  writeSettings(folder, settings);
}

// Gives one painting's settings to another file.
function moveSettings(folder, from, to) {
  const settings = readSettings(folder);
  if (from === to || !settings.paintings.has(from)) return;
  settings.paintings.set(to, settings.paintings.get(from));
  settings.paintings.delete(from);
  writeSettings(folder, settings);
}

// Renames the painting's file. The ending (like .jpg) stays the same.
function renamePainting(folder, file, name) {
  const newFile = name.trim() + path.extname(file);
  if (newFile === file) return file;
  if (!name.trim() || /[\\/:*?"<>|]/.test(name) || name.trim().startsWith('.')) {
    throw new Error('That name can’t be used for a file.');
  }
  if (!sameName(newFile, file) && fs.existsSync(path.join(folder, newFile))) {
    throw new Error(`There is already a painting named ${newFile}.`);
  }
  fs.renameSync(path.join(folder, file), path.join(folder, newFile));
  moveSettings(folder, file, newFile);
  return newFile;
}

// Copies an image into the folder, unless it's already there. Returns its file name.
function addPainting(folder, source) {
  const file = path.basename(source);
  if (path.resolve(path.dirname(source)) === path.resolve(folder)) return file;
  if (fs.existsSync(path.join(folder, file))) {
    throw new Error(`There is already a painting named ${file}.`);
  }
  fs.copyFileSync(source, path.join(folder, file));
  return file;
}

// Points a painting's settings at a different image.
function changeDirectory(folder, file, source) {
  const newFile = addPainting(folder, source);
  moveSettings(folder, file, newFile);
  return newFile;
}

module.exports = {
  IMAGE_TYPES, DEFAULT_TIMER,
  readExhibit, saveTimer, savePainting, renamePainting, addPainting, changeDirectory
};
