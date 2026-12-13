import { lazy, Suspense, useRef } from 'react'
import {
  motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity,
} from 'framer-motion'
import { Btn, ease, Scramble, Typer } from './UI'
import { Icon, Monogram } from './Icons'
import { marquee, profile } from '../data'
import { srcSet } from '../img'
import { scrollToId } from '../hooks'

// three.js is only fetched once the page is up, in its own chunk.
const HeroScene = lazy(() => import('./HeroScene'))

// Rotating "watch bezel" badge. The ring text is stretched to exactly one
// circumference (textLength), so it always closes into a seamless loop.
const RING_R = 45
const RING_LEN = 2 * Math.PI * RING_R

function Badge() {
  const parts = ['SOFTWARE DEVELOPER', 'KOCHI', 'SINCE 2024']
  return (
    <a
      href="#work"
      className="badge"
      onClick={(e) => { e.preventDefault(); scrollToId('work') }}
      data-cursor="Scroll"
      aria-label="Scroll to selected work"
    >
      <svg viewBox="0 0 120 120" className="badge__svg" aria-hidden="true">
        <defs>
          <path id="badge-circ" d={`M60 60m-${RING_R} 0a${RING_R} ${RING_R} 0 1 1 ${RING_R * 2} 0a${RING_R} ${RING_R} 0 1 1 -${RING_R * 2} 0`} />
        </defs>
        <g className="badge__ring">
          <text>
            <textPath href="#badge-circ" textLength={RING_LEN} lengthAdjust="spacing">
              {parts.map((p) => (
                <tspan key={p}>
                  {p}
                  <tspan className="badge__star">{' // '}</tspan>
                </tspan>
              ))}
            </textPath>
          </text>
        </g>
        <g className="badge__ticks">
          <circle cx="60" cy="60" r="34" />
        </g>
        <circle className="badge__inner" cx="60" cy="60" r="29" />
      </svg>
      <span className="badge__core"><Icon name="arrowDown" size={20} strokeWidth={2} /></span>
    </a>
  )
}

// hh:mm:ss since the page opened, written straight to the DOM (no re-renders).
function Uptime() {
  const ref = useRef(null)
  const last = useRef(-1)
  useAnimationFrame((t) => {
    const s = Math.floor(t / 1000)
    if (s === last.current || !ref.current) return
    last.current = s
    const pad = (n) => String(n).padStart(2, '0')
    ref.current.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
  })
  return <span ref={ref}>00:00:00</span>
}

const tokens = ['<React />', '{ django }', '@angular']
const stackWords = ['react', 'angular', 'django', 'python', 'rest-apis', 'three.js']
const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3]

