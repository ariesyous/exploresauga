import { facade, silver } from './architecture.ts'
import { type Batch, types, sin, cos, tau, type V } from './geometry.ts'
import { type World, type Point } from './world.ts'
import { bench, tree } from './props.ts'
import { obstacle, wall } from './speck-design.ts'
import { windowWall, swing, lettering, warm } from './mall-glass.ts'
import { light } from './civic-design.ts'

const stone = 0xe4d5be,
  dark = 0x292e32,
  grey = 0x595f65,
  roof = 0xc5c1bb,
  iron = 0x45545d
const pi = Math.PI

// Furthest-east points of the concave glass wall from the Princess Royal
// doors to the return by Live Cuisine. The canopy projects another 1.8 m.
const arc: Point[] = [
  [-18.89, 283.89],
  [-15.25, 293.61],
  [-8.29, 310.21],
  [-0.08, 325.6],
  [6.54, 336.91],
  [11.61, 346.4],
]

function theatre(g: Batch, world: World) {
  // The 33 m fly tower stands behind the round auditorium, not on its axis.
  const x = -41.11,
    z = 308.97,
    r = 19.93
  g.cylinder(x, 0, z, r, 22.94, stone, 48, r, types.plaster)
  g.cylinder(x, 22.89, z, r + 0.12, 0.24, grey, 48)
  g.cylinder(x, 23.08, z, r - 0.16, 0.14, roof, 48)
  world.obstacle({
    p: Array.from({ length: 40 }, (_, i) => [x + sin((tau * i) / 40) * r, z + cos((tau * i) / 40) * r]),
    height: 23.37,
  })
  for (const y of [3.53, 7.47, 11.25, 15.17, 19.04])
    g.rod([x, y, z], [x, y + 0.057, z], r + 0.043, 0xaa9c90, 48, r + 0.043, false)
  for (let i = 0; i < 3; i++) {
    const f = facade(g, x, z, ((i - 0.32) * tau) / 48)
    wall(g, f, 0, 0.14, 9.09, -r - 0.05, 2.66, 2, 5, 0x455969, types.smoked)
    for (const h of [2.86, 6.38]) f.box(0, h, -r - 0.13, 2.69, 0.92, 0.21, grey)
  }
  g.box(-64.52, 16.63, 309.47, 19.74, 33.27, 39.85, stone, 0, types.plaster)
  g.box(-64.52, 33.35, 309.47, 20.06, 0.29, 40.04, grey)
  g.ground(-64.52, 309.47, 19.22, 39.55, 33.53, roof, types.roofing)
  for (const h of [7.77, 14.12, 20.38, 26.76]) g.box(-64.52, h, 309.47, 19.81, 0.061, 39.94, 0xaaa499)
  world.block(-64.52, 309.47, 19.91, 39.99, 33.61)
  // The narrow stair prism touches the curved south wall.
  g.box(-48.94, 10.61, 290.67, 5.42, 21.25, 6.44, stone, 0, types.plaster)
  wall(g, facade(g, -48.94, 287.44), 1.34, 0.44, 19.11, -0.006, 1.56, 1, 12, 0x446175, types.smoked)
  g.box(-48.94, 21.32, 290.67, 5.46, 0.21, 6.54, grey)
  world.block(-48.94, 290.67, 5.46, 6.54, 21.55)
  const west: Point[] = [
    [-91.84, 281.64],
    [-54.52, 279.38],
    [-53.07, 316.48],
    [-69.8, 335.24],
    [-88.25, 336.32],
  ]
  g.polygon({ p: west }, 6.27, 0xa4a5a4, types.panel, 0, roof)
  world.obstacle({ p: west, height: 6.38 })
  const low = facade(g, -73.18, 280.49, 0.061)
  wall(g, low, 0, 0.63, 2.19, -0.085, 35.28, 25, 1, 0x415768, types.smoked)
  low.box(0, 6.25, 0, 37.48, 0.31, 0.57, grey)
  for (let i = 0; i < 8; i++) low.box(i * 4.62 - 16.09, 1.33, -0.12, 0.229, 2.59, 0.34, 0xbdbebc)
  g.box(-77.63, 8.32, 310.2, 6.87, 4.27, 30.45, 0xbeb7a9, 0, types.panel)
  g.ground(-77.63, 310.2, 6.91, 30.46, 10.5, roof, types.roofing)
  world.block(-77.63, 310.2, 6.91, 30.46, 10.61)
  for (const z of [298.83, 309.89, 321.36]) {
    g.box(-77.61, 11.14, z, 3.7, 1.31, 5.78, grey, 0, types.panel)
    for (const t of [-1, 1]) g.cylinder(-77.61, 11.81, z + t * 1.29, 1.03, 0.14, dark, 10)
  }
  // Service doors and north-west loading bay off Living Arts Drive.
  const loading = facade(g, -82.29, 335.93, pi + 0.051)
  for (const t of [-2.88, 3.44]) {
    loading.box(t, 2.35, -0.2, 5.31, 4.81, 0.57, dark)
    loading.box(t, 2.22, -0.49, 4.92, 4.51, 0.063, 0x969795, types.panel)
    for (const s of [-1, 1]) g.cylinder(...loading.p(t + s * 2.77, 0.03, -0.74), 0.129, 1.18, 0xe1ad3e, 7)
  }
  // Hemispherical stair and equipment risers punctuate the south elevation.
  g.cylinder(-31.18, 0, 287.1, 2.91, 17.39, stone, 24, 2.91, types.plaster)
  g.cylinder(-31.18, 17.33, 287.1, 2.94, 0.18, grey, 24)
  world.block(-31.18, 287.1, 5.61, 5.7, 17.52)
}

