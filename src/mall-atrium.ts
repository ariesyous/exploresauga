import { type Batch, type V, types, cos, sin, tau } from './geometry.ts'
import { facade, chalk, silver } from './architecture.ts'
import { display, pane, swing, warm, windowWall, wordmark, lettering } from './mall-glass.ts'
import type { World, Point } from './world.ts'

const black = 0x242524
const chrome = 0xb9c6c2
const porcelain = 0xe4e6db
const darkMetal = 0x50585b
const sides = [-1, 1]

// Interpolate between the actual non-circular curtain-wall control points.
// Subdivide by storefront bay size, retaining the OSM outlines at both ends.
function divide(points: Point[]) {
  const samples: Point[] = []
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    const n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 2.05))
    for (let j = 0; j < n; j++) samples.push([a + ((c - a) * j) / n, b + ((d - b) * j) / n])
  }
  return [...samples, points[points.length - 1]]
}

function drum(g: Batch, world: World, glazing: Batch | undefined) {
  const atrium = world.city.mallParts.find((p) => p.id === 1502742679)!
  const outline = atrium.p
  const line = divide(outline.slice(0, 20))
  const point = (i: number, y: number, scale = 1): V => [
    300.4 + (line[i][0] - 300.4) * scale,
    y,
    246.9 + (line[i][1] - 246.9) * scale,
  ]
  // Close the walls behind Entrance 3 at the shared boundaries with the
  // neighbouring wings. Recessed shopfronts below the gallery face the glass.
  for (let j = 19; j < outline.length; j++) {
    const [x, z] = outline[j],
      [a, b] = outline[(j + 1) % outline.length]
    g.quad(
      [x, 0, z],
      [a, 0, b],
      [a, 18.84, b],
      [x, 18.84, z],
      0x869f9f,
      types.curtain,
      Math.hypot(x - a, z - b),
      18.84,
    )
  }
  g.polygon(atrium, 18.93, 0xd8d8cf, types.roofing)
  g.polygon(atrium, 0.11, 0xaea898, types.paving)
  for (let i = 0; i < line.length - 1; i++) {
    const mid = (line[i][0] + line[i + 1][0]) / 2
    const lo = mid > 295.3 && mid < 310.6 ? 4.38 : 0.08
    pane(glazing, [point(i, lo), point(i + 1, lo), point(i + 1, 18.86), point(i, 18.86)], 0x83bc9d)
    // Fine silicone joints with visible interior glass fins. Larger structural
    // columns carry the roof several metres inside the skin.
    g.rod(point(i, lo), point(i, 18.88), 0.037, chrome, 5)
    pane(glazing, [point(i, lo), point(i, 18.86), point(i, 18.86, 0.981), point(i, lo, 0.981)], 0x7db39e)
    for (const y of [0.14, 3.67, 7.32, 11.77, 15.39, 17.68, 18.86]) {
      if (y < lo) continue
      g.rod(point(i, y), point(i + 1, y), y === 18.86 ? 0.091 : 0.032, y === 18.86 ? darkMetal : 0x8ca7a0, 5)
    }
    g.quad(
      point(i, 18.85),
      point(i + 1, 18.85),
      point(i + 1, 18.76, 0.765),
      point(i, 18.76, 0.765),
      0x9fb3ac,
      types.glow,
    )
    g.rod(point(i, 18.72), point(i, 18.44, 0.754), 0.088, chrome, 5)
    if (i % 6 === 3) g.rod(point(i, 0.09, 0.878), point(i, 18.76, 0.878), 0.157, porcelain, 10)
  }
  // The deep white ring suspended over the luxury wing is visible from
  // City Centre Drive. Build its inset soffit and concentric light reveals.
  const x = 300,
    z = 245.8
  g.cylinder(x, 13.1, z, 13.89, 5.38, 0x74877b, 48, 14.14, types.glow)
  g.cylinder(x, 12.94, z, 14.05, 0.31, 0xe3e6d9, 48, 14.04, types.glow)
  g.cylinder(x, 12.82, z, 13.91, 0.19, 0x9daea6, 48, 13.91, types.glow)
  g.cylinder(x, 12.71, z, 10.31, 0.12, 0xbcc6ba, 44, 10.36, types.glow)
  g.cylinder(x, 12.59, z, 6.98, 0.13, 0x8aa09a, 40, 7.08, types.glow)
  g.cylinder(x, 12.54, z, 6.67, 0.055, 0xc7cdc4, 40, 6.67, types.glow)
  // Unlike the vertical light reveal, the underside of a cylinder would
  // receive full shadow. Indirect daylight fills these nested ceiling discs.
  for (const [height, radius, c] of [
    [12.79, 13.89, 0x75857d],
    [12.68, 10.3, 0x818f86],
    [12.51, 6.6, 0x67776f],
  ]) {
    const rim = (j: number): V => [x + radius * cos((j * tau) / 44), height, z + radius * sin((j * tau) / 44)]
    for (let i = 0; i < 44; i++) g.tri([x, height, z], rim(i), rim(i + 1), c, types.glow)
  }
  for (let j = 0; j < 28; j++) {
    const a = (j * tau) / 28
    g.cylinder(x + 12.17 * cos(a), 12.71, z + 12.17 * sin(a), 0.102, 0.073, warm, 6, 0.102, types.glow)
  }
  // The canopy is flat from above. A blue-green perimeter cap follows
  // the non-circular survey line. The C-shaped wind screen protects three
  // rooftop fans (see the south-west aerial and Commons 123113501).
  for (let i = 0; i < outline.length; i++) {
    const at = (j: number, t: number, y: number): V => {
      const [u, v] = outline[j % outline.length]
      return [x + (u - x) * t, y, z + (v - z) * t]
    }
    g.quad(
      at(i, 1, 19.131),
      at(i + 1, 1, 19.131),
      at(i + 1, 0.907, 19.131),
      at(i, 0.907, 19.131),
      0x62858a,
      types.mirror,
    )
    for (const t of [1, 0.907]) {
      g.quad(at(i, t, 18.896), at(i + 1, t, 18.896), at(i + 1, t, 19.131), at(i, t, 19.131), 0x41646b)
    }
    g.rod(at(i, 0.907, 19.131), at(i, 1, 19.131), 0.024, chrome, 4, 0.024, false)
  }
  const curve = (i: number, r: number, h: number): V => {
    const a = -1.484 - i * 0.142
    return [x + r * cos(a), h, z + 1.467 + r * sin(a)]
  }
  for (let i = 0; i < 22; i++) {
    for (const r of [13.971, 14.129]) {
      g.quad(
        curve(i, r, 19.114),
        curve(i + 1, r, 19.114),
        curve(i + 1, r, 20.643),
        curve(i, r, 20.643),
        r > 14 ? 0xe8e6dd : 0x6b7c88,
      )
    }
    g.rod(curve(i, 14.046, 20.651), curve(i + 1, 14.046, 20.651), 0.132, 0xb4c0c6, 4, 0.132, false)
    if (i % 2 === 0) g.rod(curve(i, 14.046, 18.922), curve(i, 14.046, 20.653), 0.084, chrome, 4, 0.084, false)
  }
  for (let i = -1; i <= 1; i++) {
    const a = x - 6.716 + i * 1.372,
      b = z + 2.654 - i * 4.911
    g.box(a, 19.578, b, 1.894, 1.298, 2.924, 0x85898a, -0.283, types.panel)
    g.box(a, 20.258, b, 2.062, 0.123, 3.141, 0xadb6b5, -0.283)
    for (const q of [-0.67, 0.67]) g.cylinder(a - q * 0.279, 20.31, b + q * 0.961, 0.605, 0.072, 0x5b6064, 8)
  }
  g.box(x - 5.01, 19.221, z + 2.85, 1.127, 0.587, 14.317, 0xb9b8b6, -0.283)
  world.block(x - 6.293, z + 2.5, 3.227, 13.763, 20.454)
  // Arc of upper-gallery shop glazing and a curved railing at the back.
  const arc = (i: number, r: number, y: number): V => [x + r * sin(i * 0.155), y, z + r * cos(i * 0.155)]
  for (let j = -10; j < 10; j++) {
    g.quad(arc(j, 12, 6.42), arc(j + 1, 12, 6.42), arc(j + 1, 17.3, 6.42), arc(j, 17.3, 6.42), 0xb1a994)
    g.quad(
      arc(j, 12, 5.88),
      arc(j + 1, 12, 5.88),
      arc(j + 1, 12, 6.42),
      arc(j, 12, 6.42),
      0xd9d8d1,
      types.glow,
    )
    g.quad(
      arc(j, 16.7, 6.43),
      arc(j + 1, 16.7, 6.43),
      arc(j + 1, 16.7, 12.82),
      arc(j, 16.7, 12.82),
      0x769c90,
      types.glow,
    )
    g.rod(arc(j, 16.6, 6.41), arc(j, 16.6, 12.8), 0.063, chrome, 5)
    g.rod(arc(j, 12, 7.47), arc(j + 1, 12, 7.47), 0.046, silver, 5)
    g.rod(arc(j, 12, 6.41), arc(j, 12, 7.48), 0.037, silver, 5)
    if (j % 4 === 0) g.rod(arc(j, 14.3, 0.15), arc(j, 14.3, 18.62), 0.22, porcelain, 10)
  }
  const back = facade(g, 300, 260)
  back.box(0, 3.19, 0, 21, 5.87, 2.6, 0x342e2a, types.panel)
  for (const s of sides) {
    const side = facade(g, 300 + 12.49 * s, 245, s > 0 ? Math.PI / 2 : -Math.PI / 2)
    side.box(0, 3.16, 0.69, 15.53, 6.32, 1.32, 0x252426, types.panel)
    side.box(0, 5.99, -0.71, 15.62, 0.35, 2.97, 0xd1d3c7, types.glow)
    for (const u of [-5.55, -1.96, 1.83, 5.49]) {
      side.box(u, 2.37, -0.061, 3.18, 4.59, 0.16, 0x796957, types.glow)
      side.box(u, 4.41, -0.227, 2.98, 0.069, 0.19, warm, types.glow)
      side.box(u, 1.46, -0.32, 2.57, 0.72, 0.64, 0x353331)
    }
    back.box(s * 5, 3.78, -1.47, 6.8, 4.22, 0.68, 0x837560, types.glow)
    back.box(s * 5, 5.28, -1.91, 6.45, 0.092, 0.16, warm, types.glow)
    for (const i of [-2, -1, 0, 1, 2]) back.box(s * 5 + i, 3.17, -1.98, 0.055, 4.14, 0.09, 0x51493c)
  }
  for (let i = 0; i < 6; i++) g.box(300, 0.19 + i * 0.146, 248 + i * 0.387, 11, 0.17, 0.43, 0xc9beb1)
  for (const u of [-5, 0, 5]) g.rod([300 + u, 1.29, 248], [300 + u, 2.07, 250.29], 0.049, chrome, 5)
  g.box(300, 0.58, 254.49, 11.1, 0.88, 8.83, 0xd2cdc2)
}

