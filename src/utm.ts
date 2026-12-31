// U of T Mississauga. OSM's campus footprints retain the individual wings,
// passageways and additions. Roof datums use the 1 m NRCan DSM. Later
// buildings instead use mapped floor counts and the Commons photo series.
import { facade, mechanical } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { pane, windowWall, swing } from './mall-glass.ts'
import { bench, tree, flag } from './props.ts'
import { elevation } from './terrain.ts'
import { campusTransit } from './utm-transit.ts'
import type { Building, Point, World } from './world.ts'

type Face = ReturnType<typeof facade>
type Design =
  | 'davis'
  | 'library'
  | 'innovation'
  | 'kaneff'
  | 'cct'
  | 'health'
  | 'science'
  | 'athletics'
  | 'instructional'
  | 'deerfield'
  | 'maanjiwe'
  | 'annex'
type Specification = [Design, number, number, number, number]
const schools = new Map<number, Specification>([
  [20449624, ['davis', -4390.8, -1755.3, 134.28, 2]],
  [116411586, ['library', -4182.46, -1467.86, 142.19, 4]],
  [1127939664, ['innovation', -4382.9, -1636.9, 143.78, 4]],
  [1500300991, ['kaneff', -4416.15, -1630.41, 135.51, 2]],
  [116411676, ['cct', -4282.05, -1530.64, 145.57, 4]],
  [160805804, ['health', -4238.3, -1611.28, 143.65, 4]],
  [1479019019, ['science', -4234.95, -1710.77, 143.22, 4]],
  [116420443, ['athletics', -4320.8, -1791.16, 131.15, 2]],
  [160783790, ['instructional', -4180.06, -1354.63, 144.73, 3]],
  [20449623, ['deerfield', -4398.6, -1286, 146.29, 4]],
  [172234228, ['maanjiwe', -4325.63, -1267.26, 142.57, 3]],
  [160794442, ['annex', -4482, -1560.25, 132.33, 2]],
])
// 20462171 is the parent outline of Kaneff and the Innovation Complex.
// The two newer outlines share a boundary. Keep only those for collision.
export const utmBuildings = new Set([
  ...schools.keys(),
  20462171,
  20449622,
  236498168,
  1018662633,
  1499474208,
  1499474210,
  1499491651,
  1499491652,
  1127621275,
  1500636093,
])
const silver = 0xbcbfbf,
  ivory = 0xf0efe9,
  smoke = 0x3d5257,
  steel = 0x596266,
  teal = 0x78a0a5,
  white = 0xf5f6f0,
  dark = 0x30363b,
  navy = 0x193959,
  stone = 0xbdb29e,
  cement = 0xb7b4aa,
  amber = 0xb77854,
  maroon = 0x774339,
  bronze = 0x805a43,
  black = 0x21272a
const sides = [-1, 1],
  pi = Math.PI
