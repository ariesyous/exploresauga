import { facade, silver } from './architecture.ts'
import { Batch, types, type V } from './geometry.ts'
import { person } from './props.ts'
import { signal } from './streets.ts'
import type { Point, World } from './world.ts'

// The two MiWay roof footprints cover open platforms. Only their walls, columns
// and furnishings should block a passenger going from the mall to Rathburn.
export const terminalBuildings = new Set([176109997, 1237146981, 373345463])

// Use the same rotated frame as the mesh. A passenger can pass under a
// canopy or through a doorway while a flying camera clears its roof.
function collider(world: World, p: ReturnType<typeof facade>['p']) {
  return (u: number, v: number, w: number, d: number, height = 4.94, minHeight = 0) => {
    const corner = (a: number, b: number): Point => {
      const [x, , z] = p(u + (a * w) / 2, 0, v + (b * d) / 2)
      return [x, z]
    }
    world.obstacle({ height, minHeight, p: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] })
  }
}

const steel = 0x485159,
  aluminium = 0xd1d5d4,
  glazing = 0x537188,
  pale = 0xe0ded5,
  brick = 0xcba579,
  dark = 0x161d23,
  orange = 0xf35c23,
  green = 0x34863b,
  side = Math.PI / 2

// Sawtooth MiWay island and the extended A/B platform on Rathburn.
// OSM way 165924858 in the same local projection as city.json.
const island: Point[] = [
  [328.4, 716.3],
  [349.5, 716.7],
  [354.4, 718.7],
  [373.3, 719],
  [376.8, 720.5],
  [378.7, 722.6],
  [379.7, 725.4],
  [379.4, 729.3],
  [377.8, 732.1],
  [376.4, 733.7],
  [374, 734.5],
  [370.5, 734.7],
  [321.4, 732.8],
  [311.4, 735.4],
  [300.2, 735.1],
  [297.2, 734.2],
  [293.5, 731.7],
  [290.4, 728.1],
  [288.9, 724.5],
  [282, 701],
  [283, 698.2],
  [281.3, 685.2],
  [283.3, 680.5],
  [282.3, 666.6],
  [284, 662.2],
  [282.6, 648.2],
  [284.4, 643.8],
  [282.7, 630.3],
  [284.5, 625.3],
  [282.7, 611.7],
  [283.9, 608.4],
  [287.8, 604.9],
  [302.7, 605.1],
  [305.7, 606.5],
  [307.5, 608.7],
  [308.7, 612.4],
  [308.4, 631.6],
  [306.4, 636.8],
  [308.1, 656.1],
  [306.3, 660.5],
  [306, 662.9],
  [305.7, 699.1],
  [307.4, 703.9],
  [309.8, 707.3],
  [312.2, 709.6],
  [314.8, 711.3],
  [322.3, 713.2],
]

function platforms(g: Batch) {
  // Include bus lay-bys and turning space outside the mapped vehicle centrelines.
  g.polygon(
    {
      p: [
        [269, 700],
        [270, 613],
        [273, 605],
        [281, 599],
        [286, 596],
        [303, 596],
        [313, 600],
        [319, 608],
        [320, 691],
        [322, 699],
        [328, 703],
        [372, 704],
        [381, 708],
        [387, 716],
        [389, 725],
        [389, 745],
        [294, 745],
        [278, 728],
      ],
    },
    0.031,
    0x676767,
    types.road,
  )
  signal(g, 306.81, 735.47, Math.PI + 0.042, 15, false)
  signal(g, 291.89, 754.65, 0.042, 15, false)
  for (let i = 0; i < island.length; i++) {
    const [x, z] = island[i],
      [u, v] = island[(i + 1) % island.length]
    g.quad([x, 0.01, z], [u, 0.01, v], [u, 0.086, v], [x, 0.086, z], 0xe3dfd6)
  }
  g.polygon({ p: island }, 0.086, 0xc7c4b9, types.concrete)
  g.path([...island, island[0]], 0.31, 0.096, 0xf2ede0)
  g.path(
    [
      [295.4, 605.4],
      [295.9, 590.7],
      [299, 590.8],
    ],
    6,
    0.059,
    0xc7c5b9,
    types.concrete,
  )
  for (const [x, z, n, a] of [
    [299.2, 582.2, 8, 0],
    [295.8, 600, 9, 0],
    [311, 744.6, 18, 0.1],
    [282, 726, 10, side],
  ]) {
    for (let j = 0; j < n; j++) {
      const d = j - (n - 1) / 2
      g.ground(x + Math.sin(a) * d, z + Math.cos(a) * d, 3.5, 0.48, 0.072, pale, types.lines, a)
    }
  }
  for (const [x, z, a] of [
    [275, 643, 0],
    [275, 693, 0],
    [313.5, 644, Math.PI],
    [313, 683, Math.PI],
    [343, 710, -side],
  ]) {
    const { p } = facade(g, x, z, a)
    g.ground(x, z, 0.34, 2.9, 0.051, pale, types.lines, a)
    g.tri(p(-0.95, 0.052, 1.4), p(0.95, 0.052, 1.4), p(0, 0.052, 3.35), pale)
  }
}

