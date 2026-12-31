import { cooksville, cooksvilleBuildings } from './cooksville.ts'
import { fivepoints, fivepointsBuildings } from './fivepoints.ts'
import { facade, mechanical, chalk, charcoal, silver } from './architecture.ts'
import { type Batch, type V, types, tau, cos, sin, tint } from './geometry.ts'
import { bench, flag, lamp, planter, tree } from './props.ts'
import type { World } from './world.ts'
import { plans } from './neighbourhood-plans.ts'

export interface Neighbourhood {
  id: string
  name: string
  x: number
  z: number
  yaw: number
  pitch: number
  fact: string
  skip?: number[]
  custom?: Set<number>
  build(g: Batch, world: World, glazing?: Batch): void
}
const sides = [-1, 1],
  white = 0xf8f6ef,
  crimson = 0xb92136,
  glass = 0x729baa,
  slate = 0x4e5156,
  stone = 0xd4cfc2,
  iron = 0x283038
const halfPi = Math.PI / 2

// Keep collision, cladding and site plans on the same OpenStreetMap rings.
function outline(world: World, id: number, height: number, minHeight?: number) {
  world.obstacle({ p: plans[id], height, minHeight })
}
function building(g: Batch, world: World, id: number, height: number, color: number, finish = types.panel) {
  outline(world, id, height)
  const shape = { p: plans[id] }
  g.polygon(shape, height, color, finish, 0, 0xabaeac)
  g.polygon(shape, height + 0.32, stone, types.concrete, height - 0.25, 0xb8b9b6)
}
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
  box(-9.15, 3.08, 0, 8.6, 6.16, 8, 0xd7c7af, types.plaster)
  box(-9.15, 6.21, 0, 8.9, 0.28, 8.3, crimson)
  box(-11.9, 6.3, 1.6, 1.15, 1.8, 1.15, stone)
  box(-11.9, 7.21, 1.6, 1.27, 0.12, 1.27, crimson)
  ridge(g, -199.49, -6137.12, yaw, 8.9, 8.2, 6.32, 1.42, stone, 0x8f4340, 2.5)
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
  facade(g, x, z, yaw - halfPi).sign(70, 0, 2.48, -2.48, 4.48, 0.72)
  railing(g, p(2.13, 3.16, -3.2), p(2.13, 3.16, 3.2), crimson, 1.14)
  box(-1.55, 3.15, 0, 8.24, 0.07, 6.86, crimson)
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
  g.cylinder(x, 13.2, z, 0.97, 1.49, 0x7198aa, 8, 0.97, types.mirror)
  g.cylinder(x, 14.69, z, 1.17, 0.22, crimson, 8)
  g.cylinder(x, 14.9, z, 1.19, 0.72, crimson, 8, 0.015)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    g.cylinder(x + 0.97 * cos(a), 13.19, z + 0.97 * sin(a), 0.06, 1.54, white, 6)
    g.rod([x + 1.19 * cos(a), 14.92, z + 1.19 * sin(a)], [x, 15.64, z], 0.04, 0x941827, 5)
  }
  outline(world, 116622331, 6.4)
  world.block(x, z, 3.5, 3.5, 15.62)
  g.foundation(start, x, z)
  // The bridge sidewalk feeds the lookout deck on the harbour side.
  g.ground(-194, -6136.2, 35, 14, 0.096, 0xcec4b2, types.paving, -0.09)
  g.ground(-181.1, -6132.7, 10, 8.6, 0.105, 0xc5beaf, types.paving, -0.09)
  const edge = facade(g, -180.6, -6139.16, -0.11)
  for (let i = 0; i <= 4; i++) {
    edge.box(i * 2.28 - 5, 0.57, 0, 0.34, 1.14, 0.35, stone, types.limestone)
    edge.box(i * 2.28 - 5, 1.18, 0, 0.42, 0.12, 0.44, chalk)
  }
  railing(g, edge.p(-5, 0.09, 0), edge.p(4.12, 0.09, 0), crimson, 0.93)
  g.path(
    [
      [-186.4, -6139.3],
      [-177, -6138.5],
      [-173.3, -6131],
    ],
    0.55,
    0.143,
    stone,
    types.limestone,
  )
  bench(g, -181.5, -6138, -0.1)
  for (let i = 0; i < 3; i++) {
    const a = -187.4 + i * 1.55,
      b = -6131.79 + i * 0.13
    g.cylinder(a, 0, b, 0.138, 0.83, iron, 8)
    g.cylinder(a, 0.68, b, 0.14, 0.065, silver, 8)
  }
  flag(g, -208, -6134, 9, 0.66)
  bench(g, -211, -6133, 0.09)
  planter(g, -208, -6140, 2.8, 1.3, 129)
}

