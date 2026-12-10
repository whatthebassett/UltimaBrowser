// The side page: a card that slides in beside the page from the right (Alt+Right, or its button), and out again. A
// row of tabs along its top picks what it shows: Waypoints, History, Downloads (widgets.js), your extensions, your
// pinned extensions' buttons (extensions.js), and web pages you keep at hand (+ adds the site you're on; each stays
// loaded once opened). An extension's own side panel shows here too (extensions.js). It closes from its X, Esc or the
// same key, and opens again on what it last showed.
const RB = { view: null, last: 'bookmarks', webs: new Map() }; // view: 'bookmarks' | 'history' | 'downloads' | 'extensions' | 'ext-side' | 'web:<id>'
const RB_PANELS = { bookmarks: 'Waypoints', history: 'History', downloads: 'Downloads', extensions: 'Extensions' };
const RB_ICONS = { bookmarks: 'bookmark', history: 'history', downloads: 'download', extensions: 'puzzle' };
const webPanels = () => (B.private || !Array.isArray(B.settings.webPanels) ? [] : B.settings.webPanels);
const webPanel = (id) => webPanels().find((p) => p.id === id) || null;
const rbWidth = (w) => Math.round(Math.max(260, Math.min(720, Number(w) || 360)));

// with every settings change (applyTheme), in every window
function applyRightbar() {
  document.documentElement.style.setProperty('--rb-w', `${rbWidth(B.settings.rightPanelWidth)}px`);
  renderSideTabs();
  // a web page removed in another window
  for (const [id, wv] of RB.webs) if (!webPanel(id)) { wv.remove(); RB.webs.delete(id); if (RB.view === `web:${id}`) closeRightPanel(); }
}

// Alt+Right: open on what it showed last, or close
function toggleSidePage() {
  if (RB.view) { closeRightPanel(); return; }
  const shown = $('#ext-panel') && !$('#ext-panel').hidden;
  const last = RB.last === 'ext-side' && !shown ? 'bookmarks' : RB.last;
  openRightPanel(last.startsWith('web:') && !webPanel(last.slice(4)) ? 'bookmarks' : last);
}

// ---------- the tabs along the top ----------
function renderSideTabs() {
  const box = $('#rb-webs');
  if (!box) return;
  const list = webPanels();
  const key = JSON.stringify(list.map((p) => [p.id, p.title, p.favicon]));
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.innerHTML = list.map((p) => `<button class="icon-btn rb-web" data-web="${esc(p.id)}" title="${esc(p.title || hostname(p.url))}">${favHtml(p.favicon, p.url, p.title)}</button>`).join('');
  }
  markSideTabs();
}

// the tab showing is lit
function markSideTabs() {
  for (const b of $$('#rb-panel [data-view], #rb-panel .rb-web')) {
    const view = b.dataset.web ? `web:${b.dataset.web}` : b.dataset.view;
    b.classList.toggle('rb-on', RB.view === view);
  }
}

// ---------- the page ----------
function toggleRightPanel(view) {
  if (RB.view === view) closeRightPanel(); else openRightPanel(view);
}

// It slides over the page (a transform, nothing laid out again on the way) and the page changes width just once, out
// of sight under it: at the end of opening, and at the start of closing. (Sliding it by its width would squeeze the
// page a little every frame, and the site would lay itself out again each time.)
function sideMotion(panel, open) {
  if (reducedMotion()) return null;
  panel.classList.add('rb-floating');
  const anim = panel.animate(
    [{ transform: `translateX(${panel.offsetWidth + 8}px)`, opacity: 0.5 }, { transform: 'translateX(0)', opacity: 1 }],
    { duration: open ? 240 : 180, easing: open ? 'cubic-bezier(0.2, 0.8, 0.2, 1)' : 'cubic-bezier(0.4, 0, 1, 1)', direction: open ? 'normal' : 'reverse' },
  );
  if (open) anim.finished.then(() => panel.classList.remove('rb-floating'), () => {});
  return anim;
}

function openRightPanel(view) {
  if (view.startsWith('web:') && !webPanel(view.slice(4))) return;
  const panel = $('#rb-panel');
  RB.view = view; // (an extension's side panel under it keeps running, as in Chrome, and comes back when this closes)
  RB.last = view;
  panel.getAnimations().forEach((a) => a.cancel());
  panel.classList.remove('rb-floating'); // (opened again on its way out)
  if (panel.hidden) { panel.hidden = false; sideMotion(panel, true); }
  renderRightPanel();
}

function closeRightPanel() {
  if (!RB.view) return;
  const was = RB.view;
  RB.view = null;
  if (was === 'ext-side') closeShownSidePanel();
  const panel = $('#rb-panel');
  const done = () => {
    if (RB.view) return; // opened again on the way out
    closeDockedWidget();
    panel.hidden = true;
    panel.classList.remove('rb-floating');
    renderRightPanel();
    if (was !== 'ext-side') updateSidePanel(); // an extension's side panel that was under it
  };
  markSideTabs();
  const out = !panel.hidden && sideMotion(panel, false);
  if (out) out.finished.then(done, done); else done();
}

