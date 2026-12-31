// Credit Valley Hospital, 2200 Eglinton Avenue West. The OSM relation
// includes all the courtyards and the drop-off canopy. Cut the canopy back
// to its inner wall so the entrance roads remain open underneath it.
// References: Trillium Health Partners CVH parking and entrance diagrams,
// Commons 36107991 and 113804508, 1 m NRCan DTM and surface elevations.
import { facade, chalk, silver } from './architecture.ts'
import { type Batch, type V, types, cos, sin, tau } from './geometry.ts'
import { type Face, type Site, block, level, inset, both, turn, pi } from './erin-architecture.ts'
import { swing, windowWall, lettering, warm } from './mall-glass.ts'
import { flag, tree, bench, lamp } from './props.ts'
import { parked } from './parked.ts'
import { random, type World, type Point } from './world.ts'

export const creditValleyBuildings = new Set([13729413, 33076215, 33076216, 33076222, 277935216])
const axis = 2.419
const stone = 0xc59a64,
  pale = 0xe5d0ab,
  sand = 0xc9ad86,
  platinum = 0xc2c6c4,
  metal = 0x756d60,
  bronze = 0x544934,
  mortar = 0x9d917c,
  iron = 0x273338,
  blue = 0x37668a,
  glassTint = 0x6c9893,
  timber = 0xb57c49,
  black = 0x292e2e

function hospitalMass(site: Site, f: Face) {
  const { g, world } = site
  const outline = world.city.buildings.find((b) => b.id === 13729413)
  if (!outline) return
  const { p, box } = f
  const edges = (u: number, v: number): Point => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  // Hospital axes are aligned with the original 1980s building, before
  // adding the square ambulatory wing parallel to Credit Valley Road.
  // Retain the order-independent rear footprint from the streamed tile.
  const plan: Point[] = []
  for (const [x, z] of outline.p) {
    const u = (x + 5679) * cos(axis) - (z - 1566) * sin(axis),
      v = (x + 5679) * sin(axis) + (z - 1566) * cos(axis)
    if (u > -42.91 && u < 18.5 && v < 13.4) {
      if (u > 14) plan.push(edges(14.31, 5.645))
      else if (u < -38) plan.push(edges(-43.1, 10.183))
      else plan.push(edges(u, Math.max(v, 5.771)))
    } else plan.push([x, z])
  }
  const base = { p: plan, holes: outline.holes }
  g.polygon(base, 5.281, stone, types.brick, -0.381, 0xaaa69e)
  world.obstacle({ ...base, height: 5.408 })
  const signed = plan.reduce((total, [x, z], i) => {
    const [u, v] = plan[(i + 1) % plan.length]
    return total + x * v - z * u
  }, 0)
  // The eastern patient wings stand over a falling site. Height traces
  // refer to one datum in the entrance court, not one per corner.
  for (let i = 0; i < plan.length; i++) {
    const [x, z] = plan[i],
      [u, v] = plan[(i + 1) % plan.length]
    const w = Math.hypot(u - x, v - z)
    if (w < 3.192) continue
    const a = Math.atan2(z - v, u - x) + (signed < 0 ? pi : 0)
    const wall = facade(g, (x + u) / 2, (z + v) / 2, a)
    const q = (x + 5679) * cos(axis) - (z - 1566) * sin(axis)
    const r = (x + 5679) * sin(axis) + (z - 1566) * cos(axis)
    if (q > -54 && q < 62 && r < 28) continue
    wall.box(0, 5.148, -0.036, w + 0.217, 0.272, 0.273, pale)
    if (w > 5.118) {
      wall.box(0, 2.813, -0.092, w - 1.234, 1.536, 0.145, glassTint, types.curtain)
      wall.box(0, 3.681, -0.174, w - 0.966, 0.208, 0.362, metal)
      wall.box(0, 1.969, -0.111, w - 1.063, 0.146, 0.246, pale)
    }
  }
  const towers = [
    // u,v,width,depth,top relative to 164.9 m
    [-190.11, 65.13, 21.759, 53.118, 16.291],
    [-174.927, 44.38, 44.321, 12.033, 16.373],
    [-166.711, 9.01, 53.153, 18.204, 16.272],
    [-173.102, -0.551, 22.331, 15.532, 16.22],
    [-134.427, -0.288, 10.931, 16.107, 16.272],
    [-102.118, 32.317, 105.221, 14.392, 13.923],
    [-128.88, 77.081, 10.459, 40.064, 13.524],
    [-76.194, 76.909, 10.759, 40.222, 13.49],
    [-5.931, 36.28, 24.245, 23.563, 9.74],
    [20.623, 65.26, 57.016, 27.715, 11.859],
    [20.805, 58.91, 22.462, 14.441, 13.802],
  ]
  const wallTops = [
    [-180.085, 0.026, 34.953, 51.7],
    [-146.944, 0.004, 31.301, 48.377],
    [-143.933, 14.925, 52.946, 23.716],
    [-88.048, 12.619, 92.341, 25.119],
    [-114.329, 46.193, 106.771, 14.308],
    [-191.368, 84.091, 17.674, 60.355],
    [-129.813, 81.154, 13.596, 63.493],
    [-76.621, 81.351, 13.957, 61.787],
    [-145.091, 82.778, 185.801, 15.986],
    [-38.616, 36.917, 25.053, 11.174],
  ]
  for (const [u, v, w, d] of wallTops) {
    box(u, 7.386, v, w, 4.313, d, 0xb49570, types.brick)
    box(u, 9.557, v, w + 0.207, 0.232, d + 0.236, 0xa5a7a3, types.roofing)
    block(site, f, u, v, w, d, 9.707, 5.187)
    for (const s of both) {
      if (w > 18) box(u, 7.264, v + s * d * 0.504, w - 0.912, 1.613, 0.168, 0x537474, types.curtain)
      if (d > 15) box(u + s * w * 0.504, 7.277, v, 0.193, 1.612, d - 1.036, 0x567578, types.curtain)
    }
  }
  for (const [u, v, w, d, h] of towers) {
    box(u, (h + 5.11) * 0.5, v, w, h - 5.108, d, 0xbba68c, types.panel)
    box(u, h, v, w + 0.331, 0.238, d + 0.377, 0xb9b7b1, types.roofing)
    block(site, f, u, v, w, d, h + 0.161, 5.072)
    for (const s of both) {
      if (w > 15) box(u, h - 1.459, v + s * d * 0.503, w - 1.072, 0.896, 0.166, metal, types.panel)
      if (d > 15) box(u + s * w * 0.504, h - 1.436, v, 0.167, 0.873, d - 0.881, metal, types.panel)
    }
  }
  for (const [u, v, h] of [
    [-191.94, 48.51, 16.441],
    [-161.37, 45.142, 16.43],
    [-132.062, -3.498, 16.414],
    [-176.228, 10.826, 16.431],
    [-114.53, 34.678, 14.074],
    [8.116, 64.816, 11.91],
  ]) {
    box(u, h + 1.663, v, 5.429, 3.336, 6.719, 0x827b70, types.panel)
    box(u, h + 3.342, v, 5.712, 0.147, 7.023, platinum)
    for (const s of both) {
      const [x, , z] = p(u, h, v + 1.42 * s)
      g.cylinder(x, h + 3.433, z, 1.338, 0.166, metal, 10)
    }
  }
  // Square exhaust stack identified by its 203 m surface return.
  box(-210.508, 18.841, 12.274, 4.337, 39.422, 4.253, 0xb29a74, types.plaster)
  block(site, f, -210.51, 12.274, 4.352, 4.259, 38.587)
  box(-210.511, 38.581, 12.279, 4.539, 0.249, 4.442, silver)
  for (const s of both) {
    const [x, , z] = p(-210.478 + 0.933 * s, 0, 12.254)
    g.cylinder(x, 38.704, z, 0.812, 0.708, metal, 8)
  }
  for (let i = 0; i < 13; i++) box(-210.512, 5.066 + i * 2.616, 10.085, 1.312, 0.057, 0.412, silver)
  // The second square stack is the one seen above the emergency entrance
  // from the visitor garage. Separate 194.01 m return at (-5655,1500.5).
  const stack = facade(g, -5655, 1500.5, axis)
  stack.box(0, 20.356, 0, 3.413, 17.274, 3.292, 0xb8a47e, types.brick)
  stack.box(0, 28.967, 0, 3.514, 0.277, 3.392, silver)
  stack.box(0, 29.194, 0, 3.112, 0.215, 3.168, metal)
  for (const s of both) {
    stack.box(1.274 * s, 20.291, -1.682, 0.288, 17.13, 0.129, metal)
    const [a, , b] = stack.p(s * 0.718, 0, 0)
    g.cylinder(a, 29.29, b, 0.534, 0.57, 0x6c6966, 8)
    stack.box(0.536 * s, 20.464, -1.816, 0.061, 17.899, 0.072, iron)
  }
  for (let j = 0; j < 36; j++) stack.box(0, 12.251 + j * 0.481, -1.817, 1.092, 0.045, 0.045, silver)
  for (const y of [19.221, 28.513]) {
    stack.box(0, y, -2.193, 3.411, 0.101, 1.264, metal)
    for (const h of [0.591, 1.047]) stack.box(0, y + h, -2.789, 3.428, 0.047, 0.051, silver)
    for (const u of [-1.646, -0.542, 0.542, 1.646])
      stack.box(u, y + 0.538, -2.798, 0.061, 1.082, 0.061, silver)
  }
  block(site, stack, 0, 0, 3.517, 3.395, 29.885, 11.617)
  // North service buildings facing Eglinton.
  const annex = facade(g, -5753.26, 1738.144, axis)
  annex.box(0, 11.291, 0, 31.655, 22.741, 44.923, stone, types.brick)
  annex.box(0, 22.771, 0, 31.918, 0.386, 45.304, platinum, types.roofing)
  block(site, annex, 0, 0, 31.661, 44.928, 22.984)
  for (const s of both)
    for (let i = 0; i < 6; i++) {
      const h = 2.113 + 3.519 * i
      annex.box(0, h, 22.487 * s, 30.177, 1.697, 0.246, 0x699291, types.curtain)
      annex.box(s * 15.899, h, 0, 0.181, 1.697, 43.176, 0x699291, types.curtain)
    }
  const service = facade(g, -5765.31, 1584.158, -0.391)
  service.box(0, 5.533, 0, 19.104, 11.386, 30.094, stone, types.brick)
  service.box(0, 11.316, 0, 19.243, 0.267, 30.29, greyRoof, types.roofing)
  block(site, service, 0, 0, 19.11, 30.094, 11.513)
  for (const s of both) service.box(9.592 * s, 7.647, 0, 0.111, 1.596, 26.673, 0x52777a, types.curtain)
}
const greyRoof = 0xacb0a6

