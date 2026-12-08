// Importing from password managers (src/main/pmimport.js): each manager's export, made up here the way that manager
// writes it, gives the right logins, payment cards (test numbers) and addresses; encrypted exports are refused with a
// message that says what to do. Plain data in, plain data out: no Ultima window needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('zlib');
const { parseExport, expiry } = require('../src/main/pmimport');

// a zip of these files (deflated, as the managers' zips are)
function zip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = zlib.deflateRawSync(Buffer.from(content));
    const n = Buffer.from(name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(data.length, 18); local.writeUInt32LE(Buffer.byteLength(content), 22); local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(8, 10);
    central.writeUInt32LE(data.length, 20); central.writeUInt32LE(Buffer.byteLength(content), 24); central.writeUInt16LE(n.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, n, data);
    centrals.push(central, n);
    offset += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 8); end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}
const buf = (s) => Buffer.from(typeof s === 'string' ? s : JSON.stringify(s));
const VISA = '4242424242424242';
const MC = '5555555555554444';

test('Bitwarden JSON: logins with folders, cards and identities', () => {
  const r = parseExport(buf({
    encrypted: false,
    folders: [{ id: 'f1', name: 'Work' }],
    items: [
      { type: 1, name: 'GitHub', folderId: 'f1', favorite: true, notes: 'n', login: { uris: [{ uri: 'https://github.com' }, { uri: 'https://gist.github.com' }], username: 'ada', password: 'pw1' } },
      { type: 3, name: 'Visa', card: { cardholderName: 'Ada Lovelace', number: VISA, expMonth: '4', expYear: '2030', code: '123' } },
      { type: 4, name: 'Home', identity: { firstName: 'Ada', lastName: 'Lovelace', address1: '12 Analytical Way', address2: 'Apt 3', city: 'Springfield', state: 'IL', postalCode: '62704', country: 'US', email: 'ada@example.com', phone: '555-0100' } },
      { type: 2, name: 'A note', notes: 'secret' },
    ],
  }), 'bitwarden_export.json');
  assert.equal(r.format, 'Bitwarden');
  assert.deepEqual(r.logins, [{ url: 'https://github.com,https://gist.github.com', username: 'ada', password: 'pw1', name: 'GitHub', notes: 'n', folder: 'Work', favorite: true }]);
  assert.deepEqual(r.cards, [{ number: VISA, name: 'Ada Lovelace', expMonth: 4, expYear: 2030 }]);
  assert.equal(r.addresses[0].name, 'Ada Lovelace');
  assert.equal(r.addresses[0].street2, 'Apt 3');
  assert.equal(r.addresses[0].postal, '62704');
  assert.ok(!JSON.stringify(r).includes('123'), 'security codes are never read');
});

test('Bitwarden: an encrypted export is refused with what to do', () => {
  assert.throws(() => parseExport(buf({ encrypted: true, passwordProtected: true, data: 'abc' }), 'x.json'), /encrypted.*\.json/i);
});

test('Bitwarden CSV', () => {
  const r = parseExport(buf('folder,favorite,type,name,notes,fields,reprompt,login_uri,login_username,login_password,login_totp\nWork,1,login,GitHub,,,0,https://github.com,ada,pw1,\n'), 'bitwarden.csv');
  assert.equal(r.format, 'Bitwarden');
  assert.deepEqual(r.logins[0], { url: 'https://github.com', username: 'ada', password: 'pw1', name: 'GitHub', notes: '', folder: 'Work', favorite: true });
});

