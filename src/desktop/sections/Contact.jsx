import Button from '../ui/Button'
import { useInBrowser, useVisits } from '../../hooks'
import { place } from '../building/plan'
import { links, resume } from '../../data'

// One bell per way to reach me.
const bells = [
  { name: 'Email', hint: 'I reply within a day', href: links.email },
  { name: 'WhatsApp', hint: 'For a quick chat', href: links.whatsapp },
  { name: 'Phone', hint: 'Call me', href: links.phone },
  { name: 'LinkedIn', hint: 'sharon-varghese', href: links.linkedin },
  { name: 'GitHub', hint: 'sh46on', href: links.github },
  { name: 'Instagram', hint: 'sh.46.on', href: links.instagram },
  { name: 'Facebook', hint: 'sh.46.on', href: links.facebook },
]

const YEAR = new Date().getFullYear()

export default function Contact() {
  // Email and phone are put together in the browser, so they are not in the page source for bots to collect.
  const ready = useInBrowser()
  const visits = useVisits()
  return (
    <section id="contact" tabIndex={-1} className="room room--night room--door" style={place('contact')} aria-labelledby="contact-title">
      <div className="frame door" data-stop="contact">
        <p className="door__name" aria-hidden="true"><span>Sharon K</span> <span>Varghese</span></p>
        <div className="door__text">
          <h2 id="contact-title" className="title">Contact</h2>
          <p className="door__say">Hiring for a team, or need something built? Ring a bell and tell me about it.</p>
          <div className="door__go">
            <Button kind="sun" href={ready ? links.email() : '#contact'}>Email me</Button>
            <Button href={resume} arrow="down" download>Download résumé</Button>
          </div>
        </div>
        <ul className="bells" aria-label="Ways to reach me">
          {bells.map((b) => {
            const href = typeof b.href === 'function' ? (ready ? b.href() : undefined) : b.href
            const web = href?.startsWith('http')
            return (
              <li key={b.name}>
                <a className="bell" href={href} {...(web && { target: '_blank', rel: 'noopener noreferrer' })}>
                  <i aria-hidden="true" />
                  <b>{b.name}</b>
                  <span>{b.hint}</span>
                </a>
              </li>
            )
          })}
        </ul>
        <p className="door__foot">
          <span suppressHydrationWarning>© {YEAR} Sharon K Varghese</span>
          {visits != null && <span>{visits.toLocaleString('en-IN')} visitors so far</span>}
          <a className="link" href="#home">Back to the morning</a>
        </p>
      </div>
    </section>
  )
}
