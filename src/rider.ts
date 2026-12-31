import { grade } from './terrain.ts'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js'
import { Vector3, Quaternion } from '@babylonjs/core/Maths/math.vector.js'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { Batch, cos, sin, tau, type V } from './geometry.ts'
import { maple, white } from './props.ts'
import { clamp, type Player } from './world.ts'
import type { View } from './render.ts'

const skin = 0xce926d,
  red = 0x81232c,
  hair = 0x39232a,
  hood = 0x33414c,
  gold = 0x242d36
const denim = 0x2d4662,
  edge = 0x142942,
  bag = 0x735842,
  light = 0x9b8067,
  rubber = 0x142336

function torso(g: Batch) {
  // The origin is at the hips.
  g.cylinder(0, 0.01, 0, 0.218, 0.475, hood, 12, 0.24)
  g.cylinder(0, 0, 0, 0.225, 0.068, gold, 12, 0.23)
  g.ball(0, 0.447, 0, 0.304, 0.133, 0.222, hood, 12, 6)
  g.cylinder(0, 0.43, 0, 0.126, 0.216, skin)
  g.ball(0, 0.494, -0.12, 0.301, 0.117, 0.201, gold, 12, 6)
  g.ball(0, 0.537, -0.133, 0.298, 0.114, 0.188, hood, 12, 6)
  for (const side of [-1, 1]) {
    g.rod([side * 0.079, 0.511, 0.201], [side * 0.084, 0.295, 0.225], 0.013, white)
    g.ball(side * 0.084, 0.288, 0.225, 0.018, 0.026, 0.018, edge)
    g.rod([side * 0.174, 0.544, -0.102], [side * 0.22, 0.163, 0.08], 0.046, edge, 7)
    g.rod([side * 0.193, 0.53, -0.111], [side * 0.188, 0.389, -0.313], 0.039, edge, 7)
  }
  // Backpack with contrasting piping, zip pocket, bottle and an embroidered maple patch.
  g.ball(0, 0.278, -0.278, 0.259, 0.299, 0.166, edge, 14, 8)
  g.box(0, 0.236, -0.284, 0.424, 0.375, 0.25, edge)
  g.ball(0, 0.304, -0.32, 0.231, 0.254, 0.153, bag, 14, 9)
  g.box(0, 0.233, -0.35, 0.387, 0.335, 0.158, bag)
  g.box(0, 0.172, -0.461, 0.371, 0.195, 0.083, edge)
  g.box(0, 0.164, -0.475, 0.339, 0.152, 0.067, 0x6c523e)
  g.box(0, 0.211, -0.511, 0.306, 0.014, 0.01, light)
  g.box(0.107, 0.185, -0.524, 0.021, 0.049, 0.018, 0xffb829)
  g.box(0, 0.076, -0.408, 0.394, 0.065, 0.164, 0xa35329)
  g.rod([0, 0.377, -0.461], [0, 0.377, -0.478], 0.081, white, 16)
  maple(g, 0, 0.378, -0.482, 0.062, red)
  g.cylinder(-0.226, 0.09, -0.28, 0.062, 0.195, 0x096281, 8)
  g.cylinder(-0.226, 0.281, -0.28, 0.05, 0.092, 0x7df1eb, 8)
  g.cylinder(-0.226, 0.364, -0.28, 0.042, 0.029, white, 8)
}
function head(g: Batch) {
  g.ball(0, 0.748, 0.016, 0.3, 0.319, 0.287, skin, 16, 10)
  g.ball(0, 0.81, -0.048, 0.329, 0.314, 0.303, hair, 14, 8)
  for (const side of [-1, 1]) {
    g.ball(0.293 * side, 0.726, 0.026, 0.07, 0.097, 0.069, skin, 9)
    g.ball(0.112 * side, 0.767, 0.283, 0.023, 0.05, 0.017, hair)
    g.ball(0.111 * side, 0.789, 0.298, 0.008, 0.013, 0.009, white)
    g.ball(0.15 * side, 0.693, 0.259, 0.044, 0.02, 0.009, 0xee835d)
    g.ball(side * 0.259, 0.835, 0.134, 0.055, 0.12, 0.083, hair)
    g.rod([side * 0.065, 0.838, 0.282], [side * 0.16, 0.84, 0.249], 0.014, hair)
    g.rod([0, 0.635, 0.279], [side * 0.052, 0.652, 0.264], 0.009, hair)
  }
  for (let j = -3; j <= 3; j++)
    g.ball(
      0.196 * sin(j * 0.48),
      0.661 + 0.017 * cos(4 * j),
      -0.171 - 0.052 * cos(j * 0.42),
      0.084,
      0.102,
      0.095,
      hair,
      7,
    )
  g.ball(0, 0.71, 0.293, 0.036, 0.034, 0.033, skin)
  g.ball(0, 0.928, -0.008, 0.36, 0.271, 0.346, red, 18, 9)
  g.ball(0, 0.937, 0.275, 0.355, 0.043, 0.295, 0x91232d, 16)
  g.cylinder(0, 0.902, -0.009, 0.361, 0.047, 0x601821, 20, 0.36)
  g.ball(0, 1.194, -0.013, 0.043, 0.026, 0.043, 0xbe2f24)
  g.ball(0, 0.939, -0.339, 0.111, 0.098, 0.031, hair, 10, 5)
  g.box(0, 0.916, -0.37, 0.224, 0.05, 0.027, 0x611a20)
  g.box(0.059, 0.919, -0.385, 0.049, 0.037, 0.01, 0xfcd09e)
  g.ball(0, 1.058, 0.278, 0.078, 0.08, 0.032, white)
  maple(g, 0, 1.061, 0.311, 0.06, red)
}
function shoe(g: Batch) {
  g.box(0, -0.067, 0.048, 0.195, 0.058, 0.321, white)
  g.ball(0, -0.006, 0.041, 0.102, 0.082, 0.169, red, 10, 5)
  g.box(0, -0.002, -0.062, 0.165, 0.096, 0.094, red)
  g.box(0, 0.006, -0.114, 0.128, 0.041, 0.02, white)
  for (const z of [0.062, 0.108]) g.box(0, 0.066, z, 0.129, 0.012, 0.021, white)
}
function wheel(g: Batch, r: number) {
  const n = 24
  for (let i = 0; i < n; i++) {
    const v = (j: number, s: number): V => [0, s * cos((tau * j) / n), s * sin((tau * j) / n)]
    g.rod(v(i, r * 0.92), v(i + 1, r * 0.92), r * 0.103, rubber, 7, r * 0.103, false)
    g.rod(v(i, r * 0.798), v(i + 1, r * 0.798), r * 0.035, 0xc9d9df, 5, r * 0.035, false)
    if (i % 2 === 0) g.rod([0, 0, 0], v(i, r * 0.8), r * 0.018, 0x8da8b6, 4)
  }
  g.rod([-0.067, 0, 0], [0.067, 0, 0], r * 0.14, edge, 10)
}
function frame(g: Batch, bike: boolean) {
  const teal = 0x10c4bc
  if (bike) {
    const a: V = [0, 0.33, -0.56],
      b: V = [0, 0.87, -0.212],
      c: V = [0, 0.35, -0.048],
      d: V = [0, 0.86, 0.406]
    for (const [u, v] of [
      [a, b],
      [a, c],
      [b, c],
      [b, d],
      [c, d],
    ])
      g.rod(u, v, 0.043, teal)
    g.rod([0, 0.33, 0.56], [0, 1.01, 0.35], 0.038, edge)
    g.rod([0, 0.69, -0.161], [0, 0.93, -0.221], 0.035, edge)
    g.ball(0, 0.938, -0.226, 0.134, 0.051, 0.155, rubber)
    g.rod([-0.066, 0.35, -0.048], [0.066, 0.35, -0.048], 0.132, edge, 14)
  } else {
    g.box(0, 0.116, -0.03, 0.224, 0.074, 0.98, 0x11bfbb)
    g.box(0, 0.16, -0.03, 0.216, 0.025, 0.946, edge)
    g.rod([0, 0.13, 0.317], [0, 0.4, 0.491], 0.04, red)
    g.rod([0, 0.126, 0.51], [0, 1.196, 0.394], 0.044, edge)
    g.rod([0, 0.44, 0.472], [0, 0.75, 0.444], 0.048, teal)
    g.box(0, 0.22, -0.511, 0.117, 0.054, 0.164, red)
  }
  const y = bike ? 1.045 : 1.196,
    z = bike ? 0.367 : 0.394
  g.rod([-0.393, y, z], [0.393, y, z], 0.027, edge)
  for (const s of [-1, 1]) g.rod([s * 0.246, y, z], [s * 0.397, y, z], 0.04, 0x243952)
  g.box(0, y, z + 0.037, 0.112, 0.088, 0.124, 0xfff8cd)
}

