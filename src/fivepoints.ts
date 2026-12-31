// Cooksville, "Five and Ten". Dimensions in the game's rotated metre grid.
// OSM outlines and POIs, checked against the NRCan 1 m surface minus terrain.
// Commons photo titles are noted beside the features they informed.
import { facade, mechanical, silver, chalk } from './architecture.ts'
import { type Batch, types, cos, sin, type V } from './geometry.ts'
import { bench, tree } from './props.ts'
import { elevation } from './terrain.ts'
import { signal } from './streets.ts'
import { type Building, type Point, type World } from './world.ts'

const halfPi = Math.PI / 2,
  stone = 0xc2b9aa,
  frame = 0x363839,
  concrete = 0xb7b6ad,
  ink = 0x222831,
  glass = 0x75929d,
  white = 0xeae8de

const heights = new Map([
  [49231450, 12.1],
  [49230737, 22.2],
  [49230739, 6.4],
  [34177264, 6.27],
  [55261621, 6.54],
  [55261630, 7.3],
  [55261529, 6.54],
  [49231451, 6.77],
  [49231452, 4.06],
  [49230740, 4.47],
])
export const fivepointsBuildings = new Set(heights.keys())

// District rings wind clockwise. Reverse the edge so the panes and lettering
// always face outwards, including the splayed corners of the Colonnade.
function wall(g: Batch, b: Building, i: number) {
  const [x, z] = b.p[(i + 1) % b.p.length],
    [u, v] = b.p[i]
  const yaw = Math.atan2(z - v, u - x)
  return { ...facade(g, (x + u) / 2, (z + v) / 2, yaw), w: Math.hypot(u - x, v - z), yaw }
}

type Face = ReturnType<typeof wall>
function pane(
  g: Batch,
  f: Face,
  u: number,
  a: number,
  b: number,
  w: number,
  c: number,
  v = -0.075,
  n = 1,
  h = 1,
) {
  const p = f.p
  g.quad(
    p(u - w / 2, a, v),
    p(u + w / 2, a, v),
    p(u + w / 2, b, v),
    p(u - w / 2, b, v),
    c,
    types.smoked,
    n * 1.55,
    h * 2,
  )
}

function door(g: Batch, f: Face, u: number, height: number, wide = false, rise = 0) {
  const w = wide ? 2.14 : 1.12
  pane(g, f, u, 0.06, height, w, 0x56727e, -0.211, wide ? 2 : 1)
  for (const d of [-1, 1]) {
    f.box(u + (d * w) / 2, height * 0.5, -0.24, 0.082, height, 0.13, silver)
    if (wide || d > 0) f.box(u + d * (wide ? 0.105 : 0.42), 1.14 + rise, -0.337, 0.049, 0.6, 0.053, chalk)
  }
  f.box(u, height, -0.226, w + 0.13, 0.108, 0.137, silver)
  f.box(u, 1.03 + rise, -0.242, w, 0.077, 0.08, 0xccccbf)
  if (wide) f.box(u, height * 0.5, -0.23, 0.082, height, 0.094, silver)
}

// Each unit gets a glazed display, transom, projecting fascia and entrance.
// Individual tenancies follow mapped frontages rather than a repeating strip.
function shop(g: Batch, f: Face, u: number, w: number, id: number, h: number, color: number, flip = false) {
  const side = flip ? -1 : 1
  // Door hardware follows the pavement even on the 90 m sloping frontage.
  const [x, , z] = f.p(u, 0, 0)
  const rise =
    x < 735 && z >= -2138 && z <= -2045 && x >= 687
      ? Math.max(-0.68, elevation(x, z) - elevation(710.6, -2091.6))
      : 0
  const a = h - 1.08
  pane(g, f, u, 0.125, a + 0.19, w - 0.15, glass, -0.108, Math.max(1, Math.round(w / 1.3)))
  f.box(u, a + 0.61, -0.204, w - 0.078, 0.896, 0.55, color)
  if (id) f.sign(id, u, a + 0.61, -0.569, Math.min(w - 0.225, 7.8), 0.793)
  f.box(u, h + 0.015, -0.248, w, 0.08, 0.66, silver)
  f.box(u, a - 0.26, -0.162, w - 0.12, 0.073, 0.19, frame)
  f.box(u - side * (w / 2 - 0.083), a * 0.5, -0.133, 0.185, a, 0.225, color)
  if (w >= 3.5) door(g, f, u + side * (w * 0.5 - 0.972), a - 0.285, false, rise)
  if (w > 4.5) {
    // Individual paper notices inside the shop window.
    for (const d of [0, 1])
      f.box(
        u - side * (w * 0.5 - 0.805 - d * 0.46),
        1.45 + d * 0.14 + rise,
        -0.123,
        0.395,
        0.542,
        0.019,
        d ? 0xd5d9cd : 0xddd2af,
      )
  }
}

function shell(g: Batch, b: Building, colour: number, k = types.panel) {
  g.polygon(b, b.height, colour, k, -0.12, 0x807e79)
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i)
    f.box(0, b.height + 0.098, 0, f.w + 0.17, 0.266, 0.28, colour)
  }
  mechanical(g, b, b.height, b.id)
}

