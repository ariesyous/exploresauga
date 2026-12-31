import { facade, silver, chalk, charcoal } from './architecture.ts'
import { type Batch, cos, sin, tau, types, type V } from './geometry.ts'
import { bench, tree } from './props.ts'
import type { Building, Point, World } from './world.ts'
import { cinema } from './cinema.ts'

const south = 56435232,
  north = 373162248,
  centre = 1101354906,
  theatres = 32962833
export const campusBuildings = new Set([south, north, centre, theatres])

const dark = 0x293844,
  framing = 0x606972,
  pale = 0xd5dbdd,
  cobalt = 0x005db7,
  stone = 0xdac7aa
const half = Math.PI / 2

function edge(g: Batch, [x, z]: Point, [a, b]: Point) {
  const yaw = Math.atan2(z - b, a - x)
  return { ...facade(g, (x + a) / 2, (z + b) / 2, yaw), width: Math.hypot(x - a, z - b) }
}

function doors(g: Batch, x: number, z: number, yaw: number, n: number) {
  const first = g.positions.length
  const f = facade(g, x, z, yaw)
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) * 0.5) * 1.09
    f.box(u, 1.4, -0.07, 1.075, 2.8, 0.18, 0x718788, types.curtain)
    for (const d of [-1, 1]) f.box(u + d * 0.508, 1.39, -0.18, 0.044, 2.78, 0.079, silver)
    for (const h of [0.14, 1.09, 2.77]) f.box(u, h, -0.187, 1.08, h === 0.14 ? 0.18 : 0.07, 0.08, dark)
    f.box(u + (i % 2 ? -0.37 : 0.37), 1.11, -0.256, 0.036, 0.66, 0.07, silver)
  }
  g.foundation(first, x, z)
}

// Split, reflective black glass screens with irregular silvery vertical slots.
// Scale the mullions to the mapped length of each segment of A's curved façade.
function screen(g: Batch, a: Point, b: Point, start: number) {
  const f = edge(g, a, b)
  const count = Math.max(1, Math.round(f.width / 1.31)),
    w = f.width / count
  f.box(0, 10.85, -0.13, f.width + 0.04, 12.89, 0.38, 0x36485e, types.smoked)
  for (const y of [4.4, 17.3]) f.box(0, y, -0.277, f.width + 0.08, 0.098, 0.25, silver)
  for (let i = 0; i < count; i++) {
    const u = -f.width / 2 + (i + 0.5) * w
    const k = i + start
    if (k % 2 === 0 || k % 9 === 3) {
      const y = 6.1 + ((k * 7) % 5) * 0.46
      const h = 14.2 + ((k * 3) % 7) * 0.45 - y
      g.quad(
        f.p(u - 0.42 * w, y, -0.338),
        f.p(u + 0.42 * w, y, -0.338),
        f.p(u + 0.42 * w, y + h, -0.338),
        f.p(u - 0.42 * w, y + h, -0.338),
        [0x92aabb, 0xb9c3c6, 0x819caa][k % 3],
        types.mirror,
        w,
        h,
      )
    }
    if (k % 3 === 0) f.box(u - w * 0.5, 10.85, -0.38, 0.078, 12.83, 0.126, dark)
  }
}

function stairs(g: Batch, x: number, z: number, yaw: number, w: number, h: number) {
  const f = facade(g, x, z, yaw)
  f.box(0, h / 2, 1.06, w, h, 3.33, 0x587888, types.mirror)
  for (const side of [-1, 1]) f.box((side * w) / 2, h / 2, 1, 0.44, h + 0.16, 3.82, dark)
  for (let i = 0; i < 17; i++) f.box(0, (h * (i + 1)) / 17, -0.64, w, 0.063, 0.14, silver)
  f.box(0, h, 1, w, 0.21, 3.5, charcoal)
}

