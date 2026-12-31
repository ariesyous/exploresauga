import test from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { Batch, types } from '../src/geometry.ts'
import { drape } from '../src/terrain.ts'
import { horizonBlocks } from '../src/distant-blocks.ts'
import { skyline } from '../src/skyline.ts'
import { distantTowers } from '../src/landmarks.ts'

test('distant views retain condo towers mapped as parts, without duplicating the Absolute pair', () => {
  const g = new Batch()
  const near = skyline(city)
  const towers = (...ids) => near.buildings.filter((b) => ids.includes(b.id))
  horizonBlocks(g, towers(55970881, 55970894))
  assert.equal(g.indices.length, 0)
  for (const b of towers(76584392, 76584398, 75653927, 75653931, 75653924, 47232157, 76584386)) {
    const first = g.positions.length
    assert.equal(b.kind, 'part')
    horizonBlocks(g, [b])
    assert.ok(g.positions.length > first)
    assert.ok(g.colors.every((v, i) => i % 4 !== 3 || v === types.silhouette))
    const ys = g.positions.slice(first).filter((_, i) => i % 3 === 1)
    assert.ok(Math.abs(Math.max(...ys) - b.height) < 5)
  }
  const glass = new Batch()
  horizonBlocks(glass, towers(31786649, 31786650, 31786651, 31786652, 31786653))
  assert.equal(glass.foundations.length, 5)
  assert.ok(glass.colors.every((v, i) => i % 4 !== 3 || v === types.distantOffice))
})

test('both distant Absolute crowns sit at the turning sections of the full towers', () => {
  const g = new Batch()
  distantTowers(g)
  assert.equal(g.foundations.length, 2)
  for (const { first, end, x, z } of g.foundations) {
    const h = x === 948 ? 175.6 : 157.9
    const top = g.positions.slice(first, end).filter((_, i) => i % 3 === 1)
    assert.ok(top.some((y) => Math.abs(y - (h - 6.5)) < 0.01))
    assert.ok(Math.abs(Math.max(...top) - h) < 0.15)
    assert.ok(first < end && Number.isFinite(z))
  }
  drape(g, g.indices.length)
  assert.ok(g.positions.every(Number.isFinite))
  assert.ok(g.indices.every((i) => i >= 0 && i < g.positions.length / 3))
})
