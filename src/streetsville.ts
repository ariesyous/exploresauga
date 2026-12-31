// Queen Street South, Pearl Street and Main Street. Dimensions and roof forms
// checked against the 1 m NRCan surface and bare earth models. The public
// square follows way 443393766. Small shop fittings and planting are inferred.
import { facade, chalk, silver } from './architecture.ts'
import { type Batch, type V, types, tau, cos, sin, tint } from './geometry.ts'
import { bench, flag, lamp, planter, tree } from './props.ts'
import type { World, Building, Point } from './world.ts'
import { plans } from './neighbourhood-plans.ts'
import { signal } from './streets.ts'

const sides = [-1, 1],
  white = 0xf7f4e9,
  iron = 0x232930,
  slate = 0x474952,
  stone = 0xccc4af,
  buff = 0xe0c494,
  brick = 0xab6344,
  pine = 0x235446,
  halfPi = Math.PI / 2
// Each value is an eave height, in metres. Pitched roofs are added separately.
const eaves = new Map([
  [42378435, 5.978],
  [42378436, 7.685],
  [42378439, 8.578],
  [42378438, 7.091],
  [42378441, 5.768],
  [131018827, 5.34],
  [42378525, 6.217],
  [42379553, 6.116],
  [42379554, 5.151],
  [42379558, 3.534],
  [42379559, 3.841],
  [42379560, 6.472],
  [42379547, 7.238],
  [245212035, 6.216],
  [245212045, 6.342],
  [42378522, 4.57],
  [42378521, 8.75],
  [42378523, 7.03],
  [42416574, 6.973],
  [42378511, 11.556],
  [42416573, 5.695],
  [42379552, 6.347],
  [42379556, 16.186],
  [338224371, 6.557],
  [42378524, 4.781],
])
export const streetsvilleBuildings = new Set(eaves.keys())
function ridge(
  g: Batch,
  x: number,
  z: number,
  yaw: number,
  w: number,
  d: number,
  h: number,
  rise: number,
  wall: number,
  roof: number,
  hip = 0,
) {
  const { p } = facade(g, x, z, yaw)
  const u = w / 2,
    v = d / 2
  for (const s of sides) {
    const a = p(s * (u - hip), h + rise, 0),
      b = p(s * u, h, v),
      c = p(s * u, h, -v)
    g.tri(a, b, c, hip ? roof : wall)
    g.quad(p(-u, h, s * v), p(u, h, s * v), p(u - hip, h + rise, 0), p(hip - u, h + rise, 0), roof)
    for (const corner of [b, c]) g.rod(a, corner, 0.09, hip ? roof : chalk, 5)
    g.rod(p(-u, h, s * v), p(u, h, s * v), 0.09, chalk, 6)
  }
}
function railing(g: Batch, a: V, b: V, c: number, h = 1) {
  const count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.251)
  const pos = (i: number, y: number): V => [
    a[0] + ((b[0] - a[0]) * i) / count,
    a[1] + y,
    a[2] + ((b[2] - a[2]) * i) / count,
  ]
  for (const y of [0.08, h - 0.12, h]) g.rod(pos(0, y), pos(count, y), 0.035, c, 6)
  for (let i = 0; i <= count; i++) g.rod(pos(i, 0), pos(i, h), i % 5 ? 0.015 : 0.034, c, 5)
}
function clock(g: Batch, x: number, z: number) {
  const f = facade(g, x, z, 0.876)
  for (const [y, r, h, to] of [
    [0, 0.49, 0.32, 0.44],
    [0.32, 0.39, 0.93, 0.38],
    [1.25, 0.41, 0.22, 0.2],
    [1.47, 0.16, 1.88, 0.127],
    [3.35, 0.21, 0.27, 0.28],
  ])
    g.cylinder(x, y, z, r, h, iron, 10, to)
  for (const y of [0.26, 1.24, 1.53, 1.83, 3.19, 3.36])
    g.cylinder(x, y, z, y > 1.4 ? 0.201 : 0.445, 0.072, 0x424442, 12)
  f.box(0, 0.82, -0.36, 0.29, 0.54, 0.034, 0xb9924c)
  g.rod(f.p(0, 4.25, -0.16), f.p(0, 4.25, 0.16), 0.85, iron, 32)
  for (const s of sides) {
    g.rod(f.p(0, 4.25, 0.16 * s), f.p(0, 4.25, 0.2 * s), 0.743, 0xac8449, 32)
    g.rod(f.p(0, 4.25, 0.2 * s), f.p(0, 4.25, 0.224 * s), 0.69, 0xfff6d7, 32)
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      const point = (r: number, u: number): V =>
        f.p(-s * (r * sin(a) + u * cos(a)), 4.25 + r * cos(a) - u * sin(a), 0.233 * s)
      const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][j]
      for (let k = 0; k < numerals.length; k++) {
        const c = numerals[k],
          u = (k - (numerals.length - 1) * 0.5) * 0.058
        if (c === 'I') g.rod(point(0.481, u), point(0.627, u), 0.009, iron, 4)
        else
          for (const d of sides)
            g.rod(point(0.481, c === 'X' ? u - d * 0.021 : u), point(0.627, u + d * 0.021), 0.008, iron, 4)
      }
      for (let k = -2; k <= 2; k++)
        g.rod(point(k === 0 ? 0.632 : 0.644, k * 0.07), point(0.664, k * 0.07), 0.0056, iron, 4)
    }
    for (const [a, b] of [
      [0.4, 0.32],
      [1.99, 0.55],
    ])
      g.rod(f.p(0, 4.25, 0.25 * s), f.p(-s * b * sin(a), 4.25 + b * cos(a), 0.25 * s), 0.037, iron)
    g.ball(...f.p(0, 4.25, 0.25 * s), 0.07, 0.07, 0.07, 0xa88a38)
  }
  g.cylinder(x, 5.02, z, 0.24, 0.23, iron, 8, 0.074)
  g.ball(x, 5.29, z, 0.096, 0.12, 0.096, 0xba9550)
}
function wall(g: Batch, b: Building, i: number) {
  const [x, z] = b.p[(i + 1) % b.p.length],
    [u, v] = b.p[i]
  const yaw = Math.atan2(z - v, u - x)
  return { ...facade(g, (x + u) * 0.5, (z + v) * 0.5, yaw), w: Math.hypot(u - x, v - z), yaw }
}
type Face = ReturnType<typeof wall>
function windowBay(
  g: Batch,
  f: Face,
  u: number,
  y: number,
  w: number,
  h: number,
  c = white,
  splits = 1,
  shutters = false,
  v = -0.087,
) {
  f.box(u, y, v, w + 0.16, h + 0.178, 0.161, c)
  const front = v - 0.099
  g.quad(
    f.p(u - w / 2, y - h / 2, front),
    f.p(u + w / 2, y - h / 2, front),
    f.p(u + w / 2, y + h / 2, front),
    f.p(u - w / 2, y + h / 2, front),
    0x627782,
    types.smoked,
    w,
    h,
  )
  f.box(u, y + 0.086, front - 0.026, w, 0.055, 0.051, c)
  for (let j = 1; j < splits; j++) f.box(u + w * (j / splits - 0.5), y, front - 0.029, 0.048, h, 0.053, c)
  f.box(u, y - h / 2 - 0.112, front + 0.048, w + 0.26, 0.117, 0.277, c)
  if (shutters)
    for (const d of sides) f.box(u + d * (w / 2 + 0.25), y, v, 0.341, h + 0.19, 0.125, iron, types.panel)
}
function arched(g: Batch, f: Face, u: number, y: number, w: number, h: number, c: number, r = 0.33) {
  windowBay(g, f, u, y, w, h, white, 2)
  const point = (a: number, e: number, v: number) =>
    f.p(u + (w * 0.5 + e) * cos(a), y + h * 0.5 + (r + e) * sin(a), v)
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 12,
      b = ((k + 1) * Math.PI) / 12
    g.tri(point(a, 0, -0.199), point(b, 0, -0.199), f.p(u, y + h / 2, -0.199), 0x344653)
    g.quad(
      point(a, 0, -0.203),
      point(b, 0, -0.203),
      point(b, 0.193, -0.203),
      point(a, 0.193, -0.203),
      tint(c, k % 2 ? 0.95 : 1.05),
    )
  }
}
function shop(g: Batch, f: Face, u: number, w: number, h: number, frame: number, sign?: number, right = 1) {
  const bay = w * 0.5 - 0.104
  for (const d of sides) {
    const door = d === right,
      a = u + d * bay * 0.5,
      span = bay - 0.176
    f.box(a, h * 0.5, -0.074, bay, h, 0.14, frame)
    const lo = door ? 0.255 : 0.473
    g.quad(
      f.p(a - span * 0.5, lo, -0.164),
      f.p(a + span * 0.5, lo, -0.164),
      f.p(a + span * 0.5, h - 0.138, -0.164),
      f.p(a - span * 0.5, h - 0.138, -0.164),
      door ? 0x43555e : 0x778a92,
      types.smoked,
      span,
      2.32,
    )
    f.box(a, h - 0.482, -0.171, span, 0.068, 0.051, frame)
    const n = Math.max(1, Math.round(span / 1.19))
    for (let i = 1; i < n; i++) f.box(a + span * (i / n - 0.5), h * 0.5, -0.177, 0.061, h, 0.068, frame)
    if (door) f.box(a - 0.187, 1.1, -0.223, 0.046, 0.575, 0.109, silver)
  }
  f.box(u, h + 0.081, -0.176, w + 0.036, 0.153, 0.55, frame)
  if (sign) f.sign(sign, u, h + 0.525, -0.332, w - 0.07, 0.66)
}
function awning(g: Batch, f: Face, u: number, y: number, w: number, d: number, c: number) {
  const p = f.p
  g.quad(
    p(u - w / 2, y, -d),
    p(u + w / 2, y, -d),
    p(u + w / 2, y + 0.51, -0.12),
    p(u - w / 2, y + 0.51, -0.12),
    c,
  )
  f.box(u, y - 0.094, -d, w, 0.192, 0.103, c)
  for (const s of sides)
    g.tri(p(u + (s * w) / 2, y, -d), p(u + (s * w) / 2, y + 0.51, -0.12), p(u + (s * w) / 2, y, -0.12), c)
}
function cornice(f: Face, y: number, c: number) {
  f.box(0, y - 0.244, -0.076, f.w + 0.18, 0.137, 0.213, c)
  f.box(0, y - 0.086, -0.147, f.w + 0.267, 0.183, 0.331, c)
  f.box(0, y + 0.025, -0.17, f.w + 0.299, 0.083, 0.419, white)
}
function portico(
  g: Batch,
  f: Face,
  u: number,
  y: number,
  v: number,
  w: number,
  d: number,
  rise: number,
  c: number,
  trim = white,
) {
  // A single ridge running perpendicular to the street.
  const p = f.p
  g.tri(p(u - w / 2, y, v), p(u + w / 2, y, v), p(u, y + rise, v), c)
  for (const s of sides) {
    g.quad(
      p(u, y + rise, v - 0.17),
      p(u + (s * w) / 2, y, v - 0.17),
      p(u + (s * w) / 2, y, v + d),
      p(u, y + rise, v + d),
      slate,
      types.roofing,
      w / 2,
      d,
    )
    g.rod(p(u, y + rise, v - 0.17), p(u + (s * w) / 2, y, v - 0.17), 0.104, trim, 5)
  }
}

