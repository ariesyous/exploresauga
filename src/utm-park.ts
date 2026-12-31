// Mapped Erindale Park amenities, three kilometres of continuous Culham
// trail and the small woodland pond near Lislehurst. The river truss and
// the masonry arch are walkable decks in utm-bridges.ts.
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { bench, tree } from './props.ts'
import { random } from './spatial.ts'
import { elevation } from './terrain.ts'
import type { Point, World } from './world.ts'

export const parkBuildings = new Set([717425234])
const sides = [-1, 1],
  pi = Math.PI
const bark = 0x564637,
  iron = 0x424946,
  concrete = 0xb1afa0,
  timber = 0x917358,
  cedar = 0xb08e6b,
  green = 0x395541,
  ivory = 0xe6e0ca,
  rust = 0x865544

function stone(g: Batch, x: number, z: number, width: number, height: number, seed: number) {
  // Broken limestone blocks with uneven exposed faces.
  const r = random(seed),
    col = [0x938e81, 0xa29b8c, 0xaaa18e, 0xb0aaa0, 0xab9d8c][seed % 5]
  const ring: V[] = [],
    top: V[] = []
  for (let j = 0; j < 6; j++) {
    const a = (j * pi) / 3 + r() * 0.33
    const dx = Math.cos(a) * width * (0.384 + r() * 0.174)
    const dz = Math.sin(a) * width * (0.277 + r() * 0.146)
    ring.push([x + dx, -0.079, z + dz])
    top.push([x + dx * 0.79, height * (0.671 + r() * 0.314), z + dz * 0.754])
  }
  for (let j = 0; j < 6; j++) {
    const k = (j + 1) % 6
    g.quad(ring[j], ring[k], top[k], top[j], col)
    g.tri(top[j], top[k], [x + 0.123 * width, height, z], col)
  }
}

function leaf(g: Batch, x: number, z: number, w: number, h: number, seed: number) {
  const c = [0x596c33, 0x708037, 0x5c7c3d, 0x788c42, 0x537032][seed % 5]
  for (let i = 0; i < 3; i++) {
    const a = (i * pi) / 3 + seed
    const dx = w * Math.cos(a),
      dz = w * Math.sin(a)
    g.quad(
      [x - dx, 0.018, z - dz],
      [x + dx, 0.018, z + dz],
      [x + dx, h, z + dz],
      [x - dx, h, z - dz],
      c,
      types.foliage,
    )
  }
}

function riparian(g: Batch, x: number, z: number, height: number, seed: number) {
  // Mature maples have low split trunks and considerable lean over the
  // bank. Shorter textured crowns fill in between the tall leaders.
  const r = random(seed)
  const base = g.positions.length
  const fork: V = [x + height * (r() - 0.45) * 0.069, height * 0.276, z + height * (r() - 0.5) * 0.083]
  const radius = height * 0.019
  g.rod([x, -0.063, z], fork, radius, 0x473e35, 9, radius * 0.771)
  for (let j = 0; j < 5; j++) {
    const a = j * 2.39 + r() * 0.73
    const c = Math.cos(a),
      s = Math.sin(a)
    const root: V = [x + c * radius * 2.631, 0.047, z + s * radius * 2.651]
    g.rod(root, [x, 0.677, z], radius * 0.17, bark, 5, radius * 0.517)
    const b = height * (0.112 + r() * 0.118)
    const joint: V = [
      fork[0] + b * c * 0.656,
      fork[1] + height * (0.121 + r() * 0.186),
      fork[2] + b * s * 0.698,
    ]
    const end: V = [fork[0] + b * c, height * (0.638 + r() * 0.221), fork[2] + b * s]
    g.rod(fork, joint, radius * 0.446, bark, 6, radius * 0.294, false)
    g.rod(joint, end, radius * 0.301, bark, 5, radius * 0.052, false)
    for (let k = 0; k < 3; k++) {
      const u = c * (k - 1) * 0.072 * height,
        v = s * (k - 1) * 0.085 * height
      const centre: V = [end[0] + v, end[1] + (r() - 0.5) * height * 0.228, end[2] - u]
      const size = height * (0.131 + r() * 0.102)
      const color = [0x52752e, 0x678639, 0x5f7a30, 0x7f953e][(j + seed) % 4]
      if (k !== 1) g.rod(joint, centre, radius * 0.172, bark, 4, radius * 0.028, false)
      for (let j = 0; j < 3; j++) {
        const t = j * 1.038 + a,
          d = (j - 1) * 0.79
        const p = (l: number, h: number): V => {
          const i = size * (l * Math.cos(t) - h * Math.sin(t) * Math.sin(d))
          const k = size * (l * Math.sin(t) + h * Math.cos(t) * Math.sin(d))
          return [centre[0] + i, centre[1] + h * size * Math.cos(d), centre[2] + k]
        }
        g.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), color, types.foliage)
      }
    }
  }
  g.foundation(base, x, z)
}

