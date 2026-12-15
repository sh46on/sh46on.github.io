import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { Btn, ease, SectionHead } from './UI'
import { Icon } from './Icons'
import { mocks } from './Mocks'
import { projects } from '../data'
import { useDialog } from '../hooks'

// Each product's name, set the way the product sets it.
const lockups = {
  keqa: <span className="lk lk--keqa"><b>DEALS</b><small>BY KEQA</small></span>,
  dqd: <span className="lk lk--dqd"><b>DQD</b><small>GAMING HUB</small></span>,
  loveland: <span className="lk lk--loveland">Loveland <em>Holidays</em></span>,
}

function Info({ p, i, onOpen }) {
  return (
    <div className="pcard__info">
      <div className="pcard__top">
        <span className="pcard__num">{String(i + 1).padStart(2, '0')}</span>
        <span className="pcard__kind">{p.kind}</span>
        <span className="pcard__year">{p.year}</span>
      </div>
      <h3 className="pcard__name">
        <span className="sr-only">{p.name}</span>
        <span aria-hidden="true">{lockups[p.id]}</span>
      </h3>
      <p className="pcard__tag">{p.tagline}</p>
      <p className="pcard__desc">{p.description}</p>
      <ul className="pcard__hl">
        {p.highlights.map((h) => <li key={h}>{h}</li>)}
      </ul>
      <div className="pcard__foot">
        <div className="pcard__stack">
          {p.stack.map((s) => <span key={s}>{s}</span>)}
          <button type="button" className="pcard__case" onClick={(e) => onOpen(p, e.currentTarget)} data-cursor="Read" aria-haspopup="dialog" aria-label={`${p.name} case study`}>
            Case study +
          </button>
        </div>
        <Btn href={p.url} external variant="brand" cursor="Visit">{`Visit ${p.domain}`}</Btn>
      </div>
    </div>
  )
}

/* Case study: opens in the same dialog the certificates use. */
const rows = [
  ['overview', 'Overview'],
  ['problem', 'Problem'],
  ['architecture', 'Architecture'],
  ['features', 'Key features'],
  ['challenge', 'Challenge'],
  ['contribution', 'My contribution'],
  ['deployment', 'Deployment'],
]

function CaseStudy({ p, onClose }) {
  const box = useRef(null)
  useDialog(box, !!p, onClose)
  return (
    <AnimatePresence>
      {p && (
        <motion.div
          ref={box}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.article
            className="lightbox__fig case"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.55, ease }}
          >
            <div className="case__scroll" data-lenis-prevent tabIndex={0} role="group" aria-labelledby="case-title">
              <small className="case__kind">{p.kind} · {p.year}</small>
              <h3 className="case__title" id="case-title">{p.name}</h3>
              <dl className="case__rows">
                {rows.filter(([key]) => p.caseStudy[key]).map(([key, label]) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>
                      {Array.isArray(p.caseStudy[key])
                        ? <ul className="tl__pts">{p.caseStudy[key].map((f) => <li key={f}>{f}</li>)}</ul>
                        : p.caseStudy[key]}
                    </dd>
                  </div>
                ))}
                <div><dt>Technologies</dt><dd>{p.stack.join(' · ')}</dd></div>
                <div>
                  <dt>Links</dt>
                  <dd className="case__links">
                    <a href={p.url} target="_blank" rel="noopener noreferrer">{p.domain} ↗</a>
                    {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>}
                  </dd>
                </div>
              </dl>
            </div>
            <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close case study" autoFocus>
              <Icon name="close" size={18} strokeWidth={2} />
            </button>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Names that light up as their product arrives; also buttons to jump to it.
function RailNav({ idx, go }) {
  const last = projects.length - 1
  return (
    <div className="railnav">
      <button type="button" className="railnav__arrow railnav__arrow--prev" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous product">
        <Icon name="arrow" size={18} />
      </button>
      <div className="railnav__tabs">
        {projects.map((p, i) => (
          <button key={p.id} type="button" className={i === idx ? 'on' : ''} aria-current={i === idx ? 'true' : undefined} onClick={() => go(i)}>
            <small>{String(i + 1).padStart(2, '0')}</small><span>{p.name}</span>
          </button>
        ))}
      </div>
      <button type="button" className="railnav__arrow" onClick={() => go(idx + 1)} disabled={idx === last} aria-label="Next product">
        <Icon name="arrow" size={18} />
      </button>
    </div>
  )
}

/* Desktop: the section pins and scrolling down slides the products sideways. */
function RailCard({ p, i, total, progress, onOpen }) {
  const Mock = mocks[p.id]
  const step = 1 / (total - 1)
  const at = i * step
  const local = useTransform(progress, [at - step, at + step], [0, 1])
  const scale = useTransform(progress, [at - step, at, at + step], [0.93, 1, 0.93])
  return (
    <motion.article className={`pcard pcard--rail pcard--${p.id}`} style={{ scale }}>
      <Info p={p} i={i} onOpen={onOpen} />
      <div className="pcard__visual" aria-hidden="true"><Mock p={local} /></div>
    </motion.article>
  )
}

function Rail({ onOpen }) {
  const section = useRef(null)
  const track = useRef(null)
  const view = useRef(null)
  const [dist, setDist] = useState(0)
  const [idx, setIdx] = useState(0)

  useLayoutEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - view.current.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    ro.observe(view.current)
    return () => ro.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist])
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.round(v * (projects.length - 1))
    setIdx((cur) => (cur === next ? cur : next))
  })

  const go = useCallback((i) => {
    const n = Math.min(projects.length - 1, Math.max(0, i))
    const top = section.current.getBoundingClientRect().top + window.scrollY + (n / (projects.length - 1)) * dist
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.1 })
    else window.scrollTo({ top, behavior: 'smooth' })
  }, [dist])

  // Tabbing to a link on a card that is off screen brings that card into view.
  const onFocus = (e) => {
    const i = [...track.current.children].findIndex((c) => c.contains(e.target))
    if (i >= 0 && i !== idx && e.target.matches(':focus-visible')) go(i)
  }

  return (
    <div className="rail" ref={section} style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="rail__sticky" ref={view}>
        <motion.div className="rail__track" ref={track} style={{ x }} onFocus={onFocus}>
          {projects.map((p, i) => <RailCard key={p.id} p={p} i={i} total={projects.length} progress={scrollYProgress} onOpen={onOpen} />)}
        </motion.div>
        <div className="container"><RailNav idx={idx} go={go} /></div>
      </div>
    </div>
  )
}

