import { clamp, type Player } from './world.ts'

export class Controls {
  keys = new Set<string>()
  horizontal = 0
  vertical = 0
  sensitivity = 1
  stickId = -1
  lookId = -1
  clear() {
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
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(key) && e.target === canvas)
        e.preventDefault()
      this.keys.add(key)
      if (!e.repeat) shortcut(key)
    })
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
      player.yaw -= (e.clientX - lastX) * factor
      player.pitch = clamp(player.pitch - (e.clientY - lastY) * factor, -0.43, 0.95)
      lastX = e.clientX
      lastY = e.clientY
    })
    canvas.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === this.lookId) this.lookId = -1
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    const stick = document.querySelector<HTMLElement>('#stick')!
    const knob = document.querySelector<HTMLElement>('#nub')!
    const move = (e: PointerEvent) => {
      if (e.pointerId !== this.stickId) return
      const rect = stick.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2,
        y = e.clientY - rect.top - rect.height / 2
      const radius = rect.width * 0.31
      const d = Math.max(radius, Math.hypot(x, y))
      this.horizontal = x / d
      this.vertical = -y / d
      knob.style.transform = 'translate(' + (x / d) * radius + 'px,' + (y / d) * radius + 'px)'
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
    const forward = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + this.vertical
    const right = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + this.horizontal
    player.yaw += (has('KeyE') - has('KeyQ')) * dt * 2.1 * this.sensitivity
    return { forward, right }
  }
}
