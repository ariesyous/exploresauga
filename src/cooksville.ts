import { facade, silver } from './architecture.ts'
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { pane, windowWall, swing, warm } from './mall-glass.ts'
import { bus } from './terminal.ts'
import { elevation } from './terrain.ts'
import { bench, tree } from './props.ts'
import { parked } from './parking.ts'
import { random, type World, type Point } from './world.ts'

// Station buildings, pedestrian links, bus bays and platform traced from OSM.
// The NRCan survey predates the 2018–20 reconstruction. For the new buildings
// the storey spacing, screen folds, interior details and colours are estimates
// from Commons 120969808, 157132777, 183714151/152 and AMICO's Cooksville
// installation photographs. The loading bays and trains are illustrative.
export const cooksvilleBuildings = new Set([1025726562, 1025726563, 1026257282, 31786689, 31786690, 31786692])

type Face = ReturnType<typeof facade>
type Site = { g: Batch; world: World; glass?: Batch }
const halfPi = Math.PI * 0.5
const sides = [-1, 1]
const steel = 0x445058,
  mullion = 0x283337,
  white = 0xe3e6e4,
  stone = 0xb7b4ac,
  safety = 0xf5bf35
const green = 0x188235,
  lime = 0x9ac53c,
  skyGlass = 0x80b0af
const ink = 0x192124,
  asphalt = 0x646666,
  cladding = 0xd8dcda

// Incorporate the small setbacks around the garage stair cores instead of
// blocking a rectangle that would extend into the sawtooth bus platforms.
const garagePlan: Point[] = [
  [556.1, -1512.2],
  [545.6, -1513.6],
  [545.6, -1510.3],
  [541.8, -1510.3],
  [484.1, -1513.4],
  [465.2, -1513.8],
  [465, -1512.7],
  [391, -1514.2],
  [390.3, -1511.6],
  [376, -1514],
  [377.5, -1573.2],
  [389.4, -1575],
  [395.3, -1574.7],
  [395.3, -1573.9],
  [461.1, -1574.1],
  [461.3, -1575.4],
  [482.7, -1574.9],
  [482.8, -1573.4],
  [509.9, -1573.7],
  [510, -1574.9],
  [553.1, -1574.2],
  [553.1, -1572.9],
  [557.1, -1572.9],
  [557.1, -1566.2],
  [559, -1565.9],
  [556.2, -1540.1],
]
const stationPlan: Point[] = [
  [567.3, -1554.6],
  [568.8, -1544.6],
  [563.9, -1544.6],
  [563.7, -1513.4],
  [587.2, -1514],
  [587.3, -1544.4],
  [581.6, -1544.3],
  [583.8, -1559],
]
const eastPlan: Point[] = [
  [641.3, -1498.4],
  [609.1, -1498.3],
  [609.1, -1512.2],
  [615.1, -1512.3],
  [615.1, -1509.6],
  [619.3, -1509.6],
  [619.3, -1506.3],
  [641.3, -1506.3],
]
function shape(f: Face, u: number, v: number, w: number, d: number): Point[] {
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => {
    const [x, , z] = f.p(u + (a * w) / 2, 0, v + (b * d) / 2)
    return [x, z]
  })
}
function level({ g, glass }: Site, x: number, z: number, draw: () => void) {
  const i = g.positions.length,
    j = glass?.positions.length ?? 0
  draw()
  g.foundation(i, x, z)
  glass?.foundation(j, x, z)
}
function screenGlass(
  { glass, g }: Site,
  f: Face,
  u: number,
  lo: number,
  hi: number,
  v: number,
  w: number,
  n: number,
  tiers = 1,
  c = mullion,
) {
  windowWall(g, glass, f, u, lo, hi, v, w, n, c, skyGlass)
  for (let j = 1; j < tiers; j++) f.box(u, lo + ((hi - lo) * j) / tiers, v, w, 0.062, 0.123, c)
}
// Two green disks separated by the narrow horizontal stainless-steel rail.
function go(g: Batch, f: Face, u: number, y: number, v: number, s: number) {
  const pt = (x: number, h: number, d: number) => f.p(u + x * s, y + h * s, v + d * s)
  const radius = 0.485
  for (const a of sides) {
    for (let i = 0; i < 24; i++) {
      const p = (j: number) =>
        pt(0.526 * a + radius * cos((tau * j) / 24), radius * sin((tau * j) / 24), -0.02)
      g.tri(pt(0.526 * a, 0, -0.02), p(i), p(i + 1), green, types.glow)
      if (s > 1.2) g.rod(p(i), p(i + 1), 0.013 * s, 0xd6e6d9, 4, 0.013 * s, false)
    }
  }
  for (const [x, h] of [
    [-0.276, 0.242],
    [-0.276, -0.242],
  ]) {
    f.box(u + x * s, y + h * s, v - 0.024 * s, 0.461 * s, 0.464 * s, 0.015 * s, green, types.glow)
  }
  f.box(u + 0.257 * s, y, v - 0.051 * s, 1.51 * s, 0.04 * s, 0.025 * s, white)
  f.box(u - 0.521 * s, y + 0.237 * s, v - 0.049 * s, 0.033 * s, 0.488 * s, 0.024 * s, white)
}
function nameplate(g: Batch, f: Face, u: number, h: number, v: number, w: number) {
  f.sign(87, u - w * 0.105, h, v, w * 0.83, w * 0.172)
  go(g, f, u + w * 0.425, h, v - 0.07, w * 0.123)
}
function reader(f: Face, u: number, v: number) {
  f.box(u, 0.55, v, 0.155, 1.1, 0.224, ink)
  f.box(u, 1.13, v, 0.27, 0.39, 0.27, 0x2d3a34)
  f.box(u, 1.17, v - 0.151, 0.214, 0.223, 0.045, 0x8cc24b)
  f.box(u, 1.19, v - 0.177, 0.151, 0.098, 0.012, 0xb7e9bb, types.glow)
}
function roofLights(g: Batch, f: Face, u: number, y: number, v: number, w: number, d: number) {
  const p = f.p
  g.quad(
    p(u - w / 2, y, v - d / 2),
    p(u + w / 2, y, v - d / 2),
    p(u + w / 2, y, v + d / 2),
    p(u - w / 2, y, v + d / 2),
    warm,
    types.glow,
  )
}
// Transparent vertical circulation. The switchbacks alternate behind the
// spandrels so each flight meets the next landing on the same side.
function stairTower(site: Site, f: Face, w: number, d: number, top: number, logo = false) {
  const { g } = site,
    { p, box } = f
  screenGlass(site, f, 0, 0.11, top, 0, w, 5, 11)
  for (const s of sides) {
    const x = s * w * 0.5
    pane(site.glass, [p(x, 0.1, 0), p(x, 0.1, d), p(x, top, d), p(x, top, 0)], skyGlass)
    for (let j = 0; j <= 4; j++) box(x, top * 0.5, d * j * 0.25, 0.084, top, 0.082, steel)
    for (let j = 0; j <= 10; j++) box(x, 0.24 + (j * (top - 0.28)) / 10, d * 0.5, 0.115, 0.054, d, mullion)
    box(s * (w * 0.5 - 0.23), top * 0.5, 0.24, 0.192, top, 0.192, ink)
  }
  box(0, top * 0.5, d, w, top, 0.23, 0x828886, types.panel)
  box(0, top + 0.1, d * 0.5, w + 0.26, 0.26, d + 0.23, white)
  const lower = 4.54,
    pitch = 3.17
  for (let k = 0; k < 6; k++) {
    const y = k === 0 ? 0.13 : lower + pitch * (k - 1)
    const h = (k === 0 ? lower - 0.13 : pitch) / 2
    if (y + 2 * h > top) break
    for (let j = 0; j < 2; j++) {
      const s = j === 0 ? 1 : -1
      const from = y + j * h
      const x = s * (w * 0.5 - 1.38),
        z = 1.54 + j * 1.74
      box(-s * (w * 0.5 - 0.72), from + 0.01, d * 0.5, 1.16, 0.25, d - 0.49, 0xb8bdbb)
      // Sloping tread bed, riser edges and railings inside the glass.
      for (const t of sides) {
        const a = p(-x, from - 0.16, z + t * 0.77),
          b = p(x, from + h - 0.16, z + t * 0.77)
        g.quad(a, b, p(x, from + h + 0.06, z + t * 0.77), p(-x, from + 0.06, z + t * 0.77), cladding)
        g.rod(p(-x, from + 1, z + t * 0.75), p(x, from + h + 1, z + t * 0.75), 0.039, steel, 5)
      }
      g.quad(
        p(-x, from + 0.06, z - 0.77),
        p(x, from + h + 0.06, z - 0.77),
        p(x, from + h + 0.06, z + 0.77),
        p(-x, from + 0.06, z + 0.77),
        0xbcc2bc,
      )
      for (let l = 0; l <= 6; l++)
        box(-x + (2 * x * l) / 6, from + 0.54 + (h * l) / 6, z - 0.74, 0.036, 1.02, 0.036, steel)
    }
    for (const s of sides) {
      box(s * w * 0.29, y + 2 * h - 0.34, d * 0.48, 0.123, 0.103, d * 0.7, warm, types.glow)
      roofLights(g, f, s * w * 0.29, y + 2 * h - 0.41, d * 0.48, 0.14, d * 0.7)
    }
    box(0, y + 2 * h, 0.19, w, 0.23, 0.38, 0x657176)
  }
  if (logo) go(g, f, 0, top - 1.85, -0.27, 2.24)
}