function studios(g: Batch, world: World, glazing?: Batch) {
  // The lower studio wing turns thirty degrees to follow the east–west
  // gallery. Four circular stair towers break the long north façade.
  const x = -11.43,
    z = 380.52,
    yaw = pi + 0.522
  const f = facade(g, x, z, yaw),
    { box, p } = f
  box(0, 7.44, 9.05, 95.82, 14.91, 18.36, stone, types.plaster)
  box(0, 14.94, 9.05, 96.21, 0.21, 18.6, grey)
  const [roofX, , roofZ] = p(0, 0, 9.05)
  g.ground(roofX, roofZ, 95.81, 18.27, 15.06, roof, types.roofing, yaw)
  obstacle(world, f, 0, 9.05, 95.94, 18.4, 15.13)
  for (let j = 0; j < 4; j++) {
    const u = -33.38 + j * 22.89
    g.cylinder(...p(u, 0, -0.39), 2.86, 15.15, 0xd4caba, 20, 2.86, types.plaster)
    g.cylinder(...p(u, 15.15, -0.39), 2.93, 0.21, grey, 20)
    g.cylinder(...p(u, 15.31, -0.39), 2.63, 0.08, roof, 20)
    obstacle(world, f, u, 0, 5.39, 6.39, 15.44)
    for (const v of [-3.5, 3.5]) box(u + v, 7.49, -0.75, 0.74, 15, 1.68, 0xd7cab3, types.plaster)
  }
  for (let j = 0; j < 5; j++) {
    const u = -44.9 + j * 22.89,
      end = j === 0 || j === 4
    for (const h of [2.66, 7.42, 11.86]) {
      const width = end ? 9.37 : 14.9,
        t = end ? u + (j === 0 ? 2.08 : -2.42) : u
      wall(g, f, t, h - 1.44, h + 1.47, -0.2, width, end ? 5 : 9, 2, 0x597481, types.smoked)
      box(t, h - 1.55, -0.57, width + 0.34, 0.24, 1.42, stone)
    }
    box(u, 15.34, 8.72, 1.53, 0.63, 1.54, silver)
    g.cylinder(...p(u, 15.66, 8.72), 0.47, 0.16, grey)
  }
  const tip = facade(g, 25.72, 348.71, -pi / 2 + 0.522)
  for (const y of [2.43, 6.54, 11.1]) light(g, tip, 0, y, 0, 15.76, 2.73, 10, 2, 0x52737f)
  const south = facade(g, 16.47, 343.55, 0.522)
  south.box(0, 8.62, 0.93, 11.71, 8.89, 4.59, stone, types.plaster)
  for (const y of [6.42, 10.74])
    wall(g, south, 0, y - 1.28, y + 1.41, -1.44, 10.95, 7, 2, 0x5e7982, types.smoked)
  windowWall(g, glazing, south, 0, 0.08, 4.12, -0.23, 10.91, 8, grey)
  swing(g, glazing, south, 1.55, -0.38, 2)
  // The underside of the outer wing projects over the glass gallery,
  // stopping short of the open path across the restaurant doors.
  south.box(-5.16, 4.19, -4.12, 5.54, 0.36, 8.12, grey)
  for (const d of [-1.8, -4.02, -6.78]) {
    for (const u of [-3.39, -6.22])
      g.cylinder(...south.p(u, 3.955, d), 0.177, 0.079, warm, 10, 0.175, types.glow)
    south.box(-5.16, 3.995, d - 0.7, 5.54, 0.034, 0.04, dark)
  }
  obstacle(world, south, -5.16, -4.12, 5.54, 8.12, 4.37, 3.96)
}

