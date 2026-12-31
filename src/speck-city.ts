import { type Batch, types } from './geometry.ts'
import type { World, Point } from './world.ts'
import { facade, silver, charcoal, chalk } from './architecture.ts'
import { tree, bench } from './props.ts'
import { elevation } from './terrain.ts'
import { lettering, pane, swing, windowWall } from './mall-glass.ts'
import {
  type Face,
  type Group,
  condenser,
  officeDoors,
  obstacle,
  point,
  screen,
  stone,
  stripe,
  steel,
  wall,
} from './speck-design.ts'
import { garage } from './speck-plaza.ts'

const halfPi = Math.PI / 2
const angle = -0.017

// One City Centre Drive. The high-rise isn't a rectangular glass box.
// Three progressively deeper wings step up to the projecting central
// dark atria, leaving the limestone base visible at each of the corners.
function highRise(g: Batch, world: World, site: Face, base: number) {
  const h = 65.63 - base
  const levels = [
    [4.04, 12.98, 21.23, h],
    [12.98, 17.44, 18.66, 63.47 - base],
    [17.44, 22.78, 15.83, 61.68 - base],
  ]
  for (const s of [-1, 1]) {
    for (const [i, [u1, u2, v, top]] of levels.entries()) {
      const u = (u1 + u2) * 0.5 * s,
        w = u2 - u1
      const lo = 13.49
      // Mirrored vertical fins, returns and ledges between successive steps.
      site.box(u, (lo + top) / 2, 0, w - 0.036, top - lo, v * 2 - 0.21, 0x8c9ca7)
      obstacle(world, site, u, 0, w, v * 2, top, lo - 0.09)
      for (const t of [-1, 1]) {
        wall(g, site, u, lo, top, v * t, w, i === 0 ? 6 : 3, 26, 0xc2d3e2)
        const edge = levels[i + 1]?.[2] ?? 0
        const x = u2 * s
        const a = point(site, x, ((v + edge) / 2) * t)
        const end = facade(g, ...a, angle + s * halfPi)
        const upper = levels[i + 1]?.[3] ?? top
        wall(g, end, 0, lo, top, 0, v - edge, i === 2 ? 10 : 2, 26, 0xc0d3df)
        if (edge && t === 1)
          wall(
            g,
            facade(g, ...point(site, x, 0), angle + s * halfPi),
            0,
            upper,
            top,
            0,
            edge * 2,
            Math.round((edge * 2) / 1.55),
            1,
          )
        site.box(x, (top + lo) * 0.5, t * v, 0.082, top - lo, 0.075, silver)
        site.box(u, top + 0.03, t * (v - 0.12), w, 0.16, 0.31, silver)
        site.box(x, top + 0.02, t * (edge + v) * 0.5, 0.19, 0.16, v - edge, chalk)
      }
    }
    const entrance = facade(g, ...point(site, 0, s * 21.27), s === 1 ? Math.PI + angle : angle)
    const upper = 62.1 - base
    const { box, p } = entrance
    // The central pair of angled ribbon windows forms a shallow V in plan.
    for (const side of [-1, 1]) {
      const a = side * 4.07
      g.quad(
        p(0, 12.5, -1.83),
        p(a, 12.5, 0.17),
        p(a, upper, 0.17),
        p(0, upper, -1.83),
        0x739094,
        types.smoked,
        4.65,
        26,
      )
      const rib = facade(
        g,
        ...point(entrance, a * 0.5, -0.83),
        angle + (s === 1 ? Math.PI : 0) - side * 0.457,
      )
      for (let i = 0; i < 13; i++)
        rib.box(0, 12.46 + (i * (upper - 12.46)) / 12, 0, 4.6, 0.82, 0.27, 0x252c34)
      box(a, upper - 0.86, 0.05, 0.14, 6, 0.29, steel)
      g.tri(p(0, upper, -1.83), p(a, upper, 0.17), p(0, upper, 0.17), steel)
    }
    box(0, upper * 0.5 + 6.45, 2.33, 8.25, upper - 12.88, 4.36, 0x262c33)
  }
  site.box(0, 37, 0, 8.16, 47, 36, 0x5a656b)
  // NRCan shows the crown in three distinct steps, with the CIBC lightbox
  // on top, and the mechanical rooms below it between the mirrored slots.
  const top = 70.94 - base
  site.box(0, 64.31 - base, 0, 24.4, 7.56, 21.92, 0x858d93, types.panel)
  site.box(0, top - 1.49, 0, 19.18, 2.97, 15.79, 0x939ca0, types.panel)
  site.box(0, top + 0.02, 0, 19.44, 0.25, 15.99, 0x909598, types.roofing)
  site.box(0, top + 2.84, 0, 7.28, 5.47, 7.62, steel, types.panel)
  site.box(0, top + 5.63, 0, 7.62, 0.26, 7.91, silver)
  obstacle(world, site, 0, 0, 8.11, 46.25, 62, 12.3)
  obstacle(world, site, 0, 0, 24.43, 21.93, top, 60)
  obstacle(world, site, 0, 0, 7.61, 7.94, top + 5.77, top - 0.15)
  for (let i = 0; i < 4; i++) {
    const f = facade(g, 850.55, 398.2, angle + i * halfPi)
    f.sign(438, 0, top + 3.66, -4.04, 7.31, 3.54)
    const [x, z] = point(f, 8.36, -6.98)
    g.cylinder(x, top, z, 0.101, 3.51, steel, 6)
    g.cylinder(x, top + 3.46, z, 0.14, 0.31, 0xd61c27, 6, 0.09, types.brake)
    f.box(8.56, top + 2.42, -6.98, 0.32, 1.51, 0.33, chalk)
  }
  for (const s of [-1, 1]) condenser(g, site, s * 6.4, top + 0.11, s * 3.62)
}

