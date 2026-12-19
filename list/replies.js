// The couple's replies page. Reads the RSVPs tab of the Google Sheet (shared by link) and draws
// the totals, who is coming to what, the guest list by party and the notes. Behind a simple password.
var EVC = { 'Mehndi': '#2F5D45', 'Sangeet & Jaggo': '#14305E', 'Haldi': '#A87A0C', 'Wedding': '#8E1F3F', 'Reception': '#4A2545' };
var EVS = Object.keys(EVC), LISTS = ['Vanya', 'Jasneal', 'Wedding + reception'];   // vandj.fyi/v, /j, and vandj.fyi itself
var SIDE = { 'Vanya': 'Vanya’s side', 'Jasneal': 'Jasneal’s side', 'Wedding + reception': 'Wedding + reception' };   /* how each link is named on this page */
function side(l) { return SIDE[l] || l; }
var STICK = ['p-humming', 'p-peacock', 'p-pom', 'p-sprig', 'p-haldi'], TAPE = ['#E7C9A0', '#C9D9B8', '#E5B8C0', '#BFCFE0', '#EAD9A6'];
var state = { q: '', ev: '', reg: false, old: false }, DATA = null;
/* the sheet's script (the same one the site's reply form posts to). It only hands over the replies, or deletes
   a row, when it's sent the right password; the password is kept in the script's own settings, not in this code. */
var SCRIPT = 'https://script.google.com/macros/s/AKfycbw3h-hzdMCt8taNeVjqE6zaC06MLC0zxIhUUK-m_PxWtL0G7vfNq36p2Zjeoc7FRUxi/exec';
var BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* The password is remembered on this device for a year (a cookie, with a backup copy), so repeat visits open straight away. */
function keep(v) {
  document.cookie = 'vjlist=' + (v ? encodeURIComponent(v) + ';max-age=31536000' : ';max-age=0') + ';path=/list;SameSite=Strict' + (location.protocol === 'https:' ? ';Secure' : '');
  try { v ? localStorage.setItem('vj-list', v) : localStorage.removeItem('vj-list'); } catch (e) {}
}
function remembered() { var c = /(?:^|; )vjlist=([^;]+)/.exec(document.cookie); if (c) return decodeURIComponent(c[1]); try { return localStorage.getItem('vj-list') || ''; } catch (e) { return ''; } }
/* ask the script for every row; it answers "no" if the password is wrong */
function fetchRows(key) {
  return fetch(SCRIPT, { method: 'POST', body: new URLSearchParams({ action: 'list', key: key }) }).then(function (r) { return r.text(); }).then(function (t) {
    if (t === 'no') return null;
    return JSON.parse(t).rows.filter(function (r) { return r.guest && r.party; });
  });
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
    for (var g = 0; g < (no ? 1 : n); g++) rows.push({ at: at, party: p, of: who, guest: g ? F[Math.floor(r() * F.length)] + ' ' + ln : who, coming: evs, list: list, note: g ? '' : note, email: g ? '' : who.toLowerCase().replace(' ', '.') + '@example.com', status: 'current' });
  }
  return { rows: rows, sample: true };
}

