import { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js'
import type { Scene } from '@babylonjs/core/scene.js'
import type { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial.js'
import type { Solid } from './geometry.ts'

// One vertex-coloured draw call. The colour attribute is normalized to 0–1,
// and the vertex shader scales the finish in its fourth byte back up.
export function solidMesh(name: string, solid: Solid, scene: Scene, mat: ShaderMaterial) {
  const mesh = new Mesh(name, scene)
  // Babylon initializes Geometry through VertexData on the first call.
  // That path accepts standard attributes only. Create positions before
  // uploading our per-vertex height for foundations, windows and haze.
  mesh.setVerticesData('position', solid.positions, false, 3)
  mesh.setVerticesData('aboveGround', solid.above, false, 1)
  mesh.setVerticesBuffer(
    new VertexBuffer(scene.getEngine(), solid.colors, 'color', {
      updatable: false,
      stride: 4,
      size: 4,
      type: VertexBuffer.UNSIGNED_BYTE,
      normalized: true,
      useBytes: true,
    }),
  )
  mesh.setVerticesData('uv', solid.uv, false, 2)
  mesh.setIndices(solid.indices)
  mesh.material = mat
  mesh.isPickable = false
  if (solid.coarse < solid.indices.length)
    mesh.metadata = { fine: solid.indices.length, coarse: solid.coarse }
  return mesh
}

// Distance to the nearest edge of a piece. It is negative inside the piece,
// where everything needs its full detail.
export const distant = (edge: number, altitude: number, reduced: boolean) =>
  Math.hypot(Math.max(0, edge), altitude) > (reduced ? 300 : 420)

// Skip railings, mullions and other slivers while a building is far away.
export function setDetail(mesh: Mesh, far: boolean) {
  const levels = mesh.metadata as { fine: number; coarse: number } | null
  const part = mesh.subMeshes?.[0]
  if (!levels || !part) return
  const count = far ? levels.coarse : levels.fine
  if (part.indexCount !== count) part.indexCount = count
}
