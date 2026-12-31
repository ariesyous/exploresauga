// Paul Coffey Park, Flight Garden. The CF-100 plan is OSM 178584824.
// The three ground views in the Commons collection constrain the aircraft
// pitch, stand and tank positions. The new garden postdates those photos.
// Its local axes follow the ridge in the 1 m NRCan DSM where the 13 ft
// letters stand. The second plinth, walks and planting beds were fitted
// to aerial views of the completed site using the letters as a scale.
import earcut from 'earcut'
import { facade } from './architecture.ts'
import { type Batch, type V, cos, sin, tau, tint, types } from './geometry.ts'
import { tree } from './props.ts'
import { random, type Point, type World } from './world.ts'

const alloy = 0xc5cdd1,
  iron = 0x333d45,
  white = 0xf3f4ee,
  red = 0xc62331,
  blue = 0x162c5c,
  stone = 0xbcb8ad,
  black = 0x20232c
const sides = [-1, 1]
const ground = ([x, , z]: V): Point => [x, z]
const zinc = 0x8b979a,
  steel = 0x68747a,
  night = 0x12202e
const ga = Math.PI - 0.766
const garden = (g: Batch) => facade(g, 10881.08, 8441.95, ga)
type Local = (u: number, y: number, v: number) => V

function maple(g: Batch, pt: (a: number, b: number) => V) {
  const leaf = [
    [0, 1],
    [0.21, 0.58],
    [0.4, 0.7],
    [0.34, 0.12],
    [0.57, 0.4],
    [0.62, 0.23],
    [0.94, 0.27],
    [0.83, 0],
    [0.99, -0.06],
    [0.5, -0.51],
    [0.56, -0.64],
    [0.06, -0.55],
    [0.05, -1],
  ]
  for (const s of sides)
    for (let i = 1; i < leaf.length; i++)
      g.tri(pt(0, 0), pt(s * leaf[i - 1][0], leaf[i - 1][1]), pt(s * leaf[i][0], leaf[i][1]), red)
}
function roundel(g: Batch, pt: (a: number, b: number, d: number) => V, r: number) {
  for (const [s, d, c] of [
    [1, 0, blue],
    [0.77, 0.008, white],
  ])
    g.rod(pt(0, 0, d), pt(0, 0, d + 0.009), r * s, c, 26)
  maple(g, (a, b) => pt(0.635 * r * a, 0.635 * r * b, 0.024))
}
function flag(g: Batch, pt: (a: number, b: number, d: number) => V, w: number) {
  for (const [l, h, c] of [
    [-0.5, -0.25, red],
    [-0.25, 0.25, white],
    [0.25, 0.5, red],
  ])
    g.quad(pt(l * w, -w / 4, 0), pt(h * w, -w / 4, 0), pt(h * w, w / 4, 0), pt(l * w, w / 4, 0), c)
  maple(g, (a, b) => pt(0.219 * w * a, 0.219 * w * b, 0.01))
}

