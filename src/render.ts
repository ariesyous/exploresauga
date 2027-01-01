import { lakeSkyline } from './lake-skyline.ts'
import { Engine } from '@babylonjs/core/Engines/engine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { Camera } from '@babylonjs/core/Cameras/camera.js'
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { Color4 } from '@babylonjs/core/Maths/math.color.js'
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import { RenderTargetTexture } from '@babylonjs/core/Materials/Textures/renderTargetTexture.js'
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js'
import '@babylonjs/core/Meshes/thinInstanceMesh.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, coarseFirst, sin, cos, types, type Solid } from './geometry.ts'
import { solidMesh } from './mesh.ts'
import { light, type Mood } from './mood.ts'
import { clamp, type Player, type World } from './world.ts'
import { elevation, surfaceHeight } from './terrain.ts'
import type { Part } from './tile-build.ts'
import { leaves, signage, localSigns } from './textures.ts'
import vertexSource from './city.vert?raw'
import fragmentSource from './city.frag?raw'

const depthFragment = `
precision highp float;
varying vec4 vCol;
varying vec2 tex;
uniform sampler2D foliage;
void main(){
  if (abs(vCol.a-16.)<.5 && texture2D(foliage,tex).a<.38) discard;
  float z=gl_FragCoord.z*255.0;
  gl_FragColor=vec4(floor(z)/255.0,fract(z),0.,1.);
}`