const bearing = -0.543
const point = (f: Face, u: number, v: number): Point => {
  const [x, , z] = f.p(u, 0, v)
  return [x, z]
}
function barrier(
  world: World,
  f: Face,
  l: number,
  r: number,
  a: number,
  b: number,
  height: number,
  minHeight?: number,
) {
  world.obstacle({ p: [point(f, l, a), point(f, r, a), point(f, r, b), point(f, l, b)], height, minHeight })
}
function level(g: Batch, first: number, x: number, z: number, glass?: Batch, begin = 0) {
  g.foundation(first, x, z)
  glass?.foundation(begin, x, z)
}
function surface(
  g: Batch,
  f: Face,
  l: number,
  r: number,
  lo: number,
  hi: number,
  v: number,
  c: number,
  k = 0,
) {
  const p = f.p
  g.quad(p(l, lo, v), p(r, lo, v), p(r, hi, v), p(l, hi, v), c, k, r - l, hi - lo)
}
function wall(g: Batch, f: Face, w: number, lo: number, hi: number, v: number, c: number, k = 0) {
  surface(g, f, -w / 2, w / 2, lo, hi, v, c, k)
}
function overhang(g: Batch, f: Face, w: number, lo: number, hi: number, v: number, c: number, k: number) {
  const { p } = f
  wall(g, f, w, lo, hi, -v, c, k)
  for (const d of sides) {
    const q = (w / 2) * d
    g.quad(p(q, lo, 0), p(q, lo, -v), p(q, hi, -v), p(q, hi, 0), c, k, v, hi - lo)
  }
  g.quad(p(-w / 2, lo, 0), p(w / 2, lo, 0), p(w / 2, lo, -v), p(-w / 2, lo, -v), steel, types.panel, w, v)
  g.quad(p(-w / 2, hi, 0), p(w / 2, hi, 0), p(w / 2, hi, -v), p(-w / 2, hi, -v), cement)
}
function elevationDetail(g: Batch, f: Face, w: number, h: number, design: Design, floors: number, j: number) {
  const { box, p } = f
  const glass = (lo: number, hi: number, c: number, v = -0.047) => wall(g, f, w, lo, hi, v, c, types.curtain)
  const stripe = (y: number, depth: number, col: number, v = -0.101) => wall(g, f, w, y - depth, y, v, col)
  const floor = (h - 0.423) / floors
  if (design === 'davis') {
    // Recessed dark glazing and tapering reinforced-concrete ribs. Leave
    // the west entrance to the vestibule and lattice canopy below.
    if (w < 4.19 || (j >= 76 && j < 81)) return
    const n = Math.max(1, Math.round(w / 5.24))
    glass(0.181, h * 0.448, smoke)
    glass(h * 0.61, h - 0.943, 0x678188)
    stripe(h * 0.613, 0.341, 0x9a907f)
    stripe(h - 0.805, 0.17, 0xa5977d)
    for (let i = 0; i < n; i++) {
      const a = w * (i / n - 0.5)
      const low = h * 0.461,
        high = h - 0.524
      g.quad(
        p(a - 0.118, low, -0.063),
        p(a + 0.262, low, -0.063),
        p(a + 0.372, high, -0.453),
        p(a - 0.233, high, -0.453),
        stone,
      )
      g.quad(
        p(a + 0.262, low, -0.063),
        p(a + 0.262, low, 0.04),
        p(a + 0.372, high, 0.04),
        p(a + 0.372, high, -0.453),
        0x9e9582,
      )
      for (let k = 1; k < 4; k++) {
        const u = a + (w * k) / n / 4
        surface(g, f, u - 0.052, u + 0.052, h * 0.604, h - 0.846, -0.144, 0x958877)
      }
    }
    return
  }
  if (design === 'innovation') {
    // The white screen wraps two full sides above a dark transparent lobby.
    if (w < 2.159) return
    glass(0.202, 4.431, 0x364754)
    stripe(4.558, 0.26, black)
    if (w < 6.75) return
    wall(g, f, w, 4.57, h - 0.213, -0.04, 0xe3e6e4, types.panel)
    for (let n = 0; n < 3; n++) glass(5.823 + n * 4.003, 8.339 + n * 4.003, 0x60818c, -0.083)
    const count = Math.round(w / 0.959)
    for (let i = 0; i <= count; i++) {
      const u = w * (i / count - 0.5)
      const top = h + 0.411 * (i % 2)
      g.quad(
        p(u, 4.61, -0.04),
        p(u + 0.149, 4.358, -0.786),
        p(u + 0.149, top, -0.786),
        p(u, top, -0.04),
        0xd8dcd9,
      )
      surface(g, f, u + 0.144, u + 0.289, 4.364, top, -0.794, white)
    }
    return
  }
  if (design === 'instructional') {
    if (w < 2) return
    glass(0.32, 4.384, smoke)
    const d = w > 20 ? 1.414 : 0.451
    overhang(g, f, w, 4.398, h, d, 0x83b4b3, types.mirror)
    for (let n = 1; n <= 3; n++) {
      const y = h - (n - 1) * 4.135
      stripe(y, 0.491, 0x475859, -d - 0.04)
      stripe(y - 3.404, 0.345, 0x3d5457, -d - 0.04)
    }
    for (let i = -w / 2 + 3.812; i < w / 2; i += 3.82) {
      surface(g, f, i - 0.041, i + 0.041, 4.416, h, -d - 0.045, steel)
      if (w > 19) g.rod(p(i, 0, -0.258), p(i, 4.468, -0.258), 0.184, steel, 6)
    }
    return
  }
  if (design === 'library') {
    if (w < 3) return
    glass(0.181, 4.231, smoke)
    if (w < 7.1) return
    // Copper-coloured end walls frame the inset reading-room glazing.
    const n = Math.max(1, Math.round(w / 6.3))
    const lo = 4.43
    wall(g, f, w, lo, h - 0.42, -0.054, 0x8b5139, types.panel)
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      const margin = i === 0 || i === n - 1
      const a = ((margin ? 0.083 : 0.439) * w) / n
      surface(g, f, u - a, u + a, lo + 0.451, h - 1.079, -0.101, 0x526d77, types.smoked)
      if (!margin) {
        for (const k of [1, 2])
          surface(g, f, u - a, u + a, lo + k * 3.882 - 0.483, lo + k * 3.882, -0.149, 0x3e4141)
        box(u - a, (h + lo) / 2, -0.212, 0.547, h - lo, 0.52, 0x744438, types.panel)
      }
    }
    return
  }
  if (design === 'health' || design === 'science') {
    if (w < 4) return
    glass(0.297, h - 0.635, teal)
    const band = (h - 4.215) / (floors - 1)
    const n = Math.ceil(w / 2.77)
    for (let k = 0; k < floors - 1; k++) {
      const a = 4.215 + k * band,
        b = a + band
      const out = design === 'health' ? 0.57 + (k % 2) * 0.69 : 0.634
      for (let i = 0; i < n; i++) {
        const u = w * (i / n - 0.5),
          end = u + w / n
        const skip = (i + k * 2) % 7
        if (skip === 0 || skip === 5) {
          surface(g, f, u, u + 0.169, a, b, -out, steel)
          continue
        }
        const col =
          design === 'health'
            ? [0xb9bdbe, 0x939e9f, 0xe6e3dc, 0xc6c9c8][(i * 3 + j + k) % 4]
            : [0x9c6a4f, 0x9f7b5d, 0xceb590, 0x9c704f][(i * 3 + j + k) % 4]
        surface(
          g,
          f,
          u,
          end - 0.068,
          a + 0.047,
          b,
          -out,
          col,
          design === 'health' && skip === 1 ? types.perforated : types.panel,
        )
        g.quad(p(u, a, -0.092), p(u, a, -out), p(u, b, -out), p(u, b, -0.092), steel)
        g.quad(p(u, a, -0.092), p(end, a, -0.092), p(end, a, -out), p(u, a, -out), bronze)
      }
      stripe(a + 0.081, 0.126, silver, -out - 0.117)
    }
    return
  }
  if (design === 'deerfield' || design === 'maanjiwe') {
    if (w < 3.1) return
    const deer = design === 'deerfield'
    const tone = deer ? 0xb87856 : 0xb6afa2
    glass(0.166, h - 0.42, 0x526977)
    for (let i = 0; i < floors; i++) stripe(h - i * floor, 0.551, dark)
    const n = Math.max(2, Math.round(w / (deer ? 2.123 : 2.551)))
    for (let i = 0; i < n; i++) {
      const u = w * (i / n - 0.5),
        pitch = w / n
      if ((j + i) % 9 < 2) continue
      const a = deer ? 4.143 : 0.361
      const b = h - 0.271
      const next = u + pitch * (deer ? 0.677 : 0.575)
      surface(g, f, u, next, a, b, -0.281, tone, types.panel)
      g.quad(p(next, a, -0.04), p(next, a, -0.285), p(next, b, -0.285), p(next, b, -0.04), 0x665958)
      if (i % 3 === 0) surface(g, f, next, next + 0.061, a, b, -0.286, ivory)
    }
    return
  }
  if (design === 'cct') {
    if (w < 4.91) return
    glass(0.209, h - 0.237, 0x6c8f89)
    if (w > 34) {
      const right = j === 19 || j === 21
      const start = right ? 0 : -w / 2
      surface(g, f, start, start + w * 0.247, 3.842, h, -0.179, 0x353736, types.panel)
      surface(g, f, start + w * 0.24, start + w * 0.448, 3.844, h, -0.193, 0x9a9fa4, types.panel)
    }
    stripe(4.169, 0.41, steel)
    return
  }
  if (w > 4.7) {
    if (design === 'athletics') {
      glass(0.226, 3.796, 0x779c99)
      glass(h - 3.721, h - 0.702, 0x7397a7)
      for (let i = -w / 2 + 3.1; i < w / 2; i += 3.787) box(i, h / 2, -0.157, 0.181, h, 0.277, silver)
    } else if (design === 'kaneff') {
      glass(0.211, 3.993, smoke)
      glass(h - 3.317, h - 0.727, 0x60787f)
      stripe(4.231, 0.384, cement)
      if (w > 7.5)
        for (let i = -w / 2 + 2.29; i < w / 2; i += 2.415)
          box(i, h * 0.542, -0.136, 0.192, h * 0.884, 0.217, stone)
    } else for (let j = 0; j < floors; j++) glass(j * floor + 0.911, (j + 1) * floor - 0.747, smoke)
  }
}

