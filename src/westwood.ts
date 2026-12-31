// Westwood Square, 7205 Goreway Drive. OSM 442592212 looks like one
// building in plan. The 1 m NRCan DSM shows a lower enclosed arcade, three
// full-depth retail anchors and a separate two-storey block at The Shops.
// Draw each at its own ground datum along the 440 m frontage.
import { facade, mechanical, silver } from './architecture.ts'
import { type Batch, types, type V, sin, cos, tau } from './geometry.ts'
import { pane, swing, windowWall, warm } from './mall-glass.ts'
import { bench, tree } from './props.ts'
import { bus } from './terminal.ts'
import { parked } from './parking.ts'
import { type Building, type Point, type World, random } from './world.ts'

const white = 0xf1f0eb,
  stone = 0xcec5b7,
  steel = 0x78858a,
  cream = 0xd8d2c3,
  iron = 0x25303b,
  navy = 0x193553,
  red = 0xc2213a,
  amber = 0xf6c32d,
  glassColor = 0x85a6b0
const sides = [-1, 1],
  quarter = Math.PI / 2
const heights = new Map([
  [442592212, 5.1],
  [544681316, 7.21],
  [544681282, 5.12],
  [544681284, 5.52],
  [544681335, 6.35],
  [1020169647, 4.72],
  [273631635, 4.27],
])
export const westwoodBuildings = new Set(heights.keys())
const ground = ([x, , z]: V): Point => [x, z]
type Face = ReturnType<typeof facade>
function face(g: Batch, b: Building, i: number) {
  const [x, z] = b.p[i],
    [u, v] = b.p[(i + 1) % b.p.length],
    yaw = Math.atan2(v - z, x - u)
  return { ...facade(g, (x + u) * 0.5, (z + v) * 0.5, yaw), yaw, w: Math.hypot(x - u, v - z) }
}
function anchor(g: Batch, glass: Batch | undefined, x: number, z: number, draw: () => void) {
  const first = g.positions.length,
    gl = glass?.positions.length ?? 0
  draw()
  g.foundation(first, x, z)
  glass?.foundation(gl, x, z)
}
function block(world: World, f: Face, u: number, v: number, w: number, d: number, h: number, minHeight = 0) {
  world.obstacle({
    p: [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([i, j]) => ground(f.p(u + (i * w) / 2, 0, v + (j * d) / 2))),
    height: h,
    minHeight,
  })
}
function curb(g: Batch, f: Face, u: number, w: number, d: number, v = 0) {
  const { box } = f
  box(u, 0.062, v - d / 2, w, 0.09, d, 0xccc9bf, types.concrete)
  box(u, 0.102, v - d, w, 0.136, 0.17, 0xb3b0a9, types.concrete)
}
function graphic(
  g: Batch,
  f: Face,
  id: number,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  a = 0,
  b = 1,
) {
  const { p } = f
  const j = g.uv.length
  g.quad(
    p(u - w / 2, y - h / 2, v),
    p(u + w / 2, y - h / 2, v),
    p(u + w / 2, y + h / 2, v),
    p(u - w / 2, y + h / 2, v),
    id << 16,
    types.sign,
    b - a,
  )
  for (let k = j; k < g.uv.length; k += 2) g.uv[k] += a
}
function windows(
  g: Batch,
  glass: Batch | undefined,
  f: Face,
  u: number,
  w: number,
  lo: number,
  hi: number,
  v: number,
  c = iron,
  n = Math.round(w / 1.49),
) {
  const { box } = f
  box(u, (hi + lo) / 2, v + 0.165, w, hi - lo, 0.149, 0x2b3f48, types.smoked)
  windowWall(g, glass, f, u, lo, hi, v, w, n, c, glassColor)
  box(u, hi - 0.74, v - 0.03, w, 0.061, 0.091, c)
}
function retail(
  g: Batch,
  glass: Batch | undefined,
  f: Face,
  u: number,
  w: number,
  v: number,
  door: boolean,
  seed: number,
  hi = 3.52,
  c = iron,
) {
  const { box, p } = f,
    n = Math.max(2, Math.round(w / 1.74)),
    rng = random(seed)
  box(u, hi / 2, v + 0.511, w + 0.13, hi, 0.18, 0x24333e)
  for (const s of sides) box(u + s * (w / 2 - 0.046), hi / 2, v + 0.195, 0.124, hi, 0.59, c)
  for (let j = 0; j < n; j++) {
    const a = u + w * ((j + 0.5) / n - 0.5)
    box(a, hi - 0.207, v + 0.263, w / n - 0.24, 0.045, 0.186, warm, types.glow)
    if (door && Math.abs(a - u) < 1.3) continue
    if (rng() > 0.61) {
      box(a, 1.59, v + 0.265, 0.79, 1.25, 0.072, [0xb0473b, 0xcead74, 0x417b85, 0xddcaae][j % 4])
      box(a, 1.91, v + 0.216, 0.611, 0.088, 0.032, white)
      box(a, 1.07, v + 0.204, 0.59, 0.129, 0.047, iron)
    } else {
      box(a, 0.86, v + 0.28, w / n, 0.097, 0.293, zinc)
      for (let i = 0; i < 3; i++)
        box(
          a + (i - 1) * 0.282,
          1.14,
          v + 0.264,
          0.213,
          0.51 + rng() * 0.39,
          0.217,
          [0xcdcab5, 0xcfa26b, 0x987961, 0x334855, 0x924e49][Math.floor(rng() * 5)],
        )
    }
  }
  if (door) {
    const wing = (w - 2.3) * 0.5
    if (wing > 0.4)
      for (const s of sides)
        windowWall(
          g,
          glass,
          f,
          u + s * (1.15 + wing / 2),
          0.19,
          hi,
          v,
          wing,
          Math.max(1, Math.round(wing / 1.51)),
          c,
        )
    swing(g, glass, f, u, v - 0.06, 2, 1.15, 2.69)
    pane(glass, [p(u - 1.15, 2.76, v), p(u + 1.15, 2.76, v), p(u + 1.15, hi, v), p(u - 1.15, hi, v)])
  } else windowWall(g, glass, f, u, 0.19, hi, v, w, n, c)
  box(u, 2.754, v - 0.05, w, 0.078, 0.12, c)
  box(u, 0.133, v + 0.014, w, 0.21, 0.16, zinc)
}
const zinc = 0x98a0a1

