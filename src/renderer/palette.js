// Control Palette: one box for URLs, search, open tabs, bookmarks, history and every browser command.
const P = { mode: 'new', items: [], sel: 0, seq: 0 };

// Commands are also the single source of truth for keyboard shortcuts (see runCommand in app.js).
const COMMANDS = [
  { id: 'new-tab', title: 'New tab', icon: 'plus' },
  { id: 'close-tab', title: 'Close tab', icon: 'close' },
  { id: 'reopen-tab', title: 'Reopen closed tab', icon: 'history' },
  { id: 'duplicate-tab', title: 'Duplicate tab', icon: 'duplicate' },
  { id: 'pin-tab', title: 'Pin / unpin tab in this orbit', icon: 'pin', words: 'pinned keep' },
  { id: 'essential-tab', title: 'Add to / remove from Essentials', icon: 'essential', words: 'essentials pin all orbits favorite favorite' },
  { id: 'unload-tab', title: 'Unload tab', icon: 'unload', words: 'sleep suspend discard memory hibernate' },
  { id: 'reset-tab', title: 'Back to the pinned link', icon: 'home', words: 'pinned essential home original reset' },
  { id: 'edit-pinned-link', title: 'Edit the pinned link', icon: 'link', words: 'pinned essential url address change home' },
  { id: 'replace-pinned-link', title: 'Replace the pinned link with the current page', icon: 'pin', words: 'pinned essential url set home current this page' },
  { id: 'mute-tab', title: 'Mute / unmute tab', icon: 'mute' },
  { id: 'close-others', title: 'Close other tabs', icon: 'close' },
  { id: 'reload', title: 'Reload page', icon: 'reload' },
  { id: 'hard-reload', title: 'Hard reload (ignore cache)', icon: 'reload' },
  { id: 'back', title: 'Go back', icon: 'back' },
  { id: 'forward', title: 'Go forward', icon: 'forward' },
  { id: 'bookmark', title: 'Add this page to Waypoints', icon: 'star', words: 'bookmark save star favorite' },
  { id: 'copy-url', title: 'Copy page URL', icon: 'link' },
  { id: 'find', title: 'Find in page', icon: 'find' },
  { id: 'translate', title: 'Translate page / show original', icon: 'translate', words: 'translation language english google foreign' },
  { id: 'reader', title: 'Reader view', icon: 'book', words: 'article read reading mode clean simplify distraction free text' },
  { id: 'screenshot', title: 'Take a screenshot', icon: 'camera', words: 'capture snip snipping grab picture image screen copy save whole page full' },
  { id: 'fill-login', title: 'Fill saved login on this page', icon: 'key' },
  { id: 'zoom-in', title: 'Zoom in', icon: 'zoomIn' },
  { id: 'caret-browsing', title: 'Caret browsing on/off', icon: 'accessibility', words: 'text cursor keyboard accessibility navigate select f7' },
  { id: 'zoom-out', title: 'Zoom out', icon: 'zoomOut' },
  { id: 'zoom-reset', title: 'Reset zoom', icon: 'search' },
  { id: 'toggle-sidebar', title: 'Toggle sidebar', icon: 'sidebar' },
  { id: 'toggle-tab-layout', title: 'Vertical / horizontal tabs', icon: 'tab', words: 'horizontal vertical tab strip top layout chrome tabs bar sidebar' },
  { id: 'toggle-fullscreen', title: 'Full screen', icon: 'monitor', words: 'f11 fullscreen immersive maximize whole screen kiosk' },
  { id: 'toggle-sidebar-hidden', title: 'Hide / show sidebar', icon: 'sidebar', words: 'auto-hide autohide full screen focus zen arc distraction' },
  { id: 'toggle-sidepage', title: 'Open / close side page', icon: 'sidebar', words: 'right sidebar panel extensions waypoints history downloads web pages side panel' },
  { id: 'open-import', title: 'Import data from Chrome, Edge, Firefox, Zen…', icon: 'import', words: 'migrate transfer chrome edge firefox zen brave vivaldi' },
  { id: 'open-bookmarks', title: 'Open Waypoints', icon: 'bookmark', words: 'bookmarks favorites saved manager' },
  { id: 'open-history', title: 'Open history', icon: 'history' },
  { id: 'tab-history', title: 'Tab History', icon: 'tabHistory', words: 'back forward pages visited tab navigation list' },
  { id: 'open-downloads', title: 'Open downloads', icon: 'download' },
  { id: 'welcome', title: 'Replay welcome', icon: 'sparkle', words: 'onboarding setup tour intro first run essentials customize' },
  { id: 'task-manager', title: 'Task manager', icon: 'activity', words: 'processes memory ram cpu gpu performance kill end task usage' },
  { id: 'open-extensions', title: 'Open extensions', icon: 'puzzle', words: 'addons add-ons plugins chrome web store' },
  { id: 'url-menu', title: 'Address bar menu', icon: 'more', words: 'history downloads extensions' },
  { id: 'open-passwords', title: 'Open passwords', icon: 'key', words: 'logins credentials' },
  { id: 'open-settings', title: 'Open settings', icon: 'settings', words: 'preferences options' },
  { id: 'make-default-browser', title: 'Make Ultima the default browser', icon: 'globe', words: 'default browser links open with system' },
  { id: 'open-shortcuts', title: 'Keyboard shortcuts', icon: 'command', words: 'keybindings hotkeys keys customize remap' },
  { id: 'edit-url', title: 'Edit address', icon: 'globe' },
  { id: 'next-tab', title: 'Next tab', icon: 'forward' },
  { id: 'prev-tab', title: 'Previous tab', icon: 'back' },
  { id: 'space-theme', title: 'Edit orbit theme (colors and gradient)', icon: 'palette', words: 'theme color color gradient appearance customize arc' },
  { id: 'split-tab', title: 'Split view (side by side)', icon: 'split', words: 'split screen side by side two tabs panes tile' },
  { id: 'split-move-left', title: 'Split view: move pane left', icon: 'back', words: 'reorder arrange split swap pane order' },
  { id: 'split-move-right', title: 'Split view: move pane right', icon: 'forward', words: 'reorder arrange split swap pane order' },
  { id: 'unsplit-tab', title: 'Take tab out of split view', icon: 'sidebar', words: 'unsplit separate split screen' },
  { id: 'rename-tab', title: 'Rename tab', icon: 'edit', words: 'name label title tab custom' },
  { id: 'tab-folder-new', title: 'Add tab to a new folder', icon: 'folder', words: 'group tab group folder organize organize' },
  { id: 'tab-folder-remove', title: 'Remove tab from its folder', icon: 'folder', words: 'ungroup tab group folder' },
  { id: 'toggle-folders', title: 'Open / close all folders', icon: 'folder', words: 'expand collapse folders tab groups fold unfold' },
  { id: 'import-bookmarks-bar', title: 'Import bookmarks bar (Chrome, Edge…)', icon: 'import', words: 'chrome edge brave vivaldi favorites favorites copy' },
  { id: 'toggle-bookmarks-bar', title: 'Show / hide Waypoints bar', icon: 'bookmark', words: 'bookmarks favorites toolbar bar' },
  { id: 'customize-sidebar', get title() { return tabsAcross() ? 'Edit toolbar' : 'Edit sidebar'; }, icon: 'sidebar', words: 'customize widgets sidebar toolbar add remove buttons edit layout divider' },
  { id: 'toggle-loading-animation', title: 'Loading animation on / off', icon: 'sparkle', words: 'address bar progress gradient spinner' },
  { id: 'theme-dark', title: 'Theme: Dark', icon: 'moon' },
  { id: 'theme-light', title: 'Theme: Light', icon: 'sun' },
  { id: 'theme-system', title: 'Theme: Match system', icon: 'sun' },
  { id: 'clear-data', title: 'Clear browsing data…', icon: 'eraser' },
  { id: 'print', title: 'Print page', icon: 'print' },
  { id: 'devtools', title: 'Developer tools', icon: 'code' },
  { id: 'home', title: 'Go to new tab page', icon: 'home' },
];

