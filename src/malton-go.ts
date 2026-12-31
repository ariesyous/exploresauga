// Weston Subdivision at Malton. Local v is the track axis towards Bramalea,
// u points across the platforms towards the north car park and the bus loop.
// Footprints and track axes from OSM, elevations from NRCan HRDEM. Entrance
// and platform details follow Commons images 197686109, 197686195, 197641820,
// 197641937 and 191143500.
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { pane, swing, windowWall } from './mall-glass.ts'
import { person } from './props.ts'
import survey from './malton-survey.json' with { type: 'json' }
import { bus } from './terminal.ts'
import { elevation } from './terrain.ts'
import type { Point, Road, World } from './world.ts'

export const maltonBuildings = new Set([
  61097610, 61097611, 200789430, 224934934, 350399697, 1480015816, 1480015817,
])

const axis = -Math.atan2(0.676414, 0.736515)
const X = 10062.8,
  Z = 8283.4,
  c = Math.cos(axis),
  s = Math.sin(axis),
  quarter = Math.PI / 2
const point = (u: number, v: number): Point => [X + c * u + s * v, Z - s * u + c * v]
const face = (g: Batch, u = 0, v = 0, angle = 0) => facade(g, ...point(u, v), axis + angle)
type Face = ReturnType<typeof face>
const sides = [-1, 1],
  ivory = 0xf4f3ec,
  steel = 0x8c959a,
  pale = 0xd1d4d1,
  coal = 0x292e34,
  yellow = 0xffcb34,
  dark = 0x454b4e,
  glassBlue = 0x638497,
  stone = 0xbfb9ab
const yard = (
  g: Batch,
  u: number,
  v: number,
  w: number,
  d: number,
  h: number,
  color: number,
  material = 0,
  angle = 0,
) => g.ground(...point(u, v), w, d, h, color, material, axis + angle)

function block(world: World, u: number, v: number, w: number, d: number, height: number, minHeight?: number) {
  const a = u - w / 2,
    b = u + w / 2,
    f = v - d / 2,
    t = v + d / 2
  world.obstacle({ p: [point(a, f), point(b, f), point(b, t), point(a, t)], height, minHeight })
}

function stationName(f: Face, u: number, y: number, v: number, width: number) {
  const h = width * 0.178
  f.box(u, y, v, width, h, 0.13, ivory)
  f.sign(322, u - width * 0.298, y, v - 0.08, width * 0.294, h * 0.79)
  f.sign(311, u + width * 0.155, y, v - 0.08, width * 0.526, h * 0.83)
  f.sign(312, u, y - h * 1.22, v - 0.08, width, h * 0.782)
}

function bench(f: Face, u: number, v: number, y = 0) {
  const { box } = f
  for (const i of [-1, 0, 1]) {
    box(u + i * 0.78, y + 0.257, v, 0.077, 0.5, 0.414, dark)
    box(u + i * 0.78, y + 0.573, v, 0.061, 0.3, 0.497, steel)
  }
  for (let i = 0; i < 4; i++) {
    box(u, y + 0.446, v - 0.17 + 0.113 * i, 1.977, 0.055, 0.09, coal)
    if (i !== 3) box(u, y + 0.589 + i * 0.108, v + 0.201, 1.977, 0.093, 0.062, coal)
  }
}

function passenger(g: Batch, u: number, v: number, yaw: number, shirt: number, skin: number, y = 0.089) {
  const start = g.positions.length,
    [x, z] = point(u, v)
  person(g, shirt, skin, 0x313843)
  const scale = 0.93 + 0.034 * Math.sin(v),
    a = scale * Math.cos(axis + yaw),
    b = scale * Math.sin(axis + yaw)
  for (let i = start; i < g.positions.length; i += 3) {
    const dx = g.positions[i],
      dz = g.positions[i + 2]
    g.positions[i] = x + a * dx + b * dz
    g.positions[i + 1] = y + g.positions[i + 1] * scale
    g.positions[i + 2] = z + a * dz - b * dx
  }
}

