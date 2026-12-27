import { useEffect, useRef, useState } from 'react'
import { Btn, Words } from './UI'
import { Icon } from './Icons'
import { useRest } from './motion'
import Trace from './Trace'
import { dock, links, profile, resume } from '../data'
import { useInBrowser, useVisits } from '../hooks'

const ways = [
  { label: 'Email', icon: 'mail', href: links.email, hint: 'Write to me' },
  { label: 'WhatsApp', icon: 'whatsapp', href: links.whatsapp, hint: 'Quick chat' },
  { label: 'Call', icon: 'phone', href: links.phone, hint: 'Ring me' },
  { label: 'LinkedIn', icon: 'linkedin', href: links.linkedin, hint: 'Connect' },
  { label: 'GitHub', icon: 'github', href: links.github, hint: 'See code' },
  { label: 'Instagram', icon: 'instagram', href: links.instagram, hint: 'Follow' },
  { label: 'Facebook', icon: 'facebook', href: links.facebook, hint: 'Say hi' },
  { label: 'Résumé', icon: 'file', href: resume, hint: 'PDF, one page', download: true },
]

function Globe() {
  return (
    <svg className="globe" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="99" />
      {[86, 64, 34].map((rx) => <ellipse key={rx} cx="100" cy="100" rx={rx} ry="99" />)}
      <path d="M100 1v198" />
      {[[34, 74], [66, 94], [100, 99], [134, 94], [166, 74]].map(([y, rx]) => <ellipse key={y} className="globe__dash" cx="100" cy={y} rx={rx} ry={rx * 0.16} />)}
    </svg>
  )
}

export function Contact() {
  // Email and phone are put together in the browser, so they are not in the page source for bots to collect.
  const ready = useInBrowser()
  return (
    <section id="contact" tabIndex={-1} className="contact night" aria-label="Contact">
      <Globe />
      <div className="container">
        <p className="contact__top"><span className="shead__index">08</span>Contact</p>
        <h2 className="contact__title"><Words text="Have an idea?" /> <Words text="Let's make it *real*." /></h2>
        <div className="contact__cta">
          <Btn href={ready ? links.email() : '#contact'} variant="accent" size="lg" icon="mail">Say hello</Btn>
          <p>Open to freelance builds and interesting collaborations. I usually reply within a day.</p>
        </div>
        <ul className="ways">
          {ways.map((w) => {
            const href = typeof w.href === 'function' ? (ready ? w.href() : undefined) : w.href
            return (
              <li key={w.label}>
                <a href={href} download={w.download} {...(href?.startsWith('http') && { target: '_blank', rel: 'me noopener noreferrer' })}>
                  <i className="way__icon"><Icon name={w.icon} size={22} /></i>
                  <span><b>{w.label}</b><small>{w.hint}</small></span>
                  <Icon name={w.download ? 'download' : 'arrow'} size={18} className="way__arrow" />
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Clock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const show = () => setTime(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()))
    show()
    const id = setInterval(show, 15000)
    return () => clearInterval(id)
  }, [])
  return <span>Kochi {time || '--:--'} IST</span>
}

const YEAR = new Date().getFullYear()
const elsewhere = [['GitHub', links.github], ['LinkedIn', links.linkedin], ['Instagram', links.instagram], ['Facebook', links.facebook]]

export function Footer() {
  const visits = useVisits()
  const name = useRef(null)
  useRest(name)
  return (
    <footer className="footer night">
      <section id="system" tabIndex={-1} className="container" aria-labelledby="system-title">
        <p className="footer__kicker"><span className="shead__index">09</span>Under the hood<i aria-hidden="true" /></p>
        <h2 className="footer__title" id="system-title">The system <span className="em">behind</span> the work.</h2>
        <p className="footer__note">Pick a moment and follow the request through everything it touches.</p>
        <Trace />
      </section>

      <div className="container footer__grid">
        <nav className="fcol" aria-label="Index">
          <h3>Index</h3>
          <ul>{dock.map((n, i) => <li key={n.id}><a href={`#${n.id}`}><small>0{i + 1}</small>{n.label}</a></li>)}</ul>
        </nav>
        <div className="fcol">
          <h3>Elsewhere</h3>
          <ul>{elsewhere.map(([label, href]) => <li key={label}><a href={href} target="_blank" rel="me noopener noreferrer">{label}<Icon name="arrow" size={14} /></a></li>)}</ul>
        </div>
        <div className="fcol fcol--wide">
          <h3>Currently</h3>
          <p>{profile.now} at {profile.company}, {profile.location}.</p>
        </div>
      </div>

      <div className="container footer__stage" aria-hidden="true" ref={name}>
        <p className="footer__mega">
          {['SHARON', 'VARGHESE'].map((w) => <span key={w}>{[...w].map((ch, i) => <i key={i} className="loop" style={{ '--i': i }}>{ch}</i>)}</span>)}
        </p>
      </div>

      <div className="statusline">
        <span className="statusline__clock"><i className="pulse" /><Clock /></span>
        <span suppressHydrationWarning>© {YEAR} {profile.full}</span>
        {visits != null && <span>{visits.toLocaleString('en-IN')} visitors</span>}
        <a href="#home"><Icon name="arrowUp" size={13} /> Top</a>
      </div>
    </footer>
  )
}
