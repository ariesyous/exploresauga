import { facade } from './architecture.ts'
import type { Bridge } from './bridges.ts'
import { type Batch, types } from './geometry.ts'
import survey from './meadowvale-survey.json' with { type: 'json' }
import { elevation } from './terrain.ts'
import type { Point, Road, Shape, World } from './world.ts'

// A level mesh meets the banks independently of the 4 m terrain triangles.
// Use the always-loaded central grid as a low, stable foundation reference.
export function meadowvaleWater(g: Batch, s: Shape & { id: number }) {
  const level = s.id === 32844332 ? 190.91 : s.id === 52875867 ? 181.32 : undefined
  if (level === undefined) return false
  const start = g.positions.length
  g.polygon(s, level - 150 - elevation(0, 0) - 0.008, 0x3d99b9, types.water)
  g.foundation(start, 0, 0)
  return true
}

// Shared with scripts/meadowvale_terrain.py. For an OSM tunnel the two
// endpoints run along the low trail. Its upper road is perpendicular.
// For trails and roads the endpoints run along the elevated centreline.
// Widths include sidewalks. Deck height is measured above sea level.
type Survey = [string, Point, Point, number, number, number, ...number[]]
type Kind = 'tunnel' | 'trail' | 'road'

export function meadowvaleBridges(Span: typeof Bridge): Bridge[] {
  class Crossing extends Span {
    kind: Kind
    grade: number
    lower: number
    constructor([name, a, b, width, altitude, grade]: Survey, kind: Kind) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz)
      const cut = kind === 'tunnel'
      const sign = (Math.abs(dz) > Math.abs(dx) ? dz : -dx) < 0 ? -1 : 1
      const yaw = cut ? Math.atan2(sign * dz, -sign * dx) : Math.atan2(dx, dz)
      super(
        name,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        yaw,
        cut ? length + 3.4 : width,
        cut ? 10.8 : length,
        cut ? 21 : name === 'Erin Mills Parkway' ? 132 : kind === 'road' ? 34 : 30,
        altitude,
      )
      this.kind = kind
      this.lower = cut ? width - 150 : 0
      this.grade = grade
    }
    private rampGrade = (x: number, z: number, ground: number) => {
      const v = this.along(x, z)
      const parkway = this.name === 'Erin Mills Parkway'
      const ramp = parkway && v < 0 ? 34 : this.ramp
      if (
        Math.abs(this.across(x, z)) > this.width / 2 + (parkway ? 25 : 6) ||
        Math.abs(v) > this.half + ramp - 5
      )
        return ground
      const hold = parkway && v > 0 ? 15 : 4
      const t = Math.max(0, Math.min(1, (Math.abs(v) - this.half - hold) / (ramp - 5 - hold)))
      let target = this.level + v * this.grade
      if (this.kind === 'trail' && this.half > 12)
        target -= 0.5 * Math.min(1, (v / this.half) ** 2) + 0.065 * Math.max(0, Math.abs(v) - this.half)
      if (parkway) target -= 0.00012 * v * v
      return ground + Math.max(0, target - ground) * (1 - t * t * (3 - 2 * t))
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.rampGrade)
    }
    carries(r: Road) {
      if (r.kind === 'rail' || r.layer === -1) return false
      if (this.kind === 'trail') {
        if (!['cycleway', 'path', 'footway'].includes(r.kind)) return false
        // Curving approaches do not necessarily point in the direction
        // of the bridge at their far end.
        return r.p.some(([x, z]) => this.contains(x, z))
      }
      if (r.name !== this.name && (r.name || !['footway', 'path'].includes(r.kind))) return false
      // Some arterial roads have no vertex at a trail tunnel. Test each
      // segment at the closest point along the deck instead.
      for (let j = 1; j < r.p.length; j++) {
        const a = r.p[j - 1],
          b = r.p[j]
        const v = this.along(...a),
          dv = this.along(...b) - v
        const u = this.across(...a),
          du = this.across(...b) - u
        if (Math.abs(dv) < Math.max(0.01, Math.abs(du))) continue
        const t = Math.max(0, Math.min(1, -v / dv))
        if (Math.abs(v + dv * t) < this.half + this.ramp && Math.abs(u + du * t) < this.width / 2) return true
      }
      return false
    }
    buildDeck(g: Batch, world: World) {
      if (this.kind === 'tunnel') tunnel(g, world, this, this.level - this.lower)
      else if (this.kind === 'trail') walkway(g, this)
      else overpass(g, this)
    }
  }
  return (['tunnel', 'trail', 'road'] as const).flatMap((kind) =>
    (survey[(kind + 's') as keyof typeof survey] as Survey[]).map((row) => new Crossing(row, kind)),
  )
}

