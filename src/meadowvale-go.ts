// Meadowvale station and Lake Aquitaine. Footprints, the park exercise
// circuit and sports pitches use the municipal OSM extract. The tank
// profile and roof levels are estimated from NRCan's 1 m surface returns.
import { facade, silver, chalk, mechanical } from './architecture.ts'
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { swing, windowWall, lettering, warm } from './mall-glass.ts'
import { tree, bench, lamp, flag } from './props.ts'
import { bus } from './terminal.ts'
import { type Point, type World, random } from './world.ts'

export const meadowvaleGoBuildings = new Set([
  143035087, 470872963, 470872964, 470872965, 470872966, 470872967, 470872968, 470872969, 470872970,
  1021299068,
])
export const meadowvaleCentreBuildings = new Set([32936746])
export const aquitaineBuildings = new Set([57875062])
type Site = { g: Batch; world: World; glass?: Batch }
type Face = ReturnType<typeof facade>
const both = [-1, 1],
  pi = Math.PI,
  turn = pi / 2,
  a = -0.34558
const steel = 0x636b6a,
  aluminium = 0xbac6c5,
  green = 0x167448,
  ivory = 0xf4eee1,
  grey = 0xb9b8b3,
  dark = 0x263035,
  bronze = 0x403f3a,
  roof = 0x474c51,
  brick = 0x9d503c,
  limestone = 0xd4c8b4

function level({ g, glass }: Site, x: number, z: number, build: () => void) {
  const i = g.positions.length,
    j = glass?.positions.length ?? 0
  build()
  g.foundation(i, x, z)
  glass?.foundation(j, x, z)
}
function face(g: Batch, f: Face, x: number, z: number, yaw: number) {
  const [u, , v] = f.p(x, 0, z)
  return facade(g, u, v, yaw)
}
function block(
  site: Site,
  f: Face,
  u: number,
  v: number,
  w: number,
  d: number,
  height: number,
  minHeight = 0,
) {
  const p: Point[] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([s, t]) => {
    const [x, , z] = f.p(u + (s * w) / 2, 0, v + (t * d) / 2)
    return [x, z]
  })
  site.world.obstacle({ p, height, minHeight })
}

function emblem(g: Batch, f: Face, u: number, y: number, v: number, h: number) {
  for (const s of both) {
    g.rod(f.p(u + s * h * 0.51, y, v), f.p(u + s * h * 0.51, y, v - 0.067), h * 0.515, ivory, 20)
    g.rod(f.p(u + s * h * 0.51, y, v - 0.068), f.p(u + s * h * 0.51, y, v - 0.09), h * 0.475, green, 20)
  }
  f.box(u - h * 0.26, y, v - 0.094, h * 0.433, h * 0.966, 0.027, green)
  f.box(u + h * 0.251, y, v - 0.113, h * 1.506, h * 0.054, 0.036, chalk)
  f.box(u - h * 0.514, y, v - 0.113, h * 0.04, h, 0.031, chalk)
}

// Standing seam roofs. Hips to the four outside edges and a small raised
// cap over the ticket hall. Reference Commons 25914595 and 78754105.
function metalRoof(g: Batch, f: Face, w: number, d: number, y: number, h: number, frieze = 0.34) {
  const { p, box } = f,
    r = (d - w) / 2
  box(0, y - frieze / 2, 0, w, frieze, d, 0x393c3e, types.panel)
  for (const s of both) {
    const edge = (s * w) / 2
    g.quad(p(edge, y, -d / 2), p(edge, y, d / 2), p(0, y + h, r), p(0, y + h, -r), roof, types.roofing)
    g.tri(p(-w / 2, y, (s * d) / 2), p(w / 2, y, (s * d) / 2), p(0, y + h, s * r), roof, types.roofing)
    g.rod(p(0, y + h, s * r), p(edge, y, (s * d) / 2), 0.047, dark, 5)
    g.rod(p(0, y + h, s * r), p(-edge, y, (s * d) / 2), 0.047, dark, 5)
    for (let i = -d / 2 + 0.51; i < d / 2 - 0.19; i += 0.693) {
      const q = Math.min(1, (d - 2 * Math.abs(i)) / w)
      g.quad(
        p(edge, y + 0.023, i),
        p(edge, y + 0.023, i + 0.041),
        p(edge * (1 - q), y + h * q + 0.023, i + 0.041),
        p(edge * (1 - q), y + h * q + 0.023, i),
        dark,
      )
    }
    for (let i = -w / 2 + 0.52; i < w / 2 - 0.19; i += 0.692) {
      const q = 1 - (2 * Math.abs(i)) / w
      g.quad(
        p(i, y + 0.029, (d / 2) * s),
        p(i + 0.045, y + 0.029, (d / 2) * s),
        p(i + 0.045, y + q * h + 0.029, (s * (d - q * w)) / 2),
        p(i, y + q * h + 0.029, (s * (d - q * w)) / 2),
        dark,
      )
    }
    for (let j = 0; j < 2; j++)
      box(
        edge * (0.896 - 0.051 * j),
        y + h * (0.104 + 0.051 * j) + 0.041,
        0,
        0.051,
        0.051,
        d - 0.167 * w,
        steel,
      )
  }
  if (r > 0) box(0, y + h, 0, 0.166, 0.09, 2 * r + 0.039, steel)
}