// Cast-iron clock with two enameled faces, raised hour marks and hands.
function clock(g: Batch, x: number, z: number) {
  const f = facade(g, x, z, 0.21)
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
      const point = (r: number): V => f.p(s * r * sin(a), 4.25 + r * cos(a), 0.233 * s)
      g.rod(point(0.51), point(0.638), 0.025, iron, 5)
    }
    for (const [a, b] of [
      [0.4, 0.32],
      [1.99, 0.55],
    ])
      g.rod(f.p(0, 4.25, 0.25 * s), f.p(s * b * sin(a), 4.25 + b * cos(a), 0.25 * s), 0.037, iron)
    g.ball(...f.p(0, 4.25, 0.25 * s), 0.07, 0.07, 0.07, 0xa88a38)
  }
  g.cylinder(x, 5.02, z, 0.24, 0.23, iron, 8, 0.074)
  g.ball(x, 5.29, z, 0.096, 0.12, 0.096, 0xba9550)
}
function streetsville(g: Batch, world: World) {
  g.polygon({ p: plans[443393766] }, 0.116, 0xbe9380, types.paving)
  const start = g.positions.length
  const yaw = 0.095,
    x = -4271.1,
    z = 3803.42
  const f = facade(g, x, z, yaw)
  outline(world, 42379548, 8.45)
  f.box(0, 3.15, 0, 27, 6.3, 9.6, 0xede7d8, types.plaster)
  ridge(g, x, z, yaw, 27.6, 10, 6.3, 2.33, white, slate)
  for (let j = 0; j < 11; j++) {
    const u = -12 + j * 2.4
    const [a, , b] = f.p(u, 0, -4.82)
    sash(g, a, b, yaw, 4.76, 1, 1.5)
    for (const s of sides) f.box(u + s * 0.75, 4.8, -4.86, 0.32, 1.58, 0.12, iron)
    f.box(u, 1.29, -4.88, 2.16, 2.38, 0.15, glass, types.curtain)
    f.box(u, 2.97, -4.9, 2.3, 0.59, 0.25, [iron, 0x6b3d2e, 0x335d52][Math.floor(j / 4)])
    if (j % 2 === 0) f.box(u, 1.53, -6.25, 0.16, 3, 0.16, iron)
  }
  f.box(0, 3.25, -5.65, 27.3, 0.22, 1.9, iron)
  f.box(0, 6.24, -4.84, 27.4, 0.23, 0.27, chalk)
  for (const s of sides) {
    for (const h of [1.79, 4.86]) {
      const [a, , b] = f.p(-13.52, 0, s * 1.84)
      sash(g, a, b, yaw + halfPi, h, 1.33, 1.67)
    }
  }
  g.foundation(start, x, z)
  const first = g.positions.length
  const shelter = facade(g, -4276.3, 3780.5, 0.081)
  for (const s of sides) for (const t of sides) shelter.box(4.55 * s, 2.23, 4.3 * t, 0.29, 4.46, 0.29, slate)
  shelter.box(0, 4.44, 0, 10.24, 0.3, 9.8, slate)
  for (let j = -4; j <= 4; j++) shelter.box(j, 4.66, 0, 0.24, 0.18, 9.81, 0x78878b)
  ridge(g, -4276.3, 3780.5, 0.081, 10.45, 10, 4.71, 1.02, glass, 0x677a7d, 4.94)
  outline(world, 1356238242, 5.8, 4.25)
  g.foundation(first, -4276, 3780)
  clock(g, -4285.1, 3785.3)
  world.block(-4285.1, 3785.3, 0.9, 0.9, 5.36)
  // Cenotaph at the Queen Street end of the square.
  const cx = -4212.6,
    cz = 3771.9
  for (const [y, w, h, c] of [
    [0.27, 9, 0.48, 0x885d4e],
    [0.75, 4.5, 0.54, 0xa49889],
    [1.24, 3.32, 0.44, 0x835543],
    [3.92, 2.65, 5.08, 0x9d6c54],
    [6.48, 3, 0.18, stone],
    [6.69, 3.17, 0.19, 0x7c5238],
  ])
    g.box(cx, y, cz, w, h, w, c, 0.08, types.limestone)
  for (let i = 0; i < 4; i++) {
    const f = facade(g, cx, cz, i * halfPi + 0.08)
    f.box(0, 3.88, -1.35, 1.26, 3.79, 0.07, 0x554739)
    f.box(0, 3.88, -1.4, 1.14, 3.67, 0.04, 0x63726d)
    for (const s of sides) f.box(s * 1.13, 3.86, -1.25, 0.43, 4.86, 0.48, 0x8e593d, types.limestone)
  }
  world.block(cx, cz, 4.5, 4.5, 6.8)
  flag(g, -4215.8, 3780, 11, 0.65)
  for (let j = 0; j < 5; j++) {
    const a = -4264 + 10 * j,
      b = 3790 - j * 0.82
    tree(g, a, b, 5.15, 315 + j)
    bench(g, a + 2.5, b - 0.9, 0.08)
    planter(g, a, b, 2.13, 1.55, j * 36 + 5)
    lamp(g, a, 3772 - j * 0.72, 5.94)
    g.box(a + 1, 4.67, 3772 - j * 0.72, 1.22, 2.22, 0.09, [0x32a8b9, 0xdd8f24, 0xc84249][j % 3], 0.095)
    g.box(a + 1, 4.81, 3772 - j * 0.72, 1.25, 0.13, 0.1, white, 0.095)
  }
}

