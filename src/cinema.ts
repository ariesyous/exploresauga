import { facade, silver, charcoal, chalk, mechanical } from './architecture.ts'
import { type Batch, types, cos, sin, tau, type V } from './geometry.ts'
import { type Building, type Point, type World } from './world.ts'

type Face = ReturnType<typeof facade>
const midnight = 0x263551,
  pearl = 0xbdb6ae,
  framing = 0x424951

// The blue diagonal cladding continues around the curved auditorium. Clip
// strips on each segment so neighbouring pieces meet at the mapped corners.
function lattice(g: Batch, ring: Point[], start: number, end: number, top: number) {
  let distance = 0
  for (let i = start; i < end; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[i + 1]
    const width = Math.hypot(a - x, b - z)
    const f = facade(g, x, z, Math.atan2(z - b, a - x))
    for (const s of [-1, 1]) {
      const step = s > 0 ? 4.8 : 7.2
      const axis = (s * distance) % step
      for (let k = axis - width - step * 2; k < top + width + step; k += step) {
        const x0 = Math.max(0, s === 1 ? 3.85 - k : k - top),
          x1 = Math.min(width, s === 1 ? top - k : k - 3.85)
        if (x1 <= x0) continue
        const v = (u: number, dy: number) => f.p(u, k + s * u + dy, -0.028)
        g.quad(v(x0, 0), v(x1, 0), v(x1, -0.14), v(x0, -0.14), s === 1 ? 0x6683a2 : 0x43648d)
      }
    }
    f.box(width / 2, top + 0.05, 0, width + 0.05, 0.19, 0.25, framing)
    distance += width
  }
}

// Hand-drawn planetary landscape lightboxes, with no film artwork.
function billboard(g: Batch, f: Face, u: number, y: number, v: number, w: number, warm: boolean) {
  const h = w * 1.42,
    dusk = warm ? 0x442c40 : 0x152e48,
    sun = warm ? 0xffbf65 : 0x9cdcfa
  const point = (a: number, b: number, t = 0) => f.p(u + a * w, y + b * h, v - t)
  f.box(u, y, v + 0.07, w + 0.34, h + 0.39, 0.25, charcoal)
  f.box(u, y, v - 0.08, w + 0.09, h + 0.11, 0.1, silver)
  f.box(u, y, v - 0.15, w, h, 0.08, dusk)
  for (let i = 0; i < 18; i++) {
    const p = (n: number) =>
      point(-0.12 + 0.26 * cos((n * tau) / 18), 0.08 + 0.18 * sin((n * tau) / 18), 0.23)
    g.tri(point(-0.12, 0.08, 0.23), p(i), p(i + 1), sun, types.glow)
  }
  for (let n = 0; n < 3; n++) {
    const peak = (x: number) => point(x, -0.14 - n * 0.087 + sin(16 * x + 4 * n) * 0.092, 0.25 + n * 0.04)
    for (let i = 0; i < 9; i++) {
      const a = i / 9 - 0.5,
        b = a + 1 / 9
      g.quad(
        peak(a),
        peak(b),
        point(b, -0.47, 0.25 + n * 0.04),
        point(a, -0.47, 0.25 + n * 0.04),
        [warm ? 0xe17b44 : 0x3a919a, warm ? 0xa03f40 : 0x276379, 0x161d2d][n],
      )
    }
  }
  for (let i = 0; i < 3; i++)
    f.box(
      u,
      y + h * (0.395 - i * 0.041),
      v - 0.28,
      w * (i === 0 ? 0.77 : 0.37),
      h * (i === 0 ? 0.043 : 0.015),
      0.06,
      chalk,
    )
}