// Montreal House. The gabled white frontage is only the narrow first bay.
// The Pearl Street elevation has a taller projecting cross gable and entry.
// See Canmenwalker, Montreal House 2022, and Heritage Mississauga IDM 14584.
function montreal(g: Batch, b: Building) {
  const f = wall(g, b, 0),
    north = wall(g, b, 5),
    h = 5.978
  ridge(g, -4326.324, 3784.845, 0.0691, 31.315, 7.863, h, 2.19, white, 0x433e3e)
  // Lap the siding up the gable and wrap the eaves in dark fascia.
  for (let i = 1; i < 12; i++) f.box(0, h + i * 0.171, -0.151, (1 - i / 13) * 7.474, 0.025, 0.069, 0xcacbc5)
  for (const s of sides) g.rod(f.p(s * 3.999, h - 0.048, -0.186), f.p(0, h + 2.263, -0.186), 0.127, iron, 5)
  // Lap siding. Keep the reveal shallow enough for the window frames.
  for (const a of [f, north]) {
    for (let i = 1; i < 35; i++) a.box(0, i * 0.17, -0.015, a.w, 0.026, 0.046, 0xcecfc9)
    cornice(a, h, white)
  }
  for (const s of sides) {
    windowBay(g, f, s * 1.849, 4.516, 1.098, 1.63, iron, 1, true)
    shop(g, f, s * 1.815, 3.48, 2.325, white, undefined, -s)
    awning(g, f, s * 1.815, 2.579, 3.695, 0.698, iron)
  }
  f.sign(188, 0, 6.111, -0.478, 3.757, 0.684)
  f.sign(189, -1.805, 2.966, -0.77, 3.551, 0.581)
  for (const s of sides) {
    f.box(0.683 * s, 1.221, -0.211, 1.036, 2.419, 0.197, iron)
    f.box(0.683 * s, 1.381, -0.316, 0.778, 1.82, 0.104, 0x758392, types.smoked)
    f.box(0.684 * s, 1.771, -0.388, 0.506, 0.136, 0.088, stone)
    f.box(0.337 * s, 1.168, -0.416, 0.039, 0.275, 0.078, silver)
    g.rod(f.p(s * 1.75, 3.313, -0.085), f.p(s * 1.75, 3.582, -0.626), 0.032, iron, 5)
    g.cylinder(...f.p(s * 1.75, 3.434, -0.622), 0.138, 0.153, white, 7, 0.046)
  }
  for (const s of sides) f.box(s * 3.585, 2.976, -0.077, 0.132, 5.952, 0.109, white)
  for (const u of [-13.35, -9.34, -8.212, -0.173, 2.856, 7.11, 11.183]) {
    windowBay(g, north, u, 4.615, 0.827, 1.501, iron)
    if (u !== -8.212) windowBay(g, north, u, 1.644, 0.87, 1.597, white)
  }
  const entry = -2.718
  north.box(entry, 3.137, -0.393, 6.49, 6.274, 0.823, white, types.plaster)
  portico(g, north, entry, 6.271, -0.826, 7.038, 8.029, 2.694, white, iron)
  for (const s of sides) windowBay(g, north, entry + 1.919 * s, 4.811, 1.019, 1.67, iron, 1, false, -0.844)
  north.box(entry, 1.344, -0.896, 1.527, 2.639, 0.169, iron)
  north.box(entry, 1.444, -0.981, 1.22, 2.203, 0.092, 0x637479, types.smoked)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10,
      k = ((i + 1) * Math.PI) / 10
    const arc = (z: number, v: number) => north.p(entry + cos(z) * 1.07, 2.48 + sin(z) * 0.797, v)
    g.quad(arc(a, -0.827), arc(k, -0.827), arc(k, -1.827), arc(a, -1.827), iron)
    g.tri(arc(a, -1.827), arc(k, -1.827), north.p(entry, 2.48, -1.827), iron)
  }
  for (const u of [-13.12, -5.375, 5.13]) north.box(u, 2.947, -0.184, 0.079, 5.725, 0.108, white)
  north.sign(188, -13.269, 3.364, -0.253, 2.283, 0.5)
  shop(g, north, 10.11, 7.556, 2.28, iron)
  awning(g, north, 10.11, 3.332, 7.77, 1.382, 0x344252)
}