// The roof scans place the crown of the sphere at (-6159, 2093), 34.7 m above grade.
// Each course of the steel lattice is offset by half a panel from the previous one.
function atrium(g: Batch, world: World) {
  const x = -6159,
    z = 2093,
    y = 21,
    r = 13.7,
    segments = 30
  const node = (i: number, j: number): V => {
    const u = ((i + (j % 2) * 0.5) * tau) / segments,
      v = -0.71 + j * 0.19
    return [x + r * sin(u) * cos(v), y + r * sin(v), z + r * cos(u) * cos(v)]
  }
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < segments; i++) {
      const a = node(i, j),
        b = node(i + 1, j),
        c = node(i + 1, j + 1),
        d = node(i, j + 1)
      const hue = [0x87afc2, 0xb1cbd2, 0x94b8c8, 0xa2c3ce][(i + 3 * j) % 4]
      if (j % 2) {
        g.tri(a, b, c, hue, types.mirror)
        g.tri(a, c, d, 0x86aab7, types.mirror)
        g.rod(a, c, 0.074, silver, 5, 0.074, false)
      } else {
        g.tri(a, b, d, hue, types.mirror)
        g.tri(b, c, d, 0x8aaeb7, types.mirror)
        g.rod(b, d, 0.074, silver, 5, 0.074, false)
      }
      g.rod(a, d, i % 5 ? 0.069 : 0.14, chalk, 5, 0.069, false)
      g.rod(a, b, 0.056, silver, 5, 0.056, false)
    }
  g.cylinder(x, 10.5, z, 17, 2.3, slate, 30, 15)
  g.cylinder(x, 12.73, z, 15.34, 0.73, silver, 30, 15.32)
  g.cylinder(x, 13.46, z, 15.26, 0.24, chalk, 30, 15.1)
  g.cylinder(x, 34.6, z, 0.75, 0.13, silver, 14)
  world.block(x, z, 24, 24, 34.7)
  for (const [yaw, length] of [
    [0.75, 108],
    [0.75 + Math.PI, 117],
    [0.75 + halfPi, 110],
    [halfPi - 0.034, 87],
  ]) {
    const { p, box } = facade(g, x, z, yaw)
    const run = length - 14
    box(0, 11.07, 14 + run / 2, 14.7, 2.7, run, 0xb1b9be, types.panel)
    for (const sign of sides) {
      g.quad(
        p(7.35 * sign, 12.4, 14),
        p(7.35 * sign, 12.4, length),
        p(0, 15.54, length),
        p(0, 15.54, 14),
        glass,
        types.mirror,
      )
      for (let i = 14; i < length + 0.1; i += 3.65)
        g.rod(p(7.4 * sign, 12.48, i), p(0, 15.6, i), 0.108, silver, 5)
      box(7.35 * sign, 12.41, 14 + run / 2, 0.31, 0.32, run, silver)
    }
    g.tri(p(7.35, 12.42, length), p(-7.35, 12.42, length), p(0, 15.54, length), glass, types.mirror)
    box(0, 15.58, 14 + run / 2, 0.36, 0.26, run, chalk)
  }
}
function doors(g: Batch, x: number, z: number, yaw: number, count: number) {
  const f = facade(g, x, z, yaw)
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * 2.47
    f.box(u, 1.37, 0, 2.41, 2.74, 0.18, iron)
    for (const s of sides) {
      f.box(u + s * 0.584, 1.44, -0.1, 1.045, 2.36, 0.09, 0x53737d, types.mirror)
      f.box(u + s * 0.11, 1.17, -0.204, 0.055, 0.52, 0.11, silver)
      f.box(u + s * 0.584, 0.92, -0.158, 1.04, 0.059, 0.025, silver)
    }
  }
}
function erinMills(g: Batch, world: World) {
  const start = g.positions.length
  building(g, world, 10279736, 9.66, 0xccb8a1, types.brick)
  const mall = { p: plans[10279736] }
  // Continuous lintels follow the curved east face and the angles of the anchor stores.
  for (let i = 0; i < mall.p.length; i++) {
    const [a, b] = mall.p[i],
      [c, d] = mall.p[(i + 1) % mall.p.length]
    const w = Math.hypot(c - a, d - b)
    if (w < 2) continue
    const wall = facade(g, (a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a))
    for (const y of [1.05, 5.4, 8.82, 9.33])
      wall.box(0, y, 0, w + 0.12, y === 5.4 ? 0.37 : 0.16, 0.42, y === 5.4 ? 0x6d625f : stone)
    for (let j = 5; j < w; j += 9.5) wall.box(j - w / 2, 5, 0, 0.65, 9.7, 0.55, 0xc5baae)
  }
  mechanical(g, mall, 9.99, 1187)
  g.polygon({ p: plans[698124071] }, 12.1, 0x888985, types.panel, 9.7, 0xc3c2bf)
  outline(world, 698124071, 12.1)
  atrium(g, world)
  // Sweeping, faceted glass food court over the entrance on the Erin Mills Parkway side.
  const center = plans[10279736]
  const i0 = center.findIndex(([x]) => x === -6050.6)
  for (let i = i0; i < i0 + 15; i++) {
    const [a, b] = center[i],
      [c, d] = center[i + 1],
      w = Math.hypot(c - a, d - b)
    if (w < 2 || a < -6052) continue
    const f = facade(g, (a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a) + Math.PI)
    f.box(0, 9.7, 0.36, w + 0.14, 10.18, 2.13, 0x80a8b6, types.curtain)
    f.box(0, 14.94, 3.55, w + 0.55, 0.59, 10.59, chalk)
    f.box(0, 4.69, 0.26, w + 0.87, 0.63, 3.24, silver)
    f.box(w / 2, 9.66, -0.78, 0.28, 10.18, 0.61, white)
  }
  const entry = facade(g, -6041.65, 2095.34, -halfPi - 0.03)
  entry.box(0, 2.35, 0, 34, 4.7, 2.5, 0x56707a, types.curtain)
  entry.box(0, 4.42, -1.9, 27, 0.54, 7.2, slate)
  entry.box(0, 4.65, -5.53, 27, 0.26, 0.25, silver)
  entry.box(0, 7.77, -1.92, 21.86, 3.67, 1.65, iron)
  entry.sign(65, 0, 7.77, -2.92, 21.65, 3.57)
  const west = facade(g, -6245.8, 2087.6, halfPi - 0.036)
  west.box(0, 6.47, 0.81, 48, 13.05, 3.1, 0xa2aaab, types.panel)
  west.box(0, 5.46, -0.85, 23, 10.85, 0.62, glass, types.curtain)
  west.box(0, 4.2, -3.41, 28, 0.54, 6.21, white)
  west.sign(65, 0, 8.19, -1.48, 18, 3.28)
  doors(g, -6247.09, 2087.6, halfPi - 0.036, 5)
  g.foundation(start, -6159, 2093)
  // The drop-off is downhill of the central court. Keep the doors at local grade.
  const first = g.positions.length
  doors(g, -6040.22, 2095.3, -halfPi - 0.03, 6)
  g.foundation(first, -6040.22, 2095.3)
  g.ground(-6035, 2095.4, 42, 13, 0.085, 0xbeb7a7, types.paving, -halfPi - 0.03)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) entry.box(s * (8.6 + i * 2.12), 2.23, -4.7, 0.31, 4.46, 0.31, chalk)
    planter(g, -6034, 2095 + s * 11, 4, 2.5, s + 4)
    bench(g, -6035, 2095 + s * 7, halfPi)
  }
  for (let i = -6; i <= 6; i++) entry.box(i * 1.55, 0.47, -7, 0.17, 0.92, 0.17, iron)
  for (let i = -6; i <= 6; i++) {
    entry.box(i * 1.55, 0.95, -7, 0.18, 0.075, 0.18, silver)
    entry.box(i * 1.55, 0.81, -7, 0.18, 0.08, 0.18, 0xf4c029)
  }
  for (const sign of sides) tree(g, -6034.4, 2095.4 + sign * 17.65, 6.1, 77 + sign)
}

function pearson(g: Batch, world: World) {
  const start = g.positions.length,
    x = 8017,
    z = 5544
  building(g, world, 59429816, 4.35, 0xb5ad9f, types.concrete)
  mechanical(g, { p: plans[59429816] }, 4.68, 679)
  const f = facade(g, 7996, 5563, halfPi + 0.09)
  f.box(0, 2.7, -0.13, 35.6, 1.62, 0.42, 0x4d6471, types.curtain)
  f.box(0, 3.54, -0.27, 36.1, 0.23, 0.68, stone)
  f.box(0, 3.6, -1.66, 10.6, 0.39, 4.26, silver)
  doors(g, 7995.55, 5563, halfPi + 0.09, 2)
  // Pearson's glazed cab, service deck and splayed upper shaft.
  const ring = (y: number, h: number, r: number, r2: number, c: number, n = 16, k = 0) =>
    g.cylinder(x, y, z, r, h, c, n, r2, k)
  ring(0, 6.33, 7.54, 5.01, stone, 18, types.concrete)
  ring(6.33, 38, 4.64, 4.36, 0xd2c9b9, 24, types.concrete)
  ring(42.17, 0.67, 6.33, 6.34, iron, 20)
  ring(42.84, 2.48, 4.62, 4.62, stone, 20)
  ring(45.32, 7.58, 4.62, 8.88, 0x526579, 20, types.mirror)
  ring(52.9, 4.63, 9.03, 11.7, 0x384755, 20, types.mirror)
  ring(57.53, 0.53, 11.97, 11.97, iron, 20)
  ring(58.06, 3.68, 11.58, 7.75, 0x75818a, 20, types.panel)
  ring(61.74, 0.74, 7.75, 5.05, slate, 20)
  ring(62.48, 3.54, 5.05, 7.4, 0x415263, 20, types.mirror)
  ring(66.02, 0.46, 7.54, 7.54, iron, 20)
  ring(66.48, 1, 7.3, 6.65, 0x9fa3a2, 20)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20,
      point = (r: number, y: number): V => [x + r * cos(a), y, z + r * sin(a)]
    g.rod(point(4.65, 45.32), point(8.98, 52.89), 0.12, iron, 6)
    g.rod(point(9.07, 52.89), point(11.79, 57.53), 0.118, iron, 6)
    g.rod(point(5.05, 62.48), point(7.45, 66.02), 0.083, iron, 6)
    for (const [r, y] of [
      [6.12, 42.83],
      [6.3, 67.48],
    ]) {
      g.rod(point(r, y), point(r, y + 1.12), 0.064, silver, 5)
      g.rod(point(r, y + 1.12), [x + r * cos(a + tau / 20), y + 1.12, z + r * sin(a + tau / 20)], 0.051, iron)
      if (i % 5 === 0) g.ball(...point(r, y + 1.16), 0.18, 0.18, 0.18, 0xfe3635, 7, 4, types.glow)
    }
  }
  ring(67.48, 1.72, 0.24, 0.19, iron, 8)
  g.box(x, 69.29, z, 7.24, 0.29, 0.74, crimson, 0.13)
  g.ground(7985, 5562, 64, 20.2, 0.091, 0x8b8883, types.concrete, halfPi + 0.09)
  world.block(x, z, 16.52, 16.52, 67.48)
  g.foundation(start, x, z)
  flag(g, 7988, 5551, 9, 0.68)
}

