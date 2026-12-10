// The top strip. There's no top bar over the page: pointing at the window's top edge widens the sliver above the page
// into a strip with the Waypoints bar and the window's buttons (wincontrols.js), and its blank space moves the window. It goes back up
// once the pointer has moved away, unless something started from it still needs it (a folder's menu, a drag…).
// With horizontal tabs there's no strip: the window's buttons sit at the end of the tab strip and the Waypoints bar
// is a row under the toolbar, as before (styles.css: body.htabs #topbar).
const TBS = { timer: 0, polling: false, away: 0 };
// (in F11 full screen too, without the window's buttons; never over a page's own full screen, such as a video)
const topStripOn = () => !tabsAcross() && !document.body.classList.contains('fullscreen');
const topPeeking = () => document.body.classList.contains('top-peek');

function topPeek(on) {
  clearTimeout(TBS.timer);
  const show = Boolean(on) && topStripOn();
  if (show === topPeeking()) return;
  document.body.classList.toggle('top-peek', show);
  if (show) { fitBookmarkBar(); pollTopStrip(); }
  updateTrafficLights();
}

function topBusy() {
  return Boolean(BM.dragId || OV.menu || OV.dialog || $('#topbar .open'))
    || document.body.classList.contains('tab-dragging');
}

// While it's down: where the pointer is, a few times a second (over the strip's blank space, which moves the window,
// or over a page, the window hears nothing of it). Near the strip, it stays; away from it for a moment, it goes up.
async function pollTopStrip() {
  if (TBS.polling) return;
  TBS.polling = true;
  TBS.away = 0;
  while (topPeeking()) {
    // eslint-disable-next-line no-await-in-loop
    const p = await window.ultima.cursorPoint().catch(() => null);
    if (!topPeeking()) break;
    const bar = $('#topbar').getBoundingClientRect();
    const near = p && p.y <= bar.bottom + 18 && p.x >= bar.left - 8;
    TBS.away = near || topBusy() ? 0 : TBS.away + 1;
    if (TBS.away >= 3) { topPeek(false); break; }
    // eslint-disable-next-line no-await-in-loop
    await new Promise((r) => { setTimeout(r, 110); });
  }
  TBS.polling = false;
}

// A Mac's window buttons hide with the sidebar they sit in (hidden, it would leave them over the page) and come back
// with it, or with the top strip.
function updateTrafficLights() {
  if (!document.body.classList.contains('mac')) return;
  const b = document.body.classList;
  const show = tabsAcross() || !b.contains('sb-hidden') || b.contains('sb-peek') || b.contains('top-peek');
  if (show === updateTrafficLights.last) return;
  updateTrafficLights.last = show;
  window.ultima.trafficLights(show);
}

function initTopStrip() {
  const zone = $('#top-hotzone');
  // a moment's pause at the edge, so passing through it on the way to the page's top doesn't drop the strip
  zone.addEventListener('mouseenter', () => { clearTimeout(TBS.timer); TBS.timer = setTimeout(() => topPeek(true), 90); });
  zone.addEventListener('mouseleave', (e) => { if (e.clientY > zone.getBoundingClientRect().bottom - 1) clearTimeout(TBS.timer); });
  // the top edge: main.js watches the pointer there (a window that isn't maximized hears nothing of it, and a
  // maximized one under a taskbar has no screen edge to stop the pointer in its thin zone)
  window.ultima.on('top-edge', ({ x, y }) => {
    if (y > 10 || topPeeking()) return; // (main.js: EDGE_BAND)
    const c = $('#content').getBoundingClientRect();
    if (x >= c.left && x <= c.right) topPeek(true);
  });
  // a tab dragged up to the top edge: down it comes, to drop the tab on the Waypoints bar
  window.addEventListener('pointermove', (e) => {
    if (!document.body.classList.contains('tab-dragging') || topPeeking() || e.clientY > 8) return;
    if (e.clientX >= $('#content').getBoundingClientRect().left) topPeek(true);
  }, true);
  // a click on the page or elsewhere in Ultima puts it away
  document.addEventListener('mousedown', (e) => {
    if (topPeeking() && !e.target.closest('#topbar, #top-hotzone, .ctx-layer, .dd-layer, .dlg-backdrop') && !topBusy()) topPeek(false);
  }, true);
  window.addEventListener('blur', () => { if (topPeeking() && !topBusy()) setTimeout(() => { if (!document.hasFocus()) topPeek(false); }, 200); });
  new MutationObserver(updateTrafficLights).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}
