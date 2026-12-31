import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { deckAt, advanceDeck } from '../src/bridges.ts'
import { Batch } from '../src/geometry.ts'
import { meadowvaleCrossings, meadowvaleWater } from '../src/meadowvale-bridges.ts'
import survey from '../src/meadowvale-survey.json' with { type: 'json' }
import { decodeTerrain } from '../src/regional-terrain.ts'
import { elevation, installTerrain, expandTerrain, drape } from '../src/terrain.ts'
import { World, Player } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }
import fallback from '../public/districts/relief.json' with { type: 'json' }
import fine from '../public/terrain/meadowvale.json' with { type: 'json' }

const read = (key) => readFileSync(new URL('../public/districts/' + key, import.meta.url))
const detailed = decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer)
const tiles = [
  '-8_5',
  '-8_6',
  '-8_7',
  '-7_5',
  '-7_6',
  '-7_7',
  '-6_5',
  '-6_6',
  '-6_7',
  '-6_8',
  '-5_6',
  '-5_7',
  '-5_8',
].map((key) => JSON.parse(read(key + '.json')))
const join = (field) => tiles.flatMap((p) => p[field])
const roads = join('roads')
const surfaces = join('surfaces')
const world = new World(
  { ...city, bounds: [-8200, 4800, -4140, 8500], roads, buildings: join('buildings'), surfaces },
  new Set(),
  true,
)
expandTerrain(detailed)
installTerrain('meadowvale', fine)

const spans = Object.values(survey)
  .flat()
  .map(([name, a, b]) => {
    const deck = deckAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    assert.equal(deck?.name, name)
    return deck
  })

test('Meadowvale trail underpasses stay open beneath the arterial roads', () => {
  for (const b of spans) {
    const g = new Batch()
    b.buildDeck(g, world)
    drape(g, 0, (x, z) => b.surface(x, z))
    assert.ok(g.indices.length > 0 && g.positions.every(Number.isFinite), b.name)
    if (b.kind !== 'tunnel') continue
    assert.ok(Math.abs(elevation(b.x, b.z) - b.lower) < 0.06, b.name)
    assert.ok(b.surface(b.x, b.z) - b.lower > 3.35, b.name)
    for (let u = -b.width / 2; u <= b.width / 2; u += 0.5) {
      const [x, z] = b.local(u, 0)
      assert.equal(advanceDeck(undefined, x, z, 0.26), undefined, b.name)
      assert.equal(world.blocked(x, z, 0, 0.26), false, b.name)
    }
  }
})

test('Raised Meadowvale trails, sidewalks and carriageways cover their mapped alignments', () => {
  for (const r of roads) {
    if (
      r.layer !== 1 ||
      r.kind === 'rail' ||
      !r.p.some(([x, z]) => x > -7904 && x < -4576 && z > 4992 && z < 8320)
    )
      continue
    const deck = spans.find((b) => b.carries(r))
    assert.ok(deck, 'Missing span at ' + r.p[0])
    for (let i = 1; i < r.p.length; i++) {
      const [a, c] = r.p[i - 1],
        [x, z] = r.p[i],
        d = Math.hypot(x - a, z - c),
        n = Math.ceil(d * 2)
      let before = deck.surface(a, c)
      for (let j = 1; j <= n; j++) {
        const u = a + ((x - a) * j) / n,
          v = c + ((z - c) * j) / n
        assert.ok(deck.contains(u, v), deck.name)
        assert.equal(world.blocked(u, v, 0, 0.26, deck), false, deck.name)
        const h = deck.surface(u, v)
        assert.ok(Math.abs(h - before) < (0.065 * d) / n, deck.name)
        before = h
      }
    }
  }
})

