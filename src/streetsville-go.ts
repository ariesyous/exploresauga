// Streetsville. OSM station and platform edges, measured NRCan DSM roof
// sections and the 2025 Milan Suvajac photographs on Commons 182548066,
// 182548168, 182548278 and 182548357. The two level crossings remain open.
import { facade, silver, chalk, charcoal } from './architecture.ts'
import { railcar } from './cooksville.ts'
import { type Batch, type V, types, cos, sin, tau } from './geometry.ts'
import { swing, windowWall, warm } from './mall-glass.ts'
import { tree, lamp, bench, flag } from './props.ts'
import { bus } from './terminal.ts'
import { random, type World, type Point } from './world.ts'

export const streetsvilleGoBuildings = new Set([
  58473521, 244499799, 244499800, 244499801, 244499803, 278333186,
])
export const stAndrewBuildings = new Set([245212030])
export const vicJohnstonBuildings = new Set([33573280, 145215559])
export const heritageStationBuildings = new Set([1121562377])
type Site = { g: Batch; world: World; glass?: Batch }
type Face = ReturnType<typeof facade>
const both = [-1, 1],
  pi = Math.PI,
  turn = Math.PI / 2,
  alignment = -0.1311
const steel = 0x727a78,
  aluminium = 0xc4c9c4,
  stone = 0xc7baa6,
  brick = 0xa76848,
  green = 0x1c8256,
  slate = 0x4f5559,
  bronze = 0x594e45,
  ivory = 0xf4f0df,
  grey = 0xb8b6b0,
  dark = 0x24282a
