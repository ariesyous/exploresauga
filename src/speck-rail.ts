import { type World, type Point } from './world.ts'
import { type Batch, types, type V } from './geometry.ts'
import { signal } from './streets.ts'
import { facade, silver, chalk } from './architecture.ts'
import { pane } from './mall-glass.ts'
import { obstacle, point, steel, stripe, type Group } from './speck-design.ts'

const orange = 0xf07621
const yellow = 0xf5b924
const ink = 0x152327
const halfPi = Math.PI / 2

// OSM platform 1598347633, on the south side of Robert Speck Parkway.
// Metrolinx stop design references show a thin cantilever roof, alternating
// wind screens, white louvers and continuous strip of route information.
// Represent construction in progress, with no train or live arrivals.
function island(g: Batch, glass: Batch | undefined, world: World) {
  const platform = world.city.platforms.find((s) => s.id === 1598347633)
  if (!platform) return
  const [[x, z], [u, v], [r, s], [a, b]] = platform.p
  const yaw = Math.atan2(u - x, v - z),
    length = Math.hypot(u - x, v - z)
  const f = facade(g, (x + u + r + a) / 4, (z + v + s + b) / 4, yaw)
  const { box, p } = f
  for (let i = 0; i < 10; i++) {
    const d = length * ((i + 0.5) / 10 - 0.5)
    box(0, 0.221, d, 4.19, 0.395, length / 10, 0xbebdb8)
    box(0, 0.413, d, 4.24, 0.058, length / 10 - 0.025, 0xd9d6d0)
    for (const q of [-1, 1]) {
      box(q * 1.924, 0.463, d, 0.354, 0.044, length / 10 - 0.029, yellow)
      box(q * 1.942, 0.488, d, 0.054, 0.016, length / 10 - 0.031, 0xe4971a)
    }
  }
  world.obstacle({ ...platform, height: 0.495 })
  // Central modular frame. The two unroofed ends retain the surveyed deck.
  for (let j = -3; j <= 3; j++) {
    const d = j * 4.62
    box(0, 2.375, d, 0.206, 3.87, 0.233, silver)
    box(0, 4.23, d, 3.94, 0.157, 0.256, chalk)
    obstacle(world, f, 0, d, 0.27, 0.28, 4.48)
    if (j === 3) continue
    const mid = d + 2.31
    box(0, 4.427, mid, 4.02, 0.213, 4.608, chalk)
    box(0, 4.56, mid, 4.072, 0.097, 4.622, 0xaeb7ba)
    for (const q of [-1, 1]) {
      box(q * 0.537, 4.287, mid, 0.089, 0.073, 4.594, 0xfff8d7, types.glow)
      box(q * 1.97, 4.524, mid, 0.057, 0.19, 4.624, silver)
    }
    box(0, 3.976, mid, 0.31, 0.465, 4.574, ink)
    if (j === -2 || j === 1) {
      for (const q of [-1, 1])
        facade(g, ...point(f, 0, mid), yaw + halfPi * q).sign(444, 0, 3.98, -0.223, 4.28, 0.402)
      box(0, 2.05, mid, 0.21, 3.18, 4.18, 0x253544)
      for (const q of [-1, 1]) {
        const h = facade(g, ...point(f, 0, mid), yaw + halfPi * q)
        h.sign(444, 0, 3, -0.135, 3.1, 0.53)
        for (let k = 0; k < 12; k++)
          h.box(0.58 + Math.min(k, 11 - k) * 0.101, 1.02 + k * 0.124, -0.137, 0.356, 0.036, 0.071, silver)
        h.box(0.14, 0.987, -0.42, 2.59, 0.116, 0.45, 0xbec3c7)
        for (const t of [-1, 1]) h.box(0.14 + t * 1.08, 0.684, -0.42, 0.138, 0.53, 0.396, steel)
      }
      obstacle(world, f, 0, mid, 1.34, 4.13, 3.84)
    } else if (j === -3 || j === 2) {
      pane(
        glass,
        [p(0, 0.52, d + 0.11), p(0, 0.52, d + 4.48), p(0, 3.68, d + 4.48), p(0, 3.68, d + 0.11)],
        0x7c999b,
      )
      for (let i = 0; i < 24; i++) box(0, 0.68 + i * 0.121, mid, 0.127, 0.038, 3.99, chalk)
      for (const q of [-1, 1]) box(0, 2.04, mid + q * 2.01, 0.146, 3.29, 0.102, chalk)
      obstacle(world, f, 0, mid, 0.21, 4.23, 3.72)
    }
  }
  obstacle(world, f, 0, 0, 4.02, 27.72, 4.72, 4.16)
  const end = facade(g, ...point(f, 0, 24.42), yaw + Math.PI)
  end.box(0, 2.056, 0, 0.151, 3.25, 0.14, steel)
  end.sign(444, 0, 3.48, -0.13, 3.53, 0.51)
  end.box(0, 1.32, 0.09, 0.85, 1.75, 0.324, 0x334245)
  end.box(0, 1.56, -0.087, 0.55, 0.43, 0.067, ink)
  end.box(0, 1.05, -0.079, 0.66, 0.38, 0.088, 0x709644)
  obstacle(world, f, 0, 24.42, 0.85, 0.47, 3.94)
  for (const d of [-28, -19, 18, 28]) {
    for (const q of [-1, 1]) {
      const [px, pz] = point(f, q * 1.56, d)
      g.cylinder(px, 0.46, pz, 0.226, 0.13, ink, 8)
      g.cylinder(px, 0.58, pz, 0.175, 0.79, orange, 8, 0.138)
      for (const h of [0.76, 1.106]) g.cylinder(px, h, pz, 0.17, 0.125, chalk, 8, 0.166)
    }
    box(0, 0.93, d, 3.15, 0.286, 0.122, orange)
    for (let i = -3; i <= 3; i++) box(i * 0.46, 0.933, d, 0.22, 0.29, 0.13, chalk)
  }
}