function station(site: Site) {
  const { g, glass } = site,
    x = -5113.26,
    z = 7517.71,
    yaw = turn - 0.38
  const f = facade(g, x, z, yaw),
    { p, box } = f
  level(site, x, z, () => {
    block(site, f, 0, 0, 15.33, 15.691, 6.912)
    box(0, 1.469, 0.467, 15.54, 3.359, 14.61, brick, types.brick)
    for (const u of [-7.21, -1.98, 2.93, 6.68]) {
      box(u, 1.568, -7.11, 0.471, 3.227, 1.83, brick, types.brick)
      box(u, 0.217, -7.14, 0.513, 0.317, 1.866, grey)
    }
    box(0.281, 0.579, -7.312, 4.524, 1.221, 0.998, brick, types.brick)
    box(0.342, 2.036, -6.989, 4.436, 1.862, 0.321, 0x335162, types.mirror)
    windowWall(g, glass, f, 0.351, 1.108, 2.927, -7.793, 4.437, 5, bronze, 0x6a9598)
    for (const u of [-4.27, 5.116]) {
      box(u, 1.56, -6.927, 3.16, 3.068, 0.253, 0x253739, types.mirror)
      swing(g, glass, f, u, -7.707, 3, 1.023, 2.483)
      box(u, 2.786, -7.615, 3.24, 0.384, 0.244, 0x1f353a, types.mirror)
    }
    const side = face(g, f, 7.813, 0, yaw - turn)
    side.box(0, 2.271, 0, 12.7, 1.586, 0.133, 0x365457, types.mirror)
    windowWall(g, glass, side, 0, 1.47, 3.048, -0.084, 12.71, 10, bronze)
    metalRoof(g, f, 17.57, 17.64, 3.935, 2.711, 1.102)
    metalRoof(g, f, 3.009, 3.024, 6.29, 0.657, 0.161)
    box(0.261, 3.204, -8.865, 5.01, 0.719, 0.189, dark)
    emblem(g, f, -1.467, 3.207, -9.021, 0.46)
    f.sign(234, 0.784, 3.207, -9.102, 3.59, 0.53)
    box(-6.523, 0.925, -7.691, 0.908, 1.836, 0.627, 0xb8bfba)
    box(-6.523, 1.32, -8.018, 0.739, 0.573, 0.063, 0x24393e)
    box(-6.523, 1.738, -8.068, 0.782, 0.158, 0.067, green)
    for (let j = 0; j < 3; j++) box(-6.719 + j * 0.196, 0.819, -8.034, 0.083, 0.21, 0.043, 0x263237)
    for (const h of [0.664, 0.542, 0.426]) box(0.479, h, -8.419, 2.593, 0.084, 0.48, silver)
    box(0.479, 0.871, -8.257, 2.589, 0.474, 0.089, steel)
    for (const u of [-0.659, 0.106, 0.891, 1.629]) box(u, 0.497, -8.281, 0.066, 0.709, 0.526, dark)
    const [a, , b] = p(-7.562, 0, -4.503)
    g.cylinder(a, 0, b, 0.091, 2.697, steel)
  })
  g.ground(-5124.332, 7513.52, 27.378, 15.02, 0.073, 0xcfc9ba, types.concrete, yaw)
  for (let i = -2; i < 3; i++) f.box(i * 3.811, 0.082, -12.325, 0.033, 0.012, 11.03, 0x848789)
  const stop = facade(g, -5136.782, 7515.034, yaw)
  stop.box(0, 1.721, 0, 0.103, 3.442, 0.104, steel)
  stop.sign(235, 0, 3.077, -0.098, 1.029, 0.336)
  stop.box(0, 1.427, 0, 0.427, 0.631, 0.13, 0xecece7)
  level(site, -5147, 7528.89, () => bus(g, site.world, -5147, 7528.89, -0.683, 91))
  for (const [x, z] of [
    [-5123.2, 7518.9],
    [-5103.7, 7496.4],
    [-5083.4, 7442.1],
  ]) {
    g.box(x, 0.561, z, 0.175, 1.134, 0.15, steel, a)
    g.box(x, 1.227, z, 0.284, 0.393, 0.245, green, a)
    g.box(x, 1.285, z - 0.12, 0.183, 0.146, 0.042, 0xc6ecd7, a)
  }
}

function rails({ g }: Site) {
  for (const [start, end] of [
    [7294, 7903],
    [7307, 7904.5],
  ]) {
    const x = (z: number) => -5000 - (z - start) * 0.35973
    for (let z = start; z < end; z += 4) {
      const t = Math.min(z + 4, end)
      const strip = (u: number, y: number, v: number, h: number, c: number, k = 0) =>
        g.quad([x(z) + u, y, z], [x(t) + u, y, t], [x(t) + v, h, t], [x(z) + v, h, z], c, k)
      strip(-1.43, 0.224, 1.43, 0.224, 0x6b675e, types.road)
      for (const s of both) {
        const r = s * 0.761
        strip(1.43 * s, 0.224, 1.924 * s, 0.041, 0x5c574f)
        strip(r - 0.101, 0.245, r + 0.101, 0.245, 0x493c2c)
        strip(r - 0.053, 0.293, r + 0.053, 0.293, 0xc3bcb0)
      }
    }
    for (let z = start + 0.25; z < end; z += 0.671) g.ground(x(z), z, 2.812, 0.236, 0.238, 0x4d433b, 0, a)
  }
  const x = (z: number) => -5000 - (z - 7307) * 0.35973 + 1.766
  for (let z = 7354; z < 7640; z += 4) {
    const t = Math.min(z + 4, 7640)
    const strip = (u: number, y: number, v: number, h: number, c: number, k = 0) =>
      g.quad([x(z) + u, y, z], [x(t) + u, y, t], [x(t) + v, h, t], [x(z) + v, h, z], c, k)
    strip(0, 0.381, 7.043, 0.381, 0xbdb9ac, types.concrete)
    strip(0, 0.06, 0, 0.38, 0x9f9b90)
    strip(0, 0.398, 0.367, 0.398, 0xf6c541, types.paving)
  }
}

