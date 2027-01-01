import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import type { Drive } from './drives.ts'
import { Batch, types } from './geometry.ts'
import type { View } from './render.ts'

const mint = 0x55f0d1,
  gold = 0xffce53,
  post = 0x1b2c37
function arch(color: number) {
  const g = new Batch()
  for (const side of [-1, 1]) {
    g.cylinder(side * 5.2, -1, 0, 0.16, 6.9, post, 10)
    for (let i = 0; i < 4; i++)
      g.cylinder(side * 5.2, 0.5 + i * 1.35, 0, 0.2, 0.6, color, 10, 0.2, types.glow)
  }
  g.box(0, 5.75, 0, 10.6, 0.8, 0.2, color, 0, types.glow)
  // A row of chevrons reads as a gate even in a small phone window.
  for (let i = -4; i <= 4; i++) g.box(i * 1.1, 5.75, 0, 0.34, 0.42, 0.26, post)
  return g
}

// The next gate stands across the road, with the one after it in gold.
export class Gates {
  private view: View
  private meshes: Mesh[] = []
  constructor(view: View) {
    this.view = view
  }
  update(drive: Drive | undefined, touring: boolean) {
    if (!drive && !this.meshes.length) return
    if (!this.meshes.length)
      this.meshes = [mint, gold].map((color) => this.view.mesh(arch(color), 'drive gate', false))
    this.meshes.forEach((mesh, i) => {
      const gate = (drive?.gate ?? 0) + i
      const show = !!drive && !touring && gate < drive.route.gates.length
      mesh.setEnabled(show)
      if (!show) return
      const { x, y, z, yaw } = drive.place(gate)
      mesh.position.set(x, y, z)
      mesh.rotation.y = yaw
    })
  }
}
