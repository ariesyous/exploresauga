import { terminalObstruction } from './pearson-pickup.ts'
import type { Bridge } from './bridges.ts'
import { facade } from './architecture.ts'
import { type Batch, types, type V } from './geometry.ts'
import survey from './pearson-survey.json' with { type: 'json' }
import { elevation } from './terrain.ts'
import { inRing } from './spatial.ts'
import type { Point, Road, World } from './world.ts'

// Each route has independent geometry, lane widths and height. OSM layer
// indicates stacking, not a constant number of metres above the ground.
// The 1 m survey and control points live in scripts/pearson_terrain.py.
type Node = [number, number, number] // x, z, altitude
type Way = [number, number, Node[]] // width, flags (1/2 grade junctions, 4 one way), stations
type Kind = 't3' | 'departures' | 'arrivals' | 'exit' | 'perimeter' | 'east'
type Segment = { a: Node; dx: number; dz: number; dh: number; len2: number; half: number }
type Reading = { room: number; height: number }
const departure = survey.departures as Way[]
const roads: Record<Kind, Way[]> = {
  t3: departure.slice(0, 6),
  departures: departure.slice(6),
  arrivals: survey.arrivals as Way[],
  exit: survey.exit as Way[],
  perimeter: survey.perimeter as Way[],
  east: survey.east as Way[],
}
const names: Record<Kind, string> = {
  t3: 'Terminal 3 Departures',
  departures: 'Terminal 1 Departures',
  arrivals: 'Terminal 1 Arrivals',
  exit: 'Airport Expressway',
  perimeter: 'Airport Road',
  east: 'Highway 409',
}
const point = ([x, z]: Node): Point => [x, z]
const distance = (a: Node, b: Node) => Math.hypot(b[0] - a[0], b[1] - a[1])
const floor = (h: number) => h - 150 - elevation(0, 0)
const unit = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => unit(v) ** 2 * (3 - 2 * unit(v))
const key = (p: Point[] | Node[]) => p[0][0] + ',' + p[0][1] + ',' + p.at(-1)![0] + ',' + p.at(-1)![1]
const cell = (x: number, z: number) => Math.floor(x / 32) * 1000 + Math.floor(z / 32)
const indexed = new Map<string, Kind>()
const marked = new WeakSet<Bridge>()
export const isPearson = (b: Bridge) => marked.has(b)
const axes = new Map<Kind, Strip>()

function median(kind: Kind): Point[] {
  // The drop-off median lies between two separately mapped lanes. Both
  // share one slab. Use the actual boundaries of this part of the curve.
  const r = roads[kind]
  const chain = (indices: number[]) => indices.flatMap((i) => r[i][2].slice(0, -1).map(point))
  if (kind === 'departures')
    return [...chain([4, 5]), point(r[5][2].at(-1)!), ...chain([6, 7, 8, 9]).reverse()]
  if (kind === 'arrivals')
    return [...chain([4, 5, 14]), point(r[14][2].at(-1)!), ...chain([6, 7, 8, 9, 10, 12, 15]).reverse()]
  return []
}

// Outside the detailed patch, tie the last three off-ramps to the loaded
// regional grid. Keep the surveying datum at the elevated intersections.
function level([x, z, h]: Node) {
  if (z > 5600 && z < 5660 && x > 9460 && x < 9520) {
    const r = Math.hypot(x - 9487.5, z - 5630.5)
    if (r < 22) return 175.45 + (h - 175.45) * ease((r - 11) / 11)
  }
  let weight = 0
  if (x > 10855 && z < 5870) weight = ease((x - 10856) / 144)
  if (x > 10850 && z > 5929) weight = ease((z - 5929) / 71)
  if (!weight) return h
  const anchor = z < 5870 ? 159.1 : 166.85
  const ground = z < 5870 ? elevation(11000, 5803) : elevation(10973, 6000)
  const correction = 150 + ground - anchor
  const approach = h + weight * correction
  return approach + ease((weight - 0.8) / 0.2) * (150 + elevation(x, z) - approach)
}

