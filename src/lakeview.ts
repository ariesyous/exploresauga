// The two marinas share a basin. The municipal docks are the three
// north/south piers below the white building. PCYC has a headwalk with
// five arms and a separate diagonal pier system off its eastern shore.
import { facade } from './architecture.ts'
import { type Batch, type V, types, tint, cos, sin, tau } from './geometry.ts'
import { municipalPiers } from './lakeview-docks.ts'
import { boat, riprap } from './port-waterfront.ts'
import { bench, flag, tree, lamp } from './props.ts'
import { random, type World, type Point } from './world.ts'

const chalk = 0xf2efe9,
  silver = 0xc8cdcd,
  navy = 0x1c364c,
  iron = 0x35424d,
  teak = 0xa38a6b,
  stone = 0xc0b8aa,
  blue = 0x638792,
  sides = [-1, 1],
  quarter = Math.PI / 2
type Face = ReturnType<typeof facade>
const xz = ([x, , z]: V): Point => [x, z]
const heights = new Map([
  [126308566, 12.39],
  [177401713, 11.64],
  [177390066, 6.54],
  [418422601, 6.23],
  [536727873, 3.97],
  [177391534, 9.715],
  [177394301, 6.17],
])
export const lakeviewBuildings = new Set(heights.keys())

function line(g: Batch, a: Point, b: Point) {
  const yaw = Math.atan2(b[0] - a[0], b[1] - a[1])
  return { ...facade(g, ...a, yaw), len: Math.hypot(a[0] - b[0], a[1] - b[1]), yaw }
}

