// Clarkson GO. The two 1960s ticket pavilions are triangular in plan. Their
// diagonal façades present matching rows of barrel vaults to the forecourts.
// The vaults, skylights and entrances follow Secondarywaltz's north views on
// Commons (32011379, 32011380 and 32011381). Base rings and bus bays are OSM.
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { swing, windowWall } from './mall-glass.ts'
import { bench, tree } from './props.ts'
import { bus } from './terminal.ts'
import { parked } from './parked.ts'
import { random, type Point, type World } from './world.ts'
import { platformPair } from './clarkson-go-platforms.ts'
import { garage, tower } from './clarkson-go-parking.ts'

export const clarksonBuildings = new Set([
  145171666, 145171665, 177849230, 1204511064, 1204511065, 1204511066, 1204511166, 1204511167, 1204511168,
  33599084, 387570250,
])

type Face = ReturnType<typeof facade>
const pale = 0xe8e9e4,
  plaster = 0xf3f4ed,
  steel = 0x9ca4a5,
  charcoal = 0x343c42,
  brick = 0xb6a68f,
  stone = 0xccc4b9,
  dark = 0x252d35,
  green = 0x12744f,
  yellow = 0xfcc744
const sides = [-1, 1],
  turn = Math.PI / 2,
  railAngle = -0.046
const loc = (f: Face, u: number, v: number): Point => {
  const [x, , z] = f.p(u, 0, v)
  return [x, z]
}
function block(
  world: World,
  f: Face,
  w: number,
  d: number,
  height: number,
  u = 0,
  v = 0,
  minHeight?: number,
) {
  const ring: Point[] = []
  for (const [i, j] of [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ])
    ring.push(loc(f, u + (w * i) / 2, v + (d * j) / 2))
  world.obstacle({ p: ring, height, minHeight })
}
function pier(f: Face, u: number, v: number, w: number, height: number) {
  f.box(u, height / 2 - 0.138, v, w, height + 0.276, 0.551, brick, types.brick)
  f.box(u, 0.313, v, w + 0.041, 0.747, 0.593, stone, types.masonry)
  f.box(u, height - 0.083, v, w + 0.092, 0.19, 0.632, 0xdcd7ca)
}
function poster(f: Face, x: number, y: number, z: number) {
  f.box(x, y, z, 0.912, 1.923, 0.184, steel)
  f.box(x, y, z - 0.116, 0.829, 1.817, 0.062, plaster)
  f.box(x, y + 0.61, z - 0.162, 0.776, 0.417, 0.04, green)
  f.sign(322, x - 0.155, y + 0.612, z - 0.256, 0.34, 0.19)
  for (let i = 0; i < 9; i++)
    f.box(x, y + 0.294 - 0.123 * i, z - 0.159, 0.644, 0.035, 0.034, i % 3 ? steel : charcoal)
}
function stationGlass(g: Batch, glazing: Batch | undefined, f: Face, u: number, w: number, count: number) {
  windowWall(g, glazing, f, u, 0.117, 3.072, 0.046, w, count, steel, 0x788f94)
  f.box(u, 1.502, 1.617, w, 3.146, 0.344, 0x425461, types.window)
  f.box(u, 0.835, 0.037, w, 0.125, 0.227, 0x9e9e94)
  f.box(u, 0.217, 0.032, w, 0.306, 0.156, 0x636b66)
  for (const side of sides) f.box(u + side * (w / 2 - 0.029), 1.507, 0.861, 0.111, 3.023, 1.541, charcoal)
  for (let i = 0; i < count; i++) {
    const x = u + w * ((i + 0.5) / count - 0.5)
    f.box(x, 2.933, 0.712, 1.018, 0.077, 0.166, 0xfcede0, types.glow)
    f.box(x, 0.77, 1.151, w / count, 0.137, 0.575, stone)
    if (i % 3 === 0) {
      f.box(x, 0.994, 1.132, 0.541, 0.403, 0.076, dark)
      f.box(x, 1, 1.073, 0.456, 0.304, 0.032, 0x91b0c4)
    }
  }
}