function trailSign(g: Batch, x: number, z: number, angle: number) {
  const f = facade(g, x, z, angle)
  f.box(0, 1.122, 0, 0.207, 2.292, 0.232, bark)
  f.box(0, 2.141, -0.124, 1.862, 0.437, 0.121, green)
  f.sign(416, 0, 2.145, -0.252, 1.78, 0.352)
  f.box(0, 1.569, -0.201, 0.214, 0.267, 0.074, ivory)
  g.rod(f.p(-0.054, 1.55, -0.247), f.p(0, 1.628, -0.247), 0.025, green, 4)
  g.rod(f.p(0.054, 1.55, -0.247), f.p(0, 1.628, -0.247), 0.025, green, 4)
}

function picnic(g: Batch, x: number, z: number, angle: number) {
  const f = facade(g, x, z, angle),
    start = g.positions.length
  for (const side of sides) {
    for (const d of sides)
      g.rod(f.p(0.683 * side, 0.032, d * 0.547), f.p(0.683 * side, 0.737, d * 0.167), 0.052, iron, 4)
    f.box(side * 0.683, 0.376, 0, 0.074, 0.086, 1.613, iron)
    for (const d of sides) f.box(0, 0.462, 0.679 * side + 0.068 * d, 2.014, 0.081, 0.124, timber)
  }
  for (let i = -2; i <= 2; i++) f.box(0, 0.786, i * 0.151, 2.018, 0.078, 0.145, i % 2 ? timber : cedar)
  g.foundation(start, x, z)
}
function picnicSite(g: Batch, world: World, x: number, z: number, count: number, angle: number) {
  const t = facade(g, x, z, angle)
  for (let j = 0; j < count; j++) {
    const [a, , b] = t.p(((j % 3) - 1) * 4.144, 0, (Math.floor(j / 3) - 0.5) * 3.79)
    if (!world.onRoad(a, b, 1.3) && !world.blocked(a, b)) picnic(g, a, b, angle + j * 0.192)
  }
  // Fixed metal grill and round black bin.
  const [a, , b] = t.p(-6.47, 0, 0.1)
  if (!world.onRoad(a, b, 0.681)) {
    g.cylinder(a, 0, b, 0.074, 0.839, iron)
    g.box(a, 0.827, b, 0.822, 0.261, 0.524, 0x363a39, angle)
    for (let i = -3; i <= 3; i++) t.box(-6.47 + 0.097 * i, 0.97, 0.1, 0.026, 0.019, 0.466, iron)
    const [u, , v] = t.p(-6.71, 0, 1.31)
    g.cylinder(u, 0, v, 0.365, 0.838, green, 11)
    g.cylinder(u, 0.801, v, 0.382, 0.064, iron, 11)
  }
}
function pavilion(g: Batch, world: World) {
  // Picnic Area E. The roof, 208003059, terminates beside the trail just
  // beyond the northern truss portal, with no wall across its open sides.
  const x = -4072.23,
    z = -2107.165,
    a = -0.19
  const f = facade(g, x, z, a)
  const first = g.positions.length
  f.box(0, 0.052, 0, 17.875, 0.121, 7.521, concrete)
  for (let i = -2; i <= 2; i++) {
    const t = 3.954 * i
    for (const s of sides) {
      const [u, , v] = f.p(t, 0, s * 3.314)
      f.box(t, 1.816, s * 3.314, 0.287, 3.732, 0.307, 0x715339)
      g.rod(f.p(t, 2.42, s * 3.314), f.p(t, 3.48, s * 2.228), 0.141, timber, 4)
      world.block(u, v, 0.312, 0.312, 3.723)
    }
    f.box(t, 3.514, 0, 0.229, 0.281, 7.744, timber)
    g.rod(f.p(t, 3.531, 0), f.p(t, 5.344, 0), 0.137, bark, 4)
  }
  for (const s of sides) {
    f.box(0, 3.502, s * 3.319, 18.51, 0.367, 0.326, bark)
    f.box(0, 3.504, s * 4.193, 19.08, 0.221, 0.126, 0x625043)
    g.quad(
      f.p(-9.56, 3.624, s * 4.237),
      f.p(9.56, 3.624, s * 4.237),
      f.p(9.56, 5.615, 0),
      f.p(-9.56, 5.615, 0),
      0x57574b,
      types.roofing,
      19.12,
      4.67,
    )
    for (let i = -9; i <= 9; i += 1.5) g.rod(f.p(i, 3.533, s * 4.171), f.p(i, 5.482, 0), 0.098, timber, 4)
  }
  f.box(0, 5.593, 0, 19.159, 0.172, 0.242, 0x685244)
  g.foundation(first, x, z)
  for (const u of [-5.957, -1.925, 2.008, 5.931])
    for (const v of sides) {
      const [px, , pz] = f.p(u, 0, 1.744 * v)
      picnic(g, px, pz, a)
    }
}

