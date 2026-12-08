// Runs in every web page's isolated world (pages can't see or change it). It tells Ultima whether you are typing,
// so single-key shortcuts never steal letters from text boxes, and whether the pointer is near the top of the page,
// where a split view pane shows its controls. It also passes on the mouse's back and forward buttons, and touchpad
// swipes past the edge of the page.
const { ipcRenderer } = require('electron');

// The page itself only: its frames (which run Ultima's other page scripts too) have nothing to add here, and the
// pointer's place, presses and swipes are the page's.
(function page() {
  if (window !== window.top) return;

  const NOT_TEXT = new Set(['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'file', 'image', 'hidden', 'color']);
  const CONTROLS = new Set(['BUTTON', 'A', 'AREA', 'SUMMARY', 'VIDEO', 'AUDIO', 'IMG', 'DETAILS', 'DIALOG', 'LABEL', 'OPTION']);
  const TEXT_ROLES = new Set(['textbox', 'searchbox', 'combobox', 'spinbutton']);

  function deepActive() {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
    return el;
  }

  function typing() {
    if (document.designMode === 'on') return true;
    const el = deepActive();
    if (!el || el === document.body || el === document.documentElement) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag === 'INPUT') return !NOT_TEXT.has((el.type || 'text').toLowerCase());
    // focus inside a frame or plugin: we can't see in, so assume typing rather than steal keys
    if (tag === 'IFRAME' || tag === 'FRAME' || tag === 'EMBED' || tag === 'OBJECT') return true;
    if (TEXT_ROLES.has(el.getAttribute('role'))) return true;
    // focus inside a closed shadow root (some extensions' and sites' own elements) shows only its host: ask the
    // page's editor whether the caret is somewhere you can type
    if (CONTROLS.has(tag)) return false;
    try { return document.queryCommandEnabled('insertText'); } catch { return false; }
  }

  let last = null;
  function report() {
    const now = typing();
    if (now === last) return;
    last = now;
    ipcRenderer.send('ultima:typing', now);
  }

  window.addEventListener('focusin', () => { report(); setTimeout(report, 0); }, true); // (the caret moves in just after)
  window.addEventListener('focusout', () => setTimeout(report, 0), true);
  // A page that isn't focused yet gets no focus events when its script puts the cursor in a field (an extension's
  // popup or side panel focusing its search box as it opens), but the caret still moves, and keys can reach it
  document.addEventListener('selectionchange', report, true);
  window.addEventListener('DOMContentLoaded', report);
  document.addEventListener('readystatechange', report);

  // near the top edge (or not): sent only when that changes
  let nearTop = false;
  const setNearTop = (on) => {
    if (on === nearTop) return;
    nearTop = on;
    ipcRenderer.sendToHost('ultima:pane-top', on);
  };
  window.addEventListener('mousemove', (e) => setNearTop(e.clientY < 64), { capture: true, passive: true });
  document.addEventListener('mouseleave', () => setNearTop(false), true);
  window.addEventListener('blur', () => setNearTop(false));

  // a press anywhere in the page: Ultima lets go of the tabs you chose in the sidebar (renderer/tabselect.js)
  window.addEventListener('pointerdown', () => ipcRenderer.sendToHost('ultima:page-press'), { capture: true, passive: true });

  // The mouse's back and forward buttons (4 and 5) go back or forward in this page (main.js does it: Electron doesn't)
  window.addEventListener('mouseup', (e) => {
    if (e.button !== 3 && e.button !== 4) return;
    e.preventDefault();
    ipcRenderer.send('ultima:mouse-nav', e.button === 3 ? 'back' : 'forward');
  }, true);

  // Two-finger touchpad swipes (renderer/swipe.js shows them and acts on them): sideways past the edge of the page goes
  // back or forward, and down past its top reloads it. Only once the page itself can't scroll that way any more (a
  // carousel or a wide table still scrolls), and not where the page turns it off (overscroll-behavior), as in Chrome.
  // A mouse wheel's swipes are marked `wheel`: they only count when Settings → Trackpad gestures is Full control.
  const SWIPE_GAP = 160; // ms without scrolling that ends a swipe
  const WHEEL_GAP = 350; // (a wheel's notches come further apart)
  let swipe = null; // { axis, kind, amount, dx, dy, off, wheel, target }
  let swipeTimer = null;

  // Mouse wheel or touchpad? The browser doesn't say, so it's told by how the scrolling comes (the same as renderer/swipe.js
  // wheelSource; keep the two alike). A wheel turns in even steps: notches of 120, or for a high-resolution wheel, even
  // fractions of one (15, 30…), all multiples of one size. A touchpad sends a quick, steady stream of small uneven steps.
  // It counts as a wheel until it shows it's a touchpad: steps with nothing bigger than 4 in common, coming at least
  // three times within 30 ms of the one before. After 350 ms without scrolling, it's told afresh.
  function wheelSource() {
    let common = 0;
    let quick = 0;
    let last = -Infinity;
    let notched = false;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    return (e) => {
      const gap = e.timeStamp - last;
      last = e.timeStamp;
      if (gap > 350) { common = 0; quick = 0; notched = false; } else if (gap <= 30) quick += 1;
      if (e.deltaMode !== 0) notched = true; // (lines or pages)
      for (const v of [e.wheelDeltaX, e.wheelDeltaY]) { const n = Math.abs(Math.trunc(v || 0)); if (n) common = gcd(common, n); }
      return notched || !(common && common < 5 && quick >= 3);
    };
  }
  const isWheel = wheelSource();

  // Whether what's under the pointer, or the page, can still scroll that way (dir -1: left or up, 1: right or down).
  function scrollsFurther(start, axis, dir) {
    const stops = (el) => getComputedStyle(el)[axis === 'x' ? 'overscrollBehaviorX' : 'overscrollBehaviorY'] !== 'auto';
    for (let el = start instanceof Element ? start : null; el && el !== document.body && el !== document.documentElement; el = el.parentElement || el.getRootNode().host) {
      const s = getComputedStyle(el);
      if (!/(auto|scroll|overlay)/.test(axis === 'x' ? s.overflowX : s.overflowY)) continue;
      const max = axis === 'x' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
      if (max < 2) continue;
      const pos = Math.abs(axis === 'x' ? el.scrollLeft : el.scrollTop);
      if (dir < 0 ? pos > 1 : pos < max - 1) return true;
      if (stops(el)) return true; // its scrolling ends at its edge (overscroll-behavior: contain or none)
    }
    const root = document.scrollingElement || document.documentElement;
    const max = axis === 'x' ? root.scrollWidth - innerWidth : root.scrollHeight - innerHeight;
    const pos = Math.abs(axis === 'x' ? scrollX : scrollY);
    return (dir < 0 ? pos > 1 : max > 1 && pos < max - 1) || stops(document.documentElement) || Boolean(document.body && stops(document.body));
  }

  const sendSwipe = (done) => ipcRenderer.sendToHost('ultima:swipe', { kind: swipe.kind, amount: swipe.amount, wheel: swipe.wheel, done });

  function endSwipe() {
    clearTimeout(swipeTimer);
    if (swipe?.kind && !swipe.off) sendSwipe(true);
    swipe = null;
  }

  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // pinching to zoom
    const wheel = isWheel(e);
    if (!swipe) swipe = { axis: null, kind: null, amount: 0, dx: 0, dy: 0, off: false, wheel, target: e.composedPath()[0] };
    swipe.wheel = wheel; // (a touchpad may take a few steps to show it is one)
    clearTimeout(swipeTimer);
    swipeTimer = setTimeout(endSwipe, swipe.wheel ? WHEEL_GAP : SWIPE_GAP);
    if (e.defaultPrevented && !swipe.off) {
      // the page handles this scrolling itself (a map, a slider): no swipe
      if (swipe.kind) { swipe.amount = 0; sendSwipe(true); }
      swipe.off = true;
    }
    if (swipe.off) return;
    // with a mouse wheel, Shift+scroll goes sideways
    let { deltaX: x, deltaY: y } = e;
    if (swipe.wheel && e.shiftKey && !x) [x, y] = [y, 0];
    if (!swipe.axis) {
      // which way it goes, from its first few movements: sideways, or down (scrolling up) only
      swipe.dx += x;
      swipe.dy += y;
      if (Math.abs(swipe.dx) + Math.abs(swipe.dy) < 6) return;
      if (Math.abs(swipe.dx) > Math.abs(swipe.dy) * 1.5) swipe.axis = 'x';
      else if (swipe.dy < 0 && -swipe.dy > Math.abs(swipe.dx) * 1.5) swipe.axis = 'y';
      else { swipe.off = true; return; }
      const dir = swipe.axis === 'x' ? Math.sign(swipe.dx) : -1;
      if (scrollsFurther(swipe.target, swipe.axis, dir)) { swipe.off = true; return; }
      swipe.kind = swipe.axis === 'y' ? 'reload' : dir < 0 ? 'back' : 'forward';
      swipe.amount = swipe.axis === 'x' ? Math.abs(swipe.dx) : -swipe.dy;
    } else {
      swipe.amount = Math.max(0, swipe.amount + (swipe.axis === 'y' ? -y : swipe.kind === 'back' ? -x : x));
    }
    sendSwipe(false);
  }, { passive: true });
}());
