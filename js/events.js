// The celebrations: a card for each event, with its painting. Tapping a card opens it: it grows to fill the
// section, with what it means, what to wear and where, and the other celebrations wait on either side.
// One scroll, swipe or arrow moves one celebration along; the minimise button goes back to the cards.

const mapLink = place => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place + ', ' + PLACES[place].address);
const when = e => (e.schedule && !e.noFrom ? 'from ' : '') + e.time;
const dateLine = e => `${e.weekday}, July ${e.day} · <span>${when(e)}</span>`;
const swatches = e => !e.sw ? '' : '<span class="sw" aria-hidden="true">' + e.sw.map(c => `<i style="background:${c}"></i>`).join('') + '</span>';
const schedule = (e, cls) => !e.schedule ? '' :
  `<ol class="sch${cls ? ' ' + cls : ''}">` + e.schedule.map(([t, what]) => `<li><time>${t}</time><span>${what}</span></li>`).join('') + '</ol>';
// an opened card always lists its times: the schedule, or one line for an event without one ('5 pm' → '5:00 pm')
const clock = t => t.replace(/^(\d+)\s*(am|pm)$/i, '$1:00 $2');
const times = e => e.schedule ? schedule(e) : schedule({ schedule: [[clock(e.time), e.name]] });
// add this one celebration to a calendar
function calLinks(e) {
  const c = calEvent(e);
  return `<div class="o2-cal"><h4>Add to calendar</h4><span><a href="${icsFile([c])}" download="${c.id}.ics">Apple · Outlook</a>` +
    `<a href="${googleLink(c)}" target="_blank" rel="noopener">Google <span aria-hidden="true">↗</span></a></span></div>`;
}
// wide paintings are shown whole (fit); the rest fill their card (cv). 'mul' blends the painted paper into the card.
const picture = e => `<div class="o2-pic${e.art.startsWith('p-') ? ' mul' : ''}${e.fit ? '' : ' cv'}" style="--a:var(--a-${e.art})"></div>`;

function whereLine(e) {
  const p = PLACES[e.at];
  return p.priv
    ? `<b>${e.at}</b><span>${p.address}</span>`
    : `<a href="${mapLink(e.at)}" target="_blank" rel="noopener"><b class="ln">${e.at} <small>↗</small></b><span>${p.address}</span></a>`;
}

function card(e, i) {
  return `<li class="o2-c${e.crop ? ' crop' : ''}" data-i="${i}" style="--w:${e.wash};--g:${e.ink}${e.crop ? ';--crop:' + e.crop : ''}">` +
    `<div class="o2-art" role="img" aria-label="${e.cap}">${picture(e)}</div>` +
    `<div class="o2-tx"><p class="dt">${dateLine(e)}</p><h3>${e.name}</h3>` +
    (e.schedule ? schedule(e, 'pt') : `<p class="s">${e.short}</p>`) +
    `<p class="at">${whereLine(e)}</p>` +
    `<p class="wr">${swatches(e)}${e.wearShort}</p><button class="o2-more" type="button" data-open="${i}">Read more <span aria-hidden="true">→</span></button></div></li>`;
}

// phones fold "What it means" away behind a tap where a card would not otherwise fit on the screen
const WIDE = matchMedia('(min-width: 821px)');

function detail(i) {
  const e = MY_EVENTS[i], p = PLACES[e.at], prev = MY_EVENTS[i - 1], next = MY_EVENTS[i + 1];
  return `<button class="o2-min" type="button" data-close aria-label="Close, back to all the celebrations" title="Back to all the celebrations">` +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button>' +
    `<div class="o2-xa" role="img" aria-label="${e.cap}">${picture(e)}</div>` +
    '<div class="o2-xt">' +
    `<div class="o2-h"><p class="dt">${dateLine(e)}</p><h2 tabindex="-1">${e.name}${e.hindi && LIST !== 'j' ? ` <span lang="hi">${e.hindi}</span>` : ''}</h2><p class="s">${e.short}</p></div>` +
    `<div class="o2-b"><p class="m">${e.about}</p>${times(e)}` +
    `<details class="km" open><summary><h4>What it means</h4></summary><p class="k">${e.meaning}</p></details></div>` +
    `<div class="cols"><div><h4 class="wh">What to wear ${swatches(e)}</h4><p class="wr"><span>${e.wear}</span></p></div>` +
    `<div><h4>Where</h4><p class="at">${whereLine(e)}</p>${p.note ? `<p class="note">${p.note}</p>` : ''}</div></div>` +
    calLinks(e) +
    '<div class="nx">' +
    (prev ? `<button type="button" data-open="${i - 1}">← ${prev.name}</button>` : '<span></span>') +
    (next ? `<button type="button" data-open="${i + 1}">${next.name} →</button>` : '<a href="#rsvp" data-go="rsvp">RSVP →</a>') +
    '</div></div>';
}

