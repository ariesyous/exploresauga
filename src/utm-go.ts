// Erindale GO station and its elevated transfer corridor. Axes, bay positions
// and the parkade outline follow OSM. Heights are measured against the NRCan
// DSM and DTM. Brick, glazing, track furniture and the luggage sculpture use
// Milan Suvajac's September 2025 Commons photo series (see region-photos.txt).
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { windowWall, swing, pane } from './mall-glass.ts'
import { bench, tree } from './props.ts'
import { bus } from './terminal.ts'
import { elevation } from './terrain.ts'
import survey from './utm-survey.json' with { type: 'json' }
import type { Point, World, Road } from './world.ts'

export const erindaleBuildings = new Set([
  149684496, 474721417, 607500693, 607500703, 607758306, 607758308, 149676677,
])
const axis = -Math.atan(0.475),
  s = Math.sin(axis),
  c = Math.cos(axis)
const quarter = Math.PI / 2,
  sides = [-1, 1]
const point = (u: number, v: number): Point => [-3097.5 + c * u + s * v, c * v - s * u]
const face = (g: Batch, u: number, v: number, angle = 0) => facade(g, ...point(u, v), axis + angle)
const warm = 0xebe8dd,
  pale = 0xd6d4ca,
  white = 0xf1f1ed,
  steel = 0x9ca5a7,
  dark = 0x40474c,
  black = 0x252b31,
  teal = 0x456470,
  concrete = 0xb5b1a8,
  brown = 0x674a48,
  grey = 0x747778,
  green = 0x119357,
  bronze = 0x262826
const polygon = (l: number, r: number, a: number, b: number) => [
  point(l, a),
  point(l, b),
  point(r, b),
  point(r, a),
]
function block(world: World, l: number, r: number, a: number, b: number, height: number, minHeight?: number) {
  world.obstacle({ p: polygon(l, r, a, b), height, minHeight })
}
function foundation(g: Batch, first: number, u: number, v: number, glass?: Batch, clear = 0) {
  g.foundation(first, ...point(u, v))
  glass?.foundation(clear, ...point(u, v))
}
function nameplate(f: ReturnType<typeof face>, u: number, y: number, v: number, w: number) {
  f.box(u, y, v, w, 0.213 * w, 0.243, white)
  f.sign(322, u - 0.318 * w, y, v - 0.151, 0.281 * w, 0.165 * w)
  f.sign(417, u + 0.151 * w, y, v - 0.151, 0.581 * w, 0.172 * w)
}
function hipped(g: Batch, u: number, v: number, w: number, d: number, h: number, ridge: number, col: number) {
  const { p } = face(g, u, v)
  const corners = [p(-w / 2, h, -d / 2), p(w / 2, h, -d / 2), p(w / 2, h, d / 2), p(-w / 2, h, d / 2)]
  for (let i = 0; i < 4; i++) {
    g.tri(corners[i], corners[(i + 1) % 4], p(0, h + ridge, 0), col)
    g.rod(corners[i], p(0, h + ridge, 0), 0.056, steel, 4)
  }
}
function lotLight(g: Batch, u: number, v: number, high: number) {
  const [x, z] = point(u, v)
  g.cylinder(x, 0, z, 0.265, 0.717, concrete)
  g.cylinder(x, 0.716, z, 0.088, high - 0.714, dark, 7, 0.054)
  const f = face(g, u, v)
  for (const i of sides) {
    f.box(i * 0.533, high, 0, 1.077, 0.105, 0.254, dark)
    f.box(i * 0.712, high - 0.105, 0, 0.722, 0.098, 0.382, black)
    f.box(i * 0.71, high - 0.165, 0, 0.664, 0.033, 0.343, 0xf7efe1, types.glow)
  }
}

