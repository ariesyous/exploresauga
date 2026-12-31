// Port Credit, north of Lakeshore. Footprints, edges of platforms, stop
// positions and park facilities from OpenStreetMap. The 1 m NRCan DSM shows
// both platform canopies at 88½ m, the apron at 81½ and rail grade near 85.
import { facade, charcoal, chalk, silver } from './architecture.ts'
import { cos, sin, tau, types, type Batch, type V } from './geometry.ts'
import { pane, swing, warm, windowWall } from './mall-glass.ts'
import { bench, flag, lamp, tree } from './props.ts'
import { bus } from './terminal.ts'
import { random, type Point, type World } from './world.ts'

export const portGoBuildings = new Set([86113728])
export const portParkBuildings = new Set([32803939, 76346117, 76346127])
export const portLibraryBuildings = new Set([76167416, 177851684])
type Face = ReturnType<typeof facade>
type Site = { g: Batch; world: World; glass?: Batch }
const both = [-1, 1],
  pi = Math.PI,
  cross = pi / 2,
  az = -0.046
const ink = 0x20272d,
  concrete = 0xbdbbb3,
  ivory = 0xe4e5e1,
  teal = 0x748e8e,
  green = 0x08633e,
  graphite = 0x37383a,
  blue = 0x216ea0,
  yellow = 0xffc732

function level({ g, glass }: Site, x: number, z: number, draw: () => void) {
  const i = g.positions.length,
    j = glass?.positions.length ?? 0
  draw()
  g.foundation(i, x, z)
  glass?.foundation(j, x, z)
}
function rotated(g: Batch, f: Face, u: number, v: number, yaw: number) {
  const [x, , z] = f.p(u, 0, v)
  return facade(g, x, z, yaw)
}
function block(
  { world }: Site,
  f: Face,
  u: number,
  v: number,
  w: number,
  d: number,
  height: number,
  minHeight = 0,
) {
  const p: Point[] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => {
    const [x, , z] = f.p(u + (a * w) / 2, 0, v + (b * d) / 2)
    return [x, z]
  })
  world.obstacle({ p, height, minHeight })
}
function sampleLine(points: Point[], x: number) {
  const j = points.findIndex(([a]) => a >= x)
  if (j === 0) return points[0][1]
  if (j < 0) return points[points.length - 1][1]
  const [a, u] = points[j - 1],
    [b, v] = points[j]
  return u + ((x - a) * (v - u)) / (b - a)
}

const north: Point[] = [
  [0, -5708.9],
  [20, -5707.7],
  [61, -5704.9],
  [99, -5702],
  [133, -5699.4],
  [201, -5695.2],
  [236, -5693.6],
  [266, -5692.7],
  [296, -5692.1],
  [339, -5691.8],
  [385, -5691.7],
  [408, -5691.6],
  [494.5, -5688.9],
]
const middle: Point[] = [
  [0, -5715.8],
  [139, -5709.6],
  [216, -5706],
  [291, -5702.3],
  [350, -5699.8],
  [404, -5697.1],
  [494.5, -5693.1],
]
const south: Point[] = [
  [0, -5720],
  [126, -5714.2],
  [176, -5712],
  [281, -5707.1],
  [312, -5705.8],
  [439, -5699.9],
  [494.5, -5697.1],
]
const outer: Point[] = [
  [126, -5720.4],
  [158, -5718.1],
  [174, -5720.1],
  [256, -5715.7],
  [302, -5713.5],
  [303, -5712.3],
  [336, -5710.8],
  [337, -5711.9],
  [382, -5709.7],
  [440, -5705.4],
]

// The northern track diverges gently around the island platform. Retain its
// varying separation from the middle line and keep the yellow edges parallel.
function railway({ g }: Site) {
  for (const track of [south, middle, north]) {
    const z = (x: number) => sampleLine(track, x)
    for (let x = 0; x < 494.5; x += 4) {
      const t = Math.min(x + 4, 494.5)
      function ribbon(a: number, y: number, b: number, h: number, c: number, k = 0) {
        g.quad([x, y, z(x) + a], [t, y, z(t) + a], [t, h, z(t) + b], [x, h, z(x) + b], c, k)
      }
      ribbon(-1.37, 0.224, 1.37, 0.224, 0x746f68, types.road)
      for (const side of both) {
        const r = side * 0.7175
        ribbon(side * 1.37, 0.224, side * 1.91, 0.046, 0x59574e)
        ribbon(r - 0.092, 0.251, r + 0.092, 0.251, 0x544031)
        ribbon(r - 0.048, 0.247, r - 0.048, 0.298, 0x80583d)
        ribbon(r - 0.048, 0.298, r + 0.048, 0.298, 0xc5c1b9)
      }
    }
    for (let x = 0.2; x < 494.5; x += 0.686) g.ground(x, z(x), 0.243, 2.79, 0.238, 0x4b4239, types.plain, az)
  }
  for (let x = 123; x < 440; x += 4)
    g.ground(
      x + 2,
      (sampleLine(middle, x + 2) + sampleLine(south, x + 2)) / 2,
      4.22,
      1.9,
      0.127,
      0x635e55,
      types.road,
      az,
    )
  for (const island of [true, false]) {
    const lo = (x: number) => (island ? sampleLine(middle, x) + 1.68 : sampleLine(outer, x))
    const hi = (x: number) => sampleLine(island ? north : south, x) - (island ? 1.75 : 1.47)
    const limit = island ? 350 : 440
    for (let x = island ? 19.7 : 126; x < limit; x += 4) {
      const t = Math.min(limit, x + 4)
      g.quad([x, 0.44, lo(x)], [t, 0.44, lo(t)], [t, 0.44, hi(t)], [x, 0.44, hi(x)], 0xc2b9a8, types.concrete)
      for (const s of both) {
        const edge = s === 1 ? hi : lo
        const line = (a: number, y: number, b: number, h: number, c: number, k = 0) =>
          g.quad(
            [x, y, edge(x) - s * a],
            [t, y, edge(t) - s * a],
            [t, h, edge(t) - s * b],
            [x, h, edge(x) - s * b],
            c,
            k,
          )
        line(0, 0.05, 0, 0.44, 0xa4a29b, types.concrete)
        if (island || s === 1) {
          line(0, 0.446, 0.69, 0.446, 0x56524c)
          line(0.015, 0.455, 0.52, 0.455, yellow, types.paving)
        }
      }
    }
  }
  // Chain link separator between 2 and 3. No opaque strip through the glazing.
  for (let x = 124; x < 440; x += 4) {
    const z = (a: number) => (sampleLine(middle, a) + sampleLine(south, a)) / 2
    g.quad(
      [x, 0.14, z(x)],
      [x + 4, 0.14, z(x + 4)],
      [x + 4, 1.52, z(x + 4)],
      [x, 1.52, z(x)],
      0x626566,
      types.fence,
      4,
      1.38,
    )
    g.box(x, 0.83, z(x), 0.071, 1.47, 0.071, 0x777b7b)
    g.box(x + 2, 1.54, z(x + 2), 4.02, 0.06, 0.055, 0x74736e, az)
  }
}