function salon(g: Batch, b: Building) {
  const f = wall(g, b, 2)
  // Two parapets step from the brick spa to the taller salon next door.
  g.box(-4325.96, 8.675, 3775.33, 31.08, 2.152, 6.716, 0xb7aa9a, 0.07, types.plaster)
  f.box(5.726, 4.85, -0.059, 6.86, 9.7, 0.172, 0xc0b2a3, types.plaster)
  f.box(5.726, 9.772, -0.135, 6.96, 0.151, 0.232, stone)
  f.box(5.726, 9.951, -0.151, 1.64, 0.587, 0.279, 0xbcb29f)
  g.tri(f.p(4.843, 10.246, -0.292), f.p(6.609, 10.246, -0.292), f.p(5.71, 10.565, -0.292), 0xb6ab98)
  for (const u of [3.794, 5.681, 7.916]) {
    windowBay(g, f, u, 8.029, 0.93, 1.404, iron, 1, false, -0.23)
    windowBay(g, f, u, 5.336, 1.123, 1.279, iron, 1, false, -0.23)
  }
  shop(g, f, 5.67, 6.61, 2.531, white)
  f.sign(190, 5.686, 3.432, -0.378, 6.604, 1.336)
  f.box(-3.526, 7.655, -0.067, 11.3, 0.335, 0.31, stone)
  f.box(-3.526, 7.89, -0.166, 11.4, 0.154, 0.498, white)
  for (let j = 0; j < 5; j++) {
    const u = -8.118 + j * 2.051
    windowBay(g, f, u, 5.368, 1.12, 2.021, iron)
    awning(g, f, u, 6.422, 1.526, 0.642, iron)
    f.box(u, 4.153, -0.273, 1.39, 0.227, 0.51, iron)
  }
  shop(g, f, -3.812, 10.453, 2.671, iron)
  awning(g, f, -3.663, 3.098, 10.7, 1.479, iron)
  for (let j = 0; j < 3; j++) f.sign(191, 1.386, 6.206 - j * 1.024, -0.35, 0.936, 0.956)
}

// Howard Eaton Confectionary, IDM 14578. The five dormers face the laneway,
// with a projecting bay below and a brick gable on Queen Street.
function eaton(g: Batch, b: Building) {
  const f = wall(g, b, 0),
    lane = wall(g, b, 1)
  ridge(g, -4324.21, 3721.885, 0.075, 20.8, 10.791, 8.556, 3.942, brick, slate)
  cornice(lane, 8.575, white)
  for (const s of sides) {
    f.box(s * (f.w / 2 - 0.183), 4.237, -0.06, 0.353, 8.397, 0.174, buff, types.brick)
    for (let j = 0; j < 9; j++)
      f.box(s * (f.w / 2 - 0.31), 0.486 + j * 0.939, -0.104, 0.437, 0.179, 0.146, buff)
    const top = f.p(0, 12.49, -0.304),
      end = f.p(s * 5.404, 8.494, -0.304)
    g.rod(top, end, 0.156, white, 5)
    g.rod(f.p(0, 11.734, -0.31), f.p(s * 1.214, 11.621, -0.31), 0.048, white, 5)
    for (let j = 0; j < 7; j++)
      g.rod(
        f.p(s * j * 0.156, 11.721, -0.31),
        f.p(s * (j + 0.72) * 0.156, 12.45 - j * 0.107, -0.31),
        0.027,
        white,
        4,
      )
  }
  for (const u of [-3.154, 0, 3.154]) arched(g, f, u, 5.542, 1.153, 2.586, buff, 0.39)
  arched(g, f, 0, 9.534, 1.014, 1.756, buff, 0.53)
  f.box(0, 8.519, -0.395, 1.419, 0.281, 0.443, pine)
  for (let j = -4; j <= 4; j++) f.box(j * 0.151, 8.853, -0.632, 0.041, 0.529, 0.041, iron)
  f.box(0, 9.107, -0.629, 1.425, 0.044, 0.062, iron)
  shop(g, f, 0.7, 8.035, 2.536, white)
  shop(g, f, -4.024, 1.399, 2.544, white)
  f.sign(196, 0.72, 3.288, -0.479, 7.697, 1.033)
  f.box(0.737, 3.887, -0.303, 8.13, 0.163, 0.717, white)
  for (let j = 0; j < 5; j++) {
    const u = (j - 2) * 4.039
    lane.box(u, 9.265, 0.946, 1.925, 1.603, 2.527, white, types.panel)
    portico(g, lane, u, 10.033, -0.316, 2.209, 3.201, 0.819, white)
    windowBay(g, lane, u, 9.268, 1.356, 1.207, white, 2, false, -0.386)
    windowBay(g, lane, u, 5.622, 1.097, 1.994, white)
    lane.box(u, 6.804, -0.091, 1.536, 0.222, 0.151, buff, types.brick)
  }
  lane.box(-0.413, 1.533, -0.577, 3.576, 3.04, 1.237, buff, types.brick)
  windowBay(g, lane, -0.413, 1.659, 1.326, 1.956, iron, 2, false, -1.267)
  lane.box(-0.413, 3.167, -0.656, 3.687, 0.278, 1.431, stone)
  for (const u of [-7.878, -5.621, 5.431, 7.292]) windowBay(g, lane, u, 1.567, 0.968, 1.73, white)
  // Individual gooseneck lamps above the fascia and along the south wall.
  for (const a of [f, lane])
    for (const u of [-3.24, -1.258, 1.292, 3.144]) {
      g.rod(a.p(u, 3.947, -0.119), a.p(u, 4.271, -0.874), 0.041, iron, 5)
      g.cylinder(...a.p(u, 4.021, -0.879), 0.186, 0.242, white, 6, 0.053)
    }
}

// Franklin House, the buildings at 265 Queen and Oddfellows' Hall. The
// dormer, upper balcony and arched hall windows follow the IDM photographs.
function southQueen(g: Batch, b: Building) {
  const h = eaves.get(b.id)!,
    f = wall(g, b, b.p.length - 2)
  if (b.id === 42378511) {
    f.box(0, 8.38, -0.078, f.w, 6.489, 0.173, 0xd6cbb9, types.brick)
    f.box(0, 11.96, -0.097, 6.625, 0.945, 0.225, 0xd6cbb9, types.brick)
    f.box(0, 12.487, -0.158, 6.719, 0.128, 0.394, white)
    for (const s of sides) {
      arched(g, f, s * 4.267, 2.789, 0.806, 2.385, buff, 0.417)
      arched(g, f, s * 4.143, 8.237, 1.063, 3.113, stone, 0.571)
      windowBay(g, f, s * 0.783, 8.251, 1.089, 3.19, white, 2, false, -0.194)
      for (const u of [2.85, 5.096]) f.box(s * u, 8.648, -0.172, 0.206, 5.532, 0.213, 0xcabcaa)
    }
    arched(g, f, 0, 2.095, 2.003, 3.86, brick, 0.851)
    f.box(0, 1.17, -0.294, 2.018, 2.272, 0.185, iron)
    for (const s of sides) f.box(s * 0.47, 1.231, -0.419, 0.843, 1.957, 0.084, 0x658188, types.smoked)
    return
  }
  const house = b.id === 42416574
  ridge(
    g,
    house ? -4293.97 : -4293.24,
    house ? 3582.84 : 3569.39,
    halfPi + 0.074,
    13.081,
    house ? 16.65 : 21.355,
    h,
    house ? 2.037 : 1.839,
    brick,
    slate,
  )
  cornice(f, h, buff)
  if (!house) {
    for (let i = -2; i <= 2; i++) {
      windowBay(g, f, i * 2.48, 4.27, 1.116, 1.765, stone)
      shop(g, f, i * 2.472, 2.397, 2.256, white)
    }
    awning(g, f, 0, 2.777, 12.977, 1.778, 0x47413b)
    for (let i = -2; i <= 2; i++) f.box(i * 2.478, 1.333, -1.66, 0.138, 2.665, 0.16, white)
    return
  }
  portico(g, f, 0, 6.951, -0.49, 3.91, 4.535, 2.102, brick, white)
  arched(g, f, 0, 5.452, 1.254, 1.616, buff, 0.345)
  for (const d of sides) {
    for (const u of [2.68, 4.897]) {
      for (const y of [1.634, 5.298]) windowBay(g, f, d * u, y, 1.159, 1.793, stone)
      awning(g, f, d * u, 5.791, 1.42, 0.492, iron)
    }
    g.rod(f.p(d * 1.797, 6.79, -0.636), f.p(0, 8.788, -0.636), 0.064, white, 5)
    for (let k = 0; k < 5; k++)
      g.ball(...f.p(d * (0.151 + k * 0.311), 8.409 - k * 0.347, -0.654), 0.128, 0.128, 0.057, white, 5, 3)
  }
  f.box(0, 1.453, -0.106, 1.621, 2.834, 0.244, 0x652c1b)
  f.box(0, 3.39, -1.106, 12.855, 0.395, 2.46, white)
  for (let j = -2; j <= 2; j++) {
    f.box(j * 3.069, 1.716, -2.125, 0.206, 3.124, 0.206, white)
    f.box(j * 3.069, 0.427, -2.125, 0.29, 0.61, 0.292, buff)
    for (const s of sides)
      g.rod(f.p(j * 3.069, 2.765, -2.122), f.p(j * 3.069 + s * 0.474, 3.172, -2.125), 0.061, white, 5)
  }
  for (const y of [3.659, 4.643]) f.box(0, y, -2.206, 12.707, 0.104, 0.141, white)
  for (let j = -32; j <= 32; j++) f.box(j * 0.196, 4.132, -2.204, 0.052, 1.004, 0.052, white)
  f.sign(198, 0, 3.109, -2.449, 4.34, 0.549)
}

