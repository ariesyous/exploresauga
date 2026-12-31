import { Batch, types, cos, sin } from './geometry.ts'
import { facade, jade, silver, chalk as trim, charcoal } from './architecture.ts'
import { planter } from './props.ts'
import type { World, Point, Building } from './world.ts'

const pi = Math.PI
const orange = 0xee782e

function railOffset(p: Point[], distance: number): Point[] {
  return p.map(([x, z], i) => {
    const a = p[Math.max(i - 1, 0)],
      b = p[Math.min(i + 1, p.length - 1)]
    const angle = Math.atan2(b[0] - a[0], b[1] - a[1])
    return [x + distance * cos(angle), z - distance * sin(angle)]
  })
}

function platform(g: Batch, world: World, shape: { id: number; p: Point[] }) {
  const { p } = shape
  const [x, z] = p[0],
    [u, v] = p[1],
    a = Math.atan2(u - x, v - z)
  const length = Math.hypot(u - x, v - z)
  const station = facade(g, (x + u) / 2 + 2.12 * cos(a), (z + v) / 2 - 2.12 * sin(a), a)
  g.polygon(shape, 0.41, 0xbcb9b0, types.panel, 0)
  g.polygon(shape, 0.42, 0xbdbdb8, types.concrete)
  world.obstacle({ ...shape, height: 0.45 })
  for (const s of [-1, 1]) station.box(s * 1.9, 0.44, 0, 0.28, 0.035, length - 0.12, 0xeeb449)
  // Show construction of the platform without putting a running train on the line.
  for (const t of [-19, -12, -5, 2, 9, 16, 23]) {
    const [x, , z] = station.p(0, 0, t)
    g.cylinder(x, 0.4, z, 0.135, 3.97, 0x545b62, 8)
    station.box(0, 4.23, t, 3.56, 0.19, 0.18, 0x6b7375)
    world.block(x, z, 0.32, 0.32, 4.4)
  }
  for (const t of [-12, 2, 16]) {
    station.box(0, 4.4, t, 3.73, 0.21, 9.47, 0xa3acac)
    station.box(0, 4.35, t, 3.8, 0.13, 9.6, 0x263336)
    station.box(0, 1.56, t + 2, 0.18, 2.4, 3.85, jade, types.curtain)
  }
  for (const t of [-25.5, 25.5]) {
    const [x, , z] = station.p(0, 0, t)
    const end = facade(g, x, z, t < 0 ? a : pi + a)
    for (const s of [-1, 1]) end.box(1.38 * s, 1.8, 0, 0.09, 3, 0.1, charcoal)
    end.sign(23, 0, 3.2, -0.21, 3.48, 0.47)
    world.block(x, z, 3.1, 0.22, 3.4)
  }
}

export function rail(g: Batch, world: World) {
  const city = world.city
  // The separate northbound and southbound alignments diverge around the island platforms.
  const center: Point[] = [
    [856, -315],
    [861.8, -250],
    [881.1, -56],
    [886.4, -10],
    [899, 116],
    [902.2, 149],
    [916.65, 337],
    [919, 371],
    [925, 455],
  ]
  g.path(center, 13, 0.023, 0xb3afa7, types.concrete)
  for (const track of city.tracks) {
    const p = track.p.filter(([x, z]) => x > 812 && x < 999 && z > -325 && z < 475)
    if (p.length < 2) continue
    g.path(p, 3.28, 0.027, 0x83817e, types.paving)
    for (const s of [-1, 1]) {
      const stripe = railOffset(p, 0.7175 * s)
      g.path(stripe, 0.214, 0.032, 0x36373a)
      g.path(stripe, 0.093, 0.036, 0xb4b8ba)
    }
  }
  for (const shape of city.platforms)
    if (shape.id === 1598347632 || shape.id === 1598347633) platform(g, world, shape)
  // Jersey barriers and construction drums, with gaps for traffic and crosswalks.
  for (const [x, z, angle, length] of [
    [884.8, -18, 0.11, 130],
    [902.3, 153, 0.078, 176],
    [880, -62, -3.047, 164],
  ]) {
    for (let d = 0; d < length; d += 4.15) {
      const f = facade(g, x + d * sin(angle), z + d * cos(angle), angle)
      for (const s of [-1, 1]) {
        const u = s * 6.31
        world.obstacle({
          height: 0.85,
          p: [
            [-0.24, -1.96],
            [0.24, -1.96],
            [0.24, 1.96],
            [-0.24, 1.96],
          ].map(([du, v]) => {
            const [x, , z] = f.p(u + du, 0, v)
            return [x, z]
          }),
        })
        f.box(u, 0.16, 0, 0.48, 0.31, 3.92, 0xb4afa6)
        f.box(u, 0.49, 0, 0.26, 0.59, 3.92, 0xbab8b3)
        f.box(u, 0.81, 0, 0.22, 0.076, 3.86, 0xd2cebb)
        if (d % 12.45 < 2) {
          const [px, , pz] = f.p(u, 0, 1.5)
          g.cylinder(px, 0.84, pz, 0.096, 0.43, orange, 7, 0.065)
          g.cylinder(px, 1.05, pz, 0.087, 0.087, trim, 7)
        }
      }
    }
  }
  for (const t of [-75, 51, 87, 168, 206, 249]) {
    const x = t > 130 ? 902.3 + (t - 153) * 0.078 : 885 + (t + 18) * 0.108
    g.cylinder(x, 0, t, 0.15, 8.7, 0x626b70, 9, 0.101)
    g.box(x, 7, t, 10.1, 0.134, 0.144, 0x51575c, 0.1)
    world.block(x, t, 0.38, 0.38, 8.7)
  }
}

