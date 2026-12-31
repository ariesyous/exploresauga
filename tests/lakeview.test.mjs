import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Stream } from '../src/stream.ts'
import { modelTile, sites, tileKey } from '../src/district.ts'
import { Bridge, advanceDeck, regionalBridges } from '../src/bridges.ts'
import { cityWorld } from '../src/city.ts'
import { elevation, expandTerrain, installTerrain, drape } from '../src/terrain.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { Player } from '../src/world.ts'
import { kingfisherRoute } from '../src/kingfisher.ts'
import { toveyPonds } from '../src/tovey.ts'
import { lakeviewSpans } from '../src/lakeview-spans.ts'
import { municipalPiers, clubPier } from '../src/lakeview-docks.ts'
import city from '../public/city.json' with { type: 'json' }
import index from '../public/districts/index.json' with { type: 'json' }
import relief from '../public/terrain/lakeview.json' with { type: 'json' }
const read = (name) => readFileSync(new URL('../public/districts/' + name, import.meta.url))
expandTerrain(decodeTerrain(Uint8Array.from(gunzipSync(read('terrain16.bin'))).buffer))
installTerrain('lakeview', relief)
const world = cityWorld(city)
const stream = new Stream(index, world, null)
const decks = new Map()
const spanByName = (name) => regionalBridges.find((b) => b.name === name)
function ensure(x, z) {
  const k = tileKey(x, z)
  if (stream.tiles.has(k)) return
  const model = modelTile(k, JSON.parse(read(k + '.json')), index, world)
  for (const { bridge, batch } of model.decks) if (batch.indices.length) decks.set(bridge, batch)
  stream.tiles.set(k, { world: model.world })
}
function follow(player, path) {
  for (const [a, b] of path) {
    const dist = () => Math.hypot(player.x - a, player.z - b)
    const tries = Math.ceil(dist() * 30) + 55
    for (let i = 0; i < tries && dist() > 0.05; i++) {
      const before = player.ground
      player.yaw = Math.atan2(a - player.x, b - player.z)
      ensure(player.x, player.z)
      ensure(a, b)
      player.step(1 / 30, 0, 1, world)
      assert.ok(Math.abs(player.ground - before) < 0.13, 'step at ' + player.x + ',' + player.z)
    }
    assert.ok(dist() <= 0.052, 'stalled at ' + player.x + ',' + player.z + ' heading to ' + [a, b])
  }
}
test('Kingfisher Way joins both tiles, reaches the platform and leads back to dry ground', () => {
  const p = Object.assign(
    new Player(),
    sites.find((s) => s.id === 'kingfisher'),
    { mode: 0 },
  )
  const start = [p.x, p.z]
  const boardwalk = spanByName('Kingfisher Way')
  const end = boardwalk.local(0, boardwalk.half + 4.12)
  follow(p, [...kingfisherRoute.slice(0, -1), end])
  assert.equal(p.bridge, boardwalk)
  assert.ok(p.distance > 145)
  const batch = drape(decks.get(boardwalk), 0, (x, z) => boardwalk.surface(x, z))
  assert.ok(batch.positions.every(Number.isFinite))
  assert.ok(batch.indices.length > 9500)
  follow(p, [...kingfisherRoute.slice(0, -1).reverse(), start, [3952, -7183]])
  assert.equal(p.bridge, undefined)
  assert.ok(p.distance > 295)
})
test('Both Serson wetlands have a level waterline and no artificial seam', () => {
  for (const k of ['3_-8', '4_-8', '3_-7']) {
    assert.ok(toveyPonds(k).length)
    for (const lake of toveyPonds(k))
      for (const [x, z] of lake.p)
        assert.ok(Math.abs(elevation(x, z) + 150 - 74.1) < 0.06, 'edge at ' + [x, z])
  }
  const bridge = spanByName('Kingfisher Way')
  assert.ok(bridge.surface(4000, -7122) - elevation(4000, -7122) > 2)
})
test('Marina walkways lead to all four heads and back. Vehicles cannot follow.', () => {
  for (const { start, end, name } of [...municipalPiers, clubPier]) {
    const pier = spanByName(name)
    const [x, z] = start
    const p = Object.assign(new Player(), { x, z, mode: 0 })
    const stop = pier.local(0, pier.half + pier.ramp - 1.3)
    follow(p, [stop])
    assert.equal(p.bridge, pier)
    assert.ok(Math.hypot(p.x - end[0], p.z - end[1]) < 1.45)
    assert.ok(Math.abs(p.ground + 150 - 74.88) < 0.01)
    assert.ok(world.blocked(p.x, p.z, 0, 1, pier))
    follow(p, [pier.local(0, -pier.half - pier.ramp + 0.65)])
  }
})
test('On foot across the three Waterfront Trail bridges and Cawthra Creek', () => {
  const paths = regionalBridges.filter(
    (b) =>
      b.name === 'Cawthra Creek Footbridge' || (b.name === 'Waterfront Trail' && b.x > 1500 && b.x < 5000),
  )
  assert.equal(paths.length, 4)
  for (const b of paths) {
    const distance = b.half + (b.name === 'Waterfront Trail' ? 9 : b.ramp - 0.9)
    const start = b.local(0, -distance)
    const p = Object.assign(new Player(), { mode: 0, x: start[0], z: start[1] })
    follow(p, [[b.x, b.z], b.local(0, distance), start])
  }
})
test('The new Applewood headland is playable up to the shoreline', () => {
  for (const [x, z] of [
    [4676, -6678],
    [4709, -6651],
    [4712, -6639],
  ])
    assert.equal(stream.inside(x, z), true)
  assert.equal(stream.inside(4742, -6690), false)
})
test('Lakeshore passes over all three channels and the railway passes above Cawthra and Dixie', () => {
  const spans = lakeviewSpans(Bridge)
  for (const b of spans.filter((b) => b.name === 'Lakeshore Road East')) {
    // The stream under the eastern span crosses close to its west
    // abutment. Sample the channel itself rather than the opposite bank.
    const channel = b.local(0, b.x > 4200 ? -6 : 0)
    assert.ok(b.surface(...channel) - elevation(...channel) > 2)
    for (const direction of [-1, 1]) {
      const [x, z] = b.local(1.7 * direction, -direction * (b.half + b.ramp + 1))
      const angle = Math.atan2(b.s * direction, b.c * direction)
      const car = Object.assign(new Player(), { mode: 3, x, z, yaw: angle, facing: angle })
      ensure(x, z)
      ensure(...b.local(0, b.half + b.ramp + 2))
      ensure(...b.local(0, -b.half - b.ramp - 2))
      for (let i = 0; i < 510 && b.along(car.x, car.z) * direction < b.half + b.ramp; i++) {
        assert.ok(car.step(1 / 60, 0, 1, world) > 0, 'obstructed ' + [car.x, car.z])
      }
      assert.ok(b.along(car.x, car.z) * direction >= b.half + b.ramp)
    }
  }
  for (const [road, x, z, tilt, min] of [
    ['Cawthra', 2544, -5603, 0.049, 79.72],
    ['Dixie', 4580, -5510, 0.058, 82.16],
  ]) {
    const span = spanByName('Oakville Subdivision at ' + road)
    assert.ok(Math.abs(elevation(x, z) + 150 - min) < 0.09)
    assert.ok(span.surface(x, z) - elevation(x, z) > 6)
    for (let t = -25; t <= 25; t += 0.25)
      assert.equal(advanceDeck(undefined, x + tilt * t, z + t, 1), undefined)
    for (const sign of [-1, 1]) {
      const a = Math.atan2(tilt * sign, sign)
      const car = Object.assign(new Player(), {
        mode: 3,
        x: x - 25 * tilt * sign + 1.83 * sign,
        z: z - 25 * sign,
        yaw: a,
        facing: a,
      })
      ensure(x, z)
      for (let i = 0; i < 400 && (car.z - z) * sign < 25; i++)
        assert.ok(car.step(1 / 60, 0, 1, world) > 0, road)
      assert.ok((car.z - z) * sign >= 25)
      assert.equal(car.bridge, undefined)
    }
  }
})
test('Visitors can walk from the courtyard through the Small Arms gallery doors', () => {
  const p = Object.assign(
    new Player(),
    sites.find((s) => s.id === 'arms-gallery'),
    { mode: 0 },
  )
  ensure(p.x, p.z)
  const pose = [p.x, p.z]
  const point = (t) => [pose[0] + Math.sin(p.yaw) * t, pose[1] + Math.cos(p.yaw) * t]
  const inside = point(17.5)
  let doorway = false
  for (let i = 7; i < 17; i += 0.1) if (!p.canPark(...point(i), p.yaw, world)) doorway = true
  assert.ok(doorway)
  follow(p, [inside, pose])
})
