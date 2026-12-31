// The south anchor occupies way 1502742675. Its three visible central
// bays project from the walls. In the Commons aerial (123113501) the
// south arched doorway is reached from the top, not the ground, of P2.
// The old store is closed so retain its architecture without shop signs.
import { type Batch, type V, types, sin, cos, tau } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import { pane, windowWall } from './mall-glass.ts'
import type { World } from './world.ts'
type Face = ReturnType<typeof facade>
const shell = 0xcfc1b1,
  edge = 0xddd2bf,
  mullion = 0x5f5449
const warmGrey = 0x9f9890,
  chalk = 0xe2ddd1,
  iron = 0x444343

function arch(
  g: Batch,
  f: Face,
  glazing: Batch | undefined,
  u: number,
  y: number,
  v: number,
  rx: number,
  ry: number,
  depth: number,
) {
  const { p } = f
  const arc = (j: number, r = 0, d = 0): V =>
    p(u + (rx + r) * cos((Math.PI * j) / 20), y + (ry + r) * sin((Math.PI * j) / 20), v + d)
  for (let j = 0; j < 20; j++) {
    // The radial glazing bars and concentric limestone courses step back
    // from the outer face of the arch into its shaded soffit.
    g.tri(p(u, y, v + depth), arc(j, 0, depth), arc(j + 1, 0, depth), 0x4c4640, types.mirror)
    g.quad(arc(j), arc(j + 1), arc(j + 1, 0, depth), arc(j, 0, depth), 0x887562)
    g.quad(arc(j), arc(j + 1), arc(j + 1, 0.469), arc(j, 0.469), j % 3 ? warmGrey : 0x958a7c)
    g.rod(arc(j, 0.532, -0.034), arc(j + 1, 0.532, -0.034), 0.112, edge, 5, 0.112, false)
    if (j % 4 === 2)
      g.rod(p(u, y, v + depth - 0.038), arc(j, 0, depth - 0.047), 0.053, mullion, 4, 0.053, false)
  }
  pane(
    glazing,
    [
      p(u - rx, y - 1.12, v + depth - 0.06),
      p(u + rx, y - 1.12, v + depth - 0.06),
      p(u + rx, y, v + depth - 0.06),
      p(u - rx, y, v + depth - 0.06),
    ],
    0x736d5c,
  )
}

function portal(g: Batch, glazing: Batch | undefined, f: Face, y: number, step: number) {
  const { box } = f
  const spring = y + 2.937
  const rx = 3.068
  // Central dark bronze doorway flanked by two narrow glazed sidelights.
  box(0, y + 1.523, -0.286, 6.364, 3.072, 0.581, 0x2d302e)
  arch(g, f, glazing, 0, spring, -1.043, rx, 3.219, 0.452)
  windowWall(g, glazing, f, 0, y + 0.071, spring, -0.651, 6.082, 6, mullion, 0x827467)
  for (const sign of [-1, 1]) {
    box(sign * 3.326, y + 1.496, -0.719, 0.499, 2.989, 0.766, warmGrey)
    box(sign * 3.326, spring, -0.731, 0.624, 0.238, 0.824, edge)
    box(sign * 3.326, y + 0.275, -0.682, 0.654, 0.564, 0.912, edge)
    box(sign * 3.719, y + 1.541, -0.631, 0.224, 3.118, 0.742, shell)
    for (const u of [0.455, 1.503]) {
      const a = u * sign
      box(a, y + 1.201, -0.741, 0.886, 2.367, 0.108, 0x4e4e49, types.mirror)
      box(a - sign * 0.353, y + 1.124, -0.828, 0.062, 0.724, 0.064, silver)
      box(a, y + 0.234, -0.813, 0.915, 0.232, 0.065, silver)
      box(a, y + 2.382, -0.771, 0.934, 0.169, 0.127, edge)
    }
    const u = 5.381 * sign
    box(u, y + 2.849, step - 0.168, 2.811, 5.817, 0.461, 0x4f4338, types.mirror)
    windowWall(g, glazing, f, u, y + 0.136, y + 5.712, step - 0.434, 2.636, 3, mullion, 0x766f64)
    for (const h of [1.037, 2.89, 4.684]) box(u, y + h, step - 0.503, 2.714, 0.088, 0.139, mullion)
    box(u, y + 5.818, step - 0.359, 3.183, 0.193, 0.471, edge)
  }
  box(0, y + 2.574, -0.822, 5.839, 0.166, 0.17, edge)
  box(0, y + 2.717, -0.976, 5.167, 0.119, 0.423, warmGrey)
  for (const side of [-1, 1]) {
    const u = 8.823 * side
    box(u, y + 2.958, step + 0.197, 3.961, 5.955, 0.658, shell, types.panel)
    box(u, y + 5.981, step + 0.097, 4.081, 0.236, 0.913, edge)
  }
}

