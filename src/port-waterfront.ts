// Port Credit. The OSM harbour outlines and pier alignments are in the same
// rotated metre grid as the district tiles. The water datum is the flat NRCan
// surface at 74.1 m, shared with the bridge model and the rest of Lake Ontario.
import { facade, chalk, silver, charcoal } from './architecture.ts'
import { type Batch, cos, sin, tau, tint, types, type V } from './geometry.ts'
import { bench, flag, lamp, planter, tree } from './props.ts'
import { elevation } from './terrain.ts'
import { inRing, random, type Point, type World } from './world.ts'

export const portBuildings = new Set([116296003, 32803956])
export const marinaBuildings = new Set([396466195])
const sides = [-1, 1],
  halfPi = Math.PI / 2,
  white = 0xf8f6ef,
  crimson = 0xb92136,
  stone = 0xd4cfc2,
  iron = 0x283038,
  waterline = -75.9,
  blue = 0x214252,
  teak = 0xa08b71

// Floating pontoons, ships and the breakwater use a common vertical reference
// in open water. Low vertices still follow the bottom where the shore rises.
function sea(g: Batch, start: number) {
  g.foundation(start, 211, -6766)
}

function strip(a: Point, b: Point) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  const w = Math.hypot(a[0] - b[0], a[1] - b[1])
  return { x, z, yaw, w }
}
function quay(g: Batch, p: Point[], cap = 0.755) {
  for (let i = 1; i < p.length; i++) {
    const { x, z, yaw, w } = strip(p[i - 1], p[i])
    const f = facade(g, x, z, yaw)
    f.box(0, (cap - 0.49) / 2, 0, w + 0.118, cap + 0.49, 0.418, 0x69665f, types.panel)
    f.box(0, cap, 0.01, w + 0.124, 0.151, 0.599, 0xaaa89a)
    const n = Math.round(w / 5)
    for (let j = 0; j < n; j++) {
      const d = w * ((j + 0.5) / n - 0.5)
      f.box(d, cap * 0.366, 0, 0.179, cap * 1.083, 0.587, 0x504437)
      if (!(j % 3)) f.box(d, cap + 0.154, 0, 0.253, 0.213, 0.227, iron)
    }
  }
}

// Stagger the bedding planes of the heavy limestone blocks. Photos "Port
// Credit Harbour" and "William E. Corey Breakwater" show the exposed slabs.
function armour(g: Batch, line: Point[], w: number, spacing = 3.84, seed = 73) {
  const rand = random(seed)
  const colours = [0x8d8c80, 0x878178, 0x888985, 0x635e56, 0x807668, 0x6c6a63]
  for (let i = 1; i < line.length; i++) {
    const { x, z, yaw, w: length } = strip(line[i - 1], line[i])
    const { box, p } = facade(g, x, z, yaw)
    const n = Math.ceil(length / spacing)
    box(0, 0.088, 0, length + 0.18, 1.019, w * 0.73, 0x6b695e, types.limestone)
    for (let j = 0; j < n; j++) {
      const u = length * ((j + 0.51) / n - 0.5)
      const d = (length / n) * (0.495 + rand() * 0.21),
        b = w * (0.454 + rand() * 0.158)
      const v = (rand() - 0.5) * w * 0.26,
        h = 0.656 + rand() * 0.839
      const c = colours[Math.floor(rand() * colours.length)]
      const verts = [
        [-d * 0.95, -b * 0.76],
        [-d * 0.22, -b * 1.043],
        [d * 0.96, -b * 0.846],
        [d * 0.926, b * 0.621],
        [d * 0.15, b * 0.91],
        [-d, b * 0.646],
      ]
      const top = verts.map(([x, z]) => p(u + x * 0.853, h + rand() * 0.35, v + z * 0.854))
      const foot = verts.map(([x, z]) => p(u + x, -0.583, v + z))
      for (let k = 0; k < 6; k++) {
        const a = (k + 1) % 6
        g.quad(foot[k], foot[a], top[a], top[k], tint(c, 0.713 + rand() * 0.252))
        if (k > 0 && k < 5) g.tri(top[0], top[k], top[a], tint(c, 0.955 + rand() * 0.105))
      }
    }
  }
}

// The small shoreline riprap is only ankle to knee height, much lower than
// the heavy offshore breakwater blocks. Chamfered, tilted limestone faces
// form a porous bank that preserves the sightline from the marina trail.
export function riprap(g: Batch, line: Point[], spacing: number, rows: number, scale: number, seed: number) {
  const rand = random(seed)
  for (let j = 1; j < line.length; j++) {
    const { x, z, yaw, w } = strip(line[j - 1], line[j])
    const { p } = facade(g, x, z, yaw)
    const n = Math.ceil(w / spacing)
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.25 + (row % 2) * 0.45 + rand() * 0.18) * w) / n - w * 0.5
        const v = (row - (rows - 1) * 0.5 + rand() * 0.24 - 0.12) * spacing * 0.685
        const top = scale * (0.34 + rand() * 0.255 - (row === 0 ? 0.075 : 0))
        const c = tint(
          [0x969488, 0x7a807e, 0x898676, 0x7a756e, 0xa7a79b][Math.floor(rand() * 5)],
          0.92 + rand() * 0.21,
        )
        const a = rand() * Math.PI,
          r = spacing * (0.542 + rand() * 0.16)
        const center = p(u, top + 0.066, v)
        const toe: V[] = [],
          rim: V[] = [],
          crown: V[] = []
        for (let k = 0; k < 6; k++) {
          const angle = a + (tau * (k + rand() * 0.41)) / 6
          const dx = r * cos(angle),
            dz = r * sin(angle) * 0.777
          const y = top * (0.855 + rand() * 0.192)
          toe.push(p(u + dx, -0.257, v + dz))
          rim.push(p(u + dx * 0.886, y * 0.685, v + dz * 0.886))
          crown.push(p(u + dx * (0.42 + rand() * 0.26), y, v + dz * (0.49 + rand() * 0.26)))
        }
        for (let k = 0; k < 6; k++) {
          const next = (k + 1) % 6
          g.quad(
            toe[k],
            toe[next],
            rim[next],
            rim[k],
            tint(c, 0.69 + rand() * 0.18),
            types.concrete,
            0.72,
            0.59,
          )
          g.quad(
            rim[k],
            rim[next],
            crown[next],
            crown[k],
            tint(c, 0.87 + rand() * 0.19),
            types.concrete,
            0.83,
            0.277,
          )
          g.tri(crown[k], crown[next], center, tint(c, 1 + rand() * 0.12), types.limestone)
        }
      }
  }
}

