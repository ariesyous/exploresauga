// Toronto Pearson. The same multipolygon (8883468) supplies both Terminal 3
// and its detached Pier A. Coordinates are in the city's rotated metre grid.
// OSM doors, carriageway centre lines, jet bridges and building outlines are
// registered to the 1 m NRCan surface model. The two terminals use separate
// ground datums. In particular, the T1 apron is one floor above the bus stop.
import { passengerPickups } from './pearson-pickup.ts'
import { facade, charcoal, silver } from './architecture.ts'
import { type Batch, type V, types, sin, cos } from './geometry.ts'
import { pane, windowWall, warm } from './mall-glass.ts'
import roads from './pearson-survey.json' with { type: 'json' }
import { elevation } from './terrain.ts'
import { inRing, random, type World, type Point, type Building } from './world.ts'

export const pearsonBuildings = new Set([
  59439578, 5191239, 34749640, 96773158, 8883468, 1586432106, 210655311, 1586432109,
])
const one: Point = [9628.01, 5049.13],
  three: Point = [9670.03, 5809.59]
const halfPi = Math.PI / 2,
  pale = 0xe5e7e3,
  tin = 0xa4afb4,
  shadow = 0x28343d,
  concrete = 0xc3c0b8,
  canopyColour = 0xe0dddd,
  blue = 0x5d8193,
  green = 0x68969d,
  roof = 0xc3c9c8,
  dark = 0x213949,
  stripe = 0xf7b92e,
  sides = [-1, 1]
type Face = ReturnType<typeof facade>
type Stand = [number, number, number, number]

// OSM aeroway=jet_bridge. Each pair of points describes a fixed turntable
// and a telescopic tip. Paired forks share a turntable. For the six occupied
// stands, the tip is docked against the left forward door in airport.ts.
const oneStands: Stand[] = [
  [9294, 4828.5, 9263, 4826.5], // F61
  [9241.5, 4801.5, 9219.5, 4794.5], // F63
  [9222.5, 4783.5, 9202.5, 4768], // F65
  [9356, 5361.5, 9337, 5350], // D28
  [9346, 5337.5, 9316, 5329.5], // D26
  [9314, 5273.5, 9291.5, 5254], // D24
  [9310.5, 5214, 9299, 5189.5], // D22
  [9281, 5148, 9261.5, 5149], // D20
  [9214, 5141, 9184.5, 5142], // D31
  [9163.5, 5148.5, 9140.5, 5174.5], // D33
  [9125, 5162, 9094, 5186], // D35
  [9067.5, 5164.5, 9040.5, 5174.5], // D37
  [9027, 5162.5, 9007, 5180.5], // D39
  [8994, 5116.5, 8982.5, 5096], // D41
  [9010.5, 5049, 9026, 5031.5], // D45
  [9003, 5049, 9023.5, 5023.5], // D44
  [8978, 5063, 8967, 5041.5], // D43
  [9002, 5132.5, 8968.5, 5144.5], // D40
  [9065.5, 5038, 9084.5, 5037.5], // D38
  [9114.5, 5025.5, 9119, 5010], // D36/F36
  [9144.5, 5032.5, 9160, 5016.5], // D34/F34
  [9177.5, 5030, 9200, 5037.5], // D32/F32
  [9235.5, 5033, 9253, 5020.5], // D51/F51
  [9272, 4998, 9283, 4979], // D53/F53
  [9290.5, 4949.5, 9299, 4933.5], // D55/F55
  [9301, 4902, 9306, 4878.5], // D57/F57
  [9178, 4733, 9148, 4728.5], // E67/F67
  [9096, 4712, 9088.5, 4739.5], // E69/F69
  [9046, 4731, 9031, 4751.5], // E70
  [8994, 4750, 8972.5, 4766.5], // E71/F71
  [8988, 4716, 8961.5, 4713.5], // E72
  [8972, 4680, 8976.5, 4649], // E73
  [8980, 4621, 8977, 4600.5], // E74
  [9009.5, 4557, 9010, 4536.5], // E75
  [9047, 4518, 9049, 4492.5], // E76
  [9097, 4493.5, 9109, 4478.5], // E77
  [9139, 4468, 9165, 4458.5], // E78/F78
  [9195.5, 4470.5, 9213.5, 4454.5], // E79/F79
  [9206, 4492.5, 9211.5, 4514], // E80/F80
  [9207, 4541, 9227, 4556.5], // E81/F81
  [9197, 4609, 9222, 4614], // E68/F68
  [9245.5, 4672, 9270, 4668], // F66B
  [9230, 4651, 9252.5, 4648], // F66A
  [9305.5, 4713.5, 9333, 4702], // F64B
  [9282, 4700, 9310, 4682.5], // F64A
  [9325, 4734.5, 9358, 4729], // F62
  [9363.5, 4767.5, 9386, 4756.5], // F60
  [9422.5, 4753, 9447, 4739.5], // F82
  [9476.5, 4735.5, 9477, 4702.5], // F83
  [9540.5, 4591, 9564.5, 4619], // F98
  [9536.5, 4550.5, 9551.5, 4571], // F97
  [9533, 4510.5, 9551, 4532.5], // F96
  [9529, 4470, 9542, 4484], // F95
  [9546, 4644, 9603, 4678], // F99
]
const threeStands: Stand[] = [
  [9096.5, 5608.5, 9069.5, 5610.5], // C31
  [9138, 5606.5, 9125, 5639.5], // C30
  [9063, 5557.5, 9054.5, 5543], // C32
  [9068, 5516, 9059.5, 5499], // C33
  [9065, 5475, 9068, 5456], // C34
  [9089.5, 5493, 9080.5, 5470], // C34 A
  [9100.5, 5471, 9114, 5456.5], // C35
  [9134.5, 5503.5, 9153.5, 5505.5], // C36
  [9196.5, 5553, 9206.5, 5540.5], // B37
  [9210.5, 5632.5, 9180.5, 5633], // B29
  [9229.5, 5568, 9243.5, 5551], // B38
  [9251.5, 5578, 9284.5, 5581], // B39
  [9303.5, 5601, 9326.5, 5595.5], // B40
  [9338.5, 5611, 9364.5, 5587], // B41
  [9290, 5668, 9272.5, 5685], // B27
  [9235, 5643, 9224.5, 5669], // B28
  [9324, 5763.5, 9301, 5725], // B25
  [9320.5, 5799, 9298, 5773.5], // B24
  [9321.5, 5844.5, 9297, 5824.5], // B23
  [9331.5, 5964.5, 9311, 5960], // A9
  [9260, 5928, 9246.5, 5959], // A11
  [9219.5, 5938.5, 9206.5, 5969], // A12
  [9170.5, 5952, 9159, 5983.5], // A13
  [9130, 5965, 9111.5, 5997], // A14
  [9109.5, 5965.5, 9081.5, 5984.5], // A15
  [9103, 5954.5, 9081, 5952.5], // A16
  [9099.5, 5940, 9072.5, 5924.5], // B17/A17
  [9102.5, 5929, 9084.5, 5895.5], // B18/A18
  [9122.5, 5921, 9132, 5887.5], // B19/A19
  [9166.5, 5922.5, 9185, 5892], // B20/A20
  [9237, 5905.5, 9257.5, 5875.5], // B22
  [9386.5, 6007.5, 9360.5, 6031.5], // A8
  [9420, 6009.5, 9403, 6033], // A7
]
const remoteStands: Stand[] = [
  [9224.5, 6213, 9240.5, 6191], // remote
  [9164, 6222, 9182.5, 6194.5], // remote
  [9116.5, 6226.5, 9144, 6203], // remote
  [9054, 6232, 9080.5, 6215], // remote
  [9045, 6239.5, 9037, 6214], // remote
]
// Both halves of each approach share the surveyed network with the driving
// decks. Keep a single source of truth for the curves crossing tile edges.
function accessRoad(rows: typeof roads.departures, start: number, end: number) {
  return rows.flatMap(([, , p]) =>
    Array.isArray(p) && p[0][0] === start && p[0][1] === end ? p.map(([x, z]): Point => [x, z]) : [],
  )
}
const departuresOne = [
  ...accessRoad(roads.departures, 9481, 5181.5),
  ...accessRoad(roads.departures, 9450.5, 5000).slice(1),
]
const arrivalsOne = [
  ...accessRoad(roads.arrivals, 9500, 5181),
  ...accessRoad(roads.arrivals, 9470, 5000).slice(1),
]
const departuresThree = accessRoad(roads.departures, 9468, 5975)