class Strip {
  kind: Kind
  cells = new Map<number, Segment[]>()
  median: Point[]
  private lastX = NaN
  private lastZ = NaN
  private last: Reading = { room: -Infinity, height: 0 }
  constructor(kind: Kind) {
    this.kind = kind
    this.median = median(kind)
    for (const [width, , p] of roads[kind]) {
      indexed.set(key(p), kind)
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1],
          b = p[i],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          half = width / 2 + 1.39
        const segment = { a, dx, dz, dh: b[2] - a[2], len2: dx * dx + dz * dz, half }
        if (segment.len2 < 0.001) continue
        const r = this.median.length ? 18 : half + 2
        const x0 = Math.floor((Math.min(a[0], b[0]) - r) / 32),
          x1 = Math.floor((Math.max(a[0], b[0]) + r) / 32)
        const z0 = Math.floor((Math.min(a[1], b[1]) - r) / 32),
          z1 = Math.floor((Math.max(a[1], b[1]) + r) / 32)
        for (let x = x0; x <= x1; x++)
          for (let z = z0; z <= z1; z++) {
            const k = x * 1000 + z
            if (!this.cells.has(k)) this.cells.set(k, [])
            this.cells.get(k)!.push(segment)
          }
      }
    }
  }
  read(x: number, z: number): Reading {
    if (x === this.lastX && z === this.lastZ) return this.last
    this.lastX = x
    this.lastZ = z
    const list = this.cells.get(cell(x, z))
    let room = -Infinity,
      total = 0,
      h = 0
    if (list) {
      for (const s of list) {
        const u = x - s.a[0],
          v = z - s.a[1]
        const t = unit((u * s.dx + v * s.dz) / s.len2)
        const q = (u - s.dx * t) ** 2 + (v - s.dz * t) ** 2
        const left = s.half - Math.sqrt(q)
        room = Math.max(room, left)
        if (left < -1.1) continue
        const weight = ease((left + 1.1) / 1.7) / (0.12 + q)
        h += weight * (s.a[2] + s.dh * t)
        total += weight
      }
      if (room < 2.1 && this.median.length && x < 9782 && z < 5190 && inRing(x, z, this.median)) {
        room = 2.1
        h = this.kind === 'arrivals' ? 170.85 : 182.45
        total = 1
      }
    }
    const height = total ? level([x, z, h / total]) - 150 : 0
    return (this.last = { room, height })
  }
}

function routes() {
  if (!axes.size) for (const kind of Object.keys(roads) as Kind[]) axes.set(kind, new Strip(kind))
  return axes
}

export function pearsonRoad(r: Road) {
  const [x, z] = r.p[0]
  if (x < 9390 || x > 11310 || z < 4500 || z > 6820) return false
  if (r.kind === 'rail') return (r.layer ?? 0) >= 4
  routes()
  return indexed.has(key(r.p))
}

export function pearsonBridges(Span: typeof Bridge): Bridge[] {
  const connections = new Map<Kind, Bridge>()
  class Viaduct extends Span {
    route: Strip
    constructor(strip: Strip) {
      const p = roads[strip.kind][0][2],
        a = p[Math.floor(p.length / 2)]
      super(names[strip.kind], a[0], a[1], 0, 24, 2, 1, a[2])
      this.route = strip
      marked.add(this)
      connections.set(strip.kind, this)
    }
    contains(x: number, z: number) {
      return x > 9390 && x < 11015 && z > 4500 && z < 6040 && this.route.read(x, z).room > 0
    }
    // Convert clearance from the variable kerb into the equivalent offset
    // used by the straight bridge guard in Player and World.
    obstructed(x: number, z: number, r: number) {
      return terminalObstruction(this.route.kind, x, z, r)
    }
    across(x: number, z: number) {
      return this.width / 2 - this.route.read(x, z).room
    }
    along() {
      return 2
    }
    surface(x: number, z: number) {
      const a = this.route.read(x, z),
        ground = elevation(x, z)
      if (!a.height) return ground
      return Math.max(a.height, ground)
    }
    canEnter(x: number, z: number) {
      return Math.abs(this.route.read(x, z).height - elevation(x, z)) < 0.18
    }
    carries(r: Road) {
      return indexed.get(key(r.p)) === this.route.kind
    }
    transfer(x: number, z: number) {
      // A joined journey can pass three times over the same horizontal
      // position. Change decks only at a mapped fork, never midway under it.
      const current = this.route.kind
      if (Math.abs(x - 9811) < 8 && Math.abs(z - 5176.5) < 9) {
        if (current === 'departures' && z >= 5176.5) return connections.get('exit')
        if (current === 'exit' && z < 5176.5) return connections.get('departures')
      }
      if (Math.abs(x - 9487.5) < 13 && Math.abs(z - 5630.5) < 14) {
        const spur = axes.get('departures')!.read(x, z).room
        const main = axes.get('t3')!.read(x, z).room
        if (current === 't3' && spur > main + 0.01) return connections.get('departures')
        if (current === 'departures' && main >= spur) return connections.get('t3')
      }
    }
  }
  return [...Array.from(routes().values(), (strip) => new Viaduct(strip)), ...airfield(Span)]
}

