import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon, Monogram } from './Icons'
import { decodeMono } from './motion'
import { dock, profile, resume } from '../data'
import { calm, onScroll, useSpy, useTheme } from '../hooks'

const YEAR = new Date().getFullYear()

/*
  A short terminal boot sequence, on the first visit of a session. The script in index.html decides
  that with <html class="boot">; the sequence itself is all CSS, so it never waits for this code.
*/
const lines = [
  ['SV/OS 26.12 — cold boot'],
  ['mount /dev/portfolio', 'ok'],
  ['load react@19', 'ok'],
  ['compile shaders (core, dust)', 'ok'],
  ['link 3 live projects', 'ok'],
  ['handshake: hello, visitor', 'ok'],
]
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__in">
        <div className="loader__top"><Monogram size={40} /><span suppressHydrationWarning>sharon@portfolio:~ — {YEAR}</span></div>
        <div className="loader__mid">
          <ol className="loader__log">
            {lines.map(([line, ok], i) => (
              <li key={line} style={{ '--i': i }}><span className="accent">&gt;</span> {line}{ok && <b>[ ok ]</b>}</li>
            ))}
          </ol>
          <p className="loader__name"><span className="mask"><span>Sharon</span></span> <span className="mask"><span>Varghese</span></span></p>
        </div>
        <div className="loader__bottom"><span>{profile.now} · {profile.location}</span><span className="loader__count" /></div>
        <i className="loader__bar" />
      </div>
    </div>
  )
}

const BAR = { dark: '#060606', light: '#fafafa' }

function ThemeToggle() {
  const { theme, toggle } = useTheme(BAR)
  // The new colours open in a circle from the button.
  const flip = (e) => {
    if (!document.startViewTransition || calm()) { toggle(); return }
    const b = e.currentTarget.getBoundingClientRect()
    const x = b.left + b.width / 2, y = b.top + b.height / 2
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    document.startViewTransition(toggle).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      )
    }).catch(() => {})
  }
  return (
    <button type="button" className="tbtn" onClick={flip} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  )
}

const ids = [...dock.map((n) => n.id), 'system']

export default function Bars() {
  const [at, setAt] = useState('home')
  const box = useRef(null), path = useRef(null), first = useRef(true)
  const [wide, setWide] = useState([]) // width of each label, for the red tile behind the current one
  const active = at === 'system' ? 'contact' : at
  const now = dock.findIndex((n) => n.id === active)

  const arrive = useCallback((id) => {
    setAt(id)
    document.documentElement.dataset.at = id
  }, [])
  useSpy(ids, arrive)

  useEffect(() => {
    const measure = () => setWide([...box.current.querySelectorAll('.dock__label')].map((l) => l.scrollWidth))
    measure()
    document.fonts.ready.then(() => box.current && measure())
  }, [])

  // The line under the name is a path to the section on screen, decoded anew each time it changes
  // while the bar is there to be seen.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const text = `~/${dock[now].label.toLowerCase()}`
    if (!('tuck' in box.current.dataset)) return decodeMono(path.current, text)
    path.current.textContent = text
  }, [now])

  // Both bars slide away while you read on, and come back as soon as you scroll up, and at the end.
  useEffect(() => {
    let last = window.scrollY, end = false
    const bars = box.current
    const tuck = (yes) => bars.toggleAttribute('data-tuck', yes)
    const seen = new IntersectionObserver(([e]) => { end = e.isIntersecting; if (end) tuck(false) })
    seen.observe(document.querySelector('.statusline'))
    const stop = onScroll((y) => {
      const d = y - last
      if (Math.abs(d) < 6) return
      last = y
      tuck(d > 0 && y > 320 && !end)
    })
    return () => { seen.disconnect(); stop() }
  }, [])

  return (
    <div className="bars" ref={box}>
      <i className="progress" aria-hidden="true" />
      <header className="mbar">
        <a href="#home" className="brand">
          <Monogram size={36} />
          <span className="brand__text"><b>Sharon Varghese<span className="sr">, back to top</span></b><small ref={path} aria-hidden="true">~/home</small></span>
        </a>
        <div className="mbar__right">
          <a className="tbtn tbtn--cv" href={resume} download>CV<span className="sr">, download my résumé as a PDF</span><Icon name="download" size={15} strokeWidth={2} /></a>
          <ThemeToggle />
        </div>
      </header>
      <nav className="dock" aria-label="Sections" style={{ '--n': now, '--label': `${wide[now] ?? 40}px` }}>
        <i className="dock__bg" />
        {dock.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-current={n.id === active ? 'true' : undefined} aria-label={n.label}>
            <Icon name={n.icon} size={20} />
            <span className="dock__label">{n.label}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}
