import { useCallback, useEffect, useRef } from 'react'
import { calm } from './hooks'

const ease = 'cubic-bezier(.22,.8,.2,1)'

/*
  A native <dialog> with an entrance and an exit. The browser keeps the keyboard inside it.
  `from` is the picture that was clicked: it flies to its place in the dialog (`[data-fly]`) and
  back again. An open sheet is one step in the browser's history, at `path` if there is one, so
  Back closes it, just like Escape and the Close button.
*/
export function useSheet({ from, path, onClosed }) {
  const ref = useRef(null)
  const closing = useRef(false)

  const fly = useCallback((back) => {
    const img = ref.current?.querySelector('[data-fly]')
    if (!img || !from?.isConnected) return null
    const a = from.getBoundingClientRect(), b = img.getBoundingClientRect()
    if (!a.width || !b.width || a.bottom < 0 || a.top > window.innerHeight) return null
    const there = { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }
    const here = { transform: 'none' }
    img.style.transformOrigin = '0 0'
    return img.animate(back ? [here, there] : [there, here], { duration: back ? 520 : 700, easing: ease, fill: 'both' })
  }, [from])

  const finish = useCallback(() => {
    closing.current = true
    if (ref.current?.open) ref.current.close()
    onClosed()
    if (window.history.state?.sheet) window.history.back()
    ;(from?.closest('li')?.querySelector('button:not([tabindex="-1"])') ?? from)?.focus({ preventScroll: true })
  }, [from, onClosed])

  const close = useCallback(() => {
    if (!ref.current?.open || closing.current) return
    if (calm()) { finish(); return }
    closing.current = true
    ref.current.classList.remove('is-in', 'is-turn')
    ref.current.classList.add('is-out')
    fly(true)
    setTimeout(finish, 520)
  }, [fly, finish])

  useEffect(() => {
    const box = ref.current, root = document.documentElement
    root.classList.add('is-reading')
    if (!box.open) {
      box.showModal()
      if (!calm()) {
        box.classList.add('is-in')
        fly(false)?.finished.then((a) => a.cancel()).catch(() => {})
      }
    }
    return () => root.classList.remove('is-reading')
    // once, when it opens
    // eslint-disable-next-line react/exhaustive-deps
  }, [])

  useEffect(() => {
    const { state } = window.history
    if (state?.sheet) window.history.replaceState(state, '', path)
    else window.history.pushState({ sheet: true }, '', path)
  }, [path])

  useEffect(() => {
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [close])

  const props = {
    ref,
    onCancel: (e) => { e.preventDefault(); close() },
    // a browser may insist on closing it without asking; tidy up then as well
    onClose: () => { if (!closing.current) finish() },
  }
  return { props, close }
}