function store(g: Batch, world: World, glazing?: Batch) {
  let first = g.positions.length
  const front = facade(g, 447.92, 179.324, -0.011),
    { box } = front
  const gf = glazing?.positions.length ?? 0
  const step = 2.283,
    base = 10.949
  box(0, 8.331, 0.032, 5.612, 16.722, 0.28, shell, types.panel)
  box(0, 15.942, 0.632, 6.661, 2.441, 1.328, shell, types.panel)
  box(0, 17.182, 0.687, 6.805, 0.172, 1.462, edge)
  portal(g, glazing, front, base, step)
  for (const s of [-1, 1]) {
    box(6.274 * s, 7.821, step + 0.09, 8.779, 15.642, 0.574, shell, types.panel)
    box(6.274 * s, 15.731, step - 0.108, 8.896, 0.241, 0.733, edge)
    // Broad, nearly blank stone panels flank the central recessed bay.
    const side = facade(g, 448.234, 183.651, -0.019)
    side.box(30.479 * s, 7.792, -0.036, 35.254, 15.574, 0.382, shell, types.concrete)
    side.box(30.476 * s, 15.633, -0.017, 35.358, 0.236, 0.568, edge)
    for (const h of [3.485, 6.521, 9.556, 12.653])
      side.box(30.466 * s, h, -0.237, 35.14, 0.031, 0.052, 0x968a7e)
    for (let i = 0; i < 9; i++)
      side.box(s * (12.935 + i * 4.371), 7.691, -0.244, 0.038, 15.342, 0.055, 0xa79889)
    box(9.929 * s, 6.071, step - 0.186, 1.203, 12.142, 0.331, 0xac9e8f)
  }
  // A shallow stair rises from P2 by about three quarters of a metre.
  for (let j = 0; j < 5; j++) {
    const y = base - 0.152 * j
    box(0, y - 0.133, -1.106 - j * 0.406, 4.631, 0.271, 0.427, 0xb2a99c)
  }
  for (const s of [-1, 1]) {
    const a = s * 2.391
    box(a, base - 0.039, -1.952, 0.292, 1.529, 2.587, 0x988b7c)
    box(a, base + 0.691, -1.952, 0.329, 0.127, 2.642, edge)
  }
  for (const t of [-1, 0, 1]) {
    const a = t * 2.196
    g.rod(front.p(a, base + 0.933, -0.967), front.p(a, base + 0.229, -2.87), 0.034, silver, 5)
    for (const j of [0, 1]) box(a, base + 0.44 - 0.717 * j, -0.967 - 1.907 * j, 0.058, 0.957, 0.064, silver)
  }
  // The broad roof is unusually bare, with one low strip and just a
  // handful of vents rather than a large field of rooftop equipment.
  g.box(448.247, 15.966, 211.391, 18.541, 0.781, 4.387, 0x9a9d9c, -0.015, types.panel)
  g.box(448.251, 16.409, 211.391, 18.749, 0.133, 4.632, 0xbebfbb, -0.015)
  for (const [x, z, w, d] of [
    [406.1, 187.3, 1.582, 2.712],
    [449.288, 190.25, 1.976, 2.013],
    [454.119, 190.262, 1.939, 1.937],
    [486.317, 226.518, 2.625, 2.787],
    [486.626, 234.141, 3.256, 3.177],
    [446.782, 239.046, 6.326, 4.812],
  ]) {
    g.box(x, 16.061, z, w, 0.961, d, 0x85888a, -0.015, types.panel)
    g.box(x, 16.583, z, w + 0.281, 0.113, d + 0.256, 0xcdcdcb, -0.015)
  }
  g.foundation(first, 510, 325)
  glazing?.foundation(gf, 510, 325)
  world.block(447.947, 178.475, 6.723, 2.851, 18.693)
  // The western side opens on upper ground. The eastern side is a full
  // storey lower. Anchor the two doorways to their own grade.
  for (const west of [true, false]) {
    first = g.positions.length
    const gf = glazing?.positions.length ?? 0
    const x = west ? 398.44 : 497.702,
      z = west ? 207.51 : 210.18
    const f = facade(g, x, z, west ? Math.PI / 2 + 0.026 : -Math.PI / 2 - 0.023)
    const h = west ? 11.541 : 16.426
    f.box(0, h * 0.5, 0.081, 20.831, h, 0.373, shell, types.concrete)
    f.box(0, h - 0.031, 0.06, 20.934, 0.269, 0.614, edge)
    portal(g, glazing, f, 0.108, 0)
    for (const s of [-1, 1]) {
      f.box(s * 10.53, h * 0.5, 0.137, 0.464, h, 0.719, 0xb8ad9c)
      f.box(s * 4.171, h * 0.5 + 3.169, -0.267, 0.116, h - 6.42, 0.131, 0xb7ab9f)
    }
    if (!west) {
      for (const y of [8.441, 11.107, 13.915]) f.box(0, y, -0.157, 20.691, 0.056, 0.076, 0x968679)
    }
    g.foundation(first, x, z)
    glazing?.foundation(gf, x, z)
    world.block(x + (west ? -0.351 : 0.351), z, 0.914, 7.359, h)
  }
}

