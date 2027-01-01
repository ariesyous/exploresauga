import { grade } from './terrain.ts'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, cos, sin, tau, types, type V } from './geometry.ts'
import type { View } from './render.ts'
import { clamp, type Player } from './world.ts'

const tyre = 0x17191c,
  black = 0x10131a,
  chrome = 0xbcc3cc,
  lamp = 0x700c15
// Stations from the rocker panel to the roof. Each is [height, half width, rear, front] in metres.
type Station = [number, number, number, number]
const panels: Station[] = [
  [0.16, 0.84, -2.19, 2.19],
  [0.22, 0.91, -2.29, 2.28],
  [0.38, 0.93, -2.33, 2.32],
  [0.46, 0.93, -2.34, 2.34],
  [0.5, 0.932, -2.32, 2.315],
  [0.55, 0.933, -2.295, 2.294],
  [0.65, 0.94, -2.308, 2.26],
  [0.733, 0.962, -2.316, 2.21],
  [0.815, 0.97, -2.309, 2.13],
  [0.85, 0.964, -2.3, 2.07],
  [0.866, 0.951, -2.315, 2.0],
  [0.88, 0.939, -2.318, 1.85],
  [0.897, 0.923, -2.295, 1.62],
  [0.91, 0.898, -2.13, 1.46],
  [0.938, 0.86, -1.87, 1.31],
  [0.95, 0.85, -1.71, 1.245],
]
const cabin: Station[] = [
  [0.893, 0.873, -1.858, 1.422],
  [0.936, 0.873, -1.79, 1.265],
  [1.04, 0.842, -1.51, 1.027],
  [1.265, 0.768, -0.963, 0.514],
  [1.334, 0.734, -0.8, 0.333],
  [1.36, 0.703, -0.716, 0.233],
]
const roof: Station[] = [
  [1.315, 0.748, -0.832, 0.401],
  [1.348, 0.732, -0.803, 0.317],
  [1.386, 0.683, -0.7, 0.22],
  [1.412, 0.497, -0.581, 0.138],
  [1.422, 0.34, -0.47, 0.02],
]
const profile = (a: number, power: number) => Math.sign(a) * Math.pow(Math.abs(a), power)
function skin(g: Batch, stations: Station[], shade: number, k: number, power: number, traffic: boolean) {
  const n = traffic ? 16 : 64
  const rows = stations.map(([y, w, rear, front]) =>
    Array.from({ length: n }, (_, i): V => {
      const a = ((i + 0.5) * tau) / n
      const z = profile(cos(a), power)
      return [w * profile(sin(a), power), y, (front + rear) * 0.5 + (front - rear) * 0.5 * z]
    }),
  )
  g.shell(rows, shade, k)
  const top = rows.at(-1)!
  for (let i = 1; i < n - 1; i++) g.tri(top[0], top[i], top[i + 1], shade)
}

function wheel(g: Batch, s: number) {
  const disk = (x: number, width: number, r: number, c: number, r2 = r) =>
    g.rod([x * s, 0, 0], [(x + width) * s, 0, 0], r, c, 36, r2)
  disk(-0.135, 0.244, 0.356, tyre)
  disk(0.109, 0.024, 0.356, tyre, 0.32)
  disk(0.133, 0.007, 0.317, 0x24272b, 0.3)
  disk(0.14, 0.008, 0.268, chrome)
  disk(0.148, 0.007, 0.251, black)
  disk(0.155, 0.005, 0.194, 0x636972)
  disk(0.16, 0.005, 0.139, black)
  g.box(0.171 * s, 0.033, -0.151, 0.023, 0.174, 0.074, 0xbb2934)
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    g.rod(
      [s * 0.184, 0.055 * sin(a), 0.055 * cos(a)],
      [s * 0.16, 0.261 * sin(a + 0.12), 0.261 * cos(a + 0.12)],
      0.024,
      chrome,
      6,
      0.014,
    )
    if (i % 2)
      g.rod(
        [s * 0.18, 0.042 * sin(a), 0.042 * cos(a)],
        [s * 0.2, 0.042 * sin(a), 0.042 * cos(a)],
        0.012,
        black,
        7,
      )
  }
  disk(0.17, 0.023, 0.059, 0x636b73)
  disk(0.193, 0.01, 0.032, chrome)
}

