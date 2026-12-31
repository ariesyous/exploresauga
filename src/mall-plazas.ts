import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { bench, planter, tree } from './props.ts'
import { facade, silver, jade, chalk, charcoal } from './architecture.ts'
import type { World, Point } from './world.ts'

const glass = types.curtain
const black = 0x252526

// The white cut-out wordmark is mounted on a narrow rail, above the canopy.
export function wordmark(
  g: Batch,
  { box, p }: ReturnType<typeof facade>,
  u: number,
  y: number,
  v: number,
  w: number,
) {
  const h = w * 0.145
  box(u, y - h * 0.52, v + 0.14, w + 0.44, 0.103, 0.18, 0x697175)
  g.quad(
    p(u - w / 2, y - h / 2, v),
    p(u + w / 2, y - h / 2, v),
    p(u + w / 2, y + h / 2, v),
    p(u - w / 2, y + h / 2, v),
    14 << 16,
    types.sign,
  )
}

// The fine aluminum stile and push plates need to be legible at walking height.
export function doors({ box }: ReturnType<typeof facade>, u: number, v: number, count: number) {
  const w = count * 1.27
  box(u, 1.88, v + 0.13, w, 3.75, 0.3, 0x51717a, glass)
  for (let i = 0; i <= count; i++) {
    const s = u + (i - count / 2) * 1.27
    box(s, 1.84, v - 0.074, 0.094, 3.69, 0.126, silver)
    if (i === count) continue
    box(s + 0.635, 1.04, v - 0.121, 1.2, 0.075, 0.075, silver)
    box(s + (i % 2 ? 0.19 : 1.08), 1.33, v - 0.18, 0.048, 0.79, 0.054, chalk)
  }
  for (const h of [0.17, 2.82, 3.64]) box(u, h, v - 0.077, w + 0.12, 0.135, 0.16, silver)
}

export function doorway(g: Batch, [x, z]: Point, yaw: number, number: number) {
  const f = facade(g, x, z, yaw),
    { box, sign } = f
  box(0, 2, 0.34, 12, 4, 1.05, 0x738e94, glass)
  doors(f, 0, -0.24, 8)
  box(0, 4.13, -0.68, 13.8, 0.46, 4.82, silver)
  box(0, 3.87, -0.68, 13.3, 0.09, 4.61, charcoal)
  for (const u of [-5.9, 5.9]) box(u, 1.95, -1.46, 0.18, 3.9, 0.18, silver)
  for (let j = -3; j <= 3; j++) box(j * 1.75, 3.816, -2.35, 0.21, 0.026, 0.21, 0xfff6d4, types.glow)
  if (number === 3) {
    for (let j = 0; j < 20; j++) {
      const u = (j - 9.5) * 0.707
      box(u, 4.05, -3.26 + 0.011 * u * u, 0.765, 0.77, 0.42, 0xc3c3bc)
    }
    wordmark(g, f, 0, 5.04, -3.45, 7.4)
  } else if (number === 7) {
    box(0, 4.19, -3.17, 13.8, 0.46, 0.27, black)
    wordmark(g, f, 0, 4.99, -3.23, 7.4)
  } else if (number !== 1) wordmark(g, f, 0, 4.96, -3, 7.4)
  sign([1, 3, 7, 8, 9].indexOf(number) + 27, 5.15, 3.07, -1.59, 1.14, 1.48)
}

function flowerPot(g: Batch, world: World, x: number, z: number) {
  g.cylinder(x, 0.045, z, 0.44, 0.67, 0xb7aea1, 12, 0.62)
  g.cylinder(x, 0.696, z, 0.65, 0.09, chalk, 12)
  for (let j = 0; j < 18; j++) {
    const a = j * 2.4
    g.ball(
      x + 0.52 * sin(a),
      0.75 + sin(2 * j) * 0.107,
      z + 0.52 * cos(a),
      0.21,
      0.18,
      0.21,
      [0xf35286, 0xffe1e4, 0x5a7d36, 0xa11b50][j % 4],
      5,
      3,
    )
    if (j % 2) continue
    const stem: V = [x, 1.3, z],
      mid: V = [x + 0.47 * cos(a), 1.8 + 0.2 * sin(j), z + 0.47 * sin(a)]
    g.rod([x, 0.64, z], mid, 0.022, 0x4d7024, 4)
    for (const s of [-1, 1])
      g.tri(
        stem,
        [mid[0] - s * 0.14 * sin(a), mid[1], mid[2] + s * 0.14 * cos(a)],
        [x + 0.88 * cos(a), 1.29 + 0.45 * sin(j), z + 0.88 * sin(a)],
        j % 4 ? 0x67923f : 0x89a345,
      )
  }
  world.block(x, z, 1.1, 1.1, 0.9)
}