function load() {
  var b = document.getElementById('banner'), key = remembered();
  if (!key) return lock('');
  document.body.classList.remove('locked');
  document.getElementById('upd').innerHTML = 'Loading…';
  fetchRows(key).then(function (rows) {
    if (!rows) { keep(''); return lock('That password no longer works. Enter the new one.'); }
    b.hidden = true; show({ rows: rows });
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
    '<div class="tile"><span>Not coming</span><b>' + regrets.length + '</b><small>' + (regrets.length === 1 ? 'party' : 'parties') + '</small></div>' +
    '<div class="tile"><span>Notes for you</span><b>' + notes.length + '</b><small><a href="#book">read them ↓</a></small></div>';

  function bars(el, items) {
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat(1));
    document.getElementById(el).innerHTML = items.map(function (i) {
      return '<div class="bar" tabindex="0"><span class="nm">' + (i.c ? '<i style="background:' + i.c + '"></i>' : '') + esc(i.k) + (i.sub ? '<small>' + esc(i.sub) + '</small>' : '') + '</span><div class="tr"><div class="fl" style="width:' + (100 * i.v / max) + '%"></div></div><span class="v">' + i.v + '</span><span class="tip">' + esc(i.tip) + '</span></div>';
    }).join('');
  }
  bars('events', EVS.map(function (e) { var n = coming.filter(function (r) { return r.coming.indexOf(e) >= 0; }); var pn = {}; n.forEach(function (r) { pn[r.party] = 1; }); return { k: e, c: EVC[e], v: n.length, tip: n.length + ' guests from ' + Object.keys(pn).length + (Object.keys(pn).length === 1 ? ' party' : ' parties') }; }));
  bars('lists', LISTS.concat(cur.map(function (r) { return r.list; }).filter(function (l, i, a) { return l && LISTS.indexOf(l) < 0 && a.indexOf(l) === i; })).map(function (l) {
    var n = coming.filter(function (r) { return r.list === l; }).length;
    var ps = P.filter(function (p) { return p[0].list === l; }), no = ps.filter(function (p) { return p[0].coming === 'Sending regrets'; }).length;
    return { k: side(l), sub: ps.length + (ps.length === 1 ? ' party' : ' parties') + ' replied' + (no ? ', ' + no + ' not coming' : ''), v: n,
      tip: n + ' guests coming (' + Math.round(100 * n / Math.max(1, coming.length)) + '% of everyone coming)' };
  }));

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
  renderParties();

  document.getElementById('booksub').textContent = notes.length ? notes.length + (notes.length === 1 ? ' note' : ' notes') + ' from your guests' : 'Notes from your guests will gather here.';
  document.getElementById('book').innerHTML = notes.map(function (p, i) {
    var r = p[0], names = p.map(function (x) { return x.guest.split(' ')[0]; });
    var by = names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : r.of;
    return '<figure class="note" style="--r:' + ((i * 37 % 7) - 3) * .6 + 'deg;--tape:' + TAPE[i % TAPE.length] + '"><p>' + esc(r.note) + '</p><div class="by">' + esc(by) + '</div><div class="when">' + fmtDay(new Date(r.at)) + '</div>' + (i % 3 === 0 ? '<img src="../art/m/' + STICK[(i / 3) % STICK.length] + '.webp" alt="">' : '') + '</figure>';
  }).join('') || '<p class="empty">No notes yet.</p>';

}

/* the guest list: every guest on a row, the guests who replied together grouped as a party, newest first */
function renderParties() {
  var rows = DATA.rows.filter(function (r) { return state.old || r.status !== 'replaced'; }), ps = {};
  rows.forEach(function (r) { (ps[r.party] = ps[r.party] || []).push(r); });
  var P = Object.keys(ps).map(function (k) { return ps[k]; }).sort(function (a, b) { return a[0].at < b[0].at ? 1 : -1; });
  var q = state.q.toLowerCase();
  var shown = P.filter(function (p) {
    if (state.reg && p[0].coming !== 'Sending regrets') return false;
    if (state.ev && p[0].coming.indexOf(state.ev) < 0) return false;
    return !q || p.some(function (r) { return r.guest.toLowerCase().indexOf(q) >= 0 || r.of.toLowerCase().indexOf(q) >= 0 || (r.email || '').indexOf(q) >= 0; });
  });
  var n = shown.reduce(function (t, p) { return t + p.length; }, 0);
  document.getElementById('gcount').textContent = n + (n === 1 ? ' guest' : ' guests') + ' in ' + shown.length + (shown.length === 1 ? ' party' : ' parties');
  document.getElementById('parties').innerHTML = !shown.length ? '<p class="empty">No one matches.</p>' :
    '<table class="glist"><thead><tr><th>Guest</th><th>Coming to</th><th class="wide">Invitation</th><th class="wide">Replied</th><th><span class="sr">Delete</span></th></tr></thead>' +
    shown.map(function (p) {
      var r = p[0], no = r.coming === 'Sending regrets', old = r.status === 'replaced', span = ' rowspan="' + p.length + '"';
      var evs = no ? '<span class="nope">Not coming</span>' : EVS.filter(function (e) { return r.coming.indexOf(e) >= 0; }).map(function (e) { return '<span class="tag" style="--c:' + EVC[e] + '">' + esc(e) + '</span>'; }).join('');
      return '<tbody class="pty' + (no ? ' no' : '') + (old ? ' old' : '') + '">' + p.map(function (x, i) {
        return '<tr>' +
          '<td class="who">' + (i ? '' : '<span class="pn">' + 'Party of ' + p.length + (old ? ' · replaced by a newer reply' : '') + (r.note ? ' · left a note' : '') + '</span>') +
            '<b>' + esc(x.guest) + '</b>' + (i || !r.email ? '' : '<a class="em" href="mailto:' + esc(r.email) + '">' + esc(r.email) + '</a>') + (i ? '' : '<span class="mob">' + esc(side(r.list)) + ' · ' + fmtDay(new Date(r.at)) + '</span>') + '</td>' +
          (i ? '' : '<td class="evs"' + span + '><div class="tags">' + evs + '</div></td><td class="wide"' + span + '>' + esc(side(r.list)) + '</td><td class="wide when"' + span + '>' + fmtDay(new Date(r.at)) + '</td>') +
          '<td class="x"><button type="button" class="del" data-party="' + r.party + '" data-guest="' + esc(x.guest) + '" title="Delete this row" aria-label="Delete ' + esc(x.guest) + '">' + BIN + '</button></td></tr>';
      }).join('') + '</tbody>';
    }).join('') + '</table>';
}

document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; renderParties(); });
document.getElementById('evf').addEventListener('click', function (e) { var b = e.target.closest('[data-ev]'); if (!b) return; state.ev = state.ev === b.dataset.ev ? '' : b.dataset.ev; [].forEach.call(this.children, function (c) { c.setAttribute('aria-pressed', String(c.dataset.ev === state.ev)); }); renderParties(); });
document.getElementById('regf').addEventListener('click', function () { state.reg = !state.reg; this.setAttribute('aria-pressed', String(state.reg)); renderParties(); });
document.getElementById('oldf').addEventListener('click', function () { state.old = !state.old; this.setAttribute('aria-pressed', String(state.old)); renderParties(); });
document.getElementById('refresh').addEventListener('click', load);
/* every email from the current replies, one per party, ready to paste into Bcc */
document.getElementById('mails').addEventListener('click', function () {
  var seen = {}, list = DATA.rows.filter(function (r) { return r.status !== 'replaced' && r.email && !seen[r.email] && (seen[r.email] = 1); }).map(function (r) { return r.email; });
  var b = this, done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copy emails'; }, 2200); };
  if (!list.length) return done('No emails yet');
  navigator.clipboard.writeText(list.join(', ')).then(function () { done(list.length + ' copied'); }, function () { prompt('Copy these emails:', list.join(', ')); });
});
function lock(msg) {
  document.body.classList.add('locked');
  document.getElementById('lockerr').textContent = msg;
  var f = document.getElementById('lockf'); f.pw.value = ''; f.pw.focus();
}
document.getElementById('lockf').addEventListener('submit', function (e) {
  e.preventDefault();
  var v = e.target.pw.value.trim(); if (!v) return;
  var go = e.target.querySelector('button'); if (go) go.disabled = true;
  fetchRows(v).then(function (rows) {
    if (go) go.disabled = false;
    if (!rows) return lock('That password didn’t work. Try again.');
    keep(v); document.body.classList.remove('locked'); document.getElementById('banner').hidden = true; show({ rows: rows });
  }, function () { if (go) go.disabled = false; lock('Couldn’t reach the sheet just now. Check your connection.'); });
});
document.getElementById('parties').addEventListener('click', function (e) {
  var b = e.target.closest('.del'); if (!b) return;
  var party = b.dataset.party, guest = b.dataset.guest;
  if (!confirm('Delete ' + guest + ' (party ' + party + ') from the sheet? This can’t be undone.')) return;
  var gone = function () {
    DATA.rows = DATA.rows.filter(function (r) { return !(String(r.party) === party && r.guest === guest); });
    show(DATA);
  };
  if (/sample/.test(location.search)) return gone();
  var k = remembered(); if (!k) return lock('');
  b.disabled = true;
  fetch(SCRIPT, { method: 'POST', body: new URLSearchParams({ action: 'delete', key: k, party: party, guest: guest }) }).then(function (r) { return r.text(); }).then(function (t) {
    if (t === 'deleted' || t === 'none') return gone();   /* none: it was already gone */
    b.disabled = false;
    if (t === 'no') { keep(''); return lock('That password no longer works. Enter the new one.'); }
    alert('That didn’t delete. Try again in a moment.');
  }, function () { b.disabled = false; alert('Couldn’t reach the sheet. Check your connection and try again.'); });
});

/* ?sample shows made-up replies, to preview the page without real data */
if (/sample/.test(location.search)) {
  document.body.classList.remove('locked');
  var bn = document.getElementById('banner'); bn.hidden = false; bn.innerHTML = '<span><b>Sample data.</b> These replies are made up.</span>';
  show(sample());
} else load();