// Cross-sections, in local metres. +Z is the nose and +X the starboard wing.
function body(g: Batch, p: Local, sections: number[][], c: number, k = types.paint, n = 22) {
  const rings = sections.map(([v, h, r, ry = r]) =>
    Array.from({ length: n }, (_, j) => {
      const a = (j * tau) / n
      return p(r * cos(a), h + ry * sin(a), v)
    }),
  )
  g.shell(rings, c, k)
}
function mark(
  g: Batch,
  p: Local,
  s: number,
  id: number,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
) {
  const q = (a: number, b: number) => p(u * s, y + b * h * 0.5, v + s * a * w * 0.5)
  g.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), id << 16, types.sign)
}
function base(g: Batch, f: ReturnType<typeof facade>) {
  const { p, box } = f
  box(0, 0.175, 0.65, 3.1, 0.31, 3.62, stone, types.concrete)
  const sections = [
    [0.28, 0.82, 0.52, 1.07],
    [2.37, 0.649, 0.92, 0.653],
    [3.49, 0.908, 1.02, 1.64],
    [4.15, 1.14, 1.04, 1.68],
  ]
  const column = (i: number, a: number, b: number) => {
    const [h, w, v, d] = sections[i]
    return p(a * w, h, v + b * d)
  }
  for (let j = 1; j < sections.length; j++)
    for (const s of sides) {
      g.quad(
        column(j - 1, s, -1),
        column(j - 1, s, 1),
        column(j, s, 1),
        column(j, s, -1),
        0xb0aba0,
        types.concrete,
        2.76,
        1.84,
      )
      g.quad(
        column(j - 1, -1, s),
        column(j - 1, 1, s),
        column(j, 1, s),
        column(j, -1, s),
        0xbfbeb4,
        types.concrete,
        1.49,
        1.84,
      )
      for (let i = -1; i <= 1; i++) {
        const at = (k: number) => {
          const [h, w, v, d] = sections[k]
          return p(s * (w + 0.008), h, v + d * i * 0.57)
        }
        g.rod(at(j - 1), at(j), 0.012, 0x867e72, 4, 0.012, false)
      }
    }
  for (const s of sides) {
    const plaque = (y: number, u: number, v: number) =>
      p(-0.827 + 0.08 * (y - 0.28) - u, y, v + 0.52 + 0.19 * (y - 0.28))
    const quad = (u: number, l: number, h: number, v: number, w: number, c: number) =>
      g.quad(plaque(l, u, v - w), plaque(l, u, v + w), plaque(h, u, v + w), plaque(h, u, v - w), c)
    quad(0.015, 1.05, 1.74, s * 0.323, 0.279, 0xa69766)
    quad(0.029, 1.074, 1.718, s * 0.323, 0.261, 0x38423e)
    for (let j = 0; j < 9; j++)
      quad(0.036, 1.145 + j * 0.052, 1.157 + j * 0.052, s * 0.323, j % 4 ? 0.201 : 0.154, 0x969479)
  }
}

