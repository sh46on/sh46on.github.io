/*
  Where the light is. By day each opening in the facade throws a patch of sun somewhere in its
  room; that patch then acts as a lamp, which is what fills the rest of the room. By night the
  rooms have lamps of their own.
*/
import { clamp, lerp, mix, smooth } from './math.js'
import { MAP, words } from './facade.js'
import { DEPTH, ROOM, bays, spots, stepTop } from './world.js'

const { X, Y } = spots

// sun, sky, zenith and horizon colours through the day (tod 0 = morning, 1 = nightfall)
const HOURS = [
  [0.0, [5.7, 3.85, 2.2], [0.108, 0.120, 0.134], [0.35, 0.42, 0.5], [0.8, 0.72, 0.6]],
  [0.3, [5.0, 3.75, 2.5], [0.125, 0.137, 0.150], [0.35, 0.45, 0.58], [0.75, 0.78, 0.78]],
  [0.5, [5.2, 4.2, 3.0], [0.130, 0.140, 0.150], [0.35, 0.45, 0.58], [0.75, 0.78, 0.78]],
  [0.68, [4.9, 3.0, 1.45], [0.110, 0.115, 0.125], [0.3, 0.36, 0.45], [0.9, 0.66, 0.42]],
  [0.84, [4.2, 1.75, 0.58], [0.078, 0.075, 0.088], [0.13, 0.15, 0.23], [0.85, 0.36, 0.14]],
  [1.0, [0, 0, 0], [0.012, 0.015, 0.022], [0.006, 0.008, 0.014], [0.03, 0.028, 0.034]],
]

export function hour(t) {
  let i = 0
  while (i < HOURS.length - 2 && t > HOURS[i + 1][0]) i++
  const a = HOURS[i], b = HOURS[i + 1]
  const k = clamp((t - a[0]) / (b[0] - a[0]))
  return { sun: mix(a[1], b[1], k), sky: mix(a[2], b[2], k), top: mix(a[3], b[3], k), low: mix(a[4], b[4], k) }
}

// Two finishes for the same building: dark concrete, or pale concrete in full daylight.
export const FINISH = {
  dark: { wall: [0.25, 0.245, 0.236], floor: [0.255, 0.052, 0.031], sun: 1, sky: 1, again: 1.5, expo: 1.15, cut: 0.006 },
  light: { wall: [0.72, 0.69, 0.63], floor: [0.37, 0.085, 0.05], sun: 0.6, sky: 2.7, again: 2.1, expo: 1.0, cut: 0.03 },
}
export function finish(k) {
  const a = FINISH.dark, b = FINISH.light
  return Object.fromEntries(Object.keys(a).map((n) => [n, Array.isArray(a[n]) ? mix(a[n], b[n], k) : lerp(a[n], b[n], k)]))
}

// Share of a facade rectangle that is open, from a small copy of the distance field.
export function measure(image) {
  const w = 768, h = 256
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(image, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h).data
  return ([x0, y0, x1, y1]) => {
    const px = (x) => clamp(Math.round(((x - MAP.x) / MAP.w) * w), 0, w)
    const py = (y) => clamp(Math.round((1 - (y - MAP.y) / MAP.h) * h), 0, h)
    let n = 0, open = 0
    for (let j = py(y1); j < py(y0); j++) for (let i = px(x0); i < px(x1); i++) { n++; if (d[(j * w + i) * 4] > 127) open++ }
    return n ? open / n : 0
  }
}

export function openings(coverage) {
  const cell = (x0, y0, x1, y1) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, open: coverage([x0, y0, x1, y1]) * (x1 - x0) * (y1 - y0) })
  const rooms = Array.from({ length: 7 }, () => [])
  const name = words.filter((w) => w.room === 'hall')
  for (const w of name) for (let i = 0; i < 4; i++) rooms[ROOM.hall].push(cell(w.x + i * 2, w.y, w.x + (i + 1) * 2, w.y + w.cap))
  for (const w of words.filter((v) => v.room === 'stair')) rooms[ROOM.stair].push(cell(w.x - 0.6, w.y, w.x + 2, w.y + w.cap))
  for (const [room, n, step] of [['shop', 3, 1.6], ['gallery', 4, 1.25]]) {
    const w = words.find((v) => v.room === room)
    for (let i = 0; i < n; i++) rooms[ROOM[room]].push(cell(w.x + i * step, w.y, w.x + (i + 1) * step, w.y + w.cap))
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) rooms[ROOM.court].push(cell(-26 + i * 5.6, 1 + j * 4.5, -26 + (i + 1) * 5.6, 5.5 + j * 4.5))
  return rooms
}

