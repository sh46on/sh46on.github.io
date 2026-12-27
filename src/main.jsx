import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { FITS, PC } from './version'

const load = { mobile: () => import('./mobile/App'), desktop: () => import('./desktop/App') }
const html = document.documentElement
const box = document.getElementById('root')
const pc = window.matchMedia(PC)
const wanted = () => (pc.matches ? 'desktop' : 'mobile')
let app, shown, busy

async function show(version) {
  const written = !app && box.dataset.page === version // the build has already put this page in place
  if (!written) html.classList.add('swap') // out of sight until it is complete
  const { default: App } = await load[version]()
  const page = <StrictMode><App /></StrictMode>
  if (written) { app = hydrateRoot(box, page); return }
  const here = html.dataset.at
  app?.unmount()
  html.classList.remove('boot')
  html.classList.toggle('stage', version === 'desktop' && !!window.WebGL2RenderingContext && window.matchMedia(FITS).matches)
  app = createRoot(box)
  flushSync(() => app.render(page))
  html.classList.remove('swap')
  if (here) document.getElementById(here)?.scrollIntoView({ behavior: 'instant' }) // stay in the same section
}

// One change at a time. The window may have changed again while a version was loading.
async function update() {
  if (busy) return
  busy = true
  try {
    for (let next = shown ? wanted() : box.dataset.page ?? wanted(); next !== shown; next = wanted()) {
      await show(next)
      shown = next
    }
  } finally {
    html.classList.remove('swap')
    busy = false
  }
}

update()
pc.addEventListener('change', update)