// Commons 192435447, 126582786, 126582842 and 126334362. The two silver
// lift heads stand above shallow ribbed butterfly canopies, east of the stairs.
function canopy(site: Site, x: number, z: number, length: number, yaw: number, lift: boolean) {
  const { g, glass } = site,
    f = facade(g, x, z, yaw),
    { p, box } = f
  const mid = -length / 2
  const roof = 3.78
  block(site, f, mid, 0, length, 4.32, roof + 0.2, roof - 0.46)
  for (const s of both) {
    const q = (u: number, v: number, d: number) => p(u, roof + v * 0.112 + d, v * s)
    for (const y of [0, -0.32])
      g.quad(
        q(-length, 0, y),
        q(0, 0, y),
        q(0, 2.19, y),
        q(-length, 2.19, y),
        y === 0 ? concrete : 0xb9b7a9,
        types.panel,
      )
    box(mid, roof + 0.08, s * 2.19, length, 0.37, 0.083, silver)
    for (let i = 0; i < 5; i++) box(mid, roof - 0.083 + 0.081 * i, s * 2.24, length, 0.029, 0.037, ivory)
    for (const u of [-length, 0]) g.quad(q(u, 0, -0.32), q(u, 2.2, -0.32), q(u, 2.2, 0), q(u, 0, 0), silver)
  }
  const n = Math.round(length / 7.63)
  for (let i = 0; i <= n; i++) {
    const u = -length * (i / n)
    if (i === n || i >= (lift ? 4 : 2)) {
      const [a, , b] = p(u, 0, 0)
      g.cylinder(a, 0.41, b, 0.218, 3.21, 0xb4bdbe, 9)
      g.cylinder(a, 0.42, b, 0.342, 0.47, 0x999487, 8)
    }
    if (i < n) box(u - length / n / 2, 3.51, 0.84, 2.26, 0.072, 0.24, warm, types.glow)
  }
  for (const u of [-length + 6, mid, ...(lift ? [-17] : [])]) {
    if (u + 6 > 0) continue
    for (const s of both) {
      windowWall(g, glass, f, u, 0.66, 3.5, s * 1.14, 11, 6, 0x798785, 0x829d98)
      box(u, 0.562, s * 1.14, 11, 0.246, 0.18, concrete)
      box(u, 1.11, s * 0.54, 4.19, 0.113, 0.56, silver)
      for (const a of both) box(u + a * 1.7, 0.78, s * 0.54, 0.092, 0.67, 0.34, ink)
    }
    box(u, 2, -0.02, 0.31, 3.24, 0.31, ivory)
  }
  if (!lift) return
  const u = -0.1
  for (const s of both) {
    windowWall(g, glass, f, u, 0.53, 2.99, 1.35 * s, 3.3, 3, 0x496567, 0x859f98)
    windowWall(
      g,
      glass,
      rotated(g, f, u + 1.65 * s, 0, yaw + cross),
      0,
      0.53,
      2.99,
      0,
      2.7,
      2,
      0x455753,
      0x91afa7,
    )
    box(u, 4.64, s * 1.398, 3.46, 3.33, 0.11, 0xd4d7d7, types.panel)
    for (const h of [3.13, 4.5, 6.2]) box(u, h, 1.47 * s, 3.52, 0.036, 0.06, 0x939899)
    box(u, 4.56, 1.47 * s, 0.045, 3.38, 0.047, silver)
    box(u + 1.72 * s, 4.64, 0, 0.103, 3.33, 2.87, 0xd9ddde, types.panel)
    box(u + 1.785 * s, 4.55, 0, 0.035, 0.041, 2.81, 0x848d91)
    box(u + 1.786 * s, 4.6, 0, 0.041, 3.23, 0.04, 0x8d9293)
  }
  box(u, 0.47, 0, 3.61, 0.24, 2.93, ink)
  box(u, 1.82, 0, 2, 2.77, 1.9, 0x4b6767, types.mirror)
  box(u + 1.61, 1.78, 0, 0.143, 2.51, 0.32, ivory)
  box(u, 6.33, 0, 3.62, 0.107, 3.03, silver)
  box(u - 2.62, 4.31, 0, 1.47, 1.21, 1.86, silver)
  for (const s of both)
    for (let j = 0; j < 7; j++) box(u - 2.62, 4.08 + j * 0.105, s * 0.941, 1.26, 0.054, 0.068, graphite)
  block(site, f, u, 0, 3.52, 2.94, 6.44)
  for (const s of both) {
    box(3.5, 0.94, 0.24 * s, 2.46, 0.13, 0.43, 0xababaa)
    box(3.5, 1.18, 0, 2.47, 0.48, 0.119, silver)
    for (const a of both) box(3.5 + a * 0.87, 0.64, 0.23 * s, 0.115, 0.544, 0.12, ink)
  }
}

function platformLamps({ g }: Site) {
  for (const island of [true, false]) {
    const stations = island ? [28, 53, 78, 103, 128, 153, 312, 339] : [133, 153, 307, 328, 393, 417, 436]
    for (const x of stations) {
      const z = island
        ? (sampleLine(north, x) + sampleLine(middle, x)) / 2 + (x === 312 ? 1.39 : 0)
        : sampleLine(south, x) - 4.56
      g.cylinder(x, 0.43, z, 0.34, 0.167, concrete)
      g.box(x, 3.53, z, 0.122, 6.03, 0.121, ink)
      const f = facade(g, x, z, cross + az)
      for (const s of both) {
        f.box(0.636 * s, 6.38, 0, 1.205, 0.136, 0.138, ink)
        f.box(1.02 * s, 6.37, 0, 0.51, 0.236, 0.37, ink)
        f.box(1.02 * s, 6.231, 0, 0.48, 0.035, 0.322, warm, types.glow)
      }
      for (const a of [az - cross, az + cross]) {
        const panel = facade(g, x, z, a)
        if (island) for (const s of both) panel.sign(s > 0 ? 124 : 125, s * 0.466, 3.13, -0.091, 0.374, 0.441)
        else panel.sign(126, 0, 3.07, -0.105, 0.404, 0.443)
      }
      for (const a of [az, az + pi]) facade(g, x, z, a).sign(120, 0, 2.73, -0.124, 1.13, 0.213)
    }
  }
}

function badge(g: Batch, f: Face, size: number) {
  for (const a of both) {
    for (const [v, r, c] of [
      [-0.04, 0.507, ivory],
      [-0.112, 0.48, green],
    ])
      g.rod(f.p(a * 0.503 * size, 3.58, v), f.p(a * 0.503 * size, 3.58, v - 0.069), size * r, c, 24)
  }
  f.box(-0.247 * size, 3.58, -0.179, 0.454 * size, 0.95 * size, 0.046, green)
  f.box(-0.504 * size, 3.58, -0.217, 0.032 * size, size, 0.03, ivory)
  f.box(0.249 * size, 3.58, -0.217, 1.474 * size, 0.036 * size, 0.03, ivory)
}

