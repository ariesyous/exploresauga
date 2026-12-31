// The surviving inspection building on the Arsenal Lands. The long brick
// block on Lakeshore is the two-storey north range. The publicly used
// South Space is a lower glazed workshop reached from the east courtyard.
// OSM 179710313, NRCan 1 m DTM/DSM and the City's SAIB venue guide, pp. 6–10.
import { facade } from './architecture.ts'
import { type Batch, type V, cos, sin, tau, tint, types } from './geometry.ts'
import { pane } from './mall-glass.ts'
import { bench, tree } from './props.ts'
import { type Point, type World, random } from './world.ts'

const cx = 4528.298,
  cz = -5900.155,
  yaw = Math.PI - 0.06096
const quarter = Math.PI / 2,
  sides = [-1, 1]
const brick = 0x945339,
  cream = 0xefeae2,
  silver = 0xb6bcb9,
  slate = 0x535754,
  iron = 0x35373c,
  stone = 0xc7b9a3,
  blue = 0x0888b4,
  yellow = 0xf4c332
const xz = ([x, , z]: V): Point => [x, z]
type Face = ReturnType<typeof facade>
export const armsBuildings = new Set([179710313, 1326091574])

function block(world: World, f: Face, u: number, v: number, w: number, d: number, h: number, minHeight = 0) {
  const ring = (i: number, j: number) => xz(f.p(u + (i * w) / 2, 0, v + (j * d) / 2))
  world.obstacle({ p: [ring(-1, -1), ring(1, -1), ring(1, 1), ring(-1, 1)], height: h, minHeight })
}
function corners(f: Face, u: number, y: number, v: number, w: number, h: number): [V, V, V, V] {
  const p = (i: number, j: number) => f.p(u + (i * w) / 2, y + (j * h) / 2, v)
  return [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]
}

// Original, simplified silhouettes of wartime workers, in the alternating
// bright window colours visible on the north and courtyard elevations.
function portrait(g: Batch, f: Face, u: number, y: number, v: number, i: number) {
  const [c, mid, shadow] = [
    [0x48c9c7, 0x269baf, 0x275477],
    [0xf177ab, 0x984f8c, 0x563975],
    [0xa2bd58, 0x80a34e, 0x50613c],
    [0x65d6d8, 0x4793b7, 0x304d7f],
    [0xcc86be, 0xa55193, 0x753f76],
  ][i % 5]
  const flip = i % 2 ? 1 : -1
  const q = (x: number, h: number, d: number) => f.p(u + flip * x, y + h, v - d)
  const plane = (points: Point[], d: number, col: number) => {
    for (let n = 2; n < points.length; n++)
      g.tri(q(...points[0], d), q(...points[n - 1], d), q(...points[n], d), col)
  }
  const ellipse = (x: number, h: number, a: number, b: number, d: number, col: number) => {
    const pt = (n: number) => q(x + a * cos((n * tau) / 16), h + b * sin((n * tau) / 16), d)
    for (let j = 0; j < 16; j++) g.tri(q(x, h, d), pt(j), pt(j + 1), col)
  }
  g.quad(...corners(f, u, y, v - 0.032, 1.287, 2.139), c)
  plane(
    [
      [-0.639, -1.069],
      [0.64, -1.069],
      [0.64, 0.256],
      [-0.639, 0.79],
    ],
    0.04,
    mid,
  )
  ellipse(-0.071, 0.134, 0.521, 0.602, 0.048, shadow)
  plane(
    [
      [-0.287, -0.32],
      [0.189, -0.29],
      [0.264, -0.616],
      [0.622, -0.818],
      [0.623, -1.054],
      [-0.626, -1.054],
      [-0.621, -0.744],
      [-0.307, -0.612],
    ],
    0.055,
    shadow,
  )
  plane(
    [
      [-0.209, -0.326],
      [0.176, -0.271],
      [0.217, -0.66],
      [0.051, -0.846],
      [-0.218, -0.604],
    ],
    0.063,
    mid,
  )
  ellipse(0.037, 0.027, 0.345, 0.481, 0.074, c)
  plane(
    [
      [-0.307, 0.135],
      [-0.13, -0.295],
      [0.095, -0.457],
      [-0.138, -0.409],
      [-0.274, -0.205],
    ],
    0.081,
    mid,
  )
  plane(
    [
      [0.118, 0.153],
      [0.219, -0.099],
      [0.087, -0.134],
    ],
    0.081,
    mid,
  )
  for (const dx of [-0.085, 0.208]) {
    ellipse(dx, 0.103, 0.077, 0.028, 0.087, shadow)
    ellipse(dx + 0.018, 0.091, 0.021, 0.029, 0.094, mid)
  }
  plane(
    [
      [0.011, -0.238],
      [0.21, -0.188],
      [0.142, -0.267],
    ],
    0.084,
    shadow,
  )
  plane(
    [
      [-0.445, 0.296],
      [-0.329, 0.694],
      [0.147, 0.893],
      [0.409, 0.754],
      [0.45, 0.546],
      [0.544, 0.42],
      [0.462, 0.33],
    ],
    0.087,
    shadow,
  )
  plane(
    [
      [-0.432, 0.402],
      [-0.09, 0.446],
      [0.179, 0.701],
      [0.392, 0.69],
      [0.454, 0.463],
    ],
    0.091,
    mid,
  )
  if (i % 3 === 1) ellipse(-0.289, 0.711, 0.129, 0.108, 0.1, mid)
  for (const s of sides)
    plane(
      [
        [s * 0.229, -0.548],
        [s * 0.415, -0.718],
        [s * 0.125, -0.982],
        [0.051, -0.856],
      ],
      0.092,
      c,
    )
}
function oldWindow(g: Batch, f: Face, u: number, y: number, v: number, art = -1) {
  const { box } = f
  box(u, y, v - 0.036, 1.379, 2.23, 0.071, 0x6e4333)
  if (art >= 0) portrait(g, f, u, y, v - 0.075, art)
  else {
    g.quad(...corners(f, u, y, v - 0.085, 1.24, 2.117), 0x648191, types.smoked, 1.24, 2.117)
    for (let j = 0; j <= 3; j++) box(u + (j - 1.5) * 0.421, y, v - 0.115, 0.037, 2.183, 0.063, 0xa19a87)
    for (let j = -2; j <= 2; j++)
      box(u, y + j * 0.528, v - 0.117, 1.276, 0.048, 0.074, j === 0 ? iron : 0xa19a87)
  }
  box(u, y - 1.104, v - 0.127, 1.471, 0.112, 0.277, stone)
}

