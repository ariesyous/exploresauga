// Ground-level parking and drop-offs visible in the 2025 and 2026 Commons
// views by Dillan Payne and Chicken4War. The drive aisles come from OSM;
// the particular cars and colours represent occupancy, not persistent objects.
import type { Batch, V } from './geometry.ts'
import { types, sin, cos } from './geometry.ts'
import { facade, chalk, silver } from './architecture.ts'
import { lettering } from './mall-glass.ts'
import { inRing, random, type World, type Point } from './world.ts'

type Section = (x: number, z: number, kind: string) => Batch
type Frame = ReturnType<typeof facade>
const ink = 0x272b32,
  ash = 0x52555a,
  curb = 0xb4aea2,
  yellow = 0xe9c051,
  red = 0xb73539
const paints = [
  0xebeef1, 0x252b30, 0xc1c6cc, 0xb32a30, 0x324667, 0xfafafa, 0x444c55, 0x838790, 0x303339, 0xdfe4e6,
]
const pi = Math.PI

function plan({ p }: Frame, u: number, v: number): Point {
  const [x, , z] = p(u, 0, v)
  return [x, z]
}

function strip(
  g: Batch,
  f: Frame,
  u: number,
  v: number,
  w: number,
  d: number,
  a: number,
  y: number,
  c: number,
  finish = types.lines,
) {
  const [x, z] = plan(f, u, v)
  g.ground(x, z, w, d, y, c, finish, a)
}

function octagon(g: Batch, world: World, x: number, z: number, yaw: number) {
  const f = facade(g, x, z, yaw)
  const { p } = f
  g.cylinder(x, 0.03, z, 0.036, 2.24, 0x84888b, 6)
  const edge = (i: number, r: number, v: number) =>
    p(r * sin(((i + 0.5) * pi) / 4), 2.16 + r * cos(((i + 0.5) * pi) / 4), v)
  for (let i = 0; i < 8; i++) {
    g.tri(p(0, 2.16, -0.069), edge(i, 0.393, -0.069), edge(i + 1, 0.393, -0.069), chalk)
    g.tri(p(0, 2.16, -0.083), edge(i, 0.355, -0.083), edge(i + 1, 0.355, -0.083), red)
    g.tri(p(0, 2.16, -0.034), edge(i, 0.397, -0.034), edge(i + 1, 0.397, -0.034), 0x8c8f90)
  }
  lettering(g, f, 76, 0, 2.16, -0.107, 0.578, 0.29)
  world.block(x, z, 0.086, 0.086, 2.54)
}

function noParking(g: Batch, world: World, x: number, z: number, a: number) {
  const { p, box } = facade(g, x, z, a)
  g.cylinder(x, 0.034, z, 0.031, 2.53, 0x93999e, 6)
  box(0, 2.31, 0, 0.33, 0.5, 0.061, chalk)
  g.rod(p(0, 2.38, -0.044), p(0, 2.38, -0.062), 0.137, red, 12)
  g.rod(p(0, 2.38, -0.064), p(0, 2.38, -0.074), 0.112, chalk, 12)
  box(-0.035, 2.368, -0.08, 0.026, 0.154, 0.019, ink)
  box(0.005, 2.411, -0.08, 0.078, 0.055, 0.019, ink)
  g.rod(p(-0.096, 2.476, -0.095), p(0.095, 2.284, -0.095), 0.014, red, 4)
  box(0, 2.134, -0.033, 0.26, 0.051, 0.016, red)
  world.block(x, z, 0.082, 0.082, 2.56)
}

