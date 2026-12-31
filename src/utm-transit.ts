// The main gate at Mississauga Road and the MiWay bays on Inner Circle.
// The landmark, vehicle livery and stop furniture follow Commons photos
// 182264241, 182264237, 182363277 and 183860278.
import { facade } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import { pane } from './mall-glass.ts'
import { tree, bench } from './props.ts'
import { bus } from './terminal.ts'
import type { World, Point } from './world.ts'

const ivory = 0xf2f2ed,
  blue = 0x034d80,
  black = 0x20262c,
  glassBlue = 0x375061,
  metal = 0x969e9e,
  dark = 0x4e5457,
  orange = 0xed5726,
  cement = 0xb9b6ac
const pi = Math.PI,
  sides = [-1, 1]

function gateway(g: Batch, world: World) {
  const x = -4651.4,
    z = -1893.5,
    angle = 1.435
  const f = facade(g, x, z, angle)
  const first = g.positions.length
  // Horizontally bedded limestone, stepped backwards and cantilevered.
  const colors = [0xa49f94, 0xb5afa4, 0xc1b6a7, 0x847f75, 0xbeb4a4, 0xa59b8f]
  const course = (
    u: number,
    v: number,
    y: number,
    length: number,
    d: number,
    n: number,
    du: number,
    dv: number,
  ) => {
    const step = 0.233
    for (let j = 0; j < n; j++) {
      const a = u + du * j,
        b = v + dv * j,
        w = length + Math.cos(j * 61.02) * 0.441
      f.box(
        a,
        y + j * step,
        b,
        w,
        step - 0.01,
        d + Math.sin(j * 11.243) * 0.17,
        colors[(j + n) % colors.length],
        types.concrete,
      )
      f.box(
        a,
        y + j * step + 0.061,
        b - 0.162,
        w + 0.184,
        0.068,
        d - 0.2,
        colors[(j * 5 + n) % colors.length],
        types.concrete,
      )
    }
  }
  course(-1.041, 0, 0.084, 10.295, 4.041, 8, -0.071, 0.022)
  course(-4.883, 0.71, 1.936, 6.404, 3.392, 23, -0.111, 0.042)
  course(-0.066, -0.241, 1.926, 11.334, 3.519, 14, -0.018, -0.042)
  course(0.991, -1.196, 3.021, 8.632, 2.487, 8, -0.126, -0.048)
  course(4.552, 0.447, 2.178, 4.131, 3.261, 11, 0.125, 0.055)
  f.box(-0.372, 1.242, -2.777, 15.03, 0.749, 0.914, ivory)
  f.sign(402, -0.437, 1.241, -3.296, 13.962, 0.715)
  g.foundation(first, x, z)
  const polygon = (f: ReturnType<typeof facade>, w: number, d: number) =>
    [
      [-w, -d],
      [-w, d],
      [w, d],
      [w, -d],
    ].map(([u, v]): Point => {
      const [x, , z] = f.p(u, 0, v)
      return [x, z]
    })
  world.obstacle({ p: polygon(f, 7.14, 2.839), height: 5.024 })
  const south = facade(g, -4649.6, -1921.44, 1.352)
  south.box(0, 0.683, 0, 9.965, 1.416, 3.346, cement, types.concrete)
  south.box(0, 1.722, 0, 10.513, 0.947, 3.422, ivory)
  south.sign(402, 0, 1.686, -1.863, 10.182, 0.77)
  world.obstacle({ p: polygon(south, 4.973, 1.64), height: 2.184 })
  for (const [x, z, h] of [
    [-4642, -1882, 10.08],
    [-4652.6, -1874.32, 7.48],
    [-4641, -1897, 11.61],
    [-4641, -1927.8, 14.2],
    [-4647, -1930, 10.66],
  ])
    tree(g, x, z, h, Math.round(Math.abs(x * 281)), false, false)
  for (const [x, z, offset] of [
    [-4660.5, -1899.5, -1],
    [-4659.3, -1917.45, 1],
  ]) {
    g.cylinder(x, 0, z, 0.157, 0.511, cement)
    g.cylinder(x, 0.438, z, 0.092, 8.576, metal, 8, 0.054)
    const end: V = [x - 2.386, 10.921, z]
    g.rod([x, 8.734, z], end, 0.068, metal, 6)
    g.box(end[0], end[1], z, 1.058, 0.164, 0.387, dark)
    g.rod([x, 6.694, z], [x, 6.602, z - offset * 2.514], 0.068, metal, 6)
    const q = facade(g, x, z - offset * 2.358, pi / 2)
    q.box(0, 6.116, 0, 0.481, 1.293, 0.212, 0xeab43c)
    for (let j = 0; j < 3; j++) {
      const u = q.p(0, 6.504 - j * 0.384, -0.166)
      g.rod(u, q.p(0, 6.504 - j * 0.384, -0.267), 0.147, j === 2 ? 0x47894a : black, 8)
    }
  }
}

