// Jack Darling Memorial Park. The courts, gates, play areas, benches and
// picnic sites use mapped positions. Building and roof levels are estimates
// from the NRCan survey, with an open ambulance bay over the service lane.
import { facade } from './architecture.ts'
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { riprap } from './port-waterfront.ts'
import { rattrayGrove, willow } from './rattray-canopy.ts'
import { tree } from './props.ts'
import type { Point, World } from './world.ts'

export const jackDarlingBuildings = new Set([207745413, 715194645])
const sides = [-1, 1],
  zinc = 0x9b9e98,
  paint = 0x354e44,
  cream = 0xf4eddc,
  navy = 0x224568,
  blue = 0x3664b6
type Face = ReturnType<typeof facade>
function coords([x, , z]: V): Point {
  return [x, z]
}

// Bent galvanized steel and four broad boards are visible in deSousa's
// December shore photograph, taken looking past the armoured point.
function seat(g: Batch, x: number, z: number, a: number) {
  const first = g.positions.length
  const { p, box } = facade(g, x, z, a)
  for (const u of [-0.835, 0.835]) {
    g.rod(p(u, -0.053, 0), p(u, 0.437, 0), 0.043, zinc, 7)
    g.rod(p(u, 0.429, -0.214), p(u, 0.429, 0.225), 0.036, zinc, 6)
    let last = p(u, 0.371, 0.118)
    for (let i = 1; i <= 4; i++) {
      const t = (i * Math.PI) / 8,
        next = p(u, 0.573 - 0.202 * cos(t), 0.118 + 0.202 * sin(t))
      g.rod(last, next, 0.036, zinc, 6)
      last = next
    }
    g.rod(last, p(u, 0.976, 0.402), 0.036, zinc, 6)
  }
  for (let i = 0; i < 2; i++) {
    const c = i === 1 ? 0xb47839 : 0xc98743
    box(0, 0.489, i * 0.211 - 0.108, 2.19, 0.066, 0.196, c)
    box(0, 0.688 + 0.181 * i, 0.296 + 0.038 * i, 2.19, 0.162, 0.061, c)
    for (const u of [-0.835, 0.835]) box(u, 0.688 + 0.181 * i, 0.347 + 0.038 * i, 0.192, 0.047, 0.045, zinc)
  }
  g.foundation(first, x, z)
}
function picnic(g: Batch, x: number, z: number, a: number) {
  const { p, box } = facade(g, x, z, a)
  for (const u of [-0.653, 0.653]) {
    for (const sign of sides) g.rod(p(u, 0.015, 0.539 * sign), p(u, 0.699, -0.282 * sign), 0.061, paint, 4)
    box(u, 0.401, 0, 0.142, 0.105, 1.488, paint)
  }
  for (const s of sides) box(0, 0.473, 0.698 * s, 1.996, 0.063, 0.287, 0x916440)
  for (let i = 0; i < 4; i++) box(0, 0.776, i * 0.179 - 0.267, 1.996, 0.069, 0.168, 0xa27753)
}