// The brick office has a shallow skirt around the steep central gable.
// The smaller gable faces the parking lot at right angles to the main one.
function ticketOffice(g: Batch, world: World) {
  const first = g.positions.length,
    { p, box } = face(g)
  const brick = 0x9b4c37,
    roof = 0x737e89,
    trim = 0xe2e2dc
  yard(g, 0, 0, 18.88, 20.5, 0.087, 0xccc9c0, types.pavers)
  box(0.13, 1.675, 0.08, 10.69, 2.78, 15.65, brick, types.brick)
  box(0.13, 0.303, 0.08, 10.774, 1.008, 15.736, 0xd5c9bc, types.masonry)
  box(0.13, 0.857, 0.08, 10.869, 0.103, 15.831, 0xbcad99)
  // The large end windows are a square divided into four diamonds.
  for (const side of sides) {
    const v = 0.08 + side * 7.835
    const r = (u: number, y: number, n = 0) => p(u, y, v + side * n)
    g.tri(r(-3.78, 3.249), r(3.78, 3.249), r(0, 6.924), ivory)
    for (let i = 0; i < 22; i++) {
      const w = (1 - i / 22) * 3.56,
        h = 3.34 + i * 0.158
      g.quad(r(-w, h, 0.012), r(w, h, 0.012), r(w, h + 0.018, 0.012), r(-w, h + 0.018, 0.012), 0xc0c3c3)
    }
    const pane = (size: number, offset: number, col: number, k = 0) => {
      const t = (u: number, y: number) => r(u, 4.99 + y, offset)
      g.quad(t(-size, 0), t(0, size), t(size, 0), t(0, -size), col, k)
    }
    pane(1.351, 0.036, steel)
    pane(1.274, 0.049, 0x4e6574, types.window)
    for (const n of sides)
      g.rod(r(n * 0.65, -0.65 + 4.99, 0.067), r(-n * 0.65, 0.65 + 4.99, 0.067), 0.037, ivory, 4)
    for (const a of [-3.05, 0, 3.05]) {
      const panel = face(g, 0.13, v, side > 0 ? Math.PI : 0)
      panel.box(a, 1.791, -0.04, 2.278, 1.667, 0.093, coal)
      for (const i of [-1, 0, 1])
        panel.box(a + i * 0.741, 1.791, -0.106, 0.672, 1.536, 0.055, glassBlue, types.window)
    }
    box(0.13, 2.832, v + 0.35 * side, 12.94, 0.231, 1.527, trim)
    box(0.13, 2.999, v + 0.36 * side, 13.81, 0.108, 1.579, dark)
    // A narrow hipped eave below the white gable.
    const rake = (a: number, b: number, y: number) => p(a, y, v + b * side)
    g.quad(
      rake(-6.91, 1.19, 3.01),
      rake(6.91, 1.19, 3.01),
      rake(3.55, -0.015, 3.417),
      rake(-3.55, -0.015, 3.417),
      roof,
      types.roofing,
      13.82,
      1.4,
    )
    for (let i = -15; i <= 15; i++)
      g.rod(rake(i * 0.443, 1.19, 3.042), rake(i * 0.233, -0.012, 3.45), 0.027, 0xaeb8c1, 4)
  }
  for (const side of sides) {
    const wing = face(g, side > 0 ? 5.475 : -5.221, 0.08, -side * quarter)
    for (const a of [-4.22, 4.22]) {
      wing.box(a, 1.747, -0.04, 3.1, 1.585, 0.088, coal)
      for (let n = -1; n <= 1; n++)
        wing.box(a + n * 1.012, 1.747, -0.098, 0.966, 1.49, 0.026, 0x7a949f, types.window)
      wing.box(a, 2.56, -0.13, 3.247, 0.113, 0.22, trim)
      wing.box(a, 0.926, -0.13, 3.248, 0.086, 0.22, trim)
    }
    wing.box(0, 1.296, -0.066, 2.385, 2.42, 0.154, ivory)
    for (const n of sides) {
      wing.box(n * 0.557, 1.349, -0.162, 1.002, 2.179, 0.039, 0x344c58, types.window)
      wing.box(n * 0.557, 1.068, -0.191, 1.002, 0.077, 0.064, trim)
      wing.box(n * 0.14, 1.1, -0.252, 0.029, 0.47, 0.054, steel)
      wing.box(n * 1.49, 1.69, -0.43, 0.644, 3.022, 1.002, brick, types.brick)
      wing.box(n * 1.49, 0.318, -0.43, 0.726, 1.071, 1.089, 0xd0c4ba, types.masonry)
      if (side > 0) bench(wing, n * 3.49, -0.52, 0.078)
    }
    // Steel standing seams and bright eave lips under the perimeter roof.
    const q = (a: number, y: number, v: number) => p(a * side, y, v + 0.08)
    for (const end of sides) {
      const gap = side > 0 ? 1.874 : 0
      box(side * 4.977, 2.829, 0.08 + (end * (8.955 + gap)) / 2, 3.849, 0.254, 8.955 - gap, ivory)
      box(side * 6.85, 2.971, 0.08 + (end * (8.989 + gap)) / 2, 0.183, 0.13, 8.989 - gap, steel)
    }
    const roofPart = (a: number, h: number, d: number, b: number, j: number, e: number, n: number) => {
      const overEntry = side > 0 && a > 6
      for (const end of sides) {
        g.quad(
          q(a, h, end * (overEntry ? 1.882 : 0)),
          q(a, h, end * d),
          q(b, j, end * e),
          q(b, j, end * (overEntry ? 1.45 : 0)),
          roof,
          types.roofing,
          d,
          4.18,
        )
      }
      for (let i = -n; i <= n; i++) {
        if (overEntry && Math.abs(i) < 4) continue
        const end = i / n
        g.rod(
          q(a, h + 0.036, d * end),
          q(b, j + 0.036, e * end),
          0.041,
          Math.abs(i) === n ? ivory : 0xaeb9c4,
          5,
        )
        if (Math.abs(i) === n) g.rod(q(a, h - 0.035, d * end), q(b, j - 0.035, e * end), 0.099, ivory, 5)
      }
    }
    roofPart(6.919, 3.025, 9.017, 3.5, 3.446, 7.852, 17)
    roofPart(3.731, 3.349, 8.059, 0, 6.99, 8.059, 17)
  }
  box(0, 7.026, 0.08, 0.234, 0.088, 16.181, steel)
  // The projecting entrance gable is open below the illuminated signs.
  const f = face(g, 0, 0.08, -quarter)
  for (const n of sides) {
    const q = (v: number, y: number, u: number) => f.p(v * n, y, -u)
    g.quad(
      q(1.96, 2.985, 7.609),
      q(1.96, 2.985, 4.33),
      q(0, 5.021, 1.995),
      q(0, 5.021, 7.609),
      roof,
      types.roofing,
      4.011,
      3.115,
    )
    g.rod(q(1.96, 2.986, 7.609), q(0, 5.021, 7.609), 0.131, ivory, 5)
    for (let i = 0; i < 10; i++)
      g.rod(q(1.96, 3.021, 7.591 - i * 0.428), q(0, 5.05, 7.591 - i * 0.428), 0.037, steel, 5)
    g.tri(q(1.909, 2.961, 5.447), q(0, 2.961, 5.447), q(0, 4.97, 5.447), 0x5b574f)
    f.box(n * 1.52, 3.13, -6.418, 0.075, 0.778, 0.104, dark)
  }
  stationName(f, 0, 3.496, -7.033, 1.868)
  for (const side of sides) f.box(side * 0.461, 3.934, -7.031, 0.037, 0.564, 0.037, steel)
  f.box(0, 2.637, -5.71, 2.221, 0.066, 0.321, 0xfff5d4, types.glow)
  // A noticeboard, telephone cabinet and waste bin on the two end walls.
  face(g, -1.89, -7.79).box(0, 1.744, -0.17, 2.135, 1.112, 0.155, dark)
  face(g, -1.89, -7.79).sign(316, 0, 2.113, -0.261, 1.961, 0.289)
  box(4.499, 1.014, -8.081, 0.648, 1.948, 0.608, pale)
  box(4.499, 1.325, -8.411, 0.557, 1.118, 0.083, dark)
  box(4.499, 1.63, -8.461, 0.198, 0.147, 0.041, 0x9fcfdc, types.glow)
  box(5.129, 0.519, 8.334, 0.627, 0.941, 0.71, steel)
  box(5.129, 1.008, 8.334, 0.663, 0.146, 0.757, dark)
  g.foundation(first, X, Z)
  block(world, 0.13, 0.08, 10.71, 15.673, 6.8)
  block(world, 5.968, 0.08, 0.94, 9.47, 0.9)
  block(world, 0, 0.08, 13.738, 17.9, 3.483, 2.823)
}

