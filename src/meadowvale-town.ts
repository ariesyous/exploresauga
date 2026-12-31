// Meadowvale Town Centre. The rotating grid is in metres with Aquitaine
// Avenue at the top and the Winston Churchill entrance at the left.
// Building outlines, both cross-mall footways, six shelters and stop refs
// follow OSM. Heights come from the NRCan DSM less the DTM, not storey counts.
import { facade, charcoal, silver, mechanical } from './architecture.ts'
import { type Batch, type V, types, cos, sin, tint } from './geometry.ts'
import { bench, flag, planter, tree } from './props.ts'
import { bus } from './terminal.ts'
import { type World, type Point, type Building } from './world.ts'

const stone = 0xd3c3b1,
  glass = 0x65828f,
  iron = 0x242b31,
  scarlet = 0xbd232d,
  sandLight = 0xe3bf9b,
  asphalt = 0x7a7978,
  white = 0xf1f0e9,
  halfPi = Math.PI / 2,
  sides = [-1, 1]
const heights = new Map([
  [138533548, 6.64],
  [140356007, 8.042],
  [32916682, 7.23],
  [32916795, 10.97],
  [391248748, 5.16],
  [140356004, 5.119],
  [140356009, 5.442],
  [33794010, 4.689],
  [33794011, 4.697],
  [32916688, 7.61],
  [255431645, 7.717],
  [32916745, 6.163],
  [57872833, 5.023],
  [172946139, 4.932],
  [140356005, 5.064],
  [140356006, 4.642],
  [140356008, 5.667],
  [32916684, 5.772],
  [8000010319428, 5.919],
])
export const meadowvaleTownBuildings = new Set(heights.keys())

function wall(g: Batch, b: Building, i: number) {
  const [x, z] = b.p[(i + 1) % b.p.length],
    [u, v] = b.p[i],
    yaw = Math.atan2(z - v, u - x)
  return { ...facade(g, (x + u) * 0.5, (z + v) * 0.5, yaw), w: Math.hypot(u - x, v - z), yaw }
}
type Face = ReturnType<typeof wall>
function glazing(
  g: Batch,
  f: Face,
  u: number,
  v: number,
  w: number,
  bottom: number,
  top: number,
  n: number,
  c = silver,
  door = false,
) {
  const { p, box } = f
  const h = top - bottom,
    y = (top + bottom) / 2
  g.quad(
    p(u - w * 0.5, bottom, v),
    p(u + w * 0.5, bottom, v),
    p(u + w * 0.5, top, v),
    p(u - w * 0.5, top, v),
    door ? 0x40576b : glass,
    types.smoked,
    w * 0.62,
    h * 0.9,
  )
  for (let j = 0; j <= n; j++) box(u + w * (j / n - 0.5), y, v - 0.045, 0.067, h, 0.097, c)
  for (const a of [bottom, top, top - 0.614]) box(u, a, v - 0.043, w + 0.136, 0.068, 0.134, c)
  if (!door) return
  box(u, bottom + 0.32, v - 0.04, w, 0.156, 0.106, c)
  for (let j = 1; j < n; j += 2)
    for (const s of sides) box(u + w * (j / n - 0.5) + s * 0.127, 1.08, v - 0.127, 0.056, 0.66, 0.132, silver)
}
function panels(f: Face, u: number, v: number, w: number, bottom: number, top: number, c: number) {
  const h = top - bottom
  f.box(u, (top + bottom) / 2, v, w, h, 0.159, c, types.panel)
  f.box(u, top - 0.064, v - 0.047, w + 0.061, 0.176, 0.271, silver)
}
function shop(g: Batch, f: Face, u: number, w: number, h: number, id: number, frame = iron) {
  const n = Math.max(2, Math.round(w / 1.713))
  const top = Math.min(h - 1.46, 3.587)
  glazing(g, f, u, -0.301, w - 0.242, 0.202, top, n, frame, true)
  for (const s of sides) f.box(u + s * (w * 0.5 - 0.083), top * 0.5, -0.329, 0.207, top, 0.381, stone)
  f.box(u, top + 0.062, -0.364, w, 0.163, 0.432, frame)
  if (id) f.sign(id, u, (h + top) / 2, -0.391, w * 0.819, (h - top) * 0.702)
}
function awning(g: Batch, f: Face, u: number, y: number, w: number, d: number, c = scarlet) {
  const { p } = f
  for (const s of sides)
    g.tri(p(u + (s * w) / 2, y, -d), p(u + (s * w) / 2, y + 0.788, -0.124), p(u + (s * w) / 2, y, -0.124), c)
  g.quad(
    p(u - w / 2, y, -d),
    p(u + w / 2, y, -d),
    p(u + w / 2, y + 0.788, -0.124),
    p(u - w / 2, y + 0.788, -0.124),
    c,
  )
  const n = Math.round(w / 0.933)
  for (let j = 0; j <= n; j++) {
    const a = u + w * (j / n - 0.5)
    g.rod(p(a, y, -d), p(a, y + 0.788, -0.128), 0.024, tint(c, 0.62), 4)
  }
  f.box(u, y - 0.105, -d, w, 0.213, 0.108, c)
}

