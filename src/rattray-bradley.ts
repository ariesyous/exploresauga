import { rattrayGrove } from './rattray-canopy.ts'
// 1620 Orr Road. OSM plans 270428227–232, checked against the NRCan 1 m
// surface profiles, the City of Mississauga's Bradley Museum photographs
// (2009 and 2020) and the rear, front and log wall pictures in the tour.
import { facade } from './architecture.ts'
import { type Batch, type V, cos, sin, tint, types } from './geometry.ts'
import { tree } from './props.ts'
import { random } from './spatial.ts'
import type { Point, World } from './world.ts'

export const bradleyBuildings = new Set([270428227, 270428228, 270428229, 270428230, 270428232])
const cream = 0xf5edda,
  mortar = 0xc8bdaf,
  shutter = 0x374439,
  tar = 0x55514a,
  bark = 0x654e3d,
  honey = 0xeaad4f
const sides = [-1, 1]
type Face = ReturnType<typeof facade>

function sub(g: Batch, f: Face, yaw: number, u: number, v: number, angle = 0) {
  const [x, , z] = f.p(u, 0, v)
  return facade(g, x, z, yaw + angle)
}
function sash(f: Face, u: number, h: number, w: number, d: number, rows = 4, blind = false) {
  const { box } = f
  box(u, h, 0, w + 0.119, d + 0.126, 0.105, cream)
  box(u, h, -0.059, w, d, 0.035, 0x273942, types.mirror)
  for (const s of sides) {
    box(u + (s * w) / 6, h, -0.086, 0.024, d, 0.027, cream)
    if (blind) {
      const x = u + s * (w * 0.746 + 0.102)
      box(x, h, -0.054, w * 0.48, d + 0.078, 0.056, shutter)
      box(x, h, -0.095, w * 0.401, d - 0.121, 0.022, 0x252f2b, types.panel)
      box(x, h, -0.12, w * 0.42, 0.054, 0.028, shutter)
    }
  }
  for (let i = 1; i < rows; i++)
    box(u, h + d * (i / rows - 0.5), -0.084, w, i * 2 === rows ? 0.06 : 0.023, 0.035, cream)
  box(u, h - d / 2 - 0.041, -0.041, w + 0.211, 0.082, 0.178, cream)
}

// Courses of lapped weatherboard with separate reveals below the eaves.
// For gables, narrow each successive board as it approaches the peak.
function cladding(
  g: Batch,
  f: Face,
  left: number,
  right: number,
  bottom: number,
  top: number,
  color: number,
  ridge?: number,
) {
  const n = Math.ceil((top - bottom) / 0.138)
  const x = (edge: number, t: number) => (ridge === undefined ? edge : edge + t * (ridge - edge))
  const v = (edge: number, t: number, z: number) => f.p(x(edge, t), bottom + (top - bottom) * t, z)
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n
    g.quad(
      v(left, a, -0.019),
      v(right, a, -0.019),
      v(right, b, 0),
      v(left, b, 0),
      tint(color, 0.966 + 0.011 * ((i * 7) % 6)),
      types.concrete,
      right - left,
      0.137,
    )
    g.quad(v(left, a, -0.019), v(right, a, -0.019), v(right, a, 0.002), v(left, a, 0.002), tint(color, 0.66))
  }
}

