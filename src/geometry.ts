import earcut from 'earcut'
import type { Point, Shape } from './world.ts'

export type V = [number, number, number]
export const tau = Math.PI * 2
export const { sin, cos } = Math
export const tint = (c: number, n: number) =>
  (Math.min(255, Math.round((c >> 16) * n)) << 16) +
  (Math.min(255, Math.round(((c >> 8) & 255) * n)) << 8) +
  Math.min(255, Math.round((c & 255) * n))
export const types = {
  plain: 0,
  paving: 1,
  brick: 2,
  office: 3,
  condo: 4,
  water: 5,
  sky: 6,
  concrete: 7,
  lawn: 8,
  road: 9,
  glow: 10,
  flag: 11,
  paint: 12,
  windscreen: 13,
  balcony: 14,
  crown: 15,
  foliage: 16,
  sign: 17,
  brake: 18,
  railing: 19,
  window: 20,
  lines: 21,
  plaster: 22,
  curtain: 23,
  panel: 24,
  roofing: 25,
  tyre: 26,
  mirror: 27,
  smoked: 28,
  fence: 29,
  limestone: 30,
  house: 31,
  avenue: 32,
  atrium: 33,
  perforated: 34,
  pavers: 35,
  silhouette: 36,
  horizon: 37,
  storefront: 38,
  masonry: 39,
  freeway: 40,
  distantAbsolute: 41,
  ballast: 42,
  meadow: 43,
  distantOffice: 44,
}
export function offset([x, y, z]: V, [a, b, c]: V): V {
  return [x + a, y + b, z + c]
}
export function yrot(x: number, y: number, z: number, angle: number): V {
  return [x * cos(angle) + z * sin(angle), y, -x * sin(angle) + z * cos(angle)]
}
export function cross(a: V, b: V): V {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
export function unit(v: V): V {
  const n = Math.hypot(...v) || 1
  return [v[0] / n, v[1] / n, v[2] / n]
}

// A batch has one vertex-colour draw call. The fourth colour channel chooses a surface finish.
export class Batch {
  // A foundation keeps each storey level, even across a sloping block.
  foundations: { first: number; end: number; x: number; z: number }[] = []
  foundation(first: number, x: number, z: number) {
    if (first < this.positions.length) this.foundations.push({ first, end: this.positions.length, x, z })
  }
  aboveGround?: Float32Array
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []
  uv: number[] = []
  private point(v: V, c: number, k: number, u = 0, t = 0) {
    this.positions.push(...v)
    this.colors.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, k)
    this.uv.push(u, t)
  }
  // Smooth closed cross sections. Store the unit normal as two octahedral coordinates
  // on clearcoat and glass, which do not otherwise need texture coordinates.
  shell(rows: V[][], color: number, k: number) {
    const start = this.positions.length / 3,
      n = rows[0].length
    const diff = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j]
      for (let i = 0; i < n; i++) {
        const normal = cross(
          diff(row[(i + 1) % n], row[(i + n - 1) % n]),
          diff(rows[Math.min(rows.length - 1, j + 1)][i], rows[Math.max(0, j - 1)][i]),
        )
        const len = Math.abs(normal[0]) + Math.abs(normal[1]) + Math.abs(normal[2]) || 1
        const u = normal[0] / len,
          v = normal[1] / len
        const wrap = normal[2] < 0
        this.point(
          row[i],
          color,
          k,
          wrap ? (1 - Math.abs(v)) * Math.sign(u || 1) : u,
          wrap ? (1 - Math.abs(u)) * Math.sign(v || 1) : v,
        )
        if (!j) continue
        const a = start + j * n + i,
          b = start + j * n + ((i + 1) % n)
        this.indices.push(a - n, b - n, b, b, a, a - n)
      }
    }
  }
  tri(a: V, b: V, c: V, color: number, k = 0) {
    const n = this.positions.length / 3
    this.point(a, color, k)
    this.point(b, color, k)
    this.point(c, color, k)
    this.indices.push(n, n + 1, n + 2)
  }
  quad(a: V, b: V, c: V, d: V, color: number, k = 0, w = 1, h = 1) {
    const n = this.positions.length / 3
    this.point(a, color, k, 0, 0)
    this.point(b, color, k, w, 0)
    this.point(c, color, k, w, h)
    this.point(d, color, k, 0, h)
    this.indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  ground(x: number, z: number, w: number, d: number, y: number, color: number, k = 0, angle = 0) {
    const v = (a: number, b: number): V => offset([x, y, z], yrot(w * a * 0.5, 0, d * b * 0.5, angle))
    this.quad(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), color, k, w, d)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, angle = 0, k = 0) {
    const v = (a: number, b: number, e: number): V =>
      offset([x, y, z], yrot((a * w) / 2, (b * h) / 2, (e * d) / 2, angle))
    const a = v(-1, -1, -1),
      b = v(1, -1, -1),
      c = v(1, -1, 1),
      e = v(-1, -1, 1)
    const A = v(-1, 1, -1),
      B = v(1, 1, -1),
      C = v(1, 1, 1),
      E = v(-1, 1, 1)
    this.quad(a, b, B, A, color, k, w, h)
    this.quad(b, c, C, B, color, k, d, h)
    this.quad(c, e, E, C, color, k, w, h)
    this.quad(e, a, A, E, color, k, d, h)
    this.quad(A, B, C, E, color)
    this.quad(a, b, c, e, color)
  }
  rod(a: V, b: V, r: number, color: number, n = 8, r2 = r, cap = true, k = 0) {
    const dir = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
    const s = unit(cross(dir, Math.abs(dir[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])),
      t = cross(dir, s)
    const point = (v: V, r: number, i: number): V => {
      const u = cos((tau * i) / n) * r,
        f = sin((tau * i) / n) * r
      return [v[0] + s[0] * u + t[0] * f, v[1] + s[1] * u + t[1] * f, v[2] + s[2] * u + t[2] * f]
    }
    // Flat shading is computed from screen derivatives. Adjacent plain faces can share vertices.
    if (k === 0) {
      const first = this.positions.length / 3
      for (let i = 0; i < n; i++) {
        this.point(point(a, r, i), color, 0)
        this.point(point(b, r2, i), color, 0)
        const u = first + 2 * i,
          v = first + 2 * ((i + 1) % n)
        this.indices.push(u, v, v + 1, u, v + 1, u + 1)
        if (cap && i > 0 && i < n - 1) this.indices.push(first, v, u, first + 1, u + 1, v + 1)
      }
      return
    }
    for (let i = 0; i < n; i++) {
      const a0 = point(a, r, i),
        a1 = point(a, r, i + 1),
        b0 = point(b, r2, i),
        b1 = point(b, r2, i + 1)
      this.quad(a0, a1, b1, b0, color, k, (tau * r) / n, Math.abs(b[1] - a[1]))
      if (cap) {
        this.tri(a, a1, a0, color)
        this.tri(b, b0, b1, color)
      }
    }
  }
  cylinder(x: number, y: number, z: number, r: number, h: number, color: number, n = 10, r2 = r, k = 0) {
    this.rod([x, y, z], [x, y + h, z], r, color, n, r2, true, k)
  }
  // Stagger the latitude rings for faceted leaves, pebbles, and articulated character parts.
  ball(x: number, y: number, z: number, a: number, b: number, d: number, color: number, n = 8, m = 5, k = 0) {
    const start = this.positions.length / 3
    for (let j = 0; j <= m; j++) {
      const v = Math.PI * (j / m - 0.5)
      for (let i = 0; i < n; i++) {
        const u = (tau * (i + 0.5 * (j % 2))) / n
        this.point([x + a * sin(u) * cos(v), y + b * sin(v), z + d * cos(u) * cos(v)], color, k)
        if (j === m) continue
        const l = start + j * n + i,
          h = start + j * n + ((i + 1) % n)
        if (j > 0) this.indices.push(l, h, j % 2 ? h + n : l + n)
        if (j < m - 1) this.indices.push(j % 2 ? l : h, h + n, l + n)
      }
    }
  }
  // Extrude the real rings, including courtyards.
  polygon({ p, holes = [] }: Shape, top: number, color: number, k = 0, base?: number, roof = color) {
    const points: number[] = [],
      indices: number[] = [],
      first = this.positions.length / 3
    for (const ring of [p, ...holes]) {
      if (ring !== p) indices.push(points.length / 2)
      for (const [x, z] of ring) {
        points.push(x, z)
        this.point([x, top, z], roof, base === undefined ? k : 0)
      }
    }
    for (const i of earcut(points, indices)) this.indices.push(i + first)
    if (base === undefined) return
    for (const ring of [p, ...holes])
      for (let i = 0; i < ring.length; i++) {
        const [x, z] = ring[i],
          [u, v] = ring[(i + 1) % ring.length]
        // Fit whole bays to the real length of each low-rise wall. Narrow
        // returns stay solid. A sloped foundation must not skew the windows.
        const width = Math.hypot(x - u, z - v),
          height = top - base
        const bays = k === types.house || k === types.storefront || k === types.masonry
        const bayWidth = k === types.storefront ? 4.6 : k === types.house ? 3.8 : 3.12
        const floorHeight = k === types.storefront ? 3.75 : 3.15
        this.quad(
          [x, base, z],
          [u, base, v],
          [u, top, v],
          [x, top, z],
          color,
          k,
          bays ? Math.round(width / bayWidth) : width,
          bays ? Math.max(1, Math.round(height / floorHeight)) : height,
        )
      }
  }
  path(p: Point[], width: number, y: number, color: number, k = 0) {
    // Share a pair of vertices at each joint. Limit the miter on sharp bends.
    const points = p.filter(([x, z], i) => i === 0 || x !== p[i - 1][0] || z !== p[i - 1][1])
    if (points.length < 2) return
    const angle = (i: number) => Math.atan2(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1])
    let prev = angle(0),
      distance = 0
    for (let i = 0; i < points.length; i++) {
      const [x, z] = points[i]
      const next = i < points.length - 1 ? angle(i) : prev
      const half = Math.atan2(sin(next - prev), cos(next - prev)) * 0.5
      const r = (width * 0.5) / Math.max(0.5, cos(half))
      const a = cos(prev + half) * r,
        b = -sin(prev + half) * r,
        idx = this.positions.length / 3
      if (i) distance += Math.hypot(x - points[i - 1][0], z - points[i - 1][1])
      this.point([x + a, y, z + b], color, k, width, distance)
      this.point([x - a, y, z - b], color, k, 0, distance)
      if (i) this.indices.push(idx - 2, idx - 1, idx, idx - 1, idx + 1, idx)
      prev = next
    }
  }
  // Hand the finished triangles over as typed arrays and empty the batch.
  take(): Solid {
    const { positions, colors, uv, indices } = this
    const count = positions.length / 3
    let above = this.aboveGround
    if (!above) {
      above = new Float32Array(count)
      for (let i = 0; i < count; i++) above[i] = positions[3 * i + 1]
    }
    const solid = {
      positions: new Float32Array(positions),
      above,
      colors: packColors(colors),
      uv: new Float32Array(uv),
      indices: count > 65535 ? new Uint32Array(indices) : new Uint16Array(indices),
      coarse: indices.length,
    }
    this.aboveGround = undefined
    this.foundations = []
    this.positions = []
    this.indices = []
    this.colors = []
    this.uv = []
    return solid
  }
}

