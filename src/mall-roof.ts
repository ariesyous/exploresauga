import { Batch, cos, sin, tau, types, type V } from './geometry.ts'
import { skylights } from './mall-skylights.ts'
import { p5Wing, p5Road, southOpening } from './mall-p5.ts'
import { walmartBacking } from './mall-walmart.ts'
import { simonsBacking } from './mall-simons.ts'
import { facade, silver, jade, mechanical } from './architecture.ts'
import type { Point, Shape, World } from './world.ts'

const cap = 0xcfcdc5
const skylight = 0x547683

function parapet(g: Batch, { p }: Shape, h: number) {
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [a, b] = p[(i + 1) % p.length]
    const len = Math.hypot(a - x, b - z)
    if (len < 0.7) continue
    g.box((x + a) / 2, h + 0.19, (z + b) / 2, len + 0.1, 0.48, 0.27, cap, Math.atan2(z - b, a - x))
  }
}

// Curved glazed roofs with two upstands, a ridge, end caps and transverse ribs.
// Route lengths follow the OSM upper-level aisles. Profiles are estimated from
// the 2022 aerial view and the Grand Centre Court interior on Wikimedia Commons.
function vault(g: Batch, world: World, start: Point, end: Point, h: number, width: number, rise: number) {
  const [x, z] = start,
    dx = end[0] - x,
    dz = end[1] - z
  const len = Math.hypot(dx, dz)
  const { box, p } = facade(g, x, z, Math.atan2(dx, dz))
  const spring = h + 0.91
  box(0, (spring + h - 2.16) / 2, len / 2, width + 0.56, spring - h + 2.16, len, 0xb1b4b2, types.panel)
  const ring = (i: number, t: number): V =>
    p((width / 2) * cos((i * Math.PI) / 8), spring + rise * sin((i * Math.PI) / 8), t)
  for (let j = 0; j < 8; j++) {
    g.quad(
      ring(j, 0),
      ring(j + 1, 0),
      ring(j + 1, len),
      ring(j, len),
      skylight,
      types.curtain,
      width * 0.2,
      len,
    )
    for (const t of [0, len]) g.tri(p(0, spring - 0.08, t), ring(j, t), ring(j + 1, t), 0x8fa7b4)
    if (j % 2 === 0) g.rod(ring(j, 0), ring(j, len), 0.074, silver, 4)
  }
  for (const u of [-1, 1]) box(u * (width / 2 + 0.19), spring - 0.07, len / 2, 0.31, 0.37, len, cap)
  const count = Math.ceil(len / 5.2)
  for (let i = 0; i <= count; i++) {
    const t = (i * len) / count
    for (let j = 0; j < 8; j++) g.rod(ring(j, t), ring(j + 1, t), 0.093, silver, 4, 0.093, false)
  }
  world.obstacle({
    height: spring + rise,
    p: [ring(0, 0), ring(0, len), ring(8, len), ring(8, 0)].map(([a, , b]) => [a, b]),
  })
}

// Photovoltaic banks visible on the Simons and Holt Renfrew roofs.
function panels(g: Batch, x: number, z: number, h: number, bays: number, rows: number) {
  const { p, box } = facade(g, x, z, -0.012)
  for (let i = 0; i < rows; i++) {
    const v = i * 6.4
    for (let j = 0; j < bays; j++) {
      const u = j * 8.9
      box(u + 4.16, h + 0.36, v + 2.3, 8.42, 0.59, 4.51, 0x666c74)
      g.quad(
        p(u, h + 0.66, v),
        p(u + 8.32, h + 0.66, v),
        p(u + 8.32, h + 1.49, v + 4.6),
        p(u, h + 1.49, v + 4.6),
        0x2c3c60,
        types.panel,
        8.5,
        4.4,
      )
      box(u + 4.16, h + 1.07, v + 4.56, 8.38, 0.9, 0.12, 0x7a828d)
    }
  }
}