// NW corner. The lower two floors of 3024 have pale stepped stone trim.
// The third floor is set off by dark bronze glazing. See Commons photos
// "Hurontario St. from Dundas St 2022" and "The people.... (6164870892)".
function colonnade(g: Batch, b: Building) {
  const tenants: number[][] = [[], [101, 0, 0, 0, 0, 0, 0, 102], [99, 99], [0, 100, 0, 0, 99]]
  shell(g, b, stone)
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i)
    const { box, w } = f
    const n = Math.max(1, Math.round(w / 6.46)),
      unit = w / n
    const show = i <= 4 || i === 9
    box(0, 8.75, -0.148, w + 0.32, 0.79, 0.395, 0xd7cebc)
    box(0, 9.18, -0.207, w + 0.48, 0.095, 0.448, 0x918876)
    pane(g, f, 0, 9.28, 12.035, w + 0.024, 0x544e4a, -0.05, n * 4, 1)
    box(0, 12.079, -0.08, w + 0.19, 0.168, 0.22, frame)
    if (!show) {
      pane(g, f, 0, 5.05, 7.58, w - 0.94, 0x5b6264, -0.055, n * 3)
      continue
    }
    box(0, 4.51, -0.25, w + 0.48, 0.67, 0.72, 0xc9bdaf)
    box(0, 4.872, -0.283, w + 0.59, 0.089, 0.87, 0xe1dbcd)
    box(0, 4.979, -0.227, w + 0.49, 0.095, 0.69, 0x998e82)
    box(0, 8.166, -0.289, w + 0.52, 0.203, 0.836, 0xe0d9ca)
    box(0, 8.32, -0.246, w + 0.46, 0.075, 0.758, 0x837769)
    for (let j = 0; j < n; j++) {
      const u = unit * (j + 0.5 - n / 2)
      pane(g, f, u, 5.195, 7.755, unit - 0.78, 0x746e67, -0.103, 4)
      box(u, 5.164, -0.17, unit - 0.56, 0.122, 0.278, 0xd4cbbb)
      const id = tenants[i]?.[j] ?? 0
      const shade =
        id === 99 ? 0x252221 : id === 101 ? 0x187044 : [0x234550, 0x694443, 0x312e2c, 0x56534f][(i + j) % 4]
      if (i === 2) {
        if (!j) shop(g, f, 0, w - 0.65, 99, 4.11, shade, true)
      } else shop(g, f, u, unit - 0.2, id, 4.09, shade, j % 2 === 0)
    }
    for (let j = 0; j <= n; j++) {
      const u = unit * (j - n / 2)
      box(u, 2.13, -0.18, 0.44, 4.26, 0.488, 0xcac0ae, types.panel)
      box(u, 3.785, -0.245, 0.62, 0.672, 0.567, 0xd8cebc)
      box(u, 6.56, -0.18, 0.542, 3.06, 0.419, 0xd9d2c5)
    }
    if (i === 2) f.sign(81, 0, 10.65, -0.183, 8.92, 1.897)
  }
  // The lower parapet flashes at the two returns, behind the main frontage.
  for (const x of [717.7, 725.5]) g.box(x, 12.946, -2101, 4.1, 1.73, 8.91, 0xb6b1a8, 0.048, types.panel)
}

// 3025 Hurontario. Cast concrete grid with splayed recesses and pairs
// of tinted panes per bay. NRCan picks up the rooftop aerials at 26.7 m.
function offices(g: Batch, b: Building) {
  shell(g, b, 0xbab3a5)
  for (let i = 0; i < 4; i++) {
    const f = wall(g, b, i),
      n = i % 2 ? 12 : 10,
      w = f.w / n
    for (let j = 0; j < n; j++) {
      const a = w * (j + 0.5 - n / 2)
      f.box(a - w / 2, 13.126, -0.19, 0.217, 18.34, 0.485, 0xd6d1c4)
      for (let k = 0; k < 5; k++) {
        const y = 4.38 + k * 3.56
        const wide = w - 0.543
        pane(g, f, a, y, y + 2.06, wide, (j * 5 + k) % 9 < 4 ? 0x747779 : 0xb8b7ab, -0.11, 2)
        // Angled sill catches the sun, the top of the reveal stays dark.
        f.box(a, y - 0.13, -0.139, w - 0.12, 0.291, 0.46, 0xaba696)
        f.box(a, y + 2.129, -0.198, w - 0.08, 0.138, 0.474, 0xe2dbcc)
      }
    }
    f.box(0, 4.025, -0.175, f.w + 0.53, 0.44, 0.762, 0x9b9789)
    f.box(0, 22.17, -0.179, f.w + 0.62, 0.21, 0.823, 0xdad7c9)
    for (let j = 0; j < 4; j++)
      shop(
        g,
        f,
        f.w * (j / 4 - 0.375),
        f.w / 4,
        i === 1 || i === 2 ? (j === 0 ? 103 : 0) : 0,
        3.594,
        j === 0 ? 0xe0ddcf : [0x385875, 0x343b42, 0x8d4d34, 0x3b6f66][j],
      )
  }
  g.box(798.2, 23.65, -2068.5, 12, 2.9, 8, 0xb4b2a9, -0.016, types.panel)
  for (let j = 0; j < 7; j++) {
    const x = 783.6 + (j % 2) * 1.52,
      z = -2079.4 + j * 3.43
    const h = 2.53 + (j % 3) * 0.56
    g.cylinder(x, b.height, z, 0.075, h + 0.525, 0x737578, 5)
    g.box(x - 0.097, b.height + h, z, 0.267, 1.43, 0.36, 0xdddcd5)
    g.rod([x, b.height + 1.95, z], [x + 2.06, b.height, z], 0.031, 0x898a86, 4)
  }
}

// Northeast bank. The full-height shopfront faces Dundas with a second
// banking hall window and a staff entrance on the longer Hurontario side.
function cibc(g: Batch, b: Building) {
  shell(g, b, 0xa2998b)
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i)
    const { w, box } = f
    box(0, 0.334, -0.072, w + 0.126, 0.691, 0.181, 0x5c473e)
    box(0, 6.473, -0.157, w + 0.62, 0.226, 0.672, 0x443d39)
    if (i === 3 || i === 4) {
      const d = i === 3 ? 0 : 4.535,
        width = i === 3 ? 9.28 : 12.92
      pane(g, f, d, 0.61, 4.59, width, 0x4e6a79, -0.128, Math.round(width / 1.53))
      for (const k of [-1, 1]) box(d + k * width * 0.5, 2.698, -0.184, 0.147, 4.39, 0.329, 0x433937)
      box(d, 2.325, -0.174, width, 0.089, 0.117, 0x22282a)
      box(d, 5.338, -0.197, width, 1.34, 0.367, 0x932537)
      const a = i === 3 ? 1 : -1
      f.sign(11, d - a * width * 0.305, 5.328, -0.414, 3, 1.12)
      f.sign(104, d + a * width * 0.281, 5.364, -0.407, 3.148, 0.505)
      box(d, 4.655, -0.248, width + 0.24, 0.151, 0.518, 0xccc5b9)
      if (i === 3) {
        door(g, f, 0.139, 2.664, true)
        box(0.139, 2.86, -0.597, 3.651, 0.215, 1.23, 0x83786b)
      } else {
        door(g, f, -6.957, 2.535)
        box(-6.957, 2.692, -0.352, 1.92, 0.19, 0.918, frame)
        f.sign(11, 11.531, 5.321, -0.18, 1.23, 0.739)
      }
    }
  }
}

