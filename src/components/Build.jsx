import { useRef, useState } from 'react'
import { motion, useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { Icon } from './Icons'
import { projects } from '../data'

/*
  "How I build": three records travel from a database table to three live sites.
  They start as rows, leave as JSON, land as cards in an interface and ship.

  Built to stay smooth: scrolling only decides which of the four steps is on
  (`data-step`), and CSS transitions move everything between them using nothing
  but transform and opacity. No per-frame JavaScript, no 3D layers, no blur.
  Lengths are multiples of --u (1% of the scene's width), so the scene scales
  as one drawing.
*/

const steps = [
  {
    label: 'Data',
    file: 'models.sql',
    title: 'Model the data first.',
    sub: 'Schemas, relations and indexes that answer in milliseconds, not seconds.',
    tools: ['MySQL', 'PostgreSQL', 'MongoDB'],
  },
  {
    label: 'API',
    file: 'views.py',
    title: 'Wire up honest APIs.',
    sub: 'Django REST endpoints with auth, roles and validation the frontend can trust.',
    tools: ['Django', 'DRF', 'JWT / OAuth'],
  },
  {
    label: 'Interface',
    file: 'App.jsx',
    title: 'Craft the interface.',
    sub: 'React and Angular components, motion, and layouts tuned for every screen size.',
    tools: ['React', 'Angular', 'Framer Motion'],
  },
  {
    label: 'Ship',
    file: 'deploy.yml',
    title: 'Ship it — then look after it.',
    sub: 'Containerised, deployed, measured and maintained long after launch day.',
    tools: ['Docker', 'Linux VPS', 'AWS S3'],
  },
]
const LAST = steps.length - 1

const short = { keqa: ['deals', 'Retail'], dqd: ['gaming', 'Booking'], loveland: ['travel', 'Tours'] }

// One record, drawn the three ways it exists on its way to the screen.
function Rec({ p, i }) {
  const [sector, tag] = short[p.id]
  return (
    <div className={`rec rec--${i}`} style={{ '--i': i }}>
      <div className="rec__face rec__row">
        <span>0{i + 1}</span><b>{p.name}</b><em>{sector}</em>
      </div>
      <div className="rec__face rec__json">
        <span className="rec__req"><b>GET</b>/products/{i + 1}<em>200</em></span>
        <span className="rec__body">{'{ '}<i>name</i>: &quot;{p.name}&quot;{' }'}</span>
      </div>
      <div className="rec__face rec__card">
        <span className="rec__art"><i /></span>
        <small>{tag}</small>
        <b>{p.name}</b>
        <span className="rec__btn">Visit</span>
      </div>
    </div>
  )
}

function Scene({ step, live }) {
  return (
    <div className={`flow ${live ? 'is-live' : ''}`} data-step={step} aria-hidden="true">
      <div className="flow__rings"><i /><i /><i /></div>

      <div className="flow__world">
        {/* 1 — table */}
        <div className="plate-db">
          <div className="plate-db__head"><span>id</span><span>name</span><span>sector</span></div>
          <div className="plate-db__foot">3 rows</div>
        </div>

        {/* 2 — wires between the database and the client */}
        <div className="plate-api">
          {[0, 1, 2].map((i) => <span key={i} className="wire" style={{ '--i': i }}><i /></span>)}
          <span className="node node--db"><Icon name="layers" size={18} />db</span>
          <span className="node node--ui"><Icon name="send" size={18} />app</span>
          <span className="plate-api__gate">api/v1 · auth ✓</span>
        </div>

        {/* 3 — browser */}
        <div className="plate-ui">
          <div className="plate-ui__bar"><i /><i /><i /><span className="plate-ui__url">localhost:5173</span><span className="plate-ui__url plate-ui__url--live">https · in production</span></div>
          <div className="plate-ui__hero"><b /><b /></div>
        </div>

        {projects.map((p, i) => <Rec key={p.id} p={p} i={i} />)}

        <svg className="flow__cursor" viewBox="0 0 24 24"><path d="M4 2.5 20 11l-7 2.2L9.6 20 4 2.5Z" /></svg>
      </div>

      {/* 4 — the same page on a phone, and the three addresses it answers on */}
      <div className="flow__phone">
        <i className="flow__notch" />
        {projects.map((p) => <span key={p.id}><i /><b>{p.name}</b></span>)}
      </div>
      <ul className="flow__live">
        {projects.map((p, i) => <li key={p.id} style={{ '--i': i }}><i />{p.domain}<b>live</b></li>)}
      </ul>

      {/* the file being worked on, rolling like a counter */}
      <div className="flow__file">
        <span className="flow__roll">{steps.map((s) => <span key={s.file}>{s.file}</span>)}</span>
      </div>
    </div>
  )
}

export default function Build() {
  const section = useRef(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const live = useInView(section)
  const [step, setStep] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const s = Math.min(LAST, Math.floor(v * steps.length))
    setStep((cur) => (cur === s ? cur : s))
  })

  const go = (i) => {
    const r = section.current.getBoundingClientRect()
    const top = r.top + window.scrollY + ((i + 0.5) / steps.length) * (r.height - window.innerHeight)
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1 })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section className="build" ref={section} aria-label="How I build">
      <div className="build__sticky">
        <div className="build__layout container">
          <div className="build__copy">
            <div className="build__head">
              <span className="build__kicker"><span className="shead__index">01</span>How I build</span>
              <h2 className="build__title">From a table row <span className="em">to a live product.</span></h2>
            </div>

            <div className="build__steps">
              {steps.map((s, i) => (
                <button key={s.label} type="button" className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  <small>0{i + 1}</small>{s.label}
                </button>
              ))}
            </div>

            {/* All four texts share one grid cell, so changing step never moves the layout. */}
            <div className="build__detail" aria-hidden="true">
              {steps.map((s, i) => (
                <div key={s.label} className={i === step ? 'on' : i < step ? 'past' : ''}>
                  <h3 className="build__step-title">{s.title}</h3>
                  <p className="build__sub">{s.sub}</p>
                  <ul className="build__tools">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              ))}
            </div>

            <div className="build__track"><motion.span style={{ scaleX: scrollYProgress }} /></div>
          </div>

          <div className="build__stage"><Scene step={step} live={live} /></div>
        </div>

        {/* Screen-reader version of the four steps */}
        <ol className="sr-only">
          {steps.map((s) => <li key={s.label}>{s.label}: {s.title} {s.sub} {s.tools.join(', ')}.</li>)}
        </ol>
      </div>
    </section>
  )
}
