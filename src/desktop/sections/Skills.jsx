import { useEffect, useState } from 'react'
import { place } from '../building/plan'
import { skills } from '../../data'

const tools = skills.filter((g) => g.title !== 'How I work')
const habits = skills.find((g) => g.title === 'How I work')
// The part of each bay the camera can see, in metres: [left, width].
const seen = [[19.62, 1.5], [21.92, 1.66], [24.14, 1.72], [26.5, 1.66], [28.98, 1.5]]
const fins = [19.17, 21.62, 23.97, 26.13, 28.48, 30.75] // clear of the tie holes

// Tools hang in the bays between the concrete ribs. The ribs, which hold the roof up, are the habits.
export default function Skills() {
  const [open, setOpen] = useState(-1)
  useEffect(() => { window.__stage?.pickBay(open) }, [open])
  return (
    <section id="skills" tabIndex={-1} className="room room--shop" style={place('skills')} aria-labelledby="skills-title">
      <div className="frame shop" data-stop="skills">
        <header className="room__head">
          <h2 id="skills-title" className="title">Skills</h2>
          <p className="note">What I use at work and in my own projects.</p>
        </header>
        <ul className="bays" onPointerLeave={() => setOpen(-1)}>
          {tools.map((g, i) => (
            <li key={g.title} className="bay" style={{ '--l': seen[i][0], '--w': seen[i][1], '--i': i }} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
              <h3 className="bay__title">{g.title}</h3>
              <p className="bay__note">{g.note}</p>
              <ul className="bay__list">{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
            </li>
          ))}
        </ul>
      </div>
      <div className="frame ribs" data-stop="habits" data-at="skills" data-depth="6.8">
        <h3 className="ribs__title">How I work</h3>
        <ul className="ribs__list">
          {habits.items.map((t, i) => <li key={t} style={{ '--l': fins[i] }}><span>{t}</span></li>)}
        </ul>
      </div>
    </section>
  )
}
