// The window's buttons (not on a Mac). In Ultima's own window they're Ultima's: minimize, maximize and close in the
// strip that slides down from the top edge (topbar.js), or at the end of the tab strip with horizontal tabs (main.js
// gives that window no buttons of Windows' own, which can't hide). Elsewhere (the pop-up and task manager windows)
// Windows' own buttons are drawn clear over the top right corner (main.js: titleBarOverlay), so they still hover,
// click and offer the snap layouts, and these icons sit under them, where they show through. Only drawn once the
// window reports its state, which it does everywhere but on a Mac.
(() => {
  const ICONS = {
    min: '<path d="M1 5h8"/>',
    max: '<rect x="1" y="1" width="8" height="8" rx="2.2"/>',
    restore: '<rect x="1" y="3" width="6" height="6" rx="1.8"/><path d="M3 1h4.2A1.8 1.8 0 0 1 9 2.8V7"/>',
    close: '<path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/>',
  };
  const svg = (name) => `<svg class="wg-ic" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">${ICONS[name]}</svg>`;
  const own = document.getElementById('win-buttons'); // Ultima's own window
  let el = null;
  if (own) {
    own.innerHTML = `<button class="wb-btn" data-wb="minimize" title="Minimize">${svg('min')}</button>`
      + `<button class="wb-btn" data-wb="maximize" title="Maximize"></button>`
      + `<button class="wb-btn wb-close" data-wb="close" title="Close">${svg('close')}</button>`;
    own.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wb]');
      if (b) window.ultima.windowControl(b.dataset.wb);
    });
    // pressed and let go elsewhere isn't a click, as with any window's buttons; no focus taken from the page
    own.addEventListener('mousedown', (e) => e.preventDefault());
  }
  window.ultima.on('window-state', ({ maximized, focused, fullScreen }) => {
    if (own) {
      own.hidden = false;
      document.body.classList.add('own-win-buttons');
      const max = own.querySelector('[data-wb="maximize"]');
      const want = maximized ? 'restore' : 'max';
      if (max.dataset.icon !== want) { max.dataset.icon = want; max.innerHTML = svg(want); max.title = maximized ? 'Restore' : 'Maximize'; }
      own.classList.toggle('blurred', !focused);
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'win-glyphs';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<span data-b="min">${svg('min')}</span><span data-b="max"></span><span data-b="close">${svg('close')}</span>`;
      document.body.append(el);
    }
    const max = el.querySelector('[data-b="max"]');
    const want = maximized ? 'restore' : 'max';
    if (max.dataset.icon !== want) { max.dataset.icon = want; max.innerHTML = svg(want); }
    el.classList.toggle('blurred', !focused);
    el.hidden = Boolean(fullScreen);
  });
})();
