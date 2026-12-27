import { useEffect, useRef, useState } from 'react'
import { useSheet } from '../../useSheet'
import { certifications, gallery } from '../../data'

// Photos (swipe or use the arrow keys) and certificates, full screen.
export default function Viewer({ item, from, onClosed }) {
  const { props, close } = useSheet({ from, onClosed })
  const strip = useRef(null)
  const [at, setAt] = useState(item.index)
  const photo = item.kind === 'photo'
  const cert = photo ? null : certifications[item.index]

  useEffect(() => { if (photo) strip.current.scrollTo({ left: strip.current.clientWidth * item.index, behavior: 'instant' }) }, [photo, item.index])

  const go = (d) => {
    const n = Math.min(gallery.length - 1, Math.max(0, at + d))
    strip.current.scrollTo({ left: strip.current.clientWidth * n, behavior: 'smooth' })
  }
  const keys = (e) => { if (photo && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1) } }

  return (
    <dialog {...props} className="viewer" aria-label={photo ? 'Photos of Sharon' : `Certificate: ${cert.title}`} onKeyDown={keys}>
      {photo ? (
        <ul className="viewer__strip" ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {gallery.map((g, i) => (
            <li key={g.src}><img src={g.src} alt={`Sharon, ${g.caption.toLowerCase()}`} loading={Math.abs(i - item.index) < 2 ? 'eager' : 'lazy'} decoding="async" /></li>
          ))}
        </ul>
      ) : (
        <img className="viewer__paper" src={cert.image} alt={`${cert.title} certificate issued to Sharon K Varghese by ${cert.by}`} />
      )}
      <div className="viewer__bar">
        <p aria-live="polite">{photo ? <><b>{gallery[at].caption}</b> <span className="mono">{at + 1} / {gallery.length}</span></> : <><b>{cert.title}</b> <span>{cert.by}, {cert.when}</span></>}</p>
        {photo && (
          <span className="viewer__steps">
            <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous photo">Back</button>
            <button type="button" onClick={() => go(1)} disabled={at === gallery.length - 1} aria-label="Next photo">Next</button>
          </span>
        )}
        <button type="button" className="case__close" onClick={close}><span>Close</span><i aria-hidden="true" /></button>
      </div>
    </dialog>
  )
}