function malton(g: Batch, world: World) {
  const start = g.positions.length
  const x = 10863.94,
    z = 8413.55,
    yaw = halfPi - 0.123
  const f = facade(g, x, z, yaw)
  // Straight-wing Avro CF-100. Wing and fuselage spans follow OSM's aircraft outline;
  // the offsets in y give the small pitch and bank of the mounted display.
  const point = (u: number, y: number, v: number) => f.p(u, y + 4.94 + 0.084 * v + 0.115 * u, v)
  const tube = (u: number, y: number, a: number, b: number, r: number, r2: number, c: number) =>
    g.rod(point(u, y, a), point(u, y, b), r, c, 14, r2)
  f.box(0, 0.29, 0, 3.77, 0.58, 4.42, 0xb0aaa1, types.concrete)
  g.rod(f.p(0, 0.58, -0.84), f.p(0, 4.6, 0.22), 0.89, 0xbdbcb3, 8, 0.59)
  tube(0, 0, -7.66, -2.92, 0.29, 0.69, 0xc1cbce)
  tube(0, 0, -2.92, 4.22, 0.69, 0.73, 0xd8dcdd)
  tube(0, 0, 4.22, 6.17, 0.73, 0.59, silver)
  tube(0, 0, 6.17, 7.16, 0.6, 0.39, iron)
  tube(0, 0, 7.16, 7.97, 0.39, 0.042, iron)
  tube(0, 0.48, 1.45, 3.37, 0.15, 0.56, 0x415563)
  tube(0, 0.48, 3.37, 4.53, 0.56, 0.49, 0x415563)
  tube(0, 0.48, 4.53, 5.57, 0.49, 0.094, 0x415563)
  tube(0, 0.48, 3.85, 3.97, 0.57, 0.57, silver)
  for (const s of sides) {
    const u = s * 1.27
    tube(u, 0, -3.67, -3.17, 0.5, 0.56, slate)
    tube(u, 0, -3.17, 3.84, 0.56, 0.65, silver)
    tube(u, 0, 3.84, 4.06, 0.65, 0.62, chalk)
    tube(u, 0, 4.06, 4.085, 0.5, 0.5, iron)
    for (const y of [-0.097, 0.097]) {
      g.quad(
        point(u, y, -1.45),
        point(8.26 * s, y, -0.29),
        point(8.26 * s, y, 1.51),
        point(u, y, 2.24),
        silver,
      )
      g.quad(
        point(0, y + 0.68, -7.55),
        point(3.88 * s, y + 0.68, -7.33),
        point(3.88 * s, y + 0.68, -6.45),
        point(0, y + 0.68, -5.28),
        silver,
      )
    }
    g.rod(point(u, 0, 2.24), point(8.26 * s, 0, 1.5), 0.125, 0xe5e7e6, 6, 0.1)
    g.rod(point(u, 0, -1.45), point(8.26 * s, 0, -0.29), 0.105, slate, 6, 0.097)
    tube(8.26 * s, 0.05, -1.53, 1.99, 0.19, 0.26, 0xd0432b)
    tube(8.26 * s, 0.05, 1.99, 2.54, 0.26, 0.019, 0xe43d23)
    for (const [r, offset, c] of [
      [0.66, 0.13, 0x19376d],
      [0.48, 0.15, white],
      [0.26, 0.17, crimson],
    ]) {
      g.rod(point(5.45 * s, offset, 0.55), point(5.45 * s, offset + 0.019, 0.55), r, c, 14)
      g.rod(point(5.45 * s, -offset, 0.55), point(5.45 * s, -offset - 0.019, 0.55), r, c, 14)
    }
    const v = 0.115 * s
    g.quad(point(v, 0.1, -7.53), point(v, 3.16, -7.64), point(v, 3.16, -6.34), point(v, 0.1, -4.41), silver)
    g.quad(
      point(v, 3.16, -7.64),
      point(v, 3.61, -7.75),
      point(v, 3.61, -6.68),
      point(v, 3.16, -6.34),
      crimson,
    )
    g.rod(point(0.48 * s, 0.09, -4.73), point(0.46 * s, 0.09, -6.16), 0.106, crimson, 6)
  }
  world.block(x, z, 2, 2, 5.5)
  world.obstacle({
    p: [
      [10861, 8405],
      [10867, 8405],
      [10867, 8422],
      [10861, 8422],
    ],
    height: 6,
    minHeight: 3.5,
  })
  g.foundation(start, x, z)
  g.cylinder(x, 0.05, z, 3.31, 0.14, 0xbdb3a0, 22)
  flag(g, 10851.5, 8417.7, 8, 0.56)
  bench(g, 10861, 8427, -0.39)
  bench(g, 10867, 8426, 0.56)
  const sign = facade(g, 10884.7, 8435, Math.PI + 0.09)
  sign.box(0, 0.52, 0, 9.2, 1.04, 1.31, 0x9b9382, types.limestone)
  for (const s of sides) sign.box(4.13 * s, 1.79, 0, 0.47, 3.58, 0.52, iron)
  sign.sign(66, 0, 2.28, -0.26, 8, 2.3)
}

