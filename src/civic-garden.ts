import { type Batch, types, tau, sin, cos, type V } from './geometry.ts'
import { type World } from './world.ts'
import { facade, silver } from './architecture.ts'
import { obstacle, wall } from './speck-design.ts'
import { bench, tree } from './props.ts'
import { buff, pale, sill, copper, seam, hipRoof, light } from './civic-design.ts'

const gravel = 0xd9b291,
  iron = 0x455255

// Twin covered walks. Keep the open middle of each colonnade and the
// mapped east–west paths through the garden and around the rink unobstructed.
function walk(g: Batch, world: World, east: boolean) {
  const x = east ? 30.04 : -56.52,
    start = g.positions.length,
    w = 6.69
  const z0 = 117.28,
    z1 = 176.3,
    z = (z0 + z1) / 2
  g.ground(x, z, w, z1 - z0, 0.106, 0xb5a894, types.pavers)
  for (const s of [-1, 1]) {
    const t = x + s * 2.32
    for (let j = 0; j < 12; j++) {
      const u = 123.44 + j * 4.57
      g.box(t, 2.8, u, 1.07, 5.61, 1.02, buff, 0, types.brick)
      g.box(t, 0.36, u, 1.17, 0.71, 1.13, sill)
      g.box(t, 5.39, u, 1.24, 0.44, 1.24, pale)
      world.block(t, u, 1.08, 1.05, 5.68)
    }
    g.box(t, 5.71, z, 0.95, 0.46, z1 - z0, sill)
  }
  g.box(x, 6.02, z, w, 0.26, z1 - z0, 0x7d6c53)
  for (let i = 0; i < 12; i++) g.box(x, 5.83, 121.16 + i * 4.57, 0.32, 0.13, 0.33, 0xf4e2c3, 0, types.glow)
  hipRoof(g, x, z, 6.17, w + 0.46, z1 - z0 + 0.21, 2.56, copper)
  obstacle(world, facade(g, x, z), 0, 0, w, z1 - z0, 8.77, 5.62)
  // The low pavilion terminates at the square hipped-roof entrance, with
  // glass-block returns along the former line of City Centre Drive.
  const u = east ? 35.48 : -57.2,
    v = 112.09
  g.box(u, 3.2, v, 8.92, 6.44, 9.53, buff, 0, types.brick)
  world.block(u, v, 8.93, 9.53, 8.04)
  const f = facade(g, u, v - 4.77)
  f.box(0, 3.19, -0.061, 3.51, 6.28, 0.211, 0x2a3033)
  f.box(0, 2.15, -0.149, 2.31, 4.31, 0.152, 0x454440)
  for (const s of [-1, 1]) {
    light(g, f, s * 3.28, 1.88, 0, 0.51, 0.68, 1, 1)
    light(g, f, s * 3.28, 4.77, 0, 0.51, 0.68, 1, 1)
    g.cylinder(u + 2.08 * s, 0, v - 5.11, 0.52, 6.58, pale, 14)
    world.block(u + 2.08 * s, v - 5.11, 1.06, 1.04, 6.62)
  }
  hipRoof(g, u, v, 6.44, 10.74, 11.25, 2.93, copper)
  const t = u + (east ? 1 : -1) * 14.05
  g.box(t, 2.45, v, 19.28, 4.93, 8.44, 0x998e76, 0, types.plaster)
  g.box(t, 4.93, v, 19.8, 0.26, 8.79, silver)
  g.ground(t, v, 19.26, 8.44, 5.08, 0xa09f94, types.roofing)
  for (const s of [-1, 1]) {
    const row = facade(g, t, v - s * 4.21, s > 0 ? 0 : Math.PI)
    wall(g, row, 0, 1.66, 4.73, -0.069, 19.22, 63, 10, 0xc9dbd5, types.mirror)
    row.box(0, 1.46, 0, 19.45, 0.35, 0.42, pale)
    for (let i = -3; i <= 3; i++) row.box(i * 3.17, 3.23, -0.149, 0.095, 3.23, 0.22, silver)
  }
  world.block(t, v, 19.55, 8.47, 5.15)
  g.foundation(start, x, 146)
}