// ER entrance. Horizontal bronze bands under a smoked pyramidal lantern.
// The ambulance apron at the left and the drop-off lanes under the canopy
// are intentionally open. Only the piers and glazed inner wall are solid.
function emergency(site: Site, f: Face) {
  const { g, glass } = site,
    { box, p } = f
  const u = -33.41
  box(u, 5.238, 1.286, 35.823, 0.674, 13.171, 0xad9e8e, types.roofing)
  box(u, 4.922, -5.125, 35.877, 1.196, 0.381, 0xe3ac62, types.panel)
  box(u, 4.372, -5.281, 35.914, 0.116, 0.272, metal)
  box(u, 5.573, -5.103, 35.946, 0.121, 0.463, pale)
  box(u, 4.266, 1.488, 35.642, 0.113, 13.089, metal)
  lettering(g, f, 292, -30.341, 4.708, -5.481, 17.824, 0.996)
  block(site, f, u, 1.393, 35.812, 13.251, 5.621, 4.124)
  for (let j = 0; j < 5; j++) {
    const q = -48.214 + 7.396 * j
    const [x, , z] = p(q, 0, -4.218)
    if (q > -36 && q < -27) continue
    g.cylinder(x, 0.091, z, 0.244, 4.142, 0xede4ca, 8)
    g.cylinder(x, 3.741, z, 0.276, 0.469, 0xdbcbae, 8, 0.568)
    block(site, f, q, -4.216, 0.507, 0.508, 4.317)
  }
  // With 2:1 rectangular base and a short ridge, each face is subdivided
  // from the eaves to the apex by silver mullions.
  const peak = (s: number) => p(u + s * 0.962, 9.719, 1.941)
  for (const s of both) {
    const pt = (q: number, t: number) =>
      p(u + q * (11.569 - 10.607 * t), 5.647 + 4.072 * t, 1.941 + s * 6.42 * (1 - t))
    g.quad(pt(-1, 0), pt(1, 0), pt(1, 1), pt(-1, 1), 0x33465a, types.mirror)
    g.tri(pt(s, 0), p(u + 11.569 * s, 5.647, 1.941 - s * 6.42), peak(s), 0x344956)
    for (let i = -5; i <= 5; i++) g.rod(pt(i / 5, 0), pt(i / 5, 1), 0.065, silver, 4, 0.065, false)
    for (let j = 0; j < 4; j++) g.rod(pt(-1, j / 4), pt(1, j / 4), 0.051, silver, 4, 0.051, false)
    for (const i of [-0.5, 0, 0.5])
      g.rod(p(u + 11.569 * s, 5.647, 1.941 + 6.42 * i), peak(s), 0.049, silver, 4)
  }
  g.rod(peak(-1), peak(1), 0.077, silver, 5)
  block(site, f, u, 1.951, 23.234, 12.887, 9.769, 5.433)
  box(-32.34, 2.135, 5.626, 23.927, 4.373, 0.353, 0x1c272e, types.smoked)
  windowWall(g, glass, f, -32.349, 0.111, 4.137, 5.269, 23.937, 12, metal, glassTint)
  swing(g, glass, f, -26.713, 5.147, 4, 1.168, 2.461)
  swing(g, glass, f, -36.579, 5.121, 4, 1.187, 2.464)
  for (let j = 0; j < 8; j++) box(-43.063 + j * 3.112, 4.129, 1.703, 0.627, 0.111, 0.614, warm, types.glow)
}

