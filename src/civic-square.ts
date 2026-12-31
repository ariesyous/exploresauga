import { facade, silver } from './architecture.ts'
import { type Batch, types, tau, sin, cos, type V } from './geometry.ts'
import { type World } from './world.ts'
import { tree } from './props.ts'
import { obstacle } from './speck-design.ts'

const graphite = 0x313b40,
  steel = 0x626c6d,
  black = 0x171a1d,
  ash = 0xc2b9ab

// Burnhamthorpe stage. The cantilever is open underneath with three
// independent trusses and two PA hangs each side, ahead of the loading doors.
function stage(g: Batch, world: World) {
  const start = g.positions.length,
    x = -4.05
  g.box(x, 0.69, 2.3, 18.55, 1.38, 21.75, 0x525455, 0, types.panel)
  g.box(x, 1.4, 2.3, 18.76, 0.18, 21.92, 0x918f88)
  g.box(x, 4.1, -5.38, 13.86, 5.35, 6.44, 0x8b9091, 0, types.panel)
  const upstage = facade(g, x, -2.18, Math.PI)
  upstage.box(0, 2.85, -0.055, 5.6, 3.16, 0.17, graphite)
  upstage.box(0, 2.81, -0.17, 5.17, 2.72, 0.13, steel, types.panel)
  for (const s of [-1, 1]) upstage.box(3.64 * s, 2.63, -0.11, 1.21, 2.27, 0.17, steel)
  g.box(x, 13.45, 2.28, 19.58, 0.37, 22.94, steel)
  g.box(x, 13.74, 2.28, 19.78, 0.2, 23.09, 0xd8dcdb)
  g.ground(x, 2.28, 19.34, 22.57, 13.86, 0xa3a6a5, types.roofing)
  for (let j = 0; j < 14; j++) g.box(x, 13.02, -8.17 + j * 1.59, 19.27, 0.54, 0.18, graphite)
  for (const z of [-6, 2.36, 10.5]) {
    for (let j = 0; j < 7; j++) g.box(x - 8.63 + j * 2.88, 13.01, z, 0.155, 0.57, 7.03, graphite)
    g.box(x, 11.51, z, 16.07, 0.31, 0.24, steel)
    for (let j = 0; j < 16; j++) {
      const t = x + j - 8
      g.rod([t, 11.6, z], [t + 1, 12.99, z], 0.044, steel, 4, 0.044, false)
      g.rod([t + 1, 11.6, z], [t, 12.99, z], 0.044, steel, 4, 0.044, false)
      if (j % 2 === 1) {
        g.box(t, 11.22, z, 0.39, 0.41, 0.5, black)
        g.rod([t, 11.29, z + 0.24], [t, 11.12, z + 0.34], 0.113, 0xbcc4be, 5)
      }
    }
  }
  for (const s of [-1, 1]) {
    const u = x + s * 8.35
    for (const z of [-5.22, 7.6]) {
      g.cylinder(u, 1.3, z, 0.195, 11.74, steel, 8)
      g.rod([u, 5.13, z], [u + 1.17 * s, 13.19, z + 3.67], 0.166, steel, 6)
      g.rod([u, 8.71, z], [u, 13.11, z - 2.74], 0.133, steel, 5)
    }
    for (const a of [5.03, 6.9]) {
      const t = x + s * a,
        z = a > 6 ? 10.84 : 6.3
      g.box(t, 11.12, z, 0.23, 0.94, 0.16, steel)
      g.box(t, 8.74, z, 1.27, 4.48, 0.77, black)
      for (let j = 0; j < 10; j++)
        g.box(t, 6.7 + j * 0.445, z + 0.392, 1.22, 0.402, 0.076, 0x25282a, types.plaster)
    }
    // The two 16:9 screens sit on the full-width rear steel grille.
    const a = x + s * 18.39,
      z = -9.56
    for (const v of [-6.21, 0, 6.21]) {
      g.cylinder(a + v, 0, z, 0.177, 8.58, steel)
      world.block(a + v, z, 0.41, 0.41, 8.6)
    }
    for (let j = 0; j < 12; j++) g.box(a, 3.11 + j * 0.41, z, 27.2, 0.18, 0.43, steel)
    const screen = facade(g, a, z, Math.PI)
    screen.box(0, 7.35, -0.68, 10.73, 6.19, 0.51, silver)
    screen.box(0, 7.35, -1, 10.22, 5.74, 0.26, 0x1c2023, types.plaster)
    screen.box(0, 3.43, -1, 15.37, 1.12, 0.23, black)
    for (const offset of [-8.56, 8.56]) {
      screen.box(offset, 5.51, -0.33, 6.57, 1.15, 0.13, 0x1a458d)
      screen.box(offset, 6.98, -0.33, 6.57, 1.15, 0.13, 0x204e9e)
    }
    obstacle(world, screen, 0, -0.61, 10.74, 1.39, 10.45, 3)
    // Handrails of the short stairs onto the stage.
    for (let j = 0; j < 7; j++)
      g.box(x + s * (11.75 - j * 0.37), 0.1 * (j + 1), 8.9, 0.385, 0.2 * (j + 1), 4.34, ash)
    for (const v of [6.82, 10.96]) {
      g.rod([x + s * 11.99, 1.17, v], [x + s * 9.12, 2.56, v], 0.045, silver, 5)
      for (const t of [0, 1]) g.cylinder(x + s * (11.99 - 2.87 * t), 0, v, 0.042, 1.17 + 1.39 * t, silver, 5)
    }
    world.block(x + s * 10.6, 8.9, 2.8, 4.42, 1.55)
  }
  world.block(x, 2.3, 18.73, 21.91, 1.51)
  world.block(x, -5.38, 13.95, 6.5, 6.82)
  for (const s of [-1, 1]) for (const z of [-5.22, 7.6]) world.block(x + s * 8.35, z, 0.49, 0.49, 13.5)
  obstacle(world, upstage, 0, -4.46, 19.64, 23, 13.89, 11.4)
  g.foundation(start, x, 7)
}

