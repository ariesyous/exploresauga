import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { planter, tree } from './props.ts'
import { facade, silver, jade, chalk, charcoal } from './architecture.ts'
import type { World, Point } from './world.ts'
import { simons, entranceEight } from './mall-simons.ts'
import { walmart } from './mall-walmart.ts'
import { luxuryFronts } from './mall-luxury.ts'
import { mallRoof } from './mall-roof.ts'
import { entranceThree } from './mall-atrium.ts'
import { display, pane, warm, lettering, wordmark } from './mall-glass.ts'
import { cityside, north, foodDistrict, doors, doorway } from './mall-plazas.ts'

const stone = 0xbbb4a8
const glass = types.curtain

function south(g: Batch, world: World, door: Point, glazing: Batch | undefined) {
  // The glass drum above Entrance 3 and its projecting vestibule sit on separate OSM rings.
  g.ground(302, 218, 47, 15, 0.025, 0xc7bdb1, types.paving)
  entranceThree(g, world, glazing, door)
  for (const x of [292.73, 311.89]) {
    g.box(x, 0.27, 220.53, 2.58, 0.14, 0.64, 0x8e785c)
    for (const a of [-1.07, 1.07]) g.box(x + a, 0.15, 220.53, 0.16, 0.29, 0.54, 0x46423c)
    world.block(x, 220.53, 2.57, 0.65, 0.39)
  }
  for (const u of [294.8, 308.2]) {
    planter(g, u, 218.45, 1.43, 1.35, u * 10)
    world.block(u, 218.45, 1.43, 1.35, 0.85)
    for (const a of [-0.66, 0, 0.66]) g.ball(u + a * 0.45, 1.54, 218.45, 0.46, 0.93, 0.38, 0x617f31, 8)
  }
  for (const u of [289, 316]) {
    planter(g, u, 217.9, 2.13, 2, 38 + u)
    world.block(u, 217.9, 2.13, 2)
    for (let j = 0; j < 13; j++) {
      const a = (j * tau) / 13
      const tip: V = [u + cos(a) * 1.14, 2.05 + cos(j * 2) * 0.41, 217.9 + sin(a) * 1.14]
      const crown: V = [u + cos(a) * 0.69, tip[1] + 0.42, 217.9 + sin(a) * 0.69]
      g.rod([u, 0.74, 217.9], crown, 0.04, 0x65752c, 5)
      for (const s of [-1, 1])
        g.tri(
          tip,
          crown,
          [crown[0] + s * 0.17 * sin(a), crown[1] - 0.14, crown[2] - s * 0.17 * cos(a)],
          j % 2 ? 0x819941 : 0x65882c,
        )
    }
  }
  for (let i = -4; i <= 4; i++) g.cylinder(303 + i * 2.4, 0, 212, 0.103, 1.04, silver)
  g.ground(303, 203.61, 6.22, 14.72, 0.053, 0xb59e8c, types.paving)
  for (const i of [-1, 1]) g.ground(303, 203.61 + i * 7.39, 18.55, 0.34, 0.056, 0xa67d62, types.brick)
  for (const x of [290, 313]) {
    g.cylinder(x, 0, 216.4, 0.089, 5.44, silver)
    g.cylinder(x, 5.45, 216.4, 0.105, 0.63, 0xfff8d8, 10, 0.105, types.glow)
  }
  for (let i = -1; i <= 1; i += 2) g.ground(303 + i * 3.1, 204, 0.16, 13, 0.056, chalk, types.lines)
  luxuryFronts(g, world, glazing)
  // The pedestrian median between City Centre Drive and the crossing.
  g.ground(305.5, 151.7, 4.36, 84.2, 0.019, 0xd3c5b1, types.paving)
  for (const z of [118, 133, 148, 175, 190]) {
    g.box(308.23, 0.21, z, 1.1, 0.32, 6.64, 0xa1998b)
    for (let i = -3; i <= 3; i++)
      g.ball(308.23, 0.63, z + i * 0.94, 0.62, 0.43, 0.64, i % 2 ? 0x668138 : 0x6a8931, 6, 4)
    world.block(308.23, z, 1.1, 6.64, 0.78)
  }
  tree(g, 305.38, 157, 5.3, 157, false, false)
  world.block(305.38, 157, 0.38, 0.38, 4.1)
}