function ticketOffice(g: Batch, world: World, glass?: Batch) {
  const start = g.positions.length,
    clear = glass?.positions.length ?? 0
  const { box } = face(g, 0, 0)
  block(world, 29.63, 46.08, -14.641, 20.978, 5.68)
  box(37.84, 0.096, 3.24, 16.37, 0.382, 35.744, pale, types.concrete)
  box(37.838, 2.816, 3.233, 13.45, 5.062, 32.388, 0x52616a, types.window)
  box(37.887, 5.356, 3.266, 17.446, 0.571, 36.993, steel, types.panel)
  box(37.887, 5.667, 3.266, 17.578, 0.083, 37.096, white)
  box(41.34, 5.978, -1.197, 4.895, 1.114, 13.245, grey, types.panel)
  const f = face(g, 37.87, 21.015, Math.PI)
  windowWall(g, glass, f, 0, 0.169, 5.067, 0, 16.57, 12, dark, 0x7f9eaa)
  f.box(0, 2.521, 0.107, 16.679, 0.184, 0.289, dark)
  f.box(-1.549, 3.552, -0.846, 13.381, 0.512, 1.787, 0x484f52)
  for (let i = -1; i <= 1; i++) {
    f.box(-1.491 + i * 4.22, 3.259, -1.128, 0.976, 0.084, 0.243, 0xfff3cf, types.glow)
  }
  f.box(5.881, 2.741, -0.449, 4.764, 5.712, 1.334, 0xc2b8a9, types.panel)
  f.sign(417, 3.309, 3.954, -1.948, 5.347, 0.676)
  f.sign(322, -0.689, 3.962, -1.914, 0.515, 0.521)
  swing(g, glass, f, -4.448, -0.239, 2, 1.177, 2.664)
  f.sign(357, -4.44, 2.957, -0.388, 2.271, 0.281)
  f.sign(319, -6.358, 1.739, -0.254, 0.586, 0.534)
  f.box(-1.21, 1.454, -0.529, 1.067, 2.889, 0.636, 0x626768)
  f.box(-1.21, 1.428, -0.913, 0.739, 1.147, 0.216, green)
  f.sign(363, -1.216, 2.821, -0.973, 1.065, 0.322)
  const west = face(g, 29.554, 3.053, quarter)
  windowWall(g, glass, west, 0, 0.242, 5.148, 0, 35.41, 24, black, 0x718e97)
  west.box(0, 3.388, -0.056, 35.529, 0.174, 0.188, dark)
  west.box(0, 3.696, -1.593, 35.848, 0.412, 3.527, 0x4b4e50)
  for (let j = -4; j <= 4; j++) {
    const t = j * 4.295
    west.box(t, 1.797, -2.812, 0.184, 3.496, 0.184, steel)
    west.box(t, 0.396, -2.812, 0.514, 0.861, 0.524, concrete)
    west.box(t, 3.433, -1.391, 0.149, 0.203, 3.317, pale)
  }
  const south = face(g, 37.51, -14.81)
  windowWall(g, glass, south, 0, 0.212, 5.142, 0, 15.737, 10, dark)
  swing(g, glass, south, -3.021, -0.128, 2, 1.091, 2.584)
  nameplate(south, -3.026, 3.266, -0.28, 3.703)
  // Covered connection to bus bays and the western station forecourt.
  box(47.115, 3.311, 30.76, 57.557, 0.246, 4.148, grey)
  box(47.115, 3.49, 30.76, 57.616, 0.155, 4.214, dark)
  for (const end of sides) {
    for (let i = 0; i < 11; i++) {
      const u = 18.784 + i * 5.659,
        v = 30.76 + end * 1.778
      if (u > 38 && u < 48) continue
      box(u, 0.301, v, 0.527, 0.711, 0.519, concrete)
      box(u, 1.836, v, 0.165, 2.893, 0.164, steel)
      if (end === 1) box(u, 3.121, 30.76, 0.198, 0.135, 3.928, steel)
    }
  }
  block(world, 18.44, 75.99, 28.686, 32.832, 3.67, 3.059)
  // An open-air concourse leads to the brown-roofed second entrance.
  foundation(g, start, 37, 10, glass, clear)
  const kiosk = g.positions.length,
    kioskGlass = glass?.positions.length ?? 0
  const p = face(g, 21.531, 98.106, Math.PI)
  p.box(0, 0.141, 0, 9.698, 0.389, 9.146, pale)
  p.box(0, 1.506, 0.526, 7.019, 3.126, 6.056, teal, types.window)
  for (const side of sides) {
    for (const end of sides)
      g.cylinder(...p.p(side * 4.591, 0, end * 4.118), 0.342, 3.495, 0xc6c6bb, 8, 0.342, types.concrete)
    const st = face(g, 21.531, 98.106 + side * 3.419, side === 1 ? Math.PI : 0)
    windowWall(g, glass, st, 0, 0.212, 3.158, 0.008, 7.076, 5, black)
    swing(g, glass, st, -0.89, -0.212, 2, 1.011, 2.439)
    nameplate(st, 0.66, 3.311, -1.202, 3.18)
  }
  p.box(0, 3.264, 0, 10.181, 0.673, 9.197, brown, types.panel)
  hipped(g, 21.531, 98.106, 9.886, 8.999, 3.541, 1.196, 0x6e6060)
  block(world, 16.898, 26.203, 93.67, 102.396, 4.696)
  foundation(g, kiosk, 21.531, 98.106, glass, kioskGlass)
}

function messenger(g: Batch, world: World) {
  // Ernest Daetwyler's The Messenger Project faces the ticket office.
  // Limestone travel trunks, cast-metal fastenings and perched bird, 2014.
  const u = 24.312,
    v = -30.116
  const first = g.positions.length,
    [x, z] = point(u, v)
  const { p, box } = face(g, u, v)
  g.cylinder(x, 0.02, z, 2.067, 0.396, 0xbdb8ad, 21)
  const cases = [
    [0.745, 0.849, 0.51, 0.457, 0x8d7963, 0],
    [0.867, 1.036, 0.68, 0.546, 0xaf9980, 0.031],
    [0.828, 0.767, 0.622, 0.731, 0xd0c5af, 0.044],
    [0.654, 0.607, 0.463, 0.635, 0xb0a69b, -0.013],
    [0.783, 0.667, 0.392, 0.574, 0xb2afa5, -0.054],
    [0.578, 0.515, 0.498, 0.524, 0xc4b7a7, 0.019],
  ]
  let h = 0.392
  for (const [w, d, t, lip, col, theta] of cases) {
    const f = face(g, u, v, theta)
    f.box(0, h + t / 2, 0, w, t, d, col)
    f.box(0, h + t * lip, 0, w + 0.047, 0.032, d + 0.049, 0x948c81)
    for (const i of sides) {
      f.box(i * w * 0.301, h + t * lip, d * 0.505, 0.058, 0.082, 0.043, bronze)
      f.box(w * 0.508, h + t * lip, i * d * 0.283, 0.038, 0.064, 0.047, bronze)
    }
    if (h > 1)
      g.rod(f.p(-0.115, h + t * 0.441, d * 0.56), f.p(0.115, h + t * 0.441, d * 0.56), 0.025, bronze, 5)
    h += t
  }
  box(-1.089, 0.575, -0.861, 0.741, 0.365, 0.539, 0xa4937e)
  box(0.351, 0.504, 1.109, 0.547, 0.227, 0.43, 0xa79d8e)
  box(-0.954, 0.42, 0.938, 0.579, 0.032, 0.412, 0x817e73)
  g.ball(...p(0, h + 0.153, 0), 0.212, 0.227, 0.211, 0xc3bcab, 9, 5)
  g.cylinder(x, h + 0.281, z, 0.413, 0.057, bronze, 11)
  for (let i = 0; i < 8; i++) {
    const q = i * Math.PI * 0.25
    const [dx, dz] = [Math.sin(q), Math.cos(q)]
    g.rod(p(dx * 0.135, h + 0.268, dz * 0.127), p(dx * 0.57, h + 0.414, dz * 0.57), 0.026, bronze, 4)
  }
  h += 0.312
  for (const i of sides) g.rod(p(i * 0.084, h, 0), p(i * 0.083, h + 0.313, 0.041), 0.027, bronze, 5)
  g.ball(...p(0, h + 0.544, 0.014), 0.207, 0.414, 0.248, 0x292a29, 11, 6)
  g.ball(...p(0.027, h + 0.919, 0.055), 0.173, 0.163, 0.168, 0x252627, 10, 6)
  g.rod(p(0.117, h + 0.944, 0.17), p(0.252, h + 0.89, 0.338), 0.083, bronze, 6, 0.009)
  for (const i of sides) {
    g.ball(...p(i * 0.164, h + 0.54, -0.036), 0.107, 0.341, 0.218, 0x1c2020, 9, 5)
    g.ball(...p(i * 0.112 + 0.055, h + 0.955, 0.158), 0.024, 0.026, 0.017, 0x111214, 5, 3)
  }
  g.tri(p(-0.126, h + 0.343, -0.124), p(0.123, h + 0.325, -0.126), p(0, h + 0.088, -0.578), bronze)
  foundation(g, first, u, v)
  block(world, u - 0.481, u + 0.481, v - 0.493, v + 0.49, h + 1.123)
}

