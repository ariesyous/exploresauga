import type { Batch } from './geometry.ts'
import type { World } from './world.ts'
import { hall } from './civic-hall.ts'
import { library } from './civic-library.ts'
import { celebration, pool } from './civic-square.ts'
import { precinct } from './civic-garden.ts'

export { arts } from './civic-arts.ts'

// These OSM rings continue to supply the map and shadow footprints. Their
// walkable arcades, entrances and independent roof levels use site geometry.
export const civicBuildings = new Set([
  20666451, 37185131, 51733156, 51733157, 76584389, 76584402, 92045505, 142306241,
])

export function square(g: Batch, world: World, glazing?: Batch) {
  hall(g, world, glazing)
  library(g, world, glazing)
  celebration(g, world, glazing)
  pool(g, world)
  precinct(g, world)
}
