// The high Burnhamthorpe viaducts, short Sawmill Creek footbridges and
// rust-coloured Erindale Park truss use the same OSM and HRDEM controls
// as scripts/utm_terrain.py. The Credit River trail stays BELOW the viaduct.
import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import { parkingDeck } from './utm-p8.ts'
import survey from './utm-survey.json' with { type: 'json' }
import type { Point, Shape, World, Road } from './world.ts'

type Sample = [number, number, number]
type Control = [string, string, number, number, number, Sample, Sample]
const levels = new Map(survey.ponds as [number, number][])
const sides = [-1, 1]
const steel = 0x626e75,
  silver = 0xa3a9a9,
  concrete = 0xb4afa3,
  edge = 0xd5d0c7,
  shade = 0x858580,
  rail = 0x57473d,
  rust = 0x714539,
  chestnut = 0x583730
const smooth = (t: number) => {
  t = Math.min(1, Math.max(0, t))
  return t * t * (3 - 2 * t)
}

export function utmWater(g: Batch, s: Shape & { id: number }) {
  const h = levels.get(s.id)
  if (h === undefined) return false
  const start = g.positions.length
  const x = -4250,
    z = -8350
  g.polygon(s, h - 150 - elevation(x, z) - 0.007, 0x598896, types.water)
  g.foundation(start, x, z)
  return true
}

export function utmBridges(Span: typeof Bridge): Bridge[] {
  class Crossing extends Span {
    kind: string
    gradient: number
    rise: number
    knots: Point[] = []
    constructor([name, kind, width, approach, rise, a, b]: Control) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz)
      super(
        name,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        Math.atan2(dx, dz),
        width,
        length,
        approach,
        (a[2] + b[2]) / 2,
      )
      this.kind = kind
      this.gradient = (b[2] - a[2]) / length
      this.rise = rise
      if (kind === 'boardwalk')
        for (const [x, z] of survey.boardwalk) this.knots.push([super.along(x, z), super.across(x, z)])
    }
    bend(v: number) {
      // The path bends east as it clears the north truss portal. A straight
      // extension would cross the first post of Picnic Area E's pavilion.
      if (this.kind === 'truss' && v > this.half) return Math.min(6.62, (v - this.half) * 0.905)

      if (!this.knots.length || Math.abs(v) >= this.half) return 0
      let i = 1
      while (i < this.knots.length - 1 && v > this.knots[i][0]) i++
      const [a, x] = this.knots[i - 1],
        [b, z] = this.knots[i]
      return x + ((z - x) * (v - a)) / (b - a)
    }
    local(u: number, v: number) {
      return super.local(u + this.bend(v), v)
    }
    across(x: number, z: number) {
      return super.across(x, z) - this.bend(this.along(x, z))
    }
    private raised = (x: number, z: number, ground: number) => {
      const v = this.along(x, z),
        d = Math.abs(v) - this.half
      if (d >= this.ramp - 4.3 || Math.abs(this.across(x, z)) > this.width / 2 + 9.8) return ground
      const rise = this.rise * Math.max(0, 1 - (v / this.half) ** 2)
      const deck = this.level + v * this.gradient + rise
      const t = smooth((this.ramp - 4.3 - d) / (this.ramp - 7.21))
      return ground + Math.max(0, deck - ground) * t
    }
    surface(x: number, z: number) {
      // The stone arch is shorter than two terrain cells. Its crown is
      // sampled analytically so that the voussoirs follow the same arc.
      if (this.kind === 'arch' || this.name === 'West Credit footbridge')
        return this.raised(x, z, elevation(x, z))
      return elevation(x, z, this.raised)
    }
    carries(r: Road) {
      if (r.kind === 'rail' || this.kind === 'arch') return false
      const foot = ['footway', 'path', 'cycleway', 'pedestrian'].includes(r.kind)
      if (this.kind === 'viaduct') {
        // At the credit crossing, two paths turn and run along the valley
        // directly beneath the motorway. Only the upper sidewalks rise.
        if (r.name === 'David Culham Trail' || r.kind === 'path') return false
        if (r.kind === 'cycleway' && r.name !== 'Burnhamthorpe Trail') return false
      }
      if (this.kind === 'road' || this.kind === 'viaduct') {
        if (!foot && r.name !== this.name) return false
      } else if (this.kind === 'park') {
        if (!foot && r.name !== this.name && r.kind !== 'service') return false
      } else if (!foot) return false
      for (let i = 1; i < r.p.length; i++) {
        const a = r.p[i - 1],
          b = r.p[i]
        if (!this.contains(...a) && !this.contains(...b)) continue
        const dv = Math.abs(this.along(...a) - this.along(...b))
        if (dv > Math.abs(this.across(...a) - this.across(...b)) * 0.919) return true
      }
      return false
    }
    buildDeck(g: Batch, world: World) {
      if (this.kind === 'arch') stoneArch(g, this)
      else if (this.kind === 'wood' || this.kind === 'truss' || this.kind === 'boardwalk')
        timber(g, this, this.kind === 'truss', this.knots)
      else highway(g, this, world, this.kind === 'viaduct')
    }
  }
  return [...(survey.bridges as Control[]).map((spec) => new Crossing(spec)), parkingDeck(Span)]
}