function coveredPlatform(site: Site) {
  const { g, glass } = site
  for (const [x, z, len, closed, lift] of [
    [-5028.9, 7403, 29.068, 0, 0],
    [-5040.6, 7435.8, 36.636, 1, 0],
    [-5055, 7475.4, 46.3, 1, 0],
    [-5065.7, 7506.2, 15.021, 1, 1],
    [-5070.5, 7519, 12.261, 1, 0],
    [-5077, 7537.2, 24.314, 0, 0],
    [-5082.9, 7553.7, 10.249, 1, 0],
  ]) {
    const f = facade(g, x, z, a),
      { box, p } = f
    const n = Math.max(2, Math.round(len / 5.35))
    for (const s of both) {
      const wall = face(g, f, s * 1.91, 0, a - turn * s)
      if (closed) {
        windowWall(g, glass, wall, 0, 0.903, 3.272, 0, len - 0.442, Math.ceil(len / 2.641), bronze, 0x76a0a1)
        wall.box(0, 0.628, 0, len - 0.423, 0.518, 0.235, grey, types.concrete)
        const end = face(g, f, 0, s * (len / 2 - 0.206), a + (s > 0 ? pi : 0))
        windowWall(g, glass, end, 0, 0.458, 3.266, 0, 3.95, 4, dark)
        end.box(0, 1.215, 0, 3.763, 0.067, 0.138, 0x9a7754)
      }
      for (let i = 0; i < n; i++) {
        const v = len * ((i + 0.5) / n - 0.5)
        const [u, , w] = p(s * 1.793, 0, v)
        box(s * 1.793, 1.846, v, 0.177, 3.128, 0.171, dark)
        g.cylinder(u, 0.368, w, 0.266, 0.627, grey, 7)
        box(0, 3.152, v, 4.26, 0.118, 0.157, bronze)
        if (i % 2 === 0) box(0.499 * s, 3.041, v, 0.236, 0.047, 1.294, warm, types.glow)
      }
      if (s < 0 && len > 14) {
        wall.sign(233, 0, 2.954, -0.201, 1.864, 0.378)
        emblem(g, wall, 0, 3.209, -0.238, 0.169)
      }
    }
    metalRoof(g, f, 5.749, len + 0.26, 3.636, 1.217)
    block(site, f, 0, 0, 5.724, len, 4.79, 3.089)
    if (closed) {
      for (const v of [-len / 4, len / 4]) {
        box(0, 0.899, v, 0.892, 0.103, len * 0.338, 0x7e6653)
        box(0, 1.112, v, 0.095, 0.485, len * 0.338, silver)
        for (const s of both) box(0, 0.635, v + len * 0.127 * s, 0.667, 0.506, 0.16, steel)
      }
      block(site, f, 0, 0, 3.771, len - 0.476, 3.212)
    }
    if (lift) {
      box(0, 3.033, 1.037, 3.491, 5.56, 3.804, 0x8f9384, types.panel)
      for (const s of both) box(1.762 * s, 1.653, 1.037, 0.083, 2.578, 1.831, 0x4d5d5e, types.mirror)
      metalRoof(g, face(g, f, 0, 1.037, a), 3.93, 4.03, 5.94, 1.161)
      block(site, f, 0, 1.03, 3.6, 3.92, 7.09)
    }
  }
  // West-side stair pavilions and the original street-level tunnel entrance.
  for (const [x, z, w, d] of [
    [-5091.6, 7467.4, 6.274, 12.819],
    [-5079.37, 7436.63, 5.922, 16.729],
    [-5101.7, 7493.6, 4.721, 7.019],
  ]) {
    const f = facade(g, x, z, a)
    level(site, x, z, () => {
      f.box(0, 0.4, 0, w, 0.822, d, grey, types.concrete)
      for (const s of both)
        windowWall(
          g,
          glass,
          face(g, f, s * w * 0.5, 0, a - s * turn),
          0,
          0.77,
          3.358,
          0,
          d,
          Math.ceil(d / 2),
          dark,
        )
      f.box(0, 1.649, 1.074, w * 0.627, 3.317, 1.819, 0x414e50)
      swing(g, glass, f, 0, -d * 0.5, 2, 1.074, 2.677)
      f.sign(233, 0, 3.041, -d * 0.5 - 0.059, 2.313, 0.396)
      metalRoof(g, f, w + 0.903, d + 0.964, 3.728, 1.372)
      block(site, f, 0, 0, w, d, 5.111)
    })
  }
  for (let z = 7361; z < 7641; z += 18) {
    if (z >= 7388 && z <= 7562) continue
    const x = -5000 - (z - 7307) * 0.35973 + 7.01
    g.cylinder(x, 0.352, z, 0.227, 0.623, grey, 6)
    g.box(x, 3.513, z, 0.135, 6.019, 0.13, steel, a)
    g.box(x, 6.563, z, 1.623, 0.162, 0.31, dark, a)
    facade(g, x, z, a + turn).sign(233, 0, 2.722, -0.115, 1.831, 0.347)
  }
}

function waterTower(site: Site) {
  const { g, world } = site,
    x = -5138.2,
    z = 7576.81
  // The steel spheroid is a few metres wider than the DSM's smoothed
  // footprint. Use the outer radius and neck from Commons 16016009.
  const profile = [
    [0, 1.863],
    [36.368, 1.863],
    [37.513, 1.951],
    [38.14, 2.213],
    [38.73, 2.841],
    [42.49, 7.968],
    [43.31, 8.761],
    [44.36, 9.312],
    [45.97, 9.786],
    [47.499, 9.818],
    [48.773, 9.622],
    [49.973, 9.107],
    [51.076, 8.316],
    [51.922, 7.216],
    [52.61, 5.957],
    [53.139, 4.436],
    [53.564, 2.513],
    [53.747, 0.184],
  ]
  level(site, x, z, () => {
    const point = (i: number, j: number): V => [
      x + profile[i][1] * cos((j * tau) / 48),
      profile[i][0],
      z + profile[i][1] * sin((j * tau) / 48),
    ]
    for (let i = 0; i < profile.length - 1; i++)
      for (let j = 0; j < 48; j++) {
        g.quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), 0xe1e2df, types.plaster)
      }
    for (const h of [35.26, 36.67]) g.cylinder(x, h, z, 1.997, 0.078, silver, 28)
    g.cylinder(x, 53.398, z, 1.681, 1.113, silver, 14)
    for (const s of both) {
      g.rod([x + s * 1.709, 36.389, z], [x + s * 2.328, 36.389, z], 0.623, silver, 12)
      g.cylinder(x + s * 1.136, 54.057, z, 0.041, 1.771 + 0.731 * s, steel, 6)
    }
    g.cylinder(x, 54.36, z, 0.074, 0.774, steel, 5)
    g.ball(x, 55.218, z, 0.154, 0.194, 0.154, 0xf25237, 6, 4, types.glow)
  })
  world.block(x, z, 3.73, 3.73, 55.452)
  world.obstacle({
    p: Array.from({ length: 18 }, (_, j): Point => [
      x + 9.684 * cos((j * tau) / 18),
      z + 9.684 * sin((j * tau) / 18),
    ]),
    height: 52.97,
    minHeight: 41.398,
  })
  for (let i = 0; i < 7; i++)
    tree(g, x - 9.61 + 2.913 * i, z - 6.591, 4.631 + 1.34 * sin(i * 2.46), 71 + i, false, false)
}

export function meadowvaleGo(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  rails(site)
  coveredPlatform(site)
  station(site)
  waterTower(site)
}

