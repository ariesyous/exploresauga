import { facade } from './architecture.ts'
import { Batch, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Building, Obstacle, Point, World } from './world.ts'

// OSM building:min_level. The Terminal 1 station outline is duplicated by two
// building:part footprints with different clearances. Viscount's pedestrian
// link is tagged as one storey starting two levels above the carriageways.
const station = 200092628,
  lobby = 1586113544,
  platform = 1586113545,
  terminalThree = 1586126582,
  viscount = 96773160,
  link = 999943185
export const elevatedIDs = new Set([station, lobby, platform, terminalThree, viscount, link])

// Approximate supports fitted between the mapped carriageways. The last
// three platform piers sit beneath the elevated Pearson Subdivision track.
const piers: Record<number, Point[]> = {
  [terminalThree]: [
    [9445.5, 5757.5],
    [9443, 5780.5],
    [9440.5, 5802.5],
  ],
  [viscount]: [
    [9948, 5813],
    [9965, 5803],
    [9980, 5794],
    [9997, 5784],
  ],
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

// Platform, train and roof datums from the exposed guideways and station
// roofs on the NRCan DSM. A Link shuttle and the UP Express occupy different
// sides of Terminal 1's island platform.
const levels: Record<number, [number, number, number]> = {
  [lobby]: [179.85, 186.75, 196.2],
  [station]: [183.15, 186.75, 194.6],
  [platform]: [183.15, 186.75, 194.6],
  [terminalThree]: [186.57, 188.35, 195.3],
  [viscount]: [177.6, 179.2, 187.0],
  [link]: [175.6, 176.24, 180.5],
}

function span(g: Batch, world: World, b: Building, base: number, train: number, roof: number) {
  const first = g.positions.length
  const slab = train + 0.58
  const low = b.id === link || b.id === lobby
  g.polygon(b, base, 0x8d9291)
  g.polygon(b, slab, 0xc4c7c5, low ? types.curtain : types.panel, base, 0xb6baba)
  g.polygon(b, roof - 0.51, 0xa4b6c1, types.curtain, slab)
  g.polygon(b, roof, 0xe2e4e4, types.panel, roof - 0.52, 0xadb9be)
  for (let i = 0; i < b.p.length; i++) {
    const [x, z] = b.p[i],
      [a, c] = b.p[(i + 1) % b.p.length]
    const length = Math.hypot(x - a, z - c)
    if (length < 9) continue
    const front = facade(g, (x + a) * 0.5, (z + c) * 0.5, Math.atan2(z - c, a - x))
    const bays = Math.ceil(length / 5.5)
    const h = roof - slab
    for (let j = 0; j < bays; j++)
      front.box((j / bays - 0.5) * length, slab + h / 2, 0, 0.19, h, 0.34, 0xd6dcdc)
    front.box(0, roof - 0.47, 0, length + 0.15, 0.22, 0.58, 0xe0e4e3)
    front.box(0, slab + 0.49, 0, length, 0.21, 0.41, 0x4e929d)
    if (!low && length > 30) {
      front.box(0, roof - 1.46, 0, length, 0.065, 0.52, 0xf1ead4, types.glow)
      front.box(0, slab - 0.21, 0, length, 0.26, 0.54, 0x525f62)
    }
  }
  for (const [x, z] of piers[b.id] ?? []) {
    if ((b.id === terminalThree || b.id === viscount) && world.onRoad(x, z, 1.5)) continue
    g.cylinder(x, -0.24, z, 0.48, base + 0.27, 0xbfc2be, 10)
    g.cylinder(x, base - 1.2, z, 0.5, 1.21, 0xa6aba6, 10, 1.3)
    world.block(x, z, 0.94, 0.94, base + elevation(0, 0) - elevation(x, z))
  }
  g.foundation(first, 0, 0)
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
    const [base, train, roof] = levels[b.id]
    const [x, z] = b.p.reduce(([x, z], [u, v]) => [x + u, z + v], [0, 0])
    const datum = 150 + elevation(x / b.p.length, z / b.p.length)
    spans.set(b, { ...b, minHeight: Math.max(2, base - datum), height: Math.max(3, roof - datum) })
    if (features) {
      const reference = 150 + elevation(0, 0)
      span(features, world, b, base - reference, train - reference, roof - reference)
    }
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
