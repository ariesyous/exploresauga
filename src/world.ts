export type Point = [number, number]
export type Shape = { p: Point[]; holes?: Point[][] }
export type Building = Shape & { id: number; height: number; kind: string; name?: string }
export type Road = { p: Point[]; width: number; kind: string; name: string; oneway: boolean }
export type City = {
  origin: Point
  rotation: number
  bounds: [number, number, number, number]
  buildings: Building[]
  roads: Road[]
  surfaces: (Shape & { id: number; kind: string })[]
  trees: Point[]
  lamps: Point[]
  benches: Point[]
}

export const landmarks = [
  {
    id: 'square',
    name: 'Celebration Square',
    x: 3,
    z: 101,
    color: '#f58249',
    radius: 6,
    fact: 'On summer days the fountain is a splash pad. In winter, the same square becomes an outdoor skating rink.',
  },
  {
    id: 'civic',
    name: 'Civic Centre',
    x: -31,
    z: 164,
    color: '#ec6266',
    radius: 12,
    fact: 'The Civic Centre opened in 1987. Its clock tower and peaked roofs recall the farms that once stood in Mississauga.',
  },
  {
    id: 'arts',
    name: 'Living Arts Centre',
    x: -40,
    z: 271,
    color: '#9068c9',
    radius: 13,
    fact: 'The Living Arts Centre opened in 1997 and is home to Hammerson Hall and working artists’ studios.',
  },
  {
    id: 'mall',
    name: 'Square One',
    x: 371,
    z: 200,
    color: '#249fc5',
    radius: 18,
    fact: 'Square One Shopping Centre first opened in 1973, a year before Mississauga became a city.',
  },
  {
    id: 'kariya',
    name: 'Kariya Park',
    x: 483,
    z: -209,
    color: '#de639d',
    radius: 15,
    fact: 'The park is named for Mississauga’s sister city, Kariya, Japan. It opened in 1992 to celebrate ten years of friendship.',
  },
  {
    id: 'towers',
    name: 'Absolute World',
    x: 905,
    z: 56,
    color: '#29ad93',
    radius: 22,
    fact: 'These curving towers have 56 and 50 storeys. Their changing floor rotations give each tower a different silhouette.',
  },
]
export const modes = ['Walk', 'Bike', 'Scooter'] as const
export const speeds = [5 / 3.6, 18 / 3.6, 15 / 3.6]
export const start = { x: 3, z: 74, yaw: 0, pitch: 0.055 }
export const storageKey = 'exploresauga.v1'
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
export const approachAngle = (a: number, b: number, k: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
export function loadProgress(value: string | null): Set<string> {
  try {
    const saved = JSON.parse(value || '[]')
    if (Array.isArray(saved)) return new Set(landmarks.filter((l) => saved.includes(l.id)).map((l) => l.id))
  } catch {
    /* Ignore corrupt data. */
  }
  return new Set()
}
export function inRing(x: number, z: number, ps: Point[]) {
  let inside = false
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const [ax, az] = ps[i],
      [bx, bz] = ps[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
  }
  return inside
}
function nearEdge(x: number, z: number, [a, b]: Point, [c, d]: Point, r: number) {
  const dx = c - a,
    dz = d - b,
    t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1), 0, 1)
  return (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < r * r
}
function touches(x: number, z: number, shape: Shape, r: number) {
  if (inRing(x, z, shape.p) && !shape.holes?.some((p) => inRing(x, z, p))) return true
  const p = shape.p
  for (let i = 0; i < p.length; i++) if (nearEdge(x, z, p[i], p[(i + 1) % p.length], r)) return true
  return false
}

export type Obstacle = Shape & { height: number }
const key = (x: number, z: number) => Math.floor(x / 40) * 10000 + Math.floor(z / 40)
export class World {
  city: City
  grid = new Map<number, Obstacle[]>()
  streets = new Map<number, Road[]>()
  constructor(city: City) {
    this.city = city
    for (const b of city.buildings) this.obstacle(b)
    for (const w of city.surfaces) if (w.kind === 'water') this.obstacle({ ...w, height: 0.1 })
    for (const road of city.roads) if (road.name) this.index(road, this.streets, 48)
  }
  index<T extends Shape>(item: T, grid: Map<number, T[]>, r: number) {
    const xs = item.p.map((p) => p[0]),
      zs = item.p.map((p) => p[1])
    for (let x = Math.min(...xs) - r; x <= Math.max(...xs) + r + 40; x += 40) {
      for (let z = Math.min(...zs) - r; z <= Math.max(...zs) + r + 40; z += 40) {
        const k = key(x, z)
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k)!.push(item)
      }
    }
  }
  obstacle(o: Obstacle) {
    this.index(o, this.grid, 1)
  }
  block(x: number, z: number, w: number, d: number, height = 1) {
    const a = w / 2,
      b = d / 2
    this.obstacle({
      p: [
        [x - a, z - b],
        [x + a, z - b],
        [x + a, z + b],
        [x - a, z + b],
      ],
      height,
    })
  }
  blocked(x: number, z: number, y = 0, r = 0.26) {
    return this.grid.get(key(x, z))?.some((o) => o.height >= y && touches(x, z, o, r)) || false
  }
  street(x: number, z: number) {
    if (x > -42 && x < 54 && z >= -10 && z < 162) return landmarks[0].name
    for (const l of landmarks.slice(1))
      if (Math.hypot(l.x - x, l.z - z) < (l.id === 'kariya' ? 95 : 48)) return l.name
    let name = 'City Centre',
      distance = 70
    for (const road of this.streets.get(key(x, z)) || []) {
      for (let i = 1; i < road.p.length; i++) {
        const [a, b] = road.p[i - 1],
          [c, d] = road.p[i]
        const t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1), 0, 1)
        const gap = Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
        if (gap < distance) {
          name = road.name
          distance = gap
        }
      }
    }
    return name
  }
}

export class Player {
  x = start.x
  z = start.z
  yaw = start.yaw
  pitch = start.pitch
  facing = 0
  mode = 0
  speed = 0
  stride = 0
  distance = 0
  atEdge = false
  reset() {
    Object.assign(this, start)
    this.speed = this.stride = this.facing = 0
    this.atEdge = false
  }
  step(dt: number, right: number, forward: number, world: World) {
    const mag = Math.hypot(right, forward)
    const strength = Math.min(mag, 1)
    this.speed += (strength * speeds[this.mode] - this.speed) * (1 - Math.exp(-dt * 14))
    const target = this.yaw + Math.atan2(right, forward)
    if (mag > 0.001) this.facing = approachAngle(this.facing, target, 1 - Math.exp(-dt * 16))
    let amount = this.speed * dt
    if (this.speed < 0.005 || !mag) amount = 0
    const angle = this.mode === 0 ? target : this.facing
    const dx = Math.sin(angle) * amount,
      dz = Math.cos(angle) * amount
    const [left, bottom, r, t] = world.city.bounds,
      x = this.x,
      z = this.z
    const nx = clamp(x + dx, left, r),
      nz = clamp(z + dz, bottom, t)
    this.atEdge = nx !== x + dx || nz !== z + dz
    if (!world.blocked(nx, z)) this.x = nx
    if (!world.blocked(this.x, nz)) this.z = nz
    const traveled = Math.hypot(this.x - x, this.z - z)
    this.distance += traveled
    this.stride += traveled * (this.mode === 0 ? 4.9 : 1.65)
    return traveled
  }
}