function fixed(g: Batch, start: number) {
  // Fixed local origin, over open water at 74.1 m above sea level.
  g.foundation(start, 2752, -6846)
}
function pontoon(g: Batch, a: Point, b: Point, w: number, stations = false) {
  const { box, len } = line(g, a, b)
  box(0, 0.537, len / 2, w, 0.444, len + 0.077, 0x514a40)
  box(0, 0.745, len / 2, w + 0.078, 0.091, len + 0.119, teak)
  if (stations)
    for (let i = 1; i < len; i += 9.873) {
      box(-w * 0.37, 0.99, i, 0.17, 1.176, 0.211, chalk)
      box(-w * 0.37, 1.56, i, 0.195, 0.152, 0.223, navy)
    }
}
type Run = {
  a: Point
  b: Point
  rows: number
  reach: number
  skip?: number
  motor?: number
  density?: number
  dock?: number
}
// Two adjacent berths share a finger. The longer boats in the Port Credit
// photographs sit on the eastern arms nearest the camera. The precise
// occupancy, colours and boat models vary by season and are illustrative.
function berths(
  g: Batch,
  world: World,
  { a, b, rows, reach, skip = 1, motor = 0.34, density = 0.803, dock = 0 }: Run,
) {
  const { p, box, len, yaw } = line(g, a, b),
    rng = random(Math.round(a[0] * 79 - a[1] * 63))
  const half = dock ? 1.263 : 0.944,
    spacing = (len - skip - 0.51) / rows
  if (!dock) pontoon(g, a, b, half * 2, true)
  for (let i = 0; i <= rows; i++) {
    const t = skip + i * spacing
    for (const s of sides) {
      const fuel = dock === 382 && s < 0
      if (fuel && Math.abs(t - 68.3) < 7.2) continue
      const size = dock === 384 && i < 6 ? 6.096 : reach
      const w = 0.734
      box(s * (half + size * 0.5), 0.655, t, size + 0.061, 0.225, w, teak)
      box(s * (half + size - 0.146), 0.76, t, 0.223, 0.822, 0.335, 0x817a6c)
      if (i === rows) continue
      for (const n of [0.25, 0.75]) {
        const v = t + spacing * n
        if (rng() > density || (fuel && Math.abs(v - 68.3) < 9.2)) continue
        const length = Math.min(size * (0.811 + rng() * 0.266), (spacing * 0.5 - 0.876) * 3.039)
        const [x, z] = xz(p(s * (half + length * 0.5 + 0.299), 0, v))
        if (a[1] < -6980 && x < 2520 && x > 2486) continue
        const big = rng() < motor
        boat(
          g,
          world,
          x,
          z,
          yaw + s * quarter + (big && rng() < 0.6 ? Math.PI : 0),
          length,
          Math.round(rng() * 94929),
          big,
        )
      }
    }
  }
}
function flotilla(g: Batch, world: World) {
  const start = g.positions.length
  for (const dock of municipalPiers)
    berths(g, world, {
      a: dock.start,
      b: dock.end,
      rows: dock.slips,
      reach: dock.reach,
      skip: dock.row,
      motor: dock.sign === 384 ? 0.51 : 0.72,
      density: 0.87,
      dock: dock.sign,
    })
  // OSM 1367144566, Marine fuel dock projects from the east side of A.
  const pump = line(g, [2803.427, -6767.356], [2831.513, -6766.004])
  pontoon(g, [2803.427, -6767.356], [2831.513, -6766.004], 3.92)
  for (const v of [2.1, 10.357, 18.511, 26.159]) {
    pump.box(0, 1.434, v, 0.59, 1.294, 0.844, 0xe9e3cd)
    pump.box(0, 1.869, v, 0.609, 0.524, 0.919, 0xb2322c)
    for (const s of sides) {
      pump.box(s * 0.312, 1.731, v, 0.018, 0.287, 0.561, iron)
      const hose = (t: number) => pump.p(0.422, 1.65 - 0.58 * sin(t), v + 0.392 * cos(t))
      for (let j = 0; j < 8; j++)
        g.rod(hose((Math.PI * j) / 8), hose((Math.PI * (j + 1)) / 8), 0.033, iron, 5)
    }
  }
  const shed = facade(g, ...xz(pump.p(0.015, 0, 14.359)), -0.047)
  shed.box(0, 2.207, 0, 3.815, 2.918, 3.254, chalk)
  shed.box(0, 2.586, 0, 3.883, 1.028, 3.356, blue, types.smoked)
  shed.box(0, 3.662, 0, 4.214, 0.278, 3.896, navy)
  shed.sign(385, 0, 3.543, -1.984, 3.892, 0.537)
  // Club west basin from OSM 35441105–35441109, including paired fingers.
  for (const spec of [
    { a: [2540.38, -6918.88], b: [2478.19, -6921.24], rows: 7, reach: 9.43, motor: 0.26 },
    { a: [2540.27, -6953.27], b: [2471.05, -6952.75], rows: 8, reach: 9.27, motor: 0.27 },
    { a: [2540.08, -6986.68], b: [2478.72, -6986.79], rows: 7, reach: 9.34, motor: 0.612 },
    { a: [2540.21, -6933.26], b: [2593.68, -6933.01], rows: 5, reach: 11.33, motor: 0.78 },
    { a: [2540.08, -6987.96], b: [2602.8, -6988.88], rows: 5, reach: 13.29, motor: 0.85, density: 0.946 },
  ] as Run[])
    berths(g, world, spec)
  const head: Point[] = [
    [2608.84, -6847.1],
    [2645.02, -6864.48],
    [2684.69, -6885.13],
    [2723.63, -6900.41],
    [2753.51, -6917.11],
    [2811.64, -6946.64],
  ]
  for (let k = 1; k < head.length; k++) pontoon(g, head[k - 1], head[k], 2.34, true)
  for (const spec of [
    { a: head[1], b: [2619.47, -6915.31], rows: 5, reach: 10.033 },
    { a: head[2], b: [2629.64, -7000.63], rows: 12, reach: 10.066 },
    { a: head[3], b: [2666.48, -7015.24], rows: 12, reach: 10.372 },
    { a: head[4], b: [2708.57, -7011.19], rows: 9, reach: 10.279, motor: 0.41 },
    { a: [2795.85, -6937.05], b: [2783.41, -6961.07], rows: 2, reach: 9.82, motor: 0.78 },
    { a: [2695.15, -6889.45], b: [2718.47, -6843.64], rows: 5, reach: 10.311 },
    { a: [2732.23, -6907.37], b: [2754.15, -6861.47], rows: 5, reach: 10.512 },
    { a: [2773.16, -6927.22], b: [2792.42, -6889.34], rows: 4, reach: 9.033 },
    { a: [2649.55, -6866.84], b: [2672.04, -6820.98], rows: 5, reach: 9.911 },
  ] as Run[])
    berths(g, world, spec)
  pontoon(g, [2638.04, -6781.24], [2650.07, -6787.18], 2.26)
  // Marine travel lift in the concrete storage yard.
  const crane = facade(g, 2671.06, -6783.76, -0.424)
  for (const s of sides) {
    crane.box(s * 4.014, 1.523, 0, 0.775, 0.855, 11.82, 0x236386)
    crane.box(s * 4.014, 8.134, 0, 0.62, 0.877, 11.216, 0x236386)
    for (const v of [-4.6, 4.6]) {
      crane.box(s * 4.014, 4.822, v, 0.62, 6.966, 0.674, 0x2c80a4)
      if (s === 1) crane.box(0, 8.456, v, 8.63, 0.691, 0.752, 0x276081)
      crane.box(s * 3.114, 5.615, v, 0.063, 5.87, 0.063, iron)
    }
  }
  fixed(g, start)
}

function quay(g: Batch, a: Point, b: Point, y: number, open: number[], side = -1) {
  const { p, box, len } = line(g, a, b),
    start = g.positions.length
  // The landside half shares the slim fixed apron with the graded path.
  box(0, (y + 0.24) / 2, len / 2, 0.474, y - 0.24, len + 0.1, 0x837c72, types.plaster)
  box(side * 2.425, y - 0.065, len / 2, 5.104, 0.166, len + 0.128, 0xbab5a9, types.concrete)
  box(side * 0.021, y + 0.048, len / 2, 0.63, 0.151, len + 0.145, teak)
  const count = Math.round(len / 4.41)
  for (let i = 0; i < count; i++) {
    const v = ((i + 0.5) * len) / count
    if (open.some((t) => Math.abs(v - t) < 1.62)) continue
    box(-side * 0.288, y * 0.57 + 0.128, v, 0.244, y * 0.96, 0.298, 0x56504a)
    const [x, z] = xz(p(0, 0, v))
    g.cylinder(x, y + 0.071, z, 0.132, 0.275, iron, 7)
    g.cylinder(x, y + 0.341, z, 0.184, 0.073, iron, 7)
  }
  fixed(g, start)
}