function garage(g: Batch, world: World, glass: Batch | undefined, draw: boolean) {
  const hull: Point[] = [
    point(109.09, 21.5),
    point(64.1, 20.7),
    point(63.8, 23.9),
    point(46.06, 23.9),
    point(45.97, -95.39),
    point(60.1, -95.1),
    point(93.3, -110.7),
    point(109.18, -110.98),
  ]
  world.obstacle({ p: hull, height: 21.711 })
  block(world, 46, 64, 12, 23.933, 25.43)
  if (!draw) return
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const { box } = face(g, 0, 0)
  const brick = 0x976a61,
    accent = 0xb88c7e,
    pitch = 3.551
  for (let j = 0; j <= 6; j++) {
    const y = 0.066 + pitch * j
    g.polygon({ p: hull }, y, 0xb1aca4, types.concrete, y - 0.297, 0x878b8b)
    if (j === 6) continue
    for (const a of [46.3, 108.78]) {
      const f = face(g, a, -36.67, a < 50 ? quarter : -quarter)
      for (let i = -5; i <= 5; i++) {
        const u = i * 8.757
        f.box(u, y + 1.042, 0, 8.796, 2.249, 0.583, brick, types.brick)
        f.box(u, y + 2.122, -0.327, 8.838, 0.172, 0.172, accent)
        f.box(u, y + 2.685, 0.312, 8.72, 1.182, 0.283, 0x202832)
        f.box(u - 4.31, y + 2.702, 0.029, 0.511, 1.088, 0.461, brick)
        for (let k = -1; k <= 1; k++) f.box(u + k * 2.131, y + 2.735, -0.185, 0.109, 1.188, 0.131, steel)
      }
      f.box(0, y + 3.331, 0.077, 97.025, 0.445, 0.783, 0xa7796d, types.brick)
    }
    for (let i = 0; i < 6; i++) {
      const u = 70.573 + i * 6.864
      box(u, y + 1.521, 20.957, 6.559, 3.067, 0.161, 0x2a323b)
      box(u, y + 0.381, 21.265, 6.758, 0.773, 0.423, 0x878a8a)
      box(u, y + 1.661, 21.51, 0.361, 3.432, 0.351, pale)
      box(u, y + 3.347, 21.374, 6.793, 0.291, 0.589, steel)
    }
  }
  for (let j = -5; j <= 5; j++)
    for (const u of [46.27, 62.421, 78.6, 94.678, 108.76])
      box(u, 10.78, -36.85 + j * 9.608, 0.494, 21.58, 0.689, 0x93928c)
  // Lift lobbies face the parking lot through six panels of neutral glass.
  for (const v of [18.038, -89.972]) {
    const north = v > 0,
      hi = north ? 25.18 : 23.201
    box(54.95, hi / 2, v, 17.842, hi, 11.485, 0x7a8288, types.panel)
    box(54.92, hi + 0.118, v, 18.644, 0.339, 12.356, pale)
    for (const [u, t, a, w] of [
      [54.95, v + (north ? 5.85 : -5.83), north ? Math.PI : 0, 17.951],
      [45.918, v, quarter, 11.769],
    ]) {
      const side = face(g, u, t, a)
      side.box(0, hi / 2, -0.036, w, hi, 0.23, teal, types.window)
      windowWall(g, glass, side, 0, 0.06, hi, -0.363, w, Math.round(w / 1.621), steel, 0x698a96)
      for (let j = 1; j <= 6; j++) side.box(0, j * pitch, -0.418, w + 0.091, 0.168, 0.214, pale)
      side.sign(322, 0, hi - 5.211, -0.647, north ? 5.851 : 4.661, 2.672)
      side.box(0, hi - 0.174, -0.438, w + 1.217, 0.418, 0.942, white)
    }
  }
  for (let i = 0; i < 28; i++)
    for (const u of [56, 68, 85, 98]) box(u, 21.405, -80 + i * 3.174, 5.433, 0.032, 0.097, pale)
  for (const v of [-84, -42, 4]) {
    for (const u of [49, 104]) {
      box(u, 23.747, v, 0.092, 4.714, 0.095, steel)
      box(u, 26.108, v, 1.144, 0.12, 0.285, steel)
    }
  }
  // The textured north facade and perforated aluminium veil stop short
  // of the exit throat where the service road leaves the parkade.
  const f = face(g, 85.461, 21.647, Math.PI)
  const net = (a: number, b: number, y: number, v: number) => {
    g.quad(
      f.p(a, y, -0.214),
      f.p(b, y, -0.214),
      f.p(b, v, -0.214),
      f.p(a, v, -0.214),
      0x8a9096,
      types.fence,
      b - a,
      v - y,
    )
  }
  net(-23.442, 19.844, 3.557, 21.476)
  f.sign(365, 8.087, 3.618, -0.587, 6.41, 0.794)
  f.sign(352, 14.071, 3.611, -0.585, 1.386, 1.21)
  foundation(g, first, 75, -26, glass, clear)
}

