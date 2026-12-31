import { facade } from './architecture.ts'
import { Batch, types, type V } from './geometry.ts'
import type { Point, World } from './world.ts'

type Runway = { id: number; ref: string; p: Point[]; width: number; kind: string; axis: Point[] }

const white = 0xf3f2ea,
  yellow = 0xffc64c,
  ink = 0x243449,
  alloy = 0xbfc6c9

// Strokes of the pavement markings, in a 4 × 9 grid read from the approach.
// Geometry keeps the numbers legible at low angles without another atlas.
const marks: Record<string, Point[][]> = {
  '0': [
    [
      [1, 0],
      [0, 1],
      [0, 8],
      [1, 9],
      [3, 9],
      [4, 8],
      [4, 1],
      [3, 0],
      [1, 0],
      [0.5, 0.5],
    ],
  ],
  '1': [
    [
      [0.5, 7.4],
      [2, 9],
      [2, 0],
    ],
    [
      [0, 0],
      [4, 0],
    ],
  ],
  '2': [
    [
      [0, 7.2],
      [0, 8],
      [1, 9],
      [3, 9],
      [4, 8],
      [4, 6],
      [0, 1],
      [0, 0],
      [4, 0],
    ],
  ],
  '3': [
    [
      [0, 9],
      [4, 9],
      [4, 6],
      [3, 4.5],
      [4, 3],
      [4, 1],
      [3, 0],
      [0, 0],
    ],
    [
      [1, 4.5],
      [3, 4.5],
    ],
  ],
  '4': [
    [
      [3, 0],
      [3, 9],
      [0, 3.5],
      [0, 3],
      [4, 3],
    ],
  ],
  '5': [
    [
      [4, 9],
      [0, 9],
      [0, 5],
      [3, 5],
      [4, 4],
      [4, 1],
      [3, 0],
      [0, 0],
    ],
  ],
  '6': [
    [
      [4, 9],
      [1, 9],
      [0, 8],
      [0, 1],
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 4],
      [3, 5],
      [0, 5],
    ],
  ],
  L: [
    [
      [0, 9],
      [0, 0],
      [4, 0],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 9],
      [3, 9],
      [4, 8],
      [4, 5.5],
      [3, 4.5],
      [0, 4.5],
    ],
    [
      [1.2, 4.5],
      [4, 0],
    ],
  ],
}

function strip(g: Batch, r: Runway, owns: (x: number, z: number) => boolean, priority?: Runway) {
  const [[x, z], [ex, ez]] = r.axis
  const angle = Math.atan2(ex - x, ez - z),
    length = Math.hypot(ex - x, ez - z)
  const half = r.width / 2
  // The east-west 05/23 strip has continuous markings through the crossings.
  const intersects = (x: number, z: number, margin: number) => {
    if (!priority) return false
    const [[a, b], [c, d]] = priority.axis
    return (
      Math.abs((x - a) * (d - b) - (z - b) * (c - a)) / Math.hypot(c - a, d - b) < priority.width / 2 + margin
    )
  }
  for (const end of [0, 1]) {
    const [a, b] = r.axis[end],
      yaw = angle + end * Math.PI
    const { p } = facade(g, a, b, yaw)
    const ground = (u: number, d: number, w: number, h: number, c = white, light = false) => {
      const [cx, , cz] = p(u, 0, d)
      if (!owns(cx, cz) || intersects(cx, cz, h / 2)) return
      g.ground(cx, cz, w, h, light ? 0.105 : 0.072, c, light ? types.glow : types.lines, yaw)
    }
    if (owns(a, b)) {
      for (const [j, ch] of [...r.ref.split('/')[end]].entries()) {
        const u = j < 2 ? (j - 0.5) * 13 : 0,
          d = j < 2 ? 76 : 46
        for (const stroke of marks[ch] ?? []) {
          const points: Point[] = stroke.map(([m, n]) => {
            const [x, , z] = p(u + (m - 2) * 2, 0, d + n * 2)
            return [x, z]
          })
          g.path(points, 1.96, 0.08, white, types.lines)
        }
      }
    }
    for (const s of [-1, 1]) {
      // Eight threshold bars either side on Pearson's 61 m strips.
      for (let i = 0; i < 8; i++) {
        ground(s * (2.7 + i * 3.6), 21, 1.8, 30)
        ground(s * (1.85 + i * 3.73), 0.8, 0.5, 0.52, 0x53f7b5, true)
      }
      ground(s * 12.8, 327.3, 6, 45)
      for (const [at, n] of [
        [150, 3],
        [450, 2],
        [600, 2],
        [750, 1],
        [900, 1],
      ]) {
        for (let i = 0; i < n; i++) ground(s * (10.4 + i * 3.75), at, 1.81, 22.5)
      }
    }
  }
  // Keep every edge segment in exactly one streaming tile. Give 05/23
  // priority where the two north-south strips cross it.
  const { p } = facade(g, x, z, angle)
  const n = Math.round(length / 60),
    span = length / n
  for (let i = 0; i < n; i++) {
    const d = (i + 0.5) * span
    const [u, , v] = p(0, 0, d)
    if (!owns(u, v)) continue
    if (intersects(u, v, span / 2)) continue
    if (d > 116 && d < length - 116) g.ground(u, v, 0.91, span / 2, 0.069, white, types.lines, angle)
    for (const s of [-1, 1]) {
      const [a, , b] = p((half - 0.6) * s, 0, d)
      g.ground(a, b, 0.79, span, 0.065, white, types.lines, angle)
      const [lx, , lz] = p((half + 1.25) * s, 0, d)
      g.ground(lx, lz, 0.62, 0.62, 0.1, ink, 0, angle)
      g.ground(lx, lz, 0.366, 0.366, 0.16, 0xfff7d4, types.glow, angle)
    }
  }
}