export function shoreFurniture(g: Batch, north: boolean) {
  const active = (z: number) => z >= -7000 === north
  for (const [x, z, a] of [
    [-3370.33, -7234.82, -0.835],
    [-3360.92, -7225.81, -0.677],
    [-3317.45, -7195.39, -0.691],
    [-3278.87, -7139.73, -0.659],
    [-3230, -7115.13, -0.775],
    [-3223, -7111.2, -0.821],
    [-3186.93, -7089.56, -0.716],
    [-3159.66, -7079.26, -1.51],
    [-3153.22, -7096.24, -1.87],
    [-3156.39, -7087.01, -1.652],
    [-3145.06, -7060.32, -0.8],
    [-3125.78, -7041.98, -0.78],
    [-3398.3, -7200.5, -1.621],
    [-3374.2, -7192.1, 0.329],
    [-3366.6, -7187.1, 0.23],
    [-3382.5, -7187.2, -0.057],
    [-3071.17, -6988, -0.71],
    [-3069.3, -6906.8, -1.48],
    [-2989.3, -6939.7, -0.78],
    [-2989.48, -6974.52, -1.31],
    [-2992.73, -6968.79, -1.47],
    [-2977.27, -6997.11, -1.773],
    [-2976.84, -6990.97, -1.443],
    [-2937.5, -6898.1, -0.671],
  ])
    if (active(z)) seat(g, x, z, a)
  for (const [x, z] of [
    [-3464.7, -7257.8],
    [-3244.1, -7123.1],
    [-3162.9, -7088],
    [-3272.6, -7111.6],
    [-3129.1, -7029.9],
    [-3168, -7011.4],
    [-3166.2, -7016.5],
    [-3013.6, -6943.4],
    [-2969.1, -6889.3],
    [-3081.5, -6990.9],
    [-2937.5, -6810.9],
    [-2988.5, -6981.1],
  ])
    if (active(z)) picnic(g, x, z, sin(z) * 0.9)
  for (const [x, z] of [
    [-3376.4, -7181.4],
    [-3302.6, -7170.2],
    [-3217.2, -7101.8],
    [-3115.8, -7033.3],
    [-3008.3, -6952.1],
  ]) {
    if (!active(z)) continue
    for (const s of sides) {
      const u = x + s * 0.369
      g.cylinder(u, 0.031, z, 0.28, 1.06, s < 0 ? paint : blue, 8, 0.312)
      g.cylinder(u, 1.09, z, 0.318, 0.108, 0x333b3e, 8, 0.268)
      g.cylinder(u, 1.203, z, 0.164, 0.018, 0x222427, 8)
    }
  }
}

function mesh(g: Batch, line: Point[], height: number, posts = 3) {
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [u, v] = line[j],
      n = Math.ceil(Math.hypot(u - x, v - z) / posts)
    const p = (k: number, h: number): V => [x + ((u - x) * k) / n, h, z + ((v - z) * k) / n]
    for (let k = 0; k < n; k++) {
      g.quad(p(k, 0.051), p(k + 1, 0.051), p(k + 1, height), p(k, height), 0x444e46, types.fence, 3, 1.8)
      g.rod(p(k, 0), p(k, height + 0.045), 0.047, paint, 5)
      g.rod(p(k, height), p(k + 1, height), 0.027, paint, 4)
    }
  }
}

// OSM way 95160106 includes the recess at the northwest gate. The
// surrounding rectangle fits two doubles courts with full-length run-offs.
function courts(g: Batch) {
  const x = -3181.29,
    z = -6796.2,
    a = 0.892,
    f = facade(g, x, z, a)
  const { p } = f
  g.ground(x, z, 31.2, 36.62, 0.033, 0xa95a3e, types.concrete, a)
  const line = (u: number, v: number, i: number, j: number, w = 0.066) =>
    g.path([coords(p(u, 0, v)), coords(p(i, 0, j))], w, 0.055, cream)
  for (const side of sides) {
    const u = side * 7.594
    for (const s of sides) {
      line(u - 5.485, s * 11.885, u + 5.485, s * 11.885)
      line(u - 4.115, s * 6.4, u + 4.115, s * 6.4)
      for (const d of [4.115, 5.485]) line(u + s * d, -11.885, u + s * d, 11.885)
      g.rod(p(u + s * 6.39, 0, 0), p(u + s * 6.39, 1.192, 0), 0.061, paint, 5)
    }
    line(u, -6.4, u, 6.4)
    for (let i = 0; i < 6; i++) {
      const l = u + (i - 3) * 2.13,
        r = l + 2.13,
        top = (q: number) => 0.938 + 0.156 * ((q - u) / 6.39) ** 2
      g.quad(p(l, 0.061, 0), p(r, 0.061, 0), p(r, top(r), 0), p(l, top(l), 0), 0x343a34, types.fence, 3, 1.8)
      g.rod(p(l, top(l), 0), p(r, top(r), 0), 0.027, cream, 5)
    }
    for (const v of [-14, 0, 14]) {
      const q = side * 16.67
      g.rod(p(q, 0, v), p(q, 9.13, v), 0.089, 0x6b756c, 6, 0.061)
      g.rod(p(q, 9.13, v), p(q - side * 1.59, 9.13, v), 0.046, 0x6b756c, 5)
      f.box(q - side * 1.59, 9.13, v, 0.482, 0.132, 0.714, 0x373e43)
      f.box(q - side * 1.59, 9.052, v, 0.453, 0.033, 0.685, cream, types.glow)
    }
  }
  mesh(
    g,
    [
      [-3195.3, -6787.6],
      [-3205.3, -6795.6],
      [-3186.1, -6819.9],
      [-3157.2, -6797.1],
      [-3176.8, -6772.3],
      [-3185.9, -6779.4],
    ],
    3.036,
  )
  // Dog run perimeter follows the mapped fence, not the walking trail.
  mesh(
    g,
    [
      [-3057.73, -6482.09],
      [-3021.79, -6488.29],
      [-2994.28, -6560.9],
      [-2996.2, -6650.43],
      [-3013.57, -6681.63],
      [-3035.09, -6706.35],
      [-3077.52, -6724.55],
      [-3086.65, -6738.31],
      [-3158.56, -6764.55],
      [-3182.36, -6769.42],
      [-3194.67, -6772.49],
      [-3243.97, -6774.96],
      [-3259.9, -6771.35],
      [-3260.08, -6765.16],
      [-3260.06, -6716.07],
      [-3255.95, -6690.12],
    ],
    1.313,
    4.75,
  )
}