function harbourLine(g: Batch) {
  quay(g, [2691, -6710], [2806, -6704.5], 1.95, [23.785, 64.067, 109.035])
  quay(g, [2495.5, -6889.5], [2589, -6884.5], 2, [44.941])
  quay(g, [2589, -6884.5], [2645, -6775], 1.837, [42.078])
  const s = g.positions.length
  riprap(
    g,
    [
      [2806, -6703.4],
      [2805.5, -6690.5],
      [2806.17, -6652],
      [2803.2, -6630],
    ],
    2.143,
    2,
    2.424,
    17,
  )
  riprap(
    g,
    [
      [2691, -6710],
      [2684, -6715.5],
      [2685.5, -6732],
      [2694, -6747.5],
      [2685, -6772],
    ],
    1.663,
    2,
    2.324,
    31,
  )
  riprap(
    g,
    [
      [2495.5, -6889.5],
      [2458, -6916],
      [2460.5, -6928.5],
      [2454, -6932.5],
      [2454, -6954.5],
      [2459, -6959],
      [2460, -6970],
      [2456, -6977],
    ],
    1.978,
    2,
    2.596,
    42,
  )
  fixed(g, s)
}

function window(
  g: Batch,
  f: Face,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  n: number,
  c = chalk,
) {
  const { box } = f
  box(u, y, v, w, h, 0.141, blue, types.smoked)
  for (let j = 0; j <= n; j++) box(u + (j / n - 0.5) * w, y, v - 0.103, 0.074, h + 0.14, 0.107, c)
  for (const s of sides) box(u, y + s * h * 0.5, v - 0.122, w + 0.132, 0.084, 0.109, c)
}
function cabinRoof(
  g: Batch,
  f: Face,
  w: number,
  d: number,
  low: number,
  ridge: number,
  roof: number,
  trim = chalk,
) {
  const { p, box } = f
  for (const s of sides) {
    g.tri(p(-w / 2, low, (s * d) / 2), p(w / 2, low, (s * d) / 2), p(0, ridge, (s * d) / 2), trim)
    g.quad(
      p(0, ridge + 0.055, -d / 2),
      p(0, ridge + 0.055, d / 2),
      p((w * s) / 2, low + 0.055, d / 2),
      p((w * s) / 2, low + 0.055, -d / 2),
      roof,
      types.roofing,
    )
    box((s * w) / 2, low, 0, 0.117, 0.124, d, trim)
    for (const t of sides) g.rod(p((s * w) / 2, low, (t * d) / 2), p(0, ridge, (t * d) / 2), 0.105, trim, 4)
  }
  box(0, ridge + 0.082, 0, 0.183, 0.121, d, trim)
}

