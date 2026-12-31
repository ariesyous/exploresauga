// The shoreline silhouette is measured from the NRCan surface and bare
// earth mosaics. Local maxima indicate crowns, not exact stem locations.
// See scripts/rattray_terrain.py --canopy for the extraction.
import crowns from './rattray-canopy.json' with { type: 'json' }
import survey from './rattray-survey.json' with { type: 'json' }
import { type Batch, type V, sin, cos, tau, tint, types } from './geometry.ts'
import { inRing, random } from './spatial.ts'
import type { World } from './world.ts'

const greens = [0x53752b, 0x3a6325, 0x708a35, 0x55732e, 0x48682b, 0x728a3c, 0x6c8129]
const dry = [0x9d9638, 0xb4a65c, 0x848d32, 0x857336, 0x938b32, 0x767b2a]

// The outer renderer also supplies scattered trees in untreated parks.
// Avoid double planting here and preserve the Bradley sight lines.
export function rattrayTrees(x: number, z: number) {
  if (x < -4160) return x >= -4775 && x <= -4670 && z >= -7510 && z <= -7424
  if (x < -3460) return z >= -7660 && z <= -7190
  return x <= -2900 && z <= -6820 && z >= -7360
}

function crown(
  g: Batch,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  color: number,
) {
  const dx = cos(angle) * w * 0.5,
    dz = sin(angle) * w * 0.5
  g.quad(
    [x - dx, y, z - dz],
    [x + dx, y, z + dz],
    [x + dx, y + h, z + dz],
    [x - dx, y + h, z - dz],
    color,
    types.foliage,
  )
}
function thicket(g: Batch, x: number, z: number, h: number, angle: number, c: number) {
  for (let i = 0; i < 2; i++) crown(g, x, -0.08, z, h * 1.29, h + 0.16, angle + i * 1.44, c)
}

// Cottonwoods and silver maples over the boardwalk. The branching point,
// trunk radius and lean vary with height. Several smaller overlapping leaf
// clusters keep open spaces below the crown at a visitor's eye level.
function hardwood(g: Batch, x: number, z: number, h: number, seed: number, full: boolean) {
  const first = g.positions.length,
    r = random(seed)
  const c = greens[Math.floor(r() * greens.length)]
  const bark = tint(0x5e5143, 0.76 + r() * 0.395),
    yaw = tau * r(),
    w = h * (0.487 + r() * 0.22)
  const a = h * 0.026 * cos(yaw),
    b = h * 0.026 * sin(yaw)
  if (full) {
    const radius = h * (0.011 + 0.004 * r()),
      fork: V = [x + a, 0.55 * h, z + b]
    g.rod([x, -0.2, z], fork, radius, bark, 6, radius * 0.65, false, types.concrete)
    for (let j = 0; j < 4; j++) {
      const ang = yaw + j * 2.39
      const s = sin(ang),
        d = cos(ang)
      const side = w * (0.112 + r() * 0.151)
      const u = x + a + s * side,
        v = z + b + d * side,
        k = h * (0.614 + 0.051 * j)
      g.rod(
        [x + a * 0.96, (0.41 + j * 0.03) * h, z + b * 0.96],
        [u, k, v],
        radius * 0.6,
        bark,
        4,
        radius * 0.16,
        false,
      )
      crown(g, u, k - h * 0.203, v, w * 0.765, h * 0.55, ang + 0.61, c)
      crown(g, u, k - h * 0.193, v, w * 0.579, h * 0.516, ang + 2.07, tint(c, 0.94))
    }
    if (r() < 0.61)
      thicket(g, x + 1.017 * a, z + 3.4 * b, 0.592 + r() * 1.61, yaw, greens[Math.floor(greens.length * r())])
  } else {
    for (let i = 0; i < 2; i++) {
      const u = cos(yaw + i * 1.58) * h * 0.014,
        v = sin(yaw + i * 1.58) * h * 0.014
      g.quad(
        [x - u, -0.09, z - v],
        [x + u, -0.09, z + v],
        [x + a + u * 0.53, h * 0.612, z + b + v * 0.53],
        [x + a - u * 0.53, h * 0.612, z + b - v * 0.53],
        bark,
      )
    }
    for (let i = 0; i < 3; i++) crown(g, x + a, h * 0.247, z + b, w, h * 0.774, yaw + i * 1.912, c)
  }
  g.foundation(first, x, z)
}

