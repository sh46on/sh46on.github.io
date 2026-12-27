import Drawer from './orb-worker?worker'
import { onScroll } from '../hooks'

/*
  Puts the 3D core (orb-core.js) behind the portrait and tells it what happens on the page. It is
  drawn in a worker wherever the browser can do that, so neither starting nor drawing it ever holds
  up scrolling or a tap. Without WebGL 2 the red glow behind it is all there is.
*/
export function startOrb(host, { still }) {
  const root = document.documentElement, hero = host.closest('section')
  const now = { w: 0, h: 0, p: 0, pale: root.dataset.theme !== 'dark', seen: true }
  const options = { still, sharp: Math.min(window.devicePixelRatio || 1, 1.5) }
  let core, canvas, tall = 1, near = true, over = false

  const tell = (next) => { Object.assign(now, next); core?.set(next) }
  const drop = () => { core?.stop(); core = null; canvas.remove() }
  const place = () => { canvas = document.createElement('canvas'); host.append(canvas) }
  const show = () => requestAnimationFrame(() => canvas.classList.add('is-on'))

  const here = async () => {
    const { makeCore } = await import('./orb-core')
    if (over) return
    place()
    core = makeCore(canvas, { ...options, onReady: show, onLost: drop })
    if (core) core.set(now); else canvas.remove()
  }
  const away = () => {
    place()
    const worker = new Drawer(), off = canvas.transferControlToOffscreen()
    core = { set: (next) => worker.postMessage(next), stop: () => worker.terminate() }
    worker.onmessage = ({ data }) => { if (data === 'ready') show(); else { drop(); if (data === 'none') here() } }
    worker.onerror = () => { drop(); here() }
    worker.postMessage({ canvas: off, options, ...now }, [off])
  }

  const size = new ResizeObserver((list) => {
    for (const { target, contentRect, borderBoxSize } of list) {
      if (target === hero) tall = borderBoxSize[0].blockSize
      else tell({ w: contentRect.width, h: contentRect.height })
    }
  })
  const seen = () => tell({ seen: near && !document.hidden })
  const view = new IntersectionObserver(([e]) => { near = e.isIntersecting; seen() })
  const theme = new MutationObserver(() => tell({ pale: root.dataset.theme !== 'dark' }))

  if ('transferControlToOffscreen' in HTMLCanvasElement.prototype) away()
  else here()
  size.observe(host); size.observe(hero); view.observe(host)
  theme.observe(root, { attributeFilter: ['data-theme'] })
  const stop = onScroll((y) => { if (near) tell({ p: Math.min(1, Math.max(0, y / tall)) }) })
  document.addEventListener('visibilitychange', seen)

  return () => {
    over = true
    size.disconnect(); view.disconnect(); theme.disconnect()
    stop()
    document.removeEventListener('visibilitychange', seen)
    drop()
  }
}