function meadowvale(g: Batch, world: World) {
  const first = g.positions.length
  building(g, world, 32936746, 9.52, 0xe1dfd7, types.panel)
  const f = facade(g, -6254.1, 6737.15, 2.199)
  const colors = [
    0x1466a7, 0x157dbb, 0x138ac0, 0x2094c3, 0x12a3b4, 0x22a596, 0x61b273, 0x86ba4b, 0xbdca44, 0xe1d443,
  ]
  // Projecting vertical fins run from lake blue to yellow across the west-facing curtain wall.
  f.box(0, 5.13, 0, 66, 10.26, 0.82, 0x5d8390, types.curtain)
  f.box(0, 10.48, -1.9, 70, 0.71, 6.62, chalk)
  f.box(0, 10.18, -4.95, 70, 0.14, 0.41, white)
  for (let i = 0; i < 64; i++) {
    const u = i * 0.878 - 22
    f.box(u, 6.94, -4.64, 0.49, 6.48, 0.75, colors[Math.floor((i * 10) / 64)])
    f.box(u - 0.21, 6.94, -5.03, 0.11, 6.48, 0.08, white)
  }
  for (let j = -4; j <= 4; j++) {
    const [x, , z] = f.p(j * 7.7, 0, -3.69)
    g.cylinder(x, 0.42, z, 0.178, 9.86, white, 9)
    f.box(j * 7.7, 0.26, -3.69, 0.73, 0.52, 0.73, stone)
  }
  f.box(-32, 5.05, -0.4, 10.1, 10.1, 0.94, 0xf1e9da)
  f.sign(67, -32.1, 3.34, -1.05, 8.64, 1.48)
  for (const u of [-8.42, 16.57]) {
    const [x, , z] = f.p(u, 0, -0.58)
    doors(g, x, z, 2.199, 3)
  }
  f.box(32, 12.14, 9.2, 19.1, 4.65, 16, 0xc3c8c8, types.panel)
  f.box(32, 14.58, 9.2, 19.35, 0.37, 16.4, stone)
  // The east pool wall runs parallel to the main entrance.
  const pool = facade(g, -6170.3, 6723.66, -0.942)
  pool.box(0, 4.8, 0, 53, 8.85, 0.74, glass, types.curtain)
  pool.box(0, 9.58, -0.89, 55, 0.66, 3.1, white)
  for (let j = -6; j <= 6; j++) pool.box(j * 4.12, 4.74, -0.59, 0.29, 9.45, 0.9, chalk)
  mechanical(g, { p: plans[32936746] }, 9.84, 17)
  g.foundation(first, -6228, 6737)
  g.ground(-6261.2, 6742.3, 86, 17, 0.098, 0xd5cfc5, types.paving, 2.199)
  for (const i of [-3, -1, 1, 3]) {
    const [x, , z] = f.p(i * 9.24, 0, -9.42)
    bench(g, x, z, 2.199)
    f.box(i * 9.24, 0.24, -12.07, 5.91, 0.48, 1.12, stone)
    const [a, , b] = f.p(i * 9.24 + 4, 0, -13.88)
    tree(g, a, b, 4.38, 280 + i)
  }
  g.polygon({ p: plans[144187100] }, 0.34, 0xb9a58a, types.concrete, 0, 0xbda07a)
  for (let j = 2; j < 23; j++) {
    const [a, b] = plans[144187100][j],
      [c, d] = plans[144187100][j + 1]
    g.rod([a, 1.25, b], [c, 1.25, d], 0.065, iron, 5)
    g.cylinder(a, 0.32, b, 0.053, 0.97, iron, 6)
  }
}

// Preserve the individual proportions of the cabin, the Anchorage, the Bradley House and outbuildings.
function bradley(g: Batch, world: World) {
  const buildings = [
    {
      id: 270428228,
      x: -4687.21,
      z: -7494.82,
      yaw: 1.66,
      w: 11.4,
      d: 8.66,
      h: 3.97,
      rise: 2.13,
      paint: 0x705a47,
    },
    {
      id: 270428232,
      x: -4743.46,
      z: -7493.59,
      yaw: 2.102,
      w: 14.68,
      d: 11.23,
      h: 4.06,
      rise: 3.6,
      paint: 0xd3d8cd,
    },
    {
      id: 270428230,
      x: -4738.2,
      z: -7451.64,
      yaw: -1.501,
      w: 13.42,
      d: 9.04,
      h: 3.62,
      rise: 2.64,
      paint: 0xeab047,
    },
    {
      id: 270428227,
      x: -4722.29,
      z: -7440.24,
      yaw: -1.492,
      w: 9.55,
      d: 3.92,
      h: 2.9,
      rise: 1.38,
      paint: 0x915645,
    },
    {
      id: 270428229,
      x: -4708.93,
      z: -7428.11,
      yaw: -2.33,
      w: 11.17,
      d: 9.59,
      h: 3.61,
      rise: 2.96,
      paint: 0xa65536,
    },
  ]
  buildings.forEach(({ id, x, z, yaw, w, d, h, rise, paint }, j) => {
    const first = g.positions.length,
      f = facade(g, x, z, yaw)
    const front = -d / 2
    f.box(0, h / 2, 0, w, h, d, paint, types.plaster)
    f.box(0, 0.25, 0, w + 0.2, 0.51, d + 0.16, 0xa49782, types.limestone)
    ridge(g, x, z, yaw, w + 0.83, d + 0.81, h, rise, paint, j === 0 ? 0x625951 : slate, j === 1 ? 4.29 : 0)
    for (const s of sides) {
      for (let y = 0.58; y < h - 0.1; y += j === 0 ? 0.287 : 0.215) {
        if (j === 0) {
          g.rod(
            f.p(-w / 2 - 0.18, y, (d / 2) * s),
            f.p(w / 2 + 0.18, y, (d / 2) * s),
            0.122,
            tint(paint, 0.81 + y * 0.04),
            8,
          )
          f.box(0, y + 0.142, (d / 2) * s, w, 0.065, 0.08, stone)
        } else f.box(0, y, (d / 2) * s, w, 0.043, 0.082, tint(paint, 0.85))
        f.box((w / 2) * s, y, 0, 0.094, 0.046, d, tint(paint, 0.86))
      }
      for (const t of sides) f.box((w / 2) * t, h / 2, (d / 2) * s, 0.16, h, 0.16, j === 0 ? 0x62503d : white)
      const windows = j === 1 || j === 2 ? 2 : 1
      for (let k = 1; k <= windows; k++) {
        const [a, , b] = f.p((w * 0.405 * s * k) / windows, 0, front - 0.116)
        sash(g, a, b, yaw, 1.95, j === 1 ? 1.29 : 1.05, j === 1 ? 1.95 : 1.42)
      }
      if (j === 2) {
        const [a, , b] = f.p(s * (w / 2 + 0.34), 0, 0)
        sash(g, a, b, yaw - s * halfPi, h + 0.72, 0.89, 1.18)
      }
    }
    f.box(0, 1.54, front - 0.09, 1.53, 2.57, 0.27, chalk)
    f.box(0, 1.48, front - 0.26, 1.26, 2.38, 0.12, j === 0 ? 0x70583d : 0x405448)
    f.box(0.45, 1.36, front - 0.34, 0.095, 0.11, 0.11, 0xd2a759)
    for (let i = 0; i < 3; i++) f.box(0, 0.09 + i * 0.145, front - 1.24 + i * 0.39, 2.25, 0.18, 0.49, stone)
    if (j < 3) {
      for (const s of sides) {
        if (j === 0 && s < 0) continue
        f.box(s * w * 0.332, h + rise * 0.61, 0.2, 0.85, rise + 0.14, 0.85, 0x914b3a, types.brick)
        f.box(s * w * 0.332, h + rise * 1.11 + 0.12, 0.2, 0.98, 0.16, 0.98, 0x93533c)
        if (j === 1) {
          f.box(s * 3.19, 5.35, -3.37, 1.79, 2.21, 2.32, white)
          f.box(s * 3.19, 6.5, -3.37, 2.13, 0.21, 2.68, slate)
          const [a, , b] = f.p(s * 3.19, 0, -4.57)
          sash(g, a, b, yaw, 5.41, 0.95, 1.33)
        }
      }
    }
    outline(world, id, h + rise)
    g.foundation(first, x, z)
    for (const side of sides) {
      const [a, , b] = f.p(side * w * 0.291, 0, front - 1.34)
      planter(g, a, b, 1.35, 1.48, j * 9 + side)
    }
  })
  const sign = facade(g, -4695.3, -7499.45, 1.67)
  sign.box(0, 0.82, 0, 0.22, 1.64, 0.22, 0x50362a)
  sign.sign(69, 0, 1.85, -0.13, 2.83, 0.86)
  g.path(
    [
      [-4719, -7491],
      [-4701, -7493],
      [-4691, -7494],
    ],
    2.85,
    0.088,
    0xcabea9,
    types.paving,
  )
  for (const [x, z, h] of [
    [-4671, -7487, 12],
    [-4673, -7496, 10],
    [-4675, -7506, 13],
    [-4685, -7509, 11],
    [-4689, -7508, 7],
    [-4682, -7475, 7],
    [-4676, -7479, 9],
    [-4695, -7505, 9],
    [-4737, -7472, 8],
    [-4729, -7498, 9],
    [-4682, -7505, 8],
    [-4690, -7477, 9],
    [-4699, -7448, 10],
    [-4750, -7477, 11],
    [-4727, -7447, 7],
  ])
    tree(g, x, z, h, x * z)
  bench(g, -4701.48, -7489.5, 0.14)
  lamp(g, -4726.8, -7489.9, 4.51)
}

