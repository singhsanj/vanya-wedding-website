// Starts the page, and adds the small round backdrop switch beside the monogram.

// the three backdrops the couple are choosing between (css/garden.css); the switch shows the next one
const BACKDROPS = { northhead: 'North Head', lake: 'the lake', sunset: 'the sunset lake' };

function backdropSwitch() {
  const names = Object.keys(BACKDROPS);
  let bg = 'northhead';
  try { if (names.includes(localStorage.getItem('vj-bg'))) bg = localStorage.getItem('vj-bg'); } catch (e) {}
  document.body.dataset.bg = bg;
  const sw = document.createElement('button');
  sw.type = 'button'; sw.className = 'bgsw';
  const label = () => {
    const to = names[(names.indexOf(document.body.dataset.bg) + 1) % names.length];
    sw.dataset.to = to;
    sw.setAttribute('aria-label', 'Change the backdrop to ' + BACKDROPS[to]);
    sw.title = 'Backdrop: ' + BACKDROPS[to];
  };
  label();
  sw.addEventListener('click', () => {
    document.body.dataset.bg = sw.dataset.to;
    try { localStorage.setItem('vj-bg', sw.dataset.to); } catch (e) {}
    label();
  });
  document.querySelector('.nav .logo').after(sw);
}

// links with data-go scroll to their section
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.go)?.scrollIntoView();
});

backdropSwitch();
startGarden();
startEvents();
startRsvp();
