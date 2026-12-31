import { kingfisher } from './kingfisher.ts'
import { utmBridges } from './utm-bridges.ts'
import { rattrayBridges } from './rattray-bridges.ts'
import { lakeviewSpans } from './lakeview-spans.ts'
import { lakeviewDocks } from './lakeview-docks.ts'
import { clarksonBridges } from './clarkson-rail.ts'
import { maltonCrossings } from './malton-spans.ts'
import { maltonBridges } from './malton-bridges.ts'
import { erinBridges } from './erin-bridges.ts'
import { pearsonBridges } from './pearson-bridges.ts'
import { meadowvaleBridges } from './meadowvale-bridges.ts'
import { aquitainePier } from './aquitaine-pier.ts'
import { streetsvilleBridges } from './streetsville-bridges.ts'
import { portBridges } from './port-bridges.ts'
import { cooksvilleBridges } from './cooksville-bridges.ts'
import { Batch, types } from './geometry.ts'
import { elevation } from './terrain.ts'
import type { Road, World } from './world.ts'

// OSM carriageway pairs bound each span. The bare-earth grid measures the
// road or creek underneath. Deck levels are estimates from both approaches.
export class Bridge {
  buildDeck?(g: Batch, world: World): void
  canEnter?(x: number, z: number): boolean
  obstructed?(x: number, z: number, r: number): boolean
  transfer?(x: number, z: number): Bridge | undefined
  name: string
  x: number
  z: number
  width: number
  half: number
  ramp: number
  level: number
  s: number
  c: number
  constructor(
    name: string,
    x: number,
    z: number,
    yaw: number,
    width: number,
    span: number,
    ramp: number,
    altitude: number,
  ) {
    this.name = name
    this.x = x
    this.z = z
    this.width = width
    this.half = span / 2
    this.ramp = ramp
    this.level = altitude - 150
    this.s = Math.sin(yaw)
    this.c = Math.cos(yaw)
  }
  local(u: number, v: number): [number, number] {
    return [this.x + this.c * u + this.s * v, this.z + this.c * v - this.s * u]
  }
  along(x: number, z: number) {
    return (x - this.x) * this.s + (z - this.z) * this.c
  }
  across(x: number, z: number) {
    return (x - this.x) * this.c - (z - this.z) * this.s
  }
  contains(x: number, z: number) {
    return Math.abs(this.across(x, z)) < this.width / 2 && Math.abs(this.along(x, z)) < this.half + this.ramp
  }
  surface(x: number, z: number) {
    return elevation(x, z, this.profile)
  }
  private profile = (x: number, z: number, ground: number) => {
    const t = Math.min(1, Math.max(0, (Math.abs(this.along(x, z)) - this.half) / (this.ramp - 10)))
    return ground + Math.max(0, this.level - ground) * (1 - t * t * (3 - 2 * t))
  }
  carries(r: Road) {
    if (r.name && r.name !== this.name) return false
    if (!r.name && r.width >= 4) return false
    const a = r.p[0],
      b = r.p[r.p.length - 1]
    return (
      Math.abs(this.along(...a) - this.along(...b)) > Math.abs(this.across(...a) - this.across(...b)) * 2 &&
      r.p.some((q) => this.contains(...q))
    )
  }
}

export const downtownBridges = [
  new Bridge('Hurontario Street', 949, 736, 0.073, 40, 53, 94, 159.8), // Rathburn
  new Bridge('Hurontario Street', 971.5, 1049.5, 0.074, 33, 72, 76, 165.3), // 403
  new Bridge('Confederation Parkway', -277, 967, 0.113, 25, 144, 102, 168.8),
  new Bridge('Robert Speck Parkway', 1065.6, 350.2, Math.PI / 2 - 0.012, 31, 26, 36, 148.1),
]

