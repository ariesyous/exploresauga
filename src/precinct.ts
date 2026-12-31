import { facade, chalk, charcoal, silver } from './architecture.ts'
import { type Batch, cos, sin, types, type V } from './geometry.ts'
import { bench, tree } from './props.ts'
import { mallCrossings, signal } from './streets.ts'
import { random, type Point, type World } from './world.ts'

type Section = (x: number, z: number, id: string) => Batch
const white = 0xe8e6da,
  gold = 0xe9b543,
  curb = 0xbbb6aa,
  east = Math.PI * 0.5

// Keep low masonry, kerbs, drains and paint below 22 cm. They subdivide
// against the same terrain triangles as the road even across long edges.
function edge(g: Batch, p: Point[], h = 0.14, w = 0.24, c = curb) {
  g.path(p, w, h, c)
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [u, v] = p[i]
    const d = Math.hypot(u - x, v - z)
    if (!d) continue
    for (const sign of [-1, 1]) {
      const a = (sign * (v - z) * w * 0.5) / d,
        b = (sign * (x - u) * w * 0.5) / d
      g.quad([x + a, -0.035, z + b], [u + a, -0.035, v + b], [u + a, h, v + b], [x + a, h, z + b], 0x8f8b80)
    }
  }
}

function tactile(g: Batch, x: number, z: number, a: number, length: number) {
  g.ground(x, z, length, 0.58, 0.084, 0xad683e, 0, a)
  for (let i = 0; i < length - 0.14; i += 0.21) {
    const u = i - length * 0.5 + 0.13
    g.ground(x + u * cos(a), z - u * sin(a), 0.037, 0.48, 0.09, 0xdb9b68, 0, a)
  }
}

function crossings(section: Section) {
  for (const [x, z, length, a, style] of mallCrossings) {
    const g = section(x, z, 'street')
    if (style === 'pavers') g.ground(x, z, 3.55, length, 0.055, 0xb9a593, types.paving, a)
    if (!style) {
      const n = Math.max(3, Math.round(length / 1.09))
      for (let i = 0; i < n; i++) {
        const d = length * ((i + 0.5) / n - 0.5)
        g.ground(x + sin(a) * d, z + cos(a) * d, 3.18, 0.485, 0.061, white, types.lines, a)
      }
    }
    for (const side of [-1, 1]) {
      const s = side * (length * 0.5 + 0.57)
      if (style !== 'terminal')
        g.ground(
          x + 1.78 * side * cos(a),
          z - 1.78 * side * sin(a),
          0.146,
          length,
          0.064,
          white,
          types.lines,
          a,
        )
      if (length >= 9 || style === 'terminal' || style === 'pavers')
        tactile(g, x + sin(a) * s, z + cos(a) * s, a, 2.45)
    }
  }

  // The asphalt aprons mask the longitudinal stripes within each junction.
  // Nodes 308213815, 308213843, 4358161932, 308135447 and 9176805212/13.
  for (const [x, z, w, d, a] of [
    [81, 96.5, 25, 21, 0.014],
    [193.9, 96.6, 20.5, 13.2, -0.017],
    [547.65, 101.2, 25.6, 20.9, 0],
    [715.7, 355.4, 20, 30, 0.014],
    [712.5, 593.6, 24.4, 25.5, 0.01],
    [398.7, 587.6, 13, 10, 0.01],
    [187.4, 585, 16, 10, -0.04],
  ])
    section(x, z, 'street').ground(x, z, w, d, 0.043, 0x737477, types.road, a)

  for (const [x, z, a, label, green] of [
    [92.4, 111, 0, 6, 0],
    [68, 84, Math.PI, 6, 0],
    [96.2, 86.6, east, 5, 1],
    [61.9, 107.1, -east, 5, 1],
    [209, 88.7, east - 0.019, -1, 1],
    [180.5, 105, -east - 0.019, -1, 1],
    [563.8, 91.4, east, 86, 1],
    [530.2, 111, -east, 86, 1],
    [557.8, 116, 0, 6, 0],
    [536.9, 86.7, Math.PI, 6, 0],
    [725.7, 374.8, 0.02, -1, 1],
    [705.4, 336.1, Math.PI + 0.02, -1, 1],
    [704.8, 366.4, -east, 6, 0],
    [722.5, 610.5, 0, 9, 0],
    [702.3, 575.3, Math.PI, 9, 0],
    [729.5, 583.9, east, 6, 1],
    [695, 604.1, -east, 6, 1],
  ]) {
    const g = section(x, z, 'street')
    const first = g.positions.length
    signal(g, x, z, a, label, !!green)
    g.foundation(first, x, z)
  }
}

