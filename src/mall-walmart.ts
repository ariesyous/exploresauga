import { type Batch, types, sin, cos, tau } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import type { World, Point } from './world.ts'
import { lettering, windowWall, warm } from './mall-glass.ts'

type Face = ReturnType<typeof facade>
const blue = 0x195396,
  navy = 0x1d3761,
  gold = 0xffbb23,
  curb = 0xe7dfd2,
  trim = 0x445466

// The northern shop floor meets the P8 parking lot about 4.7 m higher than
// the P1 entrance below. Keep the upper line of concrete panels level and
// let the bottom of each bay follow the grade. OSM way 697471293 includes
// the projecting vestibule; move only its opaque back wall behind the glass.
export function walmartBacking(ring: Point[]): Point[] {
  return [...ring.slice(0, 19), [623.9, 406.7], [597.9, 406.4], ...ring.slice(23)]
}
function emblem(g: Batch, f: Face, u: number, y: number, v: number, r: number) {
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    const pt = (d: number) => f.p(u + sin(a) * d * r, y + cos(a) * d * r, v)
    g.rod(pt(0.43), pt(0.91), 0.071 * r, gold, 6, 0.113 * r, true, types.glow)
    g.ball(...pt(0.89), 0.124 * r, 0.124 * r, 0.09 * r, gold, 6, 3)
  }
}

function doors(
  g: Batch,
  glazing: Batch | undefined,
  f: Face,
  u: number,
  v: number,
  h: number,
  width: number,
) {
  const { box } = f
  const step = width / 8
  box(u, h / 2, v + 1.17, width, h, 0.43, 0x4d565d)
  for (let j = 0; j < 8; j++) {
    const a = u + (j - 3.5) * step
    box(a, h * 0.54, v + 0.86, step * 0.94, h * 0.29, 0.23, j % 3 ? 0x936029 : 0x426175, types.glow)
    box(a, h * 0.82, v + 0.69, step * 0.68, 0.1, 0.82, warm, types.glow)
    box(a, 1.09, v - 0.08, step, 0.088, 0.093, silver)
    box(a, 1.47, v - 0.08, 0.25, 0.12, 0.022, 0x0f6585)
  }
  windowWall(g, glazing, f, u, 0.12, h, v, width, 8, silver, 0x98b9c1)
  for (const y of [0.18, h * 0.76]) box(u, y, v - 0.07, width, 0.115, 0.13, silver)
  for (const d of [-1, 1]) {
    box(u + width * d * 0.25, h * 0.76, v - 0.12, width * 0.46, 0.18, 0.23, trim)
    box(u + width * d * 0.25, h * 0.76 - 0.09, v - 0.24, 0.43, 0.13, 0.22, 0x242426)
    box(u + width * d * 0.25, h * 0.39, v - 0.13, 0.1, h * 0.76, 0.15, curb)
  }
}

function sideWall(g: Batch, x: number, z: number, yaw: number, w: number, h: number, start: number) {
  const { box } = facade(g, x, z, yaw)
  box(0, (start + h) / 2, 0.19, w, h - start, 1.14, 0xd8d6d1, types.plaster)
  box(0, h - 0.28, -0.27, w + 0.18, 0.67, 0.67, curb)
  box(0, start / 2, 0.12, w, start, 0.51, 0xaba29b, types.panel)
  box(0, start - 0.04, -0.22, w, 0.23, 0.48, 0x665f56)
  const n = Math.round(w / 5.68)
  for (let i = 0; i <= n; i++) {
    const u = (i / n - 0.5) * (w - 0.47)
    box(u, h / 2, -0.62, 0.53, h, 1.08, 0xe6dfd2)
    box(u, 0.43, -0.68, 0.63, 0.86, 1.16, 0xb1aba1)
  }
}

