import { facade, silver } from './architecture.ts'
import { Batch, cos, sin, tau, types, yrot, type V } from './geometry.ts'
import { bench, flag, ink, lamp, maple, planter, steel, tree, white } from './props.ts'
import { random, type World } from './world.ts'

const stone = 0xcbb28d,
  glass = 0x44758b
function hip(g: Batch, x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
  const v: V = [x, y + h, z]
  const ring: V[] = [
    [x - w / 2, y, z - d / 2],
    [x + w / 2, y, z - d / 2],
    [x + w / 2, y, z + d / 2],
    [x - w / 2, y, z + d / 2],
  ]
  ring.forEach((p, i) => g.tri(p, ring[(i + 1) % 4], v, c))
}

function civic(g: Batch) {
  // Gabled public wing, recessed arcades and the five-storey council chamber.
  const cream = 0xdbc39d,
    frame = 0x928670
  g.box(-13, 7, 179, 145, 14, 10, stone, 0, types.brick)
  g.box(-13, 2.9, 173.92, 143, 5.75, 0.2, 0x4d4740)
  for (let i = -14; i <= 14; i++) {
    const x = -13 + i * 4.91
    g.box(x, 2.96, 173.7, 1.96, 5.94, 0.92, cream, 0, types.brick)
    for (const h of [7.58, 11.03]) {
      g.box(x, h, 173.93, 3.12, 1.59, 0.28, frame)
      g.box(x, h + 0.05, 173.75, 2.9, 1.35, 0.16, glass, 0, types.curtain)
      g.box(x, h, 173.59, 0.11, 1.36, 0.19, 0x333d46)
    }
  }
  for (const side of [-1, 1]) {
    const a: V = [-13, 28.6, 174],
      b: V = [-13 + side * 72.5, 15, 174]
    g.tri([-13, 14, 174], a, b, stone)
    g.tri([-13, 14, 174], [-13 + side * 72.5, 14, 174], b, stone)
    g.quad(a, b, [b[0], 15, 184], [-13, 28.6, 184], frame)
    g.tri([-13, 28.6, 184], [b[0], 15, 184], [-13, 14, 184], stone)
    g.tri([b[0], 15, 184], [b[0], 14, 184], [-13, 14, 184], stone)
    g.rod(a, b, 0.51, cream, 6)
    g.rod([-13, 27.6, 173.86], [b[0], 14, 173.86], 0.14, frame, 5)
    for (let i = 0; i < 6; i++) {
      const x = -13 + side * (5.4 + 10.9 * i),
        y = 25.65 - i * 2.04
      g.rod([x, 14, 173.96], [x, y, 173.96], 0.135, frame, 5)
      g.rod([x, y, 173.96], [x + side * 9.33, y - 1.75, 173.96], 0.135, frame, 5)
    }
  }
  g.box(-13, 19, 173.88, 4.22, 6.9, 0.4, 0x35333a)
  g.box(-13, 15.5, 172.95, 5.9, 0.53, 2.93, frame)
  // Stone office block and stepped mechanical penthouse west of the clock.
  g.box(-58, 21, 214, 39, 42, 30, stone, 0, types.brick)
  for (let y = 16; y < 37; y += 3.6) {
    for (let i = 0; i < 11; i++) g.box(-75 + i * 3.32, y, 198.94, 1.62, 1.78, 0.29, glass, 0, types.curtain)
    for (let i = 0; i < 8; i++) g.box(-77.56, y, 201 + i * 3.45, 0.31, 1.78, 1.73, glass, 0, types.curtain)
  }
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 10; j++) {
      g.box(-74 + i * 3.21, 4 + j * 3.53, 229.08, 1.72, 1.66, 0.22, glass, 0, types.curtain)
      if (i < 8) g.box(-38.41, 4 + j * 3.53, 201 + i * 3.49, 0.23, 1.69, 1.72, glass, 0, types.curtain)
    }
  for (let i = 0; i < 5; i++) g.box(-73 + i * 7.4, 39.4, 198.86, 6.37, 3.55, 0.32, glass, 0, types.curtain)
  g.box(-58, 42, 214, 41, 0.94, 32, cream)
  g.box(-58, 43.7, 214, 31, 3.4, 23, stone, 0, types.brick)
  g.box(-58, 46, 214, 25, 1.46, 19, 0x736e60)
  g.box(-58, 47, 214, 21, 1.1, 16, steel)
  g.cylinder(25, 0, 204, 18, 31, stone, 40)
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.227
    const face = facade(g, 25, 204, Math.PI + a)
    for (const y of [5, 10, 15]) face.box(0, y, -18, 1.63, 1.91, 0.21, glass, types.curtain)
  }
  g.cylinder(25, 29, 204, 18.24, 3.51, glass, 40, 18.24, types.curtain)
  g.cylinder(25, 32.5, 204, 19.2, 1.34, cream, 40)
  g.cylinder(25, 33.84, 204, 18.83, 1.16, frame, 40, 14)

  const x = -34,
    z = 195.6
  g.box(x, 18, z, 10.9, 36, 11, stone, 0, types.brick)
  for (const y of [18, 25, 32, 36]) g.box(x, y, z, 11.41, 0.38, 11.42, frame)
  g.box(x, 36, z, 13.35, 0.75, 13.35, steel)
  g.box(x, 49, z, 3.61, 27, 3.61, 0xc0b8a8, 0, types.panel)
  g.box(x, 67.6, z, 10.9, 12.5, 10.9, 0x80919b, 0, types.panel)
  for (let face = 0; face < 4; face++) {
    const a = (face * tau) / 4
    const pt = (u: number, y: number, d: number): V => [
      x + u * cos(a) + sin(a) * d,
      y,
      z - u * sin(a) + cos(a) * d,
    ]
    for (let i = 0; i < 4; i++) {
      const y = 36.3 + i * 6.31
      const iron = 0x763d37
      g.rod(pt(-4.8, y, 4.8), pt(-4.8, y + 6.35, 4.8), 0.24, iron, 6)
      g.rod(pt(-4.8, y, 4.8), pt(4.8, y, 4.8), 0.163, iron, 6)
      for (const s of [-1, 1]) g.rod(pt(-4.8 * s, y, 4.8), pt(4.8 * s, y + 6.35, 4.8), 0.102, iron, 5)
    }
    const hand = (u: number, h: number, d: number) => pt(u, 68.81 + h, d)
    g.rod(hand(0, 0, 5.46), hand(0, 0, 5.55), 4.65, ink, 32)
    g.rod(hand(0, 0, 5.56), hand(0, 0, 5.64), 4.49, 0xe4e4db, 32)
    for (let j = 0; j < 12; j++) {
      const b = (tau * j) / 12
      g.rod(hand(2.9 * sin(b), 2.9 * cos(b), 5.71), hand(4.22 * sin(b), 4.22 * cos(b), 5.71), 0.109, ink, 5)
    }
    g.rod(hand(0, 0, 5.75), hand(-2.2, 1.34, 5.75), 0.248, ink)
    g.rod(hand(0, 0, 5.8), hand(1.3, 3.21, 5.8), 0.188, ink)
  }
  hip(g, x, 73.8, z, 11.67, 5.8, 11.67, 0x42565a)
  flag(g, -12, 173.05, 10, 1.62)
}

