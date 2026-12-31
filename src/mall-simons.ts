import { type Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { facade, silver, chalk } from './architecture.ts'
import { planter, tree } from './props.ts'
import type { World, Point } from './world.ts'
import { display, lettering, pane, swing, warm, windowWall } from './mall-glass.ts'

type Face = ReturnType<typeof facade>
const ink = 0x182329,
  ally = 0xcbd0d3,
  ivory = 0xebe9df

// The origami cladding is not a flat panel. The white folds cast narrow
// shadows and triangular apertures sweep across the ribs in diagonal trails.
// Reference: LEMAYMICHAUD, Simons Square One, photos by Steve Tsai.
function fins(g: Batch, f: Face, left: number, right: number, lo: number, hi: number, v: number) {
  const count = Math.ceil((right - left) / 0.31)
  f.box((left + right) / 2, (lo + hi) / 2, v + 0.22, right - left, hi - lo, 0.42, ally, types.plaster)
  for (let n = 0; n < count; n++) {
    const a = left + (n * (right - left)) / count,
      b = left + ((n + 1) * (right - left)) / count,
      m = a + 0.76 * (b - a)
    const band = (x: number, y: number) => f.p(x, y, x === m ? v - 0.079 : v)
    g.quad(
      band(a, lo),
      band(m, lo),
      band(m, hi),
      band(a, hi),
      n % 11 === 0 ? 0xdedfe0 : 0xf0f1ed,
      types.plaster,
    )
    g.quad(band(m, lo), band(b, lo), band(b, hi), band(m, hi), 0xc5cccf, types.plaster)
  }
  for (const y of [lo, hi]) f.box((left + right) / 2, y, v + 0.114, right - left, 0.059, 0.46, ally)
}

function trail(g: Batch, f: Face, x: number, y: number, dx: number, dy: number, v: number, spread: number) {
  const count = Math.ceil(Math.hypot(dx, dy) / 0.3)
  for (let i = 0; i < count; i++) {
    const t = i / count,
      h = spread * (0.41 + 0.44 * sin(Math.PI * t) + 0.16 * cos(15 * t))
    for (let j = -5; j <= 5; j++) {
      if (Math.abs(j) * 0.23 > h || Math.abs(sin(i * 1.61 + j * 7.244)) < 0.41) continue
      const u = x + dx * t,
        z = y + dy * t + j * 0.227
      const a = (u0: number, y0: number) => f.p(u + u0, z + y0, v - 0.101)
      const s = (i + j) % 2 ? 0.084 : -0.088
      g.tri(a(-0.105, -s), a(0.105, -s), a(0, s), (i + 3 * j) % 7 === 0 ? 0xc3eaf1 : 0x5f6a6b, types.glow)
    }
  }
}

function leaf(g: Batch, f: Face, u: number, y: number, v: number, r: number) {
  const at = (a: number, b: number): V => f.p(u + a * r, y + b * r, v)
  const line = (a: number, b: number, c: number, d: number) =>
    g.rod(at(a, b), at(c, d), r * 0.081, 0x018567, 6, 0.081 * r, false, types.glow)
  line(-1, -1, 1, 1)
  line(-0.99, -1, -0.99, 0.19)
  line(-0.99, -1, 0.19, -0.99)
  line(-0.19, 1, 0.93, 1)
  line(1, -0.19, 1, 0.93)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 32,
      b = a + tau / 32
    line(-0.19 - 0.8 * cos(a), 0.19 + 0.8 * sin(a), -0.19 - 0.8 * cos(b), 0.19 + 0.8 * sin(b))
    line(0.19 + 0.8 * cos(a), -0.19 - 0.8 * sin(a), 0.19 + 0.8 * cos(b), -0.19 - 0.8 * sin(b))
  }
  for (let j = 0; j < 5; j++) {
    const x = j * 0.32 - 0.68
    line(x, x, x, x - 0.72 + Math.max(0, -x - 0.24))
    line(x, x, x - 0.72 + Math.max(0, -x - 0.24), x)
  }
}