// Geometry ready for the graphics card. Plain arrays of numbers can move
// between the tile worker and the page without copying.
export type Solid = {
  positions: Float32Array
  above: Float32Array
  colors: Uint8Array
  uv: Float32Array
  indices: Uint16Array | Uint32Array
  /** Indices to draw from far away. Railings, mullions and wires follow them. */
  coarse: number
}

// Every colour is one of 256 levels and every finish is a small integer, so a
// byte per channel is exact. It takes a quarter of the memory of a float.
// Signs keep their number in red. Numbers past 255 carry over into green.
function packColors(colors: number[]) {
  const bytes = new Uint8Array(colors.length)
  for (let i = 0; i < colors.length; i += 4) {
    const red = Math.round(colors[i] * 255)
    bytes[i] = red & 255
    bytes[i + 1] = Math.round(colors[i + 1] * 255) + (red >> 8)
    bytes[i + 2] = Math.round(colors[i + 2] * 255)
    bytes[i + 3] = colors[i + 3]
  }
  return bytes
}

// A sliver narrower than this covers less than a pixel from across a park.
const sliver = 0.22
export function isSliver(p: ArrayLike<number>, a: number, b: number, c: number) {
  const ux = p[3 * b] - p[3 * a],
    uy = p[3 * b + 1] - p[3 * a + 1],
    uz = p[3 * b + 2] - p[3 * a + 2]
  const vx = p[3 * c] - p[3 * a],
    vy = p[3 * c + 1] - p[3 * a + 1],
    vz = p[3 * c + 2] - p[3 * a + 2]
  const nx = uy * vz - uz * vy,
    ny = uz * vx - ux * vz,
    nz = ux * vy - uy * vx
  const longest = Math.max(
    ux * ux + uy * uy + uz * uz,
    vx * vx + vy * vy + vz * vz,
    (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2,
  )
  return nx * nx + ny * ny + nz * nz < longest * sliver * sliver
}

// Draw the broad surfaces first, then the slivers. Both halves keep their
// original order, so paint and trim at the same depth resolve as before.
export function coarseFirst(solid: Solid) {
  const { positions, indices } = solid
  const fine: number[] = []
  let n = 0
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (isSliver(positions, a, b, c)) fine.push(a, b, c)
    else {
      indices[n++] = a
      indices[n++] = b
      indices[n++] = c
    }
  }
  indices.set(fine, n)
  solid.coarse = n
  return solid
}

