// Add-to-calendar for the celebrations a guest is coming to: one .ics file holds them all (Apple, Outlook and
// most others add every event at once); Google Calendar only takes one event per link, so it gets one link each.

const CAL_YEAR = 2027, CAL_UTC_OFFSET = 6;   // Calgary in July is UTC−6 (Mountain Daylight Time)

// '5 pm' → 17, '12 am' → 0
const hour = t => { const [, h, ap] = /(\d+)\s*(am|pm)/i.exec(t); return (+h % 12) + (ap.toLowerCase() === 'pm' ? 12 : 0); };
const stamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

function calEvent(e) {
  const from = hour(e.time), to = hour(e.ends || e.time);
  const start = new Date(Date.UTC(CAL_YEAR, 6, e.day, from + CAL_UTC_OFFSET));
  const end = new Date(Date.UTC(CAL_YEAR, 6, e.day + (to <= from ? 1 : 0), to + CAL_UTC_OFFSET));
  const p = PLACES[e.at];
  const site = location.origin + (LIST === 'w' ? '/' : '/' + LIST);
  return {
    name: e.name, id: e.name.toLowerCase().replace(/[^a-z]+/g, '-'),
    title: `${e.name} · Vanya & Jasneal`,
    start: stamp(start), end: stamp(end),
    where: `${e.at}, ${p.address}`,
    about: [e.short + '.', ...(e.schedule || []).map(([t, w]) => `${t}  ${w}`), 'What to wear: ' + e.wear, site].join('\n'),
  };
}

function googleLink(c) {
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: c.title, dates: c.start + '/' + c.end, location: c.where, details: c.about, ctz: 'America/Edmonton',
  });
}

function icsFile(cals) {
  const esc = s => s.replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const fold = line => line.match(/.{1,72}/g).join('\r\n ');   // lines over 75 characters continue on the next, indented
  const now = stamp(new Date());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//vandj.fyi//Vanya & Jasneal//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  cals.forEach(c => lines.push('BEGIN:VEVENT', `UID:${c.id}-${CAL_YEAR}@vandj.fyi`, 'DTSTAMP:' + now, 'DTSTART:' + c.start, 'DTEND:' + c.end,
    'SUMMARY:' + esc(c.title), 'LOCATION:' + esc(c.where), 'DESCRIPTION:' + esc(c.about), 'END:VEVENT'));
  lines.push('END:VCALENDAR');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.map(fold).join('\r\n') + '\r\n');
}

// the buttons under the thank-you: names are the celebrations the guest ticked
function calendarButtons(names) {
  const cals = MY_EVENTS.filter(e => names.includes(e.name)).map(calEvent);
  if (!cals.length) return '';
  const one = cals.length === 1;
  const google = one
    ? `<a class="cal-b" href="${googleLink(cals[0])}" target="_blank" rel="noopener">Google Calendar</a>`
    : `<button class="cal-b" type="button" aria-expanded="false" onclick="const l = this.closest('.cal').querySelector('.cal-gl'); l.hidden = !l.hidden; this.setAttribute('aria-expanded', !l.hidden)">Google Calendar</button>`;
  const list = one ? '' : '<div class="cal-gl" hidden><p>Google adds them one at a time:</p><div>' +
    cals.map(c => `<a href="${googleLink(c)}" target="_blank" rel="noopener">${c.name} <span aria-hidden="true">↗</span></a>`).join('') + '</div></div>';
  return `<div class="cal"><p class="cal-h">Add ${one ? 'it' : 'them'} to your calendar</p><div class="cal-row">` +
    `<a class="cal-b" href="${icsFile(cals)}" download="vanya-jasneal.ics">Apple · Outlook</a>${google}</div>${list}</div>`;
}

// after a yes: the hotels holding rooms for guests, each opening its own booking page
function stayButtons() {
  if (!HOTELS.length) return '';
  return `<div class="cal stay"><p class="cal-h">Need a place to stay?</p><p class="stay-t">We’ve set aside rooms at a special rate for our guests at two hotels.</p><div class="cal-row">` +
    HOTELS.map(h => `<a class="cal-b" href="${h.url}" target="_blank" rel="noopener">${h.name} <span aria-hidden="true">↗</span></a>`).join('') + '</div></div>';
}