function pavilion(g: Batch, world: World, north: boolean, glass?: Batch) {
  const a: Point = north ? [-5762.55, -5946.84] : [-5788.61, -6016.4],
    b: Point = north ? [-5783.69, -5969.54] : [-5764.5, -6038.41]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0])
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const f = facade(g, x, z, angle),
    { p, box, sign } = f,
    w = length / 2
  const corner = (u: number, v: number) => loc(f, u, v)
  const opening = north ? 5.31 : 4.18
  const left = -w + opening,
    right = w - 3.066
  // Walk-through end bays remain open below the eave. The backing walls
  // terminate at the two brick piers rather than filling the whole triangle.
  const hull = [
    corner(left, -0.044),
    corner(right, -0.044),
    corner(right, w - right),
    corner(0, w),
    corner(left, w + left),
  ]
  world.obstacle({ p: hull, height: 4.05 })
  world.obstacle({
    p: [corner(-w, -1.091), corner(w, -1.091), corner(0, w + 0.7)],
    minHeight: 2.992,
    height: 4.125,
  })
  g.polygon({ p: hull }, 0.126, stone, types.paving)
  for (const side of sides) {
    const u = side < 0 ? left : right
    const t = w - Math.abs(u)
    g.quad(
      p(u, -0.357, t),
      p(0, -0.357, w),
      p(0, 3.19, w),
      p(u, 3.19, t),
      brick,
      types.brick,
      1.414 * Math.abs(u),
      3.55,
    )
    g.quad(p(u, -0.357, 0), p(u, -0.357, t), p(u, 3.19, t), p(u, 3.19, 0), brick, types.brick, t, 3.55)
    const pos = side * (w - 0.486)
    pier(f, pos, 0.007, 0.969, 3.04)
    block(world, f, 1.019, 0.555, 3.127, pos)
    box(pos, 2.329, -0.371, 1.054, 0.932, 0.128, plaster)
    sign(322, pos, 2.461, -0.459, 0.742, 0.463)
    sign(351, pos, 2.098, -0.459, 0.994, 0.183)
  }
  for (const u of [left, -3.871, right]) pier(f, u, 0, 0.969, 3.077)
  poster(f, -3.871, 1.617, -0.362)
  const door = 4.588
  for (const [lo, hi] of [
    [left + 0.513, -4.365],
    [-3.35, door - 1.049],
    [door + 1.049, right - 0.503],
  ]) {
    const width = hi - lo
    stationGlass(g, glass, f, (lo + hi) / 2, width, Math.max(1, Math.round(width / 1.77)))
  }
  box(door, 1.488, 0.923, 2.089, 3.144, 0.179, 0x354351, types.window)
  swing(g, glass, f, door, 0.138, 2, 0.936, 2.257)
  sign(350, door, 2.566, -0.163, 2.045, 0.502)
  sign(363, door - 0.52, 0.721, -0.056, 0.728, 0.476)
  for (const s of sides) box(door + s * 1.019, 1.487, 0.328, 0.112, 3.063, 0.961, dark)
  // Ribbed soffit, square edge beam and fourteen shallow half-cylinders
  // tapering toward the rear vertex of the building.
  box(0, 3.092, 0.077, length + 0.462, 0.437, 2.515, pale)
  box(0, 2.864, -1.197, length + 0.454, 0.076, 0.122, steel)
  g.tri(p(-w, 3.161, 0.82), p(w, 3.161, 0.82), p(0, 3.161, w + 1.04), 0xb7bab3)
  const count = 14,
    r = (w + 0.171) / count
  for (let i = 0; i < count; i++) {
    const centre = (2 * i + 1 - count) * r
    const sample = (j: number, h: number, back: boolean): V => {
      const theta = (j * Math.PI) / 10
      const u = centre - r * Math.cos(theta)
      return p(u, 3.283 + 0.796 * Math.sin(theta) + h, back ? w + 1.14 - Math.abs(u) : -1.218)
    }
    for (let j = 0; j < 10; j++) {
      const a = sample(j, 0, false),
        b = sample(j + 1, 0, false)
      g.quad(a, b, sample(j + 1, 0, true), sample(j, 0, true), i % 3 ? 0xe5e7df : 0xd5dad9)
      g.quad(a, b, sample(j + 1, -0.096, false), sample(j, -0.096, false), plaster)
      const inner = (k: number): V => {
        const q = sample(k, -0.096, false)
        return [q[0] + Math.sin(angle) * 1.81, q[1], q[2] + Math.cos(angle) * 1.81]
      }
      g.quad(sample(j, -0.096, false), sample(j + 1, -0.096, false), inner(j + 1), inner(j), 0x8f918d)
      g.tri(inner(j), inner(j + 1), p(centre, 3.184, 0.59), 0x61676a)
    }
    if (i % 2 === 0) box(centre, 2.866, -0.556, 0.914, 0.076, 0.22, 0xfff2ce, types.glow)
  }
  // White mullions around the pyramidal glazed daylight well.
  const tip = p(1.674, 6.066, 6.776)
  const base = [
    p(-0.966, 3.688, 5.113),
    p(1.674, 3.688, 3.921),
    p(4.314, 3.688, 5.113),
    p(4.314, 3.688, 8.291),
    p(1.674, 3.688, 9.587),
    p(-0.966, 3.688, 8.291),
  ]
  base.forEach((a, i) => {
    g.tri(a, base[(i + 1) % base.length], tip, i % 2 ? 0x445265 : 0x566b7a, types.window)
    g.rod(a, tip, 0.056, pale, 5)
  })
  if (north) {
    const [px, pz] = corner(w + 0.17, -0.991)
    bench(g, px, pz, angle - turn)
    // Blue phone booth at the west edge and a freestanding timetable.
    box(-w + 0.232, 1.114, -0.816, 0.908, 2.07, 0.594, 0x428ece)
    box(-w + 0.232, 1.233, -1.105, 0.815, 1.309, 0.121, 0x6b9ea7, types.window)
    box(-w + 0.232, 2.169, -0.858, 1.09, 0.13, 0.853, plaster)
    poster(f, -w + 1.426, 1.211, -0.513)
  }
  g.foundation(first, x, z)
  glass?.foundation(clear, x, z)
}