// Entrance 4 on Duke of York. OSM ways 1502742683 and 1502742685 describe
// the inner and outer curves. The glazed wall flares outward under the eave.
export function cityside(g: Batch, world: World) {
  const inner = world.city.mallParts.find((p) => p.id === 1502742683)!
  const outer = world.city.mallParts.find((p) => p.id === 1502742685)!
  const cx = 165.8,
    cz = 355.38
  const point = (i: number, y: number, r: number): V => {
    const a = 2.74 + i * 0.067
    return [cx + r * cos(a), y, cz + r * sin(a)]
  }
  g.polygon(inner, 16.3, 0x8ba4a7, glass, 0)
  g.polygon(outer, 17.6, 0xc8c8c1, types.panel, 17.27)
  world.obstacle({ ...inner, height: 18 })
  const skirt: Point[] = []
  for (let i = 0; i < 43; i++) {
    const a = point(i, 0.05, 20.98),
      b = point(i + 1, 0.05, 20.98),
      c = point(i + 1, 16.48, 23.8),
      d = point(i, 16.48, 23.8)
    skirt.push([a[0], a[2]])
    g.quad(a, b, c, d, 0x8fb3aa, glass, 1.65, 16.2)
    g.rod(a, d, 0.064, silver, 5)
    for (const h of [1.02, 5.4, 10.8, 16.26]) {
      const r = 21 + h * 0.172
      g.rod(point(i, h, r), point(i + 1, h, r), 0.067, silver, 4)
    }
    for (const h of [1.02, 5.4, 10.8]) {
      const lo = i % 2 === 0 ? h : h + 2.7
      const hi = i % 2 === 0 ? h + 2.7 : h
      g.rod(point(i, lo, 21.03 + lo * 0.172), point(i + 1, hi, 21.03 + hi * 0.172), 0.023, 0x8e9b9a, 4)
    }
    g.rod(point(i, 16.39, 23.8), point(i, 16.36, 26.3), 0.028, 0x52504e, 4)
    g.quad(d, c, point(i + 1, 16.4, 26.3), point(i, 16.4, 26.3), 0x7d7e7c)
    g.quad(
      point(i, 16.4, 26.3),
      point(i + 1, 16.4, 26.3),
      point(i + 1, 17.6, 26.3),
      point(i, 17.6, 26.3),
      chalk,
      types.panel,
      1.7,
      1.1,
    )
    g.tri([cx, 17.6, cz], point(i, 17.6, 26.3), point(i + 1, 17.6, 26.3), 0xb9bdbe, types.roofing)
    if (i % 4 === 1) {
      const [x, y, z] = point(i, 16.3, 25.16)
      g.cylinder(x, y, z, 0.16, 0.12, 0xfff4d8, 8, 0.16, types.glow)
    }
  }
  world.obstacle({ p: skirt, height: 17.7 })
  // The rounded door pod has a smaller silver visor, offset to the west.
  const f = facade(g, 140.4, 349.6, 0.715)
  f.box(0, 2.12, 2.37, 14.1, 4.24, 4.88, 0x6f939b, glass)
  doors(f, 0, -0.18, 6)
  g.cylinder(146.6, 3.94, 355.9, 11.6, 1.13, 0xe3e6e7, 48, 11.6, types.panel)
  g.cylinder(146.6, 3.93, 355.9, 11.67, 0.095, 0x889495, 48)
  wordmark(g, f, -3.52, 5.65, -1.51, 7.5)
  const marker = facade(g, 130.3, 353.4, 0.785)
  marker.box(0, 1.28, 0, 0.78, 2.56, 0.22, 0x243843)
  marker.sign(50, 0, 2.07, -0.16, 0.69, 0.78)
  for (const [a, b] of [
    [
      [0.23, 4.95],
      [-0.43, 4.28],
    ],
    [
      [-0.43, 4.28],
      [0.47, 4.28],
    ],
    [
      [0.23, 4.95],
      [0.23, 4.08],
    ],
  ])
    g.rod(f.p(a[0], a[1], -2.87), f.p(b[0], b[1], -2.87), 0.065, 0x777d7e, 5)
  // A panelled return wall and the diamond relief around the west plaza.
  const side = facade(g, 134.1, 362.65, -0.012)
  side.box(0, 8.65, 0.16, 26.2, 17.3, 0.52, 0xb7a898, types.panel)
  for (let i = 0; i < 5; i++) side.box(1, 3.1 + i * 2.69, -0.155, 24.8, 0.16, 0.11, 0x897d73)
  side.box(-6.8, 9.4, -0.52, 11.8, 10.8, 0.77, 0xbcafa3)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const u = -11.2 + i * 2.95,
        h = 5.8 + j * 3.6
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          g.rod(side.p(u + s * 1.48, h, -0.93), side.p(u, h + t * 1.8, -0.93), 0.025, 0x817870, 4)
    }
  // Light and dark bands in the pedestrian paving follow the cityside axis.
  const approach = facade(g, 141.3, 348, 1.25)
  for (let i = 0; i < 7; i++) {
    const [x, , z] = approach.p(0, 0, -2 - i * 3.9)
    g.ground(x, z, 26, 0.23, 0.049, 0x8f8880, types.paving, 1.25)
  }
  flowerPot(g, world, 130.6, 346.1)
  flowerPot(g, world, 135.2, 342.5)
  flowerPot(g, world, 147.3, 336.7)
  for (const z of [333, 356]) bench(g, 121.6, z, 1.2)
}