function entrance(g: Batch, world: World) {
  // Dundas at the actual western access road. The sign is the stepped
  // poured-concrete monument photographed in Commons 139052936.
  const x = -4359.54,
    z = -2354.981,
    a = 0.263,
    f = facade(g, x, z, a)
  const first = g.positions.length
  for (const [u, w, h] of [
    [1.54, 7.24, 2.524],
    [-3.082, 2.003, 1.823],
    [-5.09, 2.048, 1.246],
  ]) {
    f.box(u, (h - 0.355) / 2, 0, w, h + 0.355, 0.491, 0xbcb7a4, types.concrete)
    f.box(u, h, 0.004, w + 0.058, 0.087, 0.537, 0xd3cdb7)
    for (let i = 0.63; i < w; i += 0.957) f.box(u - w / 2 + i, h / 2, -0.25, 0.021, h, 0.016, 0xaaa28c)
  }
  f.sign(415, 1.742, 1.784, -0.371, 5.846, 1.022)
  f.sign(419, 4.27, 2.311, -0.367, 1.528, 0.26)
  g.foundation(first, x, z)
  const footprint = [
    [-6.12, -0.263],
    [-6.12, 0.263],
    [5.174, 0.263],
    [5.174, -0.263],
  ].map(([u, v]): Point => {
    const [x, , z] = f.p(u, 0, v)
    return [x, z]
  })
  world.obstacle({ p: footprint, height: 2.51 })
  for (let i = 0; i < 10; i++) {
    const [x, , z] = f.p(i * 1.212 - 6.04, 0, -1.832 + 0.121 * Math.sin(2.1 * i))
    stone(g, x, z, 1.526, 0.611 + (i % 3) * 0.127, 127 + i)
    leaf(g, x - 0.197, z + 0.67, 0.593, 0.655, 221 + i)
  }
  for (let j = 0; j < 4; j++) {
    const [x, , z] = f.p(-6.711 - j * 1.449, 0, 1.996 + j * 0.926)
    tree(g, x, z, 7.445 + j * 1.32, 267 + j, false, false)
  }
}
function playArea(g: Batch) {
  // Two linked play decks and swings on the OSM playground footprint.
  const x = -4205.46,
    z = -2247.52,
    f = facade(g, x, z, -0.247)
  const start = g.positions.length
  g.cylinder(x, -0.054, z, 11.214, 0.102, 0xb6987a, 15, 11.215, types.concrete)
  for (const s of sides) {
    const u = s * 3.094
    f.box(u, 1.345, 0, 2.694, 0.205, 2.685, 0xa78658)
    const [x, , z] = f.p(u, 0, 0)
    g.cylinder(x, 3.287, z, 2.105, 1.241, s < 0 ? 0x497663 : 0xaa4834, 4, 0.062)
    for (const d of sides)
      for (const v of sides) {
        const [x, , z] = f.p(u + d * 1.171, 0, v * 1.162)
        g.cylinder(x, 0, z, 0.084, 3.454, iron, 6)
      }
    for (const side of sides) {
      const v = side * 1.044
      f.box(u, 2.146, v, 2.435, 0.093, 0.073, 0x395a6a)
      for (let j = -4; j <= 4; j++) f.box(u + j * 0.231, 1.744, v, 0.049, 0.827, 0.052, 0x597d6b)
    }
    const a = f.p(u + s * 1.183, 1.427, 0),
      b = f.p(u + s * 3.941, 0.22, 0)
    for (const v of sides)
      g.rod([a[0], a[1], a[2] + v * 0.467], [b[0], b[1], b[2] + v * 0.467], 0.129, 0x9e4638, 7)
    g.quad(
      [a[0], a[1], a[2] - 0.428],
      [a[0], a[1], a[2] + 0.428],
      [b[0], b[1], b[2] + 0.428],
      [b[0], b[1], b[2] - 0.428],
      0xe2b63a,
    )
  }
  f.box(0, 1.312, 0, 3.512, 0.162, 1.557, timber)
  for (const v of sides) f.box(0, 1.816, v * 0.795, 3.652, 0.887, 0.099, 0x4f7766, types.fence)
  for (const u of [-2.887, 0, 2.887]) {
    for (const v of sides) g.rod(f.p(u, 0, 6.67 + v * 1.379), f.p(u, 3.214, 6.67), 0.087, iron, 6)
  }
  f.box(0, 3.155, 6.67, 5.804, 0.151, 0.151, iron)
  for (const u of sides) {
    for (const d of sides)
      g.rod(f.p(1.468 * u + d * 0.289, 0.612, 6.67), f.p(1.468 * u + d * 0.289, 3.168, 6.67), 0.018, iron, 4)
    f.box(u * 1.468, 0.611, 6.67, 0.668, 0.095, 0.281, iron)
  }
  g.foundation(start, x, z)
}
function washroom(g: Batch, world: World) {
  const x = -4084.67,
    z = -2344.27,
    a = -0.329,
    f = facade(g, x, z, a)
  const base = g.positions.length
  f.box(0, 1.799, 0, 11.926, 3.694, 14.998, 0x876451, types.brick)
  f.box(0, 3.502, 0, 12.426, 0.415, 15.691, ivory)
  f.box(0, 3.861, 0, 12.535, 0.314, 15.738, 0x605d56)
  for (const s of sides) {
    f.box(0, 2.945, s * 7.531, 10.488, 0.641, 0.061, 0x557072, types.curtain)
    f.box(s * 2.751, 1.154, 7.537, 1.387, 2.431, 0.123, green)
    f.box(s * 2.751, 2.581, 7.628, 2.226, 0.143, 0.937, iron)
    f.box(s * 3.513, 1.655, 7.612, 0.344, 0.463, 0.064, ivory)
  }
  g.foundation(base, x, z)
  const mapped = world.city.buildings.find((b) => parkBuildings.has(b.id))
  if (mapped) world.obstacle({ ...mapped, height: 4.032 })
  // OSM 6737577732, drinking water next to the west wall.
  g.cylinder(-4092.2, 0.026, -2340.6, 0.163, 0.956, green)
  g.cylinder(-4092.2, 0.942, -2340.6, 0.211, 0.153, 0x9da19d)
}

