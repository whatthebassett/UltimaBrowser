const { test } = require('node:test');
const assert = require('node:assert/strict');
const { launch } = require('./harness');

// Check the actual buttons, including repeated spacers, rather than just the stored preferences.
const readBar = (app) => app.ui(() => {
  const buttons = (zone) => [...document.querySelectorAll(`#sidebar [data-zone="${zone}"] > [data-sbb]`)].map((el) => el.dataset.sbb);
  const style = getComputedStyle(document.querySelector('#sidebar'));
  return { head: buttons('head'), foot: buttons('foot'), size: style.fontSize, font: style.fontFamily,
    height: getComputedStyle(document.querySelector('#tabs .tab')).height, dropdowns: widgetDropdowns() };
});

async function switchBar(app, mode) {
  await app.ui((mode) => { document.querySelector(`[data-tab-layout="${mode}"]`).click(); }, mode);
  await app.waitFor((mode) => TL.mode === mode && !TL.busy, { what: mode + ' tabs' }, mode);
}

test('old shared preferences seed both layouts, then editing and resetting the toolbar leaves the sidebar alone', async (t) => {
  const old = { head: ['back', 'space', 'reload'], foot: ['settings', 'divider', 'history', 'collapse'], version: 2 };
  let app = await launch({ settings: { sidebarButtons: old, sidebarTextSize: 15, sidebarFont: 'serif', sidebarDensity: 'roomy', widgetOpen: 'page' } });
  t.after(() => app.close());
  await app.ui(() => { createTab({ url: 'ultima://settings#appearance' }); });
  const vertical = await readBar(app);
  assert.equal(await app.ui(() => document.querySelector('[data-anchor="sidebar-buttons"] .sbx-layout').textContent), 'Editing: Vertical Bar');
  assert.deepEqual(vertical.foot, old.foot);
  assert.equal(vertical.size, '15px');
  assert.equal(vertical.height, '40px');
  assert.equal(vertical.dropdowns, false);
  await switchBar(app, 'horizontal');
  assert.deepEqual(await readBar(app), { ...vertical, foot: ['settings', 'divider', 'history'], height: '38px' });
  await app.ui(() => {
    const select = (key, value) => {
      const el = document.querySelector(`select[data-setting="${key}"]`);
      el.value = value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    select('toolbarFont', 'mono');
    select('toolbarTextSize', '12');
    document.querySelector('[data-key="toolbarDensity"] [data-v="compact"]').click();
    document.querySelector('[data-key="toolbarWidgetOpen"] [data-v="dropdown"]').click();
    document.querySelector('[data-run="customize-sidebar"]').click();
  });
  assert.equal(await app.ui(() => SBX.sheet.querySelector('.sbx-title').textContent), 'Edit toolbar');
  assert.equal(await app.ui(() => SBX.sheet.querySelector('.sbx-layout').textContent), 'Editing: Horizontal Bar');
  assert.match(await app.ui(() => SBX.sheet.querySelector('.sbx-guide').textContent), /either side of the address bar/);
  assert.equal(await app.ui(() => !!SBX.sheet.querySelector('[data-sbx-add="collapse"], [data-sbx-add="hide-sidebar"]')), false);
  await app.ui(() => {
    placeSidebarButton('history', 'head');
    removeSidebarItem(document.querySelector('#htoolbar .sb-div'));
    placeSidebarButton('space', 'foot');
    placeSidebarButton('space', 'foot');
    SBX.sheet.querySelector('[data-sbx-done]').click();
  });
  const horizontal = await readBar(app);
  assert.deepEqual(horizontal.head, [...old.head, 'history']);
  assert.deepEqual(horizontal.foot, ['settings', 'space', 'space']);
  assert.equal(horizontal.size, '12px');
  assert.match(horizontal.font, /monospace/);
  assert.equal(horizontal.height, '26px');
  assert.equal(horizontal.dropdowns, true);
  await switchBar(app, 'vertical');
  assert.deepEqual(await readBar(app), vertical);
  await switchBar(app, 'horizontal');
  assert.deepEqual(await readBar(app), horizontal);
  await app.quit();
  app = await launch({ profile: app.profile });
  await app.ui(() => { if (!document.querySelector('[data-tab-layout]')) createTab({ url: 'ultima://settings#appearance' }); });
  assert.deepEqual(await readBar(app), horizontal);
  await app.ui(() => {
    document.querySelector('[data-sb-style-reset]').click();
    openSidebarEditor();
    SBX.sheet.querySelector('[data-sbx-reset]').click();
  });
  const reset = await readBar(app);
  assert.deepEqual(reset.head, ['back', 'forward', 'reload']);
  assert.ok(!reset.foot.includes('collapse'));
  assert.equal(reset.size, '13px');
  assert.equal(reset.height, '32px');
  await switchBar(app, 'vertical');
  assert.deepEqual(await readBar(app), vertical);
  assert.equal(await app.ui(() => sidebarEditing()), false);
  await app.ui(() => { openSidebarEditor(); });
  assert.equal(await app.ui(() => SBX.sheet.querySelector('.sbx-layout').textContent), 'Editing: Vertical Bar');
  assert.match(await app.ui(() => SBX.sheet.querySelector('.sbx-guide').textContent), /top or bottom of the sidebar/);
});

test('dropping a button off either bar removes it only from that layout', async (t) => {
  const app = await launch({ settings: { reduceMotion: true } });
  t.after(() => app.close());
  await app.ui(() => { createTab({ url: 'ultima://settings#appearance' }); });
  for (const mode of ['vertical', 'horizontal']) {
    if (mode === 'horizontal') await switchBar(app, mode);
    await app.ui(() => { openSidebarEditor(); });
    const bar = mode === 'vertical' ? 'sidebar' : 'toolbar';
    assert.ok(await app.ui((bar) => SBX.sheet.querySelector('.sbx-guide').textContent.includes('Drag a button off the ' + bar), bar));
    const before = await readBar(app);
    assert.ok(before.head.includes('reload'));
    const drag = async (action) => {
      const removing = await app.ui((action) => {
        const item = document.querySelector('[data-zone] > [data-sbb="reload"]');
        const r = item.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const send = (type, clientX, clientY) => item.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY }));
        send('pointerdown', x, y);
        send('pointermove', innerWidth - 60, innerHeight / 2);
        const marked = !!document.querySelector('.sbx-ghost.removing');
        // Release before the next animation frame, including a return to the original grid.
        if (action === 'return') send('pointerup', x, y);
        else send(action === 'cancel' ? 'pointercancel' : 'pointerup', innerWidth - 60, innerHeight / 2);
        return marked;
      }, action);
      assert.equal(removing, true);
      await app.waitFor(() => !SBX.drag, { what: 'the button drop' });
    };
    await drag('cancel');
    assert.deepEqual(await readBar(app), before);
    await drag('return');
    assert.deepEqual(await readBar(app), before);
    await drag('remove');
    assert.deepEqual(await readBar(app), { ...before, head: ['back', 'forward'] });
    assert.ok(await app.ui(() => !!SBX.sheet.querySelector('[data-sbx-add="reload"]')));
  }
});