function yacht(g: Batch, x: number, z: number, yaw: number, len: number, seed: number) {
  const { p, box } = facade(g, x, z, yaw)
  const beam = len * 0.165,
    colour = [0x394e69, 0x276072, 0x995247, 0x395557][seed % 4]
  const hull = [
    [-0.5, 0.56],
    [-0.25, 0.99],
    [0.17, 1],
    [0.39, 0.65],
    [0.51, 0.05],
  ]
  for (let j = 0; j < hull.length - 1; j++) {
    const [a, b] = hull[j],
      [c, d] = hull[j + 1]
    for (const s of sides) {
      const point = (v: number, w: number, y: number) => p(w * beam * s * (y < 0 ? 0.69 : 1), y, len * v)
      g.quad(point(a, b, -0.2), point(c, d, -0.2), point(c, d, 0.71), point(a, b, 0.71), white)
      g.quad(point(a, b, 0.71), point(c, d, 0.71), point(c, d, 0.85), point(a, b, 0.85), colour)
      g.quad(point(a, b, 0.85), point(c, d, 0.85), p(0, 0.85, len * c), p(0, 0.85, len * a), 0xd3d0c9)
    }
  }
  box(0, 0.4, -len * 0.5, beam * 1.12, 0.8, 0.035, white)
  box(0, 1.08, -0.33, beam * 1.24, 0.46, len * 0.36, chalk)
  box(0, 1.42, -0.33, beam * 1.16, 0.31, len * 0.32, glass)
  box(0, 1.66, -0.33, beam * 1.25, 0.17, len * 0.37, chalk)
  const motorboat = seed % 5 === 0
  if (motorboat) {
    box(0, 1.9, -1, beam * 1.48, 0.33, len * 0.42, colour)
    g.rod(p(0, 2, -1), p(0, 3.22, -1), 0.05, silver)
    return
  }
  const h = len * 1.34
  g.rod(p(0, 1.45, 0.29), p(0, h, 0.29), 0.074, chalk, 6, 0.045)
  g.rod(p(0, 2.5, 0.39), p(0, 2.5, -len * 0.38), 0.14, colour, 6, 0.098)
  for (const s of sides) {
    g.rod(p(0, h - 0.24, 0.29), p(0, 0.84, len * 0.45 * s), 0.022, 0x747878, 3)
    g.rod(p(0, h * 0.75, 0.29), p(s * beam, 0.85, 0), 0.019, 0x737b7f, 3)
  }
  if (seed % 3 === 1) g.tri(p(0, h - 0.24, 0.29), p(0, h - 0.73, 0.29), p(0.96, h - 0.48, 0.02), crimson)
}
function marina(g: Batch, world: World) {
  const start = g.positions.length
  const x = 2785.6,
    z = -6677.3,
    yaw = -0.074
  const f = facade(g, x, z, yaw)
  f.box(0, 2.48, 0, 24.3, 4.96, 19.7, 0xcfbfa3, types.brick)
  f.box(0, 3.06, 0, 24.6, 1.67, 20.1, glass, types.curtain)
  f.box(0, 4.24, 0, 25, 0.45, 20.63, white)
  ridge(g, x, z, yaw, 26, 21.57, 4.85, 4.66, chalk, 0x536c71, 7.94)
  f.box(0, 9.04, 0, 5.42, 2.35, 4.61, 0x4e6b78, types.curtain)
  ridge(g, x, z, yaw, 5.98, 5, 10.2, 1.66, white, 0x50676d, 2.21)
  for (const s of sides) {
    f.box(0, 2.78, s * 10.73, 25, 0.37, 2.54, white)
    for (let j = -4; j <= 4; j++) f.box(2.94 * j, 1.38, 11.44 * s, 0.21, 2.75, 0.21, iron)
    railing(g, f.p(-12, 2.97, s * 11.79), f.p(12, 2.97, s * 11.79), iron)
  }
  outline(world, 126308566, 9.4)
  g.foundation(start, x, z)
  // Paved promenade and a timber rub rail along the surveyed quay.
  g.ground(2748.2, -6699.27, 114, 12.75, 0.088, 0xc8b8a4, types.paving, -0.048)
  g.box(2748.2, 0.157, -6706.22, 114, 0.265, 0.73, 0x91704e, -0.048)
  for (let i = 0; i < 23; i++) {
    const u = 2694 + i * 4.92,
      v = -6709.1 + i * 0.234
    if ([2714.6, 2754.7, 2800].some((a) => Math.abs(u - a) < 1.7)) continue
    g.cylinder(u, 0, v, 0.17, 0.59, iron, 9)
    g.cylinder(u, 0.59, v, 0.235, 0.099, slate, 10)
  }
  flag(g, 2770, -6692.4, 9, 0.53)
  bench(g, 2780, -6699.7, 0)
  bench(g, 2768, -6700.8, 0)
  lamp(g, 2800.7, -6693, 5)
  // Three floating docks on the mapped marina pier centrelines.
  for (const [a, b, c, d, rows] of [
    [2800, -6704.3, 2807.7, -6860.9, 18],
    [2754.7, -6706.3, 2763.8, -6836.2, 15],
    [2714.6, -6709.1, 2719.8, -6816.3, 12],
  ]) {
    const len = Math.hypot(c - a, d - b),
      yaw = Math.atan2(c - a, d - b)
    const first = g.positions.length
    const dock = facade(g, a, b, yaw)
    dock.box(0, 0.22, len / 2 - 3, 2.5, 0.39, len + 6, 0xbca688)
    for (let j = 0; j < rows; j++) {
      const v = j * 8.28 + 5
      dock.box(0, 0.26, v, 19.4, 0.31, 0.83, 0xcbb899)
      for (const s of sides) {
        dock.box(9.41 * s, 0.58, v, 0.18, 1.16, 0.19, iron)
        const seed = (j + 11) * rows + (s + 1) * 7 + j
        if (seed % 10 < 3) continue
        const [x, , z] = dock.p(7.44 * s, 0, v + 3.91)
        yacht(g, x, z, yaw + s * halfPi, 8.2 + (seed % 6) * 0.52, seed)
      }
    }
    g.foundation(first, c, d)
  }
}