test('1Password 1PUX: logins, credit cards and identities', () => {
  const data = {
    accounts: [{ vaults: [{ attrs: { name: 'Personal' }, items: [
      { categoryUuid: '001', favIndex: 1, overview: { title: 'Example', url: 'https://example.com' }, details: { loginFields: [{ designation: 'username', value: 'ada' }, { designation: 'password', value: 'pw2' }], notesPlain: '' } },
      { categoryUuid: '002', overview: { title: 'Card' }, details: { sections: [{ fields: [
        { id: 'cardholder', value: { string: 'Ada Lovelace' } }, { id: 'ccnum', value: { creditCardNumber: MC } }, { id: 'cvv', value: { concealed: '999' } }, { id: 'expiry', value: { monthYear: 203109 } },
      ] }] } },
      { categoryUuid: '004', overview: { title: 'Me' }, details: { sections: [{ fields: [
        { id: 'firstname', value: { string: 'Ada' } }, { id: 'lastname', value: { string: 'Lovelace' } },
        { id: 'address', value: { address: { street: '1 Main St', city: 'Toronto', state: 'ON', zip: 'M5V 2T6', country: 'ca' } } }, { id: 'email', value: { email: 'ada@example.com' } },
      ] }] } },
      { categoryUuid: '001', state: 'archived', overview: { title: 'Old' }, details: { loginFields: [{ designation: 'password', value: 'gone' }] } },
    ] }] }],
  };
  const r = parseExport(zip({ 'export.attributes': '{}', 'export.data': JSON.stringify(data) }), '1PasswordExport.1pux');
  assert.equal(r.format, '1Password');
  assert.deepEqual(r.logins.map((l) => [l.url, l.username, l.password, l.folder, l.favorite]), [['https://example.com', 'ada', 'pw2', 'Personal', true]]);
  assert.deepEqual(r.cards, [{ number: MC, name: 'Ada Lovelace', expMonth: 9, expYear: 2031 }]);
  assert.equal(r.addresses[0].city, 'Toronto');
  assert.equal(r.addresses[0].name, 'Ada Lovelace');
});

test('LastPass CSV: logins, and cards and addresses kept as notes', () => {
  const csv = 'url,username,password,totp,extra,name,grouping,fav\n'
    + 'https://example.com,ada,pw3,,,Example,Social,1\n'
    + `http://sn,,,,"NoteType:Credit Card\nLanguage:en-US\nName on Card:Ada Lovelace\nType:Visa\nNumber:${VISA}\nSecurity Code:321\nStart Date:,\nExpiration Date:April,2030\nNotes:",My Visa,,0\n`
    + 'http://sn,,,,"NoteType:Address\nLanguage:en-US\nTitle:mrs\nFirst Name:Ada\nMiddle Name:\nLast Name:Lovelace\nCompany:Engines Ltd\nAddress 1:12 Analytical Way\nAddress 2:\nAddress 3:\nCity / Town:Springfield\nCounty:\nState:IL\nZip / Postal Code:62704\nCountry:US\nEmail Address:ada@example.com\nPhone:{""num"":""5550100"",""ext"":"""",""cc3l"":""USA""}",Home,,0\n';
  const r = parseExport(buf(csv), 'lastpass_export.csv');
  assert.equal(r.format, 'LastPass');
  assert.equal(r.logins.length, 1);
  assert.equal(r.logins[0].folder, 'Social');
  assert.deepEqual(r.cards, [{ number: VISA, name: 'Ada Lovelace', expMonth: 4, expYear: 2030 }]);
  assert.deepEqual([r.addresses[0].name, r.addresses[0].organization, r.addresses[0].city, r.addresses[0].postal, r.addresses[0].phone], ['Ada Lovelace', 'Engines Ltd', 'Springfield', '62704', '5550100']);
});

test('Dashlane CSV zip: credentials, payments and personal info', () => {
  const r = parseExport(zip({
    'credentials.csv': 'username,username2,username3,title,password,note,url,category,otpSecret\nada,,,Example,pw4,,https://example.com,Work,\n',
    'payments.csv': `type,account_name,account_holder,cc_number,code,expiration_month,expiration_year,routing_number,account_number,country,issuing_bank\npayment_card,My card,Ada Lovelace,${VISA},111,04,2030,,,US,\n`,
    'personalInfo.csv': 'type,title,first_name,middle_name,last_name,login,date_of_birth,place_of_birth,email,email_type,item_name,phone_number,address,city,state,country,zip,address_recipient,address_building,address_apartment,address_floor,address_door_code,job_title,url\n'
      + 'name,,Ada,,Lovelace,,,,,,,,,,,,,,,,,,,\nemail,,,,,,,,ada@example.com,,,,,,,,,,,,,,,\naddress,,,,,,,,,,Home,,12 Analytical Way,Springfield,IL,US,62704,,,3,,,,\n',
  }), 'Dashlane Export.zip');
  assert.equal(r.format, 'Dashlane');
  assert.equal(r.logins[0].password, 'pw4');
  assert.deepEqual(r.cards, [{ number: VISA, name: 'Ada Lovelace', expMonth: 4, expYear: 2030 }]);
  assert.deepEqual([r.addresses[0].name, r.addresses[0].street1, r.addresses[0].street2, r.addresses[0].email], ['Ada Lovelace', '12 Analytical Way', '3', 'ada@example.com']);
});