// The north tunnel portal has a second, taller offset arch over the ramp.
// A cable-stayed outer arch runs over the glazed wall at each entrance.
function portal(g: Batch, world: World, glass: Batch | undefined, west: boolean) {
  const u = west ? -0.65 : -3.51,
    v = west ? 46.16 : -20.73,
    d = west ? 7.04 : 6.42
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const f = face(g, u, v, -quarter),
    { p, box } = f
  const half = west ? 8.043 : 7.9,
    frame = 0xa3abae
  const arc = (x: number) => 4.44 - 1.249 * (x / half) ** 2
  const back = (x: number) =>
    west ? 6.29 - 2.614 * ((x - 1.24) / 11.65) ** 2 : 5.289 - 1.917 * (x / half) ** 2
  yard(g, u + 0.426, v, 3.91, 2 * half + 3.62, 0.09, 0xc5bfb7, types.concrete)
  box(0, 0.24, d * 0.5, half * 2, 0.997, d, stone, types.concrete)
  box(0, 2.108, d, 2 * half, 2.932, 0.184, 0x7b8684, types.panel)
  for (const side of sides) {
    box(side * half, 2.007, d * 0.512, 0.16, 2.617, d, 0x758284, types.panel)
    const stair = face(g, u - d * 0.494, v + side * (half + 0.06), side === 1 ? Math.PI : 0)
    swing(g, glass, stair, 0, 0, 2, 1.19, 2.46)
    box(side * half, 2.832, d * 0.5, 0.204, 0.343, d, frame)
    box(side * (half - 0.11), 0.947, d * 0.483, 0.17, 0.383, d, steel)
    box(side * 2.061, 3.376, 0.03, 0.203, 6.095, 0.179, frame)
    for (const x of [4.45, 7.55]) {
      const end = arc(x)
      for (const z of [-0.447, 2.2])
        g.rod(p(side * 2.061, 6.034, z), p(x * side, end + 0.078, z), 0.029, dark, 5)
    }
    box(side * 2.061, 5.099, 2.2, 0.154, 2.711, 0.154, frame)
    g.rod(p(side * 2.061, 6.081, 2.2), p(-side * 2.061, 4.544, 2.2), 0.029, coal, 5)
    // Stair balustrades and handrails behind the glazing.
    box(side * 1.734, 1.009, 3.959, 0.171, 0.642, 4.406, pale)
    g.rod(p(side * 1.731, 1.687, 1.658), p(side * 1.731, 0.968, 6.14), 0.054, steel, 6)
    for (const t of [1.716, 3.43, 5.861]) box(side * 1.731, 1.059, t, 0.054, 0.968, 0.054, steel)
    box(side * 4.541, 3.053, 1.662, 5.133, 0.041, 0.104, 0xfff7d6, types.glow)
  }
  for (let i = 0; i < 16; i++) {
    const a = half * (i / 8 - 1),
      b = half * ((i + 1) / 8 - 1)
    const r = (k: number, h: number) => p(k, arc(k) + h, -0.466)
    pane(glass, [p(a, 0.718, 0), p(b, 0.718, 0), p(b, arc(b), 0), p(a, arc(a), 0)], 0x7d9ca1)
    box(a, (arc(a) + 0.691) / 2, 0, 0.049, arc(a) - 0.691, 0.093, frame)
    g.quad(r(a, 0), r(b, 0), p(b, arc(b), 2.31), p(a, arc(a), 2.31), 0x849195, types.roofing, 1, 2.71)
    g.quad(r(a, 0.039), r(b, 0.039), r(b, -0.243), r(a, -0.243), pale)
    g.rod(r(a, -0.244), r(b, -0.244), 0.045, steel, 4)
  }
  for (const y of [0.72, 3.025]) box(0, y, -0.028, 2 * half, 0.127, 0.127, frame)
  stationName(f, 0, 3.187, -0.166, 2.286)
  const extra = west ? 5.079 : 0
  const roof = (x: number, h: number, z: number) => p(x, back(x) + h, z)
  for (let i = 0; i < 24; i++) {
    const a = ((2 * half + extra) * i) / 24 - half,
      b = ((2 * half + extra) * (i + 1)) / 24 - half
    const za = 2.157,
      zb = d + 0.087
    g.quad(
      roof(a, 0, za),
      roof(b, 0, za),
      roof(b, 0, zb),
      roof(a, 0, zb),
      0x8b9294,
      types.roofing,
      1,
      d - 2.157,
    )
    g.quad(roof(a, 0.068, za), roof(b, 0.068, za), roof(b, -0.176, za), roof(a, -0.176, za), 0xc1c9cd)
    g.quad(roof(a, -0.11, d), roof(b, -0.11, d), p(b, 3.205, d), p(a, 3.205, d), 0x858c8d)
    if (i % 2 === 0) g.rod(roof(a, 0.058, za), roof(a, 0.058, zb), 0.031, pale, 4)
    const lower = (x: number) => Math.min(arc(Math.min(x, half)) - 0.062, back(x) - 0.217)
    const cap: [V, V, V, V] = [
      p(a, lower(a), za),
      p(b, lower(b), za),
      roof(b, -0.173, za),
      roof(a, -0.173, za),
    ]
    if (Math.abs((a + b) / 2) < 2.24) pane(glass, cap, 0x8fadae)
    else g.quad(...cap, 0x98a3a5, types.panel, b - a, 1.71)
  }
  if (west) {
    box(half + extra / 2, 1.454, (d + 2.157) / 2, extra, 3.578, d - 2.157, 0x9e9e99, types.panel)
    box(half + extra / 2, 0.333, (d + 2.157) / 2, extra + 0.021, 1.098, d - 2.094, stone, types.concrete)
    for (const x of [half + 1.133, half + 1.876]) {
      box(x, 0.527, -0.039, 0.681, 0.944, 0.667, steel)
      box(x, 1.028, -0.039, 0.749, 0.121, 0.693, pale)
      box(x, 0.927, -0.389, 0.418, 0.121, 0.036, dark)
    }
  }
  for (const side of sides) {
    // Blue and violet information cases at the two ends of the glass wall.
    box(side * (half - 0.71), 1.473, -0.142, 0.781, 1.246, 0.075, pale)
    box(side * (half - 0.71), 1.273, -0.191, 0.676, 0.71, 0.046, 0x8a5090)
    box(side * 5.624, 2.261, -0.078, 0.39, 0.43, 0.039, 0xf1f1e7)
    g.rod(p(side * 5.624, 2.261, -0.096), p(side * 5.624, 2.261, -0.111), 0.148, 0xbc382a, 9)
    box(side * 5.624, 2.261, -0.121, 0.23, 0.068, 0.016, ivory)
  }
  g.foundation(first, ...point(u, v))
  glass?.foundation(clear, ...point(u, v))
  block(world, u - d / 2, v, d, 2 * half, west ? 6.33 : 5.36)
  if (west) block(world, u - (d + 2.157) / 2, v + half + extra / 2, d - 2.157, extra, 5.193)
}