// A pair of scalloped trusses frames the west canopy. On the longer span
// the upper panels are open to the sky, above a perforated screen. References
// include Ian Muttoo's "Metro" and First Capital's south-west aerial.
function crest(g: Batch, f: Face, u: number, w: number, v: number, y: number, rise: number, open: boolean) {
  const h = (t: number) => y + rise * (open ? sin(Math.PI * t) ** 2 : sin(Math.PI * t))
  for (let j = 0; j < 16; j++) {
    const a = j / 16,
      b = (j + 1) / 16
    const x = (t: number) => u + w * (t - 0.5)
    const point = (t: number, d: number) => f.p(x(t), h(t) + d, v)
    g.quad(point(a, 0), point(b, 0), point(b, 0.273), point(a, 0.273), white)
    g.quad(
      point(a, 0.267),
      point(b, 0.267),
      f.p(x(b), h(b) + 0.267, v + 0.317),
      f.p(x(a), h(a) + 0.267, v + 0.317),
      silver,
    )
    if (!open)
      g.quad(
        f.p(x(a), y - 0.47, v + 0.047),
        f.p(x(b), y - 0.47, v + 0.047),
        point(b, 0),
        point(a, 0),
        0x61838c,
        types.smoked,
      )
    if (j % 2 === 0 || j === 15) {
      const t = j === 15 ? 1 : a
      f.box(
        x(t),
        (h(t) + y - 2.421) / 2,
        v + 0.089,
        j === 0 || j === 15 ? 0.21 : 0.083,
        h(t) - y + 2.519,
        0.172,
        white,
      )
    }
  }
}
function westMall(g: Batch, b: Building) {
  const store = wall(g, b, 22),
    lobby = wall(g, b, 20),
    south = wall(g, b, 19)
  panels(store, 0, -0.112, store.w, 3.138, 6.915, 0xab673f)
  store.box(0, 5.19, -0.209, store.w, 1.101, 0.095, sandLight)
  glazing(g, store, -4.021, -0.096, 40.142, 0.389, 3.06, 17)
  awning(g, store, -18.094, 2.618, 12.327, 1.623, 0x963336)
  for (let j = 0; j < 7; j++) {
    const x = j * 6.953 - 24.126
    store.box(x, 6.51, -0.38, 0.303, 0.165, 0.435, iron)
    store.box(x, 6.421, -0.493, 0.236, 0.057, 0.236, 0xffefb6, types.glow)
  }
  for (let i = 0; i < 3; i++) store.sign([220, 49, 214][i], 13.467 + i * 2.717, 2.823, -0.354, 2.64, 0.636)
  // The roof projects past the recessed OSM store wall. The Metro crest
  // and mall name share the same fascia line above the flowers.
  store.sign(224, 16.517, 5.25, -0.446, 3.496, 0.994)
  const x = 24.767
  store.box(x, 5.728, -2.674, 8.912, 5.621, 5.367, 0x57707e, types.smoked)
  glazing(g, store, x, -5.449, 8.963, 3.287, 8.036, 5, white)
  crest(g, store, x, 9.067, -5.554, 8.467, 1.036, false)
  store.sign(214, x, 5.771, -5.883, 8.456, 2.693)
  store.box(x, 3.204, -3.034, 9.259, 0.393, 6.172, scarlet)
  for (const d of sides) {
    store.box(x + d * 4.362, 1.52, -5.817, 0.153, 3.09, 0.153, white)
    store.box(x + d * 4.362, 3.57, -5.662, 0.175, 6.04, 0.187, silver)
  }
  glazing(g, store, x, -0.171, 8.849, 0.242, 3.104, 6, white, true)
  shop(g, lobby, 0, lobby.w, 4.556, 0, silver)
  lobby.box(0, 6.258, -1.719, 15.035, 0.526, 4.321, white)
  lobby.box(0, 6.482, -3.818, 15.205, 0.167, 0.404, silver)
  lobby.box(0, 4.772, -3.314, 14.072, 2.413, 0.088, 0x7d8587, types.perforated)
  for (let i = 0; i <= 8; i++) {
    const u = i * 1.747 - 6.989
    lobby.box(u, 4.761, -3.39, 0.138, 2.486, 0.196, white)
    if (!i) continue
    g.rod(lobby.p(u - 1.748, 3.561, -3.438), lobby.p(u, 5.94, -3.438), 0.067, white, 5)
  }
  lobby.box(0, 3.417, -1.817, 14.25, 0.349, 3.436, white)
  for (const s of sides) {
    const a = s * 4.249
    g.cylinder(...lobby.p(a, 0, -3.041), 0.164, 3.452, silver, 10)
    g.cylinder(...lobby.p(a, 0.234, -3.041), 0.209, 0.315, iron, 8)
    for (let j = 0; j < 3; j++)
      g.cylinder(...lobby.p(a - j * s * 1.43, 3.173, -1.816), 0.119, 0.082, 0xffe3a1, 8, 0.125, types.glow)
  }
  crest(g, lobby, 0, 14.081, -3.634, 8.421, 1.205, true)
  lobby.sign(213, 0, 7.122, -3.819, 13.742, 1.242)
  lobby.sign(215, 0, 4.736, -3.593, 8.143, 1.767)
  // The newer entrance has a flower display beneath Metro's red awning.
  for (let j = 0; j < 2; j++) {
    const u = 22.948 + j * 2.497
    for (let a = 0; a < 3; a++) {
      const y = 0.457 + a * 0.556,
        v = -5.782 + a * 0.575
      store.box(u, y, v, 2.295, 0.098, 0.617, iron)
      for (let k = 0; k < 5; k++) {
        g.cylinder(...store.p(u - 0.886 + k * 0.433, y + 0.041, v), 0.115, 0.204, 0x3b3332, 6, 0.18)
        g.ball(
          ...store.p(u - 0.886 + k * 0.433, y + 0.278, v),
          0.217,
          0.144,
          0.197,
          [0x437040, 0xb44b4c, 0xd5aa33][(a + j + k) % 3],
          6,
          3,
        )
      }
    }
  }
  for (const u of [-3.147, 3.122]) {
    const [x, , z] = lobby.p(u, 0, -5.566)
    const first = g.positions.length
    if (u < 0) flag(g, x, z, 12.7, 0.637)
    else {
      g.cylinder(x, 0.09, z, 0.078, 12.594, iron, 8, 0.044)
      g.ball(x, 12.683, z, 0.098, 0.118, 0.098, 0xc2ad81)
      for (let j = 0; j < 9; j++) {
        const p = (a: number, y: number): V => [
          x + a * 0.302,
          11.756 + y + 0.07 * sin(a * 0.907),
          z + 0.177 * sin(a * 0.88),
        ]
        g.quad(p(j, -0.654), p(j + 1, -0.654), p(j + 1, 0.654), p(j, 0.654), scarlet)
      }
      g.box(x + 0.644, 12.053, z + 0.177, 1.228, 0.618, 0.141, 0x294467)
      g.box(x + 0.644, 12.053, z + 0.177, 0.141, 0.643, 0.171, white)
      g.box(x + 0.644, 12.053, z + 0.177, 1.243, 0.111, 0.176, white)
    }
    // Along the storefront. A west-facing camera sees both flags unfurled.
    for (let i = first; i < g.positions.length; i += 3) {
      const dx = g.positions[i] - x,
        dz = g.positions[i + 2] - z
      g.positions[i] = x + 0.369 * dx + 0.929 * dz
      g.positions[i + 2] = z - 0.929 * dx + 0.369 * dz
    }
  }
  for (const [u, v] of [
    [6.839, -5.581],
    [10.424, -4.091],
    [-9.677, -4.922],
  ]) {
    const [x, , z] = lobby.p(u, 0, v)
    bench(g, x, z, lobby.yaw)
  }
  for (const u of [-5.259, 5.259]) {
    g.cylinder(...lobby.p(u, 0.09, -4.42), 0.336, 1.061, iron, 9, 0.386)
    g.cylinder(...lobby.p(u, 1.086, -4.42), 0.399, 0.083, charcoal, 9)
  }
  panels(south, 0, -0.072, south.w, 0.187, 4.944, stone)
  for (let i = -2; i <= 2; i++) shop(g, south, i * 5.831, 5.741, 4.858, i === 2 ? 49 : 0)
  const apron: Point[] = [
    [-6632.64, 6804.623],
    [-6631.626, 6817.52],
    [-6620.74, 6818.721],
    [-6618.33, 6806.647],
    [-6623.34, 6800.473],
  ]
  g.polygon({ p: apron }, 0.092, 0xc6bcb0, types.concrete)
}

