import { Batch, cos, sin, tau, types, type V } from './geometry.ts'
import { facade, silver, jade, mechanical } from './architecture.ts'
import type { Point, Shape, World } from './world.ts'

const cap = 0xcfcdc5
const skylight = 0x90bac7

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
  const spring = h + 1.38
  box(0, (spring + 8.6) / 2, len / 2, width + 0.56, spring - 8.6, len, 0xb1b4b2, types.panel)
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

function lantern(g: Batch, world: World, x: number, z: number, h: number, r: number) {
  g.cylinder(x, h, z, r, 2.38, 0x817d77, 32, r, types.panel)
  g.cylinder(x, h + 2.34, z, r + 0.24, 0.26, cap, 32)
  g.cylinder(x, h + 2.55, z, r - 0.06, 2.78, skylight, 32, r * 0.63, types.curtain)
  g.cylinder(x, h + 5.3, z, r * 0.63, 0.21, silver, 32)
  g.cylinder(x, h + 5.47, z, r * 0.6, 1.04, 0x567683, 32, r * 0.3, types.curtain)
  g.cylinder(x, h + 6.47, z, r * 0.31, 0.21, cap, 32)
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    g.rod(
      [x + r * cos(a), h + 2.62, z + r * sin(a)],
      [x + r * 0.63 * cos(a), h + 5.4, z + r * 0.63 * sin(a)],
      0.098,
      silver,
      4,
    )
  }
  world.block(x, z, r * 1.63, r * 1.63, h + 6.7)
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

// NRCan's surface model shows a fan-shaped roof at the west end of the
// mall. Its edge rises to about 21 m at the centre and tapers at both ends.
function westFan(g: Batch, world: World) {
  const p = (i: number, r: number): V => {
    const a = (i * Math.PI) / 24
    return [286 - 31 * sin(a) * r, 11.8 + 8.9 * sin(a) * r, 378 + 34 * cos(a)]
  }
  for (let j = 0; j < 24; j++) {
    const a = p(j, 1),
      b = p(j + 1, 1)
    g.quad([a[0], 8.95, a[2]], [b[0], 8.95, b[2]], b, a, 0xd7dfe0, types.curtain, 4, 8)
    for (let i = 0; i < 4; i++) {
      const r = i / 4
      g.quad(
        p(j, r),
        p(j + 1, r),
        p(j + 1, r + 0.25),
        p(j, r + 0.25),
        i === 3 ? 0x9ec5ce : 0xd5d9db,
        i === 3 ? types.curtain : types.panel,
        4.4,
        7,
      )
    }
    g.rod(p(j, 0), a, 0.106, silver, 5)
    g.rod(a, b, 0.14, cap, 5)
  }
  g.box(286, 10.37, 378, 0.34, 2.99, 68, cap)
  world.block(271, 378, 30, 61, 21)
}

// Plant rooms, bright membrane repairs and return ducts break up the
// uninterrupted roof between the arcades. The equipment layout is illustrative.
function plantRooms(g: Batch, world: World) {
  const plots = [
    [310, 314, 0],
    [356, 299, 0.01],
    [333, 395, 0.78],
    [307, 405, 0.015],
    [323, 463, -0.78],
    [389, 354, -0.78],
    [419, 403, 0.78],
    [234, 485, 0.79],
    [234, 528, 0.013],
    [450, 398, -0.77],
    [476, 386, 0.8],
    [309, 473, 0.79],
    [397, 309, -0.77],
    [339, 323, 0.78],
    [216, 382, 0],
    [258, 314, 1.55],
    [365, 409, -0.79],
    [218, 462, 0.014],
    [223, 512, 1.56],
    [381, 466, 0.79],
  ]
  for (const [i, [x, z, a]] of plots.entries()) {
    const { box, p } = facade(g, x, z, a)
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
    world.block(x, z, size + 1, 6.11, 11.6)
  }
}

