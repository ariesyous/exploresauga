import test from 'node:test'
import assert from 'node:assert/strict'
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { solidMesh } from '../src/mesh.ts'
import { Batch, types } from '../src/geometry.ts'
import { drape } from '../src/terrain.ts'

test('Babylon receives the local floor height for every wall and distant skyline vertex', () => {
  const engine = new NullEngine()
  const scene = new Scene(engine)
  try {
    for (const kind of [types.house, types.storefront, types.masonry, types.silhouette]) {
      const batch = new Batch()
      batch.polygon(
        {
          p: [
            [-4256, 3902],
            [-4238, 3902],
            [-4238, 3911],
            [-4256, 3911],
          ],
        },
        10.35,
        0xbb8870,
        kind,
        0,
      )
      const localY = batch.positions.filter((_, i) => i % 3 === 1)
      const mesh = solidMesh('test facade', drape(batch, 0, () => 42).take(), scene, null)
      const above = mesh.getVerticesData('aboveGround')
      assert.ok(above, 'A missing height attribute makes windows and upper floors read as the foundation')
      assert.equal(above.length, mesh.getTotalVertices())
      assert.deepEqual(above, new Float32Array(localY))
      const world = mesh.getVerticesData('position')
      assert.ok(Math.abs(world[1] - 52.35) < 0.001)
      if (kind !== types.silhouette) {
        const uv = mesh.getVerticesData('uv')
        assert.ok(uv.every(Number.isInteger))
        assert.ok(Math.max(...uv) >= 3)
      }
    }
  } finally {
    scene.dispose()
    engine.dispose()
  }
})