function connection(g: Batch, world: World, glass?: Batch) {
  const start = g.positions.length,
    clear = glass?.positions.length ?? 0
  const h = 154.726 - 150 - elevation(...point(31, 15)),
    m = 158.831 - 150 - elevation(...point(31, 15))
  const { p, box } = face(g, 0, 0)
  // The enclosed transfer truss runs to the north corner of the garage
  // over the station and three tracks' island. It is above head height.
  box(23.86, h - 0.094, 19.073, 47.351, 0.433, 5.161, 0x727779)
  box(23.871, m, 19.066, 47.106, 0.265, 5.578, pale)
  block(world, 0.017, 47.48, 16.286, 21.875, m + 0.25, h - 0.447)
  for (const s of sides) {
    const v = 19.072 + s * 2.351
    pane(glass, [p(0.15, h, v), p(47.47, h, v), p(47.47, m, v), p(0.15, m, v)], 0x81a7b1)
    for (const y of [h + 0.104, h + 0.941, m - 0.163]) box(23.761, y, v, 47.723, 0.15, 0.208, 0x72838c)
    for (let j = 0; j < 14; j++) {
      const a = 0.174 + 3.374 * j,
        b = a + 3.374
      box(a, (h + m) / 2, v, 0.121, m - h, 0.183, steel)
      box(b, (h + m) / 2, v, 0.121, m - h, 0.183, steel)
      g.rod(p(a, j % 2 ? h : m, v), p(b, j % 2 ? m : h, v), 0.129, 0x64747b, 5)
      if (s === 1) box(a, m - 0.315, 19.099, 0.115, 0.203, 4.582, steel)
    }
  }
  // Glass lift shaft on the island. The stair flight descends south.
  box(0, 6.218, 24.986, 4.32, 12.381, 12.065, 0x485e68, types.window)
  box(0, 12.536, 24.986, 4.581, 0.261, 12.419, pale)
  block(world, -2.255, 2.255, 18.788, 31.14, 12.626)
  for (const side of sides) {
    const f = face(g, 0, 24.986 + side * 6.066, side > 0 ? Math.PI : 0)
    windowWall(g, glass, f, 0, 0.679, 12.394, -0.087, 4.378, 3, pale, 0x799ba3)
    for (let j = 1; j < 7; j++) f.box(0, j * 1.79, -0.131, 4.49, 0.083, 0.104, steel)
    const a = face(g, -2.227 * side, 24.986, quarter * side)
    windowWall(g, glass, a, 0, 0.512, 12.32, -0.011, 12.089, 7, pale)
    if (side < 0) swing(g, glass, f, 0, -0.273, 2, 0.919, 2.669)
  }
  // The long white stair enclosure gives the station its profile when
  // approaching from the bus terminal. Panels sit between raked stringers.
  for (const [a, b] of [[16.627, -3.987]]) {
    const line = (j: number) => a + ((b - a) * j) / 9
    for (let j = 0; j < 9; j++) {
      const t = line(j),
        v = line(j + 1),
        upper = h - (h - 0.44) * (j / 9),
        lower = h - (h - 0.44) * ((j + 1) / 9)
      const q = (u: number, y: number, e: boolean) => p(u, (e ? lower : upper) + y, e ? v : t)
      g.quad(
        q(-1.887, 3.472, false),
        q(1.887, 3.472, false),
        q(1.887, 3.472, true),
        q(-1.887, 3.472, true),
        white,
      )
      g.quad(
        q(-1.641, -0.18, false),
        q(1.641, -0.18, false),
        q(1.641, -0.18, true),
        q(-1.641, -0.18, true),
        concrete,
      )
      for (const s of sides) {
        const x = s * 1.609
        pane(glass, [q(x, 0, false), q(x, 3.499, false), q(x, 3.499, true), q(x, 0, true)], 0x8ba6ab)
        g.rod(q(x, 0, false), q(x, 3.466, false), 0.096, white, 4)
        g.rod(q(x, 0, false), q(x, 0, true), 0.222, steel, 4)
        g.rod(q(x, 3.316, false), q(x, 3.316, true), 0.186, white, 4)
        g.rod(q(x, 1.116, false), q(x, 1.116, true), 0.053, pale, 4)
      }
      for (let k = 0; k < 4; k++)
        box(0, upper + ((lower - upper) * k) / 4, t + ((v - t) * k) / 4, 3.146, 0.161, 0.453, concrete)
    }
    block(world, -1.741, 1.741, Math.min(a, b), Math.max(a, b), h + 3.552)
  }
  // The 1 m surface shows a level shelter north of the lift lobby.
  box(0, 3.394, 37.171, 4.216, 0.309, 13.247, 0x66625c)
  box(0, 3.242, 37.171, 4.357, 0.11, 13.487, pale)
  for (const s of sides) {
    const f = face(g, s * 1.778, 37.171, -s * quarter)
    windowWall(g, glass, f, 0, 0.49, 3.156, 0, 12.993, 8, black)
    f.box(0, 1.311, 0, 13.002, 0.051, 0.169, green)
  }
  block(world, -1.793, 1.793, 30.668, 43.657, 3.565)
  foundation(g, start, 31, 15, glass, clear)
}