function bankWing(
  g: Batch,
  glazing: Batch | undefined,
  f: Face,
  start: number,
  end: number,
  bays: number,
  bank: boolean,
  pizza = false,
) {
  const { box } = f
  const w = end - start,
    x = (end + start) * 0.5
  const pewter = 0x3b4147
  box(x, 5.3, 0.46, w, 10.43, 0.71, 0x555a5d)
  box(x, 10.33, 0.27, w, 0.41, 1.16, 0x91887b)
  box(x, 11.76, 0.39, w, 2.91, 0.84, 0xded8cd, types.plaster)
  box(x, 13.37, 0.26, w + 0.12, 0.33, 1.19, 0xc9c4b8)
  const pitch = (w - 1.19) / bays
  // Two full-height storeys framed by precast piers, and a shorter attic
  // storey with the same window rhythm set back above the cornice.
  for (let j = 0; j <= bays; j++) {
    const u = start + 0.595 + j * pitch
    box(u, 5.03, 0.024, 1.15, 10.17, 0.99, stone, types.plaster)
    box(u, 0.416, -0.118, 1.18, 0.79, 0.83, 0x908480)
    if (j === bays) continue
    const m = u + pitch / 2,
      a = pitch - 1.12
    wall(g, f, m, 0.12, 9.08, -0.079, a, 3, 2, bank ? 0x81a9a7 : 0x697476, types.smoked)
    for (const s of [-1, 1]) box(m + (s * a) / 6, 4.55, -0.111, 0.054, 9.05, 0.097, pewter)
    box(m, 9.06, -0.132, a, 1.14, 0.25, 0x32363c, types.panel)
    box(m, 2.8, -0.18, a, 0.21, 0.16, pewter)
    box(m, 5.64, -0.17, a, 1.09, 0.23, bank ? 0xc51637 : pewter)
    if (bank && j < 2) lettering(g, f, 438, m, 5.64, -0.315, a - 0.03, 1.064)
    if (pizza && j === bays - 1) f.sign(439, m, 4.34, -0.315, a - 0.11, 1.27)
    wall(g, f, m, 10.72, 12.74, -0.068, a, 3, 1, 0x95bbca)
    for (const s of [-1, 1]) box(m + (s * a) / 6, 11.76, -0.089, 0.053, 2.03, 0.11, pewter)
    if ((bank && j === 2) || (pizza && j === bays - 2)) {
      swing(g, glazing, f, m, -0.34, 2, 1.06, 2.49)
      for (const s of [-1, 1]) box(m + s * 1.19, 1.29, -0.26, 0.21, 2.54, 0.53, pewter)
    }
  }
  box(x, 9.94, -0.12, w, 1.11, 0.91, stone, types.plaster)
}

