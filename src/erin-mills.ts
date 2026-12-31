// Erin Mills Town Centre. OSM 10279736, 698124071 and the mapped doors
// A through E. Roof levels, the promenades and entrance grading are from
// the NRCan 1 m DSM. The building on Erin Mills Parkway has a different
// street level from the entrances on the upper parking lots.
import { facade, chalk, silver, charcoal } from './architecture.ts'
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { pane, windowWall, swing, lettering, warm } from './mall-glass.ts'
import { type Site, type Face, both, pi, turn, level, block, inset, footprint } from './erin-architecture.ts'
import { plans } from './neighbourhood-plans.ts'
import { tree, bench, lamp, planter, flag } from './props.ts'
import { bus } from './terminal.ts'
import type { Point, World } from './world.ts'

export const erinMillsBuildings = new Set([10279736, 698124071])
const mall = plans[10279736]
const slate = 0x424b50,
  grey = 0xb3b2aa,
  white = 0xf3f0e8,
  tan = 0xc7ae86,
  wood = 0xb78a58,
  ink = 0x22272c,
  red = 0xc52732
const axis = 0.7502,
  centerX = -6158.73,
  centerZ = 2092.12
function ring(r: number, n = 48): Point[] {
  return Array.from({ length: n }, (_, i) => [
    centerX + r * sin((i * tau) / n),
    centerZ + r * cos((i * tau) / n),
  ])
}

// The double-curved glass is 27.4 m across (Glass & Metal Consultants,
// Erin Mills Town Centre — Globe Structure). The 1 m surface survey also
// resolves the larger steel frame and the four flat-roofed radial galleries.
// Commons 122346191 and 122346217 show how the ribs meet below the glass.
function globe({ g, glass, world }: Site) {
  const x = centerX,
    z = centerZ,
    cy = 19.61
  const part = (i: number, h: number, r: number): V => [
    x + r * sin((i * tau) / 48),
    h,
    z + r * cos((i * tau) / 48),
  ]
  // Cut an actual circular opening. From above, the projecting interior
  // balcony, dark stage and ground floor are visible through the lower pane.
  g.cylinder(x, 0.37, z, 19.812, 0.316, 0xd6c8a7, 48)
  g.cylinder(x + 4.81, 0.676, z - 2.193, 4.781, 0.389, 0x252729, 24)
  g.cylinder(x + 4.81, 1.054, z - 2.193, 4.841, 0.093, 0x393b3e, 24)
  for (let i = 0; i < 48; i++) {
    const band = (y: number, r: number, h: number, s: number, c: number, k = 0) =>
      g.quad(part(i, y, r), part(i + 1, y, r), part(i + 1, h, s), part(i, h, s), c, k)
    band(0.542, 19.611, 10.707, 19.611, i % 3 === 0 ? 0x554233 : 0x425056, types.mirror)
    band(5.192, 19.691, 5.192, 12.482, 0xd9d0ba)
    band(4.641, 12.476, 5.191, 12.476, white)
    band(5.227, 12.494, 6.183, 12.494, 0x689094, types.railing)
    band(10.478, 19.64, 10.478, 13.221, white)
    band(10.293, 19.366, 14.649, 19.366, 0x878d8f, types.panel)
    band(14.649, 19.397, 14.649, 12.399, 0xd4d3cc)
    band(14.652, 12.44, 10.373, 13.247, 0xf0ecda)
    band(14.649, 19.529, 14.883, 19.529, silver)
    band(14.883, 19.539, 14.883, 18.991, chalk)
    if (i % 4 === 0) {
      const [u, , v] = part(i, 0, 17.879)
      g.cylinder(u, 0.452, v, 0.32, 10.232, ivory, 6)
      g.rod(part(i, 10.201, 15.627), part(i, 10.201, 16.232), 0.167, warm, 4)
    }
  }
  // Horizontal silver rails, vertical glass seams and main tilted hoops.
  const r = 13.695
  const pt = (i: number, j: number, radius = r): V => {
    const t = -0.646 + (j * (turn + 0.646)) / 16
    return [
      x + radius * cos(t) * sin((tau * i) / 40),
      cy + radius * sin(t),
      z + radius * cos(t) * cos((tau * i) / 40),
    ]
  }
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 40; i++) {
      pane(glass, [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], j % 2 ? 0x86b6cf : 0x82adc5)
      g.rod(pt(i, j), pt(i + 1, j), 0.068, silver, 4, 0.068, false)
      if (i % 2 === 0 && j < 15) g.rod(pt(i, j), pt(i, j + 1), 0.034, 0x63767f, 3, 0.033, false)
    }
  g.cylinder(x, cy + r - 0.057, z, 1.022, 0.144, silver, 14)
  for (let i = 0; i < 6; i++) {
    const a = axis + (i * pi) / 3
    const frame = (j: number): V => {
      const q = (j * tau) / 48,
        k = 15.12 * cos(q),
        l = 15.12 * sin(q),
        b = 0.513
      return [x + k * cos(a) + l * sin(a) * sin(b), cy + l * cos(b), z - k * sin(a) + l * cos(a) * sin(b)]
    }
    for (let j = 0; j < 48; j++) g.rod(frame(j), frame(j + 1), 0.227, white, 6, 0.227, false)
  }
  world.obstacle({ p: ring(15.27, 20), height: 34.379, minHeight: 11.029 })
  // The radial glazed strips are vertical clerestories under a white cap,
  // with expansion joints and upstands where each hits an anchor store.
  for (const [yaw, len, w] of [
    [axis, 109, 14.1],
    [axis + pi, 113, 14.3],
    [axis + turn, 111.4, 13.2],
    [turn - 0.033, 86.46, 13.35],
  ]) {
    const f = facade(g, x, z, yaw),
      { box } = f
    const start = 18.124,
      d = len - start,
      v = start + d / 2
    box(0, 12.919, v, w, 4.482, d, 0x839fa8, types.curtain)
    box(0, 15.106, v, w + 0.732, 0.489, d + 0.247, 0xd0d0cb, types.roofing)
    for (const s of both) {
      for (const h of [11.016, 14.492, 15.336])
        box((w / 2 + 0.124) * s, h, v, 0.399, 0.17, d + 0.241, h === 14.492 ? 0x778a8d : silver)
      for (let i = 0; i <= d; i += 4.153)
        box((w / 2 + 0.092) * s, 12.81, start + i, 0.148, 3.617, 0.106, white)
    }
    block({ g, world }, f, 0, v, w, d, 15.358, 10.634)
  }
}
const ivory = 0xf2ecdd

