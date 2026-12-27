import { Fragment, useEffect, useRef } from 'react'
import { Icon } from './Icons'
import { calm } from '../hooks'

// A link or button with its icon in a tile at the end.
export function Btn({ href, children, variant = 'solid', icon = 'arrow', size, ...rest }) {
  const Tag = href ? 'a' : 'button'
  return (
    <Tag
      href={href}
      type={href ? undefined : 'button'}
      className={`btn btn--${variant} ${size ? `btn--${size}` : ''}`}
      {...(href?.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    >
      <span>{children}</span>
      <i className="btn__icon"><Icon name={icon} size={16} strokeWidth={2} /></i>
    </Tag>
  )
}

// Words rise out of a mask, one after another. A word in *asterisks* gets the red mono accent.
export function Words({ text, as: Tag = 'span', className = '' }) {
  return (
    <Tag className={className} data-in="words">
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="mask"><span className={w.includes('*') ? 'em' : undefined} style={{ '--i': i }}>{w.replaceAll('*', '')}</span></span>
        </Fragment>
      ))}
    </Tag>
  )
}

export function Head({ index, kicker, title, children }) {
  return (
    <header className="shead">
      <p className="shead__top" data-in="rule">
        <span className="shead__index">{index}</span>
        <i className="shead__rule" />
        <span>{kicker}</span>
      </p>
      <Words as="h2" className="shead__title" text={title} />
      {children && <p className="shead__aside" data-in="up">{children}</p>}
    </header>
  )
}

// Counts up to its number when the box around it (`data-in`) arrives.
export function Counter({ to }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current, box = el.closest('[data-in]')
    let id
    const run = () => {
      const from = performance.now(), digits = el.firstChild
      let last = 0
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - from) / 1500)), n = String(Math.round(to * (1 - (1 - p) ** 4)))
        if (digits.data !== n && (p === 1 || t - last > 45)) { digits.data = n; last = t } // twenty times a second is plenty
        if (p < 1) id = requestAnimationFrame(tick)
      }
      id = requestAnimationFrame(tick)
    }
    box.addEventListener('arrive', run, { once: true })
    return () => { box.removeEventListener('arrive', run); cancelAnimationFrame(id) }
  }, [to])
  return <span ref={ref}>{to}</span>
}

// A prompt that types a word, waits, deletes it and goes on to the next, while `on`.
export function Typer({ words, on }) {
  const ref = useRef(null)
  const at = useRef({ word: 0, n: words[0].length, dir: -1 })
  useEffect(() => {
    if (!on || calm()) return
    const s = at.current
    let id
    const step = () => {
      s.n += s.dir
      ref.current.textContent = words[s.word].slice(0, s.n)
      let wait = s.dir > 0 ? 70 : 32
      if (s.dir > 0 && s.n >= words[s.word].length) { s.dir = -1; wait = 1600 }
      else if (s.dir < 0 && s.n <= 0) { s.dir = 1; s.word = (s.word + 1) % words.length; wait = 280 }
      id = setTimeout(step, wait)
    }
    id = setTimeout(step, 1600)
    return () => clearTimeout(id)
  }, [on, words])
  return <span className="typer" aria-hidden="true"><span ref={ref}>{words[0]}</span><i className="caret loop" /></span>
}
