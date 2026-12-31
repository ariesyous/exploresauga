// Infield, Toronto Pearson. Control-tower centre, roof heights and apron levels
// measured from NRCan's 1 m surface and bare-earth rasters. The horizontal
// survey is the OSM plan, including the bends in the perimeter fence.
import { facade, mechanical, silver } from './architecture.ts'
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { pane, swing } from './mall-glass.ts'
import { parked } from './parking.ts'
import { random, type World, type Building, type Point } from './world.ts'

export const pearsonTowerBuildings = new Set([
  59429816, 59429680, 59429879, 59429920, 59429932, 59429948, 1423202552, 1423202553, 1059690873,
])

type Face = ReturnType<typeof facade>
const pale = 0xe3e6e5,
  light = 0xf1f0ec,
  zinc = 0xa5acaf,
  charcoal = 0x303f4b,
  amber = 0xf7bd35,
  red = 0xca2734,
  steel = 0x6c797e,
  night = 0x162439,
  navy = 0x17253b,
  glassBlue = 0x386179,
  sides = [-1, 1]
const ground = ([x, , z]: V): Point => [x, z]

// All of these mapped exterior rings run clockwise. Local +Z points inside.
function wall(g: Batch, [x, z]: Point, [a, b]: Point) {
  const yaw = Math.atan2(b - z, x - a)
  return { ...facade(g, (x + a) / 2, (z + b) / 2, yaw), width: Math.hypot(x - a, z - b), yaw }
}

function screen(
  g: Batch,
  glass: Batch | undefined,
  f: Face,
  u: number,
  w: number,
  low: number,
  high: number,
  v: number,
) {
  const { p, box } = f
  box(u, (low + high) / 2, v + 0.125, w, high - low, 0.135, 0x243e4c)
  const n = Math.max(1, Math.round(w / 1.65))
  pane(
    glass,
    [p(u - w / 2, low, v), p(u + w / 2, low, v), p(u + w / 2, high, v), p(u - w / 2, high, v)],
    0x76a7bf,
  )
  for (let i = 0; i <= n; i++)
    box(u + (i / n - 0.5) * w, (low + high) / 2, v - 0.025, 0.066, high - low, 0.087, zinc)
  for (const y of [low, high]) box(u, y, v, w + 0.1, 0.086, 0.15, silver)
}

// The upper watch room is smaller than the main cab. In the lower cone,
// open ribs stand proud of the horizontal metal louvres.
function controlTower(g: Batch, world: World, glass?: Batch) {
  const x = 8016.28,
    z = 5542.78
  const start = g.positions.length,
    first = glass?.positions.length ?? 0
  const n = 24
  const pt = (i: number, r: number, y: number): V => [
    x + r * cos((i * tau) / n),
    y,
    z + r * sin((i * tau) / n),
  ]
  const ring = (y: number, r: number, h: number, r2: number, c: number, k = 0) =>
    g.cylinder(x, y, z, r, h, c, n, r2, k)
  const guard = (r: number, y: number, h: number) => {
    for (let i = 0; i < n; i++) {
      g.rod(pt(i, r, y), pt(i, r, y + h), 0.05, steel, 5, 0.05, false)
      for (const d of [0.53, 1])
        g.rod(pt(i, r, y + h * d), pt(i + 1, r, y + h * d), 0.042, silver, 5, 0.042, false)
      if (i % 6 === 0) {
        g.rod(pt(i, r, y + h), pt(i, r, y + h + 0.215), 0.102, charcoal, 6)
        g.ball(...pt(i, r, y + h + 0.288), 0.147, 0.174, 0.147, 0xf13338, 7, 4, types.brake)
      }
    }
  }
  const glazing = (y0: number, r0: number, y1: number, r1: number, outward: boolean) => {
    for (let i = 0; i < n; i++) {
      const q = (k: number, t: number, d = 0) => pt(k, r0 + (r1 - r0) * t + d, y0 + (y1 - y0) * t)
      const paneColor = outward ? 0x49637b : 0x567584
      // An opaque tinted liner keeps the distant cab legible through the angled panes.
      g.quad(
        q(i, 0, -0.12),
        q(i + 1, 0, -0.12),
        q(i + 1, 1, -0.12),
        q(i, 1, -0.12),
        outward ? 0x183649 : 0x445665,
        types.smoked,
      )
      pane(glass, [q(i, 0), q(i + 1, 0), q(i + 1, 1), q(i, 1)], paneColor)
      g.rod(q(i, 0, 0.015), q(i, 1, 0.015), 0.065, charcoal, 5, 0.065, false)
      for (const t of outward ? [0.2, 0.865] : [0.32, 0.67])
        g.rod(q(i, t), q(i + 1, t), 0.035, 0x262f3a, 5, 0.035, false)
    }
  }
  // Buttressed blue skirt over the tower offices.
  ring(4.35, 8.4, 3.22, 4.37, 0x4784a2, types.panel)
  ring(7.55, 4.37, 34.79, 4.36, 0xc7bfb1, types.concrete)
  for (let j = 0; j < 10; j++) ring(8.2 + j * 3.55, 4.382, 0.045, 4.382, 0xaba79f)
  ring(42.04, 4.44, 0.42, 6.51, 0x77787a)
  ring(42.46, 6.51, 0.31, 6.51, zinc)
  ring(42.77, 4.47, 2.56, 4.47, 0xbcb6aa, types.concrete)
  guard(6.37, 42.77, 1.12)
  ring(45.32, 4.47, 7.51, 8.64, 0x356170, types.panel)
  for (let i = 0; i < n; i++) {
    g.rod(pt(i, 4.5, 45.08), pt(i, 8.95, 53.15), 0.142, zinc, 6, 0.13, false)
    g.rod(pt(i, 4.39, 41.57), pt(i, 6.39, 42.46), 0.082, steel, 5, 0.075, false)
    if (i % 3 === 0) g.rod(pt(i, 5.86, 43.68), pt(i, 5.86, 45.52), 0.033, pale, 5)
  }
  for (let j = 0; j < 21; j++) {
    const r = 4.58 + j * 0.199
    ring(45.42 + j * 0.358, r, 0.09, r + 0.03, 0x264657)
  }
  ring(52.82, 9.02, 0.33, 9.1, 0x223b40)
  glazing(53.15, 9.1, 57.43, 11.81, true)
  ring(57.43, 12.08, 0.23, 12.08, 0x344950)
  ring(57.66, 12.08, 0.2, 11.39, silver)
  glazing(57.86, 11.39, 61.59, 7.58, false)
  ring(61.59, 7.64, 0.22, 7.64, steel)
  ring(61.81, 7.64, 0.6, 5.16, 0x273544)
  glazing(62.41, 5.16, 66.12, 7.38, true)
  ring(66.12, 7.59, 0.37, 7.59, charcoal)
  ring(66.49, 7.59, 0.91, 6.71, zinc, types.panel)
  guard(6.43, 67.4, 1.02)
  // Radar and aviation lights.
  ring(67.38, 1.13, 0.61, 1.13, steel)
  ring(67.98, 0.24, 1.2, 0.19, charcoal)
  g.box(x, 69.25, z, 0.58, 0.31, 7.15, 0xb64c4a, 0.12)
  for (const s of sides) {
    g.rod([x + s * 4.4, 67.41, z], [x + s * 4.4, 70.1, z], 0.051, pale, 5, 0.026)
    g.rod([x, 68.04, z], [x, 69.23, z + 2.41 * s], 0.069, steel, 5)
  }
  const disk = (r: number) => Array.from({ length: n }, (_, i) => ground(pt(i, r, 0)))
  world.obstacle({ p: disk(4.4), height: 53 })
  world.obstacle({ p: disk(8.4), minHeight: 4.3, height: 7.6 })
  world.obstacle({ p: disk(6.55), minHeight: 41.96, height: 48.8 })
  world.obstacle({ p: disk(11.92), minHeight: 49, height: 61.8 })
  world.obstacle({ p: disk(7.49), minHeight: 61.1, height: 67.42 })
  g.foundation(start, x, z)
  glass?.foundation(first, x, z)
}