// The east face overlooks the terminal. The peaked apron and pylon are
// visible behind the bus in Secondarywaltz's 2011 photograph.
function eastMall(g: Batch, b: Building) {
  const metro = wall(g, b, 4),
    lobby = wall(g, b, 7)
  panels(metro, 0, -0.104, metro.w, 2.796, 6.708, 0x8f553b)
  metro.box(0, 4.697, -0.215, metro.w, 1.003, 0.083, sandLight)
  metro.sign(214, 19.681, 4.924, -0.459, 8.247, 2.268)
  for (let i = 0; i < 9; i++) metro.box(-25.316 + i * 6.088, 6.221, -0.383, 0.194, 0.256, 0.481, iron)
  glazing(g, lobby, 0, -0.185, 9.039, 0.117, 3.489, 6, silver, true)
  const p = lobby.p
  for (const d of sides) {
    g.tri(p(-5.67, 3.494, d < 0 ? -9.04 : 0), p(5.67, 3.494, d < 0 ? -9.04 : 0), p(0, 5.766, -4.533), white)
    g.tri(p(d * 5.67, 3.494, -9.04), p(d * 5.67, 3.494, 0), p(0, 5.766, -4.533), white)
    g.rod(p(d * 5.67, 3.494, -9.04), p(0, 5.766, -4.533), 0.093, silver, 5)
    lobby.box(d * 5.691, 3.382, -4.52, 0.198, 0.213, 9.031, white)
    lobby.box(d * 4.932, 1.687, -7.647, 0.199, 3.435, 0.199, white)
  }
  lobby.box(0, 3.382, -9.021, 11.617, 0.261, 0.196, white)
  for (let i = -6; i <= 6; i++) g.rod(p(i * 0.756, 3.531, -9.05), p(0, 5.816, -4.529), 0.025, silver, 4)
  lobby.box(-0.607, 6.507, -1.07, 3.622, 5.373, 2.92, white, types.panel)
  lobby.sign(213, -0.606, 8.187, -2.63, 3.228, 1.137)
  const banner = facade(g, -6530.13, 6796.5, -0.687)
  banner.box(0, 3.018, 0, 2.267, 5.824, 0.259, iron)
  banner.sign(213, 0, 5.556, -0.277, 2.008, 0.554)
  for (let j = 0; j < 5; j++)
    banner.box(
      0,
      4.926 - j * 0.663,
      -0.182,
      1.982,
      0.597,
      0.156,
      [white, charcoal, 0xcd974f, silver, white][j],
    )
  banner.box(0, 5.991, 0, 2.455, 0.189, 0.358, silver)
  g.polygon(
    {
      p: [
        [-6555.03, 6798.207],
        [-6547.63, 6789.015],
        [-6539.35, 6794.33],
        [-6531.08, 6797.69],
        [-6526.01, 6805.352],
        [-6546.361, 6810.227],
        [-6554.687, 6807.937],
      ],
    },
    0.084,
    stone,
    types.concrete,
  )
}

