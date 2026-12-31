// Square One west expansion. The original octagon survives on the site
// of the former Target. The west and NW doors are on Level 1, the north-
// east side is one floor higher where it meets Square One Drive.
// Geometry: OSM 1502742686 and 1289500587. Elevation and detail references:
// Oxford Properties' 2019 Food District opening and Traugott's Rec Room
// exterior, the Cineplex location photograph and Commons 175121881.
import { type Batch, types, cos, sin, tau } from './geometry.ts'
import { facade, silver, chalk } from './architecture.ts'
import { lettering, windowWall, pane, swing, warm, wordmark } from './mall-glass.ts'
import type { World } from './world.ts'
type Face = ReturnType<typeof facade>
const obsidian = 0x242729,
  glass = 0x436275,
  white = 0xe2e0d6,
  iron = 0x343333,
  brick = 0x985e4d,
  steel = 0x949892,
  pi = Math.PI

function solid(world: World, f: Face, l: number, r: number, near: number, far: number, h: number) {
  world.obstacle({
    p: [f.p(l, 0, near), f.p(r, 0, near), f.p(r, 0, far), f.p(l, 0, far)].map(([x, , z]) => [x, z]),
    height: h,
  })
}

// Three rows of individual black sign boxes over perforated metal. The
// bright face and pale edge of each module stand proud of that backing.
function lightbox(g: Batch, f: Face) {
  const { box, p } = f,
    step = 1.163
  const glyphs: Record<string, number[][]> = {
    R: [
      [0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3],
      [2, 3, 4, 0],
    ],
    E: [
      [4, 0, 0, 0, 0, 6, 4, 6],
      [0, 3, 3.6, 3],
    ],
    C: [[4, 5.3, 3, 6, 1.3, 6, 0.35, 5.24, 0, 4.36, 0, 1.57, 0.44, 0.73, 1.35, 0, 3, 0, 4, 0.83]],
    O: [
      [2, 0, 0.78, 0.41, 0, 1.75, 0, 4.25, 0.78, 5.59, 2, 6, 3.22, 5.59, 4, 4.25, 4, 1.75, 3.22, 0.41, 2, 0],
    ],
    M: [[0, 0, 0, 6, 2, 2.66, 4, 6, 4, 0]],
  }
  box(0.097, 7.684, -0.499, 4.89, 5.061, 0.131, 0xbec1c0, types.perforated)
  for (const [j, word] of ['ROOM', 'REC', '  T'].entries()) {
    for (const [i, letter] of [...word].entries()) {
      if (letter === ' ') continue
      const x = -1.716 + i * step,
        y = 6.986 + j * step
      box(x, y, -0.644, 1.167, 1.168, 0.193, 0xede4ce)
      box(x, y, -0.755, 1.083, 1.083, 0.057, 0x141819)
      if (letter === 'T') lettering(g, f, 366, x, y, -0.872, 1.661, 0.471)
      else
        for (const row of glyphs[letter]) {
          const pt = (k: number) => p(x + 0.112 * (row[k] - 2), y + 0.098 * (row[k + 1] - 3), -0.844)
          for (let k = 2; k < row.length; k += 2) g.rod(pt(k - 2), pt(k), 0.056, 0xf3f2e7, 5)
        }
    }
  }
}

