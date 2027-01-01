import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { deal, score } from '../src/challenge.ts'
import { carries, lane, onward, position } from '../src/district-life.ts'
import { Batch, coarseFirst, partition, types } from '../src/geometry.ts'
import { distant } from '../src/mesh.ts'
import { light, sunHeight } from '../src/mood.ts'
import { photos, streetView } from '../src/photos.ts'
import { localPhotos } from '../src/region-photos.ts'
import { fromMap, readSpot, spotParam, toMap } from '../src/share.ts'
import { atSite, sites } from '../src/sites.ts'
import { buildGround, buildTile } from '../src/tile-build.ts'
import { cards, landmarks, loadProgress, Player, World } from '../src/world.ts'

const read = (path) => JSON.parse(readFileSync(new URL('../public/' + path, import.meta.url)))
const city = read('city.json')

test('every destination has its own card, and saved progress keeps both kinds', () => {
  assert.equal(cards.length, landmarks.length + sites.length)
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length)
  assert.deepEqual([...loadProgress('["towers","port","gone"]')], ['towers', 'port'])
  for (const site of sites) assert.ok(atSite([site.x, site.z], site))
  // A spot on the pavement belongs to one neighbourhood card in most places.
  assert.ok(sites.every((a) => sites.filter((b) => atSite([a.x, a.z], b)).length <= 2))
})

test('shared links bring back the position, heading, ride and height', () => {
  const p = new Player()
  for (const [x, z] of [
    [701, -45.9],
    [-183.6, -6126.6],
    [-5010, 7340],
  ]) {
    const [u, v] = fromMap(city, ...toMap(city, x, z))
    assert.ok(Math.hypot(u - x, v - z) < 0.001)
    Object.assign(p, { x, z, yaw: 2.1, facing: -1.2, pitch: 0.3, mode: 4, altitude: 131 })
    const spot = readSpot(city, spotParam(city, p))
    assert.ok(Math.hypot(spot.x - x, spot.z - z) < 0.15)
    assert.ok(Math.abs(spot.yaw - 2.1) < 0.002 && Math.abs(spot.pitch - 0.3) < 0.002)
    assert.equal(spot.mode, 4)
    assert.equal(spot.altitude, 131)
    // The same coordinates and heading as the Street View link beside it.
    const url = new URL(streetView(city, p))
    assert.equal(
      url.searchParams.get('viewpoint'),
      spotParam(city, p)
        .split(',')
        .slice(0, 2)
        .map((v) => (+v).toFixed(6))
        .join(','),
    )
  }
  // A car is shared facing the way it points, not the way the camera looks.
  Object.assign(p, { mode: 3, altitude: 0 })
  assert.ok(Math.abs(readSpot(city, spotParam(city, p)).yaw + 1.2) < 0.002)
})

test('damaged or distant links are ignored', () => {
  for (const value of [
    null,
    '',
    '43.5',
    'a,b',
    '43.59,-79.64,,',
    '0,0',
    '51.5,-0.12,0,0,0',
    '43.59,-79.64,NaN',
  ])
    assert.equal(readSpot(city, value), undefined, String(value))
  const spot = readSpot(city, '43.59,-79.64,10,999,77,-5')
  assert.equal(spot.mode, 0)
  assert.ok(spot.pitch < 1.5 && spot.altitude === 1.7)
})

test('the live sky follows the sun over Mississauga', () => {
  // Solar noon at the summer and winter solstices, then midnight.
  assert.ok(Math.abs(sunHeight(new Date('2026-06-21T17:20:00Z')) - 69.8) < 1)
  assert.ok(Math.abs(sunHeight(new Date('2026-12-21T17:17:00Z')) - 23) < 1)
  assert.deepEqual(light('live', new Date('2026-06-21T17:20:00Z')), { dusk: 0, night: 0 })
  assert.deepEqual(light('live', new Date('2026-12-21T05:17:00Z')), { dusk: 0, night: 1 })
  // Sunset on 21 June is close to 9:03 pm local time.
  const sunset = light('live', new Date('2026-06-22T01:03:00Z'))
  assert.ok(sunset.dusk > 0.5 && sunset.night < 0.4)
  assert.deepEqual(light('day', new Date('2026-12-21T05:17:00Z')), { dusk: 0, night: 0 })
})

test('a photo round covers five separate places and scores by distance', () => {
  const pool = [...photos, ...localPhotos]
  for (let i = 0; i < 40; i++) {
    const hand = deal(pool, 5)
    assert.equal(hand.length, 5)
    for (const a of hand) for (const b of hand) assert.ok(a === b || Math.hypot(a.x - b.x, a.z - b.z) > 700)
  }
  assert.equal(score(0), 1000)
  assert.equal(score(150), 1000)
  assert.ok(score(1900) > 480 && score(1900) < 520)
  assert.ok(score(25000) < 1)
})