// The A350 is posed at a single instant, in the markings of D-AIVB in
// VynedJ's July 2026 photograph. The original geotag (43.685067, -79.620189)
// projects to (9333.8,5719.1) by Terminal 3, 1.33 km away. To keep the scene
// in one streamed tile we use the parallel centreline of taxiway E instead
// of A. The closer camera reproduces the aircraft and tower sightlines,
// but the foreground parallax changes and there is no T3 gate equipment.
function a350(g: Batch, world: World) {
  const x = 8367.628,
    z = 5528.829,
    yaw = 0.09567
  const { p, box } = facade(g, x, z, yaw)
  const shape = (corners: Point[], low: number, high: number) =>
    world.obstacle({ p: corners.map(([u, v]) => ground(p(u, 0, v))), minHeight: low, height: high })
  const start = g.positions.length
  // Profile stations are [longitudinal position, centre height, radius].
  // The coloured tail joint slopes across the full circumference.
  const stations = [
    [-33.4, 7.15, 0.17],
    [-32.5, 7.06, 0.51],
    [-30.4, 6.81, 1.12],
    [-27.7, 6.5, 1.73],
    [-24.1, 6.08, 2.47],
    [-22.2, 5.91, 2.72],
    [-18, 5.72, 2.97],
    [-11, 5.72, 2.97],
    [16.1, 5.72, 2.97],
    [23, 5.72, 2.97],
    [25.6, 5.67, 2.895],
    [27.4, 5.55, 2.645],
    [28.9, 5.34, 2.31],
    [30.35, 5.02, 1.91],
    [31.27, 4.53, 1.37],
    [32.24, 4.31, 1.01],
    [32.88, 4.17, 0.68],
    [33.28, 4.1, 0.354],
    [33.4, 4.12, 0.018],
  ]
  const shell = stations.map(([v, h, r], j) =>
    Array.from({ length: 32 }, (_, i) => {
      const t = (tau * i) / 32
      return p(r * cos(t), h + r * sin(t), v - (j === 5 ? 1.72 * sin(t) : 0))
    }),
  )
  g.shell(shell.slice(0, 6), navy, types.paint)
  g.shell(shell.slice(5), pale, types.paint)
  for (let i = 1; i < 31; i++) g.tri(shell[0][0], shell[0][i], shell[0][i + 1], steel)
  shape(
    [
      [-1, -30],
      [-2.9, -18],
      [-2.9, 25],
      [-1.85, 30.4],
      [0, 33.4],
      [1.85, 30.4],
      [2.9, 25],
      [2.9, -18],
      [1, -30],
    ],
    2.66,
    8.7,
  )
  shape(
    [
      [-0.32, -34],
      [-0.32, -22],
      [0.32, -22],
      [0.32, -34],
    ],
    7.32,
    17.05,
  )
  const dark = 0x1c2735
  const doorV = [-19.84, -6.2, 11.27, 25.55]
  const station = (v: number) => {
    const j = Math.max(
      1,
      stations.findIndex(([a]) => a >= v),
    )
    const [a, h, r] = stations[j - 1],
      [b, H, R] = stations[j],
      d = (v - a) / (b - a)
    return [h + (H - h) * d, r + (R - r) * d]
  }
  for (const s of sides) {
    const q = (u: number, h: number, v: number) => p(s * u, h, v)
    const skin = (v: number, y: number, d = 0.018) => {
      const [h, r] = station(v)
      return q(Math.sqrt(Math.max(0.0001, r * r - (y - h) ** 2)) + d, y, v)
    }
    // Segmented decals stay on the compound-curved shell, even in close views.
    const patch = (a: number, b: number, y: number, h: number, c: number, d = 0.027) => {
      const steps = Math.max(1, Math.ceil((h - y) / 0.34))
      for (let j = 0; j < steps; j++) {
        const lo = y + ((h - y) * j) / steps,
          hi = y + ((h - y) * (j + 1)) / steps
        g.quad(skin(a, lo, d), skin(b, lo, d), skin(b, hi, d), skin(a, hi, d), c)
      }
    }
    for (let v = -18.75; v < 24.7; v += 0.765) {
      if (doorV.some((a) => Math.abs(a - v) < 0.894)) continue
      for (const [lo, hi, w, w2] of [
        [5.997, 6.073, 0.071, 0.136],
        [6.073, 6.389, 0.136, 0.136],
        [6.389, 6.472, 0.136, 0.07],
      ]) {
        g.quad(skin(v - w, lo), skin(v + w, lo), skin(v + w2, hi), skin(v - w2, hi), dark)
      }
    }
    for (const v of doorV) {
      for (const y of [5.16, 7.28]) patch(v - 0.6, v + 0.6, y, y + 0.051, steel)
      for (const d of sides) patch(v + d * 0.6 - 0.023, v + d * 0.6 + 0.023, 5.16, 7.29, steel)
      patch(v - 0.086, v + 0.086, 6.09, 6.37, charcoal)
      patch(v - 0.285, v + 0.285, 5.56, 5.61, zinc)
    }
    // The lettering is tangent to the upper curvature of the cabin.
    const a = 19.32 - 4.58 * s,
      b = 19.32 + 4.58 * s
    g.quad(
      skin(a, 6.61, 0.146),
      skin(b, 6.61, 0.146),
      skin(b, 7.905, 0.146),
      skin(a, 7.905, 0.146),
      255 << 16,
      types.sign,
    )
    for (const [i, c] of [
      [0, 0xdaa82a],
      [1, red],
      [2, dark],
    ])
      patch(-16.8, -16.29, 5.46 + i * 0.116, 5.58 + i * 0.116, c)
    // Curved black surround and three panes on each side of the nose.
    const windshield = [
      [27.49, 6.03, 6.49],
      [27.78, 5.85, 6.74],
      [28.9, 5.84, 6.89],
      [29.97, 5.92, 6.61],
      [30.73, 5.985, 6.15],
    ]
    for (let i = 1; i < windshield.length; i++) {
      const [a, l, h] = windshield[i - 1],
        [b, L, H] = windshield[i]
      g.quad(skin(a, l, 0.09), skin(b, L, 0.09), skin(b, H, 0.09), skin(a, h, 0.09), 0x111925)
      if (i > 1)
        g.quad(
          skin(a + 0.038, l + 0.073, 0.113),
          skin(b - 0.05, L + 0.075, 0.113),
          skin(b - 0.05, H - 0.067, 0.113),
          skin(a + 0.038, h - 0.075, 0.113),
          0x364455,
        )
    }
    g.tri(skin(30.73, 5.985, 0.11), q(0.0, 6.21, 30.585), skin(30.73, 6.15, 0.11), dark)
    for (const v of [29.97, 30.31, 30.65]) patch(v - 0.057, v + 0.057, 4.47, 4.67, charcoal)
    // Swept wing, rising blended tip, slats, trailing flaps and canoe fairings.
    // Each section describes span, height, leading/trailing station and thickness.
    const wing = [
      [1.73, 3.76, 6.84, -6.47, 0.86],
      [5.66, 4.07, 4.29, -7.13, 0.76],
      [10.19, 4.58, 1.11, -8.18, 0.64],
      [14.77, 5.13, -2.21, -10.08, 0.53],
      [20.33, 5.82, -6.22, -12.23, 0.39],
      [25.68, 6.68, -10.35, -14.47, 0.28],
      [28.73, 7.34, -12.56, -15.85, 0.19],
      [30.63, 8.04, -14.29, -16.7, 0.15],
      [31.8, 9.21, -15.92, -17.54, 0.128],
      [32.375, 10.4, -17.95, -19.2, 0.088],
    ]
    const airfoil = (i: number, t: number, d: number): V => {
      const [u, y, v, w, h] = wing[i]
      return q(u, y + d * h - h * 0.34 * t, v + (w - v) * t)
    }
    for (let i = 1; i < wing.length; i++) {
      const strip = (a: number, b: number, c: number, d: number, col: number) => {
        g.quad(airfoil(i - 1, a, b), airfoil(i, a, b), airfoil(i, c, d), airfoil(i - 1, c, d), col)
      }
      const col = i > 7 ? navy : 0xd0d5d7
      strip(0, 0, 0.18, 0.56, i > 7 ? navy : silver)
      strip(0.18, 0.56, 0.69, 0.34, col)
      strip(0.69, 0.34, 0.735, 0.325, i > 7 ? navy : steel)
      strip(0.735, 0.325, 1, 0, i > 7 ? navy : 0xb5bdc3)
      strip(0, 0, 0.26, -0.57, i > 7 ? navy : 0xaeb7ba)
      strip(0.26, -0.57, 1, 0, i > 7 ? navy : 0xa1acaf)
      if (i >= 2 && i < 7) {
        const [u, h, , w] = wing[i]
        g.rod(q(u, h - 0.47, w + 2.44), q(u, h - 0.52, w - 1.48), 0.42 - i * 0.034, zinc, 7, 0.083)
        g.rod(airfoil(i, 0.73, 0.34), airfoil(i, 1, 0), 0.036, steel, 5)
      }
    }
    g.ball(...airfoil(7, 0.03, 0.07), 0.126, 0.11, 0.19, s > 0 ? 0x8dedb2 : 0xff5550, 6, 4, types.glow)
    for (let j = 1; j < wing.length; j++) {
      const [u0, h0, a, b] = wing[j - 1],
        [u1, h1, c, d] = wing[j]
      shape(
        [
          [s * u0, a],
          [s * u1, c],
          [s * u1, d],
          [s * u0, b],
        ],
        h0 - 0.68,
        h1 + 0.5,
      )
    }
    // Trent XWB nacelle and pylon, annular lip, dark intake, fan and exhaust cone.
    const intake = (v: number) => q(10.12, 2.683, v)
    const nacelle = [
      [2.73, 1.45],
      [3.53, 1.78],
      [4.91, 1.968],
      [7.34, 1.976],
      [8.39, 1.845],
    ]
    g.shell(
      nacelle.map(([v, r]) =>
        Array.from({ length: 26 }, (_, j) => {
          const u = (tau * j) / 26
          return p(10.12 * s + r * cos(u), 2.683 + r * sin(u), v)
        }),
      ),
      light,
      types.paint,
    )
    for (const [v, r, R, w, c] of [
      [4.91, 1.984, 1.984, 0.048, silver],
      [7.34, 1.989, 1.989, 0.048, silver],
      [8.39, 1.845, 1.763, 0.265, silver],
      [8.655, 1.563, 1.563, 0.016, dark],
    ])
      g.rod(intake(v), intake(v + w), r, c, 24, R)
    for (let j = 0; j < 18; j++) {
      const blade = (r: number, t: number) => q(10.12 + r * cos(t), 2.683 + r * sin(t), 8.687)
      const t = (tau * j) / 18
      g.quad(blade(0.27, t), blade(1.5, t + 0.28), blade(1.52, t + 0.435), blade(0.27, t + 0.248), 0x394653)
    }
    g.rod(intake(8.69), intake(9.01), 0.316, steel, 14, 0.063)
    g.rod(intake(2.75), intake(1.22), 1.46, steel, 20, 1.018)
    g.rod(intake(1.22), intake(1.2), 0.911, night, 20)
    g.rod(intake(1.2), intake(0.47), 0.527, zinc, 12, 0.1)
    box(10.12 * s, 4.38, 2.51, 0.67, 0.62, 5.71, steel)
    g.rod(q(10.12, 4.61, 5.99), q(10.12, 4.81, -1.98), 0.067, silver, 7, 0.385)
    shape(
      [
        [s * 8.26, 2.12],
        [s * 12, 2.12],
        [s * 12, 8.68],
        [s * 8.26, 8.68],
      ],
      0.62,
      4.67,
    )
    // Horizontal stabilizer, swept fin, tail light and circular bird motif.
    for (const a of sides)
      g.quad(
        q(0.6, 6.84 + a * 0.18, -24.61),
        q(9.66, 7.91, -29.86),
        q(9.66, 7.91, -31.62),
        q(0.58, 6.81 + a * 0.18, -30.11),
        a > 0 ? pale : zinc,
      )
    g.rod(q(0.6, 6.84, -24.61), q(9.66, 7.91, -29.86), 0.166, silver, 7, 0.04)
    const fin = (y: number, v: number, d = 0) => q(0.36 - (y - 7.1) * 0.027 + d, y, v)
    g.quad(fin(7.12, -30.4), fin(7.12, -20.7), fin(16.9, -31.18), fin(17.05, -34.1), navy)
    g.tri(fin(16.9, -31.18), fin(17.05, -31.97), fin(17.05, -34.1), navy)
    g.rod(fin(7.23, -20.92), fin(16.89, -31.13), 0.049, silver, 5)
    const roundel = (t: number) => fin(11.03 + 1.83 * sin(t), -28.86 + 1.83 * cos(t), 0.026)
    for (let i = 0; i < 32; i++)
      g.rod(roundel((i * tau) / 32), roundel(((i + 1) * tau) / 32), 0.043, pale, 4, 0.043, false)
    const bird = (v: number, y: number) => fin(11 + y, -28.86 + s * v, 0.034)
    g.quad(bird(-1.5, 0.48), bird(-0.39, 0.38), bird(0.22, -0.16), bird(-0.4, -0.18), pale)
    g.quad(bird(-1.09, -0.61), bird(0.78, 0.36), bird(1.53, 0.35), bird(-0.45, -0.57), pale)
    g.quad(bird(-1.2, -0.03), bird(-0.7, -0.42), bird(0.18, -0.29), bird(-0.36, -0.061), pale)
  }
  for (const [u, v, r] of [
    [-5.24, -1.4, 0.682],
    [5.24, -1.4, 0.682],
    [0, 28.12, 0.49],
  ]) {
    const nose = u === 0
    const [a, b] = ground(p(u, 0, v))
    const d = nose ? 1.07 : 3.97,
      w = nose ? 0.87 : 1.92
    g.ground(a, b, w, d, 0.078, 0x41464a, types.lines, yaw)
    shape(
      [
        [u - w / 2, v - d / 2],
        [u + w / 2, v - d / 2],
        [u + w / 2, v + d / 2],
        [u - w / 2, v + d / 2],
      ],
      0,
      3.62,
    )
    g.rod(p(u, r + 0.03, v), p(u, 3.66, v), 0.159, zinc, 9)
    g.rod(p(u, 1.09, v), p(u, 3, v + 1.83), 0.101, silver, 7)
    box(u, r + 0.04, v, nose ? 0.29 : 0.42, 0.32, nose ? 0.34 : 2.99, steel)
    if (!nose) g.rod(p(u, 1.09, v), p(u * 0.42, 3.22, v), 0.11, steel, 7)
    for (const s of sides) {
      const i = u + s * (nose ? 0.214 : 0.629)
      for (const t of nose ? [0] : [-1.512, 0, 1.512]) {
        const k = v + t,
          thick = nose ? 0.143 : 0.237
        g.rod(p(i - thick, r + 0.038, k), p(i + thick, r + 0.038, k), r, 0x1f2429, 14)
        g.rod(p(i + s * thick, r + 0.038, k), p(i + s * (thick + 0.036), r + 0.038, k), r * 0.52, steel, 12)
        g.rod(
          p(i + s * (thick + 0.038), r + 0.038, k),
          p(i + s * (thick + 0.081), r + 0.038, k),
          r * 0.263,
          silver,
          8,
        )
      }
    }
    if (nose) {
      box(0, 2.12, v + 0.55, 0.59, 1.12, 0.299, pale)
      g.ball(...p(0, 1.52, v + 0.48), 0.168, 0.172, 0.144, 0xfff3ce, 8, 4, types.glow)
    }
  }
  for (const v of [1.85, -12.87]) g.ball(...p(0, 8.712, v), 0.144, 0.121, 0.128, 0xe43738, 7, 4, types.brake)
  g.foundation(start, x, z)
}