function blockLetter(g: Batch, world: World, x: number, z: number, angle: number) {
  const f = facade(g, x, z, angle)
  // Blue freestanding block S at the corners of Duke of York.
  const polygon: Point[] = [
    [-1.44, 0.8],
    [-0.83, 0.18],
    [0.98, 0.18],
    [1.54, 0.72],
    [1.54, 1.59],
    [0.9, 2.13],
    [-0.73, 2.13],
    [-0.73, 2.78],
    [0.76, 2.78],
    [0.76, 2.45],
    [1.54, 2.45],
    [1.54, 2.98],
    [0.94, 3.56],
    [-0.91, 3.56],
    [-1.48, 2.98],
    [-1.48, 1.9],
    [-0.93, 1.42],
    [0.79, 1.42],
    [0.79, 0.93],
    [-0.72, 0.93],
    [-0.72, 1.18],
    [-1.44, 1.18],
  ]
  for (let i = 0; i < polygon.length; i++) {
    const [u, y] = polygon[i],
      [v, h] = polygon[(i + 1) % polygon.length]
    g.quad(f.p(u, y, -0.21), f.p(v, h, -0.21), f.p(v, h, 0.21), f.p(u, y, 0.21), cobalt)
    for (const d of [-0.21, 0.21]) g.rod(f.p(u, y, d), f.p(v, h, d), 0.08, cobalt, 5)
  }
  f.box(0, 0.12, 0, 3.54, 0.23, 0.84, 0xbab7ad)
  world.block(x, z, 2.7, 1.65, 3.57)
}

function buildingA(g: Batch, world: World, b: Building) {
  const { p } = b
  // At Prince of Wales Drive the upper floors cantilever beyond the atrium.
  const lower: Point[] = [[59.65, 457.7], ...p.slice(1, -1), [32.49, 460.2], [37.5, 455.2], [57.3, 451.1]]
  g.polygon({ p: lower }, 10.55, 0x839ba2, types.curtain, 0)
  world.obstacle({ p: lower, height: 22 })
  world.obstacle({ ...b, height: 21.5, minHeight: 10.55 })
  g.polygon(b, 21.23, 0x8daab9, types.mirror, 10.55, 0x93928b)
  g.polygon(b, 21.68, chalk, 0, 21.23, 0xb9b5ab)
  g.polygon(b, 10.56, 0xb9b0a3)
  for (const [x, z, dx, dz] of [
    [34.4, 445.71, 1.65, 1.2],
    [59.44, 446.7, -0.85, 1.9],
    [47.25, 448.4, -1.35, 1.5],
    [60.72, 456.6, -1.05, 1.1],
  ]) {
    g.rod([x, 0, z], [x + dx, 10.64, z + dz], 0.264, chalk, 10)
    world.block(x, z, 0.59, 0.59, 10.65)
  }
  const front = edge(g, p[p.length - 1], p[0])
  front.box(-2.1, 14.47, -0.08, 24.63, 7.76, 0.28, stone, types.panel)
  front.box(-1.68, 14.42, -0.31, 10.49, 4.55, 0.3, dark)
  front.box(-1.68, 14.42, -0.498, 9.97, 4.09, 0.19, 0x506c85, types.mirror)
  for (let i = -3; i <= 3; i++) front.box(-1.68 + i * 1.22, 14.42, -0.607, 0.065, 4.12, 0.1, dark)
  front.box(0, 21.22, -0.24, 28.83, 0.47, 0.87, pale)
  const atrium = edge(g, [37.5, 455.2], [57.3, 451.1])
  for (let i = -5; i <= 5; i++) atrium.box(i * 1.91, 5.26, -0.04, 0.076, 10.55, 0.14, dark)
  atrium.box(0, 5.16, -0.08, 20.26, 0.14, 0.19, dark)
  for (const [a, b] of [
    [
      [61.7, 447.1],
      [61.32, 459],
    ],
    [
      [61.31, 459.1],
      [60.53, 483.4],
    ],
    [
      [60.25, 491.4],
      [58.96, 537.3],
    ],
  ] as [Point, Point][]) {
    if (a[1] < 450) edge(g, a, b).box(0, 14.4, -0.09, 11.99, 7.69, 0.35, 0x344b5e, types.smoked)
    else screen(g, a, b, Math.round(a[1]))
  }
  stairs(g, 60.52, 487.4, -half - 0.03, 7.32, 24.2)
  for (let i = 1; i <= 4; i++) screen(g, p[i], p[i + 1], 7 * i)
  screen(g, p[5], p[6], 4)
  screen(g, p[8], p[9], 13)
  for (const i of [1, 5, 9]) g.cylinder(p[i][0], 0, p[i][1], 0.44, 21.33, framing, 7)
  // Punched stone elevations and glazed stair towers facing Scholars' Green.
  const garden = edge(g, p[p.length - 2], p[p.length - 1])
  garden.box(0, 11.49, -0.15, garden.width, 13.6, 0.42, stone, types.panel)
  garden.box(0, 21.1, -0.35, garden.width, 0.39, 0.91, pale)
  for (let i = 0; i < 28; i++)
    for (const [j, y] of [7.08, 11.4, 15.82].entries()) {
      if ((i + 2 * j) % 5 === 2) continue
      const u = (i - 13.5) * 3.12 + (j % 2) * 0.24
      const w = i % 3 ? 0.86 : 1.37
      g.quad(
        garden.p(u - w * 0.5, y - 1.27, -0.391),
        garden.p(u + w * 0.5, y - 1.27, -0.391),
        garden.p(u + w * 0.5, y + 1.27, -0.391),
        garden.p(u - w * 0.5, y + 1.27, -0.391),
        dark,
        types.smoked,
        w,
        2.54,
      )
    }
  stairs(g, 30.74, 499, half - 0.041, 8.27, 24.46)
  stairs(g, 32.1, 461, half - 0.041, 5.19, 22.59)
  // The silver penthouse with the name facing Duke of York and the roundabout.
  const roof = facade(g, 45.6, 511.4, -0.035)
  roof.box(0, 24.67, 0, 23.43, 6.3, 44.28, 0xb9c3cc, types.mirror)
  roof.box(0, 27.81, 0, 23.75, 0.46, 44.6, silver)
  roof.box(-0.91, 28.43, -1.48, 19.97, 1.61, 34.27, 0x555b5a, types.panel)
  for (let i = 0; i < 9; i++) roof.box(-0.91, 27.79 + 0.18 * i, -1.48, 20.19, 0.061, 34.56, silver)
  for (const x of [-8, 0, 7]) g.cylinder(45 + x, 29, 511, 0.195, 1.19, silver, 8)
  facade(g, 56.96, 519.2, -half - 0.035).sign(52, 0, 24.95, -0.41, 15.8, 4.32)
  for (let i = 0; i < 20; i++) roof.box(-11.07 + i * 1.16, 24.67, 22.21, 0.045, 6.25, 0.11, silver)
  for (const z of [538, 542, 547]) {
    g.box(24, 21.78, z, 17, 0.24, 2.42, framing)
    g.box(24, 21.96, z, 16.68, 0.17, 2.23, 0x708798, 0, types.mirror)
  }
  world.block(45.6, 511.4, 23.43, 44.28, 29.35)
}