function lobby(g: Batch, glass: Batch | undefined, f: Face) {
  const { box, p } = f
  wall(g, f, 0, 3.64, 13.44, 2.67, 7.95, 5, 3, 0x6e8692, types.smoked)
  for (const y of [4.69, 8.51, 12.39]) box(0, y, 2.64, 8, 0.91, 0.28, 0x282e36)
  for (const s of [-1, 1]) {
    box(s * 3.93, 6.32, 1.31, 0.21, 12.73, 3.59, 0xbfb8af, types.plaster)
    box(s * 3.72, 6.32, 1.39, 0.17, 12.71, 2.05, 0x54646c, types.curtain)
  }
  box(0, 2.26, 6.14, 7.97, 4.43, 0.22, 0x685d52)
  box(0, 3.71, 4.69, 7.97, 0.24, 3.15, 0xc6bda6)
  for (let x = -3; x <= 3; x += 1.5) box(x, 3.58, 4, 0.78, 0.079, 0.19, 0xfde6c2, types.glow)
  for (const s of [-1, 1]) {
    windowWall(g, glass, f, 2.43 * s, 0.08, 3.65, 2.64, 2.81, 2, steel)
    swing(g, glass, f, s * 2.08, 2.56, 1, 1.15, 2.83)
  }
  // Glass revolving door, independent of the flanking swing doors.
  const [x, z] = point(f, 0, 2.58)
  g.cylinder(x, 0.083, z, 1.39, 0.08, silver, 18)
  g.cylinder(x, 3.02, z, 1.4, 0.28, steel, 18)
  g.cylinder(x, 0.14, z, 0.074, 2.9, silver, 8)
  for (let j = 0; j < 12; j++) {
    const v = (i: number, y: number, r = 1.33) =>
      p(Math.sin((i * Math.PI) / 6) * r, y, 2.58 + Math.cos((i * Math.PI) / 6) * r)
    if ((j + 1) % 6 > 1) pane(glass, [v(j, 0.14), v(j + 1, 0.14), v(j + 1, 3.04), v(j, 3.04)], 0x698282)
    if (j % 3 === 1) {
      pane(glass, [v(j, 0.13, 0), v(j, 0.13), v(j, 2.88), v(j, 2.88, 0)])
      g.rod(v(j, 0.15), v(j, 2.9), 0.038, silver, 5)
      g.rod(v(j, 1.14, 0), v(j, 1.14), 0.048, silver, 5)
    }
  }
}

function podium(g: Batch, world: World, glass: Batch | undefined, site: Face) {
  for (const s of [-1, 1]) {
    // Each side is split at the recessed vestibule, including at the rear.
    const f = facade(g, ...point(site, 0, s * 22.54), s === 1 ? Math.PI + angle : angle)
    bankWing(g, glass, f, -23.72, -4.08, 4, s === 1, s === -1)
    bankWing(g, glass, f, 4.08, 23.72, 4, s === -1)
    const end = facade(g, ...point(site, s * 23.72, 0), angle - s * halfPi)
    bankWing(g, glass, end, -22.54, 22.54, 9, s === 1)
    lobby(g, glass, f)
    site.box(13.85 * s, 6.66, 0, 19.72, 13.31, 44.1, 0x77766e)
    site.box(13.85 * s, 13.41, 0, 19.71, 0.16, 44.83, 0x969896, types.roofing)
    obstacle(world, site, 13.86 * s, 0, 19.63, 45.08, 13.57)
  }
  site.box(0, 6.69, 0, 8.27, 13.38, 32.56, 0x596069)
  obstacle(world, site, 0, 0, 8.16, 41.63, 13.57)
}

