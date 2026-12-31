import { cos, sin, tint, types, type Batch, type V } from './geometry.ts'
import { neighbourhoods } from './neighbourhoods.ts'
import { inRing, random, type Point, type Shape, type World } from './world.ts'

// Pearson aerodrome, OSM way 148396221, buffered 45 m and simplified.
const pearson: Point[] = [
  [6010, 7900],
  [6935, 7990],
  [7000, 8360],
  [9710, 8410],
  [9590, 6290],
  [9825, 5385],
  [10450, 4665],
  [10305, 3695],
  [9895, 3225],
  [9760, 2805],
  [9610, 2755],
  [7850, 3530],
  [5910, 3910],
  [6015, 4650],
  [6685, 4690],
  [6835, 4620],
  [6895, 5235],
  [7125, 5120],
  [7240, 6455],
  [7065, 6470],
  [6875, 6665],
  [6880, 6875],
  [6595, 6905],
  [6555, 6800],
  [6265, 6795],
  [5945, 7390],
]

export function airfield(x: number, z: number) {
  return x >= 5910 && x <= 10450 && z >= 2755 && z <= 8410 && inRing(x, z, pearson)
}

// Preserve both the pedestrian arrivals and the views down their approaches.
const approaches = neighbourhoods.map(({ x, z, yaw }) => ({ x, z, dx: sin(yaw), dz: cos(yaw) }))
function protectedView(x: number, z: number) {
  if (x > 705 && x < 786 && z > -2225 && z < -2060) return true
  if ((x >= -1030 && x <= 1390 && z >= -1110 && z <= 1310) || airfield(x, z)) return true
  return approaches.some((s) => {
    const u = x - s.x,
      v = z - s.z,
      d = u * s.dx + v * s.dz
    return u * u + v * v < 28 ** 2 || (d > 0 && d < 118 && Math.abs(u * s.dz - v * s.dx) < 9 + d * 0.43)
  })
}

// Twin galvanized brackets over arterial lanes, or a lower arm on a cedar pole.
// The local positive axis points in from the verge, towards the carriageway.
function light(g: Batch, x: number, z: number, dx: number, dz: number, wood: boolean, seed: number) {
  const steel = 0x868e92,
    h = wood ? 8.1 : 10.85,
    reach = wood ? 2.85 : 3.9
  const pt = (u: number, y: number, v = 0): V => [x + dx * u - dz * v, y, z + dz * u + dx * v]
  const yaw = Math.atan2(-dz, dx)
  if (wood) {
    g.cylinder(x, -0.12, z, 0.165, 10.15, seed % 2 ? 0x6b4c36 : 0x805d43, 7, 0.097)
    g.box(x, 9.54, z, 1.85, 0.15, 0.13, 0x74533c, yaw)
    for (const u of [-0.76, 0.76]) g.rod(pt(u, 9.58), pt(u, 9.8), 0.068, 0x42484a, 4, 0.054, false)
    if (seed % 3 === 0) g.cylinder(...pt(-0.39, 7.35), 0.292, 0.84, 0xa1a69f, 7)
  } else {
    g.cylinder(x, -0.12, z, 0.245, 0.46, 0x969790, 6, 0.218)
    g.rod(pt(0, 0.33), pt(0, h), 0.143, steel, 7, 0.064, false)
    g.rod(pt(0, 1.37), pt(0, 1.53), 0.143, 0xd2ab45, 6, 0.14, false)
  }
  g.rod(pt(0, h - 0.63), pt(1.67, h + 0.36), 0.058, steel, 4, 0.041, false)
  g.rod(pt(0, h), pt(1.67, h + 0.36), 0.071, steel, 5, 0.055, false)
  g.rod(pt(1.64, h + 0.36), pt(reach, h + 0.46), 0.056, steel, 5, 0.046, false)
  g.box(...pt(reach, h + 0.46), 0.92, 0.145, 0.405, 0x6d767a, yaw)
  g.quad(
    pt(reach - 0.25, h + 0.38, -0.16),
    pt(reach + 0.39, h + 0.38, -0.16),
    pt(reach + 0.39, h + 0.38, 0.16),
    pt(reach - 0.25, h + 0.38, 0.16),
    0xe9ecd9,
    types.glow,
  )
}

const greens = [0x506d30, 0x679133, 0x597b26, 0x849735, 0x3f6329, 0x67813d]
function streetTree(g: Batch, x: number, z: number, seed: number) {
  const rand = random(seed),
    h = 5.8 + rand() * 4.9,
    bark = 0x574435
  const color = greens[seed % greens.length]
  g.rod([x, -0.12, z], [x, h * 0.68, z], h * 0.021, bark, 6, h * 0.007, false)
  // Stagger branch whorls and tilt the foliage so it reads from above too.
  for (let i = 0; i < 6; i++) {
    const a = (seed % 628) * 0.01 + 2.4 * i,
      y = h * (0.5 + i * 0.071),
      r = h * (0.19 - 0.036 * i),
      size = h * (0.27 - 0.012 * i)
    const u = x + cos(a) * r,
      v = z + sin(a) * r
    if (i < 4) g.rod([x, y - h * 0.211, z], [u, y, v], h * 0.01, bark, 3, h * 0.003, false)
    const c = tint(color, 0.9 + rand() * 0.17)
    for (const tilt of [-0.69, 0.72]) {
      const dx = cos(a + tilt) * size,
        dz = sin(a + tilt) * size
      const pt = (p: number, q: number): V => [
        u + p * dx - q * dz * tilt,
        y + size * 0.85 * q,
        v + p * dz + q * dx * tilt,
      ]
      g.quad(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), c, types.foliage)
    }
  }
}

