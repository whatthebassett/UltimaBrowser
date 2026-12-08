// Touchpad swipes on a page (webview-preload.js, renderer/swipe.js): told apart from a mouse wheel, high-resolution
// wheels included, so Settings → Trackpad gestures → Trackpad only never reloads a page you scroll up with a mouse.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { launch, serve } = require('./harness');

let app;
let web;
let url;
before(async () => {
  web = await serve();
  app = await launch({ settings: { trackpadGestures: 'trackpad' } });
  url = `${web.origin}/page/swipe`;
  await app.ui((u) => createTab({ url: u }).id, url);
  await app.waitFor((u) => activeTab()?.url === u && activeTab().title === 'Test page swipe', { what: 'the page to load' }, url);
  // notes whether the swipe sign showed while scrolling
  await app.ui(() => {
    const show = onPageSwipe;
    window.onPageSwipe = (tab, d) => { show(tab, d); if (SW.hint) window.swipeShown = true; };
    return true;
  });
});
after(async () => { await app?.close(); await web?.close(); });

// Scrolls up at the top of the page (where a swipe reloads it): `steps` of [deltaY, wheelDeltaY], `every` ms apart.
// Whether the swipe sign showed.
async function scrollUp(steps, every) {
  await app.ui(() => { window.swipeShown = false; return true; });
  // (started, not waited for in the page: a swipe that goes reloads it)
  await app.page('/page/swipe', (s, ms) => {
    (async () => {
      for (const [deltaY, wheelDeltaY] of s) {
        window.dispatchEvent(new WheelEvent('wheel', { deltaY, wheelDeltaY, bubbles: true }));
        await new Promise((r) => { setTimeout(r, ms); });
      }
    })();
    return true;
  }, steps, every);
  await new Promise((r) => { setTimeout(r, steps.length * every + 800); }); // (the swipe ends)
  await app.waitFor((u) => activeTab()?.url === u && !activeTab().loading, { what: 'the page to settle' }, url);
  return app.ui(() => window.swipeShown);
}
const setMode = (mode) => app.ui((m) => { B.settings.trackpadGestures = m; return true; }, mode);

const mouse = Array(6).fill([-100, 120]); // an ordinary wheel: whole notches
const hiRes = Array(40).fill([-12.5, 15]); // a high-resolution wheel: eighths of a notch, in a quick stream
const touchpad = [2, 3, 5, 8, 11, 13, 14, 15, 15, 14, 13, 12, 11, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((d) => [-d * 1.6, Math.round(d * 1.9)]);

test('Trackpad only: a touchpad swipe shows, a mouse wheel and a high-resolution wheel don’t', async () => {
  await setMode('trackpad');
  assert.equal(await scrollUp(touchpad, 12), true, 'touchpad');
  assert.equal(await scrollUp(mouse, 40), false, 'mouse wheel');
  assert.equal(await scrollUp(hiRes, 8), false, 'high-resolution wheel');
});

test('Full control: a high-resolution wheel swipes too', async () => {
  await setMode('full');
  assert.equal(await scrollUp(hiRes, 8), true);
  await setMode('trackpad');
});
