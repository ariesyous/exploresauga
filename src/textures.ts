import type { Scene } from '@babylonjs/core/scene.js'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { random } from './world.ts'

function texture(
  scene: Scene,
  name: string,
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const tex = new DynamicTexture(name, { width: w, height: h }, scene, true, Texture.TRILINEAR_SAMPLINGMODE)
  paint(tex.getContext() as CanvasRenderingContext2D)
  tex.wrapU = tex.wrapV = Texture.CLAMP_ADDRESSMODE
  tex.update(true)
  return tex
}

// A group of small interleaved sprays of leaves. Instances form a 3D canopy around individual limbs.
export function leaves(scene: Scene) {
  return texture(scene, 'leaf clusters', 512, 512, (g) => {
    const r = random(8)
    for (let i = 0; i < 110; i++) {
      const t = i * 2.4,
        radius = 191 * Math.sqrt(r())
      const x = 256 + Math.cos(t) * radius,
        y = 249 + Math.sin(t) * radius
      const value = 98 + 72 * r() + (350 - y) * 0.18
      for (let j = 0; j < 37; j++) {
        const a = 6.28 * r(),
          d = 53 * Math.sqrt(r())
        const v = Math.round(value + 63 * (r() - 0.5))
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
        g.beginPath()
        g.ellipse(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          3 + r() * 6,
          1.5 + r() * 3.5,
          r() * 3.14,
          0,
          6.283,
        )
        g.fill()
      }
    }
  })
}

export const labels = [
  'SAUGA',
  'Sussex Gate',
  'Hurontario St',
  'Burnhamthorpe Rd W',
  'Kariya Dr',
  'Duke of York Blvd',
  'City Centre Dr',
  'Confederation Pkwy',
  'Absolute Ave',
  'Square One Dr',
  'Living Arts Dr',
  'Prince of Wales Dr',
  'Rathburn Rd W',
  'Webb Dr',
  'Mississauga Valley Blvd',
  'Robert Speck Pkwy',
]

export function signage(scene: Scene) {
  return texture(scene, 'Ontario signage', 1024, 2048, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [i, label] of labels.entries()) {
      g.save()
      g.translate(0, 128 * i)
      g.fillStyle = i ? '#086148' : '#fafcff'
      g.fillRect(0, 0, 1024, 128)
      g.fillStyle = g.strokeStyle = i ? '#ffffff' : '#143983'
      g.lineWidth = i ? 4 : 7
      g.strokeRect(7, 5, 1010, 118)
      if (!i) {
        g.font = 'bold 25px sans-serif'
        g.fillText('ONTARIO', 512, 22)
        g.scale(2.8, 0.74)
        g.font = 'bold 93px monospace'
        g.fillText(label, 183, 93)
      } else {
        g.font = 'bold 92px sans-serif'
        g.fillText(label, 512, 66, 963)
      }
      g.restore()
    }
  })
}
