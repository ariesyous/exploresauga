import { inRing } from './spatial.ts'
export { random, inRing } from './spatial.ts'
import { advanceDeck, deckAt, type Bridge } from './bridges.ts'
import { elevation, surfaceHeight } from './terrain.ts'
import { sites } from './sites.ts'
export type Point = [number, number]
export type Shape = { p: Point[]; holes?: Point[][] }
export type Building = Shape & { id: number; height: number; kind: string; name?: string }
export type Road = { p: Point[]; width: number; kind: string; name: string; oneway: boolean; layer?: number }
export type City = {
  origin: Point
  rotation: number
  bounds: [number, number, number, number]
  buildings: Building[]
  backdrop: (Shape & { height?: number; width?: number })[]
  woods: (Shape & { id: number })[]
  mallParts: (Shape & { id: number; height: number; base: number })[]
  entrances: { number: number; p: Point }[]
  tracks: (Shape & { id: number })[]
  platforms: (Shape & { id: number })[]
  stops: { ref: string; p: Point }[]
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
    view: { x: 9, z: 11, altitude: 69, yaw: -0.053, pitch: 0.53 },
    x: 3,
    z: 101,
    color: '#f58249',
    radius: 6,
    fact: 'On summer days the fountain is a splash pad. In winter, the same square becomes an outdoor skating rink.',
  },
  {
    id: 'civic',
    name: 'Civic Centre',
    view: { x: 65, z: 101, altitude: 80, yaw: -0.89, pitch: 0.42 },
    x: -31,
    z: 164,
    color: '#ec6266',
    radius: 12,
    fact: 'The Civic Centre opened in 1987. Its clock tower and peaked roofs recall the farms that once stood in Mississauga.',
  },
  {
    id: 'arts',
    name: 'Living Arts Centre',
    view: { x: 42, z: 260, altitude: 48, yaw: -1.03, pitch: 0.39 },
    x: -40,
    z: 271,
    color: '#9068c9',
    radius: 13,
    fact: 'The Living Arts Centre opened in 1997 and is home to Hammerson Hall and working artists’ studios.',
  },
  {
    id: 'mall',
    name: 'Square One',
    view: { x: 305, z: 99, altitude: 94, yaw: 0.076, pitch: 0.54 },
    x: 303,
    z: 209,
    color: '#249fc5',
    radius: 18,
    fact: 'Square One Shopping Centre first opened in 1973, a year before Mississauga became a city.',
  },
  {
    id: 'kariya',
    name: 'Kariya Park',
    view: { x: 517, z: -146, altitude: 75, yaw: -2.76, pitch: 0.68 },
    x: 483,
    z: -209,
    color: '#de639d',
    radius: 15,
    fact: 'The park is named for Mississauga’s sister city, Kariya, Japan. It opened in 1992 to celebrate ten years of friendship.',
  },
  {
    id: 'towers',
    name: 'Absolute World',
    view: { x: 782, z: 190, altitude: 94, yaw: 2.23, pitch: 0.156 },
    x: 905,
    z: 56,
    color: '#29ad93',
    radius: 22,
    fact: 'These curving towers have 56 and 50 storeys. Their changing floor rotations give each tower a different silhouette.',
  },
  {
    id: 'terminal',
    name: 'City Centre Transit Terminal',
    view: { x: 374, z: 671, altitude: 47, yaw: -1.89, pitch: 0.49 },
    x: 295,
    z: 637,
    arrival: { x: 303, z: 654, yaw: 0.21, pitch: -0.067 },
    color: '#f47735',
    radius: 19,
    fact: 'The MiWay platforms are on the island south of Rathburn Road. The Square One GO bus stops are farther north along Station Gate Road.',
  },
  {
    id: 'sheridan',
    name: 'Sheridan College',
    view: { x: 123, z: 558, altitude: 48, yaw: -1.34, pitch: 0.37 },
    x: 68,
    z: 552,
    color: '#4294ef',
    radius: 21,
    fact: 'Sheridan’s Hazel McCallion Campus spans both sides of Square One Drive. The pedestrian bridge connects the A and B buildings.',
  },
  {
    id: 'cineplex',
    name: 'Cineplex Cinemas',
    view: { x: -19, z: 768, altitude: 49, yaw: -0.85, pitch: 0.4 },
    x: -55,
    z: 824,
    arrival: { x: -40, z: 815, yaw: -0.96, pitch: -0.2 },
    color: '#b798ff',
    radius: 17,
    fact: 'The round Coliseum opened with ten screens in 1997. Two more screens and an IMAX theatre followed in 1999.',
  },
  {
    id: 'speck',
    name: 'Mississauga Executive Centre',
    view: { x: 908, z: 367, altitude: 82, yaw: 1.491, pitch: 0.521 },
    x: 934.8,
    z: 367,
    arrival: { x: 934.8, z: 367, yaw: 0.775, pitch: -0.316 },
    color: '#49cace',
    radius: 18,
    fact: 'Four mirrored office towers flank Cooksville Creek at Robert Speck Parkway. The granite fountain marks the southwest corner of the first tower’s plaza.',
  },
]
// The corner on Burnhamthorpe gives a second view of the south tower from a vehicle.
export function atLandmark(p: Point, index: number) {
  const l = landmarks[index]
  return (
    Math.hypot(p[0] - l.x, p[1] - l.z) <= l.radius ||
    (l.id === 'towers' && Math.hypot(p[0] - 943, p[1] + 36) < 23)
  )
}
export const modes = ['Walk', 'Bike', 'Scooter', 'Drive', 'Fly'] as const
export const flightKmh = { min: 15, max: 250, step: 5 }
export const speeds = [5 / 3.6, 18 / 3.6, 15 / 3.6, 80 / 3.6, flightKmh.max / 3.6]
// Eastbound on Burnhamthorpe just west of Sussex Gate. The parked camera looks up at Absolute World.
export const start = { x: 701, z: -45.9, facing: Math.PI / 2 + 0.001, yaw: 1.293, pitch: -0.093 }
export const storageKey = 'exploresauga.v1'
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
export const approachAngle = (a: number, b: number, k: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
/** Every card in the city: the City Centre landmarks, then the neighbourhoods. */
export const cards: readonly { id: string; name: string; x: number; z: number }[] = [...landmarks, ...sites]
export function loadProgress(value: string | null): Set<string> {
  try {
    const saved = JSON.parse(value || '[]')
    if (Array.isArray(saved)) return new Set(cards.filter((l) => saved.includes(l.id)).map((l) => l.id))
  } catch {
    /* Ignore corrupt data. */
  }
  return new Set()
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

export type Obstacle = Shape & { water?: boolean; height: number; minHeight?: number; boardwalk?: Point[] }
const key = (x: number, z: number) => Math.floor(x / 40) * 10000 + Math.floor(z / 40)
export type Region = {
  bounds: City['bounds']
  inside(x: number, z: number): boolean
  blocked(x: number, z: number, y: number, r: number): boolean
  street(x: number, z: number): string | undefined
}
export class World {
  region?: Region
  allowCrossings = false
  get bounds() {
    return this.region?.bounds ?? this.city.bounds
  }
  city: City
  grid = new Map<number, Obstacle[]>()
  tarmac = new Map<number, Road[]>()
  streets = new Map<number, Road[]>()
  constructor(city: City, customObstacles?: ReadonlySet<number>, allowCrossings = false) {
    this.allowCrossings = allowCrossings
    this.city = city
    for (const b of city.buildings) if (!customObstacles?.has(b.id)) this.obstacle(b)
    const deck = city.surfaces.find((s) => s.id === 1532583260)
    for (const w of city.surfaces)
      if (w.kind === 'water')
        this.obstacle({ ...w, water: true, height: 0.1, boardwalk: w.id === 47161380 ? deck?.p : undefined })
    for (const road of city.roads) {
      if (road.name) this.index(road, this.streets, 48)
      if (road.width >= 3 || this.allowCrossings) this.index(road, this.tarmac, road.width / 2 + 2)
    }
  }
  // Rebuild a tile indexed in the worker without indexing it again.
  static restore(city: City, indexes: Pick<World, 'grid' | 'tarmac' | 'streets'>) {
    const world = new World({ ...city, buildings: [], roads: [], surfaces: [] }, undefined, true)
    world.city = city
    world.grid = indexes.grid
    world.tarmac = indexes.tarmac
    world.streets = indexes.streets
    return world
  }
  onRoad(x: number, z: number, margin = 0.35) {
    for (const r of this.tarmac.get(key(x, z)) || []) {
      for (let i = 1; i < r.p.length; i++)
        if (nearEdge(x, z, r.p[i - 1], r.p[i], r.width / 2 + margin)) return true
    }
    return false
  }
  /** The closest indexed road within r metres that passes the test. */
  nearestRoad(x: number, z: number, r: number, test: (road: Road) => boolean) {
    let road: Road | undefined,
      best = r
    for (const candidate of this.tarmac.get(key(x, z)) || []) {
      if (!test(candidate)) continue
      for (let i = 1; i < candidate.p.length; i++) {
        const [a, b] = candidate.p[i - 1],
          [c, d] = candidate.p[i]
        const t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1), 0, 1)
        const gap = Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
        if (gap < best) {
          best = gap
          road = candidate
        }
      }
    }
    return road && { road, gap: best }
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
    this.index(o, this.grid, 1.1)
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
  blocked(x: number, z: number, y = 0, r = 0.26, bridge?: Bridge) {
    if (bridge && bridge.contains(x, z) && bridge.surface(x, z) - elevation(x, z) > 0.45)
      return !!bridge.obstructed?.(x, z, r) || Math.abs(bridge.across(x, z)) + r > bridge.width / 2 - 0.37
    if (y > 0 && !bridge) {
      const over = deckAt(x, z, undefined, elevation(x, z) + y + 2.2)
      if (over) {
        const gap = over.surface(x, z) - elevation(x, z)
        if (gap > 1 && y < gap + 0.15 && y > gap - 2.2) return true
      }
    }
    if (this.region?.blocked(x, z, y, r)) return true
    return (
      this.grid
        .get(key(x, z))
        ?.some(
          (o) =>
            o.height >= y &&
            (o.minHeight ?? 0) <= y + 1 &&
            touches(x, z, o, r) &&
            !(o.water && this.allowCrossings && this.onRoad(x, z, 0)) &&
            !(o.boardwalk && inRing(x, z, o.boardwalk)),
        ) || false
    )
  }
  street(x: number, z: number, fallback = 'City Centre') {
    const district = this.region?.street(x, z)
    if (district) return district
    if (x > -42 && x < 54 && z >= -10 && z < 162) return landmarks[0].name
    if (x >= 265 && x <= 328 && z >= 596 && z <= 728) return 'City Centre Transit Terminal'
    if (x >= 277 && x <= 331 && z >= 822 && z <= 961) return 'Square One GO Bus Terminal'
    if (x >= -48 && x <= 112 && z >= 433 && z <= 708) return 'Sheridan College'
    for (const l of landmarks.slice(1))
      if (Math.hypot(l.x - x, l.z - z) < (l.id === 'kariya' ? 95 : 48)) return l.name
    let name = fallback,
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

// Views over water and terminal ramps can start on a specific deck.
// Ground under an overpass remains an independent arrival.
export type DeckPose = { x: number; z: number; onDeck?: boolean; deckName?: string }
export const arrivalDeck = (p: DeckPose) => (p.onDeck ? deckAt(p.x, p.z, p.deckName) : undefined)

export class Player {
  bridge?: Bridge
  get ground() {
    return this.bridge?.surface(this.x, this.z) ?? surfaceHeight(this.x, this.z)
  }
  x = start.x
  z = start.z
  yaw = start.yaw
  pitch = start.pitch
  facing = start.facing
  mode = 3
  steering = 0
  braking = false
  freeLook = 0
  firstPerson = false
  get driving() {
    return this.mode === 3
  }
  get flying() {
    return this.mode === 4
  }
  altitude = 0
  flightLimit = flightKmh.max
  followPitch = false
  autoCenter = true
  vx = 0
  vy = 0
  vz = 0
  stop() {
    this.speed = this.stride = this.steering = this.freeLook = 0
    this.vx = this.vy = this.vz = 0
    this.braking = this.atEdge = false
    this.altitude = this.flying ? 96 : 0
    if (this.flying) this.pitch = 0.22
  }
  speed = 0
  stride = 0
  distance = 0
  atEdge = false
  reset() {
    this.bridge = undefined
    Object.assign(this, start)
    this.firstPerson = false
    if (!this.driving) this.pitch = 0
    this.stop()
  }
  switchTo(mode: number, world: World) {
    if (mode === this.mode) return true
    const landing = this.flying ? deckAt(this.x, this.z, undefined, this.ground + this.altitude) : this.bridge
    if (mode === 3 && !this.canPark(this.x, this.z, this.yaw, world, landing)) return false
    if (this.flying && world.blocked(this.x, this.z, 0, 0.26, landing)) return false
    this.bridge = mode === 4 ? undefined : landing
    this.mode = mode
    this.facing = this.yaw
    this.pitch = 0
    this.stop()
    // A walking avatar can stand closer to a wall than the free camera.
    if (this.flying)
      while (this.altitude < 320 && world.blocked(this.x, this.z, this.altitude - 1, 0.85)) this.altitude++
    return true
  }
  // Overlapping discs approximate the body, including both overhangs.
  canPark(x: number, z: number, facing: number, world: World, bridge = this.bridge) {
    const [l, b, r, t] = world.bounds
    for (const u of [-1.34, 0, 1.34]) {
      const a = x + Math.sin(facing) * u,
        c = z + Math.cos(facing) * u
      if (a < l + 1 || a > r - 1 || c < b + 1 || c > t - 1 || world.blocked(a, c, 0, 1, bridge)) return false
    }
    return true
  }
  drive(dt: number, turn: number, throttle: number, world: World, brake: boolean) {
    turn = clamp(turn, -1, 1)
    throttle = clamp(throttle, -1, 1)
    const speed = Math.abs(this.speed)
    this.braking = brake || throttle * this.speed < 0
    const decel = brake ? 14 : this.braking ? 10 : 1.45 + 0.06 * speed
    if (this.braking || !throttle) {
      this.speed -= Math.sign(this.speed) * Math.min(speed, dt * decel)
    } else {
      const acceleration = throttle < 0 ? 3.5 : 5.8 - speed * 0.137
      this.speed = clamp(this.speed + throttle * acceleration * dt, -5.5, speeds[3])
    }
    // Bicycle steering model with speed-sensitive lock and a quicker return to centre.
    this.steering += (turn - this.steering) * (1 - Math.exp(-dt * (turn ? 7.5 : 14)))
    const lock = 0.59 / (1 + 0.011 * speed * speed)
    const ds = this.speed * dt
    const da = (Math.tan(this.steering * lock) * ds) / 2.75
    const a = this.facing + da * 0.5
    const x = this.x + Math.sin(a) * ds,
      z = this.z + Math.cos(a) * ds
    let travel = Math.abs(ds)
    this.atEdge = false
    if (travel && !this.roll(a, ds, da, world)) {
      const [l, b, r, t] = world.bounds
      this.atEdge = Math.min(x - l, r - x, z - b, t - z) < 2.4 || world.region?.inside(x, z) === false
      travel = this.scrape(a, ds, dt, world)
      if (!travel) this.speed = 0
    }
    this.freeLook = Math.max(0, this.freeLook - dt)
    if (this.autoCenter && !this.freeLook && speed > 0.1) {
      this.yaw = approachAngle(this.yaw, this.facing, 1 - Math.exp(-dt * 6.5))
      this.pitch += ((this.firstPerson ? 0 : 0.032) - this.pitch) * (1 - Math.exp(-dt * 2.8))
    }
    return travel
  }
  // Move the car if its whole body fits, turning it by da.
  private roll(angle: number, ds: number, da: number, world: World) {
    const x = this.x + Math.sin(angle) * ds,
      z = this.z + Math.cos(angle) * ds
    const deck = advanceDeck(this.bridge, x, z, 1)
    if (deck === false || !this.canPark(x, z, this.facing + da, world, deck)) return false
    this.bridge = deck
    this.x = x
    this.z = z
    this.facing += da
    if (!this.autoCenter) this.yaw += da
    this.distance += Math.abs(ds)
    this.stride += ds / 0.36
    return true
  }
  // Slide along a wall met at an angle. Each contact turns the nose toward the
  // clear side and costs the part of the speed that was driving into the wall,
  // so a glancing touch barely slows the car and a head-on one still stops it.
  private scrape(angle: number, ds: number, dt: number, world: World) {
    if (this.roll(angle, ds, 0, world)) return Math.abs(ds)
    for (let off = 0.12; off < 1; off += 0.14)
      for (const side of [1, -1]) {
        const course = angle + side * off
        // Look a car's width ahead. Without it the last few centimetres in
        // front of a wall would read as a way around it.
        const reach = Math.sign(ds) * 1.2
        const u = this.x + Math.sin(course) * reach,
          v = this.z + Math.cos(course) * reach
        if (!this.canPark(u, v, this.facing, world)) continue
        const along = ds * Math.cos(off)
        for (const turn of [side * Math.min(off, dt * 2.4), 0])
          if (this.roll(course, along, turn, world)) {
            this.speed *= Math.cos(off) ** (dt * 60)
            return Math.abs(along)
          }
      }
    return 0
  }
  fly(dt: number, right: number, forward: number, up: number, world: World) {
    const pitch = this.followPitch ? this.pitch : 0
    const y = up - forward * Math.sin(pitch)
    const along = forward * Math.cos(pitch)
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw)
    const limit = clamp(this.flightLimit, flightKmh.min, flightKmh.max) / 3.6
    const gain = limit / Math.max(1, Math.hypot(right, along, y))
    const ease = 1 - Math.exp(-dt * (right || forward || up ? 7 : 14))
    this.vx += ((right * c + along * s) * gain - this.vx) * ease
    this.vz += ((along * c - right * s) * gain - this.vz) * ease
    this.vy += (y * gain - this.vy) * ease
    const ratio = Math.max(1, Math.hypot(this.vx, this.vy, this.vz) / limit)
    this.vx /= ratio
    this.vy /= ratio
    this.vz /= ratio
    const [l, b, r, t] = world.bounds
    const x = this.x,
      z = this.z,
      h = this.altitude
    const nx = clamp(x + this.vx * dt, l, r),
      nz = clamp(z + this.vz * dt, b, t)
    const nh = clamp(h + this.vy * dt, 1.7, 320)
    this.atEdge = nx !== x + this.vx * dt || nz !== z + this.vz * dt || world.region?.inside(nx, nz) === false
    // Check each axis independently so the camera slides along walls and roofs.
    if (!world.blocked(x, z, nh - 1, 0.85)) this.altitude = nh
    else this.vy = 0
    if (!world.blocked(nx, z, this.altitude - 1, 0.85)) this.x = nx
    else this.vx = 0
    if (!world.blocked(this.x, nz, this.altitude - 1, 0.85)) this.z = nz
    else this.vz = 0
    if (this.altitude === 1.7 || this.altitude === 320) this.vy = 0
    const traveled = Math.hypot(this.x - x, this.z - z, this.altitude - h)
    this.speed = dt ? traveled / dt : 0
    this.distance += traveled
    return traveled
  }
  step(dt: number, right: number, forward: number, world: World, brake = false, up = 0) {
    if (this.flying) {
      // At 250 km/h a 60 Hz frame travels over a metre. Keep collision
      // samples within 60 cm so thin decks still stop a fast descent.
      const steps = Math.max(1, Math.ceil((speeds[4] * dt) / 0.6))
      let distance = 0
      for (let i = 0; i < steps; i++) distance += this.fly(dt / steps, right, forward, up, world)
      return distance
    }
    if (this.driving) return this.drive(dt, right, forward, world, brake)
    const mag = Math.hypot(right, forward)
    const strength = Math.min(mag, 1)
    this.speed += (strength * speeds[this.mode] - this.speed) * (1 - Math.exp(-dt * 14))
    const target = this.yaw + Math.atan2(right, forward)
    if (mag > 0.001) this.facing = approachAngle(this.facing, target, 1 - Math.exp(-dt * 16))
    let amount = this.speed * dt
    if (this.speed < 0.005 || !mag) amount = 0
    const angle = target
    const dx = Math.sin(angle) * amount,
      dz = Math.cos(angle) * amount
    const [left, bottom, r, t] = world.bounds,
      x = this.x,
      z = this.z
    const nx = clamp(x + dx, left, r),
      nz = clamp(z + dz, bottom, t)
    this.atEdge = nx !== x + dx || nz !== z + dz || world.region?.inside(nx, nz) === false
    const dxDeck = advanceDeck(this.bridge, nx, z, 0.26)
    if (dxDeck !== false && !world.blocked(nx, z, 0, 0.26, dxDeck)) {
      this.x = nx
      this.bridge = dxDeck
    }
    const dzDeck = advanceDeck(this.bridge, this.x, nz, 0.26)
    if (dzDeck !== false && !world.blocked(this.x, nz, 0, 0.26, dzDeck)) {
      this.z = nz
      this.bridge = dzDeck
    }
    const traveled = Math.hypot(this.x - x, this.z - z)
    this.distance += traveled
    this.stride += traveled * (this.mode === 0 ? 4.9 : 1.65)
    return traveled
  }
}
