import { arrivalDeck } from './world.ts'
import { regionPhotos, localTour } from './region-photos.ts'
import { sites, type Place } from './sites.ts'
import { withinCentre } from './tiles.ts'
import { type Point } from './world.ts'
import type { Stream } from './stream.ts'
import type { HUD } from './hud.ts'
import { icon } from './icons.ts'
import { streetView } from './photos.ts'

const center: Place = {
  id: 'downtown',
  name: 'City Centre',
  area: 'City Centre',
  x: 303,
  z: 202,
  yaw: 0,
  pitch: -0.22,
  fact: 'Start at the glass atrium of Square One or open the detailed City Centre map.',
}
const stops = [center, ...sites]

// Keep each tap target clear of earlier pins, even where seven harbour
// destinations project onto a few pixels. Fan them out in successive rings.
export function pin(x: number, z: number, placed: Point[]): Point {
  const free = (a: number, b: number) =>
    a >= 29 && b >= 29 && a <= 921 && b <= 921 && placed.every(([u, v]) => Math.hypot(a - u, b - v) >= 66)
  if (free(x, z)) return [x, z]
  for (let r = 30; r < 1350; r += 9) {
    const count = Math.ceil((r * Math.PI) / 7)
    for (let i = 0; i < count; i++) {
      const angle = (2 * Math.PI * i) / count
      const u = x + r * Math.cos(angle),
        v = z + r * Math.sin(angle)
      if (free(u, v)) return [u, v]
    }
  }
  return [x, z]
}

