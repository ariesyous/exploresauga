// Mississauga Executive Centre. Each building follows its own OSM rotation.
// Roof levels below are NRCan HRDEM surface samples (ASL less 150 m), not
// equivalent storey counts. The top of the precast screen is separate from
// the membrane and the raised mechanical floor on the later three blocks.
import { type Batch, types } from './geometry.ts'
import type { World } from './world.ts'
import { facade, silver, charcoal, chalk } from './architecture.ts'
import { flag } from './props.ts'
import { elevation } from './terrain.ts'
import { lettering, pane } from './mall-glass.ts'
import {
  type Face,
  type Group,
  condenser,
  obstacle,
  officeDoors,
  point,
  steel,
  stone,
  wall,
} from './speck-design.ts'

const towers = [
  // Parkway number, centre, angle, outer dimensions, roof, screen,
  // plant, flag tip, and terrain datum at the public entrance
  [1, 991.1, 429.05, -0.698, 45.95, 39.94, 70.08, 70.55, 70.08, 79.9, 1004, 413.8],
  [2, 1015.3, 271.7, -0.729, 46.74, 38.52, 58.64, 62.02, 64.69, 73.6, 997.6, 259.5],
  [3, 1117.9, 400.85, -0.716, 48, 38.51, 59.18, 63.12, 65.57, 74.3, 1128, 384],
  [4, 1133.4, 270.45, -0.729, 46.74, 38.52, 58.53, 61.8, 64.68, 73.7, 1146.2, 257.8],
] as const

// The prominent rooftop symbols are modelled independently from the lettering.
function tenant(g: Batch, f: Face, id: number, w: number, y: number, z: number) {
  const { p, box } = f
  const x = -w / 2 + 4.56
  const badge = (cx: number, n: number, r: number, c: number) => {
    const pt = (i: number, t: number) =>
      p(cx + Math.sin((2 * i * Math.PI) / n) * t, y + Math.cos((2 * i * Math.PI) / n) * t, z)
    for (let i = 0; i < n; i++) g.quad(pt(i, r), pt(i + 1, r), pt(i + 1, r * 0.72), pt(i, r * 0.72), c)
  }
  if (id === 426) {
    for (const s of [-1, 1]) {
      const c = s > 0 ? 0x153f75 : 0x007dc4
      box(x + s * 1.07, y + s * 0.51, z + 0.04, 0.73, 2.8, 0.24, c)
      box(x + s * 0.33, y + s * 1.53, z + 0.04, 1.95, 0.76, 0.24, c)
      box(x + s * 0.65, y - s * 0.55, z + 0.04, 1.2, 0.71, 0.24, c)
    }
    lettering(g, f, id, x + 7.61, y, z, 10.94, 3.76)
  }
  if (id === 427) {
    const red = 0xda1025
    badge(x, 24, 1.37, red)
    for (const n of [-1, 0, 1])
      box(x, y + n * 0.43, z, 0.7 + 1.08 * (1.15 - 0.16 * Math.abs(n)), 0.29, 0.12, red)
    for (const s of [-1, 1])
      g.quad(
        p(x - 1.59 * s, y + 0.95 * s, z),
        p(x + 1.38 * s, y + 0.95 * s, z),
        p(x + 2.11 * s, y + 1.62 * s, z),
        p(x - 0.9 * s, y + 1.62 * s, z),
        red,
      )
    lettering(g, f, id, x + 10.5, y, z, 16.79, 3.52)
  }
  if (id === 428) {
    badge(x, 6, 1.76, 0x008455)
    lettering(g, f, id, x + 9.58, y, z, 15.51, 3.54)
  }
  if (id === 429) {
    const cx = -x - 5.43
    for (const s of [-1, 1]) {
      box(cx + s * 5.9, y, z, 0.39, 3.88, 0.17, 0xee472a)
      for (const t of [-1, 1]) box(cx + s * 5.47, y + t * 1.74, z, 1.14, 0.41, 0.17, 0xee472a)
    }
    lettering(g, f, id, cx, y, z, 10.98, 3.85)
  }
  if (id === 430) {
    const cx = -x - 11
    for (const [i, j] of [
      [-0.76, -0.63],
      [-0.76, 0.86],
      [0.62, 0.37],
      [0.62, -1],
    ])
      badge(cx + i, 8, 0.85, 0x79ab29)
    lettering(g, f, id, cx + 7.68, y, z, 11.2, 3.41)
  }
}

