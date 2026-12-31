import { type World, type Point } from './world.ts'
import { type Batch, types } from './geometry.ts'
import { facade, silver, chalk } from './architecture.ts'
import { elevation } from './terrain.ts'
import { lettering } from './mall-glass.ts'
import { type Group, type Face, condenser, officeDoors, point, steel, wall } from './speck-design.ts'

// 33 City Centre Dr. The apparent right angle is the intersection of
// two wings with a short 45-degree return to a recessed central atrium.
const a = -0.796
const travertine = 0xd1c6ac
const navy = 0x125896

function arcade(g: Batch, world: World, glass: Batch | undefined, f: Face) {
  const { box, p } = f
  box(0, 20.91, 1.19, 10.82, 7.64, 3.04, travertine, types.plaster)
  for (const s of [-1, 1]) {
    box(s * 4.92, 8.59, 2.72, 1.18, 17.28, 6.03, travertine, types.plaster)
    box(s * 4.29, 9.02, 2.57, 0.17, 16.14, 5.61, 0x887965)
    for (const y of [4.74, 8.57, 12.4]) box(s * 4.89, y, -0.302, 1.24, 0.19, 0.12, chalk)
    box(s * 4.22, 3.58, 1.72, 0.14, 0.79, 1.14, navy)
  }
  box(0, 17.14, 2.62, 9.06, 0.23, 5.67, 0xc6b295)
  for (const u of [-2, 0, 2]) box(u, 16.94, 1.35, 0.64, 0.13, 0.4, 0xffe4a3, types.glow)
  lettering(g, f, 431, 0, 22.27, -0.393, 8.09, 3.79)
  wall(g, f, 0, 4.43, 17.04, 4.76, 8.62, 5, 6, 0x7e8686, types.smoked)
  for (const y of [5.39, 8.53, 12.43]) box(0, y, 4.69, 8.62, 0.101, 0.134, silver)
  officeDoors(g, glass, f, 0, 4.75, 4.46)
  f.sign(441, 4.91, 2.99, -0.337, 1.17, 0.86)
  // Swept blue canopy, carried on five columns, including white downlights
  // beneath each section. It spans the plaza without sealing the entrance.
  const at = (angle: number, y: number, r = 12) => p(r * Math.sin(angle), y, -0.79 - r * Math.cos(angle))
  const col = (x: number, y: number) => -Math.PI * 0.3 + (0.6 * Math.PI * x) / y
  for (let j = 0; j < 16; j++) {
    const t = col(j, 16),
      v = col(j + 1, 16)
    g.quad(at(t, 4.03), at(v, 4.03), at(v, 5.28), at(t, 5.28), navy)
    g.quad(at(t, 4.03, 9.86), at(v, 4.03, 9.86), at(v, 5.28, 9.86), at(t, 5.28, 9.86), 0x123c67)
    g.quad(at(t, 5.28, 9.86), at(v, 5.28, 9.86), at(v, 5.28), at(t, 5.28), steel, types.roofing)
    g.quad(at(t, 4.03, 9.86), at(v, 4.03, 9.86), at(v, 4.03), at(t, 4.03), 0xaea699)
    g.rod(at(t, 5.29), at(v, 5.29), 0.057, silver, 4, 0.057, false)
    if (j % 2 === 0) g.cylinder(...at(t, 3.97, 11.42), 0.117, 0.074, 0xfff1cc, 6, 0.12, types.glow)
    const outline = [at(t, 0), at(v, 0), at(v, 0, 9.86), at(t, 0, 9.86)]
    world.obstacle({ p: outline.map(([x, , z]) => [x, z]), minHeight: 4.03, height: 5.32 })
  }
  for (const t of [col(0, 16), col(16, 16)])
    g.quad(at(t, 4.03), at(t, 4.03, 9.86), at(t, 5.28, 9.86), at(t, 5.28), navy)
  for (let j = 0; j < 5; j++) {
    const [x, , z] = at((j - 2) * 0.418, 0, 10.92)
    g.cylinder(x, 0.024, z, 0.236, 4.01, chalk, 10)
    g.cylinder(x, 0.026, z, 0.284, 0.17, silver, 10)
    world.block(x, z, 0.45, 0.45, 4.05)
  }
  lettering(g, f, 441, 0, 4.638, -12.85, 2.05, 1.198)
}
function ribbon(g: Batch, f: Face, i: number, w: number, roof: number) {
  const { box } = f
  const count = Math.max(1, Math.round(w / 11.8))
  const pitch = (w - 0.81) / count
  const floors = roof < 23 ? 4 : 5
  const dz = (roof - 5.66) / floors
  const shallow = i === 8 || i === 5
  for (let j = 0; j < count; j++) {
    const u = (j + 0.5 - count / 2) * pitch
    const width = pitch - 0.46
    const storefront = !shallow || j < 1
    if (storefront) {
      wall(g, f, u, 0.09, 4.52, -0.11, width, Math.round(width / 1.45), 2, 0x655f58, types.smoked)
      box(u, 2.96, -0.14, width, 0.148, 0.22, 0x373636)
      box(u, 4.26, -0.12, width, 1.08, 0.3, 0x343638)
      if (i === 10 || i === 0 || i === 9) {
        box(u, 4.26, -0.24, width, 1.069, 0.28, 0x045392)
        if (i === 0 || j === count - 1) f.sign(442, u, 4.24, -0.422, width * 0.83, 1.01)
      }
      if (i === 6 || (i === 7 && j === 0)) f.sign(443, u, 4.21, -0.367, Math.min(7.56, width - 0.35), 0.96)
      if (i === 4 && j === 0) f.sign(441, u, 4.24, -0.348, 1.83, 0.95)
      for (let k = 1; k < 6; k++) box(u + (k / 6 - 0.5) * width, 1.87, -0.151, 0.084, 3.68, 0.17, 0x332f2b)
    }
    for (let k = 0; k < floors; k++) {
      if (shallow && j === 0) continue
      const b = 6.04 + k * dz
      wall(g, f, u, b, b + 1.967, -0.09, width, Math.round(width / 1.52), 1, 0x596069, types.smoked)
      box(u, b - 0.067, -0.124, width + 0.11, 0.15, 0.21, 0xb1a692)
      box(u, b + 2.026, -0.132, width + 0.12, 0.087, 0.17, 0x8b816f)
    }
  }
  box(0, roof - 0.012, -0.025, w + 0.22, 0.29, 0.45, 0xe4ded3)
  for (let j = 0; j <= count; j++)
    box(
      (j - count / 2) * pitch,
      roof * 0.5,
      -0.092,
      j === 0 || j === count ? 0.81 : 0.42,
      roof,
      0.25,
      travertine,
      types.plaster,
    )
}