// Subdivide each bend once. A shared miter keeps the curb, concrete edge,
// underside and lane line in register even at the tight garage exits.
type Frame = (u: number, dy: number) => V
function frames(p: Node[], heights: number[]): Frame[] {
  const direction = (i: number) => Math.atan2(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1])
  let previous = direction(0)
  return p.map(([x, z], i) => {
    const next = i === p.length - 1 ? previous : direction(i)
    const half = Math.atan2(Math.sin(next - previous), Math.cos(next - previous)) / 2
    const scale = 1 / Math.max(0.55, Math.cos(half))
    const dx = Math.cos(previous + half) * scale,
      dz = -Math.sin(previous + half) * scale
    previous = next
    return (u, dy) => [x + u * dx, heights[i] + dy, z + u * dz]
  })
}

const stone = 0xb7b6b0,
  lip = 0xd6d3c7,
  dark = 0x85898a,
  underside = 0x8d8f8c
function ribbon(g: Batch, a: Frame, b: Frame, u: number, y: number, v: number, h: number, c: number, k = 0) {
  g.quad(a(u, y), b(u, y), b(v, h), a(v, h), c, k, 2, 1)
}

function footprint(a: Frame, b: Frame, w: number): Point[] {
  return [a(w, 0), b(w, 0), b(-w, 0), a(-w, 0)].map(([x, , z]) => [x, z])
}

// Keep columns out of the live ground lanes. Test mapped street segments,
// rather than simply polling the collision grid at a site without buildings.
function supports(world: World) {
  const list = world.city.roads
    .filter((r) => !pearsonRoad(r) && r.kind !== 'rail')
    .flatMap((r) =>
      r.p.slice(1).map(([u, v], i) => {
        const [x, z] = r.p[i],
          dx = u - x,
          dz = v - z,
          radius = r.width / 2 + 2.06
        return {
          x,
          z,
          dx,
          dz,
          len2: dx * dx + dz * dz || 1,
          r2: radius ** 2,
          x0: Math.min(x, u) - radius,
          x1: Math.max(x, u) + radius,
          z0: Math.min(z, v) - radius,
          z1: Math.max(z, v) + radius,
        }
      }),
    )
  const buckets = new Map<number, typeof list>()
  for (const r of list) {
    for (let i = Math.floor(r.x0 / 32); i <= Math.floor(r.x1 / 32); i++)
      for (let j = Math.floor(r.z0 / 32); j <= Math.floor(r.z1 / 32); j++) {
        const k = i * 1000 + j
        if (!buckets.has(k)) buckets.set(k, [])
        buckets.get(k)!.push(r)
      }
  }
  return (x: number, z: number, h: number) => {
    for (const r of buckets.get(cell(x, z)) ?? []) {
      if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue
      const dx = x - r.x,
        dz = z - r.z,
        t = unit((dx * r.dx + dz * r.dz) / r.len2)
      if ((dx - r.dx * t) ** 2 + (dz - r.dz * t) ** 2 < r.r2) return false
    }
    for (const b of axes.values()) {
      const below = b.read(x, z)
      if (below.room > -1.2 && below.height + 150 < h - 2.8) return false
    }
    return !world.blocked(x, z, 0, 0.86)
  }
}

