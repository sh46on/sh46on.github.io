import { place } from '../building/plan'
import { about, certifications, education, gallery } from '../../data'
import { srcSet } from '../../img'

export default function About({ onView }) {
  return (
    <section id="about" tabIndex={-1} className="room room--court" style={place('about')} aria-labelledby="about-title">
      <div className="frame court" data-stop="about">
        <div className="court__text">
          <h2 id="about-title" className="title">About me</h2>
          <p className="court__lead">{about.lead}</p>
          <div className="court__body">{about.body.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
        <ul className="photos" aria-label="Photos of Sharon">
          {gallery.map((g, i) => (
            <li key={g.src} className="photo" style={{ '--r': g.ratio }}>
              <button type="button" data-hang="court" aria-label={`Open photo: ${g.caption}`} onClick={(e) => onView({ kind: 'photo', index: i }, e.currentTarget)}>
                <img src={g.src} srcSet={srcSet(g.src)} sizes="(max-width: 1023px) 44vw, 160px" alt={`Sharon, ${g.caption.toLowerCase()}`} loading="lazy" decoding="async" style={{ objectPosition: g.pos }} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="frame papers" data-stop="papers">
        <div className="papers__school">
          <h3 className="title title--small">Education</h3>
          <ul>
            {education.map((e) => (
              <li key={e.title}>
                <p className="papers__name">{e.title}{e.note && <span>{e.note}</span>}</p>
                <p className="papers__by">{e.where}</p>
                <p className="mono">{e.when.replace('—', '–')}</p>
              </li>
            ))}
          </ul>
          <p className="papers__talk">I speak {about.languages}.</p>
        </div>
        <div className="papers__certs">
          <h3 className="title title--small">Certificates</h3>
          <ul>
            {certifications.map((c, i) => (
              <li key={c.title}>
                <p className="papers__name">{c.title}</p>
                <p className="papers__by">{c.by}, {c.when}</p>
                {(c.image || c.verify) && (
                  <p className="papers__go">
                    {c.image && <button type="button" className="link" aria-haspopup="dialog" onClick={(e) => onView({ kind: 'cert', index: i }, e.currentTarget)} aria-label={`View certificate: ${c.title}`}>View</button>}
                    {c.verify && <a className="link" href={c.verify} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${c.title} with the issuer`}>Verify</a>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
