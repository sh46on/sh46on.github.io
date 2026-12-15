# Sharon K Varghese — Portfolio

Live at **https://sh46on.github.io** (also mirrored at https://sh46on.netlify.app).

React + Vite + Framer Motion + three.js, with Lenis smooth scrolling.

## Run

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # production build in dist/

## Where things live

- `src/data.js` — every piece of copy: profile, projects (with case studies), experience, skills, certificates, social links.
- `src/components/HeroScene.jsx` — the hero's three.js "core": a noise-displaced shader orb inside a wireframe shell, two gyro rings with scanner arcs, and dust. Lazy-loaded; pauses off-screen.
- `src/components/Build.jsx` — "How I build": three records travel from database rows to live sites (data → API → interface → ship). Scroll picks the step; CSS transitions do the moving.
- `src/components/Work.jsx` + `Mocks.jsx` — the three product cards. Each card is drawn in that product's own design system (colours, fonts, buttons and a live-style preview taken from dealsbykeqa.com, dqdgaming.com and lovelandholidays.com).
- `src/components/` — the other sections (Hero, About, Gallery, Sections) and site chrome (header, mobile dock, boot-log loader, cursor).
- `src/styles.css` — "Redline" colour tokens for light and dark mode at the top: red on white in light mode and red on black in dark mode, with true-grey neutrals (`--accent` is the red fill, `--accent-text` the readable red text, `--accent-ink` the white text on red, `--accent-2` a lighter red). Type is Geist and Geist Mono. Below that come the per-section styles and the large (≥1680px), tablet (<1024px) and mobile (<640px) layouts. To change the signal colour, edit `--accent`, `--accent-text` and `--accent-2` (the `rgba(255, 40, 65, …)` glows follow the same red), plus `HOT`/`GLOW` in `HeroScene.jsx` and the card gradients (`.rec__art`, `.flow__phone`) in the "How I build" styles.
- `public/img/` — web-optimised photos. `public/favicon.svg` — the SV monogram.

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`). `SITE_URL` in `seo.config.js` is the primary address; both hosts point their canonical link at it.

### Netlify

`netlify.toml` already sets the build command (`npm run build`), the output folder (`dist`) and the functions folder.

### Visitor counter

`netlify/functions/visits.mjs` serves `/api/visits` and counts unique visitors by IP using Netlify Blobs (no setup needed on Netlify).

- Raw IP addresses are never stored. Each IP is turned into a salted SHA-256 hash, and only that hash is kept.
- Bots and link-preview crawlers are skipped. Each browser session registers at most once.
- Optional: set a `VISITOR_SALT` environment variable (Site configuration → Environment variables) to your own random string. Changing it later starts a fresh count.
- Where it shows: in the footer's editor status bar the count is disguised as the cursor position (`Ln 128, Col 46` means 128 visitors). You can also type `visitors` in the footer terminal.
- The function only runs on Netlify (or `netlify dev`). The GitHub Pages copy calls it at `sh46on.netlify.app`, so both hosts show one shared count; keep the Netlify site deployed. Under plain `npm run dev` the status bar shows `Ln –` and the terminal says `offline`.

The rest of the site is static; only the counter needs Netlify.
 