type PlacePier = ReturnType<typeof supports>
function pier(g: Batch, world: World, clear: PlacePier, x: number, z: number, h: number, rail = false) {
  const gap = h - 150 - elevation(x, z)
  if (gap < 2.2 || !clear(x, z, h)) return false
  const top = floor(h)
  const radius = rail ? 0.76 : 0.63
  const lower = Math.min(gap - 0.5, 1.5)
  g.cylinder(x, 0, z, radius, top - lower, 0xa5a7a5, 9)
  g.cylinder(x, top - lower, z, radius, lower - 0.54, 0xc6c6c0, 9, rail ? 1.69 : 1.42)
  world.block(x, z, 2 * radius, 2 * radius, gap - 0.5)
  return true
}

function carriageway(g: Batch, world: World, clear: PlacePier, kind: Kind, way: Way, ordinal: number) {
  const [width, flags, p] = way
  const axis = axes.get(kind)!
  const heights = p.map((q) => floor(Math.max(level(q), 150 + elevation(q[0], q[1]))))
  const frame = frames(p, heights)
  const half = width / 2
  const laneCount = Math.max(1, Math.round(width / 3.35))
  const marking = (Math.round(width * 10) << 16) + (laneCount << 8) + (flags & 4 ? 255 : 0)
  const start = g.positions.length
  g.path(p.map(point), width, 1, marking, types.avenue)
  const pavement = 0.034 + (ordinal % 4) * 0.002
  for (let i = 0; i < heights.length; i++) {
    g.positions[start + i * 6 + 1] = heights[i] + pavement
    g.positions[start + i * 6 + 4] = heights[i] + pavement
  }
  const curbside =
    (kind === 't3' && ordinal === 1) ||
    (kind === 'departures' && (ordinal === 4 || ordinal === 5)) ||
    (kind === 'arrivals' && (ordinal === 4 || ordinal === 5))
  const inner =
    (kind === 'departures' && ordinal >= 6 && ordinal <= 9) ||
    (kind === 'arrivals' && ordinal >= 6 && ordinal <= 10)
  let since = 11
  for (let i = 1; i < p.length; i++) {
    const a = frame[i - 1],
      b = frame[i],
      prev = p[i - 1],
      q = p[i]
    const x = (prev[0] + q[0]) / 2,
      z = (prev[1] + q[1]) / 2,
      h = (level(prev) + level(q)) / 2
    const end = (i === 1 && flags & 1) || (i === p.length - 1 && flags & 2)
    const outer = curbside ? half + 0.075 : half + 1.39
    const inside = half + (curbside && kind !== 't3' ? 0.1 : 1.39)
    ribbon(g, a, b, -inside, -0.73, outer, -0.73, underside)
    ribbon(g, a, b, -inside, -0.035, outer, -0.035, stone, types.concrete)
    for (const side of [-1, 1]) {
      const edge = side > 0 ? outer : -inside
      const exposed = !(
        (side > 0 && curbside) ||
        (side < 0 && curbside && kind !== 't3') ||
        (side > 0 && inner)
      )
      const [mx, , mz] = a(edge + side * 0.86, 0)
      const wall = exposed && !end && axis.read(mx, mz).room < 0.03
      ribbon(g, a, b, edge, -0.73, edge, wall ? 0.77 : 0.03, 0xaaa9a4)
      ribbon(g, a, b, side * half, 0.012, edge, 0.012, 0xd0cdc2, types.concrete)
      if (wall) {
        ribbon(g, a, b, edge, 0.77, edge - side * 0.26, 0.77, lip)
        ribbon(g, a, b, edge - side * 0.26, 0.77, edge - side * 0.46, 0.012, stone)
      }
    }
    const gap = h - 150 - elevation(x, z)
    if (gap > 2.3) {
      world.obstacle({ p: footprint(a, b, half), height: gap + 0.13, minHeight: gap - 0.77 })
    }
    since += distance(prev, q)
    if (since > 24 && gap > 2.5 && !curbside && !inner) {
      for (const offset of [0, half * 0.68, -half * 0.68]) {
        const [px, , pz] = a(offset, 0)
        if (pier(g, world, clear, px, pz, level(prev))) {
          since = 0
          break
        }
      }
    }
  }
}

