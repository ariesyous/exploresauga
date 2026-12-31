import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { decodeTerrain, readBaseTerrain } from '../src/regional-terrain.ts'
import { elevation, expandTerrain } from '../src/terrain.ts'
import fallback from '../public/districts/relief.json' with { type: 'json' }

const file = readFileSync('public/districts/terrain16.bin')
const h = (x, z) => elevation(x, z) + 150

test('16 m region resolves the Credit River bluff, keeps the lake level and meets City Centre', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, './districts/terrain16.bin')
    return new Response(file)
  })
  const central = h(430, -192)
  const grid = await readBaseTerrain()
  assert.equal(grid.step, 16)
  assert.equal(grid.values.length, 1729 ** 2)
  expandTerrain(grid)
  assert.equal(h(430, -192), central)
  assert.ok(Math.abs(h(-3920, -688) - 128.16) < 0.01)
  assert.ok(Math.abs(h(-4016, -688) - 106.85) < 0.01)
  assert.ok(Math.abs(h(-1600, 3824) - 175.28) < 0.01)
  assert.ok(Math.abs(h(0, -7750) - 74.1) < 0.01)
})

test('invalid or unavailable packed terrain falls back to the lighter grid', async (t) => {
  const raw = new Uint8Array(gunzipSync(file))
  assert.throws(() => decodeTerrain(new ArrayBuffer(0)), /format/)
  assert.throws(() => decodeTerrain(raw.buffer.slice(0, -2)), /extent/)
  raw[17] = 127
  assert.throws(() => decodeTerrain(raw.buffer), /elevation/)
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url)
    if (url.endsWith('bin')) return new Response('', { status: 503 })
    return Response.json(fallback)
  })
  t.mock.method(console, 'warn', () => {})
  const grid = await readBaseTerrain()
  assert.equal(grid.step, 48)
  assert.deepEqual(requests, ['./districts/terrain16.bin', './districts/relief.json'])
  expandTerrain(grid)
  assert.ok(Math.abs(h(-3920, -688) - 120.81) < 0.01)
})

test('terminal roofs, hangars and subsurface returns do not reshape the Pearson apron', () => {
  for (const grid of [decodeTerrain(new Uint8Array(gunzipSync(file)).buffer), fallback]) {
    expandTerrain(grid)
    for (const [x, z] of [
      [9584, 4816],
      [9408, 5792],
      [8016, 5264],
      [10192, 5824],
    ]) {
      const pavement = h(x, z)
      assert.ok(pavement > 164 && pavement < 173, `${x}, ${z} returned ${pavement}`)
      for (const [u, v] of [
        [16, 0],
        [0, 16],
        [-16, 0],
        [0, -16],
      ])
        assert.ok(Math.abs(h(x + u, z + v) - pavement) < 1.75)
    }
  }
})
