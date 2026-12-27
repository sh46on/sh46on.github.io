// One flight of stairs with its handrail, between two jobs on the plain page.
const steps = 9
const d = Array.from({ length: steps }, (_, i) => `H${(100 - ((i + 1) * 100) / steps).toFixed(2)}V${(34 + ((i + 1) * 66) / steps).toFixed(2)}`).join('')

export default function Flight() {
  return (
    <svg className="flight" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="flight__steps" d={`M100 34${d}H100Z`} />
      <path className="flight__rail" d="M100 3L0 69" />
    </svg>
  )
}
