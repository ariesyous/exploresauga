import { type Batch, type V, cos, sin, tau, types } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import type { World, Point } from './world.ts'

const roof = 0xd0ccc4,
  curb = 0x9d9289,
  pane = 0x435e69,
  frame = 0xc8ced0

// Locations, widths, crowned heights and roof steps taken from the 1 m
// HRDEM surface. The 2022 Canmenwalker aerial distinguishes glazed spans,
// the lower opaque transfer roofs and the small lanterns. All dimensions are
// relative to the common foundation at (380,390), approximately 157 m ASL.
function raisedSpine(g: Batch, world: World, a: Point, b: Point, h: number, lightWidth: number) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const len = Math.hypot(dx, dz),
    w = 15.05
  const { box, p } = facade(g, ...a, Math.atan2(dx, dz))
  box(0, (h + 5.34) / 2, len / 2, w, h - 5.34, len, 0x967e79, types.panel)
  box(0, h, len / 2, w + 0.16, 0.18, len + 0.12, roof)
  for (const s of [-1, 1]) box(s * (w / 2 - 0.095), h + 0.14, len / 2, 0.24, 0.35, len, curb)
  // A sequence of paired panes on low saddles, with exposed curb either side.
  const count = Math.floor((len - 4) / 2.8),
    start = (len - 2.8 * count) / 2
  for (let j = 0; j < count; j++) {
    const v = start + j * 2.8
    const t = (u: number, v: number) => p(u, h + (u === 0 ? 1.26 : 0.24), v)
    for (const s of [-1, 1]) {
      const u = (s * lightWidth) / 2
      g.quad(t(0, v), t(u, v), t(u, v + 2.8), t(0, v + 2.8), 0x3a515e, types.mirror, 2.4, 2.8)
      g.rod(t(0, v), t(u, v), 0.063, frame, 4, 0.063, false)
      if (j === count - 1) g.rod(t(0, v + 2.8), t(u, v + 2.8), 0.063, frame, 4, 0.063, false)
    }
  }
  const span = 2.8 * count
  box(0, h + 0.18, len / 2, lightWidth + 0.24, 0.19, span + 0.17, frame)
  box(0, h + 1.25, len / 2, 0.103, 0.14, span + 0.12, frame)
  for (const v of [start, start + span])
    g.tri(p(-lightWidth / 2, h + 0.23, v), p(0, h + 1.26, v), p(lightWidth / 2, h + 0.23, v), pane)
  world.obstacle({
    height: h + 1.35,
    p: [p(-w / 2, 0, 0), p(-w / 2, 0, len), p(w / 2, 0, len), p(w / 2, 0, 0)].map(([x, , z]) => [x, z]),
  })
}

function cap(g: Batch, x: number, z: number, y: number, r: number, rise: number) {
  g.cylinder(x, y, z, r + 0.31, 0.31, curb, 8)
  const edge = (j: number): V => [x + cos((j * tau) / 8) * r, y + 0.27, z + sin((j * tau) / 8) * r]
  const top: V = [x, y + rise + 0.27, z]
  for (let j = 0; j < 8; j++) {
    g.tri(edge(j), edge(j + 1), top, pane, types.glow)
    g.rod(top, edge(j), 0.078, frame, 4, 0.078, false)
  }
}

function octagon(g: Batch, world: World, x: number, z: number, r: number, small: number) {
  const outline: Point[] = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * tau) / 8
    return [x + cos(a) * r, z + sin(a) * r]
  })
  const shape = { p: outline }
  g.polygon(shape, 10.61, 0x9f8781, types.panel, 5.24)
  g.polygon(shape, 10.68, 0xab9c8b, types.roofing)
  for (let j = 0; j < outline.length; j++) {
    const [x0, z0] = outline[j],
      [x1, z1] = outline[(j + 1) % outline.length]
    g.rod([x0, 10.75, z0], [x1, 10.75, z1], 0.19, 0x847677, 4, 0.19, false)
  }
  cap(g, x, z, 10.73, small, small * 0.37)
  world.obstacle({ p: outline, height: 11 + small * 0.37 })
}