function dropOffMedian(g: Batch, world: World, clear: PlacePier, kind: Kind) {
  const p = axes.get(kind)!.median
  if (!p.length) return
  const h = kind === 'departures' ? 182.45 : 170.85
  // The space between the two drop-off lanes is a continuous concrete
  // island. Corners of each ramp flare out naturally to meet its slab.
  g.polygon({ p }, floor(h) - 0.056, 0xb9bab4, types.concrete, floor(h) - 0.74, 0xcdcbc0)
  if (kind === 'arrivals') {
    for (let i = 0; i <= 12; i++) {
      const theta = -0.27 + i * 0.151
      pier(g, world, clear, 9628.01 - 154 * Math.cos(theta), 5049.13 - 154 * Math.sin(theta), h)
    }
  }
}

function track(g: Batch, world: World, clear: PlacePier, p: Node[], link: boolean, crossover: boolean) {
  const heights = p.map(([x, z, h]) => {
    // Feather the north abutment into the Weston Subdivision ballast.
    const t = ease((x - 11225) / 70)
    return floor(h + t * (150 + elevation(x, z) - h))
  })
  const row = frames(p, heights)
  const half = link ? 1.44 : 2.16
  let length = 11
  for (let i = 1; i < p.length; i++) {
    const a = row[i - 1],
      b = row[i],
      prev = p[i - 1],
      q = p[i]
    const l = distance(prev, q)
    if (!crossover) {
      ribbon(g, a, b, -half, -0.04, half, -0.04, link ? 0x79848b : 0x786e65)
      ribbon(g, a, b, -half, -1.14, half, -1.14, 0x878789)
      for (const side of [-1, 1]) {
        const edge = side * half
        ribbon(g, a, b, edge, -1.14, edge, 0.24, stone)
        ribbon(g, a, b, edge, 0.24, edge - side * 0.12, 0.24, lip)
        ribbon(g, a, b, edge - side * 0.12, 0.24, edge - side * 0.19, -0.04, dark)
        if (link) {
          ribbon(g, a, b, edge, 0.24, edge, 0.91, 0x707a84, types.fence)
          ribbon(g, a, b, edge, 0.91, edge - side * 0.08, 0.91, 0x52636d)
        }
      }
      const x = (prev[0] + q[0]) / 2,
        z = (prev[1] + q[1]) / 2
      const gap = (prev[2] + q[2]) / 2 - 150 - elevation(x, z)
      if (gap > 1.8)
        world.obstacle({
          p: footprint(a, b, half),
          height: gap + 0.46,
          minHeight: Math.max(1.23, gap - 1.26),
        })
      const count = Math.max(1, Math.ceil(l / 33))
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count
        length += l / count
        if (length < 24) continue
        const x = prev[0] + (q[0] - prev[0]) * t,
          z = prev[1] + (q[1] - prev[1]) * t
        if (x < 9545 && z < 5235) continue
        if (pier(g, world, clear, x, z, prev[2] + (q[2] - prev[2]) * t, true)) length = 0
      }
    }
    for (const side of [-1, 1]) {
      const u = side * (link ? 0.86 : 0.7175),
        w = link ? 0.18 : 0.066
      ribbon(g, a, b, u - w, 0.061, u + w, 0.061, link ? 0xc6ccd0 : 0xbac0c5)
      ribbon(g, a, b, u - w, 0.061, u - w, -0.02, 0x5a5c5f)
    }
    if (link) ribbon(g, a, b, -0.13, 0.026, 0.13, 0.026, 0x383e46)
  }
}

