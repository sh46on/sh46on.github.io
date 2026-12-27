import { useEffect, useRef } from 'react'
import Button from './Button'
import { projects } from '../../data'
import { calm } from '../../hooks'
import { useSheet } from '../../useSheet'

function Part({ title, children }) {
  return (
    <section className="case__part">
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  )
}

export default function CaseStudy({ project: p, from, onClosed, onNext }) {
  const { props, close } = useSheet({ from, path: `#work/${p.id}`, onClosed })
  const title = useRef(null), first = useRef(p.id)
  const cs = p.caseStudy
  const next = projects[(projects.findIndex((x) => x.id === p.id) + 1) % projects.length]

  // A different project was chosen from inside: start again at the top.
  useEffect(() => {
    if (first.current === p.id) return
    first.current = ''
    props.ref.current.scrollTo(0, 0)
    title.current.focus({ preventScroll: true })
  }, [p.id, props.ref])

  // The doors close on this project and open on the next one.
  const turn = () => {
    const box = props.ref.current
    if (calm()) { onNext(next); return }
    box.classList.remove('is-in')
    box.classList.add('is-turn')
    setTimeout(() => onNext(next), 330)
    setTimeout(() => box.classList.remove('is-turn'), 740)
  }

  return (
    <dialog {...props} className="case" aria-labelledby="case-title">
      <div className="case__page">
        <div className="case__bar">
          <p className="mono">{p.kind.replace(' · ', ', ')}</p>
          <button type="button" className="case__close" onClick={close}><span>Close</span><i aria-hidden="true" /></button>
        </div>
        <div className="case__top">
          <h2 id="case-title" className="case__name" ref={title} tabIndex={-1}>{p.name}</h2>
          <p className="case__lead">{cs.overview}</p>
        </div>
        <figure className="case__shot">
          <img data-fly key={p.id} src={p.shot} width="800" height="500" alt={`Home page of ${p.domain}`} />
          <figcaption>{p.domain}, {p.year}</figcaption>
        </figure>
        <div className="case__cols">
          <aside className="case__facts">
            <dl>
              <div><dt>Status</dt><dd>Live at {p.domain}</dd></div>
              <div><dt>My part</dt><dd>{cs.contribution}</dd></div>
              <div><dt>Built with</dt><dd><ul>{p.stack.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
              <div><dt>Runs on</dt><dd>{cs.deployment}</dd></div>
            </dl>
            <div className="case__go">
              <Button href={p.url} kind="sun" arrow="out">Visit the site</Button>
              {p.repo && <Button href={p.repo} arrow="out">Code on GitHub</Button>}
            </div>
          </aside>
          <div className="case__text">
            <Part title="What it does"><p>{p.description}</p></Part>
            <Part title="The problem"><p>{cs.problem}</p></Part>
            <Part title="How it fits together"><p>{cs.architecture}</p></Part>
            <Part title="Features"><ul>{cs.features.map((f) => <li key={f}>{f}</li>)}</ul></Part>
            <Part title="The hard part"><p>{cs.challenge}</p></Part>
          </div>
        </div>
        <button type="button" className="case__next" onClick={turn}>
          <span>Next project</span><b>{next.name}</b>
        </button>
      </div>
    </dialog>
  )
}