function amphitheatre(g: Batch, world: World) {
  // City amphitheatre plan and OSM way 1132617325. Ten fan-shaped
  // seating wedges surrounding a raised semicircular performance area.
  const start = g.positions.length,
    x = 38.64,
    z = 145.04,
    arc = tau / 2
  const point = (a: number, r: number, h: number): V => [x + sin(a) * r, h, z + cos(a) * r]
  function band(a: number, b: number, r: number, t: number, h: number, c: number) {
    g.quad(point(a, r, h), point(b, r, h), point(b, t, h), point(a, t, h), c, types.concrete)
  }
  function riser(a: number, b: number, r: number, lo: number, hi: number, c: number) {
    g.quad(point(a, r, lo), point(b, r, lo), point(b, r, hi), point(a, r, hi), c, types.concrete)
  }
  for (let i = 0; i < 20; i++) {
    const a = (i * arc) / 20,
      b = a + arc / 20
    const aisle = i === 9 || i === 10,
      steps = 6
    if (!aisle)
      for (let row = 0; row < steps; row++) {
        const r = 8.41 + (6.8 * row) / steps,
          y = 0.29 + (2.83 * (row + 1)) / steps
        band(a, b, r, r + 6.8 / steps, y, aisle ? 0xa49d94 : 0xb4aa9d)
        // The rear of the bowl is on the grade above the garage. Close the
        // bottom skirt against the changing surface under the front row.
        riser(a, b, r, row ? y - 2.83 / steps : 0, y, 0x756f67)
      }
    if (aisle) {
      // The east footpath descends from the stage under the centre of the
      // seating bowl, through a low passage rather than a flight of seats.
      band(a, b, 11.33, 15.39, 3.12, 0xb8afa3)
      band(a, b, 11.33, 15.39, 2.81, 0x7a756e)
      riser(a, b, 11.33, 2.81, 3.12, buff)
      const edge = i === 9 ? a : b
      g.quad(
        point(edge, 8.45, 0),
        point(edge, 15.68, 0),
        point(edge, 15.68, 3.12),
        point(edge, 8.45, 1.01),
        buff,
        types.brick,
        7,
        3,
      )
    }
    riser(a, b, 15.21, aisle ? 2.81 : 0, 4.31, sill)
    riser(a, b, 15.65, aisle ? 2.81 : 0, 4.31, buff)
    band(a, b, 15.21, 15.65, 4.31, pale)
    band(a, b, 11.23, 15.74, 6.83, 0x81878a)
    riser(a, b, 11.21, 6.66, 6.96, iron)
    riser(a, b, 15.74, 6.66, 6.96, iron)
    g.rod(point(a, 11.14, 6.58), point(a, 15.67, 6.58), 0.112, iron, 4, 0.112, false)
    if ((i % 2 === 0 && i !== 10) || i === 9 || i === 11) {
      g.rod(point(a, 14.81, 0.025), point(a, 14.81, 6.66), 0.156, iron, 7)
      g.rod(point(a, 14.81, 3.02), point(a, 14.81, 4.62), 0.397, pale, 4)
    }
    const mid = (a + b) / 2,
      f = facade(g, x, z, mid)
    if (!aisle) obstacle(world, f, 0, 12, 2.29, 7.29, 3.96)
    obstacle(world, f, 0, 13.44, 2.42, 4.62, 7.02, 6.57)
  }
  g.path(
    [
      [43.1, 144.9],
      [57.6, 145.2],
    ],
    2.2,
    0.116,
    0xb6b1a9,
    types.concrete,
  )
  g.box(52.04, 2.75, 145, 0.59, 0.15, 0.39, 0xfde3af, 0, types.glow)
  obstacle(world, facade(g, 52.01, 145), 0, 0, 4.57, 4.9, 4.39, 2.81)
  // Central walk connects the public colonnade to the stage. Keep the
  // stair and access drives to the north/south clear of the WC blocks.
  for (const s of [-1, 1]) {
    const v = z + 11.58 * s
    g.box(36.06, 2.09, v, 6.14, 4.27, 7.89, buff, 0, types.brick)
    g.box(36.06, 4.27, v, 6.33, 0.3, 8.01, pale)
    const f = facade(g, 32.96, v, Math.PI / 2)
    f.box(0, 1.52, -0.06, 1.38, 3.02, 0.14, iron)
    f.box(0, 1.91, -0.15, 0.48, 0.46, 0.09, 0xeeeeed)
    world.block(36.06, v, 6.14, 7.85, 4.35)
  }
  g.box(37.08, 4.72, z, 7.46, 0.25, 12.4, 0x7f9398)
  for (const s of [-1, 1]) {
    g.cylinder(38.12, 0, z + s * 5.67, 0.142, 4.85, iron, 7)
    world.block(38.12, z + s * 5.67, 0.31, 0.31, 4.86)
  }
  g.ground(37.78, z, 8.05, 10.84, 0.125, 0xab9e92, types.concrete)
  obstacle(world, facade(g, 37.08, z), 0, 0, 7.57, 12.54, 4.94, 4.49)
  g.foundation(start, x, z)
}

