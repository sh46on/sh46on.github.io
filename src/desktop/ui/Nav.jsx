import { useEffect, useRef } from 'react'
import { marks, sections } from '../building/plan'
import { nav, resume } from '../../data'

/*
  The day line. The sun moves along it as you go through the building, from morning at the name to
  night at the front door, so the menu doubles as the progress bar.
*/
export default function Nav({ active, theme, onTheme }) {
  const line = useRef(null), sun = useRef(null)

  // The 3D stage reports how far along we are; put the sun between the right two labels.
  useEffect(() => {
    let at = []
    const lay = () => {
      const first = line.current.getBoundingClientRect().left
      at = nav.map((n) => {
        const a = line.current.querySelector(`[href="#${n.id}"]`)
        const b = a?.getBoundingClientRect()
        return [marks[sections[n.id][0]][0], b ? b.left + b.width / 2 - first : 0]
      })
    }
    const move = (s) => {
      let i = 0
      while (i < at.length - 2 && s > at[i + 1][0]) i++
      const [s0, x0] = at[i], [s1, x1] = at[i + 1]
      const x = x0 + (x1 - x0) * Math.min(1, Math.max(0, (s - s0) / (s1 - s0)))
      sun.current.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
    }
    const start = () => {
      if (!window.__stage) return
      lay()
      window.__stage.onFrame = move
      window.__stage.wake()
    }
    start()
    window.addEventListener('stage', start)
    window.addEventListener('resize', start)
    return () => { window.removeEventListener('stage', start); window.removeEventListener('resize', start) }
  }, [])

  return (
    <header className="line">
      <a className="line__me" href="#home">Sharon K Varghese</a>
      <nav className="line__nav" aria-label="Sections">
        <ul ref={line}>
          {nav.map((n) => <li key={n.id}><a href={`#${n.id}`} aria-current={n.id === active ? 'true' : undefined}>{n.label}</a></li>)}
        </ul>
        <span className="line__track" aria-hidden="true"><i ref={sun} className="line__sun" /></span>
      </nav>
      <div className="line__side">
        <button type="button" className="line__theme" onClick={onTheme} aria-label={theme === 'dark' ? 'Switch to the daylight theme' : 'Switch to the dark theme'}>
          <i aria-hidden="true" /><span>{theme === 'dark' ? 'Daylight' : 'Dark'}</span>
        </button>
        <a className="line__cv" href={resume} download>Résumé</a>
      </div>
    </header>
  )
}
