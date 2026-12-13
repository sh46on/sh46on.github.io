import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion'
import { SplitWords } from './UI'
import { Icon } from './Icons'
import { gallery } from '../data'
import { srcSet } from '../img'

/*
  Photos as real prints. On a desktop they are dealt out across a light table:
  hover one to develop its colour, drag it anywhere, or gather and deal again.
  On touch screens they sit in a pile you flick through with a thumb.
  Only transforms move, so nothing here lays out or repaints while it animates.
*/

const no = (i) => String(i + 1).padStart(2, '0')

function Print({ f, i, sizes }) {
  return (
    <figure className="print">
      {f.tape && <span className="print__tape" aria-hidden="true" />}
      <div className="print__img" style={{ aspectRatio: f.ratio }}>
        <img
          src={f.src}
          srcSet={srcSet(f.src)}
          sizes={sizes}
          alt={`Sharon Varghese — ${f.caption}`}
          style={{ objectPosition: f.pos }}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
      <figcaption><span>{no(i)}</span>{f.caption}</figcaption>
    </figure>
  )
}

function Intro({ children }) {
  return (
    <div className="gallery__intro">
      <span className="shead__index">✦</span>
      <SplitWords as="h2" className="gallery__title" text="Away from the *keyboard*" />
      <p>A few frames from outside the editor. Good software comes from rested people.</p>
      {children}
    </div>
  )
}

/* ---------- Desktop: light table ---------- */
function TablePrint({ f, i, area, open, topRef }) {
  const [z, setZ] = useState(i + 1)
  const { l, t, w, r } = f.at
  // Where the pile sits, relative to this print's own place on the table.
  const pile = { x: `${(50 - l - w / 2) * 0.9}vw`, y: `${(34 - t) * 0.45}vw`, rotate: r * -4, scale: 0.8, opacity: 0 }
  return (
    <motion.div
      className="table__spot"
      style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, zIndex: z }}
      initial={pile}
      animate={open ? { x: '0vw', y: '0vw', rotate: r, scale: 1, opacity: 1 } : pile}
      transition={{ type: 'spring', stiffness: 70, damping: 15, mass: 0.9, delay: open ? i * 0.07 : (gallery.length - i) * 0.025, opacity: { duration: 0.3, delay: open ? i * 0.07 : 0.25 } }}
    >
      <motion.div
        className="table__drag"
        drag
        dragConstraints={area}
        dragElastic={0.12}
        dragTransition={{ power: 0.18, timeConstant: 160 }}
        whileHover={{ scale: 1.09, rotate: -r }}
        whileDrag={{ scale: 1.12 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        onPointerDown={() => { topRef.current += 1; setZ(topRef.current) }}
        data-cursor="Drag"
      >
        <Print f={f} i={i} sizes={`${Math.round(w * 1.1)}vw`} />
      </motion.div>
    </motion.div>
  )
}

function Table() {
  const area = useRef(null)
  const topRef = useRef(gallery.length + 1)
  const seen = useInView(area, { once: true, margin: '0px 0px -25% 0px' })
  const [gathered, setGathered] = useState(false)
  const [round, setRound] = useState(0)

  // Gather the prints, then put fresh ones back in their places.
  useEffect(() => {
    if (!gathered) return
    const id = setTimeout(() => { setRound((r) => r + 1); setGathered(false) }, 750)
    return () => clearTimeout(id)
  }, [gathered])

  return (
    <section className="gallery gallery--table" aria-label="Photos">
      <div className="container">
        <div className="table" ref={area}>
          <Intro>
            <button type="button" className="table__deal" onClick={() => setGathered(true)} disabled={gathered}>
              <Icon name="layers" size={16} /> Deal again
            </button>
          </Intro>
          {gallery.map((f, i) => <TablePrint key={`${f.src}-${round}`} f={f} i={i} area={area} open={seen && !gathered} topRef={topRef} />)}
        </div>
      </div>
    </section>
  )
}

/* ---------- Touch: a pile to flick through ---------- */
const lean = [0, -5, 4, -2.5, 6, -4, 3, -6]

function PilePrint({ f, i, depth, onThrow, register }) {
  const x = useMotionValue(0)
  const turn = useTransform(x, [-260, 260], [-16, 16])
  const front = depth === 0

  const fly = (dir) => {
    animate(x, dir * window.innerWidth * 1.15, { duration: 0.32, ease: [0.4, 0, 0.7, 0.4] }).then(() => {
      onThrow()
      x.set(0)
    })
  }
  useEffect(() => { if (front) register(fly) })

  return (
    <motion.div
      className={`pile__card ${front ? 'is-front' : ''}`}
      style={{ x, rotate: turn, zIndex: gallery.length - depth }}
      drag={front ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 420) fly(Math.sign(info.offset.x || info.velocity.x))
      }}
    >
      <motion.div
        initial={false}
        animate={{ rotate: front ? 0 : lean[i % lean.length], y: Math.min(depth, 3) * -9, scale: 1 - Math.min(depth, 3) * 0.035, opacity: depth > 3 ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22 }}
      >
        <Print f={{ ...f, ratio: '4 / 5' }} i={i} sizes="(max-width: 639px) 76vw, 420px" />
      </motion.div>
    </motion.div>
  )
}

function Pile() {
  const n = gallery.length
  const [at, setAt] = useState(0)
  const throwTop = useRef(null)
  const busy = useRef(false)
  const toss = (dir) => {
    if (busy.current) return
    busy.current = true
    throwTop.current?.(dir)
  }
  return (
    <section className="gallery gallery--pile" aria-label="Photos">
      <div className="container">
        <Intro />
        <div className="pile">
          {gallery.map((f, i) => (
            <PilePrint
              key={f.src}
              f={f}
              i={i}
              depth={(i - at + n) % n}
              register={(fly) => { throwTop.current = fly }}
              onThrow={() => { busy.current = false; setAt((a) => (a + 1) % n) }}
            />
          ))}
        </div>
        <div className="pile__bar">
          <span className="pile__count" aria-live="polite"><b>{no(at)}</b> / {no(n - 1)}</span>
          <span className="pile__hint" aria-hidden="true">← flick the photo →</span>
          <button type="button" className="railnav__arrow" onClick={() => toss(1)} aria-label="Next photo"><Icon name="arrow" size={18} /></button>
        </div>
      </div>
    </section>
  )
}

export default function Gallery({ bp }) {
  return bp === 'desktop' ? <Table /> : <Pile />
}