// Split-height station at Queen St E. The high masonry ridge and lower
// glazed passenger hall face the street below the level of the tracks.
// Commons 122351098, 126334146 and 126547837.
function ticketHall(site: Site) {
  const { g, glass } = site,
    f = facade(g, 278, -5729.26, az),
    { box, p } = f
  const stone = 0xd2ccc2
  level(site, 276, -5731, () => {
    // The ticket hall's west utility wing steps forward of the platform.
    block(site, f, 0, 7.67, 24, 6.78, 6.07)
    block(site, f, -0.46, 2.47, 19.5, 4.83, 4.18)
    block(site, f, -13.42, 6.64, 5.8, 5.81, 5.85)
    box(-1.966, 2.02, 7.36, 28.72, 4.48, 6.4, stone, types.limestone)
    box(-15.37, 2.25, 7.1, 1.55, 4.79, 6.18, stone, types.limestone)
    box(-13.2, 2.54, 5.68, 5.8, 5.61, 4.238, stone, types.limestone)
    box(-13.2, 0.42, 3.541, 5.8, 0.81, 0.086, 0x999589, types.brick)
    box(-13.2, 3.55, 3.515, 2.84, 1.46, 0.081, 0x253b54)
    for (let i = 0; i < 5; i++)
      box(-13.71, 3.84 - i * 0.149, 3.456, 1.45 + sin(i) * 0.48, 0.044, 0.074, ivory)
    // Two pitches meet at different levels. The wedge faces close the
    // returns above the poster cabinets and the full-height side doors.
    const roof = (a: number, b: number, v: number, h: number, v2: number, h2: number) => {
      const q = (s: number, t: number, k: number) => p(s, (t ? h2 : h) + k, t ? v2 : v)
      for (const k of [0, -0.24])
        g.quad(q(a, 0, k), q(b, 0, k), q(b, 1, k), q(a, 1, k), k ? 0xcfc8b7 : graphite, types.roofing)
      for (const s of [a, b]) g.quad(q(s, 0, 0), q(s, 1, 0), q(s, 1, -0.27), q(s, 0, -0.27), ink)
      for (const t of [0, 1]) g.quad(q(a, t, 0), q(b, t, 0), q(b, t, -0.27), q(a, t, -0.27), ink)
    }
    roof(-16.24, 12.57, 3.38, 6.22, 10.73, 4.22)
    roof(-10.89, 10.56, -0.9, 3.43, 3.79, 5.22)
    box(-1.76, 5.573, 3.757, 28.4, 0.76, 0.23, 0x4c5961, types.mirror)
    for (let i = -15; i <= 12; i += 1.86) box(i, 5.57, 3.61, 0.07, 0.82, 0.062, stone)
    box(0.71, 4.54, 3.94, 23.25, 1.37, 0.33, stone, types.limestone)
    for (const [u, v, y] of [
      [-16.08, 3.59, 5.93],
      [12.27, 3.71, 5.91],
    ]) {
      g.tri(p(u, 4.05, v), p(u, y, v), p(u, 4.05, 10.44), stone, types.limestone)
      if (u > 0) box(11.34, 2.17, 4.11, 2, 0.68 + 3.91, 0.76, stone, types.limestone)
      badge(g, rotated(g, f, u, 6.13, az - Math.sign(u) * cross), 0.968)
    }
    box(0.4, 0.32, 1.994, 18.44, 0.22, 5, 0xcfc7bc)
    box(0, 0.134, 1.32, 19.15, 0.22, 4.83, concrete, types.concrete)
    box(0, 0.523, 0, 14.41, 0.6, 0.31, concrete, types.limestone)
    windowWall(g, glass, f, 0, 0.823, 3.036, 0, 14.364, 10, charcoal, 0x659da7)
    box(0, 2.77, 0, 14.4, 0.062, 0.17, ink)
    box(0.13, 1.72, 3.39, 17.61, 2.96, 0.45, 0x4b4a45)
    box(-0.1, 1.11, 2.71, 10.93, 1.06, 0.72, 0x937656)
    for (let u = -5.7; u < 7; u += 2.95) {
      box(u, 2.22, 3.03, 2.161, 0.756, 0.3, 0x243b4a)
      box(u, 2.94, 2.75, 1.78, 0.093, 0.26, warm, types.glow)
    }
    for (const s of both) {
      swing(g, glass, f, 8.309 * s, 0.03, 2, 1.097, 2.54)
      windowWall(g, glass, f, 8.33 * s, 2.761, 3.096, 0.03, 2.297, 2)
      const side = rotated(g, f, 9.42 * s, 1.97, az - s * cross)
      windowWall(g, glass, side, 0, 0.407, 3.24, 0, 3.96, 3)
      g.tri(p(9.42 * s, 3.19, 0), p(9.42 * s, 4.88, 3.79), p(9.42 * s, 3.19, 3.79), 0x566a71, types.mirror)
      box(9.45 * s, 1.64, -0.46, 0.151, 3.416, 0.151, silver)
    }
    box(-0.26, 3.18, -0.814, 20.72, 0.494, 0.2, ink)
    f.sign(119, -5.51, 3.18, -0.944, 4.17, 0.427)
    // Bell phones and poster cases mounted on the wall beside the doors.
    for (const u of [-11.6, -10.84]) {
      box(u, 1.407, 3.21, 0.681, 1.64, 0.53, 0xa2a2a1)
      box(u, 1.31, 2.92, 0.51, 1.2, 0.09, graphite)
      box(u, 1.961, 2.9, 0.46, 0.19, 0.1, blue)
    }
    for (const v of [4.73, 6.13]) {
      box(12.429, 1.57, v, 0.14, 1.728, 1.247, graphite)
      box(12.515, 1.57, v, 0.053, 1.592, 1.14, ivory)
      box(12.555, 1.81, v, 0.045, 0.481, 0.928, blue)
    }
  })
  // Retaining wall and passage at the Ann Street end.
  const edge = facade(g, 294.12, -5719.41, az)
  level(site, 295, -5714, () => {
    edge.box(0, 0.337, 2.3, 12.87, 0.356, 5.06, concrete, types.concrete)
    for (const h of [0.65, 1.58]) edge.box(0, h, -0.188, 12.69, 0.079, 0.076, ivory)
    for (let i = -6; i <= 6; i += 0.244) edge.box(i, 1.12, -0.18, 0.048, 0.97, 0.055, ivory)
  })
  edge.box(2.77, 1.07, 0, 6.22, 2.12, 0.428, stone, types.limestone)
  edge.box(-2.07, 1.18, 0.04, 2.82, 2.36, 0.342, 0x26383c)
  edge.box(-2.07, 2.37, 0.04, 3.17, 0.33, 0.71, graphite)
  edge.sign(120, -2.05, 2.37, -0.357, 1.97, 0.238)
  for (const u of [-3.64, -0.51]) edge.box(u, 1.12, -0.213, 0.23, 2.25, 0.23, silver)
  block(site, edge, 0.231, 2.11, 11.94, 4.51, 3.56)
}