// One plane of staggered cedar shakes. Narrow its ends at a hip.
function roof(
  g: Batch,
  f: Face,
  left: number,
  right: number,
  edge: number,
  eave: number,
  ridge: number,
  top: number,
  ink = tar,
  hip = 0,
) {
  const length = Math.hypot(edge - ridge, top - eave),
    n = Math.ceil(length / 0.166)
  const p = (s: number, t: number, h: number) =>
    f.p(s === -1 ? left + t * hip : right - t * hip, eave + (top - eave) * t + h, edge + (ridge - edge) * t)
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n
    g.quad(
      p(-1, a, 0.019),
      p(1, a, 0.019),
      p(1, b, 0),
      p(-1, b, 0),
      tint(ink, 0.966 + ((i * 3) % 5) * 0.019),
      types.roofing,
      right - left,
      length / n,
    )
    g.quad(p(-1, a, 0), p(1, a, 0), p(1, a, 0.019), p(-1, a, 0.019), 0x3d3630)
  }
  g.quad(p(-1, 0, -0.153), p(1, 0, -0.153), p(1, 1, -0.09), p(-1, 1, -0.09), tint(ink, 0.81))
  f.box((left + right) / 2, eave - 0.067, edge, right - left, 0.176, 0.11, cream)
  for (const s of sides) g.quad(p(s, 0, -0.153), p(s, 1, -0.09), p(s, 1, 0.02), p(s, 0, 0.02), cream)
}
function chimney(g: Batch, f: Face, u: number, v: number, h: number, w: number, arched = false) {
  f.box(u, h - 1.48, v, w, 2.96, w * 0.847, 0xaa5c41, types.brick)
  f.box(u, h, v, w + 0.085, 0.134, w * 0.847 + 0.082, 0x92533c, types.brick)
  if (arched) {
    for (let i = 0; i < 10; i++) {
      const p = (k: number) =>
        f.p(u + w * 0.4 * cos((k * Math.PI) / 10), h + 0.06 + w * 0.49 * sin((k * Math.PI) / 10), v)
      g.rod(p(i), p(i + 1), 0.098, 0x914e35, 5)
    }
  } else f.box(u, h + 0.092, v, 0.88 * w, 0.11, w * 0.686, 0x413a38)
}

function stoop(f: Face, u: number, y: number, width: number, steps: number, paint: number) {
  const { box } = f
  box(u, y - 0.087, -0.473, width, 0.174, 0.946, paint)
  for (let n = 0; n < steps; n++) {
    const h = y * (1 - (n + 1) / (steps + 1))
    box(u, h / 2, -1.09 - 0.287 * n, width, h, 0.292, tint(paint, 0.84 + n * 0.032))
  }
  for (const s of sides) {
    const x = u + (width / 2 - 0.046) * s
    for (const v of [-0.056, -0.946, -0.946 - 0.286 * steps]) {
      const h = v < -1 ? 1.13 : y + 1
      box(x, h / 2, v, 0.098, h, 0.098, paint)
      box(x, h + 0.032, v, 0.135, 0.061, 0.135, cream)
    }
    box(x, y + 0.96, -0.49, 0.115, 0.094, 0.94, paint)
    for (let j = 1; j < 7; j++) box(x, y + 0.47, -0.115 - j * 0.11, 0.036, 0.947, 0.035, paint)
  }
}

function leaf(g: Batch, x: number, z: number, h: number, seed: number, shade: number, w = h * 0.8) {
  const rand = random(seed)
  for (let i = 0; i < 4; i++) {
    const a = i * 1.204 + rand(),
      sx = w * (0.77 + rand() * 0.41) * cos(a),
      sz = w * (0.77 + rand() * 0.41) * sin(a)
    const y = h * (0.775 + rand() * 0.34)
    g.quad(
      [x - sx, 0, z - sz],
      [x + sx, 0, z + sz],
      [x + sx, y, z + sz],
      [x - sx, y, z - sz],
      tint(shade, 0.85 + rand() * 0.26),
      types.foliage,
    )
  }
}