function renderRightPanel() {
  const panel = $('#rb-panel');
  const view = RB.view;
  panel.dataset.view = view ? view.replace(/:.*/, '') : '';
  markSideTabs();
  const body = $('.rb-body', panel);
  const head = $('.rb-head', panel);
  for (const [id, wv] of RB.webs) wv.classList.toggle('hidden', view !== `web:${id}`);
  if (view !== 'extensions') $('.rb-ext', body)?.remove();
  if (!view) { head.innerHTML = ''; return; }
  if (RB_PANELS[view] && view !== 'extensions') {
    head.innerHTML = ''; // (the list has its own title row, with its search)
    if (WGD.kind !== view) openDockedWidget(view, body);
    return;
  }
  closeDockedWidget();
  if (view === 'extensions') {
    head.innerHTML = rbHead(icon('puzzle', 15), 'Extensions', '');
    // redrawn only when it changes (an open popup is anchored to its row)
    const html = extensionsPanelHtml();
    let list = $('.rb-ext', body);
    if (!list) { list = h('<div class="rb-ext"></div>'); body.append(list); }
    if (list.dataset.html !== html) { list.dataset.html = html; list.innerHTML = html; }
  } else if (view === 'ext-side') {
    head.innerHTML = ''; // (the side panel has its own head)
  } else if (view.startsWith('web:')) {
    const p = webPanel(view.slice(4));
    const wv = webView(p);
    let back = false;
    try { back = wv.canGoBack(); } catch { /* not attached yet */ }
    head.innerHTML = rbHead(favHtml(p.favicon, p.url, p.title), p.title || hostname(p.url),
      `<button class="icon-btn" data-rb="back" title="Back" ${back ? '' : 'disabled'}>${icon('back', 15)}</button>
       <button class="icon-btn" data-rb="reload" title="Reload">${icon('reload', 15)}</button>
       <button class="icon-btn" data-rb="tab" title="Open in a tab">${icon('external', 15)}</button>`);
  }
}

const rbHead = (lead, title, acts) => `<span class="rb-lead">${lead}</span><span class="rb-title">${esc(title)}</span>${acts}`;

// ---------- extensions ----------
function extensionsPanelHtml() {
  const exts = B.private ? [] : EXT.list;
  const storeId = storeIdOf(activeTab()?.url);
  const install = storeId && !EXT.list.some((e) => e.id === storeId) ? `<button class="um-install" data-rb="install">${icon('plus', 15)} Add this extension to Ultima</button>` : '';
  const rows = exts.map((e) => `
    <div class="um-ext rb-ext-row ${e.error ? 'broken' : ''} ${e.enabled ? '' : 'off'}" data-ext="${esc(e.id)}" title="${esc(e.error || e.name)}">
      ${extIcon(e, 18)}<span class="um-name">${esc(e.name)}</span>
      ${e.enabled ? `<button class="icon-btn um-pin ${e.pinned ? 'on' : ''}" data-pin="${esc(e.id)}" title="${e.pinned ? 'Unpin' : 'Pin to the top of the side page'}">${icon('pin', 14)}</button>` : ''}
    </div>`).join('');
  return `${install}<div class="um-list">${rows || `<div class="th-note">${B.private ? 'Extensions don’t run in private windows' : 'No extensions yet'}</div>`}</div>
    <div class="rb-ext-foot"><button class="um-link" data-rb="manage">${icon('settings', 14)} Manage extensions</button>
    <button class="um-link" data-rb="store">${icon('external', 14)} Get extensions</button></div>`;
}

// ---------- web pages ----------
function webView(p) {
  let wv = RB.webs.get(p.id);
  if (wv) return wv;
  wv = document.createElement('webview');
  wv.className = 'rb-page';
  wv.setAttribute('partition', SHARED_PARTITION);
  wv.setAttribute('allowpopups', '');
  wv.src = p.url;
  RB.webs.set(p.id, wv);
  const mine = () => RB.view === `web:${p.id}`;
  wv.addEventListener('dom-ready', () => {
    pageReady(wv);
    window.ultima.watchSidePage(wv.getWebContentsId()).catch(() => {}); // not a tab, to extensions
    if (mine()) renderRightPanel(); // (its Back button)
  });
  wv.addEventListener('did-navigate', () => { if (mine()) renderRightPanel(); });
  wv.addEventListener('did-navigate-in-page', (e) => { if (e.isMainFrame && mine()) renderRightPanel(); });
  wv.addEventListener('page-favicon-updated', (e) => {
    const fav = e.favicons?.[0] || '';
    const cur = webPanel(p.id);
    if (cur && fav && cur.favicon !== fav) saveWebPanel(p.id, { favicon: fav });
  });
  wv.addEventListener('focus', () => { closeMenu(null); closeUrlMenu(); closeExtensionPopup({ fromPage: true }); closeWidget(); });
  $('#rb-panel .rb-body').append(wv);
  return wv;
}

function saveWebPanel(id, patch) {
  applySettings({ webPanels: webPanels().map((p) => (p.id === id ? { ...p, ...patch } : p)) });
}

