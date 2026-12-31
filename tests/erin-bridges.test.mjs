import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { bridges, advanceDeck } from '../src/bridges.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { elevation, installTerrain, expandTerrain, drape } from '../src/terrain.ts'
import { Batch } from '../src/geometry.ts'
import { World, Player } from '../src/world.ts'
import fine from '../public/terrain/erin.json' with { type: 'json' }
import survey from '../src/erin-survey.json' with { type: 'json' }
import city from '../public/city.json' with { type: 'json' }

const read = (key) => readFileSync(new URL('../public/districts/' + key, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('erin', fine)
const tiles = ['-8_0', '-7_0', '-6_0'].map((k) => JSON.parse(read(k + '.json')))
const roads = tiles.flatMap((t) => t.roads)
const world = new World(
  {
    ...city,
    bounds: [-8200, 440, -5000, 1420],
    roads,
    buildings: tiles.flatMap((t) => t.buildings),
    surfaces: tiles.flatMap((t) => t.surfaces),
  },
  new Set(),
  true,
)
const spans = bridges.filter(
  (b) => survey.decks.some(([id]) => id === b.name) && b.z > 750 && b.z < 940 && b.x < -5600,
)

test('Erin Mills routes each raised crossing to just one deck across the tile boundaries', () => {
  assert.equal(spans.length, 6)
  for (const road of roads) {
    if (road.layer !== 1 || road.p[0][1] < 700) continue
    assert.equal(spans.filter((b) => b.carries(road)).length, 1, road.name + ' ' + road.p[0])
  }
  for (const b of spans) {
    const g = new Batch()
    b.buildDeck(g, world)
    drape(g, 0, (x, z) => b.surface(x, z))
    assert.ok(g.indices.length > 0 && g.positions.every(Number.isFinite), b.name)
  }
})

test('Vehicles follow the measured Erin Mills deck curves in both directions and leave them without a step', () => {
  for (const b of spans) {
    const end = b.half + b.ramp + 4
    for (const dir of [-1, 1]) {
      const [x, z] = b.local(0, -end * dir)
      const car = Object.assign(new Player(), { x, z })
      for (let i = 0; i < 2300 && dir * b.along(car.x, car.z) < end; i++) {
        const t = b.along(car.x, car.z)
        const [u, v] = b.local(0, t + 0.8 * dir)
        car.facing = Math.atan2(u - car.x, v - car.z)
        const h = car.ground
        const moved = car.step(1 / 60, 0, 1, world)
        const msg = b.name + ' at ' + t.toFixed(2)
        assert.ok(moved > 0, msg)
        assert.ok(Math.abs(car.ground - h) < 0.1 * moved, msg + ' grade ' + Math.abs(car.ground - h) / moved)
        if (Math.abs(t) < b.half) assert.equal(car.bridge, b, msg)
      }
      assert.ok(dir * b.along(car.x, car.z) >= end, b.name)
      assert.equal(car.bridge, undefined)
    }
  }
})

test('The main 403 lanes pass below the Erin Mills bridges', () => {
  for (const [x, z] of [
    [-7294, 810],
    [-7292, 835],
    [-6446, 815],
    [-6444, 846],
    [-5716, 812],
    [-5716, 837],
    [-5692, 812],
    [-5692, 837],
  ]) {
    const b = spans.find((b) => b.contains(x, z))
    assert.ok(b)
    assert.ok(b.surface(x, z) - elevation(x, z) - 1.22 > 4.7, b.name)
    assert.equal(advanceDeck(undefined, x, z, 1.1), undefined, b.name)
    assert.equal(world.blocked(x, z, 0, 1.1), false, b.name)
  }
})
