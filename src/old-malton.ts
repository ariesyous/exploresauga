// Scarboro Street, Old Malton. OSM plans, 1 m NRCan roof profiles and
// Heritage Mississauga's Old Malton tour, stops 8 and 9. The two Tomlinson
// houses have very different bays, porches and bargeboards.
import { facade } from './architecture.ts'
import { type Batch, type V, cos, sin, tau, tint, types } from './geometry.ts'
import { parked } from './parked.ts'
import { tree } from './props.ts'
import { type Building, type Point, type World, random } from './world.ts'

const red = 0xb35a3e,
  pale = 0xf4eede,
  stone = 0xdcb787,
  slate = 0x393a43,
  grey = 0x98958b,
  glass = 0x668492,
  dark = 0x293437
const sides = [-1, 1],
  quarter = Math.PI / 2
type Face = ReturnType<typeof facade>
const xz = ([x, , z]: V): Point => [x, z]

const heights = new Map([
  [740595218, 9.15],
  [740595219, 8.45],
  [1411765371, 8.64],
  [1411765370, 8.49],
  [1411765369, 6.77],
  [1411765368, 8.32],
  [76025333, 8.1],
  [311209215, 10.92],
  [76025344, 7.55],
  [76025393, 8.1],
  [76025371, 8.15],
])
export const oldMaltonBuildings = new Set(heights.keys())

function wall(g: Batch, a: Point, b: Point) {
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  return {
    ...facade(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, yaw),
    yaw,
    w: Math.hypot(b[0] - a[0], b[1] - a[1]),
  }
}

function segment(g: Batch, f: Face, u: number, y: number, v: number, w: number, h: number, c: number, k = 0) {
  const q = (a: number, b: number) => f.p(u + (a * w) / 2, y + (b * h) / 2, v)
  g.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), c, k, w, h)
}

// Gabled roofs use one continuous triangle of brickwork over the eaves.
function gable(
  g: Batch,
  f: Face,
  w: number,
  d: number,
  eave: number,
  ridge: number,
  brick: number,
  trim = pale,
  over = 0.43,
  shingle = slate,
) {
  const { p } = f,
    r = w / 2,
    l = r + over,
    low = eave - ((ridge - eave) * over) / r
  for (const v of [0, d]) {
    const a = g.uv.length
    g.tri(p(-r, eave, v), p(r, eave, v), p(0, ridge, v), brick, types.brick)
    g.uv[a + 2] = w
    g.uv[a + 4] = r
    g.uv[a + 5] = ridge - eave
    const edge = v === 0 ? -over : d + over
    for (const sign of sides) {
      g.rod(p(sign * l, low, edge), p(0, ridge, edge), 0.112, trim, 4)
      g.quad(p(0, ridge, edge), p(sign * l, low, edge), p(sign * l, low, v), p(0, ridge, v), trim)
    }
  }
  for (const sign of sides) {
    g.quad(
      p(sign * l, low + 0.034, -over),
      p(0, ridge + 0.034, -over),
      p(0, ridge + 0.034, d + over),
      p(sign * l, low + 0.034, d + over),
      shingle,
      types.roofing,
    )
    g.quad(
      p(sign * l, low, -over),
      p(sign * r, eave - 0.08, -over),
      p(sign * r, eave - 0.08, d + over),
      p(sign * l, low, d + over),
      trim,
    )
    f.box(sign * l, low - 0.037, d / 2, 0.105, 0.148, d + over * 2, trim)
    f.box(sign * r, eave - 0.15, d / 2, 0.08, 0.16, d, trim)
  }
  f.box(0, ridge + 0.043, d / 2, 0.15, 0.086, d + 2 * over, shingle)
}

function sash(g: Batch, f: Face, u: number, y: number, w: number, h: number, v = 0, c = pale) {
  const { box } = f
  segment(g, f, u, y + h / 2, v - 0.018, w + 0.135, h + 0.122, 0x453833)
  segment(g, f, u, y + h / 2, v - 0.03, w, h, glass, types.smoked)
  for (const s of sides) box(u + (s * w) / 2, y + h / 2, v - 0.054, 0.073, h + 0.112, 0.077, c)
  for (const l of [0, 0.455, 1]) box(u, y + l * h, v - 0.067, w + 0.082, 0.068, 0.082, c)
  box(u, y - 0.038, v - 0.114, w + 0.234, 0.109, 0.196, c)
}

function lintel(g: Batch, f: Face, u: number, y: number, w: number, h: number, v = 0, c = pale) {
  const { p } = f
  sash(g, f, u, y, w, h - 0.048, v, c)
  const q = (t: number, r: number) =>
    p(
      u + (w * 0.5 + 0.095 + 0.184 * r) * t,
      y + h + 0.044 - 0.137 * t * t + r * (0.257 + 0.043 * t * t),
      v - 0.058,
    )
  // Individual buff-brick voussoirs, fan laid to follow the segmental arch.
  for (let i = 0; i < 15; i++) {
    const a = i / 7.5 - 1,
      b = a + 0.129
    g.quad(q(a, 0), q(b, 0), q(b, 1), q(a, 1), tint(stone, 0.94 + 0.033 * ((i * 17) % 5)))
  }
  for (const s of sides)
    f.box(u + s * (w / 2 + 0.121), y + h - 0.238, v - 0.041, 0.225, 0.19, 0.052, stone, types.brick)
}