// Custom bow profiles, rubbing strips, individual cockpits and folded sails.
// The 960 px Wikimedia references are "Boats" (Mamonello), "Peaceful" and
// "A New Day". Occupancy and paint schemes are illustrative.
export function boat(
  g: Batch,
  world: World,
  x: number,
  z: number,
  yaw: number,
  len: number,
  seed: number,
  cruiser = false,
) {
  const rand = random(seed)
  const { p, box } = facade(g, x, z, yaw)
  const width = len * (cruiser ? 0.316 : 0.289),
    h = 0.086 * len
  const canvas = [0x27313d, 0x225083, 0x356c70, 0x6e2928, 0x454040, 0xd1c8a8][seed % 6]
  const color = seed % 11 === 0 ? 0x385873 : seed % 7 === 0 ? 0xe9dabc : 0xf3f0e5
  const profiles = [
    [-0.5, 0.392, 1.026],
    [-0.271, 0.497, 0.965],
    [0.085, 0.483, 1],
    [0.315, 0.339, 1.122],
    [0.504, 0.012, 1.281],
  ]
  const rims: V[][] = []
  for (const d of sides) {
    const band = profiles.map(([v, w, t]) => [
      p(d * w * width * 0.58, -0.392, v * len * 0.969),
      p(d * w * width * 0.942, h * t * 0.68, v * len * 0.984),
      p(d * w * width * 0.987, h * t * 0.805, v * len * 0.991),
      p(d * w * width, h * t, v * len),
    ])
    for (let j = 1; j < band.length; j++)
      for (let k = 0; k < 3; k++)
        g.quad(band[j - 1][k], band[j][k], band[j][k + 1], band[j - 1][k + 1], k === 1 ? canvas : color)
    rims.push(band.map((r) => r[3]))
    if (d < 0)
      g.quad(
        band[0][0],
        p(0.392 * width * 0.58, -0.392, -len * 0.4845),
        p(0.392 * width, h * 1.026, -len * 0.5),
        band[0][3],
        color,
      )
  }
  for (let i = 1; i < rims[0].length; i++)
    g.quad(rims[0][i - 1], rims[1][i - 1], rims[1][i], rims[0][i], white)
  box(0, h * 1.024, -len * 0.307, width * 0.608, 0.112, len * 0.241, 0x6e6153)
  const hood = (v: number, r: number, t: number, d: number) => p(d * width * r, h * t, len * v)
  for (const d of sides) {
    g.quad(
      hood(-0.193, 0.392, 0.931, d),
      hood(0.255, 0.351, 1.034, d),
      hood(0.151, 0.302, 1.61, d),
      hood(-0.133, 0.316, 1.61, d),
      white,
    )
    g.quad(
      hood(-0.14, 0.359, 1.183, d),
      hood(0.164, 0.355, 1.183, d),
      hood(0.111, 0.336, 1.503, d),
      hood(-0.1, 0.344, 1.503, d),
      blue,
    )
  }
  box(0, h * 1.645, 0.019 * len, width * 0.652, 0.144, 0.298 * len, white)
  g.quad(
    hood(0.258, 0.351, 1.038, -1),
    hood(0.258, 0.351, 1.038, 1),
    hood(0.152, 0.302, 1.621, 1),
    hood(0.152, 0.302, 1.621, -1),
    0x557980,
  )
  if (cruiser) {
    box(0, 1.98 * h, -len * 0.015, width * 0.51, 0.704 * h, len * 0.166, 0x425966, types.smoked)
    box(0, 2.39 * h, -len * 0.093, width * 0.66, 0.15, len * 0.393, canvas)
    for (const d of sides)
      g.rod(
        p(d * width * 0.324, h, -0.329 * len),
        p(d * width * 0.29, h * 2.39, -0.273 * len),
        0.037,
        silver,
        4,
      )
    g.rod(p(0, h * 2.39, -len * 0.111), p(0, 3.441 * h, -len * 0.086), 0.044, white, 4)
  } else {
    const mast = (1.01 + 0.3 * rand()) * len
    const top = p(0, mast, 0.079 * len)
    g.rod(p(0, 1.542 * h, 0.079 * len), top, 0.059, silver, 5, 0.039, false)
    g.rod(p(0, mast * 0.681, 0.079 * len), p(0, mast * 0.681, 0.079 * len + 0.13), 0.04, white, 4)
    box(0, mast * 0.684, 0.079 * len, len * 0.237, 0.045, 0.055, chalk)
    g.rod(p(0, h * 2.308, 0.084 * len), p(0, h * 2.432, -len * 0.338), 0.165, canvas, 5, 0.096)
    for (const v of [-0.47, 0.478])
      g.rod(top, p(0, v < 0 ? h : h * 1.22, v * len), 0.012, 0x777978, 3, 0.012, false)
    if (seed % 3 === 0)
      g.tri(top, p(0, mast - 0.472, len * 0.079), p(0.623, mast - 0.301, len * 0.079), crimson)
  }
  world.block(
    x,
    z,
    Math.abs(cos(yaw)) * width * 0.802 + Math.abs(sin(yaw)) * len * 0.735,
    Math.abs(sin(yaw)) * width * 0.802 + Math.abs(cos(yaw)) * len * 0.735,
    cruiser ? 3.07 : 1.688,
  )
}

// OSM linear piers, plus finger slips normal to the main float. The row of
// 25 western fingers is sampled from ways 1156403954 to 1156403978.
function pontoon(g: Batch, a: Point, b: Point, width = 1.767) {
  const f = strip(a, b)
  const { box } = facade(g, f.x, f.z, f.yaw)
  box(0, 0.201, 0, f.w + 0.084, 0.738, width, 0x504840)
  box(0, 0.591, 0, f.w + 0.07, 0.164, width + 0.039, teak)
  if (width > 1.25) {
    const n = Math.ceil(f.w / 8.877)
    for (let i = 0; i < n; i++) {
      const u = f.w * ((i + 0.35) / n - 0.5)
      box(u, 0.863, 0, 0.181, 1.144, 0.254, 0xdcdcd3)
      box(u, 1.441, 0, 0.206, 0.088, 0.266, blue)
    }
    for (const d of sides) box(0, 0.46, d * width * 0.496, f.w, 0.106, 0.076, 0x302f2c)
  }
}
function pier(
  g: Batch,
  world: World,
  a: Point,
  b: Point,
  seed: number,
  n: number,
  directions = sides,
  space = 9.4,
  occupancy = 0.56,
) {
  const { x, z, yaw, w } = strip(a, b),
    rand = random(991 * seed + 1)
  const { p } = facade(g, x, z, yaw)
  const point = (u: number, v: number): Point => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  pontoon(g, a, b)
  for (const d of directions) {
    for (let j = 0; j <= n; j++) {
      const u = w * (j / n - 0.5)
      pontoon(g, point(u, d * 0.762), point(u, d * space), 0.926)
      if (j === n) continue
      for (const slot of [0.253, 0.747]) {
        const cruise = rand() < 0.357
        const len = Math.min(10.802, (w / n) * 1.137) * (rand() * 0.281 + 0.723)
        if (rand() > occupancy) continue
        const l = u + (w / n) * slot
        boat(
          g,
          world,
          ...point(l, d * (len * 0.5 + 1.35)),
          yaw + (d > 0 ? Math.PI : 0),
          len,
          seed + j * 11 + (slot < 0.5 ? 4 : 7),
          cruise,
        )
      }
    }
  }
}