// The public entrance faces the two drop-off lanes. The deep curved
// porte-cochère leaves the eastbound drive and pedestrian routes clear.
function atrium(site: Site, f: Face) {
  const { g, glass } = site,
    { p, box } = f
  const curve = (u: number) => -0.015 + 0.00398 * (u + 3) ** 2
  const post = (u: number, h: number, v: number, o = 0) => p(u, h, curve(u) + v + o)
  const start = -21.816
  for (let i = 0; i < 14; i++) {
    const a = start + i * 2.699,
      b = a + 2.699
    const surface = (h: number, v: number, k: number, w: number, c: number) => {
      g.quad(post(a, h, v), post(b, h, v), post(b, k, w), post(a, k, w), c)
    }
    surface(4.638, -5.377, 5.876, 9.489, 0x716657)
    surface(4.871, -5.416, 6.029, 9.561, 0x756e5e)
    surface(4.573, -5.431, 4.921, -5.431, 0x856e56)
    for (const d of [0, 0.899, 1.799])
      g.rod(post(a + d, 4.691, -6.087), post(a + d, 6.005, 9.153), 0.145, pale, 4)
    g.rod(post(a, 4.893, -5.428), post(a, 6.063, 9.519), 0.051, metal, 4)
    g.rod(post(a, 4.582, -5.983), post(b, 4.582, -5.983), 0.095, bronze, 4)
    if (i % 2 === 0) {
      const [x, , z] = post(a, 0, -4.981)
      g.cylinder(x, 0, z, 0.188, 4.659, sand, 8)
      g.cylinder(x, 0.048, z, 0.207, 0.468, metal, 8)
      g.rod(post(a, 3.336, -4.962), post(a, 4.649, -3.394), 0.097, sand, 5)
      g.rod(post(a, 3.311, -4.958), post(a + 1.138, 4.639, -4.841), 0.098, sand, 5)
      g.rod(post(a, 3.311, -4.958), post(a - 1.138, 4.639, -4.841), 0.098, sand, 5)
      g.rod(post(a, 3.516, -4.958), post(a, 4.641, -5.882), 0.119, sand, 5)
      worldPost(site, x, z, 0.363, 4.658)
    }
    box(a, 4.814, 1.684, 0.428, 0.086, 0.434, warm, types.glow)
  }
  block(site, f, -3.085, 2.039, 37.826, 14.983, 6.057, 4.328)
  // Upturned trusses of the light-filled timber atrium are visible above
  // the front canopy. Commons 113804508 shows the splayed columns.
  box(-5.418, 5.247, 17.244, 31.968, 9.441, 1.364, 0x706050, types.panel)
  box(-5.418, 5.079, 13.378, 32.212, 0.241, 17.529, sand)
  for (let j = 0; j < 4; j++) {
    const u = -18.173 + j * 8.434
    box(u, 6.959, 11.044, 0.591, 4.429, 0.588, timber)
    for (const s of both) {
      g.rod(p(u, 6.042, 11.034), p(u + 3.871 * s, 9.377, 10.129), 0.227, timber, 6)
      g.rod(p(u, 6.171, 11.037), p(u, 9.976, 11.058 + 4.267 * s), 0.213, wood, 6)
    }
  }
  windowWall(g, glass, f, -5.444, 5.325, 9.328, 3.571, 32.281, 17, metal, 0x739893)
  for (let i = 0; i < 7; i++) box(-5.44, 5.876 + 0.456 * i, 3.376, 32.274, 0.084, 0.36, metal)
  for (let j = 0; j < 3; j++) {
    const u = -16.115 + j * 10.73
    for (const s of both) {
      const a = u + s * 5.383
      g.quad(
        p(a, 9.442, 3.291),
        p(a, 9.617, 25.741),
        p(u, 12.377, 25.741),
        p(u, 11.062, 3.291),
        0xd4d5cc,
        types.roofing,
      )
      g.rod(p(a, 9.459, 3.321), p(u, 11.071, 3.321), 0.067, silver, 4)
    }
    g.tri(p(u - 5.388, 9.446, 3.329), p(u + 5.388, 9.446, 3.329), p(u, 11.061, 3.329), 0xbac6c7)
  }
  box(-3.483, 2.248, 4.417, 29.684, 4.696, 0.293, 0x39585b, types.mirror)
  windowWall(g, glass, f, -3.492, 0.119, 4.743, 4.183, 29.691, 16, bronze)
  for (const u of [-11.921, 0.779, 6.211]) swing(g, glass, f, u, 4.059, 4, 1.197, 2.718)
  f.sign(294, 0.779, 3.504, 3.993, 5.357, 0.677)
  f.sign(293, -11.937, 3.552, 3.994, 7.782, 0.741)
  block(site, f, -3.503, 4.832, 29.689, 1.579, 11.361)
}
const white = 0xf0efdf,
  wood = 0xa7713f
function worldPost(site: Site, x: number, z: number, w: number, h: number) {
  site.world.block(x, z, w, w, h)
}

// The ambulatory wing's façade is turned 45 degrees relative to the
// covered drop-off. Buff brick with three long horizontal bands, blue
// punched windows, folded standing-seam parapet and projecting corner bay.
function ambulatory(site: Site) {
  const { g, glass } = site,
    yaw = -pi + 0.067
  const f = facade(g, -5710.657, 1545.983, yaw),
    { box, p } = f
  box(0, 7.371, 49.938, 46.462, 15.124, 99.617, 0xcb9d69, types.brick)
  box(0, 15.036, 49.93, 46.744, 0.471, 99.962, greyRoof, types.roofing)
  block(site, f, 0, 49.933, 46.471, 99.649, 15.311)
  for (let j = 0; j < 4; j++) {
    const u = -16.36 + j * 10.898
    for (const y of [2.136, 7.196, 12.193]) {
      box(u, y, -0.094, 9.759, 1.926, 0.245, 0x53909c, types.mirror)
      windowWall(g, glass, f, u, y - 0.965, y + 0.963, -0.219, 9.761, 6, metal, glassTint)
      box(u, y + 0.512, -0.29, 9.727, 0.051, 0.087, silver)
      box(u, y + 1.08, -0.678, 9.893, 0.161, 1.279, 0x647075)
      box(u, y - 1.044, -0.251, 9.849, 0.153, 0.466, pale)
    }
    box(u, 12.084, -0.222, 10.78, 0.152, 0.244, bronze)
  }
  box(0, 14.48, 0, 43.894, 2.875, 1.027, 0x978976, types.panel)
  g.quad(
    p(-21.968, 15.869, -0.523),
    p(21.968, 15.869, -0.523),
    p(21.968, 17.37, 1.084),
    p(-21.968, 17.37, 1.084),
    metal,
    types.panel,
  )
  box(0, 16.214, 1.181, 43.822, 2.344, 0.519, metal, types.panel)
  for (let j = -20; j <= 20; j++) {
    const u = j * 1.055
    g.rod(p(u, 13.061, -0.562), p(u, 15.882, -0.562), 0.038, bronze, 4)
    g.rod(p(u, 15.882, -0.562), p(u, 17.39, 1.123), 0.047, bronze, 4)
  }
  for (const u of [-21.942, -10.954, -0.049, 10.847, 21.8])
    box(u, 7.136, -0.106, 0.858, 14.664, 0.829, 0xbf9566, types.brick)
  for (const u of [-19.612, 1.427]) {
    box(u, 16.148, 6.979, 18.346, 2.329, 9.871, 0x5b7882, types.curtain)
    box(u, 17.352, 6.974, 18.841, 0.34, 10.478, metal, types.roofing)
  }
  for (const s of both) {
    const wall = inset(g, f, 23.304 * s, 49.937, yaw - s * turn)
    for (let j = -4; j <= 4; j++) {
      const u = 10.814 * j
      for (const h of [2.213, 7.191, 12.137]) {
        wall.box(u, h, -0.051, 9.812, 1.781, 0.189, 0x537777, types.curtain)
        wall.box(u, h + 0.984, -0.156, 9.961, 0.149, 0.422, metal)
      }
      wall.box(u - 5.211, 7.449, -0.039, 0.481, 15.019, 0.427, 0xbb8553, types.brick)
    }
    wall.box(0, 14.911, -0.103, 97.469, 1.886, 0.292, metal, types.panel)
    for (const v of [13.473, 40.117, 73.47]) {
      box(10.272 * s, 16.241, v, 9.758, 2.406, 10.137, mortar, types.panel)
      box(10.272 * s, 17.474, v, 9.859, 0.148, 10.212, greyRoof)
    }
  }
  box(-21.123, 8.721, 4.128, 4.517, 17.571, 9.911, stone, types.brick)
  box(-21.33, 17.524, 4.12, 4.617, 0.194, 9.998, metal)
  box(-21.609, 10.114, -0.926, 1.932, 6.414, 0.209, 0x527e8b, types.curtain)
  box(22.331, 7.311, -0.343, 3.141, 14.943, 1.618, 0x498293, types.mirror)
  windowWall(g, glass, f, 22.331, 0.321, 14.632, -1.236, 3.161, 3, metal)
  f.sign(295, 10.947, 9.103, -0.661, 10.063, 0.766)
}