test('traffic joins split streets and keeps right', () => {
  const road = (p, more = {}) => ({
    p,
    width: 10,
    kind: 'secondary',
    name: 'Test Road',
    oneway: false,
    ...more,
  })
  const a = road([
      [0, 0],
      [0, 100],
    ]),
    ahead = road([
      [0, 200],
      [0, 100],
    ]),
    wrongWay = road(
      [
        [90, 100],
        [0, 100],
      ],
      { oneway: true },
    ),
    path = road(
      [
        [0, 100],
        [20, 100],
      ],
      { kind: 'footway' },
    )
  const joints = new Map([['0,200', [a, ahead, wrongWay, path]]])
  for (let i = 0; i < 20; i++) {
    const next = onward(lane(a, false), joints, false, Math.random)
    assert.equal(next.road, ahead)
    assert.deepEqual(next.points, [
      [0, 100],
      [0, 200],
    ])
  }
  assert.equal(onward(lane(a, true), joints, false, Math.random), undefined)
  // Northbound cars drive east of the centre line.
  const spot = position(lane(a, false), 50, 2.4)
  assert.deepEqual([spot.x, spot.z, spot.angle], [2.4, 50, 0])
  assert.ok(carries(a, false) && !carries(a, true) && carries(path, true))
  assert.ok(!carries(road(a.p, { name: '' }), false) && !carries(road(a.p, { layer: -1 }), false))
})

test('the nearest road ignores anything that fails the test or lies too far away', () => {
  const near = {
    p: [
      [0, 5],
      [100, 5],
    ],
    width: 8,
    kind: 'service',
    name: '',
    oneway: false,
  }
  const far = {
    ...near,
    p: [
      [0, 18],
      [100, 18],
    ],
    kind: 'secondary',
    name: 'B',
  }
  const w = new World({ ...city, buildings: [], surfaces: [], roads: [near, far] })
  assert.equal(w.nearestRoad(50, 0, 30, () => true).road, near)
  assert.equal(w.nearestRoad(50, 0, 30, (r) => !!r.name).road, far)
  assert.equal(
    w.nearestRoad(50, 0, 10, (r) => !!r.name),
    undefined,
  )
})

const corners = ({ positions, indices, colors, uv, above }) =>
  [...indices]
    .map((i) =>
      [
        ...positions.slice(i * 3, i * 3 + 3),
        ...colors.slice(i * 4, i * 4 + 4),
        ...uv.slice(i * 2, i * 2 + 2),
        above[i],
      ].join(),
    )
    .reduce((list, v, i) => (i % 3 ? (list[list.length - 1] += '|' + v) : list.push(v), list), [])
    .sort()

test('splitting and reordering a mesh keeps every triangle and its finish', () => {
  const build = () => {
    const g = new Batch()
    for (let i = 0; i < 14; i++) {
      g.box(i * 70 + 20, 5, (i * 137) % 980, 12, 10, 9, 0x336699 + i, 0.3, 27)
      g.rod([i * 70, 1, 300], [i * 70 + 4, 1, 300], 0.02, 0xffffff)
    }
    return g
  }
  const whole = corners(build().take())
  const parts = partition(build(), 0, 0, 1000, 4)
  assert.ok(parts.length > 8)
  assert.deepEqual(parts.flatMap(corners).sort(), whole)
  const layered = parts.map(coarseFirst)
  assert.deepEqual(layered.flatMap(corners).sort(), whole)
  const kept = layered.reduce((a, s) => a + s.coarse, 0),
    total = layered.reduce((a, s) => a + s.indices.length, 0)
  assert.ok(kept > 0 && kept < total)
  assert.equal(Math.max(...parts.flatMap((p) => [...p.colors.filter((_, i) => i % 4 === 3)])), 27)
})

test('a large piece keeps its full detail around the camera', () => {
  assert.ok(!distant(-900, 0, true) && !distant(-900, 20, false))
  assert.ok(!distant(200, 0, true) && distant(310, 0, true))
  assert.ok(distant(-50, 320, true) && distant(430, 0, false))
})

test('sign numbers past 255 survive the byte format', () => {
  const g = new Batch()
  for (const id of [14, 255, 256, 454]) g.tri([0, 0, 0], [1, 0, 0], [0, 1, 0], id << 16, types.sign)
  const { colors } = g.take()
  const ids = []
  for (let i = 0; i < colors.length; i += 12) ids.push(colors[i] + 256 * colors[i + 1])
  assert.deepEqual(ids, [14, 255, 256, 454])
})

test('a worker tile survives cloning and restores the same collisions and streets', () => {
  const index = read('districts/index.json')
  const key = '-1_-7'
  const tile = structuredClone(buildTile(key, read('districts/' + key + '.json'), index, { city }))
  assert.ok(tile.parts.length > 8)
  for (const part of tile.parts) {
    const vertices = part.positions.length / 3
    assert.equal(part.colors.length, vertices * 4)
    assert.equal(part.uv.length, vertices * 2)
    assert.ok(part.positions.every(Number.isFinite), part.name)
    assert.ok(part.indices.every((i) => i < vertices))
  }
  const world = World.restore({ ...city, ...tile.city }, tile)
  const same = new World({ ...city, ...tile.city }, undefined, true)
  let solid = 0
  for (let x = -990; x < 0; x += 31)
    for (let z = -6990; z < -6000; z += 31) {
      assert.equal(world.street(x, z, 'None'), same.street(x, z, 'None'))
      if (world.blocked(x, z)) solid++
    }
  assert.ok(solid > 10)
  const ground = buildGround(-1536 - 416, -6528)
  assert.ok(ground.positions.length > 300 && ground.indices.length > 300)
})
