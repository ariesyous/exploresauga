import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { bench, planter, tree } from './props.ts'
import { facade, silver, chalk, charcoal } from './architecture.ts'
import type { World, Point } from './world.ts'

import { pane, swing, windowWall, warm, wordmark } from './mall-glass.ts'

import { market } from './mall-food.ts'
const glass = types.curtain
const black = 0x252526

// Account for the depth of the custom shopfronts between the survey
// footprint and the actual line of the outer glass.
function frontage(
  world: World,
  { p }: ReturnType<typeof facade>,
  u: number,
  v: number,
  w: number,
  h: number,
  depth: number,
) {
  const corners = [
    p(u - w / 2, 0, v),
    p(u + w / 2, 0, v),
    p(u + w / 2, 0, v + depth),
    p(u - w / 2, 0, v + depth),
  ]
  world.obstacle({ p: corners.map(([x, , z]) => [x, z]), height: h })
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
  if (number !== 1) wordmark(g, f, 0, 4.96, -3, 7.4)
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
export function cityside(g: Batch, world: World, glazing?: Batch) {
  const inner = world.city.mallParts.find((p) => p.id === 1502742683)!
  const outer = world.city.mallParts.find((p) => p.id === 1502742685)!
  const cx = 165.8,
    cz = 355.38
  const point = (i: number, y: number, r: number): V => {
    const a = 2.74 + i * 0.067
    return [cx + r * cos(a), y, cz + r * sin(a)]
  }
  g.polygon(inner, 0.104, 0x8d877e, types.paving)
  g.cylinder(cx, 0.03, cz, 13.34, 16.4, 0x565c52, 32, 13.34, types.glow)
  g.polygon(outer, 17.6, 0xc8c8c1, types.panel, 17.27)
  world.obstacle({ ...inner, height: 18 })
  const skirt: Point[] = []
  for (let i = 0; i < 43; i++) {
    const a = point(i, 0.05, 20.98),
      b = point(i + 1, 0.05, 20.98),
      c = point(i + 1, 16.48, 23.8),
      d = point(i, 16.48, 23.8)
    skirt.push([a[0], a[2]])
    pane(glazing, [a, b, c, d], 0x90b2a2)
    g.tri([cx, 16.46, cz], d, c, 0x7e8278, types.glow)
    g.quad(
      point(i, 0.1, 21.02),
      point(i + 1, 0.1, 21.02),
      point(i + 1, 0.43, 21.07),
      point(i, 0.43, 21.07),
      0x939b9f,
    )
    if (i % 4 === 0) {
      g.rod(point(i, 0.12, 19.95), point(i, 16.37, 22.78), 0.18, 0xc0c6bf, 6)
      g.rod(point(i, 16.31, 13.27), point(i, 16.31, 23.78), 0.13, 0x969890, 6)
      for (const y of [5.38, 10.78]) g.rod(point(i, y, 13.1), point(i, y, 21 + y * 0.172), 0.077, silver, 5)
    }
    for (const y of [5.38, 10.78]) {
      g.quad(point(i, y, 13.15), point(i, y, 17.8), point(i + 1, y, 17.8), point(i + 1, y, 13.15), 0xb4ae97)
      g.quad(
        point(i, y - 0.28, 17.8),
        point(i + 1, y - 0.28, 17.8),
        point(i + 1, y, 17.8),
        point(i, y, 17.8),
        0xacb0a8,
      )
      if (i % 2 === 1)
        g.rod(
          point(i, y - 0.31, 16.93),
          point(i + 1, y - 0.31, 16.93),
          0.033,
          warm,
          4,
          0.033,
          false,
          types.glow,
        )
    }
    g.rod(a, d, 0.064, silver, 5)
    for (const h of [1.02, 5.4, 10.8, 16.26]) {
      const r = 21 + h * 0.172
      g.rod(point(i, h, r), point(i + 1, h, r), 0.067, silver, 4)
    }
    if (i % 4 === 0)
      for (const [h, k] of [
        [1.02, 5.4],
        [5.4, 10.8],
        [10.8, 16.2],
      ]) {
        const end = Math.min(i + 4, 43)
        for (const [a, b] of [
          [h, k],
          [k, h],
        ])
          g.rod(point(i, a, 20.56 + a * 0.172), point(end, b, 20.56 + b * 0.172), 0.032, 0xcfd3ca, 4)
      }
    for (const h of [3.23, 8.1, 13.51])
      g.rod(point(i, h, 20.98 + h * 0.172), point(i + 1, h, 20.98 + h * 0.172), 0.033, 0x2d3937, 4)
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
  frontage(world, f, 0, -0.18, 9.82, 5.06, 4.49)
  swing(g, glazing, f, 0, -0.18, 6, 1.18, 3.05)
  windowWall(g, glazing, f, 0, 3.21, 3.93, -0.18, 7.14, 6)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const wing = (j: number, y: number): V => f.p(s * (3.55 + 1.25 * j), y, -0.18 + 0.136 * j * j)
      pane(glazing, [wing(i, 0.07), wing(i + 1, 0.07), wing(i + 1, 3.94), wing(i, 3.94)], 0x95aab6)
      g.rod(wing(i, 0.07), wing(i, 3.94), 0.078, silver, 5)
      for (const h of [0.14, 3.26]) g.rod(wing(i, h), wing(i + 1, h), 0.067, silver, 5)
    }
    f.box(3.83 * s, 1.92, 0.44, 0.17, 3.84, 0.52, silver)
  }
  f.box(0, 1.84, 4.67, 13.8, 3.68, 0.13, 0x233333, glass)
  f.box(0, 0.09, 2.94, 14, 0.04, 6.16, 0xbfb4a0, types.paving)
  for (let j = -4; j <= 4; j++) f.box(j * 1.43, 3.89, -0.4, 0.35, 0.07, 0.35, warm, types.glow)
  g.cylinder(146.6, 3.94, 355.9, 11.6, 1.13, 0xe3e6e7, 48, 11.6, types.panel)
  g.cylinder(146.6, 3.93, 355.9, 11.67, 0.095, 0x889495, 48)
  for (let j = 0; j < 48; j++) {
    const a = (tau * j) / 48
    const v = (t: number, y: number): V => [146.6 + 11.61 * sin(t), y, 355.9 + 11.61 * cos(t)]
    g.rod(v(a, 4), v(a, 5.05), 0.019, 0x70838b, 4)
    g.rod(v(a, 4.48), v(a + tau / 48, 4.48), 0.017, 0x687881, 4)
  }
  wordmark(g, f, -3.52, 5.65, -1.51, 7.5)
  for (const u of [-6.22, -3.49, -0.84]) {
    f.box(u, 5.11, -1.33, 0.075, 0.29, 0.12, 0x3f4b4a)
    f.box(u, 5.02, -0.19, 0.075, 0.13, 2.39, 0x3f4b4a)
  }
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

export function foodDistrict(g: Batch, world: World, glazing?: Batch) {
  const f = facade(g, 211.5, 556, 2.36)
  market(g, glazing, f)
  frontage(world, f, -13.5, -1.58, 12.87, 14, 3.87)
  frontage(world, f, 0, -1.22, 13.36, 13.51, 3.74)
  frontage(world, f, 13.72, -0.76, 13.12, 13.66, 3.81)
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
  north.box(12.76, 7.93, -0.11, 10.88, 15.84, 2.61, 0x8b5746, types.brick)
  north.box(12.76, 15.86, -0.11, 11.06, 0.17, 2.72, 0x3c3936)
  for (const u of [9.99, 12.76, 15.53]) {
    north.box(u, 10.14, -1.48, 1.66, 8.79, 0.24, 0x31353a, glass)
    for (let j = 0; j < 4; j++) north.box(u, 6.19 + j * 2.37, -1.64, 1.68, 0.099, 0.22, black)
  }
  // Multi-level brickwork returns around the corner to meet the lower core.
  west.box(14.02, 8, 0.49, 6.97, 16, 2.44, 0x825144, types.brick)
  for (const u of [11.76, 14.01, 16.26]) {
    west.box(u, 10.24, -0.86, 1.23, 8.57, 0.32, 0x34373d, glass)
    for (let j = 0; j < 4; j++) west.box(u, 6.4 + j * 2.35, -1.05, 1.31, 0.11, 0.21, black)
  }
  west.box(0, 14.01, 2.82, 35.32, 0.23, 6.21, 0xc6c6b9)
  for (const u of [-11, 9]) {
    west.box(u, 6.08, -1.09, 0.101, 12.16, 0.29, warm, types.glow)
  }
  for (let i = -5; i <= 5; i++) west.box(i * 2.21, 4.83, -0.67, 0.093, 9.44, 0.21, black)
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

export function north(g: Batch, world: World, door: Point, glazing?: Batch) {
  const f = facade(g, door[0], door[1], Math.PI),
    { box, sign } = f
  frontage(world, f, 0, -0.29, 12.18, 18.45, 4.29)
  frontage(world, f, -19.55, -0.34, 4.13, 12.4, 3.16)
  frontage(world, f, -11.8, 1.53, 11.21, 12.4, 2.62)
  frontage(world, f, -28.35, 1.51, 13.78, 10, 2.63)
  for (const u of [14.41, 30]) frontage(world, f, u, 0.07, 12.89, 11.1, 3.36)
  // The two-storey lobby is an open recess behind the projecting circular lantern.
  const steel = 0x536468
  box(0, 7.94, 8.89, 13.78, 15.88, 0.18, 0x98836b, types.glow)
  box(0, 13.19, 5.6, 13.88, 0.3, 7, 0xb1aba4)
  box(0, 0.096, 4.42, 13.78, 0.09, 9.03, 0xd2bc91, types.paving)
  for (const u of [-5.78, 5.78]) {
    box(u, 8.91, -0.16, 0.66, 17.82, 0.81, 0xd1d3d0, types.panel)
    box(u, 7.07, 4.61, 1.63, 14.14, 8.24, 0x827669, types.glow)
    box(u, 15.76, 2.38, 0.27, 4.23, 4.84, 0x547175, glass)
  }
  for (const [lo, hi, v, w] of [
    [4, 12.53, -0.14, 11.15],
    [14, 17.8, 0.21, 11.15],
  ]) {
    windowWall(g, glazing, f, 0, lo, hi, v, w, 5, steel)
    for (let y = lo + 1.42; y < hi - 0.29; y += 1.42) box(0, y, v, w, 0.056, 0.11, steel)
  }
  for (const [y, v] of [
    [11.48, 4.86],
    [17.55, 2.69],
  ]) {
    box(0, y, v, 11.28, 0.31, v * 1.77, 0xd4ccaf)
    for (let j = -2; j <= 2; j++)
      for (const d of [v * 0.29, v, v * 1.61]) box(j * 2.07, y - 0.18, d, 0.19, 0.061, 0.23, warm, types.glow)
  }
  for (let j = -3; j <= 3; j++) {
    const u = j * 1.52
    box(u, 5.05, 8.63, 1.45, 9.56, 0.28, j % 3 ? 0x83725f : 0xd09c54, types.glow)
    box(u, 4.96, 8.33, 1.47, 1.14, 0.28, 0xffd29c, types.glow)
  }
  for (const y of [4.35, 9.18]) box(0, y, 7.71, 11.15, 0.23, 2.54, 0xad9774)
  for (let i = 0; i < 21; i++) box(-3.53, i * 0.203, 1.21 + 0.26 * i, 2.17, 0.23, 0.29, 0x9a8b72)
  for (const s of [-1, 1]) g.rod(f.p(-3.53 + s, 1.06, 1.21), f.p(-3.53 + s, 5.11, 6.48), 0.055, silver, 6)
  // The north overhang receives daylight through two high glass bands.
  for (const [h, w, d] of [
    [11.31, 11.27, 8.57],
    [17.38, 11.26, 4.76],
  ]) {
    const { p } = f
    g.quad(
      p(-w / 2, h, 0.59),
      p(w / 2, h, 0.59),
      p(w / 2, h, d + 0.59),
      p(-w / 2, h, d + 0.59),
      0xb3a68e,
      types.glow,
    )
  }
  box(0, 13.29, -0.12, 11.83, 1.54, 0.57, 0xd2d0c8, types.panel)
  swing(g, glazing, f, 0, -0.24, 8, 1.32, 2.96)
  windowWall(g, glazing, f, 0, 3.13, 3.86, -0.24, 10.64, 8)
  box(0, 4.11, -0.71, 12, 0.58, 4.71, black)
  box(0, 4.49, -0.71, 12.34, 0.18, 4.97, silver)
  for (let j = -3; j <= 3; j++) box(j * 1.58, 3.79, -1.91, 0.19, 0.068, 0.19, warm, types.glow)
  // Standing aluminium numeral on the visor, with a dark offset return.
  for (const v of [-2.69, -2.77]) {
    const c = v === -2.69 ? steel : chalk
    box(4.15, 6, v, 1.13, 0.18, 0.13, c)
    g.rod(f.p(4.61, 5.98, v), f.p(3.79, 4.63, v), 0.114, c, 6)
  }
  sign(29, 5.72, 1.81, -0.62, 0.53, 0.74)
  box(-21, 7.32, 2.58, 30.34, 14.64, 1.42, 0x514e50, types.panel)
  box(-11.8, 6.2, 1.86, 11.21, 12.4, 0.61, 0x7a9da1, glass)
  box(-19.55, 6.24, 1.1, 4.1, 12.46, 2.88, 0x887263, types.brick)
  box(-28.35, 4.98, 1.87, 13.78, 9.96, 0.62, 0x566877, glass)
  box(-26.3, 4.7, -0.46, 20, 0.43, 5.34, black)
  for (const i of [-34, -29, -24, -19]) box(i, 2.28, -2.85, 0.14, 4.56, 0.14, black)
  box(-28.75, 12.17, 1.77, 14.37, 4.34, 0.28, 0xa6a39b)
  sign(42, -32.39, 12.21, 1.45, 6.76, 1.91)
  sign(43, -25.37, 12.15, 1.44, 6.56, 1.62)
  box(-25.37, 11.17, 1.36, 5.35, 0.28, 0.14, 0xcc2217)
  sign(44, -18.03, 11.32, -0.49, 6.83, 1.72)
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
  wordmark(g, f, 0, 19.14, -5.69, 8.2)
  for (const u of [-3.76, -1.27, 1.27, 3.76]) {
    box(u, 17.73, -2.07, 0.26, 0.18, 0.26, warm, types.glow)
    box(u, 18.49, -5.53, 0.086, 0.18, 0.21, steel)
    box(u, 18.51, -4.89, 0.081, 0.13, 1.51, steel)
  }
  for (const u of [-11.8, -28.35]) {
    const w = u === -11.8 ? 11.1 : 13.72
    for (let i = 0; i <= 7; i++) box(u + w * (i / 7 - 0.5), 5.15, 1.51, 0.073, 9.7, 0.19, black)
    for (const h of [5.18, 7.09, 8.64]) box(u, h, 1.51, w, 0.081, 0.19, black)
  }
  for (const h of [5.72, 7.62, 9.52]) {
    box(-19.55, h, -0.38, 0.23, 0.2, 0.11, warm, types.glow)
    for (const s of [-1, 1])
      g.rod(
        f.p(-19.55, h, -0.41),
        f.p(-19.55 + s * 0.32, h + 0.36, -0.41),
        0.022,
        warm,
        4,
        0.022,
        false,
        types.glow,
      )
  }
  for (const u of [14.41, 30]) {
    // A second line of shop glass and pendant lamps behind the café awnings.
    box(u, 2.12, 1.19, 12.72, 4.24, 0.16, 0x715637, types.glow)
    box(u, 0.99, 0.68, 12.63, 0.27, 0.85, 0x93734f)
    windowWall(g, glazing, f, u, 0.13, 4.41, 0.07, 12.73, 8, steel)
    // Oak pastry counter, lit display shelves and suspended menu boards.
    box(u, 0.51, 0.79, 12.61, 0.74, 0.53, 0x614534)
    box(u, 3.87, 0.57, 12.63, 0.085, 0.38, warm, types.glow)
    for (const j of [-1, 0, 1]) {
      box(u + j * 1.47, 2.31, 0.89, 1.38, 0.88, 0.12, 0x2f322c)
      for (let k = 0; k < 4; k++)
        box(
          u + j * 1.47,
          2.57 - k * 0.17,
          0.79,
          1.14 - (k % 3) * 0.15,
          0.052,
          0.05,
          k === 0 ? 0xf0bc52 : 0xe1ddd0,
          types.glow,
        )
    }
    for (const j of [-4.26, 4.26]) {
      box(u + j, 1.49, 0.67, 2.39, 0.75, 0.53, 0x443628)
      for (const y of [1.28, 1.61]) {
        box(u + j, y, 0.35, 2.21, 0.067, 0.18, 0xe3b775, types.glow)
        for (const t of [-0.74, -0.21, 0.26, 0.77])
          box(u + j + t, y + 0.119, 0.38, 0.32, 0.142, 0.19, 0xbe7842)
      }
    }
    for (let j = -3; j <= 3; j++) {
      box(u + j * 1.76, 3.45, 0.62, 0.027, 1.96, 0.027, black)
      box(u + j * 1.76, 2.83, 0.62, 0.31, 0.37, 0.34, 0xffcd71, types.glow)
    }
  }
  for (const u of [7.11, 22.05, 37.15]) box(u, 3.28, 1.76, 0.13, 1.12, 0.28, warm, types.glow)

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
      h = 0.54 + (i % 5) * 0.159 + 0.17 * sin(i * 1.8)
    const accent = [0xff4148, 0xf96275, 0xffb092, 0xff6c53, 0xe09ac3, 0x9ce1fa][i % 6]
    g.cylinder(u, 0.021, v, 0.105, 0.028, accent, 8, 0.09, types.glow)
    g.cylinder(u, 0.035, v, 0.055, h * 0.57, accent, 6, 0.033, types.glow)
    g.cylinder(u, 0.035 + h * 0.57, v, 0.033, h * 0.43, 0xc4e3e2, 6, 0.064)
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