// A more detailed subset of the parked fleet near the photo viewpoints.
// The upper body, floating glasshouse, bonnet, bumpers and roof all have
// their own profiles. All parts share the same static parking batch.
function vehicle(g: Batch, x: number, z: number, yaw: number, colour: number, kind: number) {
  const hatch = kind === 1,
    tall = kind === 2,
    wagon = kind === 3
  const scale = hatch ? 0.938 : wagon ? 1.041 : 1
  const h = tall ? 1.726 : wagon ? 1.576 : hatch ? 1.534 : 1.436
  const belt = tall ? 0.987 : wagon ? 0.923 : 0.862
  const f = facade(g, x, z, yaw)
  const p = (u: number, y: number, v: number) => f.p(u, 0.064 + y, v * scale)
  const silhouette = (width: number, y: number, back: number, front: number, q: number) => {
    const len = front - back
    const side = [
      [0, 1],
      [0.68, 0.984],
      [0.928, 0.95],
      [0.99, 0.893],
      [1, 0.628],
      [1, 0.309],
      [0.98, 0.113],
      [0.905, 0.038],
      [0.681, 0.011],
      [0, 0],
    ]
    return [
      ...side,
      ...side
        .slice(1, -1)
        .reverse()
        .map(([u, v]) => [-u, v]),
    ].map(([u, v]) => p(width * u, y + q * (1 - u * u), back + v * len))
  }
  const beltLine = silhouette(0.899, belt, -2.108, 2.072, 0.012)
  const glassBase = silhouette(
    0.864,
    belt + 0.041,
    tall ? -1.981 : wagon || hatch ? -1.92 : -1.65,
    1.27,
    0.021,
  )
  const roof = silhouette(
    tall ? 0.74 : 0.717,
    h - 0.07,
    tall ? -1.603 : wagon || hatch ? -1.51 : -0.991,
    0.552,
    0.025,
  )
  const crown = silhouette(
    tall ? 0.677 : 0.646,
    h - 0.02,
    tall ? -1.512 : wagon || hatch ? -1.41 : -0.914,
    0.501,
    0.015,
  )
  const centre = silhouette(0.056, h + 0.011, -0.59, -0.21, 0)
  g.ground(x + 0.051, z + 0.043, 2.021, 4.485 * scale, 0.057, 0x33363a, types.plain, yaw)
  g.shell(
    [
      silhouette(0.862, 0.154, -2.137, 2.083, 0),
      silhouette(0.932, 0.338, -2.168, 2.168, 0.007),
      silhouette(0.94, 0.604, -2.184, 2.18, 0.01),
      beltLine,
      glassBase,
    ],
    colour,
    types.paint,
  )
  g.shell([glassBase, roof], 0x1e2936, types.windscreen)
  g.shell([roof, crown, centre], colour, types.paint)
  for (let i = 1; i < centre.length - 1; i++) g.tri(centre[0], centre[i], centre[i + 1], colour)
  for (const s of [-1, 1]) {
    const width = tall ? 0.74 : 0.717
    // A/B/C pillars, door cuts, bright trim and wing mirrors.
    g.quad(
      p(s * 0.874, belt + 0.042, -0.38),
      p(s * 0.874, belt + 0.042, -0.224),
      p(s * width, h - 0.067, -0.167),
      p(s * width, h - 0.067, -0.335),
      0x171a1e,
    )
    g.quad(
      p(s * 0.879, belt + 0.061, -1.22),
      p(s * 0.879, belt + 0.061, 1.038),
      p(s * 0.878, belt + 0.095, 1.038),
      p(s * 0.878, belt + 0.095, -1.22),
      silver,
    )
    g.quad(
      p(s * 0.933, 0.28, -1.12),
      p(s * 0.933, 0.28, 1.13),
      p(s * 0.938, 0.328, 1.13),
      p(s * 0.938, 0.328, -1.12),
      ink,
    )
    for (const d of [-1, 1]) {
      const v = d * 1.379
      g.quad(
        p(s * 0.959, -0.004, v - 0.368),
        p(s * 0.959, -0.004, v + 0.368),
        p(s * 0.955, 0.741, v + 0.368),
        p(s * 0.955, 0.741, v - 0.368),
        ink,
        types.tyre,
      )
      g.quad(
        p(s * 0.824, 0.553, d * 2.012),
        p(s * 0.42, 0.557, d * 2.172),
        p(s * 0.414, 0.748, d * 2.14),
        p(s * 0.783, 0.73, d * 2.007),
        d > 0 ? 0xe2e7de : 0xb5272c,
      )
      g.quad(
        p(s * 0.824, 0.62, d * 2.019),
        p(s * 0.418, 0.63, d * 2.176),
        p(s * 0.413, 0.662, d * 2.172),
        p(s * 0.817, 0.654, d * 2.021),
        d > 0 ? chalk : 0xf59680,
      )
    }
    const m = p(s * 0.977, belt + 0.13, 0.81)
    g.quad(
      p(s * 0.84, belt + 0.075, 0.87),
      p(s * 0.84, belt + 0.136, 0.88),
      p(s * 1.058, belt + 0.201, 0.79),
      p(s * 1.072, belt + 0.111, 0.78),
      colour,
    )
    g.quad(
      m,
      p(s * 0.85, belt + 0.136, 0.88),
      p(s * 1.05, belt + 0.19, 0.69),
      p(s * 1.059, belt + 0.098, 0.681),
      steelGlass,
    )
    if (tall || wagon)
      g.rod(p(s * 0.524, h + 0.062, -1.337), p(s * 0.524, h + 0.062, 0.38), 0.028, ash, 4, 0.028, false)
  }
  for (const d of [-1, 1]) {
    const panel = (l: number, r: number, y: number, h: number, v: number, c: number) =>
      g.quad(p(l, y, d * v), p(r, y, d * v), p(r, y + h, d * v), p(l, y + h, d * v), c)
    if (d === 1) {
      panel(-0.498, 0.498, 0.32, 0.307, 2.194, ink)
      for (const h of [0.393, 0.521, 0.633]) panel(-0.439, 0.439, h, 0.029, 2.204, ash)
    }
    panel(-0.553, 0.553, 0.225, 0.075, 2.167, ink)
    panel(-0.166, 0.166, 0.367, 0.169, 2.209, 0xe8e6df)
    panel(-0.105, 0.105, 0.433, 0.044, 2.214, 0x446389)
  }
}
const steelGlass = 0x424e62