// Anchor the roof, pedestrian links and floor beams to a single surveyed
// level. Foundation skirts still drape to the apron and access-road profile.
function datum(g: Batch, first: number, x: number, z: number, metres: number) {
  const dy = metres - 150 - elevation(x, z)
  for (let i = first + 1; i < g.positions.length; i += 3) if (g.positions[i] > 0.22) g.positions[i] += dy
  g.foundation(first, x, z)
}
function radial(c: Point, a: number, r: number): Point {
  return [c[0] - r * cos(a), c[1] - r * sin(a)]
}
function xy(c: Point, a: number, r: number, y: number): V {
  return [c[0] - r * cos(a), y, c[1] - r * sin(a)]
}
function frontage(g: Batch, c: Point, a: number, r: number) {
  return facade(g, ...radial(c, a, r), -halfPi - a)
}
function arc(c: Point, a: number, b: number, n: number, r: number) {
  return Array.from({ length: n + 1 }, (_, i) => radial(c, a + ((b - a) * i) / n, r))
}
// A conical strip between two profile samples. Its texture coordinates stay
// in metres on sloping glass, ribbed soffits and the radial barrel vaults.
function ribbon(
  g: Batch,
  c: Point,
  a: number,
  b: number,
  n: number,
  r: number,
  y: number,
  R: number,
  Y: number,
  col: number,
  k = 0,
) {
  const width = ((r + R) * 0.5 * (b - a)) / n,
    height = Math.hypot(r - R, y - Y)
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n,
      v = a + ((b - a) * (i + 1)) / n
    g.quad(xy(c, v, r, y), xy(c, u, r, y), xy(c, u, R, Y), xy(c, v, R, Y), col, k, width, height)
  }
}
function profile(g: Batch, c: Point, a: number, b: number, n: number, sections: number[][]) {
  for (let i = 1; i < sections.length; i++) {
    const [r, y] = sections[i - 1],
      [R, Y, col, k] = sections[i]
    ribbon(g, c, a, b, n, r, y, R, Y, col, k)
  }
}
function face(g: Batch, [x, z]: Point, [u, v]: Point) {
  const yaw = Math.atan2(v - z, x - u)
  return { ...facade(g, (x + u) / 2, (z + v) / 2, yaw), w: Math.hypot(x - u, z - v), yaw }
}
function obstacle(world: World, p: Point[], height: number, base = 0) {
  world.obstacle({ p, height, minHeight: base })
}
function rect(f: Face, w: number, d: number) {
  return [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([u, v]): Point => {
    const [x, , z] = f.p(u * 0.5, 0, v * 0.5)
    return [x, z]
  })
}
function select(b: Building, ...indices: number[]) {
  return indices.map((i) => b.p[i])
}
function slice(b: Building, i: number, j: number) {
  return b.p.slice(i, j + 1)
}

// The OSM perimeter also goes around the fixed boarding fingers. Split those
// from the occupied floors so service vehicles can pass underneath. 'base'
// is the underside of a raised corridor, or negative for an apron wall.
function concourse(
  g: Batch,
  world: World,
  p: Point[],
  top: number,
  apron: number,
  base = -0.16,
  colour = blue,
) {
  const shape = { p },
    sill = base < 0 ? apron + 3.75 : base + 0.75
  if (base > 0) g.polygon(shape, base, 0xb6bab9, types.concrete)
  g.polygon(shape, sill, 0xa1aba9, types.panel, base)
  g.polygon(shape, top - 1.32, colour, types.curtain, sill)
  g.polygon(shape, top, 0xd0d5d3, types.panel, top - 1.32, roof)
  for (let i = 0; i < p.length; i++) {
    const { box, w, p: q } = face(g, p[i], p[(i + 1) % p.length])
    if (w < 7) continue
    const cap = (h: number, depth: number, y: number, c: number) =>
      box(0, y, -depth * 0.41, w + 0.1, h, depth, c)
    cap(0.35, 0.72, top - 0.19, pale)
    cap(0.45, 0.51, sill + 0.11, tin)
    if (top - sill > 8.4) cap(1.42, 0.44, top - 5.62, 0xc3c8c7)
    const count = Math.ceil(w / 12)
    for (let j = 0; j < count; j++) {
      const u = w * ((j + 0.5) / count - 0.5)
      box(u, (sill + top) * 0.5, -0.13, 0.21, top - sill, 0.41, tin)
      if (j % 3 === 0 && base < 0 && w > 28) {
        g.quad(
          q(u - 1.62, apron + 0.15, -0.084),
          q(u + 1.62, apron + 0.15, -0.084),
          q(u + 1.62, apron + 3.11, -0.084),
          q(u - 1.62, apron + 3.11, -0.084),
          0x727e80,
          types.panel,
          3.24,
          3,
        )
        box(u, apron + 3.22, -0.17, 3.52, 0.21, 0.42, shadow)
      }
    }
  }
  obstacle(world, p, top - apron, Math.max(0, base - apron))
  return p
}

// Find where each static walkway meets the wall. Project onto the split
// outlines rather than the original map ring, which already contains fingers.
function nearest(walls: Point[][], x: number, z: number) {
  let best = Infinity,
    rx = x,
    rz = z
  for (const p of walls) {
    for (let i = 0; i < p.length; i++) {
      const [u, v] = p[i],
        [a, b] = p[(i + 1) % p.length],
        dx = a - u,
        dz = b - v,
        t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1))),
        X = u + t * dx,
        Z = v + t * dz,
        ds = (X - x) ** 2 + (Z - z) ** 2
      if (ds < best) {
        rx = X
        rz = Z
        best = ds
      }
    }
  }
  return [rx, rz, Math.sqrt(best)]
}
function boarding(g: Batch, world: World, stands: Stand[], walls: Point[][], apron: number) {
  for (const [x, z, u, v] of stands) {
    const [a, b, fixed] = nearest(walls, x, z),
      n = Math.hypot(x - u, z - v),
      yaw = Math.atan2(u - x, v - z)
    const floor = apron + 4.99,
      tip = apron + 2.48
    if (fixed > 1.3) {
      const f = facade(g, (a + x) * 0.5, (b + z) * 0.5, Math.atan2(x - a, z - b))
      f.box(0, floor + 1.34, 0, 3.52, 2.94, fixed + 1, tin, types.panel)
      f.box(0, floor + 2.87, 0, 3.74, 0.28, fixed + 1.26, pale)
      for (const s of sides) f.box(s * 1.77, floor + 1.73, 0, 0.031, 0.93, fixed + 0.09, dark)
      if (fixed > 12) obstacle(world, rect(f, 3.5, fixed), 8.01, 4.85)
    }
    // Dog-leg, rubber seal and jack under the moving end.
    g.cylinder(x, -0.1, z, 0.51, floor + 0.1, 0x838e92, 7)
    g.cylinder(x, floor - 0.29, z, 2.05, 3.31, 0xd1d4d3, 8)
    g.cylinder(x, floor + 2.97, z, 2.18, 0.32, pale, 8)
    const f = facade(g, x, z, yaw)
    const span = (u0: number, u1: number, w: number, h: number, k: number, col: number) => {
      const Y = (l: number) => floor + ((tip - floor) * l) / n
      for (const side of sides) {
        const p = (l: number, t: number, d = 0) => f.p(side * (w + d), Y(l) + t, l)
        g.quad(p(u0, 0), p(u1, 0), p(u1, h), p(u0, h), col, k, u1 - u0, h)
        g.quad(
          p(u0, 0.92, 0.027),
          p(u1, 0.92, 0.027),
          p(u1, 1.08, 0.027),
          p(u0, 1.08, 0.027),
          side < 0 ? 0x216185 : blue,
        )
      }
      for (const t of [0, h])
        g.quad(
          f.p(-w, Y(u0) + t, u0),
          f.p(w, Y(u0) + t, u0),
          f.p(w, Y(u1) + t, u1),
          f.p(-w, Y(u1) + t, u1),
          t ? pale : shadow,
        )
    }
    span(0, n * 0.56, 1.51, 3.05, types.panel, 0xd1d4d4)
    span(n * 0.56 - 0.3, n - 0.83, 1.36, 2.92, types.panel, 0xb6bdbe)
    f.box(0, tip + 1.3, n - 0.08, 3.14, 3.09, 1.92, 0x474f55)
    f.box(0, tip + 2.92, n - 0.76, 3.32, 0.32, 2.02, silver)
    f.box(0, tip + 1.28, n + 0.9, 2.41, 2.51, 0.15, shadow)
    for (const s of sides) {
      const [m, , t] = f.p(s * 0.98, 0, n - 4.12)
      g.cylinder(m, -0.07, t, 0.21, tip + 1.22, tin, 5)
      g.rod(f.p(s * 0.63, apron + 0.47, n - 4.12), f.p(s * 1.32, apron + 0.47, n - 4.12), 0.5, shadow, 7)
    }
    obstacle(world, rect(facade(g, (x + u) / 2, (z + v) / 2, yaw), 2.9, n), 8.19, 2.28)
    if (!world.onRoad(x, z, 0)) world.block(x, z, 0.81, 0.81, 5.01)
  }
}