function buildingB(g: Batch, world: World, b: Building) {
  g.polygon(b, 23.7, 0x475b69, types.smoked, 0, 0x999d9d)
  g.polygon(b, 24.1, framing, 0, 23.7, 0xb0b2ab)
  // Alternating white ceramic strips across the classrooms and studios.
  for (const [start, end] of [
    [2, 3],
    [15, 16],
    [20, 0],
    [3, 7],
    [7, 8],
    [8, 9],
    [9, 10],
    [10, 12],
    [13, 15],
  ]) {
    const f = edge(g, b.p[start], b.p[end])
    const count = Math.ceil(f.width / 1.63)
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5 - count * 0.5) * f.width) / count
      const low = 4.98 + (i % 4 === 0 ? 1.28 : 0)
      const h = (i % 7 === 4 ? 17.69 : 20.55) - low
      f.box(
        u,
        low + h * 0.5,
        -0.24,
        i % 3 === 0 ? 0.86 : 0.56,
        h,
        0.53,
        i % 4 === 1 ? silver : chalk,
        types.panel,
      )
      if (i % 5 === 0) f.box(u, 2.45, -0.21, 0.29, 5.01, 0.34, pale)
    }
    for (const y of [4.95, 20.81, 23.77]) f.box(0, y, -0.11, f.width, 0.32, 0.5, charcoal)
  }
  const port = facade(g, 39, 614.25, -0.014)
  port.box(2.2, 6.33, -0.65, 17.6, 0.65, 5.7, pale)
  port.box(2.2, 5.98, -0.66, 17.55, 0.12, 5.62, 0xbc864b)
  port.sign(55, 2, 7.68, -1.28, 11.72, 1.87)
  for (let i = 0; i < 4; i++) {
    const x = 33.1 + i * 5.17
    g.cylinder(x, 0, 611.83, 0.21, 6.1, silver, 8)
    world.block(x, 611.83, 0.43, 0.43, 6.1)
  }
  const lobby = facade(g, 50.21, 702.9, Math.PI - 0.018)
  lobby.box(0, 13.79, -0.27, 5.91, 19.11, 0.71, 0x869aa9, types.curtain)
  lobby.box(0, 5, -0.84, 6.19, 0.32, 2.12, pale)
  stairs(g, 53.71, 652, -half - 0.019, 6.21, 25.66)
  const roof = facade(g, 24.22, 655.71, -0.017)
  roof.box(-4, 25.38, 0, 14.3, 2.73, 71.73, framing, types.panel)
  roof.box(-4, 26.79, 0, 14.5, 0.22, 71.97, pale)
  roof.box(12, 24.83, 3, 7.78, 1.53, 55.4, 0x7aa7bb, types.curtain)
  for (let i = -5; i <= 5; i++) roof.box(12, 25.62, 3 + i * 5.4, 7.88, 0.11, 0.18, silver)
  for (const z of [625, 636, 677, 688]) {
    g.box(45, 24.95, z, 3.31, 1.71, 6.38, pale)
    for (const dir of [-1, 1]) g.cylinder(45, 25.8, z + dir * 1.4, 1.16, 0.11, framing, 10)
  }
}