function wall(g: Batch, a: Point, b: Point) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0]) + pi
  return { w, yaw, ...facade(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, yaw) }
}

function shell(site: Site) {
  const { g, world } = site
  // Recess the structural wall behind the food court to allow deep glazed
  // shops and a continuous dining hall. Keep the original OSM collision line.
  const p: Point[] = [...mall.slice(0, 68), [-6062.18, 2134.84], [-6061.08, 2051.18], ...mall.slice(82)]
  const holes = [ring(19.427).reverse()]
  g.polygon({ p, holes }, 10.781, 0xcfbcaa, types.plaster, -0.327, 0xbab8af)
  world.obstacle({ p: mall, height: 10.947 })
  for (let i = 0; i < mall.length; i++) {
    if (i >= 67 && i < 82) continue
    const face = wall(g, mall[i], mall[(i + 1) % mall.length]),
      { box, w } = face
    if (w < 0.819) continue
    box(0, 10.765, 0, w + 0.285, 0.448, 0.432, 0xded7c9)
    box(0, 11.011, 0, w + 0.344, 0.115, 0.552, silver)
    const bay = i >= 47 && i < 65,
      walmart = i >= 82
    if (bay) {
      // Former department store, including the radiused brick corner.
      box(0, 5.063, -0.083, w + 0.137, 10.564, 0.239, 0xb77d6c, types.brick)
      for (const h of [2.373, 3.061, 4.783, 5.471, 9.697]) {
        box(0, h, -0.193, w + 0.151, 0.383, 0.192, 0xe4d7bd)
        if (h < 5) box(0, h + 0.274, -0.189, w + 0.129, 0.093, 0.153, 0x955b4f)
      }
      box(0, 10.224, -0.178, w + 0.176, 0.394, 0.177, 0x816153)
      box(0, 0.331, -0.167, w + 0.118, 1.132, 0.191, 0x827065)
    } else if (walmart) {
      const n = Math.max(1, Math.round(w / 8.241))
      for (let j = 0; j < n; j++) {
        const u = w * ((j + 0.5) / n - 0.5)
        box(
          u,
          5.014,
          -0.132,
          w / n + 0.017,
          10.721,
          0.211,
          [0xcca77e, 0xbfa883, 0xd0baa1][j % 3],
          types.plaster,
        )
        box(u - w / (2 * n), 5.036, -0.289, 0.491, 10.884, 0.314, 0xd7b992)
      }
      box(0, 0.586, -0.287, w + 0.101, 1.719, 0.117, 0x948676, types.concrete)
    } else {
      for (const h of [3.394, 8.492]) box(0, h, -0.059, w + 0.114, 0.203, 0.309, 0xeee4d3)
      if (w > 20)
        for (let j = 3; j < w; j += 8.395) box(j - w / 2, 4.79, -0.072, 0.419, 9.919, 0.307, 0xe3d7c3)
    }
  }
  // Flat service decks and fan banks from the bright rectangular DSM
  // returns. Avoid placing an air handler in one of the glazed promenades.
  for (const [x, z, w, d, angle] of [
    [-6229, 2087, 31.3, 52.13, -0.032],
    [-6211.61, 2099, 8.3, 34.4, -0.032],
    [-6130.44, 2177, 7.14, 13.193, -0.032],
    [-6074.63, 2013.87, 11.742, 34.626, axis - turn],
  ]) {
    const f = facade(g, x, z, angle),
      h = x > -6100 ? 17.039 : 14.632
    f.box(0, 10.697 + (h - 10.697) * 0.5, 0, w, h - 10.687, d, 0xb5b2ad, types.panel)
    f.box(0, h, 0, w + 0.496, 0.303, d + 0.613, 0xc6c3ba, types.roofing)
    block(site, f, 0, 0, w, d, h + 0.184, 10.51)
  }
  for (const [x, z, yaw, n] of [
    [-6210, 2141, axis, 2],
    [-6196, 2123, axis, 3],
    [-6130, 2149, axis, 3],
    [-6101, 2158, axis, 2],
    [-6111, 2121, axis, 3],
    [-6139, 2034, axis, 3],
    [-6177, 2038, axis, 2],
    [-6156, 2038, axis, 2],
    [-6194, 2090, axis, 2],
    [-6100, 2076, axis, 2],
    [-6231, 1984, axis, 2],
    [-6314, 1971, axis, 2],
    [-6102, 2062, axis, 2],
  ]) {
    const f = facade(g, x, z, yaw)
    f.box(0, 11.384, 0, n * 2.159, 1.286, 3.187, 0x9fa09d, types.panel)
    f.box(0, 12.047, 0, n * 2.154 + 0.097, 0.112, 3.351, silver)
    for (let k = 0; k < n; k++) {
      const [u, , v] = f.p((k + 0.5 - n * 0.5) * 2.143, 0, 0)
      g.cylinder(u, 12.109, v, 0.738, 0.157, slate, 9)
      g.cylinder(u, 12.261, v, 0.262, 0.052, grey, 7)
    }
  }
}

