// Reading password managers' exports: logins, payment cards and addresses, from whatever file a manager writes.
// parseExport(buffer, filename) works out which manager made it and returns
//   { format, logins: [{ url, username, password, name, notes, folder, favorite }],
//     cards: [{ number, name, expMonth, expYear }], addresses: [{ name, organization, street1, street2, city, state,
//     postal, country, phone, email }] }
// or throws an Error whose message says what to do (an encrypted export, a file that isn't one). Nothing here touches
// the disk or the network: main.js reads the file and saves what comes out (data.js, encrypted).
const zlib = require('zlib');

// ---------- files ----------
// The files in a zip (Dashlane, Proton Pass and 1Password export zips): name → Buffer
function readZip(buf) {
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i -= 1) if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Error('This zip file is damaged.');
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = new Map();
  for (let n = 0; n < count && p + 46 <= buf.length; n += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const flags = buf.readUInt16LE(p + 8);
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nameLen).toString('utf8');
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue;
    if (flags & 1) throw new Error('This export is password-protected. Export it again without a password, then import it.');
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.slice(start, start + size);
    if (method === 0) files.set(name, raw);
    else if (method === 8) files.set(name, zlib.inflateRawSync(raw));
  }
  return files;
}
const isZip = (buf) => buf.length > 4 && buf.readUInt32LE(0) === 0x04034b50;
const text = (buf) => buf.toString('utf8').replace(/^﻿/, '');

function parseCsv(src) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i += 1; } else if (c === '"') quoted = false; else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f !== ''));
}
// rows as objects by their (lower-cased) header
function csvObjects(src) {
  const [header, ...rows] = parseCsv(src);
  if (!header) return { header: [], rows: [] };
  const keys = header.map((h) => h.trim().toLowerCase());
  return { header: keys, rows: rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()]))) };
}
const pick = (o, ...names) => { for (const n of names) if (o[n]) return String(o[n]); return ''; };

// ---------- values ----------
const digits = (s) => String(s || '').replace(/\D/g, '');
const MONTH_NAMES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// an expiry date as month and year, from 04/27, 04/2027, 2027-04, 202704, "April,2027"…
function expiry(v) {
  const s = String(v ?? '').trim();
  if (!s) return {};
  if (/^\d{6}$/.test(s)) return { expMonth: Number(s.slice(4)), expYear: Number(s.slice(0, 4)) }; // 1Password: 202704
  let m = s.match(/^(\d{4})[-/.](\d{1,2})/);
  if (m) return { expMonth: Number(m[2]), expYear: Number(m[1]) };
  m = s.match(/^(\d{1,2})\s*[-/.]\s*(\d{2}|\d{4})$/);
  if (m) return { expMonth: Number(m[1]), expYear: Number(m[2]) };
  m = s.match(/^([a-z]+)[,\s]+(\d{2}|\d{4})$/i);
  if (m) { const i = MONTH_NAMES.indexOf(m[1].slice(0, 3).toLowerCase()); if (i >= 0) return { expMonth: i + 1, expYear: Number(m[2]) }; }
  return {};
}
const year = (y) => { const n = Number(y) || 0; return n ? (n < 100 ? 2000 + n : n) : undefined; };
function card(c) {
  const number = digits(c.number);
  if (number.length < 12 || number.length > 19) return null;
  const exp = c.exp !== undefined ? expiry(c.exp) : {};
  const expMonth = Number(c.expMonth ?? exp.expMonth) || undefined;
  return { number, name: String(c.name || '').trim(), expMonth: expMonth >= 1 && expMonth <= 12 ? expMonth : undefined, expYear: year(c.expYear ?? exp.expYear) };
}
const joinName = (...parts) => parts.map((p) => String(p || '').trim()).filter(Boolean).join(' ');
function address(a) {
  const out = {
    name: String(a.name || '').trim(), organization: String(a.organization || '').trim(), street1: String(a.street1 || '').trim(), street2: String(a.street2 || '').trim(),
    city: String(a.city || '').trim(), state: String(a.state || '').trim(), postal: String(a.postal || '').trim(), country: String(a.country || '').trim(),
    phone: String(a.phone || '').trim(), email: String(a.email || '').trim(),
  };
  // an address needs a street, or at least a city and postcode; a bare name or email isn't one
  return out.street1 || (out.city && out.postal) ? out : null;
}
const login = (l) => (l.password ? {
  url: String(l.url || '').trim(), username: String(l.username || ''), password: String(l.password), name: String(l.name || ''),
  notes: String(l.notes || ''), folder: String(l.folder || ''), favorite: Boolean(l.favorite),
} : null);
const result = (format, logins, cards, addresses) => ({ format, logins: logins.filter(Boolean), cards: cards.filter(Boolean), addresses: addresses.filter(Boolean) });