function bay(g: Batch, world: World, f: Face, u: number, painted: boolean) {
  const { p } = f,
    w = painted ? 2.25 : 2.12,
    a = painted ? 1.06 : 0.883,
    depth = painted ? 1.06 : 1.26
  const ring = (scale: number, y: number) => [
    p(u - w * scale, y, 0),
    p(u - a * scale, y, -depth * scale),
    p(u + a * scale, y, -depth * scale),
    p(u + w * scale, y, 0),
  ]
  const top = painted ? 3.95 : 4.22,
    base = painted ? 3.33 : 3.56
  const shape = { p: ring(1, 0).map(xz) }
  world.obstacle({ ...shape, height: top })
  g.polygon(shape, base, red, types.brick, -0.1)
  if (painted) g.polygon(shape, base, 0xedd9b8, types.plaster, 0.756)
  const cap = ring(1.094, base + 0.052),
    ridge = ring(0.797, top)
  for (let i = 0; i < 3; i++) {
    const edge = wall(g, shape.p[i], shape.p[i + 1])
    if (!painted) lintel(g, edge, 0, 0.956, i === 1 ? 0.88 : 0.63, 2.26)
    else {
      sash(g, edge, 0, 0.896, i === 1 ? 1.25 : 0.61, 2.1, 0, 0xf8e8c8)
      for (const s of sides) edge.box(s * (edge.w / 2 - 0.09), 2.047, -0.058, 0.134, 2.51, 0.113, 0xefd8b1)
      edge.box(0, 1.97, -0.05, 0.024, 2.06, 0.036, pale)
    }
    edge.box(0, base - 0.136, -0.071, edge.w + 0.197, 0.073, 0.176, painted ? stone : pale)
    edge.box(0, base - 0.063, -0.106, edge.w + 0.228, 0.11, 0.25, pale)
    g.quad(cap[i], cap[i + 1], ridge[i + 1], ridge[i], slate, types.roofing)
    g.rod(cap[i], cap[i + 1], 0.063, grey, 5)
    g.rod(ridge[i], ridge[i + 1], 0.048, slate, 4)
  }
  g.quad(...(ridge as [V, V, V, V]), slate, types.roofing)
}

function bargeboard(g: Batch, f: Face) {
  const { p, box } = f
  const crown = (u: number) => 9.13 - 0.667 * Math.abs(u)
  const arch = (u: number) => 6.29 + 1.77 * Math.sqrt(Math.max(0, 1 - (u / 2.938) ** 2))
  for (const s of sides) {
    // Carved arch spanning the two sash windows, and the open trefoil cutouts.
    for (let i = 0; i < 18; i++) {
      const a = 2.938 * sin((quarter * i) / 18),
        b = 2.938 * sin((quarter * (i + 1)) / 18)
      g.quad(
        p(s * a, arch(a), -0.468),
        p(s * b, arch(b), -0.468),
        p(s * b, arch(b) + 0.107, -0.468),
        p(s * a, arch(a) + 0.107, -0.468),
        pale,
      )
      g.quad(
        p(s * a, arch(a) + 0.126, -0.45),
        p(s * b, arch(b) + 0.126, -0.45),
        p(s * b, crown(b), -0.45),
        p(s * a, crown(a), -0.45),
        0xf1e8d9,
      )
      if (i % 2 === 0) g.ball(...p(s * a, arch(a) + 0.058, -0.476), 0.026, 0.026, 0.026, 0x676967, 5, 3)
    }
    g.tri(p(s * 2.923, 6.316, -0.457), p(s * 4.113, 6.316, -0.457), p(s * 2.923, 7.177, -0.457), pale)
    for (const x of [0.16, 2.929, 3.665]) {
      const y = x < 1 ? 8.112 : 6.312
      box(s * x, y - 0.184, -0.288, 0.082, 0.431, 0.205, pale)
      g.rod(p(s * x, y - 0.214, -0.326), p(s * x, y - 0.002, -0.326), 0.058, pale, 6, 0.095)
      g.rod(p(s * x, y - 0.247, -0.336), p(s * x, y - 0.437, -0.336), 0.058, pale, 6, 0.015)
    }
    for (const u of [0.68, 3.198])
      for (const j of [-1, 0, 1]) {
        const v = u > 2 ? 6.432 : 8.206,
          a = 0.44 + j * 0.66,
          sc = u > 2 ? 0.244 : 0.355
        const leaf = (h: number, q: number) =>
          p(s * (u + h * sc * sin(a) + q * cos(a)), v + h * sc * cos(a) - q * sin(a), -0.482)
        g.quad(leaf(0, 0), leaf(0.6, 0.046), leaf(1, 0), leaf(0.6, -0.046), 0x7c7664)
      }
    for (let i = 0; i < 11; i++) {
      const u = 2.952 + 0.085 * i
      g.tri(
        p(s * u, 6.336, -0.459),
        p(s * (u + 0.075), 6.336, -0.459),
        p(s * (u + 0.034), 6.24, -0.459),
        pale,
      )
    }
  }
  box(0, 8.58, -0.493, 0.087, 0.87, 0.056, pale)
  box(0, 8.135, -0.491, 2.56, 0.077, 0.079, pale)
}