// Offices, armoured vehicle bays and the entrance under the control tower.
function navCanada(g: Batch, b: Building, glass?: Batch) {
  const p = b.p
  g.polygon(b, 4.42, 0xdddeda, types.panel, 0, 0xb2b6b6)
  for (const i of [1, 2, 4, 5, 16, 17]) {
    const f = wall(g, p[i], p[(i + 1) % p.length]),
      w = f.width
    f.box(0, 4.4, -0.08, w + 0.26, 0.26, 0.34, zinc)
    f.box(0, 0.36, -0.063, w, 0.72, 0.18, 0x9e9b96, types.concrete)
    if (i === 2 || i === 4) {
      const count = i === 2 ? 6 : 3
      for (let j = 0; j < count; j++) {
        const u = (j - (count - 1) / 2) * 5.44
        f.box(u, 1.8, -0.16, 4.29, 3.6, 0.18, 0x70797e)
        f.box(u, 1.75, -0.29, 4.02, 3.48, 0.16, 0xb4c0c6, types.panel)
        f.box(u, 2.11, -0.388, 3.65, 0.57, 0.04, 0x233b4e, types.curtain)
        f.box(u + 2.35, 2.85, -0.26, 0.27, 0.52, 0.33, steel)
        f.box(u + 2.35, 2.69, -0.46, 0.23, 0.17, 0.13, light, types.glow)
      }
    } else {
      const entrance = i === 16 || i === 5
      const k = entrance ? 2.3 : 0.21
      for (const s of sides)
        screen(g, glass, f, s * (w / 4 + k / 2 - 0.36), w / 2 - k - 0.72, 1.28, 3.58, -0.25)
      if (entrance) {
        f.box(0, 1.69, -0.19, 4.6, 3.39, 0.28, 0x1d353d)
        swing(g, glass, f, 0, -0.48, 2, 1.18, 2.72)
        f.box(0, 3.63, -1.58, 7.32, 0.46, 3.72, zinc)
        f.box(0, 3.42, -1.58, 7.05, 0.16, 3.46, light)
        f.sign(252, 0, 3.72, -3.49, 3.01, 0.55)
        for (const s of sides) f.box(3.15 * s, 1.72, -2.96, 0.19, 3.54, 0.19, steel)
      }
    }
  }
  // Screened plant and banks of solar panels.
  for (const [x, z] of [
    [8031, 5577],
    [8045, 5525],
  ]) {
    const f = facade(g, x, z, 0.093)
    f.box(0, 5.03, 0, 5.98, 1.23, 4.25, steel, types.panel)
    f.box(0, 5.74, 0, 6.31, 0.21, 4.37, silver)
    for (const d of [-1, 1]) g.cylinder(...f.p(d * 1.46, 5.87, 0), 1.05, 0.128, charcoal, 12)
  }
  const f = facade(g, 8033, 5555, 0.096)
  for (let j = 0; j < 5; j++) {
    const v = j * 2.74 - 5
    f.box(0, 4.72, v, 13.8, 0.47, 1.66, steel)
    g.quad(
      f.p(-7.2, 4.62, v - 1),
      f.p(7.2, 4.62, v - 1),
      f.p(7.2, 5.16, v + 1),
      f.p(-7.2, 5.16, v + 1),
      0x305271,
      types.curtain,
    )
  }
}

