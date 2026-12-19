// The reply form. Each guest names everyone coming with them, picks the celebrations and can leave a note.
// Replies go to the Google Sheet through the Apps Script web app (apps-script/Code.gs), one row per guest.

// opened from this computer (localhost or a file): nothing is sent, so testing doesn't add rows to the sheet
const PREVIEW = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);

function startRsvp() {
  const f = document.getElementById('rf'), party = document.getElementById('rs3p'), ok = document.getElementById('rok');
  document.getElementById('replyby').textContent = REPLY_BY;
  document.getElementById('rsvpev').innerHTML = MY_EVENTS.map(e =>
    `<li><label style="--g:${e.ink}"><input type="checkbox" name="ev" value="${e.name}" checked><i aria-hidden="true"></i><b>${e.name}</b><span>${e.weekday.slice(0, 3)}, July ${e.day}</span></label></li>`).join('');

  // one name box per extra guest; names already typed stay when the count changes
  const setCount = (n, focus) => {
    n = Math.max(1, Math.min(12, n));
    f.g.value = n; f.go.value = n;
    while (party.children.length < n - 1) {
      const l = document.createElement('label');
      l.className = 'rs3-guest';
      l.innerHTML = `<span>Guest ${party.children.length + 2}</span><input type="text" name="pn" autocomplete="off" placeholder="Their full name" required>`;
      party.appendChild(l);
      if (focus) l.querySelector('input').focus();
    }
    while (party.children.length > n - 1) party.lastElementChild.remove();
  };
  f.querySelector('.rs3-step').addEventListener('click', ev => {
    const b = ev.target.closest('[data-d]');
    if (b) setCount(+f.g.value + +b.dataset.d, b.dataset.d > 0);
  });

  // a reply already sent from this browser: fill the form in behind it and show the thank-you note
  const past = savedReply();
  if (past) {
    f.n.value = past.names[0] || '';
    f.em.value = past.email || '';
    setCount(past.names.length, false);
    f.querySelectorAll('[name=pn]').forEach((i, k) => { i.value = past.names[k + 1] || ''; });
    f.querySelectorAll('[name=ev]').forEach(c => { c.checked = past.events.includes(c.value); });
    f.msg.value = past.msg || '';
    const card = f.closest('.rs3-in');
    card.classList.add('rs3-gone');
    landed(card, thanks(past.names[0].split(' ')[0], past.events), true);
  }

  f.addEventListener('submit', ev => {
    ev.preventDefault();
    const go = f.querySelector('.rs3-go'), card = f.closest('.rs3-in');
    const events = [...f.querySelectorAll('[name=ev]:checked')].map(c => c.value);
    const who = f.n.value.trim(), first = who.split(' ')[0];
    const names = [who, ...[...f.querySelectorAll('[name=pn]')].map(i => i.value.trim())];
    go.disabled = true;
    // no-cors: we can't read the script's answer, only whether the request went out
    const sent = PREVIEW ? Promise.resolve('preview') : fetch(RSVP_URL, {
      method: 'POST', mode: 'no-cors',
      body: new URLSearchParams({
        name: who, email: f.em.value.trim(), party: JSON.stringify(names), message: f.msg.value.trim(),
        guests: events.length ? f.g.value : '0', events: events.length ? events.join(', ') : 'Sending regrets',
        list: LIST_NAME, website: f.website.value,   // website: a hidden field only bots fill in
      }),
    }).then(() => 'ok', () => 'fail');
    const note = thanks(first, events);
    Promise.all([sent, flyReply(card, who)]).then(([result]) => {
      if (result === 'fail') {
        flyBack(card);
        ok.textContent = 'That didn’t go through. Please check your connection and try again.';
        ok.hidden = false;
        return;
      }
      landed(card, note);
      saveReply({ names, email: f.em.value.trim(), events, msg: f.msg.value });
    });
  });
}

// the thank-you note for a reply: { title, text, extra }
function thanks(first, events) {
  const safe = first.replace(/[<>&"]/g, '');
  return events.length
    ? { title: `Thank you, ${safe}`, text: 'We can’t wait to celebrate with you.', extra: calendarButtons(events) + stayButtons() }
    : { title: `We’ll miss you, ${safe}`, text: 'Thank you for letting us know.' };
}

// the reply sent from this browser, kept per guest list so the thank-you note shows on the next visit
const REPLY_KEY = 'vj-rsvp-' + LIST;
function saveReply(r) { try { localStorage.setItem(REPLY_KEY, JSON.stringify(r)); } catch (e) {} }
function savedReply() {
  try {
    const r = JSON.parse(localStorage.getItem(REPLY_KEY));
    return r && Array.isArray(r.names) && r.names[0] && Array.isArray(r.events) ? r : null;
  } catch (e) { return null; }
}