// The front block spans from the end of the library to the aquatics wing.
// The 2016 recreation complex falls by a full storey toward the
// lake. Use separate datums for the fieldhouse and the lower change rooms.
const mainAxis = 2.199
function westWing(site: Site) {
  const { g, glass } = site,
    f = facade(g, -6254.1, 6737.15, mainAxis),
    { p, box } = f
  const cream = 0xf4efdf,
    black = 0x2a302e,
    brown = 0xaf7951
  level(site, -6254.1, 6737.15, () => {
    // Upper gym, recessed fitness studio and library reading room.
    box(0, 4.769, 14.848, 97.749, 9.893, 19.462, limestone, types.plaster)
    box(-41.126, 4.813, 2.131, 15.49, 9.821, 4.269, cream, types.plaster)
    box(43.525, 4.777, 2.156, 10.653, 9.904, 4.333, cream, types.plaster)
    block(site, f, 0, 11.717, 97.764, 23.413, 10.081)
    box(-11.318, 4.767, 28.914, 92.748, 9.93, 13.421, 0xd9cfba, types.plaster)
    box(12.112, 4.772, 39.664, 45.842, 9.958, 9.066, 0xdbceb4, types.plaster)
    block(site, f, -11.314, 28.913, 92.745, 13.419, 10.104)
    block(site, f, 12.112, 39.667, 45.842, 9.067, 10.094)
    box(-1.628, 4.786, 52.193, 18.338, 9.91, 16.811, 0xa8977e, types.plaster)
    block(site, f, -1.628, 52.193, 18.342, 16.807, 10.127)
    for (const [u, v, w, d] of [
      [0, 10.017, 97.823, 29.557],
      [-11.331, 29.804, 92.891, 11.941],
      [12.112, 39.887, 45.863, 8.733],
      [-1.63, 52.446, 18.393, 16.389],
    ]) {
      box(u, 9.851, v, w, 0.281, d, 0xd0d1c9, types.roofing)
      for (const s of both) box(u + s * (w * 0.5 - 0.138), 9.986, v, 0.272, 0.284, d, silver)
    }
    box(0, 9.498, -4.68, 97.833, 0.739, 0.386, cream)
    box(0, 9.927, -4.751, 97.937, 0.145, 0.334, silver)
    box(0, 9.207, -2.313, 97.819, 0.162, 4.988, 0xe4decf)
    for (let i = -19; i <= 19; i++) box(i * 2.47, 9.12, -2.253, 0.033, 0.028, 4.693, steel)
    block(site, f, 0, -2.394, 97.839, 4.799, 10.016, 9.097)
    // The interior is visible through two ranks of the tinted glass and
    // between the coloured shade blades (Commons file 121013268).
    box(2.29, 4.804, 4.057, 71.972, 9.627, 0.186, 0x4e6360, types.mirror)
    box(2.29, 4.956, 2.072, 72.158, 0.373, 4.145, 0xbcb3a1)
    box(2.29, 7.884, 0.158, 72.09, 2.549, 0.164, black, types.mirror)
    for (let i = 0; i < 12; i++) {
      const u = -30.45 + i * 5.923
      for (const s of both) {
        box(u + s * 1.39, 4.687, 2.309, 0.244, 0.276, 4.516, brown, types.panel)
        box(u + s * 1.39, 8.624, 2.223, 0.287, 0.414, 4.371, brown, types.panel)
        box(u + s * 1.001, 4.558, 1.411, 1.291, 0.074, 0.413, warm, types.glow)
        box(u + s * 1.071, 8.379, 1.439, 1.342, 0.079, 0.416, warm, types.glow)
      }
      box(u, 4.432, 2.941, 0.31, 8.899, 0.36, brown, types.panel)
      box(u, 1.021, 2.729, 4.254, 1.011, 0.586, 0x85654e)
      box(u, 1.569, 2.74, 4.343, 0.142, 0.619, cream)
      box(u, 6.033, 1.399, 5.887, 0.099, 0.073, silver)
    }
    windowWall(g, glass, f, 2.392, 0.117, 9.1, -0.019, 71.522, 47, black, 0x659798)
    for (const h of [2.741, 4.613, 5.174, 6.628]) box(2.392, h, -0.049, 71.572, 0.101, 0.176, black)
    for (const u of [-8.758, 16.243]) {
      swing(g, glass, f, u, -0.298, 4, 1.189, 2.448)
      box(u, 2.821, -1.341, 6.741, 0.263, 2.867, 0x535b55, types.panel)
      box(u, 2.681, -1.43, 6.517, 0.042, 2.616, 0xdbc49a)
    }
    // Uninterrupted colour gradient. Each blade has a deep, warmer rear
    // return with a pale leading edge and a black steel hanger above.
    const palette = [0x087bb4, 0x1597c6, 0x37a8c2, 0x34adbb, 0x45b4ab, 0x86c386, 0xbacc5a, 0xe0d433, 0xf7d932]
    const mix = (t: number) => {
      const n = Math.floor(t),
        k = t - n
      return [16, 8, 0].reduce(
        (c, h) =>
          c + (Math.round(((palette[n] >> h) & 255) * (1 - k) + ((palette[n + 1] >> h) & 255) * k) << h),
        0,
      )
    }
    for (let i = 0; i < 81; i++) {
      const t = i / 81,
        u = -30.816 + i * 0.804,
        y = 3.684
      const blade = face(g, f, u, -4.151, mainAxis - 0.237)
      blade.box(0, (y + 9.056) / 2, 0, 0.115, 9.056 - y, 1.457, mix(Math.pow(t, 0.714) * 8))
      blade.box(0, (y + 9.063) / 2, -0.728, 0.107, 9.063 - y, 0.05, mix(Math.min(7.99, 0.311 + t * 8)))
      blade.box(0.054, y + 0.032, 0, 0.056, 0.067, 1.453, ivory)
      box(u, 9.126, -4.043, 0.101, 0.219, 0.191, steel)
    }
    for (let j = 0; j <= 10; j++) {
      const u = -31.373 + 6.63 * j
      const [x, , z] = p(u, 0, -3.444)
      g.cylinder(x, 0.194, z, 0.164, 8.955, cream, 10)
      box(u, 0.157, -3.444, 0.819, 0.394, 0.821, grey)
      for (const h of [4.552, 6.604, 8.782]) box(u, h, -3.913, 0.117, 0.086, 1.012, silver)
      block(site, f, u, -3.444, 0.711, 0.711, 9.184)
    }
    lettering(g, f, 237, -38.065, 3.984, -0.102, 5.714, 2.612)
    for (let i = 0; i < 3; i++) box(-45.287 + 5.143 * i, 4.546, -0.019, 0.024, 9.097, 0.011, 0xc7bfb0)
    // Horizontal clerestory strips on the north and south returns.
    for (const s of both) {
      const w = face(g, f, s * 48.934, 12.041, mainAxis - s * turn)
      w.box(0, 6.264, 0, 19.51, 4.717, 0.168, 0x465c5d, types.mirror)
      windowWall(g, glass, w, 0, 3.919, 8.585, -0.157, 19.567, 12, steel)
      w.box(0, 6.171, -0.197, 19.569, 0.122, 0.259, steel)
      for (let j = -2; j <= 2; j++)
        w.box(j * 3.777, 2.416, -0.106, 2.972, 1.342, 0.191, 0x466464, types.mirror)
    }
    const roofPlan = {
      p: [
        [-46, 3],
        [46, 3],
        [46, 21],
        [33, 21],
        [33, 33],
        [-46, 33],
      ].map(([u, v]): Point => {
        const [x, , z] = p(u, 0, v)
        return [x, z]
      }),
    }
    mechanical(g, roofPlan, 9.999, 32936746)
  })
  // White concrete entrance apron with specimen trees, seating and painted bicycle.
  const [x, , z] = p(-0.339, 0, -4.979)
  g.ground(x, z, 99.42, 11.53, 0.091, 0xd3cdc2, types.concrete, mainAxis)
  for (let i = -15; i <= 15; i++) box(i * 3.229, 0.103, -5.137, 0.028, 0.011, 10.224, 0x857e75)
  for (const u of [-28.659, -13.113, 4.214, 28.153]) {
    const [x, , z] = p(u, 0, -0.92)
    bench(g, x, z, mainAxis)
  }
  for (const u of [-24.814, -15.321, 7.313, 19.941, 33.387]) {
    const [x, , z] = p(u, 0, -10.367)
    tree(g, x, z, 4.716, Math.round(70 + u))
    box(u, 0.117, -10.367, 6.682, 0.071, 2.891, 0x6e6857)
    for (const s of both) {
      box(u + s * 2.203, 0.397, -10.377, 0.947, 0.557, 1.523, 0x9d9e99)
      box(u + s * 2.203, 0.704, -10.377, 1.064, 0.124, 1.643, grey)
    }
  }
  const rack = face(g, f, -37.597, -1.241, mainAxis)
  for (let j = 0; j < 19; j++) {
    const t = (i: number) => rack.p(-1.682 + i * 0.187, i % 2 ? 0.301 : 0.904, 0)
    g.rod(t(j), t(j + 1), 0.029, black, 5)
  }
  rack.box(0, 0.892, 0, 3.541, 0.064, 0.067, black)
  for (const s of both) g.rod(rack.p(s * 1.701, 0.097, 0), rack.p(s * 1.701, 0.899, 0), 0.052, black, 6)
  const bike = face(g, f, -38.275, -1.716, mainAxis + 0.12),
    blue = 0x07667d
  for (const s of both) {
    const spoke = (i: number) =>
      bike.p(s * 0.558 + 0.342 * cos((tau * i) / 18), 0.459 + 0.342 * sin((tau * i) / 18), 0)
    for (let j = 0; j < 18; j++) {
      g.rod(spoke(j), spoke(j + 1), 0.037, black, 5)
      if (j % 2 === 0) g.rod(bike.p(s * 0.558, 0.459, 0), spoke(j), 0.005, steel, 3)
    }
  }
  const frame: V[] = [
    bike.p(-0.558, 0.459, 0),
    bike.p(-0.319, 0.963, 0),
    bike.p(0.209, 0.859, 0),
    bike.p(0.558, 0.459, 0),
    bike.p(0.062, 0.436, 0),
    bike.p(-0.319, 0.963, 0),
  ]
  for (let i = 1; i < frame.length; i++) g.rod(frame[i - 1], frame[i], 0.033, blue, 5)
  g.rod(frame[4], frame[0], 0.028, blue, 5)
  g.rod(frame[4], frame[2], 0.046, blue, 5)
  bike.box(0.184, 1.011, 0, 0.339, 0.074, 0.124, black)
  bike.box(-0.352, 1.053, 0, 0.066, 0.056, 0.631, black)
}