function forecourt(g: Batch, world: World, glass?: Batch) {
  const f = face(g),
    { p, box } = f
  // The bicycle shelter, bus bay and island waiting shelter are independent
  // of the two arched entrances. The GO bus faces the outbound service loop.
  for (const [u, v] of [
    [-2.34, 11.79],
    [-9.54, -30.61],
    [-6.85, -36.1],
  ]) {
    const first = g.positions.length,
      clear = glass?.positions.length ?? 0,
      wall = face(g, u, v, -quarter)
    windowWall(g, glass, wall, 0, 0.199, 2.412, 0.842, 3.86, 3, steel, 0x87a9ab)
    for (const side of sides) {
      const end = face(g, u, v + side * 1.914, side > 0 ? Math.PI : 0)
      windowWall(g, glass, end, 0, 0.199, 2.414, 0, 1.674, 1, steel)
      wall.box(side * 1.916, 0.118, 0, 0.093, 0.252, 1.747, dark)
    }
    wall.box(0, 2.464, 0, 4.147, 0.177, 1.994, steel)
    wall.box(0, 2.594, 0, 3.926, 0.096, 1.721, pale)
    bench(wall, 0, 0.512, 0.051)
    g.foundation(first, ...point(u, v))
    glass?.foundation(clear, ...point(u, v))
    block(world, u - 0.49, v, 0.719, 3.899, 2.461)
  }
  yard(g, -2.07, -55.25, 7.967, 32.695, 0.036, 0x747879, types.road)
  yard(g, -7.792, -51.962, 3.397, 39.056, 0.081, 0xc8c4bb, types.concrete)
  yard(g, -6.054, -52, 0.179, 39.036, 0.122, 0xe3ddcc)
  yard(g, -1.971, -57.473, 0.131, 17.314, 0.067, ivory)
  for (let i = 0; i <= 5; i++)
    for (const k of [-1, 1])
      yard(g, -0.72 - 0.181 * i, -57.473 + k * (10.54 - i * 0.332), 0.141, 0.249, 0.067, ivory)
  const post = face(g, -6.019, -33.317, -quarter)
  post.box(0, 1.765, 0, 0.072, 3.557, 0.081, steel)
  post.sign(322, 0, 3.009, -0.11, 0.711, 0.412)
  post.sign(320, 0, 2.629, -0.11, 0.713, 0.221)
  post.box(0, 0.926, 0, 0.106, 1.849, 0.106, yellow)
  block(world, -6.019, -33.317, 0.146, 0.146, 3.548)
  const start = g.positions.length
  bus(g, world, ...point(-4.624, -57.34), axis, 323)
  g.foundation(start, ...point(-4.624, -57.34))
  passenger(g, -6.605, -62.771, 2.16, 0x964437, 0x754737)
  passenger(g, -7.112, -61.4, 2.42, 0x2e4c6a, 0xcf926e)
  passenger(g, 6.983, -3.714, -1.944, 0x3a4b5d, 0x9a6052)
  passenger(g, 7.46, -4.522, -0.736, 0x34323d, 0xebb98a)
  passenger(g, 6.815, 0.684, -1.674, 0x636049, 0xa07452)
  // Mark the accessible bays in front of the western portal. A clear space
  // between rows keeps the photo approach and the through lane traversable.
  yard(g, 6.641, 46.2, 10.246, 21.258, 0.012, 0x858883, types.road)
  for (let i = 0; i < 5; i++) {
    const v = 37.801 + i * 4.129
    for (const side of sides) yard(g, 4.921, v + side * 0.363, 6.019, 0.072, 0.051, yellow)
    for (let n = 0; n <= 11; n++) yard(g, 2.226 + n * 0.483, v, 0.063, 0.893, 0.054, yellow, 0, -0.472)
    if (i === 4) continue
    const sign = face(g, 1.44, v + 2.064, -quarter)
    sign.box(0, 1.331, 0, 0.069, 2.711, 0.071, steel)
    sign.box(0, 0.97, 0, 0.094, 1.908, 0.095, yellow)
    sign.sign(319, 0, 2.379, -0.112, 0.352, 0.383)
    const panel = (x: number, t: number) => p(x, 0.057, v + 2.064 + t)
    g.quad(
      panel(6.35, -0.676),
      panel(6.35, 0.676),
      panel(4.997, 0.676),
      panel(4.997, -0.676),
      319 << 16,
      types.sign,
    )
  }
  for (const u of [13.59, 23.29]) {
    for (let i = 0; i < 8; i++) yard(g, u, 2.022 + i * 2.618, 5.127, 0.067, 0.046, ivory)
  }
  for (const v of [-17.3, 23.058, 65.51]) {
    const [x, z] = point(v === -17.3 ? 7.13 : 9.237, v)
    g.cylinder(x, -0.017, z, 0.082, 6.298, steel, 6)
    g.box(x, 6.29, z, 1.813, 0.11, 0.39, dark, axis)
    g.box(x, 6.221, z, 1.668, 0.049, 0.33, 0xfbfade, axis, types.glow)
  }
  for (const [u, v, w, d, h] of [
    [19.815, -57.879, 14.834, 19.722, 7.529],
    [-12.778, -16.393, 4.711, 2.416, 3.895],
  ]) {
    const first = g.positions.length
    box(u, h * 0.5 - 0.13, v, w, h + 0.25, d, w > 5 ? 0x9b8f7c : dark, types.panel)
    box(u, h, v, w + 0.206, 0.261, d + 0.211, 0x666967)
    for (const n of sides) {
      box(u + n * w * 0.268, h * 0.401, v + d * 0.5 + 0.04, w * 0.218, h * 0.437, 0.084, coal)
      for (let j = 0; j < 8; j++)
        box(u + n * w * 0.268, h * (0.213 + j * 0.052), v + d * 0.5 + 0.094, w * 0.218, 0.037, 0.049, steel)
    }
    g.foundation(first, ...point(u, v))
    block(world, u, v, w, d, h)
  }
}

export function maltonStation(g: Batch, world: World, glass?: Batch) {
  ticketOffice(g, world)
  portal(g, world, glass, false)
  portal(g, world, glass, true)
  forecourt(g, world, glass)
}

// NRCan rail-top control points, excluding the two openings in the bare-earth
// grid. A single datum lets both tiles meet exactly at the three rail joints.
const heights = survey.rail
function railHeight(z: number) {
  for (let i = 1; i < heights.length; i++) {
    const [b, h] = heights[i]
    if (z > b) continue
    const [a, l] = heights[i - 1]
    return l + (h - l) * Math.max(0, (z - a) / (b - a))
  }
  return heights[heights.length - 1][1]
}

function tracks(g: Batch, road: Road, datum: number) {
  for (let i = 1; i < road.p.length; i++) {
    const [x, z] = road.p[i - 1],
      [r, t] = road.p[i],
      dx = r - x,
      dz = t - z,
      len = Math.hypot(dx, dz)
    if (len < 0.02) continue
    const theta = Math.atan2(dx, dz)
    const q = (u: number, y: number, v: number): V => {
      const zz = z + dz * v - (u * dx) / len
      return [x + dx * v + (u * dz) / len, railHeight(zz) - datum + y, zz]
    }
    // Split precisely on all vertical grade changes, even the long tangent
    // beyond the airport overpass where the next mapped point is 500 m away.
    const knots = heights
      .map(([k]) => (k - z) / dz)
      .filter((a) => a > 0 && a < 1)
      .sort((a, b) => a - b)
    knots.unshift(0)
    knots.push(1)
    for (let j = 1; j < knots.length; j++) {
      const a = knots[j - 1],
        b = knots[j]
      const strip = (u: number, y: number, v: number, h: number, col: number, k = 0) =>
        g.quad(
          q(u, y, a),
          q(u, y, b),
          q(v, h, b),
          q(v, h, a),
          col,
          k,
          len * (b - a),
          Math.hypot(v - u, h - y),
        )
      strip(-1.672, 0.046, 1.672, 0.046, 0x645e59, types.road)
      for (const n of sides) {
        const edge = n * 0.754
        strip(n * 1.672, 0.046, n * 1.973, -0.091, 0x554f49, types.concrete)
        strip(edge - 0.104, 0.086, edge + 0.104, 0.086, 0x483d30)
        strip(edge - 0.035, 0.083, edge - 0.035, 0.174, 0x665442)
        strip(edge + 0.035, 0.083, edge + 0.035, 0.174, 0x665442)
        strip(edge - 0.0365, 0.177, edge + 0.0365, 0.177, 0xc1c5be)
      }
    }
    const ties = Math.ceil(len / 0.684)
    for (let j = 0; j < ties; j++) {
      const [a, y, b] = q(0, 0.074, (j + 0.5) / ties)
      g.ground(a, b, 2.742, 0.213, y, j % 5 === 2 ? 0x514737 : 0x453a33, 0, theta)
    }
  }
}