function lawn(g: Batch, world: World) {
  // South-facing view across the turf to the raised stage on Burnhamthorpe.
  g.ground(-4, 42, 48, 61, 0.053, 0x849b61, types.lawn)
  g.box(-4, 0.78, 5, 18, 1.51, 11, 0x434347)
  g.box(-4, 6, 0, 16.85, 10, 1, 0x615f56, 0, types.panel)
  g.box(-4, 13.6, 5, 20, 0.53, 14, steel)
  g.box(-4, 13.97, 5, 20.24, 0.24, 14.13, 0xf3eee0)
  for (let i = 0; i < 15; i++) g.box(-13 + i * 1.29, 13.15, 5, 0.21, 0.39, 13.76, ink)
  for (const s of [-1, 1]) {
    const x = -4 + 8.56 * s
    for (const z of [1, 9]) {
      g.cylinder(x, 0, z, 0.234, 13.42, steel)
      g.rod([x, 8, z], [x - s * 2, 13.4, z], 0.145, steel)
    }
    g.box(x, 9.7, 9.4, 0.87, 4.76, 0.77, 0x252631)
    const u = -4 + s * 18.45
    g.box(u, 6.96, 4, 10.31, 5.92, 0.82, 0xd0cabb)
    g.box(u, 6.96, 4.45, 9.89, 5.56, 0.23, 0x20212a)
    for (const v of [-3.5, 3.5]) g.box(u + v, 2, 4, 0.21, 4, 0.24, steel)
    world.block(u, 4, 10.3, 1, 10)
    for (const z of [22, 35, 48, 61]) {
      g.box(-4 + 30 * s, 5.6, z, 6.8, 0.41, 13.1, 0x48616b)
      for (const t of [-2.7, 2.7]) g.box(-4 + 30 * s + t, 2.8, z, 0.21, 5.61, 0.24, steel)
    }
  }
  for (let i = 0; i < 13; i++) g.cylinder(-11.2 + i * 1.2, 11.35, 9, 0.24, 0.52, 0x191e24, 7)
  world.block(-4, 5, 18, 11, 14)
  const red = 0x933829
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = -24 + j * 9.65 + sin(i * 4 + j) * 2,
        z = 22 + i * 8.65 + cos(j + i) * 1.23
      if (Math.abs(x - 3) < 3.2 || (Math.abs(x - 9) < 2.3 && z < 19)) continue
      for (const s of [-1, 1]) {
        g.box(x, 0.495, z + s * 0.79, 2.57, 0.1, 0.32, red)
        g.box(x, 0.849, z + s * 0.2, 2.57, 0.086, 0.387, red)
        g.box(x + s * 0.83, 0.394, z, 0.123, 0.12, 1.94, red)
        for (const k of [-1, 1])
          g.rod([x + 0.83 * s, 0.05, z + 0.68 * k], [x + 0.83 * s, 0.81, z + 0.19 * k], 0.092, red, 5)
      }
      world.block(x, z, 2.6, 1.94, 0.9)
    }
}

