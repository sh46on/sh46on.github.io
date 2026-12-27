import { startTransition, useCallback, useEffect, useState } from 'react'
import './index.css'
import Nav from './ui/Nav'
import Slab from './ui/Slab'
import CaseStudy from './ui/CaseStudy'
import Viewer from './ui/Viewer'
import Hall from './sections/Hall'
import Experience from './sections/Experience'
import Skills from './sections/Skills'
import Work from './sections/Work'
import About from './sections/About'
import System from './sections/System'
import Contact from './sections/Contact'
import { LENGTH } from './building/plan'
import { useStage } from './useStage'
import { nav } from '../data'
import { useReading, useSpy, useTheme } from '../hooks'

const ids = nav.map((n) => n.id)
const BAR = { dark: '#1b1a19', light: '#6f6f6b' }

export default function App() {
  const { theme, toggle } = useTheme(BAR)
  const [active, setActive] = useState('home')
  const [reading, open, close] = useReading()
  const [viewing, setViewing] = useState(null) // { item, from }
  useStage(setActive)
  useSpy(ids, setActive)
  useEffect(() => { document.documentElement.dataset.at = active }, [active])

  // In the 3D view, links to a section walk there. Everywhere else the browser does it.
  useEffect(() => {
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]')
      const id = a?.getAttribute('href').slice(1)
      if (!window.__stage || !ids.includes(id) || e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', id === 'home' ? window.location.pathname : `#${id}`)
      window.__stage.to(id)
      document.getElementById(id).focus({ preventScroll: true })
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [])

  const next = useCallback((project) => open(project, document.querySelector(`[data-print="${project.id}"]`)), [open])
  const view = useCallback((item, from) => startTransition(() => setViewing({ item, from })), [])
  const closeView = useCallback(() => setViewing(null), [])

  return (
    <>
      <a className="skip" href="#experience">Skip to experience</a>
      <Nav active={active} theme={theme} onTheme={toggle} />
      <main style={{ '--length': LENGTH }}>
        <Hall />
        <Slab />
        <Experience />
        <Slab word="Skills" />
        <Skills />
        <Slab word="Work" />
        <Work onOpen={open} />
        <Slab word="About" />
        <About onView={view} />
        <Slab />
        <System arrived={active === 'system'} />
        <Slab />
        <Contact />
      </main>
      {reading && <CaseStudy {...reading} onClosed={close} onNext={next} />}
      {viewing && <Viewer {...viewing} onClosed={closeView} />}
    </>
  )
}