// Use the same stall centres as parking.ts, filling open bays after the city
// parking pass. Sample the entire swept footprint, not just the midpoint:
// the footways beside the bridge and the driveway under it must stay clear.
function slots(world: World, section: Section) {
  const rng = random(268102)
  const paths = world.city.roads.filter(
    (r) =>
      r.width <= 3 &&
      r.p.some(
        ([x, z]) => (x > 85 && x < 206 && z > 479 && z < 681) || (x > 497 && x < 628 && z > 161 && z < 328),
      ),
  )
  const lots = world.city.surfaces.filter((s) => s.id === 28292251 || s.id === 28292286 || s.id === 165925011)
  const reserve = [
    [526.39, 176.31, 0.1571],
    [539.71, 257.431, 0.753],
    [114.6, 563, 1.647],
    [103.5, 605.79, 1.9983],
  ]
  const distance = (x: number, z: number, a: number, b: number, u: number, v: number) => {
    const dx = u - a,
      dz = v - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
    return (a + t * dx - x) ** 2 + (b + t * dz - z) ** 2
  }
  return (x: number, z: number, a: number, colour?: number, kind?: number, pickup = false) => {
    const yaw = a + (rng() - 0.5) * 0.033
    const c = cos(yaw),
      s = sin(yaw)
    const vehicleKind = kind ?? Math.floor(rng() * 4)
    const paint = colour ?? paints[Math.floor(rng() * paints.length)]
    const length = vehicleKind === 3 ? 2.257 : vehicleKind === 1 ? 2.05 : 2.19
    const corner = (u: number, v: number): Point => [x + u * c + v * s, z - u * s + v * c]
    if (world.blocked(x, z, 0, 1.016)) return
    if (!pickup && !lots.some((l) => inRing(x, z, l.p) && !l.holes?.some((h) => inRing(x, z, h)))) return
    for (const u of [-0.83, 0, 0.83])
      for (const v of [length - 0.16, 0, -length + 0.16]) {
        const [px, pz] = corner(u, v)
        if (world.blocked(px, pz, 0, 0.223) || world.onRoad(px, pz, 0.127)) return
        if (reserve.some(([a, b, y]) => distance(px, pz, a, b, a + sin(y) * 10, b + cos(y) * 10) < 1.14))
          return
        for (const r of paths)
          for (let j = 1; j < r.p.length; j++) {
            if (distance(px, pz, ...r.p[j - 1], ...r.p[j]) < (r.width * 0.5 + 0.19) ** 2) return
          }
      }
    const g = section(x, z, 'parking')
    vehicle(g, x, z, yaw, paint, vehicleKind)
    world.obstacle({
      p: [corner(-0.94, -length), corner(0.94, -length), corner(0.94, length), corner(-0.94, length)],
      height: vehicleKind === 2 ? 1.79 : 1.611,
    })
  }
}
type Bay = ReturnType<typeof slots>