// Plant rooms, bright membrane repairs and return ducts break up the
// uninterrupted roof between the arcades. The equipment layout is illustrative.
function plantRooms(g: Batch, world: World) {
  const plots = [
    [304, 311, 0],
    [359, 299, 0.01],
    [341, 398, 0.78],
    [307, 405, 0.015],
    [325, 467, -0.78],
    [384, 343, -0.78],
    [439, 417, 0.78],
    [236, 508, 0.79],
    [234, 528, 0.013],
    [467, 396, -0.77],
    [480, 373, 0.8],
    [282, 453, 0.79],
    [419, 334, -0.77],
    [333, 311, 0.78],
    [216, 382, 0],
    [243, 323, 1.55],
    [357, 421, -0.79],
    [218, 462, 0.014],
    [213, 531, 1.56],
    [381, 466, 0.79],
  ]
  for (const [i, [x, z, a]] of plots.entries()) {
    const { box, p } = facade(g, x, z, a)
    const top = x < 296 && z > 490 ? 10.16 : z > 432 && x < 372 ? 6.59 : x < 324 ? 7.54 : 5.55
    const first = g.positions.length
    const size = 7.4 + (i % 5) * 1.05
    g.ground(x, z, size + 3, 9.2, 9.063, i % 3 ? 0xa9acac : 0x787373, types.roofing, a)
    box(0, 9.36, 0, size + 0.6, 0.6, 5.54, 0x77736e)
    box(0, 10.28, 0, size, 1.67, 5.12, 0xb5b6b2, types.panel)
    box(0, 11.14, 0, size + 0.22, 0.17, 5.31, cap)
    for (let j = 0; j < 3; j++) {
      const [u, , v] = p((j - 1) * size * 0.26, 0, 0)
      g.cylinder(u, 11.22, v, 0.98, 0.15, 0x707377, 10)
      g.cylinder(u, 11.36, v, 0.84, 0.06, 0x363a3d, 10)
      g.cylinder(u, 11.42, v, 0.24, 0.19, 0xa5a6a4, 8)
    }
    for (const s of [-1, 1]) {
      box(s * size * 0.29, 10.34, -2.67, size * 0.29, 1.3, 0.24, 0x5c6061, types.panel)
      box(size * 0.5 + 2.4, 9.88, s * 1.28, 4.8, 0.92, 1.33, cap, types.panel)
      box(size * 0.5 + 4.8, 9.73, s * 1.28, 1.25, 1.26, 1.36, 0xb7bab7)
    }
    for (let j = first + 1; j < g.positions.length; j += 3) g.positions[j] += top - 9
    world.block(x, z, size + 1, 6.11, top + 2.6)
  }
}

// Approximate exposed roof heights checked against the 1 m NRCan HRDEM
// surface and ground samples. Retain mapped heights where later additions,
// rooftop plant or construction distort the measurements.
const roofHeights: Record<number, number> = {
  697471293: 11.24,
  697572513: 12.6,
  1502742665: 10.6,
  1502742666: 5.56,
  1502742673: 9.39,
  1502742674: 18.6,
  1502742677: 13,
  1502742680: 12.32,
  1502742679: 18.2,
  1502742681: 12,
  1502742682: 13.3,
  1502742686: 5.55,
  1502742687: 17.3,
}

// Original core, west wing and replacement west expansion have distinct
// membrane levels. Retain the measured outer perimeter on each roof step.
function roofSteps(g: Batch, world: World, p: Point[]) {
  const volume = (outline: Point[], top: number, c: number) => {
    const shape = { p: outline }
    g.polygon(shape, top, 0xafa89d, types.panel, 5.39)
    g.polygon(shape, top + 0.022, c, types.roofing)
    world.obstacle({ p: outline, minHeight: 5.2, height: top + 1.63 })
  }
  const seam: Point = [324, 432]
  volume([...p.slice(0, 35), [324, 264.84], seam, ...p.slice(82)], 7.54, 0xaaa59c)
  volume([[372, 473.97], ...p.slice(62, 83), seam, [372, 432]], 6.59, 0xaaa69c)
  const extension: Point[] = [...p.slice(66, 78), [272.4, 488.4], [282.1, 498.8], [293, 498.9], [293, 504.6]]
  volume(extension, 10.16, 0xc5c7c7)
  parapet(g, { p: extension }, 10.23)
  g.polygon(
    {
      p: [
        [234, 474],
        [263, 474],
        [263, 482],
        [250.7, 494],
        [246.3, 494],
        [234, 481],
      ],
    },
    11.34,
    0xb7a095,
    types.panel,
    6.46,
    0xb7a9a3,
  )
  g.box(247.76, 11.41, 478.44, 16.6, 0.16, 4.6, 0x977b68)
}