// ---------- JSON exports ----------
function bitwardenJson(j) {
  if (j.encrypted) throw new Error('This Bitwarden export is encrypted. Export again with the “.json” format (not “.json (Encrypted)”).');
  const folders = new Map((j.folders || []).map((f) => [f.id, f.name]));
  const logins = []; const cards = []; const addresses = [];
  for (const it of j.items || []) {
    const folder = folders.get(it.folderId) || '';
    if (it.type === 1 && it.login) {
      logins.push(login({ url: (it.login.uris || []).map((u) => u.uri).filter(Boolean).join(','), username: it.login.username, password: it.login.password, name: it.name, notes: it.notes, folder, favorite: it.favorite }));
    } else if (it.type === 3 && it.card) {
      cards.push(card({ number: it.card.number, name: it.card.cardholderName, expMonth: it.card.expMonth, expYear: it.card.expYear }));
    } else if (it.type === 4 && it.identity) {
      const d = it.identity;
      addresses.push(address({ name: joinName(d.firstName, d.middleName, d.lastName), organization: d.company, street1: d.address1, street2: joinName(d.address2, d.address3), city: d.city, state: d.state, postal: d.postalCode, country: d.country, phone: d.phone, email: d.email }));
    }
  }
  return result('Bitwarden', logins, cards, addresses);
}

// 1Password's 1PUX (export.data inside a zip)
function onePassword(j) {
  const logins = []; const cards = []; const addresses = [];
  for (const acc of j.accounts || []) {
    for (const vault of acc.vaults || []) {
      for (const it of vault.items || []) {
        if (it.state === 'archived' || it.trashed) continue;
        const o = it.overview || {};
        const d = it.details || {};
        const fields = (d.sections || []).flatMap((s) => s.fields || []);
        const field = (...ids) => fields.find((f) => ids.includes(f.id) || ids.includes(String(f.title || '').toLowerCase()))?.value;
        const val = (v) => (v && typeof v === 'object' ? Object.values(v)[0] : v);
        const cat = String(it.categoryUuid || '');
        if (cat === '002') {
          cards.push(card({ number: val(field('ccnum', 'number', 'card number')), name: val(field('cardholder', 'cardholder name')), exp: val(field('expiry', 'expiry date')) }));
        } else if (cat === '004') {
          const a = val(field('address')) || {};
          addresses.push(address({
            name: joinName(val(field('firstname', 'first name')), val(field('initial')), val(field('lastname', 'last name'))), organization: val(field('company')),
            street1: a.street, city: a.city, state: a.state, postal: a.zip, country: a.country, phone: val(field('defphone', 'cellphone', 'phone')), email: val(field('email')),
          }));
        } else {
          const lf = d.loginFields || [];
          const user = lf.find((f) => f.designation === 'username')?.value || '';
          const pass = lf.find((f) => f.designation === 'password')?.value || d.password || '';
          const urls = [o.url, ...(o.urls || []).map((u) => u.url)].filter(Boolean);
          logins.push(login({ url: [...new Set(urls)].join(','), username: user, password: pass, name: o.title, notes: d.notesPlain, folder: vault.attrs?.name, favorite: Boolean(it.favIndex) }));
        }
      }
    }
  }
  return result('1Password', logins, cards, addresses);
}

