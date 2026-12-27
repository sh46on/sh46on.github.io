import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { useRest } from './motion'
import { projects } from '../data'

/*
  "How I build": three records travel from a database table to three live sites. They start as
  rows, leave as JSON, land as cards in an interface and ship. Scrolling only decides which of the
  four steps is on; CSS transitions of transform and opacity do the rest. Lengths are multiples of
  --u (1% of the drawing's width), so the drawing scales as one.
*/
const steps = [
  { label: 'Data', file: 'models.sql', title: 'Model the data first.', sub: 'Schemas, relations and indexes that answer in milliseconds, not seconds.', tools: ['MySQL', 'PostgreSQL', 'MongoDB'] },
  { label: 'API', file: 'views.py', title: 'Wire up honest APIs.', sub: 'Django REST endpoints with auth, roles and validation the frontend can trust.', tools: ['Django', 'DRF', 'JWT / OAuth'] },
  { label: 'Interface', file: 'App.jsx', title: 'Craft the interface.', sub: 'React and Angular components, motion, and layouts tuned for every screen size.', tools: ['React', 'Angular', 'Framer Motion'] },
  { label: 'Ship', file: 'deploy.yml', title: 'Ship it — then look after it.', sub: 'Containerised, deployed, measured and maintained long after launch day.', tools: ['Docker', 'Linux VPS', 'AWS S3'] },
]
const short = { keqa: ['deals', 'Retail'], dqd: ['gaming', 'Booking'], loveland: ['travel', 'Tours'] }

// One record, drawn the three ways it exists on its way to the screen.
function Rec({ p, i }) {
  const [sector, tag] = short[p.id]
  return (
    <div className={`rec rec--${i}`} style={{ '--i': i }}>
      <div className="rec__face rec__row"><span>0{i + 1}</span><b>{p.name}</b><em>{sector}</em></div>
      <div className="rec__face rec__json">
        <span className="rec__req"><b>GET</b>/products/{i + 1}<em>200</em></span>
        <span className="rec__body">{'{ '}<i>name</i>: &quot;{p.name}&quot;{' }'}</span>
      </div>
      <div className="rec__face rec__card"><span className="rec__art"><i /></span><small>{tag}</small><b>{p.name}</b><span className="rec__btn">Visit</span></div>
    </div>
  )
}

function Drawing({ step }) {
  return (
    <div className="flow" data-step={step} aria-hidden="true">
      <div className="flow__rings"><i className="loop" /><i className="loop" /><i className="loop" /></div>
      <div className="flow__world">
        <div className="plate-db">
          <div className="plate-db__head"><span>id</span><span>name</span><span>sector</span></div>
          <div className="plate-db__foot">3 rows</div>
        </div>
        <div className="plate-api">
          {[0, 1, 2].map((i) => <span key={i} className="wire" style={{ '--i': i }}><i className="loop" /></span>)}
          <span className="node node--db"><Icon name="layers" size={18} />db</span>
          <span className="node node--ui"><Icon name="send" size={18} />app</span>
          <span className="plate-api__gate">api/v1 · auth ✓</span>
        </div>
        <div className="plate-ui">
          <div className="plate-ui__bar"><i /><i /><i /><span className="plate-ui__url">localhost:5173</span><span className="plate-ui__url plate-ui__url--live">https · in production</span></div>
          <div className="plate-ui__hero"><b /><b /></div>
        </div>
        {projects.map((p, i) => <Rec key={p.id} p={p} i={i} />)}
        <svg className="flow__cursor" viewBox="0 0 24 24"><path d="M4 2.5 20 11l-7 2.2L9.6 20 4 2.5Z" /></svg>
      </div>
      <div className="flow__phone"><i className="flow__notch" />{projects.map((p) => <span key={p.id}><i /><b>{p.name}</b></span>)}</div>
      <ul className="flow__live">{projects.map((p, i) => <li key={p.id} style={{ '--i': i }}><i />{p.domain}<b>live</b></li>)}</ul>
      <div className="flow__file"><span className="flow__roll">{steps.map((s) => <span key={s.file}>{s.file}</span>)}</span></div>
    </div>
  )
}

export default function Build() {
  const ref = useRef(null)
  const [step, setStep] = useState(0)
  useRest(ref)

  // The scene stays put while four invisible stretches of the section pass the top of the screen.
  useEffect(() => {
    const parts = [...ref.current.querySelectorAll('.build__at')]
    const seen = new IntersectionObserver(
      (list) => { for (const e of list) if (e.isIntersecting) setStep(parts.indexOf(e.target)) },
      { rootMargin: '0px 0px -99% 0px' },
    )
    parts.forEach((p) => seen.observe(p))
    return () => seen.disconnect()
  }, [])

  const go = (i) => {
    const b = ref.current.querySelectorAll('.build__at')[i].getBoundingClientRect()
    window.scrollTo({ top: b.top + window.scrollY + b.height / 2 })
  }

  return (
    <section className="build" ref={ref} aria-labelledby="build-title">
      {steps.map((s, i) => <i key={s.label} className="build__at" style={{ '--i': i }} aria-hidden="true" />)}
      <div className="build__sticky">
        <div className="build__layout container">
          <div className="build__head">
            <p className="build__kicker"><span className="shead__index">01</span>How I build</p>
            <h2 className="build__title" id="build-title">From a table row <span className="em">to a live product.</span></h2>
          </div>
          <div className="build__steps">
            {steps.map((s, i) => <button key={s.label} type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>{s.label}</button>)}
          </div>
          <div className="build__stage"><Drawing step={step} /></div>
          {/* The four texts share one grid cell, so changing step never moves the layout. */}
          <ol className="build__detail">
            {steps.map((s, i) => (
              <li key={s.label} className={i === step ? 'on' : i < step ? 'past' : ''}>
                <h3>{s.title}</h3>
                <p>{s.sub}</p>
                <ul className="build__tools">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
            ))}
          </ol>
          <div className="build__track" aria-hidden="true"><i /></div>
        </div>
      </div>
    </section>
  )
}
