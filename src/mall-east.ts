// Square One Centre Walk, Kariya Gate and the second-floor entrance
// on the P8 side. References: OSM 28292117, 93220016 and entrance nodes
// 310683892, 1080616525, 1080616054. The different roof and bridge levels
// follow the NRCan surface survey. The southeast elevation also uses the
// public photographs of the Earls patio and Commons image 203957546.
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { facade, silver, chalk } from './architecture.ts'
import { lettering, windowWall, pane, swing, warm, wordmark } from './mall-glass.ts'
import type { World, Point } from './world.ts'
type Face = ReturnType<typeof facade>
const pi = Math.PI,
  white = 0xd7d7d4,
  ally = 0xb0b5b7,
  dark = 0x22262a,
  glass = 0x83bbb5,
  stone = 0xbeb4a6
function solid(
  world: World,
  f: Face,
  l: number,
  r: number,
  v0: number,
  v1: number,
  height: number,
  minHeight = 0,
) {
  world.obstacle({
    p: [f.p(l, 0, v0), f.p(r, 0, v0), f.p(r, 0, v1), f.p(l, 0, v1)].map(([x, , z]) => [x, z]),
    height,
    minHeight,
  })
}

function lantern(g: Batch, world: World, f: Face, glazing?: Batch) {
  const { box, p } = f
  // The lower two levels have angled returns and a recessed bank of
  // doors. The lantern above is square in plan under a round flying roof.
  box(-0.37, 5.48, 13.35, 17.3, 10.98, 1.09, 0xb5a378, types.glow)
  box(-0.37, 5.126, 10.877, 17.17, 0.497, 4.561, white)
  box(-0.37, 6.534, 9.943, 17.17, 0.186, 6.42, 0xedd7a7, types.glow)
  box(-0.37, 0.111, 6.961, 14.024, 0.13, 13.959, 0xbda890, types.pavers)
  for (const t of [-1, 1]) {
    box(-0.37 + t * 7.121, 5.399, 8.127, 0.31, 10.81, 10.211, 0x766e57, types.glow)
    box(-0.37 + t * 3.092, 7.387, 6.704, 5.249, 1.413, 0.156, 0x9aa799)
    box(-0.37 + t * 3.092, 8.141, 6.704, 5.391, 0.113, 0.248, white)
    box(-0.37 + t * 4.281, 6.425, 4.04, 5.366, 0.257, 6.531, white)
    for (const k of [3.188, 6.218]) {
      box(-0.37 + t * k, 5.442, 6.68, 0.247, 10.922, 0.256, white)
      for (const y of [4.817, 10.743]) box(-0.37 + t * k, y, 4.761, 0.74, 0.113, 1.093, warm, types.glow)
    }
  }
  // Couple the two glass returns to the actual corner walls of the wings.
  for (const t of [-1, 1]) {
    const [x, , z] = p(-0.37 + 8.64 * t, 0, 2.279)
    const side = facade(g, x, z, -pi / 4 - t * 0.787)
    windowWall(g, glazing, side, 0, 0.107, 10.559, -0.025, 6.312, 3, ally, glass)
    for (const y of [3.842, 6.537, 9.219]) side.box(0, y, -0.029, 6.301, 0.152, 0.215, ally)
    side.box(0, 11.196, 0.176, 6.512, 1.43, 0.804, white, types.panel)
    for (const u of [-3.108, 3.108]) side.box(u, 5.424, 0.066, 0.383, 10.868, 0.488, white)
    solid(world, side, -3.096, 3.096, 0.059, 3.909, 11.83)
    box(-0.37 + t * 10.815, 5.946, 6.249, 0.435, 11.907, 3.827, stone, types.panel)
    box(-0.37 + t * 9.014, 11.358, 5.962, 4.064, 1.151, 4.284, white, types.panel)
  }
  windowWall(g, glazing, f, -0.37, 4.147, 10.628, 0.048, 12.798, 7, ally, 0x87b4b3)
  for (const h of [6.543, 9.134]) box(-0.37, h, -0.031, 12.82, 0.135, 0.227, ally)
  for (const s of [-1, 1]) box(-0.37 + 6.413 * s, 5.427, 0.007, 0.442, 10.89, 0.48, white)
  box(-0.37, 11.205, 0.131, 13.286, 1.397, 0.68, white, types.panel)
  box(-0.37, 11.926, 4.331, 13.339, 0.193, 8.843, 0xb3b6b7)
  for (const s of [-1, 1]) {
    windowWall(g, glazing, f, -0.37 + 4.843 * s, 0.124, 4.144, 0.104, 2.798, 2, ally)
    box(-0.37 + 4.943 * s, 2.113, 1.572, 1.817, 3.425, 0.345, 0x917352, types.glow)
    box(-0.37 + 4.943 * s, 1.075, 0.869, 1.93, 0.213, 0.94, 0x635140)
  }
  swing(g, glazing, f, -0.37, -0.123, 6, 1.153, 3.144)
  windowWall(g, glazing, f, -0.37, 3.338, 4.061, -0.096, 6.964, 6, ally)
  box(-0.37, 4.319, -0.189, 12.83, 0.64, 0.543, dark)
  f.sign(373, -0.37, 4.322, -0.489, 4.131, 0.559)
  box(-0.37, 4.602, -0.609, 13.114, 0.217, 1.614, ally)
  for (let j = -3; j <= 3; j++) box(-0.37 + j * 1.739, 4.457, -1.103, 0.279, 0.088, 0.259, warm, types.glow)
  box(-5.943, 5.682, -0.263, 1.425, 1.456, 0.483, 0x303d4e)
  lettering(g, f, 368, -5.973, 5.689, -0.584, 6.122, 2.052)
  solid(world, f, -6.856, 6.105, -0.164, 12.573, 18.832)

  const [x, , z] = p(-0.653, 0, 7.525)
  const yaw = -pi / 4
  box(-0.654, 11.903, 7.524, 12.867, 0.381, 12.891, white)
  box(-0.654, 14.811, 7.524, 6.449, 5.826, 6.512, 0x668684, types.mirror)
  for (let i = 0; i < 4; i++) {
    const wall = facade(g, x, z, yaw + (i * pi) / 2)
    windowWall(g, glazing, wall, 0, 11.973, 17.521, -6.311, 12.541, 5, ally, 0x77aaa7)
    wall.box(-6.214, 14.411, -6.227, 0.399, 6.219, 0.396, ally)
    for (const h of [13.501, 15.378, 17.443]) wall.box(0, h, -6.358, 12.721, 0.079, 0.149, ally)
    for (const u of [-4.92, -2.471, 0, 2.471, 4.92])
      wall.box(u, 16.951, -5.016, 0.272, 0.069, 1.864, warm, types.glow)
  }
  g.cylinder(x, 17.303, z, 7.417, 0.613, white, 40, 9.921)
  g.cylinder(x, 17.865, z, 9.994, 0.477, 0xaeb4b4, 40, 9.994, types.panel)
  g.cylinder(x, 18.338, z, 10.042, 0.15, 0xd8d9d6, 40)
  g.cylinder(x, 18.487, z, 9.618, 0.034, 0xadb0ad, 40)
  for (let i = 0; i < 32; i++) {
    const c = cos((i * tau) / 32),
      s = sin((i * tau) / 32)
    g.rod(
      [x + c * 7.432, 17.294, z + s * 7.432],
      [x + c * 9.93, 17.899, z + s * 9.93],
      0.032,
      0x91989b,
      4,
      0.032,
      false,
    )
  }
  for (const a of [-0.177, -pi / 2 - 0.189]) {
    const rim = facade(g, x, z, a)
    wordmark(g, rim, 0, 19.342, -9.418, 11.667)
    for (const s of [-1, 0, 1]) rim.box(s * 3.888, 18.749, -9.347, 0.086, 0.676, 0.103, 0x737779)
  }
}