function shelter(g: Batch, world: World, glazing?: Batch) {
  const start = g.positions.length,
    glass = glazing?.positions.length ?? 0
  // The linear eastern canopy runs the length of the paving, with alternating
  // transparent strips over the dark grille and an open walk below.
  for (let i = 0; i < 13; i++) {
    const z = 7.2 + i * 5.82
    for (const x of [26.15, 29.47]) {
      g.cylinder(x, 0, z, 0.154, 5.72, graphite, 7)
      g.cylinder(x, 0, z, 0.255, 0.65, steel, 7)
      world.block(x, z, 0.4, 0.4, 6)
      g.rod([x, 4.59, z], [x, 5.75, z + 1.53], 0.105, steel, 4, 0.105, false)
    }
    g.box(27.03, 5.79, z, 11.46, 0.31, 0.29, graphite)
    if (i === 12) continue
    const f = facade(g, 26.15, z, Math.PI)
    for (let j = 1; j <= 4; j++) g.box(27.03, 5.97, z + 1.211 * j, 11.46, 0.14, 0.139, steel)
    const color = [0x117c95, 0x974254, 0x128ca5, 0x523e6c][i % 4]
    f.box(0, 3.63, -0.246, 1.27, 3.8, 0.11, color)
    f.sign(i % 2 === 0 ? 463 : 464, 0, 4.06, -0.367, 1.05, 1.22)
    f.box(0, 2.29, -0.348, 1.28, 0.2, 0.046, 0xec9248)
  }
  for (let j = 0; j <= 10; j++)
    g.box(21.39 + j * 1.128, 6, 42.13, 0.128, 0.16, 70.33, j === 0 || j === 10 ? graphite : steel)
  glazing?.ground(27.04, 42.16, 6.81, 70.19, 6.12, 0xb0bbba, types.atrium)
  obstacle(world, facade(g, 27.02, 42.16), 0, 0, 11.42, 70.31, 6.22, 5.51)
  g.foundation(start, 26.15, 41)
  glazing?.foundation(glass, 26.15, 41)
  for (let i = 0; i < 5; i++) {
    const z = 34.2 + i * 7.63
    g.cylinder(23.12, 0, z, 0.034, 2.76, silver, 6)
    g.cylinder(23.12, 2.36, z, 2.06, 0.52, 0xb2bb29, 8, 0.14)
    g.cylinder(23.12, 2.25, z, 2.06, 0.13, 0x94ae24, 8)
    table(g, world, 23.12, z, Math.PI / 2)
  }
}

function table(g: Batch, world: World, x: number, z: number, yaw: number) {
  const f = facade(g, x, z, yaw),
    { box, p } = f
  // The park's red A-frame picnic tables have four narrow slats and
  // two continuous benches, with paired braces under the top.
  for (const s of [-1, 1]) {
    box(0, 0.53, s * 0.774, 2.54, 0.098, 0.323, 0xa83f30)
    for (const v of [0.108, 0.321]) box(0, 0.837, s * v, 2.58, 0.081, 0.203, 0xb74837)
    box(s * 0.87, 0.395, 0, 0.122, 0.137, 1.897, 0x882f26)
    for (const t of [-1, 1])
      g.rod(p(s * 0.87, 0.12, t * 0.778), p(s * 0.87, 0.805, t * 0.248), 0.094, 0x8b3327, 4, 0.094, false)
  }
  obstacle(world, f, 0, 0, 2.57, 1.87, 0.9)
}