// Ground-level terrace under a pair of bowed glass food-court walls.
// Broccolini's EMTC exterior and the Commons food court photo 122346284
// show the gap at A, white roof posts and the red umbrellas on the north.
function foodCourt(site: Site) {
  const { g, glass } = site
  const yaw = -turn - 0.034,
    f = facade(g, -6041.93, 2095.784, yaw),
    { p, box } = f
  const edge = (u: number) => 0.00394 * u * u - 0.136
  const v = (u: number, y: number, offset = 0) => p(u, y, edge(u) + offset)
  const glassTint = 0x72b6bc
  for (const s of both) {
    const count = 12
    for (let i = 0; i < count; i++) {
      const l = s * (4.366 + i * 3.132),
        r = l + s * 3.132,
        m = (l + r) / 2
      const strip = (h: number, a: number, y: number, b: number, color: number, k = 0) => {
        const pt = (u: number, H: number, t: number) => (t > 13 ? p(u, H, 20.721) : v(u, H, t))
        g.quad(
          pt(l, h, a),
          pt(r, h, a),
          pt(r, y, b),
          pt(l, y, b),
          color,
          k,
          Math.abs(r - l),
          Math.hypot(a - b, h - y),
        )
      }
      strip(4.803, -0.237, 4.803, 18.481, 0xc9b198)
      strip(5.076, -0.119, 5.076, 18.411, 0xded4bb)
      strip(4.85, -0.184, 5.109, -0.184, silver)
      strip(14.734, -0.477, 14.734, 18.714, 0xf9efdd)
      strip(15.104, -0.467, 15.104, 18.721, 0xcac7bb, types.roofing)
      strip(14.734, -0.478, 15.124, -0.478, silver)
      strip(15.093, -0.431, 15.428, -0.431, chalk)
      // The inner pane is recessed behind the almost frameless outer screen.
      pane(glass, [v(l, 5.078), v(r, 5.078), v(r, 16.515), v(l, 16.515)], glassTint)
      pane(
        glass,
        [v(l, 5.149, 2.266), v(r, 5.149, 2.266), v(r, 14.799, 2.266), v(l, 14.799, 2.266)],
        0x9ababb,
      )
      for (const u of i === 0 ? [l, r] : [r]) {
        const [x, , z] = v(u, 0)
        g.cylinder(x, 5.064, z, 0.063, 11.491, 0x659596, 5)
        g.rod(v(u, 5.117, 2.247), v(u, 14.797, 2.247), 0.117, silver, 5)
        if (i % 2 === 1) {
          const [x, , z] = v(u, 0, 5.41)
          g.cylinder(x, 0.031, z, 0.327, 14.79, white, 9)
        }
        for (const h of [5.764, 10.873, 15.848]) g.rod(v(u, h, 0.045), v(u, h, 2.297), 0.067, silver, 4)
      }
      for (const h of [5.153, 10.876, 16.522]) g.rod(v(l, h), v(r, h), 0.071, silver, 4)
      g.rod(v(l, 10.862, 2.261), v(r, 10.862, 2.261), 0.122, chalk, 5)
      strip(12.923, 0.052, 14.699, 0.052, 0x538185, types.mirror)
      // Dining counters, soffit lights and the irregular seating line
      // visible behind the upper curtain. The storefronts face outward.
      box(m, 9.837, 18.271, 3.148, 9.766, 0.352, wood, types.panel)
      box(m, 7.173, 18.016, 3.143, 3.281, 0.317, 0x35332e)
      box(m, 8.297, 17.819, 2.999, 0.704, 0.103, [0x9b3d30, 0x805c37, 0x365343, 0x6c6c53][i % 4])
      box(m, 6.009, 16.781, 3.137, 1.792, 1.479, 0x82644e)
      box(m, 6.958, 16.749, 3.183, 0.142, 1.676, 0xd9c5a8)
      box(m, 14.625, 9.628, 1.582, 0.087, 0.574, warm, types.glow)
      const pos = edge(m) + (i % 2 ? 3.373 : 5.872)
      box(m, 5.477, pos, 0.126, 0.762, 0.152, steel)
      box(m, 5.892, pos, 1.185, 0.11, 0.771, i % 4 ? white : 0xe8a72c)
      for (const j of both) {
        box(m + j * 0.849, 5.343, pos, 0.273, 0.549, 0.28, steel)
        box(m + j * 0.849, 5.613, pos, 0.61, 0.106, 0.577, slate)
        box(m + j * 1.081, 5.879, pos, 0.081, 0.54, 0.557, slate)
      }
    }
    const outer = s * 41.95
    box(outer, 7.511, 13.67, 0.267, 15.136, 14.515, 0xc6b392, types.plaster)
    box(outer, 7.561, 11.571, 0.291, 15.211, 6.951, 0x577a81, types.mirror)
    // Restaurant blocks have flat timber fronts below the bowed glass.
    const cu = s * 22.811,
      front = -2.752
    box(cu, 2.352, 9.224, 28.238, 4.875, 22.482, 0xcead76, types.panel)
    box(cu, 4.84, 3.49, 28.557, 0.313, 12.671, grey, types.roofing)
    box(cu, 2.416, -2.13, 28.334, 4.707, 1.231, 0xc6a572, types.panel)
    box(cu, 4.694, -2.77, 28.547, 0.174, 0.233, slate)
    block(site, f, cu, front / 2, 28.265, 3.471, 5.042)
    for (let j = 0; j < 5; j++) {
      const u = s * (10.296 + j * 3.09)
      box(u, 1.894, front - 0.116, 2.157, 3.737, 0.327, 0x334c52, types.mirror)
      windowWall(g, glass, f, u, 0.171, 3.414, front - 0.363, 2.038, 2, ink, 0x769ead)
      box(u, 3.345, front - 0.898, 2.266, 0.128, 1.468, ink)
      box(u, 3.216, front - 1.58, 2.265, 0.291, 0.085, ink)
    }
    swing(g, glass, f, 10.299 * s, front - 0.515, 2, 1.01, 2.677)
    for (let j = 0; j < 4; j++) {
      const u = s * (12.53 + j * 3.774)
      box(u, 0.481, front - 3.039, 0.136, 0.757, 0.149, slate)
      box(u, 0.882, front - 3.036, 1.137, 0.096, 0.876, white)
      for (const j of both) {
        box(u + 0.875 * j, 0.352, front - 3.036, 0.457, 0.549, 0.489, 0x513f31)
        box(u + 1.052 * j, 0.807, front - 3.036, 0.084, 0.437, 0.513, ink)
      }
    }
    for (const h of [0.179, 0.98]) {
      box(19.069 * s, h, -7.39, 17.914, 0.085, 0.078, ink)
      box(28.033 * s, h, -5.072, 0.081, 0.085, 4.642, ink)
    }
    box(19.069 * s, 0.529, -7.399, 17.901, 0.901, 0.039, slate, types.railing)
    for (let i = 0; i <= 8; i++) box(s * (10.137 + i * 2.233), 0.578, -7.389, 0.067, 1.017, 0.069, ink)
    block(site, f, s * 19.069, -7.38, 17.914, 0.136, 1.032)
    for (let i = 0; i < 8; i++) {
      const u = s * (10.991 + i * 2.305)
      box(u, 0.327, -7.95, 1.957, 0.408, 0.665, 0x6f6a60)
      g.ball(...p(u, 0.714, -7.95), 0.961, 0.376, 0.478, i % 2 ? 0x637535 : 0x8a583c, 7, 4)
    }
    if (s === 1) {
      f.sign(288, 15.813, 4.096, -2.984, 10.176, 0.938)
      for (let i = 0; i < 7; i++) {
        const u = 10.974 + i * 3.542
        const [x, , z] = p(u, 0, -1.102)
        g.cylinder(x, 4.989, z, 0.057, 2.752, steel, 5)
        g.cylinder(x, 7.498, z, 1.376, 0.416, red, 10, 0.049)
        g.cylinder(x, 7.371, z, 1.387, 0.137, 0xb71d32, 10)
        box(u, 5.501, -1.102, 0.111, 0.934, 0.129, steel)
        box(u, 6.051, -1.102, 1.284, 0.084, 0.834, white)
      }
    }
    box(cu, 5.675, -2.586, 28.152, 1.303, 0.052, 0xa5bcb1, types.railing)
    box(cu, 6.346, -2.586, 28.264, 0.081, 0.077, white)
    // Glazed vestibule returns, reaching from the apron to parapet.
    const vestibule = inset(g, f, 4.338 * s, 1.828, yaw + s * turn)
    windowWall(g, glass, vestibule, 0, 0.129, 16.476, 0, 3.846, 2, silver, glassTint)
    box(6.489 * s, 2.413, 7.532, 4.337, 4.761, 13.509, 0x607e7e, types.mirror)
  }
  // Central notch and four pairs of doors sit well behind the outer glass.
  box(0, 7.289, 10.401, 8.917, 14.337, 13.02, 0x395259, types.mirror)
  box(0, 15.053, 11.201, 8.997, 0.409, 15.516, grey, types.roofing)
  windowWall(g, glass, f, 0, 0.111, 14.799, 3.688, 8.724, 6, silver, glassTint)
  box(0, 5.945, 3.562, 8.964, 0.141, 0.216, silver)
  swing(g, glass, f, 0, 3.48, 6, 1.12, 2.826)
  box(0, 3.369, 1.702, 8.289, 0.209, 4.138, silver)
  for (const i of [-3, -1, 1, 3]) box(i, 3.261, 1.741, 0.319, 0.067, 2.886, warm, types.glow)
  lettering(g, f, 280, 0, 4.622, 3.217, 7.182, 1.793)
  f.sign(281, 0, 3.387, -0.413, 0.552, 0.44)
  const [x, , z] = p(0, 0, -4.715)
  g.ground(x, z, 76.319, 17.184, 0.076, 0xd3ccc0, types.concrete, yaw)
  for (let i = -11; i <= 11; i++) box(i * 3.246, 0.081, -5.418, 0.034, 0.008, 15.009, 0x948a7c)
  for (const s of both) {
    for (let j = 0; j < 4; j++) {
      const u = s * (2.88 + j * 1.677)
      box(u, 0.564, -7.742, 0.148, 1.095, 0.194, ink)
      box(u, 1.108, -7.742, 0.16, 0.09, 0.192, silver)
      box(u, 0.98, -7.742, 0.161, 0.093, 0.195, 0xe49f22)
    }
    const [x, , z] = p(s * 33.716, 0, -5.428)
    tree(g, x, z, 6.123, s > 0 ? 174 : 173)
    const [bx, , bz] = p(s * 5.457, 0, -2.179)
    bench(g, bx, bz, yaw)
    planter(g, x, z, 4.731, 2.751, s + 8)
  }
  flag(g, -6042.615, 2133.93, 10.994, 0.891)
  block(site, f, 0, 9.433, 83.838, 19.166, 16.514, 4.788)
}
const steel = 0x707875

