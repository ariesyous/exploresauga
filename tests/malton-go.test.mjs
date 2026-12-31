import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Batch } from '../src/geometry.ts'
import { deckAt } from '../src/bridges.ts'
import { World, Player } from '../src/world.ts'
import { maltonBuildings, maltonGO, maltonStation } from '../src/malton-go.ts'
import { maltonGoPhotos } from '../src/malton-go-photos.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { drape, elevation, expandTerrain, installTerrain } from '../src/terrain.ts'
import fine from '../public/terrain/malton.json' with { type: 'json' }
import survey from '../src/malton-survey.json' with { type: 'json' }

const read = (name) => readFileSync(new URL('../public/districts/' + name, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('malton', fine)

const point = (u, v) => [10062.8 + 0.736515 * u - 0.676414 * v, 8283.4 + 0.676414 * u + 0.736515 * v]
const makeTile = (ix) => {
  const data = JSON.parse(read(ix + '_8.json'))
  const world = new World({ ...data, bounds: [9000, 8000, 11000, 9000] }, maltonBuildings, true)
  const features = new Batch(),
    glass = new Batch()
  if (ix === 10) maltonStation(features, world, glass)
  maltonGO(features, world, ix, 8, glass)
  return { world, features: drape(features), glass: drape(glass) }
}
const west = makeTile(9),
  east = makeTile(10)

test('Malton rail, both station entrances and the platform shelters use finite indexed geometry', () => {
  const ids = new Set()
  for (const { world, features, glass } of [west, east]) {
    for (const b of world.city.buildings) if (maltonBuildings.has(b.id)) ids.add(b.id)
    for (const g of [features, glass]) {
      assert.ok(g.indices.length > 0)
      assert.ok(g.positions.every(Number.isFinite))
      assert.ok(g.indices.every((i) => i >= 0 && 3 * i < g.positions.length))
    }
  }
  assert.deepEqual(ids, maltonBuildings)
  // A visitor can walk the full length of each boarding strip on the
  // correct side of the wire fence. Lifts and the bus remain solid.
  for (const [u, a, b] of [
    [-29.69, -158, 158],
    [-23.986, -158, 158],
    [-39.498, -112, 204],
  ]) {
    for (let v = a; v < b; v += 0.5) {
      const [x, z] = point(u, v)
      for (const tile of [east, west])
        assert.ok(!tile.world.blocked(x, z, 0, 0.29), 'platform ' + u + ' at ' + v)
      assert.ok(Math.abs(150 + elevation(x, z) - 170.25) < 0.12)
    }
  }
  for (const [u, v] of [
    [-26.89, 80.12],
    [-35, 0],
    [-4.624, -57.34],
    [0.13, 0.08],
    [-3, 47.1],
  ]) {
    assert.ok(east.world.blocked(...point(u, v)))
  }
})

test('Malton arrivals and comparisons have an unobstructed eye position and the bus loop has a passing lane', () => {
  for (const { id, x, z, yaw } of maltonGoPhotos) {
    for (const tile of [east, west]) {
      assert.ok(!tile.world.blocked(x, z, 0, 0.26), id)
      if (id === 'malton-go') assert.ok(new Player().canPark(x, z, yaw, tile.world))
    }
  }
  for (let v = -70; v <= -37; v += 0.25) assert.ok(!east.world.blocked(...point(-1.925, v), 0, 1.06))
})

test('Drive under the six skewed rail spans and over the Scarboro Street level crossing', () => {
  const world = west.world
  for (const [index, [road, skew, , , floor]] of survey.underpasses.entries()) {
    const lanes = index === 0 ? [255.78, 274.21] : [434.35, 452.95]
    const footways = index === 0 ? [245.63, 286.81] : [420.43, 464.37]
    for (const v of [...lanes, ...footways]) {
      for (let u = -43; u <= -21; u += 0.5) {
        const [x, z] = point(u, v + skew * (u + 31))
        assert.ok(!world.blocked(x, z, 0, 1.03), road + ' ' + v)
        assert.ok(Math.abs(elevation(x, z) + 150 - floor) < 0.19, road + ' floor')
      }
      const [x, z] = point(-32, v - skew)
      assert.ok(world.blocked(x, z, 5.29, 0.43), road + ' deck')
    }
  }
  for (const [v, k, dir] of [
    [255.78, -0.507, 1],
    [274.21, -0.507, -1],
    [434.35, 0.595, 1],
    [452.95, 0.595, -1],
  ]) {
    const [x, z] = point(-31 - 19 * dir, v - 19 * k * dir)
    const [endX, endZ] = point(-31 + 19 * dir, v + 19 * k * dir)
    const car = Object.assign(new Player(), { x, z, facing: Math.atan2(endX - x, endZ - z) })
    const expected = Math.hypot(endX - x, endZ - z)
    let total = 0
    for (let i = 0; i < 520 && total < expected; i++) {
      const ground = car.ground
      const travel = car.step(1 / 60, 0, 1, world)
      assert.ok(travel > 0, 'blocked car at ' + car.x + ',' + car.z)
      assert.ok(Math.abs(car.ground - ground) < travel * 0.14, 'grade at ' + car.x + ',' + car.z)
      assert.equal(car.bridge, undefined)
      total += travel
    }
    assert.ok(total >= expected)
  }
})

test('Scarboro Street runs through the raised gates and over West Mimico Creek in either direction', () => {
  const road = deckAt(9526.25, 8868.75)
  assert.equal(road?.name, 'Scarboro Street')
  const batch = new Batch(),
    world = west.world
  road.buildDeck(batch, world)
  drape(batch, 0, (x, z) => road.surface(x, z))
  assert.ok(batch.indices.length > 0 && batch.positions.every(Number.isFinite))
  assert.ok(Math.abs(road.surface(road.x, road.z) + 150 - 168.22) < 0.025)
  assert.ok(road.surface(road.x, road.z) - elevation(road.x, road.z) > 1.52)
  for (const dir of [-1, 1]) {
    const [x, z] = point(-44 * dir, 793.89)
    const [a, b] = point(44 * dir, 793.89)
    const car = Object.assign(new Player(), { x, z, facing: Math.atan2(a - x, b - z) })
    let crossed = false,
      total = 0
    for (let i = 0; i < 720 && total < 88; i++) {
      const previous = car.ground
      const travel = car.step(1 / 60, 0, 1, world)
      assert.ok(travel > 0, 'blocked car at ' + car.x + ',' + car.z)
      assert.ok(Math.abs(car.ground - previous) < travel * 0.1, 'grade at ' + car.x + ',' + car.z)
      if (Math.abs(road.along(car.x, car.z)) < 1) {
        assert.equal(car.bridge, road)
        crossed = true
      }
      total += travel
    }
    assert.ok(crossed && total >= 88)
    assert.equal(car.bridge, undefined)
  }
})