// Curb to façade infill. The airport road mesh ends at the lane edge. Vary
// pavement width along that edge so the three levels and their bus islands
// follow the surveyed bends, including the flats at either end.
function radius(c: Point, road: Point[], a: number) {
  const x = cos(a),
    z = sin(a)
  for (let i = 1; i < road.length; i++) {
    const [l, b] = road[i - 1],
      [u, v] = road[i],
      dx = u - l,
      dz = v - b,
      t = ((c[0] - l) * z - (c[1] - b) * x) / (dx * z - dz * x)
    if (t >= 0 && t <= 1) return (c[0] - l - t * dx) * x + (c[1] - b - t * dz) * z
  }
  const q = a < 0 ? road[0] : road[road.length - 1]
  return Math.hypot(q[0] - c[0], q[1] - c[1])
}
function curb(
  g: Batch,
  centre: Point,
  a: number,
  b: number,
  n: number,
  back: number,
  road: Point[],
  edge: number,
  y: number,
  upper = true,
) {
  for (let i = 0; i < n; i++) {
    const t = a + ((b - a) * i) / n,
      v = a + ((b - a) * (i + 1)) / n
    const r = radius(centre, road, t) + edge,
      R = radius(centre, road, v) + edge
    const p = (s: number, h: number) => xy(centre, t, s, h),
      q = (s: number, h: number) => xy(centre, v, s, h)
    const lo = upper ? y - 0.55 : -0.042,
      hi = y + 0.133,
      w = (v - t) * back
    g.quad(p(r, hi), q(R, hi), q(back, hi), p(back, hi), 0xcac8c1, types.concrete, w, back - r)
    g.quad(p(r, lo), q(R, lo), q(R, hi), p(r, hi), tin, types.concrete, w, hi - lo)
    if (upper) g.quad(p(r, lo), q(R, lo), q(back, lo), p(back, lo), concrete, types.concrete, w, back - r)
    if (i === 0) g.quad(p(r, lo), p(back, lo), p(back, hi), p(r, hi), concrete)
    if (i === n - 1) g.quad(q(R, lo), q(back, lo), q(back, hi), q(R, hi), concrete)
    g.quad(
      p(r + 0.02, hi + 0.008),
      q(R + 0.02, hi + 0.008),
      q(R + 0.136, hi + 0.008),
      p(r + 0.136, hi + 0.008),
      stripe,
    )
    g.quad(
      p(r + 0.14, hi + 0.006),
      p(back, hi + 0.006),
      xy(centre, t + 0.00014, back, hi + 0.006),
      xy(centre, t + 0.00014, r + 0.14, hi + 0.006),
      tin,
    )
  }
}
function entrance(g: Batch, glass: Batch | undefined, f: Face, y: number, id: number, narrow = false) {
  const { p, box, sign } = f,
    w = narrow ? 5.31 : 8.26,
    lo = y + 0.14
  box(0, y + 1.83, 0.01, w + 0.21, 3.43, 0.22, dark, types.smoked)
  windowWall(g, glass, f, 0, lo, y + 3.12, -0.83, w, narrow ? 4 : 6, silver, 0x728d98)
  for (const s of sides) {
    pane(
      glass,
      [
        p((w * s) / 2, lo, -0.83),
        p((w * s) / 2, lo, 0.26),
        p((w * s) / 2, y + 3.15, 0.26),
        p((w * s) / 2, y + 3.15, -0.83),
      ],
      blue,
    )
    box(s * (w / 2 - 0.17), y + 1.67, -0.831, 0.221, 3.15, 0.162, tin)
  }
  box(0, y + 0.3, -0.85, w, 0.24, 0.14, tin)
  box(0, y + 1.23, -0.862, w, 0.108, 0.143, 0xdbe2e0)
  box(0, y + 2.74, -0.84, w, 0.24, 0.22, pale)
  box(0, y + 3.219, -1.035, w + 1.23, 0.195, 2.42, 0x9aa9ab)
  box(0, y + 3.14, -2.138, w + 1.19, 0.128, 0.224, pale)
  box(0, y + 3.102, -1.82, w - 0.76, 0.042, 0.142, warm, types.glow)
  sign(id, 0, y + 3.76, -1.755, id >= 272 && id <= 277 ? 1.24 : 5.64, 0.94)
  if (id >= 272 && id <= 277) box(0, y + 3.737, -1.635, 1.23, 0.96, 0.15, charcoal)
}
function blade(g: Batch, c: Point, t: number, r: number, h: number, id: number, w = 4.34, accent?: number) {
  const [x, z] = radial(c, t, r),
    f = facade(g, x, z, Math.PI - t)
  f.sign(id, 0, h, 0, w, 0.78)
  if (accent !== undefined) f.sign(accent, 0, h - 0.71, 0, w, 0.55)
  for (const s of sides) f.box(s * w * 0.34, h + 0.92, 0.13, 0.072, 1.12, 0.095, silver)
}
function pier(g: Batch, c: Point, a: number, r: number, y: number, h: number, w: number, colour = concrete) {
  const [x, z] = radial(c, a, r)
  g.cylinder(x, y, z, w, h, colour, 10, w, types.concrete)
  g.cylinder(x, y + h - 0.48, z, w, 0.49, colour, 10, w + 0.26)
}
function planter(g: Batch, f: Face, y: number, u: number) {
  const [x, , z] = f.p(u, 0, -1.06)
  g.cylinder(x, y + 0.114, z, 0.41, 0.79, 0xd0cec4, 8, 0.57, types.concrete)
  g.cylinder(x, y + 0.876, z, 0.48, 0.41, 0x495a35, 8, 0.41)
  g.cylinder(x, y + 1.13, z, 0.416, 0.83, 0x31533b, 8, 0.074)
}
function bin(g: Batch, c: Point, a: number, r: number, y: number) {
  const [x, z] = radial(c, a, r)
  g.cylinder(x, y + 0.107, z, 0.33, 0.87, tin, 9)
  g.cylinder(x, y + 0.96, z, 0.36, 0.085, silver, 9)
  g.cylinder(x, y + 1.04, z, 0.22, 0.04, charcoal, 9)
}
// Glass-enclosed walkways span the arrivals roads below the departures ramp.
function link(
  g: Batch,
  world: World,
  glass: Batch | undefined,
  A: Point,
  B: Point,
  y: number,
  w: number,
  h: number,
) {
  const f = face(g, A, B),
    { box, p } = f,
    n = Math.ceil(f.w / 3.75)
  box(0, y - 0.29, 0, f.w + 0.88, 0.61, w, concrete, types.concrete)
  box(0, y + h - 0.24, 0, f.w + 0.88, 0.52, w + 0.35, pale, types.panel)
  for (const s of sides) {
    const v = s * w * 0.48
    windowWall(g, glass, f, 0, y, y + h - 0.46, v, f.w, n, silver, 0x6a8c97)
    for (const Y of [y + 0.68, y + 1.08]) box(0, Y, v * 0.927, f.w, 0.082, 0.081, shadow)
    for (let i = 0; i <= n; i += 2) box(f.w * (i / n - 0.5), y + 0.56, v * 0.928, 0.087, 1.13, 0.096, silver)
    box(0, y + 0.12, v, f.w, 0.196, 0.29, tin)
    for (let i = 0; i < n; i += 2)
      box(f.w * ((i + 0.5) / n - 0.5), y + h - 0.524, v * 0.62, 1.72, 0.087, 0.216, warm, types.glow)
    if (n > 9)
      pane(
        glass,
        [
          p(-f.w * 0.398, y + 0.1, v * 0.19),
          p(f.w * 0.388, y + 0.1, v * 0.19),
          p(f.w * 0.388, y + h - 0.5, v * 0.19),
          p(-f.w * 0.398, y + h - 0.5, v * 0.19),
        ],
        blue,
      )
  }
  obstacle(world, rect(f, f.w, w), y + h, y - 0.64)
}
function uplight(g: Batch, c: Point, a: number, r: number, h: number) {
  const [x, z] = radial(c, a, r)
  g.cylinder(x, h - 0.18, z, 0.114, 0.19, shadow, 5)
  g.cylinder(x, h - 0.191, z, 0.094, 0.021, warm, 5)
}