function offices(g: Batch, world: World, f: Face) {
  const { box, p } = f,
    start = g.positions.length
  // All three sections are aligned to the recessed middle façade.
  box(0, 3.633, 7.524, 34.296, 7.448, 15.042, brick, types.brick)
  block(world, f, 0, 7.526, 34.118, 15.056, 7.42)
  for (const s of sides) {
    const u = s * 22.351
    box(u, 3.702, 7.18, 10.712, 7.582, 15.693, brick, types.brick)
    box(u, 7.521, 7.18, 10.849, 0.157, 15.872, 0x938d84)
    block(world, f, u, 7.18, 10.676, 15.681, 7.672)
    for (let j = 0; j < 4; j++) {
      const a = u + (j - 1.5) * 2.119
      const art = s > 0 ? 4 : 0
      oldWindow(g, f, a, 1.986, -0.684, j % 2 === 0 ? art + j : -1)
      oldWindow(g, f, a, 5.658, -0.684, j === 0 || j === 3 ? art + j : -1)
    }
    for (const y of [0.897, 3.092, 4.549, 6.749]) box(u, y, -0.752, 8.055, 0.102, 0.271, stone)
    const edge = facade(g, ...xz(p(s * 27.707, 0, 7.176)), yaw - s * quarter)
    for (let i = 0; i < 5; i++) for (const h of [1.984, 5.648]) oldWindow(g, edge, i * 2.81 - 5.62, h, 0)
  }
  box(0, 7.358, 7.524, 34.211, 0.157, 15.153, 0x9a948d)
  const list = [
    -15.452, -12.995, -10.538, -8.081, -5.624, -3.167, 0.886, 3.31, 5.734, 8.158, 10.582, 13.006, 15.43,
  ]
  for (const [j, u] of list.entries()) {
    oldWindow(g, f, u, 1.986, 0, [0, 1, 3, 5, 7, 9, 12].includes(j) ? j + 6 : -1)
    oldWindow(g, f, u, 5.658, 0, [0, 1, 3, 4, 7, 10, 11].includes(j) ? j + 12 : -1)
  }
  for (const [u, w] of [
    [-9.306, 13.959],
    [8.168, 16.027],
  ])
    for (const y of [0.896, 3.098, 4.554, 6.755]) box(u, y, -0.084, w, 0.119, 0.21, stone)
  // Historic Lakeshore entrance. The public gallery doors are in the side court.
  const x = -1.215
  box(x, 1.409, -0.107, 2.202, 2.798, 0.231, 0x214459)
  for (const s of sides) {
    box(x + s * 0.541, 1.424, -0.246, 1.014, 2.51, 0.084, 0x326385)
    box(x + s * 0.089, 1.11, -0.332, 0.052, 0.286, 0.077, silver)
    box(x + s * 1.225, 1.525, -0.185, 0.231, 3.077, 0.417, stone)
  }
  box(x, 3.107, -0.367, 2.876, 0.199, 0.747, stone)
  box(x, 0.22, -0.548, 3.172, 0.371, 1.137, stone)
  box(x, 0.099, -1.203, 3.772, 0.191, 0.544, stone)
  oldWindow(g, f, x, 5.665, 0)
  f.sign(394, -26.494, 1.483, -0.786, 1.004, 0.4)
  // Two-storey link from the administrative wing to the workshop.
  box(4.042, 3.226, 22.36, 26.196, 6.869, 14.713, 0x87513f, types.brick)
  box(4.042, 6.713, 22.36, 26.391, 0.23, 14.854, 0xd4ccc2)
  block(world, f, 4.042, 22.36, 26.196, 14.713, 6.895)
  const west = facade(g, ...xz(p(17.141, 0, 22.36)), yaw - quarter)
  const east = facade(g, ...xz(p(-9.058, 0, 22.36)), yaw + quarter)
  for (const j of [-2, -1, 0, 1, 2]) {
    for (const edge of [west, east]) {
      oldWindow(g, edge, j * 2.648, 5.115, 0)
      if (edge === west || j < 1) oldWindow(g, edge, j * 2.648, 1.916, 0)
    }
  }
  const south = facade(g, ...xz(p(-18.269, 0, 15.035)), yaw + Math.PI)
  for (let j = -3; j <= 3; j++) {
    oldWindow(g, south, j * 2.573, 5.646, 0, j === -2 || j === -1 || j === 2 ? j + 15 : -1)
    oldWindow(g, south, j * 2.573, 1.991, 0, j % 2 ? j + 12 : -1)
  }
  // Gas service outside the east court, with shut-off and silver meters.
  south.box(-0.426, 1.129, -0.233, 4.473, 0.096, 0.099, 0xc5943a)
  for (const u of [1.142, 1.741]) {
    south.box(u, 0.769, -0.251, 0.095, 1.517, 0.09, iron)
    g.ball(...south.p(u, 1.342, -0.326), 0.227, 0.166, 0.161, slate, 7, 4)
  }
  box(-2.67, 7.713, 7.821, 1.626, 0.611, 1.775, 0x9c9c97)
  for (const [u, v] of [
    [-13.324, 3.681],
    [-20.861, 11.2],
    [8.279, 4.554],
    [15.814, 11.212],
  ])
    g.cylinder(...p(u, 7.397, v), 0.109, 0.672, iron, 7)
  g.foundation(start, ...xz(p(0, 0, 6.81)))
}