// Entrances B, C and D. The centre sign is attached to the glass by arms
// rather than to a separate fascia. Reference: EMTC's Shoppers Entrance.
function entry(site: Site, x: number, z: number, yaw: number, id: number, width: number, h: number) {
  const { g, glass } = site,
    f = facade(g, x, z, yaw),
    { p, box } = f
  level(site, x, z, () => {
    box(0, h * 0.441, -0.329, width, h * 0.91, 0.527, 0x36515b, types.mirror)
    box(0, h * 0.755, -0.678, width - 0.184, h * 0.238, 0.159, 0x9d846c, types.panel)
    for (let j = 0; j < 12; j++) box(0, h * (0.666 + 0.017 * j), -0.811, width - 0.27, 0.042, 0.195, 0x755d4a)
    const d = 3.611
    windowWall(g, glass, f, 0, 0.116, h, -d, width, 6, 0x749096, 0x9abdb8)
    for (const s of both) {
      const face = inset(g, f, (s * width) / 2, -d / 2, yaw - s * turn)
      windowWall(g, glass, face, 0, 0.082, h, 0, d, 2, 0x779299)
      box(s * width * 0.362, h * 0.451, -1.683, 0.277, h * 0.911, 0.31, white)
      box(s * width * 0.362, h * 0.863, -2.101, 0.281, 0.267, 3.061, silver)
      box(s * width * 0.362, 4.242, -2.129, 0.135, 0.094, 3.638, silver)
    }
    for (const y of [2.824, 5.049, h - 2.161]) box(0, y, -d, width, 0.083, 0.127, 0x6b888a)
    pane(
      glass,
      [p(-width / 2, h, 0), p(width / 2, h, 0), p(width / 2, h, -d), p(-width / 2, h, -d)],
      0x87a8a9,
    )
    for (let i = -3; i <= 3; i++) box((i * width) / 6, h, -d * 0.5, 0.075, 0.068, d, 0x838d93)
    swing(g, glass, f, 0, -d - 0.082, 6, 1.105, 2.657)
    box(0, 2.921, -d - 0.186, 7.112, 0.466, 0.181, silver)
    f.sign(id, 0, 2.918, -d - 0.391, 0.573, 0.512)
    lettering(g, f, 280, 0, 4.33, -d - 0.309, 6.367, 1.828)
    block(site, f, 0, -d / 2, width, d, h)
  })
  const [a, , b] = p(0, 0, -4.265)
  g.ground(a, b, width + 16.723, 10.722, 0.073, 0xcfcabd, types.concrete, yaw)
  for (const s of both) {
    const [u, , v] = p(s * (width / 2 - 0.342), 0, -4.991)
    g.cylinder(u, 0.061, v, 0.339, 1.108, red, 8, 0.479)
    g.ball(u, 1.358, v, 0.561, 0.33, 0.471, 0x466931)
    for (let j = 0; j < 3; j++) {
      const [a, , b] = p(s * (1.688 + j * 2.149), 0, -7.289)
      g.cylinder(a, 0.021, b, 0.119, 0.931, ink, 7)
      g.cylinder(a, 0.942, b, 0.132, 0.071, silver, 7)
    }
  }
  return f
}

