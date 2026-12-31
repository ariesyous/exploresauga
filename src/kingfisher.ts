// Jim Tovey Lakeview Conservation Area. OSM splits Kingfisher Way at
// x = 4000. Use a single chain of distances for the planks and the walk
// surface so the join between the two one-kilometre files has no step.
import type { Bridge } from './bridges.ts'
import { type Batch, type V, types, tint } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, Road } from './world.ts'

export const kingfisherRoute: Point[] = [
  [3957, -7176.5],
  [3968.5, -7147.5],
  [4000, -7122],
  [4026.5, -7101],
  [4033.5, -7082],
  [4029, -7057.5],
]
const sections = kingfisherRoute.slice(1).map(([a, b], i) => {
  const [x, z] = kingfisherRoute[i]
  const d = Math.hypot(a - x, b - z)
  return { x, z, d, dx: (a - x) / d, dz: (b - z) / d, offset: 0 }
})
let length = 0
for (const s of sections) {
  s.offset = length
  length += s.d
}
const weights = kingfisherRoute.map((p, i) => {
  const a = sections[Math.max(0, i - 1)],
    b = sections[Math.min(i, sections.length - 1)]
  const scale = 1 / (1 + a.dx * b.dx + a.dz * b.dz)
  return [(a.dz + b.dz) * scale, -(a.dx + b.dx) * scale]
})
function edge(u: number, t: number): Point {
  let i = 0
  while (i < sections.length - 1 && t > sections[i + 1].offset) i++
  const a = sections[i],
    f = (t - a.offset) / a.d
  const [x, z] = weights[i],
    [dx, dz] = weights[i + 1]
  return [
    a.x + a.dx * (t - a.offset) + u * (x + (dx - x) * f),
    a.z + a.dz * (t - a.offset) + u * (z + (dz - z) * f),
  ]
}
export function closest(x: number, z: number) {
  let error = Infinity,
    along = 0,
    across = 0
  for (const s of sections) {
    const u = x - s.x,
      v = z - s.z
    const t = Math.min(s.d, Math.max(0, u * s.dx + v * s.dz))
    const distance = (u - s.dx * t) ** 2 + (v - s.dz * t) ** 2
    if (distance < error) {
      error = distance
      along = s.offset + t
      across = Math.sign(u * s.dz - v * s.dx || 1) * Math.sqrt(distance)
    }
  }
  const begin = sections[0],
    last = sections.at(-1)!
  if (along === 0 || along === length) {
    const s = along === 0 ? begin : last
    const u = x - s.x,
      v = z - s.z
    along = s.offset + u * s.dx + v * s.dz
    across = u * s.dz - v * s.dx
  }
  return { along, across }
}
export const halfWidth = (t: number) => 1.58 + 1.39 * Math.max(0, Math.min(1, (t - length + 9) / 2.7))
export function kingfisher(Span: typeof Bridge): Bridge {
  class Boardwalk extends Span {
    along(x: number, z: number) {
      return closest(x, z).along - length / 2
    }
    across(x: number, z: number) {
      return closest(x, z).across
    }
    local(u: number, t: number): Point {
      return edge(u, t + length / 2)
    }
    contains(x: number, z: number) {
      if (x < 3949 || x > 4039 || z < -7186 || z > -7051) return false
      const p = closest(x, z)
      return p.along > -4.76 && p.along < length + 0.14 && Math.abs(p.across) < halfWidth(p.along)
    }
    surface(x: number, z: number) {
      const s = closest(x, z).along
      const approach = Math.max(0, Math.min(1, (s + 2.85) / 6.1))
      const floor = this.level + 0.145 * Math.min(1, Math.max(0, (s - 20) / 58))
      if (approach === 1) return floor
      const h = elevation(x, z)
      return h + (floor - h) * approach * approach * (3 - 2 * approach)
    }
    obstructed(x: number, z: number, r: number) {
      const p = closest(x, z)
      return Math.abs(p.across) + r > halfWidth(p.along) - 0.17 || p.along + r > length - 0.21
    }
    carries(_r: Road) {
      return false
    }
    buildDeck(g: Batch) {
      const cedar = 0xc18f5a,
        dark = 0x724428,
        ink = 0x473425
      const point = (t: number, u: number, y: number): V => {
        const [x, z] = edge(u, t)
        return [x, y, z]
      }
      let seed = 1458838926
      const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      for (const { d, offset } of sections) {
        const count = Math.ceil(d / 0.19)
        for (let i = 0; i < count; i++) {
          const t = offset + (i * d) / count,
            end = t + d / count
          const left = halfWidth(t),
            right = halfWidth(end)
          g.quad(
            point(t, -left, 0.024),
            point(t, left, 0.024),
            point(end, right, 0.024),
            point(end, -right, 0.024),
            tint(cedar, 0.86 + 0.21 * rng()),
          )
          g.quad(
            point(t, -left, 0.026),
            point(t, left, 0.026),
            point(t + 0.009, left, 0.026),
            point(t + 0.009, -left, 0.026),
            dark,
          )
        }
        const intervals = Math.ceil(d / 2.02)
        for (let j = 0; j < intervals; j++) {
          const a = offset + (j * d) / intervals,
            b = offset + ((j + 1) * d) / intervals
          for (const side of [-1, 1]) {
            const p = (t: number, h: number, off = 0.08) => point(t, side * (halfWidth(t) - off), h)
            g.quad(p(a, -0.43, 0), p(b, -0.43, 0), p(b, 0.021, 0), p(a, 0.021, 0), dark)
            g.quad(p(a, 0.13), p(b, 0.13), p(b, 1.05), p(a, 1.05), 0x332e2b, types.fence, b - a, 0.92)
            g.rod(p(a, 0), p(a, 1.22), 0.095, 0x956039, 4)
            g.rod(p(a, 0.14), p(b, 0.14), 0.065, dark, 4)
            g.rod(p(a, 0.59), p(b, 0.59), 0.048, 0x915629, 4)
            g.rod(p(a, 1.102), p(b, 1.102), 0.079, 0xad7847, 4)
            g.quad(p(a, 1.2, -0.031), p(b, 1.2, -0.031), p(b, 1.2, 0.189), p(a, 1.2, 0.189), 0xd3a574)
            if (j % 2 === 0) {
              const [x, , z] = p(a, 0, 0.31)
              const bottom = Math.min(-0.37, elevation(x, z) - this.surface(x, z) - 0.17)
              g.cylinder(x, bottom, z, 0.146, -bottom, ink, 7)
              g.rod(p(a, -0.18, 0.14), p(a, -0.18, halfWidth(a)), 0.126, dark, 4)
            }
          }
        }
      }
      // Lookout across the reeds. Keep the end railing solid for collision
      // without blocking visitors walking back along the same boardwalk.
      const w = halfWidth(length) - 0.08
      for (let i = -2; i <= 2; i++) {
        const u = (i * w) / 2
        g.rod(point(length, u, 0), point(length, u, 1.15), 0.089, dark, 4)
        if (i === 2) break
        g.quad(
          point(length, u, 0.11),
          point(length, u + w / 2, 0.11),
          point(length, u + w / 2, 1.05),
          point(length, u, 1.05),
          0x423429,
          types.fence,
          w / 2,
          0.94,
        )
      }
      for (const h of [0.12, 0.62, 1.134])
        g.rod(point(length, -w, h), point(length, w, h), h > 1 ? 0.106 : 0.061, h > 1 ? cedar : dark, 4)
    }
  }
  // Let the ordinary approach logic find the first five metres of deck.
  const [x, z] = edge(0, length / 2)
  return new Boardwalk('Kingfisher Way', x, z, 0.7, 5.94, length - 10, 10, 76.91)
}
export { length as routeLength }
