import data from './drive-routes.json' with { type: 'json' }
import { advanceDeck, type Bridge } from './bridges.ts'
import { surfaceHeight } from './terrain.ts'
import type { Player, Point } from './world.ts'

export type Route = {
  id: string
  name: string
  about: string
  metres: number
  yaw: number
  line: Point[]
  gates: Point[]
}
// Plotted along mapped streets by scripts/drive-routes.mjs.
export const routes = data as unknown as Route[]
export const gateRadius = 15

/** Average speeds in km/h that earn each medal. */
export const medals = [
  { name: 'Gold', kmh: 56, color: '#ffce53' },
  { name: 'Silver', kmh: 46, color: '#d5e0e8' },
  { name: 'Bronze', kmh: 34, color: '#d99a6c' },
] as const
export const target = (route: Route, kmh: number) => Math.round(route.metres / (kmh / 3.6))
export const medal = (route: Route, seconds: number) => medals.find((m) => seconds <= target(route, m.kmh))
export function clock(seconds: number) {
  const tenths = Math.floor(seconds * 10 + 1e-6)
  const s = Math.floor(tenths / 10)
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '.' + (tenths % 10)
}

// Follow the route once to learn which gates stand on a bridge, including
// where another road crosses above or below.
function decks(route: Route) {
  const found: (Bridge | undefined)[] = []
  let bridge: Bridge | undefined,
    gate = 0
  for (let i = 1; i < route.line.length && gate < route.gates.length; i++) {
    const [a, b] = route.line[i - 1],
      [c, d] = route.line[i]
    const length = Math.hypot(c - a, d - b)
    for (let s = 0; s < length; s += 2) {
      const x = a + ((c - a) * s) / length,
        z = b + ((d - b) * s) / length
      const next = advanceDeck(bridge, x, z, 1)
      if (next !== false) bridge = next
      if (gate < route.gates.length && Math.hypot(route.gates[gate][0] - x, route.gates[gate][1] - z) < 2.5)
        found[gate++] = bridge
    }
  }
  return route.gates.map((_, i) => found[i])
}

// One attempt at a route. The clock starts when the car first moves and only
// runs while the city does, so opening a menu never costs any time.
export class Drive {
  route: Route
  gate = 0
  time = 0
  started = false
  finished = false
  private bridges: (Bridge | undefined)[]
  constructor(route: Route) {
    this.route = route
    this.bridges = decks(route)
  }
  /** Returns true when a gate was passed during this step. */
  step(p: Player, dt: number) {
    if (this.finished) return false
    if (!this.started) {
      if (Math.abs(p.speed) < 0.1) return false
      this.started = true
    }
    this.time += dt
    const [x, z] = this.route.gates[this.gate]
    if (Math.hypot(p.x - x, p.z - z) > gateRadius) return false
    this.gate++
    this.finished = this.gate === this.route.gates.length
    return true
  }
  place(i: number) {
    const [x, z] = this.route.gates[i]
    const bridge = this.bridges[i]
    return { x, z, y: bridge?.surface(x, z) ?? surfaceHeight(x, z), yaw: heading(this.route, [x, z]) }
  }
  /** Where to put the car back after a wrong turn: the last gate, or the start. */
  resume() {
    if (!this.gate)
      return { x: this.route.line[0][0], z: this.route.line[0][1], yaw: this.route.yaw, bridge: undefined }
    const i = this.gate - 1
    const { x, z, yaw } = this.place(i)
    return { x, z, yaw, bridge: this.bridges[i] }
  }
}

/** Direction of travel where the route passes a point. */
export function heading({ line }: Route, [x, z]: Point) {
  let nearest = Infinity,
    yaw = 0
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      dx = line[i][0] - a,
      dz = line[i][1] - b
    const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
    const d = Math.hypot(x - a - t * dx, z - b - t * dz)
    if (d < nearest) {
      nearest = d
      yaw = Math.atan2(dx, dz)
    }
  }
  return yaw
}

export type Best = Record<string, number>
export const bestKey = 'exploresauga.drives'
export function loadBest(value: string | null): Best {
  const best: Best = {}
  try {
    const saved = JSON.parse(value || '{}')
    for (const { id } of routes)
      if (typeof saved?.[id] === 'number' && saved[id] > 0 && Number.isFinite(saved[id])) best[id] = saved[id]
  } catch {
    /* Ignore corrupt data. */
  }
  return best
}