function facingBridge(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const f = facade(g, 602.96, 313.04, -0.012)
  const { box, p } = f
  sideWall(g, 657.71, 313.79, -0.012, 56.75, 11.65, 6.94)
  // The blue fascia runs over a shaded colonnade, with a narrower sign bay
  // projecting under the upper parapet. Photo by Chicken4War, 2026.
  box(0, 7.75, 0.24, 56.76, 8.1, 1.77, navy, types.panel)
  box(0, 11.84, 0.21, 56.91, 0.14, 1.97, curb)
  box(0, 7.82, -0.56, 23.75, 7.78, 1.1, blue, types.panel)
  box(0, 3.81, -0.71, 23.76, 0.55, 1.47, gold)
  box(0, 3.44, -0.61, 56.68, 0.19, 1.68, 0x545351)
  box(0, 1.79, 0.08, 56.69, 3.58, 0.47, 0x3e4447)
  for (let i = -5; i <= 5; i++) {
    if (!i) continue
    const u = i * 5.62
    box(u, 1.76, -1.17, 0.53, 3.52, 0.66, curb)
    box(u - 0.29, 1.43, -1.18, 0.12, 2.86, 0.65, 0xa8a49e)
    if (i > 1 || i < 0) box(u + 2.84, 3.31, -0.89, 1.09, 0.08, 0.25, warm, types.glow)
    if (Math.abs(i) > 1) {
      box(u - Math.sign(i) * 2.81, 1.37, -0.31, 4.74, 2.74, 0.28, i % 2 ? 0x727d7a : 0x555e5e, types.curtain)
      box(u - Math.sign(i) * 2.81, 0.41, -0.52, 4.87, 0.82, 0.35, 0x9b9a95)
    }
  }
  doors(g, glazing, f, 0, -1.55, 3.36, 10.58)
  lettering(g, f, 328, -1.35, 7.49, -1.34, 13.42, 3.21)
  lettering(g, f, 329, 1.04, 6.18, -1.35, 6.84, 1.41)
  emblem(g, f, 5.85, 7.55, -1.43, 1.61)
  lettering(g, f, 330, -23.57, 10.31, -0.92, 4.68, 1.51)
  emblem(g, f, -26.44, 10.34, -0.98, 0.64)
  for (const [i, w] of [3.66, 4.52, 2.37].entries()) {
    box(-20.86 + w / 2, 10.88 - i * 0.48, -0.81, w, 0.12, 0.061, 0xb4c7ce)
    box(-20.86 + w * 0.21, 10.82 - i * 0.48, -0.81, w * 0.31, 0.05, 0.061, 0xb4c7ce)
  }
  box(-13.21, 10.73, -0.86, 1.88, 1.78, 0.18, 0x53211b)
  // Two arched strokes on the restaurant plaque alongside the pharmacy sign.
  for (const u of [-13.47, -12.96]) {
    const at = (j: number) =>
      p(u + 0.29 * cos((Math.PI * j) / 6), 10.21 + 0.99 * sin((Math.PI * j) / 6), -0.99)
    for (let j = 0; j < 6; j++) g.rod(at(j), at(j + 1), 0.066, gold, 4, 0.066, false)
  }
  box(-15.37, 10.73, -0.88, 1.67, 1.78, 0.15, 0xc5cdce)
  box(-15.37, 10.73, -0.98, 1.03, 0.94, 0.13, trim)
  lettering(g, f, 331, 18.8, 10.29, -0.93, 11.19, 1.77)
  lettering(g, f, 332, 17.26, 9.39, -0.93, 8.12, 1.22)
  g.foundation(first, 603, 313)
  glazing?.foundation(gf, 603, 313)
  for (let j = -4; j <= 4; j++) {
    const [x, , z] = p(j * 2.46, 0, -2.44)
    g.cylinder(x, 0, z, 0.081, 0.93, 0xdaa719, 8)
    g.cylinder(x, 0.84, z, 0.085, 0.058, curb, 8)
  }
  world.block(603, 312.31, 56.6, 1.43, 11.92)
}