function roof(
  g: Batch,
  f: Face,
  n: number,
  w: number,
  d: number,
  r: number,
  h: number,
  top: number,
  mast: number,
) {
  const { box } = f
  const sym = n === 1
  box(0, r - 0.27, 0, w - 1.82, 0.51, d - 1.82, 0x868989, types.roofing)
  if (!sym) {
    // Recessed roof wells around the mechanical penthouse.
    box(0, (top + r) / 2, 0, 28.8, top - r, 23.9, stone, types.plaster)
    box(0, top - 0.07, 0, 28.32, 0.24, 23.47, 0x9da3a4, types.roofing)
    for (const s of [-1, 1]) {
      box(0, top + 0.14, 11.83 * s, 28.93, 0.33, 0.32, chalk)
      box(14.26 * s, top + 0.14, 0, 0.31, 0.33, 23.82, chalk)
      box(0, top - 1.83, 12 * s, 18.8, 1.97, 0.31, steel)
      for (let j = 0; j < 6; j++) box(0, top - 2.6 + j * 0.32, 12.2 * s, 18.87, 0.09, 0.12, silver)
      box(16.41 * s, r + 0.72, 0, 3.97, 1.51, 2.07, 0x828e95, types.panel)
      box(18.12 * s, r + 1.28, 2.3, 1.42, 2.61, 4.3, 0x9ca1a2)
    }
  } else {
    box(0, r + 0.73, 0.46, 7.9, 1.48, 4.82, 0x768086, types.panel)
    box(0, r + 1.52, 0.46, 8.21, 0.2, 5.13, silver)
  }
  for (const s of [-1, 1]) {
    box(0, h - 0.05, s * (d / 2 - 1.22), w - 1.65, 0.22, 1.13, 0xbdbebc)
    box(s * (w / 2 - 1.22), h - 0.05, 0, 1.13, 0.22, d - 1.65, 0xbdbebc)
    condenser(g, f, 7.34 * s, top + 0.03, sym ? -12.86 : 5.68)
    box(3.67 * s, top + 0.38, sym ? -12.86 : 5.68, 3.52, 0.64, 0.98, 0x87918f)
    box(2.26 * s, top + 0.38, sym ? -7.1 : 3.26, 0.9, 0.64, sym ? 11.54 : 4.26, 0x87918f)
  }
  const [x, z] = point(f, sym ? 8 : 0, 0)
  flag(g, x, z, mast, 0.97)
  g.cylinder(x, top, z, 0.3, 0.77, steel)
  for (const [u, v] of [
    [-7, -5],
    [4, -6],
    [7, -5],
  ]) {
    const [a, b] = point(f, u, v)
    g.cylinder(a, top, b, 0.089, 2.55, silver, 6, 0.044)
    g.cylinder(a, top + 2.48, b, 0.124, 0.26, 0xf14329, 6, 0.1, types.brake)
  }
}