// A low floor bus and a taller GO double-decker share the wheel, mirror,
// bumper and light assemblies. The front windshield faces local -Z.
export function bus(g: Batch, world: World, x: number, z: number, yaw: number, route: number) {
  const { p, box, sign } = facade(g, x, z, yaw)
  const go = route === 37 || route === 91 || route === 323 || route === 356 || route === 420
  const d = go ? 6.85 : 6.03,
    roof = go ? 4.05 : 3.12
  const wheel = (s: number, v: number) => {
    const hub = (a: number, b: number, r: number, c: number) =>
      g.rod(p(a * s, 0.51, v), p(b * s, 0.51, v), r, c, 14)
    hub(0.98, 1.296, 0.49, 0x1c2024)
    hub(1.296, 1.31, 0.313, silver)
    hub(1.31, 1.322, 0.237, steel)
    hub(1.322, 1.337, 0.115, aluminium)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const y = 0.51 + Math.sin(a) * 0.193,
        t = v + Math.cos(a) * 0.193
      g.rod(p(1.32 * s, y, t), p(1.341 * s, y, t), 0.029, aluminium, 5)
    }
  }
  collider(world, p)(0, 0, 2.58, 2 * d, roof + 0.15)
  box(0, 0.392, 0, 2.32, 0.38, 2 * d - 0.35, dark)
  // Chamfer the corners, taper the roof and wrap each level of tinted windows.
  const band = (low: number, high: number, c: number, k = 0, inset = 0) => {
    const ring = (a: number, y: number) => {
      const w = 1.275 - a,
        v = d - a
      return [
        [-w + 0.14, -v],
        [w - 0.14, -v],
        [w, -v + 0.16],
        [w, v - 0.16],
        [w - 0.14, v],
        [-w + 0.14, v],
        [-w, v - 0.16],
        [-w, -v + 0.16],
      ].map(([u, b]) => p(u, y, b))
    }
    const bottom = ring(0, low),
      top = ring(inset, high)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      g.quad(bottom[i], bottom[j], top[j], top[i], c, k, i % 4 === 2 ? 12.4 : 1.55, 2)
    }
  }
  band(0.3, 1.15, go ? 0xf4f5f2 : orange)
  band(1.15, 2.49, 0x486378, types.smoked)
  band(2.49, go ? 2.67 : 2.96, go ? 0xf2f2e8 : orange)
  if (go) band(2.67, 3.89, 0x4d6371, types.smoked)
  band(roof - 0.16, roof, go ? 0xa0cd42 : orange, 0, 0.135)
  box(0, roof, 0, 2.31, 0.034, 2 * d - 0.26, 0xe4e4da)
  if (!go) {
    box(0, 3.22, 2.8, 2.1, 0.22, 4.9, pale)
    box(0, 3.32, 2.15, 1.66, 0.05, 2.7, steel)
    for (const i of [-0.65, 0.65]) g.cylinder(...p(0, 3.34, 2.15 + i), 0.53, 0.04, dark)
  }
  for (const s of [-1, 1]) {
    const stripe = (a: number, b: number, c: number, e: number, color: number) =>
      g.quad(
        p(1.284 * s, 0.31, a),
        p(1.284 * s, 0.31, b),
        p(1.284 * s, 1.15, c),
        p(1.284 * s, 1.15, e),
        color,
      )
    if (go) {
      stripe(-d + 1.7, d - 0.25, d - 0.25, -d + 2, green)
      // White waist with the lime and dark-green swept bands of the GO livery.
      const q = (t: number, y: number) => p(s * 1.291, y, t)
      g.quad(q(-d + 1.91, 2.07), q(d - 0.18, 2.07), q(d - 0.18, 2.68), q(-d + 1.91, 2.68), 0xf8f8ef)
      g.quad(q(-d + 5.35, 2.34), q(d - 0.16, 2.34), q(d - 0.16, 2.68), q(-d + 4.85, 2.68), 0x9fcf39)
      g.quad(q(-d + 4.85, 2.07), q(d - 0.16, 2.07), q(d - 0.16, 2.32), q(-d + 5.35, 2.32), green)
    } else stripe(-2.28, d - 0.26, d - 0.26, -0.9, 0xf0f2ef)
    box(1.278 * s, 1.162, 0, 0.017, 0.068, d * 2 - 0.31, dark)
    box(1.278 * s, 2.46, 0, 0.017, 0.081, d * 2 - 0.31, dark)
    // The right-hand doors face the platform on both sides of the island.
    if (s < 0)
      for (const v of go ? [-d + 1] : [-d + 0.85, 1.32]) {
        box(-1.299, 1.37, v, 0.04, 2.11, 1.29, dark)
        for (const t of [-0.302, 0.302]) {
          box(-1.321, 1.38, v + t, 0.016, 1.89, 0.532, glazing, types.smoked)
          box(-1.336, 1.015, v + t, 0.017, 0.036, 0.511, 0xecb858)
        }
      }
    const [a, , b] = p(s * 1.302, 0, go ? -3.64 : -2.57)
    facade(g, a, b, -s * side + yaw).sign(
      go ? 38 : 33,
      0,
      go ? 2.37 : 0.76,
      0,
      go ? 1.47 : 1.14,
      go ? 0.28 : 0.333,
    )
    wheel(s, -d + 2.42)
    wheel(s, d - 3.02)
    if (go) wheel(s, d - 1.87)
    // Wing mirrors, side marker lights and the rear tail lamps.
    g.rod(p(s * 1.17, 2.35, -d + 0.4), p(s * 1.48, 2.23, -d - 0.17), 0.034, dark, 5)
    box(s * 1.48, 2.01, -d - 0.17, 0.18, 0.46, 0.17, dark)
    box(s * 1.48, 2.02, -d - 0.26, 0.173, 0.049, 0.03, 0xffae3b, types.glow)
    box(s * 1.01, 0.78, d, 0.18, 0.6, 0.036, 0xa61517)
    const nose = (x: number, y: number, e = 0.038) => p(x * s, y, -d - e)
    g.quad(nose(0.65, 0.6), nose(1.15, 0.657), nose(1.15, 0.95), nose(0.714, 0.793), dark)
    g.quad(
      nose(0.722, 0.661, 0.046),
      nose(1.092, 0.704, 0.046),
      nose(1.092, 0.84, 0.046),
      nose(0.751, 0.743, 0.046),
      0xe3f3fd,
      types.glow,
    )
    g.quad(
      nose(0.015, 1.19, 0.059),
      nose(1.083, 1.19, 0.059),
      nose(1.083, 2.44, 0.015),
      nose(0.015, 2.44, 0.015),
      0x617889,
      types.mirror,
      1.55,
      2,
    )
    g.rod(nose(0.126, 1.22, 0.086), nose(0.721, 2.03, 0.093), 0.019, dark, 5)
    g.rod(nose(0.724, 1.48, 0.086), nose(0.724, 2.286, 0.093), 0.024, dark, 5)
    box(s * 0.965, roof - 0.089, -d + 0.04, 0.193, 0.055, 0.092, 0xf4ac41, types.glow)
    box(s * 1.037, 0.73, d + 0.04, 0.111, 0.087, 0.013, 0xe84436, types.glow)
    for (let i = 0; i < 4; i++) box(s * 1.289, 0.988 - i * 0.095, d - 1.093, 0.022, 0.038, 1.118, steel)
  }
  box(0, 1.854, -d - 0.049, 0.043, 1.375, 0.036, dark)
  box(0, 2.658, -d - 0.012, 2.224, 0.524, 0.045, dark)
  for (const i of [-1, 0, 1])
    box(0.221 * i, roof - 0.074, -d + 0.042, 0.135, 0.041, 0.09, 0xf6be52, types.glow)
  sign(go ? 38 : 33, 0, 0.962, -d - 0.043, 0.465, 0.12)
  const [a, , b] = p(0, 0, d + 0.044)
  facade(g, a, b, Math.PI + yaw).sign(go ? 38 : 33, 0, 2.741, 0, 1.057, 0.29)
  sign(route, 0, 2.721, -d - 0.047, 2.08, 0.309)
  box(0, 0.385, -d, 2.43, 0.238, 0.17, dark)
  box(0, 0.38, d, 2.41, 0.214, 0.14, dark)
  box(0, 0.39, -d - 0.095, 0.359, 0.17, 0.022, 0xffcd52)
  for (let i = 0; i < 5; i++) box(0, 0.677 + i * 0.082, d, 1.56, 0.045, 0.024, steel)
  // Folded bicycle rack on the nose.
  for (const y of [0.52, 0.86, 1.073]) box(0, y, -d - 0.164, 1.49, 0.026, 0.033, silver)
  for (const i of [-0.61, -0.12, 0.12, 0.61]) box(i, 0.787, -d - 0.156, 0.026, 0.582, 0.033, steel)
}

