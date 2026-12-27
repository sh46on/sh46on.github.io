import { useEffect } from 'react'
import { painted } from '../hooks'
import { FITS } from '../version'

// Loads and runs the 3D building when <html class="stage"> marks this computer as able to show it.
export function useStage(onSection) {
  useEffect(() => {
    const root = document.documentElement
    if (!root.classList.contains('stage')) return
    let stage, gone = false
    const pale = () => (root.dataset.theme === 'light' ? 1 : 0)
    const plain = () => { root.classList.remove('stage', 'stage-on'); window.__stage = undefined }
    Promise.all([import('./building/stage'), painted()])
      .then(([{ startStage }]) => (gone ? null : startStage({ pale: pale(), onSection })))
      .then((s) => {
        if (gone) return s?.stop()
        if (!s) return plain()
        stage = window.__stage = s
        window.dispatchEvent(new Event('stage'))
      })
      .catch((e) => { console.warn('The 3D view could not start, showing the plain page.', e); plain() })
    const finish = new MutationObserver(() => stage?.setPale(pale()))
    finish.observe(root, { attributeFilter: ['data-theme'] })
    // Fall back to the plain page if the window no longer suits the 3D one.
    const fits = window.matchMedia(FITS)
    const change = () => { if (!fits.matches) stage?.stop() }
    fits.addEventListener('change', change)
    return () => { gone = true; finish.disconnect(); fits.removeEventListener('change', change); stage?.stop() }
  }, [onSection])
}