// A glazed return on each side of the projecting corner bays gives the
// polished glass a different reflection from the adjacent central bays.
function face(
  g: Batch,
  glass: Batch | undefined,
  world: World,
  f: Face,
  n: number,
  side: number,
  w: number,
  sill: number,
  head: number,
  cap: number,
) {
  const { box } = f
  const sym = n === 1,
    short = side % 2 === 1,
    count = short ? 3 : 4
  const pitch = (w - 0.82) / (count + 1)
  const stoneWidth = sym ? 1.09 : 1.04
  const offset = sym ? 0.04 : -0.07
  const c = sym ? 0xc4d6e1 : n === 2 ? 0xbdd2d8 : n === 3 ? 0xc5d9e4 : 0xbecbd2
  const signId = [
    [0, 426, 426, 426],
    [0, 427, 0, 427],
    [428, 428, 428, 428],
    [430, 429, 430, 429],
  ][n - 1][side]
  const y0 = sym ? head + 1.31 : head - 0.03
  const portico = n === 2 && side === 1
  box(0, (head + sill) / 2, portico ? 3.71 : 1.04, w - 1.76, head - sill, 1.39, steel)
  box(0, (cap + y0) / 2, 1.27, w - 1.54, cap - y0, 1.42, stone, types.plaster)
  if (sym) {
    box(0, head + 0.63, 1.24, w - 2.3, 1.47, 0.68, 0x3d4043)
    for (let i = 0; i < 5; i++) box(0, head + 0.22 + 0.233 * i, 0.845, w - 2.32, 0.056, 0.17, 0x777879)
  }
  const lobby = side === 1 || (side === 0 && n !== 2) || (side === 2 && n === 2) || (side === 3 && n === 3)
  const entry = n === 3 && side === 0 ? -3.34 : 0
  for (let i = 0; i <= count; i++) {
    const u = (i - count / 2) * pitch
    const col = portico && Math.abs(u) < pitch
    const x0 = sym ? 0 : 0.28
    // The first tower's fins run into its continuous parapet. On the other
    // three the top panels stop short of the glass corners.
    const dock = n === 2 && side === 0 && i === 1,
      low = dock ? sill : 0
    box(
      u,
      ((sym ? y0 : cap) + low) / 2,
      x0 + 0.92,
      stoneWidth,
      (sym ? y0 : cap) - low,
      1.44,
      stone,
      types.plaster,
    )
    box(u, (head + sill) / 2, x0 + 0.327, stoneWidth + 0.061, head - sill, 0.42, 0xc6beb2, types.plaster)
    if (!sym) box(u, (cap + head) / 2, 1.06, 0.94, cap - head, 1.25, 0xaaa496)
    if (dock) {
      // OSM 48001311 terminates at the loading dock, whose header bridges
      // the column line here instead of obstructing the service lane.
      box(u - 0.36, sill - 0.31, 0.78, 6.63, 0.66, 1.55, stone)
      for (const t of [-1, 1]) {
        box(u - 0.36 + t * 2.89, (sill - 0.51) / 2, 0.74, 0.84, sill - 0.51, 1.36, chalk)
        obstacle(world, f, u - 0.36 + t * 2.89, 0.74, 0.84, 1.36, sill)
      }
      box(u - 0.36, 2.07, 1.97, 5.04, 4.17, 0.19, steel)
      for (let k = 0; k < 13; k++) box(u - 0.36, 0.29 + k * 0.305, 1.84, 4.96, 0.079, 0.079, silver)
      continue
    }
    box(u, sill / 2, 0.427, col ? 1.33 : 1.12, sill, 1.18, chalk, types.plaster)
    obstacle(world, f, u, 0.427, col ? 1.33 : 1.12, 1.18, sill)
  }
  for (let i = -1; i <= count; i++) {
    const end = i < 0 || i === count
    const left = i < 0 ? -w / 2 - 0.17 : (i - count / 2) * pitch + stoneWidth * 0.48
    const right = i === count ? w / 2 + 0.17 : (i + 1 - count / 2) * pitch - stoneWidth * 0.48
    const x = (left + right) / 2,
      a = right - left
    const z = end ? -0.17 : offset
    const b = portico && Math.abs(x) < 0.1 ? sill + 5.85 : sill
    wall(g, f, x, b, head, z, a, end ? 3 : 6, 28, c)
    for (const side of [-1, 1]) {
      box(x + side * (a / 2 - 0.024), (b + head) / 2, z + 0.17, 0.056, head - b, 0.49, steel)
    }
    box(x, head + 0.011, z + 0.16, a, 0.105, 0.46, steel)
    box(x, b + 0.035, z + 0.31, a, 0.14, 0.79, silver)
    if (!end) {
      for (const s of [-1, 1])
        box(x + s * (a / 2 + 0.018), (b + head) / 2, 0.26, 0.11, head - b, 0.62, 0x889399)
    }
  }
  // Recessed, dark ground floor. The centre is left open for the lit lobby.
  const inset = n === 2 || n === 4 ? 2.08 : 1.39
  const opaqueEnd = w / 2 - 1.38
  const glassArea = (a: number, b: number) => {
    if (b - a < 0.2) return
    const x = (a + b) / 2,
      d = b - a
    wall(g, f, x, 0.09, sill, inset, d, Math.round(d / 1.6), 2, 0x5f757b, types.smoked)
    box(x, 2.82, inset - 0.049, d, 0.086, 0.142, steel)
  }
  if (lobby) {
    glassArea(-opaqueEnd, entry - 3.31)
    glassArea(entry + 3.31, opaqueEnd)
    officeDoors(g, glass, f, entry, inset, portico ? sill + 5.93 : sill)
  } else glassArea(-opaqueEnd, opaqueEnd)
  if (portico) {
    wall(g, f, 0, sill + 0.18, sill + 5.12, 1.83, pitch - 1.28, 6, 2, 0x91b4c0)
    for (const s of [-1, 1]) box((s * pitch) / 2, sill + 2.43, 0, 1.23, 6.4, 0.95, chalk)
    box(0, sill + 5.63, 0, pitch + 1.21, 1.09, 1.31, chalk)
    for (const s of [-1, 1]) {
      box(0, 4, -0.21 + s * 1.85, pitch + 1.7, 0.17, 0.21, steel)
      g.rod(f.p(s * 4.7, 4, -3.27), f.p(s * 4.7, 7.04, -0.54), 0.056, silver, 5)
    }
    for (let i = -3; i <= 3; i++) box(i * 1.68, 4.03, -0.87, 0.093, 0.11, 4.74, steel)
    pane(
      glass,
      [f.p(-5.51, 4, -3.23), f.p(5.51, 4, -3.23), f.p(5.51, 4, inset), f.p(-5.51, 4, inset)],
      0x668886,
    )
    box(0, 4, -3.24, 11.17, 0.2, 0.2, silver)
  } else if (lobby && !(sym && side === 0) && !(n === 2 && side === 2)) {
    box(entry, sill - 0.55, -0.99, 8.65, 0.37, 5.17, chalk)
    box(entry, sill - 0.29, -0.99, 8.47, 0.15, 5, steel)
  }
  if (signId) tenant(g, f, signId, w, (cap + y0) / 2, 0.154)
}

