import { Batch, types, sin, cos, offset, yrot, type V } from './geometry.ts'
import type { Point, Road, World } from './world.ts'

const pedestrian = ['footway', 'cycleway', 'path', 'steps', 'pedestrian', 'track']
export const isPath = (r: Road) => pedestrian.includes(r.kind)
const paint = 0xe6e4dc,
  yellow = 0xf5b536,
  zinc = 0x899093,
  dark = 0x222428

// OSM pedestrian links at Square One. First and last positions are narrowed
// to the pavement edges. Angles are measured from the positive Z axis.
type Crossing = [x: number, z: number, length: number, angle: number, style?: 'lines' | 'pavers' | 'terminal']
const transverse = Math.PI / 2
export const mallCrossings: Crossing[] = [
  // Duke of York, City Centre Drive and Kariya Gate
  [93.9, 96, 16.25, -0.018],
  [79.7, 108.65, 18.6, transverse - 0.005],
  [78.5, 256.7, 18.4, transverse - 0.046],
  [91.2, 242.8, 13, -0.048],
  [73.8, 444.25, 18.7, transverse],
  [89.1, 434, 13, 0.018],
  [182.8, 96.2, 16.25, -0.023, 'lines'],
  [206.2, 96.9, 13, 0.037, 'lines'],
  [194.1, 109.9, 9.75, transverse],
  [300.6, 110.7, 6.5, transverse + 0.02],
  [385.6, 113.7, 6.5, transverse + 0.046],
  [531.9, 101.2, 16.25, 0.015],
  [547.6, 88.9, 19, transverse + 0.047],
  [547.85, 113.85, 18.45, transverse - 0.01],
  [562.1, 101.2, 16.25, -0.02],
  [604.3, 301.5, 6.5, 0.008, 'lines'],
  [617.7, 301.6, 6.5, -0.015, 'lines'],
  [716, 338.2, 16.25, transverse - 0.028],
  [715.4, 372.7, 16.25, transverse + 0.005],
  [727.9, 355.6, 20.5, -0.03],
  // South and west driveways
  [390.9, 179.9, 6.5, transverse - 0.01, 'lines'],
  [383.4, 173.4, 6.5, -0.014, 'lines'],
  [300.1, 193.7, 6.55, transverse - 0.009, 'pavers'],
  [192.3, 211.6, 6.5, transverse, 'pavers'],
  [182.6, 202.3, 6.5, -0.012, 'pavers'],
  [192.6, 191.5, 6.5, transverse - 0.005, 'pavers'],
  [203.3, 201.4, 6.5, 0.015, 'pavers'],
  [193.3, 339.5, 6.5, transverse - 0.04, 'lines'],
  [171.1, 439.4, 6.5, 2.34],
  [183.3, 451.2, 6.5, 2.31],
  [183.2, 439.5, 6.5, 0.82],
  // Square One Drive, terminal forecourt and north access roads
  [98.2, 585, 6.5, 0.022],
  [98.3, 573.8, 3.25, -0.01],
  [174.4, 584.1, 8, 0.012],
  [187.3, 573.6, 6.5, transverse - 0.02],
  [187.3, 595.2, 6.5, transverse - 0.067, 'pavers'],
  [200.9, 585.6, 6.5, -0.054],
  [299.3, 582.2, 7, 0.016, 'terminal'],
  [394.2, 535.3, 5, transverse + 0.042, 'pavers'],
  [399, 577.2, 6.5, transverse - 0.019, 'lines'],
  [388.1, 587.2, 6.5, -0.006],
  [398.7, 598.3, 6.5, transverse - 0.003],
  [407.4, 588, 6.5, -0.01],
  [483, 660.7, 6.5, -0.023],
  [491.7, 587.1, 10.5, -0.417],
  [499.9, 599.3, 12, transverse - 0.134],
  [505.9, 576.7, 6.5, transverse],
  [514.9, 586.3, 13.1, -0.164],
  [584.4, 587.8, 13, -0.023],
  [593.7, 576.1, 6.5, transverse - 0.006],
  [602.8, 588.3, 13, 0.031],
  [594.9, 599.4, 6.5, transverse - 0.01, 'lines'],
  [583.9, 625.8, 5, -0.03, 'lines'],
  [596.1, 673.8, 6.5, transverse - 0.01],
  [603.1, 666.5, 6.5, 0],
  [595.8, 656.4, 6.5, transverse - 0.02],
  [587.7, 665.1, 6.5, 0.05],
  [698, 593.55, 18.5, -0.015],
  [726.55, 593.65, 18.5, 0.029],
  [712.6, 578, 16.25, transverse - 0.018],
  [712.4, 608.3, 16.25, transverse - 0.06],
]

const ramps = mallCrossings.flatMap(([x, z, length, a]) =>
  [-1, 1].map((s) => [x + s * length * 0.5 * sin(a), z + s * length * 0.5 * cos(a)]),
)
function atRamp(x: number, z: number) {
  return x > 59 && x < 745 && z > 70 && z < 690 && ramps.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 6.25)
}

