import { type Batch, types } from './geometry.ts'
import { type World, type Point } from './world.ts'
import { facade, silver, chalk, charcoal } from './architecture.ts'
import { windowWall, swing, warm } from './mall-glass.ts'

export type Face = ReturnType<typeof facade>
export type Group = (x: number, z: number, id: string) => Batch
export const stone = 0xd7d0c4
export const steel = 0x536067

export function point({ p }: Face, u: number, v: number): Point {
  const [x, , z] = p(u, 0, v)
  return [x, z]
}

export function obstacle(
  world: World,
  f: Face,
  u: number,
  v: number,
  w: number,
  d: number,
  height: number,
  minHeight?: number,
) {
  const p = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j]) => point(f, u + (i * w) / 2, v + (j * d) / 2))
  world.obstacle({ p, height, minHeight })
}

// The glass shader uses a 1.55 × 2 metre module. Supply an integer number
// of panes per actual bay so the frames stop at each precast pier.
export function wall(
  g: Batch,
  { p }: Face,
  u: number,
  lo: number,
  hi: number,
  v: number,
  w: number,
  panes: number,
  rows: number,
  c = 0xc5d8e1,
  k = types.mirror,
) {
  g.quad(
    p(u - w / 2, lo, v),
    p(u + w / 2, lo, v),
    p(u + w / 2, hi, v),
    p(u - w / 2, hi, v),
    c,
    k,
    panes * 1.55,
    rows * 2,
  )
}

export function officeDoors(
  g: Batch,
  glazing: Batch | undefined,
  f: Face,
  u: number,
  v: number,
  h: number,
  count = 4,
) {
  const { box } = f
  const w = count * 1.08 + 2.44
  // Recessed lobby with a stone return, revolving vestibule beyond the entry,
  // and a continuous line of recessed lights in the soffit.
  box(u, h / 2, v + 2.82, w, h, 0.25, 0x47545a, types.panel)
  for (const s of [-1, 1]) {
    box(u + (s * w) / 2, h / 2, v + 1.4, 0.18, h, 3, stone, types.plaster)
    box(u + s * (w / 2 - 0.58), 1.31, v + 0.7, 0.85, 2.63, 0.16, 0x363e47)
    windowWall(g, glazing, f, u + s * (w / 2 - 0.65), 0.09, 2.77, v, 1.18, 1, steel)
  }
  box(u, h - 0.17, v + 1.33, w, 0.32, 2.95, 0xa69981)
  box(u, 1.14, v + 2.58, w - 0.35, 0.19, 0.23, 0xb0b5b2)
  for (let j = -2; j <= 2; j++)
    box(u + (j * (w - 0.78)) / 4, h - 0.345, v + 0.72, 0.23, 0.047, 0.23, warm, types.glow)
  swing(g, glazing, f, u, v, count, 1.08, 2.64)
  windowWall(g, glazing, f, u, 2.81, h - 0.08, v, w - 0.1, count + 2, steel)
}

// Paired fan housings, a finned condenser and service pipework.
export function condenser(g: Batch, f: Face, u: number, y: number, v: number) {
  const { p, box } = f
  box(u, y + 0.19, v, 5.55, 0.37, 3.58, steel)
  box(u, y + 0.93, v, 5.24, 1.13, 3.19, 0x858e90, types.panel)
  box(u, y + 1.55, v, 5.35, 0.14, 3.3, 0xd1d0c9)
  for (const s of [-1, 1]) {
    box(u, y + 0.92, v + s * 1.61, 4.72, 0.86, 0.06, 0x42494a)
    for (let i = 0; i < 4; i++) box(u, y + 0.68 + i * 0.17, v + s * 1.65, 4.73, 0.045, 0.062, 0xa9ada8)
    const x = u + s * 1.24
    g.cylinder(...p(x, y + 1.61, v), 1.11, 0.24, silver, 10)
    g.cylinder(...p(x, y + 1.84, v), 0.99, 0.04, charcoal, 10)
    for (const a of [-0.55, 0, 0.55]) box(x + a, y + 1.9, v, 0.038, 0.046, a === 0 ? 2 : 1.76, 0xa6a8a7)
  }
  box(u + 2.92, y + 0.42, v, 0.61, 0.45, 0.83, 0x999fa1)
  box(u + 3.16, y + 0.27, v + 1.19, 0.15, 0.26, 2.11, chalk)
}

export function stripe(
  g: Batch,
  x: number,
  z: number,
  xx: number,
  zz: number,
  width: number,
  y: number,
  c: number,
  k = types.paint,
) {
  g.ground((x + xx) / 2, (z + zz) / 2, width, Math.hypot(xx - x, zz - z), y, c, k, Math.atan2(xx - x, zz - z))
}

// Low planted limestone wall. Independent pads follow the drop to Cooksville Creek.
export function screen(
  g: Batch,
  world: World,
  x: number,
  z: number,
  xx: number,
  zz: number,
  w = 1.1,
  h = 1.14,
) {
  const span = Math.hypot(xx - x, zz - z)
  const f = facade(g, (x + xx) / 2, (z + zz) / 2, Math.atan2(z - zz, xx - x))
  f.box(0, 0.238, 0, span, 0.6, w, stone, types.plaster)
  f.box(0, 0.545, 0, span + 0.06, 0.1, w + 0.06, chalk)
  f.box(0, 0.612, 0, span - 0.16, 0.057, w - 0.23, 0x46332a)
  if (h > 0.72) {
    const n = Math.ceil(span / 2.1)
    for (let j = 0; j < n; j++)
      f.box(
        span * ((j + 0.5) / n - 0.5),
        0.54 + (h - 0.54) * 0.5,
        0,
        span / n - 0.04,
        h - 0.54,
        w - 0.33,
        j % 2 ? 0x41652f : 0x506e32,
        types.foliage,
      )
  }
  obstacle(world, f, 0, 0, span, w, h)
}
