import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { ease } from './UI'

/*
  "How I build": an isometric, CSS-3D model of a full-stack product.
  Scrolling drops each layer — data, API, interface, deploy — out of the air
  onto a blueprint floor, where it locks onto the layer below. At the end the
  stack compresses and a "live" beacon lights up. Everything is DOM, so the
  labels stay crisp at any size; the scene's scale comes from one CSS unit (--u).
*/

const steps = [
  {
    label: 'Data',
    title: 'Model the data first.',
    sub: 'Schemas, relations and indexes that answer in milliseconds, not seconds.',
    tools: ['MySQL', 'PostgreSQL', 'MongoDB'],
    color: '#a30019',
  },
  {
    label: 'API',
    title: 'Wire up honest APIs.',
    sub: 'Django REST endpoints with auth, roles and validation the frontend can trust.',
    tools: ['Django', 'DRF', 'JWT / OAuth'],
    color: '#cf0c25',
  },
  {
    label: 'Interface',
    title: 'Craft the interface.',
    sub: 'React and Angular components, motion, and layouts tuned for every screen size.',
    tools: ['React', 'Angular', 'Framer Motion'],
    color: '#ef1a33',
  },
  {
    label: 'Ship',
    title: 'Ship it — then look after it.',
    sub: 'Containerised, deployed, measured and maintained long after launch day.',
    tools: ['Docker', 'Linux VPS', 'AWS S3'],
    color: '#ff4458',
  },
]

// Each layer lands during [arrive, arrive + 0.16] of the section's scroll progress.
const arrive = (i) => 0.03 + i * 0.2
const GAP = 17
const GAP_TIGHT = 11

/* ---------- what's printed on each layer ---------- */
function DataFace() {
  const rows = [['id', 'store', 'valid'], ['01', 'lulu', 'sat'], ['02', 'paris', 'sun'], ['03', 'dqd', 'live']]
  return (
    <div className="face face--data">
      <span className="face__tag">schema.sql</span>
      <div className="face__table">
        {rows.map((r, i) => (
          <div key={i} className={i === 0 ? 'th' : ''}>{r.map((c) => <span key={c}>{c}</span>)}</div>
        ))}
      </div>
      <div className="face__keys"><i /><i /><i /></div>
    </div>
  )
}

function ApiFace() {
  const lines = [['GET', '/api/deals', '200'], ['POST', '/api/book', '201'], ['GET', '/api/slots', '200'], ['AUTH', 'jwt ✓', '38ms']]
  return (
    <div className="face face--api">
      <span className="face__tag">api/v1</span>
      <div className="face__lines">
        {lines.map(([m, path, code]) => (
          <div key={path}><b>{m}</b><span>{path}</span><em>{code}</em></div>
        ))}
      </div>
    </div>
  )
}

function UiFace() {
  return (
    <div className="face face--ui">
      <span className="face__tag">app.jsx</span>
      <div className="face__ui">
        <div className="ui__nav"><i /><i /><i /></div>
        <div className="ui__hero"><span /><span /></div>
        <div className="ui__cards"><i /><i /><i /></div>
        <div className="ui__btn" />
      </div>
    </div>
  )
}

function ShipFace() {
  return (
    <div className="face face--ship">
      <span className="face__tag">production</span>
      <div className="face__radar">
        <i /><i /><i />
        <b>LIVE</b>
      </div>
      <div className="face__uptime"><span>uptime</span><b>99.9%</b></div>
    </div>
  )
}

const faces = [DataFace, ApiFace, UiFace, ShipFace]

function Slab({ i, p, active }) {
  const a = arrive(i)
  const z = useTransform(p, [a - 0.06, a + 0.14, 0.82, 0.95], [140, i * GAP, i * GAP, i * GAP_TIGHT])
  const o = useTransform(p, [a - 0.06, a + 0.03], [0, 1])
  const r = useTransform(p, [a - 0.06, a + 0.14], [i % 2 ? -80 : 80, 0])
  const Face = faces[i]
  return (
    <motion.div
      className={`slab ${active ? 'is-active' : ''}`}
      style={{ '--z': z, '--o': o, '--r': r, '--c': steps[i].color }}
    >
      <div className="slab__top"><Face /></div>
      <div className="slab__side slab__side--s" />
      <div className="slab__side slab__side--w" />
    </motion.div>
  )
}

export default function Build() {
  const section = useRef(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })
  const [step, setStep] = useState(0)

  useMotionValueEvent(p, 'change', (v) => {
    const s = v < arrive(1) ? 0 : v < arrive(2) ? 1 : v < arrive(3) ? 2 : 3
    setStep((cur) => (cur === s ? cur : s))
  })

  const spin = useTransform(p, [0, 1], [-52, -24])
  const tilt = useTransform(p, [0, 0.5, 1], [62, 56, 58])
  const beam = useTransform(p, [0.82, 0.94], [0, 1])
  const beamZ = useTransform(p, [0.82, 0.95], [3 * GAP, 3 * GAP_TIGHT])
  const bar = useTransform(p, [0, 0.96], [0, 1])

  return (
    <section className="build" ref={section} aria-label="How I build">
      <div className="build__sticky">
        <div className="build__layout container">
          <div className="build__copy">
            <div className="build__head">
              <span className="build__kicker"><span className="shead__index">01</span>How I build</span>
              <h2 className="build__title">Full stack, <span className="em">layer by layer.</span></h2>
            </div>

            <ol className="build__steps" aria-hidden="true">
              {steps.map((s, i) => (
                <li key={s.label} className={i === step ? 'on' : i < step ? 'done' : ''} style={{ '--c': s.color }}>
                  <small>0{i + 1}</small>{s.label}
                </li>
              ))}
            </ol>

            <div className="build__detail">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 26, rotateX: -40 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: -20, rotateX: 30 }}
                  transition={{ duration: 0.5, ease }}
                  style={{ transformPerspective: 800 }}
                >
                  <h3 className="build__step-title">{steps[step].title}</h3>
                  <p className="build__sub">{steps[step].sub}</p>
                  <ul className="build__tools">
                    {steps[step].tools.map((t) => <li key={t} style={{ '--c': steps[step].color }}>{t}</li>)}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="build__track"><motion.span style={{ scaleX: bar }} /></div>
          </div>

          <div className="build__stage" aria-hidden="true">
            <motion.div className="iso" style={{ '--tilt': tilt, '--spin': spin }}>
              <div className="iso__floor" />
              {steps.map((s, i) => (
                <div key={`ghost-${s.label}`} className="iso__ghost" style={{ '--z': i * GAP }} />
              ))}
              {steps.map((s, i) => <Slab key={s.label} i={i} p={p} active={i === step} />)}
              <motion.div className="beam" style={{ '--b': beam, '--bz': beamZ }}>
                <span /><span />
              </motion.div>
            </motion.div>
            <span className="build__shadow" />
          </div>
        </div>

        {/* Screen-reader version of the four steps */}
        <ol className="sr-only">
          {steps.map((s) => <li key={s.label}>{s.label}: {s.title} {s.sub}</li>)}
        </ol>
      </div>
    </section>
  )
}