test('Proton Pass zip: logins, credit cards and identities; trash left out', () => {
  const data = { version: '1', encrypted: false, vaults: { s1: { name: 'Personal', items: [
    { state: 1, data: { type: 'login', metadata: { name: 'Example', note: '' }, content: { itemEmail: 'ada@example.com', itemUsername: '', password: 'pw5', urls: ['https://example.com/'] } } },
    { state: 1, data: { type: 'creditCard', metadata: { name: 'Card' }, content: { cardholderName: 'Ada Lovelace', number: MC, verificationCode: '1', expirationDate: '2031-09' } } },
    { state: 1, data: { type: 'identity', metadata: { name: 'Me' }, content: { fullName: 'Ada Lovelace', streetAddress: '12 Analytical Way', city: 'Springfield', stateOrProvince: 'IL', zipOrPostalCode: '62704', countryOrRegion: 'United States', email: 'ada@example.com' } } },
    { state: 2, data: { type: 'login', metadata: { name: 'Trashed' }, content: { password: 'x', urls: [] } } },
  ] } } };
  const r = parseExport(zip({ 'Proton Pass/data.json': JSON.stringify(data) }), 'Proton Pass_export.zip');
  assert.equal(r.format, 'Proton Pass');
  assert.deepEqual(r.logins.map((l) => [l.username, l.password]), [['ada@example.com', 'pw5']]);
  assert.deepEqual(r.cards, [{ number: MC, name: 'Ada Lovelace', expMonth: 9, expYear: 2031 }]);
  assert.equal(r.addresses[0].country, 'United States');
  assert.throws(() => parseExport(buf('-----BEGIN PGP MESSAGE-----\nabc'), 'export.pgp'), /encrypted/);
});

test('Keeper JSON and CSV (no header)', () => {
  const r = parseExport(buf({ records: [
    { title: 'Example', login: 'ada', password: 'pw6', login_url: 'https://example.com', folders: [{ folder: 'Work' }] },
    { $type: 'bankCard', title: 'Card', custom_fields: { '$paymentCard::1': { cardNumber: VISA, cardExpirationDate: '04/2030', cardSecurityCode: '1' }, '$text:cardholderName:1': 'Ada Lovelace' } },
    { $type: 'address', title: 'Home', custom_fields: { '$address::1': { street1: '12 Analytical Way', city: 'Springfield', state: 'IL', zip: '62704', country: 'US' } } },
  ] }), 'keeper.json');
  assert.equal(r.format, 'Keeper');
  assert.deepEqual(r.logins.map((l) => [l.username, l.password, l.folder]), [['ada', 'pw6', 'Work']]);
  assert.deepEqual(r.cards, [{ number: VISA, name: 'Ada Lovelace', expMonth: 4, expYear: 2030 }]);
  assert.equal(r.addresses[0].street1, '12 Analytical Way');
  const csv = parseExport(buf('Work,Example,ada,pw7,https://example.com,notes here\n'), 'keeper.csv');
  assert.equal(csv.format, 'Keeper');
  assert.deepEqual([csv.logins[0].folder, csv.logins[0].username, csv.logins[0].password, csv.logins[0].url], ['Work', 'ada', 'pw7', 'https://example.com']);
});

test('NordPass CSV: passwords, cards and identities by type', () => {
  const head = 'name,url,additional_urls,username,password,note,cardholdername,cardnumber,cvc,pin,expirydate,zipcode,folder,full_name,phone_number,email,address1,address2,city,country,state,type\n';
  const r = parseExport(buf(head
    + 'Example,https://example.com,,ada,pw8,,,,,,,,Work,,,,,,,,,password\n'
    + `Card,,,,,,Ada Lovelace,${MC},123,,09/31,,,,,,,,,,,credit_card\n`
    + 'Me,,,,,,,,,,,62704,,Ada Lovelace,555-0100,ada@example.com,12 Analytical Way,,Springfield,US,IL,identity\n'), 'nordpass.csv');
  assert.equal(r.format, 'NordPass');
  assert.equal(r.logins[0].password, 'pw8');
  assert.deepEqual(r.cards, [{ number: MC, name: 'Ada Lovelace', expMonth: 9, expYear: 2031 }]);
  assert.equal(r.addresses[0].postal, '62704');
});

