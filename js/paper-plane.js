// When a reply is sent, the card folds into a letter, then an envelope, then a paper plane that flies off
// to the top right. The plane is four paper facets drawn in SVG; each stage is the same four shapes in new places.

// four facets, each four points (x,y) in a 200 x 140 box: the open letter, the folded envelope, the plane (nose right)
const PLANE = {
  sheet: [[30,10, 72,10, 72,130, 30,130], [72,10, 128,10, 128,130, 72,130], [128,10, 170,10, 170,130, 128,130], [30,10, 170,10, 170,10, 30,10]],
  env:   [[40,34, 100,78, 100,78, 40,112], [40,34, 160,34, 160,112, 40,112], [160,34, 160,112, 100,78, 100,78], [40,34, 160,34, 100,84, 100,84]],
  plane: [[8,30, 192,66, 192,66, 92,72], [92,72, 192,66, 192,66, 74,104], [8,30, 92,72, 92,72, 60,62], [92,72, 192,66, 192,66, 92,72]],
};
const PLANE_FILL = ['#FFFBF2', '#F1E4C6', '#D9C291', '#E8D7B0'];
const SVG = 'http://www.w3.org/2000/svg';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const wait = ms => new Promise(r => setTimeout(r, ms));
const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
// runs step(t) every frame for ms milliseconds, t going 0 → 1
const tween = (ms, step) => new Promise(done => {
  const t0 = performance.now();
  (function frame(now) { const t = Math.min(1, (now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(frame); else done(); })(t0);
});

function flyReply(card, who) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { card.classList.add('rs3-gone'); return wait(300); }
  const r = card.getBoundingClientRect(), W = Math.min(300, r.width * .72), sc = W / 200;

  const sky = document.createElementNS(SVG, 'svg');
  sky.setAttribute('class', 'rs3-sky'); sky.setAttribute('aria-hidden', 'true');
  const trail = document.createElementNS(SVG, 'path');
  trail.setAttribute('class', 'rs3-trail'); sky.appendChild(trail);
  const g = document.createElementNS(SVG, 'g'); sky.appendChild(g);
  const polys = PLANE_FILL.map(c => {
    const p = document.createElementNS(SVG, 'polygon');
    for (const [k, v] of Object.entries({ fill: c, stroke: '#B8975A', 'stroke-width': '1.5', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
    g.appendChild(p); return p;
  });
  // the writing on the letter: the sender's name, a few lines and a V&J seal
  const ink = document.createElementNS(SVG, 'g'); ink.setAttribute('class', 'rs3-ink'); g.appendChild(ink);
  ink.innerHTML = `<text x="100" y="40" text-anchor="middle">${(who || 'Our reply').replace(/[<&]/g, '')}</text><path d="M50 62h100M50 78h100M50 94h70"/>` +
    '<g class="rs3-seal"><circle cx="100" cy="80" r="11"/><text x="100" y="84" text-anchor="middle">V&amp;J</text></g>';
  document.body.appendChild(sky);

  const cx = r.left + r.width / 2, cy = (Math.max(r.top, 70) + Math.min(r.bottom, innerHeight)) / 2;   // the middle of the part of the card on screen
  const place = (x, y, rot, s) => g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${sc * s}) translate(-100 -70)`);
  const shape = (a, b, t) => polys.forEach((p, i) => {
    p.setAttribute('points', mix(PLANE[a][i], PLANE[b][i], t).join(' '));
    if (a === 'card') p.setAttribute('fill', 'rgb(' + mix(hex('#FCF9F2'), hex(PLANE_FILL[i]), t).map(Math.round).join(',') + ')');   // card-coloured at first, the folds shade in
  });
  // stage 0 is the card itself: its visible rectangle in the plane's units, cut into the letter's facets
  const L = (x, y) => [(x - cx) / sc + 100, (y - cy) / sc + 70];
  const top = Math.max(r.top, 64), bot = Math.min(r.bottom, innerHeight - 8), x0 = r.left, x3 = r.right, x1 = x0 + (x3 - x0) * .3, x2 = x0 + (x3 - x0) * .7;
  const strip = (a, b) => [...L(a, top), ...L(b, top), ...L(b, bot), ...L(a, bot)];
  PLANE.card = [strip(x0, x1), strip(x1, x2), strip(x2, x3), [...L(x0, top), ...L(x3, top), ...L(x3, top), ...L(x0, top)]];
  shape('card', 'card', 0); place(cx, cy, 0, 1); ink.style.opacity = 0;
  card.classList.add('rs3-gone');

  return wait(155)
    .then(() => { card.classList.add('rs3-fold'); return tween(370, t => { shape('card', 'sheet', ease(t)); ink.style.opacity = Math.max(0, t * 2 - 1); }); })
    .then(() => tween(390, t => { shape('sheet', 'env', ease(t)); ink.style.opacity = 1 - ease(t) * .85; }))
    .then(() => { sky.classList.add('sealed'); return wait(270); })
    .then(() => tween(390, t => { shape('env', 'plane', ease(t)); place(cx, cy, -8 * ease(t), 1); ink.style.opacity = .15 * (1 - t); }))
    .then(() => wait(110))
    .then(() => {
      // the flight: a cubic curve that dips forward first, then climbs away to the top right, leaving a dashed trail
      const P = [[cx, cy], [cx + W * .35, cy + W * .4], [Math.max(cx + W * 1.2, innerWidth * .8), cy + W * .25], [innerWidth + W, cy - innerHeight * .75]], pts = [];
      return tween(1235, t0 => {
        const t = t0 * t0 * (1.6 - .6 * t0), u = 1 - t;
        const at = k => u*u*u*P[0][k] + 3*u*u*t*P[1][k] + 3*u*t*t*P[2][k] + t*t*t*P[3][k];
        const slope = k => 3*u*u*(P[1][k]-P[0][k]) + 6*u*t*(P[2][k]-P[1][k]) + 3*t*t*(P[3][k]-P[2][k]);
        const x = at(0), y = at(1);
        place(x, y, Math.atan2(slope(1), slope(0)) * 180 / Math.PI, 1 - .4 * t);
        pts.push(x.toFixed(1) + ' ' + y.toFixed(1)); trail.setAttribute('d', 'M' + pts.join(' L'));
      });
    })
    .then(() => { sky.classList.add('fade'); setTimeout(() => sky.remove(), 900); });
}

// the card comes back as a thank-you note: { title, text, extra } (extra: the add-to-calendar buttons), with a way to change the reply
function landed(card, note, quiet) {   // quiet: shown on arrival for a reply sent earlier, so no scrolling to it
  const d = document.createElement('div');
  d.className = 'rs3-done'; d.setAttribute('role', 'status');
  d.innerHTML = `<p class="rs3-orn" aria-hidden="true"></p><h2>${note.title}</h2><p>${note.text}</p>${note.extra || ''}<button type="button" class="rs3-again">Change your reply</button>`;
  card.classList.remove('rs3-fold'); card.classList.add('rs3-landed'); card.appendChild(d);
  requestAnimationFrame(() => d.classList.add('on'));
  const rr = card.getBoundingClientRect();
  if (!quiet && (rr.top < 60 || rr.bottom > innerHeight)) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  d.querySelector('.rs3-again').addEventListener('click', () => { d.remove(); flyBack(card); });
}

// back to the form, as it was
function flyBack(card) {
  card.classList.remove('rs3-gone', 'rs3-fold', 'rs3-landed');
  const go = card.querySelector('.rs3-go'); if (go) go.disabled = false;
  document.getElementById('rok').hidden = true;
}