// White ribbed screens wrapping the Student Centre's timber soffit and gym.
function studentCentre(g: Batch, b: Building) {
  const f = facade(g, -19.77, 688.7, 0.017)
  g.polygon(b, 15.91, 0x6e8289, types.curtain, 0, 0x888783)
  f.box(0, 4.79, 0, 43.2, 0.32, 29.5, 0xa76235)
  f.box(0, 10.61, 0, 43.1, 11.45, 29.41, pale)
  f.box(0, 17.09, 0, 39.75, 2.31, 24.68, 0xd2d6db, types.panel)
  f.box(0, 18.25, 0, 40, 0.26, 25, chalk)
  for (const d of [-1, 1]) f.box(10 * d, 17.12, 12.36 * d, 11.64, 1.78, 0.13, 0x899fac, types.mirror)
  for (let i = 0; i < 4; i++) {
    const s = facade(g, -19.77, 688.7, 0.017 + i * half)
    const width = i % 2 ? 29.45 : 43.16,
      depth = i % 2 ? 21.55 : 14.71
    const n = Math.round(width / 0.67)
    s.box(0, 12.54, -depth, width - 0.06, 7.22, 0.11, 0x91a4b6, types.mirror)
    s.box(-width * 0.19, 12.54, -depth - 0.09, width * 0.42, 7.26, 0.14, pale)
    for (let j = 0; j < n; j++)
      s.box(((j + 0.5 - n * 0.5) * width) / n, 10.6, -depth - 0.18, 0.092, 11.47, 0.32, chalk)
    for (const y of [8.76, 16.32]) s.box(0, y, -depth - 0.12, width, 0.14, 0.39, chalk)
  }
  const rathburn = facade(g, -19.77, 688.7, Math.PI + 0.017)
  rathburn.box(8, 2.43, -13.89, 12, 4.77, 0.65, charcoal, types.brick)
  rathburn.sign(63, 8, 2.35, -14.4, 8.82, 2.24)
}

