import { facade } from './architecture.ts'
import type { Batch } from './geometry.ts'
import type { Point, World } from './world.ts'

export type Site = { g: Batch; world: World; glass?: Batch }
export type Face = ReturnType<typeof facade>
export const both = [-1, 1],
  pi = Math.PI,
  turn = pi / 2

// Keep opaque and transparent geometry on the same foundation. The mall
// has grade entrances on two different levels, over 5 metres apart.
export function level({ g, glass }: Site, x: number, z: number, build: () => void) {
  const first = g.positions.length,
    second = glass?.positions.length ?? 0
  build()
  g.foundation(first, x, z)
  glass?.foundation(second, x, z)
}
export function inset(g: Batch, f: Face, u: number, v: number, yaw: number) {
  const [x, , z] = f.p(u, 0, v)
  return facade(g, x, z, yaw)
}
export function footprint(f: Face, u: number, v: number, w: number, d: number): Point[] {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([s, t]) => {
    const [x, , z] = f.p(u + (s * w) / 2, 0, v + (t * d) / 2)
    return [x, z]
  })
}
export function block(
  { world }: Site,
  f: Face,
  u: number,
  v: number,
  w: number,
  d: number,
  height: number,
  minHeight = 0,
) {
  world.obstacle({ p: footprint(f, u, v, w, d), height, minHeight })
}