function bench(g: Batch, x: number, z: number, yaw = 0) {
  const { box } = facade(g, x, z, yaw)
  for (const u of [-0.91, 0.91]) {
    box(u, 0.39, 0, 0.063, 0.64, 0.47, steel)
    box(u, 0.72, 0.23, 0.066, 0.6, 0.066, steel)
  }
  box(0, 0.536, 0, 2.08, 0.073, 0.48, steel)
  box(0, 0.836, 0.23, 2.08, 0.29, 0.049, silver)
}

// Each platform pole carries a round letter badge, a timetable and an
// inverted-cone light with the open three-spoke supports seen at the stops.
function platformPole(g: Batch, x: number, z: number, letter: string, a = 0) {
  const { p, box } = facade(g, x, z, a)
  g.cylinder(x, 0.05, z, 0.1, 0.76, steel, 7, 0.072)
  g.cylinder(x, 0.8, z, 0.067, 4.54, steel, 7, 0.051)
  for (const t of [-1, 0, 1]) g.rod(p(0, 4.54, 0), p(0.342 * t, 5.34, t ? 0.07 : -0.32), 0.02, steel, 4)
  g.cylinder(x, 5.34, z, 0.32, 0.074, 0xfaf9dc, 8, 0.43, types.glow)
  g.cylinder(x, 5.407, z, 0.44, 0.105, steel, 9, 0.096)
  box(0, 1.891, 0, 0.39, 0.851, 0.2, pale)
  box(0, 2.207, 0, 0.401, 0.105, 0.214, orange)
  for (let i = 0; i < 5; i++) box(0, 2.061 - i * 0.11, 0, 0.295, 0.025, 0.213, steel)
  const brown = 0x413a32
  g.rod(p(0.425, 3.4, -0.05), p(0.425, 3.4, 0.05), 0.39, brown, 18)
  g.rod(p(0, 3.4, 0), p(0.315, 3.4, 0), 0.04, steel, 6)
  for (const s of [-1, 1]) {
    const at = (u: number, y: number) => p(0.425 + s * u, 3.4 + y, -0.059 * s)
    const first = g.uv.length
    g.quad(
      at(-0.219, -0.26),
      at(0.219, -0.26),
      at(0.219, 0.26),
      at(-0.219, 0.26),
      41 << 16,
      types.sign,
      1 / 16,
      1,
    )
    for (let j = first; j < g.uv.length; j += 2) g.uv[j] += (letter.charCodeAt(0) - 65) / 16
  }
}