function house(g: Batch) {
  const x = -4738,
    z = -7452,
    a = 1.64,
    first = g.positions.length
  const f = facade(g, x, z, a),
    { p, box } = f
  const rear = sub(g, f, a, 0, -3.28),
    front = sub(g, f, a, 0, 4.52, Math.PI)
  // Saltbox profile. The west wall steps out at the kitchen and the two
  // chimneys emerge from different pitches of the shingle roof.
  box(0, 0.204, 0.62, 13.5, 0.408, 7.8, mortar, types.limestone)
  box(0, 2, 0.62, 13.47, 3.53, 7.78, honey)
  box(-4.12, 1.55, -3.9, 5.26, 3.1, 1.24, honey)
  cladding(g, front, -6.75, 6.75, 0.347, 3.83, honey)
  cladding(g, rear, -1.5, 6.75, 0.347, 3.83, honey)
  cladding(g, sub(g, f, a, 0, -4.52), -6.75, -1.49, 0.347, 3.1, honey)
  box(-1.5, 1.69, -4.52, 0.124, 2.92, 0.13, cream)
  box(-1.5, 1.72, -3.91, 0.05, 2.88, 1.23, honey)
  roof(g, f, -7.02, -1.26, -4.84, 3.013, 0.53, 6.291)
  roof(g, f, -1.265, 7.02, -3.637, 3.728, 0.53, 6.291)
  roof(g, f, -7.02, 7.02, 4.82, 3.728, 0.53, 6.291)
  box(0, 6.275, 0.53, 14.1, 0.118, 0.155, 0x746b59)
  chimney(g, f, 1.15, 0.53, 6.88, 0.79)
  chimney(g, f, -4.84, -3.345, 5.5, 0.572, true)
  for (const s of sides) {
    const wing = sub(g, f, a, 6.75 * s, 0, (-s * Math.PI) / 2)
    cladding(g, wing, s === -1 ? -4.52 : -3.28, 4.52, 0.346, s === -1 ? 3.1 : 3.83, honey)
    if (s === -1) {
      cladding(g, wing, -4.52, 3.326, 3.1, 3.83, honey)
      g.tri(wing.p(3.326, 3.1, 0), wing.p(4.52, 3.1, 0), wing.p(3.326, 3.83, 0), honey)
    }
    cladding(g, wing, s === -1 ? -4.52 : -3.28, s === -1 ? 3.326 : 4.52, 3.83, 6.28, honey, 0.53 * s)
    for (const t of sides) sash(wing, 0.53 * s + t * 0.954, 4.815, 0.648, 1.128, 4, true)
    sash(wing, 0.53 * s, 2.01, 0.941, 1.694, 6, true)
    box(s * 6.737, 2.09, 4.51, 0.127, 3.527, 0.118, cream)
    box(
      s * 6.737,
      s === -1 ? 1.69 : 2.09,
      s === -1 ? -4.51 : -3.27,
      0.127,
      s === -1 ? 2.92 : 3.527,
      0.118,
      cream,
    )
  }
  const entry = sub(g, f, a, -6.75, 0, Math.PI / 2)
  entry.box(2.04, 1.43, -0.075, 1.17, 2.25, 0.092, cream)
  entry.box(2.04, 1.47, -0.132, 0.973, 2.09, 0.056, 0x314034)
  for (const s of sides)
    for (let j = 0; j < 3; j++)
      entry.box(2.04 + s * 0.217, 0.854 + j * 0.635, -0.17, 0.35, 0.47, 0.033, 0x25392d)
  sash(entry, 3.36, 1.8, 0.669, 1.17, 4)
  stoop(entry, 2.04, 0.428, 1.32, 2, shutter)
  // Two sloping cellar doors below the north gable.
  g.quad(
    entry.p(-1.72, 0.665, -0.05),
    entry.p(0.448, 0.665, -0.05),
    entry.p(0.448, 0.216, -1.488),
    entry.p(-1.72, 0.216, -1.488),
    bark,
    types.panel,
    2.2,
    1.5,
  )
  for (const t of [-0.261, 3.265]) sash(rear, t, 2.04, 0.975, 1.498, 6, true)
  for (const t of [-5.16, -3.21, 3.22, 5.16]) sash(front, t, 2.012, 0.975, 1.623, 6, true)
  front.box(0, 1.417, -0.041, 1.321, 2.297, 0.11, cream)
  front.box(0, 1.445, -0.108, 1.094, 2.147, 0.072, shutter)
  stoop(front, 0, 0.397, 1.864, 2, shutter)
  for (const s of sides)
    g.rod(entry.p(2.04 + 0.614 * s, 1.39, -0.94), entry.p(2.04 + 0.614 * s, 1.046, -1.539), 0.054, shutter, 4)
  g.foundation(first, x, z)

  // Kitchen garden, low flowers and the screen of shrubs at the back.
  const rand = random(431)
  for (let i = 0; i < 54; i++) {
    const u = -6.4 + rand() * 13
    const [a, , b] = p(u, 0, (u < -1.5 ? -4.6 : -3.46) - rand() * 0.93)
    const d = u < -0.48 ? 0.435 + rand() * 0.83 : u < 2 ? 0.96 + rand() * 0.952 : 1.49 + rand() * 1.79
    leaf(g, a, b, d, i * 531 + 6, [0x54762c, 0x64842b, 0x415f1c][i % 3], Math.min(1.18, d * 0.69))
  }
  for (let i = 0; i < 28; i++) {
    const [a, , b] = p(7.2 + rand() * 0.28, 0, -3.65 + rand() * 7.88)
    leaf(g, a, b, 0.93 + rand() * 1.57, i * 522 + 4, 0x40612b)
  }
  for (let i = 0; i < 49; i++) {
    const j = -5.97 + rand() * 10.5,
      [a, , b] = p(j, 0, (j < -1.5 ? -5.35 : -4.98) - rand() * 0.65)
    const h = 0.52 + rand() * 0.56
    g.rod([a, 0, b], [a, h, b], 0.008, 0x6d8536, 3, 0.005, false)
    g.ball(a, h, b, 0.075, 0.067, 0.075, [0xe4ba28, 0xffe8be, 0xb75c86][i % 3], 4, 2)
  }
}

