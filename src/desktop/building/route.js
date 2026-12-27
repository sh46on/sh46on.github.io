/*
  The walk through the building, measured in screen heights of scrolling.
  At a stop the camera stands still and only the light moves; between stops it travels.
*/
import { clamp, lerp, rad, smooth } from './math.js'
import { ROOM, landings } from './world.js'
import { SUNRISE } from './facade.js'
import { LENGTH, legs, marks } from './plan.js'

const { hall, stair, shop, gallery, store, court, street } = ROOM

// d: distance to the wall the page's text is painted on. w, h: how much of that wall has to fit on screen.
const job = (i, dx, dy, w = 10.9) => ({ x: landings[i].x0 + dx, y: landings[i].y + dy, z: -0.5, d: 7.5, w, h: 5.76 })
export const stops = {
  home: { x: 7.9, y: 12.75, z: -1.3, yaw: -16.5, pitch: 12.7, d: 6.7, w: 12.9, h: 6.55 },
  job0: job(0, 6.15, 1.5, 11.9),
  job1: job(1, 5.2, 1.5),
  job2: job(2, 5.2, 1.5),
  job3: job(3, 5.2, 1.3),
  skills: { x: 25, y: 2.7, z: -0.5, d: 7.5, w: 13.7, h: 6.3 },
  work: { x: 11.8, y: 2.55, z: -0.5, d: 7.5, w: 11.6, h: 6.5 },
  earlier: { x: 2.6, y: 2.55, z: -0.5, d: 7.5, w: 11, h: 6.5 },
  about: { x: -9.2, y: 3, z: -0.5, d: 7.5, w: 11.6, h: 7 },
  papers: { x: -19.2, y: 3, z: -0.5, d: 7.5, w: 13.4, h: 7 },
  system: { x: 28.4, y: 7.7, z: 62, d: 62, w: 70, h: 35 },
  contact: { x: 5.2, y: 17.75, z: 12.6, d: 12.18, w: 17.2, h: 8.6 },
}

// Points the camera passes on its way from a stop: [t, x, y, z, yaw, pitch].
const via = {
  home: [[0.26, 7.2, 13.1, -1.5, -42, 4], [0.52, 12.3, 13.7, -4, -80, -5], [0.72, 15.9, 13.9, -2.9, -58, -11]],
  job3: [[0.2, 44.6, 3, -1.1, 30, 0], [0.42, 41, 1.75, -1.8, 80, 0], [0.7, 32, 1.7, -1.75, 74, 1]],
  skills: [[0.5, 18.4, 2.2, -1.1, 34, 0]],
  work: [[0.5, 7.2, 2.5, -0.7, 16, 0]],
  earlier: [[0.5, -3.6, 2.1, -1.5, 52, 1]],
  about: [[0.5, -14.6, 3, -0.6, 14, 1]],
  papers: [[0.34, -13, 4.6, 12, 4, 2], [0.7, 14, 7.8, 48, 2, 0]],
  system: [[0.45, 20, 9.4, 52, 0, 0]],
}

const view = (p) => ({ x: p.x, y: p.y, z: p.z, yaw: (p.yaw ?? 0) * rad, pitch: (p.pitch ?? 0) * rad })

// Smooth curve through the given points that never overshoots (monotone cubic, at rest at both ends).
function curve(ts, vs) {
  const n = ts.length, d = [], m = new Array(n).fill(0)
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]))
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  return (t) => {
    let i = 0
    while (i < n - 2 && t > ts[i + 1]) i++
    const h = ts[i + 1] - ts[i], u = clamp((t - ts[i]) / h), u2 = u * u, u3 = u2 * u
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * vs[i + 1] + (u3 - u2) * h * m[i + 1]
  }
}

const spans = []
{
  let at = 0
  legs.forEach((leg, i) => {
    if (Array.isArray(leg)) {
      const [id, len] = leg
      spans.push({ from: at, to: (at += len), a: id, b: id, cam: () => view(stops[id]) })
      return
    }
    const a = legs[i - 1][0], b = legs[i + 1][0], mid = via[a] ?? []
    const points = [view(stops[a]), ...mid.map(([, x, y, z, yaw, pitch]) => view({ x, y, z, yaw, pitch })), view(stops[b])]
    const ts = [0, ...mid.map(([t]) => t), 1]
    const c = Object.fromEntries(['x', 'y', 'z', 'yaw', 'pitch'].map((k) => [k, curve(ts, points.map((p) => p[k]))]))
    spans.push({ from: at, to: (at += leg), a, b, cam: (t) => ({ x: c.x(t), y: c.y(t), z: c.z(t), yaw: c.yaw(t), pitch: c.pitch(t) }) })
  })
}

const fovOf = (stop, aspect) => 2 * Math.atan(Math.max(stop.h / 2, stop.w / 2 / aspect) / stop.d)

