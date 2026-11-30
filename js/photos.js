// Share your photos: guests pick (or drop) pictures and videos and they upload into the couple's Google Drive folder.
// The sheet's script (RSVP_URL) opens each upload; the file then goes straight to Drive, or through the script a
// piece at a time if the browser can't reach Drive directly. Nothing is uploaded from a preview on your own computer.

const UPLOAD_MAX = 2 * 1024 * 1024 * 1024;            // 2 GB a file, the same as the script allows
const UPLOAD_PIECE = 4 * 1024 * 1024;                 // the size of each piece when it goes through the script
const MEDIA_FILE = /\.(jpe?g|png|gif|webp|heic|heif|avif|tiff?|dng|mp4|mov|m4v|webm|3gp|avi|mkv)$/i;

const sizeLabel = n => n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n > 1e6 ? Math.round(n / 1e6) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';

function askScript(fields) {
  return fetch(RSVP_URL, { method: 'POST', body: new URLSearchParams(fields) }).then(r => r.text());
}

// straight to Drive, with progress
function sendDirect(url, file, progress) {
  return new Promise((ok, fail) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    x.upload.onprogress = e => e.lengthComputable && progress(e.loaded / e.total);
    x.onload = () => (x.status === 200 || x.status === 201 ? ok() : fail(new Error('drive ' + x.status)));
    x.onerror = () => fail(new Error('blocked'));
    x.send(file);
  });
}

// through the script, a piece at a time
async function sendRelayed(url, file, progress) {
  for (let at = 0; at < file.size; at += UPLOAD_PIECE) {
    const piece = file.slice(at, Math.min(at + UPLOAD_PIECE, file.size));
    const data = await new Promise((ok, fail) => {
      const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = fail; r.readAsDataURL(piece);
    });
    const code = await askScript({ action: 'chunk', url, data, range: `bytes ${at}-${at + piece.size - 1}/${file.size}` });
    if (code !== '308' && code !== '200' && code !== '201') throw new Error('relay ' + code);
    progress((at + piece.size) / file.size);
  }
}

async function uploadOne(file, who, event, trap, progress) {
  if (PREVIEW) {   // a preview: pretend, so the page can be seen working
    for (let t = 0; t <= 1; t += .1) { progress(t); await new Promise(r => setTimeout(r, 120)); }
    return;
  }
  const url = await askScript({ action: 'upload', name: file.name, type: file.type, size: file.size, who, event, origin: location.origin, website: trap });
  if (!url.startsWith('https://')) throw new Error(url);
  try { await sendDirect(url, file, progress); }
  catch (e) { if (e.message !== 'blocked') throw e; await sendRelayed(url, file, progress); }
}

// for now the Photos section stays out of sight until uploads open (or ?photos=open); tapping the monogram shows it
// Photos is not part of the scrolling page: the "Photos" link in the header opens it on its own, over the page,
// and the close button, Esc, the browser's back button or any other header link returns to the page.
function photosSheet() {
  const sec = document.getElementById('photos');
  const shut = document.createElement('button');
  shut.type = 'button'; shut.className = 'ph-x'; shut.innerHTML = '<span aria-hidden="true">←</span> Back to the celebrations';
  sec.prepend(shut);
  const open = () => {
    if (!sec.hidden) return;
    sec.hidden = false; document.body.classList.add('ph-on'); sec.scrollTop = 0;
    if (location.hash !== '#photos') history.pushState({ photos: 1 }, '', location.pathname + location.search + '#photos');
    shut.focus({ preventScroll: true });
  };
  // how: 'history' (the back button did it), 'jump' (another header link: stay put in history so its scroll isn't undone), or back a step
  const close = how => {
    if (sec.hidden) return;
    sec.hidden = true; document.body.classList.remove('ph-on');
    if (how === 'history' || location.hash !== '#photos') return;
    if (how !== 'jump' && history.state?.photos) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  };
  shut.addEventListener('click', () => close());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('popstate', () => location.hash === '#photos' ? open() : close('history'));
  // header links: Photos opens the sheet; anything else (Events, RSVP, the monogram) closes it first
  document.querySelector('.nav').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.dataset.go === 'photos') { e.preventDefault(); e.stopPropagation(); open(); }
    else close('jump');
  }, true);
  if (location.hash === '#photos') { sec.hidden = false; document.body.classList.add('ph-on'); }
}

