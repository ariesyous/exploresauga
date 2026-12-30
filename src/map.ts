import { landmarks, type City, type Player, type Point } from './world.ts'
import { isPath } from './city.ts'

const ink = '#172d40'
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
  g.fillStyle = found ? '#23c499' : '#ffce2e'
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
]

export class Atlas {
  tile = create()
  city: City
  player: Player
  found: Set<string>
  lastDraw = 0
  constructor(city: City, player: Player, found: Set<string>) {
    this.city = city
    this.player = player
    this.found = found
    this.tile.width = this.tile.height = 2048
    const g = this.tile.getContext('2d')!
    g.setTransform(1, 0, 0, -1, 844, 1124)
    g.fillStyle = '#efdfc0'
    g.fillRect(-844, -924, 2048, 2048)
    for (const s of city.surfaces) {
      line(g, s.p)
      g.fillStyle = (
        { park: '#9bd27c', water: '#65cde4', paving: '#ebddc3', parking: '#ded4bf' } as Record<string, string>
      )[s.kind]
      g.fill()
    }
    g.lineJoin = g.lineCap = 'round'
    for (const r of city.roads)
      if (isPath(r)) {
        line(g, r.p)
        g.lineWidth = r.width
        g.strokeStyle = '#fff4d8'
        g.stroke()
      }
    for (const stroke of [true, false])
      for (const r of city.roads)
        if (!isPath(r)) {
          line(g, r.p)
          g.strokeStyle = stroke ? '#b9b3a5' : '#fffef6'
          g.lineWidth = r.width + (stroke ? 4 : 1.5)
          g.stroke()
        }
    for (const b of city.buildings) {
      line(g, b.p)
      g.closePath()
      g.fillStyle = '#c8bda9'
      g.fill()
      g.strokeStyle = '#b4ab98'
      g.lineWidth = 1
      g.stroke()
    }
    g.fillStyle = '#85cfdf'
    g.fillRect(-19, 109, 44, 46)
  }
  draw(canvas: HTMLCanvasElement, tracking: number, overview = false) {
    const g = canvas.getContext('2d')!,
      p = this.player
    const half = canvas.width / 2,
      yaw = overview ? 0 : p.yaw
    const scale = overview ? canvas.width / 2000 : 1.44
    const centerX = overview ? 180 : p.x,
      centerZ = overview ? 100 : p.z
    const map = (x: number, z: number): Point => [
      half + scale * ((x - centerX) * Math.cos(yaw) - (z - centerZ) * Math.sin(yaw)),
      half - scale * ((x - centerX) * Math.sin(yaw) + (z - centerZ) * Math.cos(yaw)),
    ]
    g.save()
    g.fillStyle = '#9abb92'
    g.fillRect(0, 0, canvas.width, canvas.height)
    g.translate(half, half)
    g.rotate(-yaw)
    g.scale(scale, scale)
    g.drawImage(this.tile, -844 - centerX, centerZ - 1124)
    g.restore()
    const [px, py] = map(p.x, p.z)
    if (tracking >= 0) {
      const l = landmarks[tracking]
      g.beginPath()
      g.moveTo(px, py)
      g.lineTo(...map(l.x, l.z))
      g.lineWidth = overview ? 5 : 4
      g.strokeStyle = '#ed7d2f'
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
        g.font = '1000 23px Nunito'
        g.fillText(String(i + 1), x, y + 1)
      } else star(g, x, y, 21, this.found.has(l.id))
    })
    g.save()
    g.translate(px, py)
    g.rotate(p.yaw - yaw)
    const a = overview ? 0.72 : 1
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
    g.fillStyle = '#12aedd'
    g.fill()
    g.restore()
    const north = this.city.rotation - yaw
    const x = half + (half - 31) * Math.sin(north),
      y = half - (half - 31) * Math.cos(north)
    dot(g, x, y, 22, ink, 1)
    g.font = '1000 27px Nunito'
    g.fillStyle = 'white'
    g.fillText('N', x, y + 1)
  }
}
