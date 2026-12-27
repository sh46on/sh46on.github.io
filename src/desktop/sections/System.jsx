import { useEffect, useRef, useState } from 'react'
import BuildingSection from '../ui/BuildingSection'
import { place } from '../building/plan'
import { flows, rooms } from '../../data'

const LIT = ['hall', 'stair', 'shop', 'gallery', 'store', 'court'] // same order as the lamps in the 3D scene
// Where each room's label goes on the section, in metres from the front door: [x, y, width].
const spots = { hall: [-2.2, 22.6, 14], door: [13.9, 18.2, 8.6], stair: [24.6, 13.6, 11], store: [-2.2, 10.9, 14], gallery: [-2.2, 4.9, 15], shop: [19.6, 4.9, 11], ground: [9, -0.72, 44] }

export default function System({ arrived }) {
  const [pick, setPick] = useState(0)
  const [step, setStep] = useState(-1) // -1 before the walk-through starts, steps.length once it is done
  const [begun, setBegun] = useState(false)
  const box = useRef(null), plan = useRef(null)
  const flow = flows[pick]
  const route = flow.steps.map(([room]) => room)
  const here = route[step]

  // Begin once the drawing can be seen. In the 3D view every block is always somewhere on the
  // screen, so there it also has to wait until you have arrived.
  useEffect(() => {
    const stage = document.documentElement.classList.contains('stage')
    if (begun || (stage && !arrived)) return
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) setBegun(true) }, { rootMargin: '0px 0px -40% 0px' })
    seen.observe(stage ? box.current : plan.current)
    return () => seen.disconnect()
  }, [begun, arrived])

  // Walk the request through the rooms, and again after each choice.
  useEffect(() => {
    if (!begun) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const go = (n) => { setStep(n); if (n < flow.steps.length) timer = setTimeout(go, 1500, n + 1) }
    let timer = setTimeout(go, still ? 0 : 350, still ? flow.steps.length : 0)
    return () => clearTimeout(timer)
  }, [begun, flow])

  // The same rooms light up in the 3D scene.
  useEffect(() => {
    const lamps = () => {
      const way = flow.steps.map(([room]) => room)
      const on = LIT.map((r) => (r === way[step] ? 1.75 : r === 'court' ? 0.6 : way.includes(r) && way.indexOf(r) <= step ? 1.05 : 0.14))
      window.__stage?.setLamps([...on, 1])
    }
    lamps()
    window.addEventListener('stage', lamps)
    return () => window.removeEventListener('stage', lamps)
  }, [flow, step])

  return (
    <section id="system" tabIndex={-1} className="room room--night room--system" style={place('system')} aria-labelledby="system-title">
      <div className="frame system" data-stop="system" ref={box}>
        <header className="room__head">
          <h2 id="system-title" className="title">The system behind the work</h2>
          <p className="note">Every room here does one job. Pick a visitor and follow the lights.</p>
        </header>
        <div className="system__pick" role="group" aria-label="Choose a request to follow">
          {flows.map((f, i) => (
            <button key={f.id} type="button" aria-pressed={i === pick} onClick={() => { setPick(i); setStep(-1) }}>
              <b>{f.who}</b><span>{f.project}</span>
            </button>
          ))}
        </div>
        <div className="system__plan" ref={plan}>
          <BuildingSection flow={flow.id} route={route} step={step} />
          <ul className="system__rooms" aria-hidden="true">
            {Object.entries(rooms).map(([id, r]) => {
              const n = route.indexOf(id)
              return (
                <li key={id} className={`${id === here ? 'is-now' : ''} ${n >= 0 && n <= step ? 'is-on' : ''}`} style={{ '--l': spots[id][0], '--t': spots[id][1], '--w': spots[id][2] }}>
                  <b>{r.name}</b><span className="mono">{r.tools}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <ol className="system__steps" key={flow.id}>
          {flow.steps.map(([room, text], i) => (
            <li key={room} className={i === step ? 'is-now' : i < step ? 'is-done' : ''}>
              <b>{rooms[room].name}</b>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
