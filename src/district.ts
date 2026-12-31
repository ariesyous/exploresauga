import { armsTrees } from './small-arms.ts'
import { toveyPonds, toveyReeds, coastalMeadow } from './tovey.ts'
import { utmDetail } from './utm.ts'
import { parkDetail } from './utm-park.ts'
import { erindaleBuildings, erindaleRail, erindaleRoad } from './utm-go.ts'
import { utmWater } from './utm-bridges.ts'
import { rattrayRoad, rattrayWater } from './rattray-bridges.ts'
import { rattrayTrees } from './rattray.ts'
import { clarksonBuildings, clarksonDetail } from './clarkson-go.ts'
import { clarksonRail, clarksonWater, clarksonRoad } from './clarkson-rail.ts'
import { maltonGO, maltonBuildings } from './malton-go.ts'
import { erinFreeway } from './erin-freeway.ts'
import { erinWater } from './erin-bridges.ts'
import { pearsonSatellite, pearsonBuildings } from './pearson-terminals.ts'
import { isPearson, pearsonRoad, pearsonStructures } from './pearson-bridges.ts'
import { meadowvaleCrossings, meadowvaleWater } from './meadowvale-bridges.ts'
import { streetsvilleRail } from './streetsville-bridges.ts'
import { portTracks, portRail } from './port-rail.ts'
import { regionalBridges, structure, type Bridge } from './bridges.ts'
import { creekSpan } from './cooksville-creek.ts'
import { Batch, types, tint, yrot, offset, type V } from './geometry.ts'
import { inRing, random, World, type Building, type Road, type Point, type City } from './world.ts'
import { isPath } from './streets.ts'
import { airfield } from './district-props.ts'
import { arsenal } from './arsenal.ts'
import { airportAccess } from './airport-access.ts'
import { driveways } from './driveways.ts'
import { airport } from './airport.ts'
import { neighbourhoods } from './neighbourhoods.ts'

export type Site = {
  id: string
  name: string
  x: number
  z: number
  yaw: number
  pitch: number
  fact: string
  skip?: number[]
  onDeck?: boolean
  deckName?: string
  custom?: Set<number>
  build: (g: Batch, world: World, glazing?: Batch) => void
}
export const sites: readonly Site[] = neighbourhoods
export type Tile = Pick<City, 'buildings' | 'surfaces' | 'roads'>
export type Index = {
  tiles: string[]
  roads: Road[]
  surfaces?: City['surfaces']
  coast?: City['surfaces'][number]
  boundary: Point[]
  runways?: Parameters<typeof airport>[2]
}
export const tileKey = (x: number, z: number) => Math.floor(x / 1000) + '_' + Math.floor(z / 1000)
export const downtown = (x: number, z: number) => x >= -1020 && x <= 1380 && z >= -1100 && z <= 1300
export const withinCentre = (x: number, z: number) => x >= -820 && x <= 1180 && z >= -900 && z <= 1100

