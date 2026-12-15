import { useEffect, useState } from 'react'
import {
  animate, AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring,
} from 'framer-motion'
import { Icon, Monogram } from './Icons'
import { Btn, ease, easeInOut, Magnetic, Scramble } from './UI'
import { nav, profile } from '../data'
import { scrollToId, useActiveSection } from '../hooks'

/* ---------- Loader: a short terminal boot sequence ---------- */
const boot = [
  [0, 'SV/OS 26.12 — cold boot'],
  [10, 'mount /dev/portfolio', 'ok'],
  [28, 'load react@19 three@0.187', 'ok'],
  [46, 'link django.rest + postgres', 'ok'],
  [64, 'compile shaders (core, dust)', 'ok'],
  [82, 'handshake: hello, visitor', 'ok'],
]

export function Loader({ onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const c = animate(0, 100, {
      duration: 1.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => setTimeout(onDone, 240),
    })
    return () => c.stop()
  }, [onDone])

  return (
    <motion.div
      className="loader"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 1, ease: easeInOut }}
    >
      <div className="loader__top">
        <Monogram size={40} />
        <span>sharon@portfolio:~ — {new Date().getFullYear()}</span>
      </div>
      <div className="loader__mid">
        <ol className="loader__log" aria-hidden="true">
          {boot.filter(([at]) => n >= at).map(([at, line, ok]) => (
            <motion.li key={at} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              <span className="loader__gt">&gt;</span> {line}
              {ok && <span className={n >= at + 14 ? 'loader__ok' : 'loader__wait'}>{n >= at + 14 ? '[ ok ]' : '[ .. ]'}</span>}
            </motion.li>
          ))}
        </ol>
        <div className="loader__name">
          {['Sharon', 'Varghese'].map((w, i) => (
            <span className="split__mask" key={w}>
              <motion.span
                style={{ transformPerspective: 600, originY: 1 }}
                initial={{ y: '105%', rotateX: -80 }}
                animate={{ y: '0%', rotateX: 0 }}
                transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.12 }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </div>
      </div>
      <div className="loader__bottom">
        <span>{profile.role} · {profile.location}</span>
        <span className="loader__count">{String(n).padStart(3, '0')}<small>%</small></span>
      </div>
      <motion.span className="loader__bar" style={{ scaleX: n / 100 }} />
    </motion.div>
  )
}

/* ---------- Cursor (fine pointers only) ---------- */
export function Cursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.6 })
  const [state, setState] = useState({ hover: false, label: '' })

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY) }
    const over = (e) => {
      const t = e.target.closest?.('a, button, [data-cursor]')
      setState({ hover: !!t, label: t?.dataset?.cursor || '' })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [x, y])

  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} />
      <motion.div
        className={`cursor-ring ${state.hover ? 'is-hover' : ''} ${state.label ? 'has-label' : ''}`}
        style={{ x: sx, y: sy }}
      >
        <span className="cursor-ring__inner">
          <i /><i /><i /><i />
          <span>{state.label}</span>
        </span>
      </motion.div>
    </>
  )
}

/* ---------- Scroll progress ---------- */
export function Progress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  return <motion.div className="progress" style={{ scaleX }} />
}

/* ---------- Theme toggle ---------- */
export function ThemeToggle({ theme, toggle }) {
  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease }}
          style={{ display: 'grid' }}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

const ids = nav.map((n) => n.id)

// The small line under the name is a live path to the section on screen,
// re-decoded each time it changes.
function Brand({ active }) {
  return (
    <a href="#home" className="brand" onClick={(e) => { e.preventDefault(); scrollToId('home') }} aria-label="Back to top">
      <Monogram size={36} />
      <span className="brand__text">
        <b>Sharon Varghese</b>
        <small aria-hidden="true"><Scramble key={active} text={`~/${active}`} speed={26} /></small>
      </span>
    </a>
  )
}