function paramount(g: Batch, world: World) {
  const first = g.positions.length
  building(g, world, 34204859, 7.15, 0xb89972, types.brick)
  const yaw = 0.083
  const rink = facade(g, 3091.4, 3899.72, yaw)
  // Shallow barrel vault over the spectator bowl. The three smaller rinks sit at an angle to it.
  const arch = (v: number) => 14.45 - 4.62 * (v / 34) ** 2
  for (let j = 0; j < 16; j++) {
    const a = -34 + j * 4.25,
      b = a + 4.25
    const p = (s: number, v: number) => rink.p(47 * s, arch(v), v)
    g.quad(p(-1, a), p(1, a), p(1, b), p(-1, b), 0xb8baba)
    for (const s of sides) {
      g.quad(
        p(s, a),
        p(s, b),
        rink.p(s * 47, 7.35, b),
        rink.p(s * 47, 7.35, a),
        0xbec1bf,
        types.panel,
        4.25,
        6,
      )
      g.rod(p(s, a), p(s, b), 0.15, white, 6)
      if (j % 2 === 0) g.rod(rink.p(s * 47, 7.41, a), p(s, a), 0.18, stone, 6)
    }
    g.rod(p(-1, a), p(1, a), 0.063, silver, 5)
  }
  for (const s of sides) {
    rink.box(0, 8.54, 34 * s, 94.25, 2.92, 0.4, 0xbfc2c2, types.panel)
    rink.box(0, 9.96, 34 * s, 94.44, 0.32, 0.67, white)
    rink.box(0, 6.84, 34 * s, 94.44, 0.38, 0.64, stone)
    for (let i = -6; i <= 6; i++) rink.box(i * 7.16, 4.07, 34 * s, 0.43, 7.7, 0.9, stone)
  }
  const practice = facade(g, 3029.2, 3818.3, 0.226)
  practice.box(0, 8.4, 0, 76.8, 2.04, 94, 0xc4bdb0, types.panel)
  for (let i = -1; i <= 1; i++) {
    practice.box(0, 9.5, i * 31, 77, 0.34, 30.52, 0xb3b6b7)
    for (let j = -2; j <= 2; j++) practice.box(j * 13.1, 10.04, i * 31, 3.63, 0.96, 2.17, 0x8b8d8e)
  }
  const entry = facade(g, 3158.69, 3895.2, -halfPi + yaw)
  entry.box(0, 3.84, 0, 29.55, 7.68, 1.04, 0x65909b, types.curtain)
  entry.box(0, 5.49, -2.14, 32.3, 0.63, 6.41, silver)
  entry.box(0, 5.13, -5.01, 31.84, 0.29, 0.32, iron)
  for (let i = -3; i <= 3; i++) entry.box(i * 4.84, 2.58, -4.42, 0.28, 5.16, 0.28, white)
  doors(g, 3159.26, 3895.15, -halfPi + yaw, 7)
  const north = facade(g, 3152.8, 3918.18, -2.37)
  north.box(0, 5.41, 2.96, 21.3, 10.82, 7.61, 0xd1be9b, types.panel)
  north.box(0, 3.54, -0.91, 20.42, 3.87, 0.35, 0x6f8589, types.curtain)
  north.box(0, 5.94, -1.77, 21.51, 0.48, 2.71, white)
  north.box(0, 10.42, -1.09, 19.95, 3.98, 0.87, iron)
  north.sign(64, 0, 10.62, -1.73, 19.62, 3.35)
  world.block(3091, 3900, 92, 66, 14.46)
  g.foundation(first, 3091, 3899)
  for (let i = -4; i <= 4; i++) entry.box(i * 3, 0.54, -8.5, 0.19, 1.08, 0.19, slate)
  for (const [x, z] of [
    [3173, 3882],
    [3175, 3914],
    [3144, 3940],
    [3117, 3940],
  ])
    lamp(g, x, z, 6.2)
  flag(g, 3167.4, 3924.3, 10, 0.86)
  planter(g, 3166, 3920, 2, 4.4, 37)
  planter(g, 3165, 3878, 2, 4.4, 329)
}