// North entrance faces Square One Drive. The double-height glass here and
// on the Hammerson Drive side has a second line of displays behind it.
function north(g: Batch, world: World, glazing?: Batch) {
  const f = facade(g, 443.48, 574.38, Math.PI + 0.009)
  const { box, p } = f
  fins(g, f, -33.57, -4.72, 7.94, 12.73, -0.17)
  fins(g, f, -32.8, -4.72, 0, 6.31, -1.02)
  fins(g, f, 4.72, 29.32, 0, 12.73, -0.49)
  fins(g, f, 29.32, 34.01, 5.14, 12.73, -0.49)
  // Inset slot at the second storey and a narrow seam of greenery.
  box(-19.12, 7.12, 0.11, 28.7, 1.76, 0.34, 0x507a83, types.curtain)
  for (let i = 0; i <= 15; i++) box(-33.42 + i * 1.91, 7.1, -0.12, 0.079, 1.89, 0.11, ink)
  box(-17.51, 6.46, -0.78, 18.3, 0.4, 0.41, 0x52703a, types.plaster)
  leaf(g, f, -30.86, 10.76, -0.49, 1.035)
  lettering(g, f, 327, -22.65, 10.91, -0.51, 15.23, 3.72)
  trail(g, f, -33.26, 10.05, 4.25, -1.56, -0.17, 0.51)
  trail(g, f, -25.17, 5.71, 19.19, -4.24, -1.02, 1.31)
  trail(g, f, 5.12, 7.86, 13.8, 3.85, -0.49, 0.89)
  trail(g, f, 20.72, 5.11, 7.37, -2.84, -0.49, 1)
  display(g, glazing, f, 31.64, 0.21, -0.92, 4.53, 4.75, true)
  box(0, 6.21, 2.33, 9.82, 12.42, 0.19, 0xa1997c, types.glow)
  display(g, glazing, f, 0, 5.51, 1.32, 9.54, 5.24, true)
  box(0, 4.92, 1.18, 9.58, 0.32, 2.92, 0xc1bcb2)
  box(0, 12.41, 1.01, 9.59, 0.46, 3.04, ink)
  for (const u of [-4.79, 4.79]) box(u, 6.36, 0.58, 0.21, 12.72, 3.32, ink)
  for (const y of [7.08, 10.41]) box(0, y, -0.18, 9.58, 0.085, 0.145, ink)
  windowWall(g, glazing, f, 0, 4.94, 12.28, -0.18, 9.52, 4, ink, 0x87c4d2)
  for (let j = -2; j <= 2; j++) {
    box(j * 1.96, 4.73, 0.35, 0.36, 0.12, 0.43, warm, types.glow)
    box(j * 1.96, 11.79, 0.59, 0.36, 0.096, 0.39, warm, types.glow)
    box(j * 1.84, 1.47, 2.12, 1.3, 2.57, 0.19, j % 2 ? 0x936b52 : 0x547684, types.glow)
  }
  swing(g, glazing, f, 0, -0.29, 6, 1.19, 2.83)
  windowWall(g, glazing, f, 0, 3.02, 4.51, -0.29, 9.42, 6, ink)
  for (const u of [-4.19, 4.19]) windowWall(g, glazing, f, u, 0.11, 3.04, -0.29, 1.21, 1, ink)
  // Black steel ribbon extends well beyond the doors with a single blade post.
  box(-4.87, 4.94, -1.54, 19.22, 0.64, 3.35, ink)
  box(-4.87, 4.604, -1.68, 19.09, 0.052, 2.97, 0x9c907c)
  box(-7.15, 2.36, -2.95, 0.38, 4.72, 0.49, ink)
  for (let j = -4; j <= 2; j++) box(j * 2.16, 4.554, -2.36, 0.22, 0.07, 0.21, warm, types.glow)
  const [x, , z] = p(-7.15, 0, -2.95)
  world.block(x, z, 0.38, 0.49, 4.72)
}

