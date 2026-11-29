// The couple's replies page. Reads the RSVPs tab of the Google Sheet (shared by link) and draws
// the totals, who is coming to what, the guest list by party and the notes. Behind a simple password.
var EVC = { 'Mehndi': '#2F5D45', 'Sangeet & Jaggo': '#14305E', 'Haldi': '#A87A0C', 'Wedding': '#8E1F3F', 'Reception': '#4A2545' };
var EVS = Object.keys(EVC), LISTS = ['Vanya', 'Jasneal', 'Wedding + reception'];   // vandj.fyi/v, /j, and vandj.fyi itself
var STICK = ['p-humming', 'p-peacock', 'p-pom', 'p-sprig', 'p-haldi'], TAPE = ['#E7C9A0', '#C9D9B8', '#E5B8C0', '#BFCFE0', '#EAD9A6'];
var state = { q: '', ev: '', reg: false }, DATA = null;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* A simple lock on this page (the sheet itself is readable by anyone with its link). The page keeps only a
   fingerprint of the password, and once it's right, remembers that for a year in a cookie so repeat visits open straight away. */
var PASS = '320cf0928eeee7b13ca8f1e6e090c4c9c9de10698d9211d401dd5151d1e562a3', SHEET = 'https://docs.google.com/spreadsheets/d/1eSzDrbvkWTVviFrS-i9AryB6QeRsE2A___zvlimB7jY/gviz/tq?tqx=out:json&sheet=RSVPs';
function keep(v) {
  document.cookie = 'vjdash=' + (v ? v + ';max-age=31536000' : ';max-age=0') + ';path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '');
  try { v ? localStorage.setItem('vj-dash', v) : localStorage.removeItem('vj-dash'); } catch (e) {}
}
function remembered() { var c = /(?:^|; )vjdash=([0-9a-f]+)/.exec(document.cookie); if (c) return c[1]; try { return localStorage.getItem('vj-dash') || ''; } catch (e) { return ''; } }
function fingerprint(pw) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode('vaneal:' + pw)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  });
}
/* the sheet's rows, one per guest, from Google's table feed */
function sheetRows(txt) {
  var t = JSON.parse(txt.slice(txt.indexOf('(') + 1, txt.lastIndexOf(')'))).table;
  return t.rows.map(function (r) {
    var c = r.c.map(function (x) { return x ? x.v : ''; });
    var p = /Date\(([\d,]+)\)/.exec(c[0]), n = p ? p[1].split(',').map(Number) : [];
    var at = p ? new Date(n[0], n[1], n[2], n[3] || 0, n[4] || 0, n[5] || 0, +c[1] || 0) : new Date(c[0]); /* party # as milliseconds: same-day replies keep their order */
    return { at: at.toISOString(), party: +c[1], of: String(c[2]), guest: String(c[3]), coming: String(c[4]), list: String(c[5]), note: String(c[6] || ''), status: String(c[7]) };
  }).filter(function (r) { return r.guest && r.party; });
}
function fmtDay(d) { return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }); }

/* a made-up set of replies, so the page can be seen before any real ones exist */
function sample() {
  var F = ['Aarav', 'Simran', 'Harleen', 'Rohan', 'Meera', 'Kabir', 'Anika', 'Gurpreet', 'Ishaan', 'Navneet', 'Priya', 'Arjun', 'Jasleen', 'Dev', 'Tara', 'Manveer', 'Riya', 'Sahil', 'Kiran', 'Noor', 'Emily', 'James', 'Olivia', 'Raj'];
  var L = ['Sharma', 'Gill', 'Sandhu', 'Mehta', 'Kapoor', 'Brar', 'Singh', 'Dhillon', 'Patel', 'Grewal', 'Chen', 'Walker'];
  var N = ['Congratulations, you two! We cannot wait to dance at the sangeet.', 'Vanya, I still remember you planning this when we were twelve. So happy for you both.', 'Wishing you a lifetime of laughter. Save us a spot near the dhol!', 'Jasneal, you found a good one. Love you both.', 'We will be there with bells on (and dancing shoes).', 'Sending all our love from Vancouver.', 'Request: Tunak Tunak Tun at the reception, please.', 'So sorry we can’t make it. Celebrating you from afar!'];
  var s = 7, r = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }, rows = [], t0 = Date.now() - 34 * 864e5;
  for (var p = 1; p <= 38; p++) {
    var ln = L[Math.floor(r() * L.length)], n = 1 + Math.floor(r() * r() * 5), no = r() < .1, at = new Date(t0 + Math.pow(r(), .7) * 33 * 864e5).toISOString();
    var evs = no ? 'Sending regrets' : EVS.filter(function (e, i) { return i === 3 || r() < .75; }).join(', '), list = LISTS[Math.floor(r() * LISTS.length)], note = r() < .45 ? N[Math.floor(r() * N.length)] : '';
    var who = F[Math.floor(r() * F.length)] + ' ' + ln;
    for (var g = 0; g < (no ? 1 : n); g++) rows.push({ at: at, party: p, of: who, guest: g ? F[Math.floor(r() * F.length)] + ' ' + ln : who, coming: evs, list: list, note: g ? '' : note, status: 'current' });
  }
  return { rows: rows, sample: true };
}

