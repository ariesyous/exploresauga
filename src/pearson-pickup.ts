import { type Batch, types } from './geometry.ts'
import { facade, silver } from './architecture.ts'
import { parked } from './parked.ts'
import survey from './pearson-survey.json' with { type: 'json' }

// The T1 pick-up road and departures curb have different radii and floors.
// Centre lines are surveyed. The parked vehicles and lane posts form a
// temporary scene based on the reference photographs.
const centre = [9628.01, 5049.13]
const position = (t: number, r: number): [number, number] => [
  centre[0] - Math.cos(t) * r,
  centre[1] - Math.sin(t) * r,
]

type Stop = { x: number; z: number; angle: number; van: boolean; colour: number }
function stops(path: number[][], offset: number, positions: number[]) {
  const out: Stop[] = []
  for (const [i, angle] of positions.entries()) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    // Intersect the sight line from the terminal centre with this curb.
    for (let j = 1; j < path.length; j++) {
      const [u, v] = path[j - 1],
        dx = path[j][0] - u,
        dz = path[j][1] - v
      const t = ((centre[0] - u) * s - (centre[1] - v) * c) / (dx * s - dz * c)
      if (t < 0 || t > 1 || !Number.isFinite(t)) continue
      out.push({
        x: u + t * dx - offset * c,
        z: v + t * dz - offset * s,
        angle: Math.atan2(dx, dz),
        van: i % 3 === 1,
        colour: [0.27, 0.015, 0.23, 0.06, 0.43, 0.81][i % 6],
      })
      break
    }
  }
  return out
}
const arriving = stops(
  survey.arrivals[5][2] as number[][],
  2.33,
  [0.177, 0.221, 0.393, 0.806, 0.849, 1.128, 1.17, 1.31],
)
const departing = stops(
  survey.departures[11][2] as number[][],
  3.59,
  [0.053, 0.147, 0.355, 0.399, 0.547, 0.717, 0.851, 1.14, 1.18, 1.412],
)

// Apply a parked vehicle's footprint only on its own level. Approaching
// at ground level or crossing the same location on another deck is safe.
export function terminalObstruction(kind: string, x: number, z: number, r: number) {
  if (x < 9422 || x > 9635 || z < 4848 || z > 5025) return false
  const pickups = kind === 'arrivals' ? arriving : kind === 'departures' ? departing : undefined
  if (!pickups) return false
  for (const p of pickups) {
    const a = x - p.x,
      b = z - p.z
    if (Math.abs(a) > r + 2.7 || Math.abs(b) > r + 2.7) continue
    const c = Math.cos(p.angle),
      s = Math.sin(p.angle)
    const across = Math.max(0, Math.abs(c * a - s * b) - 0.92)
    const along = Math.max(0, Math.abs(s * a + c * b) - 2.17)
    if (across * across + along * along <= r * r) return true
  }
  return false
}

export function passengerPickups(g: Batch) {
  for (const row of [arriving, departing]) {
    const y = row === arriving ? 6 : 17.6
    for (const { x, z, angle, colour, van } of row) {
      let i = 0
      parked(g, x, z, y + 0.044, angle, () => (i++ === 0 ? colour : van ? 0.16 : 0.88))
      const f = facade(g, x, z, angle)
      f.box(0, y + 0.574, -2.235, 0.328, 0.163, 0.017, 0xe1dcc5)
      if (van) {
        for (const side of [-1, 1]) f.box(side * 0.64, y + 1.816, -0.52, 0.053, 0.061, 1.859, 0x272830)
      } else {
        f.box(0, y + 1.562, -0.13, 0.678, 0.166, 0.23, 0xf0d286)
        for (let j = -2; j <= 2; j++) f.box(j * 0.108, y + 1.56, -0.252, 0.06, 0.081, 0.019, 0x282823)
      }
    }
  }
  // The traffic island has a low plinth with steel rails and breaks
  // beside each crossing. Follow the curve without a long flat chord.
  for (const [a, b] of [
    [-0.055, 0.192],
    [0.267, 0.508],
    [0.581, 0.794],
    [0.886, 1.092],
    [1.19, 1.423],
  ]) {
    const n = Math.ceil(((b - a) * 159) / 2.56)
    for (let i = 0; i < n; i++) {
      const t = a + ((b - a) * i) / n,
        v = a + ((b - a) * (i + 1)) / n
      const [x, z] = position(t, 159.26),
        [u, w] = position(v, 159.26)
      const width = Math.hypot(x - u, z - w)
      const f = facade(g, (x + u) * 0.5, (z + w) * 0.5, Math.atan2(z - w, u - x))
      f.box(0, 6.132, 0, width + 0.009, 0.389, 0.476, 0x9b9791, types.concrete)
      f.box(0, 6.341, 0, width + 0.018, 0.073, 0.527, 0xc4beb2)
      g.cylinder(x, 6.32, z, 0.046, 0.829, 0x5b6267, 6)
      if (i === n - 1) g.cylinder(u, 6.32, w, 0.046, 0.829, 0x5b6267, 6)
      for (const h of [6.522, 6.799, 7.119]) g.rod([x, h, z], [u, h, w], h > 7 ? 0.052 : 0.029, silver, 6)
    }
  }
  for (const t of [0.247, 0.553, 0.752, 0.861, 1.396]) {
    for (const r of [168.5, 169.13, 169.76]) {
      const [x, z] = position(t, r)
      g.cylinder(x, 6.041, z, 0.125, 0.083, 0x2e3030, 8)
      g.cylinder(x, 6.11, z, 0.046, 0.942, 0xd54b22, 7)
      for (const y of [6.716, 6.849]) g.cylinder(x, y, z, 0.048, 0.085, 0xede7d9, 7)
    }
  }
}
