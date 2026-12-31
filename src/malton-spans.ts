import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import type { Road } from './world.ts'
import { elevation } from './terrain.ts'
import sections from './malton-crossings.json' with { type: 'json' }

type End = [number, number, number]
type Kind = 'through' | 'ramp' | 'road' | 'rail' | 'walk'
type Survey = [string, Kind, number, number, End, End]
const footpaths = new Set(['footway', 'cycleway', 'path', 'pedestrian', 'steps'])

// Pair the OSM span endpoints with the 1 m NRCan DTM/DSM cross sections.
// Where foliage masks a small footbridge, use its two approach levels.
export function maltonCrossings(Span: typeof Bridge): Bridge[] {
  class Crossing extends Span {
    mode: Kind
    slope: number
    constructor([name, mode, width, ramp, [x, z, h], [u, v, k]]: Survey) {
      super(
        name,
        (x + u) * 0.5,
        (z + v) * 0.5,
        Math.atan2(u - x, v - z),
        width,
        Math.hypot(x - u, z - v),
        ramp,
        (h + k) * 0.5,
      )
      this.mode = mode
      this.slope = (k - h) / (this.half * 2)
    }
    private graded = (x: number, z: number, ground: number) => {
      const t = this.along(x, z)
      const margin = this.half + this.ramp - Math.abs(t)
      if (margin <= 5) return ground
      const a = Math.min(1, (margin - 5) / (this.ramp - 8))
      if (this.name === 'Goreway Drive' && this.z > 10000) {
        // The road continues down the embankment at the same grade as
        // the raster. Hold the level section over the freight corridor.
        const y = this.level - 0.044 * Math.max(0, Math.abs(t) - 39)
        return ground + Math.max(0, y - ground) * Math.min(1, (margin - 5) / 21)
      }
      const y = this.level + this.slope * Math.max(-this.half, Math.min(this.half, t))
      return ground + Math.max(0, y - ground) * a * a * (3 - 2 * a)
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.graded)
    }
    carries(r: Road) {
      if (this.mode === 'rail' ? r.kind !== 'rail' : r.kind === 'rail') return false
      if (this.mode === 'through' && r.kind !== 'motorway') return false
      if (this.mode === 'ramp' && r.kind !== 'motorway_link') return false
      if (this.mode === 'walk' && !footpaths.has(r.kind)) return false
      if (this.mode === 'road' && r.kind === 'motorway') return false
      if (
        r.layer !== 1 &&
        r.name &&
        r.name !== this.name &&
        this.mode !== 'rail' &&
        !footpaths.has(r.kind) &&
        r.name !== 'Rexdale Boulevard'
      )
        return false
      if (this.name === 'Creek trail steps' && r.kind === 'steps' && r.layer === 1)
        return r.p.some((point) => this.contains(...point))
      // A ramp, rail or footpath can change direction at its far end.
      // Match by the segment at the bridge instead of the whole OSM way.
      for (let i = 1; i < r.p.length; i++) {
        const a = r.p[i - 1],
          b = r.p[i]
        if (!this.contains(...a) && !this.contains(...b)) continue
        const projected = Math.abs(this.along(...a) - this.along(...b))
        if (projected > 1.4 * Math.abs(this.across(...a) - this.across(...b))) return true
      }
      return false
    }
    buildDeck(g: Batch) {
      const walking = this.mode === 'walk'
      const rail = this.mode === 'rail'
      const w = this.width * 0.5
      const h = walking ? 0.41 : rail ? 0.89 : 1.14
      const edge = walking ? 0x53645f : 0xaca99f
      const solid = this.mode === 'through' || this.mode === 'ramp' || rail
      const p = (u: number, v: number, t: number): V => {
        const [x, z] = this.local(u, t)
        return [x, v, z]
      }
      const n = Math.ceil(this.half * 0.52)
      for (let i = 0; i < n; i++) {
        const a = ((2 * i) / n - 1) * this.half
        const b = ((2 * (i + 1)) / n - 1) * this.half
        const side = (u: number, y: number, r: number, k: number, c: number, m = 0) => {
          g.quad(p(u, y, a), p(u, y, b), p(r, k, b), p(r, k, a), c, m, b - a, Math.hypot(r - u, k - y))
        }
        side(-w, 0.003, w, 0.003, rail ? 0x7e7b71 : walking ? 0xaa9a81 : 0xc9c3b5, types.concrete)
        side(-w, -h, w, -h, 0x827f76)
        for (const d of [-1, 1]) {
          const o = w * d,
            v = o - d * (walking ? 0.18 : 0.34)
          side(o, -h, o, 0.16, edge)
          side(v, 0.16, v, 0, edge)
          side(o, 0.16, v, 0.16, 0xd4d0c0)
          if (solid) {
            side(o, 0.16, o, 0.89, edge)
            side(o, 0.89, v, 0.89, 0xd7d3c8)
            side(v, 0.89, v, 0.16, edge)
          } else {
            g.quad(
              p(v, 0.14, a),
              p(v, 0.14, b),
              p(v, 1.21, b),
              p(v, 1.21, a),
              0x405151,
              types.fence,
              b - a,
              1,
            )
            g.rod(p(v, 1.23, a), p(v, 1.23, b), 0.067, 0x606969, 5)
            g.rod(p(v, 0.15, a), p(v, 1.24, a), 0.068, 0x4d5754, 5)
          }
          if (walking) side(o, -h, o, -h * 0.41, 0x534635)
        }
        if (walking)
          for (let t = a; t < b; t += 0.32) {
            g.quad(p(-w, 0.033, t), p(w, 0.033, t), p(w, 0.033, t + 0.022), p(-w, 0.033, t + 0.022), 0x705e4b)
          }
      }
      // Retain the bank only at the slab ends. Let the lower roads, trails,
      // railway tracks and the water run continuously through the opening.
      for (const d of [-1, 1]) {
        const t = (this.half - 0.14) * d
        const base = (u: number) => {
          const pos = this.local(u, t)
          return p(u, Math.min(-h, elevation(...pos) - this.surface(...pos) - 0.4), t)
        }
        for (let u = -w; u < w - 0.001; u += 2.4) {
          const end = Math.min(w, u + 2.4)
          g.quad(p(u, 0.001, t), p(end, 0.001, t), base(end), base(u), 0x918c81, types.concrete, end - u, 2.6)
        }
      }
    }
  }
  return (sections as Survey[]).map((data) => new Crossing(data))
}