function tomlinson(g: Batch, world: World, johnston: boolean) {
  const [x, z, yaw] = johnston ? [9626.97, 8899.84, Math.PI + 0.04758] : [9606.25, 8898.5, Math.PI + 0.026]
  const first = g.positions.length,
    f = facade(g, x, z, yaw),
    { p, box } = f
  const w = johnston ? 7.96 : 8.5,
    d = johnston ? 15.57 : 14.5,
    eave = johnston ? 6.505 : 6.07,
    ridge = johnston ? 9.15 : 8.45
  box(0, (eave - 0.12) / 2, d / 2, w, eave + 0.12, d, red, types.brick)
  box(0, 0.183, d / 2, w + 0.02, 0.379, d + 0.02, 0x9d8975, types.plaster)
  gable(g, f, w, d, eave, ridge, red, johnston ? pale : stone, johnston ? 0.466 : 0.35)
  for (const s of sides) {
    for (let i = 0; i < 35; i++) {
      const y = 0.457 + i * 0.168
      if (y > eave - 0.07) break
      const a = i % 4 < 2 ? 0.289 : 0.545
      segment(g, f, s * (w / 2 - a / 2), y, -0.019, a, 0.166, tint(stone, 0.97 + 0.02 * (i % 4)), types.brick)
      g.quad(
        p(s * (w / 2 + 0.018), y - 0.083, 0),
        p(s * (w / 2 + 0.018), y - 0.083, a),
        p(s * (w / 2 + 0.018), y + 0.083, a),
        p(s * (w / 2 + 0.018), y + 0.083, 0),
        stone,
        types.brick,
        a,
        0.166,
      )
    }
    const side = wall(g, xz(p((s * w) / 2, 0, s > 0 ? 0 : d)), xz(p((s * w) / 2, 0, s > 0 ? d : 0)))
    for (const u of [-4.415, 0, 4.415]) {
      if (johnston && s < 0 && u >= 0) continue
      sash(g, side, u, 0.994, 0.87, 1.764)
      if (!johnston || s !== 1 || u !== 0) sash(g, side, u, 4.025, 0.828, 1.686)
    }
    lintel(
      g,
      f,
      s * (johnston ? 0.689 : 1.182),
      johnston ? 4.69 : 4.02,
      johnston ? 0.701 : 0.944,
      johnston ? 2.196 : 1.903,
      0,
      johnston ? pale : 0xead9be,
    )
    const back = facade(g, ...xz(p(0, 0, d)), yaw + Math.PI)
    for (const y of [1.071, 4.104]) sash(g, back, 2.1 * s, y, 0.807, 1.67)
  }
  box(-1.253, 8.724, 7.45, 0.585, 1.533, 0.702, red, types.brick)
  box(-1.253, 9.469, 7.45, 0.706, 0.198, 0.829, 0x905142, types.brick)
  bay(g, world, f, johnston ? 0.878 : -1.269, !johnston)
  if (johnston) {
    bargeboard(g, f)
    // Enclosed side vestibule. The roof crosses a second gable on the long wall.
    box(-4.895, 1.727, 3.363, 2.087, 3.645, 7.511, 0xeee9dc, types.plaster)
    for (let i = 0; i < 17; i++) box(-4.915, 0.544 + i * 0.178, -0.403, 2.042, 0.026, 0.022, 0xd0c7b7)
    box(-4.952, 1.503, -0.442, 1.113, 2.51, 0.076, pale)
    box(-4.952, 1.628, -0.485, 0.292, 1.29, 0.044, glass, types.smoked)
    for (const s of sides) box(-4.952 + s * 0.573, 1.56, -0.498, 0.081, 2.664, 0.16, pale)
    for (let i = 0; i < 3; i++)
      box(-4.952, 0.271 - i * 0.087, -0.677 - 0.334 * i, 1.327, 0.273, 0.37, 0xa89e91)
    g.quad(
      p(-6.172, 3.641, -0.806),
      p(-3.981, 3.641, -0.806),
      p(-3.981, 4.772, 6.371),
      p(-6.172, 4.772, 6.371),
      slate,
      types.roofing,
    )
    box(-5.045, 3.542, -0.775, 2.25, 0.176, 0.088, pale)
    g.tri(p(-5.96, 3.524, -0.544), p(-5.96, 4.768, 6.421), p(-5.96, 3.524, 6.421), 0xd6c9ad)
    const right = facade(g, ...xz(p(w / 2, 0, 8.966)), yaw - quarter)
    gable(g, right, 5.716, 4.01, 6.451, 8.703, red, pale, 0.302)
    lintel(g, right, 0, 4.875, 0.892, 2.093)
    for (const v of [0, d - 0.11]) box(3.999, 3.136, v, 0.078, 6.34, 0.083, 0xccc7b6)
    box(-3.528, 1.502, -0.148, 0.511, 0.292, 0.253, 0x45392e)
    box(-3.528, 1.668, -0.181, 0.578, 0.042, 0.334, 0x2b2421)
    box(-3.497, 2.652, -0.092, 0.144, 0.212, 0.154, dark)
    g.ball(...p(-3.497, 2.486, -0.164), 0.085, 0.117, 0.088, 0xecc588, 7, 4)
  } else {
    lintel(g, f, 2.491, 0.751, 0.863, 2.6, 0, 0xd5b790)
    const ox = w / 2
    box(ox + 0.805, 0.356, 3.35, 1.85, 0.719, 6.99, grey, types.concrete)
    box(ox + 0.805, 3.499, 3.35, 2.295, 0.136, 7.265, grey)
    for (const v of [-0.045, 3.23, 6.54]) box(ox + 1.616, 2.051, v, 0.167, 2.91, 0.179, 0xd8c6a3)
    for (let i = 0; i < 9; i++) box(ox + i * 0.186, 1.119, -0.087, 0.111, 0.825, 0.061, 0xf0e2c3)
    box(ox + 0.806, 1.582, -0.087, 1.787, 0.106, 0.127, pale)
    const side = facade(g, ...xz(p(ox + 1.023, 0, 3.452)), yaw)
    for (let i = 0; i < 5; i++) side.box(0, 0.58 - i * 0.131, -3.83 - i * 0.31, 1.194, 0.229, 0.328, 0x9e8874)
  }
  g.foundation(first, x, z)
}