// 2 Dundas West. Leave the walk beneath the bank's perimeter canopy open.
// The setback and pale colonnade draw on "Diversity (6161550876)".
function rbc(g: Batch, b: Building, world: World) {
  const inner: Building = {
    ...b,
    p: [
      [719.85, -2182.05],
      [719.43, -2208],
      [699.54, -2207.58],
      [700.48, -2181.22],
    ],
  }
  g.polygon(inner, 4.58, stone, types.panel, -0.137, 0xbfb9b0)
  g.polygon(b, b.height, 0xdddcd4, types.panel, 4.426, 0x9d9992)
  g.polygon(b, 4.425, 0xa9a396)
  mechanical(g, b, b.height, 452)
  world.obstacle({ ...inner, height: 4.57 })
  world.obstacle({ ...b, minHeight: 4.426 })
  for (let i = 0; i < 4; i++) {
    const f = wall(g, b, i),
      paneWall = wall(g, inner, i)
    f.box(0, 6.296, 0, f.w + 0.21, 0.155, 0.39, 0xa1a3a0)
    if (i === 1 || i === 2) continue
    const bays = i === 0 ? 5 : 4
    const width = paneWall.w - 0.66
    pane(g, paneWall, 0, 0.694, 4.27, width, 0x547179, -0.092, bays * 3)
    for (let j = 0; j <= bays; j++) {
      const u = (f.w - 0.72) * (j / bays - 0.5)
      f.box(u, 2.257, 0.338, 0.62, 4.577, 0.67, 0xc8c6bd, types.panel)
      f.box(u, 0.171, 0.338, 0.685, 0.377, 0.733, 0x6e746e)
      const [x, , z] = f.p(u, 0, 0.338)
      world.block(x, z, 0.633, 0.677, 4.516)
      if (j !== bays) f.box(u + f.w / (2 * bays), 4.408, 0.809, 0.287, 0.04, 0.289, 0xffefbd, types.glow)
    }
    for (const y of [0.707, 1.874, 3.047]) paneWall.box(0, y, -0.109, width + 0.25, 0.063, 0.143, 0x303539)
    paneWall.box(0, 0.648, -0.145, width + 0.29, 0.112, 0.357, 0xd5d5c8)
    if (i === 3) door(g, paneWall, 4.82, 2.74, true)
    f.sign(105, i === 3 ? -3.41 : 6.14, 5.345, -0.195, 8.98, 1.254)
  }
}

// The red two-storey shop at 14 Dundas East and its hipped roof are visible
// behind the landmark in "Cooksville sign." (2022) and "Cooksville Ontario".
function minAMart(g: Batch, b: Building) {
  g.polygon(b, b.height, 0x9a503d, types.brick, -0.12, 0x594e48)
  const f = wall(g, b, 3),
    side = wall(g, b, 2)
  const { p } = f
  const hip = [
    p(-4.758, 6.56, -0.435),
    p(4.758, 6.56, -0.435),
    p(4.758, 6.56, 16.878),
    p(-4.758, 6.56, 16.878),
  ]
  const a = p(0, 9.046, 4.638),
    d = p(0, 9.046, 12.033)
  g.tri(hip[0], hip[1], a, 0x544843)
  g.tri(hip[2], hip[3], d, 0x544843)
  g.quad(hip[1], hip[2], d, a, 0x685a52, types.roofing, 15, 5)
  g.quad(hip[3], hip[0], a, d, 0x483d39, types.roofing, 15, 5)
  f.box(2.7, 8.107, 9.37, 0.77, 2.18, 0.843, 0x8c5244, types.brick)
  f.box(2.7, 9.216, 9.37, 0.917, 0.138, 1.046, 0x948c81)
  for (const face of [f, side]) {
    face.box(0, 6.49, -0.138, face.w + 0.85, 0.226, 0.613, 0xc2beb5)
    for (const d of [-1, 1]) {
      const u = d * face.w * 0.265
      face.box(u, 4.869, -0.091, 1.316, 1.847, 0.214, chalk)
      pane(g, face, u, 4.046, 5.707, 1.128, 0x43515e, -0.211)
      face.box(u, 4.628, -0.241, 1.12, 0.084, 0.103, white)
      face.box(u, 4.003, -0.181, 1.453, 0.143, 0.196, white)
    }
    const x = face === f ? 0 : 2.284
    pane(g, face, x, 0.47, 2.624, 7.74, 0x423e3d, -0.094, 6)
    face.sign(106, x, 3.021, -0.31, 7.54, 0.784)
    face.box(x, 2.564, -0.384, 7.69, 0.116, 0.89, frame)
    for (let j = -3; j <= 3; j++)
      face.box(x + j, 1.416, -0.128, 0.666, 0.435, 0.1, [0xdbb556, 0xf2e8da, 0xa63227][(j + 3) % 3])
    door(g, face, x - 1.226, 2.322)
  }
  side.box(-5.683, 1.392, -0.098, 3.573, 2.894, 0.284, 0xc8c0b2)
  for (let i = 0; i < 13; i++) side.box(-5.683, 0.264 + i * 0.189, -0.231, 3.445, 0.03, 0.038, 0x767875)
}

function neighbours(g: Batch, b: Building) {
  const pay = b.id === 55261529,
    newin = b.id === 55261630
  shell(g, b, pay ? 0xae9482 : b.id === 49231451 ? 0xe4dece : 0x824b40, pay ? types.panel : types.brick)
  const f = wall(g, b, newin ? b.p.length - 1 : pay ? 3 : 1)
  const n = newin ? 8 : pay ? 3 : b.id === 49230740 ? 7 : b.id === 49231452 ? 1 : 2
  const w = f.w / n
  for (let j = 0; j < n; j++) {
    const a = (j + 0.5 - n / 2) * w
    const id = newin ? [0, 0, 0, 0, 0, 0, 108, 109][j] : pay && j === n - 1 ? 107 : 0
    shop(
      g,
      f,
      a,
      w - 0.133,
      id,
      pay ? 3.017 : 3.517,
      id === 107 ? 0xecc60d : [0x24314d, 0x892e31, 0xe3d2a9, 0x314641, 0x347b84][j % 5],
    )
    if (b.height < 5) continue
    pane(g, f, a, 3.87, b.height - 0.686, w - 0.821, 0x5a6066, -0.065, Math.round(w / 1.45))
    f.box(a, 3.743, -0.119, w - 0.61, 0.203, 0.242, 0xb7b4a9)
    if (j % 3 === 0) f.box(a + 0.122, 4.237, -0.115, w * 0.51, 0.704, 0.129, 0xd8d7cf)
  }
  if (pay) {
    const west = wall(g, b, 2)
    pane(g, west, 0, 0.39, 2.498, 7.714, glass, -0.103, 5)
    pane(g, west, 0, 3.587, 5.16, 7.562, glass, -0.098, 4)
    west.sign(107, 0, 5.892, -0.248, 7.28, 1.12)
    door(g, west, -2.688, 2.54)
  }
}

