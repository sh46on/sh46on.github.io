/*
  The building, in metres. x runs to the right, y up, z towards the street.
  The facade is the plane z = 0 and every room is DEPTH deep behind it. All the daylight in
  the building comes through openings cut in that one wall (see facade.js), which is why a
  single texture can light every room.
*/
export const DEPTH = 8
export const ROOM = { hall: 0, stair: 1, shop: 2, gallery: 3, store: 4, court: 5, street: 6 }
export const MAT = { wall: 0, floor: 1, cut: 2, brass: 3, soffit: 4 }

const X = { left: -3, wall: 13, stair: 13.5, end: 48.5, shop0: 19, shop1: 31, gal1: 18.5 }
const Y = { ground: 0, low: 5.4, mid: 6, midTop: 11.4, hall: 12, top: 24 }
const STAIR_Z = -3.6 // the flight sits against the back wall; the strip in front of it is open to the ground

// Which part of the facade can light each room: [x0, y0, x1, y1].
export const cells = [
  [X.left, Y.hall, X.wall, Y.top],
  [X.stair, 0, X.end, Y.top],
  [X.shop0, 0, X.shop1, Y.low],
  [X.left, 0, X.gal1, Y.low],
  [X.left, Y.mid, X.wall, Y.midTop],
  [-26, -1, X.left - 0.5, 22],
  [-90, -1, 110, 60],
]

// ---- the stair: four landings, three metres apart, each one a job
export const RISE = 3 / 17
export const TREAD = 0.29
const LAND = 2.6
export const landings = [0, 1, 2, 3].map((i) => {
  const x0 = i === 0 ? X.stair : 18 + i * (17 * TREAD + LAND) - LAND
  return { y: 12 - 3 * i, x0, x1: i === 0 ? 18 : x0 + LAND }
})
const FOOT = landings[3].x1 + 17 * TREAD

export function stepTop(x) {
  for (const l of landings) {
    if (x <= l.x1) return l.y
    const n = Math.floor((x - l.x1) / TREAD + 1e-6)
    if (n < 17) return l.y - (n + 1) * RISE + 0
  }
  return 0
}
const stairCeil = (x) => (x < landings[1].x0 ? 21.5 : x < landings[2].x0 ? 18.5 : x < landings[3].x0 ? 15.5 : 12.5)

// ---- mesh
const corner = (d) => 1 - 0.52 * Math.exp(-Math.max(0, d) * 1.15)

// Darkening towards the edges of a box-shaped room. The facade side stays open.
const boxed = (x0, x1, y0, y1, z0 = -DEPTH) => (p, n) => {
  let a = 1
  if (!n[0]) a *= corner(p[0] - x0) * corner(x1 - p[0])
  if (!n[1]) a *= corner(p[1] - y0) * corner(y1 - p[1])
  if (!n[2]) a *= corner(p[2] - z0)
  return a
}