function patio(g: Batch, world: World, glazing: Batch | undefined, f: Face) {
  const { box, p } = f
  const floor = 0.686
  // Broad landing and the curved outer steps. The right side is a
  // raised outdoor dining room with a glass wind screen and slatted roof.
  box(4.789, 0.259, -4.493, 21.241, 0.857, 8.493, 0xc7c1b6, types.concrete)
  box(4.789, floor, -4.495, 21.202, 0.057, 8.498, 0xdad5c8, types.pavers)
  for (let i = 0; i < 4; i++) {
    const y = floor - i * 0.152
    const end = (j: number, v: number, h: number) =>
      p(-5.812 + j * 0.622, h, -8.2 - 0.424 * i - 1.186 * sin((pi * j) / 16) + v)
    for (let j = 0; j < 16; j++) {
      g.quad(end(j, 0.819, y), end(j + 1, 0.819, y), end(j + 1, 0, y), end(j, 0, y), 0xd9d8cf, types.concrete)
      g.quad(end(j, 0, y), end(j + 1, 0, y), end(j + 1, 0, y - 0.161), end(j, 0, y - 0.161), 0xa4a39e)
    }
  }
  for (const u of [-5.28, 2.31, 3.791]) {
    const v = -8.21 - 1.183 * sin((pi * (5.812 + u)) / 9.952)
    g.rod(p(u, 1.599, v + 0.249), p(u, 0.99, v - 1.61), 0.036, silver, 6)
    g.rod(p(u, 1.599, v + 0.249), p(u, 0.69, v + 0.243), 0.037, silver, 6)
    g.rod(p(u, 0.991, v - 1.612), p(u, 0.08, v - 1.612), 0.037, silver, 6)
  }
  for (const u of [4.239, 9.61, 14.982]) {
    for (const v of [-8.389, -1.257]) box(u, 2.898, v, 0.227, 4.396, 0.256, obsidian)
    box(u, 5.021, -4.815, 0.238, 0.311, 7.497, obsidian)
  }
  for (const v of [-8.393, -1.277]) box(9.627, 5.029, v, 11.039, 0.323, 0.249, obsidian)
  for (let j = 0; j < 27; j++) box(4.496 + j * 0.395, 4.961, -4.816, 0.229, 0.081, 7.163, 0x895734)
  windowWall(g, glazing, f, 9.625, 0.731, 1.788, -8.489, 10.72, 6, iron, 0x9cbbb7)
  for (const u of [4.227, 15.021]) {
    pane(glazing, [p(u, 0.758, -8.491), p(u, 0.758, -1.372), p(u, 1.743, -1.372), p(u, 1.743, -8.491)])
    for (const y of [0.78, 1.74]) box(u, y, -4.907, 0.087, 0.073, 7.197, obsidian)
    for (let j = 0; j < 4; j++) box(u, 1.259, -8.465 + j * 1.798, 0.087, 1.016, 0.098, obsidian)
  }
  for (let i = 0; i < 3; i++) {
    const u = 6.157 + 3.422 * i
    for (const v of [-6.353, -3.315]) {
      box(u, 1.471, v, 1.368, 0.11, 0.833, 0xae774f)
      box(u, 1.038, v, 0.133, 0.714, 0.148, iron)
      for (const s of [-1, 1]) {
        box(u, 1.163, v + 0.829 * s, 0.542, 0.112, 0.463, iron)
        box(u, 1.372, v + 1.038 * s, 0.555, 0.443, 0.061, 0x7f725a)
        for (const t of [-1, 1]) box(u + 0.22 * t, 0.946, v + 0.829 * s, 0.054, 0.472, 0.068, iron)
      }
    }
    const [x, , z] = p(u, 0, -4.685)
    g.cylinder(x, 0.697, z, 0.049, 2.977, obsidian, 6)
    g.cylinder(x, 3.12, z, 1.636, 0.573, 0xdad7cd, 8, 0.056)
    g.cylinder(x, 3.018, z, 1.633, 0.117, 0xc9c3b2, 8)
  }
  for (let j = 0; j < 2; j++) {
    const v = -6.51 + j * 3.157
    box(4.157, 0.989, v, 0.618, 0.61, 3.014, 0x383635)
    for (let k = -2; k <= 2; k++)
      g.ball(
        ...p(4.158, 1.513, v + k * 0.589),
        0.314,
        0.413 + 0.09 * cos(k),
        0.361,
        k % 2 ? 0x546d2a : 0x608036,
        6,
        4,
      )
  }
  solid(world, f, 3.953, 15.143, -8.769, -0.442, 5.201)
  // The landing is raised over vehicle grade. Keep the step edges solid.
  solid(world, f, -5.831, 3.977, -9.467, -0.256, 0.723)
  for (const u of [-6.248, 4.865]) {
    box(u, 2.839, -8.678, 0.109, 5.751, 0.111, silver)
    for (const s of [-1, 1]) {
      const a = u + s * 0.501
      g.rod(p(u, 4.741, -8.632), p(a, 4.593, -8.632), 0.034, silver, 5)
      g.rod(p(a, 4.591, -8.632), p(a, 3.828, -8.632), 0.019, silver, 4)
      g.cylinder(...p(a, 3.442, -8.632), 0.215, 0.389, 0x564535, 8, 0.367)
      for (let j = 0; j < 10; j++)
        g.ball(
          ...p(a + 0.333 * sin(j * 2.4), 3.842 + 0.133 * cos(j), -8.633 + 0.33 * cos(j * 2.4)),
          0.159,
          0.252,
          0.159,
          [0xa92e5d, 0x50682d, 0x713080, 0xf6bece][j % 4],
          5,
          3,
        )
    }
  }
}