// White channel lettering above the galvanised pergola. Build the individual
// strokes in 3D so the inside and outside faces separate in oblique views.
function letters(g: Batch, p: ReturnType<typeof facade>['p']) {
  const front = 0xfff5dc,
    rear = 0x242e36
  const slab = (a: Point, b: Point, c: Point, d: Point, first = true, last = true) => {
    const pts = [a, b, c, d]
    const [A, B, C, D] = pts.map(([u, y]) => p(u, y, -0.31))
    const [e, f, h, i] = pts.map(([u, y]) => p(u, y, 0.08))
    g.quad(A, B, C, D, front)
    g.quad(e, f, h, i, rear)
    g.quad(A, B, f, e, rear)
    g.quad(D, C, h, i, rear)
    if (first) g.quad(A, D, i, e, rear)
    if (last) g.quad(B, C, h, f, rear)
  }
  function stroke(u: number, y: number, v: number, t: number, width = 0.307) {
    const w = (width * 0.5) / Math.hypot(v - u, t - y)
    const dx = (t - y) * w,
      dy = (u - v) * w
    slab([u - dx, y - dy], [v - dx, t - dy], [v + dx, t + dy], [u + dx, y + dy])
  }
  function arc(x: number, y: number, r: number, thickness: number, start: number, end: number) {
    const n = Math.ceil((end - start) * 4.5)
    for (let i = 0; i < n; i++) {
      const point = (a: number, s: number): Point => [
        x + s * cos(start + ((end - start) * a) / n),
        y + s * sin(start + ((end - start) * a) / n),
      ]
      slab(
        point(i, r),
        point(i + 1, r),
        point(i + 1, r - thickness),
        point(i, r - thickness),
        i === 0,
        i === n - 1,
      )
    }
  }
  const y = 4.138,
    full = y + 2.165
  arc(2.54, 2.706, 2.429, 0.832, 0.76, Math.PI * 2 - 0.76)
  // Original coloured inlays suggest the painted produce and garden motifs
  // on the initial without baking a photographed billboard into the world.
  for (let i = 0; i < 14; i++) {
    const a = 0.989 + i * 0.326,
      u = 2.54 + 2.006 * cos(a),
      v = 2.706 + 2.006 * sin(a)
    const c = [0x8a3374, 0xf1ae26, 0xcf343e, 0x288d99, 0x729b32, 0xcb3b2d][i % 6]
    g.rod(p(u, v, -0.319), p(u, v, -0.333), 0.215, c, 9)
    g.tri(
      p(u + 0.02, v + 0.17, -0.336),
      p(u + 0.31, v + 0.279, -0.336),
      p(u + 0.129, v + 0.082, -0.336),
      0x52933a,
    )
    g.tri(
      p(u - 0.011, v + 0.15, -0.336),
      p(u - 0.203, v + 0.291, -0.336),
      p(u - 0.164, v + 0.123, -0.336),
      0x6fa93b,
    )
  }
  for (const x of [5.374, 7.325]) arc(x, y + 0.837, 0.831, 0.304, 0, Math.PI * 2)
  stroke(8.75, y, 8.75, full)
  stroke(8.75, y + 0.661, 9.807, y + 1.57)
  stroke(9.031, y + 0.929, 9.866, y + 0.064)
  arc(10.997, y + 1.157, 0.519, 0.286, 0.451, 4.605)
  arc(10.892, y + 0.518, 0.519, 0.286, Math.PI + 0.451, Math.PI * 2 + 1.569)
  stroke(11.951, y + 1.579, 12.666, y + 0.046)
  stroke(12.59, y + 0.046, 13.29, y + 1.579)
  stroke(13.917, y, 13.917, y + 1.57)
  g.rod(p(13.917, y + 1.992, -0.3), p(13.917, y + 1.992, 0.082), 0.223, rear, 14)
  g.rod(p(13.917, y + 1.992, -0.315), p(13.917, y + 1.992, -0.31), 0.225, front, 14)
  for (const x of [14.763, 15.593]) stroke(x, y, x, full)
  arc(17.028, y + 0.837, 0.831, 0.297, 0, Math.PI * 2 - 0.598)
  stroke(16.438, y + 0.895, 17.848, y + 0.895, 0.256)
}

function pergola(g: Batch, world: World) {
  // The roof runs the length of the middle path between the five individually
  // mapped beds of Four Corners. NRCan shows the top just above 4 metres.
  const start = g.positions.length
  const { p, box } = facade(g, 777.352, -2176.74, halfPi + 0.026)
  box(12.422, 3.953, 1.458, 24.32, 0.114, 3.508, 0x6b7379, types.smoked)
  for (let i = 0; i <= 31; i++) box(0.537 + i * 0.767, 3.847, 1.463, 0.117, 0.202, 3.568, 0x707677)
  for (const d of [0, 2.924]) {
    box(12.499, 3.967, d, 24.249, 0.297, 0.228, 0xaba99b)
    box(12.512, 4.118, d, 24.339, 0.036, 0.251, silver)
    for (let i = 0; i < 8; i++) {
      const u = 0.79 + i * 3.34
      if (!d && i === 0) continue
      box(u, 1.964, d, 0.149, 4.013, 0.153, 0x8e8d80)
      box(u, 3.852, d, 0.383, 0.389, 0.324, silver)
      box(u, 0.116, d, 0.493, 0.246, 0.496, concrete)
      box(u, 0.261, d, 0.308, 0.144, 0.305, 0xaba89d)
      const [x, , z] = p(u, 0, d)
      world.block(x, z, 0.296, 0.296, 3.999)
    }
  }
  const rim = (u: number, v: number): Point => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  world.obstacle({
    p: [rim(0.26, -0.23), rim(24.6, -0.23), rim(24.6, 3.2), rim(0.26, 3.2)],
    minHeight: 3.683,
    height: 4.11,
  })
  world.obstacle({
    p: [rim(0.16, -0.36), rim(4.412, -0.36), rim(4.412, 0.177), rim(0.16, 0.177)],
    height: 5.146,
  })
  world.obstacle({
    p: [rim(4.48, -0.33), rim(17.96, -0.33), rim(17.96, 0.135), rim(4.48, 0.135)],
    minHeight: 4.1,
    height: 6.25,
  })
  box(2.196, 0.279, -0.056, 2.751, 0.567, 0.522, 0x3e454b)
  letters(g, p)
  g.foundation(start, 778.27, -2188.1)
}

