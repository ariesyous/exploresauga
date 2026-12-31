import { Batch, cos, sin, tau, tint, types, type V } from './geometry.ts'
import type { Point, World } from './world.ts'

// Arsenal Lands, former Long Branch Small Arms factory site. The tank
// follows OSM way 1326086201. HRDEM places its roof 33.9 m above the field.
export function arsenal(g: Batch, world: World) {
  const x = 4822.7,
    z = -6029,
    start = g.positions.length
  const steel = 0x353536,
    rust = 0x80412e,
    dark = 0x392e2e
  const point = (a: number, y: number, r: number): V => [x + r * cos(a), y, z + r * sin(a)]
  const shaft = (y: number, height: number, r: number, c: number, top = r) =>
    g.cylinder(x, y, z, r, height, c, 28, top)
  const bar = (a: V, b: V, r: number, c = steel) => g.rod(a, b, r, c, 5, r, false)

  // Four raked legs with tie plates and two levels of diagonal tension rods.
  const leg = (i: number, y: number) => point((i * tau) / 4 + 0.25, y, 5.5 - y * 0.087)
  for (let i = 0; i < 4; i++) {
    const [u, , v] = leg(i, 0)
    g.box(u, 0.03, v, 1.18, 1.18, 1.18, 0x8b8279, 0.53, types.concrete)
    g.box(u, 0.69, v, 0.95, 0.14, 0.95, dark, 0.53)
    bar(leg(i, 0.6), leg(i, 24), 0.21)
    world.block(u, v, 1.03, 1.03, 6.4)
    for (const minHeight of [6.4, 14.6]) {
      const [a, , b] = leg(i, minHeight + 4.1)
      world.obstacle({
        p: [
          [a - 0.53, b - 0.4],
          [a + 0.53, b - 0.4],
          [a + 0.53, b + 0.4],
          [a - 0.53, b + 0.4],
        ],
        minHeight,
        height: minHeight + 8.2,
      })
    }
    for (const y of [0.8, 11.7, 22.6]) {
      const [a, , b] = leg(i, y)
      g.box(a, y, b, 0.54, 0.67, 0.54, dark, 0.53)
      if (y > 1) bar(leg(i, y), leg(i + 1, y), 0.11)
      if (y < 22) {
        bar(leg(i, y), leg(i + 1, y + 10.9), 0.055)
        bar(leg(i + 1, y), leg(i, y + 10.9), 0.055)
      }
    }
  }
  shaft(-0.35, 21.6, 0.49, 0x51433b)
  world.block(x, z, 1, 1, 21)
  for (const y of [0.63, 7, 14, 20.9]) shaft(y, 0.17, 0.57, dark)

  // Riveted courses, the bowl beneath them and the rolled rim of the roof.
  shaft(20.9, 0.65, 0.69, dark, 2.65)
  shaft(21.54, 0.91, 2.65, 0x49332e, 3.64)
  shaft(22.44, 1.1, 3.64, 0x553931, 3.95)
  for (let i = 0; i < 4; i++) {
    const y = 23.52 + i * 1.92
    shaft(y, 1.94, 3.95, tint(0x613c33, 0.9 + (i % 3) * 0.1))
    shaft(y, 0.086, 4, dark)
  }
  shaft(31.12, 0.19, 4.21, dark)
  shaft(31.31, 2.39, 4.21, rust, 0.26)
  shaft(33.67, 0.24, 0.32, dark)

  // A narrow catwalk sits below the faded, blue and white painted band.
  shaft(24.02, 0.13, 4.47, steel)
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      b = ((i + 1) * tau) / 14
    bar(point(a, 31.32, 4.21), point(a, 33.7, 0.25), 0.032, 0x562d28)
    bar(point(a, 23.5, 3.93), point(a, 24.1, 4.41), 0.046)
    bar(point(a, 24.1, 4.41), point(a, 25.07, 4.41), 0.032)
    bar(point(a, 25.07, 4.41), point(b, 25.07, 4.41), 0.032)
    const y = 25.56 + 0.23 * sin(11 * a)
    for (const side of [-1, 1]) {
      const h = y + side * 0.73,
        t = a + side * 0.12
      g.quad(
        point(t - 0.04, h, 4.04),
        point(t + 0.04, h, 4.04),
        point(a + 0.04, y, 4.04),
        point(a - 0.04, y, 4.04),
        i % 3 ? 0x599aaa : 0xd3cfbf,
      )
    }
  }
  const rim = Array.from({ length: 16 }, (_, i): Point => {
    const [a, , b] = point((i * tau) / 16, 0, 4.3)
    return [a, b]
  })
  world.obstacle({ p: rim, minHeight: 20.9, height: 33.91 })
  g.foundation(start, x, z)
}