// Expanded aluminium stretched on tension cables. Each bay folds away from
// the deck at a different depth. Leave staggered slots open through the veil.
function veil(g: Batch, f: Face, u0: number, u1: number, base: number, top: number, seed: number) {
  const rnd = random(seed),
    { p } = f
  const n = Math.ceil((u1 - u0) / 6.7)
  const at = (u: number, y: number): V => {
    const t = ((u - u0) * n) / (u1 - u0)
    const bay = Math.floor(t)
    const fold = (i: number) => 0.47 + 0.49 * sin((10 * i) / n + seed) + 0.16 * cos((34 * i) / n)
    // The same slope at both edges of each panel keeps the facet flat.
    const z =
      -0.85 -
      fold(bay) -
      (fold(bay + 1) - fold(bay)) * (t - bay) +
      Math.max(0, base + 2.54 - y) * 0.19 +
      Math.max(0, y - top + 4.03) * 0.11
    return p(u, y, z)
  }
  for (let j = 0; j < n; j++) {
    const x = u0 + ((u1 - u0) * j) / n,
      a = u0 + ((u1 - u0) * (j + 1)) / n
    const gap = 0.32 + rnd() * 0.48
    const middle = x + (a - x) * (0.19 + 0.59 * rnd())
    const length = 2.67 + 5.89 * rnd(),
      low = j % 4 === 0 ? base : base + rnd() * (top - length - base)
    const strip = (l: number, r: number, b: number, h: number) => {
      if (r - l < 0.03 || h - b < 0.03) return
      const c = j % 7 === 0 ? 0xc2c8c7 : 0xe3e7e5
      g.quad(at(l, b), at(r, b), at(r, h), at(l, h), c, types.perforated, r - l, h - b)
    }
    for (let k = 0; k < 3; k++) {
      const b = [base, base + 2.54, top - 4.03][k],
        h = [base + 2.54, top - 4.03, top][k]
      strip(x, middle - gap / 2, b, h)
      strip(middle + gap / 2, a, b, h)
      strip(middle - gap / 2, middle + gap / 2, b, Math.min(low, h))
      strip(middle - gap / 2, middle + gap / 2, Math.max(low + length, b), h)
      g.rod(at(x, b), at(x, h), 0.031, 0x848d8d, 4, 0.031, false)
    }
    g.rod(at(x, top), at(a, top), 0.061, silver, 4)
    g.rod(at(x, base), at(a, base), 0.087, silver, 4)
    for (const h of [base, top]) {
      g.rod(p(x, h, 1.86), at(x, h), 0.098, silver, 5)
      g.rod(p(x, h, 1.86), at(a, h), 0.044, steel, 4)
    }
  }
}

function entranceGate({ g, world }: Site, x: number, z: number, id: number) {
  const f = facade(g, x, z),
    { box } = f
  for (const s of sides) {
    box(s * 4.63, 1.85, 0, 0.19, 3.7, 0.24, safety)
    box(s * 4.63, 0.53, 0, 0.41, 1.06, 0.46, safety)
    world.block(x + s * 4.63, z, 0.46, 0.46, 3.6)
  }
  box(0, 3.52, 0, 9.49, 0.99, 0.22, safety)
  f.sign(id, 1.74, 3.52, -0.178, 5.57, 0.82)
  box(-2.98, 3.52, -0.148, 3.01, 0.82, 0.074, 0xbc2a20)
  for (const j of [-3.8, -2.16]) {
    g.rod(f.p(j, 3.52, -0.201), f.p(j, 3.52, -0.239), 0.314, 0xf7f6ec, 12)
    box(j, 3.52, -0.26, 0.49, 0.127, 0.031, 0xbb291b)
  }
  box(1.76, 2.91, 0, 4.8, 0.105, 0.16, safety)
  // Red slash in the left lane and a green entry light in the right.
  for (const s of sides) {
    box(s * 2.21, 2.71, 1.43, 0.69, 0.39, 0.15, ink)
    box(s * 2.21, 2.69, 1.34, 0.31, 0.17, 0.064, s < 0 ? 0xe82b24 : green, types.glow)
  }
}
function garage(site: Site) {
  const { g, world } = site
  const outline = { p: garagePlan }
  const deck = 4.54,
    dy = 3.17,
    top = 20.46
  g.polygon(
    {
      p: [
        [376, -1515],
        [376, -1575],
        [395, -1577],
        [455, -1577],
        [459, -1580],
        [483, -1581],
        [487, -1576],
        [536, -1577],
        [537, -1589],
        [552, -1589],
        [553, -1575],
        [557, -1574],
        [558, -1566],
        [556.8, -1511.4],
      ],
    },
    0.054,
    0x484c4e,
    types.road,
  )
  for (const x of [469.46, 545.67]) {
    g.ground(x, -1580.28, 10.83, 12.44, 0.059, 0x777776, types.road)
    for (const s of sides) g.ground(x + s * 4.26, -1580.28, 0.137, 12.44, 0.078, white, types.lines)
    g.ground(x, -1580.76, 0.139, 12.88, 0.077, safety, types.lines)
  }
  for (const [x, z, w, d] of [
    [468, -1544.37, 170, 8],
    [388, -1534, 6, 37],
    [550, -1531, 5, 31],
    [496, -1560, 14, 11],
  ]) {
    g.box(x, 1.91, z, w, 3.87, d, 0x484a48, 0, types.concrete)
  }
  const rng = random(3271)
  for (const x of [421, 431, 452, 514, 519, 534, 536.7]) parked(g, x, -1568, 0.074, 0, rng)
  for (const z of [-1559, -1555, -1547, -1535, -1527]) parked(g, 552, z, 0.074, halfPi, rng)
  for (let j = 0; j < 16; j++) {
    const z = -1565.5 + j * 3.13
    g.quad(
      [555.85, 0.11, z],
      [555.85, 0.11, z + 3.13],
      [555.85, 3.96, z + 3.13],
      [555.85, 3.96, z],
      steel,
      types.fence,
      3,
      1.8,
    )
    if (j % 2 === 0) g.box(556, 2.11, z, 0.19, 4.23, 0.22, 0x9b9691)
  }
  world.obstacle({ ...outline, height: 21.53 })
  level(site, 480, -1548, () => {
    // The top deck is open to the sky. Carry the same column grid down
    // to the natural grade, which drops several metres toward Hurontario.
    for (let j = 0; j < 5; j++) {
      const h = deck + j * dy
      g.box(466.66, h - 0.164, -1543.4, 175.44, 0.33, 56.79, 0x8f9290)
      for (const s of sides) {
        const z = -1543.4 + 28.26 * s
        g.box(466.66, h + 0.24, z, 175.03, 0.57, 0.37, 0x979b9c)
        g.box(466.66, h + 0.96, z, 175.03, 0.078, 0.18, steel)
        g.box(466.66 + s * 87.57, h + 0.33, -1543.4, 0.36, 0.78, 56.45, 0x969692)
        for (let i = 0; i < 12; i++)
          g.box(386.7 + i * 14.54, h - 0.48, z - s * 2.19, 2.15, 0.15, 0.31, warm, 0, types.glow)
      }
    }
    for (let i = 0; i < 23; i++)
      for (const z of [-1571, -1553, -1535, -1516]) {
        const x = 379.68 + i * 7.91
        g.box(x, 8.58, z, 0.53, 17.25, 0.63, 0xaaa8a1)
        if (i % 4 === 0) g.box(x, 2.14, z, 0.851, 4.28, 0.79, 0xb1b2ac)
      }
    // Main stair at the southeast corner, intermediate stairs on the long
    // frontage, and the north lift connecting to the railway footbridge.
    stairTower(site, facade(g, 557.17, -1569.74, -halfPi), 7.36, 5.01, 21.47, true)
    stairTower(site, facade(g, 478.37, -1575.12), 7.19, 5.1, 21.23)
    stairTower(site, facade(g, 391.74, -1575.17), 6.54, 4.92, 20.49)
    stairTower(site, facade(g, 544.14, -1510.18, Math.PI), 6.03, 5.91, 21.42)
    // Different mounting planes at each return leave the glass boxes exposed.
    const front = facade(g, 467, -1572.01)
    veil(g, front, -88.3, -79.11, 3.87, top, 23)
    veil(g, front, -71.96, -1.77, 4.06, top, 7)
    veil(g, front, 15.24, 84.28, 4.1, top, 9)
    veil(g, facade(g, 555.1, -1540.38, -halfPi), -24.96, 25.3, 4.34, top, 29)
    veil(g, facade(g, 466, -1515.03, Math.PI), -74.36, 87.41, 4.34, top, 31)
    veil(g, facade(g, 378.37, -1543.07, halfPi), -27.02, 28.15, 3.98, top, 37)
    for (const [x0, x1] of [
      [397, 459],
      [484, 536],
    ]) {
      for (let x = x0; x < x1; x += 3) {
        g.quad(
          [x, 0.12, -1572.7],
          [x + 3, 0.12, -1572.7],
          [x + 3, 3.91, -1572.7],
          [x, 3.91, -1572.7],
          steel,
          types.fence,
          3,
          1.8,
        )
        const j = Math.floor(x) % 7
        g.box(
          x + 0.73,
          1.52 + 0.28 * (j % 5),
          -1572.77,
          0.29,
          0.69,
          0.113,
          [0x319fc9, green, 0xa74986][j % 3],
        )
      }
    }
    const h = deck + 4 * dy
    const rng = random(98273)
    for (const z of [-1567, -1554, -1548, -1536, -1530, -1519]) {
      for (let j = 0; j <= 59; j++) {
        const x = 383 + j * 2.83
        g.ground(x, z, 0.084, 5.2, h + 0.013, white)
        if (j !== 59 && rng() < 0.092) parked(g, x + 1.42, z, h + 0.029, rng() < 0.5 ? Math.PI : 0, rng)
      }
    }
    for (const x of [394, 430, 466, 502, 538])
      for (const z of [-1562, -1525]) {
        g.cylinder(x, h, z, 0.077, 4.62, steel, 6)
        g.box(x, h + 4.61, z, 1.81, 0.13, 0.37, steel)
      }
  })
  level(site, 546, -1574, () => entranceGate(site, 545.67, -1576.51, 89))
  level(site, 470, -1575, () => entranceGate(site, 469.46, -1576.49, 88))
}