function east(g: Batch, glazing?: Batch) {
  const f = facade(g, 477.72, 552.89, -1.492)
  const { box, p } = f
  // East corner is set slightly forward from a two-storey glass lantern.
  for (const side of [-1, 1]) {
    fins(g, f, side < 0 ? -19.8 : 5.4, side < 0 ? -5.4 : 19.79, 4.94, 12.69, -0.43)
    trail(g, f, side * 5.73, 6.34, side * 5.86, -0.93, -0.43, 0.64)
    trail(g, f, side * 8.7, 11.98, side * 10.75, -2.43, -0.43, 0.78)
    for (const j of [0, 1]) {
      display(g, glazing, f, side * (8.56 + j * 7.31), 0.14, 0.12, 7.22, 4.28, true)
    }
    windowWall(g, glazing, f, side * 12.4, 0.12, 4.52, -0.47, 14.84, 8, ink, 0x8db6bc)
  }
  const hi = 13.88
  box(0, 7.08, 2.3, 10.8, 13.64, 0.21, 0xb3a37d, types.glow)
  box(0, 7.73, 1.83, 10.8, 0.39, 0.95, 0xd7d2b8)
  box(0, 7.19, 1.62, 10.8, 0.06, 0.76, warm, types.glow)
  for (let j = -3; j <= 1; j++) {
    const u = j * 1.77
    box(u, 9.2, -0.96, 0.097, 9.26, 0.17, ink)
    box(u, hi - 0.03, 0.4, 0.093, 0.12, 3.04, ink)
    box(u, 12.4, 0.39, 0.5, 0.068, 0.51, warm, types.glow)
    box(u, 5.32, 0.52, 0.05, 1.13, 0.06, ink)
  }
  box(0, 5.81, 0.54, 10.72, 0.067, 0.081, ink)
  box(0, 4.64, 0.01, 39.85, 0.49, 2.05, ink)
  box(0, hi, 0.54, 10.99, 0.17, 3.08, ink)
  for (const u of [-5.42, 5.42]) {
    box(u, 8.84, -0.92, 0.26, 9.85, 0.22, ink)
    pane(glazing, [p(u, 4.76, -0.94), p(u, 4.76, 1.77), p(u, hi, 1.77), p(u, hi, -0.94)], 0x73a1af)
  }
  windowWall(g, glazing, f, 0, 4.87, hi, -0.94, 10.75, 6, ink, 0x74adb8)
  windowWall(g, glazing, f, 0, 0.1, 4.48, -0.92, 10.76, 6, ink)
  display(g, glazing, f, 0, 0.19, 0.85, 10.76, 4.13, true)
  for (const y of [2.93, 7.78, 11.03, 12.52]) box(0, y, -0.982, 10.84, 0.076, 0.115, ink)
}

// East and north shopfronts are open shells; only recess the backing wall.
// The collision outline and top membrane retain the complete mapped shape.
export const simonsBacking: Point[] = [
  [474.3, 571.49],
  [409.53, 572.22],
  [410.2, 484.8],
  [435.7, 485.1],
  [459.3, 485.6],
  [473.6, 500.3],
  [473.7, 502.8],
  [475.1, 504.7],
  [476.8, 505.6],
  [478.6, 505.9],
  [478.4, 525.6],
  [475.5, 525.6],
  [475.4, 533.4],
  [472.7, 533.45],
]

export function simons(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  north(g, world, glazing)
  east(g, glazing)
  // Glass corner returns and the western service wall.
  const join = facade(g, 477.11, 573.85, Math.PI)
  join.box(0, 6.24, 0.76, 3.79, 12.48, 2.51, 0x598393, types.curtain)
  join.box(2.89, 6.21, -0.43, 0.21, 12.42, 0.91, ink)
  const west = facade(g, 409.74, 547.56, Math.PI / 2 - 0.008)
  fins(g, west, -26, 19.72, 4.74, 12.69, -0.32)
  trail(g, west, -25.41, 10.23, 16.11, -4.36, -0.32, 1)
  for (let j = 0; j < 5; j++) display(g, glazing, west, -21.81 + j * 8.57, 0.22, -1.04, 8.44, 4.19, true)
  west.box(-4.89, 4.52, -0.62, 42.9, 0.44, 1.23, ink)
  g.foundation(first, 444, 574)
  glazing?.foundation(gf, 444, 574)
  g.ground(444, 577.57, 69, 6.79, 0.035, 0xc8c7bd, types.pavers, -0.009)
  g.ground(481.6, 552.8, 6.17, 39.6, 0.032, 0xbfbeb9, types.pavers, 0.078)
  for (const x of [418.44, 432.82, 454.75, 462.86, 473.98]) {
    g.ground(x, 579.04, 1.53, 1.42, 0.061, 0x514c44, types.plaster)
    tree(g, x, 579.04, 4.51, Math.round(x), false, false)
    world.block(x, 579.04, 0.23, 0.23, 4.31)
  }
  for (const x of [429.25, 451.17]) {
    g.cylinder(x, 0, 577.81, 0.083, 4.38, silver, 8)
    g.cylinder(x, 4.37, 577.81, 0.106, 0.91, 0xeaffff, 8, 0.106, types.glow)
  }
  for (const [x, z] of [
    [422.6, 579.3],
    [424.4, 579.3],
    [466.5, 579.9],
    [468.2, 579.6],
    [480.9, 556.1],
    [408.7, 522.7],
  ]) {
    const f = facade(g, x, z, z < 572 ? Math.PI / 2 : 0)
    for (let j = 0; j < 12; j++) {
      const at = (n: number) => f.p(0.31 * cos((tau * n) / 12), 0.53 + 0.31 * sin((tau * n) / 12), 0)
      g.rod(at(j), at(j + 1), 0.027, ink, 4, 0.027, false)
    }
    f.box(0, 0.44, 0, 0.061, 0.88, 0.061, ink)
  }
}

