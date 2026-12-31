import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Batch, types } from '../src/geometry.ts'
import { drape, elevation, surfaceHeight, wallX } from '../src/terrain.ts'
import { embankment } from '../src/embankment.ts'
import { absoluteShops } from '../src/absolute-shops.ts'
import { frontageViews } from '../src/photos.ts'
import { World, Player } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }

test('sidewalk, masonry step and upper parking aisle have distinct walkable grades', () => {
  const world = new World(city)
  const g = new Batch()
  embankment(g, world)
  drape(g)
  assert.ok(g.positions.every(Number.isFinite))
  const walker = new Player()
  for (const z of [33, 65, 94, 107]) {
    const x = wallX(z)
    const h = (dx) => Object.assign(walker, { x: x + dx, z }).ground
    assert.ok(h(-0.7) - h(0.7) > 0.52, 'grade at ' + z)
    assert.ok(world.blocked(x - 0.24, z))
    assert.ok(!world.blocked(x + 1.3, z))
    assert.equal(h(1.4), elevation(x + 1.4, z))
    assert.equal(h(-8), elevation(x - 8, z))
  }
  const atAisle = surfaceHeight(851, 103)
  const atWalk = surfaceHeight(868.7, 103)
  assert.ok(Math.abs(atAisle + 150 - 146.1) < 0.24)
  assert.ok(atAisle - atWalk > 2.4 && atAisle - atWalk < 3.1)
  assert.ok(!world.blocked(851, 103))
})

test('4033 keeps a level roof above sloping retail entrances, with transparent glazing and readable signs', () => {
  const world = new World(city)
  const g = new Batch(),
    panes = new Batch()
  absoluteShops(g, world, panes)
  drape(g)
  drape(panes)
  assert.ok(panes.indices.length > 60)
  const signs = new Set(),
    roof = []
  for (let i = 0; i < g.colors.length; i += 4) {
    if (g.colors[i + 3] === types.sign) signs.add(g.colors[i] * 255)
    if (g.colors[i + 3] === types.roofing) roof.push(g.positions[(i * 3) / 4 + 1] + 150)
  }
  assert.ok(roof.length > 0)
  assert.ok(roof.every((y) => Math.abs(y - 157.12) < 0.13))
  for (const id of [77, 78, 79, 80, 82, 207, 208, 209, 210, 211, 212]) assert.ok(signs.has(id))
  assert.ok(world.blocked(923, 66, 13))
  assert.ok(!world.blocked(923, 66, 17))
  for (const p of frontageViews) assert.ok(!world.blocked(p.x, p.z))
})
