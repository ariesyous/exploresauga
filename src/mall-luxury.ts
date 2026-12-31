import { type Batch, type V, types, cos, sin, tau } from './geometry.ts'
import { facade, chalk, silver } from './architecture.ts'
import { flag, tree } from './props.ts'
import type { World } from './world.ts'
import { lettering, swing, pane, warm, display, windowWall } from './mall-glass.ts'

type Face = ReturnType<typeof facade>
const iron = 0x282b2d,
  steel = 0x879091,
  cream = 0xdedbd2,
  foil = 0xb5bdb8

// Vertical fins on Holt Renfrew are angled in plan. A silver return
// projects from each panel; the glass is broken into just two large lights.
// Janson Scuro's elevation photos show the stone, canopy and display boxes.
function fold(g: Batch, f: Face, u0: number, u1: number, top: number, lo = 0) {
  const count = Math.round((u1 - u0) / 1.42)
  const pt = (x: number, y: number, v: number) => f.p(x, y, v)
  for (let i = 0; i < count; i++) {
    const a = u0 + (i * (u1 - u0)) / count,
      b = u0 + ((i + 1) * (u1 - u0)) / count
    const split = lo + (top - lo) * 0.47
    for (const [l, h, c] of [
      [lo, split, 0x526964],
      [split, top, 0x94aaa8],
    ]) {
      g.quad(pt(a, l, -0.14), pt(b, l, -0.44), pt(b, h, -0.44), pt(a, h, -0.14), c, types.mirror, 1.53, 1.9)
      g.quad(pt(b, l, -0.44), pt(b, l, -0.135), pt(b, h, -0.135), pt(b, h, -0.44), foil)
    }
    if (i % 3 === 1) f.box(a, (top + lo) / 2, -0.26, 0.087, top - lo, 0.39, 0x8f9791)
    f.box(b, (top + lo) / 2, -0.43, 0.064, top - lo, 0.12, 0xb2bab4)
    g.tri(pt(a, top, -0.13), pt(b, top, -0.45), pt(b, top, -0.13), foil)
  }
  f.box((u0 + u1) / 2, top + 0.03, -0.07, u1 - u0, 0.14, 0.51, 0xadb3af)
}
function mens(g: Batch, glazing: Batch | undefined, f: Face, u: number, top: number) {
  const { box, p } = f
  box(u, top / 2, 0.13, 8.12, top, 0.91, 0x695947, types.glow)
  for (const s of [-1, 1]) box(u + s * 4.04, top / 2, -0.69, 0.31, top, 1.46, 0x999793, types.plaster)
  windowWall(g, glazing, f, u, 3.46, top, -0.69, 7.93, 8, steel, 0x6f9eab)
  for (let i = -3; i <= 3; i++) {
    box(u + i * 1.01, top * 0.58, -0.47, 0.32, 2.14, 0.13, 0x879b97, types.glow)
    box(u + i * 1.01, 3.19, -0.58, 0.17, 0.062, 0.17, warm, types.glow)
  }
  box(u, 3.44, -1.12, 7.83, 0.16, 2.23, iron)
  pane(glazing, [
    p(u - 3.81, 3.58, -2.16),
    p(u + 3.81, 3.58, -2.16),
    p(u + 3.81, 3.58, -0.79),
    p(u - 3.81, 3.58, -0.79),
  ])
  lettering(g, f, 17, u, 3.93, -2.19, 8.12, 0.92)
  for (let j = -3; j <= 3; j++) box(u + j * 1.14, 3.51, -1.43, 0.079, 0.09, 1.74, silver)
}
function shopWindow(g: Batch, glazing: Batch | undefined, f: Face, u: number) {
  display(g, glazing, f, u, 0.37, -1.34, 9.83, 4.26, false)
  for (const y of [0.27, 4.77]) f.box(u, y, -0.91, 10.24, 0.33, 1.47, 0x888b85)
  for (const s of [-1, 1]) f.box(u + s * 5.01, 2.53, -0.91, 0.22, 4.59, 1.47, 0x888b85)
}
function holt(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const f = facade(g, 231.56, 213.98, -0.014)
  const top = 12.38
  fold(g, f, -25.58, 7.66, top)
  fold(g, f, 15.75, 25.78, top)
  mens(g, glazing, f, 11.73, top)
  shopWindow(g, glazing, f, -11.31)
  const diagonal = facade(g, 268.49, 225.24, -0.802)
  fold(g, diagonal, -16.64, 0.08, top)
  const west = facade(g, 205.39, 248.72, Math.PI / 2 - 0.017)
  fold(g, west, -11.86, -4.48, top)
  fold(g, west, 3.63, 34.92, top)
  mens(g, glazing, west, -0.41, top)
  shopWindow(g, glazing, west, 21.87)
  // The stone wall and twin flagpoles straddle the parking entrance.
  west.box(-22.45, top / 2, -0.22, 21.46, top, 0.83, 0x565250, types.plaster)
  for (let i = -5; i <= 5; i++) west.box(-22.45 + i * 1.91, top / 2, -0.66, 0.028, top, 0.069, 0x746f6b)
  lettering(g, west, 17, -21.6, 9.15, -0.83, 14.21, 1.64)
  fold(g, west, -51.06, -33.17, top, 2.92)
  g.foundation(first, 380, 390)
  glazing?.foundation(gf, 380, 390)
  swing(g, glazing, f, 11.73, -0.97, 6, 1.23, 3.81)
  swing(g, glazing, west, -0.41, -0.97, 6, 1.23, 4.62)
  world.block(219.99, 213.09, 10.23, 1.42, 5.09)
  world.block(204.68, 226.86, 1.43, 10.23, 5.18)
  // P4 is at the lower terrain level. The clearance bar and illuminated
  // portal stay square even though the entrance returns climb to the south.
  const at = g.positions.length
  const p4 = facade(g, 204.7, 281.2, Math.PI / 2 - 0.015)
  p4.box(0, 1.89, -0.61, 10.79, 3.78, 0.43, 0x101214)
  for (const x of [-5.53, 0, 5.53]) {
    p4.box(x, 1.95, -1.09, 0.52, 3.9, 1.12, 0x9b9a90)
    p4.box(x, 0.59, -1.68, 0.53, 1.18, 0.15, 0xb19c30)
  }
  p4.box(0, 4.19, -1, 11.79, 0.72, 3.13, 0x3e4241)
  p4.sign(344, -2.63, 4.19, -2.73, 3.28, 0.69)
  for (let j = 0; j < 2; j++) {
    const u = j === 0 ? 2.83 : -2.83
    g.cylinder(...p4.p(u, 0, -1.95), 0.096, 0.91, 0xe8b52f, 8)
    p4.box(u, 3.74, -2.34, 1.3, 0.088, 0.21, warm, types.glow)
    for (let i = -3; i <= 3; i++)
      p4.box(u + 0.62 * i, 3.37, -1.87, 0.62, 0.13, 0.12, i % 2 ? 0xe8bd49 : 0x393635)
    for (const s of [-1, 1]) p4.box(u + s * 1.94, 3.62, -1.87, 0.031, 0.58, 0.046, silver)
  }
  g.foundation(at, 204.7, 281.2)
  for (const x of [205.02, 231.44]) {
    const z = x < 210 ? 263.22 : 212.69
    flag(g, x, z, 18.42, 0.71)
    world.block(x, z, 0.24, 0.24, 18.4)
  }
  g.ground(230.1, 211.05, 53.87, 5.54, 0.022, 0xc6c0b2, types.pavers, -0.014)
  g.ground(201.96, 244.2, 4.91, 61.74, 0.024, 0xc6c0b2, types.pavers, -0.015)
  for (const z of [258.33, 266.51]) {
    g.box(201.35, 0.21, z, 1.18, 0.42, 4.29, 0xb4aea4)
    for (let j = -2; j <= 2; j++) g.ball(201.35, 0.63, z + j * 0.739, 0.45, 0.44, 0.58, 0x687f46, 7, 4)
    world.block(201.35, z, 1.18, 4.29, 0.8)
  }
  // Extend the glass return north to the service connection opposite P4.
  const link = facade(g, 197.74, 346.01, 0.042)
  link.box(0, 8.12, 0.2, 35.01, 4.11, 0.93, 0x577376, types.curtain)
  link.box(0, 10.28, -0.13, 35.11, 0.49, 1.59, cream)
  link.box(0, 5.99, -0.12, 35.14, 0.38, 1.45, iron)
  for (let i = -9; i <= 9; i++) link.box(i * 1.88, 8.12, -0.37, 0.091, 4.19, 0.17, foil)
  for (const y of [7.41, 8.69]) link.box(0, y, -0.41, 34.84, 0.076, 0.16, foil)
}

