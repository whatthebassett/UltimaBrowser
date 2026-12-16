const { test } = require('node:test');
const assert = require('node:assert/strict');
const { launch, newProfile, removeProfile } = require('./harness');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('Windows updates only this installation’s shortcuts and folder', { skip: process.platform !== 'win32' }, (t) => {
  const profile = newProfile();
  t.after(() => removeProfile(profile));
  execFileSync(require('electron'), [path.join(__dirname, 'windowsicons.js'), `--user-data-dir=${profile}`],
    { timeout: 20000, windowsHide: true, stdio: 'inherit' });
});

test('Appearance offers the app icons, changes the logo immediately and remembers the choice', async (t) => {
  let app = await launch();
  t.after(() => app.close());
  await app.ui(() => { createTab({ url: 'ultima://settings#appearance' }); });
  await app.waitFor(() => document.querySelectorAll('.app-icons img').length === 5
    && [...document.querySelectorAll('.app-icons img')].every((img) => img.naturalWidth > 0),
  { what: 'the five icon previews' });
  assert.deepEqual(await app.ui(() => [...document.querySelectorAll('.app-icons input')].map((el) => el.value)),
    ['ultraviolet', 'porcelain', 'eclipse', 'solstice', 'classic']);
  const selected = () => app.ui(() => document.querySelector('.app-icons :checked')?.value);
  assert.equal(await selected(), 'ultraviolet');
  for (const id of ['classic', 'eclipse', 'solstice', 'porcelain']) {
    await app.ui((choice) => document.querySelector(`.app-icons input[value="${choice}"]`).closest('label').click(), id);
    assert.equal(await selected(), id);
    assert.equal(await app.ui((choice) => getComputedStyle(document.querySelector('.s-nav-head .logo'))
      .backgroundImage.includes(`/icon-${choice}.png`), id), true);
  }
  await app.quit();
  app = await launch({ profile: app.profile });
  assert.equal(await app.ui(() => B.settings.appIcon), 'porcelain');
  assert.equal(await app.ui(async () => (await window.ultima.setSettings({ appIcon: 'unknown' })).appIcon), 'ultraviolet');
});
