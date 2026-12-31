import { type World, type Point } from './world.ts'
import { type Batch, type V, types } from './geometry.ts'
import { facade, silver, charcoal, chalk } from './architecture.ts'
import { flag, bench, tree } from './props.ts'
import { lettering } from './mall-glass.ts'
import { type Group, type Face, steel, stone, stripe, point, obstacle, screen } from './speck-design.ts'

// The interlocking folded diamonds repeat on both black faces of the
// granite monument and on each individual property directory.
function motif(g: Batch, { p }: Face, u: number, y: number, v: number, r: number) {
  for (const [dx, dy, c1, c2] of [
    [-1, 0, 0x082682, 0x0455e3],
    [0, 1, 0x143c97, 0x0495bb],
    [0, -1, 0x163fc4, 0x00b4af],
    [1, 0, 0x019e88, 0x7ade13],
  ]) {
    for (const s of [-1, 1]) {
      const x = u + dx * r,
        h = y + dy * r
      const pt = (du: number, dv: number, d: number, z: number) => p(x + s * du * r * d, h + dv * d * r, z)
      for (const [d, z, c] of [
        [1.04, v, chalk],
        [0.927, v - 0.015, s === 1 ? c2 : c1],
      ])
        g.quad(pt(0.01, 0.33, d, z), pt(0.5, 0.69, d, z), pt(0.5, -0.34, d, z), pt(0.01, -0.72, d, z), c)
    }
  }
}
function directory(g: Batch, world: World, x: number, z: number, a: number, n: number) {
  const f = facade(g, x, z, a)
  f.box(0, 0.13, 0, 1.72, 0.26, 0.74, 0xada9a3)
  f.box(0, 1.68, 0, 1.51, 3.19, 0.55, 0x191d25)
  f.box(0.784, 2.15, 0, 0.097, 2.31, 0.59, 0x8bd635)
  f.box(0, 3.31, 0, 1.63, 0.096, 0.69, 0x242628)
  lettering(g, f, 433 + n, 0, 2.62, -0.292, 1.37, 1.05)
  motif(g, f, -0.37, 1.72, -0.29, 0.17)
  lettering(g, f, 432, 0.29, 1.72, -0.29, 0.81, 0.47)
  for (const y of [1.27, 1.06, 0.85, 0.64]) f.box(0, y, -0.28, 1.21, 0.049, 0.03, silver)
  obstacle(world, f, 0, 0, 1.6, 0.72, 3.36)
}

