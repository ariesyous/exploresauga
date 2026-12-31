import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Point, World } from './world.ts'

// Aquitaine Trail lookout and fishing boardwalk (OSM 144187100). Extend
// both landings along their approach paths. The rounded platform is much
// wider than the walkway, so use the actual perimeter for collision.
const outline: Point[] = [
  [-6129.31, 6690.23],
  [-6129.51, 6687.53],
  [-6113.9, 6686.3],
  [-6116.7, 6646.6],
  [-6128.43, 6650.034],
  [-6129.19, 6647.115],
  [-6114.78, 6643.03],
  [-6115, 6637.7],
  [-6113.2, 6637.3],
  [-6110.7, 6637.1],
  [-6108.5, 6637.1],
  [-6106.2, 6637.6],
  [-6104.1, 6638.8],
  [-6102.7, 6640.2],
  [-6101.6, 6642.2],
  [-6101, 6644],
  [-6100.8, 6646.1],
  [-6101.4, 6647.7],
  [-6102.1, 6649.5],
  [-6103.5, 6651.3],
  [-6105.3, 6652.4],
  [-6107.5, 6653.6],
  [-6109.8, 6653.8],
  [-6113, 6654.2],
  [-6110.8, 6685.8],
  [-6110, 6685.7],
  [-6109.8, 6690.9],
  [-6113.7, 6691.3],
  [-6113.8, 6689.2],
]
function inside(x: number, z: number) {
  if (x < -6130 || x > -6100 || z < 6637 || z > 6692) return false
  let result = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [a, b] = outline[i],
      [u, v] = outline[j]
    if (b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b)) result = !result
  }
  return result
}

export function aquitainePier(Span: typeof Bridge): Bridge {
  class Pier extends Span {
    contains(x: number, z: number) {
      return inside(x, z)
    }
    // Bridge uses the distance to the closer edge as its walking limit.
    across(x: number, z: number) {
      let d = Infinity
      for (let i = 0; i < outline.length; i++) {
        if (i === 0 || i === 4) continue
        const [a, b] = outline[i],
          [c, e] = outline[(i + 1) % outline.length]
        const t = Math.max(
          0,
          Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)),
        )
        d = Math.min(d, Math.hypot(x - a - t * (c - a), z - b - t * (e - b)))
      }
      return this.width * 0.5 - d
    }
    carries() {
      return false
    }
    surface(x: number, z: number) {
      return elevation(x, z, (u, _, ground) => {
        const t = Math.max(0, Math.min(1, (u + 6128) / 6))
        return ground + (this.level - ground) * t * t * (3 - 2 * t)
      })
    }
    buildDeck(g: Batch, world: World) {
      const iron = 0x414844
      g.polygon({ p: outline }, 0.023, 0x73685d, types.concrete, -0.39, 0xb4997a)
      for (let i = 0; i < outline.length; i++) {
        if (i === 0 || i === 4) continue
        const [x, z] = outline[i],
          [u, v] = outline[(i + 1) % outline.length]
        const n = Math.ceil(Math.hypot(u - x, v - z) / 2.431)
        for (let k = 0; k < n; k++) {
          const p = (j: number, y: number): V => [x + ((u - x) * j) / n, y, z + ((v - z) * j) / n]
          const [a, , b] = p(k, 0),
            [c, , d] = p(k + 1, 0)
          if (k % 2 === 0 || n === 1) g.cylinder(a, -3.21, b, 0.13, 3.28, 0x5b5448, 6)
          g.rod(p(k, 0.02), p(k, 1.174), 0.062, iron, 5)
          for (const h of [0.114, 0.322, 0.589, 0.864, 1.143])
            g.rod(p(k, h), p(k + 1, h), h > 1 ? 0.059 : 0.026, iron, 5)
          world.obstacle({
            height: 1.89,
            p: [
              [a - 0.057, b - 0.049],
              [c - 0.057, d - 0.049],
              [c + 0.057, d + 0.049],
              [a + 0.057, b + 0.049],
            ],
          })
        }
      }
      // Narrow transverse joints, with longer boards across the lookout.
      for (let j = 0; j < 111; j++) {
        const t = (j + 0.5) / 111
        g.ground(
          -6114.47 + 2.224 * t,
          6654.3 + t * 31.36,
          2.841,
          0.259,
          0.041,
          [0xafa087, 0xb3a185, 0xb9a48d][j % 3],
          types.plain,
          0.069,
        )
      }
      for (let j = 0; j < 43; j++) {
        const z = 6637.53 + j * 0.359,
          x = -6109.792
        const w = Math.sqrt(Math.max(0, 8.22 ** 2 - (z - 6645.44) ** 2))
        const a = Math.max(-6114.39, x - w)
        g.ground((a + x + w) / 2, z, x + w - a, 0.341, 0.046, j % 2 ? 0xab977d : 0xb59e84)
      }
      for (const [x, z] of [
        [-6113.448, 6688.357],
        [-6112.262, 6644.447],
      ]) {
        g.cylinder(x, -3.31, z, 0.249, 3.28, 0x665d54, 6)
      }
    }
  }
  return new Pier('Lake Aquitaine Trail', -6114.1, 6664, 0, 20, 30, 14, 193.55)
}
