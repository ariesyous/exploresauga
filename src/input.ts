import { clamp, type Player } from './world.ts'

// A small neutral area keeps resting thumbs from moving the player. Preserve
// the direction outside it, including when the pointer leaves the pad.
export function stickAxes(x: number, y: number, radius: number) {
  const length = Math.hypot(x, y)
  const dead = radius * 0.12
  if (length <= dead) return { x: 0, y: 0 }
  const scale = Math.min(1, (length - dead) / (radius - dead)) / length
  return { x: x * scale, y: y * scale }
}

class Stick {
  x = 0
  y = 0
  private id = -1
  private pad: HTMLElement
  private knob: HTMLElement

  constructor(selector: string, horizontalOnly = () => false) {
    const pad = document.querySelector<HTMLElement>(selector)!
    this.pad = pad
    this.knob = pad.querySelector<HTMLElement>('.nub')!
    const move = (e: PointerEvent) => {
      if (this.id !== e.pointerId) return
      const rect = pad.getBoundingClientRect()
      const radius = (rect.width - this.knob.offsetWidth) / 2
      const axes = stickAxes(
        e.clientX - rect.left - rect.width / 2,
        horizontalOnly() ? 0 : e.clientY - rect.top - rect.height / 2,
        radius,
      )
      this.x = axes.x
      this.y = axes.y
      this.knob.style.transform = `translate(${this.x * radius}px, ${this.y * radius}px)`
    }
    pad.onpointerdown = (e) => {
      if (this.id !== -1) return
      this.id = e.pointerId
      pad.setPointerCapture(this.id)
      pad.classList.add('down')
      move(e)
    }
    pad.onpointermove = move
    pad.onpointerup =
      pad.onpointercancel =
      pad.onlostpointercapture =
        (e: PointerEvent) => {
          if (e.pointerId === this.id) this.reset()
        }
  }
  reset() {
    this.id = -1
    this.x = this.y = 0
    this.knob.style.transform = ''
    this.pad.classList.remove('down')
  }
}

export class Controls {
  observer?: Player
  invertY = false
  invertX = false
  capture = false
  look(player: Player, dx: number, dy: number, touch: boolean) {
    const factor = this.sensitivity * (touch ? 0.006 : 0.0035)
    player.freeLook = 1.8
    player.yaw += dx * factor * (this.invertX ? -1 : 1)
    // Babylon pitches down for positive rotations, like screen coordinates.
    const limit = player.flying ? 1.565 : player.firstPerson ? 1.47 : player.driving ? 0.48 : 0.75
    player.pitch = clamp(
      player.pitch + dy * factor * (this.invertY ? -1 : 1),
      -limit,
      player.flying ? limit : player.firstPerson ? 1.37 : 1.14,
    )
  }
  keys = new Set<string>()
  private move: Stick
  private aim: Stick
  sensitivity = 1
  lookId = -1
  pedals = new Map<number, number>()
  clear() {
    this.pedals.clear()
    document.querySelectorAll('#pedals button').forEach((b) => b.classList.remove('down'))
    this.keys.clear()
    this.lookId = -1
    this.move.reset()
    this.aim.reset()
  }
  constructor(canvas: HTMLCanvasElement, player: Player, shortcut: (key: string) => void) {
    const panel = document.querySelector('dialog')!
    this.move = new Stick('#stick', () => player.driving)
    this.aim = new Stick('#lookStick')
    window.addEventListener('orientationchange', () => this.clear())
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || panel.open) return
      const key = e.code
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(key) &&
        (e.target === canvas || key !== 'Space' || !document.activeElement?.matches(':focus-visible'))
      )
        e.preventDefault()
      if (key === 'Space' && !e.defaultPrevented) return
      if (key === 'Escape' && document.pointerLockElement) return
      this.keys.add(key)
      if (!e.repeat) shortcut(key)
    })
    for (const selector of ['#modes', '#camera', '#home']) {
      document.querySelector(selector)!.addEventListener('click', () => canvas.focus({ preventScroll: true }))
    }
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    window.addEventListener('blur', () => {
      this.clear()
      if (document.pointerLockElement) document.exitPointerLock()
    })
    document.addEventListener('visibilitychange', () => this.clear())
    let lastX = 0,
      lastY = 0
    canvas.addEventListener('pointerdown', (e) => {
      if (this.lookId !== -1 || document.pointerLockElement) return
      this.lookId = e.pointerId
      canvas.setPointerCapture(e.pointerId)
      lastX = e.clientX
      lastY = e.clientY
      if (e.pointerType === 'mouse' && this.capture && !this.observer && canvas.requestPointerLock) {
        // Capture drag first. Chromium rejects setPointerCapture once pointer lock starts.
        canvas.requestPointerLock()?.catch(() => {})
      }
    })
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.lookId || document.pointerLockElement) return
      this.look(this.observer ?? player, e.clientX - lastX, e.clientY - lastY, e.pointerType === 'touch')
      lastX = e.clientX
      lastY = e.clientY
    })
    const endLook = (e: PointerEvent) => {
      if (e.pointerId === this.lookId) this.lookId = -1
    }
    canvas.addEventListener('pointerup', endLook)
    canvas.addEventListener('pointercancel', endLook)
    canvas.addEventListener('lostpointercapture', endLook)
    document.addEventListener('pointerlockchange', () => {
      this.lookId = -1
    })
    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === canvas && !panel.open)
        this.look(this.observer ?? player, e.movementX, e.movementY, false)
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    for (const button of document.querySelectorAll<HTMLButtonElement>('#pedals button')) {
      button.onpointerdown = (e) => {
        button.setPointerCapture(e.pointerId)
        button.classList.add('down')
        this.pedals.set(e.pointerId, button.id === 'gas' ? 1 : -1)
      }
      button.onpointerup =
        button.onpointercancel =
        button.onlostpointercapture =
          (e: PointerEvent) => {
            if (!this.pedals.delete(e.pointerId)) return
            const direction = button.id === 'gas' ? 1 : -1
            if (![...this.pedals.values()].includes(direction)) button.classList.remove('down')
          }
    }
  }
  axes(player: Player, dt: number) {
    // Use the same sensitivity and inversion as swiping the scene. Scale
    // virtual swipe distance by elapsed time for a continuous thumb turn.
    if (this.aim.x || this.aim.y) this.look(player, this.aim.x * dt * 380, this.aim.y * dt * 255, true)
    const has = (...keys: string[]) => Number(keys.some((k) => this.keys.has(k)))
    const throttle =
      Number([...this.pedals.values()].includes(1)) - Number([...this.pedals.values()].includes(-1))
    const forward =
      (player.flying ? 0 : throttle) + has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') - this.move.y
    const right = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + this.move.x
    if (has('KeyE', 'KeyQ') || this.lookId >= 0) player.freeLook = 1.3
    player.yaw += (has('KeyE') - has('KeyQ')) * dt * 2.1 * this.sensitivity
    const up = has('Space', 'PageUp') - has('ShiftLeft', 'ShiftRight', 'PageDown') + throttle
    return { forward, right, up, brake: this.keys.has('Space') || (this.pedals.size > 1 && throttle === 0) }
  }
}
