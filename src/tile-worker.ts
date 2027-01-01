import { buffers, buildGround, buildTile } from './tile-build.ts'
import { adoptTerrain, installTerrain, unpack, type Relief, type TerrainState } from './terrain.ts'
import type { Index, Tile } from './tiles.ts'
import type { City } from './world.ts'

export type Job =
  | { id: number; kind: 'start'; city: City; index: Index; terrain: TerrainState; base: string }
  | { id: number; kind: 'tile'; key: string }
  | { id: number; kind: 'ground'; x: number; z: number }
  | { id: number; kind: 'relief'; name: string }

let central: { city: City }, index: Index, base: string

async function read<T>(path: string) {
  const response = await fetch(new URL(path, base))
  if (!response.ok) throw new Error('Could not load ' + path)
  return response.json() as Promise<T>
}

async function run(job: Job): Promise<[unknown, ArrayBuffer[]]> {
  switch (job.kind) {
    case 'start':
      central = { city: job.city }
      index = job.index
      base = job.base
      adoptTerrain(job.terrain)
      return [undefined, []]
    case 'tile': {
      const tile = buildTile(job.key, await read<Tile>('districts/' + job.key + '.json'), index, central)
      return [tile, buffers(tile.parts)]
    }
    case 'ground': {
      const part = buildGround(job.x, job.z)
      return [part, buffers([part])]
    }
    case 'relief': {
      const { rows, ...grid } = await read<Relief>('terrain/' + job.name + '.json')
      const values = unpack({ ...grid, rows })
      installTerrain(job.name, { ...grid, size: rows.length, values })
      const copy = values.slice()
      return [{ ...grid, size: rows.length, values: copy }, [copy.buffer as ArrayBuffer]]
    }
  }
}

const scope = self as unknown as {
  onmessage: (e: MessageEvent<Job>) => void
  postMessage(message: unknown, transfer: Transferable[]): void
}
scope.onmessage = async ({ data }) => {
  try {
    const [value, transfer] = await run(data)
    scope.postMessage({ id: data.id, value }, transfer)
  } catch (error) {
    scope.postMessage({ id: data.id, error: String(error) }, [])
  }
}