function arrivalsOneStreet(g: Batch, world: World, glass: Batch | undefined) {
  const a = -0.142,
    b = 1.512
  // Lower concourse projects eighteen metres beyond the departures wall.
  profile(g, one, a, b, 80, [
    [177.32, -0.225],
    [177.32, 0.51, tin],
    [177.32, 5.38, blue, types.curtain],
    [177.32, 6.54, concrete, types.panel],
    [177.32, 15.57, 0x6d8b93, types.curtain],
    [177.32, 16.56, tin, types.panel],
    [196, 16.56, 0xb0b6b4],
  ])
  for (const t of [a, b]) {
    const q = (r: number, y: number) => xy(one, t, r, y)
    g.quad(
      q(177.32, -0.15),
      q(196, -0.15),
      q(196, 16.56),
      q(177.32, 16.56),
      silver,
      types.panel,
      18.68,
      16.56,
    )
  }
  obstacle(world, [...arc(one, a, b, 48, 178.36), ...arc(one, b, a, 48, 196.14)], 16.61)
  curb(g, one, a, b, 95, 178, arrivalsOne, 3.54, 6)
  // TTC/GO ground transportation pickup. The marked island sits on North
  // Star Road, below both of the arrivals carriageways.
  ribbon(g, one, a, b, 64, 177.49, 0.137, 171.89, 0.137, 0xcac9c1, types.concrete)
  ribbon(g, one, a, b, 64, 171.89, -0.07, 171.89, 0.137, tin)
  ribbon(g, one, a, b, 64, 171.91, 0.145, 172.05, 0.145, stripe)
  ribbon(g, one, -0.081, 1.516, 67, 155.86, 0.126, 152.14, 0.126, concrete, types.concrete)
  ribbon(g, one, -0.081, 1.516, 67, 152.14, -0.042, 152.14, 0.126, tin)
  for (let i = 0; i < 59; i++) {
    const t = a + ((b - a) * (i + 0.5)) / 59
    const f = frontage(g, one, t, 177.14)
    f.box(0, 10.88, 0, 0.2, 9.76, 0.36, silver)
    f.box(0, 2.73, 0, 0.17, 5.47, 0.29, silver)
    if (i % 2 === 0) {
      pier(g, one, t, 177.02, -0.14, 16.72, 0.48)
      pier(g, one, t, 156.87, 6, 11.12, 0.72)
      if (i % 4 === 0) {
        const [x, z] = radial(one, t, 156.87),
          q = facade(g, x, z, Math.PI - t)
        q.box(0, 8.73, -0.7, 1.18, 2.83, 0.026, 0x125783)
        q.sign(268, 0, 9.43, -0.76, 1.12, 0.29)
      }
    }
  }
  for (const [i, t] of [-0.0711, 0.2318, 0.5462, 0.8377, 1.1398, 1.4619].entries()) {
    const f = frontage(g, one, t, 176.95)
    entrance(g, glass, f, 6, 272 + i)
    for (const s of sides) {
      planter(g, f, 6, s * 5.53)
      if (i === 3 || i === 4) planter(g, f, 6, s * 6.88)
    }
    bin(g, one, t + 0.046, 175.4, 6)
    if (i > 0 && i < 5) entrance(g, glass, f, 0, i === 2 ? 266 : 270, true)
  }
  // Contraction joints across the underside of the upper deck.
  for (let i = 0; i < 72; i++) {
    const t = a + ((b - a) * (i + 0.5)) / 72
    const f = frontage(g, one, t, 166.35)
    f.box(0, 16.739, 0, 0.057, 0.071, 20.35, 0x454746)
  }
  // Suspended linear conduit and downlights, following the inside bend.
  for (const r of [159.08, 165.5, 170.8]) {
    ribbon(g, one, a, b, 56, r, 16.72, r + 0.092, 16.72, 0x727a79)
    for (let i = 0; i < 32; i++) uplight(g, one, a + ((b - a) * (i + 0.5)) / 32, r, 16.72)
  }
  for (const t of [0.086, 0.41, 0.747, 1.327]) {
    blade(g, one, t, 161.5, 10.91, t === 0.747 ? 264 : 258, 5.57)
    const f = frontage(g, one, t, 161.5)
    f.box(0, 12.61, 0, 0.168, 0.168, 10.22, silver)
    f.box(0, 14.84, -4.42, 0.123, 4.62, 0.123, silver)
  }
  for (const t of [0.15, 0.42, 0.666, 0.94, 1.28, 1.456]) {
    const [x, z] = radial(one, t, 153.07)
    g.cylinder(x, -0.1, z, 0.176, 4.9, 0x848786, 8)
    const f = facade(g, x, z, Math.PI - t)
    f.sign(t === 0.42 || t === 0.666 ? 266 : 270, 0, 3.41, -0.208, 1.7, 0.527)
    f.box(0, 2.04, -0.186, 0.53, 1.26, 0.13, 0xffffff)
    f.box(0, 2.53, -0.259, 0.52, 0.22, 0.069, 0xc42835)
  }
  for (const [A, B] of [
    [
      [9453.8, 5013.79],
      [9525.06, 5029.13],
    ],
    [
      [9456.88, 5001.9],
      [9527.04, 5019.27],
    ],
    [
      [9548.98, 4891.44],
      [9579.75, 4954.34],
    ],
    [
      [9560.46, 4885.88],
      [9589.88, 4950.11],
    ],
  ] as [Point, Point][])
    link(g, world, glass, A, B, 11.8, 6.37, 4.61)
}

function departuresOneStreet(g: Batch, glass: Batch | undefined) {
  const a = -0.142,
    b = 1.512,
    y = 17.6
  curb(g, one, a, b, 91, 196, departuresOne, 4.9, y)
  profile(g, one, a, b, 69, [
    [195.34, 16.84],
    [195.34, 31.97, 0x7c9eaa, types.curtain],
    [195.34, 32.13, pale],
    [194.62, 32.13, pale],
    [194.62, 31.59, silver],
    [195.35, 31.59, shadow],
  ])
  for (let i = 0; i < 35; i++) {
    const t = a + ((b - a) * i) / 34,
      f = frontage(g, one, t, 195.128)
    f.box(0, 24.72, 0, 0.254, 13.87, 0.43, silver)
  }
  // Parallel covered dropoffs. The white tubular girder runs continuously
  // over the silver columns, below a roof of transverse fins and glass.
  for (const r of [191.8, 173.04]) {
    const left = r === 191.8 ? 3.9 : 3.06
    profile(g, one, a, b, 62, [
      [r - left, 22.37],
      [r + 3.63, 22.37, 0x8b9599, types.panel],
      [r + 3.63, 22.66, tin],
      [r - left, 22.66, canopyColour, types.panel],
      [r - left, 22.37, pale],
    ])
    for (let i = 0; i < 32; i++) {
      const t = a + ((b - a) * i) / 32,
        v = a + ((b - a) * (i + 1)) / 32
      g.rod(xy(one, t, r, 22.06), xy(one, v, r, 22.06), 0.282, pale, 7, 0.282, false)
      const n = r === 191.8 ? 4 : 3
      for (let j = 0; j < n; j++) {
        const f = frontage(g, one, t + (j * (v - t)) / n, r)
        f.box(0, 22.169, -0.427, 0.162, 0.409, 8.12, pale)
      }
      if (i % 2 === 0) {
        const u = (t + v) / 2
        pier(g, one, u, r, y + 0.09, 4.49, 0.393, 0xd5d7d4)
        uplight(g, one, u, r + 1.03, 22.36)
        if (r > 180) {
          const [x, z] = radial(one, u, r - 1.44),
            f = facade(g, x, z, Math.PI - u)
          f.sign(261, 0, 21.05, 0, 2.43, 0.68)
          f.sign(u > 0.82 ? 263 : 262, 0, 20.56, 0, 2.43, 0.271)
          f.box(0, 21.76, 0.108, 0.073, 0.74, 0.096, silver)
          if (i === 16) f.sign(271, 1.436, 20.34, -0.468, 0.53, 0.42)
          if (i % 4 === 0) bin(g, one, u + 0.005, r + 0.09, y)
        }
      }
    }
  }
  for (const [i, t] of [
    0.0018, 0.14, 0.3013, 0.4657, 0.5953, 0.7643, 0.9238, 1.0754, 1.2392, 1.3834,
  ].entries()) {
    const f = frontage(g, one, t, 195.081)
    entrance(g, glass, f, y, i < 5 ? 261 : 263, true)
    planter(g, f, y, 4.6)
  }
  // Marked pedestrian crossings joining the two dropoff curbs.
  for (const t of [0.005, 0.47, 0.922, 1.382]) {
    const r = radius(one, departuresOne, t),
      f = frontage(g, one, t, r)
    for (const s of sides) {
      f.box(s * 2.35, y + 0.083, 0, 0.17, 0.027, 9.62, pale)
      f.box(s * 1.83, y + 0.081, 0, 0.085, 0.024, 9.62, stripe)
    }
    blade(g, one, t - 0.024, 174, 21.14, 259)
  }
}
// The main hall and east hammerhead have distinct radii. The profile is a
// transect of the DSM every 5–10 m. Narrow glazed ridges separate the bays.
function vault(
  g: Batch,
  c: Point,
  start: number,
  end: number,
  bays: number,
  sections: Point[],
  base: number,
) {
  const n = bays * 4
  for (let j = 1; j < sections.length; j++) {
    const [r, y] = sections[j - 1],
      [R, Y] = sections[j]
    ribbon(
      g,
      c,
      start,
      end,
      n,
      r,
      y,
      R,
      Y,
      j === sections.length - 1 ? 0x80a4ad : 0xedeae0,
      j === sections.length - 1 ? types.curtain : types.roofing,
    )
    for (const t of [start, end]) {
      const p = (r: number, y: number) => xy(c, t, r, y)
      g.quad(p(r, base), p(R, base), p(R, Y), p(r, y), 0x77919c, types.curtain, R - r, Math.max(y, Y) - base)
    }
    for (let k = 1; k < bays; k++) {
      const a = start + ((end - start) * k) / bays,
        w = 1.4 / r
      ribbon(g, c, a - w, a + w, 1, r, y + 0.18, R, Y + 0.18, tin)
      ribbon(g, c, a - w * 0.72, a + w * 0.72, 1, r, y + 0.36, R, Y + 0.36, 0x56829a, types.curtain)
      for (const s of sides) {
        const t = a + s * w * 0.916
        g.rod(xy(c, t, r, y + 0.325), xy(c, t, R, Y + 0.325), 0.195, pale, 4, 0.195, false)
      }
    }
  }
}
function barrel(g: Batch, A: Point, B: Point, w: number, y: number, rise: number) {
  const f = face(g, A, B),
    { p } = f
  const profile = (v: number) => y + rise * (1 - ((2 * v) / w) ** 2)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10 - 0.5) * w,
      b = a + w / 10,
      u = f.w * 0.5
    g.quad(
      p(-u, profile(a), a),
      p(u, profile(a), a),
      p(u, profile(b), b),
      p(-u, profile(b), b),
      i === 5 ? 0x87acba : 0xe2dfd3,
      i === 5 ? types.curtain : types.roofing,
      f.w,
      b - a,
    )
    for (const s of sides) g.tri(p(s * u, profile(a), a), p(s * u, profile(b), b), p(s * u, y, 0), silver)
  }
}
// Local apron control sits on top of the T1 processor. The freestanding
// airport control tower by the runways is an entirely separate building.
function apronCab(g: Batch, world: World) {
  const x = 9395.06,
    z = 4855.93
  const f = facade(g, x, z, -0.872)
  const pad = Array.from({ length: 24 }, (_, i): Point => {
    const a = (i * Math.PI) / 12,
      [u, , v] = f.p(37 * cos(a), 0, 16 * sin(a))
    return [u, v]
  })
  g.polygon({ p: pad }, 31.84, 0xa9b2b2, types.curtain, 25.81)
  g.polygon({ p: pad }, 32.898, pale, types.panel, 31.84)
  f.box(0, 29.96, 12.3, 37, 6.31, 15.74, 0xd5d5d1, types.panel)
  for (const [y, top, r, R, c] of [
    [32.8, 50.5, 5.31, 5.27, 0xd1d3d2],
    [50.5, 52, 5.51, 10.57, tin],
    [52, 57.52, 10.57, 10.57, 0xe1e2db],
    [57.52, 58.68, 10.68, 10.68, shadow],
    [58.68, 63.4, 10.68, 10.68, pale],
    [63.4, 64, 10.8, 10.8, tin],
    [64, 69, 6.16, 6.16, pale],
    [69, 74.11, 6.28, 8.13, dark],
    [74.11, 74.68, 9.32, 9.32, pale],
    [74.68, 75.14, 8.62, 7.33, 0xd2dad9],
  ])
    g.cylinder(x, y, z, r, top - y, c, 32, R, c === dark ? types.smoked : 0)
  for (let i = 0; i < 18; i++) {
    const u = (i * Math.PI) / 9
    g.rod(xy([x, z], u, 6.31, 69), xy([x, z], u, 8.24, 74.11), 0.095, tin, 5)
    g.cylinder(x + 8.53 * cos(u), 74.64, z + 8.53 * sin(u), 0.061, i % 3 === 1 ? 3.13 : 1.27, silver, 5)
  }
  g.cylinder(x, 75.12, z, 1.29, 1.07, 0xe7e8e3, 9)
  g.cylinder(x, 76.18, z, 0.21, 1.74, 0xff4d37, 6, 0.17, types.glow)
  world.block(x, z, 13.8, 13.8, 70.97)
}