// Planted mounds are intersecting, inclined sprays rather than opaque balls.
function border(g: Batch, p: Point[], seed: number, bloom = false) {
  const rand = random(seed)
  for (let j = 1; j < p.length; j++) {
    const [a, b] = p[j - 1],
      [u, v] = p[j],
      n = Math.ceil(Math.hypot(u - a, v - b) / 0.72)
    for (let i = 0; i < n; i++) {
      const x = a + ((u - a) * i) / n + (rand() - 0.5) * 0.23,
        z = b + ((v - b) * i) / n + (rand() - 0.5) * 0.23
      const h = 0.49 + rand() * 0.35,
        r = 0.46 + rand() * 0.22
      const c = [0x4e7229, 0x648129, 0x577036, 0x738d35][Math.floor(rand() * 4)]
      for (let k = 0; k < 3; k++) {
        const a = i + k * 2.094,
          dx = r * cos(a),
          dz = r * sin(a)
        g.quad(
          [x - dx, 0.1, z - dz],
          [x + dx, 0.1, z + dz],
          [x + dx - dz * 0.7, h, z + dz + dx * 0.7],
          [x - dx - dz * 0.7, h, z - dz + dx * 0.7],
          c,
          types.foliage,
        )
      }
      if (bloom && rand() > 0.32) {
        const c = i % 3 ? 0xffba42 : 0xc83b54
        g.tri([x - 0.145, h - 0.13, z], [x + 0.163, h - 0.12, z], [x, h + 0.09, z + 0.16], c)
        g.tri([x, h - 0.13, z - 0.116], [x, h - 0.086, z + 0.123], [x + 0.103, h + 0.091, z], c)
      }
    }
  }
}

function gardens(world: World, section: Section) {
  // Original landscaped outlines outside the Food District, in the north
  // plaza, beside the bus loop, and behind the Holt Renfrew drop-off.
  const islands = new Set([
    1546434100, 1546434101, 1546434102, 1546434103, 1430360989, 1430360990, 1237146977, 1237146978,
    1237405178,
  ])
  for (const s of world.city.surfaces) {
    if (!islands.has(s.id)) continue
    const g = section(...s.p[0], 'street')
    if (s.id !== 1237405178) g.polygon(s, 0.044, 0x8b9f56, types.lawn)
    edge(g, [...s.p, s.p[0]], 0.155, 0.29, 0xc7bdad)
  }
  const rows: Point[][] = [
    [
      [205.7, 568.5],
      [212.6, 568.7],
      [218, 569],
    ],
    [
      [301.7, 553.2],
      [302.2, 540.2],
      [314.7, 540.8],
    ],
    [
      [311.8, 567],
      [325.2, 555.4],
      [330, 552.2],
    ],
    [
      [334.4, 570],
      [362, 557.2],
      [364.1, 556],
      [375.4, 572.7],
    ],
    [
      [269, 188.8],
      [287.5, 189.4],
      [287.6, 185.8],
    ],
    [
      [207, 188.3],
      [236.7, 188.9],
    ],
    [
      [245, 189.2],
      [263, 189.3],
    ],
    [
      [212, 161.2],
      [222.8, 166.5],
      [231.5, 169.4],
    ],
    [
      [270, 167.4],
      [282.2, 161.3],
      [287, 160.6],
    ],
    [
      [263.5, 601.1],
      [263, 649],
      [261.93, 681.5],
    ],
    [
      [261.7, 688.1],
      [261.4, 715.7],
    ],
    [
      [327.5, 609],
      [327.1, 644.8],
    ],
    [
      [326.98, 651.4],
      [326.5, 693],
    ],
  ]
  for (const [i, p] of rows.entries()) border(section(...p[0], 'parking'), p, i * 317, i < 8)

  // The 2022 aerial shows the grove to the west of Entrance 3. NRCan
  // surface samples also pick up the canopy rows beside both bus lanes.
  for (const [x, z, h] of [
    [214.4, 179.3, 7.3],
    [224.6, 187, 7.8],
    [231.6, 177.2, 6.6],
    [250.1, 180.6, 7.7],
    [267, 181.5, 6.4],
    [282.3, 176, 7.1],
    [276.8, 168.8, 7.4],
    [264.9, 602, 7.6],
    [264.6, 613, 6.9],
    [265.2, 621.7, 7.2],
    [264.5, 682, 6.3],
    [263.1, 705.7, 7.4],
    [325.3, 609, 6.2],
    [325.8, 621, 7.1],
    [324.6, 685.9, 6.7],
    [306, 546, 5.6],
    [320.7, 562.3, 4.5],
  ]) {
    if (world.onRoad(x, z, 1.2) || world.blocked(x, z, 0, 1)) continue
    const g = section(x, z, 'parking')
    tree(g, x, z, h, Math.round(x * 17 + z), false, false)
    world.block(x, z, 0.37, 0.37, h * 0.67)
  }
  // Cast-iron tree pits in the paved sidewalks on Square One Drive.
  for (const [x, z] of world.city.trees) {
    if (x < 107 || x > 480 || z < 568 || z > 598 || world.onRoad(x, z, 0.8)) continue
    const g = section(x, z, 'parking')
    g.ground(x, z, 1.8, 1.7, 0.04, 0x756353)
    for (let i = -4; i <= 4; i++) g.ground(x + i * 0.192, z, 0.079, 1.68, 0.053, 0x373939)
    for (const s of [-1, 1]) g.ground(x, z + s * 0.76, 1.85, 0.093, 0.055, 0x414442)
  }
}