function municipal(g: Batch, world: World) {
  // The waterfront view shows two windowed dormers, a metal-clad cupola,
  // and a low veranda extending toward the flower beds and the marina.
  const start = g.positions.length,
    x = 2785.512,
    z = -6677.226,
    yaw = -0.0846
  const f = facade(g, x, z, yaw),
    { p, box } = f,
    whiteRoof = 0xf5f5ee
  box(0, 2.289, 0.073, 24.544, 4.787, 20.226, 0xe4dfd3, types.plaster)
  box(0, 0.449, 0.073, 24.822, 0.91, 20.312, 0x9c9689, types.plaster)
  for (const s of sides) {
    window(g, f, s * 7.19, 2.101, -10.096, 8.624, 2.466, 6)
    box(s * 2.495, 1.728, -10.159, 4.851, 3.163, 0.259, 0x283740)
    for (const v of [-11.109, -10.77]) box(s * 2.667, 3.776, v, 5.203, 0.236, 0.137, silver)
    for (const i of [-1, 1])
      box(s * 2.724 + i * 1.017, 1.565, -10.342, 1.931, 2.86, 0.129, 0x587782, types.smoked)
    const side = facade(g, ...xz(p(s * 12.268, 0, 0)), yaw - s * quarter)
    for (let i = -1; i <= 1; i++) window(g, side, i * 5.56, 2.398, -0.017, 4.187, 2.203, 3, silver)
    const back = facade(g, ...xz(p(0, 0, 10.221)), yaw + Math.PI)
    window(g, back, s * 7.566, 2.197, 0, 6.579, 2.335, 4)
  }
  const back = facade(g, ...xz(p(0, 0, 10.214)), yaw + Math.PI)
  window(g, back, 0, 1.69, 0, 4.15, 3.201, 4)
  back.box(0, 3.626, -1.053, 7.989, 0.334, 2.409, chalk)
  back.sign(381, 0, 3.999, -1.493, 5.369, 1.128)
  for (const s of sides) back.box(s * 3.449, 1.819, -1.854, 0.209, 3.585, 0.207, navy)
  cabinRoof(g, facade(g, x, z, yaw + quarter), 22.19, 25.783, 4.476, 9.464, whiteRoof)
  for (let i = -16; i <= 16; i++) {
    const u = i * 0.763
    for (const s of sides) g.rod(p(u, 4.552, s * 11.097), p(u, 9.556, 0), 0.024, 0xccd0cf, 4, 0.023, false)
  }
  box(0, 4.238, -11.974, 25.717, 0.255, 4.847, whiteRoof)
  box(0, 4.099, -14.348, 25.831, 0.166, 0.188, 0xb0b8bd)
  box(0, 4.12, -11.731, 25.484, 0.212, 4.032, silver)
  for (const u of [-12.19, -6.833, -2.624, 2.624, 6.833, 12.19])
    box(u, 2.147, -13.911, 0.197, 4.186, 0.212, chalk)
  f.sign(381, 0, 3.822, -10.577, 4.842, 0.898)
  f.sign(386, 8.107, 3.818, -10.586, 5.661, 0.863)
  for (const s of sides) {
    const a = s * 7.236
    const dormer = facade(g, ...xz(p(a, 0, -6.047)), yaw)
    dormer.box(0, 5.369, 0, 5.759, 3.017, 6.626, 0xf3f1e7)
    cabinRoof(g, dormer, 6.376, 7.511, 6.717, 8.595, whiteRoof)
    window(g, dormer, 0, 5.49, -3.349, 4.742, 2.118, 3)
    for (let i = -8; i <= 8; i++) dormer.box(i * 0.326, 4.861, -4.396, 0.031, 0.992, 0.037, iron)
    dormer.box(0, 5.334, -4.396, 5.265, 0.067, 0.068, iron)
    dormer.box(0, 4.393, -3.829, 5.742, 0.11, 1.139, 0x858b8c)
  }
  const cupola = facade(g, x, z, yaw)
  cupola.box(0, 9.905, 0, 4.454, 3.322, 4.118, chalk)
  for (let i = 0; i < 4; i++)
    window(g, facade(g, x, z, yaw + quarter * i), 0, 10.397, i % 2 ? -2.236 : -2.078, 3.117, 1.615, 2)
  cabinRoof(g, facade(g, x, z, yaw + quarter), 4.901, 4.877, 11.487, 12.302, whiteRoof)
  g.foundation(start, x, z)
  g.ground(...xz(p(0, 0, -15.688)), 24.531, 10.856, 0.094, stone, types.paving, yaw)
  g.ground(...xz(p(0, 0, 13.128)), 24.452, 5.414, 0.09, stone, types.concrete, yaw)
  // Café tables beneath the two gables. Keep the central path open.
  for (const s of sides)
    for (let j = 0; j < 3; j++) {
      const [x, z] = xz(p(s * (4.357 + j * 3.04), 0, -15.332))
      g.cylinder(x, 0.025, z, 0.116, 0.706, iron, 7)
      g.cylinder(x, 0.716, z, 0.683, 0.079, chalk, 10)
      world.block(x, z, 1.176, 1.173, 0.769)
      for (const t of [-1, 1]) {
        g.box(x + t * 0.901, 0.423, z, 0.534, 0.078, 0.572, chalk)
        g.box(x + t * 1.123, 0.638, z, 0.083, 0.514, 0.546, silver)
        for (const v of [-0.237, 0.237]) g.box(x + t * 0.91, 0.234, z + v, 0.307, 0.44, 0.061, silver)
      }
    }
  const rng = random(6008)
  for (const s of sides) {
    const [x, z] = xz(p(s * 7.446, 0, -18.415))
    g.ground(x, z, 9.751, 2.317, 0.105, 0x62513c, types.plaster, yaw)
    for (let i = 0; i < 43; i++) {
      const [x, z] = xz(p(s * (2.825 + rng() * 9.248), 0, -17.517 - rng() * 1.711))
      const r = 0.235 + rng() * 0.319
      g.ball(x, 0.457, z, r, 0.286 + r * 0.362, r, tint(0x53703e, 0.76 + rng() * 0.47), 6, 3)
      if (i % 3) g.ball(x, 0.756, z, 0.149, 0.114, 0.124, i % 2 ? 0xd53f48 : 0xe7d59f, 5, 3)
    }
  }
}

function fence(g: Batch, a: Point, b: Point, h: number, c: number, rails = 3) {
  const { len, p, box } = line(g, a, b),
    count = Math.ceil(len / 2.21)
  for (let i = 0; i <= count; i++) g.cylinder(...p(0, 0, (len * i) / count), 0.044, h, c, 5)
  for (let j = 0; j < rails; j++) box(0, (h * (j + 1)) / rails, len * 0.5, 0.069, 0.062, len, c)
}

