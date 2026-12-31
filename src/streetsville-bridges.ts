import { facade } from './architecture.ts'
import type { Bridge } from './bridges.ts'
import { Batch, types, type V } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, Road, World } from './world.ts'

// OSM centreline endpoints, paved width including mapped footways, centre
// height (metres above sea level) and grade along the mapped crossing.
// For the short paths obscured by canopy, use the two DTM landings.
type Crossing = [string, Point, Point, number, number, number]
export function streetsvilleBridges(Span: typeof Bridge): Bridge[] {
  const spans: Crossing[] = [
    ['Main Street', [-3915.5, 3653], [-3887, 3614.5], 15.45, 150.36, 0.0105],
    ['Thomas Street', [-4649, 3650.5], [-4622.5, 3650.5], 21.6, 153.98, 0],
    ['Tannery Street', [-4656.5, 3956.75], [-4633, 3954.75], 12.5, 156.64, 0.004],
    ['Britannia Road West', [-3647.5, 4901.3], [-3521, 4904.8], 24, 158.72, 0.006],
    ['Streetsville Memorial Park', [-4083, 3339.5], [-4054, 3344.5], 3.8, 145.72, 0.003],
    ['Mullet Creek', [-4671, 3204.5], [-4654, 3204.5], 4.3, 151.61, 0.008],
    ['Mullet Creek', [-4577, 4592], [-4564.5, 4588.5], 3.15, 158.63, -0.038],
    ['Barbertown Road', [-3869.5, 2150], [-3836, 2141.5], 5.9, 136.55, -0.015],
    ['Credit Valley Trail', [-3459.5, 2496.5], [-3449, 2502.5], 3.1, 144.48, 0.014],
  ]

  class Deck extends Span {
    slope: number
    constructor([name, a, b, width, height, slope]: Crossing) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1]
      super(
        name,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        Math.atan2(dx, dz),
        width,
        Math.hypot(dx, dz),
        name === 'Britannia Road West' ? 46 : 27,
        height,
      )
      this.slope = slope
    }
    // Evaluate the three terrain vertices, so asphalt, markings, handrails
    // and tyre contact share the same plane all the way onto the approach.
    private grade = (x: number, z: number, h: number) => {
      const v = this.along(x, z)
      const t = Math.min(1, Math.max(0, (Math.abs(v) - this.half - 6) / (this.ramp - 12)))
      return h + Math.max(0, this.level + v * this.slope - h) * (1 - t * t * (3 - 2 * t))
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.grade)
    }
    carries(r: Road) {
      if (
        (this.name === 'Britannia Road West' && r.name === 'Britannia Trail') ||
        (this.name === 'Main Street' && r.name === 'Bristol Road West')
      )
        return super.carries({ ...r, name: this.name })
      return super.carries(r)
    }
    buildDeck(g: Batch) {
      const f = facade(g, this.x, this.z, Math.atan2(this.s, this.c))
      const { p, box } = f
      const road = this.width > 8,
        w = this.width / 2,
        h = this.half
      const rail = road ? 0x47585c : 0x553c33
      const web = road ? 0x66747a : 0x614535
      const depth = road ? 1.05 : 0.48
      box(0, -depth / 2 + 0.002, 0, this.width, depth, h * 2, road ? 0xc6bdae : 0x958773, types.concrete)
      const n = Math.ceil((h * 2) / 2.62)
      // Graded approach wings leave the passage below the bridge open. The
      // Culham Trail passes beneath Britannia to the west of the main river.
      for (const side of [-1, 1]) {
        const u = side * (w - 0.16)
        box(u, -depth * 0.55, 0, 0.39, 0.8 * depth, h * 2, web)
        box(u, 0.059, 0, 0.27, 0.182, h * 2, road ? 0xc9c4bb : 0x75604a)
        for (let j = 0; j < n; j++) {
          const a = h * ((j * 2) / n - 1),
            b = h * (((j + 1) * 2) / n - 1)
          g.quad(p(u, 0.16, a), p(u, 0.16, b), p(u, 1.18, b), p(u, 1.18, a), rail, types.fence, 3, 1.8)
          box(u, 0.648, a, 0.086, 1.19, 0.086, rail)
        }
        box(u, 0.648, h, 0.086, 1.19, 0.086, rail)
        for (const y of [0.17, 1.18]) box(u, y, 0, 0.092, 0.073, 2 * h, rail)
        for (const along of [-h + 0.53, h - 0.53]) {
          box(u, -0.29, along, 0.48, 1.94, 1.24, 0xb5aa98, types.concrete)
          box(u, 0.74, along, 0.52, 0.13, 1.29, 0xcbc6b9)
        }
        const v = side * (h - 0.55)
        const [x, z] = this.local(0, v)
        const height = Math.max(depth + 0.08, this.surface(x, z) - elevation(x, z) + 0.3)
        box(0, -height * 0.5, v, this.width - 0.48, height, 0.84, 0xa39a8f, types.concrete)
      }
      for (let u = -w + 1; u < w; u += 1.95) box(u, -depth - 0.11, 0, 0.26, 0.25, 2 * h, web)
      if (this.name === 'Britannia Road West') {
        for (const v of [-21, 21]) {
          box(0, -1.33, v, this.width - 0.73, 0.66, 1.64, 0xbcb5ae, types.concrete)
          for (const u of [-9, -3, 3, 9]) {
            const [x, z] = this.local(u, v)
            g.cylinder(x, -8.1, z, 0.64, 6.54, 0xb4ada5, 10, 0.71, types.concrete)
          }
        }
      }
      if (this.name === 'Barbertown Road' || this.name === 'Streetsville Memorial Park')
        walkwayTruss(g, this, this.name === 'Barbertown Road')
    }
  }
  return spans.map((spec) => new Deck(spec))
}

