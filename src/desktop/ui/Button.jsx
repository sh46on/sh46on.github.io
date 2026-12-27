import { useRef } from 'react'

const arrows = {
  right: <path d="M3 8h9.5M8.5 4l4 4-4 4" />,
  out: <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />,
  down: <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />,
}

/*
  A link or button. Light slides in from the side the pointer came from, and on a desktop the
  button leans a few pixels towards the pointer. Both are done with CSS variables, no re-render.
*/
export default function Button({ href, kind = '', arrow = 'right', children, ...rest }) {
  const ref = useRef(null)
  const enter = (e) => {
    if (e.pointerType !== 'mouse') return
    const b = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--in', e.clientX < b.left + b.width / 2 ? '0%' : '100%')
  }
  const lean = (e) => {
    if (e.pointerType !== 'mouse') return
    const b = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--lx', `${((e.clientX - b.left) / b.width - 0.5) * 8}px`)
    ref.current.style.setProperty('--ly', `${((e.clientY - b.top) / b.height - 0.5) * 6}px`)
  }
  const leave = () => { ref.current.style.setProperty('--lx', '0px'); ref.current.style.setProperty('--ly', '0px') }
  const Tag = href ? 'a' : 'button'
  const web = typeof href === 'string' && href.startsWith('http')
  return (
    <Tag
      ref={ref}
      href={href}
      type={href ? undefined : 'button'}
      className={`btn ${kind && `btn--${kind}`}`}
      onPointerEnter={enter}
      onPointerMove={lean}
      onPointerLeave={leave}
      {...(web && { target: '_blank', rel: 'noopener noreferrer' })}
      {...rest}
    >
      <span className="btn__text">{children}</span>
      {arrow && <svg className={`btn__arrow btn__arrow--${arrow}`} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{arrows[arrow]}</svg>}
    </Tag>
  )
}