test('Enpass JSON: logins, credit cards and identities', () => {
  const r = parseExport(buf({ folders: [{ uuid: 'u1', title: 'Work' }], items: [
    { title: 'Example', category: 'login', folders: ['u1'], fields: [{ type: 'username', value: 'ada' }, { type: 'password', value: 'pw9' }, { type: 'url', value: 'https://example.com' }] },
    { title: 'Card', category: 'creditcard', fields: [{ type: 'ccName', value: 'Ada Lovelace' }, { type: 'ccNumber', value: '4242 4242 4242 4242' }, { type: 'ccCvc', value: '1' }, { type: 'ccExpiry', value: '04/30' }] },
    { title: 'Me', category: 'identity', fields: [{ label: 'First name', type: 'text', value: 'Ada' }, { label: 'Last name', type: 'text', value: 'Lovelace' }, { label: 'Street', type: 'text', value: '12 Analytical Way' }, { label: 'City', type: 'text', value: 'Springfield' }, { label: 'Zip', type: 'text', value: '62704' }] },
  ] }), 'enpass.json');
  assert.equal(r.format, 'Enpass');
  assert.deepEqual(r.logins.map((l) => [l.username, l.password, l.folder]), [['ada', 'pw9', 'Work']]);
  assert.deepEqual(r.cards, [{ number: VISA, name: 'Ada Lovelace', expMonth: 4, expYear: 2030 }]);
  assert.deepEqual([r.addresses[0].name, r.addresses[0].city], ['Ada Lovelace', 'Springfield']);
});

test('RoboForm, KeePassXC, 1Password and browser CSVs', () => {
  const rf = parseExport(buf('Name,Url,MatchUrl,Login,Pwd,Note,Folder,RfFieldsV2\nExample,https://example.com,https://example.com,ada,pwA,,/Work,\n'), 'RoboForm.csv');
  assert.equal(rf.format, 'RoboForm');
  assert.deepEqual(rf.logins.map((l) => [l.username, l.password, l.folder]), [['ada', 'pwA', '/Work']]);
  const kp = parseExport(buf('"Group","Title","Username","Password","URL","Notes","TOTP","Icon","Last Modified","Created"\n"Root/Work","Example","ada","pwB","https://example.com","","","0","",""\n'), 'keepass.csv');
  assert.equal(kp.format, 'KeePass');
  assert.equal(kp.logins[0].folder, 'Root/Work');
  assert.equal(parseExport(buf('Title,Url,Username,Password,OTPAuth,Favorite,Archived,Tags,Notes\nExample,https://example.com,ada,pwC,,false,false,,\n'), '1password.csv').format, '1Password');
  const chrome = parseExport(buf('name,url,username,password,note\nexample.com,https://example.com/,ada,pwD,\n'), 'Chrome Passwords.csv');
  assert.equal(chrome.format, 'Browser');
  assert.equal(chrome.logins[0].password, 'pwD');
});

test('files that aren’t exports say so', () => {
  assert.throws(() => parseExport(Buffer.alloc(0), 'x.csv'), /empty/);
  assert.throws(() => parseExport(buf({ hello: 1 }), 'x.json'), /recognize/);
  assert.throws(() => parseExport(buf('<?xml version="1.0"?><KeePassFile/>'), 'x.xml'), /XML/);
});

test('expiry dates in every shape', () => {
  assert.deepEqual(expiry('04/27'), { expMonth: 4, expYear: 27 });
  assert.deepEqual(expiry('2027-04'), { expMonth: 4, expYear: 2027 });
  assert.deepEqual(expiry('202704'), { expMonth: 4, expYear: 2027 });
  assert.deepEqual(expiry('April,2027'), { expMonth: 4, expYear: 2027 });
  assert.deepEqual(expiry('4 / 2027'), { expMonth: 4, expYear: 2027 });
});
