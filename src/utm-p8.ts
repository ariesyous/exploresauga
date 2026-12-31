// Both parking structures have an upper and lower level. UTM's parking
// route plan and OSM 1127380509 identify the short lane joining their
// upper decks. P4's north entrance goes to the lower level. The P8 ramp
// reaches the upper level directly from Outer Circle.
import type { Bridge } from './bridges.ts'
import { type Batch, types, type V } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Road, World } from './world.ts'

const yaw = -0.543
const ivory = 0xe6e1d3,
  concrete = 0xb9b4a9,
  brown = 0x776e63,
  steel = 0x646c6c
const left = -52.831,
  right = 54.89,
  south = -35.683,
  north = 34.553
const west = -135.481,
  east = -64.563,
  low = -84.913,
  high = 24.154
const link = -25.533,
  portal = -44.36
const sides = [-1, 1]

export function parkingDeck(Span: typeof Bridge): Bridge {
  class Garage extends Span {
    constructor() {
      super('UTM P8 and P4', -4254.15, -1865.83, yaw, 276, 69.106, 25.094, 118.767)
    }
    over(u: number, v: number, edge = 0) {
      const inP8 = u > left + edge && u < right - edge && v > south + edge && v < north - edge
      const inP4 = u > west + edge && u < east - edge && v > low + edge && v < high - edge
      const connection = u > east - edge - 0.15 && u < left + edge + 0.15 && Math.abs(v - link) < 4.284 - edge
      const entrance =
        Math.abs(u - portal) < 4.499 - edge && v > north - edge - 0.15 && v < this.half + this.ramp
      return inP8 || inP4 || connection || entrance
    }
    contains(x: number, z: number) {
      return this.over(this.across(x, z), this.along(x, z))
    }
    canEnter(x: number, z: number) {
      return Math.abs(this.across(x, z) - portal) < 4.116 && this.along(x, z) > north + 14
    }
    obstructed(x: number, z: number, r: number) {
      return !this.over(this.across(x, z), this.along(x, z), r + 0.258)
    }
    surface(x: number, z: number) {
      const u = this.across(x, z),
        v = this.along(x, z)
      // A single plane across the transfer, sloping down 0.48 m to P4.
      const y = this.level + Math.min(0, Math.max(-0.48, (u - left) * 0.04091))
      if (v <= north) return y
      if (v > 54.612) return elevation(x, z)
      // Only the far landing uses bare earth. The surveyed grade under
      // the middle of the ramp is several metres lower than the lane.
      const t = (v - north) / (54.612 - north)
      const goal = elevation(...this.local(u, 54.612))
      return y + (goal - y) * t
    }
    carries(r: Road) {
      return r.kind === 'service' && r.layer === 1 && r.p.some((q) => this.contains(...q))
    }
    buildDeck(g: Batch, world: World) {
      const p = (u: number, y: number, v: number): V => {
        const [x, z] = this.local(u, v)
        return [x, y, z]
      }
      const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: number, k = 0) =>
        g.box(...p(u, y, v), w, h, d, c, yaw, k)
      const slab = (l: number, r: number, a: number, b: number) => {
        const polygon = [this.local(l, a), this.local(r, a), this.local(r, b), this.local(l, b)]
        g.polygon({ p: polygon }, 0.016, 0x757774, types.concrete)
        g.polygon({ p: polygon }, -0.274, 0xb4b4ae, types.concrete)
        for (const d of sides) {
          const u = d < 0 ? l : r,
            v = d < 0 ? a : b
          g.quad(p(l, -0.274, v), p(r, -0.274, v), p(r, 0.016, v), p(l, 0.016, v), concrete)
          g.quad(p(u, -0.274, a), p(u, -0.274, b), p(u, 0.016, b), p(u, 0.016, a), concrete)
        }
      }
      const rim = (u: number, v: number, x: number, z: number) => {
        const w = Math.abs(u - x) + 0.247,
          d = Math.abs(v - z) + 0.249
        box((u + x) / 2, 0.192, (v + z) / 2, w, 1.132, d, concrete)
        box((u + x) / 2, 0.718, (v + z) / 2, w + 0.094, 0.126, d + 0.094, ivory)
        box((u + x) / 2, 0.991, (v + z) / 2, w, 0.077, d, steel)
        const n = Math.ceil(Math.hypot(u - x, v - z) / 4.871)
        for (let j = 0; j <= n; j++)
          box(u + ((x - u) * j) / n, 0.876, v + ((z - v) * j) / n, 0.116, 0.361, 0.116, steel)
      }
      slab(left, right, south, north)
      slab(west, east, low, high)
      slab(east, left, link - 4.283, link + 4.283)
      slab(portal - 4.493, portal + 4.493, north, 54.612)
      rim(left, south, right, south)
      rim(right, south, right, north)
      rim(left, south, left, link - 4.29)
      rim(left, link + 4.29, left, north)
      rim(left, north, portal - 4.49, north)
      rim(portal + 4.49, north, right, north)
      rim(west, low, east, low)
      rim(west, high, east, high)
      rim(west, low, west, high)
      rim(east, low, east, link - 4.29)
      rim(east, link + 4.29, east, high)
      for (const s of sides) {
        rim(east, link + 4.29 * s, left, link + 4.29 * s)
        rim(portal + 4.49 * s, north, portal + 4.49 * s, 54.612)
      }
      for (let v = 36; v < 53; v += 3.61) box(portal, 0.046, v, 0.131, 0.018, 1.698, 0xe9c762)
      const pier = (u: number, v: number) => {
        const [x, z] = this.local(u, v),
          gap = this.surface(x, z) - elevation(x, z)
        const base = -gap - 0.178
        box(u, (base - 0.229) / 2, v, 0.544, -base - 0.229, 0.596, concrete)
        box(u, base + 0.311, v, 0.718, 0.596, 0.759, 0x989388)
        box(u, base + 0.752, v, 0.576, 0.384, 0.623, 0xd2a832)
        world.block(x, z, 0.714, 0.74, gap - 0.242)
      }
      // Retain drive-through clearance along all mapped lower aisles.
      for (const v of [-34.77, -19.074, -0.796, 16.618, 33.771]) {
        box(1.06, -0.422, v, 107.217, 0.345, 0.641, concrete)
        for (let u = -49.99; u < 53; u += 8.331) pier(u, v)
      }
      for (const u of [-134.36, -117.04, -99.441, -81.501, -65.37]) {
        box(u, -0.419, -30.326, 0.631, 0.348, 108.387, concrete)
        for (let j = 0; j < 12; j++) pier(u, -83.287 + j * 8.359)
      }
      for (const v of [-18.933, -0.632, 17.057]) {
        for (let i = 0; i < 29; i++) {
          const u = -38.327 + i * 2.754
          if (Math.abs(u - 5.44) < 2) continue
          g.ground(...this.local(u, v), 0.089, 10.815, 0.066, ivory, 0, yaw)
        }
      }
      for (const u of [-117.12, -99.181, -81.735]) {
        for (let i = 0; i < 31; i++) {
          const v = -72.676 + i * 2.671
          if (Math.abs(link - v) < 4.4) continue
          g.ground(...this.local(u, v), 10.678, 0.091, 0.066, ivory, 0, yaw)
        }
      }
      for (const [u, v] of [
        [-51.021, 0.1],
        [52.741, 31.89],
        [52.451, -33.166],
        [-66.076, 22.32],
        [-133.921, 22.39],
        [-133.97, -82.753],
      ]) {
        box(u, 0.522, v, 0.696, 0.991, 0.685, brown)
        g.rod(p(u, 0.932, v), p(u, 6.234, v), 0.083, steel, 6, 0.059)
        box(u, 6.161, v, 1.741, 0.198, 0.471, dark)
        box(u, 6.064, v, 1.516, 0.059, 0.412, ivory, types.glow)
      }
    }
  }
  return new Garage()
}
const dark = 0x4b5256
