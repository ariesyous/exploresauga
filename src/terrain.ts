import data from './relief.json' with { type: 'json' }
import core from './core-relief.json' with { type: 'json' }
import type { Bridge } from './bridges.ts'
import { types, type Batch } from './geometry.ts'

export type Relief = { x: number; z: number; step: number; rows: number[][] }

const step = data.step
// The worker build holds a 0 in place of each row. See vite.config.ts.
export function unpack(grid: Relief) {
  const size = grid.rows.length
  const values = new Float32Array(size * size)
  grid.rows.forEach((row, j) => {
    if (!row) return
    if (row.length !== size) throw new Error('Incomplete terrain row')
    let cm = 0
    for (let i = 0; i < size; i++) {
      cm += row[i]
      values[j * size + i] = cm / 100
    }
  })
  return values
}
const centre = unpack(data)
type Patch = {
  west: number
  south: number
  east: number
  north: number
  size: number
  values: Float32Array
  original: Float32Array
}
const patches = new Map<string, Patch>()
function intersects(x0: number, z0: number, x1: number, z1: number) {
  for (const p of patches.values()) {
    if (x1 > p.west && z1 > p.south && x0 < p.east && z0 < p.north) return true
  }
  return false
}

let heights: Float32Array = centre,
  size = data.rows.length,
  west = data.x,
  south = data.z

// At the outer border both triangulations must meet at the exact same height.
// Resample the original triangles there, including intermediate points on edges.
function feather(p: Patch) {
  const { west: left, south: bottom, east, north, size: fineSize, values: fine, original: samples } = p
  const band = 48
  for (let j = 0; j < fineSize; j++) {
    const z = bottom + j * core.step
    for (let i = 0; i < fineSize; i++) {
      const x = left + i * core.step
      const d = Math.min(x - left, east - x, z - bottom, north - z)
      if (d >= band) continue
      const k = j * fineSize + i,
        t = d / band
      const h = interpolate(x, z, heights, size, west, south, step)
      fine[k] = h + (samples[k] - h) * t * t * (3 - 2 * t)
    }
  }
}

// Keep each measured district independent, with its own border against
// the citywide grid. Disallow intersecting interiors so load order is irrelevant.
export function installTerrain(id: string, raw: Relief | RegionalGrid) {
  if (patches.has(id)) return
  const n = 'rows' in raw ? raw.rows.length : raw.size,
    side = (n - 1) * raw.step
  if (raw.step !== core.step || n < 2 || raw.x % step || raw.z % step || side % step)
    throw new Error('Unaligned terrain patch ' + id)
  if (intersects(raw.x, raw.z, raw.x + side, raw.z + side)) throw new Error('Overlapping terrain patch ' + id)
  const original = 'rows' in raw ? unpack(raw) : raw.values
  const patch = {
    west: raw.x,
    south: raw.z,
    east: raw.x + side,
    north: raw.z + side,
    size: n,
    values: original.slice(),
    original,
  }
  feather(patch)
  patches.set(id, patch)
}
installTerrain('centre', core)

// The regional file already shares the downtown 16 m grid. Older browsers
// can also use the lighter JSON grid, interpolated to the same mesh edges.
export type RegionalGrid = { x: number; z: number; step: number; size: number; values: Float32Array }
export function expandTerrain(raw: Relief | RegionalGrid) {
  const n = 'rows' in raw ? raw.rows.length : raw.size
  const ratio = raw.step / step
  if (!Number.isInteger(ratio) || ratio < 1 || raw.x % step || raw.z % step)
    throw new Error('Unaligned terrain')
  const values = 'rows' in raw ? unpack(raw) : raw.values
  size = (n - 1) * ratio + 1
  west = raw.x
  south = raw.z
  if (ratio === 1) heights = values
  else {
    heights = new Float32Array(size * size)
    for (let j = 0; j < size; j++) {
      const y = Math.min(n - 2, Math.floor(j / ratio)),
        v = j / ratio - y
      for (let i = 0; i < size; i++) {
        const x = Math.min(n - 2, Math.floor(i / ratio)),
          u = i / ratio - x,
          k = y * n + x
        const first = values[k] * (1 - u) + values[k + 1] * u
        const last = values[k + n] * (1 - u) + values[k + n + 1] * u
        heights[j * size + i] = first + (last - first) * v
      }
    }
  }
  // The centre grid includes road profiling. Blend that into the measured
  // region once, then match the outer edge of each higher-resolution patch.
  const originX = (data.x - west) / step,
    originZ = (data.z - south) / step
  const last = data.rows.length - 1
  for (let b = 1; b < last; b++)
    for (let a = 1; a < last; a++) {
      const i = originX + a,
        j = originZ + b
      if (i < 0 || i >= size || j < 0 || j >= size) continue
      const k = j * size + i,
        t = Math.min(1, Math.min(a, b, last - a, last - b) / 12)
      heights[k] += (centre[b * data.rows.length + a] - heights[k]) * t * t * (3 - 2 * t)
    }
  for (const patch of patches.values()) feather(patch)
}

