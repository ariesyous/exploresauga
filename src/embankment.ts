import { type Batch, type V, types, sin, cos, tint } from './geometry.ts'
import { facade } from './architecture.ts'
import { bankRise, wallX, wallStart, wallEnd } from './terrain.ts'
import { type World, type Point, random } from './world.ts'

// The trees framing the 55 City Centre sign are open-trunked pines. The crowns
// spread over the retaining bank, with daylight between the individual tiers.
function pine(g: Batch, world: World, x: number, z: number, h: number, seed: number) {
  const r = random(seed),
    first = g.positions.length
  const bark = 0x514139
  const b = bankRise(x, z)
  const trunk: V = [x + (r() - 0.5) * 0.95, h + b - 0.45, z + (r() - 0.5) * 1.24]
  g.rod([x, b - 0.29, z], trunk, 0.205, bark, 7, 0.052)
  const color = tint(0x34502a, 0.8 + r() * 0.36)
  for (let i = 0; i < 22; i++) {
    const t = i / 22,
      top = 0.23 + 0.72 * t,
      a = i * 2.4 + seed
    const l = h * (0.32 + 0.16 * r()) * (1 - 0.64 * t * t)
    const root: V = [x + top * (trunk[0] - x), b + top * h, z + top * (trunk[2] - z)]
    const p = (f: number, u: number, y: number): V => [
      root[0] + cos(a) * l * f + sin(a) * u,
      root[1] + y,
      root[2] + sin(a) * l * f - cos(a) * u,
    ]
    const dh = 0.38 + r() * 0.84
    g.rod(root, p(0.93, 0, dh * 0.81), 0.062, bark, 4, 0.018, false)
    const w = l * 0.57 + 0.45,
      c = tint(color, 0.9 + 0.33 * t + 0.12 * r())
    g.quad(
      p(0.17, -w * 0.47, 0),
      p(1.27, -w * 0.65, dh - 0.53),
      p(1.19, w * 0.73, dh + 0.45),
      p(0.13, w * 0.51, 0.4),
      c,
      types.foliage,
    )
    g.quad(
      p(0.73, -w, dh - 0.84),
      p(0.91, w, dh - 0.74),
      p(0.84, w, dh + 1.23),
      p(0.83, -w, dh + 1.12),
      c,
      types.foliage,
    )
    g.quad(p(0.09, 0, -0.54), p(1.26, 0, dh - 0.92), p(1.34, 0, dh + 1.16), p(0.2, 0, 1.44), c, types.foliage)
  }
  g.foundation(first, x, z)
  world.block(x, z, 0.47, 0.47, h)
}

