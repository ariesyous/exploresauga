import { localPhotos, localTour, walkingPose } from './region-photos.ts'
import { atSite, sites } from './sites.ts'
import { Play } from './play.ts'
import { Sound } from './audio.ts'
import { moodNames, moods, type Mood } from './mood.ts'
import { share, spotParam, type Spot } from './share.ts'
import { withinCentre } from './tiles.ts'
import type { MunicipalMap } from './municipal-map.ts'
import { Tour } from './tour.ts'
import {
  streetView,
  photos,
  frontageViews,
  mallArrivals,
  civicArrivals,
  speckArrivals,
  type Pose,
} from './photos.ts'
import { Atlas, overviewOffsets } from './map.ts'
import { icon, type Icon } from './icons.ts'
import { Controls } from './input.ts'
import {
  arrivalDeck,
  atLandmark,
  flightKmh,
  landmarks,
  modes,
  loadProgress,
  storageKey,
  clamp,
  type Player,
  type World,
} from './world.ts'
import type { View } from './render.ts'

const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
export const initIcons = () =>
  document
    .querySelectorAll<HTMLElement>('i[data-icon]')
    .forEach((i) => (i.innerHTML = icon(i.dataset.icon as Icon)))
const distance = (p: Player, i: number) => Math.hypot(p.x - landmarks[i].x, p.z - landmarks[i].z)
export const meters = (d: number) => (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m')
export function saved(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function save(key: string, v: string) {
  try {
    localStorage.setItem(key, v)
    return true
  } catch {
    return false
  }
}
const settingsKey = 'exploresauga.preferences'
export class HUD {
  panel = $<HTMLDialogElement>('#panel')
  content = $('#content')
  found = loadProgress(saved(storageKey))
  player: Player
  world: World
  view: View
  tour: Tour
  input: Controls
  private touch: boolean
  atlas: Atlas
  region?: MunicipalMap
  prepareView?: (x: number, z: number) => void
  tracking = -1
  timer = 0
  sound = new Sound()
  play: Play
  // Arrivals start in first person to match the photos. Forget that as soon
  // as the player picks a ride or a camera of their own.
  private arrived = false
  motion = !matchMedia('(prefers-reduced-motion:reduce)').matches
  lastMap = 0
  marker = $('#marker')
  speed = $('#speed')
  gear = $('#gear')
  arc = $('#speedArc')
  mini = $<HTMLCanvasElement>('#mini')
  lock = false
  constructor(player: Player, world: World, view: View, canvas: HTMLCanvasElement) {
    this.view = view
    this.world = world
    this.player = player
    this.input = new Controls(canvas, player, (k) => this.key(k))
    this.touch = view.mobile || navigator.maxTouchPoints > 0 || matchMedia('(any-pointer: coarse)').matches
    this.tour = new Tour(world, view, this.input, (observer) => this.arrive(observer))
    this.play = new Play(this)
    this.count()
    this.atlas = new Atlas(world.city, player, this.found)
    try {
      const prefs = JSON.parse(saved(settingsKey) || '{}')
      if (typeof prefs.touch === 'boolean') this.touch = prefs.touch
      if (typeof prefs.reduced === 'boolean') view.reduced = prefs.reduced
      if (typeof prefs.motion === 'boolean') this.motion = prefs.motion
      if (typeof prefs.sound === 'boolean') this.sound.on = prefs.sound
      if (typeof prefs.volume === 'number') this.sound.volume = clamp(prefs.volume, 0, 1)
      if (moods.includes(prefs.mood)) view.mood = prefs.mood
      if (typeof prefs.look === 'number') this.input.sensitivity = clamp(prefs.look, 0.5, 2)
      if (typeof prefs.flightLimit === 'number')
        player.flightLimit = clamp(prefs.flightLimit, flightKmh.min, flightKmh.max)
      player.autoCenter = prefs.autoCenter !== false
      player.followPitch = prefs.followPitch === true
      this.input.invertX = prefs.invertX === true
      this.input.invertY = prefs.invertY === true
      this.input.capture = prefs.capture === true && !!canvas.requestPointerLock
    } catch {
      /* Use platform defaults if unavailable. */
    }
    document.documentElement.classList.toggle('touch', this.touch)
    document.documentElement.dataset.motion = this.motion ? 'on' : 'off'
    view.resize()
    this.next()
    $('#modes').innerHTML = modes
      .map(
        (m, i) =>
          `<button title="${m} (${i + 1})" aria-label="${m}" aria-pressed="false"><i>${icon(m)}</i>${m}<kbd>${i + 1}</kbd></button>`,
      )
      .join('')
    document
      .querySelectorAll<HTMLButtonElement>('#modes button')
      .forEach((b, i) => (b.onclick = () => this.mode(i)))
    document.addEventListener('pointerlockchange', () => this.mouseHint())
    this.mouseHint()
    this.mode(3)
    $('#marker').onclick = () => {
      if (this.play.drive) this.play.open()
      else if (!this.region?.showTarget()) this.places(true, this.tracking)
    }
    $('#photos').onclick = () => this.showPhotos()
    $('#camera').onclick = () => this.camera()
    $('#home').onclick = () => this.reset()
    $('#location').onclick = $('#map').onclick = () => this.places(true)
    $('#collection').onclick = () => this.places(false)
    $('#play').onclick = () => this.play.open()
    $('#settings').onclick = () => this.settings()
    $('#guide').onclick = $('#hints').onclick = () => this.help()
    $('#close').onclick = () => this.panel.close()
    this.panel.onclick = (e) => {
      if (e.target === this.panel) {
        const r = this.panel.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          this.panel.close()
      }
    }
    this.panel.onclose = () => {
      canvas.focus({ preventScroll: true })
      this.input.clear()
      this.sound.pause(false)
    }
    this.update()
  }
  key(key: string) {
    if (this.tour.active) return this.tour.key(key)
    if (key === 'KeyV') this.showPhotos()
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(key)) this.mode(+key.at(-1)! - 1)
    if (key === 'KeyC') this.camera()
    if (key === 'KeyG') this.region?.open()
    if (key === 'KeyM') this.places(true)
    if (key === 'KeyL') this.places(false)
    if (key === 'KeyP') this.play.open()
    if (key === 'KeyN') this.mute()
    if (key === 'KeyR') this.reset()
    if (key === 'KeyH' || key === 'Slash') this.help()
    if (key === 'Escape') this.settings()
  }
  /** Cards that can be found in this session. */
  get total() {
    return landmarks.length + (this.region ? sites.length : 0)
  }
  count() {
    $('#count').textContent = String(this.found.size)
    $('#total').textContent = String(this.total)
  }
  private mute() {
    this.sound.toggle()
    this.savePreferences()
    this.notice(this.sound.on ? 'Sound on' : 'Sound off')
  }
  /** Follow a shared link. Returns false if its streets could not load. */
  async goTo(spot: Spot) {
    const { player: p, region } = this
    if (!withinCentre(spot.x, spot.z) && !(await region?.stream.prepare(spot.x, spot.z))) return false
    if (spot.mode === 4) {
      this.mode(4)
      p.stop()
      Object.assign(p, { x: spot.x, z: spot.z, yaw: spot.yaw, facing: spot.yaw, pitch: spot.pitch })
      p.altitude = spot.altitude
      while (p.altitude < 320 && this.world.blocked(p.x, p.z, p.altitude - 1, 0.85)) p.altitude++
      this.lastMap = 0
      return true
    }
    // Mapped buildings can change after a link is made. Step to open ground.
    const deck = arrivalDeck(spot)
    let clear: Spot | undefined
    for (let r = 0; r <= 40 && !clear; r += 2)
      for (let i = 0; i < (r ? 12 : 1) && !clear; i++) {
        const x = spot.x + r * Math.cos((i * Math.PI) / 6),
          z = spot.z + r * Math.sin((i * Math.PI) / 6)
        if (!this.world.blocked(x, z, 0, 0.3, r ? undefined : deck))
          clear = { ...spot, x, z, onDeck: !r && spot.onDeck }
      }
    if (!clear) return false
    this.arrive(clear)
    if (spot.mode) this.mode(spot.mode)
    this.next()
    return true
  }
  get link() {
    return location.origin + location.pathname + '?at=' + spotParam(this.world.city, this.player)
  }
  async share() {
    const { link } = this
    const result = await share(link, 'ExploreSauga · ' + this.world.street(this.player.x, this.player.z))
    if (result === 'cancelled') return
    if (result === 'failed') {
      this.open(
        'share',
        'Share this spot',
        '<p>Copy this link to bring someone to the same place.</p><input id="shareLink" readonly aria-label="Link to this spot" />',
      )
      const input = $<HTMLInputElement>('#shareLink')
      input.value = link
      input.select()
      return
    }
    this.panel.close()
    this.notice(result === 'copied' ? 'Link to this spot copied' : 'Spot shared')
  }
  showPhotos() {
    if (this.region) {
      const { x, z } = this.player
      const distance = (shot: (typeof localPhotos)[number]) => {
        const { x: u, z: v } = walkingPose(shot)
        return Math.hypot(u - x, v - z)
      }
      const nearest = localPhotos.reduce((a, b) => (distance(b) < distance(a) ? b : a))
      if (distance(nearest) < 220) return this.tour.start(this.player, nearest.id, localTour(nearest.id))
    }
    if (!this.region?.showNearest()) this.tour.start(this.player)
  }
  mouseHint() {
    $('#mouseLabel').textContent = document.pointerLockElement
      ? 'Esc to release'
      : this.input.capture
        ? 'Click to look'
        : 'Drag to look'
  }
  visit(id: string) {
    const place = landmarks.find((l) => l.id === id)
    const photo = photos.find((p) => p.id === id || p.landmark === id)
    const pose =
      place?.arrival ??
      frontageViews.find((v) => v.id === id) ??
      mallArrivals.find((v) => v.id === id) ??
      civicArrivals.find((v) => v.id === id) ??
      speckArrivals.find((v) => v.id === id) ??
      photo?.landing ??
      photo
    if (pose) {
      this.lock = false
      this.arrive(pose)
    }
  }
  arrive(observer: Pose | Player) {
    const { world, player } = this
    this.prepareView?.(observer.x, observer.z)
    const deck = 'bridge' in observer ? observer.bridge : arrivalDeck(observer)
    if (world.blocked(observer.x, observer.z, 0, 0.26, deck)) {
      this.notice('This viewpoint has no clear landing spot')
      return
    }
    player.bridge = deck
    player.x = observer.x
    player.z = observer.z
    player.firstPerson = true
    this.arrived = false
    this.mode(0)
    this.arrived = true
    player.stop()
    player.yaw = player.facing = observer.yaw
    player.pitch = clamp(observer.pitch, -1.47, 1.37)
    this.lastMap = 0
    if (!this.lock) this.next()
  }
  camera() {
    if (this.player.flying) {
      this.player.pitch = 0
      return
    }
    const p = this.player
    this.view.shadow.resetRefreshCounter()
    this.arrived = false
    p.firstPerson = !p.firstPerson
    p.pitch = 0
    if (p.driving) p.yaw = p.facing
    $('#camera').setAttribute('aria-pressed', String(p.firstPerson))
  }
  mode(i: number) {
    if (!this.player.switchTo(i, this.world)) {
      this.notice(
        this.player.flying ? 'Fly over open ground to land' : 'Move to an open spot to get in the car',
      )
      return
    }
    if (this.arrived && i) {
      this.arrived = false
      this.player.firstPerson = false
    }
    if (i !== 3) this.play.cancel('Drive ended')
    this.input.clear()
    this.view.shadow.resetRefreshCounter()
    document.body.classList.toggle('driving', i === 3)
    const fly = this.player.flying
    document.body.classList.toggle('flying', fly)
    $('#stick').setAttribute('aria-label', i === 3 ? 'Steer' : 'Move')
    $('#action').textContent = fly ? 'Fly' : i === 3 ? 'Drive' : 'Move'
    $('#gas').textContent = fly ? 'Up' : 'Gas'
    $('#gas').setAttribute('aria-label', fly ? 'Ascend' : 'Accelerate')
    $('#brake').textContent = fly ? 'Down' : 'Brake'
    $('#brake').setAttribute('aria-label', fly ? 'Descend' : 'Brake or reverse')
    $('#camera').title = fly ? 'Level camera (C)' : 'Switch camera (C)'
    $('#camera').setAttribute('aria-label', fly ? 'Level camera' : 'First person')
    $('#camera').setAttribute('aria-pressed', String(!fly && this.player.firstPerson))
    document
      .querySelectorAll('#modes button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
  }
  reset() {
    if (this.play.recover()) return
    this.player.reset()
    this.view.distance = 7
    this.view.shadow.resetRefreshCounter()
    this.input.clear()
    $('#camera').setAttribute('aria-pressed', 'false')
    this.notice('Back on Burnhamthorpe Road West')
    this.panel.close()
    this.lastMap = 0
  }
  open(page: string, title: string, html: string) {
    this.input.clear()
    if (document.pointerLockElement) document.exitPointerLock()
    this.panel.dataset.page = page
    $('#title').textContent = title
    this.content.innerHTML = html
    this.sound.pause(true)
    if (!this.panel.open) this.panel.showModal()
    this.panel.scrollTop = 0
  }
  notice(msg: string, click?: () => void) {
    const el = $('#notice')
    el.innerHTML = msg
    el.hidden = false
    window.clearTimeout(this.timer)
    el.onclick = () => {
      el.hidden = true
      click?.()
    }
    this.timer = window.setTimeout(() => (el.hidden = true), click ? 6400 : 2300)
  }
  help() {
    const mobile = this.touch
    const rows = [
      ['Accelerate', mobile ? 'Gas pedal' : 'W or ↑'],
      ['Brake, then reverse', mobile ? 'Hold Brake' : 'Hold S or ↓'],
      ['Handbrake', mobile ? 'Hold both pedals' : 'Space'],
      ['Steer', mobile ? 'Left slider' : 'A / D or ← / →'],
      ['Fly', mobile ? 'Fly + joystick' : '5 then WASD'],
      ['Rise / descend', mobile ? 'Up / Down' : 'Space / Shift'],
      ['Level flight camera', mobile ? 'Camera button' : 'C'],
      ['Walk or ride', mobile ? 'Left joystick' : 'WASD or arrows'],
      ['Switch camera', mobile ? 'Camera button' : 'C'],
      [
        'Look around',
        mobile ? 'Right stick or swipe' : this.input.capture ? 'Click · Esc to release' : 'Drag or Q / E',
      ],
      ['Switch ride', mobile ? 'Tap a travel mode' : '1 · 2 · 3 · 4 · 5'],
      ['Street photos', mobile ? 'Tap Street photos' : 'V · ← / → to browse'],
      ['Local map', mobile ? 'Tap the map' : 'M'],
      ['All Mississauga', mobile ? 'Tap the compass' : 'G'],
      ['Cards', mobile ? 'Tap the star' : 'L'],
      ['Things to do', mobile ? 'Star, then the flag' : 'P'],
      ...(mobile ? [] : [['Sound on or off', 'N']]),
      ['Reset position', mobile ? 'Tap the reset arrow' : 'R'],
    ]
    this.open(
      'guide',
      'How to play',
      `
      <p>Use the city map to visit neighbourhoods across Mississauga. Get close to a star to collect its card. There are ${this.total}: ${landmarks.length} in City Centre and the rest spread over every neighbourhood.</p>
      <p>Things to do has timed drives and a photo challenge.</p>
      ${rows.map(([a, b]) => `<div class="control">${a}<strong>${b}</strong></div>`).join('')}
      <p>Street photos pairs each photo with a nearby 3D view. Drag to look around. Choose Walk here to explore on foot or close to return to your previous position.</p>
      <p>Choose a landmark on the map to follow its star. Distances are straight-line estimates. Choose a ground mode over an open spot to land. Adjust flight speed, mouse direction and camera behaviour in Settings.</p>
      <button class="primary rim">Resume <i>${icon('arrow')}</i></button>`,
    )
    $('#content .primary').onclick = () => this.panel.close()
  }
  settings() {
    this.open(
      'settings',
      'Settings',
      `
      <label class="control">Show touch controls<input id="touch" type="checkbox" ${this.touch ? 'checked' : ''}></label>
      <label class="control">Shorter view distance<input id="lite" type="checkbox" ${this.view.reduced ? 'checked' : ''}></label>
      <label class="control">Ambient motion<input id="animate" type="checkbox" ${this.motion ? 'checked' : ''}></label>
      <label class="control">Time of day<select id="mood">${moods.map((m) => `<option value="${m}" ${m === this.view.mood ? 'selected' : ''}>${moodNames[m]}</option>`).join('')}</select></label>
      <label class="control">Sound<input id="sound" type="checkbox" ${this.sound.on ? 'checked' : ''}></label>
      <label class="control">Volume<input id="volume" type="range" min="0" max="1" step=".05" value="${this.sound.volume}"></label>
      <label class="control">Look sensitivity<input id="look" type="range" min=".5" max="2" step=".1" value="${this.input.sensitivity}"></label>
      <label class="control">Invert vertical look<input id="invertY" type="checkbox" ${this.input.invertY ? 'checked' : ''}></label>
      <label class="control">Invert horizontal look<input id="invertX" type="checkbox" ${this.input.invertX ? 'checked' : ''}></label>
      <label class="control" ${this.view.mobile || !document.body.requestPointerLock ? 'hidden' : ''}>Click to lock mouse · Esc to release<input id="capture" type="checkbox" ${this.input.capture ? 'checked' : ''}></label>
      <label class="control">Recenter while driving<input id="center" type="checkbox" ${this.player.autoCenter ? 'checked' : ''}></label>
      <label class="control">Fly where you look<input id="follow" type="checkbox" ${this.player.followPitch ? 'checked' : ''}></label>
      <label class="control"><span>Flight speed · <output id="limit">${this.player.flightLimit}</output>&nbsp;km/h</span><input id="flightLimit" type="range" min="${flightKmh.min}" max="${flightKmh.max}" step="${flightKmh.step}" value="${this.player.flightLimit}"></label>
      <button class="viewPlace" id="share"><i>${icon('share')}</i>Share this spot</button>
      <button class="rim primary" id="reset"><i>${icon('reset')}</i>Return to Burnhamthorpe</button>
      <small>Cards and best times are saved in this browser. Resetting your position keeps your discoveries.</small>
      <small>ExploreSauga · <a href="https://github.com/ariesyous/exploresauga" target="_blank" rel="noopener">Source code</a> · <a href="./licenses/AGPL-3.0.txt" target="_blank" rel="noopener">GNU AGPL v3</a></small>
      <small>Street and building data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a> · <a href="./city.json" download>City Centre data</a> · <a href="./districts/index.json" download>Citywide data</a> · <a href="./credits.txt" target="_blank" rel="noopener">Credits</a>. This is a stylized game world. Use a navigation app for real trips.</small>`,
    )
    $('#reset').onclick = () => this.reset()
    $('#share').onclick = () => this.share()
    this.content.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select').forEach(
      (el) =>
        (el.oninput = () => {
          this.view.reduced = $<HTMLInputElement>('#lite').checked
          this.motion = $<HTMLInputElement>('#animate').checked
          this.view.mood = $<HTMLSelectElement>('#mood').value as Mood
          this.sound.volume = Number($<HTMLInputElement>('#volume').value)
          this.sound.toggle($<HTMLInputElement>('#sound').checked)
          const checked = (selector: string) => $<HTMLInputElement>(selector).checked
          this.input.invertY = checked('#invertY')
          this.touch = checked('#touch')
          document.documentElement.classList.toggle('touch', this.touch)
          this.input.invertX = checked('#invertX')
          this.input.capture = checked('#capture')
          this.player.autoCenter = checked('#center')
          this.player.followPitch = checked('#follow')
          this.player.flightLimit = Number($<HTMLInputElement>('#flightLimit').value)
          $('#limit').textContent = String(this.player.flightLimit)
          this.mouseHint()
          this.input.sensitivity = Number($<HTMLInputElement>('#look').value)
          document.documentElement.dataset.motion = this.motion ? 'on' : 'off'
          this.view.restoreResolution()
          this.savePreferences()
        }),
    )
  }
  private savePreferences() {
    save(
      settingsKey,
      JSON.stringify({
        touch: this.touch,
        reduced: this.view.reduced,
        motion: this.motion,
        mood: this.view.mood,
        sound: this.sound.on,
        volume: this.sound.volume,
        look: this.input.sensitivity,
        invertX: this.input.invertX,
        invertY: this.input.invertY,
        capture: this.input.capture,
        autoCenter: this.player.autoCenter,
        followPitch: this.player.followPitch,
        flightLimit: this.player.flightLimit,
      }),
    )
  }
  places(map: boolean, selected = -1, local = false) {
    const { x, z } = this.player
    if (map && !local && selected < 0 && this.region && !withinCentre(x, z)) {
      this.region.open()
      return
    }
    const buttons = landmarks
      .map((l, i) => {
        const done = this.found.has(l.id)
        const status = done ? 'Discovered' : this.tracking === i ? 'Tracking' : ''
        return `<button class="place" data-landmark="${i}" data-selected="${i === selected || (selected === -1 && i === this.tracking)}">
        <span class="medal" style="background:${done ? l.color : '#31414c'}">${map ? i + 1 : icon(done ? 'check' : 'star')}</span>
        <span>${l.name}<em>${status ? status + ' · ' : ''}${meters(distance(this.player, i))}</em></span></button>`
      })
      .join('')
    // The rest of the city, one section for each neighbourhood.
    const areas = map || !this.region ? [] : [...new Set(sites.map((s) => s.area))]
    const collected = (ids: { id: string }[]) => ids.filter((s) => this.found.has(s.id)).length
    const districts = areas
      .map((area) => {
        const group = sites.filter((s) => s.area === area)
        return `<h3 class="area">${area}<span>${collected(group)} / ${group.length}</span></h3><div class="places">${group
          .map((s) => {
            const done = this.found.has(s.id)
            return `<button class="place" data-card="${s.id}"><span class="medal" style="background:${done ? '#2b8f7a' : '#31414c'}">${icon(done ? 'check' : 'star')}</span>
            <span>${s.name}<em>${done ? 'Discovered · ' : ''}${meters(Math.hypot(s.x - x, s.z - z))}</em></span></button>`
          })
          .join('')}</div>`
      })
      .join('')
    const l = landmarks[selected]
    const known = l && this.found.has(l.id)
    const entrances =
      l && ['civic', 'arts', 'square'].includes(l.id)
        ? civicArrivals
        : l?.id === 'speck'
          ? speckArrivals
          : l?.id === 'mall'
            ? mallArrivals
            : l?.id === 'towers'
              ? frontageViews
              : []
    const hasPhoto = l && photos.some((q) => q.landmark === l.id)
    const card = l
      ? `<div class="fact"><h3>${l.name}</h3><p>${known ? l.fact : 'Visit the star at this landmark to unlock its card.'}</p>
      <div class="destinations"><button id="flyHere" class="primary rim"><i>${icon('Fly')}</i>Fly here</button>
      <button id="track" class="primary rim"><i>${icon('compass')}</i>${this.tracking === selected ? 'Stop tracking' : 'Track landmark'}</button></div></div>`
      : ''
    this.open(
      map ? 'map' : 'collection',
      map ? 'City Centre map' : 'Cards · ' + this.found.size + ' / ' + this.total,
      (map && this.region
        ? `<button id="openCity" class="viewPlace switchMap"><i>${icon('compass')}</i>All Mississauga</button>`
        : '') +
        (map
          ? '<div class="mapBody"><canvas width="950" height="950" id="atlas" aria-label="City Centre overview showing numbered landmarks"></canvas>'
          : `<button id="openPlay" class="viewPlace switchMap"><i>${icon('flag')}</i>Things to do</button>` +
            (areas.length
              ? `<h3 class="area">City Centre<span>${collected([...landmarks])} / ${landmarks.length}</span></h3>`
              : '')) +
        '<div class="places">' +
        buttons +
        '</div>' +
        (map ? '</div>' : '') +
        card +
        (l
          ? `<div class="destinations"><button class="viewPlace" id="visitPlace"><i>${icon('Walk')}</i>Walk here</button>${hasPhoto ? `<button class="viewPlace" id="viewPlace"><i>${icon('photo')}</i>Street photos</button>` : ''}</div>`
          : '') +
        (entrances.length
          ? '<div class="destinations">' +
            entrances
              .map((v) => `<button class="viewPlace" data-frontage="${v.id}">${v.title}</button>`)
              .join('') +
            '</div>'
          : '') +
        (map
          ? `<small><a href="${streetView(this.world.city, this.player)}" target="_blank" rel="noopener noreferrer">Open your current spot in Google Street View ↗</a> · Coverage varies</small>
            <button id="share" class="viewPlace"><i>${icon('share')}</i>Share this spot</button>`
          : '') +
        (!l ? '<small>Choose a landmark to see its card or follow its star.</small>' : '') +
        districts,
    )
    if (!map) $('#openPlay').onclick = () => this.play.open()
    this.content
      .querySelectorAll<HTMLButtonElement>('[data-card]')
      .forEach((el) => (el.onclick = () => this.region?.show(el.dataset.card!)))
    if (map) {
      $('#share').onclick = () => this.share()
      if (this.region) $('#openCity').onclick = () => this.region?.open()
      const canvas = $<HTMLCanvasElement>('#atlas')
      this.atlas.draw(canvas, selected < 0 ? this.tracking : selected, true)
      canvas.onclick = (e) => {
        const rect = canvas.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 2000 - 820,
          z = 1100 - ((e.clientY - rect.top) / rect.height) * 2000
        const index = landmarks.findIndex((p, i) => {
          const [dx, dy] = overviewOffsets[i]
          return Math.hypot((x - p.x) * 0.475 - dx, (z - p.z) * 0.475 + dy) < 33
        })
        if (index >= 0) this.places(true, index)
      }
    }
    this.content
      .querySelectorAll<HTMLButtonElement>('[data-landmark]')
      .forEach((el, i) => (el.onclick = () => this.places(map, i)))
    if (l) {
      this.content.querySelectorAll<HTMLButtonElement>('[data-frontage]').forEach((button) => {
        button.onclick = () => {
          this.panel.close()
          this.visit(button.dataset.frontage!)
        }
      })
      $('#visitPlace').onclick = () => {
        this.panel.close()
        this.visit(l.id)
      }
      if (hasPhoto)
        $('#viewPlace').onclick = () => {
          this.panel.close()
          this.tour.start(this.player, l.id)
        }
      $('#flyHere').onclick = () => {
        this.mode(4)
        this.player.stop()
        Object.assign(this.player, l.view)
        this.tracking = selected
        this.lock = true
        this.lastMap = 0
        this.panel.close()
        this.notice('Flying over ' + l.name)
      }
      $('#track').onclick = () => {
        this.tracking = this.tracking === selected ? -1 : selected
        this.lock = this.tracking >= 0
        this.panel.close()
        this.notice(this.tracking < 0 ? 'Tracking off' : 'Tracking ' + l.name)
      }
      $('#visitPlace').scrollIntoView({ block: 'nearest' })
      $('#track').focus({ preventScroll: true })
    }
  }
  next() {
    let nearest = Infinity
    this.tracking = -1
    landmarks.forEach((l, i) => {
      const d = distance(this.player, i)
      if (!this.found.has(l.id) && d < nearest) {
        nearest = d
        this.tracking = i
      }
    })
  }
  discover() {
    landmarks.forEach((l, i) => {
      if (!atLandmark([this.player.x, this.player.z], i)) return
      if (!this.found.has(l.id)) {
        this.found.add(l.id)
        const stored = save(storageKey, JSON.stringify([...this.found]))
        this.count()
        this.sound.chime('card')
        const title = this.complete(landmarks, 'City Centre') ?? l.name
        this.notice(
          `<i>${icon('star')}</i><span><b>${title}</b>${stored ? 'Landmark discovered · View card' : 'Found this session · Storage unavailable'}</span>`,
          () => this.places(false, i),
        )
        if (!this.lock || this.tracking === i) {
          this.lock = false
          this.next()
        }
      } else if (this.tracking === i) {
        this.tracking = -1
        this.lock = false
        this.notice('Arrived at ' + l.name)
      }
    })
    if (!this.region) return
    for (const site of sites) {
      if (this.found.has(site.id) || !atSite([this.player.x, this.player.z], site)) continue
      this.found.add(site.id)
      const stored = save(storageKey, JSON.stringify([...this.found]))
      this.count()
      this.sound.chime('card')
      const title = this.complete(
        sites.filter((s) => s.area === site.area),
        site.area,
      )
      this.notice(
        `<i>${icon('star')}</i><span><b>${title ?? site.name}</b>${stored ? `Card ${this.found.size} of ${this.total} · View card` : 'Found this session · Storage unavailable'}</span>`,
        () => this.region?.show(site.id),
      )
    }
  }
  private complete(group: readonly { id: string }[], area: string) {
    if (this.found.size === this.total) return 'Every card in Mississauga found!'
    if (group.every((l) => this.found.has(l.id))) return area + ' complete!'
  }
  update() {
    const p = this.player
    this.play.show()
    const gate = this.play.target
    const nearby = gate ?? this.region?.target(this.tracking < 0)
    if (performance.now() - this.lastMap > 80 || !this.lastMap) {
      if (p.altitude < 5) this.discover()
      this.atlas.draw(this.mini, nearby ? -1 : this.tracking)
      $('#location span').textContent = p.atEdge
        ? this.region
          ? 'Mississauga boundary'
          : 'City Centre boundary'
        : this.world.street(p.x, p.z)
      this.lastMap = performance.now()
    }
    const speed = Math.round(Math.abs(p.speed) * 3.6)
    this.speed.textContent = String(speed)
    this.gear.textContent = p.flying
      ? Math.round(p.altitude) + ' m'
      : p.braking
        ? 'B'
        : p.speed < 0
          ? 'R'
          : 'D'
    this.arc.setAttribute(
      'stroke-dasharray',
      Math.max(2, (265 * speed) / (p.flying ? flightKmh.max : 80)) + ' 360',
    )
    const l = nearby ?? landmarks[this.tracking]
    this.marker.hidden = !l
    if (!l) return
    this.marker.querySelector('b')!.textContent = l.name
    this.marker.querySelector('span')!.textContent = meters(Math.hypot(l.x - p.x, l.z - p.z))
    this.marker.querySelector('i')!.style.transform =
      'rotate(' + (Math.atan2(l.x - p.x, l.z - p.z) - p.yaw - Math.PI / 2) + 'rad)'
  }
}