function school(g: Batch, world: World, b: Building, spec: Specification) {
  const [design, x, z, roof, floors] = spec,
    h = roof - 150 - elevation(x, z)
  const first = g.positions.length
  const coat =
    design === 'davis'
      ? 0xb9ab92
      : design === 'library'
        ? 0x89523a
        : design === 'deerfield'
          ? amber
          : design === 'maanjiwe'
            ? stone
            : design === 'innovation'
              ? ivory
              : design === 'kaneff'
                ? 0xb8a894
                : design === 'athletics'
                  ? 0x9b664f
                  : 0xa5acae
  const mode = design === 'davis' ? types.concrete : design === 'athletics' ? types.brick : types.panel
  for (let j = 0; j < b.p.length; j++) {
    const [u, v] = b.p[j],
      [a, d] = b.p[(j + 1) % b.p.length],
      w = Math.hypot(u - a, v - d)
    if (w < 0.001) continue
    const f = facade(g, (a + u) / 2, (d + v) / 2, Math.atan2(d - v, u - a))
    const n = Math.ceil(w / 5.056)
    // Drape the foot of a wall against the hillside; keep all storeys and
    // the coping at a single datum. The survey falls 8 m around the gym.
    for (let k = 0; k < n; k++)
      surface(g, f, w * (k / n - 0.5), w * ((k + 1) / n - 0.5), -0.123, h, 0, coat, mode)
    elevationDetail(g, f, w, h, design, floors, j)
    if (w > 4.2) f.box(0, h + 0.068, 0, w + 0.128, 0.186, 0.224, design === 'davis' ? cement : silver)
  }
  g.polygon(b, h, 0x8d908b, types.roofing)
  if (design !== 'davis' && design !== 'kaneff' && design !== 'annex' && design !== 'maanjiwe')
    mechanical(g, b, h, b.id)
  world.obstacle({ ...b, height: h })
  level(g, first, x, z)
}

