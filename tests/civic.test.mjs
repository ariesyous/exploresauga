import test from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { square, arts, civicBuildings } from '../src/civic.ts'
import { Batch, types } from '../src/geometry.ts'
import { drape } from '../src/terrain.ts'
import { Player, World } from '../src/world.ts'

const world = new World(city, civicBuildings)
const precinct = new Batch()
const gallery = new Batch()
const windows = new Batch()
square(precinct, world, windows)
arts(gallery, world, windows)
for (const g of [precinct, gallery, windows]) drape(g)

function clear(x1, z1, x2, z2, radius = 0.61) {
  const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) * 3)
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n,
      z = z1 + ((z2 - z1) * i) / n
    assert.ok(!world.blocked(x, z, 0, radius), 'blocked at ' + x + ', ' + z)
  }
}

test('the civic arcades allow travel under the pitched roofs and across the square', () => {
  clear(-57, 119, -56.5, 173)
  clear(30.04, 119.8, 30.04, 174.55)
  clear(-97, 143.98, -24, 144.3)
  clear(-23, 163, 29, 163)
  clear(-31, 178.5, 22.9, 178.5)
  clear(30.1, 145, 43.6, 145, 0.44)
  assert.ok(world.blocked(30.04, 145, 6))
  assert.ok(world.blocked(-15.5, 178.5, 12))
  assert.ok(world.blocked(-15.5, 182))
  assert.ok(world.blocked(-34, 195))
  assert.ok(world.blocked(-16, 205, 26))
  assert.ok(!world.blocked(-16, 205, 36))
})

test('the civic building and theatre service lanes and both ends of the drop-off loop are clear', () => {
  clear(-113, 198, -70, 193)
  clear(73, 128, 35, 124)
  clear(72, 170, 35, 165.4)
  clear(-86, 250, -35, 271.8, 1)
  clear(-35, 271.8, -17, 272.6, 1)
  clear(-17, 272.6, 16.5, 248, 1)
  clear(65, 336, 30, 339, 1)
  clear(-73.6, 350.8, -64.8, 355, 1)
  clear(-64.8, 355, -58.7, 366.5, 1)
  clear(-58.7, 366.5, -60.3, 374, 1)
  clear(-105.8, 364.7, -74.2, 363.3, 1)
})

test('lawn, fountain and wet deck retain the original approaches', () => {
  const p = new Player()
  Object.assign(p, { x: 3, z: 74, yaw: 0, mode: 1, facing: 0 })
  for (let i = 0; i < 600; i++) p.step(1 / 60, 0, 1, world)
  assert.ok(p.z > 107 && p.z < 109)
  for (let i = 0; i < 60; i++) p.step(1 / 60, 1, 1, world)
  assert.ok(p.x > 5 && p.z < 109)
  for (const [x, z] of [
    [3, 101],
    [-31, 164],
    [-40, 271],
    [1, 71],
    [3, 100],
    [10.96, 73.44],
    [22, 315],
    [6.3, 77.6],
    [-158.54, 296.54],
    [13.77, 343.55],
    [17.6, 338.8],
    [-16, 232],
    [-13, 21],
    [-24, 279],
    [-80, 143.88],
    [-33.75, 14.48],
  ])
    assert.ok(!world.blocked(x, z), [x, z].join(', '))
})

test('civic roofs follow the measured skyline after terrain placement', () => {
  for (const g of [precinct, gallery, windows]) {
    assert.equal(g.indices.length % 3, 0)
    assert.equal(g.colors.length / 4, g.positions.length / 3)
    assert.ok(g.indices.every((i) => i >= 0 && i < g.positions.length / 3))
    assert.ok(g.positions.every(Number.isFinite))
    assert.ok(g.uv.every(Number.isFinite))
    for (let i = 1; i < g.foundations.length; i++)
      assert.ok(g.foundations[i - 1].end <= g.foundations[i].first)
  }
  assert.ok(windows.colors.some((c, i) => i % 4 === 3 && c === types.atrium))
  const highest = (g, x, z, r) => {
    let top = -Infinity
    for (let j = 0; j < g.positions.length; j += 3)
      if (Math.hypot(g.positions[j] - x, g.positions[j + 2] - z) < r) top = Math.max(top, g.positions[j + 1])
    return top + 150
  }
  const near = (g, x, z, r, y) =>
    assert.ok(Math.abs(highest(g, x, z, r) - y) < 1.9, 'roof at ' + x + ', ' + z)
  near(precinct, -34.7, 196.6, 5, 250)
  near(precinct, -58.6, 215.8, 7, 228)
  near(precinct, -15.5, 175.7, 2, 189)
  near(precinct, -81.7, 20.41, 4, 184)
  near(gallery, -64.5, 309.47, 23, 191.6)
  near(gallery, -41.1, 309, 16, 181.5)
})
