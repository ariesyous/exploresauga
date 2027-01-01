import type { airport } from './airport.ts'
import type { City, Point, Road } from './world.ts'

export type Tile = Pick<City, 'buildings' | 'surfaces' | 'roads'>
export type Index = {
  tiles: string[]
  roads: Road[]
  surfaces?: City['surfaces']
  coast?: City['surfaces'][number]
  boundary: Point[]
  runways?: Parameters<typeof airport>[2]
}
export const tileKey = (x: number, z: number) => Math.floor(x / 1000) + '_' + Math.floor(z / 1000)
export const downtown = (x: number, z: number) => x >= -1020 && x <= 1380 && z >= -1100 && z <= 1300
export const withinCentre = (x: number, z: number) => x >= -820 && x <= 1180 && z >= -900 && z <= 1100
