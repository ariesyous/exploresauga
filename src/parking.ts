import { Batch, cos, sin, types, yrot, offset, type V } from './geometry.ts'
import { facade, chalk, silver } from './architecture.ts'
import { inRing, landmarks, random, type World, type Point, type Building } from './world.ts'

type Section = (x: number, z: number, id: string) => Batch
const paints = [0xeceae6, 0x8a959d, 0x232831, 0x303e53, 0xbfc0c5, 0x962b2a, 0xe9edf2, 0x414243]
const concrete = 0xbfb9a9

// Tall parking standards on cast concrete plinths, with back-to-back fittings.
// Their positions come from the street_lamp nodes inside each parking polygon.
function lotLight(g: Batch, x: number, z: number, a: number) {
  const start = g.positions.length
  const { box } = facade(g, x, z, a)
  g.cylinder(x, -0.045, z, 0.385, 1.05, concrete, 8, 0.34)
  g.cylinder(x, 0.94, z, 0.162, 10.74, 0xb9b9b4, 7, 0.083)
  box(0, 11.4, 0, 2.08, 0.12, 0.12, 0x7d8586)
  for (const side of [-1, 1]) {
    box(side * 1.02, 11.41, 0, 0.81, 0.182, 0.56, 0x535a5e)
    box(side * 1.02, 11.304, 0, 0.73, 0.04, 0.47, 0xe6e7df, types.glow)
  }
  g.foundation(start, x, z)
}

// Low-detail parked vehicles share a neighbourhood draw call. The player car uses its own model.
export function parked(g: Batch, x: number, z: number, h: number, a: number, rng: () => number) {
  const c = paints[Math.floor(rng() * paints.length)]
  const suv = rng() < 0.38,
    y = suv ? 1.72 : 1.44
  const p = (u: number, b: number, v: number): V => offset([x, h, z], yrot(u, b, v, a))
  const ring = (w: number, y: number, back: number, front: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const t = ((i + 0.5) * Math.PI) / 6
      const profile = (v: number) => Math.sign(v) * Math.abs(v) ** 0.27
      return p(w * profile(sin(t)), y, (back + front) / 2 + ((front - back) * profile(cos(t))) / 2)
    })
  const belt = ring(0.9, 0.86, -2.17, 2.12)
  const sill = ring(0.878, 0.89, suv ? -2.04 : -1.63, 1.25)
  const roof = ring(0.716, y, suv ? -1.71 : -1.08, 0.55)
  g.ground(x + 0.1, z + 0.1, 2.06, 4.53, h + 0.019, 0x36393c, 0, a)
  g.shell([ring(0.86, 0.16, -2.1, 2.09), ring(0.955, 0.49, -2.21, 2.23), belt, sill], c, types.paint)
  g.shell([sill, roof], 0x263649, types.windscreen)
  for (let i = 1; i < 11; i++) g.tri(roof[0], roof[i], roof[i + 1], c)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      const v = d * 1.39
      g.quad(
        p(s * 0.943, 0.008, v - 0.36),
        p(s * 0.943, 0.008, v + 0.36),
        p(s * 0.956, 0.728, v + 0.36),
        p(s * 0.956, 0.728, v - 0.36),
        0x25252a,
        types.tyre,
      )
      g.quad(
        p(s * 0.82, 0.51, 2.163 * d),
        p(s * 0.43, 0.51, 2.219 * d),
        p(s * 0.41, 0.73, 2.188 * d),
        p(s * 0.79, 0.73, 2.102 * d),
        d > 0 ? 0xdce4e7 : 0xb2272d,
      )
    }
    g.quad(
      p(s * 0.88, 0.89, -0.32),
      p(s * 0.88, 0.89, -0.2),
      p(s * 0.73, y, -0.2),
      p(s * 0.73, y, -0.32),
      0x1b1c21,
    )
  }
  g.quad(p(-0.55, 0.25, 2.205), p(0.55, 0.25, 2.205), p(0.45, 0.59, 2.231), p(-0.45, 0.59, 2.231), 0x22252a)
}