function jubilee(g: Batch, world: World) {
  // The Queen Elizabeth II Jubilee Garden, between the west covered walk
  // and Living Arts Drive. Brick edges surround a lawn and white pergola.
  g.ground(-78, 143.8, 43.66, 49.95, 0.054, 0x8db05d, types.lawn)
  for (const z of [121.72, 143.87, 163.41]) g.ground(-77.4, z, 43.91, 2.56, 0.081, gravel, types.pavers)
  for (const x of [-92.55, -64.72]) g.ground(x, 142.42, 2.75, 43.94, 0.083, gravel, types.pavers)
  g.ground(-102.7, 143.71, 14.82, 3.22, 0.082, gravel, types.pavers)
  for (const [x, z, w, d, h] of [
    [-90.9, 118.19, 16.47, 0.65, 2.46],
    [-99.08, 129.69, 0.69, 23.57, 2.18],
    [-99.08, 156.68, 0.69, 21.16, 2.03],
    [-88.02, 167.43, 22.51, 0.64, 2.15],
  ]) {
    g.box(x, h / 2, z, w, h, d, buff, 0, types.brick)
    g.box(x, h, z, w + 0.082, 0.117, d + 0.086, pale)
    world.block(x, z, w, d, h)
  }
  facade(g, -90.9, 117.79).sign(465, 0, 1.67, -0.15, 11.88, 0.51)
  for (let j = 0; j < 8; j++) {
    for (const x of [-96.12, -61.97]) {
      const z = 121.44 + j * 6.24
      if (Math.abs(z - 144) < 2.11) continue
      tree(g, x, z, 6.83 + 1.72 * cos(j * 1.3), 351 + j * 2 + (x < -90 ? 1 : 0), false, false)
      world.block(x, z, 0.43, 0.43, 5.4)
    }
  }
  for (const z of [125.93, 159.85]) {
    const s = z < 145 ? -1 : 1
    g.ground(-77.69, z, 24.75, 2.92, 0.094, 0x7d6a4b)
    for (let j = 0; j < 23; j++) {
      const x = -89.04 + j * 1.05
      g.ball(x, 0.58, z, 0.79, 0.59, 0.92, j % 2 ? 0x546629 : 0x70802f, 6, 4)
      for (let k = 0; k < 3; k++)
        g.ball(
          x + 0.25 * (k - 1),
          0.254,
          z + s * 1.03,
          0.245,
          0.25,
          0.251,
          [0xe4ba42, 0xcc544f, 0xf3dfae][j % 3],
          4,
          3,
        )
    }
    world.block(-77.56, z, 24.47, 2.61, 0.92)
  }
  for (const z of [135.13, 152.32]) {
    bench(g, -90.42, z, -Math.PI / 2)
    world.block(-90.42, z, 0.72, 2.28, 1.06)
  }
  const pergola = facade(g, -76.91, 166.19),
    ivory = 0xfff9ee
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) pergola.box(s * 1.24, 1.29, t * 0.48, 0.123, 2.62, 0.123, ivory)
    pergola.box(0, 2.56, s * 0.53, 3.48, 0.19, 0.118, ivory)
    for (let j = 1; j < 8; j++) pergola.box(s * 1.24, 0.27 + j * 0.241, 0, 0.037, 0.063, 0.95, ivory)
    pergola.box(s * 0.95, 0.255, 0, 0.129, 0.49, 0.53, ivory)
  }
  pergola.box(0, 0.49, 0, 2.19, 0.103, 0.64, ivory)
  for (let j = -5; j <= 5; j++) {
    const h = 0.77 - 0.011 * j * j
    pergola.box(0.183 * j, 0.49 + h / 2, 0.31, 0.163, h, 0.091, ivory)
    pergola.box(j * 0.302, 2.69, 0, 0.089, 0.11, 1.59, ivory)
  }
  world.block(-76.91, 166.19, 2.69, 1.18, 2.74)
}