// North side of Main Street, Goodfellas and the former store at 209 Queen.
function goodfellas(g: Batch, world: World) {
  const first = g.positions.length
  const b: Building = { p: [...plans[42379548]].reverse(), id: 42379548, height: 8.353, kind: 'retail' }
  world.obstacle(b)
  g.polygon(b, 8.123, 0xe6d6be, types.plaster, 0, slate)
  const f = wall(g, b, 4),
    west = wall(g, b, 5)
  for (const a of [f, west]) {
    a.box(0, 1.902, -0.046, a.w, 3.779, 0.129, 0xd4b39b, types.plaster)
    a.box(0, 3.949, -0.124, a.w, 0.277, 0.341, buff)
    a.box(0, 4.142, -0.147, a.w, 0.108, 0.416, white)
    cornice(a, 8.112, stone)
    const n = a === f ? 8 : 3
    for (let j = 0; j < n; j++) {
      const u = a.w * ((j + 0.5) / n - 0.5)
      windowBay(g, a, u, 5.868, 1.016, 2.163, stone, 2)
      a.box(u, 7.163, -0.143, 1.433, 0.248, 0.289, buff)
      a.box(u, 7.121, -0.318, 0.154, 0.321, 0.11, stone)
      windowBay(g, a, u, 1.884, 1.842, 2.314, iron, 3)
      awning(g, a, u, 3.017, 2.705, 0.627, 0xa72a27)
      a.box(u, 1.079, -0.366, 2.097, 0.068, 0.076, iron)
      for (let k = -4; k <= 4; k++) a.box(u + k * 0.235, 0.795, -0.366, 0.038, 0.555, 0.055, iron)
    }
  }
  west.sign(192, 0, 3.91, -0.814, 6.593, 0.747)
  f.sign(192, -6.651, 3.936, -0.819, 6.384, 0.717)
  // Patio edge with a clear break at the double doors.
  for (const u of [-10.728, -2.771, 3.462, 10.372]) {
    railing(g, f.p(u - 2.051, 0.121, -1.854), f.p(u + 2.051, 0.121, -1.854), iron, 0.827)
    for (const d of sides) {
      g.cylinder(...f.p(u + d * 2.021, 0.086, -1.862), 0.179, 0.372, iron, 7, 0.259)
      g.ball(...f.p(u + d * 2.021, 0.679, -1.862), 0.297, 0.377, 0.273, pine, 6, 4)
    }
  }
  f.box(-6.674, 1.426, -0.113, 2.994, 2.917, 0.279, stone)
  for (const d of sides) {
    f.box(-6.674 + d * 0.647, 1.414, -0.273, 1.245, 2.752, 0.156, iron)
    f.box(-6.674 + d * 0.647, 1.589, -0.376, 1.08, 2.162, 0.075, 0x628196, types.smoked)
    f.box(-6.674 + d * 0.152, 1.114, -0.455, 0.046, 0.417, 0.106, silver)
  }
  f.box(-6.674, 3.033, -0.904, 4.193, 0.222, 1.747, 0x9f2a23)

  f.box(-13.293, 3.94, -0.101, 0.386, 7.815, 0.288, buff)
  g.foundation(first, -4271.1, 3803.42)
}

function mainShops(g: Batch, b: Building) {
  const f = wall(g, b, b.p.length - 1)
  const h = eaves.get(b.id)!
  const x = b.p[0][0] - f.w * 0.5,
    z = b.p[0][1]
  const id = b.id
  if (id === 42378525) {
    const west = wall(g, b, 4)
    ridge(g, -4286.027, 3759.648, halfPi + 0.069, 22.446, 9.412, h, 2.926, 0xb06a53, slate)
    ridge(g, -4275.548, 3760.801, 0.071, 19.25, 18.29, h, 1.218, 0xf0dfbd, slate, 5.423)
    for (let j = -3; j <= 3; j++) {
      windowBay(g, west, j * 3.08, 4.705, 1.097, 1.513, white, 1, true)
      shop(g, west, j * 3.073, 3.038, 2.303, iron)
    }
    west.sign(194, -8.456, 2.994, -0.341, 4.759, 0.86)
    cornice(west, h, stone)
    // Gabled music shop and covered walkway on the south edge of the square.
    f.box(-6.474, 3.217, -0.176, 10.995, 6.434, 0.382, 0xefe6ca, types.plaster)
    f.box(-6.443, 3.032, -1.573, 11.382, 0.259, 3.373, iron)
    f.box(-6.443, 3.223, -3.202, 11.411, 0.192, 0.238, slate)
    portico(g, f, -6.396, 6.405, -0.403, 6.238, 6.42, 1.808, 0xe9dfc9)
    f.sign(193, -6.396, 6.356, -0.617, 4.489, 0.715)
    for (const v of [-10.802, -6.43, -2.288]) {
      windowBay(g, f, v, 4.759, 1.218, 1.773, white, 2, false, -0.379)
      f.box(v + 1.324, 1.393, -0.383, 1.135, 2.705, 0.319, 0x35393a)
    }
    for (let j = 0; j <= 3; j++) {
      const u = -11.718 + j * 3.521
      f.box(u, 1.446, -2.995, 0.219, 2.881, 0.262, white)
      f.box(u, 2.71, -2.995, 0.36, 0.277, 0.353, stone)
      f.box(u, 0.265, -2.995, 0.296, 0.421, 0.313, stone)
    }
    for (let j = 0; j < 13; j++)
      f.box(-11.681, 3.379 + j * 0.229, -0.387, j % 2 ? 0.676 : 0.431, 0.204, 0.184, stone)
    for (const u of [1.742, 5.455, 9.721]) {
      shop(g, f, u, 3.585, 2.487, white)
      windowBay(g, f, u, 4.764, 1.208, 1.536, white, 2, true)
    }
    f.sign(194, 9.777, 3.176, -0.303, 4.369, 0.8)
    return
  }
  const c = id === 42379553 ? 0xf1e6cf : id === 42379560 ? 0xeaebdc : id === 42379558 ? stone : 0xe9c993
  const depth = id === 42379553 ? 13.315 : id === 42379554 ? 12.4 : id === 42379560 ? 11.492 : 10.154
  const rise = id === 42379553 ? 2.15 : id === 42379558 ? 1.793 : 2.178
  ridge(
    g,
    x - depth * 0.031,
    z - depth * 0.5 + 0.187,
    0.067 + halfPi,
    depth + 0.272,
    f.w + 0.212,
    h,
    rise,
    c,
    slate,
  )
  portico(g, f, 0, h, -0.24, f.w + 0.228, 2.174, rise, c)
  if (h > 4.442) for (const s of sides) windowBay(g, f, s * f.w * 0.221, h - 1.161, 1.129, 1.454, white, 2)
  for (const d of sides) shop(g, f, d * f.w * 0.24, f.w * 0.46, 2.252, id === 42379553 ? iron : white)
  if (id === 42379553) {
    awning(g, f, 0, 2.973, 7.821, 2.783, 0x29262a)
    f.sign(195, 0, 3.024, -2.912, 4.141, 0.612)
    for (const d of sides) {
      f.box(d * 3.461, 1.532, -2.578, 0.241, 3.067, 0.247, white)
      f.box(d * 3.461, 2.705, -2.578, 0.322, 0.356, 0.319, stone)
      f.box(d * 3.461, 0.285, -2.578, 0.322, 0.411, 0.319, stone)
      for (let j = 0; j < 15; j++)
        f.box(d * 3.432, 0.193 + j * 0.407, -0.106, j % 2 ? 0.472 : 0.679, 0.378, 0.159, stone)
    }
    f.box(0, 5.975, -0.217, 7.574, 0.192, 0.317, white)
    // Storefront lighting set underneath the porch.
    for (let j = -5; j <= 5; j++)
      g.cylinder(...f.p(j * 0.626, 2.803, -2.68), 0.048, 0.085, 0xffdd91, 6, 0.038, types.glow)
  } else if (id === 42379559) awning(g, f, 0, 2.531, 8.9, 0.966, 0x305686)
  else f.box(0, 2.917, -0.291, f.w - 0.29, 0.577, 0.52, 0xc3af8c)
}

