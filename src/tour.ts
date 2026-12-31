import { arrivalDeck, clamp, Player, type World } from './world.ts'
import { walkingPose } from './region-photos.ts'
import { nearestPhoto, photos, streetView } from './photos.ts'
import type { Controls } from './input.ts'
import type { View } from './render.ts'

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T

// A separate camera leaves the player's car, altitude and discoveries untouched.
export class Tour {
  private observer = new Player()
  private collection = photos
  private index = 0
  private zoom = 1
  private world: World
  private view: View
  private input: Controls
  prepare?: (p: Player) => Promise<boolean>
  private walk: (p: Player) => void
  constructor(world: World, view: View, input: Controls, walk: (p: Player) => void) {
    this.world = world
    this.view = view
    this.input = input
    this.walk = walk
    this.observer.mode = 4
    this.observer.altitude = 1.66
    el('prev').onclick = () => this.go(-1)
    el('next').onclick = () => this.go(1)
    el('exitTour').onclick = () => this.exit()
    const walkHere = el<HTMLButtonElement>('walkHere')
    walkHere.onclick = async () => {
      // A photo-only visitor can jump between districts without a render
      // frame. Hold the landing until its streets and ground are ready.
      const shot = this.collection[this.index]
      const landing = walkingPose(shot)
      const walker =
        shot.flyHeight === undefined
          ? this.observer
          : Object.assign(new Player(), {
              x: landing.x,
              z: landing.z,
              yaw: landing.yaw,
              pitch: landing.pitch,
              bridge: arrivalDeck(landing),
              mode: 0,
            })
      if (this.prepare && this.collection !== photos) {
        walkHere.disabled = true
        el('walkLabel').textContent = 'Loading…'
        const ok = await this.prepare(walker)
        walkHere.disabled = false
        el('walkLabel').textContent = ok ? 'Walk here' : 'Retry walk'
        if (!ok || !this.active || this.collection[this.index] !== shot) return
      }
      this.exit()
      this.walk(walker)
    }
    for (const button of document.querySelectorAll<HTMLButtonElement>('#layouts button')) {
      button.onclick = () => this.layout(button.dataset.layout!)
    }
    const [plus, minus, reset] = document.querySelectorAll<HTMLButtonElement>('#zoom button')
    plus.onclick = () => this.changeZoom(1.25)
    minus.onclick = () => this.changeZoom(0.8)
    reset.onclick = () => this.frame()
    el('game').addEventListener(
      'wheel',
      (e) => {
        if (!this.active) return
        e.preventDefault()
        this.changeZoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.002))
      },
      { passive: false },
    )
    const img = el<HTMLImageElement>('streetImage')
    img.onerror = () => {
      img.hidden = true
      el('imageError').hidden = false
    }
    img.onload = () => {
      img.hidden = false
      el('imageError').hidden = true
    }
    el('panorama').onpointerdown = () => this.link()
    el('panorama').onclick = () => this.link()
  }
  get active() {
    return !!this.input.observer
  }
  get squareAerial() {
    return this.active && this.collection[this.index]?.id === 'square-aerial'
  }
  get photoOnly() {
    return document.body.dataset.tour === 'photo'
  }
  start(p: Player, selected?: string, collection = photos) {
    this.input.clear()
    if (document.pointerLockElement) document.exitPointerLock()
    el('notice').hidden = true
    this.input.observer = this.observer
    this.collection = collection
    const index = selected ? collection.findIndex((q) => q.id === selected || q.landmark === selected) : -1
    this.index = index < 0 ? nearestPhoto(p, collection) : index
    this.layout('compare')
    this.go(0)
    el('game').focus({ preventScroll: true })
  }
  private layout(layout: string) {
    document.body.dataset.tour = layout
    for (const b of document.querySelectorAll<HTMLButtonElement>('#layouts button')) {
      b.setAttribute('aria-pressed', String(layout === b.dataset.layout))
    }
    this.view.resize()
  }
  private exit() {
    this.input.clear()
    this.input.observer = undefined
    delete document.body.dataset.tour
    this.view.lens = undefined
    this.view.resize()
    this.view.shadow.resetRefreshCounter()
    el('game').focus({ preventScroll: true })
  }
  private go(step: number) {
    this.index = (this.index + step + this.collection.length) % this.collection.length
    const shot = this.collection[this.index]
    if (!el<HTMLButtonElement>('walkHere').disabled) el('walkLabel').textContent = 'Walk here'
    el('viewTitle').textContent = shot.title
    el('sequence').textContent = this.index + 1 + ' / ' + this.collection.length
    el('photoYear').textContent = String(shot.year)
    const source = el<HTMLAnchorElement>('source'),
      licence = el<HTMLAnchorElement>('licence')
    source.href = 'https://commons.wikimedia.org/?curid=' + shot.source
    source.textContent = shot.author + ' ↗'
    licence.href =
      'https://creativecommons.org/' +
      (shot.licence === 'Public domain'
        ? 'publicdomain/mark/1.0/'
        : shot.licence === 'CC0'
          ? 'publicdomain/zero/1.0/'
          : shot.licence === 'CC BY 3.0'
            ? 'licenses/by/3.0/'
            : shot.licence === 'CC BY 4.0'
              ? 'licenses/by/4.0/'
              : shot.licence === 'CC BY-SA 2.0'
                ? 'licenses/by-sa/2.0/'
                : shot.licence === 'CC BY-SA 3.0'
                  ? 'licenses/by-sa/3.0/'
                  : 'licenses/by-sa/4.0/')
    licence.textContent = shot.licence
    const img = el<HTMLImageElement>('streetImage')
    img.alt = shot.title + ' in ' + shot.year
    img.hidden = el('imageError').hidden = true
    img.src = './photos/' + shot.id + '.jpg'
    this.frame()
  }
  private frame() {
    const { x, z, yaw, pitch } = this.collection[this.index]
    Object.assign(this.observer, {
      x,
      z,
      yaw,
      pitch,
      altitude: this.collection[this.index].flyHeight ?? 1.66,
      bridge: arrivalDeck(this.collection[this.index]),
    })
    this.zoom = 1
    this.changeZoom(1)
    this.link()
    this.view.shadow.resetRefreshCounter()
  }
  private link() {
    // Street panoramas correspond to the walking entrance, including
    // when the photographer was in the air over a roof or a highway.
    const shot = this.collection[this.index]
    const pose = shot.flyHeight === undefined ? this.observer : walkingPose(shot)
    el<HTMLAnchorElement>('panorama').href = streetView(this.world.city, pose)
  }
  private changeZoom(factor: number) {
    const shot = this.collection[this.index]
    this.zoom = clamp(this.zoom * factor, 0.67, 3)
    this.view.lens = { fov: shot.fov / this.zoom, aspect: shot.aspect }
    this.view.resize()
  }
  key(code: string) {
    if (code === 'Escape' || code === 'KeyV') this.exit()
    if (code === 'ArrowRight') this.go(1)
    if (code === 'ArrowLeft') this.go(-1)
    if (code === 'Equal' || code === 'NumpadAdd') this.changeZoom(1.25)
    if (code === 'Minus' || code === 'NumpadSubtract') this.changeZoom(0.8)
    if (code === 'KeyR') this.frame()
  }
}