function mall(g: Batch, b: Building) {
  const grocery = {
    p: [...b.p.slice(0, 8), [-6554.916, 6799.411], [-6625.5, 6803], ...b.p.slice(21)] as Point[],
  }
  g.polygon(grocery, 6.655, 0xa86544, types.panel, 4.291, 0xbab3a6)
  mechanical(g, grocery, 6.672, 48)
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i),
      h = i < 8 || i >= 20 ? 6.711 : 4.497
    f.box(0, h, -0.016, f.w + 0.058, 0.157, 0.334, silver)
  }
  // The roof spine connects the two mapped entrances. Two pyramidal
  // skylights sit above the diagonal public corridor, offset to clear Metro.
  const axis = facade(g, -6601.72, 6775.74, 0.833)
  axis.box(0, 5.375, 0, 10.163, 1.926, 75.847, 0x898c88, types.panel)
  axis.box(0, 6.353, 0, 10.41, 0.151, 75.991, 0xa7a8a1, types.roofing)
  for (const z of [-10.173, 13.116]) {
    const p = axis.p
    for (let j = 0; j < 4; j++) {
      const a = (i: number, y: number, r: number) =>
        p(cos((j + i + 0.5) * halfPi) * r, y, z + sin((j + i + 0.5) * halfPi) * r)
      g.quad(
        a(0, 6.446, 6.153),
        a(1, 6.446, 6.153),
        a(1, 8.359, 1.874),
        a(0, 8.359, 1.874),
        glass,
        types.smoked,
        7.89,
        2.941,
      )
      const point = (k: number, y: number, r: number): V => {
        const one = a(0, y, r),
          two = a(1, y, r)
        return [one[0] + (two[0] - one[0]) * k, y, one[2] + (two[2] - one[2]) * k]
      }
      for (let k = 0; k < 5; k++)
        g.rod(point(k / 5, 6.456, 6.153), point(k / 5, 8.39, 1.874), 0.054, silver, 5)
    }
    axis.box(0, 8.366, z, 2.705, 0.141, 2.705, silver)
  }
  const main = wall(g, b, 16),
    corner = wall(g, b, 17),
    crest = wall(g, b, 18)
  panels(main, 0, -0.13, main.w, 0.117, 4.644, 0xdacbb6)
  for (let i = -2; i <= 2; i++) shop(g, main, i * 8.355, 8.234, 4.442, i === 2 ? 222 : 0)
  const door = 10.963
  main.box(door, 5.403, -0.282, 10.331, 3.478, 1.224, 0xe0d4bc)
  main.sign(213, door, 5.462, -0.967, 9.653, 1.634)
  main.box(door, 3.425, -0.873, 10.665, 0.228, 2.341, white)
  glazing(g, main, door, -0.32, 8.231, 0.144, 3.249, 6, silver, true)
  shop(g, corner, 0, 18.316, 4.592, 222)
  shop(g, crest, 0, 9.474, 4.521, 222)
  const back = wall(g, b, 23)
  for (let i = 0; i < 4; i++) {
    const u = -18.411 + 4.819 * i
    back.box(u, 1.991, -0.124, 3.651, 3.982, 0.299, iron)
    back.box(u, 2.279, -0.288, 3.021, 3.067, 0.116, silver, types.panel)
    for (let j = 0; j < 8; j++) back.box(u, 0.997 + j * 0.354, -0.362, 2.982, 0.036, 0.035, 0x747477)
  }
  westMall(g, b)
  eastMall(g, b)
}

// The fitness club and medical plaza have separate footprints and loading
// courts. Their west elevations face the main parking lot.
function fitness(g: Batch, b: Building) {
  const f = wall(g, b, 4),
    south = wall(g, b, 3)
  panels(south, 0, -0.095, south.w, 0.106, 8.131, 0xb4473c)
  south.sign(216, -13.256, 6.361, -0.216, 13.14, 1.527)
  panels(f, 0, -0.111, f.w, 0.368, 8.322, 0x3e4750)
  for (const u of [-18.255, 7.649, 18.307]) {
    for (const a of [0.312, 4.131]) glazing(g, f, u, -0.289, 4.038, a, a + 3.101, 3)
  }
  f.box(-0.712, 4.272, -0.288, 3.916, 7.969, 0.532, scarlet)
  f.box(3.628, 4.144, -0.309, 3.169, 7.733, 0.472, scarlet)
  f.box(1.554, 4.53, -0.311, 3.953, 8.029, 0.448, 0x899293)
  glazing(g, f, 1.518, -0.63, 5.658, 0.081, 3.311, 4, silver, true)
  f.sign(216, 10.773, 5.414, -0.389, 11.615, 2.51)
  const north = wall(g, b, 5)
  panels(north, 0, -0.124, north.w, 3.662, 8.129, 0x98453e)
}
function pharmacy(g: Batch, b: Building) {
  const f = wall(g, b, 14)
  // The long storefront slopes down to the southern strip. The pharmacy
  // and liquor store stand higher than their neighbours.
  const high = {
    p: [
      [-6633.479, 6629.014],
      [-6591.041, 6626.011],
      [-6586, 6615],
      [-6588.5, 6586],
      [-6636.208, 6589.031],
    ] as Point[],
  }
  g.polygon(high, 7.832, 0xb79578, types.brick, 4.93, 0xaba59b)
  mechanical(g, high, 7.847, 172)
  const pharmacy = {
    p: [
      [-6631, 6667],
      [-6603, 6664.5],
      [-6597, 6657.5],
      [-6599, 6631.5],
      [-6633.479, 6629.014],
    ] as Point[],
  }
  g.polygon(pharmacy, 6.369, stone, types.panel, 4.91, 0xaaa89e)
  panels(f, -41.238, -0.087, 37.99, 0.119, 6.742, 0xc5b5ab)
  panels(f, 2.816, -0.087, 29.081, 0.266, 7.863, 0x8e6851)
  shop(g, f, -51.982, 14.279, 5.635, 229)
  shop(g, f, -33.576, 20.906, 6.734, 217)
  f.box(-33.637, 6.728, -0.357, 21.733, 0.407, 0.948, scarlet)
  shop(g, f, -14.27, 13.363, 5.466, 0)
  shop(g, f, 3.725, 20.148, 7.853, 218)
  f.box(3.725, 3.738, -1.67, 17.229, 0.237, 3.431, 0x33372c)
  for (const s of sides) f.box(3.725 + s * 7.766, 1.783, -2.919, 0.297, 3.603, 0.293, silver)
  shop(g, f, 21.267, 13.057, 5.309, 11)
  shop(g, f, 33.324, 10.571, 5.064, 0)
  for (let j = 0; j < 3; j++) shop(g, f, 42.919 + j * 6.778, 6.327, 5.147, 0)
  const strip = wall(g, b, 12)
  for (let j = -3; j <= 3; j++) shop(g, strip, j * 7.217, 7.061, 5.118, 0)
}

