import { Batch, types } from './geometry.ts'
import footprints from './lake-skyline.json' with { type: 'json' }

// Very distant scenery only. Coordinates and heights remain in game metres.
// The renderer compresses the distance and size by the same factor about
// the eye, preserving bearings and angular heights inside the far clip plane.
export function lakeSkyline() {
  const g = new Batch()
  // Lake Ontario is about 74 m above sea level. Downtown Toronto is slightly
  // higher, with an apparent drop of about 26 m due to curvature at the CN
  // Tower's 18.8 km range from Port Credit. Inland grades are estimates.
  const base = -76
  for (const [x, z, h, w] of footprints) {
    const d = Math.hypot(x, z + 6591)
    const drop = (d * d) / 12742000
    const rise = Math.max(3, Math.min(39, 10 + (z + 11588) * 0.013))
    const y = base + rise - drop
    g.box(x, y + h * 0.5 - 18, z, w, h + 36, w * 0.92, 0x697d8b, -0.28)
    if (h > 160) g.box(x, y + h - 3, z, w * 0.54, 16, w * 0.54, 0x637986, -0.28)
  }
  // 43.642566 N, 79.387056 W. The main deck, upper pod and 553.33 m
  // antenna tip are the distinctive breaks in the outline across the water.
  const x = 18127.1,
    z = -11587.6,
    y = base + 7 - 27.7
  const ring = (a: number, b: number, r: number, s: number) =>
    g.cylinder(x, y + a, z, r, b - a, 0x536575, 12, s)
  ring(-35, 317, 25, 10.5)
  ring(317, 338, 10.5, 28)
  ring(338, 353, 28, 29)
  ring(353, 366, 29, 20)
  ring(366, 373, 20, 9)
  ring(373, 441, 9, 5.6)
  ring(441, 447, 5.6, 10)
  ring(447, 452, 10, 7)
  ring(452, 553.33, 5.3, 2.04)
  for (let i = 3; i < g.colors.length; i += 4) g.colors[i] = types.horizon
  return g
}