// Airside parking centrelines from OSM. Centre the aircraft 21 m behind the
// stand's nose stop and orient the cockpit toward the gate.
// [x, z, heading, scale, tail colour, remaining lead-in length]
const stands = [
  [8963.2, 4645.9, 1.596, 1.04, 0x184a70, 82], // Terminal 1, 173
  [9086.4, 5024.7, 0.0964, 1, 0x9e2f3a, 69], // 138A
  [9038.8, 5186.6, -3.0467, 0.95, 0x0c7b84, 67], // 137
  [9469.9, 4689.8, 0.7515, 1.12, 0x152f51, 65], // 193
  [9050.3, 5490.1, 1.057, 0.98, 0xc44f2f, 81], // Terminal 3, C33A
  [9067.9, 5951.8, 1.743, 1, 0x0b637b, 45], // B16
  [8040.4, 5872.2, 0.0977, 1.18, 0x1e405d, 54], // Cargo West, 506
  [7968.2, 5879.2, 0.0974, 1.14, 0x96394d, 59], // 508
  [8225.8, 6257.1, -1.4727, 1, 0x24858b, 68], // Infield Concourse, 521
  [8046.4, 6404.8, -2.8896, 1.08, 0x124369, 79], // 527
] as const

// A twin-engine narrow-body. Stations run from the tailcone to the radome.
// Local +Z points forward, +X is the starboard side.
function airliner(g: Batch, world: World, stand: (typeof stands)[number]) {
  const [x, z, yaw, scale, colour, lead] = stand
  const f = facade(g, x, z, yaw)
  const pt = (u: number, y: number, v: number): V => f.p(u * scale, y * scale, v * scale)
  const centre = (u: number, v: number): Point => {
    const [a, , b] = pt(u, 0, v)
    return [a, b]
  }
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: number) =>
    g.box(...pt(u, y, v), w * scale, h * scale, d * scale, c, yaw)
  const line = (from: number, to: number, u: number, w: number, c: number) => {
    const [a, , b] = f.p(u, 0, (from + to) / 2)
    g.ground(a, b, w, to - from, 0.058, c, types.lines, yaw)
  }
  // Paint the stand, including the stopping bars by the nose gear.
  line(-lead, 20, 0, 0.275, yellow)
  for (const v of [14.1, 16.2, 18.3]) {
    const [a, , b] = f.p(0, 0, v)
    g.ground(a, b, 3.93, 0.221, 0.073, yellow, types.lines, yaw)
  }
  // Contact pads keep the wheels grounded outside the close shadow map.
  for (const u of [-3.02, 0, 3.02]) {
    const [a, b] = centre(u, u === 0 ? 13.41 : -2.79)
    g.ground(a, b, (u === 0 ? 0.79 : 1.02) * scale, 1.39 * scale, 0.078, 0x40444a, types.lines, yaw)
  }
  const first = g.positions.length
  const stations = [
    [-19.2, 5.14, 0.21],
    [-16.4, 4.92, 0.79],
    [-12.5, 4.15, 1.51],
    [-9.7, 3.75, 1.94],
    [-5, 3.74, 1.98],
    [12.84, 3.74, 1.98],
    [14.75, 3.72, 1.871],
    [16.78, 3.41, 1.37],
    [18.2, 3.06, 0.887],
    [18.92, 2.95, 0.251],
    [19, 2.95, 0.017],
  ]
  const fuselage = stations.map(([v, y, r]) =>
    Array.from({ length: 14 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 14
      return pt(Math.cos(a) * r, y + Math.sin(a) * r, v)
    }),
  )
  g.shell(fuselage, 0xf4f6f6, types.paint)
  for (let i = 1; i < 13; i++) g.tri(fuselage[0][0], fuselage[0][i], fuselage[0][i + 1], alloy)
  const dark = 0x263340
  for (const s of [-1, 1]) {
    // Wrap the windscreen around the sloping cockpit.
    const q = (u: number, y: number, v: number) => pt(s * u, y, v)
    g.quad(
      q(0.043, 3.916, 17.979),
      q(1.11, 3.956, 17.321),
      q(0.989, 4.71, 16.294),
      q(0.036, 4.8, 16.842),
      dark,
    )
    g.quad(
      q(1.162, 3.959, 17.302),
      q(1.833, 4.01, 15.37),
      q(1.618, 4.63, 15.16),
      q(1.058, 4.69, 16.262),
      dark,
    )
    for (let j = 0; j < 27; j++) {
      const v = 11.595 - j * 0.78
      g.quad(
        q(2.003, 3.826, v - 0.155),
        q(2.003, 3.826, v + 0.155),
        q(1.911, 4.28, v + 0.155),
        q(1.911, 4.28, v - 0.155),
        dark,
      )
    }
    for (const v of [-9.593, 12.701]) {
      box(1.97 * s, 3.684, v, 0.072, 1.83, 0.838, 0xd2d9dc)
      box(2.024 * s, 4.067, v, 0.022, 0.28, 0.201, dark)
    }
    // Swept wing and vertical tip. Separate grey panels pick out the flaps.
    const root = q(1.21, 2.51, 2.82),
      trail = q(1.18, 2.45, -5.17)
    const tip = q(17.61, 3.68, -6.43),
      aft = q(17.61, 3.68, -8.315)
    g.quad(root, tip, aft, trail, 0xd5dadd)
    g.quad(root, tip, q(17.61, 3.55, -6.43), q(1.217, 2.081, 2.72), alloy)
    g.quad(q(1.217, 2.081, 2.72), q(17.61, 3.55, -6.43), aft, trail, alloy)
    g.quad(q(2.042, 2.51, -3.65), q(17.61, 3.704, -7.93), aft, trail, 0xbac5cc)
    g.quad(tip, q(18.47, 5.29, -7.9), q(18.47, 5.29, -8.72), aft, colour)
    for (const u of [6, 10, 14]) {
      const h = 2.026 + 0.081 * (u - 1)
      g.rod(q(u, h, -3.12 - u * 0.13), q(u, h, -5.43 - u * 0.177), 0.169 * scale, alloy, 5, 0.036 * scale)
    }
    // Engine nacelles, pylons, fan discs and spinner cones.
    const engine = (v: number) => q(5.663, 1.846, v)
    box(5.663 * s, 2.67, 1.33, 0.36, 1.204, 2.69, alloy)
    g.rod(engine(-0.36), engine(3.116), 1.049 * scale, white, 12, 1.224 * scale)
    g.rod(engine(-0.36), engine(-1.358), 0.882 * scale, alloy, 10, 0.641 * scale)
    g.rod(engine(3.115), engine(3.295), 1.225 * scale, alloy, 12)
    g.rod(engine(3.295), engine(3.328), 1.044 * scale, 0x19222d, 12)
    g.rod(engine(3.332), engine(3.62), 0.26 * scale, alloy, 8, 0.047 * scale)
    g.quad(
      q(0.42, 4.753, -13.52),
      q(6.814, 5.021, -16.941),
      q(6.814, 5.019, -18.195),
      q(0.42, 4.791, -17.619),
      alloy,
    )
    // Tail planes, fin and two-tone livery.
    const a = q(0.113, 5.23, -9.92),
      b = q(0.104, 5.28, -17.774),
      c = q(0.045, 11.72, -18.61),
      d = q(0.045, 11.72, -16.64)
    g.quad(a, b, c, d, colour)
    g.quad(
      q(0.131, 6.39, -13.123),
      q(0.131, 7.676, -14.323),
      q(0.105, 10.5, -17.95),
      q(0.116, 9.11, -17.53),
      white,
    )
    // Paired main gear and the two nose wheels.
    g.rod(q(3.02, 0.46, -2.79), q(3.02, 2.465, -2.79), 0.119 * scale, alloy, 6)
    for (const u of [2.766, 3.279]) {
      g.rod(q(u - 0.16, 0.54, -2.79), q(u + 0.16, 0.54, -2.79), 0.518 * scale, 0x212732, 10)
      g.rod(q(u - 0.18, 0.54, -2.79), q(u + 0.18, 0.54, -2.79), 0.25 * scale, alloy, 8)
    }
    g.rod(q(0.06, 0.388, 13.41), q(0.32, 0.388, 13.41), 0.361 * scale, 0x25293a, 8)
    world.obstacle({
      p: [
        centre(1.22 * s, 2.82),
        centre(s * 17.61, -6.43),
        centre(s * 17.61, -8.315),
        centre(s * 1.18, -5.17),
      ],
      height: 4.2 * scale,
      minHeight: 2.08 * scale,
    })
    world.obstacle({
      p: [centre(s * 4.58, -1.16), centre(s * 6.75, -1.16), centre(s * 6.75, 3.37), centre(s * 4.58, 3.37)],
      height: 3.22 * scale,
    })
    const [gx, gz] = centre(s * 3.02, -2.79)
    world.block(gx, gz, 1.04 * scale, 1.04 * scale, 2.45 * scale)
  }
  g.rod(pt(0, 0.36, 13.41), pt(0, 2.26, 13.41), 0.097 * scale, alloy, 6)
  g.quad(
    pt(-0.113, 5.23, -9.92),
    pt(0.113, 5.23, -9.92),
    pt(0.045, 11.72, -16.64),
    pt(-0.045, 11.72, -16.64),
    colour,
  )
  g.foundation(first, x, z)
  world.obstacle({
    p: [
      centre(-1.96, 15),
      centre(0, 19),
      centre(1.96, 15),
      centre(1.96, -12),
      centre(0, -19.2),
      centre(-1.96, -12),
    ],
    height: 5.76 * scale,
  })
  world.obstacle({
    p: [centre(-0.28, -9.97), centre(0.28, -9.97), centre(0.28, -18.61), centre(-0.28, -18.61)],
    height: 11.72 * scale,
    minHeight: 5 * scale,
  })
}

export function airport(g: Batch, world: World, runways: Runway[], ix: number, iz: number) {
  if (ix < 6 || ix > 10 || iz < 3 || iz > 8) return
  const owns = (x: number, z: number) => Math.floor(x / 1000) === ix && Math.floor(z / 1000) === iz
  for (const area of world.city.surfaces) {
    // The map builder retains a clipped taxiway centreline with each polygon.
    if (area.kind === 'runway' && 'axis' in area && Array.isArray(area.axis)) {
      g.path(area.axis, 0.285, 0.048, yellow, types.lines)
    }
  }
  const priority = runways.find((r) => r.ref === '05/23')
  for (const r of runways) strip(g, r, owns, r.ref.startsWith('15') ? priority : undefined)
  for (const stand of stands) if (owns(stand[0], stand[1])) airliner(g, world, stand)
}