// East face and lower-level entrance onto the lakeside trail.
function eastWing(site: Site) {
  const { g, glass } = site,
    f = facade(g, -6254.1, 6737.15, mainAxis)
  level(site, -6176.6, 6717.93, () => {
    const { box } = f
    box(-38.342, 2.526, 53.322, 57.146, 5.327, 37.641, 0xb1a288, types.plaster)
    block(site, f, -38.339, 55.246, 57.189, 41.05, 5.445)
    box(-38.327, 5.241, 55.239, 57.267, 0.284, 41.166, 0xc4c5bc, types.roofing)
    box(-61.4, 4.644, 55.205, 11.306, 9.588, 41.012, 0x9e8871, types.plaster)
    block(site, f, -61.402, 55.205, 11.307, 41.014, 9.641)
    box(-61.397, 9.353, 55.228, 11.428, 0.314, 41.225, 0xd3d1c9, types.roofing)
    box(18.01, 2.051, 52.456, 20.783, 4.462, 16.652, 0xbeb399, types.plaster)
    box(18.024, 4.362, 52.472, 20.918, 0.271, 16.743, grey, types.roofing)
    block(site, f, 18.01, 52.457, 20.781, 16.653, 4.517)
    const pool = face(g, f, -32.942, 75.656, mainAxis - pi)
    pool.box(0, 2.679, 3.449, 46.291, 4.717, 0.212, 0x33717e, types.mirror)
    pool.box(0, 0.518, 1.72, 46.319, 1.286, 3.499, limestone, types.plaster)
    windowWall(g, glass, pool, 0, 1.07, 5.069, 0, 46.294, 25, bronze, 0x72c8cf)
    for (let j = -5; j <= 5; j++) {
      pool.box(j * 4.276, 2.647, 1.743, 0.256, 4.928, 0.374, creamHouse)
      pool.box(j * 4.276, 4.76, 1.681, 0.374, 0.481, 3.566, 0xb47a4d)
      pool.box(j * 4.276, 4.452, 2.016, 0.294, 0.131, 1.564, warm, types.glow)
    }
    pool.box(0, 3.441, -0.033, 46.32, 0.115, 0.159, bronze)
    const gym = face(g, f, -61.38, 75.764, mainAxis - pi)
    gym.box(0, 6.295, 0, 9.97, 3.571, 0.166, 0x466576, types.mirror)
    windowWall(g, glass, gym, 0, 4.515, 8.079, -0.124, 9.971, 5, dark)
    swing(g, glass, gym, 0, -0.241, 4, 1.202, 2.771)
    gym.box(0, 3.521, -1.041, 10.942, 0.298, 2.213, steel, types.panel)
    gym.sign(67, 0, 4.046, -0.158, 8.736, 0.824)
    for (const s of both) gym.box(s * 4.621, 1.662, -1.853, 0.18, 3.383, 0.184, creamHouse)
    const side = face(g, f, -66.997, 54.941, mainAxis + turn)
    side.box(0, 6.051, 0, 38.027, 3.697, 0.188, 0x476565, types.mirror)
    windowWall(g, glass, side, 0, 4.211, 7.902, -0.156, 38.041, 17, dark)
    for (let j = -3; j <= 3; j++)
      side.box(j * 5.019, 2.162, -0.092, 3.917, 1.666, 0.143, 0x405364, types.mirror)
  })
}
const creamHouse = 0xe8e4d8