// Low rectangular lift and stair pavilions on each side of the tracks.
function portal(
  g: Batch,
  world: World,
  glass: Batch | undefined,
  x: number,
  z: number,
  w: number,
  d: number,
  north: boolean,
) {
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const angle = railAngle + (north ? Math.PI : 0)
  const f = facade(g, x, z, angle),
    { box } = f
  block(world, f, w, d, 3.966)
  box(0, 0.019, 0, w + 0.28, 0.586, d + 0.24, stone, types.concrete)
  box(0, 3.548, 0, w + 2.407, 0.257, d + 2.409, 0x919a9e)
  box(0, 3.713, 0, w + 2.55, 0.113, d + 2.555, 0xe4e5de)
  box(0, 3.829, 0, w * 0.618, 0.352, d * 0.601, 0xb1b6b5)
  box(0, 1.723, d * 0.382, w, 3.43, d * 0.23, brick, types.brick)
  box(0, 1.886, 0.232, w * 0.978, 3.14, 0.34, 0x415261, types.window)
  for (const side of sides) {
    const face = facade(g, ...loc(f, (side * w) / 2, 0), angle - side * turn)
    if (north && side === 1 && d < 5) {
      swing(g, glass, face, 0.007, -0.075, 2, 1.042, 2.478)
      face.sign(357, 0.007, 2.722, -0.166, 2.087, 0.298)
      face.sign(319, -1.301, 2.727, -0.166, 0.368, 0.355)
      for (const s of sides) windowWall(g, glass, face, s * 1.553, 0.209, 3.424, 0, 0.908, 1, steel)
    } else {
      windowWall(g, glass, face, 0, 0.227, 3.428, 0, d, Math.ceil(d / 1.23), charcoal)
      face.box(0, 1.077, 0, d, 0.098, 0.163, steel)
    }
    const size = (w - 2.246) / 2
    windowWall(
      g,
      glass,
      f,
      side * (1.123 + size / 2),
      0.159,
      3.418,
      -d / 2,
      size,
      Math.ceil(size / 1.37),
      steel,
      0x698b8d,
    )
    box(side * (w / 2 - 0.22), 1.6, -d / 2 + 0.16, 0.13, 3.71, 0.131, dark)
    box(side * (w / 2 - 0.34), 3.394, -d / 2 - 0.651, 0.418, 0.099, 0.308, 0xfff8df, types.glow)
    box(side * 1.689, 0.629, -d / 2 - 0.791, 0.113, 1.244, 0.113, yellow)
    box(side * 1.689, 1.18, -d / 2 - 0.791, 0.118, 0.085, 0.118, pale)
  }
  swing(g, glass, f, 0, -d / 2 - 0.036, 2, 1.084, 2.486)
  f.sign(364, 0, 2.724, -d / 2 - 0.18, 2.17, 0.375)
  f.sign(357, 0, 3.597, -d / 2 - 1.373, 2.311, 0.307)
  poster(f, 2.551, 1.196, -d / 2 - 0.436)
  // Steel litter baskets with individual recycling openings.
  for (let j = 0; j < 3; j++) {
    const x = -2.59 - 0.538 * j
    box(x, 0.611, -d / 2 - 0.752, 0.478, 1.077, 0.463, j ? steel : green)
    box(x, 0.952, -d / 2 - 0.998, 0.326, 0.148, 0.023, dark)
    box(x, 1.144, -d / 2 - 0.75, 0.536, 0.093, 0.556, pale)
  }
  const apron = z + (north ? 1 : -1) * (d / 2 + 1.53)
  g.foundation(first, x, apron)
  glass?.foundation(clear, x, apron)
}