function rollingDoor(f: Face, u: number, w: number, h: number, offset = 0) {
  const { box } = f
  box(u, h / 2, -0.16 - offset, w + 0.29, h + 0.18, 0.27, 0x59616a)
  box(u, h / 2, -0.32 - offset, w, h, 0.16, 0xbec3c5, types.panel)
  box(
    u,
    Math.min(2.11, h * 0.48),
    -0.431 - offset,
    w - 0.6,
    Math.min(1.11, h * 0.18),
    0.086,
    0x2c414d,
    types.curtain,
  )
  box(u, 0.12, -0.419 - offset, w, 0.23, 0.06, charcoal)
}

// GTAA 3 Bay Hangar. Roof height falls by nearly eight metres between
// the door header and the rear wall. Each of the three sliding doors has
// its own set of leaves and a recessed access gallery above the opening.
function hangar(g: Batch, b: Building) {
  const f = wall(g, b.p[6], b.p[7]),
    { p, box, width: w } = f,
    half = w / 2
  g.polygon(b, 4.42, 0xd6d9da, types.panel, 0, 0xa4afb1)
  box(0, 13.25, 45.39, w, 16.9, 90.78, pale, types.panel)
  // Continue the main volume down to grade at door pockets in the plan.
  box(0, 2.59, 45.35, w, 5.34, 90.68, pale, types.panel)
  const ht = (v: number) => 29.54 - 7.82 * (v / 90.8) ** 2
  for (let i = 0; i < 12; i++) {
    const a = (i * 90.8) / 12,
      c = ((i + 1) * 90.8) / 12
    g.quad(
      p(-half, ht(a), a),
      p(half, ht(a), a),
      p(half, ht(c), c),
      p(-half, ht(c), c),
      pale,
      types.roofing,
      w,
      c - a,
    )
    for (const s of sides) {
      const u = s * half
      g.quad(p(u, 21.6, a), p(u, 21.6, c), p(u, ht(c), c), p(u, ht(a), a), pale, types.panel)
      g.quad(
        p(u + s * 0.051, ht(a) - 4.08, a),
        p(u + s * 0.051, ht(c) - 4.08, c),
        p(u + s * 0.051, ht(c) - 2.18, c),
        p(u + s * 0.051, ht(a) - 2.18, a),
        0x28497a,
      )
      g.rod(p(u, ht(a), a), p(u, ht(c), c), 0.13, silver, 5)
    }
  }
  box(0, 25.5, 1.31, w, 8.03, 2.63, pale, types.panel)
  box(0, 29.34, -0.52, w + 0.22, 0.5, 1.21, silver)
  box(0, 24.92, -0.23, w, 1.92, 0.35, 0x244477)
  for (const u of [-90.68, 0, 90.68]) {
    box(u, 13.54, -0.89, 77.56, 27.08, 2.04, pale, types.panel)
    box(u, 10.78, -1.92, 70.36, 21.83, 0.33, charcoal)
    for (let i = 0; i < 10; i++) {
      const a = u + (i - 4.5) * 6.99
      const depth = 0.095 * Math.abs(i - 4.5)
      rollingDoor(f, a, 6.94, 21.44, 1.95 + depth)
      box(a, 21.89, -2.35, 0.76, 0.24, 0.89, steel)
      box(a, 21.73, -2.38, 0.67, 0.087, 0.54, light, types.glow)
    }
    box(u, 24.55, -2.09, 77.68, 5.57, 0.58, pale, types.panel)
    f.sign(253, u, 24.72, -2.5, 18.76, 3.39)
    for (const s of sides) {
      box(u + s * 38.71, 11.3, -1.85, 1.1, 22.72, 1.18, pale)
      box(u + s * 36.73, 1.38, -2.06, 1.4, 2.76, 0.28, 0x566578)
    }
  }
  for (const u of [-99, -8, 84]) {
    box(u, 6.36, 106.08, 47.31, 4.06, 29.81, 0xbbc7ce, types.panel)
    box(u, 6.67, 121.05, 45.4, 1.42, 0.23, glassBlue, types.curtain)
  }
  for (let j = -13; j <= 13; j++) {
    const u = j * 9.45
    box(u, 5.77, 90.93, 0.33, 11.55, 0.46, steel)
    if (Math.abs(j) % 4 === 1) box(u, 13.8, 91.21, 4.72, 1.73, 0.53, 0xced5d4, types.panel)
  }
}

