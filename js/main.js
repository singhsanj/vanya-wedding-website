// Starts the page, and adds the small settings menu beside the monogram, where the couple try out
// the things they're still deciding (the backdrop, the haze behind the names, the phone cards' painting). Choices are kept in this browser.

// the three backdrops the couple are choosing between (css/garden.css)
const BACKDROPS = { northhead: 'North Head', lake: 'The lake', sunset: 'The sunset lake' };

function remember(key, fallback, ok) {
  try { const v = localStorage.getItem(key); if (v !== null && ok(v)) return v; } catch (e) {}
  return fallback;
}
function keep(key, v) { try { localStorage.setItem(key, v); } catch (e) {} }

function settingsMenu() {
  const body = document.body;
  body.dataset.bg = remember('vj-bg', 'northhead', v => BACKDROPS[v]);
  body.dataset.veil = remember('vj-veil', 'off', v => v === 'on' || v === 'off');
  body.dataset.cardpic = remember('vj-cardpic', 'banner', v => v === 'square' || v === 'banner');

  const wrap = document.createElement('div');
  wrap.className = 'set';
  wrap.innerHTML = `<button type="button" class="set-b" aria-expanded="false" aria-controls="setp" title="Settings">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
      <span class="vh">Settings</span></button>
    <div class="set-p" id="setp" hidden>
      <p class="set-h">Backdrop</p>
      <div class="set-bg" role="group" aria-label="Backdrop">${Object.entries(BACKDROPS).map(([k, label]) =>
        `<button type="button" data-bg="${k}"><i></i>${label}</button>`).join('')}</div>
      <label class="set-t"><input type="checkbox" data-veil> Haze behind the names</label>
      <label class="set-t"><input type="checkbox" data-cardpic> Phone: painting as a banner on an opened celebration</label>
    </div>`;
  const btn = wrap.querySelector('.set-b'), panel = wrap.querySelector('.set-p'), haze = wrap.querySelector('[data-veil]'), banner = wrap.querySelector('[data-cardpic]');

  const showBg = () => wrap.querySelectorAll('[data-bg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === body.dataset.bg));
  showBg();
  haze.checked = body.dataset.veil === 'on';
  wrap.querySelectorAll('[data-bg]').forEach(b => b.addEventListener('click', () => { body.dataset.bg = b.dataset.bg; keep('vj-bg', b.dataset.bg); showBg(); }));
  haze.addEventListener('change', () => { body.dataset.veil = haze.checked ? 'on' : 'off'; keep('vj-veil', body.dataset.veil); });
  banner.checked = body.dataset.cardpic === 'banner';
  banner.addEventListener('change', () => {
    body.dataset.cardpic = banner.checked ? 'banner' : 'square'; keep('vj-cardpic', body.dataset.cardpic);
    dispatchEvent(new Event('resize'));   // the opened cards line themselves up again
  });

  const open = yes => { panel.hidden = !yes; btn.setAttribute('aria-expanded', yes); };
  btn.addEventListener('click', () => open(panel.hidden));
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
  document.querySelector('.nav .logo').after(wrap);
}

// links with data-go scroll to their section
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.go).scrollIntoView();
});

// the mark above the names: Shri Ganesh (Vanya's side only) over ॥ श्री गणेशाय नमः ॥
function heroMark() {
  const m = document.getElementById('mark');
  m.innerHTML = (LIST === 'v' ? '<i class="ganesh" role="img" aria-label="Shri Ganesh"></i>' : '') + '<span class="pre" lang="hi">॥ श्री गणेशाय नमः ॥</span>';
  m.hidden = false;
}

settingsMenu();
heroMark();
startGarden();
startEvents();
startRsvp();
startStay();
startPhotos();