function lettering(g: Batch, f: Face, u: number, y: number, v: number, w: number) {
  // Oval gold rings over two lines of raised letters.
  for (const r of [1, 0.68, 0.38]) {
    const q = (i: number, b: number) =>
      f.p(
        u + (r + b) * w * 0.222 * cos((i * tau) / 22),
        y + w * (0.188 + (r + b) * 0.073 * sin((i * tau) / 22)),
        v,
      )
    for (let i = 0; i < 22; i++)
      g.quad(q(i, 0), q(i + 1, 0), q(i + 1, -0.16), q(i, -0.16), 0xf8cc59, types.glow)
  }
  f.sign(56, u, y, v, w, w * 0.166)
  f.sign(57, u, y - w * 0.15, v, w * 0.74, w * 0.133)
}

function marquee(g: Batch, world: World, ring: Point[]) {
  // The doors are on the oblique chord through OSM entrance 2156871456.
  const [x, z] = ring[12],
    [a, b] = ring[16]
  const yaw = Math.atan2(z - b, a - x)
  const f = facade(g, (x + a) / 2, (z + b) / 2, yaw)
  const half = Math.hypot(a - x, b - z) / 2
  f.box(0, 6.57, 0.05, 2 * half, 13.14, 0.24, 0x485769, types.smoked)
  for (let i = -2; i <= 2; i++) {
    const side = i * half * 0.482
    f.box(side, 6, -0.16, 0.285, 12, 0.26, pearl)
    f.box(side, 1.25, -0.23, 0.38, 2.5, 0.21, framing)
    // Arched steel cantilevers carry a narrow illuminated soffit.
    const arc = (t: number): V => f.p(side, 5.62 + 4.38 * t - 1.87 * t * t, -0.29 - 5.29 * t)
    for (let j = 0; j < 6; j++) {
      const p = arc(j / 6),
        q = arc((j + 1) / 6)
      g.rod(p, q, 0.164, silver, 6, 0.157, false)
      g.rod(
        [p[0], p[1] - 0.137, p[2]],
        [q[0], q[1] - 0.137, q[2]],
        0.064,
        0xffefc8,
        5,
        0.064,
        false,
        types.glow,
      )
    }
    g.rod(f.p(side, 4.1, -3.05), arc(0.56), 0.05, framing, 5)
  }
  for (let i = -5; i < 6; i++) {
    const u = i * 1.34
    f.box(u, 1.21, -0.17, 1.3, 2.36, 0.21, 0x607881, types.curtain)
    for (const h of [0.12, 1.05, 2.4]) f.box(u, h, -0.285, 1.33, 0.09, 0.07, silver)
    f.box(u + 0.65, 1.25, -0.28, 0.095, 2.42, 0.09, framing)
    f.box(u + 0.41, 1.03, -0.351, 0.047, 0.57, 0.093, pearl)
  }
  f.box(0, 3.59, -1.74, 16.6, 0.25, 3.58, framing)
  f.box(0, 4.84, -3.26, 16.6, 2.48, 0.43, pearl)
  f.sign(58, 0, 6.49, -3.55, 4.9, 1.14)
  for (let i = -2; i <= 2; i++) {
    const u = i * 3.24
    f.box(u, 4.84, -3.5, 3.18, 2.04, 0.06, 0xfffceb, types.glow)
    f.sign([59, 61, 62, 58, 60][i + 2], u, 5.29, -3.725, 2.56, 0.54)
    for (let l = 0; l < 4; l++)
      f.box(u, 4.71 - l * 0.18, -3.56, 1.22 + cos(i + l) * 0.53, 0.063, 0.04, 0x424149)
    for (const v of [-0.89, -2.44]) f.box(u, 3.445, v, 1.95, 0.05, 0.21, 0xffefc3, types.glow)
  }
  // Undulating parapet and the recessed band of glass above the IMAX marquee.
  for (let j = 0; j < 16; j++) {
    const point = (i: number, top: boolean, v: number) => {
      const t = i / 16
      return f.p((t * 2 - 1) * half, (top ? 17.65 : 12.45) - 0.57 * cos(t * Math.PI * 1.26), v)
    }
    for (const d of [-0.375, 0.68])
      g.quad(
        point(j, false, d),
        point(j + 1, false, d),
        point(j + 1, true, d),
        point(j, true, d),
        pearl,
        types.panel,
        1.01,
        5.2,
      )
    for (const top of [true, false])
      g.quad(
        point(j, top, -0.375),
        point(j + 1, top, -0.375),
        point(j + 1, top, 0.68),
        point(j, top, 0.68),
        silver,
      )
  }
  lettering(g, f, 3.2, 15, -0.63, 6.87)
  world.obstacle({
    p: [
      [-half, -0.54],
      [half, -0.54],
      [half, 0.7],
      [-half, 0.7],
    ].map(([u, v]) => {
      const [x, , z] = f.p(u, 0, v)
      return [x, z]
    }),
    height: 18.2,
    minHeight: 10.7,
  })
  for (const d of [-1, 1]) {
    f.box(d * half, 8.77, -0.2, 0.35, 17.54, 1.8, pearl)
    f.box(d * half, 1.8, -0.79, 0.59, 3.6, 1.5, silver)
    f.box(d * half, 9.73, -1.14, 0.12, 14.1, 0.055, 0xffefc7, types.glow)
    for (let t = 0; t < 3; t++) {
      const [a, , b] = f.p(d * (5.28 + t * 1.47), 0, -4.45)
      g.cylinder(a, 0, b, 0.108, 1.08, framing, 7)
      g.cylinder(a, 0.94, b, 0.11, 0.085, silver, 7)
      world.block(a, b, 0.27, 0.27, 1.1)
    }
  }
  for (const i of [13, 15]) {
    const [a, b] = ring[i]
    g.cylinder(a, 0, b, 0.33, 1.05, framing, 9)
    g.cylinder(a, 0.85, b, 0.341, 0.06, pearl, 9)
  }
}