function shelter(g: Batch, world: World, x: number, z: number, yaw: number, go = false) {
  const first = g.positions.length
  const { p, box, sign } = facade(g, x, z, yaw)
  box(0, 1.178, 0.82, 4.48, 2.163, 0.045, 0x83a8ba, types.mirror)
  for (const s of [-1, 1]) {
    box(2.21 * s, 1.175, 0.103, 0.041, 2.17, 1.41, 0x658192, types.mirror)
    for (const v of [-0.61, 0.82]) box(2.24 * s, 1.16, v, 0.071, 2.29, 0.065, steel)
    box(0.74 * s, 1.16, 0.82, 0.062, 2.25, 0.072, steel)
    g.quad(p(-2.42, 2.3, s), p(2.42, 2.3, s), p(2.42, 2.54, 0), p(-2.42, 2.54, 0), steel)
    g.rod(p(2.416 * s, 2.3, -1), p(2.416 * s, 2.54, 0), 0.045, steel, 5)
    g.rod(p(2.416 * s, 2.54, 0), p(2.416 * s, 2.3, 1), 0.045, steel, 5)
  }
  const [u, , v] = p(0, 0, 0.431)
  bench(g, u, v, yaw)
  sign(go ? 38 : 33, 0, 2.226, -1.032, 1.42, 0.292)
  const wall = collider(world, p)
  wall(0, 0.494, 4.4, 0.82, 2.42)
  for (const side of [-1, 1]) wall(2.21 * side, 0.1, 0.051, 1.41, 2.3)
  g.foundation(first, x, z)
}