// Keep the city grid parallel to the game streets. The north arrow corrects
// for the rotation used in the importer and the street-photo compass links.
export class MunicipalMap {
  stream: Stream
  hud: HUD
  scale: number
  cx: number
  cz: number
  cache?: HTMLCanvasElement
  buttons: Point[] = []
  travelling = false
  constructor(stream: Stream, hud: HUD) {
    this.stream = stream
    this.hud = hud
    const [x, z, r, t] = stream.bounds
    this.scale = 876 / Math.max(r - x, t - z)
    this.cx = (x + r) / 2
    this.cz = (z + t) / 2
  }
  nearest() {
    const { x, z } = this.hud.player
    if (this.hud.lock || withinCentre(x, z)) return
    return stops.reduce((prev, site) =>
      Math.hypot(site.x - x, site.z - z) < Math.hypot(prev.x - x, prev.z - z) ? site : prev,
    )
  }
  showNearest() {
    const place = this.nearest()
    if (!place) return false
    this.open(stops.indexOf(place))
    return true
  }
  // The star to follow: the closest card still to be found. City Centre has
  // its own landmarks until all of them are collected.
  target(anywhere = false) {
    const { player, lock, found } = this.hud
    if (!anywhere && (lock || withinCentre(player.x, player.z))) return
    let best: Place | undefined,
      distance = Infinity
    for (const site of sites) {
      const d = Math.hypot(site.x - player.x, site.z - player.z)
      if (d >= distance || found.has(site.id)) continue
      distance = d
      best = site
    }
    return best ?? this.nearest()
  }
  showTarget() {
    const place = this.target(this.hud.tracking < 0)
    if (!place) return false
    this.open(stops.indexOf(place))
    return true
  }
  show(id: string) {
    this.open(stops.findIndex((s) => s.id === id))
  }
  point(x: number, z: number): Point {
    return [475 + (x - this.cx) * this.scale, 475 - (z - this.cz) * this.scale]
  }
  base() {
    if (this.cache) return this.cache
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 950
    const g = canvas.getContext('2d')!,
      index = this.stream.index
    g.fillStyle = '#14242f'
    g.fillRect(0, 0, 950, 950)
    const trace = (ring: Point[]) => {
      g.beginPath()
      for (const [x, z] of ring) g.lineTo(...this.point(x, z))
    }
    trace(index.boundary)
    g.fillStyle = '#304651'
    g.fill()
    for (const s of index.surfaces ?? []) {
      trace(s.p)
      g.fillStyle = s.kind === 'water' ? '#247697' : '#205849'
      g.fill()
    }
    if (index.coast) {
      trace(index.coast.p)
      g.fillStyle = '#205775'
      g.fill()
      g.fillStyle = '#79b7cf'
      g.font = 'italic 24px Inter'
      g.fillText('Lake Ontario', 520, 902)
    }
    g.lineCap = g.lineJoin = 'round'
    for (const r of index.roads) {
      trace(r.p)
      g.lineWidth = r.kind === 'motorway' ? 4 : 1.65
      g.strokeStyle = r.kind === 'motorway' ? '#deb982' : '#7b929c'
      g.stroke()
    }
    for (const r of index.runways ?? []) {
      trace(r.p)
      g.fillStyle = '#b4c7cb'
      g.fill()
    }
    trace(index.boundary)
    g.lineWidth = 2
    g.strokeStyle = '#b7d1de'
    g.stroke()
    g.textAlign = 'center'
    g.fillStyle = '#e9f6fb'
    g.font = 'bold 24px Inter'
    g.fillText('N', 70, 48)
    g.save()
    g.translate(70, 78)
    g.rotate(this.stream.world.city.rotation)
    g.beginPath()
    g.moveTo(0, -24)
    g.lineTo(12, 19)
    g.lineTo(0, 13)
    g.lineTo(-12, 19)
    g.fill()
    g.restore()
    const length = this.scale * 2000
    g.fillRect(38, 902, length, 4)
    g.font = '600 21px Inter'
    g.fillText('2 km', 38 + length / 2, 890)
    this.buttons = []
    for (const s of stops) {
      const [x, z] = this.point(s.x, s.z)
      const point = pin(x, z, this.buttons)
      this.buttons.push(point)
    }
    return (this.cache = canvas)
  }
  draw(canvas: HTMLCanvasElement, selected: number, custom?: Point) {
    const g = canvas.getContext('2d')!
    g.drawImage(this.base(), 0, 0)
    const p = this.hud.player
    g.fillStyle = '#ffe8a0'
    const [px, py] = this.point(p.x, p.z)
    g.beginPath()
    g.arc(px, py, 33, 0, Math.PI * 2)
    g.fill()
    this.buttons.forEach(([x, z], i) => {
      const site = stops[i]
      const [u, v] = this.point(site.x, site.z)
      g.beginPath()
      g.moveTo(u, v)
      g.lineTo(x, z)
      g.strokeStyle = '#e7f7fe'
      g.lineWidth = 4
      g.stroke()
      g.beginPath()
      g.arc(x, z, 24, 0, Math.PI * 2)
      g.strokeStyle = '#101f28'
      g.lineWidth = 4
      g.stroke()
      g.fillStyle = i === selected ? '#54f0ce' : this.hud.found.has(site.id) ? '#ffce53' : '#edfafb'
      g.fill()
      g.fillStyle = '#10212b'
      g.font = '800 25px Inter'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(i === 0 ? 'C' : String(i), x, z + 1)
    })
    if (custom) {
      const [x, y] = this.point(...custom)
      g.beginPath()
      g.arc(x, y, 13, 0, Math.PI * 2)
      g.fillStyle = '#ffbc56'
      g.fill()
    }
    g.save()
    g.translate(px, py)
    g.rotate(p.yaw)
    g.strokeStyle = '#0e2937'
    g.lineWidth = 3
    g.fillStyle = '#ffbb52'
    g.beginPath()
    g.moveTo(0, -13)
    g.lineTo(9, 10)
    g.lineTo(0, 6)
    g.lineTo(-9, 10)
    g.closePath()
    g.fill()
    g.stroke()
    g.restore()
  }
  open(selected = -1, custom?: Point) {
    if (this.travelling) return
    const h = this.hud,
      s = stops[selected]
    const title = custom ? 'Explore this spot' : s?.name
    const photo = regionPhotos.find((item) => item.id === s?.id)
    const group = localTour(s?.id)
    const image = photo
      ? `<figure class="regionPhoto"><a href="./photos/${photo.id}.jpg" target="_blank" rel="noopener">
      <img src="./photos/${photo.id}.jpg" alt="${photo.title}" /></a>
      <figcaption><small>${photo.title} · <a href="https://commons.wikimedia.org/?curid=${photo.source}" target="_blank" rel="noopener">${photo.author} ↗</a> · ${photo.license}</small></figcaption></figure>`
      : ''
    const card = title
      ? `<div class="fact"><button class="otherSites" id="returnToCity">‹ All destinations</button><h3>${title}</h3>
      ${image}<p>${s?.fact ?? 'Fly over the selected spot, then choose a ground mode to land.'}</p>
      <div class="destinations">${s ? '<button class="primary rim" id="localWalk">Walk here</button>' : ''}
      <button class="primary rim" id="localFly">Fly here</button></div>${group ? '<button class="viewPlace switchMap" id="localCompare">Compare street photos</button>' : ''}</div>`
      : ''
    const list = stops
      .map(
        (site, i) =>
          `<button class="place" data-site="${site.id}"><span class="medal${h.found.has(site.id) ? ' found' : ''}">${i || 'C'}</span><span>${site.name}</span></button>`,
      )
      .join('')
    h.open(
      'map',
      'Mississauga',
      `<div class="mapBody citywide"><div class="cityChart"><canvas id="atlas" width="950" height="950" aria-label="Mississauga destinations"></canvas>
      <small>Choose a destination or select a spot on the map to fly there. Gold pins are cards you have found.</small>
      <small><a id="localStreet" target="_blank" rel="noopener noreferrer" href="${streetView(h.world.city, custom ? { ...center, x: custom[0], z: custom[1], pitch: 0 } : (s ?? h.player))}">Open in Google Street View ↗</a> · Coverage varies</small></div>
      <div class="cityOptions">${card || `<div class="places">${list}</div>`}
      <button class="viewPlace switchMap" id="centralMap"><i>${icon('star')}</i>City Centre landmarks</button>
      <button class="viewPlace" id="share"><i>${icon('share')}</i>Share your current spot</button></div>
      </div>`,
    )
    const back = document.getElementById('returnToCity')
    if (back) back.onclick = () => this.open()
    const canvas = h.content.querySelector<HTMLCanvasElement>('#atlas')!
    this.draw(canvas, selected, custom)
    document.getElementById('share')!.onclick = () => h.share()
    document.getElementById('centralMap')!.onclick = () => h.places(true, -1, true)
    h.content
      .querySelectorAll<HTMLButtonElement>('.place')
      .forEach((b, i) => (b.onclick = () => this.open(i)))
    canvas.onclick = (e) => {
      const rect = canvas.getBoundingClientRect()
      const x = (950 * (e.clientX - rect.left)) / rect.width,
        y = (950 * (e.clientY - rect.top)) / rect.height
      const i = this.buttons.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 33)
      if (i >= 0) this.open(i)
      else {
        const spot: Point = [this.cx + (x - 475) / this.scale, this.cz - (y - 475) / this.scale]
        if (this.stream.inside(...spot)) this.open(-1, spot)
      }
    }
    const button = document.getElementById('localFly')
    if (button) {
      const choose = async (fly: boolean, compare = false) => {
        if (this.travelling) return
        const dest = s ?? { ...center, x: custom![0], z: custom![1], yaw: 0 }
        h.content.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true))
        const active = fly ? button : document.getElementById(compare ? 'localCompare' : 'localWalk')!
        active.textContent = 'Loading…'
        const ok = await this.travel(dest, fly, button)
        if (ok && compare) h.tour.start(h.player, dest.id, group)
        if (!ok && h.panel.open && button.isConnected) {
          this.open(selected, custom)
          h.content.querySelector('.fact p')!.textContent =
            'Could not load that spot. Try another destination or check your connection.'
        }
      }
      button.onclick = () => choose(true)
      const walk = document.getElementById('localWalk')
      if (walk) walk.onclick = () => choose(false)
      const compare = document.getElementById('localCompare')
      if (compare) compare.onclick = () => choose(false, true)
      if (matchMedia('(max-width:760px)').matches) button.scrollIntoView({ block: 'nearest' })
    }
  }
  async travel(s: Place, fly = false, button?: HTMLElement) {
    if (this.travelling) return false
    this.travelling = true
    const h = this.hud,
      p = h.player
    try {
      if (!withinCentre(s.x, s.z) && !(await this.stream.prepare(s.x, s.z))) return false
      if (button && (!h.panel.open || !button.isConnected)) return false
      if (!fly && h.world.blocked(s.x, s.z, 0, 0.26, arrivalDeck(s))) return false
      h.panel.close()
      h.lock = false
      if (fly) {
        h.mode(4)
        p.stop()
        Object.assign(p, { x: s.x, z: s.z, pitch: 1.18, yaw: s.yaw, facing: s.yaw, altitude: 118 })
        while (p.altitude < 320 && h.world.blocked(p.x, p.z, p.altitude - 1, 1)) p.altitude++
        h.lastMap = 0
      } else {
        h.arrive(s)
      }
      h.view.shadow.resetRefreshCounter()
      h.next()
      return true
    } finally {
      this.travelling = false
    }
  }
  async visit(id: string) {
    const stop = stops.find((s) => s.id === id)
    if (!stop) return false
    return this.travel(stop)
  }
}
