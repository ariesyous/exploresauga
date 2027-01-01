import { onHeadland } from './tovey.ts'
import { prepareRelief, readBaseTerrain } from './regional-terrain.ts'
import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { distant, setDetail } from './mesh.ts'
import { openTiles, type TileSource } from './tile-source.ts'
import type { Part } from './tile-build.ts'
import { sites } from './sites.ts'
import { elevatedIDs } from './airport-access.ts'
import { blockShadows } from './textures.ts'
import { streetFurniture } from './district-props.ts'
import { districtParking } from './district-parking.ts'
import { Batch } from './geometry.ts'
import { drape, expandTerrain, installTerrain, tileWidth, type Relief } from './terrain.ts'
import { inRing, type Region, type City, World, type Player } from './world.ts'
import { downtown, withinCentre, tileKey, type Index } from './tiles.ts'
import type { View } from './render.ts'

async function read<T>(file: string) {
  const response = await fetch('./districts/' + file + '.json')
  if (!response.ok) throw new Error('Could not load ' + file)
  return response.json() as Promise<T>
}

export async function loadRegion() {
  // Cooksville overlaps the southern edge of the always-present downtown
  // road meshes. Grade it before creating those meshes, even at a cold start.
  const [index, terrain, cooksville] = await Promise.all([
    read<Index>('index'),
    readBaseTerrain(),
    fetch('./terrain/cooksville.json')
      .then((r) => (r.ok ? (r.json() as Promise<Relief>) : undefined))
      .catch(() => undefined),
  ])
  expandTerrain(terrain)
  if (cooksville) installTerrain('cooksville', cooksville)
  return index
}

export function districtKeys(x: number, z: number, radius: number) {
  const list: { key: string; distance: number }[] = []
  for (let i = Math.floor((x - radius) / 1000); i <= Math.floor((x + radius) / 1000); i++)
    for (let j = Math.floor((z - radius) / 1000); j <= Math.floor((z + radius) / 1000); j++) {
      const distance = Math.hypot(
        Math.max(0, Math.abs(i * 1000 + 500 - x) - 500),
        Math.max(0, Math.abs(j * 1000 + 500 - z) - 500),
      )
      if (distance <= radius) list.push({ key: i + '_' + j, distance })
    }
  return list.sort((a, b) => a.distance - b.distance).map((item) => item.key)
}