function fountain(g: Batch, world: World) {
  g.box(3, 0.36, 133.4, 49, 0.72, 43.2, 0xa69f90)
  g.ground(3, 133.4, 47.6, 42.6, 0.74, 0x2acce1, types.water)
  world.block(3, 132, 49, 46, 0.75)
  for (let i = 0; i < 5; i++)
    g.box(3, 0.09 + i * 0.073, 109.28 + i * 0.54, 49, 0.18 + 0.146 * i, 0.59, 0xb6ad9b)
  for (let i = 0; i < 31; i++) {
    const x = -19 + i * 1.48,
      h = i < 10 ? 2.8 : 1.26 + cos(i) * 0.37
    const arc = (t: number): V => [x + 0.75 * t, 0.77 + 4 * h * t * (1 - t), 112 + 4 * t]
    for (let j = 0; j < 9; j++) g.rod(arc(j / 9), arc((j + 1) / 9), 0.034, 0xbbe5f1, 5)
    g.cylinder(x + 0.75, 0.755, 116, 0.53, 0.021, 0xb8e5e9, 9)
  }
}

export function square(g: Batch, world: World) {
  civic(g)
  g.ground(1, 78, 118, 186, 0.038, 0xead9c4, types.paving)
  g.ground(-4, 41, 47, 56, 0.044, 0x96cc59, types.lawn)
  g.ground(3, 44, 8, 61, 0.049, 0xedcfb7, types.paving)
  for (const x of [-25, -11, 17, 32]) g.ground(x, 88, 0.61, 166, 0.051, 0xc48b73, types.paving)
  for (let i = -1; i < 13; i++) g.ground(1, 7 + i * 13.7, 114, 0.4, 0.052, 0xcb9c83, types.paving)
  for (const x of [-1.5, 7.5]) {
    g.ground(x, 82, 0.29, 52, 0.056, 0xbb7d67, types.paving)
    g.ground(x + 0.41, 82, 0.12, 52, 0.056, 0xffffff)
  }
  fountain(g, world)
  lawn(g, world)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const x = 3 + sign * (i === 0 ? 8.9 : 14.6),
        z = 78 + i * 19.4
      planter(g, x, z, 3.8, 3.8, 23 + i + sign)
      tree(g, x, z, 8.1 + 1.2 * i, 54 + i * 4 + sign)
      world.block(x, z, 3.8, 3.8, 0.96)
      world.block(x, z, 0.58, 0.58, 4)
    }
    for (const z of [64, 81.75, 93, 101.5]) {
      const x = 3 + sign * (z > 85 ? 11.5 : 7.6)
      bench(g, x, z, (-sign * tau) / 4)
      world.block(x, z, 0.61, 2.2, 0.85)
    }
    for (const z of [56, 76, 88, 99]) {
      const x = 3 + sign * (z > 80 ? 9.3 : 6.1)
      lamp(g, x, z, 5.1)
      world.block(x, z, 0.24, 0.24, 5)
      if (z === 76 || z === 88) {
        const u = x + sign * 0.63
        const color = sign === -1 ? 0x00a3ad : 0xef5142
        g.box(u, 4.8, z, 1.4, 0.061, 0.061, ink)
        g.box(u, 3.83, z, 1.07, 1.88, 0.045, color)
        g.tri([u - 0.535, 2.9, z], [u + 0.535, 2.9, z], [u + sign * 0.535, 2.44, z], color)
        maple(g, u, 3.91, z - 0.03, 0.39, white)
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = 3 + sign * (i < 5 ? 23 : 30),
        z = 5 + i * 14
      tree(g, x, z, 6.5 + (i % 5) * 0.83, i * 13 + sign + 12)
      world.block(x, z, 0.6, 0.6, 4)
      if (i % 2 === 0) lamp(g, x - sign * 1.9, z + 4)
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = i < 3 ? -19 + i * 4 : 18 + (i - 3) * 4
    flag(g, x, 101.4, 12.2 + 1.05 * (i % 3), 1.12)
    world.block(x, 101.4, 0.4, 0.4, 12)
  }
  for (let i = 0; i < 5; i++) tree(g, -50 + (i % 3) * 6, 84 + 17 * i, 9, 215 + i)
  // Low flower beds frame the pedestrian approach without blocking the promenade.
  for (const s of [-1, 1]) {
    for (const z of [72, 85, 95]) {
      const x = 3 + s * (z === 72 ? 5.4 : z === 85 ? 7.9 : 9.1)
      planter(g, x, z, 1.64, 4.1, 5 + z + s)
      world.block(x, z, 1.64, 4.1, 0.92)
    }
  }
}