function davis(g: Batch, world: World, glass?: Batch) {
  // Southwest entrance. The Meeting Place extension faces Inner Circle.
  // Negative local z points out of the building. OSM supplies both doglegs
  // of the accessibility ramp and the diagonal lower flight of stairs.
  const x = -4390.8,
    z = -1755.3,
    angle = 1.027,
    f = facade(g, x, z, angle)
  const { p, box } = f
  const start = g.positions.length,
    begin = glass?.positions.length
  const roof = 134.28 - 150 - elevation(x, z)
  const top = roof + 0.627
  // Stepped roof on the southern classroom wing and the higher central spine.
  for (const [u, v, w, d, lo, hi] of [
    [-15, 45, 23.44, 37.27, 0, 4.51],
    [18, 48, 38.186, 13.291, 0, 4.88],
    [3, 77.1, 9.667, 47.6, 0, 4.463],
    [1.3, 102.34, 12.483, 5.667, 0, 3.761],
    [18.816, 3.058, 14.19, 9.111, 0, 2.828],
    [-9.54, 45.66, 5.448, 7.868, 4.449, 6.174],
  ]) {
    box(u, roof + (lo + hi) / 2, v, w, hi - lo, d, 0xaca89c, types.panel)
    box(u, roof + hi, v, w + 0.47, 0.253, d + 0.47, 0x797d78)
  }
  // Entrance vestibule. Full-height glazing behind the white metal surround.
  surface(g, f, -3.316, 3.496, 0.069, roof - 0.178, -0.131, 0x28404a, types.smoked)
  windowWall(g, glass, f, 0.003, 0.123, roof - 0.527, -0.613, 6.336, 4, dark, teal)
  swing(g, glass, f, -0.089, -0.827, 4, 1.106, 3.318)
  box(0.113, roof * 0.731, -0.954, 6.914, roof * 0.472, 0.428, 0xd9dcd8, types.panel)
  box(0.123, roof * 0.48, -1.105, 7.166, 0.303, 0.472, silver)
  f.sign(404, 0.116, roof * 0.473, -1.403, 6.851, 0.474)
  // Slender vertical reveals at the inside corner of the two wings.
  for (const u of [-7.91, -6.228, -4.53]) {
    box(u, 4.711, 5.487, 0.773, 8.451, 0.312, 0x47626b, types.smoked)
    box(u - 0.48, 4.711, 5.288, 0.188, 9.24, 0.503, 0xc3b9a7)
    for (let i = 1; i < 4; i++) box(u, 2.295 * i, 5.3, 0.947, 0.084, 0.087, steel)
  }
  box(-3.517, roof / 2, 0.049, 0.174, roof, 0.376, 0x82796a)
  for (const [u, v] of [
    [-5.461, -7.922],
    [-2.087, -5.227],
    [0.665, -8.963],
    [2.313, -11.481],
    [12.214, -11.473],
  ]) {
    g.rod(p(u, top - 0.139, v), p(u, top - 0.748, v), 0.027, steel, 5)
    g.rod(p(u, top - 0.817, v), p(u, top - 0.658, v), 0.185, silver, 8, 0.083)
    g.rod(p(u, top - 0.864, v), p(u, top - 0.826, v), 0.153, 0xffefcc, 8)
  }
  // The returning side of the corridor, and two tiers of ribbed concrete
  // directly to the right of the glass entry, behind the lattice.
  for (let j = 0; j < 6; j++) {
    const u = 3.786 + j * 5.162
    surface(g, f, u, u + 4.92, 0.084, 4.557, -8.958, 0x365157, types.curtain)
    surface(g, f, u, u + 4.92, 5.786, roof - 0.932, -8.962, 0x58717a, types.smoked)
    for (let n = 0; n < 4; n++)
      box(u + 0.078 + 1.221 * n, (roof + 4.852) / 2, -9.08, 0.201, roof - 6.216, 0.261, 0x9f8e76)
    for (let n = 0; n < 3; n++) box(u + 0.049 + n * 1.659, 2.169, -9.155, 0.099, 4.259, 0.185, 0x4f5555)
    box(u + 2.468, 3.532, -9.125, 4.926, 0.159, 0.24, steel)
    box(u, roof * 0.728, -9.235, 0.441, roof * 0.457, 0.569, stone)
    g.quad(
      p(u - 0.315, 4.498, -9.092),
      p(u + 0.308, 4.498, -9.092),
      p(u + 0.308, 3.668, -8.909),
      p(u - 0.315, 3.668, -8.909),
      0xac9e89,
    )
  }
  // Cantilevered lattice is open between beams. Its diagonal brace direction
  // reverses at each bay, leaving the sky visible through the canopy.
  const left = -8.562,
    right = 33.947,
    front = -13.514,
    rear = -0.413,
    n = 12
  for (let j = 0; j <= 4; j++) {
    const v = front + (j * (rear - front)) / 4
    box((left + right) / 2, top, v, right - left + 0.406, j === 0 ? 0.377 : 0.17, 0.159, white)
  }
  for (let j = 0; j <= n; j++) {
    const u = left + ((right - left) * j) / n
    box(u, top - 0.054, (front + rear) / 2, 0.194, 0.204, rear - front + 0.197, white)
    if (j === n) break
    for (let k = 0; k < 4; k++) {
      const v = front + ((rear - front) * k) / 4,
        w = v + (rear - front) / 4
      if (u > 3.617 && v > -8.741) continue
      const d = (j + k) % 2 === 0
      g.rod(p(u, top - 0.068, d ? v : w), p(u + (right - left) / n, top - 0.068, d ? w : v), 0.113, ivory, 4)
    }
  }
  for (const u of [-7.931, 3.237, 15.135, 27.147]) {
    const v = front + 1.009
    g.rod(p(u, 0.033, v), p(u, top, v), 0.159, ivory, 10)
    g.rod(p(u, top - 0.752, v), p(u, top - 0.036, v + 1.053), 0.092, silver, 6)
    g.rod(p(u, 0, v), p(u, 0.397, v), 0.264, cement, 8)
    barrier(world, f, u - 0.149, u + 0.149, v - 0.149, v + 0.149, top)
  }
  // These railings follow the sloping accessible promenade. Short posts and
  // the stair nosings are draped separately against the 4 m terrain triangles.
  level(g, start, x, z, glass, begin)
  const run = (a: number, b: number, c: number, d: number, r = 0.037) => {
    const count = Math.ceil(Math.hypot(a - c, b - d) / 1.358)
    for (let i = 0; i <= count; i++) {
      const u = a + ((c - a) * i) / count,
        v = b + ((d - b) * i) / count
      g.rod(p(u, 0.036, v), p(u, 0.961, v), r, silver, 6)
      if (i > 0)
        for (const h of [0.716, 0.944])
          g.rod(p(u, h, v), p(u - (c - a) / count, h, v - (d - b) / count), r, silver, 5)
    }
  }
  const corners = [
    [-23.21, -4.14],
    [-12.382, -16.817],
    [-6.714, -21.63],
    [28.607, -17.415],
    [33.311, -9.518],
    [3.428, -8.761],
    [3.357, -0.144],
    [-3.21, -0.107],
    [-3.354, 5.81],
    [-13.186, 5.522],
    [-19.345, 3.652],
  ]
  g.polygon({ p: corners.map(([u, v]) => point(f, u, v)) }, 0.057, 0xd5c9b4, types.pavers)
  for (let j = 0; j < 6; j++) {
    const v = -10.901 + j * 0.386,
      u = -7.789 + j * 0.396
    const [a, c] = point(f, u, v)
    g.box(a, 0.157 + j * 0.056, c, 6.76, 0.287 + j * 0.104, 0.445, 0xc1bba9, angle + pi / 4, types.concrete)
    g.ground(a, c, 6.723, 0.088, 0.312 + j * 0.108, 0x777972, 0, angle + pi / 4)
  }
  for (const s of [-1, 0, 1])
    run(-8.878 + s * 2.145, -11.351 - s * 2.145, -6.208 + s * 2.145, -8.601 - s * 2.145)
  for (const [a, b, c, d] of [
    [-8.46, -11.642, 5.564, -11.642],
    [4.812, -9.09, -3.227, -9.09],
    [-3.227, -7.317, 3.884, -7.317],
    [-3.227, -9.09, -3.227, -7.317],
    [-7.986, -5.117, -5.814, -3.012],
    [-8.983, -1.312, -5.693, -1.271],
  ])
    run(a, b, c, d)
  // Low angular seat wall and dark permeable paving near the approach.
  const spine = [
    [-17.169, -12.588],
    [-11.155, -18.735],
    [-5.232, -19.105],
    [10.204, -17.736],
    [28.83, -17.398],
  ]
  g.path(
    spine.map(([u, v]) => point(f, u, v)),
    3.621,
    0.042,
    0x8c8a82,
    types.paving,
  )
  for (let i = 1; i < spine.length; i++) {
    const [u, v] = spine[i - 1],
      [a, b] = spine[i]
    g.rod(p(u, 0.308, v), p(a, 0.308, b), 0.344, cement, 4)
    g.rod(p(u, 0.49, v), p(a, 0.49, b), 0.247, 0xd1cabd, 4)
  }
  for (const t of [13.541, 21.531, 29.078]) {
    const [x, z] = point(f, t, -21.7)
    tree(g, x, z, 8.94 + (t % 4), Math.floor(t * 10), false, false)
  }
}