function cabin(g: Batch) {
  const x = -4687.44,
    z = -7492.48,
    a = 1.666,
    f = facade(g, x, z, a),
    first = g.positions.length
  const { box, p } = f
  // New accessible wing. Keep the older hewn-log front visible.
  box(6.28, 1.791, -0.93, 4.24, 3.582, 4.946, 0x857861, types.panel)
  box(3.21, 1.79, 4.59, 6.67, 3.58, 2.18, 0x867e70, types.panel)
  roof(g, f, 3.79, 8.64, -3.636, 3.419, -0.63, 4.41, 0x5d5950)
  roof(g, f, 3.79, 8.64, 1.896, 3.419, -0.63, 4.41, 0x5d5950)
  box(3.2, 3.6, 4.65, 6.828, 0.152, 2.27, 0x53493f)
  for (const u of [5, 7.29]) sash(sub(g, f, a, 0, -3.418), u, 1.82, 0.688, 1.129, 4)
  const rand = random(1234)
  box(0, 0.229, -0.29, 8, 0.458, 8.06, 0x857568, types.limestone)
  box(0, 2.151, -0.29, 7.93, 3.464, 7.985, 0xded4c6)
  for (let j = 0; j < 14; j++) {
    const h = 0.528 + j * 0.251
    const ink = tint(0x706152, 0.81 + 0.24 * rand())
    for (const s of sides) {
      const z = -0.29 + 4.024 * s
      const log = (u: number, y: number, v: number) => p(u, h + y, z + v * s)
      const u0 = -4.117 - rand() * 0.064,
        u1 = 4.117 + rand() * 0.064
      // Irregular log edges, pale chinking and exposed notched ends.
      g.quad(
        log(u0, -0.092, 0.042),
        log(u1, -0.101, 0.042),
        log(u1, 0.09, 0.026),
        log(u0, 0.09, 0.026),
        ink,
        types.concrete,
        8.3,
        0.193,
      )
      g.quad(
        log(u0, -0.092, 0.04),
        log(u1, -0.101, 0.04),
        log(u1, -0.092, -0.075),
        log(u0, -0.092, -0.075),
        0x46382c,
      )
      box(4.02 * s, h, -0.29, 0.148, 0.185, 8.289, ink, types.concrete)
      box(4.026 * s, h - 0.005, -4.419, 0.14, 0.177, 0.109, tint(ink, 0.72))
      if (s < 0) {
        const k = -3.9 + rand() * 6.09
        g.rod(log(k, -0.02, 0.052), log(k + 0.688 + rand(), -0.008, 0.052), 0.012, 0x897d6d, 3, 0.016, false)
      }
    }
  }
  for (const sign of sides) {
    const wing = sub(g, f, a, 4.019 * sign, -0.29, (-sign * Math.PI) / 2)
    cladding(g, wing, -4.04, 4.04, 3.9, 6.08, 0x655a4a, 0)
    for (const u of [-2.149, 2.149]) sash(wing, u, 1.818, 0.83, 1.27, 4)
    for (const u of [-1.1, 1.1]) sash(wing, u, 4.512, 0.611, 0.77, 3)
    roof(g, f, -4.478, 4.483, -0.29 + sign * 4.423, 3.956, -0.29, 6.11, 0x625d58)
  }
  // Fieldstone slab and chimney stack on the south gable.
  box(3.727, 3.152, -0.29, 0.722, 6.304, 0.876, 0x827a70, types.limestone)
  box(3.727, 6.341, -0.29, 0.813, 0.128, 0.955, 0x827a70)
  for (let j = 0; j < 23; j++)
    for (const side of [-1, 1]) {
      g.ball(
        4.059,
        0.211 + j * 0.269,
        -0.29 + side * (0.178 + 0.06 * rand()),
        0.132,
        0.186,
        0.24,
        tint(0x756d63, rand() * 0.49 + 0.68),
        5,
        3,
      )
    }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 26; i++) {
      const [a, , b] = p(-3.814 + 0.301 * i + 0.115 * j, 0, -4.328)
      g.ball(
        a,
        0.119 + j * 0.197,
        b,
        0.131 + rand() * 0.069,
        0.131,
        0.15,
        tint(0x998f7f, 0.679 + rand() * 0.475),
        6,
        3,
      )
    }
  const frame = sub(g, f, a, 0, -4.39)
  for (const side of sides) {
    sash(frame, 0.119 + 2.39 * side, 1.932, 0.768, 1.165, 4)
    const u = 0.11 + side * 1.229
    frame.box(u, 2.412, -0.139, 0.123, 0.228, 0.125, 0x302a24)
    frame.box(u, 2.412, -0.208, 0.097, 0.152, 0.021, 0xe5d3ad, types.glow)
    frame.box(u, 2.536, -0.137, 0.155, 0.047, 0.15, 0x27231f)
  }
  frame.box(0.11, 1.507, -0.012, 1.149, 2.183, 0.148, 0x52483c)
  for (let i = 0; i < 5; i++)
    frame.box(
      -0.271 + 0.19 * i,
      1.485,
      -0.105,
      0.184,
      2.013,
      0.078,
      tint(0x807060, 0.851 + rand() * 0.239),
      types.concrete,
    )
  frame.box(-0.266, 1.375, -0.177, 0.066, 0.307, 0.047, 0x342e29)
  frame.box(0.102, 0.298, -0.351, 2.05, 0.096, 0.669, 0x736557)
  frame.box(0.102, 0.122, -0.613, 2.1, 0.219, 0.884, 0x6b5f53)
  g.foundation(first, x, z)
  for (const s of sides)
    for (let i = 0; i < 12; i++) {
      const [a, , b] = p(s * (1.667 + rand() * 2.49), 0, -4.711 - rand() * 0.81)
      leaf(g, a, b, 0.324 + rand() * 0.62, 421 + i, 0x577534, 0.66)
    }
  // The irregular limestone path runs from the door down to the lane.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 6; j++) {
      const [sx, , sz] = p(-1.58 + j * 0.637 + rand() * 0.127, 0, -5.65 - 0.56 * i)
      g.ground(
        sx,
        sz,
        0.476 + rand() * 0.117,
        0.365 + rand() * 0.166,
        0.052 + i * 0.0016,
        tint(0xc8bca6, rand() * 0.32 + 0.73),
        types.concrete,
        a + rand() * 0.38 - 0.19,
      )
    }
}