// A small tiered dome straddles a transverse barrel vault, offset towards
// the south-east from the centre of the four larger octagonal junctions.
function courtDome(g: Batch, world: World) {
  const x = 454.9,
    z = 362.3
  g.cylinder(x, 5.35, z, 9.3, 2.1, curb, 24)
  const rings = [
    [7.37, 9.18],
    [8.53, 9.01],
    [9.68, 8.33],
    [10.24, 7.51],
    [10.56, 6.58],
    [12.12, 6.48],
    [13.92, 5.99],
    [15.31, 5.23],
    [16.47, 3.58],
    [16.81, 2.14],
  ]
  for (let j = 1; j < rings.length; j++) {
    const [h0, r0] = rings[j - 1],
      [h1, r1] = rings[j]
    g.cylinder(x, h0, z, r0, h1 - h0, pane, 28, r1, types.mirror)
    g.cylinder(x, h1 - 0.075, z, r1 + 0.075, 0.099, frame, 28, r1 + 0.075)
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28
    const at = (j: number): V => [
      x + cos(a) * (rings[j][1] + 0.035),
      rings[j][0],
      z + sin(a) * (rings[j][1] + 0.035),
    ]
    for (const [a, b] of [
      [0, 2],
      [2, 4],
      [4, 6],
      [6, 7],
      [7, 8],
      [8, 9],
    ])
      g.rod(at(a), at(b), 0.066, silver, 4, 0.066, false)
  }
  g.cylinder(x, 16.78, z, 2.21, 0.14, roof, 28)
  world.block(x, z, 14, 14, 16.96)
}

// White triangulated roof trusses on the west fan and over the narrow gap
// just behind Holt Renfrew. The glass is only on the end and edge faces.
function westFan(g: Batch, world: World) {
  const at = (i: number, t: number): V => {
    const a = (i * Math.PI) / 24
    const x = 286 - (18.2 + 14.41 * sin(a)) * t
    return [x, 10.71 + 8.82 * sin(a * 0.76 + 0.36) * t, 375.62 + 32.3 * cos(a)]
  }
  for (let j = 0; j < 24; j++) {
    const a = at(j, 1),
      b = at(j + 1, 1)
    g.quad(
      [a[0], 7.49, a[2]],
      [b[0], 7.49, b[2]],
      b,
      a,
      j >= 7 && j <= 17 ? 0x5b7376 : 0xc4c6c5,
      j >= 7 && j <= 17 ? types.curtain : types.panel,
      Math.hypot(a[0] - b[0], a[2] - b[2]),
      a[1] - 7.49,
    )
    g.quad(at(j, 0), at(j + 1, 0), b, a, 0xb8bbbe, types.roofing)
    g.rod(a, b, 0.17, frame, 4, 0.17, false)
    for (const y of [10.18, 13.31, 16.21])
      if (j >= 7 && j <= 17)
        g.rod([a[0] - 0.07, y, a[2]], [b[0] - 0.07, y, b[2]], 0.071, frame, 4, 0.071, false)
  }
  for (const i of [0, 24]) {
    const a = at(i, 0),
      b = at(i, 1)
    g.quad([a[0], 7.49, a[2]], [b[0], 7.49, b[2]], b, a, 0xadaeae, types.panel, 20, 5)
  }
  g.box(285.7, 9.04, 375.62, 0.76, 3.43, 64.73, 0xababaa)
  for (const z of [364, 369.5, 375, 380.5, 386]) {
    const at = (x: number, h: number): V => [x, 18.83 - 0.264 * (x - 254) + h, z]
    for (const y of [0, 1.34]) g.rod(at(254, y), at(285, y), 0.177, 0xeeeae3, 5)
    for (let j = 0; j < 12; j++) {
      const x = 254 + (j * 31) / 12
      g.rod(at(x, (j % 2) * 1.34), at(x + 31 / 12, (1 - (j % 2)) * 1.34), 0.092, 0xf4f2ed, 5, 0.092, false)
    }
  }
  for (let j = 0; j < 7; j++) {
    const x = 254 + (j * 31) / 6,
      y = 20.1 - 0.264 * (x - 254)
    g.box(x, y, 375, 0.23, 0.24, 22.23, 0xf2f0ee)
  }
  for (const x of [266.71, 271.69]) {
    const pt = (j: number, y: number): V => [x, 12.66 + y, 298.88 + j * 3.69]
    for (const y of [0, 3.45]) g.rod(pt(0, y), pt(12, y), 0.19, 0xf5f4eb, 4)
    for (let j = 0; j < 12; j++) {
      g.rod(pt(j, (j % 2) * 3.45), pt(j + 1, (1 - (j % 2)) * 3.45), 0.124, 0xe6e5df, 5, 0.124, false)
      if (x < 270) {
        g.box(x + 2.48, 16.11, 298.88 + j * 3.69, 5.19, 0.19, 0.21, frame)
        if (j % 3 === 0) g.box(x, 10.11, 298.88 + j * 3.69, 0.23, 5.31, 0.27, frame)
      }
    }
  }
  world.block(271, 375, 32, 63, 20.43)
}