function bridge(g: Batch, world: World) {
  // Enclosed crossing over both branches of Square One Drive, OSM 1509684089.
  const f = facade(g, 21.75, 581.86, -0.028)
  f.box(0, 8.28, 0, 4.03, 4.11, 37.6, pale, types.panel)
  for (const y of [6.17, 10.4]) f.box(0, y, 0, 4.34, 0.37, 37.8, silver)
  for (const d of [-1, 1]) {
    for (const z of [-15.1, 1.92, 14.23]) {
      f.box(d * 2.07, 8.27, z, 0.11, 2.17, 5.2, 0x55728b, types.mirror)
      for (const v of [-1.4, 0, 1.4]) f.box(d * 2.2, 8.27, z + v, 0.14, 2.19, 0.065, charcoal)
    }
    for (let i = -9; i <= 9; i++) f.box(d * 2.04, 8.32, i * 2, 0.06, 4.14, 0.04, silver)
  }
  world.obstacle({
    p: [
      [19.2, 600.4],
      [20.2, 563.2],
      [24.3, 563.3],
      [23.2, 600.5],
    ],
    height: 10.9,
    minHeight: 5.96,
  })
}

function roundabout(g: Batch, world: World) {
  const x = 73.55,
    z = 579.2
  const ring = (r: number): Point[] =>
    Array.from({ length: 36 }, (_, i) => [x + r * cos((i * tau) / 36), z + r * sin((i * tau) / 36)])
  g.polygon({ p: ring(17.42) }, 0.025, 0x606366, types.road)
  g.polygon({ p: ring(11.73) }, 0.052, 0xc3ada2, types.paving)
  g.polygon({ p: ring(10) }, 0.156, 0xb9b9ae, types.concrete, 0.043, 0x736f4c)
  g.polygon({ p: ring(9.65) }, 0.167, 0x859553, types.lawn)
  for (let i = 0; i < 128; i++) {
    const a = i * 2.4,
      r = 8.91 - (6.42 * (i % 23)) / 23,
      u = x + r * cos(a),
      v = z + r * sin(a),
      h = 0.65 + sin(i) * 0.16
    for (const angle of [a, a + half]) {
      const dx = 0.94 * cos(angle),
        dz = 0.94 * sin(angle)
      g.quad(
        [u - dx, 0.13, v - dz],
        [u + dx, 0.13, v + dz],
        [u + dx, h, v + dz],
        [u - dx, h, v - dz],
        [0x7d8f45, 0xb6ad68, 0x898843, 0x7e8e41][i % 4],
        types.foliage,
      )
    }
  }
  world.obstacle({ p: ring(9.91), height: 0.75 })
  // A cluster of coloured, folded road arrows marks the sculpture island at
  // Square One Drive. Keep all lettering and sight lines clear of traffic.
  g.cylinder(x, 0.06, z, 2.13, 0.67, framing, 14)
  world.block(x, z, 3.87, 3.87, 5.81)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      c = [0xf5f4ed, 0x9c2027, 0x277b75, 0xe2dcd1, 0xe38624, 0xe5e3df, 0x9b1419][i]
    const f = facade(g, x, z, a)
    const high = 5.9 - i * 0.42
    const tip = 3.14 + 0.38 * sin(i)
    const p = (t: number, d: number, v = 0) => f.p(t * tip - d, high * t + 0.2 + d, v)
    for (const d of [-0.13, 0.13]) {
      g.quad(p(-0.02, 0.17, d), p(0.77, 0.17, d), p(0.77, -0.17, d), p(-0.02, -0.17, d), c)
      g.tri(p(0.66, 0.79, d), p(1, 0, d), p(0.66, -0.79, d), c)
    }
    for (const t of [-1, 1]) {
      g.quad(
        p(0, 0.17 * t, -0.13),
        p(0.75, 0.17 * t, -0.13),
        p(0.75, 0.17 * t, 0.13),
        p(0, 0.17 * t, 0.13),
        silver,
      )
      g.quad(p(0.66, 0.79 * t, -0.13), p(1, 0, -0.13), p(1, 0, 0.13), p(0.66, 0.79 * t, 0.13), silver)
    }
  }
  for (const a of [0, half, Math.PI, -half]) {
    const f = facade(g, x, z, a)
    for (const d of [-1, 1]) g.cylinder(...f.p(0.82 * d, 0, -9.38), 0.038, 1.54, silver, 6)
    f.box(0, 1.32, -9.38, 2.34, 0.57, 0.08, 0xfac232)
    for (const j of [-0.81, 0, 0.81])
      for (const d of [1, -1]) {
        const pt = (u: number, y: number) => f.p(j + u, 1.32 + d * y, -9.438)
        g.quad(pt(-0.3, 0.25), pt(0, 0.25), pt(0.31, 0), pt(0, 0), charcoal)
      }
  }
  for (const [u, v, w, a] of [
    [48.1, 574.7, 4.5, half],
    [48.5, 584.7, 4.5, half],
    [67.7, 553.9, 4.18, 0],
    [78.9, 553.9, 4.19, 0],
    [67.7, 604.1, 4.16, 0],
    [79.1, 604.1, 6.5, 0],
  ]) {
    for (let i = 0.47; i < w; i += 0.91)
      g.ground(
        u + (i - w * 0.5) * cos(a),
        v - (i - w * 0.5) * sin(a),
        0.42,
        2.8,
        0.051,
        0xe6e3dd,
        types.lines,
        a,
      )
  }
}

