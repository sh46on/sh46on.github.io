import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { flows, rooms } from '../data'
import { calm } from '../hooks'

const icons = { hall: 'home', door: 'user', stair: 'route', shop: 'layers', store: 'briefcase', gallery: 'send', ground: 'arrowUp' }

/*
  "The system behind the work". Pick something that happens on one of the sites and a red packet
  runs down the wire, from stop to stop, lighting up each part that has a job to do. The texts are
  all there from the start; the light only shows the order.
*/
export default function Trace() {
  const [pick, setPick] = useState(0)
  const [step, setStep] = useState(-1) // -1 before it starts, the number of stops once it is done
  const [begun, setBegun] = useState(false)
  const box = useRef(null)
  const flow = flows[pick]

  useEffect(() => {
    if (begun) return
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) setBegun(true) }, { rootMargin: '0px 0px -35% 0px' })
    seen.observe(box.current)
    return () => seen.disconnect()
  }, [begun])

  useEffect(() => {
    if (!begun) return
    const still = calm(), last = flow.steps.length
    const go = (n) => { setStep(n); if (n < last) id = setTimeout(go, 1150, n + 1) }
    let id = setTimeout(go, still ? 0 : 250, still ? last : 0)
    return () => clearTimeout(id)
  }, [begun, flow])

  return (
    <div className="trace">
      <div className="trace__pick" role="group" aria-label="Choose a request to follow">
        {flows.map((f, i) => (
          <button key={f.id} type="button" aria-pressed={i === pick} onClick={() => { setPick(i); setStep(-1) }}><b>{f.who}</b><small>{f.project}</small></button>
        ))}
      </div>
      <ol className="trace__way" ref={box} key={flow.id}>
        {flow.steps.map(([room, text, own], i) => (
          <li key={room} data-state={i < step ? 'done' : i === step ? 'now' : 'wait'}>
            <span className="trace__stop" aria-hidden="true"><Icon name={icons[room]} size={18} /></span>
            <h3>{rooms[room].name}</h3>
            <p className="trace__tools">{rooms[room].tools}</p>
            <p>{own ?? text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