function fountain(g: Batch, world: World) {
  // Fountain node 598727728. A level pool above the sloping corner and a
  // series of shallow concentric weirs, visible from both carriageways.
  const x = 959.2,
    z = 381.6
  const first = g.positions.length
  g.cylinder(x, -0.12, z, 7.98, 1.13, 0x57434a, 36)
  g.cylinder(x, 1, z, 8.06, 0.11, 0x8d7775, 36)
  g.cylinder(x, 1.067, z, 7.74, 0.061, 0x7495a1, 36, 7.74, types.water)
  const cx = x + 0.51,
    cz = z + 2.75
  for (let n = 0; n < 6; n++) {
    const h = 1.14 + n * 0.167,
      r = 5.31 - n * 0.36
    g.cylinder(cx, h - 0.016, cz, r, 0.154, 0x584550, 28)
    g.cylinder(cx, h + 0.13, cz, r + 0.033, 0.048, 0x95b2b8, 28, r + 0.033, types.water)
  }
  // Falling sheets over the spillway and the small central fountain jets.
  for (let i = 0; i < 24; i++) {
    const a = -0.1 + i * 0.091
    const at = (r: number, y: number, off: number): V => [
      cx + Math.sin(a + off) * r,
      y,
      cz - Math.cos(a + off) * r,
    ]
    for (let j = 0; j < 5; j++) {
      const r = 5.39 - j * 0.36,
        h = 1.156 + j * 0.167
      if ((i + 2 * j) % 4 === 1) continue
      const d = 0.034 + 0.025 * Math.sin(4 * i + j)
      g.quad(at(r, h, -d), at(r, h, d), at(r - 0.064, h + 0.187, d), at(r - 0.064, h + 0.187, -d), 0xc9dedf)
    }
    if (i % 3 === 0) {
      const high = 2.94 + 0.41 * Math.cos(i * 0.47)
      for (let j = 0; j < 5; j++) {
        const pt = (t: number) => at(2.26 + t * 2.8, 2.15 - 0.83 * t + (high - 1.77) * 4 * t * (1 - t), 0)
        g.rod(pt(j / 5), pt((j + 1) / 5), 0.048, 0xc5d9e0, 4, 0.046, false)
      }
    }
  }
  world.obstacle({
    height: 2.23,
    p: Array.from({ length: 20 }, (_, i): Point => [
      x + 8 * Math.sin((Math.PI * i) / 10),
      z + 8 * Math.cos((Math.PI * i) / 10),
    ]),
  })
  const frame = facade(g, 948.93, 377.74, 0.06)
  const granite = 0x534249
  for (const [u, v, w, d] of [
    [5.63, 0.89, 11.26, 1.78],
    [0.94, 6.15, 1.87, 12.3],
  ]) {
    frame.box(u, 1.55, v, w, 3.48, d, granite, types.panel)
    frame.box(u, 3.31, v, w + 0.06, 0.113, d + 0.06, 0x7c6463)
    obstacle(world, frame, u, v, w, d, 3.39)
  }
  for (const [u, v, angle, width] of [
    [5.63, 0, 0.06, 11.26],
    [0, 6.15, Math.PI / 2 + 0.06, 12.3],
  ]) {
    const f = facade(g, ...point(frame, u, v), angle)
    f.box(0, 2.01, -0.081, width + 0.19, 1.98, 0.16, 0x191d25)
    motif(g, f, -2.02, 2.01, -0.184, 0.444)
    lettering(g, f, 432, -0.12, 2.01, -0.185, 2.41, 1.33)
    f.box(0.99, 2.01, -0.189, 0.037, 0.88, 0.044, 0xbfc3c3)
    lettering(g, f, 433, 1.98, 2.01, -0.185, 1.65, 1.07)
  }
  g.foundation(first, 959.2, 381.6)
  // Planting beds, clipped hedge and post lights are on the sloped apron.
  for (const [u, v, w, d] of [
    [5.46, -0.78, 8.04, 1.55],
    [-0.66, 6.76, 1.38, 8.94],
  ]) {
    frame.box(u, 0.175, v, w, 0.45, d, 0x684f50)
    frame.box(u, 0.41, v, w + 0.074, 0.094, d + 0.074, 0x937d71)
    frame.box(u, 0.46, v, w - 0.17, 0.05, d - 0.17, 0x352e29)
    for (let j = -5; j <= 5; j++) {
      const [px, pz] = point(frame, u + (w > d ? j * 0.69 : 0), v + (d > w ? j * 0.79 : 0))
      g.ball(px, 0.567, pz, 0.508, 0.26 + Math.cos(j) * 0.1, 0.487, j % 2 ? 0x3d5a34 : 0x688441, 5, 3)
    }
  }
  for (let i = 0; i < 8; i++) {
    const [px, pz] = point(frame, 3.7 + 1.21 * i, 2.65 + 0.58 * Math.cos(i))
    g.ball(px, 2.79, pz, 1.09, 0.93, 1.13, i % 2 ? 0x52723c : 0x456334, 6, 3)
  }
}