export function roadShape(g: Batch, r: Road, world: World) {
  const w = r.width
  const walk = isPath(r)
  if (!walk) g.path(r.p, w + (r.kind === 'service' ? 0.5 : 4.6), 0.008, 0xb6b3aa, types.concrete)
  g.path(
    r.p,
    w,
    walk ? 0.014 : 0.021,
    walk ? (r.kind === 'cycleway' ? 0x7e9d8a : 0xc9c4ba) : 0x646669,
    walk ? types.concrete : types.road,
  )
  if (walk || w < 6 || !r.name) return
  const lanes = Math.max(2, Math.round(w / 3.25))
  for (let i = 1; i < r.p.length; i++) {
    const [x, z] = r.p[i - 1],
      [a, b] = r.p[i]
    const d = Math.hypot(a - x, b - z),
      yaw = Math.atan2(a - x, b - z),
      dx = sin(yaw),
      dz = cos(yaw)
    if (d < 1) continue
    const stripe = (v: number, s: number, len: number, width: number, color: number) => {
      if (len <= 0) return
      g.ground(x + dx * s + dz * v, z + dz * s - dx * v, width, len, 0.036, color, types.lines, yaw)
    }
    for (let lane = 0; lane <= lanes; lane++) {
      const edge = lane === 0 || lane === lanes
      const v = w * (lane / lanes - 0.5) + (edge ? (lane ? -0.185 : 0.185) : 0)
      if (edge) {
        if (d > 11) stripe(v, d / 2, d - 1, 0.105, r.oneway && !lane ? yellow : paint)
        const t = lane ? w / 2 + 0.09 : -w / 2 - 0.09
        // Sample the road edges to leave driveway gaps, then merge adjoining kerbs.
        let start = -1
        const point = (s: number, v: number, y: number): V => [
          x + dx * s + dz * (t + v),
          y,
          z + dz * s - dx * (t + v),
        ]
        for (let s = 0; ; s = Math.min(s + 3, d)) {
          const m = (s + Math.min(s + 3, d)) / 2
          const u = x + dx * m + dz * t,
            v = z + dz * m - dx * t
          if (s === d || world.onRoad(u, v, -0.05) || atRamp(u, v)) {
            if (start >= 0) {
              const a = point(start, -0.09, 0.12),
                b = point(start, 0.09, 0.12),
                c = point(s, 0.09, 0.12),
                e = point(s, -0.09, 0.12)
              g.quad(a, b, c, e, 0xaaa8a2)
              g.quad(point(start, -0.09, 0), a, e, point(s, -0.09, 0), 0x82807a)
              g.quad(point(start, 0.09, 0), b, c, point(s, 0.09, 0), 0x82807a)
              start = -1
            }
          } else if (start < 0) start = s
          if (s === d) break
        }
      } else if (!r.oneway && lane * 2 === lanes) {
        for (const shift of [-0.118, 0.118]) stripe(v + shift, d * 0.5, d - 0.35, 0.109, yellow)
      } else {
        for (let s = 4; s < d - 1; s += 9) stripe(v, s, Math.min(3, 2 * (d - s)), 0.13, paint)
      }
    }
  }
}

export function streetlight(g: Batch) {
  g.cylinder(0, 0, 0, 0.26, 0.29, 0x98988d)
  g.cylinder(0, 0.2, 0, 0.145, 10.74, zinc, 9, 0.065)
  g.cylinder(0, 0.46, 0, 0.154, 0.16, dark)
  g.cylinder(0, 1.6, 0, 0.134, 0.23, 0xd0a243)
  g.rod([0, 10.41, 0], [1.64, 11.27, 0], 0.061, zinc, 6, 0.046)
  g.rod([0, 10.94, 0], [1.64, 11.27, 0], 0.049, zinc, 6, 0.043)
  g.rod([1.64, 11.27, 0], [3.71, 11.38, 0], 0.057, zinc, 6, 0.048)
  g.ball(3.92, 11.38, 0, 0.537, 0.123, 0.248, 0x828888, 9, 4)
  g.box(4.02, 11.291, 0, 0.63, 0.061, 0.363, 0xe0e0d8)
}

