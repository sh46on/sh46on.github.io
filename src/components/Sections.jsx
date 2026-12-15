import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { Btn, ease, Reveal, SectionHead, SplitWords, useTilt } from './UI'
import { Icon } from './Icons'
import { certifications, earlier, education, experience, links, nav, profile, projects, skills } from '../data'
import { scrollToId, useClock, useDialog } from '../hooks'

/* ---------- Journey ---------- */
export function Journey({ bp }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  const line = useSpring(scrollYProgress, { stiffness: 100, damping: 26 })

  return (
    <section id="journey" className="section journey">
      <div className="container">
        <SectionHead index="04" kicker="Journey" title="From fire panels to *frontends*." />
        <div className="journey__grid">
          {bp === 'desktop' && (
            <aside className="journey__aside">
              <div className="journey__sticky">
                <p className="journey__quote">
                  <span className="journey__cm">/**</span>
                  Every system I&apos;ve worked on — electrical or digital — taught me the same thing:{' '}
                  <mark>reliability is a feature.</mark>
                  <span className="journey__cm">*/</span>
                </p>
                <div className="journey__now">
                  <span className="pulse" />
                  <span>{profile.role} · {profile.experience}</span>
                </div>
              </div>
            </aside>
          )}
          <ol className="timeline" ref={ref}>
            <span className="timeline__rail" aria-hidden="true">
              <motion.span className="timeline__fill" style={{ scaleY: line }} />
            </span>
            {experience.map((e, i) => (
              <motion.li
                key={e.role + e.when}
                className={`tl ${i === 0 ? 'tl--now' : ''}`}
                style={{ transformPerspective: 1100, originX: 0 }}
                initial={{ opacity: 0, x: 40, rotateY: -32 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                transition={{ duration: 1, ease, delay: 0.05 }}
              >
                <span className="tl__dot" aria-hidden="true" />
                <div className="tl__when">
                  {e.when}
                  {e.current && <span className="tl__badge">Current</span>}
                </div>
                <h3 className="tl__role">{e.role}</h3>
                <p className="tl__org">{e.org} <span>· {e.place}</span></p>
                <ul className="tl__pts">
                  {e.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
                {i === 0 && <span className="tl__ghost" aria-hidden="true">{e.current ? 'NOW' : e.when.slice(-4)}</span>}
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- Toolkit ---------- */
const fileName = (title) => `${title.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}.ts`

function Tile({ s, i }) {
  // 3D tilt + a glow that follows the pointer (set as CSS variables, no re-render per move).
  const [tiltRef, tilt] = useTilt(s.span === 'wide' ? 5 : 8)
  return (
    <motion.div
      ref={tiltRef}
      className={`tile brackets ${s.span === 'wide' ? 'tile--wide' : ''}`}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={{ ...tilt.style, '--mx': '50%', '--my': '50%' }}
      initial={{ opacity: 0, y: 50, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay: (i % 3) * 0.08 }}
    >
      <div className="tile__head">
        <span className="tile__file">{fileName(s.title)}</span>
        <span className="tile__num">{String(i + 1).padStart(2, '0')}</span>
      </div>
      <h3 className="tile__title">{s.title}</h3>
      <p className="tile__note">{'// '}{s.note}</p>
      <ul className="tile__chips">
        {s.items.map((it, k) => (
          <motion.li
            key={it}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease, delay: 0.25 + k * 0.04 }}
          >
            {it}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  )
}

// Phones: each tile turns to face you as it passes the middle of the deck.
function DeckTile({ s, i, deck }) {
  const ref = useRef(null)
  const { scrollXProgress } = useScroll({ container: deck, target: ref, axis: 'x', offset: ['start end', 'end start'] })
  const rotateY = useTransform(scrollXProgress, [0, 0.5, 1], [-28, 0, 28])
  const scale = useTransform(scrollXProgress, [0, 0.5, 1], [0.88, 1, 0.88])
  return (
    <motion.div ref={ref} className="deck__slot" style={{ rotateY, scale, transformPerspective: 900 }}>
      <Tile s={s} i={i} />
    </motion.div>
  )
}

function SkillDeck() {
  const deck = useRef(null)
  const { scrollXProgress } = useScroll({ container: deck })
  const [idx, setIdx] = useState(0)
  useMotionValueEvent(scrollXProgress, 'change', (v) => {
    const next = Math.round(v * (skills.length - 1))
    setIdx((cur) => (cur === next ? cur : next))
  })
  return (
    <>
      <div className="bento bento--deck" ref={deck}>
        {skills.map((s, i) => <DeckTile key={s.title} s={s} i={i} deck={deck} />)}
      </div>
      <div className="swipe__dots" aria-hidden="true">
        {skills.map((s, i) => (
          <span key={s.title} className={i === idx ? 'on' : ''}>{i === idx ? fileName(s.title) : ''}</span>
        ))}
      </div>
    </>
  )
}

export function Toolkit({ bp }) {
  return (
    <section id="skills" className="section toolkit">
      <div className="container">
        <SectionHead
          index="05"
          kicker="Toolkit"
          title="Tools I reach for, *daily*."
          aside={<p>Full-stack by training, frontend by obsession. Languages: Malayalam, English and Hindi.</p>}
        />
        {bp === 'mobile' ? (
          <SkillDeck />
        ) : (
          <div className="bento">
            {skills.map((s, i) => <Tile key={s.title} s={s} i={i} />)}
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------- Earlier builds ---------- */
export function Earlier({ bp }) {
  const [open, setOpen] = useState(bp === 'desktop' ? -1 : 0)
  return (
    <section className="section earlier">
      <div className="container">
        <SectionHead index="06" kicker="Earlier builds" title="Where the *reps* came from." />
        <ul className="rows" onPointerLeave={() => bp === 'desktop' && setOpen(-1)}>
          {earlier.map((p, i) => {
            const isOpen = open === i
            return (
              <Reveal as="li" key={p.name} className={`row ${isOpen ? 'is-open' : ''}`} delay={i * 0.05} y={24}>
                <button
                  className="row__btn"
                  onPointerEnter={() => bp === 'desktop' && setOpen(i)}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                >
                  <span className="row__fill" aria-hidden="true" />
                  <span className="row__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="row__name">{p.name}</span>
                  <span className="row__tags">{p.tags.join(' · ')}</span>
                  <span className="row__plus" aria-hidden="true"><Icon name="arrow" size={18} /></span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="row__body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease }}
                    >
                      <p>
                        {p.desc}
                        {p.repo && (
                          <a className="row__link" href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub`}>
                            View on GitHub ↗
                          </a>
                        )}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Learning ---------- */
// Full-screen preview of a certificate image.
function CertPreview({ cert, onClose }) {
  const box = useRef(null)
  useDialog(box, !!cert, onClose)

  return (
    <AnimatePresence>
      {cert && (
        <motion.div
          ref={box}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${cert.title} certificate`}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.figure
            className="lightbox__fig"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.55, ease }}
          >
            <img src={cert.image} alt={`${cert.title} certificate issued to Sharon K Varghese by ${cert.by}`} />
            <figcaption>
              <b>{cert.title}</b>
              <small>{cert.by} · {cert.when}</small>
            </figcaption>
            <button className="lightbox__close" onClick={onClose} aria-label="Close preview" autoFocus>
              <Icon name="close" size={18} strokeWidth={2} />
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Issuer initials for the seal: "IBM · Cognitive Class" → IBM, "DeepLearning.AI" → DL.
function initials(by) {
  const first = by.split('·')[0].trim()
  const word = first.split(' ')[0]
  if (/^[A-Z]{2,4}$/.test(word)) return word
  return (first.match(/[A-Z]/g) || [first[0]]).slice(0, 2).join('')
}

// A short, stable "commit hash" for each education entry.
function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

function Cert({ c, i, children }) {
  const [tiltRef, tilt] = useTilt(6)
  return (
    <motion.div
      ref={tiltRef}
      className={`cert brackets ${c.verify ? 'cert--link' : ''}`}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={tilt.style}
      initial={{ opacity: 0, y: 30, rotateX: -40 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay: (i % 2) * 0.08 }}
    >
      {children}
    </motion.div>
  )
}

export function Learning() {
  const [preview, setPreview] = useState(null)
  const opener = useRef(null)
  // Return keyboard focus to the arrow that opened the preview.
  const close = useCallback(() => {
    setPreview(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }, [])

  return (
    <section className="section learning">
      <div className="container">
        <SectionHead index="07" kicker="Always learning" title="Certificates & *education*." />
        <div className="learning__grid">
          <div className="certs">
            {certifications.map((c, i) => (
              <Cert key={c.title} c={c} i={i}>
                {/* Invisible full-card link, so the whole box opens the verification page. */}
                {c.verify && (
                  <a
                    className="cert__link"
                    href={c.verify}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Verify"
                    aria-label={`${c.title}, ${c.by}, ${c.when} — open the certificate on the issuer's site`}
                  />
                )}
                <span className="cert__seal" aria-hidden="true">{initials(c.by)}</span>
                <div className="cert__text">
                  <b>{c.title}</b>
                  <small>{c.by}</small>
                  <span className={`cert__state ${c.verify ? 'is-verified' : ''}`}>
                    {c.verify ? 'verifiable ↗' : 'issued'}
                  </span>
                </div>
                <span className="cert__when">{c.when}</span>
                {c.image && (
                  <button
                    className="cert__peek"
                    onClick={(e) => { opener.current = e.currentTarget; setPreview(c) }}
                    data-cursor="View"
                    aria-label={`View the ${c.title} certificate`}
                  >
                    <Icon name="arrow" size={14} strokeWidth={2.2} />
                  </button>
                )}
              </Cert>
            ))}
          </div>

          <Reveal className="edu">
            <div className="edu__bar" aria-hidden="true">
              <span className="edu__dots"><i /><i /><i /></span>
              <span>~/education — git log</span>
            </div>
            <ol className="edu__list">
              {education.map((e, i) => (
                <motion.li
                  key={e.title}
                  className="edu__item"
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.12 }}
                >
                  <div className="edu__head">
                    <span className="edu__hash">commit {hash(e.title)}</span>
                    <span className="edu__when">{e.when}</span>
                  </div>
                  <h3>{e.title}</h3>
                  <p>{e.where}</p>
                  {e.note && <span className="edu__note">score <b>{e.note}</b></span>}
                </motion.li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
      <CertPreview cert={preview} onClose={close} />
    </section>
  )
}

/* ---------- Contact ---------- */
const socials = [
  { label: 'Email', icon: 'mail', href: links.email, hint: 'Write to me' },
  { label: 'WhatsApp', icon: 'whatsapp', href: links.whatsapp, hint: 'Quick chat' },
  { label: 'Call', icon: 'phone', href: links.phone, hint: 'Ring me' },
  { label: 'LinkedIn', icon: 'linkedin', href: links.linkedin, hint: 'Connect' },
  { label: 'GitHub', icon: 'github', href: links.github, hint: 'See code' },
  { label: 'Instagram', icon: 'instagram', href: links.instagram, hint: 'Personal' },
  { label: 'Instagram', icon: 'instagram', href: links.instagramOfficial, hint: 'Official' },
  { label: 'Facebook', icon: 'facebook', href: links.facebook, hint: 'Say hi' },
]

// Opens a link that may be a function (assembled at click time) or a plain URL.
function openLink(href) {
  const url = typeof href === 'function' ? href() : href
  if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer')
  else window.location.href = url
}

function Social({ s, i }) {
  const open = (e) => {
    if (typeof s.href !== 'function') return
    e.preventDefault()
    openLink(s.href)
  }
  const ext = typeof s.href === 'string'
  return (
    <motion.a
      className="social"
      href={ext ? s.href : '#contact'}
      onClick={open}
      target={ext ? '_blank' : undefined}
      rel={ext ? 'noopener noreferrer' : undefined}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease, delay: i * 0.05 }}
      data-cursor="Open"
      aria-label={`${s.label} — ${s.hint}`}
    >
      <span className="social__icon"><Icon name={s.icon} size={22} /></span>
      <span className="social__text">
        <b>{s.label}</b>
        <small>{s.hint}</small>
      </span>
      <span className="social__arrow"><Icon name="arrow" size={18} /></span>
    </motion.a>
  )
}

// Desktop: the panel grows into place over a turning 3D globe.
function Globe({ progress }) {
  const tilt = useTransform(progress, [0, 1], [50, 18])
  return (
    <div className="globe" aria-hidden="true">
      <motion.div className="globe__tilt" style={{ rotateX: tilt }}>
        <div className="globe__spin">
          {Array.from({ length: 9 }, (_, i) => <i key={`m${i}`} className="globe__ring" style={{ '--a': `${i * 20}deg` }} />)}
          {[-60, -30, 0, 30, 60].map((lat) => <b key={`l${lat}`} className="globe__lat" style={{ '--lat': lat }} />)}
        </div>
      </motion.div>
    </div>
  )
}

// Phones & tablets: the same globe as one flat drawing. A dozen 3D layers spinning
// under a section that also rescales on every scroll tick is what made this area
// flicker on mobile GPUs, so here nothing behind the content moves.
function FlatGlobe() {
  return (
    <svg className="globe globe--flat" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="99" />
      {[86, 64, 34].map((rx) => <ellipse key={rx} cx="100" cy="100" rx={rx} ry="99" />)}
      <path d="M100 1v198" />
      {[[34, 74], [66, 94], [100, 99], [134, 94], [166, 74]].map(([y, rx]) => (
        <ellipse key={y} className="globe__dash" cx="100" cy={y} rx={rx} ry={rx * 0.16} />
      ))}
    </svg>
  )
}

function ContactBody() {
  return (
    <div className="container">
      <div className="contact__top">
        <span className="shead__index">08</span>
        <span>Contact</span>
      </div>
      <h2 className="contact__title">
        <SplitWords text="Have an idea?" />
        <SplitWords text="Let's make it *real*." delay={0.15} />
      </h2>
      <div className="contact__cta">
        <Btn href={links.email} variant="accent" size="lg" icon="mail" cursor="Write">Say hello</Btn>
        <p>Open to freelance builds and interesting collaborations. I usually reply within a day.</p>
      </div>
      <div className="socials">
        {socials.map((s, i) => <Social key={s.label + s.hint} s={s} i={i} />)}
      </div>
    </div>
  )
}

function ContactDesktop() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [80, 0])
  return (
    <motion.section id="contact" className="contact" ref={ref} style={{ scale, borderTopLeftRadius: radius, borderTopRightRadius: radius }}>
      <Globe progress={scrollYProgress} />
      <ContactBody />
    </motion.section>
  )
}

export function Contact({ bp }) {
  if (bp === 'desktop') return <ContactDesktop />
  return (
    <section id="contact" className="contact contact--flat">
      <FlatGlobe />
      <ContactBody />
    </section>
  )
}

/* ---------- Footer ---------- */

// Unique visitors, counted server-side by a salted hash of the visitor's IP
// (netlify/functions/visits.mjs). Asked once per browser session; if the
// endpoint isn't there (local dev) the count simply stays unknown.
const VISITS_URL = window.location.hostname.endsWith('.github.io')
  ? 'https://sh46on.netlify.app/api/visits' // GitHub Pages has no server functions
  : '/api/visits'

function useVisits() {
  const [n, setN] = useState(() => {
    try {
      const v = sessionStorage.getItem('visits')
      return v ? Number(v) : null
    } catch { return null }
  })
  useEffect(() => {
    if (n != null) return
    const ctrl = new AbortController()
    fetch(VISITS_URL, { method: 'POST', signal: ctrl.signal })
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((d) => {
        if (!d || typeof d.count !== 'number') return
        setN(d.count)
        try { sessionStorage.setItem('visits', String(d.count)) } catch { /* storage blocked */ }
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [n])
  return n
}

const sectionIds = nav.map((n) => n.id)
const quick = ['help', 'whoami', 'projects', 'stack', 'socials', 'sudo hire-sharon']

// A tiny shell. Type, or tap one of the quick commands under it.
function Terminal({ visits }) {
  const [lines, setLines] = useState([
    { k: 'out', t: 'sharon@portfolio — interactive shell. Type `help` or tap a command below.' },
  ])
  const [value, setValue] = useState('')
  const [history, setHistory] = useState([])
  const [cursor, setCursor] = useState(-1)
  const body = useRef(null)
  const input = useRef(null)

  useEffect(() => {
    const el = body.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const run = (raw) => {
    const cmd = raw.trim()
    const [name = '', ...args] = cmd.split(/\s+/)
    const out = []
    const say = (t, href) => out.push({ k: 'out', t, href })
    switch (name.toLowerCase()) {
      case '':
        break
      case 'help':
        say('help · whoami · projects · stack · socials · contact · ls · cd <section> · date · echo · clear · sudo hire-sharon')
        break
      case 'whoami':
        say(`${profile.full} — ${profile.role} | ${profile.focus}. ${profile.location}.`)
        break
      case 'projects':
        projects.forEach((p) => say(`→ ${p.name.padEnd(18, ' ')} ${p.domain}`, p.url))
        break
      case 'stack':
        say('frontend   react · angular · framer-motion · three.js')
        say('backend    python · django · django-rest-framework')
        say('data       mysql · postgresql · mongodb · firebase')
        say('ops        docker · linux vps · aws s3 · git')
        break
      case 'socials':
        say('github     github.com/sh46on', links.github)
        say('linkedin   in/sharon-varghese', links.linkedin)
        say('instagram  @sh.46.on', links.instagram)
        break
      case 'contact':
      case 'mail':
        say('opening your mail app…')
        setTimeout(() => openLink(links.email), 400)
        break
      case 'ls':
        say(sectionIds.join('   '))
        break
      case 'cd': {
        const to = (args[0] || 'home').replace(/^[~/.]+/, '') || 'home'
        if (sectionIds.includes(to)) {
          say(`→ ~/${to}`)
          setTimeout(() => scrollToId(to), 250)
        } else say(`cd: no such section: ${args[0]}. try \`ls\``)
        break
      }
      case 'date':
        say(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' }) + ' IST')
        break
      case 'echo':
        say(args.join(' '))
        break
      case 'sudo':
        if (/^hire[-\s]?sharon$/i.test(args.join(' '))) {
          say('[sudo] access granted ✓ — routing you to ~/contact')
          setTimeout(() => scrollToId('contact'), 500)
        } else say('sudo: nice try. (hint: `sudo hire-sharon`)')
        break
      case 'exit':
        say('there is no exit. only ship.')
        break
      // Not listed in `help`.
      case 'visitors':
        say(visits == null ? 'visitors: offline' : `unique visitors: ${visits}`)
        break
      case 'clear':
        setLines([])
        setHistory((h) => [...h, cmd])
        return
      default:
        say(`command not found: ${name}. try \`help\``)
    }
    setLines((l) => [...l, { k: 'cmd', t: cmd }, ...out].slice(-80))
    if (cmd) setHistory((h) => [...h, cmd].slice(-30))
    setCursor(-1)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    run(value)
    setValue('')
  }

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    if (!history.length) return
    e.preventDefault()
    const next = e.key === 'ArrowUp'
      ? (cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1))
      : (cursor < 0 ? -1 : cursor + 1)
    if (next < 0 || next >= history.length) { setCursor(-1); setValue(''); return }
    setCursor(next)
    setValue(history[next])
  }

  return (
    <div className="term">
      <div className="term__bar">
        <span className="term__dots" aria-hidden="true"><i /><i /><i /></span>
        <span>sharon@portfolio: ~</span>
        <span className="term__size" aria-hidden="true">zsh — 80×24</span>
      </div>
      <div
        className="term__body"
        ref={body}
        onPointerUp={(e) => { if (e.pointerType === 'mouse' && !window.getSelection()?.toString()) input.current?.focus({ preventScroll: true }) }}
        aria-live="polite"
      >
        {lines.map((l, i) => (
          <div key={i} className={`term__line term__line--${l.k}`}>
            {l.k === 'cmd' && <span className="term__prompt" aria-hidden="true">~ $</span>}
            {l.href
              ? <a href={l.href} target="_blank" rel="noopener noreferrer">{l.t}</a>
              : <span>{l.t}</span>}
          </div>
        ))}
        <form className="term__input" onSubmit={onSubmit}>
          <span className="term__prompt" aria-hidden="true">~ $</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            placeholder="type a command…"
          />
        </form>
      </div>
      <div className="term__chips">
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => run(q)}>{q}</button>
        ))}
      </div>
    </div>
  )
}

function Mega({ word }) {
  return (
    <span className="mega__word">
      {word.split('').map((ch, i) => (
        <span key={i} className="mega__l" style={{ '--i': i }}>{ch}</span>
      ))}
    </span>
  )
}

export function Footer() {
  const time = useClock()
  const visits = useVisits()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const lift = useTransform(scrollYProgress, [0.35, 1], [70, 4])
  const year = new Date().getFullYear()

  return (
    <footer className="footer" ref={ref}>
      <div className="container footer__grid">
        <p className="footer__kicker">
          <span className="shead__index">EOF</span>
          <span>You scrolled all the way down. Try the shell.</span>
          <i className="footer__rule" aria-hidden="true" />
        </p>
        <div className="footer__main">
          <Terminal visits={visits} />
        </div>
        <div className="footer__side">
          <div className="footer__cols">
            <div className="fcol">
              <h4>Index</h4>
              <ul>
                {nav.map((n, i) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id) }}>
                      <small>0{i + 1}</small>{n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="fcol">
              <h4>Elsewhere</h4>
              <ul>
                <li><a href={links.github} target="_blank" rel="me noopener noreferrer">GitHub <Icon name="arrow" size={14} /></a></li>
                <li><a href={links.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn <Icon name="arrow" size={14} /></a></li>
                <li><a href={links.instagram} target="_blank" rel="me noopener noreferrer">Instagram <Icon name="arrow" size={14} /></a></li>
                <li><a href={links.facebook} target="_blank" rel="me noopener noreferrer">Facebook <Icon name="arrow" size={14} /></a></li>
              </ul>
            </div>
          </div>
          <div className="fcol fcol--wide">
            <h4>Currently</h4>
            <p>{profile.role} in {profile.location}.</p>
            <a href="#contact" className="fcol__mail" onClick={(e) => { e.preventDefault(); openLink(links.email) }} data-cursor="Write">
              Say hello <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
      </div>

      <div className="container footer__stage" aria-hidden="true">
        <motion.div className="footer__mega" style={{ rotateX: lift }}>
          <Mega word="SHARON" />
          <Mega word="VARGHESE" />
        </motion.div>
      </div>

      <div className="statusbar">
        <span className="statusbar__branch">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9" /></svg>
          main
        </span>
        <span className="statusbar__ok">✓ 0 problems</span>
        <span className="statusbar__clock"><span className="pulse" /> Kochi {time} IST</span>
        <span className="statusbar__spacer" />
        <span className="statusbar__pos">Ln {visits ?? '–'}, Col 46</span>
        <span className="statusbar__meta">UTF-8</span>
        <span className="statusbar__meta">JSX</span>
        <span className="statusbar__copy">© {year} {profile.full}</span>
        <button className="statusbar__top" onClick={() => scrollToId('home')}>
          <Icon name="arrowUp" size={13} /> Top
        </button>
      </div>
    </footer>
  )
}
