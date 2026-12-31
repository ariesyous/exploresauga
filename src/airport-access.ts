import { Batch, types } from './geometry.ts'
import type { Building, Obstacle, Point, World } from './world.ts'

// OSM building:min_level. The Terminal 1 station outline is duplicated by two
// building:part footprints with different clearances. Viscount's pedestrian
// link is tagged as one storey starting two levels above the carriageways.
const station = 200092628,
  lobby = 1586113544,
  platform = 1586113545,
  link = 999943185
export const elevatedIDs = new Set([station, lobby, platform, link])

// Approximate supports fitted between the mapped carriageways. The last
// three platform piers sit beneath the elevated Pearson Subdivision track.
const piers: Record<number, Point[]> = {
  [link]: [
    [10015.8, 5796.7],
    [10054.3, 5815.1],
  ],
  [lobby]: [
    [9504, 5046],
    [9519, 5046],
    [9505, 5060],
    [9520, 5060],
  ],
  [platform]: [
    [9508, 5079],
    [9520, 5079],
    [9509.5, 5100],
    [9521.5, 5100],
    [9511, 5121],
    [9523, 5121],
    [9525.9, 5160],
    [9528.9, 5192],
    [9531.7, 5225],
  ],
}

function span(g: Batch, world: World, b: Building, floor: number, roof: number) {
  const first = g.positions.length
  g.polygon(b, floor, 0x889294)
  g.polygon(b, floor + 0.56, 0xc3c4bf, types.concrete, floor)
  g.polygon(b, roof - 0.45, 0x64828e, types.curtain, floor + 0.56)
  g.polygon(b, roof, 0xe6e7e3, types.panel, roof - 0.45, 0x9ca9ae)
  for (const [x, z] of piers[b.id] ?? []) {
    g.cylinder(x, -0.9, z, 0.48, floor + 0.93, 0xbfc2be, 10, 0.48, types.concrete)
    g.cylinder(x, floor - 1.2, z, 0.5, 1.21, 0xa6aba6, 10, 1.3)
    world.block(x, z, 0.94, 0.94, floor)
  }
  const [x, z] = b.p.reduce(([x, z], [u, v]) => [x + u, z + v], [0, 0])
  g.foundation(first, x / b.p.length, z / b.p.length)
}

export function airportAccess(world: World, features?: Batch) {
  const selected = world.city.buildings.filter((b) => elevatedIDs.has(b.id))
  if (!selected.length) return
  const detailed = selected.some((b) => b.id === lobby) && selected.some((b) => b.id === platform)

  // Replace just these exact footprints in the collision index. Other obstacles
  // remain intact even where the rental exits cross the station perimeter.
  const spans = new Map<Obstacle, Obstacle | undefined>()
  for (const b of selected) {
    if (detailed && b.id === station) {
      spans.set(b, undefined)
      continue
    }
    const floor = b.id === link ? 6 : b.id === platform ? 18 : 15
    const height = b.id === link ? floor + 3.4 : Math.max(floor + 3.4, b.height)
    spans.set(b, { ...b, minHeight: floor, height })
    if (features) span(features, world, b, floor, height)
  }
  for (const obstacles of world.grid.values()) {
    for (let i = obstacles.length - 1; i >= 0; i--) {
      if (!spans.has(obstacles[i])) continue
      const raised = spans.get(obstacles[i])
      if (raised) obstacles[i] = raised
      else obstacles.splice(i, 1)
    }
  }
  if (features) world.city.buildings = world.city.buildings.filter((b) => !elevatedIDs.has(b.id))
}
