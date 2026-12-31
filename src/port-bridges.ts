import type { Bridge } from './bridges.ts'
import { Batch, types, type V } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, Road, World } from './world.ts'

// OSM mapped centreline of the separate Waterfront Trail bridge, looking east.
const trail: Point[] = [
  [-199, -6162],
  [-184.5, -6161.5],
  [-183, -6161],
  [-161.5, -6138],
  [-159, -6136],
  [-156.5, -6135.5],
  [-109, -6133.5],
]
const slope = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t * t * (3 - 2 * t)
}

// Miter the slab, edge beams and rails together at each change of heading.
// A narrow mesh inside each tubular railing keeps the river visible through it.
function slab(g: Batch, line: Point[], width: number, road: boolean) {
  const beam = road ? 0x506b78 : 0x43555b,
    steel = road ? 0xe3e5e4 : 0x39454a
  const depth = road ? 1.12 : 0.53
  const angle = (i: number) => Math.atan2(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1])
  const joints = line.map(([x, z], i) => {
    const a = angle(Math.max(0, i - 1)),
      b = angle(Math.min(i, line.length - 2)),
      scale = 1 / Math.cos((b - a) / 2)
    return (u: number, h: number): V => [
      x + u * Math.cos((a + b) / 2) * scale,
      h,
      z - u * Math.sin((a + b) / 2) * scale,
    ]
  })
  const w = width / 2
  for (let i = 1; i < line.length; i++) {
    const a = joints[i - 1],
      b = joints[i]
    const length = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    const n = Math.ceil(length / 2.9)
    const section = (u: number, h: number, t: number): V => {
      const [x, , z] = a(u, h),
        [X, , Z] = b(u, h)
      return [x + (X - x) * t, h, z + (Z - z) * t]
    }
    for (const h of [0.003, -depth])
      g.quad(a(-w, h), a(w, h), b(w, h), b(-w, h), h > 0 ? 0xbebcb5 : 0x565959, types.concrete, width, length)
    for (const side of [-1, 1]) {
      const edge = side * w,
        railing = side * (w - 0.17)
      for (const [top, bottom, color] of [
        [0.09, -0.18, 0xc3beb3],
        [-0.18, -depth + 0.085, beam],
        [-depth + 0.085, -depth, 0x29373d],
      ]) {
        g.quad(a(edge, top), b(edge, top), b(edge, bottom), a(edge, bottom), color)
      }
      g.quad(a(edge, 0.09), b(edge, 0.09), b(railing, 0.09), a(railing, 0.09), 0xd5d2c9)
      for (let j = 0; j < n; j++) {
        const p = (h: number) => section(railing, h, j / n)
        const q = (h: number) => section(railing, h, (j + 1) / n)
        g.rod(p(0.04), p(1.18), 0.055, steel, 5)
        if (j === n - 1) g.rod(q(0.04), q(1.18), 0.055, steel, 5)
        g.rod(p(1.18), q(1.18), 0.057, steel, 6)
        g.rod(p(0.21), q(0.21), 0.039, steel, 5)
        g.quad(p(0.21), q(0.21), q(1.18), p(1.18), steel, types.fence, 3, 1.8)
        if (road) g.rod(p(-depth), p(-0.18), 0.047, beam, 4)
      }
    }
  }
}