function student(g: Batch, world: World, glass?: Batch) {
  // The east side projects over Five Minute Walk. Two glazed edges face
  // each other under the canopy in Commons 166326092.
  const x = -4409.85,
    z = -1543.03,
    a = -0.315,
    f = facade(g, x, z, a)
  const base = g.positions.length,
    start = glass?.positions.length
  const shape = world.city.buildings.find((b) => b.id === 20449622)
  if (!shape) return
  const { box } = f
  // Lower solid footprint is cut back to follow the covered pedestrian route.
  const ring = [
    [-28.827, 23.56],
    [-28.888, -12.44],
    [-12.64, -23.671],
    [18.976, -18.761],
    [22.69, -17.721],
    [22.665, 23.21],
  ]
  const p = ring.map(([u, v]) => point(f, u, v))
  const roof = 8.451
  for (let j = 0; j < p.length; j++) {
    const [x, z] = p[j],
      [a, b] = p[(j + 1) % p.length]
    const w = Math.hypot(a - x, b - z)
    const q = facade(g, (x + a) / 2, (z + b) / 2, Math.atan2(z - b, a - x))
    wall(
      g,
      q,
      w,
      -0.036,
      roof,
      0.021,
      j === 1 || j === 4 ? 0x597d7c : 0xcbc8b7,
      j === 1 || j === 4 ? types.curtain : types.panel,
    )
    if (j === 4 || j === 1)
      windowWall(g, glass, q, 0, 0.115, 3.831, -0.067, w, Math.ceil(w / 1.665), ivory, 0x89a3a1)
    else wall(g, q, w * 0.84, 1.073, 4.412, -0.051, teal, types.curtain)
  }
  world.obstacle({ p, height: roof })
  g.polygon(shape, roof, 0x736e66, types.roofing)
  box(27.756, 5.884, -1.799, 10.621, 3.803, 31.871, 0xe7e7df, types.panel)
  box(27.812, 7.986, -1.811, 10.721, 0.853, 31.964, cement)
  box(27.693, 4.108, -1.823, 10.886, 0.365, 31.974, ivory)
  barrier(world, f, 22.54, 33.12, -17.725, 14.154, 8.48, 3.877)
  for (let i = 0; i < 18; i++) {
    const v = -16.376 + i * 1.686
    box(32.271, 1.871, v, 0.126, 3.916, 0.093, ivory)
  }
  const outer = facade(g, ...point(f, 32.423, -1.823), a + pi / 2)
  windowWall(g, glass, outer, 0, 0.101, 3.914, 0, 31.263, 19, cement, teal)
  for (const v of [-17.214, 13.528]) {
    for (let i = 0; i < 5; i++)
      box(
        31.895 + i * 0.255,
        1.968,
        v,
        0.258,
        3.937,
        0.227,
        [0xa3c8b0, 0x749c8c, 0x4581a2, 0x6c999c, 0x909699][i],
      )
  }
  level(g, base, x, z, glass, start)
}

function walkway(
  g: Batch,
  world: World,
  glass: Batch | undefined,
  a: Point,
  b: Point,
  lo: number,
  hi: number,
  w: number,
  clear: boolean,
) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2,
    d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]),
    f = facade(g, x, z, angle)
  const start = g.positions.length,
    bottom = glass?.positions.length
  f.box(0, lo + 0.158, 0, d + 0.368, 0.448, w + 0.221, silver)
  f.box(0, hi, 0, d + 0.531, 0.319, w + 0.401, steel)
  for (const s of sides) {
    const edge = (w * s) / 2
    windowWall(g, glass, f, 0, lo + 0.268, hi, edge, d, Math.ceil(d / 1.71), dark, teal)
    f.box(0, hi - 0.901, edge, d, 0.113, 0.11, steel)
    f.box(0, lo + 0.411, edge, d, 0.26, 0.13, silver)
  }
  if (clear) barrier(world, f, -d / 2, d / 2, -w / 2, w / 2, hi + 0.146, lo - 0.186)
  else {
    for (const s of sides) barrier(world, f, -d / 2, d / 2, (s * w) / 2 - 0.058, (s * w) / 2 + 0.058, hi)
  }
  level(g, start, x, z, glass, bottom)
}

