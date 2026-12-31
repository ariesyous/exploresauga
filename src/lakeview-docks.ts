// The City of Mississauga Lakefront Promenade Public Marina dock diagram
// locates A, B, C and the break for fuel on A. Port Credit Yacht Club has
// its own headwalk directly in front of the club, across the basin.
import { facade } from './architecture.ts'
import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, World } from './world.ts'

type Pier = {
  name: string
  start: Point
  end: Point
  row: number
  slips: number
  reach: number
  sign: number
}
export const municipalPiers: Pier[] = [
  {
    name: 'Lakefront A Dock',
    start: [2799.4, -6697.75],
    end: [2807.65, -6860.93],
    row: 17,
    slips: 16,
    reach: 9.144,
    sign: 382,
  },
  {
    name: 'Lakefront B Dock',
    start: [2754.24, -6699.9],
    end: [2763.76, -6836.17],
    row: 17,
    slips: 12,
    reach: 12.192,
    sign: 383,
  },
  {
    name: 'Lakefront C Dock',
    start: [2714.267, -6701.94],
    end: [2719.76, -6816.35],
    row: 16,
    slips: 13,
    reach: 7.62,
    sign: 384,
  },
]
export const clubPier: Pier = {
  name: 'PCYC Headwalk',
  start: [2540.369, -6878.83],
  end: [2540.03, -7004.97],
  row: 0,
  slips: 0,
  reach: 0,
  sign: 388,
}
const sides = [-1, 1],
  metal = 0x55606a,
  trim = 0xd6dad5,
  navy = 0x243754

// 74.1 m lake + 0.78 m freeboard. Each gangway is a transition from
// the paved landside path, with collision and rendered deck using the
// same elevation. Only the wide, continuous spine carries the player.
export function lakeviewDocks(Span: typeof Bridge): Bridge[] {
  const piers: Bridge[] = [...municipalPiers, clubPier].map((dock) => {
    const {
      start: [x, z],
      end: [a, b],
    } = dock
    const yaw = Math.atan2(a - x, b - z),
      len = Math.hypot(a - x, b - z)
    const width = dock === clubPier ? 2.465 : 2.547
    const quay = (dock === clubPier ? 76.1 : 76.05) - 150
    const ramp = dock === clubPier ? 19 : 16
    class Float extends Span {
      alongFromStart(u: number, v: number) {
        return this.along(u, v) + len * 0.5
      }
      contains(u: number, v: number) {
        if (Math.abs(this.across(u, v)) > width * 0.5) return false
        const t = this.alongFromStart(u, v)
        return t >= 0 && t <= len
      }
      canEnter(u: number, v: number) {
        return this.alongFromStart(u, v) < 5
      }
      carries() {
        return false
      }
      obstructed(u: number, v: number, r: number) {
        return r > 0.75 || this.alongFromStart(u, v) > len - r - 0.4
      }
      surface(u: number, v: number) {
        const t = this.alongFromStart(u, v),
          i = Math.min(1, Math.max(0, (t - 5) / (ramp - 5)))
        if (t >= ramp) return this.level
        const blend = Math.max(0, Math.min(1, t / 4.77))
        const at = quay + 0.529
        return t >= 5 ? at + (this.level - at) * i : elevation(u, v) * (1 - blend) + at * blend
      }
      buildDeck(g: Batch, _world: World) {
        const f = facade(g, x, z, yaw),
          { p, box } = f,
          w = width * 0.5
        // Use local transverse planks, then continuous fascia and an under-float.
        const count = Math.ceil(len / 0.55)
        for (let j = 0; j < count; j++) {
          const t0 = (j * len) / count,
            t1 = ((j + 1) * len) / count
          const c = [0xb8a58a, 0xc4b295, 0xb3a18c, 0xc8b69d, 0xab9a86][(j * 29) % 5]
          g.quad(p(-w, 0.018, t0), p(w, 0.018, t0), p(w, 0.018, t1), p(-w, 0.018, t1), c)
        }
        for (let j = 0; j < len;) {
          const d = Math.min(len - j, j < 5 ? 1 : 10)

          for (const s of sides) {
            g.quad(
              p(s * w, 0.016, j),
              p(s * w, 0.016, j + d),
              p(s * w, -0.142, j + d),
              p(s * w, -0.142, j),
              0x9c8668,
            )
            g.quad(
              p(s * w, -0.142, j),
              p(s * w, -0.142, j + d),
              p(s * w, -0.455, j + d),
              p(s * w, -0.455, j),
              0x433d38,
            )
          }
          j += d
        }
        for (const s of sides) {
          const at = (t: number, y: number): V => p(s * (w - 0.059), y, t)
          for (let j = 0; j <= 6; j++) {
            const t = 1.941 + ((ramp - 1.941) * j) / 6
            g.rod(at(t, 0.02), at(t, 1.108), 0.043, metal, 6)
            if (!j) continue
            const last = t - (ramp - 1.941) / 6
            for (const y of [0.12, 0.563, 1.085]) g.rod(at(t, y), at(last, y), y > 1 ? 0.046 : 0.026, trim, 5)
          }
          for (let j = ramp; j < len - 1; j += 10.27) {
            box(s * (w - 0.089), 0.442, j, 0.159, 0.862, 0.192, trim)
            box(s * (w - 0.089), 0.808, j, 0.183, 0.167, 0.227, navy)
          }
          box(s * (w - 0.037), 1.288, 5, 0.142, 2.548, 0.141, metal)
          box(s * (w - 0.14), 1.388, len - 0.278, 0.272, 3.93, 0.282, 0x726152)
          box(s * (w - 0.14), 3.373, len - 0.278, 0.313, 0.16, 0.314, trim)
        }
        f.sign(dock.sign, 0, 2.589, 4.884, 2.406, 0.58)
        box(0, 0.427, len - 0.147, width, 0.106, 0.141, metal)
        for (const t of [ramp + 1, (len + ramp) * 0.5, len - 3]) {
          box(-w + 0.087, 0.856, t, 0.122, 1.671, 0.123, metal)
          const loop = (j: number) =>
            p(
              -w + 0.169,
              0.998 + 0.334 * Math.sin((j * Math.PI) / 6),
              t + 0.334 * Math.cos((j * Math.PI) / 6),
            )
          for (let i = 0; i < 12; i++)
            g.rod(loop(i), loop(i + 1), 0.067, i % 3 ? 0xdd542d : trim, 5, 0.067, false)
        }
      }
    }
    return new Float(dock.name, (x + a) * 0.5, (z + b) * 0.5, yaw, width, len - 12, 6, 74.88)
  })
  return [...piers, creekFootbridge(Span)]
}