// The retired Great Lakes freighter forms the seaward end of the harbour.
// The hull follows OSM wreck 1304570821. Its two ends and sixteen hatch covers
// are visible in "Abandoned Ship in Port Credit (30590382432)".
function ridgetown(g: Batch, world: World) {
  const outline: Point[] = [
    [290.61, -6998.51],
    [291.06, -7002.76],
    [285.17, -7005.88],
    [276.22, -7006.76],
    [129.82, -6989.86],
    [122.48, -6985.72],
    [119.04, -6981.19],
    [125.09, -6976.67],
    [135.64, -6975.02],
    [268.19, -6990.01],
    [278.6, -6992.96],
    [285.94, -6995.3],
  ]
  const f = facade(g, 205.05, -6990.85, 0.115)
  const rust = 0x6a3928,
    dark = 0x3c2b27,
    deck = 0x8c7562
  g.polygon({ p: outline }, 3.614, dark, types.plaster, -1.03, deck)
  g.polygon({ p: outline }, 3.774, rust, 0, 3.35, deck)
  world.obstacle({ p: outline, height: 3.8 })
  // Bow (-X), with fo'c'sle, weathered pilothouse and the red beacon.
  const fore: Point[] = outline.slice(4, 9)
  fore.unshift([155.4, -6992.82])
  fore.push([157.05, -6977.43])
  g.polygon({ p: fore }, 6.864, 0x532c20, types.plaster, 3.74, 0x7a6554)
  world.obstacle({ p: fore, height: 6.91 })
  for (let i = 0; i < 16; i++) {
    const u = -44.75 + i * 6.42
    f.box(u, 4.033, 0, 4.172, 0.685, 11.81, rust)
    f.box(u, 4.443, 0, 4.282, 0.148, 12.009, i % 4 ? 0xc5bcad : 0xa59887, types.panel)
  }
  const rand = random(1974)
  for (const d of sides) {
    for (let i = 0; i < 36; i++) {
      const u = -44.7 + i * 2.817
      f.box(u, 1.973, d * (7.52 + 0.16 * rand()), 0.148, 3.26, 0.186, 0x4a352e)
    }

    for (let j = 0; j < 6; j++) f.box(-68.01 + j * 1.821, 8.117, d * 5.351, 0.806, 1.064, 0.107, dark)
    for (let i = 0; i < 17; i++) f.box(-69 + i * 1.314, 7.446, d * 6.211, 0.046, 1.128, 0.064, dark)
    f.box(-58.46, 8.037, d * 6.21, 21.19, 0.077, 0.074, iron)
    for (let i = 0; i < 26; i++) f.box(-45.397 + i * 4, 4.213, d * 6.922, 0.06, 0.952, 0.041, dark)
    f.box(4.603, 4.696, d * 6.922, 100.13, 0.067, 0.09, dark)
  }
  f.box(-63.416, 7.876, 0, 12.566, 2.238, 10.651, 0x83513c, types.panel)
  f.box(-63.416, 9.103, 0, 14.095, 0.29, 12.249, 0x54392d)
  f.box(-63.415, 10.59, 0, 8.086, 2.816, 8.614, 0x965635, types.panel)
  f.box(-63.415, 12.061, 0, 8.656, 0.22, 8.918, 0x846857)
  f.box(-63.415, 11.338, 0, 8.208, 0.624, 8.732, 0x573526)
  g.cylinder(...f.p(-86 + 6.114, 6.856, 0), 0.912, 2.845, white, 11)
  g.cylinder(...f.p(-79.886, 8.661, 0), 0.942, 1.415, crimson, 11)
  g.cylinder(...f.p(-79.886, 10.022, 0), 1.171, 0.764, crimson, 11, 0.146)
  const mast = f.p(-56.337, 23.657, 0)
  g.rod(f.p(-56.337, 6.82, 0), mast, 0.195, 0x4f4032, 7, 0.106)
  for (const v of [-5.8, 5.8]) g.rod(f.p(-64.06, 9.635, v), mast, 0.029, dark, 4)
  g.rod(f.p(-81.61, 7.218, 0), mast, 0.028, iron, 4)
  const stern: Point[] = [...outline.slice(-3), ...outline.slice(0, 4), [262.72, -7005.2], [264.13, -6990.25]]
  g.polygon({ p: stern }, 5.381, 0x623524, types.plaster, 3.59, 0x967154)
  f.box(66.427, 6.683, 0, 13.104, 3.684, 10.66, 0x9b684d, types.panel)
  f.box(66.427, 8.568, 0, 14.211, 0.32, 11.824, dark)
  g.cylinder(...f.p(67, 8.661, 0), 2.141, 8.057, 0xa95a2b, 12, 1.848)
  g.cylinder(...f.p(67, 15.14, 0), 1.897, 3.416, 0x342b28, 12, 1.723)
  facade(g, 205.05, -6990.85, 0.115 + Math.PI).sign(114, 57.96, 5.492, -8.476, 8.145, 0.914)
  for (const [u, h] of [
    [-63.4, 12.17],
    [67, 18.72],
  ]) {
    const [x, , z] = f.p(u, 0, 0)
    world.block(x, z, 9.57, 10.88, h)
  }
}

// NRCan gives the long storage shed a roof roughly 10.9 metres above the
// yard. Its two surveyed long faces are over 300 m and lean west to the north.
function marineYard(g: Batch, world: World) {
  const b = world.city.buildings.find((b) => b.id === 396466195)
  if (!b) return
  const first = g.positions.length
  world.obstacle({ ...b, height: 11.33 })
  g.polygon(b, 10.864, 0xb3b8b6, types.panel, -0.06, 0xadafae)
  for (const i of [8, 9, 10, 11, 12]) {
    const { x, z, w, yaw } = strip(b.p[(i + 1) % b.p.length], b.p[i])
    const f = facade(g, x, z, yaw)
    f.box(0, 0.578, 0, w, 1.195, 0.208, 0x777f7d)
    f.box(0, 10.736, 0, w + 0.613, 0.556, 0.544, 0x385475)
    f.box(0, 9.638, 0, w, 0.85, 0.18, 0xebe8d9)
    f.box(0, 8.879, 0, w, 0.639, 0.18, 0x617d94)
    const n = Math.round(w / 11.542)
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5 - n / 2) * w) / n
      f.box(u - (w / n) * 0.5, 5.282, -0.14, 0.289, 10.594, 0.327, 0x728290)
      if (i === 10 || i === 12 || (i === 11 && j % 2 === 0)) {
        f.box(u, 3.267, -0.17, 8.025, 6.71, 0.207, 0x364b5e)
        f.box(u, 3.182, -0.246, 7.644, 6.431, 0.147, 0xa5acae, types.panel)
        f.box(u, 4.363, -0.33, 7.538, 0.712, 0.048, 0x3d565f, types.smoked)
      } else f.box(u, 7.487, -0.146, w / n - 0.885, 1.191, 0.165, 0x465e6f, types.smoked)
    }
    if (i === 10) f.sign(111, 0, 8.893, -0.404, 26.85, 2.31)
    if (i === 12) f.sign(116, 6.6, 7.729, -0.412, 16.8, 1.97)
  }
  const office = facade(g, 131.476, -6287.67, Math.PI - 0.058)
  office.box(0, 2.367, -0.119, 22.175, 4.088, 0.342, 0x77979e, types.smoked)
  office.sign(117, 0, 5.743, -0.418, 15.26, 1.88)
  const roof = facade(g, 124, -6456, 0.044)
  for (let i = 0; i < 16; i++) {
    roof.box(0, 10.978, i * 17.82 - 132, 43.084, 0.198, 0.464, 0x969a98)
    for (const s of sides) roof.box(13.24 * s, 11.237, i * 17.82 - 132, 1.856, 0.821, 2.285, 0x868786)
  }
  g.foundation(first, 124, -6456)
}

function navigationLight(g: Batch, x: number, z: number, c: number, h: number) {
  g.cylinder(x, -0.176, z, 0.879, h - 0.745, 0xe1dfcc, 9, 0.685)
  g.cylinder(x, h - 0.953, z, 0.762, 0.933, c, 9, 0.755)
  g.cylinder(x, h - 0.027, z, 0.827, 0.133, white, 9)
  g.cylinder(x, h + 0.1, z, 0.301, 0.603, c, 9, 0.276, types.glow)
  g.cylinder(x, h + 0.699, z, 0.364, 0.296, iron, 8, 0.092)
}

