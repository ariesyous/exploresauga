import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DistrictLife } from '../src/district-life.ts'
import { modelTile, tileKey } from '../src/district.ts'
import { cityWorld } from '../src/city.ts'
import { Stream } from '../src/stream.ts'
import { sites } from '../src/sites.ts'
import { Player } from '../src/world.ts'

const read = (path) => JSON.parse(readFileSync(new URL('../public/' + path, import.meta.url)))
const index = read('districts/index.json')
const world = cityWorld(read('city.json'))
const stream = new Stream(index, world, null)

// Stand-ins for the meshes, so the cast can move without a graphics card.
const stage = (reduced) => {
  const cast = []
  const mesh = (_, name) => {
    const m = {
      name,
      on: false,
      position: { x: 0, y: 0, z: 0, set: (x, y, z) => Object.assign(m.position, { x, y, z }) },
      rotation: { set: (x, y, z) => Object.assign(m.rotation, { x, y, z }) },
      setEnabled: (on) => (m.on = on),
      isEnabled: () => m.on,
    }
    cast.push(m)
    return m
  }
  return { cast, view: { reduced, mesh } }
}

for (const id of ['streetsville', 'port', 'meadowvale-town', 'malton'])
  test(`cars and people keep to the streets around ${id}`, () => {
    const site = sites.find((s) => s.id === id)
    stream.tiles.clear()
    for (const a of [-400, 0, 400])
      for (const b of [-400, 0, 400]) {
        const key = tileKey(site.x + a, site.z + b)
        if (index.tiles.includes(key) && !stream.tiles.has(key))
          stream.tiles.set(key, modelTile(key, read('districts/' + key + '.json'), index, world))
      }
    const { cast, view } = stage(false)
    const life = new DistrictLife(view, stream)
    const p = Object.assign(new Player(), { x: site.x, z: site.z, mode: 0 })
    let seen = 0,
      frames = 0,
      inside = 0,
      moved = 0
    let last = new Map()
    for (let t = 0; t < 50; t += 1 / 30) {
      life.update(p, 1 / 30, true)
      if (t < 2) continue
      const now = new Map()
      for (const m of cast) {
        if (!m.on) continue
        const { x, z, y } = m.position
        assert.ok([x, y, z, m.rotation.y].every(Number.isFinite))
        now.set(m, [x, z])
        const before = last.get(m)
        if (before) {
          const d = Math.hypot(x - before[0], z - before[1])
          moved += d
        }
        seen++
        if (m.name === 'traffic' && stream.blocked(x, z, 1, 0.2)) inside++
      }
      last = now
      frames++
    }
    assert.ok(cast.length === 30)
    assert.ok(seen / frames > 12, `${(seen / frames).toFixed(1)} on the street`)
    assert.ok(moved > 2000, `${Math.round(moved)} m travelled`)
    assert.ok(inside / seen < 0.02, `${inside} of ${seen} through a wall`)
    life.update(p, 1 / 30, false)
    assert.ok(cast.every((m) => !m.on))
  })

test('a car waits for the player instead of driving through', () => {
  const { cast, view } = stage(true)
  const life = new DistrictLife(view, stream)
  const site = sites.find((s) => s.id === 'malton')
  const p = Object.assign(new Player(), { x: site.x, z: site.z, mode: 0 })
  for (let t = 0; t < 6; t += 1 / 30) life.update(p, 1 / 30, true)
  const car = cast.find((m) => m.on && m.name === 'traffic')
  assert.ok(car)
  const angle = car.rotation.y
  p.x = car.position.x + Math.sin(angle) * 22
  p.z = car.position.z + Math.cos(angle) * 22
  let closest = Infinity
  for (let t = 0; t < 8; t += 1 / 30) {
    life.update(p, 1 / 30, true)
    if (car.on) closest = Math.min(closest, Math.hypot(car.position.x - p.x, car.position.z - p.z))
  }
  assert.ok(closest > 2.6, `stopped ${closest.toFixed(1)} m away`)
})