// The high returns in the DSM above 16 are mature trees. Keep these
// independent of the ridge and use the mapped walk as the end of each drive.
function scarboro(g: Batch, world: World) {
  const walk = (x: number) => 8907.5 + ((x - 9583) * 4) / 161.5
  function drive(x: number, z: number, w: number, yaw = 0.034) {
    const f = facade(g, x, z, yaw),
      d = walk(x) - z - 0.99
    g.ground(...xz(f.p(0, 0, d * 0.5)), w, d, 0.069, 0x666567, types.road, yaw)
    g.ground(...xz(f.p(0, 0, d + 1.87)), w + 0.25, 3.77, 0.079, 0xb0a799, types.concrete, yaw)
  }
  drive(9619.31, 8884.44, 3.64)
  drive(9613.43, 8885.9, 3.28)
  drive(9635.94, 8895.92, 3.99)
  drive(9653.52, 8896.15, 4.31)
  drive(9676.13, 8880.13, 3.87)
  drive(9694.92, 8896.1, 5.49)
  // Silver van beside the bay. Keep the shadow and tyres down on the slope.
  let pick = 0
  parked(g, 9619.867, 8899.05, 0.081, Math.PI + 0.034, () => (pick++ ? 0.19 : 0.59))
  world.block(9619.867, 8899.05, 1.99, 4.46, 1.842)
  g.ground(9632.36, 8904.3, 1.17, 6.866, 0.063, 0xb7ab9a, types.concrete, 0.127)
  for (let i = 0; i < 2; i++)
    g.box(9632.731, 0.092 + i * 0.042, 8907.355 - i * 0.347, 1.255, 0.109, 0.351, 0xac9c87, 0.127)
  g.ground(9601.036, 8904.02, 1.236, 6.213, 0.064, 0xc2b29e, types.concrete)
  // Individual vertical cedar boards, a lattice cap and pressure-treated posts.
  for (const x of [9617.24, 9634.288]) {
    const stop = x < 9620 ? 8906.349 : 8900.009,
      d = stop - 8883.104,
      n = Math.ceil(d / 0.148),
      z = stop - d / 2
    g.box(x, 0.842, z, 0.093, 1.667, d, 0x6f5a48)
    for (let i = 0; i < Math.ceil(d / 2.48); i++) {
      g.box(x, 0.993, stop - i * 2.48, 0.164, 1.984, 0.167, 0x4a392f)
      g.box(x, 1.976, stop - i * 2.48, 0.183, 0.086, 0.184, 0x6c5442)
    }
    for (const s of sides) {
      const side = facade(g, x, z, s * quarter)
      for (let i = 0; i < n; i++)
        segment(
          g,
          side,
          ((i + 0.5) * d) / n - d / 2,
          0.841,
          -0.054,
          d / n - 0.01,
          1.624,
          tint(0x7f6451, 0.86 + 0.032 * (i % 7)),
        )
      segment(g, side, 0, 1.764, -0.019, d, 0.245, 0x4d4238, types.fence)
    }
    g.box(x, 1.896, z, 0.145, 0.093, d, 0x6d5745)
    world.block(x, z, 0.163, d, 1.92)
  }
  // Lawns follow the 4 m surface independently of the level house floors.
  for (const [x, w] of [
    [9597, 4.67],
    [9605.924, 9.971],
    [9616.09, 1.367],
    [9626.507, 8.32],
    [9643.77, 10.627],
    [9664.34, 16.717],
    [9684.043, 11.163],
    [9704, 11.397],
  ]) {
    const d = x > 9635 ? 11.19 : 7.883
    g.ground(x, walk(x) - 1.035 - d / 2, w, d, 0.043, 0x889247, types.lawn, 0.024)
  }
  for (const [x, z, h] of [
    [9634.596, 8907.208, 12.734],
    [9637.102, 8895.363, 14.97],
    [9633.596, 8893.105, 16.15],
    [9611.695, 8905.305, 14.86],
    [9601.1, 8905.556, 14.13],
    [9598.088, 8896.036, 8.49],
    [9599.578, 8902.909, 9.461],
    [9609.842, 8925.118, 9.234],
    [9643.135, 8923.41, 15.781],
    [9646.572, 8922.583, 14.07],
    [9627.937, 8869.64, 8.274],
    [9657.187, 8864.023, 10.663],
    [9661.757, 8863.016, 9.162],
  ]) {
    tree(g, x, z, h, Math.round(x + z))
    if (!world.onRoad(x, z, 0.53)) world.block(x, z, 0.42, 0.42, 2.85)
  }
  spruce(g, 9626.26, 8902.474, 4.057, 0.86)
  spruce(g, 9630.874, 8903.779, 1.798, 0.926)
  spruce(g, 9636.157, 8896.57, 13.341, 3.487)
  const rng = random(72358)
  const bed = (x: number, z: number, w: number, d: number, h: number) => {
    g.ground(x, z, w, d, 0.069, 0x574431, types.plaster)
    for (let j = 0; j < Math.ceil(w * d * 3.9); j++) {
      const a = x + (rng() - 0.5) * w,
        b = z + (rng() - 0.5) * d,
        c = h * (0.4 + rng() * 0.54)
      g.ball(a, c * 0.54, b, 0.246, c * 0.58, 0.251, tint(0x5c7024, 0.657 + rng() * 0.458), 6, 4)
      if (rng() > 0.53) continue
      for (let k = 0; k < 3; k++)
        g.ball(
          a + (rng() - 0.5) * 0.31,
          c + 0.058 + rng() * 0.136,
          b + (rng() - 0.5) * 0.34,
          0.067,
          0.047,
          0.069,
          [0xec9b1c, 0xffcf2a, 0xf9de74][k],
          4,
          3,
        )
    }
  }
  bed(9627.11, 8901.966, 7.363, 1.267, 0.65)
  bed(9623.116, 8901.89, 0.937, 1.519, 1.182)
  bed(9623.482, 8904.893, 1.244, 0.874, 0.761)
  bed(9634.391, 8904.728, 1.106, 2.436, 1.115)
  bed(9606.251, 8900.382, 7.58, 0.918, 0.68)
}