// The covered cycle racks either side of the ticket hall have an oversized
// green bicycle on the arch. See Commons 126334235.
function cycleRack(site: Site, x: number, z: number) {
  const { g, glass } = site,
    f = facade(g, x, z, az),
    { p, box } = f
  level(site, x, z, () => {
    for (const a of [-3.55, 0, 3.55]) {
      for (const s of both) box(a, 1.16, s * 1.041, 0.087, 2.42, 0.094, silver)
      if (a) pane(glass, [p(a, 0.15, -1.01), p(a, 0.15, 1.01), p(a, 2.29, 1.01), p(a, 2.29, -1.01)])
    }
    const arch = (u: number, i: number) => p(u, 2.219 + 0.533 * sin((i * pi) / 8), -1.157 * cos((i * pi) / 8))
    for (let i = 0; i < 8; i++) {
      pane(glass, [arch(-3.64, i), arch(3.64, i), arch(3.64, i + 1), arch(-3.64, i + 1)], ivory)
      for (const a of [-3.6, -1.8, 0, 1.8, 3.6])
        g.rod(arch(a, i), arch(a, i + 1), 0.048, ivory, 4, 0.048, false)
    }
    for (const a of both) box(0, 2.23, a * 1.153, 7.33, 0.087, 0.127, ivory)
    const line = (a: number, b: number, c: number, d: number) =>
      g.rod(p(a, b, 0), p(c, d, 0), 0.025, green, 5, 0.025, false)
    for (const s of both) {
      for (let i = 0; i < 20; i++) {
        const wheel = (a: number) =>
          p(s * 0.611 + 0.447 * sin((a * pi) / 10), 3.4 + 0.447 * cos((a * pi) / 10), 0)
        g.rod(wheel(i), wheel(i + 1), 0.027, green, 5, 0.027, false)
      }
      line(0.61 * s, 3.4, 0.426 * s, 4.067)
      line(0.61 * s, 3.4, 0, 2.738)
    }
    line(-0.48, 3.919, 0.48, 3.919)
    line(-0.594, 4.056, -0.28, 4.056)
    line(0.266, 4.141, 0.598, 4.141)
    for (let j = -3; j <= 3; j++) {
      for (const a of both) box(j, 0.475, 0.35 * a, 0.056, 0.86, 0.056, graphite)
      box(j, 0.903, 0, 0.056, 0.056, 0.77, graphite)
    }
    block(site, f, 0, 0, 7.19, 2.21, 2.78)
  })
}

function busLoop(site: Site) {
  const { g, glass, world } = site
  // Queen Street and the saw-tooth MiWay loop form one paved surface.
  g.polygon(
    {
      p: [
        [155, -5747],
        [310, -5739.4],
        [310, -5721.3],
        [273, -5722.4],
        [249, -5720.2],
        [163, -5726.5],
      ],
    },
    0.032,
    0x757779,
    types.road,
  )
  g.polygon(
    {
      p: [
        [160, -5729.6],
        [185, -5726.1],
        [244, -5722.8],
        [254, -5725.6],
        [261, -5726.7],
        [269, -5729.8],
        [289, -5729.58],
        [302, -5731.1],
        [302, -5715.1],
        [255, -5718.5],
        [174, -5722.3],
      ],
    },
    0.073,
    0xcac7bb,
    types.concrete,
  )
  g.ground(298.49, -5730.42, 16.8, 5.66, 0.089, concrete, types.concrete, az)
  for (let i = 0; i < 9; i++)
    g.ground(281.8 - i * 0.031, -5736.86 + i * 0.673, 1.64, 0.362, 0.094, ivory, types.lines, az)
  for (const [x, z] of [
    [252, -5729.15],
    [289.19, -5733.13],
  ]) {
    g.cylinder(x, 0, z, 0.09, 6.05, ink, 8, 0.075)
    g.box(x, 6, z, 1.38, 0.114, 0.115, ink, az)
    for (const s of both) g.box(x + s * 0.645, 5.97, z, 0.44, 0.17, 0.333, ink, az)
  }
  const curb: Point[] = [
    [167.6, -5729.7],
    [182.7, -5730.4],
    [186.9, -5728],
    [200.7, -5729.3],
    [205.3, -5727],
    [219.1, -5728.5],
    [223.5, -5726.2],
    [237.2, -5727.3],
    [241.6, -5725.1],
    [260.3, -5728],
  ]
  g.polygon(
    { p: [...curb, [255.7, -5721.3], [184.8, -5723.6], [167.4, -5725.7]] },
    0.13,
    0xc6c6be,
    types.concrete,
    0.025,
  )
  g.path(curb, 0.144, 0.144, yellow, types.lines)
  g.polygon({ p: [...curb, [260, -5737.62], [161, -5742.7], [161, -5735]] }, 0.038, 0x727477, types.road)
  g.ground(282, -5734.2, 47, 7.98, 0.059, 0x828382, types.road, az)
  g.ground(278.16, -5729.77, 38.9, 3.78, 0.087, concrete, types.concrete, az)
  for (const [x, z] of [
    [170, -5727.8],
    [190.4, -5725.8],
    [211.4, -5726.1],
    [233.1, -5723.2],
    [250.7, -5725.4],
  ]) {
    const f = facade(g, x, z, az)
    f.box(0, 1.81, 0, 0.093, 3.67, 0.082, ink)
    f.sign(33, 0, 3.43, -0.083, 0.531, 0.277)
    f.box(0, 2.51, 0, 0.531, 1.34, 0.158, chalk)
    for (let i = 0; i < 6; i++)
      f.box(0, 2.731 - i * 0.107, -0.086, 0.39, 0.035, 0.03, i === 0 ? 0xe36314 : 0x6b797d)
    if (x < 235) {
      windowWall(g, glass, f, 2.35, 0.18, 2.65, 1.04, 4.57, 4)
      f.box(2.35, 2.71, 0.239, 4.86, 0.16, 2.083, 0x657376)
      f.box(2.35, 0.561, 0.724, 3.43, 0.124, 0.487, charcoal)
      for (const s of both) f.box(2.35 + s * 1.39, 0.389, 0.724, 0.092, 0.56, 0.389, silver)
    }
  }
  for (const [x, z, yaw] of [
    [211.99, -5729.53, 1.676],
    [296.41, -5734.86, 1.523],
  ]) {
    level(site, x, z, () => bus(g, world, x, z, yaw, 121))
  }
  cycleRack(site, 253.12, -5722.32)
  cycleRack(site, 292.08, -5731.78)
  cycleRack(site, 297.5, -5684.8)
  for (const [x, z] of [
    [263.7, -5726.61],
    [275.8, -5730.4],
    [343.1, -5708.7],
  ]) {
    g.box(x, 1, z, 0.52, 1.92, 0.442, graphite, az)
    g.box(x, 1.597, z - 0.232, 0.506, 0.423, 0.037, 0x8fbe44, az)
    g.box(x, 1.154, z - 0.245, 0.411, 0.411, 0.042, 0x345b64, az, types.mirror)
    g.box(x, 0.679, z - 0.263, 0.36, 0.111, 0.066, 0x141b20, az)
  }
}

export function portGo(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  railway(site)
  canopy(site, 295.6, -5696.81, 120.2, -0.043, true)
  canopy(site, 296.3, -5711.74, 122.67, -0.052, true)
  canopy(site, 382, -5708.14, 45.76, az, false)
  platformLamps(site)
  ticketHall(site)
  busLoop(site)
}