function anchorage(g: Batch) {
  const x = -4743.5,
    z = -7493.625,
    a = -2.102,
    first = g.positions.length
  const f = facade(g, x, z, a),
    { box, p } = f
  const paint = 0xe3e2d4,
    steel = 0x323b35,
    slate = 0x585043
  box(0, 0.303, 0, 14.74, 0.606, 11.14, 0x8f8573, types.limestone)
  box(0, 2.456, 0, 14.731, 3.99, 11.15, paint)
  function dormer(wing: Face, u: number, v: number) {
    wing.box(u, 5.565, v + 1.26, 1.495, 1.762, 2.53, paint)
    wing.box(u, 6.504, v + 1.18, 1.84, 0.129, 2.943, slate)
    // Frame relative to the dormer face so the panes are on the outside.
    wing.box(u, 5.73, v - 0.054, 0.878, 1.167, 0.09, cream)
    wing.box(u, 5.73, v - 0.114, 0.759, 1.052, 0.055, 0x28383d, types.mirror)
    wing.box(u, 5.73, v - 0.165, 0.745, 0.056, 0.032, cream)
    for (const s of sides) {
      wing.box(u + s * 0.125, 5.73, v - 0.164, 0.026, 1.044, 0.031, cream)
      wing.box(u, 5.73 + s * 0.27, v - 0.164, 0.759, 0.019, 0.028, cream)
    }
  }
  for (const sign of sides) {
    const front = sub(g, f, a, 0, sign * 5.582, sign < 0 ? 0 : Math.PI)
    const end = sub(g, f, a, sign * 7.372, 0, (-Math.PI / 2) * sign)
    cladding(g, front, -7.368, 7.368, 0.568, 4.44, paint)
    cladding(g, end, -5.575, 5.575, 0.568, 4.44, paint)
    for (const u of [-5.58, -2.85, 2.85, 5.58]) sash(front, u, 2.651, 1.162, 2.121, 6, sign === -1)
    for (const t of sides) {
      if (sign === -1) sash(end, t * 2.847, 2.655, 1.087, 2.106, 6, true)
      box(t * 7.367, 2.406, sign * 5.568, 0.148, 3.91, 0.137, cream)
      dormer(sub(g, f, a, 0, 0, sign < 0 ? 0 : Math.PI), t * 2.637, -4.748)
    }
    const side = sub(g, f, a, 0, 0, (-sign * Math.PI) / 2)
    roof(g, f, -8.631, 8.631, sign * 6.856, 4.373, 0, 7.519, slate, 6.846)
    roof(g, side, -6.856, 6.856, -8.631, 4.373, -1.785, 7.519, slate, 6.846)
    dormer(side, 0, -6.389)
    chimney(g, f, sign * 4.787, 0, 7.527, 0.756)
    front.box(0, 1.993, -0.038, 1.994, 2.735, 0.142, cream)
    for (const p of sides) {
      front.box(p * 0.739, 2.236, -0.129, 0.293, 1.611, 0.074, 0x304449, types.mirror)
      for (let i = 0; i < 3; i++) front.box(p * 0.739, 1.843 + i * 0.408, -0.19, 0.299, 0.021, 0.021, cream)
    }
    front.box(0, 1.94, -0.128, 1.013, 2.283, 0.081, 0x983c2e)
    for (let j = 0; j < 3; j++)
      for (const s of sides) front.box(0.232 * s, 1.26 + 0.675 * j, -0.176, 0.391, 0.533, 0.023, 0x853226)
    stoop(front, 0, 0.781, 2.131, 4, 0xe2e6df)
    for (const s of sides) {
      const u = s * 1.019
      const v = front.p
      g.rod(v(u, 1.764, -0.917), v(u, 1.093, -2.097), 0.062, cream, 4)
      for (let j = 1; j < 8; j++)
        front.box(u, 1.181 - j * 0.088, -0.916 - j * 0.143, 0.042, 0.948, 0.048, cream)
    }
    front.box(0, 0.083, -2.691, 2.817, 0.166, 1.218, 0x9b948c)
  }
  g.foundation(first, x, z)
  const [tx, , tz] = p(7.21, 0, -8.817)
  tree(g, tx, tz, 5.91, 38018)
  const [lx, , lz] = p(11.38, 0, -6.6)
  g.cylinder(lx, 0, lz, 0.089, 3.534, steel, 7, 0.062)
  g.cylinder(lx, 0, lz, 0.187, 0.687, steel, 8, 0.122)
  g.cylinder(lx, 3.51, lz, 0.163, 0.49, 0xffebad, 6, 0.25, types.glow)
  g.cylinder(lx, 3.994, lz, 0.31, 0.189, steel, 6, 0.053)
  g.ball(lx, 4.201, lz, 0.059, 0.087, 0.059, steel, 5, 3)
  const [sx, , sz] = p(10.51, 0, -7.5),
    plaque = facade(g, sx, sz, -2.724)
  plaque.box(0, 0.681, 0, 0.092, 1.36, 0.085, steel)
  plaque.box(0, 1.554, 0, 1.322, 0.896, 0.098, cream)
  plaque.sign(452, 0, 1.554, -0.186, 1.219, 0.797)
  plaque.box(0, 2.007, 0, 0.495, 0.157, 0.075, bark)
  const door = facade(g, ...coords(p(1.748, 0, -5.648)), a)
  door.sign(454, 0, 1.473, -0.084, 0.993, 0.236)
  for (const side of sides)
    for (let j = 0; j < 15; j++) {
      const [u, , v] = p(side * (1.936 + j * 0.359), 0, -6.754 - 0.42 * sin(j))
      leaf(g, u, v, 0.754 + 0.225 * sin(j * 1.424), 780 + j, 0x4b6a2a, 0.637)
    }
}

