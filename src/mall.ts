import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { planter, tree } from './props.ts'
import { facade, silver, jade, chalk, charcoal } from './architecture.ts'
import type { World, Point } from './world.ts'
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
  const front = facade(g, 231.2, 213.6, -0.014)
  front.box(0, 7.31, 0.18, 50.9, 14.62, 1.04, 0x464344, types.panel)
  lettering(g, front, 17, -1, 10.28, -0.47, 17.7, 1.84)
  for (let i = -5; i <= 5; i++) {
    if (i === 3) continue
    display(g, glazing, front, i * 4.4, 0.53, -1.19, 2.57, 5.67, false)
    front.box(i * 4.4, 6.24, -0.88, 2.81, 0.26, 0.89, 0x232326)
  }
  front.box(12.1, 4.21, -2.1, 9, 0.54, 4.63, 0x2a2a29)
  doors(front, 12.1, -0.78, 4)
  const p4 = facade(g, 204.7, 281.2, Math.PI / 2 - 0.015)
  p4.box(0, 2.26, 0.07, 10.44, 4.52, 0.67, 0x181719)
  p4.box(0, 4.51, -1, 11.4, 0.51, 3.13, 0x4a4c4b)
  for (let i = -4; i <= 4; i += 2) p4.box(i, 3.87, -1.85, 1.74, 0.19, 0.18, i % 4 ? 0xe8bd49 : charcoal)
  const east = facade(g, 369.2, 222.3, -0.021)
  east.box(0, 5.14, 0.08, 45.15, 10.28, 1.44, 0x899e9a, glass)
  for (const u of [-15, -3, 9, 20]) {
    east.box(u, 3.15, -0.78, 9.83, 6.3, 0.54, 0x313133, types.panel)
    east.box(u, 2.32, -1.18, 8.41, 4.64, 0.39, 0x7c8085, glass)
    east.box(u, 4.83, -1.76, 9.53, 0.21, 1.87, charcoal)
  }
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

function walmart(g: Batch, world: World) {
  const wall = (x: number, z: number, yaw: number, w: number) => {
    const f = facade(g, x, z, yaw)
    f.box(0, 8.77, 0.19, w, 7.77, 1.14, 0xd3d2cc, types.panel)
    f.box(0, 12.58, -0.33, w + 0.24, 0.76, 0.89, 0xf0eee1)
    f.box(0, 2.31, 0.12, w, 4.62, 0.46, 0x656566, types.panel)
    const n = Math.ceil(w / 8.34)
    for (let i = 0; i <= n; i++) {
      const u = (i / n - 0.5) * (w - 0.59)
      f.box(u, 6.47, -0.76, 0.72, 12.94, 1.17, 0xf2ece0)
    }
  }
  // Frontage facing P1. Deep-blue cladding, gold reveal and a covered arcade
  // over the entrance seen from underneath the Kariya Gate bridge.
  const first = g.positions.length
  wall(630.2, 313.35, -0.012, 111)
  const south = facade(g, 600.4, 313.1, -0.012)
  south.box(3, 9.23, -1.42, 56.68, 9.43, 0.7, 0x203a66, types.panel)
  south.box(3, 9.31, -1.71, 22.54, 9.28, 0.56, 0x285b9c, types.panel)
  south.box(3, 4.72, -1.99, 22.52, 0.57, 0.27, 0xe0ac37)
  south.sign(21, 3, 9.28, -2.11, 16.36, 3.21)
  south.box(3, 2.19, -0.57, 22.36, 4.38, 1.18, 0x52616c, glass)
  doors(south, 3, -1.34, 8)
  g.foundation(first, 611, 313)
  for (let i = -5; i <= 5; i++) {
    const [x, , z] = south.p(i * 3 + 3, 0, -4.15)
    g.cylinder(x, 0, z, 0.097, 0.98, 0xe4b627, 8)
    g.cylinder(x, 0.89, z, 0.112, 0.093, 0xf9eee3, 8)
  }
  const rear = g.positions.length
  wall(628, 406.81, Math.PI - 0.012, 113.36)
  const north = facade(g, 611, 411.4, Math.PI - 0.012)
  north.box(0, 7.47, 1.22, 26, 14.94, 3.1, 0x245994, types.panel)
  north.box(0, 2.54, -0.49, 21.3, 5.08, 1.85, 0x42616d, glass)
  north.sign(21, 0, 10.3, -0.46, 21, 3.3)
  north.box(0, 5.4, -2, 23.5, 0.69, 5.1, silver)
  north.box(0, 5.51, -4.57, 23.57, 0.49, 0.14, 0xfac23c)
  doors(north, 0, -1.55, 8)
  g.foundation(rear, 611, 411)
  for (const x of [600, 622]) {
    g.cylinder(x, 0, 415.23, 0.31, 5.17, stone, 10)
    world.block(x, 415.23, 0.58, 0.58, 5.17)
  }
}