// Straight-line keyframes with soft corners.
const track = (keys) => (s) => {
  let i = 0
  while (i < keys.length - 2 && s > keys[i + 1][0]) i++
  const [s0, a] = keys[i], [s1, b] = keys[i + 1]
  return lerp(a, b, smooth((s - s0) / (s1 - s0)))
}
const M = marks
const sunX = track([[0, SUNRISE[0]], [M.home[1], -0.82], [M.job0[0], -0.274], [M.job3[1], -0.16], [M.skills[1], 0.1], [M.work[0], 0.2], [M.work[1], 0.3], [M.earlier[1], 0.42], [M.about[0], 0.5], [M.papers[1], 0.62]])
const sunY = track([[0, SUNRISE[1]], [M.home[1], 1.18], [M.job3[1], 1.32], [M.skills[1], 1.1], [M.work[0], 0.66], [M.work[1], 0.58], [M.earlier[1], 0.46], [M.about[0], 0.34], [M.papers[1], 0.16]])
const tod = track([[0, 0], [M.home[1], 0.14], [M.job3[1], 0.42], [M.skills[1], 0.55], [M.work[1], 0.66], [M.earlier[1], 0.72], [M.about[1], 0.8], [M.papers[1], 0.87], [M.system[0] - 0.25, 1]])
const night = track([[M.papers[1] + 0.25, 0], [M.system[0] - 0.25, 1]])
const curtain = track([[M.system[1] + 0.05, 0], [M.system[1] + 0.72, 1]])
const air = track([[0, 2.2], [M.home[1], 1.6], [M.home[1] + 0.45, 0.25], [M.home[1] + 0.85, 1.15], [M.job3[1], 1], [M.job3[1] + 0.5, 0.8], [M.skills[0], 0.35], [M.skills[1], 0.35], [M.work[0], 0.9], [M.earlier[1], 0.9], [M.earlier[1] + 0.5, 0]])

// Pale walls away from the bright hall: the eye opens up, as it would in a real building.
const adapt = track([[M.home[1] + 0.3, 1], [M.job0[0], 1.42], [M.job3[1], 1.42], [M.skills[0], 1.55], [M.work[0] - 0.4, 1.8], [M.earlier[1], 1.95], [M.about[0] - 0.25, 1]])

// Rooms worth drawing on each leg, nearest first, and the room whose beams hang in the air.
function rooms(s, x) {
  if (s <= M.home[1]) return [[hall, stair], hall]
  if (s < M.job0[0]) return [x < 13 ? [hall, stair] : [stair, hall], x < 10.6 ? hall : stair]
  if (s <= M.job3[1]) return [s > M.job2[0] ? [stair, shop, gallery, court, hall] : [stair, hall], stair]
  if (s < M.skills[0]) return [[stair, shop, gallery, court, hall], x > 31 ? stair : shop]
  if (s <= M.work[0]) return [[shop, gallery, court, stair], x > 18.8 ? shop : gallery]
  if (s <= M.earlier[1]) return [[gallery, court, shop], gallery]
  if (s <= M.papers[1]) return [x > -3 ? [gallery, court] : [court, gallery], gallery]
  return [[court, gallery, shop, stair, hall, store, street], -1]
}

// Everything the renderer needs at scroll position s (in screen heights).
export function sceneAt(s, aspect) {
  s = clamp(s, 0, LENGTH)
  const span = spans.find((p) => s <= p.to) ?? spans.at(-1)
  const t = clamp((s - span.from) / (span.to - span.from))
  const cam = span.cam(t), a = stops[span.a], b = stops[span.b]
  cam.fov = lerp(fovOf(a, aspect), fovOf(b, aspect), smooth(t))
  cam.pin = lerp(a.d, b.d, smooth(t))
  const [see, room] = rooms(s, cam.x)
  const noon = (i) => { // one shutter after another as the workshop's stop goes by
    const u = (s - M.skills[0]) / (M.skills[1] - M.skills[0])
    return clamp(smooth((s - M.skills[0] + 0.5) / 0.5) * smooth((M.skills[1] + 0.55 - s) / 0.5)) * (0.16 + 0.84 * smooth(1.45 - Math.abs(u * 5.2 - 0.35 - i) * 1.05))
  }
  const c = curtain(s)
  return {
    s, cam, adapt: adapt(s), stay: span.a === span.b ? span.a : null, a: span.a, b: span.b, t,
    slope: [sunX(s), sunY(s)], leaf: [4.5, 0.5, 0.6, 2.4], tod: tod(s), night: night(s), see, room, dust: 0.0042 * air(s),
    open: [0, 0, 0, 0, 0, 0, 0], shut: [0, 1, 2, 3, 4].map(noon), power: [1, 1, 1, 1, 1, 1, 1],
    outdoors: s > M.job3[1] ? 1 : 0, face: s > M.system[1] ? 1 : 0, lift: -25.4 * (1 - c), street: smooth(c * 2.2),
  }
}
export const restAt = (id, aspect) => ({ ...view(stops[id]), fov: fovOf(stops[id], aspect), d: stops[id].d })