function spruce(g: Batch, x: number, z: number, h: number, r: number) {
  const rng = random(Math.round(172 * x + z)),
    n = h > 3 ? 12 : 7
  g.cylinder(x, 0, z, 0.021 * h, h * 0.955, 0x65513f, 6, 0.006 * h)
  for (let i = 0; i < n; i++) {
    const m = (n - i) / n,
      y = h * (1 - 0.902 * m)
    for (let j = 0; j < 7; j++) {
      const a = i * 1.992 + (j * tau) / 7,
        radius = r * (0.24 + 0.76 * m) * (0.79 + rng() * 0.335),
        dy = h * (0.095 + 0.059 * rng()),
        diam = radius * 0.34
      const u = x + radius * 0.687 * sin(a),
        v = z + radius * 0.687 * cos(a)
      const c = tint(0x324f24, 0.613 + rng() * 0.53 + 0.21 * (1 - m))
      g.ball(u, y + dy * 0.419, v, diam, dy * 0.604, diam, c, 5, 3)
      for (const t of [a, a + quarter]) {
        const q = (i: number, j: number): V => [
          u + i * diam * 1.61 * cos(t),
          y + dy * (j + 0.6),
          v + i * diam * 1.61 * sin(t),
        ]
        g.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), tint(c, 1.152), types.foliage)
      }
    }
  }
}

// Nearby infill on the same side of the street, with separate ridges and
// vehicle entries following the DSM and OSM outlines.
function neighbour(g: Batch, b: Building, h: number) {
  const a = b.p[b.p.length - 1],
    c = b.p[0],
    f = wall(g, c, a)
  const first = g.positions.length
  const deep = Math.hypot(b.p[1][0] - c[0], b.p[1][1] - c[1])
  const compact = b.id === 1411765369
  const width = compact ? 8.56 : f.w,
    d = compact ? 18.69 : deep,
    eave = h - 1.921
  const colour = [0x99543c, 0xcb9a74, 0xc78661, 0x96472d][b.id % 4]
  const front = compact ? facade(g, 9683.52, 8895.976, Math.PI + 0.072) : f
  g.polygon(b, eave, colour, types.brick, 0, slate)
  gable(g, front, width, d, eave, h, colour, 0xe1dbcb, 0.327, 0x544f4d)
  const { box, p } = front
  for (const s of sides) {
    for (const l of [0, 1])
      sash(g, front, s * width * 0.26 + (l - 0.5) * 1.025, eave - 2.002, 0.826, 1.55, compact ? -0.812 : 0)
    if (compact) continue
    const wallF = facade(g, ...xz(p(s * (width / 2 + 0.04), 0, d * 0.5)), f.yaw - s * quarter)
    for (let i = -1; i <= 1; i++) sash(g, wallF, i * d * 0.31, eave - 2, 0.926, 1.334)
  }
  box(0, 3.213, -0.325, width + 0.103, 0.193, 1.136, slate)
  box(0.05, 1.505, -0.187, 1.279, 2.791, 0.325, 0x463735)
  box(0.04, 1.799, -0.383, 0.625, 1.376, 0.062, 0x587786, types.smoked)
  box(0.04, 0.213, -0.563, 2.58, 0.414, 1.268, grey, types.concrete)
  for (const s of sides) box(s * 1.054, 1.692, -0.566, 0.138, 3.067, 0.143, pale)
  if (!compact) {
    box(width * 0.279, 1.385, -0.051, 3.277, 2.617, 0.104, 0xdcd7c8)
    for (let i = 1; i <= 6; i++) box(width * 0.279, 0.37 * i, -0.117, 3.244, 0.036, 0.048, 0x98968e)
    for (let j = -1; j <= 1; j++) sash(g, front, -width * 0.277 + j * 1.041, 0.864, 0.887, 1.553)
  }
  g.foundation(first, ...xz(p(0, 0, 0)))
}