function canadianTire(g: Batch, b: Building) {
  const north = wall(g, b, 2),
    lobby = wall(g, b, 3),
    south = wall(g, b, 4)
  for (const f of [north, lobby, south]) {
    panels(f, 0, -0.092, f.w, 2.832, 7.681, 0xd6d2ca)
    f.box(0, 5.131, -0.228, f.w, 0.659, 0.19, scarlet)
    f.box(0, 3.233, -0.216, f.w, 0.138, 0.189, white)
  }
  lobby.box(0, 4.506, -0.431, lobby.w + 0.179, 9.145, 1.369, 0x44464a)
  lobby.sign(219, 0, 6.818, -1.233, 12.114, 1.592)
  glazing(g, lobby, 0, -1.193, 11.244, 0.203, 3.466, 8, white, true)
  lobby.box(0, 3.713, -2.037, 14.183, 0.343, 4.533, scarlet)
  for (const s of sides) {
    const u = 5.146 * s
    lobby.box(u, 1.817, -3.653, 0.254, 3.64, 0.262, white)
    g.rod(lobby.p(u, 3.788, -4.167), lobby.p(u, 5.496, -1.166), 0.058, white, 5)
  }
  for (let j = -2; j <= 2; j++) {
    const u = 3.328 + j * 5.144
    north.box(u, 1.985, -0.189, 4.181, 4.016, 0.293, iron)
    north.box(u, 2.067, -0.378, 3.854, 3.81, 0.134, silver, types.panel)
    glazing(g, north, u, -0.474, 3.703, 1.472, 2.316, 3, white)
  }
  north.sign(219, 4.064, 5.893, -0.436, 19.511, 1.982)
  glazing(g, south, 7.614, -0.149, 38.319, 0.636, 2.839, 20)
  const garden = wall(g, b, 5)
  garden.box(0, 4.524, -0.165, 68.482, 0.181, 0.598, scarlet)
  garden.sign(219, -15.371, 4.337, -0.567, 12.772, 1.229)
  // Sloped translucent garden-centre roof projecting toward the vehicle access.
  for (let j = 0; j < 13; j++) {
    const u = -29.978 + j * 3.479
    g.quad(
      garden.p(u, 3.344, -8.55),
      garden.p(u + 3.479, 3.344, -8.55),
      garden.p(u + 3.479, 6.733, 0),
      garden.p(u, 6.733, 0),
      0xd8dcdf,
      types.panel,
      3.179,
      8.58,
    )
    g.rod(garden.p(u, 3.367, -8.55), garden.p(u, 6.766, 0), 0.063, white, 5)
    if (j % 2 === 0) garden.box(u, 1.7, -8.37, 0.141, 3.337, 0.145, silver)
  }
  garden.box(-7.446, 3.284, -8.562, 45.443, 0.227, 0.172, white)
}

function professional(g: Batch, b: Building) {
  for (let i = 0; i < b.p.length; i++) {
    const f = wall(g, b, i)
    if (f.w < 4) continue
    const n = Math.max(2, Math.floor(f.w / 2.019))
    for (let j = 0; j < 3; j++) {
      const y = 1.142 + j * 3.342
      glazing(g, f, 0, -0.084, f.w - 0.52, y, y + 1.597, n, iron)
      f.box(0, y - 0.116, -0.084, f.w - 0.442, 0.167, 0.295, 0xbd9682)
    }
    f.box(0, 10.938, -0.105, f.w + 0.241, 0.294, 0.512, stone)
  }
  const door = wall(g, b, 8)
  panels(door, 0, -0.34, 4.841, 0, 6.72, 0x57362e)
  glazing(g, door, 0, -0.463, 4.324, 0.094, 2.778, 4, white, true)
  door.box(0, 2.882, -2.214, 5.194, 0.236, 4.637, white)
  const f = wall(g, b, 9)
  f.sign(225, 0, 6.119, -0.277, 13.614, 0.965)
  const end = wall(g, b, 10)
  end.sign(225, 0, 6.119, -0.277, 13.802, 0.954)
}

