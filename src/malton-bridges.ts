import type { Bridge } from './bridges.ts'
import { type Batch, type V, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Road, World } from './world.ts'

// Scarboro Street crosses West Mimico Creek 34 m past the railway gates.
// The road falls towards the village. HRDEM's surface model measures 168.52 m
// at the west end and 167.92 m at the east end of OSM way 442447692.
export function maltonBridges(Span: typeof Bridge): Bridge[] {
  class Scarboro extends Span {
    private grade = (x: number, z: number, ground: number) => {
      const v = this.along(x, z)
      const t = Math.max(0, Math.min(1, (24 - Math.abs(v)) / 6))
      const level = this.level - 0.03 * v - 0.023 * Math.max(0, -v - 10) - 0.008 * Math.max(0, v - 10)
      return ground + Math.max(0, level - ground) * t * t * (3 - 2 * t)
    }

    surface(x: number, z: number) {
      return elevation(x, z, this.grade)
    }

    carries(road: Road) {
      return road.name === this.name && super.carries(road)
    }

    buildDeck(g: Batch, world: World) {
      const half = this.half,
        w = this.width / 2
      const p = (u: number, h: number, v: number): V => {
        const [x, z] = this.local(u, v)
        return [x, h, z]
      }
      const base = (u: number, v: number) => {
        const [x, z] = this.local(u, v)
        return Math.min(-0.705, elevation(x, z) - this.surface(x, z) - 0.18)
      }
      // Bring both concrete footways onto the same section as the pavement.
      // The two abutments sit just inside the outer edges of the creek cut.
      const angle = Math.atan2(this.s, this.c)
      g.ground(this.x, this.z, this.width, 46, 0.002, 0xaaa598, types.concrete, angle)
      g.ground(this.x, this.z, this.width, 2 * half, -0.684, 0x8b8882, types.concrete, angle)
      for (const side of [-1, 1]) {
        const v = side * (half - 0.274),
          edge = side * (w - 0.141)
        const [x, z] = this.local(side * 4.641, 0)
        g.ground(x, z, 2.609, half * 2 + 0.89, 0.105, 0xc5bfb4, types.concrete, angle)
        // Outer low parapet, horizontal galvanized rails and upright posts.
        for (let i = 0; i < 16; i++) {
          const a = (half + 4.148) * (i / 8 - 1),
            b = (half + 4.148) * ((i + 1) / 8 - 1)
          const low = (t: number) => (Math.abs(t) > half ? base(edge, t) : -0.684)
          g.quad(
            p(edge, low(a), a),
            p(edge, low(b), b),
            p(edge, 0.293, b),
            p(edge, 0.293, a),
            0xaca69a,
            types.concrete,
            b - a,
            1,
          )
          g.quad(
            p(edge, 0.293, a),
            p(edge, 0.293, b),
            p(edge - side * 0.291, 0.293, b),
            p(edge - side * 0.291, 0.293, a),
            0xd2cdc2,
          )
          g.quad(
            p(edge - side * 0.291, 0.293, a),
            p(edge - side * 0.291, 0.293, b),
            p(edge - side * 0.291, 0.012, b),
            p(edge - side * 0.291, 0.012, a),
            0xb0ab9d,
          )
          for (const h of [0.47, 0.837, 1.148]) {
            g.rod(p(edge - side * 0.138, h, a), p(edge - side * 0.138, h, b), 0.057, 0x90989b, 5)
          }
          g.rod(p(edge - side * 0.138, 0.282, a), p(edge - side * 0.138, 1.211, a), 0.072, 0x767d7f, 5)
        }
        for (let i = 0; i < 8; i++) {
          const a = w * (i / 4 - 1),
            b = w * ((i + 1) / 4 - 1)
          g.quad(
            p(a, 0.047, v),
            p(b, 0.047, v),
            p(b, base(b, v), v),
            p(a, base(a, v), v),
            0x9d978a,
            types.concrete,
            b - a,
            2,
          )
          const [px, pz] = this.local((a + b) / 2, v)
          const gap = this.surface(px, pz) - elevation(px, pz)
          if (gap > 1)
            world.obstacle({
              p: [
                this.local(a, v - 0.17),
                this.local(b, v - 0.17),
                this.local(b, v + 0.17),
                this.local(a, v + 0.17),
              ],
              height: gap - 0.119,
            })
        }
      }
    }
  }
  return [
    new Scarboro(
      'Scarboro Street',
      9526.25,
      8868.75,
      Math.atan2(14.5, 13.5),
      12.33,
      Math.hypot(14.5, 13.5),
      20,
      168.22,
    ),
  ]
}