function bay(
  g: Batch,
  world: World,
  glass: Batch | undefined,
  x: number,
  z: number,
  a: number,
  id: number,
  shelter: boolean,
) {
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const f = facade(g, x, z, a),
    { box, sign } = f
  box(0, 1.627, 0, 0.092, 3.266, 0.078, steel)
  sign(id, 0, 2.955, -0.091, 0.623, 0.587)
  box(0, 2.48, -0.078, 0.648, 0.311, 0.074, id === 360 ? green : 0xe65f23)
  box(0, 1.737, -0.045, 0.47, 0.674, 0.07, pale)
  if (shelter) {
    box(2.408, 2.686, 0.191, 3.748, 0.179, 1.883, steel)
    box(2.408, 2.809, 0.191, 3.816, 0.093, 1.918, pale)
    windowWall(g, glass, f, 2.41, 0.082, 2.634, 1.021, 3.556, 3, charcoal)
    box(2.407, 1.185, 1.021, 3.57, 0.038, 0.083, 0xff8d3b)
    for (const i of sides) {
      const edge = facade(g, ...loc(f, 2.408 + 1.778 * i, 0.27), a + turn * i)
      windowWall(g, glass, edge, 0, 0.069, 2.626, 0, 1.493, 1, charcoal)
    }
    bench(g, ...loc(f, 2.397, 0.521), a)
    block(world, f, 3.576, 0.123, 2.642, 2.408, 1.017)
    block(world, f, 3.751, 1.899, 2.87, 2.41, 0.19, 2.565)
  }
  g.foundation(first, x, z)
  glass?.foundation(clear, x, z)
}

function busLoop(g: Batch, world: World, glass?: Batch) {
  const island: Point[] = [
    [-5796.6, -6077.7],
    [-5794, -6074.5],
    [-5782.1, -6048.8],
    [-5782.5, -6045],
    [-5789, -6041.1],
    [-5794, -6041.1],
    [-5797, -6045.4],
    [-5797, -6056.2],
  ]
  const paving: Point[] = [
    [-5806.7, -6097.3],
    [-5795.4, -6099.4],
    [-5766.1, -6050.3],
    [-5765, -6040],
    [-5788, -6026.9],
    [-5801.2, -6029.4],
    [-5810.9, -6036.4],
    [-5811.5, -6051.5],
  ]
  g.polygon({ p: paving }, 0.017, 0x777776, types.road)
  g.polygon({ p: island }, 0.128, 0xc0bcae, types.paving, 0.019)
  g.path([...island, island[0]], 0.213, 0.131, 0xd8ceac)
  g.path(
    [
      [-5793.7, -6097],
      [-5772.6, -6055],
      [-5771.7, -6046],
      [-5776.2, -6037.5],
      [-5786, -6031.5],
      [-5795, -6031.5],
      [-5804.4, -6037.7],
      [-5804.8, -6049.6],
      [-5799.1, -6087.6],
    ],
    0.105,
    0.081,
    0xe2dfca,
  )
  // OSM routes 130279, 131312, 6606001 use platforms 0100, 0139 and
  // 0089 respectively. Leave the inner part of each curve passable.
  for (const [x, z, a, id] of [
    [-5803.86, -6078.27, -0.145, 354],
    [-5790.68, -6028.963, turn, 355],
    [-5780.58, -6070.51, -Math.PI + 0.455, 356],
  ]) {
    const first = g.positions.length
    bus(g, world, x, z, a, id)
    g.foundation(first, x, z)
  }
  bay(g, world, glass, -5776, -6069.8, turn - 0.444, 358, true)
  bay(g, world, glass, -5793.4, -6025.8, 0, 359, true)
  bay(g, world, glass, -5810.6, -6048, -turn - 0.145, 360, true)
  bay(g, world, glass, -5806.3, -6083, -turn - 0.145, 361, false)
  for (const [x, z] of [
    [-5787, -6086],
    [-5765.1, -6047.8],
    [-5809.5, -6066.8],
  ]) {
    g.cylinder(x, 0, z, 0.041, 3.306, steel, 6)
    g.box(x, 2.995, z, 0.148, 0.597, 0.549, 0xe3713e)
    g.box(x, 2.39, z, 0.136, 0.601, 0.386, pale)
  }
  for (let j = 0; j < 2; j++) {
    const f = facade(g, -5774.4 + 1.28 * j, -6028.93 - 1.169 * j, 0.737)
    f.box(0, 1.053, 0, 1.174, 2.119, 0.943, j ? 0x285795 : dark)
    f.box(0, 1.287, -0.483, 0.984, 1.292, 0.086, j ? 0x61a0c2 : 0xb6c6ae, types.window)
    f.box(0, 0.447, -0.494, 0.745, 0.165, 0.071, 0x18232a)
    block(world, f, 1.193, 0.931, 2.12)
  }
}

