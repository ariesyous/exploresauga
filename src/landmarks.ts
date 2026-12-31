import { facade } from './architecture.ts'
import { Batch, cos, sin, tau, types, yrot, type V } from './geometry.ts'
import { ink, tree } from './props.ts'
import { random, type World } from './world.ts'

export { square, arts } from './civic.ts'

function hip(g: Batch, x: number, y: number, z: number, w: number, h: number, d: number, c: number) {
  const v: V = [x, y + h, z]
  const ring: V[] = [
    [x - w / 2, y, z - d / 2],
    [x + w / 2, y, z - d / 2],
    [x + w / 2, y, z + d / 2],
    [x - w / 2, y, z + d / 2],
  ]
  ring.forEach((p, i) => g.tri(p, ring[(i + 1) % 4], v, c))
}

function twist(south: boolean, f: number) {
  // South accelerates through the pinch and eases off at the top.
  // The shorter north tower has a nearly constant twist.
  return south ? -1.07 + 1.12 * f + 2.52 / (1 + Math.exp((0.52 - f) * 9)) : -0.11 + 2.98 * f
}

// From Dundas Street the two towers are only a few pixels apart. Use their
// actual changing elliptical sections, without the cost of every balcony.
export function distantTowers(g: Batch) {
  const steps = 28,
    sides = 28
  for (const [x, z, h] of [
    [948, 24, 175.6],
    [954, 94, 157.9],
  ]) {
    const south = x === 948
    const first = g.positions.length
    // Keep both the crown and the pinch at their near-model levels. The
    // elliptical footprint turns until the roof, then the crown rises plumb.
    const p = (level: number, j: number): V => {
      const progress = Math.min(1, level / steps)
      const t = (j * tau) / sides,
        scale = level > steps ? 0.935 : 0.978
      const [u, , v] = yrot(
        (south ? 21.3 : 20.6) * cos(t) * scale,
        0,
        (south ? 13.45 : 14.3) * sin(t) * scale,
        twist(south, progress),
      )
      return [x + u, level > steps ? h - 0.08 : progress * (h - 6.5), z + v]
    }
    for (let i = 0; i <= steps; i++)
      for (let j = 0; j < sides; j++) {
        g.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), 0x425563, types.distantAbsolute)
        if (i === steps)
          g.tri(p(steps + 1, j), p(steps + 1, j + 1), [x, h - 0.08, z], 0x738896, types.distantAbsolute)
      }
    g.foundation(first, x, z)
  }
}

