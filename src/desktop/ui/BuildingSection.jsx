/*
  The building cut open, in metres, with the request drawn as a brass line from room to room.
  On the plain page this is the whole picture. In the 3D view only the line is shown, lying
  exactly over the rendered building.
*/
const shapes = {
  hall: 'M-3 24h16v-12h-16z',
  stair: 'M13.5 21.5h9.4v-3h7.6v-3h7.5v-3h10.5V0h-3L18 12h-4.5z',
  store: 'M-3 11.4h16V6h-16z',
  gallery: 'M-3 5.4h21.5V0H-3z',
  shop: 'M19 5.4h12V0H19z',
}

// For each flow, one leg per step: the first is where it starts, the rest lead to the next room.
const wires = {
  keqa: [[[5, 13]], [[5, 13], [18, 13], [22.93, 10], [25.6, 10], [28.4, 8.3]], [[28.4, 8.3], [28.4, 1.2], [25, 1.2]], [[25, 1.2], [8, 1.2]], [[8, 1.2], [8, -1.08]]],
  dqd: [[[5, 13]], [[5, 13], [13.25, 13]], [[13.25, 13], [18, 13], [22.93, 10], [25, 10]], [[25, 10], [25, 5.7], [5, 5.7], [5, 7.2]], [[5, 7.2], [-2.2, 7.2], [-2.2, -1.08]]],
  loveland: [[[5, 13]], [[5, 13], [-2.2, 13], [-2.2, 1.2], [8, 1.2]], [[8, 1.2], [8, -1.08]]],
  site: [[[25, 1.2]], [[25, 1.2], [13.25, 1.2], [13.25, 13], [5, 13]], [[5, 13], [5, 7.2]], [[5, 7.2], [-2.2, 7.2], [-2.2, -1.08]]],
}

export default function BuildingSection({ flow, route, step }) {
  const state = (id) => { const n = route.indexOf(id); return n < 0 ? 'off' : n === step ? 'now' : n < step ? 'on' : 'wait' }
  return (
    <svg className="cutaway" viewBox="-6 -26 58 31" role="img" aria-label="The building cut open, with the rooms this request passes through lit up">
      <g transform="scale(1 -1)">
        {Object.entries(shapes).map(([id, d]) => <path key={id} className="cutaway__room" data-state={state(id)} d={d} />)}
        <path className="cutaway__steps" d="M18 12l4.93-3h2.6l4.93-3h2.6l4.93-3h2.6l4.93-3" />
        <g key={flow}>
          {wires[flow].map((points, i) => (
            <g key={i} className={i === step ? 'is-now' : i < step ? 'is-on' : ''}>
              <path className="cutaway__wire" pathLength="1" d={`M${points.join('L')}`} />
              <circle className="cutaway__stop" cx={points.at(-1)[0]} cy={points.at(-1)[1]} r=".34" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}
