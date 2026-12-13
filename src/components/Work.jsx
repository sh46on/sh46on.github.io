import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Btn, SectionHead } from './UI'
import { mocks } from './Mocks'
import { projects } from '../data'

// Each product's name, set the way the product sets it.
const lockups = {
  keqa: <span className="lk lk--keqa"><b>DEALS</b><small>BY KEQA</small></span>,
  dqd: <span className="lk lk--dqd"><b>DQD</b><small>GAMING HUB</small></span>,
  loveland: <span className="lk lk--loveland">Loveland <em>Holidays</em></span>,
}

function Info({ p, i }) {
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
        </div>
        <Btn href={p.url} external variant="brand" cursor="Visit">{`Visit ${p.domain}`}</Btn>
      </div>
    </div>
  )
}

/* Desktop: cards pin and stack on top of each other as you scroll. */
function StackCard({ p, i, total, progress }) {
  const Mock = mocks[p.id]
  const step = 1 / total
  const start = i * step
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - i - 1) * 0.045])
  const dim = useTransform(progress, [start, Math.min(1, start + step)], [0, i === total - 1 ? 0 : 0.45])
  // Local 0 → 1 progress while this card arrives and is then covered.
  const local = useTransform(progress, [start - step, start + step], [0, 1])
  // Arrives tipped forward, settles flat, then leans back as the next card covers it.
  const rotateX = useTransform(progress, [start - step, start, 1], [14, 0, i === total - 1 ? 0 : -9])

  return (
    <div className="stack__slot" style={{ top: `calc(var(--stack-top) + ${i * 22}px)` }}>
      <motion.article className={`pcard pcard--${p.id}`} style={{ scale, rotateX, transformPerspective: 1600 }}>
        <Info p={p} i={i} />
        <div className="pcard__visual"><Mock p={local} /></div>
        <motion.span className="pcard__dim" style={{ opacity: dim }} />
      </motion.article>
    </div>
  )
}

function Stacked() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <div className="stack" ref={ref}>
      {projects.map((p, i) => (
        <StackCard key={p.id} p={p} i={i} total={projects.length} progress={scrollYProgress} />
      ))}
    </div>
  )
}

/* Tablet & phone: one card after another, each unfolding out of the page
   (scrubbed by scroll) while the browser preview inside it drifts. */
function FlowCard({ p, i }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotateX = useTransform(scrollYProgress, [0, 0.32], [32, 0])
  const scale = useTransform(scrollYProgress, [0, 0.32], [0.84, 1])
  const y = useTransform(scrollYProgress, [0, 0.32], [70, 0])
  const opacity = useTransform(scrollYProgress, [0, 0.16], [0.2, 1])
  const Mock = mocks[p.id]
  return (
    <motion.article
      ref={ref}
      className={`pcard pcard--flow pcard--${p.id}`}
      style={{ rotateX, scale, y, opacity, transformPerspective: 1000, originY: 0 }}
    >
      <div className="pcard__visual"><Mock p={scrollYProgress} /></div>
      <Info p={p} i={i} />
    </motion.article>
  )
}

export default function Work({ bp }) {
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
        {bp === 'desktop' ? (
          <Stacked />
        ) : (
          <div className="flow">
            {projects.map((p, i) => <FlowCard key={p.id} p={p} i={i} />)}
          </div>
        )}
      </div>
    </section>
  )
}