// The former flat extrusion described the eaves, not the enclosed waiting
// room. The 5.1 m eaves and 10.3 m barrel apex follow the NRCan surface model.
function concourse(g: Batch, world: World) {
  const first = g.positions.length
  const yaw = -0.0185
  const { p, box, sign } = facade(g, 295.08, 627.82, yaw)
  const wall = collider(world, p)
  wall(0, 0, 20.3, 44.25, 5.1, 4.75)
  wall(0, 0, 13.21, 42.91, 9.2, 5)
  wall(0, 0, 8.55, 42.91, 10.3, 9.1)
  const arch = (i: number, v: number, s = 1): V => {
    const a = Math.PI * (i / 16 - 0.5)
    return p(s * 6.67 * Math.sin(a), 5.1 + s * 5.23 * Math.cos(a), v)
  }
  for (let i = 0; i < 16; i++) {
    const glass = i < 4 || i >= 12
    g.quad(
      arch(i, -21.45),
      arch(i, 21.45),
      arch(i + 1, 21.45),
      arch(i + 1, -21.45),
      glass ? 0x89a8b6 : aluminium,
      glass ? types.smoked : 0,
      1.55 * 21,
      2,
    )
    // Backlit panes on the inside of the barrel vault retain daylight even
    // when the opaque street reflection outside is casting a shadow.
    if (glass) {
      const pane = (i: number, v: number) => arch(i, v, 0.993)
      g.quad(
        pane(i, -21.4),
        pane(i, 21.4),
        pane(i + 1, 21.4),
        pane(i + 1, -21.4),
        [0xb2c7d1, 0xd2e6ed, 0xd8eaf0, 0xf2f3eb][Math.min(i, 15 - i)],
        types.glow,
      )
      g.rod(pane(i, -21.41), pane(i, 21.41), 0.043, steel, 5)
      for (let j = -10; j <= 10; j++) {
        const v = j * 2.133
        g.rod(pane(i, v), pane(i + 1, v), 0.031, steel, 4)
      }
    } else
      g.quad(
        arch(i, -21.4, 0.975),
        arch(i, 21.4, 0.975),
        arch(i + 1, 21.4, 0.975),
        arch(i + 1, -21.4, 0.975),
        i % 2 ? 0x626466 : 0x66686a,
        types.glow,
      )
    g.rod(arch(i, -21.51), arch(i, 21.51), 0.056, silver, 5)
    for (const s of [-1, 1]) {
      const v = 21.44 * s,
        a = arch(i, v),
        b = arch(i + 1, v)
      g.quad(a, b, [b[0], 5.05, b[2]], [a[0], 5.05, a[2]], glazing, types.mirror, 1.55, 4)
      const c = arch(i, s * 21.362),
        d = arch(i + 1, s * 21.362)
      g.quad(c, d, [d[0], 5.05, d[2]], [c[0], 5.05, c[2]], 0xe3eef0, types.glow)
      g.rod(c, [c[0], 5.05, c[2]], 0.033, steel, 5)
      g.rod(a, b, 0.123, aluminium, 6)
      if (i % 2 === 0) g.rod(a, [a[0], 5.05, a[2]], 0.045, aluminium, 5)
    }
  }
  for (const s of [-1, 1]) {
    for (const y of [6.5, 7.95, 9.4]) {
      const w = 6.67 * Math.sqrt(1 - ((y - 5.1) / 5.23) ** 2)
      g.rod(p(-w, y, s * 21.341), p(w, y, s * 21.341), 0.031, steel, 5)
    }
  }
  for (let j = -4; j <= 4; j++) {
    const v = 5.34 * j
    for (let i = 0; i < 16; i += 2) {
      g.rod(arch(i, v, 0.956), arch(i + 2, v, 0.956), 0.091, aluminium, 6)
      if (j % 2 === 0) {
        g.rod(arch(i, v, 0.95), arch(i + 1, v, 0.82), 0.039, silver, 5)
        g.rod(arch(i + 1, v, 0.82), arch(i + 2, v, 0.95), 0.039, silver, 5)
      }
    }
    if (j < 4) {
      for (const s of [-1, 1]) {
        g.rod(arch(8 + 7 * s, v, 0.97), arch(8 + 4 * s, v + 5.34, 0.97), 0.052, steel, 5)
        g.rod(arch(8 + 7 * s, v + 5.34, 0.97), arch(8 + 4 * s, v, 0.97), 0.052, steel, 5)
      }
    }
    if (j % 2 === 0)
      for (const s of [-1, 1]) {
        box(2.75 * s, 7.34, v, 0.054, 1.55, 0.054, steel)
        box(2.75 * s, 6.54, v, 1.02, 0.105, 0.61, steel)
        const [x, , z] = p(2.75 * s, 0, v)
        g.ground(x, z, 0.94, 0.576, 6.482, 0xfff4d6, types.glow, yaw)
      }
  }
  for (let i = 4; i <= 12; i += 0.25) {
    g.rod(arch(i, -21.4, 0.963), arch(i, 21.4, 0.963), 0.038, 0x747878, 4)
  }
  // Perimeter awnings cantilever beyond the glazed hall. Leave open doorways
  // at both ends and on the two long platforms so it can be walked through.
  g.ground(295.08, 627.82, 13.2, 42.91, 0.101, 0xf2efe4, types.concrete, yaw)
  for (const s of [-1, 1]) {
    box(8.32 * s, 4.97, 0, 3.65, 0.28, 44.25, silver)
    box(10.11 * s, 5.11, 0, 0.132, 0.37, 44.25, aluminium)
    box(6.39 * s, 4.29, 0, 0.43, 1.31, 42.82, pale)
    box(0, 4.93, 21.78 * s, 13.23, 0.33, 0.82, aluminium)
    for (let j = -4; j <= 4; j++) {
      const v = 5.26 * j
      box(6.39 * s, 2.42, v, 0.3, 4.83, 0.34, steel)
      g.rod(p(6.38 * s, 3.66, v), p(9.74 * s, 4.86, v), 0.096, steel, 6)
      box(8.27 * s, 4.742, v + 1.1, 1.69, 0.064, 0.22, 0xfffaeb, types.glow)
      if (j === 4) continue
      const end = j === -4 || j === 3,
        doorway = j === -2 || j === 1
      if (doorway) {
        box(6.38 * s, 3.3, v + 2.63, 0.287, 0.67, 5.09, aluminium)
        continue
      }
      wall(6.38 * s, v + 2.63, 0.295, 5.55)
      box(
        6.38 * s,
        1.872,
        v + 2.63,
        0.235,
        3.74,
        5.2,
        end ? brick : glazing,
        end ? types.brick : types.mirror,
      )
      if (!end) {
        box(6.38 * s, 0.33, v + 2.63, 0.281, 0.66, 5.19, steel)
        box(6.38 * s, 1.32, v + 2.63, 0.281, 0.088, 5.19, aluminium)
        const [bx, , bz] = p(5.738 * s, 0, v + 2.63)
        bench(g, bx, bz, s * side + yaw)
      }
    }
    box(0, 4.266, 21.24 * s, 12.83, 1.14, 0.342, steel)
    for (const t of [-1, 1]) {
      box(4.105 * t, 1.89, 21.34 * s, 4.54, 3.75, 0.21, glazing, types.mirror)
      box(1.89 * t, 1.88, 21.34 * s, 0.183, 3.76, 0.331, aluminium)
      box(4.105 * t, 1.16, 21.34 * s, 4.54, 0.098, 0.29, aluminium)
      wall(4.105 * t, 21.34 * s, 4.54, 0.24)
      // Entry bollards keep cars out of the passenger hall.
      g.cylinder(...p(1.029 * t, 0.06, 21.45 * s), 0.086, 0.93, steel, 7)
      wall(1.029 * t, 21.45 * s, 0.177, 0.177, 1)
    }
    const [x, , z] = p(0, 0, 21.51 * s)
    const end = facade(g, x, z, yaw + (s > 0 ? Math.PI : 0))
    end.sign(32, 0, 4.275, -0.124, 9.61, 0.832)
    for (const c of [-1, 1]) {
      end.box(c * 5.667, 4.265, -0.132, 1.204, 0.901, 0.147, orange)
      end.sign(33, c * 5.667, 4.277, -0.236, 1.1, 0.422)
    }
    const [a, , b] = p(6.74 * s, 0, 0)
    const f = facade(g, a, b, yaw - s * side)
    f.sign(32, 0, 4.184, -0.05, 10.72, 0.858)
    f.sign(33, -7, 4.184, -0.05, 2.432, 0.824)
  }
  // Fare counter, departure monitors and transfer signs.
  box(-3.01, 2.028, -16.7, 5.43, 4.056, 3.903, pale)
  box(-3.01, 1.63, -14.708, 5.084, 1.325, 0.1, 0xb6c4bd, types.mirror)
  box(-3.01, 2.415, -14.666, 5.087, 0.035, 0.117, 0xfff5cf, types.glow)
  for (const u of [-2.526, -0.842, 0.842, 2.526]) box(-3.01 + u, 1.692, -14.621, 0.044, 1.244, 0.082, silver)
  box(-3.01, 1.06, -14.534, 5.27, 0.099, 0.432, steel)
  wall(-3.01, -16.59, 5.43, 4.174, 4.056)
  for (const t of [-1, 1]) {
    for (const v of [-11, -12.8]) {
      g.cylinder(...p(-3.01 + t * 2.181, 0.11, v), 0.037, 0.969, steel, 7)
      g.cylinder(...p(-3.01 + t * 2.181, 0.11, v), 0.212, 0.052, steel, 9)
    }
    box(-3.01 + t * 2.181, 0.993, -11.9, 0.038, 0.097, 1.81, dark)
    if (t < 0) box(-3.01, 0.993, -11.02, 4.381, 0.097, 0.038, dark)
    // Small kiosks and card readers on the approach.
    box(5.673 * t, 1.076, 3.319, 0.89, 2.11, 1.141, steel)
    box(5.216 * t, 1.591, 3.319, 0.064, 0.831, 0.89, 0x89b9d6, types.glow)
    box(5.107 * t, 1.016, 3.319, 0.232, 0.143, 0.53, green)
    wall(5.673 * t, 3.319, 0.92, 1.151, 2.11)
  }
  const [x, , z] = p(-3.01, 0, -14.558)
  const fares = facade(g, x, z, yaw + Math.PI)
  fares.sign(39, 0, 3.493, 0, 3.216, 0.47)
  for (const i of [-1, 0, 1]) {
    fares.sign(35 + i, 1.677 * i, 2.84, 0, 1.44, 0.253)
    fares.box(1.678 * i, 1.227, -0.129, 0.211, 0.262, 0.123, steel)
    fares.box(1.678 * i, 1.247, -0.202, 0.17, 0.13, 0.024, 0x40b288, types.glow)
  }
  sign(38, 0, 3.41, 19.47, 3.425, 0.585)
  const [u, , v] = p(1.97, 0, -19.47)
  facade(g, u, v, yaw + Math.PI).sign(40, 0, 3.41, 0, 3.43, 0.585)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(s * 1.49 + (t < 0 ? 1.97 : 0), 4.126, t * 19.47, 0.045, 0.94, 0.044, dark)
  // Freestanding service notice beside the queue.
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      g.rod(p(-4.386 + s * 0.33, 0.103, -8.7 + t * 0.34), p(-4.386 + s * 0.33, 1.172, -8.7), 0.019, steel, 5)
    const q = (u: number, y: number) => p(-4.386 + u, y, -8.7 + s * (1.18 - y) * 0.32)
    g.quad(q(-0.326, 0.342), q(0.326, 0.342), q(0.326, 1.167), q(-0.326, 1.167), pale)
  }
  wall(-4.386, -8.7, 0.664, 0.661, 1.18)
  const [sx, , sz] = p(-4.386, 0, -8.607)
  facade(g, sx, sz, yaw + Math.PI).sign(33, 0, 1.037, 0, 0.527, 0.14)
  g.foundation(first, 295.08, 627.82)
}