function shopfronts(site: Site) {
  const { g, glass } = site
  entry(site, -6161.6, 2150, pi - 0.006, 282, 10.681, 8.112)
  entry(site, -6245.6, 2089.7, turn - 0.036, 283, 15.324, 12.819)
  const f = entry(site, -6155.2, 2006.9, -0.034, 284, 10.264, 8.78)
  level(site, -6155.2, 2006.9, () => {
    f.box(-13.801, 3.065, -0.281, 17.309, 6.317, 0.924, 0xce2027, types.panel)
    f.box(-13.492, 1.392, -0.797, 16.306, 3.066, 0.299, charcoal)
    f.box(-13.172, 1.303, -0.994, 12.432, 2.733, 0.161, 0x4c585f, types.mirror)
    swing(g, glass, f, -11.716, -1.216, 2, 1.092, 2.373)
    f.sign(286, -10.684, 4.316, -0.896, 8.782, 2.28)
    f.box(12.817, 3.192, -0.392, 15.531, 6.644, 1.083, white, types.panel)
    f.box(12.912, 1.418, -1.016, 12.626, 3.068, 0.162, 0x5a767e, types.mirror)
    windowWall(g, glass, f, 12.923, 0.129, 2.782, -1.191, 12.623, 7, slate)
    f.box(12.809, 3.122, -1.623, 13.012, 0.427, 1.777, slate)
    g.quad(
      f.p(6.181, 3.601, -1.05),
      f.p(19.419, 3.601, -1.05),
      f.p(19.419, 3.118, -2.754),
      f.p(6.181, 3.118, -2.754),
      ink,
    )
    for (const j of both) {
      const [a, , b] = f.p(j * 16.84, 0, -5.098)
      tree(g, a, b, 7.11, j + 5)
    }
  })
  for (const h of [-11.174, 11.147]) {
    tree(g, -6253.991, 2089.921 + h, 6.683, 17 + Math.round(h))
    tree(g, -6161.641 + h, 2158.312, 6.046, 63 + Math.round(h))
  }
  // Recessed Walmart doors face both the south and east car parks.
  for (const [x, z, b, w] of [
    [-6075.33, 2017.142, axis + turn, 21.371],
    [-6099.7, 1962.261, axis, 16.228],
  ]) {
    const e = facade(g, x, z, b)
    level(site, x, z, () => {
      e.box(0, 4.927, -0.563, w, 10.196, 0.741, 0x135b9e, types.panel)
      e.box(0, 1.768, -0.976, 10.493, 3.846, 0.257, 0x496571, types.mirror)
      e.box(0, 3.457, -1.532, 12.265, 0.392, 2.297, 0x115792)
      swing(g, glass, e, 0, -1.074, 6, 1.175, 2.896)
      e.sign(290, -0.931, 7.819, -1.082, w * 0.606, 2.413)
      const u = w * 0.32
      for (let j = 0; j < 6; j++) {
        const q = (j * pi) / 3
        g.rod(
          e.p(u + 0.471 * sin(q), 7.843 + 0.471 * cos(q), -1.011),
          e.p(u + 1.214 * sin(q), 7.843 + 1.214 * cos(q), -1.011),
          0.124,
          0xfab839,
          6,
        )
      }
      block(site, e, 0, -0.711, w, 1.383, 10.061)
    })
    const [a, , c] = e.p(0, 0, -3.092)
    g.ground(a, c, w + 6.071, 7.515, 0.077, 0xc3c1b6, types.concrete, b)
  }
}