const SKYLIGHT = 26
const warm = [1, 0.6, 0.3]
const LAMPS = [
  [[1, 15.2, -6.4, 26], [6.5, 15.2, -6.4, 26], [11, 15.2, -6.4, 22], [4, 21, -4, 30]],
  [[15.5, 15.4, -5, 18], [21, 13.6, -5, 18], [27, 11, -5, 18], [33, 8.6, -5, 18], [39, 5.6, -5, 16], [45, 3, -5, 14]],
  [[21, 4.2, -5.4, 13], [25, 4.2, -5.4, 13], [29, 4.2, -5.4, 13]],
  [[-0.5, 4.2, -5.4, 13], [5, 4.2, -5.4, 13], [10.5, 4.2, -5.4, 13], [16, 4.2, -5.4, 13]],
  [[0, 10.3, -2.6, 15], [5, 10.3, -2.6, 15], [10, 10.3, -2.6, 15]],
  [[-6, 3.4, -6, 6]],
  [],
]

const floorAt = (room, x, z) => (room === ROOM.hall ? Y.hall : room === ROOM.stair ? (z < spots.STAIR_Z ? stepTop(x) : 0) : 0)

/*
  Fills the two uniform arrays the shaders read: eight lamps per room.
  pos: x, y, z and how the lamp faces (0 = off the back wall, 1 = off the floor, 2 = every way).
*/
export function lamps(out, { cells, slope, sun, sky, fin, night, power, shut, camX }) {
  const { pos, col } = out
  col.fill(0)
  const sz = 1 / Math.hypot(slope[0], slope[1], 1)
  for (let r = 0; r < 7; r++) {
    let k = r * 8
    const end = k + 8
    if (night < 1) {
      let list = cells[r]
      if (r === ROOM.stair) {
        list = [...list].sort((a, b) => Math.abs(a.x - camX) - Math.abs(b.x - camX)).slice(0, 7)
        pos.set([16.4, 20.6, -5, 2], k * 4); col.set(sky.map((v) => v * SKYLIGHT * (1 - night)), k * 4); k++ // a skylight over the top landing
      }
      for (const c of list) {
        if (k >= end || !c.open) continue
        const ky = Math.max(slope[1], 0.02)
        const land = (floorY) => (c.y - floorY) / ky
        let t = land(floorAt(r, c.x - DEPTH * 0.7 * slope[0], -DEPTH * 0.7))
        const onFloor = smooth((DEPTH + 0.9 - t) / 1.6)
        t = Math.min(t, DEPTH)
        const o = k * 4
        pos[o] = c.x - t * slope[0]
        pos[o + 1] = Math.max(c.y - t * slope[1], floorAt(r, c.x - t * slope[0], -t)) + 0.06
        pos[o + 2] = -t + 0.06
        pos[o + 3] = onFloor
        const alb = mix(fin.wall, fin.floor, onFloor)
        for (let i = 0; i < 3; i++) col[o + i] = (alb[i] * sun[i] * c.open * sz * fin.again * (1 - night)) / Math.PI
        k++
      }
      if (r === ROOM.shop) bays().forEach(([x0, x1], i) => {
        if (k >= end) return
        const o = k * 4
        pos[o] = (x0 + x1) / 2; pos[o + 1] = 4.2; pos[o + 2] = -7.3; pos[o + 3] = 0
        for (let j = 0; j < 3; j++) col[o + j] = fin.wall[j] * sun[j] * shut[i] * 0.3 * fin.again * (1 - night)
        k++
      })
    }
    if (night > 0) for (const [x, y, z, w] of LAMPS[r]) {
      if (k >= end) break
      const o = k * 4
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; pos[o + 3] = 2
      for (let i = 0; i < 3; i++) col[o + i] = warm[i] * w * power[r] * night * 0.16
      k++
    }
  }
}

export { X }