function level({ g, glass }: Site, x: number, z: number, build: () => void) {
  const i = g.positions.length,
    j = glass?.positions.length ?? 0
  build()
  g.foundation(i, x, z)
  glass?.foundation(j, x, z)
}
function face(g: Batch, f: Face, x: number, z: number, a: number) {
  const [u, , v] = f.p(x, 0, z)
  return facade(g, u, v, a)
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

const east: Point[] = [
  [3000, -4467],
  [3010, -4469],
  [3053, -4475.6],
  [3117, -4484],
  [3316, -4510],
  [3339, -4513],
  [3358, -4515],
  [3376, -4516.8],
  [3394, -4518.1],
  [3411, -4518.9],
  [3429, -4519.1],
  [3448, -4518.9],
  [3467, -4518.2],
  [3485, -4517.3],
  [3530, -4514.1],
  [3655, -4506.2],
  [3942, -4487.5],
  [4000, -4483.5],
]
const west: Point[] = [
  [3000, -4477],
  [3009, -4478.8],
  [3025, -4481.8],
  [3048, -4485.7],
  [3057, -4486.7],
  [3213, -4507.4],
  [3282, -4516.4],
  [3302, -4519.1],
  [3321, -4521.3],
  [3338, -4523],
  [3355, -4524.3],
  [3376, -4525.1],
  [3394, -4525.4],
  [3412, -4525.3],
  [3430, -4524.6],
  [3449, -4523.7],
  [3468, -4522.6],
  [3486, -4521.3],
  [3531, -4518.3],
  [3655, -4510.4],
  [3943, -4491.5],
  [4000, -4487.5],
]
function track(path: Point[], z: number) {
  const i = path.findIndex(([u]) => u >= z)
  if (i === 0) return path[0][1]
  if (i < 0) return path[path.length - 1][1]
  const [a, x] = path[i - 1],
    [b, y] = path[i]
  return x + ((y - x) * (z - a)) / (b - a)
}
const platformX = (z: number) => (track(east, z) + track(west, z)) / 2

function crossing(site: Site, z: number) {
  const { g } = site,
    x = platformX(z)
  for (const s of both) {
    const f = facade(g, x + 7.37 * s, z - 7.45 * s, s * turn)
    f.box(0, 0.55, 0, 0.79, 1.06, 0.62, grey)
    f.box(0, 2.28, 0, 0.154, 4.62, 0.154, silver)
    for (const j of both) {
      const p = (u: number, y: number) => f.p(u, y, -0.151)
      g.rod(p(-0.64, 3.88 + j * 0.492), p(0.64, 3.88 - j * 0.492), 0.103, ivory, 4)
      g.rod(p(-0.64, 3.88 + j * 0.492), f.p(0.64, 3.88 - j * 0.492, -0.187), 0.054, 0xc93e30, 4)
      g.rod(f.p(0.425 * j, 2.97, 0), f.p(0.425 * j, 2.97, -0.34), 0.267, dark, 11)
      g.rod(f.p(0.425 * j, 2.97, -0.347), f.p(0.425 * j, 2.97, -0.397), 0.151, 0x8a1f1a, 10)
    }
    f.box(0, 2.97, 0, 1.34, 0.133, 0.14, silver)
    for (let j = 0; j < 12; j++)
      f.box(-0.492, 1.428 + j * 0.533, 0, 0.128, 0.54, 0.174, j % 2 ? ivory : 0xd43328)
    f.box(-0.492, 1.072, 0, 0.288, 0.724, 0.399, steel)
    block(site, f, 0, 0, 0.84, 0.73, 4.5)
  }
}

function tracks(site: Site) {
  const { g } = site
  for (const path of [east, west]) {
    const x = (z: number) => track(path, z)
    for (const [a, b, road] of [
      [3000, 3646, 0],
      [3646, 3665, 1],
      [3665, 3936, 0],
      [3936, 3949, 1],
      [3949, 4000, 0],
    ]) {
      for (let z = a; z < b; z += 4) {
        const t = Math.min(z + 4, b)
        const strip = (u: number, y: number, v: number, h: number, c: number, k = 0) =>
          g.quad([x(z) + u, y, z], [x(t) + u, y, t], [x(t) + v, h, t], [x(z) + v, h, z], c, k)
        const bed = road ? 0.096 : 0.224
        strip(-1.348, bed, 1.348, bed, road ? 0x56585b : 0x635f57, types.road)
        for (const s of both) {
          const r = s * 0.7175
          if (!road) strip(1.348 * s, bed, 1.87 * s, 0.046, 0x5d584f)
          strip(r - 0.101, bed + 0.024, r + 0.101, bed + 0.024, 0x61483a)
          strip(r - 0.056, bed + 0.074, r + 0.056, bed + 0.074, 0xbcbcb2)
        }
      }
      if (!road)
        for (let z = a + 0.27; z < b; z += 0.713)
          g.ground(x(z), z, 2.69, 0.239, 0.239, 0x423f3c, 0, z > 3448 ? 0.064 : alignment)
    }
  }
  for (let z = 3056.8; z < 3378; z += 4) {
    const t = Math.min(z + 4, 3378)
    const left = (v: number) => track(west, v) + 1.718,
      right = (v: number) => track(east, v) - 1.696
    g.quad(
      [left(z), 0.43, z],
      [right(z), 0.43, z],
      [right(t), 0.43, t],
      [left(t), 0.43, t],
      0xbcb8b0,
      types.concrete,
    )
    for (const s of both) {
      const edge = s > 0 ? right : left
      g.quad(
        [edge(z), 0.054, z],
        [edge(t), 0.054, t],
        [edge(t), 0.43, t],
        [edge(z), 0.43, z],
        0x9a9690,
        types.concrete,
      )
      g.quad(
        [edge(z), 0.443, z],
        [edge(t), 0.443, t],
        [edge(t) - s * 0.394, 0.443, t],
        [edge(z) - s * 0.394, 0.443, z],
        0xf5c753,
        types.paving,
      )
    }
  }
  crossing(site, 3655)
  crossing(site, 3942.7)
  // Sound wall east of the main line. Breaks at the island access route.
  for (let z = 3203; z < 3359; z += 4) {
    const x = track(east, z + 2) + 8.58
    g.box(x, 0.61, z + 2, 0.284, 1.29, 4.117, 0x938c81, alignment, types.limestone)
    g.box(x, 2.167, z + 2, 0.191, 2.19, 4.118, 0x9d9e9a, alignment, types.panel)
    g.box(x + 0.254, 1.64, z, 0.331, 3.28, 0.27, silver, alignment)
  }
}

// Locomotive 682 as seen in Commons 138462535. Reuse the same GO train
// geometry as at Cooksville. Each rigid vehicle has its own track tangent.
function milton(site: Site) {
  const { g } = site
  let start = 3216.3
  for (let i = 0; i < 8; i++) {
    const len = i === 0 ? 21.86 : 25.91
    const z = start + len / 2,
      x = track(east, z)
    const yaw = -turn + Math.atan2(track(east, start + len) - track(east, start), len)
    const first = g.positions.length
    railcar(site, 0, len, i === 0, i === 7, i === 3 || i === 6, 0, i === 0 ? 682 : 322)
    for (let j = first; j < g.positions.length; j += 3) {
      const u = g.positions[j],
        v = g.positions[j + 2]
      g.positions[j] = x + u * cos(yaw) + v * sin(yaw)
      g.positions[j + 2] = z - u * sin(yaw) + v * cos(yaw)
    }
    block(site, facade(g, x, z, yaw), 0, 0, len, 3.16, 5.13)
    start += len + 0.47
  }
}

// Broad cream overhangs, centre ridge vents, and sloping metal flashings.
function hip(g: Batch, f: Face, w: number, d: number, y: number, h: number, c: number, hip: number) {
  const { box, p } = f
  const a = w / 2,
    b = d / 2,
    r = Math.max(0.02, b - hip)
  box(0, y - 0.173, 0, w, 0.349, d, c, types.panel)
  for (const s of both) {
    g.quad(p(s * a, y, -b), p(s * a, y, b), p(0, y + h, r), p(0, y + h, -r), c, types.roofing)
    g.tri(p(-a, y, s * b), p(a, y, s * b), p(0, y + h, s * r), c, types.roofing)
    const n = Math.round(d / 1.237)
    for (let i = 1; i < n; i++) {
      const v = (d * i) / n - b
      const u = Math.min(1, (b - Math.abs(v)) / Math.max(0.01, hip))
      g.quad(
        p(s * a, y + 0.025, v),
        p(s * a, y + 0.025, v + 0.042),
        p(s * a * (1 - u), y + h * u + 0.025, v + 0.042),
        p(s * a * (1 - u), y + h * u + 0.025, v),
        0x8c897e,
      )
    }
  }
  box(0, y + h, 0, 0.222, 0.124, r * 2 + 0.085, silver)
}

function emblem(g: Batch, f: Face, u: number, y: number, v: number, h: number) {
  for (const s of both)
    g.rod(f.p(u + s * h * 0.51, y, v), f.p(u + s * h * 0.51, y, v - 0.059), h * 0.494, green, 20)
  f.box(u - h * 0.26, y, v - 0.058, h * 0.443, h * 0.966, 0.027, green)
  f.box(u + h * 0.255, y, v - 0.083, h * 1.512, h * 0.054, 0.036, chalk)
  f.box(u - h * 0.515, y, v - 0.082, h * 0.043, h, 0.031, chalk)
}

function entrance(
  site: Site,
  x: number,
  z: number,
  a: number,
  w: number,
  d: number,
  platform: boolean,
  name: boolean,
) {
  const { g, glass } = site,
    f = facade(g, x, z, a),
    { p, box } = f
  const reach = d / 2,
    start = platform ? 0.424 : 0.094,
    top = platform ? 3.425 : 3.253
  level(site, x, z, () => {
    block(site, f, 0, 0, w, d, top + 1.62)
    box(0, (start + 0.66) * 0.5, 0, w + 0.19, 0.691 - start, d + 0.226, 0x9c9687, types.concrete)
    for (const s of both) {
      const end = face(g, f, 0, s * reach, a + (s > 0 ? pi : 0))
      windowWall(g, glass, end, 0, 0.632, top, 0, w, 4, steel, 0x8ba19e)
      swing(g, glass, end, 0, -0.086, 2, 0.977, 2.456 + start)
      end.box(0, top + 0.097, -0.043, w + 0.32, 0.354, 0.219, ivory)
      g.tri(
        end.p(-w / 2 - 0.184, top + 0.189, -0.191),
        end.p(w / 2 + 0.184, top + 0.189, -0.191),
        end.p(0, top + 1.342, -0.191),
        ivory,
        types.panel,
      )
      if (name) {
        end.sign(199, 0, top + 0.038, -0.258, 3.512, 0.544)
        emblem(g, end, 0, top + 0.742, -0.234, 0.532)
      }
      const side = face(g, f, w * 0.5 * s, 0, a - s * turn)
      windowWall(g, glass, side, 0, 0.612, top, 0, d, Math.ceil(d / 2.191), steel, 0x829b96)
      side.box(0, 1.558, -0.041, d, 0.113, 0.068, 0xe1d963)
      if (platform) {
        for (let i = -1; i <= 1; i++) side.box(i * 9.2, 2.88, 1.057, 3.7, 0.073, 0.202, warm, types.glow)
        for (const u of [-0.77, 0.77]) {
          side.box(u, 1.69, -0.162, 0.377, 2.29, 0.361, steel)
          g.rod(side.p(u, 2.771, -0.162), side.p(u, 2.771, -0.847), 0.182, steel, 9)
        }
      }
    }
    hip(g, f, w + 1.412, d + 0.38, top + 0.319, 1.031, 0xd7d1ba, 0.028)
    // Louvered roof monitors over the island stair cores.
    if (d > 19) {
      box(0, top + 1.397, 0, w - 0.912, 1.051, 5.82, 0x817762, types.panel)
      hip(g, f, w - 0.346, 6.49, top + 1.95, 0.614, 0xd2cdbb, 0.21)
      for (const s of both) {
        box(0, top + 1.327, 12.411 * s, 1.29, 0.318, 3.61, 0x5e605c, types.panel)
        for (let i = 0; i < 6; i++)
          box(0.028, top + 1.474, 10.953 * s + i * 0.542 * s, 1.19, 0.109, 0.139, inkColour)
      }
    } else {
      box(0, top + 1.31, 0, 1.86, 0.397, 2.13, graphiteRoof)
      hip(g, f, 2.082, 2.51, top + 1.54, 0.265, slate, 0.74)
    }
    // Descending balustrades seen behind the glazing.
    for (const s of both) {
      const a = w * 0.347 * s
      g.rod(p(a, 1.48, -reach + 1.42), p(a, 0.651, -reach + 5.361), 0.044, silver, 5)
      box(a, 1.041, -reach + 1.42, 0.059, 0.847, 0.057, silver)
      box(0.582 * s, 1.276, 0.17, 0.28, 2.19, 1.56, graphiteRoof)
    }
  })
}
const inkColour = 0x383e42,
  graphiteRoof = 0x6a6864

function curvedShelter(site: Site, x: number, z: number, a: number, w: number, d: number, h: number) {
  const { g, glass } = site,
    f = facade(g, x, z, a),
    { box, p } = f
  const arch = (t: number, s: number) =>
    p((w / 2 + 0.11) * cos((t * pi) / 12), h + 0.664 * sin((t * pi) / 12), s)
  for (const s of both) {
    const end = face(g, f, 0, d * 0.5 * s, a + (s === 1 ? pi : 0))
    windowWall(g, glass, end, 0, 0.621, h, 0, w, 2, bronze, 0x83948c)
    for (let i = 0; i < 12; i++)
      g.tri(p(0, h, d * 0.5 * s), arch(i, d * 0.5 * s), arch(i + 1, d * 0.5 * s), 0x918777)
    emblem(g, end, 0, h + 0.281, -0.049, 0.376)
    const side = face(g, f, s * w * 0.5, 0, a - s * turn)
    windowWall(g, glass, side, 0, 0.621, h, 0, d, 4, bronze, 0x869794)
    side.box(0, 1.625, -0.033, d, 0.11, 0.082, 0x94b344)
    box(0.284 * s, 0.964, 0, 0.52, 0.097, d - 1.27, silver)
    box(0.274 * s, 0.697, 0, 0.189, 0.562, d - 1.52, bronze)
  }
  box(0, 0.512, 0, w + 0.16, 0.34, d + 0.16, grey)
  for (let i = 0; i < 12; i++) {
    const edge = d / 2 + 0.103
    g.quad(arch(i, -edge), arch(i, edge), arch(i + 1, edge), arch(i + 1, -edge), 0x635955, types.roofing)
    for (let k = 0; k < 5; k++) {
      const v = d * (k * 0.25 - 0.5)
      g.rod(arch(i, v), arch(i + 1, v), 0.043, 0x887b6a, 4, 0.043, false)
    }
  }
  block(site, f, 0, 0, w, d, h + 0.71)
}

function platform(site: Site) {
  const { g } = site
  entrance(site, -4494.06, 3152.55, alignment, 3.124, 45.72, true, false)
  entrance(site, -4514.95, 3311.39, -0.121, 3.261, 42.99, true, false)
  for (const z of [3110.04, 3227.66, 3260.97])
    curvedShelter(site, platformX(z), z, alignment, 2.714, 7.621, 2.964)
  for (const z of [3063, 3084, 3102, 3122, 3185, 3214, 3242, 3276, 3345, 3368]) {
    const x = platformX(z)
    const f = facade(g, x, z, alignment)
    g.cylinder(x, 0.425, z, 0.288, 0.169, grey, 7)
    f.box(0, 3.41, 0, 0.121, 5.816, 0.12, dark)
    for (const s of both) {
      f.box(s * 0.439, 6.117, 0, 0.876, 0.111, 0.28, dark)
      f.box(s * 0.611, 6.041, 0, 0.41, 0.059, 0.243, ivory, types.glow)
      f.sign(s > 0 ? 124 : 125, 0.209 * s, 3.283, -0.122, 0.366, 0.467)
      face(g, f, 0, 0, alignment + s * turn).sign(199, 0, 2.661, -0.126, 1.331, 0.249)
    }
    if (z === 3214 || z === 3122 || z === 3276) {
      const t = facade(g, x - 0.613, z - 1.98, alignment)
      t.box(0, 2.287, 0, 0.164, 3.861, 0.152, silver)
      t.box(0, 4.149, 0, 3.86, 0.166, 0.229, silver)
      for (const s of both) {
        t.box(s * 1.034, 3.586, 0, 1.774, 1.067, 0.219, steel)
        t.box(s * 1.034, 3.572, -0.098, 1.647, 0.914, 0.123, dark)
        t.sign(s === 1 ? 201 : 200, s * 1.034, 3.745, -0.182, 1.412, 0.247)
        for (let j = 0; j < 4; j++)
          t.box(s * 1.034, 3.494 - j * 0.089, -0.17, 1.026 + 0.18 * cos(j), 0.024, 0.039, 0xbaab91)
      }
      t.box(0.62, 1.347, 1.392, 0.124, 1.757, 0.182, green)
      t.box(0.62, 1.582, 1.271, 0.264, 0.371, 0.153, dark)
      t.box(0.62, 1.647, 1.189, 0.212, 0.113, 0.042, 0xb3dc92)
    }
  }
  // Railings at the end of the accessible boarding ramp.
  for (const s of both) {
    const f = facade(g, platformX(3194), 3194, alignment)
    f.box(-1.361 + 0.41 * s, 1.34, 0, 0.067, 0.079, 7.514, silver)
    for (const j of [-1, 0, 1]) f.box(-1.361 + 0.41 * s, 0.891, j * 3.724, 0.067, 0.914, 0.077, silver)
  }
}

function goBuilding(site: Site) {
  const { g, glass } = site,
    f = facade(g, -4546.38, 3139.94, -0.145)
  level(site, -4546, 3140, () => {
    f.box(0, 2.14, 0, 10.8, 4.419, 19.932, 0xa49073, types.brick)
    f.box(7.117, 2.11, 4.65, 5.72, 4.316, 9.214, 0xa79573, types.brick)
    block(site, f, 0, 0, 10.79, 19.93, 7.61)
    block(site, f, 7.117, 4.65, 5.72, 9.214, 5.88)
    hip(g, f, 12.416, 21.46, 4.719, 2.413, 0xc5bb9d, 5.91)
    hip(g, face(g, f, 7.372, 4.65, turn - 0.145), 10.47, 6.7, 4.473, 1.74, 0xc6b99b, 1.41)
    const entrance = face(g, f, -5.459, 2.429, turn - 0.145)
    entrance.box(0, 1.981, -0.042, 13.37, 3.57, 0.106, 0x253c3f, types.mirror)
    windowWall(g, glass, entrance, 0, 0.274, 3.603, -0.179, 13.3, 10, bronze)
    entrance.sign(199, 0, 3.814, -0.192, 4.742, 0.722)
    swing(g, glass, entrance, 0, -0.272, 2, 1.161, 2.51)
    windowWall(g, glass, f, 0, 0.713, 3.595, -10.097, 9.15, 7, bronze)
    f.box(0, 2.233, -9.983, 9.29, 3.374, 0.121, 0x354a4e, types.mirror)
  })
  entrance(site, -4539.12, 3309.9, turn - 0.12, 5.628, 14.367, false, true)
  entrance(site, -4480.42, 3138.82, alignment, 4.724, 14.62, false, true)
  const steam = facade(g, -4541.03, 3193.08, -0.15)
  steam.box(0, 2.177, 0, 5.932, 4.44, 11.996, 0xae8f6e, types.brick)
  hip(g, steam, 6.713, 12.73, 4.63, 2.13, 0xb9af99, 3.191)
  block(site, steam, 0, 0, 5.994, 11.99, 6.86)
  const curb: Point[] = [
    [-4611, 3169],
    [-4586, 3155],
    [-4571, 3154.42],
    [-4557, 3166.26],
    [-4544.14, 3179.07],
    [-4529.94, 3131.98],
    [-4564, 3123.25],
  ]
  g.polygon({ p: curb }, 0.071, 0xbcbcb3, types.concrete)
  g.ground(-4479.51, 3133.04, 10.97, 20.95, 0.077, 0xbcbcb4, types.concrete, alignment)
  g.ground(-4474.81, 3109.28, 10.631, 34.32, 0.071, 0x85847f, types.road, alignment)
  g.ground(-4538.62, 3309.31, 20.18, 12.641, 0.079, grey, types.concrete, alignment)
  for (const [x, z] of [
    [-4560.29, 3134.26],
    [-4565.66, 3138.1],
    [-4474.54, 3137.83],
  ]) {
    const f = facade(g, x, z, x > -4500 ? alignment : 0.56)
    f.box(0, 2.348, 0, 3.951, 0.138, 4.976, silver)
    for (const s of both) {
      f.box(1.849 * s, 1.229, 0, 0.112, 2.361, 0.131, steel)
      windowWall(g, glass, f, 0, 0.11, 2.274, 2.378 * s, 3.78, 2)
    }
    for (let j = 0; j < 5; j++) {
      for (const s of both) f.box(-1.526 + 0.75 * j, 0.513, 0.44 * s, 0.058, 1.011, 0.059, steel)
      f.box(-1.526 + 0.75 * j, 0.993, 0, 0.057, 0.062, 0.93, steel)
    }
    block(site, f, 0, 0, 3.81, 4.41, 2.48)
  }
  const awning = facade(g, -4584.27, 3148.23, pi + 0.528)
  awning.box(0, 2.535, 0, 9.361, 0.168, 2.83, steel)
  windowWall(g, glass, awning, 0, 0.148, 2.47, 1.279, 9.04, 6, bronze)
  awning.box(0, 0.567, 0.86, 6.78, 0.138, 0.598, bronze)
  for (const u of [-3.096, -0.19, 3.096]) awning.box(u, 0.322, 0.83, 0.173, 0.53, 0.497, steel)
  for (const [x, z] of [
    [-4571.5, 3153.3],
    [-4596.8, 3159.1],
  ]) {
    const f = facade(g, x, z, pi + 0.52)
    f.box(0, 1.742, 0, 0.104, 3.49, 0.139, grey)
    f.sign(38, 0, 3.421, -0.156, 0.662, 0.283)
    f.sign(201, 0, 2.984, -0.171, 0.722, 0.232)
  }
  level(site, -4597, 3168.26, () => bus(g, site.world, -4597, 3168.26, -1.053, 91))
  for (const [x, z] of [
    [-4485.13, 3128.08],
    [-4470.3, 3124.13],
    [-4479.12, 3159.94],
    [-4557.13, 3150.04],
    [-4586, 3153],
  ]) {
    g.cylinder(x, 0, z, 0.18, 0.58, grey, 7)
    g.cylinder(x, 0.58, z, 0.084, 6.479, silver, 7)
    g.box(x + 0.322, 7.024, z, 0.827, 0.128, 0.259, silver)
  }
  for (let z = 3050; z < 3190; z += 4) {
    const x = track(east, z) + 3.2,
      v = track(east, z + 4) + 3.2
    g.quad([x, 0.04, z], [v, 0.04, z + 4], [v, 1.624, z + 4], [x, 1.624, z], 0x545753, types.fence, 4, 1.601)
    g.box(x, 0.84, z, 0.064, 1.68, 0.061, silver)
  }
}

export function streetsvilleGo(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  tracks(site)
  platform(site)
  milton(site)
  goBuilding(site)
}

// St Andrew's on Queen Street South. The brick buttresses, twin lancets in
// the belfry and narrow white-trimmed spire follow Commons 21113258. The DSM
// gives the tower position and a 26.7 m return at the tip of the spire.
export function stAndrew(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass },
    a = turn + 0.084,
    f = facade(g, -4310.91, 3438.79, a),
    { p, box } = f
  function lancet(wall: Face, x: number, v: number, y: number, h: number, w: number, louvres = false) {
    const { box, p } = wall
    const tip = y + h,
      top = tip - w * 0.78
    box(x, (y + top) / 2, v, w, top - y, 0.121, 0x394248, types.mirror)
    g.tri(p(x - w / 2, top, v - 0.06), p(x, tip, v - 0.06), p(x + w / 2, top, v - 0.06), 0x314448)
    for (const s of both) {
      box(x + (s * w) / 2, (top + y) / 2, v - 0.064, 0.086, top - y, 0.147, chalk)
      g.rod(p(x + (s * w) / 2, top, v - 0.064), p(x, tip, v - 0.064), 0.067, chalk, 5)
    }
    box(x, y, v - 0.076, w + 0.39, 0.153, 0.41, stone)
    if (louvres)
      for (let i = 0; i < 10; i++)
        box(x, y + 0.17 + (i * (top - y - 0.21)) / 10, v - 0.107, w - 0.09, 0.107, 0.18, chalk)
    else {
      box(x, (top + y) / 2, v - 0.077, 0.061, top - y, 0.055, 0xbeb39a)
      for (let i = 1; i < 6; i++) box(x, y + (i * (top - y)) / 6, v - 0.078, w, 0.032, 0.053, 0x7d6b4d)
    }
  }
  level(site, -4306.6, 3438.24, () => {
    // Sanctuary and the lower, perpendicular hall behind it.
    box(1.14, 3.89, 15.65, 14.37, 8.07, 26.48, brick, types.brick)
    block(site, f, 1.14, 15.65, 14.37, 26.48, 13.29)
    for (const v of [2.41, 28.89]) g.tri(p(-6.04, 7.91, v), p(1.14, 13.16, v), p(8.32, 7.91, v), 0x965d42)
    for (const s of both) {
      const u = 1.14 + s * 7.412
      g.quad(
        p(u, 7.927, 2.192),
        p(1.14, 13.24, 2.192),
        p(1.14, 13.24, 29.462),
        p(u, 7.927, 29.462),
        slate,
        types.roofing,
      )
      box(u, 7.916, 15.761, 0.147, 0.213, 27.209, dark)
      const w = face(g, f, 1.14 + 7.19 * s, 15.71, a - s * turn)
      for (let i = -2; i <= 2; i++) {
        lancet(w, i * 5.07, -0.088, 2.177, 5.031, 1.238)
        w.box(i * 5.07 - 2.54, 3.366, -0.14, 0.741, 6.93, 0.789, 0xb47551, types.brick)
        w.box(i * 5.07 - 2.54, 6.934, -0.174, 0.794, 0.174, 0.925, stone)
      }
      lancet(f, s === 1 ? 4.93 : -4.23, 2.31, 2.64, 4.396, 1.341)
    }
    const hall = facade(g, -4268.31, 3431.409, 0.081)
    hall.box(0, 2.782, 0, 13.39, 5.911, 27.207, 0x9d6449, types.brick)
    block(site, hall, 0, 0, 13.39, 27.21, 10.236)
    hip(g, hall, 14.19, 27.72, 5.91, 4.281, slate, 0.11)
    hall.box(-11.78, 2.68, 4.62, 10.41, 5.72, 16.84, brick, types.brick)
    block(site, hall, -11.78, 4.62, 10.41, 16.84, 8.44)
    hip(g, face(g, hall, -11.78, 4.62, 0.081 + turn), 17.4, 11.03, 5.93, 2.57, slate, 0.31)
    for (let i = -3; i <= 3; i++)
      hall.box(-11.941 + i * 1.27, 3.28, -3.855, 1.12, 3.397, 0.157, tealGlass, types.window)
    // Two stepped buttresses at the Queen Street face.
    box(0, 8.74, 2.362, 4.678, 17.49, 4.74, brick, types.brick)
    block(site, f, 0, 2.362, 4.92, 4.99, 26.99)
    for (const s of both) {
      box(s * 2.24, 3.382, 0.29, 0.762, 6.936, 1.401, brick, types.brick)
      box(s * 2.24, 10.066, 0.33, 0.596, 6.511, 1.141, brick, types.brick)
      box(s * 2.24, 7.027, 0.29, 0.834, 0.151, 1.476, stone)
      box(s * 2.24, 13.43, 0.33, 0.62, 0.159, 1.199, stone)
      lancet(f, s * 0.663, -0.076, 13.86, 2.911, 0.934, true)
      const w = face(g, f, 2.346 * s, 2.301, a - s * turn)
      for (const u of [-0.657, 0.657]) lancet(w, u, -0.082, 13.86, 2.911, 0.925, true)
    }
    lancet(f, 0, -0.115, 5.617, 5.044, 1.31)
    box(0, 1.974, -0.078, 2.291, 3.977, 0.133, 0x71442e, types.panel)
    for (let j = 0; j < 18; j++) {
      const arch = (k: number, z: number) =>
        p(1.743 * cos((k * pi) / 18), 3.11 + 1.912 * sin((k * pi) / 18), z)
      g.quad(arch(j, 0), arch(j, -1.987), arch(j + 1, -1.987), arch(j + 1, 0), slate)
      g.rod(arch(j, -1.982), arch(j + 1, -1.982), 0.082, chalk, 6)
    }
    box(0, 17.65, 2.283, 5.441, 0.348, 5.34, 0x524438)
    const [x, , z] = p(0, 0, 2.28)
    g.cylinder(x, 17.76, z, 3.143, 0.611, slate, 8, 2.403)
    g.cylinder(x, 18.37, z, 2.403, 9.16, 0x434954, 8, 0.126, types.roofing)
    g.cylinder(x, 27.52, z, 0.065, 0.827, dark, 6, 0.027)
    for (let i = 0; i < 4; i++) {
      const b = a + i * turn
      const w = facade(g, x - 2.083 * sin(b), z - 2.083 * cos(b), b)
      w.box(0, 19.019, 0, 0.857, 1.697, 0.381, ivory)
      g.tri(w.p(-0.532, 19.779, -0.193), w.p(0, 21.007, -0.193), w.p(0.532, 19.779, -0.193), ivory)
      for (let j = 0; j < 7; j++) w.box(0, 18.627 + 0.147 * j, -0.233, 0.578, 0.053, 0.124, slate)
    }
  })
  const streetSign = facade(g, -4314.31, 3431.08, a)
  streetSign.box(0, 0.86, 0, 1.84, 1.71, 0.519, 0x243953)
  streetSign.sign(205, 0, 1.6, -0.298, 2.433, 0.484)
  for (const [x, z, h] of [
    [-4311, 3446.3, 16.32],
    [-4292.78, 3425.71, 8.29],
    [-4274.9, 3415.67, 13.18],
  ])
    tree(g, x, z, h, Math.round(h * 37))
  // The church is bordered on both sides by Streetsville Memorial Cemetery.
  const rng = random(4553)
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 14; i++) {
      if (rng() < 0.4) continue
      const z = 3450.1 + j * 3.19 - i * 0.211,
        x = -4313.86 + i * 2.172 + j * 0.24
      const h = 0.62 + 0.83 * rng()
      g.box(x, 0.127, z, 0.887, 0.241, 0.437, grey, 0.079)
      g.box(x, h / 2, z, 0.611, h, 0.218, rng() < 0.5 ? 0xbfb9a5 : 0x858581, 0.079, types.limestone)
    }
}
const tealGlass = 0x839da2

