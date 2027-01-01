import { speck } from '../src/speck.ts'
import { embankment } from '../src/embankment.ts'
import { frontageViews, mallArrivals, civicArrivals, speckArrivals } from '../src/photos.ts'
import { precinct } from '../src/precinct.ts'
import { campus } from '../src/campus.ts'
import { cityWorld } from '../src/city.ts'
import { terminal } from '../src/terminal.ts'
import { skyline, bespoke } from '../src/skyline.ts'
import { photos, nearestPhoto, streetView } from '../src/photos.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { atLandmark, landmarks, Player, speeds, start, World, loadProgress } from '../src/world.ts'
import { square, kariya, arts, mall } from '../src/landmarks.ts'
import { Controls, stickAxes } from '../src/input.ts'
import { rail, absolute, workZone } from '../src/hurontario.ts'
import { parking } from '../src/parking.ts'
import { Batch } from '../src/geometry.ts'

const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
const world = cityWorld(city)
terminal(new Batch(), world)
campus(new Batch(), world)
square(new Batch(), world)
kariya(new Batch(), world)
arts(new Batch(), world)
mall(new Batch(), world)
rail(new Batch(), world)
workZone(new Batch(), world)
absolute(new Batch(), world, new Batch())
embankment(new Batch(), world)
speck(world, () => new Batch(), new Batch())
parking(world, () => new Batch())
precinct(world, () => new Batch())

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

