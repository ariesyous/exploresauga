import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { elevation, expandTerrain } from '../src/terrain.ts'
import { prepareRelief, regionalTerrain } from '../src/regional-terrain.ts'
import { World, arrivalDeck } from '../src/world.ts'
import { Batch, types } from '../src/geometry.ts'
import { lakeshore, lakeshoreBuildings } from '../src/lakeshore.ts'
import { portShops, lakeshoreSigns } from '../src/lakeshore-shops.ts'
import { portPhotos } from '../src/port-photos.ts'
import tile from '../public/districts/0_-7.json' with { type: 'json' }
import city from '../public/city.json' with { type: 'json' }
import relief from '../public/districts/relief.json' with { type: 'json' }

expandTerrain(relief)
test('Port Credit downloads once on approach, retries failed downloads and joins the regional surface', async (t) => {
  let requests = 0
  const adjacent = new Set()
  const raw = readFileSync('public/terrain/port.json')
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url !== './terrain/port.json') {
      // An approach from the north also streams the adjacent shoreline.
      // Each successful neighbouring patch must be fetched at most once.
      assert.ok(
        regionalTerrain.some((p) => './terrain/' + p.id + '.json' === url),
        url,
      )
      assert.ok(!adjacent.has(url), url)
      adjacent.add(url)
      return new Response(readFileSync('public/' + url.slice(2)))
    }
    requests++
    return requests === 1 ? new Response('', { status: 503 }) : new Response(raw)
  })
  const points = [
    [-1248, -6137],
    [-338, -7072],
    [832, -6124],
    [-796, -4992],
  ]
  const before = points.map((p) => elevation(...p))
  assert.equal(prepareRelief(0, 0, 1700), undefined)
  assert.equal(requests, 0)
  await assert.rejects(prepareRelief(-150, -4100, 1600), /port/)
  await Promise.all([prepareRelief(-150, -6136, 1700), prepareRelief(500, -6100, 850)])
  assert.equal(requests, 2)
  assert.ok(adjacent.has('./terrain/lakeview.json'))
  assert.equal(prepareRelief(0, -6000, 80), undefined)
  for (const [i, [x, z]] of points.entries()) {
    assert.ok(Math.abs(elevation(x, z) - before[i]) < 0.0001)
    assert.ok(Math.abs(elevation(x - 0.001, z - 0.001) - elevation(x + 0.001, z + 0.001)) < 0.003)
  }
  const h = (x, z) => elevation(x, z) + 150
  assert.ok(Math.abs(h(517.75, -6112) - 78.6) < 0.6)
  assert.ok(Math.abs(h(-159, -6136) - 74.1) < 0.25)
  assert.ok(h(325, -5697) > 84 && h(325, -5697) < 87)
  for (const shot of portPhotos.filter((s) => s.onDeck)) {
    const b = arrivalDeck(shot)
    assert.ok(b, shot.id)
    assert.ok(b.surface(shot.x, shot.z) > elevation(shot.x, shot.z) + 1, shot.id)
  }
})

test('Lakeshore storefront signs, windows and collisions follow the mapped buildings', () => {
  const g = new Batch()
  const world = new World({ ...city, ...tile }, lakeshoreBuildings, true)
  lakeshore(g, world)
  assert.equal(lakeshoreBuildings.size, portShops.length + 1)
  const panels = new Set()
  for (let i = 3; i < g.colors.length; i += 4) {
    if (g.colors[i] === types.sign) panels.add(Math.round(g.colors[i - 3] * 255))
  }
  for (const [id, h, , signs] of portShops) {
    const b = tile.buildings.find((b) => b.id === id)
    assert.ok(b, String(id))
    assert.ok(world.blocked(...b.p[0], h - 0.3, 0.11), String(id))
    for (const sign of signs) {
      assert.ok(lakeshoreSigns[sign - 130], String(sign))
      assert.ok(panels.has(sign), String(sign))
    }
  }
  for (const sign of [128, 129]) assert.ok(panels.has(sign))
  for (const [x, z] of [
    [50.9, -6110.3],
    [178.1, -6103.9],
    [488.7, -6087.4],
    [118, -6106.6],
  ])
    assert.equal(world.blocked(x, z, 0, 1), false)
  assert.equal(world.blocked(517.75, -6113, 7, 0.2), true)
  assert.equal(world.blocked(517.75, -6113, 10, 0.2), false)
})

import { lakeSkyline } from '../src/lake-skyline.ts'
test('the marina looks across Lake Ontario toward the CN Tower at its projected bearing', () => {
  const g = lakeSkyline()
  const shot = portPhotos.find((s) => s.id === 'port-marina')
  const p = g.positions
  let top = 0
  for (let i = 3; i < p.length; i += 3) if (p[i + 1] > p[top + 1]) top = i
  const azimuth = Math.atan2(p[top] - shot.x, p[top + 2] - shot.z)
  assert.ok(Math.abs(azimuth - 1.84) < 0.002)
  assert.ok(Math.abs(azimuth - shot.yaw) < shot.fov * 0.25)
  assert.ok(p[top + 1] > 455 && p[top + 1] < 457)
  assert.ok(g.colors.every((v, i) => i % 4 !== 3 || v === types.horizon))
})