// Port Credit Library. The broad, open white sun screen encloses the
// recessed T-shaped building. Match the cladding and the thin double posts
// at the southwest corner of Commons 118622167 and interior in 109245590.
function library(site: Site) {
  const { g, glass } = site,
    a = -0.067,
    f = facade(g, -65, -6064, a),
    { box } = f
  const enamel = 0xfbfaf4
  block(site, f, 0.37, 9.52, 32.83, 14.61, 5)
  block(site, f, -2.04, -7.39, 15.44, 19.33, 5)
  block(site, f, 0.4, -0.31, 33.46, 34.24, 5.27, 4.58)
  level(site, -65, -6064, () => {
    box(0.39, -0.01, -0.29, 33.18, 0.59, 34.4, 0xd5cfc3, types.concrete)
    for (const s of both) {
      const v = s > 0 ? 16.85 : -17.36,
        u = s > 0 ? 16.98 : -16.24
      box(0.39, 4.96, v, 33.42, 0.491, 0.184, enamel)
      box(u, 4.96, -0.26, 0.184, 0.491, 34.22, enamel)
      for (let i = 0; i < 7; i++) {
        const x = -16.16 + i * 5.48,
          z = -17.19 + i * 5.62
        for (const d of [0, 0.269]) {
          if (i < 6 || d === 0) box(x + d, 2.53, v, 0.089, 4.921, 0.085, enamel)
          if (i < 6 || d === 0) box(u, 2.53, z + d, 0.085, 4.921, 0.082, enamel)
        }
      }
    }
    // Parallel slats above the courts. A solid soffit shades the entrance.
    for (let i = 0; i < 27; i++) {
      const v = -17.18 + i * 0.745
      box(-12.95, 4.94, v, 6.46, 0.27, 0.096, enamel)
      box(11.27, 4.94, v, 11.39, 0.27, 0.096, enamel)
    }
    box(11.25, 4.8, -6.43, 11.33, 0.14, 5.36, 0xe4dcc4, types.panel)
    box(11.26, 4.763, -6.43, 3.17, 0.064, 0.172, warm, types.glow)
    box(0.31, 4.92, 9.54, 32.92, 0.277, 14.47, 0xb3b7b7, types.roofing)
    box(-2.07, 4.91, -7.36, 15.65, 0.286, 19.64, 0xb4b7b8, types.roofing)
    box(-2.08, 2.54, 2.71, 14.61, 4.74, 0.42, graphite, types.panel)
    box(-2.13, 2.56, -9.19, 12.55, 4.65, 0.44, graphite, types.panel)
    box(-9.77, 2.54, -4.29, 0.21, 4.81, 13.37, ink, types.panel)
    box(5.51, 2.54, -4.29, 0.23, 4.81, 13.37, graphite, types.panel)
    for (const s of both) {
      const u = s < 0 ? -16.01 : 16.78
      const face = rotated(g, f, u, 9.58, a - s * cross)
      windowWall(g, glass, face, 0, 0.3, 4.79, 0, 14.33, 8, ink, 0x658582)
      box(u - s * 4.6, 2.52, 9.19, 0.264, 4.84, 8.53, graphite)
      const southEnd = rotated(g, f, s < 0 ? -9.77 : 5.52, -14.02, a - s * cross)
      windowWall(g, glass, southEnd, 0, 0.3, 4.79, 0, 6.28, 4, ink)
    }
    windowWall(g, glass, f, 0.37, 0.31, 4.79, 16.61, 32.6, 17, ink, teal)
    windowWall(g, glass, f, -2.14, 0.31, 4.79, -17.09, 15.36, 9, ink, 0x6a8785)
    windowWall(g, glass, f, 11.13, 0.32, 4.79, 2.35, 11.12, 6, ink, teal)
    box(-12.81, 2.52, 2.5, 6.34, 4.53, 0.29, ink, types.panel)
    const door = rotated(g, f, 5.73, -6.62, a - cross)
    swing(g, glass, door, 0, -0.03, 2, 1.14, 2.62)
    door.sign(123, 0, 3.45, -0.048, 3.85, 0.585)
    const northDoor = rotated(g, f, 5.02, 16.68, a + pi)
    swing(g, glass, northDoor, 0, -0.027, 2, 1.14, 2.62)
    northDoor.sign(123, 0, 3.57, -0.066, 3.69, 0.59)
    // Reading tables, shelves and low pendant strips remain visible through
    // the tall corner windows.
    for (const [u, v] of [
      [-5.51, -13.67],
      [1.51, -13.67],
      [10.01, 6.06],
      [-12.48, 11.09],
      [9.54, 12.21],
    ]) {
      box(u, 0.643, v, 0.27, 0.85, 0.43, silver)
      box(u, 1.039, v, 2.33, 0.106, 1.17, 0xc4a57c)
      for (const s of both) {
        box(u, 0.77, v + s * 0.846, 0.63, 0.126, 0.62, 0xee7d36)
        box(u, 1.06, v + s * 1.067, 0.63, 0.61, 0.13, 0xd6622a)
        box(u, 0.541, v + s * 0.846, 0.105, 0.44, 0.139, silver)
      }
      box(u, 4.29, v, 3.68, 0.111, 0.18, warm, types.glow)
    }
    for (const u of [-7.89, -1.97, 3.6]) {
      box(u, 1.338, 10.24, 4.79, 2.17, 0.51, 0x644d3d)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 12; j++)
          box(
            u + j * 0.372 - 2.04,
            0.72 + 0.464 * i,
            10.53,
            0.304,
            0.374,
            0.111,
            [0xeddfc5, 0xd09355, 0xae6253, 0x509a91, 0x95a8b9][(i + 3 * j) % 5],
          )
    }
  })
  for (const [x, z] of [
    [-48.6, -6046.2],
    [-52.2, -6074.9],
  ])
    for (let i = 0; i < 3; i++) {
      const u = x + 0.796 * i
      for (const s of both) g.box(u, 0.515, z + s * 0.438, 0.043, 1.026, 0.043, silver)
      g.box(u, 1.02, z, 0.047, 0.054, 0.912, silver)
    }
}