function mado(g: Batch, world: World, glazing?: Batch) {
  const f = facade(g, 384.18, 223.16, -0.022)
  const { p, box } = f
  box(0, 5.36, 0.13, 15.88, 10.72, 0.84, 0xf6f5ec, types.panel)
  for (const u of [-4.11, 0, 4.11]) {
    box(u, 4.76, -0.46, 3.31, 8.88, 0.52, 0x282b30)
    box(u, 7.82, -0.86, 3.21, 2.63, 0.22, 0x927e51, types.glow)
    windowWall(g, glazing, f, u, 6.13, 9.11, -1.09, 3.24, 3, iron, 0x8da7b3)
    for (const y of [6.98, 8.44]) box(u, y, -1.12, 3.29, 0.06, 0.069, iron)
    for (let i = 0; i < 5; i++)
      box(u, 8.63 - i * 0.29, -1.04, 0.64 - i * 0.086, 0.139, 0.04, warm, types.glow)
    if (!u) continue
    box(u, 3.96, -0.8, 3.22, 1.39, 0.18, 0xa5b4b3, types.glow)
    box(u, 1.02, -0.87, 3.22, 0.62, 0.19, 0x5f5135)
    windowWall(g, glazing, f, u, 0.42, 4.71, -1.09, 3.23, 2, iron)
    for (const y of [1.98, 3.13, 4]) box(u, y, -1.12, 3.26, 0.061, 0.093, iron)
  }
  swing(g, glazing, f, 0, -1.11, 2, 1.27, 3.02)
  lettering(g, f, 335, 0, 9.91, -0.82, 6.31, 2.32)
  // The timber pergola and shuttered patio were added after the 2022 aerial.
  for (const u of [-11, -4.2, 2.31])
    for (const v of [-5.21, -1.24]) {
      box(u, 1.91, v, 0.094, 3.82, 0.1, iron)
      const [x, , z] = p(u, 0, v)
      world.block(x, z, 0.113, 0.113, 3.82)
    }
  for (const v of [-5.21, -1.24]) box(-4.36, 3.8, v, 13.48, 0.18, 0.22, 0xad7145)
  for (let j = 0; j < 15; j++) {
    const u = -10.91 + j * 0.94
    box(u, 3.79, -3.24, 0.17, 0.16, 4.18, 0xb6804c)
    if (j % 2 === 0) g.rod(p(u, 3.74, -1.35), p(u + 0.91, 3.74, -5.1), 0.074, 0x96623c, 4, 0.074, false)
  }
  box(-3.98, 0.32, -5.17, 11.58, 0.64, 0.24, 0xbd814a)
  for (let j = 0; j < 5; j++) box(-3.98, 0.71 + 0.139 * j, -5.17, 11.58, 0.088, 0.13, 0x322b27)
  for (let j = -3; j <= 3; j++) box(-3.98 + 1.89 * j, 0.95, -5.17, 0.076, 0.79, 0.13, iron)
  for (let j = -2; j <= 2; j++) {
    const u = -4.15 + j * 2.07
    box(u, 0.8, -3.26, 1.24, 0.09, 0.99, 0xa47847)
    box(u, 0.39, -3.26, 0.12, 0.78, 0.15, iron)
    box(u, 3.37, -3.36, 0.061, 0.79, 0.06, iron)
    box(u, 2.93, -3.36, 0.2, 0.13, 0.24, warm, types.glow)
  }
  world.obstacle({
    p: [p(-11, 0, -5.32), p(2.2, 0, -5.32), p(2.2, 0, -0.89), p(-11, 0, -0.89)].map(([x, , z]) => [x, z]),
    height: 3.91,
  })
}