function streetWall(g: Batch, b: Building) {
  const h = eaves.get(b.id)!
  const side =
    b.id === 42379547 ||
    b.id === 42378522 ||
    b.id === 42378521 ||
    b.id === 42378523 ||
    b.id === 42378524 ||
    b.id === 338224371
      ? b.p.length - 2
      : b.id === 42378438
        ? 2
        : b.id === 131018827
          ? 2
          : 0
  const f = wall(g, b, side)
  cornice(f, h, stone)
  if (b.id === 42378523) {
    ridge(g, -4277.781, 3733.018, 0.045, 12.154, 14.926, h, 4.267, brick, slate, 3.367)
    portico(g, f, 0, h, -0.161, 4.274, 5.584, 2.354, brick)
    for (const u of [-4.685, 0, 4.685]) {
      windowBay(g, f, u, 5.103, 1.46, 1.96, white, 2)
      windowBay(g, f, u, 1.719, 1.528, 2.2, white, 2)
    }
    f.box(0, 2.942, -1.346, 12.092, 0.218, 2.782, stone)
    for (let j = -2; j <= 2; j++) f.box(j * 2.8, 1.454, -2.656, 0.152, 2.96, 0.168, white)
    return
  }
  const n = Math.max(2, Math.round(f.w / 3.42))
  for (let i = 0; i < n; i++) {
    const u = f.w * ((i + 0.5) / n - 0.5)
    shop(g, f, u, f.w / n - 0.059, 2.391, i % 2 ? 0x473836 : iron)
    if (h > 5.17) windowBay(g, f, u, (h + 2.944) / 2, 1.253, Math.min(h - 3.95, 1.878), stone, 2)
  }
  if (b.id === 245212035) {
    const side = wall(g, b, 1)
    for (let i = -2; i <= 2; i++) windowBay(g, side, i * 3.32, 1.804, 1.783, 2.012, iron)
    cornice(side, h, white)
  } else awning(g, f, 0, 2.783, f.w - 0.228, 1.057, [iron, pine, 0x634139, 0x66272c][b.id % 4])
}
// Six-storey brick apartment and the smaller houses along the north edge
// of Main. These form the background to views of the clock from Queen.
function northMain(g: Batch, b: Building) {
  if (b.id === 42379552) {
    const f = wall(g, b, 1)
    ridge(g, -4247.773, 3813.264, 0.057 + halfPi, 17.177, 11.321, 6.347, 2.706, 0xe1dbc9, slate)
    for (const u of [-3.422, 0, 3.422])
      for (const y of [1.596, 4.844]) windowBay(g, f, u, y, 1.106, 1.459, white, 2, true)
    f.box(0, 2.787, -1.09, 10.881, 0.201, 2.241, stone)
    for (let j = -2; j <= 2; j++) f.box(j * 2.555, 1.404, -2.038, 0.157, 2.81, 0.175, white)
    return
  }
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i)
    if (f.w < 4) continue
    const n = Math.max(1, Math.round(f.w / 4.03))
    cornice(f, 16.175, stone)
    for (let j = 0; j < n; j++) {
      const u = f.w * ((j + 0.5) / n - 0.5)
      for (let k = 0; k < 6; k++) {
        const y = 1.537 + k * 2.684
        f.box(u, y, -0.08, 1.874, 1.249, 0.167, 0x374a51, types.smoked)
        f.box(u, y, -0.192, 0.064, 1.32, 0.067, stone)
        f.box(u, y - 0.651, -0.155, 1.986, 0.096, 0.211, stone)
        if (k && j % 3 === 1) {
          f.box(u, y - 1.297, -0.795, 3.171, 0.171, 1.696, white)
          f.box(u, y - 0.799, -1.502, 3.128, 0.839, 0.065, 0x505859, types.smoked)
          f.box(u, y - 0.356, -1.511, 3.177, 0.073, 0.113, silver)
          for (const s of sides)
            f.box(u + s * 1.517, y - 0.798, -0.778, 0.063, 0.862, 1.494, 0x505859, types.smoked)
        }
      }
    }
  }
  g.box(-4216.506, 17.555, 3810.83, 8.322, 2.746, 4.833, 0x947661, 0.078, types.brick)
}
function buildings(g: Batch, world: World) {
  goodfellas(g, world)
  for (const b of world.city.buildings) {
    const h = eaves.get(b.id)
    if (!h) continue
    const first = g.positions.length
    const x = b.p.reduce((n, p) => n + p[0], 0) / b.p.length,
      z = b.p.reduce((n, p) => n + p[1], 0) / b.p.length
    const clapboard = b.id === 42378435,
      main = b.id === 42378525 || [42379553, 42379554, 42379558, 42379559, 42379560].includes(b.id)
    const southern = [42416574, 42378511, 42416573].includes(b.id)
    const c = clapboard
      ? white
      : main
        ? b.id === 42379553
          ? 0xf1e6cf
          : b.id === 42379560
            ? 0xeaebdc
            : b.id === 42379558
              ? stone
              : 0xe9c993
        : southern
          ? brick
          : [0xb58f6a, 0x9b5947, 0xccb595, brick][b.id % 4]
    g.polygon(b, h, c, clapboard || main ? types.plaster : types.brick, -0.2, slate)
    world.obstacle({ ...b, height: Math.max(b.height, h) })
    if (clapboard) montreal(g, b)
    else if (b.id === 42378436) salon(g, b)
    else if (b.id === 42378439) eaton(g, b)
    else if (b.id === 42379552 || b.id === 42379556) northMain(g, b)
    else if (southern) southQueen(g, b)
    else if (main) mainShops(g, b)
    else streetWall(g, b)
    g.foundation(first, x, z)
  }
}