function freight(g: Batch, b: Building, glass?: Batch) {
  const f = wall(g, b.p[9], b.p[0])
  const { p, box, width: w } = f,
    half = w / 2
  g.polygon(b, 7.29, 0xe1e2df, types.panel, 0, 0xb9bbbc)
  // Main sort hall, barrel roof and the central clerestory.
  box(0, 11.28, 57.55, w, 8.05, 76.28, pale, types.panel)
  box(-15.22, 9.72, 100.46, 224.2, 5.87, 21.37, pale, types.panel)
  const arc = (a: number) => 18.47 - 2.89 * ((a - 56.52) / 31.49) ** 2
  for (let i = 0; i < 16; i++) {
    const a = 29.41 + 4 * i,
      c = a + 4
    g.quad(
      p(-half, arc(a), a),
      p(half, arc(a), a),
      p(half, arc(c), c),
      p(-half, arc(c), c),
      0xced0ce,
      types.roofing,
      w,
      c - a,
    )
    for (const s of sides) {
      const k = s * half
      g.quad(p(k, 14, a), p(k, 14, c), p(k, arc(c), c), p(k, arc(a), a), pale, types.panel)
    }
  }
  box(0, 16.1, 29.43, w, 0.97, 0.61, zinc)
  box(16.92, 18.92, 76.18, 115.27, 8.46, 37.54, pale, types.panel)
  box(16.92, 22.96, 76.18, 116.08, 0.42, 38.31, zinc)
  box(16.92, 20.45, 56.91, 109.68, 2.59, 0.48, glassBlue, types.curtain)
  for (const s of sides) {
    const x = 16.92 + 57.63 * s
    box(x, 20.31, 76.18, 0.23, 2.31, 34.1, glassBlue, types.curtain)
  }
  box(0, 6.33, -0.75, w, 0.61, 1.74, zinc)
  for (let i = 0; i < 36; i++) {
    const u = (i - 17.5) * 6.92
    if (Math.abs(u + 58.8) < 12) continue
    rollingDoor(f, u, 5.33, 5.55)
    box(u, 5.71, -0.66, 5.74, 0.15, 0.46, silver)
    for (const s of sides) box(u + 2.89 * s, 0.67, -0.79, 0.18, 1.39, 0.18, amber)
  }
  screen(g, glass, f, -58.8, 20.08, 1, 5.84, -0.42)
  f.sign(254, -59.3, 10.97, 19.28, 28.18, 3.84)
  const other = wall(g, b.p[5], b.p[6])
  for (let j = 0; j < 29; j++) {
    const u = (j - 14) * 7.49
    if (j % 7 === 6) {
      other.box(u, 1.57, -0.49, 1.68, 3.17, 0.32, steel)
      continue
    }
    rollingDoor(other, u, 4.76, 4.01, 2.71)
    other.box(u, 2.23, -1.5, 6.03, 4.51, 3.02, 0xc5cbce, types.panel)
    other.box(u, 4.57, -1.87, 6.14, 0.22, 3.91, silver)
  }
  other.sign(254, 31.24, 9.58, -0.37, 30.27, 4.13)
  other.box(-74.67, 7.98, -0.45, 35.11, 4.29, 0.47, 0x38556f, types.curtain)
}

