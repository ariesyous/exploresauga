import { Batch, cos, sin, tau, types, yrot, type V } from './geometry.ts'
import { bench, flag, ink, lamp, maple, planter, steel, tree, white } from './props.ts'
import { random, type World } from './world.ts'

const copper = 0x41978d,
  stone = 0xe6ab7b,
  trim = 0xffdbac,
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
  // The terrace, council chamber and clock tower sit on the Civic Centre footprint.
  g.box(-13, 6, 178.5, 145, 12, 10, stone, 0, types.brick)
  g.box(-13, 12.1, 178.5, 146, 1, 11, trim)
  g.box(-13, 9, 173.35, 144, 3.9, 0.28, glass)
  for (let x = -83; x <= 58; x += 4) g.box(x, 6, 173, 1.22, 12.1, 1, trim)
  g.box(0, 4, 172, 26, 8, 2, 0x487483, 0, types.office)
  g.box(0, 8, 170, 26, 0.5, 6, copper)
  for (let x = -12; x <= 12; x += 4) g.box(x, 4, 168, 0.52, 8, 0.6, white)
  g.box(-58, 21, 214, 39, 42, 30, stone, 0, types.brick)
  for (let y = 14; y < 42; y += 3.65) {
    g.box(-58, y, 198.9, 37, 1.76, 0.45, glass)
    g.box(-77.65, y, 214, 0.4, 1.76, 27, glass)
    g.box(-58, y - 1, 214, 40, 0.36, 31, trim)
  }
  for (let i = -75; i < -37; i += 4) g.box(i, 27.6, 198.53, 0.82, 29, 1.3, stone)
  g.box(-58, 42, 214, 40, 1.25, 32, trim)
  hip(g, -58, 42.6, 214, 40, 9, 32, 0xb36a48)
  g.cylinder(25, 6, 204, 20, 22, stone, 22)
  g.cylinder(25, 23, 204, 20.2, 3.3, glass, 22)
  g.cylinder(25, 27.9, 204, 21, 12.4, 0xb8764e, 22, 1)
  g.cylinder(25, 28, 204, 21.4, 0.82, trim, 22)
  const x = -34,
    z = 195.6
  g.box(x, 30, z, 10.9, 60, 11, 0xeda876, 0, types.brick)
  for (const i of [-1, 1]) for (const j of [-1, 1]) g.box(x + i * 5.16, 36, z + j * 5.13, 1.4, 52, 1.4, trim)
  for (const y of [15, 45, 48, 61, 63]) g.box(x, y, z, 12.7, 0.83, 12.7, trim)
  for (const s of [-1, 1]) {
    g.box(x, 31, z + 5.53 * s, 4.1, 24, 0.32, 0xb46e52)
    for (let i = -1; i <= 1; i++) g.box(x + 1.4 * i, 31, z + 5.74 * s, 0.67, 23, 0.23, 0x784e41)
  }
  g.box(x, 55, z, 12.16, 12.4, 12.16, 0xffce94)
  for (let face = 0; face < 4; face++) {
    const a = (face * tau) / 4
    const pt = (u: number, h: number, d: number): V => [
      x + u * cos(a) + sin(a) * d,
      55 + h,
      z - u * sin(a) + cos(a) * d,
    ]
    g.rod(pt(0, 0, 6.1), pt(0, 0, 6.37), 4.95, ink, 32)
    g.rod(pt(0, 0, 6.38), pt(0, 0, 6.49), 4.38, 0xfffae9, 32)
    for (let j = 0; j < 12; j++) {
      const b = (tau * j) / 12
      g.rod(pt(3.74 * sin(b), 3.74 * cos(b), 6.54), pt(4.16 * sin(b), 4.16 * cos(b), 6.54), 0.137, ink, 5)
    }
    g.rod(pt(0, 0, 6.58), pt(-2.2, 1.34, 6.58), 0.3, ink)
    g.rod(pt(0, 0, 6.59), pt(1.3, 3.21, 6.59), 0.23, ink)
  }
  hip(g, x, 63.4, z, 14.1, 8.2, 14.1, copper)
  g.cylinder(x, 71.6, z, 0.16, 8, steel)
  g.ball(x, 72.6, z, 0.77, 0.77, 0.77, 0xffbe37)
  flag(g, 1, 190, 35, 2)
}

