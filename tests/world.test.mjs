import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { atLandmark, landmarks, Player, speeds, start, World, loadProgress } from '../src/world.ts'
import { square, kariya, arts, mall } from '../src/landmarks.ts'
import { Batch } from '../src/geometry.ts'

const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
const world = new World(city)
square(new Batch(), world)
kariya(new Batch(), world)
arts(new Batch(), world)
mall(new Batch(), world)

test('the reviewed snapshot covers City Centre and preserves the landmark footprints', () => {
  assert.equal(city.source, '© OpenStreetMap contributors, ODbL 1.0')
  assert.ok(city.roads.some((r) => r.name === 'Duke of York Boulevard'))
  assert.ok(city.roads.some((r) => r.name === 'Burnhamthorpe Road West'))
  for (const id of [20666451, 142306241, 373162246, 55970881, 55970894])
    assert.ok(city.buildings.some((b) => b.id === id))
  assert.ok(city.surfaces.some((s) => s.id === 47161363))
  assert.equal(world.street(start.x, start.z), 'Burnhamthorpe Road West')
  assert.equal(world.blocked(-34, 195), true)
  assert.equal(world.blocked(0, 130), true)
  assert.equal(world.blocked(start.x, start.z), false)
  assert.equal(world.blocked(922, 56), true)
  assert.ok(city.buildings.every((b) => b.p.flat().every(Number.isFinite)))
})

test('all six landmarks have a reachable approach from the spawn', () => {
  // Four-metre flood fill with clearance and one-metre collision samples along each step.
  const remaining = new Set(landmarks)
  const todo = [[start.x, start.z]],
    seen = new Set()
  for (const l of landmarks) assert.ok(!world.blocked(l.x, l.z), l.name)
  for (let i = 0; i < todo.length && remaining.size; i++) {
    const [x, z] = todo[i]
    for (const l of remaining) if (Math.hypot(x - l.x, z - l.z) < l.radius) remaining.delete(l)
    for (const [dx, dz] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ]) {
      const a = x + dx * 4,
        b = z + dz * 4,
        k = Math.round(a) * 10000 + Math.round(b)
      if (seen.has(k) || a < -200 || b < -400 || a > 1020 || b > 500) continue
      if ([1, 2, 3, 4].some((t) => world.blocked(x + t * dx, z + t * dz))) continue
      todo.push([a, b])
      seen.add(k)
    }
  }
  assert.deepEqual(
    [...remaining].map((l) => l.name),
    [],
  )
})

test('movement is in metres, independent of frame rate and diagonal input', () => {
  const floor = new World({ ...city, roads: [], buildings: [], surfaces: [] })
  for (const fps of [30, 60, 120])
    for (let mode = 0; mode < 3; mode++) {
      const p = new Player()
      p.mode = mode
      p.speed = speeds[mode]
      for (let i = 0; i < fps * 10; i++) p.step(1 / fps, 1, 1, floor)
      assert.ok(Math.abs(p.distance - 10 * speeds[mode]) < 0.001)
      p.reset()
      assert.deepEqual([p.x, p.z, p.speed, p.mode], [start.x, start.z, 0, mode])
    }
})

test('a rider stops before the fountain, can slide along it and cannot leave town', () => {
  const p = new Player()
  Object.assign(p, { x: 3, z: 74, yaw: 0, mode: 1, facing: 0 })
  for (let i = 0; i < 600; i++) p.step(1 / 60, 0, 1, world)
  assert.ok(p.z < 109 && p.z > 107)
  for (let i = 0; i < 60; i++) p.step(1 / 60, 1, 1, world)
  assert.ok(p.x > 5 && p.z < 109)
  p.z = city.bounds[3]
  p.facing = 0
  p.step(1 / 60, 0, 1, world)
  assert.ok(p.z <= city.bounds[3] && p.atEdge)
})

test('only unique current landmarks are loaded, even after malformed storage', () => {
  assert.deepEqual([...loadProgress('["square","square","missing","arts"]')], ['square', 'arts'])
  for (const value of [null, '{', '1', '[]', '{}']) assert.equal(loadProgress(value).size, 0)
})

test('default drive follows Burnhamthorpe to Absolute World at 30, 60 and 120 Hz', () => {
  let end
  for (const fps of [30, 60, 120]) {
    const p = new Player()
    assert.ok(p.driving && p.canPark(p.x, p.z, p.facing, world))
    for (let i = 0; i < 13 * fps; i++) {
      p.step(1 / fps, 0, 1, world)
      assert.ok(world.onRoad(p.x, p.z), 'stays on the carriageway')
    }
    assert.equal(p.speed, speeds[3])
    assert.ok(atLandmark([p.x, p.z], 5))
    assert.equal(world.street(p.x, p.z), 'Burnhamthorpe Road East')
    if (end) assert.ok(Math.abs(p.x - end) < 0.4)
    end = p.x
  }
})
test('steering needs wheel motion, braking stops, reverse backs up and camera follows', () => {
  const p = new Player()
  const floor = new World({ ...city, buildings: [], surfaces: [], roads: [] })
  const go = (r, f, frames, brake = false) => {
    for (let i = 0; i < frames; i++) p.step(1 / 60, r, f, floor, brake)
  }
  go(1, 0, 60)
  assert.equal(p.facing, start.facing)
  go(1, 1, 50)
  assert.ok(p.facing > start.facing + 0.2 && p.z < start.z)
  go(0, 1, 120)
  assert.ok(Math.abs(p.yaw - p.facing) < 0.01)
  go(0, 0, 90, true)
  assert.equal(p.speed, 0)
  const prev = p.x
  go(0, -1, 90)
  assert.ok(p.speed < 0 && p.x < prev)
  go(0, 1, 30)
  assert.ok(p.speed < 0 && p.braking)
  p.reset()
  assert.equal(p.steering, 0)
  assert.equal(p.speed, 0)
})
test('bonnet stops before an obstacle, reverse frees it, changing to a car requires clearance', () => {
  const w = new World({ ...city, roads: [], buildings: [], surfaces: [] })
  const p = new Player()
  w.block(start.x + 12, start.z, 1, 20)
  for (let i = 0; i < 200; i++) p.step(1 / 60, 0, 1, w)
  assert.ok(p.x > start.x + 8 && p.x < start.x + 9.2 && p.speed === 0)
  for (let i = 0; i < 60; i++) p.step(1 / 60, 0, -1, w)
  assert.ok(p.x < start.x + 8)
  assert.ok(p.switchTo(0, w))
  p.x = start.x + 11
  assert.ok(!p.switchTo(3, w))
  assert.equal(p.mode, 0)
  p.reset()
  assert.ok(p.switchTo(3, w))
})