// Model the portal and its return walls only. Underground garages remain
// closed. Where the driveway continues underneath, the lintel collision
// starts above vehicle height rather than blocking the entrance.
export function garage(
  g: Batch,
  world: World,
  x: number,
  z: number,
  yaw: number,
  length: number,
  w: number,
  through = false,
) {
  const first = g.positions.length
  const f = facade(g, x, z, yaw)
  const { box } = f
  const h = 3.54
  box(0, h + 0.46, length / 2, w + 0.88, 0.95, length + 1, stone, types.plaster)
  box(0, h + 0.98, length / 2, w + 1, 0.15, length + 1.2, silver)
  box(0, h + 1.08, length / 2, w + 0.58, 0.07, length + 0.81, 0x797c7a, types.roofing)
  for (const s of [-1, 1]) {
    box(s * (w / 2 + 0.17), h / 2, length / 2, 0.34, h + 0.26, length + 0.51, 0xafa89e, types.concrete)
    box(s * w * 0.5, h / 2, 0, 0.59, h + 0.07, 0.75, chalk)
    box(s * w * 0.29, h - 0.08, length / 2, 0.19, 0.14, length, 0xffecc7, types.glow)
    obstacle(world, f, s * (w / 2 + 0.09), length / 2, 0.56, length + 0.61, h + 0.9)
  }
  if (!through) {
    box(0, h / 2, length, w, h, 0.15, 0x22272a)
    for (let j = 0; j < 9; j++) box(0, 0.44 + j * 0.318, length - 0.096, w, 0.061, 0.059, 0x383d42)
    obstacle(world, f, 0, length, w, 0.34, h)
  }
  f.sign(447, -w * 0.31, h + 0.44, -0.61, 1.74, 0.73)
  box(0.96, h + 0.47, -0.56, w * 0.63, 0.24, 0.12, 0xe3bb35)
  for (let i = 0; i < 12; i++)
    box(0.96 + (i - 5.5) * w * 0.052, h + 0.47, -0.657, w * 0.022, 0.245, 0.042, charcoal)
  box(0, 0.062, length / 2, w, 0.09, length + 0.18, 0x4e5156, types.paving)
  box(0, 0.117, length / 2, 0.137, 0.014, length, 0xdeb838)
  obstacle(world, f, 0, length / 2, w, length, h + 0.98, h - 0.3)
  g.foundation(first, x, z)
}