function crossing(g: Batch, x: number, z: number, u: number, v: number) {
  const span = Math.hypot(u - x, v - z),
    yaw = Math.atan2(u - x, v - z)
  const n = Math.round(span / 1.11)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    g.ground(x + (u - x) * t, z + (v - z) * t, 3.04, 0.521, 0.048, 0xe6e2d8, types.lines, yaw)
  }
}
function intersections(g: Batch, world: World) {
  // Each crossing is parallel to a mapped pedestrian link, including
  // the skewed return immediately beyond the north end of the island.
  g.polygon(
    {
      p: [
        [895.17, 339.91],
        [934, 338.88],
        [936.26, 364.58],
        [895.22, 366.13],
      ],
    },
    0.022,
    0x636568,
    types.road,
  )
  for (const [x, z, xx, zz] of [
    [896.7, 337.28, 934.03, 335.53],
    [897.26, 367.6, 934.7, 364.62],
    [893.98, 341.14, 894.98, 364.31],
    [936.14, 342.81, 936.5, 363.02],
    [911.95, 573.88, 925.8, 570.9],
    [925.8, 570.9, 954.12, 567.13],
  ])
    crossing(g, x, z, xx, zz)
  for (const [x, z, xx, zz] of [
    [921.71, 332.88, 931.07, 332.25],
    [887.43, 342.28, 888.16, 353.85],
    [899.83, 370.82, 915.1, 369.66],
    [941.4, 354.21, 941.61, 362.53],
    [939.82, 565.27, 950.91, 563.96],
    [914.43, 577.06, 927.23, 574.64],
  ])
    stripe(g, x, z, xx, zz, 0.409, 0.049, 0xefede4, types.lines)
  for (const [x, z, a, label, green] of [
    [938.61, 365.91, 0.083, 445, true],
    [892.47, 335.61, Math.PI + 0.083, 445, true],
    [938.85, 333.92, halfPi + 0.041, 446, false],
    [892.16, 369.09, -halfPi + 0.048, 446, false],
    [912.27, 569.31, Math.PI + 0.121, 9, true],
    [953.88, 592.01, 0.089, 9, true],
    [954.52, 571.51, halfPi + 0.127, 446, false],
  ] as const) {
    signal(g, x, z, a, label, green)
    world.block(x, z, 0.37, 0.37, 7.9)
  }
  g.polygon(
    {
      p: [
        [915.41, 577.12],
        [948.86, 572.34],
        [950.48, 589.6],
        [916.39, 595.18],
      ],
    },
    0.022,
    0x66686a,
    types.road,
  )
}