// The hexagonal pavilion has two pierced tiers with a dormer on each
// face. Reference, Port Credit Community Foundation park photograph.
function pavilion(site: Site) {
  const { g } = site,
    x = -145.14,
    z = -6003.99,
    base = 1.477
  const p = (i: number, r: number, y: number): V => [
    x + cos(base + (i * pi) / 3) * r,
    y,
    z + sin(base + (i * pi) / 3) * r,
  ]
  for (const [r, h, c] of [
    [11.63, 0.072, concrete],
    [8.51, 0.081, 0x786757],
    [8.19, 0.088, 0xcac4b8],
    [7.15, 0.094, 0x988f85],
  ]) {
    g.polygon(
      {
        p: Array.from({ length: 42 }, (_, i): Point => [
          x + r * cos((i * tau) / 42),
          z + r * sin((i * tau) / 42),
        ]),
      },
      h,
      c,
      types.concrete,
    )
  }
  level(site, x, z, () => {
    for (let i = 0; i < 6; i++) {
      const [u, , v] = p(i, 7.6, 0),
        a = pi / 2 - (base + ((i + 0.5) * pi) / 3)
      g.box(u, 0.72, v, 0.823, 1.38, 0.823, 0xcbbfa7, a, types.limestone)
      g.box(u, 1.424, v, 0.934, 0.119, 0.934, concrete, a)
      g.box(u, 3.835, v, 0.297, 5.09, 0.297, ink, a)
      site.world.block(u, v, 0.8, 0.8, 4.35)
      for (const [r, w, h, t] of [
        [8.73, 3.32, 4.04, 6.96],
        [3.96, 0.05, 7.01, 9.61],
      ]) {
        g.quad(p(i, r, h - 0.342), p(i + 1, r, h - 0.342), p(i + 1, r, h), p(i, r, h), ink)
        g.quad(p(i, r, h), p(i + 1, r, h), p(i + 1, w, t), p(i, w, t), 0xbcc6ca, types.roofing)
        for (let k = 0; k < 7; k++) {
          const q = (d: number, y: number): V => {
            const start = p(i, d, y),
              end = p(i + 1, d, y)
            return [start[0] + ((end[0] - start[0]) * k) / 7, y, start[2] + ((end[2] - start[2]) * k) / 7]
          }
          g.rod(q(r, h + 0.035), q(w, t + 0.035), 0.046, 0x768387, 4, 0.046, false)
        }
        const [a0, , b0] = p(i + 0.5, r * 0.846, 0)
        const { p: q } = facade(g, a0, b0, a + pi)
        const size = r > 5 ? 0.987 : 0.65
        g.tri(q(-size, h, 0), q(size, h, 0), q(0, h + size, 0), ink)
        for (const s of both) {
          g.tri(q(size * s, h, 0), q(0, h + size, 0), q(0, h + size, size * 1.49), silver)
          g.rod(q(size * s, h, 0), q(0, h + size, 0), 0.056, graphite, 4)
        }
        g.rod(q(0, h + 0.02, 0), q(0, h + size, 0), 0.046, graphite, 4)
      }
      g.rod(p(i, 7.67, 3.75), p(i, 2.93, 6.67), 0.087, ink, 5)
      if (i % 2 === 0)
        for (const k of [-0.159, 0.159]) {
          const [xx, , zz] = p(i + 0.5 + k, 6.93, 0)
          const f = facade(g, xx, zz, a)
          f.box(0, 0.554, 0, 2.11, 0.113, 0.51, ink)
          for (const s of both) f.box(0.892 * s, 0.322, 0, 0.077, 0.481, 0.42, ink)
        }
    }
    site.world.obstacle({
      p: Array.from({ length: 6 }, (_, i): Point => [p(i, 8.6, 0)[0], p(i, 8.6, 0)[2]]),
      height: 9.61,
      minHeight: 3.69,
    })
  })
}

export function portLibrary(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  library(site)
  pavilion(site)
  for (const [x, z] of [
    [-131.5, -6067.9],
    [-135.1, -6059.3],
    [-138.9, -6051.5],
    [-143.1, -6043],
    [-146.7, -6035],
  ])
    bench(g, x, z, 1.11)
  for (const [x, z] of [
    [-70.5, -6007.3],
    [-95.2, -6059.4],
    [-172.2, -5978.4],
  ])
    bench(g, x, z, 0.2)
  for (const [x, z] of [
    [-103.4, -6074.2],
    [-112.1, -6056.5],
    [-104, -6065.1],
    [-98.4, -6066.1],
    [-108.2, -6054.4],
    [-109.9, -6051.1],
    [-104.1, -6048],
  ])
    tree(g, x, z, 6.98, Math.abs(Math.round(x * 10)), false, false)
  for (const [x, z] of [
    [-125, -6074],
    [-144, -6041],
    [-160, -6006],
    [-117, -6027],
    [-78, -6014],
    [-49, -6042],
  ])
    lamp(g, x, z, 4.11)
}

// The original barrel vault rises to 99 m above sea level. The newer
// two-storey lobby faces almost due south, oblique to the ice sheet.
// Commons 155952390, verified against the transverse surface profile.
function arena(site: Site) {
  const { g, glass } = site,
    a = -0.474,
    f = facade(g, -71, -5828, a),
    { box, p } = f
  const roof = 0xc8cdd0
  level(site, -71, -5828, () => {
    box(-3.32, 1.96, 31.91, 42.05, 4.41, 73.48, 0x929394, types.limestone)
    block(site, f, -3.32, 31.91, 42.05, 73.48, 17.31)
    const arch = (t: number, v: number, y = 0) => p(-3.32 + 21.11 * sin(t), 4.09 + 13.21 * cos(t) + y, v)
    for (let j = 0; j < 42; j++) {
      const l = -cross + (j * pi) / 42,
        r = l + pi / 42
      g.quad(arch(l, -5.41), arch(r, -5.41), arch(r, 69.2), arch(l, 69.2), roof, types.panel)
      for (const d of [-4.9, 68.72]) g.tri(arch(l, d), arch(r, d), p(-3.32, 4.08, d), 0xc6c9c8, types.panel)
      for (let v = -5.32; v < 70; v += 2.47) {
        const end = v < -5 || v > 68
        g.quad(
          arch(l, v, 0.033),
          arch(r, v, 0.033),
          arch(r, v + (end ? 0.39 : 0.077), 0.033),
          arch(l, v + (end ? 0.39 : 0.077), 0.033),
          end ? 0x727f85 : 0x95a0a5,
        )
      }
      for (const v of [-5.4, 69.2])
        g.quad(arch(l, v), arch(r, v), arch(r, v, -0.51), arch(l, v, -0.51), 0x63747b)
    }
    f.sign(122, -3.46, 11.975, -5.035, 18.41, 1.22)
    box(-3.36, 14.11, -4.96, 0.785, 0.883, 0.124, graphite)
    box(21.17, 2.42, 54.39, 7.43, 5.23, 11.36, 0x8a8681, types.brick)
    block(site, f, 21.17, 54.39, 7.43, 11.36, 5.12)
    box(-29, 3.08, 4.89, 10.97, 6.62, 23.29, 0xa4a5a3, types.panel)
    block(site, f, -29, 4.89, 10.97, 23.29, 6.72)
    box(-29, 6.46, 4.89, 11.34, 0.21, 23.83, silver)
    // Follow the actual non-orthogonal perimeter of the lobby roof.
    const edges: Point[] = [
      [-98.6, -5850.1],
      [-45.9, -5842.6],
      [-55.8, -5825.3],
      [-97, -5833.08],
    ]
    g.polygon({ p: edges }, 6.94, 0xa4a8a9, types.roofing)
    site.world.obstacle({ p: edges, height: 7.05 })
    for (let i = 0; i < 4; i++) {
      const [x, z] = edges[i],
        [u, v] = edges[(i + 1) % 4],
        width = Math.hypot(u - x, v - z)
      const wall = facade(g, (x + u) / 2, (z + v) / 2, -Math.atan2(v - z, u - x))
      wall.box(0, 1.08, 0, width, 2.86, 0.34, 0x676769, types.limestone)
      wall.box(0, 6.27, 0, width, 1.43, 0.44, 0xbac4cb, types.panel)
      windowWall(g, glass, wall, 0, 2.51, 5.61, -0.05, width, Math.ceil(width / 1.92), graphite, 0x638296)
      for (const y of [2.48, 4.64, 5.65, 6.73]) wall.box(0, y, -0.192, width, 0.071, 0.17, silver)
      wall.box(0, 4.04, 2.63, width, 3.25, 0.21, 0x28404a, types.mirror)
      for (let j = -width / 2 + 1; j < width / 2; j += 3.51)
        wall.box(j, 5.344, 1.73, 1.862, 0.066, 0.17, warm, types.glow)
      if (i === 0) {
        wall.box(-20.19, 1.32, -0.211, 11.78, 2.63, 0.12, 0x345368, types.mirror)
        windowWall(g, glass, wall, -20.19, 0.28, 2.61, -0.31, 11.87, 5)
        swing(g, glass, wall, -21.19, -0.49, 2, 1.24, 2.41)
      }
    }
  })
  for (const [x, z] of [
    [-95, -5853],
    [-80, -5852.1],
    [-62.6, -5848.61],
    [-48.72, -5847.3],
  ]) {
    g.cylinder(x, 0, z, 0.093, 7.14, silver, 7, 0.07)
    g.box(x, 7.11, z - 0.46, 0.243, 0.138, 1.01, graphite)
    g.box(x, 7.03, z - 0.56, 0.218, 0.041, 0.79, ivory, 0, types.glow)
  }
  for (const [x, z] of [
    [-58, -5819],
    [-55, -5812],
    [-63, -5805],
    [-114, -5806],
  ])
    tree(g, x, z, 15.97, -x, false, false)
  g.cylinder(-86.82, 0, -5853.69, 0.173, 0.92, 0xb42a20, 9)
  g.cylinder(-86.82, 0.92, -5853.69, 0.22, 0.17, 0x2e638a, 8, 0.082)
  g.rod([-87.11, 0.73, -5853.69], [-86.51, 0.73, -5853.69], 0.074, 0xb42a20, 8)
}