// Drive-throughs at the south face of MEC 1 and north face of MEC 2.
// Both span the two service lanes, with piers *outside* the swept path.
function dropOff(g: Batch, glass: Batch | undefined, world: World, f: Face, n: number) {
  const north = n === 2
  const d = north ? 17.65 : 18.59,
    u = north ? -1.35 : 1.34
  const y = north ? 6.5 : 6.08
  const { box, p } = f
  const a = 8.4,
    b = d - 5.8
  const edge = d - 11.6
  box(u, y - 0.19, -edge / 2, 9.49, 0.49, edge + 1.36, stone)
  box(u, y + 0.127, -edge / 2, 9.17, 0.18, edge + 1.27, 0x566369, types.roofing)
  for (const s of [-1, 1]) {
    for (const v of [edge + 0.41, d - 0.41]) {
      const x = u + s * (a - 0.48)
      box(x, (y - 0.16) / 2, -v, 0.8, y - 0.16, 0.82, chalk, types.plaster)
      box(x, 0.244, -v, 1.04, 0.55, 1.09, 0x9a9790)
      obstacle(world, f, x, -v, 0.94, 0.99, y)
    }
    box(u + s * (a - 0.31), y, -b, 0.68, 1.04, 11.78, stone)
    box(u, y, -b + s * 5.55, 16.88, 1.04, 0.65, stone)
    box(u + s * (a - 0.31), y + 0.56, -b, 0.76, 0.106, 11.83, silver)
    box(u, y + 0.56, -b + s * 5.55, 16.93, 0.106, 0.74, silver)
    box(u + s * (a - 0.84), y - 0.22, -b, 0.22, 0.17, 10.43, 0xffd48d, types.glow)
  }
  if (north) {
    box(u, y + 0.05, -b, 15.67, 0.32, 10.56, steel, types.roofing)
    for (const s of [-1, 1])
      for (let i = 0; i <= 12; i++) {
        const p0 = p(u + (i / 12 - 0.5) * 15.52, y + 0.13, -b + s * 5.89)
        const p1 = p(u + ((i + 0.5) / 12 - 0.5) * 15.52, y - 1.04, -b + s * 5.89)
        if (i < 12) {
          g.rod(p0, p1, 0.039, steel, 4, 0.039, false)
          g.rod(
            p1,
            p(u + ((i + 1) / 12 - 0.5) * 15.52, y + 0.13, -b + s * 5.89),
            0.039,
            steel,
            4,
            0.039,
            false,
          )
        }
      }
  } else {
    box(u, y - 0.07, -b, 15.52, 0.23, 10.42, 0xffebc2, types.glow)
    for (let i = -3; i <= 3; i++) box(u + 2.56 * i, y + 0.13, -b, 0.107, 0.39, 10.52, steel)
    for (let i = -2; i <= 2; i++) box(u, y + 0.13, -b + i * 2.59, 15.53, 0.39, 0.09, steel)
    pane(
      glass,
      [
        p(u - 7.71, y + 0.36, -b - 5.1),
        p(u + 7.71, y + 0.36, -b - 5.1),
        p(u + 7.71, y + 0.36, -b + 5.1),
        p(u - 7.71, y + 0.36, -b + 5.1),
      ],
      0xbac9c8,
    )
  }
  obstacle(world, f, u, -b, 16.84, 11.74, y + 0.63, y - 0.53)
  obstacle(world, f, u, -edge / 2, 9.49, edge, y + 0.34, y - 0.55)
}