// Three parallel girder spans share abutments at each road. The skew follows
// the lane and footway centrelines. A rectangular pier across the track axis
// would block the outside lanes. The central cap fits the divided median.
function crossing(g: Batch, world: World, datum: number, airport: boolean) {
  const left = airport ? -39.176 : -39.412,
    right = airport ? -25.481 : -25.644
  const [, slope, start, end] = survey.underpasses[airport ? 1 : 0]
  const a = Number(start) - 12,
    b = Number(end) + 12,
    median = airport ? 442.93 : 264.31
  const skew = Number(slope)
  const vp = (u: number, v: number) => v + (u + 31) * skew
  const loc = (u: number, v: number) => point(u, vp(u, v))
  const q = (u: number, v: number, h: number): V => {
    const [x, z] = loc(u, v)
    return [x, railHeight(z) - datum + h, z]
  }
  const f = face(g)
  const beam = 0x646d6e,
    flange = 0x374349,
    rust = 0x79675a
  const poly = (u: number, w: number, v: number, d: number, hi: number, lo: number, col: number) => {
    const ring = [q(u, v, hi), q(w, v, hi), q(w, d, hi), q(u, d, hi)]
    const bottom = [q(u, v, lo), q(w, v, lo), q(w, d, lo), q(u, d, lo)]
    g.quad(ring[0], ring[1], ring[2], ring[3], col)
    g.quad(bottom[0], bottom[1], bottom[2], bottom[3], col)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      g.quad(ring[i], ring[j], bottom[j], bottom[i], col)
    }
  }
  const barrier = (v: number, d: number, minHeight: number, height: number) =>
    world.obstacle({ p: [loc(left, v), loc(right, v), loc(right, d), loc(left, d)], minHeight, height })
  poly(left, right, a, b, 0.006, -0.294, 0x72685c)
  for (const u of [
    left + 0.147,
    left + 2.251,
    left + 4.074,
    left + 6.461,
    right - 4.382,
    right - 2.452,
    right - 0.156,
  ]) {
    poly(u - 0.072, u + 0.072, a, b, -0.276, -1.219, beam)
    poly(u - 0.184, u + 0.184, a, b, -1.139, -1.244, flange)
  }
  for (let i = 0; i <= 18; i++) {
    const v = a + (b - a) * (i / 18)
    poly(left + 0.166, right - 0.165, v - 0.072, v + 0.072, -0.322, -0.951, flange)
  }
  for (const side of [left, right]) {
    const u = side + (side === left ? 0.168 : -0.168)
    for (const h of [0.133, 0.597, 1.092])
      g.rod(q(u, a, h), q(u, b, h), h === 0.133 ? 0.162 : 0.032, h === 0.133 ? stone : pale, 5)
    for (let i = 0; i <= 27; i++) {
      const v = a + (b - a) * (i / 27)
      g.rod(q(u, v, 0.106), q(u, v, 1.105), 0.041, steel, 4)
      g.rod(q(side, v, -1.211), q(side, v, -0.028), 0.076, rust, 4)
    }
  }
  for (const v of [a + 8.24, median, b - 8.24]) {
    const middle = v === median
    poly(left - 0.119, right + 0.119, v - 1.024, v + 1.024, -1.225, -1.643, stone)
    if (middle) {
      for (const u of [left + 1.717, (left + right) / 2, right - 1.719]) {
        const h = q(u, v, -1.536)[1]
        const [x, z] = loc(u, v)
        g.cylinder(x, -0.27, z, 0.601, h + 0.27, stone, 8)
        g.cylinder(x, h - 0.641, z, 0.611, 0.614, stone, 8, 0.906)
        g.cylinder(x, -0.17, z, 0.724, 150 + elevation(x, z) - datum + 0.911, 0x9e9a92, 8)
        world.block(x, z, 1.32, 1.32, 5.04)
      }
    } else {
      // The low corners remain terrain-attached even on the steep cutting.
      for (const side of [-0.636, 0.636]) {
        const p = q(left, v + side, -1.423),
          r = q(right, v + side, -1.423)
        g.quad(p, r, [r[0], -0.385, r[2]], [p[0], -0.385, p[2]], 0xb4afa4, types.concrete, 15, 5.01)
      }
      for (const u of [left, right]) {
        const h = q(u, v, -0.307)[1]
        f.box(u, h * 0.5 - 0.21, vp(u, v), 0.977, h + 0.621, 1.643, stone, types.concrete)
        f.box(u, h + 0.21, vp(u, v), 1.107, 0.542, 1.912, pale)
      }
    }
    if (!middle) barrier(v - 0.737, v + 0.737, 0, 6.617)
  }
  // Flight collision follows the deck clearance above the road. Each
  // strip samples the local terrain so the two approaches stay walkable.
  for (let v = a; v < b; v += 2) {
    const end = Math.min(v + 2, b),
      [x, z] = loc((left + right) / 2, (v + end) / 2)
    const gap = railHeight(z) - 150 - elevation(x, z)
    if (gap > 1.36) barrier(v, end, Math.max(1.31, gap - 1.24), gap + 0.237)
  }
}

function scarboro(g: Batch, world: World, datum: number) {
  const v = 793.903
  // OSM splits West Mimico Creek into two open sections at the former
  // tunnel. Keep a narrow, ground-draped channel under the bridge.
  g.path(
    [
      point(-2.117, 786.49),
      point(-0.633, 789.7),
      point(1.335, 793.98),
      point(-0.448, 797.32),
      point(-1.918, 800.01),
    ],
    2.118,
    -0.007,
    0x448296,
    types.water,
  )
  const base = railHeight(point(-33, v)[1]) - datum
  const first = g.positions.length
  yard(g, -33, v, 15.528, 8.317, base + 0.109, 0x66676a, types.road)
  for (const u of [-37.16, -33.34, -28.95]) {
    for (const n of sides) yard(g, u + n * 0.754, v, 0.224, 8.331, base + 0.131, 0x332f2c)
  }
  g.foundation(first, 0, 0)
  for (const n of sides) {
    const u = -33 + 10.183 * n
    yard(g, u + n * 2.526, v - n * 1.616, 0.338, 3.182, 0.057, ivory)
    const w = v - n * 4.774
    const post = g.positions.length
    const f = face(g, u, w, -n * quarter),
      { p, box } = f
    g.cylinder(...p(0, -0.119, 0), 0.108, 4.776, steel, 8)
    box(0, 0.801, 0, 0.681, 1.41, 0.53, steel)
    // Raised barrier, alternating red-and-white sections, round flashers,
    // and the red perimeter on each Canadian railway crossing sign.
    for (let i = 0; i < 11; i++)
      box(0.468, 1.406 + 0.372 * i, -0.213, 0.146, 0.381, 0.113, i % 2 ? 0xc53932 : ivory)
    for (const side of sides) {
      const faceplate = (d: number, size: number, len: number, color: number) => {
        const q = (x: number, y: number) => p((x - side * y) * 0.707, 3.907 + (side * x + y) * 0.707, d)
        g.quad(q(-len, -size), q(len, -size), q(len, size), q(-len, size), color)
      }
      faceplate(-0.14, 0.116, 0.912, 0xd4352b)
      faceplate(-0.15, 0.074, 0.862, ivory)
      const a = 0.415 * side
      g.rod(p(a, 2.858, 0.04), p(a, 2.858, -0.173), 0.259, coal, 10)
      g.rod(p(a, 2.858, -0.174), p(a, 2.858, -0.204), 0.151, 0x85201f, 10)
    }
    box(0, 2.858, 0.018, 1.264, 0.054, 0.088, dark)
    box(0, 3.282, -0.077, 0.907, 0.157, 0.313, coal)
    g.cylinder(...p(0, 4.652, 0), 0.142, 0.164, dark, 7)
    g.foundation(post, ...point(u, w))
    block(world, u, w, 0.672, 0.811, 4.811)
  }
}

