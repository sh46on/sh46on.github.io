import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { projects } from './data'

// False in the page the build writes, true once it runs in a browser.
const never = () => () => {}
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false)

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Dark or light. It lives in <html data-theme>, first set by the script in index.html.
// `bar` gives the colour of the browser's own bar on phones for each.
const themeOf = () => document.documentElement.dataset.theme || 'dark'
const onTheme = (tell) => {
  const seen = new MutationObserver(tell)
  seen.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => seen.disconnect()
}
export function useTheme(bar) {
  const theme = useSyncExternalStore(onTheme, themeOf, () => 'dark')
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar[theme]) }, [bar, theme])
  const toggle = useCallback(() => {
    const next = themeOf() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* storage blocked */ }
  }, [])
  return { theme, toggle }
}

// Which section is on screen.
export function useSpy(ids, onSection) {
  useEffect(() => {
    const seen = new IntersectionObserver(
      (list) => { for (const e of list) if (e.isIntersecting && !window.__stage) onSection(e.target.id) },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    ids.forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el) })
    return () => seen.disconnect()
  }, [ids, onSection])
}

// The case study that is open, as { project, from }. Each has its own address (#work/keqa):
// arriving by such a link opens it with the projects behind it, and going forward in the history
// opens it again.
const linked = () => projects.find((p) => window.location.hash === `#work/${p.id}`)
export function useReading() {
  const [reading, setReading] = useState(null)
  useEffect(() => {
    const read = () => { const project = linked(); if (project) setReading((r) => r ?? { project, from: null }) }
    if (linked() && !window.history.state?.sheet) {
      read()
      window.history.replaceState(null, '', '#work')
      document.getElementById('work').scrollIntoView({ behavior: 'instant' })
    } else read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])
  const open = useCallback((project, from) => setReading({ project, from }), [])
  const close = useCallback(() => setReading(null), [])
  return [reading, open, close]
}

// Unique visitors, counted on the server by a salted hash (netlify/functions/visits.mjs).
// Asked once per browser session; without the endpoint (local dev) the count stays unknown.
async function countVisit(signal) {
  try {
    const known = sessionStorage.getItem('visits')
    if (known) return Number(known)
  } catch { /* storage blocked */ }
  const { hostname } = window.location
  if (hostname === 'localhost' || hostname === '127.0.0.1') return null
  const url = hostname.endsWith('.github.io')
    ? 'https://sh46on.netlify.app/api/visits' // GitHub Pages has no server functions
    : '/api/visits'
  const r = await fetch(url, { method: 'POST', signal })
  const d = r.ok && r.headers.get('content-type')?.includes('json') ? await r.json() : null
  if (typeof d?.count !== 'number') return null
  try { sessionStorage.setItem('visits', String(d.count)) } catch { /* storage blocked */ }
  return d.count
}
export function useVisits() {
  const [n, setN] = useState(null)
  useEffect(() => {
    const ctrl = new AbortController()
    countVisit(ctrl.signal).then(setN).catch(() => {})
    return () => ctrl.abort()
  }, [])
  return n
}