export function portMarina(g: Batch, world: World) {
  const first = g.positions.length
  // Two distinct breakwaters flank the open southern channel. Do not join
  // their tips. The freighter closes the gap at the end of the east arm only.
  armour(
    g,
    [
      [286.4, -6347],
      [281.9, -6378],
      [289.1, -6467],
      [314.3, -6994.8],
      [300.7, -7001.1],
      [288.1, -6999.9],
    ],
    10.8,
    4.45,
  )
  armour(
    g,
    [
      [-23.1, -6688.9],
      [169.9, -6925.5],
    ],
    10.1,
    3.74,
    8,
  )
  riprap(
    g,
    [
      [13.84, -6572.18],
      [8.81, -6604.9],
      [-1.502, -6634.5],
    ],
    1.138,
    4,
    1,
    13,
  )
  armour(
    g,
    [
      [305.2, -6321],
      [329.1, -6317],
      [462.99, -6308.6],
    ],
    4.78,
    4.17,
    82,
  )
  quay(g, [
    [290.74, -6335.63],
    [311, -6321.14],
    [326.18, -6317.53],
  ])
  quay(g, [
    [154.05, -6306.64],
    [169.557, -6626.29],
    [164.8, -6629.56],
    [77.07, -6631.1],
    [36.35, -6561.56],
    [35.97, -6554.21],
  ])
  navigationLight(g, 166.62, -6923.31, 0x255831, 4.31)
  ridgetown(g, world)
  // OSM main floats 35090675–95. Keep a fairway down the middle of each
  // group, leaving room for turns at the ends of the pontoons.
  pier(g, world, [157.6, -6379.96], [238.13, -6373.24], 75, 8)
  pier(g, world, [160.04, -6423.94], [245.44, -6417.79], 77, 8)
  pier(g, world, [161.65, -6463.65], [250.82, -6464.93], 78, 9, [1])
  pier(g, world, [190.41, -6503.24], [190.37, -6463.18], 79, 4)
  pier(g, world, [228.05, -6490.99], [228.41, -6463.75], 80, 3)
  pier(g, world, [164.77, -6529.81], [248.24, -6522.55], 81, 8)
  pier(g, world, [166.89, -6574.77], [250.41, -6570.44], 82, 8)
  pier(g, world, [169.04, -6615.69], [252.71, -6608.53], 83, 8)
  pier(g, world, [162.49, -6687.01], [257.02, -6683.85], 85, 9)
  pier(g, world, [129.29, -6724.87], [125.01, -6631.43], 92, 10)
  pier(g, world, [95.08, -6776.53], [88.32, -6633.55], 93, 14)
  pier(g, world, [42.75, -6705.86], [40.24, -6634.29], 94, 7)
  pier(g, world, [172.15, -6871.15], [159.38, -6629.74], 286, 26, [1], 8.744, 0.624)
  pontoon(g, [40.24, -6634.29], [31.7, -6610.28])
  pontoon(g, [40.24, -6634.29], [70.04, -6618.27])
  pontoon(g, [167.78, -6308.67], [180.86, -6308.14], 2.31)
  pontoon(g, [175.04, -6308.4], [174.98, -6324.56], 3.074)
  pontoon(g, [186.34, -6299.83], [237.02, -6297.22], 2.38)
  pontoon(g, [214.06, -6291.52], [214.53, -6298.38])
  for (let j = 0; j < 4; j++) boat(g, world, 195 + j * 11.34, -6307.4, 0.102, 10.45, 77 + j, true)
  for (const [x, z, h] of [
    [167, -6921, 5.21],
    [155, -6908, 3.17],
    [115, -6859, 6.282],
    [94, -6834, 4.67],
    [57, -6787, 4.983],
    [47, -6778, 4.316],
    [303, -6786, 6.11],
    [307, -6856, 6.838],
    [305, -6881, 6.123],
  ]) {
    tree(g, x, z, h, Math.round(x * 3), false, false)
  }
  sea(g, first)
  marineYard(g, world)
  g.path(
    [
      [5.4, -6482.36],
      [19.72, -6561.7],
      [11.12, -6576.84],
    ],
    0.86,
    0.049,
    0x8d796b,
    types.paving,
  )
  const f = facade(g, 82.1, -6304.18, Math.PI - 0.033)
  f.box(0, 1.222, 0, 6.149, 2.562, 0.547, 0x656257, types.limestone)
  f.sign(111, 0, 1.684, -0.372, 5.754, 1.083)
  world.block(82.1, -6304.18, 6.15, 0.57, 2.563)
}

