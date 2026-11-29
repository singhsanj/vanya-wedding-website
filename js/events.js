// The celebrations: a card for each event, with its painting. Tapping a card opens it to the whole
// section, with what it means, what to wear and where; the arrows step to the next and previous events.

const mapLink = place => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place + ', ' + PLACES[place].address);
const when = e => (e.schedule && !e.noFrom ? 'from ' : '') + e.time;
const dateLine = e => `${e.weekday}, July ${e.day} · <span>${when(e)}</span>`;
const swatches = e => '<span class="sw" aria-hidden="true">' + e.sw.map(c => `<i style="background:${c}"></i>`).join('') + '</span>';
const schedule = (e, cls) => !e.schedule ? '' :
  `<ol class="sch${cls ? ' ' + cls : ''}">` + e.schedule.map(([t, what]) => `<li><time>${t}</time><span>${what}</span></li>`).join('') + '</ol>';
// wide paintings are shown whole (fit); the rest fill their card (cv). 'mul' blends the painted paper into the card.
const picture = e => `<div class="o2-pic${e.art.startsWith('p-') ? ' mul' : ''}${e.fit ? '' : ' cv'}" style="--a:var(--a-${e.art})"></div>`;

function whereLine(e) {
  const p = PLACES[e.at];
  return p.priv
    ? `<b>${e.at}</b><span>${p.address} · address to guests</span>`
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

function detail(i) {
  const e = MY_EVENTS[i], p = PLACES[e.at], prev = MY_EVENTS[i - 1], next = MY_EVENTS[i + 1];
  return `<button class="o2-back" type="button" data-close>← All events</button><div class="o2-xa" role="img" aria-label="${e.cap}">${picture(e)}</div>` +
    '<div class="o2-xt">' +
    `<p class="dt">${dateLine(e)}</p><h2 tabindex="-1">${e.name}${e.hindi ? ` <span lang="hi">${e.hindi}</span>` : ''}</h2><p class="s">${e.short}</p>` +
    `<p class="m">${e.about}</p>${schedule(e)}` +
    `<h4>What it means</h4><p class="k">${e.meaning}</p>` +
    `<div class="cols"><div><h4>What to wear</h4><p class="wr">${swatches(e)}<span>${e.wear}</span></p></div>` +
    `<div><h4>Where</h4><p class="at">${whereLine(e)}</p>${p.note ? `<p class="note">${p.note}</p>` : ''}</div></div>` +
    '<div class="nx">' +
    (prev ? `<button type="button" data-open="${i - 1}">← ${prev.name}</button>` : '<span></span>') +
    (next ? `<button type="button" data-open="${i + 1}">${next.name} →</button>` : '<a href="#rsvp" data-go="rsvp">RSVP →</a>') +
    '</div></div>';
}

function startEvents() {
  const sec = document.querySelector('.o2-all'), list = document.getElementById('evlist'), x = document.getElementById('o2x');
  sec.classList.toggle('few', MY_EVENTS.length < 4);
  list.style.setProperty('--n', MY_EVENTS.length);
  list.innerHTML = MY_EVENTS.map(card).join('');

  function open(i, stay) {
    const e = MY_EVENTS[i];
    x.style.setProperty('--w', e.wash);
    x.style.setProperty('--g', e.ink);
    x.innerHTML = detail(i);
    sec.classList.add('open'); x.hidden = false; sec.dataset.i = i;
    if (!stay) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
    x.querySelector('h2').focus({ preventScroll: true });
  }
  function close() {
    const i = sec.dataset.i;
    sec.classList.remove('open'); x.hidden = true; delete sec.dataset.i;
    sec.querySelector(`.o2-c[data-i="${i}"] .o2-more`)?.focus({ preventScroll: true });
    sec.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  sec.addEventListener('click', ev => {
    if (ev.target.closest('[data-close]')) return close();
    const b = ev.target.closest('[data-open]');
    if (b) return open(+b.dataset.open, sec.classList.contains('open'));
    const c = ev.target.closest('.o2-c');
    if (c && !ev.target.closest('a')) open(+c.dataset.i);
  });
  sec.addEventListener('keydown', ev => { if (ev.key === 'Escape' && sec.classList.contains('open')) close(); });
}