// Space commands depend on which spaces exist, so they are built on every search.
function spaceCommands() {
  const cur = activeSpace();
  const others = B.spaces.filter((s) => s.id !== cur.id);
  return [
    ...others.map((s) => ({ id: `go-space:${s.id}`, title: `Switch to orbit: ${s.icon} ${s.name}`, icon: 'layers', words: `orbit space ${s.name}`, keyId: `space-${B.spaces.indexOf(s) + 1}` })),
    ...others.map((s) => ({ id: `move-to-space:${s.id}`, title: `Move tab to ${s.icon} ${s.name}`, icon: 'layers', words: `send orbit ${s.name}` })),
    { id: 'new-space', title: 'New orbit', icon: 'plus', words: 'orbit space workspace profile create add' },
    { id: 'rename-space', title: `Rename orbit “${cur.name}”`, icon: 'layers' },
    { id: 'toggle-space-separate', title: cur.separate ? `Share sign-ins in ${cur.name} with other orbits` : `Give ${cur.name} its own sign-ins`, icon: 'shield', words: 'orbit cookies profile container separate' },
    { id: 'space-options', title: 'Orbit icon, color and options…', icon: 'layers', words: 'orbit space emoji color color' },
    { id: 'next-space', title: 'Next orbit', icon: 'forward' },
    { id: 'prev-space', title: 'Previous orbit', icon: 'back' },
    ...(B.spaces.length > 1 ? [{ id: 'delete-space', title: `Delete orbit “${cur.name}”…`, icon: 'trash' }] : []),
  ];
}