function club(g: Batch, world: World) {
  // OSM 177401713, the long ridge runs diagonally to the docks. The west
  // gable crosses the main hall and projects over the rounded dining windows.
  const start = g.positions.length,
    x = 2548,
    z = -6845.77,
    yaw = -0.551
  const f = facade(g, x, z, yaw),
    { p, box } = f,
    roof = 0x68736f,
    wall = 0xdadad1
  box(0, 3.243, 0, 46.079, 6.738, 11.944, wall, types.plaster)
  box(-12.467, 3.367, 0, 11.231, 6.946, 20.776, wall, types.plaster)
  box(4.609, 2.082, -8.753, 14.798, 4.253, 5.613, 0xdddcd4, types.plaster)
  box(5.702, 3.33, 7.19, 12.168, 6.886, 4.559, wall, types.plaster)
  cabinRoof(g, facade(g, x, z, yaw + quarter), 12.754, 46.899, 6.549, 9.039, roof, silver)
  cabinRoof(g, facade(g, ...xz(p(-12.462, 0, -0.591)), yaw), 12.646, 23.029, 6.738, 9.226, roof)
  for (let u = -21.863; u < 23; u += 1.197) {
    if (Math.abs(u + 12.4) < 5.718) continue
    for (const s of sides) g.rod(p(u, 9.123, 0), p(u, 6.612, s * 6.383), 0.035, 0x49514d, 4, 0.034, false)
  }
  // Hipped lantern at the junction of the roofs, visible from the western pier.
  const lantern = facade(g, ...xz(p(-12.456, 0, 3.079)), yaw)
  lantern.box(0, 9.687, 0, 4.108, 2.54, 4.087, chalk)
  cabinRoof(g, lantern, 4.645, 4.618, 10.892, 11.662, roof)
  for (let i = 0; i < 4; i++)
    window(g, facade(g, ...xz(p(-12.456, 0, 3.079)), yaw + i * quarter), 0, 9.857, -2.025, 3.127, 1.532, 3)
  box(4.847, 9.394, 0, 1.615, 0.937, 2.51, 0x888981)
  box(4.847, 9.936, 0, 1.774, 0.188, 2.671, 0x565954)
  // Wraparound balcony and two levels of windows beneath the projecting gable.
  for (let i = 0; i < 12; i++) {
    const t0 = (i / 12 - 0.5) * Math.PI,
      t1 = ((i + 1) / 12 - 0.5) * Math.PI
    const profile = (t: number, r: number, h: number) =>
      p(-12.451 + r * sin(t), h, -7.889 - r * 0.811 * cos(t))
    const u = profile(t0, 4.942, 0),
      v = profile(t1, 4.942, 0)
    const a = Math.atan2(u[2] - v[2], v[0] - u[0])
    const bay = facade(g, (u[0] + v[0]) * 0.5, (u[2] + v[2]) * 0.5, a)
    const w = Math.hypot(u[0] - v[0], u[2] - v[2])
    bay.box(0, 3.364, 0.184, w + 0.174, 6.73, 0.415, 0xcdc9bd)
    for (const y of [1.941, 5.265]) window(g, bay, 0, y, -0.036, w - 0.169, 2.179, 1)
    g.quad(
      profile(t0, 4.74, 3.329),
      profile(t1, 4.74, 3.329),
      profile(t1, 6.527, 3.329),
      profile(t0, 6.527, 3.329),
      teak,
    )
    g.quad(
      profile(t0, 6.527, 3.159),
      profile(t1, 6.527, 3.159),
      profile(t1, 6.527, 3.329),
      profile(t0, 6.527, 3.329),
      0x594431,
    )
    g.rod(profile(t0, 6.451, 3.293), profile(t0, 6.451, 4.37), 0.055, navy, 5)
    for (const y of [3.576, 3.926, 4.32]) g.rod(profile(t0, 6.452, y), profile(t1, 6.452, y), 0.031, navy, 4)
  }
  for (let i = -2; i <= 2; i++) {
    const u = -12.461 + 1.685 * i
    const l = 7.186,
      h = 8.946 - Math.abs(i) * 0.71
    if (l >= h) continue
    box(u, (l + h) / 2, -12.136, 1.371, h - l, 0.122, blue, types.smoked)
  }
  const left = facade(g, ...xz(p(-23.047, 0, 0)), yaw + quarter)
  for (const y of [1.937, 5.216]) window(g, left, 0, y, 0, 9.511, 2.056, 7)
  for (const u of [-20.537, -4.261])
    for (const y of [1.95, 5.205]) window(g, f, u, y, -5.979, 4.515, 1.984, 3)
  box(-20.632, 3.194, -7.135, 6.919, 0.27, 2.721, 0x755538)
  for (let i = 0; i < 7; i++) box(-23.611 + i * 1.019, 3.927, -8.437, 0.072, 1.207, 0.07, navy)
  box(-20.541, 4.402, -8.436, 6.339, 0.074, 0.084, navy)
  f.sign(387, 19.551, 5.218, -6.109, 4.959, 1.498)
  const rear = facade(g, ...xz(p(0.476, 0, 9.392)), yaw + Math.PI)
  window(g, rear, -5.301, 4.969, -0.093, 9.28, 2.221, 6)
  window(g, rear, -4.024, 2.626, -0.099, 6.049, 2.177, 4)
  rear.sign(397, -4.273, 4.014, -0.322, 5.197, 0.686)
  // The seasonal white event canopy has a very shallow arched fabric section.
  for (let i = 0; i < 10; i++) {
    const q = (j: number, v: number) => p(-3.052 + j * 1.574, 3.513 + 1.281 * sin((Math.PI * j) / 10), v)
    g.quad(q(i, -19.527), q(i, -9.217), q(i + 1, -9.217), q(i + 1, -19.527), 0xf7f3e8)
    for (const v of [-19.527, -14.316, -9.217]) g.rod(q(i, v), q(i + 1, v), 0.059, silver, 5)
  }
  for (const u of [-3.052, 12.688])
    for (const v of [-19.527, -14.316, -9.217]) box(u, 1.77, v, 0.12, 3.627, 0.12, silver)
  for (const s of sides)
    for (let i = 0; i < 5; i++) {
      const u = -1.545 + i * 3.112
      g.cylinder(...p(u, 0.823, -15.359 + s * 2.371), 0.773, 0.118, chalk, 9)
      g.cylinder(...p(u, 0.254, -15.359 + s * 2.371), 0.139, 0.651, iron, 6)
    }
  g.foundation(start, x, z)
  g.ground(...xz(p(-0.2, 0, -15.509)), 26.221, 11.847, 0.061, 0xb2a897, types.concrete, yaw)
  // Outdoor pool, yard office, change rooms and a turquoise privacy fence.
  const pool: Point[] = [
    [2602.59, -6799.57],
    [2607.64, -6807.52],
    [2600.13, -6812.04],
    [2593.39, -6817.47],
    [2591.47, -6817.56],
    [2587.01, -6809.96],
  ]
  g.ground(2597.432, -6808.534, 22.32, 13.343, 0.076, 0xe8dfce, types.concrete, yaw)
  g.polygon({ p: pool }, 0.125, 0x65d5e1)
  const corners: Point[] = [
    [2584.359, -6808.444],
    [2591.453, -6820.461],
    [2610.744, -6808.772],
    [2603.377, -6796.728],
  ]
  for (let i = 0; i < 4; i++) fence(g, corners[i], corners[(i + 1) % 4], 1.374, 0xb9c7c6)
  world.obstacle({ p: pool, height: 1.139 })
  for (const [x, z, d, h] of [
    [2614.454, -6797.697, 12.583, 5.024],
    [2596.487, -6770.248, 18.445, 3.25],
  ]) {
    const f = facade(g, x, z, yaw),
      first = g.positions.length
    f.box(0, h * 0.5, 0, 6.686, h, d, wall, types.plaster)
    cabinRoof(g, f, 7.253, d + 0.563, h, h + 1.067, roof)
    window(g, f, 0, h * 0.543, -d * 0.5, 4.123, 1.575, 3)
    g.foundation(first, x, z)
  }
  flag(g, 2579.296, -6876.207, 12.937, 0.898)
  for (let i = 0; i < 9; i++) {
    const x = 2547.151 + i * 3.341,
      z = -6879.46 + i * 0.186
    g.cylinder(x, 0.091, z, 0.078, 6.279, chalk, 6, 0.032)
  }
  for (const x of [2498.617, 2507.177, 2520.78, 2531.071, 2565.44, 2573.53, 2586.213]) {
    const z = -6884.775 + (x - 2496.4) * 0.0535
    bench(g, x, z, -0.054)
  }
  for (const [x, z, h] of [
    [2507, -6852, 8.026],
    [2512, -6852, 7.313],
    [2517, -6860, 6.47],
    [2575, -6871, 5.957],
    [2574, -6836, 7.98],
    [2617, -6819, 6.888],
    [2524.51, -6805.51, 8.901],
    [2547.123, -6811, 7.681],
    [2529, -6824, 5.458],
  ])
    tree(g, x, z, h, Math.round(x))
}

