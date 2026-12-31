// Road, trail and rail spans around Clarkson. All geometry shares the
// Oakville Subdivision centreline and vertical controls in clarkson_terrain.py.
import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import survey from './clarkson-go-survey.json' with { type: 'json' }
import { elevation } from './terrain.ts'
import type { Point, Road, Shape, World } from './world.ts'

type Control = [number, number, number]
type SpanSpec = [string, string, number, number, number, Control, Control]
export function platformZ(x: number, island: boolean) {
  return island ? -5993.477 + 0.0453 * (x + 6000) : -6007.021 + 0.0441 * (x + 6000)
}
const ponds = new Map(survey.ponds as [number, number][])
const sides = [-1, 1]
const concrete = 0xb7b3a8,
  silver = 0xb6bfc0,
  dark = 0x384143
const ease = (t: number) => {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

export function clarksonWater(g: Batch, water: Shape & { id: number }) {
  const h = ponds.get(water.id)
  if (h === undefined) return false
  const anchor: Point = [-4622, -7325],
    first = g.positions.length
  g.polygon(water, h - 150 - elevation(...anchor) - 0.007, 0x508b9a, types.water)
  g.foundation(first, ...anchor)
  return true
}

export function clarksonBridges(Span: typeof Bridge): Bridge[] {
  class Overpass extends Span {
    kind: string
    sag: number
    gradient: number
    bend?: Point
    constructor([name, kind, w, ramp, sag, a, b]: SpanSpec) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz)
      super(name, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dx, dz), w, len, ramp, (a[2] + b[2]) / 2)
      this.sag = sag
      this.gradient = (b[2] - a[2]) / len
      this.kind = kind
      // The long Nine Creeks crossing leaves the west bank at an angle
      // before turning east. Keep the OSM centreline between the railings.
      if (name === 'Nine Creeks Trail' && len > 70)
        this.bend = [super.across(-4755, -5367), super.along(-4755, -5367)]
    }
    private shift(v: number) {
      if (!this.bend || Math.abs(v) > this.half) return 0
      const [offset, turn] = this.bend
      return offset * (v < turn ? (this.half + v) / (this.half + turn) : (this.half - v) / (this.half - turn))
    }
    across(x: number, z: number) {
      return super.across(x, z) - this.shift(this.along(x, z))
    }
    local(u: number, v: number) {
      return super.local(u + this.shift(v), v)
    }
    private grade = (x: number, z: number, ground: number) => {
      const t = this.along(x, z),
        d = Math.abs(t) - this.half
      if (d >= this.ramp - 5.7 || Math.abs(this.across(x, z)) > this.width / 2 + 7) return ground
      const weight = ease((this.ramp - 5.7 - d) / (this.ramp - 9.7))
      const ridge = this.sag * Math.max(0, 1 - (t / this.half) ** 2)
      return ground + Math.max(0, this.level + this.gradient * t + ridge - ground) * weight
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.grade)
    }
    carries(r: Road) {
      if (r.kind === 'rail') return false
      const path = ['cycleway', 'footway', 'path', 'pedestrian', 'steps'].includes(r.kind)
      if (this.kind === 'path' && !path) return false
      if (this.kind === 'access' && !path && r.kind !== 'service') return false
      if (!path && this.kind === 'road' && r.name !== this.name) return false
      if (this.kind === 'highway' && r.kind !== 'motorway' && r.kind !== 'motorway_link') return false
      if (this.kind === 'boulevard' && !path && r.name !== this.name && r.kind !== 'motorway_link')
        return false
      // Work segment by segment: interchange ramps curve away from the
      // elevated mainline. A distant endpoint can have a different bearing.
      for (let i = 1; i < r.p.length; i++) {
        const a = r.p[i - 1],
          b = r.p[i]
        if (!this.contains(...a) && !this.contains(...b)) continue
        if (
          Math.abs(this.along(...a) - this.along(...b)) >
          Math.abs(this.across(...a) - this.across(...b)) * 1.25
        )
          return true
      }
      return false
    }
    buildDeck(g: Batch, world: World) {
      const length = this.half,
        walk = this.kind === 'path',
        main = this.kind === 'highway' || this.kind === 'boulevard'
      const depth = walk ? 0.44 : main ? 1.19 : 0.839,
        w = this.width / 2
      const n = Math.ceil((length * 2) / (walk ? 2.04 : 3.44))
      const p = (u: number, h: number, v: number): V => {
        const [x, z] = this.local(u, v)
        return [x, h, z]
      }
      const base = (u: number, v: number) => {
        const q = this.local(u, v)
        return Math.min(-depth, elevation(...q) - this.surface(...q) - 0.21)
      }
      const angle = Math.atan2(this.s, this.c)
      const apron = this.half + this.ramp - 5.7
      const slab = (half: number, y: number, color: number) => {
        if (!this.bend) g.ground(this.x, this.z, this.width, 2 * half, y, color, types.concrete, angle)
        else {
          const knots = [-half, -length, this.bend[1], length, half]
          for (let j = 1; j < knots.length; j++) {
            const a = knots[j - 1],
              b = knots[j]
            if (a !== b)
              g.quad(
                p(-w, y, a),
                p(w, y, a),
                p(w, y, b),
                p(-w, y, b),
                color,
                types.concrete,
                this.width,
                b - a,
              )
          }
        }
      }
      slab(apron, 0.001, walk ? 0xb9b4a3 : 0x827e78)
      // Conceal the embankment at the outer shoulders where a vertical
      // profile blends gradually into the natural road.
      for (const side of sides) {
        const u = side * (w - 0.08),
          r = u - side * 0.21
        for (const end of sides) {
          const count = Math.ceil((apron - length) / 2.1)
          for (let j = 0; j < count; j++) {
            const a = end * (length + ((apron - length) * j) / count)
            const b = end * (length + ((apron - length) * (j + 1)) / count)
            g.quad(
              p(u, 0.01, a),
              p(u, 0.01, b),
              p(u, base(u, b), b),
              p(u, base(u, a), a),
              0xada699,
              types.concrete,
              2.1,
              1.9,
            )
          }
        }
        for (let j = 0; j < n; j++) {
          const a = length * ((j * 2) / n - 1),
            b = length * (((j + 1) * 2) / n - 1)
          g.quad(
            p(u, -depth, a),
            p(u, -depth, b),
            p(u, 0.181, b),
            p(u, 0.181, a),
            0xaaa296,
            types.concrete,
            b - a,
            depth,
          )
          g.quad(p(u, 0.181, a), p(u, 0.181, b), p(r, 0.181, b), p(r, 0.181, a), 0xcac5be)
          if (walk) {
            g.quad(
              p(r, 0.132, a),
              p(r, 0.132, b),
              p(r, 1.18, b),
              p(r, 1.18, a),
              0x475155,
              types.fence,
              b - a,
              1.38,
            )
            g.rod(p(r, 0.061, a), p(r, 1.196, a), 0.067, dark, 5)
            for (const h of [0.179, 1.187]) g.rod(p(r, h, a), p(r, h, b), 0.052, silver, 5)
          } else {
            const y = main ? 0.834 : 0.529
            g.quad(p(r, 0.011, a), p(r, 0.011, b), p(r, y, b), p(r, y, a), concrete)
            g.quad(p(u, 0.18, a), p(u, 0.18, b), p(u, y, b), p(u, y, a), 0xa5a195)
            g.quad(p(u, y, a), p(u, y, b), p(r, y, b), p(r, y, a), 0xccc7bc)
            g.rod(p(r, y, a), p(r, 1.138, a), 0.054, dark, 5)
            g.rod(p(r, 1.115, a), p(r, 1.115, b), 0.06, silver, 5)
          }
        }
      }
      // Bottom slab and prestressed beams. Only the end walls touch the
      // cut, leaving the lower carriageways open across their full widths.
      slab(length, -depth + 0.19, 0x86837a)
      for (let u = -w + 0.544; u < w - 0.158; u += walk ? 1.82 : 2.384) {
        const [x, z] = this.local(u, 0)
        if (this.bend) {
          const v = this.bend[1]
          for (const [a, b] of [
            [-length, v],
            [v, length],
          ])
            g.rod(p(u, -depth + 0.084, a), p(u, -depth + 0.084, b), 0.155, 0x85827a, 4)
        } else g.box(x, -depth + 0.084, z, 0.241, 0.253, 2 * length, 0x85827a, angle)
      }
      for (const end of sides) {
        const v = (length - 0.14) * end
        for (let u = -w; u < w - 0.001; u += 1.694) {
          const b = Math.min(w, u + 1.694)
          g.quad(
            p(u, 0.002, v),
            p(b, 0.002, v),
            p(b, base(b, v), v),
            p(u, base(u, v), v),
            0xa6a297,
            types.panel,
            b - u,
            2.63,
          )
          const q = this.local((u + b) / 2, v)
          const gap = this.surface(...q) - elevation(...q)
          if (gap > 1.32)
            world.obstacle({
              p: [
                this.local(u, v - 0.159),
                this.local(u, v + 0.159),
                this.local(b, v + 0.159),
                this.local(b, v - 0.159),
              ],
              height: gap - 0.177,
            })
        }
      }
    }
  }
  // Sheridan Creek passes through the rail embankment. Carry the two
  // platform slabs across it as walkable decks. Their continuous geometry
  // is drawn by platformPair, not by the ordinary bridge renderer.
  class Platform extends Span {
    constructor(island: boolean) {
      const x = -5829.38
      super(
        island ? 'Clarkson platforms 1 and 2' : 'Clarkson platform 3',
        x,
        platformZ(x, island),
        Math.atan2(1, island ? 0.0453 : 0.0441),
        island ? 6.24 : 4.994,
        24.6,
        6.01,
        oakvilleLevel(x),
      )
    }
    surface(x: number, z: number) {
      return Math.max(elevation(x, z), oakvilleLevel(x) - 150)
    }
    carries() {
      return false
    }
    buildDeck() {}
  }
  return [
    ...(survey.decks as SpanSpec[]).map((data) => new Overpass(data)),
    new Platform(true),
    new Platform(false),
  ]
}