function gardens(g: Batch, world: World) {
  const beds = new Set([257022147, 257022148, 257022149, 257022151, 257022152])
  for (const s of world.city.surfaces) {
    if (s.id === 3445165) g.polygon(s, 0.046, 0xc6bcb0, types.concrete)
    if (!beds.has(s.id)) continue
    g.polygon(s, 0.162, 0x758743, types.lawn)
    world.obstacle({ ...s, height: 0.995 })
    for (let i = 0; i < s.p.length; i++) {
      const [x, z] = s.p[i],
        [u, v] = s.p[(i + 1) % s.p.length]
      const n = Math.ceil(Math.hypot(u - x, v - z) / 2.8)
      const p = (t: number, h: number): V => [x + (u - x) * t, h, z + (v - z) * t]
      g.path(
        [
          [x, z],
          [u, v],
        ],
        0.263,
        0.181,
        0x908879,
      )
      g.quad(p(0, 0.026), p(0, 0.162), p(1, 0.162), p(1, 0.026), concrete)
      for (let j = 0; j < n; j++) {
        g.rod(p(j / n, 0.138), p(j / n, 1.031), 0.044, ink, 4)
      }
      const bars = Math.ceil(Math.hypot(u - x, v - z) / 0.158)
      for (let j = 0; j < bars; j++) {
        const a = (j + 0.4) / bars,
          b = (j + 0.6) / bars
        g.quad(p(a, 0.203), p(b, 0.203), p(b, 0.931), p(a, 0.931), ink)
      }
      g.rod(p(0, 0.244), p(1, 0.244), 0.036, ink, 4)
      g.rod(p(0, 0.953), p(1, 0.953), 0.046, frame, 4)
    }
    const x = s.p.reduce((sum, p) => sum + p[0], 0) / s.p.length,
      z = s.p.reduce((sum, p) => sum + p[1], 0) / s.p.length
    const wide = x > 778
    for (const u of wide ? [-2.09, 2.14] : [0]) {
      // Keep the low west bed in front of the lettering below eye level.
      if (s.id === 257022149) {
        for (const d of [-1.61, 0, 1.64]) tree(g, x + u, z + d, 1.047, 51 + Math.round(d), false, false)
      } else tree(g, x + u, z, 4.67 + (s.id % 7) * 0.356, s.id + Math.round(u), false, false)
    }
    for (let i = -3; i <= 3; i++) {
      const a = x + i * (wide ? 1 : 0.403)
      const h = 0.56 + sin(s.id + i) * 0.189
      for (const v of [-2.32, 2.37]) {
        const c = i % 2 ? 0x628533 : 0x88a347
        g.quad(
          [a - 0.753, 0.14, z + v],
          [a + 0.75, 0.14, z + v],
          [a + 0.684, h, z + v + 0.236],
          [a - 0.67, h, z + v + 0.236],
          c,
          types.foliage,
        )
      }
    }
  }
  // Bicycle hoops at both entrances. The thin bands of red pavers follow
  // the two main axes across the forecourt.
  for (const [x, z, yaw] of [
    [770.64, -2206.76, halfPi],
    [770.58, -2205.86, halfPi],
    [770.75, -2204.87, halfPi],
    [782.33, -2175.18, 0],
    [783.25, -2175.1, 0],
    [784.16, -2175.1, 0],
  ]) {
    const { p } = facade(g, x, z, yaw)
    for (const d of [-0.33, 0.33]) g.rod(p(0, 0.03, d), p(0, 0.86, d), 0.043, frame, 6)
    g.rod(p(0, 0.86, -0.33), p(0, 0.86, 0.33), 0.043, frame, 6)
    world.block(x, z, yaw ? 0.661 : 0.12, yaw ? 0.12 : 0.661, 0.896)
  }
  for (const x of [769.22, 776.95, 791.74])
    g.ground(x, -2193.13, 0.57, 43.427, 0.067, 0x9b6159, types.paving, 0.025)
  for (const z of [-2174.13, -2185.24, -2197.5, -2210.1])
    g.ground(780.32, z, 27.715, 0.626, 0.079, 0x955e52, types.paving, 0.024)
  for (const [x, z] of [
    [786.78, -2183.86],
    [786.22, -2195.93],
    [786.68, -2208.96],
    [773.85, -2195.32],
  ])
    bench(g, x, z, 0)
  g.box(764.59, 0.799, -2213.65, 1.26, 1.57, 0.642, 0x747d74, 0.023, types.panel)
  g.box(784.65, 0.759, -2138.73, 1.37, 1.5, 0.714, 0x969b8d, 0.03, types.panel)
}

function shelter(g: Batch, world: World, x: number, z: number, yaw: number, stop = false) {
  const { p, box, sign } = facade(g, x, z, yaw)
  const start = g.positions.length
  for (const d of [-1, 1]) {
    box(d * 2.1, 1.198, 0.74, 0.089, 2.489, 0.095, frame)
    box(d * 2.1, 1.198, -0.74, 0.089, 2.489, 0.095, frame)
    box(d * 2.1, 2.379, 0, 0.107, 0.136, 1.591, frame)
    box(d * 2.1, 1.16, 0, 0.092, 0.084, 1.52, 0xed8334)
    const [a, , b] = p(d * 2.1, 0, 0)
    world.block(
      a,
      b,
      yaw === 0 || yaw === Math.PI ? 0.116 : 1.52,
      yaw === 0 || yaw === Math.PI ? 1.52 : 0.116,
      2.411,
    )
  }
  // Two-tone arched roof on a slender open frame with an advertising case
  // at the end, leaving a direct view through the shelter to the street.
  for (let i = 0; i < 5; i++) {
    const v = (j: number) => ((i + j) / 5) * 1.869 - 0.934
    const h = (j: number) => 2.621 - v(j) * v(j) * 0.235
    g.quad(p(-2.258, h(0), v(0)), p(2.258, h(0), v(0)), p(2.258, h(1), v(1)), p(-2.258, h(1), v(1)), 0x586c73)
  }
  box(0, 2.366, -0.874, 4.512, 0.213, 0.15, ink)
  box(0, 2.359, 0.794, 4.507, 0.203, 0.17, ink)
  box(0, 1.118, 0.747, 4.108, 0.063, 0.083, 0xf18937)
  box(-2.082, 1.207, 0, 0.147, 2.046, 1.348, ink)
  box(-2.001, 1.212, 0, 0.036, 1.81, 1.224, 0xaac4c4, types.smoked)
  box(2.1, 1.196, 0.415, 0.134, 2.123, 0.511, silver)
  sign(33, 1.479, 2.341, -0.98, 1.154, 0.276)
  const [a, , b] = p(0.22, 0, 0.387)
  bench(g, a, b, yaw)
  if (stop) {
    const [u, , v] = p(2.599, 0, -0.458)
    g.cylinder(u, 0, v, 0.057, 3.51, silver, 7)
    sign(33, 2.599, 3.225, -0.635, 0.742, 0.388)
    box(2.599, 2.632, -0.536, 0.566, 0.777, 0.121, 0xebebde)
    box(2.599, 1.596, -0.552, 0.367, 0.636, 0.138, 0x788c9a)
  }
  g.foundation(start, x, z)
}

