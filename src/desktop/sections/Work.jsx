import Button from '../ui/Button'
import { place } from '../building/plan'
import { earlier, projects } from '../../data'

function Print({ p, onOpen }) {
  const open = (e) => onOpen(p, e.currentTarget.closest('.print').querySelector('.print__shot'))
  return (
    <li className="print">
      <button type="button" className="print__shot" data-hang="gallery" data-print={p.id} onClick={open} tabIndex={-1} aria-hidden="true">
        <img src={p.shot} width="800" height="500" alt="" loading="lazy" decoding="async" />
      </button>
      <div className="print__label">
        <h3 className="print__name">{p.name}</h3>
        <p className="print__what">{p.tagline}</p>
        <p className="print__stack mono">{p.stack.slice(0, 3).join(' / ')}</p>
        <div className="print__go">
          <Button onClick={open} aria-haspopup="dialog" aria-label={`Read more about ${p.name}`}>Read more</Button>
          <a className="link print__live" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Live site: ${p.domain}, opens in a new tab`}><i aria-hidden="true" />Live site</a>
        </div>
      </div>
    </li>
  )
}

export default function Work({ onOpen }) {
  return (
    <section id="work" tabIndex={-1} className="room room--gallery" style={place('work')} aria-labelledby="work-title">
      <div className="frame gallery" data-stop="work">
        <header className="room__head">
          <h2 id="work-title" className="title">Freelance projects</h2>
          <p className="note">Three sites I helped ship. All of them are live.</p>
        </header>
        <ul className="prints">{projects.map((p) => <Print key={p.id} p={p} onOpen={onOpen} />)}</ul>
      </div>
      <div className="frame earlier" data-stop="earlier">
        <header className="room__head">
          <h3 className="title title--small">Earlier builds</h3>
          <p className="note">Django projects from when I was learning the trade.</p>
        </header>
        <ul className="tags">
          {earlier.map((b) => (
            <li key={b.name} className="tag">
              <h4 className="tag__name">{b.name}</h4>
              <p className="tag__what">{b.desc}</p>
              <p className="tag__foot">
                <span className="mono">{b.tags.join(' / ')}</span>
                {b.repo && <a className="link" href={b.repo} target="_blank" rel="noopener noreferrer" aria-label={`Code on GitHub: ${b.name}`}>Code on GitHub</a>}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
