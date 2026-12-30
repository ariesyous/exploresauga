import { Matrix } from '@babylonjs/core/Maths/math.vector.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, types, sin, cos, tau, tint } from './geometry.ts'
import { car, tree, bench, lamp, person, ink, white } from './props.ts'
import { random, type Road, type Point, type World, type Building } from './world.ts'
import { arts, kariya, mall, square, towers } from './landmarks.ts'
import type { View } from './render.ts'

const pedestrian = ['footway', 'cycleway', 'path', 'steps', 'pedestrian', 'track']
export function isPath(r: Road) {
  return pedestrian.includes(r.kind)
}
const colors = [0xf9f2dd, 0xe0523d, 0x245984, 0x91b6be, 0xf6ba46, 0x284157]
const palette = [0xe9dfd2, 0xeab591, 0x99b9c1, 0xe7c4b1, 0xeae8dc, 0xc3cecf, 0xc06e4c]
const onSquare = (x: number, z: number) => x > -36 && x < 58 && z > -10 && z < 171

function building(g: Batch, b: Building) {
  if ([20666451, 76584389, 76584402, 92045505, 288862659, 288862660, 55970881, 55970894].includes(b.id)) return
  const xs = b.p.map((p) => p[0]),
    zs = b.p.map((p) => p[1])
  const l = Math.min(...xs),
    r = Math.max(...xs),
    bottom = Math.min(...zs),
    top = Math.max(...zs)
  const x = (l + r) / 2,
    z = (bottom + top) / 2,
    w = r - l,
    d = top - bottom
  const office = ['office', 'commercial', 'civic', 'university', 'retail', 'tower'].includes(b.kind)
  const c = palette[b.id % palette.length]
  const h = b.id === 373162246 ? 14 : b.height
  const home = h < 10 && !office
  const finish = h < 4 ? types.plain : office ? types.office : types.condo
  g.polygon(b, h, c, finish, 0, home ? 0x746a68 : 0xbdbab4)
  if (h >= 15 && w > 13 && d > 13) {
    g.box(x, h + 1.3, z, w * 0.45, 2.62, d * 0.47, 0xb1b8bc)
    if (h > 56) g.box(x, h + 3.8, z, w * 0.32, 2.64, d * 0.32, 0xa8bbca)
  }
  if (h > 10 && b.kind !== 'part' && b.p.length < 80) {
    g.polygon(b, 1.2, tint(c, 0.8), 0, 0)
    g.polygon(b, h + 0.32, white, 0, h)
  }
}

function roadShape(g: Batch, r: Road) {
  const w = r.width
  const walk = isPath(r)
  if (!walk) g.path(r.p, w + (r.kind === 'service' ? 0.7 : 4), 0.008, 0xd8d6ca)
  g.path(
    r.p,
    w,
    walk ? 0.014 : 0.021,
    walk ? (r.kind === 'cycleway' ? 0x84b797 : 0xe9e3d8) : 0x737d88,
    walk ? types.plain : types.road,
  )
  if (walk || w < 6) return
  const one = r.oneway
  for (let i = 1; i < r.p.length; i++) {
    const [x, z] = r.p[i - 1],
      [a, b] = r.p[i]
    const length = Math.hypot(a - x, b - z),
      yaw = Math.atan2(a - x, b - z)
    if (length < 5) continue
    for (const side of [-1, 1]) {
      const v = side * (w / 2 - 0.34)
      g.ground(
        (a + x) * 0.5 + cos(yaw) * v,
        (b + z) * 0.5 - sin(yaw) * v,
        0.105,
        length - 0.18,
        0.027,
        0xfffae3,
        0,
        yaw,
      )
    }
    for (let j = 3; j < length - 2; j += 6)
      g.ground(x + sin(yaw) * j, z + cos(yaw) * j, 0.17, 2.72, 0.029, one ? 0xfff9df : 0xffcc63, 0, yaw)
  }
  if (w >= 8) {
    const [[x, z], [a, b]] = r.p,
      yaw = Math.atan2(a - x, b - z)
    if (Math.hypot(x - a, z - b) > 24)
      for (let i = -w / 2 + 0.8; i < w / 2 - 0.4; i += 1.02)
        g.ground(
          x + sin(yaw) * 7 + cos(yaw) * i,
          z + cos(yaw) * 7 - sin(yaw) * i,
          0.58,
          3.36,
          0.031,
          0xfff9ef,
          0,
          yaw,
        )
  }
}

type Placement = [number, number, number, number]
type Actor = {
  mesh: Mesh
  points: Point[]
  lengths: number[]
  total: number
  t: number
  speed: number
  walking: boolean
  offset: number
}

