// Original produce silhouettes for the two vinyl displays along Hurontario.
// The sign atlas reserves a 1024 by 128 design area per row.
import { random } from './spatial.ts'

export function marketWindow(g: CanvasRenderingContext2D, variant: number) {
  const r = random(4033 + variant)
  const paper = g.createLinearGradient(0, 0, 0, 128)
  paper.addColorStop(0, '#fff4d9')
  paper.addColorStop(0.7, '#ffe3a4')
  paper.addColorStop(1, '#e3b771')
  g.fillStyle = paper
  g.fillRect(0, 0, 1024, 128)
  const ellipse = (
    x: number,
    y: number,
    w: number,
    h: number,
    angle: number,
    ink: string | CanvasGradient,
  ) => {
    g.fillStyle = ink
    g.beginPath()
    g.ellipse(x, y, w, h, angle, 0, 2 * Math.PI)
    g.fill()
  }
  const fruit = (x: number, y: number, size: number, colour: string) => {
    const light = g.createRadialGradient(x - size * 0.36, y - size * 0.48, size * 0.05, x, y, size)
    light.addColorStop(0, '#fff0c2')
    light.addColorStop(0.28, colour)
    light.addColorStop(0.82, colour)
    light.addColorStop(1, '#9d5129')
    ellipse(x, y, size, size * 0.93, 0, light)
    ellipse(x + size * 0.24, y - size * 0.97, size * 0.4, size * 0.123, -0.53, '#61732a')
  }
  const palette = ['#69883a', '#e19b20', '#d95222', '#aa3926', '#ebac36', '#9eaf42']
  for (let i = 0; i < 6; i++) {
    const x = 86 + i * 165 + (r() - 0.5) * 25
    const u = i + variant
    const base = 104 - 20 * r()
    ellipse(x, base + 8, 70, 6, 0.02, '#ce995b')
    for (let j = 0; j < 10; j++) {
      const a = r() * 3.1
      ellipse(x + 42 * Math.cos(a), base - 38 * Math.sin(a), 26, 7, -a, r() > 0.5 ? '#a3ae47' : '#739047')
    }
    for (let j = 0; j < 8; j++) {
      const w = j < 3 ? 26 : 18
      fruit(
        x + ((j % 3) - 1) * (w * 1.52) + (r() - 0.5) * 18,
        base - 47 + Math.floor(j / 3) * 22,
        w * 0.72 + r() * 7,
        palette[(u + Math.floor(j / 3)) % 6],
      )
    }
    if (u % 2 === 1) {
      // Light falls across the lip and lattice of a wooden punnet.
      g.fillStyle = '#ac5c27'
      g.beginPath()
      g.moveTo(x - 61, base - 14)
      g.lineTo(x + 61, base - 14)
      g.lineTo(x + 45, base + 18)
      g.lineTo(x - 45, base + 18)
      g.fill()
      for (let j = -5; j <= 5; j++) {
        g.strokeStyle = '#dda95e'
        g.lineWidth = 7
        g.beginPath()
        g.moveTo(x + j * 11, base - 14)
        g.lineTo(x + j * 8.5, base + 17)
        g.stroke()
      }
      g.fillStyle = '#73401e'
      g.fillRect(x - 65, base - 16, 130, 6)
      g.fillRect(x - 52, base + 9, 104, 4)
    }
  }
}