export function playground(g: Batch, x: number, z: number, a: number, small = false) {
  const { box, p } = facade(g, x, z, a)
  const l = small ? 10.33 : 14.41,
    d = small ? 8.31 : 9.21
  const rim: Point[] = Array.from({ length: 24 }, (_, i) =>
    coords(p(l * cos((i * tau) / 24), 0, d * sin((i * tau) / 24))),
  )
  g.polygon({ p: rim }, 0.031, 0xbea485, types.concrete)
  g.path([...rim, rim[0]], 0.226, 0.083, 0x857567, types.concrete)
  for (const u of [-3.17, 2.48]) {
    box(u, 1.35, 0, 1.96, 0.123, 1.91, 0x384345)
    const corners = [
      [-0.968, -0.941],
      [0.968, -0.941],
      [0.968, 0.941],
      [-0.968, 0.941],
    ]
    for (let j = 0; j < 4; j++) {
      const [v, w] = corners[j],
        [k, t] = corners[(j + 1) % 4]
      g.rod(p(u + v, 0, w), p(u + v, 3.49, w), 0.069, 0x3c5261, 6)
      if (u > 0)
        g.tri(
          p(u + v * 1.34, 3.46, w * 1.34),
          p(u + k * 1.34, 3.46, t * 1.34),
          p(u, 4.481, 0),
          j % 2 ? blue : 0x324c94,
        )
    }
    for (const v of sides) {
      box(u, 1.889, 0.958 * v, 1.859, 0.94, 0.064, u > 0 ? blue : 0xce5426)
      box(u, 1.92, 0.998 * v, 0.588, 0.325, 0.031, 0x394b5a)
    }
  }
  const bridge: V[] = []
  for (let i = 0; i <= 12; i++) {
    const u = -2.22 + i * 0.315,
      h = 1.305 - 0.453 * sin((Math.PI * i) / 12)
    box(u, h, 0, 0.273, 0.111, 1.043, 0x484844)
    const q = p(u, h + 1.061, 0.542)
    if (i > 0) g.rod(bridge[i - 1], q, 0.041, 0xd5632f, 5)
    bridge.push(q)
    for (const side of sides) g.rod(p(u, h, 0.542 * side), p(u, h + 1.064, 0.542 * side), 0.026, 0x52718c, 4)
  }
  for (const s of sides) {
    const u = s > 0 ? 3.472 : -4.18
    const ramp = (t: number, d: number, h: number): V =>
      p(u + s * (3.899 * t), 0.288 + 1.08 * (1 + cos(Math.PI * t)) * 0.5 + h, d)
    for (let j = 0; j < 12; j++) {
      const l = j / 12,
        r = (j + 1) / 12
      g.quad(
        ramp(l, -0.48, 0),
        ramp(l, 0.48, 0),
        ramp(r, 0.48, 0),
        ramp(r, -0.48, 0),
        s > 0 ? 0x71899b : 0x39464b,
      )
      for (const v of [-0.48, 0.48])
        g.quad(ramp(l, v, 0), ramp(l, v, 0.167), ramp(r, v, 0.167), ramp(r, v, 0), navy)
    }
    for (const v of [3.13, 6.22]) g.rod(p(s * 3.059, 0, v), p(s * 3.059, 2.79, 4.689), 0.071, zinc, 5)
  }
  g.rod(p(-3.11, 2.8, 4.689), p(3.111, 2.8, 4.689), 0.079, zinc, 6)
  for (const u of [-1.835, 0, 1.835]) {
    box(u, 0.519, 4.652, 0.712, 0.059, 0.266, 0x232c31)
    for (const s of sides)
      g.rod(p(u + s * 0.28, 0.521, 4.65), p(u + s * 0.481, 2.78, 4.69), 0.019, 0x505151, 4)
  }
}