function shops(g: Batch, world: World, glass?: Batch) {
  const x = 11250.5,
    z = 9315.25,
    yaw = 1.5383
  const f = facade(g, x, z, yaw),
    { p, box } = f
  anchor(g, glass, x, z, () => {
    // The tighter pitch near the middle belongs to the bowed two-storey entry.
    const tile = 0x4c4242
    box(0, 8.44, 22.26, 61.55, 5.65, 44.59, tile, types.panel)
    box(0, 5.12, 22.27, 61.5, 2.91, 44.47, stone)
    box(0, 11.28, 22.27, 61.69, 0.17, 44.71, 0xa4a5a6)
    for (const s of sides) {
      const u = 17.84 * s
      box(u, 8.155, -0.238, 25.76, 7.648, 0.508, tile, types.panel)
      box(u, 11.78, -0.424, 25.79, 0.79, 0.4, stone)
      box(u, 12.27, -0.443, 25.89, 0.154, 0.61, silver)
      box(u, 4.206, -0.312, 25.79, 1.137, 0.55, 0xa79f93, types.limestone)
      box(u, 3.599, -0.56, 25.87, 0.173, 0.48, iron)
      box(s * 27.71, 8.642, -0.682, 6.1, 7.794, 0.906, tile, types.panel)
      box(s * 27.71, 12.515, -0.72, 6.32, 0.211, 1.14, stone)
      windows(g, glass, f, s * 15.11, 18.22, 8.13, 10.26, -0.761, iron, 24)
      windows(g, glass, f, s * 27.66, 5.01, 8.13, 10.26, -1.349, iron, 6)
      for (let j = 0; j < 4; j++) {
        const a = s * (8.212 + j * 6.42)
        retail(g, glass, f, a, 6.24, -0.74, j === 0 || j === 2, j + 22 * s)
        box(a, 3.224, -0.875, 6.18, 0.186, 0.31, iron)
      }
      box(s * 5.183, 5.821, -0.543, 0.66, 11.642, 1.26, cream, types.limestone)
      // Side walls return past the upper windows and flanking shops.
      for (const [a, d] of [
        [6.04, 10.89],
        [19.3, 14.04],
        [35.61, 16.44],
      ]) {
        box(s * 30.808, 8.527, a, 0.36, 5.61, d, tile, types.panel)
        box(s * 30.951, 9.027, a, 0.075, 1.76, d - 0.82, 0x537386, types.curtain)
        box(s * 30.888, 11.39, a, 0.52, 0.22, d + 0.36, stone)
      }
      for (let j = 0; j < 5; j++) {
        const a = (j - 2) * 4.24 * s + 13.77 * s
        box(a, 11.798, 22.84, 3.21, 0.78, 2.29, zinc)
        box(a, 12.234, 22.84, 3.4, 0.17, 2.49, silver)
        g.cylinder(...p(a, 12.35, 22.84), 0.74, 0.08, iron, 9)
      }
    }
    // Neon window panels and bright shop boards in the 2017/18 photographs.
    for (const [u, w, c] of [
      [-11.7, 2.64, 0x519838],
      [-18.7, 3.2, 0x614f51],
      [13.2, 3.91, 0x82715b],
      [18.04, 4.01, 0x428548],
    ]) {
      box(u, 4.117, -0.645, w, 0.553, 0.21, c)
      for (let k = 0; k < 7; k++)
        box(
          u + ((k - 3) * w) / 8,
          4.132,
          -0.764,
          w / 13,
          0.265 + 0.104 * (k % 2),
          0.057,
          0xf3e4b8,
          types.glow,
        )
    }
    graphic(g, f, 325, -15.22, 4.147, -0.745, 4.91, 0.924)
    graphic(g, f, 349, 9.02, 4.168, -0.778, 4.78, 0.823)
    for (const u of [-19.55, -12.46, -8.5, 8, 11.42, 14.77, 25.13]) {
      box(u, 2.359, -0.83, 1.43, 0.421, 0.093, 0x2d2a29)
      for (const s of sides)
        box(u, 2.363 + 0.176 * s, -0.886, 1.26, 0.042, 0.027, u < 0 ? 0xa6ef73 : 0xef5965, types.glow)
    }
    // Full-height cylinder segment in blue glass.
    const curve = (u: number) => -1.658 + 0.0289 * u * u
    const q = (i: number, y: number, d = 0) => p(i, y, curve(i) + d)
    for (let j = 0; j < 12; j++) {
      const a = (j - 6) * 0.855,
        b = a + 0.855
      g.quad(
        q(a, 3.45, 0.113),
        q(b, 3.45, 0.113),
        q(b, 12.69, 0.113),
        q(a, 12.69, 0.113),
        0x56768a,
        types.smoked,
      )
      pane(glass, [q(a, 3.45), q(b, 3.45), q(b, 12.69), q(a, 12.69)], 0xa7c2ca)
      g.rod(q(a, 3.527, -0.04), q(a, 12.697, -0.04), 0.04, iron, 5)
      g.quad(
        q(a, 12.695, -0.08),
        q(b, 12.695, -0.08),
        q(b, 13.068, -0.08),
        q(a, 13.068, -0.08),
        white,
        types.panel,
      )
      for (const y of [4.73, 6.55, 8.39, 10.25, 12.64, 13.079])
        g.rod(q(a, y, -0.084), q(b, y, -0.084), 0.042, y < 12 ? iron : silver, 5)
      g.quad(q(a, 13.02), q(b, 13.02), p(b, 13.02, 1.85), p(a, 13.02, 1.85), zinc)
    }
    box(0, 12.081, 0.911, 10.18, 1.867, 1.98, zinc)
    box(0, 8.33, -1.734, 5.159, 4.927, 0.26, iron)
    box(0, 8.33, -1.914, 4.991, 4.76, 0.132, 0xdee7e8)
    graphic(g, f, 300, 0, 8.41, -2.003, 4.97, 0.863)
    box(0, 8.331, -2.037, 0.086, 1.52, 0.021, 0x386079)
    retail(g, glass, f, 0, 9.88, -1.074, true, 992, 3.29, iron)
    // Cantilevered canopy with translucent roof panels and a lit SHOPS fascia.
    box(0, 3.387, -2.59, 10.931, 0.225, 3.14, iron)
    for (let j = -6; j <= 6; j++) {
      const u = j * 0.882
      box(u, 3.552, -2.568, 0.071, 0.131, 3.269, silver)
      if (j < 6) box(u + 0.441, 3.515, -2.59, 0.791, 0.082, 3.128, 0x6b8b95, types.mirror)
      if (j % 3 === 0) g.rod(p(u, 3.58, -4.08), p(u, 4.655, curve(u)), 0.03, silver, 5)
    }
    f.sign(301, 0, 4.105, -4.246, 5.08, 1.312)
    for (let j = -15; j <= 15; j++) box(j * 0.159, 3.455, -4.253, 0.058, 0.059, 0.055, warm, types.glow)
    for (const s of sides)
      for (const u of [3.7, 4.67]) {
        g.cylinder(...p(u * s, 0.101, -3.255), 0.084, 3.294, steel, 7)
        world.block(...ground(p(u * s, 0, -3.255)), 0.165, 0.165, 3.37)
      }
    for (const s of sides) block(world, f, 3 * s, -0.53, 3.64, 1.03, 13)
    block(world, f, 0, -0.81, 9.66, 1.62, 13, 3.29)
    block(world, f, 0, -2.77, 10.83, 2.83, 3.539, 3.21)
  })
  curb(g, f, 0, 61.75, 4.65)
  for (const s of sides)
    for (let j = 0; j < 7; j++) {
      const [x, z] = ground(p(s * (6.76 + j * 3.08), 0, -7.279))
      g.ground(x, z, 0.115, 5.205, 0.042, amber, types.lines, yaw)
    }
  // Parked against the storefront, separated from the through aisle at x11236.
  const rng = random(7205)
  for (const u of [-23.71, -14.54, -8.22, 11.38, 14.461, 17.59, 23.73]) {
    const [x, z] = ground(p(u, 0, -7.36))
    if (world.onRoad(x, z, 1.56)) continue
    anchor(g, glass, x, z, () => parked(g, x, z, 0.034, yaw + (rng() > 0.57 ? Math.PI : 0), rng))
    block(world, f, u, -7.36, 1.864, 4.36, 1.732)
  }
}