// Three pairs of full-height glazed doors with brushed-metal kick plates.
function doors(site: Site, f: Face, u: number, v: number, count: number, h: number) {
  const { box } = f
  swing(site.g, site.glass, f, u, v, count, 1.03, 2.44)
  screenGlass(site, f, u, 2.65, h, v, count * 1.03, count, 1, silver)
  for (const s of sides) {
    const x = u + s * (count * 0.515 + 0.56)
    reader(f, x, v - 0.59)
    box(x, 1.68, v - 0.085, 0.52, 0.63, 0.071, white)
    box(x, 1.74, v - 0.14, 0.39, 0.36, 0.058, green)
  }
}
function station(site: Site) {
  const { g, world, glass } = site
  const body = { p: stationPlan }
  world.obstacle({ ...body, height: 9.23 })
  level(site, 575.6, -1556.7, () => {
    // The civic hall sits obliquely to the older station axis. Its angled
    // east cheek splays into the setback of the lower white rear wing.
    const front = facade(g, 575.6, -1556.7, 0.259)
    const { box, p } = front
    screenGlass(site, front, 0, 3.37, 8.34, 0, 16.89, 12, 3)
    const rear = facade(g, 575.51, -1544.58)
    rear.box(0, 2.61, 15.63, 23.31, 5.22, 31.26, cladding, types.panel)
    rear.box(0, 5.23, 15.63, 23.74, 0.177, 31.51, white)
    rear.box(0, 7.09, 8.45, 13.02, 3.67, 16.94, 0x648082, types.curtain)
    rear.box(0, 9, 8.45, 13.33, 0.28, 17.33, white)
    const back = facade(g, 575.5, -1513.52, Math.PI)
    back.box(0, 2.34, -0.09, 19.46, 4.68, 0.37, 0x4f7375, types.curtain)
    back.box(0, 4.56, -0.94, 20.83, 0.32, 1.88, silver)
    back.sign(87, 0, 3.96, -0.39, 4.42, 0.71)
    for (const s of sides) {
      const start = p(s * 8.44, 0, 0)
      const end = rear.p(s * 6.41, 0, 0)
      const dx = end[0] - start[0],
        dz = end[2] - start[2]
      const side = facade(
        g,
        (start[0] + end[0]) / 2,
        (start[2] + end[2]) / 2,
        -Math.atan2(dz, dx) + (s < 0 ? Math.PI : 0),
      )
      const len = Math.hypot(dx, dz)
      screenGlass(site, side, 0, 0.11, 8.27, 0, len, Math.ceil(len / 1.66), 5)
      box(s * 5.73, 1.72, 0, 0.18, 3.35, 0.212, silver)
      screenGlass(site, front, s * 6.32, 0.11, 3.37, 0, 4.21, 3, 2, steel)
      box(s * 4.17, 1.69, 0, 0.19, 3.42, 0.27, silver)
      screenGlass(site, front, s * 3.68, 0.11, 3.37, 0, 1.06, 1, 1, silver)
      box(s * 7.68, 4.22, 1.13, 0.193, 8.44, 0.193, silver)
      box(s * 5.75, 4.25, 5.72, 0.25, 8.5, 0.25, white)
      const wall = facade(g, s > 0 ? 587.3 : 563.86, -1529.6, -s * halfPi)
      wall.box(0, 2.21, 0, 28.17, 4.42, 0.38, 0x628184, types.curtain)
      for (let j = -5; j <= 5; j++) wall.box(2.44 * j, 2.27, -0.207, 0.106, 4.54, 0.162, silver)
    }
    doors(site, front, 0, -0.057, 6, 3.37)
    box(0, 3.41, 0, 16.87, 0.18, 0.3, steel)
    box(0, 0.093, 1.09, 16.88, 0.075, 4.12, 0xd3d3c7, types.paving)
    box(0, 0.096, -0.59, 6.69, 0.121, 1.78, 0x73726a, types.paving)
    box(0, 8.24, 0, 16.86, 0.19, 0.24, steel)
    nameplate(g, front, -0.24, 7.19, -0.198, 6.39)
    // The underside projects well past the glass and rests on two pale
    // columns. The steel blade tapers to a fine white edge in the photograph.
    box(0, 9.31, 3.81, 22.41, 0.44, 19.8, white, types.panel)
    box(0, 9.02, 3.66, 22.16, 0.169, 19.71, 0x6d7575)
    for (const s of sides) {
      const [x, , z] = p(s * 9.06, 0, -2.7)
      g.cylinder(x, 0.02, z, 0.238, 9.12, 0xdce2df, 12)
      world.block(x, z, 0.51, 0.51, 9.1)
    }
    world.obstacle({ p: shape(front, 0, 3.81, 22.41, 19.8), height: 9.57, minHeight: 8.91 })
    for (let j = -6; j <= 6; j++) box(j * 1.65, 8.902, 3.66, 0.035, 0.075, 19.69, 0x434a4b)
    for (let j = -4; j <= 4; j++) {
      const u = j * 2.02
      box(u, 8.07, 5.21, 0.143, 0.118, 8.29, warm, types.glow)
      roofLights(g, front, u, 7.995, 5.21, 0.151, 8.32)
      if (j % 2) roofLights(g, front, u, 8.91, -3.4, 0.24, 0.24)
    }
    // Recessed ticket counter and waiting room read through the façade.
    rear.box(0, 3.1, -0.19, 12.64, 6.18, 0.52, 0x706b5b, types.glow)
    rear.box(0, 1.09, -1.13, 10.17, 0.36, 1.37, 0xddd3bf)
    rear.box(0, 0.57, -1.16, 10.08, 1.05, 1.13, 0x655139)
    for (const x of [-3.61, -1.21, 1.21, 3.61]) {
      rear.box(x, 2.02, -0.52, 2.06, 1.54, 0.29, 0x334342)
      rear.box(x, 2.85, -0.62, 2.08, 0.133, 0.29, warm, types.glow)
      rear.box(x, 1.52, -1.15, 0.64, 0.39, 0.17, 0x313636)
    }
    rear.sign(90, -2.41, 3.84, -0.55, 4.38, 0.8)
    rear.sign(95, 2.41, 3.84, -0.55, 4.38, 0.8)
    for (const u of [-5.54, 5.54]) box(u, 0.51, 4.3, 1.22, 0.37, 2.98, 0x907c62)
    for (const [dx, dz] of [
      [-8, 6],
      [7.9, 19],
      [-6, 24],
    ]) {
      rear.box(dx, 5.78, dz, 3.31, 1.04, 3.8, 0xa2a9a9, types.panel)
      const [x, , z] = rear.p(dx, 0, dz)
      g.cylinder(x, 6.32, z, 1.03, 0.15, 0x4e5657, 12)
    }
  })
  // A second, smaller glass pavilion on the east side of the passenger
  // loop connects to the eastern pedestrian subway (OSM way 59417965).
  world.obstacle({ p: eastPlan, height: 6.82 })
  level(site, 612, -1511, () => {
    const f = facade(g, 612.07, -1512.25)
    const { box } = f
    box(12.84, 1.97, 13.27, 31.52, 3.94, 0.73, 0x737f80, types.panel)
    box(13.11, 4.21, 10.06, 32.39, 0.29, 8.31, silver)
    box(18.19, 1.95, 9.16, 21.86, 3.89, 6.21, 0xbfcfce, types.panel)
    box(18.19, 1.91, 5.97, 20.81, 3.82, 0.47, 0x61818b, types.curtain)
    for (let j = 0; j <= 10; j++) box(8.19 + j * 2, 1.96, 5.59, 0.087, 3.92, 0.16, mullion)
    box(1.9, 6.74, 4.3, 10.06, 0.22, 8.87, silver)
    box(1.97, 3.26, 8.31, 10.01, 6.52, 0.43, 0x627473, types.panel)
    box(2.07, 3.53, 0.24, 11, 0.36, 3.48, 0x618586, types.curtain)
    doors(site, f, 0, -0.05, 4, 3.19)
    screenGlass(site, f, 0, 3.61, 6.63, 0, 5.9, 4, 2)
    for (const s of sides) {
      screenGlass(site, f, s * 2.57, 0.085, 3.22, 0, 0.91, 1)
      const side = facade(g, 612.07 + s * 2.97, -1508.31, -s * halfPi)
      screenGlass(site, side, 0, 0.11, 6.62, 0, 7.85, 5, 4)
      roofLights(g, f, s * 1.65, 6.56, 3.82, 0.16, 5.86)
    }
    box(5.1, 3.49, 2.48, 4.3, 6.98, 0.39, 0x668386, types.curtain)
    box(2.29, 6.65, 4.12, 0.14, 0.14, 5.92, warm, types.glow)
    f.sign(95, 0, 2.97, -0.227, 2.68, 0.45)
    for (let i = 0; i < 7; i++) box(0, 0.18 + i * 0.16, 6.73 - 0.31 * i, 4.47, 0.17, 0.39, stone)
    for (const x of [-2.1, 0.07, 2.1]) g.rod(f.p(x, 1.16, 6.73), f.p(x, 2.17, 4.8), 0.045, steel, 6)
  })
}
function light({ g, world }: Site, x: number, z: number, h: number) {
  g.cylinder(x, 0.018, z, 0.073, h, ink, 7, 0.064)
  g.cylinder(x, 0.018, z, 0.129, 0.34, steel, 7)
  for (const s of sides) {
    g.rod([x, h - 0.19, z], [x + s * 0.94, h + 0.21, z], 0.071, steel, 5)
    g.rod([x + 0.14 * s, h - 0.2, z], [x + s * 0.91, h + 0.143, z], 0.034, warm, 4, 0.034, false, types.glow)
  }
  world.block(x, z, 0.18, 0.18, h)
}
function pocket(site: Site, x: number, z: number, w: number, d: number, seed: number, sapling = false) {
  const { g, world } = site
  const rng = random(seed)
  g.box(x, 0.24, z, w, 0.44, d, cladding)
  g.box(x, 0.456, z, w - 0.36, 0.124, d - 0.35, 0x65594b)
  for (let i = 0; i < Math.ceil(w * d * 0.95); i++) {
    const px = x + (rng() - 0.5) * (w - 0.39),
      pz = z + (rng() - 0.5) * (d - 0.4)
    const c = [0x7f884a, 0x6e813e, 0x9b9855][i % 3]
    for (const s of sides)
      g.tri(
        [px - 0.16, 0.46, pz + s * 0.09],
        [px + 0.14, 0.46, pz - s * 0.13],
        [px + s * 0.09, 0.71 + rng() * 0.39, pz + 0.03],
        c,
      )
  }
  if (sapling) tree(g, x, z, 5.72, seed, false, false)
  world.block(x, z, w, d, 0.77)
}
function post(site: Site, x: number, z: number) {
  const { g, world } = site
  g.box(x, 1.73, z, 0.89, 3.45, 0.19, white)
  g.box(x, 0.31, z, 0.95, 0.62, 0.25, steel)
  for (const s of sides) {
    const f = facade(g, x, z, s < 0 ? 0 : Math.PI)
    f.sign(87, 0, 3.13, -0.12, 0.82, 0.23)
    go(g, f, 0, 2.74, -0.17, 0.244)
    f.box(0, 1.85, -0.134, 0.62, 0.63, 0.086, ink)
    f.box(0, 1.89, -0.19, 0.18, 0.31, 0.041, white)
  }
  world.block(x, z, 0.94, 0.28, 3.45)
}
function forecourt(site: Site) {
  const { g, world } = site
  // The front walk runs to the low-profile TOC drop-off. Broken bands of
  // dark pavers across the pale apron continue to the secondary building.
  g.polygon(
    {
      p: [
        [550, -1585.9],
        [590.81, -1585.3],
        [592.31, -1515.7],
        [586, -1509.6],
        [553, -1511.82],
        [552, -1556],
        [550.29, -1572.6],
      ],
    },
    0.061,
    0xe2e4df,
    types.pavers,
  )
  for (const [x, z, w, d] of [
    [574.45, -1582, 3.64, 6.47],
    [574.39, -1571.68, 3.64, 9.73],
    [570.92, -1560.28, 2.32, 3.89],
    [564, -1581.47, 4.76, 2.65],
    [581.74, -1563.39, 3.23, 4.55],
    [560.64, -1571.61, 2.8, 4.43],
    [586.44, -1579.44, 2.53, 7.32],
    [588.09, -1549, 2.04, 4.04],
  ])
    g.ground(x, z, w, d, 0.073, 0x6c6d6c, types.pavers)
  g.ground(576.11, -1531.43, 24.07, 37.76, 0.066, 0xaaa8a2, types.concrete)
  g.polygon(
    {
      p: [
        [602.02, -1514.4],
        [602.8, -1524.4],
        [604.4, -1525.2],
        [614.1, -1518.7],
        [643.4, -1518.5],
        [643.3, -1524.4],
        [648.5, -1524.1],
        [648.2, -1498.4],
        [641.3, -1498.4],
        [641.3, -1506.3],
        [619.3, -1506.3],
        [619.3, -1509.6],
        [615.1, -1509.6],
        [615.1, -1512.3],
        [609.1, -1512.2],
        [609.4, -1514.8],
      ],
    },
    0.062,
    0xcccfc7,
    types.pavers,
  )
  pocket(site, 554.32, -1579.52, 6.74, 1.63, 489)
  pocket(site, 560.76, -1572.72, 1.86, 9.9, 183)
  pocket(site, 561.92, -1561.76, 2.46, 4.2, 441)
  pocket(site, 585.92, -1567.03, 3.35, 7.38, 64, true)
  pocket(site, 589.58, -1581.37, 2.99, 4.08, 759, true)
  pocket(site, 604.83, -1519.05, 2.04, 4.04, 751)
  for (const [x, z] of [
    [562.47, -1577.43],
    [552, -1583.53],
    [589.71, -1573.52],
    [591.45, -1536.65],
    [606.01, -1514.72],
    [626.54, -1514.94],
  ])
    light(site, x, z, 5.71)
  post(site, 565.64, -1562.64)
  post(site, 606.28, -1516.27)
  for (const x of [564.93, 589.85]) {
    bench(g, x, -1579.37, halfPi)
    world.block(x, -1579.37, 0.48, 2.16)
  }
  for (let j = 0; j < 4; j++) {
    const x = 584.38 + j * 1.17
    g.rod([x, 0.08, -1584.72], [x, 0.93, -1584.72], 0.041, steel, 6)
    g.rod([x, 0.93, -1584.72], [x, 0.93, -1583.23], 0.041, steel, 6)
    g.rod([x, 0.93, -1583.23], [x, 0.08, -1583.23], 0.041, steel, 6)
  }
  world.block(586.11, -1583.98, 3.56, 1.56, 0.95)
  for (let i = 0; i <= 7; i++) {
    const x = 608.66 + i * 2.23
    g.cylinder(x, 0.063, -1516.28, 0.077, 1.04, silver, 7)
    g.cylinder(x, 0.83, -1516.28, 0.088, 0.1, 0xba2426, 7)
    world.block(x, -1516.28, 0.15, 0.15, 1.1)
  }
}