// Upper structure adapted from the original neighbourhood landmark. Inspect
// the 2021 lighthouse views by Canmenwalker and Ontario-00638/00634.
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
function sash(g: Batch, x: number, z: number, yaw: number, y: number, w: number, h: number, trim = white) {
  const { box } = facade(g, x, z, yaw)
  box(0, y, 0, w + 0.16, h + 0.17, 0.14, trim)
  box(0, y, -0.08, w, h, 0.05, 0x45616d, types.window)
  box(0, y, -0.115, w, 0.053, 0.045, trim)
  for (const s of sides) box((s * w) / 6, y, -0.115, 0.035, h, 0.045, trim)
  box(0, y - h / 2 - 0.09, -0.04, w + 0.23, 0.115, 0.28, trim)
}
function railing(g: Batch, a: V, b: V, c: number, h = 1) {
  const count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.23)
  const pos = (i: number, y: number): V => [
    a[0] + ((b[0] - a[0]) * i) / count,
    a[1] + y,
    a[2] + ((b[2] - a[2]) * i) / count,
  ]
  for (const y of [0.08, h - 0.12, h]) g.rod(pos(0, y), pos(count, y), 0.035, c, 6)
  for (let i = 0; i <= count; i++) g.rod(pos(i, 0), pos(i, h), i % 5 ? 0.015 : 0.034, c, 5)
}
function lighthouse(g: Batch, world: World) {
  const start = g.positions.length
  const x = -190.4,
    z = -6136.05,
    yaw = -0.118
  const { p, box } = facade(g, x, z, yaw)
  // The lookout and the offices are set back from one another at the end of the bridge.
  box(-9.15, 3.08, 0, 8.6, 6.16, 8, 0xb5ada0, types.plaster)
  box(-9.15, 6.21, 0, 8.9, 0.28, 8.3, crimson)
  box(-11.9, 6.3, 1.6, 1.15, 1.8, 1.15, stone)
  box(-11.9, 7.21, 1.6, 1.27, 0.12, 1.27, crimson)
  ridge(g, -199.49, -6137.12, yaw, 8.9, 8.2, 6.32, 1.42, stone, 0xb82d33, 2.5)
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const [a, , b] = p(-12.3 + j * 2.08, 0, s * 4.02)
      for (const y of [1.74, 4.72]) sash(g, a, b, s < 0 ? yaw : yaw + Math.PI, y, 1.02, 1.4)
    }
    box(-9.18, 3.23, s * 4.12, 8.77, 0.23, 0.29, crimson)
    railing(g, p(-5.4, 3.16, 3.2 * s), p(2.26, 3.16, 3.2 * s), crimson, 1.14)
    for (const t of sides) {
      box(t > 0 ? 2.11 : -5.19, 2.15, s * 3.11, 0.55, 4.3, 0.55, stone, types.concrete)
      box(t > 0 ? 2.11 : -5.19, 4.38, s * 3.11, 0.62, 0.16, 0.62, chalk)
    }
  }
  box(-1.68, 2.98, 0, 8.1, 0.36, 6.76, stone)
  // There is an open lookout beneath the tower, framed by four piers.
  // Leave the passage open from the bridge to the riverside stairs.
  for (const v of [-1.91, 0, 1.91])
    for (const u of [-3.44, -1.33, 0.81])
      g.cylinder(...p(u, 2.749, v), 0.168, 0.058, 0xffe5a4, 8, 0.19, types.glow)
  const entrance = facade(g, x, z, yaw - halfPi)
  entrance.box(0, 1.14, 4.76, 2.747, 2.32, 0.28, 0x6d8d8a, types.smoked)
  for (const u of [-1.27, 0, 1.27]) entrance.box(u, 1.15, 4.586, 0.063, 2.313, 0.142, white)
  for (let j = 0; j < 19; j++) box(-4.478, 0.215 + j * 0.297, -2.67, 0.539, 0.048, 0.076, crimson)
  for (const d of sides) box(-4.478 + d * 0.272, 2.892, -2.67, 0.046, 5.805, 0.057, crimson)
  for (const d of sides)
    for (let j = 0; j < 3; j++) {
      const u = -4.87 + j * 3.297
      box(u, 3.724, d * 3.12, 0.369, 1.162, 0.381, stone, types.plaster)
      box(u, 4.33, d * 3.12, 0.439, 0.089, 0.445, chalk)
    }
  facade(g, x, z, yaw - halfPi).sign(70, 0, 2.945, -2.419, 3.6, 0.334)
  railing(g, p(2.13, 3.16, -3.2), p(2.13, 3.16, 3.2), crimson, 1.14)
  box(-1.55, 3.15, 0, 8.24, 0.07, 6.86, chalk)
  const corners = (y: number, r: number) => [p(-r, y, -r), p(r, y, -r), p(r, y, r), p(-r, y, r)]
  const lower = corners(3.17, 1.78),
    upper = corners(11.45, 1.12),
    deck = corners(11.96, 1.47)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.quad(lower[i], lower[j], upper[j], upper[i], white, types.plaster, 3.5, 8.3)
    g.quad(upper[i], upper[j], deck[j], deck[i], chalk)
    const f = facade(g, x, z, yaw + i * halfPi)
    railing(g, f.p(-1.31, 12.16, -1.31), f.p(1.31, 12.16, -1.31), crimson, 0.94)
    for (const [y, d, w, h] of [
      [4.42, -1.73, 1.24, 2.45],
      [9.76, -1.32, 0.78, 0.99],
    ]) {
      if (y < 5 && i !== 3) continue
      f.box(0, y, d, w + 0.23, h + 0.18, 0.32, chalk)
      if (y < 5) f.box(0, y, d - 0.184, w, h, 0.065, crimson)
      else {
        f.box(0, y, d - 0.184, w, h, 0.052, 0x416679, types.window)
        f.box(0, y, d - 0.22, 0.043, h, 0.03, white)
        f.box(0, y, d - 0.22, w, 0.043, 0.03, white)
      }
      const e = y + h / 2 + 0.11,
        r = w * 0.63
      g.tri(f.p(-r, e, d - 0.16), f.p(0, e + r * 0.72, d - 0.16), f.p(r, e, d - 0.16), chalk)
      for (const s of sides) {
        g.quad(
          f.p(0, e + r * 0.72, d - 0.37),
          f.p(s * r, e, d - 0.37),
          f.p(s * r, e, d + 0.2),
          f.p(0, e + r * 0.72, d + 0.2),
          crimson,
        )
        g.rod(f.p(0, e + r * 0.72, d - 0.37), f.p(s * r, e, d - 0.37), 0.07, crimson, 5)
      }
    }
  }
  box(0, 12.05, 0, 2.97, 0.2, 2.97, white)
  box(0, 12.18, 0, 3, 0.076, 3, crimson)
  g.cylinder(x, 12.2, z, 1, 1.03, white, 8)
  g.cylinder(x, 13.2, z, 0.97, 1.49, 0x567883, 8, 0.97, types.smoked)
  g.cylinder(x, 14.69, z, 1.17, 0.22, crimson, 8)
  g.cylinder(x, 14.9, z, 1.19, 0.72, crimson, 8, 0.015)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    g.cylinder(x + 0.97 * cos(a), 13.19, z + 0.97 * sin(a), 0.06, 1.54, white, 6)
    g.rod([x + 1.19 * cos(a), 14.92, z + 1.19 * sin(a)], [x, 15.64, z], 0.04, 0x941827, 5)
  }
  const footprint = (cx: number, cz: number, w: number, d: number): Point[] =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => {
      const [u, , v] = p(cx + a * w * 0.5, 0, cz + b * d * 0.5)
      return [u, v]
    })
  world.obstacle({ p: footprint(-9.15, 0, 8.6, 8.014), height: 7.712 })
  world.obstacle({ p: footprint(-1.68, 0, 8.12, 6.76), minHeight: 2.74, height: 3.267 })
  world.obstacle({ p: footprint(0, 0, 3.54, 3.54), minHeight: 3.15, height: 15.69 })
  for (const u of [2.11, -5.19])
    for (const d of sides) world.obstacle({ p: footprint(u, d * 3.11, 0.554, 0.554), height: 4.294 })
  g.foundation(start, x, z)
  g.ground(-196.1, -6134.31, 22.76, 10.07, 0.096, 0xcec4b2, types.paving, -0.09)
  g.ground(-209.59, -6135.73, 8.487, 9.03, 0.093, 0xc6bdae, types.concrete, -0.12)
  flag(g, -208, -6134, 9, 0.66)
  bench(g, -211, -6133, 0.09)
  planter(g, -208, -6140, 2.8, 1.3, 129)
  towerTerrace(g, world)
}

