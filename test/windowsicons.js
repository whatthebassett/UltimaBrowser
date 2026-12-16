// Run by appicons.test.js in Electron for real .lnk files, all inside a throwaway profile.
const { app, shell } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { syncWindowsIcons } = require('../src/main/windowsicons');

app.whenReady().then(() => {
  const root = app.commandLine.getSwitchValue('user-data-dir');
  assert.ok(path.isAbsolute(root));
  const appData = path.join(root, 'AppData');
  const desktop = path.join(root, 'Desktop');
  const pins = path.join(appData, 'Microsoft/Internet Explorer/Quick Launch/User Pinned/TaskBar');
  const programs = path.join(appData, 'Microsoft/Windows/Start Menu/Programs');
  const dir = path.join(root, 'Ultima Browser');
  const exe = path.join(dir, 'Ultima Browser.exe');
  const appId = 'com.ultima.test';
  const ini = path.join(dir, 'desktop.ini');
  const assets = path.join(dir, 'resources/app.asar.unpacked/assets');
  for (const folder of [assets, desktop, pins, programs]) fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(exe, '');
  fs.writeFileSync(path.join(dir, 'Uninstall Ultima Browser.exe'), '');
  const shortcuts = [path.join(desktop, 'Ultima Browser.lnk'), path.join(programs, 'Ultima Browser.lnk'),
    path.join(pins, 'Renamed pin.lnk'), path.join(dir, 'Launch Ultima Browser.lnk')];
  const other = path.join(pins, 'Other.lnk');
  const options = { target: exe, appUserModelId: appId, args: '--new-window', icon: exe, iconIndex: 0 };
  for (const link of shortcuts) assert.ok(shell.writeShortcutLink(link, 'create', options));
  assert.ok(shell.writeShortcutLink(other, 'create', { ...options, target: process.execPath }));
  const change = (name) => {
    const icon = path.join(assets, name);
    fs.copyFileSync(path.join(__dirname, '..', 'assets', name), icon);
    syncWindowsIcons({ shell, appId, exe, icon, appData, desktop });
    for (const link of shortcuts) {
      const current = shell.readShortcutLink(link);
      assert.equal(current.icon, icon);
      assert.equal(current.target, fs.realpathSync.native(exe));
      assert.equal(current.args, options.args);
      assert.equal(current.appUserModelId, appId);
    }
    assert.equal(shell.readShortcutLink(other).icon, exe);
  };
  for (const name of ['icon-porcelain.ico', 'icon.ico']) {
    change(name);
    assert.ok(fs.readFileSync(ini, 'utf16le').includes(name + ',0'));
  }
  fs.unlinkSync(ini);
  fs.writeFileSync(ini, 'Existing folder customization');
  change('icon-eclipse.ico');
  assert.equal(fs.readFileSync(ini, 'utf8'), 'Existing folder customization');
  app.exit(0);
}).catch((error) => { console.error(error); app.exit(1); });
