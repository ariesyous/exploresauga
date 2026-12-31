import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Batch } from '../src/geometry.ts'
import { Bridge, advanceDeck, deckAt, regionalBridges } from '../src/bridges.ts'
import { World, Player, arrivalDeck } from '../src/world.ts'
import { utmBridges, utmWater } from '../src/utm-bridges.ts'
import { utmBuildings, utmCampus, utmDetail } from '../src/utm.ts'
import { erindalePark, culhamTrail, wilsonPond, parkBuildings, parkDetail } from '../src/utm-park.ts'
import { erindaleGO, erindaleLevel, erindaleRail, erindaleRoad, erindaleBuildings } from '../src/utm-go.ts'
import { utmPhotos } from '../src/utm-photos.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { drape, elevation, expandTerrain, installTerrain } from '../src/terrain.ts'
import fine from '../public/terrain/utm.json' with { type: 'json' }
import survey from '../src/utm-survey.json' with { type: 'json' }
const read = (name) => readFileSync(new URL('../public/districts/' + name, import.meta.url))
expandTerrain(decodeTerrain(new Uint8Array(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('utm', fine)
const spans = utmBridges(Bridge).map((b) =>
  regionalBridges.find((q) => b.x === q.x && b.z === q.z && b.name === q.name),
)
const mesh = (batch) => {
  assert.ok(batch.indices.length > 0 && batch.positions.every(Number.isFinite))
  assert.ok(batch.indices.every((j) => j >= 0 && 3 * j < batch.positions.length))
}
const cache = new Map()
function tile(ix, iz) {
  const key = ix + '_' + iz
  if (cache.has(key)) return cache.get(key)
  const data = JSON.parse(read(key + '.json'))
  const world = new World(
    { ...data, bounds: [-6200, -3500, -2400, 600] },
    new Set([...erindaleBuildings, ...utmBuildings, ...parkBuildings]),
    true,
  )
  const g = new Batch(),
    glass = new Batch()
  erindaleRail(g, world, ix, iz, glass)
  if (key === '-4_0') erindaleGO(g, world, glass)
  if (key === '-5_-2') {
    utmCampus(g, world, glass)
    wilsonPond(g)
  }
  if (key === '-5_-3') erindalePark(g, world)
  if (key === '-4_-2') culhamTrail(g)
  utmDetail(g, world, ix, iz)
  parkDetail(g, world, ix, iz)
  if (g.indices.length) mesh(drape(g))
  if (glass.indices.length) mesh(drape(glass))
  for (const b of spans) {
    if (Math.floor(b.x / 1000) !== ix || Math.floor(b.z / 1000) !== iz) continue
    const deck = new Batch()
    b.buildDeck(deck, world)
    mesh(drape(deck, 0, (x, z) => b.surface(x, z)))
  }
  cache.set(key, world)
  return world
}
const at = (x, z) => tile(Math.floor(x / 1000), Math.floor(z / 1000))
const onFoot = (x, z, deck) => !at(x, z).blocked(x, z, 0, 0.26, deck)

function drive(world, [x, z], [a, b], crossing, from, to) {
  const length = Math.hypot(a - x, b - z)
  const car = Object.assign(new Player(), { x, z, facing: Math.atan2(a - x, b - z), bridge: from })
  let travel = 0,
    mid
  for (let i = 0; i < 1450 && travel < length; i++) {
    const y = car.ground,
      m = car.step(1 / 30, 0, 1, world)
    assert.ok(m > 0, 'blocked at ' + car.x + ',' + car.z)
    assert.ok(Math.abs(y - car.ground) < m * 0.168 + 0.0001, 'grade at ' + car.x + ',' + car.z)
    if (Math.abs(travel - length / 2) < 1) mid = car.bridge
    travel += m
  }
  assert.ok(travel >= length)
  assert.equal(mid, crossing)
  assert.equal(car.bridge, to)
}

test('The university, park and station replace the mapped structures and keep all reference cameras clear', () => {
  const found = new Set()
  for (const [x, z] of [
    [-5, -3],
    [-5, -2],
    [-5, -1],
    [-4, -2],
    [-4, 0],
    [-4, -1],
    [-3, -1],
    [-3, 0],
  ]) {
    const world = tile(x, z)
    for (const b of world.city.buildings) found.add(b.id)
    for (const r of world.city.roads)
      if (x === -4 && z >= -1 && r.name === 'Galt Subdivision' && r.kind === 'rail')
        assert.ok(erindaleRoad(r, x, z))
  }
  for (const id of [...utmBuildings, ...parkBuildings, ...erindaleBuildings])
    assert.ok(found.has(id), 'footprint ' + id)
  for (const shot of utmPhotos) {
    const deck = arrivalDeck(shot)
    if (shot.onDeck) assert.equal(deck?.name, shot.deckName)
    assert.ok(onFoot(shot.x, shot.z, deck), shot.id)
  }
  const main = tile(-5, -2)
  assert.equal(main.blocked(-4382.9, -1636.9), true)
  assert.equal(main.blocked(-4379.93, -1546.28), false)
  // No parking-structure collision at either of the two outdoor bus bays.
  for (const road of main.city.roads) {
    if (road.name !== 'Inner Circle' && road.name !== 'Five Minute Walk') continue
    let count = 0
    for (let i = 1; i < road.p.length; i++) {
      const [x, z] = road.p[i - 1],
        [a, b] = road.p[i],
        l = Math.hypot(a - x, b - z)
      for (let t = 0.8; t < l - 0.8; t += 0.6) {
        const u = x + ((a - x) * t) / l,
          v = z + ((b - z) * t) / l
        assert.ok(
          !main.blocked(u, v, 0, road.name === 'Inner Circle' ? 1 : 0.26),
          road.name + ' at ' + u + ',' + v,
        )
        count++
      }
    }
    assert.ok(count > 0, road.name)
  }
})

test('Outer Circle enters P8 upstairs, the P4 transfer is two-way and both lower garages are independent', () => {
  const b = spans.find((q) => q.name === 'UTM P8 and P4'),
    world = at(b.x, b.z)
  assert.ok(b.surface(...b.local(12, 11)) - elevation(...b.local(12, 11)) > 3.4)
  for (const [start, end, deck, lower] of [
    [[-44.4, 62], [-43.8, -30], b, undefined],
    [[-43.6, -25.5], [-124.2, -25.5], b, b],
    [[-108.5, 61], [-107.9, -80], undefined, undefined],
    [[65, 8.7], [-43.66, 8.2], undefined, undefined],
  ]) {
    const a = b.local(...start),
      c = b.local(...end)
    drive(world, a, c, deck, lower, deck)
    drive(world, c, a, deck, deck, lower)
  }
})

test('Surveyed road and pedestrian decks have continuous approaches, including the Sawmill boardwalk', () => {
  assert.equal(spans.length, survey.bridges.length + 1)
  for (const [i, row] of survey.bridges.entries()) {
    const b = spans[i],
      world = at(b.x, b.z),
      d = b.half + b.ramp
    assert.equal(b.name, row[0])
    if (b.width > 7) {
      const u = row[1] === 'viaduct' ? 8 : b.width * 0.28
      for (const sign of [-1, 1]) drive(world, b.local(sign * u, -sign * d), b.local(sign * u, sign * d), b)
    } else
      for (const sign of [-1, 1]) {
        let deck
        for (let v = -d + 0.055; v < d; v += 0.224) {
          const [x, z] = b.local(0, v * sign)
          deck = advanceDeck(deck, x, z, 0.26)
          assert.equal(deck, b, row[0] + ' at ' + v)
          assert.ok(onFoot(x, z, b), row[0] + ' at ' + v)
        }
      }
  }
})

test('Culham is continuous from the park to Riverwood, including the trail beneath Burnhamthorpe', () => {
  const links = [
    [-5, -3],
    [-4, -3],
    [-4, -2],
    [-4, -1],
  ]
    .flatMap(([x, z]) => tile(x, z).city.roads)
    .filter((r) => r.kind === 'cycleway' && r.name.includes('Culham'))
    .map((r) => r.p)
  const path = [[-4497.5, -2029.5]]
  const same = (a, b) => a[0] === b[0] && a[1] === b[1]
  while (links.length) {
    let i = links.findIndex((q) => same(q[0], path.at(-1)) || same(q.at(-1), path.at(-1)))
    if (i === -1) break
    let p = links.splice(i, 1)[0]
    if (same(p.at(-1), path.at(-1))) p = [...p].reverse()
    path.push(...p.slice(1))
  }
  assert.deepEqual(path.at(-1), [-3745.5, 0])
  for (const points of [path, [...path].reverse()]) {
    let deck,
      distance = 0,
      under = false
    const crossings = new Set()
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i],
        length = Math.hypot(c - a, d - b)
      distance += length
      for (let t = 0.071; t < length; t += 0.262) {
        const x = a + ((c - a) * t) / length,
          z = b + ((d - b) * t) / length
        deck = advanceDeck(deck, x, z, 0.26)
        assert.notEqual(deck, false)
        assert.ok(onFoot(x, z, deck), 'trail at ' + x + ',' + z)
        if (deck) crossings.add(deck)
        if (z > -123 && z < -121) {
          const above = deckAt(x, z)
          assert.equal(above?.name, 'Burnhamthorpe Road West')
          assert.ok(above.surface(x, z) - elevation(x, z) > 7)
          assert.equal(deck, undefined)
          under = true
        }
      }
    }
    assert.ok(distance > 3100 && under)
    assert.equal(crossings.size, 4)
  }
})

test('Wilson Pond and five neighbouring ponds render on independent fixed planes across tile edges', () => {
  const levels = new Map(survey.ponds)
  const ids = new Set()
  for (let i = -6; i <= -3; i++)
    for (let j = -3; j <= 0; j++) {
      const city = JSON.parse(read(i + '_' + j + '.json'))
      for (const s of city.surfaces)
        if (s.kind === 'water' && levels.has(s.id)) {
          const g = new Batch()
          assert.ok(utmWater(g, s))
          mesh(drape(g))
          ids.add(s.id)
          for (let k = 1; k < g.positions.length; k += 3)
            assert.ok(Math.abs(g.positions[k] + 150 - levels.get(s.id)) < 0.019)
        }
    }
  assert.deepEqual(ids, new Set(levels.keys()))
  const b = spans.find((q) => q.name === 'Wilson Pond Bridge')
  assert.ok(Math.abs(b.surface(b.x, b.z) + 150 - 131.811) < 0.02)
})

const scale = Math.hypot(1, 0.475)
const station = (u, v) => [-3097.5 + (u - 0.475 * v) / scale, (v + 0.475 * u) / scale]
test('The Erindale island keeps both platform edges open and follows the longitudinal Galt grade', () => {
  for (const u of [-2.88, 2.88])
    for (let v = -68.5; v < 254; v += 0.443) {
      const [x, z] = station(u, v)
      assert.ok(onFoot(x, z), 'platform ' + u + ',' + v)
      assert.ok(Math.abs(elevation(x, z) + 150 - erindaleLevel(z)) < 0.095, 'level at ' + u + ',' + v)
    }
  assert.equal(onFoot(...station(0, 25)), false)
  assert.equal(onFoot(...station(22, 19)), true)
  assert.equal(onFoot(...station(24.312, -30.116)), false)
})
test('Traffic clears the railway on both Burnhamthorpe carriageways and the Erindale transit loop', () => {
  const w = tile(-4, -1)
  assert.ok(erindaleLevel(-101) - 150 - elevation(-3051, -101) > 6.61)
  for (const side of [-1, 1])
    for (const u of [-8, 8]) {
      const p = (t) => [-3051 + t, -101.1 + 0.024 * t + u]
      drive(w, p(-side * 33), p(side * 33))
    }
  const stop = tile(-4, 0)
  const loop = [
    [142.87, 77.27],
    [141.47, 71.52],
    [137.61, 65.72],
    [132.7, 62.84],
    [119.42, 60.52],
    [107.05, 61.74],
    [83.63, 67],
    [63.43, 72.94],
    [55.67, 74.08],
    [49.21, 72.83],
    [40.97, 68.55],
    [37.87, 64.82],
    [35.61, 54.93],
    [39.97, 45.45],
    [44.12, 41.37],
    [52.81, 38.69],
    [56.47, 38.94],
    [94.54, 49.64],
    [107.94, 52.9],
    [136.9, 58.41],
    [148.98, 78.25],
  ]
  for (let i = 1; i < loop.length; i++)
    for (let t = 0; t <= 1; t += 0.025) {
      const [u, v] = loop[i - 1],
        [a, b] = loop[i]
      assert.ok(!stop.blocked(...station(u + (a - u) * t, v + (b - v) * t), 0, 1.04), 'bus lane ' + i)
    }
  for (const p of [
    [82.43, 42.99],
    [102.34, 48.363],
  ])
    assert.ok(stop.blocked(...station(...p)))
})
