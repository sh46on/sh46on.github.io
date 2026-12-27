import { useEffect } from 'react'
import { calm } from '../hooks'

/*
  Things marked `data-in` come in as you reach them. Whatever is below the screen when the page
  starts is put in its waiting state (`data-wait`, see styles/base.css) and let go once it scrolls
  into view. So without JavaScript, or with reduced motion, everything is simply there.
*/
export function useReveals() {
  useEffect(() => {
    if (calm()) return
    const seen = new IntersectionObserver((list) => {
      for (const { target, isIntersecting, boundingClientRect } of list) {
        if (!isIntersecting && boundingClientRect.top > 0) { target.dataset.wait = ''; continue }
        seen.unobserve(target)
        if (!('wait' in target.dataset)) continue
        delete target.dataset.wait
        target.dispatchEvent(new Event('arrive'))
      }
    }, { rootMargin: '0px 0px -10% 0px' })
    const all = document.querySelectorAll('[data-in]')
    all.forEach((el) => seen.observe(el))
    return () => { seen.disconnect(); all.forEach((el) => delete el.dataset.wait) }
  }, [])
}

// Marks an element with `data-rest` while it is off screen. Whatever keeps moving inside it
// (class `loop`) stands still until it is back.
export function useRest(ref, onChange) {
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      ref.current?.toggleAttribute('data-rest', !e.isIntersecting)
      onChange?.(e.isIntersecting)
    })
    seen.observe(ref.current)
    return () => seen.disconnect()
  }, [ref, onChange])
}

const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEFX'
const any = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]

// Letters flicker through random glyphs before they settle, from left to right. `put(i, glyph, done)` shows one.
function flicker(text, speed, put, finished) {
  let frame = 0
  const id = setInterval(() => {
    frame++
    let left = 0
    for (let i = 0; i < text.length; i++) {
      const settle = 6 + i * 2
      if (frame > settle) continue
      if (frame < settle) left++
      put(i, frame === settle || text[i] === ' ' ? text[i] : frame < i * 2 ? '' : any(), frame === settle)
    }
    if (!left) { clearInterval(id); finished?.() }
  }, speed)
  return () => clearInterval(id)
}

// For text in the mono typeface, where every glyph is as wide as the next.
export function decodeMono(el, text) {
  if (calm()) { el.textContent = text; return () => {} }
  const now = Array(text.length).fill('')
  return flicker(text, 26, (i, g) => { now[i] = g; el.textContent = now.join('') })
}

// For the big name. The glyphs lie exactly over its letters while the real text is out of sight.
export function decodeName(el, delay) {
  const text = el.lastChild, range = document.createRange(), box = el.getBoundingClientRect()
  const cover = document.createElement('span')
  cover.className = 'decode'
  cover.setAttribute('aria-hidden', 'true')
  const cells = [...text.data].map((_, i) => {
    range.setStart(text, i); range.setEnd(text, i + 1)
    const r = range.getBoundingClientRect(), cell = document.createElement('i')
    cell.style.cssText = `left:${r.left - box.left}px;width:${r.width}px`
    cover.append(cell)
    return cell
  })
  el.append(cover)
  el.classList.add('is-decoding')
  const end = () => { cover.remove(); el.classList.remove('is-decoding') }
  let stop = () => {}
  const wait = setTimeout(() => {
    stop = flicker(text.data, 34, (i, g, done) => { cells[i].textContent = g; if (done) cells[i].className = 'is-set' }, end)
  }, delay)
  return () => { clearTimeout(wait); stop(); end() }
}