export function foodDistrict(g: Batch, world: World) {
  const f = facade(g, 211.5, 556, 2.36),
    { box, sign } = f
  box(0, 6.92, 1.98, 41, 13.84, 4.4, 0x8b5746, types.brick)
  box(0, 13.89, 1.91, 41.4, 0.34, 4.68, 0xd6d4c8)
  box(0, 6.29, -0.34, 13, 12.58, 0.63, 0x293638, glass)
  box(0, 4.33, -1.55, 13.24, 0.41, 2.67, 0x2a2b2b)
  for (let i = -3; i <= 3; i++) box(i * 2, 8.51, -0.72, 0.075, 7.36, 0.18, black)
  box(0, 11.4, -0.75, 12.8, 2.34, 0.29, black)
  wordmark(g, f, 0, 11.45, -0.94, 8.6)
  doors(f, 0, -0.77, 6)
  for (const u of [-6.46, 6.46]) box(u, 6.33, -0.82, 0.21, 12.66, 0.37, black)
  box(13.86, 6.8, -0.4, 12.1, 13.44, 0.51, 0x342f30, types.panel)
  for (let i = 0; i < 7; i++) box(9.56 + i * 1.42, 5.17, -0.74, 1.35, 8.41, 0.31, 0xa3a1a0)
  sign(19, 13.83, 5.92, -0.98, 9.61, 1.55)
  for (let i = 0; i < 14; i++) box(-19.6 + i * 0.78, 9, -0.32, 0.25, 7.48, 0.34, 0x67433e)
  sign(47, -12.18, 10.16, -0.58, 3.46, 2.97)
  sign(46, -8.72, 10.18, -0.58, 3.27, 1.54)
  box(-13.5, 2.44, -0.61, 12.86, 4.88, 0.85, 0x54514c, glass)
  box(-13.5, 5.01, -1.28, 13.05, 0.29, 2.65, black)
  for (let i = 0; i < 8; i++) box(-18.9 + i * 1.5, 2.42, -1.08, 0.14, 4.84, 0.24, black)
  const west = facade(g, 197.5, 522.4, Math.PI / 2)
  west.box(0, 7, 3, 35, 14, 5.89, 0x362f31, types.panel)
  west.box(1, 3, -0.02, 25, 6, 1.14, 0x5a7379, glass)
  for (let i = -8; i <= 8; i++) west.box(i * 1.96, 10, 0.033, 0.36, 7, 0.68, 0x74615a)
  west.sign(51, -1, 10.1, -0.52, 18.4, 2.13)
  doors(west, -1.55, -0.75, 4)
  west.box(-1, 4.4, -1.9, 9.18, 0.46, 4.42, black)
  const north = facade(g, 246.5, 571.4, Math.PI - 0.006)
  north.box(0, 6.98, 4.1, 36.9, 13.96, 8.7, 0x835044, types.brick)
  for (let i = 0; i < 5; i++) north.box(-13 + i * 6.4, 7.8, -0.34, 4.6, 10.7, 0.51, 0x5b7478, glass)
  north.sign(46, 0, 9.45, -0.67, 12, 3.38)
  // Recessed loading doors on the western service frontage.
  const service = facade(g, 198, 456, Math.PI / 2)
  service.box(-1, 4.77, 1, 31, 9.54, 2.69, 0x9f6e58, types.brick)
  for (const u of [-10, -4, 2, 8]) {
    service.box(u, 2.51, -0.48, 4.8, 5.02, 0.41, 0x4a4842, types.panel)
    for (let i = 0; i < 8; i++) service.box(u, 0.72 + i * 0.56, -0.74, 3.92, 0.51, 0.16, 0x959594)
  }
  for (const u of [-7.8, 7.8]) {
    const [x, , z] = f.p(u, 0, -3.6)
    flowerPot(g, world, x, z)
  }
}