export function erindalePark(g: Batch, world: World) {
  entrance(g, world)
  washroom(g, world)
  playArea(g)
  pavilion(g, world)
  trailSign(g, -4050.87, -2175.71, -0.711)
  trailSign(g, -4041.61, -2217.9, -0.211)
  for (const [x, z, n, a] of [
    [-4454.7, -2261.7, 6, 0.511],
    [-4126.8, -2248.7, 4, -0.037],
  ])
    picnicSite(g, world, x, z, n, a)
  for (const [x, z] of [
    [-4230.1, -2197],
    [-4083.1, -2171.7],
    [-4181.7, -2188.5],
    [-4238.3, -2198.7],
  ])
    bench(g, x, z, pi - 0.146)
  // Frame both landings but keep an unobstructed sightline to the truss.
  for (const [x, z, h, seed] of [
    [-4067, -2172, 16, 230],
    [-4047, -2161, 13.2, 183],
    [-4081, -2178, 19.1, 280],
    [-4077, -2122, 17.61, 362],
    [-4042, -2175, 15.17, 517],
    [-4056, -2114, 20.3, 444],
  ])
    riparian(g, x, z, h, seed)
  const r = random(419)
  // Gravel, willow and understorey right along the mapped bank (456769).
  // Wider strips of mature woodland fill the bends beyond the picnic lawn.
  for (const side of sides) {
    const bank =
      side < 0
        ? [
            [-4011, -2147.5],
            [-4024, -2152.5],
            [-4060, -2161],
            [-4143, -2174],
            [-4169, -2176],
            [-4217.5, -2186.5],
          ]
        : [
            [-4002, -2115.2],
            [-4049.5, -2134],
            [-4068, -2138],
            [-4097, -2143],
            [-4220, -2149.5],
          ]
    for (let j = 1; j < bank.length; j++) {
      const [a, b] = bank[j - 1],
        [c, d] = bank[j]
      for (let i = 0; i < (a - c) * 0.85; i++) {
        const t = r(),
          x = a + (c - a) * t
        const near = x > -4092
        const z = b + (d - b) * t + side * (0.193 + r() * (near ? 2.414 : 5.971))
        if (Math.abs(x + 4060 + (z + 2145) * 0.206) < 3.953 || world.onRoad(x, z, 0.512)) continue
        const seed = j * 411 + i * 13 + 619
        if (i % 5 === 0) stone(g, x, z, 0.353 + r() * 1.062, 0.151 + r() * 0.462, seed)
        else leaf(g, x, z, 0.446 + r() * 1.506, 0.273 + r() * (near ? 0.81 : 2.512), seed)
        if (i % 5 === 3 && (!near || (side === 1 && x > -4043)))
          tree(g, x, z, 6.671 + r() * 7.005, seed, false, false)
      }
    }
  }
  for (let i = 0; i < 57; i++) {
    const x = -4171 + r() * 183,
      z = -2098 + r() * 48
    if (!world.onRoad(x, z, 2.03)) tree(g, x, z, 5.72 + r() * 13.75, 477 + i, false, false)
  }
  for (let i = 0; i < 57; i++) {
    const x = -4098 + r() * 74,
      z = -2163 + (x + 4060) * 0.153 - r() * 4.795
    if (Math.abs(x + 4056) < 4.1) continue
    if (i % 4 === 2) stone(g, x, z, 0.621 + r() * 0.851, 0.218 + r() * 0.54, i + 11)
    else leaf(g, x, z, 0.374 + r() * 0.794, 0.304 + r() * 0.816, 44 + i)
  }
}