function towerTerrace(g: Batch, world: World) {
  const first = g.positions.length
  const deck = 78.42 - 74.1
  const f = facade(g, -179.75, -6133.82, -halfPi - 0.051)
  // The grass falls steeply beneath this landing. Give the whole apron the
  // same level reference as the mural and the Lakeshore bridge's west end.
  g.box(-182.65, deck - 0.115, -6133.99, 6.115, 0.41, 11.233, 0xb6b2a3)
  g.ground(-182.71, -6133.99, 6.177, 11.23, deck + 0.104, 0xccc3b5, types.paving)
  g.box(-182.5, 2.27, -6128.467, 5.68, 4.067, 0.314, 0x9e9b8f, 0, types.concrete)
  // The retaining wall faces the river, south of the roadway. Use an
  // original painted lake-and-lighthouse motif on its exposed lower level.
  f.box(0, 2.267, 0, 11.79, 4.058, 0.409, 0x767c7a, types.plaster)
  f.box(0, deck, 0.007, 11.99, 0.175, 0.62, stone)
  const waves = [0x345879, 0x4d7891, 0x5c8a9d, 0x84a9b4, 0x75a5b0, 0x7babbd, 0x6899ba, 0x90b8c4]
  const pt = (i: number, j: number): V =>
    f.p(-5.699 + i * 0.709, 0.401 + j * 0.455 + sin(j * 0.992 + i * 0.586) * 0.109, -0.216)
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 16; i++) g.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), waves[j])
  for (let i = 0; i < 39; i++) {
    const u = -5.435 + ((i * 731) % 103) * 0.102
    f.box(u, 0.53 + 0.34 * (i % 8), -0.225, 0.31 + (i % 6) * 0.09, 0.041, 0.016, i % 2 ? 0xb9d0cf : 0x3e7c90)
  }
  g.quad(
    f.p(-2.931, 1.632, -0.251),
    f.p(-1.531, 1.632, -0.251),
    f.p(-1.954, 3.305, -0.251),
    f.p(-2.509, 3.305, -0.251),
    white,
  )
  f.box(-2.23, 1.65, -0.288, 1.61, 0.105, 0.075, 0x573538)
  f.box(-2.23, 3.415, -0.273, 0.592, 0.327, 0.068, 0x1f3952)
  g.tri(f.p(-2.658, 3.584, -0.31), f.p(-1.817, 3.584, -0.31), f.p(-2.23, 3.824, -0.31), crimson)
  // A small skiff crosses the lower bank of painted waves.
  g.quad(
    f.p(-0.85, 1.806, -0.27),
    f.p(1.31, 1.641, -0.27),
    f.p(0.92, 1.365, -0.27),
    f.p(-0.37, 1.479, -0.27),
    0x273f4e,
  )
  g.tri(f.p(-0.253, 1.728, -0.285), f.p(0.355, 1.718, -0.285), f.p(0.088, 2.301, -0.285), 0x6c5358)
  g.rod(f.p(-0.63, 1.156, -0.298), f.p(0.302, 1.974, -0.298), 0.027, 0x284256, 4)
  // Red service door, divided leaves and lintel at the foot of the stair.
  f.box(-4.49, 1.59, -0.302, 1.797, 2.44, 0.118, 0x402d2b)
  for (const d of sides) {
    f.box(-4.49 + d * 0.413, 1.588, -0.376, 0.799, 2.344, 0.064, 0x962930)
    f.box(-4.49 + d * 0.089, 1.51, -0.438, 0.023, 0.298, 0.064, stone)
  }
  f.box(-4.07, 2.043, -0.421, 0.258, 0.411, 0.016, 0xd8e3df)
  f.box(-4.49, 2.944, -0.422, 1.906, 0.182, 0.364, stone)
  f.box(-4.49, 3.257, -0.289, 1.62, 0.439, 0.133, 0xb4af93, types.limestone)
  for (let i = 0; i <= 5; i++) {
    const u = -5.718 + i * 2.243
    f.box(u, deck + 0.524, 0, 0.356, 1.219, 0.383, 0xbeae9c, types.limestone)
    f.box(u, deck + 1.163, 0, 0.448, 0.141, 0.48, chalk)
  }
  railing(g, f.p(-5.707, deck + 0.086, 0), f.p(5.487, deck + 0.086, 0), crimson, 0.91)
  world.obstacle({
    p: [
      [-179.68, -6139.48],
      [-179.181, -6139.48],
      [-179.729, -6128.686],
      [-180.329, -6128.686],
    ],
    height: 1.187,
  })
  const lip = facade(g, -183.267, -6139.542, -0.012)
  lip.box(0.771, 2.28, 0, 5.977, 4.052, 0.267, 0xc4bcad, types.limestone)
  for (const u of [-1.4, 0.849, 3.356]) {
    lip.box(u, deck + 0.517, 0, 0.373, 1.188, 0.362, stone)
    lip.box(u, deck + 1.129, 0, 0.446, 0.098, 0.453, chalk)
  }
  railing(g, lip.p(-1.423, deck + 0.045, 0), lip.p(3.406, deck + 0.045, 0), crimson, 0.95)
  // OSM steps run from (-187.5,-6143.5) up to (-186,-6139).
  const stair = facade(g, -187.5, -6143.5, 0.322)
  for (let i = 0; i < 14; i++) {
    const a = (i + 0.5) / 14,
      d = a * 4.744
    const [x, , z] = stair.p(0, 0, d)
    stair.box(0, Math.max(1.1, elevation(x, z) - waterline) - 0.064, d, 2.071, 0.345, 0.357, 0xbcb7aa)
  }
  for (const d of sides) {
    const a = stair.p(d, 3.152, 0),
      b = stair.p(d, 5.315, 4.753)
    g.rod(a, b, 0.045, crimson, 6)
    for (let i = 0; i <= 13; i++) {
      const t = i / 13
      g.rod(
        stair.p(d, 2.075 + t * 2.162, t * 4.753),
        stair.p(d, 3.15 + t * 2.162, t * 4.753),
        0.032,
        crimson,
        5,
      )
    }
  }
  riprap(
    g,
    [
      [-173.55, -6141.39],
      [-174.87, -6133.38],
      [-175.924, -6128.35],
    ],
    0.543,
    3,
    1.11,
    285,
  )
  const bank = facade(g, -173.73, -6146.66, -halfPi + 0.066)
  bank.box(0, 0.427, 0, 10.97, 0.815, 0.484, 0x62584c, types.panel)
  bank.box(0, 0.865, 0, 11.084, 0.151, 0.607, 0xbeafa2, types.limestone)
  for (let i = 0; i < 6; i++) bank.box(-5.417 + i * 2.16, 1.366, 0, 0.062, 1.05, 0.073, iron)
  for (const y of [1.332, 1.881]) bank.box(0, y, 0, 10.981, 0.055, 0.056, iron)
  sea(g, first)
  const path: Point[] = [
    [-178.995, -6138.348],
    [-177.365, -6139.493],
    [-176.4, -6141.757],
    [-176.92, -6145.4],
    [-184.59, -6146.19],
    [-187.5, -6143.5],
  ]
  g.path(path, 1.526, 0.071, 0x969389, types.concrete)
  g.path(
    [
      [-176.56, -6141.496],
      [-175.32, -6147.814],
      [-174.909, -6152.19],
    ],
    2.72,
    0.069,
    0x8f8f84,
    types.concrete,
  )
  for (const [x, z, h] of [
    [-189.74, -6148.88, 5.52],
    [-181.23, -6146.257, 4.886],
    [-197.82, -6153.3, 8.111],
    [-186.64, -6154.92, 6.315],
    [-213.51, -6148.66, 8.83],
    [-222.49, -6152.3, 8.944],
    [-214.18, -6102.64, 7.772],
    [-207.47, -6104.2, 7.938],
  ]) {
    const start = g.positions.length
    tree(g, x, z, h, Math.round(-x * 5))
    g.foundation(start, x, z)
  }
  for (const [x, z] of [
    [-195.4, -6144.6],
    [-192.36, -6143.4],
    [-189.94, -6143.55],
    [-195.9, -6147.7],
    [-184.5, -6146.1],
  ]) {
    tree(g, x, z, 2.42 + 0.762 * sin(x), Math.round(-x * 2), false, false)
  }
}

// Five paired bell lamps and outward-facing slatted seats line the timber
// jetty. This is the view in Ian Muttoo's "Symmetry (4467833708)".
function bell(g: Batch, x: number, z: number, yaw: number, base: number, h = 7.975) {
  const { p, box } = facade(g, x, z, yaw)
  g.cylinder(x, base - 0.427, z, 0.199, 1.587, iron, 7, 0.141)
  g.cylinder(x, base + 1.08, z, 0.102, h - 1.055, iron, 7, 0.063)
  g.cylinder(x, base + 0.076, z, 0.278, 0.208, iron, 8, 0.206)
  box(-0.39, base + h - 1.024, 0, 0.969, 0.064, 0.064, iron)
  box(-0.836, base + h - 1.183, 0, 0.063, 0.329, 0.069, iron)
  box(0.241, base + h - 2.411, 0, 0.93, 0.035, 0.035, iron)
  g.rod(p(-0.678, base + h - 1.07, 0), p(0, base + h - 0.221, 0), 0.022, iron, 4)
  g.cylinder(...p(-0.836, base + h - 1.574, 0), 0.273, 0.337, iron, 9, 0.093)
  g.cylinder(...p(-0.836, base + h - 1.602, 0), 0.323, 0.058, 0x303a42, 9, 0.267)
  g.cylinder(...p(-0.836, base + h - 1.626, 0), 0.239, 0.028, 0xffefd2, 9, 0.239, types.glow)
}