function airsideOne(g: Batch, world: World, b: Building) {
  // Surveyed processor and three fingers, including the service passage
  // between the two halves of Pier D and the tunnel under Pier F.
  const main = [
    ...select(b, 79, 82, 96, 98, 99, 100),
    [9365.3, 5172] as Point,
    ...slice(b, 134, 168),
    ...select(b, 169, 170, 171, 172, 173, 257, 258, 259, 272, 273, 274, 275, 276),
    ...slice(b, 289, 294),
    ...select(b, 299, 300),
    [9351, 4798] as Point,
    [9332.5, 4826] as Point,
    ...slice(b, 576, 582),
    ...slice(b, 593, 597),
    ...slice(b, 608, 611),
    ...slice(b, 624, 628),
  ]
  const apron = 6.15,
    walls: Point[][] = []
  const wing = (p: Point[], h: number, raised = -0.15) => walls.push(concourse(g, world, p, h, apron, raised))
  wing(main, 25.825)
  wing([...select(b, 100, 101, 108, 109, 117, 118, 119, 130, 131, 132, 133), [9365.3, 5172]], 17.61)
  wing([...select(b, 119, 120, 127, 128, 129, 130)], 16.02, 11.03)
  // West gallery, with a clear service lane under its root.
  wing(
    [
      [9020, 5115],
      ...select(b, 2, 11, 51, 52),
      [9254, 5097.68],
      [9250, 5056.27],
      ...select(b, 667, 668),
      [9018.3, 5068.45],
    ],
    17.735,
  )
  wing(
    [
      [9254, 5097.68],
      [9270, 5096.1],
      [9265, 5054.7],
      [9250, 5056.27],
    ],
    17.737,
    11.74,
  )
  barrel(g, [9027, 5099.9], [9266, 5076.01], 39.98, 17.76, 7.64)
  // Crossing at the southwest root and the two service ramps at the fan
  // end. The centre section has full foundations between these openings.
  const root: Point = [9344.5, 4811],
    tip: Point = [9112, 4619.4]
  const spine = (d: number, v: number): Point => [
    root[0] - 0.77174 * d + 0.636 * v,
    root[1] - 0.636 * d - 0.77174 * v,
  ]
  for (const [u, v, clearance] of [
    [-3, 20, 11.25],
    [20, 265, -0.15],
    [265, 306, 11.32],
  ]) {
    wing([spine(u, -20.6), spine(u, 20.6), spine(v, 20.6), spine(v, -20.6)], 21.63, clearance)
  }
  barrel(g, root, tip, 41.23, 21.65, 3.87)
  const fan: Point = [9169.05, 4666.35]
  const head = [...arc(fan, -0.159, 1.536, 32, 77.43), ...arc(fan, 1.536, -0.159, 36, 155.85)]
  wing(head, 22.17)
  vault(
    g,
    fan,
    -0.159,
    1.536,
    11,
    [
      [77.43, 22.17],
      [85, 24.31],
      [94, 26.25],
      [105, 27.44],
      [116, 28.04],
      [126, 27.45],
      [136, 26.31],
      [146, 24.58],
      [152, 23.19],
      [155.85, 22.17],
    ],
    22.162,
  )
  // Detached low gates F95–99 accessed through a narrow glazed link.
  wing([...select(b, 171, 174, 175, 176, 177, 178, 179, 180, 247, 248, 251, 254, 256, 257)], 12.8, 10.38)
  wing(
    [
      ...select(
        b,
        180,
        181,
        182,
        183,
        184,
        185,
        199,
        200,
        201,
        202,
        203,
        204,
        205,
        206,
        207,
        208,
        209,
        210,
        211,
        212,
        213,
        214,
        215,
        216,
        217,
        218,
        221,
        247,
      ),
    ],
    14.32,
  )
  wing([...select(b, 189, 190, 191, 192)], 10.82, 8.6)
  // Barrel roof and its rear glazed clerestory. Lower glass is stepped out
  // over the arrivals lane while the tall curtain wall follows the roof.
  vault(
    g,
    one,
    -0.142,
    1.512,
    11,
    [
      [195.38, 32.11],
      [201, 33.37],
      [206, 34.91],
      [213, 37.04],
      [220, 38.58],
      [226, 39.31],
      [232, 39.65],
      [239, 39.44],
      [246, 38.61],
      [253, 37.11],
      [259, 35.43],
      [266, 32.69],
      [271, 30.9],
      [282, 25.84],
    ],
    25.8,
  )
  for (const t of [-0.142, 1.512]) {
    const p = (r: number, y: number) => xy(one, t, r, y)
    g.quad(p(195.56, 22.17), p(280, 22.17), p(280, 25.87), p(195.56, 25.87), green, types.curtain, 85, 3.7)
  }
  apronCab(g, world)
  boarding(g, world, oneStands, walls, apron)
}

// The pair of cross-braced stair towers with glazed pyramid caps flank the
// Link stop. Their centres and top elevations are distinct DSM peaks.
function stairTower(g: Batch, world: World, x: number, z: number, a: number) {
  const f = facade(g, x, z, -halfPi - a),
    { p, box } = f,
    r = 4.67
  box(0, 22.08, 0, 2 * r, 21.48, 2 * r, 0x465d6c, types.smoked)
  for (const s of sides) {
    for (const q of sides) box(s * r, 22.17, q * r, 0.416, 22.17, 0.416, pale)
    for (let i = 0; i < 5; i++) {
      const y = 11.3 + 5.42 * i
      box(0, y, r * s, 9.88, 0.39, 0.39, pale)
      box(r * s, y, 0, 0.39, 0.39, 9.88, pale)
      if (i < 3)
        for (const d of sides) {
          g.rod(p(d * r, y, r * s), p(-d * r, y + 5.42, r * s), 0.089, silver, 5)
          g.rod(p(r * s, y, d * r), p(r * s, y + 5.42, -d * r), 0.089, silver, 5)
        }
    }
    const apex = p(0, 35.14, 0)
    g.tri(apex, p(-r, 33, r * s), p(r, 33, r * s), 0x52717f, types.smoked)
    g.tri(apex, p(r * s, 33, -r), p(r * s, 33, r), 0x52717f, types.smoked)
    for (const q of sides) g.rod(apex, p(q * r, 33, s * r), 0.147, silver, 6)
  }
  world.obstacle({ p: rect(f, r * 2, r * 2), height: 35.06, minHeight: 11.12 })
}

