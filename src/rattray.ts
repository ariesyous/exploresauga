// Pedestrian Waterfront Trail through Rattray Marsh, then the western
// beaches of Jack Darling Memorial Park. All paths remain in the OSM layer
// for the map. Timber surfaces are provided by the collision spans.
import { facade } from './architecture.ts'
import { type Batch, types, sin, cos, tint, tau } from './geometry.ts'
import { riprap } from './port-waterfront.ts'
import { tree } from './props.ts'
import { rattrayGrove, willow } from './rattray-canopy.ts'
import { rattrayRoad } from './rattray-bridges.ts'
import { playground, shoreFurniture } from './rattray-park.ts'
import { random } from './spatial.ts'
import type { World } from './world.ts'
export { rattrayTrees } from './rattray-canopy.ts'
export { jackDarling, jackDarlingBuildings } from './rattray-park.ts'

const forest = 0x324e39,
  oak = 0x8d7256,
  lichen = 0xb5a583

function sign(g: Batch, x: number, z: number, yaw: number, id: number, low = 0) {
  const first = g.positions.length,
    f = facade(g, x, z, yaw)
  if (id === 448) {
    for (const u of [-0.956, 0.956]) f.box(u, 1.124, 0, 0.136, 2.248, 0.136, oak)
    f.box(0, 1.443, 0, 1.788, 1.546, 0.136, forest)
    f.box(0, 1.189, -0.098, 1.626, 0.863, 0.075, 0xdfd9c2)
    f.sign(id, 0, 1.9, -0.193, 1.7, 0.439)
    const { p } = f
    // Simplified trail diagram on the information panel at station 5.
    const line = (u: number, h: number, v: number, k: number, c: number) =>
      g.rod(p(u, h, -0.148), p(v, k, -0.148), 0.013, c, 4)
    const map = [
      [0.675, 1.474],
      [0.303, 1.431],
      [0.146, 1.344],
      [-0.453, 1.32],
      [-0.738, 1.123],
    ]
    for (let j = 1; j < map.length; j++) line(map[j - 1][0], map[j - 1][1], map[j][0], map[j][1], forest)
    line(0.146, 1.344, 0.071, 1.074, 0x8d581c)
    line(0.071, 1.074, -0.317, 1.043, 0x8d581c)
    line(-0.317, 1.043, -0.453, 1.32, 0x8d581c)
    line(0.778, 1.269, 0.303, 1.251, 0x367c9c)
    line(0.303, 1.251, -0.493, 0.782, 0x367c9c)
    f.box(0, 2.259, 0, 2.215, 0.119, 0.321, 0x725c43)
  } else {
    f.box(0, 0.957, 0, 0.162, 1.914, 0.162, oak)
    f.sign(id, 0, 1.61, -0.182, 1.254, 0.257)
    if (low) f.sign(low, 0, 1.261, -0.182, 1.254, 0.257)
  }
  g.foundation(first, x, z)
}