// Compact numerals on the passenger side of the platform flags.
function bayNumber(f: Face, n: number, x: number, h: number, v: number) {
  const digits = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
  const text = String(n)
  for (const [j, d] of [...text].entries()) {
    const u = x + (j - (text.length - 1) * 0.5) * 0.234
    for (const [k, [a, b, w, y]] of [
      [0, 2, 2, 0.38],
      [1, 1, 0.38, 2],
      [1, -1, 0.38, 2],
      [0, -2, 2, 0.38],
      [-1, -1, 0.38, 2],
      [-1, 1, 0.38, 2],
      [0, 0, 2, 0.38],
    ].entries()) {
      if (digits[Number(d)].includes('abcdefg'[k]))
        f.box(u + a * 0.073, h + b * 0.09, v, w * 0.075, y * 0.094, 0.021, white)
    }
  }
}
function busBays(site: Site) {
  const { g, world } = site
  // Service way 1025726555, pedestrian ways 1026257288 and 1304930224.
  // The north curb follows the inset bay edges rather than a straight line.
  const loop: Point[] = [
    [366.2, -1581.9],
    [366.7, -1573.2],
    [369.7, -1516.9],
    [371.5, -1510.2],
    [374, -1506.7],
    [379.4, -1504.2],
    [585.5, -1503],
    [590.1, -1505.6],
    [594.2, -1509],
    [596.5, -1513.3],
    [597.3, -1518.1],
    [597.4, -1527.4],
  ]
  const bays: Point[] = [
    [391, -1510.1],
    [414.3, -1510.7],
    [436.1, -1510.7],
    [451.9, -1510.2],
    [471.4, -1510.4],
    [491.8, -1510.7],
    [512, -1511],
    [530.2, -1510.2],
    [550.8, -1510.5],
    [572.1, -1510.2],
  ]
  const curb: Point[] = [[376.31, -1509.29]]
  for (const [x, z] of bays) curb.push([x - 5, z + 2.66], [x + 1.27, z + 1.47], [x + 3.2, z + 2.47])
  curb.push([581, -1507.76], [585, -1509.52])
  g.path(loop, 10.56, 0.041, 0x959694, types.concrete)
  g.polygon({ p: [...curb, [588.1, -1516.71], [376.52, -1516.48]] }, 0.07, 0xc5c7c3, types.concrete)
  g.path(curb, 0.166, 0.09, safety)
  for (const [i, [x, z]] of bays.entries()) {
    const id = i + 2
    const go = id < 4 || id > 7
    const f = facade(g, x, z, Math.PI)
    const c = go ? green : 0xeb6428
    level(site, x, z, () => {
      f.box(0, 1.524, 0, 0.11, 3.04, 0.11, steel)
      f.box(0, 2.89, 0, 0.72, 1.08, 0.14, ink)
      f.box(0, 3.23, -0.07, 0.715, 0.31, 0.034, c)
      bayNumber(f, id, 0, 2.76, -0.098)
      f.sign(go ? 38 : 33, 0, 3.24, -0.139, 0.681, 0.23)
      // Cantilevered waiting canopy with a glazed windbreak at one end.
      f.box(4.46, 3.35, 0.88, 8.36, 0.21, 2.94, 0xb4c4c4)
      f.box(4.46, 3.25, -0.57, 8.44, 0.25, 0.12, steel)
      f.box(4.46, 3.03, 1.63, 8.48, 0.16, 0.21, steel)
      for (const u of [1.02, 7.97]) {
        f.box(u, 1.64, 1.83, 0.12, 3.28, 0.16, mullion)
        f.box(u, 3.11, 0.91, 0.11, 0.15, 2.76, mullion)
      }
      screenGlass(site, f, 4.57, 0.21, 2.97, 1.72, 6.9, 3, 1, steel)
      f.box(4.55, 1.24, 1.63, 6.81, 0.047, 0.12, silver)
      f.box(4.55, 0.51, 0.95, 3.59, 0.129, 0.48, silver)
      for (const u of [3.05, 6.05]) f.box(u, 0.27, 0.96, 0.091, 0.58, 0.47, steel)
      f.box(7.38, 0.56, 0.58, 0.49, 1.06, 0.51, 0x393f43)
      f.box(7.38, 1.11, 0.58, 0.55, 0.16, 0.58, 0x4a6168)
      roofLights(g, f, 4.56, 3.23, 0.37, 3.55, 0.11)
    })
    world.block(x, z, 0.16, 0.16, 3.49)
    world.block(x - 4.61, z - 1.21, 7.1, 1.09, 2.88)
  }
  for (const [x, z] of [
    [375.61, -1512.14],
    [368.31, -1573.47],
    [590.41, -1502.53],
  ]) {
    const f = facade(g, x, z, Math.PI)
    f.box(0, 1.77, 0, 0.13, 3.5, 0.12, steel)
    f.sign(94, 0, 3.12, -0.19, 1.83, 0.51)
    world.block(x, z, 0.21, 0.21, 3.5)
  }
  // Route 21 and MiWay route 28, eastbound with the right doors at the curb.
  bus(g, world, 522.99, -1506.05, -halfPi, 91)
  bus(g, world, 445.81, -1506.16, -halfPi, 92)
  for (const [x, z] of [
    [396, -1504],
    [454, -1503.67],
    [524, -1503.22],
    [580, -1503.04],
  ]) {
    g.ground(x, z + 2.14, 2.14, 0.21, 0.086, white, types.lines)
    g.tri([x + 1.02, 0.087, z + 1.62], [x + 1.02, 0.087, z + 2.67], [x + 1.87, 0.087, z + 2.17], white)
  }
  // Passenger pick-up loop and long crosswalks east of the station.
  const pickup: Point[] = [
    [640.8, -1575.8],
    [640.8, -1526.9],
    [612.1, -1526.7],
    [612.1, -1571],
    [640.8, -1575.8],
  ]
  g.path(pickup, 8.07, 0.043, asphalt, types.road)
  g.ground(626.62, -1550.46, 18.54, 32.01, 0.047, 0xb5b8ae, types.concrete)
  g.ground(626.62, -1550.46, 7.69, 25.46, 0.063, 0x859557, types.lawn)
  for (const z of [-1557.6, -1540.15]) {
    tree(g, 626.91, z, 5.78, Math.round(-z), false, false)
    world.block(626.91, z, 0.34, 0.34, 4.7)
  }
  light(site, 626.9, -1549.32, 7.69)
  for (const s of sides) {
    const x = 626.42 + 8.02 * s
    for (let i = 0; i <= 5; i++) g.ground(x, -1565 + i * 5.97, 2.35, 0.129, 0.088, white, types.lines)
    for (let i = 0; i < 4; i++)
      g.ground(x - 1.34 * s, -1562.03 + i * 5.97, 0.12, 5.97, 0.088, white, types.lines)
    const rng = random(s + 33)
    parked(g, x, -1549.96 + s * 6, 0.088, s === 1 ? 0 : Math.PI, rng)
    world.block(x, -1549.96 + s * 6, 1.95, 4.54, 1.71)
  }
  const f = facade(g, 624, -1517.33)
  f.box(0, 1.56, 0, 0.14, 3.12, 0.142, steel)
  f.sign(93, 0, 2.76, -0.22, 3.12, 0.49)
  for (const [x, z, w] of [
    [597.41, -1518.13, 9.63],
    [555.23, -1599.63, 7.61],
    [656, -1596.88, 7.07],
    [641.22, -1584.88, 8.34],
  ]) {
    const across = x === 555.23 || x === 656
    for (let i = -4; i <= 4; i++)
      g.ground(
        x + (across ? i * 0.48 : 0),
        z + (across ? 0 : i * 0.48),
        across ? 0.189 : w,
        across ? w : 0.189,
        0.084,
        safety,
        types.lines,
      )
  }
  for (let i = 0; i <= 26; i++)
    g.ground(538.16 + i * 0.57, -1588.5, 0.187, 3.66, 0.081, safety, types.lines, 0.097)
}
function skybridge(site: Site) {
  const { g, world } = site
  // The steel bridge aligns with OSM 1304930234, from the garage stair
  // tower to the train platform. Maintain clearance over both running lines.
  const x = 543.77,
    z = -1493.06,
    length = 34.7
  const y = 9.58
  const path = facade(g, x, z)
  level(site, x, -1482, () => {
    path.box(0, y - 0.34, 0, 4.06, 0.68, length, 0x8b989e, types.panel)
    path.box(0, y + 3.26, 0, 4.18, 0.36, length, white)
    path.box(0, y + 3.46, 0, 4.08, 0.11, length, 0x81898a, types.roofing)
    for (const s of sides) {
      const side = facade(g, x + s * 1.86, z, halfPi)
      screenGlass(site, side, 0, y, y + 3.16, 0, length, 22, 1, steel)
      side.box(0, y + 0.94, 0, length, 0.062, 0.18, silver)
      side.box(0, y + 2.97, 0, length, 0.16, 0.22, steel)
      for (let j = 0; j < 11; j++) {
        const k = -length * 0.5 + (j * length) / 11,
          next = k + length / 11
        g.rod(side.p(k, y + 0.04, 0), side.p(next, y + 3.03, 0), 0.049, steel, 4)
      }
    }
    for (let i = 0; i < 8; i++) roofLights(g, path, 0, y + 3.03, -15.15 + i * 4.33, 0.17, 2.57)
    // Lift shaft and stair landing at the platform end.
    g.box(549.63, 6.61, -1474.25, 5.23, 13.07, 3.18, 0x739097, 0, types.curtain)
    g.box(546.89, 13.18, -1474.22, 11.61, 0.49, 4.33, white)
    for (const s of sides) {
      const face = facade(g, 544.05, -1474.18 + s * 1.88)
      screenGlass(site, face, 0, 0.31, y + 3.31, 0, 5.8, 4, 4)
      for (const h of [3.14, 6.23, y]) face.box(0, h, 0, 5.86, 0.19, 0.38, silver)
    }
    g.box(544.29, y - 0.2, -1474.17, 5.71, 0.48, 3.76, stone)
    // Glass stair enclosure descending to the west side of the platform.
    const rise = y - 0.41
    const start = 523.81,
      span = 17.37
    for (let i = 0; i <= 48; i++) {
      g.box(start + (i * span) / 48, 0.27 + (i * rise) / 48, -1474.22, span / 48 + 0.011, 0.21, 3.16, stone)
    }
    for (const s of sides) {
      const at = (i: number, h: number): V => [
        start + (i * span) / 8,
        0.38 + (i * rise) / 8 + h,
        -1474.22 + s * 1.63,
      ]
      pane(site.glass, [at(0, 0), at(8, 0), at(8, 3.13), at(0, 3.13)], skyGlass)
      g.rod(at(0, 1.1), at(8, 1.1), 0.059, silver, 5)
      g.rod(at(0, -0.2), at(8, -0.2), 0.171, steel, 5)
      g.rod(at(0, 3.09), at(8, 3.09), 0.159, silver, 5)
      for (let i = 0; i <= 8; i++) g.rod(at(i, 0), at(i, 3.1), 0.069, steel, 5)
    }
    for (const [a, h, b] of [
      [0.11, 0.01, 0x8b9293],
      [3.52, 3.51, white],
    ]) {
      g.quad(
        [start, a, -1475.93],
        [start, a, -1472.51],
        [start + span, rise + h, -1472.51],
        [start + span, rise + h, -1475.93],
        b,
      )
    }
    for (const u of [531, 539, 544]) {
      const h = 0.32 + rise * Math.min(1, (u - start) / span)
      g.box(u, h / 2, -1474.22, 0.42, h, 2.99, stone)
    }
  })
  world.obstacle({ p: shape(path, 0, 0, 4.08, length), minHeight: y - 0.74, height: y + 3.57 })
  world.block(546.85, -1474.22, 11.72, 3.83, 13.42)
  world.block(532.47, -1474.22, 17.34, 3.55, 11.93)
}
function platform(site: Site) {
  const { g, world } = site
  // Train platform 59417827. Keep walking-height paving continuous with
  // the graded station surface. The end ramp leads to Hurontario Street.
  for (let i = 0; i < 79; i++) {
    const x = (k: number) => 380.67 + (314.96 * k) / 79
    const pt = (k: number, v: number, y = 0.375): V => [x(k), y, centreZ(x(k)) + v]
    const strip = (a: number, b: number, c: number, h: number) => {
      g.quad(pt(i, a, h), pt(i + 1, a, h), pt(i + 1, b, h), pt(i, b, h), c)
    }
    strip(3.59, 4.13, safety, 0.376)
    strip(4.13, 4.28, white, 0.377)
    strip(4.28, 12.16, 0xbfc2bd, 0.375)
    for (const z of [3.59, 12.16]) g.quad(pt(i, z, 0.051), pt(i + 1, z, 0.051), pt(i + 1, z), pt(i, z), stone)
  }
  for (let i = 0; i < 101; i++) {
    const x = 381.38 + i * 3.08,
      z = -1470.37 - Math.max(0, 431 - x) * 0.026
    g.quad([x, 0.196, z], [x + 3.08, 0.196, z], [x + 3.08, 1.99, z], [x, 1.99, z], steel, types.fence, 3, 1.8)
    if (i % 8 === 3) light(site, x, z - 0.3, 6.21)
    if (i % 13 === 5) {
      const f = facade(g, x, z - 0.08)
      f.box(0, 1.81, 0, 0.12, 3.29, 0.16, steel)
      f.sign(87, 0, 2.83, -0.14, 3.56, 0.63)
      world.block(x, z - 0.09, 0.16, 0.19, 3.42)
    }
  }
  world.block(536.48, -1470.37, 311.36, 0.13, 1.95)
  for (const [x, z] of [
    [475.8, -1475.5],
    [562.2, -1475.5],
    [577.9, -1475.5],
    [686.8, -1473.2],
  ]) {
    const f = facade(g, x, z)
    level(site, x, z, () => {
      f.box(0, 3.47, 0, 6.73, 0.24, 2.91, white)
      f.box(0, 3.59, 0, 6.87, 0.12, 3.05, steel)
      screenGlass(site, f, 0, 0.29, 3.34, 1.06, 6.4, 5, 1, silver)
      for (const s of sides)
        screenGlass(site, facade(g, x + s * 3.1, z, halfPi), 0, 0.27, 3.38, 0, 2.26, 2, 1, steel)
      f.box(0, 0.61, 0.51, 4.73, 0.13, 0.46, silver)
      for (const i of [-2, 0, 2]) f.box(i, 0.39, 0.51, 0.109, 0.47, 0.37, steel)
      roofLights(g, f, 0, 3.33, 0, 3.24, 0.154)
    })
    world.block(x, z + 0.66, 6.33, 0.79, 3.6)
  }
  for (const x of [453.2, 610.6]) {
    const f = facade(g, x, -1474.73)
    level(site, x, -1474.73, () => {
      f.box(0, 3.51, 0, 10.14, 0.19, 4.23, steel)
      f.box(0, 3.77, 0, 10.38, 0.38, 4.34, silver, types.panel)
      f.box(0, 1.68, 1.79, 9.84, 3.31, 0.34, 0x516a70, types.curtain)
      screenGlass(site, f, 0, 0.28, 3.37, -1.8, 9.52, 7, 2)
      f.box(0, 0.24, 0, 9.08, 0.081, 3.4, ink)
      for (const s of sides) {
        f.box(s * 4.49, 1.82, 0, 0.27, 3.09, 3.68, 0x47565b)
        f.box(s * 4.51, 1.53, 0, 0.35, 2.68, 2.57, 0x93a3a3, types.curtain)
        g.rod(f.p(s * 4.2, 1.13, 0.1), f.p(s * 1.4, 0.33, 0.1), 0.055, silver, 6)
      }
      f.sign(95, 0, 3.07, -1.93, 3.71, 0.46)
    })
    world.block(x, -1474.73, 9.71, 3.68, 4.01)
  }
  skybridge(site)
}