function threeStreet(g: Batch, world: World, glass: Batch | undefined) {
  const a = -0.493,
    b = 0.728
  // Arrival façade. The door positions include the recessed B, D and F
  // bays. A line of cabs can stop under the upper level, beside the bus lane.
  curb(g, three, a, b, 91, 268.86, departuresThree, 4.85, 5.8)
  ribbon(g, three, a, b, 81, 265.54, 0.148, 273.7, 0.148, 0xc5c3bb, types.concrete)
  ribbon(g, three, a, b, 81, 265.54, -0.042, 265.54, 0.148, concrete)
  ribbon(g, three, a, b, 81, 265.56, 0.153, 265.68, 0.153, stripe)
  // Sloped glazed roof over the check-in hall. On the apron side, the
  // barrel continues as a shallow standing-seam aluminium shell.
  profile(g, three, -0.625, 0.805, 91, [
    [268.06, 11.11],
    [268.06, 12.37, 0x79989d, types.curtain],
    [281.88, 19.38, 0x4e7887, types.smoked],
    [282.75, 19.38, pale],
    [286, 19.11, roof, types.roofing],
    [291, 18.31, roof, types.roofing],
    [296, 16.64, roof, types.roofing],
    [300, 14.13, roof, types.roofing],
    [303, 11.11, roof, types.roofing],
  ])
  for (let j = 0; j <= 39; j++) {
    const t = -0.625 + (1.43 * j) / 39
    g.rod(xy(three, t, 267.9, 12.37), xy(three, t, 281.97, 19.59), 0.149, pale, 5)
  }
  for (const t of [-0.625, 0.805]) {
    const v = (r: number, h: number) => xy(three, t, r, h)
    g.quad(v(268, 11.01), v(303, 11.01), v(282, 19.44), v(268, 12.37), green, types.curtain, 35, 8.5)
    g.quad(v(281, 11.01), v(303, 11.01), v(297, 16.21), v(282, 19.4), 0x456a75, types.curtain, 22, 8.5)
  }
  // The suspended roof is carried by paired steel masts and diagonal stays.
  profile(g, three, a, b, 76, [
    [249.5, 11.39],
    [268.56, 11.39, 0xacb3b6, types.panel],
    [268.56, 11.91, pale],
    [249.5, 11.91, 0x969d9e, types.roofing],
    [249.5, 11.39, silver],
  ])
  for (let i = 0; i < 23; i++) {
    const t = a + ((b - a) * i) / 22
    const f = frontage(g, three, t, 257)
    f.box(0, 11.31, 1.769, 0.26, 0.286, 19.15, tin)
    if (Math.abs(t + 0.245) < 0.033 || Math.abs(t - 0.414) < 0.033 || Math.abs(t - 0.08) < 0.044) continue
    for (const s of sides) {
      const q = (r: number, y: number) => f.p(0.451 * s, y, r - 257)
      g.rod(q(258, 11.78), q(258, 20.21), 0.139, pale, 6)
      for (const r of [249.83, 267.52]) g.rod(q(258, 19.82), q(r, 11.84), 0.049, silver, 4)
      g.rod(q(258, 17.84), xy(three, t + 0.019 * s, 251.38, 11.94), 0.045, tin, 4)
    }
    for (let j = 0; j < 4; j++) f.box(0, 13.25 + 2.1 * j, 1, 1.15, 0.096, 0.116, pale)
    if (i % 3 === 0) blade(g, three, t + 0.002, 263.96, 9.85, t < 0.09 ? 269 : 259)
  }
  stairTower(g, world, 9405.1, 5875.31, -0.245)
  stairTower(g, world, 9422.49, 5701.7, 0.414)
  for (let i = 0; i < 102; i++) {
    const t = a + ((b - a) * (i + 0.5)) / 102,
      R = radius(three, departuresThree, t)
    const f = frontage(g, three, t, R)
    f.box(0, 4.939, 2.07, 0.262, 0.694, 13.538, concrete, types.concrete)
    if (i % 3 === 0) {
      uplight(g, three, t + 0.006, R + 3.05, 5.219)
      const [x, z] = radial(three, t, 266.71)
      if (
        !world.onRoad(x, z, 0.28) &&
        ![-0.477, -0.245, -0.075, 0.087, 0.284, 0.413, 0.618].some((u) => Math.abs(t - u) < 0.021)
      ) {
        pier(g, three, t, 266.71, -0.14, 5.545, 0.408)
        world.block(x, z, 0.68, 0.68, 5.37)
      }
    }
  }
  // Concrete columns below Departures follow the taxi-island radius.
  // Number 38 and its transverse loading blade are visible at the south end.
  for (let i = -23; i < 5; i++) {
    const t = 0.525 + 0.0436 * i
    if (i === 1 || [-0.245, 0.087, 0.414].some((a) => Math.abs(t - a) < 0.028)) continue
    const [x, z] = radial(three, t, 254)
    pier(g, three, t, 254, -0.1, 5.184, 0.515)
    world.block(x, z, 0.94, 0.94, 5.1)
    if (i === 0) {
      const f = facade(g, x, z, -t)
      f.sign(279, 0, 2.735, -0.56, 0.623, 0.542)
      f.box(-0.372, 2.516, -0.435, 0.118, 4.887, 0.13, silver)
      g.rod(f.p(-0.364, 0.081, -0.439), f.p(-0.364, 4.949, -0.439), 0.097, silver, 8)
    }
    if (i % 3 === 0) {
      const [a, b] = radial(three, t + 0.013, 253.567),
        f = facade(g, a, b, -t)
      f.box(0, 3.988, 0, 1.548, 1.047, 0.457, silver)
      f.sign(278, 0, 4.311, -0.285, 1.525, 0.338)
      f.box(0, 3.789, -0.253, 1.453, 0.612, 0.093, 0xf0f0e8)
      // Small black pictogram: passenger, case, vehicle on a painted stop line.
      f.box(-0.395, 3.809, -0.323, 0.045, 0.33, 0.047, charcoal)
      g.ball(...f.p(-0.395, 4.03, -0.32), 0.056, 0.056, 0.045, charcoal, 5, 3)
      f.box(-0.532, 3.74, -0.314, 0.122, 0.167, 0.061, charcoal)
      f.box(0.249, 3.788, -0.322, 0.593, 0.143, 0.046, charcoal)
      f.box(0.251, 3.898, -0.322, 0.335, 0.079, 0.048, charcoal)
      f.box(0.024, 3.61, -0.329, 1.215, 0.041, 0.038, charcoal)
      for (const s of sides) {
        f.box(s * 0.481, 4.798, 0, 0.063, 0.695, 0.08, silver)
        g.ball(...f.p(0.246 + s * 0.169, 3.708, -0.323), 0.065, 0.065, 0.057, charcoal, 5, 3)
      }
    }
  }
  // Pickup island interrupted at the controlled crossings. Leave two clear
  // one-way roads, outer taxis on the right and general arrivals on the left.
  for (const [u, v] of [
    [-0.47, -0.268],
    [-0.211, 0.067],
    [0.118, 0.397],
    [0.448, 0.67],
  ]) {
    ribbon(g, three, u, v, 19, 252.48, 0.135, 255.15, 0.135, 0xbcb7af, types.concrete)
    for (const r of [252.48, 255.15]) {
      ribbon(g, three, u, v, 19, r, -0.05, r, 0.135, concrete)
      ribbon(g, three, u, v, 19, r - 0.041, 0.144, r + 0.065, 0.144, stripe)
    }
  }
  for (const [i, t] of [-0.4765, -0.2454, -0.0753, 0.0872, 0.284, 0.4133, 0.618].entries()) {
    const f = frontage(g, three, t, 267.66)
    entrance(g, glass, f, 0, i < 6 ? 272 + i : 257, true)
    if (i !== 3) entrance(g, glass, frontage(g, three, t + 0.013, 267.72), 5.8, i < 2 ? 269 : 259, true)
    if (i % 2 === 0) blade(g, three, t + 0.047, 258, 3.566, 264, 3.162)
  }
  for (const t of [-0.355, -0.124, 0.029, 0.202, 0.353, 0.51, 0.63]) {
    const f = frontage(g, three, t, 253.83)
    f.box(0, 3.63, 0, 5.438, 0.18, 1.94, silver)
    for (const d of sides) {
      f.box(d * 2.639, 1.833, 0.582, 0.099, 3.62, 0.132, tin)
      pane(
        glass,
        [
          f.p(d * 2.692, 0.338, -0.78),
          f.p(d * 2.692, 0.338, 0.664),
          f.p(d * 2.692, 3.52, 0.664),
          f.p(d * 2.692, 3.52, -0.78),
        ],
        0x8cabb4,
      )
    }
    pane(
      glass,
      [f.p(-2.633, 0.338, 0.58), f.p(2.633, 0.338, 0.58), f.p(2.633, 3.52, 0.58), f.p(-2.633, 3.52, 0.58)],
      0x77959b,
    )
    f.sign(278, 0, 3.515, -1.006, 2.4, 0.402)
  }
  // Sheraton-level barrel-vaulted corridors and a higher glazed Link
  // overpass. The footprint and the rise of each are independent.
  for (const [A, B] of [
    [
      [9418.1, 5869.36],
      [9453.58, 5861.81],
    ],
    [
      [9440.97, 5707.47],
      [9469.86, 5721.9],
    ],
  ] as [Point, Point][]) {
    link(g, world, glass, A, B, 5.8, 5.75, 4.246)
    barrel(g, A, B, 5.76, 10.04, 1.001)
  }
  link(g, world, glass, [9397.47, 5787.32], [9434.1, 5790.98], 11.6, 13.61, 5.143)
  const bridge = face(g, [9397.47, 5787.32], [9434.1, 5790.98])
  bridge.sign(267, 0, 14.026, -6.941, 8.179, 0.966)
  // The curbside bridges run lengthways above the inner lanes. Blue glass
  // covers the lower walls and radiused sides of the barrel roof.
  for (const [u, v] of [
    [-0.475, -0.281],
    [0.195, 0.377],
    [0.473, 0.671],
  ]) {
    const n = 24
    profile(g, three, u, v, n, [
      [225.64, 5.11],
      [231.39, 5.11, silver],
      [231.39, 5.92, concrete],
      [231.39, 9.13, 0x638591, types.curtain],
      [230.37, 10.31, 0x376571, types.smoked],
      [226.66, 10.31, 0x638591, types.smoked],
      [225.64, 9.13, 0x376571, types.smoked],
      [225.64, 5.92, 0x638591, types.curtain],
      [225.64, 5.11, concrete],
    ])
    for (let j = 0; j <= n; j += 4) {
      const t = u + ((v - u) * j) / n
      const [x, z] = radial(three, t, 229.68)
      if (!world.onRoad(x, z, 0.56)) {
        pier(g, three, t, 229.68, -0.099, 5.24, 0.55)
        world.block(x, z, 0.988, 0.988, 5.21)
      }
    }
  }
}
function airsideThree(g: Batch, world: World, b: Building) {
  const walls: Point[][] = []
  const wing = (p: Point[], h: number, raised = -0.15) =>
    walls.push(concourse(g, world, p, h, 0.08, raised, 0x61878d))
  const processor: Point[] = [
    [9330.5, 5955.6],
    ...slice(b, 10, 27),
    ...slice(b, 38, 98),
    ...slice(b, 196, 211),
    [9319.5, 5870.53],
  ]
  wing(processor, 11.26)
  // Northern Pier A/B. The connecting gallery is raised across the ramp
  // road. Each long wall has a dark window band and a continuous sunshade.
  wing([...slice(b, 0, 3), [9279, 5922.7], [9290, 5893], ...slice(b, 214, 218)], 12.68)
  wing(
    [
      [9279, 5922.7],
      ...slice(b, 4, 9),
      [9330.5, 5955.6],
      [9319.5, 5870.53],
      b.p[212],
      b.p[213],
      [9290, 5893],
    ],
    14.94,
    4.85,
  )
  wing(slice(b, 27, 38), 4.411)
  barrel(g, [9152, 5941.31], [9297, 5904.18], 12.81, 12.71, 3.516)
  // South pier and its fan-shaped international gates. A service road
  // crosses beneath the glazed bridge between the gatehouse and gallery.
  wing(
    [
      ...slice(b, 118, 146),
      ...slice(b, 149, 151),
      ...slice(b, 154, 158),
      ...slice(b, 161, 170),
      b.p[175],
      b.p[176],
      ...slice(b, 179, 183),
    ],
    16.71,
    5.016,
  )
  wing(
    [
      ...slice(b, 130, 146),
      ...slice(b, 149, 151),
      ...slice(b, 154, 158),
      ...slice(b, 161, 170),
      b.p[175],
      b.p[176],
      b.p[179],
      [9146.5, 5595],
      [9143.5, 5542],
    ],
    5.064,
  )
  wing(
    [
      b.p[98],
      ...select(b, 101, 102, 106, 107, 110, 111, 114),
      [9199.4, 5570.9],
      [9186.2, 5607.7],
      ...select(b, 184, 187, 188, 191, 192, 195, 196),
    ],
    13.693,
  )
  wing([[9199.4, 5570.9], b.p[118], b.p[183], [9186.2, 5607.7]], 13.691, 5.12)
  barrel(g, [9174, 5575.9], [9337.32, 5648.76], 16.04, 13.713, 3.331)
  for (const [x, z, w, d] of [
    [9330.8, 5917.36, 39, 25],
    [9380, 5966, 28.6, 47],
    [9360.6, 5651, 34, 64],
    [9444.64, 5600.6, 47, 35],
  ]) {
    const f = facade(g, x, z, z < 5700 ? -0.687 : 0.381)
    f.box(0, 13.475, 0, w, 4.718, d, 0x9caaac, types.panel)
    f.box(0, 15.994, 0, w + 0.48, 0.43, d + 0.48, 0xcfd2cb)
    for (const s of sides) g.cylinder(...f.p(s * w * 0.245, 16.18, 0), 6.83, 1.449, silver, 16)
  }
  boarding(g, world, threeStands, walls, 0.08)
}