function junxion(site: Site) {
  const { g, glass, world } = site,
    p = plans[698124071]
  // The old Sears anchor was subdivided for the cinema and shops. The
  // extension beside E postdates the DSM, so use its surveyed OSM outline.
  level(site, centerX, centerZ, () => {
    g.polygon({ p }, 12.294, 0x686a6a, types.panel, 10.717, 0xc0c2bf)
    world.obstacle({ p, height: 12.336 })
    const booth = facade(g, -6310.17, 1985.87, axis)
    booth.box(0, 12.897, 0, 43.012, 1.243, 21.227, 0x838791, types.panel)
    booth.box(0, 13.542, 0, 43.308, 0.131, 21.372, 0xadaeab, types.roofing)
  })
  const f = facade(g, -6279.7, 1960.8, axis),
    { p: pt, box } = f
  level(site, -6279.7, 1960.8, () => {
    // Main E vestibule. The Junxion black box is just beside the mall
    // entrance. Match the dark glazed band and white letters with gold arcs.
    box(0, 3.633, -2.461, 8.412, 7.437, 0.646, 0x34505c, types.mirror)
    windowWall(g, glass, f, 0, 0.087, 8.522, -4.009, 8.456, 5, 0x749699)
    swing(g, glass, f, 0, -4.118, 4, 1.184, 2.715)
    f.sign(285, 0, 3.08, -4.293, 0.495, 0.489)
    lettering(g, f, 280, 0, 4.547, -4.286, 5.763, 1.753)
    box(8.123, 4.647, -3.111, 7.714, 9.543, 1.991, 0x22272e, types.panel)
    box(8.123, 2.008, -4.098, 6.156, 4.146, 0.102, 0x27343d, types.mirror)
    windowWall(g, glass, f, 8.123, 0.124, 4.116, -4.242, 6.203, 3, ink, 0x789397)
    for (let j = -2; j <= 2; j++) box(8.123 + j * 1.224, 1.18, -4.345, 0.107, 2.385, 0.144, ink)
    box(8.123, 2.383, -4.338, 5.011, 0.137, 0.131, ink)
    lettering(g, f, 287, 8.123, 6.409, -4.258, 5.429, 1.736)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 22; j++) {
        const point = (k: number) =>
          pt(
            8.122 + (1.269 - i * 0.342) * cos((k * tau) / 22),
            7.683 + (0.384 - i * 0.082) * sin((k * tau) / 22),
            -4.326,
          )
        g.rod(point(j), point(j + 1), 0.042, 0xffc528, 4, 0.042, false)
      }
    box(28.071, 3.836, -2.919, 32.265, 7.913, 1.607, 0x292d32, types.panel)
    box(28.07, 2.349, -3.803, 32.296, 4.744, 0.167, 0x475962, types.mirror)
    windowWall(g, glass, f, 28.07, 0.061, 4.712, -3.934, 32.317, 17, ink, 0x668187)
    box(28.071, 5.891, -3.853, 32.268, 0.104, 0.158, steel)
    block(site, f, 19.936, -2.118, 48.265, 4.182, 9.465)
    box(-19.663, 3.631, -1.772, 13.799, 7.531, 2.453, 0xe0dbcc, types.panel)
    f.sign(289, -19.616, 5.53, -3.119, 10.514, 2.14)
    swing(g, glass, f, -19.627, -3.109, 4, 1.104, 2.873)
  })
  const [a, , b] = pt(14.622, 0, -6.392)
  g.ground(a, b, 65.592, 7.812, 0.075, 0xd3cfc2, types.concrete, axis)
  for (let i = 0; i < 4; i++) {
    const [x, , z] = pt(13.671 + i * 7.896, 0, -7.918)
    tree(g, x, z, 4.037, 866 + i)
    bench(g, x + 1.51, z - 0.787, axis)
  }
}