function outdoorDining(g: Batch, world: World, x: number, z: number, c: number) {
  g.cylinder(x, 0.03, z, 0.08, 2.68, black, 8)
  g.cylinder(x, 0.7, z, 0.76, 0.1, 0x967256, 12)
  g.cylinder(x, 2.45, z, 1.69, 0.59, c, 8, 0.16)
  g.cylinder(x, 2.34, z, 1.69, 0.11, c, 8)
  for (const d of [-1, 1]) {
    g.box(x + d, 0.47, z, 0.52, 0.082, 0.56, black)
    g.box(x + d * 1.22, 0.73, z, 0.058, 0.55, 0.56, c)
    for (const v of [-0.21, 0.21]) g.box(x + d, 0.24, z + v, 0.075, 0.48, 0.075, black)
  }
  world.block(x, z, 2.4, 1.1, 1)
}

// Glass-covered pedestrian link between Square One Drive and the forecourt.
// The corners and diagonal leading edges are from OSM way 1546434098.
function coveredWalk(g: Batch, world: World) {
  const shape = {
    p: [
      [301.1, 568.6],
      [325.9, 544.2],
      [315.7, 544.0],
      [301.3, 557.5],
    ] as Point[],
  }
  world.obstacle({ ...shape, minHeight: 4.32, height: 4.86 })
  g.polygon(shape, 4.71, 0x80a8b4, glass, 4.58)
  g.path(
    [
      [297.9, 575.7],
      [300, 564.6],
      [324, 541.8],
      [336.6, 536.4],
    ],
    4.1,
    0.023,
    0xbdb7a7,
    types.paving,
  )
  for (let i = 0; i < 4; i++) {
    const [x, z] = shape.p[i],
      [a, b] = shape.p[(i + 1) % 4]
    g.rod([x, 4.62, z], [a, 4.62, b], 0.16, silver, 5)
  }
  for (let i = 0; i <= 7; i++) {
    const x = 301.5 + i * 1.99,
      z = 557.4 - i * 1.86
    g.rod([x, 4.49, z], [x + 5.31, 4.49, z + 5.31], 0.147, silver, 5)
    if (i % 3 !== 0) continue
    for (const t of [0.38, 4.87]) {
      g.cylinder(x + t, 0.02, z + t, 0.13, 4.47, silver, 8)
      g.cylinder(x + t, 0.02, z + t, 0.24, 0.44, charcoal, 8)
      world.block(x + t, z + t, 0.4, 0.4, 4.64)
    }
  }
  const valet = facade(g, 385.3, 530.7, Math.PI)
  valet.box(0, 1.5, 1.5, 2.25, 3, 3.4, 0x7d8f98, glass)
  valet.box(0, 0.61, 1.5, 2.4, 1.21, 3.5, charcoal, types.panel)
  valet.box(0, 3.12, 1.5, 2.8, 0.29, 4, charcoal)
  world.block(385.3, 529, 2.25, 3.4, 3.23)
}