export function wilsonPond(g: Batch) {
  // The arch links the two banks of a small lily pond east of Principal's
  // Road. A separate trail from the road descends toward the stonework.
  const x = -4122.1,
    z = -998.5,
    a = Math.atan2(3.3, 4.8),
    f = facade(g, x, z, a)
  g.path(
    [
      [-4141, -1006],
      [-4132, -1008],
      [-4127.7, -1007.6],
      [-4123.75, -1000.9],
    ],
    1.51,
    0.022,
    0x968360,
    types.concrete,
  )
  g.path(
    [
      [-4120.45, -996.1],
      [-4117.02, -990.3],
      [-4110.45, -977.08],
      [-4106.9, -959.78],
    ],
    1.473,
    0.019,
    0x938467,
    types.concrete,
  )
  const r = random(21099852)
  for (const [u, v, h, seed] of [
    [-7.42, 3.95, 15.57, 286],
    [-6.91, -4.73, 15.57, 367],
    [-4.81, -5.53, 19.75, 44],
    [-3.013, 5.68, 15.417, 48],
    [4.37, 5.71, 16.63, 86],
    [6.31, -3.918, 17.7, 77],
    [3.25, -6.53, 17.53, 94],
    [-12.34, 0.335, 20.74, 134],
    [-11.74, -5.161, 17.41, 96],
  ]) {
    const [x, , z] = f.p(u, 0, v)
    riparian(g, x, z, h, seed)
  }
  for (const side of sides) {
    for (let i = 0; i < 63; i++) {
      const u = r() * 14 - 7,
        v = (2.243 + r() * 5.8) * side
      if (Math.abs(u) < 1.458) continue
      const [x, , z] = f.p(u, 0, v)
      if (i % 6 === 0) stone(g, x, z, 0.557 + r() * 0.671, 0.19 + r() * 0.35, 118 + i)
      else leaf(g, x, z, 0.202 + r() * 0.821, 0.166 + r() * 0.568, 228 + i)
    }
  }
  // Low dogwood and sumac around the pond soften the two steep cut banks.
  // Leave the raised trail on both sides of the span clear to walk.
  for (let i = 0; i < 74; i++) {
    const u = -8.41 - r() * 12.25,
      v = (r() - 0.5) * 31.1
    const [a, , b] = f.p(u, 0, v)
    const size = 2.82 + r() * 4.116
    if (i % 3 === 0) tree(g, a, b, size, 932 + i, false, false)
    else leaf(g, a, b, 1.641 + r() * 2.038, 1.463 + r() * 2.34, 959 + i)
  }
  for (const side of sides) {
    for (let i = 0; i < 91; i++) {
      const u = -7.96 + r() * 14.86
      if (Math.abs(u) < 1.251) continue
      const edge = u < 0 ? 2.47 : Math.max(0.71, 2.12 - 0.136 * u)
      const v = (edge + r() * 1.92) * side
      const [a, , b] = f.p(u, 0, v)
      const w = 0.443 + r() * 0.628
      leaf(g, a, b, w, u < 0 ? 1.341 + r() * 1.246 : 0.327 + r() * 0.48, 419 + i)
      if (i % 7 === 0) stone(g, a, b, 0.46 + r() * 0.819, 0.223 + r() * 0.412, 931 + i)
    }
  }
  for (let i = 0; i < 57; i++) {
    const [a, , b] = f.p(5.32 + r() * 1.503, 0, (r() - 0.5) * 4.694)
    leaf(g, a, b, 0.238 + r() * 0.355, 0.301 + r() * 0.279, 382 + i)
  }
  // Pond level is shared with the other half of the polygon across tile
  // z=-1000. Lily pads are horizontal and stay at the water surface.
  const first = g.positions.length,
    baseX = -4250,
    baseZ = -8350
  const y = 130.363 - 150 - elevation(baseX, baseZ)
  for (let j = 0; j < 54; j++) {
    const [x, , z] = f.p((j % 3 === 0 ? 1 : -1) * (1.15 + r() * 1.937), 0, r() * 1.384 - 0.761)
    const radius = 0.033 + r() * 0.086
    g.cylinder(x, y, z, radius, 0.009, j % 3 ? 0x4f6828 : 0x738334, 6, radius * 0.97)
  }
  g.foundation(first, baseX, baseZ)
}

