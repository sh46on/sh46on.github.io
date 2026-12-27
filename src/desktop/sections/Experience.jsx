import { Fragment } from 'react'
import Flight from '../ui/Flight'
import { place } from '../building/plan'
import { experience, profile } from '../../data'

// Four landings of one staircase, the newest job at the top. The handrail is the timeline.
const at = [{ x: 13.5, y: 12 }, { x: 22.93, y: 9 }, { x: 30.46, y: 6 }, { x: 37.99, y: 3 }]

export default function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="room room--stair" style={place('experience')} aria-labelledby="experience-title">
      <header className="frame room__head stair__head" data-stop="steps" data-at="job0">
        <h2 id="experience-title" className="title">Experience</h2>
        <p className="note"><span suppressHydrationWarning>{profile.experience}</span> in software so far, newest first.</p>
      </header>
      {experience.map((job, i) => (
        <Fragment key={job.role}>
          {i > 0 && <Flight />}
          <article className={`frame job job--${i} ${job.current ? 'job--now' : ''}`} data-stop={`job${i}`} style={{ '--ax': at[i].x, '--ay': at[i].y }}>
            <h3 className="job__role">{job.role}</h3>
            <div className="job__rail">
              <p className="job__when mono">{job.when.replace('—', '–')}</p>
              <p className="job__org">{job.org}<span>{job.place}</span></p>
              {job.current && <p className="job__current">Current role</p>}
            </div>
            <ul className="job__points">
              {job.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </article>
        </Fragment>
      ))}
    </section>
  )
}