function pharmacy(g: Batch, world: World, glass?: Batch) {
  const x = 11304.94,
    z = 9149.38,
    f = facade(g, x, z, 1.5389),
    { p, box } = f
  anchor(g, glass, x, z, () => {
    box(0, 3.697, 0.089, 35.08, 7.39, 0.338, cream, types.panel)
    box(0, 7.419, -0.044, 35.36, 0.21, 0.47, white)
    box(0, 7.789, 0.224, 15.89, 1.32, 1.17, cream)
    box(0, 6.474, -0.427, 15.9, 3.397, 0.296, red, types.panel)
    box(0, 8.226, -0.346, 16.12, 0.347, 0.67, white)
    for (const s of sides) {
      windows(g, glass, f, s * 10.28, 13.88, 0.3, 3.527, -0.462, white, 8)
      box(s * 10.58, 4.936, -0.406, 2.01, 1.97, 0.28, s === 1 ? navy : red)
      for (let i = 0; i < 5; i++)
        box(s * 10.58, 5.387 - i * 0.208, -0.58, i % 2 ? 1.214 : 1.381, 0.083, 0.056, white)
    }
    // Both lines come from the same pharmacy wordmark, split at the space.
    graphic(g, f, 217, -0.991, 6.99, -0.592, 11.4, 1.79, 0.039, 0.489)
    graphic(g, f, 217, 0.979, 5.659, -0.599, 7.539, 1.184, 0.502, 0.977)
    g.rod(p(5.821, 6.526, -0.558), p(5.821, 6.526, -0.76), 1.021, 0x60abc8, 22)
    for (const [a, b, c, d] of [
      [-0.49, -0.54, 0.44, -0.54],
      [-0.42, 0.02, 0.25, -0.47],
      [-0.48, 0.05, 0.46, 0.05],
      [0.11, 0.279, 0.48, 0.59],
    ])
      g.rod(p(5.821 + a, 6.526 + b, -0.789), p(5.821 + c, 6.526 + d, -0.789), 0.075, white, 6)
    retail(g, glass, f, 0, 6.899, -0.599, true, 111, 3.54, white)
    for (const s of sides) {
      const u = s * 2.96
      g.cylinder(...p(u, 0.054, -1.885), 0.29, 3.578, red, 15)
      g.cylinder(...p(u, 0.029, -1.885), 0.35, 0.236, silver, 12)
      world.block(...ground(p(u, 0, -1.885)), 0.579, 0.579, 3.68)
      g.cylinder(...p(4.591 * s, 0.062, -2.576), 0.286, 0.762, iron, 10, 0.45)
      g.ball(...p(4.591 * s, 0.856, -2.576), 0.418, 0.236, 0.407, 0x516832, 7, 3)
    }
    for (let j = 0; j < 14; j++) {
      const a = (j - 7) * 0.665,
        b = a + 0.665
      const end = (u: number, y: number) => p(u, y, -3.23 + 0.098 * u * u)
      g.quad(end(a, 3.59), end(b, 3.59), end(b, 4.243), end(a, 4.243), red)
      for (const h of [3.59, 4.22])
        g.quad(end(a, h), end(b, h), p(b, h, -0.186), p(a, h, -0.186), h < 4 ? white : zinc)
    }
    block(world, f, 0, -1.806, 8.152, 2.9, 4.23, 3.55)
  })
  curb(g, f, 0, 35.72, 4.32)
}

