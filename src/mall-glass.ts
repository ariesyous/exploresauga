import { type Batch, type V, types } from './geometry.ts'
import { type facade, silver, chalk } from './architecture.ts'

type Face = ReturnType<typeof facade>
const graphite = 0x262c30
export const warm = 0xffecc2
const mint = 0x9fc4b7

// One surface per pane. The separate, depth-tested glass pass leaves the
// display space visible behind it. All mullions and rails are in the opaque pass.
export function pane(glazing: Batch | undefined, corners: [V, V, V, V], color = mint) {
  glazing?.quad(...corners, color, types.atrium)
}

export function windowWall(
  _g: Batch,
  glazing: Batch | undefined,
  f: Face,
  u: number,
  lo: number,
  hi: number,
  v: number,
  w: number,
  n: number,
  frame = silver,
  color = mint,
) {
  const { box, p } = f
  pane(glazing, [p(u - w / 2, lo, v), p(u + w / 2, lo, v), p(u + w / 2, hi, v), p(u - w / 2, hi, v)], color)
  for (let i = 0; i <= n; i++) box(u + (i / n - 0.5) * w, (lo + hi) / 2, v, 0.073, hi - lo, 0.14, frame)
  for (const y of [lo, hi]) box(u, y, v, w, 0.11, 0.23, frame)
}

// Pair of glazed swing doors with stainless steel kick plates and back-to-back pulls.
export function swing(
  g: Batch,
  glazing: Batch | undefined,
  f: Face,
  u: number,
  v: number,
  count: number,
  w = 1.14,
  h = 2.85,
) {
  const { p, box } = f
  windowWall(g, glazing, f, u, 0.11, h, v, w * count, count, chalk, 0x809993)
  box(u, 0.14, v, w * count, 0.24, 0.11, silver)
  box(u, h + 0.12, v, w * count + 0.16, 0.22, 0.31, silver)
  for (let j = 0; j < count; j++) {
    const a = u + (j + 0.5 - count / 2) * w
    const t = a + (j % 2 ? -1 : 1) * (w * 0.5 - 0.15)
    box(a, 1.03, v + 0.09, w - 0.1, 0.09, 0.06, silver)
    box(t, 1.16, v - 0.123, 0.042, 0.71, 0.057, 0xe4e8e7)
    box(a, 1.69, v - 0.021, 0.15, 0.12, 0.013, 0x406889)
    for (const y of [0.84, 1.47]) g.rod(p(t, y, v - 0.13), p(t, y, v), 0.019, silver, 5)
  }
}

// Deep shop-window reveals. The backing, recessed ceiling spots and display
// furniture occupy the actual space between the cladding and the outer glass.
export function display(
  g: Batch,
  glazing: Batch | undefined,
  f: Face,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  light: boolean,
) {
  const { box, p } = f
  const trim = light ? 0xb8bfc4 : graphite
  box(u, y + h / 2, v + 0.71, w, h, 0.15, light ? 0x988a76 : 0x2f2e2d, types.panel)
  for (const s of [-1, 1]) box(u + s * (w / 2 - 0.06), y + h / 2, v + 0.31, 0.13, h, 0.82, trim)
  for (const k of [y, y + h]) box(u, k, v + 0.31, w, 0.15, 0.82, trim)
  windowWall(
    g,
    glazing,
    f,
    u,
    y + 0.05,
    y + h - 0.05,
    v - 0.06,
    w - 0.1,
    Math.max(1, Math.round(w / 2.1)),
    trim,
    0x899d99,
  )
  const count = Math.max(1, Math.floor(w / 2.43))
  for (let j = 0; j < count; j++) {
    const x = u + w * ((j + 0.5) / count - 0.5)
    const c = [0xd0c7b8, 0x323839, 0x7f5242, 0x35435a][(j + Math.floor(Math.abs(u))) % 4]
    box(x, y + h - 0.105, v + 0.34, 0.49, 0.064, 0.39, warm, types.glow)
    box(x, y + 0.19, v + 0.32, 1.04, 0.35, 0.51, light ? 0x9e8670 : 0x575553)
    const b = y + 0.365
    // A jacket on a stand with tapered sleeves and lapels.
    g.rod(p(x, b, v + 0.36), p(x, b + 1.58, v + 0.36), 0.032, silver, 5)
    g.quad(
      p(x - 0.21, b + 0.87, v + 0.23),
      p(x + 0.21, b + 0.87, v + 0.23),
      p(x + 0.28, b + 1.64, v + 0.23),
      p(x - 0.28, b + 1.64, v + 0.23),
      c,
    )
    for (const s of [-1, 1])
      g.rod(p(x + s * 0.234, b + 1.58, v + 0.25), p(x + s * 0.334, b + 0.95, v + 0.25), 0.074, c, 6, 0.046)
    g.tri(p(x - 0.098, b + 1.65, v + 0.21), p(x + 0.098, b + 1.65, v + 0.21), p(x, b + 1.26, v + 0.21), chalk)
  }
}

// Flat cut-out lettering, with no rectangular sign cabinet behind the letters.
export function lettering(
  g: Batch,
  { p }: Face,
  id: number,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
) {
  g.quad(
    p(u - w / 2, y - h / 2, v),
    p(u + w / 2, y - h / 2, v),
    p(u + w / 2, y + h / 2, v),
    p(u - w / 2, y + h / 2, v),
    id << 16,
    types.sign,
  )
}
export function wordmark(g: Batch, f: Face, u: number, y: number, v: number, w: number) {
  const h = w * 0.145
  f.box(u, y - h * 0.52, v + 0.14, w + 0.44, 0.103, 0.18, 0x697175)
  lettering(g, f, 14, u, y, v, w, h)
}