export const regionalBridges = [
  ...cooksvilleBridges(Bridge),
  ...portBridges(Bridge),
  ...streetsvilleBridges(Bridge),
  ...meadowvaleBridges(Bridge),
  aquitainePier(Bridge),
  ...pearsonBridges(Bridge),
  ...erinBridges(Bridge),
  ...clarksonBridges(Bridge),
  ...rattrayBridges(Bridge),
  ...utmBridges(Bridge),
  ...lakeviewDocks(Bridge),
  ...lakeviewSpans(Bridge),
  kingfisher(Bridge),
  ...maltonBridges(Bridge),
  ...maltonCrossings(Bridge),
]
export const bridges = [...downtownBridges, ...regionalBridges]
// With stacked roads, a named arrival can be below another deck. A pilot
// landing between the levels reaches the highest road below the camera.
export function deckAt(x: number, z: number, name?: string, below = Infinity) {
  let highest: Bridge | undefined,
    height = -Infinity
  for (const b of bridges) {
    if ((name && b.name !== name) || !b.contains(x, z)) continue
    const h = b.surface(x, z)
    if (h > height && h <= below) {
      highest = b
      height = h
    }
  }
  return highest
}

// Enter from the approach. Traffic crossing perpendicular to the bridge keeps
// its lower level. The rail prevents a sideways step off a raised deck.
export function advanceDeck(current: Bridge | undefined, x: number, z: number, radius: number) {
  current = current?.transfer?.(x, z) ?? current
  if (
    current?.contains(x, z) &&
    current.surface(x, z) - elevation(x, z) > 0.45 &&
    Math.abs(current.across(x, z)) > current.width / 2 - radius - 0.4
  )
    return false
  if (current?.contains(x, z)) return current
  const next = bridges.find((b) => b.contains(x, z) && (!b.canEnter || b.canEnter(x, z)))
  if (next && Math.abs(next.along(x, z)) > next.half && next.surface(x, z) - elevation(x, z) < 0.18)
    return next
  return undefined
}

export function structure(g: Batch, b: Bridge, world: World) {
  const w = b.width / 2,
    yaw = Math.atan2(b.s, b.c)
  const length = b.half + b.ramp
  // Keep the asphalt visible across the central reservation and both kerbs.
  g.ground(b.x, b.z, b.width, 2 * length, 0.002, 0x888783, types.concrete, yaw)
  const p = (a: number, h: number, t: number): [number, number, number] => {
    const [x, z] = b.local(a, t)
    return [x, h, z]
  }
  for (const side of [-1, 1]) {
    for (let v = -length; v < length; v += 4) {
      const end = Math.min(v + 4, length)
      const edge = side * (w - 0.22)
      g.quad(p(edge, -0.04, v), p(edge, 0.74, v), p(edge, 0.74, end), p(edge, -0.04, end), 0xbdbab1)
      // Retaining walls connect each approach to the original embankment.
      const foot = (t: number) => {
        const [x, z] = b.local(edge, t)
        return Math.abs(t) < b.half ? -1.1 : Math.min(-1.1, elevation(x, z) - b.surface(x, z) - 0.16)
      }
      g.quad(p(edge, foot(v), v), p(edge, -0.04, v), p(edge, -0.04, end), p(edge, foot(end), end), 0x857e77)
      g.rod(p(edge, 0.78, v), p(edge, 0.78, end), 0.11, 0xb9bcbb, 5)
      g.rod(p(edge, 0.78, v), p(edge, 1.15, v), 0.043, 0x767b7c, 5)
      g.rod(p(edge, 1.15, v), p(edge, 1.15, end), 0.054, 0xb1b9bc, 5)
    }
  }
  g.ground(b.x, b.z, b.width, 2 * b.half, -1.06, 0x99958f, types.concrete, yaw)
  for (const t of [-b.half, b.half]) {
    const [x, z] = b.local(0, t)
    g.box(x, -4.3, z, b.width, 8.55, 0.62, 0xb1aca4, yaw, types.panel)
    world.obstacle({
      p: [b.local(-w, t - 0.31), b.local(w, t - 0.31), b.local(w, t + 0.31), b.local(-w, t + 0.31)],
      height: Math.max(0, b.level - elevation(x, z) - 0.1),
    })
  }
}