function recRoom(g: Batch, world: World, glazing?: Batch) {
  const f = facade(g, 280.15, 556.4, -2.368),
    { p, box } = f
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  box(3.363, 5.194, 0.035, 11.731, 10.39, 0.484, iron)
  box(3.364, 10.379, 0.723, 11.926, 0.186, 2.406, obsidian)
  box(3.38, 2.802, -0.261, 11.511, 4.378, 0.179, 0x27282c)
  for (const u of [-2.351, 9.047]) box(u, 5.261, -0.503, 0.227, 10.343, 0.739, obsidian)
  for (const u of [-1.44, 0.747, 2.943, 5.131, 7.323]) {
    box(u, 2.922, -0.358, 0.281, 3.92, 0.084, 0x594e37, types.glow)
    box(u, 4.39, -0.405, 0.427, 0.202, 0.152, warm, types.glow)
  }
  windowWall(g, glazing, f, 3.354, 0.734, 4.979, -0.731, 11.228, 10, obsidian, 0x699792)
  box(3.347, 3.591, -0.771, 11.411, 0.16, 0.211, obsidian)
  for (let j = 0; j < 4; j++) {
    const u = -1.327 + j * 1.092
    for (const h of [0.856, 3.375]) box(u, h, -0.859, 1.118, 0.179, 0.14, obsidian)
    box(u, 2.12, -0.889, 0.084, 2.611, 0.148, obsidian)
    box(u + (j % 2 ? -0.121 : 0.121), 2.133, -0.987, 0.045, 1.423, 0.057, silver)
  }
  box(3.357, 5.062, -0.765, 11.691, 0.291, 1.283, obsidian)
  box(5.76, 7.701, -0.231, 6.513, 5.219, 0.254, 0x375273, types.mirror)
  windowWall(g, glazing, f, 5.766, 5.267, 10.176, -0.589, 6.409, 5, obsidian, 0x67869d)
  for (let j = 0; j < 4; j++) box(5.766, 5.423 + j * 1.441, -0.629, 6.473, 0.092, 0.186, obsidian)
  lightbox(g, f)
  box(3.548, 5.62, -0.924, 11.328, 0.667, 0.186, 0x292827)
  lettering(g, f, 333, 3.549, 5.613, -1.062, 11.339, 0.981)
  // White band with pairs and trios of narrow black battens.
  box(15.219, 6.893, -0.22, 12.236, 3.21, 0.704, white, types.panel)
  for (let i = 0; i < 5; i++)
    for (const t of [-0.253, 0.037, 0.384]) {
      if (i % 2 === 0 && t < 0) continue
      box(9.991 + i * 2.428 + t, 6.897, -0.619, 0.086, 3.205, 0.142, iron)
    }
  box(15.206, 3.064, -0.159, 12.242, 4.618, 0.431, 0x423529)
  windowWall(g, glazing, f, 15.184, 1.037, 5.203, -0.701, 12.197, 10, obsidian)
  for (const h of [2.711, 4.492]) box(15.224, h, -0.754, 12.238, 0.136, 0.218, obsidian)
  for (let j = 0; j < 7; j++) {
    const u = 9.474 + j * 1.892
    box(u, 4.457, -0.421, 0.045, 1.596, 0.048, iron)
    box(u, 3.629, -0.421, 0.313, 0.194, 0.326, warm, types.glow)
  }
  // Charcoal display bays on the link to Entrance 7.
  box(-12.022, 5.29, 0.241, 18.79, 10.596, 1.108, 0x444341, types.panel)
  box(-12.029, 10.643, 0.941, 18.881, 0.22, 3.742, 0x777572)
  box(-11.911, 3.148, -0.339, 18.144, 5.051, 0.226, 0x546166, types.mirror)
  windowWall(g, glazing, f, -11.903, 0.831, 5.56, -0.873, 18.081, 10, obsidian)
  for (let i = -2; i <= 2; i++) {
    const u = -11.953 + i * 3.503
    box(u, 2.984, -0.513, 2.424, 3.684, 0.094, i % 2 ? 0x92563d : 0x63573d)
    g.rod(p(u - 1.102, 1.396, -0.582), p(u + 1.132, 4.62, -0.582), 0.141, i % 2 ? 0xbfa395 : 0xdd9f5b, 4)
    box(u, 3.128, -0.699, 0.661, 0.083, 0.091, warm, types.glow)
  }
  patio(g, world, glazing, f)
  solid(world, f, -21.418, 21.279, -0.739, 0.621, 10.667)
  g.foundation(first, 275.8, 561)
  glazing?.foundation(gf, 275.8, 561)
}

