import { parked } from './parking.ts'
import { signal } from './streets.ts'
import { portShops } from './lakeshore-shops.ts'
import { facade, silver, charcoal, mechanical } from './architecture.ts'
import { type Batch, type V, types, tint } from './geometry.ts'
import { lamp, tree, bench } from './props.ts'
import { random, type Building, type World } from './world.ts'

// St. Lawrence Starch administration building. NRCan returns about 87.8 m
// on the parapet and 78.6 m at the lawn. The paired sash windows, portal,
// flagstaff and two lanterns follow Briantoronto's 2012 view from Lakeshore.
const iron = 0x262829,
  cream = 0xe7dcc7
function starch(g: Batch, world: World, b: Building) {
  const start = g.positions.length
  const red = 0xbc5b41,
    cap = 0xcdbda3
  g.polygon(b, 9.24, red, types.brick, -0.85, 0x636161)
  world.obstacle({ ...b, height: 9.3 })
  for (let j = 0; j < 4; j++) {
    const [x, z] = b.p[j],
      [u, v] = b.p[(j + 1) % 4]
    const w = Math.hypot(u - x, v - z)
    // The clockwise ring has its interior on the right.
    const f = facade(g, (x + u) * 0.5, (z + v) * 0.5, Math.atan2(v - z, x - u))
    const entry = j === 3
    f.box(0, 9.22, 0.01, w + 0.13, 0.12, 0.34, cap, types.limestone)
    f.box(0, 8.57, -0.035, w, 0.19, 0.145, cream, types.limestone)
    f.box(0, 8.75, -0.041, w, 0.061, 0.17, cream)
    f.box(0, 0.01, 0, w, 0.43, 0.22, 0x665e58)
    const num = entry ? 7 : w > 25 ? 7 : 4
    for (let i = 0; i < num; i++) {
      const a = ((i - (num - 1) / 2) * w) / num
      if (i === 3 && entry) {
        for (const h of [5.7, 7.69]) f.box(0, h, -0.1, 2.58, 0.14, 0.16, cream)
      }
      for (const side of [-1, 1]) {
        const c = a + 0.8 * side
        for (let row = entry && i === 3 ? 2 : 0; row < 3; row++) {
          const h = [0.99, 2.02, 2.03][row],
            y = [0.7, 3.11, 6.69][row]
          f.box(c, y, -0.03, 1.28, h, 0.11, iron)
          f.box(c, y, -0.09, 1.155, h - 0.115, 0.044, row === 0 ? 0x51514c : 0x86827a, types.mirror)
          if (row > 0) f.box(c, y - 0.19, -0.127, 1.21, 0.056, 0.05, iron)
          f.box(c, y - h * 0.5 - 0.05, -0.067, 1.5, 0.11, 0.22, cap, types.limestone)
          f.box(c, y + h * 0.5 + 0.12, -0.023, 1.48, 0.26, 0.093, 0x8a4432, types.brick)
        }
      }
    }
  }
  const yaw = Math.PI - 0.0339
  const { box, p, sign } = facade(g, 517.75, -6112, yaw)
  // Recessed glazed transom above the wood door and limestone surround.
  box(0, 2.63, -0.13, 2.32, 4.64, 0.32, 0x4d4136)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const m = 1.28 - i * 0.112
      box(s * m, 2.68, -0.32 + i * 0.045, 0.134, 4.72 - i * 0.203, 0.25, cream, types.limestone)
      box(s * 0.62, 4.965 - i * 0.205, -0.32 + i * 0.045, 1.37 - i * 0.22, 0.17, 0.25, cream, types.limestone)
    }
    box(s * 0.797, 2.46, -0.35, 0.255, 3.88, 0.158, iron)
    box(s * 0.78, 2.45, -0.45, 0.155, 3.74, 0.062, 0x4a4f51, types.smoked)
    box(s * 1.93, 3.67, -0.11, 0.135, 0.48, 0.23, iron)
    g.rod(p(s * 1.93, 3.84, -0.2), p(s * 1.93, 3.84, -0.72), 0.037, iron, 6)
    g.rod(p(s * 1.93, 3.47, -0.19), p(s * 1.93, 3.84, -0.63), 0.028, iron, 6)
    const [a, , c] = p(s * 1.93, 0, -0.665)
    g.cylinder(a, 3.22, c, 0.107, 0.34, 0xffedcb, 5, 0.178, types.glow)
    g.cylinder(a, 3.56, c, 0.22, 0.17, iron, 5, 0.046)
    g.cylinder(a, 3.73, c, 0.045, 0.125, iron, 6)
    g.cylinder(a, 3.15, c, 0.113, 0.075, iron, 5)
    for (const k of [-1, 1])
      g.rod(p(s * 1.93 + k * 0.09, 3.19, -0.696), p(s * 1.93 + k * 0.164, 3.56, -0.696), 0.018, iron, 4)
    const [a1, , c1] = p(s * 1.37, 0, -1.05)
    g.cylinder(a1, 0.43, c1, 0.19, 0.38, cap, 10, 0.323)
    g.cylinder(a1, 0.81, c1, 0.33, 0.069, cream, 10)
  }
  box(0, 4.99, -0.408, 0.34, 0.57, 0.247, cap)
  box(0, 1.691, -0.316, 1.285, 2.59, 0.183, 0x9b542e)
  box(0, 1.905, -0.442, 0.99, 1.763, 0.148, iron, types.smoked)
  box(0.453, 1.63, -0.548, 0.037, 0.386, 0.047, silver)
  box(0, 3.73, -0.33, 1.235, 1.36, 0.12, iron, types.smoked)
  sign(128, 0, 3.97, -0.54, 0.97, 0.183)
  sign(129, 0, 3.75, -0.54, 0.88, 0.182)
  for (let i = 0; i < 3; i++)
    box(
      0,
      0.078 + i * 0.146,
      -1.032 + i * 0.137,
      3.87 - i * 0.286,
      0.153,
      2.513 - i * 0.285,
      cream,
      types.limestone,
    )
  g.foundation(start, 517.75, -6112)

  g.ground(...xz(p(0, 0, -5.45)), 3.56, 6.54, 0.022, 0xbbb6ab, types.paving, yaw)
  const rand = random(155)
  for (const s of [-1, 1]) {
    // DTM preserves the down-grade behind the building. Only the brick
    // walls and limestone stair share the fixed reference above.
    g.ground(...xz(p(s * 8.65, 0, -4.52)), 13.72, 8.93, -0.02, 0x739441, types.lawn, yaw)
    for (let i = 0; i < 21; i++) {
      const [a, , b] = p(s * (2.12 + 0.61 * i), 0, -(0.93 + rand() * 0.45))
      shrub(g, a, b, 0.72 + rand() * 0.38, rand, 0x4b712b)
      if (i < 6) shrub(g, a, b + 0.81, 0.54 + rand() * 0.134, rand, 0xa5bf56)
    }
  }
  for (const [a, b, h] of [
    [521.2, -6104.5, 13.8],
    [529.6, -6105, 16.9],
    [535.5, -6106.3, 11.4],
    [501.1, -6114.3, 12.5],
  ]) {
    tree(g, a, b, h, Math.floor(a))
    world.block(a, b, 0.44, 0.44, h * 0.67)
  }
  for (const u of [-4.21, -3.03]) {
    const [x, , z] = p(u, 0, -4.72)
    g.cylinder(x, 0, z, 0.079, 7.88, cream, 7, 0.042)
    g.cylinder(x, 7.88, z, 0.072, 0.105, 0xc69d52, 7)
  }
}
// Choose the surveyed edge facing Lakeshore. The highway runs almost east
// along game X, with a small drift north as it approaches Hurontario.
function front(b: Building) {
  const p = b.p,
    north = p[0][1] > -6112 + 0.052 * p[0][0]
  const side = north ? 1 : -1
  let best = Infinity,
    edge = 0
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length]
    const d = side * ((v + z) * 0.5 + 6112 - (x + u) * 0.026)
    if (Math.abs(v - z) > 0.33 * Math.abs(x - u) || Math.abs(x - u) < 2 || d >= best) continue
    best = d
    edge = i
  }
  const [x, z] = p[edge],
    [u, v] = p[(edge + 1) % p.length]
  const w = Math.hypot(u - x, v - z)
  return {
    x: (x + u) * 0.5,
    z: (z + v) * 0.5,
    side,
    w,
    yaw: -Math.atan((v - z) / (u - x)) + (north ? 0 : Math.PI),
  }
}

