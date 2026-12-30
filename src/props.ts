import { Batch, cos, sin, tau, types, type V } from './geometry.ts'
import { random } from './world.ts'

export const ink = 0x243c51,
  white = 0xfff5db,
  steel = 0x456073,
  wood = 0xac6639
export function tree(g: Batch, x: number, z: number, s: number, seed: number, pink = false, detail = true) {
  const r = random(seed)
  const palette = pink
    ? [0xfa819a, 0xffacbf, 0xffc3c2, 0xd95b83]
    : [
        [0x5cae4c, 0x96cc50, 0x81c946, 0x439851],
        [0x24895c, 0x4dbb64, 0x6dce70, 0x1c7859],
        [0x72ad35, 0xb4d741, 0x89c94b, 0x409452],
        [0x249d79, 0x63c46c, 0x66cf8c, 0x218866],
      ][seed % 4]
  g.cylinder(x, 0, z, s * 0.035, s * 0.66, 0x804834, 7, s * 0.021)
  const count = detail ? 6 : 3
  for (let j = 0; j < count; j++) {
    const a = (j * tau) / count + r() * 0.3,
      u = sin(a) * s * 0.18,
      v = cos(a) * s * 0.18
    if (detail) g.rod([x, 0.28 * s, z], [x + u, 0.61 * s, z + v], s * 0.022, 0x754334, 5, 0.008 * s, false)
    const h = 0.52 + r() * 0.2
    g.ball(
      x + u,
      h * s,
      z + v,
      s * (0.17 + r() * 0.11),
      s * (0.15 + r() * 0.14),
      s * 0.21,
      palette[j % 4],
      detail ? 7 : 5,
      detail ? 4 : 3,
    )
  }
  g.ball(x + 0.04 * s, 0.83 * s, z, s * 0.28, s * 0.245, s * 0.275, palette[1], detail ? 8 : 6, detail ? 5 : 3)
}
export function bench(g: Batch, x: number, z: number, a: number) {
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: number) => {
    g.box(x + u * cos(a) + v * sin(a), y, z - u * sin(a) + v * cos(a), w, h, d, c, a)
  }
  for (const end of [-0.85, 0.85]) {
    box(end, 0.22, 0, 0.11, 0.44, 0.54, ink)
    box(end, 0.66, 0.25, 0.075, 0.68, 0.08, ink)
    box(end, 0.63, 0, 0.07, 0.05, 0.55, ink)
    box(end, 0.52, -0.22, 0.06, 0.24, 0.05, ink)
  }
  for (let i = 0; i < 4; i++) box(0, 0.455, 0.16 - i * 0.134, 2.18, 0.075, 0.116, i % 2 ? 0xdb8747 : 0xc36b39)
  for (let i = 0; i < 3; i++) box(0, 0.655 + i * 0.146, 0.207, 2.18, 0.123, 0.062, i % 2 ? 0xc56d3d : 0xe39054)
}
export function lamp(g: Batch, x: number, z: number, h = 6) {
  g.cylinder(x, 0, z, 0.155, 0.36, ink)
  g.cylinder(x, 0.34, z, 0.114, 0.62, steel, 8, 0.082)
  g.cylinder(x, 0.9, z, 0.082, h - 0.86, ink, 8, 0.053)
  g.cylinder(x, h - 0.25, z, 0.098, 0.21, steel)
  g.cylinder(x, h - 0.04, z, 0.14, 0.12, ink, 8, 0.265)
  g.cylinder(x, h + 0.08, z, 0.208, 0.5, 0xfff7d7, 8, 0.295, types.glow)
  g.cylinder(x, h + 0.58, z, 0.35, 0.22, ink, 8, 0.059)
  g.ball(x, h + 0.83, z, 0.07, 0.12, 0.07, ink)
}
export function maple(g: Batch, x: number, y: number, z: number, s: number, color: number) {
  const half = [
    [0, 1],
    [0.19, 0.57],
    [0.4, 0.69],
    [0.31, 0.05],
    [0.58, 0.34],
    [0.59, 0.19],
    [0.91, 0.23],
    [0.8, -0.09],
    [0.96, -0.15],
    [0.44, -0.53],
    [0.53, -0.69],
    [0.04, -0.61],
    [0.047, -1],
  ]
  for (const sign of [-1, 1]) {
    const vertices = half.map(([u, v]): V => [x + sign * s * u, y + s * v, z])
    for (let i = 1; i < vertices.length; i++) g.tri([x, y, z], vertices[i - 1], vertices[i], color)
  }
  g.box(x, y - s * 0.7, z, s * 0.09, 0.6 * s, 0.002, color)
}
export function flag(g: Batch, x: number, z: number, h: number, s: number) {
  g.cylinder(x, 0, z, 0.105, h, steel, 9, 0.055)
  g.cylinder(x, 0, z, 0.22, 0.45, ink)
  g.ball(x, h, z, 0.13, 0.13, 0.13, 0xffba2e)
  const y = h - 1.3 * s
  for (let i = 0; i < 12; i++) {
    const p = (j: number, v: number): V => [
      x + (j * s) / 3,
      y + (v + sin(j * 0.46) * 0.145) * s,
      z + 0.19 * sin(j * 0.72) * s,
    ]
    g.quad(p(i, -1), p(i + 1, -1), p(i + 1, 1), p(i, 1), i < 3 || i > 8 ? 0xf43739 : 0xffffff)
  }
  maple(g, x + 2 * s, y + 0.03 * s, z - 0.24 * s, 0.82 * s, 0xf52c34)
  maple(g, x + 2 * s, y + 0.03 * s, z + 0.24 * s, 0.82 * s, 0xf52c34)
}
export function planter(g: Batch, x: number, z: number, w: number, d: number, seed: number) {
  const rng = random(seed)
  g.box(x, 0.29, z, w, 0.48, d, 0xc6ab91)
  g.box(x, 0.56, z, w + 0.08, 0.12, d + 0.08, 0xffe5c5)
  g.box(x, 0.62, z, w - 0.2, 0.05, d - 0.2, 0x624838)
  for (let i = 0; i < Math.ceil(w * d * 2); i++) {
    const u = x + (w - 0.35) * (rng() - 0.5),
      v = z + (d - 0.35) * (rng() - 0.5)
    g.ball(u, 0.68, v, 0.38, 0.23 + rng() * 0.2, 0.34, [0x479953, 0x64be55, 0x85c349][i % 3], 5, 3)
    for (let b = 0; b < 3; b++)
      g.ball(
        u + 0.19 * sin(i + b * 2),
        0.91 + rng() * 0.17,
        v + 0.2 * cos(i + b * 2),
        0.09,
        0.086,
        0.09,
        [0xf84455, 0xff9f16, 0xfff0da, 0xfd5b96][i % 4],
        5,
        3,
      )
  }
}
export function car(g: Batch, c: number) {
  g.box(0, 0.48, 0, 1.85, 0.6, 4.2, c)
  g.box(0, 0.77, 0.06, 1.84, 0.19, 4.02, c)
  g.box(0, 1.06, -0.23, 1.68, 0.58, 2.37, 0x23445a)
  g.box(0, 1.375, -0.24, 1.68, 0.095, 2.38, c)
  for (const s of [-1, 1]) {
    g.box(0, 0.53, s * 2.1, 1.84, 0.15, 0.08, ink)
    g.box(s * 0.62, 0.68, 2.13, 0.45, 0.18, 0.08, 0xfffcec)
    g.box(s * 0.63, 0.67, -2.13, 0.4, 0.19, 0.08, 0xf64432)
    g.box(s * 0.837, 1.05, -0.36, 0.052, 0.58, 0.09, ink)
    for (const e of [-1, 1]) {
      g.rod([s * 0.77, 0.36, e * 1.33], [s * 0.97, 0.36, e * 1.33], 0.36, 0x1f2e3d, 10)
      g.rod([s * 0.97, 0.36, e * 1.33], [s * 0.99, 0.36, e * 1.33], 0.19, 0xa3b2ba, 8)
    }
  }
}
export function person(g: Batch, shirt: number, skin: number, pants: number) {
  g.ball(0, 1.57, 0, 0.19, 0.238, 0.19, skin, 6, 4)
  g.ball(0, 1.68, -0.025, 0.21, 0.169, 0.2, 0x452e31, 7, 4)
  g.cylinder(0, 0.72, 0, 0.216, 0.649, shirt, 8, 0.254)
  for (const s of [-1, 1]) {
    g.rod([0.116 * s, 0.8, 0], [0.13 * s, 0.095, s * 0.135], 0.109, pants, 6, 0.085)
    g.box(s * 0.13, 0.088, s * 0.135 + 0.04, 0.18, 0.156, 0.297, 0x303344)
    g.rod([s * 0.196, 1.24, 0], [s * 0.3, 1, -s * 0.09], 0.101, shirt, 7)
    g.rod([s * 0.3, 1, -s * 0.09], [s * 0.29, 0.736, -s * 0.15], 0.083, skin, 6, 0.067)
  }
}