// Cut a square of ground or city into smaller squares. The renderer skips the
// pieces behind the camera and beyond the haze. Triangles are never clipped.
export function partition(g: Batch, x: number, z: number, side: number, cells: number) {
  const solid = g.take()
  const { positions: p, indices } = solid
  const cellOf = (v: number, start: number) =>
    Math.min(cells - 1, Math.max(0, Math.floor(((v - start) / side) * cells)))
  const lists: number[][] = Array.from({ length: cells * cells }, () => [])
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i],
      b = 3 * indices[i + 1],
      c = 3 * indices[i + 2]
    const u = cellOf((p[a] + p[b] + p[c]) / 3, x),
      v = cellOf((p[a + 2] + p[b + 2] + p[c + 2]) / 3, z)
    lists[u * cells + v].push(indices[i], indices[i + 1], indices[i + 2])
  }
  const remap = new Int32Array(p.length / 3)
  const out: Solid[] = []
  for (const list of lists) {
    if (!list.length) continue
    remap.fill(-1)
    const used: number[] = []
    for (let i = 0; i < list.length; i++) {
      const k = list[i]
      if (remap[k] < 0) {
        remap[k] = used.length
        used.push(k)
      }
      list[i] = remap[k]
    }
    const n = used.length
    const part: Solid = {
      positions: new Float32Array(3 * n),
      above: new Float32Array(n),
      colors: new Uint8Array(4 * n),
      uv: new Float32Array(2 * n),
      indices: n > 65535 ? new Uint32Array(list) : new Uint16Array(list),
      coarse: list.length,
    }
    for (let i = 0; i < n; i++) {
      const k = used[i]
      for (let j = 0; j < 3; j++) part.positions[3 * i + j] = p[3 * k + j]
      for (let j = 0; j < 4; j++) part.colors[4 * i + j] = solid.colors[4 * k + j]
      part.uv[2 * i] = solid.uv[2 * k]
      part.uv[2 * i + 1] = solid.uv[2 * k + 1]
      part.above[i] = solid.above[k]
    }
    out.push(part)
  }
  return out
}