function simons(g: Batch, world: World) {
  const f = facade(g, 444, 574.4, Math.PI + 0.009)
  f.box(0, 6.68, 0, 68.6, 13.36, 1.37, 0xe0dfdb, types.panel)
  for (let i = -33; i <= 33; i++) f.box(i, 6.6, -0.73, 0.14, 13.24, 0.41, 0xc1c4bf)
  f.box(0, 6.63, -1, 16.8, 13.26, 0.31, 0x234e49, types.panel)
  f.sign(20, 0, 9.46, -1.23, 14.8, 3.1)
  f.box(0, 2.61, -1.26, 15.5, 5.22, 0.43, 0x749293, glass)
  f.box(0, 4.73, -2.63, 16.32, 0.32, 3.66, 0x405855)
  doors(f, 0, -1.63, 6)
  for (const d of [-1, 1]) {
    f.box(d * 21.06, 2.97, -0.96, 6.66, 5.94, 0.22, 0x637f87, glass)
    f.box(d * 21.06, 0.36, -1.27, 6.98, 0.72, 0.58, 0xc7c7c1)
  }
  const east = facade(g, 478, 546, -Math.PI / 2 - 0.06)
  east.box(0, 6.73, 0.34, 52.43, 13.46, 1.59, 0xebe9e4, types.panel)
  for (let i = -25; i < 26; i++) east.box(i, 6.73, -0.56, 0.16, 13.46, 0.43, 0xd0cec8)
  east.sign(20, 11, 8.49, -0.88, 14.9, 3.04)
  for (const x of [428, 461]) {
    planter(g, x, 577.63, 2.5, 1, x)
    world.block(x, 577.63, 2.47, 1)
  }
}

export function mall(g: Batch, world: World, glazing?: Batch) {
  const door = (n: number) => world.city.entrances.find((e) => e.number === n)!.p
  mallRoof(g, world)
  south(g, world, door(3), glazing)
  southAnchor(g)
  cityside(g, world, glazing)
  foodDistrict(g, world, glazing)
  north(g, world, door(7), glazing)
  link(g, world, door(1), glazing)
  walmart(g, world)
  simons(g, world)
  const eight = door(8),
    f = facade(g, ...eight, -2.36)
  f.box(0, 8.64, 2.5, 11.6, 17.28, 6.01, jade, glass)
  f.box(0, 12.49, 2.5, 12, 1.08, 6.41, silver, types.panel)
  g.cylinder(479.3, 17.77, 500, 7.8, 0.54, silver, 32)
  wordmark(g, f, 0, 19.05, -2.51, 8.8)
  doorway(g, [eight[0] + 0.3, eight[1] + 0.3], -2.36, 8)
  const nine = door(9),
    side = facade(g, ...nine, -2.36)
  side.box(0, 4.21, 2.39, 11.6, 8.42, 5.12, jade, glass)
  side.box(0, 8.69, 2.39, 12.36, 0.51, 6.07, chalk)
  doorway(g, nine, -2.36, 9)
}