// Individual hot-rolled steel glazing bars sit in front of a continuous
// translucent skin. Keep the lights and roof trusses visible inside.
function factoryWindow(g: Batch, glass: Batch | undefined, f: Face, w: number, n: number) {
  const { box } = f,
    low = 0.841,
    top = 4.163
  box(0, 0.361, 0, w, 0.971, 0.407, 0x86503e, types.brick)
  box(0, low, 0, w, 0.087, 0.532, stone)
  box(0, 4.386, 0, w, 0.456, 0.463, cream)
  box(0, 4.662, -0.037, w, 0.146, 0.673, silver)
  const shape = corners(f, 0, (low + top) * 0.5, 0, w, top - low)
  if (glass) pane(glass, shape, 0x9ebbbc)
  else g.quad(...shape, 0x67838a, types.smoked, w, top - low)
  for (let i = 0; i <= n * 8; i++) {
    const post = i % 8 === 0
    box(
      (i / (n * 8) - 0.5) * w,
      2.469,
      -0.038,
      post ? 0.165 : 0.03,
      3.41,
      post ? 0.384 : 0.085,
      post ? cream : silver,
    )
  }
  for (let i = 1; i < 6; i++) box(0, low + ((top - low) * i) / 6, -0.049, w, 0.034, 0.089, 0xc8c9bf)
  for (let i = 1; i < n; i += 3) {
    box(w * (i / n - 0.5), 2.424, -0.294, 0.097, 4.626, 0.112, 0xb9bcb9)
    box(w * (i / n - 0.5), 4.731, -0.291, 0.241, 0.129, 0.266, cream)
  }
}