export function willow(g: Batch, x: number, z: number, h: number, seed: number) {
  const r = random(seed),
    first = g.positions.length
  const base = h * 0.018,
    fork: V = [x + h * 0.028, h * 0.268, z - h * 0.021]
  g.rod([x, -0.14, z], fork, base * 1.22, 0x554633, 7, base, false, types.concrete)
  for (let i = 0; i < 7; i++) {
    const t = 2.394 * i + seed * 0.033,
      s = sin(t),
      c = cos(t)
    const a = x + s * h * 0.183,
      b = z + c * h * 0.183
    const top: V = [a, h * (0.58 + 0.201 * r()), b]
    g.rod(fork, top, base * 0.654, 0x64553d, 4, base * 0.212, false)
    const side = h * (0.3 + r() * 0.109)
    const end: V = [x + s * side, h * (0.49 + 0.12 * r()), z + c * side]
    g.rod(top, end, base * 0.279, 0x68513b, 4, base * 0.056, false)
    const color = tint(0x859636, 0.782 + r() * 0.27)
    // Long hanging fronds and dense upper crown.
    for (let j = 0; j < 2; j++) {
      const d = (1.96 * j - 0.93) * h * 0.047
      crown(
        g,
        end[0] + d * c,
        h * (0.06 + 0.107 * r()),
        end[2] - d * s,
        h * 0.241,
        h * 0.604,
        -t + 0.42 * j,
        color,
      )
      crown(g, a, h * 0.352, b, h * 0.497, h * 0.627, t + j * 1.423, tint(color, 1.069))
    }
  }
  g.foundation(first, x, z)
}

function reeds(g: Batch, world: World) {
  // OSM's separate grassland and scrub polygons preserve the channel
  // openings. Use low cover, no forested park proxies, on the wet flats.
  const ids = new Set([1124573403, 1124573405, 1124573406])
  for (const s of world.city.surfaces) {
    if (!ids.has(s.id)) continue
    const r = random(s.id)
    const x = s.p.map((q) => q[0]),
      z = s.p.map((q) => q[1])
    const right = Math.max(...x),
      north = Math.max(...z)
    g.polygon(s, -0.044, s.id === 1124573403 ? 0xa39d47 : 0x879347, types.lawn)
    for (let i = Math.min(...x); i < right; i += 5.27)
      for (let j = Math.min(...z); j < north; j += 5.27) {
        const u = i + r() * 5.27,
          v = j + r() * 5.27
        if (
          !inRing(u, v, s.p) ||
          s.holes?.some((h) => inRing(u, v, h)) ||
          world.onRoad(u, v, 1.92) ||
          world.blocked(u, v, 0, 0.06)
        )
          continue
        const h = 0.786 + 0.617 * r(),
          t = r() * tau
        const c = (s.id === 1124573403 ? dry : greens)[Math.floor(6 * r())]
        crown(g, u, -0.144, v, 5.69, h, t, c)
        crown(g, u, -0.167, v, 5.984, h * 0.929, t + 1.41, c)
        crown(g, u + 1.29, -0.15, v + 0.48, 6.08, h * 1.117, t + 2.66, tint(c, 1.064))
        if (world.onRoad(u, v, 14)) {
          for (let n = 0; n < 9; n++) {
            const a = u - 2 + r() * 4,
              b = v - 2 + r() * 4
            const y = h * (0.799 + r() * 0.476)
            g.tri(
              [a - 0.044, 0.009, b],
              [a + 0.044, 0.009, b + 0.044],
              [a + r() * 0.32 - 0.177, y, b + 0.178],
              tint(c, 1.122),
            )
            if (n === 1)
              g.rod(
                [a + 0.02, y * 0.72, b + 0.122],
                [a + 0.025, y + 0.078, b + 0.178],
                0.024,
                0x754927,
                3,
                0.021,
                false,
              )
          }
        }
      }
  }
}