function lights(g: Batch, world: World) {
  for (const [i, [x, z]] of [
    [-26.8, 73.3],
    [17.51, 73.6],
    [-26.65, 13.12],
    [17.74, 12.5],
    [-26.13, 113.87],
    [28.02, 113.14],
    [-26.02, 159.65],
    [26.1, 158.37],
  ].entries()) {
    g.cylinder(x, 0, z, 0.185, 8.11, steel, 8, 0.133)
    g.cylinder(x, 0, z, 0.285, 0.79, steel, 8)
    for (const [j, y] of [5.32, 6.94, 7.94].entries()) {
      const s = j === 1 ? -1 : 1
      g.rod([x, y, z], [x + s * 0.51, y - 0.11, z], 0.147, graphite, 6, 0.243)
      g.rod([x + s * 0.5, y - 0.11, z], [x + s * 0.53, y - 0.134, z], 0.195, 0xdfe3d6, 7)
    }
    for (const s of [-1, 1]) {
      const f = facade(g, x, z, s > 0 ? 0 : Math.PI)
      f.box(s * 0.63, 5.31, 0.04, 1.09, 3.73, 0.037, graphite)
      f.box(s * 0.61, 7.16, 0, 1.5, 0.053, 0.06, graphite)
      f.sign(i % 2 ? 463 : 464, s * 0.63, 5.3, -0.035, 1.015, 3.56)
    }
    world.block(x, z, 0.38, 0.38, 8.21)
  }
}

export function celebration(g: Batch, world: World, glazing?: Batch) {
  g.ground(-3.92, 42.74, 48.05, 58.07, 0.058, 0x86935a, types.lawn, -0.011)
  g.ground(39, 56.34, 35.19, 38.34, 0.057, 0xe4ddd1, types.concrete)
  for (let i = 0; i < 6; i++) g.ground(42.6, 38.2 + i * 6.77, 41.71, 0.19, 0.063, 0x9b958d)
  for (const x of [-28.6, 20.69]) g.ground(x, 43.02, 1.17, 58.57, 0.069, 0xb8b0a7, types.concrete, -0.011)
  stage(g, world)
  shelter(g, world, glazing)
  lights(g, world)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = [-25.56, -15.1, -7.6, 0.13, 9.6, 16.1][i] + 1.34 * cos(2.45 * i - j * 2.31)
      const z = 29.3 + j * 8.3 + 2.4 * sin(i + j)
      if (j === 4 && i >= 3) continue
      if (Math.abs(x - 3) < 2.83 || (i === 5 && j === 0)) continue
      table(g, world, x, z, 0.083 * sin(i * 11 + j * 1.12))
    }
  // Close tables project to the same stagger as the May 2026 lawn view.
  for (const [x, z, a] of [
    [10.02, 70.11, -0.074],
    [5.85, 69.28, 0.06],
    [14.98, 68.87, 0.032],
    [8.81, 66.21, -0.12],
    [13.07, 64.5, 0.062],
    [5.17, 64.21, -0.028],
    [0.35, 67.21, -0.073],
  ])
    table(g, world, x, z, a)
  // Two lines of maples in the paving by the library entrance.
  for (let j = 0; j < 6; j++) {
    for (const x of [-48.7, -39.72]) {
      const z = 35.8 + j * 7.44
      g.ground(x, z, 2.44, 2.44, 0.082, 0x5e5849)
      tree(g, x, z, 6.9 + 0.77 * (j % 3), 405 + j * 3 + (x < -40 ? 1 : 0), false, false)
      world.block(x, z, 0.45, 0.45, 5.2)
    }
    tree(g, 55.37, 40.2 + j * 6.07, 7.97 + 0.94 * (j % 3), 527 + j, false, false)
    world.block(55.37, 40.2 + j * 6.07, 0.45, 0.45, 5.2)
  }
}