// A narrow roof and deep glazed clerestory between the south drum and
// Hudson's Bay. Three half-round wind baffles enclose extractor banks.
function southGallery(g: Batch) {
  const f = facade(g, 366.6, 250.67, -0.016)
  const { box, p } = f
  box(0, 10.38, -0.06, 101.4, 3.71, 0.53, 0x86a5a6, types.curtain)
  for (let i = 0; i <= 32; i++) box(-50.6 + i * 3.16, 10.5, -0.42, 0.099, 3.77, 0.16, silver)
  for (const y of [9.35, 10.21, 11.11, 12.26]) box(0, y, -0.42, 101.47, 0.075, 0.21, frame)
  box(0, 12.52, -0.46, 102, 1.02, 0.49, 0xe1e2dc, types.panel)
  for (const u of [-36.45, -6.32, 27.37]) {
    const at = (i: number, y: number): V =>
      p(u + cos((i * Math.PI) / 12) * 4.65, y, 6.41 - sin((i * Math.PI) / 12) * 4.65)
    for (let i = 0; i < 12; i++) {
      g.quad(at(i, 13.07), at(i + 1, 13.07), at(i + 1, 14.39), at(i, 14.39), 0xe6e3dc, types.plaster)
      g.rod(at(i, 14.4), at(i + 1, 14.4), 0.074, frame, 4, 0.074, false)
    }
    box(u, 13.51, 6.75, 5.71, 0.97, 2.17, 0xafb3af, types.panel)
    for (const s of [-1, 1]) box(u + s * 1.34, 14.13, 6.71, 1.37, 0.34, 1.42, 0x767877)
  }
}

export function skylights(g: Batch, world: World) {
  // The four arms of the original centre and the three small intermediate vents.
  raisedSpine(g, world, [352, 350], [430, 275], 7.34, 3.71)
  raisedSpine(g, world, [353, 369], [433, 448], 7.34, 3.64)
  raisedSpine(g, world, [455, 445], [533, 370], 7.34, 3.66)
  raisedSpine(g, world, [454, 267], [536, 351], 8.11, 3.49)
  for (const [x, z, y, r] of [
    [390, 313, 7.37, 4.7],
    [410, 425, 7.37, 4.37],
    [490, 413, 7.37, 4.11],
    [505, 320, 8.13, 4.4],
  ]) {
    g.cylinder(x, y - 0.12, z, r + 3.12, 0.34, roof, 8)
    cap(g, x, z, y + 0.23, r, r * 0.39)
  }
  octagon(g, world, 344, 358.5, 20.99, 4.31)
  octagon(g, world, 445, 455.3, 22.61, 5.14)
  octagon(g, world, 543.29, 360.45, 18.53, 3.42)
  octagon(g, world, 438.84, 259.54, 19.92, 4.86)
  courtDome(g, world)
  westFan(g, world)
  southGallery(g)
}
