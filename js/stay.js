// While you're in Calgary: the hotels holding rooms for guests, then four places worth the drive, each a watercolour.
// short: the line under each name. drive: from the hotels (northeast Calgary, by the airport). map: what Google Maps searches for.
// img: the watercolour (art/<img>.webp, with a smaller copy in art/m/).
const SIGHTS = [
  { name: 'Calgary Stampede', drive: '25 min', img: 't-stampede', map: 'Stampede Park, Calgary, AB', short: 'The world-famous Canadian rodeo, July 9–18 only' },
  { name: 'Drumheller', drive: '1 h 30 min', img: 't-drum', map: 'Royal Tyrrell Museum, Drumheller, AB', short: 'Alberta’s hoodoos and the Royal Tyrrell dinosaur museum' },
  { name: 'Banff', drive: '1 h 45 min', img: 't-banff', map: 'Banff, AB', short: 'The mountain town, with hot springs and the gondola' },
  { name: 'Lake Louise', drive: '2 h 15 min', img: 't-louise', map: 'Lake Louise, AB', short: 'The turquoise glacier lake, for canoeing and hikes' },
];

const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="currentColor"/><circle cx="12" cy="9" r="2.6" fill="#FFFDF7"/></svg>';
const CAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11h.5A1.5 1.5 0 0 1 21 12.5V17h-2v1.5a1 1 0 0 1-2 0V17H7v1.5a1 1 0 0 1-2 0V17H3v-4.5A1.5 1.5 0 0 1 4.5 11zm2.2 0h9.6l-1.2-3.4a.6.6 0 0 0-.6-.4H9a.6.6 0 0 0-.6.4zM6.5 14.8a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm11 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z" fill="currentColor"/></svg>';

function startStay() {
  document.getElementById('stsights').innerHTML = SIGHTS.map(s =>
    `<li><div class="st-pic"><img src="art/${s.img}.webp" srcset="art/m/${s.img}.webp 380w, art/${s.img}.webp 520w" sizes="(max-width: 620px) 42vw, 22vw" alt="" loading="lazy"></div>` +
    `<h4>${s.name}</h4><p class="st-drive">${CAR}${s.drive}<span> from the hotels</span></p><p class="st-tx">${s.short}</p>` +
    `<a class="st-pin" href="${mapUrl(s.map)}" target="_blank" rel="noopener">${PIN}Map</a></li>`).join('');
  document.getElementById('sthotels').innerHTML = HOTELS.map(h =>
    `<li><b>${h.name}</b><small>${h.place}</small><span class="st-acts"><a class="st-b" href="${h.url}" target="_blank" rel="noopener">Book at our rate <span aria-hidden="true">↗</span></a>` +
    `<a class="st-pin" href="${mapUrl(h.map)}" target="_blank" rel="noopener">${PIN}Map</a></span></li>`).join('');
}
