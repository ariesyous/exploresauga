import { facade, silver, chalk, charcoal } from './architecture.ts'
import { type Batch, types } from './geometry.ts'
import type { Building, City } from './world.ts'

// OpenStreetMap way 1196648670 still describes a single construction site.
// Approximate the May 2026 silhouettes inside its perimeter. Local IDs stay
// separate from the source file and are shared by the renderer, map and collisions.
const exchange = [
  // centre x, z, width, depth, roof, name
  [328, 15, 31, 32, 201, 'EX1'],
  [331, 59, 33, 30, 136, 'EX2'],
  [380, 58, 29, 31, 123, 'EX3'],
  [403, 18, 33, 32, 187, 'EX4'],
  [366, 37, 112, 77, 21, 'Exchange District'],
] as const
const buildingHeights = new Map([
  [57827130, 14], // 4033 Hurontario, roof at about 157 m above sea level
  [56435232, 22], // Sheridan A
  [373162248, 24], // Sheridan B
  [1101354906, 18], // Sheridan C
  [32962833, 14], // Cineplex
  [31786649, 71], // 1 City Centre Dr
  [31786650, 65], // 1 Robert Speck Pkwy
  [31786653, 61], // 2 Robert Speck Pkwy
])

export function skyline(city: City): City {
  const buildings = city.buildings.map((b) =>
    buildingHeights.has(b.id) ? { ...b, height: buildingHeights.get(b.id)! } : b,
  )
  for (const [i, [x, z, w, d, height, name]] of exchange.entries()) {
    buildings.push({
      name,
      kind: 'exchange',
      height,
      id: -1 - i,
      p: [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
      ],
    })
  }
  return { ...city, buildings }
}

function district(g: Batch, b: Building) {
  const [x, z, w, d, h, name] = exchange[-b.id - 1]
  const obsidian = 0x252938
  if (name === 'Exchange District') {
    g.ground(366, 37, 123, 90, -0.02, 0xaba79c, types.paving)
    g.box(x, 10.5, z, w, 21, d, 0x4e5b63, 0, types.curtain)
    for (const y of [5.2, 9, 13, 17, 21]) g.box(x, y, z, w + 0.7, 0.36, d + 0.7, obsidian)
    for (const side of [-1, 1]) {
      const a = side < 0 ? 0 : Math.PI
      const f = facade(g, x, z + (side * d) / 2, a)
      for (let i = -54; i <= 54; i += 3) f.box(i, 10.6, -0.21, 0.39, 21, 0.55, i % 12 ? 0x41444a : 0x989792)
      for (const u of [-39, -15, 12, 36]) {
        f.box(u, 4.93, -1.5, 14, 0.4, 3.6, obsidian)
        f.box(u, 2.38, -0.48, 5, 4.7, 0.5, 0x87a1a2, types.curtain)
        for (const v of [-2.4, 0, 2.4]) f.box(u + v, 2.38, -0.8, 0.12, 4.8, 0.15, silver)
      }
      f.sign(13, -31, 6.6, -0.57, 14, 1.65)
      for (let i = -36; i <= 36; i += 3) g.box(x + side * (w / 2 + 0.14), 10.5, z + i, 0.5, 21, 0.4, 0x56575a)
    }
    return
  }
  const red = name === 'EX1'
  const unfinished = name === 'EX4'
  const top = h - (red ? 7 : unfinished ? 18 : 4)
  const floors = Math.round((top - 21) / 3.1)
  const dy = (top - 21) / floors
  g.box(x, (top + 21) / 2, z, w - 2, top - 21, d - 2, 0x424b55, 0, types.smoked)
  // Alternate projecting stacks of white balcony rails with paired vertical
  // mullions on the short face. The pattern turns a corner every six floors.
  for (let i = 0; i < floors; i++) {
    const y = 21 + i * dy
    const white = name === 'EX2' || Math.floor(i / 6) % 2 === 0
    const c = white ? 0xe3e4e1 : obsidian
    const axis = red || unfinished
    for (const s of [-1, 1]) {
      const pad = white ? 0.2 : 0
      const wide = axis ? 2 : w,
        deep = axis ? d : 2
      const u = axis ? s * (w / 2 - 0.91) : 0,
        v = axis ? 0 : s * (d / 2 - 0.91)
      g.box(x + u, y + 0.45, z + v, wide + pad, 0.72, deep + pad, c)
      g.box(x + u, y + 0.98, z + v, wide, 0.42, deep, 0x333944)
      if (i % 6 === 0) {
        const count = Math.min(floors - i, 6),
          size = dy * count
        for (let j = -3; j <= 3; j++) {
          const t = j * 4.17
          const offset = (i / 6 + j) % 2 === 0 ? 0 : dy
          const length = size - offset
          if (length <= 0) continue
          const a = axis ? t : s * (w / 2 - 0.81),
            b = axis ? s * (d / 2 - 0.81) : t
          g.box(x + a, y + offset + length / 2, z + b, axis ? 0.84 : 1.15, length, axis ? 1.15 : 0.84, c)
          g.box(x + a, y + offset + 0.28, z + b, axis ? 4.19 : 1.09, 0.56, axis ? 1.09 : 4.19, c)
        }
      }
    }
  }
  g.box(x, top - 0.1, z, w, 0.49, d, chalk)
  if (unfinished) {
    for (let i = 0; i < 6; i++) {
      const y = top + i * 3
      g.box(x, y, z, w, 0.35, d, 0x97938e)
      for (const side of [-1, 1])
        for (let j = -13; j <= 13; j += 5.2) g.box(x + j, y + 1.4, z + side * 13, 0.73, 3, 0.72, 0x919086)
      if (i === 5) g.box(x, y + 1, z, w + 0.22, 1.32, d + 0.22, 0xc69239)
    }
    g.box(x, top + 8.9, z, 14, 18, 14, 0xa49888)
    // Construction crane over the eastern core, visible from the mall.
    const crane = facade(g, x, z, -0.46)
    const safety = 0xcf902a
    for (const u of [-1, 1]) for (const v of [-1, 1]) crane.box(u, h + 9, v, 0.19, 18, 0.19, safety)
    for (let i = 0; i < 6; i++)
      for (const v of [-1, 1]) {
        g.rod(crane.p(-1, h + 3 * i, v), crane.p(1, h + 3 * i + 3, v), 0.083, safety, 5)
        g.rod(crane.p(1, h + 3 * i, v), crane.p(-1, h + 3 * i + 3, v), 0.083, safety, 5)
      }
    crane.box(0, h + 18, 0, 4.6, 1.75, 3.7, safety)
    crane.box(2, h + 19, 1.7, 2.1, 2.61, 2.7, 0xdfddcd, types.curtain)
    for (const v of [-0.89, 0.89]) {
      crane.box(14, h + 20, v, 64, 0.21, 0.24, silver)
      crane.box(14, h + 21.6, v, 64, 0.18, 0.2, silver)
      for (let i = -18; i < 46; i += 2)
        g.rod(
          crane.p(i, h + (i % 4 ? 20 : 21.6), v),
          crane.p(i + 2, h + (i % 4 ? 21.6 : 20), v),
          0.09,
          silver,
          5,
        )
    }
    crane.box(-15, h + 19, 0, 4.9, 2.72, 2.31, 0x76776f)
    g.rod(crane.p(32, h + 20, 0), crane.p(32, h - 15, 0), 0.065, charcoal)
    crane.box(32, h - 15, 0, 0.92, 1.4, 0.94, safety)
  } else {
    g.box(x, h - (h - top) / 2, z, w * 0.79, h - top, d * 0.82, red ? 0xa82a36 : obsidian, 0, types.panel)
    if (name === 'EX2') facade(g, x, z + d * 0.41, Math.PI).sign(13, 0, h - 1.8, -0.05, 22, 2.86)
  }
}

