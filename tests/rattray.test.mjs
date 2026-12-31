import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Batch } from '../src/geometry.ts'
import { advanceDeck, deckAt } from '../src/bridges.ts'
import { Player, World, arrivalDeck } from '../src/world.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { elevation, expandTerrain, installTerrain } from '../src/terrain.ts'
import { jackDarling, jackDarlingBuildings } from '../src/rattray-park.ts'
import { rattrayRoad } from '../src/rattray-bridges.ts'
import { rattrayPhotos } from '../src/rattray-photos.ts'
import survey from '../src/rattray-survey.json' with { type: 'json' }
import city from '../public/city.json' with { type: 'json' }

const read = (path) => readFileSync(new URL('../public/' + path, import.meta.url))
const tile = (name) => JSON.parse(read('districts/' + name + '.json'))
expandTerrain(decodeTerrain(Uint8Array.from(gunzipSync(read('districts/terrain16.bin'))).buffer))
for (const id of ['rattray', 'clarkson']) installTerrain(id, JSON.parse(read('terrain/' + id + '.json')))

test('Rattray boardwalks meet the path, follow the creek banks and transfer at both trail junctions', () => {
  const branches = ['Shingle bar trail', 'Green Glade Trail']
  for (const { name, points } of survey) {
    const [x, z] = points[1]
    const b = deckAt(x, z, name)
    assert.ok(b, name)
    const half = b.half + b.ramp
    // Both directions including a walker coming onto the side route
    // from a different deck instead of entering from bare ground.
    for (const sense of [-1, 1]) {
      const at = (d) => b.local(0, (d - half) * sense)
      const start = at(-0.21)
      let crossing = deckAt(...start)
      let h = crossing?.surface(...start) ?? elevation(...start)
      for (let d = 0; d <= 2 * half + 0.12; d += 0.2) {
        const p = at(d)
        const step = advanceDeck(crossing, ...p, 0.26)
        assert.notEqual(step, false, name)
        if (d > 0.45 && d < 2 * half - 0.45) assert.equal(step, b, name)
        const next = step?.surface(...p) ?? elevation(...p)
        assert.ok(Math.abs(next - h) < 0.09, name + ' height change at ' + p)
        crossing = step
        h = next
      }
      const exit = advanceDeck(crossing, ...at(2 * half + 0.22), 0.26)
      if (sense === 1 && branches.includes(name)) assert.ok(exit && exit !== b, name)
      else assert.equal(exit, undefined, name)
    }
    if (name === 'Knoll Trail') {
      for (let i = 1; i < points.length; i++) {
        const [x, z, h] = points[i - 1],
          [u, v, k] = points[i]
        assert.ok(Math.abs(k - h) / Math.hypot(u - x, v - z) <= 0.0691)
      }
    }
  }
})

test('The marsh loop and east trail carry walkers above the wetland and reject cars', () => {
  const world = new World(
    { ...city, ...tile('-4_-8'), bounds: [-5000, -8000, -2900, -6800] },
    undefined,
    true,
  )
  for (const id of ['rattray', 'rattray-east']) {
    const shot = rattrayPhotos.find((p) => p.id === id)
    const bridge = arrivalDeck(shot)
    const player = Object.assign(new Player(), shot, { mode: 0, bridge })
    assert.ok(player.ground - elevation(shot.x, shot.z) > 0.45)
    assert.ok(!player.canPark(shot.x, shot.z, shot.yaw, world))
    for (let i = 0; i < 280; i++) player.step(1 / 60, 0, 1, world)
    assert.equal(player.bridge, bridge)
    assert.ok(player.distance > 6, id)
  }
  // Do not render a second concrete path underneath the surveyed timber.
  for (const key of ['-5_-8', '-4_-8', '-5_-6', '-4_-6', '-4_-7', '-2_-7']) {
    for (const road of tile(key).roads.filter(rattrayRoad)) {
      for (let i = 1; i < road.p.length; i++) {
        const [x, z] = road.p[i - 1],
          [u, v] = road.p[i]
        assert.ok(deckAt((x + u) * 0.5, (z + v) * 0.5), key + ' ' + x + ',' + z)
      }
    }
  }
})

test('Lake and rail profiles remain separate, and vehicles can pass under the Jack Darling ambulance bay', () => {
  assert.ok(Math.abs(elevation(-3816, -7512) + 150 - 74.27) < 0.07)
  assert.ok(Math.abs(elevation(-3700, -7700) + 150 - 74.1) < 0.02)
  assert.ok(Math.abs(elevation(-2397, -5827) + 150 - 90.42) < 0.26)
  const world = new World(
    { ...city, ...tile('-4_-7'), bounds: [-5000, -8000, -2900, -4900] },
    jackDarlingBuildings,
    true,
  )
  jackDarling(new Batch(), world)
  const player = new Player()
  for (let i = -12; i <= 12; i++) {
    const x = -3260.25 + 0.061 * i,
      z = -6361.25 + i
    assert.ok(player.canPark(x, z, 0.061, world))
    if (Math.abs(i) < 5) assert.ok(world.blocked(x, z, 4.7, 0.2))
  }
  assert.ok(world.blocked(-3271, -6358, 0, 0.3))
  assert.ok(world.blocked(-3053, -6913, 0, 0.3))
})