const vertex =
  (b: Bridge) =>
  (u: number, h: number, v: number): V => {
    const [x, z] = b.local(u, v)
    return [x, h, z]
  }
function highway(g: Batch, b: Bridge, world: World, high: boolean) {
  const p = vertex(b),
    w = b.width / 2,
    h = b.half,
    phi = Math.atan2(b.s, b.c)
  const depth = high ? 1.836 : 0.923,
    median = w >= 12.5
  const apron = h + b.ramp - 4.47
  g.ground(b.x, b.z, b.width, 2 * apron, 0.003, 0x858480, types.concrete, phi)
  g.ground(b.x, b.z, b.width, h * 2, -0.519, 0x91918c, types.concrete, phi)
  const n = Math.ceil((h * 2) / 3.976)
  const post = (u: number, v: number, y: number, width: number, color: number) => {
    const [x, z] = b.local(u, v)
    g.box(x, y, z, width, 0.191, 0.243, color, phi)
  }
  for (const s of sides) {
    const u = s * (w - 0.077),
      t = s * (w - 0.429)
    const low = (u: number, v: number) => {
      const [x, z] = b.local(u, v)
      return Math.min(-0.726, elevation(x, z) - b.surface(x, z) - 0.19)
    }
    // Formwork, sidewalk parapets and galvanized steel pipe rails.
    for (let i = 0; i < n; i++) {
      const v = ((i * 2) / n - 1) * h,
        k = (((i + 1) * 2) / n - 1) * h
      const rib = (a: number, y: number, q: number, l: number, col: number) =>
        g.quad(p(a, y, v), p(a, y, k), p(q, l, k), p(q, l, v), col)
      rib(u, -0.517, u, 0.594, concrete)
      rib(u, 0.594, t, 0.594, edge)
      rib(t, 0.594, t, 0.02, concrete)
      rib(u, -0.469, t - s * 0.653, -0.617, shade)
      const y = high ? 1.348 : 1.091
      g.rod(p(t, 0.543, v), p(t, y + 0.041, v), 0.071, steel, 5)
      for (const a of [0.867, y]) g.rod(p(t, a, v), p(t, a, k), 0.052, silver, 5)
      if (i % 4 === 0 && median) {
        post(t, v, 0.536, 0.172, 0xe5c98e)
        post(t, v, 0.117, 0.201, 0x92938e)
      }
    }
    // Continuous shoulders and retaining wings where the raised surface
    // meets the cut. These leave the lower valley path fully traversable.
    for (const end of sides) {
      const segments = Math.ceil((apron - h) / 2.575)
      for (let i = 0; i < segments; i++) {
        const a = end * (h + (i * (apron - h)) / segments),
          z = end * (h + ((i + 1) * (apron - h)) / segments)
        g.quad(
          p(u, 0.006, a),
          p(u, 0.006, z),
          p(u, low(u, z), z),
          p(u, low(u, a), a),
          concrete,
          types.panel,
          2.55,
          2.1,
        )
      }
    }
    const v = s * (h - 0.377)
    for (let a = -w; a < w - 0.005; a += 1.872) {
      const k = Math.min(w, a + 1.872)
      g.quad(
        p(a, 0.005, v),
        p(k, 0.005, v),
        p(k, low(k, v), v),
        p(a, low(a, v), v),
        0xa39b8b,
        types.panel,
        k - a,
        3.62,
      )
      const q = b.local((a + k) / 2, v),
        gap = b.surface(...q) - elevation(...q)
      if (high && gap > 2.11)
        world.obstacle({
          p: [b.local(a, v - 0.131), b.local(a, v + 0.131), b.local(k, v + 0.131), b.local(k, v - 0.131)],
          height: gap - 0.4,
        })
    }
    if (median) {
      for (let v = -h + 8; v < h; v += 31.68) {
        const mast = s * (w - 1.04)
        const [a, z] = b.local(mast, v)
        g.cylinder(a, 0, z, 0.19, 0.53, concrete)
        g.cylinder(a, 0.39, z, 0.116, 8.804, steel, 7, 0.061)
        g.rod(p(mast, 8.486, v), p(mast - 2.263 * s, 9.314, v), 0.072, steel, 5)
        const [x, r] = b.local(mast - 2.405 * s, v)
        g.box(x, 9.345, r, 1.006, 0.147, 0.379, steel, phi)
        g.box(x, 9.239, r, 0.798, 0.077, 0.324, 0xfff5d9, phi, types.glow)
      }
    }
  }
  // Long twin decks on broad paired concrete piers, as visible in the
  // 1982 City of Mississauga design awards photograph of the Credit crossing.
  const beams = Math.ceil((b.width - 2.21) / (high ? 3.68 : 2.339))
  for (let i = 0; i <= beams; i++) {
    const u = (w - 1.511) * ((2 * i) / beams - 1)
    const [x, z] = b.local(u, 0)
    g.box(x, -(depth + 0.427) * 0.5, z, high ? 0.568 : 0.231, depth - 0.407, 2 * h, shade, phi)
    g.box(x, -depth, z, high ? 1.266 : 0.542, 0.213, 2 * h, 0x93918c, phi)
  }
  if (!high) return
  const long = h > 150
  const supports = long ? [-157, -118, -79, -40, -1, 45, 88, 128, 166] : [-34, 0, 34]
  for (const v of supports) {
    for (const s of sides) {
      const u = s * w * 0.499
      const [x, z] = b.local(u, v)
      const ht = b.surface(x, z) - elevation(x, z)
      if (ht < depth + 0.713) continue
      g.box(x, -depth - 0.566, z, w - 1.639, 1.146, 1.767, concrete, phi)
      // Each shaft stops at the actual bank or river bed.
      for (const side of sides) {
        const t = u + side * w * 0.216,
          [a, c] = b.local(t, v)
        const height = b.surface(a, c) - elevation(a, c)
        if (height < depth + 1.24) continue
        const low = -height - 0.439,
          top = -depth - 0.937
        g.box(a, (low + top) / 2, c, 1.587, top - low, 1.373, 0xb8b3a7, phi, types.concrete)
        g.box(a, low + 0.477, c, 2.886, 1.292, 2.709, 0x8c897f, phi, types.concrete)
        world.obstacle({
          p: [
            b.local(t - 0.818, v - 0.7),
            b.local(t + 0.818, v - 0.7),
            b.local(t + 0.818, v + 0.7),
            b.local(t - 0.818, v + 0.7),
          ],
          height: height + top,
        })
      }
    }
  }
}