export class View {
  engine: Engine
  scene: Scene
  camera: FreeCamera
  sun: FreeCamera
  glazing: ShaderMaterial
  mat: ShaderMaterial
  depth: ShaderMaterial
  shadow: RenderTargetTexture
  downtownShadow?: Texture
  sky: Mesh
  private horizon?: Mesh
  casters: Mesh[] = []
  mobile: boolean
  reduced: boolean
  lowPower: boolean
  software: boolean
  distance = 7
  time = 0
  mood: Mood = 'day'
  private tone = new Vector2()
  constructor(canvas: HTMLCanvasElement) {
    this.mobile = matchMedia('(pointer: coarse)').matches
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    this.software = /swiftshader|llvmpipe|software renderer/i.test(this.engine.getGlInfo().renderer)
    this.lowPower = this.mobile || this.software
    this.reduced = this.lowPower
    const scene = (this.scene = new Scene(this.engine))
    scene.clearColor = new Color4(0.68, 0.87, 1, 1)
    scene.skipPointerMovePicking = true
    const camera = (this.camera = new FreeCamera('follow', Vector3.Zero(), scene))
    camera.inputs.clear()
    camera.minZ = 0.17
    camera.maxZ = 2750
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
      this.lowPower ? 1024 : 2048,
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
    // Software WebGL has to rasterize every caster on the CPU. It can use the
    // baked building silhouettes and vehicle contact shadows at full canvas resolution.
    if (!this.software) scene.customRenderTargets.push(this.shadow)
    this.depth = new ShaderMaterial(
      'depth',
      scene,
      { vertexSource, fragmentSource: depthFragment },
      {
        attributes: ['position', 'color', 'uv'],
        uniforms: ['world', 'viewProjection', 'time'],
        defines: ['#define DEPTH_PASS'],
        samplers: ['foliage'],
      },
    )
    this.depth.backFaceCulling = false
    this.mat = new ShaderMaterial(
      'sauga',
      scene,
      { vertexSource, fragmentSource },
      {
        attributes: ['position', 'color', 'uv', 'aboveGround'],
        defines: this.software ? ['#define BAKED_SHADOWS'] : [],
        uniforms: [
          'world',
          'view',
          'projection',
          'sunVP',
          'eye',
          'eyeHeight',
          'clarity',
          'mood',
          'time',
          'shadowPixel',
          'shadowRect',
          'exchangeConstruction',
          'vehicle',
          'braking',
        ],
        samplers: [
          'shadowMap',
          'atmosphere',
          'reflections',
          'asphalt',
          'grass',
          'foliage',
          'signs',
          'localSigns',
          'groundShadow',
        ],
      },
    )
    this.glazing = new ShaderMaterial(
      'architectural glazing',
      scene,
      { vertexSource, fragmentSource },
      {
        attributes: ['position', 'color'],
        defines: ['#define GLAZING_PASS'],
        uniforms: ['world', 'view', 'projection', 'eye', 'mood'],
        samplers: ['atmosphere', 'reflections'],
        needAlphaBlending: true,
      },
    )
    this.glazing.backFaceCulling = false
    this.glazing.disableDepthWrite = true
    this.mat.backFaceCulling = false
    this.mat.setTexture('shadowMap', this.shadow)
    this.mat.setFloat('shadowPixel', 1 / this.shadow.getSize().width)
    for (const [key, file] of [
      ['atmosphere', 'sky'],
      ['reflections', 'reflections'],
      ['asphalt', 'asphalt'],
      ['grass', 'grass'],
    ]) {
      const tex = new Texture('./' + file + '.jpg', scene)
      tex.anisotropicFilteringLevel = this.lowPower ? 2 : 8
      this.mat.setTexture(key, tex)
      if (key === 'atmosphere' || key === 'reflections') this.glazing.setTexture(key, tex)
    }
    const canopy = leaves(scene)
    this.depth.setTexture('foliage', canopy)
    this.mat.setTexture('foliage', canopy)
    this.mat.setTexture('signs', signage(scene))
    this.mat.setTexture('localSigns', localSigns(scene))
    this.sky = this.atmosphere()
    // Let nearer opaque geometry cover the sky and ground before shading those large surfaces.
    scene.setRenderingOrder(0, (a, b) => {
      const order = (name: string) =>
        name === 'sky' ? 2 : name === 'parks and water' || name === 'terrain' ? 1 : 0
      return order(a.getMesh().name) - order(b.getMesh().name) || a._distanceToCamera - b._distanceToCamera
    })
    this.resize()
  }
  // Architecture can drop its slivers in the distance. See setDetail.
  mesh(batch: Batch, name: string, casts = true, layered = false) {
    const solid = batch.take()
    return this.solid(layered ? coarseFirst(solid) : solid, name, casts)
  }
  private solid(solid: Solid, name: string, casts: boolean) {
    const m = solidMesh(name, solid, this.scene, this.mat)
    if (casts && !this.software) {
      this.shadow.setMaterialForRendering(m, this.depth)
      this.casters.push(m)
    }
    return m
  }
  glass(batch: Batch, name: string) {
    return solidMesh(name, batch.take(), this.scene, this.glazing)
  }
  // Static geometry prepared by the tile worker.
  place(part: Part) {
    const mesh = part.glass
      ? solidMesh(part.name, part, this.scene, this.glazing)
      : this.solid(part, part.name, part.shadow)
    mesh.freezeWorldMatrix()
    return mesh
  }
  // The distance where the haze in city.frag becomes opaque.
  haze(altitude: number) {
    const t = clamp((altitude - 15) / 85, 0, 1)
    return (1330 + 165 * t * t * (3 - 2 * t)) * this.clarity
  }
  /** Draws the haze closer for the shorter view distance. */
  get clarity() {
    return this.reduced && !this.lens ? 0.75 : 1
  }
  unload(mesh: Mesh) {
    const i = this.casters.indexOf(mesh)
    if (i >= 0) {
      this.casters.splice(i, 1)
      this.shadow.setMaterialForRendering(mesh, undefined)
    }
    mesh.dispose()
  }
  atmosphere() {
    const g = new Batch()
    g.ball(0, 0, 0, 2440, 2440, 2440, 0xffffff, 26, 14, types.sky)
    const mesh = this.mesh(g, 'sky', false)
    mesh.alwaysSelectAsActiveMesh = true
    return mesh
  }
  lens?: { fov: number; aspect: number }
  // Give up extra sharpness before giving up a smooth picture. This only ever
  // trades away pixels beyond one per CSS pixel. See resize.
  private sharpness = 1
  private frames = 0
  private elapsed = 0
  private pace(dt: number) {
    // Ignore the pause after a menu or a hidden tab.
    if (this.software || dt > 0.25) return
    this.elapsed += dt
    if (++this.frames < 90) return
    const mean = this.elapsed / this.frames
    this.frames = this.elapsed = 0
    const canvas = this.engine.getRenderingCanvas()!
    if (mean > 1 / 34 && this.engine.getRenderWidth() > canvas.clientWidth * 1.02) {
      this.sharpness *= 0.84
      this.resize()
    }
  }
  restoreResolution() {
    this.sharpness = 1
    this.frames = this.elapsed = 0
    this.resize()
  }
  resize() {
    const canvas = this.engine.getRenderingCanvas()!
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    const ratio = width / height
    const resolution = this.reduced || this.lowPower ? 1024 : 2048
    if (this.shadow.getSize().width !== resolution) {
      this.shadow.resize(resolution)
      this.mat.setFloat('shadowPixel', 1 / resolution)
    }
    // Keep at least one rendered pixel per CSS pixel, even on slow frames.
    const cap = this.reduced ? 1.8e6 : 5.2e6
    const limit = Math.min(devicePixelRatio || 1, Math.sqrt(cap / (width * height)), 2)
    const scale = Math.max(1, limit * this.sharpness)
    this.engine.setSize(Math.round(width * scale), Math.round(height * scale))
    this.camera.fov = this.lens
      ? Math.min(1.85, 2 * Math.atan(Math.tan(this.lens.fov / 2) * Math.max(1, this.lens.aspect / ratio)))
      : clamp(1.195 + (1.05 - ratio) * 0.43, 1.195, 1.53)
  }
  update(p: Player, w: World, dt: number, animate: boolean) {
    const cam = this.camera,
      pos = cam.position,
      sun = this.sun
    if (animate) this.time += dt
    this.pace(dt)
    cam.minZ = Math.max(0.17, p.altitude * 0.012)
    const ground = p.ground
    if (p.flying) {
      pos.set(p.x, p.altitude, p.z)
    } else {
      const portrait = innerHeight > innerWidth
      const dist = (p.driving ? 6.72 : p.mode === 0 ? 3.9 : 4.5) * (portrait ? 1.24 : 1)
      const aim = p.driving ? 2.14 : 1.87
      const pitch = p.driving ? p.pitch * 0.83 : p.pitch
      const dx = -sin(p.yaw) * cos(pitch),
        dz = -cos(p.yaw) * cos(pitch),
        dy = sin(pitch)
      let safe = dist
      for (let d = 0.35; d < dist + 0.2; d += 0.18) {
        const cx = p.x + dx * d,
          cz = p.z + dz * d
        const clearance = ground + aim + dy * d - surfaceHeight(cx, cz)
        if (clearance < 0.25 || w.blocked(cx, cz, clearance, 0.12, p.bridge)) {
          safe = Math.max(0.34, d - 0.3)
          break
        }
      }
      this.distance = Math.min(safe, this.distance + (safe - this.distance) * (1 - Math.exp(-dt * 10)))
      const reach = this.distance
      pos.set(p.x + dx * reach, Math.max(p.driving ? 0.76 : 0.45, aim + dy * reach), p.z + dz * reach)
      if (p.firstPerson || (p.driving && reach <= 2.5)) pos.set(p.x, p.driving ? 1.29 : 1.66, p.z)
    }
    pos.y = Math.max(ground + pos.y, surfaceHeight(pos.x, pos.z) + 0.25)
    cam.rotation.set(p.pitch, p.yaw, 0)
    this.mat.setVector3('vehicle', new Vector3(p.x, p.z, p.driving ? p.facing % (2 * Math.PI) : 999))
    this.sky.position.copyFrom(pos)
    if (pos.z < -3720) {
      const horizon = (this.horizon ??= this.mesh(lakeSkyline(), 'Toronto across the lake', false))
      horizon.setEnabled(true)
      const scale = 2110 / Math.hypot(23300 - pos.x, 15000 + pos.z)
      horizon.scaling.setAll(scale)
      pos.scaleToRef(1 - scale, horizon.position)
    } else this.horizon?.setEnabled(false)
    const center = new Vector3(Math.round(p.x / 3) * 3, 0, Math.round(p.z / 3) * 3)
    center.y = p.bridge?.surface(center.x, center.z) ?? elevation(center.x, center.z)
    const spread = Math.min(185, p.altitude * 1.45)
    sun.orthoLeft = sun.orthoBottom = -33 - spread
    sun.orthoRight = sun.orthoTop = 33 + spread
    sun.maxZ = 300 + 2 * spread
    const scale = 1 + spread / 140
    sun.position.set(center.x - 82 * scale, center.y + 130 * scale, center.z - 62 * scale)
    sun.setTarget(center)
    this.mat.setMatrix('sunVP', sun.getViewMatrix().multiply(sun.getProjectionMatrix()))
    this.glazing.setVector3('eye', pos)
    this.mat.setVector3('eye', pos)
    this.mat.setFloat('eyeHeight', pos.y - ground)
    this.mat.setFloat('clarity', this.clarity)
    // The reference photographs are almost all taken by day.
    const { dusk, night } = light(this.lens ? 'day' : this.mood)
    this.mat.setVector2('mood', this.tone.set(dusk, night))
    this.glazing.setVector2('mood', this.tone)
    this.mat.setFloat('time', this.time)
    this.depth.setFloat('time', this.time)
    // Parked shadows can be reused while scenery moves outside the local shadow map.
    const rate = Math.abs(p.speed) > 0.01 ? 1 : 4
    if (this.shadow.refreshRate !== rate) this.shadow.refreshRate = rate
    const nearby = this.shadow.renderList!
    nearby.length = 0
    for (const mesh of this.casters) {
      if (!mesh.isEnabled()) continue
      const b = mesh.getBoundingInfo().boundingSphere
      if (
        Math.abs(b.centerWorld.x - p.x) < 62 + spread + b.radiusWorld &&
        Math.abs(b.centerWorld.z - p.z) < 62 + spread + b.radiusWorld
      )
        nearby.push(mesh)
    }
  }
}
