import type { Stream } from './stream.ts'
import { landmarks, type City, type Player, type Point } from './world.ts'
import { isPath } from './streets.ts'
import { sites } from './sites.ts'

const ink = '#0a151d'
const tau = Math.PI * 2
const create = () => document.createElement('canvas')
type Ctx = CanvasRenderingContext2D
function line(g: Ctx, points: Point[]) {
  g.beginPath()
  for (const [x, z] of points) g.lineTo(x, z)
}
function dot(g: Ctx, x: number, y: number, r: number, fill: string, width = 3) {
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  g.fillStyle = fill
  g.fill()
  g.lineWidth = width
  g.strokeStyle = ink
  g.stroke()
}
function star(g: Ctx, x: number, y: number, r: number, found: boolean) {
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const size = i % 2 ? r * 0.53 : r
    g.lineTo(x + size * Math.sin((tau * i) / 10), y - size * Math.cos((tau * i) / 10))
  }
  g.closePath()
  g.fillStyle = found ? '#75ffe3' : '#ffce2e'
  g.strokeStyle = ink
  g.lineWidth = 4
  g.lineJoin = 'round'
  g.stroke()
  g.fill()
}

export const overviewOffsets = [
  [42, 21],
  [-36, -14],
  [-36, -26],
  [38, 0],
  [0, 38],
  [38, -8],
  [39, -11],
  [-42, 0],
  [-30, -32],
  [38, -17],
]