export function coupe(g: Batch, c: number, traffic = false) {
  skin(g, traffic ? panels.filter((_, i) => i % 3 === 0) : panels, c, types.paint, 0.235, traffic)
  skin(g, cabin, 0x162533, types.windscreen, 0.385, traffic)
  skin(g, roof, c, types.paint, 0.36, traffic)
  g.box(0, 0.187, 0, 1.78, 0.072, 4.42, black)
  g.box(0, 0.39, 2.329, 1.25, 0.23, 0.042, black)
  g.quad(
    [-0.701, 0.164, -2.285],
    [0.701, 0.164, -2.285],
    [0.799, 0.387, -2.326],
    [-0.799, 0.387, -2.326],
    black,
  )
  g.box(0, 0.262, -2.282, 1.496, 0.181, 0.099, black)
  g.box(0, 0.618, -2.309, 0.447, 0.21, 0.021, 0x161925)
  g.box(0, 0.622, -2.324, 0.371, 0.176, 0.015, chrome)
  g.quad(
    [-0.176, 0.54, -2.334],
    [0.176, 0.54, -2.334],
    [0.176, 0.7, -2.334],
    [-0.176, 0.7, -2.334],
    0,
    types.sign,
  )
  for (const s of [-1, 1]) {
    g.rod([0.864 * s, 0.91, 1.099], [0.69 * s, 1.35, 0.298], 0.041, c, 7, 0.034)
    g.rod([0.866 * s, 0.92, -1.624], [0.693 * s, 1.34, -0.687], 0.092, c, 8, 0.07)
    g.rod([0.86 * s, 0.93, -0.17], [0.748 * s, 1.332, -0.2], 0.041, black, 6, 0.033)
    g.rod([0.847 * s, 0.963, 0.755], [1.049 * s, 1, 0.8], 0.028, black, 6)
    g.ball(1.04 * s, 1.02, 0.816, 0.121, 0.059, 0.088, c, traffic ? 6 : 16, traffic ? 3 : 7)
    g.ball(1.04 * s, 1.01, 0.775, 0.104, 0.046, 0.058, black, traffic ? 6 : 12, 4)
    for (const j of [-1, 1]) {
      if (traffic) {
        g.rod([s * 0.765, 0.355, j * 1.391], [s * 0.973, 0.355, j * 1.391], 0.355, tyre, 12)
        g.rod([s * 0.974, 0.355, j * 1.391], [s * 0.979, 0.355, j * 1.391], 0.206, chrome, 9)
      } else {
        // Recesses for each moving wheel and painted wheel arch lips.
        const v = (i: number): V => [
          s * 0.954,
          0.353 + 0.407 * sin((Math.PI * i) / 24),
          j * 1.39 + 0.407 * cos((Math.PI * i) / 24),
        ]
        for (let i = 0; i < 24; i++) {
          g.rod(v(i), v(i + 1), 0.017, c, 6, 0.017, false)
          g.tri([s * 0.962, 0.31, j * 1.39], v(i), v(i + 1), tyre)
        }
        g.box(s * 0.954, 0.268, j * 1.39, 0.018, 0.17, 0.787, tyre)
      }
    }
    g.box(s * 0.917, 0.218, 0, 0.044, 0.066, 1.953, black)
    g.box(s * 0.943, 0.821, -0.057, 0.059, 0.036, 0.215, chrome)
    // Tapered lights wrap around the curved fenders.
    const tail = (x: number, y: number, d: number): V => [
      s * x,
      y,
      -2.318 + 0.088 * x ** 4 + 0.24 * x ** 10 - d,
    ]
    for (let i = 0; i < 10; i++) {
      const a = 0.09 * i,
        b = a + 0.09
      const strip = (y: number, h: number, d: number, col: number, k: number) => {
        const t = (x: number) => y + 0.051 * x ** 3
        g.quad(tail(a, t(a), d), tail(b, t(b), d), tail(b, t(b) + h, d), tail(a, t(a) + h, d), col, k)
      }
      strip(i < 3 ? 0.741 : 0.697, i < 3 ? 0.077 : 0.123, 0.023, black, 0)
      if (i > 2) strip(0.709, 0.082, 0.026, lamp, 0)
      strip(0.768, 0.024, 0.028, 0xfb1727, traffic ? types.glow : types.brake)
      if (i > 3) strip(0.726, 0.013, 0.029, 0xf41422, types.glow)
    }
    g.rod([s * 0.468, 0.706, 2.269], [s * 0.85, 0.767, 2.035], 0.067, black, 6, 0.052)
    g.rod([s * 0.479, 0.744, 2.298], [s * 0.864, 0.799, 2.051], 0.022, 0xe3f5ff, 6, 0.015, true, types.glow)
    if (traffic) continue
    g.rod([s * 0.753, 1.314, -0.679], [s * 0.749, 1.314, 0.286], 0.018, chrome, 8)
    g.rod([s * 0.868, 0.94, -1.47], [s * 0.877, 0.94, 1.118], 0.012, chrome, 7)
    g.ball(s * 1.047, 1.025, 0.735, 0.091, 0.036, 0.005, 0x95b3c2, 14)
    g.rod([s * 0.953, 0.742, -0.256], [s * 0.943, 0.278, -0.266], 0.006, black, 5)
    for (const x of [0.543, 0.682]) {
      g.rod([s * x, 0.263, -2.22], [s * x, 0.263, -2.349], 0.066, chrome, 22)
      g.rod([s * x, 0.263, -2.35], [s * x, 0.263, -2.354], 0.053, black, 22)
    }
    g.box(s * 0.693, 0.435, -2.274, 0.179, 0.034, 0.066, 0x8b0e12, 0.28 * s)
    g.box(s * 0.753, 0.348, 2.242, 0.238, 0.133, 0.079, tyre, 0.32 * s)
    for (let j = 0; j < 10; j++) {
      g.box(s * (0.055 + 0.053 * j), 0.397, 2.355, 0.012, 0.194, 0.014, 0x505561)
    }
    for (let j = 0; j < 3; j++) g.box(s * (0.148 + 0.123 * j), 0.229, -2.321, 0.032, 0.131, 0.122, 0x15151b)
    g.rod([0, 0.814, -2.359], [s * 0.055, 0.776, -2.356], 0.009, chrome)
    g.rod([0, 0.744, -2.355], [s * 0.055, 0.776, -2.356], 0.009, chrome)
  }
  if (!traffic) {
    g.box(0, 0.89, -2.276, 1.59, 0.026, 0.107, black)
    g.box(0, 0.358, -2.345, 1.49, 0.022, 0.023, tyre)
    g.box(0, 0.971, -1.728, 0.49, 0.022, 0.059, lamp, 0, types.brake)
    g.ball(0, 1.432, -0.57, 0.036, 0.074, 0.131, c, 14, 8)
    for (let i = 0; i < 9; i++) g.box(0, 1 + i * 0.036, -1.638 + i * 0.09, 1.226, 0.004, 0.004, 0x333941)
  }
}

