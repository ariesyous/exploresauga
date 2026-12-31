import { type Batch, types, tau, cos, sin, type V } from './geometry.ts'
import { type World, type Point } from './world.ts'
import { facade, silver } from './architecture.ts'
import { maple } from './props.ts'
import { swing, windowWall, warm } from './mall-glass.ts'
import { obstacle, wall } from './speck-design.ts'
import { buff, pale, sill, shadow, teal, copper, seam, hipRoof, light } from './civic-design.ts'

// NRCan lidar in the plaza frame (158.1 m ASL). The measured ridge of
// the south gallery is 30.6 m above the pool, with a 54 m office cornice,
// 70 m hipped roof and 92 m clock apex. OSM's four parts stop short of
// the clock spire, upper office storeys, and back of the council chamber.
const centre = -15.5,
  front = 175.7
const stone = types.plaster,
  dark = 0x2b3335,
  rail = 0x555754

function gallery(g: Batch, world: World, glazing?: Batch) {
  const f = facade(g, centre, front),
    { p, box } = f
  // The actual blind pediment has a walk-through stage opening over a
  // projecting balcony. Leave a hole through the two leaves of the wall.
  const half = 73,
    depth = 10.95,
    roof = (u: number) => 30.5 - Math.abs(u) * 0.159
  box(0, 9.01, (depth + 4.2) / 2, half * 2, 18.02, depth - 4.2, buff, stone)
  box(0, 13.35, 2.1, half * 2, 9.34, 4.2, buff, stone)
  box(0, 8.68, 2.09, 86, 0.17, 4.25, shadow)
  box(0, 18.48, depth / 2, 4.9, 1.18, depth, buff, stone)
  // The portal is open from front to back.
  box(0, 19.14, depth - 0.21, 4.9, 0.23, 0.45, sill)
  box(0, 26.75, depth / 2, 4.9, 1.36, depth, buff, stone)
  for (const s of [-1, 1]) {
    const e = half * s
    for (const v of [0, depth]) {
      g.quad(
        p(2.4 * s, 18.02, v),
        p(e, 18.02, v),
        p(e, roof(e), v),
        p(2.4 * s, roof(2.4), v),
        buff,
        stone,
        70,
        10,
      )
      g.quad(p(0, 27.39, v), p(2.4 * s, 27.39, v), p(2.4 * s, roof(2.4), v), p(0, roof(0), v), buff, stone)
    }
    g.quad(
      p(2.4 * s, 18.02, 0),
      p(2.4 * s, 18.02, depth),
      p(2.4 * s, roof(2.4), depth),
      p(2.4 * s, roof(2.4), 0),
      shadow,
    )
    g.quad(p(e, 18.02, 0), p(e, 18.02, depth), p(e, roof(e), depth), p(e, roof(e), 0), buff, stone)
    const a = (u: number, y: number, d: number) => p(u, roof(u) + y, d)
    g.quad(a(0, 0.05, 0), a(e, 0.05, 0), a(e, 0.05, depth), a(0, 0.05, depth), copper, types.roofing)
    for (const v of [0, depth]) {
      g.rod(a(0, -0.13, v), a(e, -0.13, v), 0.37, pale, 5, 0.37, false)
      g.rod(a(0, -0.63, v), a(e, -0.63, v), 0.1, shadow, 4, 0.1, false)
      g.rod(a(0, 0.17, v), a(e, 0.17, v), 0.1, seam, 5, 0.1, false)
    }
    for (let i = 1; i < 38; i++)
      g.rod(a(s * i * 1.92, 0.09, 0), a(s * i * 1.92, 0.09, depth), 0.04, seam, 4, 0.04, false)
    for (let i = 0; i < 7; i++) {
      const u = s * (5.11 + i * 9.05),
        v = u + s * 7.51,
        lo = 16.9
      g.quad(p(u, lo, -0.05), p(v, lo, -0.05), a(v, -2.55, -0.05), a(u, -2.55, -0.05), 0xdabe97, stone, 7, 8)
      g.rod(a(u, -2.55, -0.08), a(v, -2.55, -0.08), 0.088, shadow, 4, 0.088, false)
      for (const x of [u, v])
        box(x, (lo + roof(x) - 2.55) / 2, -0.075, 0.111, roof(x) - 2.55 - lo, 0.11, sill)
      box((u + v) / 2, lo, -0.087, 7.63, 0.1, 0.12, pale)
    }
    box(s * 4.55, 19.72, -0.14, 0.88, 1.04, 0.31, dark)
    for (const y of [3.43, 7.32, 11.18, 15.14]) light(g, f, s * 66.02, y, 0, 0.75, 0.98, 1, 1, dark)
    box(s * 57.53, 4.34, 2.1, 30.94, 8.68, 4.2, buff, stone)
    for (let j = 0; j < 4; j++) {
      const u = s * (44.94 + j * 5.16)
      light(g, f, u, 2.41, 0, 3.19, 3.53, 2, 2)
      light(g, f, u, 6.3, 0, 2.83, 1.61, 2, 1)
    }
    world.block(centre + s * 57.53, front + 2.1, 30.94, 4.2, 19)
    // Each end of the gallery continues on a return wall.
    const edge = facade(g, centre + e, front + depth / 2, (-s * tau) / 4)
    for (const y of [4.5, 9.66, 14.81]) for (const x of [-2.06, 2.06]) light(g, edge, x, y, 0, 0.94, 1.4)
  }
  // 28 paired lights above the colonnade and deeply recessed doorways.
  for (let i = 0; i < 28; i++) {
    const u = (i - 13.5) * 4.555
    for (const y of [11.2, 15.23]) light(g, f, u, y, 0, 2.81, 1.58, 2, 2, 0x4d7e85)
  }
  for (let i = -9; i <= 9; i++) {
    const u = i * 4.555
    if (i !== 0) {
      box(u, 4.34, 0.72, 1.88, 8.68, 1.44, buff, stone)
      box(u, 0.44, 0.72, 2.02, 0.88, 1.53, sill)
      box(u, 8.39, 0.72, 1.97, 0.48, 1.55, pale)
      world.block(centre + u, front + 0.72, 1.91, 1.45, 8.7)
    }
    if (i === 9) continue
    const t = u + 2.2775
    if (Math.abs(t) < 4 || Math.abs(t) > 35) {
      box(t, 4, 4.14, 4.17, 8, 0.19, 0x243232)
      wall(g, f, t, 3, 7.8, 4.01, 3.74, 3, 4)
      swing(g, glazing, f, t, 3.83, 2, 1.24)
    } else {
      box(t, 4.12, 4.16, 4.17, 8.22, 0.13, 0x682533, types.panel)
      box(t, 4.16, 4.02, 2.5, 8.11, 0.16, 0x982e3d, types.panel)
      box(t, 1.57, 3.84, 2.7, 3.17, 0.19, dark)
    }
    box(t, 8.47, 2.8, 0.4, 0.085, 0.4, warm, types.glow)
  }
  for (const s of [-1, 1]) {
    box(4.26 * s, 9.23, -0.17, 2.25, 7.8, 0.45, sill)
    wall(g, f, 4.26 * s, 5.37, 13.09, -0.416, 2.14, 2, 5, 0x41626a, types.smoked)
  }
  // Recessed balcony and suspended flag across the central doors.
  box(0, 18.67, -0.83, 6.55, 0.48, 2.55, sill)
  box(0, 18.45, -0.864, 6.75, 0.16, 2.72, shadow)
  for (const h of [19.15, 19.97]) box(0, h, -2.04, 6.43, 0.068, 0.068, rail)
  for (let i = -5; i <= 5; i++) box(i * 0.626, 19.39, -2.04, 0.052, 1, 0.053, rail)
  for (const s of [-1, 1]) g.rod(p(2.97 * s, 18.54, -1.95), p(2.97 * s, 17.32, 0), 0.094, rail, 5)
  box(0, 13.68, -1.37, 9.94, 0.094, 0.11, rail)
  for (const s of [-1, 1]) box(4.71 * s, 13.65, -0.74, 0.09, 0.11, 1.46, rail)
  box(0, 11.22, -1.33, 9.54, 4.74, 0.045, 0xfffaed)
  for (const s of [-1, 1]) box(s * 3.59, 11.22, -1.386, 2.38, 4.74, 0.024, 0xb61929)
  maple(g, centre, 11.22, front - 1.411, 1.89, 0xbc1926)
  world.block(centre, front + (depth + 4.2) / 2, 146, depth - 4.2, 22)
  obstacle(world, f, 0, 2.1, 146, 4.2, 19, 8.65)
  for (let i = -3; i <= 3; i++) obstacle(world, f, i * 20.84, depth / 2, 20.84, depth, roof(i * 20.84), 17)
}