function grounds(g: Batch, world: World) {
  // Paving follows the forecourts on either side of Square One Drive.
  const apron = (p: Point[]) => g.polygon({ p }, -0.01, 0xb9b7ad, types.paving)
  apron([
    [3, 533],
    [25, 528],
    [23, 441],
    [63.34, 441],
    [64, 551],
    [48, 567],
    [23, 571],
    [7, 568],
  ])
  apron([
    [8, 595],
    [26, 591],
    [47, 588.7],
    [64.52, 606],
    [60.7, 713],
    [5, 713],
    [5, 704],
    [-44, 705],
    [-43, 667],
    [5, 662],
  ])
  g.path(
    [
      [29, 563],
      [34, 567.8],
      [48, 568.8],
      [48.5, 590],
      [41, 603],
      [39, 615],
    ],
    3.5,
    0.011,
    0xa8a49b,
    types.concrete,
  )
  g.path(
    [
      [63.34, 604],
      [43.2, 603.85],
      [27.1, 598.1],
      [9, 599],
    ],
    2.75,
    0.009,
    0xc6c6bd,
    types.concrete,
  )
  const west: Point[] = [
    [-75, 596],
    [-8, 596],
    [-3, 668],
    [-45, 675],
    [-75, 689],
  ]
  g.polygon({ p: west }, -0.023, 0x93bd64, types.lawn)
  for (const path of [
    [
      [-81, 606],
      [-35, 605],
      [6, 595],
    ],
    [
      [-45, 590],
      [-37, 620],
      [-36, 657],
      [-45, 686],
      [-36, 706],
    ],
    [
      [-2, 593],
      [-3, 673],
      [-15, 675],
    ],
    [
      [-85, 670],
      [-55, 665],
      [-2, 674],
    ],
    [
      [-90, 693],
      [-45, 688],
    ],
    [
      [13, 494],
      [25, 492.6],
      [31, 492],
    ],
  ] as Point[][])
    g.path(path, 2.12, 0.01, 0xc0bfb5, types.concrete)
  for (const [x, z, a] of [
    [37, 448, 0],
    [16, 566, Math.PI],
    [62, 526, half],
    [57, 693, half],
    [-31, 705, Math.PI],
    [32, 604, half],
  ]) {
    for (let i = 0; i < 5; i++) {
      const f = facade(g, x + i * cos(a), z - i * sin(a), a)
      for (const d of [-1, 1]) g.rod(f.p(0, 0, d * 0.4), f.p(0, 0.72, d * 0.4), 0.038, framing, 5)
      g.rod(f.p(0, 0.72, -0.4), f.p(0, 0.72, 0.4), 0.046, silver, 6)
    }
  }
  for (const [x, z, a] of [
    [22, 525, half],
    [23, 478, half],
    [6, 496, Math.PI],
    [52, 552, 0.63],
    [35, 567, Math.PI],
    [32, 597, 0],
    [48, 607, -0.71],
    [-27, 666, Math.PI],
    [-12, 667, Math.PI],
    [-34, 643, half],
    [-31, 624, half],
  ]) {
    bench(g, x, z, a)
    world.block(x, z, Math.abs(1.87 * cos(a)) + 0.36, Math.abs(1.87 * sin(a)) + 0.36, 0.96)
    g.cylinder(x - 2.6, 0, z, 0.06, 4.34, framing, 6)
    g.cylinder(x - 2.6, 4.24, z, 0.47, 0.11, silver, 9)
  }
  // Slatted steel garden pavilion and allées in Scholars' Green.
  for (let i = -1; i <= 1; i++) {
    const f = facade(g, -22 + 4.82 * i, 539, 0.06)
    f.box(0, 3.38, 0, 4.9, 0.18, 4.85, pale)
    for (let j = -10; j <= 10; j++) {
      f.box(j * 0.23, 3.24, 0, 0.08, 0.25, 4.96, silver)
      if (i !== 0) f.box(j * 0.23, 1.67, 1.93, 0.081, 3.31, 0.13, pale)
    }
    for (const s of [-1, 1]) f.box(2.34, 1.66, s * 1.93, 0.12, 3.32, 0.12, pale)
    if (i !== 0) world.block(-22 + 4.82 * i, 540.93, 4.71, 0.13, 3.4)
  }
  for (const [x, z, n, step] of [
    [26, 461, 7, 10.61],
    [-7, 455, 6, 12.12],
    [-20, 463, 6, 10.87],
    [-45, 612, 6, 9.12],
    [59, 627, 6, 10.88],
  ]) {
    for (let i = 0; i < n; i++) {
      const v = z + i * step
      if (world.blocked(x, v, 0, 1.1)) continue
      tree(g, x, v, 6.33 + sin(i) * 1.44, 137 + i * 7 + Math.abs(x), false, false)
      world.block(x, v, 0.38, 0.38, 3)
    }
  }
  blockLetter(g, world, 50.2, 705.1, -2.26)
  blockLetter(g, world, 54.1, 449.9, -0.11)
  roundabout(g, world)
}