function executive(g: Batch, b: Building, glass?: Batch) {
  const p = b.p
  // Passenger annex and the separate FBO hangar. The annex has a taller
  // transparent entrance bay and a low canopy facing the infield service road.
  if (b.id === 59429932) {
    g.polygon(b, 9.26, 0x68757c, types.panel, 0, 0xb2bbbe)
    const f = wall(g, p[5], p[6])
    for (const s of sides) for (const y of [1, 5.36]) screen(g, glass, f, s * 11.4, 10.91, y, y + 2.54, -0.25)
    f.box(0, 4.98, -0.34, 10.96, 10.08, 0.75, 0x32434e)
    screen(g, glass, f, 0, 10.73, 0.2, 9.64, -0.92)
    f.box(0, 10.06, -0.68, 11.94, 0.55, 2.76, zinc)
    swing(g, glass, f, 0, -1.07, 2, 1.21)
    f.box(0, 3.27, -2.38, 8.52, 0.33, 4.17, silver)
    f.sign(253, 10.32, 8.86, -0.53, 7.8, 1.08)
    const f2 = wall(g, p[6], p[0])
    for (const y of [1, 5.36]) screen(g, glass, f2, 0, 15.44, y, y + 2.54, -0.27)
    return
  }
  if (b.id === 59429948) {
    const f = wall(g, p[3], p[4])
    g.polygon(b, 4.9, pale, types.panel, 0, 0x9b9e9d)
    f.box(0, 8.52, 34.23, 134.6, 7.58, 68.33, pale, types.panel)
    f.box(0, 12.46, 34.22, 134.89, 0.35, 68.68, zinc)
    f.box(0, 13.26, 34.25, 26.72, 1.33, 68.52, pale, types.panel)
    for (const u of [-43.41, 0, 43.41])
      for (let j = 0; j < 6; j++) rollingDoor(f, u + (j - 2.5) * 6.91, 6.84, 10.76)
    const rear = wall(g, p[5], p[0])
    rear.box(0, 4.68, -0.16, rear.width, 0.36, 0.41, 0x943742)
    rear.box(0, 2.21, -0.15, rear.width - 3, 2.16, 0.24, 0x294453, types.curtain)
    rear.box(0, 9.41, 17.44, 126.12, 2.31, 0.86, 0x345266, types.curtain)
    for (const u of [-48, -14, 20, 54]) {
      rear.box(u, 1.52, -0.428, 3.22, 3.08, 0.57, night)
      swing(g, glass, rear, u, -0.832, 2, 1.12)
      rear.box(u, 3.49, -1.19, 4.23, 0.25, 2.48, zinc)
    }
    for (const s of sides) f.box(67.44 * s, 9.47, 34.13, 0.41, 2.17, 56.21, glassBlue, types.curtain)
    return
  }
  if (b.id === 59429920) {
    g.polygon(b, 12.9, pale, types.panel, 0, 0xa7b2b8)
    const f = wall(g, p[7], p[0])
    f.box(0, 13.95, 20.25, 39.78, 2.11, 40.58, pale, types.panel)
    for (let i = -2; i <= 2; i++) rollingDoor(f, 6.86 * i, 5.19, 5.45)
    const f2 = wall(g, p[3], p[4])
    screen(g, glass, f2, 0, 61.85, 6.91, 9.32, -0.29)
    for (const s of sides) screen(g, glass, f2, s * 17.03, 25.72, 0.91, 3.89, -0.28)
    f2.box(0, 4.28, -1.02, 7.3, 0.54, 2.75, zinc)
    swing(g, glass, f2, 0, -0.35, 2)
    return
  }
  g.polygon(b, 5.08, 0xbbc3c4, types.panel, 0, zinc)
  const i = b.id === 1423202553 ? 5 : 1
  const f = wall(g, p[i], p[i + 1])
  const count = Math.floor(f.width / 6)
  for (let j = 0; j < count; j++) rollingDoor(f, (j - (count - 1) / 2) * 5.79, 4.63, 3.84)
  mechanical(g, b, 5.09, b.id)
}