function busStops(g: Batch, world: World) {
  // OSM stop_refs 0718, 0749, 1189 and 0717 have 3, 2, 1 and 1 shelters.
  for (let j = 0; j < 3; j++)
    shelter(g, world, 762.86 - j * 0.45, -2190.356 - j * 6.934, halfPi + 0.058, j === 0)
  for (let j = 0; j < 2; j++) shelter(g, world, 776.64 + j * 7.42, -2168.67, Math.PI, j === 0)
  shelter(g, world, 710.99, -2138.973, 0, true)
  shelter(g, world, 724.03, -2215.72, -halfPi + 0.043, true)
}

// The curb lines end at the accessible ramps. Crossing axes use the eight
// OSM button-operated crossing nodes (10573871748–55), not a square grid.
function walk(g: Batch, a: Point, b: Point) {
  const [x, z] = a,
    [u, v] = b
  const w = 3.337,
    len = Math.hypot(u - x, v - z),
    n = Math.round(len / 1.2),
    yaw = Math.atan2(u - x, v - z)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    g.ground(x + (u - x) * t, z + (v - z) * t, w, 0.516, 0.077, white, types.lines, yaw)
  }
  for (const d of [-1, 1]) {
    g.ground(
      (x + u) / 2 + d * cos(yaw) * 1.736,
      (z + v) / 2 - d * sin(yaw) * 1.736,
      0.115,
      len,
      0.076,
      white,
      types.lines,
      yaw,
    )
    const t = d < 0 ? -0.517 / len : 1 + 0.517 / len
    g.ground(x + (u - x) * t, z + (v - z) * t, 2.486, 0.57, 0.081, 0xab6543, types.paving, yaw)
  }
}

function turn(g: Batch, x: number, z: number, yaw: number, d = 0) {
  const { p } = facade(g, x, z, yaw)
  const pt = (x: number, z: number) => p(x, 0.061, z)
  g.ground(x - 0.579 * sin(yaw), z - 0.579 * cos(yaw), 0.244, 2.746, 0.06, white, types.lines, yaw)
  if (d) {
    g.quad(pt(-d * 0.117, 0.799), pt(d * 0.117, 0.521), pt(d * 1.028, 1.401), pt(d * 0.878, 1.615), white)
    g.tri(pt(d * 1.163, 0.637), pt(d * 1.563, 1.937), pt(d * 0.293, 1.833), white)
  } else {
    g.quad(pt(-0.13, 0.52), pt(0.13, 0.52), pt(0.13, 1.255), pt(-0.13, 1.255), white)
    g.tri(pt(-0.52, 1.129), pt(0.52, 1.129), pt(0, 2.35), white)
  }
}