function busStop(g: Batch, world: World, x: number, z: number, a: number) {
  const { p, box, sign } = facade(g, x, z, a)
  box(0, 0.067, 0, 6, 0.1, 2.64, 0xa9a8a2)
  box(0, 1.33, 0.72, 4.15, 2.46, 0.076, 0x91b3ba, types.curtain)
  for (const u of [-2, 0, 2]) box(u, 1.38, 0.67, 0.094, 2.6, 0.13, 0x424b50)
  for (const u of [-2, 2]) {
    box(u, 1.4, -0.68, 0.088, 2.61, 0.088, 0x39444d)
    box(u, 1.32, 0.03, 0.083, 2.42, 1.28, 0x97b8bc, types.curtain)
    box(u, 1.37, 0.03, 0.12, 0.082, 1.36, orange)
  }
  box(0, 0.54, 0.24, 3.4, 0.15, 0.46, silver)
  box(0, 2.68, 0, 4.53, 0.23, 1.98, charcoal)
  sign(22, 0, 2.71, -1.01, 1.52, 0.38)
  box(2.57, 1.78, -0.54, 0.072, 3.52, 0.072, silver)
  box(2.57, 3.25, -0.54, 0.5, 0.72, 0.085, orange)
  box(2.57, 3.32, -0.6, 0.39, 0.26, 0.05, trim)
  const [u, , v] = p(0, 0, 0.1)
  world.block(u, v, Math.abs(cos(a)) > 0.5 ? 4.1 : 1.44, Math.abs(cos(a)) > 0.5 ? 1.44 : 4.1, 2.82)
}