// Painted lines are strips on the same terrain triangulation as the court.
function rectangle(g: Batch, f: Face, u: number, v: number, width: number, depth: number) {
  const points: Point[] = []
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ]) {
    const [x, , z] = f.p(u + a * width * 0.5, 0, v + b * depth * 0.5)
    points.push([x, z])
  }
  g.path(points, 0.093, 0.13, 0xf1efe0, types.paint)
}
function circle(g: Batch, f: Face, u: number, v: number, r: number) {
  g.path(
    Array.from({ length: 33 }, (_, i): Point => {
      const [x, , z] = f.p(u + r * cos((i * tau) / 32), 0, v + r * sin((i * tau) / 32))
      return [x, z]
    }),
    0.104,
    0.133,
    0xf1efe0,
    types.paint,
  )
}
function basketball(site: Site) {
  const { g } = site,
    yaw = 0.644,
    f = facade(g, -6166.4, 6708.2, yaw),
    { p, box } = f
  g.ground(-6166.4, 6708.2, 13.53, 23.04, 0.108, 0x616366, types.road, yaw)
  rectangle(g, f, 0, 0, 12.587, 22.071)
  circle(g, f, 0, 0, 1.796)
  box(0, 0.132, 0, 12.568, 0.009, 0.097, ivory)
  for (const s of both) {
    rectangle(g, f, 0, s * 8.482, 4.423, 5.09)
    circle(g, f, 0, s * 5.942, 1.769)
    const [x, , z] = p(0, 0, s * 11.66)
    g.cylinder(x, 0, z, 0.094, 3.653, steel, 8)
    g.rod(p(0, 2.194, s * 11.66), p(0, 3.316, s * 10.081), 0.082, steel, 5)
    box(0, 3.413, s * 10.925, 0.114, 0.109, 1.567, steel)
    box(0, 3.498, s * 10.047, 1.871, 1.197, 0.117, 0xeff1eb)
    for (const k of both) box(0.311 * k, 3.326, s * 9.979, 0.058, 0.483, 0.033, dark)
    box(0, 3.543, s * 9.978, 0.661, 0.047, 0.034, dark)
    box(0, 3.109, s * 9.948, 0.43, 0.095, 0.179, 0xc84124)
    for (let i = 0; i < 12; i++) {
      const rim = (j: number, t = 0) =>
        p(
          (0.233 - 0.098 * t) * cos((j * tau) / 12),
          3.114 - 0.372 * t,
          s * 9.658 + (0.233 - 0.098 * t) * sin((j * tau) / 12),
        )
      g.rod(rim(i), rim(i + 1), 0.018, 0xd04c25, 5)
      g.rod(rim(i), rim(i + 1, 1), 0.009, ivory, 3)
    }
  }
  for (const [x, z] of [
    [-6158, 6673.5],
    [-6153.8, 6670.3],
    [-6149.4, 6666.9],
    [-6145.4, 6663.9],
    [-6182.8, 6694.6],
    [-6178.8, 6691.6],
    [-6175, 6688.8],
    [-6198.1, 6707.7],
    [-6195.9, 6706],
  ]) {
    bench(g, x, z, yaw)
  }
  for (const [x, z] of [
    [-6157.3, 6679.8],
    [-6158.6, 6677.9],
    [-6139.9, 6664.1],
    [-6138.3, 6666.4],
    [-6136.8, 6668.5],
  ]) {
    bench(g, x, z, yaw + turn)
  }
  for (const [x, z] of [
    [-6188.4, 6696.6],
    [-6149.97, 6675.41],
    [-6152.02, 6718.76],
  ])
    lamp(g, x, z, 5.27)
  flag(g, -6173.4, 6683.74, 8.87, 0.644)
}

export function meadowvaleCentre(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  westWing(site)
  eastWing(site)
  basketball(site)
}

// The narrow end of the apartment building opposite the south shore is
// conspicuous above the treeline. Its fifteen balcony slabs, pink brick,
// exposed concrete side piers and roof plant follow Commons 80805231.
function lakesideApartments(site: Site) {
  const { g, world } = site,
    yaw = 0.0816,
    x = -5928.18,
    z = 6857.277,
    f = facade(g, x, z, yaw)
  const pink = 0xca8666,
    stone = 0xcab99e,
    slab = 0xd3cab9,
    frame = 0x37393a
  level(site, x, z, () => {
    block(site, f, 0, 0, 22.21, 32.017, 41.782)
    block(site, f, -1.064, 0.472, 10.214, 13.106, 45.841)
    f.box(0, 20.438, 0, 19.927, 41.347, 28.36, pink, types.brick)
    f.box(0, 41.376, 0, 22.293, 0.541, 32.198, slab, types.roofing)
    f.box(-1.061, 43.479, 0.479, 10.197, 3.967, 13.109, pink, types.brick)
    f.box(-1.068, 45.483, 0.481, 10.47, 0.241, 13.381, slab, types.roofing)
    f.box(6.012, 42.161, -4.519, 3.371, 1.247, 3.472, grey, types.panel)
    for (const s of both) {
      const end = face(g, f, 0, 15.992 * s, yaw + (s > 0 ? pi : 0))
      end.box(0, 20.522, 1.764, 7.023, 41.222, 0.272, 0x446070, types.mirror)
      for (const j of both) {
        end.box(j * 6.858, 20.523, 0.865, 7.218, 41.223, 1.845, pink, types.brick)
        end.box(j * 10.622, 20.523, 0.975, 0.847, 41.218, 1.927, stone, types.concrete)
        end.box(j * 2.561, 20.481, 1.591, 0.222, 41.088, 0.175, frame)
      }
      const side = face(g, f, s * 11.117, 0, yaw - s * turn)
      side.box(0, 20.484, 0.107, 6.961, 41.244, 2.297, pink, types.brick)
      for (const q of both) {
        side.box(q * 10.198, 20.529, 1.299, 11.743, 41.214, 0.292, 0x456070, types.mirror)
        side.box(q * 4.309, 20.538, 0.746, 2.243, 41.219, 1.267, stone, types.concrete)
        for (const j of [7.452, 9.567, 11.618, 13.69])
          side.box(j * q, 20.532, 1.12, 0.161, 41.249, 0.172, frame)
      }
      for (let j = 0; j < 15; j++) {
        const h = 0.419 + j * 2.711
        end.box(0, h, 0.697, 6.712, 0.172, 2.137, slab)
        end.box(0, h + 1.145, -0.259, 6.643, 0.083, 0.079, frame)
        end.box(0, h + 0.6, -0.243, 6.522, 1.071, 0.048, frame, types.railing)
        end.box(0, h + 1.387, 1.567, 0.107, 2.674, 0.131, frame)
        if (j % 4 === 2) {
          end.box(1.361, h + 0.536, 0.69, 0.906, 0.078, 0.539, ivory)
          for (const t of both) end.box(1.361 + 0.342 * t, h + 0.27, 0.69, 0.051, 0.477, 0.413, ivory)
        }
        for (const q of both) {
          side.box(q * 10.299, h, 0.418, 11.711, 0.171, 1.869, slab)
          side.box(q * 10.297, h + 0.597, -0.421, 11.151, 1.093, 0.061, frame, types.railing)
          side.box(q * 10.299, h + 1.139, -0.441, 11.513, 0.093, 0.117, frame)
          end.box(q * 3.883, h + 2.229, -0.069, 0.233, 0.223, 0.059, 0x77533d)
        }
      }
    }
  })
}

