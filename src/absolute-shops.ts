import { type Batch, type V, types, tint } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import { elevation } from './terrain.ts'
import { type World, random } from './world.ts'
import { pane } from './mall-glass.ts'

const metal = 0x333b41,
  stone = 0xdfdbce,
  fascia = 0xb9a991
const yaw = Math.PI / 2 + 0.077
const length = 81.6
const origin: [number, number] = [919.35, 63.8]
const roofLevel = 157.12
const deck = roofLevel - 150 - elevation(...origin)
type Local = ReturnType<typeof facade>

// The two upper floors share one roof datum. The store entrances below
// step with the sidewalk, which rises about 1.2 m along the frontage.
function upperFloors(g: Batch, glass: Batch | undefined, f: Local) {
  const { box, p } = f
  const first = g.positions.length,
    firstGlass = glass?.positions.length ?? 0
  const r = random(4033)
  const y = deck - 8.47
  const half = length / 2
  const width = length / 10
  // Wrap the two projecting balconies around both ends as in the view
  // north from Burnhamthorpe, leaving pale returns against the towers.
  box(0, y + 3.97, 5.06, length, 8.02, 6.32, 0x83959c, types.smoked)
  for (const side of [-1, 1]) {
    box(side * (half - 0.11), y + 4.04, 6.53, 0.34, 8.05, 3.69, stone, types.panel)
    box(side * (half - 0.018), y + 3.93, 3.18, 0.1, 7.86, 3.26, 0x84a4af, types.window)
  }
  for (const floor of [0, 1]) {
    const base = y + floor * 3.67
    box(0, base - 0.15, 3.54, length + 3.76, 0.29, 9.45, 0x72685e, types.plaster)
    box(0, base - 0.065, 3.54, length + 3.85, 0.194, 9.55, fascia, types.plaster)
    box(0, base + 0.034, -1.12, length + 3.72, 0.07, 0.088, metal)
    const railing = (a: V, b: V, c: V, d: V) => pane(glass, [a, b, c, d], 0x9fc1bc)
    railing(
      p(-half - 1.84, base, -1.12),
      p(half + 1.84, base, -1.12),
      p(half + 1.84, base + 1.21, -1.12),
      p(-half - 1.84, base + 1.21, -1.12),
    )
    box(0, base + 1.21, -1.12, length + 3.77, 0.052, 0.069, metal)
    for (let j = 0; j <= 58; j++)
      box((j / 58 - 0.5) * (length + 3.68), base + 0.615, -1.12, 0.035, 1.19, 0.041, metal)
    for (const side of [-1, 1]) {
      const end = side * (half + 1.84)
      railing(p(end, base, -1.12), p(end, base, 7.8), p(end, base + 1.21, 7.8), p(end, base + 1.21, -1.12))
      box(end, base + 1.21, 3.36, 0.064, 0.049, 8.98, metal)
      for (let i = 0; i <= 6; i++) box(end, base + 0.6, -1.12 + i * 1.48, 0.043, 1.22, 0.046, metal)
    }
    for (let j = 0; j < 10; j++) {
      const u = (j - 4.5) * width
      // Deep window reveals, different blinds and individual patio dividers.
      box(u, base + 1.66, 1.32, width - 0.18, 3.34, 0.38, 0x344755)
      for (let i = 0; i < 6; i++) {
        const x = u + ((i - 2.5) * width) / 6
        const c = r() < 0.32 ? 0xd1d7d3 : tint(0x8baabd, 0.78 + 0.32 * r())
        g.quad(
          p(x - 0.679, base + 0.12, 1.09),
          p(x + 0.679, base + 0.12, 1.09),
          p(x + 0.679, base + 3.34, 1.09),
          p(x - 0.679, base + 3.34, 1.09),
          c,
          types.smoked,
          1.55,
          2,
        )
        box(x - 0.68, base + 1.68, 1.04, 0.061, 3.38, 0.11, metal)
        if (r() < 0.43) box(x, base + 2.64, 1.01, 1.27, 0.047, 0.06, silver)
      }
      if (j > 0) {
        const u0 = u - width / 2
        box(u0, base + 1.76, 0.042, 0.295, 3.51, 2.32, stone)
        box(u0, base + 1.76, -1.13, 0.32, 3.5, 0.102, 0xf1eee7)
      }
      if (r() < 0.62) {
        const x = u - 2.8 + 3.5 * r()
        box(x, base + 0.31, -0.28, 1.16, 0.62, 0.54, 0x66594d, types.plaster)
        for (const dx of [-0.34, 0, 0.34])
          g.ball(...p(x + dx, base + 0.74, -0.28), 0.29, 0.36 + r() * 0.45, 0.285, 0x465933, 6, 4)
      } else {
        box(u + 0.64, base + 0.72, -0.16, 0.77, 0.072, 0.77, 0xae927b)
        box(u + 0.64, base + 0.35, -0.16, 0.084, 0.7, 0.084, metal)
        for (const side of [-1, 1]) {
          box(u + 0.64 + side * 0.81, base + 0.43, -0.16, 0.54, 0.11, 0.51, 0x7d6151)
          box(u + 0.64 + side * 1.05, base + 0.65, -0.16, 0.068, 0.58, 0.51, 0x76584f)
          box(u + 0.64 + side * 0.81, base + 0.22, -0.16, 0.091, 0.42, 0.082, metal)
        }
      }
    }
  }
  // Light panelled parapet with a dark inset, coping and flat membrane roof.
  box(0, deck - 0.63, 4.53, length + 0.3, 1.26, 7.61, stone, types.panel)
  box(0, deck - 0.81, 0.705, length + 0.38, 0.082, 0.076, 0x9a9081)
  box(0, deck + 0.018, 4.51, length - 0.46, 0.038, 6.93, 0x82847e, types.roofing)
  for (const v of [0.73, 8.22]) box(0, deck + 0.13, v, length + 0.34, 0.26, 0.26, stone)
  for (let i = 0; i < 11; i++) {
    const u = (i - 5) * width
    box(u, deck - 0.31, 0.53, 0.199, 1.38, 0.68, stone)
    if (i && i < 10) box(u, deck + 0.09, 3.26, 0.102, 0.19, 5.32, 0xb2ae9f)
  }
  for (const u of [-29.1, -26, 14, 32]) {
    box(u, deck + 0.44, 6.17, 2.1, 0.88, 1.48, 0x918f88, types.panel)
    for (let j = 0; j < 5; j++) box(u, deck + 0.26 + j * 0.101, 5.406, 1.8, 0.054, 0.064, metal)
  }
  g.foundation(first, ...origin)
  glass?.foundation(firstGlass, ...origin)
}

