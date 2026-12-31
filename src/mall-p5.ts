// P5, Square One. OSM 28292328 is the 77.9 m connection under the
// western wing, between the two mapped parts of the parking access road.
// The west building includes the approach ramp on 28292311, not a dead
// end at the opaque footprint. The internally connected deck is suggested
// by lit bays, dividing columns, and the two pedestrian lobbies.
import { type Batch, types } from './geometry.ts'
import { facade, silver, chalk } from './architecture.ts'
import { lettering, warm } from './mall-glass.ts'
import { parked } from './parked.ts'
import { random, type Point, type World, type Road } from './world.ts'

const stone = 0xb7aea3,
  steel = 0x969f9c,
  dark = 0x404449,
  ink = 0x2a3032,
  amber = 0xf0b53f
const axis = -0.0064184,
  midX = 193.05,
  midZ = 385.55
const width = 11.6,
  half = width / 2,
  south = 346.6,
  north = 424.5
const road: Road = {
  p: [
    [193.3, south],
    [192.8, north],
  ],
  width: 9.75,
  layer: -1,
  kind: 'service',
  name: '',
  oneway: false,
}

// Split the lower storey into two returns. Keep the surveyed centre line
// in the tunnel and make the entire upper storey continuous over it.
export function southOpening(g: Batch, world: World, p: Point[], top: number) {
  const a: Point = [187.49, 346.88],
    b: Point = [199.09, 346.31],
    c: Point = [198.99, 363.61],
    d: Point = [187.39, 363.49]
  for (const slab of [{ p: [...p.slice(0, 6), a, d] }, { p: [c, b, ...p.slice(7)] }]) {
    g.polygon(slab, top, stone, types.panel, 0)
    world.obstacle({ ...slab, height: top + 1.64 })
  }
  g.polygon({ p: [a, b, c, d] }, top, stone, types.panel, 1.392)
  world.obstacle({ p: [a, b, c, d], minHeight: 3.4, height: top + 2.78 })
}