function carts(g: Batch, world: World, x: number, z: number) {
  const f = facade(g, x, z, -0.007)
  const { box, p } = f
  for (let j = 0; j < 9; j++) {
    const u = j * 0.33 - 1.61
    for (const s of [-1, 1]) {
      g.rod(p(u, 0.16, s * 0.269), p(u - 0.27, 0.987, s * 0.269), 0.021, silver, 4, 0.021, false)
      g.rod(p(u - 0.14, 0.878, s * 0.269), p(u + 0.66, 0.78, s * 0.269), 0.017, silver, 4, 0.017, false)
      g.quad(
        p(u - 0.086, 0.469, s * 0.269),
        p(u + 0.56, 0.469, s * 0.269),
        p(u + 0.66, 0.777, s * 0.269),
        p(u - 0.134, 0.863, s * 0.269),
        0xa6a8a5,
        types.fence,
        0.79,
        0.43,
      )
      box(u, 0.15, s * 0.268, 0.124, 0.25, 0.073, ink)
    }
    box(u - 0.258, 0.987, 0, 0.059, 0.058, 0.612, 0x1b6188)
    box(u + 0.16, 0.45, 0, 0.714, 0.05, 0.53, 0x8a8e8e)
  }
  for (const s of [-1, 1]) {
    g.cylinder(x + s * 2.09, 0.031, z, 0.11, 0.988, yellow, 7)
    g.cylinder(x + s * 2.09, 0.832, z, 0.115, 0.103, ink, 7)
  }
  world.block(x, z, 4.39, 0.72, 0.984)
}

function walmart(g: Batch, world: World, bay: Bay) {
  // The photographed cars queue parallel to the diagonal approach, between
  // the dark asphalt lane and the two lighter paved pedestrian margins.
  const a = Math.atan2(20.7, 21.3)
  const f = facade(g, 553.8, 271.3, a)
  const road: Point[] = [
    [546.81, 260.13],
    [548.1, 263.6],
    [549.6, 266.5],
    [553.8, 271.3],
    [574.5, 292.6],
    [580.1, 297.5],
    [586.5, 300.5],
    [593.6, 301.3],
    [604.3, 301.5],
  ]
  g.path(road, 11.53, 0.043, 0x585b61, types.road)
  g.path(road, 0.114, 0.057, 0xe0ba52, types.lines)
  for (const s of [-1, 1]) {
    for (const t of [1.42, 7.43, 13.44, 19.48, 25.52]) {
      if ((s === 1 && t > 15) || (s === -1 && t > 24)) continue
      const first = t < 2,
        second = t < 8
      const c =
        s === 1
          ? first
            ? 0xeaece9
            : second
              ? 0x63666c
              : 0x1c2736
          : first
            ? 0x202937
            : second
              ? 0x394957
              : 0x323942
      bay(...plan(f, s * 4.57, t), a + (s === 1 ? 0 : pi), c, first ? 2 : second ? 3 : 0, true)
    }
    strip(g, f, s * 5.77, 13.25, 0.17, 34.7, a, 0.067, curb)
    strip(g, f, s * 5.76, -3.59, 0.162, 4.39, a, 0.077, yellow)
  }
  bay(579.36, 302.36, -1.16, 0x272c32, 2, true)
  bay(592.42, 305.89, -1.51, 0xebe9e7, 3, true)
  // Raised, scored concrete table linking the lower mall door to P1.
  const bridge = facade(g, 549.6, 266.5, a)
  for (let i = 0; i < 6; i++)
    bridge.box((i - 2.5) * 1.873, 0.092, 0, 1.856, 0.074, 3.65, 0xa6a59f, types.concrete)
  for (const s of [-1, 1]) {
    strip(g, bridge, 0, s * 1.894, 11.16, 0.15, a, 0.113, chalk)
    strip(g, bridge, s * 1.86, s * 2.937, 3.504, 0.306, a, 0.061, chalk)
  }
  octagon(g, world, 545.12, 270.09, a + pi)
  octagon(g, world, 599.78, 306.89, 1.52)
  noParking(g, world, ...plan(f, -6.076, 1.26), a + pi)
  noParking(g, world, ...plan(f, 6.076, 21.02), a)
  for (const [x, z] of [
    [542.72, 264.55],
    [557.62, 284.78],
  ]) {
    g.cylinder(x, 0.048, z, 0.29, 1.08, 0x27292c, 10, 0.504)
    g.cylinder(x, 1.12, z, 0.485, 0.026, 0x161919, 10)
    world.block(x, z, 0.73, 0.73, 1.15)
  }
  carts(g, world, 582.7, 307.85)
}

