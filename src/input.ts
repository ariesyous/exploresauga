import { clamp, type Player } from './world.ts'

export class Controls {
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
      this.keys.add(key)
      if (!e.repeat) shortcut(key)
    })
    for (const selector of ['#modes', '#camera', '#home']) {
      document.querySelector(selector)!.addEventListener('click', () => canvas.focus({ preventScroll: true }))
    }
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    window.addEventListener('blur', () => this.clear())
    document.addEventListener('visibilitychange', () => this.clear())
    let lastX = 0,
      lastY = 0
    canvas.addEventListener('pointerdown', (e) => {
      if (this.lookId !== -1) return
      this.lookId = e.pointerId
      canvas.setPointerCapture(e.pointerId)
      lastX = e.clientX
      lastY = e.clientY
    })
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.lookId) return
      const factor = this.sensitivity * (e.pointerType === 'touch' ? 0.007 : 0.0045)
      player.freeLook = 1.3
      player.yaw -= (e.clientX - lastX) * factor
      player.pitch = clamp(
        player.pitch - (e.clientY - lastY) * factor,
        player.firstPerson ? -1.32 : player.driving ? -0.24 : -0.42,
        player.firstPerson ? 1.23 : 0.95,
      )
      lastX = e.clientX
      lastY = e.clientY
    })
    canvas.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === this.lookId) this.lookId = -1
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
    const forward = throttle + has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + this.vertical
    const right = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + this.horizontal
    if (has('KeyE', 'KeyQ') || this.lookId >= 0) player.freeLook = 1.3
    player.yaw += (has('KeyE') - has('KeyQ')) * dt * 2.1 * this.sensitivity
    return { forward, right, brake: this.keys.has('Space') || (this.pedals.size > 1 && throttle === 0) }
  }
}