function load() {
  var b = document.getElementById('banner');
  if (remembered() !== PASS) return lock('');
  document.body.classList.remove('locked');
  document.getElementById('upd').innerHTML = 'Loading…';
  fetch(SHEET).then(function (r) { return r.text(); }).then(function (t) {
    b.hidden = true; show({ rows: sheetRows(t) });
  }).catch(function () { b.hidden = false; b.textContent = 'Couldn’t reach the sheet just now. Check your connection and press Refresh.'; document.getElementById('upd').textContent = ''; });
}

function show(d) {
  DATA = d;
  var cur = d.rows.filter(function (r) { return r.status !== 'replaced'; });
  var coming = cur.filter(function (r) { return r.coming !== 'Sending regrets'; });
  var parties = {}; cur.forEach(function (r) { (parties[r.party] = parties[r.party] || []).push(r); });
  var P = Object.keys(parties).map(function (k) { return parties[k]; }).sort(function (a, b) { return a[0].at < b[0].at ? 1 : -1; });
  var regrets = P.filter(function (p) { return p[0].coming === 'Sending regrets'; });
  var notes = P.filter(function (p) { return p[0].note; });
  var now = new Date();
  document.getElementById('upd').innerHTML = '<span>' + (d.sample ? 'Sample · ' : 'Live from the sheet · ') + '</span>' + now.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });

  document.getElementById('tiles').innerHTML =
    '<div class="tile hero"><span>Guests coming</span><b>' + coming.length + '</b><small>from ' + (P.length - regrets.length) + (P.length - regrets.length === 1 ? ' party' : ' parties') + '</small><img src="../art/m/p-peacock.webp" alt=""></div>' +
    '<div class="tile"><span>Parties replied</span><b>' + P.length + '</b></div>' +
    '<div class="tile"><span>Sending regrets</span><b>' + regrets.length + '</b><small>' + (regrets.length === 1 ? 'party' : 'parties') + '</small></div>' +
    '<div class="tile"><span>Notes for you</span><b>' + notes.length + '</b><small><a href="#book">read them ↓</a></small></div>';

  function bars(el, items) {
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat(1));
    document.getElementById(el).innerHTML = items.map(function (i) {
      return '<div class="bar" tabindex="0"><span class="nm">' + (i.c ? '<i style="background:' + i.c + '"></i>' : '') + esc(i.k) + '</span><div class="tr"><div class="fl" style="width:' + (100 * i.v / max) + '%"></div></div><span class="v">' + i.v + '</span><span class="tip">' + esc(i.tip) + '</span></div>';
    }).join('');
  }
  bars('events', EVS.map(function (e) { var n = coming.filter(function (r) { return r.coming.indexOf(e) >= 0; }); var pn = {}; n.forEach(function (r) { pn[r.party] = 1; }); return { k: e, c: EVC[e], v: n.length, tip: n.length + ' guests from ' + Object.keys(pn).length + (Object.keys(pn).length === 1 ? ' party' : ' parties') }; }));
  bars('lists', LISTS.concat(coming.map(function (r) { return r.list; }).filter(function (l, i, a) { return l && LISTS.indexOf(l) < 0 && a.indexOf(l) === i; })).map(function (l) { var n = coming.filter(function (r) { return r.list === l; }).length; return { k: l, v: n, tip: n + ' guests (' + Math.round(100 * n / Math.max(1, coming.length)) + '% of everyone coming)' }; }));

  /* guests replied per day, from the first reply to today (days keyed by calendar date, so a clock change can't shift them) */
  function dk(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var days = {}, first = null;
  coming.forEach(function (r) { var d0 = new Date(r.at); days[dk(d0)] = (days[dk(d0)] || 0) + 1; if (!first || d0 < first) first = d0; });
  var cols = document.getElementById('cols'), ax = document.getElementById('axis');
  if (!first) { cols.innerHTML = ''; ax.innerHTML = ''; }
  else {
    var list = [], day = new Date(first.getFullYear(), first.getMonth(), first.getDate()), end = dk(new Date());
    for (var guard = 0; guard < 800; guard++) { list.push([new Date(day), days[dk(day)] || 0]); if (dk(day) === end) break; day.setDate(day.getDate() + 1); }
    var mx = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat(1)), run = 0;
    cols.innerHTML = list.map(function (x) { run += x[1]; return '<div style="height:' + (100 * x[1] / mx) + '%"><span class="tip">' + fmtDay(x[0]) + ': ' + x[1] + ' guests · ' + run + ' so far</span></div>'; }).join('');
    ax.innerHTML = '<span>' + fmtDay(first) + '</span><span>Today</span>';
    document.getElementById('timesub').textContent = 'Guests replied, per day · busiest day ' + mx;
  }

  /* filter chips: one per celebration */
  document.getElementById('evf').innerHTML = EVS.map(function (e) { return '<button type="button" class="chip" data-ev="' + esc(e) + '" aria-pressed="' + (state.ev === e) + '"><i style="background:' + EVC[e] + '"></i>' + esc(e) + '</button>'; }).join(' ');
  renderParties(P);

  document.getElementById('booksub').textContent = notes.length ? notes.length + (notes.length === 1 ? ' note' : ' notes') + ' from your guests' : 'Notes from your guests will gather here.';
  document.getElementById('book').innerHTML = notes.map(function (p, i) {
    var r = p[0], names = p.map(function (x) { return x.guest.split(' ')[0]; });
    var by = names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : r.of;
    return '<figure class="note" style="--r:' + ((i * 37 % 7) - 3) * .6 + 'deg;--tape:' + TAPE[i % TAPE.length] + '"><p>' + esc(r.note) + '</p><div class="by">' + esc(by) + '</div><div class="when">' + fmtDay(new Date(r.at)) + '</div>' + (i % 3 === 0 ? '<img src="../art/m/' + STICK[(i / 3) % STICK.length] + '.webp" alt="">' : '') + '</figure>';
  }).join('') || '<p class="empty">No notes yet.</p>';

  document.getElementById('table').innerHTML = '<table class="raw"><thead><tr><th>Party</th><th>Guest</th><th>Coming to</th><th>Invitation</th><th>Received</th><th>Status</th></tr></thead><tbody>' +
    d.rows.map(function (r) { return '<tr><td>' + r.party + '</td><td>' + esc(r.guest) + '</td><td>' + esc(r.coming) + '</td><td>' + esc(r.list) + '</td><td>' + fmtDay(new Date(r.at)) + '</td><td>' + esc(r.status) + '</td></tr>'; }).join('') + '</tbody></table>';
}

