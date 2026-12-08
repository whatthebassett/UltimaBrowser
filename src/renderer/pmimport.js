// Importing from password managers (the Import page, and Settings → Import): pick yours, sign in to it in a tab and
// export, and Ultima picks up the export as it downloads (main.js); or choose an export file. Ultima shows what it found
// (logins, cards, addresses) and imports what you tick. The passwords themselves never come to the window.
const PM_MANAGERS = [
  { id: 'bitwarden', name: 'Bitwarden', color: '#175ddc', url: 'https://vault.bitwarden.com/#/tools/export',
    steps: ['Sign in to Bitwarden in the tab that opens (EU accounts: vault.bitwarden.eu).', 'Under Export vault, choose the format “.json”, not the encrypted one.', 'Click Export and enter your master password.'] },
  { id: 'lastpass', name: 'LastPass', color: '#d32d27', url: 'https://lastpass.com/vault/',
    steps: ['Sign in to LastPass in the tab that opens.', 'Open Advanced options, then Export.', 'Enter your master password. LastPass downloads a CSV file.'] },
  { id: 'dashlane', name: 'Dashlane', color: '#0e353d', url: 'https://app.dashlane.com/',
    steps: ['Sign in to Dashlane in the tab that opens.', 'Open Settings, then Export data, and export to CSV.'] },
  { id: 'proton', name: 'Proton Pass', color: '#6d4aff', url: 'https://pass.proton.me/',
    steps: ['Sign in to Proton Pass in the tab that opens.', 'Open Settings, then Export.', 'Choose the Proton Pass format, turn off encryption, and export.'] },
  { id: 'keeper', name: 'Keeper', color: '#ffc600', ink: '#1a1a1a', url: 'https://keepersecurity.com/vault/',
    steps: ['Sign in to Keeper in the tab that opens.', 'Open Settings, then Export, and choose JSON.'] },
  { id: '1password', name: '1Password', color: '#0572ec',
    steps: ['Open the 1Password app on this computer.', 'Choose File, then Export, and pick your account.', 'Choose the 1PUX format and save it, then choose that file here.'] },
  { id: 'nordpass', name: 'NordPass', color: '#3e5fff',
    steps: ['Open the NordPass app.', 'Open Settings, then Export items, and save the CSV file.', 'Choose that file here.'] },
  { id: 'roboform', name: 'RoboForm', color: '#33a05a',
    steps: ['Open the RoboForm app.', 'Choose Options, then Account & Data, then Export, and save the CSV file.', 'Choose that file here.'] },
  { id: 'enpass', name: 'Enpass', color: '#0d47a1',
    steps: ['Open the Enpass app.', 'Choose File, then Export, and save as JSON.', 'Choose that file here.'] },
  { id: 'keepass', name: 'KeePass', color: '#4b8f3a', short: 'KP',
    steps: ['Open KeePassXC (or KeePass).', 'Choose Database, then Export, then CSV file.', 'Choose that file here.'] },
  { id: 'other', name: 'Other', color: '#64748b',
    steps: ['Export your passwords from your password manager as CSV or JSON.', 'Choose that file here.'] },
];
const PMI = { sel: null, state: 'idle', preview: null, error: '', done: null };
const pmManager = () => PM_MANAGERS.find((m) => m.id === PMI.sel);

function initManagerImport() {
  window.ultima.on('pm-export-found', (p) => {
    if (p.error) { PMI.state = 'error'; PMI.error = `${p.file}: ${p.error}`; } else { PMI.state = 'found'; PMI.preview = p; PMI.error = ''; }
    if (!$$('.pmi').length) {
      // the Import page isn't open: say so, and take you there
      if (!p.error) toast(`${p.format} export found`, { label: 'Import', run: () => openInternal('import') });
      else toast(p.error);
    }
    drawManagerImport();
    scrollToManagerGuide();
  });
}

function managerImportHtml() {
  return `<div class="pmi"><div class="pmi-tiles">${PM_MANAGERS.map((m) => `<button class="pmi-tile ${PMI.sel === m.id ? 'on' : ''}" data-pm="${m.id}">
      <span class="pmi-badge" style="--pm:${m.color};--pm-ink:${m.ink || '#fff'}">${m.id === 'other' ? icon('file', 15) : esc(m.short || m.name[0])}</span><span>${esc(m.name)}</span></button>`).join('')}</div>
    <div class="pmi-guide"></div></div>`;
}