function deck(g: Batch, building: Building, rng: () => number) {
  const { p, height } = building
  const first = building.id === 28278757
  const floor = (height - 0.92) / 3
  for (let level = 0; level < 4; level++) {
    const h = level * floor
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [a, b] = p[(i + 1) % p.length]
      const d = Math.hypot(a - x, b - z),
        yaw = Math.atan2(z - b, a - x)
      if (d < 0.09) continue
      g.box((x + a) / 2, h + 0.37, (z + b) / 2, d + 0.04, 1.05, 0.43, concrete, yaw, types.panel)
      if (level === 3) continue
      for (let j = 0; j < d; j += 7.77) {
        const u = x + ((a - x) * j) / d,
          v = z + ((b - z) * j) / d
        g.box(u, h + floor / 2, v, 0.6, floor, 0.66, silver, yaw)
      }
    }
    if (level > 0) {
      g.polygon(building, h, 0x676563, 0, h - 0.26)
      g.polygon(building, h + 0.017, 0xb5b2ad, types.roofing)
    }
  }
  // A recessed core leaves the open sides and posts visible from the street.
  const cx = first ? 610 : 448,
    cz = first ? 226 : 149
  g.polygon(
    { p: p.map(([x, z]) => [cx + 0.86 * (x - cx), cz + 0.86 * (z - cz)]) },
    floor * 3 - 0.27,
    0x222326,
    0,
    0,
  )
  for (let x = first ? 564 : 401; x < (first ? 697 : 501); x += 2.83) {
    for (let z = first ? 143 : 125; z < (first ? 287 : 175); z += 17) {
      for (const s of [-1, 1]) {
        const v = z + s * 2.64
        if (!inRing(x, v + s * 4.45, p) || !inRing(x, v, p)) continue
        g.ground(x, v, 0.1, 5, floor * 3 + 0.042, chalk, 0)
        if (rng() < 0.2) parked(g, x + 1.38, v, floor * 3 + 0.054, s > 0 ? 0 : Math.PI, rng)
      }
    }
  }
  const f = first ? facade(g, 628, 160, -0.797) : facade(g, 433, 115.8, -0.019)
  f.sign(first ? 25 : 26, 0, 7.47, -0.58, 4, 3.8)
  if (!first) {
    g.cylinder(407, 0, 149, 16, 9.08, 0x807d74, 32)
    for (let i = 1; i <= 3; i++) g.cylinder(407, floor * i - 0.23, 149, 16.36, 1.23, concrete, 32)
  }
}