function publicSpace(g: Batch, world: World) {
  const line: Point[] = [
    [2686.21, -6704.937],
    [2764.069, -6699.542],
    [2802.532, -6697.541],
  ]
  g.path(line, 4.453, 0.092, 0xbcb5aa, types.paving)
  for (const u of [2699.448, 2710.463, 2727.133, 2732.237, 2738.726, 2750.022, 2774.327, 2780.72, 2791.926]) {
    const z = -6704.937 + 0.0635 * (u - 2686.217) + 2.153
    bench(g, u, z, -0.0635)
    if (!world.onRoad(u, z, 0.375)) world.block(u, z, 1.986, 0.527, 1.126)
  }
  for (const x of [2711.977, 2747.321, 2797.117]) {
    const z = -6703.437 + 0.055 * (x - 2686.217) + 2.352
    lamp(g, x, z, 5.768)
  }
  for (const [x, z, h] of [
    [2693.3, -6691.4, 11.486],
    [2698.9, -6696.8, 9.443],
    [2707.9, -6683.2, 7.613],
    [2710.291, -6689.725, 6.871],
    [2711.9, -6660, 8.228],
    [2722.5, -6690.174, 6.019],
    [2734.6, -6686.891, 7.345],
    [2746, -6688.97, 6.023],
    [2753.1, -6695.237, 8.426],
    [2757.86, -6678.116, 8.045],
    [2778.614, -6654.993, 10.573],
    [2800.147, -6654.761, 8.457],
  ])
    tree(g, x, z, h, Math.round(x))
  flag(g, 2751.614, -6696.687, 12.9, 0.79)
  const park = facade(g, 2781.711, -6648.312, Math.PI - 0.011)
  park.box(0, 1.345, 0, 4.7, 1.614, 0.208, navy)
  park.sign(389, 0, 1.536, -0.189, 4.334, 1.015)
  for (const s of sides) park.box(s * 2.012, 0.984, 0.109, 0.149, 1.965, 0.162, navy)
  world.block(2781.711, -6648.312, 4.691, 0.297, 2.157)
  const yard = facade(g, 2710.348, -6616.989, Math.PI)
  yard.sign(390, 1.984, 2.024, -0.057, 1.878, 0.785)
  yard.box(1.984, 1.224, 0.022, 0.114, 2.445, 0.14, navy)
}