function vestibule(g: Batch, glazing: Batch | undefined, door: Point) {
  const f = facade(g, ...door),
    { box, p } = f
  const edge = (i: number, h: number, v = 0): V => p(i * 0.78, h, -1.92 + 0.019 * i * i + v)
  // A gently bowed metal visor wraps around the door pod. Its glass sides
  // project 4.9 m beyond the curved envelope of the drum.
  for (let j = -10; j < 10; j++) {
    g.quad(
      edge(j, 4.36),
      edge(j + 1, 4.36),
      edge(j + 1, 4.88),
      edge(j, 4.88),
      0xe1e4e3,
      types.panel,
      0.78,
      0.52,
    )
    g.quad(edge(j, 4.36), edge(j + 1, 4.36), p((j + 1) * 0.78, 4.35, 6), p(j * 0.78, 4.35, 6), 0xa2aca8)
    g.quad(edge(j, 4.88), edge(j + 1, 4.88), p((j + 1) * 0.78, 4.88, 6), p(j * 0.78, 4.88, 6), 0xcfd3cd)
    if (j % 2 === 0) g.rod(edge(j, 4.36), edge(j, 4.87), 0.013, darkMetal, 4)
  }
  for (const s of sides) {
    box(7.72 * s, 4.64, 2.96, 0.15, 0.56, 6.02, chrome)
    const side = facade(g, 303 + s * 6.81, 226.28, (-s * Math.PI) / 2)
    windowWall(g, glazing, side, 0, 0.09, 4.29, 0, 6.49, 5)
    box(s * 3.81, 2.17, -0.05, 0.19, 4.34, 0.31, chrome)
    windowWall(g, glazing, f, 5.36 * s, 0.12, 4.33, 0.18, 3.13, 3)
    box(s * 3.29, 2.14, 3.67, 0.245, 4.28, 0.39, silver)
    box(5.34 * s, 0.18, 0.11, 3, 0.28, 0.21, 0x5c625d)
    const sideDoor = facade(g, 303 + s * 9.37, 230.09, -s * 0.46)
    sideDoor.box(0, 3.02, 0.28, 4.66, 0.47, 1.15, white)
    sideDoor.box(0, 3.31, 0.24, 4.69, 0.1, 1.14, darkMetal)
    swing(g, glazing, sideDoor, 0, -0.12, 4, 1.07, 2.59)
    for (const i of [-1, 1]) sideDoor.box(2.2 * i, 1.42, -0.01, 0.12, 2.84, 0.54, chalk)
  }
  swing(g, glazing, f, 0, 0, 6, 1.21, 3.03)
  swing(g, glazing, f, 0, 4.19, 6, 1.21, 3.14)
  windowWall(g, glazing, f, 0, 3.21, 4.31, 0.073, 7.27, 6)
  for (let j = -3; j <= 3; j++) box(j * 1.72, 4.315, -0.61, 0.175, 0.068, 0.23, warm, types.glow)
  box(0, 4.98, -1.83, 8.17, 0.09, 0.23, darkMetal)
  wordmark(g, f, 0, 5.57, -2.03, 7.94)
  // A freestanding numeral, formed by two arcs of brushed metal.
  for (const [h, lo, hi] of [
    [3.61, -1.57, 2.76],
    [2.95, -2.88, 1.57],
  ]) {
    const pt = (i: number, v: number): V =>
      p(4.62 + 0.34 * cos(lo + ((hi - lo) * i) / 10), h + 0.33 * sin(lo + ((hi - lo) * i) / 10), v)
    for (let j = 0; j < 10; j++) {
      g.rod(pt(j, -0.3), pt(j + 1, -0.3), 0.084, 0x253636, 5)
      g.rod(pt(j, -0.365), pt(j + 1, -0.365), 0.056, white, 5)
    }
  }
}