export default function Hero({ ready, bp }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const k = bp === 'desktop' ? 1 : bp === 'tablet' ? 0.7 : 0.45

  const yCopy = useTransform(scrollYProgress, [0, 1], [0, 120 * k])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 160 * k])
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -220 * k])
  const cardTurn = useTransform(scrollYProgress, [0, 1], [0, -18])

  // Card tilt: follows the mouse on desktop, sways on its own on touch screens.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 70, damping: 16 })
  const smy = useSpring(my, { stiffness: 70, damping: 16 })
  const tiltX = useTransform(smy, [-0.5, 0.5], [14, -14])
  const tiltYBase = useTransform(smx, [-0.5, 0.5], [-18, 18])
  const tiltY = useTransform([tiltYBase, cardTurn], ([a, b]) => a + b)
  const sheenX = useTransform(smx, [-0.5, 0.5], ['0%', '100%'])
  const sheenY = useTransform(smy, [-0.5, 0.5], ['0%', '100%'])
  const desktop = bp === 'desktop'

  const onMove = (e) => {
    if (!desktop || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => { if (desktop) { mx.set(0); my.set(0) } }

  useAnimationFrame((t) => {
    if (desktop || !inView) return
    mx.set(Math.sin(t / 2200) * 0.38)
    my.set(Math.cos(t / 2900) * 0.3)
  })

  const rise = (delay) => ({
    initial: { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease, delay },
  })

  const intro = (
    <>
      <motion.p className="eyebrow" {...rise(0.1)}>
        <span className="pulse" />
        <span>{profile.role}</span>
        <span className="eyebrow__at">@ {profile.company}</span>
      </motion.p>

      <h1 className="hero__name" aria-label={profile.full}>
        <span className="hero__line"><Scramble text={profile.first} play={ready} delay={0.15} /></span>
        <span className="hero__line hero__line--2">
          <motion.span
            className="hero__k"
            aria-hidden="true"
            initial={{ opacity: 0, x: -24 }}
            animate={ready ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.9, ease, delay: 0.5 }}
          >
            K.
          </motion.span>
          <Scramble text={profile.last} play={ready} delay={0.35} />
        </span>
      </h1>

      <motion.p className="hero__type" {...rise(0.65)}>
        <span className="hero__prompt">~/sharon</span>
        <span className="hero__dollar">$</span>
        <span className="hero__cmd">build --with</span>
        <Typer words={stackWords} play={ready} />
      </motion.p>
    </>
  )

  const details = (
    <>
      <motion.p className="hero__lede" {...rise(0.8)}>
        I build web products that feel quick and considered — React and Angular up front,
        Python and Django underneath. Engineering at Quest Innovative Solutions in Kochi
        since <b>{profile.since}</b>.
      </motion.p>

      <motion.div className="hero__ctas" {...rise(0.92)}>
        <Btn href="#work" cursor="View">Selected work</Btn>
        <Btn href="#contact" variant="ghost" icon="send">Get in touch</Btn>
      </motion.div>

      <motion.dl
        className="hero__meta"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.1 }}
      >
        <div><dt>Based in</dt><dd>{profile.location}</dd></div>
        <div><dt>Currently</dt><dd>Software Developer</dd></div>
        <div><dt>Stack</dt><dd>React · Django</dd></div>
      </motion.dl>
    </>
  )

  const stage = (
    <div className="hero__stage">
      <motion.div className="hero__scene" style={{ y: sceneY }}>
        <span className="hero__glow" aria-hidden="true" />
        {ready && (
          <Suspense fallback={null}>
            <HeroScene progress={scrollYProgress} bp={bp} />
          </Suspense>
        )}
      </motion.div>

      <motion.div
        className="hud"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.2 }}
      >
        <span className="hud__tl"><b><i className="pulse" />SYS.ONLINE</b><small>UPTIME <Uptime /></small></span>
        <span className="hud__tr"><b>LAT 09.93°N</b><small>LON 76.26°E</small></span>
      </motion.div>

      <motion.div
        className="idcard-wrap"
        style={{ y: cardY, transformPerspective: 1200 }}
        initial={{ opacity: 0, rotateX: 50, scale: 0.85 }}
        animate={ready ? { opacity: 1, rotateX: 0, scale: 1 } : undefined}
        transition={{ duration: 1.4, ease, delay: 0.45 }}
      >
        <motion.div className="idcard" style={{ rotateX: tiltX, rotateY: tiltY, '--hx': sheenX, '--hy': sheenY }}>
          <div className="idcard__body">
            <img
              src="/img/forest.webp"
              srcSet={srcSet('/img/forest.webp')}
              sizes="(max-width: 639px) 60vw, (max-width: 1023px) 40vw, 24vw"
              decoding="async"
              alt="Sharon K Varghese, Software Developer in Kochi"
              fetchPriority="high"
            />
            <span className="idcard__scan" aria-hidden="true" />
            <span className="idcard__sheen" aria-hidden="true" />
            <div className="idcard__top">
              <Monogram size={28} />
              <span>ID · SH46ON</span>
            </div>
            <div className="idcard__meta">
              <small>Software Developer</small>
              <b>Sharon K Varghese</b>
              <span className="idcard__row">
                <span>KOCHI · IN</span>
                <span className="idcard__code" aria-hidden="true">
                  {bars.map((w, i) => <i key={i} style={{ width: w * 2 }} />)}
                </span>
              </span>
            </div>
          </div>
          {tokens.map((c, i) => (
            <span key={c} className={`token token--${i}`} aria-hidden="true">
              <i />{c}
            </span>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        className="hero__badge"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={ready ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 1, ease, delay: 1.2 }}
      >
        <Badge />
      </motion.div>
    </div>
  )

  return (
    <section id="home" className="hero" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="hero__floor" aria-hidden="true"><span /></div>
      <div className="container hero__grid">
        {bp === 'mobile' ? (
          <>
            <motion.div className="hero__copy" style={{ y: yCopy, opacity: fade }}>{intro}</motion.div>
            {stage}
            <div className="hero__copy hero__copy--details">{details}</div>
          </>
        ) : (
          <>
            <motion.div className="hero__copy" style={{ y: yCopy, opacity: fade }}>
              {intro}
              {details}
            </motion.div>
            {stage}
          </>
        )}
      </div>
    </section>
  )
}

/* ---------- Scroll-velocity marquee ---------- */
const wrap = (min, max, v) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

function MarqueeRow({ items, base = -2, className }) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useVelocity(scrollY)
  const smooth = useSpring(vel, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false })
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`)
  const dir = useRef(1)
  const row = useRef(null)
  // Only run the per-frame loop while the row is on screen.
  const visible = useInView(row, { margin: '100px 0px' })

  useAnimationFrame((_, delta) => {
    if (!visible) return
    let move = dir.current * base * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * f
    baseX.set(baseX.get() + move)
  })

  return (
    <div className={`marquee ${className}`} ref={row}>
      <motion.div className="marquee__track" style={{ x }}>
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="marquee__set" aria-hidden={k > 0}>
            {items.map((t) => (
              <span key={t} className="marquee__item">
                {t}
                <span className="marquee__sep" aria-hidden="true">/</span>
              </span>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  )
}

export function Marquee() {
  return (
    <div className="marquees" aria-label="Technologies I work with">
      <MarqueeRow items={marquee} base={-1.6} className="marquee--a" />
      <MarqueeRow items={[...marquee].reverse()} base={1.6} className="marquee--b" />
    </div>
  )
}