function splashPad(g: Batch, world: World) {
  // Douglas Kennedy Headland. The northern ring and the large blue splash
  // pad are separate OSM polygons. Retain the gap to the playground on the east.
  const centre: Point = [2931.422, -6666.521]
  const [x, z] = centre
  const path = (n: number, r: number, a: number, b: number): Point[] =>
    Array.from({ length: n }, (_, i) => [a + r * cos((tau * i) / n), b + r * sin((tau * i) / n)])
  g.polygon({ p: path(29, 20.072, x, z) }, 0.072, 0x507eae)
  g.polygon({ p: path(27, 15.331, x, z) }, 0.081, 0xded8c3, types.concrete)
  g.polygon({ p: path(19, 5.896, 2915.677, -6639.139) }, 0.069, 0xc5bcaa, types.concrete)
  g.polygon({ p: path(18, 10.74, 2967.954, -6666.175) }, 0.087, 0xcba16d, types.plaster)
  const spring = (u: number, v: number, angle: number, h: number, r: number, c: number) => {
    const q = (i: number): V => [
      u + r * cos((i * Math.PI) / 12) * cos(angle),
      h * sin((i * Math.PI) / 12),
      v + r * cos((i * Math.PI) / 12) * sin(angle),
    ]
    for (let j = 0; j < 12; j++) g.rod(q(j), q(j + 1), 0.087, c, 6, 0.089, false)
  }
  for (let i = -1; i <= 1; i++) {
    spring(
      x + 3.874 + i * 0.98,
      z - 1.863 + i * 1.633,
      0.493,
      2.943,
      1.932,
      [0xce413e, 0xe7a837, 0x4285b9][i + 1],
    )
    g.cylinder(x - 4.16 + i * 1.951, 0.046, z - 0.78, 0.166, 0.621, 0x348c6c, 8)
  }
  for (const [u, v, a] of [
    [-4.598, -4.583, 1.13],
    [-6.48, -2.14, -0.92],
    [1.223, 4.271, 0.416],
    [3.451, 3.586, -0.936],
  ]) {
    const s = x + u,
      t = z + v
    g.rod([s, 0, t], [s + sin(a) * 0.747, 4.037, t + cos(a) * 0.793], 0.076, 0x35874a, 7)
    g.rod(
      [s + sin(a) * 0.568, 3.074, t + cos(a) * 0.596],
      [s + sin(a) * 0.745, 4.111, t + cos(a) * 0.804],
      0.13,
      0x9f5f33,
      8,
    )
  }
  for (const [u, v, c] of [
    [-11.285, 4.038, 0x7959af],
    [9.147, 6.947, 0xd94c88],
    [-2.267, -10.603, 0x96c72c],
  ]) {
    g.cylinder(x + u, 0.084, z + v, 0.129, 2.772, 0x327979, 7)
    g.cylinder(x + u, 2.769, z + v, 2.047, 0.174, c, 10, 1.839)
    g.cylinder(x + u, 2.932, z + v, 1.845, 0.594, c, 10, 0.124)
  }
  for (const [u, v] of [
    [2965.117, -6662.691],
    [2972.671, -6667.611],
  ]) {
    for (const s of sides) for (const t of sides) g.cylinder(u + s, 0, v + t, 0.085, 3.3, navy, 6)
    g.box(u, 1.736, v, 2.164, 0.177, 2.145, 0xc17c47)
    g.cylinder(u, 3.149, v, 1.812, 0.779, 0x427faa, 5, 0.113)
    g.quad(
      [u - 1.09, 1.832, v - 0.51],
      [u - 1.09, 1.832, v + 0.51],
      [u - 4.157, 0.383, v + 0.49],
      [u - 4.157, 0.383, v - 0.49],
      0xe5ad36,
    )
    for (let i = 0; i < 5; i++)
      g.box(u + 1.14 + i * 0.243, 1.649 - i * 0.289, v, 0.277, 0.164, 1.17, 0x469186)
  }
  const first = g.positions.length
  const front = facade(g, 2940.22, -6639.41, 0.625)
  front.box(0, 1.746, 0, 25.289, 3.64, 9.029, 0xada391, types.brick)
  front.box(0, 1.745, -9.718, 8.706, 3.634, 11.337, 0xada391, types.brick)
  cabinRoof(g, facade(g, 2940.22, -6639.41, 0.625 + quarter), 10.041, 26.002, 3.435, 5.883, 0x657679)
  cabinRoof(g, facade(g, ...xz(front.p(0, 0, -8.083)), 0.625), 9.416, 16.277, 3.437, 5.879, 0x657679)
  for (const s of sides) window(g, front, s * 8.513, 1.957, -4.548, 3.125, 2.742, 2, navy)
  front.sign(391, 0, 3.927, -16.177, 5.067, 0.839)
  front.box(0, 1.585, -15.432, 2.371, 2.877, 0.236, 0x4d5652)
  g.foundation(first, 2940, -6640)
  for (const [x, z, h] of [
    [2892, -6664, 9.406],
    [2899, -6647, 9.817],
    [2901, -6623, 8.516],
    [2903, -6631, 10.25],
    [2903, -6701, 9.952],
    [2908, -6702, 13.88],
    [2915, -6695, 9.612],
    [2924, -6697, 12.877],
    [2928, -6693, 11.983],
    [2931, -6698, 14.708],
    [2955, -6702, 10.255],
    [2967, -6688, 11.005],
    [2987, -6680, 9.156],
    [2921, -6617, 11.917],
  ]) {
    if (!world.onRoad(x, z, 0.612)) tree(g, x, z, h, Math.round(x))
  }
  for (const [x, z, a] of [
    [2907.52, -6660.88, 1.62],
    [2918.09, -6687.043, 0.33],
    [2950.293, -6677.884, -1.164],
    [2952.432, -6663.914, -1.481],
  ])
    bench(g, x, z, a)
}