function renderParties(P) {
  if (!P) { var cur = DATA.rows.filter(function (r) { return r.status !== 'replaced'; }), ps = {}; cur.forEach(function (r) { (ps[r.party] = ps[r.party] || []).push(r); }); P = Object.keys(ps).map(function (k) { return ps[k]; }).sort(function (a, b) { return a[0].at < b[0].at ? 1 : -1; }); }
  var q = state.q.toLowerCase();
  var shown = P.filter(function (p) {
    if (state.reg && p[0].coming !== 'Sending regrets') return false;
    if (state.ev && p[0].coming.indexOf(state.ev) < 0) return false;
    return !q || p.some(function (r) { return r.guest.toLowerCase().indexOf(q) >= 0; });
  });
  document.getElementById('parties').innerHTML = shown.map(function (p) {
    var r = p[0], no = r.coming === 'Sending regrets';
    return '<article class="party' + (no ? ' no' : '') + '"><h3>' + esc(r.of) + '<small>' + (no ? 'Regrets' : 'Party of ' + p.length) + '</small></h3><ul>' + p.map(function (x) { return '<li>' + esc(x.guest) + '</li>'; }).join('') + '</ul>' +
      (no ? '' : '<div class="ev">' + EVS.filter(function (e) { return r.coming.indexOf(e) >= 0; }).map(function (e) { return '<span style="background:' + EVC[e] + '">' + esc(e) + '</span>'; }).join('') + '</div>') +
      '<div class="meta">' + esc(r.list) + ' · ' + fmtDay(new Date(r.at)) + (r.note ? ' · left a note' : '') + '</div></article>';
  }).join('') || '<p class="empty">No one matches.</p>';
}

document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; renderParties(); });
document.getElementById('evf').addEventListener('click', function (e) { var b = e.target.closest('[data-ev]'); if (!b) return; state.ev = state.ev === b.dataset.ev ? '' : b.dataset.ev; [].forEach.call(this.children, function (c) { c.setAttribute('aria-pressed', String(c.dataset.ev === state.ev)); }); renderParties(); });
document.getElementById('regf').addEventListener('click', function () { state.reg = !state.reg; this.setAttribute('aria-pressed', String(state.reg)); renderParties(); });
document.getElementById('refresh').addEventListener('click', load);
function lock(msg) {
  document.body.classList.add('locked');
  document.getElementById('lockerr').textContent = msg;
  var f = document.getElementById('lockf'); f.pw.value = ''; f.pw.focus();
}
document.getElementById('lockf').addEventListener('submit', function (e) {
  e.preventDefault();
  var v = e.target.pw.value.trim(); if (!v) return;
  fingerprint(v).then(function (h) {
    if (h !== PASS) return lock('That password didn’t work. Try again.');
    keep(h); load();
  });
});
/* ?sample shows made-up replies, to preview the page without real data */
if (/sample/.test(location.search)) {
  document.body.classList.remove('locked');
  var bn = document.getElementById('banner'); bn.hidden = false; bn.innerHTML = '<span><b>Sample data.</b> These replies are made up.</span>';
  show(sample());
} else load();