function bollard(g: Batch, x: number, z: number) {
  g.cylinder(x, 0.018, z, 0.097, 0.94, 0x8f9698, 7)
  g.cylinder(x, 0.887, z, 0.099, 0.053, 0xf3efe1, 7)
  g.cylinder(x, 0.958, z, 0.098, 0.053, silver, 7, 0.062)
}

function gate(g: Batch, world: World) {
  // Southern driveway and the long stone spine terminating at Entrance 3.
  // Leave the east-west service connection clear through the centre.
  for (const [low, high] of [
    [113.4, 149.7],
    [156.2, 190.7],
  ]) {
    for (const x of [293.2, 303.38])
      edge(
        g,
        [
          [x + 0.25, low],
          [x, high],
        ],
        0.132,
        0.234,
      )
    for (const x of [292.9, 309.1]) g.ground(x, (low + high) / 2, 0.21, high - low, 0.046, 0x908c83)
  }
  for (const [x0, x1, z0, z1] of [
    [206, 288.7, 197.8, 198.8],
    [311, 378.4, 199.2, 200.1],
  ]) {
    edge(g, [
      [x0, z0],
      [x1, z1],
    ])
    g.path(
      [
        [x0, z0 + 4],
        [x1, z1 + 4],
      ],
      0.118,
      0.048,
      gold,
    )
  }
  edge(g, [
    [378.4, 200.1],
    [381, 199.3],
    [384.5, 196],
    [386.1, 192],
    [386.9, 184.1],
  ])
  edge(g, [
    [312, 115.3],
    [334, 115.4],
    [358.6, 115.9],
  ])
  edge(g, [
    [212.5, 114.7],
    [260.1, 114.9],
    [285.4, 115.4],
  ])
  // Foreground curb cut, drainage grate, warning pavers and stainless steel
  // posts are visible in the 2018 photograph taken from this exact approach.
  g.ground(305, 195, 8.8, 2.7, 0.051, 0xc3b9aa, types.paving)
  g.ground(303, 196.03, 17, 0.21, 0.075, 0x37302e)
  for (let i = 0; i < 118; i++) g.ground(294.62 + i * 0.143, 196.03, 0.027, 0.202, 0.084, 0x999187)
  tactile(g, 302.9, 195.38, -0.014, 5.9)
  for (const x of [294.6, 306.5, 311.25]) {
    bollard(g, x, 195.24)
    world.block(x, 195.24, 0.2, 0.2, 1)
  }
  g.ground(300.12, 190.94, 5, 0.35, 0.059, white, types.lines)
  g.ground(300.42, 114.19, 5, 0.36, 0.059, white, types.lines)
  g.ground(298.15, 203.1, 0.35, 6.1, 0.059, white, types.lines)
  g.ground(307.95, 203.18, 0.35, 6.1, 0.059, white, types.lines)
  edge(g, [
    [393, 178.4],
    [393.3, 181.9],
    [392.9, 193.2],
    [391.8, 197.7],
    [387.9, 203.8],
    [384.1, 206.2],
    [379, 207.2],
    [344, 206.8],
  ])
  // Centre divider and landscape beds at the Kariya Gate parking decks.
  const island: Point[] = [
    [547.83, 116.3],
    [548.7, 119.4],
    [547.8, 169],
    [548.2, 176.1],
    [547.4, 184.5],
    [547.1, 219.3],
    [546.2, 215.7],
    [546.7, 184.6],
    [547.1, 176.7],
    [546.4, 167],
    [546.6, 119.7],
  ]
  g.polygon({ p: island }, 0.088, 0xa6a696, types.concrete)
  edge(g, [...island, island[0]], 0.136, 0.17)
}

