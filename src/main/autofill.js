// Addresses and payment cards in web pages, the main process's side. autofill-preload.js reports address and card
// fields in every page and frame; this has the window draw its menu there (renderer/pwfill.js, the same menu as saved
// logins), fills the address or card picked into that frame (and others of the same site, for a payment provider's
// card fields), and after a checkout, offers to save the address or card typed. They're kept, encrypted, in data.js.
const { ipcMain, webFrameMain, webContents } = require('electron');
const { hostOf, validCardNumber, cardNetwork } = require('./data');

const NETWORK_NAMES = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', jcb: 'JCB', diners: 'Diners Club', unionpay: 'UnionPay', card: 'Card' };
const DRAFT_WAIT = 10 * 60000; // what a payment provider's card fields held is kept this long for the checkout
const mmyy = (c) => (c.expMonth && c.expYear ? `${String(c.expMonth).padStart(2, '0')}/${String(c.expYear).slice(-2)}` : '');

function initAutofill({ data, settings, windowOf, sendTo, isPrivate }) {
  const frameUrl = (frame) => {
    if (!frame || frame.detached) return '';
    if (/^https?:/i.test(frame.url)) return frame.url;
    return /^https?:\/\//i.test(frame.origin || '') ? `${frame.origin}/` : '';
  };
  // cards only on pages sent privately (https), or on this computer
  const secure = (url) => {
    try {
      const u = new URL(url);
      return u.protocol === 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$/.test(u.hostname);
    } catch { return false; }
  };
  const pageOf = (e) => {
    const wc = e.sender;
    return !wc.isDestroyed() && wc.getType() === 'webview' && windowOf(wc) && frameUrl(e.senderFrame) ? wc : null;
  };
  const frameIn = (wc, ids) => {
    if (!Array.isArray(ids)) return null;
    const frame = webFrameMain.fromId(Number(ids[0]), Number(ids[1]));
    return frame && !frame.detached && wc.mainFrame.framesInSubtree.includes(frame) ? frame : null;
  };
  const pageById = (sender, id) => {
    const wc = webContents.fromId(Number(id));
    return wc && !wc.isDestroyed() && windowOf(wc) && windowOf(wc) === windowOf(sender) ? wc : null;
  };
  const on = (kind) => settings.data[kind === 'card' ? 'autofillCards' : 'autofillAddresses'] !== false;

  // ---- the menu at a field ----
  const addressLine = (a) => [a.street1, a.city, a.state, a.postal].filter(Boolean).join(', ');
  async function entriesFor(kind) {
    if (kind === 'card') {
      return data.listCards().map((c) => ({
        id: c.id, network: c.network, title: `${NETWORK_NAMES[c.network] || 'Card'} •••• ${c.last4}`,
        sub: [c.nickname, mmyy(c) && `Expires ${mmyy(c)}`].filter(Boolean).join(' · '),
      }));
    }
    return (await data.listAddresses()).map((a) => ({ id: a.id, title: a.name || a.organization || a.street1 || a.email, sub: addressLine(a) || a.email || a.phone }));
  }

  ipcMain.on('ultima:af-field', async (e, d) => {
    const wc = pageOf(e);
    const kind = d?.kind === 'card' || d?.kind === 'address' ? d.kind : null;
    const r = d?.rect;
    if (!wc || !kind || !r || ![r.x, r.y, r.width, r.height].every(Number.isFinite)) return;
    const url = frameUrl(e.senderFrame);
    const frame = [e.senderFrame.processId, e.senderFrame.routingId];
    const w = windowOf(wc);
    const entries = on(kind) && (kind !== 'card' || secure(url)) ? await entriesFor(kind) : [];
    if (!entries.length || wc.isDestroyed()) { sendTo(w, 'pw-field', { webContentsId: wc.id, close: true }); return; }
    sendTo(w, 'pw-field', { webContentsId: wc.id, frame, source: 'af', kind, entries, site: hostOf(url), rect: { x: r.x, y: r.y, width: r.width, height: r.height } });
  });
  const relay = (from, to, payload) => ipcMain.on(from, (e, value) => {
    const wc = pageOf(e);
    if (wc) sendTo(windowOf(wc), to, { webContentsId: wc.id, ...payload(value) });
  });
  relay('ultima:af-blur', 'pw-field-blur', () => ({}));
  relay('ultima:af-key', 'pw-field-key', (v) => ({ key: ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(v) ? v : null }));
  relay('ultima:af-move', 'pw-field-move', (r) => ({ rect: r && [r.x, r.y, r.width, r.height].every(Number.isFinite) ? r : null }));

  ipcMain.handle('autofill:field-menu', (e, { webContentsId, frame, open, selected }) => {
    const wc = pageById(e.sender, webContentsId);
    const f = wc && frameIn(wc, frame);
    try { f?.send('ultima:af-menu', { open: Boolean(open), selected: Boolean(selected) }); } catch { /* gone */ }
  });

  // ---- filling ----
  const fills = new Map();
  let fillSeq = 0;
  ipcMain.on('ultima:af-filled', (_e, d) => { fills.get(d?.token)?.(Boolean(d.ok)); fills.delete(d?.token); });
  const fillFrame = (frame, kind, entry) => new Promise((resolve) => {
    fillSeq += 1;
    const token = fillSeq;
    fills.set(token, resolve);
    try { frame.send('ultima:af-fill', { token, kind, entry, origin: frame.origin, accent: settings.data.accent }); } catch { fills.delete(token); resolve(false); return; }
    setTimeout(() => { if (fills.delete(token)) resolve(false); }, 2000);
  });

  // Into the frame you're typing in, and the page's other frames of that same site (never another site's).
  async function fillAutofill(wc, frame, kind, id) {
    if (!on(kind) || (kind === 'card' && !secure(frameUrl(frame)))) return false;
    const entry = kind === 'card' ? await data.getCard(id) : await data.getAddress(id);
    if (!entry || wc.isDestroyed() || frame.detached) return false;
    const fill = kind === 'card'
      ? { number: entry.number, name: entry.name, expMonth: entry.expMonth, expYear: entry.expYear, network: entry.network }
      : entry;
    const frames = [frame, ...wc.mainFrame.framesInSubtree.filter((f) => f !== frame && !f.detached && f.origin && f.origin === frame.origin)];
    const results = await Promise.all(frames.map((f) => fillFrame(f, kind, fill)));
    const ok = results.some(Boolean);
    if (ok) data.markAutofillUsed(kind, id);
    return ok;
  }
  ipcMain.handle('autofill:field-fill', (e, { webContentsId, frame, kind, id }) => {
    const wc = pageById(e.sender, webContentsId);
    const f = wc && frameIn(wc, frame);
    return f && (kind === 'card' || kind === 'address') ? fillAutofill(wc, f, kind, id) : false;
  });

  // ---- noticing a checkout, and offering to save ----
  const drafts = new Map(); // webContents id → { card, at }: what a payment provider's card fields held
  const watched = new WeakSet();
  const forget = (wc) => {
    if (watched.has(wc)) return;
    watched.add(wc);
    wc.once('destroyed', () => drafts.delete(wc.id));
  };
  const cleanCard = (c) => ({
    number: String(c?.number || '').replace(/\D/g, '').slice(0, 19),
    name: String(c?.name || '').trim().slice(0, 200),
    expMonth: Math.min(12, Math.max(0, Number(c?.expMonth) || 0)) || undefined,
    expYear: (() => { const y = Number(c?.expYear) || 0; return y ? (y < 100 ? 2000 + y : y) : undefined; })(),
  });
  ipcMain.on('ultima:af-parts', (e, card) => {
    const wc = pageOf(e);
    if (!wc || !secure(frameUrl(e.senderFrame))) return;
    const was = drafts.get(wc.id)?.card || {};
    const next = cleanCard(card);
    drafts.set(wc.id, { card: { ...was, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) }, at: Date.now() });
    forget(wc);
  });

  const offers = new Map(); // token → { kind, value, id? }
  let offerSeq = 0;
  const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

  async function decideCard(card) {
    if (!validCardNumber(card.number)) return null;
    for (const c of data.listCards()) {
      if (c.last4 !== card.number.slice(-4)) continue;
      const full = await data.getCard(c.id);
      if (full?.number !== card.number) continue;
      // known: offered again only for a new expiry date
      const newer = card.expMonth && card.expYear && (card.expMonth !== c.expMonth || card.expYear !== c.expYear);
      return newer ? { kind: 'card', update: true, id: c.id } : null;
    }
    return { kind: 'card' };
  }
  async function decideAddress(a) {
    const known = await data.listAddresses();
    const match = known.find((k) => same(k.street1, a.street1) && (same(k.postal, a.postal) || same(k.city, a.city)));
    if (!match) return { kind: 'address' };
    const changed = ['name', 'organization', 'street2', 'phone', 'email', 'state', 'country'].some((f) => a[f] && !same(a[f], match[f]));
    return changed ? { kind: 'address', update: true, id: match.id, base: match } : null;
  }

  ipcMain.on('ultima:af-submit', async (e, d) => {
    const wc = pageOf(e);
    if (!wc || isPrivate(wc)) return;
    const url = frameUrl(e.senderFrame);
    const draft = drafts.get(wc.id);
    let card = cleanCard(d?.card);
    if (draft && Date.now() - draft.at < DRAFT_WAIT) card = { ...draft.card, ...Object.fromEntries(Object.entries(card).filter(([, v]) => v)) };
    const found = [];
    if (on('card') && card.number && (secure(url) || draft)) {
      const c = await decideCard(card);
      if (c) found.push({ ...c, value: card });
      drafts.delete(wc.id);
    }
    if (on('address') && d?.address && typeof d.address === 'object') {
      const a = Object.fromEntries(Object.entries(d.address).map(([k, v]) => [k, String(v || '').slice(0, 300)]));
      const r = await decideAddress(a);
      if (r) found.push({ ...r, value: r.base ? { ...r.base, ...Object.fromEntries(Object.entries(a).filter(([, v]) => v)) } : a });
    }
    if (!found.length || wc.isDestroyed()) return;
    offerSeq += 1;
    const token = offerSeq;
    offers.set(token, found);
    setTimeout(() => offers.delete(token), 30 * 60000);
    // the window sees what it shows: a card's network, last four digits, expiry and name, never its number
    sendTo(windowOf(wc), 'af-offer', {
      token, webContentsId: wc.id, site: hostOf(url),
      items: found.map((f) => (f.kind === 'card'
        ? { kind: 'card', update: Boolean(f.update), network: cardNetwork(f.value.number), last4: f.value.number.slice(-4), exp: mmyy(f.value), name: f.value.name }
        : { kind: 'address', update: Boolean(f.update), value: f.value })),
    });
  });

  // the window's answer: which of the offered ones to save (and a card's nickname)
  ipcMain.handle('autofill:offer-answer', async (_e, { token, save = [], nickname } = {}) => {
    const found = offers.get(token);
    offers.delete(token);
    if (!found) return [];
    const saved = [];
    for (const [i, f] of found.entries()) {
      if (!save.includes(i)) continue;
      if (f.kind === 'card') saved.push(await data.saveCard({ ...(f.id ? { id: f.id } : {}), ...f.value, ...(nickname ? { nickname } : {}) }));
      else saved.push(await data.saveAddress({ ...(f.id ? { id: f.id } : {}), ...f.value }));
    }
    return saved.filter(Boolean).map((s) => s.id);
  });

  // ---- Settings → Addresses and cards ----
  ipcMain.handle('autofill:list', async () => ({ addresses: await data.listAddresses(), cards: data.listCards() }));
  ipcMain.handle('autofill:save-address', (_e, a) => data.saveAddress(a || {}));
  // (a card's number comes from the window only when typed there; left empty, the saved one stays)
  ipcMain.handle('autofill:save-card', (_e, c) => data.saveCard({ ...(c || {}), ...(c?.number ? {} : { number: undefined }) }));
  ipcMain.handle('autofill:delete', (_e, { kind, id } = {}) => data.deleteAutofill(kind === 'card' ? 'card' : 'address', id));

  return { fillAutofill };
}

module.exports = { initAutofill, NETWORK_NAMES };
