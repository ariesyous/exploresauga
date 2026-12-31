import test from 'node:test'
import assert from 'node:assert/strict'
import { Batch, types } from '../src/geometry.ts'
import { drape } from '../src/terrain.ts'
import { World, Player } from '../src/world.ts'
import { speck, speckBuildings } from '../src/speck.ts'
import city from '../public/city.json' with { type: 'json' }

const world = new World(city, speckBuildings)
const solid = new Batch(),
  glass = new Batch()
speck(world, () => solid, glass)

test('MEC covered driveways stay open in both directions while their roofs block flight', () => {
  for (const [x, z, u, v] of [
    [1006.2, 398.9, 1022.1, 412.2],
    [993.44, 294.02, 1009.53, 308.36],
  ]) {
    const length = Math.hypot(u - x, v - z)
    assert.equal(world.blocked((x + u) / 2, (z + v) / 2, 5.69, 0.08), true)
    for (const forward of [true, false]) {
      const yaw = Math.atan2(u - x, v - z) + (forward ? 0 : Math.PI)
      const start = forward ? [x, z] : [u, v]
      const p = Object.assign(new Player(), { x: start[0], z: start[1], yaw, facing: yaw, mode: 3 })
      const travel = () => Math.hypot(p.x - start[0], p.z - start[1])
      for (let i = 0; i < 600 && travel() < length; i++) assert.ok(p.step(1 / 60, 0, 1, world) > 0)
      assert.ok(travel() >= length)
    }
  }
})

test('Speck arrival, station approaches and pedestrian paths remain accessible', () => {
  for (let i = 0; i <= 20; i++)
    assert.equal(
      world.blocked(906.9 + (Math.sin(2.86797) * i) / 2, 601.35 + (Math.cos(2.86797) * i) / 2, 0, 1),
      false,
    )
  assert.ok(world.blocked(913.86, 304.11, 0, 0.18))
  const baseline = new World(city)
  for (const { p, kind, width } of city.roads) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i]
      if (Math.max(x, u) < 700 || Math.max(z, v) < 210 || Math.min(x, u) > 1200 || Math.min(z, v) > 750)
        continue
      const n = Math.ceil(2 * Math.hypot(u - x, v - z))
      for (let j = 0; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n,
          r = width <= 3 ? 0.31 : 0.97
        assert.ok(!world.blocked(a, b, 0, r) || baseline.blocked(a, b, 0, r), kind + ' at ' + a + ', ' + b)
      }
    }
  }
})

test('the six offices retain their glazing and reach the expected roof and flag heights', () => {
  for (const g of [solid, glass]) {
    drape(g)
    assert.ok(g.positions.every(Number.isFinite))
    assert.ok(g.indices.every((i) => Number.isInteger(i) && i >= 0 && i < g.positions.length / 3))
  }
  const p = solid.positions
  const offices = [
    [991.1, 429.05, 79.9],
    [1015.3, 271.7, 73.6],
    [1117.9, 400.85, 74.3],
    [1133.4, 270.45, 73.7],
    [850.55, 398.2, 76.72],
    [781.5, 290.7, 29.62],
  ]
  for (const [x, z, target] of offices) {
    let top = -Infinity
    for (let j = 0; j < p.length; j += 3)
      if (Math.abs(p[j] - x) < 26 && Math.abs(p[j + 2] - z) < 26) top = Math.max(top, p[j + 1])
    assert.ok(Math.abs(top - target) < 0.78, 'roof peak ' + top + ' at ' + x + ', ' + z)
    assert.ok(world.blocked(x, z, 0, 0.18))
  }
  assert.ok(glass.colors.some((k, i) => i % 4 === 3 && k === types.atrium))
})