function connections(g: Batch, world: World, glass?: Batch) {
  // East-west covered link at grade between CCT and the library.
  walkway(g, world, glass, [-4250.29, -1489.411], [-4212.626, -1466.56], 0.062, 4.57, 4.046, false)
  // The outdoor path passes below the glass Davis–TDHSC skybridge.
  walkway(g, world, glass, [-4274.29, -1595.71], [-4262.39, -1593.69], 7.336, 11.287, 3.285, true)
  walkway(g, world, glass, [-4339.54, -1551.277], [-4336.364, -1556.627], 5.279, 9.372, 4.21, true)
  walkway(g, world, glass, [-4377.16, -1285.863], [-4371.183, -1284.383], 4.776, 8.843, 4.177, true)
  // Large mechanical screens are discrete, measured rooftop structures;
  // the original footprints already include the ground level of each block.
  for (const [x, z, angle, w, d, h, t, col] of [
    [-4189.1, -1462.2, bearing, 30.176, 28.345, 142.1, 146.833, 0x817b74],
    [-4231.7, -1617.3, bearing, 21.55, 25.982, 143.61, 148.506, 0x9fa5a8],
    [-4185.8, -1340.7, -0.236, 18.738, 48.445, 144.71, 148.51, 0x878f90],
    [-4401.2, -1281.7, -0.237, 22.031, 40.129, 146.22, 151.56, 0xa18e7d],
    [-4291.2, -1538.7, bearing, 21.81, 27.145, 145.44, 150.72, dark],
    [-4415.5, -1633.2, bearing, 29.143, 26.821, 135.36, 138.517, 0x7c776c],
  ]) {
    const start = g.positions.length,
      f = facade(g, x, z, angle),
      base = 150 + elevation(x, z)
    f.box(0, (h + t) / 2 - base, 0, w, t - h, d, col, types.panel)
    f.box(0, t - base, 0, w + 0.394, 0.226, d + 0.384, 0x7f8581)
    level(g, start, x, z)
  }
}

function portal(
  g: Batch,
  glass: Batch | undefined,
  x: number,
  z: number,
  yaw: number,
  id: number,
  w: number,
) {
  const f = facade(g, x, z, yaw)
  const start = g.positions.length,
    begin = glass?.positions.length
  f.box(0, 1.813, -0.082, w, 3.818, 0.278, dark)
  swing(g, glass, f, 0, -0.447, w > 6 ? 4 : 2, 1.157, 2.792)
  for (const s of sides) {
    f.box(s * (w * 0.5 - 0.058), 1.618, -0.598, 0.214, 3.327, 1.122, silver)
    if (w > 6)
      surface(
        g,
        f,
        s > 0 ? 2.501 : -w * 0.5,
        s > 0 ? w * 0.5 : -2.501,
        0.284,
        3.041,
        -0.266,
        0x41515c,
        types.smoked,
      )
  }
  f.box(0, 3.54, -1.031, w + 0.606, 0.483, 2.594, ivory)
  f.sign(id, 0, 3.562, -2.407, w, 0.483)
  f.box(0, 3.271, -1.986, w - 0.431, 0.057, 0.085, 0xfff0cf, types.glow)
  level(g, start, x, z, glass, begin)
}
function totem(g: Batch, x: number, z: number, angle: number, id: number) {
  const f = facade(g, x, z, angle)
  f.box(0, 0.554, 0, 1.396, 1.097, 0.292, steel)
  f.box(0, 1.518, 0, 1.513, 1.944, 0.277, navy)
  f.sign(403, 0, 2.148, -0.226, 0.889, 0.471)
  f.sign(id, 0, 1.678, -0.226, 1.491, 0.196)
  for (let j = 0; j < 4; j++) f.box(-0.134, 1.39 - 0.146 * j, -0.143, 1.111, 0.029, 0.046, ivory)
  f.box(0, 2.491, 0, 1.53, 0.076, 0.308, silver)
}

export function utmCampus(g: Batch, world: World, glass?: Batch) {
  for (const b of world.city.buildings) {
    const spec = schools.get(b.id)
    if (spec) school(g, world, b, spec)
  }
  davis(g, world, glass)
  student(g, world, glass)
  northField(g, world)
  connections(g, world, glass)
  for (const [x, z, yaw, id, w] of [
    [-4389.44, -1660.271, bearing, 406, 5.85],
    [-4420.554, -1673.418, bearing, 407, 6.427],
    [-4443.779, -1627.669, bearing + pi / 2, 407, 6.936],
    [-4344.436, -1547.436, bearing + pi / 2, 408, 5.114],
    [-4279.801, -1570.11, bearing, 408, 6.214],
    [-4173.977, -1436.833, bearing + pi, 405, 7.142],
    [-4182.144, -1401.053, -0.236, 409, 7.908],
    [-4154.34, -1360.739, -0.236 - pi / 2, 409, 4.94],
    [-4238.751, -1583.72, bearing + pi, 410, 7.632],
    [-4389.261, -1316.792, -0.237, 413, 7.181],
    [-4320.018, -1292.751, -0.237, 412, 6.158],
    [-4337.615, -1246.518, -0.237 + pi, 412, 7.458],
    [-4393.88, -1559.83, -0.315 - pi / 2, 411, 4.461],
    [-4307.87, -1811.943, bearing, 414, 6.112],
    [-4326.713, -1710.65, bearing + pi, 404, 5.984],
  ])
    portal(g, glass, x, z, yaw, id, w)
  for (const [x, z, yaw, id] of [
    [-4410.413, -1748.611, 0.519, 404],
    [-4363.5, -1590.67, 2.845, 406],
    [-4356.76, -1637.55, -1.516, 406],
    [-4391.134, -1321.147, 0.772, 413],
    [-4307.159, -1304.77, -0.367, 412],
    [-4427.8, -1680.518, 0.91, 407],
    [-4232.483, -1494.882, 0.819, 405],
    [-4207.344, -1397.637, 0.783, 409],
    [-4257.282, -1575.481, 2.323, 410],
  ])
    totem(g, x, z, yaw, id)
  campusTransit(g, world, glass)
}

