import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { bridges, advanceDeck, deckAt } from '../src/bridges.ts'
import { cityWorld } from '../src/city.ts'
import { modelTile } from '../src/district.ts'
import { Batch } from '../src/geometry.ts'
import { isPearson, pearsonRoad } from '../src/pearson-bridges.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { Stream } from '../src/stream.ts'
import { elevation, installTerrain, expandTerrain, drape } from '../src/terrain.ts'
import { World, Player } from '../src/world.ts'
import survey from '../src/pearson-survey.json' with { type: 'json' }
import city from '../public/city.json' with { type: 'json' }
import index from '../public/districts/index.json' with { type: 'json' }
import fine from '../public/terrain/pearson.json' with { type: 'json' }

const read = (key) => readFileSync(new URL('../public/districts/' + key, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('pearson', fine)
const world = cityWorld(city)
const stream = new Stream(index, world, null)
const streets = bridges.filter(isPearson)
const airfield = bridges.filter((b) => b.name === 'Pearson airfield')

test('Toronto Pearson uses independent stacked roads above the measured terminal ground', () => {
  for (const key of ['9_4', '9_5', '10_5']) {
    const data = JSON.parse(read(key + '.json'))
    const tile = modelTile(key, data, index, world)
    stream.tiles.set(key, { world: tile.world })
    assert.ok(tile.features.positions.length > 0 && tile.features.positions.every(Number.isFinite))
    for (const r of data.roads.filter((r) => r.kind !== 'rail' && pearsonRoad(r))) {
      assert.equal(streets.filter((b) => b.carries(r)).length, 1)
    }
  }
  // The upper road, lower arrivals level and ground transportation can
  // occupy the same projected location without sharing a height.
  for (const [x, z, ground, upper, lower] of [
    [9470, 5000, 164.85, 182.45, 170.85],
    [9452.4, 5678.6, 169.65, 175.45],
  ]) {
    assert.ok(Math.abs(elevation(x, z) + 150 - ground) < 0.1)
    const high = deckAt(x, z)
    assert.ok(high)
    assert.ok(Math.abs(high.surface(x, z) + 150 - upper) < 0.08)
    assert.equal(advanceDeck(undefined, x, z, 0.26), undefined)
    if (lower) {
      const low = streets.find((b) => b.name === 'Terminal 1 Arrivals')
      assert.ok(low.contains(x, z))
      assert.equal(advanceDeck(low, x, z, 0.26), low)
      assert.ok(Math.abs(low.surface(x, z) + 150 - lower) < 0.08)
    }
  }
  for (const [x, z] of [
    [9436, 5806],
    [9445, 5752],
    [9519.75, 5146.5],
    [9522.25, 5106.25],
    [10035.5, 5807.5],
  ]) {
    assert.equal(world.blocked(x, z, 0, 0.5), false, 'covered road ' + x + ',' + z)
  }
  assert.ok(elevation(9390, 5780) > 19)
  assert.ok(elevation(9400, 5050) < 22)
})

const { departures: d, arrivals: a, exit: e } = survey
const select = (group, ids) => ids.map((i) => group[i])
const trips = [
  [
    'T3 to T1 Departures and the expressway',
    [...select(d, [0, 1, 6, 7, 8, 9, 10, 11, 16, 17, 18]), e[0], e[1]],
  ],
  ['T1 Arrivals', select(a, [0, 3, 4, 5, 14])],
  [
    'Highway access via the second departures curb',
    [...select(d, [25, 26, 27, 8, 9, 12, 13, 14, 15, 16, 17, 18]), e[2], e[3], e[5]],
  ],
]
for (const [title, route] of trips) {
  test('Drive ' + title + ' in both directions without changing levels at a crossing', () => {
    const nodes = route.flatMap((row, i) => (i ? row[2].slice(1) : row[2]))
    for (const path of [nodes, nodes.slice().reverse()]) {
      const [[x, z], [u, v]] = path
      const car = Object.assign(new Player(), { x, z, facing: Math.atan2(u - x, v - z) })
      let next = 1
      for (let frame = 0; frame < 23500 && next < path.length; frame++) {
        while (next < path.length && Math.hypot(car.x - path[next][0], car.z - path[next][1]) < 3.5) next++
        if (next === path.length) break
        const error = Math.atan2(path[next][0] - car.x, path[next][1] - car.z) - car.facing
        const steering = Math.atan2(Math.sin(error), Math.cos(error)) * 3.6
        const before = car.ground
        const moved = car.step(1 / 60, steering, car.speed < 6 ? 1 : 0, world)
        assert.ok(moved > 0, 'stopped at ' + car.x + ',' + car.z)
        assert.ok(Math.abs(car.ground - before) < 0.1 * moved, 'grade at ' + car.x + ',' + car.z)
        assert.ok(car.bridge && isPearson(car.bridge))
      }
      assert.equal(next, path.length)
    }
  })
}

test('The airside pavement continues above all five mapped taxiway and runway tunnels', () => {
  const ground = new World({
    ...city,
    bounds: [7000, 3000, 12000, 7500],
    roads: [],
    buildings: [],
    surfaces: [],
  })
  for (const b of airfield) {
    const mesh = new Batch()
    b.buildDeck(mesh, ground)
    drape(mesh, 0, (x, z) => b.surface(x, z))
    assert.ok(mesh.indices.length > 0 && mesh.positions.every(Number.isFinite))
  }
  for (const [, , nodes] of survey.tunnels) {
    const [a, b] = nodes[0],
      [c, d] = nodes.at(-1)
    const n = Math.ceil(Math.hypot(c - a, d - b))
    const high = deckAt((a + c) / 2, (b + d) / 2)
    assert.ok(airfield.includes(high))
    for (let i = 1; i < n; i++) {
      const x = a + ((c - a) * i) / n,
        z = b + ((d - b) * i) / n
      assert.equal(ground.blocked(x, z, 0, 1), false)
      assert.equal(advanceDeck(undefined, x, z, 1), undefined)
      assert.ok(high.surface(x, z) - elevation(x, z) > 4.5)
    }
  }
})

test('Release flight onto the correct Pearson road for the current altitude', () => {
  const empty = new World({
    ...city,
    bounds: [7000, 3000, 12000, 7500],
    roads: [],
    buildings: [],
    surfaces: [],
  })
  for (const [altitude, level] of [
    [3, undefined],
    [9, 'Terminal 1 Arrivals'],
    [23, 'Terminal 1 Departures'],
  ]) {
    const p = Object.assign(new Player(), { mode: 4, x: 9470, z: 5000, altitude })
    assert.ok(p.switchTo(0, empty))
    assert.equal(p.bridge?.name, level)
  }
  // Both slab undersides must stop an ascending camera.
  for (const y of [5, 16]) assert.ok(empty.blocked(9470, 5000, y))
  assert.equal(empty.blocked(9470, 5000, 9), false)
  assert.equal(deckAt(9470, 5000, 'Terminal 3 Departures'), undefined)
})

test('A cab on arrivals leaves the departures level and the ground lane usable', () => {
  const x = 9510.58,
    z = 4926.76
  const low = deckAt(x, z, 'Terminal 1 Arrivals')
  const high = deckAt(x, z, 'Terminal 1 Departures')
  assert.ok(low && high)
  assert.ok(world.blocked(x, z, 0, 0.3, low))
  assert.equal(world.blocked(x, z, 0, 0.3, high), false)
  assert.equal(world.blocked(x, z, 0, 0.3), false)
})