// The two platforms are different lengths and widths. Platform 3 extends
// farther west. The island has a tactile strip on both edges.
function platform(g: Batch, world: World, glass: Batch | undefined, datum: number, island: boolean) {
  const left = island ? -30.545 : -43.478,
    right = island ? -23.167 : -38.846
  const a = island ? -158.87 : -112.53,
    b = island ? 158.59 : 204.55
  const centre = island ? -26.885 : -41.27,
    canopy = island ? -49.44 : -65.34
  const end = 75.13,
    half = island ? 3.039 : 2.192
  const { p, box } = face(g),
    top = (v: number) => railHeight(point(centre, v)[1]) - datum + 0.326
  const low = top(0)
  // As in the LiDAR profile, long paving runs fall slightly towards the
  // eastern end while the shelter roofs remain parallel to one another.
  for (let v = a; v < b; v += 18) {
    const t = Math.min(v + 18, b)
    const A = top(v),
      B = top(t)
    const strip = (x: number, y: number, u: number, h: number, col: number, k = 0) => {
      g.quad(
        p(x, A + y, v),
        p(x, B + y, t),
        p(u, B + h, t),
        p(u, A + h, v),
        col,
        k,
        t - v,
        Math.hypot(u - x, h - y),
      )
    }
    strip(left, 0, right, 0, 0x92928e, types.road)
    for (const n of sides) {
      const edge = n < 0 ? left : right
      strip(edge, 0.008, edge, !island && n < 0 ? -2.261 : -0.471, 0xb3aea3, types.concrete)
      if (n < 0 && !island) continue
      strip(edge, 0.009, edge - n * 0.102, 0.009, pale)
      strip(edge - n * 0.103, 0.013, edge - n * 0.568, 0.013, 0xf8bd2e, types.paving)
      for (const j of [0.205, 0.306, 0.411])
        strip(edge - n * j, 0.016, edge - n * (j + 0.022), 0.016, 0xffdc65)
    }
  }
  // Shallow pitched steel canopies with short projecting masts, cables,
  // fluorescent strips and narrow outer gutters.
  const count = island ? 16 : 18,
    spacing = (end - canopy) / count,
    mid = (end + canopy) / 2
  const ridge = low + 4.143,
    eave = low + 3.607,
    post = island ? 1.291 : 1.087
  const roofPoint = (u: number, y: number, v: number) => p(centre + u, y, v)
  for (const n of sides) {
    const outer = n * half
    const panel = (v: number, h: number) => roofPoint(outer, eave + h, v)
    g.quad(
      roofPoint(0, ridge, canopy),
      panel(canopy, 0),
      panel(end, 0),
      roofPoint(0, ridge, end),
      0xa9aaa5,
      types.roofing,
      half,
      end - canopy,
    )
    g.quad(
      roofPoint(0, ridge - 0.154, canopy),
      panel(canopy, -0.154),
      panel(end, -0.154),
      roofPoint(0, ridge - 0.154, end),
      0x8a8880,
    )
    box(centre + outer, eave - 0.068, mid, 0.092, 0.214, end - canopy, ivory)
    box(centre + outer * 0.735, eave - 0.123, mid, 0.117, 0.188, end - canopy, 0xaaa89f)
    for (const v of [canopy, end]) {
      const t = (h: number) => roofPoint(0, ridge + h, v)
      g.quad(t(0.038), panel(v, 0.038), panel(v, -0.185), t(-0.185), ivory)
    }
  }
  for (let i = 0; i < count; i++) {
    const v = canopy + (i + 0.5) * spacing,
      h = top(v)
    box(centre, ridge + 0.179, v, 0.145, 0.816, 0.184, pale)
    for (const n of sides) {
      const u = centre + n * post
      g.rod(roofPoint(0, ridge + 0.419, v), roofPoint(n * half * 0.802, eave + 0.116, v), 0.027, steel, 4)
      g.rod(roofPoint(0, ridge - 0.191, v), roofPoint(n * half, eave - 0.176, v), 0.106, 0xc6c3ba, 4)
      box(u, h + 1.941, v, 0.178, 3.493, 0.156, 0xc9c6bb)
      const [x, z] = point(u, v)
      g.cylinder(x, h, z, 0.247, 0.495, stone, 8)
      if (!(i % 2))
        box(centre + n * 1.541, eave - 0.291, v + 1.834, 0.192, 0.078, 2.692, 0xfff6cd, types.glow)
      block(world, u, v, 0.356, 0.346, 3.74)
    }
    if (i % 3 === 0) {
      for (const n of sides) {
        const info = face(g, centre, v + n * 0.279, n > 0 ? Math.PI : 0)
        if (island) {
          info.sign(313, -n * 0.543, h + 3.043, 0, 0.422, 0.468)
          info.sign(314, n * 0.543, h + 3.043, 0, 0.422, 0.468)
        } else info.sign(315, 0, h + 3.043, 0, 0.437, 0.467)
      }
    }
  }
  block(world, centre, mid, half * 2, end - canopy, 4.541, 3.614)
  // Glazed rooms below the canopy. The island remains walkable along both
  // sides, while platform 3 has a single clear aisle towards its track.
  const rooms = island
    ? [
        [-46, -27],
        [-12, 9],
        [25, 46],
        [53, 68],
      ]
    : [
        [-58, -34],
        [-17, 5],
        [18, 39],
        [49, 65],
      ]
  for (const [start, finish] of rooms) {
    const width = island ? 2.41 : 1.862,
      x = centre + (island ? 0 : -0.322),
      y = top((start + finish) / 2)
    const length = finish - start,
      v = (start + finish) / 2
    box(x, y + 0.252, v, width, 0.506, length, 0xbeb6a8, types.concrete)
    for (const n of sides) {
      const side = face(g, x + n * width * 0.5, v, -n * quarter)
      windowWall(
        g,
        glass,
        side,
        0,
        y + 0.499,
        y + 3.276,
        0,
        length,
        Math.ceil(length / 1.878),
        steel,
        0x669092,
      )
      side.box(0, y + 1.148, -0.094, length, 0.051, 0.074, 0xb4c76d)
      side.box(0, y + 3.359, -0.087, length, 0.278, 0.118, dark)
      side.sign(316, 0, y + 2.844, -0.103, 1.636, 0.273)
      const f = face(g, x, v + (n * length) / 2, n > 0 ? Math.PI : 0)
      windowWall(g, glass, f, 0, y + 0.157, y + 2.47, -0.041, width, 2, pale, 0x729498)
      f.box(0, y + 1.102, -0.101, width, 0.078, 0.061, pale)
      f.box(0, y + 0.257, -0.092, width, 0.244, 0.129, pale)
      f.sign(317, 0, y + 2.683, -0.079, width * 0.79, 0.28)
      for (const i of sides) f.box(i * 0.137, y + 1.061, -0.156, 0.048, 0.534, 0.071, ivory)
    }
    bench(face(g, x, v, -quarter), -length * 0.233, 0, y + 0.117)
    bench(face(g, x, v, quarter), -length * 0.233, 0, y + 0.117)
    block(world, x, v, width, length, 3.643)
  }
  // Supplemental enclosed waiting shelters at the two ends of each canopy.
  for (const v of island ? [-77.714, 87.5] : [-85.37, 79.248]) {
    const h = top(v),
      u = centre + (island ? 0 : -0.181),
      f = face(g, u, v)
    const roof = (x: number, y: number, z: number) => f.p(x, h + y, z)
    for (const n of sides) {
      const side = face(g, u + n * 1.087, v, -quarter * n)
      windowWall(g, glass, side, 0, h + 0.164, h + 2.488, 0, 5.68, 4, pale)
      side.box(0, h + 1.1, -0.079, 5.689, 0.127, 0.081, 0x82b140)
      const end = face(g, u, v + n * 2.824, n === 1 ? Math.PI : 0)
      windowWall(g, glass, end, 0.514, h + 0.181, h + 2.439, 0, 1.107, 1, pale)
      end.box(-1.087, h + 1.243, 0, 0.077, 2.514, 0.081, pale)
      end.sign(322, 0, h + 2.937, -0.164, 0.713, 0.366)
      g.tri(roof(-1.253, 2.592, n * 2.871), roof(1.253, 2.592, n * 2.871), roof(0, 3.331, n * 2.871), ivory)
      g.quad(
        roof(0, 3.331, -2.913),
        roof(n * 1.26, 2.592, -2.913),
        roof(n * 1.26, 2.592, 2.913),
        roof(0, 3.331, 2.913),
        0xa1adb9,
        types.roofing,
        1.47,
        5.82,
      )
      for (let j = 0; j < 10; j++)
        g.rod(roof(0, 3.339, j * 0.64 - 2.879), roof(n * 1.266, 2.593, j * 0.64 - 2.879), 0.021, steel, 4)
    }
    f.box(0, h + 2.518, 0, 2.589, 0.167, 5.826, pale)
    bench(face(g, u, v, -quarter), 0, 0.73, h)
    block(world, u, v, 2.083, 5.533, 3.225)
  }
  // Lift housings and vents end the covered waiting areas.
  for (const v of island ? [80.114, -103.885] : [86.045]) {
    const h = top(v),
      u = centre + (island ? 0 : -0.298),
      f = face(g, u, v),
      w = island ? 2.458 : 2.116
    f.box(0, h + 0.503, 0, w, 1.008, 5.785, 0xc9c4ba, types.concrete)
    f.box(0, h + 2.738, 0, w, 3.483, 5.754, 0x686e73, types.panel)
    f.box(0, h + 4.483, 0, w + 0.133, 0.09, 5.887, steel)
    for (const side of sides) {
      const end = face(g, u, v + side * 2.91, side > 0 ? Math.PI : 0)
      end.box(0, h + 1.284, 0.021, 1.516, 2.457, 0.098, steel)
      end.box(0, h + 1.284, -0.037, 0.037, 2.457, 0.028, coal)
      const vent = face(g, u + w * 0.5 * side, v, -quarter * side)
      vent.box(0.867, h + 2.443, -0.045, 1.18, 2.626, 0.118, coal)
      for (let i = 0; i < 16; i++)
        vent.box(0.867, h + 1.244 + 0.154 * i, -0.119, 1.189, 0.036, 0.041, 0x8d9398)
    }
    block(world, u, v, w, 5.786, 4.827)
  }
  for (const v of island
    ? [-149.15, -124.86, -89.75, -61.51, 94.65, 111.07, 131.14, 149.27]
    : [-107.91, -74.68, 91.874, 130.02, 149.47, 173.63, 195.64]) {
    const h = top(v),
      u = centre - (island ? 0 : 1.367),
      f = face(g, u, v)
    const [x, z] = point(u, v)
    g.cylinder(x, h, z, 0.374, 0.989, 0xd7d2c7, 8)
    f.box(0, h + 3.484, 0, 0.118, 6.902, 0.132, steel)
    for (const n of island ? sides : [1]) {
      f.box(0.487 * n, h + 6.838, 0, 0.953, 0.062, 0.122, pale)
      f.box(0.877 * n, h + 6.791, 0, 0.677, 0.103, 0.329, dark)
      f.box(0.877 * n, h + 6.732, 0, 0.615, 0.035, 0.268, 0xf9f7d9, types.glow)
    }
    if (island) {
      g.rod(f.p(0, h + 5.587, 0.037), f.p(0, h + 5.517, 0.308), 0.065, dark, 7, 0.136)
      const view = face(g, u, v, Math.PI)
      view.sign(313, -0.312, h + 2.821, -0.11, 0.468, 0.483)
      view.sign(314, 0.312, h + 2.821, -0.11, 0.468, 0.483)
    } else face(g, u, v, Math.PI).sign(315, 0, h + 2.805, -0.132, 0.468, 0.481)
    block(world, u, v, 0.573, 0.573, 6.844)
  }
  if (island)
    for (const v of [153.684, -153.475]) {
      const y = top(v),
        f = face(g, centre, v, v > 0 ? 0 : Math.PI)
      f.box(0, y + 1.48, 0, 0.087, 2.934, 0.088, steel)
      f.sign(318, 0, y + 2.654, -0.129, 0.551, 0.476)
      f.sign(321, 0, y + 1.664, -0.133, 0.689, 0.224)
    }
  // Low continuous diamond mesh separating tracks 2 and 3.
  if (!island) {
    passenger(g, -40.36, 73.5, 1.78, 0x973c31, 0xb87e5a, top(73.5))
    passenger(g, -41.83, 98.66, 2.3, 0x344562, 0xdfb18b, top(98.66))
    passenger(g, -40.39, -11.17, 1.49, 0x596e79, 0x895044, top(-11.17))
    const u = -35.033
    for (let v = -131; v < 176; v += 3.5) {
      const t = Math.min(176, v + 3.5)
      const p1 = (h: number) => p(u, top(v) + h, v),
        p2 = (h: number) => p(u, top(t) + h, t)
      g.quad(p1(-0.157), p2(-0.157), p2(1.092), p1(1.092), dark, types.fence, t - v, 1.62)
      g.rod(p1(1.073), p2(1.073), 0.032, dark, 4)
      g.rod(p1(-0.297), p1(1.119), 0.038, dark, 4)
    }
    block(world, u, 22.5, 0.054, 307, 1.449)
    for (let v = -104; v <= 160; v += 47)
      face(g, u, v, -quarter).sign(321, 0, top(v) + 0.812, -0.062, 0.544, 0.223)
  }
}