function garage(site: Site, f: Face, u: number, v: number, w: number, d: number, n: number, step: number) {
  const { g } = site,
    h = n * step
  // Open perimeter bays between concrete aprons. The opaque core is
  // recessed by ~4 m and the slab edges extend out to the mapped outline.
  f.box(u, h * 0.49, v, w - 8.088, h * 0.989, d - 8.072, 0x252929, types.panel)
  block(site, f, u, v, w, d, h + 2.673)
  for (let i = 0; i <= n; i++) {
    const y = i * step
    f.box(u, y, v, w, 0.317, d, 0xb3a996, i === n ? types.road : types.concrete)
  }
  for (const s of both) {
    for (const [a, b, A, W] of [
      [u, v + s * d * 0.5, axis + (s === 1 ? pi : 0), w],
      [u + s * w * 0.5, v, axis - s * turn, d],
    ]) {
      const face = inset(g, f, a, b, A)
      for (let j = 1; j <= n; j++) {
        const y = j * step
        face.box(0, y + 0.391, 0, W, 0.896, 0.347, 0xc1a17b, types.concrete)
        face.box(0, y + 0.884, -0.097, W + 0.066, 0.094, 0.263, pale)
        face.box(0, y - 0.31, -0.061, W, 0.191, 0.31, 0xebcdc6)
      }
      face.box(0, h + 1.812, 0, W, 1.916, 0.068, 0x798891, types.fence)
      const count = Math.ceil(W / 8.084)
      for (let i = 0; i <= count; i++) {
        const x = (i / count - 0.5) * W
        face.box(x, h * 0.499, 0.611, 0.534, h, 1.156, pale)
        face.box(x, h + 1.548, -0.031, 0.068, 2.401, 0.076, metal)
      }
    }
  }
  for (const s of both)
    for (const j of both) {
      const a = u + (w / 2 - 2.744) * s,
        b = v + (d / 2 - 2.936) * j
      f.box(a, h / 2 + 2.201, b, 5.921, h + 4.563, 6.371, 0x968974, types.panel)
      f.box(a, h + 4.462, b, 6.105, 0.302, 6.512, greyRoof)
      block(site, f, a, b, 5.953, 6.394, h + 4.63)
    }
  for (let j = -1; j <= 1; j++)
    for (let i = -7; i <= 7; i++) {
      f.box(u + i * 2.803, h + 0.178, v + j * 23.022, 0.116, 0.027, 10.012, chalk)
    }
  for (let i = -2; i <= 2; i++) {
    const [x, , z] = f.p(u + 8.379 * i, 0, v - 14.327)
    g.cylinder(x, h + 0.108, z, 0.075, 4.41, metal, 6)
    f.box(u + 8.379 * i, h + 4.427, v - 14.32, 1.432, 0.139, 0.334, iron)
  }
}

function parking(site: Site, f: Face) {
  const { g } = site
  const wall = inset(g, f, -68.53, -44.102, axis + pi)
  for (const u of [-16.412, 1.54, 16.985]) wall.sign(298, u, 4.391, -0.388, 1.701, 1.712)
  // Secondary parking structure off Credit Valley Road.
  level(site, -5703.379, 1390.401, () => {
    const garage = facade(g, -5703.379, 1390.401, 0.067)
    const { box } = garage
    box(0, 4.288, 0, 79.292, 8.982, 30.818, 0x373736, types.panel)
    block(site, garage, 0, 0, 84.227, 34.045, 10.701)
    for (let i = 0; i < 3; i++) {
      box(0, 3.073 * i + 3.11, 0, 84.288, 0.397, 33.94, mortar, types.road)
      for (const s of both) {
        box(0, 3.069 * i + 3.671, 16.91 * s, 84.272, 0.844, 0.271, stone, types.concrete)
        box(42.002 * s, 3.069 * i + 3.671, 0, 0.244, 0.858, 33.717, stone, types.concrete)
      }
    }
    for (const s of both) {
      for (let j = -5; j <= 5; j++) box(j * 7.571, 4.571, 15.963 * s, 0.388, 9.287, 0.766, pale)
      box(36.491 * s, 5.511, 12.231, 5.332, 11.627, 10.588, stone, types.brick)
    }
    garage.sign(298, 33.183, 5.747, -17.201, 1.641, 1.749)
  })
}