// OSM 1059690873 is a layer 1 roof spanning the two infield lanes.
// The north office is at grade. Roof / office elevations are 178 / 175 m.
function inspection(g: Batch, world: World, b: Building, glass?: Batch) {
  const ring = b.p
  const p = ring.slice(4)
  g.polygon({ p }, 7.21, pale, types.panel, 6.38, 0x93a0a9)
  g.polygon({ p }, 6.42, 0x486484, types.panel, 6.22)
  world.obstacle({ p, minHeight: 6.22, height: 7.21 })
  const wing = ring.slice(0, 4)
  g.polygon({ p: wing }, 4.1, pale, types.panel, 0, 0x83919b)
  world.obstacle({ p: wing, height: 4.1 })
  const f = wall(g, ring[5], ring[6])
  for (const u of [-18, -6, 6, 18]) {
    for (const v of [0.27, 14.21]) {
      const [x, z] = ground(f.p(u, 0, v))
      g.cylinder(x, 0, z, 0.19, 6.43, zinc, 8)
      g.cylinder(x, 0.04, z, 0.265, 1.14, amber, 8)
      world.block(x, z, 0.52, 0.52, 6.4)
    }
    for (const v of [4.1, 9.87]) f.box(u, 6.16, v, 0.28, 0.17, 2.74, light, types.glow)
  }
  const office = wall(g, ring[1], ring[2])
  screen(g, glass, office, 0, office.width - 1.72, 1.11, 3.21, -0.28)
}