// Position the Galt Subdivision in the streamed tile. Away from the bridges
// the graded terrain already supplies the fall of about 1.1% toward Dixie.
function centreZ(x: number) {
  if (x < 19.5) return -1482.5
  if (x < 238.5) return -1482.5
  if (x < 769.5) return -1482.5 + (0.5 * (x - 238.5)) / 531
  return -1482 + Math.max(0, x - 813) * 0.00122
}
function railBridge(site: Site, left: number, right: number, z: number) {
  const { g, world } = site
  const x = (left + right) * 0.5,
    span = right - left
  // Sample the two abutments and use a fixed foundation on the street
  // below. Add the longitudinal fall once for every elevated vertex.
  const low = elevation(x, z)
  const a = elevation(left, z) - low,
    b = elevation(right, z) - low,
    h = (a + b) * 0.5
  const first = g.positions.length
  g.box(x, h - 0.26, z, span, 0.39, 9.56, 0x858781)
  for (const s of sides) {
    const v = z + s * 4.61
    g.box(x, h + 0.083, v, span, 0.68, 0.32, 0x9c9c94)
    g.box(x, h - 0.85, v, span, 0.99, 0.15, 0x515850)
    for (const k of [-1.36, -0.43]) g.box(x, h + k, v, span, 0.162, 0.42, 0x565c58)
    for (let i = 0; i < Math.ceil(span / 1.97); i++) {
      const u = left + i * 1.97
      g.box(u, h - 0.89, v, 0.12, 1.18, 0.42, 0x666e67)
      g.box(u, h + 0.91, v, 0.062, 1.24, 0.083, steel)
    }
    for (const y of [0.97, 1.51]) g.box(x, h + y, v, span, 0.079, 0.097, steel)
    // Locate the centre lines and flangeways over the same sleepers
    // used on the approaches. The bridge does not follow the road surface.
    g.box(x, h + 0.098, z + s * 2, span, 0.241, 3.62, 0x706d64)
    for (const t of sides) g.box(x, h + 0.258, z + s * 2 + t * 0.7175, span, 0.128, 0.103, 0x9fa5a5)
    for (let u = left + 0.29; u < right; u += 0.69) g.ground(u, z + s * 2, 0.247, 2.84, h + 0.234, 0x494944)
  }
  for (const u of [-3.18, -1.04, 1.04, 3.18]) g.box(x, h - 0.9, z + u, span, 0.95, 0.48, 0x63625d)
  for (let i = 3; i < span - 1; i += 3.5) g.box(left + i, h - 0.93, z, 0.15, 0.73, 8.96, 0x5f605c)
  for (let i = first; i < g.positions.length; i += 3)
    g.positions[i + 1] += ((g.positions[i] - x) * (b - a)) / span
  g.foundation(first, x, z)
  // The collision volume starts above passing cars and the LRT platform.
  world.obstacle({
    p: shape(facade(g, x, z), 0, 0, span, 9.54),
    height: h + 1.56,
    minHeight: Math.max(2.96, h - 1.48),
  })
  for (const end of [left, right]) {
    const sign = end === left ? 1 : -1
    const high = elevation(end, z)
    const u = end + sign * 1.4
    const top = high - 0.26
    for (const s of sides) {
      const point = (i: number, y: number): V => {
        const q = u + sign * 0.12 * i,
          v = z + s * (i ? 4.82 : 0)
        return [q, y ? top - elevation(q, v) : -0.18, v]
      }
      g.quad(point(0, 0), point(1, 0), point(1, 1), point(0, 1), 0xa9a59a, types.concrete, 4.82, 5.67)
    }
    world.block(u, z, 0.41, 9.54, 4.66)
  }
}
function stairAccess(site: Site, x0: number, x1: number, z: number) {
  const { g } = site
  const hi = elevation(x0, z),
    lo = elevation(x1, z)
  const n = Math.min(26, Math.max(6, Math.ceil((hi - lo) / 0.174)))
  const at = (t: number, y: number, v: number): V => {
    const x = x0 + ((x1 - x0) * t) / n
    return [x, hi + ((lo - hi) * Math.floor(t)) / n - elevation(x, z + v) + y, z + v]
  }
  for (let i = 0; i < n; i++) {
    const step = (hi - lo) / n
    g.quad(
      at(i, 0.095, -1.26),
      at(i, 0.095, 1.26),
      at(i + 1, 0.095 + step, 1.26),
      at(i + 1, 0.095 + step, -1.26),
      0xa5a49e,
    )
    g.quad(
      at(i + 1, 0.095, -1.26),
      at(i + 1, 0.095, 1.26),
      at(i + 1, 0.095 + step, 1.26),
      at(i + 1, 0.095 + step, -1.26),
      0x817f78,
    )
  }
  for (const s of sides) {
    const side = s * 1.25
    g.rod(at(0, 1.12, side), at(n, 1.12, side), 0.047, steel, 6)
    for (let i = 0; i <= n; i += 3) g.rod(at(i, 0.061, side), at(i, 1.12, side), 0.039, steel, 5)
  }
}
function rail(site: Site) {
  const { g } = site
  for (const [a, b] of [
    [0, 210.5],
    [238.5, 769.5],
    [813, 1000],
  ]) {
    for (const s of sides) {
      // Each transverse section is only four metres long. Sample the
      // track at the same stations as the fine terrain grid so the ballast
      // crown and rail heads can share the exact longitudinal grade.
      const strip = (x: number, t: number, v: number, h: number, w: number, k: number, c: number) => {
        const p = (u: number, d: number, y: number): V => [u, y, centreZ(u) + s * 2 + d]
        g.quad(p(x, v, h), p(t, v, h), p(t, w, k), p(x, w, k), c)
      }
      for (let x = a; x < b; x += 4) {
        const t = Math.min(x + 4, b)
        strip(x, t, -1.39, 0.224, 1.39, 0.224, 0x706d64)
        for (const side of sides) {
          const r = side * 0.7175
          strip(x, t, side * 1.39, 0.224, side * 1.91, 0.019, 0x5b5854)
          strip(x, t, r - 0.098, 0.248, r + 0.098, 0.248, 0x4c4f4c)
          strip(x, t, r - 0.05, 0.292, r + 0.05, 0.292, 0xc2c3bb)
        }
      }
      for (let x = a + 0.21; x < b; x += 0.69) g.ground(x, centreZ(x) + s * 2, 0.238, 2.86, 0.238, 0x494742)
    }
  }
  railBridge(site, 210.5, 238.5, -1482.5)
  railBridge(site, 769.5, 813, -1482)
  stairAccess(site, 762.64, 771.4, -1465.25)
  stairAccess(site, 764.29, 769.49, -1497.24)
  // Protective fence on the service road side of the railway.
  for (let i = 0; i < 130; i++) {
    const x = 372 + 3 * i
    const v = centreZ(x) - 6.23
    g.quad([x, 0.044, v], [x + 3, 0.044, v], [x + 3, 1.88, v], [x, 1.88, v], steel, types.fence, 3, 1.8)
    if (i % 3 === 0) g.box(x, 0.96, v, 0.09, 1.91, 0.094, steel)
  }
  site.world.block(567, -1488.46, 390, 0.17, 1.91)
}

