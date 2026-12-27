# Sharon K Varghese — portfolio

React and Vite, no other libraries. One address, two versions with the same content:

- **Computers** (`src/desktop/`) walk through a concrete building in 3D. Without WebGL 2, with reduced motion or in a low window, the same rooms are a plain page.
- **Phones, tablets and narrow windows** (`src/mobile/`) get the red and black page.

`src/version.js` holds the question that decides. The same line is repeated in `index.html`, `src/mobile/index.css` and `src/desktop/index.css`, so change all four together.

## Run it

```
npm install
npm run dev
npm run build     # the finished site, in dist/
npm run preview   # serves dist/
npm run lint
```

## Change it

- **Text, jobs, projects, skills, links:** `src/data.js`. Both versions and the résumé read it.
- **Search and share texts:** `index.html`, `seo.config.js` and the `llms.txt` text in `vite.config.js`.
- **Résumé:** `npm run resume` rewrites `public/Sharon-K-Varghese-Resume.pdf` from `src/data.js` (needs Chrome or Edge). Or put your own PDF there under the same name.
- **Building pictures:** only after changing the building's code. See the note at the top of `scripts/bake.html`.

The build writes both versions into `index.html`, so the content is there before any JavaScript. Email and phone are put together in the browser and are not in the page source.

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`). `SITE_URL` in `seo.config.js` is the primary address; the Netlify copy points its canonical link at it.

### Visitor counter

`netlify/functions/visits.mjs` serves `/api/visits` and counts unique visitors by IP using Netlify Blobs (no setup needed on Netlify).

- Raw IP addresses are never stored. Each IP is turned into a salted SHA-256 hash, and only that hash is kept.
- Bots and link-preview crawlers are skipped. Each browser session registers at most once.
- Optional: set a `VISITOR_SALT` environment variable (Site configuration → Environment variables) to your own random string. Changing it later starts a fresh count.
- The function only runs on Netlify (or `netlify dev`). The GitHub Pages copy calls it at `sh46on.netlify.app`, so both hosts show one shared count; keep the Netlify site deployed. Under plain `npm run dev` nothing is shown.

The rest of the site is static; only the counter needs Netlify.
- Where it shows: at the end of the page.