function villagePier(g: Batch, world: World) {
  const start = g.positions.length
  const base = 76.05 - 74.1
  const f = facade(g, -106.5, -6165, 3.09475)
  for (const d of sides) {
    for (let i = 0; i < 5; i++) {
      const v = 17.55 + 10.64 * i
      const [x, , z] = f.p(d * 2.29, 0, v)
      bell(g, x, z, d > 0 ? 0.047 : Math.PI + 0.047, base)
      world.block(x, z, 0.261, 0.26, 8.21)
    }
    for (const v of [19.395, 22.36, 25.325, 30.2, 33.165, 36.13, 41.164, 44.129, 47.094]) {
      const u = 2.36 * d
      for (const side of sides) {
        f.box(u, base + 0.22, v + side * 0.94, 0.527, 0.47, 0.106, iron)
        f.box(u - 0.211 * d, base + 0.69, v + side * 0.94, 0.094, 0.558, 0.084, iron)
      }
      for (let j = 0; j < 3; j++) {
        f.box(u + d * (0.154 * j - 0.158), base + 0.474, v, 0.154, 0.067, 2.362, 0xb6b6af)
        f.box(u - 0.221 * d, base + 0.641 + j * 0.137, v, 0.067, 0.107, 2.362, 0xb6b6af)
      }
    }
  }
  // Safety ring and narrow rescue ladder by the lower end.
  for (let i = 0; i < 16; i++) {
    const pt = (j: number) =>
      f.p(1.489 + 0.293 * cos((j * tau) / 16), base + 1.289 + 0.293 * sin((j * tau) / 16), 58.913)
    g.rod(pt(i), pt(i + 1), 0.091, i % 4 ? 0xcb4121 : white, 6)
  }
  f.box(1.497, base + 0.856, 58.978, 0.082, 1.81, 0.082, silver)
  // Curved floating dock 149418012 in the lee of the bridge.
  const curve: Point[] = [
    [-26.31, -6252.29],
    [-28.31, -6203.17],
    [-28.54, -6184.37],
    [-31.17, -6172.67],
    [-37.61, -6162.81],
    [-46.78, -6155.97],
    [-58.25, -6152.94],
    [-69.24, -6153.88],
    [-79.62, -6158.47],
    [-88.08, -6166.75],
    [-92.5, -6173.96],
  ]
  for (let i = 1; i < curve.length; i++) pontoon(g, curve[i - 1], curve[i], 1.682)
  pier(g, world, [-66.8, -6239.64], [-68.22, -6204.37], 96, 4, sides, 8.824, 0.81)
  pier(g, world, [-62.7, -6204.25], [-28.31, -6203.17], 97, 4, [1], 8.281, 0.762)
  pontoon(g, [-63.82, -6186.24], [-62.7, -6204.25])
  pontoon(g, [-62.7, -6204.25], [-68.22, -6204.37])
  for (const [i, [x, z, yaw]] of [
    [-81.86, -6174.62, -2.5],
    [-75.1, -6169.02, -2.526],
    [-67.257, -6164.272, -2.944],
    [-56.681, -6162.718, 2.978],
    [-44.28, -6169.39, 2.67],
    [-38.714, -6184.31, -1.503],
    [-43.017, -6217.39, -1.574],
    [-42.537, -6234.5, -1.574],
  ].entries()) {
    boat(g, world, x, z, yaw, 10.7, i + 19, i % 3 !== 0)
  }
  sea(g, start)
}

// Hipped waterside dining room and service wings. The 1 m roof survey shows
// the western high bay, flat east kitchen and a smaller roof beside the patio.
function snugHarbour(g: Batch, world: World) {
  const b = world.city.buildings.find((b) => b.id === 116296003)
  if (!b) return
  const start = g.positions.length
  g.polygon(b, 4.371, 0xb58a6e, types.brick, -0.16, 0x796654)
  world.obstacle({ ...b, height: 4.594 })
  const roof = 0x45665c
  ridge(g, -57.55, -6281.756, 0.073, 33.267, 22.746, 4.342, 4.681, stone, roof, 8.952)
  ridge(g, -63.52, -6293.438, 0.073, 13.71, 15.468, 4.252, 2.048, stone, roof, 6.21)
  const f = facade(g, -57.55, -6281.756, 0.073)
  f.box(-1.894, 9.074, 0, 10.517, 2.192, 8.283, 0xd0b991, types.panel)
  f.box(-1.894, 9.307, 0, 10.693, 1.417, 8.461, 0x5b777e, types.smoked)
  ridge(g, -59.42, -6281.62, 0.073, 11.543, 8.838, 10.142, 1.915, stone, roof, 4.496)
  world.block(-57.79, -6281.9, 18.436, 12.99, 9.19)
  world.block(-59.422, -6281.62, 10.714, 8.536, 12.117)
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    const { x, z, w, yaw } = strip(b.p[(i + 1) % b.p.length], b.p[i])
    const a = facade(g, x, z, yaw)
    a.box(0, 4.336, -0.131, w + 0.353, 0.364, 0.576, roof)
    if (w < 5.43) continue
    const n = Math.max(1, Math.round(w / 3.535))
    for (let j = 0; j < n; j++) {
      const c = w * ((j + 0.5) / n - 0.5)
      a.box(c, 1.937, -0.113, w / n - 0.326, 2.628, 0.252, 0x698287, types.smoked)
      a.box(c, 1.793, -0.289, w / n - 0.268, 0.092, 0.118, white)
      a.box(c, 1.898, -0.294, 0.084, 2.516, 0.127, white)
      a.box(c, 3.352, -0.486, w / n - 0.222, 0.226, 0.996, 0x254a43)
    }
    if (i === 12 || i === 13 || i === 2) a.sign(110, 0, 3.962, -0.67, Math.min(9.97, w - 0.712), 1.098)
  }
  g.foundation(start, -57.522, -6281.47)
  // A row of sunshades and tables just back from the river walk.
  for (let i = 0; i < 4; i++) {
    const x = -76.52 + i * 0.451,
      z = -6275.62 - i * 4.391
    g.cylinder(x, 0.07, z, 0.067, 2.36, 0x595047, 6)
    g.cylinder(x, 0.827, z, 0.726, 0.122, teak, 9)
    g.cylinder(x, 2.399, z, 1.698, 0.537, i % 2 ? 0x8e3628 : 0xe4d5b2, 8, 0.045)
  }
}

// High-rise on the opposite bank behind the Port Credit river bend. The
// surveyed main roof is 54 m and its raised central core is close to 60 m.
function riverTower(g: Batch, world: World) {
  const b = world.city.buildings.find((b) => b.id === 32803956)
  if (!b) return
  const first = g.positions.length
  g.polygon(b, 54.017, 0xc4b499, types.condo, -0.093, 0x868580)
  world.obstacle({ ...b, height: 54.22 })
  for (let i = 0; i < 4; i++) {
    const f = strip(b.p[(i + 1) % 4], b.p[i])
    const { box } = facade(g, f.x, f.z, f.yaw)
    box(0, 54.18, 0, f.w + 0.138, 0.441, 0.413, 0xe6ded0)
    if (i % 2 === 0) {
      box(0, 26.956, -0.21, 5.731, 54.335, 0.572, 0xa89984, types.panel)
      for (const s of sides) box(2.66 * s, 26.956, -0.49, 0.183, 54.352, 0.142, white)
    }
    for (const d of sides)
      for (let j = 1; j <= 17; j++) {
        const y = j * 3.013,
          u = d * f.w * 0.304
        box(u, y, -0.647, 9.554, 0.23, 1.465, 0xdfd6c4)
        box(u, y + 0.614, -1.318, 9.412, 0.934, 0.09, 0x697470, types.railing)
      }
  }
  const { box } = facade(g, -189.546, -6406, 0.391)
  box(0, 57.006, 0, 17.128, 6.124, 19.238, 0xa69b86, types.panel)
  box(0, 60.097, 0, 17.428, 0.328, 19.574, chalk)
  box(-3.216, 60.951, 2.316, 4.871, 1.761, 6.247, 0x828781)
  world.block(-189.54, -6406, 19.158, 20.41, 60.966)
  g.foundation(first, -189.54, -6406)
}