function startPhotos() {
  photosSheet();
  const f = document.getElementById('phf'), input = document.getElementById('phfile'), drop = document.getElementById('phdrop');
  const list = document.getElementById('phlist'), done = document.getElementById('phdone');
  const queue = []; let busy = false, sent = 0;
  // which celebration: one choice per batch, each guest list sees its own celebrations
  document.getElementById('phev').innerHTML = MY_EVENTS.map(e => e.name).concat('Other').map((n, i) =>
    `<label style="--g:${(MY_EVENTS[i] || {}).ink || '#7C6A44'}"><input type="radio" name="ev" value="${n}"${i ? '' : ' checked'}><span>${n === 'Other' ? 'Something else' : n}</span></label>`).join('');
  const see = document.getElementById('phgo');
  if (PHOTOS_URL) see.href = PHOTOS_URL; else see.hidden = true;

  // closed until the celebrations begin: greyed out, saying when it opens
  if (Date.now() < Date.parse(PHOTOS_OPEN) && !/[?&]photos=open\b/.test(location.search)) {
    f.classList.add('shut'); input.disabled = true; f.who.disabled = true; see.hidden = true;
    f.querySelectorAll('[name=ev]').forEach(r => { r.disabled = true; });
    drop.querySelector('b').textContent = 'Opens July 6';
    drop.querySelector('span').textContent = 'when the celebrations begin';
    return;
  }

  function add(files) {
    [...files].forEach(file => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="nm"></span><span class="sz">${sizeLabel(file.size)}</span><span class="bar"><i></i></span><span class="st">Waiting</span>`;
      li.querySelector('.nm').textContent = file.name;
      li.querySelector('.sz').textContent = (f.ev.value === 'Other' ? '' : f.ev.value + ' · ') + sizeLabel(file.size);
      list.append(li);
      if (!/^(image|video)\//.test(file.type) && !MEDIA_FILE.test(file.name)) return fail(li, 'Not a photo or video');
      if (file.size > UPLOAD_MAX) return fail(li, 'Too large (over 2 GB)');
      queue.push({ file, li, event: f.ev.value });
    });
    done.hidden = true;
    next();
  }
  function fail(li, why, retry) {
    li.className = 'bad'; li.querySelector('.st').textContent = why;
    if (retry) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Try again';
      b.onclick = () => { b.remove(); li.className = ''; li.querySelector('.st').textContent = 'Waiting'; queue.push(retry); next(); };
      li.append(b);
    }
  }
  async function next() {
    if (busy) return;
    const job = queue.shift();
    if (!job) {
      if (sent) { done.textContent = `Thank you! ${sent} ${sent === 1 ? 'file is' : 'files are'} with Vanya & Jasneal.`; done.hidden = false; }
      return;
    }
    busy = true;
    const { file, li } = job, bar = li.querySelector('.bar i'), st = li.querySelector('.st');
    li.className = 'up'; st.textContent = 'Uploading';
    try {
      await uploadOne(file, f.who.value.trim(), job.event, f.website.value, t => { bar.style.width = (100 * t).toFixed(1) + '%'; st.textContent = Math.round(100 * t) + '%'; });
      li.className = 'ok'; st.textContent = 'Added'; bar.style.width = '100%'; sent++;
    } catch (e) {
      fail(li, 'Didn’t upload', job);
    }
    busy = false; next();
  }

  input.addEventListener('change', () => { add(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, () => drop.classList.remove('over')));
  drop.addEventListener('drop', e => { e.preventDefault(); add(e.dataTransfer.files); });
  f.addEventListener('submit', e => e.preventDefault());
  addEventListener('beforeunload', e => { if (busy || queue.length) { e.preventDefault(); e.returnValue = ''; } });   // leaving mid-upload: ask first
}