function grocery(g: Batch, world: World, glass?: Batch) {
  // The Chalo entrance protrudes into the court beside LCBO. Both leases
  // and the return to the loading side are separately mapped in OSM.
  const x = 11311.68,
    z = 9093.76,
    yaw = 1.529
  const f = facade(g, x, z, yaw),
    { p, box } = f
  anchor(g, glass, x, z, () => {
    box(0, 3.875, -1.81, 30.29, 7.75, 4.08, 0x343439, types.panel)
    box(0, 6.316, -4.082, 30.57, 5.296, 0.593, 0x29292f, types.panel)
    box(0, 8.915, -4.117, 30.76, 0.235, 0.671, iron)
    box(0, 3.607, -4.118, 30.32, 0.322, 0.649, 0xd8e545)
    graphic(g, f, 305, 0, 6.315, -4.405, 17.96, 2.28)
    for (let i = -3; i <= 3; i++) {
      g.rod(p(i * 4.367, 8.717, -4.14), p(i * 4.367, 9.221, -5.211), 0.047, iron, 5)
      box(i * 4.367, 9.214, -5.259, 0.479, 0.191, 0.271, iron)
    }
    windows(g, glass, f, -5.279, 18.32, 0.412, 3.393, -4.194, iron)
    for (const u of [6.88, 12.168]) {
      retail(g, glass, f, u, 4.956, -4.065, true, Math.floor(u * 24), 3.18, zinc)
      box(u, 3.011, -4.304, 3.198, 0.546, 0.157, 0xdce941)
      for (let k = 0; k < 6; k++) box(u + (k - 2.5) * 0.257, 3.012, -4.39, 0.173, 0.192, 0.053, iron)
    }
    box(32.23, 3.43, -0.291, 34.21, 6.86, 0.678, cream, types.panel)
    box(32.24, 3.492, -0.647, 34.21, 0.29, 0.236, 0xc3dd4e)
    box(39.72, 4.64, -0.693, 15.94, 4.076, 0.519, 0x969c9b, types.panel)
    for (let i = 0; i < 4; i++) {
      box(31.81 + i * 5.26, 4.612, -0.934, 0.159, 4.1, 0.219, silver)
      box(32.13 + i * 5.26, 5.136, -1.201, 0.438, 0.292, 0.354, zinc)
    }
    block(world, f, 0, -2.158, 30.27, 4.29, 8.8)
  })
  curb(g, f, 0.296, 30.084, 3.791, -4.074)
  curb(g, f, 32.39, 33.19, 4.29)
  anchor(g, glass, 11305.919, 9121.04, () => {
    const l = facade(g, 11305.919, 9121.04, 1.539)
    l.box(0, 4.073, -0.112, 23.56, 8.149, 0.246, 0xd2b98b, types.brick)
    l.box(0, 8.221, -0.221, 23.72, 0.174, 0.515, white)
    windows(g, glass, l, 0, 22.72, 0.288, 4.522, -0.474)
    swing(g, glass, l, 0, -0.611, 2)
    l.sign(218, 0, 6.038, -0.385, 6.794, 1.675)
    for (const s of sides) {
      const a = 7.938 * s
      l.box(a, 4.331, -1.034, 5.139, 0.467, 2.053, 0x565857)
      g.quad(
        l.p(a - 2.58, 4.5, -2.048),
        l.p(a + 2.58, 4.5, -2.048),
        l.p(a + 2.58, 5.949, -0.232),
        l.p(a - 2.58, 5.949, -0.232),
        0x363c40,
      )
    }
    curb(g, l, 0, 23.85, 3.56)
  })
}

function northWing(g: Batch, world: World, b: Building, glass?: Batch) {
  const front = face(g, b, 53)
  anchor(g, glass, 11281.5, 9382, () => {
    const { box } = front
    box(0, 4.577, 0.287, 43.62, 2.056, 0.881, 0xd1c9bd, types.panel)
    box(0, 5.734, -0.051, 43.82, 0.38, 0.429, 0xafa998)
    for (let j = 0; j < 4; j++) {
      const u = (1.5 - j) * 10.78
      if (j === 0) {
        windows(g, glass, front, u, 10.577, 0.428, 3.57, -0.344, white)
        front.sign(308, u, 4.582, -0.43, 9.531, 1.574)
        front.box(u - 3.445, 1.379, -0.761, 2.416, 2.766, 0.807, red)
        front.box(u - 3.445, 1.262, -1.207, 1.274, 1.663, 0.097, steel)
        front.box(u - 3.445, 1.429, -1.288, 0.858, 0.537, 0.117, iron)
      } else retail(g, glass, front, u, 10.56, -0.52, true, 336 + j)
    }
    curb(g, front, 0, 43.967, 4.32)
  })
  anchor(g, glass, 11290.95, 9422.13, () => {
    const f = facade(g, 11290.95, 9422.13, 1.538),
      { box, p } = f
    box(0, 3.875, 0.339, 14.071, 7.751, 3.42, 0xe9e6de, types.panel)
    box(0, 6.137, -1.433, 14.262, 5.401, 0.571, iron)
    box(0, 6.138, -1.767, 13.687, 4.89, 0.155, white)
    for (const s of sides) {
      g.rod(p(s * 0.864, 7.669, -1.945), p(s * 0.286, 5.758, -1.945), 0.143, iron, 8, 0.089)
      g.rod(p(0, 7.005, -1.945), p(s * 0.286, 5.758, -1.945), 0.077, iron, 7)
    }
    graphic(g, f, 300, 0, 4.91, -1.873, 6.119, 0.925)
    retail(g, glass, f, 0, 13.42, -1.536, true, 855, 3.42, white)
    for (const s of sides) block(world, f, 4.16 * s, -0.76, 5.33, 1.591, 8.83)
    block(world, f, 0, -0.91, 13.81, 1.81, 8.83, 3.31)
  })
  const f = face(g, b, 58)
  anchor(g, glass, 11289.81, 9449, () => {
    for (const [u, w, id, c] of [
      [11.68, 16.14, 303, 0x3b424a],
      [-1.89, 10.67, 309, 0xaf412f],
      [-15.067, 15.17, 302, 0x185441],
    ]) {
      f.box(u, 5.687, -0.274, w, 4.29, 0.678, c, types.panel)
      f.box(u, 7.907, -0.311, w + 0.043, 0.147, 0.793, zinc)
      f.box(u, 3.429, -0.621, w, 0.16, 0.947, iron)
      f.sign(id, u, 5.779, -0.679, w * 0.883, 1.877)
      retail(g, glass, f, u, w - 0.204, -0.589, true, id + 22, 3.312)
    }
    curb(g, f, -0.837, 58.751, 4.148)
  })
  for (const u of [-3.5, 2.7]) {
    const [x, z] = ground(f.p(u, 0.071, -2.64))
    g.cylinder(x, 0.071, z, 0.226, 0.685, iron, 9, 0.422)
    g.ball(x, 0.816, z, 0.407, 0.384, 0.378, 0x729c44, 7, 3)
  }
}