export function towers(g: Batch, x: number, z: number, h: number, levels: number) {
  const south = levels === 56
  const dy = (h - 6.5) / levels
  const sides = 56
  for (let i = 0; i <= levels; i++) {
    const f = i / levels
    const a = twist(south, f)
    const p = (j: number, scale: number, y: number): V => {
      const theta = (tau * j) / sides
      const [u, , v] = yrot(
        (south ? 21.3 : 20.6) * cos(theta) * scale,
        0,
        (south ? 13.45 : 14.3) * sin(theta) * scale,
        a,
      )
      return [x + u, dy * i + y, z + v]
    }
    for (let j = 0; j < sides; j++) {
      const band = (scale: number, y: number, top: number, c: number, k = 0, w = 1, h = 1) =>
        g.quad(p(j, scale, y), p(j + 1, scale, y), p(j + 1, scale, top), p(j, scale, top), c, k, w, h)
      if (i === levels) {
        band(0.957, 0, 6.5, 0xd0dee4, types.crown, 1, 3)
        band(0.96, 6.43, 6.64, 0xbfc9c8)
        g.tri(p(j, 0.96, 6.6), p(j + 1, 0.96, 6.6), [x, h, z], 0x65747c)
      } else {
        band(0.883, 0.2, dy + 0.24, 0x6092ac, types.balcony, 1, 1)
        band(0.992, 0.28, 1.35, 0x618798, types.railing, 1, 1)
        band(0.997, 1.35, 1.435, 0xb9c2c3)
      }
      band(1, -0.04, 0.335, 0xfaf8ef)
      g.quad(p(j, 1, -0.04), p(j + 1, 1, -0.04), p(j + 1, 0.78, -0.04), p(j, 0.78, -0.04), 0x797d7f)
    }
  }
}
export { mall } from './mall.ts'
export function kariya(g: Batch, world: World) {
  const r = random(532)
  // Pond edges and garden planting follow the shoreline in the snapshot.
  for (const area of world.city.surfaces) {
    if (![47161380, 47161381, 1532583271].includes(area.id)) continue
    area.p.forEach(([x, z], i) => {
      const [a, b] = area.p[(i + 1) % area.p.length]
      const n = Math.ceil(Math.hypot(a - x, b - z) / 1.32)
      for (let j = 0; j < n; j++) {
        const u = x + ((a - x) * j) / n,
          v = z + ((b - z) * j) / n
        g.ball(
          u,
          0.06,
          v,
          0.42 + r() * 0.53,
          0.24 + r() * 0.31,
          0.49 + r() * 0.42,
          [0x85867e, 0x787879, 0xa19583][i % 3],
          6,
          4,
        )
        if (r() < 0.3) g.ball(u, 0.42, v, 0.88, 0.34 + r() * 0.35, 0.65, 0x519b59, 7, 4)
      }
    })
  }
  for (let i = 0; i < 34; i++) {
    const x = 470 + r() * 12,
      z = -220 - r() * 8
    g.cylinder(x, 0.037, z, 0.22 + r() * 0.21, 0.022, 0x428957, 9)
    if (i % 3 === 0) g.ball(x, 0.12, z, 0.135, 0.126, 0.135, 0xffacc1)
  }
  for (const x of [471, 481]) {
    g.cylinder(x, 0, -215, 0.2, 1.17, 0x757474)
    g.box(x, 1.25, -215, 0.68, 0.55, 0.68, 0xffda93)
    hip(g, x, 1.51, -215, 1.12, 0.54, 1.12, 0x656864)
    g.ball(x, 2.05, -215, 0.15, 0.18, 0.15, ink)
  }
  for (let i = 0; i < 60; i++) {
    const x = 446 + ((13 * i) % 78),
      z = -204 - ((37 * i) % 112)
    if (
      !world.blocked(x, z) &&
      (x < 463 || x > 487 || z < -229 || z > -214) &&
      Math.hypot(x - 483, z + 209) > 9
    ) {
      tree(g, x, z, 5 + (i % 4) * 0.88, i + 60, i % 4 !== 1)
      world.block(x, z, 0.43, 0.43, 3)
      for (let j = 0; j < 3; j++)
        g.ball(x + r() * 2 - 1, 0.38, z + r() * 2 - 1, 1, 0.56, 0.85, 0x62af51, 7, 4)
    }
  }
  // Pond pavilion (OSM 47161364), flanking decks and the wood perimeter.
  // The deck is a pedestrian surface on top of the water polygon.
  const deck = world.city.surfaces.find((s) => s.id === 1532583260)!
  g.polygon(deck, 0.16, 0x98785b, types.plaster, 0)
  for (let i = 0; i < 29; i++) g.ground(475.4, -216.4 - 0.31 * i, 21, 0.018, 0.173, 0x544539, 0, 0.035)
  for (const x of [471.55, 480.35]) {
    for (const s of [-1, 1]) {
      for (const z of [-223.2, -217.4]) {
        g.cylinder(x + s * 3.48, 0.14, z, 0.175, 3.05, 0x54392d, 9)
        world.block(x + s * 3.48, z, 0.37, 0.37, 3.25)
        g.rod([x + s * 3.48, 2.15, z], [x + s * 2.57, 3.11, z], 0.125, 0x6a4930, 5)
        g.box(x, 3.13, z, 8.4, 0.23, 0.34, 0x54392d)
      }
      for (let j = 0; j < 7; j++) {
        const roof = (i: number, z: number): V => [
          x + (s * 4.51 * i) / 7,
          5.42 - 2.08 * (1 - (1 - i / 7) ** 1.47),
          z,
        ]
        g.quad(
          roof(j, -225.1),
          roof(j + 1, -225.1),
          roof(j + 1, -215.6),
          roof(j, -215.6),
          0x484a47,
          types.plaster,
          1,
          9.5,
        )
        for (const z of [-225.1, -215.6]) g.rod(roof(j, z), roof(j + 1, z), 0.13, 0x80634b, 6)
      }
    }
    g.box(x, 5.46, -220.3, 0.35, 0.29, 10, 0x555952)
    g.box(x, 0.44, -225.39, 7.9, 0.13, 0.52, 0xa4a398)
    g.box(x, 0.92, -225.39, 7.9, 0.14, 0.22, 0xb3afa6)
    for (let i = -3; i <= 3; i++) g.box(x + i * 1.26, 0.58, -225.39, 0.135, 0.9, 0.145, 0x93918d)
    world.block(x, -225.39, 7.9, 0.52, 1)
  }
  for (const [x, z, a, length] of [
    [439.6, -222.3, 0, 24.5],
    [486.4, -223.6, 0.065, 19],
    [505.45, -224.9, 1.635, 35],
    [503.1, -264, 1.635, 62],
  ]) {
    const f = facade(g, x, z, a)
    f.box(length / 2, 1.07, 0, length, 2.14, 0.18, 0x785537, types.plaster)
    f.box(length / 2, 2.23, 0, length, 0.23, 0.69, 0x424343)
    for (const y of [0.31, 1.02, 1.91]) f.box(length / 2, y, 0, length, 0.13, 0.25, 0x574134)
    for (let i = 0; i < length; i += 2.1) {
      f.box(i, 1.1, 0, 0.19, 2.2, 0.36, 0x513c2a)
      const [u, , v] = f.p(i + 1, 0, 0)
      world.block(u, v, a > 1 ? 0.34 : 2.1, a > 1 ? 2.1 : 0.34, 2.3)
    }
  }
  for (const [x, z] of [
    [464.35, -219],
    [486.3, -220],
    [503.2, -262.25],
  ]) {
    for (const s of [-1, 1]) {
      g.box(x, 1.61, z + 1.61 * s, 0.27, 3.22, 0.27, 0x584333)
      world.block(x, z + 1.61 * s, 0.29, 0.29, 3.37)
    }
    g.box(x, 3.25, z, 1.45, 0.33, 4.36, 0x454440)
  }
  for (const [x, z] of [
    [461, -229],
    [457, -236],
    [488, -229],
    [492, -235],
    [489, -210],
    [467, -207],
    [464, -208],
    [487, -215],
    [482, -198],
    [476, -204],
  ]) {
    tree(g, x, z, 7 + (x % 5), x)
    world.block(x, z, 0.39, 0.39, 3)
  }
  for (let i = 0; i < 125; i++) {
    const x = 468 + 13 * r(),
      z = -228 - 2 * r()
    if (Math.abs(x - 475) < 3) continue
    g.rod([x, 0, z], [x + 0.47 * r(), 0.45 + r(), z], 0.047, 0x637636, 4, 0.01)
  }
}