function exhibit(g: Batch, world: World, f: Face, u: number, v: number, n: number) {
  // Abstract, original colour studies on freestanding exhibition panels.
  const { p, box } = f
  box(u, 1.543, v, 5.309, 2.951, 0.227, 0xf9f6eb)
  for (const s of sides) box(u + s * 2.149, 0.103, v, 0.294, 0.175, 0.937, iron)
  block(world, f, u, v, 5.306, 0.599, 3.053)
  for (const s of sides) {
    const a = v + s * 0.146
    const palette = [0x1a5c78, 0xab5640, 0xd2a851, 0x62816e, 0x294055]
    for (const i of [-1, 0, 1]) {
      const c = (i + 3 * n + (s > 0 ? 4 : 1) + 65) % 5,
        x = u + i * 1.574
      box(x, 1.685, a, 1.268, 1.623, 0.061, 0x473634)
      g.quad(...corners(f, x, 1.685, a + s * 0.04, 1.158, 1.515), palette[c])
      g.tri(
        p(x - 0.567, 0.945, a + s * 0.052),
        p(x - 0.371, 2.371, a + s * 0.052),
        p(x + 0.569, 1.193, a + s * 0.052),
        palette[(c + 2) % 5],
      )
      const disk = (t: number) => p(x + 0.143 + 0.226 * cos(t), 2.106 + 0.226 * sin(t), a + s * 0.067)
      for (let k = 0; k < 14; k++)
        g.tri(p(x + 0.143, 2.106, a + s * 0.067), disk((tau * k) / 14), disk((tau * (k + 1)) / 14), 0xf4e9bf)
      box(x + 0.315, 0.737, a, 0.369, 0.107, 0.057, 0xaaa498)
    }
  }
}