function canuck(g: Batch, world: World) {
  const x = 10863.94,
    z = 8413.55,
    f = facade(g, x, z, Math.PI / 2 - 0.123)
  const start = g.positions.length
  base(g, f)
  const p = (u: number, y: number, v: number) => f.p(u, y + 4.63 + 0.114 * u + 0.1456 * v, v)
  const ring = (v: number, r: number, c: number, h = 0.023) => g.rod(p(0, 0, v), p(0, 0, v + h), r, c, 20)
  const fuselage = [
    [-8.27, 0.03, 0.136, 0.168],
    [-7.98, 0.022, 0.329, 0.267],
    [-6.21, 0.025, 0.526, 0.49],
    [-4.47, 0.01, 0.598, 0.585],
    [-2.08, 0, 0.676, 0.698],
    [0.38, 0, 0.698, 0.73],
    [3.83, 0, 0.713, 0.716],
    [5.33, 0, 0.648, 0.674],
    [6.54, 0, 0.543, 0.56],
    [7.36, 0, 0.477, 0.487],
  ]
  body(g, p, fuselage, alloy)
  body(
    g,
    p,
    [
      [7.36, 0, 0.482],
      [7.68, 0, 0.43],
      [7.86, 0, 0.282],
      [7.94, 0, 0.048],
    ],
    black,
  )
  for (const [v, r] of [
    [-6.21, 0.529],
    [-4.48, 0.6],
    [-4.3, 0.604],
    [-2.04, 0.694],
    [4.28, 0.715],
    [6.65, 0.544],
  ])
    ring(v, r, 0x667176, 0.021)
  // Two seats below a continuous framed canopy.
  body(
    g,
    p,
    [
      [1.86, 0.55, 0.091, 0.058],
      [2.51, 0.619, 0.424, 0.243],
      [3.26, 0.644, 0.529, 0.42],
      [4.41, 0.614, 0.523, 0.448],
      [4.87, 0.59, 0.476, 0.39],
      [5.56, 0.54, 0.169, 0.088],
    ],
    0x405b70,
    types.windscreen,
  )
  for (const [v, r] of [
    [2.88, 0.496],
    [4.74, 0.523],
  ])
    for (let j = 0; j < 12; j++) {
      const pt = (i: number) => p(r * cos((Math.PI * i) / 12), 0.619 + 0.446 * sin((Math.PI * i) / 12), v)
      g.rod(pt(j), pt(j + 1), 0.025, zinc, 5, 0.025, false)
    }
  for (const s of sides) {
    const q = (u: number, y: number, v: number) => p(s * u, y, v)
    const motor = (u: number, y: number, v: number) => p(1.232 * s + u, y, v)
    body(
      g,
      motor,
      [
        [-3.63, 0.04, 0.415, 0.39],
        [-2.37, 0.035, 0.551, 0.55],
        [-0.47, 0.02, 0.617, 0.646],
        [2.35, 0, 0.642, 0.659],
        [4.09, 0, 0.505, 0.524],
      ],
      0xaebdc7,
    )
    g.rod(motor(0, 0, -3.63), motor(0, 0, -3.77), 0.431, iron, 17, 0.411)
    g.rod(motor(0, 0, -3.77), motor(0, 0, -3.79), 0.348, black, 17)
    g.rod(motor(0, 0, 4.08), motor(0, 0, 4.21), 0.52, white, 19, 0.508)
    g.rod(motor(0, 0, 4.21), motor(0, 0, 4.22), 0.451, 0x131922, 19)
    g.rod(motor(0, 0, 4.24), motor(0, 0, 4.46), 0.169, alloy, 10, 0.049)
    // Airfoil, hinged flaps, circular markings and tapered red wingtip tanks.
    for (const a of sides) {
      const c = a === 1 ? alloy : 0x939fa8
      g.quad(
        q(1.31, a * 0.178, -1.55),
        q(8.31, a * 0.041, -0.42),
        q(8.31, a * 0.087, 1.48),
        q(1.31, a * 0.219, 2.33),
        c,
      )
      g.quad(
        q(1.78, a * 0.189, -1.54),
        q(7.47, a * 0.068, -0.563),
        q(7.47, a * 0.084, -0.31),
        q(1.78, a * 0.192, -1.14),
        0xb4bcc4,
      )
      g.quad(
        q(0.13, 1.47 + a * 0.076, -7.84),
        q(3.79, 1.197 + a * 0.035, -7.73),
        q(3.79, 1.21 + a * 0.035, -6.59),
        q(0.13, 1.467 + a * 0.076, -5.84),
        c,
      )
      roundel(g, (u, v, d) => q(5.82 + u, a * (0.172 + d), 0.56 + v), 0.596)
    }
    for (const [v, b, r] of [
      [2.313, 1.461, 0.203],
      [-1.561, -0.426, 0.163],
    ])
      g.rod(q(1.32, 0, v), q(8.28, 0, b), r, alloy, 8, 0.077)
    g.rod(q(0.14, 1.47, -5.84), q(3.79, 1.21, -6.59), 0.076, alloy, 7, 0.041)
    const tank = (u: number, y: number, v: number) => p(8.28 * s + u, y - 0.1, v)
    body(
      g,
      tank,
      [
        [-1.75, 0, 0.036],
        [-0.61, 0, 0.236],
        [0.84, 0, 0.339],
        [2.23, 0, 0.387],
        [3.12, 0, 0.296],
        [3.53, 0, 0.153],
        [3.62, 0, 0.013],
      ],
      0xe83934,
      types.paint,
      16,
    )
    g.rod(tank(0, 0, 3.555), tank(0, 0, 3.685), 0.146, iron, 10, 0.017)
    g.rod(tank(0, 0, -1.75), tank(0, 0, -0.69), 0.038, iron, 8, 0.241)
    // Vertical tail, stripes, rudder seam, Canadian flag and serial.
    const tail = [
      [0.06, -8.09],
      [2.045, -8.09],
      [2.276, -7.99],
      [2.32, -6.73],
      [2.236, -6.55],
      [0.14, -5.29],
    ]
    for (let j = 1; j < tail.length - 1; j++)
      g.tri(
        q(0.105, 0.06, -8.09),
        q(0.105, ...(tail[j] as Point)),
        q(0.105, ...(tail[j + 1] as Point)),
        alloy,
      )
    for (let j = 1; j < tail.length; j++) {
      const [a, b] = tail[j - 1],
        [c, d] = tail[j]
      g.quad(q(0, a, b), q(0.105, a, b), q(0.105, c, d), q(0, c, d), j > 1 && j < 5 ? iron : alloy)
    }
    const band = (a: number, b: number, y: number, h: number, c: number) =>
      g.quad(q(0.116, y, a), q(0.116, y, b), q(0.116, y + h, b), q(0.116, y + h, a), c)
    band(-8.078, -7.49, 1.44, 0.55, black)
    band(-8.086, -7.486, 1.603, 0.271, red)
    band(-7.51, -7.49, 0.13, 1.98, iron)
    band(-7.98, -6.683, 2.17, 0.12, iron)
    flag(g, (u, y, d) => q(0.123 + d, 1.879 + y, -7.028 + u), 0.694)
    roundel(g, (a, b, d) => q(0.574 + d, 0.047 + b, -5.537 + a), 0.295)
    mark(g, p, s, 324, 0.659, 0.04, -4.181, 1.934, 0.514)
    mark(g, p, s, 310, 0.494, 0.025, -6.927, 1.286, 0.493)
    // Small squadron crest under the canopy.
    g.rod(q(0.662, 0.085, 5.21), q(0.682, 0.085, 5.21), 0.166, white, 13)
    g.rod(q(0.682, 0.085, 5.21), q(0.704, 0.085, 5.21), 0.108, blue, 10)
    g.rod(q(0.704, 0.085, 5.21), q(0.712, 0.085, 5.21), 0.062, red, 8)
  }
  const hull = (l: number, h: number, w: number, low: number, high: number) =>
    world.obstacle({
      p: [ground(p(-w, 0, l)), ground(p(-w, 0, h)), ground(p(w, 0, h)), ground(p(w, 0, l))],
      height: high,
      minHeight: low,
    })
  hull(-0.53, 1.89, 0.846, 0, 4.22)
  hull(-8.21, 7.93, 0.746, 3.02, 6.36)
  hull(-1.42, 2.18, 8.42, 3.18, 6.07)
  g.foundation(start, x, z)
}