// The tile worker starts from a copy of the ground already on the page, so
// its buildings stand on exactly the same triangles as the player.
export type TerrainState = {
  heights: Float32Array
  size: number
  west: number
  south: number
  patches: Map<string, Patch>
}
export const terrainState = (): TerrainState => ({ heights, size, west, south, patches })
export function adoptTerrain(state: TerrainState) {
  ;({ heights, size, west, south } = state)
  patches.clear()
  for (const [id, patch] of state.patches) patches.set(id, patch)
}

// Metres relative to 150 m above sea level. Interpolate the two actual triangles
// of the rendered ground, including where a wheel straddles their diagonal.
type Grade = (x: number, z: number, h: number) => number
export function elevation(x: number, z: number, profile?: Grade) {
  for (const p of patches.values()) {
    if (x >= p.west && z >= p.south && x <= p.east && z <= p.north)
      return interpolate(x, z, p.values, p.size, p.west, p.south, core.step, profile)
  }
  return interpolate(x, z, heights, size, west, south, step, profile)
}

function interpolate(
  x: number,
  z: number,
  heights: Float32Array,
  size: number,
  west: number,
  south: number,
  step: number,
  profile?: Grade,
) {
  const u = Math.min(size - 1, Math.max(0, (x - west) / step))
  const v = Math.min(size - 1, Math.max(0, (z - south) / step))
  const i = Math.min(size - 2, Math.floor(u)),
    j = Math.min(size - 2, Math.floor(v))
  const k = j * size + i,
    a = u - i,
    b = v - j
  let left = heights[k + size],
    right = heights[k + 1]
  let tip = heights[a + b <= 1 ? k : k + size + 1]
  // Profile the three grid nodes before interpolation so every paint mark
  // and camera sample uses the same triangle plane, even on a curved ramp.
  if (profile) {
    const x0 = i * step + west,
      z0 = j * step + south
    left = profile(x0, z0 + step, left)
    right = profile(x0 + step, z0, right)
    tip = a + b <= 1 ? profile(x0, z0, tip) : profile(x0 + step, z0 + step, tip)
  }
  if (a + b <= 1) return tip * (1 - a - b) + right * a + left * b
  return tip * (a + b - 1) + left * (1 - a) + right * (1 - b)
}

// Small features below grid scale. This block wall sits just behind the west
// sidewalk at Hurontario. The extra lift tapers out before the pine line.
export const wallStart = 18,
  wallEnd = 122
export const wallX = (z: number) => 862.15 + 0.0496 * z
export function bankRise(x: number, z: number) {
  if (z < wallStart || z > wallEnd) return 0
  const d = wallX(z) - x
  if (d < 0 || d >= 7) return 0
  const t = Math.min(1, (7 - d) / 6.5)
  return 0.565 * t * t * (3 - 2 * t)
}
export const surfaceHeight = (x: number, z: number) => elevation(x, z) + bankRise(x, z)

// Rotate a vehicle to the contact plane under its axles. Positive pitch in
// Babylon looks down. Use two samples per axis so steering stays smooth.
export function grade(x: number, z: number, heading: number, half = 1.39, bridge?: Bridge) {
  const h = (a: number, b: number) => bridge?.surface(a, b) ?? surfaceHeight(a, b)
  const u = Math.sin(heading) * half,
    v = Math.cos(heading) * half
  return {
    pitch: Math.atan2(h(x - u, z - v) - h(x + u, z + v), 2 * half),
    roll: Math.atan2(h(x + v, z - u) - h(x - v, z + u), 2 * half),
  }
}