function coords([x, , z]: V): Point {
  return [x, z]
}

function farm(g: Batch) {
  const rand = random(277402)
  const shed = facade(g, -4722.375, -7440, -1.492),
    barn = facade(g, -4709, -7428.125, 0.786)
  for (const f of [shed, barn]) {
    const first = g.positions.length
    const open = f === shed,
      w = open ? 4.73 : 5.662,
      d = open ? 1.937 : 4.824,
      h = open ? 3.026 : 4.425,
      top = open ? 4.47 : 7.579
    const { box, p } = f
    for (const sign of sides) {
      for (const t of sides) box(sign * w, h / 2, t * d, 0.197, h, 0.217, bark)
      g.tri(p(w * sign, h, -d), p(w * sign, h, d), p(w * sign, top, 0), 0x614b38)
      roof(g, f, -w - 0.387, w + 0.387, sign * (d + 0.391), h - 0.019, 0, top, 0x61584d)
      if (!open) {
        box(0, h / 2, d * sign, w * 2, h, 0.152, 0x674d37)
        for (let j = 0; j < 49; j++) {
          const u = w * ((2 * (j + 0.5)) / 49 - 1)
          g.quad(
            p(u - 0.111, 0.06, (d + 0.083) * sign),
            p(u + 0.111, 0.06, (d + 0.083) * sign),
            p(u + 0.111, h, (d + 0.083) * sign),
            p(u - 0.111, h, (d + 0.083) * sign),
            tint(0x77573f, 0.73 + 0.389 * rand()),
            types.concrete,
            0.226,
            h,
          )
        }
      } else {
        box(0, h / 2, d, w * 2, h, 0.143, 0x695548, types.panel)
        box(w * sign, h / 2, 0, 0.132, h, d * 2, 0x695548, types.panel)
      }
      if (!open)
        for (let j = 0; j < 44; j++) {
          const v = d * ((2 * (j + 0.5)) / 44 - 1)
          const y = h + (top - h) * (1 - Math.abs(v) / d)
          box(w * sign, y / 2, v, 0.121, y, 0.214, tint(0x71533e, 0.78 + rand() * 0.327), types.concrete)
        }
    }
    if (open) {
      for (const u of [-4.686, -1.564, 1.564, 4.686]) {
        box(u, h * 0.5, -d, 0.153, h, 0.171, 0x745645)
        for (const s of sides)
          if (Math.abs(u + s * 0.941) < w)
            g.rod(p(u, h - 0.889, -d), p(u + s * 0.94, h, -d), 0.071, 0x74604e, 4)
      }
      for (const u of [-3.098, 0, 3.098]) {
        const c = u > 0 ? 0xc9ae42 : 0x963b26
        box(u, 0.71, 0, 1.681, 0.665, 1.498, c)
        box(u, 0.84, -d, 3.064, 0.415, 0.067, c)
        box(u, 1.113, -d, 3.064, 0.061, 0.05, cream)
        for (const s of sides) {
          const x = u + s * 0.935
          g.rod(p(x - 0.099, 0.529, -0.519), p(x + 0.099, 0.529, -0.519), 0.5, 0x342d27, 10)
          g.rod(p(x - 0.108, 0.529, -0.519), p(x + 0.108, 0.529, -0.519), 0.28, c, 8)
        }
      }
    } else {
      box(0, 1.816, -d - 0.15, 3.281, 3.632, 0.145, 0x463327, types.panel)
      box(0, 3.785, -d - 0.201, 4.041, 0.178, 0.156, bark)
      for (const s of sides) {
        box(0.841 * s, 1.79, -d - 0.238, 1.569, 3.479, 0.051, 0x6e5038, types.panel)
        g.rod(p(0, 0.204, -d - 0.277), p(s * 1.592, 3.42, -d - 0.277), 0.077, 0x503725, 4)
      }
    }
    g.foundation(first, ...coords(p(0, 0, 0)))
  }
}

