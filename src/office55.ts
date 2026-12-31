import { facade, chalk, silver } from './architecture.ts'
import { type Batch, type V, types } from './geometry.ts'
import type { Building, World } from './world.ts'

const stone = 0xb8b2a5,
  reveal = 0x3b3636,
  bronze = 0x827364
const angle = -Math.atan2(35.4, 34.8)

// The parking entrance is one grade lower than the approach on City Centre
// Drive. Keep the high corner level and continue the podium down the slope.
function podium(g: Batch, b: Building) {
  g.polygon(b, 5.02, 0xa69987, types.panel, -0.18, 0x87817b)
  for (let i = 0; i < b.p.length; i++) {
    const [x, z] = b.p[i],
      [u, v] = b.p[(i + 1) % b.p.length]
    const w = Math.hypot(u - x, v - z)
    const { box } = facade(g, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    box(0, 5.22, 0, w + 0.05, 0.45, 0.29, stone)
    box(0, 5.47, 0, w + 0.1, 0.077, 0.36, 0x71706d)
    if (w < 5) continue
    box(0, 4.29, -0.08, w, 0.19, 0.25, reveal)
    // Short wings overlooking the surface lot have slit windows. Deep-cut
    // ventilation grilles run along the two longer garage elevations.
    const bays = Math.max(1, Math.round(w / 5.7)),
      width = (w - 0.95) / bays
    for (let j = 0; j < bays; j++) {
      const a = width * (j + 0.5 - bays / 2)
      if (i === 12) continue
      if (i === 0 || i === 8) {
        box(a, 2.92, -0.064, width - 0.59, 1.56, 0.14, 0x303536)
        for (let k = 0; k < 5; k++) box(a, 2.28 + k * 0.31, -0.16, width - 0.56, 0.078, 0.11, bronze)
      } else {
        box(a, 2.98, -0.082, width - 0.46, 1.73, 0.16, 0x8d918a, types.smoked)
        box(a, 2.08, -0.125, width - 0.39, 0.12, 0.24, 0xc6bdad)
        for (const d of [-1, 1]) box(a + (d * (width - 0.52)) / 6, 2.98, -0.17, 0.06, 1.72, 0.089, 0xbdb5aa)
      }
    }
  }
}

// Recessed ribbons turn the corners. The bronze mullions group the glazing
// into five-pane bays, with thin shadow lines below each projecting sill.
function ribbons(g: Batch, x: number, z: number) {
  const f = facade(g, x, z, angle)
  f.box(0, 5.13, 0, 49.5, 0.32, 32.2, reveal)
  const pitch = 4.08
  for (let level = 0; level < 10; level++) {
    const h = 5.29 + level * pitch
    f.box(0, h + 0.91, 0, 49.77, 1.86, 32.53, stone)
    f.box(0, h + 1.88, 0, 49.52, 0.128, 32.28, 0x8b8377)
    f.box(0, h + 4.012, 0, 49.61, 0.154, 32.37, reveal)
  }
  for (let face = 0; face < 4; face++) {
    const side = face % 2 === 1
    const w = side ? 31.94 : 49.18,
      n = side ? 20 : 30
    const [u, , v] = f.p([0, 24.59, 0, -24.59][face], 0, [-15.97, 0, 15.97, 0][face])
    const { box, p } = facade(g, u, v, angle - (face * Math.PI) / 2)
    for (let level = 0; level < 10; level++) {
      const h = 7.22 + level * pitch
      g.quad(
        p(-w * 0.5, h, 0),
        p(w * 0.5, h, 0),
        p(w * 0.5, h + 2.02, 0),
        p(-w * 0.5, h + 2.02, 0),
        level % 3 === 0 ? 0xbeb8ad : 0xd3cbb7,
        types.mirror,
        n * 1.55,
        2,
      )
      for (let j = 0; j < n; j += 5) {
        const a = w * (j / n - 0.5)
        box(a, h + 1.01, -0.047, 0.155, 2.06, 0.109, bronze)
      }
    }
    // Vertical access and mechanical shafts interrupt the short elevations.
    if (side) {
      box(0, 25.69, -0.29, 4.76, 40.84, 0.79, 0x988d80)
      for (const d of [-1, 1]) box(d * 2.2, 25.73, -0.72, 0.13, 40.83, 0.12, 0xc5beb1)
      for (let j = -1; j <= 1; j++) box(j * 1.27, 25.72, -0.703, 0.053, 40.83, 0.05, 0x695f54)
    }
  }
}

function crown(g: Batch, x: number, z: number) {
  const { box } = facade(g, x, z, angle)
  box(0, 49.55, 0, 49.86, 6.94, 32.59, stone)
  box(0, 53.07, 0, 49.99, 0.134, 32.77, 0x99948a)
  box(0, 53.156, 0, 49.23, 0.06, 32.12, 0x908e88, types.roofing)
  for (const d of [-1, 1]) {
    for (let i = -14; i <= 14; i++) box(1.653 * i, 49.56, d * 16.306, 0.031, 6.84, 0.036, 0x9d968b)
    for (let i = -9; i <= 9; i++) box(d * 24.935, 49.56, 1.623 * i, 0.036, 6.84, 0.031, 0x9d968b)
  }
  // Upper left of the broad face looking towards Hurontario, as in the
  // October 2024 view from the Burnhamthorpe intersection.
  const { p } = facade(g, x, z, angle)
  g.quad(
    p(-22.3, 48.33, -16.389),
    p(-6.13, 48.33, -16.389),
    p(-6.13, 51.41, -16.389),
    p(-22.3, 51.41, -16.389),
    84 << 16,
    types.sign,
  )
  // Low screened mechanical spaces match the raised centre of the DSM.
  box(-1.1, 53.98, -1.55, 20.4, 1.7, 10.6, 0xa4a3a0, types.panel)
  box(-1.1, 54.88, -1.55, 20.75, 0.19, 10.95, 0xc6c4bc)
  for (let i = 0; i < 3; i++) {
    box(12.5, 53.8, i * 4 - 6, 4.5, 1.27, 3.35, 0xa8a9a2)
    for (let j = -3; j <= 3; j++) box(12.5, 54.48, i * 4 - 6 + j * 0.37, 3.87, 0.075, 0.17, 0x676a6b)
  }
}

function lobby(g: Batch, x: number, z: number) {
  const { box, sign } = facade(g, x, z, angle + 0.024)
  box(0, 2.08, 0, 13.46, 4.2, 0.28, 0x849ba2, types.smoked)
  for (let i = -5; i <= 5; i++) box(i * 1.27, 2.09, -0.19, 0.092, 4.22, 0.164, silver)
  for (const d of [-1, 1]) {
    box(d * 3.35, 3.04, -0.22, 6.74, 0.126, 0.18, silver)
    box(d * 1.24, 1.05, -0.246, 2.57, 0.095, 0.092, silver)
    box(d * 0.16, 1.25, -0.33, 0.053, 0.71, 0.062, chalk)
  }
  box(0, 4.01, -0.95, 12.96, 0.46, 2.39, 0x4b4944)
  box(0, 4.24, -0.95, 13.12, 0.082, 2.57, 0xd3ccbb)
  sign(85, 0, 4.01, -2.2, 5.4, 0.43)
  for (let j = -3; j <= 3; j++) box(j * 1.64, 3.77, -1.51, 0.16, 0.034, 0.17, 0xffedc4, types.glow)
}

export function office55(g: Batch, world: World) {
  const base = world.city.buildings.find((b) => b.id === 142306317)
  const tower = world.city.buildings.find((b) => b.id === 95385492)
  if (!base || !tower) return
  // OSM gives 53 m and eleven storeys. The NRCan surface median is 54.46 m
  // above the sloped terrain, including equipment on the mechanical roof.
  const first = g.positions.length
  const x = 730.15,
    z = 153.4
  podium(g, base)
  ribbons(g, x, z)
  crown(g, x, z)
  const door: V = facade(g, x, z, angle).p(-21.48, 0, -22.35)
  lobby(g, door[0], door[2])
  g.foundation(first, 729.5, 198.4)
}
