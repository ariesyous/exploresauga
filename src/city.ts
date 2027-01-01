import { civicBuildings } from './civic.ts'
import { speck, speckBuildings } from './speck.ts'
import { exchangeWorks } from './exchange-2022.ts'
import { office55 } from './office55.ts'
import { embankment } from './embankment.ts'
import { precinct } from './precinct.ts'
import { mallForecourt } from './mall-forecourt.ts'
import { campus, campusBuildings } from './campus.ts'
import { downtownBridges as bridges, deckAt, structure, type Bridge } from './bridges.ts'
import { elevation, grade, baseMesh, tileWidth, drape } from './terrain.ts'
import { terminal, terminalBuildings } from './terminal.ts'
import { blockShadows } from './textures.ts'
import { horizonBlocks } from './distant-blocks.ts'
import { bespoke, skyline } from './skyline.ts'
import { absolute, rail, workZone } from './hurontario.ts'
import { parking } from './parking.ts'
import { Matrix } from '@babylonjs/core/Maths/math.vector.js'
import { distant, setDetail } from './mesh.ts'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, types, sin, cos, tau, tint } from './geometry.ts'
import { coupe as car } from './car.ts'
import { tree, bench, lamp, person, ink, white } from './props.ts'
import { inRing, random, type Point, World, type City, type Building } from './world.ts'
import { arts, kariya, mall, square, towers, distantTowers } from './landmarks.ts'
import type { View } from './render.ts'

import { roadShape, isPath, crossings, streetlight } from './streets.ts'
const colors = [0xf9f6ee, 0x90232a, 0x244574, 0xaab6be, 0xc3bfb5, 0x1f252b]
const palette = [0xc3c7c6, 0xb2aba4, 0x7a98a4, 0xa4b3be, 0xe0ded5, 0xb5b5ae, 0x9b7863]
const onSquare = (x: number, z: number) => x > -108 && x < 62 && z > -17 && z < 176

// These OSM polygons describe a roof or a cantilever. The site models
// register individual walls, columns and clearances in their place.
export function cityWorld(city: City) {
  return new World(
    skyline(city),
    new Set([...civicBuildings, ...terminalBuildings, ...speckBuildings, 56435232, 373162246]),
  )
}

