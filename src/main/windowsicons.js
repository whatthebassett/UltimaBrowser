// Explorer reads icons from disk, outside app.asar. Use a different file for each choice so
// switching doesn't depend on Explorer evicting a cached icon at the same path.
const fs = require('fs');
const path = require('path');
const { APP_ICONS } = require('../renderer/appicons');

let api;
function explorer() {
  if (!api) {
    const koffi = require('koffi');
    const kernel = koffi.load('kernel32.dll');
    const shell = koffi.load('shell32.dll');
    api = {
      get: kernel.func('uint32_t __stdcall GetFileAttributesW(const char16_t *path)'),
      set: kernel.func('int __stdcall SetFileAttributesW(const char16_t *path, uint32_t flags)'),
      notify: shell.func('void __stdcall SHChangeNotify(long event, uint32_t flags, const char16_t *item, void *other)'),
    };
  }
  return api;
}

function refresh(item) {
  // SHCNE_UPDATEITEM, SHCNF_PATHW | SHCNF_FLUSHNOWAIT. Only invalidate the changed item.
  explorer().notify(0x2000, 0x2005, item, null);
}

function setFolderIcon(dir, icon) {
  const file = path.join(dir, 'desktop.ini');
  const config = (name) => '\ufeff[.ShellClassInfo]\r\nIconResource=resources\\app.asar.unpacked\\assets\\' + name + ',0\r\n';
  const next = config(path.basename(icon));
  const exists = fs.existsSync(file);
  if (exists) {
    // Preserve any customization the user already made to this folder.
    if (!fs.lstatSync(file).isFile()) return;
    const current = fs.readFileSync(file, 'utf16le');
    if (current === next || !APP_ICONS.some(({ file }) => current === config(file + '.ico'))) return;
  }
  const native = explorer();
  // Opening an existing hidden file with 'w' can fail on Windows.
  const fd = fs.openSync(file, exists ? 'r+' : 'wx');
  try {
    const data = Buffer.from(next, 'utf16le');
    fs.writeFileSync(fd, data);
    fs.ftruncateSync(fd, data.length);
  } finally { fs.closeSync(fd); }
  native.set(file, native.get(file) | 6); // hidden + system
  native.set(dir, native.get(dir) | 1); // enable Explorer's desktop.ini handling
  refresh(dir);
}

function syncWindowsIcons({ shell, appId, exe, icon, appData, desktop }) {
  const dir = path.dirname(exe);
  // The Shell expands short (8.3) paths when it reads a shortcut.
  let target = path.normalize(exe).toLowerCase();
  try { target = fs.realpathSync.native(exe).toLowerCase(); } catch { /* the executable may be moving during an update */ }
  const programs = path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  const pins = path.join(appData, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar');
  const links = [path.join(programs, 'Ultima Browser.lnk'), path.join(desktop, 'Ultima Browser.lnk'),
    path.join(dir, 'Launch Ultima Browser.lnk')];
  // Pins can be renamed. Check the target and identity before updating any link.
  try {
    for (const name of fs.readdirSync(pins)) if (/\.lnk$/i.test(name)) links.push(path.join(pins, name));
  } catch { /* no pinned shortcuts */ }
  for (const link of links) {
    try {
      if (!fs.existsSync(link) || !fs.lstatSync(link).isFile()) continue;
      const details = shell.readShortcutLink(link);
      if (path.normalize(details.target).toLowerCase() !== target) continue;
      if (details.appUserModelId && details.appUserModelId !== appId) continue;
      if (details.icon === icon && details.iconIndex === 0) continue;
      if (shell.writeShortcutLink(link, 'update', { icon, iconIndex: 0 })) refresh(link);
    } catch { /* a broken or read-only shortcut must not interrupt the other updates */ }
  }
  // Only customize a folder created by Ultima's installer, never a portable build's parent.
  if (fs.existsSync(path.join(dir, 'Uninstall Ultima Browser.exe'))) {
    try { setFolderIcon(dir, icon); } catch { /* installation may be read-only */ }
  }
}

module.exports = { syncWindowsIcons };
