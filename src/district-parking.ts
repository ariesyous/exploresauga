import { type Batch } from './geometry.ts'
import { neighbourhoods } from './neighbourhoods.ts'
import { parked } from './parking.ts'
import { inRing, random, type Obstacle, type Point, type World } from './world.ts'

type Stall = { x: number; z: number; u: number; v: number; seed: number; distance: number }
// The tile's base colliders never change. Cache only the geometric fit of each
// bay against its aisle and lot. Both levels expire when the tile is unloaded.
const checked = new WeakMap<World, WeakMap<Point, Int8Array>>()
const signs = [-1, 1]
const clear = neighbourhoods.flatMap((site) =>
  [0, 5, 10].map((d): Point => [site.x + d * Math.sin(site.yaw), site.z + d * Math.cos(site.yaw)]),
)

// The rows, occupancy, heading and paint colour depend on the surveyed aisle, not
// the moving camera. The stream owns this draw call and its short-lived colliders.
export function districtParking(g: Batch, world: World, x: number, z: number, radius: number): Obstacle[] {
  const range = radius + 10
  const lots = world.city.surfaces
    // Bradley's lawn is an overflow area. Keep the historic grounds clear.
    .filter((s) => s.kind === 'parking' && s.id !== 270605415)
    .map((s) => {
      let left = Infinity,
        right = -Infinity,
        bottom = Infinity,
        top = -Infinity
      for (const [a, b] of s.p) {
        left = Math.min(left, a)
        right = Math.max(right, a)
        bottom = Math.min(bottom, b)
        top = Math.max(top, b)
      }
      return { s, left, right, bottom, top }
    })
    .filter((l) => l.left < x + range && l.right > x - range && l.bottom < z + range && l.top > z - range)
  if (!lots.length) return []
  let segments = checked.get(world)
  if (!segments) checked.set(world, (segments = new WeakMap()))
  const cars: Stall[] = []
  const rows = new Map<number, Stall[]>()
  const visitors = clear.filter(([a, b]) => Math.abs(a - x) < range && Math.abs(b - z) < range)
  function fits(a: number, b: number, u: number, v: number) {
    const lot = lots.find(
      ({ s, left, right, bottom, top }) =>
        a > left && a < right && b > bottom && b < top && inRing(a, b, s.p),
    )
    if (!lot || world.onRoad(a, b, 2.48) || world.blocked(a, b, 0, 2.43)) return false
    const { s } = lot
    // Exclude curb islands, crossings and cut-outs at the tile boundaries.
    for (const i of signs)
      for (const j of signs) {
        const p = a + u * i * 1.26 + v * j * 2.48,
          q = b + v * i * 1.26 - u * j * 2.48
        if (!inRing(p, q, s.p) || s.holes?.some((h) => inRing(p, q, h))) return false
      }
    return !s.holes?.some((h) => inRing(a, b, h))
  }
  function stall(a: number, b: number, u: number, v: number, mask: Int8Array, index: number) {
    const distance = (a - x) ** 2 + (b - z) ** 2
    if (distance > radius * radius || visitors.some(([p, q]) => (a - p) ** 2 + (b - q) ** 2 < 30)) return
    if (!mask[index]) mask[index] = fits(a, b, u, v) ? 1 : -1
    if (mask[index] < 0) return
    const col = Math.floor(a / 6),
      row = Math.floor(b / 6)
    for (let i = col - 1; i <= col + 1; i++)
      for (let j = row - 1; j <= row + 1; j++) {
        const neighbours = rows.get(i * 10000 + j)
        if (!neighbours) continue
        for (const p of neighbours) {
          const du = a - p.x,
            dv = b - p.z
          const parallel = Math.abs(u * p.u + v * p.v),
            across = Math.abs(u * p.v - v * p.u)
          if (
            Math.abs(du * u + dv * v) < 1.26 * (1 + parallel) + 2.36 * across &&
            Math.abs(du * v - dv * u) < 2.36 * (1 + parallel) + 1.26 * across
          )
            return
        }
      }
    const key = col * 10000 + row
    const seed = Math.imul(Math.round(a * 16), 73856093) ^ Math.imul(Math.round(b * 16), 19349663)
    const place = { x: a, z: b, u, v, distance, seed }
    if (!rows.has(key)) rows.set(key, [])
    rows.get(key)!.push(place)
    const yaw = Math.atan2(v, -u)
    g.ground(a - u * 1.39, b - v * 1.39, 0.099, 4.96, 0.015, 0xe4e0ce, 0, yaw)
    if (random(seed)() < 0.46) cars.push(place)
  }
  for (const road of world.city.roads) {
    if (road.kind !== 'service' || road.width > 8) continue
    for (let i = 1; i < road.p.length; i++) {
      const [a, b] = road.p[i - 1],
        [c, d] = road.p[i]
      if (
        Math.min(a, c) > x + range ||
        Math.max(a, c) < x - range ||
        Math.min(b, d) > z + range ||
        Math.max(b, d) < z - range
      )
        continue
      const length = Math.hypot(c - a, d - b)
      if (length < 10) continue
      let mask = segments.get(road.p[i - 1])
      if (!mask) segments.set(road.p[i - 1], (mask = new Int8Array(2 * Math.ceil(length / 2.78))))
      let index = 0
      for (const sign of signs) {
        const u = ((c - a) / length) * sign,
          v = ((d - b) / length) * sign,
          depth = road.width / 2 + 2.88
        for (let j = 2.76; j < length - 2.4; j += 2.78)
          stall(a + u * sign * j + v * depth, b + v * sign * j - u * depth, u, v, mask, index++)
      }
    }
  }
  return cars
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 120)
    .map(({ x, z, u, v, seed }) => {
      const rng = random(seed ^ 0x68bc21eb)
      parked(g, x, z, 0.012, Math.atan2(v, -u) + (rng() > 0.74 ? Math.PI : 0) + (rng() - 0.5) * 0.037, rng)
      return {
        height: 1.72,
        p: [
          [-0.93, -2.16],
          [0.93, -2.16],
          [0.93, 2.16],
          [-0.93, 2.16],
        ].map(([a, b]): Point => [x + a * u + b * v, z + a * v - b * u]),
      }
    })
}
