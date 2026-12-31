import { facade } from './architecture.ts'
import { Batch, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, World } from './world.ts'

// Galt Subdivision over Cooksville Creek and its east bank trail. The end
// points are the midpoints of OSM railway ways 140616380 and 140616393.
// The two rail heads fall about 13 cm from the west abutment to the east.
export function creekSpan(g: Batch, world: World) {
  const x = 1456.75,
    z = -1543.875
  const first = g.positions.length
  const yaw = Math.atan2(32, -11.75),
    half = Math.hypot(32, 11.75) / 2
  const f = facade(g, x, z, yaw)
  const deck = 122.735 - 150
  const base = deck - elevation(x, z)
  const grade = -0.13 / (2 * half)
  const web = 0x70473c,
    flange = 0x493734,
    rail = 0xadaba3,
    concrete = 0xb1a99e
  const p = (u: number, y: number, v: number) => f.p(u, base + y, v)
  const plan = (u: number, v: number): Point => {
    const [a, , b] = f.p(u, 0, v)
    return [a, b]
  }
  const strip = (u: number, y: number, w: number, h: number, colour: number) =>
    f.box(u, base + y, 0, w, h, 2 * half, colour)

  // Ballasted bridge deck, with two independent pairs of standard-gauge
  // rails. The outer maintenance walks have pipe handrails.
  strip(0, -0.19, 9.4, 0.37, 0x625951)
  for (const side of [-1, 1]) {
    const centre = side * 2.095
    for (let i = 0; i < 51; i++) {
      const v = (i - 25) * ((2 * half) / 51)
      f.box(centre, base + 0.016, v, 2.66, 0.09, 0.24, 0x534139)
    }
    for (const delta of [-1, 1]) {
      strip(centre + delta * 0.752, 0.104, 0.072, 0.112, rail)
      const u = centre + delta * 1.09
      strip(u, -0.936, 0.13, 1.29, web)
      strip(u, -0.392, 0.47, 0.12, flange)
      strip(u, -1.55, 0.51, 0.15, flange)
      for (let j = -9; j <= 9; j++) f.box(u, base - 0.979, j * 1.78, 0.325, 1.09, 0.066, web)
    }
    strip(side * 4.15, 0.027, 0.94, 0.09, 0x8d8b81)
    for (const y of [0.58, 1.14]) strip(side * 4.54, y, 0.054, 0.052, rail)
    for (let j = -9; j <= 9; j++) f.box(side * 4.54, base + 0.58, (j * half) / 9, 0.064, 1.155, 0.064, rail)
    const end = side * (half - 1.22)
    // The foot of each bearing wall follows the bank, the cap remains level.
    f.box(0, (base - 2.47) / 2, end, 10.05, base - 0.95, 1.14, concrete, types.concrete)
    f.box(0, base - 1.73, end, 10.3, 0.4, 1.57, concrete)
    for (const u of [-4.76, 4.76]) {
      f.box(u, base - 0.71, end, 0.46, 2.31, 2.44, concrete)
      f.box(u, base + 0.47, end, 0.52, 0.12, 2.46, 0xd7cbb6)
    }
  }

  // Cross-beams and angle braces are visible from the trail below.
  for (let j = -4; j <= 4; j++) {
    const v = j * 3.56
    f.box(0, base - 0.97, v, 6.36, 0.71, 0.18, flange)
    for (const side of [-1, 1]) g.rod(p(-3.14, -1.45, v), p(3.14, -0.5, v + side * 1.4), 0.048, web, 5)
  }
  for (let i = first; i < g.positions.length; i += 3) {
    const v = (g.positions[i] - x) * Math.sin(yaw) + (g.positions[i + 2] - z) * Math.cos(yaw)
    if (g.positions[i + 1] > 0.22) g.positions[i + 1] += v * grade
  }
  g.foundation(first, x, z)

  // Collision heights are measured above local terrain. Subdivide where the
  // banks fall away so a pedestrian can pass under either track on the trail.
  for (let j = 0; j < 12; j++) {
    const a = (j / 6 - 1) * half,
      b = ((j + 1) / 6 - 1) * half
    const v = (a + b) / 2,
      height = deck + grade * v - elevation(...plan(0, v))
    world.obstacle({
      p: [plan(-4.74, a), plan(4.74, a), plan(4.74, b), plan(-4.74, b)],
      height: Math.max(0, height + 0.2),
      minHeight: j === 0 || j === 11 ? 0 : Math.max(0, height - 1.64),
    })
  }
}
