import { Batch, offset, yrot, types, type V } from './geometry.ts'
import { inRing, random } from './spatial.ts'
import type { Shape } from './world.ts'

export const silver = 0xbfc7c8,
  jade = 0x79b5b7,
  chalk = 0xe5e3dd,
  charcoal = 0x33363b

// Local X runs along the façade, positive Z runs into the building.
export function facade(g: Batch, x: number, z: number, yaw = 0) {
  const p = (u: number, y: number, v: number): V => offset([x, 0, z], yrot(u, y, v, yaw))
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, c: number, k = 0) =>
    g.box(...p(u, y, v), w, h, d, c, yaw, k)
  function sign(id: number, u: number, y: number, v: number, w: number, h: number) {
    box(u, y, v + 0.09, w + 0.08, h + 0.08, 0.14, charcoal)
    g.quad(
      p(u - w / 2, y - h / 2, v),
      p(u + w / 2, y - h / 2, v),
      p(u + w / 2, y + h / 2, v),
      p(u - w / 2, y + h / 2, v),
      id << 16,
      types.sign,
    )
  }
  return { p, box, sign }
}

// Use deterministic placement within the ring so roof equipment stays on its wing.
export function mechanical(g: Batch, shape: Shape, h: number, seed: number) {
  const rand = random(seed)
  const xs = shape.p.map((p) => p[0]),
    zs = shape.p.map((p) => p[1])
  const l = Math.min(...xs),
    b = Math.min(...zs),
    w = Math.max(...xs) - l,
    d = Math.max(...zs) - b
  if (w < 21 || d < 21) return
  for (let i = 0; i < Math.min(90, (w * d) / 1350); i++) {
    const x = l + rand() * w,
      z = b + rand() * d
    if (![-4, 4].every((u) => [-3, 3].every((v) => inRing(x + u, z + v, shape.p)))) continue
    g.ground(x + 1, z + 0.8, 6.5, 4.5, h + 0.036, 0x727477, types.roofing)
    g.box(x, h + 0.7, z, 4.7, 1.4, 2.72, 0x9c9fa1)
    g.box(x, h + 1.42, z, 4.88, 0.19, 2.9, 0xd2d2cc)
    for (const s of [-1, 1]) g.cylinder(x + s, h + 1.51, z, 0.78, 0.09, 0x485257, 10)
  }
}
