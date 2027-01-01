import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { clock, Drive, heading, loadBest, medal, medals, routes, target } from '../src/drives.ts'
import { modelTile, tileKey } from '../src/district.ts'
import { decodeTerrain } from '../src/regional-terrain.ts'
import { expandTerrain, installTerrain } from '../src/terrain.ts'
import { cityWorld } from '../src/city.ts'
import { Stream } from '../src/stream.ts'
import { Player } from '../src/world.ts'

const read = (path) => JSON.parse(readFileSync(new URL('../public/' + path, import.meta.url)))
const raw = gunzipSync(readFileSync(new URL('../public/districts/terrain16.bin', import.meta.url)))
expandTerrain(decodeTerrain(new Uint8Array(raw).buffer))
for (const name of ['cooksville', 'port', 'streetsville', 'meadowvale', 'utm', 'lakeview', 'erin'])
  installTerrain(name, read('terrain/' + name + '.json'))
const index = read('districts/index.json')
const world = cityWorld(read('city.json'))
const stream = new Stream(index, world, null)
function load(route) {
  stream.tiles.clear()
  for (const [x, z] of route.line)
    for (const a of [-60, 60])
      for (const b of [-60, 60]) {
        const key = tileKey(x + a, z + b)
        if (index.tiles.includes(key) && !stream.tiles.has(key))
          stream.tiles.set(key, modelTile(key, read('districts/' + key + '.json'), index, world))
      }
}

// Look ahead along the line, slow for bends and steer at it. A patient but
// ordinary driver, using the same keys and physics as the player.
function autopilot(route, limit) {
  const p = new Player()
  const lengths = route.line
    .slice(1)
    .map(([x, z], i) => Math.hypot(x - route.line[i][0], z - route.line[i][1]))
  const at = (d) => {
    let i = 0
    while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++]
    const t = Math.min(1, d / (lengths[i] || 1)),
      [a, b] = route.line[i],
      [x, z] = route.line[i + 1]
    return [a + (x - a) * t, b + (z - b) * t]
  }
  ;[p.x, p.z] = route.line[0]
  p.facing = p.yaw = route.yaw
  const drive = new Drive(route)
  const turn = (from, [x, z]) => {
    const a = Math.atan2(x - p.x, z - p.z) - from
    return Math.atan2(Math.sin(a), Math.cos(a))
  }
  let along = 0
  const dt = 1 / 60
  while (!drive.finished && drive.time < limit) {
    while (
      along < route.metres &&
      Math.hypot(at(along)[0] - p.x, at(along)[1] - p.z) >
        Math.hypot(at(along + 1)[0] - p.x, at(along + 1)[1] - p.z)
    )
      along++
    const aim = turn(p.facing, at(along + 5 + p.speed * 0.45))
    let fastest = 22
    for (let d = 6; d < 62; d += 7) {
      const a = at(along + d),
        b = at(along + d + 7),
        c = at(along + d + 14)
      const u = Math.atan2(b[0] - a[0], b[1] - a[1]),
        v = Math.atan2(c[0] - b[0], c[1] - b[1])
      const bend = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / 7
      fastest = Math.min(fastest, Math.sqrt(3.4 / Math.max(bend, 0.005) + 2 * 5 * Math.max(0, d - 6)))
    }
    p.step(
      dt,
      Math.max(-1, Math.min(1, aim * 3.2)),
      p.speed < fastest ? 1 : p.speed > fastest + 1 ? -1 : 0,
      world,
    )
    drive.step(p, dt)
  }
  return drive
}

for (const route of routes)
  test(`${route.name} is clear for a car from end to end and can win gold`, () => {
    load(route)
    const p = new Player()
    for (let i = 1; i < route.line.length; i++) {
      const [a, b] = route.line[i - 1],
        [c, d] = route.line[i]
      const length = Math.hypot(c - a, d - b)
      assert.ok(length < 700, 'a gap in the plotted line')
      assert.ok(stream.inside(c, d))
    }
    assert.ok(p.canPark(...route.line[0], route.yaw, world))
    const drive = autopilot(route, target(route, medals.at(-1).kmh))
    assert.ok(drive.finished, `stopped before gate ${drive.gate + 1} of ${route.gates.length}`)
    assert.equal(
      medal(route, drive.time)?.name,
      'Gold',
      clock(drive.time) + ' against ' + clock(target(route, medals[0].kmh)),
    )
  })

test('the clock waits for the car, gates count in order and a reset returns to the last one', () => {
  const route = routes[0],
    drive = new Drive(route),
    p = new Player()
  assert.ok(!drive.step(p, 1))
  assert.equal(drive.time, 0)
  p.speed = 10
  ;[p.x, p.z] = route.gates[1]
  assert.ok(!drive.step(p, 1), 'the second gate does not count before the first')
  assert.equal(drive.time, 1)
  ;[p.x, p.z] = route.gates[0]
  assert.ok(drive.step(p, 1))
  assert.equal(drive.gate, 1)
  const { x, z, yaw } = drive.resume()
  assert.deepEqual([x, z], route.gates[0])
  assert.equal(yaw, heading(route, route.gates[0]))
  assert.ok(p.canPark(x, z, yaw, world))
})

test('times are readable and corrupt records are ignored', () => {
  assert.equal(clock(0), '0:00.0')
  assert.equal(clock(61.26), '1:01.2')
  assert.equal(clock(59.96), '0:59.9')
  assert.deepEqual(loadBest('{"go":812.4,"centre":-3,"lakeshore":"1","old":5}'), { go: 812.4 })
  assert.deepEqual(loadBest('nonsense'), {})
  assert.deepEqual(loadBest(null), {})
  for (const r of routes) assert.equal(medal(r, target(r, 20)), undefined)
})