function podium(g: Batch, world: World) {
  const body = world.city.buildings.find((b) => b.id === 57827130)!
  g.polygon(body, 10.52, 0x67929a, types.curtain, 0, 0x819083)
  // A row of white townhouse frames follows the retail frontage along Hurontario.
  const a = pi / 2 + 0.077
  const { box, sign } = facade(g, 919.35, 63.8, a)
  box(0, 0.055, -1.78, 84, 0.1, 4.32, 0xbbbab4, types.paving)
  for (let i = 0; i < 14; i++) {
    const t = (i - 6.5) * 5.82
    for (const h of [3.59, 7.09, 10.51]) box(t, h, -0.32, 5.93, 0.25, 1.14, trim)
    box(t, 5.24, -0.16, 5.89, 10.51, 0.54, 0x648f98, types.curtain)
    box(t + 2.84, 5.26, -0.52, 0.34, 10.52, 0.87, trim)
    box(t - 2.05, 1.46, -0.57, 1.06, 2.83, 0.31, 0x354653, types.window)
    box(t + 0.15, 4.21, -0.86, 4.98, 0.99, 0.074, 0x8ca7b1, types.curtain)
    box(t + 0.15, 4.72, -0.85, 5.1, 0.063, 0.094, silver)
    if (i % 2) box(t, 8.87, -0.74, 0.21, 3.31, 0.43, trim)
    box(t + 0.64, 0.42, -1.31, 3.01, 0.73, 1.14, 0x425c2f, types.plaster)
  }
  box(0, 10.85, 3.8, 81.8, 0.56, 8.44, trim)
  for (const u of [-33, 33]) {
    box(u, 1.17, -2.3, 5.82, 2.19, 0.66, 0x3d4548, types.panel)
    sign(24, u, 1.37, -2.66, 5.23, 0.68)
  }
  // Recessed shopfronts, a landscaped corner and low walls around the tower entries.
  for (const [x, z] of [
    [919.52, 14.6],
    [928, 114.8],
  ]) {
    const corner = facade(g, x, z, -0.054)
    corner.box(0, 0.37, 0, 11.3, 0.74, 2.6, 0xbdb5a9, types.panel)
    corner.box(0, 1.04, 0, 11.04, 0.68, 2.42, 0x596d30, types.plaster)
    world.block(x, z, 11.3, 2.6, 1.4)
  }
  const corner = facade(g, 928.8, 118.8, Math.PI - 0.47)
  corner.box(0, 1.25, 0, 6.89, 2.55, 0.86, 0x5c4842, types.brick)
  corner.box(0, 2.58, 0, 7.13, 0.21, 1.07, silver)
  corner.sign(24, 0, 1.47, -0.48, 5.81, 0.84)
  world.block(928.8, 118.8, 6.7, 2.7, 2.7)
  for (const side of [-1, 1]) {
    const [x, z] = side === 1 ? [926.8, 104.47] : [920.3, 22.27]
    const end = facade(g, x, z, side === 1 ? Math.PI + 0.08 : 0.08)
    for (const h of [3.59, 7.09, 10.51]) end.box(0, h, 0, 8.82, 0.28, 0.83, trim)
    for (const t of [-4, 0, 4]) end.box(t, 5.28, 0, 0.38, 10.56, 0.85, trim)
  }
  // Paved arrival court and landscaped island inside the circular driveway.
  g.ground(960, 62, 65, 39, -0.025, 0xaaa599, types.paving)
  g.ground(951, 96, 55, 59, -0.024, 0xada9a2, types.paving)
  g.cylinder(983, 0.02, 59, 11.64, 0.19, 0xbcb4a7, 38)
  g.cylinder(983, 0.2, 59, 11.22, 0.17, 0x577e3d, 38)
  world.block(983, 59, 16, 15, 0.4)
  for (const [x, z] of [
    [981, 56],
    [987, 62],
    [978, 62],
  ]) {
    planter(g, x, z, 3, 2.64, x)
    world.block(x, z, 3, 2.6, 0.85)
  }
  const gate = facade(g, 988.8, 104, Math.PI)
  gate.box(0, 1.64, 0, 3.51, 3.28, 5, 0x516f76, types.curtain)
  gate.box(0, 3.44, 0, 4.73, 0.36, 6.42, silver)
  gate.sign(24, 0, 2.92, -2.56, 3.23, 0.49)
  world.block(988.8, 104, 3.5, 5, 3.62)
  for (const x of [985, 992.7]) {
    gate.box(x - 988.8, 0.87, -5, 0.37, 1.72, 0.37, orange)
    gate.box(x - 988.8, 1.55, -5, 3.42, 0.14, 0.13, trim)
    for (const u of [-1.3, -0.56, 0.18, 0.92]) gate.box(x - 988.8 + u, 1.55, -5, 0.27, 0.15, 0.14, 0xdb331f)
  }
  for (const [x, z] of [
    [951, 112],
    [948, 43],
  ]) {
    const lobby = facade(g, x, z, Math.PI)
    lobby.box(0, 4, 0, 18, 0.56, 9.5, silver)
    for (const u of [-7, 7]) lobby.box(u, 2, -3.65, 0.42, 4, 0.42, silver)
  }
}

function residence(g: Batch, b: Building) {
  const { p, height: h } = b
  const mid = (j: number) => p.reduce((sum, v) => sum + v[j], 0) / p.length
  const x = mid(0),
    z = mid(1)
  const ring = (s: number) => ({ p: p.map(([a, b]): Point => [x + s * (a - x), z + s * (b - z)]) })
  const outer = ring(1.035)
  g.polygon(b, h, 0x91a5aa, types.window, 0)
  const count = Math.round(h / 3.13)
  for (let i = 1; i <= count; i++) {
    const y = (h * i) / count
    g.polygon(outer, y + 0.24, 0xe0ded2, 0, y)
  }
  for (let i = 0; i < p.length; i++) {
    const [u, v] = p[i],
      [a, b] = p[(i + 1) % p.length]
    if (Math.hypot(u - a, v - b) < 4.2) continue
    g.box(u, h * 0.5, v, 1.7, h, 1.19, 0xd4cbb8, 0, types.panel)
  }
  g.polygon(ring(0.63), h + 4.9, silver, types.curtain, h + 0.25)
  g.polygon(ring(0.66), h + 5.32, trim, 0, h + 4.9)
}