// Former department-store anchor opposite the P2 deck. A raised centre
// bay and narrow return walls frame the old City Centre Drive entrance.
function southAnchor(g: Batch) {
  const first = g.positions.length
  const { box, p } = facade(g, 448, 179.32, -0.018)
  box(0, 7.73, 0.23, 5.65, 15.46, 0.84, 0xd1c1a8, types.panel)
  box(0, 2.78, -0.46, 5.58, 5.56, 0.85, 0x494442, glass)
  box(0, 5.74, -1.29, 9.24, 0.49, 3.58, 0xb4a996)
  box(0, 15.38, 2.23, 22.52, 0.36, 4.87, 0xdad3c6)
  for (const side of [-1, 1]) {
    box(7.11 * side, 8.13, 2.36, 8.59, 16.26, 1.06, 0xc9b49e, types.panel)
    box(6.82 * side, 16.23, 2.35, 8.73, 0.51, 1.41, 0xe1d9cf)
    for (let j = 0; j < 9; j++) box((11.97 + j * 4.31) * side, 7.43, 3.89, 0.52, 14.86, 0.79, 0xe2dbce)
    box(29.11 * side, 14.89, 3.92, 35.52, 0.68, 1.04, 0xd3cabb)
    box(29.11 * side, 5.14, 3.92, 35.52, 0.35, 0.93, 0x938674)
    for (let i = 0; i < 10; i++) {
      const arch = (a: number) =>
        p(side * (6.89 + 2.86 * cos((a * Math.PI) / 10)), 6.98 + 3.41 * sin((a * Math.PI) / 10), 1.72)
      g.rod(arch(i), arch(i + 1), 0.19, 0x988772, 5)
    }
  }
  g.foundation(first, 510, 325)
  const entry = facade(g, 398.26, 207.5, Math.PI / 2 - 0.02)
  entry.box(0, 4.51, 0.26, 12.39, 9.02, 0.92, 0x655e54, glass)
  entry.box(0, 4.21, -1.48, 12.81, 0.65, 4.13, 0xd4cabc)
  doors(entry, 0, -0.34, 6)
}