function twist(south: boolean, f: number) {
  // South accelerates through the pinch and eases off at the top.
  // The shorter north tower has a nearly constant twist.
  return south ? -1.07 + 1.12 * f + 2.52 / (1 + Math.exp((0.52 - f) * 9)) : -0.11 + 2.98 * f
}

// From Dundas Street the two towers are only a few pixels apart. Use their
// actual changing elliptical sections, without the cost of every balcony.
export function distantTowers(g: Batch) {
  const steps = 28,
    sides = 28
  for (const [x, z, h] of [
    [948, 24, 175.6],
    [954, 94, 157.9],
  ]) {
    const south = x === 948
    const first = g.positions.length
    // Keep both the crown and the pinch at their near-model levels. The
    // elliptical footprint turns until the roof, then the crown rises plumb.
    const p = (level: number, j: number): V => {
      const progress = Math.min(1, level / steps)
      const t = (j * tau) / sides,
        scale = level > steps ? 0.935 : 0.978
      const [u, , v] = yrot(
        (south ? 21.3 : 20.6) * cos(t) * scale,
        0,
        (south ? 13.45 : 14.3) * sin(t) * scale,
        twist(south, progress),
      )
      return [x + u, level > steps ? h - 0.08 : progress * (h - 6.5), z + v]
    }
    for (let i = 0; i <= steps; i++)
      for (let j = 0; j < sides; j++) {
        g.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), 0x425563, types.distantAbsolute)
        if (i === steps)
          g.tri(p(steps + 1, j), p(steps + 1, j + 1), [x, h - 0.08, z], 0x738896, types.distantAbsolute)
      }
    g.foundation(first, x, z)
  }
}