/* ---------- Desktop & tablet header ---------- */
export function Header({ bp, theme, toggle, ready }) {
  const active = useActiveSection(ids)
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 240 && !open)
    setScrolled(v > 24)
  })

  useEffect(() => {
    if (open) window.__lenis?.stop()
    else window.__lenis?.start()
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const go = (id) => { setOpen(false); setTimeout(() => scrollToId(id), open ? 450 : 0) }

  return (
    <>
      <motion.header
        className={`header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''} header--${bp}`}
        initial={{ y: -100 }}
        animate={{ y: ready ? (hidden ? -110 : 0) : -100 }}
        transition={{ duration: 0.6, ease }}
      >
        <Brand active={active} />

        {bp === 'desktop' && (
          <nav className="pillnav" aria-label="Primary">
            {nav.filter((n) => n.id !== 'home').map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => { e.preventDefault(); go(n.id) }}
                className={active === n.id ? 'is-active' : ''}
              >
                {active === n.id && (
                  <motion.span layoutId="pill" className="pillnav__bg" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span><small>0{i + 1}</small>{n.label}</span>
              </a>
            ))}
          </nav>
        )}

        <div className="header__right">
          <ThemeToggle theme={theme} toggle={toggle} />
          {bp === 'desktop' ? (
            <Btn href="#contact" size="sm">Let's talk</Btn>
          ) : bp === 'tablet' ? (
            <Magnetic>
              <button className="menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
                <span>{open ? 'Close' : 'Menu'}</span>
                <Icon name={open ? 'close' : 'menu'} size={18} />
              </button>
            </Magnetic>
          ) : null}
        </div>
      </motion.header>

      <AnimatePresence>
        {open && bp === 'tablet' && (
          <motion.div
            className="overlay"
            initial={{ clipPath: 'circle(0% at calc(100% - 70px) 44px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 70px) 44px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 70px) 44px)' }}
            transition={{ duration: 0.8, ease: easeInOut }}
          >
            <nav className="overlay__nav">
              {nav.map((n, i) => (
                <div className="split__mask" key={n.id}>
                  <motion.a
                    href={`#${n.id}`}
                    onClick={(e) => { e.preventDefault(); go(n.id) }}
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '110%' }}
                    transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.05 }}
                    className={active === n.id ? 'is-active' : ''}
                  >
                    <small>0{i + 1}</small>
                    {n.label}
                  </motion.a>
                </div>
              ))}
            </nav>
            <motion.p
              className="overlay__foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
            >
              {profile.role} · {profile.location}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ---------- Mobile: slim top bar + bottom dock ---------- */
export function MobileChrome({ theme, toggle, ready }) {
  const active = useActiveSection(ids)
  // Slide the bars away while reading (scrolling down); bring them back on any scroll up,
  // near the top, and at the very end of the page.
  const { scrollY } = useScroll()
  const [tucked, setTucked] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => {
    const delta = v - (scrollY.getPrevious() ?? 0)
    if (Math.abs(delta) < 6) return
    const nearEnd = v > document.documentElement.scrollHeight - window.innerHeight - 80
    const next = delta > 0 && v > 320 && !nearEnd
    setTucked((cur) => (cur === next ? cur : next))
  })
  const show = ready && !tucked

  return (
    <>
      <motion.header
        className="mbar"
        initial={{ y: -80 }}
        animate={{ y: show ? 0 : -90 }}
        transition={{ duration: 0.5, ease }}
      >
        <Brand active={active} />
        <ThemeToggle theme={theme} toggle={toggle} />
      </motion.header>

      <motion.nav
        className="dock"
        aria-label="Primary"
        initial={{ y: 120 }}
        animate={{ y: show ? 0 : 130 }}
        transition={{ duration: 0.55, ease, delay: ready && !tucked ? 0.05 : 0 }}
      >
        {nav.map((n) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            onClick={(e) => { e.preventDefault(); scrollToId(n.id) }}
            className={active === n.id ? 'is-active' : ''}
            aria-label={n.label}
          >
            {active === n.id && (
              <motion.span layoutId="dock" className="dock__bg" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <Icon name={n.icon} size={20} />
            <span className="dock__label">{n.label}</span>
          </a>
        ))}
      </motion.nav>
    </>
  )
}