function storefront(
  g: Batch,
  glass: Batch | undefined,
  f: Local,
  u: number,
  w: number,
  id: number,
  unit: number,
) {
  const { box, p, sign } = f
  const first = g.positions.length,
    firstGlass = glass?.positions.length ?? 0
  const [x, , z] = p(u, 0, 0)
  const high = roofLevel - 150 - elevation(x, z) - 8.47
  const door = u - w / 2 + 1.58
  const frame = unit === 0 ? 0x202931 : 0x4b555c
  const clear = (a: number, b: number, bottom: number, top: number, v: number) => {
    pane(glass, [p(a, bottom, v), p(b, bottom, v), p(b, top, v), p(a, top, v)], 0x99b8b7)
  }
  // The glazing opens onto a shallow display zone with its own lighting,
  // partitions and door recesses. The long overhang casts a dark soffit.
  box(u, high / 2, 4.88, w, high, 6.69, 0x303737, types.plaster)
  box(u, high - 0.37, 0.54, w, 0.17, 3.12, 0x41423f)
  box(u, high / 2, 1.47, w - 0.14, high - 0.65, 0.095, unit % 2 ? 0x625c52 : 0x595957, types.panel)
  for (const side of [-1, 1])
    box(u + side * (w / 2 - 0.11), high / 2, 0.87, 0.24, high, 1.62, 0xaea99f, types.panel)
  const cuts = [u - w / 2 + 0.12, door - 0.62, door + 0.62]
  const n = Math.ceil((w - 2.4) / 1.49)
  for (let i = 1; i <= n; i++) cuts.push(door + 0.62 + (i * (w - 2.32)) / n)
  for (let j = 1; j < cuts.length; j++) {
    const a = cuts[j - 1],
      b = cuts[j]
    const mid = (a + b) * 0.5
    const v = j === 2 ? 0.4 : 0.125
    clear(a, b, 0.13, high - 0.45, v)
    box(a, high * 0.49, v, 0.071, high - 0.21, 0.15, frame)
    box(mid, 2.67, v, b - a, 0.079, 0.13, frame)
    box(mid, high - 0.61, v, b - a, 0.087, 0.12, frame)
    box(mid, 0.136, v, b - a, 0.21, 0.17, metal)
    if (j === 2) {
      box(mid, 2.48, 0.39, 1.22, 0.082, 0.15, frame)
      for (const q of [a, b]) box(q, 1.47, 0.245, 0.11, 2.93, 0.4, metal)
      box(mid + 0.38, 1.27, 0.276, 0.047, 0.76, 0.053, silver)
      for (const y of [0.92, 1.61]) box(mid + 0.38, y, 0.334, 0.046, 0.057, 0.14, silver)
      sign(77, mid, 2.24, 0.296, 0.7, 0.26)
      box(mid, 1.66, 0.377, 0.35, 0.21, 0.021, 0xeff4f0)
    } else if (j > 2) {
      if (id === 80) {
        // Produce bins and shelving behind the market glass.
        const colors = [0xc89b32, 0xb2482a, 0x8c9a47, 0xe0bc56, 0x798640]
        for (let i = 0; i < 3; i++) {
          box(mid, 0.45 + i * 0.43, 0.92, b - a - 0.06, 0.24, 0.69, 0x846045, types.plaster)
          for (let q = -2; q <= 2; q++)
            g.ball(
              ...p(mid + q * 0.219, 0.624 + i * 0.43, 0.62),
              0.122,
              0.122,
              0.144,
              colors[(j + i) % 5],
              5,
              3,
            )
        }
      } else if (id === 78 || id === 79 || id === 82) {
        box(mid, 1.19, v + 0.023, b - a - 0.08, 1.53, 0.025, 0xb8ced2)
        box(mid, 1.65, v - 0.014, b - a - 0.08, 0.12, 0.029, id === 82 ? 0x1674ac : 0x266390)
        for (let i = 0; i < 3; i++)
          box(mid, 1.13 + i * 0.1, v - 0.01, 0.71 - 0.095 * i, 0.023, 0.02, 0xe5e7df)
      } else {
        box(mid, 0.59, 0.96, b - a - 0.16, 1.16, 0.46, 0x73695c, types.panel)
        for (let k = 0; k < 3; k++) box(mid, 1.26 + k * 0.52, 0.92, b - a - 0.2, 0.061, 0.56, 0xb8ac99)
      }
      box(mid, high - 0.54, 0.88, b - a - 0.35, 0.09, 0.13, 0xffedbf, types.glow)
    }
  }
  // Shadow boxes, projecting tenant panels and the stainless canopy edge.
  box(u, high - 1.024, -0.023, w - 0.14, 0.96, 0.186, metal)
  if (id) {
    const size = Math.min(w - 0.75, id === 77 ? 2.6 : id === 80 ? 8.45 : 7.31)
    sign(id, u, high - 0.992, -0.267, size, 0.73)
  }
  box(u, high - 1.71, -0.314, w - 0.14, 0.146, 0.88, 0x54616a)
  box(u, high - 1.68, -0.756, w - 0.14, 0.076, 0.07, 0xbcc4c6)
  box(u, high - 1.79, -0.48, w - 0.53, 0.035, 0.056, 0xe3d8b5, types.glow)
  g.foundation(first, x, z)
  glass?.foundation(firstGlass, x, z)
}