const arterial = new Set(['trunk', 'primary', 'secondary', 'tertiary'])
// Multiple district tiles share a batch with parked cars. Only count street props.
const triangles = new WeakMap<Batch, number>()

// Measure from the original road start so moving the camera never re-rolls a street.
export function streetFurniture(g: Batch, world: World, x: number, z: number, radius: number) {
  const start = g.indices.length
  const used = triangles.get(g) ?? 0
  const limit = start + (24000 - used) * 3
  const occupied: Point[] = []
  const hardscape: { l: number; r: number; b: number; t: number; s: Shape }[] = []
  for (const s of world.city.surfaces) {
    if (s.kind !== 'parking' && s.kind !== 'paving' && s.kind !== 'runway') continue
    let l = Infinity,
      r = -Infinity,
      b = Infinity,
      t = -Infinity
    for (const [u, v] of s.p) {
      l = Math.min(l, u)
      r = Math.max(r, u)
      b = Math.min(b, v)
      t = Math.max(t, v)
    }
    if (l <= x + radius && r >= x - radius && b <= z + radius && t >= z - radius)
      hardscape.push({ l, r, b, t, s })
  }
  const radius2 = radius * radius
  roads: for (const r of world.city.roads) {
    if (r.name === 'Lakeshore Road East' && r.p.every(([x]) => x >= 0 && x < 552)) continue
    const wood = r.kind === 'residential'
    if ((!wood && !arterial.has(r.kind)) || r.layer || r.p.length < 2) continue
    const [sx, sz] = r.p[0]
    const rand = random(Math.imul(sx * 2, 73856093) ^ Math.imul(sz * 2, 19349663))
    const spacing = wood ? 38 : r.oneway ? 32 : 21
    let along = 6 + rand() * 10,
      side = r.oneway || rand() > 0.5 ? 1 : -1
    for (let i = 1; i < r.p.length; i++) {
      const [a, b] = r.p[i - 1],
        [u, v] = r.p[i]
      const length = Math.hypot(u - a, v - b)
      if (!length) continue
      const dx = (u - a) / length,
        dz = (v - b) / length
      for (; along <= length; along += spacing) {
        if (g.indices.length >= limit) break roads
        const seed = Math.floor(rand() * 0xfffffff)
        if (!r.oneway && !wood) side = -side
        const cx = a + dx * along,
          cz = b + dz * along
        if ((x - cx) ** 2 + (z - cz) ** 2 > (radius + 35) ** 2) continue
        const place = (s: number, shift: number, tree: boolean) => {
          const verge = r.width / 2 + (tree ? 3.4 + (seed % 20) * 0.1 : wood ? 1.28 : 0.95)
          const px = cx + dx * shift + dz * s * verge,
            pz = cz + dz * shift - dx * s * verge
          if ((px - x) ** 2 + (pz - z) ** 2 > radius2 || protectedView(px, pz)) return
          // Adjacent building footprints can extend well beyond their centroid tile.
          const tx = Math.floor(cx / 1000) * 1000,
            tz = Math.floor(cz / 1000) * 1000,
            margin = tree ? 20 : 8
          if (px < tx + margin || px > tx + 1000 - margin || pz < tz + margin || pz > tz + 1000 - margin)
            return
          if (world.onRoad(px, pz, tree ? 1.15 : 0.65) || world.blocked(px, pz, 0, tree ? 3.2 : 1)) return
          if (
            hardscape.some(
              ({ l, r, b, t, s }) =>
                px >= l &&
                px <= r &&
                pz >= b &&
                pz <= t &&
                inRing(px, pz, s.p) &&
                !s.holes?.some((h) => inRing(px, pz, h)),
            )
          )
            return
          if (occupied.some(([j, k]) => (j - px) ** 2 + (k - pz) ** 2 < 36)) return
          occupied.push([px, pz])
          const base = g.positions.length
          if (tree) streetTree(g, px, pz, s === side ? seed : seed ^ 0x3e8f2)
          else light(g, px, pz, -dz * s, dx * s, wood, seed)
          g.foundation(base, px, pz)
        }
        place(side, 0, false)
        place(side, -9 - (seed % 5), true)
        if (!r.oneway && seed % 4) place(-side, 6 + (seed % 6), true)
      }
      along -= length
    }
  }
  triangles.set(g, used + (g.indices.length - start) / 3)
}
