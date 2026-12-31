import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { planter, tree } from './props.ts'
import { silver, chalk } from './architecture.ts'
import type { World, Point } from './world.ts'
import { simons, entranceEight } from './mall-simons.ts'
import { walmart } from './mall-walmart.ts'
import { luxuryFronts } from './mall-luxury.ts'
import { mallRoof } from './mall-roof.ts'
import { entranceThree } from './mall-atrium.ts'
import { link, entranceNine } from './mall-east.ts'
import { southAnchor } from './mall-bay.ts'
import { cityside, north, foodDistrict } from './mall-plazas.ts'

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

export function mall(g: Batch, world: World, glazing?: Batch) {
  const door = (n: number) => world.city.entrances.find((e) => e.number === n)!.p
  mallRoof(g, world)
  south(g, world, door(3), glazing)
  southAnchor(g, world, glazing)
  cityside(g, world, glazing)
  foodDistrict(g, world, glazing)
  north(g, world, door(7), glazing)
  link(g, world, door(1), glazing)
  walmart(g, world, glazing)
  simons(g, world, glazing)
  entranceEight(g, world, glazing)
  entranceNine(g, world, door(9), glazing)
}