// The 1898 Barbertown bridge has a 28 m pin-connected Pratt through truss.
// The park footbridge has a much lower truss alongside the trail.
function walkwayTruss(g: Batch, b: Bridge, pratt: boolean) {
  const { box, p } = facade(g, b.x, b.z, Math.atan2(b.s, b.c))
  const iron = pratt ? 0x494442 : 0x714634
  const span = pratt ? 28 : b.half * 2,
    w = b.width / 2 - 0.13
  const high = pratt ? 4.41 : 1.97
  const count = pratt ? 6 : 10
  const v = (i: number) => span * (i / count - 0.5)
  for (const side of [-1, 1]) {
    const u = side * w
    for (let i = 0; i < count; i++) {
      const left = v(i),
        right = v(i + 1)
      if (!pratt || i > 0) box(u, (high - 0.23) / 2, left, 0.13, high + 0.23, 0.13, iron)
      const a = pratt ? i < count / 2 : i % 2 === 0
      if (!pratt || (i > 0 && i < count - 1)) {
        g.rod(p(u, a ? high : -0.12, left), p(u, a ? -0.12 : high, right), 0.061, iron, 5)
        box(u, high, (left + right) / 2, 0.16, 0.192, right - left, iron)
      } else {
        g.rod(p(u, a ? -0.12 : high, left), p(u, a ? high : -0.12, right), 0.142, iron, 6)
      }
      if (side === 1 && pratt && i > 0) {
        box(0, high, left, w * 2, 0.15, 0.24, iron)
        if (i < count - 1)
          for (const s of [-1, 1]) g.rod(p(s * w, high, left), p(-s * w, high, right), 0.048, iron, 5)
      }
    }
  }
}

