import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { modelTile, prepareTile, tileKey } from '../src/district.ts'
import { sites } from '../src/sites.ts'
import { districtKeys, Stream } from '../src/stream.ts'
import { expandTerrain, installTerrain, elevation, drape } from '../src/terrain.ts'
import { arrivalDeck, inRing, Player, World } from '../src/world.ts'
import { cityWorld } from '../src/city.ts'
import city from '../public/city.json' with { type: 'json' }
import index from '../public/districts/index.json' with { type: 'json' }
import { gunzipSync } from 'node:zlib'
import { decodeTerrain } from '../src/regional-terrain.ts'

const read = (key) =>
  JSON.parse(readFileSync(new URL('../public/districts/' + key + '.json', import.meta.url)))
const core = [
  [0, 0],
  [882, -46],
  [295, 637],
  [-740, 980],
  [1150, 1000],
].map(([x, z]) => [x, z, elevation(x, z)])
expandTerrain(
  decodeTerrain(new Uint8Array(gunzipSync(readFileSync('public/districts/terrain16.bin'))).buffer),
)
installTerrain('streetsville', JSON.parse(readFileSync('public/terrain/streetsville.json', 'utf8')))
installTerrain('meadowvale', JSON.parse(readFileSync('public/terrain/meadowvale.json', 'utf8')))
installTerrain('pearson', JSON.parse(readFileSync('public/terrain/pearson.json', 'utf8')))
installTerrain('utm', JSON.parse(readFileSync('public/terrain/utm.json', 'utf8')))
installTerrain('rattray', JSON.parse(readFileSync('public/terrain/rattray.json', 'utf8')))
installTerrain('lakeview', JSON.parse(readFileSync('public/terrain/lakeview.json', 'utf8')))
installTerrain('clarkson', JSON.parse(readFileSync('public/terrain/clarkson.json', 'utf8')))
installTerrain('malton', JSON.parse(readFileSync('public/terrain/malton.json', 'utf8')))
installTerrain('erin', JSON.parse(readFileSync('public/terrain/erin.json', 'utf8')))
installTerrain('port', JSON.parse(readFileSync('public/terrain/port.json', 'utf8')))
installTerrain('cooksville', JSON.parse(readFileSync('public/terrain/cooksville.json', 'utf8')))

test('the municipal boundary covers Mississauga, including all five runways and the waterfront', () => {
  const area =
    Math.abs(
      index.boundary.reduce((sum, [x, z], i) => {
        const [a, b] = index.boundary.at(i - 1)
        return sum + x * b - z * a
      }, 0),
    ) / 2e6
  assert.ok(area > 295 && area < 300)
  assert.equal(new Set(index.tiles).size, index.tiles.length)
  assert.ok(index.tiles.length >= 380)
  const refs = index.runways.map((r) => r.ref).sort()
  assert.deepEqual(refs, ['05/23', '06L/24R', '06R/24L', '15L/33R', '15R/33L'])
  for (const r of index.runways) for (const p of r.axis) assert.ok(inRing(...p, index.boundary))
  assert.ok(index.coast.p.length > 100)
  let houses = 0,
    roads = 0,
    buildings = 0
  for (const key of index.tiles) {
    const t = read(key)
    for (const b of t.buildings) {
      assert.ok(b.height > 0 && b.p.length >= 3)
      if (b.kind === 'house') houses++
    }
    buildings += t.buildings.length
    roads += t.roads.length
  }
  assert.ok(buildings > 110000 && houses > 50000 && roads > 77000)
})

test('the regional elevations meet downtown without a step and resolve the rise inland', () => {
  for (const [x, z, h] of core) assert.equal(elevation(x, z), h)
  const m = (id) => {
    const { x, z } = sites.find((s) => s.id === id)
    return elevation(x, z) + 150
  }
  assert.ok(Math.abs(m('port') - 78.28) < 0.5)
  assert.ok(m('meadowvale') > 190 && m('meadowvale') < 208)
  assert.ok(m('pearson') > 163 && m('pearson') < 177)
  for (const x of [-1536, 0, 1792, 4000, -5000]) {
    for (const z of [-4000, -1536, 0, 2048])
      assert.ok(Math.abs(elevation(x + 0.001, z) - elevation(x - 0.001, z)) < 0.005)
  }
})

test('every arrival has walkable ground and finite geometry, and pedestrian boardwalks reject cars', () => {
  const centre = cityWorld(city),
    stream = new Stream(index, centre, null)
  assert.equal(new Set(sites.map((s) => s.id)).size, 53)
  for (const s of sites) {
    const { x, z, id } = s
    const key = tileKey(x, z)
    assert.ok(stream.inside(x, z), id)
    assert.equal(centre.blocked(x, z), true, 'unloaded ' + id)
    for (const k of districtKeys(x, z, 230).filter((k) => index.tiles.includes(k))) {
      const raw = read(k)
      const model = modelTile(k, raw, index, centre)
      if (k === key) {
        const batch = drape(model.features)
        assert.ok(batch.indices.length > 1000, id)
        assert.ok(batch.positions.every(Number.isFinite), id)
        assert.ok(batch.colors.every(Number.isFinite), id)
        assert.ok(
          batch.indices.every((n) => n >= 0 && n < batch.positions.length / 3),
          id,
        )
      }
      stream.tiles.set(k, { world: model.world })
    }
    assert.equal(centre.blocked(x, z, 0, 0.26, arrivalDeck(s)), false, id)
    assert.equal(centre.street(x, z), s.name)
    const player = new Player()
    Object.assign(player, { x, z, yaw: s.yaw, mode: 0, bridge: arrivalDeck(s) })
    const pedestrian = id === 'rattray' || id === 'rattray-east'
    if (pedestrian) assert.equal(player.bridge?.name, s.deckName, id)
    assert.equal(player.canPark(x, z, s.yaw, centre), !pedestrian, id)
    for (let i = 0; i < 280; i++) player.step(1 / 60, 0, 1, centre)
    assert.ok(player.distance > 5, id)
    stream.tiles.clear()
  }
})