function junction(g: Batch, world: World) {
  // Distinct paved wedges meet the diagonal corner ramps. Pull the sidewalk
  // back from driveway turn-ins; the asphalt follows each carriageway.
  const aprons: Point[][] = [
    [
      [687, -2146.5],
      [728, -2145.55],
      [735.32, -2138],
      [735.36, -2055],
      [733.8, -2044],
      [711.6, -2131],
      [686.67, -2133],
    ],
    [
      [758, -2139],
      [766, -2142.8],
      [786.55, -2142.8],
      [786.15, -2130],
      [772.67, -2100],
      [759, -2100],
    ],
    [
      [761.19, -2173.91],
      [766.8, -2160.74],
      [809.14, -2160.63],
      [808.91, -2175],
      [780.84, -2217.34],
      [755.87, -2221.3],
    ],
    [
      [686.64, -2165.49],
      [727.65, -2164.5],
      [734.04, -2170.13],
      [730.42, -2234.5],
      [719.55, -2233.35],
      [720.5, -2182.95],
      [690.56, -2184.29],
    ],
    [
      [756.79, -2100],
      [761.1, -2058.47],
      [772.96, -2058.88],
      [770.02, -2100.21],
    ],
    [
      [815.94, -2160],
      [875.22, -2162],
      [875, -2169.252],
      [815.56, -2172],
    ],
    [
      [642, -2150.77],
      [679, -2150.06],
      [678.51, -2140.3],
      [643.1, -2140.5],
    ],
  ]
  for (const p of aprons) g.polygon({ p }, 0.021, 0xc3beb7, types.concrete)
  const boundary: Point[] = [
    [730.14, -2169.73],
    [734.31, -2167.06],
    [731.27, -2226.16],
    [754.97, -2226.16],
    [758.48, -2167.64],
    [766.32, -2163.45],
    [786.71, -2163.28],
    [793.72, -2162.18],
    [793.72, -2146.41],
    [785.53, -2143.04],
    [767.11, -2143.17],
    [759.081, -2137.85],
    [762.42, -2079.34],
    [735.741, -2080.64],
    [735.481, -2137.91],
    [728.31, -2145.55],
    [697.16, -2146.47],
    [685.07, -2149.05],
    [686.64, -2161.04],
    [696.94, -2167.73],
    [728.94, -2167.03],
  ]
  g.polygon({ p: boundary }, 0.038, 0x696f72, types.road)
  const kerbs: Point[][] = [
    [
      [734.9, -2134.31],
      [735.12, -2092],
      [735.81, -2057.46],
    ],
    [
      [760.04, -2134.74],
      [761.92, -2102.27],
    ],
    [
      [762.1, -2092.75],
      [763.54, -2080.12],
      [766.92, -2059.25],
    ],
    [
      [731.51, -2226.85],
      [734.02, -2174.41],
    ],
    [
      [759.53, -2175.32],
      [756.93, -2226.39],
    ],
    [
      [687.72, -2147.19],
      [699.12, -2146.298],
      [724.58, -2145.606],
    ],
    [
      [687.82, -2166.23],
      [696.89, -2167.96],
      [724.83, -2167.34],
    ],
    [
      [770.65, -2142.783],
      [786.24, -2142.73],
    ],
    [
      [769.46, -2163.78],
      [786.81, -2163.52],
      [806.12, -2163.53],
    ],
    [
      [817.22, -2162.81],
      [863.16, -2161.77],
    ],
  ]
  for (const p of kerbs) {
    g.path(p, 0.274, 0.139, concrete)
    for (let j = 1; j < p.length; j++) {
      const [a, b] = p[j - 1],
        [u, v] = p[j]
      g.quad([a, 0.022, b], [u, 0.022, v], [u, 0.139, v], [a, 0.139, b], 0x95928b)
    }
  }
  walk(g, [727.27, -2168.41], [727.95, -2143.81])
  walk(g, [767.06, -2164.32], [767.98, -2142.29])
  walk(g, [734.05, -2171.73], [759.72, -2171.97])
  walk(g, [734.78, -2137.44], [760.68, -2137.85])
  const dividers: Point[][] = [
    [
      [699.8, -2154.793],
      [724.85, -2154.247],
    ],
    [
      [771.17, -2155.01],
      [785.42, -2154.45],
    ],
    [
      [733.41, -2224],
      [735.75, -2175.44],
    ],
    [
      [757.16, -2175.67],
      [754.67, -2223.78],
    ],
    [
      [736.23, -2134.05],
      [736.56, -2083.12],
    ],
    [
      [758.73, -2134.16],
      [761.48, -2082.65],
    ],
  ]
  for (const [i, p] of dividers.entries()) {
    g.path(p, 0.137, 0.057, i < 2 ? 0xf2bf47 : white, types.lines)
    if (i < 2)
      g.path(
        p.map(([x, z]) => [x, z + 0.293]),
        0.109,
        0.058,
        0xf2bf47,
        types.lines,
      )
  }
  for (const [x, z, yaw, len, n, spacing] of [
    [752.81, -2174.575, 0.055, 51, 3, 3.34],
    [740.57, -2134.46, Math.PI + 0.018, 50, 3, 3.04],
    [724.37, -2160.88, halfPi - 0.024, 27, 4, 3.26],
    [770.18, -2149.29, -halfPi - 0.031, 16, 3, 3.23],
  ]) {
    const { p } = facade(g, x, z, yaw)
    g.ground(x, z, n * spacing, 0.526, 0.06, white, types.lines, yaw)
    for (let i = 1; i < n; i++) {
      for (let d = 3; d < len; d += 8) {
        const [a, , b] = p((i - n * 0.5) * spacing, 0, -d)
        g.ground(a, b, 0.13, 2.667, 0.056, white, types.lines, yaw)
      }
    }
    for (let i = 0; i < n; i++) {
      const [u, , v] = p((i + 0.5 - n * 0.5) * spacing, 0, -7.1)
      turn(g, u, v, yaw, !i ? -1 : n === 4 && i === 3 ? 1 : 0)
    }
  }
  for (const [x, z, a, id] of [
    [762.54, -2135.03, 0, 97],
    [724.93, -2168.57, Math.PI, 98],
    [768.74, -2166.83, halfPi - 0.02, 2],
    [725.01, -2142.98, -halfPi - 0.02, 2],
  ]) {
    const start = g.positions.length
    signal(g, x, z, a, id, id === 2)
    g.foundation(start, x, z)
    world.block(x, z, 0.245, 0.245, 7.85)
  }
}

// The tracks are under construction. Follow railway ways 1211336878 and
// 1526896054, widening their separation where the island (1598347630)
// was mapped after the original alignments. Match the next tile at -2000.
function dundasPlatform(g: Batch, world: World) {
  const tracks: Point[][] = [
    [
      [701.74, -3000],
      [708.28, -2883.93],
      [711.88, -2830.4],
      [721.56, -2682.14],
      [726.86, -2531],
      [729.87, -2472.76],
      [730.9, -2420.33],
      [734.21, -2366.99],
      [735.52, -2322.93],
      [738.69, -2258.31],
      [742.33, -2200.73],
      [744.62, -2171.83],
      [745.53, -2160.31],
      [746.44, -2148.78],
      [746.005, -2142.4],
      [745.546, -2136.3],
      [748.751, -2074.6],
      [755.4, -2041.86],
      [757.54, -2000],
    ],
    [
      [707.07, -3000],
      [712.1, -2883.7],
      [715.52, -2829.79],
      [725.74, -2681.27],
      [730.32, -2531.34],
      [736.25, -2419.86],
      [738.86, -2366.48],
      [741.13, -2302.58],
      [745.02, -2200.56],
      [747.55, -2171.86],
      [748.58, -2160.23],
      [749.6, -2148.67],
      [751.088, -2142.58],
      [753.031, -2136.5],
      [756.211, -2074.8],
      [759.03, -2041.97],
      [761.09, -2000],
    ],
  ]
  for (const p of tracks) {
    g.path(p, 3.25, 0.061, 0xa9aba7, types.concrete)
    g.path(p, 1.805, 0.068, 0x5f6668)
    g.path(p, 1.575, 0.074, 0xc1c6c4)
    g.path(p, 1.32, 0.081, 0xa4a6a2, types.concrete)
  }
  const p: Point[] = [
    [747.14, -2136.28],
    [750.33, -2074.55],
    [754.6, -2074.78],
    [751.4, -2136.51],
  ]
  g.polygon({ p }, 0.183, 0xa7a7a0, types.concrete)
  g.path([...p, p[0]], 0.163, 0.206, 0xccccbf)
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length]
    g.quad([x, 0.03, z], [x, 0.183, z], [u, 0.183, v], [u, 0.03, v], 0x807b76)
  }
  // Temporary orange and black channelisers instead of an operating stop.
  for (const [x, z] of [
    [748.03, -2134.63],
    [750.93, -2134.65],
    [751.32, -2076.32],
    [753.79, -2076.48],
    [749.78, -2112.7],
    [750.62, -2092.46],
    [745.9, -2175.79],
    [745.25, -2183.16],
    [744.61, -2191.54],
  ]) {
    g.cylinder(x, 0.09, z, 0.318, 0.146, 0x292c2b, 8)
    g.cylinder(x, 0.227, z, 0.201, 0.913, 0xef7218, 9, 0.164)
    for (let i = 0; i < 3; i++) g.cylinder(x, 0.295 + i * 0.267, z, 0.208 - i * 0.008, 0.119, 0x222125, 9)
    g.box(x, 1.159, z, 0.183, 0.122, 0.059, 0xff922e, 0.06)
    world.block(x, z, 0.405, 0.405, 1.19)
  }
  for (const z of [-2124, -2105, -2086]) {
    const x = 749.26 + (z + 2136) * 0.052
    g.box(x, 0.324, z, 1.026, 0.277, 3.835, 0x9c9b93, 0.052)
    for (const d of [-1, 1]) g.cylinder(x + 0.071 * d, 0.394, z + 1.339 * d, 0.084, 0.428, 0x715647, 6)
  }
}