function walmartRoof(g: Batch, world: World) {
  const first = g.positions.length
  // Tall intake plant on the west strip and a separate penthouse on the
  // east roof are both clearly visible from the P1 side.
  g.box(581.75, 14.65, 361.05, 9.76, 6.98, 29.3, 0x888d91, -0.012, types.panel)
  g.box(581.75, 18.09, 361.05, 10.16, 0.25, 29.71, 0xb2adab, -0.012)
  for (let j = -2; j <= 2; j++) {
    const z = 361.05 + j * 5.44
    g.cylinder(581.75, 18.23, z, 2.27, 0.25, 0x494e53, 12)
    g.cylinder(581.75, 18.46, z, 1.91, 0.08, 0x363a3d, 12)
    g.cylinder(581.75, 18.54, z, 0.46, 0.18, silver, 8)
  }
  for (const x of [576.84, 586.77]) g.box(x, 16.19, 361, 1.41, 2.17, 27.8, 0x4b5153, -0.012, types.panel)
  g.box(622.63, 13.89, 358.57, 31.96, 5.45, 21.23, 0x817976, -0.012, types.panel)
  g.box(622.63, 16.64, 358.57, 32.22, 0.29, 21.55, 0xa2978f, -0.012)
  g.box(622.63, 13.88, 347.89, 10.48, 4.33, 0.37, 0xc3bcb0, -0.012, types.panel)
  for (let j = -1; j <= 1; j++) g.box(622.63 + j * 7.6, 16.96, 359.92, 4.11, 0.66, 2.88, 0xb6b1a6)
  for (const x of [578, 584]) g.box(x, 12.14, 361, 5.15, 1.38, 35.1, 0x565a5d)
  world.block(581.75, 361.05, 10.16, 29.71, 18.67)
  world.block(622.63, 358.57, 32.22, 21.55, 17.21)
  g.foundation(first, 510, 325)
}

