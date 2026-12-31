import { type Batch, types, type V } from './geometry.ts'
import { type Face, wall } from './speck-design.ts'

// The buff masonry, teal glass and folded copper ridges are shared by
// City Hall, the two civic walks and the original 1991 library.
export const buff = 0xe0c49d,
  sill = 0xbaa188,
  pale = 0xf0d8b1,
  shadow = 0x896e59
export const copper = 0x4d797a,
  seam = 0x2d4b51,
  teal = 0x629392

// A thin masonry reveal and recessed sill in front of each subdivided light.
// Use strips, not extruded boxes, for trim repeated hundreds of times.
export function light(
  g: Batch,
  f: Face,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  n = 1,
  m = 2,
  c = teal,
) {
  const l = u - w / 2,
    r = u + w / 2,
    b = y - h / 2,
    t = y + h / 2,
    p = f.p,
    front = v - 0.125
  g.quad(
    p(l - 0.11, b - 0.09, v - 0.02),
    p(r + 0.11, b - 0.09, v - 0.02),
    p(r + 0.11, t + 0.13, v - 0.02),
    p(l - 0.11, t + 0.13, v - 0.02),
    shadow,
  )
  wall(g, f, u, b, t, v - 0.044, w, n, m, c, types.smoked)
  g.quad(
    p(l - 0.105, b - 0.14, front),
    p(r + 0.105, b - 0.14, front),
    p(r + 0.105, b, v - 0.061),
    p(l - 0.105, b, v - 0.061),
    pale,
  )
}

// Four slopes, with a short ridge on non-square roofs. The stepped roof
// flashing is only a few centimetres proud of the panel.
export function hipRoof(
  g: Batch,
  x: number,
  z: number,
  y: number,
  w: number,
  d: number,
  rise: number,
  color = copper,
  glazed = false,
) {
  const dx = w / 2,
    dz = d / 2,
    u = Math.max(0, dx - dz),
    v = Math.max(0, dz - dx)
  for (const side of [-1, 1]) {
    const a: V = [x + dx * side, y, z - dz * side],
      b: V = [x + dx * side, y, z + dz * side],
      c: V = [x - dx * side, y, z + dz * side]
    const j: V = [x + u * side, y + rise, z + v * side],
      k: V = [x - u * side, y + rise, z + v * side],
      l: V = [x + u * side, y + rise, z - v * side]
    const panel = (a: V, b: V, c: V, d: V, n: number) => {
      if (c[0] === d[0] && c[2] === d[2]) g.tri(a, b, c, color, glazed ? types.mirror : types.plaster)
      else g.quad(a, b, c, d, color, glazed ? types.mirror : types.plaster, n, 10)
      g.rod(b, c, 0.076, seam, 4, 0.076, false)
      for (let i = 1; i < n; i++) {
        const t = i / n
        if (glazed) {
          const mix = (a: V, b: V): V => [
            a[0] + t * (b[0] - a[0]),
            a[1] + t * (b[1] - a[1]),
            a[2] + t * (b[2] - a[2]),
          ]
          g.rod(mix(a, d), mix(b, c), 0.048, seam, 4, 0.048, false)
        } else {
          const from: V = [a[0] + t * (b[0] - a[0]), y, a[2] + t * (b[2] - a[2])]
          const step = Math.min(dx, dz),
            run = Math.min(step, Math.hypot(b[0] - a[0], b[2] - a[2]) * Math.min(t, 1 - t))
          g.rod(
            from,
            [
              from[0] + Math.sign(d[0] - a[0]) * run * (a[0] === b[0] ? 1 : 0),
              y + (rise * run) / step,
              from[2] + Math.sign(d[2] - a[2]) * run * (a[2] === b[2] ? 1 : 0),
            ],
            0.034,
            seam,
            4,
            0.034,
            false,
          )
        }
      }
    }
    panel(a, b, j, l, Math.round(d / (glazed ? 2 : 1.2)))
    panel(b, c, k, j, Math.round(w / (glazed ? 2 : 1.2)))
  }
  g.box(x, y - 0.08, z, w + 0.14, 0.2, d + 0.14, seam)
}
