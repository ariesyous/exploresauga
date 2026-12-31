// Outer downtown skyline. OSM often represents a condo as a low apartment
// podium and one or more distinct building:part tower outlines. Retain those
// taller parts when the street-level meshes are out of range.
import { type Batch, types } from './geometry.ts'
import type { Building, Point } from './world.ts'
import { speckBuildings } from './speck.ts'

const rails = [0xc4c7c3, 0xabbabc, 0xe5dfd4, 0x94a4ab, 0xcab9a7, 0x94a8b2]
const stone = new Set([76584392, 76584398, 46973969])
const curtain = new Set([95385492, 31786643, 31786647])
const custom = new Set([55970881, 55970894, 76584389, 76584402])
const mCity = new Set([1169934910, 1169934911])

export function horizonBlocks(g: Batch, buildings: Building[]) {
  for (const b of buildings) {
    if (b.height < 52 || b.p.length < 3 || custom.has(b.id)) continue
    const start = g.positions.length,
      base = g.colors.length,
      n = b.p.length
    const cx = b.p.reduce((s, p) => s + p[0] / n, 0),
      cz = b.p.reduce((s, p) => s + p[1] / n, 0)
    // Inset behind the full-resolution skin throughout the overlap band.
    const ring = (scale: number) => ({
      p: b.p.map(([x, z]): Point => [cx + (x - cx) * scale, cz + (z - cz) * scale]),
    })
    const office = speckBuildings.has(b.id) || curtain.has(b.id) || b.kind === 'office'
    const material = office ? types.distantOffice : types.silhouette
    const trim = office
      ? 0x8eaac1
      : stone.has(b.id)
        ? 0xd1c6ae
        : mCity.has(b.id)
          ? 0x9ba6a4
          : b.id < 0
            ? 0x8d949c
            : rails[b.id % rails.length]
    const h = b.height - 0.64
    g.polygon(ring(0.91), h, trim, material, 0, 0x9da5a6)
    // Match the mechanical penthouses on the three earlier Absolute
    // residences and the two-step roof used by the nearer condo meshes.
    if (stone.has(b.id)) {
      g.polygon(ring(0.6), h + 5.32, 0x8ca0a9, material, h)
    } else if (b.id > 0 && !office && !mCity.has(b.id) && b.kind !== 'part' && b.height > 56) {
      g.polygon(ring(0.43), h + 2.6, 0xc9cece, material, h)
      g.polygon(ring(0.29), h + 5.14, 0xabbac5, material, h + 2.6)
    }
    // polygon() ordinarily sets the cap's finish to solid. The entire
    // mesh must fall away with its walls when approached at street level.
    for (let i = base + 3; i < g.colors.length; i += 4) g.colors[i] = material
    g.foundation(start, cx, cz)
  }
}