// Trinity's entrance faces west over Airport Road. Its detached-looking
// north wing shares the last ten metres of the nave, beneath the eaves.
function trinity(g: Batch, b: Building) {
  const first = g.positions.length,
    f = facade(g, 9783.25, 8785, quarter - 0.021),
    { box, p, sign } = f
  const brick = 0x9f4f39,
    wood = 0x613925,
    metal = 0x4f4842
  box(0, 1.778, 12.77, 11.17, 3.62, 25.54, brick, types.brick)
  box(-8.144, 1.548, 20.239, 5.31, 3.28, 10.418, brick, types.brick)
  box(-8.117, 3.196, 20.239, 5.59, 0.214, 10.724, 0x7b7271)
  gable(g, f, 11.17, 25.54, 3.588, 7.641, brick, metal, 0.46)
  for (const s of sides) {
    box(s * 0.757, 1.363, -0.075, 1.377, 2.649, 0.161, wood)
    for (const y of [0.767, 1.338, 1.911]) {
      segment(g, f, s * 0.757, y, -0.17, 0.891, 0.381, 0x455159, types.smoked)
    }
    box(s * 0.252, 1.126, -0.221, 0.046, 0.272, 0.088, 0xc7ac72)
    box(s * 0.907, 4.563, -0.114, 1.55, 2.636, 0.185, metal)
    const panel = s * 0.908
    for (let j = -1; j <= 1; j++) {
      segment(g, f, panel + j * 0.468, 4.443, -0.216, 0.443, 2.208, 0x98a09a, types.smoked)
      segment(g, f, panel + j * 0.468, 4.401, -0.23, 0.449, 0.046, pale)
      box(panel + j * 0.465 + 0.228, 4.413, -0.229, 0.032, 2.247, 0.056, pale)
    }
    g.tri(p(s * 0.154, 5.897, -0.123), p(s * 1.675, 5.897, -0.123), p(s * 0.154, 7.098, -0.123), 0x908975)
    const side = facade(g, ...xz(p(s * 5.585, 0, 10)), quarter - 0.021 - s * quarter)
    for (let i = 0; i < (s > 0 ? 7 : 4); i++) {
      const u = s * (i * 3.323 - 8.414)
      segment(g, side, u, 1.978, -0.041, 1.618, 1.716, 0x65777a, types.smoked)
      for (const j of [-1, 0, 1]) side.box(u + j * 0.791, 1.978, -0.085, 0.073, 1.772, 0.115, metal)
      side.box(u, 1.145, -0.093, 1.79, 0.081, 0.213, stone)
    }
  }
  box(0, 2.906, -0.779, 5.074, 0.174, 1.779, 0x837a6f)
  box(0, 2.861, -1.705, 5.091, 0.119, 0.101, metal)
  box(-2.872, 1.954, -0.041, 0.754, 1.14, 0.109, 0x272727)
  sign(401, -3.074, 3.936, -0.09, 1.791, 1.278)
  for (const s of sides) box(s * 1.817, 1.442, -0.726, 0.093, 2.766, 0.088, metal)
  box(0, 7.292, 3.817, 1.256, 1.238, 1.296, 0xe4dec9)
  for (const s of sides) box(s * 0.413, 7.638, 3.147, 0.284, 0.603, 0.046, metal)
  const top = p(0, 9.997, 3.817)
  for (const s of sides) {
    g.tri(p(-0.967, 7.943, 3.817 + s * 0.962), p(0.967, 7.943, 3.817 + s * 0.962), top, pale)
    g.tri(p(s * 0.967, 7.943, 2.855), p(s * 0.967, 7.943, 4.779), top, pale)
  }
  box(0, 7.901, 3.817, 1.918, 0.08, 1.916, metal)
  g.foundation(first, ...xz(f.p(0, 0, 0)))
  g.ground(9780.909, 8785, 4.708, 3.49, 0.075, 0xcabbab, types.concrete)
  const y = 9780.649
  for (const s of sides) {
    const z = 8785 + s * 5.51
    g.ground(y, z, 4.453, 7.153, 0.065, 0x768344, types.lawn)
    const n = 5
    for (let i = 0; i <= n; i++) {
      const v = z - 3.53 + (i * 7.061) / n
      g.cylinder(9779.14, 0, v, 0.047, 1.176, metal, 5)
      if (i < n)
        g.quad(
          [9779.14, 0.052, v],
          [9779.14, 0.052, v + 1.411],
          [9779.14, 1.139, v + 1.411],
          [9779.14, 1.139, v],
          0x343838,
          types.fence,
          1.411,
          1.088,
        )
    }
    g.box(9779.14, 1.116, z, 0.078, 0.076, 7.124, metal)
  }
  tree(g, 9783.818, 8792.608, 8.084, 23)
}

const enamel = 0x48655e,
  bottle = 0x2d544b,
  ash = 0xd9d4c7