function southSpace(g: Batch, world: World, glass: Batch | undefined, f: Face) {
  const { box, p } = f,
    start = g.positions.length,
    gl = glass?.positions.length ?? 0
  const centre = -0.938,
    depth = 45.325,
    door = -16.118
  // Do not give the entire workshop footprint a collider. The double doors
  // are open, and the public can walk between the columns and exhibits.
  const back = facade(g, ...xz(p(centre, 0, 61.04)), yaw + Math.PI)
  factoryWindow(g, glass, back, 56.062, 16)
  block(world, f, centre, 61.045, 56.135, 0.445, 4.73)
  for (const [u, s] of [
    [-28.925, -1],
    [27.077, 1],
  ]) {
    const side = facade(g, ...xz(p(u, 0, depth)), yaw - s * quarter)
    factoryWindow(g, glass, side, 31.46, 9)
    block(world, f, u, depth, 0.445, 31.478, 4.73)
    // Paired exit doors in a reinforced projecting frame.
    side.box(-4.57, 1.582, 0, 2.827, 3.096, 0.791, 0x776e64)
    for (const j of sides) {
      side.box(-4.57, 1.588, j * 0.419, 2.537, 2.915, 0.087, 0xdad5c1)
      for (const dir of sides) {
        side.box(-4.57 + dir * 0.627, 1.924, j * 0.476, 0.945, 0.633, 0.063, 0x495854, types.smoked)
        side.box(-4.57 + dir * 0.621, 1.233, j * 0.535, 1.085, 0.102, 0.077, slate)
      }
      side.box(-4.57, 1.564, j * 0.477, 0.049, 2.886, 0.053, slate)
      side.box(-4.57, 3.126, j * 0.504, 0.627, 0.272, 0.118, 0x51bf6a, types.glow)
    }
  }
  for (const [a, b] of [
    [-28.964, door - 1.109],
    [door + 1.109, 27.113],
  ]) {
    box((a + b) / 2, 2.263, 29.63, b - a, 4.629, 0.44, brick, types.brick)
    block(world, f, (a + b) / 2, 29.63, b - a, 0.467, 4.663)
    box((a + b) / 2, 2.172, 29.878, b - a, 4.317, 0.081, cream, types.plaster)
  }
  box(door, 3.67, 29.63, 2.217, 1.856, 0.44, brick, types.brick)
  block(world, f, door, 29.63, 2.233, 0.438, 4.638, 2.71)
  // Blue doors with three separate lights and the yellow steel surround.
  box(door, 2.641, 29.435, 2.627, 0.296, 0.526, yellow)
  for (const s of sides) {
    box(door + s * 1.122, 1.362, 29.524, 0.27, 2.665, 0.427, yellow)
    box(door + s * 0.987, 1.29, 29.493, 0.092, 2.578, 0.41, iron)
    const leaf = facade(g, ...xz(p(door + s * 0.978, 0, 28.87)), yaw + s * quarter)
    const { box: l } = leaf
    for (const h of [0.174, 0.919, 1.637, 2.359]) l(0, h, 0, 0.984, 0.213, 0.084, blue)
    for (const t of sides) l(t * 0.42, 1.251, 0, 0.146, 2.441, 0.108, blue)
    for (const m of [0.558, 1.281, 2.016]) {
      const pts = corners(leaf, 0, m, 0, 0.729, 0.598)
      if (glass) pane(glass, pts, 0xabcccb)
      else g.quad(...pts, 0x5c858d, types.smoked)
    }
    for (const t of sides) l(s * 0.337, 1.079, t * 0.099, 0.076, 0.258, 0.06, 0xf0c172)
    block(world, f, door + s * 0.978, 28.876, 0.141, 1.113, 2.518)
  }
  box(door, 2.897, 29.103, 0.227, 0.133, 0.398, iron)
  g.cylinder(...p(door, 2.606, 28.911), 0.187, 0.218, iron, 9, 0.113)
  g.cylinder(...p(door, 2.594, 28.911), 0.148, 0.039, 0xffdc97, 8, 0.155, types.glow)
  f.sign(393, door - 3.833, 2.271, 29.303, 4.491, 1.094)
  box(door + 1.546, 1.422, 29.313, 0.297, 0.282, 0.171, 0x1e6995)
  // Venue specifications give a 14 ft ceiling, 13 ft exposed beams and
  // pendants at 10 ft. Daylight also enters through the long centre light.
  g.ground(...xz(p(centre, 0, depth)), 56.072, 31.464, 0.106, 0x85817b, types.plain, yaw)
  for (const s of sides) {
    box(centre, 4.437, depth + s * 8.566, 56.126, 0.323, 14.313, 0xa49e94)
    box(centre, 4.273, depth + s * 8.566, 55.946, 0.102, 14.311, 0xe0dbd2)
    box(centre + s * 23.17, 4.437, depth, 9.719, 0.319, 3.09, 0xd4d1c9)
    const light = (u: number, v: number, h: number) => p(centre + u, h, depth + v)
    const win: [V, V, V, V] = [
      light(-18.434, s * 1.48, 4.58),
      light(18.434, s * 1.48, 4.58),
      light(18.434, 0, 5.206),
      light(-18.434, 0, 5.206),
    ]
    if (glass) pane(glass, win)
    else g.quad(...win, 0x96aaae, types.smoked, 36.788, 1.47)
    g.tri(
      light(s * 18.434, -1.512, 4.555),
      light(s * 18.434, 1.512, 4.555),
      light(s * 18.434, 0, 5.198),
      silver,
    )
    for (let i = -12; i <= 12; i++)
      g.rod(light(1.532 * i, s * 1.49, 4.586), light(1.532 * i, 0, 5.214), 0.051, cream, 5, 0.051, false)
    box(centre, 4.581, depth + s * 1.504, 36.936, 0.227, 0.182, cream)
  }
  block(world, f, centre, depth, 55.979, 31.435, 4.863, 4.271)
  for (let i = 0; i <= 8; i++) {
    const u = centre + (i - 4) * 6.544
    box(u, 4.087, depth, 0.146, 0.27, 30.937, cream)
    for (const j of [-1, 1]) {
      const v = depth + j * 7.673
      box(u, 2.033, v, 0.186, 4.013, 0.212, 0xf1efe7)
      box(u, 0.138, v, 0.424, 0.26, 0.401, 0xbdb8aa)
      box(u, 3.779, v, 0.415, 0.24, 0.411, 0xe9e6d8)
      block(world, f, u, v, 0.243, 0.253, 4.073)
    }
    for (let j = -2; j <= 2; j++) {
      const v = depth + j * 6.457
      g.cylinder(...p(u, 3.344, v), 0.023, 0.72, iron, 5)
      g.cylinder(...p(u, 3.09, v), 0.257, 0.282, 0xadaba4, 9, 0.067)
      g.cylinder(...p(u, 3.059, v), 0.223, 0.054, 0xffebbb, 8, 0.201, types.glow)
    }
  }
  for (const s of sides) {
    box(centre, 3.89, depth + s * 7.673, 55.431, 0.227, 0.209, cream)
    box(centre, 3.777, depth + s * 11.885, 54.65, 0.41, 0.72, 0xbcbebc)
    for (let i = -3; i <= 3; i++)
      box(centre + i * 7.353, 3.543, depth + s * 11.885, 1.128, 0.172, 1.031, 0x706f69)
  }
  for (const [i, [u, v]] of [
    [-21.51, 35.24],
    [-8.41, 35.24],
    [4.46, 35.24],
    [17.899, 35.24],
    [-21.51, 49.715],
    [-8.41, 49.715],
    [4.46, 49.715],
    [17.899, 49.715],
    [-15.094, 57.873],
    [-2.115, 57.873],
    [10.933, 57.873],
  ].entries())
    exhibit(g, world, f, u, v, i)
  for (let j = -1; j <= 1; j++) {
    const u = -1 + j * 12.943
    box(u, 0.338, depth, 1.742, 0.557, 1.724, 0xe3e0d4)
    for (let i = 0; i < 3; i++) {
      const axis = i * 0.812 + j * 0.214
      const q = (n: number) =>
        p(
          u + 0.819 * cos((n * tau) / 18) * cos(axis),
          1.547 + 0.867 * sin((n * tau) / 18),
          depth + 0.819 * cos((n * tau) / 18) * sin(axis),
        )
      for (let n = 0; n < 18; n++)
        g.rod(q(n), q(n + 1), 0.061, [0xa5653f, 0x325973, 0xc7aa64][i], 6, 0.061, false)
    }
    block(world, f, u, depth, 1.759, 1.739, 2.513)
  }
  for (const u of [-18.346, -5.253, 7.903, 21.003]) {
    const pt = xz(p(u, 0, 41.573))
    bench(g, ...pt, yaw)
    block(world, f, u, 41.573, 2.166, 0.62, 1.094)
  }
  g.foundation(start, ...xz(p(-7.466, 0, 37.114)))
  glass?.foundation(gl, ...xz(p(-7.466, 0, 37.114)))
}