type Front = ReturnType<typeof facade>
function awning(g: Batch, f: Front, u: number, w: number, c: number, striped = false) {
  const n = striped ? 13 : 1
  for (let j = 0; j < n; j++) {
    const x = u - w / 2 + (j * w) / n,
      y = x + w / n,
      color = j % 2 ? 0xfff9ed : c
    g.quad(f.p(x, 2.66, -1.06), f.p(y, 2.66, -1.06), f.p(y, 3.032, -0.32), f.p(x, 3.032, -0.32), color)
    f.box((x + y) * 0.5, 2.58, -1.058, w / n, 0.177, 0.05, color)
  }
  for (const x of [u - w / 2, u + w / 2])
    g.tri(f.p(x, 2.65, -0.29), f.p(x, 2.66, -1.06), f.p(x, 3.03, -0.31), c)
}

// Outdoor dining space and boardwalk in front of Shore and The Crooked Cue.
function terrace(g: Batch, world: World, f: Front, w: number) {
  const e = w / 2 - 0.55,
    wood = 0x88593d
  f.box(0, 0.086, -2.135, 2 * e, 0.156, 3.94, 0xb08765)
  for (const side of [-1, 1]) {
    const x = side * e
    for (let i = 0; i < 5; i++) {
      const y = 0.345 + i * 0.164
      f.box(x * 0.61, y, -4.025, e * 0.78, 0.122, 0.087, wood)
      f.box(x, y, -2.134, 0.074, 0.122, 3.83, wood)
    }
    for (const a of [x, 0.23 * x]) {
      f.box(a, 1.26, -4.04, 0.113, 2.45, 0.125, iron)
      f.box(a, 0.68, -0.77, 0.12, 1.16, 0.12, iron)
      const [px, , pz] = f.p(a, 0, -4.04)
      world.block(px, pz, 0.14, 0.14, 2.55)
    }
    const pts = [f.p(0.23 * x, 0, -4.04), f.p(x, 0, -4.04), f.p(x, 0, -0.62)]
    for (let k = 1; k < pts.length; k++)
      world.obstacle({ height: 1.02, p: pts.slice(k - 1, k + 1).map(([x, , z]) => [x, z]) })
    for (let i = 0; i < Math.max(1, Math.floor(e / 2.55)); i++) {
      const x = side * (2.44 + i * 2.41)
      const [a, , b] = f.p(x, 0, -2.23)
      g.cylinder(a, 0.12, b, 0.058, 0.765, iron, 6)
      g.cylinder(a, 0.87, b, 0.55, 0.096, wood, 10)
      for (const k of [-1, 1]) {
        f.box(x, 0.41, k * 0.813 - 2.24, 0.53, 0.5, 0.462, iron)
        f.box(x, 0.85, k * 1.013 - 2.24, 0.544, 0.522, 0.058, iron)
      }
      world.block(a, b, 1.02, 1.15, 0.933)
    }
    g.rod(f.p(x, 2.49, -4.04), f.p(0.23 * x, 2.49, -4.04), 0.014, iron, 4)
    for (let i = 0; i < 6; i++) {
      const [a, , b] = f.p(x * (0.24 + i * 0.145), 0, -4.04)
      g.cylinder(a, 2.363, b, 0.052, 0.115, 0xffdfa1, 5, 0.023, types.glow)
    }
  }
}