export class Rider {
  root: TransformNode
  body: Mesh
  face: Mesh
  vehicles: Mesh[] = []
  wheels: Mesh[][] = []
  limbs: Mesh[][] = []
  motion = 0
  constructor(v: View) {
    this.root = new TransformNode('player', v.scene)
    const make = (name: string, fn: (g: Batch) => void, parent: TransformNode = this.root) => {
      const g = new Batch()
      fn(g)
      const mesh = v.mesh(g, name)
      mesh.parent = parent
      return mesh
    }
    this.body = make('explorer', torso)
    this.face = make('cap', head, this.body)
    this.body.scaling.set(0.8, 1.047, 0.68)
    this.face.scaling.set(0.485, 0.427, 0.667)
    this.face.position.set(0, 0.424, 0.021)
    for (const s of [-1, 1]) {
      const part = (color: number, r: number, r2: number, patch?: number) =>
        make('limb', (g) => {
          g.rod([0, 0, 0], [0, 1, 0], r, color, 10, r2)
          g.ball(0, 0.03, 0, r, 0.22, r, color)
          g.ball(0, 0.972, 0, r2, 0.19, r2, color)
          if (patch) g.cylinder(0, 0.85, 0, r2 * 1.05, 0.14, patch, 10)
        })
      this.limbs.push([
        part(denim, 0.106, 0.09),
        part(0x2b3845, 0.092, 0.065, edge),
        make('shoe', shoe),
        part(hood, 0.089, 0.073),
        part(hood, 0.076, 0.064, gold),
        make('hand', (g) => g.ball(0, 0, 0, 0.083, 0.092, 0.084, skin)),
      ])
    }
    for (const bike of [true, false]) {
      this.vehicles.push(make(bike ? 'bicycle' : 'scooter', (g) => frame(g, bike)))
      const radius = bike ? 0.328 : 0.124
      this.wheels.push(
        [-1, 1].map((s) => {
          const mesh = make('wheel', (g) => wheel(g, radius))
          mesh.position.set(0, radius, s * (bike ? 0.56 : 0.51))
          return mesh
        }),
      )
    }
  }
  update(p: Player, dt: number, time: number, moving: boolean) {
    const bike = p.mode === 1,
      scoot = p.mode === 2,
      walk = !bike && !scoot
    this.motion += (Number(moving) - this.motion) * (1 - Math.exp(-dt * 14))
    const k = this.motion
    const { pitch, roll } = grade(p.x, p.z, p.facing, 0.62, p.bridge)
    this.root.position.set(p.x, p.ground + 0.06, p.z)
    this.root.rotation.set(p.mode ? pitch : 0, p.facing, p.mode ? roll : 0)
    this.root.setEnabled(true)
    for (let i = 0; i < 2; i++) {
      this.vehicles[i].setEnabled(p.mode === i + 1)
      for (const wheel of this.wheels[i]) {
        wheel.setEnabled(p.mode === i + 1)
        wheel.rotation.x = p.distance / (i === 0 ? 0.328 : 0.124)
      }
    }
    const phase = p.stride
    const y = bike ? 0.97 : scoot ? 0.998 : 0.894 + 0.036 * k * Math.abs(cos(phase))
    const z = bike ? -0.21 : scoot ? -0.07 : 0,
      lean = bike ? 0.38 : scoot ? 0.12 : k * 0.11
    this.body.position.set(0, y + 0.009 * sin(time * 2.6), z)
    this.body.rotation.x = lean
    this.body.rotation.z = walk ? 0.048 * k * sin(phase) : 0
    this.face.rotation.x = -lean * 0.82
    this.face.rotation.y = 0.073 * sin(time * 1.3)
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1,
        swing = side * k * sin(phase)
      const [thigh, calf, foot, up, low, hand] = this.limbs[i]
      const hips: V = [side * 0.116, y + 0.02, z]
      const feet: V = bike
        ? [side * 0.152, 0.394 + side * 0.17 * sin(phase), -0.052 + side * 0.17 * cos(phase)]
        : scoot
          ? [side * 0.041, 0.268, 0.18 * side - 0.09]
          : [side * 0.134, 0.099 + 0.148 * k * Math.max(0, side * cos(phase)), 0.308 * swing]
      const knee: V = [
        side * 0.151,
        (hips[1] + feet[1]) * 0.5,
        (feet[2] + z) / 2 + (bike ? 0.285 : 0.035 + Math.max(0, side * cos(phase)) * 0.112 * k),
      ]
      segment(thigh, hips, knee)
      segment(calf, knee, feet)
      foot.position.set(...feet)
      const shoulder: V = [side * 0.204, y + 0.428 * cos(lean), z + 0.428 * sin(lean)]
      const wrist: V = walk
        ? [side * 0.287, y - 0.104 + 0.081 * Math.abs(swing), 0.045 - 0.264 * swing]
        : [side * 0.309, bike ? 1.059 : 1.21, bike ? 0.365 : 0.39]
      const elbow: V = [
        side * 0.301,
        (wrist[1] + shoulder[1]) / 2 - (walk ? 0 : 0.076),
        (shoulder[2] + wrist[2]) / 2 - (walk ? 0.066 : 0.028),
      ]
      segment(up, shoulder, elbow)
      segment(low, elbow, wrist)
      hand.position.set(...wrist)
    }
  }
}
function segment(mesh: Mesh, a: V, b: V) {
  const dir = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const length = dir.length()
  mesh.position.set(...a)
  mesh.scaling.y = length
  mesh.rotationQuaternion ??= new Quaternion()
  Quaternion.FromUnitVectorsToRef(Vector3.UpReadOnly, dir.normalize(), mesh.rotationQuaternion)
}