// Two different church plans on Stavebank. Stone St Andrew's, 1927,
// faces the street from the southern end of its school wing. The octagonal
// belfry is set back beside the nave, not above the principal door.
function churches(site: Site) {
  const { g } = site,
    a = -0.474,
    f = facade(g, -23, -5917, a)
  const ashlar = 0xc5b89d
  function nave(face: Face, width: number, depth: number, eave: number, ridge: number, c: number) {
    const { p, box } = face
    box(0, eave * 0.5 - 0.14, depth * 0.5, width, eave + 0.35, depth, c, types.limestone)
    block(site, face, 0, depth * 0.5, width, depth, ridge)
    for (const v of [0, depth])
      g.tri(p(-width / 2, eave, v), p(width / 2, eave, v), p(0, ridge, v), c, types.limestone)
    for (const s of both) {
      const far = s * (width / 2 + 0.33)
      g.quad(
        p(far, eave, -0.29),
        p(0, ridge + 0.12, -0.29),
        p(0, ridge + 0.12, depth + 0.27),
        p(far, eave, depth + 0.27),
        0x4a4a47,
        types.roofing,
      )
      g.rod(p(far, eave, -0.29), p(0, ridge + 0.14, -0.29), 0.126, 0x788b79, 5)
      box(far, eave - 0.08, depth / 2, 0.273, 0.16, depth + 0.48, silver)
      const n = Math.floor(depth / 4.17)
      for (let j = 0; j < n; j++) {
        const z = ((j + 0.52) * depth) / n,
          x = width * 0.5 * s
        box(x, eave * 0.49, z, 0.12, eave * 0.542, 1.691, 0x384749, types.mirror)
        for (const h of [0.21, 0.63, 0.78]) box(x + 0.104 * s, eave * h, z, 0.174, 0.068, 1.798, c)
        box(x + 0.104 * s, eave * 0.49, z, 0.119, eave * 0.574, 0.085, c)
        box(
          x + 0.083 * s,
          eave * 0.428,
          z + depth / (2 * n) - 0.17,
          0.48,
          eave * 0.917,
          0.513,
          c,
          types.limestone,
        )
      }
    }
    const y = eave + 0.43
    box(0, y, -0.077, 3.83, 3.644, 0.13, 0x41555a, types.mirror)
    g.tri(p(-1.91, y + 1.82, -0.08), p(0, y + 2.434, -0.08), p(1.91, y + 1.82, -0.08), 0x364448)
    for (let i = -1; i < 2; i++) box(i * 0.982, y, -0.18, 0.097, 3.82, 0.117, c)
    for (const h of [-1.824, -0.344, 1.007]) box(0, y + h, -0.176, 3.941, 0.107, 0.141, c)
    box(0, 1.46, -0.081, 2.42, 2.994, 0.23, 0x503731, types.panel)
    for (const s of both) box(s * 1.32, 1.59, -0.197, 0.292, 3.12, 0.56, c, types.limestone)
    box(0, 3.22, -0.302, 3.03, 0.34, 0.87, c)
    box(0, ridge - 1.56, -0.076, 0.121, 1.14, 0.133, ink)
    box(0, ridge - 1.347, -0.077, 0.726, 0.113, 0.127, ink)
  }
  level(site, -23, -5917, () => {
    nave(rotated(g, f, 19.43, 0.38, a - cross), 14.61, 38.71, 5.02, 9.34, 0x9d816c)
    f.box(-5.17, 5.37, -5.22, 4.72, 11.07, 4.16, 0x998473, types.limestone)
    f.box(-5.17, 11, -5.22, 4.99, 0.419, 4.51, 0x93887b)
    for (let i = -1; i < 2; i++) f.box(-5.17 + i * 1.173, 9.611, -7.34, 0.689, 1.73, 0.108, ink)
    for (const [x, z] of [
      [-7.18, -7.02],
      [-7.18, -3.48],
      [-3.11, -7.02],
      [-3.11, -3.48],
    ])
      f.box(x, 11.51, z, 0.66, 0.99, 0.631, concrete)
  })
  level(site, -2, -5949, () => {
    f.box(4.62, 2.63, -27.38, 32.77, 5.49, 22.17, 0x9d8d76, types.brick)
    f.box(4.62, 5.39, -27.38, 33.23, 0.248, 22.44, 0x999c96, types.roofing)
    block(site, f, 4.62, -27.38, 32.77, 22.17, 5.62)
    for (let j = 0; j < 9; j++)
      f.box(-9.69 + j * 3.565, 3.09, -16.242, 2.386, 2.81, 0.125, teal, types.window)
    nave(rotated(g, f, 5.35, -61.53, a), 14.43, 24.22, 6.88, 12.91, ashlar)
    const [x, , z] = f.p(14.07, 0, -40.43)
    g.cylinder(x, 0, z, 2.29, 8.96, ashlar, 8, 1.933, types.limestone)
    g.cylinder(x, 8.92, z, 2.11, 0.445, ashlar, 8)
    for (let i = 0; i < 8; i++)
      g.cylinder(x + cos((i * pi) / 4) * 1.594, 9.32, z + sin((i * pi) / 4) * 1.594, 0.27, 3.28, ashlar, 6)
    g.cylinder(x, 12.47, z, 1.972, 0.51, ashlar, 8, 1.784)
    g.cylinder(x, 12.91, z, 1.782, 0.801, 0x7a7f71, 8, 0.265)
    g.cylinder(x, 13.71, z, 0.143, 0.54, graphite, 5)
    site.world.block(x, z, 3.87, 3.87, 14.35)
  })
}