// A short cable shuttle between T3 and Viscount, and a pair of passenger
// cars between the airport and the 409. Place each car at its own grade.
function train(g: Batch, world: World, path: Node[], link: boolean) {
  const start = link ? 9778 : 10085,
    end = link ? 9834 : 10125
  const i = path.findIndex(([x], j) => j > 0 && x >= end && path[j - 1][0] < end)
  if (i < 1) return
  const a = path[i - 1],
    b = path[i]
  const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]),
    grade = (b[2] - a[2]) / distance(a, b)
  const length = link ? 6.32 : 24.08,
    width = link ? 2.58 : 3.01,
    height = link ? 3.19 : 3.97
  const paint = link ? 0xf0f2ef : 0xaab2b0,
    trim = link ? 0x17899b : 0x366653
  const count = link ? 6 : 2
  for (let j = 0; j < count; j++) {
    const x = start + 12 + j * (length + 0.32) * Math.sin(yaw)
    const f = (x - a[0]) / (b[0] - a[0])
    const z = a[1] + f * (b[1] - a[1]),
      y = a[2] + f * (b[2] - a[2])
    const first = g.positions.length
    const { p, box } = facade(g, x, z, yaw)
    const base = floor(y)
    box(0, base + 0.26, 0, width - 0.32, 0.44, length - 0.25, 0x363d40)
    box(0, base + height / 2 + 0.21, 0, width, height - 0.36, length - 0.08, paint)
    box(0, base + height - 0.07, 0, width - 0.27, 0.37, length - 0.34, 0xd9dbd7)
    box(0, base + height + 0.22, 0, width * 0.65, 0.28, length * 0.38, 0x8a959d, types.panel)
    for (const side of [-1, 1]) {
      const u = side * (width / 2 + 0.025)
      box(u, base + height * 0.61, 0, 0.056, height * 0.4, length - 0.12, 0x29363d)
      box(u, base + 0.76, 0, 0.067, 0.34, length - 0.09, trim)
      const bays = link ? 3 : 11
      for (let k = 0; k < bays; k++) {
        const v = ((k + 0.5) / bays - 0.5) * length
        box(
          u + side * 0.04,
          base + height * 0.61,
          v,
          0.039,
          height * 0.33,
          length / bays - 0.18,
          0x364e58,
          types.window,
        )
      }
      for (const v of link ? [0] : [-length * 0.34, length * 0.34]) {
        box(u + side * 0.049, base + height * 0.46, v, 0.045, height * 0.69, 1.32, trim)
        box(u + side * 0.08, base + height * 0.61, v, 0.037, height * 0.32, 1.06, 0x284450)
      }
      if ((j === 0 && side < 0) || (j === count - 1 && side > 0)) {
        box(0, base + height * 0.64, (side * length) / 2, width - 0.17, height * 0.47, 0.13, 0x162d38)
        for (const u of [-0.8, 0.8])
          box(u, base + 0.92, (side * length) / 2, 0.28, 0.12, 0.17, 0xfff3c3, types.glow)
      }
    }
    for (let n = first; n < g.positions.length; n += 3) {
      const v = (g.positions[n] - x) * Math.sin(yaw) + (g.positions[n + 2] - z) * Math.cos(yaw)
      g.positions[n + 1] += v * grade
    }
    const lift = y - 150 - elevation(x, z)
    const corners: Point[] = []
    for (const [u, v] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]) {
      const [px, , pz] = p((u * width) / 2, 0, (v * length) / 2)
      corners.push([px, pz])
    }
    world.obstacle({ p: corners, minHeight: lift, height: lift + height + 0.35 })
  }
}

type AirNode = [number, number, number, number]
type Cut = [number, number, AirNode[]]