function atrium(g: Batch, world: World, glazing?: Batch) {
  const p: Point[] = [
    [-72.38, 337.12],
    [-50.44, 310.2],
    [-45.28, 290.19],
    [-29.42, 284.86],
    ...arc,
    [-53.47, 384.99],
    [-57.87, 375.86],
    [-52.51, 372.31],
  ]
  g.polygon({ p }, 16.96, stone, types.plaster, 0, roof)
  world.obstacle({ p, height: 17.06 })
  for (const [x, z] of [
    [-29.1, 294.65],
    [-20.5, 314.8],
    [-31.8, 344.71],
    [-51.91, 343.31],
    [-19.46, 350.56],
    [-28.5, 358.38],
    [-44.8, 356.21],
  ]) {
    g.cylinder(x, 16.94, z, 0.49, 1.18, grey)
    g.cylinder(x, 18.11, z, 0.59, 0.142, 0xd6d8d5)
    g.box(x, 17.06, z, 1.53, 0.16, 1.53, grey)
  }
  // Each pane follows the measured curve. Explicit rails project shadows
  // over the reflective curtain, including the full-height terminal fins.
  for (let j = 1; j < arc.length; j++) {
    const [x, z] = arc[j - 1],
      [u, v] = arc[j],
      w = Math.hypot(u - x, v - z)
    const f = facade(g, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    const { box } = f
    const n = Math.round(w / 1.84)
    wall(g, f, 0, 0.09, 16.94, -0.092, w + 0.08, n, 9, 0x6ea7dd, types.mirror)
    for (let i = 0; i < n; i++) box((i / n - 0.5) * w, 8.46, -0.135, 0.051, 16.84, 0.085, dark)
    for (let i = 0; i <= 9; i++) box(0, 0.14 + 1.852 * i, -0.133, w + 0.09, 0.041, 0.08, dark)
    box(0, 17.22, -0.81, w + 0.31, 0.56, 1.83, grey)
    box(0, 17.47, -0.81, w + 0.34, 0.12, 1.85, roof)
    box(0, 16.84, -0.82, w + 0.34, 0.19, 1.93, dark)
    if (j === arc.length - 1) box(w / 2, 8.87, 6.76, 0.53, 17.81, 17.67, 0x904745, types.panel)
  }
  // South glass entry beneath the cantilever. Three suspended steel arms
  // hold the LAC blade sign between the mast and the mezzanine.
  const entry = facade(g, -24.11, 284.32, 0.091)
  wall(g, entry, 0, 0, 16.86, -0.81, 9.61, 5, 9, 0x7399b3, types.mirror)
  windowWall(g, glazing, entry, 0, 0.14, 3.04, -3.11, 7.71, 6, iron)
  swing(g, glazing, entry, 0, -3.21, 4, 1.07)
  entry.box(0, 3.27, -2, 8.38, 0.41, 3.52, iron)
  for (const s of [-1, 1]) entry.box(s * 3.88, 1.57, -2, 0.31, 3.18, 2.29, grey)
  obstacle(world, entry, 0, -2, 7.99, 2.51, 3.4)
  // Rounded soffit at the pointed end of the swept roof.
  const tip: V = [-22.2, 17.44, 270.77]
  const rim: V[] = [
    [-32.41, 17.44, 284.71],
    [-31.75, 17.44, 281.35],
    [-30.31, 17.44, 277.99],
    [-28.2, 17.44, 275.11],
    [-25.63, 17.44, 272.83],
    tip,
    [-17.21, 17.44, 284.13],
  ]
  const under = (q: V): V => [q[0], q[1] - 0.71 - 0.118 * (q[2] - 270.77), q[2]]
  for (let j = 1; j < rim.length; j++) {
    const a = rim[j - 1],
      b = rim[j]
    g.tri([-24.76, 17.43, 287.48], a, b, roof, types.roofing)
    g.tri([-24.76, 15.15, 287.48], under(a), under(b), grey)
    g.quad(a, b, under(b), under(a), iron, types.panel, 4, 2)
  }
  obstacle(world, entry, 0, -6.75, 9.83, 12.22, 17.44, 14.67)
  const mast: V = [-22.26, 0.11, 276.69]
  g.cylinder(mast[0], 0, mast[2], 0.37, 2.49, silver, 9, 0.326)
  for (const s of [-1, 1]) {
    g.rod(mast, [-22.13 + s * 0.73, 16.53, 272.86], 0.161, iron, 7)
    g.rod(mast, [-22.08, 16.52, 273.92 + s * 1.69], 0.168, iron, 7)
  }
  for (let i = 0; i < 8; i++)
    g.rod(
      [-22.06, 2 + i * 1.74, 276.37 - i * 0.437],
      [-22.06, 2 + i * 1.74, 276.8 - i * 0.217],
      0.078,
      iron,
      5,
      0.078,
      false,
    )
  world.block(mast[0], mast[2], 0.76, 0.76, 16.63)
  const blade = facade(g, -21.82, 279.01, -pi / 2)
  for (const h of [7.9, 9.89]) blade.box(0, h, 0.28, 11.19, 0.145, 0.22, iron)
  blade.box(0, 8.91, 0.21, 8.42, 3.72, 0.75, dark)
  for (const s of [-1, 1]) {
    const side = facade(g, -21.82, 279.01, (s * pi) / 2)
    side.box(0, 8.91, -0.62, 8.09, 3.38, 0.19, 0xf7f2dc)
    lettering(g, side, 459, -0.9, 8.86, -0.74, 3.87, 2.55)
    lettering(g, side, 460, 2.04, 8.83, -0.74, 1.93, 2.29)
  }
  obstacle(world, blade, 0, 0, 8.27, 1.39, 10.89, 6.97)
}

export function arts(g: Batch, world: World, glazing?: Batch) {
  const start = g.positions.length,
    first = glazing?.positions.length ?? 0
  theatre(g, world)
  studios(g, world, glazing)
  atrium(g, world, glazing)
  g.foundation(start, -16, 295)
  glazing?.foundation(first, -16, 295)
  promenade(g, world)
  loadingCourt(g, world)
}

function loadingCourt(g: Batch, world: World) {
  // The loop and underground parking approach in the west loading court
  // bend around a small landscaped island in front of the studio wing.
  const x = -67.81,
    z = 366.78
  g.cylinder(x, 0, z, 5.91, 0.34, 0xaba8a3, 24)
  g.cylinder(x, 0.31, z, 5.59, 0.16, 0x687936, 24)
  for (let j = 0; j < 3; j++) {
    const u = x + 2.83 * sin(2.1 * j),
      v = z + 2.97 * cos(2.1 * j)
    tree(g, u, v, 7.13 + 1.83 * sin(j), 494 + j, false, false)
    world.block(u, v, 0.59, 0.59, 4.27)
  }
  const f = facade(g, -72.62, 363.46, pi / 2)
  for (const s of [-1, 1]) {
    f.box(3.21 * s, 0.52, -4.86, 0.36, 1.09, 10.18, stone, types.concrete)
    obstacle(world, f, 3.21 * s, -4.89, 0.42, 10.17, 1.05)
    f.box(3.21 * s, 1.53, -5.2, 0.076, 0.076, 9.73, iron)
    for (let j = 0; j < 5; j++) f.box(3.21 * s, 1.21, -0.67 - j * 2.32, 0.069, 0.82, 0.069, iron)
  }
  f.box(0, 1.65, 0.09, 5.97, 3.34, 0.31, grey, types.panel)
  f.box(0, 1.37, -0.17, 5.59, 2.79, 0.34, dark, types.panel)
  f.box(0, 3.07, -0.25, 6.78, 0.68, 0.84, stone)
  f.sign(447, -1.82, 3.05, -0.77, 1.74, 0.58)
  obstacle(world, f, 0, 0, 6.19, 0.68, 3.37)
}

function promenade(g: Batch, world: World) {
  // A continuous walk from the Princess Royal drop-off to the park and
  // restaurant entrance. The public service loop is at z=273, not under
  // the fly tower. Retain its full mapped width in both directions.
  g.polygon(
    {
      p: [
        [-28.82, 275.95],
        [-14.02, 275.5],
        [3.64, 305.2],
        [14.31, 324.22],
        [29.18, 336.67],
        [19.22, 344.31],
        [10.31, 346.76],
        [-13.27, 310.59],
        [-27.19, 287.33],
      ],
    },
    0.085,
    0xc5c2b9,
    types.plaster,
  )
  g.ground(-23.48, 262.33, 16.92, 13.77, 0.089, 0xd3cabc, types.concrete)
  for (let j = 0; j < 5; j++) g.ground(-23.46, 256.49 + j * 1.29, 14.6, 0.11, 0.109, 0xbfab85)
  const entry = facade(g, -22.34, 263.6)
  for (const u of [-5.8, 0, 5.8]) {
    for (const v of [-6, -3.2, -0.4]) entry.box(u, 0.52, v, 0.073, 1.03, 0.073, silver)
    entry.box(u, 1, -3.2, 0.081, 0.073, 5.67, silver)
    obstacle(world, entry, u, -3.2, 0.084, 5.71, 1.08)
  }
  for (const x of [-18.71, -17.46, -16.22, -14.97, -13.72]) {
    g.cylinder(x, 0, 279.51, 0.083, 0.96, iron, 7)
    g.cylinder(x, 0.81, 279.51, 0.088, 0.07, silver, 7)
    world.block(x, 279.51, 0.18, 0.18, 1)
  }
  for (const [x, z] of [
    [-38.14, 283.28],
    [-34.79, 283.28],
    [-8.01, 293.19],
    [-7.18, 295.32],
    [5.57, 326.77],
  ]) {
    const a = x < -25 ? 0 : -1.992
    bench(g, x, z, a)
    obstacle(world, facade(g, x, z, a), 0, 0, 2.19, 0.72, 1.05)
  }
  // Low circular retaining bed in the northeast view, with conifers and
  // the linear seat wall along the east side of the performance lawn.
  const rim: Point[] = []
  for (let i = 0; i < 36; i++) {
    const a = (tau * i) / 36
    rim.push([24.58 + 13.96 * sin(a), 321.12 + 10.67 * cos(a)])
  }
  g.polygon({ p: rim }, 0.47, 0x6f4b3e, types.plaster, 0, 0x87914a)
  // Keep the mapped park walk on the grass side of this low kerb.
  g.path([...rim, rim[0]], 0.237, 0.49, 0x997667)
  for (const [x, z, h] of [
    [21.78, 320.17, 15.7],
    [24.1, 316.62, 9.1],
    [48.2, 288.09, 12.2],
    [44.3, 303.37, 10.34],
    [53.2, 312.43, 9.22],
    [34.38, 269.2, 7.92],
  ]) {
    g.cylinder(x, 0.022, z, 0.21, h * 0.71, 0x5b4c39, 7, 0.086)
    // Stagger sprays along the trunk. The fan becomes narrower toward
    // the tip and branches trail below the central spine.
    for (let j = 0; j < 36; j++) {
      const a = j * 2.393,
        dx = sin(a),
        dz = cos(a),
        y = h * (0.135 + j * 0.022)
      const d = h * (0.161 - 0.0037 * j) * (1 + 0.19 * sin(j * 7))
      const c = [0x384c36, 0x435838, 0x263f31, 0x334b38][j % 4]
      g.rod([x, y, z], [x + d * dx, y - 0.19, z + d * dz], 0.061, 0x4d4437, 4, 0.026, false)
      for (const side of [-1, 1]) {
        const cx = x + 0.73 * d * dx,
          cz = z + 0.73 * d * dz
        const v = (s: number, t: number): V => [
          cx + dz * d * 0.71 * s + dx * d * 0.38 * t * side,
          y + h * 0.123 * t,
          cz - dx * d * 0.71 * s + dz * d * 0.38 * t * side,
        ]
        g.quad(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), c, types.foliage)
      }
    }
    world.block(x, z, 0.61, 0.61, h * 0.82)
  }
  for (const [x, z, h] of [
    [32, 321, 10],
    [29, 324, 12],
    [29, 313, 13],
    [58, 300, 12],
    [54, 278, 12],
    [47, 276, 11],
    [35, 279, 8],
    [12, 266, 8],
    [43, 325, 10],
    [60, 333, 11],
    [52, 380, 12],
    [45, 392, 12],
    [31, 388, 11],
    [6, 408, 9],
    [-94.4, 321, 9],
    [-92, 304, 8],
  ]) {
    tree(g, x, z, h, 285 + z + x, false, false)
    world.block(x, z, 0.47, 0.47, h * 0.6)
  }
  g.box(12.12, 0.438, 276.3, 32.06, 0.91, 0.62, stone)
  world.block(12.12, 276.3, 32.06, 0.62, 0.94)
  // The freestanding pierced stone sculpture by the mirrored lobby.
  const f = facade(g, 6.67, 332.61, 0.69),
    { p, box } = f
  box(0, 0.19, 0, 1.87, 0.43, 1.31, 0xaaa59d)
  const curve = (i: number, r: number, d: number): V =>
    p(-r * sin(0.16 + (tau * i) / 27), 1.87 + r * 1.29 * cos(0.16 + (tau * i) / 27), d)
  for (let j = 0; j < 22; j++) {
    const r = 1.21 - j * 0.018,
      t = 1.21 - (j + 1) * 0.018
    for (const d of [-0.282, 0.282])
      g.quad(curve(j, r, d), curve(j, r - 0.331, d), curve(j + 1, t - 0.331, d), curve(j + 1, t, d), 0xb6b4ae)
    for (const a of [0, -0.331])
      g.quad(
        curve(j, r + a, -0.282),
        curve(j, r + a, 0.282),
        curve(j + 1, t + a, 0.282),
        curve(j + 1, t + a, -0.282),
        0x898b86,
      )
  }
  box(0, 0.68, 0, 0.49, 0.78, 0.38, 0x928e87)
  g.rod(p(-0.69, 2.06, 0.27), p(0.9, 1.58, -0.23), 0.21, 0x9d9e9a, 8)
  obstacle(world, f, 0, 0, 2.06, 1.19, 3.47)
  // Tall black planting bowls and spring growth by the entrance canopy.
  for (const [x, z] of [
    [11.92, 339.63],
    [21.75, 340.05],
    [-30.43, 282.11],
  ]) {
    g.cylinder(x, 0.02, z, 0.28, 0.8, 0x262723, 13, 0.611)
    g.cylinder(x, 0.82, z, 0.616, 0.067, dark, 13)
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4
      g.ball(
        x + 0.417 * sin(a),
        0.963 + 0.141 * cos(a),
        z + 0.417 * cos(a),
        0.195,
        0.222,
        0.194,
        j % 3 ? 0x687936 : 0x9b6737,
        5,
        3,
      )
      g.rod(
        [x, 0.86, z],
        [x + sin(a) * 0.54, 1.58 + 0.31 * sin(j * 1.77), z + 0.5 * cos(a)],
        0.014,
        0x795e43,
        4,
        0.006,
        false,
      )
      const pt = (s: number, t: number): V => [
        x + 0.38 * sin(a) + 0.18 * s * cos(a),
        1.05 + t * (0.31 + 0.12 * sin(a)),
        z + 0.38 * cos(a) - 0.18 * s * sin(a),
      ]
      g.quad(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), j % 4 ? 0x739043 : 0xb54131, types.foliage)
    }
    world.block(x, z, 1.06, 1.06, 1.35)
  }
}