function office(g: Batch, world: World) {
  const x = -58.6,
    z = 215.8,
    w = 40.32,
    d = 31.68
  g.box(x, 26.8, z, w, 53.6, d, buff, 0, stone)
  world.block(x, z, w, d, 54.3)
  for (let i = 0; i < 4; i++) {
    const north = i === 2,
      west = i === 1
    const f = facade(g, x, z, (i * tau) / 4),
      span = i % 2 ? d : w,
      v = -(i % 2 ? w : d) / 2,
      n = i % 2 ? 8 : 12
    const { box } = f
    for (let j = 0; j < n; j++) {
      const u = ((j - (n - 1) / 2) * (span - 1.85)) / n
      if (west && Math.abs(u) < 5.26) continue
      for (let a = 0; a < 7; a++) light(g, f, u, 22.46 + 3.56 * a, v, 1.57, 1.76, 1, 2, 0x5b8084)
    }
    for (let a = 0; a < 4; a++) {
      const u = ((a - 1.5) * (span - 2.1)) / 4
      light(g, f, u, 49.66, v, (span - 2.1) / 4 - 1.32, 4.33, 6, 4, 0x527c80)
      if (!west) light(g, f, u, 17.72, v, (span - 2.1) / 4 - 1.47, 3.86, 2, 2, 0x583f36)
    }
    for (const y of [14.51, 20.43, 46.89, 52.71]) box(0, y, v - 0.045, span, 0.16, 0.17, sill)
    if (!west) {
      for (let j = 0; j < 4; j++) {
        const u = ((j - 1.5) * (span - 1.8)) / 4
        if (north && j === 1) {
          box(u, 2.23, v - 0.12, 4.68, 5.3, 0.26, shadow)
          wall(g, f, u, 0.18, 4.65, v - 0.29, 3.73, 3, 3)
        } else light(g, f, u, 2.69, v, 4.49, 4.38, 3, 3)
      }
      for (let j = 0; j < n; j++)
        for (const y of [7.93, 11.64]) light(g, f, ((j - (n - 1) / 2) * (span - 1.85)) / n, y, v, 1.57, 1.75)
    } else {
      // The pale blue glazed bay leans five metres out over the west doors.
      const p = f.p,
        blue = 0x87aab4
      for (const side of [-1, 1]) {
        g.quad(
          p(4 * side, 14.59, v),
          p(4 * side, 14.59, v - 0.45),
          p(4 * side, 49.9, v - 4.67),
          p(4 * side, 49.9, v),
          blue,
          types.panel,
          4,
          33,
        )
        g.rod(p(4 * side, 14.65, v - 0.45), p(4 * side, 49.9, v - 4.67), 0.27, blue, 4)
      }
      const a = (u: number, h: number) => p(u, h, v - 0.43 - (h - 14.59) * 0.1197)
      g.quad(a(-4, 14.59), a(4, 14.59), a(4, 49.9), a(-4, 49.9), 0x425969, types.smoked, 6.2, 38)
      for (let j = 0; j < 10; j++)
        g.rod(a(-4, 14.66 + j * 3.88), a(4, 14.66 + j * 3.88), 0.39, blue, 4, 0.39, false)
      for (const t of [-4, 4]) g.rod(a(t, 14.66), a(t, 49.91), 0.322, blue, 4, 0.322, false)
      box(0, 50.07, v - 2.32, 8.33, 0.57, 4.9, blue)
      for (const s of [-1, 1]) {
        for (const h of [7.6, 11.45]) for (const u of [8.88, 12.8]) light(g, f, s * u, h, v, 1.63, 1.88)
        light(g, f, s * 10.71, 2.18, v, 5.29, 4.39, 3, 3)
      }
      light(g, f, 11.02, 17.8, v, 5.15, 4.65, 3, 3)
      box(0, 4.63, v - 0.04, 8.27, 9.3, 0.14, 0x775f46)
      for (const s of [-1, 1])
        g.quad(
          p(s * 4.12, 0, v - 0.14),
          p(s * 4.12, 9.2, v - 0.14),
          p(s * 3.03, 7.33, v - 0.2),
          p(s * 3.03, 0, v - 0.2),
          0xa68d70,
        )
      wall(g, f, 0, 0.03, 7.17, v - 0.22, 6.12, 6, 4, 0x476261, types.smoked)
      g.rod(p(0, 11.45, v - 0.02), p(0, 11.45, v - 0.28), 1.7, pale, 24)
      g.rod(p(0, 11.45, v - 0.3), p(0, 11.45, v - 0.34), 1.49, dark, 24)
      box(0, 11.45, v - 0.4, 0.16, 3.16, 0.19, pale)
      box(0, 11.45, v - 0.4, 3.16, 0.16, 0.19, pale)
      obstacle(world, f, 0, v - 2, 8.3, 4.36, 50, 14)
    }
  }
  for (const [h, s, c] of [
    [53.3, 0.28, sill],
    [53.64, 0.62, pale],
    [54, 0.97, sill],
    [54.27, 1.34, pale],
  ])
    g.box(x, h, z, w + 2 * s, 0.32, d + 2 * s, c)
  // Stepped crown. Twin flues stand separately from the hipped copper roof.
  g.box(x, 56.11, z, 32.85, 4.12, 23.81, buff, 0, stone)
  g.box(x, 58.29, z, 33.1, 0.35, 24.18, pale)
  g.box(x, 60.69, z, 24.1, 4.61, 17.77, buff, 0, stone)
  for (let i = 0; i < 4; i++) {
    const f = facade(g, x, z, (i * tau) / 4),
      n = i % 2 ? 4 : 6
    for (let j = 0; j < n; j++)
      light(g, f, (j - (n - 1) / 2) * 3.01, 60.65, i % 2 ? -12.05 : -8.885, 1.57, 2.93)
    for (let j = 0; j < n; j++)
      light(g, f, (j - (n - 1) / 2) * 4.35, 56.01, i % 2 ? -16.425 : -11.905, 0.63, 0.63, 1, 1, dark)
  }
  for (const t of [-1, 1]) {
    g.box(x - 14.98, 59.29, z + t * 2.02, 2.61, 10.45, 2.62, buff, 0, stone)
    g.cylinder(x - 14.98, 64.4, z + t * 2.02, 0.66, 0.84, rail)
  }
  hipRoof(g, x, z, 63, 24.55, 18.2, 7.35, copper)
  g.box(x, 69.52, z, 9.71, 1.36, 4.36, seam, 0, types.panel)
  world.block(x, z, 33, 24.2, 58.5)
  world.block(x, z, 24.6, 18.2, 68.5)
}