export function erinMills(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  level(site, centerX, centerZ, () => {
    shell(site)
    globe(site)
    foodCourt(site)
  })
  shopfronts(site)
  junxion(site)
}

// Three MiWay stops on the Town Centre perimeter drive (A, B and C).
// This is separate from the Erin Mills Transitway station by the 403.
export function erinTerminal(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass }
  for (const [x, z, yaw, label] of [
    [-5901.4, 2153.2, turn + 0.075, 281],
    [-5900.2, 2170.1, turn + 0.075, 282],
    [-5920.3, 2155.2, -turn + 0.075, 283],
  ]) {
    const f = facade(g, x, z, yaw),
      { p, box } = f
    g.ground(x, z, 13.316, 4.258, 0.068, 0xc9c9bf, types.concrete, yaw)
    box(0, 1.773, -1.54, 0.089, 3.49, 0.099, slate)
    f.sign(label, 0, 3.123, -1.682, 0.612, 0.671)
    f.sign(291, 0, 2.624, -1.692, 1.678, 0.382)
    f.box(0, 1.409, -1.563, 0.417, 0.859, 0.085, white)
    const mid = label === 281 ? 3.197 : -3.397
    const shelter = inset(g, f, mid, 0, yaw)
    const [a, , b] = p(mid, 0, 0)
    level(site, a, b, () => {
      windowWall(g, glass, shelter, 0, 0.294, 2.595, 0.911, 5.197, 3, slate)
      for (const s of both) {
        const side = inset(g, shelter, s * 2.588, 0, yaw - s * turn)
        windowWall(g, glass, side, 0, 0.259, 2.58, 0, 1.947, 1, slate)
        shelter.box(s * 2.583, 1.32, -0.931, 0.093, 2.634, 0.091, slate)
      }
      shelter.box(0, 2.657, 0, 5.584, 0.203, 2.41, 0x87908e)
      shelter.box(0, 2.772, 0, 5.601, 0.047, 2.493, chalk)
      shelter.box(0, 0.568, 0.384, 4.127, 0.089, 0.514, steel)
      for (const s of both) shelter.box(s * 1.563, 0.296, 0.387, 0.097, 0.594, 0.46, slate)
      block(site, shelter, 0, 0.91, 5.204, 0.137, 2.764)
      block(site, shelter, 0, 0.085, 5.56, 2.43, 2.866, 2.577)
    })
  }
  level(site, -5906.7, 2150, () => bus(g, world, -5906.7, 2150.042, 0.074, 299))
  for (const [x, z] of [
    [-5903.7, 2142.4],
    [-5918.1, 2173.1],
    [-5901.3, 2179.9],
  ])
    lamp(g, x, z, 5.876)
  tree(g, -5925.23, 2173.8, 9.541, 836)
}

export { creditValley, creditValleyBuildings, survivorsPark } from './credit-valley.ts'