function lancet(g: Batch, f: Face, u: number, bottom: number, top: number, w: number, door = false) {
  const { p, box } = f,
    h = top - bottom - 0.567 * w,
    mid = bottom + h / 2
  const ledge = bottom + h
  box(u, mid, -0.039, w + 0.187, h, 0.092, 0xbcb7ae)
  segment(g, f, u, mid, -0.094, w, h, bottle, types.smoked)
  const q = (s: number, t: number, offset: number) =>
    p(
      u + s * (w * 0.5 + offset) * (1 - t * t),
      ledge + (0.567 * w + offset) * (1.41 * t - 0.41 * t * t),
      -0.106,
    )
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const a = i / 9,
        b = (i + 1) / 9
      g.tri(p(u, ledge, -0.106), q(s, a, 0), q(s, b, 0), bottle)
      g.quad(q(s, a, 0), q(s, a, 0.09), q(s, b, 0.09), q(s, b, 0), 0xb6b4a7)
    }
    box(u + (s * w) / 2, mid, -0.122, 0.066, h, 0.08, 0xb5bcae)
    for (let i = 1; i <= 3; i++) segment(g, f, u, mid + (i - 2) * h * 0.239, -0.146, w, 0.04, 0x97a59b)
    if (door) {
      for (let i = 1; i < 3; i++) box(u + (s * i * w) / 6, mid, -0.141, 0.046, h, 0.077, 0x9aa89d)
      g.rod(p(u + s * w * 0.333, ledge, -0.126), p(u, top, -0.126), 0.033, pale, 5)
      box(u + s * 0.647, bottom + 1.034, -0.172, 1.276, 2.219, 0.099, 0xf2efe4)
      segment(g, f, u + s * 0.647, bottom + 1.089, -0.237, 1.015, 1.884, 0x1c3e3d, types.smoked)
      box(u + s * 0.228, bottom + 1.051, -0.287, 0.055, 0.476, 0.071, grey)
    }
  }
  box(u, (top + bottom) / 2, -0.132, 0.057, top - bottom, 0.079, 0x96a9a3)
  box(u, bottom, -0.117, w + 0.147, 0.081, 0.19, ash)
}

function mosque(g: Batch, world: World, b: Building) {
  const first = g.positions.length
  const f = facade(g, 9821, 8758, quarter + 0.274),
    { box, p } = f
  // The central hall and dome stand above the two 7 m side wings. The
  // minaret rises over the south-west corner, not the centre of the dome.
  g.polygon(b, 7.084, ash, types.plaster, 0, 0x9e9d93)
  g.polygon(b, 7.217, enamel, 0, 7.028, 0x938d86)
  box(0.174, 7.983, 14.8, 18.124, 2.502, 19.849, ash, types.plaster)
  box(0.174, 9.245, 14.8, 18.274, 0.264, 20.05, enamel)
  box(0.111, 9.505, 14.74, 17.954, 0.273, 19.906, grey)
  const front = wall(g, b.p[15], b.p[14])
  front.box(0, 8.816, 2.364, front.w, 3.606, 4.807, ash, types.plaster)
  for (let i = 0; i < 3; i++)
    front.box(0, 10.337 + i * 0.165, 2.378, front.w + 0.115 + i * 0.076, 0.086, 4.952 + i * 0.083, enamel)
  lancet(g, front, 0, 1.163, 9.951, 5.381, true)
  for (let i = 0; i < 7; i++)
    front.box(0, 0.061 + i * 0.153, -3.406 + i * 0.387, 6.758, 0.23, 0.438, 0xb7b3a8, types.concrete)
  front.box(0, 0.619, -0.475, 6.944, 1.09, 1.104, 0xcbc7bc)
  for (const s of sides)
    g.rod(front.p(s * 2.857, 0.837, -3.536), front.p(s * 2.857, 2.012, -0.981), 0.034, 0x8a8a86, 5)
  for (const i of [12, 16]) {
    const face = wall(g, b.p[i + 1], b.p[i])
    lancet(g, face, 0, 2.681, 5.932, 1.936)
  }
  for (const s of sides) {
    const at = facade(g, ...xz(p(s * 9.233, 0, 14.817)), quarter + 0.274 - s * quarter)
    for (let i = -3; i <= 3; i++) lancet(g, at, i * 2.381, 5.351, 8.381, 1.508)
  }
  const x = 9840.073,
    z = 8754.665,
    r = 4.182
  g.cylinder(x, 9.376, z, r, 0.543, enamel, 28)
  for (let i = 0; i < 6; i++) {
    const a = (i * quarter) / 6,
      c = ((i + 1) * quarter) / 6
    g.cylinder(x, 9.907 + 3.487 * sin(a), z, r * cos(a), 3.487 * (sin(c) - sin(a)), 0xe5e1d6, 30, r * cos(c))
  }
  for (let j = 0; j < 18; j++) {
    const q = (i: number, t = (i * quarter) / 7): V => [
      x + r * cos(t) * sin((j * tau) / 18),
      9.913 + 3.487 * sin(t),
      z + r * cos(t) * cos((j * tau) / 18),
    ]
    for (let i = 0; i < 7; i++) g.rod(q(i), q(i + 1), 0.044, 0x85867f, 4, 0.039, false)
  }
  g.cylinder(x, 13.168, z, 0.087, 1.087, 0x90794a, 6, 0.047)
  g.ball(x, 13.567, z, 0.239, 0.233, 0.239, 0xc8af69)
  const mx = 9821.368,
    mz = 8749.034
  for (const [lo, hi, a, c, shade] of [
    [0.08, 6.166, 1.67, 1.67, ash],
    [6.166, 6.592, 1.748, 1.279, enamel],
    [6.592, 11.86, 1.175, 1.175, ash],
    [11.86, 12.444, 1.247, 1.532, bottle],
    [12.444, 13.106, 1.532, 1.532, enamel],
    [13.106, 17.686, 1.064, 1.064, ash],
    [17.686, 18.168, 1.16, 1.356, bottle],
    [18.168, 18.694, 1.356, 1.356, enamel],
    [18.694, 20.163, 0.729, 0.729, 0x283836],
    [20.163, 20.581, 1.072, 0.997, bottle],
    [20.581, 21.108, 0.997, 0.789, enamel],
    [21.108, 21.629, 0.789, 0.167, enamel],
    [21.629, 22.166, 0.14, 0.042, 0xb69d59],
  ])
    g.cylinder(mx, lo, mz, a, hi - lo, shade, 10, c)
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    for (const [r, y, w, h, c] of [
      [1.146, 9.077, 0.381, 4.25, bottle],
      [0.786, 19.45, 0.106, 1.65, ash],
    ]) {
      g.box(mx + r * sin(a), y, mz + r * cos(a), w, h, 0.134, c, a)
    }
  }
  g.ball(mx, 22.053, mz, 0.14, 0.147, 0.14, 0xb99a59)
  world.block(mx, mz, 3.176, 3.176, 21.952)
  world.block(x, z, 7.381, 7.381, 13.493)
  g.foundation(first, 9822, 8758)
  g.ground(9814.321, 8759.343, 7.374, 13.445, 0.084, 0xb0ada8, types.concrete, quarter + 0.188)
  for (const [x, z, h] of [
    [9811.914, 8788.391, 9.059],
    [9826.332, 8794.619, 9.746],
    [9860.448, 8789.03, 10.079],
  ])
    tree(g, x, z, h, Math.round(x))
}