function pads(g: Batch, b: Building, h: number) {
  const id = b.id
  if (id === 140356004) {
    for (const i of [1, 2, 3]) {
      const f = wall(g, b, i)
      panels(f, 0, -0.113, f.w, 2.795, 5.161, 0x765746)
      f.box(-1.573, 4.824, -0.272, 9.735, 3.411, 0.322, 0xc0936a, types.brick)
      f.box(-1.573, 6.545, -0.267, 9.843, 0.248, 0.533, iron)
      glazing(g, f, -1.557, -0.206, 9.279, 0.288, 2.894, 7, iron, true)
      f.sign(220, -1.573, 5.066, -0.457, 8.284, 1.317)
      awning(g, f, -1.553, 2.781, 9.571, 0.857)
      for (let j = -3; j <= 3; j++)
        g.rod(f.p(-1.557 + j * 1.316, 2.766, -0.887), f.p(-1.557 + j * 1.316, 3.606, -0.148), 0.059, iron, 4)
    }
    return
  }
  if (id === 140356009) {
    const front = wall(g, b, 7)
    panels(front, 0, -0.179, front.w, 0.166, 5.558, 0x605649)
    for (let j = -2; j <= 2; j++) shop(g, front, j * 6.672, 6.425, 5.45, 0)
    front.sign(221, 0, 4.457, -0.355, 10.876, 1.422)
    const corner = wall(g, b, 2)
    corner.box(0, 4.02, -0.218, 6.3, 8.075, 0.613, 0x4b413c)
    glazing(g, corner, 0, -0.568, 5.941, 0.234, 3.235, 4, iron, true)
    for (const s of sides)
      for (let i = 0; i < 8; i++) {
        const p = (j: number) =>
          corner.p(s * 0.719 + 0.719 * cos((j * Math.PI) / 8), 4.837 + 2.004 * sin((j * Math.PI) / 8), -0.642)
        g.rod(p(i), p(i + 1), 0.124, 0xffcb1c, 5)
      }
    return
  }
  // Unit widths follow the entrances on the strip facing the parking court.
  const strip = (i: number, n: number, signs: number[]) => {
    const f = wall(g, b, i)
    for (let j = 0; j < n; j++)
      shop(g, f, f.w * ((j + 0.5) / n - 0.5), f.w / n - 0.102, Math.min(5.715, h), signs[j] ?? 0)
    if (h < 6) awning(g, f, 0, 2.756, f.w - 0.141, 0.914, [0x483632, 0x944436, 0x3d4547][id % 3])
  }
  switch (id) {
    case 32916688:
      strip(1, 2, [49, 0])
      break
    case 255431645:
      strip(1, 2, [224, 0])
      break
    case 32916745:
      strip(1, 1, [223])
      strip(3, 1, [223])
      break
    case 33794010:
      strip(5, 4, [])
      strip(6, 3, [228])
      break
    case 33794011:
      strip(3, 5, [230])
      break
    case 32916684:
      strip(5, 8, [])
      break
    case 57872833:
      strip(10, 5, [231])
      strip(3, 5, [])
      break
    case 172946139:
      strip(3, 5, [])
      break
    case 140356005:
      strip(0, 3, [])
      break
    case 140356006:
      strip(0, 9, [])
      break
    case 140356008:
      strip(4, 4, [])
      break
    case 8000010319428:
      strip(2, 4, [])
      break
  }
}

function shops(g: Batch, world: World) {
  for (const b of world.city.buildings) {
    const h = heights.get(b.id)
    if (!h) continue
    const x = b.p.reduce((v, p) => v + p[0] / b.p.length, 0),
      z = b.p.reduce((v, p) => v + p[1] / b.p.length, 0)
    const start = g.positions.length
    const center = b.id === 138533548,
      professionalCentre = b.id === 32916795
    const base = center ? 4.421 : h
    g.polygon(
      b,
      base,
      professionalCentre ? 0x9b5240 : b.id === 32916682 ? 0xbcad9c : b.id === 140356007 ? 0xa83c32 : 0xaf7359,
      types.brick,
      -0.16,
      0xa7a69e,
    )
    world.obstacle({ ...b, height: h })
    if (!center) {
      g.polygon(b, h + 0.084, stone, types.panel, h - 0.166, 0xb8b5ad)
      mechanical(g, b, h + 0.097, b.id)
    }
    if (center) mall(g, b)
    else if (professionalCentre) professional(g, b)
    else if (b.id === 140356007) fitness(g, b)
    else if (b.id === 391248748) pharmacy(g, b)
    else if (b.id === 32916682) canadianTire(g, b)
    else pads(g, b, h)
    g.foundation(start, x, z)
  }
}

