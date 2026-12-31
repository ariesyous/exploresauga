import assert from 'node:assert/strict'
import test from 'node:test'
import { Batch } from '../src/geometry.ts'
import { advanceDeck, deckAt } from '../src/bridges.ts'
import { portRail, portTracks } from '../src/port-rail.ts'
import { drape, elevation, expandTerrain, installTerrain } from '../src/terrain.ts'
import { Player, World } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }
import harbour from '../public/districts/-1_-7.json' with { type: 'json' }
import river from '../public/districts/-1_-6.json' with { type: 'json' }
import station from '../public/districts/0_-6.json' with { type: 'json' }
import base from '../public/districts/relief.json' with { type: 'json' }
import terrain from '../public/terrain/port.json' with { type: 'json' }

expandTerrain(base)
installTerrain('port', terrain)
const world = new World(
  {
    ...city,
    bounds: [-1250, -7072, 832, -4992],
    buildings: [...harbour.buildings, ...river.buildings, ...station.buildings],
    roads: [...harbour.roads, ...river.roads, ...station.roads],
    surfaces: [...harbour.surfaces, ...river.surfaces, ...station.surfaces],
  },
  new Set(),
  true,
)
const road = deckAt(-151, -6117.25)
const cycle = deckAt(-154, -6135.4)
const marina = deckAt(-105, -6197)
const spans = [road, cycle, marina, deckAt(-247.25, -6526.5), deckAt(506, -5527.25), deckAt(504.75, -5565.25)]
const batches = spans.map((span) => {
  const g = new Batch()
  span.buildDeck(g, world)
  return drape(g, 0, (x, z) => span.surface(x, z))
})
const rail = new Batch()
portRail(rail, world, -1)
portRail(rail, world, 0)
batches.push(drape(rail))

test('Port Credit bridges and railway spans generate finite, indexed geometry', () => {
  for (const g of batches) {
    assert.ok(g.indices.length > 0)
    assert.ok(g.positions.every(Number.isFinite))
    assert.ok(g.indices.every((i) => i >= 0 && 3 * i < g.positions.length))
  }
  assert.equal(road.name, 'Lakeshore Road')
  assert.equal(cycle.name, 'Waterfront Trail')
  assert.equal(marina.name, 'Credit Village Marina')
  for (const [x, z] of [
    [-151, -6117],
    [-360, -5734],
    [-105, -6197],
    [211, -6766],
  ]) {
    assert.ok(Math.abs(elevation(x, z) + 75.9) < 0.002)
  }
  assert.ok(Math.abs(road.surface(-151, -6117.25) + 150 - 78.79) < 0.03)
  assert.ok(Math.abs(cycle.surface(-154, -6135.4) + 150 - 78.6) < 0.03)
  assert.ok(Math.abs(marina.surface(-105, -6197) + 150 - 76.05) < 0.03)
  // The upper plaza continues over the exposed mural at the west abutment.
  assert.equal(deckAt(-182, -6134), road)
  assert.ok(elevation(-180, -6134) + 150 < 75)
  assert.ok(road.surface(-182, -6134) + 150 > 78.33)
})

test('Drive both directions across Lakeshore and back onto the graded approaches', () => {
  for (const direction of [-1, 1]) {
    const end = road.half + road.ramp + 2
    const [x, z] = road.local(3.15 * direction, -end * direction)
    const car = Object.assign(new Player(), {
      x,
      z,
      facing: Math.atan2(road.s * direction, road.c * direction),
    })
    let crossed = false
    for (let i = 0; i < 1300 && direction * road.along(car.x, car.z) < end; i++) {
      const before = car.ground
      const travel = car.step(1 / 60, 0, 1, world)
      assert.ok(travel > 0, `Blocked at ${car.x},${car.z}`)
      assert.ok(Math.abs(car.ground - before) < travel * 0.11, `Approach step at ${car.x},${car.z}`)
      if (Math.abs(road.along(car.x, car.z)) < 2) {
        assert.equal(car.bridge, road)
        assert.ok(car.ground - elevation(car.x, car.z) > 4.5)
        crossed = true
      }
    }
    assert.ok(crossed && direction * road.along(car.x, car.z) >= end)
    assert.equal(car.bridge, undefined)
  }
})

test('Both sidewalks, the bent trail and creek crossings connect to opposite banks', () => {
  const crossings = [...harbour.roads, ...station.roads].filter((r) => r.layer === 1 && r.kind !== 'rail')
  for (const path of crossings) {
    const b = spans.find((s) => s.carries(path))
    if (!b) continue
    const points = path.p
    let h
    for (let i = 1; i < points.length; i++) {
      const [a, z] = points[i - 1],
        [x, d] = points[i]
      const length = Math.hypot(a - x, z - d),
        steps = Math.ceil(length * 4)
      for (let j = 0; j <= steps; j++) {
        const u = a + ((x - a) * j) / steps,
          v = z + ((d - z) * j) / steps
        const current = b.surface(u, v)
        assert.ok(b.contains(u, v), b.name)
        if (j) assert.ok(Math.abs(current - h) < (0.11 * length) / steps, b.name)
        h = current
      }
    }
  }
  assert.equal(crossings.filter((r) => road.carries(r)).length, 3)
  const bend = harbour.roads.find((r) => r.kind === 'cycleway' && r.layer === 1 && r.p.length > 3)
  assert.ok(cycle.carries(bend))
  for (const direction of [-1, 1]) {
    let deck
    for (let v = -60; v <= 60; v += 0.25) {
      const [x, z] = cycle.local(0, v * direction)
      deck = advanceDeck(deck, x, z, 0.26)
      assert.notEqual(deck, false)
      if (Math.abs(v) < 44) assert.equal(deck, cycle)
    }
    assert.equal(deck, undefined)
  }
})

test('The tracks cross above the river, Mississauga Road, its cycle tunnel and Hurontario', () => {
  for (const [x, z, r] of [
    [-553.25, -5741, 1],
    [-570.75, -5741, 0.26],
    [517, -5693, 1],
  ]) {
    assert.equal(world.blocked(x, z, 0, r), false)
    assert.equal(world.blocked(x, z, 85 - 150 - elevation(x, z) - 0.55, 0.26), true)
  }
  const approach = river.roads.find((r) => r.kind === 'rail' && r.p.at(-1)[0] === -560.5 && !r.layer)
  const end = portTracks(approach).p.at(-1)
  assert.equal(end[0], -580)
  assert.equal(approach.p.at(-1)[0], -560.5)
  assert.ok(Math.abs(elevation(...end) + 150 - 84.96) < 0.14)
})