function approaches(site: Site, f: Face) {
  const { g, glass } = site,
    { p, box } = f
  // Eglinton doors for Women’s & Children’s, opposite the multistorey
  // parking structure. Deep green box windows in a projecting brick bay.
  const east = inset(g, f, -145.721, -26.051, axis)
  level(site, -5590.773, 1680.548, () => {
    east.box(0, 7.948, -0.363, 21.873, 7.524, 1.152, stone, types.brick)
    for (let j = -2; j <= 2; j++) {
      east.box(4.122 * j, 7.274, -1.198, 2.482, 2.968, 0.789, 0x46756b, types.mirror)
      windowWall(g, glass, east, j * 4.122, 5.929, 8.697, -1.677, 2.381, 2, bronze)
      east.box(j * 4.122, 7.156, -1.746, 2.394, 0.114, 0.092, metal)
    }
    east.box(0, 4.287, -1.539, 18.742, 0.449, 3.151, 0xad9270)
    east.box(0, 2.001, -0.317, 9.146, 4.172, 0.673, 0x497878, types.mirror)
    swing(g, glass, east, 0, -0.721, 4, 1.194, 2.537)
    east.sign(296, 0, 3.439, -0.72, 6.715, 0.748)
    for (const s of both) east.box(8.684 * s, 2.007, -2.592, 0.237, 4.157, 0.247, pale)
  })
  // Visitor drop-off island, flagpoles, walkways, transit and wayfinding.
  const around = (u: number, v: number): Point => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  g.polygon(
    {
      p: [
        [-25, -29],
        [-22, -22],
        [-18, -18],
        [-11, -15],
        [-6, -14],
        [3, -14],
        [12, -17],
        [21, -26],
        [22, -29],
      ].map(([u, v]) => around(u, v)),
    },
    0.062,
    0xc7beac,
    types.concrete,
  )
  for (const u of [-3.357, 10.96, 17.937]) {
    const [x, , z] = p(u, 0, -24.115)
    flag(g, x, z, 8.97, 0.424)
    worldPost(site, x, z, 0.341, 8.992)
  }
  for (const [u, v] of [
    [-49.32, -24.27],
    [-15.973, -28.351],
    [12.681, -29.007],
    [25.776, -27.267],
    [-57.241, -40.09],
    [-2.741, -27.533],
  ]) {
    const [x, , z] = p(u, 0, v)
    lamp(g, x, z, 3.825)
  }
  for (const [u, v] of [
    [-40.719, -9.211],
    [-12.739, -18.824],
    [5.461, -18.43],
    [18.112, -24.579],
    [29.919, -9.894],
  ]) {
    box(u, 0.247, v, 5.737, 0.431, 2.512, mortar)
    for (let j = 0; j < 6; j++)
      g.ball(
        ...p(u - 2.281 + 0.922 * j, 0.631, v),
        0.683,
        0.314 + 0.094 * cos(j * 1.461),
        0.931,
        j % 2 ? 0x526631 : 0x7c823e,
        6,
        3,
      )
  }
  for (const [u, v] of [
    [-21.22, -7.771],
    [22.278, -22.631],
    [-59.823, -41.171],
    [39.781, -22.786],
    [32.851, -51.917],
  ]) {
    const [x, , z] = p(u, 0, v)
    tree(g, x, z, 5.661 + sin(u * 2), Math.round(390 + u + v), false, false)
  }
  for (const u of [-9.821, 9.683]) {
    const [x, , z] = p(u, 0, -22.631)
    bench(g, x, z, axis)
  }
  for (const [x, z, yaw] of [
    [-5696, 1588.3, axis + pi],
    [-5707, 1600, axis],
  ]) {
    const stop = facade(g, x, z, yaw)
    stop.box(0, 1.841, 0, 0.115, 3.717, 0.116, steelPost)
    stop.sign(293, 0, 3.372, -0.121, 1.031, 0.367)
    stop.box(0, 1.488, -0.068, 0.346, 0.676, 0.067, chalk)
  }
  const shelter = inset(g, f, 1.42, -24.819, axis + pi)
  windowWall(g, glass, shelter, 0, 0.337, 2.642, 0, 4.821, 3, metal)
  for (const s of both) shelter.box(s * 2.372, 1.28, 0, 0.093, 2.626, 0.101, bronze)
  shelter.box(0, 2.661, -0.41, 5.416, 0.158, 1.981, slate)
  shelter.box(0, 2.78, -0.476, 5.186, 0.116, 1.769, greyRoof)
  block(site, shelter, 0, 0.016, 4.86, 0.144, 2.717)
  const sign = inset(g, f, 31.836, -34.359, axis + pi)
  for (const s of both) sign.box(s * 1.438, 0.928, 0, 0.136, 1.889, 0.129, metal)
  sign.sign(293, 0, 1.993, -0.193, 3.648, 0.832)
  const [a, , b] = p(-22.731, 0, -33.451)
  g.ground(a, b, 5.012, 10.627, 0.097, 0x858581, types.road, axis)
  for (let i = -5; i <= 5; i++) box(-22.732, 0.118, -33.453 + i * 0.958, 4.773, 0.021, 0.168, chalk)
  for (const s of both) box(-22.739 + 2.413 * s, 0.112, -33.495, 0.127, 0.019, 10.181, chalk)
}
const steelPost = 0x556673,
  slate = 0x505a5c

// Peel paramedic vehicle at the east edge of the apron, as in Commons
// 36107991. A long wheelbase cab and the separate patient compartment
// are aligned with the diagonal bay, leaving the drop-off drive clear.
function ambulance(site: Site, f: Face) {
  const { g } = site,
    [x, , z] = f.p(-34.034, 0, -27.329),
    yaw = axis + 1.073
  const cab = facade(g, x, z, yaw),
    { p, box } = cab
  const enamel = 0xf8f8f4,
    cobalt = 0x1285bd,
    orange = 0xff9637,
    red = 0xdc252e
  level(site, x, z, () => {
    g.ground(x, z, 2.448, 6.434, 0.114, 0x383b39, types.plain, yaw)
    box(0, 0.536, 0, 1.792, 0.494, 6.279, black)
    box(0, 1.621, 1.122, 2.362, 2.428, 4.292, enamel)
    box(0, 2.859, 1.122, 2.412, 0.098, 4.361, silver)
    box(0, 2.921, 1.122, 2.343, 0.083, 4.276, enamel)
    box(0, 1.008, -2.092, 2.109, 1.113, 2.172, enamel)
    box(0, 1.772, -1.301, 2.042, 1.091, 0.819, enamel)
    box(0, 2.266, -1.553, 2.124, 0.168, 1.178, enamel)
    box(0, 2.411, -1.59, 1.967, 0.155, 0.473, black)
    box(0, 2.559, -1.557, 1.841, 0.171, 0.437, enamel)
    box(0, 0.917, -3.194, 1.112, 0.341, 0.122, iron)
    box(0, 0.391, -3.251, 2.064, 0.295, 0.214, silver)
    box(0, 1.174, -3.209, 1.994, 0.127, 0.115, cobalt)
    for (let i = 0; i < 4; i++) box(0, 0.816 + i * 0.073, -3.271, 1.09, 0.028, 0.046, silver)
    for (let i = 0; i < 7; i++)
      box((i - 3) * 0.248, 2.412, -1.841, 0.208, 0.144, 0.061, i % 3 === 1 ? enamel : red)
    g.quad(
      p(-1.023, 1.551, -2.484),
      p(1.023, 1.551, -2.484),
      p(0.991, 2.206, -2.079),
      p(-0.991, 2.206, -2.079),
      0x162b37,
      types.mirror,
    )
    box(0, 1.557, -2.833, 2.016, 0.076, 0.688, enamel)
    for (const s of both) {
      g.quad(
        p(1.027 * s, 1.546, -2.461),
        p(1.073 * s, 1.546, -1.119),
        p(1.057 * s, 2.189, -1.119),
        p(0.998 * s, 2.189, -2.079),
        0x1b2e39,
        types.mirror,
      )
      g.rod(p(1.027 * s, 1.554, -2.475), p(0.998 * s, 2.213, -2.082), 0.051, enamel, 5)
      box(1.068 * s, 1.791, -1.118, 0.073, 0.882, 0.089, black)
      box(1.137 * s, 1.599, -2.199, 0.255, 0.068, 0.074, black)
      box(1.274 * s, 1.642, -2.217, 0.091, 0.297, 0.177, iron)
      box(0.766 * s, 0.971, -3.208, 0.373, 0.219, 0.111, 0xffffeb, types.glow)
      box(0.872 * s, 0.746, -3.21, 0.167, 0.077, 0.096, orange)
      box(1.071 * s, 1.064, -2.076, 0.047, 0.277, 2.158, cobalt)
      box(1.073 * s, 0.878, -2.084, 0.044, 0.068, 2.14, orange)
      box(1.199 * s, 1.078, 1.126, 0.049, 0.308, 4.257, cobalt)
      box(1.2 * s, 0.868, 1.125, 0.047, 0.077, 4.256, orange)
      box(1.193 * s, 0.493, 1.122, 0.058, 0.126, 4.289, silver)
      for (const v of [-0.981, 0.305, 1.274, 2.513, 3.232]) {
        box(1.204 * s, 0.846, v, 0.061, 0.706, 0.024, blue)
        box(1.219 * s, 0.664, v + 0.066, 0.054, 0.094, 0.127, iron)
      }
      for (const v of [-0.968, 3.207]) {
        box(1.192 * s, 1.629, v, 0.063, 2.334, 0.049, silver)
        box(1.231 * s, 2.661, v * 0.919, 0.062, 0.149, 0.207, red)
      }
      for (const v of [-2.482, 1.943]) {
        const axle = (r: number) => p(r * s, 0.494, v)
        g.rod(axle(0.828), axle(1.237), 0.402, 0x222323, 12)
        g.rod(axle(1.239), axle(1.256), 0.266, silver, 12)
        g.rod(axle(1.257), axle(1.274), 0.163, iron, 10)
        g.rod(axle(1.273), axle(1.294), 0.081, silver, 8)
      }
      const side = inset(g, cab, 1.247 * s, 1.156, yaw - s * turn)
      lettering(g, side, 326, 0.286, 1.956, -0.012, 2.907, 0.653)
      for (let i = 0; i < 3; i++) {
        const t = (i * pi) / 3,
          a = 0.188 * cos(t),
          b = 0.188 * sin(t)
        g.rod(side.p(-1.556 - a, 2.193 - b, -0.021), side.p(-1.556 + a, 2.193 + b, -0.021), 0.044, blue, 4)
      }
      box(0.466 * s, 1.961, 3.286, 0.699, 0.684, 0.069, 0x1c3442, types.smoked)
      box(0.459 * s, 1.221, 3.28, 0.902, 0.266, 0.064, cobalt)
      box(0.993 * s, 1.121, 3.279, 0.207, 0.374, 0.101, red)
      box(1.019 * s, 2.59, 3.281, 0.138, 0.126, 0.112, red)
    }
    box(0, 1.609, 3.305, 0.041, 2.312, 0.051, metal)
    block(site, cab, 0, 0.012, 2.441, 6.603, 2.967)
  })
}