function airfield(Span: typeof Bridge): Bridge[] {
  class AirportSurface extends Span {
    cuts: Cut[]
    constructor(cuts: Cut[]) {
      const main = cuts[0][2],
        first = main[0],
        last = main.at(-1)!
      super('Pearson airfield', (first[0] + last[0]) / 2, (first[1] + last[1]) / 2, 0, 48, 2, 1, first[3])
      this.cuts = cuts
    }
    private sample(x: number, z: number) {
      let gap = Infinity,
        h = 0,
        edge = 0
      for (const [, , p] of this.cuts) {
        const start = p[0],
          end = p.at(-1)!
        const dx = end[0] - start[0],
          dz = end[1] - start[1]
        const len = Math.hypot(dx, dz)
        const t = ((x - start[0]) * dx + (z - start[1]) * dz) / len
        const dist = Math.abs((x - start[0]) * dz - (z - start[1]) * dx) / len
        if (t < 0 || t > len || dist >= gap || dist > 21) continue
        gap = dist
        edge = Math.min(t, len - t)
        let i = 1
        while (i < p.length - 1 && Math.hypot(p[i][0] - start[0], p[i][1] - start[1]) < t) i++
        const a = p[i - 1],
          b = p[i]
        h =
          a[3] +
          (b[3] - a[3]) *
            unit((t - Math.hypot(a[0] - start[0], a[1] - start[1])) / Math.hypot(b[0] - a[0], b[1] - a[1]))
      }
      return { gap, h, edge }
    }
    contains(x: number, z: number) {
      return Math.abs(x - this.x) < 304 && Math.abs(z - this.z) < 340 && this.sample(x, z).gap <= 21
    }
    across(x: number, z: number) {
      return Math.max(0, 24 - this.sample(x, z).edge)
    }
    along() {
      return 2
    }
    canEnter(x: number, z: number) {
      return this.sample(x, z).gap > 9
    }
    carries() {
      return false
    }
    surface(x: number, z: number) {
      const a = this.sample(x, z)
      const ground = elevation(x, z)
      return ground + ease((21 - a.gap) / 11) * Math.max(0, a.h - 150 - ground)
    }
    buildDeck(g: Batch, world: World) {
      for (const [width, , p] of this.cuts) {
        const row = frames(
          p.map(([x, z, h]) => [x, z, h]),
          p.map(() => 0),
        )
        const w = width / 2 + 1.08
        for (let i = 1; i < row.length; i++) {
          const a = row[i - 1],
            b = row[i]
          const low = p[i - 1][2] - p[i - 1][3] - 0.46
          ribbon(g, a, b, -w - 0.7, -0.52, w + 0.7, -0.52, 0x81847f)
          ribbon(g, a, b, -14, -0.058, 14, -0.058, 0x899950, types.lawn)
          for (const side of [-1, 1]) {
            const u = w * side
            ribbon(g, a, b, u, low, u, -0.5, 0xbdb8ae, types.panel)
            ribbon(g, a, b, u - side * 0.59, -0.535, u - side * 0.34, -0.535, 0xffdfa9, types.glow)
            const wall = [a(u, 0), b(u, 0), b(u + side * 0.5, 0), a(u + side * 0.5, 0)]
            world.obstacle({ p: wall.map(([x, , z]) => [x, z]), height: -low })
          }
        }
      }
    }
  }
  const [west, south, east, north, centre] = survey.tunnels as Cut[]
  return [new AirportSurface([west, east, south]), new AirportSurface([north]), new AirportSurface([centre])]
}

export function pearsonStructures(g: Batch, world: World, ix: number, iz: number) {
  if (ix < 9 || ix > 11 || iz < 4 || iz > 6 || (ix === 11 && iz !== 6) || (ix === 9 && iz === 6)) return
  routes()
  const first = g.positions.length
  const clear = supports(world)
  const owns = (line: Node[]) => {
    const mid = line[Math.floor(line.length / 2)]
    return Math.floor(mid[0] / 1000) === ix && Math.floor(mid[1] / 1000) === iz
  }
  for (const kind of Object.keys(roads) as Kind[]) {
    roads[kind].forEach((way, i) => {
      if (owns(way[2])) carriageway(g, world, clear, kind, way, i)
    })
    if (ix === 9 && iz === 5) dropOffMedian(g, world, clear, kind)
  }
  for (const p of survey.link as Node[][]) if (owns(p)) track(g, world, clear, p, true, false)
  for (const [layer, p] of survey.rail as [number, Node[]][])
    if (owns(p)) track(g, world, clear, p, false, layer === 4)
  if (ix === 9 && iz === 5) train(g, world, survey.link[0] as Node[], true)
  if (ix === 10 && iz === 5) {
    const pair = (survey.rail as [number, Node[]][]).find(([, p]) => p[0][0] === 10000 && p[0][1] === 5599)
    if (pair) train(g, world, pair[1], false)
  }
  g.foundation(first, 0, 0)
}