export function absoluteShops(g: Batch, world: World, glass?: Batch) {
  const f = facade(g, ...origin, yaw)
  const footprint = world.city.buildings.find((b) => b.id === 57827130)!
  world.obstacle({ ...footprint, height: deck + 0.61 })
  const { p, box } = f
  const q = (u: number, v: number): [number, number] => {
    const [x, , z] = p(u, 0, v)
    return [x, z]
  }
  world.obstacle({
    p: [q(-42.72, -1.24), q(42.72, -1.24), q(42.72, 8.3), q(-42.72, 8.3)],
    minHeight: 4.45,
    height: deck + 0.62,
  })
  g.polygon({ p: [q(-44, -5.28), q(44, -5.28), q(44, 0.69), q(-44, 0.69)] }, 0.054, 0xaca79c, types.paving)
  upperFloors(g, glass, f)
  // Unit 1 faces Absolute Avenue. Tenant order and widths further along
  // the block are estimates from the OSM address and shop locations.
  const shops = [
    [-40.8, -34, 79],
    [-34, -23, 78],
    [-23, -15, 81],
    [-15, -6, 0],
    [-6, 1, 77],
    [1, 12, 0],
    [12, 29, 80],
    [29, 40.8, 82],
  ]
  for (const [j, [a, b, id]] of shops.entries()) storefront(g, glass, f, (a + b) / 2, b - a, id, j)
  for (const side of [-1, 1]) {
    const first = g.positions.length
    const u = side * 40.8
    const [x, z] = q(u, 0)
    const h = roofLevel - 150 - elevation(x, z) - 8.53
    box(u, h / 2, 4.11, 0.22, h, 8.18, 0x89a6ab, types.curtain)
    for (const v of [0.11, 2, 4, 6, 8.1]) box(u + 0.14 * side, h / 2, v, 0.15, h, 0.14, metal)
    const end = facade(g, ...q(u, 4.12), side === 1 ? 0.077 : Math.PI + 0.077)
    end.sign(side === 1 ? 82 : 79, 0, h - 1.09, -0.287, 6.94, 0.84)
    end.sign(83, 0, 2.3, -0.229, 3.81, 0.53)
    g.foundation(first, x, z)
  }
  // Individual thresholds, bollards, waste bins and racks on the shop apron.
  for (const u of [-39.6, -29, -20.3, -8, 4.6, 13.3, 27.2, 39.6]) {
    const [x, z] = q(u, -3.89)
    g.cylinder(x, 0.05, z, 0.096, 0.93, 0x505658, 8, 0.102)
    g.cylinder(x, 0.8, z, 0.105, 0.09, silver, 8)
    world.block(x, z, 0.21, 0.21, 1)
  }
  for (const u of [-31.8, 8.7, 31.1]) {
    for (const du of [-0.49, 0, 0.49]) {
      for (const v of [-3.53, -2.73]) g.rod(p(u + du, 0.04, v), p(u + du, 0.82, v), 0.032, metal, 6)
      g.rod(p(u + du, 0.82, -3.53), p(u + du, 0.82, -2.73), 0.032, metal, 6)
    }
    world.block(...q(u, -3.13), 1.1, 0.93, 0.85)
  }
}