function bridgeLot(g: Batch, world: World, bay: Bay) {
  // OSM lot 165925011. The two narrow rows of stalls are perpendicular to
  // the service aisle facing the glass bridge. The short approach stays open.
  const f = facade(g, 526.44, 182.2, -0.005)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 21; j++) {
      if ((j === 8 && s === 1) || (j === 14 && s === -1)) continue
      const v = 3.6 + j * 2.84 + (j >= 10 ? 0.205 : 0)
      const angle = s * pi * 0.5 * ((j + 2) % 5 === 0 ? -1 : 1)
      bay(...plan(f, s * 5.37, v), angle, j === 0 && s < 0 ? red : undefined)
    }
    for (let j = -1; j <= 20; j++) {
      const v = 3.6 + (j + 0.5) * 2.84 + (j >= 10 ? 0.205 : 0)
      strip(g, f, s * 5.37, v, 4.97, 0.105, -0.005, 0.011, 0xe3be6b)
    }
    strip(g, f, s * 5.36, 32.05, 4.97, 59.84, -0.005, -0.011, 0x76797a, types.road)
  }
  for (const [x, z] of [
    [514.15, 184.55],
    [533.47, 183.36],
  ]) {
    g.ground(x, z, 4.26, 1.38, 0.041, curb, types.concrete)
    g.box(x, 0.102, z, 4.32, 0.114, 1.41, curb)
  }
  octagon(g, world, 522.94, 183.52, pi)
  for (const x of [511.52, 535.19]) {
    const f = facade(g, x, 223.68, 0)
    g.cylinder(x, 0.02, 223.68, 0.047, 3.18, ash, 6)
    f.box(0, 2.83, 0, 0.97, 1.34, 0.116, 0xedeae1)
    for (const s of [-1, 1])
      g.rod(f.p(-0.364, 2.694 + s * 0.406, -0.081), f.p(0.364, 2.694 - s * 0.406, -0.081), 0.049, ink, 5)
    f.box(0, 3.277, -0.07, 0.946, 0.186, 0.056, 0x396965)
    world.block(x, 223.68, 0.15, 0.15, 3.48)
  }
}

function foodDistrict(g: Batch, world: World, bay: Bay) {
  // Rows south of Square One Drive follow the east-west aisles off the
  // ring road. On the north side they turn with the angled end of the lot.
  const north: Point[] = [
    [98.1, 603.6],
    [117, 605.2],
    [135.3, 606],
    [151, 606.9],
    [171.4, 607.3],
  ]
  const aisle = (x: number, z: number, u: number, v: number, sides: number[], narrow = false) => {
    const d = Math.hypot(u - x, v - z),
      a = Math.atan2(z - v, u - x)
    const f = facade(g, x, z, a)
    for (const s of sides) {
      for (let j = 3.6, k = 0; j < d - 3; j += 2.84, k++) {
        if (!narrow && (k * 31 + Math.round(x) + s) % 9 === 3) continue
        const [px, pz] = plan(f, j, s * 6.11)
        bay(px, pz, a + ((k + s * 3) % 4 === 0 ? pi : 0))
      }
    }
  }
  for (let i = 1; i < north.length; i++) aisle(...north[i - 1], ...north[i], [-1], true)
  for (const [x, z, k] of [
    [117.08, 598.96, 2],
    [135.05, 599.83, 0],
    [151.06, 600.77, 3],
    [154.53, 600.85, 1],
  ])
    bay(x, z, -0.042, undefined, k)
  aisle(168.2, 558, 99.5, 556.8, [-1, 1])
  aisle(168.2, 540.9, 99.8, 539.8, [-1, 1])
  aisle(168.3, 523, 100.1, 522.3, [-1])
  // The perpendicular end row faces the actual stores, and leaves the
  // pedestrian connection onto the ring road at z=522.6 unobstructed.
  for (let j = 0; j < 10; j++) bay(174.31, 527.78 + 2.84 * j, pi / 2)
  for (const [x, z, u, v] of [
    [101.2, 563.7, 129, 565.8],
    [129, 565.8, 168.7, 567.2],
    [104.1, 595.8, 171.7, 599.16],
  ]) {
    const w = Math.hypot(x - u, z - v)
    g.box((x + u) / 2, 0.091, (z + v) / 2, w, 0.177, 0.195, curb, Math.atan2(z - v, u - x))
  }
  octagon(g, world, 179.84, 576.12, pi * 0.51)
  octagon(g, world, 196.73, 576.75, pi)
}

// Call after the main parking and precinct passes so the sparse cars and
// surveyed lamp posts already occupy their footprints in the world grid.
export function mallForecourt(world: World, section: Section) {
  const bay = slots(world, section)
  walmart(section(564, 282, 'parking'), world, bay)
  bridgeLot(section(526, 221, 'parking'), world, bay)
  foodDistrict(section(141, 559, 'parking'), world, bay)
}