function drawManagerImport() {
  for (const root of $$('.pmi')) {
    $$('.pmi-tile', root).forEach((t) => t.classList.toggle('on', t.dataset.pm === PMI.sel));
    const g = $('.pmi-guide', root);
    const m = pmManager();
    if (!m && PMI.state === 'idle') { g.innerHTML = ''; continue; }
    const head = m ? `<div class="pmi-head"><span class="pmi-badge" style="--pm:${m.color};--pm-ink:${m.ink || '#fff'}">${m.id === 'other' ? icon('file', 15) : esc(m.short || m.name[0])}</span>
      <b>${m.id === 'other' ? 'Import from another password manager' : `Import from ${esc(m.name)}`}</b></div>` : '';
    let body = '';
    if (PMI.state === 'found' && PMI.preview) {
      const c = PMI.preview.counts;
      const box = (k, label, n) => (n ? `<label class="pmi-check"><input type="checkbox" data-pmk="${k}" checked> ${n} ${label}${n === 1 ? '' : 's'}</label>` : '');
      body = `<div class="pmi-found">${icon('check', 16)}<div><b>Found your ${esc(PMI.preview.format === 'CSV' || PMI.preview.format === 'Browser' ? '' : `${PMI.preview.format} `)}export</b><div class="result">${esc(PMI.preview.file)}</div></div></div>
        <div class="pmi-checks">${box('logins', 'login', c.logins)}${box('cards', 'payment card', c.cards)}${box('addresses', 'address', c.addresses)}</div>
        <label class="pmi-check pmi-trash"><input type="checkbox" data-pm-trash checked> Move the export to the ${osBin()} afterward. It has your passwords in plain text.</label>
        <div class="pmi-buttons"><button class="btn" data-pm-act="cancel">Cancel</button><button class="btn primary" data-pm-act="import">${icon('import', 14)} Import</button></div>`;
    } else if (PMI.state === 'done' && PMI.done) {
      const d = PMI.done;
      const parts = [d.logins && `${d.logins} login${d.logins === 1 ? '' : 's'}`, d.cards && `${d.cards} card${d.cards === 1 ? '' : 's'}`, d.addresses && `${d.addresses} address${d.addresses === 1 ? '' : 'es'}`].filter(Boolean);
      body = `<div class="pmi-found">${icon('check', 16)}<div><b>${parts.length ? `Added ${parts.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : 'Everything in it was already saved'}</b>
        <div class="result">${d.trashed ? `The export is in the ${osBin()}.` : 'Delete the export file when you’re done. It has your passwords in plain text.'}</div></div></div>
        <div class="pmi-buttons"><button class="btn" data-pm-act="view-passwords">${icon('key', 14)} Passwords</button>${d.cards || d.addresses ? `<button class="btn" data-pm-act="view-autofill">${icon('card', 14)} Addresses and cards</button>` : ''}</div>`;
    } else if (!m) {
      body = `<div class="result err">${esc(PMI.error)}</div>`;
    } else {
      body = `<ol class="steps">${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${PMI.state === 'waiting' ? `<div class="pmi-wait"><span class="pmi-spin"></span>Waiting for your export. Ultima picks it up as soon as it downloads.</div>` : ''}
        ${PMI.state === 'error' ? `<div class="result err">${esc(PMI.error)}</div>` : ''}
        <div class="pmi-buttons">${m.url ? `<button class="btn ${PMI.state === 'waiting' ? '' : 'primary'}" data-pm-act="open">${icon('external', 14)} Open ${esc(m.name)}</button>` : ''}
          <button class="btn ${m.url ? '' : 'primary'}" data-pm-act="file">${icon('file', 14)} Choose export file…</button>
          ${PMI.state === 'waiting' ? '<button class="btn" data-pm-act="stop">Stop waiting</button>' : ''}</div>
        <div class="result">Cards and addresses come along where the export has them. Nothing leaves this computer.</div>`;
    }
    g.innerHTML = `<div class="card pmi-card">${head}${body}</div>`;
  }
}

const scrollToManagerGuide = () => setTimeout(() => $('.pmi-guide .pmi-card')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);

function mountManagerImport(root) {
  drawManagerImport();
  if (PMI.state === 'found') scrollToManagerGuide(); // opened from "export found"
  $('.pmi', root)?.addEventListener('click', async (e) => {
    const tile = e.target.closest('[data-pm]');
    if (tile) {
      if (PMI.state !== 'found') { PMI.state = 'idle'; PMI.error = ''; window.ultima.watchPasswordExport(false); }
      PMI.sel = tile.dataset.pm;
      drawManagerImport();
      scrollToManagerGuide();
      return;
    }
    const act = e.target.closest('[data-pm-act]')?.dataset.pmAct;
    if (!act) return;
    const m = pmManager();
    if (act === 'open' && m?.url) {
      await window.ultima.watchPasswordExport(true);
      PMI.state = 'waiting';
      drawManagerImport();
      createTab({ url: m.url });
    } else if (act === 'stop') {
      window.ultima.watchPasswordExport(false);
      PMI.state = 'idle';
      drawManagerImport();
    } else if (act === 'file') {
      const p = await window.ultima.choosePasswordExport();
      if (!p) return;
      if (p.error) { PMI.state = 'error'; PMI.error = `${p.file}: ${p.error}`; } else { PMI.state = 'found'; PMI.preview = p; window.ultima.watchPasswordExport(false); }
      drawManagerImport();
    } else if (act === 'cancel') {
      PMI.state = 'idle'; PMI.preview = null;
      drawManagerImport();
    } else if (act === 'import') {
      const card = e.target.closest('.pmi-card');
      const on = (k) => Boolean($(`[data-pmk="${k}"]`, card)?.checked);
      try {
        PMI.done = await window.ultima.importPasswordExport({ token: PMI.preview.token, logins: on('logins'), cards: on('cards'), addresses: on('addresses'), trash: $('[data-pm-trash]', card).checked });
        PMI.state = 'done';
        PMI.preview = null;
        rerenderIfShowing('passwords');
      } catch (err) {
        PMI.state = 'error';
        PMI.error = err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
      }
      drawManagerImport();
    } else if (act === 'view-passwords') runCommand('open-passwords');
    else if (act === 'view-autofill') openInternal('settings#autofill');
  });
}