function goal(site: Site, f: Face, s: number) {
  const { g } = site,
    { p } = f
  for (const q of both) {
    g.rod(p(1.786 * s, 0.082, 1.799 * q), p(1.786 * s, 1.844, 1.799 * q), 0.061, ivory, 5)
    g.rod(p(1.786 * s, 1.844, 1.799 * q), p(2.78 * s, 0.088, 1.799 * q), 0.036, ivory, 4)
  }
  g.rod(p(1.786 * s, 1.844, -1.817), p(1.786 * s, 1.844, 1.817), 0.057, ivory, 5)
  g.quad(
    p(1.786 * s, 1.833, -1.796),
    p(1.786 * s, 1.833, 1.796),
    p(2.783 * s, 0.083, 1.796),
    p(2.783 * s, 0.083, -1.796),
    ivory,
    types.fence,
    3.598,
    2.123,
  )
  block(site, f, 2.253 * s, 0, 1.018, 3.647, 1.919)
}
function miniSoccer(site: Site) {
  const { g } = site,
    yaw = 0.49
  for (const [x, z] of [
    [-5796.95, 6654.05],
    [-5808.23, 6632.91],
    [-5768.1, 6638.65],
    [-5779.34, 6617.46],
  ]) {
    const f = facade(g, x, z, yaw)
    g.ground(x, z, 32.472, 23.759, 0.098, 0x7f9a45, types.lawn, yaw)
    rectangle(g, f, 0, 0, 29.629, 21.361)
    circle(g, f, 0, 0, 3.353)
    f.box(0, 0.133, 0, 0.097, 0.009, 21.334, ivory)
    for (const s of both) {
      rectangle(g, f, 12.796 * s, 0, 4.017, 9.478)
      goal(site, face(g, f, 13.013 * s, 0, yaw), s)
    }
  }
  // Municipal playground just above the north sideline.
  const park = facade(g, -5772.22, 6683.112, yaw)
  g.polygon(
    {
      p: [
        [-5760.4, 6676.4],
        [-5765.8, 6694.8],
        [-5769.3, 6697.5],
        [-5775.3, 6697.5],
        [-5785, 6680.6],
        [-5783, 6675.7],
        [-5776.3, 6670],
        [-5763.8, 6670.6],
      ],
    },
    0.062,
    0xb9a080,
    types.paving,
  )
  for (const s of both) {
    const [x, , z] = park.p(s * 2.331, 0, 0)
    for (const u of both)
      for (const v of both) park.box(2.331 * s + 0.938 * u, 1.424, 0.941 * v, 0.112, 2.845, 0.113, 0x2a6983)
    park.box(2.331 * s, 1.267, 0, 2.035, 0.127, 2.036, 0x31718d)
    g.cylinder(x, 2.829, z, 1.668, 0.879, 0xb34c37, 4, 0.081)
    g.quad(
      park.p(2.31 * s - 0.432, 1.247, 0.879),
      park.p(2.31 * s + 0.432, 1.247, 0.879),
      park.p(2.31 * s + 0.432, 0.306, 3.739),
      park.p(2.31 * s - 0.432, 0.306, 3.739),
      0xe2aa31,
    )
    for (const i of both)
      g.rod(
        park.p(2.311 * s + 0.436 * i, 1.292, 0.879),
        park.p(2.311 * s + 0.436 * i, 0.371, 3.741),
        0.077,
        0xdf9d1b,
        5,
      )
  }
  park.box(0, 1.239, 0, 2.713, 0.165, 1.098, 0x31718d)
  for (const s of both) park.box(0, 1.676, 0.517 * s, 2.776, 0.918, 0.083, 0x27677c, types.railing)
  block(site, park, 0, 0, 6.783, 2.046, 3.597)
  const tap = facade(g, -5724.9, 6632.4, yaw)
  tap.box(0, 0.579, 0, 0.315, 1.264, 0.323, steel)
  tap.box(0, 0.987, 0.342, 0.316, 0.231, 0.471, silver)
}

