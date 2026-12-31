import { Batch, cos, sin, types, type V } from './geometry.ts'
import { skylights } from './mall-skylights.ts'
import { p5Wing, p5Road, southOpening } from './mall-p5.ts'
import { walmartBacking } from './mall-walmart.ts'
import { simonsBacking } from './mall-simons.ts'
import { facade, silver, mechanical } from './architecture.ts'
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

// Connected areas rising at least 1 m above the HRDEM roof membranes,
// excluding glazed spines and court outlines. The largest clusters form
// plant rooms. The width and rise of each smaller group come from the
// same data. Fan housings, louvres and return ducts are representative.
function plantRooms(g: Batch, world: World) {
  const rooms = [
    // centre, roof, width, depth, rise, orientation
    [230, 334, 7.54, 14.8, 15.9, 1.84, -0.012],
    [304, 327, 7.54, 20.3, 8.8, 1.75, -0.016],
    [304, 344, 7.54, 31.7, 9.21, 1.86, -0.017],
    [305, 376, 7.54, 28.7, 6.47, 1.72, -0.016],
    [264, 440, 6.59, 51.5, 4.61, 2.43, -0.009],
    [280, 470, 6.59, 12.82, 11.37, 4.08, 0.779],
    [304, 493, 6.59, 12.66, 10.21, 3.99, 0.784],
    [392.5, 342.5, 5.55, 20.14, 13.37, 3.49, 0.776],
    [423, 479.5, 5.55, 19.98, 7.62, 1.49, -0.019],
  ]
  for (const [x, z, top, w, d, h, a] of rooms) {
    const f = facade(g, x, z, a),
      { box, p } = f
    box(0, top + h / 2, 0, w, h, d, h > 3 ? 0xa58c7e : 0xb1b1ac, types.panel)
    box(0, top + h, 0, w + 0.26, 0.172, d + 0.211, h > 3 ? 0xaca39c : 0xc1c2c1)
    for (const side of [-1, 1]) {
      box(0, top + h + 0.126, (side * d) / 2, w + 0.27, 0.21, 0.196, 0xb6b1aa)
      box((side * w) / 2, top + h + 0.136, 0, 0.218, 0.225, d + 0.2, 0xb6b1aa)
      for (const q of [-1, 1]) {
        box(
          q * w * 0.244,
          top + h * 0.517,
          side * (d * 0.5 + 0.042),
          w * 0.219,
          h * 0.507,
          0.17,
          0x686460,
          types.panel,
        )
        box(q * w * 0.244, top + h * 0.757, side * (d * 0.5 + 0.076), w * 0.226, 0.113, 0.178, 0x999994)
      }
    }
    world.obstacle({
      p: [p(-w / 2, 0, -d / 2), p(w / 2, 0, -d / 2), p(w / 2, 0, d / 2), p(-w / 2, 0, d / 2)].map(
        ([x, , z]) => [x, z],
      ),
      height: top + h + 0.29,
      minHeight: top,
    })
  }
  const units = [
    // centre, roof, length, rise, orientation
    [247, 308, 7.54, 9.6, 1.38, 0.014],
    [304, 312, 7.54, 8.8, 1.45, 0.041],
    [230, 314, 7.54, 14.96, 1.46, 0.014],
    [290, 327, 7.54, 10.7, 3.12, 1.536],
    [318, 330, 7.54, 3.82, 1.27, -0.088],
    [218, 366, 7.54, 9.23, 1.82, -0.035],
    [231, 373, 7.54, 8.31, 1.368, 1.601],
    [269, 423, 7.54, 13.4, 2.121, 1.571],
    [312, 436, 6.59, 7.11, 1.97, 0.021],
    [302, 445, 6.59, 5.92, 1.89, 0.782],
    [295, 452, 6.59, 5.81, 1.92, 0.782],
    [337, 464, 6.59, 7.82, 2.01, 0.764],
    [349, 464, 6.59, 7.04, 1.82, 1.563],
    [361, 467, 6.59, 10.273, 2.09, 0.817],
    [219, 468, 6.59, 5.274, 1.72, 0.816],
    [327, 469, 6.59, 6.2, 1.937, 0.803],
    [319, 478, 6.59, 6.41, 1.965, 0.803],
    [216, 481, 6.59, 4.23, 1.471, 1.621],
    [391, 281, 5.55, 5.291, 2.412, 0.781],
    [381, 289, 5.55, 8.111, 2.309, 0.787],
    [396, 292, 5.55, 4.243, 1.714, 0.774],
    [469, 303, 5.55, 3.664, 1.506, 0.783],
    [472, 306, 5.55, 3.642, 1.507, 0.789],
    [379, 309, 5.55, 7.613, 1.831, 0.787],
    [449, 311, 5.55, 4.311, 1.33, -0.778],
    [442, 312, 5.55, 5.202, 1.501, -0.786],
    [424, 313, 5.55, 8.862, 1.738, -0.019],
    [444, 317, 5.55, 5.071, 1.919, -0.774],
    [414, 330, 5.55, 8.794, 1.514, 0.778],
    [457, 331, 5.55, 6.121, 1.69, -0.782],
    [353, 335, 5.55, 4.381, 2.066, 0.791],
    [432, 341, 5.55, 3.618, 1.743, 0.772],
    [418, 351, 5.55, 6.025, 1.944, -0.778],
    [412, 365, 5.55, 6.625, 1.521, -0.778],
    [476, 371, 5.55, 6.101, 1.541, -0.778],
    [443, 382, 5.55, 6.119, 1.592, 0.79],
    [351, 383, 5.55, 7.116, 1.874, 0.787],
    [454, 388, 5.55, 5.116, 1.803, 0.793],
    [493, 390, 5.55, 7.717, 1.915, 0.777],
    [359, 390, 5.55, 6.745, 1.782, 0.781],
    [478, 399, 5.55, 5.118, 1.492, 0.788],
    [457, 400, 5.55, 5.989, 1.532, -0.793],
    [347, 402, 5.55, 7.021, 2.083, 0.786],
    [333, 409, 5.55, 4.227, 1.742, 0.766],
    [338, 414, 5.55, 4.229, 1.86, 0.796],
    [454, 415, 5.55, 6.441, 2.703, 0.796],
    [388, 475, 5.55, 12.337, 1.641, -0.777],
    [528, 436, 5.56, 6.397, 1.59, 0.781],
    [474, 480, 5.56, 7.614, 2.093, 1.572],
    // Later additions visible on the west and north extension roofs.
    [236, 508, 10.16, 10.26, 2.117, 0.79],
    [234, 528, 10.16, 12.72, 2.047, 0.016],
    [213, 531, 10.16, 9.347, 2.647, 1.557],
    [251, 535, 10.16, 7.914, 1.911, 0.011],
  ]
  for (const [i, [x, z, top, w, h, a]] of units.entries()) {
    const { box, p } = facade(g, x, z, a)
    box(0, top + 0.103, 0, w + 0.537, 0.221, 3.729, 0x77736e)
    box(0, top + h / 2, 0, w, h, 3.113, i % 4 === 0 ? 0x788288 : 0xb8b9b6, types.panel)
    box(0, top + h, 0, w + 0.193, 0.182, 3.28, cap)
    const count = Math.min(4, Math.floor(w / 2.57))
    for (let j = 0; j < count; j++) {
      const [u, , v] = p(w * ((j + 0.5) / count - 0.5), 0, 0)
      g.cylinder(u, top + h + 0.086, v, 0.977, 0.154, 0x53585a, 10)
      g.cylinder(u, top + h + 0.239, v, 0.241, 0.093, 0xbfc0c1, 6)
    }
    box(-0.136 * w, top + 0.47 * h, -1.596, w * 0.528, h * 0.589, 0.198, 0x525456, types.panel)
    if (w > 6)
      for (const t of [-1, 1]) {
        box(w / 2 + 0.826, top + h * 0.478, t * 0.78, 1.771, h * 0.452, 0.868, cap)
        box(w / 2 + 1.639, top + h * 0.329, t * 0.78, 0.861, h * 0.662, 0.892, 0xb8b8b8)
      }
    world.obstacle({
      height: top + h + 0.31,
      minHeight: top,
      p: [p(-w / 2, 0, -1.67), p(w / 2, 0, -1.67), p(w / 2, 0, 1.67), p(-w / 2, 0, 1.67)].map(([x, , z]) => [
        x,
        z,
      ]),
    })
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
  1502742675: 15.557,
  1502742677: 13,
  1502742680: 12.32,
  1502742681: 12,
  1502742682: 13.3,
  1502742686: 5.55,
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
    // Open the two eastern entrances. Their low glazed doorways, overhead
    // canopies and collisions are placed independently of the core.
    if (id === 1502742674 || (id >= 1502742667 && id <= 1502742670)) continue
    const c =
      id === 1502742680 ? 0x4b484a : id === 697572513 ? 0xdad8d2 : id === 697471293 ? 0xddd8c9 : 0xbbb8af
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
        types.panel,
        base,
      )
    g.polygon(shell, h + 0.025, id === 1502742686 ? 0x9f9b97 : id % 2 ? 0xb8b7b6 : 0xc8c4bb, types.roofing)
    if (id === 1502742686) roofSteps(g, world, wing.p)
    if (h >= 10) parapet(g, shell, h + 0.03)
    if ([1502742671, 1502742672, 1502742676, 1502742681].includes(id)) mechanical(g, wing, h + 0.04, id)
    // The eastern parking court sits one storey below Square One Drive.
    // Keep each roof level even where the ground rises under that wing.
    if (id === 697572513) g.foundation(first, 444, 574)
    else if ([1502742671, 1502742672].includes(id)) g.foundation(first, 532, 286)
    else if ([697471293, 1502742673, 1502742675].includes(id)) g.foundation(first, 510, 325)
    else g.foundation(first, 380, 390)
    if (id !== 1502742686) world.obstacle({ ...wing, height: h + 1.64 })
  }
  const core = g.positions.length
  plantRooms(g, world)
  skylights(g, world)
  // Curved glazed roofs are limited to the cross gallery and food arcade;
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