function jetty(g: Batch, b: Bridge, world: World) {
  const yaw = Math.atan2(b.s, b.c)
  // A central strip of cross-laid planks and two concrete bench plinths.
  const block = (u: number, y: number, v: number, w: number, h: number, d: number, c: number) => {
    const [x, z] = b.local(u, v)
    g.box(x, y, z, w, h, d, c, yaw)
  }
  block(0, -0.69, 0, 6, 1.39, 64, 0x6e6257)
  for (let i = 0; i < 256; i++) {
    const [x, z] = b.local(0, -31.875 + i * 0.25)
    g.ground(x, z, 3.12, 0.238, 0.028, [0xb5a184, 0xbda98a, 0xa9967d, 0xb7a98d, 0xb4a288][i % 5], 0, yaw)
  }
  for (const direction of [-1, 1]) {
    block(direction * 2.24, 0.004, 0, 1.36, 0.045, 64, 0xbdb2a1)
    block(direction * 2.92, 0.084, 0, 0.16, 0.18, 64, 0x7b6956)
    for (let v = -31; v <= 31; v += 4) block(direction * 2.75, -1.08, v, 0.32, 2.15, 0.34, 0x4b433d)
  }
  for (let i = -2; i <= 2; i++) block(i * 1.45, 0.58, 31.8, 0.077, 1.2, 0.077, 0x37464b)
  for (let j = 0; j < 6; j++) block(0, 0.15 + j * 0.2, 31.8, 5.86, 0.04, 0.045, 0x3a454a)
  // Keep the end of the pier closed. The water around its sides is also
  // solid to walkers and riders, including when the district is streamed.
  world.obstacle({ p: [b.local(-3, 32), b.local(3, 32), b.local(3, 32.3), b.local(-3, 32.3)], height: 3 })
}