export class Car {
  root: TransformNode
  wheels: Mesh[] = []
  constructor(view: View) {
    this.root = new TransformNode('car', view.scene)
    const body = new Batch()
    coupe(body, 0xb91724)
    view.mesh(body, 'grand tourer').parent = this.root
    for (const end of [-1, 1])
      for (const side of [-1, 1]) {
        const g = new Batch()
        wheel(g, side)
        const m = view.mesh(g, 'alloy wheel')
        m.parent = this.root
        m.position.set(0.835 * side, 0.356, 1.39 * end)
        this.wheels.push(m)
      }
  }
  update(p: Player, view: View) {
    this.root.setEnabled(p.driving && !p.firstPerson && view.distance > 2.5)
    if (!p.driving) return
    const { pitch, roll } = grade(p.x, p.z, p.facing, 1.39, p.bridge)
    this.root.position.set(p.x, p.ground + 0.031, p.z)
    // No street is steeper than this. Beside a retaining wall or a riverbank
    // one axle can hang over the drop and would tip the whole car.
    this.root.rotation.set(clamp(pitch, -0.24, 0.24), p.facing, clamp(roll, -0.24, 0.24))
    this.wheels.forEach((w, i) => {
      w.rotation.x = p.stride
      if (i >= 2) w.rotation.y = p.steering * 0.3
    })
    view.mat.setFloat('braking', p.braking ? 1 : 0)
  }
}