function timber(g: Batch, b: Bridge, truss: boolean, knots: Point[]) {
  const p = vertex(b),
    w = b.width / 2,
    h = b.half
  const mat = truss ? 0xb9aa97 : 0x99836a,
    edge = truss ? rust : rail
  const ends = knots.length ? knots.map((q) => q[0]) : [-h, h]
  const strip = (u: number, r: number, a: number, c: number, y: number, col: number) =>
    g.quad(p(u, y, a), p(u, y, c), p(r, y, c), p(r, y, a), col, types.panel, c - a, r - u)
  for (const s of sides) {
    const v = (h + b.ramp - 4.42) * s
    strip(-w, w, h * s, v, 0.003, 0xa69f92)
  }
  for (let j = 1; j < ends.length; j++) {
    const r = ends[j - 1],
      t = ends[j],
      n = Math.ceil((t - r) / 0.283)
    strip(-w, w, r, t, -0.192, 0x75614e)
    // Crosswise boards sit just over the generic path overlay.
    for (let i = 0; i < n; i++) {
      const a = r + ((t - r) * i) / n,
        c = r + ((t - r) * (i + 1)) / n
      strip(-w, w, a, c - 0.009, 0.111, i % 3 === 0 ? 0xb19d86 : mat)
      for (const s of sides)
        if (i % 3 === 0) {
          const u = s * (w - 0.36)
          strip(u - 0.021, u + 0.021, a + 0.083, a + 0.127, 0.117, 0x766654)
        }
    }
    for (const s of sides) {
      const u = s * (w - 0.093),
        k = s * (w - 0.234)
      g.quad(p(u, -0.23, r), p(u, -0.23, t), p(u, 0.177, t), p(u, 0.177, r), edge)
      const n = Math.ceil((t - r) / (truss ? 1.712 : 2.221))
      for (let i = 0; i < n; i++) {
        const a = r + ((t - r) * i) / n,
          c = r + ((t - r) * (i + 1)) / n
        g.rod(p(k, 0.118, a), p(k, 1.291, a), truss ? 0.047 : 0.074, edge, 4)
        if (truss)
          g.quad(
            p(k, 0.183, a),
            p(k, 0.183, c),
            p(k, 1.246, c),
            p(k, 1.246, a),
            chestnut,
            types.fence,
            c - a,
            1.318,
          )
        for (const d of [0.285, 0.835, 1.278]) g.rod(p(k, d, a), p(k, d, c), d > 1 ? 0.061 : 0.042, edge, 4)
        if (!truss && i % 3 === 0) {
          const [x, z] = b.local(k, a),
            base = elevation(x, z) - b.surface(x, z)
          if (base < -0.246) g.rod(p(k, -0.149, a), p(k, base - 0.253, a), 0.115, 0x5f5144, 7)
        }
      }
    }
  }
  if (!truss) return
  // Through-truss over the Credit at Erindale Park. A pair of Warren
  // trusses and lattice roof braces match Commons 139053164 and 31554881.
  const n = 18,
    top = 3.941
  for (let j = 0; j < n; j++) {
    const a = h * ((2 * j) / n - 1),
      c = h * ((2 * (j + 1)) / n - 1)
    for (const side of sides) {
      const u = (w - 0.148) * side
      const y = j % 2 ? 0.014 : top,
        k = j % 2 ? top : 0.014
      g.rod(p(u, y, a), p(u, k, c), 0.113, rust, 4)
      g.rod(p(u, top, a), p(u, top, c), 0.153, chestnut, 4)
      g.rod(p(u, -0.234, a), p(u, -0.234, c), 0.219, chestnut, 4)
      if (j === 0 || j === n - 1) {
        const v = j ? c : a
        g.rod(p(u, 0.007, v), p(u, top, v), 0.155, rust, 4)
      }
      g.rod(p(u, top, a), p(-u, top, c), 0.069, rust, 4)
    }
    g.rod(p(-w + 0.14, top, a), p(w - 0.14, top, a), 0.112, rust, 4)
    g.rod(p(-w + 0.14, -0.261, a), p(w - 0.14, -0.261, a), 0.101, rail, 4)
  }
}

