// The first screen. The backdrop, railing, flower field and the names are in index.html and css/garden.css;
// this places the paintings that need measuring: the peacock on his post, the peahen in the flowers,
// the jasmine along the top, the lanterns hanging from it and a few petals drifting down.
// Sizes are in container units of the scene (cqw / cqh), so everything scales with the screen.

const PHONE = matchMedia('(max-width: 820px)');

// width x height of each painting, in pixels (art/*.webp)
const SIZE = {
  'pk-post': [619, 1400],
  'peahen7': [921, 1400],
  'vine-cg': [992, 1600],
  'vine-sg': [2200, 519],
};

// Places a painting: a box with the painting's aspect ratio, positioned with any of left/right/top/bottom.
// The picture itself comes from the --a-<name> variable in css/art.css (smaller files on phones).
function painting(parent, name, { w, left, right, top, bottom, flip }) {
  const box = document.createElement('div'), pic = document.createElement('i');
  box.className = 'art';
  box.appendChild(pic);
  box.style.setProperty('--a', `var(--a-${name})`);
  Object.assign(box.style, { width: w, aspectRatio: `${SIZE[name][0]} / ${SIZE[name][1]}` });
  for (const [k, v] of Object.entries({ left, right, top, bottom })) if (v != null) box.style[k] = v;
  if (flip) pic.style.transform = 'scaleX(-1)';
  parent.appendChild(box);
}

// width in cqh for a painting h cqh tall
const wide = (name, h) => (h * SIZE[name][0] / SIZE[name][1]).toFixed(1) + 'cqh';

function birds(ph) {
  const el = document.getElementById('fgBirds');
  // the peacock stands on the top rail with his tail falling over the front: his toes are 53.5% up the picture
  const rail = (ph ? -1 : 0) + (ph ? 50 : 76) * .51;    // the rail's top, in cqh
  const hp = ph ? 55 : 76;                               // his height (a little bigger on phones)
  painting(el, 'pk-post', { w: wide('pk-post', hp), right: ph ? '1cqw' : 'max(2cqw, 50cqw - 61cqh)', bottom: (rail - hp * .535).toFixed(1) + 'cqh' });
  document.querySelector('.fg').style.setProperty('--railtop', rail.toFixed(1) + 'cqh');
  // the peahen among the flowers, looking across at him; her feet are hidden in the field
  painting(el, 'peahen7', { w: wide('peahen7', ph ? 27 : 40), left: ph ? '3cqw' : 'max(5cqw, 50cqw - 70cqh)', bottom: (ph ? 4 : 8) + 'cqh' });
}

function vines(ph) {
  const el = document.createElement('div');
  el.className = 'fg-vines';
  document.getElementById('fgCanopy').appendChild(el);
  // a gouache vine in each top corner (the right one mirrored and a little smaller)
  const h = ph ? 34 : 78;
  painting(el, 'vine-cg', { w: wide('vine-cg', h), left: '-1cqw', top: '-1cqh' });
  painting(el, 'vine-cg', { w: wide('vine-cg', h * .94), right: '-1cqw', top: '-1cqh', flip: true });
  // the jasmine swag repeated across the top; every other copy mirrored so the stems meet at the same height
  const sw = ph ? 54 : 35, n = Math.ceil(104 / (sw * .9));
  for (let i = 0; i < n; i++) painting(el, 'vine-sg', { w: sw + 'cqw', left: (-2 + i * sw * .9).toFixed(1) + 'cqw', top: ph ? '0' : '-1cqh', flip: i % 2 });
}

// Lanterns: two in the left corner and one on the right (one each side on phones). Their places and lengths
// follow the leaf swags of the save-the-date they were first hung from (430 x 610 left, 398 x 535 right).
function lanterns(ph) {
  const el = document.getElementById('fgLamps');
  const h = ph ? 28.5 : 72;
  const wl = `min(54cqw, ${(h * 430 / 610).toFixed(1)}cqh)`, wr = `min(50cqw, ${(h * .88 * 398 / 535).toFixed(1)}cqh)`;
  const hl = `calc(${wl} * ${(610 / 430).toFixed(3)})`, hr = `calc(${wr} * ${(535 / 398).toFixed(3)})`;
  // [x, swag height, how far down it hangs, size, swing seconds, swing delay]
  const hung = ph
    ? [[`calc(${wl} * .5)`, hl, .95, 1.1, 6, -1.4], ['81cqw', hl, .95, 1.1, 5.6, -2.6]]
    : [[`calc(${wl} * .27)`, hl, .44, 1, 5.2, 0], [`calc(${wl} * .5)`, hl, .58, 1.2, 6, -1.4], [`calc(100cqw - ${wr} * .7)`, hr, .36, 1, 5.6, -2.6]];
  for (const [x, swag, drop, size, secs, delay] of hung) {
    const d = document.createElement('div'), w = `clamp(30px, ${size * 7}cqmin, ${Math.round(size * 70)}px)`;
    d.className = 'lamp';
    d.style.cssText = `left:calc(${x} - ${w} / 2);width:${w};height:max(calc(${swag} * ${drop}), calc(${w} * 4.2));--d:${secs}s;--dl:${delay}s;--a0:-1.4deg;--a1:1.4deg`;
    el.appendChild(d);
  }
  // on wide screens the right lantern hangs just right of the peacock, clear of his face
  if (!ph) { const r = el.lastElementChild; r.style.left = `calc(min(100cqw - 150px, 50cqw + 59cqh) - ${r.style.width} / 2)`; }
}

// jasmine petals drifting down from the vines (a fixed seed, so they fall the same way every visit)
function petals(ph) {
  const el = document.createElement('div');
  el.className = 'fg-petals';
  el.setAttribute('aria-hidden', 'true');
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  let html = '';
  for (let k = 0; k < (ph ? 3 : 4); k++) {
    html += `<span style="--x:${(4 + rnd() * 92).toFixed(1)}cqw;--dx:${(-8 + rnd() * 16).toFixed(1)}cqw;--dur:${(34 + rnd() * 14).toFixed(1)}s;` +
      `--del:-${(k * 11 + rnd() * 6).toFixed(1)}s;--sc:${(.7 + rnd() * .6).toFixed(2)};--rt:${(120 + rnd() * 360).toFixed(0)}deg"><i></i></span>`;
  }
  el.innerHTML = html;
  document.querySelector('.fg').appendChild(el);
}

function garden() {
  const ph = PHONE.matches;
  for (const id of ['fgBirds', 'fgCanopy', 'fgLamps']) document.getElementById(id).replaceChildren();
  document.querySelector('.fg-petals')?.remove();
  birds(ph);
  lanterns(ph);
  vines(ph);
  petals(ph);
}

function startGarden() {
  const days = MY_EVENTS.map(e => e.day);
  document.getElementById('dates').textContent = `July ${days[0]}–${days[days.length - 1]}, 2027`;
  garden();
  PHONE.addEventListener('change', garden);
  // the sky slides a little slower than the page as you scroll
  addEventListener('scroll', () => { if (scrollY < innerHeight * 1.2) document.querySelector('.fg').style.setProperty('--sy', scrollY.toFixed(0)); }, { passive: true });
}