function skybridge(g: Batch, world: World, f: Face, glazing?: Batch) {
  const { box, p } = f
  // The first 32.7 m span the road, followed by an enclosed landing
  // over P1. The measured section is 159.35 m deck / 163.75 m ridge.
  const span = 32.756,
    length = 38.229,
    floor = 6.536
  box(0, 5.679, -span / 2, 5.282, 1.731, span, 0xb5ab9e, types.concrete)
  box(0, floor, -length / 2, 4.794, 0.087, length, 0xbabcbb, types.paving)
  for (const t of [-1, 1]) {
    const u = t * 2.385
    pane(glazing, [p(u, floor, 0), p(u, floor, -length), p(u, 9.338, -length), p(u, 9.338, 0)], 0x75a4a1)
    for (const y of [5.041, 6.514]) box(t * 2.643, y, -span / 2, 0.111, 0.084, span, 0x86817a)
    for (const y of [6.691, 7.756, 9.268]) box(u, y, -length / 2, 0.131, 0.139, length, 0x799596)
    box(t * 2.129, 7.542, -length / 2, 0.068, 0.076, length, chalk)
    for (let i = 0; i <= 14; i++) {
      const v = (-length * i) / 14
      box(u, 7.975, v, 0.133, 2.827, 0.14, 0x7f9294)
      box(t * 2.128, 7.077, v, 0.059, 1.019, 0.07, silver)
      if (i > 0 && i < 12) box(t * 2.648, 5.666, v, 0.038, 1.702, 0.025, 0x90887f)
    }
    box(t * 1.378, 9.946, -length / 2, 0.126, 0.088, length, warm, types.glow)
  }
  const arch = (j: number, v: number): V => p(2.388 * cos((pi * j) / 8), 9.311 + 1.611 * sin((pi * j) / 8), v)
  for (let j = 0; j < 8; j++) {
    g.quad(
      arch(j, 0),
      arch(j + 1, 0),
      arch(j + 1, -length),
      arch(j, -length),
      0x578b8e,
      types.curtain,
      1.149,
      length,
    )
    for (let i = 0; i <= 14; i++) {
      g.rod(arch(j, (-length * i) / 14), arch(j + 1, (-length * i) / 14), 0.054, 0x839696, 4, 0.054, false)
    }
    if (j % 2 === 0) g.rod(arch(j, 0), arch(j, -length), 0.054, ally, 5, 0.054, false)
    g.tri(p(0, 9.271, -length), arch(j, -length), arch(j + 1, -length), 0x679a99, types.curtain)
  }
  for (const v of [-12.894, -29.714]) {
    const [x, , z] = p(0, 0, v)
    g.cylinder(x, 0, z, 0.494, 4.886, stone, 16)
    g.cylinder(x, 4.344, z, 0.507, 0.53, stone, 16, 1.249)
    world.block(x, z, 0.994, 0.994, 5.413)
  }
  windowWall(g, glazing, f, 0, floor, 9.305, -length, 4.764, 4, ally)
  for (const u of [-0.204, 0.204]) box(u, 7.618, -length - 0.116, 0.038, 0.814, 0.063, silver)
  for (let j = 0; j < 9; j++) box(0, 4.787, -2.437 - 3.36 * j, 0.343, 0.104, 0.354, warm, types.glow)
  solid(world, f, -2.691, 2.691, -length, 0, 11.71, 4.786)
}

