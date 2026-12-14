// Starts the page.

// links with data-go scroll to their section
document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.go).scrollIntoView();
});

// the mark above the names: Ik Onkar on Jasneal's side, with his name first;
// Shri Ganesh on Vanya's side over ॥ श्री गणेशाय नमः ॥; the line alone on the main link
function heroMark() {
  const m = document.getElementById('mark');
  if (LIST === 'j') {
    m.innerHTML = '<span class="onkar" lang="pa" role="img" aria-label="Ik Onkar">ੴ</span>';
    document.querySelector('.og-t h1').innerHTML = 'Jasneal <i>&amp;</i> Vanya';
    document.title = 'Jasneal & Vanya';
  } else {
    m.innerHTML = (LIST === 'v' ? '<i class="ganesh" role="img" aria-label="Shri Ganesh"></i>' : '') + '<span class="pre" lang="hi">॥ श्री गणेशाय नमः ॥</span>';
  }
  m.hidden = false;
}

heroMark();
startGarden();
startEvents();
startRsvp();
startStay();
startPhotos();