function startEvents() {
  const sec = document.querySelector('.o2-all'), list = document.getElementById('evlist'), x = document.getElementById('o2x');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.2, .7, .2, 1)';
  sec.classList.toggle('few', MY_EVENTS.length < 4);
  list.style.setProperty('--n', MY_EVENTS.length);
  list.innerHTML = MY_EVENTS.map(card).join('');
  x.innerHTML = '<div class="o2-track">' + MY_EVENTS.map((e, i) =>
    `<article class="o2-p" data-i="${i}" style="--w:${e.wash};--g:${e.ink}${e.crop ? ';--crop:' + e.crop : ''}" aria-label="${e.name}">${detail(i)}</article>`).join('') + '</div>';
  const track = x.firstChild, panels = [...track.children];
  let at = -1, fitted = false;

  // the open celebration in the middle, its neighbours peeking in at the sides
  function place(animate) {
    const W = x.clientWidth, phone = W < 700;
    const peek = phone ? 16 : Math.min(140, Math.max(56, W * .08)), gap = phone ? 8 : 26;
    const pw = Math.min(1180, W - 2 * peek - 2 * gap);
    x.style.setProperty('--pw', pw + 'px'); track.style.gap = gap + 'px';
    track.style.transition = animate && !calm.matches ? '' : 'none';
    track.style.transform = `translateX(${(W - pw) / 2 - at * (pw + gap)}px)`;
  }
  function go(i, animate = true) {
    if (i < 0 || i >= panels.length) return;
    at = i; sec.dataset.i = i;
    panels.forEach((p, j) => {
      p.classList.toggle('on', j === i);
      p.toggleAttribute('aria-hidden', j !== i);
      [...p.children].forEach(c => { c.inert = j !== i; });   // only the open one can be read and tabbed through
    });
    place(animate);
    if (!fitted) { fitted = true; fitCards(); }
    panels[i].querySelector('h2').focus({ preventScroll: true });
  }

  // phones: every opened card is one screen tall, with its parts lined up from card to card: the first paragraph
  // and "What to wear" start at the same height on every card. "What it means" folds away on a card that would overflow.
  function fitCards() {
    const parts = p => [p.querySelector('.o2-h'), p.querySelector('.o2-b')];
    panels.forEach(p => { p.querySelector('.km').open = true; parts(p).forEach(el => { el.style.minHeight = ''; }); });
    if (WIDE.matches) return;
    const room = innerHeight - 56 - 24;
    const line = () => {   // every card's header and body as tall as the tallest, so the parts line up
      panels.forEach(p => parts(p).forEach(el => { el.style.minHeight = ''; }));
      const hh = Math.max(...panels.map(p => parts(p)[0].offsetHeight)), bh = Math.max(...panels.map(p => parts(p)[1].offsetHeight));
      panels.forEach(p => { const [h, b] = parts(p); h.style.minHeight = hh + 'px'; b.style.minHeight = bh + 'px'; });
    };
    // fold "What it means" away on the longest card until every card fits on the screen
    for (let n = 0; n < panels.length; n++) {
      line();
      const tall = panels.some(p => { p.style.minHeight = '0'; const over = p.scrollHeight > room; p.style.minHeight = ''; return over; });
      if (!tall) break;
      const open = panels.filter(p => p.querySelector('.km').open);
      if (!open.length) break;
      panels.forEach(p => parts(p).forEach(el => { el.style.minHeight = ''; }));   // compare their own heights
      open.reduce((a, b) => (parts(b)[1].offsetHeight > parts(a)[1].offsetHeight ? b : a)).querySelector('.km').open = false;
    }
  }

  function open(i) {
    const card = list.children[i], s0 = sec.getBoundingClientRect(), c = card.getBoundingClientRect();
    sec.classList.add('open'); x.hidden = false;
    go(i, false);
    sec.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (calm.matches) return;
    // the tapped card grows into the open one; the neighbours slide in from the sides
    const s1 = sec.getBoundingClientRect(), p = panels[i].getBoundingClientRect();
    const k = c.width / p.width;
    const dx = (c.left - s0.left + c.width / 2) - (p.left - s1.left + p.width / 2);
    const dy = (c.top - s0.top + c.height / 2) - (p.top - s1.top + p.height / 2);
    panels[i].animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: EASE });
    panels.forEach((q, j) => { if (j !== i) q.animate([{ opacity: 0, translate: `${Math.sign(j - i) * 90}px 0`, offset: 0 }], { duration: 700, delay: 120, easing: EASE, fill: 'backwards' }); });
  }
  function close() {
    const i = at;
    const done = () => {
      sec.classList.remove('open'); x.hidden = true; delete sec.dataset.i; at = -1;
      sec.scrollIntoView({ behavior: 'instant', block: 'start' });
      list.children[i]?.querySelector('.o2-more')?.focus({ preventScroll: true });
      if (!calm.matches) [...list.children].forEach((c, j) =>
        c.animate([{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 40 * j, easing: EASE, fill: 'backwards' }));
    };
    if (calm.matches) return done();
    x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 200, easing: 'ease-in' }).onfinish = done;
  }

  sec.addEventListener('click', ev => {
    if (ev.target.closest('[data-close]')) return close();
    const b = ev.target.closest('[data-open]');
    if (b) return at < 0 ? open(+b.dataset.open) : go(+b.dataset.open);
    const side = ev.target.closest('.o2-p:not(.on)');   // a neighbour peeking in: bring it to the middle
    if (side) return go(+side.dataset.i);
    const c = ev.target.closest('.o2-c');
    if (c && !ev.target.closest('a')) open(+c.dataset.i);
  });
  sec.addEventListener('keydown', ev => {
    if (at < 0) return;
    if (ev.key === 'Escape') close();
    else if (ev.key === 'ArrowRight') go(at + 1);
    else if (ev.key === 'ArrowLeft') go(at - 1);
  });
  addEventListener('resize', () => { fitted = false; if (at >= 0) { place(false); fitted = true; fitCards(); } });

  // one scroll gesture moves one celebration: after the first nudge, the rest of the gesture (a trackpad keeps
  // sending scrolls for a second or so) is ignored until it has been quiet for a moment
  let held = false, heldUntil = 0, quiet;
  const release = () => { const wait = heldUntil - Date.now(); if (wait > 0) quiet = setTimeout(release, wait); else held = false; };
  x.addEventListener('wheel', ev => {
    if (at < 0) return;
    const across = Math.abs(ev.deltaX) > Math.abs(ev.deltaY), d = across ? ev.deltaX : ev.deltaY;
    if (!across) {
      // scrolling up or down: still lets the page scroll to show the rest of a tall card, and past the first or last one
      const r = panels[at].getBoundingClientRect();
      if ((d > 0 && r.bottom > innerHeight + 4) || (d < 0 && r.top < 52)) return;
      if (!held && ((d > 0 && at === panels.length - 1) || (d < 0 && at === 0))) return;
    }
    ev.preventDefault();
    if (!held && Math.abs(d) > 3) { go(at + Math.sign(d)); held = true; heldUntil = Date.now() + 650; }
    clearTimeout(quiet); quiet = setTimeout(release, 220);
  }, { passive: false });

  // phones: a sideways swipe moves one celebration; up and down still scrolls
  let t0 = null;
  x.addEventListener('touchstart', ev => { const t = ev.touches[0]; t0 = [t.clientX, t.clientY]; }, { passive: true });
  x.addEventListener('touchend', ev => {
    if (!t0 || at < 0) return;
    const t = ev.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(at - Math.sign(dx));
  }, { passive: true });
}
