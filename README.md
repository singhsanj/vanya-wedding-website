# Vanya & Jasneal

The wedding website, served as plain files by GitHub Pages at [vandj.fyi](https://vandj.fyi). There is no build step: what's in this repo is the site.

## What's where

| | |
|---|---|
| `index.html` | the page: the first screen, the celebrations, the reply card |
| `js/content.js` | **the wording**: places, the five celebrations, what to wear, the reply deadline |
| `js/garden.js` | places the peacock, peahen, jasmine, lanterns and petals on the first screen |
| `js/events.js` | the celebration cards, and a card opened to its full story |
| `js/rsvp.js` | the reply form: names for every guest, the celebrations, a note |
| `js/paper-plane.js` | the reply folding into a paper plane and flying off |
| `js/calendar.js` | the add-to-calendar buttons after someone replies |
| `js/photos.js` | guests uploading photos and videos, sorted by celebration |
| `js/main.js` | starts it all; the settings menu beside the monogram (backdrop, haze behind the names: choices the couple are still making) |
| `css/` | one stylesheet per part, plus `art.css` listing the paintings |
| `art/` | the paintings; `art/m/` has smaller copies for phones |
| `v.html`, `j.html` | the links for Vanya's side (vandj.fyi/v) and Jasneal's side (vandj.fyi/j); each shows that side's celebrations. vandj.fyi on its own shows only the wedding and reception |
| `list/` | the couple's replies page (vandj.fyi/list), behind a password the sheet's script checks |

## Changing things

- **Wording, times, places:** edit `js/content.js`. Each celebration lists which guest lists see it (`for`).
- **Preview:** run `python3 -m http.server` in this folder and open <http://localhost:8000>. Replies sent from your own computer aren't posted to the sheet.
- **Publish:** push to `main`. GitHub Pages updates the site within a minute or two.

## Replies and photos

Replies, the replies page and photo uploads all go through the couple's Google Apps Script web app (its link is `RSVP_URL` in `js/content.js`), which writes to their private Google Sheet and Drive folder. The script itself is kept privately, not in this repo.
