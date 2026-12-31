import { type Batch, cos, sin, types, yrot, offset, type V } from './geometry.ts'

const paints = [0xeceae6, 0x8a959d, 0x232831, 0x303e53, 0xbfc0c5, 0x962b2a, 0xe9edf2, 0x414243]

// Low-detail parked vehicles share a neighbourhood draw call. The player car uses its own model.
export function parked(g: Batch, x: number, z: number, h: number, a: number, rng: () => number) {
  const c = paints[Math.floor(rng() * paints.length)]
  const suv = rng() < 0.38,
    y = suv ? 1.72 : 1.44
  const p = (u: number, b: number, v: number): V => offset([x, h, z], yrot(u, b, v, a))
  const ring = (w: number, y: number, back: number, front: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const t = ((i + 0.5) * Math.PI) / 6
      const profile = (v: number) => Math.sign(v) * Math.abs(v) ** 0.27
      return p(w * profile(sin(t)), y, (back + front) / 2 + ((front - back) * profile(cos(t))) / 2)
    })
  const belt = ring(0.9, 0.86, -2.17, 2.12)
  const sill = ring(0.878, 0.89, suv ? -2.04 : -1.63, 1.25)
  const roof = ring(0.716, y, suv ? -1.71 : -1.08, 0.55)
  g.ground(x + 0.1, z + 0.1, 2.06, 4.53, h + 0.019, 0x36393c, 0, a)
  g.shell([ring(0.86, 0.16, -2.1, 2.09), ring(0.955, 0.49, -2.21, 2.23), belt, sill], c, types.paint)
  g.shell([sill, roof], 0x263649, types.windscreen)
  for (let i = 1; i < 11; i++) g.tri(roof[0], roof[i], roof[i + 1], c)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      const v = d * 1.39
      g.quad(
        p(s * 0.943, 0.008, v - 0.36),
        p(s * 0.943, 0.008, v + 0.36),
        p(s * 0.956, 0.728, v + 0.36),
        p(s * 0.956, 0.728, v - 0.36),
        0x25252a,
        types.tyre,
      )
      g.quad(
        p(s * 0.82, 0.51, 2.163 * d),
        p(s * 0.43, 0.51, 2.219 * d),
        p(s * 0.41, 0.73, 2.188 * d),
        p(s * 0.79, 0.73, 2.102 * d),
        d > 0 ? 0xdce4e7 : 0xb2272d,
      )
    }
    g.quad(
      p(s * 0.88, 0.89, -0.32),
      p(s * 0.88, 0.89, -0.2),
      p(s * 0.73, y, -0.2),
      p(s * 0.73, y, -0.32),
      0x1b1c21,
    )
  }
  g.quad(p(-0.55, 0.25, 2.205), p(0.55, 0.25, 2.205), p(0.45, 0.59, 2.231), p(-0.45, 0.59, 2.231), 0x22252a)
}
