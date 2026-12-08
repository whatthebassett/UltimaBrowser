// Addresses and payment cards, the window's side (main's is autofill.js, the page's autofill-preload.js; the menu at a
// field is pwfill.js's, shared with saved logins):
// - "Save card?" / "Save address?" after a checkout
// - Settings → Addresses and cards: the saved ones, to add, edit and delete
// A card's number never comes here: the window sees its network, last four digits, expiry and name.
const AF = { offer: null, list: { addresses: [], cards: [] } };

const CARD_NAMES = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', discover: 'Discover', jcb: 'JCB', diners: 'Diners Club', unionpay: 'UnionPay', card: 'Card' };
const CARD_SHORT = { visa: 'VISA', mastercard: 'MC', amex: 'AMEX', discover: 'DISC', jcb: 'JCB', diners: 'DC', unionpay: 'UP', card: '' };
// a small card in the network's colors
function cardBadge(network) {
  const n = CARD_SHORT[network] !== undefined ? network : 'card';
  return `<span class="af-badge af-${n}">${CARD_SHORT[n] ? esc(CARD_SHORT[n]) : icon('card', 13)}</span>`;
}
const cardExp = (c) => (c.expMonth && c.expYear ? `${String(c.expMonth).padStart(2, '0')}/${String(c.expYear).slice(-2)}` : '');
// a country saved as its code (US) shows by its name
const countryName = (c) => { try { return /^[a-z]{2}$/i.test(c || '') ? new Intl.DisplayNames([navigator.language, 'en'], { type: 'region' }).of(c.toUpperCase()) : c; } catch { return c; } };
const addressLines = (a) => [
  a.name, a.organization, a.street1, a.street2, [a.city, [a.state, a.postal].filter(Boolean).join(' ')].filter(Boolean).join(', '), countryName(a.country), a.phone, a.email,
].filter(Boolean);

function initAutofill() {
  window.ultima.on('af-offer', onAutofillOffer);
}

// ---------- "Save card?" / "Save address?" ----------
function onAutofillOffer(o) {
  const tab = B.tabs.find((t) => ready(t) && t.webview.getWebContentsId() === o.webContentsId);
  if (!tab || tab !== activeTab() || !o.items?.length) return;
  closeAutofillOffer();
  const many = o.items.length > 1;
  const card = o.items.find((i) => i.kind === 'card');
  const title = many ? 'Save your details?' : card ? (card.update ? 'Update card?' : 'Save card?') : (o.items[0].update ? 'Update address?' : 'Save address?');
  const row = (it, i) => {
    const check = many ? `<input type="checkbox" checked data-af-pick="${i}" aria-label="Save this">` : '';
    if (it.kind === 'card') {
      return `<label class="af-offer-item">${check}<span class="af-cardvis">${cardBadge(it.network)}<span class="af-cardvis-num">•••• ${esc(it.last4)}</span>
        <span class="af-cardvis-meta">${esc([it.name, it.exp && `Expires ${it.exp}`].filter(Boolean).join(' · ') || CARD_NAMES[it.network] || 'Card')}</span></span></label>
        ${it.update ? '' : '<label class="dlg-field"><span>Nickname (optional)</span><input class="field" data-af-nick spellcheck="false" autocomplete="off" maxlength="60" placeholder="e.g. Work card"></label>'}`;
    }
    return `<label class="af-offer-item">${check}<span class="af-addr">${icon('mapPin', 15)}<span>${addressLines(it.value).map((l) => esc(l)).join('<br>')}</span></span></label>`;
  };
  const el = h(`<div class="wp-pop pw-offer af-offer" role="dialog" aria-label="${esc(title)}">
    <div class="wp-head"><span class="wp-star">${icon(card ? 'card' : 'mapPin', 16)}</span>${esc(title)}</div>
    <div class="af-offer-items">${o.items.map(row).join('')}</div>
    <div class="af-offer-note">${card ? 'The card’s security code is never saved.' : 'Saved on this computer, encrypted.'}</div>
    <div class="wp-buttons"><span></span><span class="pw-offer-right"><button class="btn" data-act="later">Not now</button><button class="btn primary" data-act="save">${o.items.every((i) => i.update) ? 'Update' : 'Save'}</button></span></div>
  </div>`);
  document.body.append(el);
  AF.offer = { el, o };
  placeOfferPopup(el); // under the key button (pwfill.js)
  el.addEventListener('click', (e) => { const act = e.target.closest('[data-act]')?.dataset.act; if (act) answerAutofillOffer(act); });
  el.addEventListener('keydown', (e) => {
    if (matchesKey(e, 'dialog.cancel')) { e.preventDefault(); e.stopPropagation(); answerAutofillOffer('later'); }
    else if (matchesKey(e, 'dialog.confirm') && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); e.stopPropagation(); answerAutofillOffer('save'); }
  });
  $('.btn.primary', el).focus();
}

