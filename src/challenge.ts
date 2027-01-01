import { save, saved, meters, type HUD } from './hud.ts'
import { icon } from './icons.ts'
import { photos, type Photo } from './photos.ts'
import { localPhotos } from './region-photos.ts'
import type { Point } from './world.ts'

export const rounds = 5
export const perfect = 1000
export const scoreKey = 'exploresauga.photos'
export const bestScore = () => {
  const value = Number(saved(scoreKey))
  return Number.isInteger(value) && value > 0 && value <= rounds * perfect ? value : 0
}
/** Full marks within 150 m, then about half for every 1.7 km. */
export const score = (distance: number) => Math.round(perfect * Math.exp(-Math.max(0, distance - 150) / 2500))

// One photo from each of five different corners of the city, so a round never
// shows the same plaza twice.
export function deal(pool: Photo[], count: number, rng = Math.random) {
  const rest = [...pool],
    hand: Photo[] = []
  while (hand.length < count && rest.length) {
    const [shot] = rest.splice(Math.floor(rng() * rest.length), 1)
    if (hand.every((p) => Math.hypot(p.x - shot.x, p.z - shot.z) > 700)) hand.push(shot)
  }
  return hand
}

export class PhotoChallenge {
  private hud: HUD
  private shots = deal([...photos, ...localPhotos], rounds)
  private round = 0
  private total = 0
  private guess?: Point
  constructor(hud: HUD) {
    this.hud = hud
  }
  start() {
    this.ask()
  }
  private chart(answer?: Photo) {
    const region = this.hud.region!
    const canvas = this.hud.content.querySelector<HTMLCanvasElement>('#atlas')!
    const g = canvas.getContext('2d')!
    g.drawImage(region.base(), 0, 0)
    const dot = ([x, z]: Point, color: string) => {
      const [u, v] = region.point(x, z)
      g.beginPath()
      g.arc(u, v, 17, 0, Math.PI * 2)
      g.fillStyle = color
      g.fill()
      g.lineWidth = 6
      g.strokeStyle = '#0a151d'
      g.stroke()
    }
    if (answer && this.guess) {
      g.beginPath()
      g.moveTo(...region.point(...this.guess))
      g.lineTo(...region.point(answer.x, answer.z))
      g.setLineDash([14, 12])
      g.lineWidth = 6
      g.strokeStyle = '#fff'
      g.stroke()
      g.setLineDash([])
    }
    if (this.guess) dot(this.guess, '#ffce53')
    if (answer) dot([answer.x, answer.z], '#55f0d1')
    return canvas
  }
  private page(shot: Photo, side: string, revealed: boolean) {
    const credit = revealed
      ? `<a href="https://commons.wikimedia.org/?curid=${shot.source}" target="_blank" rel="noopener">${shot.author} ↗</a>`
      : shot.author
    this.hud.open(
      'map',
      `Photo ${this.round + 1} of ${this.shots.length}`,
      `<div class="mapBody citywide guess"><div><figure class="regionPhoto"><img src="./photos/${shot.id}.jpg" alt="${revealed ? shot.title : 'Mystery street photo'}" />
      <figcaption><small>${shot.year} · ${credit} · ${shot.licence}</small></figcaption></figure>${side}</div>
      <canvas id="atlas" width="950" height="950" aria-label="Mississauga without labels"></canvas></div>`,
    )
  }
  private ask() {
    const shot = this.shots[this.round]
    this.guess = undefined
    this.page(
      shot,
      `<p id="prompt" aria-live="polite">Where was this photo taken? Tap the map to place your pin.</p>
      <button class="primary rim" id="confirm" disabled>Choose a spot first</button>`,
      false,
    )
    const canvas = this.chart()
    const confirm = document.getElementById('confirm') as HTMLButtonElement
    canvas.onclick = (e) => {
      const region = this.hud.region!
      const rect = canvas.getBoundingClientRect()
      const x = (950 * (e.clientX - rect.left)) / rect.width,
        y = (950 * (e.clientY - rect.top)) / rect.height
      this.guess = [region.cx + (x - 475) / region.scale, region.cz - (y - 475) / region.scale]
      this.chart()
      confirm.disabled = false
      confirm.textContent = 'Confirm guess'
    }
    confirm.onclick = () => this.reveal()
  }
  private reveal() {
    const shot = this.shots[this.round]
    const distance = Math.hypot(this.guess![0] - shot.x, this.guess![1] - shot.z)
    const points = score(distance)
    this.total += points
    const last = this.round + 1 === this.shots.length
    this.hud.sound.pause(false)
    if (points > 600) this.hud.sound.chime('card')
    this.page(
      shot,
      `<div class="result"><strong>${points.toLocaleString('en-CA')}</strong><span>${meters(distance)} away</span></div>
      <p>${shot.title}</p>
      <button class="primary rim" id="confirm">${last ? 'See your score' : 'Next photo'} <i>${icon('arrow')}</i></button>`,
      true,
    )
    this.chart(shot)
    const next = document.getElementById('confirm')!
    next.onclick = () => {
      this.round++
      if (last) this.finish()
      else this.ask()
    }
    next.focus({ preventScroll: true })
  }
  private finish() {
    const old = bestScore()
    const record = this.total > old
    if (record) save(scoreKey, String(this.total))
    this.hud.open(
      'finish',
      'Photo challenge',
      `<div class="result"><strong>${this.total.toLocaleString('en-CA')}</strong><span>of ${(this.shots.length * perfect).toLocaleString('en-CA')}</span></div>
      <p>${record ? (old ? 'A new best score.' : 'Your first score. Play again to beat it.') : `Your best is ${old.toLocaleString('en-CA')}.`}</p>
      <button class="primary rim" id="again"><i>${icon('reset')}</i>Play again</button>
      <button class="viewPlace" id="more"><i>${icon('flag')}</i>Things to do</button>`,
    )
    document.getElementById('again')!.onclick = () => new PhotoChallenge(this.hud).start()
    document.getElementById('more')!.onclick = () => this.hud.play.open()
  }
}