// The paired lat pull and press units have green moulded seats and a
// central pivot. Reference photos 60017835, 60017851 and 60017932 on Commons.
function exercise(site: Site, x: number, z: number, yaw: number, kind: number) {
  const { g } = site,
    f = facade(g, x, z, yaw),
    { p, box } = f
  const forest = 0x227053,
    steel = 0xa8afac
  g.cylinder(x, 0.024, z, 3.104, 0.067, grey, 24)
  g.cylinder(x, 0.091, z, 2.984, 0.009, 0xd7bd93, 24)
  const post = (u: number, h: number) => {
    const [x, , z] = p(u, 0, 0)
    g.cylinder(x, 0.102, z, 0.273, 0.019, grey, 7)
    g.cylinder(x, 0.118, z, 0.094, h, steel, 7)
    g.cylinder(x, h + 0.113, z, 0.095, 0.106, forest, 8, 0.04)
  }
  if (!kind) {
    for (const s of both) post(s * 0.932, 2.963)
    g.rod(p(-0.971, 2.283, 0), p(0.971, 2.283, 0), 0.035, silver, 6)
  } else {
    post(0, 2.096)
    box(0, 2.071, 0, 0.653, 0.398, 0.432, 0x69706f)
    for (const s of both) {
      box(0.915 * s, 0.591, 0, 0.473, 0.093, 0.468, forest)
      box(0.612 * s, 0.919, 0, 0.069, 0.464, 0.423, forest)
      box(0.854 * s, 0.327, 0, 0.077, 0.501, 0.093, steel)
      for (const h of [0.261, 0.463]) g.rod(p(0, h, 0), p(0.866 * s, h, 0), 0.031, steel, 5)
      g.rod(p(0.198 * s, 2.051, 0), p(0.461 * s, 0.441, 0), 0.033, steel, 5)
      for (const t of both) {
        const h = kind === 1 ? 1.698 : 1.172
        g.rod(p(0.242 * s, 2.039, 0.119 * t), p(1.424 * s, h, 0.309 * t), 0.037, steel, 5)
        g.rod(p(1.424 * s, h, 0.309 * t), p(1.423 * s, h - 0.179, 0.309 * t), 0.039, steel, 5)
        g.rod(p(1.424 * s, h - 0.179, 0.309 * t), p(1.424 * s, h - 0.179, 0.143 * t), 0.029, dark, 5)
      }
    }
    block(site, f, 0, 0, 2.971, 0.617, 2.376)
  }
  box(2.137, 0.96, 0.687, 0.122, 1.929, 0.117, steel)
  box(2.497, 1.403, 0.687, 0.626, 0.981, 0.058, ivory)
  box(2.497, 1.769, 0.651, 0.616, 0.239, 0.028, forest)
  box(2.497, 0.987, 0.651, 0.619, 0.131, 0.029, forest)
  for (const h of [1.142, 1.369])
    for (let j = 0; j < 3; j++) box(2.511, h + 0.042 * j, 0.651, 0.426, 0.017, 0.023, 0x706e60)
}
function lakeshore(site: Site) {
  const { g } = site
  for (const [x, z, yaw] of [
    [-5974.2, 6763.1, 0],
    [-5906.2, 6833.3, 0.53],
    [-6011.6, 6742.9, 0.19],
    [-5889.6, 6852.5, 1.231],
    [-6035.3, 6567.6, pi],
    [-5835.5, 6748.6, 2.57],
    [-5746.1, 6698.8, -0.81],
  ])
    bench(g, x, z, yaw)
  for (const [x, z, yaw] of [
    [-6156.41, 6656.08, 2.254],
    [-5901.17, 6664.18, -0.304],
    [-5747.32, 6655.92, -0.567],
  ]) {
    const f = facade(g, x, z, yaw)
    f.box(0, 1.141, 0, 2.326, 1.024, 0.172, 0x1d497c)
    f.sign(236, 0, 1.236, -0.131, 2.214, 0.654)
    for (const s of both) f.box(0.921 * s, 0.362, 0, 0.109, 0.749, 0.111, steel)
  }
  // Local canopy maxima in the 1 m DSM minus the bare-earth surface.
  // Exclude the walking loop, the fishing pier and the fitness pads.
  const crowns = [
    [-5968, 6733, 14.0],
    [-5983, 6723, 13.7],
    [-6096, 6613, 13.5],
    [-6011, 6588, 13.2],
    [-5952, 6762, 13.1],
    [-5961, 6752, 13.1],
    [-5781, 6871, 12.9],
    [-6086, 6605, 12.6],
    [-5898, 6861, 12.5],
    [-5768, 6787, 12.4],
    [-5815, 6902, 12.2],
    [-6124, 6711, 12.2],
    [-6030, 6743, 12.1],
    [-6031, 6559, 11.8],
    [-6128, 6879, 11.8],
    [-6012, 6752, 11.8],
    [-5787, 6752, 11.7],
    [-5806, 6742, 11.7],
    [-6103, 6627, 11.1],
    [-5961, 6741, 11.1],
    [-6080, 6746, 10.7],
    [-6129, 6629, 10.6],
    [-5827, 6909, 10.5],
    [-6052, 6739, 10.1],
    [-6063, 6740, 10.1],
    [-5766, 6879, 10.1],
    [-5879, 6690, 10.0],
    [-6119, 6697, 10.0],
    [-5940, 6805, 10.0],
    [-5904, 6642, 9.9],
    [-5942, 6772, 9.7],
    [-5914, 6646, 9.6],
    [-6109, 6851, 9.6],
    [-5783, 6804, 9.6],
    [-5857, 6698, 9.3],
    [-5867, 6893, 9.3],
    [-5917, 6808, 9.0],
    [-5970, 6720, 8.9],
    [-6152, 6790, 8.9],
    [-5939, 6615, 8.9],
    [-5881, 6879, 8.8],
    [-5834, 6730, 8.6],
    [-6119, 6862, 8.5],
    [-6022, 6749, 8.5],
    [-5844, 6751, 8.5],
    [-5825, 6754, 8.5],
    [-6133, 6724, 8.5],
    [-6039, 6733, 8.5],
    [-5925, 6630, 8.5],
    [-6039, 6722, 8.4],
    [-5784, 6825, 8.3],
    [-5857, 6709, 8.3],
    [-5870, 6693, 8.2],
    [-6079, 6802, 8.1],
    [-6067, 6724, 8.1],
    [-5834, 6899, 8.0],
    [-5781, 6841, 8.0],
    [-5872, 6864, 7.9],
    [-6117, 6872, 7.8],
    [-5806, 6762, 7.7],
    [-5965, 6595, 7.7],
    [-5976, 6596, 7.5],
    [-5854, 6892, 7.4],
    [-5824, 6743, 7.4],
    [-6081, 6833, 7.3],
    [-5867, 6715, 7.3],
    [-5843, 6887, 7.3],
    [-5795, 6911, 7.2],
    [-5784, 6852, 7.0],
    [-5861, 6886, 6.9],
    [-6033, 6587, 6.8],
    [-5874, 6707, 6.8],
    [-5850, 6742, 6.8],
    [-5961, 6605, 6.7],
    [-5923, 6621, 6.7],
    [-6065, 6563, 6.6],
    [-6075, 6599, 6.6],
    [-6144, 6761, 6.6],
    [-5941, 6781, 6.5],
  ]
  for (let j = 0; j < crowns.length; j++) {
    const [x, z, h] = crowns[j]
    if (j < 18) tree(g, x, z, h, 94286 + j, false, false)
    else {
      g.cylinder(x, 0, z, 0.18, 0.55 * h, 0x524335, 5, 0.073)
      for (let i = 0; i < 4; i++) {
        const u = 0.346 * h * cos(i * 1.149 + j),
          v = 0.346 * h * sin(i * 1.149 + j)
        g.quad(
          [x - u, 0.239 * h, z - v],
          [x + u, 0.227 * h, z + v],
          [x + u, h, z + v],
          [x - u, h, z - v],
          [0x4b7128, 0x75953a, 0x46652e, 0x78913b][(j + i) % 4],
          types.foliage,
        )
      }
    }
  }
  const rand = random(57875062)
  // Brush on the long bank separating the two lobes of the lake. Keep
  // the east side trail and fishing boardwalk free of procedural props.
  for (const [x, z, height] of [
    [-5952.8, 6831.1, 13.42],
    [-5945.1, 6822.9, 11.52],
    [-5939.8, 6826.4, 9.422],
    [-5913.9, 6825.2, 8.68],
    [-5893.12, 6839.1, 12.41],
    [-5879.51, 6841.93, 13.6],
    [-5869.21, 6840.79, 10.27],
    [-5892.1, 6674.37, 10.72],
    [-5924.6, 6655.21, 8.41],
  ]) {
    tree(g, x, z, height, Math.round(1121 * rand()), false)
  }
  for (const [x, z, dx, dz] of [
    [-5940.2, 6763.1, -6.2, -20.4],
    [-5912.3, 6680.42, -11.8, -17.13],
    [-5871.2, 6715.48, -20.48, -17.12],
    [-5959, 6609.1, -26.23, -15.51],
  ]) {
    for (let j = 0; j < 83; j++) {
      const t = rand(),
        u = x + t * dx + 0.911 * rand(),
        v = z + t * dz - 1.316 * rand(),
        h = 0.677 + 0.774 * rand()
      for (let i = 0; i < 4; i++) {
        const b = u + 0.119 * cos(j * i),
          c = v + 0.218 * sin(j * 0.27 + i),
          s = 0.76 + 0.272 * rand()
        g.tri(
          [b - 0.131, 0, c - 0.033],
          [b + 0.17, 0, c + 0.081],
          [b + 0.326 * sin(i + j), h * s, c + 0.166 * cos(i + j)],
          [0x968e41, 0xb9a457, 0x697d3c, 0x758a36][i],
        )
      }
    }
  }
}

export function aquitaine(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  lakesideApartments(site)
  miniSoccer(site)
  for (const [x, z, yaw, kind] of [
    [-5880.7, 6854.9, 0.567, 0],
    [-6105.5, 6620.7, 0.197, 2],
    [-5777.8, 6776.2, -0.666, 1],
    [-5909.4, 6662.3, -0.317, 0],
    [-5998.7, 6577.2, -0.289, 1],
    [-6003.5, 6735.3, 0.885, 2],
  ])
    exercise(site, x, z, yaw, kind)
  lakeshore(site)
}