// City of Mississauga: nearly 47 feet long by 29 feet, steel support over
// 20 feet high. The elevated delta wing distinguishes the CF-105 from
// the original CF-100. The scale model is marked RL 201 on both sides.
function arrow(g: Batch, world: World) {
  const x = 10885.07,
    z = 8433.27,
    yaw = 1.476
  const first = g.positions.length,
    f = facade(g, x, z, yaw)
  const p = (u: number, y: number, v: number) => f.p(u, y + 6.921 + 0.143 * v, v)
  g.cylinder(x, 0.05, z, 0.742, 0.43, stone, 16, 0.706)
  g.cylinder(x, 0.48, z, 0.674, 0.39, iron, 16, 0.397)
  g.cylinder(x, 0.85, z, 0.394, 5.67, black, 16, 0.312)
  for (let i = 0; i < 14; i++)
    g.rod(
      f.p(0.56 * cos((i * tau) / 14), 0.51, 0.56 * sin((i * tau) / 14)),
      f.p(0.39 * cos((i * tau) / 14), 0.893, 0.39 * sin((i * tau) / 14)),
      0.04,
      iron,
      5,
    )
  const rect = (a: number, b: number, w: number, h: number, c: number) => {
    for (const s of sides) {
      g.quad(p(s * w, -h, a), p(s * w, -h, b), p(s * w, h, b), p(s * w, h, a), c)
      g.quad(p(-w, s * h, a), p(w, s * h, a), p(w, s * h, b), p(-w, s * h, b), c)
    }
  }
  rect(-3.981, 5.65, 0.824, 0.578, white)
  body(
    g,
    p,
    [
      [4.12, 0.034, 0.711, 0.503],
      [6.17, 0.047, 0.57, 0.47],
      [7.38, 0.026, 0.422, 0.377],
      [8.05, 0.018, 0.251, 0.211],
    ],
    white,
    types.plain,
    16,
  )
  body(
    g,
    p,
    [
      [8.034, 0.018, 0.256, 0.217],
      [8.93, 0.018, 0.056, 0.061],
    ],
    black,
    types.plain,
    16,
  )
  g.rod(p(0, 0.018, 8.91), p(0, 0.018, 9.386), 0.033, alloy, 6, 0.012)
  g.quad(p(-0.82, 0.563, 5.62), p(0.82, 0.563, 5.62), p(0.366, 0.879, 6.14), p(-0.366, 0.879, 6.14), white)
  body(
    g,
    p,
    [
      [3.68, 0.556, 0.114, 0.018],
      [4.91, 0.61, 0.397, 0.33],
      [5.964, 0.612, 0.428, 0.323],
      [6.843, 0.448, 0.176, 0.13],
    ],
    white,
    types.plain,
  )
  for (const s of sides) {
    const q = (u: number, h: number, v: number) => p(s * u, h, v)
    const engine = (v: number) => q(0.44, -0.056, v)
    g.rod(engine(-3.08), engine(-4.36), 0.469, alloy, 15, 0.409)
    g.rod(engine(-4.358), engine(-4.906), 0.417, iron, 14, 0.349)
    g.rod(engine(-4.908), engine(-4.926), 0.322, 0x181f27, 14)
    g.quad(
      q(0.435, 0.606, 6.019),
      q(0.315, 0.631, 6.654),
      q(0.275, 0.801, 6.28),
      q(0.369, 0.889, 5.966),
      night,
    )
    g.quad(
      q(0.44, 0.606, 5.489),
      q(0.438, 0.605, 5.98),
      q(0.371, 0.889, 5.935),
      q(0.373, 0.873, 5.576),
      night,
    )
    g.quad(q(0.894, -0.533, 5.32), q(0.881, 0.514, 5.34), q(0.84, 0.497, 4.989), q(0.89, -0.556, 5.037), iron)
    g.quad(q(0.87, -0.571, 5.4), q(0.893, 0.572, 5.34), q(0.29, 0.487, 5.984), q(0.3, -0.51, 5.954), 0x16202b)
    for (const t of sides) {
      const tone = t > 0 ? white : 0xd3d9d9
      g.quad(
        q(0.54, 0.411 + t * 0.11, 3.54),
        q(4.396, 0.335 + t * 0.031, -3.58),
        q(4.397, 0.34 + t * 0.029, -4.271),
        q(0.58, 0.421 + t * 0.102, -3.68),
        tone,
      )
      g.rod(q(4.316, 0.333 + t * 0.033, -3.677), q(0.993, 0.426 + t * 0.115, -3.042), 0.018, steel, 4)
      roundel(g, (u, y, d) => q(3.024 + u, 0.374 + t * (0.082 + d), -2.21 + y), 0.382)
    }
    g.rod(q(0.54, 0.418, 3.56), q(4.395, 0.335, -3.588), 0.104, white, 6, 0.037)
    g.quad(
      q(0.126, 0.454, 0.19),
      q(0.126, 3.099, -3.045),
      q(0.126, 3.091, -4.588),
      q(0.126, 0.387, -3.68),
      white,
    )
    g.quad(
      q(0.139, 2.903, -2.831),
      q(0.136, 3.122, -3.048),
      q(0.136, 3.11, -4.588),
      q(0.134, 2.921, -4.523),
      night,
    )
    g.rod(q(0.144, 2.759, -3.76), q(0.146, 0.639, -3.221), 0.019, zinc, 4)
    flag(g, (u, h, d) => q(0.151 + d, 1.619 + h, u - 2.78), 0.586)
    roundel(g, (u, h, d) => q(0.844 + d, h, u + 3.171), 0.295)
    // Stencil bars for the registration on each flank.
    const letter = (u: number, h: number) => q(0.856, h - 0.224, 3.17 + s * (u - 1.135))
    for (const [offset, glyph] of [
      [0, '0004242202 1230'],
      [0.39, '040030'],
      [1.49, '043432020030'],
      [1.9, '0004343000'],
      [2.31, '031410 0020'],
    ] as const) {
      for (const stroke of glyph.split(' '))
        for (let i = 2; i < stroke.length; i += 2) {
          const at = (k: number) => letter(offset + Number(stroke[k]) * 0.079, Number(stroke[k + 1]) * 0.098)
          g.rod(at(i - 2), at(i), 0.036, night, 5)
        }
    }
  }
  world.block(x, z, 0.81, 0.81, 6.65)
  world.obstacle({
    p: [
      [-0.79, 5.12],
      [-4.399, -4.2],
      [4.399, -4.2],
      [0.79, 5.12],
    ].map(([u, v]) => ground(p(u, 0, v))),
    height: 8.48,
    minHeight: 5.75,
  })
  g.foundation(first, x, z)
}

