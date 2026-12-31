// Three boarding faces. Their 1 m DSM profile resolves a long canopy on the
// east half and free-standing shelters on the west. Platform furniture and
// guard fencing follow Chris Woodrich, Commons 173848453 and 173848455.
import { facade } from './architecture.ts'
import { oakvilleLevel, platformZ } from './clarkson-rail.ts'
import { type Batch, type V, types } from './geometry.ts'
import { windowWall } from './mall-glass.ts'
import { elevation } from './terrain.ts'
import type { Point, World } from './world.ts'

const steel = 0xa1a6a4,
  graphite = 0x363e42,
  ivory = 0xe5e5df,
  stone = 0xbbb6ac,
  paint = 0xffcc40
const sides = [-1, 1]
function platform(
  g: Batch,
  world: World,
  glass: Batch | undefined,
  datum: number,
  a: number,
  b: number,
  island: boolean,
) {
  const w = island ? 3.133 : 2.433
  const z = (x: number) => platformZ(x, island)
  const angle = -Math.atan(island ? 0.0453 : 0.0441)
  const at = (x: number, u: number): Point => [x, z(x) + u]
  const level = (x: number) => oakvilleLevel(x) - datum
  const p = (x: number, u: number, y: number): V => [x, level(x) + y, z(x) + u]
  const area = (lo: number, hi: number, u: number, v: number) => [at(lo, u), at(hi, u), at(hi, v), at(lo, v)]
  const strip = (x: number, t: number, u: number, y: number, v: number, h: number, col: number, mat = 0) =>
    g.quad(p(x, u, y), p(t, u, y), p(t, v, h), p(x, v, h), col, mat, t - x, Math.hypot(v - u, h - y))
  const bays = Math.ceil((b - a) / 5.021)
  for (let i = 0; i < bays; i++) {
    const x = a + ((b - a) * i) / bays,
      t = a + ((b - a) * (i + 1)) / bays
    strip(x, t, -w, 0.324, w, 0.324, 0x918b82, types.concrete)
    strip(x, t, -w, -0.161, -w, 0.325, stone)
    strip(x, t, w, -0.161, w, 0.325, stone)
    strip(x, x + 0.026, -w, 0.325, w, 0.325, 0x706c66)
    for (const s of island ? sides : [1]) {
      strip(x, t, s * w, 0.331, s * (w - 0.243), 0.331, ivory)
      strip(x, t, s * (w - 0.279), 0.33, s * (w - 0.653), 0.33, paint)
      strip(x, t, s * (w - 0.645), 0.343, s * (w - 0.693), 0.343, 0xeec45c)
    }
    if (!island) {
      strip(x, t, -w + 0.036, 0.354, -w + 0.036, 1.393, 0x394040, types.fence)
      g.rod(p(x, -w + 0.038, 0.31), p(x, -w + 0.038, 1.431), 0.039, steel, 5)
      g.rod(p(x, -w + 0.038, 1.41), p(t, -w + 0.038, 1.41), 0.038, graphite, 5)
    } else {
      // Inter-track barrier, with bolts and occasional danger boards.
      const fence = -7.293
      strip(x, t, fence, 0.04, fence, 1.331, 0x404441, types.fence)
      for (const q of [x, (x + t) / 2]) g.rod(p(q, fence, 0.02), p(q, fence, 1.404), 0.042, graphite, 4)
      g.rod(p(x, fence, 1.358), p(t, fence, 1.358), 0.047, graphite, 4)
      if (i % 8 === 1) facade(g, x, z(x) + fence, angle).sign(321, 0, level(x) + 0.85, -0.104, 0.869, 0.334)
      world.obstacle({ p: area(x, t, fence - 0.053, fence + 0.053), height: 1.404 })
      if (x < -5974) {
        const barrier = 8.036
        strip(x, t, barrier, -0.69, barrier, 3.132, 0x9d7461, types.panel)
        g.rod(p(x, barrier, -0.79), p(x, barrier, 3.237), 0.115, 0x87685b, 4)
      }
    }
  }

  const shelter = (left: number, right: number, long: boolean) => {
    left = Math.max(left, a)
    right = Math.min(right, b)
    if (left + 1.55 >= right) return
    const u = island ? 0 : -0.69,
      edge = island ? 2.246 : 1.876
    const count = Math.ceil((right - left) / 6.353)
    world.obstacle({ p: area(left, right, u - edge, u + edge), minHeight: 3.354, height: 3.944 })
    for (let i = 0; i < count; i++) {
      const x = left + ((right - left) * i) / count,
        t = left + ((right - left) * (i + 1)) / count
      strip(x, t, u - edge, 3.806, u + edge, 3.806, 0xbbbbb6, types.roofing)
      strip(x, t, u - edge, 3.552, u + edge, 3.552, 0xb4b2a8)
      for (const side of sides) {
        strip(x, t, u + side * edge, 3.556, u + side * edge, 3.831, 0xb9bcbd)
        strip(x, t, u + side * edge, 3.788, u + side * edge, 3.85, ivory)
      }
      const h = level(x),
        f = facade(g, x, z(x) + u, angle)
      f.box(0.366, h + 1.906, 0, 0.174, 3.185, 0.211, graphite)
      f.box(0.368, h + 3.426, 0, 0.175, 0.189, edge * 2 - 0.368, graphite)
      f.box(0.365, h + 0.546, 0, 0.289, 0.423, 0.321, stone)
      if (i % 2 === 0) f.box((t - x) / 2, h + 3.501, 0.455, 1.265, 0.082, 0.183, 0xfff6cd, types.glow)
      const screen = !long || i % 5 === 2 || i % 5 === 3
      if (screen) {
        const size = t - x - 1.011,
          w = island ? 0.817 : 1.106
        const centre = (t + x) / 2,
          lo = level(centre)
        const side = facade(g, centre, z(centre) + u, angle)
        side.box(0, lo + 0.571, 0, size, 0.492, w * 2, stone, types.masonry)
        for (const s of sides) {
          windowWall(g, glass, side, 0, lo + 0.839, lo + 3.445, s * w, size, 3, 0x576165, 0x91aaad)
          side.box(0, lo + 1.209, s * w, size, 0.079, 0.106, steel)
          const end = facade(g, ...at(centre + (s * size) / 2, u), angle + Math.PI / 2)
          windowWall(g, glass, end, 0, lo + 0.813, lo + 3.439, 0, w * 2, 2, 0x6c7679, 0x87a4a6)
        }
        side.box(0.07, lo + 0.914, 0.061, size - 0.755, 0.163, 0.497, graphite)
        if (i % 2 === 0) side.sign(351, 0.302, lo + 2.451, -w - 0.126, 1.909, 0.409)
        world.obstacle({ p: area(x + 0.489, t - 0.489, u - w, u + w), height: 3.541 })
      } else if (i % 3 === 0) {
        // Downward-sloping steel seat pans and cantilevered back rests.
        for (let j = 0; j < 4; j++) {
          f.box(1.737 + 0.587 * j, h + 0.806, 0.013, 0.536, 0.103, 0.495, steel)
          f.box(1.737 + 0.587 * j, h + 1.132, -0.198, 0.533, 0.553, 0.115, steel)
        }
        for (const j of [1.945, 3.106]) f.box(j, h + 0.58, 0.052, 0.121, 0.518, 0.212, graphite)
      }
    }
  }
  if (island) {
    shelter(-6039.5, -6023.9, false)
    shelter(-5992, -5863.81, true)
    shelter(-5838, -5826, false)
  } else {
    shelter(-6049.9, -6036.1, false)
    shelter(-6018.5, -6006.5, false)
    shelter(-5992, -5777.11, true)
  }
  // Lamps and platform numbers align in pairs across the tracks. Every
  // fourth pole carries a blue and yellow ten-coach stopping marker.
  for (let j = 0; j < 22; j++) {
    const x = -6100.8 + 15.117 * j
    if (x < a || x >= b) continue
    const u = island ? 0 : -1.443,
      h = level(x)
    const f = facade(g, x, z(x) + u, angle + Math.PI / 2)
    g.cylinder(x, h + 0.31, z(x) + u, 0.243, 0.284, stone, 8)
    g.cylinder(x, h + 0.56, z(x) + u, 0.083, 6.972, steel, 7, 0.061)
    for (const s of sides) {
      f.box(s * 0.381, h + 7.473, 0, 0.777, 0.081, 0.151, steel)
      f.box(s * 0.668, h + 7.445, 0, 0.454, 0.092, 0.343, graphite)
      f.box(s * 0.668, h + 7.376, 0, 0.412, 0.05, 0.304, 0xfff4da, types.glow)
      if (!island && s === 1) continue
      const id = island ? (s < 0 ? 313 : 314) : 315
      f.sign(id, s * 0.453, h + 2.768, -0.088, 0.582, 0.618)
      facade(g, x, z(x) + u, angle - Math.PI / 2).sign(id, -s * 0.453, h + 2.768, -0.094, 0.582, 0.618)
    }
    if (j % 4 === 0) f.sign(362, -0.476, h + 3.241, -0.122, 0.559, 0.332)
    if (j % 6 === 2) f.sign(357, -0.342, h + 2.26, -0.154, 1.287, 0.249)
  }
}

export function platformPair(g: Batch, world: World, ix: number, iz: number, glass?: Batch) {
  const first = g.positions.length,
    clear = glass?.positions.length ?? 0
  const datum = 150 + elevation(-4250, -8350)
  const draw = (left: number, right: number, island: boolean) =>
    platform(g, world, glass, datum, left, right, island)
  if (iz === -6) {
    if (ix === -7) draw(-6106.44, -6000, true)
    else {
      draw(-6000, -5786.51, true)
      draw(-5840.9, -5773.474, false)
    }
  } else if (ix === -7) draw(-6105.7, -6000, false)
  else draw(-6000, -5840.9, false)
  g.foundation(first, -4250, -8350)
  glass?.foundation(clear, -4250, -8350)
}