function office(g: Batch, world: World) {
  const first = g.positions.length,
    x = -2939.742,
    z = -195.128
  const { box } = facade(g, x, z, -0.0384)
  world.obstacle({
    p: [
      [-2918.4, -214.5],
      [-2959.5, -216.1],
      [-2961.2, -175.9],
      [-2920.1, -174.3],
    ],
    height: 50.151,
  })
  box(0, 22.616, 0, 39.38, 47.554, 39.214, 0x547991, types.curtain)
  box(0, 47.413, 0, 30.416, 4.393, 30.817, 0x7b99a8, types.window)
  for (const side of sides) {
    for (const along of [false, true]) {
      const f = facade(g, x, z, (along ? quarter : 0) + (side < 0 ? Math.PI : 0) - 0.0384)
      f.box(0, 24, -19.654, 39.469, 44.379, 0.238, 0x7395ac, types.window)
      for (let i = -10; i <= 10; i++) f.box(i * 1.942, 24, -19.843, 0.081, 44.495, 0.104, 0x25343c)
      for (let j = 0; j <= 15; j++) f.box(0, 2.011 + 2.931 * j, -19.82, 39.541, 0.082, 0.093, 0x354655)
      f.box(3.092, 25, -19.974, 1.367, 46.414, 0.658, 0x263947)
      if (side < 0) f.sign(425, -10.933, 44.718, -20.055, 15.283, 1.657)
    }
  }
  for (const i of [-11, -7, 9]) g.cylinder(x + i, 49.412, z + i * 0.841, 0.117, 4.441, steel, 5)
  g.foundation(first, x, z)
}

function buses(g: Batch, world: World, glass?: Batch) {
  // Platform 5 serves route 9. The other eastbound bay is on the GO side.
  const platforms: Point[][] = [
    [
      [66.5, 77.8],
      [68.8, 79.6],
      [83.5, 72.3],
      [85.8, 74.3],
      [99, 68.5],
      [101, 70.8],
      [113.4, 64.8],
      [117.4, 64.7],
      [118.6, 68.5],
      [86.5, 78.4],
      [87.6, 82.1],
      [77.1, 84.7],
      [74.7, 84],
      [73.9, 88.2],
      [69.6, 82.2],
    ],
    [
      [61.6, 28.6],
      [61.9, 35.6],
      [72.5, 35.8],
      [76.5, 39.3],
      [91.2, 41.2],
      [95, 44.1],
      [110.1, 46.7],
      [113.4, 49.5],
      [117.8, 49.5],
      [118.9, 45.7],
      [110.9, 43.3],
      [111.6, 40.8],
      [98.5, 36.9],
      [97.6, 39.5],
    ],
  ]
  const asphalt: Point[] = [
    [32, 48],
    [61, 25.3],
    [121, 42],
    [137, 57],
    [114, 69],
    [66, 79],
    [33, 74],
  ]
  g.polygon({ p: asphalt.map(([u, v]) => point(u, v)) }, 0.027, 0x77736e, types.road)
  for (const ring of platforms) {
    const p = ring.map(([u, v]) => point(u, v))
    g.polygon({ p }, 0.155, 0xc8c5bd, types.concrete, 0.034)
    g.path([...p, p[0]], 0.236, 0.18, 0xe3d5b2)
  }
  for (const [u, v, angle, id] of [
    [82.43, 42.99, -1.732, 422],
    [102.34, 48.363, -1.738, 420],
  ]) {
    const first = g.positions.length
    bus(g, world, ...point(u, v), axis + angle, id)
    foundation(g, first, u, v)
  }
  for (const [u, v, w, a] of [
    [81.433, 81.53, 9.115, 0.298],
    [105.147, 41.197, 12.02, 2.848],
  ]) {
    const first = g.positions.length,
      clear = glass?.positions.length ?? 0
    const f = face(g, u, v, a)
    f.box(0, 2.705, 0, w + 0.251, 0.219, 3.517, dark)
    f.box(0, 2.852, 0, w + 0.472, 0.122, 3.586, steel)
    windowWall(g, glass, f, 0, 0.102, 2.672, 1.562, w, 7, black)
    f.box(0, 1.146, 1.559, w, 0.047, 0.163, green)
    for (const i of sides) {
      const [x, , z] = f.p((i * w) / 2, 0, 0)
      windowWall(g, glass, facade(g, x, z, axis + a + quarter), 0, 0.122, 2.678, 0, 3.11, 2, dark)
      const [j, , k] = f.p(i * 2.157, 0, 0.902)
      bench(g, j, k, axis + a)
    }
    const pair = (t: number): Point => {
      const [x, , z] = f.p((w * t) / 2, 0, 1.554)
      return [x, z]
    }
    const line = [pair(-1), pair(1)]
    world.obstacle({
      p: [
        ...line,
        ...line
          .slice()
          .reverse()
          .map(([x, z]): Point => [x, z + 0.142]),
      ],
      height: 2.94,
    })
    foundation(g, first, u, v, glass, clear)
  }
  for (const [u, v] of [
    [70.84, 80.6],
    [88.17, 75.14],
    [103.14, 71.46],
    [115.1, 48.17],
    [96.33, 42.92],
    [78.68, 37.91],
  ]) {
    const f = face(g, u, v, v > 60 ? 0 : Math.PI)
    f.box(0, 1.667, 0, 0.086, 3.373, 0.096, steel)
    f.box(0, 2.982, 0, 0.642, 0.716, 0.127, v > 60 ? 0xe37137 : green)
    if (u === 78.68) f.sign(421, 0, 2.949, -0.095, 0.522, 0.517)
    f.box(0, 2.418, 0, 0.589, 0.286, 0.113, white)
  }
  for (const u of [36.787, 39.711, 42.631, 45.558, 48.482, 51.407, 54.331, 57.255]) {
    g.ground(...point(u, 115.183), 0.088, 41.19, 0.083, 0xffbd48, 0, axis)
  }
  for (const [u, v] of [
    [40, 88],
    [58.8, 113],
    [34.8, 144.75],
    [64, 65],
    [99, 75],
    [114, 61],
    [150, 77],
  ])
    lotLight(g, u, v, 10.173)
}