// Free-standing backlit letters. Both the front and rear are tessellated
// around the triangular counter and the heart-shaped opening in the O.
function letters(g: Batch, world: World) {
  const f = garden(g),
    { p, box } = f,
    first = g.positions.length
  const depth = 0.39,
    c = 0xf0f2eb,
    edge = 0xb3bdc4
  const w = [4.03, 3.44, 2.57, 3.05, 3.43, 3.01]
  let start = -10.04
  function letter(j: number, outline: Point[], hole?: Point[]) {
    const xy = (a: Point, y: number) => p(start + a[0] * w[j], 0.351 + 3.96 * a[1], y)
    const points = hole ? [...outline, ...hole] : outline
    const tris = earcut(points.flat(), hole ? [outline.length] : undefined)
    for (const d of sides)
      for (let i = 0; i < tris.length; i += 3) {
        const a = (k: number) => xy(points[tris[i + k]], d * depth)
        g.tri(a(0), a(1), a(2), c)
      }
    for (const ring of hole ? [outline, hole] : [outline])
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length]
        g.quad(xy(a, -depth), xy(b, -depth), xy(b, depth), xy(a, depth), edge)
        g.rod(xy(a, -depth), xy(b, -depth), 0.018, 0x8a99a1, 4, 0.018, false)
      }
    start += w[j] + 0.111
  }
  box(0, 0.183, 0, 20.59, 0.337, 1.18, 0xb3b3b0, types.concrete)
  letter(0, [
    [0, 0],
    [0, 1],
    [0.298, 1],
    [0.496, 0.34],
    [0.702, 1],
    [1, 1],
    [1, 0],
    [0.788, 0],
    [0.788, 0.731],
    [0.585, 0],
    [0.398, 0],
    [0.208, 0.731],
    [0.208, 0],
  ])
  letter(
    1,
    [
      [0, 0],
      [0.342, 1],
      [0.648, 1],
      [1, 0],
      [0.736, 0],
      [0.681, 0.207],
      [0.311, 0.207],
      [0.249, 0],
    ],
    [
      [0.369, 0.398],
      [0.506, 0.766],
      [0.618, 0.398],
    ],
  )
  letter(2, [
    [0, 1],
    [0.31, 1],
    [0.31, 0.205],
    [1, 0.205],
    [1, 0],
    [0, 0],
  ])
  letter(3, [
    [0, 1],
    [1, 1],
    [1, 0.791],
    [0.64, 0.791],
    [0.64, 0],
    [0.36, 0],
    [0.36, 0.791],
    [0, 0.791],
  ])
  const curve = (fn: (a: number) => Point) => Array.from({ length: 48 }, (_, i) => fn((tau * i) / 48))
  letter(
    4,
    curve((a) => [0.5 + 0.499 * cos(a), 0.5 + 0.501 * sin(a)]),
    curve((a) => [
      0.5 + 0.27 * sin(a) ** 3,
      0.564 + 0.021 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
    ]),
  )
  letter(5, [
    [0, 0],
    [0, 1],
    [0.3, 1],
    [0.752, 0.324],
    [0.752, 1],
    [1, 1],
    [1, 0],
    [0.738, 0],
    [0.248, 0.68],
    [0.248, 0],
  ])
  world.obstacle({
    p: [
      [-10.16, -0.48],
      [10.16, -0.48],
      [10.16, 0.48],
      [-10.16, 0.48],
    ].map(([u, v]) => ground(p(u, 0, v))),
    height: 4.3,
  })
  // The small interpretive plaque at the right-hand end.
  box(10.83, 0.622, -0.57, 0.357, 1.19, 0.28, alloy)
  g.quad(
    p(10.53, 1.074, -0.986),
    p(11.13, 1.074, -0.986),
    p(11.13, 1.461, -0.312),
    p(10.53, 1.461, -0.312),
    iron,
  )
  g.foundation(first, 10881.08, 8441.95)
}