/* Tablet & phone: the same row, moved by the browser's own swipe scrolling. */
function SwipeCard({ p, i, scroller, onOpen }) {
  const ref = useRef(null)
  const { scrollXProgress } = useScroll({ container: scroller, target: ref, axis: 'x', offset: ['start end', 'end start'] })
  const Mock = mocks[p.id]
  return (
    <div className="swipe__slot" ref={ref}>
      <article className={`pcard pcard--flow pcard--${p.id}`}>
        <div className="pcard__visual" aria-hidden="true"><Mock p={scrollXProgress} /></div>
        <Info p={p} i={i} onOpen={onOpen} />
      </article>
    </div>
  )
}

function Swipe({ onOpen }) {
  const scroller = useRef(null)
  const { scrollXProgress } = useScroll({ container: scroller })
  const [idx, setIdx] = useState(0)
  useMotionValueEvent(scrollXProgress, 'change', (v) => {
    const next = Math.round(v * (projects.length - 1))
    setIdx((cur) => (cur === next ? cur : next))
  })
  const go = (i) => {
    const el = scroller.current
    const n = Math.min(projects.length - 1, Math.max(0, i))
    el.scrollTo({ left: (n / (projects.length - 1)) * (el.scrollWidth - el.clientWidth), behavior: 'smooth' })
  }
  return (
    <>
      <div className="swipe" ref={scroller}>
        {projects.map((p, i) => <SwipeCard key={p.id} p={p} i={i} scroller={scroller} onOpen={onOpen} />)}
      </div>
      <div className="container"><RailNav idx={idx} go={go} /></div>
    </>
  )
}

export default function Work({ bp }) {
  const [study, setStudy] = useState(null)
  const opener = useRef(null)
  const open = useCallback((p, el) => { opener.current = el; setStudy(p) }, [])
  // Return keyboard focus to the chip that opened the dialog.
  const close = useCallback(() => {
    setStudy(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }, [])

  return (
    <section id="work" className="section work">
      <div className="container">
        <SectionHead
          index="02"
          kicker="Selected work — 2026"
          title="Three products, *live* and in people's hands."
          aside={
            <p>
              My latest builds: a deals platform for Qatar, a booking system for a gaming lounge
              and a travel site for Kerala. Each card below is drawn in that product&apos;s own design system.
            </p>
          }
        />
      </div>
      {bp === 'desktop' ? <Rail onOpen={open} /> : <Swipe onOpen={open} />}
      <CaseStudy p={study} onClose={close} />
    </section>
  )
}
