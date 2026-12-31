import { parked } from './parked.ts'
export { parked } from './parked.ts'
import { Batch, cos, sin, types } from './geometry.ts'
import { facade, chalk, silver } from './architecture.ts'
import { inRing, landmarks, random, type World, type Point, type Building } from './world.ts'

type Section = (x: number, z: number, id: string) => Batch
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

function deck(g: Batch, building: Building, rng: () => number) {
  const { p } = building
  const first = building.id === 28278757
  // LiDAR and the Kariya Gate façade show two distinct deck profiles.
  // P1 is level with the glazed bridge at 159.35 m ASL. P2 is a storey
  // higher at 163.4 m, meeting the raised department-store doorway.
  // Each stack is local to its own terrain anchor in parking().
  const floors = first ? [0, 4.637, 8.245] : [0, 3.551, 7.09, 10.638]
  const top = floors[floors.length - 1]
  for (const [level, h] of floors.entries()) {
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [a, b] = p[(i + 1) % p.length]
      const d = Math.hypot(a - x, b - z),
        yaw = Math.atan2(z - b, a - x)
      if (d < 0.09) continue
      const cut = first && i >= 4 && i <= 7 && h === top
      if (!cut) {
        g.box((x + a) / 2, h + 0.37, (z + b) / 2, d + 0.04, 1.05, 0.43, concrete, yaw, types.panel)
        if (level) {
          g.box((x + a) / 2, h + 0.92, (z + b) / 2, d + 0.06, 0.09, 0.53, 0xe0dacf, yaw)
          if (first) g.box((x + a) / 2, h - 0.381, (z + b) / 2, d, 0.498, 0.397, 0xab9e8e, yaw)
        }
      }
      if (h === top) continue
      const floor = floors[level + 1] - h
      for (let j = 0; j < d; j += 7.77) {
        const u = x + ((a - x) * j) / d,
          v = z + ((b - z) * j) / d
        if (first && i >= 5 && i <= 7) continue
        g.box(u, h + floor / 2, v, 0.6, floor, 0.66, first ? 0xa49780 : silver, yaw)
        if (first && !level) {
          g.box(u, top * 0.5 + 0.61, v, 0.429, top + 1.22, 0.94, 0xb6a98e, yaw)
          g.box(u, top + 1.22, v, 0.659, 0.142, 1.01, 0x827763, yaw)
        }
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
    top - 0.27,
    0x222326,
    0,
    0,
  )
  for (let x = first ? 564 : 401; x < (first ? 697 : 501); x += 2.83) {
    for (let z = first ? 143 : 125; z < (first ? 287 : 175); z += 17) {
      for (const s of [-1, 1]) {
        const v = z + s * 2.64
        if (!inRing(x, v + s * 4.45, p) || !inRing(x, v, p)) continue
        if (first && x < 569 && v > 248 && v < 261) continue
        if (!first && (x < 423 || (x > 440 && x < 456 && v > 168))) continue
        g.ground(x, v, 0.1, 5, top + 0.042, chalk, 0)
        if (rng() < 0.2) parked(g, x + 1.38, v, top + 0.054, s > 0 ? 0 : Math.PI, rng)
      }
    }
  }
  const f = first ? facade(g, 628, 160, -0.797) : facade(g, 506.41, 138, -1.55)
  f.sign(first ? 25 : 26, 0, first ? 6.71 : 8.49, -0.65, 4, 3.8)
  if (!first) {
    g.cylinder(407, 0, 149, 16, top, 0x807d74, 32)
    for (const h of floors.slice(1)) g.cylinder(407, h - 0.23, 149, 16.36, 1.23, concrete, 32)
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