// A frosted glass canopy, supported by two white steel frames. The narrow
// return at its south edge folds back at an angle over the flower boxes.
function pavilion(g: Batch, world: World) {
  const x = -4276.301,
    z = 3780.453
  const start = g.positions.length
  const f = facade(g, x, z, 0.081)
  const p = f.p
  for (const s of sides) {
    const u = s * 3.244
    f.box(u, 2.763, -1.402, 0.462, 5.566, 0.514, white, types.panel)
    f.box(u, 0.288, -1.402, 0.541, 0.441, 0.588, silver)
    g.rod(p(u, 0.132, -1.496), p(u, 5.611, -4.751), 0.248, white, 4)
    f.box(u, 5.613, 0.088, 0.436, 0.542, 9.74, white)
    const [a, , b] = p(u, 0, -1.402)
    world.block(a, b, 0.533, 0.571, 5.738)
  }
  for (let i = 0; i <= 10; i++) {
    const u = i * 1.034 - 5.17
    f.box(u, 5.733, 0.056, 0.128, 0.224, 9.78, silver)
    g.rod(p(u, 5.816, -4.885), p(u, 3.983, -3.786), 0.046, silver, 5)
    if (!i) continue
    const l = u - 1.034
    const c = i % 3 ? 0xa5d4cd : 0x98c3c5
    g.quad(
      p(l, 5.874, -4.876),
      p(u, 5.874, -4.876),
      p(u, 5.874, 4.981),
      p(l, 5.874, 4.981),
      c,
      types.smoked,
      1.03,
      9.85,
    )
    g.quad(
      p(l, 5.826, -4.901),
      p(u, 5.826, -4.901),
      p(u, 3.969, -3.797),
      p(l, 3.969, -3.797),
      c,
      types.smoked,
      1.03,
      2.16,
    )
  }
  for (let i = 0; i <= 8; i++) f.box(0, 5.778, -4.868 + i * 1.221, 10.482, 0.133, 0.112, white)
  for (const v of [-4.881, 4.98]) {
    f.box(0, 5.766, v, 10.512, 0.38, 0.123, white)
    f.box(0, 5.981, v, 10.64, 0.086, 0.204, silver)
  }
  for (const s of sides) {
    f.box(s * 5.19, 5.727, 0.036, 0.157, 0.487, 9.937, white)
    g.rod(p(s * 5.18, 5.942, -4.926), p(s * 5.18, 3.909, -3.724), 0.116, white, 4)
  }
  f.box(0, 3.938, -3.761, 10.43, 0.105, 0.128, white)
  world.obstacle({ p: plans[1356238242], minHeight: 5.311, height: 6.029 })
  g.foundation(start, x, z)
  const base = g.positions.length
  const cx = -4285.96,
    cz = 3786.384
  clock(g, cx, cz)
  world.block(cx, cz, 0.692, 0.692, 5.313)
  const dial = facade(g, cx, cz, 0.876)
  dial.sign(197, 0, 5.024, -0.227, 1.203, 0.244)
  for (const s of sides) {
    g.rod(dial.p(s * 0.764, 4.8, 0), dial.p(0, 5.312, 0), 0.114, iron, 6)
    g.rod(dial.p(s * 0.514, 3.563, 0), dial.p(0, 3.191, 0), 0.086, iron, 5)
  }
  g.foundation(base, cx, cz)
  const panel = facade(g, -4285.12, 3788.019, halfPi + 0.008)
  panel.box(0, 1.394, 0, 1.338, 2.551, 0.139, 0x667582, types.panel)
  panel.box(0, 1.475, -0.096, 1.217, 1.627, 0.09, 0xf09720)
  panel.sign(197, 0, 2.422, -0.148, 1.235, 0.293)
  for (let i = 0; i < 8; i++)
    panel.box(-0.156, 1.893 - i * 0.098, -0.148, 0.811 - (i % 3) * 0.08, 0.024, 0.02, 0xa46526)
  panel.box(0, 0.233, 0, 1.516, 0.274, 0.391, stone)
}

function cenotaph(g: Batch, world: World) {
  const start = g.positions.length
  const x = -4212.55,
    z = 3771.92
  // Bronze tablets have pointed stone surrounds, with four angled buttresses.
  for (const [y, w, h, c] of [
    [0.32, 6.008, 0.639, stone],
    [0.713, 6.15, 0.122, 0x978c7f],
    [1.13, 4.31, 0.739, 0xddccae],
    [1.541, 3.641, 0.128, buff],
    [4.183, 2.121, 5.187, 0x945437],
    [6.855, 2.487, 0.198, stone],
    [7.027, 2.31, 0.148, 0xad9f8c],
    [7.166, 1.977, 0.115, stone],
  ])
    g.box(x, y, z, w, h, w, c, 0.082, w < 2.21 ? types.brick : types.limestone)
  const bronze = 0x596258
  for (let i = 0; i < 4; i++) {
    const f = facade(g, x, z, i * halfPi + 0.082)
    for (const s of sides) {
      for (const [bottom, h, w] of [
        [1.559, 0.764, 0.707],
        [2.626, 0.611, 0.54],
      ]) {
        f.box(s * 0.982, bottom + h / 2, -0.977, w, h, w, 0x9a543a, types.brick)
        const points = (y: number, d: number) => [
          f.p(s * 0.982 - d, y, -0.977 - d),
          f.p(s * 0.982 + d, y, -0.977 - d),
          f.p(s * 0.982 + d, y, -0.977 + d),
          f.p(s * 0.982 - d, y, -0.977 + d),
        ]
        const lo = points(bottom + h, w * 0.548),
          hi = points(bottom + h + 0.333, w * 0.269)
        for (let k = 0; k < 4; k++) g.quad(lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k], stone)
      }
    }
    f.box(0, 2.399, -1.082, 0.822, 0.946, 0.157, stone)
    f.box(0, 2.399, -1.174, 0.693, 0.819, 0.056, bronze)
    for (const [v, c, w] of [
      [-1.107, stone, 0.837],
      [-1.167, bronze, 0.754],
    ]) {
      f.box(0, 4.571, v, w, 2.39, 0.064, c)
      g.tri(
        f.p(-w / 2, 5.752, v - 0.034),
        f.p(w / 2, 5.752, v - 0.034),
        f.p(0, 5.752 + w * 0.58, v - 0.034),
        c,
      )
    }
    for (let j = 0; j < 14; j++)
      f.box(0, 5.38 - j * 0.114, -1.212, 0.528 - (j % 4) * 0.048, 0.026, 0.024, 0x737a6d)
  }
  const cross = facade(g, x, z, 1.642)
  cross.box(0, 7.727, 0, 0.149, 1.049, 0.154, bronze)
  cross.box(0, 7.974, 0, 0.788, 0.138, 0.155, bronze)
  for (let j = 0; j < 14; j++) {
    const point = (i: number) => cross.p(cos((i * tau) / 14) * 0.27, 7.974 + sin((i * tau) / 14) * 0.27, 0)
    g.rod(point(j), point(j + 1), 0.046, bronze, 5)
  }
  for (const d of sides)
    for (const s of sides) {
      const a = x + d * 2.548,
        b = z + s * 2.493
      g.cylinder(a, 0.758, b, 0.168, 0.373, iron, 8, 0.361)
      g.ball(a, 1.174, b, 0.376, 0.239, 0.379, 0xba223b, 6, 4)
    }
  g.foundation(start, x, z)
  world.block(x, z, 5.977, 5.977, 1.439)
  world.block(x, z, 2.553, 2.553, 8.271)
  flag(g, -4224.176, 3777.346, 10.58, 0.716)
  for (const s of sides) {
    const a = x + s * 3.159
    g.rod([a, 0.17, z - 2.858], [a, 0.826, z - 2.858], 0.042, iron, 5)
    g.rod([a, 0.17, z + 2.858], [a, 0.826, z + 2.858], 0.042, iron, 5)
    g.rod([a, 0.826, z + 2.858], [a, 0.826, z - 2.858], 0.042, iron, 5)
  }
}