function jewellers(g: Batch, b: Building, h: number) {
  const first = g.positions.length
  const f = wall(g, b.p[1], b.p[0]),
    { box, w } = f
  const n = Math.round(w / 8.953),
    span = w / n
  const stone = b.id === 76025344 ? 0xaf8c71 : 0x78685f
  g.polygon(b, h, stone, types.brick, 0, 0x79766d)
  box(0, h - 0.052, -0.045, w + 0.432, 0.265, 0.539, slate)
  box(0, 3.937, -0.41, w + 0.177, 0.303, 1.37, stone)
  box(0, 3.761, -1.04, w + 0.177, 0.116, 0.193, 0x393837)
  for (let i = 0; i < n; i++) {
    const u = span * (i + 0.5) - w / 2,
      panel = (span - 0.567) / 4
    box(u, 1.776, -0.093, span - 0.42, 3.363, 0.234, dark)
    for (let j = 0; j < 4; j++) {
      const m = u + panel * (j - 1.5)
      segment(g, f, m, 1.786, -0.234, panel - 0.135, 2.776, 0x7f9793, types.smoked)
      box(m, 2.668, -0.261, panel, 0.065, 0.118, 0x302c2a)
      if (j === 2) box(m + 0.413, 1.045, -0.348, 0.057, 0.63, 0.075, 0xb9b1a6)
      if (j > 0)
        segment(g, f, u + (j - 2) * panel, h - 1.644, -0.042, panel - 0.254, 1.45, 0x62737b, types.smoked)
    }
    box(u, 3.34, -0.328, span - 0.528, 0.684, 0.355, [0x51232b, 0x273442, 0x243433][i % 3])
    box(u, 3.025, -0.525, span - 0.538, 0.043, 0.076, 0xe7ad52)
    box(u - span / 2 + 0.197, 1.906, -0.342, 0.394, 3.812, 0.741, 0x9e9181, types.plaster)
    for (const s of sides) {
      g.cylinder(...f.p(u + s * (span * 0.384), 0, -1.394), 0.103, 0.91, 0xf3c438, 6)
      g.cylinder(...f.p(u + s * (span * 0.384), 0.873, -1.394), 0.105, 0.162, 0x46463e, 6)
    }
  }
  for (let i = 0; i < Math.floor(w / 15); i++) {
    const u = (i + 0.5) * 15 - w / 2
    box(u, h + 0.52, 8.2, 3.218, 1.062, 2.864, 0xb6b5ac)
    box(u, h + 1.016, 8.2, 3.272, 0.163, 2.898, 0x87887e)
  }
  g.foundation(first, ...xz(f.p(0, 0, 0.1)))
  const pt = xz(f.p(0, 0, -1.083))
  g.ground(...pt, w + 0.091, 2.177, 0.071, 0xb7b6af, types.concrete, f.yaw)
}

export function oldMalton(g: Batch, world: World) {
  for (const b of world.city.buildings) {
    const h = heights.get(b.id)
    if (!h) continue
    world.obstacle({ ...b, height: h })
    switch (b.id) {
      case 740595218:
      case 740595219:
        tomlinson(g, world, b.id === 740595218)
        break
      case 76025333:
        trinity(g, b)
        break
      case 311209215:
        mosque(g, world, b)
        break
      case 76025344:
      case 76025393:
      case 76025371:
        jewellers(g, b, h)
        break
      default:
        neighbour(g, b, h)
    }
  }
  scarboro(g, world)
}