// Low-rise residential footprints keep their surveyed perimeter. Fit a pitched
// roof to simple plans, using the longest eave to orient the ridge.
function house(g: Batch, b: Building, c: number) {
  const h = Math.max(2.8, b.height - 1.25)
  g.polygon(b, h, c, types.house, 0, 0x676465)
  if (b.p.length > 14 || b.holes?.length) return
  let length = 0,
    yaw = 0,
    previous = b.p.at(-1)!
  for (const q of b.p) {
    const dx = q[0] - previous[0],
      dz = q[1] - previous[1]
    const size = dx * dx + dz * dz
    if (size > length) {
      length = size
      yaw = Math.atan2(-dz, dx)
    }
    previous = q
  }
  const p = b.p.map(([x, z]) => yrot(x, 0, z, -yaw))
  const u = p.map((q) => q[0]),
    v = p.map((q) => q[2])
  const x0 = Math.min(...u),
    x1 = Math.max(...u),
    z0 = Math.min(...v),
    z1 = Math.max(...v)
  const w = x1 - x0,
    d = z1 - z0
  if (w > 33 || d > 26 || w < 4 || d < 4) return
  const base = yrot((x0 + x1) / 2, h, (z0 + z1) / 2, yaw)
  if (!inRing(base[0], base[2], b.p)) return
  const pt = (x: number, y: number, z: number): V => offset(base, yrot(x, y, z, yaw))
  const roof = [0x61544a, 0x716a65, 0x5a5554, 0x4a5054, 0x655c58][b.id % 5]
  const a = pt(-w * 0.52, 0, -d * 0.52),
    f = pt(w * 0.52, 0, -d * 0.52),
    r = pt(w * 0.52, 0, d * 0.52),
    l = pt(-w * 0.52, 0, d * 0.52)
  const left = pt(-w * 0.32, 2.18, 0),
    right = pt(w * 0.32, 2.18, 0)
  g.quad(a, f, right, left, roof)
  g.quad(r, l, left, right, roof)
  g.tri(l, a, left, roof)
  g.tri(f, r, right, roof)
}

