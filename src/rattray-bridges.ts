// Centre lines from OSM. Deck elevations in metres ASL follow the NRCan
// bank cross sections at each end. CVC's published trail widths describe
// the walking surface between rails. Knoll Trail's maximum grade is 6.9%.
import type { Bridge } from './bridges.ts'
import { type Batch, type V, types, tint } from './geometry.ts'
import { elevation } from './terrain.ts'
import survey from './rattray-survey.json' with { type: 'json' }
import type { Point, Road, Shape } from './world.ts'

export function rattrayRoad(r: Road) {
  if (r.kind !== 'footway' && r.kind !== 'cycleway' && r.kind !== 'path') return false
  const [x, z] = r.p[0]
  // Short wood link on the east trail is mapped at grade between bridges.
  if (x === -3704.5 && z === -7337.5) return true
  return r.layer === 1 && z > -7460 && z < -4992 && x < -1248 && x >= (z < -7000 ? -4256 : -4160)
}

export function rattrayWater(g: Batch, shape: Shape & { id: number }) {
  if (shape.id === 418200795) {
    // The 10 m high Oakville Subdivision embankment carries the railway.
    // Remove the buried part of Lornewood Creek between its culvert mouths.
    for (const [sign, z] of [
      [1, -5805],
      [-1, -5849],
    ]) {
      const p: Point[] = []
      let [a, b] = shape.p.at(-1)!
      for (const [x, v] of shape.p) {
        if (v >= z !== b >= z) p.push([a + ((x - a) * (z - b)) / (v - b), z])
        if ((v - z) * sign >= 0) p.push([x, v])
        a = x
        b = v
      }
      if (p.length >= 3) g.polygon({ p }, -0.008, 0x4b8d97, types.water)
    }
    return true
  }
  if (shape.id === 1124573408 || shape.id === 1124573407 || shape.id === 140254294) {
    // OSM's Sheridan Creek centreline runs through the marsh water area.
    const stream = shape.id === 140254294
    g.polygon(shape, stream ? -0.021 : -0.006, stream ? 0x447d7d : 0x588881, types.water)
    return true
  }
  return false
}

type Run = {
  start: number
  length: number
  x: number
  z: number
  h: number
  dh: number
  s: number
  c: number
}
type Section = (typeof survey)[number]
const clamp = (t: number) => Math.max(0, Math.min(1, t))
const west = 'Silver Birch Trail',
  east = 'Rattray Marsh east boardwalk'
const shore = 'Shingle bar trail',
  glade = 'Green Glade Trail'
const timber = [0xb19a7f, 0xb7a38b, 0xaa977c, 0xbfac91, 0xb9a489, 0xb8a289, 0xa6917a]

function runs({ points }: Section) {
  const parts: Run[] = []
  let start = 0
  for (let j = 1; j < points.length; j++) {
    const [x, z, h] = points[j - 1],
      [u, v, k] = points[j],
      length = Math.hypot(u - x, v - z)
    parts.push({ x, z, h: h - 150, dh: k - h, start, length, s: (u - x) / length, c: (v - z) / length })
    start += length
  }
  return parts
}

// Intersect the two offset lines at every corner so the edges, railing,
// transverse planks and beams stay joined even at the bend by the lookout.
function edge(a: Run, b: Run): Point {
  const scale = 1 / (1 + a.s * b.s + a.c * b.c)
  return [(a.c + b.c) * scale, -(a.s + b.s) * scale]
}