// The Hazel McCallion Line is marked under construction. Trace each track
// separately through the platform flare. Do not place a passenger tram here.
function lrt(site: Site) {
  const { g, world } = site
  const west: Point[] = [
    [757.54, -2000],
    [761.4, -1924.3],
    [764.1, -1873.7],
    [767.6, -1812.8],
    [769.5, -1758],
    [772.1, -1712.3],
    [776.1, -1622.4],
    [780.4, -1582.3],
    [788.4, -1509],
    [789.1, -1491.7],
    [792.8, -1456.7],
    [793.6, -1416.9],
    [795.2, -1295],
    [800.9, -1175.1],
    [804.46, -1100],
  ]
  const east: Point[] = [
    [761.09, -2000],
    [764.8, -1924.1],
    [775.2, -1747.3],
    [777.3, -1712],
    [782.6, -1621.9],
    [786.5, -1582.4],
    [796.7, -1494.1],
    [798.5, -1458.9],
    [799.7, -1295],
    [808.21, -1100],
  ]
  for (const p of [west, east]) {
    g.path(p, 3.25, 0.061, 0xa9aba7, types.concrete)
    g.path(p, 1.805, 0.068, 0x5f6668)
    g.path(p, 1.575, 0.074, 0xc1c6c4)
    g.path(p, 1.32, 0.081, 0xa4a6a2, types.concrete)
  }
  // The widened track bed beneath the road overpass is entirely paved.
  g.polygon(
    {
      p: [
        [778.82, -1611.18],
        [789.47, -1509.08],
        [792.94, -1456.81],
        [794.08, -1416.88],
        [795.58, -1295],
        [799.68, -1295],
        [798.48, -1458.91],
        [796.67, -1494.1],
        [786.5, -1582.4],
        [783.7, -1611.1],
      ],
    },
    0.051,
    0xa1a4a1,
    types.concrete,
  )
  const p: Point[] = [
    [790.4, -1501],
    [794.1, -1439.3],
    [798.4, -1439.6],
    [794.7, -1501.3],
  ]
  world.obstacle({ p, height: 0.37 })
  g.polygon({ p }, 0.37, cladding, types.concrete, 0)
  const f = facade(g, 794.4, -1470.25, 0.0598)
  for (const s of sides) {
    const a = s * 30.96
    g.quad(
      f.p(-2.04, 0.374, a),
      f.p(2.04, 0.374, a),
      f.p(1.51, 0.081, a + 3.61 * s),
      f.p(-1.51, 0.081, a + 3.61 * s),
      stone,
    )
    for (const u of [-0.56, 0.56]) {
      f.box(u, 0.75, a, 0.079, 1.45, 0.081, steel)
      f.box(u, 1.16, a, 0.16, 0.29, 0.144, safety)
    }
    f.box(0, 1.12, a, 2.79, 0.176, 0.11, 0xdb6d2f)
  }
  for (const s of sides) f.box(s * 1.91, 0.394, 0, 0.27, 0.038, 61.23, safety)
  for (const t of [-22, -10, 6.72, 16.54, 26.1]) {
    const [x, , z] = f.p(0, 0, t)
    f.box(0, 2.13, t, 0.18, 3.52, 0.21, steel)
    if (t > 0) {
      f.box(0, 3.86, t, 3.46, 0.22, 8.99, steel)
      f.box(0, 4.01, t, 3.51, 0.14, 9.14, silver)
      f.box(0, 1.57, t - 0.54, 0.16, 2.39, 4.09, 0x719598, types.curtain)
      for (const s of sides) facade(g, x, z, -s * halfPi).sign(96, 0, 2.89, -0.19, 3.41, 0.63)
    }
    for (const u of [-1.79, 1.79]) {
      f.box(u, 0.88, t, 0.43, 1.13, 0.43, 0xe06932)
      for (const y of [0.72, 1.14]) f.box(u, y, t, 0.45, 0.14, 0.45, white)
    }
  }
  // Track support standards on the centre reservation, broken at intersections.
  function along(line: Point[], z: number) {
    const i = line.findIndex((p) => p[1] > z)
    const [x, a] = line[i - 1],
      [y, b] = line[i]
    return x + ((y - x) * (z - a)) / (b - a)
  }
  let prior: V[] = []
  for (const z of [
    -1978, -1935, -1892, -1850, -1810, -1761, -1701, -1653, -1609, -1563, -1526, -1499, -1468, -1442, -1398,
    -1351, -1307, -1261, -1215, -1169, -1123,
  ]) {
    const l = along(west, z),
      r = along(east, z)
    const mid = (l + r) * 0.5
    const h = Math.min(6.1, 4.01 + Math.max(0, Math.abs(z + 1482) - 19) * 0.065)
    g.cylinder(mid, 0.034, z, 0.104, h + 0.88, steel, 6, 0.078)
    g.box(mid, h + 0.3, z, r - l + 1.16, 0.125, 0.126, steel)
    world.block(mid, z, 0.21, 0.21, h + 0.86)
    const wire: V[] = [
      [l, h, z],
      [r, h, z],
    ]
    if (prior.length)
      for (const k of [0, 1]) {
        g.rod(prior[k], wire[k], 0.022, ink, 4, 0.022, false)
        g.rod(wire[k], [wire[k][0], h + 0.3, z], 0.024, steel, 4)
      }
    prior = wire
  }
}

