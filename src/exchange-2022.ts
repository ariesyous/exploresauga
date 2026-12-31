import { facade } from './architecture.ts'
import { Batch, types, type V } from './geometry.ts'
import { tree } from './props.ts'
import { random } from './world.ts'

// Foreground in Canmenwalker's 2022 aerial. The four parcel corners and
// crane bases were back-projected to the road grade in the oblique photo.
// This is a tour-only reconstruction and never enters the collision map.
export function exchangeWorks() {
  const g = new Batch()
  const rand = random(123113501)
  const cement = 0xb9b9b2,
    iron = 0x866651
  g.polygon(
    {
      p: [
        [306, -23],
        [428, -23],
        [428, 83],
        [283, 83],
      ],
    },
    0.11,
    0xa09d92,
    types.paving,
  )
  g.polygon(
    {
      p: [
        [307, -20],
        [363, -20],
        [351, 80],
        [285, 80],
      ],
    },
    1.62,
    cement,
    types.concrete,
    -1,
    0xb9b7b1,
  )
  for (let k = 0; k < 9; k++) {
    const z = -17 + k * 11
    const x = 309 - k * 2.05
    for (let i = 0; i < 6; i++) {
      const u = x + i * 8.45
      const h = 1 + rand() * 1.5
      g.box(u, 1.62 + h / 2, z, 1.07, h, 1.32, cement)
      if ((i + k) % 3 === 0) g.box(u + 2.3, 1.95, z, 3.51, 0.72, 1.4, 0xb48c5c)
      if (i < 5) {
        g.box(u + 4.12, 1.75, z, 8.1, 0.18, 8.22, i % 2 ? 0x7a7b77 : 0x929393)
        for (const d of [-2.88, 0, 2.88]) g.box(u + 4.12, 1.89, z + d, 8.3, 0.12, 0.23, iron)
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = 326.2,
      z = s === 1 ? 67 : -7,
      h = s === 1 ? 32 : 22
    const first = g.positions.length
    const f = facade(g, x, z, s === 1 ? -0.64 : 0.19)
    const enamel = s === 1 ? 0xf0f0ea : 0xb5231d
    const brace = (a: V, b: V, r = 0.111) => g.rod(a, b, r, enamel, 4)
    for (const side of [-1, 1]) {
      for (const v of [-1, 1]) f.box(side, h / 2, v, 0.24, h, 0.24, enamel)
      for (let y = 0; y < h - 2; y += 3) {
        brace(f.p(side, y, -1), f.p(side, y + 3, 1))
        brace(f.p(-1, y, side), f.p(1, y + 3, side))
      }
      f.box(-13, h, side * 0.86, 47, 0.214, 0.193, 0xf5f1dd)
      for (let j = 0; j < 15; j++) brace(f.p(8 - j * 3, h, side * 0.86), f.p(7 - j * 3, h + 1.5, 0), 0.089)
    }
    f.box(-13, h + 1.5, 0, 47, 0.22, 0.18, 0xe2e3e3)
    f.box(-0.855, h + 1.17, 1.14, 2.01, 1.89, 1.38, 0xe1e1d4)
    f.box(8.51, h + 0.42, 0, 4, 2.48, 2.25, 0x838280)
    f.box(0, h + 3.13, 0, 0.28, 6.25, 0.28, enamel)
    for (const u of [-34, 9]) brace(f.p(0, h + 6.24, 0), f.p(u, h + 1.4, 0), 0.065)
    g.foundation(first, x, z)
  }
  for (const [x, z, a] of [
    [407, -17, -0.16],
    [396, 61, 3.09],
  ]) {
    const f = facade(g, x, z, a)
    f.box(0, 0.58, 0, 3, 1, 3.78, 0x2c2e32)
    f.box(0, 1.67, 0, 2.96, 1.43, 3.25, 0xe6a425)
    f.box(-0.69, 2.41, 0.73, 1.22, 1.82, 1.67, 0x4f5555)
    g.rod(f.p(0.33, 2, -0.25), f.p(4.42, 4.83, 0), 0.48, 0xe5ac2c, 5)
    g.rod(f.p(4.42, 4.83, 0), f.p(6.53, 0.83, 0), 0.35, 0xcb921a, 5)
    f.box(6.58, 0.7, 0, 1.73, 1, 1.55, 0x655244)
  }
  for (const x of [337, 351, 366, 390, 401])
    g.box(x, 1.51, -19.5, 10.4, 3.1, 3.01, x === 366 ? 0x535b5a : 0xcdc9c1, 0, types.panel)
  for (const x of [308, 368, 407]) g.box(x, 1.3, -22.92, 41, 2.5, 0.2, 0x252b36)
  for (const [x, z] of [
    [451, -1],
    [462, -8],
    [457, 3],
    [443, 29],
    [446, 23],
    [532, 74],
    [476, -6],
  ])
    tree(g, x, z, 6.6 + rand() * 4, x + z)
  return g
}