export function buildMesh() {
  const pos = [], nor = [], tag = [], idx = Array.from({ length: 7 }, () => []) // triangles sorted by room, so hidden rooms can be skipped

  // A grid of quads: corner o, edges u and v (normal = u x v), split at the given fractions.
  const quad = (o, u, v, room, mat, ao, us = [0, 1], vs = [0, 1]) => {
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...c)
    const n = c.map((k) => (Math.abs(k / l) < 1e-6 ? 0 : k / l))
    const base = pos.length / 3
    for (const b of vs) for (const a of us) {
      const p = [0, 1, 2].map((k) => o[k] + u[k] * a + v[k] * b)
      pos.push(...p); nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0)
      tag.push(room, mat, Math.round(255 * Math.min(1, Math.max(0, typeof ao === 'function' ? ao(p, n) : ao))), 0)
    }
    const w = us.length
    for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i + 1 < w; i++) {
      const k = base + j * w + i
      idx[room].push(k, k + 1, k + w, k + 1, k + w + 1, k + w)
    }
  }
  // Split positions: packed near both ends, where the corner shading changes fastest, and never
  // more than a metre apart, because the soft light is worked out per vertex.
  const cutsFor = (len) => {
    const near = [0, 0.25, 0.6, 1.1, 1.9].filter((d) => d < len / 2 - 0.1), a = near.at(-1), gaps = Math.max(1, Math.round(len - 2 * a))
    const cuts = [...near, ...Array.from({ length: gaps - 1 }, (_, i) => a + ((len - 2 * a) * (i + 1)) / gaps), ...near.map((d) => len - d).reverse()]
    return cuts.map((d) => d / len)
  }
  const back = (x0, x1, y0, y1, z, room, ao) => quad([x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], room, MAT.wall, ao, cutsFor(x1 - x0), cutsFor(y1 - y0))
  const floor = (x0, x1, z0, z1, y, room, ao, mat = MAT.floor) => quad([x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], room, mat, ao, cutsFor(x1 - x0), cutsFor(z1 - z0))
  const ceil = (x0, x1, z0, z1, y, room, ao) => quad([x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], room, MAT.soffit, ao, cutsFor(x1 - x0), cutsFor(z1 - z0))
  const faceR = (x, y0, y1, z0, z1, room, ao, mat = MAT.wall) => quad([x, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], room, mat, ao, cutsFor(z1 - z0), cutsFor(y1 - y0)) // faces +x
  const faceL = (x, y0, y1, z0, z1, room, ao, mat = MAT.wall) => quad([x, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], room, mat, ao, cutsFor(z1 - z0), cutsFor(y1 - y0)) // faces -x
  const front = (x0, x1, y0, y1, z, room, mat, ao) => quad([x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], room, mat, ao)

  const D = -DEPTH
  // hall, with a doorway through to the stair
  const door = { z0: -5.6, z1: -2.6, y1: 16.4 }
  {
    const a = boxed(X.left, X.wall, Y.hall, Y.top), r = ROOM.hall
    back(X.left, X.wall, Y.hall, Y.top, D, r, a)
    floor(X.left, X.wall, D, 0, Y.hall, r, a)
    ceil(X.left, X.wall, D, 0, Y.top, r, a)
    faceR(X.left, Y.hall, Y.top, D, 0, r, a)
    faceL(X.wall, Y.hall, Y.top, D, door.z0, r, a); faceL(X.wall, Y.hall, Y.top, door.z1, 0, r, a); faceL(X.wall, door.y1, Y.top, door.z0, door.z1, r, a)
  }
  { // the doorway's own thickness
    const r = ROOM.stair
    floor(X.wall, X.stair, door.z0, door.z1, Y.hall, r, 0.7); ceil(X.wall, X.stair, door.z0, door.z1, door.y1, r, 0.6)
    quad([X.wall, Y.hall, door.z0], [X.stair - X.wall, 0, 0], [0, door.y1 - Y.hall, 0], r, MAT.wall, 0.75)
    quad([X.stair, Y.hall, door.z1], [X.wall - X.stair, 0, 0], [0, door.y1 - Y.hall, 0], r, MAT.wall, 0.75)
  }
  // stair hall
  {
    const r = ROOM.stair
    const wallAo = (p) => corner(p[1] - stepTop(p[0])) * corner(stairCeil(p[0]) - p[1]) * corner(p[0] - X.stair) * corner(X.end - p[0])
    const strips = []
    landings.forEach((l, i) => {
      strips.push([l.x0, l.x1, l.y])
      for (let k = 0; k < 17; k++) strips.push([l.x1 + k * TREAD, l.x1 + (k + 1) * TREAD, l.y - (k + 1) * RISE])
      if (i === 3) strips.push([FOOT, X.end, 0])
    })
    for (const [x0, x1, y] of strips) {
      const c = stairCeil((x0 + x1) / 2)
      quad([x0, y, D], [x1 - x0, 0, 0], [0, c - y, 0], r, MAT.wall, (p) => corner(p[1] - y) * corner(c - p[1]) * corner(p[0] - X.stair) * corner(X.end - p[0]), x1 - x0 > 1 ? cutsFor(x1 - x0) : [0, 1], cutsFor(c - y))
    }
    const across = [0, 0.03, 0.1, 0.25, 0.5, 1]
    const deep = (p) => corner(p[2] - D)
    for (const [x0, x1, y] of strips) {
      if (y === 0) continue
      const land = x1 - x0 > 1
      if (y === Y.hall) { // the top landing runs right up to the street wall
        floor(x0, x1, D, 0, y, r, (p) => deep(p) * corner(p[0] - x0))
        faceR(x1, Y.mid, y, STAIR_Z, 0, r, (p) => corner(p[1] - Y.mid) * 0.9)
        quad([x1, y, D], [0, 0, STAIR_Z - D], [0, -RISE, 0], r, MAT.floor, (p) => deep(p) * (0.6 + 0.35 * ((p[1] - y + RISE) / RISE)), across)
        continue
      }
      // treads are darkest where they meet the riser behind them
      quad([x0, y, D], [0, 0, STAIR_Z - D], [x1 - x0, 0, 0], r, MAT.floor, (p) => deep(p) * (land ? 1 : 0.72 + 0.28 * ((p[0] - x0) / TREAD)), across, land ? cutsFor(x1 - x0) : [0, 1])
      quad([x1, y, D], [0, 0, STAIR_Z - D], [0, -RISE, 0], r, MAT.floor, (p) => deep(p) * (0.6 + 0.35 * ((p[1] - y + RISE) / RISE)), across) // riser below the front edge
      // the closed side of the flight, down to the ground or to the workshop roof
      const foot = x0 >= X.shop1 ? 0 : Y.mid
      quad([x0, foot, STAIR_Z], [x1 - x0, 0, 0], [0, y - foot, 0], r, MAT.wall, (p) => corner(p[1] - foot) * 0.94, [0, 1], cutsFor(y - foot))
    }
    // under the third landing the workshop has already ended, so its side comes down to the ground
    front(X.shop1, landings[2].x1, 0, Y.mid, STAIR_Z, r, MAT.wall, (p) => corner(p[1]) * 0.94)
    // a concrete string closes the ends of the steps, and a brass handrail runs the whole way down
    const run = 17 * TREAD, kerb = 0.1, band = 0.55, zs = STAIR_Z + 0.14
    const rail = [[14.1, 12.92]]
    landings.forEach((l, i) => {
      const flat = [[l.x0, l.y], [l.x1 - l.x0, 0, 0]], slope = [[l.x1, l.y], [run, -3, 0]]
      for (const [[x, y], u] of i ? [flat, slope] : [slope]) {
        const along = cutsFor(Math.hypot(...u))
        quad([x, y + kerb - band, zs], u, [0, band, 0], r, MAT.wall, 1, along)
        quad([x, y + kerb, zs], u, [0, 0, STAIR_Z - zs], r, MAT.wall, 1, along)
        quad([x + u[0], y + u[1] - 0.2, STAIR_Z], [-u[0], -u[1], 0], [0, kerb + 0.2, 0], r, MAT.wall, 0.8, along)
      }
      rail.push([l.x1, l.y + 0.92], [l.x1 + run, l.y - 3 + 0.92])
    })
    rail.push([46.5, 0.92])
    for (let i = 0; i + 1 < rail.length; i++) {
      const [x, y] = rail[i], u = [rail[i + 1][0] - x, rail[i + 1][1] - y, 0], along = cutsFor(Math.hypot(...u))
      quad([x, y, D + 0.1], u, [0, 0.045, 0], r, MAT.brass, 1, along)
      quad([x, y + 0.045, D + 0.1], u, [0, 0, -0.04], r, MAT.brass, 1, along)
    }
    ceil(X.stair, landings[1].x0, D, 0, 21.5, r, wallAo); ceil(landings[1].x0, landings[2].x0, D, 0, 18.5, r, wallAo); ceil(landings[2].x0, landings[3].x0, D, 0, 15.5, r, wallAo); ceil(landings[3].x0, X.end, D, 0, 12.5, r, wallAo)
    const drops = [[landings[1].x0, 18.5, 21.5], [landings[2].x0, 15.5, 18.5], [landings[3].x0, 12.5, 15.5]]
    for (const [x, y0, y1] of drops) faceL(x, y0, y1, D, 0, r, 0.85)
    faceR(X.stair, Y.hall, 21.5, D, door.z0, r, 0.8); faceR(X.stair, Y.hall, 21.5, door.z1, 0, r, 0.8); faceR(X.stair, door.y1, 21.5, door.z0, door.z1, r, 0.8)
    faceL(X.end, 0, 12.5, D, 0, r, boxed(X.stair, X.end, 0, 12.5))
    floor(X.shop1, X.end, STAIR_Z, 0, 0, r, (p) => corner(p[2] - STAIR_Z) * corner(X.end - p[0])); floor(FOOT, X.end, D, STAIR_Z, 0, r, deep)
    floor(X.stair, X.shop1, D, 0, Y.mid, r, (p) => corner(p[2] - STAIR_Z) * 0.9, MAT.wall) // workshop roof, seen from the stair
    faceR(X.stair, Y.mid, Y.hall, D, 0, r, 0.7)
  }
  // workshop: five bays between concrete fins
  {
    const r = ROOM.shop, a = boxed(X.shop0, X.shop1, 0, Y.low)
    const finD = 0.7, z1 = D + finD
    for (const [x0, x1] of bays()) {
      const bayAo = (p, n) => (n[2] ? corner((p[0] - x0) * 1.5) * corner((x1 - p[0]) * 1.5) : corner((p[2] - D) * 1.6)) * (n[1] ? 1 : corner(p[1]))
      back(x0, x1, 0, Y.low, D, r, bayAo)
      faceR(x0, 0, Y.low, D, z1, r, bayAo); faceL(x1, 0, Y.low, D, z1, r, bayAo)
    }
    const b = bays()
    front(X.shop0, b[0][0], 0, Y.low, z1, r, MAT.wall, a); front(b[4][1], X.shop1, 0, Y.low, z1, r, MAT.wall, a)
    for (let i = 0; i < 4; i++) quad([b[i][1], 0, z1], [b[i + 1][0] - b[i][1], 0, 0], [0, Y.low, 0], r, MAT.wall, a, [0, 1], cutsFor(Y.low))
    floor(X.shop0, X.shop1, D, 0, 0, r, a); ceil(X.shop0, X.shop1, z1, 0, Y.low, r, a)
    // side walls stop short of the street so the ground floor reads as one long passage
    faceR(X.shop0, 0, Y.low, D, -4.2, r, a); faceL(X.shop1, 0, Y.low, D, STAIR_Z, r, a)
    quad([X.gal1, 0, -4.2], [X.shop0 - X.gal1, 0, 0], [0, Y.low, 0], r, MAT.wall, 0.9, [0, 1], cutsFor(Y.low))
    floor(X.gal1, X.shop0, -4.2, 0, 0, r, 0.95); ceil(X.gal1, X.shop0, -4.2, 0, Y.low, r, 0.8)
  }
  // gallery
  {
    const r = ROOM.gallery, a = boxed(X.left, X.gal1, 0, Y.low)
    back(X.left, X.gal1, 0, Y.low, D, r, a); floor(X.left, X.gal1, D, 0, 0, r, a); ceil(X.left, X.gal1, D, 0, Y.low, r, a)
    faceL(X.gal1, 0, Y.low, D, -4.2, r, a)
    faceR(X.left, 0, Y.low, D, -4.2, r, a)
  }
  // store room between the gallery and the hall; only the cutaway view shows it
  {
    const r = ROOM.store, a = boxed(X.left, X.wall, Y.mid, Y.midTop)
    back(X.left, X.wall, Y.mid, Y.midTop, D, r, a); floor(X.left, X.wall, D, 0, Y.mid, r, a); ceil(X.left, X.wall, D, 0, Y.midTop, r, a)
    faceR(X.left, Y.mid, Y.midTop, D, 0, r, a); faceL(X.wall, Y.mid, Y.midTop, D, 0, r, a)
    // shelves
    for (let i = 0; i < 6; i++) {
      const x = -1.4 + i * 2.3
      for (let s = 0; s < 4; s++) { const y = Y.mid + 0.5 + s * 1.15; floor(x, x + 1.8, -6.6, -4.6, y, r, 0.9, MAT.wall); front(x, x + 1.8, y - 0.09, y, -4.6, r, MAT.wall, 1) }
      front(x - 0.08, x, Y.mid, Y.mid + 4.2, -4.6, r, MAT.wall, 1); front(x + 1.8, x + 1.88, Y.mid, Y.mid + 4.2, -4.6, r, MAT.wall, 1)
    }
  }
  // courtyard, open to the sky
  {
    const r = ROOM.court
    back(-26, X.left - 0.5, 0, 5.2, D, r, (p) => corner(p[1]) * corner(X.left - 0.5 - p[0]))
    floor(-26, X.left - 0.5, D, 0, 0, r, (p) => corner(p[2] - D) * corner(X.left - 0.5 - p[0]))
    faceL(X.left - 0.5, 0, Y.top, D, -4.2, r, (p) => corner(p[1]) * corner(p[2] - D)); faceL(X.left - 0.5, Y.low, Y.top, -4.2, 0, r, 0.95)
    quad([X.left - 0.5, 0, -4.2], [0.5, 0, 0], [0, Y.low, 0], ROOM.gallery, MAT.wall, 0.85)
    floor(X.left - 0.5, X.left, -4.2, 0, 0, ROOM.gallery, 0.95); ceil(X.left - 0.5, X.left, -4.2, 0, Y.low, ROOM.gallery, 0.8)
  }
  // the cut: what the section slices through, seen only from the street side
  {
    const c = (x0, x1, y0, y1) => front(x0, x1, y0, y1, 0, ROOM.street, MAT.cut, 1)
    c(X.left - 0.5, X.left, Y.low, Y.top + 0.6); c(X.left, X.stair, Y.top, Y.top + 0.6); c(X.wall, X.stair, Y.low, Y.top)
    c(X.left, X.wall, Y.midTop, Y.hall); c(X.wall, landings[0].x1, Y.mid, Y.hall); c(X.left, X.wall, Y.low, Y.mid); c(X.stair, X.shop1, Y.low, Y.mid)
    const c1 = [[X.stair, landings[1].x0, 21.5], [landings[1].x0, landings[2].x0, 18.5], [landings[2].x0, landings[3].x0, 15.5], [landings[3].x0, X.end + 0.5, 12.5]]
    c1.forEach(([x0, x1, y], i) => { c(x0, x1, y, y + 0.6); if (i < 3) c(x1 - 0.5, x1, c1[i + 1][2] + 0.6, y) })
    c(X.end, X.end + 0.5, 0, 12.5)
  }
  let at = 0
  const ranges = idx.map((list) => { const range = [at, list.length]; at += list.length; return range })
  return { pos: new Float32Array(pos), nor: new Int8Array(nor), tag: new Uint8Array(tag), idx: new Uint32Array(idx.flat()), ranges }
}

// Left and right edge of the workshop's five bays.
export function bays() {
  const fin = 0.28, w = (X.shop1 - X.shop0 - 0.5 * 2 - fin * 4) / 5
  return [0, 1, 2, 3, 4].map((i) => { const x = X.shop0 + 0.5 + i * (w + fin); return [x, x + w] })
}

export const spots = { X, Y, FOOT, STAIR_Z }