function court(g: Batch, world: World, f: Face) {
  const { p, box } = f,
    start = g.positions.length
  box(-13.896, 3.238, 27.926, 10.061, 0.279, 3.15, cream)
  box(-10.366, 3.237, 21.145, 2.546, 0.276, 11.586, cream)
  box(-13.527, 4.682, 29.118, 1.224, 9.469, 1.574, brick, types.brick)
  box(-13.527, 9.464, 29.118, 1.376, 0.19, 1.725, stone)
  block(world, f, -13.527, 29.118, 1.233, 1.617, 9.574)
  for (const i of [-1, 1]) box(-11.375, 1.581, 21.19 + i * 5.177, 0.133, 3.267, 0.133, cream)
  g.foundation(start, ...xz(p(-12.71, 0, 26.82)))
  g.ground(...xz(p(-19.855, 0, 22.27)), 21.422, 14.339, 0.071, 0x8c8580, types.plaster, yaw)
  g.ground(...xz(p(-14.045, 0, 21.043)), 9.97, 10.372, 0.094, 0xa6a5a6, types.concrete, yaw)
  g.ground(...xz(p(-30.715, 0, 22.79)), 4.106, 13.14, 0.06, 0x858482, types.plaster, yaw)
  const palette = [0x168dba, 0xcdc628, 0x57a9ba, 0x9bc141, 0xf3cc34]
  let seat = 0
  for (const [u, v] of [
    [-11.534, 17.851],
    [-14.357, 18.27],
    [-17.286, 18.617],
    [-12.646, 21.434],
    [-16.177, 21.667],
    [-10.88, 24.371],
    [-14.527, 24.302],
    [-17.687, 24.123],
  ]) {
    const a = seat++,
      c = palette[a % 5]
    const top = xz(p(u, 0, v))
    g.cylinder(top[0], 0.799, top[1], 0.393, 0.049, 0x797d80, 10)
    block(world, f, u, v, 1.005, 1.002, 0.826)
    for (const angle of [a * 0.681, a * 0.681 + 2.987]) {
      const pu = u + 0.786 * cos(angle),
        pv = v + 0.786 * sin(angle)
      const pos = facade(g, ...xz(p(pu, 0, pv)), yaw + quarter - angle)
      pos.box(0, 0.471, 0, 0.451, 0.062, 0.416, c)
      for (const h of [0.737, 0.84]) pos.box(0, h, 0.213, 0.438, 0.057, 0.056, c)
      for (const s of sides) {
        g.rod(pos.p(s * 0.186, 0.081, -0.211), pos.p(s * 0.186, 0.928, 0.242), 0.019, c, 5)
        g.rod(pos.p(s * 0.186, 0.081, 0.248), pos.p(s * 0.186, 0.471, -0.201), 0.019, c, 5)
      }
      block(world, f, pu, pv, 0.463, 0.452, 0.925)
    }
    for (const s of sides)
      g.rod(p(u - 0.259 * s, 0.087, v - 0.173), p(u + 0.211 * s, 0.799, v + 0.117), 0.025, slate, 5)
  }
  // Side entrance bicycle racks along the north wing.
  for (let i = 0; i < 6; i++) {
    const u = -25.04 + i * 0.738
    const q = (k: number) =>
      p(u, 0.23 + 0.773 * sin((Math.PI * k) / 8), 16.008 + 0.514 * cos((Math.PI * k) / 8))
    for (let j = 0; j < 8; j++) g.rod(q(j), q(j + 1), 0.037, iron, 5, 0.037, false)
  }
  block(world, f, -23.191, 16.011, 4.006, 1.093, 0.965)
}

// Suppress generic park trees inside the workshop and in the landscaped
// fields where the DSM and mapped street trees give a better distribution.
export function armsTrees(x: number, z: number) {
  return (x > 4480 && x < 4589 && z > -5988 && z < -5859) || (x > 4746 && x < 4902 && z > -6130 && z < -5988)
}