function channel(g: Batch) {
  const rand = random(7719)
  // Channel-side reeds. Narrow multi-stem clumps at the water margin
  // leave open water in front of the Sheridan Creek lookout.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 74; i++) {
      const z = -7302 - i * 0.243
      const x = -3961.619 + 0.004 * (z + 7308) ** 2 + s * (2.672 + rand() * 0.944)
      for (let j = 0; j < 5; j++) {
        const a = x + rand() * 0.997 - 0.472,
          b = z + rand() * 0.23
        const h = 0.473 + rand() * 0.689
        const d = rand() * 0.146 - 0.073
        const c = [0x738237, 0x90913f, 0x566e39, 0x485e27][j % 4]
        g.tri([a - 0.027, 0.005, b - 0.021], [a + 0.028, 0.005, b + 0.018], [a + d, h, b + 0.15 * rand()], c)
        g.tri(
          [a - 0.011, 0.005, b + 0.017],
          [a - 0.027, 0.005, b - 0.02],
          [a - 0.12, h * 0.68, b + 0.37],
          tint(c, 1.165),
        )
      }
    }
  }
  tree(g, -3957.31, -7312.86, 8.55, 6641, false, false)
  tree(g, -3965.92, -7310.67, 7.59, 7726, false, false)
  // Reeds on the inside of the bend. The high stems sit on the banks,
  // the lower, thin rushes mark the waterline below the deck.
  for (const side of [-1, 1])
    for (let j = 0; j < 52; j++) {
      const z = -7302.72 - j * 0.516,
        mid = -3961.71 + 0.00636 * (z + 7308) ** 2
      const x = mid + side * (3.55 + rand() * 2.86)
      for (let k = 0; k < 3; k++) {
        const t = rand() * tau,
          s = sin(t) * 1.184,
          c = cos(t) * 1.184
        const h = 0.928 + rand() * 0.958
        g.quad(
          [x - c, -0.099, z - s],
          [x + c, -0.099, z + s],
          [x + c, h, z + s],
          [x - c, h, z - s],
          tint(0x5c802a, 0.727 + rand() * 0.388),
          types.foliage,
        )
      }
    }
  // Preserve the creek opening between two surveyed, low willow stands.
  willow(g, -3968.28, -7326.47, 10.14, 915)
  willow(g, -3951.27, -7323.52, 12.96, 425)
  // The eastern tree line is interrupted at the low shingle beach.
  for (let j = 0; j < 25; j++) {
    const x = -3731.5 + j * 4.012,
      z = -7554.81 + 0.958 * (x + 3731.5)
    if (j % 6 === 2) tree(g, x, z, 4.67 + rand() * 4.96, 210 + j, false, false)
    for (let i = 0; i < 4; i++) {
      const v = z + (i - 1.5) * 2,
        a = x + 3.467 * rand()
      const s = 0.645 + rand() * 1.41
      g.quad([a - s, 0, v], [a + s, 0, v], [a + s, s * 1.5, v], [a - s, s * 1.5, v], 0x5d7927, types.foliage)
      g.quad([a, 0, v - s], [a, 0, v + s], [a, s * 1.5, v + s], [a, s * 1.5, v - s], 0x536c29, types.foliage)
    }
  }
}