export function erindaleLevel(z: number) {
  const levels = survey.rail
  let i = 1
  while (i < levels.length - 1 && z > levels[i][0]) i++
  const [a, h] = levels[i - 1],
    [b, k] = levels[i]
  return h + ((z - a) * (k - h)) / (b - a)
}
const anchor: Point = [-4106, -2124]
function rails(g: Batch, world: World, datum: number) {
  for (const r of world.city.roads) {
    if (r.kind !== 'rail' || r.name !== 'Galt Subdivision') continue
    for (let i = 1; i < r.p.length; i++) {
      const [x, z] = r.p[i - 1],
        [a, b] = r.p[i],
        dx = a - x,
        dz = b - z,
        len = Math.hypot(dx, dz)
      if (len < 0.05) continue
      const q = (u: number, t: number, h: number): V => {
        const x0 = x + t * dx + (u * dz) / len,
          z0 = z + t * dz - (u * dx) / len,
          y = erindaleLevel(z0)
        const fade = Math.min(1, Math.max(0, (z0 - 370) / 30))
        return [x0, y + (fade ? 150 + elevation(x0, z0) - y : 0) * fade + h - datum, z0]
      }
      const n = Math.ceil(len / 7.075)
      for (let j = 0; j < n; j++) {
        const u = j / n,
          v = (j + 1) / n
        const strip = (a: number, y: number, b: number, h: number, c: number, k = 0) =>
          g.quad(q(a, u, y), q(a, v, y), q(b, v, h), q(b, u, h), c, k, len / n, Math.hypot(a - b, y - h))
        strip(-1.77, 0.047, 1.77, 0.047, 0x736d68, types.ballast)
        for (const s of sides) {
          strip(s * 1.77, 0.047, s * 1.953, -0.123, 0x635346)
          const p = 0.758 * s
          strip(p - 0.078, 0.087, p + 0.078, 0.087, 0x443936)
          strip(p - 0.033, 0.087, p - 0.033, 0.197, 0x776057)
          strip(p + 0.033, 0.087, p + 0.033, 0.197, 0x695448)
          strip(p - 0.048, 0.201, p + 0.048, 0.201, 0xb6b9b7)
        }
      }
      const ties = Math.ceil(len / 0.724)
      for (let j = 0; j < ties; j++) {
        const [u, h, v] = q(0, (j + 0.5) / ties, 0.076)
        g.ground(u, v, 2.53, 0.283, h, 0x4f4138, 0, Math.atan2(dx, dz))
      }
    }
  }
}

function railBridge(g: Batch, world: World, datum: number) {
  const skew = -0.4457
  const edge = (u: number, v: number) => point(u, -111.539 + v + skew * u)
  const at = (u: number, v: number, h: number): V => {
    const [x, z] = edge(u, v)
    return [x, erindaleLevel(z) - datum + h, z]
  }
  const l = -13.024,
    r = 9.322,
    d = 23.51
  const prism = (a: number, b: number, q: number, t: number, y: number, h: number, col: number) => {
    const ring = (h: number) => [at(a, q, h), at(a, t, h), at(b, t, h), at(b, q, h)]
    const top = ring(h),
      low = ring(y)
    g.quad(top[0], top[1], top[2], top[3], col)
    g.quad(low[0], low[1], low[2], low[3], col)
    for (let i = 0; i < 4; i++) g.quad(top[i], top[(i + 1) % 4], low[(i + 1) % 4], low[i], col)
  }
  const slab = (a: number, b: number, minHeight: number, height: number) =>
    world.obstacle({
      p: [edge(l, a), edge(l, b), edge(r, b), edge(r, a)],
      minHeight,
      height,
    })
  prism(l, r, -d, d, -1.155, 0.012, 0x858886)
  slab(-d, d, 5.311, 7.083)
  for (const v of [-d + 0.364, d - 0.364]) {
    prism(l, r, v - 0.348, v + 0.348, -9.74, -0.372, concrete)
    slab(v - 0.357, v + 0.357, 0, 6.333)
  }
  // Median pier with individual bearing caps follows the central reservation.
  prism(l + 0.122, r - 0.143, -0.525, 0.54, -7.916, -1.017, concrete)
  slab(-0.525, 0.54, 0, 6.129)
  for (const u of [l, r]) {
    const sign = u < 0 ? -1 : 1
    prism(u - 0.14, u + 0.14, -d, d, -1.537, 0.127, 0xa3a6a4)
    for (let j = 0; j <= 24; j++) {
      const v = (j / 12 - 1) * d
      g.rod(at(u, v, 0.108), at(u, v, 1.358), 0.043, steel, 5)
      if (j === 24) continue
      const t = v + d / 12
      g.quad(
        at(u, v, 0.165),
        at(u, v, 1.269),
        at(u, t, 1.269),
        at(u, t, 0.165),
        steel,
        types.fence,
        2.05,
        1.079,
      )
    }
    for (const h of [0.116, 1.325]) g.rod(at(u, -d, h), at(u, d, h), 0.052, steel, 5)
    const [x, y, z] = at(u, sign * 7.16, -0.652)
    facade(g, x, z, axis - sign * quarter).sign(419, 0, y, -0.194, 7.843, 1.086)
  }
  for (let i = 0; i < 9; i++) {
    const u = l + 0.706 + 2.602 * i
    prism(u - 0.131, u + 0.131, -d, d, -1.37, -1.106, 0x636d71)
  }
}