async function answerAutofillOffer(act) {
  const p = AF.offer;
  if (!p) return;
  const { el, o } = p;
  const picks = o.items.length > 1 ? $$('[data-af-pick]', el).filter((c) => c.checked).map((c) => Number(c.dataset.afPick)) : [0];
  const nickname = $('[data-af-nick]', el)?.value.trim() || '';
  closeAutofillOffer();
  const saved = await window.ultima.answerAutofillOffer({ token: o.token, save: act === 'save' ? picks : [], nickname });
  if (act === 'save' && saved.length) {
    const kinds = picks.map((i) => o.items[i].kind);
    toast(kinds.length > 1 ? 'Address and card saved' : kinds[0] === 'card' ? (o.items[picks[0]].update ? 'Card updated' : 'Card saved') : (o.items[picks[0]].update ? 'Address updated' : 'Address saved'),
      { label: 'View', run: () => openInternal('settings#autofill') });
    rerenderIfShowing('settings');
  }
}

function closeAutofillOffer() {
  const p = AF.offer;
  if (!p) return;
  AF.offer = null;
  p.el.classList.add('out');
  setTimeout(() => p.el.remove(), 140);
}

// ---------- Settings → Addresses and cards ----------
async function pageAutofill(root) {
  AF.list = await window.ultima.listAutofill();
  const { addresses, cards } = AF.list;
  const sw = (key) => `<button class="switch ${B.settings[key] !== false ? 'on' : ''}" data-afswitch="${key}" role="switch" aria-checked="${B.settings[key] !== false}"></button>`;
  const actions = (kind, id) => `<span class="af-row-actions"><button class="icon-btn" data-af-edit="${kind}:${esc(id)}" title="Edit">${icon('edit', 15)}</button>
    <button class="icon-btn" data-af-del="${kind}:${esc(id)}" title="Delete">${icon('trash', 15)}</button></span>`;
  root.innerHTML = `<div class="page af-page">
    ${sGroup('Payment cards', [
      ...cards.map((c) => sRow(`<span class="af-row-title">${cardBadge(c.network)}${esc(CARD_NAMES[c.network] || 'Card')} •••• ${esc(c.last4)}</span>`,
        esc([c.nickname, cardExp(c) && `Expires ${cardExp(c)}`].filter(Boolean).join(' · ')), actions('card', c.id))),
      cards.length ? '' : sRow('No saved cards', 'Cards you save at checkout show up here.', ''),
      sRow('', '', `<button class="btn" data-af-add="card">${icon('plus', 14)} Add card</button>`),
    ])}
    ${sGroup('Addresses', [
      ...addresses.map((a) => sRow(`<span class="af-row-title">${icon('mapPin', 15)}${esc(a.name || a.organization || a.street1 || a.email || 'Address')}</span>`,
        esc(addressLines({ ...a, name: '' }).slice(0, 4).join(', ')), actions('address', a.id))),
      addresses.length ? '' : sRow('No saved addresses', 'Addresses you save when you fill out a form show up here.', ''),
      sRow('', '', `<button class="btn" data-af-add="address">${icon('plus', 14)} Add address</button>`),
    ])}
    ${sGroup('Options', [
      sRow('Save and fill payment cards', 'Offer your saved cards at card fields, and ask to save new ones after a checkout. A card’s security code is never saved.', sw('autofillCards')),
      sRow('Save and fill addresses', 'Offer your saved addresses at address forms, and ask to save new ones.', sw('autofillAddresses')),
    ])}</div>`;
  root.onclick = async (e) => {
    const s = e.target.closest('[data-afswitch]');
    if (s) {
      const key = s.dataset.afswitch;
      B.settings[key] = B.settings[key] === false;
      window.ultima.setSettings({ [key]: B.settings[key] });
      pageAutofill(root);
      return;
    }
    const add = e.target.closest('[data-af-add]')?.dataset.afAdd;
    if (add) { if (await (add === 'card' ? editCard(null) : editAddress(null))) pageAutofill(root); return; }
    const edit = e.target.closest('[data-af-edit]')?.dataset.afEdit;
    if (edit) {
      const [kind, id] = edit.split(':');
      const item = (kind === 'card' ? AF.list.cards : AF.list.addresses).find((x) => x.id === id);
      if (item && await (kind === 'card' ? editCard(item) : editAddress(item))) pageAutofill(root);
      return;
    }
    const del = e.target.closest('[data-af-del]')?.dataset.afDel;
    if (del) {
      const [kind, id] = del.split(':');
      const item = (kind === 'card' ? AF.list.cards : AF.list.addresses).find((x) => x.id === id);
      const what = kind === 'card' ? `${CARD_NAMES[item?.network] || 'Card'} •••• ${item?.last4}` : (item?.name || item?.street1 || 'this address');
      const r = await showDialog({ icon: 'trash', title: `Delete ${what}?`, buttons: [{ id: 'cancel', label: 'Cancel' }, { id: 'ok', label: 'Delete', danger: true, primary: true }] });
      if (r.id === 'ok') { await window.ultima.deleteAutofill({ kind, id }); pageAutofill(root); }
    }
  };
}