function shingles(g: Batch) {
  const rand = random(1569)
  // OSM 1124573401 is the shingle bar separating the lagoon from the
  // lake. Preserve the opening at the outlet of Sheridan Creek.
  for (const [x, z, dx, dz] of [
    [-3861, -7686, 111, 102],
    [-3729, -7557, 121, 115],
    [-3486, -7330, 86, 69],
  ]) {
    for (let j = 0; j < 122; j++) {
      const t = rand(),
        u = t * dx + x - rand() * 3,
        v = t * dz + z + rand() * 2
      const a = rand() * tau,
        s = 0.08 + 0.23 * rand(),
        w = s * cos(a),
        d = s * sin(a)
      const c = tint(0x86796b, 0.84 + rand() * 0.456)
      g.tri([u - w, 0.016, v - d], [u + w, 0.016, v + d], [u - d * 0.36, s * 0.33, v + w * 0.36], c)
      g.tri(
        [u - w, 0.016, v - d],
        [u + w, 0.016, v + d],
        [u + d * 0.44, s * 0.31, v - w * 0.44],
        tint(c, 0.77),
      )
    }
  }
  // The rock fingers protect the little bays at Parkland and the two
  // larger beaches. Use low, irregular crowns so the paths see the lake.
  riprap(
    g,
    [
      [-3387, -7255],
      [-3366, -7272.7],
      [-3358, -7275.8],
      [-3354.6, -7271.9],
      [-3356, -7266.6],
      [-3366, -7254],
    ],
    1.43,
    3,
    1.55,
    400,
  )
  riprap(
    g,
    [
      [-3192.4, -7109],
      [-3185, -7108.6],
      [-3162, -7122.6],
      [-3155, -7125.1],
      [-3147, -7124.3],
      [-3144, -7117],
      [-3142.2, -7108.6],
      [-3150.3, -7083.5],
    ],
    1.66,
    2,
    1.31,
    7107,
  )
  riprap(
    g,
    [
      [-3150.3, -7083.5],
      [-3149.5, -7072.7],
      [-3142, -7065.3],
      [-3130.5, -7059.5],
    ],
    1.1,
    2,
    1.039,
    416,
  )
  riprap(
    g,
    [
      [-3071, -7014],
      [-3060, -7013.4],
      [-3056, -7010.6],
      [-3047, -7001.4],
      [-3039, -6995.9],
    ],
    1.53,
    2,
    1.74,
    112,
  )
  // Rock on the west beach below the bench. The timber there faces the
  // small armoured point at the end of Parkland Avenue's walking path.
  g.ball(-3368.56, 0.217, -7238.845, 0.513, 0.444, 0.597, 0x8e887f, 5, 3, types.concrete)
  // Narrow sand coves and a strip of darker damp gravel along the mapped
  // shore. These are the summer waterline approximations in the photos.
  g.polygon(
    {
      p: [
        [-3148, -7072.5],
        [-3137, -7062.5],
        [-3117, -7055],
        [-3097.5, -7034.5],
        [-3071, -7014.5],
        [-3061.5, -7014],
        [-3065, -7003.6],
        [-3073, -7004],
        [-3082, -7008],
        [-3103, -7028],
        [-3119, -7046.5],
        [-3133, -7053],
        [-3147, -7065.5],
      ],
    },
    -0.037,
    0xdcc79c,
    types.concrete,
  )
  g.polygon(
    {
      p: [
        [-3365.5, -7254],
        [-3358.5, -7239.5],
        [-3350.5, -7231.5],
        [-3308.5, -7196],
        [-3276.5, -7162],
        [-3243.5, -7134.5],
        [-3233, -7128.5],
        [-3208.5, -7111],
        [-3193.5, -7110],
        [-3198, -7106],
        [-3208, -7103],
        [-3224, -7108],
        [-3242, -7125],
        [-3273, -7144],
        [-3309, -7186],
        [-3326, -7199],
        [-3341, -7214],
        [-3367, -7226],
        [-3383, -7239],
        [-3391, -7241],
        [-3386, -7256],
        [-3366, -7275],
        [-3358, -7277],
        [-3354, -7267],
      ],
    },
    -0.035,
    0xceba98,
    types.concrete,
  )
  g.path(
    [
      [-3146, -7071],
      [-3137, -7062.5],
      [-3117, -7055],
      [-3097.5, -7034.5],
      [-3071, -7014.5],
    ],
    2.44,
    -0.026,
    0xaf9d80,
    types.concrete,
  )
  g.path(
    [
      [-3365.5, -7254],
      [-3358.5, -7239.5],
      [-3350.5, -7231.5],
      [-3308.5, -7196],
      [-3276.5, -7162],
      [-3243.5, -7134.5],
    ],
    1.644,
    -0.026,
    0xb29b77,
    types.concrete,
  )
  riprap(
    g,
    [
      [-3149.9, -7091.43],
      [-3146.61, -7092.01],
      [-3145.6, -7093.79],
      [-3144.47, -7098.43],
    ],
    1.21,
    2,
    1.19,
    181,
  )
  riprap(
    g,
    [
      [-3361.24, -7261.6],
      [-3367.51, -7258.4],
      [-3368.9, -7251.61],
      [-3366.67, -7249.12],
    ],
    1.36,
    3,
    1.374,
    513,
  )
  for (let j = 0; j < 199; j++) {
    const x = -3375.48 + rand() * 12.618,
      z = -7233.73 - rand() * 11.869,
      s = 0.01 + 0.118 * rand()
    const h = rand() * 0.038,
      c = tint(0x967f6b, rand() * 0.797 + 0.631)
    g.tri([x - s, -0.023, z], [x + s, -0.023, z - 0.047], [x, h, z + 0.061], c)
    if (j % 21 === 0)
      g.rod([x, -0.008, z], [x - 0.85 * rand(), 0.043, z + 0.41 * rand()], 0.031, 0x77543a, 5, 0.017)
  }
}

export function rattray(g: Batch, world: World) {
  rattrayGrove(g, world, 'marsh')
  // Crushed stone approaches, separately graded from the elevated deck.
  for (const r of world.city.roads) {
    if (r.kind === 'footway' && !rattrayRoad(r) && r.p.every(([x, z]) => x < -3460 && z < -7140))
      g.path(r.p, r.width + 0.117, 0.031, 0xb1a181, types.concrete)
  }
  sign(g, -3922.43, -7292.38, 0.258, 448)
  sign(g, -3902.88, -7298.31, -1.894, 449, 450)
  sign(g, -3808.81, -7297.08, 2.984, 448)
  sign(g, -3571.28, -7387.58, 1.171, 448)
  sign(g, -3628.79, -7430.063, -1.288, 450)
  channel(g)
  shingles(g)
  shoreFurniture(g, false)
  playground(g, -3382.31, -7201.97, 0.198, true)
  willow(g, -3138.22, -7054.31, 11.77, 5763)
  willow(g, -3078.23, -7001.88, 13.45, 12331)
  willow(g, -3109.61, -7036.5, 14.73, 1117)
  willow(g, -3092.88, -7018.74, 10.18, 1530)
  tree(g, -3377.25, -7248, 12.62, 401, false, false)
  tree(g, -3379.27, -7245.22, 9.61, 414, false, false)
}