function gate(g: Batch, u: Point, v: Point, n: number) {
  const x = (v[0] - u[0]) / n,
    z = (v[1] - u[1]) / n
  for (let j = 0; j <= n; j++) {
    const a = u[0] + x * j,
      b = u[1] + z * j
    g.rod([a, 0, b], [a + 0.09 * sin(j * 1.07), 0.833, b + 0.08 * cos(j * 1.632)], 0.098, 0x75644f, 5)
    if (j === n) continue
    for (const h of [0.224, 0.543]) g.rod([a, h, b], [a + x, h + 0.039 * sin(j), b + z], 0.069, 0x6a5944, 5)
  }
}

export function bradley(g: Batch, world: World) {
  rattrayGrove(g, world, 'west')
  const overflow = world.city.surfaces.find((s) => s.id === 270605415)
  if (overflow) {
    // The west shoulder in the museum photographs is a grassy overflow
    // area. Keep the mapped service lane passable through the middle.
    g.polygon(overflow, 0.051, 0x93a462, types.lawn)
    g.path(
      [
        [-4745.5, -7455],
        [-4746.55, -7466],
        [-4747, -7474.5],
        [-4727, -7486.5],
      ],
      3.96,
      0.066,
      0xcac2aa,
      types.concrete,
    )
  }
  for (const b of world.city.buildings) {
    if (!bradleyBuildings.has(b.id)) continue
    if (b.id === 270428227) {
      world.obstacle({ ...b, minHeight: 2.72, height: 4.47 })
      const { p } = facade(g, -4722.375, -7440, -1.492)
      world.obstacle({
        p: [
          coords(p(-4.77, 0, -1.08)),
          coords(p(4.77, 0, -1.08)),
          coords(p(4.77, 0, 1.96)),
          coords(p(-4.77, 0, 1.96)),
        ],
        height: 2.74,
      })
    } else world.obstacle({ ...b, height: b.id === 270428228 ? 6.403 : b.id === 270428230 ? 6.89 : 7.61 })
  }
  house(g)
  cabin(g)
  anchorage(g)
  farm(g)
  gate(g, [-4744.42, -7479.66], [-4736.55, -7483.56], 4)
  gate(g, [-4722.33, -7488.38], [-4714.32, -7489.33], 3)
  gate(g, [-4729.79, -7437.94], [-4719.61, -7427.28], 5)
  gate(g, [-4703.69, -7435.13], [-4694.66, -7443.56], 4)
  gate(g, [-4729.35, -7461.19], [-4719.77, -7449.79], 6)
  g.path(
    [
      [-4733.1, -7445.7],
      [-4726.38, -7440.91],
      [-4715.54, -7434],
      [-4706.82, -7433.39],
      [-4693, -7444.71],
    ],
    1.88,
    0.034,
    0xc3b9a1,
    types.concrete,
  )
  g.path(
    [
      [-4728.7, -7485.37],
      [-4733.68, -7487.61],
      [-4737.03, -7489.89],
    ],
    2.19,
    0.032,
    0xbeb59f,
    types.concrete,
  )
  g.path(
    [
      [-4704.6, -7492.71],
      [-4692, -7492.39],
    ],
    2.1,
    0.021,
    0xb9b197,
    types.concrete,
  )
  // Measured tree groups behind the house, flanking the barn and beyond
  // the gravel path to the log cabin. Keep the arrival lane open.
  for (const [x, z, h] of [
    [-4755, -7437, 19],
    [-4747, -7434, 21],
    [-4739, -7433, 13],
    [-4734, -7440.5, 15],
    [-4728, -7446, 16],
    [-4731, -7436, 11],
    [-4728, -7451, 12],
    [-4720, -7449, 17],
    [-4717, -7454, 18],
    [-4698, -7422, 16],
    [-4698, -7432, 10],
    [-4697, -7444, 12],
    [-4760, -7443, 16],
    [-4768, -7448, 15],
    [-4763, -7483, 17],
    [-4747, -7510, 19],
    [-4753, -7501, 12],
    [-4729, -7508, 14],
    [-4718, -7502, 17],
    [-4698, -7498, 9],
    [-4691, -7508, 17],
    [-4685, -7473, 14],
    [-4682, -7474, 15],
    [-4668, -7491, 17],
    [-4677, -7504, 13],
    [-4674, -7496, 19],
    [-4679, -7484, 13],
    [-4701, -7477, 13],
    [-4678, -7509, 10],
    [-4670, -7514, 16],
    [-4671, -7480, 12],
    [-4674, -7487, 11],
    [-4698, -7508, 14],
    [-4744, -7429, 18],
    [-4735, -7429, 13],
    [-4744, -7510, 15],
    [-4755, -7497, 13],
  ])
    if (!world.onRoad(x, z, 1.14)) tree(g, x, z, h, Math.abs(Math.round(37 * x + 11 * z)), false, false)
}