function board(
  g: Batch,
  world: World,
  x: number,
  z: number,
  a: number,
  label: number,
  back: number,
  width = 2.12,
) {
  if (world.blocked(x, z, 0, 0.48) || world.onRoad(x, z, 0.55)) return
  const first = g.positions.length
  const f = facade(g, x, z, a)
  f.box(0, 0.24, 0, width + 0.25, 0.48, 0.56, curb)
  f.box(0, 1.72, 0, width, 2.97, 0.33, 0x29323a)
  for (const [yaw, row] of [
    [a, label],
    [a + Math.PI, back],
  ]) {
    const face = facade(g, x, z, yaw)
    face.sign(16, 0, 2.76, -0.213, width * 0.91, 0.29)
    face.sign(row, 0, 2.04, -0.216, width * 0.91, 0.39)
    face.box(0, 2.45, -0.185, width - 0.18, 0.036, 0.038, silver)
    face.box(0, 1.17, -0.184, 0.23, 0.22, 0.037, 0x65a8be)
    for (let i = 0; i < 3; i++) face.box(0, 0.93 - i * 0.11, -0.182, 0.68 - 0.087 * i, 0.04, 0.035, 0xa2afb1)
  }
  g.foundation(first, x, z)
  const p: Point[] = []
  for (const [u, v] of [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ]) {
    const [px, , pz] = f.p(u * (width / 2 + 0.09), 0, v * 0.27)
    p.push([px, pz])
  }
  world.obstacle({ p, height: 3.2 })
}

function stop(g: Batch, world: World, x: number, z: number, a: number) {
  if (world.blocked(x, z, 0, 0.29) || world.onRoad(x, z, 0.2)) return
  const { p } = facade(g, x, z, a)
  g.cylinder(x, 0.02, z, 0.055, 2.64, silver, 6)
  const disk = (r: number, v: number, c: number) => {
    for (let i = 0; i < 8; i++) {
      const point = (i: number): V =>
        p(cos(((i + 0.5) * Math.PI) / 4) * r, 2.39 + sin(((i + 0.5) * Math.PI) / 4) * r, v)
      g.tri(p(0, 2.39, v), point(i), point(i + 1), c)
    }
  }
  disk(0.505, 0.078, 0x9b9f9f)
  disk(0.505, -0.064, chalk)
  disk(0.462, -0.071, 0xbe292d)
  g.quad(
    p(-0.319, 2.27, -0.078),
    p(0.319, 2.27, -0.078),
    p(0.319, 2.51, -0.078),
    p(-0.319, 2.51, -0.078),
    76 << 16,
    types.sign,
  )
  world.block(x, z, 0.14, 0.14, 2.84)
}