function tunnel(g: Batch, world: World, b: Bridge, depth: number) {
  const { box } = facade(g, b.x, b.z, Math.atan2(b.s, b.c))
  const width = b.width,
    h = b.half
  // Cast concrete ceiling, retaining walls, continuous edge beams and a
  // shallow light recess along the pedestrian passage.
  box(0, -0.205, 0, width, 0.416, 2 * h, 0xbcb8b1, types.concrete)
  for (const side of [-1, 1]) {
    const v = side * 3.2
    box(0, -depth * 0.57, v, width, depth * 0.99, 0.42, 0xa29c8e, types.panel)
    box(0, -0.48, v * 0.94, width, 0.32, 0.25, 0x7f786b)
    const end = side * (width / 2 - 0.21)
    box(end, -0.13, 0, 0.52, 0.91, 2 * h + 0.2, 0xbcb7ab, types.concrete)
    for (let i = -2; i <= 2; i++) box(end, 0.73, (i * h) / 2, 0.068, 0.91, 0.068, 0x394848)
    for (const height of [0.59, 0.89, 1.17]) box(end, height, 0, 0.07, 0.063, 2 * h, 0x364845)
    for (const dx of [-1, 1]) box(end, -depth * 0.54, dx * 3.28, 0.62, depth + 0.25, 0.64, 0xb8b4aa)
    world.obstacle({
      p: [
        b.local(-width / 2, v - 0.2),
        b.local(width / 2, v - 0.2),
        b.local(width / 2, v + 0.2),
        b.local(-width / 2, v + 0.2),
      ],
      height: depth - 0.25,
    })
  }
  for (let u = -8; u <= 8; u += 8) box(u, -0.46, 0, 0.93, 0.089, 0.28, 0xffe2aa, types.glow)
}

function walkway(g: Batch, b: Bridge) {
  const { p, box } = facade(g, b.x, b.z, Math.atan2(b.s, b.c))
  const w = b.width / 2,
    h = b.half
  const wide = h > 12,
    iron = wide ? 0x3d5759 : 0x654d3d
  const count = Math.ceil((h * 2) / 2.5),
    step = (2 * h) / count
  const high = wide ? 1.88 : 1.23
  box(0, -0.155, 0, b.width, 0.315, h * 2, wide ? 0xb8b5ac : 0xb19068, types.concrete)
  for (const side of [-1, 1]) {
    const u = side * (w - 0.12)
    box(u, -0.24, 0, 0.22, 0.52, h * 2, iron)
    for (const y of [0.13, high]) box(u, y, 0, 0.087, 0.11, 2 * h, iron)
    for (let j = 0; j < count; j++) {
      const a = step * j - h,
        c = a + step
      box(u, high / 2, a, 0.1, high, 0.111, iron)
      g.quad(p(u, 0.14, a), p(u, 0.14, c), p(u, high, c), p(u, high, a), iron, types.fence, 3, 1.8)
      if (wide) g.rod(p(u, j % 2 ? high : 0.15, a), p(u, j % 2 ? 0.15 : high, c), 0.058, iron, 5)
    }
    box(u, high / 2, h, 0.115, high, 0.115, iron)
    const v = side * (h - 0.6)
    const [x, z] = b.local(0, v)
    const toFloor = Math.max(0.6, b.surface(x, z) - elevation(x, z) + 0.24)
    box(0, -toFloor / 2, v, b.width + 0.23, toFloor, 0.77, 0xa39d90, types.concrete)
  }
}