function parkSign(g: Batch, world: World, x: number, z: number, yaw: number, id: number, w: number) {
  const { box, sign } = facade(g, x, z, yaw)
  for (const d of sides) box(d * w * 0.385, 0.815, 0, 0.14, 1.684, 0.181, iron)
  sign(id, 0, 1.321, -0.119, w, 0.731)
  world.block(x, z, Math.abs(cos(yaw)) * w + 0.137, Math.abs(sin(yaw)) * w + 0.137, 1.75)
}
function parkland(g: Batch, world: World) {
  // OSM seating around Saddington's two ponds, the shoreline promenade,
  // and the rounded head of Credit Village Marina.
  const seating: Point[] = [
    [-218.9, -6680.13],
    [-189.74, -6646.79],
    [-178.82, -6666.74],
    [-179.76, -6661.95],
    [-198.37, -6625.93],
    [-213.15, -6585.11],
    [-225.37, -6566.69],
    [-314.07, -6700.27],
    [-266.72, -6685.48],
    [-397.78, -6586.11],
    [-195.11, -6659.37],
    [-191.54, -6639.48],
    [-23.18, -6152.77],
    [-96.43, -6151.09],
    [-100.2, -6156.01],
    [-92.7, -6147.05],
    [-87.91, -6144.01],
    [-311, -6537.98],
    [-310.77, -6540.82],
    [-305.29, -6543.8],
    [-307.79, -6543.75],
    [-301.84, -6541.18],
    [-307.8, -6534.63],
    [-9.33, -6255.37],
    [-10.29, -6245.34],
  ]
  for (const [x, z] of seating) {
    const a = z > -6300 ? Math.atan2(x + 60, z + 6193) : z < -6630 ? 0.645 : Math.atan2(x + 315, z + 6626)
    bench(g, x, z, a)
    g.ground(x, z, 2.397, 1.325, 0.053, 0xbcb29e, types.paving, a)
  }
  // J.C. Saddington Park's central fountain. Thin parabolic fans with
  // individual droplets, placed on water polygon 32803960.
  const x = -315.14,
    z = -6623.51
  const start = g.positions.length
  const rand = random(526)
  for (let j = 0; j < 54; j++) {
    const yaw = 2.4 * j,
      r = 1.84 + rand() * 4.883,
      h = 4.477 - r * 0.39 + rand() * 0.465
    const p = (t: number): V => [x + cos(yaw) * t * r, 0.015 + 4 * t * (1 - t) * h, z + sin(yaw) * t * r]
    for (let i = 0; i < 9; i++) {
      const [a, y, b] = p(i / 9),
        [c, v, d] = p((i + 1) / 9)
      if (i < 4) g.quad([a - 0.025, y, b], [a + 0.025, y, b], [c + 0.026, v, d], [c - 0.026, v, d], 0xe4eff1)
      for (let k = 0; k < 2; k++) {
        const u = a + (rand() - 0.5) * 0.444,
          q = b + (rand() - 0.5) * 0.397
        g.tri([u - 0.039, y, q], [u + 0.044, y, q + 0.054], [u, y + 0.094, q - 0.051], 0xd7f0f4)
      }
    }
  }
  g.foundation(start, x, z)
  const grove: Point[] = [
    [-339, -6597],
    [-354, -6611],
    [-301, -6595],
    [-287, -6634],
    [-398, -6662],
    [-260, -6639],
    [-236, -6672],
    [-203, -6664],
    [-264, -6544],
    [-299, -6567],
    [-403, -6542],
    [-323, -6664],
    [-347, -6654],
    [-370, -6605],
    [-402, -6602],
    [-381, -6587],
    [-338, -6686],
    [-319, -6699],
    [-288, -6656],
    [-191, -6671],
    [-185, -6644],
    [-234, -6693],
    [-81, -6144],
    [-85, -6141],
    [-32, -6152],
    [-19, -6171],
    [-17, -6210],
    [-12, -6231],
    [-17, -6252],
    [-57, -6372],
    [-35, -6401],
    [-14, -6479],
    [-69, -6351],
    [-63, -6332],
    [-60, -6311],
    [-52, -6312],
    [-41, -6297],
    [-29, -6260],
  ]
  for (const [i, [u, v]] of grove.entries()) {
    if (world.blocked(u, v, 0, 1) || world.onRoad(u, v, 1.23)) continue
    tree(g, u, v, 5.92 + rand() * 6.43, 126 + i, false, false)
    world.block(u, v, 0.244, 0.244, 4.122)
  }
  parkSign(g, world, -322.4, -6502.14, Math.PI - 0.071, 112, 5.066)
  parkSign(g, world, -49.61, -6140.28, Math.PI - 0.14, 113, 4.624)
  parkSign(g, world, -114.29, -6167.37, 0.923, 115, 3.49)
  parkSign(g, world, -203.24, -6131.404, Math.PI - 0.118, 118, 3.052)
}

export function portWaterfront(g: Batch, world: World) {
  lighthouse(g, world)
  villagePier(g, world)
  snugHarbour(g, world)
  riverTower(g, world)
  const first = g.positions.length
  quay(g, [
    [-173.44, -6141.18],
    [-166, -6246],
    [-150.5, -6250],
    [-146.5, -6271.5],
    [-146.5, -6290.5],
    [-137.5, -6290.5],
    [-135.5, -6377.5],
  ])
  quay(g, [
    [-120.5, -6165],
    [-116.5, -6171.5],
    [-113.7, -6173.61],
    [-110.3, -6174.8],
  ])
  quay(
    g,
    [
      [-102.98, -6173.15],
      [-98.16, -6169.34],
      [-95, -6165],
      [-96.5, -6164],
      [-92, -6157],
      [-87, -6152.5],
      [-79, -6147],
      [-70.5, -6144],
      [-53.5, -6144.5],
      [-40.5, -6152],
      [-33, -6160],
      [-28, -6167.5],
      [-25, -6177],
      [-22, -6203],
      [-21.5, -6260],
      [-85, -6264],
      [-87, -6266.5],
      [-85, -6274.5],
      [-83, -6275],
      [-76.5, -6349.5],
      [-10.5, -6481.5],
      [-3, -6510],
      [0, -6532.5],
    ],
    0.859,
  )
  armour(
    g,
    [
      [-512, -6752],
      [-457, -6741],
      [-422, -6754],
      [-401, -6764],
      [-337, -6727],
      [-293, -6717],
      [-272, -6720],
      [-238, -6710],
      [-215, -6694],
    ],
    4.38,
    4.316,
    9,
  )
  armour(
    g,
    [
      [-187, -6711],
      [-203, -6723],
      [-196, -6731],
      [-177, -6724],
      [-164, -6691],
      [-171, -6643],
      [-181, -6610],
      [-164, -6599],
      [-157, -6588],
      [-163, -6581],
      [-191, -6599],
    ],
    5.411,
    3.684,
    31,
  )
  armour(
    g,
    [
      [-193, -6598],
      [-202.5, -6479],
      [-166, -6462],
      [-143, -6441],
      [-116, -6421],
      [-135, -6377],
    ],
    4.317,
    4.13,
    25,
  )
  armour(
    g,
    [
      [-1.64, -6620],
      [-15.23, -6652],
      [-28.6, -6684],
      [-23.1, -6688.9],
    ],
    6.952,
    3.315,
    16,
  )
  navigationLight(g, -184.16, -6723.31, crimson, 4.516)
  sea(g, first)
  parkland(g, world)
}
