import assert from 'node:assert/strict'
import test from 'node:test'
import { Batch } from '../src/geometry.ts'
import { deckAt } from '../src/bridges.ts'
import { streetsvilleRail } from '../src/streetsville-bridges.ts'
import { elevation, installTerrain, expandTerrain, drape } from '../src/terrain.ts'
import { World, Player } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }
import base from '../public/districts/relief.json' with { type: 'json' }
import fine from '../public/terrain/streetsville.json' with { type: 'json' }
import village from '../public/districts/-5_3.json' with { type: 'json' }
import west from '../public/districts/-5_4.json' with { type: 'json' }
import main from '../public/districts/-4_3.json' with { type: 'json' }
import east from '../public/districts/-4_4.json' with { type: 'json' }
import mill from '../public/districts/-4_2.json' with { type: 'json' }

expandTerrain(base)
installTerrain('streetsville', fine)
const join = (field) => [village, west, main, east, mill].flatMap((tile) => tile[field])
const roads = join('roads')
const world = new World(
  {
    ...city,
    bounds: [-5410, 2000, -2390, 5060],
    roads,
    buildings: join('buildings'),
    surfaces: join('surfaces'),
  },
  new Set(),
  true,
)
const rail = new Batch()
streetsvilleRail(rail, world, -4, 2)
streetsvilleRail(rail, world, -5, 4)
drape(rail)
const spans = [
  [-3901.25, 3633.75, 150.36, 144.34],
  [-4635.75, 3650.5, 153.98, 150.85],
  [-4644.75, 3955.75, 156.64, 153.08],
  [-3584.25, 4903.05, 158.72, 151.37],
  [-4068.5, 3342, 145.72, 142.51],
  [-4662.5, 3204.5, 151.61, 149.62],
  [-4570.75, 4590.25, 158.63, 156.68],
  [-3852.75, 2145.75, 136.55, 131.97],
  [-3454.25, 2499.5, 144.48, 142.7],
]

test('The streets and trails cross at their own heights above the river and creeks', () => {
  const decks = spans.map(([x, z, deck, bed]) => {
    const b = deckAt(x, z)
    assert.ok(b)
    assert.ok(Math.abs(150 + b.surface(x, z) - deck) < 0.04, b.name)
    assert.ok(Math.abs(150 + elevation(x, z) - bed) < 0.24, b.name)
    const g = new Batch()
    b.buildDeck(g, world)
    drape(g, 0, (u, v) => b.surface(u, v))
    assert.ok(g.positions.every(Number.isFinite) && g.indices.length > 0)
    assert.ok(g.indices.every((i) => i >= 0 && i * 3 < g.positions.length))
    return b
  })
  for (const path of roads.filter((r) => r.layer === 1 && r.kind !== 'rail')) {
    const b = decks.find((b) => b.carries(path))
    assert.ok(b, `Missing span at ${path.p[0]}`)
    for (let i = 1; i < path.p.length; i++) {
      const [a, c] = path.p[i - 1],
        [x, z] = path.p[i],
        d = Math.hypot(x - a, z - c),
        n = Math.ceil(d * 2)
      let before = b.surface(a, c)
      for (let j = 1; j <= n; j++) {
        const u = a + ((x - a) * j) / n,
          v = c + ((z - c) * j) / n
        assert.ok(b.contains(u, v))
        assert.equal(world.blocked(u, v, 0, 0.26, b), false, b.name)
        const h = b.surface(u, v)
        assert.ok(Math.abs(h - before) < (0.08 * d) / n, b.name)
        before = h
      }
    }
  }
})

test('Drive both directions across Main, Thomas, Tannery and Britannia, including the approaches', () => {
  // The sidewalks and the Britannia Trail share the deck asymmetrically.
  const centres = [0, 1.5, -0.75, -1.7]
  for (const [i, offset] of centres.entries()) {
    const [cx, cz] = spans[i]
    const bridge = deckAt(cx, cz)
    const end = bridge.half + bridge.ramp + 1
    for (const direction of [-1, 1]) {
      const [x, z] = bridge.local(offset + 1.6 * direction, -(end + 2) * direction)
      const car = Object.assign(new Player(), {
        x,
        z,
        facing: Math.atan2(direction * bridge.s, direction * bridge.c),
      })
      let crossed = false
      for (let j = 0; j < 1600 && direction * bridge.along(car.x, car.z) < end; j++) {
        const before = car.ground
        const moved = car.step(1 / 60, 0, 1, world)
        assert.ok(moved > 0, bridge.name)
        assert.ok(Math.abs(car.ground - before) < 0.11 * moved, bridge.name)
        if (Math.abs(bridge.along(car.x, car.z)) < 2) {
          crossed = true
          assert.equal(car.bridge, bridge)
          assert.ok(car.ground - elevation(car.x, car.z) > 1.4, bridge.name)
        }
      }
      assert.ok(crossed && direction * bridge.along(car.x, car.z) >= end, bridge.name)
      assert.equal(car.bridge, undefined)
    }
  }
})

test('Culham Trail and both sides of Britannia Road pass beneath the elevated structures', () => {
  assert.ok(rail.positions.every(Number.isFinite) && rail.indices.length > 0)
  const x = -3621,
    z = 4904
  assert.ok(deckAt(x, z).surface(x, z) - elevation(x, z) > 5)
  assert.equal(world.blocked(x, z, 0, 0.26), false)
  for (const v of [4869, 4882, 4892]) {
    assert.ok(Math.abs(150 + elevation(-4310, v) - 160.1) < 0.3)
    assert.equal(world.blocked(-4310, v, 0, 0.5), false)
    assert.equal(world.blocked(-4310, v, 6, 0.5), true)
  }
  assert.ok(Math.abs(elevation(-3987.5, 2562) - 0.22) < 0.1)
  assert.ok(Math.abs(elevation(-3909.25, 2522.75) - 0.29) < 0.1)
  assert.ok(elevation(-3948, 2542) < -13)
})