function taxis(g: Batch, world: World) {
  const rng = random(145171666)
  const angle = 1.747,
    f = facade(g, -5788.342, -5949.011, angle)
  for (let i = -3; i <= 2; i++) g.ground(...loc(f, i * 2.644, -0.47), 0.086, 9.219, 0.073, 0xddab36, 0, angle)
  for (const i of [-1.5, 0.5, 1.5]) {
    const u = i * 2.644,
      v = 0.302,
      [x, z] = loc(f, u, v)
    const first = g.positions.length
    parked(g, x, z, 0.035, angle, rng)
    f.box(u, 1.69, v - 0.037, 0.554, 0.178, 0.318, yellow)
    f.box(u, 1.803, v - 0.037, 0.45, 0.063, 0.227, pale)
    g.foundation(first, x, z)
    block(world, f, 1.935, 4.43, 1.835, u, v)
  }
  // The lamp is at the first separator east of the centreline in
  // the north entrance photograph, between two of the three taxis.
  const [x, z] = loc(f, 2.644, -3.876)
  g.cylinder(x, 0, z, 0.308, 0.775, stone, 10)
  g.cylinder(x, 0.774, z, 0.102, 10.617, steel, 8, 0.063)
  for (const i of sides) {
    g.box(x + 0.382 * i, 11.321, z, 0.781, 0.097, 0.267, steel)
    g.box(x + 0.584 * i, 11.251, z, 0.394, 0.07, 0.243, 0xfff8ea, 0, types.glow)
  }
  for (const i of [-6.63, 7.66]) {
    const [px, pz] = loc(f, i, -3.961)
    g.cylinder(px, 0, pz, 0.051, 2.427, 0xe7a43d, 6)
    facade(g, px, pz, angle).sign(319, 0, 2.205, -0.108, 0.425, 0.453)
  }
}

export function clarksonStation(g: Batch, world: World, glass?: Batch) {
  pavilion(g, world, true, glass)
  portal(g, world, glass, -5777.51, -5973.74, 10.02, 4.011, true)
  taxis(g, world)
  const face = facade(g, -5773.08, -5958.16, 2.319)
  // Taper the concrete apron into the rear entrance walk rather than
  // leaving a strip of turf across the passenger approach.
  g.polygon(
    {
      p: [
        [-5819.5, -5954.4],
        [-5790.4, -5956.4],
        [-5780.8, -5965.5],
        [-5771.8, -5972.6],
        [-5792.3, -5973.7],
        [-5819.8, -5970.5],
      ],
    },
    0.067,
    0xc3bdb2,
    types.paving,
  )
  for (let i = 0; i < 11; i++) {
    const x = -5816 + 2.442 * i
    g.path(
      [
        [x, -5970.2],
        [x + 0.45, -5956.63],
      ],
      0.014,
      0.073,
      0x747373,
    )
  }
  const plaza = [
    loc(face, -17.871, 0.986),
    loc(face, -16.925, -2.952),
    loc(face, 11.18, -2.952),
    loc(face, 16.68, -5.743),
    loc(face, 20.9, -5.09),
    loc(face, 19.545, 0.925),
  ]
  g.polygon({ p: plaza }, 0.119, 0xbdbbb4, types.paving, 0.057)
  g.path(plaza.slice(0, 5), 0.152, 0.144, 0xd1cfc3)
  for (let j = -8; j < 7; j++) {
    const f = j * 2.083
    g.path([loc(face, f, -2.87), loc(face, f, 0.981)], 0.021, 0.123, 0x6d6861)
  }
}