// A perforated pier consists of six circular openings. Extend each circular
// return back to the exposed parking floor so headlights can be seen through it.
function pier(g: Batch, f: Face, u: number) {
  const { p, box } = f
  for (const x of [-1, 0, 1])
    for (const y of [0, 1]) {
      const a = u + x * 3.088,
        h = 5.614 + y * 3.461
      const edge = (j: number, outer = false, d = 0) => {
        const c = cos((j * tau) / 16),
          s = sin((j * tau) / 16),
          q = Math.max(Math.abs(c), Math.abs(s))
        return p(a + c * (outer ? 1.547 / q : 0.826), h + s * (outer ? 1.731 / q : 0.826), -0.791 + d)
      }
      for (let j = 0; j < 16; j++) {
        g.quad(edge(j), edge(j + 1), edge(j + 1, true), edge(j, true), chalk)
        g.quad(edge(j), edge(j + 1), edge(j + 1, false, 0.416), edge(j, false, 0.416), 0xa09c92)
      }
    }
  box(u, 11.102, -0.587, 9.253, 0.622, 0.412, chalk)
  box(u, 3.623, -0.586, 9.27, 0.562, 0.414, chalk)
  // Three round medallions in the spandrel between two steel chords.
  for (const x of [-1, 0, 1]) {
    const a = u + 3.044 * x,
      h = 13.113 - 0.62 * x * x
    for (let j = 0; j < 16; j++) {
      const disk = (i: number) => p(a + 0.634 * cos((tau * i) / 16), h + 0.631 * sin((tau * i) / 16), -0.817)
      g.tri(p(a, h, -0.817), disk(j), disk(j + 1), 0xaba9a1)
    }
  }
}

function truss(g: Batch, f: Face, u: number, w: number, end: boolean) {
  const { p, box } = f
  const curve = (j: number, h: number, d: number) => {
    const t = j / 6 - 1
    return p(u + (w * t) / 2, h + 1.136 * (1 - t * t), d)
  }
  for (let j = 0; j < 12; j++) {
    for (const h of [10.995, 13.39])
      g.rod(curve(j, h, -0.721), curve(j + 1, h, -0.721), 0.102, iron, 4, 0.102, false)
    for (const h of [10.689, 12.976])
      g.rod(curve(j, h, -0.716), curve(j + 1, h, -0.716), 0.065, iron, 4, 0.065, false)
    g.rod(curve(j, 13.357, -0.715), curve(j + 1, 12.987, -0.731), 0.031, iron, 4, 0.031, false)
    if (end) {
      g.quad(
        curve(j, 10.708, -0.721),
        curve(j + 1, 10.708, -0.721),
        curve(j + 1, 13.346, -0.721),
        curve(j, 13.346, -0.721),
        0xc6c1b5,
        types.fence,
      )
    }
  }
  for (const s of [-1, 1]) {
    const i = 6 + 6 * s
    g.rod(curve(i, 10.708, -0.711), curve(i, 13.446, -0.711), 0.117, iron, 5)
    if (!end) g.rod(curve(i, 10.669, -0.773), p(u, 4.066, -0.886), 0.138, 0x733931, 5)
  }
  if (!end) {
    box(u, 4.073, -0.789, 0.623, 0.392, 0.42, iron)
    box(u, 7.602, -0.611, w, 0.156, 0.352, 0x915445)
  }
}

