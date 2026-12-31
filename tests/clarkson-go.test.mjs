import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Batch } from '../src/geometry.ts'
import { Bridge, advanceDeck, deckAt, regionalBridges } from '../src/bridges.ts'
import { World, Player } from '../src/world.ts'
import { clarksonBuildings, clarksonDetail, clarksonStation } from '../src/clarkson-go.ts'
import { clarksonGoPhotos } from '../src/clarkson-go-photos.ts'
import {
  clarksonBridges,
  clarksonRail,
  clarksonRoad,
  clarksonWater,
  oakvilleLevel,
  platformZ,
} from '../src/clarkson-rail.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { drape, elevation, expandTerrain, installTerrain } from '../src/terrain.ts'
import fine from '../public/terrain/clarkson.json' with { type: 'json' }
import survey from '../src/clarkson-go-survey.json' with { type: 'json' }

const read = (name) => readFileSync(new URL('../public/districts/' + name, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('clarkson', fine)
const spans = clarksonBridges(Bridge).map((b) =>
  regionalBridges.find((q) => b.x === q.x && b.z === q.z && b.name === q.name),
)
const cache = new Map()
const mesh = (batch) => {
  assert.ok(batch.indices.length > 0 && batch.positions.every(Number.isFinite))
  assert.ok(batch.indices.every((j) => j >= 0 && j * 3 < batch.positions.length))
}
function tile(ix, iz) {
  const key = ix + '_' + iz
  if (cache.has(key)) return cache.get(key)
  const data = JSON.parse(read(key + '.json'))
  const world = new World({ ...data, bounds: [-8400, -8100, -4000, -3600] }, clarksonBuildings, true)
  const g = new Batch(),
    glass = new Batch()
  if (key === '-6_-6') clarksonStation(g, world, glass)
  clarksonDetail(g, world, ix, iz, glass)
  clarksonRail(g, world, ix, iz)
  if (g.indices.length) mesh(drape(g))
  if (glass.indices.length) mesh(drape(glass))
  for (const b of spans) {
    if (Math.floor(b.x / 1000) !== ix || Math.floor(b.z / 1000) !== iz) continue
    const deck = new Batch()
    b.buildDeck(deck, world)
    if (b.name.startsWith('Clarkson platform')) continue
    mesh(drape(deck, 0, (x, z) => b.surface(x, z)))
  }
  cache.set(key, world)
  return world
}
const at = (x, z) => tile(Math.floor(x / 1000), Math.floor(z / 1000))

test('Clarkson entrances and platforms replace the surveyed structures and preserve the photo arrivals', () => {
  const ids = new Set()
  for (const ix of [-6, -7])
    for (const iz of [-6, -7]) {
      const world = tile(ix, iz)
      for (const b of world.city.buildings) if (clarksonBuildings.has(b.id)) ids.add(b.id)
      for (const road of world.city.roads) {
        if (road.kind === 'rail' && (road.name === 'Oakville Subdivision' || road.layer === 1))
          assert.ok(clarksonRoad(road, ix, iz))
      }
    }
  assert.deepEqual(ids, clarksonBuildings)
  for (const { id, x, z, yaw } of clarksonGoPhotos) {
    assert.ok(!at(x, z).blocked(x, z, 0, 0.26), id)
    if (id === 'clarkson-go') assert.ok(new Player().canPark(x, z, yaw, at(x, z)))
  }
  for (const [x, z] of [
    [-5772, -5964],
    [-5770, -6025],
    [-5884, -5974],
    [-6053, -6100],
    [-5983, -6100],
    [-5682, -6066],
  ]) {
    assert.ok(at(x, z).blocked(x, z), x + ',' + z)
  }
})

test('Three Clarkson boarding edges span the creek and follow the rail grade across tile seams', () => {
  for (const [island, u] of [
    [true, 2.02],
    [true, -2.02],
    [false, 1.534],
  ]) {
    let deck,
      over = false
    for (let x = -6105; x < (island ? -5787 : -5774); x += 0.25) {
      const z = platformZ(x, island) + u
      deck = advanceDeck(deck, x, z, 0.26)
      assert.notEqual(deck, false, 'edge at ' + x)
      assert.ok(!at(x, z).blocked(x, z, 0, 0.26, deck), 'platform ' + u + ' at ' + x)
      const level = deck?.surface(x, z) ?? elevation(x, z)
      assert.ok(Math.abs(level + 150 - oakvilleLevel(x)) < 0.086, 'rail level at ' + x)
      if (Math.abs(x + 5829.38) < 0.4) {
        assert.ok(deck?.name.startsWith('Clarkson platform') && level - elevation(x, z) > 4)
        over = true
      }
    }
    assert.ok(over)
  }
})

test('The MiWay and GO bus stands leave a complete lane through the station loop', () => {
  const world = tile(-6, -7)
  for (const [x, z] of [
    [-5803.86, -6078.27],
    [-5790.68, -6028.963],
    [-5780.58, -6070.51],
  ]) {
    assert.ok(world.blocked(x, z))
  }
  const lane = [
    [-5794.5, -6093],
    [-5773, -6049],
    [-5772, -6046],
    [-5772.5, -6042],
    [-5775, -6038.5],
    [-5781, -6034],
    [-5787.5, -6032],
    [-5794, -6032],
    [-5799, -6034],
    [-5801.5, -6035.5],
    [-5804, -6038],
    [-5804.5, -6043.5],
    [-5805, -6048.5],
    [-5800.5, -6079],
  ]
  for (let i = 1; i < lane.length; i++) {
    const [x, z] = lane[i - 1],
      [a, b] = lane[i]
    for (let k = 0; k <= 40; k++) {
      const t = k / 40
      assert.ok(!world.blocked(x + t * (a - x), z + t * (b - z), 0, 1.035), 'bay ' + i)
    }
  }
})

function drive(world, [x, z], [a, b], expected) {
  const car = Object.assign(new Player(), { x, z, facing: Math.atan2(a - x, b - z) })
  const length = Math.hypot(a - x, b - z)
  let travel = 0,
    crossing
  for (let n = 0; n < 1400 && travel < length; n++) {
    const ground = car.ground
    const dist = car.step(1 / 60, 0, 1, world)
    assert.ok(dist > 0, 'blocked at ' + car.x + ',' + car.z)
    assert.ok(Math.abs(car.ground - ground) < dist * 0.166 + 0.00001, 'grade at ' + car.x + ',' + car.z)
    travel += dist
    if (Math.abs(travel - length / 2) < 1) crossing = car.bridge
  }
  assert.ok(travel >= length)
  assert.equal(crossing, expected)
  assert.equal(car.bridge, undefined)
}

test('Winston Churchill, Southdown and Lakeshore pass under solid rail decks, with a separate trail under the spur', () => {
  for (const [x, z, skew, branch, deck, floor, lanes] of [
    [-7809.4, -6247.6, 0.069, false, 106.03, 99.18, [-12, -6.2, 5.8, 12.1]],
    [-5739.2, -5994, 0.096, false, 101.21, 94.67, [-14, -6.5, 6.5, 14]],
    [-5305.26, -6354, 0.043, true, 101.4, 96.18, [-9, -4, 4, 9]],
    [-5303, -6698, 0.04, true, 97.2, 92.91, [0]],
  ]) {
    const world = at(x, z)
    for (const u of lanes) {
      const p = (t) => (branch ? [x + t, z + u + skew * t] : [x + u + skew * t, z + t])
      const middle = p(0)
      const ground = 150 + elevation(...middle)
      assert.ok(Math.abs(ground - floor) < 0.19)
      assert.ok(world.blocked(...middle, deck - ground - 0.239, 0.32))
      for (let t = -20; t <= 20; t += 0.5) assert.ok(!at(...p(t)).blocked(...p(t), 0, 1.034))
      if (u) drive(world, p(-20 * Math.sign(u)), p(20 * Math.sign(u)))
    }
  }
})

test('Clarkson road decks carry cars in both directions while separated from the lower roads and streams', () => {
  for (const b of spans.slice(0, survey.decks.length)) {
    if (b.kind === 'path') continue
    const d = b.half + b.ramp
    const world = at(b.x, b.z)
    assert.equal(deckAt(b.x, b.z), b)
    assert.ok(b.surface(b.x, b.z) - elevation(b.x, b.z) > 0.32)
    for (const direction of [-1, 1]) {
      const u = b.width * 0.25 * direction
      drive(world, b.local(u, -direction * d), b.local(u, direction * d), b)
    }
  }
})

test('The curved Nine Creeks alignment and both Clarkson footbridges are continuous on foot', () => {
  for (const b of spans.filter((b) => b.kind === 'path')) {
    const world = at(b.x, b.z)
    if (b.bend) assert.ok(Math.abs(b.across(-4755, -5367)) < 0.001)
    // The private south end at Speakman terminates at the office wall.
    // On Southdown, the path turns at the top of the station-side ramp.
    const west =
      b.name === 'Speakman Drive footbridge'
        ? b.half - 1.22
        : b.name === 'Southdown pedestrian bridge'
          ? b.half + 2.387
          : b.half + b.ramp
    const east = b.half + b.ramp
    let current,
      crossed = false
    for (let v = east; v >= -west; v -= 0.2) {
      const [x, z] = b.local(0, v)
      current = advanceDeck(current, x, z, 0.26)
      assert.notEqual(current, false, b.name)
      assert.ok(!world.blocked(x, z, 0, 0.26, current), b.name + ' at ' + x + ',' + z)
      if (Math.abs(v) < 0.2) {
        assert.equal(current, b)
        crossed = true
      }
    }
    assert.ok(crossed)
  }
})

test('Clarkson ponds stay level while the Sheridan Creek channel falls towards the marsh', () => {
  const ids = new Set(),
    ponds = new Map(survey.ponds),
    tiles = JSON.parse(read('index.json')).tiles
  for (let ix = -9; ix <= -5; ix++)
    for (let iz = -8; iz <= -4; iz++) {
      const path = ix + '_' + iz + '.json'
      if (!tiles.includes(ix + '_' + iz)) continue
      const data = JSON.parse(read(path))
      for (const s of data.surfaces) {
        if (!ponds.has(s.id) || s.kind !== 'water') continue
        const g = new Batch()
        assert.ok(clarksonWater(g, s))
        mesh(drape(g))
        ids.add(s.id)
        for (let i = 1; i < g.positions.length; i += 3)
          assert.ok(Math.abs(150 + g.positions[i] - ponds.get(s.id)) < 0.021)
      }
    }
  assert.deepEqual(ids, new Set(ponds.keys()))
  let prev = Infinity
  for (const point of [
    [-6241, -5228],
    [-6021, -5782],
    [-5863, -5902],
    [-5829, -5988],
    [-5753, -6135],
    [-5601, -6365],
    [-5504, -6708],
    [-5303, -6715],
    [-4590, -6896],
  ]) {
    const h = elevation(...point)
    assert.ok(h < prev, point.join(','))
    prev = h
  }
})