// Entrance 8 is a right-angled, two-door lobby carrying a circular
// clerestory above the roof, not another diagonal bank of shop doors.
// Based on Oxford Properties street photographs and OSM way 1502742664.
export function entranceEight(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const x = 479.35,
    z = 499.93
  const sides = [facade(g, x, z + 5.29, Math.PI), facade(g, 484.64, z, -Math.PI / 2)]
  // The south and west faces meet the mall corridor and SportChek.
  g.box(x, 7.23, z - 4.84, 10.9, 14.46, 0.76, 0x927e60, 0, types.glow)
  g.box(x - 4.84, 7.23, z, 0.76, 14.46, 10.9, 0x99866e, 0, types.glow)
  for (const y of [4.46, 8.76, 13.53]) {
    g.box(x - 1.66, y, z, 5.55, 0.24, 9.08, 0xc9c0ad)
    g.box(x - 1.66, y - 0.16, z, 5.55, 0.08, 8.67, 0xfbe6bd, 0, types.glow)
    g.box(x + 1.09, y + 0.58, z, 0.081, 1.12, 8.73, silver)
    g.box(x + 1.09, y + 1.12, z, 0.16, 0.085, 8.73, ink)
  }
  for (const f of sides) {
    const { box } = f
    for (const u of [-4.91, 4.91]) box(u, 7.37, 0.08, 0.83, 14.74, 0.87, 0x72787c, types.panel)
    box(0, 13.85, 0.07, 10.78, 1.51, 0.81, 0x636d71, types.panel)
    windowWall(g, glazing, f, 0, 3.76, 13.13, -0.12, 9.09, 5, 0x707b7e, 0x9ebbb7)
    for (const y of [5.12, 6.69, 8.26, 9.83]) box(0, y, -0.19, 9.13, 0.084, 0.15, 0x657070)
    for (let j = 0; j < 9; j++) box(0, 10.16 + 0.319 * j, -0.28, 9.13, 0.061, 0.41, 0x8f9793)
    swing(g, glazing, f, 0, -0.21, 6, 1.19, 2.79)
    for (const u of [-4.04, 4.04]) windowWall(g, glazing, f, u, 0.12, 3.19, -0.21, 0.94, 1)
    windowWall(g, glazing, f, 0, 3.03, 3.67, -0.21, 7.34, 6, ink)
    box(0, 3.73, -1.08, 9.7, 0.27, 2.09, 0x809494, types.curtain)
    box(0, 3.42, -0.51, 8.8, 0.48, 0.21, ink)
    lettering(g, f, 341, 0, 3.41, -0.69, 4.19, 0.55)
    for (let j = -3; j <= 3; j++) box(j * 1.41, 3.75, -1.41, 0.13, 0.42, 2.26, silver)
    lettering(g, f, 339, 0, 4.79, -2.26, 8.82, 2.93)
    for (const u of [-4.07, 4.07]) box(u, 3.33, -0.43, 0.23, 0.29, 0.16, warm, types.glow)
  }
  g.box(x, 14.58, z, 10.76, 0.26, 10.76, ally)
  g.cylinder(x, 14.64, z, 5.96, 3.14, 0x546865, 32)
  for (let j = 0; j < 32; j++) {
    const a = (j * tau) / 32,
      b = ((j + 1) * tau) / 32
    const at = (t: number, y: number, r = 6.05): V => [x + r * cos(t), y, z + r * sin(t)]
    g.quad(at(a, 14.65), at(b, 14.65), at(b, 17.79), at(a, 17.79), 0xa5bfb7, types.curtain, 1.19, 3.14)
    g.rod(at(a, 14.67), at(a, 17.78), 0.045, ink, 4, 0.045, false)
    for (const y of [15.68, 16.74, 17.73]) g.rod(at(a, y), at(b, y), 0.049, ink, 4, 0.049, false)
  }
  g.cylinder(x, 17.66, z, 6.08, 0.39, 0xded9c7, 40, 7.21)
  g.cylinder(x, 18.04, z, 7.32, 0.56, 0x737b7b, 40, 7.32, types.panel)
  g.cylinder(x, 18.58, z, 7.36, 0.11, ally, 40)
  // Rectangular silver-lined black field and red tapered underline.
  const sport = facade(g, 478.67, 515.73, -Math.PI / 2)
  const { p, box } = sport
  box(0, 6.24, -0.13, 20.71, 12.48, 0.72, ink)
  box(0, 7.77, -0.53, 19.09, 8.43, 0.087, ally)
  box(0, 7.75, -0.614, 18.14, 7.61, 0.085, 0x10141e, types.panel)
  lettering(g, sport, 338, 0, 7.47, -0.86, 12.34, 2.93)
  g.tri(p(-4.6, 6.47, -0.84), p(-3.46, 5.68, -0.84), p(4.67, 6.44, -0.84), 0xeb2d20, types.glow)
  for (const u of [-6.62, 6.62]) display(g, glazing, sport, u, 0.08, -1.29, 5.74, 3.5, true)
  swing(g, glazing, sport, 0, -0.88, 6, 1.22, 2.81)
  windowWall(g, glazing, sport, 0, 3, 3.54, -0.88, 7.33, 6, ink)
  box(0, 3.18, -1.31, 8.04, 0.22, 2.01, ink)
  const redd = facade(g, 479.12, 487.58, -Math.PI / 2)
  redd.box(0, 4.81, 0.091, 14.23, 9.62, 0.84, ivory, types.panel)
  redd.box(0, 2.12, -0.51, 13.93, 4.24, 0.26, 0x393229)
  windowWall(g, glazing, redd, 0, 0.12, 4.04, -0.83, 13.95, 7, ink, 0x8e9288)
  redd.box(-2.031, 4.08, -1.59, 9.944, 0.31, 3.53, ink)
  redd.box(4.24, 1.126, -1.043, 4.461, 2.251, 0.649, 0x845743, types.brick)
  redd.box(4.24, 2.268, -1.093, 4.578, 0.104, 0.761, ink)
  lettering(g, redd, 337, 4.187, 2.84, -1.522, 5.94, 1.782)
  for (let j = -3; j <= 3; j++) {
    redd.box(j * 2.07, 2.02, -3.21, 0.09, 4.04, 0.09, ink)
    redd.box(j * 2.07, 3.33, -1.76, 0.31, 0.2, 0.31, warm, types.glow)
  }
  g.foundation(first, 479, 500)
  glazing?.foundation(gf, 479, 500)
  world.block(x, z, 10.68, 10.68, 18.67)
  world.block(479.88, 491.82, 1.304, 4.461, 2.254)
  world.block(479.06, 515.74, 1.47, 20.71, 12.61)
  g.ground(482.94, 510.4, 10.84, 32, 0.024, 0xb9b5ae, types.pavers)
  for (const [xx, zz] of [
    [481.03, 509.21],
    [481.03, 521.31],
    [481.89, 492.27],
    [481.89, 487.26],
    [481.89, 482.23],
  ]) {
    planter(g, xx, zz, 1.31, 1.4, xx + zz)
    world.block(xx, zz, 1.3, 1.4, 0.81)
  }
}