function roadside(g: Batch, world: World) {
  // Existing OSM tree positions along the RBC edge and the Colonnade.
  for (const [x, z, h] of [
    [692.73, -2176.99, 5.71],
    [717.49, -2175.05, 5.91],
    [710.59, -2174.36, 5.6],
    [689.2, -2140.85, 6.29],
    [699.14, -2140.13, 5.65],
    [734.04, -2126.7, 4.54],
    [734.11, -2116.18, 5.361],
    [734.46, -2108.92, 5.06],
    [735.08, -2101.81, 5.67],
    [735.74, -2096.01, 4.85],
    [736.19, -2086.36, 6.31],
    [736.44, -2079.94, 5.84],
    [737.25, -2072.78, 5.91],
    [737.06, -2065.88, 6.27],
  ]) {
    // That line of trees predates the LRT widening. Only retain a tree if its
    // original planting strip is still outside the asphalt and walking path.
    if (world.onRoad(x, z, 0.21)) continue
    g.ground(x, z, 1.119, 1.286, 0.067, 0x625044)
    tree(g, x, z, h, Math.round(x + Math.abs(z) * 3), false, false)
    world.block(x, z, 0.199, 0.199, h * 0.613)
  }
  for (const [x, z] of [
    [719.51, -2172.75],
    [766.37, -2125.72],
    [802.96, -2164.95],
  ]) {
    g.cylinder(x, 0.013, z, 0.17, 0.143, 0x7f7973)
    g.cylinder(x, 0.139, z, 0.114, 0.673, 0xb82118, 7)
    g.cylinder(x, 0.789, z, 0.158, 0.155, 0xcd3930, 8, 0.077)
    g.rod([x - 0.224, 0.62, z], [x + 0.224, 0.62, z], 0.083, 0x87231b, 7)
  }
  // Concrete hydro poles and long curved light brackets, also visible in
  // "19 South (8280355770)". The wires stop before the block's driveways.
  const poles: Point[] = [
    [689.58, -2168.77],
    [724.49, -2173.63],
    [724.33, -2201.76],
    [723.17, -2228.7],
    [761.87, -2217.29],
    [766.73, -2206.72],
    [770.88, -2166.39],
    [801.2, -2164.45],
    [831.13, -2163.4],
    [782.34, -2139.2],
    [765.93, -2136.43],
    [764.38, -2103.6],
    [769.68, -2073.23],
  ]
  for (const [i, [x, z]] of poles.entries()) {
    const yaw = [
      -halfPi,
      -0.725,
      0,
      0,
      Math.PI,
      Math.PI,
      halfPi * -1.25,
      -halfPi,
      -halfPi,
      halfPi,
      halfPi * 0.71,
      Math.PI,
      Math.PI,
    ][i]
    const { p, box } = facade(g, x, z, yaw)
    g.cylinder(x, -0.115, z, 0.186, 11.91, 0x8a8881, 7, 0.091)
    g.cylinder(x, 0.763, z, 0.19, 0.209, 0xc59327, 7)
    g.rod(p(0, 9.391, 0), p(2.29, 10.823, 0), 0.069, 0x838981, 5)
    g.rod(p(2.29, 10.823, 0), p(3.842, 10.944, 0), 0.064, 0x7b8187, 5)
    box(4.082, 10.93, 0, 0.819, 0.185, 0.405, 0x959b9e)
    box(4.082, 10.836, 0, 0.695, 0.035, 0.344, 0xe8e7d9)
    if (i % 3 === 0) box(0, 7.761, 0.156, 0.349, 0.692, 0.422, 0x626361)
    world.block(x, z, 0.278, 0.278, 11.78)
  }
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [5, 4],
    [5, 6],
    [6, 7],
    [7, 8],
    [9, 10],
    [10, 11],
    [11, 12],
    [1, 5],
    [5, 10],
  ]) {
    const [x, z] = poles[i],
      [u, v] = poles[j]
    for (const level of [10.851, 11.508]) {
      const at = (t: number): V => [x + (u - x) * t, level - 3.225 * t * (1 - t), z + (v - z) * t]
      for (let k = 0; k < 5; k++) g.rod(at(k / 5), at((k + 1) / 5), 0.018, 0x353b3d, 3, 0.018, false)
    }
  }
}

export function fivepoints(g: Batch, world: World) {
  for (const source of world.city.buildings) {
    const height = heights.get(source.id)
    if (!height) continue
    const b = { ...source, height }
    const first = g.positions.length
    const x = b.p.reduce((s, [u]) => s + u, 0) / b.p.length
    const z = b.p.reduce((s, [, v]) => s + v, 0) / b.p.length
    if (b.id !== 34177264) world.obstacle(b)
    switch (b.id) {
      case 49231450:
        colonnade(g, b)
        break
      case 49230737:
        offices(g, b)
        break
      case 49230739:
        cibc(g, b)
        break
      case 34177264:
        rbc(g, b, world)
        break
      case 55261621:
        minAMart(g, b)
        break
      default:
        neighbours(g, b)
    }
    // The Newin shops overlook Dundas, above a recessed rear service court.
    g.foundation(first, x, b.id === 55261630 ? -2171 : z)
  }
  junction(g, world)
  dundasPlatform(g, world)
  gardens(g, world)
  pergola(g, world)
  busStops(g, world)
  roadside(g, world)
}