function row(g: Batch, world: World, b: Building, h: number, c: number, signs: number[]) {
  const { x, z, side, w, yaw } = front(b)
  const first = g.positions.length
  const f = facade(g, x, z, yaw),
    cap = tint(c, 1.15),
    rand = random(b.id)
  g.polygon(b, h, c, types.brick, -0.66, 0x7e7773)
  f.box(0, h - 0.16, -0.09, w + 0.019, 0.19, 0.28, cap)
  f.box(0, h - 0.27, -0.064, w, 0.066, 0.17, charcoal)
  f.box(0, h, -0.11, w, 0.069, 0.42, 0x7a756d)
  if (h > 6) mechanical(g, b, h, b.id)
  world.obstacle({ ...b, height: h })
  const width = w / signs.length
  for (let i = 0; i < signs.length; i++) {
    const id = signs[i]
    const u = side * ((i + 0.5) * width - w * 0.5),
      ww = width - 0.32
    const trim = id === 145 ? 0xc43128 : id === 142 ? 0xfdc72d : id === 141 ? 0x286790 : iron
    const base = id === 132 || id === 155 ? 0xb2a190 : tint(c, 0.83)
    const door = ww > 10 ? 0 : ww * 0.5 - 1.14
    const d = rand() > 0.47 ? 1 : -1
    const panes = Math.max(2, Math.round(ww / 1.78))
    const stone = id === 132 || id === 154 || id === 155
    f.box(u, 1.334, -0.094, ww, 2.69, 0.244, stone ? base : trim, stone ? types.limestone : 0)
    f.box(u, 1.552, -0.236, ww - 0.378, 2.045, 0.056, 0x886f5d, types.mirror)
    for (let k = 0; k <= panes; k++) {
      const t = u + (k / panes - 0.5) * (ww - 0.344)
      f.box(t, 1.539, -0.279, 0.074, 2.119, 0.096, trim)
      if (k !== 0 && k !== panes) f.box(t, 2.252, -0.308, 0.095, 0.091, 0.055, silver)
    }
    f.box(u, 2.139, -0.289, ww - 0.2, 0.068, 0.076, trim)
    f.box(u, 0.509, -0.25, ww - 0.24, 0.084, 0.22, base)
    for (const m of [-1, 1])
      f.box(
        u + m * (ww * 0.5 - 0.11),
        1.696,
        -0.12,
        0.192,
        3.41,
        0.34,
        stone ? base : c,
        stone ? types.limestone : types.brick,
      )
    const a = u + d * door
    f.box(a, 1.209, -0.317, 1.233, 2.412, 0.136, trim)
    f.box(a, 1.374, -0.407, 0.958, 1.97, 0.045, 0x5d5146, types.smoked)
    f.box(a + 0.397, 1.118, -0.476, 0.051, 0.472, 0.084, cream)
    f.box(a, 0.112, -0.504, 1.334, 0.215, 0.55, 0xbab6ac, types.concrete)
    const patio = id === 154 || id === 155
    const awn =
      id === 132 ||
      id === 130 ||
      id === 145 ||
      id === 155 ||
      id === 135 ||
      id === 143 ||
      id === 162 ||
      id === 170
    f.sign(id, u, awn ? 3.385 : 3.092, -0.465, Math.min(ww - 0.162, patio ? 11 : 9.4), awn ? 0.666 : 0.78)
    if (awn) awning(g, f, u, ww - 0.12, id === 145 ? 0xbb2430 : 0x242526, id === 145)
    if (id === 132) {
      const r = 1.31
      const [ax, , az] = f.p(u, 0, -0.78)
      g.cylinder(ax, 2.48, az, r, 0.22, iron, 14)
      g.cylinder(ax, 2.7, az, r, 0.46, iron, 14, 0.614)
      f.sign(id, u, 2.618, -2.116, 2.13, 0.258)
      for (const s of [-1, 1]) {
        const [a, , b] = f.p(u + 3.39 * s, 0, -0.662)
        g.cylinder(a, 2.31, b, 0.126, 0.382, 0xffefc8, 6, 0.181, types.glow)
        g.cylinder(a, 2.69, b, 0.219, 0.13, iron, 6, 0.046)
      }
    }
    if (id === 145) for (const d of [-1, 1]) bench(g, ...xz(f.p(d * 1.67, 0, -1.14)), yaw)
    if (patio) terrace(g, world, f, ww)
    if (h > 5.55) {
      const columns = Math.max(1, Math.floor(ww / (id === 155 ? 3.8 : 2.36)))
      const vh = Math.min(h - 4.34, id === 155 ? 2.86 : 1.895)
      const y = h - vh / 2 - 0.75
      for (let k = 0; k < columns; k++) {
        const m = u + ww * ((k + 0.5) / columns - 0.5),
          v = (ww / columns) * (id === 155 ? 0.865 : 0.644)
        f.box(m, y, -0.065, v, vh, 0.157, trim)
        f.box(m, y, -0.157, v - 0.214, vh - 0.23, 0.078, 0x8a7970, types.mirror)
        f.box(m, y, -0.221, 0.077, vh, 0.066, trim)
        f.box(m, y - 0.08, -0.217, v, 0.066, 0.077, trim)
        f.box(m, y - vh * 0.5, -0.11, v + 0.141, 0.087, 0.32, cream)
      }
    }
  }
  g.foundation(first, x, z)
}
const xz = ([x, , z]: V): [number, number] => [x, z]
export const lakeshoreBuildings = new Set([35090729, ...portShops.map(([id]) => id)])
export function lakeshore(g: Batch, world: World) {
  const plans = new Map(world.city.buildings.map((b) => [b.id, b]))
  const heritage = plans.get(35090729)
  if (heritage) starch(g, world, heritage)
  for (const [id, h, c, signs] of portShops) {
    const b = plans.get(id)
    if (b) row(g, world, b, h, c, signs)
  }
  boulevard(g, world)
  // South-side sidewalk between the patios and the carriageway.
  for (const x of [58, 79, 98, 121, 146, 165, 191, 220, 242, 265, 287, 316, 343, 363, 388, 411, 443, 462]) {
    const z = -6122.43 + 0.053 * x
    if (world.blocked(x, z, 0, 0.36)) continue
    lamp(g, x, z, 5.4)
    world.block(x, z, 0.235, 0.235, 5.4)
    if (x % 3 && !world.onRoad(x + 1.6, z, 0.78)) {
      tree(g, x + 1.6, z, 5.52 + (x % 5) * 0.44, 84 + x)
      world.block(x + 1.6, z, 0.23, 0.23, 3)
    }
  }
}