// Long open steel walkway, the hip-roofed boarding pavilion and the distinctive
// open truss beacon terminate the island at Station Gate Road.
function promenade(g: Batch, world: World) {
  const { p, box } = facade(g, 294.65, 679.7, -0.0164)
  const canopy = collider(world, p)
  canopy(0, 0, 13.58, 13.58, 5.06, 4.6)
  canopy(0, 0, 9.66, 9.66, 8.11, 5)
  // The boarding island falls about 40 cm from the vault to the north end.
  // Keep each truss assembly level while its columns extend to the paving.
  for (const s of [-1, 1]) {
    const first = g.positions.length
    const v = s < 0 ? -18.2 : 18.66
    canopy(0, v, 4.86, 24.82, 4.22, 3.48)
    const raised = (u: number, y: number, t: number) => p(u, y, v + t)
    g.quad(
      raised(-2.4, 3.89, -12.4),
      raised(-2.4, 3.89, 12.4),
      raised(0, 4.22, 12.4),
      raised(0, 4.22, -12.4),
      aluminium,
    )
    g.quad(
      raised(0, 4.22, -12.4),
      raised(0, 4.22, 12.4),
      raised(2.4, 3.89, 12.4),
      raised(2.4, 3.89, -12.4),
      silver,
    )
    for (const t of [-1, 1]) {
      box(t * 2.348, 3.813, v, 0.11, 0.228, 24.88, silver)
      box(t * 1.69, 3.562, v, 0.114, 0.193, 24.86, steel)
      for (let j = -2; j <= 2; j++) {
        const b = v + j * 5.41,
          u = 1.69 * t
        const [x, , z] = p(u, 0, b)
        world.block(x, z, 0.195, 0.195, 3.86)
        g.cylinder(x, 0.02, z, 0.095, 3.61, steel, 7)
        for (const q of [-1, 1]) g.rod(p(u, 2.92, b), p(u, 3.589, b + q * 1.89), 0.041, steel, 5)
        g.rod(p(u, 3.43, b), p(0, 4.186, b), 0.058, steel, 5)
      }
    }
    const [x, , z] = p(0, 0, v)
    g.foundation(first, x, z)
  }
  const pavilion = g.positions.length
  box(0, 4.842, 0, 13.6, 0.349, 13.58, silver)
  box(0, 5.237, 0, 9.17, 0.49, 9.17, glazing, types.smoked)
  for (let i = 0; i < 4; i++) {
    const a = i * side - 0.0164
    const f = facade(g, 294.65, 679.7, a)
    g.tri(f.p(-4.89, 5.5, -4.89), f.p(4.89, 5.5, -4.89), f.p(0, 8.11, 0), i % 2 ? silver : aluminium)
    g.rod(f.p(-4.89, 5.51, -4.89), f.p(0, 8.11, 0), 0.061, aluminium, 5)
    const [x, , z] = f.p(-4.328, 0, -4.328)
    f.box(-4.328, 2.38, -4.328, 0.58, 4.79, 0.58, brick, types.brick)
    world.block(x, z, 0.58, 0.58, 4.97)
    f.box(-4.328, 4.48, 0, 0.21, 0.418, 8.65, steel)
    for (const s of [-1, 1]) {
      g.rod(f.p(-4.326 * s, 3.377, -4.328), f.p(-1.964 * s, 4.411, -4.328), 0.072, silver, 5)
    }
    if (i % 2) f.sign(33, 0, 4.011, -4.46, 1.492, 0.483)
    else {
      // Suspend directions below the canopy beams so riders can read them
      // on both approaches along the covered walkway.
      f.sign(i === 0 ? 38 : 40, 0, 3.09, -5.45, 3.21, 0.483)
      for (const s of [-1, 1]) f.box(1.38 * s, 4.02, -5.36, 0.045, 1.38, 0.045, steel)
    }
  }
  g.foundation(pavilion, 294.65, 679.7)
  for (const [x, z] of [
    [306.2, 610.8],
    [306.3, 615.1],
    [301.8, 674.9],
    [301.7, 680.2],
    [301.5, 684.2],
    [288.9, 674.1],
    [288.8, 679.2],
    [288.6, 685],
    [292.7, 709.8],
    [296, 707.4],
    [295.8, 709.8],
    [292.8, 707.5],
  ]) {
    bench(g, x, z, x > 294.5 ? -side : side)
  }

  const cx = 294.18,
    cz = 714.2
  const beacon = g.positions.length
  world.block(cx, cz, 4.829, 4.98, 12.47)
  g.box(cx, 2.5, cz, 4.83, 5, 4.978, brick, -0.013, types.brick)
  g.box(cx, 5.05, cz, 5.03, 0.221, 5.04, silver)
  for (let i = 0; i < 4; i++) {
    const b = facade(g, cx, cz, i * side - 0.013)
    b.box(0, 2.425, -2.501, 3.285, 3.457, 0.083, glazing, types.mirror)
    for (const t of [-1.59, -0.53, 0.53, 1.59]) b.box(t, 2.425, -2.58, 0.085, 3.46, 0.086, aluminium)
    for (const t of [0.716, 1.843, 2.97, 4.1]) b.box(0, t, -2.58, 3.27, 0.088, 0.086, aluminium)
    for (const [w, bottom, top] of [
      [1.69, 5.15, 9.36],
      [0.836, 9.36, 12.39],
    ]) {
      b.box(-w, (bottom + top) / 2, -w, 0.156, top - bottom, 0.154, steel)
      b.box(0, top, -w, 2 * w + 0.098, 0.152, 0.159, steel)
      if (w > 1)
        for (const s of [-1, 1]) {
          g.rod(b.p(s * w, bottom, -w), b.p(-s * w, top, -w), 0.077, aluminium, 5)
        }
    }
  }
  g.cylinder(cx, 5.071, cz, 1.14, 4.83, glazing, 10, 1.142, types.mirror)
  for (const y of [5.39, 5.7, 9.48]) g.cylinder(cx, y, cz, 1.291, 0.169, steel, 12)
  g.foundation(beacon, cx, cz)
}