// 78 William Street. HistoricPlaces.ca record 15595 places the relocated
// station at Ontario Street West. The Commons camera tag is ~160 m away.
// The tip of the round-booking-office roof is visible in the 1 m survey.
export function heritageStation(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass },
    x = -4370.19,
    z = 4412.13,
    a = 0.067,
    f = facade(g, x, z, a),
    { box, p } = f
  level(site, x, z, () => {
    box(0, 1.811, 0, 8.97, 3.932, 17.832, 0xeeeadd, types.panel)
    block(site, f, 0, 0, 8.97, 17.84, 6.624)
    hip(g, f, 12.1, 20.423, 3.972, 2.623, 0x646869, 5.733)
    // Horizontal clapboard and timber braces supporting the deep eaves.
    for (const s of both) {
      const wall = face(g, f, s * 4.52, 0, a - s * turn)
      for (let i = 0; i < 17; i++) wall.box(0, 0.253 + 0.191 * i, 0, 17.785, 0.026, 0.053, 0xcccbbe)
      for (let i = -2; i <= 2; i++) {
        wall.box(i * 3.28, 2.284, -0.102, 1.337, 1.953, 0.111, 0x4e625e, types.mirror)
        for (const j of both) wall.box(i * 3.28 + j * 0.662, 2.274, -0.217, 0.091, 2.113, 0.121, 0x30473e)
        for (const h of [1.29, 2.464, 3.262]) wall.box(i * 3.28, h, -0.203, 1.412, 0.074, 0.135, 0x31433b)
        g.rod(wall.p(i * 3.28 - 1.324, 2.488, 0), wall.p(i * 3.28 - 1.324, 3.681, -1.279), 0.107, ivory, 4)
      }
      const end = face(g, f, 0, s * 8.963, a + (s > 0 ? pi : 0))
      for (let i = 0; i < 17; i++) end.box(0, 0.253 + i * 0.191, 0, 8.978, 0.025, 0.05, 0xc8c5b8)
      for (const u of [-2.638, -0.248]) {
        end.box(u, 2.176, -0.087, 1.263, 1.92, 0.129, 0x40504f, types.mirror)
        for (const v of [1.192, 2.336, 3.169]) end.box(u, v, -0.211, 1.41, 0.064, 0.083, dark)
        for (const j of both) end.box(u + j * 0.646, 2.177, -0.187, 0.072, 2.04, 0.083, dark)
        g.rod(end.p(u + 0.999, 2.317, 0), end.p(u + 0.999, 3.741, -1.134), 0.092, ivory, 4)
      }
    }
    // White cylindrical bay with scalloped slate roof and turned finial.
    const [u, , v] = p(3.237, 0, -8.323)
    block(site, f, 3.237, -8.323, 3.879, 3.956, 9.947)
    g.cylinder(u, 0, v, 2.121, 6.079, 0xfffdf5, 32, 2.121, types.plaster)
    g.cylinder(u, 3.657, v, 3.859, 0.197, 0xcfcdbf, 32)
    g.cylinder(u, 3.85, v, 3.862, 0.517, 0x666b67, 32, 1.921, types.roofing)
    g.cylinder(u, 6.039, v, 2.305, 3.127, 0x505755, 32, 0.074, types.roofing)
    g.cylinder(u, 9.14, v, 0.127, 0.871, 0x563f34, 8, 0.032)
    g.ball(u, 9.353, v, 0.176, 0.207, 0.176, 0x574031)
    for (let i = -3; i <= 5; i++) {
      const b = a - (i * pi) / 7,
        w = facade(g, u - 2.096 * sin(b), v - 2.096 * cos(b), b)
      const lo = i % 2 === 0
      if (lo && i < 4) {
        w.box(0, 5.052, 0, 1.111, 0.998, 0.092, dark)
        w.box(0, 5.052, -0.072, 0.941, 0.79, 0.061, 0x566568, types.mirror)
        for (let j = -2; j <= 2; j++) w.box(j * 0.171, 5.052, -0.117, 0.025, 0.804, 0.041, ivory)
        for (const j of both) w.box(0, 5.052 + 0.131 * j, -0.12, 0.943, 0.023, 0.032, ivory)
      }
      if (!lo) {
        w.box(0, 2.379, 0, 0.889, 1.967, 0.129, 0x2c413a)
        w.box(0, 2.379, -0.086, 0.748, 1.784, 0.078, 0x667b76, types.mirror)
        w.box(0, 2.735, -0.141, 0.825, 0.069, 0.079, 0x334a40)
      } else {
        g.rod(w.p(0, 2.245, 0), w.p(0, 3.742, -1.497), 0.098, ivory, 4)
        g.rod(w.p(0, 3.047, -0.786), w.p(0, 3.738, -0.366), 0.071, ivory, 4)
        w.box(0, 2.621, 0, 0.144, 2.095, 0.198, ivory)
      }
    }
    box(-2.411, 5.608, 1.84, 0.713, 1.61, 0.771, 0x8c503b, types.brick)
    box(-2.411, 6.477, 1.84, 0.892, 0.165, 0.934, brick)
  })
  const sign = facade(g, -4364.577, 4400.335, a)
  for (const s of both) sign.box(s * 0.652, 0.632, 0, 0.075, 1.26, 0.072, 0x5b5f59)
  sign.sign(206, 0, 1.157, -0.115, 1.584, 0.421)
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 3; j++)
      g.ball(
        -4375.41 + i * 1.116 + 0.344 * cos(j * 1.8),
        0.415 + 0.132 * sin(i * 14.4 + j),
        4401.13 - 0.074 * i + 0.373 * sin(j * 2.76),
        0.738,
        0.49 + 0.203 * cos(i * 2.8 + j),
        0.639,
        [0x42582d, 0x334d23, 0x466233][j],
        8,
        5,
      )
  tree(g, -4379.2, 4409.23, 15.817, 871)
}