// The grade rises over a metre between Building A's south and north doors.
// Keep each threshold and its hardware at the entrance plaza's local height,
// independently of the level roof above.
function northPortico(g: Batch) {
  const first = g.positions.length
  const portico = facade(g, 43.82, 550.94, -2.306)
  portico.box(0, 4.08, -1.43, 11.75, 0.48, 3.79, dark)
  portico.box(0, 3.79, -1.49, 11.34, 0.16, 3.5, 0xba8f52)
  portico.sign(53, 0, 4.95, -3.42, 7.12, 1.23)
  portico.sign(54, 0, 4.07, -3.57, 11.2, 0.47)
  g.foundation(first, 43.92, 551.26)
}

export function campus(g: Batch, world: World) {
  for (const b of world.city.buildings) {
    if (!campusBuildings.has(b.id)) continue
    const start = g.positions.length
    if (b.id === south) {
      buildingA(g, world, b)
      g.foundation(start, 45, 501)
      northPortico(g)
      doors(g, 44.3, 453.75, 0.204, 4)
      doors(g, 43.92, 551.26, -2.306, 6)
      doors(g, 16.6, 563.26, Math.PI - 0.016, 4)
      doors(g, 30.75, 491.6, half - 0.041, 4)
    } else if (b.id === north) {
      buildingB(g, world, b)
      world.block(20, 655, 14.34, 71.96, 27.04)
      g.foundation(start, 29, 654)
      doors(g, 38.91, 614.29, -0.006, 5)
      doors(g, 45.73, 618.98, 0, 4)
      doors(g, 50.21, 703, Math.PI - 0.018, 4)
    } else if (b.id === centre) {
      studentCentre(g, b)
      g.foundation(start, -20, 688)
      doors(g, -37.2, 702.48, Math.PI + 0.017, 4)
      doors(g, -40.49, 688.9, half + 0.017, 6)
    } else {
      cinema(g, world, b)
      g.foundation(start, -90, 847)
    }
  }
  const start = g.positions.length
  bridge(g, world)
  g.foundation(start, 21.8, 582)
  grounds(g, world)
}
