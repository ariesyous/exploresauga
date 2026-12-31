import { type Batch, type V, types, tint } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import { elevation } from './terrain.ts'
import { type World, random } from './world.ts'
import { pane } from './mall-glass.ts'

const metal = 0x333b41,
  stone = 0xe4e2d9,
  fascia = 0xcac5b7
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
  // Wall positions along the two balcony rows, relative to the centre
  // of the west elevation. The roof fins line up with the upper row.
  const blades = [
    [
      -41.1, -39.2, -32.4, -30.4, -27.9, -21.7, -17.75, -13.07, -8.5, -5.98, -3.94, 1.22, 7.75, 10, 16.4,
      17.61, 20.2, 24.55, 27.74, 29.92, 32.98, 35.09, 39.03,
    ],
    [
      -38.3, -35.77, -32.3, -27.9, -25.43, -21.3, -14.96, -11.22, -9.59, -6.32, -4.15, 2.38, 6.12, 8.7, 14.69,
      18.7, 19.86, 24.55, 27.06, 28.9, 32.57, 34.07, 37.06,
    ],
  ]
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
    // A thin dark reveal under the pale edge returns at each corner.
    box(0, base - 0.263, -1.217, length + 3.79, 0.085, 0.102, 0x73695d)
    box(0, base - 0.055, -1.243, length + 3.83, 0.277, 0.121, floor ? stone : fascia, types.plaster)
    const railing = (a: V, b: V, c: V, d: V) => pane(glass, [a, b, c, d], 0xc9d9d2)
    railing(
      p(-half - 1.84, base, -1.12),
      p(half + 1.84, base, -1.12),
      p(half + 1.84, base + 1.21, -1.12),
      p(-half - 1.84, base + 1.21, -1.12),
    )
    box(0, base + 1.21, -1.12, length + 3.77, 0.056, 0.069, silver)
    for (let j = 0; j <= 58; j++)
      box((j / 58 - 0.5) * (length + 3.68), base + 0.615, -1.12, 0.04, 1.19, 0.047, silver)
    for (const side of [-1, 1]) {
      const end = side * (half + 1.84)
      railing(p(end, base, -1.12), p(end, base, 7.8), p(end, base + 1.21, 7.8), p(end, base + 1.21, -1.12))
      box(end, base + 1.21, 3.36, 0.064, 0.049, 8.98, metal)
      for (let i = 0; i <= 6; i++) box(end, base + 0.6, -1.12 + i * 1.48, 0.043, 1.22, 0.046, metal)
    }
    for (const [i, u] of blades[floor].entries()) {
      const b = blades[floor][i + 1] ?? half + 1.79
      const out = i % 4 === 0 ? -1.5 : -1.36
      const w = i % 3 === 1 ? 0.31 : 0.43
      const top = floor ? deck + 0.58 + (i % 3) * 0.04 : base + 3.61
      box(u, (base + top) / 2, (out + 1.49) / 2, w, top - base, 1.49 - out, stone, types.plaster)
      box(u, (base + top) / 2, out - 0.041, w + 0.04, top - base, 0.083, 0xf0efe7)
      if (floor) {
        box(u, top - 0.22, 2.35, w, 0.41, 2.33, 0xd8d6cc)
        box(u, top + 0.01, 1.13, w + 0.041, 0.054, 5.49, 0xe7e8df)
      } else if (b - u > 3.2) {
        // Projecting lintels link the wider pairs on the first storey.
        box((u + b) / 2, base + 3.47, -1.27, b - u, 0.38, 0.28, stone)
      }
    }
    for (let j = 0; j < 10; j++) {
      const u = (j - 4.5) * width
      // Deep window reveals, different blinds and individual patio dividers.
      box(u, base + 1.66, 1.32, width - 0.18, 3.34, 0.38, 0x546265)
      for (let i = 0; i < 6; i++) {
        const x = u + ((i - 2.5) * width) / 6
        const c = r() < 0.32 ? 0xd1d7d3 : tint(0xbac9c9, 0.82 + 0.27 * r())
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
        box(x, base + 2.75, 1.022, 1.36, 0.053, 0.08, 0x5a6261)
        if (r() < 0.42) {
          const drop = 0.3 + 0.83 * r()
          box(x, base + 2.705 - drop / 2, 1.032, 1.23, drop, 0.047, 0xd1d1c8, types.panel)
          box(x, base + 2.705 - drop, 1.012, 1.23, 0.036, 0.064, 0xa8aaa5)
        }
      }
      if (r() < 0.62) {
        const x = u - 2.8 + 3.5 * r()
        if (blades[floor].some((d) => Math.abs(x - d) < 0.79)) continue
        box(x, base + 0.31, -0.28, 1.16, 0.62, 0.54, 0x66594d, types.plaster)
        for (const dx of [-0.34, 0, 0.34])
          g.ball(...p(x + dx, base + 0.74, -0.28), 0.29, 0.36 + r() * 0.45, 0.285, 0x465933, 6, 4)
      } else {
        if (blades[floor].some((d) => Math.abs(u + 0.64 - d) < 1.16)) continue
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
    if (i && i < 10) box(u, deck + 0.09, 3.26, 0.102, 0.19, 5.32, 0xb2ae9f)
  }
  for (const u of [-29.1, -26, 14, 32]) {
    box(u, deck + 0.44, 6.17, 2.1, 0.88, 1.48, 0x918f88, types.panel)
    for (let j = 0; j < 5; j++) box(u, deck + 0.26 + j * 0.101, 5.406, 1.8, 0.054, 0.064, metal)
  }
  g.foundation(first, ...origin)
  glass?.foundation(firstGlass, ...origin)
}