// Steps and alternate flatter routes follow the actual footpath alignments
// around the west terrace. Keep the main access to the lobby clear.
function terraces(g: Batch, world: World) {
  const slate = 0x575156
  for (const [x, z, xx, zz, w] of [
    [825, 370.99, 880, 371.45, 8.06],
    [878.19, 375.9, 877.6, 431.7, 7.9],
    [826.15, 426.8, 881.4, 427.35, 11.82],
    [805, 409, 825.8, 409, 58.5],
    [797.7, 381.41, 823.81, 381.84, 9.4],
  ]) {
    stripe(g, x, z, xx, zz, w, 0.061, 0xbebbb6, types.pavers)
  }
  for (const [x, z, xx, zz] of [
    [882.66, 376.11, 881.88, 432.86],
    [882.01, 433.08, 856.47, 432.83],
    [856.44, 432.83, 856.51, 422.56],
    [847.07, 422.34, 847.02, 433.38],
    [847.02, 433.38, 839.72, 433.29],
    [839.52, 433.29, 839.51, 438.17],
    [839.51, 438.17, 826.16, 438.02],
    [826.16, 438.02, 826.39, 422.57],
    [813.21, 428.57, 813.39, 435.37],
  ])
    screen(g, world, x, z, xx, zz, 1.04, 1.03)
  for (let i = 0; i < 7; i++) {
    const z = 371.47 + i * 0.5
    stripe(g, 842.8, z, 881.83, z + 0.59, 0.48, 0.083, 0xb8aca1, types.concrete)
    stripe(g, 842.8, z - 0.21, 881.83, z + 0.38, 0.071, 0.094, 0xf1e7df)
  }
  for (const x of [845.36, 853.68, 862.3, 872.14, 879.94]) {
    const z = 371.6 + 0.015 * (x - 843)
    for (const t of [0, 3.05]) g.cylinder(x, 0.08, z + t, 0.039, 0.91, silver, 5)
    g.rod([x, 0.99, z], [x, 0.99, z + 3.05], 0.043, silver, 5)
  }
  const sign = facade(g, 875.84, 375.82, angle)
  sign.box(0, 0.57, 0, 3.43, 1.14, 1.32, slate, types.panel)
  sign.box(0, 3.67, 0, 2.83, 5.15, 0.48, 0x28303a)
  sign.sign(440, 0, 4.51, -0.263, 2.69, 0.62)
  for (const y of [2.3, 2.57, 2.83, 3.35, 3.57]) sign.box(0, y, -0.245, 2.24, 0.065, 0.038, silver)
  for (const s of [-1, 1]) {
    sign.box(s * 0.55, 5.38, -0.249, 0.07, 0.79, 0.03, silver)
    sign.box(s * 0.27, 5.52, -0.249, 0.087, 1.21, 0.03, silver)
  }
  obstacle(world, sign, 0, 0, 3.29, 1.21, 6.2)
  for (let i = 0; i < 9; i++) {
    const x = 830.46 + i * 5.61
    stripe(g, x, 421.5, x, 432, 0.71, 0.078, 0x8b8584, types.pavers)
    if (i === 3 || i === 4) continue
    g.cylinder(x, 0, 434.8, 0.078, 0.86, chalk, 7)
    g.cylinder(x, 0.81, 434.8, 0.092, 0.092, silver, 7)
  }
  for (const [x, z, a] of [
    [841.5, 428, Math.PI],
    [833.44, 428, Math.PI],
    [812.26, 429.9, -halfPi],
    [818.77, 404.61, halfPi],
  ])
    bench(g, x, z, a)
  for (const [x, z, h] of [
    [814.83, 437, 8.4],
    [814.58, 425.91, 7.27],
    [812.37, 419.43, 8.55],
    [821.93, 392.57, 10.2],
    [817.04, 405.17, 7.23],
    [846.38, 428.27, 6.16],
    [857.36, 427.46, 6.53],
    [848.06, 374.23, 4.12],
  ])
    tree(g, x, z, h, Math.round(8 * z), false, false)
  // Stairheads above the parking garage and across the west terrace.
  for (const [x, z, l, a] of [
    [832.15, 440.62, 15.21, halfPi],
    [803.22, 411.85, 16.89, 0],
  ]) {
    const f = facade(g, x, z, a)
    for (let j = 0; j < 24; j++) {
      const t = l * ((j + 0.5) / 24 - 0.5)
      const [x, z] = point(f, 0, t)
      g.ground(x, z, 3.83, l / 24 - 0.06, 0.081, j % 2 ? 0xbcb6ad : 0xaaa599, types.concrete, a)
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 6; j++) {
        const t = l * (j / 6 - 0.5)
        g.rod(f.p(s * 1.89, 0.12, t), f.p(s * 1.89, 1, t), 0.044, silver, 5)
        g.rod(f.p(s * 1.89, 1, t), f.p(s * 1.89, 1, t + l / 6), 0.039, silver, 5)
      }
  }
  // OSM service way 46899691 runs underneath the pedestrian deck.
  garage(g, world, 805.41, 444.93, Math.PI - 0.005, 8.15, 9.79)
}

export function cityCentreOne(group: Group, world: World, glass?: Batch) {
  const g = group(850.55, 398.2, 'building')
  const site = facade(g, 850.55, 398.2, angle)
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  podium(g, world, glass, site)
  highRise(g, world, site, elevation(851.72, 375.7))
  g.foundation(first, 851.72, 375.7)
  glass?.foundation(clear, 851.72, 375.7)
  terraces(g, world)
}
