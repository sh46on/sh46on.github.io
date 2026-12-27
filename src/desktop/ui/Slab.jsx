/*
  A floor between two rooms of the plain page. Coming up from below you look down on it, at eye
  level you see its edge, and once it is above you it is the next room's ceiling. It is three flat
  boxes and one CSS animation tied to scrolling, so it runs without any JavaScript (see plain.css).
  The floor lies behind the page's text; the edge and the ceiling pass in front of it.
*/
export default function Slab({ word }) {
  return (
    <div className="slab" aria-hidden="true">
      <div className="slab__turn">
        <div className="slab__floor">{word && <i className="slab__light" data-word={word} />}</div>
      </div>
      <div className="slab__turn slab__turn--front">
        <div className="slab__under" />
        <div className="slab__edge" />
      </div>
    </div>
  )
}
