import test from 'node:test'
import assert from 'node:assert/strict'
import { Batch, types } from '../src/geometry.ts'
import { isPearson } from '../src/pearson-bridges.ts'
import { bridges, structure } from '../src/bridges.ts'
import { drape, elevation, grade, expandTerrain, installTerrain } from '../src/terrain.ts'
import { Player, World } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }

import valley from '../public/districts/1_-2.json' with { type: 'json' }
import regional from '../public/districts/relief.json' with { type: 'json' }
import patch from '../public/terrain/cooksville.json' with { type: 'json' }

expandTerrain(regional)
installTerrain('cooksville', patch)

test('local grade preserves the Burnhamthorpe descent, upper terminal and creek valley', () => {
  const height = (x, z) => 150 + elevation(x, z)
  assert.ok(Math.abs(height(0, -46) - 154.8) < 0.5)
  assert.ok(Math.abs(height(882, -46) - 141.3) < 0.5)
  assert.ok(grade(701, -46, Math.PI / 2).pitch > 0.01)
  assert.ok(grade(701, -46, -Math.PI / 2).pitch < -0.01)
  assert.ok(Math.abs(height(295, 637) - 161.87) < 0.15)
  assert.ok(height(1140, -900) < 125)
})

test('pavement and paint keep their offset between vertices on a slope', () => {
  const g = new Batch()
  g.path(
    [
      [552, -39],
      [701, -45.9],
      [918, -45],
    ],
    10,
    0.021,
    0x606060,
    types.road,
  )
  g.ground(740, -46, 0.15, 345, 0.036, 0xffffff, types.lines, 1.562)
  g.polygon(
    {
      p: [
        [846, 140],
        [648, 45],
        [651, 263],
        [680, 345],
      ],
    },
    -0.027,
    0x858585,
    types.road,
  )
  const size = g.indices.length
  drape(g)
  assert.ok(g.indices.length > size)
  assert.equal(g.uv.length * 3, g.positions.length * 2)
  for (let i = 0; i < g.indices.length; i += 3) {
    let x = 0,
      z = 0,
      h = 0
    for (const n of g.indices.slice(i, i + 3)) {
      x += g.positions[3 * n]
      z += g.positions[3 * n + 2]
      h += g.positions[3 * n + 1] - g.aboveGround[n]
    }
    assert.ok(Math.abs(h / 3 - elevation(x / 3, z / 3)) < 0.0001)
  }
})

test('the vehicle follows each deck from its approach and can pass under Hurontario on Rathburn', () => {
  // Include the streamed creek crossings and their actual banks and roads.
  const world = new World({
    ...city,
    bounds: [-1020, -2496, 2000, 1300],
    surfaces: [...city.surfaces, ...valley.surfaces],
    roads: [...city.roads, ...valley.roads],
    buildings: [...city.buildings, ...valley.buildings],
  })
  // These straight spans use structure(). The airport's curved roads
  // have separate route-based drives in pearson-bridges.test.mjs.
  for (const b of bridges.filter((b) => !b.buildDeck && !isPearson(b))) {
    structure(new Batch(), b, world)
    const [x, z] = b.local(b.width * 0.23, -b.half - b.ramp - 3)
    const car = Object.assign(new Player(), { x, z, facing: Math.atan2(b.s, b.c) })
    for (let i = 0; i < 1200 && b.along(car.x, car.z) < b.half + 3; i++) {
      const before = car.ground
      const travel = car.step(1 / 60, 0, 1, world)
      assert.ok(travel > 0, b.name)
      assert.ok(Math.abs(car.ground - before) < travel * 0.12, b.name)
      if (Math.abs(b.along(car.x, car.z)) < 3) {
        assert.equal(car.bridge, b)
        assert.ok(car.ground - elevation(car.x, car.z) > 1.3)
      }
    }
    assert.ok(b.along(car.x, car.z) > b.half, b.name)
  }
  for (const [x, z, u, v] of [
    [915, 735, 983, 721],
    [982, 739.5, 925, 751.5],
  ]) {
    const car = Object.assign(new Player(), { x, z, facing: Math.atan2(u - x, v - z) })
    for (let i = 0; i < 600 && Math.hypot(car.x - u, car.z - v) > 1; i++) {
      assert.ok(car.step(1 / 60, 0, 1, world) > 0)
      assert.equal(car.bridge, undefined)
      assert.equal(car.ground, elevation(car.x, car.z))
    }
    assert.ok(Math.hypot(car.x - u, car.z - v) < 1)
  }
})