// Vic Johnston Community Centre. The low entrance ranges straddle the
// forecourt. Above them the curved roof of the ice sheet reaches 162 m.
// Commons 180933516 shows the raised copper fascia and paired entry piers.
function arena(site: Site) {
  const { g, glass } = site,
    a = -0.109,
    f = facade(g, -4154.71, 3434.32, a)
  const ashlar = 0xbfb6a6,
    copper = 0x906a55
  level(site, -4155, 3433, () => {
    const { box, p } = f
    box(0, 2.13, 0, 38.18, 4.641, 73.051, 0x968675, types.brick)
    block(site, f, 0, 0, 38.404, 73.04, 10.99)
    const arch = (j: number, v: number, y = 0) =>
      p(19.369 * sin((j * pi) / 28), 4.349 + 6.518 * cos((j * pi) / 28) + y, v)
    for (let i = -14; i < 14; i++) {
      g.quad(arch(i, -36.85), arch(i + 1, -36.85), arch(i + 1, 36.85), arch(i, 36.85), aluminium, types.panel)
      for (const s of both)
        g.tri(arch(i, s * 36.521), arch(i + 1, s * 36.521), p(0, 4.361, s * 36.521), grey, types.panel)
      for (let v = -36.57; v < 37; v += 4.31)
        g.quad(
          arch(i, v, 0.041),
          arch(i + 1, v, 0.041),
          arch(i + 1, v + 0.103, 0.041),
          arch(i, v + 0.103, 0.041),
          steel,
        )
    }
    for (let j = 0; j < 19; j++) box(19.22, 2.119, -34 + j * 3.709, 0.333, 4.381, 0.141, stone)
    // Recessed entrance between the arena and multipurpose wing.
    box(-23.43, 1.932, 0.315, 8.819, 4.17, 71.542, 0x8c8477, types.brick)
    box(-23.442, 4.117, 0.315, 9.238, 0.304, 72.911, 0x929692, types.roofing)
    block(site, f, -23.43, 0.315, 8.819, 71.54, 4.298)
    const wall = face(g, f, -27.88, -15.528, a + turn)
    for (let i = -2; i < 3; i++)
      wall.box(i * 5.947, 2.178, -0.061, 2.847, 2.229, 0.135, 0x55717b, types.mirror)
    wall.sign(202, -0.784, 3.694, -0.138, 9.132, 0.656)
    const northWing = facade(g, -4185.89, 3447.667, -0.108)
    northWing.box(0, 1.916, 0, 17.46, 4.215, 32.02, 0x9f9282, types.brick)
    northWing.box(0, 4.149, 0, 17.56, 0.307, 32.11, 0x9a9892, types.roofing)
    block(site, northWing, 0, 0, 17.46, 32.04, 4.303)
    const southWing = facade(g, -4171.06, 3391.139, 0.069)
    southWing.box(0, 2.215, 0, 43.79, 4.687, 8.335, 0x9f9282, types.brick)
    southWing.box(0, 4.659, 0, 44.012, 0.37, 8.733, grey, types.roofing)
    block(site, southWing, 0, 0, 43.79, 8.335, 4.86)
  })
  const canopy = facade(g, -4193.87, 3411.208, turn + 0.018)
  level(site, -4191, 3412, () => {
    canopy.box(0, 4.01, 0, 35.954, 0.182, 6.107, 0x715040, types.panel)
    canopy.box(0, 4.152, 0, 36.156, 0.125, 6.28, 0x99958c, types.roofing)
    block(site, canopy, 0, 0, 36.18, 6.29, 4.27, 3.84)
    for (let i = -2; i <= 2; i++) {
      const u = i * 6.574
      canopy.box(u, 3.842, 0, 0.176, 0.15, 6.14, dark)
      canopy.box(u, 3.71, 0, 0.133, 0.111, 6.04, 0x555655)
      for (const s of both) {
        const v = s * 2.411
        canopy.box(u, 1.055, v, 0.836, 2.118, 0.859, ashlar, types.limestone)
        canopy.box(u, 2.964, v, 0.15, 1.993, 0.167, bronze)
        block(site, canopy, u, v, 0.836, 0.86, 3.99)
        g.rod(canopy.p(u, 1.986, v), canopy.p(u, 3.781, v - 1.189 * s), 0.069, bronze, 5)
        canopy.box(u + 1.37, 3.812, s * 1.21, 0.166, 0.263, 0.166, bronze)
        canopy.box(u + 1.37, 3.672, s * 1.21, 0.153, 0.051, 0.154, warm, types.glow)
      }
    }
  })
  g.ground(-4191.09, 3411.129, 13.424, 36.93, 0.092, 0xc7c1b9, types.pavers, 0.012)
  for (const [x, z, b, h] of [
    [-4195.581, 3432.2, turn + 0.054, 6.23],
    [-4193.012, 3389.73, turn - 0.063, 7.379],
  ]) {
    level(site, x, z, () => {
      const lobby = facade(g, x, z, b),
        { box } = lobby
      const u = z > 3420 ? 4.741 : -4.741
      box(0, 2.13, 9.131, 7.883, 4.59, 10.52, ashlar, types.limestone)
      block(site, lobby, 0, 7.006, 7.891, 14.47, h)
      const sx = Math.sign(u)
      box(-1.987 * sx, (h - 1.29) / 2, 1.967, 3.973, h - 1.29, 4.034, 0xc0bbb1, types.limestone)
      box(0, h - 1.707, 1.917, 7.948, 0.713, 4.03, 0xc0bbb1, types.limestone)
      box(1.934 * sx, 2.016, 3.809, 3.873, 4.156, 0.232, 0xc69c6c)
      box(1.942 * sx, 4.31, 1.934, 3.891, 0.124, 4.052, 0xb6906b)
      for (const q of [1.016, 2.972]) {
        box(q * sx, 4.211, 1.521, 0.431, 0.107, 0.414, warm, types.glow)
        box(q * sx, 2.807, 3.651, 0.111, 2.519, 0.131, bronze)
      }
      box(1.912 * sx, 2.921, 3.665, 3.812, 0.111, 0.13, bronze)
      box(1.412 * sx, 0.559, 2.819, 2.683, 1.091, 0.632, 0x8e5e43)
      box(1.412 * sx, 1.131, 2.819, 2.743, 0.098, 0.742, ivory)
      box(3.943 * sx, 2.736, 8.51, 0.189, 5.528, 11.029, 0xc0bbb1, types.limestone)
      box(0, h - 1.832, 7.132, 7.927, 1.533, 14.312, ashlar, types.limestone)
      box(0, h - 0.282, 7.101, 8.746, 0.596, 15.13, copper, types.panel)
      box(0, h + 0.066, 7.102, 8.934, 0.113, 15.344, grey, types.roofing)
      box(0, h - 1.084, 7.109, 7.91, 1.284, 14.159, 0x40535a, types.mirror)
      for (const s of both) {
        box(s * 3.965, h - 1.127, 7.103, 0.124, 1.336, 14.14, dark)
        const side = face(g, lobby, 3.982 * s, 7.2, b - s * turn)
        side.box(0, h - 1.064, 0, 14.12, 1.223, 0.111, 0x455355, types.mirror)
        for (let j = -3; j <= 3; j++) side.box(j * 2.162, h - 1.079, -0.081, 0.087, 1.316, 0.132, dark)
      }
      // Offset glazed corner and timber soffit connect directly to the colonnade.
      box(1.99 * sx, 2.858, -0.313, 3.752, 0.096, 0.155, dark)
      box(1.99 * sx, 3.745, -0.315, 3.751, 0.092, 0.156, dark)
      windowWall(g, glass, lobby, 1.99 * sx, 0.151, 4.198, -0.259, 3.741, 3, dark, tealGlass)
      box(-1.08 * sx, 2.657, -0.125, 1.473, 3.732, 0.193, 0x52666b, types.mirror)
      box(-1.08 * sx, 2.649, -0.245, 1.311, 3.612, 0.051, 0xd7ac76)
      box(-1.08 * sx, 2.655, -0.289, 1.518, 0.084, 0.059, dark)
      const door = face(g, lobby, 4.019 * sx, 4.621, b - sx * turn)
      windowWall(g, glass, door, 0, 0.083, 4.237, -0.061, 7.311, 6, bronze)
      swing(g, glass, door, 0, -0.182, 2, 1.098, 2.674)
      door.sign(202, 0, 3.199, -0.177, 4.98, 0.554)
      for (const v of [-0.21, 3.711]) box(sx * 3.881, 2.49, v, 0.298, 4.972, 0.247, bronze)
      const apron = 2.65 * sx
      for (let j = 0; j < 5; j++)
        box(apron + (j - 2) * 2.734, 0.473, -0.345, 2.711, 0.997, 0.746, 0xb9b8b7, types.concrete)
      box(apron, 1.012, -0.345, 13.745, 0.129, 0.838, concreteTrim)
      block(site, lobby, apron, -0.345, 13.744, 0.844, 1.078)
    })
  }
  for (const z of [3398.144, 3411.736, 3424.618]) {
    bench(g, -4186.321, z, turn)
    g.cylinder(-4195.199, 0.015, z, 0.39, 1.06, 0x5b5e58, 8, 0.434)
    g.cylinder(-4195.199, 1.063, z, 0.486, 0.092, steel, 8)
  }
}
const concreteTrim = 0xbcbebf