export function cinema(g: Batch, world: World, b: Building) {
  // The former Coliseum is three distinct masses. Follow the OpenStreetMap
  // survey, with roof steps from the CanElevation GTA surface model.
  const p = b.p
  const shell = { p: [...p.slice(0, 13), ...p.slice(16)] }
  g.polygon(shell, 3.78, 0x545251, types.brick, 0)
  g.polygon(shell, 10.75, midnight, types.panel, 3.78, 0x7c7970)
  const stack = (outline: Point[], h: number, c: number) => {
    g.polygon({ p: outline }, h, c, types.panel, 10.75, 0x999692)
    if (h > b.height) world.obstacle({ p: outline, height: h, minHeight: 10.75 })
  }
  stack([...p.slice(16, 41), [-116, 858], [-101, 844], [-82, 832], [-66, 837]], 13.8, midnight)
  stack([...p.slice(41, 49), [-133, 862], [-128, 868]], 16.75, midnight)
  stack([...p.slice(55, 64), [-125, 850]], 14.4, midnight)
  // Stepped roof around the projection rooms.
  g.cylinder(-81.4, 13.77, 851, 16.5, 1.9, 0x8c8a81, 32)
  g.cylinder(-81.4, 15.65, 851, 16.7, 0.27, 0xb7b8b3, 32)
  world.obstacle({
    p: Array.from({ length: 16 }, (_, i) => [
      -81.4 + 16.7 * sin((i * tau) / 16),
      851 + 16.7 * cos((i * tau) / 16),
    ]),
    height: 15.92,
    minHeight: 13.77,
  })
  const equip = [
    [-93, 866, 13.8],
    [-122, 858, 10.75],
    [-113, 837, 10.75],
    [-137, 829, 14.4],
    [-137, 876, 16.75],
  ]
  for (const [x, z, h] of equip)
    mechanical(
      g,
      {
        p: [
          [x - 13, z - 12],
          [x + 13, z - 12],
          [x + 13, z + 12],
          [x - 13, z + 12],
        ],
      },
      h,
      Math.abs(x),
    )
  for (let i = 0; i < 7; i++) {
    const u = -81.4 + 17.4 * sin(i * 0.63),
      v = 851 + 17.4 * cos(i * 0.63)
    g.box(u, 14.67, v, 3.9, 1.75, 2.46, 0x8f9695, i * 0.63, types.panel)
    g.box(u, 15.57, v, 4.02, 0.13, 2.58, 0xd0ccc1, i * 0.63)
    for (const s of [-1, 1])
      g.cylinder(u + s * cos(i * 0.63), 15.64, v - s * sin(i * 0.63), 0.72, 0.15, charcoal, 9)
  }
  for (const [lo, hi, h] of [
    [0, 11, 10.75],
    [16, 27, 13.8],
    [30, 37, 13.8],
    [42, 48, 16.75],
    [56, 62, 14.4],
  ])
    lattice(g, p, lo, hi, h)
  const fin = (x: number, z: number, yaw: number, h: number, w: number) => {
    const f = facade(g, x, z, yaw)
    f.box(0, h / 2, -0.39, w, h, 1.24, pearl, types.panel)
    f.box(0, 1.75, -0.8, w + 0.19, 3.5, 0.99, silver)
    f.box(0, (h + 3) / 2, -1.031, 0.09, h - 3, 0.07, 0xfff3de, types.glow)
  }
  // Four splayed ribs between the doors and the large eastern sign.
  for (let i = 0; i < 4; i++)
    fin(-58.1 + i * 5.21, 837.4 - i * 1.45, 0.263, 15.05 + 0.37 * i, i === 3 ? 1.23 : 0.47)
  fin(-70.3, 820.5, -0.76, 12.38, 2.7)
  fin(-100, 814.7, 0.195, 12.21, 5.14)
  fin(-142.2, 809, -1.03, 15.46, 1.04)
  fin(-63, 883, 2.57, 15.53, 1.39)
  const side = facade(g, -39.9, 848, -Math.PI / 2)
  lettering(g, side, 0, 9.89, -0.4, 11.36)
  lettering(g, facade(g, -80.4, 889.4, Math.PI), 0, 9.92, -0.8, 11.46)
  const back = facade(g, -136.4, 882.97, Math.PI + 0.105)
  back.sign(58, 1, 15.22, -0.26, 10.4, 2.2)
  billboard(g, back, 1, 8.68, -0.42, 6.05, true)
  billboard(g, facade(g, -80.47, 814.91, -0.33), 0, 6.33, -0.38, 5.41, false)
  billboard(g, facade(g, -151.11, 834.65, 1.425), 0, 7.55, -0.35, 7.73, true)
  // Fan of walk-up paving between the approach aisle and the marquee.
  g.polygon(
    {
      p: [
        [-126, 822],
        [-120, 805],
        [-102, 807.2],
        [-89, 806.6],
        [-77, 808.6],
        [-67, 813.4],
        [-56, 820],
        [-49, 821.3],
        [-38.5, 823.3],
        [-37.3, 848],
        [-44, 865],
        [-61, 843],
        [-110, 826],
      ],
    },
    -0.007,
    0xbdbcb3,
    types.concrete,
  )
  const kerb: Point[] = [
    [-111, 806.6],
    [-99, 806.4],
    [-86.9, 806.6],
    [-81.3, 807.4],
    [-76, 808.53],
    [-71, 810.67],
    [-64, 815.5],
    [-56, 820],
    [-48, 821.54],
    [-38, 823.2],
  ]
  g.path(kerb, 0.21, 0.083, 0xf5cb47)
  for (let j = 0; j < 7; j++)
    g.ground(-54.1 + j * 0.61, 816.24 + j * 0.26, 0.28, 7.5, 0.04, 0xf3f0de, types.lines, -0.42)
  marquee(g, world, p)
}