function table(g: Batch, x: number, z: number, yaw: number, shade: boolean) {
  const start = g.positions.length
  g.cylinder(x, 0.129, z, 0.31, 0.061, silver, 9, 0.228)
  g.cylinder(x, 0.181, z, 0.056, 0.667, iron, 6)
  g.cylinder(x, 0.831, z, 0.48, 0.062, 0xa5a9a8, 14)
  for (const d of sides) {
    const f = facade(g, x, z, yaw + (d > 0 ? 0 : Math.PI))
    for (const s of sides) {
      g.rod(f.p(s * 0.18, 0.134, 0.542), f.p(s * 0.18, 0.603, 0.975), 0.018, iron, 4)
      g.rod(f.p(s * 0.18, 0.134, 0.996), f.p(s * 0.18, 0.579, 0.579), 0.018, iron, 4)
      g.rod(f.p(s * 0.18, 0.511, 0.926), f.p(s * 0.18, 1.065, 1.06), 0.019, iron, 4)
    }
    for (let j = 0; j < 4; j++) {
      f.box(0, 0.562, 0.643 + j * 0.083, 0.456, 0.021, 0.073, iron)
      f.box(0, 0.811 + j * 0.074, 0.997 + j * 0.019, 0.466, 0.055, 0.024, iron)
    }
  }
  if (shade) {
    g.cylinder(x, 0.884, z, 0.028, 2.207, 0x736558, 6)
    for (let i = 0; i < 8; i++) {
      const p = (k: number, h: number): V => [x + 1.72 * cos((k * tau) / 8), h, z + 1.72 * sin((k * tau) / 8)]
      g.tri(p(i, 2.573), p(i + 1, 2.573), [x, 3.059, z], i % 2 ? 0xf8b20b : 0xf4c244)
      g.quad(p(i, 2.573), p(i + 1, 2.573), p(i + 1, 2.409), p(i, 2.409), 0xf1a618)
      g.rod(p(i, 2.555), [x, 3.038, z], 0.016, 0x957544, 4)
    }
  }
  g.foundation(start, x, z)
}

function banner(g: Batch, x: number, z: number, n: number) {
  const a = facade(g, x, z, halfPi + 0.082)
  a.box(0, 3.194, 0, 0.141, 6.385, 0.151, white)
  a.box(0, 0.233, 0, 0.423, 0.276, 0.381, stone)
  a.box(0.56, 6.342, 0, 1.317, 0.057, 0.084, white)
  a.box(0.64, 5.384, 0, 0.937, 1.901, 0.064, [0x359898, 0xaba03b, 0x9f4e42, 0xb5445c][n % 4])
  a.box(0.64, 5.936, -0.041, 0.936, 0.778, 0.031, 0xe49917)
  for (const d of sides)
    g.rod(a.p(0.64, 5.357, -0.091), a.p(0.64 + d * 0.366, 4.948, -0.091), 0.045, 0xeadfba, 4)
  a.box(0.49, 3.725, 0, 0.993, 0.334, 0.547, white)
  for (let j = 0; j < 5; j++)
    g.ball(
      ...a.p(0.201 + j * 0.157, 3.963, 0.067 * sin(j)),
      0.167,
      0.119,
      0.174,
      j % 2 ? 0xd9482f : 0x638635,
      5,
      3,
    )
}
function plaza(g: Batch, world: World) {
  g.polygon({ p: plans[443393766] }, 0.089, 0xb38877, types.pavers)
  // The shared street passes between the north patio and the tables. Preserve
  // the mapped curve and a clear corridor through to Church Street.
  const centre: Point[] = [
    [-4290.4, 3791.95],
    [-4234.5, 3785.46],
    [-4223.5, 3783],
    [-4212.5, 3781],
    [-4203.68, 3779.96],
  ]
  g.path(centre, 6.717, 0.105, 0x807d77, types.pavers)
  g.path(centre, 5.976, 0.116, 0x807974, types.road)
  g.path(
    [
      [-4290.446, 3771.249],
      [-4258.83, 3768.112],
      [-4204.513, 3765.368],
    ],
    3.082,
    0.073,
    0xb08c7c,
    types.pavers,
  )
  g.path(
    [
      [-4288.644, 3797.958],
      [-4257.905, 3796.07],
      [-4237.012, 3794.203],
    ],
    4.317,
    0.068,
    0xab8978,
    types.pavers,
  )
  for (const [x, z, d] of [
    [-4270.84, 3781.38, 22.639],
    [-4254.48, 3778.409, 16.4],
    [-4237.209, 3777.082, 16.923],
    [-4220.127, 3772.058, 11.683],
  ]) {
    g.ground(x, z, 0.224, d, 0.112, 0x817b73, types.paving, 0.086)
  }
  // Painted corner and concentric paving circles visible in the 2022 photo.
  g.ground(-4269.47, 3776.54, 4.01, 10.633, 0.122, 0xb75058, types.pavers, 0.082)
  for (const [x, z, r] of [
    [-4269.22, 3778.046, 1.089],
    [-4269.87, 3774.584, 0.872],
    [-4261.891, 3783.769, 1.216],
    [-4247.2, 3779.7, 1.183],
  ]) {
    const point = (i: number, a: number): V => [
      x + a * cos((i * tau) / 30),
      0.136,
      z + a * sin((i * tau) / 30),
    ]
    for (let j = 0; j < 30; j++)
      g.quad(
        point(j, r),
        point(j + 1, r),
        point(j + 1, r + 0.137),
        point(j, r + 0.137),
        x < -4268 ? 0xf8c036 : stone,
      )
  }
  pavilion(g, world)
  cenotaph(g, world)
  for (const [x, z, a] of [
    [-4278, 3783.366, 1.341],
    [-4274.776, 3783.385, -0.678],
    [-4261.891, 3783.769, 0.781],
    [-4257.09, 3778.56, 1.314],
    [-4252.16, 3776.47, 0.442],
    [-4247.2, 3779.7, 1.012],
    [-4234.273, 3777.863, 0.522],
    [-4222.157, 3770.497, 0.479],
    [-4218.68, 3769.403, -0.524],
  ]) {
    table(g, x, z, a, x > -4224 && x < -4220)
  }
  for (const [i, [x, z]] of (
    [
      [-4281.45, 3786.987],
      [-4260.24, 3785.103],
      [-4246.583, 3783.636],
      [-4231.139, 3780.947],
      [-4221.67, 3778.402],
      [-4207.55, 3775.388],
    ] as Point[]
  ).entries())
    banner(g, x, z, i)
  for (let i = 0; i < 7; i++) {
    const x = -4261.84 + i * 7.259,
      z = 3773.357 - i * 0.522
    const start = g.positions.length
    tree(g, x, z, i % 2 ? 4.035 : 4.34, 118 + i, false, false)
    if (i < 6) {
      const a = (j: number): V => [x + j * 0.5185, 3.711 - sin((j * Math.PI) / 14) * 0.538, z - j * 0.03729]
      for (let j = 0; j < 14; j++) {
        g.rod(a(j), a(j + 1), 0.011, iron, 4, 0.011, false)
        g.cylinder(...a(j), 0.049, 0.102, 0xffd49b, 5, 0.027, types.glow)
      }
    }
    g.cylinder(x, 0.103, z, 0.574, 0.066, iron, 10)
    for (let j = 0; j < 9; j++) {
      const p = (r: number, h: number): V => [x + cos((j * tau) / 9) * r, h, z + sin((j * tau) / 9) * r]
      g.rod(p(0.301, 0.133), p(0.546, 1.929), 0.026, silver, 4)
    }
    g.foundation(start, x, z)
    if (i % 2 === 0) bench(g, x + 1.938, z - 0.261, Math.PI + 0.081)
  }
  for (const [x, z] of [
    [-4280.187, 3776.813],
    [-4206.27, 3775.25],
  ])
    for (let j = 0; j < 4; j++) {
      const a = x + j * 0.497
      for (const d of sides) g.rod([a, 0.113, z + d * 0.331], [a, 0.937, z + d * 0.331], 0.031, silver, 5)
      g.rod([a, 0.937, z - 0.331], [a, 0.937, z + 0.331], 0.031, silver, 5)
    }
  planter(g, -4276.371, 3776.283, 3.935, 0.947, 317)
  for (const [x, z] of [
    [-4257.916, 3773.274],
    [-4257.022, 3773.186],
    [-4206.18, 3771.48],
  ]) {
    g.cylinder(x, 0.127, z, 0.286, 1.094, iron, 8, 0.34)
    g.cylinder(x, 1.189, z, 0.349, 0.179, 0x364856, 8, 0.31)
    g.cylinder(x, 1.368, z, 0.31, 0.082, iron, 8, 0.122)
  }
}