// Ordered west to east. Split the OSM ways on vertical grade changes to
// avoid straight chords hovering above a long stretch of falling ground.
function interpolate(a: number[][], x: number) {
  let i = 1
  while (i < a.length - 1 && x > a[i][0]) i++
  const [x0, , h] = a[i - 1],
    [x1, , k] = a[i]
  return h + ((k - h) * (x - x0)) / (x1 - x0)
}

export function oakvilleLevel(x: number) {
  return interpolate(survey.rail, x)
}
const branchLevel = (z: number) => interpolate(survey.branch, z)

function railKind(r: Road, ix: number, iz: number) {
  if (r.kind !== 'rail' || ix < -8 || ix > -6 || iz < -7 || iz > -6) return 0
  if (r.name === 'Oakville Subdivision') return 1
  if (ix === -6 && iz === -7 && r.p.every(([x, z]) => x >= -5310 && x <= -5289 && z <= -6164)) return 2
  // Unnamed station sidings, including the two additional rail bridges and
  // the tile boundary that cuts the northern of the two in half.
  if (r.p.every(([x, z]) => x >= -6280 && x < -5295 && Math.abs(z + 5998.5 - 0.048 * (x + 6000)) < 26))
    return 1
  return 0
}

export function clarksonRoad(r: Road, ix: number, iz: number) {
  if (railKind(r, ix, iz)) return true
  return (
    ix === -6 &&
    (iz === -6 || iz === -7) &&
    r.kind === 'footway' &&
    r.layer === -1 &&
    r.p.every(([x, z]) => x < -5700 && z > -6050)
  )
}