function fence(g: Batch, x: number, z: number, u: number, v: number) {
  const d = Math.hypot(u - x, v - z),
    n = Math.round(d / 2.68)
  const { box } = facade(g, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
  box(0, 0.56, 0, d, 1.16, 0.022, 0x505855, types.fence)
  for (const y of [0.13, 1.16]) box(0, y, 0, d, 0.067, 0.072, steel)
  for (let i = 0; i <= n; i++) box((i / n - 0.5) * d, 0.61, 0, 0.082, 1.24, 0.095, steel)
}

export function executivePlaza(group: Group, world: World) {
  const g = group(956, 385, 'building')
  const corner: Point[] = [
    [944.54, 372],
    [978.8, 370.8],
    [985.1, 374.4],
    [977.9, 383.9],
    [982.6, 391.8],
    [974.1, 390.1],
    [956, 409.7],
    [948.1, 412.4],
  ]
  g.polygon({ p: corner }, 0.053, 0xbeb7ac, types.pavers)
  fountain(g, world)
  g.cylinder(950.8, 0.06, 372.4, 0.32, 1.03, 0x393c3f, 8)
  g.cylinder(950.8, 1.06, 372.4, 0.35, 0.11, silver, 8, 0.26)
  for (const [x, z] of [
    [948.8, 393.1],
    [971.4, 378.1],
    [972.6, 389.3],
  ]) {
    g.cylinder(x, 0, z, 0.058, 3.76, 0x202733, 7)
    g.cylinder(x, 3.71, z, 0.081, 0.33, 0xf5ead2, 8, 0.23, types.glow)
    g.cylinder(x, 4.03, z, 0.255, 0.075, 0x181d23, 8)
  }
  bench(g, 951.1, 394.1, -1.07)
  for (const [x, z, xx, zz] of [
    [950.7, 402.8, 955.9, 461.7],
    [955.9, 461.7, 960.7, 462.1],
    [951.3, 405.6, 954.2, 402.1],
    [975.1, 372.2, 986.3, 371.5],
    [997.1, 371.1, 1014.4, 370.2],
    [1035.9, 414.1, 1032.3, 429.3],
  ])
    screen(g, world, x, z, xx, zz, 1.15, 1.46)
  garage(g, world, 1009.42, 454.64, 2.36, 15.58, 8.29)
  fence(g, 976.1, 370.5, 1013.4, 367.9)
  fence(g, 1041.1, 406.7, 1046, 364.8)
  directory(g, world, 1031.8, 371.65, 0.13, 1)
  for (const [x, z, size] of [
    [955.9, 405.9, 7.18],
    [953.5, 416.7, 8.42],
    [955.6, 449.4, 11.27],
    [963.3, 391.7, 5.52],
    [991.7, 376.3, 6.18],
    [1008.5, 410.7, 6.2],
  ]) {
    if (!world.onRoad(x, z, 0.39)) tree(g, x, z, size, Math.round(x), false, false)
  }
  // Second tower's walled lot and street-facing lobby.
  const b = group(1004, 281, 'building')
  for (const [x, z, xx, zz] of [
    [983.5, 292.6, 987.5, 296],
    [987.5, 296, 964.4, 322.5],
    [964.4, 322.5, 945.9, 306.5],
    [945.9, 306.5, 969.2, 279.8],
    [969.2, 279.8, 973.4, 283.4],
    [965.6, 324.3, 974, 331],
    [974, 331, 980.4, 323],
    [980.4, 323, 991.4, 331.9],
    [991.4, 331.9, 1006, 313.7],
  ])
    screen(b, world, x, z, xx, zz, 1.01, 1.36)
  directory(b, world, 1033.1, 333, 0.09 + Math.PI, 2)
  const frame = facade(b, 1015.3, 271.7, -0.729)
  for (const s of [-1, 1]) {
    const u = -27.81
    const [x, z] = point(frame, u, s * 11.53)
    frame.box(u, 0.21, s * 11.53, 3.17, 0.59, 7.8, stone)
    frame.box(u, 0.536, s * 11.53, 2.85, 0.127, 7.49, 0x43372c)
    tree(b, x, z, 5.53, 53 + s, false, false)
    obstacle(world, frame, u, s * 11.53, 3.13, 7.77, 0.6)
  }
  stripe(b, 996.13, 257.29, 992.73, 254.24, 9.64, 0.071, 0xc3bcb3, types.pavers)
  const c = group(1125, 408, 'building')
  directory(c, world, 1122.51, 367.54, 0.256, 3)
  garage(c, world, 1167.05, 472.13, -Math.PI / 2 - 0.023, 7.85, 6.02, true)
  for (const v of [468.77, 475.12]) screen(c, world, 1167, v, 1179.36, v + 0.25, 0.68, 0.715)
  const d = group(1135, 274, 'building')
  directory(d, world, 1164.6, 314.86, Math.PI + 0.24, 4)
  for (const [batch, x, z, xx, zz] of [
    [c, 1093.66, 389.9, 1106.61, 374.87],
    [c, 1090.96, 398.1, 1100.08, 386.5],
    [c, 1111.14, 375.42, 1119.58, 382.84],
    [c, 1137.38, 398.3, 1146.09, 406.08],
    [d, 1102.99, 278.4, 1129.62, 302.19],
    [d, 1129.62, 302.19, 1136.96, 299.34],
  ] as const)
    screen(batch, world, x, z, xx, zz, 1.26, 1.16)
  for (const x of [1115.38, 1119.81, 1124.24]) flag(d, x, 300.91 + 0.43 * (x - 1115.38), 9.28, 0.57)
  for (let i = 0; i < 6; i++) {
    const f = facade(d, 1162.9, 243.5, -0.729)
    for (const x of [-0.38, 0.38]) f.box(x, 0.414, (i - 2.5) * 0.86, 0.058, 0.83, 0.067, silver)
    f.box(0, 0.83, (i - 2.5) * 0.86, 0.82, 0.063, 0.069, silver)
  }
}