// From HistoricBridges.org, Streetsville Mill Railway Bridge. One ten-panel
// span has a curved lower chord, the other a deeper straight Warren truss.
// The original stone supports were extended in concrete for the second track.
function railBridge(g: Batch, world: World, overRiver: boolean) {
  const [a, b, c, d] = overRiver ? [-3987.5, 2562, -3909.25, 2522.75] : [-4317.25, 4858.75, -4303.38, 4911]
  const x = (a + c) / 2,
    z = (b + d) / 2,
    half = Math.hypot(c - a, d - b) / 2,
    yaw = Math.atan2(c - a, d - b)
  const tracks = overRiver ? [-2.14, 2.14] : [-6.54, -2.63, 1.94, 6.39]
  const w = overRiver ? 4.34 : 8.74
  const { p, box } = facade(g, x, z, yaw)
  const level = (overRiver ? 150.25 : 166.935) - 150
  const rise = level - elevation(x, z),
    slope = (overRiver ? 0.07 : 0.23) / (2 * half)
  const first = g.positions.length
  const iron = 0x51423c,
    flange = 0x423a36
  const plan = (u: number, v: number): Point => {
    const [px, , pz] = p(u, 0, v)
    return [px, pz]
  }
  const beam = (u: number, y: number, v: number): V => p(u, rise + y, v)
  const n = Math.ceil((half * 2) / 0.68)
  const truss = 19.05
  for (const track of tracks) {
    box(track, rise - 0.18, 0, 3.9, 0.33, 2 * half, 0x5a5048)
    for (let i = 0; i < n; i++)
      box(track, rise + 0.012, ((i * 2 + 1) / n - 1) * half, 2.64, 0.067, 0.18, 0x4b3e34)
    for (const side of [-1, 1]) {
      box(track + side * 0.7175, rise + 0.093, 0, 0.075, 0.109, 2 * half, 0xafaead)
      const u = track + side * 1.44
      const section = overRiver ? half - truss : half * 2
      for (const v of overRiver ? [-half + section / 2, half - section / 2] : [0]) {
        box(u, rise - 0.76, v, 0.14, 1.13, section, iron)
        box(u, rise - 1.3, v, 0.39, 0.13, section, flange)
      }
      if (!overRiver) continue
      const lower = (t: number) => (track > 0 ? -4.45 : -2.1 - 2.3 * Math.sin(t * Math.PI))
      for (let j = 0; j < 10; j++) {
        const start = truss * (j / 5 - 1),
          end = start + truss / 5
        const l = beam(u, lower(j / 10), start),
          r = beam(u, lower((j + 1) / 10), end)
        const top = beam(u, -0.36, start),
          tip = beam(u, -0.36, end)
        g.rod(l, r, 0.136, iron, 5)
        g.rod(top, l, 0.091, iron, 5)
        g.rod(j % 2 ? top : l, j % 2 ? r : tip, 0.108, iron, 5)
        if (side === 1) box(track, rise + lower(j / 10), start, 2.9, 0.131, 0.122, iron)
      }
      g.rod(beam(u, -0.36, truss), beam(u, lower(1), truss), 0.091, iron, 5)
    }
  }
  const obstacle = (a: number, b: number, lower: number, upper: number) =>
    world.obstacle({
      p: [plan(-w, a), plan(w, a), plan(w, b), plan(-w, b)],
      height: upper,
      minHeight: lower,
    })
  for (const side of [-1, 1]) {
    const u = side * (w - 0.13)
    for (const h of [0.51, 1.06]) box(u, rise + h, 0, 0.054, 0.051, 2 * half, 0x7e7c74)
    const panels = Math.ceil(half)
    for (let j = 0; j <= panels; j++)
      box(u, rise + 0.39, half * ((2 * j) / panels - 1), 0.054, 1.36, 0.063, 0x726d68)
    for (const v of overRiver ? [side * (half - 0.86), side * truss] : [side * (half - 0.86)]) {
      const top = rise - (Math.abs(v) === truss ? 4.45 : 1.28)
      for (const wing of [-1, 1])
        box(
          wing * w * 0.5,
          (top - 0.37) / 2,
          v,
          w - 0.02,
          top + 0.37,
          1.65,
          0xaaa090,
          wing < 0 && overRiver ? types.limestone : types.concrete,
        )
      box(0, top - 0.23, v, 2 * w + 0.4, 0.46, 2.05, 0xbcb4a7)
      obstacle(v - 1, v + 1, 0, Math.max(0.1, level - elevation(...plan(0, v))))
    }
  }
  for (let i = 0; i < 28; i++) {
    const a = half * (i / 14 - 1),
      b = half * ((i + 1) / 14 - 1)
    const v = (a + b) / 2,
      h = level + slope * v - elevation(...plan(0, v))
    const depth = overRiver && Math.abs(v) < truss ? 4.54 : 1.35
    if (h > depth + 0.1) obstacle(a, b, h - depth, h + 0.13)
  }
  for (let i = first; i < g.positions.length; i += 3) {
    if (g.positions[i + 1] <= 0.22) continue
    const v = (g.positions[i] - x) * Math.sin(yaw) + (g.positions[i + 2] - z) * Math.cos(yaw)
    g.positions[i + 1] += v * slope
  }
  g.foundation(first, x, z)
}

export function streetsvilleRail(g: Batch, world: World, ix: number, iz: number) {
  if (ix === -5 && iz === 4) railBridge(g, world, false)
  if (ix === -4 && iz === 2) railBridge(g, world, true)
}