// Approximate exposed roof heights checked against the 1 m NRCan HRDEM
// surface and ground samples. Retain mapped heights where later additions,
// rooftop plant or construction distort the measurements.
const roofHeights: Record<number, number> = {
  697471293: 12,
  697572513: 12.6,
  1502742664: 17.8,
  1502742665: 10.6,
  1502742666: 7,
  1502742673: 12.2,
  1502742674: 18.6,
  1502742677: 13,
  1502742679: 18.2,
  1502742681: 12,
  1502742682: 13.3,
  1502742686: 9,
  1502742687: 17.3,
}

export function mallRoof(g: Batch, world: World) {
  // These parts tile the footprint, including the 5 m door pods and the large
  // 10 m core. Extruding the whole outline first hides the low entrances.
  for (const wing of world.city.mallParts) {
    const { id, base } = wing
    const first = g.positions.length
    const h = roofHeights[id] ?? wing.height
    // The west atrium has a raked curtain wall and an overhanging roof.
    if (id === 1502742683 || id === 1502742685) continue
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
    g.polygon(shell, h, c, clear ? types.curtain : types.panel, base)
    g.polygon(
      shell,
      h + 0.025,
      clear ? 0x88a4ab : id === 1502742686 ? 0x9f9b97 : id % 2 ? 0xb8b7b6 : 0xc8c4bb,
      types.roofing,
    )
    if (h >= 10 && !clear) parapet(g, shell, h + 0.03)
    if (!clear && ![697572513, 1502742680, 1502742686, 1502742673, 1502742677].includes(id))
      mechanical(g, wing, h + 0.04, id)
    // The eastern parking court sits one storey below Square One Drive.
    // Keep each roof level even where the ground rises under that wing.
    if ([1502742671, 1502742672, 1502742674].includes(id)) g.foundation(first, 532, 286)
    else if ([697471293, 1502742673, 1502742675].includes(id)) g.foundation(first, 510, 325)
    else g.foundation(first, 380, 390)
    world.obstacle({ ...wing, height: h + 1.64 })
  }
  const core = g.positions.length
  plantRooms(g, world)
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
    mechanical(g, plot, 9.05, x * z)
  }
  // Follow the diagonal centre court, the east arcades and the western
  // concourse. The east and south galleries are one storey higher.
  westFan(g, world)
  // The west concourse bends toward the Food District from the high
  // north wing. Keep its raised glass above the lower membrane roof.
  vault(g, world, [245, 550], [287, 508], 9, 6.8, 1.59)
  vault(g, world, [248, 497], [270, 519], 9, 5.1, 1.31)
  vault(g, world, [280, 409], [279, 441], 9, 10, 2.9)
  vault(g, world, [285, 361], [337, 362], 9, 5.6, 1.48)
  vault(g, world, [345, 361], [427, 277], 9, 7.5, 1.36)
  vault(g, world, [344, 363], [442, 459], 9, 7.2, 1.4)
  vault(g, world, [353, 449], [448, 361], 9, 7, 1.4)
  vault(g, world, [446, 461], [530, 376], 9, 6, 1.43)
  vault(g, world, [350, 477], [346, 519], 13.3, 6, 1.8)
  vault(g, world, [319, 256], [441, 258], 13, 7, 1.4)
  vault(g, world, [450, 361], [484, 328], 9, 6, 1.8)
  lantern(g, world, 449, 362, 9, 10.6)
  panels(g, 214, 218, 15, 5, 5)
  panels(g, 209, 252, 15, 5, 2)
  panels(g, 414, 522, 12.6, 6, 7)
  g.foundation(core, 380, 390)
  const east = g.positions.length
  vault(g, world, [484, 328], [524, 290], 12.2, 5.7, 1.8)
  vault(g, world, [478, 287], [542, 351], 12.2, 7, 1.8)
  lantern(g, world, 505, 313, 12.2, 6)
  g.foundation(east, 510, 325)
}