function facingLot(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const f = facade(g, 610.85, 411.12, Math.PI - 0.012)
  const { box } = f
  sideWall(g, 658.68, 407.19, Math.PI - 0.012, 51.88, 7.33, 4.22)
  sideWall(g, 569, 406.19, Math.PI - 0.012, 7.13, 7.29, 4.09)
  box(0, 3.42, 4.71, 72.18, 6.84, 1.41, navy, types.panel)
  box(0, 6.89, 4.72, 72.47, 0.13, 1.58, curb)
  box(0, 6.05, 1.92, 26.23, 5.59, 4.76, 0x075aab, types.panel)
  box(0, 3.64, -0.51, 26.19, 0.64, 0.19, gold)
  box(0, 8.89, 1.94, 26.33, 0.18, 4.82, 0x738da1)
  box(0, 3.23, 1.71, 26.11, 0.14, 4.3, 0x6d6c68)
  for (const u of [-12.34, -6.03, 6.03, 12.34]) box(u, 1.64, 0.18, 0.66, 3.28, 0.92, curb)
  for (const s of [-1, 1]) {
    box(s * 9.09, 1.53, 3.67, 5.06, 3.06, 0.47, 0x345076, types.panel)
    box(s * 9.09, 0.89, 3.32, 4.96, 1.78, 0.26, 0x2181a1, types.panel)
  }
  doors(g, glazing, f, 0, 0.79, 3.22, 11.65)
  lettering(g, f, 328, -1.07, 6.38, -0.71, 9.91, 2.55)
  emblem(g, f, 4.59, 6.41, -0.74, 1.36)
  lettering(g, f, 331, 16.97, 5.92, 3.71, 7.46, 1.57)
  lettering(g, f, 332, 15.88, 5.09, 3.71, 5.32, 1.14)
  for (let j = -3; j <= 3; j++) box(j * 3.27, 3.14, 0.61, 0.89, 0.061, 0.22, warm, types.glow)
  for (let j = 0; j < 17; j++) {
    const u = 16.16 + j * 0.46
    box(u, 0.36, 3.22, 0.36, 0.64, 0.87, 0x656e7c)
    box(u, 0.78, 2.81, 0.17, 0.14, 0.16, 0x354f6f)
    box(u, 0.68, 3.22, 0.48, 0.067, 0.89, silver)
    box(u, 0.83, 3.46, 0.46, 0.049, 0.05, silver)
  }
  g.foundation(first, 611, 411)
  glazing?.foundation(gf, 611, 411)
  world.block(611, 409.13, 25.93, 4.31, 8.98)
  for (let j = -4; j <= 4; j += 2) {
    g.cylinder(611 + j * 1.79, 0, 412.39, 0.089, 0.98, 0x1767a3, 8)
    g.cylinder(611 + j * 1.79, 0.91, 412.39, 0.092, 0.07, silver, 8)
  }
}

export function walmart(g: Batch, world: World, glazing?: Batch) {
  facingBridge(g, world, glazing)
  facingLot(g, world, glazing)
  const first = g.positions.length
  sideWall(g, 685.42, 360.77, -Math.PI / 2 + 0.012, 92.7, 12.16, 7.36)
  const dock = facade(g, 691.3, 386.36, -Math.PI / 2 + 0.012)
  dock.box(0, 4.39, 3.18, 15.03, 8.78, 6.62, 0xb0aaa4, types.panel)
  dock.box(0, 8.87, 2.96, 15.33, 0.38, 6.92, 0xd0ceca)
  for (const u of [-4.73, 0, 4.73]) {
    dock.box(u, 2.91, -0.26, 4.25, 5.82, 0.52, trim)
    dock.box(u, 2.9, -0.56, 3.8, 5.49, 0.17, 0x938e84, types.panel)
    dock.box(u, 2.84, -0.72, 3.6, 0.65, 0.17, 0x4a6065, types.curtain)
    for (const s of [-1, 1]) dock.box(u + s * 1.95, 0.6, -0.97, 0.19, 1.2, 0.21, 0xd2a535)
  }
  g.foundation(first, 685, 316)
}
