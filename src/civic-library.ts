import { facade, silver } from './architecture.ts'
import { type Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { type World } from './world.ts'
import { type Face, obstacle, wall } from './speck-design.ts'
import { lettering, pane, swing, windowWall, warm } from './mall-glass.ts'
import { buff, copper, pale, sill, seam, hipRoof, light } from './civic-design.ts'

const pi = Math.PI,
  frame = 0x272a2e,
  blue = 0x578199,
  edge = 0x555455

function title(g: Batch, f: Face, v: number, scale: number) {
  // RDHA's blade signs float over the steel mesh on the south and east.
  // Align all four rows to the same left edge.
  const widths = [4.16, 7.24, 6.16, 5.55]
  for (let i = 0; i < 4; i++) {
    const w = widths[i] * scale
    lettering(g, f, 455 + i, (w - 7.24 * scale) / 2, 4.44 - 0.993 * i, v, w, 1.21)
  }
}

function entrance(g: Batch, world: World, glazing?: Batch) {
  // Projecting black screen at the rebuilt entrance, a separate glazed
  // corner inside it, and an open arcade between the two.
  const start = g.positions.length,
    first = glazing?.positions.length ?? 0
  const x = -34.45,
    z = 14.21,
    east = facade(g, x, z, -pi / 2)
  const south = facade(g, -39.17, 0.84)
  g.box(-45.05, 5.68, z, 21.57, 0.61, 27.74, frame, 0, types.panel)
  g.ground(-45.05, z, 20.99, 26.94, 6, 0x848480, types.roofing)
  // The circular cutout light in the flat vestibule soffit.
  g.cylinder(-38.24, 5.29, 5.48, 2.17, 0.12, 0x1e2026, 20)
  g.cylinder(-38.24, 5.25, 5.48, 1.86, 0.088, 0xc2c7b7, 20)
  for (const x of [-36.78, -41.62, -48.2])
    for (const z of [3.59, 8.13, 16.8, 23.13]) g.box(x, 5.32, z, 0.22, 0.1, 0.22, warm, 0, types.glow)
  g.box(-48.58, 2.74, 17.66, 10.21, 5.5, 17.76, 0x65605b, 0, types.panel)
  for (const z of [9.86, 15.3, 21.28]) {
    g.box(-41.99, 1.5, z, 1.23, 3.03, 2.63, 0x82715c)
    for (let i = 0; i < 5; i++) g.box(-41.92, 0.6 + i * 0.482, z, 1.31, 0.046, 2.86, 0xd0c9a8)
  }
  for (let i = 0; i < 5; i++) g.box(-40.28, 4.34, 10.16 + i * 2.93, 6.55, 0.061, 0.143, warm, 0, types.glow)
  windowWall(g, glazing, east, 1.3, 0.07, 5.33, 2.34, 14.7, 12, edge, 0x8e9c92)
  swing(g, glazing, east, -0.7, 2.19, 4, 1.17, 2.78)
  const alcove = facade(g, -44.83, 8.26)
  windowWall(g, glazing, alcove, 0, 0.07, 5.42, 0.02, 15.91, 10, edge)
  swing(g, glazing, alcove, -1.15, -0.17, 4)
  for (const u of [-5.35, 5.11]) east.box(u, 2.73, 2.43, 0.71, 5.44, 0.53, frame)
  g.box(-39.27, 2.73, 7.85, 2.42, 5.45, 1.26, frame)
  // Use a perforated layer with large-scale ribs and a dark backing for
  // legibility of the individual raised letters at grazing angles.
  east.box(8.65, 2.96, 0, 10.23, 5.92, 0.23, frame, types.plaster)
  for (let j = 0; j <= 14; j++) east.box(3.55 + j * 0.728, 2.88, -0.14, 0.038, 5.75, 0.085, 0x434343)
  for (let j = 0; j <= 7; j++) east.box(8.65, 0.42 + j * 0.723, -0.161, 10.22, 0.034, 0.068, 0x393b3e)
  title(g, facade(g, x, z + 8.65, -pi / 2), -0.23, 1.05)
  south.box(-5.79, 3.68, 0, 21.24, 4.54, 0.17, frame, types.plaster)
  for (let j = 0; j <= 30; j++) south.box(4.79 - j * 0.697, 3.68, -0.119, 0.032, 4.54, 0.08, 0x444748)
  for (let j = 0; j <= 6; j++) south.box(-5.79, 1.49 + j * 0.707, -0.125, 21.24, 0.037, 0.076, 0x393b3e)
  title(g, south, -0.228, 1.01)
  for (const t of [-0.2, -5.6, -11.2]) {
    south.box(t, 2.66, 0.2, 0.168, 5.41, 0.166, frame)
    world.block(-39.17 + t, 1.04, 0.191, 0.19, 5.61)
  }
  world.block(-45.29, 17.46, 16.98, 18.76, 5.83)
  world.block(-34.45, 22.86, 0.24, 10.31, 5.91)
  obstacle(world, south, -5.79, 0, 21.22, 0.19, 5.91, 1.41)
  obstacle(world, east, 0, 10.61, 27.74, 21.57, 6, 5.32)
  // Clear railing enclosing the small sunken stair at the southeast corner.
  const a = facade(g, -34.11, 5.18, -pi / 2)
  for (const s of [-1, 1]) {
    const v = s * 1.48
    a.box(0, 0.17, v, 7.08, 0.29, 0.26, silver)
    for (const u of [-3.46, -1.74, 0, 1.74, 3.46]) a.box(u, 0.72, v, 0.071, 1.23, 0.081, silver)
    a.box(0, 1.27, v, 7.17, 0.073, 0.074, silver)
    pane(
      glazing,
      [a.p(-3.49, 0.31, v), a.p(3.49, 0.31, v), a.p(3.49, 1.21, v), a.p(-3.49, 1.21, v)],
      0xb3bfbd,
    )
  }
  for (let i = 0; i < 8; i++) a.box(2.48 - i * 0.63, 0.24, 0, 0.581, 0.12, 2.78, i % 2 ? 0x737673 : 0x858786)
  obstacle(world, a, 0, 0, 7.09, 3.11, 1.3)
  g.foundation(start, x, z)
  glazing?.foundation(first, x, z)
}

function barrel(g: Batch, x: number, z: number, y: number, w: number, d: number, h: number) {
  // The enclosed north reading bay and its flanking stair towers have
  // shallow green barrel roofs. Follow the same curve at the front and back.
  const pos = (i: number, v: number): V => [
    x - w / 2 + (w * i) / 12,
    y + h * sin((pi * i) / 12),
    z + (v * d) / 2,
  ]
  for (let i = 0; i < 12; i++) {
    g.quad(pos(i, -1), pos(i + 1, -1), pos(i + 1, 1), pos(i, 1), copper)
    g.rod(pos(i, -1), pos(i, 1), 0.05, seam, 4, 0.05, false)
    for (const s of [-1, 1])
      g.quad(
        pos(i, s),
        pos(i + 1, s),
        [pos(i + 1, s)[0], y - 0.15, z + (s * d) / 2],
        [pos(i, s)[0], y - 0.15, z + (s * d) / 2],
        seam,
      )
  }
}

function libraryRoof(g: Batch, world: World) {
  // Gabled skylight over the central stair. Glass gives blank laser
  // returns, so interpolate the two roof planes through those voids.
  const x = -81.68,
    z = 51.62
  g.box(x, 16.34, z, 34.39, 4.38, 48.94, buff, 0, types.plaster)
  g.box(x, 18.62, z, 34.76, 0.37, 49.12, pale)
  for (const s of [-1, 1]) {
    const p = (u: number, v: number): V => [x + s * u, 27.47 - 0.504 * u, v]
    g.quad(p(0, 27.22), p(17.37, 27.22), p(17.37, 76.13), p(0, 76.13), copper, types.plaster, 17, 49)
    for (const v of [27.21, 76.14]) {
      g.tri([x, 18.74, v], p(0, v), p(17.37, v), v > 40 ? 0x729593 : seam, types.smoked)
      for (let i = 0; i < 12; i++)
        g.rod([x + s * i * 1.43, 18.69, v], p(i * 1.43, v), 0.068, seam, 4, 0.068, false)
    }
    for (let i = 0; i < 46; i++)
      if (i < 15 || i > 38)
        g.rod(p(0, 27.68 + i * 1.042), p(17.36, 27.68 + i * 1.042), 0.039, seam, 4, 0.039, false)
    const sky = (u: number, v: number): V => [x + s * u, 27.67 - 0.504 * u, v]
    g.quad(
      sky(0, 42.31),
      sky(15.33, 42.31),
      sky(15.33, 68.12),
      sky(0, 68.12),
      0x8eaaac,
      types.smoked,
      17.05,
      28,
    )
    for (const v of [42.31, 68.12]) g.rod(sky(0, v), sky(15.48, v), 0.146, seam, 5, 0.146, false)
    for (const t of [1, 8, 15]) g.rod(sky(t, 42.31), sky(t, 68.12), 0.069, seam, 4, 0.069, false)
  }
  g.box(x, 27.65, z, 0.39, 0.29, 49.65, seam)
  for (const s of [-1, 1]) {
    g.box(x + s * 11.65, 20.65, 35.44, 7.56, 4.38, 9.52, 0x475859, 0, types.panel)
    g.cylinder(x + s * 12.15, 22.56, 31.83, 0.33, 2.23, silver)
  }
  g.box(x, 18.75, 20.41, 17.67, 3.14, 17.37, buff, 0, types.plaster)
  hipRoof(g, x, 20.41, 20.26, 18.12, 18.23, 7.69, 0x8cb3bc, true)
  world.block(x, 46.09, 34.54, 59.97, 20.75)
  world.block(x, 44.12, 15, 57.11, 26.82)
}

export function library(g: Batch, world: World, glazing?: Batch) {
  const start = g.positions.length,
    first = glazing?.positions.length ?? 0
  const x = -81.68,
    z = 20.69
  // Drum facing Burnhamthorpe. Thick piers divide full-height lights at
  // the base. Square punched windows take over on the upper two levels.
  g.cylinder(x, 0, z, 18.78, 14.36, buff, 48, 18.78, types.plaster)
  for (const [y, r] of [
    [4.97, 19.01],
    [9.43, 18.91],
    [14.36, 19.26],
  ])
    g.cylinder(x, y, z, r, 0.33, pale, 48)
  g.cylinder(x, 14.69, z, 15.22, 2.64, 0xa39075, 40, 15.22, types.plaster)
  g.cylinder(x, 17, z, 15.96, 0.5, pale, 40)
  for (let j = -5; j <= 5; j++) {
    const f = facade(g, x, z, (tau * j) / 24)
    light(g, f, 0, 2.45, -18.81, 3.89, 4.18, 3, 3, 0x61777b)
    for (const h of [7.11, 11.53]) light(g, f, 0, h, -18.82, 1.48, 1.49, 1, 1)
    light(g, f, 0, 15.77, -15.21, 3.52, 1.5, 4, 1)
    light(g, f, 0, 18.68, -9.11, 2.44, 2.18, 2, 2)
  }
  g.cylinder(x, 0, z, 23.75, 4.97, buff, 48, 23.75, types.plaster)
  for (let j = -5; j <= 5; j++) light(g, facade(g, x, z, (tau * j) / 28), 0, 2.51, -23.76, 3.87, 4.16, 3, 3)
  g.cylinder(x, 5, z, 23.94, 0.27, pale, 48)
  world.obstacle({
    p: Array.from({ length: 42 }, (_, j) => [
      x + 23.77 * sin((tau * j) / 42),
      z + 23.77 * cos((tau * j) / 42),
    ]),
    height: 5.27,
  })
  world.obstacle({
    p: Array.from({ length: 36 }, (_, j) => [
      x + 18.81 * sin((tau * j) / 36),
      z + 18.81 * cos((tau * j) / 36),
    ]),
    height: 14.56,
  })
  g.box(x, 7.04, 47.8, 53.42, 14.11, 57.16, buff, 0, types.plaster)
  g.box(x, 14.12, 47.8, 53.79, 0.36, 57.61, pale)
  g.ground(x, 47.8, 53.47, 57.15, 14.32, 0xa29e94, types.roofing)
  world.block(x, 47.8, 53.47, 57.13, 14.42)
  // Four repeating folded bays visible below the renovated reading floor.
  for (const s of [-1, 1]) {
    const outer = x + s * 26.72
    const side = facade(g, outer, 47.83, (-s * pi) / 2)
    for (let j = -2; j <= 2; j++) {
      const u = j * 9.74
      for (const t of [-1, 1]) {
        const [px, , pz] = side.p(u + t * 2.31, 0, -0.25)
        const bay = facade(g, px, pz, (-s * pi) / 2 - t * 0.105)
        bay.box(0, 9.55, 0.02, 4.87, 8.96, 0.63, buff, types.plaster)
        for (const y of [7.41, 11.8]) light(g, bay, 0, y, -0.32, 3.39, 3.12, 3, 3)
      }
      side.box(u, 2.54, -0.29, 1.14, 5.1, 0.78, buff, types.plaster)
      light(g, side, u - 2.54, 2.48, 0, 3.6, 4.47, 3, 3)
      light(g, side, u + 2.54, 2.48, 0, 3.6, 4.47, 3, 3)
    }
    side.box(0, 5.01, -0.367, 54.46, 0.31, 1.82, sill)
    const tx = x + s * 22.76
    g.box(tx, 9.31, 75.44, 6.36, 18.6, 6.18, buff, 0, types.plaster)
    barrel(g, tx, 75.44, 18.59, 6.71, 6.46, 1.2)
    const end = facade(g, tx, 78.53, pi)
    for (const u of [-1, 1]) light(g, end, u, 9.16, 0, 0.81, 14.6, 1, 10)
    world.block(tx, 75.44, 6.44, 6.24, 18.79)
  }
  g.box(x, 11, 79.54, 18.64, 6.14, 6.88, buff, 0, types.plaster)
  g.box(x, 7.88, 79.54, 18.99, 0.28, 7.11, sill)
  barrel(g, x, 79.54, 14.09, 19.21, 7.31, 2.4)
  const end = facade(g, x, 76.4, pi)
  for (let j = -3; j <= 3; j++) {
    light(g, end, j * 5.41, 3.41, 0, 3.53, 3.14, 3, 2)
    if (Math.abs(j) > 1) light(g, end, j * 5.41, 10.31, 0, 3.52, 3.21, 3, 2)
  }
  for (let j = -3; j <= 3; j++) light(g, end, j * 2.47, 11.04, -6.61, 1.22, 1.05, 1, 1)
  obstacle(world, end, 0, -3.33, 18.79, 6.92, 17, 7.66)
  libraryRoof(g, world)
  // New continuous cantilevered glass volume along the east elevation.
  const f = facade(g, -51.59, 49.04, -pi / 2)
  f.box(0, 16.49, 2.41, 51.66, 4.97, 4.76, 0x30434c)
  for (const h of [14.1, 18.83]) f.box(0, h, 2.24, 52.17, 0.24, 5.32, frame)
  wall(g, f, 0, 14.22, 18.73, -0.12, 51.79, 36, 2, blue, types.smoked)
  windowWall(g, glazing, f, 0, 14.15, 18.84, -0.35, 51.91, 36, frame, 0x5a859d)
  for (const s of [-1, 1])
    light(g, facade(g, -54.06, 49.04 + s * 25.83, s > 0 ? pi : 0), 0, 16.48, 0, 4.45, 4.52, 3, 2, blue)
  {
    const z = 21.06
    g.box(-58.42, 10.51, z, 8.92, 8.84, 9.61, buff, 0, types.plaster)
    hipRoof(g, -58.42, z, 15.02, 9.36, 10, 1.93)
    const t = facade(g, -58.42, z - 4.805)
    for (const u of [-2, 2]) light(g, t, u, 12.03, 0, 2.92, 3.1, 2, 2)
  }
  g.foundation(start, x, 26)
  glazing?.foundation(first, x, 26)
  entrance(g, world, glazing)
}