export function rattrayBridges(Span: typeof Bridge): Bridge[] {
  class Boardwalk extends Span {
    segments: Run[]
    style: string
    length: number
    bounds: [number, number, number, number]
    junction?: Boardwalk

    constructor(section: Section) {
      const parts = runs(section)
      const end = parts.at(-1)!,
        length = end.start + end.length
      const mid = parts.find((k) => k.start + k.length >= length / 2)!,
        offset = length / 2 - mid.start
      const width = section.width
      super(
        section.name,
        mid.x + mid.s * offset,
        mid.z + mid.c * offset,
        Math.atan2(mid.s, mid.c),
        width,
        length - 4,
        2,
        mid.h + 150 + (mid.dh * offset) / mid.length,
      )
      this.segments = parts
      this.style = section.style
      this.length = length
      const x = section.points.map((p) => p[0]),
        z = section.points.map((p) => p[1])
      this.bounds = [
        Math.min(...x) - width,
        Math.min(...z) - width,
        Math.max(...x) + width,
        Math.max(...z) + width,
      ]
    }
    private project(x: number, z: number) {
      let d = Infinity,
        chain = 0,
        side = 0,
        level = this.level
      for (const k of this.segments) {
        const u = x - k.x,
          v = z - k.z
        const t = u * k.s + v * k.c,
          fraction = clamp(t / k.length)
        const across = u * k.c - v * k.s,
          off = t - fraction * k.length
        const sq = off * off + across * across
        if (sq >= d) continue
        d = sq
        chain = k.start + t
        if (k !== this.segments[0]) chain = Math.max(k.start, chain)
        if (k !== this.segments.at(-1)) chain = Math.min(k.start + k.length, chain)
        side = across < 0 ? -1 : 1
        level = k.h + fraction * k.dh
      }
      return { chain, across: side * Math.sqrt(d), level }
    }
    local(u: number, v: number): Point {
      const t = v + this.length / 2
      const k = this.segments.find((r) => r.start + r.length >= t) ?? this.segments.at(-1)!
      return [k.x + k.c * u + k.s * (t - k.start), k.z - k.s * u + k.c * (t - k.start)]
    }
    along(x: number, z: number) {
      return this.project(x, z).chain - this.length / 2
    }
    across(x: number, z: number) {
      return this.project(x, z).across
    }
    contains(x: number, z: number) {
      const b = this.bounds
      if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) return false
      const { chain, across } = this.project(x, z)
      return chain >= 0 && chain <= this.length && Math.abs(across) <= this.width / 2
    }
    surface(x: number, z: number) {
      const { chain, level } = this.project(x, z)
      const floor = elevation(x, z)
      // Follow the ground at the path ends. The last cross tie on a
      // side trail instead meets the other boardwalk above the ground.
      const end = chain > this.length / 2
      const d = end ? this.length - chain : chain
      const reach = Math.min(this.length / 2, 8)
      if (d >= reach || (end && (this.name === shore || this.name === glade))) return Math.max(floor, level)
      const k = end ? this.segments.at(-1)! : this.segments[0]
      const h = end
        ? elevation(k.x + k.length * k.s, k.z + k.length * k.c) - k.h - k.dh
        : elevation(k.x, k.z) - k.h
      return Math.max(floor, level + h * (1 - clamp(d / reach)))
    }
    transfer(x: number, z: number) {
      const next = this.junction
      if (
        next?.contains(x, z) &&
        (!this.contains(x, z) || Math.abs(next.across(x, z)) + 0.035 < Math.abs(this.across(x, z)))
      )
        return next
    }
    carries() {
      return false
    }
    obstructed(_x: number, _z: number, r: number) {
      return r > 0.75
    }

    buildDeck(g: Batch) {
      const runs = this.segments,
        width = this.width / 2
      for (let j = 0; j < runs.length; j++) {
        const k = runs[j]
        const start = edge(runs[j - 1] ?? k, k),
          end = edge(k, runs[j + 1] ?? k)
        const point = (u: number, h: number, t: number): V => [
          k.x + k.s * t + u * (start[0] + ((end[0] - start[0]) * t) / k.length),
          h,
          k.z + k.c * t + u * (start[1] + ((end[1] - start[1]) * t) / k.length),
        ]
        const strip = (
          u: number,
          h: number,
          v: number,
          y: number,
          a: number,
          b: number,
          c: number,
          type = types.plain,
        ) =>
          g.quad(
            point(u, h, a),
            point(u, h, b),
            point(v, y, b),
            point(v, y, a),
            c,
            type,
            b - a,
            Math.hypot(u - v, h - y),
          )
        // Recessed joints between individual boards. A dark underlayer
        // covers their hairline gaps on the long viewing angles.
        const boards = Math.ceil(k.length / 0.214)
        strip(-width, 0.014, width, 0.014, 0, k.length, 0x514537)
        for (let i = 0; i < boards; i++) {
          const t = (k.length * i) / boards
          strip(
            -width,
            0.029,
            width,
            0.029,
            t,
            (k.length * (i + 1)) / boards - 0.008,
            timber[(i * 13 + j * 3) % timber.length],
            types.concrete,
          )
        }
        strip(-width, -0.149, width, -0.149, 0, k.length, 0x655647)
        const steel = this.style === 'steel' && j < 2
        const wire = this.style === 'wire' || steel || (this.name === east && j >= 8)
        const base = steel ? 0x617375 : wire ? 0xa17f5e : 0x988464
        const count = Math.ceil(k.length / (steel ? 2.85 : 2.32))
        const aPost = Math.atan2(k.s, k.c)
        for (const sign of [-1, 1]) {
          const u = sign * (width - 0.078)
          strip(sign * width, -0.213, sign * width, 0.032, 0, k.length, steel ? 0x515e5e : 0x75593e)
          const gapStart = this.name === east && j === 15 && sign > 0
          const gapEnd =
            (this.name === east && j === 14 && sign > 0) || (this.name === west && j === 1 && sign < 0)
          const gapWest = this.name === west && j === 2 && sign < 0
          const a = gapStart || gapWest ? 1.18 : 0,
            b = gapEnd ? k.length - 1.18 : k.length
          const cap = wire ? 1.12 : 1.055
          strip(u, cap - 0.107, u, cap, a, b, tint(base, 0.84))
          strip(u - 0.113, cap + 0.005, u + 0.113, cap + 0.005, a, b, tint(base, 1.18), types.concrete)
          strip(u, 0.074, u, 0.195, a, b, tint(base, 0.83))
          strip(u, 0.535, u, 0.633, a, b, tint(base, 0.96))
          // The wire material describes one panel (3 × 1.8 UV units).
          // Repeat it between the posts, including on the long straight.
          if (wire)
            for (let i = 0; i < count; i++) {
              const l = a + ((b - a) * i) / count,
                r = a + ((b - a) * (i + 1)) / count,
                d = u + sign * 0.031
              g.quad(
                point(d, 0.113, l),
                point(d, 0.113, r),
                point(d, cap - 0.074, r),
                point(d, cap - 0.074, l),
                0x493f36,
                types.fence,
                3,
                1.8,
              )
            }
          if (steel)
            for (let i = 0; i < count; i++) {
              const l = (k.length * i) / count,
                r = (k.length * (i + 1)) / count
              g.rod(point(u, 0.16, l), point(u, cap - 0.1, r), 0.042, 0x647372, 4)
              g.rod(point(u, cap - 0.1, l), point(u, 0.16, r), 0.042, 0x647372, 4)
            }
          for (let n = 0; n <= count; n++) {
            if (n === count && b === k.length && j < runs.length - 1) continue
            const t = a + ((b - a) * n) / count
            const [x, , z] = point(u, 0, t)
            const low = n % 2 === 0 ? Math.min(-0.25, elevation(x, z) - this.surface(x, z) - 0.085) : -0.15
            const w = steel ? 0.113 : 0.153
            g.box(x, (cap + low) / 2, z, w, cap - low, w, tint(base, 1.04), aPost, types.concrete)
          }
        }
      }
    }
  }
  const list = survey.map((s) => new Boardwalk(s))
  for (const [a, b] of [
    [east, shore],
    [west, glade],
  ]) {
    const main = list.find((k) => k.name === a)!,
      branch = list.find((k) => k.name === b)!
    main.junction = branch
    branch.junction = main
  }
  return list
}