// Tile the base on grid lines for frustum culling, with a shared boundary row.
export const tileWidth = 26 * step
export function baseMesh(g: Batch, x: number, z: number) {
  const xs = new Set([x, x + tileWidth]),
    zs = new Set([z, z + tileWidth])
  for (const p of patches.values()) {
    if (x >= p.east || z >= p.north || x + tileWidth <= p.west || z + tileWidth <= p.south) continue
    for (const a of [p.west, p.east]) if (a > x && a < x + tileWidth) xs.add(a)
    for (const b of [p.south, p.north]) if (b > z && b < z + tileWidth) zs.add(b)
  }
  const u = [...xs].sort((a, b) => a - b),
    v = [...zs].sort((a, b) => a - b)
  for (let j = 1; j < v.length; j++)
    for (let i = 1; i < u.length; i++) {
      const a = u[i - 1],
        b = v[j - 1]
      const spacing = intersects(a, b, u[i], v[j]) ? core.step : step
      const side = (u[i] - a) / spacing + 1
      for (let row = b; row <= v[j]; row += spacing)
        for (let col = a; col <= u[i]; col += spacing) {
          const n = g.positions.length / 3
          g.positions.push(col, -0.14, row)
          g.colors.push(165 / 255, 206 / 255, 114 / 255, types.lawn)
          g.uv.push(0, 0)
          if (row > b && col > a) g.indices.push(n - side - 1, n - side, n - 1, n - 1, n - side, n)
        }
    }
}

// A long flat triangle across a hill cuts through the hill even if all three
// corners are at the right height. Clip the paving, paint and kerbs to exactly
// the same planes as the base. Reuse both sides of each cut and keep their UVs.
export function drape(g: Batch, start = 0, surface = elevation) {
  const { positions: p, indices, uv, colors } = g
  const end = indices.length
  function axis(i: number, d: number) {
    return d === 0 ? p[i * 3] : d === 1 ? p[i * 3 + 2] : p[i * 3] + p[i * 3 + 2]
  }
  function cut(a: number, b: number, t: number) {
    const k = p.length / 3
    for (let i = 0; i < 3; i++) p.push(p[3 * a + i] + t * (p[3 * b + i] - p[3 * a + i]))
    for (let i = 0; i < 2; i++) uv.push(uv[2 * a + i] + t * (uv[2 * b + i] - uv[2 * a + i]))
    for (let i = 0; i < 4; i++) colors.push(colors[4 * a + i])
    return k
  }
  function split(poly: number[], d: number, step: number) {
    for (; d < 3; d++) {
      let lo = Infinity,
        hi = -Infinity
      for (const i of poly) {
        const q = axis(i, d)
        lo = Math.min(lo, q)
        hi = Math.max(hi, q)
      }
      const plane = step * Math.round((lo + hi) / (step * 2))
      if (plane <= lo + 0.0001 || plane >= hi - 0.0001) continue
      const lower: number[] = [],
        upper: number[] = []
      let last = poly[poly.length - 1],
        prev = axis(last, d) - plane
      for (const i of poly) {
        const q = axis(i, d) - plane
        if (prev * q < 0) {
          const mid = cut(last, i, prev / (prev - q))
          lower.push(mid)
          upper.push(mid)
        }
        if (q <= 0) lower.push(i)
        if (q >= 0) upper.push(i)
        last = i
        prev = q
      }
      split(lower, d, step)
      split(upper, d, step)
      return
    }
    for (let j = 2; j < poly.length; j++) indices.push(poly[0], poly[j - 1], poly[j])
  }
  for (let i = start; i < end; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (Math.max(p[3 * a + 1], p[3 * b + 1], p[3 * c + 1]) > 0.22) continue
    const step = intersects(
      Math.min(p[3 * a], p[3 * b], p[3 * c]),
      Math.min(p[3 * a + 2], p[3 * b + 2], p[3 * c + 2]),
      Math.max(p[3 * a], p[3 * b], p[3 * c]),
      Math.max(p[3 * a + 2], p[3 * b + 2], p[3 * c + 2]),
    )
      ? core.step
      : data.step
    for (let d = 0; d < 3; d++) {
      const x = axis(a, d),
        y = axis(b, d),
        z = axis(c, d)
      if (Math.floor((Math.min(x, y, z) + 0.0001) / step) >= Math.floor((Math.max(x, y, z) - 0.0001) / step))
        continue
      split([a, b, c], d, step)
      // Move the last emitted triangle into the original slot.
      indices[i + 2] = indices.pop()!
      indices[i + 1] = indices.pop()!
      indices[i] = indices.pop()!
      break
    }
  }
  const above = (g.aboveGround = new Float32Array(p.length / 3))
  let k = 0,
    pad = g.foundations[k]
  let floor = pad && elevation(pad.x, pad.z)
  for (let i = 0; i < p.length; i += 3) {
    if (pad && i >= pad.end) {
      pad = g.foundations[++k]
      if (pad) floor = elevation(pad.x, pad.z)
    }
    const y = p[i + 1]
    above[i / 3] = y
    if (pad && i >= pad.first && y > 0.22) p[i + 1] += floor
    else p[i + 1] += surface(p[i], p[i + 2])
  }
  return g
}