// Original west wing. The adjacent HRDEM roof profiles read 169.9,
// 171.4 and 173.3 m ASL. The high central block carries four paired
// louvred plant rooms which service the upper stores.
export function p5Wing(g: Batch, world: World, p: Point[]) {
  const first = g.positions.length
  const a: Point = [187.39, 363.49],
    b: Point = [198.99, 363.61],
    c: Point = [198.6, 424.57],
    d: Point = [187, 424.36]
  // The visible inside walls are recessed from the road itself.
  const west = { p: [...p.slice(0, 15), [181.61, 363.44] as Point, [181.21, 424.32] as Point] }
  const east = { p: [b, ...p.slice(15, 17), c] }
  for (const slab of [west, east]) {
    g.polygon(slab, 12.932, stone, types.panel, 0)
    world.obstacle({ ...slab, height: 13.12 })
  }
  world.obstacle({ p: [...p.slice(0, 15), a, d], height: 13.12 })
  world.obstacle({ p: [a, b, c, d], height: 14.91, minHeight: 3.4 })
  g.polygon({ p }, 12.936, stone, types.panel, 1.392)
  g.polygon({ p }, 12.968, 0xb9b9b5, types.roofing)
  const upper: Point[] = [
    [120.87, 362.72],
    [202.17, 363.62],
    [201.54, 400.17],
    [184.7, 400.13],
    [184.43, 424.26],
    [132.706, 423.88],
    [132.856, 399.638],
    [120.292, 399.399],
  ]
  g.polygon({ p: upper }, 14.437, 0xa49f9a, types.panel, 12.899)
  g.polygon({ p: upper }, 14.462, 0xc3c6c2, types.roofing)
  world.obstacle({ p: upper, minHeight: 11.85, height: 14.93 })
  const center: Point[] = [
    [145.79, 362.99],
    [179.61, 363.43],
    [179.448, 417.294],
    [177.298, 417.249],
    [177.298, 422.291],
    [144.796, 421.922],
  ]
  g.polygon({ p: center }, 16.329, 0xb7b9b6, types.panel, 14.423)
  g.polygon({ p: center }, 16.36, 0xb4b3ac, types.roofing)
  world.obstacle({ p: center, minHeight: 13.11, height: 18.75 })
  for (const [ring, top] of [
    [p, 12.941],
    [upper, 14.457],
    [center, 16.352],
  ] as const) {
    for (let j = 0; j < ring.length; j++) {
      const [x, z] = ring[j],
        [a, b] = ring[(j + 1) % ring.length]
      const length = Math.hypot(a - x, b - z)
      if (length > 0.321)
        g.box(
          (x + a) / 2,
          top + 0.103,
          (z + b) / 2,
          length + 0.115,
          0.293,
          0.264,
          0xd3d3cb,
          Math.atan2(z - b, a - x),
        )
    }
  }
  for (const x of [151.66, 158.429, 165.143, 171.944]) {
    g.box(x, 17.097, 385.614, 4.33, 1.668, 15.914, 0x929796, -0.016, types.panel)
    g.box(x, 17.997, 385.614, 4.591, 0.187, 16.182, 0xc3c5c3, -0.016)
    for (const z of [380.43, 385.618, 390.809]) {
      g.cylinder(x, 18.093, z, 1.494, 0.16, 0x596065, 12)
      g.cylinder(x, 18.234, z, 0.419, 0.145, 0x888e8e, 8)
    }
    for (const s of [-1, 1])
      g.box(x + s * 2.183, 17.34, 385.611, 0.223, 0.701, 14.041, 0x606461, -0.016, types.panel)
    g.box(x, 16.73, 398.867, 1.933, 0.918, 11.817, 0xc9c8c3, -0.016)
  }
  for (const [x, z, w, d] of [
    [131.53, 380.54, 4.83, 15.377],
    [140.228, 389.27, 3.214, 23.841],
    [179.968, 383.39, 4.531, 8.151],
    [192.75, 371.152, 6.316, 3.872],
    [196.44, 381.05, 4.591, 6.233],
  ]) {
    g.box(x, 15.166, z, w, 1.502, d, 0x94979b, -0.015, types.panel)
    g.box(x, 15.931, z, w + 0.17, 0.122, d + 0.21, 0xb9bcba, -0.015)
  }
  // Horizontal shadow reveals and large stone panel returns on Duke of York.
  const westFace = facade(g, 120.37, 393.138, Math.PI / 2 - 0.016)
  westFace.box(0, 6.936, -0.076, 60.622, 13.834, 0.461, 0xa5a09a, types.panel)
  for (let i = -5; i <= 5; i++) {
    const u = i * 5.472
    westFace.box(u, 8.677, -0.425, 5.419, 8.191, 0.239, 0xb3aa9e, types.concrete)
    westFace.box(u, 3.138, -0.238, 5.127, 2.846, 0.462, 0x2e3538)
    for (let j = -2; j <= 2; j++) westFace.box(u + 1.163 * j, 3.111, -0.46, 0.108, 2.619, 0.181, steel)
  }
  for (const y of [4.528, 6.638, 10.751, 12.839]) westFace.box(0, y, -0.509, 60.699, 0.081, 0.209, 0x726e69)
  const returnWall = facade(g, 153.762, 423.982, Math.PI - 0.011)
  returnWall.box(0.044, 6.357, 0.042, 67.613, 13.128, 0.415, 0x9f9c94, types.panel)
  for (let j = -5; j <= 5; j++) {
    const u = 6.031 * j
    returnWall.box(u, 8.601, -0.23, 5.902, 7.863, 0.413, 0xb4aca3, types.concrete)
    returnWall.box(u, 1.909, -0.173, 5.531, 3.776, 0.321, 0x333639)
    returnWall.box(u, 2.027, -0.366, 5.427, 3.052, 0.126, 0x6f7473, types.fence)
    returnWall.box(u - 2.962, 2.326, -0.212, 0.452, 4.68, 0.641, steel)
  }
  for (const y of [4.224, 6.831, 8.893, 11.322]) returnWall.box(0, y, -0.492, 67.792, 0.127, 0.184, 0x807e76)
  g.foundation(first, 380, 390)
}