function perimeter(g: Batch, world: World) {
  const draw = (p: Point[]) => {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        b = p[i],
        f = wall(g, a, b),
        w = f.width
      const n = Math.ceil(w / 3.41)
      for (let j = 0; j < n; j++) {
        const u = w * (j / n - 0.5),
          v = u + w / n
        g.quad(
          f.p(u, 0.094, 0),
          f.p(v, 0.094, 0),
          f.p(v, 2.11, 0),
          f.p(u, 2.11, 0),
          0x596567,
          types.fence,
          w / n,
          2,
        )
        f.box(u, 1.13, 0, 0.077, 2.32, 0.082, steel)
        f.box((u + v) / 2, 2.12, 0, w / n, 0.061, 0.062, steel)
      }
      const end = (u: number, v: number) => ground(f.p((u * w) / 2, 0, v))
      world.obstacle({ p: [end(-1, -0.04), end(1, -0.04), end(1, 0.04), end(-1, 0.04)], height: 2.13 })
    }
  }
  // OSM ways 245135112, 245135113 and 245135116. Leave the gates at
  // both service entrances open. The drive between the fences remains clear.
  draw([
    [7978.57, 5470.54],
    [8038.75, 5465.67],
    [8044.41, 5470.9],
  ])
  draw([
    [8053.33, 5472.84],
    [8070.81, 5473.33],
    [8079.62, 5498.85],
    [8087.39, 5591.35],
  ])
  draw([
    [8079.69, 5592.04],
    [8028.86, 5596.63],
    [8027.87, 5586.45],
  ])
  draw([
    [8080.11, 5592],
    [8078.91, 5581.77],
    [8066.37, 5551.19],
    [8059.22, 5548.3],
    [8045.48, 5549.74],
  ])
  const sign = facade(g, 8043.33, 5469.2, -0.299)
  sign.box(0, 0.582, 0, 2.87, 1.21, 0.35, 0x3e78a7)
  sign.box(0, 1.76, 0, 2.93, 1.16, 0.37, 0x185886)
  sign.sign(252, 0, 1.81, -0.213, 2.41, 0.48)
  sign.box(0, 1.428, -0.206, 1.69, 0.039, 0.027, pale)
  for (const s of sides) sign.box(s * 1.42, 1.19, -0.17, 0.067, 2.34, 0.12, 0x769cbb)
  world.block(8043.33, 5469.2, 2.79, 0.72, 2.35)
  for (const x of [8045.08, 8052.85]) {
    g.cylinder(x, -0.02, 5473.11, 0.21, 1.16, amber, 7)
    g.cylinder(x, 1.14, 5473.11, 0.15, 0.59, charcoal, 7)
    g.cylinder(x, 1.73, 5473.11, 0.128, 0.111, 0xf49b26, 7)
  }
}

function infield(g: Batch, world: World) {
  const rng = random(59429816)
  const yaw = 0.095
  // Paved inside the mapped access lanes, with a grass buffer between the
  // perimeter road and the employee lot. Asphalt remains below road paint.
  g.ground(8025.6, 5493, 47.2, 33.41, 0.003, 0x848788, types.road, yaw)
  g.ground(8056.81, 5527, 23.27, 37.6, 0.007, 0x969791, types.road, yaw)
  g.ground(8028.42, 5516.6, 57.47, 12.68, 0.005, 0xa6a7a3, types.concrete, yaw)
  g.ground(8066.4, 5506.1, 13.93, 17.64, 0.004, 0x939390, types.road, yaw)
  g.ground(8007, 5543.1, 38.12, 50.35, 0.006, 0x969899, types.road, yaw)
  g.ground(7990.45, 5563.23, 12.3, 49.11, 0.005, 0xa8a7a3, types.concrete, yaw)
  const f = facade(g, 8024.81, 5490.38, yaw)
  for (const u of [-12.22, -3.3, 3.29, 12.28]) {
    for (let j = -4; j <= 4; j++) {
      const v = 2.683 * j
      g.ground(...ground(f.p(u, 0, v)), 5.32, 0.114, 0.043, pale, types.lines, yaw)
      if (j === 4 || rng() > 0.54) continue
      const [x, z] = ground(f.p(u, 0, v + 1.342))
      if (world.onRoad(x, z, 1.58)) continue
      const a = yaw + Math.PI / 2
      const start = g.positions.length
      parked(g, x, z, 0.027, a + (rng() > 0.5 ? Math.PI : 0), rng)
      world.block(x, z, 4.25, 1.85, 1.6)
      g.foundation(start, x, z)
    }
  }
  const lightPole = (x: number, z: number, h: number) => {
    const first = g.positions.length
    g.cylinder(x, -0.04, z, 0.31, 0.97, 0xbdbdb6, 8)
    g.cylinder(x, 0.86, z, 0.123, h - 0.86, steel, 7, 0.072)
    g.box(x, h, z, 1.79, 0.157, 0.303, charcoal, yaw)
    for (const s of sides) g.box(x + s * 0.72, h - 0.09, z, 0.36, 0.055, 0.29, light, yaw, types.glow)
    g.foundation(first, x, z)
  }
  for (const [x, z, h] of [
    [8022.44, 5478.53, 9.21],
    [8039, 5499, 9.52],
    [8059.82, 5511.23, 12.29],
    [8122.21, 5481.15, 14.54],
    [8254.98, 5484.23, 13.56],
    [8056.97, 5591, 11.52],
  ])
    lightPole(x, z, h)
  perimeter(g, world)
}

export function pearsonTower(g: Batch, world: World, glass?: Batch) {
  for (const mapped of world.city.buildings) {
    if (!pearsonTowerBuildings.has(mapped.id)) continue
    // Fit the ground wall to the DSM break behind the overhanging fascia.
    // The OSM roof edge crosses the service apron and the loading dock.
    const b =
      mapped.id === 59429920
        ? {
            ...mapped,
            p: mapped.p.map((q, i): Point => {
              if (i === 2) return [8254.1, 5657.29]
              if (i === 3) return [8251.59, 5628.35]
              if (i === 4) return [8185.24, 5634.56]
              return q
            }),
          }
        : mapped
    const first = g.positions.length,
      gs = glass?.positions.length ?? 0
    let x = b.p[0][0],
      z = b.p[0][1],
      height = 5.08
    switch (b.id) {
      case 1059690873:
        inspection(g, world, b, glass)
        break
      case 59429816:
        navCanada(g, b, glass)
        x = 8016.28
        z = 5542.78
        height = 4.42
        break
      case 59429680:
        hangar(g, b)
        x = 8042
        z = 5282
        height = 29.54
        break
      case 59429879:
        freight(g, b, glass)
        x = 8037
        z = 5741
        height = 18.46
        break
      default:
        executive(g, b, glass)
        if (b.id === 59429920) height = 14.95
        if (b.id === 59429932) height = 9.26
        if (b.id === 59429948) height = 12.63
        break
    }
    if (b.id !== 1059690873) world.obstacle({ ...b, height })
    g.foundation(first, x, z)
    glass?.foundation(gs, x, z)
  }
  infield(g, world)
  controlTower(g, world, glass)
  a350(g, world)
}
