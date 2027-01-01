import { modelTile, type Index, type Tile } from './district.ts'
import { coarseFirst, partition, Batch, type Solid } from './geometry.ts'
import { baseMesh, drape } from './terrain.ts'
import type { City, Obstacle, Road, World } from './world.ts'

export type Part = Solid & { name: string; shadow: boolean; glass?: boolean }
// Everything a page needs to draw a tile, walk through it and map it. The
// spatial indexes refer to the same objects as the lists, which survives a
// structured clone as long as they travel in one message.
export type BuiltTile = {
  parts: Part[]
  raw: Tile
  city: Tile
  grid: Map<number, Obstacle[]>
  tarmac: Map<number, Road[]>
  streets: Map<number, Road[]>
}

const cells = 4

export function buildTile(key: string, raw: Tile, index: Index, central: { city: City }): BuiltTile {
  const [ix, iz] = key.split('_').map(Number)
  const { world, land, blocks, streets, features, glazing, decks } = modelTile(
    key,
    raw,
    index,
    central as World,
  )
  const parts: Part[] = []
  const split = (g: Batch) => partition(g, ix * 1000, iz * 1000, 1000, cells)
  for (const [g, name, shadow] of [
    [land, 'parks and water', false],
    [streets, 'streets', false],
    [blocks, 'district buildings', true],
    [features, 'destination', true],
  ] as const) {
    if (!g.indices.length) continue
    for (const solid of split(drape(g)))
      parts.push({ ...(shadow ? coarseFirst(solid) : solid), name, shadow })
  }
  if (glazing.indices.length)
    for (const solid of split(drape(glazing)))
      parts.push({ ...solid, name: 'Station glazing', shadow: false, glass: true })
  for (const { bridge, batch } of decks) {
    // A cross-tile profile can carry a road without owning a second
    // deck, and some platform decks are used for collision only.
    if (!batch.indices.length) continue
    const solid = drape(batch, 0, (x, z) => bridge.surface(x, z)).take()
    parts.push({ ...solid, name: bridge.name + ' bridge', shadow: false })
  }
  const { buildings, roads, surfaces } = world.city
  return {
    parts,
    raw,
    city: { buildings, roads, surfaces },
    grid: world.grid,
    tarmac: world.tarmac,
    streets: world.streets,
  }
}

export function buildGround(x: number, z: number): Part {
  const g = new Batch()
  baseMesh(g, x, z)
  // Flat ground needs no clipping. Lift each vertex onto the terrain.
  const solid = drape(g, g.indices.length).take()
  return { ...solid, name: 'parks and water', shadow: false }
}

export const buffers = (parts: Part[]) =>
  parts.flatMap((p) => [p.positions, p.above, p.colors, p.uv, p.indices].map((a) => a.buffer as ArrayBuffer))
