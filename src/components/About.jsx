import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Counter, ease, Reveal, SectionHead, useTilt } from './UI'
import { stats } from '../data'
import { srcSet } from '../img'

const story =
  'I started out servicing fire-alarm panels in Abu Dhabi — systems people trust with their lives, so they can never fail quietly. Today I write software with the same mindset: interfaces that feel effortless, APIs that stay honest, and queries that come back in milliseconds instead of seconds.'

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const y = useTransform(progress, range, [6, 0])
  return (
    <motion.span className="story__word" style={{ opacity, y }}>
      {children}
    </motion.span>
  )
}

// A small unit chart: one square per item, filled ones pop in one by one.
function Dots({ total, filled }) {
  return (
    <div className="dots" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <motion.i
          key={i}
          className={i < filled ? 'on' : ''}
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 + i * 0.035 }}
        />
      ))}
    </div>
  )
}

function Stat({ s, i }) {
  const [tiltRef, tilt] = useTilt(9)
  return (
    <motion.div
      ref={tiltRef}
      className="stat brackets"
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={tilt.style}
      initial={{ opacity: 0, y: 60, rotateX: -55 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, ease, delay: i * 0.08 }}
    >
      <div className="stat__head">
        <span className="stat__num">{String(i + 1).padStart(2, '0')}</span>
        <span className="stat__tag">{s.tag}</span>
      </div>
      <div className="stat__value">
        <b><Counter to={s.value} /></b>
        <span className="stat__suffix">{s.suffix}</span>
      </div>
      <div className="stat__foot">
        <Dots total={s.dots[0]} filled={s.dots[1]} />
        <p className="stat__label">{s.label}</p>
      </div>
    </motion.div>
  )
}

function ScrollStory() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = story.split(' ')
  return (
    <p className="story" ref={ref}>
      {words.map((w, i) => {
        const start = i / words.length
        return (
          <Word key={i} progress={scrollYProgress} range={[start, start + 1 / words.length]}>
            {w}
          </Word>
        )
      })}
    </p>
  )
}

export default function About({ bp }) {
  const frameRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'end start'] })
  const clip = useTransform(
    scrollYProgress,
    [0, 0.45],
    ['inset(22% 18% 22% 18% round 28px)', 'inset(0% 0% 0% 0% round 28px)'],
  )
  const scale = useTransform(scrollYProgress, [0, 1], [1.35, 1])
  const tagY = useTransform(scrollYProgress, [0, 1], [80, -80])
  const turn = useTransform(scrollYProgress, [0, 0.5, 1], [-14, 0, 10])
  const [tiltRef, tilt] = useTilt(10)

  return (
    <section id="about" className="section about">
      <div className="container">
        <SectionHead index="03" kicker="About" title="Developer by trade, *craftsman* by habit." />

        <div className="about__grid">
          <div className="about__text">
            <ScrollStory />
            <Reveal className="about__body" delay={0.1}>
              <p>
                I'm Sharon K Varghese, a Full-Stack Developer in Kochi. From March 2024 to
                December 2025 I worked at Quest Innovative Solutions, first as an intern and then
                as a Software Engineer Trainee. I built REST APIs with Django REST Framework,
                interfaces with React and Angular, and the databases behind them. Online I go by{' '}
                <b>sh46on</b> — the SV mark around this site is mine.
              </p>
              <p>
                My background in industrial electrical engineering still shapes how I build:
                understand the whole system, sweat the small connections, and leave it more
                reliable than I found it.
              </p>
            </Reveal>
          </div>

          <div className="about__media" ref={frameRef}>
            <motion.div
              ref={tiltRef}
              className="about__tilt"
              onPointerMove={tilt.onPointerMove}
              onPointerLeave={tilt.onPointerLeave}
              style={{ ...tilt.style, rotateY: bp === 'desktop' ? tilt.style.rotateY : turn }}
            >
            <motion.div className="about__frame" style={{ clipPath: clip }}>
              <motion.img src="/img/studio.webp" srcSet={srcSet('/img/studio.webp')} sizes="(max-width: 639px) 92vw, 32vw" alt="Sharon K Varghese — studio portrait" loading="lazy" decoding="async" style={{ scale }} />
            </motion.div>
            {bp !== 'mobile' && (
              <motion.div className="about__tag" style={{ y: tagY }}>
                <span className="about__city">Kochi</span>
                <small>9.93° N, 76.26° E</small>
              </motion.div>
            )}
            </motion.div>
          </div>
        </div>

        <div className="stats">
          {stats.map((s, i) => <Stat key={s.label} s={s} i={i} />)}
        </div>
      </div>
    </section>
  )
}