function forecourt(g: Batch, world: World) {
  // Paved pedestrian refuge between the two individually mapped crossings,
  // one over Square One Drive and a second over the one-way MiWay loop.
  const apron: Point[] = [
    [269.8, 598.4],
    [269.8, 586.6],
    [298.7, 585.8],
    [318.2, 586.4],
    [320.7, 593],
    [321.1, 605.1],
    [315, 600.1],
    [306.5, 596.6],
    [285.2, 596.1],
    [277.8, 599.7],
    [273.1, 604],
  ]
  g.polygon({ p: apron }, 0.045, 0xbfbcb0, types.paving)
  edge(g, [
    [269.5, 604.5],
    [274.7, 599.4],
    [280.8, 596.6],
    [286.3, 595.3],
    [292.5, 595.4],
  ])
  edge(g, [
    [299.3, 595.6],
    [306.6, 596.1],
    [313.2, 598.9],
    [319.2, 604.2],
    [320, 607.6],
  ])
  for (const x of [292.5, 299.5]) {
    g.path(
      [
        [x, 595.2],
        [x, 591.6],
        [x + 3.24, 588.7],
      ],
      0.19,
      0.081,
      0x777468,
    )
  }
  for (const [x, z] of [
    [292.8, 594.9],
    [299.17, 594.9],
    [296.35, 587.2],
    [302.1, 587.2],
  ]) {
    bollard(g, x, z)
    world.block(x, z, 0.22, 0.22, 1)
  }
  tactile(g, 295.8, 595.4, 0, 3.9)
  tactile(g, 295.6, 604.8, 0, 3.9)
  for (const x of [288.2, 305.3]) {
    bench(g, x, 592.96, Math.PI)
    world.block(x, 592.96, 2.18, 0.56, 1.08)
    const u = x + (x < 295 ? -2 : 2)
    g.cylinder(u, 0, 593.02, 0.355, 0.88, charcoal, 9)
    g.cylinder(u, 0.86, 593.02, 0.383, 0.076, silver, 9)
    g.cylinder(u, 0.936, 593.02, 0.345, 0.11, charcoal, 9, 0.227)
    world.block(u, 593.02, 0.66, 0.66, 1)
  }
  // Approaching drivers see the striped crossing and twin pedestrian beacons.
  for (const [x, z, a] of [
    [302.5, 586.34, Math.PI],
    [296.1, 577.7, 0],
  ]) {
    const { p, box } = facade(g, x, z, a)
    g.cylinder(x, 0, z, 0.094, 4.61, 0x676f71, 7)
    box(0, 2.98, 0, 0.65, 1.1, 0.18, 0xeac324)
    box(0, 2.98, -0.092, 0.57, 0.984, 0.075, 0x282e30)
    for (const h of [2.76, 3.19])
      g.rod(p(0, h, -0.14), p(0, h, -0.205), 0.163, h > 3 ? 0xf7b638 : 0x805826, 8)
    box(0, 1.13, 0, 0.22, 0.4, 0.28, gold)
    box(0, 4.26, 0, 0.84, 0.66, 0.14, chalk)
    for (const d of [-1, 1])
      g.rod(p(-0.2, 4.26 - d * 0.24, -0.081), p(0.2, 4.26 + d * 0.24, -0.081), 0.039, charcoal, 5)
    world.block(x, z, 0.22, 0.22, 4.65)
  }
  // Keep markings within the existing asphalt mapped by the terminal model.
  for (const [x, z, a] of [
    [276.4, 666, Math.PI],
    [313, 661, 0],
    [345, 710, -east],
  ]) {
    const f = facade(g, x, z, a)
    const pt = (u: number, v: number) => f.p(u, 0.067, v)
    g.quad(pt(-1.23, -0.95), pt(1.23, -0.95), pt(1.23, 0.95), pt(-1.23, 0.95), 75 << 16, types.sign)
  }
  for (const [x, z, a] of [
    [294.6, 581, east],
    [303.9, 584, -east],
    [291.4, 598.6, 0],
    [300.1, 600.3, Math.PI],
  ]) {
    g.ground(x, z, 2.83, 0.34, 0.066, white, types.lines, a)
  }
}

export function precinct(world: World, section: Section) {
  crossings(section)
  gardens(world, section)
  gate(section(305, 176, 'street'), world)
  forecourt(section(296, 592, 'street'), world)
  const boards = [
    [295.18, 119.8, -0.08, 73, 72],
    [311.7, 187.9, 0, 73, 72],
    [381.35, 125.4, -0.12, 72, 16],
    [291, 588.38, 0, 71, 74],
    [305.8, 577.25, 0.1, 71, 74],
    [216.8, 594.4, Math.PI, 74, 72],
    [389.2, 602.7, Math.PI, 74, 72],
    [409.3, 570.2, 0.15, 71, 72],
    [502.9, 111.8, -0.44, 72, 16],
  ]
  for (const [x, z, a, front, back] of boards)
    board(section(x, z, 'street'), world, x, z, a, front, back, x === 291.2 ? 2.5 : 2.12)
  for (const [x, z, a] of [
    [304.23, 115.45, Math.PI],
    [293.4, 190, 0],
    [388.9, 117, Math.PI],
    [197.4, 570.6, 0],
    [179.3, 590.7, -east],
    [206.4, 579.9, east],
    [394.9, 603.25, Math.PI],
    [402.8, 572.1, 0],
    [381.9, 581.8, east],
    [413.3, 593.2, -east],
    [589.1, 604, Math.PI],
    [606.2, 580, -east],
    [580.1, 595.6, east],
  ])
    stop(section(x, z, 'street'), world, x, z, a)
}