function offices(g: Batch, b: Building) {
  // CIBC's raised central bay looks towards Burnhamthorpe. The two
  // Robert Speck buildings sit on oblique, roughly 40-degree footprints.
  const cibc = b.id === 31786649
  const symcor = b.id === 31786650
  const x = cibc ? 850.55 : symcor ? 991.1 : 1015.3,
    z = cibc ? 398.2 : symcor ? 429.1 : 271.67
  const angle = cibc ? -0.017 : symcor ? -0.698 : -0.729
  const w = cibc ? 47.5 : symcor ? 45.5 : 42.64,
    d = cibc ? 45.2 : 40.1
  const h = b.height
  const f = facade(g, x, z, angle)
  const roof = cibc ? h - 11 : h - 5
  f.box(0, roof / 2, 0, w, roof, d, cibc ? 0xb9c5c9 : 0x8fa8bb, types.mirror)
  f.box(0, 3.2, 0, w + 0.38, 6.4, d + 0.38, 0x465867, types.curtain)
  f.box(0, 6.55, 0, w + 0.8, 0.47, d + 0.8, silver)
  f.box(0, roof, 0, w + 0.5, 0.48, d + 0.5, silver)
  for (const side of [-1, 1]) {
    const face = facade(g, x, z, angle + (side === 1 ? Math.PI : 0))
    face.box(0, 4.6, -d / 2 - 1, 12, 0.38, 5.1, silver)
    for (let i = -4; i <= 4; i++) {
      face.box(i * 5, 3.2, -d / 2 - 0.25, 0.47, 6.4, 0.54, silver)
      if (!cibc) face.box(i * 5, (roof + 7) / 2, -d / 2 - 0.17, 0.39, roof - 7, 0.44, 0xc4c8c6)
    }
    if (cibc) {
      face.box(0, 34, -d / 2, 22.5, 62, 2.9, 0xcbd1d1, types.mirror)
      face.box(0, 35.3, -d / 2 - 0.48, 7.2, 60, 3.05, 0x374a58, types.curtain)
      face.box(0, 67.3, -d / 2 + 0.5, 7.2, 4.78, 1.5, 0x424748)
      face.sign(11, 0, 67.31, -d / 2 - 0.35, 6.81, 2.66)
    } else {
      face.box(0, h - 3.5, 0, w, 4, d, 0xd1ccbf, types.panel)
      if (symcor)
        facade(g, x, z, angle + (side * Math.PI) / 2).sign(12, -12.7, h - 3.46, -w / 2 - 0.1, 11.1, 2.3)
    }
  }
  if (cibc) {
    f.box(0, 62, 0, 23, 6, d, 0x99b0be, types.mirror)
    f.box(0, 66.65, 0, 8, 5, 8, 0x74333b)
  }
  const edge = cibc ? 12 : w / 2,
    depth = cibc ? 15 : d / 2,
    eaves = cibc ? 65 : h - 1.5
  for (const i of [-1, 1]) {
    g.tri(f.p(-edge, eaves, i * depth), f.p(edge, eaves, i * depth), f.p(0, h, 0), 0xb0b4af)
    g.tri(f.p(i * edge, eaves, -depth), f.p(i * edge, eaves, depth), f.p(0, h, 0), 0xa8aba9)
  }
}