function cenotaph(g: Batch, world: World) {
  const x = 10860.11,
    z = 8430.17
  const first = g.positions.length,
    { p, box } = facade(g, x, z, Math.PI - 0.033)
  for (const [w, d, h, y, c] of [
    [3.42, 2.64, 0.183, 0.15, stone],
    [2.96, 2.15, 0.243, 0.33, 0x968f86],
    [1.71, 1.49, 0.241, 0.56, 0xaca6a0],
    [1.37, 1.23, 1.46, 1.36, stone],
    [1.44, 1.25, 0.15, 2.1, 0xb5b1aa],
  ])
    box(0, y, 0, w, h, d, c, types.limestone)
  for (const s of sides) {
    g.quad(
      p(-0.64, 2.135, s * 0.56),
      p(0.64, 2.135, s * 0.56),
      p(0.472, 5.61, s * 0.442),
      p(-0.472, 5.61, s * 0.442),
      0xd2cec4,
      types.limestone,
    )
    g.quad(
      p(s * 0.64, 2.135, -0.56),
      p(s * 0.64, 2.135, 0.56),
      p(s * 0.472, 5.61, 0.442),
      p(s * 0.472, 5.61, -0.442),
      0xc6c3ba,
      types.limestone,
    )
  }
  box(0, 5.65, 0, 0.959, 0.135, 0.901, 0xdad6cd)
  // Carved cross on the Derry Road face.
  const stroke = (u: number, v: number, a: number, b: number, d: number, c: number) => {
    const q = (x: number, y: number) => p(x, y, -0.569 + (y - 2.134) * 0.034 - d)
    g.quad(q(u, a), q(v, a), q(v, b), q(u, b), c)
  }
  stroke(-0.086, 0.086, 2.935, 5.474, 0, steel)
  stroke(-0.391, 0.391, 4.774, 4.966, 0.002, steel)
  stroke(-0.067, 0.067, 2.958, 5.452, 0.004, 0xbdbbb4)
  stroke(-0.368, 0.368, 4.796, 4.944, 0.006, 0xbdbbb4)
  world.block(x, z, 1.58, 1.42, 5.7)
  g.foundation(first, x, z)
}

