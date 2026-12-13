import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useSpring } from 'framer-motion'
import { Icon } from './Icons'
import { scrollToId } from '../hooks'

export const ease = [0.22, 1, 0.36, 1]
export const easeInOut = [0.76, 0, 0.24, 1]

// 3D tilt toward the mouse. Use on a motion element:
//   const [ref, tilt] = useTilt(8);  <motion.div ref={ref} {...tilt} />
// It also sets --mx / --my (pointer position in %) for glare and glow effects.
export function useTilt(max = 8) {
  const ref = useRef(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 180, damping: 18, mass: 0.5 })
  const rotateY = useSpring(ry, { stiffness: 180, damping: 18, mass: 0.5 })
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * max * 2)
    rx.set((0.5 - py) * max * 2)
    ref.current.style.setProperty('--mx', `${px * 100}%`)
    ref.current.style.setProperty('--my', `${py * 100}%`)
  }
  const onPointerLeave = () => { rx.set(0); ry.set(0) }
  return [ref, { onPointerMove, onPointerLeave, style: { rotateX, rotateY, transformPerspective: 1000 } }]
}

// Pulls its child toward the mouse; inert on touch.
export function Magnetic({ children, strength = 0.3, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 })

  const onMove = (e) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => { x.set(0); y.set(0) }

  return (
    <motion.div ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </motion.div>
  )
}

// Text button with a rolling label and a sliding fill.
// `href` may be a function (resolved at click time) or "#section".
export function Btn({ href, children, variant = 'solid', icon = 'arrow', external, className = '', cursor, size }) {
  const isHash = typeof href === 'string' && href.startsWith('#')
  const onClick = (e) => {
    if (isHash) {
      e.preventDefault()
      scrollToId(href.slice(1))
    } else if (typeof href === 'function') {
      e.preventDefault()
      const url = href()
      if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer')
      else window.location.href = url
    }
  }
  return (
    <Magnetic className="btn-wrap">
      <a
        href={typeof href === 'function' ? '#contact' : href}
        onClick={onClick}
        className={`btn btn--${variant} ${size ? `btn--${size}` : ''} ${className}`}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        data-cursor={cursor}
      >
        <span className="btn__fill" aria-hidden="true" />
        <span className="btn__roll">
          <span data-text={children}>{children}</span>
        </span>
        {icon && (
          <span className="btn__icon">
            <Icon name={icon} size={16} strokeWidth={2} />
          </span>
        )}
      </a>
    </Magnetic>
  )
}

// Words rise out of a mask, one after another.
export function SplitWords({ text, className = '', delay = 0, stagger = 0.05, play, as: Tag = 'span' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const go = play ?? inView
  // Wrap a word in *asterisks* to set it in the mono accent.
  const words = text.split(' ')
  return (
    <Tag ref={ref} className={`split ${className}`} aria-label={text.replaceAll('*', '')}>
      {words.map((w, i) => (
        <span className="split__mask" key={i} aria-hidden="true">
          <motion.span
            className={`split__word ${w.startsWith('*') ? 'em' : ''}`}
            style={{ transformPerspective: 700, originY: 1 }}
            initial={{ y: '110%', rotateX: -75 }}
            animate={go ? { y: '0%', rotateX: 0 } : undefined}
            transition={{ duration: 1, ease, delay: delay + i * stagger }}
          >
            {w.replaceAll('*', '')}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </Tag>
  )
}

export function Reveal({ children, delay = 0, y = 40, className = '', as = 'div' }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </M>
  )
}

export function SectionHead({ index, kicker, title, aside }) {
  return (
    <header className="shead">
      <div className="shead__top">
        <span className="shead__index">{index}</span>
        <motion.span
          className="shead__rule"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease }}
        />
        <span className="shead__kicker">{kicker}</span>
      </div>
      <div className="shead__row">
        <h2 className="shead__title"><SplitWords text={title} stagger={0.06} /></h2>
        {aside && <Reveal className="shead__aside" delay={0.2}>{aside}</Reveal>}
      </div>
    </header>
  )
}

export function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.8, ease, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref}>
      {n}
      <span className="accent">{suffix}</span>
    </span>
  )
}

// Text that "decodes": each letter flickers through random glyphs before it settles.
// The real letter always holds the space, so nothing shifts while it runs.
const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEFX'
const NBSP = String.fromCharCode(160) // non-breaking space
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function Scramble({ text, play = true, delay = 0, speed = 34, className = '' }) {
  const [out, setOut] = useState(() => text.split('').map((ch) => (reducedMotion() ? ch : '')))
  useEffect(() => {
    if (!play || reducedMotion()) return
    let frame = 0
    let id = 0
    const start = setTimeout(() => {
      id = setInterval(() => {
        frame += 1
        let done = true
        setOut(text.split('').map((ch, i) => {
          const settle = 6 + i * 2
          if (ch === ' ' || frame >= settle) return ch
          done = false
          return frame < i * 2 ? '' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
        }))
        if (done) clearInterval(id)
      }, speed)
    }, delay * 1000)
    return () => { clearTimeout(start); clearInterval(id) }
  }, [play, text, delay, speed])
  return (
    <span className={`scramble ${className}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        <span key={i} className="scramble__c" aria-hidden="true">
          <span className="scramble__f">{ch === ' ' ? NBSP : ch}</span>
          <span className={`scramble__r ${out[i] === ch ? 'is-set' : ''}`}>{out[i] === ' ' ? NBSP : out[i]}</span>
        </span>
      ))}
    </span>
  )
}

// A terminal line that types a word, pauses, deletes it and moves on to the next.
export function Typer({ words, play = true }) {
  const [text, setText] = useState(() => (reducedMotion() ? words[0] : ''))
  useEffect(() => {
    if (!play || reducedMotion()) return
    let w = 0
    let i = 0
    let dir = 1
    let id = 0
    const step = () => {
      const word = words[w]
      i += dir
      setText(word.slice(0, i))
      let wait = dir > 0 ? 70 : 32
      if (dir > 0 && i >= word.length) { dir = -1; wait = 1600 }
      else if (dir < 0 && i <= 0) { dir = 1; w = (w + 1) % words.length; wait = 280 }
      id = setTimeout(step, wait)
    }
    id = setTimeout(step, 600)
    return () => clearTimeout(id)
  }, [play, words])
  return <span className="typer">{text}<i className="caret" aria-hidden="true" /></span>
}