// The lines beside the tracks belong to the utility corridor. They continue
// behind the shelters, with a clear span over the station's two entrances.
function powerLines(g: Batch, datum: number) {
  const { p, box } = face(g)
  const north = [
    [-18.95, -200.11],
    [-19.52, -143.37],
    [-15.43, -106.53],
    [-14.16, -68.19],
    [-13.85, -55.44],
    [-13.62, 7.35],
    [-13.39, 55.2],
    [-13.44, 113.09],
    [-12.79, 171.01],
    [-12.65, 182.56],
    [-12.77, 192.17],
    [-11.65, 230.51],
  ]
  const south = Array.from({ length: 9 }, (_, i) => [-45.166, -203.66 + 51.762 * i])
  for (const row of [north, south]) {
    for (const [i, [u, v]] of row.entries()) {
      const height = railHeight(point(u, v)[1]) - datum + (row === north ? 14.426 : 13.671)
      g.rod(p(u, -0.156, v), p(u, height + 0.352, v), 0.216, 0x9c968b, 7, 0.117)
      for (let k = 0; k < 3; k++) {
        const h = height - k * 1.491
        box(u, h, v, 1.911, 0.073, 0.104, dark)
        for (const n of sides) {
          box(u + 0.811 * n, h + 0.049, v, 0.132, 0.203, 0.097, coal)
          if (!i) continue
          const [a, b] = row[i - 1]
          const line = (t: number, offset: number) => {
            const x = u + (a - u) * t,
              z = v + (b - v) * t,
              sag = Math.min(0.966, (v - b) ** 2 * 0.000286) * 4 * t * (1 - t)
            return p(x + n * 0.813, h + 0.141 - sag + offset, z)
          }
          for (let j = 0; j < 5; j++) {
            const t = j / 5,
              r = (j + 1) / 5
            g.quad(line(t, 0), line(r, 0), line(r, 0.027), line(t, 0.027), coal)
          }
        }
      }
    }
  }
}