// A slatted black steel park bench with arched arm rests.
function seat(g: Batch, world: World, x: number, z: number, yaw: number) {
  const start = g.positions.length,
    { p, box } = facade(g, x, z, yaw)
  for (let j = 0; j < 8; j++) {
    box(0, 0.486, -0.245 + j * 0.067, 1.98, 0.068, 0.052, iron)
    box(0, 0.591 + j * 0.056, 0.265 + 0.015 * j, 1.98, 0.037, 0.046, iron)
  }
  for (const s of sides) {
    const q = (h: number, v: number) => p(s * 0.916, h, v)
    for (const v of [-0.191, 0.196]) g.rod(q(0.03, v), q(0.54, v), 0.032, black, 6)
    g.rod(q(0.38, 0.191), q(1.03, 0.394), 0.039, black, 6)
    g.rod(q(0.462, -0.209), q(0.742, -0.237), 0.029, black, 6)
    g.rod(q(0.742, -0.237), q(0.818, 0.261), 0.031, black, 6)
  }
  g.foundation(start, x, z)
  world.obstacle({
    p: [
      [-0.962, -0.23],
      [0.962, -0.23],
      [0.962, 0.295],
      [-0.962, 0.295],
    ].map(([u, v]) => ground(p(u, 0, v))),
    height: 0.98,
  })
}