function p2(g: Batch, world: World) {
  const first = g.positions.length
  const f = facade(g, 453.48, 116.699, -0.022468),
    { p, box } = f
  // 6 central steel bays, with a shorter stone screen at either end.
  const bay = 8.631
  for (let i = 0; i < 6; i++) truss(g, f, (i - 2.5) * bay, bay, false)
  for (let j = -3; j <= 3; j++) box(j * bay, 12.009, -0.476, 0.133, 6.549, 0.172, iron)
  for (const s of [-1, 1]) {
    const a = (3 * bay + 4.629) * s
    pier(g, f, a)
    truss(g, f, a, 9.274, true)
    box(a, 3.168, -0.423, 9.328, 0.451, 0.911, chalk)
    for (const t of [-1, 1]) box(a + t * 4.429, 1.546, -0.436, 0.471, 3.142, 0.764, chalk)
    const u = 43.547 * s
    box(u, 9.093, -0.491, 16.893, 11.573, 0.618, chalk, types.concrete)
    box(u, 14.959, -0.369, 17.107, 0.201, 0.921, 0xdcd6c9)
    box(u, 3.538, -0.484, 17.147, 0.747, 0.779, chalk)
    for (const t of [-1, 1]) box(u + t * 8.138, 1.587, -0.417, 0.739, 3.351, 0.772, chalk)
    for (let j = -6; j <= 6; j++) box(u + j * 1.149, 1.483, -0.366, 0.054, 2.996, 0.102, 0x666361)
    // The two stair towers have a continuous vertical strip of stairwell
    // glazing between the end walls and the last solid panel.
    box(52.536 * s, 7.282, -0.162, 1.295, 14.633, 0.811, 0x4d5553, types.curtain)
    for (let j = 1; j <= 4; j++) box(52.534 * s, j * 3.167, -0.654, 1.414, 0.239, 0.364, chalk)
    box(53.49 * s, 7.637, 0.792, 0.516, 15.398, 3.295, chalk)
    box(52.559 * s, 15.166, 0.791, 2.378, 0.376, 3.439, chalk)
    box(53.463 * s, 13.016, 2.921, 0.494, 4.743, 1.634, chalk)
  }
  for (let i = -3; i <= 3; i++) {
    const u = i * bay
    box(u, 1.878, -0.341, 0.761, 3.756, 0.741, 0xe1d8cd)
    box(u, 3.538, -0.497, 0.873, 0.609, 0.931, 0xc4bcae)
  }
  // Lit wayfinding at pedestrian scale. A metal grille stands in front of
  // the recessed soffit. Maintain the mapped sidewalk along City Centre.
  for (let j = -2; j <= 2; j++) box(j * bay, 3.516, -0.478, 8.631, 0.643, 0.423, 0xb2a998)
  for (let j = -3; j <= 2; j++) {
    const u = (j + 0.5) * bay
    box(u, 1.524, 0.016, 8.018, 3.054, 0.082, 0x84847a, types.fence)
    box(u, 3.183, -0.389, 1.403, 0.07, 0.289, 0xffefc9, types.glow)
  }
  // Stair cores and rooftop standards in the 2022 view from the south.
  for (const [x, z, w, d] of [
    [403.731, 119.672, 5.01, 4.931],
    [502.721, 122.363, 3.507, 5.984],
    [501.647, 173.622, 5.399, 6.586],
  ]) {
    g.box(x, 12.437, z, w, 3.707, d, 0xc8bfb1, -0.022, types.panel)
    g.box(x, 14.363, z, w + 0.313, 0.179, d + 0.299, 0xe3ddd3, -0.022)
    g.box(x - w * 0.49, 11.911, z, 0.31, 2.534, 1.912, 0x5e5c5c)
    world.block(x, z, w, d, 14.731)
  }
  for (const x of [419.391, 454.783, 489.791]) {
    for (const z of [122.704, 146.193, 168.889]) {
      g.cylinder(x, 10.639, z, 0.091, 5.316, silver, 6, 0.063)
      g.box(x, 15.901, z, 1.492, 0.118, 0.119, 0x898785)
      for (const s of [-1, 1]) g.box(x + s * 0.692, 15.929, z, 0.562, 0.157, 0.418, 0x898784)
    }
  }
  const wall = [p(-53.651, 0, -0.946), p(53.631, 0, -0.946), p(53.631, 0, 0.68), p(-53.651, 0, 0.68)]
  world.obstacle({ p: wall.map(([x, , z]) => [x, z]), height: 15.471 })
  g.foundation(first, 448, 149)
}

export function southAnchor(g: Batch, world: World, glazing?: Batch) {
  store(g, world, glazing)
  p2(g, world)
}