test('a flight crosses the old map edge, loads adjacent tiles and respects the municipal boundary', () => {
  const centre = cityWorld(city),
    stream = new Stream(index, centre, null)
  const player = new Player()
  Object.assign(player, { x: 1160, z: -330, yaw: Math.PI / 2 })
  player.switchTo(4, centre)
  player.altitude = 290
  for (let i = 0; i < 600; i++) player.step(1 / 60, 0, 1, centre)
  assert.ok(player.x > 1379 && player.x <= 1380)
  for (const k of ['1_-1', '2_-1']) {
    const world = new World({ ...city, ...prepareTile(read(k), centre) }, undefined, true)
    stream.tiles.set(k, { world })
  }
  for (let i = 0; i < 1200; i++) player.step(1 / 60, 0, 1, centre)
  assert.ok(player.x > 2700)
  assert.ok(Math.abs(player.speed * 3.6 - 250) < 0.001)
  assert.equal(centre.blocked(13500, -6000, 310), true)
  assert.equal(tileKey(-0.1, -1000.1), '-1_-2')
})

test('vehicles fit beneath airport links and the covered drive-through without passing through the roofs', () => {
  const centre = cityWorld(city)
  const locations = [
    [9519.75, 5146.5, 19],
    [9515, 5096.5, 19],
    [9512.75, 5052.75, 16],
    [9522.25, 5106.25, 19],
    [9519, 5067.5, 19],
    [9518.5, 5055, 16],
    [9524.75, 5195.25, 19],
    [10035.5, 5807.5, 7],
    [10025.25, 5801, 7],
    [824.75, -1673.25, 2.8],
    [-7546.75, 6522.25],
    [-2914.75, 3123.25],
    [-778.25, 5648.75],
  ]
  const worlds = new Map()
  for (const [x, z, roof] of locations) {
    const key = tileKey(x, z)
    if (!worlds.has(key)) worlds.set(key, modelTile(key, read(key), index, centre).world)
    const w = worlds.get(key)
    assert.equal(w.blocked(x, z, 0, 1), false, `street at ${x},${z}`)
    if (roof != null) assert.ok(w.blocked(x, z, roof, 1), `roof at ${x},${z}`)
  }
})

import { localTours, regionPhotos, walkingPose } from '../src/region-photos.ts'
import { nearestPhoto } from '../src/photos.ts'

test('each neighbourhood photo links to a nearby arrival, with a clear walking pose and a credited image', () => {
  const centre = cityWorld(city),
    stream = new Stream(index, centre, null)
  const credits = readFileSync('public/region-photos.txt', 'utf8')
  const ids = new Set()
  for (const group of localTours)
    for (const shot of group) {
      const { id } = shot
      const pose = walkingPose(shot)
      const { x, z } = pose
      assert.ok(!ids.has(id), id)
      ids.add(id)
      const site = sites.find((s) => s.id === (shot.landmark ?? id))
      assert.ok(site && Math.hypot(site.x - x, site.z - z) < 100, id)
      if (shot.flyHeight !== undefined) {
        assert.equal(pose, site, id)
        assert.ok(shot.flyHeight > 0 && shot.flyHeight < 320, id)
        assert.ok(Math.hypot(shot.x - x, shot.z - z) < 700, id)
      }
      assert.equal(group[nearestPhoto(shot, group)], shot)
      const image = 'photos/' + id + '.jpg'
      assert.ok(credits.includes(image) && credits.includes(shot.author), id)
      assert.ok(readFileSync('public/' + image).length > 5000, id)
      assert.ok(regionPhotos.some((photo) => photo.id === id && photo.source === shot.source))
      for (const key of districtKeys(x, z, 180).filter((k) => index.tiles.includes(k))) {
        if (!stream.tiles.has(key)) stream.tiles.set(key, modelTile(key, read(key), index, centre))
      }
      if (pose.onDeck) assert.ok(arrivalDeck(pose), id)
      if (pose.deckName) assert.equal(arrivalDeck(pose)?.name, pose.deckName, id)
      assert.equal(centre.blocked(x, z, 0, 0.26, arrivalDeck(pose)), false, id)
    }
})

import { MunicipalMap, pin } from '../src/municipal-map.ts'

test('clustered harbour pins stay on the municipal map with distinct hit targets', () => {
  const stream = new Stream(index, cityWorld(city), null)
  const map = new MunicipalMap(stream, null)
  const placed = []
  for (const { x, z, name } of [{ x: 303, z: 202, name: 'City Centre' }, ...sites]) {
    const [a, b] = pin(...map.point(x, z), placed)
    assert.ok(a >= 29 && a <= 921 && b >= 29 && b <= 921, name)
    for (const [u, v] of placed) assert.ok(Math.hypot(a - u, b - v) >= 66, name)
    placed.push([a, b])
  }
})
