import type { View } from './render.ts'

// Add ?stats to the address to measure a real phone or computer.
export class Stats {
  private el = document.createElement('output')
  private view: View
  private times: number[] = []
  private last = 0
  private shown = 0
  constructor(view: View) {
    this.view = view
    this.el.id = 'stats'
    document.body.append(this.el)
  }
  update(now = performance.now()) {
    // Menus stop the render loop. Leave those gaps out.
    if (this.last && now - this.last < 1000) this.times.push(now - this.last)
    this.last = now
    if (now - this.shown < 1000 || this.times.length < 2) return
    this.shown = now
    const sorted = this.times.splice(0).sort((a, b) => a - b)
    const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length
    const { scene, engine } = this.view
    this.el.textContent = [
      Math.round(1000 / mean) + ' fps',
      'slowest 5% ' + Math.round(sorted[Math.floor(sorted.length * 0.95)]) + ' ms',
      Math.round(scene.getActiveIndices() / 3000) + 'k triangles',
      scene.getActiveMeshes().length + ' meshes',
      engine.getRenderWidth() + ' × ' + engine.getRenderHeight(),
    ].join(' · ')
  }
}