export function parking(world: World, section: Section) {
  const rng = random(317)
  const westLots = (x: number, z: number) =>
    (x > -270 && x < 57 && z > 740 && z < 900) || (x > -80 && x < -20 && z > 450 && z < 562)
  const lots = world.city.surfaces.filter(
    (g) =>
      g.kind === 'parking' &&
      g.p.some(([x, z]) => westLots(x, z) || (x > 80 && x < 1048 && z > -10 && z < 725)),
  )
  const marked = lots.map((l) => {
    const xs = l.p.map((p) => p[0]),
      zs = l.p.map((p) => p[1])
    return { l, left: Math.min(...xs), right: Math.max(...xs), low: Math.min(...zs), high: Math.max(...zs) }
  })
  const inside = (x: number, z: number) =>
    marked.find(
      ({ l, left, right, low, high }) =>
        x >= left &&
        x <= right &&
        z >= low &&
        z <= high &&
        inRing(x, z, l.p) &&
        !l.holes?.some((h) => inRing(x, z, h)),
    )?.l
  const poles: Point[] = []
  for (const [x, z] of world.city.lamps) {
    if (
      x <= 75 ||
      x >= 837 ||
      z <= 60 ||
      z >= 725 ||
      !inside(x, z) ||
      world.onRoad(x, z, 0.33) ||
      world.blocked(x, z, 0, 0.55)
    )
      continue
    lotLight(section(x, z, 'parking'), x, z, x > 730 ? -Math.PI / 4 : 0)
    world.block(x, z, 0.65, 0.65, 11.65)
    poles.push([x, z])
  }
  for (const b of world.city.buildings)
    if (b.id === 28278757 || b.id === 28292210) {
      const g = section(...b.p[0], 'building')
      const first = g.positions.length
      deck(g, b, rng)
      if (b.id === 28278757) g.foundation(first, 610, 226)
      else g.foundation(first, 448, 149)
    }

  const occupied = new Map<number, Point[]>()
  const nearby = (x: number, z: number, sx: number, sz: number) => {
    const u = Math.floor(x / 6),
      v = Math.floor(z / 6)
    for (let i = u - 1; i <= u + 1; i++)
      for (let j = v - 1; j <= v + 1; j++) {
        const cells = occupied.get(i * 10000 + j)
        if (
          cells?.some(
            ([a, b]) =>
              Math.abs((x - a) * sz - (z - b) * sx) < 2.5 && Math.abs((x - a) * sx + (z - b) * sz) < 4.58,
          )
        )
          return true
      }
    const key = u * 10000 + v
    if (!occupied.has(key)) occupied.set(key, [])
    occupied.get(key)!.push([x, z])
    return false
  }
  function stall(x: number, z: number, yaw: number) {
    if ((!westLots(x, z) && (x < 90 || x > 1050 || z < 0 || z > 718)) || world.onRoad(x, z, 2.32)) return
    // The outer edge of the 55 City Centre access aisle is a planted bank.
    if (z > 0 && z < 170 && x > 839.3 + z * 0.112 && x < 883) return
    const sx = sin(yaw),
      sz = cos(yaw)
    const l = inside(x, z)
    if (!l || !inRing(x + sx * 1.94, z + sz * 1.94, l.p) || world.blocked(x, z, 0, 1.18)) return
    if (
      poles.some(
        ([u, v]) =>
          Math.abs((x - u) * sz - (z - v) * sx) < 1.49 && Math.abs((x - u) * sx + (z - v) * sz) < 2.74,
      )
    )
      return
    // Leave the arrival and landing bays empty, independent of parking density.
    if (landmarks.some(({ view }) => (x - view.x) ** 2 + (z - view.z) ** 2 < 25)) return
    if (nearby(x, z, sx, sz)) return
    const g = section(x, z, 'parking')
    const paint = x > 85 && x < 708 && z > 105 && z < 730 ? 0xe3bc60 : 0xd9d6c6
    g.ground(x - 1.38 * sz, z + 1.38 * sx, 0.11, 5.05, 0.006, paint, 0, yaw)
    // Short returns and wheel stops along the main pedestrian routes.
    if ((x > 200 && x < 380 && z > 110 && z < 194) || (x > 100 && x < 472 && z > 599 && z < 632)) {
      g.ground(x + sx * 2.45, z + sz * 2.45, 2.76, 0.12, 0.007, paint, 0, yaw)
      if (!world.onRoad(x + sx * 2.36, z + sz * 2.36, 0.15))
        g.box(x + sx * 2.36, 0.046, z + sz * 2.36, 1.7, 0.144, 0.19, 0xbdb8ac, yaw)
    }
    if (rng() > 0.47) return
    parked(g, x, z, 0.014, yaw + (rng() > 0.76 ? Math.PI : 0) + (rng() - 0.5) * 0.058, rng)
    world.obstacle({
      height: 1.72,
      p: [
        [-0.88, -2.06],
        [0.88, -2.06],
        [0.88, 2.06],
        [-0.88, 2.06],
      ].map(([a, b]) => [x + a * sz + b * sx, z + b * sz - a * sx]),
    })
  }
  // Align bays to the real service aisles, including the diagonal rows west of Hurontario.
  for (const r of world.city.roads) {
    if (r.kind !== 'service') continue
    for (let i = 1; i < r.p.length; i++) {
      const [x, z] = r.p[i - 1],
        [a, b] = r.p[i],
        d = Math.hypot(a - x, b - z),
        u = (a - x) / d,
        v = (b - z) / d
      if (d < 13) continue
      for (let j = 3.6; j < d - 3; j += 2.84)
        for (const s of [-1, 1]) {
          const depth = s * (r.width * 0.5 + 2.86)
          stall(x + u * j + v * depth, z + v * j - u * depth, Math.atan2(s * v, -s * u))
        }
    }
  }
  for (let x = 944; x < 1040; x += 2.84)
    for (const z of [153, 163, 169, 180, 186]) stall(x, z - (x - 945) * 0.05, 0.05)
}