export function signal(g: Batch, x: number, z: number, yaw: number, label: number, green: boolean) {
  const p = (a: number, y: number, b = 0): V => offset([x, 0, z], yrot(a, y, b, yaw))
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: number) =>
    g.box(...p(u, y, v), w, h, d, c, yaw)
  g.cylinder(x, 0, z, 0.232, 0.46, 0x8b8d86)
  g.cylinder(x, 0.3, z, 0.145, 7.51, zinc, 9, 0.091)
  g.rod(p(0, 6.87), p(-2.51, 7.66), 0.098, zinc, 8, 0.077)
  g.rod(p(0, 7.78), p(-9, 7.78), 0.116, zinc, 8, 0.071)
  g.rod(p(0, 7.78), p(-3.75, 7.25), 0.042, zinc, 6)
  for (const u of [-4.6, -8.57, 0.0]) {
    const y = u === 0 ? 4.64 : 6.37
    g.rod(p(u, y), p(u, y + 1.48), 0.06, zinc)
    box(u, y, -0.102, 0.659, 1.625, 0.11, dark)
    box(u, y, -0.16, 0.548, 1.513, 0.107, 0xffb616)
    box(u, y, -0.224, 0.404, 1.393, 0.115, 0x1c1c19)
    for (let i = 0; i < 3; i++) {
      const h = y + 0.455 * (1 - i)
      const c = green && i === 2 ? 0x20ffb2 : !green && i === 0 ? 0xff2b15 : 0x111419
      g.rod(p(u, h, -0.285), p(u, h, -0.321), 0.16, c, 12, 0.16, true, types.glow)
      box(u, h + 0.164, -0.39, 0.346, 0.036, 0.247, 0x20201a)
    }
  }
  if (label >= 0) {
    const l = -2.12
    box(l, 7.3, -0.3, 3.57, 0.77, 0.055, 0x315a49)
    g.quad(
      p(l - 1.79, 6.906, -0.337),
      p(l + 1.79, 6.906, -0.337),
      p(l + 1.79, 7.684, -0.337),
      p(l - 1.79, 7.684, -0.337),
      label << 16,
      types.sign,
    )
  }
  box(0.0, 2.77, -0.154, 0.435, 0.462, 0.219, 0xf1a822)
  box(0.0, 2.77, -0.272, 0.367, 0.389, 0.029, dark)
}

export function crossings(g: Batch) {
  // Signal locations and widths follow the paired carriageways through City Centre.
  const crossing = (x: number, z: number, w: number, a: number) => {
    for (let j = 0.55; j < w - 0.27; j += 1.08) {
      const t = j - w / 2
      g.ground(x + cos(a) * t, z - sin(a) * t, 0.535, 3.18, 0.047, paint, types.lines, a)
    }
    g.ground(x - sin(a) * 3.48, z - cos(a) * 3.48, w, 0.46, 0.046, paint, types.lines, a)
  }
  const east = Math.PI / 2
  for (const [x, z, half, width, label] of [
    [741, -46.1, 8, 13, 1],
    [882, -46, 24, 10, 2],
    [549, -41, 17, 11, 4],
    [83, -49, 15, 10, 5],
    [-346, -50, 17, 10, 7],
    [-126, -45, 10, 10, 10],
  ]) {
    signal(g, x + half + 1, z - width / 2 - 0.9, east, label, true)
    signal(g, x - half - 1, z + 18.9, -east, label, true)
    crossing(x - half, z, width, east)
    crossing(x + half, z + 13, 9.75, -east)
    if (label !== 1) {
      signal(g, x + half - 3, z + 20, 0, 3, false)
      signal(g, x - half + 3, z - 9, Math.PI, 3, false)
    }
  }
  g.ground(899.5, 133, 35.1, 12.1, 0.026, 0x706f6b, types.road, 0.062)
  signal(g, 918, 143, 0.092, 8, true)
  signal(g, 879.6, 124, Math.PI + 0.11, 8, true)
  signal(g, 882.6, 139.3, -east + 0.052, 2, false)
  crossing(909.2, 123, 9.75, 0.111)
  crossing(889, 143.2, 9.75, Math.PI + 0.115)
  crossing(921.15, 132, 6.5, -east)
  // Southbound left-turn pocket into Absolute Avenue.
  const turn: Point[] = [
    [897.32, 204],
    [896.1, 168],
    [893.76, 143.3],
  ]
  g.path(turn, 4.6, 0.032, 0x646669, types.road)
  g.path(
    turn.map(([x, z]) => [x + 2.19, z]),
    0.13,
    0.041,
    yellow,
  )
  g.ground(893.73, 146.3, 4.27, 0.43, 0.048, paint, types.lines, 0.09)
  g.ground(895, 159, 0.22, 5.6, 0.049, paint, types.lines, 0.09)
  g.ground(895.2, 156.3, 1.3, 0.23, 0.049, paint, types.lines, 0.09)
  g.tri([895.7, 0.05, 155.62], [895.7, 0.05, 156.93], [897, 0.05, 156.23], paint)
  for (const [x, z] of [
    [894, 132.7],
    [901, 132.4],
  ])
    for (const side of [-1, 1]) g.ground(x, z + side * 2, 6.85, 0.15, 0.049, paint, types.lines, 0.054)
  for (const [x, z] of [
    [857, -46.25],
    [909, -45.1],
  ]) {
    g.ground(x, z + 6.52, 8, 5.9, 0.026, 0x696a6a, types.road)
  }
  // A broad paved junction spans the two separated directions of Hurontario.
  g.ground(882, -39, 40.2, 22.9, 0.029, 0x707172, types.road, 0.004)
  crossing(900, -58, 13, 0)
  crossing(872, -20, 9.75, Math.PI)
}