const MODE_LABEL = { new: 'New tab', current: 'Current tab', any: 'Control Palette' };

// Where the address bar (and the new-tab button) opens the palette: Settings → Address bar (addressBarMode)
//   palette:  the Control Palette, in the middle of the window
//   extended: the same palette hanging from the address bar, its search box over the bar
//   classic:  a traditional address bar: you type in the bar itself, and places to go drop down under it
// The Control Palette's own shortcut (Ctrl+K) always opens it in the middle.
const ADDRESS_MODES = ['palette', 'extended', 'classic'];
const addressMode = () => (ADDRESS_MODES.includes(B.settings.addressBarMode) ? B.settings.addressBarMode : 'palette');

function openPalette(mode = 'any', prefill = '') {
  P.mode = mode;
  P.at = mode === 'any' ? 'palette' : addressMode();
  // (an address bar that's off screen, in a hidden sidebar, has nothing to hang from: the middle it is)
  const bar = $('#urlbar').getBoundingClientRect();
  if (P.at !== 'palette' && (bar.right <= 0 || bar.width < 24)) P.at = 'palette';
  const backdrop = $('#palette-backdrop');
  backdrop.classList.toggle('p-extended', P.at === 'extended');
  backdrop.classList.toggle('p-classic', P.at === 'classic');
  // in the middle of the window: glass (see paletteGlass), unless it's turned off in Settings → Address bar
  backdrop.classList.toggle('p-glass', P.at === 'palette' && B.settings.liquidGlassPalette !== false);
  $('.pi-icon').innerHTML = P.at === 'classic' ? icon('search', 14) : icon('command', 18);
  const input = $('#palette-input');
  input.placeholder = P.at === 'classic' ? 'Search or type a web address' : 'Search tabs, Waypoints, history, commands — or type a URL';
  backdrop.hidden = false;
  if (P.at !== 'palette') placePaletteAtBar();
  $('#palette-mode').textContent = MODE_LABEL[mode];
  input.value = prefill;
  input.focus();
  input.select();
  updatePalette();
}

// Lines the palette up with the address bar: the extended one a little bigger all round, so its search box sits over
// the bar, at least wide enough to read; the traditional one's box exactly on the bar, its list at least as wide.
function placePaletteAtBar() {
  const bar = $('#urlbar').getBoundingClientRect();
  const pal = $('#palette');
  const W = window.innerWidth;
  const classic = P.at === 'classic';
  const width = Math.min(W - 16, classic ? Math.max(bar.width, 460) : Math.min(Math.max(bar.width + 12, 560), 760));
  const left = Math.max(8, Math.min(bar.left - (classic ? 0 : 6), W - width - 8));
  pal.style.setProperty('--px', `${left}px`);
  pal.style.setProperty('--py', `${bar.top - (classic ? 0 : 6)}px`);
  pal.style.setProperty('--pw', `${width}px`);
  pal.style.setProperty('--bar-w', `${bar.width}px`);
  pal.style.setProperty('--bar-h', `${bar.height}px`);
}

function closePalette(refocus = true) {
  if ($('#palette-backdrop').hidden) return;
  $('#palette-backdrop').hidden = true;
  const tab = activeTab();
  if (refocus && tab && !isInternal(tab.url)) tab.webview?.focus();
}

function fuzzyScore(query, text) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 1;
  if (t.startsWith(q)) return 100;
  const words = q.split(/\s+/).filter(Boolean);
  if (words.every((w) => t.includes(w))) return 60 - Math.min(30, t.indexOf(words[0]));
  // subsequence match, e.g. "nwtb" → "new tab"
  let i = 0;
  for (const c of t) if (c === q[i]) i += 1;
  return i === q.length ? 20 : 0;
}