export function executiveCentre(group: Group, world: World, glass?: Batch) {
  for (const [n, x, z, a, w, d, membrane, screen, plant, flag, ax, az] of towers) {
    const g = group(x, z, 'building')
    const base = elevation(ax, az)
    const first = g.positions.length,
      clear = glass?.positions.length ?? 0
    const frame = facade(g, x, z, a)
    const cap = screen - base,
      head = cap - (n === 1 ? 7.84 : 4.31),
      sill = n === 1 ? 6.52 : 4.79
    const r = membrane - base
    frame.box(0, sill / 2, 0, w - 9, sill, d - 9, 0x524e4a, types.panel)
    frame.box(0, sill + 0.11, 0, w, 0.22, d, 0xb6b6ae)
    frame.box(0, (sill + r) / 2 + 0.11, 0, w - 3.96, r - sill - 0.22, d - 3.96, charcoal)
    const inset = n === 2 || n === 4 ? 4.25 : 2.68
    obstacle(world, frame, 0, 0, w - inset, d - inset, cap)
    obstacle(world, frame, 0, 0, w + 0.34, d + 0.34, cap, sill - 0.07)
    if (n !== 1) obstacle(world, frame, 0, 0, 28.9, 23.99, plant - base + 0.3, cap - 0.25)
    for (let i = 0; i < 4; i++) {
      const [u, v] = [
        [0, -d / 2],
        [-w / 2, 0],
        [0, d / 2],
        [w / 2, 0],
      ][i]
      const f = facade(g, ...point(frame, u, v), a + (i * Math.PI) / 2)
      face(g, glass, world, f, n, i, i % 2 ? d : w, sill, head, cap)
      if ((i === 0 && n === 1) || (i === 2 && n === 2)) dropOff(g, glass, world, f, n)
    }
    roof(g, frame, n, w, d, r, cap, plant - base, flag - base)
    g.foundation(first, ax, az)
    glass?.foundation(clear, ax, az)
  }
}