function centreWing(g: Batch, world: World, b: Building, glass?: Batch) {
  // Stepped west access between Shoppers and The Shops.
  for (const [i, h] of [
    [32, 5.24],
    [36, 7.132],
    [40, 5.39],
    [42, 5.04],
    [46, 4.88],
  ]) {
    let f = face(g, b, i)
    if (i === 32) f = { ...facade(g, 11303.94, 9182.21, 1.539), yaw: 1.539, w: 26.461 }
    anchor(g, glass, ...ground(f.p(0, 0, 0)), () => {
      const a = f.w
      f.box(0, h - 1.286, 0.104, a, 2.572, 0.681, cream, types.panel)
      f.box(0, h, -0.176, a + 0.22, 0.158, 0.394, silver)
      retail(g, glass, f, 0, a - 0.32, -0.551, true, 132 + i)
      if (i === 36) {
        f.sign(300, 0, h - 1.467, -0.355, a - 0.67, 1.65)
        f.box(0, 3.529, -1.76, 10.65, 0.359, 3.73, iron)
        for (const s of sides) f.box(5.03 * s, 1.73, -3.406, 0.184, 3.56, 0.172, silver)
      } else
        for (let j = -1; j <= 1; j++) {
          f.box((j * a) / 3, 4.072, -0.283, a * 0.278, 0.636, 0.149, [0x4a5361, 0x985e4a, 0x596b73][j + 1])
          for (let k = -2; k <= 2; k++)
            f.box((j * a) / 3 + k * 0.39, 4.077, -0.368, 0.246, 0.181, 0.041, warm)
        }
      curb(g, f, 0, a, 3.629)
    })
  }
  // Mapped main roof and the stepped glass pyramid behind the original entry.
  for (const [x, z] of [
    [11310.7, 9216.6],
    [11305.38, 9279.7],
    [11303.71, 9333.56],
    [11305.02, 9389.7],
  ]) {
    anchor(g, glass, x, z, () => {
      const f = facade(g, x, z, 0.032)
      f.box(0, 5.503, 0, 14.22, 2.247, 58, 0x959a98, types.panel)
      f.box(0, 6.648, 0, 14.64, 0.111, 58.16, 0xc4c7c4)
      for (let i = -1; i <= 1; i++) {
        f.box(0, 7.091, i * 18.83, 3.49, 0.854, 5.21, silver, types.panel)
        for (const s of sides) g.cylinder(...f.p(0, 7.51, i * 18.83 + 1.17 * s), 0.86, 0.099, iron, 9)
      }
    })
  }
  for (const [x, z, rise] of [
    [11305.64, 9417.77, 3.08],
    [11302.43, 9215.09, 2.41],
  ]) {
    anchor(g, glass, x, z, () => {
      g.cylinder(x, 5.54, z, 6.37, 1.63, cream, 8)
      g.cylinder(x, 7.17, z, 6.51, rise, 0x6caaa8, 8, 0.938, types.mirror)
      for (let j = 0; j < 8; j++) {
        const v = (j * tau) / 8
        g.rod(
          [x + 6.548 * cos(v), 7.206, z + 6.548 * sin(v)],
          [x + 0.965 * cos(v), 7.201 + rise, z + 0.966 * sin(v)],
          0.082,
          silver,
          5,
        )
      }
      g.cylinder(x, 7.17 + rise, z, 1.024, 0.214, steel, 8)
    })
  }
  // Loading bays, precast panels and rear entrances on the creek side.
  for (const [i, doors] of [
    [2, 4],
    [6, 8],
    [10, 5],
  ]) {
    const f = face(g, b, i)
    anchor(g, glass, ...ground(f.p(0, 0, 0)), () => {
      const gap = f.w / doors
      for (let j = 0; j < doors; j++) {
        const u = (j + 0.5 - doors / 2) * gap
        f.box(u, 2.247, -0.121, 4.021, 4.318, 0.295, 0x747b80)
        f.box(u, 2.203, -0.324, 3.729, 4.127, 0.267, silver, types.panel)
        f.box(u, 2.124, -0.481, 3.269, 0.491, 0.109, 0x273e4a, types.curtain)
        f.box(u, 4.422, -0.456, 4.71, 0.115, 1.11, zinc)
        for (const s of sides) f.box(u + s * 2.208, 0.626, -0.681, 0.184, 1.193, 0.167, amber)
      }
    })
  }
}

