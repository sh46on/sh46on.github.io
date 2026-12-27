import { useRef, useState } from 'react'
import { Head } from './UI'
import { Icon } from './Icons'
import { about, certifications, earlier, education, experience, profile, skills } from '../data'
import { useSheet } from '../useSheet'
import { fileName, hash, initials, two } from './text'

export function Journey() {
  return (
    <section id="experience" tabIndex={-1} className="section journey" aria-label="Journey">
      <div className="container">
        <Head index="04" kicker="Journey" title="From fire panels to *frontends*.">
          <span suppressHydrationWarning>{profile.experience}</span> in software so far, all of it at Quest Innovative Solutions.
        </Head>
        <div className="timeline">
          <i className="timeline__rail" aria-hidden="true"><i /></i>
          <ol>
            {experience.map((e) => (
              <li key={e.role} className={`tl ${e.current ? 'tl--now' : ''}`} data-in="side">
                <i className="tl__dot" aria-hidden="true" />
                <p className="tl__when">{e.when}{e.current && <span className="tl__badge">Current</span>}</p>
                <h3 className="tl__role">{e.role}</h3>
                <p className="tl__org">{e.org} <span>· {e.place}</span></p>
                <ul className="points">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
                {e.current && <span className="tl__ghost" aria-hidden="true" data-word="NOW" />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// On phones each tile turns to face you as it passes the middle; on tablets they stand in a grid.
export function Toolkit() {
  const [at, setAt] = useState(0)
  const deck = useRef(null)
  const scroll = (e) => {
    const el = e.currentTarget
    setAt(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (skills.length - 1)))
  }
  return (
    <section id="skills" tabIndex={-1} className="section toolkit" aria-label="Toolkit">
      <div className="container">
        <Head index="05" kicker="Toolkit" title="Tools I reach for, *daily*.">Full-stack by training, frontend by obsession. Languages: {about.languages}.</Head>
        <ul className="deck" ref={deck} onScroll={scroll} tabIndex={0} aria-label="Skills by area">
          {skills.map((s, i) => (
            <li key={s.title} className={`deck__slot ${s.span === 'wide' ? 'deck__slot--wide' : ''}`}>
              <div className="tile">
                <p className="tile__head"><span>{fileName(s.title)}</span><b>{two(i + 1)}</b></p>
                <h3>{s.title}</h3>
                <p className="tile__note">{'// '}{s.note}</p>
                <ul className="tile__chips">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            </li>
          ))}
        </ul>
        <p className="deck__dots" aria-hidden="true">{skills.map((s, i) => <i key={s.title} className={i === at ? 'on' : undefined}>{i === at && fileName(s.title)}</i>)}</p>
      </div>
    </section>
  )
}

export function Earlier() {
  const [open, setOpen] = useState(0)
  return (
    <section className="section earlier" aria-label="Earlier builds">
      <div className="container">
        <Head index="06" kicker="Earlier builds" title="Where the *reps* came from." />
        <ul className="rows">
          {earlier.map((p, i) => (
            <li key={p.name} className={`row ${open === i ? 'is-open' : ''}`} data-in="up">
              <h3>
                <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} aria-controls={`row-${i}`}>
                  <i className="row__fill" aria-hidden="true" />
                  <span className="row__num" aria-hidden="true">{two(i + 1)}</span>
                  <span className="row__name">{p.name}</span>
                  <span className="row__tags">{p.tags.join(' · ')}</span>
                  <span className="row__plus" aria-hidden="true"><Icon name="arrow" size={18} /></span>
                </button>
              </h3>
              <div className="row__body" id={`row-${i}`} inert={open !== i}>
                <div>
                  <p>{p.desc}</p>
                  {p.repo && <a className="textlink" href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`View on GitHub: ${p.name}`}>View on GitHub ↗</a>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Learning({ onCert }) {
  return (
    <section className="section learning" aria-label="Certificates and education">
      <div className="container">
        <Head index="07" kicker="Always learning" title="Certificates & *education*." />
        <div className="learning__grid">
          <ul className="certs">
            {certifications.map((c) => (
              <li key={c.title} className="cert" data-in="tilt">
                <span className="cert__seal" aria-hidden="true">{initials(c.by)}</span>
                <div className="cert__text">
                  <h3>{c.title}</h3>
                  <p>{c.by} · {c.when}</p>
                  {c.verify || c.image
                    ? (
                      <p className="cert__go">
                        {c.image && <button type="button" onClick={(e) => onCert(c, e.currentTarget)} aria-haspopup="dialog" aria-label={`View the ${c.title} certificate`}>View</button>}
                        {c.verify && <a href={c.verify} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${c.title} with the issuer`}>Verify ↗</a>}
                      </p>
                    )
                    : <p className="cert__go"><span>Issued</span></p>}
                </div>
              </li>
            ))}
          </ul>
          <div className="edu" data-in="up">
            <p className="edu__bar" aria-hidden="true"><span><i /><i /><i /></span>~/education — git log</p>
            <ol>
              {education.map((e) => (
                <li key={e.title}>
                  <p className="edu__head"><span className="accent" aria-hidden="true">commit {hash(e.title)}</span><span>{e.when}</span></p>
                  <h3>{e.title}</h3>
                  <p>{e.where}</p>
                  {e.note && <p className="edu__note">score <b>{e.note}</b></p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Certificate({ cert, from, onClosed }) {
  const { props, close } = useSheet({ from, onClosed })
  return (
    <dialog {...props} className="sheet" aria-label={`${cert.title} certificate`} onClick={(e) => e.target === e.currentTarget && close()}>
      <figure className="sheet__box paper">
        <img src={cert.image} alt={`${cert.title} certificate issued to Sharon K Varghese by ${cert.by}`} />
        <figcaption><b>{cert.title}</b><small>{cert.by} · {cert.when}</small></figcaption>
        <button type="button" className="sheet__close" onClick={close} aria-label="Close"><Icon name="close" size={18} strokeWidth={2} /></button>
      </figure>
    </dialog>
  )
}