// Local façade colours and repeated panes keep the ordinary street blocks
// light enough to build while moving. All heights are metres above local grade.
function buildings(g: Batch, list: Building[]) {
  for (const b of list) {
    const first = g.positions.length
    const n = b.p.length,
      x = b.p.reduce((s, p) => s + p[0], 0) / n,
      z = b.p.reduce((s, p) => s + p[1], 0) / n
    const tone = [0xa97858, 0xb49783, 0xab7463, 0xbaafa4, 0x925d4b, 0xb5aaa0][b.id % 6]
    // Many OSM ways use building=yes. Only infer a domestic pitched roof
    // for small, low footprints outside the aerodrome. Tagged buildings
    // and district-specific models take precedence over that heuristic.
    const unknown = b.kind === 'yes'
    let area = 0
    if (unknown) {
      let previous = b.p[n - 1]
      for (const point of b.p) {
        area += point[0] * previous[1] - point[1] * previous[0]
        previous = point
      }
      area = Math.abs(area) / 2
    }
    if (
      b.height <= 11 &&
      (['house', 'residential', 'semidetached_house', 'detached', 'terrace', 'bungalow'].includes(b.kind) ||
        (unknown && area >= 41 && area <= 295 && !airfield(x, z)))
    )
      house(g, b, tone)
    else {
      const industrial = [
        'warehouse',
        'industrial',
        'hangar',
        'garage',
        'garages',
        'shed',
        'service',
      ].includes(b.kind)
      const shop = ['retail', 'commercial', 'supermarket', 'kiosk'].includes(b.kind)
      const brick = ['apartments', 'school', 'residential', 'church', 'kindergarten', 'university'].includes(
        b.kind,
      )
      let k = types.office,
        material = tint(0xb1babc, 0.87 + (b.id % 11) * 0.022)
      if (industrial || (unknown && area > 2600 && b.height < 15)) {
        k = types.panel
        material = tint(0xb6b9b8, 0.9 + (b.id % 6) * 0.03)
      } else if (shop && b.height < 15) {
        k = types.storefront
        material = tone
      } else if (b.height < 4.5) {
        k = types.brick
        material = tone
      } else if ((brick && b.height <= 25) || (unknown && b.height <= 12)) {
        k = types.masonry
        material = tone
      } else if (b.height > 21) k = types.condo
      g.polygon(b, b.height, material, k, 0, tint(0xaaa8a4, 0.87 + (b.id % 6) * 0.04))
      if (b.height > 18 && inRing(x, z, b.p))
        g.box(x, b.height + 1.36, z, 8, 2.74, 7, 0xc3c5c6, 0, types.panel)
    }
    g.foundation(first, x, z)
  }
}
function road(g: Batch, r: Road) {
  if (r.p.length < 2) return
  if (r.kind === 'rail') {
    g.path(r.p, 3.1, 0.018, 0x5c5653, types.concrete)
    g.path(r.p, 1.75, 0.039, 0x949597)
    g.path(r.p, 1.42, 0.045, 0x645b53)
    return
  }
  if (isPath(r)) {
    g.path(r.p, r.width, 0.016, r.kind === 'cycleway' ? 0x99ada0 : 0xd2ccc1, types.concrete)
    return
  }
  const lanes = Math.max(1, Math.round(r.width / 3.35))
  if (r.width >= 5.5 && !r.kind.startsWith('motorway'))
    g.path(r.p, r.width + 3.7, 0.005, 0xb5b4ad, types.concrete)
  const layer = Math.max(-1, Math.min(3, r.layer ?? 0))
  const mark = r.name || r.kind.startsWith('motorway')
  // Encode width in decimetres and lane count in two spare colour channels.
  g.path(
    r.p,
    r.width,
    0.026 + 0.006 * layer,
    mark ? (Math.min(255, Math.round(r.width * 10)) << 16) + (lanes << 8) + (r.oneway ? 255 : 0) : 0x6d7171,
    mark ? types.avenue : types.road,
  )
}
function trees(
  g: Batch,
  world: World,
  s: City['surfaces'][number],
  limit: number,
  decks: { bridge: Bridge }[],
) {
  const xs = s.p.map((a) => a[0]),
    zs = s.p.map((a) => a[1])
  const top = Math.max(...zs),
    right = Math.max(...xs),
    rand = random(s.id)
  const spacing = s.kind === 'wood' ? 10 : 26
  let total = 0
  for (let x = Math.min(...xs); x < right && total < limit; x += spacing)
    for (let z = Math.min(...zs); z < top && total < limit; z += spacing) {
      const u = x + rand() * spacing,
        v = z + rand() * spacing
      if (
        (s.kind !== 'wood' && airfield(u, v)) ||
        rattrayTrees(u, v) ||
        armsTrees(u, v) ||
        (u > 2480 && u < 2645 && v > -6890 && v < -6820) ||
        (u > 2682 && u < 2805 && v > -6711 && v < -6661) ||
        !inRing(u, v, s.p) ||
        s.holes?.some((h) => inRing(u, v, h)) ||
        world.onRoad(u, v, 2) ||
        decks.some(({ bridge }) => bridge.contains(u, v)) ||
        world.blocked(u, v)
      )
        continue
      const h = 5 + rand() * 8,
        w = h * 0.44,
        c = [0x547627, 0x758b32, 0x506c2b, 0x5f8332][Math.floor(rand() * 4)]
      g.quad([u - 0.15, 0, v], [u + 0.15, 0, v], [u + 0.1, h * 0.5, v], [u - 0.1, h * 0.5, v], 0x574231)
      for (const a of [0, Math.PI / 2]) {
        const dx = Math.cos(a) * w,
          dz = Math.sin(a) * w
        g.quad(
          [u - dx, 1, v - dz],
          [u + dx, 1, v + dz],
          [u + dx, h, v + dz],
          [u - dx, h, v - dz],
          c,
          types.foliage,
        )
      }
      total++
    }
  return total
}

export function prepareTile(tile: Tile, central: World) {
  const existing = new Set(central.city.buildings.map((b) => b.id))
  const skip = new Set(sites.flatMap((s) => s.skip ?? []))
  const buildings = tile.buildings.filter(
    (b) => !existing.has(b.id) && !skip.has(b.id) && b.p.length > 2 && !b.p.every(([x, z]) => downtown(x, z)),
  )
  const roads = tile.roads.filter((r) => !r.p.every(([x, z]) => downtown(x, z)))
  const surfaces = tile.surfaces.filter((s) => s.p.length > 2 && !s.p.every(([x, z]) => downtown(x, z)))
  return { buildings, roads, surfaces }
}