function protonPass(j) {
  if (j.encrypted) throw new Error('This Proton Pass export is encrypted. Export again with encryption turned off.');
  const logins = []; const cards = []; const addresses = [];
  for (const vault of Object.values(j.vaults || {})) {
    for (const it of vault.items || []) {
      if (it.state === 2) continue; // in the trash
      const d = it.data || {};
      const c = d.content || {};
      const meta = d.metadata || {};
      if (d.type === 'login') logins.push(login({ url: (c.urls || []).join(','), username: c.itemUsername || c.itemEmail || c.username || '', password: c.password, name: meta.name, notes: meta.note, folder: vault.name }));
      else if (d.type === 'creditCard') cards.push(card({ number: c.number, name: c.cardholderName, exp: c.expirationDate }));
      else if (d.type === 'identity') {
        addresses.push(address({ name: c.fullName || joinName(c.firstName, c.middleName, c.lastName), organization: c.organization || c.company, street1: c.streetAddress, street2: c.floor,
          city: c.city, state: c.stateOrProvince, postal: c.zipOrPostalCode, country: c.countryOrRegion, phone: c.phoneNumber, email: c.email }));
      }
    }
  }
  return result('Proton Pass', logins, cards, addresses);
}

function keeperJson(j) {
  const logins = []; const cards = []; const addresses = [];
  for (const r of j.records || []) {
    const cf = r.custom_fields || {};
    const custom = (prefix) => Object.entries(cf).find(([k]) => k.startsWith(prefix))?.[1];
    const pay = custom('$paymentCard');
    const addr = custom('$address');
    const folder = (r.folders || []).map((f) => f.folder || f.shared_folder).find(Boolean) || '';
    if (pay && (r.$type === 'bankCard' || pay.cardNumber)) {
      cards.push(card({ number: pay.cardNumber, name: custom('$text:cardholderName') || custom('$name') || '', exp: pay.cardExpirationDate }));
    }
    if (addr && typeof addr === 'object') {
      const n = custom('$name');
      addresses.push(address({ name: n && typeof n === 'object' ? joinName(n.first, n.middle, n.last) : '', street1: addr.street1, street2: addr.street2, city: addr.city, state: addr.state, postal: addr.zip, country: addr.country,
        phone: (custom('$phone') || {}).number, email: custom('$email') }));
    }
    if (r.password) logins.push(login({ url: r.login_url, username: r.login, password: r.password, name: r.title, notes: r.notes, folder }));
  }
  return result('Keeper', logins, cards, addresses);
}

function enpassJson(j) {
  const folders = new Map((j.folders || []).map((f) => [f.uuid, f.title]));
  const logins = []; const cards = []; const addresses = [];
  for (const it of j.items || []) {
    if (it.trashed || it.archived) continue;
    const fields = it.fields || [];
    const byType = (...types) => fields.find((f) => types.includes(f.type) && f.value)?.value || '';
    const byLabel = (re) => fields.find((f) => re.test(String(f.label || '')) && f.value)?.value || '';
    const folder = folders.get((it.folders || [])[0]) || '';
    if (it.category === 'creditcard') {
      cards.push(card({ number: byType('ccNumber'), name: byType('ccName'), exp: byType('ccExpiry') }));
    } else if (it.category === 'identity') {
      addresses.push(address({ name: joinName(byLabel(/^first name/i), byLabel(/^last name/i)) || byLabel(/^(full )?name/i), organization: byLabel(/company|organi/i),
        street1: byLabel(/^(street|address)( ?1| line 1)?$/i), street2: byLabel(/address ?2|line 2/i), city: byLabel(/^city|town/i), state: byLabel(/^state|province|region/i),
        postal: byLabel(/zip|postal|post ?code/i), country: byLabel(/^country/i), phone: byType('phone') || byLabel(/phone/i), email: byType('email') || byLabel(/e-?mail/i) }));
    } else {
      logins.push(login({ url: byType('url'), username: byType('username') || byType('email'), password: byType('password'), name: it.title, notes: it.note, folder, favorite: it.favorite }));
    }
  }
  return result('Enpass', logins, cards, addresses);
}

