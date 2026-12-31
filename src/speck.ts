import type { Batch } from './geometry.ts'
import type { World } from './world.ts'
import type { Group } from './speck-design.ts'
import { cityCentreOne } from './speck-city.ts'
import { cityCentre33 } from './speck-thirty-three.ts'
import { executiveCentre } from './speck-mec.ts'
import { executivePlaza } from './speck-plaza.ts'
import { speckRail } from './speck-rail.ts'

export const speckBuildings = new Set([31786649, 31786650, 31786651, 31786652, 31786653, 33299161])

export function speck(world: World, group: Group, glazing?: Batch) {
  executiveCentre(group, world, glazing)
  executivePlaza(group, world)
  cityCentreOne(group, world, glazing)
  cityCentre33(group, world, glazing)
  speckRail(group, world, glazing)
}