export function modelTile(key: string, tile: Tile, index: Index, central: World) {
  const city = { ...central.city, ...prepareTile(tile, central) }
  const streets = new Batch(),
    land = new Batch(),
    blocks = new Batch(),
    features = new Batch(),
    glazing = new Batch()
  const ponds = toveyPonds(key)
  city.surfaces.push(...ponds)
  for (const pond of ponds) toveyReeds(blocks, pond)
  const canopies = driveways(city, features)
  const locations = sites.filter((s) => tileKey(s.x, s.z) === key)
  const custom = new Set(locations.flatMap((s) => (s.custom ? [...s.custom] : [])))
  if (key === '9_6') for (const id of pearsonBuildings) custom.add(id)
  if (key === '9_8') for (const id of maltonBuildings) custom.add(id)
  if (['-6_-6', '-6_-7', '-7_-6', '-7_-7'].includes(key)) for (const id of clarksonBuildings) custom.add(id)
  if (['-4_0', '-4_-1', '-3_0', '-3_-1'].includes(key)) for (const id of erindaleBuildings) custom.add(id)
  const world = new World(city, custom, true)
  for (const canopy of canopies) world.obstacle(canopy)
  airportAccess(world, features)
  const [ix, iz] = key.split('_').map(Number)
  const weston = key === '9_8' || key === '10_8'
  utmDetail(features, world, ix, iz)
  parkDetail(features, world, ix, iz)
  erindaleRail(features, world, ix, iz, glazing)
  clarksonDetail(features, world, ix, iz, glazing)
  clarksonRail(features, world, ix, iz)
  if (weston) maltonGO(features, world, ix, iz, glazing)
  if (key === '9_6') pearsonSatellite(features, world)
  pearsonStructures(features, world, ix, iz)
  for (const s of locations) s.build(features, world, glazing)
  const decks = regionalBridges
    .filter((b) => !isPearson(b) && tileKey(b.x, b.z) === key)
    .map((bridge) => {
      const batch = new Batch()
      if (bridge.buildDeck) bridge.buildDeck(batch, world)
      else structure(batch, bridge, world)
      return { bridge, batch }
    })
  // Where a tunnel cuts the ground, drape the airport pavement and
  // runway markings on its upper surface. Access roads follow the floor.
  const airside = decks.find(({ bridge }) => bridge.name === 'Pearson airfield')?.batch
  // Keep a road surface profile intact where a bridge crosses a tile
  // boundary. Build piers and railings once in the tile owning its centre.
  if (key === '-5_-1') {
    const west = regionalBridges.find((b) => b.name === 'Burnhamthorpe Road West' && b.x === -3838.625)
    if (west) decks.push({ bridge: west, batch: new Batch() })
  }
  if (key === '-7_0') {
    const crossover = regionalBridges.find((b) => b.name === 'Mississauga Transitway' && b.x < -7000)
    if (crossover) decks.push({ bridge: crossover, batch: new Batch() })
  }
  if (key === '-5_8' || key === '-8_5') {
    for (const bridge of regionalBridges) {
      const across =
        key === '-5_8'
          ? bridge.name.startsWith('Highway 401 ') && tileKey(bridge.x, bridge.z) === '-5_7'
          : bridge.name === 'Winston Churchill Boulevard Trail'
      if (across) decks.push({ bridge, batch: new Batch() })
    }
  }
  // The footbridge north of Airport Road and the 427 approaches cross tile edges.
  if (key === '10_8' || key === '11_7') {
    for (const bridge of regionalBridges) {
      if (
        (key === '10_8' && bridge.name === 'Village path' && bridge.x > 10000) ||
        (key === '11_7' && bridge.z < 7000 && bridge.z > 6900 && bridge.x > 11500)
      )
        decks.push({ bridge, batch: new Batch() })
    }
  }
  if (key === '-6_7') meadowvaleCrossings(features, world, ix, iz)
  const streetsvilleSpans = key === '-5_4' || key === '-4_2'
  if (streetsvilleSpans) streetsvilleRail(features, world, ix, iz)
  const portTracksTile = iz === -6 && (ix === -1 || ix === 0)
  if (portTracksTile) portRail(features, world, ix)
  if (key === '1_-2') creekSpan(features, world)
  if (key === '4_-7') arsenal(features, world)
  if (index.runways?.length) airport(airside ?? features, world, index.runways, ix, iz)
  let remaining = 1150
  for (const s of city.surfaces) {
    switch (s.kind) {
      case 'wood':
      case 'park':
        if (s.id === 1458838926) {
          land.polygon(s, -0.064, 0x9aa352, types.meadow)
          coastalMeadow(blocks, world, s)
          break
        }
        land.polygon(s, -0.064, s.kind === 'wood' ? 0x76954b : 0x95bc65, types.lawn)
        if (remaining > 0) remaining -= trees(blocks, world, s, remaining, decks)
        break
      case 'water':
        if (
          utmWater(land, s) ||
          rattrayWater(land, s) ||
          clarksonWater(land, s) ||
          meadowvaleWater(land, s) ||
          erinWater(land, s)
        )
          break
        land.polygon(s, -0.008, 0x3d99b9, types.water)
        break
      case 'parking':
        land.polygon(s, -0.03, 0x848581, types.road)
        break
      case 'runway':
        ;(airside ?? land).polygon(s, 0.02, 0x858886, types.road)
        break
      case 'beach':
        land.polygon(s, -0.054, 0xe6d6ad, types.concrete)
        break
      case 'paving':
        land.polygon(s, -0.04, 0xb8b5ad, types.concrete)
        break
    }
  }
  for (const r of city.roads) {
    // Upper-floor mall paths are for indoor routing. Ground-level
    // walkways around the entrances remain in the street scene.
    if (
      key === '-7_2' &&
      r.kind === 'footway' &&
      r.layer === 1 &&
      r.p.some(([x, z]) => Math.hypot(x + 6156, z - 2088) < 135)
    )
      continue
    if (r.layer === 1 && r.name === 'Kingfisher Way') continue
    if (weston && r.kind === 'rail') continue
    if (erindaleRoad(r, ix, iz) || rattrayRoad(r) || pearsonRoad(r) || clarksonRoad(r, ix, iz)) continue
    if (iz === 0 && ix >= -8 && ix <= -6 && erinFreeway(features, streets, r)) continue
    // These rail alignments and the grade-separated station links have
    // individual spans. Leave the mapped paths in the overhead map.
    if (key === '0_-2') {
      if (r.kind === 'rail' && r.name === 'Galt Subdivision') continue
      if (
        r.kind === 'footway' &&
        r.layer &&
        r.p.some(([x, z]) => x > 449 && x < 615 && z < -1472 && z > -1516)
      )
        continue
    }
    if (key === '1_-2' && r.kind === 'rail' && r.name === 'Galt Subdivision' && r.layer === 1) continue
    if (key === '-6_7') {
      if (r.kind === 'rail' && (r.layer === 1 || r.p.every(([, z]) => z <= 7904.5))) continue
      if (
        r.kind === 'footway' &&
        r.layer === -1 &&
        r.p.some(([x, z]) => x > -5110 && x < -5060 && z > 7485 && z < 7512)
      )
        continue
    }
    if (key === '-5_3') {
      if (r.kind === 'rail') continue
      if (
        r.kind === 'footway' &&
        r.layer &&
        r.p.some(([x, z]) => x < -4470 && x > -4550 && z > 3126 && z < 3320)
      )
        continue
    }
    if (streetsvilleSpans && r.kind === 'rail' && r.layer === 1) continue
    if (portTracksTile && r.kind === 'rail') {
      if (r.layer === 1 || (ix === 0 && r.p.every(([x]) => x <= 495))) continue
      road(streets, portTracks(r))
      continue
    }
    const span = decks.find(({ bridge }) => bridge.carries(r))
    road(span?.batch ?? streets, r)
  }
  buildings(blocks, custom.size ? city.buildings.filter((b) => !custom.has(b.id)) : city.buildings)
  return { world, land, streets, blocks, features, glazing, decks }
}
