import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity,
} from 'framer-motion'
import { Btn, ease, easeInOut, Scramble, Typer } from './UI'
import { Icon, Monogram } from './Icons'
import { marquee, profile } from '../data'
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

const stackWords = ['react', 'angular', 'django', 'python', 'rest-apis', 'three.js']
const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3]

// The stack, circling the portrait on a tilted ellipse. Each chip is moved with
// one transform per frame and swaps z-index as it passes behind or in front.
const chips = ['<React />', '{ django }', '@angular', 'python', 'SELECT *']
// radii, as a share of the stage's width (tighter on phones so chips stay on screen)
const radii = (w) => (w < 500 ? [0.385, 0.1] : [0.47, 0.105])
const LEAN = (-7 * Math.PI) / 180

function Orbit({ stage, progress, active, ready }) {
  const els = useRef([])
  const width = useRef(0)
  const angle = useRef(0.6)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = stage.current
    const ro = new ResizeObserver(() => { width.current = el.clientWidth })
    ro.observe(el)
    return () => ro.disconnect()
  }, [stage])

  useAnimationFrame((_, dt) => {
    const w = width.current
    if (!active || !w) return
    const p = progress.get()
    const [rx, ry] = radii(w)
    if (!reduce) angle.current += (Math.min(dt, 50) / 1000) * 0.28
    els.current.forEach((el, i) => {
      if (!el) return
      const a = angle.current + p * 2.6 + (i / chips.length) * Math.PI * 2
      const ex = Math.cos(a) * rx * w
      const ey = Math.sin(a) * ry * w
      const x = ex * Math.cos(LEAN) - ey * Math.sin(LEAN)
      const y = ex * Math.sin(LEAN) + ey * Math.cos(LEAN) - p * 70
      const near = (Math.sin(a) + 1) / 2
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.74 + near * 0.3).toFixed(3)})`
      el.style.opacity = (0.4 + near * 0.6).toFixed(2)
      const z = near > 0.5 ? '4' : '1'
      if (el.style.zIndex !== z) el.style.zIndex = z
    })
  })

  const draw = (delay) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: ready ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { duration: 1.6, ease, delay },
  })

  return (
    <>
      <svg className="orbit orbit--back" viewBox="0 0 940 210" aria-hidden="true">
        <motion.path d="M935 105A465 100 0 0 0 5 105" {...draw(0.9)} />
      </svg>
      <svg className="orbit orbit--front" viewBox="0 0 940 210" aria-hidden="true">
        <motion.path d="M5 105A465 100 0 0 0 935 105" {...draw(1.2)} />
      </svg>
      {chips.map((c, i) => (
        <span key={c} ref={(el) => { els.current[i] = el }} className={`chip ${ready ? 'is-on' : ''}`} aria-hidden="true">
          <i />{c}
        </span>
      ))}
    </>
  )
}

export default function Hero({ ready, bp }) {
  const ref = useRef(null)
  const stageRef = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const k = bp === 'desktop' ? 1 : bp === 'tablet' ? 0.7 : 0.45
  const desktop = bp === 'desktop'
  // The portrait is only revealed once its photo is decoded, so the red echo
  // behind it never shows up on its own on a slow connection.
  const [photo, setPhoto] = useState(false)
  const reveal = ready && photo

  const yCopy = useTransform(scrollYProgress, [0, 1], [0, 120 * k])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 160 * k])
  const manY = useTransform(scrollYProgress, [0, 1], [0, 70 * k])

  // Depth toward the mouse: the portrait leans one way, its red echo the other.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 70, damping: 16 })
  const smy = useSpring(my, { stiffness: 70, damping: 16 })
  const manX = useTransform(smx, [-0.5, 0.5], [14, -14])
  const manLift = useTransform(smy, [-0.5, 0.5], [8, -8])
  const echoX = useTransform(smx, [-0.5, 0.5], [-34, 6])
  const echoY = useTransform(smy, [-0.5, 0.5], [-10, 14])

  const onMove = (e) => {
    if (!desktop || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => { if (desktop) { mx.set(0); my.set(0) } }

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
    <div className="hero__stage" ref={stageRef}>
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

      <Orbit stage={stageRef} progress={scrollYProgress} active={inView} ready={ready} />

      <motion.div className="portrait" style={{ y: manY }}>
        <motion.div
          className="portrait__reveal"
          initial={{ clipPath: 'inset(100% -10% 0% -10%)' }}
          animate={reveal ? { clipPath: 'inset(0% -10% 0% -10%)' } : undefined}
          transition={{ duration: 1.5, ease: easeInOut, delay: 0.15 }}
        >
          <motion.span className="portrait__echo" style={{ x: echoX, y: echoY }} aria-hidden="true" />
          <motion.img
            className="portrait__img"
            style={{ x: manX, y: manLift }}
            src="/img/hero-cut.webp"
            srcSet="/img/hero-cut-560.webp 560w, /img/hero-cut.webp 962w"
            sizes="(max-width: 639px) 104vw, (max-width: 1023px) 560px, 42vw"
            width="962"
            height="1030"
            onLoad={(e) => { const done = () => setPhoto(true); e.currentTarget.decode().then(done, done) }}
            onError={() => setPhoto(true)}
            fetchPriority="high"
            alt="Sharon K Varghese, Software Developer in Kochi"
          />
        </motion.div>
        {/* the bright line that "prints" the portrait, once */}
        <motion.span
          className="portrait__line"
          aria-hidden="true"
          initial={{ y: '100%', opacity: 0 }}
          animate={reveal ? { y: '0%', opacity: [0, 1, 1, 0] } : undefined}
          transition={{ duration: 1.5, ease: easeInOut, delay: 0.15, opacity: { duration: 1.5, times: [0, 0.08, 0.85, 1], delay: 0.15 } }}
        />
      </motion.div>

      <motion.div className="plate" {...rise(1.3)}>
        <Monogram size={30} />
        <span className="plate__text"><b>ID · SH46ON</b><small>KOCHI · IN</small></span>
        <span className="plate__code" aria-hidden="true">
          {bars.map((w, i) => <i key={i} style={{ width: w }} />)}
        </span>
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