// Kariya Gate passes under the glazed link from Entrance 1 to P1. The shop
// windows and stepped fascia follow the return wall around the corner.
function link(g: Batch, world: World, door: Point, glazing?: Batch) {
  const gf = glazing?.positions.length ?? 0
  const first = g.positions.length
  const f = facade(g, door[0], door[1], -Math.PI / 4)
  const { box, p } = f
  box(0, 9.06, 3.5, 12.8, 18.12, 8.27, jade, glass)
  box(0, 13.61, 3.5, 13.48, 1.52, 8.62, chalk, types.panel)
  for (const s of [-1, 1]) {
    box(s * 6.23, 9.06, -0.72, 0.23, 18.12, 0.29, silver)
    for (let i = 0; i <= 7; i++) box(s * 6.45, i * 2.39 + 0.32, 3.49, 0.16, 0.076, 8.22, silver)
    for (let i = 1; i < 11; i++) box(s * 2.44, 8.14, -3 * i, 0.13, 2.98, 0.13, silver)
    box(s * 2.43, 8.51, -17, 0.12, 0.16, 34, silver)
    box(s * 2.43, 7.13, -17, 0.15, 0.17, 34, silver)
  }
  for (let i = 1; i <= 7; i++) box(0, i * 2.39, -0.71, 12.76, 0.077, 0.21, silver)
  g.cylinder(532.5, 18.58, 286.7, 10, 0.58, silver, 36)
  g.cylinder(532.5, 18.43, 286.7, 9.76, 0.15, 0x838a8b, 36)
  wordmark(g, facade(g, 532.5, 286.7, -Math.PI / 2), 0, 19.91, -9.24, 8.52)
  wordmark(g, facade(g, 532.5, 286.7), 0, 19.91, -9.12, 8.55)
  doorway(g, [door[0] + 0.37, door[1] - 0.37], -Math.PI / 4, 1)
  box(0, 6.37, -17, 5.34, 1.09, 34, stone, types.panel)
  // The bridge has clear side panels, a continuous interior rail and frosted canopy.
  for (const s of [-1, 1]) {
    const u = s * 2.39
    pane(glazing, [p(u, 6.91, 0), p(u, 6.91, -34), p(u, 9.36, -34), p(u, 9.36, 0)], 0x8ab8ba)
    box(s * 2.11, 7.95, -17, 0.081, 0.079, 34, chalk)
    for (let j = 0; j < 11; j++) box(s * 2.11, 7.42, -1.6 - 3 * j, 0.057, 1.06, 0.061, silver)
    box(s * 1.38, 9.79, -17, 0.1, 0.08, 34, warm, types.glow)
  }
  glazing?.foundation(gf, 537.8, 280.4)
  for (let j = 0; j < 8; j++) {
    const v = (i: number, u: number): V =>
      p(2.36 * cos((i * Math.PI) / 8), 9.33 + 1.1 * sin((i * Math.PI) / 8), u)
    g.quad(v(j, 0), v(j + 1, 0), v(j + 1, -34), v(j, -34), jade, glass, 1, 34)
    for (let t = 2; t < 34; t += 2.97) g.rod(v(j, -t), v(j + 1, -t), 0.062, silver, 4)
    if (j % 2 === 0) g.rod(v(j, 0), v(j, -34), 0.053, silver, 5)
  }
  for (const d of [-4.3, -29.7]) {
    const [x, , z] = p(0, 0, d)
    g.cylinder(x, 0, z, 0.47, 5.95, stone, 16)
    g.cylinder(x, 5.17, z, 0.47, 0.74, stone, 16, 1.38)
    world.block(x, z, 0.91, 0.91, 5.95)
  }
  g.foundation(first, 537.8, 280.4)
  world.obstacle({
    p: [p(-2.67, 0, 0), p(-2.67, 0, -34), p(2.67, 0, -34), p(2.67, 0, 0)].map(([x, , z]) => [x, z]),
    minHeight: 5.76,
    height: 11.8,
  })
  const bank = facade(g, 513.45, 256.45, -0.796)
  bank.box(0, 6.18, 0.3, 23.7, 12.36, 1.91, 0xb6b1aa, types.panel)
  bank.box(0, 3.62, -0.84, 22.9, 7.24, 1.16, 0x466172, glass)
  bank.box(-5, 6.76, -1.86, 12.94, 2.7, 0.96, 0x144583, types.panel)
  bank.sign(49, -5, 6.76, -2.42, 6.1, 1.96)
  bank.box(-8, 4.84, -2.29, 7.2, 0.22, 1.49, charcoal)
  doors(bank, -8, -1.49, 4)
  const earls = facade(g, 521.35, 271.2, -1.55)
  earls.box(-2, 7.53, 0.23, 8.79, 15.06, 2.37, 0x242221, types.panel)
  earls.sign(48, -2, 11.18, -1.08, 6.49, 2.41)
  earls.box(5.38, 4.63, -0.27, 6.13, 9.26, 0.92, 0x475357, glass)
  earls.box(4.85, 4.41, -2.14, 8.5, 0.49, 4.5, 0x272629)
  for (let i = 0; i < 4; i++) earls.box(1.86 + i * 1.92, 2.11, -4.27, 0.11, 4.22, 0.11, blackRail)
  for (const x of [525.8, 529.2]) {
    planter(g, x, 268.7, 1.1, 1.3, x)
    world.block(x, 268.7, 1.1, 1.3)
  }
}

const blackRail = 0x34312e

export function mall(g: Batch, world: World, glazing?: Batch) {
  const door = (n: number) => world.city.entrances.find((e) => e.number === n)!.p
  mallRoof(g, world)
  south(g, world, door(3), glazing)
  southAnchor(g)
  cityside(g, world, glazing)
  foodDistrict(g, world, glazing)
  north(g, world, door(7), glazing)
  link(g, world, door(1), glazing)
  walmart(g, world, glazing)
  simons(g, world, glazing)
  entranceEight(g, world, glazing)
  const nine = door(9),
    side = facade(g, ...nine, -2.36)
  side.box(0, 4.21, 2.39, 11.6, 8.42, 5.12, jade, glass)
  side.box(0, 8.69, 2.39, 12.36, 0.51, 6.07, chalk)
  doorway(g, nine, -2.36, 9)
}
