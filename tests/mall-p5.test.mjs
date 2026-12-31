import test from 'node:test'
import assert from 'node:assert/strict'
import { cityWorld } from '../src/city.ts'
import { mall } from '../src/mall.ts'
import { Batch, types } from '../src/geometry.ts'
import { drape, elevation } from '../src/terrain.ts'
import { mallArrivals } from '../src/photos.ts'
import { Player } from '../src/world.ts'
import city from '../public/city.json' with { type: 'json' }

const world = cityWorld(city)
const opaque = new Batch(),
  glass = new Batch()
mall(opaque, world, glass)
const xAt = (z) => 193.3 - ((z - 346.6) * 0.5) / 77.9

test('Square One map shortcuts land on clear approaches and line up with both P5 travel lanes', () => {
  for (const pose of mallArrivals) {
    const driver = pose.id.startsWith('p5-')
    const target = driver ? 111 : 8
    const p = Object.assign(new Player(), pose, { mode: driver ? 3 : 0, facing: pose.yaw })
    for (let i = 0; i < 720 && Math.hypot(p.x - pose.x, p.z - pose.z) < target; i++) {
      assert.ok(p.step(1 / 60, 0, 1, world) > 0, pose.id)
      if (driver && p.z > 346.6 && p.z < 424.5) assert.ok(Math.abs(p.x - xAt(p.z)) < 1.6, pose.id)
    }
    assert.ok(Math.hypot(p.x - pose.x, p.z - pose.z) >= target, pose.id)
  }
})

test('a car can drive the P5 connection under Square One from either entrance', () => {
  for (const s of [-1, 1]) {
    const start = s === 1 ? 339.6 : 430.9
    const end = s === 1 ? 429.64 : 340.4
    const x = xAt(start) + s * 1.358
    const facing = Math.atan2(xAt(end) - xAt(start), end - start)
    const car = Object.assign(new Player(), { mode: 3, x, z: start, facing, yaw: facing })
    for (let i = 0; i < 600 && s * (end - car.z) > 0; i++) {
      const travel = car.step(1 / 60, 0, 1, world)
      assert.ok(travel > 0, `obstruction at x=${car.x.toFixed(2)}, z=${car.z.toFixed(2)}`)
      assert.ok(Math.abs(car.ground - elevation(car.x, car.z)) < 0.001)
      if (car.z > 346.6 && car.z < 424.5) assert.ok(world.onRoad(car.x, car.z))
    }
    assert.ok(s * (car.z - end) >= 0, 'exited on the opposite side')
  }
})

test('the P5 floor is open while its walls and the upper shop level stay solid', () => {
  for (let z = 347; z <= 424; z += 0.5) {
    const x = xAt(z)
    for (const a of [-2.94, 0, 2.94]) assert.equal(world.blocked(x + a, z, 0, 1), false)
    assert.ok(world.blocked(x, z, 5.1, 0.22), 'floor above ' + z)
    for (const s of [-1, 1]) assert.ok(world.blocked(x + s * 6.11, z, 0, 0.12), 'wall ' + s + ' at ' + z)
  }
  // Geometry should agree with the collider. Intersect a horizontal eye-level
  // ray at regular stations along the road, including faces without centre
  // vertices such as the ends of long polygon extrusions.
  let paint = 0
  for (const g of [opaque, glass]) {
    drape(g)
    const { positions: v, indices: idx } = g
    assert.ok(v.every(Number.isFinite))
    assert.ok(g.foundations.every((f, i, a) => !i || a[i - 1].end <= f.first))
    for (let i = 0; i < idx.length; i += 3) {
      const a = 3 * idx[i],
        b = 3 * idx[i + 1],
        c = 3 * idx[i + 2]
      const l = Math.min(v[a], v[b], v[c]),
        r = Math.max(v[a], v[b], v[c])
      if (l > 195 || r < 191) continue
      const bottom = Math.min(v[a + 2], v[b + 2], v[c + 2]),
        top = Math.max(v[a + 2], v[b + 2], v[c + 2])
      if (top < 345 || bottom > 426) continue
      if (g.colors[4 * idx[i] + 3] === types.road) paint++
      if (Math.min(v[a + 1], v[b + 1], v[c + 1]) > 6.7 || Math.max(v[a + 1], v[b + 1], v[c + 1]) < 4) continue
      for (let z = Math.max(345, Math.ceil(bottom * 4) / 4); z <= Math.min(top, 426); z += 0.25) {
        const x = xAt(z),
          y = elevation(x, z) + 1.65
        // Signed distances along the horizontal normal to the triangle,
        // projected into the z/y plane of a lateral ray.
        const denom =
          (v[b + 1] - v[c + 1]) * (v[a + 2] - v[c + 2]) + (v[c + 2] - v[b + 2]) * (v[a + 1] - v[c + 1])
        if (Math.abs(denom) < 1e-8) continue
        const u = ((v[b + 1] - v[c + 1]) * (z - v[c + 2]) + (v[c + 2] - v[b + 2]) * (y - v[c + 1])) / denom
        const w = ((v[c + 1] - v[a + 1]) * (z - v[c + 2]) + (v[a + 2] - v[c + 2]) * (y - v[c + 1])) / denom
        if (u < 0 || w < 0 || u + w > 1) continue
        const hit = u * v[a] + w * v[b] + (1 - u - w) * v[c]
        assert.ok(Math.abs(hit - x) > 3.6, `unregistered obstruction at ${hit.toFixed(2)}, ${z}`)
      }
    }
  }
  assert.ok(paint > 0)
})
