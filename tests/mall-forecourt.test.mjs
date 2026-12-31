import test from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { cityWorld } from '../src/city.ts'
import { Batch } from '../src/geometry.ts'
import { drape } from '../src/terrain.ts'
import { parking } from '../src/parking.ts'
import { precinct } from '../src/precinct.ts'
import { mallForecourt } from '../src/mall-forecourt.ts'
import { photos } from '../src/photos.ts'

const world = cityWorld(city),
  base = new Batch(),
  g = new Batch()
parking(world, () => base)
precinct(world, () => base)
const existing = new Set([...world.grid.values()].flat())
mallForecourt(world, () => g)
const added = [...new Set([...world.grid.values()].flat())].filter((o) => !existing.has(o))
const cars = added.filter((o) => o.height > 1.5 && o.height < 2)
const parked = [...existing].filter((o) => o.height === 1.72)
const centre = ({ p }) => p.reduce(([x, z], [u, v]) => [x + u / p.length, z + v / p.length], [0, 0])

// Separating-axis test for the oriented rectangles, including the long
// corners that a test at the centre of a parking space would miss.
function disjoint(a, b) {
  for (const { p } of [a, b])
    for (let i = 0; i < 2; i++) {
      const [x, z] = p[i],
        [u, v] = p[i + 1]
      const project = ([r, s]) => (r - x) * (v - z) - (s - z) * (u - x)
      const left = a.p.map(project),
        right = b.p.map(project)
      if (Math.min(...left) >= Math.max(...right) || Math.min(...right) >= Math.max(...left)) return true
    }
  return false
}

test('all three forecourts have occupied rows without intersecting the existing parked fleet', () => {
  const counts = [0, 0, 0]
  for (const [i, o] of cars.entries()) {
    const [x, z] = centre(o)
    counts[x < 200 ? 0 : x < 540 ? 1 : 2]++
    for (const other of [...cars.slice(0, i), ...parked]) {
      const [u, v] = other.p[0]
      if (Math.abs(x - u) < 8 && Math.abs(z - v) < 8)
        assert.ok(disjoint(o, other), 'overlap near ' + x + ', ' + z)
    }
  }
  assert.ok(counts[0] > 30 && counts[1] > 10 && counts[2] >= 6, counts.join(', '))
  drape(g)
  assert.ok(g.positions.every(Number.isFinite))
  assert.ok(g.indices.every((i) => i >= 0 && i < g.positions.length / 3))
})

test('the bridge aisle, Walmart drop-off and all affected footways remain passable', () => {
  const changes = cityWorld(city)
  changes.grid.clear()
  for (const o of added) changes.obstacle(o)
  for (const r of city.roads)
    for (let i = 1; i < r.p.length; i++) {
      const [x, z] = r.p[i - 1],
        [u, v] = r.p[i]
      if (Math.max(x, u) < 85 || Math.min(x, u) > 622 || Math.max(z, v) < 169 || Math.min(z, v) > 619)
        continue
      const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) * 3))
      for (let j = 0; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n
        assert.ok(!changes.blocked(a, b, 0, r.width <= 3 ? 0.31 : 0.97), r.kind + ' at ' + a + ', ' + b)
      }
    }
  for (const id of ['skybridge', 'walmart', 'food-district']) {
    const pose = photos.find((p) => p.id === id)
    for (const { x, z, yaw } of [pose, pose.landing].filter(Boolean)) {
      for (let t = 0; t <= 10; t += 0.25)
        assert.ok(!changes.blocked(x + t * Math.sin(yaw), z + t * Math.cos(yaw), 0, 0.32), id)
    }
  }
})