function boundary(g: Batch, world: World, a: Point, b: Point, h: number) {
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0]),
    d = Math.hypot(a[0] - b[0], a[1] - b[1])
  const f = facade(g, ...a, yaw)
  const n = Math.round(d / 2.716)
  for (let i = 0; i < n; i++) {
    const u = (d * i) / n,
      v = (d * (i + 1)) / n
    const { p } = f
    g.rod(p(u, 0, 0), p(u, h + 0.106, 0), 0.045, 0x778285, 6)
    g.rod(p(u, h, 0), p(v, h, 0), 0.044, silver, 6)
    g.quad(p(u, 0.042, 0), p(v, 0.042, 0), p(v, h, 0), p(u, h, 0), 0x72797c, types.fence, 3, 1.8)
  }
  block(world, f, d * 0.5, 0, d, 0.091, h)
}

function grounds(g: Batch, world: World, f: Face) {
  const { p } = f
  // Retain the mapped path offset to the historic entrance and access road.
  g.path(
    [
      [4529.473, -5899.612],
      [4528.313, -5879.945],
      [4527.033, -5867.291],
    ],
    2.251,
    0.072,
    0xbbafa0,
    types.concrete,
  )
  g.path(
    [
      [4514.314, -5897.326],
      [4559.571, -5894.073],
      [4566.575, -5892.996],
    ],
    1.714,
    0.073,
    0xb1a99f,
    types.concrete,
  )
  const rng = random(8862)
  for (const [u, v, w] of [
    [-23.371, -1.481, 5.927],
    [-11.317, -1.111, 9.247],
    [8.799, -1.204, 6.633],
    [21.947, -1.376, 8.174],
  ]) {
    g.ground(...xz(p(u, 0, v)), w, 1.131, 0.053, 0x745843, types.plaster, yaw)
    for (let j = 0; j < Math.ceil(w * 2.244); j++) {
      const [x, z] = xz(p(u + (rng() - 0.5) * w, 0, v + rng() * 0.687 - 0.34))
      g.ball(x, 0.274, z, 0.302, 0.174 + rng() * 0.229, 0.301, tint(0x61712e, 0.883 + rng() * 0.338), 6, 4)
      for (let k = 0; k < 2; k++)
        g.ball(
          x + rng() * 0.28 - 0.14,
          0.563 + rng() * 0.104,
          z + rng() * 0.277 - 0.14,
          0.091,
          0.068,
          0.084,
          k ? 0xf2c938 : 0xe29224,
          5,
          3,
        )
    }
  }
  for (const [x, z, h] of [
    [4505.41, -5966.8, 13.407],
    [4499.59, -5962.24, 14.728],
    [4498, -5904.48, 16.229],
    [4498.39, -5912.18, 15.12],
    [4506.67, -5923.5, 15.64],
    [4498.63, -5921.16, 15.221],
    [4498.69, -5929.14, 14.619],
    [4498.9, -5936.28, 14.075],
    [4498.75, -5975.75, 9.63],
    [4492.62, -5973.62, 11.426],
    [4490.09, -5968.92, 9.663],
    [4492.8, -5963.98, 12.475],
    [4491.55, -5958.75, 11.701],
    [4489.08, -5954.58, 12.856],
    [4485.31, -5958.15, 11.192],
    [4487.18, -5963.42, 12.139],
    [4485.05, -5967.56, 10.765],
    [4523.73, -5889, 5.373],
    [4517.34, -5874.6, 13.572],
    [4562.844, -5951.963, 9.774],
    [4563.831, -5940.165, 7.364],
    [4513.682, -5968.356, 12.341],
    [4518.311, -5969.729, 10.457],
  ]) {
    tree(g, x, z, h, Math.round(x - z))
    if (!world.onRoad(x, z, 0.957)) world.block(x, z, h * 0.042, h * 0.042, h * 0.729)
  }
  boundary(g, world, [4479.73, -5985.77], [4484.4, -5892.88], 1.76)
  const shed = facade(g, 4535.216, -5975.341, -0.089)
  shed.box(0, 2.426, 0, 8.415, 5.021, 9.552, brick, types.brick)
  shed.box(0, 4.986, 0, 8.59, 0.327, 9.709, slate)
  shed.box(0, 1.637, -4.814, 2.783, 3.244, 0.147, 0x8b8677)
  for (let j = 1; j < 9; j++) shed.box(0, 0.366 * j, -4.929, 2.567, 0.029, 0.022, 0x4d4b42)
  block(world, shed, 0, 0, 8.415, 9.552, 5.123)
  const garden = facade(g, 4582.64, -5912.221, -0.079)
  for (let i = 0; i < 6; i++)
    for (const s of sides) {
      const u = s * 2.767,
        v = (i - 2.5) * 4.526
      garden.box(u, 0.206, v, 3.802, 0.363, 2.584, 0x896748)
      garden.box(u, 0.405, v, 3.602, 0.066, 2.384, 0x463b31)
      for (let j = 0; j < 10; j++) {
        const q = garden.p(u + rng() * 3.25 - 1.625, 0.505, v + rng() * 1.995 - 0.99)
        g.ball(...q, 0.227, 0.194 + rng() * 0.239, 0.206, tint(0x70904c, 0.786 + rng() * 0.472), 5, 3)
      }
    }
  const sign = facade(g, 4557.216, -5875.462, Math.PI - 0.097)
  sign.box(0, 1.225, 0.032, 4.673, 2.147, 0.178, iron)
  sign.sign(393, 0, 1.519, -0.189, 4.547, 1.438)
  sign.sign(394, 0, 0.467, -0.19, 1.278, 0.458)
  block(world, sign, 0, 0.032, 4.679, 0.191, 2.341)
}

