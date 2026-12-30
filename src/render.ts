import { Engine } from '@babylonjs/core/Engines/engine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { Camera } from '@babylonjs/core/Cameras/camera.js'
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Color4 } from '@babylonjs/core/Maths/math.color.js'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import { RenderTargetTexture } from '@babylonjs/core/Materials/Textures/renderTargetTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import '@babylonjs/core/Meshes/thinInstanceMesh.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, sin, cos, tau, types } from './geometry.ts'
import { random, clamp, type Player, type World } from './world.ts'
import vertexSource from './city.vert?raw'
import fragmentSource from './city.frag?raw'

const depthFragment = `
precision highp float;
void main(){
  float z=gl_FragCoord.z*255.0;
  gl_FragColor=vec4(floor(z)/255.0,fract(z),0.,1.);
}`

export class View {
  engine: Engine
  scene: Scene
  camera: FreeCamera
  sun: FreeCamera
  mat: ShaderMaterial
  depth: ShaderMaterial
  shadow: RenderTargetTexture
  sky: Mesh
  casters: Mesh[] = []
  mobile: boolean
  reduced: boolean
  quality = 1
  distance = 4
  time = 0
  constructor(canvas: HTMLCanvasElement) {
    this.mobile = matchMedia('(pointer: coarse)').matches
    this.reduced = this.mobile
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    const scene = (this.scene = new Scene(this.engine))
    scene.clearColor = new Color4(0.68, 0.87, 1, 1)
    scene.skipPointerMovePicking = true
    const camera = (this.camera = new FreeCamera('follow', Vector3.Zero(), scene))
    camera.inputs.clear()
    camera.minZ = 0.17
    camera.maxZ = 2000
    scene.activeCamera = camera
    const sun = (this.sun = new FreeCamera('sunlight', new Vector3(-55, 90, 45), scene))
    sun.inputs.clear()
    sun.mode = Camera.ORTHOGRAPHIC_CAMERA
    sun.minZ = 1
    sun.maxZ = 300
    sun.orthoLeft = sun.orthoBottom = -33
    sun.orthoRight = sun.orthoTop = 33
    this.shadow = new RenderTargetTexture(
      'shadow',
      this.mobile ? 1024 : 2048,
      scene,
      false,
      true,
      0,
      false,
      Texture.NEAREST_SAMPLINGMODE,
    )
    this.shadow.activeCamera = sun
    this.shadow.clearColor = new Color4(1, 1, 1, 1)
    this.shadow.renderList = []
    scene.customRenderTargets.push(this.shadow)
    this.depth = new ShaderMaterial(
      'depth',
      scene,
      { vertexSource, fragmentSource: depthFragment },
      {
        attributes: ['position', 'color', 'uv'],
        uniforms: ['world', 'viewProjection', 'time'],
        defines: ['#define DEPTH_PASS'],
      },
    )
    this.depth.backFaceCulling = false
    this.mat = new ShaderMaterial(
      'sauga',
      scene,
      { vertexSource, fragmentSource },
      {
        attributes: ['position', 'color', 'uv'],
        uniforms: ['world', 'viewProjection', 'sunVP', 'eye', 'time', 'shadowPixel'],
        samplers: ['shadowMap'],
      },
    )
    this.mat.backFaceCulling = false
    this.mat.setTexture('shadowMap', this.shadow)
    this.mat.setFloat('shadowPixel', 1 / this.shadow.getSize().width)
    this.sky = this.atmosphere()
    this.resize()
  }
  mesh(batch: Batch, name: string, casts = true) {
    const m = batch.mesh(name, this.scene, this.mat)
    if (casts) {
      this.shadow.setMaterialForRendering(m, this.depth)
      this.casters.push(m)
    }
    return m
  }
  atmosphere() {
    const g = new Batch(),
      r = random(23454)
    g.ball(0, 0, 0, 1440, 1440, 1440, 0xffffff, 26, 14, types.sky)
    for (let i = 0; i < 44; i++) {
      const t = (i / 44) * tau
      const x = sin(t) * 780,
        z = cos(t) * 780,
        y = 44 + r() * 310
      const s = 18 + r() * 35
      for (let j = 0; j < 6; j++) {
        const w = (j - 2.5) * s * 0.84
        const h = s * (0.35 + 0.75 * r()) * (1 - Math.abs(j - 2.5) / 5)
        g.ball(x + w * cos(t), y + h * 0.34, z - w * sin(t), s * 1.15, h, s * 0.93, 0xffffff, 8, 5, types.cloud)
      }
    }
    const mesh = this.mesh(g, 'sky', false)
    mesh.alwaysSelectAsActiveMesh = true
    return mesh
  }
  resize() {
    const ratio = innerWidth / innerHeight
    const resolution = this.reduced ? 1024 : 2048
    if (this.shadow.getSize().width !== resolution) {
      this.shadow.resize(resolution)
      this.mat.setFloat('shadowPixel', 1 / resolution)
    }
    const max = (this.reduced ? 1.05 : 2.5) * 1e6
    const scale =
      Math.min(devicePixelRatio || 1, Math.sqrt(max / (innerWidth * innerHeight)), this.mobile ? 1.6 : 2) *
      this.quality
    this.engine.setSize(Math.round(innerWidth * scale), Math.round(innerHeight * scale))
    this.camera.fov = clamp(1.34 + (1.18 - ratio) * 0.46, 1.335, 1.67)
  }
  update(p: Player, w: World, dt: number, animate: boolean) {
    const cam = this.camera,
      pos = cam.position,
      sun = this.sun
    if (animate) this.time += dt
    const dist = (p.mode === 0 ? 4.15 : 5.1) * (innerHeight > innerWidth ? 1.06 : 1)
    const aim = 1.35
    const dx = -sin(p.yaw) * cos(p.pitch),
      dz = -cos(p.yaw) * cos(p.pitch),
      dy = sin(p.pitch)
    let safe = dist
    for (let d = 0.35; d < dist + 0.2; d += 0.18) {
      if (w.blocked(p.x + dx * d, p.z + dz * d, aim + dy * d, 0.12)) {
        safe = Math.max(0.34, d - 0.3)
        break
      }
    }
    this.distance = Math.min(safe, this.distance + (safe - this.distance) * (1 - Math.exp(-dt * 10)))
    const reach = this.distance
    // Frame the character below the horizon and stay on the player's side of walls.
    pos.set(p.x + dx * reach, Math.max(0.35, aim + dy * reach + 0.64), p.z + dz * reach)
    cam.rotation.set(p.pitch, p.yaw, 0)
    this.sky.position.copyFrom(pos)
    this.sky.rotation.y = this.time * 0.0018
    const center = new Vector3(Math.round(p.x / 3) * 3, 0, Math.round(p.z / 3) * 3)
    sun.position.set(center.x - 82, 130, center.z - 62)
    sun.setTarget(center)
    this.mat.setMatrix('sunVP', sun.getViewMatrix().multiply(sun.getProjectionMatrix()))
    this.mat.setVector3('eye', pos)
    this.mat.setFloat('time', this.time)
    this.depth.setFloat('time', this.time)
    const nearby = this.shadow.renderList!
    nearby.length = 0
    for (const mesh of this.casters) {
      if (!mesh.isEnabled()) continue
      const b = mesh.getBoundingInfo().boundingSphere
      if (
        Math.abs(b.centerWorld.x - p.x) < 62 + b.radiusWorld &&
        Math.abs(b.centerWorld.z - p.z) < 62 + b.radiusWorld
      )
        nearby.push(mesh)
    }
  }
}