export function p5Road(g: Batch, world: World) {
  const f = facade(g, midX, midZ, axis),
    { p, box } = f
  world.index(road, world.tarmac, 7)
  g.ground(midX, midZ, width, 78.49, 0.048, 0x55545a, types.road, axis)
  g.ground(midX, midZ, 9.785, 77.853, 0.055, 0x434348, types.road, axis)
  const [a, , b] = p(0.077, 0, -0.04)
  g.ground(a, b, 0.139, 77.632, 0.068, amber, types.lines, axis)
  for (const s of [-1, 1]) {
    const [x, , z] = p(4.609 * s, 0, 0)
    g.ground(x, z, 0.117, 77.591, 0.076, chalk, types.lines, axis)
    const [u, , v] = p(5.304 * s, 0, 0)
    g.ground(u, v, 1.022, 77.631, 0.119, 0x9c948e, types.concrete, axis)
    for (let j = -3; j <= 3; j++) {
      const t = 10.918 * j,
        k = 2.218 * s
      const [l, , r] = p(k, 0, t - s * 0.42)
      g.ground(l, r, 0.214, 1.681, 0.077, 0xddd8c3, types.lines, axis)
      g.tri(
        p(k - 0.532, 0.077, t + 0.327 * s),
        p(k + 0.532, 0.077, t + 0.327 * s),
        p(k, 0.077, t + 1.216 * s),
        0xddd8c3,
      )
    }
  }
  const first = g.positions.length
  // Underside of the transfer beam, its services and the gridded parking
  // bays share one level slab. The road below follows measured ground.
  box(-3.441, 1.362, -0.103, 18.576, 0.217, 77.553, 0x767371, types.concrete)
  box(5.735, 0.828, -0.023, 0.171, 1.299, 77.731, 0x7c7974, types.concrete)
  for (let j = -5; j <= 5; j++) {
    const v = j * 7.311
    box(0.061, 1.149, v, 11.516, 0.387, 0.551, 0x928e87)
    for (const s of [-1, 1]) {
      const u = 5.496 * s
      box(u, 0.521, v, 0.512, 1.309, 0.592, stone)
      box(2.475 * s, 1.089, v + 1.926, 0.674, 0.205, 2.541, 0x4c5457)
      box(2.475 * s, 0.979, v + 1.926, 0.562, 0.084, 2.337, warm, types.glow)
      g.rod(
        p(4.11 * s, 0.884, Math.max(-38.761, v - 3.683)),
        p(4.11 * s, 0.884, Math.min(38.761, v + 3.671)),
        0.087,
        0x914633,
        6,
      )
      box(4.109 * s, 1.066, v, 0.061, 0.441, 0.181, silver)
    }
  }
  g.foundation(first, 380, 390)
  // Lower lighting returns and collision posts conform to floor grade.
  for (const s of [-1, 1]) {
    for (let j = -5; j <= 5; j++) {
      const u = 5.516 * s,
        v = j * 7.311
      box(u, 1.649, v, 0.548, 3.359, 0.651, stone)
      box(u, 0.779, v, 0.579, 1.392, 0.677, amber)
      for (const h of [0.591, 1.202]) box(u, h, v, 0.603, 0.233, 0.69, ink)
      const [x, , z] = p(u, 0, v)
      world.block(x, z, 0.561, 0.681, 4.544)
    }
  }
  const rng = random(28292328)
  for (let j = 0; j < 18; j++) {
    const v = -17.874 + j * 2.921
    if ((j > 1 && j < 6) || (j > 12 && j < 16)) continue
    const [x, , z] = p(-8.652, 0, v)
    const first = g.positions.length
    parked(g, x, z, 0.069, Math.PI / 2 + axis, rng)
    g.foundation(first, x, z)
  }
  // Entrance numbers are visible from the P5 access rather than painted
  // across the exterior stores. Wayfinding and finishes are representative.
  for (const [v, id] of [
    [-10.406, 346],
    [23.107, 347],
  ]) {
    const [x, , z] = p(-7.457, 0, v)
    const wall = facade(g, x, z, axis - Math.PI / 2)
    const first = g.positions.length
    wall.box(0, 1.777, 0.262, 7.188, 3.628, 0.543, 0x586770, types.curtain)
    for (const u of [-2.63, -1.31, 0, 1.31, 2.63]) {
      wall.box(u, 1.617, -0.037, 0.097, 3.389, 0.144, silver)
      wall.box(u - 0.18, 1.333, -0.126, 0.064, 0.702, 0.084, silver)
    }
    wall.box(0, 2.89, -0.216, 7.477, 0.686, 0.47, ink)
    lettering(g, wall, 369, 0, 2.861, -0.506, 4.121, 0.498)
    wall.box(-3.08, 1.592, -0.271, 0.977, 2.774, 0.622, dark)
    lettering(g, wall, id, -3.081, 1.762, -0.632, 3.184, 1.025)
    g.foundation(first, x, z)
  }
  for (const sign of [-1, 1]) {
    const [x, , z] = p(0, 0, sign * 38.991)
    const entry = facade(g, x, z, axis + (sign > 0 ? Math.PI : 0))
    const start = g.positions.length
    entry.box(0, 4.601, -0.412, 11.976, 1.903, 1.186, 0x393d42, types.panel)
    entry.box(0, 3.667, -0.471, 12.159, 0.187, 1.484, steel)
    entry.sign(348, 3.619, 4.577, -1.076, 3.524, 1.334)
    entry.sign(371, -2.731, 4.596, -1.087, 2.939, 0.741)
    for (const u of [-4.411, -0.013, 4.421]) entry.box(u, 2.904, -0.971, 0.057, 1.523, 0.049, steel)
    for (let j = -10; j <= 10; j++)
      entry.box(j * 0.459, 2.214, -0.97, 0.463, 0.193, 0.191, j % 2 ? amber : ink)
    for (const s of [-1, 1]) {
      entry.box(s * 5.554, 1.913, -0.218, 0.634, 3.894, 0.784, stone)
      entry.box(s * 2.176, 3.531, -0.698, 0.339, 0.086, 0.283, warm, types.glow)
      g.cylinder(...entry.p(s * 4.969, 0.025, -1.124), 0.117, 1.192, amber, 8)
      for (const y of [0.571, 0.987]) g.cylinder(...entry.p(s * 4.969, y, -1.124), 0.129, 0.104, ink, 8)
    }
    g.foundation(start, x, z)
    world.obstacle({
      p: [
        entry.p(-5.207, 0, -1.129),
        entry.p(5.207, 0, -1.129),
        entry.p(5.207, 0, -0.781),
        entry.p(-5.207, 0, -0.781),
      ].map(([a, , b]) => [a, b]),
      minHeight: 2.119,
      height: 5.597,
    })
  }
}
