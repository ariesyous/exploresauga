import type { Mesh } from '@babylonjs/core/Meshes/mesh.js'
import { regionalBridges, type Bridge } from './bridges.ts'
import { coupe } from './car.ts'
import { Batch } from './geometry.ts'
import { person } from './props.ts'
import { random } from './spatial.ts'
import { isPath } from './streets.ts'
import { elevation, grade } from './terrain.ts'
import { downtown } from './tiles.ts'
import type { Stream } from './stream.ts'
import type { View } from './render.ts'
import type { Player, Point, Road, World } from './world.ts'

type Lane = { road: Road; points: Point[]; lengths: number[]; total: number; bridge?: Bridge }
type Actor = {
  mesh: Mesh
  walking: boolean
  speed: number
  pace: number
  lane?: Lane
  along: number
  offset: number
  stride: number
}
const paints = [0xe8e9e6, 0x9aa4ad, 0x262c35, 0x2f4f7a, 0x8e2b2b, 0x56636b, 0x3f6b57, 0xc9b38c]
const shirts = [0xd9574a, 0x3f78b5, 0xe0b64a, 0x4b9a77, 0x7d5fa8, 0xdfe3e6, 0x344a5c]
const at = ([x, z]: Point) => Math.round(x * 2) + ',' + Math.round(z * 2)

/** Streets cars use and paths people use, outside the modelled City Centre traffic. */
export const carries = (road: Road, walking: boolean) =>
  road.p.length > 1 &&
  !(road.layer && !regionalBridges.some((b) => b.carries(road))) &&
  (walking
    ? isPath(road) && road.kind !== 'steps'
    : !isPath(road) && road.width >= 6 && !!road.name && road.kind !== 'service')

export function lane(road: Road, reverse: boolean): Lane {
  const points = reverse ? [...road.p].reverse() : road.p
  const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]))
  return {
    road,
    points,
    lengths,
    total: lengths.reduce((a, b) => a + b, 0),
    bridge: regionalBridges.find((b) => b.carries(road)),
  }
}
export function position({ points, lengths }: Lane, along: number, offset: number) {
  let i = 0
  while (along > lengths[i] && i + 1 < lengths.length) along -= lengths[i++]
  const [a, b] = points[i],
    [c, d] = points[i + 1]
  const angle = Math.atan2(c - a, d - b),
    t = along / (lengths[i] || 1)
  return {
    x: a + (c - a) * t + offset * Math.cos(angle),
    z: b + (d - b) * t - offset * Math.sin(angle),
    angle,
  }
}

// Mapped streets are split at every change of lanes or speed limit. Join them
// end to end so a car carries on through the junction instead of vanishing.
export function onward(current: Lane, roads: Map<string, Road[]>, walking: boolean, rng: () => number) {
  const end = current.points.at(-1)!,
    before = current.points.at(-2)!
  const course = Math.atan2(end[0] - before[0], end[1] - before[1])
  const options: { lane: Lane; weight: number }[] = []
  for (const road of roads.get(at(end)) ?? []) {
    if (road === current.road || !carries(road, walking)) continue
    for (const reverse of [false, true]) {
      if (reverse && road.oneway && !walking) continue
      const next = lane(road, reverse)
      if (at(next.points[0]) !== at(end)) continue
      const [a, b] = next.points
      const turn = Math.abs(Math.sin((Math.atan2(b[0] - a[0], b[1] - a[1]) - course) / 2))
      if (turn < 0.8) options.push({ lane: next, weight: 1.05 - turn })
    }
  }
  let pick = rng() * options.reduce((a, o) => a + o.weight, 0)
  return options.find((o) => (pick -= o.weight) <= 0)?.lane
}