function penthouse(g: Batch, world: World, site: Face, top: number, rear: number, roof: number) {
  const { box } = site
  const deck = {
    p: [
      [-31.88, -18.51],
      [31.92, -18.51],
      [31.92, 3.17],
      [5.02, 29.67],
      [-4.82, 29.67],
      [-31.88, 3.17],
    ].map(([u, v]) => point(site, u, v)),
  }
  g.polygon(deck, top, 0xada994, types.panel, roof - 0.025)
  g.polygon(deck, top + 0.041, 0x889295, types.roofing)
  world.obstacle({ ...deck, height: top + 0.2, minHeight: roof - 0.9 })
  box(0, top + 0.19, -17.97, 63.72, 0.4, 0.62, 0xd6d4c8)
  for (const u of [-23.33, -1.28, 20.63]) {
    condenser(g, site, u, top + 0.03, -9.13)
    box(u, top + 0.44, -4.39, 1.18, 0.79, 7.18, silver, types.panel)
  }
  for (const s of [-1, 1]) {
    box(0, top + 0.47, s * 1.63, 48.1, 0.76, 1.26, 0x949b99, types.panel)
    box(s * 31.88, top + 0.14, -7.62, 0.39, 0.37, 21.77, chalk)
    box(s * 2.4, top + 0.87, 14.47, 4.69, 1.69, 9.48, 0x929b99, types.panel)
    box(s * 2.4, top + 1.76, 14.47, 4.88, 0.15, 9.68, silver)
    box(s * 22.13, rear + 0.43, -21.12, 3.65, 0.85, 0.83, steel)
    for (const [x, z] of [point(site, s * 22, 23.59), point(site, s * 14.52, 32.57)]) {
      g.cylinder(x, roof, z, 0.088, 2.66, silver, 7)
      g.cylinder(x, roof + 1.23, z, 0.22, 1.37, chalk, 6)
    }
  }
}

export function cityCentre33(group: Group, world: World, glass?: Batch) {
  const g = group(781.5, 290.7, 'building')
  const site = facade(g, 781.5, 290.7, a)
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const ground = elevation(753.2, 319)
  const front = 25.51 - ground,
    rear = 21.58 - ground
  const p: Point[] = [
    [756.7, 333.8],
    [756.9, 322.7],
    [753.2, 319],
    [749.2, 314.9],
    [738.4, 314.8],
    [739.9, 267.6],
    [757.8, 268.1],
    [779, 247.6],
    [824.6, 294.1],
    [805, 315.4],
    [804.7, 333.1],
  ]
  // Ends of the recessed opening and the step back above the southeast wing.
  const pocket = [point(site, 5.21, 34.64), point(site, -4.99, 34.64)]
  const firstStep = point(site, -32.48, -18.77),
    lastStep = point(site, 33.04, -18.77)
  const block = { p: [...p.slice(0, 2), ...pocket, ...p.slice(3, 7), firstStep, lastStep, ...p.slice(9)] }
  const extension = { p: [firstStep, ...p.slice(7, 9), lastStep] }
  for (const [shape, height] of [
    [block, front],
    [extension, rear],
  ] as const) {
    g.polygon(shape, height, travertine, types.plaster, 0)
    g.polygon(shape, height + 0.042, 0x8e9291, types.roofing)
    world.obstacle({ ...shape, height })
  }
  for (let i = 0; i < p.length; i++) {
    if (i === 1 || i === 2) continue
    const segment = ([x, z]: Point, [xx, zz]: Point, height: number) => {
      const yaw = Math.atan2(z - zz, xx - x)
      ribbon(g, facade(g, (x + xx) / 2, (z + zz) / 2, yaw), i, Math.hypot(x - xx, z - zz), height)
    }
    const start = p[i],
      end = p[(i + 1) % p.length]
    if (i === 6) {
      segment(start, firstStep, front)
      segment(firstStep, end, rear)
    } else if (i === 8) {
      segment(start, lastStep, rear)
      segment(lastStep, end, front)
    } else segment(start, end, i === 7 ? rear : front)
  }
  const f = facade(g, 753.2, 319, a + Math.PI)
  arcade(g, world, glass, f)
  penthouse(g, world, site, 27.71 - ground, rear, front)
  g.foundation(first, 753.2, 319)
  glass?.foundation(clear, 753.2, 319)
  g.polygon(
    {
      p: [
        [730.4, 267.6],
        [739.95, 267.6],
        [738.4, 314.8],
        [749.2, 314.9],
        [756.9, 322.7],
        [756.7, 333.8],
        [804.7, 333.1],
        [804.7, 337.8],
        [750.4, 339.7],
        [732.4, 339.9],
        [728.9, 337.6],
      ],
    },
    0.057,
    0xc7c0b5,
    types.pavers,
  )
}