function sailing(g: Batch) {
  for (const [x, z, yaw, h, w, d] of [
    [2394.837, -6693.978, 0.419, 5.94, 10.025, 17.151],
    [2393.787, -6802.241, -0.0836, 3.687, 20.438, 9.724],
  ]) {
    const f = facade(g, x, z, yaw),
      start = g.positions.length
    f.box(0, h / 2, 0, w, h, d, 0xe6ddcd, types.plaster)
    const wide = w > d
    cabinRoof(
      g,
      facade(g, x, z, yaw + (wide ? quarter : 0)),
      Math.min(w, d) + 0.618,
      Math.max(w, d) + 0.642,
      h,
      h + (wide ? 2.279 : 3.471),
      0x60747c,
    )
    window(g, f, 0, 1.879, -d * 0.5, w * 0.649, 2.952, 5)
    if (!wide) {
      window(g, f, 0, 4.648, -d * 0.5, 6.689, 1.573, 4)
      f.sign(392, 0, 6.538, -d * 0.5 - 0.434, 5.247, 1.315)
    }
    g.foundation(start, x, z)
  }
}

export function lakeview(g: Batch, world: World) {
  for (const b of world.city.buildings) {
    const height = heights.get(b.id)
    if (height) world.obstacle({ ...b, height })
  }
  flotilla(g, world)
  harbourLine(g)
  municipal(g, world)
  club(g, world)
  publicSpace(g, world)
  splashPad(g, world)
  sailing(g)
}

// Public path out to the smaller breakwater, with a view north toward
// the yacht club. The second, longer offshore arm carries the red beacon.
export function lakeviewPier(g: Batch, world: World) {
  const s = g.positions.length
  riprap(
    g,
    [
      [2415, -7043],
      [2424.5, -7041.5],
      [2451, -7039.5],
      [2458.5, -7035.5],
      [2467, -7034],
      [2488, -7038],
      [2536, -7042.5],
      [2564.5, -7040],
      [2569.5, -7036],
      [2572, -7030],
      [2571, -7024.5],
      [2565, -7019.5],
      [2528.5, -7021.5],
      [2470.5, -7010.5],
      [2458, -7005],
      [2457.5, -7000],
    ],
    2.076,
    2,
    2.258,
    879,
  )
  riprap(
    g,
    [
      [2817.5, -7000],
      [2745.5, -7035],
      [2735.5, -7034.5],
      [2721, -7046],
      [2672, -7068.5],
      [2650.5, -7074.5],
      [2556, -7088.5],
      [2526, -7100],
      [2521.5, -7104.5],
      [2521.5, -7110.5],
      [2524, -7115.5],
      [2529.5, -7118],
      [2600.5, -7101],
      [2671, -7089],
      [2861.5, -7002.5],
    ],
    2.714,
    2,
    3.371,
    106,
  )
  fixed(g, s)
  const x = 2532.09,
    z = -7107.16
  g.cylinder(x, 0.04, z, 1.216, 0.413, 0xaaa198, 10)
  g.cylinder(x, 0.437, z, 0.734, 3.07, chalk, 9, 0.473)
  g.cylinder(x, 3.446, z, 0.576, 0.791, 0xb3352d, 9)
  g.cylinder(x, 4.22, z, 0.237, 0.216, 0xff4832, 8, 0.123, types.glow)
  world.block(x, z, 1.497, 1.497, 4.4)
  for (const [u, v] of [
    [2461.836, -7020.852],
    [2500.68, -7025.792],
    [2534.158, -7028.686],
    [2559.918, -7030.391],
  ])
    bench(g, u, v, 0.116)
  flag(g, 2416.56, -7017.7, 11.6, 0.785)
  const sign = facade(g, 2444.059, -7020.003, Math.PI)
  sign.sign(396, 0, 1.698, 0, 2.947, 0.641)
  sign.box(0, 0.904, 0.13, 0.182, 1.797, 0.146, navy)
  for (const [u, v, h] of [
    [2427.564, -7028.391, 7.461],
    [2432.033, -7031.243, 8.994],
    [2442.568, -7025.949, 8.516],
    [2455.147, -7028.081, 5.372],
    [2449.963, -7031.026, 7.382],
  ])
    tree(g, u, v, h, Math.round(u))
  const picnic = facade(g, 2433.33, -7001.36, 0.182)
  for (const i of sides)
    for (const j of sides) picnic.box(i * 4.214, 1.491, j * 2.296, 0.164, 2.989, 0.166, navy)
  cabinRoof(g, facade(g, 2433.33, -7001.36, 0.182 + quarter), 6.147, 9.947, 2.949, 4.177, 0x597073)
}