export function mallRoof(g: Batch, world: World) {
  // These parts tile the footprint, including the 5 m door pods and the large
  // 10 m core. Extruding the whole outline first hides the low entrances.
  for (const wing of world.city.mallParts) {
    const { id, base } = wing
    const first = g.positions.length
    const h = roofHeights[id] ?? wing.height
    if (id === 1502742687) {
      p5Wing(g, world, wing.p)
      continue
    }
    // The west atrium has a raked curtain wall and an overhanging roof.
    if (id === 1502742683 || id === 1502742685 || id === 1502742664) continue
    // The two curved vestibules and south drum are separate open shells.
    if (id === 1502742678 || id === 1502742679 || id === 1502742684) {
      world.obstacle({ ...wing, height: id === 1502742679 ? 20.12 : 4.89 })
      continue
    }
    const clear = [1502742674, 1502742664, 1502742670, 1502742669].includes(id)
    const c = clear
      ? jade
      : id === 1502742680
        ? 0x4b484a
        : id === 697572513
          ? 0xdad8d2
          : id === 697471293
            ? 0xddd8c9
            : 0xbbb8af
    // Entrance 7 projects beyond the north concourse. Set its opaque rear wall
    // behind the lobby and preserve the true exterior line for collisions.
    const shell =
      id === 1502742682
        ? {
            ...wing,
            p: [...wing.p.slice(0, 7), [355.6, 526.5], [341.8, 526.5], ...wing.p.slice(10)] as Point[],
          }
        : wing
    if (id === 1502742686) southOpening(g, world, wing.p, h)
    else
      g.polygon(
        id === 697471293 ? { p: walmartBacking(wing.p) } : id === 697572513 ? { p: simonsBacking } : shell,
        h,
        c,
        clear ? types.curtain : types.panel,
        base,
      )
    g.polygon(
      shell,
      h + 0.025,
      clear ? 0x88a4ab : id === 1502742686 ? 0x9f9b97 : id % 2 ? 0xb8b7b6 : 0xc8c4bb,
      types.roofing,
    )
    if (id === 1502742686) roofSteps(g, world, wing.p)
    if (h >= 10 && !clear) parapet(g, shell, h + 0.03)
    if (!clear && ![697471293, 697572513, 1502742680, 1502742686, 1502742673, 1502742677].includes(id))
      mechanical(g, wing, h + 0.04, id)
    // The eastern parking court sits one storey below Square One Drive.
    // Keep each roof level even where the ground rises under that wing.
    if (id === 697572513) g.foundation(first, 444, 574)
    else if ([1502742671, 1502742672, 1502742674].includes(id)) g.foundation(first, 532, 286)
    else if ([697471293, 1502742673, 1502742675].includes(id)) g.foundation(first, 510, 325)
    else g.foundation(first, 380, 390)
    if (id !== 1502742686) world.obstacle({ ...wing, height: h + 1.64 })
  }
  const core = g.positions.length
  plantRooms(g, world)
  skylights(g, world)
  // Mechanical equipment sits in the service courts beside the vaulted malls.
  for (const [x, z, w, d] of [
    [318, 314, 46, 69],
    [386, 293, 50, 39],
    [221, 419, 53, 21],
    [235, 465, 60, 38],
    [235, 543, 22, 19],
    [492, 376, 55, 39],
    [421, 416, 41, 32],
    [310, 414, 40, 42],
  ]) {
    const plot: Shape = {
      p: [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
      ],
    }
    const h = x < 296 && z > 490 ? 10.16 : z > 432 && x < 372 ? 6.59 : x < 324 ? 7.54 : 5.55
    mechanical(g, plot, h + 0.038, x * z)
  }

  // Curved glazed roofs are limited to the cross galley and food arcade;
  // the original diagonal aisles instead have narrow pitched roof-lights.
  vault(g, world, [402, 397], [437, 362], 6.53, 8.62, 2.43)
  vault(g, world, [436, 362], [455, 362], 6.53, 8.58, 2.43)
  vault(g, world, [455, 362], [478, 339], 6.53, 8.42, 2.43)
  vault(g, world, [285, 485], [324, 447], 7.04, 8.47, 2.64)
  vault(g, world, [323, 447], [351, 447], 7.04, 8.52, 2.64)
  vault(g, world, [350, 447], [362, 436], 7.04, 8.57, 2.62)
  vault(g, world, [370, 429], [381, 418], 6.32, 8.42, 2.37)
  vault(g, world, [277, 408], [277, 438], 8.03, 7.38, 1.12)
  vault(g, world, [286, 358], [324, 358], 9.39, 7.67, 1.17)
  for (const [x, z, w, d] of [
    [212, 502, 9, 16],
    [267, 544, 8, 11],
    [243, 553, 29, 5],
  ]) {
    g.box(x, 11.36, z, w, 2.42, d, 0xb2ada8, 0.013, types.panel)
    g.box(x, 12.58, z, w + 0.29, 0.22, d + 0.49, 0xb6bfbb)
  }
  // PV banks flank the triangular centre of the Holt Renfrew mechanical court.
  panels(g, 210, 216, 12.34, 1, 5)
  panels(g, 239, 216, 12.34, 2, 5)
  panels(g, 209, 249, 12.34, 5, 2)
  panels(g, 256, 234, 12.34, 2, 4)
  panels(g, 210, 264, 12.34, 4, 2)
  g.box(228.63, 13.05, 231.48, 18.91, 1.58, 21.39, 0x979b9a, -0.012, types.panel)
  for (let i = -1; i <= 1; i++) {
    g.box(225.8, 14.18, 231.2 + i * 5.51, 9.8, 0.92, 4.58, 0xd6d9d7)
    g.box(232.27, 14.08, 231.21 + i * 5.51, 4.31, 0.88, 1.59, 0xe6e6e1)
  }
  panels(g, 414, 497, 13.12, 6, 4)
  panels(g, 414, 524, 13.12, 6, 7)
  g.foundation(core, 380, 390)
  walmartRoof(g, world)
  p5Road(g, world)
}