function northernReturn(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const f = facade(g, 246.52, 571.2, pi - 0.00542),
    { p, box } = f
  box(0, 5.228, 0.037, 36.941, 11.212, 0.894, 0x282b30, types.panel)
  box(0, 10.856, 1.251, 37.133, 0.177, 3.687, iron)
  for (let i = 0; i < 7; i++) {
    const u = -16.396 + i * 3.267
    box(u, 4.475, -0.511, 2.756, 4.246, 0.201, 0x513922)
    box(u, 4.344, -0.657, 1.627, 0.122, 0.075, warm, types.glow)
    windowWall(g, glazing, f, u, 2.355, 6.621, -0.828, 2.912, 3, obsidian, 0x6c9198)
    for (const h of [2.327, 3.371, 4.437, 5.486, 6.581]) box(u, h, -0.891, 2.956, 0.077, 0.16, obsidian)
  }
  for (const y of [2.207, 6.728]) box(-6.587, y, -0.756, 23.636, 0.252, 0.709, iron)
  lettering(g, f, 334, -7.536, 8.319, -0.679, 15.89, 1.386)
  box(10.596, 5.214, -0.596, 10.81, 8.304, 0.612, 0x5b595a)
  box(10.596, 5.234, -0.953, 9.702, 7.304, 0.162, 0x4b322e)
  for (let i = 0; i < 12; i++) {
    const t = (tau * i) / 12
    g.rod(
      p(10.626 + 1.813 * sin(t), 5.295 + 1.68 * cos(t), -1.09),
      p(10.626 + 3.421 * sin(t), 5.295 + 3.327 * cos(t), -1.09),
      0.143,
      i % 2 ? 0xe7a350 : 0x9a5040,
      4,
      0.05,
    )
  }
  lettering(g, f, 334, 10.574, 5.14, -1.146, 6.127, 0.851)
  // The tall three-light corner of La Carnita is just around the return.
  box(17.186, 6.441, -0.214, 3.087, 13.12, 0.917, brick, types.brick)
  solid(world, f, -18.39, 18.4, -0.689, 0.176, 10.979)
  g.foundation(first, 255.6, 571.2)
  glazing?.foundation(gf, 255.6, 571.2)
}