// The loop is OSM way 144866360. The stops are on the outside of this
// one-way road. Keep its centreline and the mapped public footway clear.
function shelter(g: Batch, x: number, z: number, yaw: number) {
  const first = g.positions.length
  const f = facade(g, x, z, yaw)
  for (const s of sides) {
    for (const v of [-0.662, 0.679]) f.box(s * 2.158, 1.232, v, 0.078, 2.411, 0.089, iron)
    f.box(s * 2.158, 2.372, 0, 0.101, 0.148, 1.592, iron)
    f.box(s * 2.158, 1.146, 0, 0.089, 0.052, 1.473, 0xdb782f)
  }
  for (let j = -1; j <= 1; j++) f.box(j * 1.393, 1.194, 0.688, 0.092, 2.208, 0.086, silver)
  f.box(0, 1.14, 0.683, 4.27, 0.068, 0.099, 0xdb782f)
  f.box(0, 2.381, -0.802, 4.615, 0.158, 0.243, iron)
  f.box(0, 2.381, 0.793, 4.615, 0.158, 0.243, iron)
  for (let i = 0; i < 6; i++) {
    const p = (a: number, j: number) => {
      const v = (i + j - 3) * 0.29
      return f.p(a, 2.688 - v * v * 0.361, v)
    }
    g.quad(p(-2.347, 0), p(2.347, 0), p(2.347, 1), p(-2.347, 1), 0x586566)
  }
  f.box(-2.119, 1.238, 0, 0.153, 2.087, 1.287, iron)
  f.box(-2, 1.233, 0, 0.098, 1.872, 1.193, glass, types.smoked)
  f.sign(33, 1.361, 2.413, -0.991, 1.134, 0.251)
  const [a, , b] = f.p(0.203, 0, 0.187)
  bench(g, a, b, yaw)
  g.foundation(first, x, z)
}
function platform(g: Batch, x: number, z: number, yaw: number, index: number) {
  const start = g.positions.length
  const { box, p, sign } = facade(g, x, z, yaw)
  g.cylinder(x, 0.05, z, 0.063, 3.661, silver, 7)
  box(0, 1.934, 0, 0.485, 0.858, 0.17, white)
  for (let j = 0; j < 7; j++) box(0, 2.182 - j * 0.082, -0.091, 0.348, 0.019, 0.018, iron)
  box(0, 2.398, 0, 0.486, 0.119, 0.193, 0xf27e37)
  box(0, 3.286, 0, 1.014, 0.777, 0.15, white)
  sign(33, -0.172, 3.51, -0.127, 0.607, 0.228)
  box(-0.136, 3.196, -0.096, 0.568, 0.237, 0.046, 0x415767)
  // A through J occupy individual cells of the terminal's existing atlas.
  box(0.292, 3.289, -0.086, 0.366, 0.616, 0.07, 0x413a32)
  const at = g.uv.length
  g.quad(
    p(0.118, 3.086, -0.133),
    p(0.47, 3.086, -0.133),
    p(0.47, 3.503, -0.133),
    p(0.118, 3.503, -0.133),
    41 << 16,
    types.sign,
    1 / 16,
    1,
  )
  for (let j = at; j < g.uv.length; j += 2) g.uv[j] += index / 16
  g.foundation(start, x, z)
}
function loop(g: Batch, world: World) {
  const road: Point[] = [
    [-6499.5, 6806.5],
    [-6515, 6789.5],
    [-6531, 6774],
    [-6550.5, 6752.5],
    [-6557, 6742],
    [-6553.5, 6730.5],
    [-6543.5, 6721.5],
    [-6535.5, 6720],
    [-6528, 6720.5],
    [-6517.5, 6728.5],
    [-6511, 6740.5],
    [-6505.5, 6756],
    [-6503.5, 6785],
    [-6499.5, 6806.5],
  ]
  g.polygon(
    {
      p: [
        [-6569.741, 6740.36],
        [-6556.817, 6711.311],
        [-6535.267, 6708.363],
        [-6515.159, 6708.662],
        [-6496.375, 6732.452],
        [-6488.5, 6803.109],
        [-6509.2, 6811.529],
        [-6535.681, 6792.913],
        [-6561.018, 6759.203],
      ],
    },
    0.061,
    0xbbbab4,
    types.concrete,
  )
  g.path(road, 12.166, 0.098, 0xe3b632, types.lines)
  g.path(road, 11.562, 0.112, asphalt, types.road)
  // The island is bounded by the two ranks of platforms.
  g.polygon(
    {
      p: [
        [-6512.553, 6779.013],
        [-6545.731, 6748.181],
        [-6548.496, 6741.912],
        [-6546.767, 6735.116],
        [-6536.442, 6729.567],
        [-6528.823, 6729.678],
        [-6519.031, 6742.567],
        [-6515.409, 6755.981],
      ],
    },
    0.077,
    0x938d80,
    types.concrete,
  )
  for (const [x, z] of [
    [-6534.371, 6790.671],
    [-6519.581, 6799.29],
    [-6517.26, 6799.23],
  ])
    bench(g, x, z, -0.765)
  for (const [x, z, yaw] of [
    [-6528.3, 6787.92, -0.789],
    [-6553.56, 6762.11, -0.823],
    [-6554.62, 6717.96, -2.49],
    [-6511.7, 6720.32, 2.194],
    [-6495.85, 6756.8, 1.632],
    [-6493.7, 6789.46, 1.783],
  ])
    shelter(g, x, z, yaw)
  // A drop-off, B Terragar and C through J per the MiWay platform plan.
  const posts = [
    [-6515.07, 6797.8, -0.831],
    [-6529.737, 6782.985, -0.83],
    [-6544.02, 6772.29, -0.812],
    [-6556.11, 6755.96, -0.822],
    [-6559.32, 6729.86, -2.417],
    [-6551.08, 6717.71, -2.489],
    [-6524.57, 6714.28, 2.896],
    [-6505.54, 6734.99, 2.174],
    [-6499.45, 6757.66, 1.634],
    [-6491.95, 6797.33, 1.793],
  ]
  for (const [j, [x, z, yaw]] of posts.entries()) platform(g, x, z, yaw, j)
  for (const [x, z, yaw, route] of [
    [-6522.75, 6787.354, 0.809, 227],
    [-6498.112, 6792.42, -2.931, 232],
  ]) {
    const start = g.positions.length
    bus(g, world, x, z, yaw, route)
    const f = facade(g, x, z, yaw),
      [vx, , vz] = f.p(1.34, 0, -4.209)
    facade(g, vx, vz, yaw - halfPi).sign(route, 0, 2.179, -0.018, 1.829, 0.284)
    for (let j = 0; j < 5; j++) {
      const v = (j - 2) * 1.496
      f.box(1.312, 1.269, v, 0.052, 0.061, 1.321, 0x859197)
      f.box(1.328, 2.055, v, 0.054, 0.036, 1.439, 0x141f28)
      f.box(1.337, 1.873, v + 0.648, 0.057, 1.182, 0.064, 0x16232d)
    }
    for (const v of [-5.512, -1.118, 4.03, 5.283]) {
      f.box(1.342, 0.476, v, 0.037, 0.09, 0.183, 0xff961e)
      f.box(1.328, 2.876, v, 0.033, 0.071, 0.124, 0xffb453)
    }
    g.foundation(start, x, z)
  }
  for (const d of sides)
    g.ground(-6499.227, 6807.466 + d * 1.516, 11.647, 0.199, 0.14, white, types.lines, 0.082)
  g.ground(-6499.52, 6804.018, 5.376, 0.475, 0.142, white, types.lines, 0.082)
  g.path(
    [
      [-6499.5, 6808.81],
      [-6498.15, 6825],
      [-6492.17, 6901.94],
    ],
    8.088,
    0.088,
    asphalt,
    types.road,
  )
  const sign = facade(g, -6492.037, 6811.735, Math.PI + 0.074)
  sign.box(0, 1.079, 0, 4.851, 2.298, 0.361, charcoal)
  sign.sign(226, 0, 1.776, -0.247, 4.711, 0.609)
  sign.sign(33, -1.285, 1.139, -0.201, 1.643, 0.405)
  sign.sign(75, 1.057, 1.139, -0.201, 2.411, 0.367)
  for (const x of [-6517.02, -6521.207, -6530.85]) {
    g.ground(x, 6813.618, 3.081, 5.385, 0.057, 0x326090, types.lines, 0.076)
    g.ground(x, 6813.618, 2.755, 5.016, 0.069, 0x53616a, types.road, 0.076)
  }
  for (const [x, z] of [
    [-6515.155, 6804.168],
    [-6520.749, 6803.805],
    [-6553.062, 6766.416],
    [-6489.011, 6792.445],
    [-6506.42, 6729.882],
  ]) {
    const start = g.positions.length
    tree(g, x, z, x < -6520 ? 6.627 : 7.832, Math.floor(-x), false, false)
    g.foundation(start, x, z)
  }
  // Camera mast and entrance-area bike racks, east of the Metro doors.
  g.cylinder(-6496.43, 0.071, 6745.26, 0.112, 10.697, silver, 7, 0.074)
  g.cylinder(-6496.43, 10.671, 6745.26, 0.296, 0.219, white, 8)
  g.ball(-6496.43, 10.594, 6745.26, 0.184, 0.204, 0.181, iron, 6, 4)
  for (let i = 0; i < 6; i++) {
    const x = -6546.823 + i * 0.511,
      z = 6797.968
    g.rod([x, 0.129, z], [x, 0.974, z], 0.032, iron, 5)
    g.rod([x, 0.974, z], [x, 0.974, z + 0.695], 0.032, iron, 5)
    g.rod([x, 0.974, z + 0.695], [x, 0.129, z + 0.695], 0.032, iron, 5)
  }
}