function shrub(g: Batch, x: number, z: number, h: number, rand: () => number, colour: number) {
  // Low mounds of leaves. Tilt the cards so the hedge also reads from above.
  for (let i = 0; i < 9; i++) {
    const theta = 2.4 * i,
      a = Math.sin(theta),
      b = Math.cos(theta),
      s = (0.37 + 0.185 * rand()) * h
    const lift = (i % 3) * 0.08
    const p = (u: number, v: number): V => [
      x + s * (a * u - b * v * lift) + b * 0.22,
      (0.31 + lift) * h + v * s,
      z + s * (b * u + a * v * lift) + a * 0.22,
    ]
    g.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), tint(colour, 0.79 + 0.44 * rand()), types.foliage)
  }
}

function boulevard(g: Batch, world: World) {
  // Sidewalks extend right up to the shop fronts on both sides. Maintain
  // clear gaps for Stavebank, Elizabeth, Helene, Ann and Hurontario.
  const z = (x: number) =>
    x < 51
      ? -6111.5 + 0.027 * x
      : x < 63.5
        ? -6110.5 + 0.12 * (x - 51)
        : x < 178
          ? -6109 + ((x - 63.5) * 5) / 114.5
          : -6104 + (x - 178) * 0.0537
  const rand = random(6051),
    yaw = -0.052
  for (const [a, b, reach] of [
    [1, 39, 18],
    [59, 166, 19],
    [189, 289, 20.6],
    [309, 363, 18.5],
    [378, 410, 20.6],
    [428, 474, 20.6],
  ]) {
    for (const s of [-1, 1]) {
      const edge = s === -1 ? reach : 15
      const x = (a + b) * 0.5,
        w = b - a
      g.ground(x, z(x) + s * (edge + 6.3) * 0.5, w, edge - 6.3, -0.012, 0xc8c2b9, types.paving, yaw)
      const canPark = w > 42 && a < 370
      const kerb = (canPark ? 8.95 : a >= 370 ? 8.18 : 6.6) * s
      g.ground(x, z(x) + kerb, w, 0.24, 0.043, 0xaaa49b, types.concrete, yaw)
      if (!canPark) continue
      g.ground(x, z(x) + s * 7.726, w, 2.48, 0.014, 0x767476, types.road, yaw)
      for (let x = a + 6.38; x < b - 4; x += 6.96) {
        const y = z(x) + s * 7.75
        g.ground(x - 3.24, y - 0.168, 0.1, 2.06, 0.036, cream, 0, yaw)
        if (rand() < 0.404 || (s === 1 && x < 80) || (s === -1 && Math.abs(x - 227) < 10)) continue
        const heading = (-s * Math.PI) / 2 + yaw
        const start = g.positions.length
        parked(g, x, y, 0.024, heading, rand)
        g.foundation(start, x, y)
        const p = facade(g, x, y, heading).p
        world.obstacle({
          height: 1.5,
          p: [xz(p(-0.93, 0, -2.21)), xz(p(0.93, 0, -2.21)), xz(p(0.93, 0, 2.21)), xz(p(-0.93, 0, 2.21))],
        })
      }
    }
  }
  const intersections = [
    // OSM traffic signal, the two marked walks across Lakeshore, half-width.
    [50.9, -6110.3, 39.6, 63.5, 7.98],
    [178.1, -6103.9, 167.8, 189.5, 8.32],
    [488.7, -6087.4, 474.4, 508.7, 10.45],
  ]
  for (const [x, c, west, east, r] of intersections) {
    for (const k of [-1, 1]) {
      const a = k === 1 ? east : west
      const h = c + (a - x) * 0.052
      // A patch of asphalt removes lane paint in the middle of the junction.
      if (k === 1) g.ground(x, c, east - west + 0.2, r * 1.79, 0.039, 0x696964, types.road, yaw)
      for (const t of [-1, 1]) g.ground(a + t * 1.68, h, 0.19, 2 * r, 0.056, cream, 0, yaw)
      for (let u = -r + 0.72; u < r - 0.44; u += 0.935)
        g.ground(a - u * 0.052, h + u, 2.83, 0.462, 0.053, cream, 0, yaw)
      g.ground(a + k * 4.34, h - k * r * 0.49, 0.425, r, 0.054, cream, 0, yaw)
      const px = a - k * 1.37,
        pz = h - k * (r + 1.14)
      signal(g, px, pz, yaw + (k * Math.PI) / 2, x === 488.7 && k < 0 ? 2 : -1, true)
      world.block(px, pz, 0.338, 0.338, 7.68)
      const crossX = x + k * (r + 0.99),
        crossZ = c + k * (r + 1.23)
      signal(g, crossX, crossZ, yaw + (k < 0 ? Math.PI : 0), -1, false)
      world.block(crossX, crossZ, 0.338, 0.338, 7.68)
    }
  }
  // Four stop poles with MiWay colours at recorded bus stop locations.
  for (const [x, y] of [
    [22.6, -6120.5],
    [70.4, -6100.2],
    [227.7, -6113.3],
    [447, -6078.3],
    [460.5, -6104.3],
  ]) {
    g.cylinder(x, 0, y, 0.043, 3.258, 0x555e62, 6)
    const f = facade(g, x, y, y > z(x) ? yaw : Math.PI + yaw)
    f.box(0, 2.81, -0.05, 0.468, 0.91, 0.045, 0xfaf7f2)
    f.box(0, 3.011, -0.095, 0.475, 0.371, 0.051, 0xe86429)
    for (let i = 0; i < 3; i++) f.box(0, 2.718 - i * 0.12, -0.09, 0.305, 0.056, 0.037, 0x264c64)
    world.block(x, y, 0.102, 0.102, 3.24)
  }
}