const white = 0xf2f1e9
export function entranceThree(g: Batch, world: World, glazing: Batch | undefined, door: Point) {
  const first = g.positions.length,
    start = glazing?.positions.length ?? 0
  drum(g, world, glazing)
  vestibule(g, glazing, door)
  g.foundation(first, ...door)
  glazing?.foundation(start, ...door)
  // Harry Rosen's dark fascia, glazed corner and stepped white ground floor.
  const harry = facade(g, 330.42, 218.74, -0.022)
  harry.box(0, 5.28, 0.18, 32.55, 10.56, 1.21, 0x202122, types.panel)
  harry.box(0, 10.64, -0.07, 32.89, 0.19, 1.83, silver)
  harry.box(1, 1.88, -0.52, 18.3, 3.76, 0.73, 0xe5dfd7, types.panel)
  harry.box(1, 6.74, -0.78, 18.46, 6.54, 0.76, 0x171719, types.panel)
  lettering(g, harry, 18, 1, 8.25, -1.37, 15.16, 1.8)
  harry.box(1, 1.22, -0.94, 8.94, 2.44, 0.35, 0x454541, types.curtain)
  const side = facade(g, 314.02, 225.63, Math.PI / 2 - 0.022)
  for (const [u, w] of [
    [-12.17, 7.89],
    [13.51, 5.14],
  ]) {
    display(g, glazing, harry, u, 3.5, -1.52, w, 6.97, true)
    display(g, glazing, harry, u, 0.14, -1.27, w - 0.3, 3.08, false)
    harry.box(u, 3.39, -1.21, w + 0.29, 0.18, 1.16, silver)
  }
  side.box(0, 5.24, 0.3, 14.75, 10.48, 0.99, black, types.panel)
  display(g, glazing, side, 0, 3.52, -1.31, 14.42, 6.82, true)
  display(g, glazing, side, 0, 0.12, -0.95, 13.37, 3.09, false)
  side.box(0, 3.42, -0.69, 14.88, 0.23, 1.49, silver)
  for (let i = -4; i <= 4; i++) side.box(i * 1.73, 7, -1.37, 0.055, 7, 0.106, chrome)
  // Pale turquoise spandrel glass frames the fashion windows at both
  // returns. The deeper lit displays stay visible between these two bands.
  for (const [f, u, w, v] of [
    [side, 0, 14.38, -1.19],
    [harry, -12.17, 7.84, -1.38],
    [harry, 13.51, 5.11, -1.38],
  ] as const) {
    for (const y of [4.1, 8.92]) f.box(u, y, v, w, y < 5 ? 1.06 : 2.74, 0.19, 0x638a83, types.glow)
    for (const y of [4.63, 7.52]) f.box(u, y, v - 0.17, w, 0.058, 0.11, chrome)
  }
  // The polished dark stone of Holt Renfrew steps down to the forecourt.
  const holt = facade(g, 268.49, 225.24, -0.802)
  const riser = g.positions.length,
    lower = glazing?.positions.length ?? 0
  holt.box(8.31, 6.19, 0.11, 16.76, 12.38, 1.41, 0x423e3d, types.brick)
  lettering(g, holt, 17, 8.11, 9.16, -0.86, 13.89, 1.62)
  holt.box(8.31, 12.38, -0.04, 16.82, 0.18, 1.55, darkMetal)
  for (let i = -1; i <= 1; i++) {
    const u = 8.07 + i * 3.81
    display(g, glazing, holt, u, 0.78, -1.53, 2.27, 5.45, false)
    holt.box(u, 6.28, -1.22, 2.46, 0.19, 0.92, black)
    holt.box(u, 0.69, -1.2, 2.58, 0.21, 0.81, 0x837b70)
  }
  g.foundation(riser, 380, 390)
  glazing?.foundation(lower, 380, 390)
  for (let i = 0; i < 5; i++) holt.box(4.38, 0.105 + i * 0.133, -3.69 + i * 0.445, 23.59, 0.18, 0.5, 0x8e8276)
  for (const u of [-6.28, 4.87, 15]) {
    g.rod(holt.p(u, 1.13, -3.81), holt.p(u, 1.67, -1.99), 0.04, silver, 6)
    for (const j of [0, 1])
      g.rod(
        holt.p(u, 0.12 + j * 0.61, -3.81 + j * 1.82),
        holt.p(u, 1.13 + j * 0.54, -3.81 + j * 1.82),
        0.04,
        silver,
        6,
      )
  }
}