function arcade(g: Batch, world: World, b: Building, glass?: Batch) {
  // Intersect the mapped perimeter with roof courses. The southern three
  // breaks are the bounds of OSM tenancies 697173969, 697173970, 697173971.
  const clip = (p: Point[], z: number, sign: number) => {
    const out: Point[] = []
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        d = p[(i + 1) % p.length],
        inside = (a[1] - z) * sign >= 0
      if (inside) out.push(a)
      if (inside !== (d[1] - z) * sign >= 0)
        out.push([a[0] + ((d[0] - a[0]) * (z - a[1])) / (d[1] - a[1]), z])
    }
    return out
  }
  for (const [a, d, h] of [
    [9034, 9109.17, 6.76],
    [9109.17, 9133.2, 7.294],
    [9133.2, 9168.2, 6.68],
    [9168.2, 9336.5, 4.656],
    [9336.5, 9421.45, 5.328],
    [9421.45, 9478, 7.154],
  ]) {
    const p = clip(clip(b.p, a, 1), d, -1)
    anchor(g, glass, 11305, (a + d) * 0.5, () => {
      g.polygon({ p }, h, cream, types.panel, 0, 0xb3b2b0)
      g.polygon({ p }, h + 0.026, 0xb3b7b6, types.roofing)
      if (d < 9170 || a > 9420) mechanical(g, { p }, h + 0.045, Math.floor(a))
    })
  }
  world.obstacle({ ...b, height: 5.32 })
  const f = face(g, b, 48)
  block(world, f, 0, 22.06, 61.41, 44.47, 12.48, 4.59)
  world.obstacle({ p: clip(b.p, 9168.15, -1), height: 7.39, minHeight: 4.9 })
  world.obstacle({ p: clip(b.p, 9421.41, 1), height: 7.1, minHeight: 5.1 })
  shops(g, world, glass)
  pharmacy(g, world, glass)
  grocery(g, world, glass)
  northWing(g, world, b, glass)
  centreWing(g, world, b, glass)
}

function freshPro(g: Batch, world: World, b: Building, glass?: Batch) {
  const f = face(g, b, 7)
  const u = -6.23
  f.box(u, 5.384, -0.566, 33.64, 5.32, 1.414, 0xb1c6c9, types.panel)
  f.box(u, 7.981, -0.782, 34.09, 0.33, 1.82, iron)
  f.sign(304, u, 5.417, -1.324, 26.73, 2.481)
  f.box(u, 3.298, -0.733, 34.02, 0.319, 2.266, iron)
  retail(g, glass, f, u, 29.821, -0.911, true, 318, 3.139)
  for (const s of sides) {
    f.box(u + 15.685 * s, 1.517, -0.657, 1.261, 3.034, 1.428, steel)
    for (let j = 0; j < 16; j++) {
      const a = u + s * (3.63 + j * 0.725)
      f.box(a, 0.931, -2.185, 0.063, 1.79, 0.072, iron)
      f.box(a, 1.79, -2.185, 0.786, 0.069, 0.077, iron)
    }
  }
  curb(g, f, 0, 98.37, 3.594)
  for (let i = 0; i < 7; i++) {
    const [x, z] = ground(f.p(u, 0, -4.41 - i * 0.788))
    g.ground(x, z, 5.51, 0.399, 0.053, amber, types.lines, f.yaw)
  }
}

function padBuilding(g: Batch, world: World, b: Building, h: number, glass?: Batch) {
  const [x, z] = b.p[0]
  anchor(g, glass, x, z, () => {
    world.obstacle({ ...b, height: h })
    const cafe = b.id === 544681282,
      bank = b.id === 544681284,
      td = b.id === 544681335
    g.polygon(b, h, cafe ? 0x8f4e35 : cream, cafe ? types.brick : types.panel, 0, 0xb6b6ae)
    g.polygon(b, h + 0.032, 0xa9a8a2, types.roofing)
    if (b.id === 544681316) freshPro(g, world, b, glass)
    else {
      const id = cafe ? 220 : bank ? 11 : td ? 223 : b.id === 273631635 ? 306 : 0
      let entrance = false
      for (let i = 0; i < b.p.length; i++) {
        const f = face(g, b, i)
        if (f.w < 4.42) continue
        f.box(
          0,
          h - 0.28,
          -0.123,
          f.w + 0.34,
          0.617,
          0.441,
          bank ? 0x991f33 : td ? 0x19784b : cafe ? 0x665249 : iron,
        )
        f.box(0, h + 0.029, -0.231, f.w + 0.39, 0.124, 0.551, silver)
        windows(g, glass, f, 0, f.w - 0.899, 0.69, h - 1.468, -0.371, cafe ? iron : steel)
        if (!entrance) {
          swing(g, glass, f, 0, -0.657, 2)
          f.box(0, 3.139, -1.12, 4.459, 0.315, 2.387, zinc)
          entrance = true
        }
        if (id && f.w > 6.579) {
          const w = td ? 2.49 : Math.min(8.1, f.w - 1.5)
          f.sign(id, 0, h - 0.713, -0.532, w, td ? 1.871 : 1.237)
        }
      }
    }
    mechanical(g, b, h + 0.063, b.id)
  })
}