function pool(site: Site) {
  const { g, glass } = site,
    f = facade(g, -4152.864, 3370.354, -0.139)
  level(site, -4153, 3370, () => {
    f.box(0, 1.694, 0, 12.74, 3.682, 32.741, 0x987862, types.brick)
    block(site, f, 0, 0, 12.741, 32.741, 6.055)
    hip(g, f, 13.58, 33.589, 3.713, 2.016, 0x849294, 6.61)
    for (const s of both) {
      const w = face(g, f, s * 6.45, -4.231, -0.139 - s * turn)
      w.sign(203, 0, 3.037, -0.142, 4.216, 0.535)
      swing(g, glass, w, 0, -0.156, 2, 1.148, 2.482)
      for (const j of [-1, 1, 2]) w.box(j * 4.312, 2.29, 0, 3.486, 0.967, 0.185, tealGlass, types.mirror)
    }
  })
  // City outdoor pool. White coping, lane lines and fenced perimeter.
  const a = -0.109,
    p = facade(g, -4137.42, 3374.439, a),
    { box } = p
  g.ground(-4137.42, 3374.439, 18.516, 30.64, 0.086, 0xd3cbb8, types.concrete, a)
  g.ground(-4137.42, 3374.439, 13.178, 25.63, 0.11, ivory, types.paving, a)
  g.ground(-4137.42, 3374.439, 12.538, 25.11, 0.132, 0x59b5ca, types.water, a)
  block(site, p, 0, 0, 12.54, 25.116, 0.155)
  for (let j = -2; j < 3; j++) {
    box(j * 2.106, 0.162, 0, 0.041, 0.037, 24.911, ivory)
    for (const s of both) box(j * 2.106, 0.182, s * 11.228, 0.077, 0.073, 2.275, 0xb7332f)
  }
  for (const s of both)
    for (const [u, v, len, b] of [
      [s * 8.22, 0, 30.21, turn],
      [0, s * 15.11, 16.428, 0],
    ]) {
      const wall = face(g, p, u, v, a + b)
      g.quad(
        wall.p(-len / 2, 0.118, 0),
        wall.p(len / 2, 0.118, 0),
        wall.p(len / 2, 1.967, 0),
        wall.p(-len / 2, 1.967, 0),
        0x47574c,
        types.fence,
        len,
        1.81,
      )
      for (let j = 0; j <= Math.round(len / 3); j++)
        wall.box((j / Math.round(len / 3) - 0.5) * len, 0.99, 0, 0.088, 2.027, 0.085, 0x50605b)
      wall.box(0, 1.973, 0, len, 0.082, 0.099, 0x50605b)
    }
  for (const [x, z] of [
    [-4116.34, 3343.01],
    [-4111.73, 3320.307],
  ]) {
    const f = facade(g, x, z, -0.184)
    g.ground(x, z, 14.05, 12.524, 0.061, 0xd5bf8c, types.paving, -0.184)
    for (const s of both) {
      f.box(s * 1.963, 1.411, 0, 2.488, 0.21, 2.478, 0x254d7c)
      for (const u of both)
        for (const v of both) f.box(s * 1.963 + u, 1.677, v, 0.124, 3.317, 0.124, 0xb54f3a)
      hip(g, face(g, f, s * 1.963, 0, -0.184), 2.87, 2.87, 3.316, 0.647, green, 1.42)
      g.quad(
        f.p(s * 1.963 - 0.476, 1.462, 1.07),
        f.p(s * 1.963 + 0.476, 1.462, 1.07),
        f.p(s * 1.963 + 0.476, 0.271, 3.967),
        f.p(s * 1.963 - 0.476, 0.271, 3.967),
        0xe5a643,
      )
      block(site, f, s * 1.963, 0, 2.46, 2.46, 3.881)
    }
    f.box(0, 1.349, 0, 2.121, 0.192, 1.266, green)
  }
}