// Thin, crossing ribbons follow ballistic arcs. The streams narrow near
// the apex, and each splash is tangent to the surface of the pool.
function jet(g: Batch, x: number, z: number, dx: number, dz: number, h: number, n: number) {
  const len = Math.hypot(dx, dz),
    y = 0.627
  const p = (i: number, s: number, r: number): V => {
    const t = i / 8,
      w = 0.029 + 0.023 * Math.abs(t - 0.5)
    return [x + dx * t + (s * w * dz) / len, y + h * 4 * t * (1 - t) + w * r, z + dz * t - (s * w * dx) / len]
  }
  for (let i = 0; i < 8; i++) {
    g.quad(p(i, -1, 0), p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, -1, 0), 0xc2e1e9)
    if (i % 3 !== 0) g.quad(p(i, 0, -1), p(i, 0, 1), p(i + 1, 0, 1), p(i + 1, 0, -1), 0xecf5f2)
  }
  for (let i = 0; i < 3; i++) {
    const u = x + dx + 0.22 * sin(n + i * 2.4),
      v = z + dz + 0.19 * cos(n + i * 2.4)
    g.tri(
      [u - 0.069, y, v],
      [u + 0.081, y, v],
      [u + 0.06, y + 0.075 + 0.064 * sin(i + n), v + 0.05],
      0xc8e5ee,
    )
  }
}

export function pool(g: Batch, world: World) {
  // OSM water relation 1630216 includes a planted island. Preserve the
  // playable lip at z=109 and the existing clear northbound approach.
  const start = g.positions.length
  g.box(2.89, 0.294, 132.84, 43.27, 0.588, 44.64, 0x9a958b, -0.014)
  g.ground(2.89, 132.84, 42.77, 44.16, 0.621, 0x799593, types.water, -0.014)
  world.block(3, 132, 43.8, 46, 0.72)
  for (let j = 0; j < 6; j++) {
    const h = 0.104 * (j + 1)
    g.box(3, h / 2, 109.13 + j * 0.376, 43.59, h, 0.39, j % 2 ? 0x736b61 : 0x897d70)
    g.box(3, h - 0.028, 108.95 + j * 0.376, 43.59, 0.046, 0.036, 0xbeb5a1)
  }
  for (const x of [-13.8, -5.3, 7.92, 20.9]) {
    g.rod([x, 0.96, 108.91], [x, 1.64, 111.43], 0.045, silver, 5)
    for (const i of [0, 1]) g.cylinder(x, 0, 108.93 + i * 2.41, 0.038, 0.95 + 0.667 * i, silver, 6)
  }
  for (let i = 0; i < 39; i++) {
    const x = -17.65 + i * 1.075
    jet(g, x, 111.74 + 0.014 * x, 0.3, 2.43 + 0.11 * sin(i), 1.28 + 0.24 * cos(i), i)
    const z = 112.7 + 1.05 * i
    jet(g, -17.79 - (z - 112) * 0.014, z, 3.04, 0.19, 2.55 + 0.27 * cos(i), i + 1)
    jet(g, 23.85 - (z - 112) * 0.014, z, -2.31, 0.15, 1.14 + 0.28 * sin(i), i + 2)
  }
  const x = 6.21,
    z = 125.17
  g.cylinder(x, 0, z, 6.83, 1.1, 0xb8b1a4, 36)
  g.cylinder(x, 1.06, z, 6.89, 0.14, 0xe4ddd1, 36)
  g.cylinder(x, 1.19, z, 6.57, 0.13, 0x716448, 36)
  world.block(x, z, 9.75, 9.75, 2.47)
  for (let j = 0; j < 28; j++) {
    const a = (j * tau) / 28,
      b = a + tau / 28
    for (const h of [1.2, 1.7])
      g.rod(
        [x + 6.8 * sin(a), h, z + 6.8 * cos(a)],
        [x + 6.8 * sin(b), h, z + 6.8 * cos(b)],
        0.023,
        silver,
        4,
        0.023,
        false,
      )
    g.cylinder(x + 6.8 * sin(a), 1.19, z + 6.8 * cos(a), 0.028, 0.55, silver, 4)
    const d = 2.4 + (j % 2) * 2.39
    g.ball(
      x + d * sin(a),
      1.54 + 0.17 * (j % 3),
      z + d * cos(a),
      1.39,
      1.04 + 0.2 * cos(a),
      1.46,
      [0x596728, 0x486035, 0x7c8830][j % 3],
      6,
      4,
    )
  }
  g.cylinder(x, 1.16, z, 0.16, 3.07, 0x655038, 6)
  for (let i = 0; i < 5; i++) g.cylinder(x, 1.79 + i * 0.57, z, 1.39 - i * 0.19, 1.65, 0x455d2d, 8, 0.034)
  g.foundation(start, 0, 132)
}