function junction(g: Batch) {
  // Signal and crossing centres follow OSM 416023462, 4297.67/3792.69.
  // Pearl is west of Queen, the continuation to the east is Main Street.
  const yaw = 0.078
  // Mask through-lane markings in the middle of the old four-way crossing.
  g.ground(-4297.618, 3792.615, 14.179, 16.537, 0.107, 0x767877, types.road, yaw)
  g.ground(-4308.267, 3786.713, 4.986, 5.711, 0.07, stone, types.concrete, 0.076)
  g.ground(-4308.137, 3801.274, 4.372, 4.531, 0.067, stone, types.concrete, 0.082)
  g.ground(-4287.515, 3798.542, 4.396, 4.704, 0.061, stone, types.concrete, 0.082)
  g.ground(-4324.018, 3713.461, 24.71, 6.55, 0.052, 0x9a9892, types.road, 0.074)
  g.path(
    [
      [-4290.763, 3770.622],
      [-4288.985, 3788.76],
    ],
    3.715,
    0.053,
    0xb28273,
    types.pavers,
  )
  for (const [x, z] of [
    [-4307.143, 3787.231],
    [-4290.931, 3799.855],
    [-4311.597, 3717.941],
  ]) {
    g.ground(x, z, 0.505, 0.809, 0.116, iron, types.concrete, yaw)
    for (let k = -3; k <= 3; k++)
      g.ground(x, z + 0.099 * k, 0.487, 0.032, 0.127, 0x757670, types.concrete, yaw)
  }
  for (const [x, z, a, label] of [
    [-4289.128, 3800.527, yaw, 186],
    [-4306.52, 3783.774, yaw + Math.PI, 187],
    [-4305.09, 3800.27, yaw - halfPi, 185],
    [-4289.38, 3783.351, yaw + halfPi, 185],
  ])
    signal(g, x, z, a, label, label === 185)
  for (const [x, z, a, w] of [
    [-4298.46, 3781.72, yaw, 13.145],
    [-4297.13, 3800.48, yaw + Math.PI, 13.145],
    [-4306.47, 3793.72, yaw + halfPi, 9.721],
    [-4290.54, 3791.85, yaw - halfPi, 10.651],
  ]) {
    for (const s of sides)
      g.ground(x + sin(a) * s * 1.448, z + cos(a) * s * 1.448, w, 0.182, 0.139, white, types.lines, a)
    g.ground(x - sin(a) * 3.075, z - cos(a) * 3.075, w * 0.499, 0.414, 0.139, white, types.lines, a)
  }
  const east: Point[] = [
    [-4305.3, 3558.75],
    [-4302.28, 3658.781],
    [-4291.063, 3781.827],
  ]
  const west: Point[] = [
    [-4315.233, 3668.46],
    [-4311.52, 3711.57],
    [-4307, 3788.5],
  ]
  g.path(
    [
      [-4306.5, 3801],
      [-4297, 3922],
    ],
    3.64,
    0.064,
    stone,
    types.concrete,
  )
  g.path(
    [
      [-4290.11, 3800],
      [-4285.496, 3853.533],
    ],
    4.271,
    0.067,
    stone,
    types.concrete,
  )
  g.path(
    [
      [-4305.875, 3788.418],
      [-4342.48, 3791.152],
    ],
    5.092,
    0.06,
    stone,
    types.concrete,
  )
  g.path(
    [
      [-4307.464, 3789.473],
      [-4341.14, 3792.214],
    ],
    0.318,
    0.092,
    0xa56958,
    types.pavers,
  )
  g.path(west, 5.194, 0.058, stone, types.concrete)
  g.path(east, 3.293, 0.059, stone, types.concrete)
  g.path(
    [
      [-4306.832, 3780.48],
      [-4316.696, 3668.569],
    ],
    0.451,
    0.084,
    0x9f6d58,
    types.pavers,
  )
  // Laneway running past the south dormers of the former confectionery.
  g.path(
    [
      [-4312.833, 3713.347],
      [-4343.471, 3715.474],
    ],
    4.123,
    0.066,
    0x88847e,
    types.road,
  )
  for (let i = 0; i < 22; i++) {
    const z = 3667 + i * 5.181
    g.ground(-4316.73 + (z - 3667) * 0.087, z, 5.151, 0.184, 0.078, 0xaa7159, types.pavers, 0.081)
  }
  for (const [x, z] of [
    [-4308.764, 3778.526],
    [-4310.174, 3749.064],
    [-4311.844, 3729.724],
    [-4314.276, 3700.132],
    [-4292.29, 3755.376],
    [-4293.663, 3736.05],
    [-4301.838, 3634.934],
    [-4306.341, 3572.173],
    [-4308.191, 3553.429],
  ]) {
    lamp(g, x, z, 5.457)
    const a = facade(g, x, z, -1.481)
    for (const d of sides) {
      a.box(0.528 * d, 4.383, 0, 0.818, 1.488, 0.048, 0x722132)
      a.box(0.528 * d, 5.206, 0, 1.093, 0.057, 0.067, iron)
      a.box(0.528 * d, 4.731, -0.034, 0.523, 0.247, 0.041, stone)
    }
  }
  // Street furniture along Pearl and Queen, including the red hydrant and
  // the mapped phone booth immediately north of the Village Square clock.
  planter(g, -4312.367, 3717.896, 1.122, 1.42, 38)
  planter(g, -4312.117, 3724.36, 1.044, 1.594, 51)
  planter(g, -4323.042, 3716.634, 1.846, 0.593, 63)
  planter(g, -4288.017, 3773.765, 1.096, 1.477, 161)
  bench(g, -4308.296, 3780.55, -1.501)
  bench(g, -4285.442, 3818.23, 1.659)
  const booth = facade(g, -4287.83, 3798.04, 1.669)
  booth.box(0, 1.11, 0, 0.997, 2.199, 0.863, silver)
  booth.box(0, 1.317, -0.415, 0.792, 1.618, 0.141, 0x5e7e92, types.smoked)
  booth.box(0, 2.219, 0, 1.012, 0.293, 0.966, 0x3364a0)
  g.cylinder(-4318.8, 0.077, 3790.196, 0.152, 0.832, 0xbb3729, 8)
  g.cylinder(-4318.8, 0.883, 3790.196, 0.184, 0.171, white, 8, 0.077)
  // Overhead services along the north side of Main.
  let last: Point | undefined
  for (const [x, z] of [
    [-4286.785, 3796.655],
    [-4257.731, 3793.898],
    [-4230.816, 3790.442],
    [-4204.944, 3785.935],
  ]) {
    g.cylinder(x, 0.079, z, 0.176, 12.785, 0xa8a69b, 8, 0.088)
    if (last) {
      const [px, pz] = last
      for (let j = 0; j < 4; j++) {
        const h = 9.41 + j * 1.067,
          mid: V = [(px + x) / 2, h - 0.541, (pz + z) / 2]
        g.rod([px, h, pz], mid, 0.021, iron, 4, 0.021, false)
        g.rod(mid, [x, h, z], 0.021, iron, 4, 0.021, false)
      }
    }
    last = [x, z]
  }
  for (const [x, z, h] of [
    [-4283.5, 3736.665, 6.47],
    [-4286.273, 3726.863, 8.646],
    [-4260.64, 3741.965, 7.864],
    [-4254.139, 3796.445, 5.442],
    [-4239.424, 3797.45, 7.44],
    [-4223.877, 3794.364, 6.25],
    [-4208.671, 3791.869, 7.611],
    [-4187.373, 3764.9, 7.542],
    [-4184.231, 3788.018, 8.53],
    [-4324.274, 3802.785, 5.734],
    [-4333.423, 3790.744, 4.886],
  ]) {
    const start = g.positions.length
    tree(g, x, z, h, Math.round(z * 5), false, false)
    g.foundation(start, x, z)
  }
}
export function streetsville(g: Batch, world: World) {
  buildings(g, world)
  plaza(g, world)
  junction(g)
}