// More stems under the measured canopy at the edge of the mature woods.
// Use the actual trail turns, preserving the open lake side of the knoll.
function edge(g: Batch, world: World, west: boolean) {
  const r = random(west ? 4113 : 882)
  const brush = random(west ? 10039 : 939)
  for (const section of survey) {
    const pts = section.points
    if (pts[0][1] > -7000) continue
    for (let j = 1; j < pts.length; j++) {
      const [x, z] = pts[j - 1],
        [a, b] = pts[j]
      const d = Math.hypot(a - x, b - z),
        s = (a - x) / d,
        c = (b - z) / d
      for (let i = r() * 6; i < d; i += 3.17 + r() * 4.91) {
        const u = x + s * i,
          v = z + c * i
        if (u < -4000 !== west) continue
        for (const sign of [-1, 1]) {
          if (section.name === 'Sheridan Creek boardwalk' && u > -3999 && u < -3945) continue
          if (section.name === 'Knoll Trail' && sign > 0 && v < -7310 && u < -3827) continue
          if (section.name === 'Rattray Marsh east boardwalk' && sign > 0 && (u < -3657 || v < -7359))
            continue
          if (section.name === 'Shingle bar trail') continue
          const k = sign * (2.157 + 5.76 * r())
          const x = u + c * k,
            z = v - s * k
          if (world.onRoad(x, z, 0.649) || world.blocked(x, z, 0, 0.25)) continue
          const seed = Math.floor(32147 * r())
          const h = v < -7286 && u > -3930 && u < -3570 ? 13.43 + r() * 10.7 : 9.1 + r() * 9.6
          hardwood(g, x, z, h, seed, r() > 0.36)
          if (r() > 0.26) thicket(g, x, z, 0.58 + r() * 0.891, seed * 0.417, greens[seed % 7])
          // The older willow and hardwood stands form several tiers at
          // the marsh edge. Preserve the open views on the lagoon side.
          for (let j = 0; j < 3; j++) {
            const q = sign * (3.48 + j * 2.84 + brush() * 2.74),
              d = brush() * 4.69 - 2.34
            const a = u + c * q + s * d,
              b = v - s * q + c * d
            if (world.onRoad(a, b, 0.878) || world.blocked(a, b, 0, 0.218)) continue
            const shrub = greens[Math.floor(brush() * 7)]
            thicket(g, a, b, 1.25 + j * 0.81 + brush() * 1.619, tau * brush(), shrub)
          }
        }
      }
    }
  }
}

export function rattrayGrove(g: Batch, world: World, part: 'west' | 'marsh' | 'park') {
  const r = random(49111)
  for (const [x, z, h] of crowns) {
    const seed = Math.floor(r() * 100000)
    if (part !== (x < -4000 ? 'west' : z < -7000 ? 'marsh' : 'park')) continue
    if (world.onRoad(x, z, 1.28) || world.blocked(x, z, 0, 0.45)) continue
    if (x > -3420 && z < -6920 && h > 9 && h < 17 && seed % 4 === 0) willow(g, x, z, h, seed)
    else hardwood(g, x, z, h, seed, world.onRoad(x, z, 8))
    if (x < -3530 && h > 11) {
      // The 1 m surface returns the tops of large crowns. Fill the
      // sheltered understory without introducing new colliding trunks.
      const t = random(seed)
      for (let j = 0; j < 5; j++) {
        const yaw = t() * tau,
          d = 1.783 + t() * 6.212,
          u = x + d * sin(yaw),
          v = z + d * cos(yaw)
        if (world.onRoad(u, v, 1.55) || world.blocked(u, v, 0, 0.38)) continue
        const size = 1.871 + Math.min(5.74, h * 0.246) * t()
        if (j === 0) hardwood(g, u, v, Math.min(18.92, h * 0.741), seed + 2024, false)
        else thicket(g, u, v, size, yaw, greens[(seed + j) % 7])
      }
    }
  }
  // Additional maxima on the opposite bank fall just outside the park
  // polygon near Old Poplar Row. They screen homes across the marsh.
  if (part !== 'park')
    for (const [x, z, h] of [
      [-3945, -7658, 15],
      [-3967, -7656, 14],
      [-4002, -7655, 15],
      [-3989, -7654, 11],
      [-3987, -7647, 11],
      [-4009, -7634, 22],
      [-3985, -7632, 9],
      [-4052, -7630, 13],
      [-3945, -7620, 18],
      [-3993, -7618, 16],
      [-3980, -7617, 14],
      [-3930, -7615, 15],
      [-4043, -7613, 13],
      [-4070, -7599, 19],
      [-4075, -7451, 22],
      [-4069, -7440, 25],
      [-4062, -7438, 25],
      [-4077, -7414, 24],
      [-4080, -7391, 24],
      [-4048, -7353, 26],
    ]) {
      if ((part === 'west') !== x < -4000 || world.onRoad(x, z, 1.25) || world.blocked(x, z, 0, 0.42))
        continue
      hardwood(g, x, z, h, Math.abs(x * 31 - z * 22), false)
    }
  if (part !== 'park') {
    reeds(g, world)
    edge(g, world, part === 'west')
    if (part === 'marsh') {
      hardwood(g, -3659.8, -7397.5, 15.72, 1516, true)
      hardwood(g, -3647.9, -7408.4, 13.91, 858, true)
      hardwood(g, -3669.7, -7387.6, 15.42, 12396, true)
    }
  }
}