function spray(g: Batch) {
  const pad: Point[] = [
    [-2998.8, -6904.5],
    [-3002, -6902.9],
    [-3004.8, -6905.9],
    [-3006.8, -6909.1],
    [-3009.5, -6909.5],
    [-3012.2, -6910.2],
    [-3013.8, -6912.4],
    [-3014.5, -6914.5],
    [-3013.1, -6916.9],
    [-3009.8, -6918.1],
    [-3006.2, -6917.2],
    [-3003.4, -6915.8],
    [-3000.1, -6913.6],
    [-2998.1, -6909.7],
  ]
  g.polygon({ p: pad }, 0.033, 0xaacac8, types.concrete)
  g.path([...pad, pad[0]], 0.349, 0.052, 0x527ea1, types.concrete)
  for (const [x, z, ink] of [
    [-3011, -6914, 0x748343],
    [-3002.5, -6909.1, 0x9e5140],
  ]) {
    g.cylinder(x, 0.016, z, 0.076, 1.986, ink, 8)
    g.cylinder(x, 1.958, z, 0.263, 0.139, ink, 8, 0.309)
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6
      g.cylinder(x + 1.389 * sin(a), 0.034, z + 1.39 * cos(a), 0.105, 0.067, navy, 6)
    }
  }
  for (const t of [-1, 0, 1]) {
    const { p } = facade(g, -3006.609 + t * 0.86, -6911.983 + t * 0.79, -0.676)
    const hoop = (j: number) => p(1.38 * cos((Math.PI * j) / 12), 0.978 + 1.312 * sin((Math.PI * j) / 12), 0)
    for (const s of sides) g.rod(p(1.38 * s, 0.021, 0), p(1.38 * s, 1, 0), 0.056, 0x5475a5, 6)
    for (let j = 0; j < 12; j++) g.rod(hoop(j), hoop(j + 1), 0.056, 0x5475a5, 6)
  }
}

function body(
  g: Batch,
  world: World,
  x: number,
  z: number,
  yaw: number,
  w: number,
  d: number,
  bottom: number,
  top: number,
  c: number,
  k: number,
) {
  const f = facade(g, x, z, yaw)
  f.box(0, (bottom + top) / 2, 0, w, top - bottom, d, c, k)
  world.obstacle({
    p: [
      coords(f.p(-w / 2, 0, -d / 2)),
      coords(f.p(w / 2, 0, -d / 2)),
      coords(f.p(w / 2, 0, d / 2)),
      coords(f.p(-w / 2, 0, d / 2)),
    ],
    height: top,
    minHeight: bottom || undefined,
  })
  return f
}
function wing(
  g: Batch,
  world: World,
  f: Face,
  yaw: number,
  u: number,
  v: number,
  w: number,
  d: number,
  h: number,
  c: number,
) {
  return body(g, world, ...coords(f.p(u, 0, v)), yaw, w, d, 0, h, c, types.brick)
}