function pitches({ g }: Site) {
  const a = -0.155,
    park = facade(g, -4221.16, 3121.51, a),
    { box } = park
  g.ground(-4221.16, 3121.51, 55.86, 104.087, 0.031, 0x84a44e, types.lawn, a)
  for (const s of both) {
    box(s * 26.611, 0.064, 0, 0.17, 0.031, 101.057, ivory)
    box(0, 0.064, s * 50.48, 53.329, 0.031, 0.15, ivory)
    box(0, 0.064, s * 34.381, 39.653, 0.03, 0.143, ivory)
    box(0, 2.443, s * 50.418, 7.41, 0.114, 0.116, chalk)
    for (const b of both) {
      box(b * 19.797, 0.064, s * 42.312, 0.141, 0.03, 16.782, ivory)
      box(b * 3.661, 1.224, s * 50.418, 0.114, 2.464, 0.114, chalk)
    }
    g.quad(
      park.p(-3.647, 2.437, s * 50.453),
      park.p(3.647, 2.437, s * 50.453),
      park.p(3.647, 0.12, s * 52.25),
      park.p(-3.647, 0.12, s * 52.25),
      ivory,
      types.fence,
      7.32,
      2.55,
    )
  }
  box(0, 0.064, 0, 53.3, 0.03, 0.165, ivory)
  for (let i = 0; i < 40; i++) {
    const q = (j: number, r: number) => park.p(r * cos((j * pi) / 20), 0.084, r * sin((j * pi) / 20))
    g.quad(q(i, 9.02), q(i + 1, 9.02), q(i + 1, 9.176), q(i, 9.176), ivory)
  }
  // Baseball diamond on the north side of the football field.
  const diamond = facade(g, -4127.85, 3243.994, -1.662),
    { p } = diamond
  const arc = (j: number, r: number, h: number) => p(r * sin((j * pi) / 48), h, r * cos((j * pi) / 48))
  for (let i = -12; i < 12; i++) {
    g.tri(p(0, 0.051, 0), arc(i, 34.42, 0.051), arc(i + 1, 34.42, 0.051), 0xb78965, types.paving)
    g.quad(
      arc(i, 81.04, 0.021),
      arc(i + 1, 81.04, 0.021),
      arc(i + 1, 81.04, 2.39),
      arc(i, 81.04, 2.39),
      0x475748,
      types.fence,
      5.3,
      2.37,
    )
    g.rod(arc(i, 81.04, 2.39), arc(i + 1, 81.04, 2.39), 0.073, 0xdfaf51, 5, 0.073, false)
  }
  for (const s of both) {
    g.quad(
      p(0, 0.093, 0),
      p(0.185, 0.093, 0),
      p(s * 55.48 + 0.185, 0.093, 55.48),
      p(s * 55.48, 0.093, 55.48),
      ivory,
    )
    diamond.box(s * 12.941, 0.115, 12.941, 0.631, 0.112, 0.627, ivory)
  }
  diamond.box(0, 0.115, 25.882, 0.631, 0.112, 0.627, ivory)
  for (let i = -3; i < 3; i++) {
    const fence = (k: number, h: number) => arc(k * 5, -8.39, h)
    g.quad(
      fence(i, 0),
      fence(i + 1, 0),
      fence(i + 1, 6.28),
      fence(i, 6.28),
      0x53675e,
      types.fence,
      2.69,
      6.28,
    )
    g.rod(fence(i, 0), fence(i, 6.35), 0.088, steel, 5)
  }
}

export function vicJohnston(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  arena(site)
  pool(site)
  pitches(site)
  const f = facade(g, -4215.05, 3317.659, 0.16)
  for (const s of both) f.box(s * 1.47, 0.864, 0, 0.134, 1.711, 0.124, steel)
  f.sign(204, 0, 1.364, -0.153, 3.736, 0.71)
  flag(g, -4195.923, 3449.52, 9.14, 0.68)
  const rng = random(20199)
  for (const [x, z] of [
    [-4173, 3307],
    [-4179, 3312],
    [-4146, 3339],
    [-4123, 3344],
    [-4128, 3313],
    [-4116, 3301],
    [-4125, 3296],
    [-4206, 3481],
    [-4206, 3472],
    [-4206, 3464],
    [-4198, 3458],
    [-4204, 3369],
    [-4182, 3383],
  ]) {
    tree(g, x, z, 6.324 + rng() * 3.62, Math.round(rng() * 8590), false, false)
  }
  for (const [x, z] of [
    [-4196.1, 3449.63],
    [-4172.46, 3330.19],
    [-4129.2, 3351.17],
    [-4122.68, 3317.43],
  ])
    lamp(g, x, z, 4.84)
}
