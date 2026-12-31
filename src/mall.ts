import { Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { planter } from './props.ts'
import { facade, silver, jade, chalk, charcoal, mechanical } from './architecture.ts'
import type { World, Point, Shape } from './world.ts'

const stone = 0xbbb4a8
const glass = types.curtain

function doorway(g: Batch, [x, z]: Point, yaw: number, number: number) {
  const { box, sign } = facade(g, x, z, yaw)
  box(0, 2, 0.34, 12, 4, 1.05, 0x517683, glass)
  for (let i = -4; i <= 4; i++) {
    box(i * 1.34, 1.7, -0.27, 0.09, 3.4, 0.12, silver)
    if (i !== 4) box(i * 1.34 + 0.48, 1.42, -0.36, 0.045, 0.85, 0.055, chalk)
  }
  for (const h of [0.14, 3.24, 3.84]) box(0, h, -0.31, 11.1, 0.12, 0.16, silver)
  box(0, 4.13, -0.68, 13.8, 0.46, 4.82, silver)
  box(0, 3.87, -0.68, 13.3, 0.09, 4.61, charcoal)
  for (const x of [-5.9, 5.9]) box(x, 1.95, -1.46, 0.18, 3.9, 0.18, silver)
  if (number === 3) {
    const f = facade(g, x, z, yaw)
    // Brushed metal fascia and individually cut letters above the south doors.
    for (let j = 0; j < 20; j++) {
      const u = (j - 9.5) * 0.707
      f.box(u, 4.05, -3.26 + 0.011 * u * u, 0.765, 0.77, 0.42, 0xc3c3bc)
    }
    g.quad(
      f.p(-3.7, 4.51, -3.46),
      f.p(3.7, 4.51, -3.46),
      f.p(3.7, 5.71, -3.46),
      f.p(-3.7, 5.71, -3.46),
      14 << 16,
      types.sign,
    )
  } else sign(16, 0, 4.79, -3.08, 8.6, 1)
  sign([1, 3, 7, 8, 9].indexOf(number) + 27, 5.15, 3.07, -1.59, 1.14, 1.48)
}

function south(g: Batch, world: World, door: Point) {
  // The glass drum above Entrance 3 and its projecting vestibule sit on separate OSM rings.
  g.ground(302, 218, 47, 15, 0.025, 0xc7bdb1, types.paving)
  const x = 301.7,
    z = 241.8
  g.cylinder(x, 0, z, 15.1, 19.1, 0xa1ccc0, 56, 15.1, glass)
  for (const y of [5.22, 10.38, 15.55, 18.93]) g.cylinder(x, y, z, 15.17, 0.115, silver, 56)
  world.obstacle({
    p: Array.from({ length: 32 }, (_, i) => [x + 15.1 * sin((i * tau) / 32), z + 15.1 * cos((i * tau) / 32)]),
    height: 20,
  })
  g.cylinder(x, 19.1, z, 15.21, 0.31, silver, 56)
  for (let i = 0; i < 56; i++) {
    const a = (i * tau) / 56
    g.cylinder(x + 15.12 * sin(a), 0, z + 15.12 * cos(a), 0.07, 19.36, silver, 5)
  }
  g.box(302.8, 5.12, 226.5, 14.37, 10.24, 6.92, 0x84afa7, 0, glass)
  doorway(g, [door[0], door[1] - 0.68], 0, 3)
  const holt = facade(g, 267.9, 225.05, -0.803)
  holt.box(0, 7.35, 0, 32.8, 14.7, 1.32, 0x484345, types.panel)
  holt.sign(17, 0, 10.28, -0.72, 14.6, 1.44)
  const harry = facade(g, 330.5, 218.4, -0.015)
  harry.box(0, 5.23, 0.1, 32.5, 10.46, 1, jade, glass)
  harry.box(4, 5.4, -0.47, 16.6, 10.8, 0.59, 0x211f20, types.panel)
  harry.sign(18, 4, 8.24, -0.83, 11.1, 1.06)
  for (const u of [-4, 4, 12]) harry.box(u, 2, -0.86, 7.7, 3.98, 0.4, 0x59717b, glass)
  for (const u of [294.8, 308.2]) {
    planter(g, u, 218.45, 1.43, 1.35, u * 10)
    world.block(u, 218.45, 1.43, 1.35, 0.85)
    for (const a of [-0.66, 0, 0.66]) g.ball(u + a * 0.45, 1.54, 218.45, 0.46, 0.93, 0.38, 0x617f31, 8)
  }
  for (const u of [289, 316]) {
    planter(g, u, 217.9, 2.13, 2, 38 + u)
    world.block(u, 217.9, 2.13, 2)
    for (let j = 0; j < 13; j++) {
      const a = (j * tau) / 13
      const tip: V = [u + cos(a) * 1.14, 2.05 + cos(j * 2) * 0.41, 217.9 + sin(a) * 1.14]
      const crown: V = [u + cos(a) * 0.69, tip[1] + 0.42, 217.9 + sin(a) * 0.69]
      g.rod([u, 0.74, 217.9], crown, 0.04, 0x65752c, 5)
      for (const s of [-1, 1])
        g.tri(
          tip,
          crown,
          [crown[0] + s * 0.17 * sin(a), crown[1] - 0.14, crown[2] - s * 0.17 * cos(a)],
          j % 2 ? 0x819941 : 0x65882c,
        )
    }
  }
  for (let i = -4; i <= 4; i++) g.cylinder(303 + i * 2.4, 0, 212, 0.103, 1.04, silver)
  g.ground(303, 203.61, 6.22, 14.72, 0.053, 0xb59e8c, types.paving)
  for (const i of [-1, 1]) g.ground(303, 203.61 + i * 7.39, 18.55, 0.34, 0.056, 0xa67d62, types.brick)
  for (const x of [290, 313]) {
    g.cylinder(x, 0, 216.4, 0.089, 5.44, silver)
    g.cylinder(x, 5.45, 216.4, 0.105, 0.63, 0xfff8d8, 10, 0.105, types.glow)
  }
  for (let i = -1; i <= 1; i += 2) g.ground(303 + i * 3.1, 204, 0.16, 13, 0.056, chalk, types.lines)
}

function north(g: Batch, door: Point) {
  const { box, sign } = facade(g, door[0], door[1], Math.PI)
  box(0, 9, 1.7, 11.5, 18, 3.9, jade, glass)
  for (const u of [-5.7, 5.7]) box(u, 7, -1, 0.63, 14, 0.72, silver)
  box(0, 13.34, -1, 11.6, 1.31, 0.46, silver, types.panel)
  box(-21, 7.34, 2.53, 30, 14.68, 1.3, 0x555155, types.panel)
  box(17.8, 7.42, 2.82, 23.5, 14.84, 1.23, 0xc4a682, types.panel)
  for (const u of [-26, -14, 16.4, 26.8]) {
    box(u, 5.03, 1.71, 9.45, 10.05, 0.48, 0x69939c, glass)
    box(u, 4.64, 0.36, 9.75, 0.37, 3.3, charcoal)
  }
  g.cylinder(door[0], 17.88, door[1], 7.04, 0.57, silver, 36)
  sign(16, 0, 19.08, -6.41, 9.6, 1.16)
  doorway(g, door, Math.PI, 7)
  // The circular pool in front of Entrance 7 is also a mapped water polygon.
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    g.cylinder(
      340.2 + sin(a) * 3.24,
      0.03,
      550.4 + cos(a) * 3.24,
      0.084,
      0.5 + (i % 3) * 0.44,
      0xb9daec,
      5,
      0.023,
    )
  }
  for (const [u, v] of [
    [-11, -4.13],
    [12, -4.8],
    [23, -4.54],
    [-21, -5],
  ]) {
    box(u, 2.26, v, 0.14, 4.45, 0.14, charcoal)
    box(u, 4.53, v, 0.28, 0.69, 0.28, 0xffdf95, types.glow)
    box(u, 4.94, v, 0.4, 0.094, 0.4, charcoal)
  }
  g.ground(344.5, 552, 81, 35, -0.024, 0xc1b8ad, types.paving)
  const west = facade(g, 210, 554, 2.38)
  west.box(0, 6.32, 0.1, 33, 12.64, 0.98, 0x865749, types.brick)
  west.box(-4, 5.37, -0.83, 13.4, 10.74, 1.2, 0x416069, glass)
  west.sign(16, -4, 9.81, -1.5, 10, 1.48)
  west.sign(19, 9, 7.59, -0.52, 10.9, 1.7)
  for (let i = 0; i < 18; i++) west.box(-15.86 + i * 0.3, 7.2, -0.66, 0.13, 9.9, 0.6, charcoal)
}