function fieldHouse(g: Batch, world: World) {
  const first = g.positions.length,
    x = -3053.31,
    z = -6913.31,
    a = 0.974
  const { box, p } = body(g, world, x, z, a, 17.6, 8.955, 0, 3.576, 0x9e7656, types.brick)
  const ridge: V[] = [p(-4.932, 6.362, 0), p(4.932, 6.362, 0)]
  for (const s of sides) {
    const l = p(-9.65, 3.522, 5.47 * s),
      r = p(9.65, 3.522, 5.47 * s)
    g.quad(l, r, ridge[1], ridge[0], paint, types.roofing, 19.3, 6.02)
    g.tri(p(s * 9.65, 3.522, -5.47), p(s * 9.65, 3.522, 5.47), ridge[s < 0 ? 0 : 1], 0x40574a)
    box(0, 3.449, 5.47 * s, 19.31, 0.219, 0.11, 0x344438)
    box(9.65 * s, 3.449, 0, 0.106, 0.219, 11.03, 0x344438)
    for (let j = -8; j <= 8; j += 2) {
      const k = p(j, 3.399, 5.385 * s)
      g.rod(p(j, 3.374, 4.399 * s), k, 0.086, 0x84573a, 4)
    }
    for (const u of [-6.94, -5.44, -2.75, -1.25, 1.25, 2.75, 5.44, 6.94]) {
      box(u, 2.893, s * 4.51, 1.261, 0.482, 0.081, 0x383d36)
      for (let j = -2; j <= 2; j++) box(u, 2.893 + j * 0.085, s * 4.576, 1.264, 0.035, 0.068, 0xa39171)
    }
    for (const side of sides) {
      box(side * 5.45, 1.198, 4.526 * s, 1.294, 2.388, 0.137, 0x473b2c)
      box(side * 5.45, 1.15, 4.589 * s, 1.132, 2.286, 0.053, paint)
      box(side * 5.449, 1.781, 4.627 * s, 0.207, 0.296, 0.023, blue)
      box(side * 5.036, 0.978, 4.632 * s, 0.057, 0.317, 0.058, zinc)
      box(side * 7.809, 1.801, s * 5.056, 0.216, 3.602, 0.216, 0x735a40)
    }
  }
  world.obstacle({
    p: [
      coords(p(-8.8, 0, -4.47)),
      coords(p(8.8, 0, -4.47)),
      coords(p(8.8, 0, 4.47)),
      coords(p(-8.8, 0, 4.47)),
    ],
    minHeight: 3.56,
    height: 6.36,
  })
  g.foundation(first, x, z)
  g.ground(x, z, 20.46, 13.44, 0.026, 0xcbc0a7, types.concrete, a)
  for (const [x, z] of [
    [-2975.28, -6921.67],
    [-2941.23, -6644.26],
  ]) {
    const f = facade(g, x, z, 1.31)
    for (const s of sides) f.box(s * 0.928, 1.11, 0, 0.122, 2.22, 0.123, paint)
    f.box(0, 1.375, 0, 1.812, 1.327, 0.083, 0xf1e8cf)
    f.sign(451, 0, 1.81, -0.162, 1.733, 0.421)
    for (let i = 0; i < 5; i++) f.box(0, 1.448 - 0.133 * i, -0.062, 1.543, 0.021, 0.039, 0x759278)
  }
}

