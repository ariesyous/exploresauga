import type { Point } from './world.ts'

// Shared by the geometry builders and World. No dependency on the scene
// or bridge registry, which also use the procedural architecture helpers.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}

export function inRing(x: number, z: number, ps: Point[]) {
  let inside = false
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const [ax, az] = ps[i],
      [bx, bz] = ps[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
  }
  return inside
}