// The card form: a new card, or a saved one (its number left empty keeps the saved one). Asked again until it's right.
async function editCard(c) {
  let values = { name: '', number: '', exp: c ? cardExp(c) : '', nickname: c?.nickname || '' };
  for (;;) {
    const v = await editDialog({
      title: c ? 'Edit card' : 'Add card',
      fields: [
        { id: 'number', label: 'Card number', value: values.number, placeholder: c ? `•••• ${c.last4} (leave empty to keep)` : '1234 5678 9012 3456' },
        { id: 'name', label: 'Name on card', value: values.name, placeholder: c ? 'Leave empty to keep' : '' },
        { id: 'exp', label: 'Expires (MM/YY)', value: values.exp, placeholder: 'MM/YY' },
        { id: 'nickname', label: 'Nickname (optional)', value: values.nickname },
      ],
    });
    if (!v) return false;
    values = v;
    const digits = v.number.replace(/[\s-]/g, '');
    const m = v.exp.trim().match(/^(\d{1,2})\s*[/\-. ]\s*(\d{2}|\d{4})$/);
    if ((!c || digits) && !/^\d{12,19}$/.test(digits)) { toast('That card number doesn’t look right'); continue; }
    if (v.exp.trim() && (!m || Number(m[1]) < 1 || Number(m[1]) > 12)) { toast('Enter the expiry date as MM/YY'); continue; }
    const saved = await window.ultima.saveCard({
      ...(c ? { id: c.id } : {}), ...(digits ? { number: digits } : {}), ...(v.name.trim() || !c ? { name: v.name } : {}),
      expMonth: m ? Number(m[1]) : null, expYear: m ? Number(m[2]) : null, nickname: v.nickname,
    });
    if (!saved) { toast('That card number doesn’t look right'); continue; }
    toast(c ? 'Card updated' : 'Card saved');
    return true;
  }
}

async function editAddress(a) {
  const v = await editDialog({
    title: a ? 'Edit address' : 'Add address',
    fields: [
      { id: 'name', label: 'Full name', value: a?.name },
      { id: 'organization', label: 'Company (optional)', value: a?.organization },
      { id: 'street1', label: 'Street address', value: a?.street1 },
      { id: 'street2', label: 'Apartment, suite, etc. (optional)', value: a?.street2 },
      { id: 'city', label: 'City', value: a?.city },
      { id: 'state', label: 'State, province or region', value: a?.state },
      { id: 'postal', label: 'ZIP or postal code', value: a?.postal },
      { id: 'country', label: 'Country', value: a?.country },
      { id: 'phone', label: 'Phone', value: a?.phone },
      { id: 'email', label: 'Email', value: a?.email },
    ],
  });
  if (!v) return false;
  const saved = await window.ultima.saveAddress({ ...(a ? { id: a.id } : {}), ...v });
  if (!saved) { toast('Fill in at least one field'); return false; }
  toast(a ? 'Address updated' : 'Address saved');
  return true;
}
