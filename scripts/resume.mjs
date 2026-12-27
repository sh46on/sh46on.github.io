// Writes public/Sharon-K-Varghese-Resume.pdf from src/data.js, using the Chrome or Edge already on
// this computer. Run `npm run resume` after changing jobs, projects or skills.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { about, certifications, earlier, education, experience, links, profile, projects, resume, skills } from '../src/data.js'
import { SITE_URL } from '../seo.config.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
]
const browser = browsers.find((p) => p && existsSync(p))
if (!browser) throw new Error('No Chrome or Edge found. Set CHROME_PATH to one.')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/—/g, '–')
const font = (name) => `data:font/woff2;base64,${readFileSync(join(root, 'public/fonts', name)).toString('base64')}`
const list = (items) => `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
const bare = (url) => url.replace(/^https?:\/\/(www\.)?|\/$/g, '')
const mail = links.email().replace('mailto:', '')
const tel = links.phone().replace('tel:', '')
const phone = tel.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')
const by = (title) => skills.find((g) => g.title === title)

// One A4 page. Sizes are in em, so the small script at the end can shrink the type until everything fits.
// For programs that read résumés: nothing is positioned, so the text comes out in reading order, and
// the slightly wider spaces and the "pre" ones keep words apart.
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(profile.full)}, ${esc(profile.now)}</title><style>
@font-face { font-family: D; src: url(${font('special-gothic-condensed.woff2')}); }
@font-face { font-family: T; src: url(${font('special-gothic.woff2')}); font-weight: 400 700; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 210mm; height: 296.8mm; overflow: hidden; font: 400 10pt/1.38 T, Arial, sans-serif; word-spacing: .07em; color: #181512; }
main { padding: 12mm 14mm 10mm; }
a { color: inherit; text-decoration: none; }
header { display: grid; grid-template-columns: 1fr auto; align-items: end; padding-bottom: 1em; border-bottom: .26em solid #8f3b2a; }
h1 { font: 400 5em/.86 D; }
.now { margin-top: .3em; font: 400 1.9em/1.1 D; word-spacing: .1em; }
address { font-style: normal; }
address a, address span { display: block; }
.sum { margin-top: 1em; font-size: 1.08em; }
section { margin-top: 1.25em; display: grid; grid-template-columns: 30mm 1fr; column-gap: 4mm; }
h2 { font: 400 1.55em/1 D; color: #8f3b2a; }
article + article { margin-top: .7em; }
h3 { font-weight: 640; font-size: 1.07em; display: flex; justify-content: space-between; gap: 4mm; }
h3 span { font-weight: 400; color: #4b443c; white-space: pre; }
ul { padding-left: 1em; list-style: '– '; }
li::marker { color: #8f3b2a; }
dl div { display: grid; grid-template-columns: 27mm 1fr; }
dt { font-weight: 640; white-space: pre; }
</style></head><body><main>
<header>
<div><h1>${esc(profile.full)}</h1><p class="now">${esc(profile.now)}</p></div>
<address><a href="mailto:${mail}">${mail}</a><a href="tel:${tel}">${phone}</a><a href="${SITE_URL}">${bare(SITE_URL)}</a><a href="${links.github}">${bare(links.github)}</a><a href="${links.linkedin}">${bare(links.linkedin)}</a><span>${esc(profile.location)}</span></address>
</header>
<p class="sum">Full-stack developer working on REST APIs with Django REST Framework, interfaces with React and Angular, and the databases behind them. 8+ full-stack applications and 3+ industrial projects so far.</p>
<section><h2>Experience</h2><div>${experience.map((j) => `<article><h3>${esc(j.role)}<span> ${esc(j.when)}</span></h3><p>${esc(j.org)}, ${esc(j.place)}</p>${list(j.points)}</article>`).join('')}</div></section>
<section><h2>Freelance projects</h2><div>${projects.map((p) => `<article><h3><a href="${p.url}">${esc(p.name)}</a><span> <a href="${p.url}">${esc(p.domain)}</a></span></h3><p>${esc(p.caseStudy.overview)} ${esc(p.caseStudy.contribution)} ${esc(p.stack.join(', '))}.</p></article>`).join('')}</div></section>
<section><h2>Earlier builds</h2><p>${earlier.map((e) => (e.repo ? `<a href="${e.repo}">${esc(e.name)}</a>` : esc(e.name)) + ` (${esc(e.tags.join(', '))})`).join('; ')}. Code at ${bare(links.github)}.</p></section>
<section><h2>Skills</h2><dl>${['Frontend', 'Backend', 'Data', 'Cloud & Tooling', 'AI'].map((t) => `<div><dt>${esc(t)} </dt><dd>${esc(by(t).items.join(', '))}</dd></div>`).join('')}</dl></section>
<section><h2>Education</h2><div>${education.map((e) => `<article><h3>${esc(e.title)}<span> ${esc(e.when)}</span></h3><p>${esc(e.where.replace(' · ', ', '))}${e.note ? `, ${esc(e.note)}` : ''}</p></article>`).join('')}</div></section>
<section><h2>Certificates</h2><p>${certifications.map((c) => `${c.verify ? `<a href="${c.verify}">${esc(c.title)}</a>` : esc(c.title)} (${esc(c.by.split(' · ')[0])}, ${esc(c.when)})`).join('; ')}.</p></section>
<section><h2>Languages</h2><p>${esc(about.languages)}</p></section>
</main><script>
const { body } = document, main = body.firstElementChild
const fit = () => { for (let pt = 10; main.offsetHeight > body.clientHeight && pt > 7; pt -= .05) body.style.fontSize = pt + 'pt' }
document.fonts.load('10pt D').then(() => document.fonts.load('10pt T')).then(fit)
</script></body></html>`

const tmp = mkdtempSync(join(tmpdir(), 'resume-'))
const page = join(tmp, 'resume.html'), out = join(root, 'public', resume)
writeFileSync(page, html)
execFileSync(browser, ['--headless=new', '--disable-gpu', '--virtual-time-budget=3000', `--user-data-dir=${join(tmp, 'profile')}`, '--no-first-run', '--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 40000 })
try { rmSync(tmp, { recursive: true, force: true }) } catch { /* the browser may still be letting go of it */ }
console.log(`Wrote public${resume}`)