// Island dimensions and as-parked vehicles scaled from the parking deck
// photograph and registered against the surveyed edges of the canopy.
function emergencyApron(site: Site, f: Face) {
  const { g } = site,
    { p, box } = f
  function cutout(pts: number[][], h: number, color: number, type: number) {
    g.polygon(
      {
        p: pts.map(([a, b]) => {
          const [x, , z] = p(a, 0, b)
          return [x, z]
        }),
      },
      h,
      color,
      type,
    )
  }
  cutout(
    [
      [-51.22, 6.094],
      [-51.22, -6.09],
      [-44.13, -7.219],
      [-40.71, -28.92],
      [-30.189, -28.92],
      [-26.294, -24.188],
      [-26.22, -14.75],
      [-21.821, -7.936],
      [-13.181, -4.22],
      [-13.2, 5.83],
    ],
    0.083,
    0x998e82,
    types.road,
  )
  cutout(
    [
      [-51.19, 5.64],
      [-51.19, -4.319],
      [-23.81, -4.32],
      [-15.31, -3.41],
      [11.88, -3.763],
      [13.8, 5.612],
    ],
    0.091,
    0x64605c,
    types.road,
  )
  cutout(
    [
      [-46.62, 5.744],
      [-46.61, 1.245],
      [-14.35, 1.24],
      [-5.813, 1.123],
      [10.66, 1.193],
      [13.87, 5.716],
    ],
    0.099,
    0x978c7d,
    types.concrete,
  )
  const garden = (u: number, v: number, w: number, d: number, seed: number) => {
    const [x, , z] = p(u, 0, v)
    g.ground(x, z, w, d, 0.129, 0xc7bca8, types.concrete, axis)
    g.ground(x, z, w - 0.312, d - 0.309, 0.144, 0x574a3f, types.plain, axis)
    const rng = random(seed)
    for (let j = 0; j < Math.round(d * 1.341); j++) {
      const q = u + (rng() - 0.5) * (w - 0.532),
        r = v + (rng() - 0.5) * (d - 0.421)
      g.ball(...p(q, 0.246, r), 0.415, 0.113 + rng() * 0.147, 0.391, rng() < 0.5 ? 0x68743d : 0x566742, 5, 3)
    }
  }
  garden(-29.089, -16.884, 2.15, 20.844, 2091)
  garden(-36.843, -13.531, 1.923, 13.056, 856)
  garden(-38.36, -20.945, 1.624, 9.161, 985)
  garden(-14.379, -23.725, 2.763, 7.659, 671)
  garden(-6.733, -27.171, 1.776, 3.499, 905)
  for (const [u, v] of [
    [-36.718, -9.674],
    [-36.755, -15.282],
    [-29.037, -9.372],
    [-29.145, -14.799],
    [-29.077, -22.519],
    [-14.11, -24.36],
  ]) {
    const [x, , z] = p(u, 0, v)
    tree(g, x, z, u < -20 ? 3.492 : 4.072, Math.round(787 + u + v), false, false)
  }
  for (const [u, v] of [
    [-28.952, -27.871],
    [-29.003, -21.399],
    [-15.314, -27.544],
  ]) {
    box(u, 1.278, v, 0.072, 2.538, 0.072, metal)
    const a = p(u, 2.151, v),
      b = p(u, 2.151, v - 0.046)
    g.rod(a, b, 0.309, white, 12)
    g.rod(b, p(u, 2.151, v - 0.064), 0.283, 0xd62828, 12)
    box(u, 2.159, v - 0.078, 0.391, 0.071, 0.029, white)
  }
  const lampU = -28.613,
    lampV = -29.488
  const [a, , b] = p(lampU, 0, lampV)
  g.cylinder(a, 0.081, b, 0.147, 0.433, stone, 8)
  g.cylinder(a, 0.5, b, 0.059, 6.726, silver, 8)
  box(lampU, 7.189, lampV, 0.347, 0.186, 0.731, metal)
  box(lampU, 7.071, lampV, 0.311, 0.082, 0.612, warm, types.glow)
  worldPost(site, a, b, 0.237, 7.259)
  const [x, , z] = p(-25.164, 0, -24.583)
  const car = inset(g, f, -25.164, -24.583, axis + pi + 0.1)
  parked(g, x, z, 0.098, axis + pi + 0.1, () => 0.316)
  block(site, car, 0, 0, 1.977, 4.419, 1.817)
  ambulance(site, f)
}

function heliport({ g }: Site) {
  // Ambulance heliport in the lawn just off Eglinton, OSM 1232722819.
  const x = -5406.441,
    z = 1733.692
  g.cylinder(x, -0.173, z, 16.292, 0.262, 0x828581, 36)
  g.cylinder(x, 0.089, z, 12.129, 0.008, white, 32)
  g.cylinder(x, 0.097, z, 11.489, 0.009, 0x878883, 32)
  g.ground(x, z, 4.94, 10.89, 0.119, white, types.paint, axis)
  g.ground(x, z, 10.841, 4.984, 0.117, white, types.paint, axis)
  const f = facade(g, x, z, axis)
  for (const s of both) f.box(1.096 * s, 0.141, 0, 0.692, 0.023, 4.312, 0xc82e32)
  f.box(0, 0.143, 0, 2.171, 0.024, 0.661, 0xca3135)
  for (let j = 0; j < 12; j++) {
    const a = x + 15.913 * sin((j * pi) / 6),
      b = z + 15.913 * cos((j * pi) / 6)
    g.cylinder(a, 0, b, 0.141, 0.31, metal, 5)
    g.ball(a, 0.317, b, 0.134, 0.086, 0.134, 0x54cf6d, 5, 3, types.glow)
  }
}