// ---------- CSV exports ----------
// LastPass keeps cards and addresses as notes: "NoteType:Credit Card\nName on Card:…\nNumber:…"
function lastPassNote(extra) {
  const f = {};
  for (const line of String(extra || '').split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) f[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return f;
}
function lastPass(rows) {
  const logins = []; const cards = []; const addresses = [];
  for (const r of rows) {
    if (r.url === 'http://sn') {
      const f = lastPassNote(r.extra);
      if (/credit card/i.test(f.notetype || '')) cards.push(card({ number: f.number, name: f['name on card'], exp: f['expiration date'] }));
      else if (/address/i.test(f.notetype || '')) {
        let phone = f.phone || f['mobile phone'] || '';
        try { const p = JSON.parse(phone); phone = p.num || ''; } catch { /* plain */ }
        addresses.push(address({ name: joinName(f['first name'], f['middle name'], f['last name']), organization: f.company, street1: f['address 1'], street2: joinName(f['address 2'], f['address 3']),
          city: f['city / town'] || f.city, state: f.state, postal: f['zip / postal code'] || f.zip, country: f.country, phone, email: f['email address'] }));
      }
      continue;
    }
    logins.push(login({ url: r.url, username: r.username, password: r.password, name: r.name, notes: r.extra, folder: r.grouping, favorite: r.fav === '1' }));
  }
  return result('LastPass', logins, cards, addresses);
}

function nordPass(rows) {
  const logins = []; const cards = []; const addresses = [];
  for (const r of rows) {
    const type = (r.type || '').toLowerCase();
    if (type === 'credit_card' || (r.cardnumber && !r.password)) cards.push(card({ number: r.cardnumber, name: r.cardholdername, exp: r.expirydate }));
    else if (type === 'identity' || (r.address1 && !r.password)) {
      addresses.push(address({ name: r.full_name, street1: r.address1, street2: r.address2, city: r.city, state: r.state, postal: r.zipcode, country: r.country, phone: r.phone_number, email: r.email }));
    } else logins.push(login({ url: [r.url, r.additional_urls].filter(Boolean).join(','), username: r.username || r.email, password: r.password, name: r.name, notes: r.note, folder: r.folder }));
  }
  return result('NordPass', logins, cards, addresses);
}

// Dashlane's CSV export: a zip of credentials.csv, payments.csv, personalInfo.csv…
function dashlane(files) {
  const csv = (re) => { for (const [name, buf] of files) if (re.test(name.split('/').pop())) return csvObjects(text(buf)).rows; return []; };
  const logins = csv(/^credentials\.csv$/i).map((r) => login({ url: r.url, username: pick(r, 'username', 'username2', 'username3', 'login', 'email'), password: r.password, name: r.title, notes: r.note, folder: r.category }));
  const cards = csv(/^payments\.csv$/i).filter((r) => !r.type || /card/i.test(r.type))
    .map((r) => card({ number: pick(r, 'cc_number', 'card_number'), name: pick(r, 'account_holder', 'owner', 'name'), expMonth: r.expiration_month, expYear: r.expiration_year }));
  const people = csv(/^personalinfo\.csv$/i);
  const nameRow = people.find((r) => r.first_name || r.last_name) || {};
  const emailRow = people.find((r) => r.email) || {};
  const phoneRow = people.find((r) => r.phone_number) || {};
  const addresses = people.filter((r) => r.address || r.city).map((r) => address({
    name: r.address_recipient || joinName(nameRow.first_name, nameRow.middle_name, nameRow.last_name), street1: r.address, street2: joinName(r.address_building, r.address_apartment),
    city: r.city, state: r.state, postal: pick(r, 'zip', 'zip_code', 'postal_code'), country: r.country, phone: phoneRow.phone_number, email: emailRow.email,
  }));
  return result('Dashlane', logins, cards, addresses);
}

// Any CSV of logins: the browsers', Bitwarden's, 1Password's, Proton Pass's, RoboForm's, KeePass's, Keeper's (no header)…
function genericCsv(src) {
  const { header, rows } = csvObjects(src);
  const has = (...k) => k.some((x) => header.includes(x));
  if (has('url') && has('extra') && has('grouping')) return lastPass(rows);
  if (has('cardnumber') || (has('type') && has('full_name') && has('address1'))) return nordPass(rows);
  let format = 'CSV';
  if (has('login_uri') || has('login_password')) format = 'Bitwarden';
  else if (has('pwd') && has('matchurl')) format = 'RoboForm';
  else if (has('otpauth') && has('archived')) format = '1Password';
  else if (has('vault') && has('createtime')) format = 'Proton Pass';
  else if (has('group') && has('title') && has('username')) format = 'KeePass';
  else if (has('url', 'origin', 'website') && has('password')) format = 'Browser';
  let logins = rows.map((r) => login({
    url: pick(r,'url', 'login_uri', 'origin', 'website', 'web site', 'website address'), username: pick(r, 'username', 'login_username', 'login', 'user', 'email', 'user name'),
    password: pick(r, 'password', 'login_password', 'pwd'), name: pick(r, 'name', 'title'), notes: pick(r, 'notes', 'note', 'extra', 'comments'),
    folder: pick(r, 'folder', 'grouping', 'group', 'vault'), favorite: /^(1|true|yes)$/i.test(pick(r, 'favorite', 'fav')),
  }));
  // Keeper's CSV has no header: folder, title, login, password, website, notes…
  if (!logins.some(Boolean)) {
    const all = parseCsv(src);
    if (all.length && all[0].length >= 5) {
      format = 'Keeper';
      logins = all.map((r) => login({ folder: r[0], name: r[1], username: r[2], password: r[3], url: r[4], notes: r[5] }));
    }
  }
  return result(format, logins, [], []);
}

// ---------- which manager made it ----------
function parseJson(j) {
  if (!j || typeof j !== 'object') throw new Error('Ultima doesn’t recognize this JSON file as a password export.');
  const bitwarden = (Array.isArray(j.items) && j.items.some((i) => typeof i.type === 'number')) || ('encrypted' in j && ('items' in j || 'data' in j) && !j.vaults);
  if (bitwarden) return bitwardenJson(j);
  if (j && Array.isArray(j.accounts)) return onePassword(j);
  if (j && j.vaults && typeof j.vaults === 'object' && !Array.isArray(j.vaults)) return protonPass(j);
  if (j && Array.isArray(j.records)) return keeperJson(j);
  if (j && Array.isArray(j.items) && j.items.some((i) => Array.isArray(i.fields))) return enpassJson(j);
  if (j && Array.isArray(j.items)) return bitwardenJson(j);
  throw new Error('Ultima doesn’t recognize this JSON file as a password export.');
}

function parseExport(buf, filename = '') {
  if (!Buffer.isBuffer(buf) || !buf.length) throw new Error('This file is empty.');
  const name = filename.toLowerCase();
  if (/\.(pgp|gpg|dash|aes)$/.test(name) || buf.slice(0, 27).toString() === '-----BEGIN PGP MESSAGE-----') {
    throw new Error('This export is encrypted. Export again without encryption, then import it.');
  }
  if (isZip(buf)) {
    const files = readZip(buf);
    const names = [...files.keys()];
    const data = names.find((n) => /(^|\/)export\.data$/i.test(n));
    if (data) return onePassword(JSON.parse(text(files.get(data))));
    if (names.some((n) => /(^|\/)credentials\.csv$/i.test(n))) return dashlane(files);
    const json = names.find((n) => /\.json$/i.test(n));
    if (json) return parseJson(JSON.parse(text(files.get(json))));
    const csvName = names.find((n) => /\.csv$/i.test(n));
    if (csvName) return genericCsv(text(files.get(csvName)));
    throw new Error('Ultima found no passwords in this zip file.');
  }
  const src = text(buf);
  const t = src.trimStart();
  if (t.startsWith('{') || t.startsWith('[')) {
    let j;
    try { j = JSON.parse(t); } catch { throw new Error('This JSON file is damaged.'); }
    return parseJson(Array.isArray(j) ? { items: j } : j);
  }
  if (t.startsWith('<')) throw new Error('Export as CSV or JSON instead: Ultima doesn’t read XML exports.');
  return genericCsv(src);
}

module.exports = { parseExport, readZip, expiry };
