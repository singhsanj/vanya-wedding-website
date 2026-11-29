// Starts the page, and adds the small round backdrop switch beside the monogram.

// the three backdrops the couple are choosing between (css/garden.css): a small round picture of each beside the monogram
const BACKDROPS = { northhead: 'North Head', lake: 'the lake', sunset: 'the sunset lake' };

function backdropSwitch() {
  let bg = 'northhead';
  try { if (BACKDROPS[localStorage.getItem('vj-bg')]) bg = localStorage.getItem('vj-bg'); } catch (e) {}
  const set = name => {
    document.body.dataset.bg = name;
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === name));
  };
  const box = document.createElement('div');
  box.className = 'bgsw'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Backdrop');
  for (const [name, label] of Object.entries(BACKDROPS)) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.bg = name; b.title = 'Backdrop: ' + label; b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      set(name);
      try { localStorage.setItem('vj-bg', name); } catch (e) {}
    });
    box.append(b);
  }
  set(bg);
  document.querySelector('.nav .logo').after(box);
}

// links with data-go scroll to their section
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.go).scrollIntoView();
});

backdropSwitch();
startGarden();
startEvents();
startRsvp();
startPhotos();