function building(g: Batch, b: Building) {
  if (
    civicBuildings.has(b.id) ||
    campusBuildings.has(b.id) ||
    terminalBuildings.has(b.id) ||
    speckBuildings.has(b.id) ||
    bespoke(g, b)
  )
    return
  if (
    [
      95385492, 142306317, 57827130, 76584392, 76584398, 46973969, 45787364, 46973971, 28278757, 28292210,
      373162246, 20666451, 76584389, 76584402, 92045505, 288862659, 288862660, 55970881, 55970894,
    ].includes(b.id)
  )
    return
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
  const h = b.height
  const home = h < 10 && !office
  const finish = h < 4 ? types.plaster : office ? types.office : types.condo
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

type Placement = [number, number, number, number]
type Actor = {
  mesh: Mesh
  bridge?: Bridge
  points: Point[]
  lengths: number[]
  total: number
  t: number
  speed: number
  walking: boolean
  oneWay: boolean
  offset: number
}

// Organize static meshes by neighbourhood. Only nearby sections and prop instances are submitted.
export class CityScene {
  groups: { mesh: Mesh; x: number; z: number; radius: number; detail: boolean }[] = []
  actors: Actor[] = []
  lastAltitude = 0
  lastX = Infinity
  lastZ = Infinity
  wasReduced = false
  streamed = false
  view: View
  private built = false
  private exchange?: Mesh
  private works?: Mesh
  private aerial2022 = false
  private world: World
  constructor(view: View, world: World, defer = false) {
    this.view = view
    this.world = world
    if (!defer) this.ensureNear(0, 0)
  }
  // A player opening a waterfront or airport link may never visit the
  // central square. Keep its detailed geometry off the GPU until the
  // terrain or skyline can enter the scene. Build once per session.
  ensureNear(x: number, z: number) {
    if (this.built || Math.abs(x - 128) > 3220 || Math.abs(z - 128) > 3220) return
    const { world, view } = this,
      region = world.region
    // Procedural tree and parking clearance checks must be independent of
    // which adjoining street tiles happen to be resident on first arrival.
    try {
      world.region = undefined
      this.build(view, world)
      this.built = true
      this.lastX = Infinity
    } finally {
      world.region = region
    }
  }
  private build(view: View, world: World) {
    const { city } = world
    view.downtownShadow = blockShadows(view.scene, city.buildings)
    // Stream.refresh owns the shadow atlas if a regional view is active.
    if (!view.mat.getActiveTextures().some((t) => t.name === 'city ground shadows')) {
      view.mat.setTexture('groundShadow', view.downtownShadow)
      view.mat.setVector3('shadowRect', { x: 180, y: 100, z: 2304 })
    }
    for (let x = -1536; x < 1740; x += tileWidth)
      for (let z = -1536; z < 1740; z += tileWidth) {
        const tile = new Batch()
        baseMesh(tile, x, z)
        this.chunk(view.mesh(drape(tile, tile.indices.length), 'terrain', false), false)
      }
    const groups = new Map<string, Batch>()
    const group = (x: number, z: number, id: string) => {
      const span = id === 'parking' || id === 'street' ? 120 : 200
      const key = id + ':' + Math.floor(x / span) + ',' + Math.floor(z / span)
      if (!groups.has(key)) groups.set(key, new Batch())
      return groups.get(key)!
    }
    // Robert Speck Parkway spans the gap in the two mapped creek banks.
    group(1070, 350, 'surface').polygon(
      {
        p: [
          [1069.5, 335.8],
          [1074.7, 336],
          [1074.5, 365.4],
          [1066.7, 365.5],
        ],
      },
      0.012,
      0x58c8d5,
      types.water,
    )
    for (const s of city.surfaces) {
      const ground = group(...s.p[0], 'surface')
      if (s.kind === 'water') ground.polygon(s, 0.012, 0x58c8d5, types.water)
      if (s.kind === 'park') ground.polygon(s, -0.036, 0x91c95c, types.lawn)
      if (s.kind === 'paving') ground.polygon(s, -0.048, 0xb0afa6, types.concrete)
      if (s.kind === 'parking') ground.polygon(s, -0.027, 0x858883, types.road)
    }
    for (const b of city.backdrop) {
      const g = group(...b.p[0], 'backdrop')
      if (b.width) g.path(b.p, b.width, -0.019, 0x757575)
      else if (b.height)
        g.polygon(b, b.height, 0x9ea2a3, b.height > 12 ? types.condo : types.panel, 0, 0x8e8b87)
    }
    // Group low-cost tree crowns along the mapped woods, especially Cooksville Creek.
    for (const { id, p } of city.woods) {
      const rng = random(id)
      const xs = p.map(([x]) => x),
        zs = p.map(([, z]) => z)
      const right = Math.min(2020, Math.max(...xs)),
        top = Math.min(1850, Math.max(...zs))
      for (let i = Math.max(-1450, Math.min(...xs)); i < right; i += 9)
        for (let j = Math.max(-1600, Math.min(...zs)); j < top; j += 9) {
          const x = i + 8 * rng(),
            z = j + 8 * rng()
          if (!inRing(x, z, p) || world.onRoad(x, z, 2.5) || world.blocked(x, z)) continue
          const g = group(x, z, 'woods'),
            h = 8 + rng() * 8,
            w = h * 0.52
          const c = [0x536c26, 0x425e2c, 0x617532, 0x546c20][Math.floor(rng() * 4)]
          for (let a = 0; a < Math.PI; a += Math.PI / 3) {
            const u = cos(a) * w,
              v = sin(a) * w
            g.quad(
              [x - u, 0.5, z - v],
              [x + u, 0.5, z + v],
              [x + u, h, z + v],
              [x - u, h, z - v],
              c,
              types.foliage,
            )
          }
          g.quad(
            [x - w, h * 0.59, z - w],
            [x + w, h * 0.7, z - w],
            [x + w, h * 0.75, z + w],
            [x - w, h * 0.7, z + w],
            c,
            types.foliage,
          )
        }
    }
    const exchange = new Batch()
    for (const b of city.buildings) {
      const g = b.kind === 'exchange' ? exchange : group(...b.p[0], 'building')
      const first = g.positions.length
      building(g, b)
      const n = b.p.length
      g.foundation(
        first,
        b.p.reduce((sum, q) => sum + q[0], 0) / n,
        b.p.reduce((sum, q) => sum + q[1], 0) / n,
      )
    }
    this.exchange = view.mesh(drape(exchange), 'Exchange District', true, true)
    this.chunk(this.exchange, false)
    terminal(group(295, 670, 'building'), world)
    campus(group(10, 655, 'building'), world)
    // Register the arcades and open approaches before placing trees and lamps.
    const civicGlass = new Batch()
    for (const [build, label] of [
      [square, 'Celebration Square'],
      [arts, 'Living Arts Centre'],
    ] as const) {
      const batch = new Batch()
      build(batch, world, civicGlass)
      this.chunk(view.mesh(drape(batch), label, true, true), false)
    }
    this.chunk(view.glass(drape(civicGlass), 'City Hall and Living Arts glazing'), false)
    const shops = new Batch()
    speck(world, group, shops)
    parking(world, group)
    precinct(world, group)
    mallForecourt(world, group)
    office55(group(730, 150, 'building'), world)
    embankment(group(857, 72, 'building'), world)
    absolute(group(948, 65, 'building'), world, shops)
    this.chunk(view.glass(drape(shops), 'Hurontario glazing'), false)
    rail(group(897, 100, 'building'), world)
    workZone(group(897, 100, 'building'), world)
    const junctions = new Batch()
    crossings(junctions)
    this.chunk(view.mesh(drape(junctions), 'traffic lights'), false)
    const placements = new Map<string, Placement[]>(),
      rng = random(758)
    function prop(id: string, x: number, z: number, a = 0, scale = 1) {
      const k = id + ':' + Math.floor(x / 128) + ',' + Math.floor(z / 128)
      if (!placements.has(k)) placements.set(k, [])
      placements.get(k)!.push([x, z, a, scale])
    }
    function plant(x: number, z: number) {
      if (deckAt(x, z)) return
      if (x > 275 && x < 335 && z > 210 && z < 220) return
      if (x > 830 && x < 922 && z > -4 && z < (x < 870 ? 148 : 112)) return
      if ((x > 270 && x < 325 && z > 592 && z < 946) || (x >= 320 && x < 382 && z > 709 && z < 735)) return
      if (x > 328 && x < 360 && z > 536 && z < 584) return
      if (onSquare(x, z) || world.blocked(x, z) || world.onRoad(x, z, 1.45)) return
      if (z > -260 && z < 420 && Math.abs(x - 886 - z * 0.095) < 10) return
      if (x > 606 && x < 981 && z > -51 && z < -27) return
      if (x > 340 && x < 390 && z > 197 && z < 222) return
      // The map marks the young trees in the Square One Drive grates.
      // The 1 m surface returns are mostly below 2 m beside Simons
      // and 3–5 m along the Food District approach. Allow for growth.
      const streetTree =
        (z > 568 && z < 599 && ((x > 104 && x < 177) || (x > 425 && x < 485))) ||
        (x > 535 && x < 540 && z > 181 && z < 237)
      const kind = 'tree' + Math.floor(rng() * 3)
      const yaw = rng() * tau,
        variation = rng()
      // In the Food District photo the two rows are young, with gaps
      // between crowns. The 1 m surface picks up a 4–5 m cluster to the
      // west, then falls to 2.1–2.2 m on the northern row east of x=145.
      const sapling = streetTree && x > 139 && x < 177
      const height = sapling
        ? 2.05 + variation * 0.69
        : streetTree
          ? 3.06 + 1.12 * variation
          : 6.08 + 4.79 * variation
      prop(kind, x, z, yaw, height / 7.6)
      world.block(x, z, 0.54, 0.54, Math.min(3.8, height))
    }
    const elevated = bridges.map((b) => {
      const g = new Batch()
      structure(g, b, world)
      return g
    })
    for (const r of city.roads) {
      const span = bridges.findIndex((b) => b.carries(r))
      roadShape(span < 0 ? group(...r.p[0], 'street') : elevated[span], r, world)
      if (isPath(r) || r.width < 6 || !r.name) continue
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
          if (t % 32 === 14 && !(u > 590 && u < 1040 && v > -60 && v < -20)) {
            const tx = u + cos(yaw) * (r.width * 0.5 + 0.65),
              tz = v - sin(yaw) * (r.width * 0.5 + 0.65)
            if (!deckAt(tx, tz) && !world.onRoad(tx, tz)) prop('streetlight', tx, tz, yaw + Math.PI)
          }
        }
      }
    }
    elevated.forEach((g, i) => {
      const span = bridges[i]
      this.chunk(
        view.mesh(
          drape(g, 0, (x, z) => span.surface(x, z)),
          span.name + ' bridge',
        ),
        false,
      )
    })
    for (let i = 0; i < 12; i++) {
      const x = 612 + i * 38
      const z = x > 806 ? -52.24 : x > 729 ? -53.81 : -45.62 - (x - 600) * 0.041
      prop('streetlight', x, z, -Math.PI / 2)
      if (x < 852 || x > 915) {
        prop('streetlight', x + 9, x < 710 ? -22.3 : -26.8, Math.PI / 2)
        for (const t of [5, 17, 24]) {
          plant(x + t, z - 4)
          plant(x + t, -20)
        }
      }
    }
    for (const x of [751, 768, 788, 801, 817, 836, 849]) plant(x, -64)
    for (let i = 0; i < 10; i++) {
      plant(927 + i * 12, 140 - i * 0.24)
      plant(934 + i * 10, 123 - i * 0.31)
    }
    for (const x of [921, 931, 939, 953, 966, 981, 1001, 1010, 1033, 1044, 1056, 1078, 1090, 1104])
      plant(x, -15)
    for (const [x, z] of [
      [921, 5],
      [926, 10],
      [930, 3],
      [931, 115],
      [939, 118],
      [967, 117],
      [970, 110],
      [1002, 123],
      [944, 55],
      [959, 62],
      [942, 69],
      [938, 52],
      [317, 213],
      [282, 216],
      [333, 213],
      [370, 216],
      [316, 544],
      [328, 542],
      [367, 543],
    ])
      plant(x, z)
    for (const [x, z] of city.trees) plant(x, z)
    const parkingLots = city.surfaces.filter((s) => s.kind === 'parking')
    for (const [x, z] of city.lamps) {
      if (x > 75 && x < 840 && z > 60 && z < 725 && parkingLots.some((s) => inRing(x, z, s.p))) continue
      if (!onSquare(x, z) && !world.onRoad(x, z)) prop('lamp', x, z)
    }
    for (const [x, z] of city.benches)
      if (!onSquare(x, z) && !(x > 280 && x < 310 && z > 600 && z < 721)) prop('bench', x, z)
    for (const [key, groupBatch] of groups)
      if (groupBatch.indices.length) {
        const cast = key.startsWith('building:')
        const label = key.startsWith('backdrop:')
          ? 'backdrop'
          : key.startsWith('surface:')
            ? 'parks and water'
            : key.startsWith('street:')
              ? 'streets'
              : key.startsWith('parking:')
                ? 'parking'
                : 'buildings'
        this.chunk(view.mesh(drape(groupBatch), label, cast, cast), false)
      }
    for (const [key, all] of placements) {
      const id = key.split(':')[0]
      // Instance attributes are owned by the geometry, so each section needs its own mesh.
      const g = new Batch()
      if (id === 'streetlight') streetlight(g)
      else if (id === 'lamp') lamp(g, 0, 0, 6.3)
      else if (id === 'bench') bench(g, 0, 0, 0)
      else tree(g, 0, 0, 7.6, 10 + Number(id.at(-1)), false, false)
      const m = view.mesh(g, id)
      const data = new Float32Array(all.length * 16)
      all.forEach(([x, z, a, s], i) => {
        const matrix = Matrix.RotationY(a).scale(s)
        // Keep translation and the homogeneous coordinate unscaled.
        matrix.setRowFromFloats(3, x, elevation(x, z) + 0.04, z, 1)
        matrix.copyToArray(data, i * 16)
      })
      m.thinInstanceSetBuffer('matrix', data, 16, true)
      this.chunk(m, true)
    }
    for (const [fn, label] of [
      [mall, 'Square One'],
      [kariya, 'Kariya Park'],
    ] as const) {
      const g = new Batch()
      const glazing = new Batch()
      fn(g, world, glazing)
      if (glazing.indices.length) this.chunk(view.glass(drape(glazing), label + ' glass'), false)
      this.chunk(view.mesh(drape(g), label, true, true), false)
    }
    const twin = new Batch()
    towers(twin, 948, 24, 175.6, 56)
    twin.foundation(0, 948, 24)
    const second = twin.positions.length
    towers(twin, 954, 94, 157.9, 50)
    twin.foundation(second, 954, 94)
    this.chunk(view.mesh(drape(twin), 'Absolute World'), false)
    const far = new Batch()
    distantTowers(far)
    horizonBlocks(far, city.buildings)
    this.chunk(view.mesh(drape(far, far.indices.length), 'distant skyline', false), false)
    const traffic: Point[] = [
      [1077, -31],
      [968, -32.3],
      [898, -32.8],
      [772, -32.9],
      [680, -31.2],
      [590, -26],
      [557, -26],
    ]
    for (let i = 0; i < 9; i++) {
      this.actor(traffic, false, rng, ((i % 3) - 1) * 2.95, true)
      this.actors.at(-1)!.t = 40 + i * 55
    }
    for (const path of [
      [
        [900, -17],
        [904, 24],
        [908.6, 115],
        [912, 149],
        [917.7, 214],
      ],
      [
        [890.2, 150],
        [887.5, 134],
        [884, 114],
        [878.2, 52],
        [871, -18],
      ],
      [
        [196, 204],
        [292, 204],
        [365, 204],
        [382, 204],
      ],
    ] as Point[][]) {
      for (let i = 0; i < 3; i++) this.actor(path, false, rng, (i - 1) * 2.4, true)
    }
    const walks: Point[][] = [
      [
        [294.5, 708],
        [294.9, 653],
        [295, 633],
      ],
      [
        [286.7, 613],
        [286.1, 653],
        [286.3, 696],
      ],
      [
        [303.2, 694],
        [303.3, 653],
        [303.7, 607],
      ],
      [
        [298, 726],
        [356, 729],
      ],
      [
        [299, 591],
        [299.2, 576.3],
        [327.7, 548.7],
      ],
      [
        [281, 215.2],
        [331, 215.2],
      ],
      [
        [318, 540],
        [376, 540],
      ],
      [
        [911.1, 15],
        [916.2, 101],
      ],
      [
        [866.7, 62],
        [869, 109],
      ],
      [
        [751, -54.9],
        [851, -55],
      ],
      [
        [664, -23],
        [772, -25.5],
      ],
      [
        [836, -26],
        [760, -25.3],
      ],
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
          (isWalk || (r.width >= 6 && !r.oneway && r.name !== '')) &&
          r.p.length > 1 &&
          Math.hypot(r.p[0][0] - r.p.at(-1)![0], r.p[0][1] - r.p.at(-1)![1]) > 65,
      )
      for (let i = 0; i < Math.min(42, lines.length); i++) {
        const line = lines.splice(Math.floor(rng() * lines.length), 1)[0]
        this.actor(line.p, isWalk, rng, isWalk ? 0 : line.width * 0.23)
        this.actors.at(-1)!.bridge = bridges.find((b) => b.carries(line))
      }
    }
  }
  chunk(mesh: Mesh, detail: boolean) {
    const { centerWorld, radiusWorld } = mesh.getBoundingInfo().boundingSphere
    this.groups.push({ mesh, x: centerWorld.x, z: centerWorld.z, radius: radiusWorld, detail })
    mesh.freezeWorldMatrix()
  }
  actor(points: Point[], walking: boolean, rng: () => number, offset = 0, oneWay = false) {
    const g = new Batch()
    const color = colors[Math.floor(rng() * colors.length)]
    if (walking) person(g, color, rng() > 0.5 ? 0xc07b54 : 0xf7b98f, rng() > 0.5 ? ink : 0x486c98)
    else car(g, color, true)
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
      oneWay,
      offset,
    })
  }
  update(
    x: number,
    z: number,
    dt: number,
    altitude: number,
    streamed = false,
    aerial2022 = false,
    comparing = false,
  ) {
    this.ensureNear(x, z)
    if (!this.built) return
    if (this.aerial2022 !== aerial2022) {
      this.aerial2022 = aerial2022
      this.view.mat.setFloat('exchangeConstruction', aerial2022 ? 1 : 0)
      if (aerial2022 && !this.works) {
        this.works = this.view.mesh(drape(exchangeWorks()), 'Exchange site in 2022')
        this.works.freezeWorldMatrix()
      }
      this.works?.setEnabled(aerial2022)
      this.view.shadow.resetRefreshCounter()
      this.lastX = Infinity
    }
    const small = this.view.reduced
    if (
      this.wasReduced !== small ||
      streamed !== this.streamed ||
      Math.hypot(x - this.lastX, z - this.lastZ, altitude - this.lastAltitude) > 12
    ) {
      for (const g of this.groups) {
        if ((aerial2022 && g.mesh === this.exchange) || (streamed && g.mesh.name === 'backdrop')) {
          g.mesh.setEnabled(false)
          continue
        }
        if (g.mesh.name === 'terrain' || g.mesh.name === 'distant skyline') {
          const horizon = g.mesh.name === 'terrain' ? 1345 : 2420
          g.mesh.setEnabled(Math.hypot(g.x - x, g.z - z) < horizon + g.radius)
          continue
        }
        const range =
          g.mesh.name === 'parking'
            ? small
              ? 125
              : 185
            : g.detail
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
        const extra = Math.min(
          small ? 260 : 480,
          altitude * (g.detail ? 0.8 : g.mesh.name === 'parking' ? 3 : 2.3),
        )
        const distance = Math.hypot(g.x - x, g.z - z) - g.radius
        g.mesh.setEnabled(distance < range + extra)
        setDetail(g.mesh, distant(distance, altitude, small))
      }
      this.lastAltitude = altitude
      this.lastX = x
      this.lastZ = z
      this.streamed = streamed
      this.wasReduced = small
    }
    for (const a of this.actors) {
      a.t = (a.t + dt * a.speed) % ((a.oneWay ? 1 : 2) * a.total)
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
      // Leave the foreground of calibrated photographs clear of passing actors.
      const clearance = comparing ? (a.walking ? 5 : 9) : a.walking ? 0.64 : 2.45
      a.mesh.setEnabled(dist < (small ? 102 : 184) && dist > clearance)
      a.mesh.position.set(
        nx,
        (a.bridge?.surface(nx, nz) ?? elevation(nx, nz)) +
          0.055 +
          (a.walking ? 0.035 * Math.abs(sin(a.t * 4)) : 0),
        nz,
      )
      a.mesh.rotation.y = angle
      if (a.walking) a.mesh.rotation.z = 0.03 * sin(a.t * 4)
      else {
        const { pitch, roll } = grade(nx, nz, angle, 1.39, a.bridge)
        a.mesh.rotation.set(pitch, angle, roll)
      }
    }
  }
}
