import { facade } from './architecture.ts'
import { type Batch, types } from './geometry.ts'
import type { World } from './world.ts'

// Parkway Place. The containing OSM way includes the two-storey link.
// Extruding the parent to a typical apartment height hides the towers
// and turns their courtyard into a solid mass.
const link = 1110139970
// Way, pivot, long-axis rotation, occupied storeys, eaves and lift overrun.
// Elevations follow the stepped roof returns in the NRCan surface model.
const towers = [
  [33075629, -5975.4, 2362.2, -0.052, 13, 37.65, 41.4],
  [33075631, -5911.45, 2365.25, -0.054, 15, 43.26, 47.1],
  [33075637, -5889.8, 2316.89, 1.294, 18, 51.8, 55.2],
]
export const parkwayBuildings = new Set([link, ...towers.map((t) => t[0])])
const precast = 0xe6dac2,
  trim = 0xd2c6ad,
  teal = 0x679c98

export function parkwayPlace(g: Batch, world: World) {
  const buildings = new Map(world.city.buildings.map((b) => [b.id, b]))
  const lobby = buildings.get(link)
  if (lobby) {
    const start = g.positions.length
    world.obstacle({ ...lobby, height: 6.16 })
    g.polygon(lobby, 6.16, precast, types.storefront, -1.4, 0x979b94)
    const f = facade(g, -5944.5, 2357.53, -0.052)
    for (const u of [-6.9, 0, 6.86]) {
      f.box(u, 3.26, -0.19, 5.69, 6.85, 0.47, precast)
      f.box(u, 3.09, -0.434, 4.78, 5.76, 0.072, teal, types.window)
      f.box(u, 3.4, -0.53, 5.07, 0.24, 0.36, trim)
      f.box(u, 6.42, -0.44, 5.95, 0.38, 0.48, precast)
    }
    f.box(0, 3.45, -1.35, 5.92, 0.32, 2.49, precast)
    g.foundation(start, -5944, 2359)
  }
  for (const [id, x, z, yaw, levels, h, top] of towers) {
    const unit = buildings.get(id)
    if (!unit) continue
    const start = g.positions.length
    const f = facade(g, x, z, yaw)
    world.obstacle({ ...unit, height: h })
    g.polygon(unit, h, 0xabcbc2, types.window, -0.9, 0xb8b8ae)
    // Light limestone vertical returns frame the blue-green curtain wall.
    for (const s of [-1, 1]) {
      for (const u of [-15.76, -10.36, -2.92, 2.92, 10.36, 15.76]) {
        f.box(u, h / 2, s * 9.67, 1.13, h + 1.34, 3.07, precast, types.limestone)
      }
      f.box(0, h - 0.14, s * 9.58, 32.86, 0.75, 3.47, trim)
      f.box(0, h + 0.52, s * 9.58, 33.3, 0.79, 3.51, precast)
      for (const v of [-6.31, -2.54, 2.54, 6.31]) {
        f.box(s * 20.51, h * 0.5, v, 0.91, h + 0.84, 1.35, precast)
      }
      for (const u of [-6.61, 6.61]) {
        const depth = s < 0 ? 10.03 : 11.12
        // A short projection and two returns make each stack legible
        // at street level without separate meshes per balcony.
        for (let k = 1; k < levels; k++) {
          const floor = (k * h) / levels
          const v = s * (depth + 1.54)
          f.box(u, floor, s * (depth + 0.45), 6.46, 0.19, 2.38, trim)
          f.box(u, floor + 1.12, v, 6.28, 0.068, 0.08, 0x5e716a)
          for (const t of [-1, 1]) {
            const a = u + 3.12 * t
            g.quad(
              f.p(a, floor, v),
              f.p(a, floor, v - s * 1.79),
              f.p(a, floor + 1.1, v - s * 1.79),
              f.p(a, floor + 1.1, v),
              teal,
              types.railing,
              2,
              1,
            )
          }
          g.quad(
            f.p(u - 3.12, floor, v),
            f.p(u + 3.12, floor, v),
            f.p(u + 3.12, floor + 1.1, v),
            f.p(u - 3.12, floor + 1.1, v),
            teal,
            types.railing,
            5,
            1,
          )
        }
      }
    }
    f.box(0, (h + top) / 2, 0, 18.6, top - h, 10.54, precast, types.panel)
    f.box(0, top, 0, 18.9, 0.26, 10.87, 0xc9c7b9)
    for (const s of [-1, 1]) f.box(s * 7.71, h + 2.05, 0, 2.68, 2.31, 10.67, 0x707476, types.panel)
    g.foundation(start, x, z)
  }
}
