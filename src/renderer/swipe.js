// Two-finger touchpad swipes on a page (webview-preload.js notices them): sideways past its edge goes back or forward,
// and down past its top reloads it. A round sign comes in from that edge as you swipe, and fills in once letting go
// will do it.
// Settings → Trackpad gestures: off, trackpad (a touchpad only) or full (a mouse wheel swipes too, Shift+scroll sideways).
const SW = { hint: null, tab: null, kind: null, timer: null };
const SWIPE_GO = { back: 200, forward: 200, reload: 180 }; // how far (in scrolled pixels) a swipe goes to count
const WHEEL_GO = 1.5; // a mouse wheel goes half as far again (3 notches), so a scroll to the top doesn't reload by accident

const swipeMode = () => B.settings.trackpadGestures || 'trackpad';
const swipeAllowed = (wheel) => swipeMode() === 'full' || (swipeMode() === 'trackpad' && !wheel);
// Mouse wheel or touchpad? The browser doesn't say, so it's told by how the scrolling comes (the same as wheelSource in
// webview-preload.js; keep the two alike). A wheel turns in even steps: notches of 120, or for a high-resolution wheel,
// even fractions of one (15, 30…), all multiples of one size. A touchpad sends a quick, steady stream of small uneven
// steps. It counts as a wheel until it shows it's a touchpad: steps with nothing bigger than 4 in common, coming at least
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

function onPageSwipe(tab, { kind, amount, wheel, done }) {
  const wv = tab.webview;
  if (!SWIPE_GO[kind] || !wv) return;
  if (!swipeAllowed(Boolean(wheel))) { if (SW.tab === tab) hideSwipe(false); return; }
  // nowhere to go, or not on screen: nothing to show
  const can = kind === 'back' ? wv.canGoBack() : kind === 'forward' ? wv.canGoForward() : true;
  if (!can || wv.classList.contains('hidden')) { if (done) hideSwipe(false); return; }
  const p = Math.max(0, Number(amount) || 0) / (SWIPE_GO[kind] * (wheel ? WHEEL_GO : 1));
  if (!done) { showSwipe(tab, kind, p, Boolean(wheel)); return; }
  const go = p >= 1 && SW.tab === tab;
  hideSwipe(go);
  if (!go) return;
  if (kind === 'back') wv.goBack();
  else if (kind === 'forward') wv.goForward();
  else wv.reload();
}

// The sign at `p` of the way (1: letting go now does it). Past that it only creeps on, as if held back.
function showSwipe(tab, kind, p, wheel = false) {
  if (SW.hint && (SW.kind !== kind || SW.tab !== tab)) hideSwipe(false, true);
  const r = tab.webview.getBoundingClientRect();
  if (!SW.hint) {
    SW.hint = h(`<div class="swipe-hint ${kind}">${icon(kind, 20)}</div>`);
    document.body.append(SW.hint);
    Object.assign(SW, { tab, kind });
    if (wheel) {
      // a wheel moves it in steps: it glides between them, from where it starts out of sight
      placeSwipe(SW.hint, kind, r, 0);
      void SW.hint.offsetWidth;
      SW.hint.classList.add('wheel');
    }
  }
  placeSwipe(SW.hint, kind, r, p);
  // (should the page go away mid-swipe, the sign doesn't stay behind)
  clearTimeout(SW.timer);
  SW.timer = setTimeout(() => hideSwipe(false), 1500);
}

function placeSwipe(el, kind, r, p) {
  const t = Math.min(p, 1);
  const reach = t + Math.min(Math.max(0, p - 1), 0.8) * 0.2;
  const x = kind === 'reload' ? r.left + r.width / 2 - 22 : kind === 'back' ? r.left - 44 + reach * 84 : r.right - reach * 84;
  const y = kind === 'reload' ? r.top - 44 + reach * 92 : r.top + r.height / 2 - 22;
  el.style.translate = `${x}px ${y}px`; // (not transform: `scale` would shrink the move with the sign)
  el.style.opacity = String(Math.min(1, t * 2.5));
  el.style.scale = String(0.6 + 0.4 * t);
  if (kind === 'reload') $('svg', el).style.rotate = `${Math.round(p * 300)}deg`;
  el.classList.toggle('ready', p >= 1);
}

// The swipe ended: the sign pops and fades if it went, or shrinks away if not.
function hideSwipe(went, instant = false) {
  const el = SW.hint;
  clearTimeout(SW.timer);
  Object.assign(SW, { hint: null, tab: null, kind: null });
  if (!el) return;
  if (instant) { el.remove(); return; }
  el.style.opacity = '';
  el.style.scale = '';
  el.classList.add(went ? 'went' : 'gone');
  setTimeout(() => el.remove(), 280);
}