export function absolute(g: Batch, world: World) {
  podium(g, world)
  for (const b of world.city.buildings) {
    if ([76584392, 76584398, 46973969].includes(b.id)) {
      residence(g, b)
      world.obstacle({ ...b, height: b.height + 5.32 })
    }
    if (b.id === 45787364 || b.id === 46973971) {
      g.polygon(b, b.height, 0xb9b8af, types.curtain, 0, 0xa5a39c)
      for (const h of [3.3, 6.6, 10]) g.polygon(b, h + 0.23, trim, 0, h)
    }
  }
  for (const {
    p: [x, z],
  } of world.city.stops) {
    if (x < 850 || x > 1000 || z > 225 || z < -125) continue
    busStop(
      g,
      world,
      x,
      z,
      z > -30 && z < -16 ? 0 : z < -40 && z > -70 ? pi : x < 880 ? pi / 2 + 0.1 : -pi / 2 + 0.1,
    )
  }
}

// Temporary span-wire signals and orange drums visible in the October 2024
// Hurontario photos. Keep gaps at both intersections and the entrance to Absolute.
export function workZone(g: Batch, world: World) {
  const rubber = 0x242529,
    amber = 0xe87125
  for (const [cx, cz] of [
    [881, -57],
    [884, -23],
    [900, 122],
    [901, 143],
  ]) {
    const f = facade(g, cx, cz, 0.078)
    for (const u of [-21, 21]) {
      const [x, , z] = f.p(u, 0, 0)
      g.cylinder(x, 0, z, 0.146, 9.1, 0x717578, 8, 0.108)
      world.block(x, z, 0.3, 0.3, 9.1)
    }
    const y = (u: number) => 7.27 + 1.12 * (u / 21) ** 2
    for (let u = -21; u < 21; u += 3.5) {
      for (const t of [0, 1])
        g.rod(f.p(u, y(u) + t * 0.23, 0), f.p(u + 3.5, y(u + 3.5) + t * 0.23, 0), 0.028, rubber, 5)
    }
    // Yellow backs of signals facing the other approach.
    if (cz === 122 || cz === -57)
      for (const u of [-12, -6, 2, 10]) {
        f.box(u, y(u) - 0.78, 0, 0.46, 1.47, 0.38, 0xe3a323)
        for (let j = 0; j < 3; j++) {
          f.box(u, y(u) - 0.33 - 0.44 * j, -0.215, 0.31, 0.27, 0.035, 0xaa7525)
          g.rod(
            f.p(u, y(u) - 0.33 - 0.44 * j, 0.2),
            f.p(u, y(u) - 0.33 - 0.44 * j, 0.45),
            0.176,
            j === 0 ? 0xc93826 : rubber,
            9,
          )
        }
      }
  }
  for (const [x, z] of [
    [898.5, 115],
    [901, 148],
    [880.7, -65],
    [884, -13],
    [887.4, 12],
  ]) {
    const f = facade(g, x, z, 0.1)
    for (const u of [-5.6, 5.6]) {
      for (let k = -1; k < 2; k++) {
        const [a, , b] = f.p(u, 0, k * 3.4)
        g.cylinder(a, 0.04, b, 0.352, 0.087, rubber, 10)
        g.cylinder(a, 0.1, b, 0.265, 1.06, rubber, 12, 0.21)
        for (let j = 0; j < 3; j++)
          g.cylinder(a, 0.23 + j * 0.33, b, 0.269 - 0.017 * j, 0.16, amber, 12, 0.26 - 0.017 * j)
        g.cylinder(a, 1.15, b, 0.19, 0.08, rubber, 10, 0.154)
        world.block(a, b, 0.52, 0.52, 1.22)
      }
    }
    for (const t of [-3, 0, 3]) {
      for (const u of [-3.1, 0, 3.1]) f.box(u, 0.97, t, 3, 1.8, 0.055, 0xc99b35, types.fence)
    }
  }
}
