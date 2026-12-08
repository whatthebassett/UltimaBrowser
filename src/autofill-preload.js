// Ultima's addresses and payment cards in web pages. Finds address and card fields, tells main.js when one is focused
// so Ultima can show its menu of saved addresses or cards there (pwfill.js draws it), fills the one you pick, and notices
// a checkout being sent so Ultima can offer to save what you typed. A session preload (see setupSession in main.js)
// that runs in every frame, in the preload's own world, so pages can't see or change it. A saved card reaches it only
// to be filled in, and only into the frame you're typing in and others of that same site (a payment provider's card
// fields, each in its own frame).
//
// Fields are found by what they say they are (autocomplete), else by their names, ids, placeholders and labels, in
// several languages: inputs, text areas and drop-downs, through open shadow roots, with or without a <form>.
const { ipcRenderer, webFrame } = require('electron');

const ORIGIN = (() => {
  if (/^https?:$/.test(location.protocol)) return location.origin;
  try { return /^https?:\/\//.test(self.origin) ? self.origin : null; } catch { return null; }
})();
const TOP = window === window.top;

// ---------- what a field is ----------
const AUTOCOMPLETE = {
  name: 'name', 'given-name': 'given', 'family-name': 'family', 'additional-name': 'middle', organization: 'organization',
  'street-address': 'street', 'address-line1': 'street1', 'address-line2': 'street2', 'address-line3': 'street3',
  'address-level2': 'city', 'address-level1': 'state', 'postal-code': 'postal', country: 'country', 'country-name': 'country',
  tel: 'phone', 'tel-national': 'phone', email: 'email',
  'cc-name': 'ccName', 'cc-given-name': 'ccGiven', 'cc-family-name': 'ccFamily', 'cc-number': 'ccNumber', 'cc-exp': 'ccExp',
  'cc-exp-month': 'ccMonth', 'cc-exp-year': 'ccYear', 'cc-csc': 'ccCsc', 'cc-type': 'ccType',
};
const CARD = new Set(['ccName', 'ccGiven', 'ccFamily', 'ccNumber', 'ccExp', 'ccMonth', 'ccYear', 'ccCsc', 'ccType']);
// by what a field says about itself, in this order (the first that matches wins)
const HINTS = [
  ['ccNumber', /card.?(number|no\b|num)|cc.?(num|no\b)|cardnum|credit.?card|debit.?card|kartennummer|num(e|é)ro.?de.?(la.?)?carte|n(u|ú)mero.?de.?(la.?)?tarjeta|numero.?carta|card.?#/],
  ['ccCsc', /\bcvc|\bcvv|\bcsc\b|cvn|security.?code|card.?verification|verification.?(code|number)|kartenpr(u|ü)f|cryptogramme/],
  ['ccMonth', /(exp|expir|ablauf|venc|valid).{0,12}(month|\bmon\b|\bmm\b|monat|mois|mes\b)|cc.?month|card.?month|\bexp.?m\b/],
  ['ccYear', /(exp|expir|ablauf|venc|valid).{0,12}(year|\byr\b|\byy|jahr|ann(e|é)e|a(n|ñ)o\b)|cc.?year|card.?year|\bexp.?y\b/],
  ['ccExp', /expir|\bexp\b|exp.?date|mm.?\/.?yy|valid.?(thru|through|until)|g(u|ü)ltig|ablauf|vencimiento|date.?d.?expiration|scadenza/],
  ['ccName', /(card|cc).?(holder|name|owner)|name.?on.?(the.?)?card|cardholder|nameoncard|karteninhaber|titular|titulaire/],
  ['email', /e-?mail|courriel|correo/],
  ['postal', /\bzip|postal|post.?code|postcode|\bplz\b|\bcep\b|pin.?code|code.?postal|c(o|ó)digo.?postal/],
  ['city', /\bcity|town\b|locality|suburb|\bort\b|stadt|ville|ciudad|cidade|citt(a|à)|address.?level.?2/],
  ['state', /\bstate\b|province|\bregion\b|county|prefecture|bundesland|provincia|estado|r(e|é)gion|address.?level.?1/],
  ['country', /countr|\bnation\b|\bland\b|\bpays\b|pa(i|í)s\b|staat\b/],
  ['phone', /phone|mobile|\btel\b|telephone|telefon|t(e|é)l(e|é)phone|tel(e|é)fono|\bcell\b|handy/],
  ['street2', /address.?(line)?.?2|addr.?2|address2|street.?2|\bapt|apartment|suite|\bunit\b|building|floor|adresszusatz|compl(e|é)ment/],
  ['street1', /address.?(line)?.?1|addr.?1|address1|street|\baddr\b|address|stra(ss|ß)e|\brue\b|calle|direcci(o|ó)n|endere(c|ç)o|indirizzo|adresse/],
  ['organization', /company|organi[sz]ation|business.?name|\bfirma\b|empresa|soci(e|é)t(e|é)|entreprise/],
  ['given', /first.?name|given.?name|\bfname|forename|vorname|pr(e|é)nom|\bnombre\b(?!.?(de.?)?usuario)/],
  ['family', /last.?name|family.?name|surname|\blname|nachname|apellido|nom.?de.?famille/],
  ['name', /full.?name|your.?name|recipient|contact.?name|^\s*name\b|\bname\s*$|\bnom\b|\bnombre\b/],
];
// never an address or card field: search boxes, codes, logins
const NOT_AF = /search|query|coupon|promo|voucher|gift.?card|captcha|one.?time|\botp\b|2fa|username|user.?name|login|log.?in|password|referral|discount/;

const isEl = (el, name) => el?.localName === name && el.namespaceURI === 'http://www.w3.org/1999/xhtml';
const TEXTISH = new Set(['text', 'email', 'tel', 'number', 'month', '']);
const autocomplete = (el) => (el.getAttribute('autocomplete') || '').toLowerCase().trim();

function attrs(el) {
  let label = '';
  try { label = [...(el.labels || [])].map((l) => l.textContent).join(' '); } catch { /* none */ }
  const by = el.getAttribute('aria-labelledby');
  if (by) label += ` ${by.split(/\s+/).map((id) => el.getRootNode().getElementById?.(id)?.textContent || '').join(' ')}`;
  // a label just before it with no for= (a common way to build forms)
  if (!label.trim()) {
    const prev = el.previousElementSibling;
    if (prev && /^(label|span|div|p)$/.test(prev.localName) && prev.textContent.length < 60) label = prev.textContent;
  }
  return `${el.getAttribute('name') || ''} ${el.id} ${el.getAttribute('placeholder') || ''} ${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('data-testid') || ''} ${label.trim().slice(0, 80)}`
    .replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
}

// a field's type (one of the names above), or null
const kinds = new WeakMap();
function typeOf(el) {
  if (kinds.has(el)) return kinds.get(el);
  let t = null;
  const input = isEl(el, 'input');
  if ((input && TEXTISH.has(el.type)) || isEl(el, 'select') || isEl(el, 'textarea')) {
    const ac = autocomplete(el).split(/\s+/).reverse().find((w) => AUTOCOMPLETE[w]);
    if (ac) t = AUTOCOMPLETE[ac];
    else {
      const a = attrs(el);
      if (!NOT_AF.test(a)) {
        if (input && el.type === 'email') t = 'email';
        else if (input && el.type === 'tel' && !/zip|postal|card|cvc|cvv/.test(a)) t = 'phone';
        else t = HINTS.find(([, re]) => re.test(a))?.[0] || null;
      }
      // a few that can't be what they matched
      if (t === 'street1' && isEl(el, 'textarea')) t = 'street';
      if (t && isEl(el, 'select') && !['country', 'state', 'ccMonth', 'ccYear', 'ccType', 'ccExp'].includes(t)) t = null;
      if (t === 'ccExp' && isEl(el, 'select')) t = /year|yy/.test(attrs(el)) ? 'ccYear' : 'ccMonth';
    }
  }
  kinds.set(el, t);
  return t;
}

function shown(el) {
  if (!el?.isConnected || el.disabled) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  try { return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); } catch { return true; }
}
const editable = (el) => !el.disabled && !el.readOnly;

// ---------- the page, through shadow roots ----------
const up = (n) => (n.parentNode?.nodeType === 11 && n.parentNode.host) || n.parentNode;
function deepFields(root, out = []) {
  for (const el of root.querySelectorAll('*')) {
    if ((el.localName === 'input' && el.type !== 'hidden') || el.localName === 'select' || el.localName === 'textarea') out.push(el);
    if (el.shadowRoot) deepFields(el.shadowRoot, out);
  }
  return out;
}
function deepActive(doc = document) {
  let el = doc.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
}
function within(box, el) {
  for (let n = el; n; n = up(n)) if (n === box) return true;
  return false;
}
function formOf(el) {
  if (el.form) return el.form;
  for (let n = up(el); n && n.nodeType !== 9; n = up(n)) if (n.localName === 'form') return n;
  return null;
}

// The fields that belong with one: its form's, or with no form, those in the smallest part of the page around it that
// holds a few address or card fields (else the whole page).
function groupOf(el) {
  const all = deepFields(document).filter((f) => typeOf(f) && shown(f));
  const form = formOf(el);
  if (form) return all.filter((f) => f === el || formOf(f) === form);
  const loose = all.filter((f) => !formOf(f));
  for (let n = up(el), depth = 0; n && n.nodeType !== 9 && depth < 10; n = up(n), depth += 1) {
    const inside = loose.filter((f) => within(n, f));
    if (inside.length >= 3) return inside;
  }
  return loose;
}
// a sign-in or sign-up form (a password field in it): its email and name fields belong to the password menu
const signInForm = (form) => Boolean(form) && deepFields(form).some((f) => f.type === 'password' && shown(f));

// What a focused field offers: 'card', 'address' or nothing.
function offerFor(el) {
  const t = typeOf(el);
  if (!t || !editable(el) || !shown(el) || t === 'ccCsc' || t === 'street3' || t === 'middle') return null;
  const group = groupOf(el);
  const types = new Set(group.map(typeOf));
  if (CARD.has(t)) {
    // a card number field, or one beside it; a payment provider's frame may hold only the expiry or the name
    return types.has('ccNumber') || !TOP || types.has('ccExp') || types.has('ccMonth') ? 'card' : null;
  }
  if (signInForm(formOf(el))) return null;
  const addr = [...types].filter((x) => x && !CARD.has(x));
  const core = ['street', 'street1', 'city', 'postal', 'state'];
  if (addr.length >= 3 || (addr.length >= 2 && core.includes(t))) return 'address';
  return null;
}

// ---------- filling ----------
const setters = {
  input: Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set,
  textarea: Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set,
  select: Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set,
};
function setValue(el, value) {
  const key = (type) => el.dispatchEvent(new KeyboardEvent(type, { bubbles: true, composed: true, cancelable: true }));
  if (el.localName !== 'select') key('keydown');
  setters[el.localName].call(el, value);
  el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertReplacementText', data: value }));
  if (el.localName !== 'select') key('keyup');
  el.dispatchEvent(new Event('change', { bubbles: true }));
  el.dispatchEvent(new Event('blur', { bubbles: false })); // pages that check a field as you leave it
}

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// the option of a drop-down that is one of `wanted` (by its value or its text); exact matches first
function pickOption(select, wanted) {
  const want = wanted.map(norm).filter(Boolean);
  const opts = [...select.options].filter((o) => !o.disabled);
  for (const w of want) {
    const o = opts.find((x) => norm(x.value) === w || norm(x.textContent) === w);
    if (o) return o;
  }
  for (const w of want.filter((x) => x.length > 3)) {
    const o = opts.find((x) => norm(x.textContent).startsWith(w));
    if (o) return o;
  }
  return null;
}

let REGIONS = null; // country code ↔ name
function regions() {
  if (REGIONS) return REGIONS;
  REGIONS = new Map();
  try {
    const names = [new Intl.DisplayNames(['en'], { type: 'region' }), new Intl.DisplayNames([navigator.language], { type: 'region' })];
    const A = 65;
    for (let i = 0; i < 26; i += 1) {
      for (let j = 0; j < 26; j += 1) {
        const code = String.fromCharCode(A + i, A + j);
        const list = names.map((n) => { try { return n.of(code); } catch { return null; } }).filter((n) => n && n !== code);
        if (list.length) REGIONS.set(code, list);
      }
    }
  } catch { /* without */ }
  return REGIONS;
}
// a country as a code and its names
function countryForms(saved) {
  const s = String(saved || '').trim();
  if (!s) return [];
  const r = regions();
  const code = /^[a-z]{2}$/i.test(s) ? s.toUpperCase() : [...r].find(([, names]) => names.some((n) => norm(n) === norm(s)))?.[0];
  const extra = code === 'US' ? ['USA', 'United States of America'] : code === 'GB' ? ['UK', 'Great Britain'] : [];
  return [s, ...(code ? [code, ...(r.get(code) || [])] : []), ...extra];
}
const US_STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Labrador', NS: 'Nova Scotia', ON: 'Ontario', PE: 'Prince Edward Island', QC: 'Quebec', SK: 'Saskatchewan' };
function stateForms(saved) {
  const s = String(saved || '').trim();
  if (!s) return [];
  const abbr = US_STATES[s.toUpperCase()] ? s.toUpperCase() : Object.keys(US_STATES).find((k) => norm(US_STATES[k]) === norm(s));
  return abbr ? [s, abbr, US_STATES[abbr]] : [s];
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NETWORKS = { visa: ['Visa'], mastercard: ['Mastercard', 'MasterCard', 'MC'], amex: ['American Express', 'Amex', 'AMEX'], discover: ['Discover'], jcb: ['JCB'], diners: ['Diners Club', 'Diners'], unionpay: ['UnionPay', 'China UnionPay'] };

// a card's expiry as one field expects it (its placeholder, length or type says how)
function expiryText(el, month, year) {
  const mm = String(month).padStart(2, '0');
  const yyyy = String(year);
  if (el.type === 'month') return `${yyyy}-${mm}`;
  const hint = `${el.getAttribute('placeholder') || ''} ${attrs(el)}`.toLowerCase();
  const max = el.maxLength > 0 ? el.maxLength : 0;
  const long = /yyyy|aaaa|jjjj/.test(hint) || max === 7 || max === 9;
  const sep = (hint.match(/m{1,2}(\s*[/\-.]\s*|\s+)[ya]/) || [])[1] || (max === 4 ? '' : '/'); // as its placeholder spaces it
  return `${mm}${sep}${long ? yyyy : yyyy.slice(2)}`;
}

// the value for a field of type `t`, from an address or a card
function valueFor(el, t, entry, kind) {
  const select = el.localName === 'select';
  if (kind === 'card') {
    const [first, ...rest] = String(entry.name || '').trim().split(/\s+/);
    switch (t) {
      case 'ccNumber': return entry.number;
      case 'ccName': return entry.name;
      case 'ccGiven': return rest.length ? first : entry.name;
      case 'ccFamily': return rest.join(' ');
      case 'ccExp': return entry.expMonth && entry.expYear ? expiryText(el, entry.expMonth, entry.expYear) : '';
      case 'ccMonth': {
        if (!entry.expMonth) return '';
        const m = Number(entry.expMonth);
        if (select) return pickOption(el, [String(m).padStart(2, '0'), String(m), MONTHS[m - 1], MONTHS[m - 1].slice(0, 3), `${String(m).padStart(2, '0')} - ${MONTHS[m - 1]}`])?.value ?? '';
        return String(m).padStart(2, '0');
      }
      case 'ccYear': {
        if (!entry.expYear) return '';
        const y = String(entry.expYear);
        if (select) return pickOption(el, [y, y.slice(2)])?.value ?? '';
        const short = el.maxLength === 2 || /\byy\b|^yy$/.test((el.getAttribute('placeholder') || '').toLowerCase());
        return short ? y.slice(2) : y;
      }
      case 'ccType': return select ? pickOption(el, NETWORKS[entry.network] || [])?.value ?? '' : '';
      default: return '';
    }
  }
  const [first, ...rest] = String(entry.name || '').trim().split(/\s+/);
  switch (t) {
    case 'name': return entry.name;
    case 'given': return rest.length ? first : entry.name;
    case 'family': return rest.length ? rest[rest.length - 1] : '';
    case 'organization': return entry.organization;
    case 'street': return [entry.street1, entry.street2].filter(Boolean).join(el.localName === 'textarea' ? '\n' : ', ');
    case 'street1': return entry.street1;
    case 'street2': return entry.street2;
    case 'city': return entry.city;
    case 'postal': return entry.postal;
    case 'phone': return entry.phone;
    case 'email': return entry.email;
    case 'state': return select ? pickOption(el, stateForms(entry.state))?.value ?? '' : entry.state;
    case 'country': {
      if (select) return pickOption(el, countryForms(entry.country))?.value ?? '';
      const forms = countryForms(entry.country);
      return /^[a-z]{2}$/i.test(entry.country) ? (forms[2] || entry.country) : entry.country;
    }
    default: return '';
  }
}

function glow(els, accent) {
  const c = /^#[0-9a-f]{3,8}$/i.test(accent || '') ? accent : '#8b5cf6';
  for (const el of els) {
    try { el.animate([{ boxShadow: `0 0 0 2px ${c}, 0 0 14px ${c}66` }, { boxShadow: `0 0 0 2px ${c}00, 0 0 14px ${c}00` }], { duration: 1100, easing: 'ease-out' }); } catch { /* fine */ }
  }
}

let current = null; // { el, kind }: the field the menu is for
let menu = { open: false, selected: false };
let quiet = { until: 0, els: new Set() };

// Fills an address or a card: into the fields that go with the focused one (in this frame, the one you're typing in),
// or (a payment provider's other frames) into every card field here. Fields you've typed in are left as they are,
// except the one you're in; a card's security code is never filled.
function fill(kind, entry, accent) {
  const focus = current?.el?.isConnected ? current.el : null;
  const fields = focus ? groupOf(focus) : deepFields(document).filter((f) => typeOf(f) && shown(f));
  const done = [];
  for (const el of fields) {
    const t = typeOf(el);
    if (!t || t === 'ccCsc' || !editable(el) || (kind === 'card') !== CARD.has(t)) continue;
    if (el !== focus && el.localName !== 'select' && el.value.trim()) continue;
    const v = valueFor(el, t, entry, kind);
    if (!v) continue;
    if (el.value !== v) setValue(el, v);
    done.push([el, v]);
  }
  quiet = { until: Date.now() + 1200, els: new Set(done.map(([el]) => el)) };
  glow(done.map(([el]) => el), accent);
  // a page that redraws its form as it hears one field (a country that changes the state list) can clear the next
  setTimeout(() => {
    for (const [el, v] of done) {
      if (!el.isConnected || !editable(el)) continue;
      if (el.localName === 'select' && el.value !== v) { const again = valueFor(el, typeOf(el), entry, kind); if (again) setValue(el, again); }
      else if (el.localName !== 'select' && el.value === '') setValue(el, v);
    }
  }, 250);
  return done.length > 0;
}

ipcRenderer.on('ultima:af-fill', (_e, { token, kind, entry, origin, accent }) => {
  let ok = false;
  if (ORIGIN && (!origin || origin === ORIGIN) && (kind === 'card' || kind === 'address')) {
    try { ok = fill(kind, entry || {}, accent); } catch { /* the page changed under us */ }
  }
  ipcRenderer.send('ultima:af-filled', { token, ok });
});

// ---------- where a field is, in the page's window ----------
const offsetWaiters = new Map();
function frameOffset() {
  if (TOP) return Promise.resolve({ x: 0, y: 0 });
  return new Promise((resolve) => {
    const id = Math.random().toString(36).slice(2);
    offsetWaiters.set(id, resolve);
    window.parent.postMessage({ ultimaAfOffset: 'ask', id }, '*');
    setTimeout(() => { if (offsetWaiters.delete(id)) resolve(null); }, 400);
  });
}
window.addEventListener('message', async (e) => {
  const d = e.data;
  if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !d.ultimaAfOffset) return;
  if (d.ultimaAfOffset === 'ask') {
    const all = [];
    const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'iframe' || el.localName === 'frame') all.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
    walk(document);
    const frame = all.find((f) => f.contentWindow === e.source);
    const own = frame && await frameOffset();
    if (!own) return;
    const r = frame.getBoundingClientRect();
    e.source.postMessage({ ultimaAfOffset: 'answer', id: d.id, x: own.x + r.left + frame.clientLeft, y: own.y + r.top + frame.clientTop }, '*');
  } else if (d.ultimaAfOffset === 'answer' && e.source === window.parent && offsetWaiters.has(d.id)) {
    offsetWaiters.get(d.id)({ x: Number(d.x) || 0, y: Number(d.y) || 0 });
    offsetWaiters.delete(d.id);
  }
});
async function rectOf(el) {
  const off = await frameOffset();
  if (!off || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  const z = webFrame.getZoomFactor();
  return { x: (off.x + r.left) * z, y: (off.y + r.top) * z, width: r.width * z, height: r.height * z };
}

// ---------- the menu at a field ----------
async function report(el, kind) {
  current = { el, kind };
  const rect = await rectOf(el);
  if (rect && current?.el === el) ipcRenderer.send('ultima:af-field', { kind, rect });
}
function leave() {
  if (!current) return;
  current = null;
  ipcRenderer.send('ultima:af-blur');
}

let focusSeq = 0;
function onFocus(el) {
  const seq = ++focusSeq;
  let tries = 0;
  const look = () => {
    if (seq !== focusSeq || !el?.isConnected || deepActive() !== el) return;
    if (!shown(el) && tries++ < 10) { setTimeout(look, 100); return; }
    const kind = offerFor(el);
    if (!kind) { leave(); return; }
    if (Date.now() < quiet.until && quiet.els.has(el)) { current = { el, kind }; return; }
    report(el, kind);
  };
  setTimeout(look, 0);
}

let follow = null;
let lastRect = '';
function following(on) {
  clearInterval(follow);
  follow = null;
  if (!on) return;
  lastRect = '';
  follow = setInterval(async () => {
    if (!current) { following(false); return; }
    if (!current.el.isConnected || !shown(current.el)) { leave(); following(false); return; }
    const rect = await rectOf(current.el);
    const key = rect && [rect.x, rect.y, rect.width, rect.height].map(Math.round).join();
    if (rect && key !== lastRect) { lastRect = key; ipcRenderer.send('ultima:af-move', rect); }
  }, 150);
}

ipcRenderer.on('ultima:af-menu', (_e, state) => {
  menu = { open: Boolean(state?.open), selected: Boolean(state?.selected) };
  if (menu.open !== Boolean(follow)) following(menu.open);
});

// ---------- noticing a checkout ----------
// When a form with an address or a card is sent (submitted, its button clicked, Enter), main.js hears what was typed
// and offers to save it. A payment provider's card fields sit in their own frames, which never see the page's button:
// they tell main.js what's in them as it's typed, and main.js puts it together with the page's checkout.
const PAY_HINT = /pay|order|buy|purchase|checkout|check out|place|confirm|continue|next|submit|save|complete|subscribe|donate|ship|deliver|kaufen|bestellen|payer|pagar|comprar|weiter/;
function readGroup(fields) {
  const address = {};
  const card = {};
  const text = (el) => (el.localName === 'select' ? (el.selectedOptions[0]?.textContent || el.value) : el.value).trim();
  for (const el of fields) {
    const t = typeOf(el);
    const v = el.localName === 'select' && el.selectedIndex <= 0 && !el.value ? '' : text(el);
    if (!t || !v) continue;
    if (t === 'ccNumber') card.number = v.replace(/\D/g, '');
    else if (t === 'ccName') card.name = v;
    else if (t === 'ccGiven') card.name = `${v} ${card.name || ''}`.trim();
    else if (t === 'ccFamily') card.name = `${card.name || ''} ${v}`.trim();
    else if (t === 'ccMonth') card.expMonth = Number(el.localName === 'select' ? (el.value.match(/\d+/) || [MONTHS.findIndex((m) => norm(v).startsWith(norm(m).slice(0, 3))) + 1])[0] : v.replace(/\D/g, '')) || undefined;
    else if (t === 'ccYear') card.expYear = Number((el.value.match(/\d{2,4}/) || v.match(/\d{2,4}/) || [])[0]) || undefined;
    else if (t === 'ccExp') {
      const m = v.match(/^(\d{4})-(\d{1,2})$/) || null;
      const parts = m ? [m[2], m[1]] : v.split(/\D+/).filter(Boolean);
      if (parts.length === 1 && /^\d{4}$|^\d{6}$/.test(parts[0])) { card.expMonth = Number(parts[0].slice(0, 2)); card.expYear = Number(parts[0].slice(2)); }
      else if (parts.length >= 2) { card.expMonth = Number(parts[0]); card.expYear = Number(parts[1]); }
    } else if (t === 'name') address.name = v;
    else if (t === 'given') address.name = `${v} ${address.name || ''}`.trim();
    else if (t === 'family') address.name = `${address.name || ''} ${v}`.trim();
    else if (t === 'street') { const [a, ...b] = v.split(/\n+/); address.street1 = a; if (b.length) address.street2 = b.join(', '); }
    else if (t === 'country') address.country = el.localName === 'select' && /^[a-z]{2}$/i.test(el.value) ? el.value.toUpperCase() : v;
    else if (t === 'state') address.state = el.localName === 'select' && v.length > 3 && US_STATES[el.value?.toUpperCase()] ? el.value.toUpperCase() : v;
    else if (['organization', 'street1', 'street2', 'city', 'postal', 'phone', 'email'].includes(t)) address[t] = v;
  }
  return { address, card };
}

let lastSent = '';
function capture(node) {
  const start = node.localName === 'form' ? node.elements[0] || node : node;
  const fields = (node.localName === 'form' ? deepFields(node) : groupOf(start)).filter((f) => typeOf(f));
  const { address, card } = readGroup(fields);
  const out = {};
  if (card.number || card.expMonth || card.name) out.card = card;
  if (address.street1 && (address.city || address.postal)) out.address = address;
  // (sent even with nothing in it: a payment provider's frames may hold the card)
  const key = JSON.stringify(out);
  if (key === lastSent) return;
  lastSent = key;
  setTimeout(() => { if (lastSent === key) lastSent = ''; }, 1500);
  ipcRenderer.send('ultima:af-submit', out);
}

// a card field in a frame (not the page itself): what's in it, as it changes
function shareCardParts(el) {
  if (TOP) return;
  const t = typeOf(el);
  if (!CARD.has(t) || t === 'ccCsc') return;
  const { card } = readGroup(deepFields(document).filter((f) => CARD.has(typeOf(f))));
  ipcRenderer.send('ultima:af-parts', card);
}

if (ORIGIN) {
  document.addEventListener('focusin', (e) => onFocus(e.composedPath()[0]), true);
  document.addEventListener('focusout', (e) => {
    if (current && e.composedPath()[0] === current.el) { focusSeq += 1; ipcRenderer.send('ultima:af-blur'); }
  }, true);
  document.addEventListener('mousedown', (e) => {
    const el = e.composedPath()[0];
    if (e.button === 0 && el === deepActive() && !menu.open) { quiet.until = 0; onFocus(el); }
  }, true);
  document.addEventListener('input', (e) => {
    const el = e.composedPath()[0];
    if (current && el === current.el && e.isTrusted && menu.open) ipcRenderer.send('ultima:af-blur'); // typing your own closes the menu
  }, true);
  document.addEventListener('change', (e) => shareCardParts(e.composedPath()[0]), true);
  window.addEventListener('scroll', () => {
    if (!current || !menu.open) return;
    requestAnimationFrame(async () => { const rect = current && await rectOf(current.el); if (rect) ipcRenderer.send('ultima:af-move', rect); });
  }, { capture: true, passive: true });
  window.addEventListener('pagehide', () => { if (current) ipcRenderer.send('ultima:af-blur'); });
  window.addEventListener('keydown', (e) => {
    if (!current || e.composedPath()[0] !== current.el || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const key = e.key;
    if (!menu.open) {
      if (key === 'ArrowDown' && current.el.localName !== 'select') { e.preventDefault(); e.stopImmediatePropagation(); quiet.until = 0; report(current.el, current.kind); }
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Escape' || (key === 'Enter' && menu.selected)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      ipcRenderer.send('ultima:af-key', key);
    } else if (key === 'Tab') ipcRenderer.send('ultima:af-blur');
  }, true);
  document.addEventListener('submit', (e) => { if (e.target?.localName === 'form') capture(e.target); }, true);
  document.addEventListener('click', (e) => {
    const b = e.composedPath()[0]?.closest?.('button, input[type=submit], input[type=image], input[type=button], [role=button], a');
    if (!b) return;
    const label = `${b.textContent} ${b.value || ''} ${b.getAttribute('aria-label') || ''} ${b.id} ${b.getAttribute('class') || ''}`.toLowerCase();
    const form = formOf(b);
    if (form ? (b.type === 'submit' || b.type === 'image' || PAY_HINT.test(label)) : PAY_HINT.test(label)) capture(form || b);
  }, true);
  document.addEventListener('keydown', (e) => {
    const el = e.composedPath()[0];
    if (e.key === 'Enter' && isEl(el, 'input') && !e.isComposing && typeOf(el)) capture(formOf(el) || el);
  }, true);
}
