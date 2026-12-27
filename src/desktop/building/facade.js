/*
  The openings in the street wall. Every word is cut right through it, so by day the sun prints
  the words inside the rooms and at night the rooms print them on the street.
  Units are metres in the plane of the facade. `scripts/bake.html` turns this drawing
  into public/building/facade.webp, a distance field the renderer reads.
*/
import { DEPTH, stepTop } from './world.js'

export const MAP = { x: -27.2, y: -0.8, w: 76.8, h: 25.6, range: 0.32 }

// Morning sun when the page opens: low, and well to the left. The name is cut where this light will
// carry it to the far end of the hall's back wall, just short of the corner.
export const SUNRISE = [-0.946, 0.6]
export const NAME = { x: 4.7, top: 16.95, cap: 1.62, gap: 0.22, w: 7.95 } // on the back wall
const nameX = NAME.x + DEPTH * SUNRISE[0]
const nameTop = NAME.top + DEPTH * SUNRISE[1]

export const words = [
  { room: 'hall', text: 'SHARON K', x: nameX, y: nameTop - NAME.cap, cap: NAME.cap },
  { room: 'hall', text: 'VARGHESE', x: nameX, y: nameTop - 2 * NAME.cap - NAME.gap, cap: NAME.cap },
  // one letter per flight of steps, coming down with the stair
  ...[...'EXPERIENCE'].map((ch, i) => {
    const x = 14.5 + i * 3.18
    return { room: 'stair', text: ch, x, y: stepTop(x + 0.6) + 4.5, cap: 2.7, centre: true }
  }),
  { room: 'shop', text: 'SKILLS', x: 21.6, y: 3.15, cap: 1.45 },
  { room: 'gallery', text: 'WORK', x: 11.3, y: 3.05, cap: 1.6 },
]

const FONT = '"Special Gothic Condensed One"'
const CAP = 0.7 // cap height of the typeface, as a share of its size

// Bridges hold the middles of A, O, P and R in place, as in any real stencil.
const bridges = {
  O: [[0.5, -0.05, 1.05]],
  A: [[0.5, -0.05, 0.42]],
  R: [[0.44, 0.3, 0.6]],
  P: [[0.44, 0.24, 0.56]],
}

export function drawFacade(g, ppm) {
  const X = (m) => (m - MAP.x) * ppm
  const Y = (m) => (MAP.y + MAP.h - m) * ppm
  g.fillStyle = '#000'
  g.fillRect(0, 0, MAP.w * ppm, MAP.h * ppm)
  for (const w of words) {
    const size = (w.cap / CAP) * ppm
    g.font = `${size}px ${FONT}`
    g.textBaseline = 'alphabetic'
    const track = size * 0.02
    let x = X(w.x)
    if (w.centre) x -= g.measureText(w.text).width / 2 - (0.62 * w.cap * ppm) / 2
    for (const ch of w.text) {
      const cw = g.measureText(ch).width
      g.fillStyle = '#fff'
      g.fillText(ch, x, Y(w.y))
      g.fillStyle = '#000'
      const b = size * 0.036
      for (const [cx, y0, y1] of bridges[ch] ?? []) g.fillRect(x + cw * cx - b / 2, Y(w.y + w.cap * y1), b, (y1 - y0) * w.cap * ppm)
      x += cw + track
    }
  }
  drawCourt(g, X, Y, ppm)
}

// The courtyard has no wall in front of it: open sky, and a rain tree that shades the garden wall.
function drawCourt(g, X, Y, ppm) {
  g.fillStyle = '#fff'
  g.fillRect(X(-27.2), Y(22), 23.7 * ppm, 23 * ppm)
  g.fillStyle = g.strokeStyle = '#000'
  g.fillRect(X(-27.2), Y(0), 23.7 * ppm, 2 * ppm)
  let seed = 46
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  g.lineCap = 'round'
  const leaf = (x, y, r, a) => { g.beginPath(); g.ellipse(X(x), Y(y), r * ppm, r * 0.46 * ppm, a, 0, 7); g.fill() }
  const grow = (x, y, a, len, w, depth) => {
    const bend = (rnd() - 0.5) * 0.5
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len
    g.lineWidth = w * ppm
    g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X((x + x2) / 2 + bend * len * 0.4), Y((y + y2) / 2), X(x2), Y(y2)); g.stroke()
    if (depth <= 3) for (let i = 0; i < 9; i++) { const t = rnd(), s = 0.75 * depth; leaf(x + (x2 - x) * t + (rnd() - 0.5) * s, y + (y2 - y) * t + (rnd() - 0.5) * s, 0.09 + rnd() * 0.13, rnd() * 3.14) }
    if (!depth) return
    const n = depth > 4 ? 2 : 2 + (rnd() > 0.45)
    for (let i = 0; i < n; i++) {
      const spread = 0.42 + rnd() * 0.5
      grow(x2, y2, a + (i - (n - 1) / 2) * spread + (rnd() - 0.5) * 0.3 - (Math.sin(a) < 0.25 ? Math.sign(Math.cos(a)) * -0.16 : 0), len * (0.7 + rnd() * 0.16), w * 0.64, depth - 1)
    }
  }
  grow(-15.4, -0.4, 1.66, 3.1, 0.42, 7)
}