export function portBridges(Span: typeof Bridge): Bridge[] {
  class Crossing extends Span {
    constructor(name: string, a: Point, b: Point, width: number, height: number, ramp = 14) {
      super(
        name,
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        Math.atan2(b[0] - a[0], b[1] - a[1]),
        width,
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        ramp,
        height,
      )
    }
    height(_x: number, _v: number) {
      return this.level
    }
    private grade = (x: number, z: number, h: number) => {
      const v = this.along(x, z)
      return h + Math.max(0, this.height(x, v) - h) * slope((this.half + this.ramp - 5 - Math.abs(v)) / 8)
    }
    surface(x: number, z: number) {
      return elevation(x, z, this.grade)
    }
    buildDeck(g: Batch) {
      slab(g, [this.local(0, -this.half), this.local(0, this.half)], this.width, this.width > 8)
    }
  }

  class Lakeshore extends Crossing {
    // The lighthouse lookout shares the west approach at sidewalk level.
    // Model the projecting end above the exposed painted retaining wall.
    across(x: number, z: number) {
      const u = super.across(x, z)
      if (x < -187 || x > -179.7 || u < 9.8 || z < -6139.5) return u
      const edge = Math.min(-179.75 - x, z + 6139.5)
      return Math.max(9.8, this.width / 2 - edge)
    }
    // DSM cross-section. Retain the subtle crown and approach grades.
    height(_x: number, v: number) {
      return this.level - 0.00042 * v * v
    }
    carries(r: Road) {
      return (
        (r.name.startsWith('Lakeshore Road') || r.kind === 'footway') &&
        super.carries({ ...r, name: this.name })
      )
    }
    buildDeck(g: Batch) {
      super.buildDeck(g)
      const yaw = Math.atan2(this.s, this.c)
      // East bearing is set back from the riverbank path below the road.
      for (const v of [-29.2, 34.1]) {
        const [x, z] = this.local(0, v)
        g.box(x, -2.58, z, 21.7, 5.1, 0.76, 0xa69d91, yaw, types.concrete)
        g.box(x, -0.49, z, 22.2, 0.5, 1.12, 0xc4bbaf, yaw)
      }
      for (const v of [-19.65, 0, 19.65]) {
        const [x, z] = this.local(0, v)
        g.box(x, -1.38, z, 20.83, 0.55, 1.53, 0xa2968b, yaw)
        for (const u of [-8.55, -2.85, 2.85, 8.55]) {
          const [a, b] = this.local(u, v)
          g.cylinder(a, -5.16, b, 0.53, 3.64, 0x998e83, 10, 0.66, types.concrete)
        }
      }
      for (const u of [-8.4, -4.2, 0, 4.2, 8.4]) {
        const [x, z] = this.local(u, 0)
        g.box(x, -1.12, z, 0.38, 0.18, 58.75, 0x445663, yaw)
      }
      // Lighting mast above the south sidewalk at the middle of the river.
      const [x, z] = this.local(10.28, 1.25)
      g.cylinder(x, 0.07, z, 0.155, 1.15, 0x32454c, 8, 0.125)
      g.cylinder(x, 1.13, z, 0.092, 6.4, 0x455156, 8, 0.058)
      for (const side of [-1, 1]) {
        const [a, b] = this.local(10.28, 1.25 + side * 0.96)
        g.rod([x, 6.78, z], [a, 6.78, b], 0.036, 0x465253, 6)
        g.cylinder(a, 6.28, b, 0.305, 0.26, 0x354249, 10, 0.075)
        g.cylinder(a, 6.26, b, 0.268, 0.028, 0xffedc6, 10)
      }
    }
  }

  class Waterfront extends Crossing {
    // x increases along this whole span. The west approach bends north,
    // while the east half straightens to run parallel to Lakeshore Road.
    constructor() {
      super('Waterfront Trail', trail[0], trail[trail.length - 1], 4.45, 78.6)
      this.half = (trail[trail.length - 1][0] - trail[0][0]) / 2
      this.z = this.local(0, 0)[1]
    }
    local(u: number, v: number): Point {
      const x = this.x + v
      let i = 1
      while (i < trail.length - 1 && x > trail[i][0]) i++
      const [a, b] = trail[i - 1]
      const m = (trail[i][1] - b) / (trail[i][0] - a)
      return [x, b + (x - a) * m - u * Math.hypot(1, m)]
    }
    along(x: number) {
      return x - this.x
    }
    across(x: number, z: number) {
      let best = Infinity
      for (let i = 1; i < trail.length; i++) {
        const [a, b] = trail[i - 1],
          dx = trail[i][0] - a,
          dz = trail[i][1] - b
        const t = Math.max(
          i === 1 ? -2 : 0,
          Math.min(i === trail.length - 1 ? 2 : 1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
        )
        const distance = Math.hypot(x - a - dx * t, z - b - dz * t)
        if (distance < Math.abs(best)) best = (x - a) * dz > (z - b) * dx ? distance : -distance
      }
      return best
    }
    contains(x: number, z: number) {
      return (
        Math.abs(this.along(x)) < this.half + this.ramp &&
        z > -6166 &&
        z < -6130 &&
        Math.abs(this.across(x, z)) < this.width / 2
      )
    }
    height(x: number) {
      // Longitudinal levels from samples on the centreline, above the water.
      const e =
        x < -184
          ? 76.05 + 0.08 * (x + 199)
          : x < -157
            ? 77.25 + 0.05 * (x + 184)
            : 78.6 - 0.37 * slope((x + 139) / 30)
      return e - 150
    }
    carries(r: Road) {
      return (r.kind === 'cycleway' || r.kind === 'footway') && r.p.some(([x, z]) => this.contains(x, z))
    }
    buildDeck(g: Batch) {
      slab(g, trail, this.width, false)
      for (const [x, z] of [
        [-184, -6161],
        [-171, -6148],
        [-157, -6135.5],
        [-137, -6134.7],
        [-115, -6133.75],
      ]) {
        const bottom = Math.min(-0.6, elevation(x, z) - this.surface(x, z) - 0.24)
        g.cylinder(x, bottom, z, 0.36, -bottom - 0.43, 0xb0aaa2, 9, 0.42, types.concrete)
        g.cylinder(x, -0.77, z, 0.63, 0.34, 0x969494, 8, 0.99)
      }
    }
  }

  class Pier extends Crossing {
    contains(x: number, z: number) {
      return this.along(x, z) < 32 && super.contains(x, z)
    }
    carries(r: Road) {
      return r.kind === 'footway' && r.p.some(([x, z]) => x === -103.5 && z === -6229)
    }
    buildDeck(g: Batch, world?: World) {
      if (world) jetty(g, this, world)
    }
  }
  return [
    new Lakeshore('Lakeshore Road', [-180.5, -6118.5], [-121.5, -6116], 21.9, 78.79, 22),
    new Waterfront(),
    new Pier('Credit Village Marina', [-106.5, -6165], [-103.5, -6229], 6, 76.05),
    new Crossing('Waterfront Trail', [-249, -6524], [-245.5, -6529], 4.3, 76.22),
    new Crossing('Eaglewood Boulevard', [499, -5527], [513, -5527.5], 23.1, 83.74),
    new Crossing('Mary Fix Creek', [498.5, -5565], [511, -5565.5], 3.6, 83.72),
  ]
}