for (const grid of [fallback, detailed]) {
  test(
    'Drive every Meadowvale crossing with the ' + grid.step + ' m regional grid in both directions',
    () => {
      expandTerrain(grid)
      for (const b of spans) {
        if (b.kind === 'trail') continue
        const end = b.half + b.ramp + 1
        for (const direction of [-1, 1]) {
          const [x, z] = b.local(1.64 * direction, -(end + 2) * direction)
          const car = Object.assign(new Player(), {
            x,
            z,
            facing: Math.atan2(direction * b.s, direction * b.c),
          })
          let crossed = false
          for (let j = 0; j < 1800 && direction * b.along(car.x, car.z) < end; j++) {
            const before = car.ground
            const moved = car.step(1 / 60, 0, 1, world)
            assert.ok(moved > 0, b.name)
            assert.ok(Math.abs(car.ground - before) < 0.14 * moved, b.name)
            if (Math.abs(b.along(car.x, car.z)) < 2) {
              crossed = true
              assert.equal(car.bridge, b)
              assert.ok(car.ground - elevation(car.x, car.z) > 2, b.name)
            }
          }
          assert.ok(crossed && direction * b.along(car.x, car.z) >= end, b.name)
          assert.equal(car.bridge, undefined, b.name)
        }
      }
    },
  )
}

test('Both lakes have independent horizontal surfaces and both sides of Derry pass below the Galt tracks', () => {
  const rail = new Batch()
  meadowvaleCrossings(rail, world, -6, 7)
  drape(rail)
  assert.ok(rail.indices.length > 0 && rail.positions.every(Number.isFinite))
  for (const z of [7920, 7935]) {
    const x = -5226
    assert.ok(Math.abs(elevation(x, z) - 33.53) < 0.06)
    assert.equal(world.blocked(x, z, 0, 0.26), false)
    assert.equal(world.blocked(x, z, 6, 0.26), true)
  }
  for (const [id, height] of [
    [32844332, 190.91],
    [52875867, 181.32],
  ]) {
    const mesh = new Batch()
    for (const s of surfaces.filter((s) => s.id === id)) assert.equal(meadowvaleWater(mesh, s), true)
    drape(mesh)
    assert.ok(mesh.indices.length > 0)
    for (let i = 1; i < mesh.positions.length; i += 3)
      assert.ok(Math.abs(mesh.positions[i] + 150 - height) < 0.01)
  }
})

test('walk out onto the Lake Aquitaine lookout and leave by either landing', () => {
  const path = [
    [-6131.2, 6688.9],
    [-6126, 6688.59],
    [-6112.37, 6687.67],
    [-6114.87, 6652.91],
    [-6114.882, 6645.57],
    [-6107.9, 6645.39],
    [-6115.9, 6644.88],
    [-6128.7, 6648.36],
    [-6130, 6648.58],
  ]
  const pier = deckAt(-6108, 6645.39)
  assert.equal(pier.name, 'Lake Aquitaine Trail')
  assert.ok(Math.abs(pier.surface(-6108, 6645.39) + 150 - 193.55) < 0.03)
  assert.equal(deckAt(-6099, 6646), undefined)
  for (const route of [path, path.toReversed()]) {
    let deck
    let previous = elevation(...route[0])
    for (let i = 1; i < route.length; i++) {
      const [a, b] = route[i - 1],
        [u, v] = route[i]
      const n = Math.ceil(Math.hypot(a - u, b - v) / 0.09)
      for (let j = 1; j <= n; j++) {
        const x = a + ((u - a) * j) / n,
          z = b + ((v - b) * j) / n
        deck = advanceDeck(deck, x, z, 0.26)
        assert.notEqual(deck, false, `railing at ${x}, ${z}`)
        if (x > -6126) assert.equal(deck, pier)
        assert.ok(!world.blocked(x, z, 0, 0.26, deck))
        const y = deck?.surface(x, z) ?? elevation(x, z)
        assert.ok(Math.abs(y - previous) < 0.13, `abrupt step at ${x}, ${z}`)
        previous = y
      }
    }
    assert.equal(deck, undefined)
  }
})