// The exposed glazing is one long wall. Interior display panels and doors
// step with the ground. The suspended framing always hangs from the slab.
function storefront(g: Batch, glass: Batch | undefined, f: Local) {
  const { box, p, sign } = f
  const plane = (id: number, u: number, y: number, v: number, w: number, h: number) => {
    g.quad(
      p(u - w / 2, y - h / 2, v),
      p(u + w / 2, y - h / 2, v),
      p(u + w / 2, y + h / 2, v),
      p(u - w / 2, y + h / 2, v),
      id << 16,
      types.sign,
    )
  }
  const fixed = g.positions.length
  const ceiling = deck - 8.47 - 0.31
  box(0, ceiling - 0.063, 0.19, length, 0.125, 2.72, 0x393831)
  // Paired steel hangers, diagonal ties and suspended display panels.
  for (const [u, w] of [
    [-31.3, 4.79],
    [-10.65, 4.35],
    [20.12, 4.41],
    [33.35, 4.13],
  ]) {
    const top = ceiling - 0.07,
      low = top - 1.06
    for (const side of [-1, 1]) {
      const x = u + (side * w) / 2
      box(x, top - 0.87, -0.81, 0.073, 1.74, 0.08, silver)
      g.rod(p(x, top - 0.03, -0.81), p(2 * u - x, low, -0.81), 0.038, 0xd0cfc7, 6)
      box(x, top, -0.81, 0.177, 0.08, 0.204, 0x555350)
    }
    box(u, low, -0.81, w + 0.088, 0.089, 0.099, silver)
    box(u, low - 0.43, -0.81, w, 0.78, 0.121, 0xeee8cb, types.plaster)
    box(u, low - 0.83, -0.81, w + 0.056, 0.059, 0.16, 0xb2b0a4)
  }
  const red = 0xa93630
  for (const u of [3.72, 12.04]) {
    box(u, ceiling - 3.1, 0.291, 0.61, 6.1, 0.32, red, types.panel)
    box(u - 0.36, ceiling - 3.1, 0.27, 0.092, 6.1, 0.36, 0x652d2d)
  }
  for (const u of [-34, -29, -17.9, -14.7, 2.12, 7.03, 11.54, 14.3, 28.8, 34]) {
    box(u, ceiling - 0.13, -0.8, 0.347, 0.052, 0.19, 0xe9dcc1, types.glow)
  }
  for (const u of [2.01, 6.06, 10, 12.1]) box(u, ceiling - 0.61, -0.57, 0.037, 1.14, 0.043, metal)
  for (const y of [0.48, 0.926, 1.51])
    box(6.38, ceiling - y, -0.52, y === 1.51 ? 3.5 : 12.37, 0.061, 0.08, 0x693932)
  plane(80, 5.19, ceiling - 0.61, -0.709, 11.09, 1.33)
  plane(212, 11.82, ceiling - 0.62, -0.708, 2.29, 0.784)
  plane(211, 4.86, ceiling - 1.74, -0.698, 4.13, 1.079)
  sign(207, -37, ceiling - 2.496, -0.35, 5.56, 1.36)
  sign(78, -28.97, ceiling - 2.496, -0.35, 5.04, 1.36)
  // Pendant lights hanging at different heights behind the shopfront.
  for (const [u, d, r] of [
    [-15.05, 1.52, 0.47],
    [-14.01, 1.87, 0.61],
    [-12.98, 2.39, 0.57],
    [-8.12, 2.8, 0.45],
    [-5.4, 1.59, 0.55],
    [-4.83, 2.63, 0.73],
    [-1.05, 1.78, 0.56],
    [13.83, 1.35, 0.56],
  ]) {
    box(u, ceiling - d * 0.5, 0.82, 0.026, d, 0.026, 0x6e6b59)
    g.ball(...p(u, ceiling - d, 0.82), r, r, r, 0xffedbc, 10, 6)
  }
  g.foundation(fixed, ...origin)
  const sections = [
    [-40.8, -33.1, -35.5],
    [-33.1, -23.56, -31.32],
    [-23.56, -19.1, -21.35],
    [-19.1, 3.72, 0],
    [3.72, 12.04, 6.31],
    [12.04, 28.53, 0],
    [28.53, 40.8, 35.76],
  ]
  for (const [idx, [start, end, door]] of sections.entries()) {
    const w = end - start
    const u = (start + end) / 2
    const [x, , z] = p(u, 0, 0)
    const first = g.positions.length,
      firstGlass = glass?.positions.length ?? 0
    const top = roofLevel - 150 - elevation(x, z) - 8.9
    const jamb = 1.14
    const floor = -0.52
    const tall = top - floor
    const frame = idx === 2 ? 0x889498 : 0x393d3d
    const market = idx >= 3 && idx <= 5
    box(u, (floor + top) * 0.5, 4.89, w, tall, 6.77, 0x3a3c39, types.plaster)
    box(u, (floor + top) * 0.5, 1.46, w - 0.041, tall, 0.138, market ? 0x626247 : 0x3e4140)
    box(u, 1.39, 1.22, w - 0.05, 3.15, 0.28, 0x51504a, types.panel)
    box(u, 2.96, 1.17, w - 0.08, 0.071, 0.27, 0xf5ede0, types.glow)
    if (idx === 3 || idx === 5) {
      plane(idx === 3 ? 208 : 209, u, 1.095, 0.206, w - 0.064, 2.68)
      box(u, 2.99, 0.485, w, 1.106, 0.203, 0xe6dfce)
    } else if (idx === 4) {
      for (let i = 0; i < 3; i++) {
        const east = door + 2.93
        box(east, 0.55 + i * 0.494, 0.837, 3.21, 0.24, 0.64, 0x896445)
        for (let j = 0; j < 10; j++)
          g.ball(
            ...p(east + (j - 4.5) * 0.294, 0.736 + i * 0.494, 0.644),
            0.122,
            0.121,
            0.12,
            [0x8ba037, 0xe9ae42, 0xc34830][i],
            6,
            4,
          )
      }
      sign(77, door, 2.659, -0.047, 1.67, 0.44)
    } else if (idx === 2) {
      box(u, top * 0.5 + 0.4, 0.801, w, top - 0.56, 0.44, 0xcfc9b7, types.plaster)
      box(door, 2.743, 0.022, 3.18, 0.79, 0.117, 0xcfc9bc)
      plane(210, door, 2.73, -0.079, 3.257, 1.02)
    } else if (idx === 6) {
      for (const c of [31.41, 38.71]) sign(82, c, 2.77, -0.184, 4.55, 0.721)
      sign(77, door, 2.77, -0.184, 2.12, 0.721)
      for (const c of [31.41, 38.71]) box(c, 1.16, 0.374, 3.87, 1.44, 0.094, 0xbac5c7)
    } else {
      for (let j = 0; j < 3; j++) {
        box(u, 0.88 + j * 0.536, 0.67, w - 0.41, 0.061, 0.55, 0x987e65)
        box(u + 1, 1.13 + j * 0.536, 0.62, 0.268, 0.375, 0.29, 0xc0aaa0)
      }
    }
    const glazing = (a: number, b: number, n: number, isDoor = false) => {
      if (b - a < 0.01) return
      const pitch = (b - a) / n
      for (let i = 0; i < n; i++) {
        const l = a + pitch * i,
          r = l + pitch,
          mid = (l + r) / 2
        const v = isDoor ? 0.313 : 0.101
        // The lower frame extends below the step to avoid daylight on the downhill side.
        box(l, (floor + top) * 0.5, 0.076, 0.084, tall, 0.128, frame)
        pane(
          glass,
          [p(l, floor, v), p(r, floor, v), p(r, top, v), p(l, top, v)],
          market ? 0xd4d7c3 : 0x9ab1b5,
        )
        if (!isDoor) {
          box(mid, -0.138, 0.088, pitch, 0.513, 0.172, frame)
          if (idx === 0 || idx === 1 || idx === 6) box(mid, 1.27, 0.072, pitch, 0.062, 0.12, frame)
        } else {
          const pull = door + Math.sign(mid - door) * 0.147
          box(mid, 0.081, v, pitch, 0.178, 0.132, silver)
          box(l, 1.173, 0.204, 0.082, 2.339, 0.344, silver)
          box(pull, 1.14, 0.127, 0.047, 0.813, 0.059, silver)
          for (const y of [0.76, 1.52]) box(pull, y, 0.224, 0.049, 0.056, 0.207, silver)
          box(mid, 1.66, 0.279, 0.341, 0.198, 0.027, 0xe4e1d3)
        }
      }
    }
    const row = (a: number, b: number) => glazing(a, b, Math.max(1, Math.round((b - a) / 1.7)))
    if (door) {
      row(start, door - jamb)
      glazing(door - jamb, door + jamb, 2, true)
      box(door, 2.35, 0.193, 2 * jamb, 0.158, 0.385, silver)
      box(door + jamb, 1.173, 0.204, 0.082, 2.339, 0.344, silver)
      row(door + jamb, end)
    } else row(start, end)
    for (const y of [2.381, 3.73, top - 0.055]) box(u, y, 0.07, w, 0.093, 0.154, frame)
    for (const v of [start, end]) box(v, (floor + top) * 0.5, 0.092, 0.125, tall, 0.18, frame)
    g.foundation(first, x, z)
    glass?.foundation(firstGlass, x, z)
  }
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
  storefront(g, glass, f)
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
  // Keep the entrance paths clear of bollards and bicycle parking.
  for (const u of [-39.6, -27.8, -18.6, -8, 3.2, 13.3, 27.2, 39.6]) {
    const [x, z] = q(u, -3.89)
    g.cylinder(x, 0.05, z, 0.096, 0.93, 0x505658, 8, 0.102)
    g.cylinder(x, 0.8, z, 0.105, 0.09, silver, 8)
    world.block(x, z, 0.21, 0.21, 1)
  }
  for (const u of [-33.9, 9.4, 31.1]) {
    for (const du of [-0.49, 0, 0.49]) {
      for (const v of [-3.53, -2.73]) g.rod(p(u + du, 0.04, v), p(u + du, 0.82, v), 0.032, metal, 6)
      g.rod(p(u + du, 0.82, -3.53), p(u + du, 0.82, -2.73), 0.032, metal, 6)
    }
    world.block(...q(u, -3.13), 1.1, 0.93, 0.85)
  }
}