function stoneArch(g: Batch, b: Bridge) {
  // Lislehurst's Wilson Pond Bridge is a short masonry arch, not a roofed
  // trail bridge. Trace the curved opening and exposed tapered stone voussoirs.
  const p = vertex(b),
    w = 0.616,
    h = b.half
  const q = (u: number, y: number, v: number): V => {
    const [x, z] = b.local(u, v)
    return p(u, 130.345 + y - 150 - b.surface(x, z), v)
  }
  const n = 24
  for (let j = 0; j < n; j++) {
    const a = ((2 * j) / n - 1) * h,
      c = ((2 * (j + 1)) / n - 1) * h
    const cap = (v: number) => 0.594 + 0.846 * (1 - (v / h) ** 2)
    const inner = (v: number) => (Math.abs(v) < 1.752 ? 1.147 * Math.sqrt(1 - (v / 1.752) ** 2) : -0.211)
    g.quad(
      q(-w, cap(a), a),
      q(w, cap(a), a),
      q(w, cap(c), c),
      q(-w, cap(c), c),
      0xb6ab90,
      types.concrete,
      1.2,
      c - a,
    )
    g.quad(q(-w, inner(a), a), q(w, inner(a), a), q(w, inner(c), c), q(-w, inner(c), c), 0x685d52)
    for (const s of sides) {
      const u = s * w
      g.quad(
        q(u, inner(a), a),
        q(u, inner(c), c),
        q(u, cap(c), c),
        q(u, cap(a), a),
        0x948975,
        types.concrete,
        c - a,
        1.2,
      )
      g.rod(q(u, cap(a), a), q(u, cap(c), c), 0.054, 0xbaa98a, 4)
      const stone = (i: number, dr: number) =>
        q(u * 1.033, (1.151 + dr) * Math.sin(i), (1.755 + dr) * Math.cos(i))
      const theta = (j * Math.PI) / n,
        phi = ((j + 0.944) * Math.PI) / n
      g.quad(
        stone(theta, 0),
        stone(phi, 0),
        stone(phi, 0.207),
        stone(theta, 0.207),
        j % 2 ? 0xa2967d : 0x877f6d,
      )
    }
  }
}