// GO Transit uses a different station, across Rathburn. Its boarding bays
// flank Station Gate Road, with two additional stops on Centre View Drive.
function goTerminal(g: Batch, world: World) {
  const stops: Point[] = [
    [310.5, 781.7],
    [308.4, 797.3],
    [307.5, 816.8],
    [304.9, 865.4],
    [304.2, 891],
    [303.2, 917.8],
    [281.1, 910.1],
    [282.3, 885.7],
    [283.5, 854.1],
    [286.8, 809.9],
    [287.5, 792.2],
    [288.9, 775.4],
    [234.4, 940.1],
    [209.3, 936.5],
  ]
  for (const line of world.city.roads) {
    if (line.name !== 'Station Gate Road' || line.p[0][1] < 759 || line.p[0][1] > 925) continue
    for (const s of [-1, 1]) {
      const lane = line.p.map(([x, z]): Point => [x + 6.71 * s, z])
      const walk = line.p.map(([x, z]): Point => [x + 11.36 * s, z])
      // The additional bus lanes also move the stock kerbs and lamp posts
      // out of the bays when the streets are built.
      world.index({ ...line, p: lane, width: 3.81 }, world.tarmac, 3.91)
      g.path(lane, 3.81, 0.059, 0xb45150, types.lines)
      g.path(walk, 5.69, 0.066, 0xc5c4bb, types.concrete)
    }
  }
  g.path(
    [
      [191, 936],
      [263, 941],
      [281, 941],
    ],
    5.8,
    0.064,
    0xc7c6bd,
    types.concrete,
  )
  g.path(
    [
      [303.1, 923.2],
      [314.5, 925.7],
    ],
    4,
    0.069,
    pale,
    types.concrete,
  )
  g.path(
    [
      [303, 931.1],
      [311.5, 930.9],
    ],
    4,
    0.063,
    pale,
    types.concrete,
  )
  for (const [i, [x, z]] of stops.entries()) {
    const s = i < 6 ? 1 : -1
    // Leave a continuous footpath along the boarding edge, inside each shelter.
    const eastWest = i >= 12
    const a = eastWest ? Math.PI - 0.1 : s * side - 0.042
    const setback = eastWest ? 1.8 : i === 2 ? 2.78 : i === 1 ? 2.34 : 1.45
    const [bx, , bz] = facade(g, x, z, a).p(0, 0, setback)
    shelter(g, world, bx, bz, a, true)
    const f = facade(g, x, z, a)
    const [u, , v] = f.p(2.91, 0, 0.25)
    g.cylinder(u, 0.03, v, 0.061, 3.15, steel, 6)
    // Seven-segment stand numbers below the GO panel, 1–14.
    f.box(2.91, 2.546, 0.25, 0.536, 0.454, 0.113, dark)
    const digits = String(i + 1)
    for (const [k, n] of [...digits].entries()) {
      const mask = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111][Number(n)]
      const x = 2.91 + 0.216 * (k - (digits.length - 1) / 2)
      const bars = [
        [0, 2, 1],
        [1, 1, 0],
        [1, -1, 0],
        [0, -2, 1],
        [-1, -1, 0],
        [-1, 1, 0],
        [0, 0, 1],
      ]
      bars.forEach(([a, b, h], j) => {
        if (mask & (1 << j)) {
          const u = x + a * 0.079,
            y = 2.546 + b * 0.077,
            w = h ? 0.082 : 0.014,
            t = h ? 0.014 : 0.082
          f.box(u, y, 0.186, w * 2, t * 2, 0.019, pale)
        }
      })
    }
    f.sign(38, 2.91, 2.978, 0.17, 0.937, 0.276)
    f.box(2.91, 1.66, 0.25, 0.37, 0.81, 0.118, aluminium)
    f.box(2.91, 1.997, 0.25, 0.391, 0.13, 0.137, green)
  }
  bus(g, world, 291.62, 815.87, -0.021, 37)
  const station = world.city.buildings.find((b) => b.id === 373345463)
  if (station) {
    const first = g.positions.length
    world.obstacle({ ...station, height: 5.1 })
    g.polygon(station, 4.5, 0x6b7880, types.mirror, 0)
    g.polygon(station, 5.16, aluminium, types.panel, 4.46, 0xbdbdb7)
    g.box(319.8, 5.87, 927.61, 5.53, 1.52, 5.33, steel, -0.075, types.panel)
    g.box(319.8, 6.68, 927.61, 5.727, 0.195, 5.516, silver, -0.075)
    const f = facade(g, 314.41, 925.7, side - 0.025)
    f.sign(38, 0, 3.833, -0.349, 4.61, 0.986)
    f.box(0, 1.506, -0.143, 3.195, 3.012, 0.316, glazing, types.smoked)
    f.box(0, 3.106, -0.789, 4.65, 0.114, 1.756, aluminium)
    g.foundation(first, 319.8, 927.61)
  }
}