export function precinct(g: Batch, world: World) {
  // Distinct pedestrian bands over City Centre Drive on both sides of
  // the fountain stair. Keep the flush route across the whole precinct.
  g.ground(-17.25, 94.2, 175.36, 27.41, 0.064, 0xbdb6ab, types.plaster)
  for (const z of [82.2, 90.9, 99.44, 107.96]) g.ground(-18, z, 172, 0.061, 0.079, 0x968d82)
  for (let i = 0; i < 15; i++) g.ground(-98.86 + i * 11.6, 94.41, 0.074, 26.5, 0.08, 0xa09789)
  for (let i = 0; i < 2; i++) {
    const x = -44.14 + i * 9.62
    for (let j = 0; j < 7; j++) {
      const z = 106.07 + j * 8.37
      if (j === 1 || j === 5) continue
      g.ground(x, z, 3.09, 3.09, 0.096, 0x705e44)
      tree(g, x, z, 7.23 + 0.481 * (j % 3), 321 + i * 9 + j, false, false)
      world.block(x, z, 0.46, 0.46, 4.61)
    }
  }
  for (const z of [122.53, 131.09, 139.42, 154.77]) {
    for (const x of [-29.29, -48.87]) {
      bench(g, x, z, x < -40 ? Math.PI / 2 : -Math.PI / 2)
      world.block(x, z, 0.82, 2.28, 0.96)
    }
  }
  walk(g, world, false)
  walk(g, world, true)
  jubilee(g, world)
  amphitheatre(g, world)
  // The two one-way drives flank the amphitheatre on Duke of York.
  // They end at the garage shutters. Only the surface approach is modelled.
  garage(g, world, 33.27, 123.72, -Math.PI / 2 - 0.131, 1)
  garage(g, world, 33.1, 165.33, -Math.PI / 2 - 0.05, 1)
  garage(g, world, 45.83, 29.97, -Math.PI / 2 - 0.03, 2)
  garage(g, world, -68.07, 192.88, Math.PI / 2 - 0.11, 2)
}

function garage(g: Batch, world: World, x: number, z: number, yaw: number, lanes: number) {
  const f = facade(g, x, z, yaw),
    width = lanes * 3.06 + 1.01
  const start = g.positions.length
  f.box(0, 1.67, 0.12, width + 0.47, 3.37, 0.66, 0x423f3b)
  f.box(0, 3.15, -0.48, width + 1.37, 0.69, 1.98, buff, types.brick)
  for (const s of [-1, 1]) {
    const u = s * (width / 2 + 0.23)
    f.box(u, 1.55, -0.48, 0.49, 3.15, 1.76, buff, types.brick)
    f.box(u, 0.59, -4.49, 0.39, 1.21, 6.56, sill, types.concrete)
    f.box(u, 1.24, -4.49, 0.43, 0.13, 6.66, pale)
    obstacle(world, f, u, -3.49, 0.53, 7.93, 1.4)
  }
  for (let i = 0; i < lanes; i++) {
    const u = (i - (lanes - 1) / 2) * 3.27
    f.box(u, 1.29, -0.29, 3.01, 2.62, 0.21, 0x272e30, types.panel)
    for (let h = 1; h < 9; h++) f.box(u, h * 0.28, -0.41, 2.99, 0.036, 0.036, 0x6e7173)
    f.box(u, 2.59, -0.75, 2.91, 0.13, 0.092, 0xeebd49)
    for (let j = -3; j <= 3; j++) f.box(u + j * 0.39, 2.59, -0.82, 0.13, 0.135, 0.033, 0x343741)
  }
  f.sign(447, 0, 3.17, -1.54, 1.63, 0.63)
  obstacle(world, f, 0, 0.11, width + 0.98, 0.88, 3.53)
  g.foundation(start, x, z)
}