export function bespoke(g: Batch, b: Building) {
  if (b.kind === 'exchange') district(g, b)
  else if (b.id === 31786649 || b.id === 31786650 || b.id === 31786653) offices(g, b)
  else if (b.id === 1169934910 || b.id === 1169934911) mCity(g, b)
  else if (b.id === 47232157 || b.id === 76584386) ovation(g, b)
  else return false
  return true
}

// Both M City towers have alternating sloping balcony edges. Keep the shaft
// vertical and offset only the four outside corners of each terrace.
function mCity(g: Batch, b: Building) {
  const first = b.id === 1169934910
  const x = first ? -396.9 : -420,
    z = first ? -102.3 : -201
  const width = first ? 22 : 40,
    depth = first ? 39 : 22
  const top = b.height - 5
  g.box(x, top / 2, z, width, top, depth, 0x528793, 0, types.curtain)
  for (let i = 0; i <= 62; i++) {
    const y = (i * top) / 62
    const ramp = 1 - Math.abs((i % 16) - 8) / 4
    const v = (a: number, d: number, h: number): [number, number, number] => [
      x + a * (width / 2 + 3) + (first ? 3.1 * ramp * d : 0),
      y + h,
      z + d * (depth / 2 + 3) + (first ? 0 : 3.1 * ramp * a),
    ]
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const
    for (let j = 0; j < 4; j++) {
      const p = corners[j],
        q = corners[(j + 1) % 4]
      const a = (h: number) => v(p[0], p[1], h),
        c = (h: number) => v(q[0], q[1], h)
      g.quad(a(0), c(0), c(0.39), a(0.39), chalk)
      g.quad(a(0.39), c(0.39), c(1.38), a(1.38), 0x89a8b2, types.curtain, j % 2 === 0 ? width : depth, 1)
      g.quad(a(1.38), c(1.38), c(1.46), a(1.46), chalk)
    }
    for (const t of [0, 0.39]) g.quad(v(-1, -1, t), v(1, -1, t), v(1, 1, t), v(-1, 1, t), 0xc9c7bf)
  }
  g.box(x, top + 2.5, z, width * 0.82, 5, depth * 0.81, 0x53585f, 0, types.panel)
}

function ovation(g: Batch, b: Building) {
  const warm = 0xd5bfa2
  const h = b.height
  g.polygon(b, h, warm, types.limestone, 0, 0xada79f)
  // Vertical limestone piers, bowed balcony ends and rooftop mechanical rooms.
  const corners =
    b.id === 47232157
      ? [
          [34, -83],
          [61, -104],
        ]
      : [
          [-88, -87],
          [-108, -111],
        ]
  for (const [x, z] of corners) {
    g.cylinder(x, 0, z, 3.6, h, 0x628a9d, 16, 3.6, types.curtain)
    for (let i = 1; i <= h / 3; i++) g.cylinder(x, i * 3 - 0.26, z, 3.9, 0.33, warm, 16)
  }
  const x = b.id === 47232157 ? 16.5 : -70,
    z = b.id === 47232157 ? -94.5 : -98
  g.box(x, h - 1.43, z, 26, 2.88, 20, 0xe5cdac)
  g.box(x, h + 0.92, z, 18, 1.76, 13, 0x565c60, 0, types.panel)
  g.box(x, h + 2, z, 19, 0.55, 14, 0xcac0aa)
}
