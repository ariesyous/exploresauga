import { facade } from './architecture.ts'
import { type Batch, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, Road, World } from './world.ts'

// Extend the western deck to cover the cycle tunnel as well as Mississauga
// Road. OSM splits the track only over the roadway. Trim its two approaches
// without mutating the input or draping a second track down into the tunnel.
export function portTracks(r: Road): Road {
  if (r.kind !== 'rail' || r.name !== 'Oakville Subdivision') return r
  const p = r.p.map(([x, z]): Point => {
    if (z < -5750 || z > -5732) return [x, z]
    const end = x >= -562.5 && x <= -560.5 ? -580 : x >= -549 && x <= -547.5 ? -544 : x
    return [end, z + 0.0464 * (end - x)]
  })
  return { ...r, p }
}

type Span = {
  start: Point
  end: Point
  level: number
  north: number
  floorX: number
  depth: number
  piers: number[]
}

function railway(g: Batch, world: World, span: Span) {
  const {
    start: [a, b],
    end: [c, d],
    level,
    north,
    floorX,
    depth,
    piers,
  } = span
  const x = (a + c) / 2,
    z = (b + d) / 2,
    half = Math.hypot(c - a, d - b) / 2
  const yaw = Math.atan2(c - a, d - b)
  const vAt = (xx: number) => (xx - x) / Math.sin(yaw)
  // Foundation origin lies inside the opening. Non-positive footing heights
  // are then draped independently down to each bank.
  const floorZ = z + vAt(floorX) * Math.cos(yaw)
  const offset = level - 150 - elevation(floorX, floorZ)
  const first = g.positions.length
  const f = facade(g, x, z, yaw)
  const point = (u: number, v: number): Point => {
    const [px, , pz] = f.p(u, 0, v)
    return [px, pz]
  }
  const strip = (u: number, y: number, w: number, h: number, color: number) =>
    f.box(u, offset + y, 0, w, h, 2 * half, color)
  const web = 0x764739,
    flange = 0x4b3732,
    steel = 0xa5a8a6,
    concrete = 0xb6b0a5
  const left = -north - 2.6,
    right = 6.6,
    width = right - left,
    middle = (right + left) / 2
  strip(middle, -0.22, width, 0.41, 0x625a50)
  // Three mapped tracks. The north track swings farther from the centre
  // track on the Credit River crossing than at the Hurontario overpass.
  for (const u of [-north, 0, 4]) {
    const ties = Math.ceil((half * 2) / 0.69)
    for (let i = 0; i < ties; i++)
      f.box(u, offset + 0.014, ((2 * i + 1) / ties - 1) * half, 2.74, 0.072, 0.205, 0x514335)
    for (const side of [-1, 1]) {
      strip(u + side * 0.7175, 0.102, 0.076, 0.115, steel)
      strip(u + side * 1.03, -depth / 2, 0.14, depth - 0.25, web)
      strip(u + side * 1.03, -depth + 0.065, 0.48, 0.13, flange)
      strip(u + side * 1.03, -0.43, 0.47, 0.114, flange)
    }
  }
  for (const side of [left + 0.17, right - 0.17]) {
    strip(side, 0.03, 0.64, 0.09, 0x8e908a)
    for (const h of [0.62, 1.16]) strip(side, h, 0.059, 0.054, steel)
    const n = Math.ceil((half * 2) / 2.2)
    for (let i = 0; i <= n; i++) {
      const v = ((2 * i) / n - 1) * half
      f.box(side, offset + 0.58, v, 0.062, 1.16, 0.062, steel)
      f.box(side, offset - depth / 2, v, 0.14, depth, 0.09, flange)
    }
    strip(side, -0.41, 0.13, 0.71, web)
  }
  for (let v = -half + 1.2; v < half; v += 3.55)
    f.box(middle, offset - depth * 0.54, v, width - 0.85, depth * 0.44, 0.147, flange)
  const barrier = (a: number, b: number, low: number, high: number) => {
    world.obstacle({
      p: [point(left, a), point(right, a), point(right, b), point(left, b)],
      minHeight: low,
      height: high,
    })
  }
  for (const px of [a + 0.72, ...piers, c - 0.72]) {
    const v = vAt(px)
    const cap = offset - depth - 0.22
    f.box(middle, offset - depth - 0.11, v, width + 0.15, 0.32, 1.69, concrete)
    f.box(middle, (cap - 0.55) / 2, v, width - 0.52, cap + 0.55, 1.02, 0x9c9488, types.concrete)
    for (const u of [left + 0.37, right - 0.37]) {
      f.box(u, (cap - 0.58) / 2, v, 0.91, cap + 0.58, 1.22, concrete)
      f.box(u, offset - 0.65, v, 0.63, 1.46, 1.94, concrete)
      f.box(u, offset + 0.12, v, 0.76, 0.21, 2.08, 0xd2cabe)
    }
    barrier(v - 0.55, v + 0.55, 0, Math.max(0.18, level - 150 - elevation(...point(middle, v))))
  }
  const panels = Math.ceil(half)
  for (let i = 0; i < panels; i++) {
    const a = ((2 * i) / panels - 1) * half,
      b = ((2 * (i + 1)) / panels - 1) * half
    const rise = level - 150 - elevation(...point(middle, (a + b) / 2))
    if (rise > depth + 0.15) barrier(a, b, rise - depth, rise + 0.24)
  }
  g.foundation(first, floorX, floorZ)
}

export function portRail(g: Batch, world: World, ix: number) {
  if (ix === -1) {
    railway(g, world, {
      start: [-580, -5742.88],
      end: [-544, -5741.27],
      level: 84.96,
      north: 6.57,
      floorX: -554,
      depth: 1.19,
      piers: [-563],
    })
    railway(g, world, {
      start: [-402, -5734.5],
      end: [-318.5, -5731],
      level: 84.41,
      north: 7,
      floorX: -360,
      depth: 1.72,
      piers: [-381, -360, -339],
    })
  }
  if (ix === 0)
    railway(g, world, {
      start: [494.5, -5693],
      end: [537, -5691],
      level: 85.11,
      north: 4,
      floorX: 517,
      depth: 1.32,
      piers: [],
    })
}