// Terminal garages. The service roads and car-rental exits go through their
// bottom levels. Leave those lanes clear, using real holes between the piers.
function garage(g: Batch, world: World, b: Building, hotel?: Building) {
  const t1 = b.id === 5191239,
    top = t1 ? 25.32 : 12.84,
    first = t1 ? 4.86 : 4.19,
    levels = t1 ? 6 : 3
  const shape = t1
    ? b
    : {
        p: select(
          b,
          0,
          1,
          2,
          3,
          4,
          5,
          12,
          13,
          14,
          15,
          16,
          18,
          24,
          26,
          31,
          33,
          34,
          39,
          41,
          42,
          49,
          50,
          51,
          52,
          53,
          54,
          55,
          56,
          57,
          59,
          68,
          69,
          71,
          74,
          75,
          76,
          78,
          79,
          80,
          81,
          82,
          83,
          84,
          85,
          86,
          93,
          94,
          95,
          96,
          97,
        ),
      }
  g.polygon(shape, first, 0x82898a, types.concrete)
  g.polygon(shape, top - 0.38, 0x343e43, types.panel, first)
  g.polygon(shape, top, 0xbbbbb3, types.concrete, top - 0.38, 0x787b7c)
  obstacle(world, shape.p, top + 0.98, first)
  for (let i = 0; i < shape.p.length; i++) {
    const f = face(g, shape.p[i], shape.p[(i + 1) % shape.p.length])
    if (f.w < 1.08) continue
    const n = Math.max(1, Math.round(f.w / 9.77))
    const outer = t1 && i >= 7 && i < 28
    for (let k = 0; k <= levels; k++) {
      const y = first + ((top - first) * k) / levels
      f.box(0, y + 0.15, -0.493, f.w + 0.23, 0.81, 1.11, 0xc3c2ba, types.concrete)
      if (!outer) f.box(0, y + 0.855, -0.864, f.w + 0.176, 0.138, 0.167, tin)
    }
    if (outer) {
      const w = f.w * 0.5,
        h = top + 1.048
      g.quad(
        f.p(-w, first + 0.23, -1.28),
        f.p(w, first + 0.23, -1.28),
        f.p(w, h, -1.28),
        f.p(-w, h, -1.28),
        0x939e9e,
        types.perforated,
        f.w,
        h - first,
      )
      f.box(0, h, -1.245, f.w + 0.196, 0.258, 0.388, silver)
    }
    for (let j = 0; j < n; j++) {
      const u = f.w * (j / n - 0.5),
        [x, , z] = f.p(u, 0, -0.575)
      f.box(u, (top + first + 0.72) * 0.5, -0.554, 0.51, top - first + 0.72, 0.916, 0xb4b6b3)
      if (!world.onRoad(x, z, 0.69)) {
        f.box(u, first * 0.5, -0.561, 0.66, first + 0.154, 0.817, concrete)
        f.box(u, 0.588, -0.561, 0.702, 0.641, 0.874, stripe)
        world.block(x, z, 0.66, 0.81, first)
      }
      if (outer) f.box(u, (first + top + 1.58) * 0.5, -1.331, 0.089, top - first + 0.68, 0.167, pale)
    }
  }
  const rng = random(t1 ? 117 : 318)
  if (t1) {
    const core = world.city.buildings.find((v) => v.id === 210655311)?.p
    const ramp = world.city.buildings.find((v) => v.id === 1586432109)
    if (ramp) {
      g.polygon(ramp, top + 0.13, shadow, types.panel, top - 0.24)
      for (let i = 0; i < ramp.p.length; i++) {
        const edge = face(g, ramp.p[i], ramp.p[(i + 1) % ramp.p.length])
        edge.box(0, top + 0.43, 0, edge.w, 0.83, 0.194, concrete)
      }
    }
    if (core) {
      obstacle(world, core, 31.34, top)

      g.polygon({ p: core }, 30.84, silver, types.panel, top)
      g.polygon({ p: core }, 31.36, pale, types.panel, 30.84)
    }
    const tower = facade(g, 9575.23, 5178.05, 0.092)
    tower.box(0, 27.39, 0, 20.5, 4.376, 37.3, silver, types.panel)
    tower.box(0, 29.58, 0, 21.07, 0.28, 37.88, pale)
    for (let i = 0; i < 4; i++)
      for (const s of sides)
        g.cylinder(...tower.p(s * 4.41, 29.72, -12.84 + i * 8.56), 2.89, 0.57, shadow, 10)
    const front = frontage(g, one, 0.701, 102.17)
    front.sign(260, 0, 13.412, 1.72, 18.43, 3.104)
    front.sign(256, 0, 17.312, 1.72, 18.43, 3.74)
  }
  // Long parking strips terminate at the curved parapets. Wheel stops and
  // roofs are much smaller than street cars at the usual viewing distance.
  const rows = t1 ? 16 : 19,
    cols = t1 ? 60 : 69
  const f = t1 ? facade(g, 9620, 5070, 0.099) : facade(g, 9537, 5770, 1.507)
  for (let row = 0; row < rows; row++) {
    const v = (row - (rows - 1) * 0.5) * (t1 ? 16.31 : 11.52)
    for (let j = 0; j < cols; j++) {
      const u = (j - (cols - 1) * 0.5) * (t1 ? 2.87 : 4.95),
        [x, , z] = f.p(u, 0, v)
      if (!inRing(x, z, shape.p) || (hotel && inRing(x, z, hotel.p))) continue
      if (
        t1 &&
        ((Math.abs(x - 9623) < 19 && Math.abs(z - 5064) < 73) ||
          (Math.abs(x - 9575) < 17 && Math.abs(z - 5178) < 25))
      )
        continue
      if (!sides.every((s) => inRing(x + 3 * s, z + 3 * s, shape.p) && inRing(x + 3 * s, z - 3 * s, shape.p)))
        continue
      if (j % 13 === 0) {
        g.cylinder(x, top, z, 0.086, 5.41, tin, 5)
        f.box(u, top + 5.41, v, 1.63, 0.13, 0.523, shadow)
      } else {
        const heading = t1 ? 0.099 : 1.507
        g.ground(x, z, 0.087, 5.91, top + 0.038, 0xe3b54f, types.lines, heading)
        if (rng() < 0.083) {
          f.box(
            u + 1.328,
            top + 0.499,
            v,
            1.82,
            0.78,
            4.376,
            [0xe0dfd9, 0x304661, 0x343941, 0x9f382e, 0xa0aaa6][j % 5],
          )
          f.box(u + 1.328, top + 1.155, v - 0.19, 1.639, 0.585, 2.782, 0x364c60)
          f.box(u + 1.328, top + 1.481, v - 0.19, 1.523, 0.076, 2.133, 0xc5c6c1)
        }
      }
    }
  }
}