// The sidewalk follows the mapped footway, then bends to the Absolute Avenue
// crosswalk. The parking aisle is well above it. A low block wall holds the
// toe of the slope while the original NRCan samples define the upper grade.
export function embankment(g: Batch, world: World) {
  const r = random(55)
  const face = (z: number, depth: number, y: number): V => [wallX(z) - depth, y, z]
  const stone = (z: number, end: number, depth: number, y: number, h: number, c: number) => {
    const p = (a: number, b: number) => face(a, depth, b)
    g.quad(p(z, y), p(end, y), p(end, y + h), p(z, y + h), c, types.plaster, end - z, h)
    g.quad(
      p(z, y + h),
      p(end, y + h),
      face(end, depth + 0.026, y + h + 0.014),
      face(z, depth + 0.026, y + h + 0.014),
      tint(c, 1.18),
    )
    for (const a of [z, end])
      g.quad(p(a, y), p(a, y + h), face(a, depth + 0.03, y + h), face(a, depth + 0.03, y), tint(c, 0.73))
  }
  for (let z = wallStart; z < wallEnd; z += 2) {
    const end = z + 2
    // Recess the mortar. Stagger the blocks and offset each successive course.
    g.quad(
      face(z, 0.056, -0.09),
      face(end, 0.056, -0.09),
      face(end, 0.056, 0.584),
      face(z, 0.056, 0.584),
      0x504f49,
    )
    for (const a of [z, end])
      g.quad(face(a, 0.055, -0.09), face(a, 0.055, 0.61), face(a, 0.45, 0.61), face(a, 0.45, -0.09), 0x858177)
    for (let k = 0; k < 4; k++) {
      const offset = k % 2 ? 0.5 : 0
      for (let v = z - offset; v < end; v += 1) {
        const lo = Math.max(v, z),
          hi = Math.min(v + 1, end)
        stone(lo + 0.006, hi - 0.006, k * 0.008, -0.056 + 0.16 * k, 0.144, tint(0xaaa393, 0.81 + 0.23 * r()))
      }
    }
    for (const a of [z, z + 1]) {
      stone(a + 0.005, a + 0.995, -0.047, 0.585, 0.089, 0xbfb9aa)
      g.quad(
        face(a, -0.022, 0.688),
        face(a + 1, -0.022, 0.688),
        face(a + 1, 0.465, 0.688),
        face(a, 0.465, 0.688),
        0xcec7b6,
        types.plaster,
      )
    }
    world.obstacle({
      height: 0.7,
      p: [
        [wallX(z), z],
        [wallX(end), end],
        [wallX(end) - 0.45, end],
        [wallX(z) - 0.45, z],
      ],
    })
  }
  // Turn the lawn around the south corner into the strip above Burnhamthorpe.
  // The inner edge follows the curb at the top of the service aisle.
  const border: Point[] = [
    [828.8, 8.75],
    [843.64, 23.65],
    [848.1, 48],
    [851.8, 79.2],
    [854.5, 102.8],
    [857.8, 132.22],
    [859.78, 150.1],
    [861.78, 175.9],
  ]
  const edge: Point[] = [
    [851.3, -11.6],
    [861.7, 8.8],
    [wallX(48), 48],
    [wallX(79.2), 79.2],
    [wallX(103), 103],
    [872.28, 132.3],
    [869, 150.7],
    [870, 175.9],
  ]
  g.polygon({ p: [...border, ...edge.reverse()] }, 0.003, 0x88a341, types.lawn)
  g.path(border, 0.32, 0.112, 0xb0ab9e, types.concrete)
  for (let j = 1; j < border.length; j++) {
    const [x, z] = border[j - 1],
      [u, v] = border[j]
    g.quad(
      [x - 0.154, -0.07, z],
      [u - 0.154, -0.07, v],
      [u - 0.154, 0.112, v],
      [x - 0.154, 0.112, z],
      0x88847c,
    )
  }
  // Model the small discontinuity below the grid resolution explicitly.
  // These samples also determine foot and axle heights on the upper side.
  const turf = (z: number, d: number): V => face(z, d, 0.015 + bankRise(wallX(z) - d, z))
  for (let z = wallStart; z < wallEnd; z++) {
    for (let i = 0; i < 10; i++) {
      const d = 0.25 + i * 0.75
      g.quad(turf(z, d), turf(z + 1, d), turf(z + 1, d + 0.75), turf(z, d + 0.75), 0x70934e, types.lawn)
    }
    if (z === wallStart || z === wallEnd - 1) {
      const a = z === wallStart ? z : z + 1
      for (let d = 0.25; d < 7; d += 0.75)
        g.quad(face(a, d, 0), face(a, d + 0.75, 0), turf(a, d + 0.75), turf(a, d), 0x77745f, types.plaster)
    }
  }
  // Mapped pine locations and infill along the same measured canopy line.
  const pines = world.city.trees.filter(([x, z]) => x > 830 && x < 870 && z > -4 && z < 135)
  pines.push([859, 67], [859.8, 77.8], [861.3, 96.7], [854.2, 27.5], [865, 137.7], [866.2, 144.5])
  pines.forEach(([x, z], i) => pine(g, world, x, z, 6.9 + r() * 2.65, i + 3))
  const first = g.positions.length
  const f = facade(g, 859.75, 107.9, -Math.PI / 2 + 0.1)
  f.box(0, 0.7, 0, 3.8, 1.47, 0.48, 0x353836)
  f.box(-1.18, 0.94, -0.255, 1.02, 0.9, 0.045, 0xe2e2dc)
  f.box(0.62, 1.17, -0.255, 2.42, 0.43, 0.045, 0xd1d0ca)
  f.box(0.62, 0.69, -0.255, 2.42, 0.32, 0.045, 0x351c23)
  f.sign(85, 0, 0.241, -0.29, 3.56, 0.35)
  g.foundation(first, 859.75, 107.9)
  world.block(859.75, 107.9, 0.71, 3.84, 1.46)
}