function link(g: Batch, door: Point) {
  // Glass walkway between the east entrance and the angled face of P1.
  const { box, sign, p } = facade(g, door[0], door[1], -Math.PI / 4)
  box(0, 9.36, 2, 12.78, 18.72, 7.1, jade, glass)
  box(0, 13.63, 2, 13.5, 1.43, 7.4, chalk, types.panel)
  g.cylinder(532.5, 19.86, 286.7, 10, 0.54, silver, 36)
  sign(16, 0, 20.99, -1.82, 10, 1.12)
  doorway(g, door, -Math.PI / 4, 1)
  box(0, 6.37, -17, 5.34, 1.09, 34, stone, types.panel)
  box(0, 8.06, -17, 4.68, 2.61, 34, jade, glass)
  for (let j = 0; j < 8; j++) {
    const v = (i: number, u: number): V =>
      p(2.36 * cos((i * Math.PI) / 8), 9.33 + 1.1 * sin((i * Math.PI) / 8), u)
    g.quad(v(j, 0), v(j + 1, 0), v(j + 1, -34), v(j, -34), jade, glass, 1, 34)
    for (let t = 2; t < 34; t += 3) g.rod(v(j, -t), v(j + 1, -t), 0.062, silver, 4)
  }
}

function parapet(g: Batch, { p }: Shape, h: number) {
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [a, b] = p[(i + 1) % p.length]
    const len = Math.hypot(a - x, b - z)
    if (len < 0.7) continue
    g.box((x + a) / 2, h + 0.19, (z + b) / 2, len + 0.1, 0.48, 0.27, silver, Math.atan2(z - b, a - x))
  }
}

