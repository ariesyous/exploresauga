import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { bridges, advanceDeck } from '../src/bridges.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { elevation, installTerrain, expandTerrain, drape } from '../src/terrain.ts'
import { Batch } from '../src/geometry.ts'
import fine from '../public/terrain/malton.json' with { type: 'json' }
import { World, Player } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }
import index from '../public/districts/index.json' with { type: 'json' }

const read = (file) => readFileSync(new URL('../public/districts/' + file, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('malton', fine)
const spans = bridges.filter((b) => b.mode && b.x > 8320 && b.z > 6656)
const roads = [],
  buildings = [],
  surfaces = []
for (const key of index.tiles) {
  const [ix, iz] = key.split('_').map(Number)
  if (ix < 8 || ix > 12 || iz < 6 || iz > 11) continue
  const tile = JSON.parse(read(key + '.json'))
  roads.push(...tile.roads)
  buildings.push(...tile.buildings)
  surfaces.push(...tile.surfaces)
}
const world = new World(
  { ...city, bounds: [8150, 6400, 13200, 11500], roads, buildings, surfaces },
  new Set(),
  true,
)

test('Malton assigns each mapped raised road and footpath to one structure', () => {
  for (const r of roads) {
    if (
      r.layer !== 1 ||
      r.kind === 'rail' ||
      !r.p.every(([x, z]) => x > 8320 && x < 12896 && z > 6656 && z < 11232)
    )
      continue
    assert.equal(bridges.filter((b) => b.carries(r)).length, 1, r.kind + ' at ' + r.p[0])
  }
  for (const b of spans) {
    const g = new Batch()
    b.buildDeck(g, world)
    drape(g, 0, (x, z) => b.surface(x, z))
    assert.ok(g.indices.length && g.positions.every(Number.isFinite), b.name)
  }
})

test('Drive across the Malton arterial bridges and the 427 approaches in both directions', () => {
  for (const b of spans) {
    if (b.mode === 'rail' || b.mode === 'walk') continue
    const end = b.half + b.ramp + 3
    for (const direction of [1, -1]) {
      const [x, z] = b.local(0, -direction * end)
      const p = Object.assign(new Player(), { x, z, facing: Math.atan2(direction * b.s, direction * b.c) })
      let middle = false
      for (let i = 0; i < 3800 && direction * b.along(p.x, p.z) < end; i++) {
        const h = p.ground
        const distance = p.step(1 / 60, 0, 1, world)
        assert.ok(distance > 0, b.name)
        const t = b.along(p.x, p.z)
        const grade = Math.abs(p.ground - h) / distance
        assert.ok(grade < 0.11, b.name + ' approach ' + t)
        if (b.name === 'Goreway Drive' && b.z > 10000)
          assert.ok(grade < 0.051, b.name + ' grade ' + grade + ' at ' + t)
        if (Math.abs(t) < 2) {
          assert.equal(p.bridge, b)
          middle = true
        }
      }
      assert.ok(middle && direction * b.along(p.x, p.z) >= end, b.name)
      assert.equal(p.bridge, undefined, b.name)
    }
  }
})

test('The road crossings leave the CN and Weston tracks open below the road surface', () => {
  for (const [x, z, minimum] of [
    [11283, 10645, 7.01],
    [11284, 10649, 7.01],
    [11285, 10658, 7.01],
    [9896, 10591, 6.5],
    [11438, 6739, 6.5],
    [11538, 6960, 4.5],
    [12514, 8918, 4.5],
    [12130, 8151, 4.5],
  ]) {
    const span = spans.find((b) => b.contains(x, z))
    assert.ok(span, x + ',' + z)
    assert.ok(span.surface(x, z) - elevation(x, z) - 1.14 > minimum, span.name)
    assert.equal(advanceDeck(undefined, x, z, 1.1), undefined, span.name)
  }
})

test('Both sides of the Malton Greenway reach the opposite creek bank on foot', () => {
  for (const b of spans.filter((b) => b.name === 'Malton Greenway')) {
    for (const direction of [-1, 1]) {
      const end = b.half + b.ramp + 2
      const [x, z] = b.local(0, -direction * end)
      const p = Object.assign(new Player(), {
        x,
        z,
        mode: 0,
        yaw: Math.atan2(direction * b.s, direction * b.c),
      })
      for (let i = 0; i < 3200 && direction * b.along(p.x, p.z) < end; i++) {
        assert.ok(p.step(1 / 60, 0, 1, world) > 0, b.name)
        if (Math.abs(b.along(p.x, p.z)) < b.half) assert.equal(p.bridge, b)
      }
      assert.ok(direction * b.along(p.x, p.z) >= end, b.name)
      assert.equal(p.bridge, undefined)
    }
  }
})
