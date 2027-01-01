import { installTerrain, type RegionalGrid, type Relief } from './terrain.ts'

// See scripts/outer_terrain.py. Integrate the two signed differences as
// integer centimetres before converting each node to floating point metres.
export function decodeTerrain(bytes: ArrayBuffer) {
  const data = new DataView(bytes)
  if (bytes.byteLength < 16 || data.getUint32(0) !== 0x44544d31) throw new Error('Unknown terrain format')
  const x = data.getInt32(4, true),
    z = data.getInt32(8, true)
  const step = data.getUint16(12, true),
    size = data.getUint16(14, true)
  if (
    step !== 16 ||
    size !== 1729 ||
    x !== -12288 ||
    z !== -12288 ||
    data.byteLength !== 16 + 2 * size * size
  )
    throw new Error('Unexpected regional extent')
  const values = new Float32Array(size * size)
  const columns = new Int32Array(size)
  for (let k = 0; k < values.length;) {
    let h = 0
    for (let i = 0; i < size; i++, k++) {
      columns[i] += data.getInt16(16 + 2 * k, true)
      h += columns[i]
      if (h < -9000 || h > 15000) throw new Error('Unexpected regional elevation')
      values[k] = h / 100
    }
  }
  return { x, z, step, size, values }
}

export async function readBaseTerrain() {
  const connection = (globalThis.navigator as Navigator & { connection?: { saveData?: boolean } })?.connection
  if (typeof DecompressionStream !== 'undefined' && !connection?.saveData) {
    try {
      const download = await fetch('./districts/terrain16.bin')
      if (!download.ok || !download.body) throw new Error('Regional ground unavailable')
      const unpacked = download.body.pipeThrough(new DecompressionStream('gzip'))
      return decodeTerrain(await new Response(unpacked).arrayBuffer())
    } catch (error) {
      console.warn('Using lower resolution terrain', error)
    }
  }
  const fallback = await fetch('./districts/relief.json')
  if (!fallback.ok) throw new Error('Could not load regional terrain')
  return fallback.json() as Promise<Relief>
}

// Metres from Celebration Square. A district can span several one-kilometre
// street tiles. Its outer ground tiles also extend beyond the street view.
export const regionalTerrain = [
  { id: 'utm', x: -5824, z: -2912, side: 3328 },
  { id: 'rattray', x: -4160, z: -7904, side: 2912 },
  { id: 'lakeview', x: 832, z: -8320, side: 4160 },
  { id: 'clarkson', x: -8320, z: -7904, side: 4160 },
  { id: 'malton', x: 8320, z: 6656, side: 4576 },
  { id: 'erin', x: -8320, z: 416, side: 2912 },
  { id: 'pearson', x: 7488, z: 3328, side: 3328 },
  { id: 'port', x: -1248, z: -7072, side: 2080 },
  { id: 'meadowvale', x: -7904, z: 4992, side: 3328 },
  { id: 'streetsville', x: -5408, z: 2080, side: 2912 },
]
type Area = (typeof regionalTerrain)[number]
const pending = new Map<string, Promise<void>>()
const installed = new Set<string>()

type Source = (id: string) => Promise<Relief | RegionalGrid>
async function download(id: string): Promise<Relief> {
  const response = await fetch('./terrain/' + id + '.json')
  if (!response.ok) throw new Error('Could not load terrain for ' + id)
  return response.json()
}

function load(area: Area, source: Source) {
  const { id, x, z, side } = area
  const active = pending.get(id)
  if (active) return active
  const task = source(id)
    .then((data) => {
      const count = 'rows' in data ? data.rows.length : data.size
      if (data.x !== x || data.z !== z || (count - 1) * data.step !== side)
        throw new Error('Unexpected extent for ' + id)
      installTerrain(id, data)
      installed.add(id)
    })
    .finally(() => pending.delete(id))
  pending.set(id, task)
  return task
}

// Return the affected squares, so the renderer need only replace coarse
// ground within those squares once a download finishes. Concurrent requests
// for streets, photo cameras and distant terrain share one download.
export function prepareRelief(x: number, z: number, margin: number, source: Source = download) {
  const areas = regionalTerrain.filter(
    (a) =>
      !installed.has(a.id) &&
      x + margin > a.x &&
      z + margin > a.z &&
      x - margin < a.x + a.side &&
      z - margin < a.z + a.side,
  )
  if (areas.length) return Promise.all(areas.map((area) => load(area, source))).then(() => areas)
}
