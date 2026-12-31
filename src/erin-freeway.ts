// Highway 403 from the 407 side of Winston Churchill to the approach
// to Erin Mills Parkway. Use the mapped carriageway at every fixture.
// Exit legends follow the AsphaltPlanet May and October 2014 road photos.
import { facade } from './architecture.ts'
import { type Batch, types, type V } from './geometry.ts'
import type { Road, Point } from './world.ts'

const steel = 0x989e9c,
  concrete = 0xbcb9ad,
  green = 0x00756b
const exits = [
  // Distances are reconstructed from the photographed sequence, not
  // surveyed sign locations. Positive direction is eastbound.
  [-7840, 1, 111, 0],
  [-7582, 1, 111, 1],
  [-6726, 1, 112, 1],
  [-6506, 1, 112, 0],
  [-5392, -1, 112, 1],
  [-6194, -1, 111, 1],
  [-6398, -1, 111, 0],
]

function gantry(g: Batch, x: number, z: number, yaw: number, exit: number, advance: boolean) {
  const first = g.positions.length
  const f = facade(g, x, z, yaw),
    { p, box, sign } = f
  const beam = (a: V, b: V, r = 0.058) => g.rod(a, b, r, steel, 5)
  for (const u of [-12, 12]) {
    box(u, 0.36, 0, 1.22, 1.9, 1.24, concrete, types.concrete)
    g.rod(p(u, 1, 0), p(u, 8.93, 0), 0.214, steel, 9, 0.157)
    box(u, 8.99, 0, 0.47, 0.12, 0.47, 0xc7cece)
  }
  for (const v of [-0.4, 0.4]) {
    for (const h of [6.61, 8.5]) beam(p(-12, h, v), p(12, h, v), 0.091)
    for (let n = 0; n < 12; n++) {
      const u = -12 + n * 2
      const low = n % 2 === 0
      beam(p(u, low ? 6.61 : 8.5, v), p(u + 2, low ? 8.5 : 6.61, v), 0.047)
      if (v > 0) beam(p(u, 8.5, -v), p(u, 8.5, v))
    }
  }
  const west = exit === 111
  if (advance) {
    sign(west ? 238 : 239, 6.36, 7.71, -0.59, 6.89, 1.81)
    sign(244, 6.36, 6.52, -0.59, 6.89, 0.58)
    sign(west ? 246 : 247, -2.05, 7.61, -0.59, 6.84, 2.19)
    sign(248, -7.34, 7.56, -0.59, 1.06, 2.13)
  } else {
    box(4.38, 7.59, -0.59, 10.91, 2.75, 0.18, green)
    sign(west ? 238 : 239, 1.98, 7.59, -0.697, 5.8, 2.68)
    sign(west ? 240 : 241, 8.79, 9.41, -0.58, 2.05, 0.81)
    sign(242, 7.59, 6.87, -0.69, 3.7, 0.76)
    sign(243, 7.03, 8.18, -0.69, 4.03, 1.56)
    if (west) sign(245, -5.66, 7.71, -0.59, 8.83, 2.34)
    else {
      sign(249, 11.11, 7.62, -0.65, 1.88, 1.88)
      sign(250, -4.81, 7.68, -0.59, 1.57, 2.4)
    }
  }
  g.foundation(first, x, z)
}

function lamp(g: Batch, x: number, z: number) {
  const first = g.positions.length
  g.cylinder(x, -0.48, z, 0.51, 1.29, concrete, 7)
  g.cylinder(x, 0.78, z, 0.28, 29.5, 0x7d807d, 7, 0.115)
  g.cylinder(x, 29.91, z, 1.22, 0.16, 0x585f60, 10)
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    g.box(x + Math.sin(a) * 1.4, 29.99, z + Math.cos(a) * 1.4, 0.7, 0.26, 0.62, 0xa5a9a7, a)
    g.box(x + Math.sin(a) * 1.4, 29.844, z + Math.cos(a) * 1.4, 0.59, 0.05, 0.47, 0xfaf4df, a)
  }
  g.foundation(first, x, z)
}

// Longitudinal coordinates follow the way direction, even on westbound
// fragments where the lane order is reversed relative to world X.
export function erinFreeway(g: Batch, road: Batch, r: Road) {
  if (r.kind !== 'motorway' || r.name !== 'Highway 403') return false
  const dir = Math.sign(r.p.at(-1)![0] - r.p[0][0])
  const width = r.width + 4
  const lanes = Math.round(r.width / 3.25)
  road.path(r.p, width, 0.026, (Math.round(width * 10) << 16) + (lanes << 8) + 255, types.freeway)
  for (let i = 1; i < r.p.length; i++) {
    const [x, z] = r.p[i - 1],
      [u, v] = r.p[i]
    if (u === x) continue
    const along = (a: number) => z + ((v - z) * (a - x)) / (u - x)
    const yaw = Math.atan2(u - x, v - z)
    const here = (a: number) => a >= Math.min(x, u) && a < Math.max(x, u)
    for (const [a, b, id, advance] of exits) {
      if (b === dir && here(a)) gantry(g, a, along(a), yaw, id, !!advance)
    }
    for (let a = -7950; a < -5000; a += 150) {
      const b = a + (dir === 1 ? 0 : 75)
      if (!here(b) || [-7290, -6444, -5703].some((t) => Math.abs(b - t) < 37)) continue
      lamp(g, b, along(b) - dir * (width / 2 + 4.83))
    }
    // Guardrail on the outside of the unbroken through lanes. Leave the
    // collector connections and the painted gore open at entrances.
    const a = Math.min(x, u),
      b = Math.max(x, u)
    for (const [left, right] of dir === 1
      ? [
          [-7553, -7408],
          [-6944, -6853],
          [-6222, -5911],
          [-5363, -5226],
        ]
      : [
          [-7955, -7646],
          [-6960, -6779],
          [-6230, -6060],
          [-5480, -5328],
        ]) {
      const lo = Math.max(a, left),
        hi = Math.min(b, right)
      for (let t = lo; t < hi; t += 4) {
        const p = (n: number, h: number): V => [n, h, along(n) - dir * (width / 2 + 0.39)]
        const end = Math.min(hi, t + 4)
        g.quad(p(t, 0.48), p(end, 0.48), p(end, 0.83), p(t, 0.83), 0xaaaeb2)
        g.rod(p(t, 0.77), p(end, 0.77), 0.055, 0xd3d4ce, 4)
        g.box(...p(t, 0.362), 0.14, 0.77, 0.17, 0x8d8882)
      }
    }
    // The tapered divider is shared visually with the opposite lanes at
    // the west end. The wider, planted central strip has open shoulders.
    const median = (n: number): Point => [n, along(n) + dir * (r.width * 0.5 + 1.87)]
    if (r.width >= 13 && b < -7020) {
      const left = median(x),
        right = median(u)
      for (const s of [-1, 1]) {
        const pt = (q: Point, h: number, d: number): V => [q[0], h, q[1] + d * s]
        g.quad(
          pt(left, 0, 0.36),
          pt(right, 0, 0.36),
          pt(right, 0.94, 0.136),
          pt(left, 0.94, 0.136),
          concrete,
          types.concrete,
          b - a,
          1,
        )
      }
      road.path([left, right], 0.28, 0.95, 0xc5c3b3)
    }
  }
  return true
}