// OSM 174645861, the floating footbridge across the mouth of Cawthra
// Creek. NRCan surface returns are at 75.3–75.5 m in the centre. The two
// abutments sit almost a metre higher, level with the promenade paths.
function creekFootbridge(Span: typeof Bridge): Bridge {
  const x = 2802.31,
    z = -6697.306,
    dx = 2889.1 - x,
    dz = 4.186
  const len = Math.hypot(dx, dz),
    yaw = Math.atan2(dx, dz)
  class Crossing extends Span {
    carries(r: import('./world.ts').Road) {
      return (
        r.width <= 2.4 &&
        r.p.some(([x, z]) => x > 2884 && Math.abs(z + 6693.5) < 0.76) &&
        r.p.some(([x, z]) => x < 2803)
      )
    }
    surface(a: number, b: number) {
      const v = this.along(a, b),
        d = Math.max(0, len * 0.5 - Math.abs(v))
      const t = Math.max(0, Math.min(1, (d - 4.941) / 11.697))
      return this.level + (v > 0 ? 0.787 : 0.736) * (1 - t)
    }
    buildDeck(g: Batch, _world: World) {
      const f = facade(g, x, z, yaw),
        { p } = f
      const n = 35
      for (let j = 0; j < n; j++) {
        const u = (j * len) / n,
          v = ((j + 1) * len) / n
        const rail = j < 7 || j > n - 8
        g.quad(
          p(-1.337, 0.009, u),
          p(1.337, 0.009, u),
          p(1.337, 0.009, v),
          p(-1.337, 0.009, v),
          j % 2 ? 0x988d79 : 0x9e917d,
        )
        for (const s of sides) {
          const r = (t: number, y: number) => p(1.272 * s, y, t)
          g.quad(r(u, 0.013), r(u, -0.571), r(v, -0.571), r(v, 0.013), rail ? 0x594f44 : 0x3e484d)
          g.rod(r(u, 0), r(u, rail ? 1.139 : 0.325), 0.047, metal, 5)
          g.rod(r(u, 0.152), r(v, 0.152), 0.039, trim, 5)
          if (rail) {
            for (const h of [0.592, 1.119]) g.rod(r(u, h), r(v, h), 0.046, metal, 5)
            if (j === 6 || j === n - 1) g.rod(r(v, 0), r(v, 1.13), 0.047, metal, 5)
          }
        }
      }
    }
  }
  return new Crossing('Cawthra Creek Footbridge', x + dx / 2, z + dz / 2, yaw, 2.66, len - 22, 11, 75.39)
}