// A stationary westbound Milton consist. The profile changes at each level
// of the BiLevel cars. A raised centre deck clears the paired bogies.
function bogies(g: Batch, x: number, z: number, l: number) {
  for (const side of sides) {
    const a = x + side * l
    g.box(a, 0.827, z, 4.26, 0.48, 2.61, 0x292b2d)
    for (const d of sides) {
      for (const s of sides) {
        const p = (u: number, y: number): V => [a + d * 1.19 + u, y, z + s * 1.32]
        g.quad(p(-0.477, 0.283), p(0.477, 0.283), p(0.477, 1.237), p(-0.477, 1.237), ink, types.tyre)
      }
    }
  }
}
function cab(site: Site, x: number, z: number, loco: boolean, number: number) {
  const { g } = site
  const f = facade(g, x, z, loco ? halfPi : -halfPi)
  const { box, p } = f
  const profile = [
    [0.87, 1.37, 0.12],
    [1.67, 1.52, 0],
    [2.95, 1.54, 0.06],
    [4.21, 1.41, 0.37],
    [4.63, 1.2, 0.69],
    [4.91, 0.66, 1.12],
  ]
  const frame = (i: number, j: number): V => {
    const [h, w, d] = profile[i]
    return p((w * j) / 3, h, d + 0.31 * (j / 3) ** 4)
  }
  for (let i = 0; i < 5; i++) {
    for (let j = -3; j < 3; j++) {
      g.quad(frame(i, j), frame(i, j + 1), frame(i + 1, j + 1), frame(i + 1, j), white)
    }
    for (const s of sides)
      g.quad(
        frame(i, s * 3),
        frame(i + 1, s * 3),
        p(s * profile[i + 1][1], profile[i + 1][0], 2.03),
        p(s * profile[i][1], profile[i][0], 2.03),
        white,
      )
  }
  box(0, 0.57, 0.43, 2.76, 0.48, 0.5, ink)
  box(0, 0.77, -0.23, 0.43, 0.28, 0.59, 0x784e39)
  box(0, 1.04, 0.09, 2.63, 0.14, 0.29, steel)
  const panels = loco ? 4 : 2
  for (let i = 0; i < panels; i++) {
    const point = (d: number, y: number): V => {
      const t = -1 + (2 * (i + d)) / panels
      return p(t * (1.36 - 0.09 * y), 2.9 + y * 1.36, -0.037 + y * 0.31 + 0.271 * t ** 4)
    }
    g.quad(point(0.03, 0), point(0.97, 0), point(0.97, 1), point(0.03, 1), 0x233343, types.smoked, 1, 0.93)
  }
  for (const s of sides) {
    for (const [u, h] of [
      [0.144, 2.58],
      [0.99, 1.61],
      [1.21, 1.66],
    ]) {
      g.rod(p(s * u, h, 0), p(s * u, h, -0.112), 0.127, ink, 8)
      g.rod(p(s * u, h, -0.119), p(s * u, h, -0.148), 0.091, u > 1 ? 0xd0472c : warm, 8)
    }
    box(s * 0.75, 2.6, -0.062, 0.76, 0.41, 0.07, ink)
    bayNumber(f, number, s * 0.75, 2.61, -0.12)
    g.rod(p(s * 0.32, 4.81, 0.22), p(s * 0.32, 4.81, 1.21), 0.145, silver, 8, 0.07)
  }
  go(g, f, 0, loco ? 1.87 : 1.79, -0.158, 0.624)
}
export function railcar(
  site: Site,
  x: number,
  l: number,
  loco: boolean,
  cabEnd: boolean,
  old = false,
  z = centreZ(x) + 2,
  number = loco ? 668 : 322,
) {
  const { g } = site
  const a = x - l / 2 + (loco ? 1.95 : 0),
    b = x + l / 2 - (cabEnd ? 1.95 : 0)
  const bot = old ? 0x197254 : lime,
    top = old ? 0x28735d : 0x4a883f
  const h1 = loco ? 1.13 : 0.89
  const profile = [
    [0.69, h1, ink, 1.41, 1.5],
    [h1, 1.86, bot, 1.5, 1.519],
    [1.86, 2.89, white, 1.519, 1.52],
    [2.89, 4.26, top, 1.52, 1.48],
    [4.26, 4.67, top, 1.48, 1.19],
    [4.67, 4.91, white, 1.19, 0.72],
  ]
  for (const s of sides) {
    for (const [lo, hi, c, w, r] of profile) {
      g.quad([a, lo, z + s * w], [b, lo, z + s * w], [b, hi, z + s * r], [a, hi, z + s * r], c)
    }
    const side = facade(g, x, z + s * 1.519, s > 0 ? Math.PI : 0)
    const { box, p } = side
    const window = (u: number, y: number, w: number, h: number) => {
      g.quad(
        p(u - w / 2, y - h / 2, -0.026),
        p(u + w / 2, y - h / 2, -0.026),
        p(u + w / 2, y + h / 2, -0.026),
        p(u - w / 2, y + h / 2, -0.026),
        0x263849,
        types.smoked,
        1,
        1,
      )
    }
    if (loco) {
      for (let i = -4; i <= 4; i++) window(i * 1.62, 3.91, 1.42, 0.37)
      for (const t of sides) for (let i = 0; i < 4; i++) window(5.67 * t, 3.04 + i * 0.13, 3.19, 0.076)
      box(0, 0.88, 0.92, 10.86, 1.07, 1.13, 0x292e31)
    } else {
      for (let j = -5; j <= 5; j++) window(j * 1.36, 3.63, 1.01, 0.77)
      for (let j = -3; j <= 3; j++) window(j * 1.32, 1.317, 1.08, 0.74)
      for (const t of sides) {
        const u = t * 5.94
        for (let j = 0; j < 3; j++) window(t * (7.61 + j * 1.36), 2.29, 0.91, 0.73)
        box(u, 1.57, -0.022, 1.43, 2.13, 0.064, steel)
        for (const k of sides) {
          box(u + k * 0.344, 1.57, -0.061, 0.634, 2.06, 0.034, white)
          box(u + k * 0.344, 1.92, -0.084, 0.417, 0.914, 0.044, 0x30464d)
          box(u + k * 0.344, 1.01, -0.085, 0.631, 0.711, 0.04, bot)
        }
        box(u, 0.497, -0.073, 1.52, 0.104, 0.28, steel)
      }
    }
    if (!old) go(g, side, 0, 2.39, -0.052, 0.723)
  }
  g.ground((a + b) * 0.5, z, b - a, 1.47, 4.91, cladding)
  for (const t of [a, b]) g.box(t, 2.67, z, 0.133, 3.88, 2.92, steel)
  g.box(x, 0.795, z, l, 0.39, 1.7, ink)
  g.box(x + l / 2, 2.39, z, 0.67, 2.46, 1.41, ink)
  bogies(g, x, z, l * 0.359)
  if (loco || cabEnd) cab(site, loco ? x - l * 0.5 : x + l * 0.5, z, loco, number)
  if (loco) {
    for (const t of [-3, -0.44, 2.13]) g.cylinder(x + t, 4.9, z, 0.651, 0.137, ink, 9)
    g.box(x + 6.95, 4.98, z, 3.46, 0.26, 1.86, silver)
  }
}
function commuterTrain(site: Site) {
  const start = 401.17,
    loco = 21.86,
    coach = 25.91
  railcar(site, start + loco / 2, loco, true, false)
  for (let i = 0; i < 9; i++)
    railcar(
      site,
      start + loco + 0.47 + i * (coach + 0.47) + coach / 2,
      coach,
      false,
      i === 8,
      i === 3 || i === 6,
    )
  site.world.block(530.4, -1480.21, 259.11, 3.24, 5.14)
}