type Piece = { mesh: Mesh; x: number; z: number; radius: number }
type District = { world: World; map: City; meshes: Piece[] }
type Ground = Piece & { stale?: boolean }
// Mount at most this many milliseconds of finished geometry in one frame.
const mountBudget = 5
export class Stream implements Region {
  index: Index
  bounds: City['bounds']
  view: View
  world: World
  tiles = new Map<string, District>()
  terrain = new Map<string, Ground>()
  private grounding = new Map<string, Promise<void>>()
  private source?: Promise<TileSource>
  private cullX = Infinity
  private cullZ = Infinity
  private cullHeight = 0
  private cullReach = 0
  keys: Set<string>
  requested = new Map<string, Promise<void>>()
  retry = new Map<string, number>()
  pending = false
  wanted = new Set<string>()
  detail?: Mesh
  nearby: World
  scope = ''
  centreX = Infinity
  centreZ = Infinity
  atlas?: ReturnType<typeof blockShadows>
  shadeX = Infinity
  shadeZ = Infinity
  lastX = Infinity
  lastZ = Infinity
  lastHeight = 0
  onError = () => {}
  /** Counts every change to the scenery on screen. */
  revision = 0
  constructor(index: Index, world: World, view: View) {
    this.index = index
    this.world = world
    this.nearby = new World({ ...world.city, buildings: [], roads: [], surfaces: [] })
    this.view = view
    this.keys = new Set(index.tiles)
    const xs = index.boundary.map((q) => q[0]),
      zs = index.boundary.map((q) => q[1])
    this.bounds = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]
    world.region = this
  }

  inside(x: number, z: number) {
    return downtown(x, z) || onHeadland(x, z) || inRing(x, z, this.index.boundary)
  }
  /** How close the lake is, from 0 inland to 1 at the water. */
  shore(x: number, z: number) {
    const ring = this.index.coast?.p
    if (!ring || z > -2500) return 0
    let best = 160 ** 2
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = ring[i - 1],
        dx = ring[i][0] - a,
        dz = ring[i][1] - b
      const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
      best = Math.min(best, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2)
    }
    return 1 - Math.sqrt(best) / 160
  }
  blocked(x: number, z: number, y: number, r: number) {
    if (downtown(x, z)) return false
    if (!this.inside(x, z) || !this.tiles.has(tileKey(x, z))) return true
    // Whole footprints are owned by their centroid tile and can extend across
    // its boundary. Check every resident spatial index, never the entire city.
    if (y <= 2 && this.nearby.blocked(x, z, y, r)) return true
    for (const item of this.tiles.values()) if (item.world.blocked(x, z, y, r)) return true
    return false
  }
  street(x: number, z: number) {
    if (withinCentre(x, z)) return undefined
    let remaining = 70,
      name
    for (const s of sites) {
      const distance = Math.hypot(s.x - x, s.z - z)
      if (distance < remaining) {
        remaining = distance
        name = s.name
      }
    }
    if (name) return name
    if (downtown(x, z)) return undefined
    return this.tiles.get(tileKey(x, z))?.world.street(x, z, 'Mississauga') ?? 'Mississauga'
  }

  private open() {
    this.source ??= openTiles(this.world.city, this.index, () => (this.source = undefined))
    return this.source
  }

  private mount(part: Part): Piece {
    const mesh = this.view.place(part)
    const { centerWorld, radiusWorld } = mesh.getBoundingInfo().boundingSphere
    this.cullX = Infinity
    this.revision++
    return { mesh, x: centerWorld.x, z: centerWorld.z, radius: radiusWorld }
  }

  // Base terrain has an independent grid so unloading a road tile never
  // opens a crack in the ground. The inner 8 × 8 patches belong to CityScene.
  private ground(x: number, z: number, near = Infinity) {
    const origin = -1536
    for (const [key, t] of this.terrain) {
      if (Math.hypot(t.x - x, t.z - z) > 1920) {
        this.view.unload(t.mesh)
        this.terrain.delete(key)
      }
    }
    const i = Math.floor((x - origin) / tileWidth),
      j = Math.floor((z - origin) / tileWidth)
    const wanted: { key: string; tx: number; tz: number; distance: number }[] = []
    for (let u = i - 4; u <= i + 4; u++)
      for (let v = j - 4; v <= j + 4; v++) {
        if (u >= 0 && u < 8 && v >= 0 && v < 8) continue
        const tx = origin + u * tileWidth,
          tz = origin + v * tileWidth
        const distance = Math.hypot(tx + tileWidth / 2 - x, tz + tileWidth / 2 - z)
        const key = u + '_' + v
        const current = this.terrain.get(key)
        if ((current && !current.stale) || distance > 1650) continue
        wanted.push({ key, tx, tz, distance })
      }
    wanted.sort((a, b) => a.distance - b.distance)
    // The caller waits for the ground around an arrival, not for the horizon.
    return Promise.all(
      wanted
        .map(({ key, tx, tz, distance }) => ({ distance, task: this.pave(key, tx, tz) }))
        .filter(({ distance }) => distance < near)
        .map(({ task }) => task),
    )
  }

  private pave(key: string, x: number, z: number) {
    const active = this.grounding.get(key)
    if (active) return active
    const task = this.open()
      .then((source) => source.ground(x, z))
      .then(async (part) => {
        await this.turn()
        const old = this.terrain.get(key)
        this.terrain.set(key, this.mount(part))
        if (old) this.view.unload(old.mesh)
      })
      .finally(() => this.grounding.delete(key))
    task.catch((e) => console.warn(e))
    this.grounding.set(key, task)
    return task
  }

  // Share each frame between several finished pieces. A tile holds dozens.
  private spent = 0
  private frame?: Promise<void>
  private async turn() {
    if (performance.now() - this.spent < mountBudget && !this.frame) return
    this.frame ??= new Promise<void>((resolve) => {
      // A hidden page gets no frames. Keep loading at a relaxed pace.
      if (document.hidden) setTimeout(resolve, 16)
      else requestAnimationFrame(() => resolve())
    }).then(() => {
      this.spent = performance.now()
      this.frame = undefined
    })
    await this.frame
    if (performance.now() - this.spent >= mountBudget) await this.turn()
  }

  private prefetchGround(x: number, z: number) {
    const update = prepareRelief(x, z, 1880, (id) => this.open().then((source) => source.relief(id)))
    if (!update) return
    update
      .then((areas) => {
        // Keep the coarse ground until its replacement is ready to draw.
        for (const tile of this.terrain.values()) {
          const d = tileWidth / 2
          if (
            areas.some(
              (a) =>
                tile.x + d > a.x &&
                tile.z + d > a.z &&
                tile.x - d < a.x + a.side &&
                tile.z - d < a.z + a.side,
            )
          )
            tile.stale = true
        }
        this.lastX = Infinity
      })
      .catch((e) => console.warn(e))
    return update
  }

  private async build(key: string) {
    const [ix, iz] = key.split('_').map(Number)
    const source = await this.open()
    // Include footprints owned by an adjoining tile that cross its boundary.
    await prepareRelief(ix * 1000 + 500, iz * 1000 + 500, 860, (id) => source.relief(id))
    const built = await source.tile(key)
    if (!this.wanted.has(key)) return
    const central = this.world.city
    const world = World.restore({ ...central, ...built.city }, built)
    const meshes: Piece[] = []
    try {
      for (const part of built.parts) {
        await this.turn()
        meshes.push(this.mount(part))
      }
      if (!this.wanted.has(key)) throw new Error('Left before the tile was ready')
      this.tiles.set(key, { world, map: { ...central, ...built.raw, tracks: [] }, meshes })
      if (Number.isFinite(this.lastX) && districtKeys(this.lastX, this.lastZ, 450).includes(key))
        this.shadeX = Infinity
    } catch (error) {
      for (const m of meshes) this.view.unload(m.mesh)
      if (this.wanted.has(key)) throw error
    }
  }
  private request(key: string) {
    if (this.tiles.has(key)) return Promise.resolve()
    const existing = this.requested.get(key)
    if (existing) return existing
    const task = this.build(key).finally(() => this.requested.delete(key))
    this.requested.set(key, task)
    return task
  }

  // Nothing survives the haze, so stop drawing there. Each tile arrives as
  // small squares, which also lets the camera skip everything behind it.
  private cull(x: number, z: number, altitude: number) {
    const reach = this.view.haze(altitude)
    if (
      Math.hypot(x - this.cullX, z - this.cullZ, altitude - this.cullHeight) < 20 &&
      reach === this.cullReach
    )
      return
    this.cullX = x
    this.cullZ = z
    this.cullHeight = altitude
    this.cullReach = reach
    const show = (piece: Piece) => {
      const d = Math.hypot(piece.x - x, piece.z - z) - piece.radius - 20
      piece.mesh.setEnabled(d < reach)
      setDetail(piece.mesh, distant(d, altitude, this.view.reduced))
    }
    for (const tile of this.tiles.values()) tile.meshes.forEach(show)
    for (const tile of this.terrain.values()) show(tile)
  }

  /** True once every street in view has arrived. Screenshots wait for it. */
  get settled() {
    return (
      !this.pending &&
      Number.isFinite(this.lastX) &&
      !this.requested.size &&
      !this.grounding.size &&
      [...this.wanted].every((key) => this.tiles.has(key)) &&
      ![...this.terrain.values()].some((t) => t.stale)
    )
  }
  // Wait only for the destination and immediately adjacent streets. More
  // distant scenery loads progressively while the player starts exploring.
  async prepare(x: number, z: number) {
    if (!this.inside(x, z) || (!downtown(x, z) && !this.keys.has(tileKey(x, z)))) return false
    this.pending = true
    try {
      const next = districtKeys(x, z, 230).filter((k) => this.keys.has(k))
      for (const k of next) this.wanted.add(k)
      await Promise.all([this.prefetchGround(x, z), ...next.map((k) => this.request(k))])
      await this.ground(x, z, 520)
      return true
    } catch (e) {
      console.warn(e)
      return false
    } finally {
      this.pending = false
      this.lastX = Infinity
    }
  }
  // Reserve dense geometry for the streets a player can actually see.
  // The extra margin keeps the same props visible between refreshes.
  private refresh(x: number, z: number, altitude: number) {
    const close = altitude < 165 ? districtKeys(x, z, 215).filter((key) => this.tiles.has(key)) : []
    const scope = close.join(',')
    if (scope !== this.scope || (scope && Math.hypot(x - this.centreX, z - this.centreZ) > 76)) {
      this.scope = scope
      this.centreX = x
      this.centreZ = z
      this.nearby.grid.clear()
      const batch = new Batch()
      for (const key of close) {
        const { world } = this.tiles.get(key)!
        streetFurniture(batch, world, x, z, 215)
        for (const spot of districtParking(batch, world, x, z, 175)) this.nearby.obstacle(spot)
      }
      if (this.detail) this.view.unload(this.detail)
      this.detail = undefined
      if (batch.indices.length) {
        this.detail = this.view.mesh(drape(batch), 'street furniture')
        this.detail.freezeWorldMatrix()
      }
    }
    if (this.tiles.size && Math.hypot(this.shadeX - x, this.shadeZ - z) > 214) {
      const blocks = Math.abs(x) < 2050 && Math.abs(z) < 2050 ? [...this.world.city.buildings] : []
      for (const [key, item] of this.tiles) {
        if (!this.wanted.has(key)) continue
        for (const b of item.map.buildings)
          if (!elevatedIDs.has(b.id) && !b.p.every(([a, b]) => downtown(a, b))) blocks.push(b)
      }
      this.atlas = blockShadows(this.view.scene, blocks, x, z, 1392, this.atlas)
      this.view.mat.setTexture('groundShadow', this.atlas)
      this.view.mat.setVector3('shadowRect', { x, y: z, z: 1392 })
      this.shadeX = x
      this.shadeZ = z
    } else if (!this.tiles.size && this.atlas && this.view.downtownShadow) {
      this.view.mat.setTexture('groundShadow', this.view.downtownShadow)
      this.view.mat.setVector3('shadowRect', { x: 180, y: 100, z: 2304 })
      this.atlas.dispose()
      this.atlas = undefined
      this.shadeX = Infinity
    }
  }
  update(p: Player, parked?: Player) {
    if (this.pending) return
    const { x, z, altitude } = p
    if (Math.hypot(x - this.lastX, z - this.lastZ, altitude - this.lastHeight) > 65) {
      this.lastX = x
      this.lastZ = z
      this.lastHeight = altitude
      const active = x > 1040 || z > 1000 || x < -730 || z < -810
      const radius = Math.min(this.view.reduced ? 940 : 1180, 640 + altitude * 2.1)
      const activeKeys = active ? districtKeys(x, z, radius).filter((k) => this.keys.has(k)) : []
      this.wanted = new Set(activeKeys)
      const keep = new Set(active ? districtKeys(x, z, radius + 225) : [])
      if (parked && p !== parked && !withinCentre(parked.x, parked.z))
        for (const key of districtKeys(parked.x, parked.z, 230)) keep.add(key)
      for (const [key, item] of this.tiles)
        if (!keep.has(key)) {
          for (const { mesh } of item.meshes) this.view.unload(mesh)
          this.tiles.delete(key)
        }
      if (active || this.terrain.size) {
        if (active) this.prefetchGround(x, z)
        this.ground(x, z)
      }
    }
    this.refresh(x, z, altitude)
    this.cull(x, z, altitude)
    if (this.requested.size) return
    const now = performance.now()
    for (const k of this.wanted)
      if (!this.tiles.has(k) && (this.retry.get(k) ?? 0) < now) {
        this.request(k).catch((e) => {
          console.warn(e)
          this.retry.set(k, performance.now() + 15000)
          this.onError()
        })
        break
      }
  }
}