export function north(g: Batch, world: World, door: Point) {
  const f = facade(g, door[0], door[1], Math.PI),
    { box, sign } = f
  box(0, 9, 3.06, 11.5, 18, 6.31, jade, glass)
  for (let i = -2; i <= 2; i++) box(i * 1.92, 10.87, -0.181, 0.072, 13.84, 0.16, 0x7a8588)
  for (const h of [5.4, 8.1, 10.8, 15.84]) box(0, h, -0.18, 11.6, 0.072, 0.18, 0x828e8f)
  for (const u of [-5.7, 5.7]) box(u, 7, -0.27, 0.66, 14, 1.81, silver)
  box(0, 13.34, -0.12, 11.83, 1.31, 0.57, silver, types.panel)
  box(-21, 7.32, 2.58, 30.34, 14.64, 1.42, 0x514e50, types.panel)
  box(-11.8, 6.2, 1.86, 11.21, 12.4, 0.61, 0x7a9da1, glass)
  box(-19.55, 6.24, 1.1, 4.1, 12.46, 2.88, 0x887263, types.brick)
  box(-28.35, 4.98, 1.87, 13.78, 9.96, 0.62, 0x566877, glass)
  box(-26.3, 4.7, -0.46, 20, 0.43, 5.34, black)
  for (const i of [-34, -29, -24, -19]) box(i, 2.28, -2.85, 0.14, 4.56, 0.14, black)
  sign(42, -31.17, 12.21, 1.69, 8.4, 1.92)
  sign(43, -24.18, 12.15, 1.68, 5.63, 1.34)
  box(-24.18, 11.17, 1.67, 5.35, 0.28, 0.14, 0xcc2217)
  sign(44, -16.16, 11.32, -0.44, 7.52, 1.64)
  box(17.8, 7.42, 2.82, 23.5, 14.84, 1.23, 0xc4a682, types.panel)
  box(14.41, 5.36, 2.15, 12.9, 10.72, 1.71, 0x9cbfc5, glass)
  box(30, 4.21, 2.15, 13.3, 8.42, 1.7, 0x6b92a0, glass)
  for (const u of [14.41, 30]) {
    box(u, 5.48, 0.51, 13.11, 1.81, 1.7, black)
    box(u, 4.57, -0.44, 13.31, 0.12, 3.2, black)
    for (let i = -2; i <= 2; i++) box(u + i * 2.62, 2.19, 1.19, 0.09, 4.38, 0.18, 0x4a4440)
    sign(45, u, 5.47, -0.41, 8.66, 1.18)
  }
  sign(45, 14.41, 12.13, 1.93, 11.9, 1.87)
  g.cylinder(door[0], 17.88, door[1] - 1.13, 7.61, 0.57, silver, 36)
  g.cylinder(door[0], 17.8, door[1] - 1.13, 7.41, 0.08, 0x989992, 36)
  wordmark(g, f, 0, 19.19, -6.31, 8.2)
  doorway(g, door, Math.PI, 7)
  // The splash pad's mapped water polygon is left exposed between the paths.
  g.ground(344.5, 552, 81, 35, -0.04, 0xc1b8ad, types.paving)
  g.ground(345, 538.8, 83, 10.2, 0.01, 0xc5bcad, types.paving)
  const x = 340.2,
    z = 550.4
  for (let j = 0; j < 32; j++) {
    const a = (j * tau) / 32
    g.box(x + 6.15 * sin(a), 0.014, z + 6.15 * cos(a), 1.24, 0.045, 0.18, 0x54514e, a)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24,
      r = i % 3 === 0 ? 1.62 : 3.63
    const u = x + sin(a) * r,
      v = z + cos(a) * r,
      h = 0.22 + (i % 5) * 0.19
    g.cylinder(u, 0.021, v, 0.091, 0.018, 0xffb582, 8, 0.09, types.glow)
    g.cylinder(u, 0.035, v, 0.049, h, 0xa6ccd9, 6, 0.021)
    for (let j = 0; j < 7; j++) {
      const b = j * 2.45 + i
      const drop = 0.065 + j * 0.013
      g.ball(u + drop * cos(b), h + 0.127 - 0.056 * j, v + drop * sin(b), 0.029, 0.06, 0.031, 0xa6cedd, 4, 2)
    }
  }
  for (const [u, v] of [
    [-11, -4.13],
    [12, -4.8],
    [23, -4.54],
    [-21, -5],
  ]) {
    box(u, 2.26, v, 0.14, 4.45, 0.14, charcoal)
    box(u, 4.53, v, 0.28, 0.69, 0.28, 0xffdf95, types.glow)
    box(u, 4.94, v, 0.4, 0.094, 0.4, charcoal)
  }
  outdoorDining(g, world, 330, 539, 0x984036)
  outdoorDining(g, world, 325.7, 539, 0x9c8d43)
  outdoorDining(g, world, 321.5, 539, 0x496052)
  for (const x of [353.2, 359.4, 366, 372.3, 378.5]) {
    planter(g, x, 541.33, 1.73, 0.85, x * 2)
    world.block(x, 541.33, 1.73, 0.85)
  }
  for (const x of [356.3, 362.72, 369.12, 375.42]) {
    bench(g, x, 541.33, Math.PI)
    world.block(x, 541.33, 2.16, 0.53)
  }
  for (const [x, z] of [
    [355, 561],
    [364, 568],
    [367, 558],
    [375, 557],
  ]) {
    tree(g, x, z, 5.87, x, false, false)
    world.block(x, z, 0.37, 0.37, 4.2)
  }
  coveredWalk(g, world)
}