function smallArms(g: Batch, world: World) {
  const first = g.positions.length
  building(g, world, 179710313, 5.71, 0xa2563d, types.brick)
  const x = 4528.48,
    z = -5899.52,
    yaw = Math.PI - 0.06
  const f = facade(g, x, z, yaw)
  // The long red-brick frontage faces Lakeshore. Behind it is the higher industrial hall.
  f.box(0, 5.16, 0.15, 54.88, 0.34, 0.66, 0xc3aa92)
  f.box(0, 0.43, 0.13, 54.88, 0.84, 0.58, stone)
  for (let i = -7; i <= 7; i++) {
    if (!i) continue
    const u = i * 3.53
    f.box(u, 2.89, -0.17, 2.66, 2.99, 0.23, iron)
    f.box(u, 2.89, -0.32, 2.53, 2.79, 0.16, 0x75929b, types.mirror)
    for (let j = -1; j <= 1; j++) {
      f.box(u + j * 0.64, 2.89, -0.44, 0.066, 2.87, 0.09, iron)
      f.box(u, 2.89 + j * 0.7, -0.44, 2.53, 0.066, 0.09, iron)
    }
    f.box(u, 1.31, -0.33, 2.94, 0.16, 0.58, stone)
    f.box(u, 4.48, -0.19, 2.87, 0.23, 0.41, 0x81432e)
  }
  f.box(0, 3, 0.11, 4.07, 6.01, 1.26, 0x93482e, types.brick)
  f.box(0, 2.57, -0.6, 3.14, 4.93, 0.26, glass, types.curtain)
  f.box(0, 3.27, -1.44, 4.3, 0.29, 2.58, slate)
  doors(g, x - 0.04, z + 0.91, yaw, 1)
  f.sign(68, 0, 4.34, -0.83, 3.41, 1.03)
  f.box(0, 6.72, 46, 55, 1.95, 30.89, 0x9b6351, types.brick)
  for (let i = -3; i <= 3; i++) {
    const u = i * 7.64
    f.box(u, 7.76, 46, 7.59, 0.32, 31.06, 0xb8b2a3)
    f.box(u, 8.08, 46, 2.4, 0.47, 26.11, 0x92adb0, types.mirror)
    for (let j = -4; j <= 4; j++) f.box(u, 8.34, 46 + j * 3.1, 2.62, 0.14, 0.14, chalk)
  }
  for (const s of sides)
    for (let j = 0; j < 8; j++) {
      f.box(27.46 * s, 4.84, 32.76 + j * 3.9, 0.61, 3.19, 3.29, 0x7398a3, types.curtain)
      f.box(27.66 * s, 3.1, 32.76 + j * 3.9, 0.56, 0.19, 3.4, stone)
    }
  g.foundation(first, 4531, -5930)
  g.path(
    [
      [4528.5, -5900],
      [4526.8, -5868],
    ],
    3.6,
    0.089,
    0xcabeb2,
    types.paving,
  )
  for (const s of sides) {
    planter(g, x + s * 6.25, z + 4, 5, 1.62, 66 + s)
    bench(g, x + s * 11.5, z + 5.36, 0.04)
    tree(g, x + s * 18, z + 11, 8.4, 98 + s)
  }
  flag(g, 4535.1, -5891.4, 9.4, 0.64)
}

export const neighbourhoods: Neighbourhood[] = [
  {
    id: 'port',
    name: 'Port Credit Lighthouse',
    x: -173.3,
    z: -6127.2,
    yaw: -2.04,
    pitch: -0.29,
    fact: 'This red and white replica stands beside the Credit River where Lakeshore Road crosses the harbour.',
    skip: [116622331],
    build: lighthouse,
  },
  {
    id: 'streetsville',
    name: 'Streetsville Village Square',
    x: -4287.8,
    z: 3775.54,
    yaw: 0.57,
    pitch: -0.146,
    fact: 'The village square runs from the old shops on Main Street to the Streetsville Cenotaph at Queen Street.',
    skip: [1356238242, 42379548],
    build: streetsville,
  },
  {
    id: 'erin',
    name: 'Erin Mills Town Centre',
    x: -6004,
    z: 2097.2,
    yaw: -1.621,
    pitch: -0.166,
    fact: 'A glass sphere replaced the shopping centre’s clock tower. Fly up to see the skylights converge beneath it.',
    skip: [10279736, 698124071],
    build: erinMills,
  },
  {
    id: 'pearson',
    name: 'Pearson Control Tower',
    x: 7917.15,
    z: 5589.05,
    yaw: 1.995,
    pitch: -0.272,
    fact: 'Pearson’s air traffic controllers look across five runways from the glazed cab above the airfield.',
    skip: [59429816],
    build: pearson,
  },
  {
    id: 'malton',
    name: 'Malton CF-100',
    x: 10862.4,
    z: 8432.7,
    yaw: 3.062,
    pitch: -0.171,
    fact: 'The Avro CF-100 Canuck in Paul Coffey Park recalls the aircraft built in Malton by Avro Canada.',
    build: malton,
  },
  {
    id: 'meadowvale',
    name: 'Meadowvale Community Centre',
    x: -6271.9,
    z: 6754.2,
    yaw: 1.757,
    pitch: -0.137,
    fact: 'The library and community centre share a colourful façade. Lake Aquitaine and its trail lie on the opposite side.',
    skip: [32936746],
    build: meadowvale,
  },
  {
    id: 'bradley',
    name: 'Bradley Museum',
    x: -4706.7,
    z: -7492.45,
    yaw: 1.699,
    pitch: -0.063,
    fact: 'The museum grounds in Clarkson bring together the Bradley House, the Anchorage and a restored log cabin.',
    skip: [270428227, 270428228, 270428229, 270428230, 270428232],
    build: bradley,
  },
  {
    id: 'marina',
    name: 'Lakefront Promenade Marina',
    x: 2785.1,
    z: -6698.35,
    yaw: -2.94,
    pitch: -0.042,
    fact: 'This sheltered marina in Lakeview opens onto Lake Ontario. Follow the waterfront trail along the shoreline.',
    skip: [126308566],
    build: marina,
  },
  {
    id: 'paramount',
    name: 'Paramount Fine Foods Centre',
    x: 3181.2,
    z: 3941.8,
    yaw: -2.35,
    pitch: -0.138,
    fact: 'The arena on Rose Cherry Place opened in 1998 as the Hershey Centre. Three community rinks adjoin the main bowl.',
    skip: [34204859],
    build: paramount,
  },
  {
    id: 'arms',
    name: 'Small Arms Inspection Building',
    x: 4540.7,
    z: -5865.9,
    yaw: -2.799,
    pitch: -0.061,
    fact: 'This former wartime inspection building on Lakeshore Road East now hosts exhibitions, markets and community events.',
    skip: [179710313],
    build: smallArms,
  },
  {
    id: 'cooksville',
    name: 'Cooksville GO Station',
    x: 574.5,
    z: -1585.5,
    yaw: -0.507,
    pitch: -0.264,
    fact: 'The Milton line runs above Hurontario Street. A footbridge connects Cooksville’s station building and six-storey parking garage to the rail platforms.',
    custom: cooksvilleBuildings,
    build: cooksville,
  },
  {
    id: 'five-and-ten',
    name: 'Five and Ten',
    x: 729.4,
    z: -2175.8,
    yaw: 0.345,
    pitch: -0.102,
    fact: 'Dundas Street and Hurontario Street meet in Cooksville. Their old highway numbers, 5 and 10, gave this intersection its nickname.',
    custom: fivepointsBuildings,
    build: fivepoints,
  },
]
