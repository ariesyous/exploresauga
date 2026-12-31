import { closest, halfWidth, routeLength } from './kingfisher.ts'
import { type Batch, tint, types } from './geometry.ts'
import { riprap } from './port-waterfront.ts'
import { inRing, type Point, type City, type World, random } from './world.ts'
import wetlands from './tovey-wetlands.json' with { type: 'json' }

// Part of the restored land at the mouth of Applewood Creek extends
// beyond the administrative line. OSM way 1458838926 minus the municipal
// polygon, with a 3 m overlap to keep the path continuous along the line.
const headland: Point[] = [
  [4648.5, -6558.5],
  [4672.5, -6542.0],
  [4689.5, -6523.5],
  [4692.5, -6553.0],
  [4706.5, -6573.0],
  [4709.0, -6580.5],
  [4708.0, -6589.0],
  [4717.0, -6628.0],
  [4722.5, -6635.0],
  [4725.0, -6648.0],
  [4723.0, -6667.0],
  [4721.0, -6668.0],
  [4719.0, -6673.5],
  [4715.5, -6677.5],
  [4700.5, -6684.5],
  [4692.0, -6694.0],
  [4679.5, -6695.0],
  [4675.0, -6704.0],
  [4668.0, -6703.6],
  [4626.6, -6572.1],
  [4633.4, -6544.6],
]
export function onHeadland(x: number, z: number) {
  return x >= 4626 && x <= 4725 && z >= -6704 && z <= -6523 && inRing(x, z, headland)
}

// The restored creek mouth has two armoured banks. Keep the channel
// clear through the break in the shoreline, including below the truss.
export function sersonMouth(g: Batch) {
  riprap(
    g,
    [
      [3795, -7249],
      [3840, -7231],
      [3872, -7224],
      [3897, -7220.5],
      [3907.7, -7217.5],
      [3907.5, -7201.5],
      [3905.5, -7192],
      [3906.5, -7189],
      [3900.6, -7167],
    ],
    1.04,
    3,
    1.25,
    148608891,
  )
  riprap(
    g,
    [
      [3916.2, -7164.5],
      [3917, -7180],
      [3916.5, -7190.5],
      [3914, -7195.5],
      [3915.2, -7218.5],
      [3953, -7220],
      [3975.5, -7227.5],
      [4000, -7241],
    ],
    1.18,
    3,
    1.31,
    1524868000,
  )
}

export function toveyPonds(key: string) {
  if (!Object.hasOwn(wetlands, key)) return []
  return wetlands[key as keyof typeof wetlands].map(({ kind, id, p }) => ({ kind, id, p: p as Point[] }))
}
export function toveyReeds(g: Batch, lake: City['surfaces'][number]) {
  const rng = random(Math.abs(lake.id) + lake.p[0][0] * 2)
  let [x, z] = lake.p.at(-1)!
  // Small irregular clumps around natural contours. Never plant a line
  // across the straight clip edges where the pond crosses the tile border.
  for (const [a, b] of lake.p) {
    if (!(x === a && a % 1000 === 0) && !(z === b && b % 1000 === 0)) {
      const n = Math.ceil(Math.hypot(a - x, b - z) * 0.82)
      for (let i = 0; i < n; i++) {
        if (rng() < 0.19) continue
        const t = (i + rng()) / n,
          u = x + t * (a - x),
          v = z + t * (b - z)
        const q = closest(u, v)
        if (q.along > -1 && q.along < routeLength + 1 && Math.abs(q.across) < halfWidth(q.along) + 0.49)
          continue
        const h = 0.42 + rng() * 0.81
        for (let k = 0; k < 9; k++) {
          const d = k * 2.4,
            c = Math.cos(d),
            s = Math.sin(d)
          const X = u + 0.53 * c * rng(),
            Z = v + 0.53 * s * rng(),
            H = h * (0.56 + 0.66 * rng())
          const colour = tint(k % 3 ? 0x959445 : 0xac9156, 0.79 + 0.32 * rng())
          g.tri(
            [X - 0.078 * c, -0.1, Z + 0.078 * s],
            [X + 0.078 * c, -0.1, Z - 0.078 * s],
            [X + 0.27 * s, H, Z + 0.27 * c],
            colour,
          )
        }
      }
    }
    x = a
    z = b
  }
}

// CVC's restoration photographs show a low meadow with clusters of
// saplings and shrubs. Keep the open sightlines across the two marshes.
// These clumps represent planted habitat, not individual surveyed trees.
export function coastalMeadow(g: Batch, world: World, site: City['surfaces'][number]) {
  const minX = Math.min(...site.p.map((p) => p[0])),
    minZ = Math.min(...site.p.map((p) => p[1]))
  const maxX = Math.max(...site.p.map((p) => p[0])),
    maxZ = Math.max(...site.p.map((p) => p[1]))
  const rng = random(site.id + Math.round(minX + minZ))
  const colors = [0x647136, 0x869947, 0x718245, 0x99a342, 0x7f8330, 0xa5a04f]
  for (let x = minX; x < maxX; x += 5.4)
    for (let z = minZ; z < maxZ; z += 5.4) {
      const u = x + 5.4 * rng(),
        v = z + 5.4 * rng()
      if (
        !inRing(u, v, site.p) ||
        site.holes?.some((h) => inRing(u, v, h)) ||
        world.onRoad(u, v, 2.5) ||
        world.blocked(u, v, 0, 1.15)
      )
        continue
      const near = closest(u, v)
      if (near.along > -12 && near.along < routeLength + 6 && Math.abs(near.across) < 5.1) continue
      const bush = Math.sin(u * 0.077) + Math.cos(v * 0.14) + Math.cos((u + v) * 0.25)
      if (bush < -0.78) continue
      const tree = bush > 1.12 && rng() < 0.41
      const height = tree ? 1.75 + rng() * 2.58 : 0.46 + rng() * (bush > 0.6 ? 1.06 : 0.52)
      const half = tree ? height * 0.56 : 0.85 + rng() * 0.91
      const color = colors[Math.floor(rng() * (tree ? 3 : colors.length))]
      if (tree)
        g.quad(
          [u - 0.059, -0.2, v],
          [u + 0.059, -0.2, v],
          [u + 0.03, height * 0.56, v],
          [u - 0.03, height * 0.56, v],
          0x584736,
        )
      const angle = rng() * Math.PI
      for (const t of [angle, angle + Math.PI / 2]) {
        const dx = half * Math.cos(t),
          dz = half * Math.sin(t),
          y = tree ? height * 0.18 : -0.11
        g.quad(
          [u - dx, y, v - dz],
          [u + dx, y, v + dz],
          [u + dx, height, v + dz],
          [u - dx, height, v - dz],
          color,
          types.foliage,
        )
      }
    }
}