function bmo(g: Batch, f: Face, u: number, y: number, v: number, k: number) {
  const { p } = f
  lettering(g, f, 336, u - k * 0.87, y, v, 6.573 * k, 1.437 * k)
  const pt = (a: number, b: number, d = 0) => p(u + k * (1.21 + a), y + k * b, v + d)
  for (let i = 0; i < 24; i++) {
    const q = (j: number) => pt(0.689 * cos((j * tau) / 24), 0.689 * sin((j * tau) / 24))
    g.tri(pt(0, 0), q(i), q(i + 1), 0xc81f35, types.glow)
  }
  const path = [
    [-0.401, -0.099],
    [-0.219, 0.236],
    [0, 0.068],
    [0.233, 0.236],
    [0.396, -0.099],
  ]
  for (let j = 1; j < path.length; j++) {
    const m = (i: number) => pt(path[i][0], path[i][1], -0.023)
    g.rod(m(j - 1), m(j), k * 0.051, chalk, 5)
  }
  g.rod(pt(-0.421, -0.181, -0.026), pt(0.421, -0.181, -0.026), k * 0.044, chalk, 5)
}

function bank(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  // BMO wraps from the edge of the former Bay to the glass restaurant wall.
  const f = facade(g, 510.281, 253.603, -0.798),
    { box } = f
  const blue = 0x06489c
  box(0, 5.051, 0.319, 15.687, 10.102, 1.528, 0xb0b0ac, types.panel)
  box(0, 2.191, -0.647, 15.52, 4.382, 0.593, 0x344254)
  windowWall(g, glazing, f, 0, 0.212, 4.327, -1.065, 15.357, 8, 0x495667, 0x5a7f91)
  for (const u of [-6.641, -2.264, 2.24, 6.657]) {
    box(u, 2.122, -1.273, 0.499, 4.266, 0.847, 0x98988c)
    box(u, 3.983, -1.263, 0.658, 0.731, 0.981, 0xafadab)
  }
  box(0, 5.197, -1.159, 14.394, 2.792, 1.221, blue, types.panel)
  bmo(g, f, 0.083, 5.191, -1.841, 1.164)
  for (let j = -3; j <= 3; j++) box(j * 2.044, 3.754, -1.511, 0.334, 0.077, 0.293, warm, types.glow)
  swing(g, glazing, f, -0.096, -1.216, 4, 0.971, 2.844)
  for (const h of [7.582, 9.826]) box(0, h, -0.498, 15.732, 0.11, 0.191, 0x77777a)
  const corner = facade(g, 501.416, 247.726, -0.012)
  corner.box(0, 5.245, 0.201, 6.726, 10.497, 1.029, blue, types.panel)
  corner.box(0, 2.029, -0.328, 6.585, 4.06, 0.325, 0x283748)
  corner.box(0, 3.674, -0.728, 7.054, 0.37, 0.947, 0x3c454d)
  bmo(g, corner, 0.021, 9.107, -0.418, 1.127)
  solid(world, f, -7.816, 7.832, -1.117, 0.129, 10.267)
  solid(world, corner, -3.401, 3.412, -0.47, 1.001, 10.641)
  g.foundation(first, 510.281, 253.603)
  glazing?.foundation(gf, 510.281, 253.603)
}