function clock(g: Batch, world: World) {
  const x = -34.7,
    z = 196.6,
    r = 4.84,
    steel = 0x995050,
    blue = 0x9ab8c9
  g.box(x, 19.28, z, 10.62, 38.56, 10.62, buff, 0, stone)
  for (const h of [23.1, 29.67, 36.21, 38.24]) g.box(x, h, z, 10.86, 0.26, 10.86, sill)
  g.box(x, 38.79, z, 13.13, 0.55, 13.13, rail)
  g.box(x, 43.2, z, 8.45, 8.28, 8.45, 0xd9d6c8, 0, types.panel)
  g.box(x, 59.62, z, 5.67, 25.4, 5.67, 0xd4c9c1, 0, types.panel)
  g.box(x, 77.92, z, 10.54, 12.62, 10.54, blue, 0, types.panel)
  g.box(x, 84.31, z, 10.75, 0.35, 10.75, silver)
  world.block(x, z, 10.56, 10.56, 85.4)
  world.block(x, z, 6.1, 6.1, 91)
  for (let side = 0; side < 4; side++) {
    const f = facade(g, x, z, (side * tau) / 4),
      { box, p } = f
    for (const y of [24.96, 31.62]) light(g, f, 0, y, -5.31, 1.06, 1.92, 1, 1, dark)
    for (const t of [-4.4, -2.2, 0, 2.2, 4.4]) {
      g.rod(p(t, 36.48, -5.32), p(t, 38.67, -6.34), 0.104, rail, 4, 0.104, false)
      box(t, 39.64, -6.49, 0.067, 1.18, 0.067, rail)
    }
    for (const h of [39.6, 40.24]) box(0, h, -6.5, 13.09, 0.076, 0.076, rail)
    box(-r, 55.35, -r, 0.43, 32.86, 0.43, steel)
    light(g, f, 0, 44.2, -4.23, 1.11, 1.14, 1, 1, dark)
    for (let j = 0; j < 4; j++) {
      const y = 39.15 + 8.14 * j
      box(0, y, -r, 2 * r, 0.23, 0.28, steel)
      for (const s of [-1, 1]) g.rod(p(r * s, y, -r), p(-r * s, y + 8.14, -r), 0.135, steel, 4, 0.135, false)
      if (j > 0) box(0, y, -3.3, 6.64, 0.24, 1.19, rail)
    }
    // The clock is a dark glass roundel, set in a square metal dial. The
    // twelve radial ribs continue out through the corners of that square.
    for (const u of [-2.52, 0, 2.52]) light(g, f, u, 74.19, -5.27, 1.21, 1.16, 1, 1, 0x263941)
    box(0, 79.49, -5.31, 8.98, 8.94, 0.16, 0x87939c, types.plaster)
    const hand = (a: number, d: number, b: number) => p(sin(a) * d, 79.49 + cos(a) * d, b)
    g.rod(p(0, 79.49, -5.39), p(0, 79.49, -5.45), 2.94, 0xe9e5cf, 32)
    g.rod(p(0, 79.49, -5.455), p(0, 79.49, -5.48), 2.87, 0x17252d, 32)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        len = 4.49 / Math.max(Math.abs(sin(a)), Math.abs(cos(a)))
      g.rod(hand(a, 2.06, -5.525), hand(a, 2.87, -5.525), 0.052, 0xe6decb, 4, 0.052, false)
      g.rod(hand(a, 2.91, -5.44), hand(a, len, -5.44), 0.055, 0x40434c, 4, 0.055, false)
      for (let n = 0; n < 2; n++)
        g.rod(
          hand(a + (n * tau) / 24, 2.08, -5.51),
          hand(a + ((n + 1) * tau) / 24, 2.08, -5.51),
          0.024,
          0xe6decb,
          4,
          0.024,
          false,
        )
    }
    g.rod(p(0, 79.49, -5.58), hand(-1.08, 1.77, -5.58), 0.151, 0xe9ddcb, 5, 0.106)
    g.rod(p(0, 79.49, -5.66), hand(2.19, 2.67, -5.66), 0.124, 0xf0eee4, 5, 0.08)
    g.rod(p(0, 79.49, -5.68), p(0, 79.49, -5.79), 0.224, 0xbdb7ad, 9)
  }
  hipRoof(g, x, z, 84.4, 10.77, 10.77, 7.6, 0x495c63)
  g.cylinder(x, 91.85, z, 0.051, 1.4, rail)
  g.ball(x, 92.41, z, 0.23, 0.23, 0.23, silver)
}

