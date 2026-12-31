import { facade, charcoal, silver } from './architecture.ts'
import { type Batch, types } from './geometry.ts'
import type { City, Obstacle, Point } from './world.ts'

// Local setbacks where surveyed road centrelines and OSM building corners
// leave less than a metre. Preserve the road alignments and adjoining walls.
const setbacks = new Map<number, Point[]>([
  // Tenth Line West, opposite the houses on the north side of the lane.
  [
    1427582965,
    [
      [-7536.75, 6508],
      [-7548, 6498],
      [-7557.5, 6508.75],
      [-7546.25, 6518.75],
    ],
  ],
  // 1400 Bristol Road West, clipped return at the end of the terrace.
  [
    35116573,
    [
      [-2913.5, 3135.5],
      [-2914.5, 3127.5],
      [-2920, 3124.25],
      [-2970.5, 3131],
      [-2969, 3143],
    ],
  ],
  // 800 Bancroft Drive, drive-through window wall.
  [
    33843408,
    [
      [-773, 5665],
      [-774, 5651.5],
      [-793.5, 5652],
      [-793, 5665.5],
    ],
  ],
  // Bank wall under the attached cash machine canopy.
  [
    49228771,
    [
      [817.5, -1666],
      [817.5, -1669.5],
      [822.5, -1669.75],
      [822, -1676],
      [821, -1690.5],
      [797.5, -1689],
      [798.5, -1665],
    ],
  ],
])

// OSM way 1273788972 is explicitly covered. Its parent building is one
// storey. Allow 2.7 m below the 3 m roof where no clearance is tagged.
function bank(g: Batch): Obstacle[] {
  const first = g.positions.length,
    red = 0xbd2432
  const canopy = {
    p: [
      [822.5, -1669.75],
      [828.5, -1670],
      [828, -1676.5],
      [822, -1676],
    ] as Point[],
    height: 3,
    minHeight: 2.7,
  }
  g.polygon(canopy, 3, red, types.plain, 2.7, 0x8a8985)
  g.polygon(canopy, 2.7, 0xdfddd2)
  const { box, p } = facade(g, 822.25, -1672.875, Math.atan2(0.5, 6.25))
  const obstacles: Obstacle[] = [canopy]
  for (const v of [-2.5, 2.5]) {
    box(5.5, 1.35, v, 0.28, 2.7, 0.28, silver)
    box(5.5, 0.27, v, 0.48, 0.54, 0.48, charcoal)
    const [x, , z] = p(5.5, 0, v)
    obstacles.push({
      height: 2.7,
      p: [
        [x - 0.24, z - 0.24],
        [x + 0.24, z - 0.24],
        [x + 0.24, z + 0.24],
        [x - 0.24, z + 0.24],
      ],
    })
  }
  box(0.1, 1.14, 0, 0.39, 2.28, 1.56, red)
  box(0.33, 1.07, 0, 0.14, 1.09, 1.09, charcoal)
  box(0.41, 1.31, 0, 0.03, 0.39, 0.57, 0x71bbbd, types.glow)
  box(0.43, 0.97, 0, 0.18, 0.08, 0.74, silver)
  box(2.55, 2.69, 0, 0.51, 0.02, 2.45, 0xf5f2da, types.glow)
  g.foundation(first, 822.25, -1672.875)
  return obstacles
}

export function driveways(city: City, features: Batch): Obstacle[] {
  let obstacles: Obstacle[] = []
  for (let i = 0; i < city.buildings.length; i++) {
    const b = city.buildings[i],
      p = setbacks.get(b.id)
    if (!p) continue
    city.buildings[i] = { ...b, p }
    if (b.id === 49228771) obstacles = bank(features)
  }
  return obstacles
}