function ambulance(g: Batch, world: World) {
  const x = -3260.25,
    z = -6361.25,
    a = 0.061,
    f = facade(g, x, z, a),
    { p, box } = f
  const first = g.positions.length
  // Through aisle 1077137405 has its own OSM tunnel, separate from
  // the staff parking. Use the 4.1 m west block and a clear vehicle bay.
  wing(g, world, f, a, -10.874, 2.107, 12.576, 15.487, 4.12, 0x975443)
  wing(g, world, f, a, 6.908, 0, 0.519, 11.49, 4.64, 0x9d634e)
  wing(g, world, f, a, -4.32, 0, 0.519, 11.49, 4.64, 0x9d634e)
  body(g, world, ...coords(p(1.314, 0, 0)), a, 11.703, 11.52, 4.517, 5.443, 0xbabdba, types.panel)
  box(-10.865, 4.21, 2.106, 12.83, 0.202, 15.718, 0x727874)
  box(1.303, 5.527, 0, 11.837, 0.168, 11.731, 0x616662)
  for (const sign of sides) {
    const s = facade(g, ...coords(p(1.339, 0, sign * 5.765)), sign < 0 ? a : a + Math.PI)
    s.box(0, 4.938, 0, 11.79, 0.851, 0.148, navy)
    s.sign(453, 0, 4.934, -0.169, 4.718, 0.589)
    for (const u of [-4, 4]) {
      s.box(u, 4.94, -0.104, 0.136, 0.547, 0.062, cream)
      s.box(u, 4.94, -0.107, 0.547, 0.139, 0.065, cream)
    }
    for (const u of [-4.29, -0.72, 2.59, 6.816])
      box(u, 4.426, sign * 3.15, 0.193, 0.091, 2.637, 0xefe7cc, types.glow)
  }
  for (let j = 0; j < 4; j++) {
    const u = -15.436 + j * 2.97
    box(u, 1.956, 9.889, 1.919, 1.682, 0.115, 0xf2ebd9)
    box(u, 1.957, 9.957, 1.774, 1.56, 0.087, 0x586e77, types.mirror)
    box(u, 1.96, 10.021, 0.067, 1.559, 0.06, zinc)
  }
  box(-8.473, 1.161, -5.68, 1.378, 2.322, 0.143, 0x385561)
  box(-8.473, 1.601, -5.757, 0.991, 0.946, 0.048, 0x698693, types.mirror)
  g.foundation(first, x, z)
  const board = facade(g, -3214.52, -6283.296, Math.PI - 0.054)
  for (const s of sides) board.box(s * 1.996, 1.527, 0, 0.231, 3.054, 0.227, paint)
  board.box(0, 1.794, 0, 4.18, 2.204, 0.329, paint)
  board.sign(451, 0, 2.202, -0.277, 3.826, 1.074)
  for (let i = 0; i < 3; i++) board.box(0, 1.448 - i * 0.213, -0.185, 3.503, 0.039, 0.051, cream)
  g.ground(-3214.52, -6283.296, 5.98, 1.768, 0.025, 0x82735b, types.lawn, -0.054)
}

export function jackDarling(g: Batch, world: World) {
  rattrayGrove(g, world, 'park')
  ambulance(g, world)
  courts(g)
  fieldHouse(g, world)
  playground(g, -2983.63, -6818.68, 0.187)
  spray(g)
  shoreFurniture(g, true)
  // The eastern groyne, with benches on its central path, and the
  // narrow rock point south of the circle on the Waterfront Trail.
  riprap(
    g,
    [
      [-3016, -6987.8],
      [-2997, -7005],
      [-2986, -7009.8],
      [-2979, -7006.1],
      [-2975.7, -7000.4],
      [-2975.3, -6990.9],
      [-2984.7, -6975.8],
      [-2986.7, -6964.9],
    ],
    1.561,
    2,
    1.319,
    444,
  )
  riprap(
    g,
    [
      [-3054.38, -6998.24],
      [-3050.3, -7002.52],
      [-3040, -6996.1],
      [-3030, -6990.8],
    ],
    1.329,
    2,
    1.125,
    446,
  )
  tree(g, -3053.57, -6999.843, 7.7, 30797, false, false)
  tree(g, -3051.946, -7000.424, 6.123, 4977, false, false)
  willow(g, -3009.83, -6972.69, 14.64, 41973)
  willow(g, -3059.41, -6961.89, 15.543, 82611)
}