function track(g: Batch, r: Road, branch: boolean, datum: number) {
  for (let i = 1; i < r.p.length; i++) {
    const [x, z] = r.p[i - 1],
      [a, b] = r.p[i],
      dx = a - x,
      dz = b - z,
      d = Math.hypot(dx, dz)
    if (d < 0.023) continue
    const yaw = Math.atan2(dx, dz)
    const p = (u: number, h: number, t: number): V => {
      const x0 = x + t * dx + (u * dz) / d,
        z0 = z + t * dz - (u * dx) / d
      return [x0, (branch ? branchLevel(z0) : oakvilleLevel(x0)) - datum + h, z0]
    }
    const knots = (branch ? survey.branch : survey.rail)
      .map(([u]) => (branch ? (u - z) / dz : (u - x) / dx))
      .filter((t) => t > 0 && t < 1)
      .sort((a, b) => a - b)
    knots.unshift(0)
    knots.push(1)
    for (let j = 1; j < knots.length; j++) {
      const v = knots[j - 1],
        w = knots[j]
      const strip = (u: number, h: number, k: number, y: number, col: number, mat = 0) =>
        g.quad(
          p(u, h, v),
          p(u, h, w),
          p(k, y, w),
          p(k, y, v),
          col,
          mat,
          d * (w - v),
          Math.hypot(k - u, y - h),
        )
      strip(-1.647, 0.057, 1.647, 0.057, 0x847768, types.ballast)
      for (const n of sides) {
        const t = n * 0.756
        strip(n * 1.647, 0.056, n * 2.147, -0.068, 0x685d53, types.ballast)
        strip(t - 0.091, 0.099, t + 0.091, 0.099, 0x40352e)
        strip(t - 0.037, 0.101, t - 0.037, 0.194, 0x674f40)
        strip(t + 0.037, 0.101, t + 0.037, 0.194, 0x674f40)
        strip(t - 0.0385, 0.194, t + 0.0385, 0.194, 0xb2b3ae)
      }
    }
    const sleepers = Math.ceil(d / 0.69)
    for (let i = 0; i < sleepers; i++) {
      const [a, h, b] = p(0, 0.081, (i + 0.5) / sleepers)
      g.ground(a, b, 2.673, 0.246, h, 0x534639, 0, yaw)
    }
  }
}