export function clarksonDetail(g: Batch, world: World, ix: number, iz: number, glass?: Batch) {
  if ((ix !== -6 && ix !== -7) || (iz !== -6 && iz !== -7)) return
  platformPair(g, world, ix, iz, glass)
  if (iz === -7) garage(g, world, ix === -7, glass)
  if (ix !== -6) return
  // Tree crowns above the 2013 pavilion roof. Relative heights come
  // from the 1 m surface and ground grids east of the taxi stand.
  const trees =
    iz === -6
      ? [
          [-5718, -5995, 12],
          [-5717, -5982, 11.3],
          [-5755, -5968, 7.3],
          [-5667, -5968, 17.7],
          [-5689, -5967, 13.2],
          [-5682, -5963, 17.2],
          [-5691, -5957, 12],
          [-5714, -5952, 13.3],
          [-5753, -5947, 6.7],
        ]
      : [
          [-5698, -6012, 12.8],
          [-5656, -6012, 8.2],
          [-5679, -6011, 6.2],
        ]
  for (const [x, z, h] of trees) {
    if (!world.blocked(x, z) && !world.onRoad(x, z, 1.3)) tree(g, x, z, h, Math.abs(x * 11 + z), false, false)
  }
  if (iz === -6) {
    portal(g, world, glass, -5884, -5973.5, 9.591, 11.463, true)
    g.ground(-5884, -5972.305, 15.776, 15.04, 0.133, 0xc2beb6, types.concrete, railAngle)
    const row = facade(g, -5872.061, -5971.282, Math.PI + railAngle)
    for (const u of [-4.42, -1.475, 1.475, 4.42]) {
      g.ground(...loc(row, u, 0), 0.083, 5.802, 0.059, 0xe6d7af, 0, Math.PI + railAngle)
    }
    const start = g.positions.length
    parked(g, -5872.061, -5971.282, 0.042, Math.PI + railAngle, () => 0.269)
    g.foundation(start, -5872.061, -5971.282)
    block(world, row, 1.938, 4.436, 1.768)
    for (const [x, z] of [
      [-5809.732, -5972.693],
      [-5803.429, -5972.308],
    ]) {
      const f = facade(g, x, z, railAngle),
        start = g.positions.length
      f.box(0, 1.202, 0, 5.225, 2.611, 5.119, 0xbab9ad, types.panel)
      f.box(0, 2.535, 0, 5.437, 0.218, 5.321, steel)
      f.box(0, 1.092, 2.58, 2.492, 2.229, 0.156, 0x535c5e, types.panel)
      block(world, f, 5.362, 5.218, 2.651)
      g.foundation(start, x, z)
    }
  } else {
    pavilion(g, world, false, glass)
    portal(g, world, glass, -5889.62, -6020.97, 13.61, 9.496, false)
    portal(g, world, glass, -5967.12, -6034.18, 10.572, 12.449, false)
    busLoop(g, world, glass)
    tower(g, world)
    const f = facade(g, -5937.26, -6024.75, railAngle),
      start = g.positions.length
    f.box(0, 2.198, 0, 20.323, 4.726, 6.583, 0x979998, types.panel)
    f.box(0, 4.709, 0, 20.476, 0.298, 6.889, steel)
    for (let i = -2; i <= 2; i++) f.box(i * 3.42, 1.791, -3.329, 3.185, 3.876, 0.127, 0x667074, types.panel)
    g.foundation(start, -5937.26, -6024.75)
    block(world, f, 20.39, 6.71, 4.838)
  }
}