export function culhamTrail(g: Batch) {
  // Commons 147606084, 147606552 and 66009771. Gravel bank on the left,
  // tree canopy to the right and a narrow clearing in the bend upstream.
  const r = random(66009771)
  const left: Point[] = [
    [-3815.5, -1661],
    [-3815.5, -1657.5],
    [-3842, -1599],
    [-3855, -1574.5],
  ]
  for (let i = 1; i < left.length; i++) {
    const [a, b] = left[i - 1],
      [c, d] = left[i],
      l = Math.hypot(c - a, d - b)
    for (let j = 0; j < l * 1.21; j++) {
      let t = r(),
        u = a + t * (c - a),
        v = b + t * (d - b)
      stone(g, u + r() * 1.541 - 0.731, v, 0.273 + r() * 1.267, 0.132 + r() * 0.371, 132 + i * 99 + j)
      leaf(g, u + 1.45 + r() * 2.052, v, 0.325 + r() * 0.913, 0.31 + r() * 0.973, 333 + i * 13 + j)
    }
  }
  for (const [x, z, h, k] of [
    [-3833, -1614, 13.1, 186],
    [-3818, -1637, 9.31, 216],
    [-3804, -1635, 14.5, 91],
    [-3809, -1606, 16.7, 133],
    [-3797, -1657, 16.2, 72],
    [-3821, -1557, 17.5, 132],
    [-3810, -1558, 20.2, 64],
    [-3814, -1534, 17.3, 138],
    [-3824, -1536, 20.5, 146],
    [-3824, -1541, 14.6, 242],
    [-3814, -1525, 16.7, 16],
    [-3812, -1516, 18.4, 118],
    [-3833, -1514, 14.3, 611],
  ])
    riparian(g, x, z, h, k)
  // Opposite bank beyond the bend. Closely spaced trees follow the outside
  // of the broad gravel bar and the steeper west slope visible from Culham.
  for (let i = 0; i < 119; i++) {
    const z = -1662 + r() * 208
    const x = -3884 - Math.max(0, z + 1593) * 0.184 - r() * 36
    tree(g, x, z, 6.444 + r() * 10.247, 554 + i, false, false)
    if (i % 2 === 0) leaf(g, x + 2.21, z, 2.7 + r() * 0.617, 1.34 + r() * 2.1, 313 + i)
  }
  const a: V = [-3824.5, 0.322, -1624],
    b: V = [-3827.761, 0.613, -1617.047]
  g.rod(a, b, 0.269, bark, 8, 0.102)
  g.rod([-3826.73, 0.526, -1619.92], [-3828.339, 1.423, -1621.79], 0.157, bark, 7, 0.092)
  for (const [x, z, w] of [
    [-3840.819, -1625.612, 2.214],
    [-3849.266, -1644.47, 1.461],
    [-3863, -1621, 1.418],
  ])
    stone(g, x, z, w, 0.382 * w, 227)
}
export function parkDetail(g: Batch, world: World, ix: number, iz: number) {
  if (ix !== -4 && ix !== -5) return
  if (iz > -1 || iz < -3) return
  const r = random(10476 + ix * 13 + iz)
  for (const path of world.city.roads) {
    if (
      !['Culham Trail', 'David Culham Trail'].includes(path.name) ||
      path.layer === 1 ||
      path.kind !== 'cycleway'
    )
      continue
    // Give the multi-use gravel path a broken grassy shoulder. Underpasses
    // stay on the surveyed ground and do not follow the viaduct overhead.
    const w = path.width + 0.18
    g.path(path.p, w + 0.331, 0.021, 0xa7a184, types.concrete)
    g.path(path.p, w, 0.037, 0xbcb297, types.concrete)
    for (let j = 1; j < path.p.length; j++) {
      const [a, b] = path.p[j - 1],
        [c, d] = path.p[j],
        l = Math.hypot(c - a, d - b)
      for (let v = 2.2; v < l; v += 1.651 + r() * 4.117) {
        const side = r() > 0.49 ? -1 : 1,
          k = (w / 2 + 0.316 + r() * 1.128) * side
        const x = a + ((c - a) * v + (d - b) * k) / l,
          z = b + ((d - b) * v - (c - a) * k) / l
        if (world.onRoad(x, z, 0.171) || world.blocked(x, z)) continue
        const seed = Math.round(r() * 7123)
        if (seed % 11 < 2) stone(g, x, z, 0.29 + 0.625 * r(), 0.104 + 0.311 * r(), seed)
        else leaf(g, x, z, 0.349 + 0.571 * r(), 0.192 + r() * 0.575, seed)
        if (seed % 6 === 0 && !(z > -1711 && z < -1521)) {
          const u = x + ((side * (d - b)) / l) * 2.1,
            v = z - ((side * (c - a)) / l) * 2.1
          if (!world.onRoad(u, v, 1.276) && !world.blocked(u, v))
            tree(g, u, v, 5.6 + 6.4 * r(), seed, false, false)
        }
      }
    }
  }
  if (ix !== -4) return
  if (iz === -3) {
    picnicSite(g, world, -3868.4, -2083, 4, -0.491)
    picnicSite(g, world, -3927, -2277.4, 4, 0.16)
    for (const [x, z] of [
      [-3656.8, -2136],
      [-3864.7, -2031],
      [-3914.8, -2098],
      [-3961.3, -2136.7],
    ])
      bench(g, x, z, -2.196)
    trailSign(g, -3985.69, -2144.146, -1.272)
  } else if (iz === -2) {
    trailSign(g, -3797.089, -1667.43, 0.253)
    trailSign(g, -3837.38, -1432.665, 0.237)
  } else {
    bench(g, -3911.3, -552.1, 1.343)
    bench(g, -3919.1, -626.5, 1.017)
    trailSign(g, -3899.185, -538.957, 0.427)
    trailSign(g, -3680.81, -145.626, 0.153)
  }
}
