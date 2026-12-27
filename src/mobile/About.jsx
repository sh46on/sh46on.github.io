import { useRef, useState } from 'react'
import { Counter, Head, Words } from './UI'
import { Icon } from './Icons'
import { gallery, stats } from '../data'
import { calm } from '../hooks'
import { srcSet } from '../img'
import { two } from './text'

const story = 'I started out servicing fire-alarm panels in Abu Dhabi — systems people trust with their lives, so they can never fail quietly. Today I write software with the same mindset: interfaces that feel effortless, APIs that stay honest, and queries that come back in milliseconds instead of seconds.'.split(' ')

export function About() {
  return (
    <section id="about" tabIndex={-1} className="section about" aria-label="About">
      <div className="container">
        <Head index="03" kicker="About" title="Developer by trade, *craftsman* by habit." />
        <div className="about__grid">
          <div>
            {/* The words light up as you read down (see .story in sections.css). */}
            <p className="story" style={{ '--n': story.length }}>{story.map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}</p>
            <div className="about__body" data-in="up">
              <p>
                I&apos;m Sharon K Varghese, a Software Engineer at Quest Innovative Solutions in Kochi. I joined
                in March 2024 as an intern, worked as a Software Engineer Trainee until December 2025, and
                came back in August 2026. I build REST APIs with Django REST Framework, interfaces with
                React and Angular, and the databases behind them. Online I go by <b>sh46on</b> — the SV
                mark around this site is mine.
              </p>
              <p>
                My background in industrial electrical engineering still shapes how I build: understand
                the whole system, sweat the small connections, and leave it more reliable than I found it.
              </p>
            </div>
          </div>
          <div className="about__media">
            <div className="about__turn"><div className="about__frame">
              <img src="/img/studio.webp" srcSet={srcSet('/img/studio.webp')} sizes="(max-width: 639px) 92vw, 40vw" width="986" height="1315" alt="Studio portrait of Sharon K Varghese" loading="lazy" decoding="async" />
            </div></div>
          </div>
        </div>
        <ul className="stats">
          {stats.map((s, i) => (
            <li key={s.label} className="stat" data-in="tilt" style={{ '--d': `${i * 0.08}s` }}>
              <p className="stat__head"><span className="accent">{two(i + 1)}</span><span className="stat__tag">{s.tag}</span></p>
              <p className="stat__value"><b><Counter to={s.value} /></b><span>{s.suffix}</span></p>
              <div className="stat__foot">
                <span className="dots" aria-hidden="true">{Array.from({ length: s.dots[0] }, (_, k) => <i key={k} className={k < s.dots[1] ? 'on' : undefined} style={{ '--i': k }} />)}</span>
                <p>{s.label}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const n = gallery.length
const lean = [0, -5, 4, -2.5, 6, -4, 3, -6]

/*
  Photos as real prints, in a pile you flick through with a thumb. The finger moves the top print
  directly; up and down stays with the page.
*/
export function Gallery() {
  const [count, setCount] = useState(0) // prints thrown so far
  const top = useRef(null), hold = useRef(null)
  const at = count % n
  const pose = (x) => `translate3d(${x}px, 0, 0) rotate(${x / 16}deg)`

  const toss = (dir, x = 0) => {
    const el = top.current
    if (el.dataset.gone) return
    const next = () => { delete el.dataset.gone; el.style.transform = ''; setCount((c) => c + 1) }
    if (calm()) { next(); return }
    el.dataset.gone = ''
    el.animate([{ transform: pose(x) }, { transform: `translate3d(${dir * (window.innerWidth + 80)}px, 0, 0) rotate(${dir * 16}deg)` }], { duration: 320, easing: 'cubic-bezier(.4, 0, .7, .4)' }).finished.then(next, next)
  }
  const down = (e) => {
    if (e.button || 'gone' in e.currentTarget.dataset) return
    e.currentTarget.setPointerCapture(e.pointerId)
    hold.current = { from: e.clientX, x: 0, last: e.clientX, time: e.timeStamp, speed: 0 }
  }
  const move = (e) => {
    const h = hold.current
    if (!h) return
    h.x = (e.clientX - h.from) * 0.95
    if (e.timeStamp > h.time) h.speed = (e.clientX - h.last) / (e.timeStamp - h.time)
    h.last = e.clientX; h.time = e.timeStamp
    e.currentTarget.style.transform = pose(h.x)
  }
  const up = (e) => {
    const h = hold.current, el = e.currentTarget
    if (!h) return
    hold.current = null
    if (e.type === 'pointerup' && (Math.abs(h.x) > 80 || Math.abs(h.speed) > 0.45)) { toss(Math.sign(h.x) || 1, h.x); return }
    el.style.transform = ''
    if (h.x && !calm()) el.animate([{ transform: pose(h.x) }, { transform: pose(0) }], { duration: 420, easing: 'cubic-bezier(.2, 1.4, .4, 1)' })
  }

  return (
    <section className="gallery" aria-label="Photos">
      <div className="container">
        <span className="shead__index" aria-hidden="true">✦</span>
        <Words as="h2" className="gallery__title" text="Away from the *keyboard*" />
        <p className="gallery__note">A few frames from outside the editor. Good software comes from rested people.</p>
        <div className="pile" data-in="up">
          {gallery.map((f, i) => {
            const depth = (i - at + n) % n
            return (
              <div
                key={f.src} ref={depth ? undefined : top} className={`pile__card ${depth ? '' : 'is-front'}`} style={{ zIndex: n - depth }} aria-hidden={depth ? 'true' : undefined}
                {...(!depth && { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up })}
              >
                <figure className="photo" style={{ '--deep': Math.min(depth, 3), '--lean': depth ? `${lean[i % lean.length]}deg` : '0deg', opacity: depth > 3 ? 0 : 1 }}>
                  {f.tape && <i className="photo__tape" />}
                  {/* only the prints near the top are loaded */}
                  <div className="photo__img">{i < count + 4 && <img src={f.src} srcSet={srcSet(f.src)} sizes="(max-width: 639px) 76vw, 420px" alt={`Sharon Varghese — ${f.caption}`} style={{ objectPosition: f.pos }} loading="lazy" decoding="async" draggable={false} />}</div>
                  <figcaption><span>{two(i + 1)}</span>{f.caption}</figcaption>
                </figure>
              </div>
            )
          })}
        </div>
        <div className="pile__bar">
          <span aria-live="polite"><b>{two(at + 1)}</b> / {two(n)}</span>
          <span aria-hidden="true">← flick the photo →</span>
          <button type="button" className="tbtn" onClick={() => toss(1)} aria-label="Next photo"><Icon name="arrow" size={18} /></button>
        </div>
      </div>
    </section>
  )
}