// Organize static meshes by neighbourhood. Only nearby sections and prop instances are submitted.
export class CityScene {
  groups: { mesh: Mesh; x: number; z: number; radius: number; detail: boolean }[] = []
  actors: Actor[] = []
  lastX = Infinity
  lastZ = Infinity
  wasReduced = false
  view: View
  constructor(view: View, world: World) {
    this.view = view
    const { city } = world
    const ground = new Batch()
    // Small ground tiles keep depth precision stable on phone GPUs at shallow viewing angles.
    for (let x = -1500; x <= 1700; x += 80)
      for (let z = -1500; z <= 1700; z += 80) ground.ground(x, z, 80, 80, -0.14, 0xa5ce72, types.lawn)
    for (const s of city.surfaces) {
      if (s.kind === 'water') ground.polygon(s, 0.012, 0x58c8d5, types.water)
      if (s.kind === 'park') ground.polygon(s, -0.036, 0x91c95c, types.lawn)
      if (s.kind === 'paving') ground.polygon(s, -0.048, 0xddd8c8)
      if (s.kind === 'parking') ground.polygon(s, -0.027, 0xa5acb3)
    }
    view.mesh(ground, 'parks and water', false)
    const groups = new Map<string, Batch>()
    const group = (x: number, z: number, id: string) => {
      const key = id + ':' + Math.floor(x / 200) + ',' + Math.floor(z / 200)
      if (!groups.has(key)) groups.set(key, new Batch())
      return groups.get(key)!
    }
    for (const b of city.buildings) building(group(...b.p[0], 'building'), b)
    const placements = new Map<string, Placement[]>(),
      rng = random(758)
    function prop(id: string, x: number, z: number, a = 0, scale = 1) {
      const k = id + ':' + Math.floor(x / 260) + ',' + Math.floor(z / 260)
      if (!placements.has(k)) placements.set(k, [])
      placements.get(k)!.push([x, z, a, scale])
    }
    function plant(x: number, z: number) {
      if (onSquare(x, z) || world.blocked(x, z)) return
      if (x > 340 && x < 390 && z > 197 && z < 222) return
      prop('tree' + Math.floor(rng() * 3), x, z, rng() * tau, 0.8 + 0.63 * rng())
      world.block(x, z, 0.54, 0.54, 3.8)
    }
    for (const r of city.roads) {
      roadShape(group(...r.p[0], 'street'), r)
      if (isPath(r) || r.width < 6) continue
      for (let i = 1; i < r.p.length; i++) {
        const [x, z] = r.p[i - 1],
          [a, b] = r.p[i]
        const yaw = Math.atan2(a - x, b - z),
          len = Math.hypot(x - a, z - b)
        for (let t = 14; t < len - 7; t += 16) {
          const side = rng() > 0.5 ? 1 : -1
          const u = x + sin(yaw) * t,
            v = z + cos(yaw) * t
          if (rng() < 0.84)
            plant(u + cos(yaw) * (r.width * 0.5 + 3) * side, v - sin(yaw) * (r.width * 0.5 + 3) * side)
          if (rng() < 0.46)
            prop('lamp', u - cos(yaw) * (r.width * 0.5 + 1) * side, v + sin(yaw) * (r.width * 0.5 + 1) * side)
          if (rng() < 0.14)
            prop(
              'auto' + Math.floor(4 * rng()),
              u + cos(yaw) * (r.width * 0.5 - 1.25),
              v - sin(yaw) * (r.width * 0.5 - 1.25),
              yaw,
            )
        }
      }
    }
    for (const [x, z] of city.trees) plant(x, z)
    for (const [x, z] of city.lamps) if (!onSquare(x, z)) prop('lamp', x, z)
    for (const [x, z] of city.benches) if (!onSquare(x, z)) prop('bench', x, z)
    for (const [key, groupBatch] of groups)
      if (groupBatch.indices.length) {
        const cast = key.startsWith('building:')
        this.chunk(view.mesh(groupBatch, cast ? 'buildings' : 'streets', cast), false)
      }
    for (const [key, all] of placements) {
      const id = key.split(':')[0]
      // Instance attributes are owned by the geometry, so each section needs its own mesh.
      const g = new Batch()
      if (id === 'lamp') lamp(g, 0, 0, 6.3)
      else if (id === 'bench') bench(g, 0, 0, 0)
      else if (id.startsWith('auto')) car(g, colors[+id.at(-1)!])
      else tree(g, 0, 0, 7.6, 10 + Number(id.at(-1)), false, false)
      const m = view.mesh(g, id)
      const data = new Float32Array(all.length * 16)
      all.forEach(([x, z, a, s], i) => {
        const matrix = Matrix.RotationY(a).scale(s)
        // Keep translation and the homogeneous coordinate unscaled.
        matrix.setRowFromFloats(3, x, 0.04, z, 1)
        matrix.copyToArray(data, i * 16)
      })
      m.thinInstanceSetBuffer('matrix', data, 16, true)
      this.chunk(m, true)
    }
    const plaza = new Batch()
    square(plaza, world)
    this.chunk(view.mesh(plaza, 'Celebration Square'), false)
    for (const [fn, label] of [
      [arts, 'Living Arts Centre'],
      [mall, 'Square One'],
      [kariya, 'Kariya Park'],
    ] as const) {
      const g = new Batch()
      fn(g, world)
      this.chunk(view.mesh(g, label), false)
    }
    const twin = new Batch()
    towers(twin, 948, 24, 175.6, 56)
    towers(twin, 954, 94, 157.9, 50)
    this.chunk(view.mesh(twin, 'Absolute World'), false)
    const walks: Point[][] = [
      [
        [-22, 89],
        [26, 89],
      ],
      [
        [30, 61],
        [30, 125],
      ],
      [
        [22, 95],
        [-21, 95],
      ],
      [
        [-24, 34],
        [-24, 85],
      ],
      [
        [-11, 160],
        [27, 160],
      ],
      [
        [31, 18],
        [31, 77],
      ],
      [
        [27, 80],
        [6, 80],
      ],
      [
        [60, 100],
        [34, 96],
      ],
    ]
    for (const p of walks) this.actor(p, true, rng)
    for (const isWalk of [false, true]) {
      const lines = city.roads.filter(
        (r) =>
          isWalk === isPath(r) &&
          (isWalk || r.width >= 6) &&
          r.p.length > 1 &&
          Math.hypot(r.p[0][0] - r.p.at(-1)![0], r.p[0][1] - r.p.at(-1)![1]) > 65,
      )
      for (let i = 0; i < Math.min(42, lines.length); i++) {
        const line = lines.splice(Math.floor(rng() * lines.length), 1)[0]
        this.actor(line.p, isWalk, rng, isWalk ? 0 : line.width * 0.23)
      }
    }
  }
  chunk(mesh: Mesh, detail: boolean) {
    const { centerWorld, radiusWorld } = mesh.getBoundingInfo().boundingSphere
    this.groups.push({ mesh, x: centerWorld.x, z: centerWorld.z, radius: radiusWorld, detail })
    mesh.freezeWorldMatrix()
  }
  actor(points: Point[], walking: boolean, rng: () => number, offset = 0) {
    const g = new Batch()
    const color = colors[Math.floor(rng() * colors.length)]
    if (walking) person(g, color, rng() > 0.5 ? 0xc07b54 : 0xf7b98f, rng() > 0.5 ? ink : 0x486c98)
    else car(g, color)
    const mesh = this.view.mesh(g, walking ? 'pedestrian' : 'traffic')
    const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]))
    const total = lengths.reduce((a, v) => a + v, 0)
    this.actors.push({
      mesh,
      points,
      lengths,
      total,
      t: total * rng(),
      speed: walking ? 0.85 + 0.6 * rng() : 8 + rng() * 5,
      walking,
      offset,
    })
  }
  update(x: number, z: number, dt: number) {
    const small = this.view.reduced
    if (this.wasReduced !== small || Math.hypot(x - this.lastX, z - this.lastZ) > 12) {
      for (const g of this.groups) {
        const range = g.detail
          ? small
            ? 97
            : 170
          : g.mesh.name === 'streets'
            ? small
              ? 220
              : 360
            : small
              ? 520
              : 865
        g.mesh.setEnabled(Math.hypot(g.x - x, g.z - z) < range + g.radius)
      }
      this.lastX = x
      this.lastZ = z
      this.wasReduced = small
    }
    for (const a of this.actors) {
      a.t = (a.t + dt * a.speed) % (2 * a.total)
      const dir = a.t > a.total ? -1 : 1
      let s = dir === 1 ? a.t : 2 * a.total - a.t
      let i = 0
      while (s > a.lengths[i] && i + 1 < a.lengths.length) s -= a.lengths[i++]
      const [u, v] = a.points[i],
        [p, q] = a.points[i + 1]
      const angle = Math.atan2(p - u, q - v) + (dir < 0 ? Math.PI : 0)
      const nx = u + ((p - u) * s) / (a.lengths[i] || 1) + a.offset * cos(angle)
      const nz = v + ((q - v) * s) / (a.lengths[i] || 1) - a.offset * sin(angle)
      const dist = Math.hypot(nx - x, nz - z)
      a.mesh.setEnabled(dist < (small ? 102 : 184) && dist > (a.walking ? 0.64 : 2.45))
      a.mesh.position.set(nx, 0.055 + (a.walking ? 0.035 * Math.abs(sin(a.t * 4)) : 0), nz)
      a.mesh.rotation.y = angle
      if (a.walking) a.mesh.rotation.z = 0.03 * sin(a.t * 4)
    }
  }
}