// Nine mapped shelters occupy three parallel islands. Keep the waiting
// areas open at the front, with glass and colliders only at the sides/back.
function shelter(g: Batch, world: World, x: number, z: number, yaw: number, glass?: Batch) {
  const f = facade(g, x, z, yaw),
    { p, box } = f
  anchor(g, glass, x, z, () => {
    for (const s of sides) {
      for (const v of [-0.753, 0.78]) box(s * 2.159, 1.278, v, 0.076, 2.581, 0.078, iron)
      box(s * 2.157, 1.306, 0, 0.067, 0.127, 1.573, 0xdf6e38)
      pane(
        glass,
        [
          p(s * 2.146, 0.239, -0.73),
          p(s * 2.146, 0.239, 0.757),
          p(s * 2.146, 2.402, 0.757),
          p(s * 2.146, 2.402, -0.73),
        ],
        glassColor,
      )
      box(s * 2.171, 2.454, 0, 0.098, 0.155, 1.612, iron)
      block(world, f, s * 2.161, 0, 0.09, 1.543, 2.518)
    }
    windowWall(g, glass, f, 0, 0.234, 2.428, 0.779, 4.33, 3, iron, glassColor)
    block(world, f, 0, 0.55, 4.323, 0.57, 2.611)
    box(0, 1.271, 0.782, 4.322, 0.091, 0.068, 0xdf6e38)
    for (let j = -4; j < 4; j++) {
      const end = (u: number, k: number) => p(u, 2.764 - 0.238 * (k / 4) ** 2, k * 0.243)
      g.quad(end(-2.356, j), end(2.356, j), end(2.356, j + 1), end(-2.356, j + 1), 0x5e6c73)
      for (const u of [-2.369, 0, 2.369]) g.rod(end(u, j), end(u, j + 1), 0.041, iron, 5, 0.041, false)
    }
    for (const s of sides) box(0, 2.481, s * 0.936, 4.826, 0.171, 0.179, iron)
    box(-2.113, 1.297, 0, 0.177, 2.017, 1.318, iron)
    box(-2.019, 1.317, 0, 0.077, 1.873, 1.227, 0x548695, types.panel)
    f.sign(33, 1.674, 2.496, -1.028, 0.974, 0.235)
    bench(g, ...ground(p(0, 0, 0.174)), yaw)
  })
}

function post(g: Batch, x: number, z: number, yaw: number, index: number) {
  const { p, box, sign } = facade(g, x, z, yaw)
  anchor(g, undefined, x, z, () => {
    g.cylinder(x, 0.047, z, 0.073, 3.627, 0x1e4463, 8)
    box(0.346, 2.756, 0, 0.632, 1.656, 0.135, white)
    box(0.346, 2.567, -0.079, 0.591, 0.461, 0.073, index === 8 || index === 6 ? 0x345c82 : 0xf26527)
    sign(33, 0.349, 3.414, -0.096, 0.599, 0.198)
    graphic(g, { p, box, sign }, 306, 0.355, 3.162, -0.086, 0.627, 0.163)
    for (let j = 0; j < 4; j++) box(0.35, 2.26 - j * 0.063, -0.083, 0.485, 0.018, 0.017, steel)
    const start = g.uv.length
    g.quad(
      p(0.141, 2.305, -0.129),
      p(0.547, 2.305, -0.129),
      p(0.547, 2.825, -0.129),
      p(0.141, 2.825, -0.129),
      41 << 16,
      types.sign,
      1 / 16,
    )
    for (let j = start; j < g.uv.length; j += 2) g.uv[j] += index / 16
  })
}
function pole(g: Batch, world: World, x: number, z: number, h = 11.63) {
  if (world.onRoad(x, z, 0.241)) return
  anchor(g, undefined, x, z, () => {
    g.cylinder(x, 0.02, z, 0.316, 0.717, 0xada99c, 9, 0.273)
    g.cylinder(x, 0.623, z, 0.139, h - 0.614, steel, 7, 0.073)
    for (const a of [0, quarter]) {
      const f = facade(g, x, z, a)
      f.box(0, h - 0.177, 0, 2.07, 0.101, 0.118, steel)
      for (const s of sides) {
        f.box(s * 0.964, h, 0, 1.022, 0.203, 0.551, steel)
        f.box(s * 0.964, h - 0.115, 0, 0.961, 0.048, 0.498, 0xf7f4e2, types.glow)
      }
    }
    world.block(x, z, 0.332, 0.332, h)
  })
}

export function westwoodTerminal(g: Batch, world: World, glass?: Batch) {
  // Platforms C through G wrap the small operations building on the centre
  // island. The 7 Airport bus faces east with its doors against C.
  g.ground(11313.54, 9623.7, 80.05, 57.63, 0.004, 0x797d7e, types.road)
  for (const [x, z, w, d, a] of [
    [11312.4, 9601.07, 58.36, 6.67, -0.024],
    [11312.88, 9622.67, 58.69, 9.34, -0.003],
    [11311.32, 9647.5, 58.5, 8.1, -0.088],
  ]) {
    const f = facade(g, x, z, a)
    const ends = (u: number, v: number) => ground(f.p((u * w) / 2, 0, (v * d) / 2))
    const shape = {
      p: [
        ends(-1, -0.78),
        ends(-0.963, -1),
        ends(0.93, -1),
        ends(1, -0.569),
        ends(1, 0.64),
        ends(0.95, 1),
        ends(-0.951, 1),
        ends(-1, 0.49),
      ],
    }
    g.polygon(shape, 0.126, 0xc8c1b6, types.concrete, 0.025, 0xd5cfc4)
    for (const s of sides) {
      const [a, b] = ground(f.p(0, 0, (d / 2 - 0.197) * s))
      g.ground(
        a,
        b,
        w * 0.91,
        0.282,
        0.139,
        0xecc732,
        types.lines,
        -Math.atan2(shape.p[2][1] - shape.p[1][1], shape.p[2][0] - shape.p[1][0]),
      )
    }
    for (let j = -7; j < 8; j++) f.box(3.51 * j, 0.1247, 0, 0.027, 0.0055, d - 0.54, 0x8f8c87)
  }
  for (const [x, z, a] of [
    [11298.68, 9600.96, -0.021],
    [11314.92, 9600.78, 3.121],
    [11329.36, 9601.22, -0.024],
    [11302.23, 9623.17, 0],
    [11311.53, 9623.33, Math.PI],
    [11330.94, 9623.58, Math.PI],
    [11297.64, 9646.23, -0.044],
    [11310.25, 9646.47, -0.079],
    [11325.06, 9647.22, -0.105],
  ])
    shelter(g, world, x, z, a, glass)
  const stops = [
    [11303.54, 9643.53, -0.042],
    [11285.68, 9645.64, -0.09],
    [11301.71, 9626.68, Math.PI],
    [11317.26, 9626.81, Math.PI],
    [11335.4, 9626.68, Math.PI],
    [11318.66, 9618.75, 0],
    [11302.12, 9618.81, 0],
    [11338.14, 9602.46, 3.14],
    [11319.47, 9651.17, 3.04],
  ]
  for (const [i, [x, z, a]] of stops.entries()) post(g, x, z, a, i)
  for (const [x, z, a, id] of [
    [11296.71, 9629.055, -quarter, 307],
    [11323.51, 9616.178, quarter, 33],
  ]) {
    anchor(g, glass, x, z, () => {
      bus(g, world, x, z, a, id)
      const f = facade(g, x, z, a)
      const [u, v] = ground(f.p(1.331, 0, -4.04))
      facade(g, u, v, a - quarter).sign(id, 0, 2.135, -0.04, 1.822, 0.32)
      for (let j = -2; j <= 2; j++) {
        f.box(1.307, 1.273, j * 1.55, 0.083, 0.059, 1.349, silver)
        f.box(1.344, 1.827, j * 1.55 + 0.693, 0.052, 1.131, 0.051, iron)
      }
    })
  }
  for (const x of [11288.6, 11339.22])
    for (const z of [9611.12, 9635.81])
      for (let j = -4; j <= 4; j++) g.ground(x, z + j * 1.38, 3.18, 0.495, 0.053, white, types.lines)
  for (const [x, z] of [
    [11288, 9600],
    [11285.4, 9648.12],
    [11316.19, 9622.65],
    [11333.23, 9648.53],
    [11332.43, 9601.26],
  ])
    pole(g, world, x, z, 8.51)
  for (const [x, z, a] of [
    [11306.866, 9601.34, 0],
    [11322.74, 9623.033, 3.136],
    [11317.118, 9646.35, -0.095],
  ]) {
    anchor(g, glass, x, z, () => {
      bench(g, x, z, a)
      g.cylinder(x + 2.05, 0.13, z, 0.309, 0.963, iron, 8)
      g.cylinder(x + 2.05, 1.074, z, 0.339, 0.113, steel, 8, 0.158)
    })
  }
}