// Small queues by the front doors, away from the animated pedestrian paths.
function passengers(g: Batch) {
  const waiting = [
    [304.88, 665.44, 1.61, 0x4a687b],
    [304.64, 666.49, 2.05, 0xb33b3a],
    [285.18, 621.33, -1.57, 0xf1ece3],
    [285.07, 624.34, -1.91, 0x303032],
    [284.68, 678.08, -1.8, 0xbd8130],
    [285.39, 681.19, -2.3, 0x4f4553],
    [307.63, 616.23, 0.88, 0x684f46],
    [349.91, 730.69, 0.06, 0x334250],
    [362.55, 721.32, -2.86, 0x808281],
    [288.64, 810.32, 1.47, 0xbd8b96],
    [291.21, 614.1, Math.PI, 0x3f5444],
    [292.52, 615.78, -2.93, 0x455476],
  ]
  const v = g.positions
  for (const [i, [x, z, yaw, color]] of waiting.entries()) {
    const first = v.length,
      scale = 0.889 + (i % 4) * 0.036
    person(g, color, [0x744739, 0xc99268, 0xebbf93][i % 3], i % 2 ? 0x2e3c4b : 0x3f3b3d)
    const c = Math.cos(yaw) * scale,
      s = Math.sin(yaw) * scale
    for (let j = first; j < v.length; j += 3) {
      const u = v[j],
        t = v[j + 2]
      v[j] = x + u * c + t * s
      v[j + 1] = v[j + 1] * scale + 0.089
      v[j + 2] = z - u * s + t * c
    }
  }
}

export function terminal(g: Batch, world: World) {
  passengers(g)
  platforms(g)
  concourse(g, world)
  promenade(g, world)
  const poles: [string, number, number, number][] = [
    ['A', 350.9, 731.6, side],
    ['B', 361.9, 721.6, side],
    ['C', 303.7, 697.9, 0],
    ['D', 304.7, 664.3, 0],
    ['E', 305.6, 639.3, 0],
    ['F', 308, 613.4, 0],
    ['G', 284.7, 622.7, Math.PI],
    ['H', 284.3, 640.5, Math.PI],
    ['I', 285, 660.2, Math.PI],
    ['J', 285.3, 678.8, Math.PI],
    ['K', 284.8, 696.6, Math.PI],
    ['L', 266.9, 729, side],
    ['O', 235.9, 754.7, -side],
  ]
  for (const [letter, x, z, a] of poles) platformPole(g, x, z, letter, a)
  for (const [x, z] of [
    [325, 722],
    [339, 722.5],
    [353, 723.7],
    [331, 726],
    [345, 726.8],
    [365, 728],
  ])
    shelter(g, world, x, z, z < 725 ? -0.035 : Math.PI - 0.035)
  shelter(g, world, 262, 728, Math.PI - 0.035)
  shelter(g, world, 231, 756, -0.035)
  bus(g, world, 307.58, 670.46, -0.01, 34)
  bus(g, world, 281.81, 616.87, Math.PI + 0.114, 35)
  bus(g, world, 281.07, 672.77, Math.PI + 0.074, 36)
  goTerminal(g, world)
}