function boutique(g: Batch, glazing?: Batch) {
  const f = facade(g, 352.27, 222.47, -0.022)
  const { box } = f
  // Recessed COACH display and neighbouring narrow two-storey glazed entry.
  box(10, 5.05, 0.11, 31.92, 10.1, 0.86, 0xeae6d7, types.plaster)
  box(0, 4.97, -0.46, 10.29, 9.86, 0.47, 0x171719)
  display(g, glazing, f, 0, 3.59, -1.24, 9.97, 4.87, true)
  lettering(g, f, 343, 0, 9.1, -0.94, 5.26, 1.34)
  box(0, 3.61, -1.62, 10.14, 0.18, 2.13, steel)
  for (const u of [-3.57, 3.57]) display(g, glazing, f, u, 0.18, -1.39, 2.64, 3.36, true)
  swing(g, glazing, f, 0, -1.06, 4, 1.09, 3.28)
  box(10.12, 5.63, -0.61, 7.04, 11.26, 1.89, 0xdae0dc, types.panel)
  box(10.12, 4.97, -1.58, 5.66, 9.94, 0.16, 0x6a8279, types.glow)
  windowWall(g, glazing, f, 10.12, 3.27, 10.18, -1.99, 5.77, 6, foil)
  swing(g, glazing, f, 10.12, -1.99, 4, 1.27, 3.14)
  box(10.12, 3.26, -2.26, 5.71, 0.16, 1.35, steel)
  lettering(g, f, 345, 10.12, 3.79, -2.84, 4.17, 1.27)
  box(19.05, 5.13, -0.42, 10.42, 10.26, 0.61, 0xe1bb82, types.brick)
  box(43, 4.97, 3.12, 7.61, 9.94, 0.45, 0x759291, types.curtain)
  for (const u of [-2.68, 2.68]) box(43 + u, 4.99, 2.63, 0.091, 9.98, 0.73, foil)
}

export function luxuryFronts(g: Batch, world: World, glazing?: Batch) {
  holt(g, world, glazing)
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  boutique(g, glazing)
  mado(g, world, glazing)
  g.foundation(first, 384.18, 223.16)
  glazing?.foundation(gf, 384.18, 223.16)
  g.ground(369.45, 218.57, 46.1, 8.39, 0.034, 0xc5bfb2, types.pavers, -0.022)
  for (const x of [348.37, 356.33, 390.48]) {
    tree(g, x, 214.91, 5.79, Math.round(x), false, false)
    world.block(x, 214.91, 0.27, 0.27, 5.81)
  }
}