function pylon(g: Batch, world: World, x: number, z: number, yaw: number) {
  const { p, box, sign } = facade(g, x, z, yaw)
  anchor(g, undefined, x, z, () => {
    box(0, 3.943, 0, 4.643, 7.886, 0.721, 0xc5c5bf, types.panel)
    for (const s of sides) box(2.376 * s, 4.034, 0, 0.161, 8.069, 0.967, silver)
    box(0, 0.363, 0, 5.146, 0.681, 1.31, 0xb5afa4, types.concrete)
    sign(300, 0, 7.31, -0.428, 4.39, 0.814)
    sign(305, 0, 6.336, -0.418, 4.206, 0.817)
    for (const [i, id] of [217, 223, 218, 11, 303, 308, 302, 309].entries()) {
      sign(id, ((i % 2) - 0.5) * 2.155, 5.302 - Math.floor(i / 2) * 0.873, -0.418, 1.934, 0.644)
    }
    world.block(x, z, 1.01, 4.7, 8.03)
  })
}
function grounds(g: Batch, world: World) {
  // Mapped parking lights, plus the four-headed standards visible from
  // the Shops, LCBO and pharmacy. Parked rows are streamed separately.
  for (const [x, z, h] of [
    [11248.06, 9572.99],
    [11248.86, 9538.36],
    [11250.28, 9504.53],
    [11217.17, 9422.34],
    [11230.14, 9354.86, 12.5],
    [11226.63, 9335.35, 12.67],
    [11217.8, 9282.98],
    [11265.57, 9423.14],
    [11269.24, 9460.49],
    [11270.18, 9163.18],
    [11271.61, 9126.42],
    [11272.061, 9093.14, 12.686],
    [11269.73, 9054.45],
  ])
    pole(g, world, x, z, h)
  pylon(g, world, 11192.68, 9211.86, 1.54)
  pylon(g, world, 11200.58, 9487.89, 1.62)
  // The northeast parking extension in front of FreshPro is mapped as
  // paving. Mark the surveyed parking aisles, keeping the walk clear.
  g.ground(11305.02, 9536.08, 36.21, 83.92, -0.009, 0x838887, types.road, 0.018)
  const rng = random(91570)
  for (const [z, left] of [
    [9504.48, 11293.65],
    [9521.08, 11291.95],
    [9538.23, 11291.84],
    [9556.37, 11291.73],
    [9572.63, 11291.234],
  ]) {
    for (let j = 0; j < 9; j++)
      for (const s of sides) {
        const x = left + j * 2.977,
          v = z + 2.76 * s
        if (world.onRoad(x, v, 2.47)) continue
        g.ground(x - 1.473, v, 0.09, 5, 0.035, 0xe6d1a1, types.lines)
        if (rng() > 0.331) continue
        anchor(g, undefined, x, v, () => parked(g, x, v, 0.037, s < 0 ? 0 : Math.PI, rng))
        world.block(x, v, 1.79, 4.343, 1.609)
      }
  }
  for (const [x, z] of [
    [11187.9, 9188.2],
    [11192.5, 9247.2],
    [11197.97, 9276.25],
    [11201.4, 9340.8],
    [11204.9, 9387.6],
    [11203.1, 9409.8],
    [11210.9, 9492.6],
    [11212.7, 9538.7],
    [11213.9, 9572.144],
    [11219.8, 9601.92],
  ]) {
    if (world.blocked(x, z, 0, 0.77) || world.onRoad(x, z, 1.616)) continue
    anchor(g, undefined, x, z, () => tree(g, x, z, 5.6 + rng() * 2.7, Math.floor(z), false, false))
  }
}

export function westwood(g: Batch, world: World, glass?: Batch) {
  for (const b of world.city.buildings) {
    const h = heights.get(b.id)
    if (h === undefined) continue
    if (b.id === 442592212) arcade(g, world, b, glass)
    else padBuilding(g, world, b, h, glass)
  }
  grounds(g, world)
}