function addWebPanel() {
  if (B.private) return;
  const tab = activeTab();
  if (!tab || isInternal(tab.url) || !/^https?:/i.test(tab.url)) { toast('Open a site first, then add it here'); return; }
  const origin = (u) => { try { return new URL(u).origin; } catch { return u; } };
  const have = webPanels().find((p) => origin(p.url) === origin(tab.url));
  if (have) { openRightPanel(`web:${have.id}`); return; }
  const p = { id: Math.random().toString(36).slice(2, 10), url: tab.url, title: tab.title || hostname(tab.url), favicon: tab.favicon || '' };
  applySettings({ webPanels: [...webPanels(), p] });
  openRightPanel(`web:${p.id}`);
}

function removeWebPanel(id) {
  if (RB.view === `web:${id}`) closeRightPanel();
  RB.webs.get(id)?.remove();
  RB.webs.delete(id);
  applySettings({ webPanels: webPanels().filter((p) => p.id !== id) });
}

async function webPanelMenu(id, x, y) {
  const p = webPanel(id);
  if (!p) return;
  const choice = await showMenu([
    { id: 'reload', label: 'Reload', icon: 'reload', enabled: RB.webs.has(id) },
    { id: 'tab', label: 'Open in a tab', icon: 'external' },
    { type: 'separator' },
    { id: 'remove', label: 'Remove from side page', icon: 'close' },
  ], { x, y });
  const wv = RB.webs.get(id);
  if (choice === 'reload') wv?.reload();
  else if (choice === 'tab') createTab({ url: (wv && safeUrl(wv)) || p.url });
  else if (choice === 'remove') removeWebPanel(id);
}

const safeUrl = (wv) => { try { return wv.getURL(); } catch { return ''; } };

// ---------- resizing ----------
function initRightPanelResize() {
  const grip = $('#rb-panel .rb-resizer');
  grip.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const right = $('#rb-panel').getBoundingClientRect().right;
    grip.setPointerCapture(e.pointerId);
    document.body.classList.add('rb-resizing');
    $$('webview').forEach((w) => { w.style.pointerEvents = 'none'; });
    const move = (m) => document.documentElement.style.setProperty('--rb-w', `${rbWidth(Math.min(right - m.clientX, window.innerWidth * 0.6))}px`);
    const up = () => {
      grip.removeEventListener('pointermove', move);
      document.body.classList.remove('rb-resizing');
      $$('webview').forEach((w) => { w.style.pointerEvents = ''; });
      applySettings({ rightPanelWidth: parseInt(getComputedStyle(document.documentElement).getPropertyValue('--rb-w'), 10) || 360 });
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
    grip.addEventListener('lostpointercapture', up, { once: true });
  });
}

function initRightbar() {
  $('.sp-sections').innerHTML = Object.entries(RB_PANELS).map(([k, label]) => `<button class="icon-btn" data-view="${k}" title="${label}">${icon(RB_ICONS[k], 16)}</button>`).join('');
  $('#rb-add-web').innerHTML = icon('plus', 16);
  $('#rb-close').innerHTML = icon('close', 15);
  $('#rb-add-web').addEventListener('click', addWebPanel);
  $('#rb-webs').addEventListener('contextmenu', (e) => {
    const b = e.target.closest('[data-web]');
    if (!b) return;
    e.preventDefault();
    webPanelMenu(b.dataset.web, e.clientX, e.clientY);
  });
  const panel = $('#rb-panel');
  panel.addEventListener('click', (e) => {
    const tab = e.target.closest('.sp-tabs [data-view], .sp-tabs [data-web]');
    if (tab) { openRightPanel(tab.dataset.web ? `web:${tab.dataset.web}` : tab.dataset.view); return; }
    const act = e.target.closest('[data-rb]')?.dataset.rb;
    const pin = e.target.closest('[data-pin]');
    if (pin) { const ext = EXT.list.find((x) => x.id === pin.dataset.pin); if (ext) window.ultima.setExtensionPinned({ id: ext.id, pinned: !ext.pinned }); return; }
    if (!act) {
      const row = e.target.closest('.rb-ext-row:not(.off)');
      if (row) openExtension(EXT.list.find((x) => x.id === row.dataset.ext), row);
      return;
    }
    const wv = RB.view?.startsWith('web:') ? RB.webs.get(RB.view.slice(4)) : null;
    if (act === 'close') closeRightPanel();
    else if (act === 'back') { try { wv?.goBack(); } catch { /* not attached */ } }
    else if (act === 'reload') wv?.reload();
    else if (act === 'tab') createTab({ url: (wv && safeUrl(wv)) || webPanel(RB.view.slice(4))?.url });
    else if (act === 'manage') runCommand('open-extensions');
    else if (act === 'store') createTab({ url: STORE_HOME });
    else if (act === 'install') installFromStore(activeTab().url);
  });
  panel.addEventListener('keydown', (e) => {
    if (RB.view && !RB_PANELS[RB.view] && matchesKey(e, 'popover.close')) { e.preventDefault(); closeRightPanel(); }
  });
  initRightPanelResize();
  applyRightbar();
}