async function updatePalette() {
  const raw = $('#palette-input').value;
  const commandsOnly = raw.startsWith('>');
  const q = (commandsOnly ? raw.slice(1) : raw).trim();
  const seq = ++P.seq;
  const items = [];
  const engine = SEARCH_ENGINES[B.settings.searchEngine] || SEARCH_ENGINES.google;

  if (q && !commandsOnly) {
    const url = resolveInput(q, B.settings.searchEngine);
    if (looksLikeUrl(q)) items.push({ group: '', kind: 'url', icon: 'globe', title: url, sub: 'Open address', url });
    else items.push({ group: '', kind: 'url', icon: 'search', title: q, sub: `Search ${engine.name}`, url });
  }

  const classic = P.at === 'classic';
  if (!commandsOnly && (q || !classic)) {
    const tabs = B.tabs
      // before you type, the tabs that are awake (a search finds sleeping ones too)
      .filter((t) => (t.id !== B.activeId && t.spaceId === B.activeSpaceId && !isUnloaded(t)) || q)
      .map((t) => ({ t, s: q ? Math.max(fuzzyScore(q, tabLabel(t)), fuzzyScore(q, t.title), fuzzyScore(q, t.url) * 0.8) : 1 }))
      .filter((x) => x.s > 0)
      .sort((a, b) => (q ? b.s - a.s : (b.t.lastActive || 0) - (a.t.lastActive || 0)))
      .slice(0, q ? 5 : Infinity); // (all of them, before you type)
    for (const { t } of tabs) {
      const space = spaceById(homeSpaceOf(t));
      const elsewhere = space && space.id !== B.activeSpaceId;
      items.push({
        group: 'Open tabs', kind: 'tab', tab: t, title: tabLabel(t), sub: hostname(t.url) || t.url, fav: favHtml(t.favicon, t.url, t.title),
        hint: elsewhere ? `${space.icon} ${esc(space.name)}` : t.zone === 'essential' ? 'Essential' : isUnloaded(t) ? 'Unloaded' : 'Switch to tab',
      });
    }
  }

  const cmds = classic && !commandsOnly ? [] : [...COMMANDS, ...spaceCommands()]
    .map((c) => ({ c, s: Math.max(fuzzyScore(q, c.title), c.words ? fuzzyScore(q, c.words) * 0.7 : 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, commandsOnly ? 40 : q ? 5 : 4);
  for (const { c } of cmds) items.push({ group: 'Commands', kind: 'cmd', cmd: c.id, icon: c.icon, title: c.title, keyId: c.keyId || c.id });

  // what's known at once (the address or search, tabs, commands) is shown now, so Enter right after typing acts on
  // what you typed; Waypoints and history join it when they come
  P.items = items;
  P.sel = 0;
  renderPalette(q);
  P.hist = null;
  if (commandsOnly || (classic && !q)) return;
  // before you type, your latest history, a page at a time (no Waypoints: they're in the bar and the side page)
  if (!q) { P.hist = { seq, offset: 0 }; moreHistory(); return; }
  const res = await window.ultima.search(q);
  if (seq !== P.seq) return; // a newer keystroke already rendered
  const open = new Set(B.tabs.map((t) => t.url));
  res.bookmarks = res.bookmarks.filter((b) => !open.has(b.url));
  res.history = res.history.filter((x) => !open.has(x.url));
  const picked = items[P.sel];
  // History right under the open tabs (above the commands); Waypoints at the end
  const afterTabs = items.findLastIndex((it) => it.kind === 'tab' || it.group === '') + 1;
  items.splice(afterTabs, 0, ...res.history.map(historyItem));
  for (const b of res.bookmarks) items.push({ group: 'Waypoints', kind: 'url', url: b.url, title: b.title, sub: b.url, fav: favHtml('', b.url, b.title), hint: icon('star', 13) });
  if (res.bookmarks.length || res.history.length) {
    P.sel = Math.max(0, items.indexOf(picked)); // the selection stays on the row you moved to
    renderPalette(q);
  }
}

const historyItem = (x) => ({ group: 'History', kind: 'url', url: x.url, title: x.title || x.url, sub: x.url, fav: favHtml('', x.url, x.title) });

// The next page of history under the tabs, before you type: 10 at first, then 10 more each time you scroll or arrow
// down to the last one shown
const HISTORY_PAGE = 10;
async function moreHistory() {
  const h = P.hist;
  if (!h || h.loading || h.done) return;
  h.loading = true;
  const open = new Set(B.tabs.map((t) => t.url));
  const add = [];
  // a whole page shown: pages open in a tab are left out, so read on past them
  while (add.length < HISTORY_PAGE && !h.done) {
    const { items: rows, total } = await window.ultima.listHistory({ limit: HISTORY_PAGE, offset: h.offset });
    if (h !== P.hist || h.seq !== P.seq) return; // typed since, or closed
    for (const x of rows) {
      if (add.length === HISTORY_PAGE) break;
      h.offset += 1;
      if (!open.has(x.url)) add.push(historyItem(x));
    }
    h.done = !rows.length || h.offset >= total;
  }
  h.loading = false;
  if (!add.length) return;
  const picked = P.items[P.sel];
  const lastHist = P.items.findLastIndex((it) => it.group === 'History');
  const at = lastHist >= 0 ? lastHist + 1 : P.items.findLastIndex((it) => it.kind === 'tab') + 1;
  P.items.splice(at, 0, ...add);
  P.sel = Math.max(0, P.items.indexOf(picked));
  const box = $('#palette-results');
  const top = box.scrollTop;
  renderPalette('');
  box.scrollTop = top;
}

// the last history row shown is in view (or chosen with the arrow keys): the next page
function historyEndReached() {
  if (!P.hist || P.hist.done) return false;
  const last = P.items.findLastIndex((it) => it.group === 'History');
  if (last < 0) return false;
  if (P.sel === last) return true;
  const el = $(`.p-item[data-i="${last}"]`);
  const box = $('#palette-results');
  return Boolean(el) && el.getBoundingClientRect().top < box.getBoundingClientRect().bottom && box.scrollTop > 0;
}

function renderPalette(q) {
  let lastGroup = null;
  const html = P.items.map((it, i) => {
    let head = '';
    if (it.group !== lastGroup) { lastGroup = it.group; if (it.group) head = `<div class="p-group">${esc(it.group)}</div>`; }
    const ico = it.fav || icon(it.icon || 'globe');
    const combo = it.keyId && keysFor(it.keyId)[0];
    const keys = combo ? kbdHtml(combo) : '';
    return `${head}<div class="p-item ${i === P.sel ? 'sel' : ''}" data-i="${i}">
      <span class="p-ico">${ico}</span>
      <span class="p-text"><span class="p-title">${highlight(it.title, q)}</span><span class="p-sub">${it.sub ? highlight(it.sub, q) : ''}</span></span>
      <span class="p-hint">${keys || it.hint || ''}</span></div>`;
  }).join('');
  // (a traditional address bar shows no list until you type)
  $('#palette-results').innerHTML = html || (P.at === 'classic' && !q ? '' : '<div class="empty">Nothing matches</div>');
}

function movePaletteSel(d) {
  if (!P.items.length) return;
  P.sel = (P.sel + d + P.items.length) % P.items.length;
  $$('.p-item').forEach((el) => el.classList.toggle('sel', Number(el.dataset.i) === P.sel));
  $('.p-item.sel')?.scrollIntoView({ block: 'nearest' });
  if (historyEndReached()) moreHistory();
}

function choosePaletteItem(i, background = false) {
  const it = P.items[i];
  if (!it) return;
  const mode = P.mode;
  if (it.kind === 'cmd') {
    // let the command decide where focus goes (e.g. a rename box), then fall back to the page
    closePalette(false);
    runCommand(it.cmd);
    const tab = activeTab();
    if (document.activeElement === document.body && tab && !isInternal(tab.url)) tab.webview?.focus();
    return undefined;
  }
  closePalette();
  if (it.kind === 'tab') return activateTab(it.tab.id);
  const cur = activeTab();
  const reuse = mode === 'current' || (cur && cur.url === NEWTAB && !background);
  if (reuse && cur) navigate(cur, it.url);
  else createTab({ url: it.url, activate: !background });
}

// Footer hints always show the current palette bindings.
function renderPaletteFoot() {
  const hint = (ids, label) => {
    const combos = ids.map((id) => keysFor(id)[0]).filter(Boolean);
    return combos.length ? `<span>${combos.map(kbdHtml).join(' ')} ${label}</span>` : '';
  };
  $('#palette-foot').innerHTML = [
    hint(['palette.next', 'palette.prev'], 'navigate'),
    hint(['palette.open'], 'open'),
    hint(['palette.open-background'], 'background tab'),
    '<span><kbd>&gt;</kbd> commands only</span>',
    hint(['palette.close'], 'close'),
  ].join('');
}

// The search bar's liquid glass. Its SVG filter (index.html) moves each point of the page behind it by the colour of a
// map drawn here for its size: nothing in the middle, more and more toward its rounded edge, as thick glass
// bends what lies just past its rim into it (red is across, green down; 128 is still). Drawn again when its size changes.
const GLASS_RIM = 16; // how far in from the edge the glass bends, in px
function paletteGlass(box) {
  const w = Math.round(box.offsetWidth);
  const h = Math.round(box.offsetHeight);
  if (!w || !h) return;
  const r = Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0, h / 2, w / 2);
  const k = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.round(w * k);
  const ch = Math.round(h * k);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(cw, ch);
  // how far inside the rounded box a point is (its distance from the edge, in px)
  const depth = (x, y) => {
    const qx = Math.abs(x - w / 2) - (w / 2 - r);
    const qy = Math.abs(y - h / 2) - (h / 2 - r);
    return r - (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0));
  };
  for (let py = 0; py < ch; py++) {
    for (let px = 0; px < cw; px++) {
      const x = (px + 0.5) / k;
      const y = (py + 0.5) / k;
      const d = depth(x, y);
      let dx = 0;
      let dy = 0;
      if (d > 0 && d < GLASS_RIM) {
        // outward, the way the edge faces
        const nx = depth(x - 0.5, y) - depth(x + 0.5, y);
        const ny = depth(x, y - 0.5) - depth(x, y + 0.5);
        const len = Math.hypot(nx, ny) || 1;
        const t = 1 - d / GLASS_RIM;
        const bend = t * t * (3 - 2 * t); // a rounded rim, steepest at the edge
        dx = (nx / len) * bend;
        dy = (ny / len) * bend;
      }
      const i = (py * cw + px) * 4;
      img.data[i] = Math.round(128 + dx * 127);
      img.data[i + 1] = Math.round(128 + dy * 127);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = $('#palette-glass-map');
  for (const [k2, v] of Object.entries({ width: w, height: h })) { map.setAttribute(k2, v); $('#palette-glass').setAttribute(k2, v); }
  $('#palette-glass').setAttribute('x', 0);
  $('#palette-glass').setAttribute('y', 0);
  map.setAttribute('href', canvas.toDataURL());
}

function initPalette() {
  const glassBox = $('.palette-input');
  new ResizeObserver(() => { if ($('#palette-backdrop').classList.contains('p-glass')) paletteGlass(glassBox); }).observe(glassBox);
  $('.pi-icon').innerHTML = icon('command', 18);
  const input = $('#palette-input');
  input.addEventListener('input', updatePalette);
  input.addEventListener('keydown', (e) => {
    const act = ['palette.next', 'palette.prev', 'palette.open', 'palette.open-background', 'palette.close'].find((id) => matchesKey(e, id));
    if (!act) return;
    e.preventDefault();
    if (act === 'palette.next') movePaletteSel(1);
    else if (act === 'palette.prev') movePaletteSel(-1);
    else if (act === 'palette.open') choosePaletteItem(P.sel, false);
    else if (act === 'palette.open-background') choosePaletteItem(P.sel, true);
    else closePalette();
  });
  $('#palette-results').addEventListener('scroll', () => { if (historyEndReached()) moreHistory(); }, { passive: true });
  $('#palette-results').addEventListener('mousemove', (e) => {
    const el = e.target.closest('.p-item');
    if (el && Number(el.dataset.i) !== P.sel) { P.sel = Number(el.dataset.i); $$('.p-item').forEach((x) => x.classList.toggle('sel', x === el)); }
  });
  $('#palette-results').addEventListener('click', (e) => {
    const el = e.target.closest('.p-item');
    if (el) choosePaletteItem(Number(el.dataset.i), e.ctrlKey || e.metaKey);
  });
  $('#palette-backdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'palette-backdrop') closePalette(); });
  window.addEventListener('resize', () => { if (!$('#palette-backdrop').hidden && P.at !== 'palette') placePaletteAtBar(); });
}