// Four through roads plus the creek pass *beneath* the rail ballast.
// A road deck would incorrectly snap the driver onto the railway. The
// skewed abutments instead follow the surveyed direction of each cut.
type Crossing = {
  x: number
  z: number
  slope: number
  skew: number
  length: number
  width: number
  depth: number
  branch?: boolean
}
const crossings: Crossing[] = [
  { x: -7809.4, z: -6247.6, slope: 0.201, skew: 0.069, length: 51.1, width: 14.44, depth: 1.29 },
  { x: -5739.2, z: -5991.86, slope: 0.048, skew: 0.096, length: 50.5, width: 32.84, depth: 1.233 },
  { x: -5829.38, z: -5996.16, slope: 0.048, skew: -0.021, length: 24.8, width: 36.036, depth: 1.104 },
  { x: -5305.3, z: -6354, slope: 0.083, skew: 0.043, length: 44.67, width: 4.64, depth: 0.921, branch: true },
  {
    x: -5302.78,
    z: -6708.73,
    slope: -0.017,
    skew: -0.023,
    length: 51.41,
    width: 4.57,
    depth: 0.956,
    branch: true,
  },
]
function girder(g: Batch, world: World, datum: number, spec: Crossing, render: boolean) {
  const { x, z, slope, skew, length, width, depth, branch } = spec
  const edge = width / 2,
    end = length / 2
  const at = (u: number, v: number): Point =>
    branch ? [x + u + slope * v, z + v + skew * u] : [x + v + skew * u, z + u + slope * v]
  const level = (x: number, z: number) => (branch ? branchLevel(z) : oakvilleLevel(x))
  const p = (u: number, y: number, v: number): V => {
    const [a, b] = at(u, v)
    return [a, level(a, b) - datum + y, b]
  }
  const footprint = (a: number, b: number) => [at(-edge, a), at(-edge, b), at(edge, b), at(edge, a)]
  const height = level(x, z) - 150 - elevation(x, z)
  // The spur crosses a stream then a path on higher ground. Divide its
  // clearance volume into short sections so the lower surface is respected.
  const bays = Math.ceil(length / 2.76)
  for (let i = 0; i < bays; i++) {
    const a = (length * i) / bays - end,
      b = (length * (i + 1)) / bays - end,
      q = at(0, (a + b) / 2)
    const gap = level(...q) - 150 - elevation(...q)
    if (gap > depth + 1.155)
      world.obstacle({ p: footprint(a, b), minHeight: gap - depth, height: gap + 0.22 })
  }
  for (const side of sides) {
    const v = side * (end - 0.43)
    const q = at(0, v)
    // At a bank with a buried abutment the top is flush with the rail
    // grade. In particular, do not wall off the platform over the creek.
    const visible = level(...q) - 150 - elevation(...q)
    if (visible > 0.913) world.obstacle({ p: footprint(v - 0.414, v + 0.414), height: visible - 0.24 })
  }
  if (!render) return
  // Stepped girders follow the same grade as the track above. The silver
  // lower flange and rust coloured web stiffeners are visible on approach.
  const strip = (u: number, h: number, w: number, k: number, col: number) =>
    g.quad(p(u, h, -end), p(u, h, end), p(w, k, end), p(w, k, -end), col)
  strip(-edge, 0.012, edge, 0.012, 0x746d62)
  strip(-edge, -0.238, edge, -0.238, 0x79776c)
  const count = Math.ceil(width / 2.115)
  for (let i = 0; i <= count; i++) {
    const a = (edge - 0.158) * ((2 * i) / count - 1)
    strip(a - 0.061, -0.238, a - 0.061, -depth, 0x48565a)
    strip(a + 0.061, -0.238, a + 0.061, -depth, 0x566162)
    strip(a - 0.167, -depth, a + 0.167, -depth, 0x383d41)
    for (const side of sides) strip(a + 0.167 * side, -depth, a + 0.167 * side, -depth + 0.089, 0x9c9b94)
  }
  for (const side of sides) {
    const u = side * (edge - 0.173)
    strip(side * edge, -0.238, side * edge, 0.138, concrete)
    strip(side * edge, 0.138, side * (edge - 0.289), 0.138, 0xd6d1c8)
    for (const h of [0.137, 0.639, 1.137])
      g.rod(p(u, h, -end), p(u, h, end), h === 0.137 ? 0.106 : 0.036, silver, 5)
    const posts = Math.ceil(length / 2.174)
    for (let j = 0; j <= posts; j++) {
      const v = (length * j) / posts - end
      g.rod(p(u, 0.149, v), p(u, 1.145, v), 0.042, silver, 5)
      g.rod(p(side * (edge - 0.027), -0.241, v), p(side * (edge - 0.027), -depth, v), 0.068, 0x886754, 4)
      if (side === 1 && j && j < posts)
        g.rod(p(-edge + 0.12, -0.584, v), p(edge - 0.12, -0.584, v), 0.197, 0x454b4c, 4)
    }
    const a = (end - 0.81) * side,
      b = end * side
    const bottom = -Math.max(depth + 0.177, height + 0.388)
    for (const v of [a, b])
      g.quad(
        p(-edge, bottom, v),
        p(edge, bottom, v),
        p(edge, -0.134, v),
        p(-edge, -0.134, v),
        concrete,
        types.panel,
        width,
        depth,
      )
    for (const s of sides)
      g.quad(
        p(edge * s, bottom, a),
        p(edge * s, bottom, b),
        p(edge * s, -0.148, b),
        p(edge * s, -0.148, a),
        0xb7aea1,
      )
    g.rod(p(-edge, -depth, a), p(edge, -depth, a), 0.19, 0x989485, 5)
  }
}

export function clarksonRail(g: Batch, world: World, ix: number, iz: number) {
  if (ix < -8 || ix > -6 || iz < -7 || iz > -6) return
  const start = g.positions.length
  // All fixed bridge soffits and rail vertices sit above this low datum.
  // Ground features retain the ordinary terrain drape.
  const datum = 150 + elevation(-4250, -8350)
  for (const r of world.city.roads) {
    const mode = railKind(r, ix, iz)
    if (mode) track(g, r, mode === 2, datum)
  }
  for (const c of crossings) {
    const tx = Math.floor(c.x / 1000),
      tz = Math.floor(c.z / 1000)
    // Southdown Road and the creek both straddle the -6/-7 tile edge.
    if (ix === tx && (iz === tz || (!c.branch && tz === -6 && iz === -7)))
      girder(g, world, datum, c, iz === tz)
  }
  g.foundation(start, -4250, -8350)
  if (ix === -6 && iz === -6)
    g.path(
      [
        [-5830.8, -5976.6],
        [-5829.4, -6014.8],
      ],
      3,
      0.009,
      0x498fa9,
      types.water,
    )
}
