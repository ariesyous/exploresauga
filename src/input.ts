import { clamp, type Player } from './world.ts'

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
  horizontal = 0
  vertical = 0
  sensitivity = 1
  stickId = -1
  lookId = -1
  pedals = new Map<number, number>()
  clear() {
    this.pedals.clear()
    document.querySelectorAll('#pedals button').forEach((b) => b.classList.remove('down'))
    this.keys.clear()
    this.stickId = this.lookId = -1
    this.horizontal = this.vertical = 0
    document.querySelector<HTMLElement>('#nub')!.style.transform = ''
  }
  constructor(canvas: HTMLCanvasElement, player: Player, shortcut: (key: string) => void) {
    const panel = document.querySelector('dialog')!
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
    canvas.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === this.lookId) this.lookId = -1
    })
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
      button.onlostpointercapture = (e) => {
        this.pedals.delete(e.pointerId)
        button.classList.remove('down')
      }
    }
    const stick = document.querySelector<HTMLElement>('#stick')!
    const knob = document.querySelector<HTMLElement>('#nub')!
    const move = (e: PointerEvent) => {
      if (e.pointerId !== this.stickId) return
      const rect = stick.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2,
        y = e.clientY - rect.top - rect.height / 2
      const radius = rect.width * 0.31
      const d = Math.max(radius, Math.hypot(x, player.driving ? 0 : y))
      this.horizontal = x / d
      this.vertical = player.driving ? 0 : -y / d
      knob.style.transform = 'translate(' + (x / d) * radius + 'px,' + -this.vertical * radius + 'px)'
    }
    stick.addEventListener('pointerdown', (e) => {
      if (this.stickId !== -1) return
      this.stickId = e.pointerId
      stick.setPointerCapture(e.pointerId)
      move(e)
    })
    stick.addEventListener('pointermove', move)
    stick.addEventListener('lostpointercapture', (e) => {
      if (this.stickId !== e.pointerId) return
      this.stickId = -1
      this.horizontal = this.vertical = 0
      knob.style.transform = ''
    })
  }
  axes(player: Player, dt: number) {
    const has = (...keys: string[]) => Number(keys.some((k) => this.keys.has(k)))
    const throttle =
      Number([...this.pedals.values()].includes(1)) - Number([...this.pedals.values()].includes(-1))
    const forward =
      (player.flying ? 0 : throttle) + has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + this.vertical
    const right = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + this.horizontal
    if (has('KeyE', 'KeyQ') || this.lookId >= 0) player.freeLook = 1.3
    player.yaw += (has('KeyE') - has('KeyQ')) * dt * 2.1 * this.sensitivity
    const up = has('Space', 'PageUp') - has('ShiftLeft', 'ShiftRight', 'PageDown') + throttle
    return { forward, right, up, brake: this.keys.has('Space') || (this.pedals.size > 1 && throttle === 0) }
  }
}