export function utmDetail(g: Batch, world: World, ix: number, iz: number) {
  if (ix !== -5 || iz !== -2) return
  // Relate the entrance plazas to the existing road graph and preserve
  // Five Minute Walk, in particular its covered Student Centre section.
  for (const r of world.city.roads)
    if (r.name === 'Five Minute Walk') g.path(r.p, 3.576, 0.046, 0xd5c8af, types.pavers)
  for (const [x, z, w, d, a] of [
    [-4402.532, -1675.681, 32.833, 14.719, bearing],
    [-4352.79, -1621.4, 18.711, 43.429, bearing],
    [-4350.215, -1553.78, 29.518, 15.561, bearing],
    [-4244.47, -1573.79, 39.512, 16.567, bearing],
    [-4386.611, -1333.593, 49.448, 23.941, -0.237],
    [-4325.251, -1307.317, 98.613, 16.184, -0.237],
    [-4340.354, -1232.347, 84.373, 14.682, -0.207],
    [-4200.741, -1417.274, 47.482, 23.173, -0.236],
    [-4181.245, -1433.693, 24.681, 15.337, bearing],
  ])
    g.ground(x, z, w, d, 0.013, 0xd6d0c4, types.pavers, a)
  // Mixed canopy trees are placed at the perimeter of the central lawn,
  // retaining the broad open view to the six-storey north building.
  for (const [x, z, h] of [
    [-4352, -1594, 12.73],
    [-4369, -1596, 11.937],
    [-4343, -1604, 10.771],
    [-4431, -1670, 11.65],
    [-4393, -1671.994, 7.124],
    [-4334, -1676, 8.353],
    [-4374, -1551, 6.223],
    [-4388, -1581, 8.653],
    [-4418, -1528, 9.145],
    [-4362, -1519, 11.242],
    [-4324, -1511, 12.231],
    [-4314, -1506, 8.512],
    [-4213, -1502, 9.861],
    [-4200, -1518, 10.462],
    [-4176, -1504, 7.87],
    [-4157, -1458, 9.791],
    [-4147, -1434, 8.091],
    [-4208, -1386, 10.261],
    [-4218, -1398, 9.831],
    [-4240, -1471, 10.114],
    [-4298, -1313, 11.624],
    [-4310, -1326, 9.344],
    [-4356, -1329, 11.007],
    [-4406, -1331, 12.611],
    [-4405, -1337, 11.75],
    [-4377, -1328, 7.411],
    [-4352, -1242, 8.171],
    [-4394, -1229, 13.718],
    [-4274, -1322, 7.718],
    [-4375, -1401, 11.797],
  ]) {
    if (!world.blocked(x, z) && !world.onRoad(x, z, 0.449))
      tree(g, x, z, h, Math.round(h * 225), false, false)
  }
  for (const [x, z, a] of [
    [-4399.261, -1329.17, -0.213],
    [-4395.025, -1328.257, -0.213],
    [-4377.513, -1331.679, 2.917],
    [-4321.96, -1312.58, -0.237],
    [-4295.13, -1315.633, -0.237],
    [-4201.75, -1421.65, 0.313],
    [-4255.59, -1569.49, bearing],
    [-4264.5, -1575.5, bearing],
    [-4359.64, -1527.15, 1.19],
    [-4379.312, -1557.512, 0.471],
    [-4342.131, -1633.674, 0.171],
  ])
    bench(g, x, z, a)
  flag(g, -4412.78, -1684.51, 11.235, 1.094)
  // Double-sided post-top banners along the university access road.
  for (const [x, z, a] of [
    [-4441.4, -1678.778, 0.839],
    [-4428.591, -1694.78, 0.791],
    [-4409.71, -1726.147, 1.471],
    [-4350.14, -1654.361, -0.488],
    [-4363.538, -1518.147, 1.336],
    [-4341.718, -1517.617, 0.97],
    [-4304.49, -1494.61, 2.577],
    [-4257.67, -1466.917, 2.571],
    [-4209.91, -1428.42, -0.245],
    [-4224.352, -1398.166, 0.219],
    [-4397.44, -1333.463, -0.371],
  ]) {
    g.cylinder(x, 0, z, 0.224, 0.61, cement)
    g.cylinder(x, 0.427, z, 0.079, 6.66, dark, 7, 0.05)
    const f = facade(g, x, z, a)
    g.rod(f.p(0, 6.107, 0), f.p(1.361, 6.897, 0), 0.072, dark, 5)
    f.box(1.467, 6.946, 0, 1.047, 0.158, 0.318, steel)
    f.box(1.467, 6.852, 0, 0.796, 0.048, 0.211, 0xfffbd8, types.glow)
    f.box(0.417, 4.681, 0, 0.739, 1.653, 0.064, navy)
    f.sign(414, 0.417, 4.266, -0.098, 0.691, 0.289)
    f.box(0.417, 5.17, -0.046, 0.683, 0.642, 0.049, maroon)
  }
}