// The two signal gantries stand beyond the ends of the western and eastern
// platform approaches. No uprights are placed in the ballast of a live track.
function signals(g: Batch, world: World, datum: number, v: number) {
  const west = v > 0
  const u = west ? -31.901 : -30.423,
    half = west ? 12.913 : 13.911
  const y = railHeight(point(u, v)[1]) - datum + 7.119
  const { p, box } = face(g, u, v)
  for (const n of sides) {
    box(n * half, (y + 1.881) / 2, 0, 0.34, y + 2.077, 0.341, steel)
    box(n * half, y + 0.861, 0, 0.411, 1.821, 1.014, pale)
    box(0, y + 0.072, n * 0.388, half * 2, 0.128, 0.104, steel)
    box(0, y + 1.67, n * 0.388, half * 2, 0.148, 0.117, pale)
    box(0, y + 2.437, n * 0.388, half * 2, 0.069, 0.069, steel)
    block(world, u + n * half, v, 0.466, 0.527, 9.124)
    for (let i = 0; i < 16; i++) {
      const a = half * (i / 8 - 1),
        b = a + half / 8
      g.rod(p(a, y + 0.117, n * 0.388), p(b, y + 1.61, n * 0.388), 0.052, steel, 4)
      g.rod(p(a, y + 1.61, n * 0.388), p(b, y + 0.117, n * 0.388), 0.052, steel, 4)
      box(a, y + 1.871, n * 0.388, 0.042, 1.179, 0.04, pale)
    }
  }
  for (let h = 0.165; h < 9.015; h += 0.34) box(-half, y + h - 7.119, 0.259, 0.679, 0.047, 0.063, dark)
  for (const x of west ? [-36.806, -32.267, -26.182] : [-37.425, -32.993, -23.274]) {
    const j = x - u
    box(j, y + 0.913, 0, 0.106, 4.435, 0.133, dark)
    for (const k of [-1, 1]) {
      const h = y + 0.817 + k * 1.354
      box(j, h, 0, 0.763, 1.281, 0.367, coal)
      for (const n of sides) {
        for (let i = -1; i <= 1; i++) {
          g.rod(p(j, h + 0.382 * i, n * 0.211), p(j, h + 0.382 * i, n * 0.337), 0.145, dark, 7)
          const lit = i === (k === 1 && x < -34 ? 1 : -1)
          g.rod(
            p(j, h + 0.382 * i, n * 0.349),
            p(j, h + 0.382 * i, n * 0.361),
            0.109,
            lit ? (i > 0 ? 0x52ca8c : 0xee472c) : 0x13191a,
            7,
            0.102,
            true,
            lit ? types.glow : 0,
          )
        }
      }
    }
  }
  block(world, u, v, half * 2, 0.914, 10.464, 5.534)
}

function platformApproach(g: Batch, world: World, glass: Batch | undefined, datum: number) {
  const u = -45.307,
    v = 40.811,
    y = railHeight(point(u, v)[1]) - datum
  const f = face(g, u, v, quarter)
  // The south pedestrian entrance stands on a lower parking level, with
  // clerestory glazing adjacent to the third platform.
  f.box(0, (y + 1.021) * 0.5, 0, 13.149, y + 1.539, 4.008, 0xb4ada3, types.concrete)
  f.box(0, y + 2.644, 1.904, 13.149, 3.294, 0.246, 0x767977, types.panel)
  f.box(0, y + 4.028, 0, 13.843, 0.312, 4.342, pale)
  f.box(0, y + 4.207, 0, 13.512, 0.146, 4.162, 0x737979)
  windowWall(g, glass, f, 0, y + 1.167, y + 3.884, -2.037, 12.887, 8, steel)
  for (const n of sides) {
    const end = face(g, u, v + n * 6.531, n > 0 ? Math.PI : 0)
    windowWall(g, glass, end, 0, y + 1.18, y + 3.876, 0, 4.038, 3, steel)
  }
  f.box(-5.648, y - 0.33, -2.076, 1.517, 2.758, 0.136, dark)
  f.box(-5.648, y - 0.372, -2.181, 1.328, 2.448, 0.126, 0x6b8a9a, types.window)
  f.sign(316, -5.548, y + 1.413, -2.205, 1.854, 0.318)
  block(world, u, v, 3.938, 13.211, 5.82)
  for (const [x, z, w, d] of [
    [-16.795, 200.216, 2.211, 2.213],
    [-16.909, 205.452, 2.971, 3.307],
  ]) {
    const f = face(g, x, z)
    f.box(0, (y + 2.282) / 2, 0, w, y + 2.712, d, 0xb2b3b0, types.panel)
    f.box(0, y + 2.536, 0, w + 0.173, 0.167, d + 0.177, 0x686a69)
    f.box(0, y + 1.141, -d / 2 - 0.053, 0.818, 1.713, 0.108, steel)
    block(world, x, z, w, d, 3.672)
  }
}

export function maltonGO(g: Batch, world: World, ix: number, iz: number, glass?: Batch) {
  if (iz !== 8 || (ix !== 9 && ix !== 10)) return
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  // Use a foundation lower than every bridge soffit so drape() can still
  // attach the low tips of piers and utility masts individually.
  const datum = 150 + elevation(0, 0)
  for (const r of world.city.roads) if (r.kind === 'rail') tracks(g, r, datum)
  if (ix === 9) {
    crossing(g, world, datum, false)
    crossing(g, world, datum, true)
    signals(g, world, datum, 212.794)
    platformApproach(g, world, glass, datum)
  } else {
    platform(g, world, glass, datum, true)
    platform(g, world, glass, datum, false)
    powerLines(g, datum)
    signals(g, world, datum, -201.508)
  }
  g.foundation(first, 0, 0)
  glass?.foundation(clear, 0, 0)
  if (ix === 9) scarboro(g, world, datum)
}