test('all landmarks have a reachable approach from the spawn', () => {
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
      if (seen.has(k) || a < -270 || b < -400 || a > 1020 || b > 946) continue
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

test('a glancing touch slides the car along a wall, turns it parallel and keeps most of its speed', () => {
  for (const dt of [1 / 60, 1 / 120]) {
    const w = new World({ ...city, roads: [], buildings: [], surfaces: [] })
    // A long wall just north of the lane, met at 14 degrees.
    w.block(start.x + 60, start.z + 6, 200, 1)
    const p = new Player()
    p.facing = p.yaw = Math.PI / 2 - 0.25
    let slowest = Infinity,
      touched = false
    for (let i = 0; i < 5 / dt; i++) {
      p.step(dt, 0, 1, w)
      assert.ok(p.canPark(p.x, p.z, p.facing, w))
      if (p.z > start.z + 4.1) touched = true
      if (touched) slowest = Math.min(slowest, p.speed)
    }
    assert.ok(touched && p.x > start.x + 35, `slid to ${p.x - start.x}`)
    assert.ok(slowest > 3, `slowest ${slowest}`)
    assert.ok(Math.abs(p.facing - Math.PI / 2) < 0.13, `heading ${p.facing}`)
  }
})

test('Square One wings, doors, Hurontario transit alignments and the Absolute parking lot are present', () => {
  assert.equal(city.mallParts.length, 26)
  assert.deepEqual([...new Set(city.entrances.map((d) => d.number))].sort(), [1, 3, 7, 8, 9])
  assert.ok(city.mallParts.some((b) => b.id === 697471293))
  assert.ok(city.mallParts.some((b) => b.id === 697572513))
  assert.ok(city.platforms.some((s) => s.id === 1598347632))
  assert.equal(
    city.tracks.filter((s) => s.p.some(([x, z]) => x > 895 && x < 906 && z > 132 && z < 134)).length,
    2,
  )
  assert.ok(city.surfaces.some((b) => b.kind === 'parking' && b.id === 46896070))
  assert.ok(!city.buildings.some((b) => b.id === 46896070))
  for (const { view, name } of landmarks) {
    assert.ok(!world.blocked(view.x, view.z, view.altitude, 1), name)
    assert.ok(new Player().canPark(view.x, view.z, view.yaw, world), name)
  }
})

test('touch sticks ignore resting jitter and preserve the direction of a long drag', () => {
  assert.deepEqual(stickAxes(1, -2, 32), { x: 0, y: 0 })
  assert.deepEqual(stickAxes(0, -32, 32), { x: 0, y: -1 })
  assert.deepEqual(stickAxes(60, 80, 32), { x: 0.6, y: 0.8 })
  assert.ok(Math.abs(stickAxes(56, 0, 100).x - 0.5) < 1e-6)
})

test('moving the mouse up and right looks up and right, and each axis inverts independently', () => {
  for (const invertX of [true, false])
    for (const invertY of [true, false]) {
      const p = new Player()
      const options = { invertX, invertY, sensitivity: 1 }
      Controls.prototype.look.call(options, p, 20, -20, false)
      assert.equal(p.pitch < start.pitch, !invertY)
      assert.equal(p.yaw > start.yaw, !invertX)
      assert.ok(Math.abs(Math.abs(p.pitch - start.pitch) - 0.07) < 1e-6)
    }
})

test('flight holds altitude on horizontal input, caps 3D speed at 250 km/h, stops smoothly and resets', () => {
  const floor = new World({ ...city, roads: [], surfaces: [], buildings: [] })
  for (const fps of [30, 60, 120]) {
    const p = new Player()
    assert.ok(p.switchTo(4, floor))
    p.pitch = -0.8
    for (let i = 0; i < 2 * fps; i++) p.step(1 / fps, 1, 1, floor)
    assert.equal(p.altitude, 96)
    assert.equal(Math.round(p.speed * 3.6), 250)
    for (let i = 0; i < 3 * fps; i++) {
      p.step(1 / fps, 1, 1, floor, false, 1)
      assert.ok(p.speed * 3.6 <= 250.00001)
    }
    assert.ok(p.altitude > 200)
    p.flightLimit = 135
    p.step(1 / fps, 1, 1, floor, false, 1)
    assert.equal(Math.round(p.speed * 3.6), 135)
    for (let i = 0; i < fps; i++) p.step(1 / fps, 0, 0, floor)
    assert.ok(p.speed < 0.001)
    p.reset()
    assert.equal(p.mode, 4)
    assert.equal(p.altitude, 96)
    p.flightLimit = 45
    p.followPitch = true
    p.pitch = 0.8
    for (let i = 0; i < 2 * fps; i++) p.step(1 / fps, 0, 1, floor)
    assert.ok(p.altitude < 82)
    assert.equal(Math.round(p.speed * 3.6), 45)
  }
})

test('flight can pass over, but cannot descend through or land inside a building', () => {
  const p = new Player()
  const floor = new World({ ...city, roads: [], surfaces: [], buildings: [] })
  floor.block(start.x + 42, start.z, 40, 50, 36)
  assert.ok(p.switchTo(4, floor))
  p.yaw = Math.PI / 2
  const run = (f, up, n) => {
    for (let i = 0; i < n; i++) p.step(1 / 60, 0, f, floor, false, up)
  }
  // Reach the same rooftop regardless of the selected cruising speed.
  for (let i = 0; i < 180 && p.x < start.x + 42; i++) run(1, 0, 1)
  assert.ok(p.x >= start.x + 42 && p.x < start.x + 44)
  run(0, -1, 180)
  assert.ok(p.altitude >= 37 && p.altitude < 38)
  assert.ok(!p.switchTo(3, floor) && !p.switchTo(0, floor))
  run(0, 1, 600)
  assert.equal(p.altitude, 320)
  run(1, 0, 90)
  run(0, -1, 600)
  assert.equal(p.altitude, 1.7)
  assert.ok(p.switchTo(3, floor))
  assert.equal(p.altitude, 0)
})

test('photo viewpoints have clear ground and local files with photographer and licence credits', () => {
  const credits = readFileSync('public/credits.txt', 'utf8')
  for (const l of landmarks)
    assert.ok(
      photos.some((p) => p.landmark === l.id) || (l.arrival && !world.blocked(l.arrival.x, l.arrival.z)),
      l.name,
    )
  for (const v of [...frontageViews, ...mallArrivals, ...civicArrivals, ...speckArrivals])
    assert.ok(!world.blocked(v.x, v.z), v.id)
  assert.equal(photos[nearestPhoto(start)].id, 'absolute')
  assert.equal(new Set(photos.map((p) => p.id)).size, photos.length)
  for (const [i, p] of photos.entries()) {
    const landing = p.landing ?? p
    assert.ok(!world.blocked(landing.x, landing.z), p.title)
    if (p.flyHeight) assert.ok(p.landing, p.title)
    assert.equal(nearestPhoto(p), i)
    const name = 'photos/' + p.id + '.jpg'
    assert.equal(readFileSync('public/' + name).readUInt16BE(0), 0xffd8)
    const credit = credits.split(name + '\n')[1].split('\n\n')[0]
    assert.ok(
      credit.includes(p.author + ' · ' + p.licence) && credit.includes('commons.wikimedia.org/'),
      name,
    )
  }
})

test('Street View links undo the grid rotation, retain the camera pitch and use the selected spot', () => {
  const spot = photos.find((q) => q.id === 'hurontario')
  const { searchParams: params } = new URL(streetView(city, spot))
  assert.equal(params.get('map_action'), 'pano')
  const [lat, lon] = params.get('viewpoint').split(',').map(Number)
  const north = (lat - city.origin[1]) * 111100,
    east = (lon - city.origin[0]) * 80767
  const c = Math.cos(city.rotation),
    s = Math.sin(city.rotation)
  assert.ok(Math.abs(spot.x - east * c - north * s) < 0.1 && Math.abs(spot.z + east * s - north * c) < 0.1)
  assert.ok(Math.abs(Number(params.get('heading')) - 312) < 0.2)
  assert.equal(Number(params.get('pitch')), 3.9)
})

test('new construction has solid towers, an open access road and a walkable pavilion', () => {
  for (const b of world.city.buildings.filter((b) => b.kind === 'exchange')) {
    const g = new Batch()
    assert.ok(bespoke(g, b))
    assert.ok(g.positions.length && g.positions.every(Number.isFinite))
  }
  assert.equal(world.blocked(328, 15, 199), true)
  assert.equal(world.blocked(328, 15, 203), false)
  assert.equal(world.blocked(301, 55), false)
  assert.equal(world.blocked(475, -220), false)
  assert.equal(world.blocked(475, -230), true)
})

test('the terminal island, covered fare hall and separate GO platform have pedestrian access', () => {
  for (const [x, z] of [
    [281.07, 672.77],
    [307.58, 670.46],
    [281.81, 616.87],
    [291.62, 815.87],
  ]) {
    assert.ok(world.blocked(x, z), 'expected a parked bus')
    assert.ok(!world.blocked(x, z, 5))
  }
  for (const [a, b, u, v] of [
    [295, 710, 295.52, 606],
    [299, 591, 299.2, 576.3],
    [299.2, 576.3, 327.7, 548.7],
    [310.4, 764.4, 308.5, 837],
  ]) {
    const steps = Math.ceil(Math.hypot(a - u, b - v) * 4)
    for (let i = 0; i <= steps; i++) {
      const x = a + ((u - a) * i) / steps,
        z = b + ((v - b) * i) / steps
      assert.ok(!world.blocked(x, z), 'blocked footpath at ' + [x, z])
    }
  }
})

test('skybridges and the terminal canopy admit walkers and stop flight at roof height', () => {
  for (const [x, z, y] of [
    [549.6, 268.6, 7],
    [21.8, 582, 8],
    [295, 637, 7],
    [294.6, 696, 3],
  ]) {
    assert.ok(!world.blocked(x, z), 'ground ' + [x, z])
    assert.ok(world.blocked(x, z, y), 'roof ' + [x, z])
    assert.ok(!world.blocked(x, z, 18), 'air ' + [x, z])
  }
})

test('new district destinations are distinct, reachable, and open on clear ground', () => {
  for (const id of ['terminal', 'sheridan', 'cineplex']) {
    const place = landmarks.find((l) => l.id === id)
    const shot = place.arrival ?? photos.find((q) => q.landmark === id)
    assert.ok(!world.blocked(shot.x, shot.z), id)
    assert.ok(world.street(shot.x, shot.z).includes(place.name), id)
  }
  assert.ok(world.blocked(-95, 849), 'cinema')
  assert.ok(world.blocked(20, 655), 'Sheridan B')
  for (const id of [
    'entrance-3',
    'entrance-4',
    'entrance-7',
    'food-district',
    'skybridge',
    'walmart',
    'concourse',
  ])
    assert.ok(
      photos.some((q) => q.id === id),
      id,
    )
})