function island(g: Batch, world: World, glass: Batch | undefined, datum: number) {
  const q = (u: number, v: number, h: number): V => {
    const [x, z] = point(u, v)
    return [x, erindaleLevel(z) + h - datum, z]
  }
  const strip = (v: number, t: number, u: number, h: number, w: number, y: number, col: number, k = 0) =>
    g.quad(q(u, v, h), q(u, t, h), q(w, t, y), q(w, v, y), col, k, t - v, Math.hypot(w - u, h - y))
  for (let i = 0; i < 69; i++) {
    const a = (324.22 * i) / 69 - 69.66,
      b = (324.22 * (i + 1)) / 69 - 69.66
    strip(a, b, -3.969, 0.348, 4.074, 0.348, 0x908b85, types.concrete)
    for (const s of sides) {
      strip(a, b, s * 3.989, -0.214, s * 3.989, 0.356, concrete)
      strip(a, b, s * 3.989, 0.357, s * 3.787, 0.357, pale)
      strip(a, b, s * 3.737, 0.36, s * 3.304, 0.36, 0xffc843)
    }
    strip(a, a + 0.034, -3.301, 0.352, 3.301, 0.352, 0x6e6f6d)
    if (i % 3 !== 1) continue
    const y = q(0, a, 0)[1],
      f = face(g, 0, a)
    f.box(0, y + 3.617, 0, 0.118, 6.451, 0.118, black)
    f.box(0, y + 6.842, 0, 1.393, 0.094, 0.232, dark)
    for (const s of sides) {
      f.box(s * 0.541, y + 6.792, 0, 0.49, 0.122, 0.348, steel)
      f.box(s * 0.553, y + 6.707, 0, 0.456, 0.063, 0.289, 0xfff4df, types.glow)
      f.sign(s === -1 ? 313 : 314, s * 0.408, y + 2.872, -0.065, 0.554, 0.621)
      if (i % 9 === 1) nameplate(face(g, s * 2.453, a, Math.PI), 0, y + 3.282, 0.109, 2.21)
    }
  }
  for (const [v, len, rise] of [
    [-54.2, 7.823, 3.293],
    [-17.529, 7.348, 3.271],
    [72.13, 6.786, 3.496],
    [98.214, 19.415, 3.477],
    [127.383, 8.211, 3.39],
    [178.125, 7.691, 3.406],
    [231.742, 7.714, 3.417],
  ]) {
    const h = q(0, v, 0)[1],
      f = face(g, 0, v),
      w = 1.812,
      d = len / 2
    f.box(0, h + 0.478, 0, w * 2, 0.344, len, concrete)
    f.box(0, h + rise - 0.172, 0, w * 2 + 0.486, 0.227, len + 0.498, 0x3f4347)
    for (const s of sides) {
      const k = face(g, w * s, v, -s * quarter)
      windowWall(g, glass, k, 0, h + 0.664, h + rise - 0.263, 0, len, Math.ceil(len / 1.757), black, 0x769498)
      const q = (u: number, z: number) => f.p(u, h + rise + z, 0)
      const roof = (a: number, b: number) => f.p(a, h + rise + 0.821 * (1 - Math.abs(a) / (w + 0.31)), b)
      g.quad(
        roof((w + 0.31) * s, -d - 0.29),
        roof((w + 0.31) * s, d + 0.29),
        roof(0, d + 0.29),
        roof(0, -d - 0.29),
        brown,
        types.roofing,
        len,
        2.121,
      )
      for (const t of sides)
        g.rod(roof((w + 0.31) * s, t * (d + 0.29)), roof(0, t * (d + 0.29)), 0.109, black, 4)
      g.tri(roof(0, s * d), roof(-w, s * d), roof(w, s * d), dark)
      g.rod(q(w * s, -0.216), q(w * s, -rise + 0.517), 0.068, black, 4)
      const end = face(g, 0, v + s * d, s === 1 ? Math.PI : 0)
      windowWall(g, glass, end, 0, h + 0.639, h + rise - 0.223, 0, w * 2, 3, black)
      nameplate(end, 0, h + rise - 0.581, -0.132, 2.386)
    }
    f.box(0, h + 1.018, 0, 0.639, 0.218, len - 0.97, dark)
    block(world, -w, w, v - d, v + d, rise + 0.911)
  }
  // Crushed stone shoulders and the short accessible boarding ramp
  // immediately north of the transfer tower (Commons 182638797).
  for (let i = 0; i < 36; i++) {
    const v = -68 + i * 7.792
    strip(v, v + 7.792, 8.028, 0.036, 9.652, 0.028, 0x736960, types.ballast)
    if (i % 2 === 0) strip(v, v + 4.317, 9.38, 0.032, 9.926, 0.018, 0x817965, types.ballast)
  }
  const land = (v: number) => 0.365 + 0.169 * Math.max(0, Math.min(1, (v - 44.7) / 2.1, (56.29 - v) / 2.1))
  for (const s of sides) {
    const u = s * 0.861
    for (let i = 0; i < 8; i++) {
      const a = 44.7 + i * 1.449,
        b = a + 1.449
      const h = land(a),
        k = land(b)
      g.quad(
        q(u, a, h),
        q(u, b, k),
        q(3.89 * s, b, k),
        q(3.89 * s, a, h),
        0xaca79f,
        types.concrete,
        b - a,
        3.2,
      )
      g.quad(q(3.89 * s, a, h), q(3.89 * s, b, k), q(3.89 * s, b, 0.345), q(3.89 * s, a, 0.345), 0x908c85)
      g.quad(
        q(3.27 * s, a, h + 0.007),
        q(3.27 * s, b, k + 0.007),
        q(3.736 * s, b, k + 0.007),
        q(3.736 * s, a, h + 0.007),
        0xffc843,
      )
      g.rod(q(u, a, h - 0.023), q(u, a, h + 1.018), 0.026, steel, 5)
      for (const y of [0.218, 0.638, 1.018]) g.rod(q(u, a, h + y), q(u, b, k + y), 0.024, steel, 5)
    }
    g.rod(q(u, 56.292, 0.355), q(u, 56.292, 1.383), 0.027, steel, 5)
  }
  // Lower platform access with the original brown metal roof.
  const [x, z] = point(18.116, -60.454)
  const y = 150 + elevation(x, z) - datum
  const f = face(g, 18.116, -60.454)
  f.box(0, y + 1.698, 0, 5.612, 3.946, 6.621, 0x566773, types.window)
  f.box(0, y + 3.729, 0, 5.957, 0.327, 7.078, brown)
  hipped(g, 18.116, -60.454, 6.031, 7.19, y + 3.861, 1.089, brown)
  block(world, 15.147, 21.12, -63.86, -57.249, 4.946)
}

