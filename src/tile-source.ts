import { terrainState, type RegionalGrid, type Relief } from './terrain.ts'
import type { BuiltTile, Part } from './tile-build.ts'
import type { Job } from './tile-worker.ts'
import type { Index, Tile } from './tiles.ts'
import type { City } from './world.ts'

export interface TileSource {
  tile(key: string): Promise<BuiltTile>
  ground(x: number, z: number): Promise<Part>
  relief(name: string): Promise<Relief | RegionalGrid>
}
type Request<T = Job> = T extends Job ? Omit<T, 'id'> : never

// Model whole neighbourhoods on another thread. The worker carries the code
// for every landmark outside City Centre, and nobody downloads it until they
// approach the first tile.
class WorkerSource implements TileSource {
  private worker: Worker
  private waiting = new Map<number, { resolve: (v: never) => void; reject: (e: Error) => void }>()
  private next = 0
  private ready: Promise<void>
  constructor(city: City, index: Index, stopped: () => void) {
    this.worker = new Worker(new URL('./tile-worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = ({ data }) => {
      const task = this.waiting.get(data.id)
      this.waiting.delete(data.id)
      if (data.error) task?.reject(new Error(data.error))
      else task?.resolve(data.value as never)
    }
    this.worker.onerror = (e) => {
      e.preventDefault()
      const error = new Error(e.message || 'The tile worker stopped')
      for (const task of this.waiting.values()) task.reject(error)
      this.waiting.clear()
      stopped()
    }
    this.ready = this.ask({
      kind: 'start',
      city,
      index,
      terrain: terrainState(),
      base: document.baseURI,
    })
  }
  started() {
    return this.ready
  }
  stop() {
    this.worker.terminate()
  }
  private ask<T>(job: Request) {
    return new Promise<T>((resolve, reject) => {
      const id = ++this.next
      this.waiting.set(id, { resolve: resolve as (v: never) => void, reject })
      this.worker.postMessage({ ...job, id })
    })
  }
  tile(key: string) {
    return this.ask<BuiltTile>({ kind: 'tile', key })
  }
  ground(x: number, z: number) {
    return this.ask<Part>({ kind: 'ground', x, z })
  }
  relief(name: string) {
    return this.ask<RegionalGrid>({ kind: 'relief', name })
  }
}

async function read<T>(path: string) {
  const response = await fetch(path)
  if (!response.ok) throw new Error('Could not load ' + path)
  return response.json() as Promise<T>
}

// Browsers that block module workers build on the page instead.
async function pageSource(city: City, index: Index): Promise<TileSource> {
  const { buildGround, buildTile } = await import('./tile-build.ts')
  return {
    tile: async (key) => buildTile(key, await read<Tile>('./districts/' + key + '.json'), index, { city }),
    ground: async (x, z) => buildGround(x, z),
    relief: (name) => read<Relief>('./terrain/' + name + '.json'),
  }
}

export async function openTiles(city: City, index: Index, stopped: () => void): Promise<TileSource> {
  let source: WorkerSource | undefined
  let running = false
  try {
    source = new WorkerSource(city, index, () => running && stopped())
    await source.started()
    running = true
    return source
  } catch (error) {
    console.warn('Building tiles on the page', error)
    source?.stop()
    return pageSource(city, index)
  }
}