// Paired cylindrical heads shown in Ian Muttoo's "Lit (4390890971)".
function lights(g: Batch, x: number, z: number) {
  const start = g.positions.length
  g.cylinder(x, 0, z, 0.266, 0.786, 0xaaaa9e, 8, 0.228)
  g.cylinder(x, 0.661, z, 0.121, 10.98, silver, 8, 0.076)
  g.rod([x - 1.096, 11.518, z], [x + 1.096, 11.518, z], 0.062, silver, 5)
  for (const s of sides) {
    g.cylinder(x + s * 1.141, 11.209, z, 0.393, 0.389, white, 10, 0.359)
    g.cylinder(x + s * 1.141, 11.151, z, 0.329, 0.067, 0xfff1c7, 10, 0.323, types.glow)
  }
  g.foundation(start, x, z)
}
function forecourt(g: Batch, world: World) {
  const lamps: Point[] = [
    [-6809.68, 6500.61],
    [-6678.73, 6536.63],
    [-6647.15, 6632.28],
    [-6697.82, 6635.45],
    [-6790.76, 6641.33],
    [-6692.92, 6687.38],
    [-6729.81, 6692.63],
    [-6564.42, 6730.32],
    [-6690.24, 6740.03],
    [-6736.74, 6742.78],
    [-6686.01, 6797.33],
    [-6732.81, 6800.68],
    [-6521.98, 6841.68],
    [-6682.71, 6849.14],
    [-6726.88, 6852.86],
    [-6518.74, 6889.73],
    [-6677.75, 6903.9],
    [-6602.79, 6904.43],
  ]
  for (const [x, z] of lamps) {
    lights(g, x, z)
    if (!world.onRoad(x, z, 1.09)) {
      g.ground(x, z, 2.218, 3.38, 0.047, 0xbeb9af, types.concrete, 0.081)
      g.ground(x, z, 1.861, 2.973, 0.062, 0x807764, types.lawn, 0.081)
      world.block(x, z, 0.361, 0.361, 11.822)
    }
  }
  // Planted dividing strip between the drive-through lanes and the mall.
  for (let j = 0; j < 8; j++) {
    const x = -6660.515 - j * 11.238,
      z = 6676.266 + j * 0.744
    if (world.onRoad(x, z, 1.338)) continue
    g.ground(x, z, 8.846, 2.233, 0.054, stone, types.concrete, 0.067)
    g.ground(x, z, 8.424, 1.881, 0.069, 0x828049, types.lawn, 0.067)
    tree(g, x, z, 3.914, 551 + j, false, false)
    world.block(x, z, 0.317, 0.317, 4.181)
  }
  const entrances: Point[] = [
    [-6621.04, 6808.34],
    [-6629.34, 6750.12],
    [-6554.83, 6803.4],
    [-6755.97, 6782.74],
    [-6754.8, 6794.95],
  ]
  for (const [i, [x, z]] of entrances.entries()) {
    const a = i === 1 ? 0.831 : i >= 2 ? -1.506 : 1.668
    const f = facade(g, x, z, a)
    for (const d of sides)
      for (let j = 0; j < 3; j++) {
        const u = d * (3.148 + j * 1.036)
        g.cylinder(...f.p(u, 0.091, -2.545), 0.076, 1.109, 0xe7bf37, 7)
      }
  }
  for (const [x, z, a, w] of [
    [-6637.731, 6811.746, 1.769, 9.203],
    [-6641.247, 6745.224, 0.807, 8.334],
    [-6749.24, 6790.15, -1.5, 8.614],
    [-6636.591, 6643.488, 1.64, 8.771],
  ]) {
    const f = facade(g, x, z, a)
    for (let j = -4; j <= 4; j++) {
      const [a1, , b1] = f.p(0, 0, (j * w) / 10)
      g.ground(a1, b1, 3.084, 0.423, 0.074, white, types.lines, a)
    }
  }
  planter(g, -6632.651, 6802.253, 2.456, 1.031, 77)
  planter(g, -6627.237, 6821.175, 2.094, 1.025, 351)
}
export function meadowvaleTown(g: Batch, world: World) {
  shops(g, world)
  loop(g, world)
  forecourt(g, world)
}