export function smallArms(g: Batch, world: World, glass?: Batch) {
  const f = facade(g, cx, cz, yaw)
  offices(g, world, f)
  southSpace(g, world, glass, f)
  court(g, world, f)
  grounds(g, world, f)
}

// This is separate from the water tower in arsenal.ts. OSM 1326086202
// surveys the skewed fence around its feet. The mown paths and brush are
// deliberately low through the middle of the remediated industrial site.
export function arsenalLands(g: Batch, world: World) {
  const boundaryLine: Point[] = [
    [4823.31, -6018.41],
    [4833.18, -6029.93],
    [4821.71, -6039.76],
    [4811.84, -6028.24],
    [4823.31, -6018.41],
  ]
  for (let i = 1; i < boundaryLine.length; i++)
    boundary(g, world, boundaryLine[i - 1], boundaryLine[i], 1.887)
  g.polygon({ p: boundaryLine.slice(0, -1) }, 0.015, 0x836953, types.lawn)
  const rng = random(43265)
  const meadow: Point[] = [
    [4764, -6000],
    [4892, -6000],
    [4902, -6069],
    [4870, -6128],
    [4790, -6112],
    [4751, -6070],
  ]
  g.polygon({ p: meadow }, -0.009, 0x939455, types.lawn)
  for (let i = 0; i < 545; i++) {
    const x = 4757 + 136 * rng(),
      z = -6001 - 116 * rng()
    if (world.onRoad(x, z, 1.437) || world.blocked(x, z, 0, 0.53)) continue
    const scale = 0.17 + 0.27 * rng() + (z < -6068 ? 0.22 : 0.03)
    const col = tint([0x9b874a, 0x7a7939, 0x987d4d, 0x6d7239][i % 4], 0.823 + rng() * 0.33)
    for (let j = 0; j < 10; j++) {
      const u = x + (rng() - 0.5) * 3.168,
        v = z + (rng() - 0.5) * 2.658,
        r = scale * (0.545 + rng() * 0.631),
        a = rng() * tau
      for (let k = 0; k < 3; k++) {
        const q = a + k * 2.081
        g.tri(
          [u - 0.192 * sin(q), 0.015, v - 0.191 * cos(q)],
          [u + 0.193 * sin(q), 0.014, v + 0.191 * cos(q)],
          [u + 0.23 * cos(q), r, v - 0.265 * sin(q)],
          tint(col, 1 - 0.049 * k),
        )
      }
    }
  }
  for (const [x, z, h] of [
    [4811.68, -6015.43, 10.071],
    [4792.578, -5997.143, 9.476],
    [4801.234, -5994.147, 10.491],
    [4794.726, -6075.052, 12.438],
    [4800.2, -6079.536, 13.948],
    [4789.42, -6086.747, 14.411],
    [4814.486, -6092.413, 13.86],
    [4816.668, -6078.773, 11.864],
    [4798.36, -6108.212, 14.32],
    [4805.146, -6104.774, 12.837],
    [4829.592, -6125.507, 13.48],
    [4850.514, -6124.485, 8.541],
    [4864.129, -6105.917, 7.538],
  ]) {
    if (!world.onRoad(x, z, 1.05)) tree(g, x, z, h, Math.floor(x - z))
  }
  const sign = facade(g, 4836.884, -6055.451, -0.317)
  sign.sign(395, 0, 1.693, -0.114, 2.713, 0.727)
  for (const s of sides) sign.box(s * 1.121, 0.963, 0.139, 0.141, 1.937, 0.124, 0x715034)
  block(world, sign, 0, 0, 2.723, 0.192, 2.087)
}