function council(g: Batch, world: World, glazing?: Batch) {
  // Council drum east of the skylight. The upper strip is a circle of
  // individual deep slots below an oversailing fascia, not a curtain wall.
  const x = 26.9,
    z = 205,
    d = 17.59
  g.cylinder(x, 0, z, d, 29.28, buff, 56, d, stone)
  for (const y of [5.15, 10.24, 15.37, 21, 27.56]) g.cylinder(x, y, z, d + 0.087, 0.145, sill, 56)
  g.cylinder(x, 29.22, z, d, 1.07, pale, 56, d + 0.84, stone)
  g.cylinder(x, 30.29, z, d + 0.87, 0.45, pale, 56)
  g.cylinder(x, 30.72, z, d + 0.72, 0.074, 0xd5d2c8, 56)
  for (let i = 0; i < 40; i++) {
    const f = facade(g, x, z, ((i + 0.5) * tau) / 40)
    light(g, f, 0, 24.23, -d, 0.92, 4.58, 1, 4, 0x526d6d)
    if (i >= 6 && i < 14) light(g, f, 0, 9.18, -d, 2.13, 3.63, 2, 3)
  }
  const ring: Point[] = Array.from({ length: 40 }, (_, i) => [
    x + d * sin((i * tau) / 40),
    z + d * cos((i * tau) / 40),
  ])
  world.obstacle({ p: ring, height: 31 })
  // Utility courtyard and the small square projection on Princess Royal.
  g.box(50.49, 2.32, 207.3, 14.62, 4.72, 38.6, 0xc7ad8f, 0, stone)
  g.box(50.49, 4.69, 207.3, 14.68, 0.15, 38.6, 0x927960)
  for (const side of [-1, 1]) g.box(50.49 + side * 7.08, 5.57, 207.3, 0.47, 1.9, 38.6, buff, 0, stone)
  for (let j = 0; j < 3; j++) g.box(48.83, 5.55, 194 + j * 11.4, 4.31, 1.8, 6.92, 0xa6aa9f, 0, types.panel)
  world.block(50.49, 207.3, 14.65, 38.6, 6.6)
  g.box(x, 10.28, 226.72, 12.79, 20.62, 14.17, buff, 0, stone)
  g.box(x, 20.53, 226.72, 12.94, 0.52, 14.33, pale)
  world.block(x, 226.72, 12.81, 14.24, 21.28)
  const end = facade(g, x, 233.81, Math.PI)
  light(g, end, 0, 14.9, 0, 5.17, 5.61, 4, 4)
  for (const u of [-1.67, 1.67]) light(g, end, u, 9.83, 0, 1.31, 1.61)
  end.box(0, 3.41, 0.01, 6.41, 6.88, 0.2, shadow)
  wall(g, end, 0, 0.02, 6.07, -0.13, 5.75, 4, 4)
  swing(g, glazing, end, 0, -0.37, 2)
  // The 14 m link fills the gap from the chamber to the office, enclosing
  // the lower floors of the Great Hall and supporting its pyramid.
  g.box(-25, 7, 207.44, 83.68, 14, 41.61, buff, 0, stone)
  g.ground(-25, 207.44, 83.7, 41.61, 14.04, 0xb7b4ad, types.roofing)
  g.box(-16, 15.64, 205, 21.21, 3.18, 21.23, 0x913e43, 0, types.panel)
  g.box(-16, 17.2, 205, 21.58, 0.44, 21.49, pale)
  hipRoof(g, -16, 205, 17.35, 21.27, 21.27, 11.65, 0x8da4a6, true)
  world.block(-25, 207.44, 83.68, 41.61, 14.35)
  world.block(-16, 205, 21.3, 21.3, 21.84)
  world.block(-16, 205, 10, 10, 28)
  for (let i = 0; i < 2; i++) {
    const u = i ? -48 : -36
    g.box(u, 16.35, 192.9, 6.16, 4.76, 12.43, sill, 0, stone)
    g.box(u, 18.81, 192.9, 6.47, 0.29, 12.56, copper)
  }
  // Recessed atrium entrance under the glass hood on the north front.
  const f = facade(g, -16, 228.245, Math.PI),
    { box, p } = f
  for (let j = -5; j <= 4; j++) {
    const u = 4.19 * j
    if (Math.abs(j) > 1) {
      for (const y of [7.83, 11.44]) light(g, f, u, y, 0, 1.73, 1.85)
      if (j % 2 === 0) light(g, f, u, 2.44, 0, 3.95, 4.21, 2, 3)
    }
  }
  box(0, 6.49, -0.15, 11.61, 13.71, 0.36, 0x744f42)
  wall(g, f, 0, 3.5, 13.36, -0.37, 9.34, 7, 7, 0x508d85, types.smoked)
  swing(g, glazing, f, 0, -0.74, 6, 1.18, 3.17)
  windowWall(g, glazing, f, 0, 3.1, 6.08, -0.72, 9.6, 7, 0xb9c9c8)
  box(0, 6.89, -0.64, 11.55, 0.74, 0.92, sill)
  for (const s of [-1, 1]) box(5.51 * s, 3.83, -0.42, 0.82, 7.69, 0.88, buff, stone)
  g.quad(
    p(-5.68, 6.55, -0.76),
    p(5.68, 6.55, -0.76),
    p(5.68, 4.32, -4.95),
    p(-5.68, 4.32, -4.95),
    0x759eac,
    types.smoked,
    13.95,
    8,
  )
  for (let i = -4; i <= 4; i++)
    g.rod(p(i * 1.42, 6.64, -0.7), p(i * 1.42, 4.43, -4.96), 0.073, silver, 4, 0.073, false)
  box(0, 4.34, -4.99, 11.57, 0.24, 0.24, silver)
  g.ground(-16, 231.51, 13.42, 6.74, 0.085, 0xc2b49b, types.pavers)
  obstacle(world, f, 0, -2.71, 11.45, 4.72, 6.5, 4.8)
}

export function hall(g: Batch, world: World, glazing?: Batch) {
  const start = g.positions.length,
    pane = glazing?.positions.length ?? 0
  gallery(g, world, glazing)
  council(g, world, glazing)
  office(g, world)
  clock(g, world)
  g.foundation(start, 0, 165)
  glazing?.foundation(pane, 0, 165)
}