function sheraton(g: Batch, world: World, hotel: Building) {
  // Recess the centre bay between the two stair cores, following the DSM
  // rather than sealing the notch in the single OSM roof outline.
  const p = [
    ...slice(hotel, 0, 4),
    [9491.73, 5804.8],
    [9467.12, 5802.16],
    [9469.9, 5785.18],
    [9494.12, 5786.41],
    ...slice(hotel, 6, 11),
    ...select(hotel, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31),
  ] as Point[]
  const podium = 14.64,
    top = 35.79
  g.polygon({ p }, podium, 0xc0c8be, types.panel, 12.78)
  g.polygon({ p }, top, 0x739596, types.curtain, podium)
  g.polygon({ p }, top + 0.57, tin, types.panel, top)
  obstacle(world, p, top, 12.78)
  for (let i = 0; i < p.length; i++) {
    const f = face(g, p[i], p[(i + 1) % p.length])
    if (f.w < 1.49) continue
    const n = Math.max(1, Math.round(f.w / 3.96)),
      h = (top - podium) / 6
    for (let k = 0; k < 6; k++) {
      const y = podium + k * h
      f.box(0, y + 0.55, -0.131, f.w + 0.1, 1.137, 0.286, k % 2 === 1 ? 0xa8c0be : 0x599698)
      f.box(0, y + 1.23, -0.188, f.w + 0.106, 0.166, 0.337, silver)
    }
    for (let j = 0; j <= n; j++) {
      f.box(
        f.w * (j / n - 0.5),
        (top + podium) * 0.5,
        -0.239,
        0.367,
        top - podium + 0.1,
        0.484,
        j % 2 === 1 ? 0x518f94 : 0x429194,
      )
    }
    f.box(0, top, -0.236, f.w + 0.11, 0.711, 0.541, 0x549397)
  }
  for (const [x, z, a] of [
    [9461.35, 5819.21, 0.09],
    [9468.41, 5767.33, -0.225],
  ]) {
    const f = facade(g, x, z, a)
    f.box(0, 38.548, 0, 15.72, 5.734, 26.81, silver, types.panel)
    f.box(0, 41.434, 0, 16.1, 0.222, 27.18, 0xd1d4d0)
    for (const s of sides) g.cylinder(...f.p(0, 41.51, s * 6.11), 3.58, 0.482, 0x485357, 12)
  }
  const end = facade(g, 9482.31, 5722.6, -0.43)
  end.sign(265, 0, 36.628, -0.157, 14.14, 2.318)
  const front = facade(g, 9479.26, 5784.49, -0.143)
  front.sign(265, 0, 36.658, 0.081, 15.89, 2.37)
  const rear = facade(g, 9468.75, 5877.02, Math.PI - 0.32)
  rear.sign(265, 0, 36.772, -0.099, 14.616, 2.526)
  // White entrance return and teal sloped glass over the hotel forecourt.
  const f = facade(g, 9474.7, 5793.35, -halfPi - 0.145)
  f.box(0, 14.063, -2.956, 17.54, 2.633, 5.874, pale, types.panel)
  f.box(0, 13.93, -5.819, 9.247, 2.411, 0.632, blue, types.smoked)
  f.box(0, 15.424, -7.436, 12.074, 0.367, 4.99, pale)
  f.sign(265, 0, 15.936, -9.828, 5.43, 0.98)
  for (const s of sides) f.box(s * 5.613, 14.09, -9.546, 0.137, 2.76, 0.193, tin)
}

export function pearsonOne(g: Batch, world: World, glass?: Batch) {
  const b = world.city.buildings.find((b) => b.id === 59439578)
  if (!b) return
  const start = g.positions.length,
    panes = glass?.positions.length ?? 0
  airsideOne(g, world, b)
  arrivalsOneStreet(g, world, glass)
  departuresOneStreet(g, glass)
  passengerPickups(g)
  datum(g, start, 9496, 4966, 164.85)
  if (glass) datum(glass, panes, 9496, 4966, 164.85)
}
export function pearsonThree(g: Batch, world: World, glass?: Batch) {
  const get = (id: number) => world.city.buildings.find((b) => b.id === id)
  // The centroid of the T1 garage falls just north of the z=5000 boundary.
  const g1 = get(5191239)
  if (g1) {
    const start = g.positions.length
    garage(g, world, g1)
    const annex = get(1586432106)
    if (annex) {
      // The northern service road runs under the annex passage.
      concourse(g, world, select(annex, 0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12), 11.64, 0)
      concourse(g, world, select(annex, 6, 7, 8, 9), 13.56, 6.07, 10.341)
    }
    datum(g, start, 9496, 4966, 164.85)
  }
  const b = get(8883468),
    g3 = get(34749640),
    hotel = get(96773158)
  if (!b) return
  const start = g.positions.length,
    panes = glass?.positions.length ?? 0
  airsideThree(g, world, b)
  threeStreet(g, world, glass)
  if (g3) garage(g, world, g3, hotel)
  if (hotel) sheraton(g, world, hotel)
  datum(g, start, 9426, 5790, 169.65)
  if (glass) datum(glass, panes, 9426, 5790, 169.65)
}
export function pearsonSatellite(g: Batch, world: World) {
  const b = world.city.buildings.find((b) => b.id === 8883468)
  if (!b) return
  const start = g.positions.length,
    p = select(b, 0, 1, 2, 3, 4, 5, 6, 7, 14, 15, 16, 17, 18, 19, 24, 25, 26, 27, 28, 29, 30, 31)
  concourse(g, world, p, 9.18, 0.02)
  concourse(g, world, select(b, 7, 8, 9, 10, 11, 12, 13, 14), 4.274, 0.02)
  concourse(g, world, select(b, 31, 32, 33, 34, 0), 4.275, 0.02)
  for (const [x, z] of [
    [9059, 6242],
    [9110, 6239],
    [9160, 6231],
    [9207.5, 6224],
  ]) {
    const f = facade(g, x, z, 0.095)
    f.box(0, 10.39, 0, 6.1, 2.449, 5.58, tin, types.panel)
    f.box(0, 11.678, 0, 6.291, 0.166, 5.791, silver)
    g.cylinder(x, 11.82, z, 1.849, 0.103, shadow, 9)
  }
  boarding(g, world, remoteStands, [p], 0.02)
  datum(g, start, 9163, 6213, 170.15)
}
