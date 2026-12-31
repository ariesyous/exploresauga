import type { Scene } from '@babylonjs/core/scene.js'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import { random, type Building } from './world.ts'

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
  'CIBC',
  'SYMCOR',
  'E X C H A N G E',
  'SQUAREONE',
  'Robert Speck Pkwy',
  'SQUARE ONE',
  'HOLT RENFREW',
  'HARRY ROSEN',
  'FOOD DISTRICT',
  'Simons',
  'Walmart  ✳',
  'MiWay',
  'BURNHAMTHORPE',
  'ABSOLUTE WORLD',
  'P1',
  'P2',
  '1',
  '3',
  '7',
  '8',
  '9',
]

export function signage(scene: Scene) {
  return texture(scene, 'Ontario signage', 1024, 4096, (g) => {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [i, label] of labels.entries()) {
      g.save()
      g.translate(0, 128 * i)
      if (i >= 11 && i <= 14) {
        g.fillStyle = ['#932537', '#d3d1c9', '#151724', '#000000'][i - 11]
        g.fillRect(0, 0, 1024, 128)
        g.fillStyle = i === 12 ? '#142e41' : '#ffffff'
        g.font = 'bold 92px sans-serif'
        g.translate(512, 68)
        g.scale(872 / g.measureText(label).width, 1)
        g.fillText(label, 0, 0)
        g.restore()
        continue
      }
      if (i >= 16) {
        const digit = i >= 25
        g.fillStyle =
          ['#182731', '#26242a', '#18191c', '#49372e', '#264540', '#0754a1', '#de521d', '#19232d', '#33434c'][
            i - 16
          ] || (i < 27 ? '#15649f' : '#224653')
        g.fillRect(0, 0, 1024, 128)
        g.fillStyle = '#f8f7ef'
        g.font = i === 17 || i === 18 ? '86px serif' : i === 16 ? '105px sans-serif' : 'bold 99px sans-serif'
        g.translate(512, 69)
        g.scale((digit ? 88 : 894) / g.measureText(label).width, 1)
        g.fillText(label, 0, 0)
        g.restore()
        continue
      }
      g.fillStyle = i ? '#134482' : '#fafcff'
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

// Bake the silhouettes onto the ground once. The sharp, local depth map handles
// close objects. This layer keeps high-rise shadows visible across whole blocks.
export function blockShadows(scene: Scene, buildings: Building[]) {
  return texture(scene, 'city ground shadows', 2048, 2048, (ctx) => {
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 2048, 2048)
    ctx.scale(2048 / 2304, 2048 / 2304)
    ctx.translate(972, 1252)
    ctx.scale(1, -1)
    ctx.fillStyle = 'white'
    for (const { p, holes = [], height } of buildings) {
      const u = (height * 82) / 130,
        v = (height * 62) / 130
      ctx.beginPath()
      for (const ring of [p, ...holes]) {
        ctx.moveTo(ring[0][0] + u, ring[0][1] + v)
        for (const [x, z] of ring) ctx.lineTo(x + u, z + v)
        ctx.closePath()
      }
      ctx.fill('evenodd')
      // Use the same winding on every face so overlapping shadows add.
      ctx.beginPath()
      for (const ring of [p, ...holes])
        for (let i = 0; i < ring.length; i++) {
          const [x, z] = ring[i],
            [a, b] = ring[(i + 1) % ring.length]
          ctx.moveTo(x, z)
          if ((a - x) * v > (b - z) * u) ctx.lineTo(a, b)
          else ctx.lineTo(x + u, z + v)
          ctx.lineTo(a + u, b + v)
          if ((a - x) * v > (b - z) * u) ctx.lineTo(x + u, z + v)
          else ctx.lineTo(a, b)
          ctx.closePath()
        }
      ctx.fill()
    }
  })
}