function southWalk(g: Batch, world: World) {
  // The canopy returns along the parkade and bends to the second
  // station entrance at v=-60. The sculpture is in the open court
  // between it and the south doors, as in Commons 182695070.
  const path = [
    [38.842, -14.342],
    [38.917, -41.134],
    [25.273, -54.862],
    [20.581, -59.932],
  ]
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      [u, v] = path[i]
    const n = Math.hypot(a - u, b - v),
      count = Math.ceil(n / 4.893)
    const f = face(g, (a + u) / 2, (b + v) / 2, Math.atan2(u - a, v - b))
    f.box(0, 3.13, 0, 4.711, 0.334, n + 0.392, 0x4b5053)
    f.box(0, 3.323, 0, 4.917, 0.091, n + 0.715, steel)
    for (let j = 0; j < count; j++)
      for (const s of sides) {
        const t = n * (j / count - 0.5)
        f.box(s * 1.998, 0.389, t, 0.453, 0.796, 0.536, concrete)
        f.box(s * 1.998, 1.859, t, 0.152, 2.384, 0.169, steel)
        f.box(s * 0.783, 3.021, t, 1.994, 0.147, 0.147, grey)
        f.box(s * 0.39, 2.914, t, 0.626, 0.069, 0.151, 0xffefc4, types.glow)
      }
  }
  g.ground(...point(27.996, -33.041), 11.19, 35.566, 0.033, 0xb9b6ad, types.concrete, axis)
  g.ground(...point(35.32, -28.946), 3.251, 26.327, 0.018, 0x799348, types.lawn, axis)
  for (const [u, v, h] of [
    [34, -23, 5.793],
    [34.316, -35.17, 5.643],
    [16.71, -30.154, 7.41],
    [18.319, -49.717, 8.524],
  ]) {
    tree(g, ...point(u, v), h, Math.round(h * 150), false, false)
  }
  block(world, 37.163, 40.757, -40.924, -15.142, 3.415, 2.927)
}

export function erindaleGO(g: Batch, world: World, glass?: Batch) {
  ticketOffice(g, world, glass)
  buses(g, world, glass)
  connection(g, world, glass)
}

export function erindaleRoad(r: Road, ix: number, iz: number) {
  if (ix !== -4 || (iz !== 0 && iz !== -1)) return false
  if (r.kind === 'rail' && r.name === 'Galt Subdivision') return true
  return (
    r.kind === 'footway' && r.layer === 1 && r.p.some(([x, z]) => x < -3070 && x > -3110 && z > 10 && z < 42)
  )
}

export function erindaleRail(g: Batch, world: World, ix: number, iz: number, glass?: Batch) {
  if ((ix !== -4 && ix !== -3) || (iz !== 0 && iz !== -1)) return
  garage(g, world, glass, ix === -4 && iz === -1)
  if (ix === -3) {
    if (iz === -1) office(g, world)
    return
  }
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const datum = 150 + elevation(...anchor)
  rails(g, world, datum)
  if (iz === -1) {
    railBridge(g, world, datum)
    for (const [a, b] of [
      [-58.1, -50.3],
      [-21.413, -13.74],
    ])
      block(world, -1.812, 1.812, a, b, 4.163)
    block(world, 15.147, 21.12, -63.86, -57.249, 4.96)
    block(world, 29.63, 46.08, -14.641, 20.978, 5.68)
  } else island(g, world, glass, datum)
  g.foundation(first, ...anchor)
  glass?.foundation(clear, ...anchor)
  if (iz === -1) {
    messenger(g, world)
    southWalk(g, world)
  }
  if (iz === 0) {
    for (let i = 0; i < 28; i++) {
      const v = -44 + i * 9.271
      const [x, z] = point(-18.289 - 3.247 * Math.sin(i), v)
      if (!world.onRoad(x, z, 1.28)) tree(g, x, z, 8.913 + 4.287 * Math.cos(i), 9772 + i, false, false)
      const [a, b] = point(-23.451 - 4.837 * Math.sin(i * 2), v + 3.101)
      if (!world.onRoad(a, b, 1.28)) tree(g, a, b, 12.408 + 5.21 * Math.sin(i), 236 + i, false, false)
    }
    for (let i = 0; i < 116; i++) {
      const [x, z] = point(10.174 + 0.536 * Math.sin(i * 2.4), -28 + i * 1.71)
      const h = 0.37 + 0.291 * Math.cos(i * 1.223)
      for (const dir of sides) {
        g.quad(
          [x - 0.534, 0.031, z - dir * 0.468],
          [x + 0.534, 0.031, z + dir * 0.468],
          [x + 0.534, h, z + dir * 0.468],
          [x - 0.534, h, z - dir * 0.468],
          0x85833b,
          types.foliage,
        )
      }
    }
  }
}