// A small cast follows the visitor from one neighbourhood to the next. They
// join beyond the nearest buildings and leave once they fall behind.
export class DistrictLife {
  private view: View
  private stream: Stream
  private actors: Actor[] = []
  private ends = new WeakMap<World, Map<string, Road[]>>()
  private rng = random(5190)
  private wait = 0
  constructor(view: View, stream: Stream) {
    this.view = view
    this.stream = stream
  }
  private joints(world: World) {
    let joints = this.ends.get(world)
    if (!joints) {
      joints = new Map()
      for (const road of world.city.roads)
        for (const key of new Set([at(road.p[0]), at(road.p.at(-1)!)])) {
          if (!joints.has(key)) joints.set(key, [])
          joints.get(key)!.push(road)
        }
      this.ends.set(world, joints)
    }
    return joints
  }
  private actor(walking: boolean): Actor {
    const g = new Batch(),
      { rng } = this
    const pick = (list: number[]) => list[Math.floor(rng() * list.length)]
    if (walking) person(g, pick(shirts), pick([0xc07b54, 0xf7b98f, 0x8a5636]), pick([0x26323c, 0x486c98]))
    else coupe(g, pick(paints), true)
    const mesh = this.view.mesh(g, walking ? 'pedestrian' : 'traffic')
    mesh.setEnabled(false)
    const pace = walking ? 0.95 + 0.5 * rng() : 9 + 5 * rng()
    return { mesh, walking, pace, speed: pace, along: 0, offset: 0, stride: 0 }
  }
  private place(actor: Actor, p: Player, opening: boolean) {
    const reach = actor.walking ? 120 : 260,
      near = opening ? 12 : actor.walking ? 60 : 130
    const tiles = [...this.stream.tiles.values()]
    for (let attempt = 0; attempt < 12 && tiles.length; attempt++) {
      const angle = this.rng() * Math.PI * 2,
        d = near + (reach - near) * this.rng()
      const x = p.x + Math.cos(angle) * d,
        z = p.z + Math.sin(angle) * d
      const world = tiles[Math.floor(this.rng() * tiles.length)].world
      const road = world.nearestRoad(x, z, 26, (r) => carries(r, actor.walking))
      if (!road) continue
      const next = lane(road.road, !road.road.oneway && this.rng() < 0.5)
      // Choose the point of the lane closest to the one found.
      let along = 0,
        best = Infinity
      for (let s = 0; s < next.total; s += 6) {
        const q = position(next, s, 0)
        const gap = Math.hypot(q.x - x, q.z - z)
        if (gap < best) {
          best = gap
          along = s
        }
      }
      const q = position(next, along, 0)
      const clear = Math.hypot(q.x - p.x, q.z - p.z)
      if (clear < near || downtown(q.x, q.z)) continue
      if (
        this.actors.some((a) => a !== actor && a.lane?.road === road.road && Math.abs(a.along - along) < 18)
      )
        continue
      actor.lane = next
      actor.along = along
      this.steer(actor)
      return
    }
  }
  private steer(actor: Actor) {
    const { road } = actor.lane!
    actor.offset = actor.walking
      ? road.width * 0.18
      : road.oneway
        ? road.width > 7
          ? road.width * 0.22 * (actor.pace > 11.5 ? -1 : 1)
          : 0
        : road.width * 0.24
  }
  update(p: Player, dt: number, show: boolean) {
    const { view } = this
    if (!show || p.altitude > 190 || !this.stream.tiles.size || downtown(p.x, p.z)) {
      for (const a of this.actors) {
        a.mesh.setEnabled(false)
        a.lane = undefined
      }
      this.wait = 0
      return
    }
    const size = view.reduced ? [7, 7] : [16, 14]
    const opening = !this.wait
    this.wait ||= 1
    const counts = [0, 0]
    for (const a of this.actors) counts[+a.walking]++
    for (const walking of [false, true])
      // Build one per frame so the whole cast never arrives in a single hitch.
      if (counts[+walking] < size[+walking]) this.actors.push(this.actor(walking))
    let placed = 0
    for (const a of this.actors) {
      if (!a.lane) {
        a.mesh.setEnabled(false)
        if (placed++ < 3) this.place(a, p, opening)
        if (!a.lane) continue
      }
      let q = position(a.lane, a.along, a.offset)
      // Brake for the player, for anyone crossing and for the car in front.
      const ahead = (x: number, z: number, side: number) => {
        const dx = x - q.x,
          dz = z - q.z
        const forward = dx * Math.sin(q.angle) + dz * Math.cos(q.angle)
        return forward > 0 && Math.abs(dx * Math.cos(q.angle) - dz * Math.sin(q.angle)) < side
          ? forward
          : Infinity
      }
      let gap = p.altitude < 4 ? ahead(p.x, p.z, a.walking ? 0.8 : 2.3) : Infinity
      if (!a.walking)
        for (const other of this.actors)
          if (other !== a && other.lane && other.mesh.isEnabled())
            gap = Math.min(
              gap,
              ahead(other.mesh.position.x, other.mesh.position.z, other.walking ? 1.3 : 1.7),
            )
      const room = Math.max(0, gap - (a.walking ? 1.1 : 6.5))
      const wanted = Math.min(a.pace, a.walking ? room : Math.sqrt(2 * 5 * room))
      a.speed += (wanted - a.speed) * (1 - Math.exp(-dt * (wanted < a.speed ? 9 : 1.6)))
      a.along += a.speed * dt
      a.stride += a.speed * dt
      if (a.along >= a.lane.total) {
        const over = a.along - a.lane.total
        const [x, z] = a.lane.points.at(-1)!
        let next: Lane | undefined
        for (const { world } of this.stream.tiles.values())
          if ((next = onward(a.lane, this.joints(world), a.walking, this.rng))) break
        a.lane =
          next ?? (a.walking ? lane(a.lane.road, at(a.lane.points[0]) === at(a.lane.road.p[0])) : undefined)
        a.along = over
        if (!a.lane || downtown(x, z)) {
          a.lane = undefined
          a.mesh.setEnabled(false)
          continue
        }
        this.steer(a)
      }
      q = position(a.lane, a.along, a.offset)
      const d = Math.hypot(q.x - p.x, q.z - p.z)
      if (d > (a.walking ? 170 : 340)) {
        a.lane = undefined
        a.mesh.setEnabled(false)
        continue
      }
      const { bridge } = a.lane
      a.mesh.setEnabled(true)
      a.mesh.position.set(
        q.x,
        (bridge?.surface(q.x, q.z) ?? elevation(q.x, q.z)) +
          0.055 +
          (a.walking ? 0.035 * Math.abs(Math.sin(a.stride * 4)) : 0),
        q.z,
      )
      if (a.walking) a.mesh.rotation.set(0, q.angle, 0.03 * Math.sin(a.stride * 4))
      else {
        const { pitch, roll } = grade(q.x, q.z, q.angle, 1.39, bridge)
        a.mesh.rotation.set(pitch, q.angle, roll)
      }
    }
  }
}