function express(g: Batch, world: World, x: number, z: number, yaw: number) {
  // The MiExpress fleet here includes 60-foot articulated buses. Two
  // white and blue sections flank a separate ribbed accordion joint.
  const f = facade(g, x, z, yaw),
    { box, p } = f
  const first = g.positions.length
  const tire = (u: number, v: number) => {
    const side = Math.sign(u)
    const disk = (a: number, b: number, r: number, col: number, n: number) =>
      g.rod(p(u + side * a, 0.483, v), p(u + side * b, 0.483, v), r, col, n)
    disk(-0.215, 0.034, 0.47, 0x211f20, 14)
    disk(0.03, 0.052, 0.331, metal, 12)
    disk(0.052, 0.073, 0.178, 0x687176, 9)
    for (let j = 0; j < 8; j++) {
      const t = (j * pi) / 4,
        a = 0.483 + 0.239 * Math.sin(t),
        b = v + 0.239 * Math.cos(t)
      g.rod(p(u + side * 0.062, a, b), p(u + side * 0.071, a, b), 0.029, dark, 4)
    }
  }
  for (const [a, b] of [
    [-9.172, 0.826],
    [1.887, 9.164],
  ]) {
    const lo = a + 0.1,
      hi = b - 0.1,
      centre = (a + b) / 2,
      d = b - a
    box(0, 0.3, centre, 2.211, 0.239, d - 0.514, dark)
    box(0, 0.741, centre, 2.476, 0.934, d, ivory)
    box(0, 1.814, centre, 2.498, 1.432, d, black)
    box(0, 2.739, centre, 2.491, 0.544, d, a < 0 ? blue : ivory)
    box(0, 3.071, centre, 2.316, 0.189, d - 0.33, ivory)
    box(0, 3.233, centre, 2.131, 0.228, d * 0.592, 0xc6c8c7)
    const n = a < 0 ? 7 : 5
    for (const side of sides) {
      const q = (v: number, y: number) => p(side * 1.263, y, v)
      for (let i = 0; i < n; i++) {
        const u = lo + (i * (hi - lo)) / n,
          v = u + (hi - lo) / n - 0.061
        g.quad(q(u, 1.289), q(v, 1.289), q(v, 2.372), q(u, 2.372), glassBlue, types.smoked, 1.2, 1.18)
      }
      if (a < 0) {
        g.quad(q(lo, 0.284), q(lo, 1.146), q(hi, 1.146), q(hi - 0.923, 0.284), blue)
        g.quad(q(lo, 2.413), q(lo, 2.956), q(hi - 1.23, 2.956), q(hi, 2.413), blue)
      } else {
        box(1.262 * side, 0.398, centre, 0.026, 0.259, d - 0.331, blue)
        for (let j = 0; j < 7; j++) box(side * 1.262, 1.21 + 0.103 * j, b - 0.706, 0.048, 0.062, 1.231, dark)
      }
      const [px, , pz] = p(1.273 * side, 0, centre)
      facade(g, px, pz, yaw - (side * pi) / 2).sign(33, 0, a < 0 ? 0.716 : 2.713, -0.038, 1.241, 0.367)
    }
  }
  for (let j = 0; j < 11; j++)
    box(
      0,
      1.74,
      0.859 + j * 0.099,
      2.386 + (j % 2) * 0.093,
      2.674 + (j % 2) * 0.115,
      0.107,
      j % 2 ? dark : 0x72797a,
    )
  for (const v of [-8.18, -1.944, 4.593]) {
    box(-1.295, 1.332, v, 0.057, 2.186, 1.348, black)
    for (const k of sides) {
      box(-1.329, 1.333, v + k * 0.33, 0.043, 2.057, 0.583, 0x36546c, types.smoked)
      box(-1.371, 0.916, v + k * 0.33, 0.038, 0.036, 0.541, 0xe8b42e)
    }
  }
  for (const v of [-6.429, -0.461, 6.24]) for (const s of sides) tire(1.267 * s, v)
  box(0, 1.712, -9.193, 2.237, 1.577, 0.146, glassBlue, types.smoked)
  box(0, 2.716, -9.173, 2.171, 0.371, 0.117, black)
  f.sign(354, 0, 2.72, -9.287, 2.085, 0.297)
  box(0, 0.748, -9.215, 2.514, 0.745, 0.12, blue)
  box(0, 0.439, -9.381, 2.484, 0.181, 0.269, black)
  box(0, 1.751, 9.189, 2.109, 1.206, 0.131, glassBlue, types.smoked)
  for (const side of sides) {
    box(side * 0.933, 0.775, -9.306, 0.406, 0.198, 0.086, 0xfff8cc, types.glow)
    box(side * 1.084, 0.971, 9.227, 0.155, 0.731, 0.089, 0xa12721)
    g.rod(p(side * 1.148, 2.223, -8.946), p(side * 1.577, 2.451, -9.389), 0.037, dark, 5)
    box(side * 1.587, 2.197, -9.415, 0.157, 0.502, 0.247, black)
    g.rod(p(side * 0.992, 0.585, -9.579), p(side * 0.992, 1.057, -9.598), 0.032, metal, 5)
  }
  for (const y of [0.611, 0.804, 1.037]) g.rod(p(-0.992, y, -9.609), p(0.992, y, -9.609), 0.036, metal, 5)
  g.foundation(first, x, z)
  const ring = [
    [-1.32, -9.461],
    [-1.32, 9.242],
    [1.32, 9.242],
    [1.32, -9.461],
  ].map(([u, v]): Point => {
    const [x, , z] = f.p(u, 0, v)
    return [x, z]
  })
  world.obstacle({ p: ring, height: 3.329 })
}