function dining(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const ink = 0x201d1e,
    moss = 0x6d7e38
  const tower = facade(g, 518.913, 262.273, -0.797)
  tower.box(0, 6.314, 0.241, 8.131, 12.694, 2.286, ink, types.panel)
  tower.box(0, 12.664, 0.24, 8.211, 0.168, 2.411, dark)
  lettering(g, tower, 48, 0, 10.358, -0.958, 6.641, 3.329)
  lettering(g, tower, 374, 0, 9.361, -1.003, 3.673, 0.381)
  for (let i = -2; i <= 2; i++) tower.box(i * 1.327, 7.131, -1.202, 0.144, 0.151, 0.645, silver)
  swing(g, glazing, tower, 1.396, -0.941, 2, 1.181, 2.911)
  solid(world, tower, -4.083, 4.083, -0.957, 1.012, 12.78)
  const wall = facade(g, 521.29, 270.047, -1.546)
  wall.box(0, 5.76, 0.641, 10.858, 11.52, 1.772, 0x5e5146, types.panel)
  wall.box(0, 2.06, -0.288, 10.77, 4.126, 0.169, 0x493829)
  windowWall(g, glazing, wall, 0, 0.251, 4.173, -0.571, 10.622, 6, dark)
  wall.box(0, 4.409, -0.504, 10.946, 0.381, 0.871, dark)
  // Four broad red parasols and a low timber wind screen surround the patio.
  const f = facade(g, 527.201, 268.53, -0.052),
    { box, p } = f
  box(0, 0.236, 0.962, 10.363, 0.437, 10.146, 0x6c4d39, types.paving)
  for (let j = 0; j <= 3; j++) {
    box(0, 0.617 + j * 0.18, -4.054, 10.378, 0.141, 0.159, 0x523622)
    box(5.132, 0.617 + j * 0.18, 1.109, 0.156, 0.141, 10.144, 0x523622)
  }
  for (const u of [-2.482, 2.482]) {
    for (const v of [-1.354, 3.412]) {
      const [x, , z] = p(u, 0, v)
      g.cylinder(x, 0.446, z, 0.071, 3.627, 0x494441, 6)
      g.cylinder(x, 3.383, z, 2.417, 0.717, 0xbf1e35, 8, 0.097)
      g.cylinder(x, 3.247, z, 2.417, 0.143, 0xa7192b, 8)
      g.cylinder(x, 1.108, z, 0.787, 0.133, 0x9a805e, 10)
      for (const t of [-1, 1]) {
        box(u + t * 1.051, 0.916, v, 0.529, 0.137, 0.592, dark)
        box(u + t * 1.272, 1.141, v, 0.114, 0.553, 0.609, dark)
        box(u + t * 1.051, 0.674, v, 0.106, 0.445, 0.174, dark)
      }
    }
  }
  for (let i = -2; i <= 2; i++) {
    box(i * 1.927, 0.426, -4.486, 1.909, 0.871, 0.591, 0x61554b)
    for (let j = -1; j <= 1; j++)
      g.ball(...p(i * 1.927 + 0.55 * j, 1.006, -4.486), 0.43, 0.457, 0.374, j ? moss : 0x7f8740, 7, 4)
  }
  for (const u of [-3.839, -0.186, 3.957]) {
    box(u, 2.626, -3.787, 0.114, 4.93, 0.124, dark)
    box(u, 4.892, -3.773, 0.501, 0.221, 0.483, 0x968177)
    box(u, 4.767, -3.783, 0.447, 0.051, 0.434, warm, types.glow)
  }
  solid(world, f, -5.258, 5.24, -4.781, 6.008, 4.119)
  g.foundation(first, 527.2, 268.53)
  glazing?.foundation(gf, 527.2, 268.53)
  for (const [x, z] of [
    [521.967, 265.917],
    [532.858, 269.62],
    [532.552, 273.877],
  ]) {
    g.cylinder(x, 0, z, 0.084, 2.597, 0x624e41, 6)
    g.ball(x, 3.041, z, 1.55, 2.09, 1.39, 0x486334, 7, 4)
    g.ball(x - 0.796, 2.682, z + 0.588, 1.247, 1.352, 1.281, 0x4d7032, 7, 4)
    world.block(x, z, 0.183, 0.184, 3.72)
  }
}