function northerlyTracks(g: Batch, world: World) {
  // Join rail() at its last centreline sample on each side. Continue over
  // Square One Dr to the junction just south of the Rathburn crossing.
  g.path(
    [
      [925, 455],
      [930.62, 523],
      [931.07, 551],
      [928.74, 568.47],
      [923.04, 586.49],
      [905.02, 636.11],
      [897.42, 669.77],
      [893.23, 700.94],
      [893.25, 727.82],
    ],
    10.15,
    0.023,
    0xb3afa7,
    types.concrete,
  )
  for (const r of world.city.tracks) {
    const start = r.id === 1217659246 ? 370.1 : r.id === 1526896054 ? 452.3 : Infinity
    const p = r.p.filter(([, z]) => z >= start && z <= 728.2)
    if (p.length < 2) continue
    g.path(p, 3.28, 0.027, 0x83817e, types.paving)
    for (const s of [-1, 1]) {
      const line = p.map(([x, z], i): Point => {
        const a = p[Math.max(i - 1, 0)],
          b = p[Math.min(i + 1, p.length - 1)]
        const yaw = Math.atan2(b[0] - a[0], b[1] - a[1])
        return [x + s * 0.7175 * Math.cos(yaw), z - s * 0.7175 * Math.sin(yaw)]
      })
      g.path(line, 0.214, 0.032, 0x36373a)
      g.path(line, 0.093, 0.036, 0xb4b8ba)
    }
  }
}

function wire(g: Batch, world: World) {
  // Catenary spans follow the sweeps of the track pair. The wire passes
  // over both junctions with no poles inside the vehicle paths.
  let last: V[] = []
  const anchors = [
    [909.91, 259.42, 0.081, 4.01],
    [915.63, 324.45, 0.077, 3.95],
    [920.02, 381.51, 0.075, 4.07],
    [923.96, 429.84, 0.078, 3.88],
    [927.74, 479.53, 0.078, 3.86],
    [930.63, 525.66, 0.044, 3.98],
    [930.7, 558.42, -0.112, 3.05],
    [926.22, 579.28, -0.358, 2.39, 1],
    [917.15, 602.61, -0.418, 2.43, 1],
    [906.16, 630.06, -0.34, 2.36],
    [897.17, 669.48, -0.149, 2.24],
    [893.46, 704.71, -0.01, 2.19],
    [893.29, 727.83, 0.049, 2.48],
  ]
  for (const [x, z, yaw, w, gap] of anchors) {
    const { p, box } = facade(g, x, z, yaw)
    if (!gap) {
      g.cylinder(x, 0.047, z, 0.246, 0.61, steel, 8)
      g.cylinder(x, 0.45, z, 0.154, 8.54, 0x56636c, 8, 0.096)
      box(0, 7.89, 0, w * 2 + 0.98, 0.13, 0.15, steel)
      box(0, 1.72, 0, 0.325, 0.34, 0.303, yellow)
      world.block(x, z, 0.42, 0.42, 9.16)
    }
    const here: V[] = []
    for (const s of [-1, 1]) {
      const lower = p(s * w, 5.56, 0),
        upper = p(s * w, 7.76, 0)
      if (!gap) {
        g.rod(p(0, 8.62, 0), upper, 0.047, steel, 4, 0.047, false)
        g.rod(p(s * w * 0.41, 7.81, 0), p(s * w, 5.77, 0), 0.045, silver, 5, 0.045, false)
      }
      g.rod(lower, upper, 0.022, ink, 4, 0.022, false)
      here.push(lower, upper)
    }
    if (last.length) for (let i = 0; i < 4; i++) g.rod(last[i], here[i], 0.025, ink, 4, 0.025, false)
    last = here
  }
}

export function speckRail(group: Group, world: World, glass?: Batch) {
  const g = group(914, 304, 'street')
  island(g, glass, world)
  intersections(g, world)
  const rails = group(921, 558, 'street')
  northerlyTracks(rails, world)
  wire(rails, world)
}