function lowerEntrance(g: Batch, world: World, glazing?: Batch) {
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const f = facade(g, 197.849, 522.184, pi / 2 - 0.0176),
    { box } = f
  // Way 6551008378 opens into the down escalators at the back of the food
  // hall. A deep shadowed entrance continues the folded silver fascia.
  box(0, 7.192, 0.482, 36.642, 14.474, 1.371, 0x574f4d, types.panel)
  box(-0.114, 9.927, -0.43, 36.014, 7.328, 0.853, 0x777574, types.panel)
  box(0, 13.829, -0.492, 36.228, 0.789, 0.973, white)
  box(0, 6.223, -0.684, 36.276, 0.438, 1.238, 0x8d8983)
  for (let i = 0; i < 23; i++) box(0, 6.652 + i * 0.297, -0.949, 36.039, 0.212, 0.276, 0xbab9b4)
  for (let i = -7; i <= 7; i++) box(i * 2.563, 9.833, -1.016, 0.053, 6.719, 0.164, 0x989699)
  box(-0.53, 2.829, -0.222, 34.131, 5.708, 0.251, 0x262a2c)
  box(-1.639, 3.944, -1.48, 12.129, 0.439, 3.241, obsidian)
  for (const u of [-7.362, 4.102]) box(u, 1.877, -2.791, 0.156, 3.759, 0.169, silver)
  swing(g, glazing, f, -1.639, -2.281, 6, 1.148, 3.124)
  windowWall(g, glazing, f, -1.639, 3.314, 3.747, -2.289, 6.973, 6, obsidian)
  for (const u of [-6.211, 2.933]) {
    windowWall(g, glazing, f, u, 0.088, 3.771, -2.264, 2.324, 2, obsidian)
    box(u, 2.067, -1.138, 0.441, 3.648, 0.231, 0x9d8872, types.glow)
  }
  for (const u of [-12.49, 10.474]) {
    box(u, 2.131, -0.53, 7.637, 4.32, 0.372, 0x2f3032, types.panel)
    box(u, 4.394, -1.091, 8.003, 0.247, 1.563, silver)
    for (let j = -2; j <= 2; j++) box(u + 1.421 * j, 2.154, -0.931, 0.118, 4.282, 0.156, black)
  }
  wordmark(g, f, -1.627, 4.872, -2.944, 7.241)
  lettering(g, f, 347, 4.136, 4.811, -2.943, 4.149, 1.24)
  solid(world, f, -7.498, 4.472, -2.461, 0.361, 5.223)
  g.foundation(first, 195, 524)
  glazing?.foundation(gf, 195, 524)
  g.ground(193.584, 523.39, 4.026, 19.332, 0.042, 0xb9b8b2, types.pavers, 0.01)
}
const black = 0x222323
function breakfast(g: Batch, world: World, glazing?: Batch) {
  // Restaurant node 12926819666 faces the parking aisle, south of the
  // service doors. Preserve the short, recessed service bay to the north.
  const first = g.positions.length,
    gf = glazing?.positions.length ?? 0
  const wall = facade(g, 198, 455, pi / 2 - 0.015),
    { box } = wall
  box(-0.311, 5.33, 0.932, 33.662, 10.722, 2.548, 0x9f6e58, types.brick)
  box(-0.311, 10.711, 0.732, 33.882, 0.224, 2.962, 0xd1bca2)
  for (const u of [-12.754, -7.363]) {
    box(u, 2.463, -0.401, 4.827, 4.926, 0.393, 0x464341)
    for (let j = 0; j < 8; j++) box(u, 0.426 + j * 0.548, -0.674, 4.276, 0.531, 0.145, 0x787777)
    for (const s of [-1, 1]) box(u + 2.31 * s, 0.533, -0.986, 0.197, 1.079, 0.199, 0xffb426)
  }
  box(5.626, 4.709, -0.463, 19.422, 9.516, 0.532, 0xdddbcf, types.brick)
  box(5.627, 2.154, -0.809, 18.642, 4.368, 0.371, 0x524335)
  windowWall(g, glazing, wall, 5.618, 0.13, 4.224, -1.226, 18.513, 12, iron, 0x8fb2a6)
  for (const u of [-2.782, 2.121, 8.775, 13.925]) {
    box(u, 2.209, -1.126, 0.373, 4.511, 0.932, 0xdbc8b4, types.brick)
    box(u, 3.447, -1.694, 0.176, 0.186, 0.284, warm, types.glow)
  }
  swing(g, glazing, wall, 5.672, -1.439, 2, 1.201, 2.798)
  wall.sign(370, 5.636, 6.677, -0.813, 12.366, 1.792)
  box(5.618, 4.657, -1.662, 19.369, 0.363, 2.593, 0x424040)
  for (let i = 0; i < 10; i++) box(-2.388 + i * 1.817, 3.661, -1.025, 0.272, 0.277, 0.277, warm, types.glow)
  solid(world, wall, -4.092, 15.431, -1.379, 0.114, 9.477)
  g.foundation(first, 197, 451)
  glazing?.foundation(gf, 197, 451)
}

export function westExpansion(g: Batch, world: World, glazing?: Batch) {
  recRoom(g, world, glazing)
  northernReturn(g, world, glazing)
  lowerEntrance(g, world, glazing)
  breakfast(g, world, glazing)
}
