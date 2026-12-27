import { useCallback, useEffect, useRef, useState } from 'react'
import { Btn, Typer } from './UI'
import { Icon, Monogram } from './Icons'
import { decodeName, useRest } from './motion'
import { marquee, profile, resume } from '../data'
import { calm, painted } from '../hooks'

const words = ['react', 'angular', 'django', 'python', 'rest-apis', 'postgresql']
const chips = ['<React />', '{ django }', '@angular', 'python', 'SELECT *']
const HALF = 11.2 // seconds for half a turn of the labels, as in top.css
const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3]

// The text on the ring is stretched to exactly one circumference, so it closes without a gap.
const RING = 2 * Math.PI * 45
function Badge() {
  return (
    <a href="#work" className="badge">
      <span className="sr">Go to selected work</span>
      <svg viewBox="0 0 120 120" className="badge__ring loop" aria-hidden="true">
        <path id="ring" fill="none" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0" />
        <text>
          <textPath href="#ring" textLength={RING} lengthAdjust="spacing">
            {['SOFTWARE ENGINEER', 'KOCHI', 'SINCE 2024'].map((p) => <tspan key={p}>{p}<tspan className="badge__sep">{' // '}</tspan></tspan>)}
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 120 120" className="badge__ticks loop" aria-hidden="true"><circle cx="60" cy="60" r="34" /></svg>
      <span className="badge__core"><Icon name="arrowDown" size={18} strokeWidth={2} /></span>
    </a>
  )
}

// hh:mm:ss since the page opened, while it can be seen.
function Uptime({ on }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!on) return
    const pad = (n) => String(n).padStart(2, '0')
    const show = () => {
      const s = Math.floor(performance.now() / 1000)
      ref.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
    }
    const id = setInterval(show, 1000)
    return () => clearInterval(id)
  }, [on])
  return <span ref={ref} className="uptime">00:00:00</span>
}

export default function Hero() {
  const ref = useRef(null), core = useRef(null), name = useRef(null)
  const [on, setOn] = useState(false)
  useRest(ref, useCallback((seen) => setOn(seen), []))

  // The core behind the portrait is 3D. It comes in its own file once the page is up.
  useEffect(() => {
    let stop, gone = false
    painted().then(() => import('./orb')).then(({ startOrb }) => { if (!gone) stop = startOrb(core.current, { still: calm() }) }).catch(() => {})
    return () => { gone = true; stop?.() }
  }, [])

  // On the first visit the name decodes itself while the boot screen slides away.
  useEffect(() => {
    if (calm()) return
    const undo = []
    const start = (e) => {
      if (e.animationName !== 'wipe') return
      name.current.querySelectorAll('.hero__line').forEach((line, i) => undo.push(decodeName(line, 60 + i * 200)))
    }
    document.addEventListener('animationstart', start)
    return () => { document.removeEventListener('animationstart', start); undo.forEach((f) => f()) }
  }, [])

  return (
    <section id="home" tabIndex={-1} className="hero" ref={ref} aria-label="Introduction">
      <div className="hero__floor" aria-hidden="true"><i /></div>
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow rise"><i className="pulse loop" /><span>{profile.now}</span> <span className="eyebrow__at">{profile.company}</span></p>
          <h1 className="hero__name" ref={name}>
            <span className="hero__line">{profile.first}</span>{' '}
            <span className="hero__line"><span className="hero__k">{profile.middle} </span>{profile.last}</span>
          </h1>
          <p className="hero__type rise" style={{ '--d': '.3s' }}><span className="accent">~/sharon</span> <span className="hero__dollar">$</span> <Typer words={words} on={on} /></p>
        </div>

        <div className="hero__stage">
          <div className="hero__scene" aria-hidden="true"><i className="hero__glow loop" /><div className="hero__core" ref={core} /></div>
          <p className="hud rise" style={{ '--d': '.8s' }} aria-hidden="true"><b><i className="pulse loop" />SYS.ONLINE</b><span>UPTIME <Uptime on={on} /></span></p>

          {/* The stack circles the portrait: in front of it, then behind it. */}
          <div className="orbit" aria-hidden="true" onAnimationIteration={(e) => { if (e.animationName === 'chip-x') e.target.classList.toggle('is-back', Math.round(e.elapsedTime / HALF) % 2 === 1) }}>
            <svg className="orbit__back" viewBox="0 0 940 210"><path pathLength="1" d="M935 105A465 100 0 0 0 5 105" /></svg>
            <svg className="orbit__front" viewBox="0 0 940 210"><path pathLength="1" d="M5 105A465 100 0 0 0 935 105" /></svg>
            {chips.map((c, i) => <span key={c} className={`chip loop ${i > 2 ? 'is-back' : ''}`} style={{ '--i': i }}><span className="loop"><b><i />{c}</b></span></span>)}
          </div>

          <div className="portrait">
            <div className="portrait__open"><div className="portrait__hold">
              <picture>
                <source media="(min-width: 900px) and (min-aspect-ratio: 5/4) and (hover: hover) and (pointer: fine)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" />
                <img
                  src="/img/hero-red.webp" srcSet="/img/hero-red-560.webp 560w, /img/hero-red.webp 840w" sizes="(max-width: 639px) 104vw, 560px"
                  width="840" height="899" fetchPriority="high" alt="Sharon K Varghese, Software Engineer in Kochi"
                />
              </picture>
            </div></div>
            <i className="portrait__line" aria-hidden="true" />
          </div>

          <div className="plate rise" style={{ '--d': '.9s' }}>
            <Monogram size={30} />
            <p className="plate__text"><b>ID · SH46ON</b><small>KOCHI · IN</small></p>
            <span className="plate__code" aria-hidden="true">{bars.map((w, i) => <i key={i} style={{ width: w }} />)}</span>
          </div>
          <div className="hero__badge"><Badge /></div>
        </div>

        <div className="hero__details">
          <p className="hero__lede">
            I build <b>full-stack web products</b>: React and Angular up front, Python, Django REST
            Framework and SQL or MongoDB underneath, shipped with Git, Docker and cloud tools.
          </p>
          <div className="hero__ctas">
            <Btn href="#work">View my work</Btn>
            <Btn href={resume} variant="ghost" icon="download" download>Download résumé</Btn>
            <Btn href="#contact" variant="ghost" icon="send">Contact me</Btn>
          </div>
          <dl className="hero__meta">
            <div><dt>Based in</dt><dd>{profile.location}</dd></div>
            <div><dt>Experience</dt><dd suppressHydrationWarning>{profile.experience}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

// The second row is the first one again as a pattern, so its words are drawn by CSS.
function Row({ items, turn }) {
  const real = turn === 'a'
  return (
    <div className={`marquee marquee--${turn}`} aria-hidden={real ? undefined : 'true'}>
      <div className="marquee__drift">
        <div className="marquee__track loop">
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden={k ? 'true' : undefined}>{items.map((t) => <li key={t} data-word={real ? undefined : t}>{real && t}<i aria-hidden="true">/</i></li>)}</ul>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Marquee() {
  const ref = useRef(null)
  useRest(ref)
  return (
    <div className="marquees" ref={ref} role="group" aria-label="Technologies I work with">
      <Row items={marquee} turn="a" />
      <Row items={[...marquee].reverse()} turn="b" />
    </div>
  )
}