export function campusTransit(g: Batch, world: World, glass?: Batch) {
  gateway(g, world)
  const yaw = -0.681,
    road = facade(g, -4471, -1653, yaw)
  const curb = (u: number, v: number): Point => {
    const [x, , z] = road.p(u, 0, v)
    return [x, z]
  }
  // Stop 0910, parallel saw-cut pavement and bus layby.
  road.box(4.669, 0.013, 0.21, 3.521, 0.064, 41.127, 0x67696b, types.road)
  road.box(8.219, 0.071, 0.366, 3.692, 0.127, 44.962, 0xbab6ac, types.concrete)
  road.box(6.45, 0.116, 0.318, 0.19, 0.104, 42.958, 0xddd9cf)
  for (let i = 0; i < 8; i++) road.box(3.239, 0.053, -17.058 + i * 4.936, 0.124, 0.014, 1.88, 0xe3e1d6)
  // Stop shelter follows 1499474210. Four open bays, shallow curved cap.
  const x = -4459.75,
    z = -1648.75,
    a = -0.666,
    f = facade(g, x, z, a)
  const first = g.positions.length,
    begin = glass?.positions.length
  f.box(0, 3.144, 0, 3.178, 0.247, 25.124, 0x656c6d)
  f.box(0, 3.293, 0, 2.376, 0.134, 24.965, silverCap)
  for (let j = 0; j <= 8; j++) {
    const v = (j - 4) * 3.045
    f.box(1.177, 1.567, v, 0.104, 3.111, 0.131, metal)
    if (j % 2 === 0) f.box(-1.171, 1.493, v, 0.128, 3.087, 0.137, metal)
    if (j === 8) break
    const p = (t: number, h: number) => f.p(1.18, h, t)
    pane(glass, [p(v, 0.201), p(v + 3.045, 0.201), p(v + 3.045, 2.989), p(v, 2.989)], 0x85b0af)
    f.box(1.171, 1.254, v + 1.52, 0.123, 0.079, 3.064, ivory)
    if (j % 2 === 0) {
      const [u, , w] = f.p(0.48, 0, v + 1.586)
      bench(g, u, w, a + pi / 2)
    }
  }
  g.foundation(first, x, z)
  glass?.foundation(begin ?? 0, x, z)
  for (const [x, z, route] of [
    [-4470.4, -1641.8, 354],
    [-4459.1, -1655.5, 423],
    [-4478.2, -1631, 424],
    [-4504.5, -1596, 354],
  ]) {
    const f = facade(g, x, z, yaw + pi / 2)
    g.cylinder(x, 0.01, z, 0.051, 3.421, dark, 7)
    f.box(0, 2.832, -0.107, 0.657, 1.18, 0.082, ivory)
    f.sign(33, 0, 3.198, -0.181, 0.604, 0.218)
    f.sign(route, 0, 2.833, -0.178, 0.618, 0.193)
    for (let j = 0; j < 3; j++)
      f.box(0, 2.671 - 0.096 * j, -0.163, 0.435, 0.031, 0.043, j === 0 ? orange : metal)
  }
  express(g, world, ...curb(4.576, 5.911), yaw + pi)
  bus(g, world, ...curb(4.615, -11.326), yaw + pi, 424)
  for (const t of [-18.543, 15.218]) {
    const [x, z] = curb(-5.854, t)
    tree(g, x, z, 12.533 + t * 0.043, Math.round(173 + t), false, false)
  }
}
const silverCap = 0xb4babb