function northField(g: Batch, world: World) {
  // Maanjiwe nendamowinan's copper-clad upper volumes are separate wings
  // around the central glass atrium. The gap is visible from North Field.
  const x = -4325.63,
    z = -1267.26,
    a = -0.237
  const f = facade(g, x, z, a),
    { box, p } = f
  const base = g.positions.length,
    ground = 150 + elevation(x, z),
    lo = 142.46 - ground,
    hi = 160.61 - ground
  const upper = (l: number, r: number, b: number, t: number, level: number, top: number) => {
    const mid = (l + r) / 2,
      w = r - l
    box(mid, (level + top) / 2, (b + t) / 2, w, top - level, t - b, 0x764944, types.panel)
    box(mid, top, (b + t) / 2, w + 0.281, 0.253, t - b + 0.201, 0x6c6767)
    const n = Math.round(w / 1.412)
    for (const side of sides) {
      const v = side > 0 ? t + 0.056 : b - 0.056
      surface(g, f, l + 0.346, r - 0.346, level + 0.414, top - 0.511, v, 0x55717f, types.smoked)
      for (let j = 0; j < n; j++) {
        const u = l + 0.315 + (j * (w - 0.367)) / n,
          k = (w - 0.367) / n
        if (l > 0 && side < 0) {
          surface(g, f, u, u + 0.151, level + 0.459, top - 0.518, v - 0.346, 0x354048)
          g.quad(
            p(u, level + 0.459, v),
            p(u, level + 0.459, v - 0.341),
            p(u, top - 0.518, v - 0.341),
            p(u, top - 0.518, v),
            dark,
          )
        } else if (j % 6 !== 0)
          surface(g, f, u, u + k * 0.756, level + 0.381, top - 0.431, v + side * 0.056, 0x844e42, types.panel)
      }
      for (let j = 1; j <= 2; j++)
        surface(
          g,
          f,
          l + 0.329,
          r - 0.314,
          level + ((top - level) * j) / 3 - 0.351,
          level + ((top - level) * j) / 3,
          v + side * 0.092,
          0x434549,
        )
      box(mid, level, (b + t) / 2, w, 0.178, t - b, black)
    }
  }
  upper(-30.239, -10.61, -28.374, 30.938, lo, hi)
  upper(7.053, 25.659, -33.168, 30.034, lo - 2.151, hi)
  box(-1.63, (hi + lo) / 2, 4.849, 17.971, hi - lo, 34.224, 0x7999a1, types.curtain)
  box(-1.63, hi, 4.849, 17.965, 0.131, 34.32, steel)
  box(-1.56, hi + 1.981, 4.311, 16.71, 3.987, 25.788, 0x9a9c96, types.panel)
  box(-1.84, lo - 0.653, -24.766, 18.76, 8.383, 2.696, 0xd5d7d3, types.panel)
  box(-1.54, lo - 5.416, -25.368, 17.139, 0.571, 6.727, dark)
  barrier(world, f, -30.239, -10.61, -28.374, 30.938, hi, lo)
  barrier(world, f, 7.053, 25.659, -33.168, 30.034, hi, lo - 2.151)
  barrier(world, f, -10.57, 7.159, -12.351, 21.969, hi + 4, lo)
  g.foundation(base, x, z)

  const fieldAngle = 0.151
  const centre: Point = [-4269.79, -1379.36]
  const field = facade(g, ...centre, fieldAngle)
  for (let j = 0; j < 12; j++)
    g.ground(
      ...point(field, 0, -56.64 + 10.301 * j),
      60.219,
      10.297,
      -0.014,
      j % 2 ? 0x659141 : 0x6f9745,
      types.lawn,
      fieldAngle,
    )
  const stripe = (u: number, v: number, w: number, d: number) =>
    g.ground(...point(field, u, v), w, d, 0.033, ivory, 0, fieldAngle)
  stripe(0, 0, 56, 0.11)
  for (const s of sides) {
    stripe(s * 28.01, 0, 0.113, 112.41)
    stripe(0, 56.21 * s, 56.211, 0.114)
    stripe(0, 40.165 * s, 38, 0.112)
    for (const t of sides) stripe(18.97 * t, 48.216 * s, 0.107, 16.032)
  }
  for (let j = 0; j < 24; j++) {
    const q = (i: number): V =>
      field.p(Math.sin((i * pi) / 12) * 9.151, 0.036, Math.cos((i * pi) / 12) * 9.151)
    g.rod(q(j), q(j + 1), 0.047, ivory, 4)
  }
  for (const [x, z] of [
    [-4317.774, -1355.169],
    [-4318.626, -1360.422],
  ]) {
    const q = facade(g, x, z, fieldAngle)
    for (let j = 0; j < 4; j++) {
      const u = 1.234 - j * 0.798,
        h = 0.397 + j * 0.287
      q.box(u, h, 0, 0.416, 0.098, 3.834, silver)
      q.box(u + 0.25, h - 0.291, 0, 0.468, 0.097, 3.827, steel)
      for (const s of sides) q.box(u, h / 2, s * 1.242, 0.109, h, 0.118, dark)
    }
  }
  const fence = (q: Point[], height: number) => {
    for (let i = 1; i < q.length; i++) {
      const [a, b] = q[i - 1],
        [c, d] = q[i],
        distance = Math.hypot(c - a, d - b)
      const n = Math.ceil(distance / 3.973)
      const at = (j: number, h: number): V => [a + ((c - a) * j) / n, h, b + ((d - b) * j) / n]
      for (let j = 0; j < n; j++) {
        g.rod(at(j, 0), at(j, height + 0.109), 0.047, steel, 5)
        g.rod(at(j, height), at(j + 1, height), 0.041, steel, 5)
        g.quad(
          at(j, 0.07),
          at(j, height),
          at(j + 1, height),
          at(j + 1, 0.07),
          dark,
          types.fence,
          height,
          distance / n,
        )
      }
    }
  }
  fence(
    [
      [-4314.79, -1427.81],
      [-4305.611, -1368.719],
      [-4296.321, -1310.72],
    ],
    1.148,
  )
  fence(
    [
      [-4352, -1367.6],
      [-4318.2, -1373.2],
      [-4324, -1409.6],
      [-4357.9, -1404.1],
      [-4352, -1367.6],
    ],
    2.893,
  )
  for (const [x, z] of [
    [-4330.93, -1389.54],
    [-4345.334, -1387.36],
  ]) {
    const court = facade(g, x, z, fieldAngle)
    court.box(0, -0.011, 0, 11.127, 0.036, 23.955, 0x4e7d89)
    for (const s of sides) {
      court.box(0, 0.033, s * 11.856, 11.011, 0.028, 0.084, ivory)
      court.box(s * 5.414, 0.033, 0, 0.076, 0.027, 23.71, ivory)
      court.box(0, 0.033, 6.475 * s, 8.193, 0.026, 0.075, ivory)
    }
    court.box(0, 0.537, 0, 11.173, 0.976, 0.036, steel, types.fence)
    court.box(0, 1.033, 0, 11.174, 0.055, 0.041, ivory)
  }
}