function trust(g: Batch, world: World, glazing?: Batch) {
  // The two street-facing elevations of TD near the bridge.
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  for (const [x, z, a, w] of [
    [547.181, 297.349, -0.024, 11.226],
    [558.067, 302.903, -0.777, 14.997],
  ]) {
    const f = facade(g, x, z, a),
      { box } = f
    box(0, 6.968, 0.133, w, 5.824, 0.756, 0x839a91, types.panel)
    box(0, 2.169, -0.181, w, 4.338, 0.432, 0x4c5552)
    windowWall(g, glazing, f, 0, 0.165, 4.117, -0.749, w - 0.138, Math.round(w / 1.411), silver, 0x82aca2)
    for (let j = -2; j <= 2; j++) box(1.931 * j, 3.889, -0.547, 0.938, 0.083, 0.266, warm, types.glow)
    box(0, 4.147, -0.529, w + 0.083, 0.224, 0.892, ally)
    f.sign(372, 0.761, 5.329, -0.614, 6.496, 1.183)
    f.sign(223, -3.426, 5.331, -0.648, 1.555, 1.563)
    solid(world, f, -w / 2, w / 2, -0.751, 1.18, 9.731)
  }
  g.foundation(first, 548.211, 297.44)
  glazing?.foundation(gf, 548.211, 297.44)
}

export function link(g: Batch, world: World, door: Point, glazing?: Batch) {
  const f = facade(g, door[0], door[1], -pi / 4)
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  lantern(g, world, f, glazing)
  skybridge(g, world, f, glazing)
  g.foundation(first, ...door)
  glazing?.foundation(gf, ...door)
  bank(g, world, glazing)
  dining(g, world, glazing)
  trust(g, world, glazing)
}