test('vertical edits do not seed an untouched toolbar on restart, even with reduced motion', async (t) => {
  let app = await launch({ settings: { reduceMotion: true } });
  t.after(() => app.close());
  await app.ui(() => {
    createTab({ url: 'ultima://settings#appearance' });
    setSidebarLayout({ head: [], foot: ['hide-sidebar', 'home'] });
    applySettings({ sidebarFont: 'mono', sidebarTextSize: 16, sidebarDensity: 'compact', widgetOpen: 'page' });
  });
  const vertical = await readBar(app);
  await app.quit();
  app = await launch({ profile: app.profile });
  await app.ui(() => { if (!document.querySelector('[data-tab-layout]')) createTab({ url: 'ultima://settings#appearance' }); });
  await switchBar(app, 'horizontal');
  const bar = await readBar(app);
  assert.deepEqual(bar.head, ['back', 'forward', 'reload']);
  assert.ok(!bar.foot.includes('hide-sidebar'));
  assert.equal(bar.size, '13px');
  assert.equal(bar.dropdowns, true);
  await app.ui(() => {
    applySettingsFromElsewhere({ toolbarButtons: { head: ['print'], foot: [], version: 2 } });
    openSidebarEditor();
  });
  assert.deepEqual((await readBar(app)).head, ['print']);
  await switchBar(app, 'vertical');
  assert.deepEqual(await readBar(app), vertical);
  await app.ui(() => { placeSidebarButton('print', 'foot'); });
  await switchBar(app, 'horizontal');
  assert.deepEqual((await readBar(app)).head, ['print']);
});
