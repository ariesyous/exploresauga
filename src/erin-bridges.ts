import { type Batch, type V, types } from './geometry.ts'
import type { Bridge } from './bridges.ts'
import type { Road, Shape } from './world.ts'
import { elevation } from './terrain.ts'
import survey from './erin-survey.json' with { type: 'json' }

// Ponds can meet the sloping terrain between two grid samples.
const levels = new Map(survey.ponds as [number, number][])
export function erinWater(g: Batch, s: Shape & { id: number }) {
  const y = levels.get(s.id)
  if (y === undefined) return false
  const first = g.positions.length
  g.polygon(s, y - 150 - elevation(0, 0) - 0.013, 0x3d99b9, types.water)
  g.foundation(first, 0, 0)
  return true
}

type Control = [number, number, number]
type Specification = [string, number, number, Control[]]
const ease = (s: number) => {
  s = Math.max(0, Math.min(1, s))
  return s * s * (3 - 2 * s)
}

// Each set of observations spans both approaches. The second and
// penultimate points delimit the exposed slab. Horizontal offsets account
// for the curve over the two Winston Churchill interchange ramps.
export function erinBridges(Span: typeof Bridge): Bridge[] {
  class Overpass extends Span {
    section: Control[]
    shift: number
    constructor([name, width, ramp, nodes]: Specification, offset = 0, w = width) {
      const [x, z] = nodes[1],
        [u, v] = nodes[nodes.length - 2]
      super(
        name,
        (x + u) / 2,
        (z + v) / 2,
        Math.atan2(u - x, v - z),
        w,
        Math.hypot(u - x, v - z),
        ramp,
        nodes[nodes.length >> 1][2],
      )
      this.shift = offset
      this.section = nodes.map(([a, b, h]) => [super.along(a, b), super.across(a, b) + offset, h - 150])
    }
    private read(t: number, k: 1 | 2) {
      let j = 1
      while (j < this.section.length - 1 && t > this.section[j][0]) j++
      const a = this.section[j - 1],
        b = this.section[j]
      return a[k] + (b[k] - a[k]) * ((t - a[0]) / (b[0] - a[0]))
    }
    // Keep the cheap longitudinal rejection first, including outside the tile.
    contains(x: number, z: number) {
      const v = this.along(x, z)
      return (
        Math.abs(v) < this.half + this.ramp && Math.abs(super.across(x, z) - this.read(v, 1)) < this.width / 2
      )
    }
    across(x: number, z: number) {
      return super.across(x, z) - this.read(this.along(x, z), 1)
    }
    local(u: number, v: number) {
      return super.local(u + this.read(v, 1), v)
    }
    private graded = (x: number, z: number, h: number) => {
      const t = this.along(x, z)
      const margin = this.half + this.ramp - Math.abs(t)
      if (margin <= 6) return h
      const approach = ease((margin - 6) / Math.min(20, this.ramp - 11))
      return h + Math.max(0, this.read(t, 2) - h) * approach
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.graded)
    }
    carries(r: Road) {
      if (r.kind === 'motorway' || r.kind === 'rail') return false
      if (this.name === 'Mississauga Transitway' && r.kind !== 'busway') return false
      if (this.name === 'Highway 403 westbound ramp' && r.kind !== 'motorway_link') return false
      if (this.name === 'Winston Churchill Boulevard' && r.kind === 'motorway_link' && r.layer !== 1)
        return false
      if (r.kind === 'busway' && this.name !== 'Mississauga Transitway') return false
      if (r.name && r.name !== this.name && r.name !== 'Winston Churchill Trail') return false
      const a = r.p[0],
        b = r.p.at(-1)!
      if (
        Math.abs(this.along(...a) - this.along(...b)) <
        Math.abs(this.across(...a) - this.across(...b)) * 0.85
      )
        return false
      return r.p.some(([x, z]) => this.contains(x, z))
    }
    buildDeck(g: Batch) {
      const half = this.half,
        w = this.width / 2
      const point = (u: number, h: number, v: number): V => {
        const [x, z] = this.local(u, v)
        return [x, h, z]
      }
      const n = Math.ceil((2 * half) / 3.3)
      const concrete = 0xbfbab0,
        edge = 0xbbbbaf
      const solid = this.width < 12
      // The busway passes over parallel ramps, with a berm in between.
      // Only its exposed crossings have visible beams and soffits.
      for (let i = 0; i < n; i++) {
        const a = half * ((i * 2) / n - 1),
          b = half * (((i + 1) * 2) / n - 1)
        const p = (u: number, h: number) => point(u, h, a),
          q = (u: number, h: number) => point(u, h, b)
        const strip = (u: number, h: number, v: number, k: number, c: number, material = 0) => {
          g.quad(p(u, h), p(v, k), q(v, k), q(u, h), c, material, Math.hypot(v - u, k - h), b - a)
        }
        strip(-w, 0.001, w, 0.001, concrete, types.concrete)
        strip(-w, -0.89, w, -0.89, 0x777773, types.concrete)
        for (const s of [-1, 1]) {
          const u = s * (w - 0.09),
            r = u - s * 0.29
          strip(u, -0.89, u, 0.16, 0x9a9388)
          strip(u, 0.16, r, 0.16, edge)
          strip(r, 0.16, r, 0.01, 0x827e74)
          if (solid) {
            strip(u, 0.16, u, 0.87, concrete)
            strip(u, 0.87, r, 0.87, edge)
            strip(r, 0.87, r, 0.16, concrete)
          } else {
            g.quad(p(r, 0.18), q(r, 0.18), q(r, 1.27), p(r, 1.27), 0x53595b, types.fence, 3, 1.8)
            for (const h of [0.22, 1.26]) g.rod(p(r, h), q(r, h), 0.063, 0x717878, 5)
            g.rod(p(r, 0.12), p(r, 1.26), 0.078, 0x777875, 5)
          }
        }
        for (let u = -w + 0.92; u < w; u += 2.4) {
          strip(u, -0.89, u, -1.22, 0x8c8173)
          strip(u, -1.22, u + 0.28, -1.22, 0x635e55)
          strip(u + 0.28, -1.22, u + 0.28, -0.89, 0x978d82)
        }
      }
      for (const s of [-1, 1]) {
        const v = (half - 0.25) * s
        for (let u = -w; u < w - 0.01; u += 2.5) {
          const end = Math.min(w, u + 2.5)
          const wall = (u: number) => {
            const q = this.local(u, v)
            return point(u, Math.min(-0.92, elevation(...q) - this.surface(...q) - 0.24), v)
          }
          g.quad(point(u, 0, v), point(end, 0, v), wall(end), wall(u), 0xada799, types.panel, 2.5, 2.8)
        }
      }
      if (this.name === 'Highway 403 westbound ramp') return
      // Place support beams in the highway median and off the bus lanes.
      const stations =
        this.name === 'Mississauga Transitway'
          ? [-31, 7]
          : this.name === 'Erin Mills Parkway'
            ? [0.12]
            : [this.name === 'Glen Erin Drive' ? -28.5 : -23, 22]
      for (const v of stations) {
        const [x, z] = this.local(0, v)
        const gap = this.surface(x, z) - elevation(x, z)
        if (gap < 2.2) continue
        const yaw = Math.atan2(this.s, this.c)
        g.box(x, -1.43, z, this.width - 0.55, 0.58, 1.47, concrete, yaw, types.concrete)
        const posts = Math.max(2, Math.round(this.width / 6.5))
        for (let i = 0; i < posts; i++) {
          const [u, t] = this.local(((i - (posts - 1) * 0.5) * (this.width - 3)) / posts, v)
          g.cylinder(u, -9.45, t, 0.62, 7.8, 0xaaa69d, 10, 0.85, types.concrete)
        }
      }
    }
  }
  return (survey.decks as Specification[]).flatMap((s) =>
    s[0] === 'Erin Mills Parkway'
      ? [new Overpass(s, -12.94, 17.3), new Overpass(s, 11.02, 14.1)]
      : [new Overpass(s)],
  )
}