export function mall(g: Batch, world: World) {
  const { buildings, mallParts, entrances } = world.city
  const main = buildings.find((b) => b.id === 373162246)!
  const door = (n: number) => entrances.find((e) => e.number === n)!.p
  g.polygon(main, 9.88, stone, types.panel, 0)
  g.polygon(main, 9.9, 0xc3bfba, types.roofing)
  parapet(g, main, 9.9)
  for (const wing of mallParts) {
    const { id, height: h } = wing
    if (h < 10) continue
    const clear = [1502742674, 1502742679, 1502742664].includes(id)
    const c = clear ? jade : id === 1502742680 ? 0x4b484a : id === 697572513 ? 0xdad8d2 : 0xbbb8af
    if (h > 10) g.polygon(wing, h, c, clear ? glass : types.panel, 9.87)
    g.polygon(wing, h + 0.025, clear ? 0x88a4ab : id % 2 ? 0xb8b7b6 : 0xc8c4bb, types.roofing)
    parapet(g, wing, h + 0.03)
    if (!clear) mechanical(g, wing, h + 0.04, id)
    world.obstacle({ ...wing, height: h + 1.64 })
  }
  // Continuous raised skylights over the concourses.
  for (const [x, z, len, a] of [
    [348, 404, 205, -0.79],
    [384, 301, 76, 0.8],
    [279, 388, 96, -0.02],
    [383, 433, 63, 0.8],
    [453, 352, 54, -0.79],
  ]) {
    g.box(x, 11, z, 9, 2, len, 0xaba9a1, a, types.panel)
    g.ground(x, z, 8.4, len - 0.7, 12.08, 0x71929e, glass, a)
  }
  south(g, world, door(3))
  north(g, door(7))
  link(g, door(1))
  for (const n of [8, 9]) {
    const p = door(n)
    const { box } = facade(g, ...p, -2.36)
    box(0, 6, 1, 11.6, 12.02, 3.74, jade, glass)
    doorway(g, p, -2.36, n)
  }
  const simons = facade(g, 444, 574, Math.PI + 0.012)
  simons.box(0, 7.8, 0, 66.9, 15.6, 1.2, 0xe0dfdb, types.panel)
  for (let i = -32; i <= 32; i++) simons.box(i, 7.7, -0.68, 0.14, 15.4, 0.41, 0xc1c4bf)
  simons.sign(20, 0, 10, -0.94, 14.8, 3.1)
  const walmart = facade(g, 611, 411.4, Math.PI - 0.012)
  walmart.box(0, 7.47, 1.22, 26, 14.94, 3.1, 0x245994, types.panel)
  walmart.box(0, 2.54, -0.49, 21.3, 5.08, 1.85, 0x42616d, glass)
  walmart.sign(21, 0, 10.3, -0.46, 21, 3.3)
  walmart.box(0, 5.4, -2, 23.5, 0.69, 5.1, silver)
}