export function towers(g: Batch, x: number, z: number, h: number, levels: number) {
  const south = levels === 56
  const dy = (h - 6.5) / levels
  const sides = 56
  for (let i = 0; i <= levels; i++) {
    const f = i / levels
    const a = twist(south, f)
    const p = (j: number, scale: number, y: number): V => {
      const theta = (tau * j) / sides
      const [u, , v] = yrot(
        (south ? 21.3 : 20.6) * cos(theta) * scale,
        0,
        (south ? 13.45 : 14.3) * sin(theta) * scale,
        a,
      )
      return [x + u, dy * i + y, z + v]
    }
    for (let j = 0; j < sides; j++) {
      const band = (scale: number, y: number, top: number, c: number, k = 0, w = 1, h = 1) =>
        g.quad(p(j, scale, y), p(j + 1, scale, y), p(j + 1, scale, top), p(j, scale, top), c, k, w, h)
      if (i === levels) {
        band(0.957, 0, 6.5, 0xd0dee4, types.crown, 1, 3)
        band(0.96, 6.43, 6.64, 0xbfc9c8)
        g.tri(p(j, 0.96, 6.6), p(j + 1, 0.96, 6.6), [x, h, z], 0x65747c)
      } else {
        band(0.883, 0.2, dy + 0.24, 0x6092ac, types.balcony, 1, 1)
        band(0.992, 0.28, 1.35, 0x618798, types.railing, 1, 1)
        band(0.997, 1.35, 1.435, 0xb9c2c3)
      }
      band(1, -0.04, 0.335, 0xfaf8ef)
      g.quad(p(j, 1, -0.04), p(j + 1, 1, -0.04), p(j + 1, 0.78, -0.04), p(j, 0.78, -0.04), 0x797d7f)
    }
  }
}
export function arts(g: Batch, world: World) {
  // The promenade on the east side looks back towards City Hall. The paved
  // forecourt curves around the planting bed, with a sculpture beside the glass.
  g.ground(19.5, 304, 38, 57, 0.016, 0xb9b3aa, types.concrete)
  g.ground(38, 276, 39, 8, 0.024, 0xbdb9b0, types.concrete, -0.25)
  g.cylinder(41, 0, 289, 16.7, 0.45, 0x715043, 44)
  g.cylinder(41, 0.45, 289, 16.36, 0.14, 0x65853f, 44)
  world.block(41, 289, 25, 22, 0.58)
  for (const [u, v, s] of [
    [34, 293, 14],
    [43, 298, 10],
    [51, 291, 16],
    [36, 282, 10],
    [42, 286, 12],
    [56, 305, 13],
    [59, 278, 12],
    [54, 265, 8],
    [20, 261, 10],
    [33, 257, 9],
    [42, 277, 19],
    [54, 281, 18],
    [39, 285, 16],
    [59, 289, 15],
  ]) {
    tree(g, u, v, s, u * 5 + v)
    world.block(u, v, 0.6, 0.6, s * 0.48)
  }
  const atrium = facade(g, -7, 305, -1.99)
  atrium.box(0, 9.8, 0, 48, 19.6, 4.1, 0x83989f, types.curtain)
  atrium.box(0, 19.7, -0.85, 49, 0.8, 6.6, 0x4b5356)
  for (let t = -23; t <= 23; t += 1.9) atrium.box(t, 9.71, -2.21, 0.117, 19.42, 0.29, 0xc5c9bf)
  for (const h of [4, 8, 12, 16]) atrium.box(0, h, -2.18, 47.95, 0.14, 0.14, silver)
  atrium.box(16, 6.4, -5.4, 16, 0.72, 8, 0x46535d)
  for (const u of [-4, 4]) atrium.box(16 + u, 3.2, -7, 0.27, 6.4, 0.27, steel)
  world.obstacle({
    height: 20,
    p: [
      [-24, -2.1],
      [-24, 2.1],
      [24, 2.1],
      [24, -2.1],
    ].map(([u, v]) => {
      const [x, , z] = atrium.p(u, 0, v)
      return [x, z]
    }),
  })
  for (const [u, v] of [
    [11, 310],
    [16, 316],
    [3, 296],
  ]) {
    planter(g, u, v, 1.32, 1.32, u)
    world.block(u, v, 1.32, 1.32, 0.94)
  }
  bench(g, 13, 303, -1.8)
  world.block(13, 303, 0.95, 2.3, 0.91)
  const curve = (a: number): V => [8.6 + 1.1 * sin(a), 2 + 1.75 * cos(a), 305 + 1.1 * cos(a)]
  for (let i = 0; i < 19; i++) g.rod(curve(i * 0.3), curve((i + 1) * 0.3), 0.33, 0xb5bcba, 8)
  g.box(8.6, 0.21, 305, 2.9, 0.42, 2.9, 0x878780)
  world.block(8.6, 305, 2.9, 2.9, 4)

  g.ground(-41, 276, 38, 22, 0.038, 0xedd9bf, types.paving)
  g.cylinder(-42, 0, 307, 22, 23, 0x62a6b2, 28, 22, types.office)
  g.cylinder(-42, 22.7, 307, 23, 1.3, white, 28)
  g.cylinder(-42, 23.9, 307, 17, 7, 0x51929e, 22, 15)
  g.box(-41, 5.8, 284, 25, 0.64, 10, 0xe45746)
  for (let i = 0; i < 7; i++) {
    g.cylinder(-52 + i * 3.7, 0, 280, 0.22, 5.8, steel)
    world.block(-52 + i * 3.7, 280, 0.43, 0.43, 6)
  }
  for (const s of [-1, 1]) {
    const x = -41 + 14 * s
    lamp(g, x, 271, 5)
    planter(g, x, 274, 1.75, 3, 35 + s)
    world.block(x, 274, 1.75, 3)
  }
  world.obstacle({
    p: Array.from({ length: 28 }, (_, i) => [-42 + 22 * sin((i * tau) / 28), 307 + 22 * cos((i * tau) / 28)]),
    height: 24,
  })
}
export { mall } from './mall.ts'
export function kariya(g: Batch, world: World) {
  const r = random(532)
  // Pond edges and garden planting follow the shoreline in the snapshot.
  for (const area of world.city.surfaces) {
    if (![47161380, 47161381, 1532583271].includes(area.id)) continue
    area.p.forEach(([x, z], i) => {
      const [a, b] = area.p[(i + 1) % area.p.length]
      const n = Math.ceil(Math.hypot(a - x, b - z) / 1.32)
      for (let j = 0; j < n; j++) {
        const u = x + ((a - x) * j) / n,
          v = z + ((b - z) * j) / n
        g.ball(
          u,
          0.06,
          v,
          0.42 + r() * 0.53,
          0.24 + r() * 0.31,
          0.49 + r() * 0.42,
          [0x85867e, 0x787879, 0xa19583][i % 3],
          6,
          4,
        )
        if (r() < 0.3) g.ball(u, 0.42, v, 0.88, 0.34 + r() * 0.35, 0.65, 0x519b59, 7, 4)
      }
    })
  }
  for (let i = 0; i < 34; i++) {
    const x = 470 + r() * 12,
      z = -220 - r() * 8
    g.cylinder(x, 0.037, z, 0.22 + r() * 0.21, 0.022, 0x428957, 9)
    if (i % 3 === 0) g.ball(x, 0.12, z, 0.135, 0.126, 0.135, 0xffacc1)
  }
  for (const x of [471, 481]) {
    g.cylinder(x, 0, -215, 0.2, 1.17, 0x757474)
    g.box(x, 1.25, -215, 0.68, 0.55, 0.68, 0xffda93)
    hip(g, x, 1.51, -215, 1.12, 0.54, 1.12, 0x656864)
    g.ball(x, 2.05, -215, 0.15, 0.18, 0.15, ink)
  }
  for (let i = 0; i < 60; i++) {
    const x = 446 + ((13 * i) % 78),
      z = -204 - ((37 * i) % 112)
    if (
      !world.blocked(x, z) &&
      (x < 463 || x > 487 || z < -229 || z > -214) &&
      Math.hypot(x - 483, z + 209) > 9
    ) {
      tree(g, x, z, 5 + (i % 4) * 0.88, i + 60, i % 4 !== 1)
      world.block(x, z, 0.43, 0.43, 3)
      for (let j = 0; j < 3; j++)
        g.ball(x + r() * 2 - 1, 0.38, z + r() * 2 - 1, 1, 0.56, 0.85, 0x62af51, 7, 4)
    }
  }
  // Pond pavilion (OSM 47161364), flanking decks and the wood perimeter.
  // The deck is a pedestrian surface on top of the water polygon.
  const deck = world.city.surfaces.find((s) => s.id === 1532583260)!
  g.polygon(deck, 0.16, 0x98785b, types.plaster, 0)
  for (let i = 0; i < 29; i++) g.ground(475.4, -216.4 - 0.31 * i, 21, 0.018, 0.173, 0x544539, 0, 0.035)
  for (const x of [471.55, 480.35]) {
    for (const s of [-1, 1]) {
      for (const z of [-223.2, -217.4]) {
        g.cylinder(x + s * 3.48, 0.14, z, 0.175, 3.05, 0x54392d, 9)
        world.block(x + s * 3.48, z, 0.37, 0.37, 3.25)
        g.rod([x + s * 3.48, 2.15, z], [x + s * 2.57, 3.11, z], 0.125, 0x6a4930, 5)
        g.box(x, 3.13, z, 8.4, 0.23, 0.34, 0x54392d)
      }
      for (let j = 0; j < 7; j++) {
        const roof = (i: number, z: number): V => [
          x + (s * 4.51 * i) / 7,
          5.42 - 2.08 * (1 - (1 - i / 7) ** 1.47),
          z,
        ]
        g.quad(
          roof(j, -225.1),
          roof(j + 1, -225.1),
          roof(j + 1, -215.6),
          roof(j, -215.6),
          0x484a47,
          types.plaster,
          1,
          9.5,
        )
        for (const z of [-225.1, -215.6]) g.rod(roof(j, z), roof(j + 1, z), 0.13, 0x80634b, 6)
      }
    }
    g.box(x, 5.46, -220.3, 0.35, 0.29, 10, 0x555952)
    g.box(x, 0.44, -225.39, 7.9, 0.13, 0.52, 0xa4a398)
    g.box(x, 0.92, -225.39, 7.9, 0.14, 0.22, 0xb3afa6)
    for (let i = -3; i <= 3; i++) g.box(x + i * 1.26, 0.58, -225.39, 0.135, 0.9, 0.145, 0x93918d)
    world.block(x, -225.39, 7.9, 0.52, 1)
  }
  for (const [x, z, a, length] of [
    [439.6, -222.3, 0, 24.5],
    [486.4, -223.6, 0.065, 19],
    [505.45, -224.9, 1.635, 35],
    [503.1, -264, 1.635, 62],
  ]) {
    const f = facade(g, x, z, a)
    f.box(length / 2, 1.07, 0, length, 2.14, 0.18, 0x785537, types.plaster)
    f.box(length / 2, 2.23, 0, length, 0.23, 0.69, 0x424343)
    for (const y of [0.31, 1.02, 1.91]) f.box(length / 2, y, 0, length, 0.13, 0.25, 0x574134)
    for (let i = 0; i < length; i += 2.1) {
      f.box(i, 1.1, 0, 0.19, 2.2, 0.36, 0x513c2a)
      const [u, , v] = f.p(i + 1, 0, 0)
      world.block(u, v, a > 1 ? 0.34 : 2.1, a > 1 ? 2.1 : 0.34, 2.3)
    }
  }
  for (const [x, z] of [
    [464.35, -219],
    [486.3, -220],
    [503.2, -262.25],
  ]) {
    for (const s of [-1, 1]) {
      g.box(x, 1.61, z + 1.61 * s, 0.27, 3.22, 0.27, 0x584333)
      world.block(x, z + 1.61 * s, 0.29, 0.29, 3.37)
    }
    g.box(x, 3.25, z, 1.45, 0.33, 4.36, 0x454440)
  }
  for (const [x, z] of [
    [461, -229],
    [457, -236],
    [488, -229],
    [492, -235],
    [489, -210],
    [467, -207],
    [464, -208],
    [487, -215],
    [482, -198],
    [476, -204],
  ]) {
    tree(g, x, z, 7 + (x % 5), x)
    world.block(x, z, 0.39, 0.39, 3)
  }
  for (let i = 0; i < 125; i++) {
    const x = 468 + 13 * r(),
      z = -228 - 2 * r()
    if (Math.abs(x - 475) < 3) continue
    g.rod([x, 0, z], [x + 0.47 * r(), 0.45 + r(), z], 0.047, 0x637636, 4, 0.01)
  }
}
