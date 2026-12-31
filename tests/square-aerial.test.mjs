import test from 'node:test'
import assert from 'node:assert/strict'
import { CityScene } from '../src/city.ts'
import { photos } from '../src/photos.ts'
import { walkingPose } from '../src/region-photos.ts'

test('Leaving the 2022 aerial restores the Exchange towers and their shadows, even at the same position', () => {
  const shot = photos.find((p) => p.id === 'square-aerial')
  const entrance = photos.find((p) => p.id === 'entrance-3')
  for (const key of ['x', 'z', 'yaw', 'pitch']) assert.equal(walkingPose(shot)[key], entrance[key])
  const mesh = () => ({
    setEnabled(state) {
      this.active = state
    },
    freezeWorldMatrix() {},
  })
  const exchange = mesh()
  let count = 0
  const scene = Object.assign(Object.create(CityScene.prototype), {
    built: true,
    actors: [],
    aerial2022: false,
    exchange,
    groups: [{ mesh: exchange, x: 360, z: 38, radius: 119 }],
    view: {
      reduced: false,
      mesh(g) {
        count++
        assert.ok(g.indices.length > 0 && g.positions.every(Number.isFinite))
        return mesh()
      },
      mat: {
        setFloat(name, value) {
          assert.equal(name, 'exchangeConstruction')
          this.value = value
        },
      },
      shadow: { resetRefreshCounter() {} },
    },
  })
  for (const historical of [true, false, true, false]) {
    scene.update(shot.x, shot.z, 0, shot.flyHeight, true, historical)
    assert.equal(scene.works.active, historical)
    assert.equal(scene.view.mat.value, Number(historical))
    assert.equal(exchange.active, !historical)
  }
  assert.equal(count, 1)
})