// Way 1502742670 is a long elliptical brow. The recessed wall on its
// centreline (2667–2669) is a separate straight row of doors. The pavement
// along the covered frontage remains usable to both sides.
export function entranceNine(g: Batch, world: World, door: Point, glazing?: Batch) {
  const f = facade(g, ...door, -2.36),
    { box, p } = f
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const oval = world.city.mallParts.find((w) => w.id === 1502742670)!
  g.polygon(oval, 4.138, 0x959da1, types.panel, 3.813)
  g.polygon(oval, 5.969, 0xc7cbca, types.panel, 5.639)
  g.polygon(oval, 6.013, 0xb4b5b3, types.roofing)
  world.obstacle({ ...oval, minHeight: 3.816, height: 6.132 })
  for (let i = 0; i < oval.p.length; i++) {
    const [x, z] = oval.p[i],
      [a, b] = oval.p[(i + 1) % oval.p.length]
    pane(
      glazing,
      [
        [x, 4.117, z],
        [a, 4.117, b],
        [a, 5.657, b],
        [x, 5.657, z],
      ],
      0x7bb5ba,
    )
    g.rod([x, 4.083, z], [x, 5.728, z], 0.052, ally, 4, 0.052, false)
    g.rod([x, 4.151, z], [a, 4.151, b], 0.051, silver, 4, 0.051, false)
    g.rod([x, 5.596, z], [a, 5.596, b], 0.051, silver, 4, 0.051, false)
  }
  box(0.357, 4.776, 2.823, 5.946, 9.552, 1.798, 0x5a625f, types.panel)
  box(0.357, 7.661, 1.921, 5.713, 3.459, 0.372, 0x587d87, types.mirror)
  windowWall(g, glazing, f, 0.355, 6.066, 9.291, 1.592, 5.649, 4, silver, 0x88adc3)
  box(0.357, 9.529, 2.817, 6.312, 0.239, 2.748, white)
  for (const s of [-1, 1]) box(0.355 + 2.922 * s, 7.645, 1.667, 0.211, 3.395, 0.391, white)
  lettering(g, f, 340, 0.341, 7.683, 1.41, 11.703, 4.252)
  box(0.36, 2.611, 2.809, 8.331, 5.224, 1.378, 0x403c30)
  for (const s of [-1, 1]) {
    const u = 0.361 + s * 3.374
    box(u, 2.703, 1.939, 2.149, 5.406, 0.434, 0x969794, types.panel)
    windowWall(g, glazing, f, u, 0.141, 3.469, 1.574, 1.738, 2)
    box(u, 2.033, 1.651, 1.494, 2.524, 0.061, s > 0 ? 0x854b34 : 0x456038, types.glow)
    box(u, 2.322, 1.589, 1.124, 0.093, 0.051, warm, types.glow)
    box(u, 1.717, 1.596, 0.589, 0.741, 0.063, 0xb69658)
    box(0.36 + s * 4.128, 2.447, 2.839, 0.42, 4.897, 2.398, white)
    const [x, , z] = p(s * 5.481, 0, 2.211)
    g.cylinder(x, 0, z, 0.194, 3.862, silver, 10)
    g.cylinder(x, 0, z, 0.249, 0.792, 0x424546, 10)
    world.block(x, z, 0.438, 0.438, 4.171)
  }
  for (let j = -1; j <= 1; j++) {
    box(0.347 + j * 1.327, 2.239, 1.859, 0.629, 2.663, 0.127, 0xb8935a, types.glow)
    box(0.347 + j * 3.241, 3.761, 0.712, 0.227, 0.076, 0.318, warm, types.glow)
  }
  swing(g, glazing, f, 0.349, 1.631, 4, 1.144, 2.941)
  windowWall(g, glazing, f, 0.349, 3.107, 3.462, 1.633, 4.674, 4, ally)
  box(0.329, 3.581, 1.536, 5.176, 0.397, 0.363, dark)
  lettering(g, f, 342, 0.348, 3.564, 1.302, 3.366, 0.534)
  wordmark(g, f, 0.341, 4.837, -0.256, 7.418)
  solid(world, f, -3.96, 4.639, 1.567, 3.702, 5.44)
  solid(world, f, -2.648, 3.421, 1.537, 3.771, 9.728, 5.371)
  // Pale precast strips along the two one-storey returns.
  for (const [u, w, v] of [
    [-30.921, 39.298, 4.821],
    [22.862, 23.363, 5.454],
  ]) {
    box(u, 2.781, v, w, 5.562, 0.692, 0xb7aea3, types.concrete)
    box(u, 5.47, v - 0.111, w + 0.024, 0.397, 0.827, 0xd1cbc1)
    box(u, 0.747, v - 0.369, w, 1.457, 0.119, 0x7f7064, types.brick)
    const n = Math.round(w / 4.331)
    for (let j = 0; j <= n; j++) {
      const x = u + w * (j / n - 0.5)
      box(x, 2.739, v - 0.411, 0.233, 5.492, 0.249, 0xc9beb1)
      if (j % 3 === 1) box(x, 3.738, v - 0.596, 0.409, 0.12, 0.211, warm, types.glow)
    }
  }
  g.foundation(first, ...door)
  glazing?.foundation(gf, ...door)
  // Narrow covered sidewalk. The centre of the curved service road is
  // only 2.55 m from the outer edge, so keep all posts behind the doors.
  const [x, , z] = p(0.334, 0, 2.146)
  g.ground(x, z, 14.737, 3.836, 0.074, 0xb7ada0, types.pavers, -2.36)
}