function overpass(g: Batch, b: Bridge) {
  const { box } = facade(g, b.x, b.z, Math.atan2(b.s, b.c))
  const h = b.half,
    w = b.width / 2,
    steel = 0x777978
  box(0, -0.313, 0, b.width, 0.632, 2 * h, 0xb4afa5, types.concrete)
  for (let u = -w + 1; u < w; u += 2.3) {
    box(u, -0.86, 0, 0.13, 0.75, 2 * h, steel)
    box(u, -1.24, 0, 0.5, 0.135, 2 * h, 0x5e5f5f)
  }
  for (const side of [-1, 1]) {
    const end = side * (h - 0.74)
    const [x, z] = b.local(0, end)
    const lower = Math.max(1.35, b.surface(x, z) - elevation(x, z) + 0.41)
    box(0, -lower / 2, end, b.width - 0.32, lower, 1.06, 0xa19c94, types.concrete)
    const u = side * (w - 0.21)
    box(u, 0.04, 0, 0.45, 1.45, h * 2, 0xbab7b1, types.concrete)
    box(u, 0.99, 0, 0.092, 0.117, h * 2, 0x989f9f)
    const posts = Math.ceil(h * 0.6)
    for (let j = 0; j <= posts; j++) box(u, 0.84, h * ((2 * j) / posts - 1), 0.088, 0.38, 0.087, steel)
    if (b.name === 'Erin Mills Parkway') {
      // The Galt tracks cross west of centre. Leave their entire cutting
      // open beneath the span, as well as the adjacent creek channel.
      const v = side * 24
      box(0, -1.64, v, b.width - 0.8, 0.85, 1.6, 0xaaa79f, types.concrete)
      for (const col of [-11, -4, 4, 11]) {
        const [x, z] = b.local(col, v)
        g.cylinder(x, -10.34, z, 0.64, 8.37, 0xb4afa7, 10, 0.7, types.concrete)
      }
    }
  }
}

// Twin Galt Subdivision tracks above Derry Road. The railbed gains 0.51 m
// from south to north. The two roadway directions remain on the low DTM.
export function meadowvaleCrossings(g: Batch, world: World, ix: number, iz: number) {
  if (ix !== -6 || iz !== 7) return
  const x = -5225.75,
    z = 7927.625,
    yaw = Math.atan2(-17.5, 47.75),
    half = Math.hypot(17.5, 47.75) / 2
  const { p, box } = facade(g, x, z, yaw)
  const first = g.positions.length
  const level = 190.225 - 150,
    base = level - elevation(x, z)
  const plan = (u: number, v: number): Point => {
    const [a, , b] = p(u, 0, v)
    return [a, b]
  }
  box(0, base - 0.193, 0, 9.2, 0.37, 2 * half, 0x6b625d)
  for (const side of [-1, 1]) {
    const u = side * 2.14
    for (let j = 0; j < 76; j++)
      box(u, base + 0.022, ((j + 0.5) / 38 - 1) * half, 2.73, 0.069, 0.193, 0x53443d)
    for (const edge of [-1, 1]) {
      box(u + edge * 0.7175, base + 0.093, 0, 0.073, 0.116, 2 * half, 0xb1b3b0)
      box(u + edge * 1.12, base - 0.81, 0, 0.154, 1.22, 2 * half, 0x6c443a)
      box(u + edge * 1.12, base - 1.4, 0, 0.43, 0.119, 2 * half, 0x523934)
    }
    for (const y of [0.62, 1.15]) box(side * 4.5, base + y, 0, 0.059, 0.058, 2 * half, 0x8f9692)
    for (let j = -12; j <= 12; j++)
      box(side * 4.5, base + 0.56, (j * half) / 12, 0.071, 1.16, 0.073, 0x858883)
    const v = side * (half - 0.88)
    box(0, (base - 1.65) / 2, v, 9.4, base - 0.82, 1.15, 0xaea79c, types.concrete)
    box(0, base - 1.66, v, 9.7, 0.45, 1.73, 0xc2bcb2)
  }
  for (let i = 0; i < 20; i++) {
    const a = half * (i / 10 - 1),
      b = half * ((i + 1) / 10 - 1)
    const v = (a + b) / 2,
      h = level + (0.255 * v) / half - elevation(...plan(0, v))
    if (h > 0.16)
      world.obstacle({
        p: [plan(-4.63, a), plan(4.63, a), plan(4.63, b), plan(-4.63, b)],
        height: h + 0.19,
        minHeight: i === 0 || i === 19 ? 0 : Math.max(0, h - 1.45),
      })
  }
  for (let i = first; i < g.positions.length; i += 3) {
    if (g.positions[i + 1] <= 0.22) continue
    const v = (g.positions[i] - x) * Math.sin(yaw) + (g.positions[i + 2] - z) * Math.cos(yaw)
    g.positions[i + 1] += (0.255 * v) / half
  }
  g.foundation(first, x, z)
}