function gardenBeds(g: Batch) {
  const f = garden(g),
    rng = random(14619)
  // Mulch beds follow the edge of each pad. Separate flowering perennials
  // and young shrubs leave the sightlines between the two aircraft open.
  function bed(l: number, h: number, b: number, a: number, colour: number) {
    const u = (l + h) / 2,
      v = (a + b) / 2
    g.ground(...ground(f.p(u, 0, v)), h - l, a - b, 0.066, 0x755440, types.paving, ga)
    const count = Math.min(113, Math.floor((h - l) * (a - b) * 1.83))
    for (let j = 0; j < count; j++) {
      const x = l + 0.24 + rng() * (h - l - 0.48),
        z = b + 0.178 + rng() * (a - b - 0.356)
      const s = 0.18 + rng() * 0.16
      const c = tint(j % 3 ? 0x607331 : 0x68403d, 0.73 + rng() * 0.53)
      g.ball(...f.p(x, s * 0.76, z), s, s * 0.583, s * 0.92, c, 5, 3)
      if (rng() < 0.48)
        for (let k = 0; k < 3; k++) {
          const a = rng() * tau
          g.ball(
            ...f.p(x + s * 0.46 * cos(a), s * 1.262, z + s * 0.41 * sin(a)),
            0.067,
            0.052,
            0.059,
            tint(colour, 0.81 + rng() * 0.46),
            4,
            2,
          )
        }
    }
  }
  bed(-9.77, -1.51, 5.58, 9.32, 0xd64d46)
  bed(-1.31, 7.11, 12.27, 13.83, 0xcb4444)
  bed(7.28, 13.11, 5.23, 11.23, 0xe15f5f)
  bed(13.29, 21.45, 4.78, 8.27, 0xe97362)
  bed(16.76, 22.92, 0.17, 4.56, 0xe7b844)
  bed(28.12, 36.34, 1.31, 3.06, 0xb54052)
  bed(26.23, 28.02, 8.54, 12.55, 0xe47663)
}

function landscaping(g: Batch, world: World) {
  const f = garden(g),
    { p } = f
  const pad = (x: number, z: number, w: number, d: number, h: number) =>
    g.ground(...ground(p(x, 0, z)), w, d, h, 0xdbdad5, types.concrete, ga)
  // Resurfaced apron, CF-100 terrace, arrow platform and connecting paths.
  pad(0.79, -2.68, 26.46, 14.4, 0.045)
  pad(-3.72, 4.99, 13.44, 1.09, 0.044)
  pad(3.1, 8.31, 8.21, 7.76, 0.052)
  pad(19.43, -4.86, 13.24, 9.92, 0.046)
  pad(25.19, 2.07, 4.18, 5.53, 0.049)
  pad(30.08, 5.92, 8.94, 4.39, 0.051)
  pad(27.36, 6.55, 6.28, 3.08, 0.053)
  g.ground(10864.4, 8413.36, 10.04, 8.48, 0.057, 0xd9d8d4, types.concrete, 0.112)
  for (const [x, z, a] of [
    [10869.44, 8415.81, -Math.PI / 2 + 0.119],
    [10865.71, 8409.73, Math.PI + 0.11],
    [10859.92, 8415.07, Math.PI / 2 + 0.074],
    [10871.93, 8443.62, ga + Math.PI],
  ])
    seat(g, world, x, z, a)
  gardenBeds(g)
  const rng = random(18619)
  // Mature tree positions follow crowns on the surface scan. Leave out
  // the stand cleared for the newer Arrow installation.
  for (const [x, z, h] of [
    [10849.6, 8427.2, 11.92],
    [10844.1, 8416.7, 13.13],
    [10852.1, 8418.31, 8.94],
    [10847.67, 8420.5, 12.4],
    [10853.81, 8403.43, 9.74],
    [10860.1, 8403.8, 9.54],
    [10862.81, 8387.97, 15.42],
    [10857.09, 8390.41, 11.65],
    [10875.85, 8410.17, 10.82],
    [10882.83, 8409.93, 13.89],
    [10878.61, 8421.28, 8.3],
    [10903.24, 8421.63, 10.84],
    [10917, 8449, 12.86],
  ]) {
    const first = g.positions.length
    tree(g, x, z, h, Math.floor(rng() * 255))
    g.foundation(first, x, z)
    world.block(x, z, 0.31, 0.31, h)
  }
  for (let i = 0; i < 48; i++) {
    const x = 10841 + rng() * 61,
      z = 8386 + rng() * 17.6
    if (world.onRoad(x, z, 1.45)) continue
    const h = 2.15 + rng() * 4.79
    const first = g.positions.length
    tree(g, x, z, h, Math.floor(rng() * 999), false, false)
    g.foundation(first, x, z)
  }
}

export function malton(g: Batch, world: World) {
  landscaping(g, world)
  letters(g, world)
  canuck(g, world)
  arrow(g, world)
  cenotaph(g, world)
}
