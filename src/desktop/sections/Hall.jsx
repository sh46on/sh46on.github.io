import Button from '../ui/Button'
import { place } from '../building/plan'
import { profile, resume } from '../../data'

// The opening room. The name is sunlight, drawn by the 3D engine or in a still taken with it; the
// heading lies invisibly on top, so it can still be read out, searched and selected.
export default function Hall() {
  return (
    <section id="home" tabIndex={-1} className="room room--hall" style={place('home')} aria-label="Introduction">
      <div className="hall__still" aria-hidden="true" />
      <div className="frame hall" data-stop="home">
        <h1 className="hall__name"><span>Sharon K</span> <span>Varghese</span></h1>
        <div className="hall__text">
          <p className="hall__role"><b>{profile.now}</b> at {profile.company}, Kochi</p>
          <p className="hall__what">
            I build full-stack web products: React and Angular in front, Python and Django behind,
            shipped and looked after once they are live.
          </p>
          <div className="hall__go">
            <Button href="#work" kind="sun">See my work</Button>
            <Button href={resume} arrow="down" download>Download résumé</Button>
            <Button href="#contact">Contact me</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
