// Receives the site's RSVPs and writes them into the Google Sheet.
//
// Install / update (in the Google Sheet: Extensions → Apps Script):
//   1. Replace everything in Code.gs with this file and save.
//   2. Pick "setup" in the function menu and press Run once. It builds the RSVPs and Summary tabs.
//   3. Deploy → Manage deployments → pencil → Version: New version → Deploy. (The /exec link stays the same.)
//
// RSVPs tab: one row per guest. Everyone who replied together shares a Party #, and the rows of a
// party are shaded together. If the same person replies again, their earlier rows are marked
// "replaced" and only the newest reply counts. Summary tab: live totals from the "current" rows.
// The replies page (invites/) reads the RSVPs tab directly, because the sheet is shared by link.

const TAB = 'RSVPs', SUM = 'Summary';
const HEAD = ['Received', 'Party #', 'Party of', 'Guest', 'Coming to', 'Guest list', 'Note to the couple', 'Status'];
const EVENTS = ['Mehndi', 'Sangeet & Jaggo', 'Haldi', 'Wedding', 'Reception'];
const LISTS = ['Everyone', 'Vanya', 'Jasneal', 'Wedding + reception'];
const SHADE = ['#FFFFFF', '#F6F1E4'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return text('ok');                          // the hidden spam-trap field was filled: a bot
  const contact = cell(p.name);
  if (!contact) return text('ok');
  let party = [];
  try { party = JSON.parse(p.party || '[]'); } catch (err) {}
  party = [contact].concat(party.slice(1).map(cell)).filter(String).slice(0, 12);
  const regrets = !p.events || p.events === 'Sending regrets';
  if (regrets) party = [contact];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);                                      // two parties replying at once each get their own number
  try {
    const sh = rsvpTab();
    const last = sh.getLastRow();
    let num = 1;
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
      num = 1 + Math.max.apply(null, rows.map(function (r) { return +r[1] || 0; }));
      rows.forEach(function (r, i) {                         // an earlier reply from the same person no longer counts
        if (r[7] === 'current' && String(r[2]).toLowerCase() === contact.toLowerCase()) sh.getRange(i + 2, 8).setValue('replaced');
      });
    }
    const now = new Date(), note = cell(p.message, 1000);
    const out = party.map(function (g, i) {
      return [now, num, contact, g, regrets ? 'Sending regrets' : cell(p.events), cell(p.list) || 'Everyone', i ? '' : note, 'current'];
    });
    const at = sh.getLastRow() + 1;
    sh.getRange(at, 1, out.length, HEAD.length).setValues(out).setBackground(SHADE[num % 2]).setVerticalAlignment('top');
    sh.getRange(at, 7, out.length, 1).setWrap(true);
  } finally {
    lock.releaseLock();
  }
  return text('ok');
}

function setup() {
  rsvpTab();
  summaryTab();
}

function rsvpTab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (sh && sh.getLastRow() > 0 && sh.getRange(1, 1, 1, 2).getValues()[0][1] !== HEAD[1]) {
    sh.setName(TAB + ' (old format)');                       // the first version's tab: kept, out of the way
    sh = null;
  }
  if (!sh) {
    sh = ss.insertSheet(TAB, 0);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#26402F').setFontColor('#FFFFFF');
    [150, 70, 160, 170, 260, 130, 320, 80].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  }
  return sh;
}

function summaryTab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SUM) || ss.insertSheet(SUM, 1);
  sh.clear();
  const R = TAB + '!';
  const cur = R + 'H2:H,"current"';
  const rows = [
    ['At a glance', ''],
    ['Guests coming', '=COUNTIFS(' + cur + ',' + R + 'E2:E,"<>Sending regrets")'],
    ['Parties replied', '=IFERROR(COUNTUNIQUE(FILTER(' + R + 'B2:B,' + R + 'H2:H="current")),0)'],
    ['Parties sending regrets', '=COUNTIFS(' + cur + ',' + R + 'E2:E,"Sending regrets")'],
    ['Notes to the couple', '=COUNTIFS(' + cur + ',' + R + 'G2:G,"<>")'],
    ['', ''],
    ['Guests at each celebration', ''],
  ].concat(EVENTS.map(function (ev) { return [ev, '=COUNTIFS(' + cur + ',' + R + 'E2:E,"*' + ev + '*")']; }))
   .concat([['', ''], ['Guests coming, by invitation', '']])
   .concat(LISTS.map(function (l) { return [l, '=COUNTIFS(' + cur + ',' + R + 'F2:F,"' + l + '",' + R + 'E2:E,"<>Sending regrets")']; }));
  sh.getRange(1, 1, rows.length, 2).setValues(rows);
  sh.setColumnWidth(1, 260); sh.setColumnWidth(2, 90);
  [1, 7, 9 + EVENTS.length].forEach(function (r) { sh.getRange(r, 1).setFontWeight('bold').setFontColor('#26402F'); });
  sh.getRange(2, 2, rows.length, 1).setFontWeight('bold').setHorizontalAlignment('left');
}

// A name starting with = + - @ would run as a formula in Sheets; prefix it so it stays text.
function cell(v, max) { return String(v || '').trim().slice(0, max || 200).replace(/^[=+\-@]/, "'$&"); }
function text(s) { return ContentService.createTextOutput(s); }

// Run from the editor to check it works: adds a test party of two (delete the rows after).
function test() {
  doPost({ parameter: { name: 'Test Guest', party: JSON.stringify(['Test Guest', 'Test Plus-one']), guests: '2', events: 'Mehndi, Wedding', list: 'Everyone', message: 'Testing, testing!' } });
}
