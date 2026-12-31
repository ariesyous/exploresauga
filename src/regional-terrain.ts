import { installTerrain, type Relief } from './terrain.ts'

// Metres from Celebration Square. A district can span several one-kilometre
// street tiles. Its outer ground tiles also extend beyond the street view.
export const regionalTerrain = [{ id: 'port', x: -1248, z: -7072, side: 2080 }]
type Area = (typeof regionalTerrain)[number]
const pending = new Map<string, Promise<void>>()
const installed = new Set<string>()

function load(area: Area) {
  const { id, x, z, side } = area
  const active = pending.get(id)
  if (active) return active
  const task = fetch('./terrain/' + id + '.json')
    .then(async (response) => {
      if (!response.ok) throw new Error('Could not load terrain for ' + id)
      const data = (await response.json()) as Relief
      if (data.x !== x || data.z !== z || (data.rows.length - 1) * data.step !== side)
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
export function prepareRelief(x: number, z: number, margin: number) {
  const areas = regionalTerrain.filter(
    (a) =>
      !installed.has(a.id) &&
      x + margin > a.x &&
      z + margin > a.z &&
      x - margin < a.x + a.side &&
      z - margin < a.z + a.side,
  )
  if (areas.length) return Promise.all(areas.map(load)).then(() => areas)
}