// A colourful walk-up sculpture at the edge of the fountain.
function letters(g: Batch) {
  const glyph: Record<string, string[]> = {
    M: ['10001', '11011', '10101', '10001', '10001', '10001', '10001'],
    I: ['1', '1', '1', '1', '1', '1', '1'],
    S: ['1111', '1000', '1000', '1111', '0001', '0001', '1111'],
    A: ['1111', '1001', '1001', '1111', '1001', '1001', '1001'],
    U: ['1001', '1001', '1001', '1001', '1001', '1001', '1111'],
    G: ['1111', '1000', '1000', '1011', '1001', '1001', '1111'],
  }
  let x = 9
  const colors = [0xf64b38, 0xff9020, 0xffbb14, 0x08b38f, 0x219fde, 0x5952b8, 0xec4873]
  for (const [index, l] of [...'MISSISSAUGA'].entries()) {
    glyph[l].forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (v === '1')
          g.box(x + 0.345 * i, 2.64 - j * 0.345, 105, 0.35, 0.35, 0.66, colors[index % colors.length])
      }),
    )
    x += (glyph[l][0].length + 1) * 0.345
  }
  g.box(16.96, 0.2, 105, 17.2, 0.4, 1.3, white)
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
  // Fountain plaza
  g.box(3, 0.15, 132, 44, 0.3, 46, 0xbab4a7)
  g.ground(3, 132, 42.8, 44.6, 0.32, 0x2acce1, types.water)
  g.box(3, 0.32, 109.35, 44, 0.23, 0.97, white)
  world.block(3, 132, 44, 46, 0.4)
  for (let i = 0; i < 15; i++) {
    const x = -16.6 + i * 2.8,
      h = 1.3 + 1.45 * (1 + cos(i * 2))
    for (let j = 0; j < 3; j++)
      g.rod(
        [x, 0.3, 114],
        [x + 0.18 * (j - 1), h * (1 - Math.abs(1 - j) * 0.25), 114],
        0.098,
        0xabf8fc,
        6,
        0.04,
      )
    g.cylinder(x, 0.34, 114, 0.74, 0.1, 0xb0fbf6)
  }
  letters(g)
  world.block(17, 105, 17, 1.3, 2.8)
  // Stage with a slatted, cantilevered canopy.
  g.box(41, 0.48, 47, 17, 0.92, 33, ink)
  g.box(48, 5.8, 47, 0.78, 10, 32, 0x2c4d67)
  g.box(47.5, 6.1, 47, 0.58, 7.4, 15, 0x139dba)
  for (let i = 0; i < 4; i++) g.cylinder(46, 0, 32 + i * 10, 0.37, 13, steel)
  for (let i = 0; i < 24; i++) g.box(40, 12, 30 + i * 1.5, 21, 0.45, 1.24, white)
  world.block(41, 47, 17, 33, 12)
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

export function towers(g: Batch, x: number, z: number, h: number, levels: number) {
  const south = levels === 56
  const dy = (h - 6.5) / levels
  const sides = 56
  for (let i = 0; i <= levels; i++) {
    const f = i / levels
    // South accelerates through the pinch and eases off at the top.
    // The shorter north tower has a nearly constant twist.
    const a = south ? -1.07 + 1.12 * f + 2.52 / (1 + Math.exp((0.52 - f) * 9)) : -0.11 + 2.98 * f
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
export function mall(g: Batch, world: World) {
  world.block(365, 225, 51, 9, 16)
  g.box(365, 7.8, 225, 51, 15.6, 9, 0x315b70, 0, types.office)
  g.box(365, 6, 218, 52, 0.7, 12, white)
  for (let i = 0; i < 9; i++) {
    g.cylinder(342 + i * 5.8, 0, 213, 0.28, 6, steel)
    world.block(342 + i * 5.8, 213, 0.56, 0.56, 6)
  }
  for (const x of [345, 385]) {
    planter(g, x, 211, 4, 2, 83)
    world.block(x, 211, 4, 2)
  }
  g.box(365, 12, 219, 9, 9, 1, ink)
  g.box(365.4, 12, 218.4, 1.2, 6, 0.38, white)
  g.box(364.3, 14.25, 218.4, 1.5, 1.4, 0.38, white)
}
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
    if (!world.blocked(x, z) && Math.hypot(x - 483, z + 209) > 9) {
      tree(g, x, z, 5 + (i % 4) * 0.88, i + 60, i % 4 !== 1)
      world.block(x, z, 0.43, 0.43, 3)
      for (let j = 0; j < 3; j++)
        g.ball(x + r() * 2 - 1, 0.38, z + r() * 2 - 1, 1, 0.56, 0.85, 0x62af51, 7, 4)
    }
  }
  for (const s of [-1, 1]) {
    g.cylinder(483 + s * 4, 0, -195, 0.37, 5.6, 0xb93b2b)
    g.cylinder(483 + s * 4, 0, -195, 0.45, 0.84, ink)
    world.block(483 + s * 4, -195, 0.8, 0.8, 6)
  }
  g.box(483, 5.42, -195, 11, 0.6, 0.83, 0xcd4635)
  g.box(483, 6, -195, 12, 0.65, 1.32, ink)
  g.box(483, 4.3, -195, 10.6, 0.32, 0.36, 0xb63521)
  for (let i = 0; i < 4; i++) {
    const y = 3 + i * 0.28
    g.box(505, y, -248, 10 - i * 1.4, 0.32, 10 - i * 1.4, 0x304954)
  }
  hip(g, 505, 4.1, -248, 6, 1.4, 6, ink)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) g.cylinder(505 + 3 * s, 0, -248 + 3 * t, 0.19, 3, 0x814134)
}