export class Atlas {
  tile = create()
  stream?: Stream
  district = new WeakMap<City, HTMLCanvasElement>()
  city: City
  player: Player
  found: Set<string>
  lastDraw = 0
  route?: Point[]
  constructor(city: City, player: Player, found: Set<string>) {
    this.city = city
    this.player = player
    this.found = found
    this.tile.width = this.tile.height = 2048
    const g = this.tile.getContext('2d')!
    g.setTransform(1, 0, 0, -1, 844, 1124)
    g.fillStyle = '#22323e'
    g.fillRect(-844, -924, 2048, 2048)
    this.paint(g, city)
    g.fillStyle = '#2889aa'
    g.fillRect(-19, 109, 44, 46)
  }
  private paint(g: Ctx, city: City) {
    for (const s of city.surfaces) {
      line(g, s.p)
      g.fillStyle = (
        {
          park: '#23594e',
          wood: '#1b5544',
          beach: '#8a836f',
          runway: '#828c95',
          water: '#2889aa',
          paving: '#293843',
          parking: '#293944',
        } as Record<string, string>
      )[s.kind]
      g.fill()
    }
    g.lineJoin = g.lineCap = 'round'
    for (const r of city.roads)
      if (isPath(r)) {
        line(g, r.p)
        g.lineWidth = r.width
        g.strokeStyle = '#445665'
        g.stroke()
      }
    for (const stroke of [true, false])
      for (const r of city.roads)
        if (!isPath(r)) {
          line(g, r.p)
          g.strokeStyle = stroke ? '#0e1c28' : r.name ? '#b0c2c8' : '#596b78'
          g.lineWidth = r.width + (stroke ? 4 : 1.5)
          g.stroke()
        }
    for (const t of city.tracks) {
      line(g, t.p)
      g.lineWidth = 1.8
      g.strokeStyle = '#99a2a8'
      g.stroke()
    }
    for (const b of city.buildings) {
      line(g, b.p)
      g.closePath()
      g.fillStyle = '#364752'
      g.fill()
      g.strokeStyle = '#172a36'
      g.lineWidth = 1
      g.stroke()
    }
  }
  draw(canvas: HTMLCanvasElement, tracking: number, overview = false) {
    const g = canvas.getContext('2d')!,
      p = this.player
    const half = canvas.width / 2,
      yaw = overview ? 0 : p.yaw
    const scale = overview ? canvas.width / 2000 : 1.17 / (1 + p.altitude / 72)
    const centerX = overview ? 180 : p.x,
      centerZ = overview ? 100 : p.z
    const map = (x: number, z: number): Point => [
      half + scale * ((x - centerX) * Math.cos(yaw) - (z - centerZ) * Math.sin(yaw)),
      half - scale * ((x - centerX) * Math.sin(yaw) + (z - centerZ) * Math.cos(yaw)),
    ]
    g.save()
    g.fillStyle = '#1e2f36'
    g.fillRect(0, 0, canvas.width, canvas.height)
    g.translate(half, half)
    g.rotate(-yaw)
    g.scale(scale, scale)
    const streets = [this.city]
    if (!overview && this.stream)
      for (const [key, tile] of this.stream.tiles) {
        const [i, j] = key.split('_').map(Number)
        const dx = 1000 * i - centerX,
          dz = centerZ - 1000 * (j + 1)
        if (Math.hypot(dx + 500, dz + 500) > 720 + half / scale) continue
        const city = tile.map
        let layer = this.district.get(city)
        if (!layer) {
          layer = create()
          layer.width = layer.height = 640
          const pen = layer.getContext('2d')!
          pen.setTransform(0.64, 0, 0, -0.64, -640 * i, 640 * (j + 1))
          this.paint(pen, city)
          this.district.set(city, layer)
        }
        g.drawImage(layer, dx, dz, 1000, 1000)
        streets.push(city)
      }
    g.drawImage(this.tile, -844 - centerX, centerZ - 1124)
    g.restore()
    if (!overview) {
      const drawn = new Set<string>()
      g.font = '600 20px Inter, sans-serif'
      g.textAlign = 'center'
      g.lineJoin = 'round'
      for (const area of streets)
        for (const road of area.roads) {
          if (!road.name || road.width < 6 || drawn.has(road.name)) continue
          for (let j = 1; j < road.p.length; j++) {
            const a = map(...road.p[j - 1]),
              b = map(...road.p[j])
            const x = (a[0] + b[0]) / 2,
              z = (a[1] + b[1]) / 2
            const d = Math.hypot(x - half, z - half)
            if (d > half - 25 || d < 74 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 112) continue
            drawn.add(road.name)
            let angle = Math.atan2(b[1] - a[1], b[0] - a[0])
            if (Math.abs(angle) > Math.PI / 2) angle += Math.PI
            g.save()
            g.translate(x, z)
            g.rotate(angle)
            g.lineWidth = 5
            g.strokeStyle = '#1b252d'
            g.fillStyle = 'white'
            const label = road.name.split(' ')[0]
            g.strokeText(label, 0, -12)
            g.fillText(label, 0, -12)
            g.restore()
          }
        }
    }
    if (this.route && !overview) {
      line(
        g,
        this.route.map(([x, z]) => map(x, z)),
      )
      for (const [width, style] of [
        [13, ink],
        [8, '#ffce53'],
      ] as const) {
        g.lineWidth = width
        g.strokeStyle = style
        g.stroke()
      }
    }
    const [px, py] = map(p.x, p.z)
    if (tracking >= 0) {
      const l = landmarks[tracking]
      g.beginPath()
      g.moveTo(px, py)
      g.lineTo(...map(l.x, l.z))
      g.lineWidth = overview ? 5 : 4
      g.strokeStyle = '#5ff5d9'
      g.setLineDash([5, 8])
      g.stroke()
      g.setLineDash([])
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    // Separate numbered badges from the player at the scale of the city overview.
    const offsets = overviewOffsets
    landmarks.forEach((l, i) => {
      let [x, y] = map(l.x, l.z)
      if (!overview) {
        const d = Math.hypot(x - half, y - half)
        if (d > half - 21 && i !== tracking) return
        if (d > half - 21) {
          x = half + ((x - half) * (half - 24)) / d
          y = half + ((y - half) * (half - 24)) / d
        }
      }
      if (overview) {
        const [dx, dy] = offsets[i]
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + dx, y + dy)
        g.lineWidth = 3
        g.strokeStyle = ink
        g.stroke()
        dot(g, x, y, 3, ink, 1)
        x += dx
        y += dy
        dot(g, x, y, 22, i === tracking ? '#ffca30' : this.found.has(l.id) ? '#61ddb7' : '#fffdf3', 4)
        g.fillStyle = ink
        g.font = '1000 23px Inter'
        g.fillText(String(i + 1), x, y + 1)
      } else star(g, x, y, 21, this.found.has(l.id))
    })
    if (!overview && this.stream)
      for (const s of sites) {
        const [x, y] = map(s.x, s.z)
        if (Math.hypot(x - half, y - half) < half - 21) star(g, x, y, 18, this.found.has(s.id))
      }
    g.save()
    g.translate(px, py)
    g.rotate(p.facing - yaw)
    const a = overview ? 0.72 : 1.27
    g.scale(a, a)
    g.beginPath()
    g.moveTo(0, -27)
    g.lineTo(19, 20)
    g.lineTo(0, 12)
    g.lineTo(-19, 20)
    g.closePath()
    g.lineJoin = 'round'
    g.lineWidth = 13
    g.strokeStyle = '#fff'
    g.stroke()
    g.lineWidth = 6
    g.strokeStyle = ink
    g.stroke()
    g.fillStyle = '#54efd0'
    g.fill()
    g.restore()
    const north = this.city.rotation - yaw
    const x = half + (half - 31) * Math.sin(north),
      y = half - (half - 31) * Math.cos(north)
    dot(g, x, y, 22, ink, 1)
    g.font = '1000 27px Inter'
    g.fillStyle = 'white'
    g.fillText('N', x, y + 1)
  }
}