// The adjacent brick towers on Hillcrest Avenue frame the west exit.
// Heights are NRCan DSM medians over the footprints (parapets and central
// service enclosures use the upper percentiles rather than the OSM defaults).
function neighbours({ g, world }: Site) {
  const tower = [
    { x: 312.61, z: -1552.91, h: 59.9, roof: 65.62, angle: 0.024, w: 20.69, l: 79.82 },
    { x: 334.11, z: -1681.21, h: 60.5, roof: 66.33, angle: 0.024, w: 21.18, l: 79.98 },
    { x: 406.63, z: -1643.45, h: 59.1, roof: 64.72, angle: 0.023, w: 20.98, l: 79.87 },
  ]
  for (const { x, z, h, roof, angle, w, l } of tower) {
    const f = facade(g, x, z, -angle),
      { box, p } = f
    const i = g.positions.length
    box(0, h / 2, 0, w, h, l, 0x9e6250, types.brick)
    box(0, h + 0.14, 0, w + 0.46, 0.28, l + 0.45, 0x9b9d9d)
    box(0, h + (roof - h) / 2, 0, w - 4, roof - h, 31, 0x865342, types.brick)
    box(0, roof, 0, w - 3.86, 0.23, 31.21, stone)
    for (const s of sides) {
      // Set the blue-green bay windows proud of the brick piers.
      for (const t of [-33.3, -20, -6.67, 6.67, 20, 33.3]) {
        box(s * w * 0.5, h * 0.5, t, 2.37, h - 0.15, 6.19, 0x486565, types.curtain)
        for (const u of [-2.9, 2.9]) box(s * (w * 0.5 + 0.71), h * 0.5, t + u, 0.85, h - 0.07, 0.16, steel)
      }
      for (const t of [-26.67, -13.3, 0, 13.3, 26.67]) {
        for (const side of sides) {
          const u = (w / 2 + 0.042) * s
          for (let j = 0; j < 21; j++) {
            const y = 0.83 + (h * j) / 21,
              a = t + side * 1.58
            g.quad(
              p(u, y, a - 0.71),
              p(u, y, a + 0.71),
              p(u, y + 1.57, a + 0.71),
              p(u, y + 1.57, a - 0.71),
              0x587b86,
              types.window,
            )
          }
        }
      }
      box(0, h * 0.5, (s * l) / 2, 10.39, h - 0.12, 0.96, 0x4f6668, types.curtain)
      box(0, 1.91, s * (l / 2 + 0.41), 7.15, 3.82, 1.12, 0x364650, types.window)
      box(0, 3.91, s * (l / 2 + 1.12), 9.88, 0.4, 3.32, stone)
      for (const t of [-27, 26]) {
        if (s > 0) box(0, h + 0.92, t, 8.76, 1.59, 6.43, white, types.panel)
        g.cylinder(...p(s * 2.06, h + 1.78, t), 1.45, 0.25, steel, 9)
      }
    }
    world.obstacle({ p: shape(f, 0, 0, w + 1.63, l + 0.79), height: roof })
    g.foundation(i, x, z)
  }
}

export function cooksville(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  garage(site)
  station(site)
  forecourt(site)
  busBays(site)
  platform(site)
  rail(site)
  commuterTrain(site)
  lrt(site)
  neighbours(site)
}
