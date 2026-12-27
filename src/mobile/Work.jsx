import { Btn, Head } from './UI'
import { Icon } from './Icons'
import { projects } from '../data'
import { useSheet } from '../useSheet'
import { two } from './text'

const SHOT = { width: 800, height: 500 }
const small = (src) => src.replace('.webp', '-400.webp')

// Small cards; "Read more" opens the whole story of a project.
export function Work({ onOpen }) {
  return (
    <section id="work" tabIndex={-1} className="section work" aria-label="Selected work">
      <div className="container">
        <Head index="02" kicker="Selected work — 2026" title="Three products, *live* and in people's hands.">
          My latest freelance builds: a deals platform for Qatar, a booking system for a gaming lounge and a travel site for Kerala.
        </Head>
        <ul className="cards">
          {projects.map((p, i) => (
            <li key={p.id} className="card" data-in="up" style={{ '--d': `${i * 0.06}s` }}>
              <button type="button" className="card__shot" data-shot={p.id} onClick={(e) => onOpen(p, e.currentTarget)} tabIndex={-1} aria-hidden="true">
                <img src={small(p.shot)} srcSet={`${small(p.shot)} 400w, ${p.shot} 800w`} sizes="(max-width: 639px) 124px, 30vw" {...SHOT} alt="" loading="lazy" decoding="async" />
              </button>
              <p className="card__kind"><b>{two(i + 1)}</b> {p.kind.split(' · ')[0]}, {p.year}</p>
              <div className="card__text">
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
              </div>
              <div className="card__go">
                <button type="button" className="more" onClick={(e) => onOpen(p, e.currentTarget.closest('li').querySelector('.card__shot'))} aria-haspopup="dialog" aria-label={`Read more about ${p.name}`}>
                  Read more<Icon name="plus" size={15} strokeWidth={2.2} />
                </button>
                <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Live site: ${p.domain}, opens in a new tab`}><i className="dot" />Live site<Icon name="arrow" size={14} strokeWidth={2} /></a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const rows = [
  ['overview', 'Overview'],
  ['problem', 'Problem'],
  ['architecture', 'Architecture'],
  ['features', 'Key features'],
  ['challenge', 'Challenge'],
  ['contribution', 'My contribution'],
  ['deployment', 'Deployment'],
]

export function CaseStudy({ project: p, from, onClosed }) {
  const { props, close } = useSheet({ from, path: `#work/${p.id}`, onClosed })
  return (
    <dialog {...props} className="sheet" aria-labelledby="case-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <article className="sheet__box case">
        <div className="case__scroll" tabIndex={-1}>
          <img className="case__shot" data-fly src={p.shot} {...SHOT} alt={`Home page of ${p.domain}`} />
          <div className="case__body">
            <p className="case__kind">{p.kind} · {p.year}</p>
            <h2 className="case__title" id="case-title">{p.name}</h2>
            <div className="case__go">
              <Btn href={p.url} variant="accent">Visit live site</Btn>
              {p.repo && <Btn href={p.repo} variant="ghost" icon="github">Code on GitHub</Btn>}
            </div>
            <dl className="case__rows">
              {rows.filter(([key]) => p.caseStudy[key]).map(([key, label]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{Array.isArray(p.caseStudy[key]) ? <ul className="points">{p.caseStudy[key].map((f) => <li key={f}>{f}</li>)}</ul> : p.caseStudy[key]}</dd>
                </div>
              ))}
              <div><dt>Technologies</dt><dd><ul className="case__stack">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
            </dl>
          </div>
        </div>
        <button type="button" className="sheet__close" onClick={close} aria-label="Close"><Icon name="close" size={18} strokeWidth={2} /></button>
      </article>
    </dialog>
  )
}