// The park playground is a miniature street around a blue painted river.
function playground(site: Site) {
  const { g } = site,
    a = -0.697,
    f = facade(g, -49, -5965, a),
    { box, p } = f
  g.polygon(
    {
      p: [
        [-62.5, -5960.7],
        [-62.7, -5955.3],
        [-60.2, -5951.4],
        [-55, -5949.9],
        [-48.9, -5951.4],
        [-42.9, -5956.5],
        [-38.9, -5962.5],
        [-36, -5969.4],
        [-36.8, -5976.3],
        [-40.4, -5980],
        [-45.8, -5980.4],
        [-52.9, -5976.9],
        [-57.6, -5972.1],
        [-61.4, -5964.8],
      ],
    },
    0.055,
    0xe3c09f,
    types.paving,
  )
  g.path(
    [
      [-56.84, -5951.71],
      [-54.91, -5957.87],
      [-49, -5965],
      [-42.71, -5970.55],
      [-41.52, -5977.49],
    ],
    2.94,
    0.08,
    0x528dba,
    types.paving,
  )
  for (const s of both) {
    for (let i = 0; i < 4; i++) {
      const z = -8.19 + 5.27 * i,
        x = (s > 0 ? 5.01 : 5.86) * s
      const side = rotated(g, f, x, z, a + cross * s),
        c = [0x759ba8, 0xe3c775, 0xd7856b, 0xb8cd93][s > 0 ? i : 3 - i]
      side.box(0, 1.258, 0.923, 3.311, 2.44, 1.782, c, types.panel)
      side.box(-0.63, 0.963, 0, 0.914, 1.842, 0.144, 0x4a625c)
      side.box(0.652, 1.401, 0, 0.932, 1.04, 0.143, 0x6093a1)
      side.box(0.652, 1.401, -0.098, 0.074, 1.04, 0.074, ivory)
      side.box(0.652, 1.401, -0.098, 0.93, 0.077, 0.074, ivory)
      side.box(0, 2.157, -0.143, 3.55, 0.216, 0.719, s === 1 ? 0x335982 : 0xaf5249)
      side.box(0, 2.474, -0.074, 3.55, 0.139, 0.175, ivory)
      g.tri(side.p(-1.67, 2.461, 0.031), side.p(0, 3.202, 0.031), side.p(1.67, 2.461, 0.031), c)
      for (const j of both)
        g.quad(
          side.p(1.761 * j, 2.477, -0.116),
          side.p(0, 3.224, -0.116),
          side.p(0, 3.224, 2.001),
          side.p(1.761 * j, 2.477, 2.001),
          0x4c7080,
        )
      block(site, side, 0, 0.923, 3.31, 1.79, 3.17)
    }
  }
  // Arched pedestrian crossing between the two rows of pastel storefronts.
  const rise = (i: number) => 0.156 + 0.428 * cos((i * pi) / 12)
  for (let i = -6; i < 6; i++) {
    const u = i * 0.43,
      v = (i + 1) * 0.43
    g.quad(
      p(u, rise(i), -0.847),
      p(v, rise(i + 1), -0.847),
      p(v, rise(i + 1), 0.847),
      p(u, rise(i), 0.847),
      0xb68a6b,
    )
    for (const s of both) {
      box(u, rise(i) + 0.434, s * 0.816, 0.064, 0.817, 0.065, 0x496789)
      g.rod(p(u, rise(i) + 0.822, s * 0.816), p(v, rise(i + 1) + 0.822, s * 0.816), 0.056, 0x496789, 6)
    }
  }
  const court = facade(g, -87.79, -5935.01, 0.689)
  g.ground(-87.79, -5935.01, 15.7, 26.45, 0.041, 0x888e8e, types.road, 0.689)
  for (const s of both) {
    court.box(s * 7.03, 0.063, 0, 0.095, 0.014, 24.17, ivory)
    court.box(0, 0.063, s * 11.98, 14.1, 0.015, 0.078, ivory)
    court.box(0, 1.841, s * 12.56, 0.131, 3.64, 0.138, ink)
    court.box(0, 3.42, 11.86 * s, 1.78, 1.048, 0.111, chalk)
    court.box(0, 3.337, 12.244 * s, 0.115, 0.126, 0.817, ink)
    for (let i = 0; i < 20; i++) {
      const rim = (j: number) =>
        court.p(0.231 * cos((j * pi) / 10), 3.053, 11.54 * s + 0.231 * sin((j * pi) / 10))
      g.rod(rim(i), rim(i + 1), 0.017, 0xcf552e, 4, 0.017, false)
    }
    for (const t of both) court.box(t * 2.44, 0.062, s * 9.11, 0.069, 0.014, 5.74, ivory)
    court.box(0, 0.062, s * 6.251, 4.91, 0.014, 0.077, ivory)
  }
  court.box(0, 0.065, 0, 14.15, 0.019, 0.087, ivory)
}

// Small municipal skatepark on the river side of the arena.
function skatepark(site: Site) {
  const { g } = site,
    a = -0.474,
    f = facade(g, -181.85, -5798.42, a),
    { box, p } = f
  g.ground(-181.85, -5798.42, 17.75, 31.62, 0.097, 0xc7c8c9, types.concrete, a)
  for (const s of both) {
    const u = s * 4.57
    const ramp = (t: number, d: number) =>
      p(u + d, 2.51 - 2.4 * cos((t * pi) / 18), s * (8.64 + 3.24 * sin((t * pi) / 18)))
    for (let i = 0; i < 9; i++)
      g.quad(ramp(i, -1.98), ramp(i, 1.98), ramp(i + 1, 1.98), ramp(i + 1, -1.98), 0x93989d, types.panel)
    box(u, 2.46, s * 12.81, 3.98, 0.133, 1.98, 0x878f94)
    block(site, f, u, 12.27 * s, 3.98, 3.86, 3.43)
    for (const t of both) {
      box(u + t * 1.832, 1.76, s * 13.61, 0.115, 3.44, 0.112, silver)
      box(u + t * 1.832, 1.24, s * 11.97, 0.093, 2.44, 0.095, silver)
    }
    for (let i = 0; i < 3; i++) box(u, 2.867 + i * 0.276, s * 13.614, 3.8, 0.055, 0.061, silver)
    box(u, 0.283, 0, 2.32, 0.44, 4.66, 0x9a9086, types.concrete)
    box(u, 0.532, 0, 2.43, 0.065, 4.78, silver)
    box(u * 0.42, 0.692, 0, 0.084, 0.097, 5.03, silver)
    for (const t of both) box(u * 0.42, 0.384, t * 2.299, 0.089, 0.58, 0.086, graphite)
  }
}

export function portPark(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  arena(site)
  churches(site)
  playground(site)
  skatepark(site)
  const rng = random(49517)
  for (const [x, z] of [
    [-187.6, -5930.2],
    [-189.9, -5924.3],
    [-178.8, -5929.6],
    [-125.7, -5925.3],
    [-127.1, -5913.9],
    [-108.9, -5928.5],
    [-111, -5882],
    [-105, -5894],
    [-129, -5833],
    [-159, -5861],
    [-34, -5947],
    [-68, -5963],
    [-63, -5980],
  ]) {
    tree(g, x, z, 6.95 + rng() * 5.27, Math.floor(rng() * 1133), false, false)
  }
  for (const [x, z] of [
    [-44.5, -5984.8],
    [-51.8, -5980.5],
    [-199.2, -5932.1],
    [-198.1, -5934.3],
    [-200.3, -5926.7],
    [-201.3, -5923.4],
  ])
    bench(g, x, z, x < -180 ? 1.18 : 0.48)
  for (const [x, z] of [
    [-64, -5969],
    [-78, -5976],
    [-105, -5948],
    [-122, -5934],
    [-196, -5922],
    [-167, -5822],
    [-177, -5772],
  ])
    lamp(g, x, z, 4.76)
  flag(g, -103.66, -5848.92, 8.95, 0.684)
}