export function creditValley(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass },
    f = facade(g, -5679, 1566, axis)
  level(site, -5689, 1598, () => {
    hospitalMass(site, f)
    emergency(site, f)
    atrium(site, f)
    ambulatory(site)
  })
  level(site, -5688, 1629, () => {
    garage(site, f, -68.53, -82.501, 55.517, 76.602, 5, 3.457)
    garage(site, f, -132.463, -82.452, 71.958, 76.707, 4, 3.043)
  })
  parking(site, f)
  approaches(site, f)
  emergencyApron(site, f)
  heliport(site)
}

// Richard and Annette Bloch Cancer Survivors Park. The bronze group on
// the circular plaza is Victor Salmones' “Cancer…there’s hope”. Reference
// Commons 91473068 and the frontal view at Toronto Sculpture / cancerhope.
// Build the cast silhouettes, garment folds and the progressively tilted
// portals as real geometry so the group can be seen from the path behind.
const verdigris = 0x6c847b,
  darkPatina = 0x4b635a,
  polish = 0x92a192
function figure(g: Batch, f: Face, u: number, v: number, h: number, kind: number, phase: number) {
  const child = kind === 2,
    skirt = kind === 1,
    foreground = v < 0
  const base = 0.119
  const pt = (x: number, y: number, z: number) => f.p(u + h * x, base + h * y, v + h * z)
  const part = (x: number, y: number, z: number, w: number, d: number, r: number, c = verdigris) => {
    g.ball(...pt(x, y, z), h * w, h * d, h * r, c, foreground ? 10 : 6, foreground ? 6 : 3)
  }
  const limb = (a: V, b: V, r: number, t: number, c = verdigris) =>
    g.rod(a, b, r * h, c, foreground ? 7 : 5, t * h, false)
  const fabric = (sections: number[][], c: number) => {
    const n = foreground ? 14 : 8
    const coord = (i: number, j: number) => {
      const [y, w, d] = sections[i],
        q = (j * tau) / n
      return pt(w * cos(q) + 0.013 * phase * (y - 0.544), y, d * sin(q) + 0.008 * sin(q * 3 + y * 5))
    }
    for (let i = 1; i < sections.length; i++)
      for (let j = 0; j < n; j++) {
        g.quad(coord(i - 1, j), coord(i - 1, j + 1), coord(i, j + 1), coord(i, j), c, types.plaster)
      }
  }
  for (const s of both) {
    const loose = s === phase ? 0.062 : -0.042
    const raised = child && s === -1
    const hip = pt(0.052 * s, 0.494, 0)
    const knee = pt(raised ? -0.119 : 0.074 * s, 0.294, -loose)
    const ankle = pt(raised ? -0.291 : 0.094 * s, raised ? 0.226 : 0.073, raised ? -0.103 : -loose * 1.667)
    limb(hip, knee, 0.062, skirt ? 0.043 : 0.047)
    limb(knee, ankle, 0.046, skirt ? 0.024 : 0.032)
    part(
      raised ? -0.291 : 0.094 * s,
      raised ? 0.212 : 0.041,
      raised ? -0.121 : -loose * 1.667 - 0.032,
      0.038,
      0.032,
      0.067,
      darkPatina,
    )
    if (foreground) {
      part(raised ? -0.12 : 0.074 * s, 0.291, -loose, 0.044, 0.049, 0.046)
      if (!skirt && !child) {
        limb(pt(0.032 * s, 0.48, -0.064), pt(0.083 * s, 0.291, -loose - 0.04), 0.004, 0.005, polish)
        limb(
          pt(0.083 * s, 0.291, -loose - 0.038),
          pt(0.096 * s, 0.093, -loose * 1.667 - 0.025),
          0.004,
          0.003,
          polish,
        )
      }
    }
  }
  if (skirt)
    fabric(
      [
        [0.341, 0.128, 0.084],
        [0.474, 0.114, 0.093],
        [0.583, 0.078, 0.058],
      ],
      0x5c796f,
    )
  else
    fabric(
      [
        [0.439, 0.113, 0.066],
        [0.486, 0.116, 0.078],
        [0.542, 0.1, 0.069],
      ],
      0x49655d,
    )
  fabric(
    [
      [0.516, 0.113, 0.084],
      [0.583, 0.092, 0.062],
      [0.701, 0.124, 0.081],
      [0.772, 0.125, 0.069],
      [0.813, 0.067, 0.053],
      [0.821, 0.039, 0.039],
    ],
    verdigris,
  )
  limb(pt(0, 0.809, 0), pt(0, 0.889, -0.005), 0.04, 0.037, darkPatina)
  if (foreground) {
    if (!skirt) limb(pt(0, 0.534, 0), pt(0, 0.554, 0), 0.101, 0.096, darkPatina)
    limb(pt(0, 0.566, -0.072), pt(0, 0.799, -0.073), 0.004, 0.004, darkPatina)
    for (let i = 0; i < 6; i++) part(0, 0.594 + i * 0.028, -0.079, 0.004, 0.004, 0.004, polish)
    for (const s of both) {
      limb(pt(0.068 * s, 0.781, -0.069), pt(0.017 * s, 0.749, -0.086), 0.009, 0.006)
      limb(pt(0.004 * s, 0.782, -0.07), pt(0.051 * s, 0.819, -0.053), 0.011, 0.016)
      limb(pt(0.071 * s, 0.547, -0.059), pt(0.087 * s, 0.651, -0.051), 0.005, 0.002, polish)
      limb(pt(0.027 * s, 0.716, -0.086), pt(0.082 * s, 0.717, -0.067), 0.004, 0.004, darkPatina)
      if (skirt) limb(pt(0.046 * s, 0.353, -0.081), pt(0.032 * s, 0.531, -0.076), 0.003, 0.005, polish)
    }
  }
  const face = child ? 1.187 : 1
  const shift = child ? 0.039 : skirt ? -0.019 : 0
  part(shift, 0.912, -0.009, 0.064 * face, 0.084 * face, 0.068 * face)
  part(shift, 0.964, -0.003, 0.069 * face, 0.04 * face, 0.071 * face, darkPatina)
  if (skirt) {
    part(-0.041, 0.918, 0.019, 0.065, 0.071, 0.064, darkPatina)
    part(0.013, 0.911, 0.03, 0.051, 0.069, 0.05, darkPatina)
  }
  if (foreground) {
    const look = child ? 0.031 : skirt ? -0.026 : -0.008
    part(shift + look, 0.903, -0.077 * face, 0.01, 0.021, 0.016, polish)
    part(shift + look, 0.864, -0.057, 0.019, 0.014, 0.018)
    for (const j of both) {
      part(shift + look * 0.69 + 0.021 * j, 0.921, -0.074 * face, 0.012, 0.004, 0.004, darkPatina)
      part(shift + look * 0.69 + 0.021 * j, 0.931, -0.073 * face, 0.017, 0.004, 0.006, polish)
      part(shift + j * 0.066 * face, 0.907, -0.011, 0.009, 0.018, 0.011)
    }
    part(shift + look * 0.84, 0.882, -0.071, 0.014, 0.004, 0.004, darkPatina)
    for (let j = -3; j < 4; j++) {
      const a = 0.014 * j
      limb(
        pt(shift + a, 0.946, -0.06 + a * a * 8),
        pt(shift + a + 0.017, 0.981, -0.044 + a * a * 6),
        0.006,
        0.008,
        verdigris,
      )
    }
  }
  for (const s of both) {
    const shoulder = pt(0.106 * s, 0.764, 0)
    const elbow = child
      ? pt(0.226 * s, 0.665, 0.009)
      : pt((s < 0 && !skirt ? 0.172 : 0.188) * s, 0.636, -0.038)
    const wrist = child
      ? pt(0.46 * s, s === -1 ? 0.871 : 0.821, -0.064)
      : pt((!skirt && s < 0 ? 0.336 : 0.265) * s, skirt ? 0.501 : s === 1 ? 0.497 : 0.619, -0.081)
    limb(shoulder, elbow, 0.041, 0.029)
    limb(elbow, wrist, 0.031, 0.016)
    limb(shoulder, pt(0.143 * s, 0.701, -0.023), 0.046, 0.045, 0x58726a)
    if (foreground) {
      g.ball(...wrist, h * 0.021, h * 0.027, h * 0.019, verdigris, 6, 4)
      if (!child && phase === s)
        for (let j = -1; j < 3; j++) {
          const d = j * 0.009
          limb(
            wrist,
            pt((skirt ? 0.293 + d : 0.375) * s, skirt ? 0.457 : 0.589 + d, -0.093 + d),
            0.006,
            0.003,
            polish,
          )
        }
    }
  }
}
export function survivorsPark(g: Batch, world: World, glass?: Batch) {
  const site = { g, world, glass },
    x = -5745.6,
    z = 1366.7,
    yaw = 0.65,
    f = facade(g, x, z, yaw)
  const { p, box } = f
  g.cylinder(x, -0.099, z, 5.948, 0.164, 0xb47d62, 32)
  g.cylinder(x, 0.065, z, 5.407, 0.021, 0xbab8af, 32)
  level(site, x, z, () => {
    const stoneFrame = 0x766b52
    for (let i = 0; i < 4; i++) {
      const t = 0.183 - 0.063 * i,
        y = 2.385 - 0.034 * i,
        q = 0.172
      const portal = inset(g, f, 1.762 + 0.229 * i, 0.546 + i * 1.182, yaw + 0.148 + i * 0.087)
      for (const s of both) {
        portal.box(s * 0.942, (y + 0.087) / 2, 0, q, y + 0.009, q, stoneFrame, types.plaster)
        block(site, portal, s * 0.942, 0, q, q, y + 0.144)
      }
      portal.box(0, 0.149, 0, 2.059, q, q, stoneFrame, types.plaster)
      for (const s of both)
        g.rod(portal.p(-1.006, y + t, -0.041 * s), portal.p(1.006, y - t, -0.041 * s), 0.116, stoneFrame, 4)
    }
    figure(g, f, -1.218, -1.446, 1.972, 0, -1)
    figure(g, f, -0.184, -1.538, 1.069, 2, 1)
    figure(g, f, 0.773, -1.492, 1.899, 1, 1)
    for (const [a, b, h, c] of [
      [-0.441, 1.569, 1.663, 1],
      [0.582, 2.817, 1.795, 0],
      [1.16, 3.631, 1.118, 2],
      [0.203, 4.011, 1.596, 1],
      [-0.38, 4.497, 1.674, 0],
    ]) {
      figure(g, f, a + 1.851, b, h, c, a < 0 ? 1 : -1)
    }
    block(site, f, -0.175, -1.469, 2.817, 0.688, 2.136)
    box(-3.856, 0.644, -0.643, 2.224, 1.295, 0.327, 0xe0ccb1, types.brick)
    box(-3.851, 1.312, -0.646, 2.317, 0.112, 0.391, 0xeee0c4)
    f.sign(297, -3.861, 1.036, -0.894, 2.109, 0.404)
    block(site, f, -3.85, -0.645, 2.253, 0.394, 1.366)
    box(-2.512, 0.378, 0.179, 3.995, 0.826, 0.294, 0xcebb9a, types.masonry)
    box(-2.521, 0.832, 0.179, 4.115, 0.111, 0.359, 0xe9dec6)
  })
  const rand = random(91473068)
  // Low banks of daylilies and spirea between the plaza and sidewalk.
  for (let j = 0; j < 73; j++) {
    const u = -5.019 + j * 0.109,
      v = -5.011 + u * u * 0.105 + rand() * 1.164,
      y = 0.179 + rand() * 0.139 + 0.051 * sin(u * 2.812)
    g.ball(...p(u, y, v), 0.339, 0.198, 0.321, j % 2 ? 0x839641 : 0x647e30, 6, 3)
    for (let k = 0; k < 6; k++) {
      const [a, , b] = p(u + rand() * 0.418 - 0.204, 0, v + 0.44 * rand() - 0.227)
      const h = y + 0.159 + 0.067 * rand()
      const color = j < 17 ? 0xf5bd32 : rand() > 0.42 ? 0xecccab : 0xffe6dc
      for (const s of both) {
        g.quad(
          [a - 0.074, h - 0.046, b - 0.073 * s],
          [a + 0.056, h - 0.044, b - 0.061 * s],
          [a + 0.04, h + 0.053, b + 0.075 * s],
          [a - 0.054, h + 0.043, b + 0.066 * s],
          color,
        )
        g.tri([a - 0.073, h - 0.019, b], [a + 0.061, h - 0.021, b], [a, h - 0.067, b + 0.12 * s], 0x94a847)
      }
      g.ball(a, h + 0.029, b, 0.041, 0.032, 0.047, color, 4, 2)
    }
  }
  for (let j = 0; j < 14; j++) {
    const [a, , b] = p(-6.958 + j * 0.7, 0, 6.137 + rand())
    tree(g, a, b, 3.118 + rand() * 1.717, 790 + j, false, false)
  }
  for (let i = 0; i < 9; i++) {
    const [a, , b] = p(-8.16 + 1.913 * i, 0, 5.727 + rand() * 2.419)
    if (b > 1375 && a > -5747) continue
    tree(g, a, b, 7.688 + rand() * 3.63, 145 + i, false, false)
  }
  for (const [a, b, h] of [
    [-5756.51, 1369.21, 9.918],
    [-5757.13, 1408.46, 10.939],
    [-5763.19, 1436.32, 11.86],
    [-5765.63, 1476.93, 10.071],
    [-5766.33, 1501.39, 12.136],
    [-5750.13, 1516.07, 8.191],
  ])
    tree(g, a, b, h, Math.round(h * 97))
  // Plaques follow the mapped Positive Mental Attitude Walk.
  for (const [a, b] of [
    [-5752.74, 1376.13],
    [-5755.55, 1385.137],
    [-5754.91, 1395.27],
    [-5753.23, 1404.111],
    [-5757.88, 1418.329],
    [-5761.4, 1430.126],
    [-5764.47, 1444.479],
  ]) {
    const plaque = facade(g, a, b, turn - 0.113)
    plaque.box(0, 0.391, 0, 0.797, 0.842, 0.341, 0xc5b393, types.brick)
    plaque.box(0, 0.624, -0.181, 0.622, 0.384, 0.067, 0x4f5641)
    for (let i = 0; i < 5; i++) plaque.box(0, 0.536 + i * 0.041, -0.229, 0.508, 0.016, 0.012, 0xa39873)
  }
}
